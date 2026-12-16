/* Region D (prefix d_): the garden, soil, compost, orchard, the root cellar, and the seasons arc.
   Read PLUGIN.md and regions/a_opening.js (the template). Everything here starts with d_.

   PLACES  d_garden (garden), d_beds (garden_beds), d_shed (garden_shed), d_bays (garden_bays), d_crocks (garden_crocks,
           the root cellar in the hillside), d_orchard (arc_orchard in spring, garden_orchard otherwise), d_end (end),
           d_wall (arc_wall), d_window (arc_window), d_table (arc_table), d_kite (arc_kite), d_under (arc_under).
   PUZZLES the cutworm and the night digger (lean into the soil: pinch, or wait), cardboard collars (card + tin),
           the golden threads (join, till, mulch), compost (browns to greens, size, water, air; turning to a breath),
           the key in the old bay (chapter three on), kraut (slice, salt, press and let go, pack, weigh under the brine),
           garlic (feel the cold first), potatoes (fork or hands, cure somewhere warm and dark), the cone's seeds (only
           after a winter), the hail cloth, the swarm (it settles only if you stay), apples (lift, don't pull), the plum
           (fan the roots), the pickle crock (let go), the bean jar, the kite (let out string), the coat (look twice).
   SMALL WORLDS d_soil, d_compost, d_brine, d_seed, d_bloom, d_vinegar, d_stone, d_apple, d_snow, d_void.
   VISITORS the bee (orchard, spring and summer), the land figure (the bays, after two other meetings), a skunk (beds, night).
   THE ARC  chapters, the chapter cards and dawns, day heads, nightfall additions, chapter advance, season overlays on
           every outdoor place, and the ending (the four pieces at d_end, the letter, the coat, begin again).

   Engine gaps handled here (see the notes at the bottom of this file):
   - no sleep trigger in the engine: sitting in the garden at night (or the bench) calls BL.night().
   - the engine builds the nightfall page itself: D intercepts PAGES.bl_nightfall (a setter) to add the season's last
     drawing and to send "Sleep" to the chapter card when a chapter turns.
   - no season palettes in the engine: D wraps every outdoor story painter with a light season overlay. */
(()=>{
const {q,qs,hotT}=BL,A=HS.art,f=A.f;
const T=()=>window.__blend.THINGS,IT=()=>window.__blend.ITEMS;
const hT=(a,id,two)=>()=>hotT(a,id,two);
const st=id=>BL.st(id);
const has=id=>BL.has(id);
const CH={ch1:1,arc_ch2:2,arc_ch3:3,arc_ch4:4,arc_ch5:5,arc_ch6:6};
const ch=s=>CH[s.chap]||1;
const SEAS={1:'fall',2:'spring',3:'summer',4:'fall',5:'winter',6:'spring'};
const sea=s=>SEAS[ch(s)];
const night=s=>(s.ticks||0)>=12;
const spring=s=>sea(s)=='spring',summer=s=>sea(s)=='summer',fall=s=>sea(s)=='fall',winter=s=>sea(s)=='winter';
const vis=t=>(t&&t.s)||t;
const salt=()=>has('c_salt')?'c_salt':has('d_salt')?'d_salt':null;

/* ---------------- the essentials: copied in exactly as the books have them ---------------- */
const E={
 skunk:"Small cone-shaped holes overnight: usually a skunk digging for grubs and cutworms.",
 cut:"Cutworms curl into a C and cut transplants off at the soil line. A cardboard collar stops them.",
 crows:"Crows pull up sprouting seed, but they eat huge numbers of grasshoppers, grubs and cutworms.",
 salt:"Salt at 2-3% of the vegetables' weight (20-30 g per kilogram), non-iodized.",
 brine:"Keep it under the brine at 65-75°F.",
 ratio:"Roughly two to three parts brown to one part green, by volume.",
 browns:"Browns: straw, dry leaves, wood chips, cardboard. Greens: kitchen scraps, fresh manure, grass clippings, green weeds.",
 egg:"Rotten-egg smell: anaerobic. Turn immediately.",
 ammonia:"Ammonia smell: too much nitrogen. Add dry straw and turn.",
 cold:"Won't heat: too dry or too much carbon.",
 steam:"Steam when you turn it means the hot phase is going.",
 turn:"While the pile is hot, turn it every 5-7 days.",
 done:"Dark, crumbly, smells like a forest floor, about half the volume you started with, and cool after turning.",
 worms:"Worms showing up means 2-4 weeks out. A month or two resting makes it better.",
 garlic:"Set cloves 2-3 inches deep, 6 inches apart, in rows 12 inches apart. Depth matters: shallow garlic makes small bulbs.",
 straw:"Cover with 4-6 inches of straw and leave it through winter and spring.",
 brush:"Brush off loose soil gently. Don't wash.",
 cure:"Without curing, potatoes rot in storage. Cured, they hold 6 months easily.",
 apples:"Apples and pears keep longest: 32-35°F, humid, 2-6 months.",
 seeds:"Seed, bump up, harden off, transplant, in that order. Bump up at two sets of true leaves; lift by a leaf, never the stem.",
 harden:"Harden off over 7-10 days, a little more sun each day.",
 hail:"After it, wait a few days before deciding what's dead.",
 cover:"Cover before the storm."
};

/* ---------------- icons: small things in a -50..50 box ---------------- */
const IC={
 fork:`<path d="M-30 34L24 -26" stroke="#8a6a48" stroke-width="6" stroke-linecap="round"/><path d="M18 -34L40 -12M22 -38L44 -16M26 -42L48 -20" stroke="#9aa0a8" stroke-width="3.4" stroke-linecap="round"/><path d="M14 -28L34 -8" stroke="#9aa0a8" stroke-width="5"/>`,
 leaves:`<g>${[[-18,0,'#c9902c'],[6,-10,'#b85a2a'],[16,8,'#e0a040'],[-4,12,'#a8642a'],[-22,-14,'#d89a3a']].map(([x,y,c],i)=>`<ellipse cx="${x}" cy="${y}" rx="16" ry="8" fill="${c}" transform="rotate(${i*37} ${x} ${y})"/>`).join('')}</g>`,
 straw:`<g stroke="#e0c878" stroke-width="2.4" stroke-linecap="round">${[-26,-18,-10,-2,6,14,22].map((x,i)=>`<path d="M${x} 28L${x+10-i*3} -30"/>`).join('')}</g><path d="M-26 4H28" stroke="#a88a3a" stroke-width="5"/>`,
 scraps:`<ellipse cx="0" cy="10" rx="30" ry="16" fill="#6a5a3a"/><circle cx="-12" cy="2" r="9" fill="#c86a2a"/><path d="M4 -6l14 -18M10 -2l18 -12" stroke="#6aa040" stroke-width="5" stroke-linecap="round"/><ellipse cx="14" cy="8" rx="9" ry="6" fill="#f0e8d0"/>`,
 compost:`<ellipse cx="0" cy="8" rx="32" ry="20" fill="#2a1e14"/>${[[-14,2],[6,-4],[16,10],[-4,14],[-20,12]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#5a4430"/>`).join('')}<path d="M-6 -2q8 -8 16 0" stroke="#d88a8a" stroke-width="3" fill="none"/>`,
 card:`<rect x="-30" y="-22" width="60" height="44" rx="3" fill="#b8925a"/><path d="M-30 -8H30M-30 6H30" stroke="#8a6a3a" stroke-width="2" opacity=".6"/>`,
 tin:`<rect x="-16" y="-26" width="32" height="52" rx="4" fill="#9aa0a8"/><path d="M-16 -14H16M-16 14H16" stroke="#6a7078" stroke-width="2"/><ellipse cx="0" cy="-26" rx="16" ry="5" fill="#c8ccd2"/>`,
 collars:`${[-18,0,18].map(x=>`<ellipse cx="${x}" cy="0" rx="12" ry="18" fill="none" stroke="#b8925a" stroke-width="6"/>`).join('')}`,
 starts:`<rect x="-34" y="6" width="68" height="22" rx="3" fill="#7a4a2a"/>${[-22,-6,10,24].map(x=>`<path d="M${x} 6q-2 -18 0 -22" stroke="#5a8a3a" stroke-width="3" fill="none"/><ellipse cx="${x-6}" cy="-14" rx="7" ry="4" fill="#7ab050"/><ellipse cx="${x+6}" cy="-16" rx="7" ry="4" fill="#7ab050"/>`).join('')}`,
 garlic:`${[[-14,4],[10,0],[-2,-14]].map(([x,y])=>`<path d="M${x-12} ${y+8}C${x-14} ${y-8} ${x-4} ${y-14} ${x} ${y-22}C${x+4} ${y-14} ${x+14} ${y-8} ${x+12} ${y+8}Z" fill="#efe6d4"/><path d="M${x} ${y-20}V${y+6}" stroke="#c8b898" stroke-width="1.4"/>`).join('')}`,
 cabbage:`<circle cx="0" cy="4" r="30" fill="#7aa060"/><path d="M-26 0C-10 -20 10 -20 26 0M-20 14C-6 0 6 0 20 14" stroke="#c8e0a0" stroke-width="3" fill="none"/><circle cx="0" cy="2" r="12" fill="#a8c890"/>`,
 shreds:`<ellipse cx="0" cy="12" rx="34" ry="14" fill="#c8b890"/>${[0,1,2,3,4,5].map(i=>`<path d="M${-26+i*10} ${10-i%2*4}q8 -10 16 0" stroke="#a8c890" stroke-width="3" fill="none"/>`).join('')}`,
 salted:`<ellipse cx="0" cy="12" rx="34" ry="14" fill="#c8b890"/>${[0,1,2,3,4,5].map(i=>`<path d="M${-26+i*10} ${10-i%2*4}q8 -10 16 0" stroke="#a8c890" stroke-width="3" fill="none"/>`).join('')}${[[-14,0],[6,-4],[16,4]].map(([x,y])=>`<rect x="${x}" y="${y}" width="3" height="3" fill="#fff"/>`).join('')}`,
 wetkraut:`<path d="M-30 -6H30L26 24H-26Z" fill="#8a7a6a"/><ellipse cx="0" cy="-6" rx="30" ry="8" fill="#a8c890"/><ellipse cx="0" cy="-4" rx="20" ry="4" fill="#cfe8f0" opacity=".7"/>`,
 weight:`<ellipse cx="0" cy="8" rx="30" ry="16" fill="#6f6c7a"/><ellipse cx="-8" cy="2" rx="14" ry="5" fill="#b8b4c8" opacity=".45"/>`,
 kraut:`<path d="M-24 -18C-30 10 -24 30 0 30S30 10 24 -18Z" fill="#8a7a6a"/><ellipse cx="0" cy="-18" rx="25" ry="7" fill="#5a5048"/><ellipse cx="0" cy="-22" rx="12" ry="5" fill="#6f6c7a"/>`,
 potatoes:(s,stt)=>`<path d="M-34 -4H34L28 26H-28Z" fill="#7a5a34"/>${[[-16,-8],[0,-12],[16,-8],[-8,-16],[8,-18]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="11" ry="8" fill="${stt=='cured'?'#b89a6a':'#d8c49a'}"/>`).join('')}`,
 fork2:null,
 pods:`${[-14,0,14].map((x,i)=>`<path d="M${x} -30C${x+10} -10 ${x+6} 14 ${x-2} 30" stroke="#d8c8a0" stroke-width="8" stroke-linecap="round" fill="none"/>`).join('')}`,
 beans:`${[[-12,0],[6,-8],[12,8],[-4,12]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="#d8c8b0"/><circle cx="${x-2}" cy="${y}" r="2" fill="#6a3a3a"/>`).join('')}`,
 bean:`<ellipse cx="0" cy="0" rx="16" ry="11" fill="#d8c8b0"/><circle cx="-4" cy="-2" r="3" fill="#6a3a3a"/><circle cx="6" cy="3" r="2" fill="#6a3a3a"/>`,
 cloth:`<rect x="-36" y="-14" width="72" height="28" rx="12" fill="#e8e4dc"/><path d="M-22 -14V14M0 -14V14M22 -14V14" stroke="#b8b0a0" stroke-width="2"/>`,
 hive:`<rect x="-30" y="-22" width="60" height="44" fill="#c8a868"/><path d="M-30 -8H30M-30 8H30" stroke="#8a6a38" stroke-width="2"/><rect x="-8" y="16" width="16" height="6" fill="#3a2a1a"/>`,
 apples:(s,stt)=>`<path d="M-34 -2H34L28 26H-28Z" fill="#8a6440"/>${[[-16,-8],[2,-12],[18,-6],[-6,-18]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="10" fill="${i%2?'#c83a2a':'#e08a30'}"/>${stt=='bruised'&&i==1?`<circle cx="${x+3}" cy="${y+2}" r="4" fill="#6a3a1a"/>`:''}`).join('')}`,
 windfalls:`${[[-14,6],[10,0],[2,16]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="12" fill="#b8502a"/><circle cx="${x+4}" cy="${y-2}" r="4" fill="#5a2a10"/>`).join('')}`,
 mesh:`<rect x="-30" y="-24" width="60" height="48" rx="20" fill="none" stroke="#9aa0a8" stroke-width="3"/><path d="M-30 -8H30M-30 8H30M-12 -24V24M8 -24V24" stroke="#9aa0a8" stroke-width="2"/>`,
 sapling:(s,stt)=>`<path d="M0 -40V10" stroke="#6a4a2c" stroke-width="5"/><path d="M0 -24l-14 -10M0 -30l12 -12" stroke="#6a4a2c" stroke-width="3"/>${stt=='fanned'?`<path d="M0 10l-24 20M0 10l-8 24M0 10l10 24M0 10l24 18" stroke="#c8a878" stroke-width="3" fill="none"/>`:`<ellipse cx="0" cy="18" rx="22" ry="14" fill="#8a7a5a"/>`}`,
 kite:`<path d="M0 -40L26 0L0 44L-26 0Z" fill="#c8402e"/><path d="M0 -40V44M-26 0H26" stroke="#6a1e14" stroke-width="3"/>`,
 thread:`<path d="M-34 20C-10 -20 10 30 34 -14" stroke="#ffd27a" stroke-width="4" fill="none"/><circle cx="34" cy="-14" r="4" fill="#fff0b0"/>`,
 squash:`<ellipse cx="0" cy="6" rx="32" ry="22" fill="#d88a2a"/><path d="M-20 -6Q0 -16 20 -6M-26 8Q0 -2 26 8" stroke="#a85a1a" stroke-width="2" fill="none"/><path d="M0 -16v-10" stroke="#5a6a30" stroke-width="5"/>`,
 pickle:`<path d="M-30 10C-34 -6 -18 -14 0 -12S34 -6 30 10S10 22 -6 20S-28 22 -30 10Z" fill="#6a8a3a"/>${[-16,-4,8,20].map(x=>`<circle cx="${x}" cy="2" r="2" fill="#a8c870"/>`).join('')}`,
 blank:`<rect x="-24" y="-30" width="48" height="60" fill="#efe6cf"/><circle cx="0" cy="-24" r="3" fill="#8a6a40"/>`,
 key:`<circle cx="-18" cy="0" r="13" fill="none" stroke="#c8c8b8" stroke-width="6"/><path d="M-5 0H34M24 0V10M32 0V8" stroke="#c8c8b8" stroke-width="6" stroke-linecap="round"/>`,
 saltbox:`<rect x="-24" y="-20" width="48" height="40" rx="5" fill="#e8e4dc"/><rect x="-24" y="-20" width="48" height="10" fill="#8a7a6a"/>`
};
const ic=k=>(s,stt)=>typeof IC[k]=='function'?IC[k](s,stt):IC[k];

/* ---------------- painters: state drawn over the places ---------------- */
const g=(x,y,inner,k=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${inner}</g>`;
const DR={
 /* the bottom bed: a row of young kale starts, some cut at the soil line, collars, cone holes, a sprout */
 starts:s=>{const n=s.d_cut||0;let o='';[160,230,300,370,440].forEach((x,i)=>{const cut=i<n;
   o+=cut?g(x,800,`<path d="M-4 0L18 -6" stroke="#5a7a3a" stroke-width="3"/><ellipse cx="22" cy="-8" rx="9" ry="4" fill="#5a7a40"/><circle cx="-4" cy="0" r="2" fill="#3a2a1a"/>`)
     :g(x,800,`<path d="M0 0q-2 -22 0 -30" stroke="#4a7a30" stroke-width="3" fill="none"/><ellipse cx="-9" cy="-24" rx="10" ry="5" fill="#6aa048"/><ellipse cx="9" cy="-28" rx="10" ry="5" fill="#6aa048"/><ellipse cx="0" cy="-34" rx="6" ry="4" fill="#8ac060"/>`);
   if(s.d_collared&&!cut)o+=g(x,800,`<ellipse cx="0" cy="-4" rx="11" ry="5" fill="none" stroke="#b8925a" stroke-width="4"/>`)});
   if(s.d_mulched)o+=`<path d="M130 812Q300 800 480 812" stroke="#2a1e14" stroke-width="10" opacity=".7" fill="none"/>`;
   return o},
 holes:s=>{let o='';const n=Math.min(6,s.d_holes||0);for(let i=0;i<n;i++){const x=520+i*22,y=806+(i%2)*6;o+=`<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#1a120c"/><path d="M${x-9} ${y}q9 -7 18 0" stroke="#5a4430" stroke-width="2" fill="none"/>`}return o},
 cabbage:s=>s.d_cabbageTaken==ch(s)?g(880,796,`<ellipse cx="0" cy="0" rx="24" ry="8" fill="#3a2a1a"/><path d="M-10 -2v-6M6 -2v-8" stroke="#5a7a3a" stroke-width="3"/>`):[800,880,960].map(x=>g(x,796,`<circle cx="0" cy="-10" r="22" fill="#6a9050"/><path d="M-18 -14C-6 -28 6 -28 18 -14" stroke="#b8d890" stroke-width="2.4" fill="none"/><circle cx="0" cy="-12" r="9" fill="#9ac080"/>`)).join(''),
 bare:s=>{let o='';
   if(s.d_garlic=='shallow')o+=[340,420,500,580,660,740].map(x=>`<ellipse cx="${x}" cy="680" rx="5" ry="3" fill="#efe6d4"/>`).join('');
   if(s.d_garlic=='deep')o+=`<path d="M310 684H800" stroke="#5a4a30" stroke-width="2" stroke-dasharray="3 30" opacity=".7"/>`;
   if(s.d_garlic=='straw')o+=`<path d="M300 690Q560 662 820 690" stroke="#d8c070" stroke-width="18" stroke-linecap="round" opacity=".9" fill="none"/>`;
   if(s.d_coneSeeds)o+=g(860,690,`<circle r="5" fill="#6a5a30"/>`+(coneUp(s)?`<path d="M0 0q-3 -18 2 -30" stroke="#8ac060" stroke-width="3" fill="none"/><ellipse cx="-7" cy="-30" rx="8" ry="4" fill="#9ad070"/><ellipse cx="9" cy="-32" rx="8" ry="4" fill="#9ad070"/>`:''));
   if(s.d_bedded)o+=`<path d="M120 690Q560 660 980 690" stroke="#2a1e14" stroke-width="20" stroke-linecap="round" opacity=".75" fill="none"/>`;
   if(s.d_tilled==ch(s))o+=`<path d="M300 680l40 -8l40 10l40 -10l40 8l40 -6l40 8l40 -8l40 6" stroke="#3a2a1a" stroke-width="3" fill="none"/>`;
   return o},
 hoops:s=>s.d_clothUp?`<path d="M100 760Q330 700 560 760T1080 760" fill="#efece4" opacity=".55"/><path d="M100 760Q330 700 560 760T1080 760" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>`
   :s.d_shredded&&s.d_shredded>=s.day-1?`<g opacity=".8">${[180,300,420,640,760,900].map((x,i)=>`<path d="M${x} 806l${8+i%3*4} -14M${x+18} 808l-6 -10" stroke="#3a5a2a" stroke-width="3"/>`).join('')}</g>`:'',
 /* the shed: cardboard, a tin, the roll of hail cloth, an empty hive box, the pinned page */
 card:g(690,700,`<rect x="-44" y="-16" width="88" height="20" fill="#9a7a4a"/><rect x="-40" y="-26" width="80" height="12" fill="#b8925a"/><rect x="-36" y="-34" width="72" height="9" fill="#a8844e"/>`),
 tin:g(860,694,IC.tin,.8),
 cloth:g(520,800,`<rect x="-70" y="-16" width="140" height="32" rx="16" fill="#d8d4cc"/><path d="M-40 -16V16M0 -16V16M40 -16V16" stroke="#a8a090" stroke-width="2"/>`),
 hive:g(980,790,`<rect x="-36" y="-30" width="72" height="54" fill="#b89a5a"/><path d="M-36 -12H36M-36 6H36" stroke="#7a5a30" stroke-width="2"/><rect x="-10" y="18" width="20" height="6" fill="#3a2a1a"/>`),
 pinned:g(1100,420,`<rect x="-18" y="-24" width="36" height="48" fill="#efe6cf" opacity=".92"/><path d="M-12 -12h24M-12 -4h20M-12 4h22M-12 12h16" stroke="#6a5a48" stroke-width="1.6" opacity=".6"/><circle cx="0" cy="-20" r="2.6" fill="#3a2a20"/>`),
 jarFull:s=>s.d_jarFull?g(910,150,`<rect x="-22" y="-26" width="44" height="52" rx="6" fill="#d8c8b0" opacity=".55"/>`+(s.d_marked?`<path d="M-14 -10l6 -6l6 6M2 10h10" stroke="#fff" stroke-width="1.4" opacity=".8"/>`:'')):'',
 /* the bays: what is in the new heap, layer by layer; steam when it runs hot; the rain barrel; the key glinting */
 heap:s=>{const L=(s.d_mix||[]).slice(0,12);if(!L.length)return '';const n=L.length,top=796-n*8,hw=110+n*4;
   let o=`<g><clipPath id="dheap"><path d="M${330-hw} 800C${330-hw*.7} ${top+6} ${330-hw*.35} ${top} 330 ${top}S${330+hw*.7} ${top+6} ${330+hw} 800Z"/></clipPath>`;
   o+=`<path d="M${330-hw} 800C${330-hw*.7} ${top+6} ${330-hw*.35} ${top} 330 ${top}S${330+hw*.7} ${top+6} ${330+hw} 800Z" fill="${s.d_hot?'#4a3220':'#8a6a3a'}"/>`;
   o+='<g clip-path="url(#dheap)">'+L.map((k,i)=>{const y=796-i*8;return `<path d="M${330-hw} ${y}Q330 ${y-10} ${330+hw} ${y}" stroke="${k=='b'?(s.d_hot?'#8a6a40':'#d0a860'):(s.d_hot?'#3a4a2a':'#5a7a38')}" stroke-width="5" fill="none" opacity=".85"/>`}).join('')+'</g>';
   o+=`<path d="M${330-hw*.6} ${top+20}l8 -10M${330+hw*.3} ${top+14}l-6 -12M${330} ${top+6}l3 -12" stroke="#e0c878" stroke-width="2" opacity=".8"/>`;
   if(s.d_slump)o+=`<path d="M${330+hw*.2} ${top+30}q40 10 ${hw*.7} 30" stroke="#4a4a3a" stroke-width="16" opacity=".55" fill="none"/>`;
   if(s.d_wet)o+=[360,410,450].map((x,i)=>`<circle cx="${x}" cy="${top+14+i*6}" r="3" fill="#a8d0f0" opacity=".8"/>`).join('');
   if(s.d_hot)o+=`<ellipse cx="330" cy="${top+30}" rx="${hw*.6}" ry="26" fill="#ff9a50" opacity=".1"/><g opacity=".9">${A.steam(330,top-6,6,hw*1.1,9)}</g>`;
   return o+'</g>'},
 barrel:g(1000,780,`<rect x="-26" y="-40" width="52" height="66" rx="8" fill="#5a4030"/><path d="M-26 -24H26M-26 10H26" stroke="#2a1e14" stroke-width="3"/><ellipse cx="0" cy="-40" rx="26" ry="8" fill="#2a3a4a"/><ellipse cx="0" cy="-41" rx="18" ry="4" fill="#8ab0d0" opacity=".5"/>`),
 bales:g(1450,700,''),
 /* the orchard */
 hiveUnder:s=>s.d_hiveSet?g(330,780,`<rect x="-36" y="-30" width="72" height="54" fill="#b89a5a"/><path d="M-36 -12H36M-36 6H36" stroke="#7a5a30" stroke-width="2"/>`+(s.d_swarm=='settled'?`<g opacity=".9">${[0,1,2,3,4,5].map(i=>A.bee(-30+i*12,-40-(i%3)*10,.5,{seed:i})).join('')}</g>`:'')):'',
 swarm:s=>s.d_swarm=='settled'?'':g(330,560,`<path d="M-30 -50C-36 0 -20 40 0 46C20 40 36 0 30 -50Z" fill="#7a5a20" opacity=".85"/>${[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${-24+(i*13)%50}" cy="${-36+(i*29)%80}" r="3" fill="#e8b040" class="tw" style="animation-delay:-${i*.4}s"/>`).join('')}<path d="M-40 -56H40" stroke="#3a2a1a" stroke-width="8"/>`),
 mesh:g(1400,790,`<rect x="-26" y="-34" width="52" height="60" rx="22" fill="none" stroke="#9aa0a8" stroke-width="3"/><path d="M-26 -10H26M-26 10H26M-8 -34V26M10 -34V26" stroke="#9aa0a8" stroke-width="1.6"/>`),
 wrapped:s=>s.d_wrapped?`<rect x="1440" y="640" width="60" height="150" rx="20" fill="none" stroke="#9aa0a8" stroke-width="3" opacity=".8"/><path d="M1440 680H1500M1440 720H1500M1440 760H1500" stroke="#9aa0a8" stroke-width="1.6" opacity=".7"/>`:'',
 planted:s=>s.d_treePlanted?`<path d="M960 720V600M960 640l-24 -20M960 620l20 -24" stroke="#4a3220" stroke-width="6" stroke-linecap="round"/><ellipse cx="960" cy="722" rx="46" ry="10" fill="#2a1e14"/>`:'',
 /* the root cellar: the board and knife, the bowl, a new crock, its stone */
 board:g(200,640,`<rect x="-60" y="-10" width="120" height="20" rx="4" fill="#8a6440"/><path d="M-10 -14L50 -14" stroke="#c8ccd2" stroke-width="5" stroke-linecap="round"/><path d="M-24 -14H-10" stroke="#3a2a1a" stroke-width="7" stroke-linecap="round"/>`),
 bowl:s=>g(320,650,`<path d="M-56 -10C-50 30 50 30 56 -10Z" fill="#a86a3a"/><ellipse cx="0" cy="-10" rx="56" ry="12" fill="#5a3418"/>`+(s.d_bowl?`<ellipse cx="0" cy="-12" rx="44" ry="8" fill="${s.d_bowl=='wet'?'#b8d0a0':'#c8d8a8'}"/>`+(s.d_bowl=='wet'?`<ellipse cx="0" cy="-12" rx="30" ry="4" fill="#d8eef8" opacity=".8"/>`:''):'')),
 crock:s=>g(160,760,`<path d="M-44 -50C-54 10 -40 50 0 50S54 10 44 -50Z" fill="#8a7a6a"/><ellipse cx="0" cy="-50" rx="45" ry="11" fill="#3a302a"/>`+(s.d_krautPacked?`<ellipse cx="0" cy="-50" rx="38" ry="8" fill="${s.d_fuzz?'#9a9a8a':'#a8c890'}"/>`+(s.d_fuzz?`<circle cx="-12" cy="-52" r="6" fill="#d8d8d0" opacity=".9"/><circle cx="6" cy="-50" r="5" fill="#d0d0c8"/>`:''):'')+(s.d_weighed?`<ellipse cx="0" cy="-56" rx="26" ry="9" fill="#6f6c7a"/>`:'')),
 stone:g(270,806,`<ellipse cx="0" cy="0" rx="28" ry="11" fill="#6f6c7a"/><ellipse cx="-8" cy="-4" rx="12" ry="4" fill="#b8b4c8" opacity=".45"/>`),
 saltbox:g(560,520,IC.saltbox,.9),
 coatGone:`<rect x="1290" y="360" width="190" height="400" fill="#120e18"/><path d="M1300 760V430Q1385 340 1470 430V760Z" fill="#e8c088" opacity=".55"/><path d="M1300 760V430Q1385 340 1470 430V760Z" fill="url(#lw)" opacity=".5"/>`,
 /* the end: four tiny cairns round the door frame, and a fifth once you've made it */
 cairns:s=>{const m=s.marks||[];let o='';[[300,500],[300,560],[388,500],[388,560]].forEach(([x,y],i)=>{if(m.includes(i))o+=g(x,y,`<path d="M-6 6h12M-4 1h8M-2 -4h4" stroke="${s.d_assembled?'#ffe0a0':'#d8cbb0'}" stroke-width="2.4"/>`)});
   if(s.d_mine)o+=g(344,590,`<path d="M-6 6h12M-4 1h8M-2 -4h4" stroke="#ffe0a0" stroke-width="2.4"/>`);return o}
};
/* the soil world: the golden threads lit, dark, or faint; the grub glowing after the hunters came */
const soilDraw=s=>{const lit=s.d_joined&&!s.d_torn,dark=!!s.d_torn;const c=lit?'#ffd27a':dark?'#2a2418':'#a88a4a',o=lit?.9:dark?.7:.35;
  let p=`<g opacity="${o}"><path d="M790 480C900 520 1000 470 1150 500S1350 560 1500 520" stroke="${c}" stroke-width="${lit?4:2.4}" fill="none"/><path d="M780 600C880 640 1020 600 1120 660S1300 700 1420 680" stroke="${c}" stroke-width="${lit?3:2}" fill="none"/>`;
  if(dark)p+=`<path d="M1060 470l14 22M1200 660l-10 20" stroke="#0a0806" stroke-width="10"/>`;
  if(lit)p+=[[900,505],[1150,500],[1020,630]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#fff0b0" class="tw"/>`).join('');
  p+='</g>';
  if(s.d_grub=='followed')p+=`<g opacity=".7"><circle cx="1050" cy="760" r="60" fill="#c8602a" opacity=".25"/><circle cx="1050" cy="760" r="30" fill="#e8a060" opacity=".25" class="tw"/></g>`;
  if(s.d_grub=='pinched')p+=`<ellipse cx="1050" cy="770" rx="70" ry="40" fill="#0e0a08" opacity=".85"/>`;
  return p};

