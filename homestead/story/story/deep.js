/* Homestead story file: deep (small-world journeys added in the deepening pass).
 Node ids, art keys and state fields start with deep_. Everything lives inside this block.
 Three journeys, each with a LEARN path and a BECOME path that meet at the same rising node:
  - inside an egg held to the lantern   (opens from animals_megg; art animals_vegg)
  - inside the grain of a green log      (opens from hearth_fgreen and arc_askwood; art deep_mgrain)
  - inside the jar of settling earth     (opens from housewalk; art deep_mjar)
 Book sources: "Water-glassing eggs", "Dry wood only", "ALL THE TREES ARE ONE TREE", "The jar test", "Cob". */
(()=>{
const A=HS.art,f=A.f,rng=A.rng;
const been=(s,k)=>(s.been||[]).includes(k);
const learned=(s,p)=>been(s,p+'l1');

/* ================= art: three small worlds, luminous and a little strange =================
 Painted from the shared kit and the dream kit. Every world has at least three slow moving layers grown from what is
 really there (water climbing a hall, grains falling at their own speeds, pores breathing), a pool of light whose colour
 drifts (the same shape in three hues crossfading, opacity only), and on the BECOME paths the pattern underneath shows:
 rings in rings, a turning seed head, threads of light. Counts are halved on narrow screens. Kit classes only, so reduced
 motion and a hidden page stop everything. */
const C={ember:'#ff9a3c',saffron:'#ffc15a',rose:'#e0526b',plum:'#5a2a6e',verd:'#2fa58a',lichen:'#bcd04a',aspen:'#f2c33a',glacier:'#8fd3ff',ultra:'#2b3aa8',teal:'#3fe0c5',violet:'#b48cff'};
const cap=n=>{let k=1;try{k=innerWidth<500?.55:1}catch(e){}return Math.max(1,Math.round(n*k))};
const rg=(id,c,o0=.9)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o0}"/><stop offset=".35" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
/* one pool of light whose hue drifts: the same shape in each colour, crossfading slowly */
const hue=(id,x,y,rx,ry,cols,op=.35,dur=36)=>`<g opacity="${op}">`+cols.map((c,i)=>rg(id+i,c)+`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id+i})" class="mpulse" style="animation-duration:${dur}s;animation-delay:-${f(i*dur/cols.length)}s"/>`).join('')+'</g>';
/* a bead of light running along a path (the kit's dflow moves the dash) */
const flow=(d,col,w,op,dur,delay,len=170)=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${len} ${1700-len}" opacity="${op}" class="dflow" style="animation-duration:${f(dur)}s;animation-delay:-${f(delay)}s"/>`;
/* small sharp points of light that come and go */
const glints=(seed,x0,x1,y0,y1,n,cols,r0=1.4)=>{const r=rng(seed);let o='';n=cap(n);for(let i=0;i<n;i++){const x=f(x0+r()*(x1-x0)),y=f(y0+r()*(y1-y0)),c=cols[i%cols.length],R=f(r0+r()*r0);
  o+=`<g class="mpulse" style="animation-delay:-${f(r()*9)}s;animation-duration:${f(5+r()*7)}s"><circle cx="${x}" cy="${y}" r="${f(R*5)}" fill="${c}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${R}" fill="#fffaf0"/></g>`}return o};
/* light falling from above: soft beams from one point, breathing */
const beams=(id,x,y,n,len,spread,dir,col,op=.5,seed=1)=>{const r=rng(seed);let o=`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${len}"><stop offset="0" stop-color="${col}" stop-opacity=".55"/><stop offset=".6" stop-color="${col}" stop-opacity=".14"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><g opacity="${op}">`;
  for(let i=0;i<n;i++){const a=(dir+(n>1?i/(n-1)-.5:0)*spread+(r()-.5)*5)*Math.PI/180,w=.03+r()*.04;
   o+=`<path d="M${x} ${y}L${f(x+Math.cos(a-w)*len)} ${f(y+Math.sin(a-w)*len)}L${f(x+Math.cos(a+w)*len)} ${f(y+Math.sin(a+w)*len)}Z" fill="url(#${id})" class="ray" style="animation-delay:-${f(r()*12)}s;animation-duration:${f(9+r()*8)}s"/>`}
  return o+'</g>'};
/* things that fall, each at its own speed (the kit's snow fall, from the top of the frame) */
const fall=(seed,n,x0,x1,dur,shape)=>{const r=rng(seed);let o='';n=cap(n);for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),y=r()*100-40;
  o+=`<g class="snow" style="animation-delay:-${f(r()*dur)}s;animation-duration:${f(dur*(.8+r()*.4))}s">${shape(x,y,r,i)}</g>`}return o};

