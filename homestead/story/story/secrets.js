/* Homestead story file: secrets (the hidden layer that rewards noticing).
 Node ids, art keys and state fields start with sec_. Everything lives inside this block.
 Nothing here is announced. Each secret is found by touching the picture in a particular place, at a particular time,
 or by being still. See the list at the bottom of PLUGIN.md.

  1. The pressed pages: six loose pages in the journal's own hand, each pressed around a thing of its season, each
     telling where the next one is (gate, pond, orchard, river, fall grass, window seat). At the long table, at the end,
     you find out who wrote them, and write them.
  2. Stillness answers: wait without touching anything (about 20 seconds) in certain places and something comes closer,
     and the hand writes it in the margin. Once per place.
  3. The night everything breathes: in the first night's yard, stillness (or a habit of sitting) opens a night where
     the whole homestead breathes together.
  4. Inside the stag's breath: a small world, from the stag's breath cloud. Its verbs fade with the year: stay, soften, release.
  5. Inside the ink: a small world, from a blot on any pressed page. The words are made of old light.
  6. The cairn of your own: after the four pieces of the line are found, scratch a fifth cairn by the door.
  7. A door that was not there: the next morning, where you scratched it, a small round door. Through it, last night.
  8. The top stone: at the very end, rebuilding the last cairn, turn the top stone over.
  9. A page in a different hand: on a second round, on the road, a page from whoever came after you.
 10. The homestead answers: the yard and the night notice how you treated things.
 Owner quotes only verbatim. Found pages here are in the journal's own hand (the player's), not the family's. */