/* ---------------- skunk: a small figure for the night visitor ---------------- */
const skunk=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="2" rx="46" ry="7" fill="#000" opacity=".3"/><g class="brth"><path d="M-40 0C-44 -26 -20 -40 6 -36C22 -34 32 -24 34 -10L44 -4C46 2 40 4 34 2L-36 2Z" fill="#141218"/><path d="M-30 -30C-10 -40 14 -38 30 -18" stroke="#f0eef4" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="40" cy="-6" r="2" fill="#e8e8f0"/></g><g class="vtilt" style="transform-box:fill-box;transform-origin:90% 90%"><path d="M-38 -10C-70 -30 -76 -70 -50 -84C-36 -70 -40 -40 -30 -24Z" fill="#141218"/><path d="M-44 -30C-62 -48 -60 -66 -52 -76" stroke="#f0eef4" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>`;

/* ---------------- the seasons: overlays painted onto every outdoor story picture ---------------- */
const OVER={
 summer:s=>`<rect width="1600" height="900" fill="#ffd27a" opacity=".07"/><rect y="560" width="1600" height="340" fill="#c8a040" opacity=".06"/>`,
 fall:s=>`<rect width="1600" height="900" fill="#d8783a" opacity=".08"/><g opacity=".9">${A.leaves(41,9,0,1600,60,['#c9902c','#b85a2a','#e0a040'])}</g>`,
 winter:s=>`<rect width="1600" height="900" fill="#dfe6f8" opacity=".18"/><path d="M0 806Q400 788 800 800T1600 794V900H0Z" fill="#eef2fb" opacity=".5"/><path d="M0 806Q400 788 800 800T1600 794" stroke="#ffffff" stroke-width="2" opacity=".4" fill="none"/>${A.snow(57,14,0,1600,'#f2f0f8',1.4)}`
};
const overlay=s=>{if(!s||ch(s)<2)return '';const o=OVER[sea(s)];return o?o(s):''};
const WRAPPED=new Set();
function wrapArts(){for(const k of Object.keys(HS.ART)){if(WRAPPED.has(k))continue;let sp='';try{sp=HS.spaceOf(k)}catch(e){}
  if(sp!=='out'||/^(arc_|vis_|bl_|sec_|black|chapter)/.test(k))continue;
  const f0=HS.ART[k];WRAPPED.add(k);HS.ART[k]=(s,n)=>f0(s,n)+overlay(s)}}

/* ---------------- small helpers for the puzzles ---------------- */
const coneUp=s=>!!s.d_coneSeeds&&spring(s)&&ch(s)>s.d_coneSeeds;
const init=s=>{if(s.d_init)return;s.d_init=1;s.d_cut=2;s.d_holes=1;s.d_starts=1;s.d_grub='alive';s.d_mix=s.d_mix||[]};
const mixOf=s=>{const L=s.d_mix||[];const b=L.filter(x=>x=='b').length,gg=L.length-b;return{b,g:gg,n:L.length}};
const mixGood=s=>{const m=mixOf(s);return m.g>=1&&m.b>=2*m.g&&m.b<=3*m.g&&m.n>=6};
const addLayer=(k,item,line)=>s=>{s.d_mix=s.d_mix||[];const lines=[];
  if(s.d_mix.length>=12){return ["The heap is as high as I can reach. It wants something other than more."]}
  s.d_mix.push(k);BL.drop(item);lines.push(line);const m=mixOf(s);
  if(k=='g'&&m.g>m.b&&m.g>=2&&!s.d_slump){s.d_slump=1;lines.push(q('garden_buildgreen',1))}
  if(m.n==6)lines.push("{note:waist high now}");
  delete s.d_cold;return lines};
const GREENS={d_scraps:"The scrap pail, tipped in. Peelings, cores, eggshells. A thin wet layer.",d_windfalls:"Windfalls, bruised and sweet, on the heap.",a_peel:"The kitchen peelings go on the heap.",b_manure:"Goat bedding, a forkful, steaming a little in the cold."};
const BROWNS={d_leaves:"An armful of leaves, thick. They crackle as they settle.",d_straw:"Straw, shaken out loose, so the air can stay in it.",d_card:"A sheet of cardboard, torn up small. The heap takes it like bread."};
/* a pressed page found: by number in sec_pg (the Found count), by node in pages (as A keeps them) */
const pgn=(s,n)=>(s.sec_pg||[]).includes(n)||(s.pages||[]).includes('sec_pg'+n)||(s.pages||[]).includes(n);
const pressedPage=(i,node,lines)=>s=>{s.sec_pg=s.sec_pg||[];if(!s.sec_pg.includes(i))s.sec_pg.push(i);if(!(s.pages||[]).includes(node))(s.pages=s.pages||[]).push(node);return lines.map(n=>q(node,n))};

/* rhythm: turning the hot heap, pressing the kraut, flying the kite (a breath under the thumb, as A's drill) */
function turnHeap(){return s=>{s.d_tg=0;BL.rhythm({at:[805,640],per:5,idle:10,
  beat:(s,b)=>{if(!has('d_fork')){BL.write(["My hands are empty. The fork is somewhere else."]);return 'end'}
    if(b.fast){if(!s.d_turnFast){s.d_turnFast=1;s.grip.grasp=Math.min(3,(s.grip.grasp||0)+1);BL.write([q('garden_turnhard',0),q('garden_turnhard',1)],{pen:'fast'})}else BL.write(["{fast}Faster.{/fast} A corner of it moves."]);return}
    if(!b.good){BL.write(["I lose the swing of it, and find it."],{kind:'notice'});return}
    s.d_tg=(s.d_tg||0)+1;
    if(s.d_tg==1){BL.write([qs('garden_turnslow',0,1)]);return}
    if(s.d_tg==2){BL.write([q('garden_turnslow',1)]);return}
    BL.doAct({say:[q('garden_turnslow',2),q('garden_turnask',0),{e:E.steam}],set:'d_turned',skilled:'d_bays',trace:'mud',hint:true});
    if(summer(s)&&s.d_heapWet&&(s.d_heapWoke||0)<3){s.d_heapWoke=3;s.d_landActed=1}BL.paint();return 'end'}})}}
function massage(){return s=>{s.d_mg=0;BL.rhythm({at:[320,640],per:4.5,idle:10,
  beat:(s,b)=>{if(s.d_bowl!='salted'){return 'end'}
    if(b.fast){s.d_mfast=(s.d_mfast||0)+1;if(s.d_mfast==1){s.grip.grasp=Math.min(3,(s.grip.grasp||0)+1);BL.write(["{fast}I squeeze hard and fast.{/fast} My hands ache. The cabbage only bruises, and stays dry."])}return}
    if(!b.good){BL.write(["I lose the breath of it."],{kind:'notice'});return}
    s.d_mg=(s.d_mg||0)+1;
    if(s.d_mg==1){BL.write(["{slow}Press, and let go.{/slow} The shreds give a little under my palms."]);return}
    if(s.d_mg==2){BL.write(["Press, and let go. It squeaks. Then it stops squeaking and goes soft."]);return}
    BL.doAct({say:["Press, and let go. A shine on the shreds, then a pool in the bottom of the bowl. It weeps.","I didn't wring it out of the cabbage. The salt asked, and I only kept pressing."],set:'d_wept',fx:s=>{s.d_bowl='wet'},hint:true});BL.paint();return 'end'}})}}
function flyKite(){return s=>{s.d_kg=0;BL.rhythm({at:[1100,300],per:5,idle:10,
  beat:(s,b)=>{if(b.fast){s.d_kfast=(s.d_kfast||0)+1;if(s.d_kfast==1){BL.write([q('arc_kfly',0)],{pen:'fast'});s.grip.grasp=Math.min(3,(s.grip.grasp||0)+1)}else BL.write(["It dives. I pull. It dives harder."]);return}
    if(!b.good){BL.write(["The string goes slack, and tight."],{kind:'notice'});return}
    s.d_kg=(s.d_kg||0)+1;if(s.d_kg<3){BL.write([s.d_kg==1?"I let out a little string. It steadies.":"A little more. It climbs."]);return}
    BL.doAct({say:[q('arc_kfly',1)],set:'d_kiteUp',take:'d_kite',hint:true});BL.paint();return 'end'}})}}

/* the kraut bowl: salt onto the shreds in the bowl; lifting them out */
const SQUASH=[{if:s=>summer(s),say:"Green and hard, the size of a fist, under leaves big as hats. Not yet."},
 {if:s=>!has('d_squash')&&s.d_squashDay!==s.day,say:"I lift one. It's heavy, and the stem snaps clean, dry as a twig.",give:'d_squash',fx:s=>{s.d_squashDay=s.day}},{say:"One is enough to carry for now."}];
const SALTBOWL=[{if:s=>s.d_bowl=='dry',say:["I scatter the salt over the shreds in the bowl and turn them with my hands. It's less than I'd think."],essentials:E.salt,fx:s=>{s.d_bowl='salted'},hint:true},
 {if:s=>!s.d_bowl,say:"Salt, and nothing in the bowl to salt. {note:the cabbage first}"},{say:"It's salted already."}];
const BOWLOUT=[{if:s=>s.d_bowl=='wet',say:"I lift the wet shreds out in two handfuls, brine running down my wrists.",give:'d_wetkraut',fx:s=>{delete s.d_bowl}},
 {if:s=>s.d_bowl=='salted',say:"I take them out again, dry.",give:'d_salted',fx:s=>{delete s.d_bowl}},
 {if:s=>s.d_bowl=='dry',say:"I take the shreds out again.",give:'d_shreds',fx:s=>{delete s.d_bowl}},{say:"An empty bowl."}];
/* the potatoes, cured under the bench: up again for the cellar */
const potsUnder=s=>['d_potatoes','d_potatoes2'].find(i=>s.items[i]&&Array.isArray(s.items[i].at)&&s.items[i].at[0]=='d_shed');
const POTSUP=[{if:potsUnder,say:s=>[st(potsUnder(s))=='cured'?"I pull the sacking out from under the bench. Their skins have gone firm and dry. They'd keep now.":"I pull the sacking out from under the bench. Still soft-skinned, but they'll do."],
  fx:s=>{const i=potsUnder(s);if(!BL.give(i))BL.write(["My hands are full."])},hint:true},{say:"Nothing under there but the dark."}];

/* ---------------- the arc: chapters, cards, dawns, day heads ---------------- */
const NEXT={ch1:'arc_ch2',arc_ch2:'arc_ch3',arc_ch3:'arc_ch4',arc_ch4:'arc_ch5',arc_ch5:'arc_ch6'};
const TITLE={arc_ch2:'Chapter Two: The First Morning.',arc_ch3:'Chapter Three: Long Light.',arc_ch4:'Chapter Four: All the Way Round.',arc_ch5:'Chapter Five: Staying In.',arc_ch6:'Chapter Six: Under the Hill.'};
const SEASON_OF={arc_ch2:'spring',arc_ch3:'summer',arc_ch4:'fall',arc_ch5:'winter',arc_ch6:'spring'};
/* the night of the hail: the cloth held, or it didn't; said once, in the morning */
const wxToday=s=>!!s.wx&&s.wx.day==s.day&&s.wxDone!=s.wx.day;
const wxEve=s=>!!s.wx&&s.wx.day==s.day+1&&!s.d_hailed;
function hailNight(s){if(s.d_hailed)return;s.d_hailed=s.day;s.d_landActed=1;if(s.d_clothUp)s.d_hailSaved=1;else s.d_shredded=s.day+1}
/* the drawing under the door at the end of each season, from arc.js, verbatim */
const EVE={ch1:s=>[q('end',1)],arc_ch2:s=>[q('arc_eve2',1),q('arc_eve2',2),q('arc_eve2',3)],arc_ch3:s=>[q('arc_eve3',1),q('arc_eve3',2),q('arc_eve3',3)],
  arc_ch4:s=>[q('arc_eve4',1),q('arc_eve4',2),q('arc_eve4',3)],arc_ch5:s=>[q('arc_eve5',1),q('arc_eve5',2),q('arc_eve5',3),q('arc_eve5',4)]};
const CARD={ch1:s=>["Chapter One ends here.","The first night goes over the roof while I sleep. Something in the ground under the garden goes on working."],
  arc_ch2:s=>[q('arc_end2',0),q('arc_end2',1)],arc_ch3:s=>[q('arc_end3',0),q('arc_end3',1)],arc_ch4:s=>[q('arc_end4',0),q('arc_end4',1)],arc_ch5:s=>[q('arc_end5',0),q('arc_end5',1)]};
/* each dawn head names one need per region, in plain words: the fire, the barn, the water, the garden */
const DAWN={arc_ch2:{h:'Grey light. The stove is cold. The kids are due. The ditch is dry. The beds want starts.',t:s=>[q('arc_wake',0),q('arc_wake',1)]},
  arc_ch3:{h:'High summer. The oven wants bread. The goats want slow hands. Thunderheads in the west. The hoops are bare.',t:s=>[q('arc_sum',0),q('arc_sum',1)]},
  arc_ch4:{h:'Cold morning. The woodpile is low. The barn has its hard work waiting. The cellar bins are empty. The garlic wants the cold.',t:s=>[q('arc_fall',0),q('arc_fall',1)]},
  arc_ch5:{h:'Snow. The fire wants banking. The goats want hay and open water. The ditch is under ice. The beds want their blanket.',t:s=>[q('arc_win',0),q('arc_win',1)]},
  arc_ch6:{h:'Before light. Thaw in the eaves. The low door in the crock cellar stands open.',t:s=>[q('arc_thaw',0),q('arc_thaw',1),q('arc_thaw',2)]}};
const HEADS={spring:['Grey morning. Mist on the pond.','Blossom loud with bees.','Rain in the night. Everything rinsed.','Cold first thing, then warm.','Wind from the ridge, smelling of snowmelt.','Swallows under the barn eaves again.'],
  summer:['Late summer, hot, the bees loud.','Long light. Dust on everything.','Thunderheads building in the west.','Still. The grass ticking in the heat.','Warm rain at dawn.','Grasshoppers going up like sparks.'],
  fall:['Gold light, sideways.','Frost on the pail.','Smoke in everything.','Leaves coming down all night.','Wind from the ridge.','Geese, very high.'],
  winter:['Snow on snow.','Grey morning. Frost on the pail.','The ditch talking under the ice.','Cold enough that the air rings.','Tracks across the yard I didn\'t make.','The longest dark, and then a little less.']};
/* the dawn head: the first light of the old head, then one plain need from each region's first open goal */
function dawnHead(s,h){try{const R=window.__blend.REGIONS,L=[];
  for(const id of ['a','b','c','d']){const G=(R[id]||{}).goals;if(!Array.isArray(G))continue;
   for(const g of G){let ok=false;try{ok=(!g.if||g.if(s))&&!(g.done&&g.done(s))}catch(e){}if(!ok)continue;
    const w=typeof g.dawn=='function'?g.dawn(s):g.dawn;if(w){L.push(w);break}}}
  if(L.length<2)return h;return [String(h).split('. ')[0].replace(/\.$/,'')+'.',...L].join(' ')}catch(e){return h}}
const enterChap=next=>s=>{s.chap=next;s.season=SEASON_OF[next]||s.season;s.d_chapDay=s.day;delete s.d_turnTo;s.d_headDay=s.day;
  const d=DAWN[next];if(d)setTimeout(()=>BL.write(d.t(s),{head:dawnHead(s,d.h)}),0);
  if(next=='arc_ch2'&&s.d_starts&&!s.d_springPlanted){/* the old starts are gone to the frost; the bed waits for new ones */s.d_starts=0}
  if(next=='arc_ch3'||next=='arc_ch4'){s.d_grub='alive'}
  try{mirrorAsk(s)}catch(e){}
  setTimeout(()=>{BL.paint();BL.sound()},10)};
/* season work: each region's list for this season, functions or flag names; a region is done when its list is non-empty and all pass */
function seasonDone(s){const R=window.__blend.REGIONS,season=SEASON_OF[s.chap]||'spring';let n=0;
  for(const m of Object.values(R)){const L=(m.season||{})[season]||[];if(!L.length)continue;
    try{if(L.every(x=>typeof x=='function'?!!x(s):!!s[x]))n++}catch(e){}}return n}
function chapterDue(s){if(s.chap=='arc_ch6'||!NEXT[s.chap])return null;if(s.chap=='ch1')return NEXT.ch1;
  const days=s.day-(s.d_chapDay||1)+1;if(days>=2&&seasonDone(s)>=3)return NEXT[s.chap];
  if(days>=5){s.d_turnCost=seasonDone(s)<3?s.chap:null;return NEXT[s.chap]}return null}
/* what the season cost, when it turned before the work was done: one line, no scolding */
const COST={ch1:null,arc_ch2:"Spring went by me. Some of what wanted doing will go undone, and the year goes on anyway.",
  arc_ch3:"The summer went over without asking. The land kept what it could.",
  arc_ch4:"The leaves are down. Not everything got put up. The winter will be longer for it.",
  arc_ch5:"The snow is going. Some of the beds slept bare."};
/* the engine writes PAGES.bl_nightfall each night; D adds the season's last drawing and points Sleep at the chapter card */
(function hookNightfall(){const P=window.__blend.PAGES;let v=P.bl_nightfall||{art:'@here',t:["The day comes to its end on the page."],c:[["Sleep","@close"]]};
  try{Object.defineProperty(P,'bl_nightfall',{configurable:true,enumerable:true,get:()=>v,set:nv=>{
    const s=BL.S;if(!nv||!s||!s.d_turnTo){v=nv;return}
    const from=s.d_turnFrom,t=nv.t.slice();
    /* the drawings are found at the house door now (m_mystery), not told on the chapter's last page */
    const eve=EVE[from]&&!(from!='ch1'&&BL.m&&BL.m.eveSkip)?EVE[from](s):[];t.splice(t.length-1,0,...eve);
    v={...nv,t,c:[["Sleep","d_card"]]}}})}catch(e){console.warn('[d] nightfall hook',e)}})();

/* ---------------- things that need the season: what the garden is doing now ---------------- */
const gardenNow=s=>({1:"The garden has gone to seed in the dusk: dead vines, heavy squash lying in the rows, a few tall poles leaning together.",
  2:"The garden is waking: the beds dark and raked, the poles waiting, a green haze on everything that was brown.",
  3:"The garden is roaring: squash leaves big as hats, the poles lost under beans, bees in everything.",
  4:"The garden is going over: the squash vines black at the edges, the beans dry and rattling on the poles.",
  5:"The garden under snow: humps where the beds are, the poles standing up out of it like the bones of a tent.",
  6:"The snow is going back into the ground. The beds come up dark and wet and smelling of everything."})[ch(s)];

/* ---------------- goals: the reason for every task (MYSTERY.md 2, contract 5.1) ----------------
   Each goal says what I need and why; its step rings the next thing. Hints notice first; hint2 names the act. When the
   engine has its goals system (BL.goal) it picks the goal of the day and walks me to `at`; until then this guide does. */
const seenT=(s,id)=>!!(s.seen&&s.seen[id]);
const potsHeld=s=>has('d_potatoes')?'d_potatoes':has('d_potatoes2')?'d_potatoes2':null;
const read=id=>{try{return BL.read(id)}catch(e){return false}};
const tv=s=>ch(s)>=4?'ask':'take';
const API=()=>typeof BL.goal=='function';
const PL=p=>window.__blend.PLACES[p]||{};
const isD=p=>/^d_/.test(p||'')&&!PL(p).world;
const lcw=x=>String(x||'it').replace(/^(The|A|An) /,m=>m.toLowerCase());
const cap=x=>String(x||'').charAt(0).toUpperCase()+String(x||'').slice(1);
const atP=(s,pl,st)=>s.place==pl?st:{to:pl,hint:st.walk||null,hint2:'Go to '+lcw(PL(pl).where)+'.'};
const answerQ=id=>{try{if(BL.answer&&!(BL.answered&&BL.answered(id)))BL.answer(id)}catch(e){}};
/* the cardboard collars: card from the shed, the tin, the bench, the beds */
function collarStep(s){
 if(!seenT(s,'d_beds.starts')&&!read('d_cut'))return atP(s,'d_beds',{t:'d_beds.starts',say:'Tap the young starts along the bottom bed.',hint:'Some of the young starts are lying down.',hint2:'Tap the young starts.',walk:'Down the steps, some of the young starts are lying down.'});
 if(has('d_collars'))return atP(s,'d_beds',{t:'d_beds.starts',item:'d_collars',hint:'A ring round each stem. A wall no cutworm gets round.',hint2:'Put the collars round the starts.',walk:'The starts are still out there, unguarded.'});
 const go='Cut at the soil line, not eaten. The seed shed keeps cardboard.';
 if(!has('d_card'))return atP(s,'d_shed',{t:'d_shed.card',v:tv(s),hint:'Flattened cardboard, stacked under the bench.',hint2:'Take a sheet of cardboard.',walk:go});
 if(!has('d_tin')&&!s.d_tinOut)return atP(s,'d_shed',{t:'d_shed.tin',v:tv(s),hint:'A tin on the bench, open at both ends.',hint2:'Take the old tin.',walk:go});
 return atP(s,'d_shed',{t:'d_shed.bench',item:'d_card',hint:'Card, and a tin the width of a stem.',hint2:'Wrap the card round the tin at the bench.',walk:go})}
/* the kraut: cabbage, board, bowl, salt, press, crock, stone */
function krautStep(s){
 const salt0=has('d_salt')?'d_salt':has('c_salt')?'c_salt':null;
 if(s.d_krautPacked&&!s.d_weighed)return has('d_weight')?atP(s,'d_crocks',{t:'d_crocks.crock',item:'d_weight',hint:'A few shreds float. Everything wants to be under the brine.',hint2:'Set the flat stone on the crock.'})
  :atP(s,'d_crocks',{t:'d_crocks.stone',v:tv(s),hint:'A flat river stone on the floor, heavy enough to mean it.',hint2:'Lift the flat stone.'});
 if(has('d_wetkraut'))return atP(s,'d_crocks',{t:'d_crocks.crock',item:'d_wetkraut',hint:'The empty crock, glazed brown.',hint2:'Pack the wept cabbage into the crock.'});
 if(s.d_bowl=='wet')return atP(s,'d_crocks',{t:'d_crocks.bowl',v:tv(s),hint:'The shreds are sitting in their own brine.',hint2:'Lift them out of the bowl.'});
 if(s.d_bowl=='salted')return atP(s,'d_crocks',{t:'d_crocks.bowl',v:'make',hint:'Salted, and still dry.',hint2:'Press the shreds. Press, and let go.'});
 if(s.d_bowl=='dry')return salt0?atP(s,'d_crocks',{t:'d_crocks.bowl',item:salt0,hint:'Dry shreds. Something has to pull the water out.',hint2:'Salt the shreds in the bowl.'})
  :atP(s,'d_crocks',{t:'d_crocks.salt',v:tv(s),hint:'A box of coarse salt on the shelf.',hint2:'Take the salt.'});
 if(has('d_salted'))return atP(s,'d_crocks',{t:'d_crocks.bowl',item:'d_salted',hint:'A wide bowl, empty.',hint2:'Tip the salted shreds into the bowl.'});
 if(has('d_shreds'))return atP(s,'d_crocks',{t:'d_crocks.bowl',item:'d_shreds',hint:'A wide bowl, empty.',hint2:'Put the shreds in the bowl.'});
 if(has('d_cabbage'))return atP(s,'d_crocks',{t:'d_crocks.board',item:'d_cabbage',hint:'A board scored with a thousand cuts, and a knife.',hint2:'Slice the cabbage on the board.',walk:'The crock cellar has a board and a knife.'});
 return atP(s,'d_beds',{t:'d_beds.cabbages',v:tv(s),hint:'Cabbages, tight and cold.',hint2:'Ask for a cabbage.',walk:'In the beds, cabbages tight with frost.'})}
/* the garlic: the braid, the cold felt first, deep, straw */
function garlicStep(s){
 if(s.d_garlic=='deep'){if(has('d_straw'))return atP(s,'d_beds',{t:'d_beds.bare',item:'d_straw',hint:'The cloves are in, deep. The cold is coming.',hint2:'Cover the bed with straw.'});
  return atP(s,'d_bays',{t:'d_bays.bales',v:tv(s),hint:'Straw bales, gold, against the fence.',hint2:'Pull an armful of straw.',walk:'The bays keep straw for blankets.'})}
 if(!has('d_garlic'))return atP(s,'d_beds',{t:'d_beds.braid',v:tv(s),hint:'A braid of garlic hangs by the shed door.',hint2:'Break some heads off the braid.'});
 if(!read('d_frost')&&!s.d_felt)return atP(s,'d_beds',{t:'d_beds.bare',v:'read',hint:'The bare bed, raked smooth. The sky is very clear.',hint2:'Feel how cold the ground is.'});
 return atP(s,'d_beds',{t:'d_beds.bare',item:'d_garlic',hint:'The bare bed, cold all through.',hint2:'Set the cloves in the bare bed, deep.'})}
/* the heap gone cold in summer: feel it, water it, the fork, turn it with the breath */
function heapStep(s){
 if(!read('d_heap'))return atP(s,'d_bays',{t:'d_bays.hot',v:'read',hint:'No steam over the middle bay.',hint2:'Feel inside the heap.'});
 if(!s.d_heapWet)return atP(s,'d_bays',{t:'d_bays.barrel',v:tv(s),hint:'Dry as a bird\'s nest in the middle. The rain barrel is full.',hint2:'Carry water from the barrel to the heap.'});
 if(!has('d_fork'))return atP(s,'d_bays',{t:'d_bays.fork',v:tv(s),hint:'The fork, leaning on the bays.',hint2:'Take the fork.'});
 return atP(s,'d_bays',{t:'d_bays.hot',v:'make',hint:'Wet now in the middle, and still cold.',hint2:'Turn the heap, with the breath.'})}
const D_GOALS=[
 {id:'d_g_dig',kind:'need',if:s=>ch(s)==1&&!s.d_loop1,done:s=>!!s.d_dug1,need:'dig what waits under the dead vines',
  why:'supper. the vines are black, and something is under them',at:'d_garden',w:2,
  step:s=>{if(s.place!='d_garden')return null;
   if(!seenT(s,'d_garden.potatoes'))return {t:'d_garden.potatoes',say:'Tap the dead vines along the ridge.',hint:'Dead vines lie flat along a ridge of soil.',hint2:'Tap the dead vines.'};
   if(!s.d_speared&&!has('d_fork')&&!s.d_forkOut)return {t:'d_garden.fork',v:'take',hint:'A fork stands in the row, its handle worn to a palm.',hint2:'Take the fork.'};
   if(!s.d_speared&&has('d_fork'))return {t:'d_garden.potatoes',item:'d_fork',hint:'Something waits under the dead vines.',hint2:'Use the fork on the dead vines.'};
   return {t:'d_garden.potatoes',v:'open',hint:'The fork found one. Hands find the rest.',hint2:'Dig with your hands.'}},
  answer:["Potatoes, cold and pale, coming up like eggs from a nest. Supper, and more than supper."]},
 {id:'d_g_look',kind:'question',if:s=>ch(s)==1&&!s.d_loop1&&!!s.d_dug1&&!s.d_collared,done:s=>read('d_cut'),need:'find what cuts the young starts',
  why:'some of them are lying down, cut at the ground',sign:'d_cut',at:'d_beds',w:2,
  step:s=>s.place=='d_beds'?{t:'d_beds.starts',v:'read',say:'Tap the young starts along the bottom bed.',hint:'Some of the young starts are lying down.',hint2:'Look at where they are cut.'}:null},
 {id:'d_g_collar',kind:'need',if:s=>((ch(s)==1&&!s.d_loop1&&!!s.d_dug1)||(ch(s)==2&&!!s.d_springPlanted))&&!!s.d_starts,done:s=>!!s.d_collared,need:'put a collar round each start',
  why:s=>ch(s)==1?'a cutworm cuts them at the soil line, at night':'last fall something cut them at the soil line',at:'d_beds',w:3,step:collarStep,
  answer:["A ring of cardboard round every stem, a hand high. Nothing gets round that in the dark."]},
 {id:'d_g_cure',kind:'need',if:s=>ch(s)==1&&!s.d_loop1&&!!potsHeld(s)&&!s.d_curing,done:s=>!!s.d_curing,need:'put the potatoes somewhere warm and dark',
  why:'cold and wet, they rot. the shed keeps the day\'s warmth',at:'d_shed',w:2,
  step:s=>{const pt=potsHeld(s);return pt?atP(s,'d_shed',{t:'d_shed.under',item:pt,hint:'Under the bench it is warm, and dark.',hint2:'Set the potatoes under the bench to cure.',walk:'The potatoes want somewhere warm and dark for a while, before the cold.'}):null}},
 {id:'d_g_soil',kind:'need',if:s=>ch(s)==2&&!s.d_springPlanted,done:s=>!!s.d_springPlanted,need:'plant the starts',
  why:'the soil crumbles now. it didn\'t yesterday',sign:'d_squeeze',at:'d_beds',w:3,dawn:'The beds want starts.',
  step:s=>!read('d_squeeze')?atP(s,'d_beds',{t:'d_beds.starts',v:'read',hint:'The bottom bed lies raked and empty.',hint2:'Squeeze a handful of the soil.',walk:'The bottom bed is raked and waiting.'})
   :!has('d_starts')?atP(s,'d_shed',{t:'d_shed.pots',v:tv(s),hint:'A tray of young kale on the shelf, leaning to the window.',hint2:'Take the tray of starts.',walk:'In the seed shed, a tray of starts leans to the window.'})
   :atP(s,'d_beds',{t:'d_beds.starts',item:'d_starts',hint:'The bottom bed, crumbling and ready.',hint2:'Set the starts out in the bottom bed.'}),
  answer:["A row of young kale along the bottom bed, every one standing."]},
 {id:'d_g_heap',kind:'need',if:s=>summer(s)&&(s.d_heapWoke||0)<3,done:s=>(s.d_heapWoke||0)>=3,need:'turn the heap',
  why:'it has gone cold. something stopped',sign:'d_heap',at:'d_bays',w:2,step:heapStep,dawn:'No steam over the bays.',
  answer:["Steam over the middle bay again, going up slow in the heat. It breathes."]},
 {id:'d_g_apples',kind:'need',if:s=>fall(s)&&ch(s)>=4&&!s.d_keepers,done:s=>!!s.d_keepers,need:'pick the apples',
  why:'they come away in the hand now',sign:'d_ripe',at:'d_orchard',w:2,dawn:'Apples glow in the old trees.',
  step:s=>s.place!='d_orchard'?null:!read('d_ripe')?{t:'d_orchard.ladder',v:'read',hint:'Apples, red over gold, in the oldest tree.',hint2:'Cup an apple in your hand.'}:{t:'d_orchard.ladder',v:'open',hint:'They lift away when they are ready.',hint2:'Lift one, cupped.'},
  answer:["A basket of keepers, stems on. Not one pulled."]},
 {id:'d_g_kraut',kind:'need',if:s=>fall(s)&&ch(s)>=4&&!(s.d_krautPacked&&s.d_weighed),done:s=>!!(s.d_krautPacked&&s.d_weighed),need:'put the cabbage up for the winter',
  why:'the cabbages are tight with frost. an empty crock waits',at:'d_crocks',w:2,step:krautStep,
  answer:["Under the stone, under the brine. Now it is the cellar's work, not mine."]},
 {id:'d_g_garlic',kind:'need',if:s=>fall(s)&&ch(s)>=4&&s.d_garlic!='straw',done:s=>s.d_garlic=='straw',need:'get the garlic in',
  why:'clear, still, sharp stars. frost by morning',sign:'d_frost',at:'d_beds',w:2,step:garlicStep,dawn:'The garlic wants the cold.',
  answer:["The bed under its straw. Nothing to see. Under it, cloves in the dark, deep enough."]},
 {id:'d_g_blanket',kind:'need',if:s=>winter(s)&&!s.d_bedded,done:s=>!!s.d_bedded,need:'cover the beds',
  why:'the snow wants a blanket under it',at:'d_beds',w:2,dawn:'The beds want their blanket.',
  step:s=>has('d_compost')?atP(s,'d_beds',{t:'d_beds.bare',item:'d_compost',hint:'The bare bed, frozen at the edges.',hint2:'Spread the compost over the bare bed.'})
   :has('d_straw')?atP(s,'d_beds',{t:'d_beds.bare',item:'d_straw',hint:'The bare bed, frozen at the edges.',hint2:'Shake the straw over the bed.'})
   :atP(s,'d_bays',{t:'d_bays.aged',v:tv(s),hint:'The last bay, low and dark. Finished.',hint2:'Fill a basket with the dark crumbs.',walk:'In the last bay, compost, finished and dark.'}),
  answer:["The beds asleep under their dark blanket. The snow can come."]},
 /* the pressed pages (clues): each page says where the next one is, and that is the reason to go */
 {id:'d_g_page3',kind:'clue',if:s=>spring(s)&&pgn(s,2)&&!pgn(s,3),done:s=>pgn(s,3),need:'find the middle tree in blossom',
  why:'the page in the cattails said: the next one is in blossom, in the middle tree',at:'d_orchard',w:1,
  step:s=>s.place=='d_orchard'?{t:'d_orchard.crack',v:tv(s),hint:'In the middle tree, about the height of my heart, a crack in the bark.',hint2:'Ease out what is in the crack.'}:null,
  answer:["I fold it in with the other two. The blossom still smells of the tree."]},
 {id:'d_g_page6',kind:'clue',if:s=>winter(s)&&ch(s)>=5&&pgn(s,5)&&!pgn(s,6),done:s=>pgn(s,6),need:'look under the cushion in the window seat',
  why:'the gold leaf page said: the last one, when the snow comes',at:'d_window',w:1,
  step:s=>s.place=='d_window'?{t:'d_window.cushion',v:tv(s),hint:'The window seat, deep as a bed. A corner of the cushion lifts a little.',hint2:'Lift the cushion.'}:null,
  answer:["I sit on the cushion a while, over the place where it waited, warm from the stove."]}
];
/* the end of the year (chapter six): the low door, the hollows, the centre, the four marks, the doorframe, the nail,
   the north field. Each step says why: the question it answers is who scratches the little cairns (m_q_marks) */
const MARKAT=[['a_road','a_road.cairn'],['b_barn','b_barn.beam'],['c_creek','c_creek.stone'],['c_cellar','c_cellar.lintel']];
const W6=(need,why,st)=>Object.assign({need,why},st);
function endStep(s){
 if(ch(s)<6)return null;const pl=s.place||'';
 if(s.d_mine)return W6('go up to the north field','the long coat on the cellar peg. the mist, and something in it',pl=='d_end'?{t:'d_end.north',v:'stay',hint:'Up the field, the mist.',hint2:'Stay, and look up the north field.'}:{to:'d_end',hint:'The north field waits in the mist, past the doorframe.',hint2:'Go to the end of the garden.'});
 if(!s.d_risen){
  if(pl=='d_void')return W6('stay at the centre','everything here leans toward it',{t:'d_void.centre',v:'stay',hint:'Everything here leans toward the centre.',hint2:'Stay at the centre.'});
  if(pl=='d_under')return W6('sit where they sat','five hollows, worn by sitting. who sat here?',{t:'d_under.hollows',hold:1,hint:'Five hollows in the floor, worn by sitting.',hint2:'Hold your finger on the hollows.'});
  return W6('go through the low door','it stood shut all year. now it stands open',{to:'d_under',hint:'In the crock cellar, the low door stands open.',hint2:'Go through the low door in the crock cellar.'})}
 const m=s.marks||[];
 if(!s.d_assembled&&m.length<4){const k=[0,1,2,3].find(i=>!m.includes(i));const [mp,mt]=MARKAT[k];
  const why='who scratches the little cairns? one piece is still missing';
  if(k==2&&!s.c_bare)return W6('find the last little cairn',why,pl=='c_creek'?{t:'c_creek.bank',v:'take',hint:'The stones out there are slick. Bare feet would feel them.',hint2:'Sit on the rock and take your boots off.'}:{to:'c_creek',hint:'Something is scratched on a stone in the creek.',hint2:'Go to the creek.'});
  return W6('find the last little cairn',why,pl==mp?{t:mt,hint:'Something small is scratched here.',hint2:'Look closely.'}:{to:mp,hint:'One mark is still missing from the wall.',hint2:'Go and find the last mark.'})}
 if(!s.d_assembled)return W6('read the marks together','four pieces, four places. they belong together',pl=='d_end'?{t:'d_end.frame',v:'stay',hint:'The marks on the doorframe, all four.',hint2:'Stay at the doorframe and read them.'}:{to:'d_end',hint:'The marks belong together now, at the doorframe.',hint2:'Go to the doorframe.'});
 return W6('make my own mark','there is room on the frame for one more',pl=='d_end'?{t:'d_end.nail',v:tv(s),hint:'A bent nail in the doorframe.',hint2:'Take the nail.'}:{to:'d_end',hint:'Back at the doorframe, something is loose.',hint2:'Go to the doorframe.'})}
/* the pressed pages: each says where the next one is; when nothing else is asked, that is the hint (low) */
function pageStep(s){
 if(spring(s)&&!pgn(s,3)&&s.place=='d_orchard')return {t:'d_orchard.crack',v:tv(s),prio:'low',hint:'Something rolled thin in a crack of the middle tree.',hint2:'Ease out what is in the crack.'};
 return null}
/* is anything open in the water region (C leads on its own ground while it is) */
const cOpen=s=>{try{return ((window.__blend.REGIONS.c||{}).goals||[]).some(g=>(!g.if||g.if(s))&&!g.done(s)&&(!g.step||!!g.step(s)||(typeof g.at=='function'?g.at(s):g.at)!=s.place))}catch(e){return false}};
const dress=(g,st,s)=>st?Object.assign({need:g.need,why:typeof g.why=='function'?g.why(s):g.why,goal:g.id},st):null;
/* hands full and the step asks for something that will be given: set one thing down first (the engine does this for
   Take; from chapter four the hand asks instead). The oldest thing no goal is waiting on goes down first. */
const KEEP=/^(d_potatoes2?|d_squash|d_keepers|d_apples|d_wetkraut|d_shreds|d_salted|d_compost|d_straw|d_garlic|d_cabbage|d_salt|c_salt|d_fork|d_collars|d_card|d_tin|d_starts|d_cloth|c_bucket|c_check|c_lamp)$/;
function roomStep(s,st){try{if(!st||!st.t||st.v!='ask'||st.down)return st;const B=window.__blend;if(!B.hands)return st;
 const h=B.hands(),all=[h.L,h.R].concat(h.pack||[]);if(all.some(x=>!x))return st;
 const keep=[st.item].concat(st.keep||[]);const age=i=>((s.items||{})[i]||{}).t||0;
 const c=all.filter(i=>i&&!keep.includes(i)).sort((a,b)=>(KEEP.test(a)-KEEP.test(b))||(age(a)-age(b)));
 return c.length?Object.assign({},st,{down:c[0],hint:'My hands are full. Set something down first.',hint2:'Set something down.'}):st}catch(e){return st}}
const guide=(s,o)=>roomStep(s,guide0(s,o));
function guide0(s,o){
 if(o&&o.page)return null;
 {const e=endStep(s);if(e&&(!o||!o.world||s.place=='d_void'))return e}
 if(PL(s.place).world)return null;
 for(const g of D_GOALS){let ok=false;try{ok=(!g.if||g.if(s))&&!g.done(s)}catch(e){}if(!ok)continue;
  const st=g.step&&g.step(s);
  if(st&&!st.to)return dress(g,st,s);
  /* the way there: from D's own ground always; from elsewhere only without the engine's goals, after the first loops */
  const walk=st||(s.place!=g.at?{to:g.at,hint:cap(typeof g.why=='function'?g.why(s):g.why)+'.',hint2:'Go to '+lcw(PL(g.at).where)+'.'}:null);
  /* from the ditch, the reason is the water: it is going there already */
  if(walk&&!st&&/^c_(ditch|pond)$/.test(s.place||'')&&s.water)Object.assign(walk,{hint:'The side ditch runs off toward the garden, wet now.',hint2:'Follow the water down to the garden.'});
  if(walk&&(isD(s.place)||(!API()&&(ch(s)>=2||!!s.c_loop1)&&(!/^c_/.test(s.place||'')||!cOpen(s)))))return dress(g,walk,s);
  if(isD(s.place)||API())continue;break}
 if(isD(s.place))return pageStep(s);
 return null}

/* ---------------- light: dusk in the orchard, and the closing image at the house wall ---------------- */
const WASH=(cx,cy,rx,ry,o,id,c0='#ffd9a0',c1='#e8a868')=>`<defs><radialGradient id="${id}"><stop offset="0" stop-color="${c0}" stop-opacity=".9"/><stop offset=".45" stop-color="${c1}" stop-opacity=".35"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})" opacity="${o}"/>`;
const FLOOR=(o=.15,id='dflr')=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0a868" stop-opacity="0"/><stop offset="1" stop-color="#e0a868" stop-opacity="1"/></linearGradient></defs><rect y="560" width="1600" height="340" fill="url(#${id})" opacity="${o}"/>`;
const LIFT={
 /* the end: the window lit, a small fire breathing, and the stag pale at the field edge */
 d_end:s=>`<rect width="1600" height="900" fill="#8a84a8" opacity=".1"/>`+WASH(400,480,260,170,.45,'dewn')+WASH(1000,720,330,170,.6,'defr','#ffc890','#d8783a')
   +(s.stag?'':`<g opacity=".55">${WASH(1440,520,120,100,.6,'destg','#e8e6f0','#a8b0c8')}</g>`)+FLOOR(.12,'deflr'),
 /* the old trees at dusk: low sideways light through the trunks */
 d_orchard:s=>`<rect width="1600" height="900" fill="#d8b890" opacity=".08"/>`+WASH(1500,560,700,320,.4,'dosn','#ffd8a8','#d89a68')+FLOOR(.14,'doflr'),
 /* the crock cellar: a lantern on the shelf, and warm stone underfoot */
 d_crocks:s=>`<rect width="1600" height="900" fill="#b89878" opacity=".1"/>`+WASH(640,420,420,300,.5,'dcln')+FLOOR(.15,'dcflr')
};
const liftArt=(key,place)=>{const f0=HS.ART[key];if(!f0)return;const w=(s,n)=>{const o=f0(s,n);return s&&s.place==place&&!s.mwv?o+LIFT[place](s):o};HS.ART[key]=w};
/* hot spots back into the dusk: the garden moon is a quiet disc with a soft halo, not a flare */
const quietMoon=o=>String(o).replace('<circle cx="1300" cy="170" r="34" fill="#efe8d6" opacity=".9"/>','<circle cx="1300" cy="170" r="70" fill="#efe6d2" opacity=".1"/><circle cx="1300" cy="170" r="34" fill="#efe6d2" opacity=".85"/>')
  .replace(/<ellipse cx="1300" cy="170" rx="200" ry="200" fill="url\(#c1glacier\)"[^>]*\/>/,'').replace(/<circle cx="1300" cy="170" r="230" fill="url\(#lc\)"[^>]*\/>/,'');