const ART={
 /* the long water-halls of a log, seen from inside the grain: water climbs them as light, rings seam the years,
    and down at the roots the threads between trees carry their slow gold messages */
 deep_mgrain:(s,n)=>{const d=n.d||0,k=n.k||'',r=rng(911),become=/grb/.test(k);
  let o=A.mdefs(['#83502a','#33190e','#0a0504'],'#ffcf7a')+A.mbase([[800,420,660,.38],[260,760,300,.28],[1340,200,280,.25]]);
  /* the years, seen end-on: rings in rings, pale quick spring and dark close summer, breathing */
  o+=`<g opacity="${become?.55:.22}"><g class="mbreathe" style="animation-duration:11s">`;for(let i=0;i<9;i++)o+=`<circle cx="800" cy="450" r="${60+i*62}" fill="none" stroke="${i%2?'#3a1e0e':'#f4cf8a'}" stroke-width="${i%2?22:9}" opacity="${i%2?.5:.35}"/>`;o+='</g></g>';
  o+=hue('dgh',800,450,760,420,[C.saffron,C.rose,C.lichen],.42,34);
  const xs=[];
  for(let i=0;i<15;i++){const x=40+i*110+(r()-.5)*20,w=56+r()*26;xs.push(x+w/2);o+=`<rect x="${f(x)}" y="-40" width="${f(w)}" height="980" rx="${f(w/2)}" fill="#3a1d0f" fill-opacity=".58" stroke="#f0b870" stroke-opacity="${f(.2+r()*.22)}" stroke-width="2"/><rect x="${f(x+w*.18)}" y="-40" width="${f(w*.16)}" height="980" fill="#ffe2a8" opacity=".07"/>`}
  /* water climbing the halls, as light: green where it still remembers leaves, gold where it remembers sun */
  const fc=[C.lichen,C.saffron,C.teal,C.aspen];for(let i=0;i<cap(9);i++){const x=xs[(i*5+2)%xs.length];o+=flow(`M${f(x)} 960V-60`,fc[i%4],i%3?3:5,.55,9+i*1.7,i*2.3,120)}
  for(let i=0;i<7;i++){const y=60+i*130;o+=`<path class="mdr" style="animation-duration:${f(14+i*2)}s" d="M0 ${y}Q400 ${y-26} 800 ${y}T1600 ${y}" stroke="${i%2?'#f0c890':'#ffe0a0'}" stroke-width="${i%2?1.5:3}" fill="none" opacity="${i%2?.25:.42}"/>`}
  o+=A.bubs(912,cap(d==1?28:18),[60,80,1540,880],5,16,'#fff0d0');
  o+=glints(914,40,1560,40,860,14,[C.saffron,C.lichen,C.rose]);
  if(d==2){
   /* down at the roots: roots meeting roots, and threads of light passing from one to the next */
   o+=A.hyph(913,9,[100,620,1500,880],'#f0c070',2);
   [[260,2],[800,3],[1340,4]].forEach(([x,sd])=>{o+=A.fractal(915+sd,x,560,110,90,6,C.saffron,2.6,.42,34)});
   o+=A.lightLines(916,4,700,880,[C.saffron,C.teal,C.lichen,C.aspen],.5,2.4);
   /* a child's drawing, remembered: white trees with eyes, one long line joining their feet */
   o+='<g opacity=".3">';[220,520,800,1080,1380].forEach((x,i)=>{o+=`<path d="M${x-14} 470V150Q${x} 128 ${x+14} 150V470" fill="#f4efe4"/><path d="M${x-9} ${330+i*9}q9 -7 18 0q-9 7 -18 0Z" fill="#1a120c"/><g class="mpulse" style="animation-duration:${13+i*3}s;animation-delay:-${i*2.6}s"><path d="M${x-8} ${222+i*18}q8 -6 16 0q-8 6 -16 0Z" fill="#1a120c"/><circle cx="${x}" cy="${222+i*18}" r="1.6" fill="#ffe0a0"/></g>`});
   o+=`<path d="M180 478Q500 500 800 476T1420 480" stroke="#8a5a2a" stroke-width="7" fill="none" stroke-linecap="round"/></g>`+flow('M180 478Q500 500 800 476T1420 480',C.saffron,4,.8,12,0,220)}
  return o+A.mlens},

 /* a jar of shaken earth: sand dropping like hail, silt like snow, the clay a cloud that won't decide;
    light from the sill comes down through it, and every grain is a small coloured stone */
 deep_mjar:(s,n)=>{const d=n.d||0,k=n.k||'',become=/jrb/.test(k);
  let o=A.mdefs(['#8a6640','#3c2a1a','#0e0b08'],'#ffd9a0')+A.mbase([[800,380,700,.34],[1200,700,300,.22]]);
  o+=beams('djb',980,-120,6,1100,46,100,'#fff0c8',d>=1?.75:.55,924);
  /* the clay cloud, glowing in earth colours that drift: ochre, rosehip, plum */
  o+=hue('djh',800,d>=1?560:420,820,d>=1?220:380,['#d8954a',C.rose,'#8a4ab0'],d>=1?.3:.42,28);
  if(d>=1){
   const L=[[770,130,'#c8a878','#e8d2a8'],[720,56,'#7a6650','#a89276'],[692,30,'#4a3428','#6a4a3a']];
   L.forEach(([y,h,c0,c1],i)=>{o+=`<linearGradient id="djl${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c0}"/></linearGradient><rect x="0" y="${y}" width="1600" height="${h}" fill="url(#djl${i})" opacity="${i==2?.8:.65}"/>`});
   /* the clay skin catches the light like oil on a puddle */
   o+=`<g opacity=".55"><path class="mpulse" style="animation-duration:14s" d="M0 692Q400 686 800 692T1600 690" stroke="${C.teal}" stroke-width="3" fill="none"/><path class="mpulse" style="animation-duration:14s;animation-delay:-7s" d="M0 694Q400 700 800 694T1600 694" stroke="${C.rose}" stroke-width="3" fill="none"/></g>`;
   o+=glints(925,20,1580,780,890,12,['#fff4dc',C.saffron,'#ffd0e0']);
   if(d==2||become)o+=A.breathe(800,700,180,C.saffron,3,.35)}
  /* falling: sand fast and faceted (quartz, feldspar, mica, a dark green), silt slow, clay slowest of all */
  const gem=['#f4efe4','#f0b8a0','#f2c33a','#4a8a6a','#e8d8c0'];
  o+=fall(926,d>=1?4:12,60,1540,d>=1?10:7,(x,y,r,i)=>{const R=9+r()*14,c=gem[i%gem.length];return `<path d="M${f(x)} ${f(y-R)}L${f(x+R*.8)} ${f(y-R*.1)}L${f(x+R*.3)} ${f(y+R*.9)}L${f(x-R*.7)} ${f(y+R*.4)}Z" fill="${c}" opacity=".85"/><path d="M${f(x)} ${f(y-R)}L${f(x+R*.3)} ${f(y+R*.9)}" stroke="#fff" stroke-width="1.2" opacity=".55"/>`});
  o+=fall(927,d>=1?6:16,40,1560,d>=1?30:22,(x,y,r)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.6+r()*2.2)}" fill="#f4e2c0" opacity=".75"/>`);
  o+=fall(928,d==2?4:10,40,1560,60,(x,y,r)=>`<circle cx="${f(x)}" cy="${f(y)}" r="${f(9+r()*10)}" fill="#e0a070" opacity=".12"/>`);
  o+=A.cells(921,d>=1?8:18,[80,60,1520,d>=1?660:840],10,26,'#f0d8b0',{nuc:0,cls:'mdr'});
  o+=A.bubs(922,cap(d==2?12:22),[40,40,1560,d>=1?650:860],2,7,'#fff0d4','mdr');
  if(become)o+=A.phyllo(800,d==2?460:420,300,cap(150),[C.saffron,'#f4efe4',C.rose],.16);
  return o+A.mlens},

 /* inside the egg (lifted from the hen house's lantern view, then deepened): a curved sky of shell full of breathing
    doors, the clear in its bands, two twisted cords, and the gold hung in the middle like a slow sun */
 deep_vegg:(s,n)=>{const k=n.k||'',r=rng(931),wall=/egl/.test(k),seed=/egb2/.test(k),become=/egb/.test(k);
  let o=A.mdefs(['#7e5a2e','#33221a','#0e0a0c'],'#ffe2a0')+A.mbase([[800,450,700,.42],[300,450,260,.35]]);
  /* the shell, from inside: pearl light along its curve, drifting through pearl colours */
  o+=`<ellipse cx="800" cy="450" rx="700" ry="520" fill="#f6eee0" opacity=".07"/>`+hue('deh',800,450,720,540,[C.glacier,'#ffd0e8',C.lichen],.28,40);
  o+=`<ellipse cx="800" cy="450" rx="660" ry="490" fill="none" stroke="#fff4e0" stroke-width="3" opacity=".38"/><ellipse cx="800" cy="450" rx="600" ry="440" fill="none" stroke="#fff4e0" stroke-width="1.5" opacity=".2"/>`;
  /* the doors: pores in the shell, breathing; on the wall path there are more of them, and the air comes through */
  const np=cap(wall?44:26);for(let i=0;i<np;i++){const a=i/np*6.283+r()*.08,x=800+Math.cos(a)*660,y=450+Math.sin(a)*490;
   o+=`<g class="mpulse" style="animation-delay:-${f(r()*6)}s;animation-duration:${f(4.6+r()*2)}s"><circle cx="${f(x)}" cy="${f(y)}" r="${wall?9:6}" fill="${i%3?C.saffron:C.glacier}" opacity=".35"/><circle cx="${f(x)}" cy="${f(y)}" r="1.8" fill="#fffaf0"/></g>`;
   if(wall&&i%4==0)o+=flow(`M${f(x)} ${f(y)}L${f(800+Math.cos(a)*540)} ${f(450+Math.sin(a)*400)}`,'#fff6e0',2,.6,6+r()*4,r()*8,26)}
  /* the bloom: the coat over all the doors, thin as a breath on glass */
  if(wall)o+=`<g opacity=".5"><ellipse cx="800" cy="450" rx="672" ry="500" fill="none" stroke="${C.teal}" stroke-width="6" class="mpulse" style="animation-duration:9s"/><ellipse cx="800" cy="450" rx="676" ry="504" fill="none" stroke="${C.rose}" stroke-width="4" class="mpulse" style="animation-duration:9s;animation-delay:-4.5s"/></g>`;
  /* the held breath at the blunt end */
  o+=`<ellipse cx="230" cy="450" rx="110" ry="300" fill="${C.glacier}" opacity=".14"/><path d="M300 170Q200 450 300 730" stroke="#e8f0ff" stroke-width="2" fill="none" opacity=".45"/>`+A.shimmer(932,170,300,220,680,cap(8),'#e8f4ff');
  /* the clear, in bands, bending the light */
  o+=A.lightLines(933,3,180,720,[C.glacier,C.teal,'#fff0d0'],.3,1.6);
  /* two twisted cords, light winding along them */
  const cord=(x0,x1)=>{let a='',b='';for(let j=0;j<=12;j++){const t=j/12,x=x0+(x1-x0)*t,w=Math.sin(t*Math.PI*4)*9;a+=`${j?'L':'M'}${f(x)} ${f(450+w)}`;b+=`${j?'L':'M'}${f(x)} ${f(450-w)}`}return [a,b]};
  [cord(320,612),cord(988,1280)].forEach(([a,b],i)=>{o+=`<path d="${a}" stroke="#f8f0d8" stroke-width="4" fill="none" opacity=".45"/><path d="${b}" stroke="#f8f0d8" stroke-width="3" fill="none" opacity=".35"/>`+flow(a,C.saffron,3,.8,7+i*2,i*3,90)});
  /* the gold: yolk in its rings (light and dark yolk, a day and a night each), a sheen that drifts rosehip to saffron */
  o+=A.glowAt(800,450,380,.62)+`<g transform="translate(800 450)"><g class="mbreathe" style="animation-duration:${become?6:8}s">${rg('dey','#ffb040',1)}<circle r="190" fill="#f29a2c" opacity=".9"/><circle r="190" fill="url(#mcell)"/>`;
  for(let i=0;i<6;i++)o+=`<circle r="${170-i*26}" fill="none" stroke="${i%2?'#ffe08a':'#e07a24'}" stroke-width="${i%2?2:5}" opacity="${i%2?.55:.35}"/>`;
  o+=`<g opacity=".24"><circle r="190" fill="${C.rose}" class="mpulse" style="animation-duration:22s"/></g><circle r="120" fill="url(#dey)" class="mpulse" style="animation-duration:22s;animation-delay:-11s"/>`;
  /* the pale spot, small as a seed */
  o+=`<g transform="translate(-40 -120)"><circle r="18" fill="#fff8e8" opacity=".92"/><circle r="10" fill="none" stroke="#f2c070" stroke-width="2" opacity=".7"/><circle r="3" fill="#ffe0a0"/></g><ellipse cx="-70" cy="-60" rx="50" ry="20" fill="#fff" opacity=".22"/></g></g>`;
  if(seed)o+=A.breathe(760,330,46,'#fff4d8',3,.6)+A.phyllo(760,330,110,cap(90),['#fff4d8',C.saffron,C.rose],.35);
  o+=A.bubs(934,cap(14),[300,200,1300,900],4,14,'#fff8e8','mbob')+A.motes(935,200,1400,100,800,cap(14),'#fff4d8');
  if(become)o+=A.ring(12,330,`<circle r="5" fill="#fff0c8" opacity=".75"/>`)+A.ring(18,400,`<circle r="3" fill="${C.glacier}" opacity=".7"/>`,'mspinr');
  return o+A.mlens}
};

