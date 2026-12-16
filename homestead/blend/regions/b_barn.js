/* Region B (prefix b_): the barn, the animals, the range and the stag, the butchery, the woods.
   Built the way regions/a_opening.js is built (PLUGIN.md). Everything is done with hands on the picture; printed
   choices only at moments of the heart (the first cut, the draw at the stag, the buckling, a visitor's talk).

   Places: b_barn (Juniper and the pail), b_pen (Bramble's burr; the kidding in spring), b_loft (the hay), b_coop (eggs,
   Speckle and her dish), b_coopyard (the door at night, the gap, the fox), b_range (the bow and the bales), b_north (the
   north field: the stag seen sideways), b_trail and b_ridge (the stag's own ground), b_butch (the shed, learned in the air),
   b_hide (behind the shed), b_pasture (spring kids, the fall buckling), b_woods and b_forage (the sealed cone, the umbels).
   Small worlds: inside the milk, inside an egg, the goat's eyes, the hen's night, the stag's bed, the stag's breath,
   under the woods. Visitors: the owl, the fox, the hare (a journey), a deer (no words).
   The stag is a roamer (b_range, b_north, b_ridge, c_pond): before `butch` the bow goes through it like fog; after, the
   draw (page mode, shaking hand); from chapter 4 the bow is laid down. Its petals move toward stay, soften, release.
   Engine notes (worked around here, see the end of the file): petals come from a thing's declared verbs, so the few
   things whose verbs change with state (Juniper, the stag) get a verbs getter after registration; the roaming stag gets
   an `at` getter so one thing can stand in four places. */
(()=>{
const {q,qs,hotT}=BL,A=HS.art,ART0=HS.ART;
const hT=(a,id,two)=>()=>hotT(a,id,two);
const st=id=>BL.st(id);
const has=id=>BL.has(id);
const CHI={ch1:1,arc_ch2:2,arc_ch3:3,arc_ch4:4,arc_ch5:5,arc_ch6:6};
const chap=s=>CHI[s.chap]||(+String(s.chap||'').replace(/\D/g,'')||1);
const late=s=>s.ticks>=6;
const winter=s=>s.season=='winter'||chap(s)==5;
const sea=s=>(BL.season?BL.season(s):(s.season||'fall'));
/* the first sentence or two of a story line (trim, never rewrite) */
const s1=(id,i,n)=>qs(id,i,n);
const rd=id=>BL.read(id);
/* the wind on the north field: some days the mist drifts toward me, some days away (the stag knows which) */
const windRight=s=>((s.day||1)%3)!=0;
const northOk=s=>rd('b_drift')&&windRight(s);
/* the hail's warning day (C plans s.wx; the day before it, and the day itself until dark) */
const warnDay=s=>!!(s.wx&&s.wx.kind=='hail'&&(s.wx.day==(s.day||1)+1||(s.wx.day==(s.day||1)&&!late(s))));
/* B's signs (MYSTERY.md 2): read in the animals, the ground, the hay */
const SIGNS={
 b_ear:{glyph:'ear',verb:'Watch her ear',note:'her ear goes to the empty tray: she is waiting for grain'},
 b_cud:{glyph:'ear',verb:'Watch her chew',note:'chewing her cud, eyes half shut: she is easy'},
 b_packed:{glyph:'tracks',verb:'Look at the ground',note:'earth packed smooth under the wire: something comes every night'},
 b_hawk:{glyph:'birds',verb:'Watch the hens',note:'hens frozen, one eye on the sky: a hawk'},
 b_rub:{glyph:'tracks',verb:'Look at the bark',note:'bark rubbed raw, knee high: he passes here'},
 b_drift:{glyph:'wind',verb:'Watch the mist',note:'mist drifting toward me: whatever is out there cannot smell me'},
 b_hay:{glyph:'bale',verb:'Count the bales',note:'hay for four through the winter, and five in the pens'},
 b_paw:{glyph:'hoof',verb:'Watch her',note:'pawing the straw, down and up again: her time is near'},
 b_bunch:{glyph:'tracks',verb:'Watch the goats',note:'bunched at the gate, tails down: weather coming'}};
/* glyphs T1 will add; drawn here only if the engine has none yet */
const GLY0={ear:'<path d="M14 32C8 24 8 11 18 7C28 4 33 14 27 21C23 25 23 29 19 33"/><path d="M18 15c4 0 5 5 1 7"/>',
 hoof:'<path d="M10 31C8 19 12 9 18 9V31M22 31V9C28 9 32 19 30 31"/>',
 bale:'<rect x="6" y="12" width="28" height="18" rx="3"/><path d="M14 12V30M26 12V30"/>'};
const GLYPHS=Object.fromEntries(Object.entries(GLY0).filter(([k])=>!(BL.GLYPHS&&BL.GLYPHS[k])));

/* ================= icons: small hand-drawn things in a -50..50 box ================= */
const IC={
 grain:`<path d="M-30 -4C-30 22 30 22 30 -4Z" fill="#8a6a44"/><ellipse cx="0" cy="-4" rx="30" ry="9" fill="#5a4026"/>${[[-14,-8],[-4,-10],[8,-7],[16,-9],[-8,-4],[4,-3],[14,-4]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="4" ry="2.4" fill="#e0c070"/>`).join('')}<path d="M30 -6L46 -22" stroke="#6a4a2c" stroke-width="6" stroke-linecap="round"/>`,
 cloth:s=>`<path d="M-30 -24C-10 -30 10 -18 30 -26L26 24C8 30 -10 18 -28 26Z" fill="${s=='warm'?'#d8cbb0':'#cfc4ac'}"/><path d="M-24 -10C-6 -14 8 -4 24 -12M-22 6C-4 2 10 12 24 4" stroke="#a89a80" stroke-width="2" fill="none"/>${s=='warm'?'<g stroke="#f4eee0" stroke-width="2.4" fill="none" opacity=".7"><path d="M-10 -30c-6 -8 6 -12 0 -20"/><path d="M8 -30c-6 -8 6 -12 0 -20"/></g>':''}`,
 jar:`<path d="M-20 -26H20V24Q20 34 10 34H-10Q-20 34 -20 24Z" fill="#a8c8d0" opacity=".45" stroke="#d8eef2" stroke-width="2"/><rect x="-22" y="-34" width="44" height="9" rx="3" fill="#e8e0cc"/>`,
 milk:s=>`<path d="M-20 -26H20V24Q20 34 10 34H-10Q-20 34 -20 24Z" fill="#a8c8d0" opacity=".45" stroke="#d8eef2" stroke-width="2"/><path d="M-18 ${s=='clabber'?-14:-8}H18V24Q18 32 10 32H-10Q-18 32 -18 24Z" fill="${s=='clabber'?'#efe6cc':s=='warm1'?'#f2ecdc':'#f6f3ea'}"/>${s=='clabber'?'<path d="M-16 -8C-8 -12 4 -4 16 -10" stroke="#d8cca8" stroke-width="2" fill="none"/>':''}<rect x="-22" y="-34" width="44" height="9" rx="3" fill="#e8e0cc"/>`,
 clabber:`<path d="M-20 -26H20V24Q20 34 10 34H-10Q-20 34 -20 24Z" fill="#a8c8d0" opacity=".45" stroke="#d8eef2" stroke-width="2"/><path d="M-18 -14H18V24Q18 32 10 32H-10Q-18 32 -18 24Z" fill="#efe6cc"/><path d="M-16 -8C-8 -12 4 -4 16 -10M-14 6C-4 2 6 10 14 4" stroke="#d8cca8" stroke-width="2" fill="none"/><rect x="-22" y="-34" width="44" height="9" rx="3" fill="#e8e0cc"/>`,
 eggs:`<ellipse cx="-14" cy="6" rx="13" ry="17" fill="#e8d8bc"/><ellipse cx="12" cy="8" rx="13" ry="17" fill="#c89a6a"/><ellipse cx="0" cy="-8" rx="12" ry="16" fill="#f2ead8"/><ellipse cx="-4" cy="-14" rx="4" ry="6" fill="#fff" opacity=".5"/>`,
 stillegg:`<ellipse cx="0" cy="4" rx="20" ry="27" fill="#b89a7a"/><ellipse cx="-6" cy="-8" rx="6" ry="9" fill="#e8d8c0" opacity=".45"/>`,
 dish:s=>`<ellipse cx="0" cy="6" rx="34" ry="14" fill="#5a5a62"/><ellipse cx="0" cy="2" rx="28" ry="9" fill="${s=='full'?'#7ab0d8':'#3a3a40'}"/>${s=='full'?'<ellipse cx="-8" cy="0" rx="10" ry="3" fill="#d8f0ff" opacity=".6"/>':''}`,
 wire:s=>s=='loop'?`<path d="M-30 24C-6 20 4 6 4 -6C4 -26 -22 -26 -22 -8C-22 8 6 12 30 -20" stroke="#9a9aa2" stroke-width="4" fill="none" stroke-linecap="round"/>`
   :`<path d="M-34 20C-20 14 -6 22 8 14S30 0 36 -16" stroke="#9a9aa2" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-30 10C-16 4 -2 12 12 4" stroke="#7a7a82" stroke-width="3" fill="none" opacity=".7"/>`,
 burr:`<circle cx="0" cy="0" r="14" fill="#6a5434"/>${[...Array(12)].map((_,i)=>{const a=i/12*6.28;return `<path d="M${(Math.cos(a)*12).toFixed(1)} ${(Math.sin(a)*12).toFixed(1)}L${(Math.cos(a)*24).toFixed(1)} ${(Math.sin(a)*24).toFixed(1)}" stroke="#8a6c44" stroke-width="2.4" stroke-linecap="round"/>`}).join('')}`,
 hay:`<g stroke="#d8b860" stroke-width="2.4" stroke-linecap="round">${[...Array(14)].map((_,i)=>`<path d="M${-34+i*5} ${14-(i%3)*6}L${-20+i*4} ${-20+(i%4)*5}"/>`).join('')}</g><path d="M-32 6C-10 12 10 10 32 2" stroke="#a88a40" stroke-width="5" fill="none"/>`,
 bow:s=>s=='strung'?`<path d="M-8 -42C30 -24 30 24 -8 42" stroke="#6a4424" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-8 -42V42" stroke="#e8e0cc" stroke-width="1.6"/><rect x="10" y="-8" width="8" height="16" rx="3" fill="#3a2614"/>`
   :`<path d="M-24 -40C10 -30 20 10 -2 42" stroke="#6a4424" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-24 -40C-20 -20 -30 0 -26 10" stroke="#e8e0cc" stroke-width="1.4" fill="none"/><path d="M-30 -10L20 -2L18 10L-30 4Z" fill="#a89a70" opacity=".7"/>`,
 curved:`<path d="M-30 30L-6 6" stroke="#4a3220" stroke-width="9" stroke-linecap="round"/><path d="M-6 6C10 -8 30 -10 34 -34C20 -20 6 -16 -10 -2Z" fill="#c8ccd4"/>`,
 skinner:`<path d="M-32 32L-8 8" stroke="#4a3220" stroke-width="9" stroke-linecap="round"/><path d="M-8 8L30 -34L22 -12Z" fill="#c8ccd4"/>`,
 cleaver:`<path d="M-34 30L-12 10" stroke="#4a3220" stroke-width="9" stroke-linecap="round"/><path d="M-14 12L-2 -34L32 -24L20 20Z" fill="#b8bcc4"/><circle cx="18" cy="-20" r="3" fill="#5a5e66"/>`,
 scraper:`<path d="M-36 -6H36" stroke="#5a3e24" stroke-width="7" stroke-linecap="round"/><path d="M-20 -4H20V8H-20Z" fill="#b8bcc4"/>`,
 cone:`<ellipse cx="0" cy="0" rx="17" ry="27" fill="#6a4a2a"/>${[...Array(6)].map((_,i)=>`<path d="M-16 ${-22+i*9}Q0 ${-14+i*9} 16 ${-22+i*9}" stroke="#3a2614" stroke-width="2.4" fill="none"/>`).join('')}<path d="M0 -27V-38" stroke="#4a3220" stroke-width="3"/>`,
 feather:`<path d="M-30 30C-10 0 10 -24 32 -36" stroke="#e8e4dc" stroke-width="2" fill="none"/>${[...Array(9)].map((_,i)=>`<path d="M${-24+i*6} ${22-i*6.6}l${i%2?14:-6} ${i%2?6:-14}" stroke="${i%2?'#2a2a2e':'#e8e4dc'}" stroke-width="5" stroke-linecap="round"/>`).join('')}`,
 clock:`<path d="M0 40V0" stroke="#8aa070" stroke-width="3"/><circle cx="0" cy="-14" r="22" fill="#f4f2ea" opacity=".55"/>${[...Array(16)].map((_,i)=>{const a=i/16*6.28;return `<path d="M0 -14L${(Math.cos(a)*22).toFixed(1)} ${(-14+Math.sin(a)*22).toFixed(1)}" stroke="#fff" stroke-width="1" opacity=".8"/>`}).join('')}`
};
const ic=k=>(_s,st)=>typeof IC[k]=="function"?IC[k](st):IC[k];

/* ================= art: the story's painters, wrapped so B's state shows in them ================= */
/* hand-made detail over the story's plain shapes: small deterministic noise, a straw bale, a target bale */
const rn=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function bale(x,y,w,h,k){let o=`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(10,h*.12)}" fill="#b8965c"/><rect x="${x}" y="${y}" width="${w}" height="${(h*.22).toFixed(0)}" rx="${Math.min(10,h*.12)}" fill="#d2b47a" opacity=".55"/>`;
 const n=Math.round(w*h/700);for(let i=0;i<n;i++){const a=x+4+rn(k*31+i)*(w-8),b=y+4+rn(k*57+i*3)*(h-8),L=10+rn(k+i*7)*22;
  o+=`<path d="M${a.toFixed(0)} ${b.toFixed(0)}l${L.toFixed(0)} ${((rn(i+k)-.5)*4).toFixed(1)}" stroke="${i%3?'#8a6a3a':'#e6cc94'}" stroke-width="${i%3?1.4:1.1}" opacity=".6" stroke-linecap="round"/>`}
 for(const f of [.27,.73])o+=`<path d="M${(x+w*f).toFixed(0)} ${y}V${y+h}" stroke="#6a4e2c" stroke-width="${Math.max(2,w/70).toFixed(1)}" opacity=".7"/>`;
 return o+`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(10,h*.12)}" fill="none" stroke="#6a5030" stroke-width="2" opacity=".5"/></g>`}
function target(x,y,w,h,k){const cx=x+w/2,cy=y+h/2,r=Math.min(w,h)*.38;let o=bale(x,y,w,h,k);
 o+=`<path d="${[...Array(13)].map((_,i)=>{const a=i/12*6.283,rr=r*(1+(rn(k+i)-.5)*.14);return (i?'L':'M')+(cx+Math.cos(a)*rr).toFixed(1)+' '+(cy+Math.sin(a)*rr*.92).toFixed(1)}).join('')}Z" fill="none" stroke="#8a3a2a" stroke-width="${(r/9).toFixed(1)}" opacity=".6"/>`;
 o+=`<circle cx="${cx}" cy="${cy}" r="${(r*.26).toFixed(1)}" fill="#8a3a2a" opacity=".55"/>`;
 for(let i=0;i<7;i++){const a=rn(k*3+i)*6.283,d=rn(k*5+i)*r*1.1;o+=`<circle cx="${(cx+Math.cos(a)*d).toFixed(1)}" cy="${(cy+Math.sin(a)*d).toFixed(1)}" r="${(1.6+rn(i)*1.6).toFixed(1)}" fill="#2a1c10" opacity=".7"/>`}
 return o}
/* the range at dusk: a lantern hung on the post, its warm pool on the grass, and the sky low over the bales a little lighter */
const RANGE_LIGHT=`<defs><radialGradient id="brlp"><stop offset="0" stop-color="#ffd8a0" stop-opacity=".42"/><stop offset=".45" stop-color="#e8a868" stop-opacity=".14"/><stop offset="1" stop-color="#e8a868" stop-opacity="0"/></radialGradient>
 <linearGradient id="brhz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8a8a8" stop-opacity="0"/><stop offset=".6" stop-color="#e0b0a0" stop-opacity=".38"/><stop offset="1" stop-color="#d8a8a8" stop-opacity="0"/></linearGradient>
 <linearGradient id="brgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8a090" stop-opacity=".26"/><stop offset="1" stop-color="#a8a090" stop-opacity="0"/></linearGradient></defs>
 <rect x="0" y="380" width="1600" height="260" fill="url(#brhz)"/><rect x="0" y="560" width="1600" height="340" fill="url(#brgr)"/>
 <ellipse cx="1240" cy="700" rx="520" ry="260" fill="url(#brlp)"/><ellipse cx="40" cy="660" rx="460" ry="240" fill="url(#brlp)"/>
 <path d="M1328 470H1268V486" stroke="#3a2818" stroke-width="5" fill="none"/><g transform="translate(1268 512)"><rect x="-12" y="-22" width="24" height="38" rx="4" fill="#4a3420"/><rect x="-8" y="-16" width="16" height="26" rx="3" fill="#ffd890" opacity=".9"/><ellipse cx="0" cy="-2" rx="5" ry="8" fill="#fff4d0"/></g>`;
const ART={
 /* the barn: the pail shows white when it's full */
 b_barn:(s,n)=>ART0.barn({...s,milk:!!s.b_pailFull},n),
 /* the range: the bow leaves its peg while I carry it; drawn in my hands while I draw. Straw bales with a rough
    painted ring and old arrow holes; a lantern on the post */
 b_range:(s,n)=>ART0.range({...s,bow:!!s.b_bowOut},{...n,held:s.b_drawing?1:0,k:n.k})+target(470,560,180,110,3)+target(945,535,110,65,7)+RANGE_LIGHT,
 b_northA:(s,n)=>ART0.arc_north(s,n)+target(540,590,160,110,11)+target(950,560,100,60,13),
 b_loftA:(s,n)=>ART0.animals_loft(s,n)+bale(36,424,288,186,1)+bale(0,656,264,104,2)+bale(160,590,336,170,4)+bale(1248,474,264,172,5)+bale(1332,606,268,154,6),
 /* the trail: ground fog where the aspens stand, so the trunks rise out of it instead of stopping in the air */
 b_trailA:(s,n)=>ART0.animals_trail(s,n)+`<defs><linearGradient id="btfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c0b4cc" stop-opacity="0"/><stop offset=".45" stop-color="#c8bcd0" stop-opacity=".5"/><stop offset="1" stop-color="#c0b4cc" stop-opacity="0"/></linearGradient></defs><rect x="0" y="500" width="1600" height="170" fill="url(#btfg)"/><rect x="0" y="690" width="1600" height="120" fill="url(#btfg)" opacity=".5"/>`,
 /* behind the shed: the hide is a hide, irregular, lashed to the frame with cords */
 b_hideA:(s,n)=>ART0.animals_hide(s,n)+HIDE,
 /* the hen house: straw in every nest box */
 b_coopA:(s,n)=>ART0.animals_coop(s,n)+COOP_STRAW
};
const HIDE=(()=>{const cx=780,cy=480,P=[];for(let i=0;i<24;i++){const a=i/24*6.283;let r=1+(rn(i+40)-.5)*.12;if([3,9,15,21].includes(i))r+=.16;P.push([cx+Math.cos(a)*175*r,cy+Math.sin(a)*215*r])}
 const d='M'+P.map(p=>p.map(v=>v.toFixed(0)).join(' ')).join('L')+'Z';
 let o=`<path d="${d}" fill="#c69a6c" stroke="#8a6440" stroke-width="3"/><path d="${d}" fill="none" stroke="#e8c898" stroke-width="1.5" opacity=".4" transform="translate(${cx} ${cy}) scale(.9) translate(${-cx} ${-cy})"/>`;
 o+=`<ellipse cx="${cx-30}" cy="${cy-50}" rx="90" ry="120" fill="#dcb484" opacity=".14"/>`;
 P.forEach((p,i)=>{if(i%2)return;const a=i/24*6.283,fx=Math.abs(Math.cos(a))>Math.abs(Math.sin(a))?(Math.cos(a)>0?1000:560):p[0],fy=Math.abs(Math.cos(a))>Math.abs(Math.sin(a))?p[1]:(Math.sin(a)>0?720:232);
  o+=`<path d="M${p[0].toFixed(0)} ${p[1].toFixed(0)}L${fx.toFixed(0)} ${fy.toFixed(0)}" stroke="#d8c8a8" stroke-width="1.6" opacity=".7"/>`});
 return o})();