/* placeholder pictures redrawn: crayon drawings under the hill, a hand-ruled chart with pins, the table's chair and pencils */
const CRAYON=[
 /* a house */ c=>`<path d="M-40 34V-2L0 -34L40 -2V34Z" stroke="${c}" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M-8 34V12H10V34" stroke="${c}" stroke-width="4" fill="none"/><path d="M18 -6h12v12h-12z" stroke="#c8902a" stroke-width="4" fill="#e8c060" opacity=".8"/><path d="M24 -26v-14" stroke="${c}" stroke-width="5"/>`,
 /* a sun */ c=>`<circle cx="0" cy="0" r="18" fill="#e8b040" opacity=".75" stroke="#c87a20" stroke-width="4"/>${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return `<path d="M${f(Math.cos(a)*26)} ${f(Math.sin(a)*26)}L${f(Math.cos(a)*40)} ${f(Math.sin(a)*40)}" stroke="#c87a20" stroke-width="4" stroke-linecap="round"/>`}).join('')}`,
 /* five hollows in a round floor */ c=>`<ellipse cx="0" cy="6" rx="56" ry="26" stroke="${c}" stroke-width="3" fill="none" opacity=".55"/>${[[-30,0],[-12,16],[12,16],[30,0],[0,-8]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="4.5" fill="${i==4?'#f4ecd8':c}" stroke="${c}" stroke-width="2.4" opacity=".85"/>`).join('')}`,
 /* a fire with hands round it */ c=>`<path d="M-30 30h60" stroke="#5a4a3a" stroke-width="5"/><path d="M-12 28C-16 6 -4 -6 0 -24C6 -6 16 6 12 28Z" fill="#e07a3a" opacity=".8"/><path d="M-50 10q10 -12 22 -4M50 10q-10 -12 -22 -4" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 /* a goat with enormous ears */ c=>`<path d="M-30 10h50v-22h-50zM20 -12l14 -14M-24 10v18M-8 10v18M8 10v18M18 10v18" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 -24l-22 -6M30 -24l10 -18" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`];