/* ================= hotspots for the new small worlds ================= */
const HOTS={
 deep_mgrain:[
  {id:'hall',label:'A long hall',at:[560,450,70,260],t:"A hall no wider than a hair, longer than you can see. All summer it carried water up to the leaves. It still remembers the way.",snd:'bub'},
  {id:'bead',label:'A bead of water',at:[1120,300,90,90],t:"A bead of water working its way out. It has been in this tree since spring. It is in no hurry to leave, and it is leaving."},
  {id:'ring',label:'The ring line',at:[800,450,300,40],t:"A seam where one year met the next: the pale quick wood of spring, then the dark close wood of late summer. You could count your way back to a seedling."}
 ],
 deep_mjar:[
  {id:'grain',label:'A falling grain',at:[620,300,80,80],t:"A grain of sand, sharp and glinting, falling past you at its own speed. It knows exactly how heavy it is.",snd:'chime'},
  {id:'cloud',label:'The fine cloud',at:[1100,240,200,110],t:"Clay, too fine to see as grains. It hangs and hangs. Patience, made of earth."},
  {id:'floor',label:'The floor',when:(s,n)=>n.d>=1,at:[800,800,500,80],t:"Sand, then silt, then a dark smooth skin of clay. Three answers, laid one on another, in the order they arrived."}
 ],
 /* the egg journey's own painting: the hen house's three touches, kept word for word, and two more */
 deep_vegg:[
  {id:'yolk',label:'The yolk',at:[800,450,190,190],t:"Gold, hung in clear water, held by two twisted cords so it never touches the walls. Everything it needs is already here.",snd:'chime'},
  {id:'air',label:'The pocket of air',at:[230,450,100,260],t:"A small held breath at the blunt end. Saved for someone who isn't here yet, for their very first breath.",snd:'bub'},
  {id:'shell',label:'The shell',at:[800,100,400,60],t:"From inside, the shell glows like a sky lit by a sun you can't see. Thin enough to let air through. Strong enough to sit on.",snd:'chime'},
  {id:'doors',label:'The doors',at:[1400,450,70,240],t:"Pores finer than any needle, a whole ring of them, each one letting in a little light. Breathing in. Breathing out."},
  {id:'cord',label:'The twisted cord',at:[1130,450,140,40],t:"A cord twisted like rope, from the gold to the end of the egg. Turn the egg and the gold turns back, slowly, the right way up.",snd:'bub'}
 ]
};