const COOP_STRAW=(()=>{let o='';[[80,200],[300,200],[520,200]].forEach(([x,w],b)=>{for(let i=0;i<16;i++){const a=x+12+rn(b*20+i)*(w-24),y=616+rn(b*9+i)*14;o+=`<path d="M${a.toFixed(0)} ${y.toFixed(0)}l${(8+rn(i)*16).toFixed(0)} ${(-4-rn(i+3)*8).toFixed(0)}" stroke="#d8b860" stroke-width="2" opacity=".7" stroke-linecap="round"/>`}});return o})();

/* ================= draws: the state of things, painted over the place ================= */
const stagAt={b_range:[1130,590,.62],b_north:[1280,600,.42],b_ridge:[1200,700,.45],c_pond:[1120,574,.55]};
const D={
 tray:s=>`<g transform="translate(980 640)"><path d="M-56 -10H56L46 18H-46Z" fill="#5a3e24"/><path d="M-56 -10H56" stroke="#8a6440" stroke-width="3"/>${s.b_grainOn?[[-30,-8],[-14,-10],[2,-8],[18,-11],[34,-8],[-22,-5],[10,-5]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="#e0c070"/>`).join(''):''}${s.b_milked&&!s.b_thread1?'<ellipse cx="34" cy="-11" rx="12" ry="7" fill="#7a7480"/>':''}</g>`,
 bin:`<g transform="translate(1180 780)"><rect x="-52" y="-60" width="104" height="70" rx="6" fill="#4a3420"/><rect x="-58" y="-70" width="116" height="16" rx="4" fill="#6a4a2c"/><path d="M-40 -30h80" stroke="#3a2614" stroke-width="2"/></g>`,
 cloth:`<g transform="translate(300 430)"><circle cx="0" cy="-30" r="4" fill="#1a120c"/><path d="M-20 -26C-8 -30 8 -24 20 -28L18 30C6 34 -8 26 -18 32Z" fill="#cfc4ac" opacity=".9"/></g>`,
 bucket:`<g transform="translate(170 800)"><path d="M-36 -40L-28 20H28L36 -40Z" fill="#6a6a72"/><ellipse cx="0" cy="-40" rx="36" ry="9" fill="#9ab8c8" opacity=".7"/><g class="steam" opacity=".5"><path d="M-10 -52c-8 -14 8 -22 0 -40M10 -54c-8 -14 8 -22 0 -40" stroke="#f0ece0" stroke-width="4" fill="none" stroke-linecap="round"/></g></g>`,
 shelf:s=>`<g transform="translate(1010 370)"><rect x="-70" y="0" width="140" height="10" fill="#4a3420"/>${has('b_jar')||s.b_jarOut?'':`<path d="M-14 -40H14V-6Q14 0 8 0H-8Q-14 0 -14 -6Z" fill="#a8c8d0" opacity=".5"/><rect x="-16" y="-46" width="32" height="7" rx="2" fill="#e8e0cc"/>`}<path d="M20 -34H48V-6Q48 0 42 0H26Q20 0 20 -6Z" fill="#a8c8d0" opacity=".35"/></g>`,
 trough:s=>`<g transform="translate(1440 800)"><path d="M-100 -40H100L86 20H-86Z" fill="#4a4a52"/><ellipse cx="0" cy="-40" rx="100" ry="12" fill="${winter(s)&&!s.b_iceBroken?'#dfe8f0':'#2a4a62'}"/>${winter(s)&&!s.b_iceBroken?'<path d="M-60 -42l30 4l20 -6l40 5" stroke="#aabccc" stroke-width="2" fill="none"/>':'<ellipse cx="-30" cy="-42" rx="30" ry="4" fill="#7ab0d8" opacity=".5"/>'}</g>`,
 board:`<g transform="translate(1470 640)"><rect x="-6" y="0" width="12" height="160" fill="#2a2018"/><rect x="-64" y="-70" width="128" height="80" rx="4" fill="#5a4a32"/>${[0,1,2,3].map(i=>`<path d="M-50 ${-54+i*16}h${80+(i%2)*16}" stroke="#2a2018" stroke-width="3"/>`).join('')}</g>`,
 arrows:s=>{const n=s.b_inBale||0,m=s.b_inGrass||0;let o='';for(let i=0;i<n;i++)o+=`<path d="M${560+((i*37)%60)-30} ${600+((i*23)%40)-20}l${-40+i*6} ${-16+i*3}" stroke="#d8c8a0" stroke-width="3"/>`;
   for(let i=0;i<m;i++)o+=`<path d="M${700+i*90} ${780+(i%2)*20}l-40 -14" stroke="#c8b890" stroke-width="3" opacity=".7"/>`;return o},
 stag:(x,y,k,op)=>A.stag(x,y,k,op),
 masks:s=>[['b_curved',176],['b_skinner',248],['b_cleaver',424]].map(([id,x])=>s['out_'+id]?`<rect x="${x-34}" y="236" width="68" height="132" fill="#1c232e" opacity=".92"/>`:'').join(''),
 shutters:s=>s.b_screen?`<rect x="985" y="160" width="450" height="360" fill="#9ab8d8" opacity=".12"/><g class="mote">${''}</g>`:'',
 hung:s=>s.b_stagHung?`<g transform="translate(600 420)"><path d="M-40 -60C-60 40 -40 220 0 260C40 220 60 40 40 -60Z" fill="#8a5a4a" opacity=".85"/><path d="M-40 -60L-60 -80M40 -60L60 -80" stroke="#6a4a3a" stroke-width="10"/></g>`:'',
 wire:`<g transform="translate(1450 420)"><circle cx="0" cy="0" r="26" fill="none" stroke="#8a8a92" stroke-width="4"/><circle cx="4" cy="2" r="20" fill="none" stroke="#7a7a82" stroke-width="3"/><path d="M0 -36v10" stroke="#2a1c10" stroke-width="5"/></g>`,
 dishFull:s=>s.b_dishFull?`<ellipse cx="560" cy="826" rx="34" ry="7" fill="#7ab0d8" opacity=".75"/>`:'',
 coopDoor:s=>s.b_coopShut?`<rect x="290" y="512" width="84" height="140" fill="#3a2418"/><path d="M296 520h72M296 580h72M296 640h72" stroke="#2a180e" stroke-width="5"/><rect x="${s.b_latchFixed?352:350}" y="574" width="16" height="10" fill="${s.b_latchFixed?'#9a9aa2':'#6a5a4a'}"/>`:'',
 snare:s=>s.b_snare?`<g transform="translate(1180 720)"><ellipse cx="0" cy="4" rx="24" ry="16" fill="none" stroke="#9a9aa2" stroke-width="2.6"/><path d="M24 4L60 -40" stroke="#9a9aa2" stroke-width="2.6"/></g>`:'',
 pine:s=>`<g transform="translate(560 0)"><path d="M-160 0C-120 120 -60 220 40 300" stroke="#2a2018" stroke-width="16" fill="none" stroke-linecap="round"/>${[...Array(9)].map((_,i)=>{const x=-150+i*22,y=40+i*30;return `<path d="M${x} ${y}l-40 20M${x} ${y}l30 30M${x} ${y}l-10 40" stroke="#1e2a22" stroke-width="5" stroke-linecap="round"/>`}).join('')}${s.b_coneTaken?'':`<g transform="translate(36 330)"><ellipse cx="0" cy="0" rx="17" ry="28" fill="#5a3e22"/>${[...Array(6)].map((_,i)=>`<path d="M-16 ${-22+i*9}Q0 ${-14+i*9} 16 ${-22+i*9}" stroke="#2a1a0e" stroke-width="2.4" fill="none"/>`).join('')}</g>`}</g>`,
 scraped:s=>s.b_scraped?`<ellipse cx="780" cy="480" rx="150" ry="180" fill="#f4e8d0" opacity="${s.b_hideDone=='raw'?.45:.25}"/>`:'',
 manger:s=>`<g transform="translate(1000 720)"><path d="M-70 -30H70L56 20H-56Z" fill="#4a3420"/>${s.b_mangerFull?`<g stroke="#d8b860" stroke-width="3">${[...Array(10)].map((_,i)=>`<path d="M${-60+i*12} -26l10 -18"/>`).join('')}</g>`:''}</g>`
};

/* ================= the milking: grain, a warm cloth, then hands; calm, or asking ================= */
const MILKHAND=[
 {if:s=>!!s.b_pailFull,say:"The udder is soft and slack. She has given what she had."},
 {if:s=>!s.b_grainOn,say:s=>[q('milktry',0),q('milktry',1)],set:['b_spilt','b_hoofToday'],trace:'hoof',grasp:true,act:'animals_bramtry'},
 {if:s=>!!s.b_spilt,say:"The pail lies on its side in the straw. {note:set it right first}"},
 {if:s=>!s.b_clean&&(s.b_milkDays||0)>=1,say:s=>["I wash her first with the warm cloth from the nail, slowly, without thinking about it.","Then my hands, closing from the top down.","{note:squeeze, don't pull. with the glow}"],set:'b_clean',fx:s=>{delete s.b_milkAgain;milkOn(s)},inc:'b_milkTries'},
 {if:s=>!s.b_clean,say:"I reach under her. The udder is hot and gritty with straw, and she shifts her weight away from my hand. {note:clean, and warm}"},
 {if:s=>!!s.b_flat&&!s.b_soft&&!!s.b_bump,say:["I bump her udder with the back of my hand, twice, short and firm, the way the buckling did.","She shifts her weight and sighs. Under my palm it goes from hard to heavy and warm."],set:'b_soft',fx:s=>{delete s.b_flat}},
 {if:s=>!!s.b_flat&&!s.b_soft,say:"Her ear is still flat. My hands are still loud."},
 {say:s=>[s.b_milkTries?"Again. My shoulder against her flank, my hand closing from the top down.":qs('milkfeel',1,2)+" Then my hand, closing around the teat from the top down.","{note:squeeze, don't pull. with the glow}"],
  fx:s=>{delete s.b_milkAgain;milkOn(s)},inc:'b_milkTries'}
];
function milkOn(s){s.b_good=0;BL.rhythm({at:[693,700],per:5.5,idle:10,beat:milkBeat,stop:milkStop})}
/* an idle stop: once, she shifts and the hands start again, slower; after that the hands rest */
function milkStop(s,why){if(why!='idle'||s.b_pailFull)return;
 if(!s.b_milkAgain){s.b_milkAgain=1;BL.write(["She shifts. I start again, slower.","{note:squeeze, don't pull. with the glow}"],{kind:'notice'});setTimeout(()=>{if(!BL.rhythmOn&&!BL.S.b_pailFull&&BL.S.place=='b_barn')milkOn(BL.S)},BL.instant?0:900);return}
 BL.write(["My hands go still on her. She goes back to her grain."],{kind:'notice'})}
function milkBeat(s,b){
 if(b.fast&&s.warmToday&&!s.b_warmForgive){s.b_warmForgive=1;BL.write(["{fast}I pull.{/fast} The stream stops. Her ear twitches, and stays up. My hands are still warm from the fire."]);return}
 if(b.fast){s.b_flat=1;delete s.b_soft;s.b_flatAt=Date.now();s.grip.grasp=Math.min(3,(s.grip.grasp||0)+1);
  BL.write(["{fast}I pull.{/fast} The stream stops. Her ear goes flat."]);BL.paint();return 'end'}
 if(!b.good){if(b.n%2)BL.write(["I lose the rhythm of it, and find it again."],{kind:'notice'});return}
 s.b_good=(s.b_good||0)+1;
 if(s.b_good==1){BL.write([s1('milkgood',0,1)]);return}
 if(s.b_good==2){BL.write(["The second rings against the pail. Then a rhythm, and the sound changes as it fills, from ringing to a soft hiss in foam."]);return}
 BL.doAct({...FILLED,say:[q('milkgood',1)]});return 'end'}
const FILLED={set:['b_pailFull','b_milked','b_milkedToday'],skilled:'b_milk',trace:'milk',hint:true,act:'animals_bump',
 essentials:"Squeeze, don't pull, until the udder is soft. Strain into clean glass and chill it right away: fresh 7-10 days.",
 fx:s=>{if(!s.b_hoofToday&&sea(s)=='summer')s.b_cleanMilks=(s.b_cleanMilks||0)+1;s.b_milkDays=(s.b_milkDays||0)+1}};
const ASKJ=[
 {if:s=>!!s.b_pailFull,say:"I ask her anyway, quietly. She goes on chewing. Her ear turns toward me, and back."},
 {if:s=>!!s.b_flat&&!!s.b_soft&&!!s.b_grainOn&&!!s.b_clean,say:s=>[q('milkask',0),q('milkask',1),...(s.b_askPage?[]:[q('milkask',2),q('milkask',3)]),"Then my hands, and this time the milk comes down to meet them."],
  set:['b_askPage'],letgo:'goat',...FILLED,fx:s=>{FILLED.fx(s);delete s.b_flat}},
 {if:s=>!s.b_askPage,say:s=>[q('milkask',0),q('milkask',1),q('milkask',2),q('milkask',3)],set:'b_askPage',letgo:'goat'},
 {say:"I ask her, out loud, quietly. Her ear turns toward me. She goes on chewing."}];

/* the jar: strained straight from the pail (a jar off the shelf on the way) */
const POUR={if:s=>!!s.b_pailFull,unset:'b_pailFull',set:'b_jarred',hint:true,
 say:s=>has('b_milk')?"I strain it into the jar with the rest. The jar is full to the neck now.":["I take a clean jar off the shelf and strain the milk into it through the cheesecloth.",q('milkcool',0)],
 fx:s=>{if(has('b_milk'))return;if(has('b_jar')){BL.drop('b_jar')}if(BL.give('b_milk')){const m=s.items.b_milk;if(m){m.st='fresh';delete m.chilled}}}};
/* grain straight into her tray */
const TIP={if:s=>!s.b_grainOn&&!s.b_pailFull&&!has('b_grain'),set:'b_grainOn',hint:true,sfx:['soft_1',{v:.1}],
 say:"I lift the lid, fill the scoop and tip it into her tray. She steps up to it at once, and her whole body changes: still, busy, content."};
/* mark 1 on the barn beam shows from the kidding night (or chapter three) */
const markOn=s=>!!s.b_kids||chap(s)>=3;
function kidMark(s){if(s.b_kidMark)return;s.b_kidMark=1;
 /* seen is found: the mark counts in the book now, and the hand notes it is one piece of something */
 s.marks=s.marks||[];const fresh=!s.marks.includes(1);if(fresh)s.marks.push(1);
 setTimeout(()=>{try{BL.write(["Going back out past the lantern I look up. On the beam over the door, scratched small, a little cairn. It was there all along."].concat(fresh?[s.marks.includes(0)?'{note:the little cairn again. a piece of something}':'{note:a little cairn. a piece of something}']:[]),{kind:'notice'})}catch(e){}},BL.instant?0:2600)}

/* ================= the range: a draw, a release, and the arrow that waits for you to quit ================= */
const SHOOT=[
 {if:s=>st('b_bow')!='strung',say:"The string hangs loose from one tip. {note:string it: turn it over in my hands}"},
 {if:s=>(s.b_quiver==null?6:s.b_quiver)<=0,say:"The quiver is empty. Every arrow I had is in the straw, or in the grass short of it.",hint:true},
 {say:s=>[s.b_shots?"I nock another and draw.":"I stand in the worn place, nock an arrow, and draw. The bow is heavier at full draw than it looked on its peg.","{note:let go with the glow}"],
  fx:s=>{s.b_drawing=1;BL.paint();BL.rhythm({at:[560,600],per:5.5,idle:9,beat:shootBeat,stop:(s,why)=>{s.b_drawing=0;BL.write(["My arms give out. I let the string down slowly, the arrow still on it."],{kind:'notice'});BL.paint()}})}}
];
function shootBeat(s,b){
 s.b_drawing=0;s.b_quiver=(s.b_quiver==null?6:s.b_quiver)-1;s.b_shots=(s.b_shots||0)+1;
 const t=Date.now(),quick=s.b_lastShot&&t-s.b_lastShot<4000&&!BL.instant;s.b_lastShot=t;
 if(b.fast||quick){s.b_inGrass=Math.min(4,(s.b_inGrass||0)+1);s.grip.grasp=Math.min(3,(s.grip.grasp||0)+1);BL.write([q('shootfast',0),q('shootfast',1)]);BL.paint();return 'end'}
 if(!b.good){s.b_inGrass=Math.min(4,(s.b_inGrass||0)+1);BL.write([q('shoot1',0)]);BL.paint();return 'end'}
 s.b_inBale=(s.b_inBale||0)+1;
 if(!s.b_bowRested){BL.write(s.b_near?["Into the straw again, outside the rings. My arms are starting to shake."]:[q('shootslow',0),q('shootslow',1)]);s.b_near=1;BL.paint();return 'end'}
 s.b_hits=(s.b_hits||0)+1;
 if(s.b_hits==1){BL.doAct({say:["I let the breath go out of me before I draw.","~~Got it.~~ It lands in the middle ring, and stays there, humming.",q('shootslow',2)],set:['b_landed','b_stagR'],skilled:'b_bow',hint:true,
   essentials:"Breath, stance, draw, anchor, focus: the release comes from all of it. A miss is information."});return 'end'}
 if(s.b_hits==3){BL.doAct({say:[q('practice',1)],essentials:"20-30 arrows a day at varying distances builds the form.",letgo:'practice'});return 'end'}
 BL.write(["Into the rings. I don't think about it. Something quieter does."]);BL.paint();return 'end'}

/* ================= the stag: one roaming thing, four places, its own stricter grip ================= */
const stagHere=(s,p)=>{if(s.stag=='taken'||s.b_released||s.b_stagGone==s.day)return false;
 if(p=='b_ridge')return true;if(p=='b_range')return !!s.b_stagR;if(p=='b_north')return !!s.b_sideFound;if(p=='c_pond')return (s.b_met||0)>=2&&late(s);return false};
const STAGAT={b_range:[1130,520,110,110],b_north:[1280,540,100,90],b_ridge:[1200,620,120,110],c_pond:[1120,520,110,100]};
const metOnce=s=>{const k=s.day+':'+s.place;s.b_metK=s.b_metK||[];if(!s.b_metK.includes(k)){s.b_metK.push(k);s.b_met=(s.b_met||0)+1}};
const goneToday=s=>{s.b_stagGone=s.day};
const STAGV={
 listen:{say:[{slip:"Its breath, long and slow. The grass bows when it breathes out and stands when it breathes in."}],sfx:'breath'},
 ask:{say:[q('animals_ask',0),q('animals_ask',1)]},
 stay:[
  {if:s=>s.place=='b_ridge',say:[q('animals_stay',0),q('animals_stay',1),q('animals_stay',2)],letgo:'stagstay',act:'animals_stay',fx:goneToday},
  {if:s=>s.place=='b_range',say:[hotT('range','sec_still'),q('stagstay',1)],letgo:'stagstay',fx:goneToday},
  {if:s=>s.place=='b_north',say:[hotT('arc_north','sec_still'),"Then it turns, unhurried, and the mist takes it back."],letgo:'stagstay',fx:goneToday},
  {say:["I stay on the bank. It drinks, and lifts its head, and the drops from its muzzle ring the water.","Each ring goes out across the pond and reaches my side."],letgo:'stagstay'}],
 soften:{say:s=>[s.place=='b_ridge'?q('animals_soft',0):"I let my eyes go soft. I stop looking at the stag and let the whole field in at once: the grass, the dark, the animal in it.",q('animals_soft',1),q('animals_soft',2)],letgo:'stagsoft',act:'animals_soft'},
 release:{say:s=>{const L=[q('animals_release',0),"It walks off into the trees, unhurried, and stops once at the edge to look back at me, the way a person would. Then it's gone."];
   if(!s.b_th7){s.b_th7=1;L.push("Where it stood, a scrap of paper, weighted down with a stone.",q('animals_release',2))}return L},
  letgo:'stagrelease',act:'animals_release',fx:s=>{if(chap(s)>=4)s.b_released=1;else goneToday(s)}}
};
const STAGBOW=[
 {if:s=>chap(s)>=4,say:[{slip:"You unstring the bow and lay it in the grass at your feet, and stand there with both hands empty. The stag looks at you now. Only you."}],
  state:{item:'b_bow',to:'unstrung'},letgo:'bow',set:'b_bowDown',fx:s=>{const P=STAGAT[s.place]||[800,700];BL.setDown('b_bow',s.place,P[0]-260,Math.min(820,P[1]+180));delete s.bow}},
 {if:s=>!s.butch,say:s=>[s.place=='b_range'?"I reach for the pale stag. It goes through the backstop like fog, and leaves no trail.":"I raise the bow toward the pale stag. It goes through the mist like fog, and leaves no trail."],fx:goneToday},
 {if:s=>st('b_bow')!='strung',say:"The string hangs loose. My hands don't move to string it. Not here."},
 {say:[q('stagdraw',0),q('stagdraw',1),q('stagdraw',2)],pen:'shake',page:'b_stagdraw',act:'animals_draw'}
];
const STAGTHING={
 label:'Something pale',mat:'alive',world:'b_breath',
 roam:{places:['b_range','b_north','b_ridge','c_pond'],when:(s,p)=>stagHere(s,p)},
 draw:s=>{const d=stagAt[s.place];if(!d)return '';let o=A.stag(d[0],d[1],d[2],.95);if(s.place=='c_pond')o+=`<g transform="translate(0 1148) scale(1 -1)" opacity=".22">${A.stag(d[0],d[1],d[2],1)}</g>`;return o},
 onLook:{fx:metOnce},
 look:s=>{const m=s.b_met||0;if(m>=7)return ["It is there. It is breathing."];
  if(s.place=='b_range')return m<1?[q('rangestag',0)]:[hotT('range','stag')];
  if(s.place=='b_ridge')return [q('animals_ridge',1)];
  if(s.place=='b_north')return [hotT('arc_north','stag')];
  return ["The pale stag drinks at the far edge, and the pond holds a second one, upside down."]},
 nudge:s=>s.butch?null:["{note:it is not that kind of meeting. not yet}"],
 use:{b_bow:STAGBOW,'*':{say:"I hold it out. The stag looks at it, and then at me, and then past me."}},
 accepts:[]
};
/* its petals by meetings: early listen, ask, stay; then stay, soften; at last stay, soften, release. Never a taking verb. */
const stagVerbs=s=>{const m=s.b_met||0;const L=m<2?['listen','ask','stay']:m<4?['stay','soften','listen','ask']:['stay','soften','release','listen'];
 const o={};L.forEach(v=>o[v]=STAGV[v]);return o};

/* ================= the butchery, learned in the empty air ================= */
const BXDONE=s=>(s.b_bx||0)>=4&&s.b_screen&&!s.butch;
const FINISH={say:[q('animals_cool',0),q('animals_cool',2)],essentials:"Age a goat at 34-38°F for 5-10 days. The first time, work with an experienced hand.",
 set:['butch','b_bxDone'],skilled:'b_butch',hint:true,act:'animals_cool',fx:s=>{s.b_bx=5}};
const OPENCUT={say:[q('animals_open',0),q('animals_open',1)],fx:s=>{s.b_bx=2},hint:true,act:'animals_open'};
const AIR={
 b_curved:[
  {if:s=>!s.b_bx,say:"In my mind it still lies on the floor. Lying down, it can't bleed out, and the gut is under it. {note:hang it first}"},
  {if:s=>s.b_bx>=2,say:"Opened already, in the air, carefully. The knife goes back on its rail."},
  {if:s=>!s.b_consent,say:"I lift the small curved knife, edge up, two fingers ahead of it.",page:'b_bxcut'},
  OPENCUT],
 b_skinner:[
  {if:s=>!s.b_bx,say:"The hide would drag in the grit. {note:clear of the ground first}"},
  {if:s=>s.b_bx==1,say:"Not yet. It has to be opened first, without cutting the gut, so the warmth can leave it from inside."},
  {if:s=>s.b_bx>=3,say:"The hide is off, in my mind, folded on the table."},
  {say:[q('animals_skin',0),q('animals_skin',2)],essentials:"Hides rot: you have hours to a day to start, or freeze it.",fx:s=>{s.b_bx=3},hint:true,act:'animals_skin'}],
 b_cleaver:[
  {if:s=>(s.b_bx||0)<3,say:"The cleaver would drive hair and grit into the meat. {note:the hide comes first}"},
  {if:s=>s.b_bx>=4,say:"Broken down, at the joints. Nothing left to open."},
  {if:s=>!!s.b_screen,say:[q('animals_break',0),q('animals_break',1)],fx:s=>{s.b_bx=4;setTimeout(()=>{if(BXDONE(BL.S))BL.doAct(FINISH)},BL.instant?0:2400)},hint:true,act:'animals_break'},
  {say:[q('animals_break',0),q('animals_break',1),"{note:and then the cold}"],fx:s=>{s.b_bx=4},hint:true,act:'animals_break'}]
};

/* ================= the guide (PLUGIN.md; POLISH C1, C2) =================
   The first loop at the barn: grain into the tray, the cloth from its nail, warmed in the bucket, her udder washed,
   asked, milked, the milk into a clean jar; then the eggs in the hen house. Hints observe first; hint2 names the act.
   Only on b_ places; when the loop is done it sets s.b_loop1 (A's hub tour reads it, C3). */
const B_LOOP=s=>!!s.b_jarred&&!!s.b_eggsDay;
const AWAY={b_barn:["The lantern in the barn. She is waiting.","Go back to the barn."],b_coop:["Hens mutter past the pens.","Go to the hen house."]};
const AT=(t,step)=>{const p=t.split('.')[0];if(BL.S&&BL.S.place==p)return {t,...step};const w=AWAY[p]||[step.hint,step.hint2];return {to:p,hint:w[0],hint2:w[1]}};
/* the milking (MYSTERY.md 3.18): the first time six steps (grain, the cloth, stay, ask, milk, the jar); after that
   three (grain, milk, the jar), the washing done by hands that know it. From chapter four the taking verbs have gone
   quiet, so the same work answers open, stay and release. */
const late4=s=>chap(s)>=4;
function milkStep(s){
 if(s.b_milkedToday&&!s.b_pailFull)return null;
 const first=!(s.b_milkDays||0);
 if(s.b_spilt)return AT('b_barn.pail',{v:'take',hint:'The pail is on its side in the straw.',hint2:'Set the pail upright.'});
 if(!s.b_grainOn&&!s.b_pailFull){
  if(has('b_grain'))return AT('b_barn.tray',{item:'b_grain',hint:'She watches the empty tray more than you.',hint2:'Tip the grain into her tray.'});
  return AT('b_barn.bin',{v:late4(s)?'open':'take',hint:'Her ear keeps going to the empty tray. She wants grain first.',hint2:'Scoop grain into her tray.'})}
 if(first&&!s.b_clean&&!s.b_pailFull){
  if(has('b_cloth'))return st('b_cloth')!='warm'?AT('b_barn.bucket',{item:'b_cloth',hint:'A bucket of warm water, steaming.',hint2:'Dip the cloth in the warm water.'})
   :AT('b_barn.udder',{item:'b_cloth',hint:'Her udder is full, and gritty with straw.',hint2:'Wash her with the warm cloth.'});
  return AT('b_barn.cloth',{v:'take',hint:'Her udder is gritty with straw. A cloth hangs by the door, by the warm bucket.',hint2:'Take the cloth and wash her.'})}
 if(!s.b_pailFull){
  if(s.b_flat&&!s.b_soft)return AT('b_barn.juniper',{v:'stay',hint:'Her ear is flat to her head. My hands were loud.',hint2:'Stay still beside her.'});
  if(first&&!s.b_settled&&!s.b_askPage&&(!BL.grip||BL.grip('stay')!='hidden'))return AT('b_barn.juniper',{v:'stay',hint:'She keeps one ear on my hands. She doesn\'t know me yet.',hint2:'Stay beside her a moment.'});
  if(first&&!s.b_askPage)return AT('b_barn.juniper',{v:'ask',hint:'She stands for me now, head in the grain.',hint2:'Ask her.'});
  return AT('b_barn.udder',{v:late4(s)?'stay':'make',hint:'Her udder is full and warm.',hint2:'Milk her. Squeeze slowly, with the glow.'})}
 return AT('b_barn.pail',{v:late4(s)?'release':'take',hint:'The pail is full and warm. Milk wants clean glass.',hint2:'Strain it into a jar.'})}
const eggStep=s=>s.b_eggsDay===s.day?null:AT('b_coop.nests',{v:late4(s)?'open':'take',hint:'Warm straw in the nest boxes. The hens hide them.',hint2:'Look in the nest boxes.'});
function coopStep(s){if(s.b_coopShut)return null;
 /* in the hen house for the wire: take it here, not back out to the door first */
 if(s.place=='b_coop'&&rd('b_packed')&&!s.b_latchFixed&&!has('b_wire')&&!s.b_wireTaken)return {t:'b_coop.wire',v:'take',hint:'A coil of wire on the wall. Enough for one thing.',hint2:'Take the wire.'};
 if(s.place!='b_coopyard')return {to:'b_coopyard',hint:'Dusk. The coop door stands open.',hint2:'Go out to the coop door.'};
 if(!rd('b_packed'))return {t:'b_coopyard.gap',v:'read',hint:'The ground under the wire is worn smooth.',hint2:'Look at the gap under the wire.'};
 if(!s.b_latchFixed){if(has('b_wire'))return {t:'b_coopyard.door',item:'b_wire',hint:'A bent latch holds nothing.',hint2:'Bind the latch with the wire.'};
  if(!s.b_wireTaken)return {to:'b_coop',hint:'A coil of wire hangs in the hen house.',hint2:'Go in for the wire.'}}
 return {t:'b_coopyard.door',v:onFan('b_coopyard.door',late4(s)?['release','make']:['make','release'],late4(s)?'release':'make'),hint:'Something comes through the gap every night.',hint2:'Shut the coop door.'}}
/* the word to ring is one the fan shows now (the hands learn and forget words over the year) */
const onFan=(id,L,d)=>{try{const P=BL.petals(id);return L.find(v=>P.includes(v))||d}catch(e){return d}};
function hawkStep(s){if(s.b_hensIn)return null;
 if(!rd('b_hawk'))return {t:'b_coopyard.shape',v:'read',hint:'The hens have all gone still at once.',hint2:'Watch the hens.'};
 return {t:'b_coopyard.hens',v:late4(s)?'stay':onFan('b_coopyard.hens',['make','take'],'make'),hint:'A shape turning over the field.',hint2:'Get the hens in.'}}
function kidStep(s){if(s.b_kids)return null;
 if(s.place!='b_pen')return {to:'b_pen',hint:'From the pens, a low sound I haven\'t heard her make.',hint2:'Go to the pens.'};
 if(!kidArt(s))return null;
 if(!rd('b_paw'))return {t:'b_pen.kj',v:'read',hint:'She paws the straw, and lies down, and gets up.',hint2:'Watch her.'};
 return {t:'b_pen.kj',v:'stay',hint:'She doesn\'t need my hands. She needs me still.',hint2:'Stay with her.'}}
function hardStep(s){if(s.b_buck)return null;
 if(!rd('b_hay'))return s.place=='b_loft'?{t:'b_loft.bales',v:'read',hint:'The bales, and the winter.',hint2:'Count the bales.'}:{to:'b_loft',hint:'The loft. The hay has to last the winter.',hint2:'Climb to the hay loft.'};
 return s.place=='b_pasture'?{t:'b_pasture.buck',v:'stay',hint:'Hay for four. Five in the pens.',hint2:'Go to the buckling.'}:{to:'b_pasture',hint:'Hay for four. Five in the pens.',hint2:'Go out to the pasture.'}}
const iceStep=s=>s.b_iceBroken?null:AT('b_barn.trough',{v:'open',hint:'The trough is a stone of ice. They stand and look at it.',hint2:'Break the ice.'});
function stagStep(s){if(s.place!='b_north'&&s.place!='b_trail')return {to:'b_north',hint:'At dusk, the north field.',hint2:'Go up to the north field.'};
 if(s.place=='b_trail')return rd('b_rub')?{to:'b_north',hint:'He passes this way.',hint2:'Back down to the field.'}:{t:'b_trail.rub',v:'read',hint:'Shredded bark at knee height.',hint2:'Look at the bark.'};
 if(!rd('b_drift'))return {t:'b_north.mist',v:'read',hint:'The mist lies low over the field, moving.',hint2:'Watch which way the mist goes.'};
 if(!windRight(s))return null;
 if(!s.b_sideFound)return {t:'b_north.beside',hint:'Something pale, when I am not looking at it.',hint2:'Look beside it, not at it.'};
 return null}
/* goals (MYSTERY.md 2, 5.1): read by T1's engine; also used here for steps and reasons */
const BGOALS=[
 {id:'b_g_milk',kind:'need',w:3,busy:1,at:'b_barn',sign:'b_ear',if:s=>((s.been||[]).includes('b_barn')||!!s.a_firstFire)&&(!s.b_milkedToday||!!s.b_pailFull),done:s=>!!s.b_milkedToday&&!s.b_pailFull,
  need:s=>(s.been||[]).includes('b_barn')?'milk her':'find who is calling in the barn',why:s=>!(s.been||[]).includes('b_barn')?'a goat, by the sound. someone left her, and she is full':s.b_pailFull?'the milk is warm. it will not stay sweet like this':'she is calling. her udder is tight and hot',dawn:'The goats want slow hands.',step:milkStep,
  answer:["She lets the last of it go and lifts her head out of the grain, lighter."]},
 {id:'b_g_eggs',kind:'need',w:2,at:'b_coop',if:s=>(s.been||[]).includes('b_coop')||!!s.b_jarred,done:s=>s.b_eggsDay===s.day,need:'find the eggs',why:'supper. the hens hide them',step:eggStep},
 {id:'b_g_hawk',kind:'need',w:9,at:'b_coopyard',sign:'b_hawk',if:s=>s.place=='b_coopyard'&&!s.b_hensIn&&(s.been||[]).includes('b_coopyard'),done:s=>!!s.b_hensIn,need:'get the hens in',why:'the hens freeze and look up',step:hawkStep},
 {id:'b_g_coop',kind:'need',w:4,at:'b_coopyard',sign:'b_packed',byDark:1,if:s=>late(s)&&(s.been||[]).includes('b_coop'),done:s=>!!s.b_coopShut,need:'shut the coop',why:'the gap under the wire is worn smooth',step:coopStep},
 {id:'b_g_kids',kind:'need',w:4,at:'b_pen',sign:'b_paw',if:s=>chap(s)>=2&&sea(s)=='spring'&&!s.b_kids,done:s=>!!s.b_kids,need:s=>(s.been||[]).includes('b_pen')?'sit with Juniper':'find who is calling in the barn',why:s=>(s.been||[]).includes('b_pen')?'she paws the straw and lies down, and gets up':'a low sound from the barn, over and over. not hunger',step:kidStep},
 {id:'b_g_clean',kind:'need',w:2,at:'b_barn',if:s=>sea(s)=='summer'&&chap(s)>=2&&(s.b_cleanMilks||0)<2&&(!s.b_milkedToday||!!s.b_pailFull),done:s=>(s.b_cleanMilks||0)>=2,need:'milk clean',why:'the milk sours by noon. something is in it',step:milkStep},
 {id:'b_g_hard',kind:'need',w:2,at:'b_loft',sign:'b_hay',if:s=>sea(s)=='fall'&&chap(s)>=4&&!s.b_buck,done:s=>!!s.b_buck,need:"do the barn's hard work",why:'hay for four, not five',step:hardStep},
 {id:'b_g_ice',kind:'need',w:3,at:'b_barn',if:s=>winter(s)&&!s.b_iceBroken,done:s=>!!s.b_iceBroken,need:'open the water for them',why:'the trough is a stone of ice',step:iceStep},
 {id:'b_g_stag',kind:'clue',w:1,at:'b_north',sign:'b_rub',if:s=>!!s.butch&&s.stag!='taken'&&!s.b_released&&late(s),done:s=>s.stag=='taken'||!!s.b_released||s.b_stagGone===s.day,need:'go up to the north field at dusk',why:'his path is rubbed raw, knee high',step:stagStep}];
const BGMAP=Object.fromEntries(BGOALS.map(g=>[g.id,g]));
const bnw=(id,st)=>{const g=BGMAP[id],s=BL.S||{};if(!st||!g)return st;if(st.need==null)st.need=typeof g.need=='function'?g.need(s):g.need;if(st.why==null)st.why=typeof g.why=='function'?g.why(s):g.why;st.goal=id;return st};
function guide(s,o){
 if(o&&o.page)return null;
 if(!String(s.place||'').startsWith('b_'))return null;
 if(s.b_loop1||B_LOOP(s)){s.b_loop1=1;
  const g=BGOALS.filter(g=>(!g.if||g.if(s))&&!g.done(s)).sort((a,b)=>(b.w||1)-(a.w||1))[0];
  if(!g)return null;const st=g.step(s);return st?bnw(g.id,{...st,prio:'low'}):null}
 if(!s.b_jarred){const st=milkStep(s);if(st)return bnw('b_g_milk',st)}
 if(!s.b_jarred){
  if(s.b_spilt)return AT('b_barn.pail',{v:'take',hint:'The pail is on its side in the straw.',hint2:'Set the pail upright.'});
  if(!s.b_grainOn&&!s.b_pailFull){
   if(has('b_grain'))return AT('b_barn.tray',{item:'b_grain',hint:'She watches the empty tray more than you.',hint2:'Tip the grain into her tray.'});
   return AT('b_barn.bin',{v:'take',hint:'A grain bin, a tin scoop on its side.',hint2:'Take a scoop of grain.'})}
  if(!s.b_clean&&!s.b_pailFull){
   if(!has('b_cloth'))return s.b_clothTaken?null:AT('b_barn.cloth',{v:'take',hint:'A clean cloth hangs on a nail by the door.',hint2:'Take the cloth.'});
   if(st('b_cloth')!='warm')return AT('b_barn.bucket',{item:'b_cloth',hint:'A bucket of warm water, steaming.',hint2:'Dip the cloth in the warm water.'});
   return AT('b_barn.udder',{item:'b_cloth',hint:'Her udder is full, and gritty with straw.',hint2:'Wash her with the warm cloth.'})}
  if(!s.b_pailFull){
   if(s.b_flat&&!s.b_soft)return AT('b_barn.juniper',{v:'stay',hint:'Her ear is flat to her head.',hint2:'Stay still beside her.'});
   if(!s.b_askPage)return AT('b_barn.juniper',{v:'ask',hint:'She stands for you now, head in the grain.',hint2:'Ask her.'});
   return AT('b_barn.udder',{v:'make',hint:'Her udder is full and warm.',hint2:'Milk her. Squeeze slowly, with the glow.'})}
  if(!has('b_jar')&&!has('b_milk'))return AT('b_barn.shelf',{v:'take',hint:'The pail is full and warm. Clean jars on the shelf.',hint2:'Take a clean jar.'});
  return AT('b_barn.pail',{item:has('b_jar')?'b_jar':'b_milk',hint:'Milk wants clean glass.',hint2:'Pour the milk into the jar.'})}
 if(!s.b_eggsDay)return bnw('b_g_eggs',AT('b_coop.nests',{v:'take',hint:'Warm straw in the nest boxes. The hens hide them.',hint2:'Look in the nest boxes.'}));
 return null}

/* ================= the region ================= */
/* the milk world (T2-21): butterfat drifting, matte, slow, a few at a time; still under reduced motion */
const MILK_LIVE0=HS.LIVE.mmilk;
const MILK_DRIFT=()=>{let o='';const dur=(d,off)=>`--d:${d}s;animation-delay:-${(((Date.now()/1000)+off)%d).toFixed(2)}s`;
 for(let i=0;i<8;i++){const x=180+rn(i+200)*1240,y=170+rn(i+210)*300,r=5+rn(i+220)*11,d=18+rn(i+230)*12;
  o+=`<circle class="bmf" style="${dur(d,i*4.1)};--dx:${(rn(i+240)*120-30).toFixed(0)}px" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#f1e7d2" opacity="0"/>`}
 return `<style>@media (prefers-reduced-motion:no-preference){.bmf{animation:bmF var(--d) ease-in-out infinite}}@media (prefers-reduced-motion:reduce){.bmf{opacity:.35}}
@keyframes bmF{0%{transform:translate(0,0) scale(.9);opacity:0}20%{opacity:.42}75%{opacity:.36}100%{transform:translate(var(--dx),-90px) scale(1.05);opacity:0}}.bmf{transform-box:fill-box;transform-origin:50% 50%}</style><g aria-hidden="true">${o}</g>`};
BL.region({
 id:'b',
 guide,
 goals:BGOALS,
 signs:SIGNS,
 glyphs:GLYPHS,
 echoes:[{id:'b_e_eggs',if:s=>!!s.b_latchFixed,wait:{nights:1},at:'b_coop',line:"Three eggs in the straw, still warm. Nobody spent the night afraid."}],
 weather:{hail:{signs:['b_bunch'],
  ready:{hens:s=>!!s.b_hensIn&&!!s.b_coopShut,hay:s=>!!s.b_loftShut},
  exposed:{hens:'the hens are out',hay:'the loft door is open'},
  after:{hens:["Hail in the night, loud on the coop roof. In the morning every hen is on the bar, ruffled and indignant, and dry.","Hail in the night. In the morning one hen is missing from the bar, and there are feathers under the hedge where she ran."],
   hay:["The loft door held. The hay still smells of summer.","The hail came in at the loft door. The near bales are wet through and steaming, and I fork the tops out to dry."]}}},
 public:['butch','bow','stag'],
 art:ART,
 live:{b_barn:HS.LIVE.barn,mmilk:(s,n)=>(MILK_LIVE0?MILK_LIVE0(s,n):'')+MILK_DRIFT(),b_range:HS.LIVE.range,b_northA:(s,n)=>HS.LIVE.arc_north?HS.LIVE.arc_north(s,n):'',b_loftA:(s,n)=>HS.LIVE.animals_loft?HS.LIVE.animals_loft(s,n):'',
  b_trailA:(s,n)=>HS.LIVE.animals_trail?HS.LIVE.animals_trail(s,n):'',b_hideA:(s,n)=>HS.LIVE.animals_hide?HS.LIVE.animals_hide(s,n):'',b_coopA:(s,n)=>HS.LIVE.animals_coop?HS.LIVE.animals_coop(s,n):''},
 outdoor:['b_range','b_northA','b_trailA','b_hideA'],
 places:{
  b_barn:{art:'b_barn',bed:'barn',where:'The barn',view:820,kind:'barn',dot:[1060,420],
   head:(s,first)=>first?'Lantern light, and the smell of hay.':null,
   colored:s=>!!s.b_milked,
   stillFirst:s=>s.b_flat&&!s.b_soft?6:null,
   enter:(s,first)=>first?[q('barn',0),q('barn',1)]:s.b_pailFull?null:["She lifts her head when I come in, and goes back to chewing."],
   onSit:[{if:s=>!!s.b_flat&&!s.b_soft,set:'b_soft',say:["I sit on the stool and let my breath go out, and out.","Her ear comes up, slowly, and turns toward me."]}],
   life:s=>[hotT('barn','sec_still')],
   away:["The barn kept its own time while I was gone. She is chewing at exactly the same pace."]},
  b_pen:{art:s=>kidArt(s)?'animals_kid':'animals_pen',where:'The pens',view:900,kind:'barn',dot:[1100,420],
   head:(s,first)=>first?'Further in, past the lantern.':null,
   enter:(s,first)=>{if(kidStart(s))return [q('animals_kidding',1)];return first?[q('animals_herd',0),q('animals_herd',1),q('animals_herd',2)]:null},
   onSit:[{if:s=>kidArt(s)&&!s.b_kids,say:[q('animals_kidsit',0),q('animals_kidsit',1),q('animals_kidsit',2),q('animals_kidsit',3)],set:'b_kids',skilled:'b_kids',letgo:'kidsit',fx:kidMark},
     {if:s=>!s.b_herdwatch&&!kidArt(s),set:'b_herdwatch',say:[q('animals_herdwatch',0),q('animals_herdwatch',1),q('animals_herdwatch',2),q('animals_herdwatch',3)]}],
   life:s=>[q('animals_one',0)],
   colored:s=>!!s.b_burrOut,
   away:["Bramble has her chin on the rail, watching the door I came back through."]},
  b_loft:{art:'b_loftA',bed:'animals_loft',where:'The hay loft',view:800,kind:'barn',dot:[1080,400],
   enter:(s,first)=>first?[q('animals_loft',0)]:null,
   onSit:[{if:s=>!s.b_haysit,set:'b_haysit',say:[q('animals_haysit',0),q('animals_haysit',1),q('animals_haysit',2)]}],
   life:s=>[hotT('animals_loft','swallow')],
   away:["The hay smells the same. Summer, folded up and dried."]},
  b_coop:{art:'b_coopA',bed:'animals_coop',where:'The hen house',view:700,kind:'barn',dot:[1140,440],
   enter:(s,first)=>{const L=[];if(first)L.push(q('animals_coop',0),q('animals_coop',1));
     if(s.b_henLostSeen!==s.b_henLost&&s.b_henLost){s.b_henLostSeen=s.b_henLost;L.push(`${['','','','Three','Four','Five'][s.b_hens]||'Fewer'} on the bar this morning. Red feathers by the door, and a trail of them out into the grass.`)}
     if(s.b_hatched&&!s.b_hatchSeen){s.b_hatchSeen=1;L.push("In the corner box, under Speckle, something peeps. Then two somethings.")}
     return L.length?L:null},
   life:s=>[q('animals_coopwatch',1),q('animals_coopwatch',2)],
   away:["The hens have rearranged themselves on the bar. It was clearly very important."]},
  b_coopyard:{art:'animals_coopyard',where:'Outside the coop',view:700,kind:'out',dot:[1160,480],
   enter:(s,first)=>{const L=[];if(first)L.push(q('animals_dusk',0),q('animals_dusk',1),q('animals_dusk',2));
     if(s.b_foxDead&&!s.b_foxDeadSeen){s.b_foxDeadSeen=1;L.push("At the gap, the wire has done what wire does. She is in it, the thin red one, and she is dead.","Near dark, three small shapes come along the fence line, stop at the gap, and go on without her.")}
     return L.length?L:null},
   life:s=>[hotT('animals_coopyard','field')],
   away:["Out here the light moved on without me. The hens didn't notice. The field did."]},
  b_range:{art:'b_range',bed:'range',where:'The range',view:820,kind:'out',dot:[1240,300],
   head:(s,first)=>first?'The north field, at its edge.':null,
   colored:s=>!!s.b_landed,
   enter:(s,first)=>first?[q('range',0)]:null,
   stillFirst:s=>s.b_landed?10:18,
   life:s=>[hotT('range','wind')],
   away:["The arrows I left in the straw have dew on them now."]},
  b_north:{art:'b_northA',bed:'arc_north',where:'The north field',view:900,kind:'out',dot:[1260,260],
   enter:(s,first)=>first?["Past the range the field goes on, grey with dew, the mist lying low over it like breath on a mirror."]:null,
   leave:s=>{delete s.b_sideFound},
   life:s=>[hotT('arc_north','mist')],
   away:["The mist has moved. The field hasn't."]},
  b_trail:{art:'b_trailA',bed:'animals_trail',where:'The north trail',view:800,kind:'out',dot:[1300,220],
   enter:(s,first)=>{const L=first?[q('animals_trail0',0),q('animals_trail0',1)]:[];
     if(has('b_bow')&&s.b_trailBow!==s.day){s.b_trailBow=s.day;L.push(q('animals_hunt0',0));if(s.butch)L.push(q('animals_hunt1',0),q('animals_hunt1',1));else L.push(q('animals_hunt2',0),{e:"Only what you'll use, only a clean shot. A deer gives 50-80 lbs of lean meat."})}
     return L.length?L:null},
   life:s=>[hotT('animals_trail','mist')],
   away:["The mist closed over the trail while I was gone, behind and in front."]},
  b_ridge:{art:'animals_ridge',where:'The high clearing',view:900,kind:'out',dot:[1340,180],
   enter:(s,first)=>first?[q('animals_ridge',0)]:null,
   life:s=>[hotT('animals_ridge','sky')],
   away:["Ridge after ridge, the same blue. Something walked the salt while I was gone."]},
  b_butch:{art:'butch',where:'The cool shed',view:760,kind:'room',temp:'cold',dot:[1000,440],
   head:(s,first)=>first?'Cold, and clean.':null,
   colored:s=>!!s.butch,
   enter:(s,first)=>first?[q('butch',0),q('butch',1),q('butchways',1)]:s.b_stagHung&&!s.b_hungSeen?(s.b_hungSeen=1,["It hangs where the cool air moves. My breath shows. So, very faintly, does the last of its warmth."]):null,
   life:s=>[q('bcircle',0)],
   away:["The cold kept working while I was gone. That is what it's for."]},
  b_hide:{art:'b_hideA',bed:'animals_hide',where:'Behind the shed',view:780,kind:'out',dot:[980,460],
   enter:(s,first)=>first?[q('animals_hide0',0),q('animals_hide0',1)]:null,
   colored:s=>!!s.b_hideDone,
   life:s=>[hotT('animals_hide','lantern')],
   away:["The hide went on drying while I was gone. It doesn't wait for anyone."]},
  b_pasture:{art:'animals_pasture',where:'The pasture',view:760,kind:'out',dot:[1300,520],
   enter:(s,first)=>first?[q('animals_spring',0),q('animals_spring',1)]:null,
   life:s=>[hotT('animals_pasture','sky')],
   away:["The kids slept through my going and my coming back."]},
  b_woods:{art:'waters_woods',where:'The woods',view:820,kind:'out',dot:[1400,300],
   enter:(s,first)=>first?[q('waters_woods0',0),q('waters_woods0',1)]:null,
   life:s=>[hotT('waters_woods','light')],
   away:["The woods went on without me, which is what woods do best."]},
  b_forage:{art:'waters_forage',where:'The slope above the seep',view:800,kind:'out',dot:[1450,340],
   enter:(s,first)=>first?["The aspen open onto a slope going green, wet at the bottom where water lies in the grass and shines."]:null,
   life:s=>[hotT('waters_forage','seep')],
   away:["The dandelions closed while I was gone. They'll open again without me."]}
 },
 worlds:{
  b_milkw:{art:'mmilk',where:'Inside the milk',dream:2,
   enter:(s,first)=>first?[q('mi0',0),q('mi0',1),q('mi0',2)]:["Back among the moons. They have risen a little."],
   things:{
    'b_milkw.fat':{at:[520,330,120,120],label:'A drop of fat',look:hT('mmilk','fat'),
     verbs:{ask:{say:[q('mil1',0),q('mil1',1)],essentials:"Goat milk's cream mostly stays suspended: that's why the book reaches for a separator."},stay:{say:[q('mib1',0),q('mib1',1)],dream:3}}},
    'b_milkw.casein':{at:[1100,520,140,120],label:'The fuzzy clusters',look:hT('mmilk','casein'),
     verbs:{ask:{say:[q('mil2',0),q('mil2',1)],essentials:"Casein clusters join into curd when acid or rennet arrives."},stay:{say:[q('mib2',0),q('mib2',1),q('mib2',2)],letgo:'milkw'}}},
    'b_milkw.bact':{at:[800,720,120,70],label:'The sleepers',look:hT('mmilk','bact'),
     verbs:{listen:{say:[q('mil3',0),q('mil3',1),{v:"Cold, or warm?"}],essentials:"Lactic bacteria eat the milk sugar and slowly turn milk into clabber."},
      soften:{say:[q('miwarm',0),q('miwarm',1),q('miwarm',2)],set:'b_milkWarm',unset:'b_milkCold'},
      ask:{say:[q('miwarm',0),q('miwarm',1),q('miwarm',2)],set:'b_milkWarm',unset:'b_milkCold'},
      stay:{say:["I let the cold in from the edge instead. The sleepers curl tighter and stay asleep.","The moons go on rising without me, which is fine. They have all season."],set:'b_milkCold',unset:'b_milkWarm'}}}
   },
   rise:['Rise toward the lantern','b_barn']},
  b_eggw:{art:'deep_vegg',where:'Inside the egg',dream:2,
   enter:(s,first)=>first?[q('animals_megg',0),q('animals_megg',1)]:["Back in the gold. It has been turning, slowly, the right way up."],
   things:{
    'b_eggw.yolk':{at:[800,450,190,190],label:'The gold',look:hT('deep_vegg','yolk'),verbs:{stay:{say:[q('deep_egb1',0),q('deep_egb1',1),q('deep_egb1',2)],dream:3,letgo:'egg'},listen:{say:[q('deep_egb2',0),q('deep_egb2',1),q('deep_egb2',2)]}}},
    'b_eggw.doors':{at:[1400,450,70,240],label:'The doors in the shell',look:hT('deep_vegg','doors'),verbs:{listen:{say:[q('deep_egl1',0),q('deep_egl1',1),q('deep_egl1',2)]},ask:{say:[q('deep_egl2',0)],essentials:"Clean, unwashed eggs: leave the bloom on."}}},
    'b_eggw.air':{at:[230,450,100,260],label:'The held breath',look:hT('deep_vegg','air'),verbs:{stay:{say:[q('deep_egone',0)]}}},
    'b_eggw.cord':{at:[1130,450,140,40],label:'The twisted cord',look:hT('deep_vegg','cord')}
   },
   rise:['Rise out through the doors','b_coop']},
  b_vgoat:{art:'animals_vgoat',where:"Through her eyes",dream:2,
   enter:(s,first)=>[q('animals_vgoat0',0),q('animals_vgoat0',1)],
   things:{
    'b_vgoat.wide':{at:[800,400,400,120],label:'The wide world',look:hT('animals_vgoat','wide')},
    'b_vgoat.belly':{at:[800,780,300,70],label:'The warm dark',look:hT('animals_vgoat','belly'),verbs:{listen:{say:[q('animals_vgoat1',0),q('animals_vgoat1',1),q('animals_vgoat1',2)]}}},
    'b_vgoat.herd':{at:[380,500,160,110],label:'The herd',look:hT('animals_vgoat','herd'),verbs:{stay:{say:[q('animals_vgoat2',0),q('animals_vgoat2',1),q('animals_vgoat2',2)],letgo:'vgoat',set:'b_vgoatKnow'}}}
   },
   rise:['Come back slowly','b_barn']},
  b_vhen:{art:'animals_vhen',where:'On the bar, at night',dream:2,
   enter:(s,first)=>[q('animals_vhen0',0),q('animals_vhen0',1),q('animals_vhen0',2)],
   things:{
    'b_vhen.suns':{at:[800,250,600,150],label:'The kept light',look:hT('animals_vhen','suns'),verbs:{stay:{say:[q('animals_vhen1',0),q('animals_vhen1',1)],letgo:'hen'}}},
    'b_vhen.egg':{at:[800,520,130,160],label:'Something forming',look:hT('animals_vhen','egg'),verbs:{listen:{say:[q('animals_vhen2',0),q('animals_vhen2',1)]}}},
    'b_vhen.ground':{at:[800,800,500,30],label:'The ground',look:hT('animals_vhen','ground'),mat:'earth'}
   },
   rise:['Open my eyes','b_coop']},
  b_vstag:{art:'animals_vstag',where:'In its bed',dream:2,
   enter:(s,first)=>[q('animals_vstag0',0),q('animals_vstag0',1),q('animals_vstag0',2)],
   things:{
    'b_vstag.crown':{at:[800,300,180,150],label:'The crown',look:hT('animals_vstag','crown'),verbs:{stay:{say:[q('animals_vstag1',0),q('animals_vstag1',1)],letgo:'crown'}}},
    'b_vstag.map':{at:[1200,600,300,150],label:'The range',look:hT('animals_vstag','map'),verbs:{listen:{say:[q('animals_vstag2',0),q('animals_vstag2',1),q('animals_vstag2',2)],dream:3}}},
    'b_vstag.house':{at:[640,712,80,50],label:'The small house',look:hT('animals_vstag','house')}
   },
   rise:['Open my eyes in the grass','b_trail']},
  b_breath:{art:'sec_mbreath',where:"In its breath",dream:2,
   enter:(s,first)=>[q('sec_sb0',0),q('sec_sb0',1),q('sec_sb0',2)],
   things:{
    'b_breath.bead':{at:[620,320,80,80],label:'A bead of water',look:hT('sec_mbreath','bead'),verbs:{ask:{say:[q('sec_sbl1',0),q('sec_sbl1',1),q('sec_sbl1',2)]}}},
    'b_breath.cold':{at:[1150,250,150,90],label:'The cold',look:hT('sec_mbreath','cold'),verbs:{stay:{say:[q('sec_sbb1',0),q('sec_sbb1',1),q('sec_sbb1',2)],dream:3,letgo:'breath'}}}
   },
   rise:['Rise out of the cold','b_north']},
  b_root:{art:'waters_mroot',where:'Under the woods',dream:2,
   enter:(s,first)=>[q('waters_mroot0',0),q('waters_mroot0',1)],
   things:{
    'b_root.thread':{at:[800,560,200,120],label:'A thread',look:hT('waters_mroot','thread'),verbs:{listen:{say:[q('waters_mroot1',0),q('waters_mroot1',1),q('waters_mroot1',2),q('waters_mroot1',3)]}}},
    'b_root.root':{at:[400,300,90,200],label:'An old root',look:hT('waters_mroot','root'),mat:'wood'},
    'b_root.seedling':{at:[1180,640,80,80],label:'A small root',look:hT('waters_mroot','seedling'),verbs:{stay:{say:[q('waters_mroot2',0),q('waters_mroot2',1),q('waters_mroot2',2)],letgo:'roots',dream:3}}}
   },
   rise:['Rise back up','b_woods']}
 },
 items:{
  b_grain:{name:'the scoop of grain',mat:'seed',icon:ic('grain'),look:"A scoop of grain from the bin. Oats and barley, cool and dusty, rattling."},
  b_cloth:{name:'the cloth',mat:'fibre',states:['dry','warm'],icon:ic('cloth'),look:(_s,st)=>st=='warm'?"The cloth, wrung out warm. It steams a little in the barn air.":"A square of clean cloth, dry and soft from washing."},
  b_jar:{name:'the clean jar',mat:'glass',icon:ic('jar'),look:"A clean glass jar, a square of cheesecloth folded over its mouth."},
  b_milk:{name:'the jar of milk',mat:'water',states:['fresh','warm1','clabber'],icon:ic('milk'),
   look:(_s,st)=>st=='warm1'?"It smells a little sharp at the lid. It's turning.":st=='clabber'?"Set like custard. It smells sharp and clean.":BL.S.items.b_milk&&BL.S.items.b_milk.chilled?"Cold through the glass. Sweet, when I lift the lid.":"Warm as a hand through the glass. It won't stay sweet like this."},
  b_clabber:{name:'the jar of clabber',mat:'water',icon:ic('clabber'),look:"Set like custard. It smells sharp and clean. Clabber: the start of butter, and of cheese."},
  b_egg:{name:'the eggs',mat:'alive',icon:ic('eggs'),look:"Warm eggs in the front of my shirt. One still damp. I carry them the way I'd carry something that might wake."},
  b_stillegg:{name:'the cold egg',mat:'alive',icon:ic('stillegg'),look:"An egg the colour of a field mouse, cold. One that was never going to hatch. She gave me this one.",
   turn:{say:[q('animals_candle',0),q('animals_candle',1)],hint:true,set:'b_candled'}},
  b_dish:{name:'the water dish',mat:'metal',states:['empty','full'],icon:ic('dish'),look:(_s,st)=>st=='full'?"The dish, full to the brim. I carry it level.":"A shallow dish, bone dry, a little chaff in the bottom."},
  b_wire:{name:'the wire',mat:'metal',states:['straight','loop'],icon:ic('wire'),
   look:(_s,st)=>st=='loop'?"The wire, twisted into a running loop.":"A length of spare wire from the coop wall. It could be bent into anything.",
   turn:[{if:s=>st('b_wire')=='straight',state:{item:'b_wire',to:'loop'},say:"I twist the end of the wire back on itself and run the other end through it. A loop that closes when it's pulled."},
     {state:{item:'b_wire',to:'straight'},say:"I untwist the loop and straighten the wire against my knee."}]},
  b_burr:{name:'the burr',mat:'seed',icon:ic('burr'),look:"The burr, the size of a knuckle, hooked all over. It was in her for a long time. It only wanted a ride somewhere."},
  b_hay:{name:'the armful of hay',mat:'fibre',icon:ic('hay'),look:"An armful of hay. Summer, dried and folded. It prickles through my sleeves."},
  b_bow:{name:'the bow',mat:'wood',states:['unstrung','strung'],icon:ic('bow'),
   look:(_s,st)=>st=='strung'?"Strung. Light, and quiet, and honest.":hotT('range','bow'),
   turn:[{if:s=>st('b_bow')!='strung',state:{item:'b_bow',to:'strung'},say:"I step through the bow, bend it against my boot, and slip the loop into the notch. My hands seem to know how."},
     {state:{item:'b_bow',to:'unstrung'},say:"I unstring it. It goes back to being a curved stick, and lighter for it."}]},
  b_curved:{name:'the small curved knife',mat:'metal',icon:ic('curved'),look:"The small curved knife. For opening, edge up, without cutting the gut."},
  b_skinner:{name:'the skinning knife',mat:'metal',icon:ic('skinner'),look:hT('butch','knives')},
  b_cleaver:{name:'the cleaver',mat:'metal',icon:ic('cleaver'),look:"The cleaver, heavy at the front. For breaking it down along the joints, where it was always meant to come apart."},
  b_scraper:{name:'the scraper',mat:'metal',icon:ic('scraper'),look:hT('animals_hide','scraper')},
  b_cone:{name:'the sealed cone',mat:'seed',icon:ic('cone'),look:"A pine cone shut tight, every scale sealed down with old pitch. Shut like a fist.",
   turn:{say:"I try to pry a scale up with my thumbnail. Shut like a fist. Whatever opens it, it isn't my hands."}},
  b_feather:{name:'the barred feather',mat:'fibre',icon:ic('feather'),look:hT('animals_coop','feather')},
  b_clock:{name:'the seed clock',mat:'seed',icon:ic('clock'),look:hT('waters_forage','clock'),
   turn:{say:[q('waters_fseed',0),q('waters_fseed',1),q('waters_fseed',2),q('waters_fseed',3)],take:'b_clock',letgo:'seeds',dream:2}}
 },
 combos:[
  {a:'b_cloth',b:'b_grain',keep:true,say:"I can't do both at once. One hand for each, and the goat watching both."}
 ],
 things:{
  /* ---------------- the barn: Juniper and the pail ---------------- */
  'b_barn.juniper':{at:[600,600,150,90],label:'The white goat',mat:'alive',snd:['animals_goat_4',{v:.06}],
   sign:s=>!s.b_grainOn&&!s.b_pailFull?'b_ear':(s.b_pailFull||s.b_milkedToday)?'b_cud':null,
   read:[{if:s=>!s.b_grainOn&&!s.b_pailFull,sign:'b_ear',say:"Every time I move, her ear goes to the empty tray, and back to me. She is listening for grain."},
    {sign:'b_cud',say:"She chews her cud, slow, her eyes half shut. Nothing in her is waiting for anything."}],
   look:s=>s.b_flat&&!s.b_soft?"Her ear is flat to her head. She stands stiff, chewing nothing.":s.b_grainOn&&!s.b_pailFull?"Her head is down in the grain. She has decided to let me stay.":hotT('barn','eye'),
   look2:s=>s.b_flat&&!s.b_soft?"Still flat. The whole of her listening to my hands.":hotT('barn','eye',true),
   nudge:s=>!s.b_grainOn?["{note:she watches the tray more than me}"]:!s.b_clean?["{note:a warm cloth first}"]:null},
  'b_barn.udder':{at:[693,688,45,35],label:'Her udder',mat:'alive',
   look:s=>s.b_pailFull?"Soft now, and slack. She is lighter for it.":s.b_clean?"Clean, warm, full and tight.":"Full and tight. Straw stuck to it, and a little dust.",
   vname:{make:'Milk her',stay:s=>late4(s)?'Milk her':null},
   verbs:{make:MILKHAND,stay:[...MILKHAND.map(r=>({...r,if:s=>late4(s)&&(!r.if||r.if(s))})),{say:"I rest my hand on her flank and leave it there."}]},
   use:{b_cloth:[{if:s=>st('b_cloth')!='warm',say:"The dry cloth only moves the straw around. She shivers her skin at it. {note:warm, and wet}"},
     {if:s=>!s.b_grainOn,say:"I reach under with the cloth. She steps away from it, toward the empty tray."},
     {say:"I wash her with the warm cloth, slowly, the way I'd wash a face. She leans her weight into it.",set:'b_clean',hint:true}],
    b_grain:{say:"Not there. Her head is at the other end."},b_jar:{say:"Not yet. The milk goes in the pail first."},'*':{say:"She steps away from it."}},
   accepts:['b_cloth']},
  'b_barn.eye':{at:[848,505,55,45],label:'Her eye',world:'b_vgoat',look:hT('barn','eye'),look2:hT('barn','eye',true),
   verbs:{stay:{say:[q('goateye',0),q('goateye',1),q('goateye',2)],letgo:'goateye'}}},
  'b_barn.pail':{at:[895,745,60,60],label:'The pail',mat:'metal',world:s=>s.b_pailFull?'b_milkw':null,
   look:s=>s.b_spilt?"The pail lies on its side in the straw, a hoof print in the bottom.":s.b_pailFull?hotT('barn','milk'):hotT('barn','pail'),
   vname:{take:s=>s.b_pailFull?'Strain it into a jar':null,release:'Strain it into a jar'},
   verbs:{take:[{if:s=>!!s.b_spilt,say:"I set the pail upright and wipe the rim with my sleeve.",unset:'b_spilt'},POUR,{if:s=>!!s.b_pailFull,say:"Heavy, and warm against my leg. I set it down again, carefully. {note:something to strain it into}"},{say:"I slide the pail under her, where it was. It gives back the lantern."}],
    release:[POUR,{say:"Nothing in it yet."}],
    listen:[{if:s=>!!s.b_pailFull,say:"I lean over it. A faint hiss as the foam settles."},{say:"I flick it with a finger. A clean ring."}]},
   use:{b_jar:[{if:s=>!s.b_pailFull,say:"There's nothing in the pail to pour."},
     {if:s=>has('b_milk'),say:"I strain it into the jar with the rest. The jar is full to the neck now.",unset:'b_pailFull',set:'b_jarred',hint:true},
     {say:[q('milkcool',0)],swap:['b_jar','b_milk'],unset:'b_pailFull',set:'b_jarred',hint:true,fx:s=>{const m=s.items.b_milk;if(m){m.st='fresh';delete m.chilled}}}],'*':{say:"Not in the pail."}}},
  'b_barn.tray':{at:[980,640,60,30],label:'The feed tray',draw:D.tray,mat:'wood',
   look:s=>s.b_milked&&!s.b_thread1?"The tray, licked clean. A flat stone sits in the corner of it.":s.b_grainOn?"She works through the grain, a little at a time. Her tail flicks.":"A wooden feed tray at her head, empty. She looks at it, and at me.",
   verbs:{take:[{if:s=>s.b_milked&&!s.b_thread1,set:'b_thread1',hint:true,say:["Under a stone in the empty feed tray, a scrap of paper.",{l:"JUNE 9. LEFT THE PAIL ON THE STEP THROUGH THE MORNING CHORES. BY NOON IT SMELLED SHARP. BY SUPPER, CLABBER."},"On the back, in crayon: a pail under a huge yellow sun, green stink lines rising off it, and a goat holding her nose."]},{say:"Nothing in it to take."}]},
   use:{b_grain:[{if:s=>!!s.b_grainOn,say:"There's grain in it already."},{say:"I tip the grain into the tray. She steps up to it at once, and her whole body changes: still, busy, content.",take:'b_grain',set:'b_grainOn',hint:true,sfx:['soft_1',{v:.1}]}],'*':{say:"She sniffs it, and looks at me as if I'd made a joke."}},
   accepts:['b_grain']},
  'b_barn.bin':{at:[1180,750,60,50],label:'The grain bin',draw:D.bin,mat:'wood',
   look:"A grain bin with a heavy lid, a tin scoop hung on its side. Oats and barley.",
   vname:{take:s=>!s.b_grainOn&&!s.b_pailFull?'Scoop grain for her':null,open:s=>!s.b_grainOn&&!s.b_pailFull?'Scoop grain for her':null},
   verbs:{take:[TIP,{if:s=>has('b_grain'),say:"I have a scoop already."},{say:"I lift the lid and fill the scoop. She turns her head at the sound, both ears forward.",give:'b_grain',sfx:['soft_1',{v:.1}]}],
    open:[TIP,{say:"I lift the lid. Grain, and the smell of a dry summer."}]}},
  'b_barn.cloth':{at:[300,430,40,50],label:'A cloth on a nail',when:s=>!s.b_clothTaken,draw:D.cloth,mat:'fibre',
   look:"A clean cloth hangs on a nail by the door.",
   vname:{take:s=>s.b_grainOn&&!s.b_clean?'Wash her':null},
   verbs:{take:[{if:s=>!!s.b_grainOn&&!s.b_clean&&!s.b_pailFull,set:'b_clean',hint:true,say:"I take the cloth off its nail, dip it in the warm bucket and wring it out, and wash her udder slowly, the way I'd wash a face. She leans her weight into it. I hang the cloth back on its nail."},
     {say:"I take the cloth off its nail and dip it in the warm bucket on the way past. It steams in my hands.",give:'b_cloth',set:'b_clothTaken',fx:s=>{const c=s.items.b_cloth;if(c)c.st='warm'}}]}},
  'b_barn.bucket':{at:[170,780,50,50],label:'The bucket of warm water',draw:D.bucket,mat:'water',
   look:"A bucket of water, still warm. Somebody carried it out here not long ago. Or it is the kind of bucket that stays warm.",
   verbs:{listen:{say:"Water, settling. A thread of steam goes up and leans toward the lantern."}},
   use:{b_cloth:{say:"I dip the cloth and wring it out. Warm, almost hot. It steams in my hands.",state:{item:'b_cloth',to:'warm'},hint:true},'*':{say:"Not in the washing water."}}},
  'b_barn.shelf':{at:[1010,345,60,40],label:'The shelf of jars',draw:D.shelf,mat:'glass',
   look:"A shelf of clean jars, each with a square of cheesecloth folded over its mouth.",
   verbs:{take:[{if:s=>has('b_jar')||has('b_milk'),say:"I have a jar already."},{say:"I take a clean jar down. The glass is cold.",give:'b_jar'}]}},
  'b_barn.trough':{at:[1440,780,100,40],label:'The cold trough',draw:D.trough,mat:'water',
   look:s=>winter(s)&&!s.b_iceBroken?"The trough wears a lid of ice.":"A trough of cold water from the spring, under the eaves. Cold enough to ache.",
   verbs:{make:[{if:s=>winter(s)&&!s.b_iceBroken,say:q('animals_winter',0).split('. ').slice(1).join('. ')||"I break the ice with my fist.",set:'b_iceBroken',hint:true},{say:"I trail my hand in it until my fingers ache."}],
    open:[{if:s=>winter(s)&&!s.b_iceBroken&&!!s.m_crowsCalm,say:["I break the ice with my fist. It comes up in plates, ringing, and the water under it is black and alive.","A black crow walks the ice at the far end of the trough beside me, and does not lift off.","{note:she told them about me}"],set:'b_iceBroken',hint:true},
     {if:s=>winter(s)&&!s.b_iceBroken,say:["I break the ice with my fist. It comes up in plates, ringing, and the water under it is black and alive.","A black crow on the eave lifts off at the sound, and goes."],set:'b_iceBroken',hint:true},{say:"Nothing to open. Only cold water."}],
    listen:{say:"A slow drip from the pipe. Each one a small bell."}},
   use:{b_milk:[{if:s=>st('b_milk')=='clabber',say:"Too late for cold. It has set already, and it's good."},
     {say:[q('milkcool',1),q('milkcool',2)],hint:true,fx:s=>{const m=s.items.b_milk;if(m)m.chilled=1;if(chap(s)>=2&&!s.b_gh0){s.b_gh0=1;BL.ghost("where the toad sits is the coldest",s=>{const v=s.items.b_milk;return !!(v&&Array.isArray(v.at)&&v.at[0]=='c_spring')})}}}],
    b_dish:{say:"I dip the dish. It comes up full and cold, and I carry it level.",state:{item:'b_dish',to:'full'},hint:true},
    b_cloth:{say:"I wet the cloth. Cold, now. She would flinch from it.",state:{item:'b_cloth',to:'dry'}},
    '*':{say:"I hold it under the water a moment. Nothing comes of it but cold hands."}}},
  'b_barn.lantern':{at:[1180,250,70,80],label:'The lantern',look:hT('barn','lantern'),verbs:{listen:{say:"It hums. A small, steady sound, like a held note."}}},
  'b_barn.beam':{at:[560,50,80,40],label:'The beam',look:s=>{const L=[].concat(hotT('barn','beam')||[]);if(!markOn(s))return L;
    /* the marks thread (C13): the engine keeps mark 1 in S.marks after this look; the first time, the hand notes it */
    if(!(s.marks||[]).includes(1))L.push((s.marks||[]).includes(0)?'{note:the little cairn again. a piece of something}':'{note:a little cairn. a piece of something}');return L},look2:hT('barn','beam',true)},
  'b_barn.nest':{at:[330,90,70,50],label:'The swallow nest',look:hT('barn','nest'),verbs:{listen:{say:"Something inside it shifts, and settles, and shifts."}}},
  'b_barn.hay':{at:[1450,560,140,80],label:'The hay',mat:'fibre',look:hT('barn','hay'),
   verbs:{take:[{if:s=>has('b_hay'),say:"My arms are full of it already."},{say:"I pull an armful of hay from the pile. It prickles through my sleeves.",give:'b_hay'}],
    open:[{if:s=>has('b_hay'),say:"My arms are full of it already."},{say:"I pull an armful loose from the pile. It prickles through my sleeves.",give:'b_hay'}]}},
  'b_barn.yard':{at:[60,620,50,140],label:'The barn door',look:"The barn door, and the yard going blue beyond it.",go:'a_yard'},
  'b_barn.on':{at:[1540,360,60,140],label:'Further in',look:"Past the lantern the barn goes on further than it looked from the door.",go:'b_pen'},
  'b_barn.shed':{at:[120,300,60,110],label:'The side door',look:"A side door, and a breath of colder air from the shed beyond it.",go:'b_butch'},
  'b_barn.back':{at:[1540,660,60,90],label:'The back door',look:"The back door stands open on the north field. Straw bales out there, and a post.",go:'b_range'},

  /* ---------------- the pens: Bramble, the burr; in spring, the kidding ---------------- */
  'b_pen.juniper':{at:[620,520,150,110],label:'Juniper',when:s=>!kidArt(s),world:'b_vgoat',mat:'alive',sign:s=>warnDay(s)?'b_bunch':null,
   read:{sign:'b_bunch',say:"They stand bunched at the gate end of the pen, tails down, all facing away from the west. Even Bramble."},look:hT('animals_pen','juniper'),look2:hT('animals_pen','juniper',true),
   verbs:{stay:{say:[q('animals_one',0),q('animals_one',1),q('animals_one',2)],letgo:'herd'},listen:{say:"Her breath, slow and even. Bramble's, a little quicker. Then not."}}},
  'b_pen.stand':{at:[630,630,220,50],label:'The milking stand',when:s=>!kidArt(s),glyph:'hand',mat:'wood',look:hT('animals_pen','stand')},
  'b_pen.bramble':{at:[1180,600,140,110],label:'Bramble',when:s=>!kidArt(s),mat:'alive',snd:['animals_goat_7',{v:.06}],
   look:s=>s.b_burrOut?"Bramble leans every pound she has against the rail, and against me when I'm near it.":s.b_burrSeen?"Under the collar, where she rubs, the hair is matted around something hard.":hotT('animals_pen','bramble'),
   nudge:s=>s.b_burrOut?null:["{note:always the same spot}","{note:watch, before you reach}"],
   verbs:{
    take:[{if:s=>!!s.b_burrOut,say:"I scratch her neck where the burr was. She leans into it, her eyes half shut."},
     {if:s=>!s.b_bramTry,say:[q('animals_bramble',0),q('animals_bramble',1)],set:'b_bramTry',grasp:true,act:'animals_bramtry'},
     {say:[q('animals_bramtry',0),q('animals_bramtry',1),q('animals_bramtry',2)],grasp:true,act:'animals_bramtry'}],
    ask:[{if:s=>!!s.b_burrOut,say:"I ask her how she is. She chews. She seems to think that's obvious."},{say:[q('animals_bramask',0),q('animals_bramask',1),q('animals_bramask',2)]}],
    stay:[{if:s=>!s.b_burrSeen,say:[q('animals_bramwatch',0),q('animals_bramwatch',1),q('animals_bramwatch',2)],set:'b_burrSeen',letgo:'bramble'},{say:"I keep still and let her be the one who decides."}],
    listen:[{if:s=>!s.b_burrSeen,say:"She grinds her neck on the post. A dry, scraping sound, over and over. Always the same place.",ghost:{line:"something under the collar"}},{say:"Her breath, a little quick. She is listening back."}]}},
  'b_pen.collar':{at:[1215,560,40,34],label:'Her collar',when:s=>!kidArt(s)&&!!s.b_burrSeen&&!s.b_burrOut,mat:'fibre',
   look:"The collar, and under it, worked deep, a burr the size of a knuckle.",
   verbs:{take:{say:"I slip two fingers under her collar. {note:a hair at a time. with the glow}",fx:s=>{s.b_burrGood=0;BL.rhythm({at:[1215,560],per:5,idle:10,beat:burrBeat,stop:(s,why)=>{if(why=='idle')BL.write(["I take my fingers out. She shakes her head, and goes back to rubbing."],{kind:'notice'})}})}},
     make:{say:"I slip two fingers under her collar. {note:a hair at a time. with the glow}",fx:s=>{s.b_burrGood=0;BL.rhythm({at:[1215,560],per:5,idle:10,beat:burrBeat})}}}},
  'b_pen.latch':{at:[1300,540,30,30],label:"The latch of her pen",when:s=>!kidArt(s),mat:'metal',
   look:"The latch of Bramble's pen, worn bright where her lips have worked it.",
   verbs:{take:{say:["I lift the latch and drop it again. She watches how I do it, with great interest.",{e:"Close every gate behind you."}]}}},
  'b_pen.manger':{at:[1000,700,80,30],label:'The manger',when:s=>!kidArt(s),draw:D.manger,mat:'wood',
   look:s=>s.b_mangerFull?"Hay in the manger. They pull at it, and waste half of it on the floor.":"The manger, nearly empty. A few stems in the corners.",
   vname:{release:'Fork hay in'},
   verbs:{release:[{if:s=>!s.b_mangerFull,say:"I fork hay from the pile into the manger. Both heads go down into it at once.",set:'b_mangerFull',hint:true,fx:s=>{if(winter(s))s.b_hayDown=1}},{say:"The manger is full. They pull at it, and waste half of it on the floor."}]},
   use:{b_hay:{say:"I fork the hay into the manger. Both heads go down into it at once.",take:'b_hay',set:['b_mangerFull',...[]],hint:true,fx:s=>{if(winter(s))s.b_hayDown=1}},'*':{say:"They sniff it and go back to waiting for hay."}},accepts:['b_hay']},
  'b_pen.beam':{at:[985,100,80,40],label:'The beam over the pens',glyph:'eye',look:hT('animals_pen','beam')},
  'b_pen.ladder':{at:[195,330,70,250],label:'The ladder',look:hT('animals_pen','ladder'),go:'b_loft'},
  'b_pen.hens':{at:[1460,460,120,90],label:'The hens behind the wire',look:hT('animals_pen','hens'),go:'b_coop'},
  'b_pen.back':{at:[60,760,60,60],label:'Back toward the door',look:"Back past the lantern, toward the barn door.",go:'b_barn'},
  'b_pen.out':{at:[1540,760,60,60],label:'The pasture gate',when:s=>chap(s)>=2,look:"The pasture gate, and grass beyond it.",go:'b_pasture'},
  /* the kidding (spring, chapter two and on) */
  'b_pen.kj':{at:[700,520,170,110],label:'Juniper, in the straw',when:kidArt,mat:'alive',sign:s=>s.b_kids?null:'b_paw',
   read:{sign:'b_paw',say:"She paws the straw into a hollow, and lies down, and gets up, and turns, and paws again."},
   look:s=>s.b_kids?"She licks them, chuckling low, and doesn't look at me at all.":q('animals_kidding',1),
   verbs:{take:[{if:s=>!s.b_kids,say:[q('animals_kidhelp',0),q('animals_kidhelp',1),q('animals_kidhelp',2)],grasp:true},{say:"She lets me touch her neck. Only her neck."}],
    stay:[{if:s=>!s.b_kids,say:[q('animals_kidwatch',0),q('animals_kidwatch',1),q('animals_kidwatch',2)],set:'b_kids',skilled:'b_kids',letgo:'kidwatch',act:'animals_kidwatch',fx:kidMark},{say:"I stay. She doesn't need me to. I stay anyway."}],
    ask:{say:"I ask her if she's all right. She answers someone else, low, in the straw."}}},
  'b_pen.kids':{at:[850,770,150,60],label:'The kids',when:s=>kidArt(s)&&!!s.b_kids,mat:'alive',look:hT('animals_kid','kids'),
   verbs:{stay:[{if:s=>!s.b_kidsSeen,say:[q('animals_kids',0),q('animals_kids',1)],set:'b_kidsSeen',act:'animals_kids'},
     {if:s=>!s.b_bump,say:[q('animals_bump',0),q('animals_bump',1),q('animals_bump',2)],set:'b_bump',letgo:'bump',act:'animals_bump'},{say:"They kick in their sleep, dreaming of running."}],
    listen:{say:"Small breaths, quick, two of them, out of time with each other."}}},
  'b_pen.kdoor':{at:[1250,380,170,240],label:'The barn door, and snow',when:kidArt,look:hT('animals_kid','door')},
  'b_pen.kback':{at:[60,760,60,60],label:'Back toward the door',when:kidArt,look:"Back past the lantern, toward the barn door.",go:'b_barn'},

  /* ---------------- the loft ---------------- */
  'b_loft.bales':{at:[300,660,180,110],label:'The bales',mat:'fibre',sign:s=>sea(s)=='fall'&&chap(s)>=4?'b_hay':null,
   read:{sign:'b_hay',say:["I count them twice, the way the hand on the rafter did. Hay for four goats through the winter.","There are five in the pens."]},
   look:s=>s.b_counted?hotT('animals_loft','bales'):[q('animals_loft',1)],
   onLook:{if:s=>!s.b_counted,set:'b_counted'},
   verbs:{take:[{if:s=>has('b_hay'),say:"My arms are full already."},{say:"I pull an armful loose from the end bale. The loft is one armful emptier.",give:'b_hay'}],
    make:{say:[q('animals_count',0),q('animals_count',1)],essentials:"A goat eats 2-4% of her body weight a day; a doe in milk, the top of that. One milking doe can eat about half a ton of hay through a foothills winter.",hint:true,act:'animals_count'},
    ask:{say:[q('animals_hayask',0),q('animals_hayask',1),{v:"What would you let go of?"}],set:'b_hayAsked'},
    release:{say:[q('animals_haylet',0),q('animals_haylet',1),q('animals_haylet',2)],letgo:'hay'}}},
  'b_loft.door':{at:[830,340,250,190],label:'The loft door',look:hT('animals_loft','door'),
   vname:{take:s=>s.b_loftShut?'Open it':'Pull it shut',make:s=>s.b_loftShut?null:'Pull it shut'},
   verbs:{take:[{if:s=>!s.b_loftShut,set:'b_loftShut',say:"I pull the loft door shut and drop the bar across it. The hay goes dark and smells stronger.",sfx:['creak_3',{v:.08}]},{unset:'b_loftShut',say:"I lift the bar and swing the loft door open on the field."}],
    make:[{if:s=>!s.b_loftShut,set:'b_loftShut',say:"I pull the loft door shut and drop the bar across it. The hay goes dark and smells stronger."},{say:"It's barred."}],
    stay:{say:[q('animals_year0',0)],letgo:'loftdoor'}}},
  'b_loft.drawing':{at:[1000,110,70,50],label:'A drawing on the rafter',
   look:s=>[q('animals_hayback',0),q('animals_hayback',2),q('animals_hayback',3)]},
  'b_loft.mark':{at:[1210,390,60,50],label:'A scratched mark',glyph:'circle',look:hT('animals_loft','mark')},
  'b_loft.straw':{at:[800,800,300,50],label:'Loose hay on the floor',mat:'fibre',look:hT('animals_loft','straw')},
  'b_loft.down':{at:[1500,780,70,50],label:'The ladder down',look:"The ladder, going down into the lantern light.",go:'b_pen'},

  /* ---------------- the hen house ---------------- */
  'b_coop.roost':{at:[950,300,380,50],label:'The roost bar',mat:'alive',world:s=>late(s)?'b_vhen':null,
   look:s=>late(s)?q('animals_roost',0):hotT('animals_coop','roost'),look2:s=>late(s)?q('animals_roost',1):null,
   verbs:{listen:{say:"Muttering, all along the bar. An argument that has been going on for years, about nothing, very important."}}},
  'b_coop.nests':{at:[190,590,110,50],label:'The nest boxes',mat:'fibre',
   look:hT('animals_coop','nests'),
   verbs:{take:[{if:s=>!s.b_eggsDay||s.b_eggsDay!==s.day,say:[q('animals_eggs',0),q('animals_eggs',1)],essentials:"Clean, unwashed eggs: leave the bloom on.",give:'b_egg',fx:s=>{s.b_eggsDay=s.day},act:'animals_eggs'},
     {say:"I leave the last one, the way somebody always did."}],
    open:[{if:s=>s.b_eggsDay!==s.day,say:[q('animals_eggs',0),q('animals_eggs',1)],give:'b_egg',fx:s=>{s.b_eggsDay=s.day},act:'animals_eggs'},{say:"I leave the last one, the way somebody always did."}]},
   vname:{open:'Look under the straw'}},
  'b_coop.speckle':{at:[380,590,90,70],label:'The barred hen',mat:'alive',
   look:s=>s.b_speckleAsk?"She sits flat and calm now, her eyes open, the dish at her elbow.":s.b_dishFull?"She drinks without getting up, a long time, her eyes closing between swallows.":q('animals_brood',0),
   look2:s=>s.b_speckleAsk||s.b_dishFull?null:q('animals_brood',1),
   nudge:s=>s.b_dishFull?null:["{note:her eye keeps going to the door}"],
   verbs:{
    take:[{if:s=>!!s.b_speckleAsk,say:"I don't. She gave me what she meant to."},{say:[q('animals_broodreach',0),q('animals_broodreach',1)],grasp:true,act:'animals_broodreach'}],
    stay:[{if:s=>!s.b_dishSeen,say:[q('animals_broodwatch',0),q('animals_broodwatch',1)],set:'b_dishSeen',hint:true},{say:"She sits. I sit. The coop goes on muttering around us."}],
    listen:[{if:s=>!s.b_dishSeen,say:["A low sound like a kettle just before it sings. Her eye goes to the door. Then back to me. Then to the door again.","No. Not the door: the dish by it."],set:'b_dishSeen',hint:true},{say:"A low burble. Something under her answers, very small."}],
    ask:[{if:s=>!!s.b_speckleAsk,say:"I ask her again. She shuts her eyes. That seems to be the answer."},
     {if:s=>!s.b_dishFull,say:"I ask her. She flattens harder over the eggs and looks past me, at the door."},
     {say:[q('animals_broodask',0),q('animals_broodask',1),q('animals_broodask',2),q('animals_broodask',3)],set:'b_speckleAsk',give:'b_stillegg',letgo:'speckle',skilled:'b_hens',act:'animals_broodask'}]},
   use:{b_dish:[{if:s=>st('b_dish')!='full',say:"An empty dish, offered to a thirsty hen. She looks at it, and at me, with one eye."},
     {say:[q('animals_broodwater',0),q('animals_broodwater',1)],take:'b_dish',set:'b_dishFull',hint:true,act:'animals_broodwater'}],'*':{say:"She strikes at it, quick as a snake, and settles."}},
   accepts:['b_dish']},
  'b_coop.dish':{at:[560,800,60,30],label:'The water dish',draw:D.dishFull,when:s=>!has('b_dish'),mat:'metal',
   look:s=>s.b_dishFull?"Full, by the nest box, where she can reach without standing.":hotT('animals_coop','dish'),
   verbs:{take:[{if:s=>!!s.b_dishFull,say:"I leave it where she can reach it."},{say:"I pick up the dish. Bone dry, chaff in the bottom.",give:'b_dish'}]},
   use:{b_dish:{say:"I set it back down by the door.",take:'b_dish'}}},
  'b_coop.lantern':{at:[300,200,60,80],label:'The coop lantern',world:s=>has('b_stillegg')?'b_eggw':null,look:hT('animals_coop','lantern'),
   use:{b_stillegg:{say:[q('animals_candle',0),q('animals_candle',1),{v:"There is a whole sun folded up in there."}],set:'b_candled',hint:true},
    b_egg:{say:[q('animals_candle',0),"In each one, a pale pocket of air, and the dark of the yolk, still."]},'*':{say:"I hold it up to the lantern. It only throws a shadow."}}},
  'b_coop.feather':{at:[1000,780,120,60],label:'A feather in the straw',when:s=>!s.b_featherTaken,mat:'fibre',look:hT('animals_coop','feather'),
   verbs:{take:{say:"I pick it up. It weighs almost nothing.",give:'b_feather',set:'b_featherTaken'}}},
  'b_coop.wire':{at:[1450,420,40,40],label:'A coil of wire on the wall',when:s=>!s.b_wireTaken,draw:D.wire,mat:'metal',
   look:"A coil of spare wire hangs on a nail on the wall.",
   verbs:{take:{say:"I take the coil down. Enough for one thing, not two.",give:'b_wire',set:'b_wireTaken'}}},
  'b_coop.back':{at:[60,700,60,80],label:'The wire door to the pens',look:"The wire door, back to the pens.",go:'b_pen'},
  'b_coop.out':{at:[1540,700,60,90],label:'The hen door to outside',look:"The small door out to the coop yard. Evening light comes under it.",go:'b_coopyard'},

  /* ---------------- outside the coop: the hawk, the door at night, the gap ---------------- */
  'b_coopyard.hens':{at:[690,690,180,50],label:'The hens',when:s=>!s.b_hensIn,mat:'alive',look:hT('animals_coopyard','hens'),
   verbs:{take:{say:[q('animals_hawkrun',0),q('animals_hawkrun',1),q('animals_hawkrun',2)],set:'b_hensIn',hint:true,act:'animals_hawkrun'},
    make:{say:[q('animals_hawkrun',0),q('animals_hawkrun',1),q('animals_hawkrun',2)],set:'b_hensIn',hint:true,act:'animals_hawkrun'},
    ask:{say:[q('animals_hawkask',0),q('animals_hawkask',1),{v:"Then ask with your whole body."}]},
    stay:[{if:s=>late4(s),say:[q('animals_hawkrun',0),q('animals_hawkrun',1),q('animals_hawkrun',2)],set:'b_hensIn',hint:true,act:'animals_hawkrun'},{say:[q('animals_hawkwatch',0),q('animals_hawkwatch',1)]}]},
   vname:{stay:s=>late4(s)?'Bring them in':null}},
  'b_coopyard.shape':{at:[860,200,140,60],label:'A shape, turning',when:s=>!s.b_hensIn,sign:'b_hawk',
   read:{sign:'b_hawk',say:"Every hen has gone still at once, heads cocked, one eye on the sky. Over the field, something turns, and turns."},look:hT('animals_coopyard','shape'),verbs:{stay:{say:q('animals_hawkwatch',0)}}},
  'b_coopyard.door':{at:[330,580,50,80],label:'The coop door',draw:D.coopDoor,mat:'wood',go:'b_coop',
   look:s=>s.b_coopShut?(s.b_latchFixed?"Shut, and the wired latch holding it.":"Shut. The bent latch barely catches."):s.b_latchFixed?"The door stands open, warm light spilling out. The latch is wired straight now.":"The coop door stands open. The latch is bent; in the wind the door swings on it.",
   nudge:s=>s.b_latchFixed?null:["{note:a bent latch holds nothing}"],
   verbs:{make:[{if:s=>!!s.b_coopShut,say:"It's shut. I lift the latch and drop it again. Check it twice."},
     {if:s=>!s.b_latchFixed,say:"I swing the door shut. The bent latch catches, and the wind leans on the door, and it swings open again."},
     {say:[q('animals_latch',0),q('animals_latch',1)],set:'b_coopShut',hint:true,act:'animals_latch'}],
    release:[{if:s=>!!s.b_coopShut,say:"It's shut, and the latch holds. I leave it."},
     {if:s=>!s.b_latchFixed,say:"I swing the door shut. The bent latch catches, and the wind leans on the door, and it swings open again."},
     {say:[q('animals_latch',0),q('animals_latch',1)],set:'b_coopShut',hint:true,act:'animals_latch'}],
    open:[{if:s=>!!s.b_coopShut,say:"I open the coop door again. Warm light spills out on the dirt.",unset:'b_coopShut'},{say:"It stands open already."}]},
   vname:{release:'Shut it for the night'},
   use:{b_wire:[{if:s=>st('b_wire')=='loop',say:"A loop is no good on a latch. {note:straighten it}"},{say:"I bend the latch straight with my thumbs and bind it to the post with the wire, three turns. It holds now.",take:'b_wire',set:'b_latchFixed',hint:true}],'*':{say:"It doesn't belong on a door."}}},
  'b_coopyard.gap':{at:[1180,730,80,40],label:'The gap under the wire',draw:D.snare,mat:'earth',sign:'b_packed',
   read:{sign:'b_packed',say:"Bare earth under the wire, packed smooth as a step, and a few red hairs caught on the bottom strand. Something comes through here every night."},
   look:s=>s.b_snare?"The snare, set in the gap. A loop of wire, waiting for whoever comes through.":[hotT('animals_coopyard','gap'),q('animals_coyote',1)],
   verbs:{take:[{if:s=>!!s.b_snare&&!s.b_foxDead,say:"I lift the snare out of the gap and coil the wire in my hand. The gap is only a gap again.",unset:'b_snare',give:'b_wire',fx:s=>{s.items.b_wire&&(s.items.b_wire.st='loop')}},{say:"Bare earth, packed smooth by feet that come this way every night."}],
    stay:{say:[q('animals_coysit',0),q('animals_coysit',1),q('animals_coysit',2)],letgo:'fox'}},
   use:{b_wire:[{if:s=>st('b_wire')!='loop',say:"A straight wire at a gap is nothing but a wire. {note:a loop}"},
     {say:[q('animals_snare',0),q('animals_snare',1),q('animals_snare',2),q('animals_snare',3)],take:'b_wire',set:'b_snare'}],'*':{say:"I set it down by the gap, and take it back."}}},
  'b_coopyard.field':{at:[1350,600,200,80],label:'The field',look:hT('animals_coopyard','field')},
  'b_coopyard.yard':{at:[80,800,70,50],label:'Round to the yard',look:"The path round the barn, back to the yard.",go:'a_yard'},

  /* ---------------- the range: the bow, the bales, the board ---------------- */
  'b_range.bale':{at:[560,610,110,80],label:'The near bale',draw:D.arrows,mat:'fibre',
   look:hT('range','bale'),
   nudge:s=>s.b_shots&&!s.b_bowRested?["{note:the arrows are all out there}","{note:the board says bows down first}"]:["{note:string it, then draw}"],
   verbs:{take:[{if:s=>has('b_bow'),say:"NEVER DOWNRANGE TILL ALL BOWS ARE DOWN, says the board. Nobody else is on the line. I go back and hang the bow on its peg anyway, in my mind, and stop. {note:bow on the peg first}"},
     {if:s=>!(s.b_inBale||s.b_inGrass),say:"Nothing in it but old holes."},
     {say:s=>[q('practice',0),...(s.b_bowRested?[]:["When I come back to the line my hands feel like someone else's: slower, surer."])],fx:s=>{s.b_quiver=6;s.b_inBale=0;s.b_inGrass=0;if(s.b_shots)s.b_bowRested=1;if(chap(s)>=2&&!s.b_gh2){s.b_gh2=1;BL.ghost("something digs for exactly these",s=>(s.been||[]).includes('d_soil')||(s.been||[]).includes('d_beds'))}},hint:true,
      ghost:null}],
    listen:{say:"Straw, and in it, something small moving through the old arrow holes."}},
   use:{b_bow:SHOOT,'*':{say:"It goes in the straw with the arrows."}}},
  'b_range.far':{at:[1000,570,70,50],label:'The far bale',look:hT('range','far'),use:{b_bow:{say:"Too far for me yet. I'd only be feeding the grass arrows."}}},
  'b_range.post':{at:[1330,600,60,170],label:'The post with the peg',mat:'wood',glyph:'eye',
   look:s=>s.b_bowOut?"The peg, empty. Under it, cut small into the post: an eye, an open palm, a circle. Someone has gone over the eye in crayon, twice.":"On the post, on a single peg out of the weather: a recurve bow, unstrung, wrapped in waxed cloth, and a quiver of arrows. Somebody hung it where it would be found.",
   verbs:{take:[{if:s=>!!s.b_bowOut,say:"The peg is empty. The bow is with me, or wherever I left it."},{say:"I lift the bow off its peg. It's light, and quiet, and honest. The quiver goes over my shoulder.",give:'b_bow',set:['b_bowOut','bow'],hint:true}],
    listen:{say:s=>s.b_bowOut?"Wind across the post.":"Wind across the post, and a low note in the string."}},
   use:{b_bow:{say:s=>s.b_landed?["I unstring the bow and hang it back on its peg, in its waxed cloth. The post looks right again.","My arms are tired in a way that feels earned."]:["I hang the bow back on its peg, in its waxed cloth. The post looks right again."],
     take:'b_bow',unset:['b_bowOut','bow','b_drawing'],fx:s=>{if(s.b_landed&&!s.grip.pts.bowdown)s.grip.pts.bowdown=s.ticks+1}},'*':{say:"Only the bow goes on the peg."}},
   accepts:['b_bow']},
  'b_range.board':{at:[1470,600,60,50],label:'The carved board',draw:D.board,
   look:["Carved into a board by the post: KNOW WHAT'S BEHIND IT. NEVER DOWNRANGE TILL ALL BOWS ARE DOWN. PRACTICE UNTIL IT'S BORING. THEN PRACTICE MORE."]},
  'b_range.worn':{at:[800,820,180,36],label:'The worn place',look:hT('range','worn'),
   verbs:{stay:{say:[q('worn',0),q('worn',1),q('worn',2)],letgo:'worn'}}},
  'b_range.wind':{at:[300,770,180,80],label:'The grass',mat:'alive',look:hT('range','wind'),verbs:{listen:{say:[q('rangewatch',0),q('rangewatch',1)]}}},
  'b_range.barn':{at:[70,640,60,80],label:'Back to the barn',look:"The back door of the barn, and the lantern inside.",go:'b_barn'},
  'b_range.north':{at:[1110,460,90,50],label:'The far end of the field',look:"The field goes on past the bales, into mist.",go:'b_north'},
  'b_range.woods':{at:[200,520,90,70],label:'The trees at the field edge',look:"A path goes in under the trees, the way a deer would go.",go:'b_woods'},

  /* ---------------- the north field: the stag, seen sideways ---------------- */
  'b_north.pale':{at:[1280,540,95,85],label:'Something pale at the far edge',when:s=>northOk(s)&&!s.b_sideFound&&s.stag!='taken'&&!s.b_released&&s.b_stagGone!==s.day,
   draw:s=>A.stag(1280,600,.42,.16),
   look:["Nothing. Mist, and the grass bent where something stood.","{note:it was there when I wasn't looking at it}"]},
  'b_north.beside':{at:[1110,600,55,50],label:'The mist beside it',when:s=>northOk(s)&&!s.b_sideFound&&s.stag!='taken'&&!s.b_released&&s.b_stagGone!==s.day,
   look:["I look at the mist beside the place, not at it.","And there it is, at the edge of my eye: the pale stag, standing, breathing."],
   onLook:{set:['b_sideFound','b_sideways'],fx:s=>{setTimeout(()=>BL.paint(),30)}}},
  'b_north.post':{at:[420,640,40,170],label:'The old post',look:hT('arc_north','post')},
  'b_north.bales':{at:[1000,580,90,60],label:'The far bales',look:hT('arc_north','bales')},
  'b_north.tracks':{at:[980,730,180,60],label:'The tracks',mat:'earth',look:s=>sea(s)=='winter'?hotT('arc_north','tracks'):["Split hooves, walking. Each print dark where the dew was pressed out of the grass. It came this way and didn't hurry."],
   verbs:{listen:{say:"Nothing. Then, far off, a hoof on a stone."}}},
  'b_north.mist':{at:[700,600,240,40],label:'The mist',mat:'water',sign:'b_drift',
   look:s=>rd('b_drift')&&!windRight(s)?"Today the mist drifts away from me, out over the far edge. Whatever is out there knows I am here.":hotT('arc_north','mist'),
   read:{sign:'b_drift',say:s=>windRight(s)?"The mist comes toward me off the field, slow as breath. Whatever is out there cannot smell me from here.":"The mist drifts away from me, out over the far edge. Whatever is out there will smell me long before I see it. {note:another evening}"}},
  'b_north.back':{at:[90,800,70,50],label:'Back to the range',look:"Back across the field to the bales and the post.",go:'b_range'},
  'b_north.trail':{at:[1520,470,60,90],label:'A trail into the aspens',look:"A trail runs north out of the field, between aspens.",go:'b_trail'},

  /* ---------------- the stag's own ground ---------------- */
  'b_trail.eyes':{at:[180,520,150,200],label:'The aspens with eyes',look:hT('animals_trail','eyes'),mat:'wood'},
  'b_trail.tracks':{at:[800,760,90,70],label:'Tracks',mat:'earth',look:hT('animals_trail','tracks'),
   verbs:{stay:{say:[q('animals_track',0),q('animals_track',1)],letgo:'track'}}},
  'b_trail.rub':{at:[1380,600,90,160],label:'Shredded bark',mat:'wood',look:hT('animals_trail','rub'),sign:'b_rub',
   read:{sign:'b_rub',say:"Bark shredded off at knee height, the wood under it raw and wet. Fresh. He passes here, and he isn't hiding it."}},
  'b_trail.bed':{at:[1060,790,150,34],label:'A pressed oval in the grass',world:'b_vstag',look:hT('animals_trail','bed'),
   verbs:{stay:{say:[q('animals_bed',0),q('animals_bed',1)],letgo:'bed',act:'animals_bed'}}},
  'b_trail.mist':{at:[800,520,300,50],label:'The mist between the trunks',look:hT('animals_trail','mist')},
  'b_trail.up':{at:[800,600,80,50],label:'The trail up',look:"The trail climbs, toward somewhere higher and colder.",go:'b_ridge'},
  'b_trail.back':{at:[90,800,70,50],label:'Back to the field',look:"Back down to the north field.",go:'b_north'},
  'b_ridge.home':{at:[520,690,140,50],label:'The homestead, far below',look:hT('animals_ridge','home')},
  'b_ridge.salt':{at:[1000,750,60,30],label:'A white stone',mat:'stone',look:hT('animals_ridge','salt')},
  'b_ridge.range':{at:[800,450,400,90],label:'The ridges',look:hT('animals_ridge','range')},
  'b_ridge.back':{at:[90,800,70,50],label:'The trail down',look:"The trail, going down into the aspens.",go:'b_trail'},

  /* ---------------- the cool shed: the work, walked through in the empty air ---------------- */
  'b_butch.frame':{at:[65,420,50,260],label:'Words burned in the door frame',look:hT('butch','frame'),onLook:{set:'b_bxRead'}},
  'b_butch.curved':{at:[176,300,30,60],label:'The small curved knife',when:s=>!s.out_b_curved,draw:D.masks,
   look:"A small curved knife, first on the rail. For opening.",verbs:{take:{say:"I take the small curved knife off the rail.",give:'b_curved',set:'out_b_curved'},open:{say:"I lift the small curved knife down off the rail.",give:'b_curved',set:'out_b_curved'}},vname:{open:'Lift it down'}},
  'b_butch.skinner':{at:[248,300,30,60],label:'The skinning knife',when:s=>!s.out_b_skinner,look:hT('butch','knives'),
   verbs:{take:{say:"I take the skinning knife off the rail. Worn thin.",give:'b_skinner',set:'out_b_skinner'},open:{say:"I lift the skinning knife down. Worn thin.",give:'b_skinner',set:'out_b_skinner'}},vname:{open:'Lift it down'}},
  'b_butch.cleaver':{at:[424,300,40,60],label:'The cleaver',when:s=>!s.out_b_cleaver,
   look:"A cleaver, last on the rail. A saw hangs beside it.",verbs:{take:{say:"I take the cleaver down. Heavy at the front.",give:'b_cleaver',set:'out_b_cleaver'},open:{say:"I lift the cleaver down. Heavy at the front.",give:'b_cleaver',set:'out_b_cleaver'}},vname:{open:'Lift it down'}},
  'b_butch.rail':{at:[300,250,200,30],label:'The knife rail',
   look:s=>["The knives hang in the order they'll be needed.",...(['b_curved','b_skinner','b_cleaver'].some(k=>s['out_'+k])?["Some of the hooks are empty."]:[])],
   use:{b_curved:{say:"I hang it back in its place.",take:'b_curved',unset:'out_b_curved'},b_skinner:{say:"I hang it back in its place.",take:'b_skinner',unset:'out_b_skinner'},b_cleaver:{say:"I hang it back in its place.",take:'b_cleaver',unset:'out_b_cleaver'},'*':{say:"Only knives on the rail."}},
   accepts:['b_curved','b_skinner','b_cleaver']},
  'b_butch.gambrel':{at:[600,330,110,60],label:'The gambrel',draw:D.hung,mat:'metal',
   look:hT('butch','gambrel'),
   verbs:{make:[{if:s=>(s.b_bx||0)>=1,say:"It hangs where I raised it, clear of the ground. The air under it is the shape of something."},
     {say:["There is no animal here tonight. So I walk it through with my hands in the empty air, the way a dancer learns a dance before the music.","I haul the empty gambrel up on its pulley until its hooks are higher than my head.",q('animals_bleed',0),q('animals_bleed',2)],
      essentials:"Hang by the hind legs right after, so it bleeds out fully. For a goat, 5-10 minutes before skinning.",fx:s=>{s.b_bx=1},hint:true,act:'animals_bleed'}],
    take:{say:"Cold steel on a pulley from the heavy beam. It isn't something to carry. It's something to raise."}}},
  'b_butch.air':{at:[600,520,110,120],label:'The air under the gambrel',
   look:s=>(s.b_bx||0)>=1?"The air under the raised gambrel. My eyes keep drawing something there.":"Empty air, where the gambrel would hang it.",
   nudge:["{note:the knives hang in order}","{note:clear of the ground, first}"],
   use:{...AIR,'*':{say:"Not that. Not here."}},accepts:['b_curved','b_skinner','b_cleaver']},
  'b_butch.table':{at:[650,670,300,40],label:'The scrubbed table',mat:'wood',
   look:"Cold, and scrubbed pale, the way I'd wash a face.",
   verbs:{stay:[{if:s=>!s.b_thanks,say:[q('animals_thanks',0),q('animals_thanks',1)],set:'b_thanks',letgo:'thanks'},{say:[q('bcool',0),q('bcool',1)]}]}},
  'b_butch.screen':{at:[1210,340,180,140],label:'The screen wall',draw:D.shutters,
   look:s=>s.b_screen?"The shutters propped wide. The night comes through the screen.":hotT('butch','screen'),
   verbs:{open:[{if:s=>!!s.b_screen,say:"Wide open already. The cold comes through."},
     {if:s=>(s.b_bx||0)>=4,say:"I prop the shutters wide.",set:'b_screen',fx:s=>{setTimeout(()=>{if(BXDONE(BL.S))BL.doAct(FINISH)},BL.instant?0:1800)}},
     {say:"I prop the shutters wide. The cold comes through the screen and across my hands. Everything in here is about keeping it cool.",set:'b_screen',hint:true}],
    listen:{say:"The night air moving through the screen. The room was built around that breath."}}},
  'b_butch.salt':{at:[1355,730,80,80],label:'The barrel of salt',mat:'stone',look:hT('butch','salt'),
   verbs:{open:[{if:s=>!!s.butch&&!s.b_gives,say:[q('animals_gives',0),q('animals_gives',1),q('animals_gives',2)],set:'b_gives'},{say:"Coarse salt, cold to the wrist."}]}},
  'b_butch.apron':{at:[1500,420,50,90],label:'An apron on its hook',when:s=>!!s.butch,mat:'fibre',
   look:[q('bcircle',1),q('bcircle',3),q('bcircle',4)],
   verbs:{stay:{say:[q('bcircle',5)],essentials:"Only what you'll use, only a clean shot. A deer gives 50-80 lbs of lean meat.",letgo:'circle'}}},
  'b_butch.whet':{at:[830,640,50,24],label:'The whetstone',mat:'stone',
   look:s=>s.b_bx>=2?[q('bfeel',2),q('bfeel',3)]:"A whetstone on the end of the table, and a list of knives pinned under it."},
  'b_butch.back':{at:[1540,780,60,50],label:'The door to the barn',look:"The door back into the barn's warmth.",go:'b_barn'},
  'b_butch.hide':{at:[1540,600,60,80],label:'Behind the shed',when:s=>!!s.b_hide,look:"Behind the shed, a lantern, and a frame.",go:'b_hide'},

  /* ---------------- behind the shed: the hide ---------------- */
  'b_hide.hide':{at:[780,480,180,200],label:'The hide in its frame',draw:D.scraped,mat:'alive',
   look:s=>s.b_hideDone=='raw'?q('animals_raw',0):s.b_hideDone=='soft'?"Soft now, and pale, and smelling of smoke.":s.b_scraped?"Pale, scraped clean from the middle out. Already tightening at the edges.":q('animals_hide0',1),
   nudge:s=>s.b_scraped?null:["{note:everything has a grain}"],
   verbs:{stay:[{if:s=>!s.b_grainSeen,say:[q('animals_hidewatch',0),q('animals_hidewatch',1)],set:'b_grainSeen',hint:true},{if:s=>s.b_scraped&&!s.b_hideDone,say:[q('animals_raw',0),q('animals_raw',1)],set:'b_hideDone',skilled:'b_hide',letgo:'rawhide',fx:s=>{s.b_hideDone='raw'}},{say:"The lantern, the moths, the hide. All of us working late."}],
    soften:{say:[q('animals_hidefeel',0),q('animals_hidefeel',1),q('animals_hidefeel',2)]},
    listen:{say:"The cords creak a little as it dries, each one pulling, all the way round."},
    make:[{if:s=>s.b_scraped&&!s.b_hideDone,say:[q('animals_soft2',0),q('animals_soft2',1)],essentials:"Soft leather: brain paste worked in 30-60 minutes, then stretched the whole time it dries. Smoke both sides.",skilled:'b_hide',fx:s=>{s.b_hideDone='soft'},act:'animals_soft2'},{say:"Not yet. It has to be clean first."}],
    release:[{if:s=>s.b_scraped&&!s.b_hideDone,say:[q('animals_raw',0),q('animals_raw',1)],skilled:'b_hide',letgo:'rawhide',fx:s=>{s.b_hideDone='raw'}},
     {say:s=>s.b_hideDone?"I leave it to the frame and the air. It knows what to do from here.":"Not yet. The hide has to be clean before it can be left to dry."}]},
   use:{b_scraper:[{if:s=>!!s.b_scraped,say:"Clean already. Pale as a drumhead."},
     {if:s=>!s.b_grainSeen,inc:'b_gouge',say:s=>s.b_gouge>1?"It skips again, and gouges. I'm fighting it.":"I go at it from the edge in. The scraper skips and gouges, and leaves a nick in the hide, small, and mine now."},
     {say:"I set the scraper in the middle and lean. {note:long strokes, with the glow}",fx:s=>{s.b_scr=0;BL.rhythm({at:[780,480],per:5.5,idle:10,beat:scrapeBeat})}}],'*':{say:"Not on the hide."}},
   accepts:['b_scraper']},
  'b_hide.scraper':{at:[1180,760,100,40],label:'The scraper',when:s=>!s.b_scraperTaken,mat:'metal',look:hT('animals_hide','scraper'),
   verbs:{take:{say:"I pick up the scraper. My hands fall into the places someone else's wore.",give:'b_scraper',set:'b_scraperTaken'}}},
  'b_hide.cords':{at:[570,480,50,240],label:'The cords',look:hT('animals_hide','cords')},
  'b_hide.lantern':{at:[330,350,60,80],label:'The lantern',look:hT('animals_hide','lantern')},
  'b_hide.stars':{at:[1200,200,300,120],label:'The stars over the spruce',look:hT('animals_hide','stars')},
  'b_hide.back':{at:[90,800,70,50],label:'Back into the shed',look:"Back into the cool shed.",go:'b_butch'},

  /* ---------------- the pasture (spring on) ---------------- */
  'b_pasture.gate':{at:[960,580,120,60],label:'The pasture gate',glyph:'hand',look:hT('animals_pasture','gate'),
   verbs:{make:{say:["I swing the gate shut behind me and drop the latch.",{e:"Close every gate behind you."}],letgo:'gate'}}},
  'b_pasture.goats':{at:[420,700,140,90],label:'The does',mat:'alive',look:hT('animals_pasture','goats')},
  'b_pasture.kids':{at:[840,690,200,70],label:'The kids',mat:'alive',look:hT('animals_pasture','kids'),
   verbs:{make:{say:[q('animals_leap',0),q('animals_leap',1)],act:'animals_leap',letgo:'leap'},stay:{say:q('animals_spring',1)}}},
  'b_pasture.buck':{at:[1000,720,60,50],label:'The buckling',when:s=>chap(s)>=4&&!s.b_buck,mat:'alive',
   look:[q('animals_autumn',0)],
   verbs:{stay:{say:"I put my hand on his neck. He leans into it, warm and solid.",page:'b_buck'},ask:{say:"I ask him nothing. He curls his lip at me.",page:'b_buck'}}},
  'b_pasture.sky':{at:[800,200,300,120],label:'The sky over the ridge',look:hT('animals_pasture','sky')},
  'b_pasture.flowers':{at:[300,820,200,40],label:'The grass',mat:'alive',look:hT('animals_pasture','flowers')},
  'b_pasture.back':{at:[90,780,70,50],label:'Back to the pens',look:"Back in through the barn.",go:'b_pen'},

  /* ---------------- the woods and the slope ---------------- */
  'b_woods.eyes':{at:[230,392,60,70],label:'The eyes in the aspen bark',mat:'wood',look:hT('waters_woods','eyes'),look2:hT('waters_woods','eyes',true)},
  'b_woods.path':{at:[820,700,80,100],label:'The deer path',world:'b_root',mat:'earth',look:hT('waters_woods','path'),
   verbs:{stay:{say:[q('waters_wlook',0),q('waters_wlook',1),q('waters_wlook',3)],letgo:'slow'},
    listen:{say:[q('waters_wear',0),q('waters_wear',1),q('waters_wear',2),q('waters_wear',3)],letgo:'ear'}}},
  'b_woods.mush':{at:[1150,776,60,46],label:'A pale mushroom',mat:'alive',look:hT('waters_woods','mush'),
   verbs:{take:{say:["I crouch to pick it, and stop. I can't name it. I don't know it from someone who knows this land.","I leave it standing, pale as a candle."],letgo:'mushroom'}}},
  'b_woods.scrape':{at:[1306,526,40,70],label:'A rubbed trunk',mat:'wood',look:hT('waters_woods','scrape')},
  'b_woods.light':{at:[860,280,140,120],label:'The slant light',look:hT('waters_woods','light')},
  'b_woods.cone':{at:[596,330,30,40],label:'A cone on a pine branch',when:s=>!s.b_coneTaken,draw:D.pine,mat:'seed',
   look:"On a low pine branch, one cone shut like a fist, sealed with old pitch.",
   verbs:{take:{say:"I twist the cone off the branch. It comes away sticky, and heavy for its size.",give:'b_cone',set:'b_coneTaken',hint:true},
    open:{say:"I try to pry it open on the branch. Shut like a fist."}}},
  'b_woods.pine':{at:[480,160,90,90],label:'The pine branch',when:s=>!!s.b_coneTaken,draw:D.pine,look:"The low pine branch, one cone lighter."},
  'b_woods.back':{at:[80,780,70,50],label:'Back to the range',look:"Back out to the field and the bales.",go:'b_range'},
  'b_woods.slope':{at:[1530,720,60,80],label:'Where the trees open',look:"Ahead the aspen thin out onto a green slope.",go:'b_forage'},
  'b_forage.dand':{at:[380,760,60,60],label:'A dandelion',mat:'alive',look:hT('waters_forage','dand'),
   verbs:{stay:{say:[q('waters_fone',0),q('waters_fone',1),q('waters_fone',2)],letgo:'oneplant'},take:{say:[q('waters_ftaste',0),q('waters_ftaste',1),q('waters_ftaste',2)]}}},
  'b_forage.clock':{at:[540,696,40,40],label:'A seed clock',when:s=>!s.b_clockTaken,mat:'seed',look:hT('waters_forage','clock'),
   verbs:{take:{say:"I pick it by the stem, carefully, so not one seed lets go yet.",give:'b_clock',set:'b_clockTaken'},
    release:{say:[q('waters_fseed',0),q('waters_fseed',1),q('waters_fseed',2),q('waters_fseed',3)],set:'b_clockTaken',letgo:'seeds',dream:2}}},
  'b_forage.yarrow':{at:[1060,700,80,50],label:'A plant with a card',mat:'alive',look:hT('waters_forage','yarrow'),
   verbs:{ask:{say:[q('waters_fask',0),q('waters_fask',1),q('waters_fask',2),q('waters_fask',3)],letgo:'askplant'},take:{say:"I reach for it, and find I don't want to take it. I only want to know it."}}},
  'b_forage.umbel':{at:[1386,660,80,80],label:'Tall white umbrellas',mat:'alive',look:hT('waters_forage','umbel'),
   verbs:{take:[{if:s=>!s.b_umbel,say:[q('waters_fpick',0),q('waters_fpick',1),q('waters_fpick',2),q('waters_fpick',4)],set:'b_umbel',grasp:true,trace:'water'},{say:"I keep my hands at my sides. Certain, or nothing."}]}},
  'b_forage.bush':{at:[760,590,130,60],label:'A berry bush',mat:'alive',look:s=>[hotT('waters_forage','bush')[0]]},
  'b_forage.seep':{at:[1350,800,150,30],label:'The seep',mat:'water',look:hT('waters_forage','seep')},
  'b_forage.back':{at:[80,780,70,50],label:'Back into the woods',look:"Back in under the aspen.",go:'b_woods'},

  /* ---------------- the stag: one roaming thing ---------------- */
  'b_north.stag':{...STAGTHING,at:[1280,540,100,90]}
 },
 pages:{
  /* consent at the first cut */
  b_bxcut:{art:'@here',t:[q('animals_bx0',1),q('animals_thanks',0),q('animals_thanks',1),{v:"One motion at a time. Where does it begin?"}],
   c:[["With thanks, then begin","@close",s=>{s.b_consent=1;s.b_thanks=1;if(!s.grip.pts.thanks)s.grip.pts.thanks=s.ticks+1;setTimeout(()=>{if(has('b_curved')&&(BL.S.b_bx||0)==1)BL.doAct(OPENCUT)},BL.instant?0:300)}],
     ["Not tonight","@close",s=>{s.b_notTonight=(s.b_notTonight||0)+1}]]},
  /* the draw at the stag, after the shed */
  b_stagdraw:{art:'@here',t:[{v:"If it falls, what then?"}],
   c:[["I know what comes after. Release.","b_stagtake"],["Lower the bow","b_staglower"]]},
  b_stagtake:{art:'@here',fx:s=>{s.stag='taken';s.b_stagHung=1;s.b_hide=1;delete s.b_drawing},
   t:[q('stagtake',0),q('stagtake',1),q('stagtake',2),{v:"Life and death are not opposites. They feed one another."}],c:[["Walk back slowly","@close"]]},
  b_staglower:{art:'@here',fx:s=>{if(!s.grip.pts.lower)s.grip.pts.lower=s.ticks+1;s.b_stagGone=s.day},
   t:["I lower the bow. My arms go on shaking a while after.",q('stagstay',1)],c:[["Go on","@close"]]},
  /* the buckling, in the fall */
  b_buck:{art:'@here',t:()=>[q('animals_autumn',1),...(rd('b_hay')?["Hay for four. Five in the pens."]:[]),{v:"What do you do with him?"}],
   c:s=>s.butch?[["Walk him down the road","b_buckroad"],["Keep him another year","b_buckstay"],["Do what the shed taught me","b_buckshed"]]
     :[["I wouldn't know how","b_buckknow"],["Walk him down the road","b_buckroad"],["Keep him another year","b_buckstay"]]},
  b_buckknow:{art:'@here',t:[q('animals_buckknow',0),q('animals_buckknow',1)],c:[["Walk him down the road","b_buckroad"],["Keep him another year","b_buckstay"]]},
  b_buckroad:{art:'@here',fx:s=>{s.b_buck='road'},t:[q('animals_buckroad',0),q('animals_buckroad',1),q('animals_buckroad',2)],c:[["Go on","@close"]]},
  b_buckstay:{art:'@here',fx:s=>{s.b_buck='stay'},t:[q('animals_buckstay',0),q('animals_buckstay',1),q('animals_buckstay',2)],c:[["Go on","@close"]]},
  b_buckshed:{art:'@here',fx:s=>{s.b_buck='shed';s.b_hide=1},t:[q('animals_buckshed',0),q('animals_buckshed',1),{e:"Rennet sets milk into a firm curd. Traditionally it comes from the fourth stomach of a nursing kid, lamb or calf."},q('animals_buckshed',3),q('animals_buckshed',4)],c:[["Go on","@close"]]},
  /* the fox, at the coop edge at dusk */
  b_fox0:{art:'@here',speaker:'b_fox',
   t:["I don't move. She comes along the fence line, thin through the ribs, and stops in the open, and sits, which a fox does not do.",
    {say:"You are new."},
    "Her eyes go to the coop door, to the warm light spilling out of it, and back to me.",
    {say:"Everyone here eats. Three in the grass behind me have not eaten today."}],
   c:[["Stay still","b_fox1"],["Let her be","@part"]]},
  b_fox1:{art:'@here',speaker:'b_fox',
   t:[{say:"Nothing of you. Of the hens, everything. Of the mice, more."},
    "She says it the way the wind says cold.",
    {say:"A door is a kind of answer. Every night you give one."},
    "She stands and shakes herself, and small voices answer her from the dark field."],
   c:[["Go on","@part"]]},
  /* the owl, in the loft at night */
  b_owl0:{art:'@here',speaker:'b_owl',
   t:["I keep still. On the frame of the loft door, a shape that was not there, round as a jar.","It turns its whole face toward me, and the face is a dish of feathers, and in it two dark wells.",
    {say:"You count the bales."},
    "Its voice is very soft, like something remembered from before I could talk."],
   c:[["Stay still","b_owl1"],["Let it be","@part"]]},
  b_owl1:{art:'@here',speaker:'b_owl',
   t:[{say:"Under them, I count mice. Four. Five. They hear you too."},
    "Below us, in the hay, a rustle, and then a held silence.",
    {say:"Winter is long for everyone. Nobody counts it the same."},
    "It opens its wings without a sound and the door is empty, and the field is full of night."],
   c:[["Go on","@part"]]},
  /* the hare, in the pasture or the woods: a journey into the field as one root */
  b_hare0:{art:'@here',speaker:'b_hare',
   t:["I have been still so long my legs have gone quiet. A hare sits up in the grass an arm's length away, and its ears turn, one, then the other, like slow lamps.",
    {say:"You've stopped walking around on top of everything."},
    "Its nose works. Its eye is wet and dark and has the whole sky in it.",
    {say:"Underneath, it's all one thing, you know. Come and look."}],
   c:[["Stay where I am","@part"]],
   journey:{guide:'b_hare',into:'b_harej0',label:'Go under with it'}},
  b_harej0:{art:'waters_mroot',where:'Under the field',figure:[1180,640,1.6,0],
   t:["I don't get up. And then the grass is a ceiling, and the light is under it, and I am down among the roots.",
    "Every root is lit from inside, faintly, gold. Every thread between them is lit. The whole field is one thing, holding itself.",
    {say:"See? One."}],
   c:[["Go further","b_harej1"],["Come back up","@part"]]},
  b_harej1:{art:'waters_mroot',figure:[1080,700,1.3,1],
   t:["Further. The threads go under the fence and under the trees and under the barn, and the barn is standing on them too.",
    "Somewhere a goat is chewing. The chewing goes down the threads like a small bright drum.",
    {say:"Nobody's alone down here. Nobody ever was."}],
   c:[["Come back up","@part"]]}
 },
 visitors:[
  {id:'b_owl',name:'An owl',where:['b_loft'],when:s=>late(s),stillness:60,weight:1,
   at:{b_loft:[1050,300,1.6,1]},arrive:'fly',leave:'fly',ink:'#f0e4c8',glow:[0,-40,60],
   figure:(s,o)=>A.owl(0,0,1,{pose:o.pose}),sound:'owl',
   notice:["A soft weight lands on the frame of the loft door. No sound at all. Only the air changing."],
   invite:'Stay still and let it look',talk:'b_owl0',
   parting:["The loft door is only a door again. Out in the field, very far off, the soft call, twice."]},
  {id:'b_fox',name:'A fox',where:['b_coopyard'],when:s=>!s.b_foxDead&&s.ticks<12,stillness:45,weight:1,
   at:{b_coopyard:[1260,760,1.5,1]},arrive:'mist',leave:'mist',ink:'#ffd8b0',glow:[0,-40,70],
   figure:(s,o)=>A.fox(0,0,1,{}),
   notice:["Along the fence line, low, something red and quiet is coming."],
   invite:'Stay still and let her come',talk:'b_fox0',
   parting:s=>["She goes along the fence to the gap, and through it, and the grass closes behind her.",s.b_latchFixed?"I look at the latch I wired. It looks back.":"The coop door swings a little on its bent latch."]},
  {id:'b_hare',name:'A hare',where:['b_pasture','b_woods'],stillness:90,weight:1,
   at:{b_pasture:[1180,780,1.6,0],b_woods:[1000,780,1.6,1]},arrive:'mist',leave:'mist',ink:'#e8f0d0',glow:[0,-40,60],
   figure:(s,o)=>A.hare(0,0,1,{}),
   notice:["In the grass, an arm's length off, something that was a clod of earth sits up and is a hare."],
   invite:'Keep still',talk:'b_hare0',go:'Go under with it',
   teach:{flag:'b_hareTaught',after:'b_hare0'},
   parting:["I am sitting in the grass. The hare is three long bounds away, then none.","My palms are flat on the ground. I don't remember putting them there."]},
  {id:'b_deer',name:'A deer',where:['b_woods','b_forage'],stillness:60,weight:1,
   at:{b_woods:[1240,700,1.7,1],b_forage:[1180,620,1.5,1]},arrive:'mist',leave:'mist',ink:'#f0e0c8',glow:[0,-60,90],
   figure:(s,o)=>A.deer(0,0,1,{}),
   notice:["A doe steps out at the top of the slope and browses: a little here, a little there, never all of anything.","She knows I am here. She has decided it doesn't matter."],
   onArrive:(s,n)=>{const id='b_deer';setTimeout(()=>{const S=BL.S;if(S&&S.vis&&S.vis.id==id){S.vis.ph='leave';S.met[id]=(S.met[id]||0)+1;
     BL.write(["She lifts her head, all at once, at nothing I can hear, and walks into the trees without hurrying.","Where she stood the grass straightens, one blade at a time."],{kind:'notice'});BL.paint();setTimeout(()=>{if(BL.S.vis&&BL.S.vis.id==id){BL.S.vis=null;BL.paint()}},4200)}},BL.instant?50:14000)}}
 ],
 links:[
  {at:'d_beds',if:s=>!!s.b_hareTaught,line:"I kneel at the bed and put my palms on it, the way I did in the field with the hare. Under my hands, the same holding."},
  {at:'a_yard',if:s=>!!s.b_released,line:"At the far edge of the yard, where something pale used to stand some evenings, only grass, moving the way grass moves."}
 ],
 timers:{
  b_milk:{item:'b_milk',each:'night',step:(st,where,s)=>{const m=s.items.b_milk||{};
   if(st=='clabber')return st;
   if(s.b_milkWarm&&where.temp!='cold'){delete s.b_milkWarm;return 'clabber'}
   if(where.temp=='cold')return st;
   if(s.b_milkCold&&st=='fresh'){delete s.b_milkCold;return st}
   if(m.chilled&&where.temp!='warm'&&st=='fresh'){delete m.chilled;return st}
   return st=='fresh'?'warm1':'clabber'},away:"It set while I was gone."}
 },
 hooks:{
  still:(s,p)=>{
   if(s.place=='b_barn'&&s.b_flat&&!s.b_soft){s.b_soft=1;return ["I keep still, and let my breath go out, and out.","Her ear comes up, slowly, and turns toward me."]}
   if(s.place=='b_range'&&!s.b_stagR&&s.stag!='taken'&&!s.b_released&&!BL.rhythmOn){s.b_stagR=1;setTimeout(()=>BL.paint(),40);return [q('rangestag',0)]}
   if(s.place=='b_pen'&&kidArt(s)&&!s.b_kids){s.b_kids=1;s.skilledPending='b_kids';kidMark(s);setTimeout(()=>BL.paint(),40);return [q('animals_kidwatch',1),q('animals_kidwatch',2)]}
   return false},
  act:(s,c)=>{if(has('b_bow'))s.bow=1;else delete s.bow;if(!s.b_loop1&&B_LOOP(s))s.b_loop1=1},
  night:s=>{
   /* the coop: a door left open at night, a hen gone in the morning; the snare does what it does */
   if(s.b_snare&&!s.b_foxDead){s.b_foxDead=1}
   else if((s.been||[]).includes('b_coop')&&!s.b_coopShut&&!s.b_foxDead){s.b_hens=(s.b_hens==null?6:s.b_hens);if(s.b_hens>3){s.b_hens--;s.b_henLost=s.day}}
   if(!(s.wx&&s.wx.kind=='hail'&&s.wx.day==s.day))delete s.b_coopShut;
   if(s.b_speckleAsk&&!s.b_hatched)s.b_hatched=1;
   /* the milking is a routine: morning and evening, same time */
   s.b_hensSafe=!!s.b_hensIn&&!!s.b_coopShut;s.b_hensSafeD=s.day;
   ['b_grainOn','b_clean','b_flat','b_soft','b_spilt','b_hoofToday','b_pailFull','b_hensIn','b_milkedToday','b_settled','b_warmForgive'].forEach(k=>delete s[k]);
   delete s.b_mangerFull;if(winter(s))delete s.b_iceBroken;
   /* milk that set is clabber now: the start of cultured butter in the kitchen */
   const m=s.items.b_milk;if(m&&m.st=='clabber'){s.items.b_clabber={st:null,at:m.at,temp:m.temp};delete s.items.b_milk}
   s.b_quiver=6;s.b_inBale=0;s.b_inGrass=0;delete s.b_drawing},
  /* the hail night (MYSTERY.md 5.4): one morning-after line; a hen lost is the only loss, and a wet bale */
  storm:(s,wx,ready)=>{if(!wx||wx.kind!='hail')return null;
   const hens=ready&&ready.hens!=null?!!ready.hens:(s.b_hensSafeD==s.day?!!s.b_hensSafe:!!s.b_hensIn&&!!s.b_coopShut),hay=ready&&ready.hay!=null?!!ready.hay:!!s.b_loftShut;
   delete s.b_coopShut;
   if(!hens){s.b_hens=(s.b_hens==null?6:s.b_hens);if(s.b_hens>3)s.b_hens--}
   if(!hay)s.b_hayWet=s.day;
   /* the words are weather.hail.after (hens, hay), written by the engine at dawn; here only what the night did */return null},
  nightfall:s=>s.b_milkDays&&s.b_milkedDay!==s.day&&s.b_milked?(s.b_milkedDay=s.day,"Her milk is in a jar somewhere. My hands still smell of her."):s.stag=='taken'&&!s.b_nfStag?(s.b_nfStag=1,"It hangs in the shed where the cold moves. I can't find the place where the circle starts."):null
 },
 mini:{goats:s=>'in',stag:s=>s.stag!='taken'&&!s.b_released},
 season:{
  spring:[{id:'b_kids',label:'a kid born',done:s=>!!s.b_kids}],
  summer:[{id:'b_milk2',label:'milked without the hoof in the pail',done:s=>(s.b_cleanMilks||0)>=2}],
  fall:[{id:'b_fall',label:'the butchery',done:s=>!!s.butch}],
  winter:[{id:'b_winter',label:'hay and water for the goats in the snow',done:s=>!!s.b_hayDown&&!!s.b_iceBroken}]
 }
});