const crayons=o=>{let i=0;return String(o).replace(/<path d="M-50 20q20 -30 40 0t40 0" stroke="(#[0-9a-f]+)" stroke-width="4" fill="none"\/><circle cx="-?\d+" cy="-16" r="10" fill="none" stroke="#5a4a3a" stroke-width="3"\/>/g,(m,c)=>{const k=CRAYON[i++%CRAYON.length](c);return `<g stroke-linecap="round" opacity=".88">${k}</g>`})};
const CHART=s=>{let o='';for(let i=0;i<6;i++){const x=210+i*193;
  o+=`<path d="M${x+8} 586h168" stroke="#3a2a1c" stroke-width="1.6" opacity=".5"/>`+[0,1,2,3].map(j=>`<path d="M${x+8+j*56} 578v16" stroke="#3a2a1c" stroke-width="1.6" opacity=".45"/>`).join('')
   +`<circle cx="${x+92}" cy="152" r="6" fill="${['#c03a2a','#b8a060','#3a5a8a'][i%3]}"/><circle cx="${x+90}" cy="150" r="2" fill="#fff" opacity=".6"/>`}
  return o+`<path d="M200 132L1362 128" stroke="#3a2a1c" stroke-width="1.4" opacity=".35"/>`};
const TABLE=s=>`<ellipse cx="800" cy="600" rx="420" ry="60" fill="#ffd9a0" opacity=".16"/>`
  +`<g transform="translate(1060 592) rotate(-18)"><rect x="-40" y="-3" width="80" height="6" rx="2" fill="#c89a40"/><path d="M40 -3L52 0L40 3Z" fill="#e8d0a8"/><path d="M49 -1L52 0L49 1Z" fill="#2a2018"/></g>`
  +`<g transform="translate(620 610) rotate(12)"><rect x="-30" y="-3" width="60" height="6" rx="2" fill="#6a8a5a"/><path d="M30 -3L40 0L30 3Z" fill="#e8d0a8"/></g>`
  +`<g opacity=".9"><path d="M1300 700h110v-14h-110z" fill="#5a4028"/><path d="M1306 700v150M1404 700v150" stroke="#4a3220" stroke-width="12"/></g>`;
/* the shed's capsule-shaped roll becomes rolled cloth with a tie and a spiral end */
DR.cloth=g(520,800,`<rect x="-70" y="-17" width="140" height="34" rx="6" fill="#d8d0c0"/><path d="M-70 -17h140" stroke="#efe8dc" stroke-width="3" opacity=".7"/><path d="M-40 -17v34M44 -17v34" stroke="#8a6a48" stroke-width="5"/><ellipse cx="70" cy="0" rx="10" ry="17" fill="#c8c0b0"/><path d="M70 -10a7 10 0 1 1 -1 18a4 6 0 1 1 1 -10" stroke="#9a9080" stroke-width="2" fill="none"/>`);

