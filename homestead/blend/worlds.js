/* worlds.js: the engine's material worlds and the tiny homestead.
   Holding on any thing with mat:'wood' (stone, water, earth, metal, fibre, seed, ash, alive, glass) leans into a short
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
const PALM={wood:[['#4a2e18','#24150a','#080402'],'#ffcf7a'],stone:[['#3c3848','#1c1a24','#07060a'],'#d8d0ff'],water:[['#17384e','#0b1c2a','#03080e'],'#9fe6ff'],
 earth:[['#3a2414','#1c1008','#060302'],'#ffd88a'],metal:[['#4a2614','#24120a','#080402'],'#ffb070'],fibre:[['#4a4436','#24201a','#0a0806'],'#fff0c8'],
 seed:[['#2e3418','#161a0a','#050602'],'#e8ff9a'],ash:[['#3a3a3e','#1c1c20','#070709'],'#ffb08a'],alive:[['#1c3a1c','#0c1c0c','#030803'],'#a8ff9a'],glass:[['#1c3a40','#0c1c20','#030809'],'#c8fbff']};
const f=A.f;
function matArt(s,n){const mw=s.mwv||{mat:'stone',depth:1},m=PALM[mw.mat]?mw.mat:'stone',d=mw.depth,[bg,gl]=PALM[m],seed=(BL.MATS.indexOf(m)+1)*97+d*13;
  const r=A.rng(seed);let o=A.mdefs(bg,gl)+A.mbase([[800,450,440,.5],[480,300,240,.25],[1140,620,260,.22]]);
  const k=d>=2?1.7:1;
  switch(m){
   case'wood':{let g='<g fill="none" class="mdr">';for(let i=0;i<16;i++)g+=`<ellipse cx="800" cy="${f(1500-i*8)}" rx="${f(260+i*70)}" ry="${f(900+i*60)}" stroke="${i%3?'#7a5030':'#c08a50'}" stroke-width="${f(2+r()*6)}" opacity="${f(.25+r()*.3)}"/>`;o+=g+'</g>'+A.cells(seed,f(26*k),[100,80,1500,820],8,22,'#d8a868',{});if(d>=2)o+=A.fractal(seed,800,880,170,-90,6,'#ffd27a',2.4,.4);break}
   case'stone':o+=A.cells(seed,f(60*k),[60,60,1540,840],6,26,'#a8a0c0',{})+A.fractal(seed+1,320,820,120,-60,6,'#9dff9a',2,.45,40)+A.fractal(seed+2,1300,200,110,120,5,'#ffb070',2,.35,44);if(d>=2)o+=A.breathe(800,450,180,'#d8d0ff',3,.35);break;
   case'water':o+=A.bubs(seed,f(28*k),[80,80,1520,860],6,26,'#bfefff')+A.rods(seed,f(14*k),[200,160,1400,760],'#9dff9a',60,{})+A.cells(seed+3,f(10*k),[200,200,1400,700],10,30,'#7ac8ff',{});if(d>=2)o+=A.breathe(800,450,220,'#9fe6ff',3,.35);break;
   case'earth':o+=A.cells(seed,f(40*k),[60,60,1540,840],10,34,'#8a5a34',{})+A.hyph(seed,f(9*k),[100,100,1500,800],'#fff3d6',2,1);if(d>=2)o+=A.fractal(seed,800,60,180,90,6,'#ffd27a',2,.4);break;
   case'metal':o+=A.cells(seed,f(46*k),[60,60,1540,840],8,30,'#c06a34',{})+A.rods(seed,f(18*k),[160,160,1440,740],'#e8b080',40,{});if(d>=2)o+=A.kaleido(`<path d="M800 300l30 60l-30 60l-30 -60z" fill="#ffb070" opacity=".35"/>`,8);break;
   case'fibre':{let g='<g fill="none" class="mdr">';for(let i=0;i<12;i++){const y=f(120+i*60+r()*30);g+=`<path d="M-20 ${y}C400 ${f(y-60+r()*120)} 1200 ${f(y-60+r()*120)} 1620 ${y}" stroke="#efe2c0" stroke-width="${f(3+r()*5)}" opacity="${f(.25+r()*.35)}"/>`}o+=g+'</g>'+A.bubs(seed,f(12*k),[80,80,1520,820],4,12,'#fff6dc');break}
   case'seed':o+=A.phyllo(800,450,d>=2?330:240,d>=2?220:140,['#e8ff9a','#ffd27a','#9dff9a'],.5)+A.cells(seed,f(10*k),[300,200,1300,700],10,24,'#c8d880',{});break;
   case'ash':o+=A.cells(seed,f(50*k),[60,60,1540,840],6,22,'#bdbdc4',{})+A.glowAt(800,560,f(90*k),.7)+A.sparks(seed,800,600,300,f(8*k));break;
   case'alive':o+=A.cells(seed,f(36*k),[60,60,1540,840],18,40,'#6fc860',{})+A.rods(seed,f(10*k),[200,160,1400,760],'#a8ff9a',50,{});if(d>=2)o+=A.mandala(800,450,260,12,A.DWARM,seed,.22);break;
   case'glass':o+=A.bubs(seed,f(10*k),[300,200,1300,700],20,70,'#e8ffff','mbreathe')+A.cells(seed,f(14*k),[60,60,1540,840],10,30,'#9ad8e0',{});if(d>=2)o+=A.breathe(800,450,260,'#c8fbff',3,.4);break;
  }
  return o+A.mlens}
/* the tiny homestead: the same picture from every material, as things are right now */
function tinyArt(s){const m=BL.mini(),r=A.rng(77);
  let o=A.mdefs(['#1e2a1a','#0e140c','#040604'],'#ffe2a0')+`<rect width="1600" height="900" fill="url(#mbg)"/>`;
  const sea=s.season||'spring',snow=!!m.snow||sea=='winter';
  const gcol=snow?'#c8ccd8':sea=='fall'?'#6a5a2a':sea=='summer'?'#4a6a2a':'#3e6a30';
  o+=`<g class="mbreathe"><ellipse cx="800" cy="470" rx="560" ry="360" fill="${gcol}" opacity=".85"/>`;
  for(let i=0;i<70;i++)o+=`<circle cx="${f(300+r()*1000)}" cy="${f(160+r()*620)}" r="${f(1+r()*2.5)}" fill="${snow?'#ffffff':'#9ac070'}" opacity="${f(.2+r()*.4)}"/>`;
  /* the ridge of trees round the edge */
  const tc=snow?'#5a6a6a':sea=='fall'?(m.trees||'#c8822c'):'#1e3a1c';
  for(let i=0;i<40;i++){const a=i/40*6.283,x=800+Math.cos(a)*(520+r()*40),y=470+Math.sin(a)*(330+r()*30);o+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(18+r()*14)}" fill="${tc}" opacity=".9"/>`}
  /* paths, the pond, the ditch */
  o+=`<path d="M560 700C640 600 700 560 780 560S900 460 920 400M780 560C760 480 700 450 660 440" stroke="#d8c8a0" stroke-width="7" fill="none" opacity=".45"/>`;
  o+=`<path d="M1240 220C1120 330 1040 420 980 560S700 640 560 640" stroke="${m.water?'#bfe8ff':'#4a6a7a'}" stroke-width="${m.water?5:3}" fill="none" opacity="${m.water?.85:.5}"/>`;
  o+=`<ellipse cx="520" cy="640" rx="90" ry="46" fill="#1a3a5a"/><ellipse cx="510" cy="630" rx="60" ry="20" fill="#5a8ab0" opacity=".4"/>`;
  for(let i=0;i<9;i++)o+=`<circle cx="${f(450+r()*140)}" cy="${f(615+r()*50)}" r="1.4" fill="#fff" class="tw" style="animation-delay:-${f(r()*3)}s"/>`;
  /* the garden beds */
  const g=Math.max(0,Math.min(3,+m.green||0));for(let i=0;i<6;i++){const x=960+(i%3)*44,y=600+Math.floor(i/3)*36;o+=`<rect x="${x}" y="${y}" width="36" height="26" rx="3" fill="${g?['#5a4a30','#5a7a34','#6aa040','#8ac850'][g]:'#4a3a28'}"/>`}
  /* the barn and the house */
  o+=`<g transform="rotate(-8 900 380)"><rect x="850" y="340" width="110" height="74" fill="#7a2a20"/><path d="M850 377h110" stroke="#3a120c" stroke-width="3"/></g>`;
  o+=`<circle cx="650" cy="430" r="46" fill="#4a6a30"/><circle cx="650" cy="430" r="30" fill="#5a7e38" opacity=".7"/>`;
  if(m.lamp)o+=A.glowAt(676,452,36,.9)+`<circle cx="676" cy="452" r="4" fill="#ffd590"/>`;
  /* the fire ring */
  for(let i=0;i<9;i++){const a=i/9*6.283;o+=`<circle cx="${f(780+Math.cos(a)*16)}" cy="${f(560+Math.sin(a)*10)}" r="3.4" fill="#8a8478"/>`}
  if(m.fire){o+=A.glowAt(780,558,60,.95)+`<circle cx="780" cy="558" r="6" fill="#ffcf70"/>`+A.sparks(4,780,550,30,5)}
  if(m.smoke||m.fire)o+=`<g opacity=".4">${A.steam(780,548,3,30,5)}</g>`;
  /* the goats, the stag */
  if(m.goats=='out')o+=`<circle cx="1010" cy="460" r="4" fill="#e8dcc0"/><circle cx="1026" cy="470" r="4" fill="#d8c8a8"/>`;
  else o+=`<circle cx="900" cy="420" r="3" fill="#e8dcc0" opacity=".6"/>`;
  if(m.stag)o+=`<circle cx="1230" cy="380" r="4" fill="#f4efe4" opacity=".7" class="tw"/>`;
  /* the things you set down, one pixel each, near the place they were left */
  const ih=Object.entries(s.items||{}).filter(([k,v])=>Array.isArray(v.at));
  ih.forEach(([k,v],i)=>{const p=(BL.__places&&BL.__places[v.at[0]])||{};const d=p.dot||[700+(A.rng(i+3)()*200),480+(A.rng(i+9)()*120)];o+=`<circle cx="${f(d[0]+(v.at[1]-800)/60)}" cy="${f(d[1]+(v.at[2]-700)/60)}" r="1.6" fill="#fff4d8"/>`});
  if(snow)o+=A.snow(5,30,300,1300,'#ffffff',.6);
  o+='</g>';
  return o+A.mlens}
Object.assign(ART,{bl_mat:matArt,bl_tiny:tinyArt});
MIC.add('bl_mat');MIC.add('bl_tiny');
HS.ext({micro:['bl_mat','bl_tiny'],beds:{
  bl_mat:k=>{const m=(k.S.mwv||{}).mat;k.hush(.06,m=='water'?520:m=='stone'?240:320);k.hum(m=='metal'?78:m=='glass'?130:60,.01);
    if(m=='water'||m=='glass')k.every([1.5,4],()=>k.bub(k.R(.008,.02),k.R(-.7,.7)));else k.crackle(4,.006,0,5000);return 3},
  bl_tiny:k=>{k.hush(.05,300);k.wind(.03,400);k.every([8,16],()=>k.chime(k.R(.006,.012),k.R(-.6,.6),true));return 4}}});
})();