/* the kidding happens on the first spring visit to the pens from chapter two */
function kidArt(s){return !!s.b_kidding&&s.b_kidding===s.day}
function kidStart(s){if(!s.b_kidding&&chap(s)>=2&&sea(s)=='spring'&&!s.b_kids){s.b_kidding=s.day;return true}return false}
/* working the burr out, a hair at a time */
function burrBeat(s,b){
 if(b.fast){BL.write(["{fast}I pull.{/fast} She jerks her head away and backs into the corner, and the burr goes deeper."]);s.grip.grasp=Math.min(3,(s.grip.grasp||0)+1);return 'end'}
 if(!b.good)return;
 s.b_burrGood=(s.b_burrGood||0)+1;
 if(s.b_burrGood<3){BL.write([s.b_burrGood==1?"A hair. Another. She stands for it, shaking.":"I talk to her the whole time. I couldn't tell you now what I said."]);return}
 BL.doAct({say:[q('animals_burr',1)],set:'b_burrOut',give:'b_burr',skilled:'b_bramble',letgo:'burr',act:'animals_burr',hint:true});return 'end'}
/* scraping from the middle out */
function scrapeBeat(s,b){
 if(b.fast){BL.write(["{fast}I hurry.{/fast} It skips and gouges. Against the grain, everything fights."]);return 'end'}
 if(!b.good)return;
 s.b_scr=(s.b_scr||0)+1;
 if(s.b_scr==1){BL.write(["The film curls off in a ribbon."]);return}
 if(s.b_scr==2){BL.write(["Long strokes. My shoulders ache, then burn, then go quiet and keep going."]);return}
 BL.doAct({say:[q('animals_scrape',2)],essentials:"Scrape off all fat and flesh on a frame, from the center out, 2-4 hours. Dried like that, it's rawhide.",set:'b_scraped',hint:true,act:'animals_scrape'});return 'end'}