/* ================= the region ================= */
BL.region({
 id:'d',
 guide,
 goals:D_GOALS,
 sleepAt:['d_garden.bench'],
 /* reading the land: the signs in the garden */
 signs:{
  d_cut:{glyph:'tracks',verb:'Look at the cut',note:'cut at the soil line, not eaten: a cutworm, at night'},
  d_squeeze:{glyph:'squeeze',verb:'Squeeze the soil',note:'squeeze a handful: crumbs are ready, a smear is too wet, dust is thirsty'},
  d_heap:{glyph:'warmth',verb:'Feel the heap',note:'a cold heap: too dry, or no air in it'},
  d_ripe:{glyph:'ripe',verb:'Cup an apple',note:'ripe fruit lifts away. unripe holds on'},
  d_bees:{glyph:'birds',verb:'Watch the bees',note:'bees home early, all at once: weather coming'},
  d_frost:{glyph:'dew',verb:'Feel the cold',note:'clear, still, sharp stars: frost by morning'}},
 glyphs:Object.fromEntries(Object.entries({
  squeeze:'<path d="M10 25c0-8 4-12 10-12s10 4 10 12"/><path d="M12 29h16"/><circle cx="14" cy="34" r="1.6"/><circle cx="21" cy="35" r="1.6"/><circle cx="27" cy="33" r="1.6"/>',
  ripe:'<circle cx="20" cy="24" r="10"/><path d="M20 14c0-4 2-7 5-8M20 15c-3-3-7-3-9-1"/>'}).filter(([k])=>!BL.GLYPHS[k])),
 /* the hail (contract 5.4): D's part is the garden under its cloth */
 weather:{hail:{signs:['d_bees'],ready:{garden:s=>!!s.d_clothUp},exposed:{garden:'the beds are bare under their hoops'},
  after:{garden:["In the night the hail came, white stones bouncing knee high, and the cloth over the beds held. Torn in one corner. Under it, everything green.",
   "In the night the hail came. In the morning the beds are shredded, leaves torn to ribbons, stems snapped. I sit down in them."]}}},
 /* the land remembers (contract 5.3) */
 echoes:[
  {id:'d_e_crows',if:s=>!!(s.m_crowsCalm||Object.keys(s.met||{}).some(k=>/crow/.test(k))),wait:{season:'spring'},at:'d_beds',line:"Crows along the seed rows, walking, turning things over. One of them is white. None of them flies when I come down the steps."},
  {id:'d_e_garlic',if:s=>s.d_garlic=='straw',wait:{season:'spring'},at:'d_beds',line:"Green spears through the straw, a row of them, exactly where my hands put them in the cold."},
  {id:'d_e_heap',if:s=>(s.d_heapWoke||0)>=3,wait:{season:'fall'},at:'d_bays',line:"The heap I woke in the summer has gone dark and crumbly. It smells of the ground under old trees."}],
 public:['c_salt','c_cellarkey'],
 art:{
  d_orch:(s,n)=>spring(s)?HS.ART.arc_orchard(s,n):HS.ART.garden_orchard(s,n)+(winter(s)?`<g opacity=".85">${[[260,420,200,120],[800,380,300,140],[1290,430,200,110]].map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#e8eef8"/>`).join('')}</g>`:'')+overlay(s),
  d_crk:(s,n)=>HS.ART.garden_crocks(s,n)+(ch(s)>=6?DR.coatGone:'')
 },
 live:{d_orch:(s,n)=>spring(s)?(HS.LIVE.arc_orchard?HS.LIVE.arc_orchard(s,n):''):(HS.LIVE.garden_orchard?HS.LIVE.garden_orchard(s,n):''),d_crk:(s,n)=>HS.LIVE.garden_crocks?HS.LIVE.garden_crocks(s,n):''},
 outdoor:['d_orch'],
 pages:{
  /* the chapter card and putting it down: excluded from the choice budget (chapter screens) */
  d_card:{art:'arc_card',t:s=>{const from=s.d_turnFrom||'ch1',to=s.d_turnTo||NEXT[from];return (CARD[from]?CARD[from](s):[]).concat([{v:TITLE[to]||''}])},
   c:s=>[["Wake","@close",s2=>{const to=s2.d_turnTo||NEXT[s2.d_turnFrom||'ch1'];if(to)enterChap(to)(s2)}],["Put it down a while","d_off"]]},
  d_off:{art:'arc_card',t:s=>[q('arc_off',0),q('arc_off',1)],c:[["I'm back","@close",s2=>{const to=s2.d_turnTo||NEXT[s2.d_turnFrom||'ch1'];if(to)enterChap(to)(s2)}]]},
  /* the bee */
  d_bee0:{art:'@here',speaker:'d_bee',t:["I don't move. She comes down out of the blossom on a line I can almost see, and hangs in the air in front of my face, close enough that her hum is in my teeth.",
    {say:"Sweet here."},"She turns once, a slow circle, and the light catches the dust on her legs.",{say:"Sweeter there. I carry the difference."}],
   c:[["Stay still","d_bee1"],["Let her go","@part"]]},
  d_bee1:{art:'@here',speaker:'d_bee',t:["She settles on the back of my hand. Her feet are like nothing. Her fur is gold to the root.",
    {say:"One tree cannot make fruit of itself. It waits for the other one."},{say:"I am the road between them."},
    "She lifts, and looks back, if a bee can look back."],
   c:[["Let her go","@part"]],journey:{guide:'d_bee',into:'d_beej0',label:'Go with her'}},
  d_beej0:{art:'garden_mbloom',where:'Inside the bloom',figure:[1060,420,3.2,0],t:[q('garden_mbb2',0),q('garden_mbb2',1),q('garden_mbb2',2)],c:[["Come back out","@part"]]},
  /* the land figure */
  d_land0:{art:'@here',speaker:'d_land',t:["They kneel by the new heap the way you kneel by a sleeping animal, and push one bare hand into its side, up to the wrist, and keep it there.",
    "They don't look at me. They are listening with the hand.",{say:"Here."},"They draw the hand out. Steam comes after it, a little ghost in the cold."],
   c:[["Put my hand in beside theirs","d_land1"],["Stay where I am","@part"]]},
  d_land1:{art:'@here',speaker:'d_land',t:["I kneel and push my hand in where theirs was. On top it is only cool and damp. Deeper, it is warm, then warmer, like the flank of something alive.",
    {say:"The heat is in the middle. Not the top."},{say:"Feed the middle. Turn the outside in."},"They stand, and brush their knees, and their knees don't need brushing."],
   c:[["Let them go","@part"]],journey:{guide:'d_land',into:'d_landj0',label:'Go down with them'}},
  d_landj0:{art:'arc_mroots',where:'Under the land',figure:[1180,560,1.6,0],t:[q('arc_mr0',1),q('arc_mr1',1),"{drift}The heap, the beds, the old trees, the barn's muck, one body, warm where it is working.{/drift}"],c:[["Come back up","@part"]]},
  /* writing, at the long table, in chapter six */
  d_write:{art:'arc_table',t:s=>[q('arc_write',0),q('arc_write',1)],c:[["Let the house teach you.","d_wrote"],["Watch before you change anything.","d_wrote"],["When you fail, it's how the land talks back.","d_wrote"]]},
  d_wrote:{art:'arc_table',fx:s=>{s.arc_wrote=1},t:s=>q('arc_wrote'),c:[["Go on","@close"]]},
  /* your own mark at the house wall */
  d_cairn:{art:'sec_wall',t:s=>[q('sec_cairn0',0),q('sec_cairn0',1),q('sec_cairn0',2)],c:[["An open hand","d_cairn1"],["An eye","d_cairn1"],["Nothing. Just the stones","d_cairn1"]]},
  d_cairn1:{art:'sec_wall',fx:s=>{s.d_mine=1},t:s=>[q('sec_cairn1',0),q('sec_cairn1',1),q('sec_cairn1',2)],c:[["Go on","@close"]]},
  /* the coat in the north field, and beginning again */
  d_coat0:{art:'arc_north',t:s=>[q('arc_coat',0),q('arc_coat',1),q('arc_coat',2)],c:[["Wave back","d_coat1"]]},
  d_coat1:{art:'arc_north',t:s=>q('arc_waveback'),c:[["Go in","d_fin"]]},
  d_fin:{art:'arc_card',t:s=>[q('arc_fin',0),q('arc_fin',2),{v:"Let go, and go in."}],c:[["Begin again","@close",s=>{const r=(s.arc_round||0)+1;setTimeout(()=>{try{window.__blend.reset();window.__blend.S.arc_round=r}catch(e){console.warn(e)}},60)}],["Put it down a while","d_off2"]]},
  d_off2:{art:'arc_card',t:s=>[q('arc_off',0),q('arc_off',1)],c:[["I'm back","d_fin"]]}
 },
 places:{
  d_garden:{art:'garden',where:'The garden',view:700,kind:'out',dot:[1000,620],
   head:(s,first)=>first?'The garden, in the dusk.':null,
   colored:s=>!!(s.d_turned||s.d_garlic=='straw'||s.d_collared),
   enter:(s,first)=>{init(s);const c=ch(s);
     if(first&&c==1){s.d_nowCh=1;return [qs('garden',0,1),"Into the hillside beyond, a low wooden door: the crock cellar."]}
     if(s.d_nowCh!==c){s.d_nowCh=c;const L=[gardenNow(s)];if(first)L.push("Into the hillside beyond, a low wooden door: the crock cellar.");return L}
     return null},
   onSit:[{if:night,say:["I lie back between the rows. The soil is still a little warm from the day. The moon goes over without hurrying.","My eyes close before I decide they should."],fx:s=>setTimeout(()=>BL.night(),BL.instant?0:900)}],
   life:s=>night(s)?["Something small and sure of itself moves along the edge of the beds, stopping, digging, moving on."]:["A worm comes up through the soil by my hand, tastes the air, and goes back down."],
   away:["The garden kept growing while I was gone. It didn't wait to be watched."]},
  d_beds:{art:'garden_beds',where:'The beds',view:470,kind:'out',dot:[940,660],
   head:(s,first)=>first?'Below the garden, the beds.':null,
   colored:s=>!!(s.d_collared||s.d_garlic=='straw'||s.d_bedded),
   enter:(s,first)=>{init(s);const L=[];if(first){L.push(q('garden_bed0',0));if(s.d_starts&&!s.d_collared&&ch(s)==1)L.push("Along the bottom bed, under the hoops, a row of young starts. Some of them are lying down.")}
     if(s.d_tornPending){delete s.d_tornPending}
     if(ch(s)>=2&&s.d_ghostBeds!==ch(s)){s.d_ghostBeds=ch(s);ghostOr(s,"it is only seen sideways",x=>x.place=='b_north')}
     /* straight down from the storm: what the ice did, seen now (the morning keeps its own line) */
     if(s.c_stormed&&wxToday(s)&&s.d_iceSeen!==s.day){s.d_iceSeen=s.day;L.push(s.d_clothUp?"Hailstones in the paths between the beds, going to water. The cloth sags with them, and holds.":"Ice lies in the rows like spilled salt. Under it the leaves are torn to ribbons.")}
     return L.length?L:null},
   life:s=>night(s)?["Close by, a small sound of digging. Then a pause, as if whatever it is heard me think."]:["A crow drops off the fence, walks the bare bed in a straight line, turns something over, and eats it."],
   away:["The beds did their own slow work while I was away. Nothing in them was waiting for me."]},
  d_shed:{art:'garden_shed',where:'The seed shed',view:820,kind:'barn',temp:'warm',dot:[1060,600],
   head:(s,first)=>first?'The seed shed.':null,
   enter:(s,first)=>{const L=first?[qs('garden_shed0',0,2),q('garden_shed0',1)]:[];
     if(ch(s)>=2&&s.d_ghostShed!==ch(s)){s.d_ghostShed=ch(s);ghostOr(s,"it rose while I wasn't looking",x=>x.place=='a_oven'||x.place=='a_kitchen')}
     return L.length?L:null},
   onSit:[{if:s=>!s.d_shedsat,set:'d_shedsat',say:s=>[q('garden_shedsit',0),q('garden_shedsit',1),q('garden_shedsit',2)]}],
   life:["The jars don't do anything. Dust turns in the window light, and something in one of the jars settles with a tick."],
   away:["The seeds in the jars didn't notice I was gone. That is their gift."]},
  d_bays:{art:'garden_bays',where:'The bays',view:700,camY:70,kind:'out',dot:[1110,700],
   head:(s,first)=>first?'The bays, steam in the cold.':null,
   colored:s=>!!(s.d_turned||s.d_hot),
   enter:(s,first)=>{init(s);const L=[];if(first)L.push(q('garden_bay0',0),q('garden_bay0',1));
     if(s.d_hot&&!s.d_hotSeen){s.d_hotSeen=1;L.push("The new heap is steaming. Last night it was a pile of things. This morning it is breathing.")}
     if(s.d_cold&&!s.d_coldSeen){s.d_coldSeen=1;L.push("The new heap sits there, cold and quiet. Nothing in it has started.")}
     return L.length?L:null},
   stillFirst:s=>s.d_hot?12:18,
   life:s=>s.d_hot?["The heap ticks and settles. Steam goes up from it slow, the way breath goes up from a sleeping animal in the cold."]:["A wren goes in and out of the slats of the last bay, busy with something only she can see."],
   away:["The heap went on working while I was gone. It doesn't need me to watch it, only to feed it."]},
  d_crocks:{art:'d_crk',bed:'garden_crocks',where:'The crock cellar',view:700,kind:'cellar',temp:'cold',dot:[1240,560],
   head:(s,first)=>first?'Under the hill, the crock cellar.':null,
   enter:(s,first)=>{const L=[];if(first)L.push(q('garden_crock0',1),q('garden_crock0',2));
     if(s.d_krautPacked&&!s.d_weighed&&s.day>s.d_krautPacked&&!s.d_fuzz){s.d_fuzz=1;L.push("The crock. Even from the steps I can see it: a grey bloom on the shreds that float above the brine.")}
     if(s.d_krautPacked&&s.d_weighed&&s.day>s.d_krautPacked&&!s.d_sour){s.d_sour=1;L.push("The crock smells sharp and green and clean from the foot of the steps. Under the stone, the brine has risen over everything.")}
     if(ch(s)>=6&&!s.d_doorSeen){s.d_doorSeen=1;L.push(q('arc_under0',0),q('arc_under0',1))}
     return L.length?L:null},
   onSit:[{if:s=>!s.d_darksat,set:'d_darksat',letgo:'coat',say:s=>[q('garden_darksit',0),q('garden_darksit',1),q('garden_darksit',2)]}],
   life:["Somewhere two crocks away, a bubble rises through brine and breaks. The cellar is doing its slow keeping."],
   away:["The crocks kept souring in the dark while I was gone. Keeping is what they do."]},
  d_orchard:{art:'d_orch',bed:s=>spring(s)?'arc_orchard':'garden_orchard',where:'The old trees',view:760,kind:'out',dot:[860,760],
   head:(s,first)=>first?'Below the house, the old trees.':null,
   colored:s=>!!(s.d_treePlanted||s.d_keepers||s.d_swarm=='settled'||s.d_wrapped),
   enter:(s,first)=>{const L=[];
     if(spring(s)&&!s.d_orchSpring){s.d_orchSpring=1;L.push(q('arc_orch',0),q('arc_orch',1))}
     else if(first)L.push(q('garden_orc0',0),q('garden_orc0',1));
     if(summer(s)&&!s.d_swarmSeen){s.d_swarmSeen=1;L.push("In the oldest tree, hanging from a low branch like a dark fruit the size of my head: a swarm. It hums. It moves without going anywhere.")}
     if(ch(s)>=2&&s.d_ghostOrch!==ch(s)){s.d_ghostOrch=ch(s);ghostOr(s,"the flat stone, dry on top",x=>x.place=='c_creek')}
     return L.length?L:null},
   stillFirst:s=>summer(s)&&s.d_hiveSet&&s.d_swarm!='settled'?(s.d_beeTaught?8:20):18,
   life:s=>spring(s)?[q('arc_bloom',1)]:["An apple lets go somewhere down the row and lands in the grass with a soft thump."],
   away:["The trees went on doing what trees do. They don't count the days. They count the cold."]},
  d_end:{art:'end',where:'The house wall',view:600,kind:'out',dot:[600,520],
   dream:s=>s.d_assembled&&!s.d_endLift?0:0,
   enter:(s,first)=>first?[q('end',0)]:null,
   life:["The fire breathes red and less red. The house is warm at my back."],
   away:["The stars moved while I was gone. The house stayed where it was."]},
  d_wall:{art:'arc_wall',where:'The little room',view:780,kind:'room',dot:[540,500],
   head:(s,first)=>first?'The little room at the back of the house.':null,
   enter:(s,first)=>first?[q('arc_wall',0),q('arc_wall',1)]:s.d_risen&&!s.d_lastSeen?(s.d_lastSeen=1,[q('arc_last',0),q('arc_last',1),q('arc_last',2)]):null,
   life:["The paper on the wall ticks as the room warms. A pin I didn't notice catches the light."],
   away:["The wall waited. It's good at that."]},
  d_window:{art:'arc_window',where:'The window seat',view:800,kind:'room',dot:[560,500],
   enter:(s,first)=>first?[q('arc_window',0)]:null,
   onSit:[{if:s=>!s.d_nothing,set:'d_nothing',letgo:'nothing',say:s=>[q('arc_nothing',0),q('arc_nothing',1),q('arc_nothing',2)]}],
   life:s=>[hotT('arc_window','sec_still')],
   away:["The snow kept coming while I was gone. The cat didn't move."]},
  d_table:{art:'arc_table',where:'The long table',view:800,kind:'room',dot:[560,500],
   enter:(s,first)=>first?[q('arc_table',0)]:null,
   life:["The lamp makes a room of the table. Outside it, the dark doesn't matter."],
   away:["The lamp burned lower while I was gone."]},
  d_kite:{art:'arc_kite',where:'The kite hill',view:800,kind:'out',dot:[400,300],
   enter:(s,first)=>first?[q('arc_kite',0)]:null,
   life:["The wind never stops up here. It goes through my coat like I'm a fence."],
   away:["The wind kept on while I was gone. It always does, up here."]},
  d_under:{art:'arc_under',where:'Under the hill',view:800,kind:'cellar',temp:'warm',dot:[1240,560],dream:s=>1,
   enter:(s,first)=>first?[q('arc_under1',0),q('arc_under1',1)]:s.d_risen&&!s.d_risenSeen?(s.d_risenSeen=1,q('arc_risen')):null,
   onSit:[{if:s=>!s.d_sat0,set:'d_sat0',say:s=>[q('arc_sit0',0),q('arc_sit1',1),q('arc_sit2',0),q('arc_sit2',1),q('arc_sit2',2)]}],
   life:["Roots tick in the walls. Somewhere, very faint, breathing that isn't mine."],
   away:["The room under the hill kept its warmth. It was not waiting. It was here."]}
 },
 worlds:{
  d_soil:{art:'msoil',where:'Inside the soil',dream:2,stillFirst:20,view:1000,
   enter:(s,first)=>first?[q('so0',0),q('so0',1),q('so0',2)]:s.d_torn?["Back down. The threads here have gone dark, torn where the fork went through. The root drinks alone."]:s.d_joined?["Back down. The thread I joined is still lit, running root to dark."]:["Back down in the soil. It doesn't seem to have noticed I left."],
   things:{
    'd_soil.root':{at:[745,430,80,220],label:'The root',look:hT('msoil','root'),
     verbs:{ask:{say:s=>[q('sol1',0),q('sol1',1)]},listen:{say:s=>[q('sob1',0),q('sob1',2)],dream:3}},
     use:{d_thread:{say:s=>[q('sol2',0),q('sol2',1),"I lay the loose end of the thread against the root, and the light runs along it, through, and away. Then back."],take:'d_thread',set:'d_joined',unset:'d_torn',letgo:'thread',hint:true},'*':{say:"The root doesn't want that."}}},
    'd_soil.threads':{at:[1150,500,210,160],label:'The golden threads',look:s=>s.d_torn?"The threads are dark here, torn, their ends hanging in the crumbs like cut string.":hotT('msoil','threads'),
     verbs:{take:[{if:s=>!has('d_thread')&&!s.d_joined,say:"I take hold of a loose thread. It's warm, and it doesn't break. It goes on a long way into the dark.",give:'d_thread'},{if:s=>s.d_joined&&!s.d_torn,say:"It's joined already. I leave it to its work."},{say:"I don't need to hold it. It's holding the whole garden."}],
      listen:{say:s=>[q('sob2',0),q('sob2',1)]}}},
    'd_soil.crumb':{at:[380,620,130,90],label:'A crumb of compost',look:hT('msoil','crumb'),mat:'earth'},
    'd_soil.spring':{at:[1250,250,100,70],label:'The springtail',look:hT('msoil','spring')},
    'd_soil.grub':{at:[1050,760,100,90],label:'The grub',when:s=>s.d_grub=='alive',
     look:s=>[q('sopest',0),q('sopest',1),q('sopest',2)],look2:hT('msoil','grub'),
     verbs:{pinch:{say:s=>[q('sokill',0),q('sokill',1),q('sokill',2),{v:qs('sokill',3)&&q('sokill',3).v}],set:'d_pinched',fx:s=>{s.d_grub='pinched';s.d_pinchDay=s.day},hint:true}}},
    'd_soil.hollow':{at:[1050,770,90,60],label:'Where the grub was',when:s=>s.d_grub=='pinched',look:"A small dark hollow, and the soil filling it slowly, without comment."},
    'd_soil.glow':{at:[1050,760,90,80],label:'The grub, glowing',when:s=>s.d_grub=='followed',look:[q('sofollow',2)]}
   },
   draw:null,rise:['Rise back up','d_beds'],riseAt:[1000,170,170,55]},
  d_compost:{art:'mcompost',where:'Inside the heap',dream:2,
   enter:(s,first)=>first?[q('co0',0),q('co0',1),q('co0',2)]:["Back into the warmth. The hum takes me back as if I'd never left."],
   things:{
    'd_compost.heat':{at:[500,350,190,140],label:'The heat',look:hT('mcompost','heat'),verbs:{ask:{say:s=>[q('col1',0),q('col1',1)]},listen:{say:s=>[q('cob1',0),q('cob1',1)],dream:3},stay:{say:s=>[q('cob2',0),q('cob2',1),q('cob2',2)],letgo:'heap'}}},
    'd_compost.air':{at:[300,700,120,90],label:'An air pocket',look:hT('mcompost','air'),verbs:{ask:{say:s=>[q('col2',0),q('col2',1)]},listen:{say:s=>[q('coair',1)]}}},
    'd_compost.straw':{at:[800,570,220,70],label:'A straw fibre',look:hT('mcompost','straw'),mat:'fibre'},
    'd_compost.fungi':{at:[1200,300,170,140],label:'White threads',look:hT('mcompost','fungi'),verbs:{ask:{say:s=>[q('col3',0),q('col3',1)]}}},
    'd_compost.worm':{at:[1200,760,170,60],label:'A worm',look:hT('mcompost','worm')}
   },rise:['Rise out of the heap','d_bays']},
  d_brine:{art:'mbrine',where:'Inside the brine',dream:2,
   enter:(s,first)=>first?[q('br0',0),q('br0',1),q('br0',2)]:["Back into the green. The bubbles go up past me, slow as thoughts."],
   things:{
    'd_brine.leaf':{at:[200,450,180,260],label:'A cabbage leaf',look:hT('mbrine','leaf')},
    'd_brine.salt':{at:[1150,300,130,110],label:'Salt crystals',look:hT('mbrine','salt'),verbs:{ask:{say:s=>[q('brl1',0),q('brl1',1)]}}},
    'd_brine.chains':{at:[600,350,150,110],label:'Chains of cells',look:hT('mbrine','chains'),verbs:{ask:{say:s=>[q('brl2',0),q('brl2',1),q('brl2',2)]},listen:{say:s=>[q('brb1',1),q('brb1',2)],dream:3}}},
    'd_brine.rods':{at:[910,600,150,100],label:'Rods',look:hT('mbrine','rods'),verbs:{stay:{say:s=>[q('brb2',0),q('brb2',1),q('brb2',2)],letgo:'brine'}}},
    'd_brine.mold':{at:[1200,70,130,50],label:'The grey fuzz up at the air',when:s=>!!s.d_fuzz,look:s=>[q('brl3',0),q('brl3',1)],
     verbs:{take:{say:s=>["I reach up through the silver ceiling and lift the fuzzed leaf out, and a little more with it.",q('brone',2)],unset:'d_fuzz',set:'d_skimmed',hint:true},release:{say:s=>[q('brleave',0),q('brleave',1)]}}}
   },rise:['Rise toward the surface','d_crocks']},
  d_seed:{art:'garden_mseed',where:'Inside the bean',dream:2,
   enter:(s,first)=>first?[q('garden_ms0',0),q('garden_ms0',1),q('garden_ms0',2)]:["Back in the brown dark of the bean. The sleeper hasn't moved."],
   things:{
    'd_seed.sleeper':{at:[800,420,70,150],label:'The sleeper',look:hT('garden_mseed','sleeper'),verbs:{ask:{say:s=>[q('garden_msl1',0),q('garden_msl1',2)]},listen:{say:s=>[q('garden_msb1',0),q('garden_msb1',1)],dream:3},stay:{say:s=>[q('garden_msb2',0),q('garden_msb2',1),q('garden_msb2',2)],letgo:'seed'}}},
    'd_seed.pantry':{at:[470,470,140,200],label:'The pantry',look:hT('garden_mseed','pantry')},
    'd_seed.coat':{at:[1440,460,90,240],label:'The seed coat',look:hT('garden_mseed','coat')},
    'd_seed.scar':{at:[800,95,80,40],label:'The scar',look:hT('garden_mseed','scar')},
    'd_seed.water':{at:[800,780,200,60],label:'Water',look:hT('garden_mseed','water'),verbs:{ask:{say:s=>[q('garden_msl2',0),q('garden_msl2',1),q('garden_msl2',2)]}}}
   },rise:['Rise up out of my hand','d_shed']},
  d_bloom:{art:'garden_mbloom',where:'Inside the bud',dream:2,
   enter:(s,first)=>first?[q('garden_mb0',0),q('garden_mb0',1),q('garden_mb0',2)]:["Back inside the bud. Folded, and waiting."],
   things:{
    'd_bloom.petal':{at:[800,250,80,90],label:'A folded petal',look:hT('garden_mbloom','petal')},
    'd_bloom.stamens':{at:[960,560,70,60],label:'The stamens',look:hT('garden_mbloom','stamens'),verbs:{ask:{say:s=>[q('garden_mbl2',0),q('garden_mbl2',1),q('garden_mbl2',2)]}}},
    'd_bloom.column':{at:[800,460,40,90],label:'The pale column',look:hT('garden_mbloom','column')},
    'd_bloom.scales':{at:[220,450,110,260],label:'The bud scales',look:hT('garden_mbloom','scales'),verbs:{ask:{say:s=>[q('garden_mbl1',0),q('garden_mbl1',1),q('garden_mbl1',2)]},listen:{say:s=>[q('garden_mbb1',0),q('garden_mbb1',1),q('garden_mbb1',2)],dream:3}}}
   },rise:['Rise out of the bud','d_orchard']},
  d_vinegar:{art:'garden_mvinegar',where:'Under the mother',dream:2,
   enter:(s,first)=>first?[q('garden_mv0',0),q('garden_mv0',1),q('garden_mv0',2)]:["Back in the gold. The islands of peel drift where they drifted."],
   things:{
    'd_vinegar.mother':{at:[800,110,420,60],label:'The mother',look:hT('garden_mvinegar','mother'),verbs:{listen:{say:s=>[q('garden_mvb1',0),q('garden_mvb1',1)],dream:3},stay:{say:s=>[q('garden_mvb2',0),q('garden_mvb2',1)],letgo:'mother'}}},
    'd_vinegar.island':{at:[480,520,120,70],label:'An island of peel',look:hT('garden_mvinegar','island')},
    'd_vinegar.yeast':{at:[820,720,160,90],label:'Yeasts',look:hT('garden_mvinegar','yeast'),verbs:{ask:{say:s=>[q('garden_mvl1',0),q('garden_mvl1',1),q('garden_mvl1',2)]}}},
    'd_vinegar.rods':{at:[1150,250,150,70],label:'Vinegar bacteria',look:hT('garden_mvinegar','rods'),verbs:{ask:{say:s=>[q('garden_mvl2',0),q('garden_mvl2',1)]}}}
   },rise:['Rise through the mother','d_crocks']},
  d_stone:{art:'arc_mseed',where:'Inside the plum stone',dream:2,
   enter:(s,first)=>first?[q('arc_ms0',0),q('arc_ms0',1)]:["Back inside the stone. Folded, patient."],
   things:{
    'd_stone.leaves':{at:[800,450,200,90],label:'Two leaves',look:hT('arc_mseed','leaves'),verbs:{ask:{say:s=>[q('arc_ms1',0),q('arc_ms1',1)]},listen:{say:s=>[q('arc_ms2',0),q('arc_ms2',1),q('arc_ms2',2)],dream:3}}},
    'd_stone.root':{at:[1050,470,60,60],label:'The root tip',look:hT('arc_mseed','root')},
    'd_stone.shell':{at:[800,240,240,50],label:'The shell',look:hT('arc_mseed','shell')}
   },rise:['Rise back up','d_orchard']},
  d_apple:{art:'arc_mapple',where:'Inside the windfall',dream:2,
   enter:(s,first)=>first?[q('arc_ma0',0),q('arc_ma0',1)]:["Back in the sweet dark of the windfall."],
   things:{
    'd_apple.frost':{at:[800,300,260,90],label:'Mould like frost',look:hT('arc_mapple','frost'),verbs:{ask:{say:s=>[q('arc_ma1',0),q('arc_ma1',1)]}}},
    'd_apple.cells':{at:[500,560,160,120],label:'Yeasts',look:hT('arc_mapple','cells'),verbs:{listen:{say:s=>[q('arc_ma2',0),q('arc_ma2',1),q('arc_ma2',2)],dream:3}}},
    'd_apple.deep':{at:[800,760,300,80],label:'The soil below',look:hT('arc_mapple','deep'),mat:'earth'}
   },rise:['Rise out of the apple','d_orchard']},
  d_snow:{art:'arc_msnow',where:'One snowflake',dream:2,
   enter:(s,first)=>first?[q('arc_msn0',0),q('arc_msn0',1)]:["Back with the one flake. Still falling."],
   things:{
    'd_snow.arm':{at:[800,230,70,140],label:'An arm of the flake',look:hT('arc_msnow','arm'),verbs:{ask:{say:s=>[q('arc_msn1',0),q('arc_msn1',1)]}}},
    'd_snow.heart':{at:[800,450,60,60],label:'Its heart',look:hT('arc_msnow','heart'),verbs:{listen:{say:s=>[q('arc_msn2',0),q('arc_msn2',1)],dream:3}}},
    'd_snow.others':{at:[1300,300,150,150],label:'The others',look:hT('arc_msnow','others')}
   },rise:['Rise back up','d_window']},
  d_void:{art:'arc_mvoid',where:'The fifth hollow',dream:3,
   enter:(s,first)=>first?[q('arc_void0',0),q('arc_void0',1)]:["Back in the hollow. Nothing has changed, because there is nothing here to change."],
   things:{
    'd_void.centre':{at:[800,450,90,90],label:'The centre',look:hT('arc_mvoid','centre'),
     verbs:{stay:{say:s=>[q('arc_void1',0),q('arc_void1',1),q('arc_void1',2),q('arc_void1',3),q('arc_void2',0)],set:'d_risen',letgo:'void'},
      listen:{say:s=>[q('arc_void1',0),q('arc_void1',1),q('arc_void1',2),q('arc_void1',3),q('arc_void2',0)],set:'d_risen'},
      ask:{say:s=>[q('arc_void0',2),q('arc_void0',3)]}}},
    'd_void.edge':{at:[800,130,200,60],label:'The edge',look:hT('arc_mvoid','edge')},
    'd_void.dark':{at:[1250,700,160,120],label:'The dark',look:hT('arc_mvoid','dark')},
    'd_void.marks':{at:[420,450,70,70],label:'The four marks',look:hT('arc_mvoid','marks')}
   },rise:['Rise','d_under']}
 },
 items:{
  d_fork:{name:'the garden fork',mat:'metal',icon:ic('fork'),look:"The fork. A smooth dark patch on the handle, the shape of a palm."},
  d_leaves:{name:'an armful of leaves',mat:'alive',icon:ic('leaves'),look:"Dry leaves, crisp and light. Browns."},
  d_straw:{name:'an armful of straw',mat:'fibre',icon:ic('straw'),look:"Straw, gold and hollow. It smells of a summer somewhere else."},
  d_scraps:{name:'the scrap pail',mat:'alive',icon:ic('scraps'),look:"Peelings, cores, eggshells. Wet and green and sweet-sour."},
  d_compost:{name:'a basket of finished compost',mat:'earth',icon:ic('compost'),look:"Dark and crumbly and cool. It smells exactly like the ground under old trees after rain."},
  d_card:{name:'a sheet of cardboard',mat:'fibre',icon:ic('card'),look:"Flattened cardboard, soft at the corners."},
  d_tin:{name:'an old tin can',mat:'metal',icon:ic('tin'),look:"An empty tin, the size of a fist. Both ends cut out."},
  d_collars:{name:'cardboard collars',mat:'fibre',icon:ic('collars'),look:"Rings of cardboard, a hand high. Light as nothing."},
  d_starts:{name:'a tray of starts',mat:'alive',icon:ic('starts'),look:"Young kale in a tray, hardened off, their stems purple at the base."},
  d_garlic:{name:'the seed garlic',mat:'seed',icon:ic('garlic'),look:"Fat papery heads, saved from last year's best."},
  d_cabbage:{name:'a cabbage',mat:'alive',icon:ic('cabbage'),look:"Heavy for its size. Cold, and squeaking when I press it."},
  d_shreds:{name:'a heap of shredded cabbage',mat:'alive',icon:ic('shreds'),look:"Fine shreds, pale green, dry to the touch."},
  d_salted:{name:'the salted shreds',mat:'alive',icon:ic('salted'),look:"Shreds with salt through them. Already a little damp where my hand rests."},
  d_wetkraut:{name:'the wept cabbage',mat:'water',icon:ic('wetkraut'),look:"Limp and shining, in its own brine."},
  d_weight:{name:'the flat stone',mat:'stone',icon:ic('weight'),look:"A flat river stone, washed clean. Heavy enough to mean it."},
  d_kraut:{name:'the crock of kraut',mat:'earth',icon:ic('kraut'),look:"Heavy. It smells sharp and green and clean through the lid."},
  d_potatoes:{name:'a basket of potatoes',mat:'earth',states:['raw','cured'],icon:ic('potatoes'),look:(s,stt)=>stt=='cured'?"Their skins have gone firm. They'd keep now.":"Pale and cold, the soil still on them. Unwashed."},
  d_potatoes2:{name:'a second basket of potatoes',mat:'earth',states:['raw','cured'],icon:ic('potatoes'),look:(s,stt)=>stt=='cured'?"Their skins have gone firm. They'd keep now.":"Pale and cold, the soil still on them."},
  d_pods:{name:'the dry pods',mat:'seed',icon:ic('pods'),look:"Pods dry as paper. They rattle.",
   turn:{say:s=>[q('garden_pods',2)],swap:['d_pods','d_beans']}},
  d_beans:{name:'a palmful of beans',mat:'seed',icon:ic('beans'),look:"Speckled, cool, exactly like the three in the old jar."},
  d_bean:{name:'one bean',mat:'seed',icon:ic('bean'),look:"Speckled like an egg. It's heavier than it should be."},
  d_cloth:{name:'the hail cloth',mat:'fibre',icon:ic('cloth'),look:"A long roll of pale cloth, light, tough, folded at the ties."},
  d_hive:{name:'an empty hive box',mat:'wood',icon:ic('hive'),look:"A box with a slot at the bottom. It smells of old wax."},
  d_apples:{name:'a basket of apples',mat:'alive',states:['keepers','bruised'],icon:ic('apples'),look:(s,stt)=>stt=='bruised'?"A bruise spreading on one already. Eating apples.":"Sound fruit, stems on. Keepers."},
  d_windfalls:{name:'the windfalls',mat:'alive',icon:ic('windfalls'),look:"Bruised and sweet, some split, one with a wasp still in it."},
  d_mesh:{name:'the wire mesh',mat:'metal',icon:ic('mesh'),look:"Stiff wire mesh in a roll. It bites the fingers if I'm careless."},
  d_sapling:{name:'the young plum',mat:'alive',states:['bunched','fanned'],icon:ic('sapling'),
   look:(s,stt)=>stt=='fanned'?"The roots spread like fingers resting on a table.":"Its roots wrapped in wet sacking, bunched into a fist.",
   turn:{if:s=>st('d_sapling')=='bunched',state:{item:'d_sapling',to:'fanned'},say:s=>["I unwrap the sacking and look, this time.",q('arc_plant2',0)]}},
  d_kite:{name:'the red kite',mat:'fibre',icon:ic('kite'),look:"A red kite, patched in three places, its string wound on a stick."},
  d_thread:{name:'a golden thread',mat:'alive',icon:ic('thread'),look:"Warm, finer than hair, going on into the dark further than I can see."},
  d_squash:{name:'a squash',mat:'seed',icon:ic('squash'),look:"Skin hard as wood. It wants somewhere warm to cure."},
  d_pickle:{name:'a pickle',mat:'alive',icon:ic('pickle'),look:"A fat pickle, cold from the brine.",turn:{say:"I eat it standing on the cellar step. Sour and loud and cold.",take:'d_pickle'}},
  d_blankcard:{name:'a blank card',mat:'fibre',icon:ic('blank'),look:"A blank card and a pin. I don't know what to write on it."},
  d_cellarkey:{name:'the cellar key',mat:'metal',icon:ic('key'),look:"An old iron key, clean as a spoon."},
  d_salt:{name:'a box of salt',mat:'stone',icon:ic('saltbox'),look:"Coarse grey salt. No iodine in it."}
 },
 combos:[
  {a:'d_card',b:'d_tin',make:'d_collars',keepItems:['d_tin'],hint:true,say:["I tear the cardboard into strips, wrap one round the tin, tuck the end in, and slide it off. A collar. Then another, and another.","Light as nothing. A wall a cutworm can't think its way round."]},
  {a:'d_shreds',b:'c_salt',make:'d_salted',keepItems:['c_salt'],essentials:E.salt,say:["I scatter the salt over the shreds and turn them with my hands. It's less than I'd think."]},
  {a:'d_shreds',b:'d_salt',make:'d_salted',keepItems:['d_salt'],essentials:E.salt,say:["I scatter the salt over the shreds and turn them with my hands. It's less than I'd think."]}
 ],
 things:{
  /* ---------------- the garden ---------------- */
  'd_garden.moon':{at:[1300,170,80,80],label:'The moon',look:hT('garden','moon')},
  'd_garden.door':{at:[1200,540,110,100],label:'The low door to the crock cellar',look:hT('garden','door'),go:'d_crocks',snd:['door_open_1',{v:.05}]},
  'd_garden.squash':{at:[400,760,150,60],label:'Squash in the rows',mat:'seed',when:s=>{const c=ch(s);return c==1||c>=3&&c<=4},vname:{ask:'Ask for one'},look:s=>[qs('garden',0,1).replace(/^.*?:/,'')&&"Heavy squash in the rows, skins hard as wood."],
   verbs:{take:SQUASH,ask:SQUASH}},
  'd_garden.fork':{at:[740,720,60,110],label:'The fork',when:s=>!has('d_fork')&&!s.d_forkOut,look:hT('garden','fork'),
   verbs:{take:{say:"I pull the fork out of the row. My palm finds the worn patch on the handle and fits it, almost.",give:'d_fork',set:'d_forkOut'}}},
  'd_garden.bees':{at:[620,560,120,80],label:'The bees',mat:'alive',when:s=>wxEve(s)&&!s.d_clothUp,sign:'d_bees',
   look:"The bees are coming home all at once, low and straight, hours before dusk. The squash flowers are empty.",
   verbs:{listen:{say:"The hum is all going one way, down toward the old trees. Nothing is going out.",sign:'d_bees'},stay:{say:"I stand in their line and they go round me without a thought. Behind them, over the ridge, the sky has a bruise in it."}}},
  'd_garden.poles':{at:[240,500,90,110],label:'The bean poles',look:s=>fall(s)?"Bean poles leaning together, tied at the top. A few dry pods still hang on them, pale, rattling a little in the wind.":summer(s)?"The poles are lost under beans, green and climbing, still reaching past the tops.":spring(s)?"Bare poles, retied at the top. Something small has started up the north one.":winter(s)?"The poles stand up out of the snow, tied at the top, like the bones of a tent.":hotT('garden','poles'),
   verbs:{take:[{if:s=>fall(s)&&!s.d_podsTaken,say:s=>[q('garden_pods',0)],give:'d_pods',set:'d_podsTaken'},{say:"Nothing on them to take now."}],listen:{say:"The pods rattle when the wind leans on the poles, like a gourd somebody is shaking very slowly."}}},
  'd_garden.soil':{at:[560,800,120,40],label:'The soil',mat:'earth',world:s=>'d_soil',look:s=>[q('soil',0)],look2:hT('garden','soil'),
   verbs:{listen:{say:s=>[q('soil',1)]}}},
  'd_garden.heap':{at:[1010,780,110,50],label:'The heap',look:hT('garden','heap'),go:'d_bays'},
  'd_garden.potatoes':{at:[250,650,90,45],label:'The dead vines',vname:{open:'Dig with your hands',take:'Pull a vine'},when:s=>!s.d_potsDug,draw:s=>`<g stroke="#5a4a2a" stroke-width="3" fill="none" opacity=".9"><path d="M180 660q30 -30 60 -10t60 -16"/><path d="M200 672q40 -20 70 0t50 -8"/><path d="M170 650q20 -24 50 -20"/></g>`,
   look:"Dead potato vines, flat and black along a low ridge of soil. Something under them, waiting.",
   nudge:s=>s.d_speared&&!s.d_dug1?["{note:the fork found one. hands find the rest}"]:null,
   use:{d_fork:[{if:s=>!s.d_speared,set:'d_speared',say:s=>[q('potatoes',0),q('potatoes',1)]},{say:"The fork goes in. I stop before I spear another one."}],'*':{say:"Not with that."}},
   verbs:{open:[{if:s=>!s.d_dug1,say:s=>["I put the fork down and go in with my hands, wide of the stems, slow.",q('potatoes2',0),q('potatoes2',1),{e:E.brush}],give:'d_potatoes',set:'d_dug1',trace:'mud'},
     {if:s=>!s.d_dug2,say:["Further along the ridge, more of them, cold and pale, coming up like eggs from a nest.","A second basket. My two hands are the measure of a load."],give:'d_potatoes2',set:['d_dug2','d_potsDug'],skilled:'d_garden'},{say:"The ridge is empty now. The soil lies loose and dark where they were."}],
    take:[{if:s=>!s.d_speared,say:"I pull at a vine. It comes away dry in my hand, and leaves everything under the ground where it was."},{say:"The vines come away. What's under them stays. {note:hands, not pulling}"}]}},
  'd_garden.bench':{at:[1360,700,70,40],label:'The bench by the crock cellar door',when:night,look:"A bench against the hill, worn pale where people sat. The night is all the way down.",
   verbs:{listen:{say:["I sit on the bench and listen to the night until it listens back.","My eyes close before I decide they should."],fx:s=>setTimeout(()=>BL.night(),BL.instant?0:900)},
    stay:{say:["I stay on the bench until the stars are thick.","My eyes close before I decide they should."],fx:s=>setTimeout(()=>BL.night(),BL.instant?0:900)}}},
  'd_garden.beds':{at:[1450,790,80,30],label:'The steps down to the beds',look:"Stone steps going down the terraces to the beds and the little shed.",go:'d_beds'},
  'd_garden.orchard':{at:[80,760,60,50],label:'The way down to the old trees',look:"A path down the slope, toward a row of old trees.",go:'d_orchard'},
  'd_garden.yard':{at:[1540,600,50,60],label:'The garden gate, back to the yard',look:"The gate in the woven fence, back to the yard.",go:'a_yard'},
  'd_garden.house':{at:[960,600,50,40],label:'The little room at the back of the house',when:s=>ch(s)>=2,look:"A small room built onto the back of the house. Its door stands open.",go:'d_wall'},
  'd_garden.wall':{at:[1550,470,50,60],label:'Round the house wall',when:s=>night(s)||ch(s)>=6||(s.marks||[]).length>=4,look:"The path round the house wall, where the fire is.",go:'d_end'},
  /* ---------------- the beds ---------------- */
  'd_beds.starts':{at:[300,790,170,35],label:'The young starts',draw:DR.starts,world:s=>'d_soil',mat:'earth',
   sign:s=>spring(s)&&!s.d_springPlanted?'d_squeeze':s.d_starts&&(s.d_cut||0)>0&&!s.d_collared?'d_cut':null,
   read:{say:s=>spring(s)&&!s.d_springPlanted?["I take up a handful of the bed and squeeze. It holds a moment, then crumbles when I open my hand. Yesterday it would have smeared.",
     s.water?"Dark and damp all through. The ditch water is reaching it.":"Dry under the top, though. The cracks go down a finger. {note:the side ditch is dust}"]
    :["I kneel by the row. Each one is cut clean through at the soil line, as if with scissors. The leaves lie there green, not even eaten.","Something works down there at night, and doesn't want the leaves. It only wants them down.",{e:E.cut}]},
   look:s=>{if(!s.d_starts)return [spring(s)?"The bottom bed lies empty and raked. It's waiting for starts.":"The bottom bed is empty."];const n=s.d_cut||0;
     if(s.d_collared)return [n?"The ones that were cut lie where they fell. The rest stand inside their collars, untouched.":"Every start stands in its cardboard collar, untouched."];
     if(n>=5)return ["Every start in the row is cut, clean through, at the soil line. The leaves lie on the ground still green, as if they don't know yet."];
     return [n==1?"One start lies down, cut clean through at the soil line, as if with scissors.":`${['','One','Two','Three','Four'][n]} of the starts lie down, cut clean through at the soil line, as if with scissors. The leaves aren't even eaten.`]},
   nudge:s=>s.d_starts&&!s.d_collared?["{note:cut at the soil line, not eaten. something under there}","{note:cardboard in the shed}"]:null,
   use:{d_collars:[{if:s=>!s.d_starts,say:"There's nothing growing here to put them round."},{if:s=>!!s.d_collared,say:"They have their collars already."},{say:["I push a collar down round each start, a finger into the soil and a hand above it.",{e:E.cut}],take:'d_collars',set:'d_collared',skilled:'d_beds',hint:true}],
    d_starts:[{if:s=>!spring(s),say:"Not now. Not in this cold. {note:they want the spring}"},
     {if:s=>!BL.read('d_squeeze')&&!s.d_sqStop,set:'d_sqStop',say:["I kneel with the tray and stop. Is the ground ready for them? I don't know how to tell.","{note:squeeze a handful first}"]},
     {sign:'d_squeeze',say:s=>["I set them out along the bottom bed, lifting each by a leaf, never the stem.",{e:E.seeds}],take:'d_starts',fx:s=>{s.d_starts=1;s.d_cut=0;s.d_collared=0;s.d_springPlanted=1;s.d_grub='alive'},hint:true}],
    d_compost:{say:"I spread the dark crumbs round the starts, thin, the way I'd salt something.",take:'d_compost',set:'d_mulched',unset:'d_torn',hint:true},
    d_fork:{say:"I work the fork in between the starts and lift. Roots tear. I stop.",fx:s=>{if(s.d_joined)s.d_torn=1}},
    '*':{say:"I set it down by the starts, and pick it up again."}},
   verbs:{listen:{say:"Nothing. Then, very close to the soil, a small dry sound, like someone chewing in the next room."}}},
  'd_beds.holes':{at:[560,800,60,25],label:'Small holes in the soil',when:s=>(s.d_holes||0)>0,draw:DR.holes,
   look:s=>["Small cone-shaped holes in the soil along the bed, as if someone pushed a thumb in and twisted. "+((s.d_holes||0)>2?"More of them than yesterday.":"")],
   look2:s=>s.d_skunkSeen?["The holes again. I know who now. I don't fill them in.",{e:E.skunk}]:["The little holes again, neat as stitches.",{e:E.skunk}]},
  'd_beds.cabbages':{at:[880,790,120,35],label:'The cabbages',draw:DR.cabbage,mat:'alive',when:s=>!spring(s),vname:{take:'Cut one',ask:'Ask for one'},
   look:s=>s.d_cabbageTaken==ch(s)?"A stump where the cabbage was, already sending up two new leaves.":summer(s)?"Cabbages filling out, loose still, the outer leaves big as plates.":"Cabbages, tight and cold, the outer leaves blue with frost.",
   verbs:{take:[{if:s=>summer(s),say:"I press one. It gives, loose inside. {note:a cabbage is ready when it is hard}"},{if:s=>s.d_cabbageTaken!==ch(s),say:"I cut one through at the stem. It squeaks in my hands, heavy as a stone.",give:'d_cabbage',fx:s=>{s.d_cabbageTaken=ch(s)}},{say:"One is enough. The rest can stay in the cold."}]}},
  'd_beds.bare':{at:[560,684,260,30],label:'The bare bed',draw:DR.bare,mat:'earth',
   sign:s=>fall(s)&&ch(s)>=4&&!s.d_felt&&s.d_garlic!='deep'&&s.d_garlic!='straw'?'d_frost':null,
   read:{say:s=>["The sky over the beds is clear and very still, the stars sharp as pins. My breath stands in the air.",q('garden_garlicfeel',0),q('garden_garlicfeel',1),q('garden_garlicfeel',2)],set:'d_felt'},
   look:s=>s.d_garlic=='straw'?"The bed under its straw. There is nothing to see now. The bed looks exactly like a bed with straw on it.":s.d_bedded?"The bed under its dark blanket, resting.":coneUp(s)?"In the corner of the bare bed, where the cone's seeds went in: two small leaves, very green, pushing up through the dark.":hotT('garden_beds','bare'),
   nudge:s=>has('d_garlic')&&s.d_garlic=='shallow'&&!s.d_felt?["{note:how deep is the cold}"]:null,
   verbs:{open:[{if:s=>!s.d_felt,say:s=>[q('garden_garlicfeel',0),q('garden_garlicfeel',1),q('garden_garlicfeel',2)],set:'d_felt'},{say:"I push my hand in again. Cool, and somehow full."}],
    listen:{say:s=>[q('garden_bedrest',1)]},stay:{say:s=>[q('garden_bedrest',0),q('garden_bedrest',2),q('garden_bedrest',3)],letgo:'bed'}},
   use:{d_garlic:[{if:s=>!fall(s)&&!winter(s),say:"Not now. Garlic goes in as the ground cools. {note:fall}"},
     {if:s=>!s.d_felt,set:'d_garlic',say:s=>[q('garden_garlictry',0),q('garden_garlictry',1)],pen:'fast',fx:s=>{s.d_garlic='shallow'}},
     {say:s=>[s.d_garlic=='shallow'?"I lift the shallow ones back out of the bed, every one, and start again at the top.":"",q('garden_garlicdeep',0),q('garden_garlicdeep',1),{e:E.garlic},q('garden_garlicdeep',3)].filter(Boolean),take:'d_garlic',fx:s=>{s.d_garlic='deep'},hint:true}],
    d_straw:[{if:s=>s.d_garlic=='deep',say:s=>[q('garden_garlicstraw',0),q('garden_garlicstraw',1),{e:E.straw},q('garden_garlicstraw',3),q('garden_garlicstraw',4)],take:'d_straw',fx:s=>{s.d_garlic='straw'},skilled:'d_garlic',hint:true},
     {if:winter,say:"I shake the straw over the bed, thick, until it's gone under a gold blanket. Put to bed.",take:'d_straw',set:'d_bedded',hint:true},
     {say:"I hold the straw over the bare bed, and keep it. Nothing in there needs covering yet."}],
    d_compost:[{if:s=>winter(s),say:"I spread the dark crumbs over the bare bed, a little at a time, and then straw over that. The bed goes to sleep under it.",take:'d_compost',set:['d_bedded','d_mulched'],unset:'d_torn',hint:true},
     {say:s=>[q('garden_feedbed',0),q('garden_feedbed',2),q('garden_feedbed',3)],take:'d_compost',set:'d_mulched',unset:'d_torn',hint:true}],
    a_seeds_cone:[{if:s=>!fall(s)&&!winter(s),say:"I hold the seeds over the bed, and keep them. {note:some doors only open after a winter}"},
     {say:["I press the cone's seeds into the corner of the bare bed, one knuckle deep, and cover them.","They have the whole cold ahead of them. They seem to want it."],take:'a_seeds_cone',fx:s=>{s.d_coneSeeds=ch(s)},hint:true}],
    d_fork:{say:"I turn the bed over with the fork, deep, each forkful upside down. It looks tidy. Under it, things tear.",fx:s=>{s.d_tilled=ch(s);if(s.d_joined)s.d_torn=1},hint:true},
    d_bean:[{if:spring,say:"I push the bean into the warm corner of the bed, a knuckle deep. The one I carried all winter.",take:'d_bean',set:'d_beanIn',hint:true},{say:"Not yet. Beans want warm ground. I keep it in my pocket."}],
    '*':{say:"The bed doesn't want that."}},
   accepts:['d_garlic','a_seeds_cone']},
  'd_beds.hoops':{at:[560,752,240,40],label:'The hoops over the bottom bed',draw:DR.hoops,
   look:s=>s.d_clothUp?[q('arc_cloth',2)]:s.d_shredded?["The hoops stand over the shredded bed. In the fold of the old cloth on the ground, a page rippled as if it got wet and dried."]:"Bent wire hoops over the bottom bed. Nothing on them. They look like something waiting to be dressed.",
   use:{d_cloth:[{if:s=>!!s.d_clothUp,say:"It's up already."},{say:s=>[q('arc_cloth',0),q('arc_cloth',1),{e:E.cover}],take:'d_cloth',set:'d_clothUp',hint:true}],'*':{say:"It doesn't go on the hoops."}},
   verbs:{open:[{if:s=>!!s.d_shredded&&!s.d_hailPage,set:'d_hailPage',say:s=>[q('garden_hailtale',0),q('garden_hailtale',1),q('garden_hailtale',2),{e:E.hail}]},{say:"Nothing else in the fold."}]}},
  'd_beds.frame':{at:[1270,690,110,50],label:'The cold frame',look:hT('garden_beds','frame')},
  'd_beds.stake':{at:[1011,640,45,70],label:'The stake and its board',look:hT('garden_beds','stake')},
  'd_beds.crows':{at:[1474,500,80,40],label:'Two crows on the fence',look:s=>["Two crows on the fence rail, watching me with their heads tilted, first one eye, then the other."],look2:s=>[].concat(hotT('garden_beds','crows',true)||[],[{e:E.crows}])},
  'd_beds.braid':{at:[1212,505,30,50],label:'The garlic braid',look:hT('garden_beds','braid'),
   verbs:{take:[{if:s=>!s.d_garlicTaken,say:"I take down the braid and break off the best heads. Three left on the braid. I leave those.",give:'d_garlic',set:'d_garlicTaken'},{if:s=>!has('d_garlic')&&s.d_garlic!='deep'&&s.d_garlic!='straw',say:"The heads I broke off are somewhere I set them down. I break off two more. Plant some, save some.",give:'d_garlic'},{say:"Three heads left on the braid. I leave them. Plant some, save some."}]}},
  'd_beds.shed':{at:[1290,560,40,40],label:'The shed door',look:"The little shed's door, ajar. Light inside, from the window.",go:'d_shed'},
  'd_beds.up':{at:[80,620,60,60],label:'Back up to the garden',look:"The steps back up to the garden.",go:'d_garden'},
  'd_beds.bays':{at:[110,770,60,50],label:'Along to the bays',look:"Along the bottom of the beds, three wooden bays, and steam.",go:'d_bays'},
  'd_beds.orchard':{at:[1530,780,60,40],label:'Down to the old trees',look:"Down the slope, the old trees.",go:'d_orchard'},
  /* ---------------- the shed ---------------- */
  'd_shed.oldjar':{at:[910,145,50,60],label:'The oldest jar',draw:DR.jarFull,world:s=>'d_seed',mat:'glass',
   look:s=>s.d_jarFull?[q('garden_pods',4),{v:qs('garden_pods',5)&&q('garden_pods',5).v}]:[q('garden_jar0',0),q('garden_jar0',1),q('garden_jar0',2)],
   look2:s=>s.d_jarFull?(s.d_marked?["The jar, full. My small mark at the end of the spiral, among the others."]:null):[hotT('garden_shed','oldjar')],
   verbs:{take:[{if:s=>!s.d_beanTaken&&!s.d_jarFull,say:s=>[q('garden_jarplant',0),q('garden_jarplant',1)],give:'d_bean',set:'d_beanTaken'},{if:s=>!s.d_jarFull,say:s=>[q('garden_jarkeep',2)],grasp:false},{say:"The jar is full. I leave it on its shelf."}],
    make:[{if:s=>s.d_jarFull&&!s.d_marked,say:s=>[q('garden_mark',0),q('garden_mark',1)],set:'d_marked',hint:true},{if:s=>!!s.d_marked,say:"My mark is there already. Small. Somewhere in the middle."},{say:"Nothing to make. Three beans click in the bottom."}],
    stay:{say:s=>[q('garden_jarleave',0),q('garden_jarleave',1),q('garden_jarleave',2),q('garden_jarleave',3)],letgo:'jar'}},
   use:{d_beans:{say:s=>[q('garden_pods',3)],take:'d_beans',set:'d_jarFull',hint:true},'*':{say:"It doesn't go in the jar."}},
   accepts:['d_beans']},
  'd_shed.env':{at:[1320,520,150,110],label:'Seed envelopes on the wall',look:s=>[hotT('garden_shed','env'),q('garden_env',2),q('garden_env',3)],look2:hT('garden_shed','env',true)},
  'd_shed.pots':{at:[300,670,170,60],label:'Clay pots and a tray',look:s=>spring(s)&&!s.d_startsTaken?["Clay pots, nested, and on the shelf by them a tray of young kale, hardened off, their stems purple at the base.",{e:E.harden}]:hT('garden_shed','pots')(),
   verbs:{take:[{if:s=>spring(s)&&!s.d_startsTaken,say:"I lift the tray. They lean toward the window, all of them, the same way.",give:'d_starts',set:'d_startsTaken'},{say:"Only pots. Waiting for the end of winter."}]}},
  'd_shed.packet':{at:[640,378,60,40],label:'A seed packet',look:hT('garden_shed','packet')},
  'd_shed.window':{at:[1320,225,140,115],label:'The window',mat:'glass',look:hT('garden_shed','window')},
  'd_shed.card':{at:[690,690,70,40],label:'A stack of cardboard',draw:DR.card,mat:'fibre',look:"Flattened cardboard boxes, stacked under the bench. Somebody saved every one.",
   verbs:{take:[{if:s=>!has('d_card'),say:"I pull a sheet off the stack.",give:'d_card'},{say:"I have a sheet already."}]}},
  'd_shed.tin':{at:[860,694,40,40],label:'An old tin can',when:s=>!has('d_tin')&&!s.d_tinOut,draw:DR.tin,mat:'metal',look:"An empty tin on the bench, both ends cut out, rings of rust inside. The size of a fist.",
   verbs:{take:{say:"I pick up the tin. It's open at both ends, like a short pipe.",give:'d_tin',set:'d_tinOut'}}},
  'd_shed.tinback':{at:[860,694,40,40],label:'Where the tin was',when:s=>!!s.d_tinOut&&!has('d_tin'),look:"The ring of rust where the tin sat.",use:{'*':{say:"Nothing goes there."}}},
  'd_shed.cloth':{at:[520,800,90,30],label:'A roll of pale cloth',when:s=>!has('d_cloth')&&!s.d_clothUp,draw:DR.cloth,mat:'fibre',
   look:s=>summer(s)?["A roll of pale cloth under the bench, its ties knotted. On a label pinned to it, in pencil: hoops."]:"A roll of pale cloth under the bench, its ties knotted.",
   verbs:{take:{say:"I pull the roll out from under the bench. It's light, and long, and it smells of dust and summers.",give:'d_cloth'}}},
  'd_shed.hive':{at:[980,790,60,40],label:'An empty hive box',when:s=>!has('d_hive')&&!s.d_hiveSet,draw:DR.hive,mat:'wood',look:"An empty hive box, the frames still in it, smelling of old wax and honey long gone.",
   verbs:{take:{say:"I lift the box. It's light, and it smells sweet, faintly, like something remembered.",give:'d_hive'}}},
  'd_shed.page':{at:[1100,420,30,30],label:'A page pinned to the shelf',when:s=>!!s.d_keyFound,draw:DR.pinned,look:s=>["Pinned to the end of the shelf, where I'd see it coming in:",{l:"IT'LL COOK NOW. I LOST THE CELLAR KEY THE SPRING AMIYA WAS FOUR. TWO SUMMERS LATER IT CAME BACK UP IN A FORKFUL OF BLACK DIRT, CLEAN AS A SPOON. NOTHING IS LOST HERE. IT'S JUST BEING FINISHED."},"I read it twice."]},
  'd_shed.bucket':{at:[1290,780,50,60],label:'The upturned bucket',look:"An upturned bucket by the door, for sitting on.",verbs:{stay:{say:s=>[q('garden_shedsit',0),q('garden_shedsit',1),q('garden_shedsit',2)],letgo:'shed'},listen:{say:s=>[q('garden_shedsit',1)]}}},
  'd_shed.bench':{at:[520,705,64,28],label:'The workbench',mat:'wood',accepts:['d_card'],
   look:"The workbench, worn pale in the middle where hands have rested. String, a knife, curls of old cardboard.",
   use:{d_card:[{if:s=>has('d_tin'),say:["I tear the cardboard into strips at the bench, wrap one round the tin, tuck the end in, and slide it off. A collar. Then another, and another.","Light as nothing. A wall a cutworm can't think its way round."],swap:['d_card','d_collars'],sfx:['tear_1',{v:.08}],hint:true},
     {say:"Cardboard, and nothing to shape it round. Something the width of a stem would do."}],'*':{say:"I set it on the bench, and pick it up again."}}},
  'd_shed.under':{at:[760,780,120,34],label:'The dark under the bench',mat:'earth',accepts:['d_potatoes','d_potatoes2'],
   vname:{take:s=>potsUnder(s)?'Take them up':null,ask:s=>potsUnder(s)?'Take them up':null},
   verbs:{take:POTSUP,ask:POTSUP},
   look:s=>s.d_curing?"Under the bench, in the dark, the potatoes lie on sacking, not touching, curing.":"Under the bench, out of the window light. Dry, and warm from the day.",
   use:{d_potatoes:{say:["I lay the potatoes on a sack under the bench, in the dark, not touching. They'll firm their skins here, slowly.",{e:E.cure}],setDown:'d_potatoes',set:'d_curing',sfx:['cloth_1',{v:.08}],hint:true},
    d_potatoes2:{say:"The second basket goes beside the first, in the dark.",setDown:'d_potatoes2',set:'d_curing',sfx:['cloth_1',{v:.08}],hint:true},'*':{say:"Nothing else wants the dark under there."}}},
  'd_shed.door':{at:[80,790,60,60],label:'The shed door',look:"The door, and the beds outside it.",go:'d_beds'},
  /* ---------------- the bays ---------------- */
  'd_bays.leaves':{at:[140,725,120,50],label:'A drift of dry leaves',mat:'alive',look:hT('garden_bays','leaves'),
   verbs:{take:[{if:s=>!has('d_leaves'),say:"An armful of leaves. They crackle and weigh nothing.",give:'d_leaves'},{say:"I have an armful already."}]}},
  'd_bays.bales':{at:[1450,700,80,60],label:'Straw bales',mat:'fibre',look:"Straw bales, gold, stacked against the fence. Browns, a whole winter of them.",
   verbs:{take:[{if:s=>!has('d_straw'),say:"I pull an armful of straw from the open bale.",give:'d_straw'},{say:"I have straw already."}]}},
  'd_bays.pail':{at:[470,790,50,40],label:'The scrap pail',look:hT('garden_bays','pail'),
   verbs:{take:[{if:s=>!has('d_scraps'),say:"I take the scrap pail by its handle. Peelings shift inside.",give:'d_scraps'},{say:"I have it already."}]}},
  'd_bays.board':{at:[260,600,50,40],label:'A board nailed inside the first bay',look:s=>[q('garden_buildask',0),q('garden_buildask',2),q('garden_buildask',3)],
   look2:s=>["The board again. Two or three of the dry to one of the wet.",{e:(s.d_boardN=(s.d_boardN||0)+1)%2?E.ratio:E.browns}]},
  'd_bays.new':{at:[330,760,150,50],label:'The new heap',draw:DR.heap,mat:'earth',world:s=>s.d_hot?'d_compost':null,
   look:s=>{const m=mixOf(s);if(!m.n)return [q('garden_build0',0)];if(s.d_hot&&!s.d_heatSaid){s.d_heatSaid=1;return s.d_landTaught?[q('co0',0),"The heat is in the middle, not the top. My hand knows it now."]:["Steam goes up from the new heap. I hold my hand near it and it's warm, like something sleeping."]}
     return [`The new heap: ${m.b} ${m.b==1?'layer':'layers'} of the dry, ${m.g} of the wet. `+(m.n<6?"Knee high.":"Waist high."),...(s.d_slump?["It has slumped flat and glossy on one side."]:[])]},
   nudge:s=>{const m=mixOf(s);return m.n?["{note:dry, wet, dry, dry, wet}","{note:big enough to hold its own heat?}"]:null},
   use:{...Object.fromEntries(Object.entries(BROWNS).map(([k,l])=>[k,{say:addLayer('b',k,l),hint:true}])),
    ...Object.fromEntries(Object.entries(GREENS).map(([k,l])=>[k,{say:addLayer('g',k,l),hint:true}])),
    d_fork:'TURNNEW','*':{say:"That doesn't go on the heap."}},
   verbs:{listen:[{if:s=>!!s.d_slump,say:s=>["I put my face close. There: a slumped pocket on one side, and a smell like bad eggs.",{e:E.egg}]},
     {if:s=>!!s.d_hot,say:"It ticks and hisses, faintly, like something cooking under a lid. It is."},
     {if:s=>!!s.d_cold,say:s=>["Nothing. Cold and quiet all through.",{e:E.cold}]},
     {if:s=>mixOf(s).n>0,say:"A small settling sound, the layers finding each other."},{say:"Nothing yet. There is nothing to listen to but straw."}],
    make:'TURNNEW'},
   accepts:['d_leaves','d_straw','d_scraps']},
  'd_bays.barrel':{at:[1000,780,40,50],label:'The rain barrel',draw:DR.barrel,mat:'water',look:"A rain barrel, full to the brim, a skin of sky on top.",
   vname:{take:s=>summer(s)&&(s.d_heapWoke||0)<3&&!s.d_heapWet?'Carry water to the heap':null,ask:s=>summer(s)&&(s.d_heapWoke||0)<3&&!s.d_heapWet?'Carry water to the heap':null},
   verbs:{take:[{if:s=>summer(s)&&(s.d_heapWoke||0)<3&&!s.d_heapWet,set:'d_heapWet',say:["I fill the scrap pail at the barrel, three times, and pour it into the top of the middle bay.","It drinks all of it, and the dry smell turns into a dark one."],hint:true},
     {if:s=>mixOf(s).n>=3&&!s.d_wet,say:s=>[q('garden_buildwet',0)],set:'d_wet',hint:true},{if:s=>!!s.d_wet,say:"The heap's wet enough. Damp all through, not dripping."},{say:"I dip my hand. Cold. Nothing needs it yet."}]}},
  'd_bays.hot':{at:[805,640,150,70],label:'The middle bay',vname:{make:'Turn the heap'},world:s=>summer(s)&&(s.d_heapWoke||0)<3?null:'d_compost',mat:'earth',
   look:s=>summer(s)&&(s.d_heapWoke||0)<3?"The middle bay. No steam over it today. It sits there like a cold stove.":hotT('garden_bays','hot'),
   sign:s=>summer(s)&&(s.d_heapWoke||0)<3?'d_heap':null,
   read:{say:["I push my hand into the middle bay, up to the wrist. Cool. Dry as a bird's nest in the middle, and no smell at all.","In the spring it was steaming. Something stopped.",{e:E.cold}]},
   verbs:{listen:{say:"It hisses, very faintly, like rain heard from inside."},make:[{if:s=>has('d_fork'),say:s=>[q('garden_turn0',0),{e:E.turn},"{note:with the breath, not against it}"],fx:turnHeap()},{say:"I'd need the fork."}]},
   use:{d_fork:[{if:s=>!!s.d_turned,say:"It's turned already, fluffed and steaming."},{say:s=>[q('garden_turn0',0),{e:E.turn},"{note:with the breath, not against it}"],fx:turnHeap()}],'*':{say:"It doesn't want that. It wants turning."}}},
  'd_bays.fork':{at:[900,540,40,90],label:'The fork',when:s=>!has('d_fork')&&(!s.d_forkOut||ch(s)>=2),look:s=>s.d_forkOut?"The fork, leaning on the bays, where forks end up.":[hotT('garden_bays','fork')],
   verbs:{take:{say:"I pull the fork out. Steam rolls up after it into the cold.",give:'d_fork',set:'d_forkOut'}}},
  'd_bays.drawing':{at:[1092,592,30,30],label:'A child\'s drawing in the slats',look:hT('garden_bays','drawing'),look2:hT('garden_bays','drawing',true)},
  'd_bays.aged':{at:[1270,705,110,40],label:'The last bay, low and dark',mat:'earth',look:s=>[hotT('garden_bays','aged')[0]||"The last bay, low and dark."],look2:s=>[hotT('garden_bays','aged')[0]||"The last bay, low and dark.",{e:E.done}],
   verbs:{take:[{if:s=>!has('d_compost'),say:"I fill a basket with the dark crumbs. A worm pours itself back between my fingers.",give:'d_compost'},{say:"I have a basket of it already."}],
    stay:{say:s=>[q('garden_baysit',0),q('garden_baysit',1),q('garden_baysit',2),q('garden_baysit',3)],letgo:'bay'}},
   use:{d_fork:[{if:s=>!!s.d_keyFound,say:"I turn it again. Only crumbs, and a worm, and the smell of rain."},
     {if:s=>ch(s)<3,say:s=>["I turn the old bay over with the fork. Dark crumbs, cool, a worm curling away from the light. Nothing else, yet.",{e:E.worms}],hint:true},
     {say:["I turn the old bay to the bottom, the black dirt of years. On the third forkful something rings against a tine.","A key. Iron, old, clean as a spoon, as if the dirt had been polishing it."],fx:s=>{s.d_keyFound=1;const k=window.__blend.ITEMS.c_cellarkey?'c_cellarkey':'d_cellarkey';if(!BL.give(k))BL.write(["My hands are full."])},hint:true}],
    '*':{say:"Nothing to put in there. It's finished."}}},
  'd_bays.up':{at:[100,560,60,50],label:'Back up to the garden',look:"The path back up to the garden.",go:'d_garden'},
  'd_bays.beds':{at:[1520,560,50,60],label:'Along to the beds',look:"Along the slope to the beds.",go:'d_beds'},
  /* ---------------- the orchard ---------------- */
  'd_orchard.ladder':{at:[920,640,50,140],label:'The ladder in the oldest tree',vname:{open:'Lift one, cupped',take:'Pull one'},when:s=>!spring(s)&&!winter(s),
   sign:s=>fall(s)&&ch(s)>=4&&!s.d_keepers?'d_ripe':null,
   read:{say:["I climb two rungs and cup one apple in my palm and lift it, a little, toward the branch.","It comes away in my hand without a sound, stem and all. The one beside it, still a little green, holds on."]},
   look:s=>fall(s)?"A ladder leans in the oldest tree. Apples glow in the branches, red over gold.":"A ladder in the oldest tree. The apples are small and green and hard as knuckles.",
   nudge:s=>s.d_pulled&&!s.d_keepers?["{note:lift, don't pull}"]:null,
   verbs:{take:[{if:s=>!fall(s)&&!summer(s),say:"Nothing to pick."},{if:s=>summer(s),say:"I pull one. It doesn't want to come. Green, hard, sour as a stone. I leave the rest."},
     {if:s=>(s.d_picks||0)>=3,inc:'d_picks',grasp:true,say:s=>[q('garden_orcall',0),q('garden_orcall',1),q('garden_orcall',2),q('garden_orcall',3)],pen:'fast'},
     {inc:'d_picks',set:'d_pulled',say:"I pull. The branch fights me and the stem tears, and the apple comes away bruised.",fx:s=>{if(!has('d_apples'))BL.give('d_apples','bruised')}}],
    open:[{if:s=>!fall(s),say:"I open my hand under one and lift. Not yet. It holds on."},
     {inc:'d_picks',say:s=>[q('garden_orcpick',0),q('garden_orcpick',1),{e:E.apples}],fx:s=>{s.d_keepers=1;if(has('d_apples'))BL.S.items.d_apples.st='keepers';else BL.give('d_apples','keepers')},skilled:'d_orchard',hint:true}],
    release:{say:s=>[q('garden_orcleave',0),q('garden_orcleave',1),q('garden_orcleave',2)],letgo:'apples'}}},
  'd_orchard.waxwings':{at:[805,308,100,40],label:'Small birds high in the tree',when:s=>!spring(s),look:hT('garden_orchard','waxwings')},
  'd_orchard.windfalls':{at:[720,800,200,30],label:'Windfalls in the grass',when:s=>fall(s)||summer(s),mat:'alive',world:s=>'d_apple',look:hT('garden_orchard','windfalls'),
   verbs:{take:[{if:s=>!has('d_windfalls')&&s.d_windDay!==s.day,say:"I gather the windfalls into my shirt. The wasps go on with what they were doing.",give:'d_windfalls',fx:s=>{s.d_windDay=s.day}},{say:"The rest can stay for whoever comes in the night."}]}},
  'd_orchard.claws':{at:[782,640,40,50],label:'Scratches in the bark',when:s=>!spring(s),look:hT('garden_orchard','claws')},
  'd_orchard.paint':{at:[280,730,40,40],label:'The white trunk',when:s=>!spring(s),look:hT('garden_orchard','paint')},
  'd_orchard.drawing':{at:[350,560,40,40],label:'A drawing on a low branch',when:s=>!spring(s)&&!(summer(s)&&s.d_swarm!='settled'&&s.d_swarmGone!==s.day),look:hT('garden_orchard','drawing')},
  'd_orchard.plum':{at:[1470,700,40,90],label:'The small plum on its stake',when:s=>!spring(s),draw:DR.wrapped,
   look:s=>s.d_wrapped?"The plum in its wire, loose, room to grow. Some night in the snow a deer will come by.":[q('garden_plum',1),q('garden_plum',2),q('garden_plum',3)],
   use:{d_mesh:{say:s=>[q('garden_wrap',0),q('garden_wrap',2)],take:'d_mesh',set:'d_wrapped',hint:true},'*':{say:"It doesn't want that."}}},
  'd_orchard.mesh':{at:[1400,790,40,30],label:'A roll of wire mesh',when:s=>!spring(s)&&!has('d_mesh')&&!s.d_wrapped,draw:DR.mesh,mat:'metal',look:"A roll of stiff wire mesh leans against the stake.",
   verbs:{take:{say:"I take the roll. It bites my fingers once, and then I learn how to hold it.",give:'d_mesh'}}},
  'd_orchard.bud':{at:[1478,560,40,50],label:'A bud on the plum',when:s=>!spring(s),world:s=>'d_bloom',look:hT('garden_orchard','bud')},
  'd_orchard.swarm':{at:[330,560,60,70],label:'The swarm',when:s=>summer(s)&&s.d_swarm!='settled'&&s.d_swarmGone!==s.day,draw:DR.swarm,
   look:"The swarm hangs from the low branch, thousands of bees in one dark, shifting fruit. The hum goes through my ribs.",
   nudge:["{note:they're looking for a home}","{note:a home, and patience}"],
   verbs:{take:{say:"I reach for the branch. The whole swarm lifts at once, a roar, a cloud, and goes off over the trees.",grasp:true,fx:s=>{s.d_swarmGone=s.day;delete s.d_hiveSet}},
    open:{say:"I try to open it with my hands, to see inside. It lifts away in a roar and goes off over the trees.",grasp:true,fx:s=>{s.d_swarmGone=s.day;delete s.d_hiveSet}},
    listen:{say:"The hum is a thousand small engines, and also one."},stay:{say:"I stay where I am. The hum goes on, deciding.",fx:s=>{s.d_swarmWait=1}}},
   use:{d_hive:{say:"I set the empty box on the grass right under the swarm, its slot facing the sun, and step back.",take:'d_hive',set:'d_hiveSet',hint:true},'*':{say:"They don't want that."}},
   accepts:['d_hive']},
  'd_orchard.hiveset':{at:[330,780,60,40],label:'The hive box',when:s=>!!s.d_hiveSet,draw:DR.hiveUnder,
   look:s=>s.d_swarm=='settled'?"The box hums now. Bees walk in and out of the slot as if they had always lived here.":"The box sits under the swarm. Nothing yet.",
   verbs:{open:{if:s=>s.d_swarm!='settled',say:"I lift the lid to look. The swarm shifts, and a few bees come at my face. I set the lid back.",grasp:true}}},
  /* spring: the blossom, the young plum in its sacking, the hole, the spade, the plum stones, the crack in the middle tree */
  'd_orchard.old':{at:[300,420,180,170],label:'The oldest tree in blossom',when:spring,look:hT('arc_orchard','old'),verbs:{stay:{say:s=>[q('arc_bloom',0),q('arc_bloom',1),q('arc_bloom',2)],letgo:'blossom'}}},
  'd_orchard.bees':{at:[1320,430,150,120],label:'The humming tree',when:spring,look:hT('arc_orchard','bees')},
  'd_orchard.young':{at:[960,640,60,90],label:'A young tree in wet sacking',when:s=>spring(s)&&!s.d_treeTaken&&!s.d_treePlanted,look:hT('arc_orchard','young'),
   verbs:{take:{say:"I lift the young plum by its sacking. Light, and alive, and the roots a heavy fist at the bottom.",give:'d_sapling',set:'d_treeTaken'}}},
  'd_orchard.hole':{at:[960,720,70,30],label:'A hole already dug',when:spring,draw:DR.planted,
   look:s=>s.d_treePlanted?"The young plum stands in its hole, firm, the soil crumbled in round it by hand.":"A hole already dug, the soil heaped beside it, a spade standing in the pile.",
   nudge:s=>s.d_plantTry&&!s.d_treePlanted?["{note:what did it need that it didn't get}"]:null,
   verbs:{ask:{say:s=>[q('arc_plantask',0),q('arc_plantask',1),q('arc_plantask',2)]}},
   use:{d_sapling:[{if:s=>st('d_sapling')!='fanned',set:'d_plantTry',say:s=>[q('arc_plant1',0),q('arc_plant1',1)],pen:'fast'},
     {say:s=>[q('arc_plant2',1),q('arc_plant2',2),q('arc_plant2',4)],take:'d_sapling',set:'d_treePlanted',skilled:'d_tree',hint:true}],'*':{say:"It doesn't go in the hole."}}},
  'd_orchard.spade':{at:[1080,660,40,80],label:'The spade',when:spring,look:hT('arc_orchard','spade')},
  'd_orchard.jar':{at:[193,745,40,40],label:'A jar of plum stones',when:spring,world:s=>'d_stone',look:s=>[q('arc_seed',2)]},
  'd_orchard.crack':{at:[644,600,40,50],label:'A crack in the middle tree',when:s=>spring(s)&&!pgn(s,3),look:hT('arc_orchard','sec_pg'),
   verbs:{take:{say:pressedPage(3,'sec_pg3',[0,1,2]),hint:true}}},
  'd_orchard.up':{at:[60,780,60,50],label:'Back up to the garden',look:"The path back up the slope to the garden.",go:'d_garden'},
  'd_orchard.hill':{at:[1540,300,50,60],label:'The hill above the orchard',when:s=>ch(s)>=4&&ch(s)<6,look:"Above the orchard a hill goes up into the wind.",go:'d_kite'},
  /* ---------------- the root cellar ---------------- */
  'd_crocks.vinegar':{at:[640,690,65,85],label:'The cloudy jar',world:s=>'d_vinegar',mat:'glass',look:hT('garden_crocks','vinegar'),
   verbs:{open:{say:s=>[q('garden_vin0',0),q('garden_vin0',1)]}}},
  'd_crocks.old':{at:[880,700,70,70],label:'The old kraut crock',look:hT('garden_crocks','kraut')},
  'd_crocks.eggs':{at:[1110,700,70,50],label:'Eggs under water',look:s=>[hotT('garden_crocks','eggs')[0],hotT('garden_crocks','eggs')[2]]},
  'd_crocks.ristra':{at:[420,250,40,140],label:'A string of chiles',look:s=>[hotT('garden_crocks','ristra')[0]]},
  'd_crocks.cheese':{at:[250,485,80,35],label:'A round of cheese',look:s=>[hotT('garden_crocks','cheese')[0],hotT('garden_crocks','cheese')[2]]},
  'd_crocks.dark':{at:[1385,540,110,190],label:'A tall dark shape at the back',when:s=>ch(s)<6,
   look:s=>[q('garden_dark',0),q('garden_dark',1)],look2:s=>[q('garden_darklook',0),q('garden_darklook',1),q('garden_darklook',2)],
   verbs:{take:{say:s=>[q('garden_darkgo',0),q('garden_darkgo',1),q('garden_darkgo',2),q('garden_darkgo',3),q('garden_darkgo',4),q('garden_darkgo',5),q('garden_darkgo',6),q('garden_darkgo',7)]},
    stay:{say:s=>[q('garden_darksit',0),q('garden_darksit',1),q('garden_darksit',2),q('garden_darksit',3)],letgo:'coat'},
    listen:{say:"Nothing. My own heart, going hard, and then less hard."}}},
  'd_crocks.low':{at:[1385,560,90,180],label:'The low door, open',when:s=>ch(s)>=6,look:s=>[q('arc_under0',2)],go:'d_under'},
  'd_crocks.pickle':{at:[420,770,50,40],label:'A squat crock under a stone',
   look:s=>s.d_stuck?"My fist, in the crock, closed round a pickle.":[q('garden_pickle',0),q('garden_pickle',1),q('garden_pickle',2),q('garden_pickle',3),q('garden_pickle',4),q('garden_pickle',5)],
   verbs:{take:[{if:s=>!s.d_stuck&&!s.d_pickled,set:'d_stuck',say:s=>[q('garden_pickle2',0),q('garden_pickle2',1),q('garden_pickle2',2)]},
     {if:s=>!!s.d_stuck,grasp:true,say:s=>[q('garden_pull',0),q('garden_pull',1)]},{say:"I've had mine."}],
    open:[{if:s=>!!s.d_stuck,unset:'d_stuck',set:'d_pickled',letgo:'pickle',give:'d_pickle',say:s=>[q('garden_letgo',0),q('garden_letgo',1),q('garden_letgo',2),q('garden_letgo',3),q('garden_letgo',4)]},{say:"I lift the stone an inch. Dill, garlic, the cold smell of brine."}],
    release:{if:s=>!!s.d_stuck,unset:'d_stuck',set:'d_pickled',letgo:'pickle',give:'d_pickle',say:s=>[q('garden_letgo',0),q('garden_letgo',1),q('garden_letgo',2)]}}},
  'd_crocks.board':{at:[200,640,60,30],label:'A board and a knife',draw:DR.board,look:"A board scored with a thousand cuts, and a knife lying across it, sharp.",
   use:{d_cabbage:{say:"I quarter the cabbage on the board and slice it thin, thinner, until the knife's shadow shows through.",swap:['d_cabbage','d_shreds'],hint:true},'*':{say:"Not on the board."}}},
  'd_crocks.bowl':{at:[320,640,60,30],label:'A wide bowl',vname:{make:'Press the shreds',take:s=>s.d_bowl?'Lift them out':null,ask:s=>s.d_bowl?'Lift them out':null},draw:DR.bowl,accepts:['d_shreds','d_salted','d_salt','c_salt'],
   look:s=>s.d_bowl=='wet'?"The shreds in the bowl, limp and shining, sitting in their own brine.":s.d_bowl=='salted'?"The salted shreds in the bowl. Dry still.":s.d_bowl=='dry'?"Fine shreds in the bowl, pale and dry.":"A wide clay bowl, empty.",
   nudge:s=>s.d_bowl=='salted'?["{note:press, and let go}"]:null,
   use:{d_salted:{say:"I tip the salted shreds into the bowl.",take:'d_salted',fx:s=>{s.d_bowl='salted'},hint:true},
    d_shreds:[{if:s=>!s.d_bowl,say:["I tip the shreds into the bowl and press them. Dry. Nothing comes out of them.","{note:something has to pull the water}"],take:'d_shreds',fx:s=>{s.d_bowl='dry'},hint:true},{say:"The bowl has shreds in it already."}],
    d_salt:SALTBOWL,c_salt:SALTBOWL,'*':{say:"Not in the bowl."}},
   verbs:{make:[{if:s=>s.d_bowl=='salted',say:"I put both hands in the bowl and press down.",fx:massage()},{if:s=>s.d_bowl=='wet',say:"It's wept already."},{say:"There's nothing in the bowl to work."}],
    take:BOWLOUT,ask:BOWLOUT}},
  'd_crocks.crock':{at:[160,760,60,50],label:'An empty crock',draw:DR.crock,world:s=>s.d_krautPacked&&!s.d_weighed?'d_brine':s.d_krautPacked?'d_brine':null,
   look:s=>!s.d_krautPacked?"An empty crock, glazed brown, the size of a small drum.":s.d_fuzz?["The shreds that float above the brine wear a grey fuzz. Under the brine, everything is clean."]:s.d_sour?["Sour and clean. Under the stone the brine stands over everything, and the shreds have gone the colour of old gold.",{e:E.brine}]:s.d_weighed?"The stone sits on the shreds, and the brine has come up over them.":"Packed. The brine comes up when I press, and goes down when I stop. A few shreds float.",
   nudge:s=>s.d_krautPacked&&!s.d_weighed?["{note:everything under the brine}"]:null,
   use:{d_wetkraut:{say:"I pack it in a handful at a time, pressing each layer down with my fist until the brine comes up over it. The last of the bowl's brine goes in on top.",take:'d_wetkraut',fx:s=>{s.d_krautPacked=s.day},hint:true},
    d_salted:{say:"I start to pack them, and stop. They're dry. No brine comes up. {note:they haven't wept}"},
    d_weight:[{if:s=>!s.d_krautPacked,say:"Nothing in it to weigh down."},{say:s=>["I set the flat stone on top and press. The brine rises over the last floating shreds and closes over them.",s.d_fuzz?"The fuzz is still there, on the leaf the stone didn't reach.":"Everything under the brine."],take:'d_weight',set:'d_weighed',fx:s=>{if(s.d_skimmed||!s.d_fuzz){delete s.d_fuzz}},skilled:'d_kraut',hint:true}],
    '*':{say:"That doesn't go in the crock."}},
   verbs:{take:[{if:s=>!!s.d_sour&&!s.d_fuzz,say:"I lift the crock. Heavy, and sloshing faintly, and it smells clean through the lid. Something to carry to the shelf in the house cellar.",give:'d_kraut',set:'d_krautTaken'},{say:"Not yet. It isn't ready to be carried."}],
    listen:[{if:s=>!!s.d_krautPacked,say:"A bubble rises through the brine and breaks. Then another.",sfx:['plop_1',{v:.06,rate:.8}]},
     {say:"I tap the empty crock with a knuckle. It answers low, a hollow note that goes round and round inside it.",sfx:['wood_knock_1',{v:.06,rate:.6}]}]},
   accepts:['d_weight']},
  'd_crocks.krautback':{at:[160,760,60,50],label:'Where the crock stood',when:s=>!!s.d_krautTaken,look:"A clean ring on the floor where the crock stood."},
  'd_crocks.stone':{at:[270,800,50,25],label:'A flat stone on the floor',when:s=>!has('d_weight')&&!s.d_weighed,draw:DR.stone,mat:'stone',look:"A flat river stone on the floor, washed clean. Heavy enough to mean it.",
   verbs:{take:{say:"I lift the stone with both hands.",give:'d_weight'}}},
  'd_crocks.salt':{at:[560,520,40,30],label:'A box of salt on the shelf',draw:DR.saltbox,
   look:"A box of coarse grey salt on the shelf. No iodine in it.",verbs:{take:[{if:s=>!salt(),say:"I take the salt box down.",give:'d_salt'},{say:"I have salt."}]}},
  'd_crocks.steps':{at:[70,330,60,70],label:'The steps up',look:"The stone steps up into the garden.",go:'d_garden'},
  /* ---------------- the house wall at night: the end ---------------- */
  'd_end.house':{at:[430,490,190,100],label:'The house',look:hT('end','house')},
  'd_end.fire':{at:[1000,690,90,70],label:'The fire',look:hT('end','fire')},
  'd_end.stag':{at:[1440,520,80,80],label:'Something pale at the field edge',when:s=>!s.stag,look:hT('end','stag')},
  'd_end.sky':{at:[800,260,280,110],label:'The pale river overhead',look:hT('end','sky')},
  'd_end.frame':{at:[344,530,60,60],label:'The doorframe',draw:DR.cairns,
   look:s=>{const n=(s.marks||[]).length;if(s.d_assembled)return [{l:"There is no me, there is no you, what are we to do, but see right through?"}];
     if(n>=4)return [q('endmarks',0).replace(' Some of them.',' All four.'),"Four little cairns round the door, each with its piece of the line."];return [q('endmarks',0),q('endmarks',1)]},
   verbs:{stay:{if:s=>(s.marks||[]).length>=4&&!s.d_assembled,say:s=>["I put my face to the wall and read them in order, the way they came to me.",{l:"There is no me,"},{l:"there is no you,"},{l:"what are we to do,"},{l:"but see right through?"},"{slow}Read together, they are one line.{/slow}",{l:"There is no me, there is no you, what are we to do, but see right through?"},"The scratches are not old. The stone dust is still pale in them."],set:'d_assembled',fx:s=>answerQ('m_q_marks'),dream:3,hint:true},
    ask:[{if:s=>(s.marks||[]).length>=4&&!s.d_assembled,say:s=>["I ask the wall what it says, all of it.",{l:"There is no me,"},{l:"there is no you,"},{l:"what are we to do,"},{l:"but see right through?"},{l:"There is no me, there is no you, what are we to do, but see right through?"}],set:'d_assembled',fx:s=>answerQ('m_q_marks'),dream:3,hint:true},
     {say:"I ask the wall. It has only part of an answer yet. The rest is out on the land."}],
    listen:{say:"The wall is warm from the house. Inside it, very faintly, the fire ticking in the stove.",sfx:['tick_1',{v:.06}]}}},
  'd_end.nail':{at:[420,580,30,30],label:'A bent nail in the doorframe',when:s=>!!s.d_assembled&&!s.d_mine,look:s=>[q('sec_cairn0',0)],vname:{ask:'Ask for it'},verbs:{take:{say:"I take the nail.",page:'d_cairn'},ask:{say:"I work the nail loose. It comes, as if it had been waiting to be asked.",page:'d_cairn'}}},
  'd_end.north':{at:[1440,640,90,50],label:'The north field, in the mist',when:s=>!!s.d_assembled&&(!!s.arc_wrote||!!s.d_risen),look:"Up the field, the mist, and the long coat from the cellar peg on my arm.",
   verbs:{stay:{say:"I put on the long coat and go up to the north field.",page:'d_coat0'},listen:{say:"I put on the long coat and go up to the north field.",page:'d_coat0'}}},
  'd_end.back':{at:[80,700,60,60],label:'Back to the garden',look:"Round the house wall, back to the garden.",go:'d_garden'},
  /* ---------------- the little room, the window seat, the long table ---------------- */
  'd_wall.chart':{at:[780,370,560,220],label:'The painted year',look:s=>s.d_risen?["Every band on the painted wall is coloured now.",{l:"Read it as a rhythm, not a rulebook."}]:hotT('arc_wall','chart'),
   use:{d_blankcard:{say:s=>[q('arc_card1',1)],take:'d_blankcard',set:'d_cardPinned',hint:true},'*':{say:"It doesn't belong on the wall."}}},
  'd_wall.drawing':{at:[330,715,110,80],label:'A child\'s drawing pinned low',look:s=>{const k=(s.skills||[]);const W={a_fire:'the fire ring',b_milk:'the barn',c_ditch:'the ditch',d_bays:'the bays',d_beds:'the beds',d_garden:'the potato row',d_garlic:'the bare bed',d_kraut:'a crock',d_orchard:'the old trees',d_tree:'a small tree',a_bread:'the oven'};
     const col=k.map(x=>W[x]).filter(Boolean);return [q('arc_pencil',0),q('arc_pencil',1),col.length?"Coloured in so far, in crayon pressed hard: "+col.join(', ')+".":"Nothing in colour yet but the gate."]}},
  'd_wall.pins':{at:[1460,540,70,40],label:'Blank cards and pins',look:hT('arc_wall','pins'),look2:hT('arc_wall','pins',true),
   verbs:{take:{if:s=>!has('d_blankcard')&&!s.d_cardPinned,say:s=>[q('arc_card1',0)],give:'d_blankcard'}}},
  'd_wall.corner':{at:[1340,640,60,30],label:'A corner of the wall',look:hT('arc_wall','corner')},
  'd_wall.window':{at:[1490,350,60,150],label:'The window',look:hT('arc_wall','window')},
  'd_wall.out':{at:[80,700,60,60],label:'Out to the garden',look:"The door back out to the garden.",go:'d_garden'},
  'd_wall.seat':{at:[1150,700,60,50],label:'Through to the window seat',when:s=>ch(s)>=5,look:"Through the door, the window seat, deep as a bed.",go:'d_window'},
  'd_wall.table':{at:[600,720,60,50],label:'Through to the long table',when:s=>ch(s)>=5,look:"Through the house, the long table.",go:'d_table'},
  'd_window.snow':{at:[900,330,250,190],label:'The snow',world:s=>winter(s)?'d_snow':null,look:hT('arc_window','snow')},
  'd_window.stove':{at:[250,520,110,140],label:'The stove',look:hT('arc_window','stove'),verbs:{make:{say:s=>[q('arc_stove5',0),q('arc_stove5',1),q('arc_stove5',2)]}}},
  'd_window.cat':{at:[790,610,70,40],label:'The grey cat',look:s=>["The grey cat, asleep in the warm place, purring, utterly certain that this is the most important thing anyone could be doing."],verbs:{stay:{say:s=>[hotT('arc_window','sec_still')],letgo:'cat'}}},
  'd_window.frost':{at:[1100,200,60,60],label:'Frost on the glass',look:hT('arc_window','frost')},
  'd_window.cushion':{at:[1180,640,60,30],label:'A corner of the cushion',when:s=>winter(s)&&!pgn(s,6),look:hT('arc_window','sec_pg'),
   verbs:{take:{say:pressedPage(6,'sec_pg6',[0,1,2]),hint:true}}},
  'd_window.out':{at:[80,720,60,60],label:'Back to the little room',look:"Back through to the little room.",go:'d_wall'},
  'd_table.drawing':{at:[1000,574,60,36],label:'A drawing of the table',look:s=>[q('arc_four',0),q('arc_four',1)],verbs:{stay:{say:s=>[q('arc_four',2),q('arc_four',3)]}}},
  'd_table.chair':{at:[1350,520,60,130],label:'The chair that doesn\'t match',look:hT('arc_table','chair')},
  'd_table.lamp':{at:[800,290,40,60],label:'The lamp',look:hT('arc_table','lamp')},
  'd_table.paper':{at:[560,600,50,30],label:'Paper and a pencil',look:s=>s.arc_wrote?hotT('arc_table','letter'):"Paper, and a pencil worn short.",
   verbs:{make:[{if:s=>!!s.d_risen&&!s.arc_wrote,say:"I sit down and pull the paper to me.",page:'d_write'},{if:s=>!!s.arc_wrote,say:"It's written. It waits on the table, folded."},{say:"I pick up the pencil and put it down. Not yet. I don't know what I'd say."}]}},
  'd_table.out':{at:[80,720,60,60],label:'Back to the little room',look:"Back to the little room.",go:'d_wall'},
  /* ---------------- the kite hill (fall) ---------------- */
  'd_kite.shed':{at:[250,620,100,80],label:'The small shed',look:hT('arc_kite','shed'),
   verbs:{take:{if:s=>!has('d_kite')&&!s.d_kiteUp&&!s.d_kiteGone,say:"On the nail, the red kite. I take it down, and the string on its stick.",give:'d_kite'}}},
  'd_kite.drawing':{at:[280,550,30,24],label:'A drawing by the door',look:hT('arc_kite','drawing')},
  'd_kite.wind':{at:[800,400,200,90],label:'The wind over the hill',when:s=>!s.d_kiteUp&&!s.d_kiteGone,look:"The wind comes up the hill hard and steady, and keeps going.",
   use:{d_kite:{say:"I hold the kite up into the wind and let it take the weight.",fx:flyKite()},'*':{say:"The wind takes nothing but itself."}}},
  'd_kite.kite':{at:[1100,250,80,90],label:'The kite in the sky',when:s=>!!s.d_kiteUp&&!s.d_kiteGone,look:hT('arc_kite','kite'),
   verbs:{take:{say:s=>[q('arc_khold',0),q('arc_khold',1)],fx:s=>{delete s.d_kiteUp}},release:{say:s=>[q('arc_klet',0),q('arc_klet',1)],set:'d_kiteGone',letgo:'kite',dream:2}}},
  'd_kite.far':{at:[1300,140,40,40],label:'A red dot, very far',when:s=>!!s.d_kiteGone,look:hT('arc_kite','far')},
  'd_kite.valley':{at:[800,720,320,70],label:'The whole land below',mat:'earth',look:hT('arc_kite','valley')},
  'd_kite.down':{at:[80,780,60,50],label:'Down to the orchard',look:"Down through the orchard.",go:'d_orchard'},
  /* ---------------- under the hill ---------------- */
  'd_under.drawings':{at:[420,300,220,90],label:'Drawings on the walls',look:s=>{const k=s.skills||[];const W={a_fire:'a fire with hands round it',b_milk:'a goat with enormous ears',c_ditch:'a blue line running to a garden',d_bays:'the pile with a door in it and light coming out',d_beds:'a row of little rings in a bed',d_garden:'potatoes like eggs',d_garlic:'a bed under gold scribble',d_kraut:'a crock with a stone on it',d_orchard:'apples held in an open hand',d_tree:'a small tree with fingers for roots',a_bread:'a loaf with steam lines'};
     const L=k.map(x=>W[x]).filter(Boolean);return [q('arc_walls',0),L.length?"And in a row along the bottom, in the order I did them: "+L.join(', ')+".":"",q('arc_walls',1),q('arc_walls',2),q('arc_walls',3)].filter(Boolean)}},
  'd_under.outline':{at:[1150,390,60,130],label:'An outline nobody filled in',look:hT('arc_under','outline'),verbs:{make:{say:s=>[q('arc_outline',0)],set:'d_outlined'}}},
  'd_under.roots':{at:[800,80,420,60],label:'Roots in the ceiling',look:hT('arc_under','roots')},
  'd_under.hollows':{at:[800,800,320,50],label:'Five hollows in the floor',world:s=>'d_void',look:s=>[q('arc_hollows',0),q('arc_hollows',1),q('arc_hollows',2)]},
  'd_under.floor':{at:[800,720,220,40],label:'The worn floor',look:hT('arc_under','floor')},
  'd_under.up':{at:[80,700,60,60],label:'Back up the steps',look:"The low door, and the steps up through the cellar.",go:'d_crocks'}
 },
 visitors:[
  {id:'d_bee',name:'A bee',where:['d_orchard'],when:s=>spring(s)||summer(s),stillness:40,weight:1,
   at:{default:[1180,480,2.6,0]},arrive:'glow',leave:'glow',ink:'#ffe8a0',glow:[0,0,40],
   figure:(s,o)=>A.bee(0,0,1,{seed:3}),
   notice:["A hum comes down out of the tree and stops in the air in front of me. One bee, gold to the root, hanging there.","She isn't busy. She is looking at me, if bees look."],
   invite:'Stay still and let her come',talk:'d_bee0',go:'Go with her',teach:{flag:'d_beeTaught',after:'d_bee1'},
   parting:s=>["She goes up into the tree on the same line she came down on, and the hum closes over her.","On the back of my hand, where she stood, a dust of gold. I don't brush it off."]},
  {id:'d_land',name:'Someone of the land',where:['d_bays'],when:s=>Object.keys(s.met||{}).filter(k=>k!='d_land').length>=2,stillness:150,weight:1,
   at:{default:[600,770,1.15,0]},arrive:'mist',leave:'mist',ink:'#ffe2b0',glow:[0,-118,70],
   figure:(s,o)=>A.landFigure(0,0,1,{seed:11}),
   notice:["When I look up from the heap, someone is kneeling by it. I didn't hear them come. Their coat is the colour of the bays, and the steam goes up past their face.","They don't look at me. They are looking at the heap the way I look at a fire."],
   invite:'Kneel beside them',talk:'d_land0',go:'Go down with them',teach:{flag:'d_landTaught',after:'d_land1'},
   parting:s=>["When I look up again there is only the heap, steaming, and a print in the soft ground where a knee was.","The print is warm when I put my hand in it."]},
  {id:'d_skunk',name:'A skunk',where:['d_beds'],when:s=>night(s),stillness:35,weight:1,tries:2,
   at:{default:[610,800,1.1,0]},arrive:'mist',leave:'mist',ink:'#e8e8f0',glow:[0,-30,50],
   figure:(s,o)=>skunk(0,0,1),
   notice:["Along the bottom of the bed, a small black shape with a white stripe, nose down, busy. It pushes its nose in, twists, eats something, moves on.","It knows I'm here. It doesn't mind. It is doing my work for me, one cone-shaped hole at a time."],
   onArrive:s=>{s.d_skunkSeen=1;s.d_holes=(s.d_holes||0)+1}}
 ],
 links:[
  {at:'a_yard',if:s=>!!s.d_hot,line:"Over the garden fence, a thin steam goes up from the bays into the cold morning."},
  {at:'d_beds',if:s=>!!s.d_skunkSeen&&!!s.d_collared,line:"New holes along the collared row. Not one start cut. Whoever digs here is eating what cuts them."}
 ],
 timers:{
  d_potatoes:{item:'d_potatoes',each:'night',step:(stt,where)=>stt=='raw'&&(where.temp=='warm'||where.temp=='dry')?'cured':stt},
  d_potatoes2:{item:'d_potatoes2',each:'night',step:(stt,where)=>stt=='raw'&&(where.temp=='warm'||where.temp=='dry')?'cured':stt}
 },
 hooks:{
  still:(s,p)=>{
   /* in the soil, touching nothing: the thin hunters come for the grub */
   if(s.place=='d_soil'&&s.d_grub=='alive'){s.d_grub='followed';if(!s.grip.pts.follow)s.grip.pts.follow=s.ticks+1;setTimeout(()=>BL.paint(),30);
     setTimeout(()=>BL.note([qs('soweb',1,1)]),BL.instant?0:2600);
     return [q('sofollow',0),q('sofollow',1),q('sofollow',2),q('sofollow',3)]}
   /* the swarm settles only if you stay */
   if(s.place=='d_orchard'&&summer(s)&&s.d_hiveSet&&s.d_swarm!='settled'&&s.d_swarmGone!==s.day){s.d_swarm='settled';if(!s.grip.pts.swarm)s.grip.pts.swarm=s.ticks+1;s.d_swarmDone=1;setTimeout(()=>BL.paint(),30);
     return ["The hum changes. The swarm loosens from the branch like a cloth sliding off a table and pours down, slow, into the slot of the box.","Not one bee looks at me. When it's over the branch is bare, and the box is humming, and I haven't moved."]}
   return false},
  act:s=>{if(!s.d_loop1&&s.d_collared&&(s.d_curing||s.d_dug1&&!potsHeld(s)))s.d_loop1=1},
  enter:(s,place)=>{
   mirrorAsk(s);
   /* the first walk of a new day writes the day's head */
   if(s.day>1&&s.d_headDay!==s.day){s.d_headDay=s.day;const L=HEADS[sea(s)]||HEADS.fall;BL.write([],{head:L[s.day%L.length]})}
   /* the morning after the hail: one line for the garden, wherever I first walk */
   if(s.d_hailed&&s.d_hailed<s.day&&!s.d_hailSaid){s.d_hailSaid=1;const H=((window.__blend.REGIONS.d||{}).weather||{}).hail||{};
    const ln=((H.after||{}).garden||[])[s.d_hailSaved?0:1];if(ln)return [ln]}
   return null},
  storm:(s,wx,ready)=>{hailNight(s);s.d_hailSaid=1;/* the engine writes weather.hail.after.garden at dawn */return null},
  night:s=>{
   init(s);
   /* cutworms in the dark, the digger after them */
   if(s.d_starts&&!s.d_collared&&s.d_pinchDay!==s.day)s.d_cut=Math.min(5,(s.d_cut||0)+1);
   if(s.d_starts&&s.d_grub!='pinched')s.d_holes=Math.min(6,(s.d_holes||0)+1);
   if(s.d_grub=='pinched'||s.d_grub=='followed')s.d_grub='alive';
   /* the new heap: the right mix, big enough, wet, heats overnight */
   if(!s.d_hot&&(s.d_mix||[]).length){if(mixGood(s)&&s.d_wet&&!s.d_slump){s.d_hot=1;s.d_cold=0}else if(!s.d_slump)s.d_cold=1}
   /* the hail: planned in s.wx (C plans it with the summer); the engine's weather calls hooks.storm, else D does it here */
   if(summer(s)&&!s.wx)s.wx={kind:'hail',day:(s.day||1)+1};
   if(wxToday(s)&&typeof BL.wx!='function'){hailNight(s);s.wxDone=s.wx.day}
   /* the chapter turns? */
   const to=chapterDue(s);if(to){s.d_turnTo=to;s.d_turnFrom=s.chap}
  },
  nightfall:s=>{
   if(s.d_turnTo&&s.d_turnCost&&COST[s.d_turnCost]&&s.d_costSaid!==s.d_turnCost){s.d_costSaid=s.d_turnCost;return COST[s.d_turnCost]}
   if(s.d_hot&&!s.d_hotSaid){s.d_hotSaid=1;return "Down at the bays the new heap is warm in the dark. I put my hand on it on the way in, like an animal's flank."}
   if(s.d_grub=='followed')return "Under the beds tonight, something small is glowing faintly, and being eaten, and that is how it should be.";
   if(s.d_collared&&!s.d_colSaid){s.d_colSaid=1;return "Cardboard rings round every start. I keep thinking of them out there in the dark, a hand high, holding."}
   return null},
  away:(s,place,ms)=>place&&place.startsWith('d_')&&s.d_hot?"The heap kept its heat while I was gone.":null
 },
 mini:{green:s=>Math.min(3,[s.d_collared,s.d_garlic=='straw',s.d_hot,s.d_mulched||s.d_bedded,s.d_treePlanted].filter(Boolean).length),trees:s=>sea(s)},
 season:{
  spring:[s=>!!s.d_collared&&(ch(s)!=2||!!s.d_springPlanted)],
  summer:[s=>!!s.d_clothUp||!!s.d_hailed,s=>(s.d_heapWoke||0)>=3||!!s.d_turned],
  fall:[s=>!!s.d_keepers||!!s.d_potsDug,s=>!!s.d_krautPacked&&!!s.d_weighed],
  winter:[s=>!!s.d_bedded]
 }
});