(()=>{
const A=HS.art,f=A.f,rng=A.rng,W=1600,H=900;
const been=(s,k)=>(s.been||[]).includes(k);
const pages=s=>s.sec_pg||[];
const hasPg=(s,i)=>pages(s).includes(i);
const addPg=i=>s=>{s.sec_pg=s.sec_pg||[];if(!s.sec_pg.includes(i))s.sec_pg.push(i)};
const ch=s=>HS.chapterOf(s);
const LINE="There is no me, there is no you, what are we to do, but see right through?";

/* ================= a little motion of our own: a slow shared breath, and lights that pulse as one ================= */
try{const st=document.createElement('style');st.textContent=
`.secb{transform-box:fill-box;transform-origin:50% 100%;animation:secb 7.6s ease-in-out infinite alternate}
.secbc{transform-box:fill-box;transform-origin:50% 50%;animation:secb 7.6s ease-in-out infinite alternate}
@keyframes secb{to{transform:scale(1.018)}}
.secs{animation:secs 7.6s ease-in-out infinite}
@keyframes secs{0%,100%{opacity:.12}50%{opacity:1}}
.secf{animation:secf 13s ease-in-out infinite alternate}
@keyframes secf{from{transform:translateY(0) rotate(0deg)}to{transform:translateY(-6px) rotate(.6deg)}}
@media(prefers-reduced-motion:reduce){.secb,.secbc,.secs,.secf{animation:none}.secs{opacity:.7}}`;
 document.head.appendChild(st)}catch(e){}

/* ================= small drawing helpers ================= */
const G={
 hand:'<path d="M-13 12Q-16 0-12-10M-5 9V-19M1 8V-22M7 9V-18M13 12Q17 2 20-6M-14 12Q0 24 15 12"/>',
 ring:'<circle r="12"/><circle r="2.6" fill="currentColor"/>',
 circle:'<circle r="13"/>',
 eye:'<path d="M-18 0Q0-13 18 0Q0 13-18 0Z"/><circle r="4.5"/>'
};
const gl=(k,x,y,s,col,o=.8,w=2.4)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${col}" color="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${o}">${G[k]||''}</g>`;
/* lines of handwriting: loops and humps along a baseline, never letters */
function scribble(seed,x0,x1,y0,rows,gap,col,o=.55){const r=rng(seed);let d='';
 for(let j=0;j<rows;j++){let x=x0+r()*30,y=y0+j*gap;const end=x1-(j==rows-1?r()*300:r()*60);d+=`M${f(x)} ${f(y)}`;
  while(x<end){const w=8+r()*14,h=6+r()*16,up=r()<.3?h*1.8:h;d+=`q${f(w*.5)} ${f(-up)} ${f(w)} 0`;x+=w;if(r()<.16){x+=12+r()*10;d+=`M${f(x)} ${f(y)}`}}}
 return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" opacity="${o}"/>`}

/* the pressed things, drawn about 300 wide around 0,0 */
const PRESS={
 1:()=>{let o='<path d="M-150 90Q0 10 150-100" stroke="#cfd3de" stroke-width="4" fill="none"/>';for(let i=0;i<34;i++){const t=i/34,x=-150+300*t,y=90-190*t+Math.sin(t*3)*6,l=(1-Math.abs(t-.55)*1.5)*60;
   o+=`<path d="M${f(x)} ${f(y)}q${f(-l*.3)} ${f(-l*.7)} ${f(-l*.1)} ${f(-l)}M${f(x)} ${f(y)}q${f(l*.5)} ${f(l*.4)} ${f(l*.8)} ${f(l*.5)}" stroke="${i%5?'#8f97ad':'#b9c6e6'}" stroke-width="2" fill="none" opacity=".8"/>`}return o},
 2:()=>{const r=rng(52);let o='';for(let i=0;i<22;i++){const x=(r()-.5)*220,y=(r()-.5)*140,a=r()*6.3;o+=`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a*57)})"><ellipse rx="5" ry="2.2" fill="#a68a64"/>`;
   for(let k=0;k<9;k++){const b=-.9+k*.22;o+=`<path d="M4 0q${f(14*Math.cos(b))} ${f(14*Math.sin(b))} ${f(30*Math.cos(b))} ${f(30*Math.sin(b))}" stroke="#f4efe6" stroke-width="1.1" fill="none" opacity=".75"/>`}o+='</g>'}return o},
 3:()=>{let o='';for(let i=0;i<5;i++)o+=`<ellipse cx="0" cy="-62" rx="46" ry="62" fill="#f6c2d4" opacity=".82" transform="rotate(${i*72})"/><path d="M0-10Q4-60 0-110" stroke="#e08aa8" stroke-width="1.4" fill="none" opacity=".6" transform="rotate(${i*72})"/>`;
   for(let i=0;i<14;i++){const a=i/14*6.283;o+=`<path d="M0 0L${f(Math.cos(a)*34)} ${f(Math.sin(a)*34)}" stroke="#d47a8a" stroke-width="1.4"/><circle cx="${f(Math.cos(a)*36)}" cy="${f(Math.sin(a)*36)}" r="3.4" fill="#ffd27a"/>`}return o+'<circle r="12" fill="#e9a43a"/>'},
 4:()=>`<path d="M-170 60Q-20-40 170-70Q20 0-170 60Z" fill="#7aa860" opacity=".85"/><path d="M-170 60Q0-20 170-70" stroke="#c4e08a" stroke-width="2" fill="none"/>`+[...Array(9)].map((_,i)=>{const x=-120+i*30,y=40-i*12;return `<path d="M${x} ${y}q14-10 26-26" stroke="#a6c878" stroke-width="1.2" fill="none" opacity=".7"/>`}).join(''),
 5:()=>`<path d="M0 120L-6 70Q-150 40-120-60Q-60-140 0-150Q60-140 120-60Q150 40 6 70Z" fill="#f2c33a" opacity=".92"/><path d="M0 120V-140" stroke="#ffe7a0" stroke-width="3"/>`+[...Array(6)].map((_,i)=>{const y=50-i*34,l=90-i*12;return `<path d="M0 ${y}q${-l*.5} -14 ${-l} -40M0 ${y}q${l*.5} -14 ${l} -40" stroke="#ffe7a0" stroke-width="1.6" fill="none" opacity=".75"/>`}).join(''),
 6:()=>`<circle r="92" fill="#8fd3ff" opacity=".06"/><circle r="92" fill="none" stroke="#7ea4be" stroke-width="5" opacity=".55"/><circle r="86" fill="none" stroke="#bfe8ff" stroke-width="1.5" opacity=".5"/>`+A.kaleido('<path d="M0-8V-70M0-30l-12-12M0-30l12-12M0-52l-9-9M0-52l9-9" stroke="#e6f6ff" stroke-width="1.6" fill="none" opacity=".45"/>',6,0,0),
 7:()=>`<path d="M-180 30C-120-40-80 60-20 0S80-50 120 10 170 20 190-10" stroke="#3a3044" stroke-width="5" fill="none"/><path d="M-180 30C-120-40-80 60-20 0S80-50 120 10" stroke="#6a5a78" stroke-width="1.5" fill="none" opacity=".7"/>`
};

/* ================= art ================= */
const NIGHT=A.PAL.night;
const pagePal={sky:['#120a24','#341a44','#6a2e52'],sun:'#ffb25a',far:'#3a2448',mid:'#24182e',hill:'#160f1c',ground:'#120c10',grass:'#2a3020',lite:'#ffc98a'};
const ART={
 /* a found page, held close to the eye in warm light; whatever was pressed in it glows a little */
 sec_page:(s,n)=>{const pg=n.pg||0,r=rng(700+pg);
  let o=A.defs(pagePal,`<linearGradient id="secpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6ead0"/><stop offset=".6" stop-color="#e8d4a8"/><stop offset="1" stop-color="#c9ad7c"/></linearGradient><radialGradient id="secpv" cx="50%" cy="50%" r="70%"><stop offset=".55" stop-color="#3a2410" stop-opacity="0"/><stop offset="1" stop-color="#3a2410" stop-opacity=".45"/></radialGradient>`)
   +`<rect width="${W}" height="${H}" fill="url(#sky)"/>`+A.halo(800,460,640,.7)+A.bloom(800,470,420,'#ffc15a',.35);
  o+=`<g class="secf"><g transform="rotate(${pg%2?-3:2.5} 800 450)"><rect x="372" y="92" width="856" height="724" rx="8" fill="#000" opacity=".35" transform="translate(14 18)"/><rect x="372" y="92" width="856" height="724" rx="8" fill="url(#secpg)"/>`;
  for(let y=170;y<800;y+=46)o+=`<path d="M392 ${y}H1208" stroke="#8fa6c8" stroke-width="1.2" opacity=".28"/>`;
  o+=`<path d="M1160 92L1228 160L1160 160Z" fill="#d9c294"/><path d="M1160 92L1228 160" stroke="#a88a5a" stroke-width="1.5"/>`;
  o+=scribble(710+pg,420,1160,168,pg?3:2,46,'#3b2a4a',.62)+scribble(720+pg,420,1160,672,3,46,'#3b2a4a',.5);
  o+=`<circle cx="${f(960+r()*120)}" cy="214" r="7" fill="#2a1d36" opacity=".7"/><rect x="372" y="92" width="856" height="724" rx="8" fill="url(#secpv)"/>`;
  /* the pressed thing, with a faint stain around it where it gave its colour to the paper */
  const at=pg?[800,450]:null;
  const tint=['','#5a6a90','#b8a888','#f2a8c0','#6a9850','#ffc15a','#5ab0e0','#6a5a78'];
  if(pg){o+=`<g transform="translate(${at[0]} ${at[1]}) scale(1.25)"><ellipse rx="210" ry="140" fill="${tint[pg]}" opacity=".22"/><ellipse rx="130" ry="90" fill="${tint[pg]}" opacity=".16"/><g class="secbc">${PRESS[pg]()}${PRESS[pg]().replace(/opacity="[.\d]+"/g,'opacity=".35"').replace(/stroke-width="([.\d]+)"/g,(m,w)=>`stroke-width="${w*1.8}"`)}</g></g>`}
  else [1,2,3,4,5,6].forEach((k,i)=>{if(hasPg(s,k)||!s.sec_pg)o+=`<g transform="translate(${530+(i%3)*270} ${i<3?330:590}) scale(.62)"><ellipse rx="200" ry="150" fill="${tint[k]}" opacity=".2"/><g class="secbc" style="animation-delay:-${i}s">${PRESS[k]()}</g></g>`});
  o+=gl(['eye','hand','ring','circle','eye','eye','hand','circle'][pg],1150,770,1.3,'#5a3a6a',.5);
  o+='</g></g>';
  return o+A.biolum(730+pg,14,0,W,120,H-40,['#ffd27a','#ff8ad8','#9dff9a'])+A.motes(731,0,W,100,860,10,'#ffe6b8')},

 /* inside a blot of ink: soot grains held in water, gold light between them, the strokes of letters drifting */
 sec_mink:(s,n)=>{const d=n.d||0,r=rng(741);let o=A.mdefs(['#3a2470','#120b2c','#040309'],'#c9a0ff')+A.mbase([[800,430,640,.36],[280,760,260,.25],[1330,190,280,.24]]);
  for(let i=0;i<6;i++){const y=140+i*120+(r()-.5)*40;let p=`M-40 ${f(y)}`;for(let x=-40;x<1640;x+=70)p+=`q35 ${f(-30-r()*50)} 70 0`;
   o+=`<path class="mdr" style="animation-duration:${f(16+i*3)}s" d="${p}" stroke="${i%2?'#ffd27a':'#b48cff'}" stroke-width="${f(3+r()*5)}" fill="none" stroke-linecap="round" opacity="${f(.12+r()*.16)}"/>`}
  o+=A.cells(742,d==2?12:22,[60,60,1540,840],12,38,'#8a78e0',{nuc:0,cls:'mdr'});
  if(d>=1)o+=A.hyph(743,8,[100,100,1500,800],'#ffd27a',2);
  if(d==2)o+=`<g opacity=".5">${A.kaleido('<path d="M800 430q40-90 0-170q-40 80 0 170M800 260q60-40 120-10" stroke="#ffd27a" stroke-width="3" fill="none"/>',10,800,450)}</g>`+gl('eye',800,450,3.2,'#ffe7a0',.5,1.6);
  o+=A.bubs(744,d==2?10:18,[40,40,1560,860],2,6,'#e8d8ff');
  return o+A.mlens},

 /* inside the stag's breath: beads of water each round a speck of dust, the cold, two clouds meeting */
 sec_mbreath:(s,n)=>{const d=n.d||0;let o=A.mdefs(['#46688c','#182844','#05080f'],'#d6f2ff',`<radialGradient id="secw"><stop offset="0" stop-color="#ffd8b0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd8b0" stop-opacity="0"/></radialGradient><radialGradient id="secc"><stop offset="0" stop-color="#bfe8ff" stop-opacity=".55"/><stop offset="1" stop-color="#bfe8ff" stop-opacity="0"/></radialGradient>`)
   +A.mbase([[800,450,620,.34],[1200,260,300,.2],[300,700,280,.2]]);
  o+=A.fractal(751,1560,80,120,150,5,'#bfe8ff',1.6,.3)+A.fractal(752,40,860,120,-35,5,'#bfe8ff',1.6,.28);
  if(d>=1)o+=`<g class="mbreathe"><circle cx="${d==2?690:600}" cy="450" r="330" fill="url(#secw)"/></g><g class="mbreathe" style="animation-delay:-3s"><circle cx="${d==2?910:1060}" cy="450" r="260" fill="url(#secc)"/></g>`;
  o+=A.cells(753,12,[80,80,1520,820],4,9,'#9ab8d0',{nuc:0,cls:'mdr'});
  o+=A.bubs(754,d==2?22:34,[40,40,1560,860],4,15,'#eaf8ff');
  if(d==2)o+=A.mandala(800,450,320,12,['#3fe0c5','#8fd3ff','#2b3aa8','#bfe8ff'],5,.28);
  return o+A.mlens},

 /* the first night's yard, breathing: everything swells and settles on one slow breath, the fireflies pulse as one */
 sec_nbreath:(s,n)=>{const p=NIGHT,d=n.d||0;let o=A.defs(p,A.cob)+A.skyL(p,820,560)+A.milky(9)+A.stars(260,11,480)
   +A.aurora(901,140,d?.42:.3,['#3fe0c5','#2b3aa8','#b48cff']);
  o+=`<g class="secb">${A.ridge(31,440,130,p.far)}</g>`+A.mist(470,.12,7)+`<g class="secb" style="animation-delay:-1.2s">${A.ridge(32,520,60,p.mid)}</g>`;
  o+=`<g class="secb" style="animation-delay:-2s">${A.trees(14,960,1560,540,7,'#0b0d18',.9)}</g><g class="secb" style="animation-delay:-.6s">${A.barn(1060,300,.95,true)}</g><g class="secb" style="animation-delay:-.3s">${A.house(110,360,1.05,true,!!s.stove)}</g>`;
  {const r=rng(13);let st='';for(let i=0;i<34;i++){const a=r()*6.283,q=Math.sqrt(r());st+=`<circle cx="${f(430+Math.cos(a)*q*270)}" cy="${f(790+Math.sin(a)*q*50)}" r="${f(.8+r()*1.6)}" fill="#e6ecff" opacity="${f(.3+r()*.6)}"/>`}
   o+=A.land(p,560)+`<g class="secbc"><ellipse cx="430" cy="790" rx="300" ry="62" fill="url(#wat)" opacity=".9"/>${st}</g>`}
  if(s.lit)o+=A.fire(860,690,.5,true,6);
  o+=A.grass(8,560,900,700,p.grass,6,30,1.2)+A.LDEF;
  const r=rng(77);for(let i=0;i<24;i++){const x=f(140+r()*1300),y=f(600+r()*260);o+=`<g class="secs"><circle cx="${x}" cy="${y}" r="16" fill="url(#lw)" opacity=".55"/><circle cx="${x}" cy="${y}" r="2.8" fill="#f7eab0"/></g>`}
  return o},

 /* a small round door, low in a cob wall in morning light; through it, last night */
 sec_door:(s,n)=>{const p=NIGHT,open=n.d||0;const cx=800,cy=470,R=250;
  let o=A.defs(p,A.cob+`<clipPath id="secdc"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath><radialGradient id="secdw"><stop offset="0" stop-color="#ffe0a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe0a8" stop-opacity="0"/></radialGradient>`);
  o+=`<rect width="${W}" height="${H}" fill="#8a6446"/><rect width="${W}" height="${H}" fill="url(#cob)" opacity=".7"/>`;
  const r=rng(61);for(let i=0;i<70;i++)o+=`<path d="M${f(r()*W)} ${f(r()*H)}l${f(8+r()*30)} ${f((r()-.5)*8)}" stroke="#e6c48a" stroke-width="1.5" opacity="${f(.2+r()*.3)}"/>`;
  for(let i=0;i<18;i++)o+=`<ellipse cx="${f(r()*W)}" cy="${f(r()*H)}" rx="${f(10+r()*16)}" ry="${f(5+r()*7)}" fill="#5a3e2c" opacity=".25"/>`;
  o+=A.halo(1300,120,520,.55)+A.cairn(380,700,.9,'#6a4c38','#e6c48a')+gl(s.sec_cairn&&s.sec_cairn!='bare'?s.sec_cairn:'circle',440,690,1,'#5a3a28',.6);
  /* through the door: the yard at night, the house wall, someone crouched at it */
  o+=`<g clip-path="url(#secdc)"><rect x="${cx-R}" y="${cy-R}" width="${R*2}" height="${R*2}" fill="#0c1238"/><g transform="translate(${cx-R} ${cy-R}) scale(.3125)">${A.skyL(p,800,560)}${A.milky(9)}${A.stars(200,13,520)}${A.ridge(31,440,130,p.far)}${A.land(p,560)}</g>`;
  o+=`<rect x="${cx-R}" y="${cy+20}" width="${R*2}" height="${R}" fill="#4a3628"/><rect x="${cx-R}" y="${cy+20}" width="${R*2}" height="${R}" fill="url(#cob)" opacity=".5"/>`;
  o+=`<g transform="translate(${cx+40} ${cy+150}) scale(1.4)"><ellipse cx="0" cy="40" rx="70" ry="10" fill="#000" opacity=".35"/><g class="brth"><path d="M-40 40Q-46-10-18-40Q0-56 18-40Q40-18 34 40Z" fill="#1c1a28" stroke="#9fb6ff" stroke-width="1.5" stroke-opacity=".6"/><circle cx="0" cy="-58" r="22" fill="#1c1a28" stroke="#9fb6ff" stroke-width="1.5" stroke-opacity=".6"/></g><path d="M18-30L-34-2" stroke="#1c1a28" stroke-width="12" stroke-linecap="round"/></g>`;
  o+=A.bloom(cx-10,cy+120,90,'#ffe7a0',.5)+`<g class="secs"><circle cx="${cx-30}" cy="${cy+150}" r="3" fill="#fff4d0"/></g>`+A.biolum(62,10,cx-R,cx+R,cy-R,cy+R,['#7ac8ff','#b48cff','#6ff7d8'])+'</g>';
  o+=`<circle cx="${cx}" cy="${cy}" r="${R+4}" fill="none" stroke="#3a2a1c" stroke-width="14"/><circle cx="${cx}" cy="${cy}" r="${R+22}" fill="none" stroke="#c9a46a" stroke-width="4" opacity=".6"/>`;
  /* the door itself, swung open on the left, silver old wood */
  o+=`<g transform="translate(${cx-R} ${cy}) scale(${open?.18:.34} 1)"><circle cx="-${R}" cy="0" r="${R}" fill="#6e6660"/>${[...Array(6)].map((_,i)=>`<path d="M${-2*R+40+i*80} ${-R*.9}V${R*.9}" stroke="#5c5c60" stroke-width="6"/>`).join('')}<circle cx="-${R*1.75}" cy="0" r="14" fill="#3a3438"/></g>`;
  return o+A.motes(63,0,W,0,H,12,'#ffe6b8')},

 /* the cob by the doorframe at night, four little cairns scratched in it; or, at the very end, the top stone of the cairn */
 sec_wall:(s,n)=>{const p=NIGHT;let o=A.defs(p,A.cob);
  if(n.stone){o+=A.skyL({...p,sky:['#1a2040','#4a4a70','#c8b8c8'],sun:'#ffe0c0',lite:'#f6dcc0'},800,640)+A.ridge(11,560,90,'#4a4a68')+A.mist(560,.16,2)+A.land({...p,ground:'#2a2a34'},700);
   o+=`<defs><linearGradient id="secst" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8a6b8"/><stop offset=".55" stop-color="#6a6878"/><stop offset="1" stop-color="#34323e"/></linearGradient></defs>`;
   o+=`<g transform="translate(800 600)"><ellipse cx="0" cy="120" rx="430" ry="36" fill="#000" opacity=".45"/><path d="M-390 60Q-400-60-120-110Q120-140 330-80Q420-30 380 60Q330 130 40 130Q-340 134-390 60Z" fill="url(#secst)"/><path d="M-390 60Q-400-60-120-110Q120-140 330-80Q420-30 380 60" stroke="#e6e6ff" stroke-width="3" fill="none" opacity=".45"/>`;
   const r=rng(81);for(let i=0;i<46;i++)o+=`<circle cx="${f((r()-.5)*640)}" cy="${f(-60+r()*170)}" r="${f(1+r()*3)}" fill="${r()<.5?'#d8d8e8':'#3a3846'}" opacity="${f(.25+r()*.35)}"/>`;
   o+=`<g class="secs">${A.bloom(-20,10,120,'#fff0d8',.4)}<g opacity=".85">${A.cairn(-60,40,1.6,'#9a98b0','#fff4e0')}</g>`+(s.sec_cairn&&s.sec_cairn!='bare'?gl(s.sec_cairn,60,0,2.6,'#fff4e0',.85,1.8):'')+'</g></g>';
   return o+A.bloom(800,560,300,'#ffe0c0',.3)+A.motes(82,0,W,200,860,12,'#fff0d8')}
  o+=`<rect width="${W}" height="${H}" fill="#3a2c26"/><rect width="${W}" height="${H}" fill="url(#cob)" opacity=".55"/>`;
  const r=rng(83);for(let i=0;i<90;i++)o+=`<path d="M${f(r()*W)} ${f(r()*H)}l${f(10+r()*30)} ${f((r()-.5)*10)}" stroke="#c9a46a" stroke-width="1.4" opacity="${f(.12+r()*.22)}"/>`;
  /* the doorframe and a door left a hand open, lamplight along its edge */
  o+=`<rect x="620" y="-20" width="360" height="960" fill="#2a1c1a"/><rect x="600" y="-20" width="26" height="960" fill="#6a4a34"/><rect x="974" y="-20" width="26" height="960" fill="#6a4a34"/><rect x="626" y="-20" width="300" height="960" fill="#4a3226"/><rect x="926" y="-20" width="48" height="960" fill="#ffcf8a" opacity=".55"/>`+A.bloom(950,450,220,'#ffc15a',.5);
  o+=A.halo(800,120,600,.45)+A.bloom(360,520,420,'#9fb6ff',.2)+A.bloom(1240,520,420,'#9fb6ff',.2);
  [[330,200],[1270,220],[340,560],[1260,580]].forEach(([x,y],i)=>{o+=A.bloom(x,y-30,80,'#ffe7b8',.35)+`<g class="secs" style="animation-delay:-${i*1.9}s"><g opacity=".8">${A.cairn(x,y,1.5,'#c89a68','#fff0c8')}</g></g>`+scribble(90+i,x-80,x+110,y+56,1,0,'#ffe7b8',.6)});
  if(n.k=='sec_cairn1'&&s.sec_cairn){o+=A.bloom(420,770,140,'#ffe7a0',.65)+`<g opacity=".95">${A.cairn(400,800,1.3,'#e0b480','#fff4d0')}</g>`+(s.sec_cairn!='bare'?gl(s.sec_cairn,480,770,1.5,'#fff4d0',.95,2):'')}
  o+=`<g transform="translate(1250 300) rotate(30)"><rect x="-4" y="-50" width="8" height="90" fill="#b8b0a8"/><rect x="-12" y="-56" width="24" height="8" fill="#d8d0c8"/></g>`;
  return o+A.biolum(84,12,0,W,300,H-20,['#ffd27a','#b48cff','#7ac8ff'])}
};

/* ================= hotspots ================= */
const PRESS_T={1:"A grey feather, its barbs zipped together so neatly it could still fly.",2:"Each seed has its own small parachute. A whole field, folded into a pinch.",3:"Five petals, thin as breath. The pink has gone a little way into the paper around them, a stain the shape of the flower.",4:"Long and thin, the colour of the river in shade.",5:"Gold all the way through. Held up, the light comes through it in veins.",6:"A round mark, finer at the edge, where water dried and left everything it was carrying in a ring.",7:"A thread of dark wool, a little felted, the colour of a long coat.",0:"Six things from six places, side by side. A year, if you count it right."};
const pageAt={gate:[1305,770,40,60],water:[1150,790,60,40],arc_orchard:[644,600,40,50],arc_river:[1000,590,50,30],arc_fall:[800,770,60,40],arc_window:[1180,640,60,30]};
const breathHot=at=>({id:'sec_breath',label:'Its breath',at,when:(s,n)=>!!n.stag&&!(n.k=='stagtake'),t:"Its breath goes up in a small cloud and hangs there, lit from somewhere, before it thins away.",opens:["Look into its breath","sec_sb0"],snd:'breath'});
/* stillness: what comes closer, per place (written when you have touched nothing for a while) */
const STILL={
 gate:{at:[820,600,120,50],when:()=>1,t:["The gate moves. There is no wind. It swings in a hand's width, and stays.","Low on the far post, in a crack, something pale I hadn't seen before."]},
 water:{at:[960,700,60,40],when:()=>1,fx:s=>{s.found['water.frogs']=s.found['water.frogs']||1},t:["A frog climbs out onto the bank a stride from my foot and sits there, throat going, as if I were a stone.","One by one the others start again."]},
 yard:{at:[1100,730,90,60],when:s=>(s.visits||0)>=3,t:["Over the grass the fireflies stop blinking each on its own time. One, then another, then all of them, slowly, falling into one pulse."],opens:["Stay very still","sec_nb0"]},
 fire:{at:[560,780,70,40],when:s=>!!s.lit,t:"A coal rolls out of the ring and lies in the ash by my foot. It brightens and dims, and after a while it is doing it when I breathe."},
 barn:{at:[620,640,80,60],when:()=>1,t:"She folds her legs and lies down in the straw, close enough that her warmth comes through my sleeve. She doesn't look at me. That seems to be the point."},
 range:{at:[1160,620,60,40],when:(s,n)=>!!n.stag,t:"The stag takes one step closer. Then another. Its breath shows, slow, and without meaning to I have matched it.",opens:["Look into its breath","sec_sb0"]},
 arc_north:{at:[1200,620,60,40],when:(s,n)=>!!n.stag,t:"The stag takes one step closer through the mist. Its breath and mine go up at the same pace.",opens:["Look into its breath","sec_sb0"]},
 arc_window:{at:[900,720,60,30],when:()=>1,t:"The cat, without opening her eyes, reaches out one paw and sets it on the back of my hand, and leaves it there."},
 arc_orchard:{at:[800,500,90,50],when:()=>1,t:"A petal lands on my sleeve. Then one on my knee. The tree isn't dropping them. It is letting them go, one at a time, as if it had all the time there is."},
 arc_river:{at:[700,800,70,40],when:()=>1,t:"The fish I was watching slides out of the current and holds in the slack water by my ankle, working just hard enough to stay."}
};
const HOTS={
 gate:[{id:'sec_pg',label:'The far gatepost, low down',at:pageAt.gate,when:(s,n)=>!hasPg(s,1)&&(n.k=='gatewait'||s.sec_idle==n.k),snd:'paper_1',t:"Low on the far gatepost, in a crack in the wood: something pale, folded small.",opens:["Work it free","sec_pg1"]}],
 water:[{id:'sec_pg',label:'Something in the cattails',at:pageAt.water,when:s=>!hasPg(s,2)&&!!s.found['water.frogs'],snd:'paper_1',t:"Low in the cattails, something pale that isn't a cattail.",opens:["Reach in","sec_pg2"]},breathHot([1170,390,60,40])],
 range:[breathHot([1240,380,60,40])],
 arc_north:[breathHot([1290,390,60,40])],
 arc_orchard:[{id:'sec_pg',label:'A crack in the middle tree',at:pageAt.arc_orchard,when:s=>!hasPg(s,3),snd:'paper_1',t:"In the bark of the middle tree, about the height of my heart, a crack with something pale rolled into it.",opens:["Ease it out","sec_pg3"]}],
 arc_river:[{id:'sec_pg',label:'A flat stone on the far bank',at:pageAt.arc_river,when:s=>!hasPg(s,4),snd:'paper_1',t:"On the far bank, a flat stone with a corner of paper under it. Dry.",opens:["Cross to it","sec_pg4"]}],
 arc_fall:[{id:'sec_pg',label:'A gold leaf in the grass',at:pageAt.arc_fall,when:s=>!hasPg(s,5),snd:'paper_1',t:"In the long grass between the house and the barn, a gold leaf that doesn't move when the wind does. There's paper under it.",opens:["Pick it up","sec_pg5"]}],
 arc_window:[{id:'sec_pg',label:'A corner of the cushion',at:pageAt.arc_window,when:s=>!hasPg(s,6),snd:'paper_1',t:"One corner of the window seat cushion doesn't lie flat.",opens:["Lift the cushion","sec_pg6"]}],
 /* the door that was not there: the morning after you scratched your cairn */
 arc_dawn:[{id:'sec_door',label:'Low in the house wall',at:[150,520,40,40],when:(s,n)=>!!s.sec_cairn&&ch(s)=='arc_ch2'&&!n.pre&&!n.eve,snd:['hinge_1',{v:.06,rate:.7}],
   t:s=>been(s,'sec_door0')?"Wall. My little scratched cairn, and around it, very faint, the round seam of a door, closed.":"Low in the house wall, where last night I scratched my little cairn: a door. Round, no bigger than a cartwheel, old wood gone silver. It was not there yesterday. I am almost sure.",
   opens:["Open the little door","sec_door0"]}],
 /* a page in a different hand: only on a second time round */
 road:[{id:'sec_other',label:'A stone at the road edge',at:[1180,780,60,50],when:s=>(s.arc_round||0)>0,snd:'paper_1',t:"At the road's edge, a flat stone that someone set down on purpose. A corner of paper under it.",opens:["Lift the stone","sec_other"]}],
 /* on every found page */
 sec_page:[
  {id:'ink',label:'A blot of ink',at:[1010,214,60,40],t:"Where the hand stopped to think there is a blot, dark as a pupil. The longer I look, the deeper it goes.",opens:["Look into the blot","sec_ink0"]},
  {id:'thing',label:'The pressed thing',at:[800,450,170,130],t:(s,n)=>PRESS_T[n.pg||0]},
  {id:'corner',label:'The folded corner',at:[1185,135,40,40],t:"The corner is folded down twice, small and tight. I fold corners like that. I always have.",snd:['paper_1',{v:.08}]}
 ],
 sec_nbreath:[
  {id:'ffly',label:'The fireflies',at:[700,740,200,80],t:"Every one of them on the same slow beat. Not mine. Theirs. I am the one catching up."},
  {id:'barn',label:'The barn',at:[1225,430,150,120],t:"The red sides of the barn go out and in, so slightly I'd swear it was my eyes. It isn't my eyes."},
  {id:'sky',label:'The sky',at:[800,160,300,90],t:"The stars swell and settle with it, faint, the way a chest moves under a blanket.",snd:'chime'}
 ],
 sec_door:[
  {id:'fig',label:'Someone at the wall',at:[830,600,90,90],t:"They are so tired. They don't know yet that it is going to be all right. I want to tell them and I don't. It's theirs to find."},
  {id:'cairn',label:'The cairn by the door',at:[400,660,70,60],t:"My scratched cairn, on this side, in daylight, a night old. On the other side of the door, still being scratched."}
 ],
 sec_wall:[
  {id:'cairns',label:'The four little cairns',at:[800,400,330,240],when:(s,n)=>!n.stone,t:"Four tiny cairns around one door, each with its piece of the line. Whoever put them here wanted them found by someone who would put their face to a wall."},
  {id:'nail',label:'The nail',at:[1250,300,40,50],when:(s,n)=>!n.stone,t:"The nail's head is worn bright where fingers held it. Not only mine."},
  {id:'stone',label:'The stone',at:[800,560,300,110],when:(s,n)=>!!n.stone,t:"Cold, and heavier than it looks, and smoother on this side, as if many hands had turned it over before mine."}
 ],
 sec_mink:[
  {id:'grain',label:'A grain of soot',at:[600,330,80,80],t:"A grain of soot, round and soft, turning slowly. It was a flame once. It doesn't seem to mind.",snd:'bub'},
  {id:'gold',label:'The gold between',at:[1100,260,150,90],t:"Light, coming through the gaps between the grains. Without the gaps there would be nothing to read.",snd:'chime'}
 ],
 sec_mbreath:[
  {id:'bead',label:'A bead of water',at:[620,320,80,80],t:"A bead of water round a speck of dust. The dust came off the field. The water came out of a stag. For a moment they are one thing.",snd:'bub'},
  {id:'cold',label:'The cold',at:[1150,250,150,90],t:"The cold isn't against the breath. It's what lets the breath be seen.",snd:'chime'}
 ]
};
/* stillness hotspots, one per place, shown only on the node where the stillness happened (or, in the night yard, to a sitter) */
for(const[a,c]of Object.entries(STILL)){(HOTS[a]=HOTS[a]||[]).push({id:'sec_still',label:'What came closer',at:c.at,fx:c.fx,opens:c.opens,t:c.t,
 when:(s,n)=>(s.sec_idle==n.k&&c.when(s,n))||(a=='yard'&&(s.visits||0)>=4&&((s.ways||{}).sit||0)>=2&&!been(s,'sec_nb0'))})}

/* ================= nodes ================= */
const pageNode=(i,t)=>({art:'sec_page',pg:i,hid:1,dream:2,where:'A loose page',fx:addPg(i),t,c:[["Fold it away","@from"]]});
const breathVerb=s=>{const c=ch(s);return c=='arc_ch3'?"Soften into it":c=='arc_ch4'||c=='arc_ch5'||c=='arc_ch6'?"Release into it":"Stay in it"};
const MARKN={hand:"an open hand, fingers spread",eye:"an eye, open",bare:"nothing at all"};
const N={
 /* ---- the pressed pages ---- */
 sec_pg1:pageNode(1,["Wedged in a crack low on the far gatepost, folded small: a page. Pressed in the fold, one grey feather.","Brown-black ink, the same as this journal. I know the hand before I know why I know it.",
  {l:"You stood at the gate a while before you went in. Good. Most things here open for that. There are more of these. The next one is where the frogs start again."},{v:"Whose hand is that?"}]),
 sec_pg2:pageNode(2,["Caught low in the cattails, a page, damp at one corner. Pressed in it, a pinch of cattail down, still dry.","The same hand as the gatepost.",
  {l:"You held still and they came back. You'll do that a lot this year. The next one is in blossom, in the middle tree."},"Blossom. The leaves here are falling. I fold it in with the first one."]),
 sec_pg3:pageNode(3,["In a crack of the middle tree's bark, about the height of my heart, a page rolled thin as a twig. Pressed in it, one plum blossom, five petals, still pink.",
  {l:"Plant something this spring, even one stone. It won't look like much for a long time. Underneath, it's already reaching. In the long light: the far bank of the river, under a flat stone."},"Three now. I've stopped asking who. I've started asking when."]),
 sec_pg4:pageNode(4,["On the far bank, under a flat stone, dry, as if the river had agreed to go round it: a page. Pressed in it, one willow leaf, long and thin as a fish.",
  {l:"Shoes off yet? The river goes round your legs like you're one more stone. That's all it wants from you. When the gold comes down: the long grass between the house and the barn."}]),
 sec_pg5:pageNode(5,["In the long grass between the house and the barn, a page folded around a cottonwood leaf, gold all the way through, as if it were cut out of the light.",
  {l:"Let something go this fall. Something you're holding that was never yours. Your hand will know what. The last one is under the cushion in the window seat, when the snow comes."},"My hand knows what. I don't write it down."]),
 sec_pg6:pageNode(6,["Under the cushion of the window seat, flat and warm from the stove: the last page. Nothing pressed in it. Only a round mark where something wet was laid on it and dried. A snowflake, maybe.",
  {l:"That's all of them. I put each one where I found it. I know how that sounds. You'll understand at the long table, when you sit down to write."},
  "I hold this journal open beside it. The same y. The same loop on the g. {pause}I close the journal quickly, the way you close a door on a room you aren't ready for."]),
 sec_press:{art:'sec_page',pg:0,hid:1,dream:3,where:'The long table',t:s=>{const n=pages(s).length;return ["I take the folded pages out of my coat and lay them on the long table beside the letter. "+(n>=6?"All six.":n+" of them."),
   "Brown-black ink. The same hand as the letter I just folded. The same hand I am writing this with.",
   "So I write them. I know every word, because I found them. One for the gatepost. One for the cattails. One for the blossom, one for the river, one for the long grass, one for the window seat."+(n<6?" Some of them I never found. I know what they say anyway.":""),
   "There is a grey feather in my coat pocket. I don't remember picking it up. I press it into the first one.",{v:"{drift}Who wrote them first?{/drift}"}]},
  c:[["Go down to the road, and leave them where they go","arc_cairn"]]},

 /* ---- inside the ink (from any found page) ---- */
 sec_ink0:{art:'sec_mink',hid:1,where:'Inside the ink',t:["I bring the page closer, and closer, until one letter fills everything, and the letter is a river of dark, and I am in it.","Black, but not empty. Grains by the million, round and soft, held apart in water, every one slowly turning. Gold light comes through the gaps.","{drift}This is what the words are made of.{/drift}",{v:"Where does the dark come from?"}],
  c:[["Ask where the black comes from","sec_inkl1"],["Be the dark between the letters","sec_inkb1"]]},
 sec_inkl1:{art:'sec_mink',hid:1,d:1,t:["Soot. Wiped from the inside of a lamp chimney with one finger, a little at a time. A little water. A drop of something sticky from a tree, to hold it to the page.","And the soot was a flame. And the flame was oil, or wood. And the wood was a tree that built itself out of air and water and light, one summer at a time.","So every word in this journal is written in old light, that went dark so it could be read.",{v:"What have you been writing with, all this time?"}],c:[["Rise back to the page","sec_inkup"]]},
 sec_inkb1:{art:'sec_mink',hid:1,d:2,t:["The letters are not separate. Under the page the dark of one runs into the dark of the next, the a into the n into the d.","The word for me, made of the same soot as the word for you. And the word for stag. And the word for nothing.","Grains, turning. Gold between them. {drift}Nobody holding the pen.{/drift}",{v:"{drift}Who is writing this?{/drift}"}],c:[["Rise back to the page","sec_inkup"],["Ask where the black comes from","sec_inkl1"]]},
 sec_inkup:{art:'sec_mink',hid:1,d:1,t:s=>["The page again, close to my eye. A letter. Just a letter, a little blotted where the pen stopped to think.",been(s,'sec_inkb1')?"I write this line, and for a moment my handwriting looks like someone else's. Then like mine. Then I can't tell the difference, and I find I don't need to.":"I write this line slowly, and notice the light in it."],c:[["Fold the page away","@from"]]},

 /* ---- inside the stag's breath ---- */
 sec_sb0:{art:'sec_mbreath',hid:1,where:'Its breath',t:["The stag breathes out, and the cloud hangs in the cold between us, and I look into it, and keep looking, until there is no field.","Grey light. Beads of water, millions, each with a speck of dust at its heart, held up in nothing.","Warm for a moment. Then cold. Then letting go.",{v:"{drift}Whose breath is this?{/drift}"}],
  c:s=>[["Ask what a breath is made of","sec_sbl1"],[breathVerb(s),"sec_sbb1"]]},
 sec_sbl1:{art:'sec_mbreath',hid:1,d:1,t:["Water. A moment ago it was in the stag. Before that, in the grass it ate, and the pond, and the high snow.","Warm breath meets cold air and the water in it has to land on something. It lands on dust. Every bead in here began as a speck of nothing much, and the water gathered round it.","The beads hang a while. Then they thin out and are gone, and the air is a little wetter, and the pond will have them back.",{v:"Only the shape was borrowed."}],c:[["Rise out of the cold","sec_sbup"]]},
 sec_sbb1:{art:'sec_mbreath',hid:1,d:2,t:["No edge. A breath, going out. Warm, then cool, then wide.","Another breath comes from the other side, smaller, quicker, a person's. The two clouds touch. Beads from one drift into the other and nobody sorts them.","Two animals in a field, breathing. One cloud.",{v:"{drift}Which half was yours?{/drift}"}],c:[["Rise out of the cold","sec_sbup"],["Ask what a breath is made of","sec_sbl1"]]},
 sec_sbup:{art:'sec_mbreath',hid:1,d:1,t:s=>["My own breath, going up. The field again. The stag a stride nearer than it was, head low, watching me watch it.","For a line or two my handwriting looks like someone else's.",s.butch?"I know what comes after, now. The knowing sits quietly in my hands and doesn't need to do anything.":"Neither of us moves. That seems to be the whole conversation."],c:[["Stay a little","@from"]]},

 /* ---- the night everything breathes (the first night's yard) ---- */
 sec_nb0:{art:'sec_nbreath',hid:1,dream:2,where:'The yard, breathing',t:["{slow}I don't move.{/slow} The fireflies over the grass have all fallen into one slow pulse.","Then the rest. The barn swells, very slightly, and settles. The trees. The grass roof of the house. The pond lifts its stars and lets them down.","The whole yard is breathing. It has been breathing all along. I am only now slow enough to see it.",{v:"Will you match it?"}],
  c:[["Breathe with it","sec_nb1"],["Let it be, and go on","@from"]]},
 sec_nb1:{art:'sec_nbreath',hid:1,d:1,dream:3,t:["In. The barn, the trees, the pond, the dark grass, the far ridge. Out.","In. A small warm animal sitting on the ground among them, breathing the same breath. Out.","No one doing it. It is just being done.",{v:"{drift}Let go, and go in.{/drift}"}],c:[["Come back, slowly","@from"]]},

 /* ---- the cairn of your own ---- */
 sec_cairn0:{art:'sec_wall',dream:1,where:'The house wall',t:["There's a nail pushed into the doorframe, bent, its head worn bright. Somebody left it for this.","Four little cairns around the door, each with its piece of the line. Room for one more, low down, where a child would put it, or someone kneeling.",{v:"What goes beside yours?"}],
  c:[["An open hand","sec_cairn1",s=>s.sec_cairn='hand'],["An eye","sec_cairn1",s=>s.sec_cairn='eye'],["Nothing. Just the stones","sec_cairn1",s=>s.sec_cairn='bare']]},
 sec_cairn1:{art:'sec_wall',dream:2,t:s=>["I scratch a little stack of stones, flat ones low, small ones high. Beside it, "+(MARKN[s.sec_cairn]||MARKN.bare)+".","It is very small. You'd have to put your face to the wall to find it. Someone will.","For a moment I'm sure I'm being watched from low in the wall, kindly, the way the house watched me come in. Then only wall.",{l:LINE},"I read the whole line once more, with my mark under it, and go in."],c:[["Sleep","chapter"]]},

 /* ---- the door that was not there (next morning) ---- */
 sec_door0:{art:'sec_door',hid:1,dream:2,where:'The little door',t:["I crouch and pull. It opens easily, as if it had been waiting to be asked.","On the other side it is night. Not the inside of a wall. Night, and stars, and this yard, and the house wall under them.","Someone is crouched at the wall in the starlight with a nail in their hand, scratching something very small. The back of their head. Their coat. {pause}My coat.",{v:"Last night is still going on, on the other side of a door."}],
  c:[["Watch them","sec_door1"],["Close it gently","@from"]]},
 sec_door1:{art:'sec_door',hid:1,d:1,dream:3,t:["They finish. They sit back on their heels and look at what they made. They're tired. They don't know what any of this is yet.","They look up, straight at the little door, and they don't seem surprised. They nod, once, the way you nod to someone across a road.","I nod back. {pause}The door is closing on its own, slow as a breath going out.",{v:"What would you tell them, if you could?"}],
  c:[["Nothing. They'll find it all","@from",s=>s.sec_told=1],["Keep going","@from",s=>s.sec_told=2]]},

 /* ---- the top stone, at the very end ---- */
 sec_cairn2:{art:'sec_wall',stone:1,hid:1,dream:2,where:'The road',t:s=>["Before I set the last stone I turn it over. On its underside, worn almost smooth, a tiny scratched cairn, and beside it "+(MARKN[s.sec_cairn]||MARKN.bare)+".","Mine. The one I scratched on the house wall the first night. Worn by more years than I have been here.","I set it on top, mark down, where only the stone under it can read it.",{v:"Someone built these for whoever would come next. Which way does next go?"}],
  c:[["Look back up at the place","arc_carry"]]},

 /* ---- a page in a different hand (second time round) ---- */
 sec_other:{art:'sec_page',pg:7,hid:1,dream:2,where:'The road',t:["Under the stone, a page folded small. Not my hand. Not any hand I know. Rounder, newer, the pencil pressed hard, like someone writing on their knee.",
  {l:"Somebody waved to me from the north field, the first morning. A long coat. I waved back and my shoulders came down for the first time since the dark. I think it was you. I'm leaving this on the road in case you come this way again. You do, don't you."},
  "Pressed in the fold, a thread of dark wool.",{v:"Someone always comes. Sometimes from the other direction."}],c:[["Fold it and walk on","@from"]]}
};

/* ================= the homestead answers how it was treated ================= */
function answers(s){const L=[];
 if(been(s,'milkask')||been(s,'milkfear'))L.push("From the barn, one short bleat as I cross the yard. Not hungry. Just letting me know she heard my step.");
 if(s.stag=='stayed')L.push("At the far edge of the field the pale shape stays a breath longer than it did before.");
 if(been(s,'knock'))L.push("As I pass, the house gives one long low creak, the way it did when I knocked.");
 if(been(s,'drillaway'))L.push("By the fire ring, the stalk and the board I walked away from lie side by side, neatly, as if someone had tidied them. Nobody is here.");
 if(been(s,'gateleave')||been(s,'ditchread'))L.push("Up past the pond, the ditch talks to itself in the dark, a little louder now that I know where it goes.");
 if(been(s,'drillhard')||been(s,'shootfast')||been(s,'stovesmoke'))L.push("A crow on the barn roof watches me cross, head on one side. It waits until I slow down before it lifts off.");
 return L}

HS.register({id:'secrets',nodes:N,art:ART,hotspots:HOTS,
 micro:['sec_mink','sec_mbreath'],
 quiet:Object.keys(N),
 beds:{
  sec_page:k=>{k.hush(.03,300);k.every([6,14],()=>k.chime(.006,k.R(-.5,.5),true));return 3},
  sec_mink:k=>{k.hush(.05,160);k.hum(41,.01);k.every([5,12],()=>k.chime(.007,k.R(-.6,.6),true));return 3},
  sec_mbreath:k=>{k.hush(.06,420);k.hum(62,.006);k.every([5,7],()=>k.breath(.02,k.R(-.3,.3)));return 3},
  sec_nbreath:k=>{k.wind(.04,300);k.crick(.1);k.frogs(.03,-.4);k.owls(.02);k.hum(55,.006);return 4},
  sec_door:k=>{k.wind(.05,320);k.crick(.1);k.owls(.025);return 3},
  sec_wall:k=>{k.wind(.06,300);k.crick(.08);k.owls(.03);return 3}
 },
 oneshots:{sec_pg1:k=>k.play('paper_1',{v:.12}),sec_pg2:k=>k.play('paper_1',{v:.12}),sec_pg3:k=>k.play('paper_1',{v:.12}),sec_pg4:k=>k.play('paper_1',{v:.12}),sec_pg5:k=>k.play('paper_1',{v:.12}),sec_pg6:k=>k.play('paper_1',{v:.12}),
  sec_press:k=>{k.play('page_1',{v:.1});k.chime(.02,0,null,true)},sec_other:k=>k.play('paper_1',{v:.12}),
  sec_cairn1:k=>k.play('crumble_1',{v:.06,rate:1.3}),sec_door0:k=>k.play('hinge_1',{v:.08,rate:.6}),sec_door1:k=>k.chime(.02,0,null,true),
  sec_nb0:k=>k.pulse(.03),sec_nb1:k=>k.chime(.02,0,null,true),sec_cairn2:k=>k.play('arc_stone_1',{v:.12})},
 dream:{sec_mink:(s,n)=>n.d>=2?3:2,sec_mbreath:(s,n)=>n.d>=2?3:2},
 hooks:{
  yardText:s=>{if(HS.chapterOf(s)!='ch1')return null;if(s.visits!=2&&s.visits!=4)return null;const L=answers(s);return L.length?L[(s.visits>>1)%L.length]:null},
  nightfall:s=>(s.sec_still||[]).length>=2?"Everywhere I stood still today, something came a little closer.":hasPg(s,1)&&ch(s)=='ch1'?"In my pocket, a pressed page in a hand I almost know.":null,
  choices:{
   endmarks:s=>(s.marks||[]).length>=4&&!s.sec_cairn?[["Scratch a cairn of my own beside them","sec_cairn0"]]:[],
   arc_wrote:s=>pages(s).length>=3&&!been(s,'sec_press')?[["Take out the loose pages","sec_press"]]:[],
   arc_cairn:s=>s.sec_cairn&&!been(s,'sec_cairn2')?[["Turn the top stone over first","sec_cairn2"]]:[]
  }
 }
});

/* ================= stillness: when nothing is touched for a while, something comes closer =================
 About 20 seconds after the last touch or key, on a place listed in STILL (once per place), the yard writes one more
 note in the margin. Never while the page is still being written, never while the tab is hidden. */
const IDLE_MS=20000;let tm=0;
function still(){
 const st=window.__story;if(!st||!st.ready)return false;
 if(document.hidden||st.typing){arm();return false}
 const S=st.S;if(!S||!S.node)return false;const n=st.view(S.node),c=STILL[n.art];
 S.sec_still=S.sec_still||[];
 if(!c||S.sec_still.includes(n.art)||!c.when(S,n))return false;
 S.sec_idle=S.node;S.sec_still.push(n.art);if(c.fx)c.fx(S);
 try{st.render()}catch(e){return false}
 const g=document.querySelector('#scene svg:not(.out) .hs[data-h="sec_still"]');if(!g)return false;
 try{st.touch(g)}catch(e){return false}
 return true}
function arm(){clearTimeout(tm);tm=setTimeout(still,IDLE_MS)}
['pointerdown','keydown','wheel','touchstart'].forEach(e=>addEventListener(e,arm,{passive:true,capture:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)arm()});
arm();
window.__sec={still,STILL};
})();