/* ================= nodes ================= */
const N={
 /* ---- inside the egg (from animals_megg) ---- */
 deep_egl1:{art:'animals_vegg',hid:1,t:["You drift out to the wall. From in here the shell is not a wall at all. It is full of doors: thousands of pores, finer than any needle, and through them, slowly, the air comes and goes.","The egg is breathing.","Over the outside of all those doors lies a coat you could never see from out there, thin as a breath on glass: the bloom. The hen laid it on last, wet, and it dried in a moment."],c:[["What takes the coat away?","deep_egl2"],["Be the held breath","deep_egb1"]]},
 deep_egl2:{art:'animals_vegg',hid:1,t:["Water does. A wash, a scrub, a wipe with a wet cloth, and the coat is gone, and every door stands open to whatever wants in.","So the keepers of eggs leave a clean egg unwashed. And when the hens lay more than anyone can eat, the old way is a crock, a lime water, the eggs set point down, everything under, the lid tight, somewhere cool and dark.",{e:"Clean, unwashed eggs: leave the bloom on. 1 ounce of pickling lime per quart of non-chlorinated water. Eggs in pointy end down, the crock closed tight. Cool, dark, the eggs always covered: they last 1 to 2 years."},{v:"Keeping is mostly not taking away what was already given."}],c:[["Rise with the air","deep_egone"]]},
 deep_egb1:{art:'animals_vegg',hid:1,t:["You let go of the outside. There is no outside. There is gold, and the clear around the gold, and the curved sky over that.","You hang, held by two twisted cords, turning a little whenever the world turns, never touching the walls.","Far off, a lantern hums. A hand holds you, warm. Its pulse comes through the shell like weather."],c:[["Listen for someone","deep_egb2"],["Ask how it keeps","deep_egl1"]]},
 deep_egb2:{art:'animals_vegg',hid:1,t:["On the face of the gold, a pale spot, small as a seed. Nothing, yet. Everything, folded.","If the warmth ever comes and stays, it will know what to do. It will draw what it needs from all around it, the gold, the clear, the air through the doors, until it has used up the whole world it was given. Then it will knock on the sky from inside.","You are not that someone. You are not not them. You are the waiting, and the warmth, and the knock that hasn't come.",{v:"Everything it will need was put here before it asked."}],c:[["Rise with the air","deep_egone"]]},
 deep_egone:{art:'animals_vegg',hid:1,t:s=>[been(s,'deep_egb1')?"You rise into the small held breath at the blunt end, and through it, and out through a thousand doors.":"You rise through the clear toward the small held breath at the blunt end, and out through the doors in the shell.","The lantern. The straw. An egg between your fingers, the colour of a field mouse, warm.",learned(s,'deep_eg')?"You don't wipe it. You set it back with the others in the front of your shirt, bloom and all.":"You lower it from the light slowly, the way you'd lower something sleeping.",{v:"A shell is not a wall. It is a skin that breathes."}],c:[["Rise back out","@from"]]},

 /* ---- inside the grain (from hearth_fgreen, arc_askwood) ---- */
 deep_gr0:{art:'deep_mgrain',hid:1,bed:'arc_mroots',where:'Inside the grain',t:s=>[s.from=='arc_askwood'?"You follow one crack in with your eyes, and then not only your eyes. The round is a wall of rings in front of you, and you go in between two of them like going in between pages.":"You lean in until the hiss is the only sound. The cut end of the log is a wall of rings in front of you, and you go in between two of them like going in between pages.","Long halls run away on every side, straight as reeds, packed side by side by the thousand.","Every one of them is wet.",{v:"A tree is mostly a way of lifting water toward the light."}],c:[["Ask where the water is going","deep_grl1"],["Lie down in one of the halls","deep_grb1"]]},
 deep_grl1:{art:'deep_mgrain',hid:1,d:1,bed:'arc_mroots',t:["Out. Slowly. While the tree stood, these halls carried water from the roots to every leaf, all day, all summer.","Now it's down, and the water has nowhere to go but out the cut ends and out through the bark, a bead at a time, into the air.","Split, stacked bark up, the wind let in between the rows, it goes faster. Faster is still a year. Two.",{e:"Dry wood, never green, never treated. Dead standing wood is usually ready here; green wood wants 1-2 years."}],c:[["And the cracks?","deep_grl2"],["Lie down in a hall","deep_grb1"]]},
 deep_grl2:{art:'deep_mgrain',hid:1,d:1,bed:'arc_mroots',t:["As the water goes, the wood draws in on itself. The rings tighten around the heart, and something has to give. Cracks open from the middle out to the bark, like the spokes of a wheel.","That's how you'll know it, out there. Grey ends. Checks running out from the heart. Light in your hand for its size.","A fire spends its first heat driving water out. Give it wet wood and it spends everything on that, and smokes, and sulks. Give it dry wood and the heat is all for you.",{v:"Wood tells you when. It opens along its own lines."}],c:[["Rise with the water","deep_grone"]]},
 deep_grb1:{art:'deep_mgrain',hid:1,bed:'arc_mroots',t:["You lie down in the long hall and let the slow water have you. It carries you up, the way it went every summer, from the dark at the roots toward the bright at the leaves.","Years go past around you, laid one over the last: the pale quick wood of spring, the dark close wood of late summer. Pale, dark, pale, dark.","Like breathing, written down."],c:[["Go down to the roots","deep_grb2"],["Ask where the water is going","deep_grl1"]]},
 deep_grb2:{art:'deep_mgrain',hid:1,d:2,bed:'arc_mroots',t:["Down at the bottom of the hall there is no bottom. The roots go on into the dark and meet other roots, and threads finer than hair run between them, out under the field to the next tree, and the next.","A child drew this once, a row of white trees with eyes and one long brown line joining all their feet. Under it, in her words, written down by someone else:",{l:"All the trees are one tree holding hands under the ground. When you're scared in the woods it's only one tree looking at you, and it's nice."},{v:"Where does a tree end?"}],c:[["Rise with the water","deep_grone"]]},
 deep_grone:{art:'deep_mgrain',hid:1,d:1,bed:'arc_mroots',t:s=>{const ax=s.from=='arc_askwood';return [ax?"You rise with the last of the water, out through a crack into cold gold air, and you are a person at a chopping block with your palm flat on a round.":"You rise with the last of the water, out through the cut end into the night, and you are a person crouched by a fire with your face near a hissing log.",learned(s,'deep_gr')?(ax?"You feel for the longest check with your fingertips. That's where it wants to open. It told you.":"You lift the green log off with a stick and set it back with its own kind. It isn't wrong. It's early."):(ax?"For a moment the whole woodpile is one long tree lying down, resting, still breathing out a little into the cold.":"You lift the green log off with a stick and lay it back on its heap. For a moment the whole woodpile is one long tree lying down, resting."),{v:"Every log is a few summers of weather, still leaving."}]},c:s=>s.from=='arc_askwood'?[["Go on","@from"]]:[["Let the fire find its heart","hearth_fheart"]]},

 /* ---- inside the jar of settling earth (from housewalk) ---- */
 deep_jr0:{art:'deep_mjar',hid:1,bed:'msoil',where:'Inside the jar',t:["You crouch at the sill and look through the glass, and keep looking, until there is no glass and you are in the water, and the water is brown, and full.","Grains hang all around you. Some as big as boulders, sharp, glinting. Some small as dust in a sunbeam. Some so fine they're less like things than like a colour.","Everything is falling. Slowly. Each at its own speed.",{v:"Someone shook this world hard, and then left it alone."}],c:[["Watch what lands first","deep_jrl1"],["Fall with them","deep_jrb1"]]},
 deep_jrl1:{art:'deep_mjar',hid:1,bed:'msoil',d:1,t:["The big grains go first. Sand. They drop past you like hail and are down in moments, a pale gritty floor.","Then silt, finer, drifting down over hours like snow on a still night.","Last of all, the clay. So fine it hangs long after everything else has settled, a cloud that won't decide. When it lands, it lands on top: a smooth dark skin over everything."],c:[["What is it saying?","deep_jrl2"]]},
 deep_jrl2:{art:'deep_mjar',hid:1,bed:'msoil',d:1,t:["Read from the bottom up, the jar is an answer. How much of this ground is sand. How much is silt. How much is clay.","Clay is the glue. Sand is the bones. Straw, later, the sinew. Earth that holds its shape when you squeeze it has clay in it. Earth that crumbles wants more.",{e:"Shake soil and water hard in a jar and let it settle for hours: sand, then silt, then clay on top. Good cob soil shows visible clay. Squeeze test: holds its shape, has clay; crumbles, too sandy; sticky and never crumbles, add sand. Test before you decide."},{v:"Earth will tell you, if you let it settle."}],c:[["Rise through the clear water","deep_jrone"]]},
 deep_jrb1:{art:'deep_mjar',hid:1,bed:'msoil',t:["You stop holding yourself up. You are a grain among grains, and you fall the way you are made to fall: not fast, not slow, exactly your own speed.","Something heavier drops away beside you. Something finer stays drifting above. Nobody is racing. Nobody is late.","The water clears as you go, because everything in it is finding its place."],c:[["Land","deep_jrb2"],["Watch what lands first","deep_jrl1"]]},
 deep_jrb2:{art:'deep_mjar',hid:1,bed:'msoil',d:2,t:["You land. Something lands on you, soft, and then more, and the weight is kind, like a blanket pulled up.","The last of the clay comes down through the dark like the end of a long day and lies over all of it, and the water above goes still and clear as a window.","You are part of a layer now. You couldn't say which grain you were. You could say, very exactly, where you belong.",{v:"Shaken hard, then left alone. That's how anything finds its layer."}],c:[["Rise through the clear water","deep_jrone"]]},
 deep_jrone:{art:'deep_mjar',hid:1,bed:'msoil',d:1,t:s=>["You rise up through water gone clear as glass, and the glass is a jar on a sill, and you are crouched by a house wall with your nose nearly touching it.",learned(s,'deep_jr')?"Sand at the bottom, a band of silt, a dark skin of clay on top. The ground under this house, answering a question somebody asked it.":"Three bands, settled, still. For a moment your own chest feels like that: the heavy things low, the water clear above them.","You lay your palm on the wall. The same earth. Shaken once, trodden, laid a course at a time and left to dry. It holds."],c:[["Go on","@from"]]}
};