/* ---------------- light and redrawn pictures, painted only while the player stands in that place ---------------- */
liftArt('end','d_end');liftArt('d_orch','d_orchard');liftArt('d_crk','d_crocks');
{const wrap=(obj,key,place,fn)=>{const f0=obj[key];if(!f0)return;obj[key]=(s,n)=>{const o=f0(s,n);return s&&s.place==place&&!s.mwv?fn(o,s,n):o}};
 wrap(HS.ART,'garden','d_garden',quietMoon);wrap(HS.LIVE,'garden','d_garden',quietMoon);
 wrap(HS.ART,'arc_under','d_under',crayons);
 wrap(HS.ART,'arc_wall','d_wall',(o,s)=>o+CHART(s));
 wrap(HS.ART,'arc_table','d_table',(o,s)=>o+TABLE(s))}
/* every listen has a real sound: where a listen rule names none, it gets the voice of what it is made of (C8 order: rule sfx first) */
{const VO={water:['waters_drip_2',{v:.07}],stone:['waters_stone_1',{v:.06}],wood:['creak_2',{v:.05,rate:.8}],metal:['tin_1',{v:.04,rate:.7}],glass:['glass_1',{v:.04}],fibre:['cloth_1',{v:.05}],earth:['crumble_1',{v:.05}],seed:['garden_rattle_1',{v:.05}],alive:['bird_small_2',{v:.04}]};
 const byPlace=id=>/pond|ditch|creek|pool|low|spring|rain|brine|bays\.barrel/.test(id)?VO.water:/night|storm|end|kite/.test(id)?['loop_wind_1',{v:.05}]:/cellar|crocks|deep|under/.test(id)?['loop_drips_1',{v:.05}]:['soft_1',{v:.04}];
 for(const t of Object.values(window.__blend.THINGS)){if(!t.id||!t.id.startsWith('d_')||!t.verbs||!t.verbs.listen)continue;
  const v=VO[t.mat]||byPlace(t.id);for(const r of [].concat(t.verbs.listen))if(r&&typeof r=='object'&&!('sfx' in r)&&!r.act)r.sfx=v}}
