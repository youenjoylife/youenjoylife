/* worlds.js: the engine's material worlds and the tiny homestead.
   Holding on any thing with mat:'wood' (stone, water, earth, metal, fibre, seed, ash, alive, glass, feather, wax) leans into a short
   generated world painted from the small-world kit. Depth 1 and 2 each write one line from the pool below, in the journal
   voice (the "I" thins at depth 2). Depth 3 is always the same picture, whatever you entered: the homestead from far
   above, tiny, exactly as it is now. The hand writes only "It's here too." the first time, and nothing after that. */
(()=>{
const BL=window.BL,A=HS.art;
const POOL={
 wood:[["Grain like a river seen from very high. Each ring is a year it stood still and let the light in.",
   "Brown halls, long and empty. Something small has been eating its way down one of them for a long time, without hurry.",
   "The wood is full of little rooms. Every one of them was once full of water."],
  ["Rings inside rings. A dry year, thin. A wet year, wide. Nobody wrote it down. It wrote itself down.",
   "Sap roads, dry now. Light comes along them the way water used to.",
   "No inside, no outside. Only the slow turning of a tree that is still turning."]],
 stone:[["Grey, and not grey: flecks of pink, of glass, of black. A crust of lichen holds on, pale green, older than anything near it.",
   "Grains packed so tight they forgot they were ever sand. A thread of white runs through, like a held thought.",
   "Lichen, a whole map of it, little countries of grey and orange that never argue about the borders."],
  ["Grains. Each one was a mountain once, and before that something molten, and before that nothing anyone could name.",
   "Cold, and under the cold a very slow warmth, the stone still giving back some old afternoon.",
   "Lichen and stone, breathing into each other. One makes soil. The other lets it."]],
 water:[["Clear, then not: specks turning, a hair of green, something with oars rowing nowhere.",
   "The surface from underneath is a sky that ripples.",
   "Little lives moving in the light like dust in a barn door."],
  ["Every drop has been cloud, and root, and the inside of an animal. It doesn't keep any of it.",
   "Shapes that come apart as soon as they become shapes. Nothing minds.",
   "Light bending. Bending back. No one bending it."]],
 earth:[["Crumbs of dark, held together with white threads finer than hair.",
   "A root hair finds a grain of sand, wraps it, lets go, finds another.",
   "Tiny round lives roll through the crumbs like marbles through a house."],
  ["Threads everywhere, carrying something from here to there. Sugar one way, water the other. No one counting.",
   "The dark is crowded. Every speck is busy being alive.",
   "Rotting and growing, the same motion, seen from two sides."]],
 metal:[["Rust, orange and soft as bark, eating a ring into the iron. It takes its time. It has all of it.",
   "Under the rust, a grey that shines a little when the light comes round.",
   "Pits in the iron like small craters on a moon nobody visits."],
  ["Iron slowly going back to being earth. It was earth before. It remembers the way.",
   "Crystals, packed in rows. Then not in rows. Then red dust.",
   "Hard things are only slow things."]],
 fibre:[["Grey fibres, long as roads. Something with six legs walks one end to the other and doesn't arrive.",
   "Each strand twisted round the next, none of them holding on alone.",
   "Soft as smoke up close, and full of small air."],
  ["A thread is a field, combed and twisted and kept. The field doesn't know it's a thread.",
   "Air caught in every curl. The warmth is mostly the air.",
   "Twist, and twist back. Nothing keeps its shape but the twisting."]],
 seed:[["A coat, hard and patterned, closed over something folded very small.",
   "Inside, a tiny bent leaf waits, already the shape it will be.",
   "A seam down one side, sealed, like a letter nobody has opened yet."],
  ["Folded inside the fold: a root, a stem, two leaves, the next seed. All of it already here.",
   "Waiting is not sleeping. Something in here is listening for water.",
   "A tree, very small, with all its time still ahead of it."]],
 ash:[["Grey, finer than flour, and under it a coal still breathing red.",
   "Soft drifts, and in them a few black flakes that were once the edge of a leaf.",
   "What the fire couldn't take: the part of the tree that came up through the roots."],
  ["The earth in the wood, given back. Pale and quiet and ready for something to grow in it.",
   "A small glow keeps opening and closing, like an eye deciding.",
   "Every summer the tree stood in, let go at once, and this is the part that stayed."]],
 alive:[["Green cells in rows, each one a little window full of light.",
   "Things too small to name move along a leaf like a crowd along a street.",
   "Veins, and in the veins a slow traffic of water."],
  ["Light goes in. Sugar comes out. Nobody is doing it.",
   "Every cell busy, and the whole thing quiet.",
   "Breathing in what is breathed out. A circle with no edge to stand on."]],
 feather:[["A white shaft, and off it barbs like the teeth of a comb, and every barb combed again, finer.",
   "Tiny hooks, zipped, holding the barbs flat into one vane. One place is unzipped. Wind did that, or a beak.",
   "White up close is not one colour. Grey at the tips, like the edge of a coal."],
  ["Every barb hooked to the next. A wing is an agreement, held.",
   "Air going over, and the feather leaning on the air, and neither one carrying the other.",
   "It has crossed the ridge and come back more times than anyone counted."]],
 wax:[["White, packed so tight it shines where a thumb has rubbed it.",
   "Pressed into the side, a whorl, small and grey: a thumbprint, kept the way wax keeps things.",
   "Flakes at the worn end, from going back and forth on paper, many times."],
  ["Wax remembers every hand that warmed it, and doesn't say whose.",
   "Colour held still in fat, waiting for paper.",
   "Worn down to a thumb by all the faces it has made."]],
 glass:[["Clear, with a seed of air caught in it, round as a held breath.",
   "Light comes through and comes out a little changed.",
   "A ripple in the glass, from when it was still soft."],
  ["Sand, once. Fire, once. Now it holds still and lets everything through.",
   "The bubble has been holding its breath longer than anyone has been alive.",
   "Clear all the way down. Nothing to stop at."]]
};
BL.matPool=()=>Object.values(POOL).flat(2);
BL.matLine=(mat,d,s)=>{const P=POOL[mat]||POOL.stone,L=P[Math.min(1,d-1)];s.mwl=s.mwl||{};const k=mat+d;const i=(s.mwl[k]||0)%L.length;s.mwl[k]=(s.mwl[k]||0)+1;return L[i]};
BL.MATS=Object.keys(POOL);

/* ---------- the painters ---------- */
/* Each material has its own muted palette (deep ground, one soft glow) and one signature motion, so ten worlds never blur into
   one: wood's sap light rising, stone's flecks glinting, water's small rowers, earth's threads pulsing, metal's rust flaking,
   fibre's long strands swaying, seed's shoot uncurling, ash's coal breathing, alive's cell walls, glass's held breath.
   Depth 2 is the same world, closer: denser, and the motion a little larger. Nothing that matters sits in the top 150 units
   (the eye button lives there). No custom rise position: the engine's default band is kept (C9). */
const PALM={wood:[['#3e2c1e','#1f160e','#080503'],'#e0b478'],stone:[['#37363c','#1b1a1f','#070609'],'#c9c4cc'],water:[['#1c3442','#0e1b24','#04080c'],'#a8d0dc'],
 earth:[['#36261a','#1a120b','#060403'],'#d8b884'],metal:[['#40281c','#20140e','#080504'],'#d49a6c'],fibre:[['#3c382f','#1e1c17','#090806'],'#e6d8b8'],
 seed:[['#30331e','#181a0e','#060703'],'#d2d89c'],feather:[['#34333c','#1a1920','#07070a'],'#e8e6f2'],wax:[['#3a3630','#1d1b18','#080706'],'#f0ead8'],ash:[['#353437','#1b1a1c','#070708'],'#e0a07e'],alive:[['#22361f','#111b0f','#040804'],'#b2d49a'],glass:[['#22363a','#111b1d','#040809'],'#c2dede']};
const f=A.f,M=A.mw||{},PH=A.PH||((c,L)=>`<g class="${c}">${L.join('')}</g>`),Dust=A.dust||(()=>''),Ink=M.ink||(()=>''),cap=A.cap||((n)=>n);
/* matte grains: irregular facets, no gloss (stone crystals, rust scale) */
function grains(seed,n,b,r0,r1,col,op=.5){const r=A.rng(seed);let o='';for(let i=0;i<n;i++){const x=b[0]+r()*(b[2]-b[0]),y=b[1]+r()*(b[3]-b[1]),R=r0+r()*(r1-r0),k=5+Math.floor(r()*3);let d='';
  for(let j=0;j<k;j++){const a=j/k*6.283+r()*.5,rr=R*(.7+r()*.4);d+=(j?'L':'M')+f(x+Math.cos(a)*rr)+' '+f(y+Math.sin(a)*rr*.8)}
  o+=`<path d="${d}Z" fill="${col}" fill-opacity="${f(op*(.25+r()*.35))}" stroke="${col}" stroke-opacity="${f(op*.8)}" stroke-width="1.4" stroke-linejoin="round"/>`}return o}
function matArt(s,n){const mw=s.mwv||{mat:'stone',depth:1},m=PALM[mw.mat]?mw.mat:'stone',d=mw.depth,[bg,gl]=PALM[m],seed=(BL.MATS.indexOf(m)+1)*97+d*13;
  const r=A.rng(seed);let o=A.mdefs(bg,gl)+A.mbase([[800,470,440,.42],[480,330,240,.2],[1140,640,260,.18]]);
  const k=d>=2?1.6:1,B=[260,170,1340,840];
  switch(m){
   case'wood':{let g='<g fill="none" class="mdr">';for(let i=0;i<14;i++)g+=`<ellipse cx="800" cy="${f(1500-i*8)}" rx="${f(260+i*70)}" ry="${f(900+i*60)}" stroke="${i%3?'#6a4a30':'#a8784a'}" stroke-width="${f(2+r()*6)}" opacity="${f(.22+r()*.26)}"/>`;o+=g+'</g>';
    let v='<g fill="none" stroke="#c89a64" stroke-linecap="round" opacity=".22">';for(let i=0;i<6;i++){const x=360+i*176+(r()-.5)*40;v+=`<path d="M${f(x)} 900C${f(x-20)} 640 ${f(x+24)} 420 ${f(x-6)} 170" stroke-width="${f(10+r()*12)}"/>`}o+=v+'</g>';
    for(let i=0;i<6;i++)o+=Dust(360+i*176,250,40,560,f(3*k),{seed:seed+i,col:'#ffd8a0'});
    if(d>=2)o+=A.fractal(seed,800,880,150,-90,6,'#e8c088',2.2,.35);break}
   case'stone':{o+=grains(seed,f(26*k),B,16,44,'#a8a2b0',.55);
    const L=[];for(let i=0;i<cap(f(40*k),64,32);i++)L.push(`<circle cx="${f(B[0]+r()*(B[2]-B[0]))}" cy="${f(B[1]+r()*(B[3]-B[1]))}" r="${f(1+r()*2.2)}" fill="${['#f0e4d8','#e8c8c0','#c8d0d8'][i%3]}"/>`);
    o+=PH('tw',L,4,seed,4,4)+A.fractal(seed+1,330,800,110,-60,6,'#a8c090',2,.4,40)+A.fractal(seed+2,1260,250,100,120,5,'#d4a070',2,.3,44);if(d>=2)o+=A.breathe(800,470,170,'#c9c4cc',3,.3);break}
   case'water':{let w='';for(let i=0;i<cap(f(9*k),14,8);i++){const x=B[0]+r()*(B[2]-B[0]),y=B[1]+r()*(B[3]-B[1]),a=f(r()*360),L=18+r()*16;
      w+=`<g class="bkrow" style="animation-delay:-${f(r()*9)}s;animation-duration:${f(7+r()*6)}s"><g transform="translate(${f(x)} ${f(y)}) rotate(${a})"><ellipse rx="${f(L)}" ry="${f(L*.4)}" fill="#a8d0dc" opacity=".2" stroke="#cfe6ec" stroke-opacity=".5"/><path d="M${f(-L*.2)} ${f(-L*.4)}l-6 -12M${f(L*.2)} ${f(-L*.4)}l6 -12M${f(-L*.2)} ${f(L*.4)}l-6 12M${f(L*.2)} ${f(L*.4)}l6 12" stroke="#cfe6ec" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/></g></g>`}
    o+=A.rods(seed,f(10*k),B,'#9cc4a0',40,{})+w+A.bubs(seed+3,f(6*k),B,4,12,'#cfe6ec');if(d>=2)o+=A.breathe(800,470,200,'#a8d0dc',3,.3);break}
   case'earth':{for(let i=0;i<f(26*k);i++){const x=B[0]+r()*(B[2]-B[0]),y=B[1]+r()*(B[3]-B[1]),R=10+r()*26;o+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R*1.2)}" ry="${f(R)}" fill="#5a3e28" opacity="${f(.4+r()*.3)}"/>`}
    o+=A.hyph(seed,f(8*k),[200,200,1400,800],'#efe2c4',2,1)+(M.milk?M.milk(seed,{n:f(6*k),box:B,col:'#d8b884',op:.7}):'');if(d>=2)o+=A.fractal(seed,800,160,160,90,6,'#d8b884',2,.35);break}
   case'metal':{o+=grains(seed,f(30*k),B,10,30,'#b8683a',.6);
    const L=[];for(let row=0;row<4;row++)for(let i=0;i<7;i++){const x=f(470+i*96+row*24+(r()-.5)*40),y=f(290+row*96+(r()-.5)*40);L.push(`<path d="M${x} ${y-12}l10 12l-10 12l-10 -12z" fill="#e0b090" opacity=".5"/>`)}
    o+=PH('tw',L,4,seed,5,5)+Ink(seed,{n:f(14*k),box:B,col:'#c07040'});if(d>=2)o+=A.kaleido(`<path d="M800 300l30 60l-30 60l-30 -60z" fill="#d49a6c" opacity=".28"/>`,8);break}
   case'fibre':{const L=[];for(let i=0;i<10;i++){const y=f(200+i*62+r()*30);L.push(`<path d="M-20 ${y}C400 ${f(y-60+r()*120)} 1200 ${f(y-60+r()*120)} 1620 ${y}" stroke="#e6d8b8" stroke-width="${f(3+r()*5)}" opacity="${f(.22+r()*.3)}" fill="none"/>`)}
    o+=PH('sway',L,3,seed,8,8)+A.bubs(seed,f(8*k),B,3,9,'#fff0d4','still');break}
   case'seed':o+=A.phyllo(800,470,d>=2?300:220,d>=2?180:120,['#d2d89c','#d8c088','#a8c090'],.32)+(M.seed?M.seed(seed,{x:760,y:600,s:d>=2?1.5:1.1,col:'#dfe4b0'}):'');break;
   case'ash':o+=grains(seed,f(18*k),B,6,18,'#b8b4b8',.45)+Ink(seed,{n:f(26*k),box:[200,150,1400,760],col:'#e0dcd8'})+`<g class="bkember" style="animation-duration:${d>=2?6:5}s">${A.glowAt(800,600,f(150*k),.85)}<circle cx="800" cy="600" r="${f(14*k)}" fill="#ff9a5a" opacity=".55"/><circle cx="800" cy="600" r="${f(6*k)}" fill="#ffd8a8"/></g>`+A.sparks(seed,800,600,200,f(4*k),'#f0b080');break;
   case'alive':o+=(M.apple?M.apple(seed,{box:B,col:'#9cc488',size:d>=2?90:64}):'')+(()=>{let g='';for(let i=0;i<cap(f(6*k),10,6);i++){const x=360+r()*880,y=260+r()*500;g+=`<g transform="translate(${f(x)} ${f(y)})"><g class="bkspin" style="animation-duration:${f(20+r()*20)}s">${[0,1,2,3].map(j=>`<circle cx="${f(Math.cos(j*1.57)*16)}" cy="${f(Math.sin(j*1.57)*16)}" r="4" fill="#8ac070" opacity=".6"/>`).join('')}</g></g>`}return g})();break;
   case'feather':{/* the rachis on a long diagonal, barbs off both sides, the far ones swaying; at depth 2 the hooklets show */
    const L=[];for(let i=0;i<cap(f(26*k),40,22);i++){const t=i/(f(26*k)-1),x=300+t*1000,y=780-t*560,Lb=120+Math.sin(t*3.1)*90;
      L.push(`<path d="M${f(x)} ${f(y)}Q${f(x-Lb*.5)} ${f(y-Lb*.2)} ${f(x-Lb*.9)} ${f(y-Lb*.75)}M${f(x)} ${f(y)}Q${f(x+Lb*.25)} ${f(y-Lb*.45)} ${f(x+Lb*.55)} ${f(y-Lb*1)}" stroke="#d8d6e6" stroke-width="${f(2+r()*2.5)}" opacity="${f(.25+r()*.3)}" fill="none" stroke-linecap="round"/>`)}
    o+=`<path d="M260 820Q800 520 1360 180" stroke="#e8e6f2" stroke-width="10" stroke-linecap="round" opacity=".5" fill="none"/>`+PH('sway',L,4,seed,9,8);
    if(d>=2){let h='<g stroke="#e8e6f2" stroke-width="1.6" fill="none" opacity=".45">';for(let i=0;i<40;i++){const x=320+r()*960,y=200+r()*560;h+=`<path d="M${f(x)} ${f(y)}l8 -6q4 -3 2 2"/>`}o+=h+'</g>'}
    o+=A.bubs(seed,f(5*k),B,3,8,'#f4f2fa','still');break}
   case'wax':{/* smooth pale layers, and a thumbprint whorl pressed in; the worn end flaking at depth 2 */
    for(let i=0;i<8;i++)o+=`<path d="M200 ${f(260+i*70)}Q800 ${f(230+i*70+(r()-.5)*40)} 1400 ${f(270+i*70)}" stroke="${i%2?'#e8e0cc':'#cfc6b2'}" stroke-width="${f(30+r()*20)}" opacity="${f(.06+r()*.08)}" fill="none"/>`;
    let w='<g fill="none" stroke="#f0ead8" stroke-linecap="round" class="mdr">';for(let i=1;i<14;i++)w+=`<path d="M${f(800-i*16)} ${f(480+i*3)}A${f(i*17)} ${f(i*13)} 0 1 1 ${f(800+i*16)} ${f(476)}" stroke-width="${f(2.4-i*.08)}" opacity="${f(.5-i*.025)}"/>`;o+=w+'</g>';
    if(d>=2)o+=grains(seed,f(14*k),[240,160,700,520],6,16,'#f4eee0',.5)+A.breathe(800,470,230,'#f0ead8',3,.25);break}
   case'glass':o+=(M.egg?M.egg(seed,{x:800,y:480,r:d>=2?230:170,col:'#c2dede'}):'')+`<g class="bkrow" style="animation-duration:14s"><path d="M380 260L560 220L1240 700L1060 740Z" fill="#e8f4f4" opacity=".05"/></g>`+A.bubs(seed,f(5*k),B,4,10,'#e8f4f4','still');if(d>=2)o+=A.breathe(800,480,260,'#c2dede',3,.3);break;
  }
  return o+A.mlens}
/* the tiny homestead: the same picture from every material, as things are right now. Drawn in the middle band a phone shows,
   below the top buttons: lit windows once the fire is lit, a wisp of smoke, the animals as specks, the season's tint */
function tinyArt(s){const m=BL.mini(),r=A.rng(77);
  let o=A.mdefs(['#1e2a1a','#0e140c','#040604'],'#ffe2a0')+`<rect width="1600" height="900" fill="url(#mbg)"/>`;
  let sea='fall';try{sea=BL.season?BL.season(s):(s.season||'fall')}catch(e){}
  const snow=!!m.snow||sea=='winter';
  const gcol=snow?'#b8bcc8':sea=='fall'?'#5e5430':sea=='summer'?'#4a6230':'#40622e';
  const tint=snow?'#c8ccd8':sea=='fall'?'#c89048':sea=='summer'?'#d8d088':'#a8d090';
  o+=`<g transform="translate(800 505) scale(.62) translate(-800 -480)"><g class="mbreathe">`;
  o+=`<ellipse cx="800" cy="470" rx="600" ry="390" fill="${tint}" opacity=".06"/><ellipse cx="800" cy="470" rx="560" ry="360" fill="${gcol}" opacity=".9"/>`;
  for(let i=0;i<60;i++)o+=`<circle cx="${f(300+r()*1000)}" cy="${f(160+r()*620)}" r="${f(1+r()*2.5)}" fill="${snow?'#ffffff':'#9ab870'}" opacity="${f(.15+r()*.3)}"/>`;
  /* the ridge of trees round the edge */
  const tc=snow?'#56645e':sea=='fall'?(/^#/.test(m.trees||'')?m.trees:'#a8682c'):'#1e3a1c';
  for(let i=0;i<40;i++){const a=i/40*6.283,x=800+Math.cos(a)*(520+r()*40),y=470+Math.sin(a)*(330+r()*30);o+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(18+r()*14)}" fill="${tc}" opacity=".88"/><circle cx="${f(x-5)}" cy="${f(y-6)}" r="${f(8+r()*6)}" fill="${tint}" opacity=".12"/>`}
  /* paths, the ditch, the pond */
  o+=`<path d="M560 700C640 600 700 560 780 560S900 460 920 400M780 560C760 480 700 450 660 440" stroke="#d8c8a0" stroke-width="8" fill="none" opacity=".42"/>`;
  o+=`<path d="M1240 220C1120 330 1040 420 980 560S700 640 560 640" stroke="${m.water?'#bfe2f0':'#4a6a7a'}" stroke-width="${m.water?6:3}" fill="none" opacity="${m.water?.8:.5}"/>`;
  o+=`<ellipse cx="520" cy="640" rx="96" ry="50" fill="#1a3448"/><ellipse cx="510" cy="630" rx="62" ry="20" fill="#6a90b0" opacity=".35"/>`;
  {const L=[];for(let i=0;i<8;i++)L.push(`<circle cx="${f(450+r()*140)}" cy="${f(615+r()*50)}" r="1.6" fill="#fff"/>`);o+=PH('tw',L,3,7,3.4,3)}
  /* the garden beds */
  const g=Math.max(0,Math.min(3,+m.green||0));for(let i=0;i<6;i++){const x=960+(i%3)*46,y=600+Math.floor(i/3)*38;o+=`<rect x="${x}" y="${y}" width="38" height="28" rx="4" fill="${['#4a3a28','#5a6a32','#62903c','#7cb04a'][g]}"/>`}
  /* the barn and the house, with their windows */
  const lit=!!s.lit||!!m.lamp;
  o+=`<g transform="rotate(-8 900 380)"><rect x="846" y="336" width="118" height="80" fill="#6e2a20"/><path d="M846 376h118" stroke="#3a120c" stroke-width="3"/><rect x="896" y="392" width="18" height="24" fill="${lit?'#f0c070':'#2a0e08'}" opacity="${lit?.85:1}"/></g>`;
  o+=`<circle cx="650" cy="430" r="48" fill="#4a6230"/><circle cx="650" cy="430" r="32" fill="#56743a" opacity=".7"/>`;
  [[632,446],[668,446]].forEach(([x,y])=>{o+=`<rect x="${x-6}" y="${y-6}" width="12" height="12" rx="2" fill="${lit?'#ffd590':'#1c2414'}"/>`});
  if(lit&&A.lamp)o+=A.lamp(650,446,70,.8);
  /* the fire ring, and its smoke */
  for(let i=0;i<9;i++){const a=i/9*6.283;o+=`<circle cx="${f(780+Math.cos(a)*18)}" cy="${f(560+Math.sin(a)*11)}" r="3.8" fill="#8a8478"/>`}
  if(m.fire){o+=A.glowAt(780,558,64,.95)+`<circle cx="780" cy="558" r="6" fill="#ffcf70"/>`+A.sparks(4,780,550,30,4)}
  if((m.smoke||m.fire)&&A.smokeWisp)o+=A.smokeWisp(780,540,1.1,{n:2,op:.3,lean:30});
  if(m.smoke&&A.smokeWisp)o+=A.smokeWisp(668,392,.8,{n:2,op:.25,lean:24,seed:9});
  /* the animals, as specks: goats by the barn or out on the hill, hens in the yard, and the stag at the edge while it lives free */
  const spk=(x,y,c,R=4.5)=>`<circle cx="${x}" cy="${y}" r="${R}" fill="${c}"/><circle cx="${x}" cy="${y+3}" r="${R}" fill="#000" opacity=".18"/>`;
  if(m.goats=='out')o+=`<g class="bkglob" style="animation-duration:22s">${spk(1010,460,'#e8dcc0')+spk(1028,472,'#d8c8a8')+spk(1046,458,'#ece2cc',3.6)}</g>`;
  else o+=spk(930,430,'#e8dcc0',3.6)+spk(944,436,'#d8c8a8',3.6);
  o+=`<g class="bkglob" style="animation-duration:18s;animation-delay:-6s">${spk(840,470,'#e8d8b8',2.6)+spk(852,478,'#c89060',2.6)+spk(832,482,'#f0e8d8',2.4)}</g>`;
  if(m.stag)o+=`<g class="tw" style="animation-duration:5s">${spk(1230,380,'#f4efe4',4.2)}</g>`;
  /* the things you set down, one pixel each, near the place they were left */
  const ih=Object.entries(s.items||{}).filter(([k,v])=>Array.isArray(v.at));
  ih.forEach(([k,v],i)=>{const p=(BL.__places&&BL.__places[v.at[0]])||{};const d=p.dot||[700+(A.rng(i+3)()*200),480+(A.rng(i+9)()*120)];o+=`<circle cx="${f(d[0]+(v.at[1]-800)/60)}" cy="${f(d[1]+(v.at[2]-700)/60)}" r="2" fill="#fff4d8"/>`});
  o+='</g></g>';
  if(snow)o+=A.snow(5,24,420,1180,'#ffffff',.6);
  else if(sea=='fall'&&A.leafFall)o+=A.leafFall(78,4,{x0:460,x1:1140,y0:150});
  return o+A.mlens}
Object.assign(ART,{bl_mat:matArt,bl_tiny:tinyArt});
MIC.add('bl_mat');MIC.add('bl_tiny');
HS.ext({micro:['bl_mat','bl_tiny'],beds:{
  bl_mat:k=>{const m=(k.S.mwv||{}).mat;k.hush(.06,m=='water'?520:m=='stone'?240:320);k.hum(m=='metal'?78:m=='glass'?130:60,.01);
    if(m=='water'||m=='glass')k.every([1.5,4],()=>k.bub(k.R(.008,.02),k.R(-.7,.7)));else k.crackle(4,.006,0,5000);return 3},
  bl_tiny:k=>{k.hush(.05,300);k.wind(.03,400);k.every([8,16],()=>k.chime(k.R(.006,.012),k.R(-.6,.6),true));return 4}}});
})();