/* ---- art metadata (kept apart from the node lines, which the writers own) ----
 The egg journey gets its own deepened painting; the hen house's sound bed comes along with it.
 Dream levels: entries luminous (2), BECOME paths visionary (3), LEARN paths with a card calmer (1), rising back (1). */
['deep_egl1','deep_egl2','deep_egb1','deep_egb2','deep_egone'].forEach(k=>{const v=N[k];if(v&&v.art=='animals_vegg'){v.art='deep_vegg';if(!v.bed)v.bed='animals_vegg'}});
const DREAM_AT={deep_egl1:2,deep_egl2:1,deep_egb1:3,deep_egb2:3,deep_egone:1,
 deep_gr0:2,deep_grl1:1,deep_grl2:2,deep_grb1:3,deep_grb2:3,deep_grone:1,
 deep_jr0:2,deep_jrl1:2,deep_jrl2:1,deep_jrb1:3,deep_jrb2:3,deep_jrone:1};
for(const[k,v]of Object.entries(DREAM_AT))if(N[k]&&N[k].dream==null)N[k].dream=v;

const MICRO=['deep_mgrain','deep_mjar','deep_vegg'];
HS.register({id:'deep',nodes:N,art:ART,hotspots:HOTS,micro:MICRO,
 quiet:Object.keys(N),
 skilled:['deep_egl2','deep_grl2','deep_jrl2'],
 hooks:{nightfall:s=>HS.chapterOf(s)!='ch1'?null:been(s,'deep_jr0')?"On the back sill, the jar of earth has finished settling in the dark: sand, silt, clay, and clear water over all of it.":been(s,'deep_gr0')?"Under the lean-to, the green wood goes on breathing out its summers, a bead at a time.":(been(s,'deep_egl1')||been(s,'deep_egb1'))?"In the hen house, in the straw, a shell is breathing through its thousand doors.":null}});
})();