/* ---------------- ghost pencil: from chapter two, a faint line already on the page; on the second round, already in ink ---------------- */
function ghostOr(s,line,when){if((s.arc_round||0)>0){setTimeout(()=>BL.write([line]),0);return}setTimeout(()=>BL.ghost(line,when),0)}

/* ---------------- shared rules, swapped in by name (as A does) ---------------- */
const TURNNEW=[
 {if:s=>!has('d_fork'),say:"I'd need the fork."},
 {if:s=>!(s.d_mix||[]).length,say:"There's nothing in the bay to turn."},
 {if:s=>!!s.d_slump,say:s=>["I slide the fork in low and turn the slumped side over into the middle, and shake straw through it as it falls.",q('coair',1)],unset:'d_slump',set:'d_aired',fx:s=>{s.d_mix.push('b')},hint:true},
 {if:s=>!!s.d_hot,say:s=>["I turn it. Steam pours up round me. Halfway through, my breath and the heap's breath are making the same cloud.",{e:E.steam}],set:'d_aired',trace:'mud'},
 {say:"I turn it over, outside in. It's lighter after, full of air.",set:'d_aired'}];
for(const t of Object.values(T())){if(!t.id||!t.id.startsWith('d_'))continue;
  for(const[v,r]of Object.entries(t.verbs||{}))if(r==='TURNNEW')t.verbs[v]=TURNNEW;
  for(const[k,r]of Object.entries(t.use||{}))if(r==='TURNNEW')t.use[k]=TURNNEW}