/* ---------- things whose petals change with state (the engine reads declared verbs; a getter keeps them live) ---------- */
const T=window.__blend.THINGS;
/* every listen in B answers with a real sound (POLISH T2-15); A defines BL.listenSfx (material fallbacks) */
const LISTEN={'b_barn.pail':'pail_1','b_barn.bucket':'waters_drip_2','b_barn.trough':'waters_drip_1','b_barn.lantern':['creak_3',{v:.05}],
 'b_barn.nest':['swallow_1',{v:.06}],'b_pen.juniper':['goat_5',{v:.06}],'b_pen.bramble':['animals_goat_7',{v:.06}],'b_pen.kids':['goat_1',{v:.05,rate:1.3}],
 'b_coop.roost':['animals_hen_2',{v:.07}],'b_coop.speckle':['animals_hen_5',{v:.07}],'b_range.bale':['soft_1',{v:.05}],'b_range.post':['creak_4',{v:.05}],
 'b_range.wind':['step_grass_2',{v:.05}],'b_north.tracks':['step_stone_3',{v:.04}],'b_hide.hide':['animals_leather_1',{v:.07}],'b_butch.screen':['blow_1',{v:.05}],
 'b_woods.path':['step_soft_1',{v:.05}],'b_milkw.bact':['plop_1',{v:.04}],'b_eggw.yolk':['soft_1',{v:.04}],'b_eggw.doors':['soft_1',{v:.04}],
 'b_vgoat.belly':['animals_goat_4',{v:.03}],'b_vhen.egg':['animals_hen_8',{v:.03}],'b_vstag.map':'breath','b_root.thread':'waters_drip_2',
 'b_barn.hay':['cloth_1',{v:.05}],'b_pen.manger':['wood_knock_2',{v:.05}],'b_loft.bales':['cloth_1',{v:.05}],'b_coop.nests':['animals_hen_10',{v:.05}],
 'b_pasture.kids':['goat_1',{v:.05,rate:1.3}],'b_coopyard.hens':['animals_hen_11',{v:.06}]};