/* from chapter four the hand stops taking (the grip lets Take go): where a thing only knows Take, it learns Ask, the same
   answer asked for. Mirrors are put on at the turn and taken off again on a new round, never written into the rules */
let MIRROR=false;
function mirrorAsk(s){const on=!!s&&ch(s)>=4;if(MIRROR===on)return;MIRROR=on;
 for(const t of Object.values(T())){if(!t.id||!t.id.startsWith('d_')||!t.verbs)continue;
  if(on&&t.verbs.take&&!t.verbs.ask){t.verbs.ask=t.verbs.take;t.__askMirror=1;
   if(t.vname&&t.vname.take&&!t.vname.ask){const f=t.vname.take;t.vname.ask=typeof f=='function'?(s2,x)=>f(s2,x):f;t.__askName=1}}
  if(!on&&t.__askMirror){delete t.verbs.ask;delete t.__askMirror;if(t.__askName){delete t.vname.ask;delete t.__askName}}}}
/* the cellar key: C defines c_cellarkey; if C has not (yet), D carries a stand-in with the same look */
/* the season overlays go onto every outdoor picture */
wrapArts();
/* a visitor who teaches: the bee makes the swarm settle sooner */
})();
/* ENGINE NOTES (Region D):
   1. No sleep trigger: D lets the player sleep by sitting in the garden at night (ticks >= 12) or at the bench by the
      root cellar door; both call BL.night(). A and C may add their own (the bed, the bench by the fire).
   2. Nightfall and chapter turns: hooks.night decides whether the chapter turns (D's rule: ch1 after one night; then
      3 of 4 regions' season lists done and 3 days, or 7 days). The engine writes PAGES.bl_nightfall after the hooks, so
      D intercepts that property with a setter to add the season's last drawing and send "Sleep" to d_card.
   3. Season palettes: the engine has none; D wraps every outdoor story painter (HS.spaceOf(art)=='out') with a light
      overlay for summer, fall and winter (one wash, plus capped leaves or snow).
   4. A thing cannot show a fan on hold; the grub answers a tap with one petal, "pinch" (a custom verb).
   POLISH contracts used here (POLISH.md section 1; all optional, the engine tolerates them missing):
   C1/C2 guide(s,o): the first loop in the garden (potatoes, fork, the cut starts, collars from card and tin, the
         potatoes set somewhere warm and dark to cure), second person, hint then hint2; null off d_ places;
         s.d_loop1 is set through hooks.act.  C4 sleepAt:['d_garden.bench'] (and sitting in the garden at night).
   C5 the season stays D's SEAS (ch1 is fall).  C7 vname where a verb needs a plain name; doubled verbs dropped.
   C14 camY on d_bays.  The closing image at d_end and the orchard get their own light. */