if(BL.listenSfx)BL.listenSfx('b_',LISTEN);
/* essentials slips (T2-20): a look shows none the first time, and at most one after that. The acts carry their own. */
{const isE=x=>x&&typeof x=='object'&&x.e!=null;
 for(const id of Object.keys(T)){if(!id.startsWith('b_'))continue;const th=T[id],d=Object.getOwnPropertyDescriptor(th,'look');
  if(!d||d.get||!('look' in th))continue;const f=th.look;
  th.look=function(s,...r){s=s||BL.S||{};let L=typeof f=='function'?f.call(this,s,...r):f;if(L==null)return L;L=[].concat(L);
   const first=!(s.seen||{})[id];let n=0;return L.filter(x=>!isE(x)||(!first&&!n++))}}}
const JUN={ask:ASKJ,listen:{say:"Her breath, slow. The grain grinding. The lantern's hum. Under it all, the milk, waiting.",sfx:['animals_goat_6',{v:.05}]},
 stay:[{if:s=>!!s.b_flat&&!s.b_soft,say:["I stay still beside her and let my breath go out, and out.","Her ear comes up, slowly, and turns toward me."],set:'b_soft',letgo:'goatcalm'},{say:[q('barnstay',0),q('barnstay',1)],letgo:'barnstay',set:'b_settled'}],
};
Object.defineProperty(T['b_barn.juniper'],'verbs',{get(){const s=BL.S||{};const o={...JUN};if(s.b_flat&&!s.b_soft)delete o.ask;return o},configurable:true});
Object.defineProperty(T['b_barn.beam'],'mark',{get(){return markOn(BL.S||{})?1:undefined},configurable:true,enumerable:true});
Object.defineProperty(T['b_north.stag'],'verbs',{get(){return stagVerbs(BL.S||{})},configurable:true});
Object.defineProperty(T['b_north.stag'],'at',{get(){const s=BL.S||{};return STAGAT[s.place]||STAGAT.b_north},configurable:true});
})();
