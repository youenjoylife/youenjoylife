/* Homestead story file: hearth (the fire circle, the house, the stove, the kitchen and bread, the lamp,
 the letter, the bed and dreams). Node ids, art, beds and state fields start with hearth_.
 Everything lives inside this block so nothing leaks into other files. See story/PLUGIN.md.

 Ways in (all through hooks, nothing in ch1.js is edited):
  fire circle (lit): fire / firefelt / firesit get "Keep it company tonight" -> hearth_f0 (keeping fire,
   the woodpile, banking, the ember pot, letting it go out, the small world inside a coal, burning a page)
  fire art: a "coals" hotspot opens the small world inside the coal (hearth_mf0)
  house: stovelit -> hearth_k0 (stove, cob bench, bread, supper); lamp -> hearth_la0; letteropen -> hearth_le0;
   housein gets the kitchen corner and the bed (dreams) when there is room
  yard hook: the bread oven behind the house (ch1); in any later chapter, the risen dough -> baking. */
(()=>{
const {way,both,back}=HS,A=HS.art;
const {W,H,f,rng,mix}=A;
const been=(s,k)=>(s.been||[]).includes(k);

/* ================= painting helpers ================= */
const starsIn=(seed,x,y,w,h,n,op=1)=>{const r=rng(seed);let o='';for(let i=0;i<n;i++)o+=`<circle cx="${f(x+r()*w)}" cy="${f(y+r()*h)}" r="${f(.6+r()*r()*1.8)}" fill="#f4efe6" opacity="${f((.3+r()*.7)*op)}"${r()<.25?` class="tw" style="animation-delay:-${f(r()*4)}s"`:''}/>`;return o};
const plaster=seed=>{const r=rng(seed);let o='';for(let i=0;i<30;i++)o+=`<path d="M${f(r()*W)} ${f(80+r()*560)}q${f(20+r()*40)} ${f(-6+r()*12)} ${f(60+r()*80)} 0" stroke="#6a5038" stroke-width="2" fill="none" opacity=".3"/>`;return o};
const room=(seed,c0='#3a2a1e',c1='#5c4532',extra='')=>A.defs(A.PAL.night,`<linearGradient id="hwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>${A.cob}${extra}`)+`<rect width="${W}" height="${H}" fill="url(#hwall)"/><path d="M0 0Q800 90 ${W} 0V50Q800 130 0 50Z" fill="#241910"/>`+plaster(seed);
const boards=(y=720)=>{let o=`<rect y="${y}" width="${W}" height="${H-y}" fill="#20160e"/>`;for(let i=0;i<8;i++)o+=`<path d="M0 ${y+i*24}H${W}" stroke="#2c2016" stroke-width="2"/>`;return o};
const dim=(o,c='#05060e')=>`<rect width="${W}" height="${H}" fill="${c}" opacity="${o}"/>`;
const warmAt=(x,y,rx,ry,o=.8,cls='pulse')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#warm)" class="${cls}" opacity="${o}"/>`;
const archWin=(x,y,w,h,seed,n=24)=>`<path d="M${x} ${y+h}V${y+w/2}Q${x} ${y} ${x+w/2} ${y}Q${x+w} ${y} ${x+w} ${y+w/2}V${y+h}Z" fill="#0d1027"/>`+starsIn(seed,x+10,y+16,w-20,h-30,n)+`<path d="M${x+w/2} ${y}V${y+h}M${x} ${y+h*.55}H${x+w}" stroke="#2a1d12" stroke-width="7"/><path d="M${x-10} ${y+h+4}H${x+w+10}" stroke="#2a1d12" stroke-width="12"/>`;
/* handwriting: rows of small waves */
const lines=(seed,x,y,w,h,n,col)=>{const r=rng(seed);let d='';for(let i=0;i<n;i++){let cx=x+r()*10;const cy=y+i*h/n;while(cx<x+w-30){const L=20+r()*60;d+=`M${f(cx)} ${f(cy)}q${f(L/4)} ${f(-6-r()*4)} ${f(L/2)} 0t${f(L/2)} 0`;cx+=L+8+r()*10}}return `<path d="${d}" stroke="${col}" stroke-width="2" fill="none" opacity=".75" stroke-linecap="round"/>`};
/* a handprint pressed into clay, seen on the flat of a bench */
const hand=(x,y,k,rot,out)=>{const fill=out?'none':'#3a281a',st=out?'#e8c89a':'#8a6a4a',da=out?' stroke-dasharray="6 5"':'',sw=out?3:1.5;
 const fing=[[-26,-58,9,26,-14],[-9,-70,9,30,-4],[8,-68,9,29,4],[24,-56,8,24,14],[40,-16,8,22,48]];
 return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k} ${f(k*.5)})" opacity="${out?.7:.9}"><ellipse rx="34" ry="38" fill="${fill}" stroke="${st}" stroke-width="${sw}"${da}/>${fing.map(([a,b,c,d,e])=>`<ellipse cx="${a}" cy="${b}" rx="${c}" ry="${d}" transform="rotate(${e} ${a} ${b})" fill="${fill}" stroke="${st}" stroke-width="${sw}"${da}/>`).join('')}</g>`};
const pot=(x,y,lit)=>`<g transform="translate(${x} ${y})">${lit?`<circle cy="-40" r="80" fill="url(#warm)" opacity=".7" class="pulse"/>`:''}<path d="M-40 0Q-50 -46 -28 -60H28Q50 -46 40 0Z" fill="#6e4430"/><path d="M-36 -8Q-44 -44 -24 -56" stroke="#b07a52" stroke-width="2" fill="none" opacity=".5"/><ellipse cy="-60" rx="30" ry="8" fill="#4e2e1e"/><path d="M-26 -62Q0 -78 26 -62Z" fill="#5a3824"/>${[[-12,-65],[0,-69],[12,-65],[-6,-61],[6,-61]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="2.6" fill="${lit?'#ffb060':'#1a100a'}"${lit?' class="pulse"':''}/>`).join('')}</g>`;
const bench=(x,y,w,rot,lit)=>`<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${-w/2+30} 20v42M${w/2-30} 20v42" stroke="#1e150e" stroke-width="14"/><rect x="${-w/2}" y="-20" width="${w}" height="40" rx="18" fill="#2a1d14"/><rect x="${-w/2}" y="-20" width="${w}" height="14" rx="7" fill="#3a2a1c"/><path d="M${-w/2+14} -16H${w/2-14}" stroke="${lit?'#e8a060':'#6a5a50'}" stroke-width="3" opacity="${lit?.65:.3}" stroke-linecap="round"/><ellipse cx="${w/2}" cy="0" rx="10" ry="20" fill="#5a4230"/><ellipse cx="${w/2}" cy="0" rx="5" ry="11" fill="none" stroke="#3a2a1c" stroke-width="1.5"/></g>`;
const coals=(x,y,k,seed,mode)=>{const r=rng(seed);let o=`<g transform="translate(${x} ${y}) scale(${k})">`;
 if(mode=='bank')o+=`<path d="M-80 6Q-40 -40 0 -42Q40 -40 80 6Z" fill="#6a6268"/><path d="M-70 4Q-30 -30 0 -32" stroke="#9a929a" stroke-width="2" fill="none" opacity=".5"/><path d="M-30 -14q20 -10 44 -4" stroke="#ff6a30" stroke-width="3" fill="none" class="pulse" opacity=".8"/><path d="M20 -2q14 -6 28 0" stroke="#ff8a40" stroke-width="2" fill="none" class="pulse" style="animation-delay:-1.1s"/>`;
 else{o+=`<ellipse cx="0" cy="-60" rx="360" ry="220" fill="url(#warm)" opacity=".55" class="pulse"/><ellipse cx="0" cy="-2" rx="78" ry="20" fill="#3a0e08"/>`;for(let i=0;i<22;i++){const a=r()*6.28,d=Math.sqrt(r())*64;o+=`<ellipse cx="${f(Math.cos(a)*d)}" cy="${f(Math.sin(a)*d*.25-4)}" rx="${f(6+r()*8)}" ry="${f(4+r()*4)}" fill="${['#ff7a30','#e8501e','#ffb060','#c03a18'][i%4]}" class="pulse" style="animation-delay:-${f(r()*2.2)}s;animation-duration:${f(1.6+r()*2)}s"/>`}}
 return o+'</g>'};
const ringMode=(s,n)=>n.out?'out':n.after?(s.hearth_bank?'bank':'coal'):n.bank?'bank':n.coal?'coal':'lit';
const moth=(x,y)=>`<g transform="translate(${x} ${y})"><g class="mbob" style="animation-duration:3.2s"><ellipse cx="-12" cy="0" rx="14" ry="9" fill="#d8ccb0" opacity=".85" transform="rotate(-20 -12 0)"/><ellipse cx="12" cy="0" rx="14" ry="9" fill="#d8ccb0" opacity=".85" transform="rotate(20 12 0)"/><ellipse rx="3" ry="10" fill="#8a7a60"/><path d="M-2 -10l-6 -10M2 -10l6 -10" stroke="#8a7a60" stroke-width="1.2"/></g></g>`;
const pencil=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-60" y="-7" width="110" height="14" rx="3" fill="#c8a040"/><path d="M-60 -7h14v14h-14Z" fill="#a8803a"/><path d="M50 -7L72 0L50 7Z" fill="#d8b890"/><path d="M64 -2L72 0L64 2Z" fill="#2a2a2a"/></g>`;

/* ================= scenes ================= */
const ART={
 /* the fire circle, close, at full night: benches, the ember pot, the woodpile */
 hearth_ring:(s,n)=>{const p=A.PAL.night,md=ringMode(s,n),lit=md=='lit';
  let o=A.defs(p)+A.skyL(p,800,680)+(md=='out'?A.milky(31):'')+A.stars(md=='out'?320:lit?150:230,37,520,lit?.6:1)+A.ridge(141,500,120,p.far)+A.mist(520,.1,17)+A.ridge(142,590,50,p.mid)+A.trees(143,0,420,620,4,'#0c0d13',1.2)+A.trees(144,1300,1600,600,3,'#0c0d13',1)+A.land(p,640)+A.grass(145,630,900,500,p.grass,6,26,1.2);
  o+=`<g transform="translate(1400 640)"><path d="M-130 -110L130 -130L134 -112L-128 -92Z" fill="#2a1f18"/><path d="M-120 -96V20M120 -116V20" stroke="#1e150e" stroke-width="10"/>${[...Array(18)].map((_,i)=>`<ellipse cx="${-100+(i%6)*40}" cy="${4-Math.floor(i/6)*30}" rx="17" ry="15" fill="${['#8a6a48','#9a7a50','#7a5a3a'][i%3]}" stroke="#3a2a1c" stroke-width="2"/>`).join('')}</g>`;
  o+=bench(330,790,300,-6,md!='out')+bench(1270,795,300,6,md!='out')+pot(520,860,s.hearth_pot==1||n.pot);
  o+=A.fire(800,760,1.8,lit,4)+(md=='coal'||md=='bank'?coals(800,760,1.8,47,md):'');
  return o+A.grass(146,830,900,220,'#0b0d0a',30,70,2.2)},

 /* the woodpile under its lean-to, sorted by kind */
 hearth_wood:(s)=>{const p=A.PAL[A.pk(s)=='dusk'?'late':A.pk(s)];let o=A.defs(p)+A.skyL(p,1300,620)+A.stars(150,47,420)+A.ridge(151,470,110,p.far)+A.mist(500,.12,18)+A.land(p,620)+A.grass(152,610,900,500,p.grass,6,26,1.2);
  o+=warmAt(1560,720,420,300,.55);
  o+=`<path d="M180 300L1180 240L1200 270L190 336Z" fill="#2a1f18"/><path d="M190 300L1180 242" stroke="${p.lite}" stroke-width="2" opacity=".4"/><rect x="210" y="330" width="22" height="450" fill="#21170f"/><rect x="1150" y="268" width="22" height="512" fill="#21170f"/>`;
  const r=rng(153);
  for(let y=740;y>390;y-=46)for(let x=250;x<1130;x+=48+r()*6){const sec=x<540?0:x<840?1:2,c=[['#c9aa84','#8a6a48'],['#d8b66c','#9a7a3a'],['#b2664a','#6a3424']][sec],R=20+r()*6;
   o+=`<g transform="translate(${f(x+r()*6)} ${f(y+r()*6)})"><ellipse rx="${f(R)}" ry="${f(R*.92)}" fill="${c[1]}"/><ellipse rx="${f(R*.86)}" ry="${f(R*.78)}" fill="${c[0]}" opacity=".9"/><circle r="${f(R*.5)}" fill="none" stroke="${c[1]}" stroke-width="1.2" opacity=".6"/><circle r="${f(R*.22)}" fill="none" stroke="${c[1]}" stroke-width="1" opacity=".6"/><path d="M0 0L${f(R*.8)} ${f(-R*.3)}" stroke="${c[1]}" stroke-width="1.5" opacity=".5"/>${sec==1&&r()<.5?`<circle cx="${f(R*.3)}" cy="${f(R*.2)}" r="2.4" fill="#ffe08a" class="tw" style="animation-delay:-${f(r()*3)}s"/>`:''}</g>`}
  o+=`<g transform="translate(1410 770)">${[0,1,2,3,4].map(i=>`<g transform="translate(${-90+i*42+(i%2)*8} ${-(i%2)*30})"><rect x="-22" y="-24" width="70" height="48" rx="18" fill="#3a3428"/><ellipse cx="-22" cy="0" rx="12" ry="24" fill="#9aae78"/><ellipse cx="-22" cy="0" rx="6" ry="13" fill="none" stroke="#6a7a50" stroke-width="2"/></g>`).join('')}</g>`;
  o+=`<g transform="translate(1250 850)"><ellipse cx="0" cy="-34" rx="70" ry="18" fill="#7a5c3c"/><path d="M-70 -34V20H70V-34" fill="#4a3624"/>${[0,1,2,3].map(i=>`<path d="M${-50+i*30} -40l20 10" stroke="#3a2a1c" stroke-width="2"/>`).join('')}<path d="M40 -40L120 -200" stroke="#5a4230" stroke-width="9" stroke-linecap="round"/><path d="M108 -216l34 8l-10 30l-30 -12Z" fill="#7a7e86"/></g>`;
  return o+A.grass(154,830,900,240,'#0b0d0a',30,70,2.2)},

 /* the small world inside one coal */
 hearth_mflame:(s,n)=>{const d=n.d||0,r=rng(251);let o=A.mdefs(['#9a3a16','#3e1016','#120408'],'#ffb060')+A.mbase([[800,520,700,.45],[300,280,320,.3],[1300,700,360,.35]]);
  if(n.sun)o+=A.glowAt(800,160,320,.7)+`<circle cx="800" cy="160" r="70" fill="#fff0c0" opacity=".45"/>`;
  for(let i=0;i<9;i++){const y=130+i*85,dd=`M-50 ${y}C400 ${y-40} 800 ${y+50} 1200 ${y-10}S1600 ${y+30} 1700 ${y}`;o+=`<path d="${dd}" stroke="#ff9a40" stroke-width="${30-i*2}" fill="none" opacity=".1"/><path d="${dd}" stroke="#ffd08a" stroke-width="2" fill="none" class="mpulse" style="${A.anim(r,6,4)}"/>`}
  for(let i=0;i<24;i++){const x=150+(i%6)*72+r()*10,y=560+Math.floor(i/6)*66+r()*10,S=30+r()*16;o+=`<rect x="${f(x)}" y="${f(y)}" width="${f(S*1.6)}" height="${f(S)}" rx="6" fill="#1a0806" opacity=".8" stroke="#ff7a2a" stroke-width="2.5" stroke-opacity="${f(.4+r()*.5)}"/>`}
  for(let i=0;i<7;i++){const x=700+i*120+r()*40,h=260+r()*240;o+=`<g transform="translate(${f(x)} 900)"><g class="mbreathe" style="${A.anim(r,6,3)}"><path d="M-50 0C-60 ${f(-h*.4)} -10 ${f(-h*.6)} 0 ${f(-h)}C14 ${f(-h*.6)} 60 ${f(-h*.4)} 50 0Z" fill="#ffb060" opacity=".22"/><path d="M-24 0C-28 ${f(-h*.3)} -4 ${f(-h*.45)} 0 ${f(-h*.7)}C6 ${f(-h*.45)} 28 ${f(-h*.3)} 24 0Z" fill="#ffe8b0" opacity=".2"/></g></g>`}
  for(let i=0;i<(d==2?26:16);i++)o+=`<g class="mrise" style="${A.anim(r,24,14)}"><circle cx="${f(r()*W)}" cy="${f(500+r()*400)}" r="${f(2+r()*4)}" fill="#ffd890"/></g>`;
  o+=`<g opacity=".8">${A.hyph(253,7,[130,560,600,820],'#ff7a2a',2.4,1,'#ffe0a0')}</g>`+A.glowAt(800,880,360,.55);
  if(n.smoke)for(let i=0;i<8;i++)o+=`<ellipse class="mdr" style="${A.anim(r,14,9)}" cx="${f(r()*W)}" cy="${f(100+r()*500)}" rx="${f(160+r()*200)}" ry="${f(40+r()*50)}" fill="#b0a4d0" opacity=".16" filter="url(#mbl)"/>`;
  if(d==2)o+=`<g class="mbreathe" style="animation-duration:9s">${[60,110,160,210,260,310,360].map((R,i)=>`<circle cx="800" cy="450" r="${R}" fill="none" stroke="#ffd8a0" stroke-width="${i%3?1.5:3}" opacity=".22"/>`).join('')}</g>`+A.ring(12,380,`<path d="M0 -24q12 24 0 48q-12 -24 0 -48Z" fill="#ffc070" opacity=".5"/>`);
  return o+A.motes(252,0,1600,100,850,20,'#ffe0a0')+A.mlens},

 /* a page in the fire */
 hearth_burn:(s,n)=>{const r=rng(261);let o=A.defs(A.PAL.night)+`<rect width="${W}" height="${H}" fill="#0c0a0e"/>`+warmAt(800,900,1000,560,.85);
  for(let i=0;i<40;i++){const x=r()*W,y=780+r()*120;o+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(30+r()*50)}" ry="${f(12+r()*14)}" fill="${['#3a120a','#5a1a0c','#ff7a30','#c03a18','#ffb060'][i%5]}"${i%5>1?` class="pulse" style="animation-delay:-${f(r()*2)}s"`:''}/>`}
  const pg='M560 520Q700 470 900 500Q1040 520 1080 480L1040 700Q860 740 700 718Q600 706 540 736Z';
  if(n.ash)o+=`<path d="${pg}" fill="#5a5458" opacity=".55"/>`+lines(262,600,540,420,150,5,'#8a8488')+`<path d="${pg}" fill="none" stroke="#ff6a30" stroke-width="2" opacity=".5" class="pulse"/>`;
  else{o+=`<g transform="rotate(${n.burn?-4:0} 800 600)"><path d="${pg}" fill="#e8dcc0"/>${lines(262,600,540,420,150,5,'#4a3a2a')}`;
   if(n.burn)o+=`<path d="M540 736Q600 706 700 718Q860 740 1040 700L1050 650Q860 690 700 676Q600 668 548 690Z" fill="#2a1a10"/><path d="M548 690Q600 668 700 676Q860 690 1050 650" stroke="#ff8a30" stroke-width="5" fill="none" class="pulse"/>`+[...Array(9)].map((_,i)=>{const x=570+i*55,h=50+r()*70;return `<path class="flk" style="animation-duration:${f(1+r())}s" d="M${f(x-14)} ${f(690-i*4)}C${f(x-16)} ${f(670-h*.5)} ${f(x-4)} ${f(660-h*.7)} ${f(x)} ${f(680-h)}C${f(x+6)} ${f(660-h*.7)} ${f(x+16)} ${f(670-h*.5)} ${f(x+14)} ${f(690-i*4)}Z" fill="${i%2?'#ffb060':'#ff8a3a'}" opacity=".9"/>`}).join('');
   o+='</g>'}
  if(!n.burn&&!n.ash)o+=`<rect x="160" y="760" width="300" height="60" rx="20" fill="#2a1d14"/>`+pencil(300,780,-12);
  for(let i=0;i<14;i++)o+=`<circle cx="${f(560+r()*480)}" cy="${f(560+r()*140)}" r="${f(1.4+r()*1.8)}" fill="#ffd38a" class="emb" style="animation-delay:-${f(r()*4.5)}s;animation-duration:${f(3+r()*3)}s"/>`;
  return o},

 /* the kitchen corner: the stove up close, the shelf, the bowl */
 hearth_kitchen:(s,n)=>{const lit=s.stove,sup=n.sup;let o=room(201,'#3a2a1e','#5a4430');
  o+=`<rect x="1250" y="200" width="160" height="220" rx="10" fill="#0d1027"/>`+starsIn(202,1258,208,144,204,16)+`<g opacity=".2" stroke="#c8d0e0" stroke-width="2" fill="none"><circle cx="1290" cy="250" r="20"/>${[0,1,2,3,4,5,6,7].map(i=>{const a=i*.785;return `<path d="M${f(1290+Math.cos(a)*26)} ${f(250+Math.sin(a)*26)}L${f(1290+Math.cos(a)*38)} ${f(250+Math.sin(a)*38)}"/>`}).join('')}</g><path d="M1330 200V420M1250 310H1410" stroke="#2a1d12" stroke-width="7"/><path d="M1240 424H1420" stroke="#2a1d12" stroke-width="12"/>`;
  o+=boards(740);
  o+=`<rect x="880" y="268" width="320" height="14" fill="#2a1c10"/><path d="M900 282l20 30M1180 282l-20 30" stroke="#2a1c10" stroke-width="8"/>`;
  o+=`<g transform="translate(925 268)"><path d="M-30 0Q-36 -50 -20 -70Q0 -78 20 -70Q36 -50 30 0Z" fill="#cfc2a4"/><path d="M-18 -66q18 8 36 0" stroke="#8a7a5a" stroke-width="3" fill="none"/></g>`;
  o+=`<g transform="translate(1010 268)"><path d="M-26 0V-48Q-26 -58 -18 -60H18Q26 -58 26 -48V0Z" fill="#e8d4a8" opacity=".75"/><path d="M-26 -34Q0 -40 26 -34" stroke="#fff0d0" stroke-width="2" fill="none" opacity=".6"/>${[[-12,-18,4],[6,-24,3],[12,-10,5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#a08860" stroke-width="1.2" opacity=".7"/>`).join('')}<path d="M-28 -60Q0 -70 28 -60L24 -50Q0 -56 -24 -50Z" fill="#8a6a4a"/></g>`;
  o+=`<g transform="translate(1100 268)"><rect x="-22" y="-56" width="44" height="56" rx="6" fill="#c8d0d8" opacity=".25"/>${[...Array(12)].map((_,i)=>`<circle cx="${-14+(i%4)*9}" cy="${-8-Math.floor(i/4)*9}" r="4" fill="#8a5a3a"/>`).join('')}</g><g transform="translate(1165 268)"><path d="M-20 0Q-24 -34 -14 -40H14Q24 -34 20 0Z" fill="#7a6a5a"/></g>`;
  o+=`<rect x="290" y="0" width="34" height="382" fill="#121010"/><rect x="270" y="190" width="74" height="10" rx="4" fill="#3a3436"/><circle cx="307" cy="195" r="7" fill="#5a5052"/>`;
  o+=`<g transform="translate(230 380)"><rect x="0" y="0" width="420" height="34" rx="6" fill="#1e1a1a"/><rect x="10" y="34" width="400" height="300" rx="10" fill="#151213"/><rect x="40" y="70" width="170" height="110" rx="8" fill="#0a0808"/>${lit?[0,1,2].map(i=>`<rect x="56" y="${96+i*22}" width="138" height="9" rx="4" fill="${['#ffae55','#f07a35','#ffcf7a'][i]}" class="pulse" style="animation-delay:-${i*.7}s"/>`).join(''):''}<rect x="240" y="70" width="140" height="200" rx="8" fill="#0e0c0c"/><circle cx="360" cy="170" r="6" fill="#5a5050"/><path d="M30 334v40M390 334v40" stroke="#121010" stroke-width="16"/><path d="M4 4H416" stroke="${lit?'#f0a060':'#3a3436'}" stroke-width="3" opacity=".6"/></g>`;
  o+=`<g transform="translate(560 374)"><ellipse rx="60" ry="14" fill="#0c0a0a"/><path d="M58 -2L130 -14" stroke="#0c0a0a" stroke-width="12" stroke-linecap="round"/><ellipse rx="50" ry="9" fill="none" stroke="#5a5050" stroke-width="2" opacity=".6"/></g>`;
  if(sup)o+=`<g transform="translate(400 380)"><path d="M-60 0Q-64 -60 -40 -70H40Q64 -60 60 0Z" fill="#2a2424"/><ellipse cy="-70" rx="44" ry="10" fill="#3a3232"/><circle cy="-82" r="8" fill="#3a3232"/>${[0,1,2].map(i=>`<ellipse cx="${-10+i*12}" cy="-110" rx="26" ry="18" fill="#c8c0d0" opacity=".3" filter="url(#soft)" class="smk" style="animation-delay:-${i*3.3}s"/>`).join('')}</g>`;
  o+=`<path d="M960 640H1290L1300 656H950Z" fill="#4e3624"/><path d="M970 656v120M1280 656v120" stroke="#2a1c10" stroke-width="14"/>`;
  o+=`<g transform="translate(1120 630)"><path d="M-90 0Q-80 50 0 54Q80 50 90 0Z" fill="#7a5a3a"/><ellipse rx="90" ry="16" fill="#5a3f28"/><ellipse rx="78" ry="11" fill="#a07a52"/>${s.hearth_dough?`<g class="mbreathe" style="animation-duration:6s"><path d="M-92 2Q-60 -60 0 -64Q60 -60 92 2Z" fill="#c8b89a"/><path d="M-80 -10Q0 -50 80 -10" stroke="#a89878" stroke-width="2" fill="none"/></g>`:''}</g>`;
  o+=`<g transform="translate(1400 700)"><rect x="-110" y="-40" width="220" height="110" rx="4" fill="#2a1c12"/>${[0,1,2,3,4].map(i=>`<ellipse cx="${-80+i*40}" cy="-44" rx="18" ry="13" fill="#6a5440"/><ellipse cx="${-80+i*40}" cy="-44" rx="8" ry="6" fill="#9a7e5e"/>`).join('')}</g>`;
  o+=lit?warmAt(355,505,560,400,.85):dim(.45);
  return o},

 /* the long cob bench the stovepipe runs through, with hands in it */
 hearth_bench:(s)=>{let o=room(231,'#3a2a1e','#563f2c');
  o+=`<path d="M720 420V320Q720 270 760 270Q800 270 800 320V420Z" fill="#22160e"/><path d="M724 420V322Q724 276 760 276" stroke="#8a6a4a" stroke-width="2" fill="none" opacity=".5"/><rect x="752" y="388" width="16" height="32" fill="#e8dcc0" opacity=".8"/><path d="M760 388v-8" stroke="#2a1a10" stroke-width="2"/>`;
  o+=`<rect x="152" y="0" width="36" height="570" fill="#121010"/><path d="M156 0V570" stroke="#3a3436" stroke-width="2" opacity=".5"/>`+boards(820);
  o+=`<path d="M110 900V640Q120 560 240 556H1360Q1500 560 1510 660V900Z" fill="url(#cob)"/><path d="M120 640Q130 572 240 568H1360Q1490 572 1500 650" stroke="#c89a6a" stroke-width="4" fill="none" opacity=".5"/>`;
  const r=rng(232);for(let i=0;i<26;i++)o+=`<path d="M${f(150+r()*1300)} ${f(660+r()*200)}q${f(10+r()*10)} -8 ${f(24+r()*16)} 0" stroke="#2a1c12" stroke-width="2" fill="none" opacity=".35"/>`;
  o+=`<path d="M540 580Q560 556 700 552Q840 556 870 584Q840 606 700 610Q560 608 540 580Z" fill="#d8ccb0"/>`+[...Array(14)].map((_,i)=>`<path d="M${580+i*20} ${574+(i%3)*8}q6 -6 12 0" stroke="#a89a80" stroke-width="2" fill="none"/>`).join('');
  o+=hand(1190,600,.75,-8)+hand(1270,604,.62,4)+hand(1340,610,.42,10)+hand(1440,612,.6,0,1);
  o+=s.stove?warmAt(800,640,800,200,.5):dim(.3);
  return o},

 /* the long table, four chairs */
 hearth_table:(s,n)=>{let o=room(211,'#33251b','#4e3a2a')+boards(700);
  const chair=(x,y,k,flip)=>`<g transform="translate(${x} ${y}) scale(${flip?-k:k} ${k})"><rect x="-50" y="-170" width="12" height="230" fill="#2a1c12"/><rect x="38" y="-170" width="12" height="230" fill="#2a1c12"/>${[0,1,2].map(i=>`<rect x="-40" y="${-160+i*40}" width="80" height="10" fill="#3a2818"/>`).join('')}<rect x="-56" y="40" width="112" height="16" fill="#3a2818"/><path d="M-50 56v70M50 56v70" stroke="#21160e" stroke-width="10"/></g>`;
  o+=warmAt(800,480,640,420,.7);
  if(n.k=='hearth_chair4')o+=warmAt(1130,470,180,160,.6);
  o+=chair(470,470,.75)+chair(1130,490,.75,1);
  o+=`<path d="M560 520H1040L1300 840H300Z" fill="#4e3624"/><path d="M300 840H1300V866H300Z" fill="#3a2818"/><path d="M330 866v34M1270 866v34" stroke="#2a1c10" stroke-width="22"/><path d="M560 522H1040" stroke="#a07850" stroke-width="2" opacity=".5"/>`;
  const r=rng(212);for(let i=0;i<9;i++){const t=i/8;o+=`<path d="M${f(600+t*400)} 524L${f(340+t*920)} 838" stroke="#3a2818" stroke-width="2" opacity=".5"/>`}
  for(let i=0;i<40;i++){const x=340+r()*920,y=812+r()*24;o+=`<path d="M${f(x)} ${f(y)}l${f(-8+r()*16)} ${f(4+r()*6)}" stroke="#2a1a10" stroke-width="1.5" opacity=".6"/>`}
  o+=`<g transform="translate(800 520)"><ellipse cy="0" rx="20" ry="6" fill="#2a1a10"/><path d="M-16 0Q-18 -20 0 -24Q18 -20 16 0Z" fill="#6a4a2a"/><path d="M-10 -24Q-16 -50 -6 -70H6Q16 -50 10 -24Z" fill="#fff0c8" opacity=".5"/><ellipse class="flk" cx="0" cy="-48" rx="4" ry="10" fill="#ffd27a"/></g>`;
  [[640,600,.8],[960,600,.8],[560,760,1],[1040,760,1]].forEach(([x,y,k])=>{o+=`<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="54" ry="16" fill="#2a1c12" opacity=".5"/><path d="M-50 -6Q-44 18 0 20Q44 18 50 -6Z" fill="#7a5a3a"/><ellipse cy="-6" rx="50" ry="12" fill="#5a3f28"/></g>`});
  o+=`<path d="M600 760L660 720" stroke="#a89070" stroke-width="5" stroke-linecap="round"/>`;
  if(n.draw)o+=`<g transform="translate(800 712) rotate(-4)"><rect x="-90" y="-56" width="180" height="112" fill="#f0e8d4"/><rect x="-60" y="-30" width="120" height="60" rx="6" fill="none" stroke="#b06a2a" stroke-width="3"/>${[[-40,-44],[40,-44],[-40,44]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#3a6a9a" stroke-width="3"/>`).join('')}<path d="M32 42q8 6 16 0" stroke="#d04a3a" stroke-width="3" fill="none"/>${[[-40,-16],[40,-16],[-40,16],[40,16]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#e8b84a"/>`).join('')}</g>`;
  o+=chair(230,700,1.15)+chair(1370,700,1.15,1);
  return o},

 /* the cob bread oven behind the house */
 hearth_oven:(s,n)=>{const morn=n.morn,lit=n.lit;const p=morn?Object.assign({},A.PAL.dusk,{sky:['#4a4a7a','#b07a86','#f4c08a'],sun:'#ffd0a0',lite:'#f4c08a'}):A.PAL[A.pk(s)=='dusk'?'late':A.pk(s)];
  let o=A.defs(p,A.cob)+A.skyL(p,morn?1200:700,morn?520:600)+(morn?A.stars(20,221,260,.4):A.stars(160,221,420))+A.ridge(222,460,110,p.far)+A.mist(480,.12,23)+A.ridge(223,540,40,p.mid)+A.trees(224,1300,1600,560,4,mix(p.mid,'#000000',.3),.9)+A.land(p,600)+A.grass(225,600,900,500,p.grass,6,26,1.2);
  o+=`<path d="M-20 380Q40 360 260 370V780H-20Z" fill="url(#cob)"/><path d="M-40 390Q110 330 290 372" stroke="#2c3626" stroke-width="30" fill="none"/>`;
  o+=`<path d="M600 390L1250 360L1260 384L606 416Z" fill="#2a1f18"/><path d="M604 392L1250 362" stroke="${p.lite}" stroke-width="2" opacity=".45"/><rect x="636" y="410" width="18" height="340" fill="#21170f"/><rect x="1196" y="380" width="18" height="370" fill="#21170f"/>`;
  if(lit)o+=warmAt(920,640,460,320,.8);
  const r=rng(227);o+=`<rect x="660" y="712" width="520" height="22" rx="6" fill="#5a5660"/>`;for(let i=0;i<10;i++)o+=`<ellipse cx="${f(680+i*54+r()*6)}" cy="${f(744+r()*6)}" rx="${f(28+r()*6)}" ry="${f(18+r()*4)}" fill="${mix('#4a4852','#6a6670',r())}"/>`;
  o+=`<path d="M690 712Q690 450 920 438Q1150 450 1150 712Z" fill="url(#cob)"/><path d="M720 600Q760 470 920 456" stroke="#c8a078" stroke-width="3" fill="none" opacity=".4"/>`;
  for(let i=0;i<30;i++){const x=720+r()*400,y=480+r()*220;o+=`<path d="M${f(x)} ${f(y)}l${f(8+r()*10)} ${f(-3+r()*6)}" stroke="#c8a870" stroke-width="1.5" opacity=".4"/>`}
  o+=`<path d="M860 712V640Q860 596 920 596Q980 596 980 640V712Z" fill="${lit?'#ffb050':'#120c0a'}"/>`;
  if(lit)o+=[0,1,2].map(i=>`<path class="flk" style="animation-duration:${1.2+i*.3}s" d="M${880+i*20} 712C${876+i*20} 680 ${894+i*20} 660 ${900+i*20} 620C${908+i*20} 660 ${924+i*20} 680 ${920+i*20} 712Z" fill="${['#ff8a3a','#ffd27a','#f06a2a'][i]}"/>`).join('')+[0,1,2].map(i=>`<ellipse cx="920" cy="580" rx="34" ry="22" fill="#a49cb0" opacity=".3" filter="url(#soft)" class="smk" style="animation-delay:-${i*3.3}s"/>`).join('');
  else if(n.k=='hearth_ovhand')o+=`<path d="M1000 716V650Q1000 604 1060 604Q1120 604 1120 650V716Z" fill="#4a3624" transform="rotate(10 1060 716)"/>`;
  else o+=`<path d="M850 716V644Q850 592 920 592Q990 592 990 644V716Z" fill="#4a3624"/><path d="M886 600V716M920 592V716M954 600V716" stroke="#33251a" stroke-width="3"/>`;
  o+=`<path d="M1180 744L1240 440" stroke="#6a5030" stroke-width="7" stroke-linecap="round"/><path d="M1222 446L1262 452L1252 524L1212 516Z" fill="#7a5c3a"/><path d="M1226 448L1262 452" stroke="#2a1a10" stroke-width="5"/>`;
  if(n.loaves)o+=`<g transform="translate(470 810)"><rect x="-140" y="-8" width="280" height="22" rx="6" fill="#6a4a2a"/>${[-60,60].map(x=>`<ellipse cx="${x}" cy="-30" rx="58" ry="34" fill="#a8642a"/><ellipse cx="${x-10}" cy="-42" rx="34" ry="12" fill="#d08a42" opacity=".6"/><path d="M${x-30} -44q30 -14 60 0" stroke="#f0c888" stroke-width="4" fill="none"/>`).join('')}</g>`;
  return o+A.grass(226,820,900,240,'#0b0d0a',30,70,2.2)},

 /* the lamp, close */
 hearth_lamp:(s,n)=>{const low=n.low;let o=room(161,'#2a1e16','#3e2c1e');
  o+=`<rect x="950" y="140" width="500" height="460" rx="14" fill="#0b0e22"/>`;
  if(low)o+=starsIn(162,960,150,480,300,60)+`<path d="M950 470Q1100 440 1250 460T1450 450V600H950Z" fill="#11131c"/><path d="M1260 600V500L1300 480L1340 500V600Z" fill="#1a1416" opacity=".9"/>`+(s.lit?`<circle cx="1120" cy="560" r="40" fill="url(#warm)" class="pulse"/><circle cx="1120" cy="560" r="4" fill="#ffd08a"/>`:'');
  else o+=`<ellipse cx="1150" cy="440" rx="200" ry="150" fill="url(#warm)" opacity=".35"/><path d="M1120 600V480Q1120 440 1150 432Q1180 440 1180 480V600Z" fill="#3a2a1e" opacity=".5"/><circle cx="1150" cy="404" r="24" fill="#3a2a1e" opacity=".5"/>`;
  o+=`<path d="M1200 140V600M950 370H1450" stroke="#2a1d12" stroke-width="10"/><path d="M930 606H1470" stroke="#2a1d12" stroke-width="16"/>`;
  o+=`<rect y="640" width="${W}" height="260" fill="#3e2a1a"/><path d="M0 642H${W}" stroke="#a07850" stroke-width="2" opacity=".5"/>`;
  const r=rng(163);for(let i=0;i<10;i++)o+=`<path d="M${f(r()*W)} ${f(670+r()*220)}h${f(80+r()*240)}" stroke="#2a1c10" stroke-width="2" opacity=".5"/>`;
  o+=`<ellipse cx="420" cy="780" rx="44" ry="12" fill="none" stroke="#2a1a10" stroke-width="4" opacity=".6"/>`;
  o+=warmAt(640,440,low?260:620,low?200:460,low?.5:.9);
  const fy=low?488:440;
  o+=`<g transform="translate(640 0)"><ellipse cx="0" cy="640" rx="90" ry="14" fill="#1a120a" opacity=".6"/><path d="M-70 640Q-74 610 -50 600H50Q74 610 70 640Z" fill="#8a6a3a"/><path d="M-56 600Q-70 560 -40 530H40Q70 560 56 600Z" fill="#c8a060" opacity=".45"/><path d="M-60 576Q0 568 60 576" stroke="#e8b060" stroke-width="3" opacity=".7"/><rect x="-26" y="510" width="52" height="22" rx="4" fill="#6a5030"/><path d="M-18 510Q-46 470 -30 420Q-18 380 -16 300H16Q18 380 30 420Q46 470 18 510Z" fill="#fff4dc" opacity=".16" stroke="#fff4dc" stroke-opacity=".4" stroke-width="2"/><g class="flk" style="animation-duration:2.6s"><path d="M0 ${fy}C-12 ${fy+24} -10 ${fy+46} 0 508C10 ${fy+46} 12 ${fy+24} 0 ${fy}Z" fill="#ffd27a"/><ellipse cx="0" cy="${low?500:488}" rx="4" ry="${low?4:10}" fill="#fff6da"/></g></g>`;
  if(!low&&n.k!='hearth_lalow')o+=moth(760,330);
  if(low)o+=dim(.2);
  return o},

 /* the letter, flat on the table */
 hearth_desk:(s)=>{let o=A.defs(A.PAL.night)+`<rect width="${W}" height="${H}" fill="#3a2818"/>`;const r=rng(171);
  for(let i=0;i<12;i++)o+=`<path d="M0 ${f(i*80+r()*20)}C400 ${f(i*80+r()*40-20)} 1000 ${f(i*80+r()*40)} ${W} ${f(i*80+r()*30)}" stroke="#2a1c10" stroke-width="${f(2+r()*3)}" fill="none" opacity=".6"/>`;
  o+=warmAt(200,160,900,600,.75);
  if(s.hearth_pages)o+=[[330,470,-14],[300,520,6],[360,500,-4]].map(([x,y,a],i)=>`<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-120" y="-150" width="240" height="300" fill="${['#ddd0b0','#e4d8bc','#d6c8a6'][i]}"/>${lines(172+i,-100,-120,200,240,8,'#6a5a46')}</g>`).join('');
  if(s.hearth_drawing)o+=`<g transform="translate(1310 420) rotate(5)"><rect x="-130" y="-110" width="260" height="220" fill="#f0e8d4"/><circle cx="80" cy="-60" r="26" fill="#f0c030"/><path d="M62 -64h36" stroke="#1a1a1a" stroke-width="7"/>${[0,1,2,3,4,5].map(i=>{const a=i*1.05;return `<path d="M${f(80+Math.cos(a)*32)} ${f(-60+Math.sin(a)*32)}l${f(Math.cos(a)*14)} ${f(Math.sin(a)*14)}" stroke="#f0c030" stroke-width="3"/>`}).join('')}${[[-90,40,50,'#3a5a9a'],[-50,40,46,'#c04a5a'],[-10,10,80,'#d07a2a']].map(([x,y,h,c])=>`<circle cx="${x}" cy="${y-h}" r="10" fill="none" stroke="${c}" stroke-width="3"/><path d="M${x} ${y-h+10}V${y}M${x-12} ${y-h+24}H${x+12}M${x} ${y}l-8 16M${x} ${y}l8 16" stroke="${c}" stroke-width="3"/>`).join('')}${[[40,60],[96,64]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="22" ry="12" fill="none" stroke="#8a6a3a" stroke-width="3"/><path d="M${x-22} ${y-8}l-14 -10M${x-22} ${y-6}l-16 4" stroke="#8a6a3a" stroke-width="3"/>`).join('')}</g>`;
  o+=`<g transform="translate(760 480) rotate(-3)"><rect x="-290" y="-258" width="600" height="540" fill="#000" opacity=".25"/><rect x="-300" y="-270" width="600" height="540" fill="#e9ddc2"/><path d="M-300 -90H300M-300 90H300" stroke="#cbbd9e" stroke-width="2" opacity=".7"/>${lines(175,-250,-220,500,330,12,'#4a3a2a')}${A.cairn(170,190,.9,'#d8caa8','#4a3a2a')}${s.hearth_wrote=='stone'?`<ellipse cx="174" cy="${f(190-63*.9-11)}" rx="7" ry="5" fill="#d8caa8" stroke="#4a3a2a" stroke-width="1.5" transform="rotate(14 174 ${f(190-63*.9-11)})"/>`:''}${s.hearth_wrote&&s.hearth_wrote!='stone'?lines(176,-250,150,300,60,2,'#2a3a5a'):''}</g>`;
  return o+pencil(1160,630,-24)},

 /* the bed under the wool blanket */
 hearth_bed:(s)=>{let o=room(181,'#2e2232','#3e2e2a',`<clipPath id="hbl"><path d="M480 580Q900 560 1320 600V770Q900 800 480 780Z"/></clipPath>`);
  o+=archWin(1050,180,160,260,182,30)+boards(780);
  if(s.stove)o+=warmAt(-40,620,520,360,.6);
  o+=`<path d="M180 250H440" stroke="#2a1c10" stroke-width="10"/>${[220,310,400].map(x=>`<circle cx="${x}" cy="262" r="7" fill="#1a120a"/>`).join('')}`;
  o+=`<path d="M220 266L180 290L170 360L196 366L200 330V430H244V330L248 366L274 360L264 290Z" fill="#3a5a8a"/><path d="M196 360l-2 -20M248 360l2 -20" stroke="#8aa0c0" stroke-width="3" opacity=".6"/>`;
  o+=`<path d="M310 266L262 420Q310 440 358 420Z" fill="#9a3a2a"/><path d="M270 414l-6 22M290 424l-2 22M330 424l2 22M350 414l6 22" stroke="#9a3a2a" stroke-width="3"/>`;
  o+=`<path d="M396 266Q384 360 392 450H408Q414 360 404 266Z" fill="#d8b040"/>`;
  o+=`<rect x="290" y="520" width="40" height="320" rx="8" fill="#3a2818"/><path d="M300 640H1320V820H300Z" fill="#2a1c12"/><path d="M1300 640v200" stroke="#21160e" stroke-width="24"/>`;
  o+=`<ellipse cx="420" cy="600" rx="90" ry="42" fill="#d8ccb4"/><ellipse cx="430" cy="596" rx="44" ry="18" fill="#b8ac94" opacity=".7"/>`;
  o+=`<path d="M480 580Q900 560 1320 600V770Q900 800 480 780Z" fill="#d8c8a8"/><g clip-path="url(#hbl)">${[[560,20,'#3a4a7a'],[604,12,'#3a4a7a'],[800,64,'#9a3a2a'],[1060,20,'#3a4a7a'],[1104,12,'#3a4a7a'],[1240,30,'#9a3a2a']].map(([x,w,c])=>`<rect x="${x}" y="540" width="${w}" height="280" fill="${c}"/>`).join('')}</g><path d="M480 580Q900 560 1320 600" stroke="#f0e4cc" stroke-width="3" fill="none" opacity=".5"/>`;
  o+=`<g transform="translate(1400 800)"><path d="M-60 0Q-64 -40 -50 -50H50Q64 -40 60 0Z" fill="#6a4a2a"/>${[0,1,2,3].map(i=>`<path d="M-58 ${-10-i*10}H58" stroke="#4a3018" stroke-width="2"/>`).join('')}<circle cx="-10" cy="-58" r="20" fill="#d8b040"/><path d="M10 -70L50 -110M20 -66L64 -98" stroke="#c8b898" stroke-width="3" stroke-linecap="round"/></g>`;
  return o+dim(.3,'#0a0c1c')},

 /* dreams: the house remembering */
 hearth_dream:(s,n)=>{const v=n.dv||'',r=rng(241);let o=A.mdefs(['#3a2c5a','#1a1430','#08060f'],'#f0c890')+A.mbase([[800,450,700,.3],[380,300,300,.22],[1260,640,320,.22]]);
  o+=`<g class="drift" style="animation-duration:70s" opacity="${v=='none'?.08:.3}"><path d="M440 760C436 600 450 470 500 420L1100 420C1150 470 1164 600 1160 760Z" fill="none" stroke="#f0c890" stroke-width="3"/><path d="M400 430C520 320 1080 320 1200 430" fill="none" stroke="#a8c890" stroke-width="3"/><path d="M590 640V560Q590 520 640 520Q690 520 690 560V640Z" fill="#f0c890" opacity=".25"/><path d="M900 760V620Q900 580 950 580Q1000 580 1000 620V760Z" fill="none" stroke="#f0c890" stroke-width="2"/></g>`;
  /* the dream is lit from inside: a warm window in the remembered house, threads of thought, slow rising bubbles */
  if(!v)o+=`<g class="mpulse" style="animation-duration:7s">${A.glowAt(640,590,170,.6)}<path d="M590 640V560Q590 520 640 520Q690 520 690 560V640Z" fill="#ffdca0" opacity=".45"/></g>`+`<g opacity=".5">${A.hyph(245,6,[100,120,1500,800],'#f0c890',1.6,1,'#fff0d0')}</g>`;
  if(v!='none')o+=A.bubs(244,14,[150,300,1450,1000],8,30,'#f8e8c8');
  if(v=='build'){for(let i=0;i<7;i++){const y=880-i*48;o+=`<path d="M300 ${y}Q800 ${f(y-14-r()*10)} 1300 ${y}V${y+46}H300Z" fill="${mix('#6a4a34','#a87a52',i/7)}" opacity="${f(.35+i*.06)}"/>`;for(let k=0;k<6;k++)o+=`<path d="M${f(340+r()*900)} ${f(y+10+r()*20)}q14 -10 28 0" stroke="#f0d8a8" stroke-width="2" fill="none" opacity=".4"/>`}o+=A.glowAt(800,620,260,.3)}
  if(v=='table'){o+=`<path d="M560 560H1040L1180 700H420Z" fill="#f0c890" opacity=".08"/><path d="M560 560H1040L1180 700H420Z" fill="none" stroke="#f0d8a8" stroke-width="3" opacity=".6"/>`;[[560,500,1],[800,470,.9],[1000,510,.6]].forEach(([x,y,k])=>{o+=`<g transform="translate(${x} ${y}) scale(${k})"><g class="mbreathe" style="animation-duration:${f(5+r()*3)}s"><circle cy="-70" r="34" fill="url(#mgl)" opacity=".9"/><path d="M-50 40Q-50 -30 0 -36Q50 -30 50 40Z" fill="url(#mgl)" opacity=".8"/></g></g>`});o+=`<g transform="translate(1180 560)"><path d="M-36 -90V60M36 -90V60M-36 -20H36M-44 20H44" stroke="#f0d8a8" stroke-width="3" opacity=".45"/><path d="M-16 -60q16 12 32 0" stroke="#ffe8b0" stroke-width="3" fill="none" class="mpulse"/></g>`}
  if(v=='fire'){for(let i=14;i>=0;i--){const k=1-i/16,x=800+Math.sin(i*.7)*180*(1-k*.4),y=880-Math.pow(i/14,.7)*440;o+=`<g transform="translate(${f(x)} ${f(y)}) scale(${f(k*1.1)})">${A.glowAt(0,-30,90,.5)}<path class="flk" style="animation-duration:${f(1.2+r())}s" d="M-22 0C-24 -30 -8 -46 0 -76C4 -48 24 -32 22 0Z" fill="#ffb060" opacity=".85"/><path d="M-30 4H30" stroke="#5a3a28" stroke-width="6"/></g>`}o+=`<path d="M440 900L560 760" stroke="#8a6a44" stroke-width="12" stroke-linecap="round"/><circle cx="562" cy="758" r="8" fill="#ffb060" class="mpulse"/>`}
  if(v=='earth'){[[520,'#c8a870'],[660,'#8a8078'],[790,'#a85a3a']].forEach(([y,c],i)=>{o+=`<path d="M0 ${y}Q800 ${y-30} 1600 ${y}V${y+140}H0Z" fill="${c}" opacity=".3"/>`;for(let k=0;k<30;k++)o+=`<circle cx="${f(r()*W)}" cy="${f(y+10+r()*110)}" r="${f(2+r()*(3-i))}" fill="#fff0c8" class="mpulse" style="${A.anim(r,6,4)}"/>`});for(let k=0;k<20;k++){const x=r()*W,y=540+r()*340;o+=`<path d="M${f(x)} ${f(y)}l${f(30+r()*40)} ${f(-8+r()*16)}" stroke="#f0d070" stroke-width="2" opacity=".45"/>`}o+=A.hyph(242,4,[1150,150,1500,420],'#e8d8b0',2.5,1)}
  if(v=='none')o+=A.stars(160,243,900,.6)+`<path d="M998 420A200 200 0 1 1 960 330" fill="none" stroke="#f0d8a8" stroke-width="3" opacity=".6"/>`+A.glowAt(800,450,260,.3);
  return o+A.mlens}
};

/* ================= the living layer: one focal motion per scene ================= */
const LIVE={
 hearth_ring:(s,n)=>{const md=ringMode(s,n);return A.LDEF+(md=='lit'?A.glow(800,640,260,200,.35)+A.sparks(149,800,500,110,12)+A.motes(148,700,900,480,700,12,'#ffc070'):md=='coal'?A.glow(800,740,240,80,.3,'pulse'):'')},
 hearth_wood:()=>A.LDEF+A.glow(1560,720,300,220,.35),
 hearth_burn:(s,n)=>A.LDEF+A.glow(800,620,320,160,n.ash?.2:.45)+(n.ash?A.motes(262,300,1300,500,860,10,'#c8c0c8'):A.sparks(262,800,800,700,10)),
 hearth_kitchen:s=>A.LDEF+(s.stove?A.glow(355,505,260,160,.4)+A.steam(560,356,3,34,190)+A.motes(191,300,700,300,600,10):A.motes(192,1250,1410,200,420,8,'#dfe6f4')+A.rays(1330,300,4,760,24,128,207,.3)),
 hearth_bench:s=>A.LDEF+(s.stove?A.glow(800,620,700,90,.3,'pulse'):'')+A.glow(760,374,120,110,.45,'flick')+`<path class="flk" style="animation-duration:1.7s" d="M760 387c-6 -6 -5 -15 0 -24c5 9 6 18 0 24Z" fill="#ffd690"/>`+A.motes(233,620,920,240,560,8),
 hearth_table:()=>A.LDEF+A.glow(800,470,300,220,.45)+A.steam(692,600,2,26,189)+A.steam(980,606,2,24,188)+A.motes(193,560,1040,300,560,10),
 hearth_oven:(s,n)=>A.LDEF+(n.lit?A.glow(920,650,200,140,.5)+A.motes(194,860,980,380,600,10,'#ffc070'):n.morn?'':A.ffly(195,100,1500,700,880,6)),
 hearth_lamp:(s,n)=>A.LDEF+A.glow(640,470,n.low?120:300,n.low?100:240,n.low?.4:.5)+(n.low?'':A.motes(196,400,900,200,600,12)),
 hearth_desk:()=>A.LDEF+A.glow(200,160,320,240,.3)+A.motes(197,200,1400,100,800,14)+`<g class="mdr" style="animation-duration:11s">${moth(380,250)}</g>`,
 hearth_bed:s=>A.LDEF+(s.stove?A.glow(0,620,300,260,.25):'')+A.rays(1130,300,4,660,22,118,208,.3)+A.motes(198,1050,1210,180,440,8,'#dfe6f4'),
 hearth_dream:()=>A.LDEF+A.motes(199,0,1600,100,850,24,'#f0d8a8')
};

/* ================= things you can touch ================= */
const HOTS={
 hearth_ring:[
  {id:'bench',label:'The log bench',at:[330,790,170,40],t:"A split log, flat side up, worn smooth as a saddle by people sitting. On the firelit side the wood is warm. On the other side the dew is already coming.",snd:['wood_knock_2',{v:.07}]},
  {id:'pot',label:'The clay pot',at:[520,830,50,45],t:s=>s.hearth_pot==1?"The clay pot, warm, its holes glowing like a small house with the lamps lit.":"A clay pot with a lid full of holes, black inside. For carrying embers, from one fire to the next.",snd:['hearth_clay',{v:.06}]},
  {id:'sky',label:'The sparks and the stars',at:[800,250,320,140],t:"Sparks climb out of the fire and go up and up, and you lose them among the stars, and can't tell any more which were which."},
  {id:'heat',label:'The heat',at:[800,700,170,70],t:(s,n)=>n.out?"The stones are still warm. You hold your palms over them as you would over a sleeping animal.":"Heat on your face, cold on your back. You are the place where the two meet."},
  {id:'woodpile',label:'The woodpile',at:[1400,600,120,80],t:"Under the lean-to, split wood sorted by kind. Somebody stacked it bark up, so the rain runs off. Somebody thought about the rain.",snd:['wood_light_1',{v:.08}]},
  {id:'trees',label:'The dark beyond the light',at:[200,540,170,110],t:"Out past the reach of the fire, something moves, and stops, and moves. The fire makes a room. The night is the house around it.",snd:'owl'}
 ],
 hearth_wood:[
  {id:'apple',label:'The pale wood',at:[395,570,140,160],t:"Apple. The cut ends pale, almost pink, the rings tight. It smells, faintly, of the orchard it came from.",snd:['wood_light_1',{v:.08}]},
  {id:'pine',label:'The yellow wood',at:[690,570,140,160],t:"Pine, the ends yellow and beaded with resin that shines in the dark like small eyes. Your fingers come away sticky and smelling of forest.",snd:['wood_knock_1',{v:.07}]},
  {id:'juniper',label:'The red wood',at:[985,570,140,160],t:"Juniper, red at the heart, its bark in shaggy strips. When you snap a splinter the smell is so strong you can taste it.",snd:['wood_light_1',{v:.08,rate:1.2}]},
  {id:'green',label:'The heap set apart',at:[1410,760,120,70],t:"Rounds with tight bark and wet ends, set apart from the rest. Green. Knock two together and they thud instead of ring.",snd:['wood_knock_2',{v:.08,rate:.7}]},
  {id:'block',label:'The chopping block',at:[1250,800,90,80],t:"A chopping block, its top cut into a thousand small valleys. An axe leans against it, the handle dark where the hands go.",snd:['hearth_chop',{v:.08}]},
  {id:'roof',label:'The lean-to roof',at:[690,280,400,60],t:"Under this roof the wood stays dry. That is most of what fire asks of you, long before you strike anything."}
 ],
 hearth_mflame:[
  {id:'grain',label:'The ridges of light',at:[800,220,500,90],t:"Each ridge of light is a year. Wide ones were wet summers. Thin ones were dry. The tree's whole life is written in the glow, and it is letting you read it."},
  {id:'cracks',label:'The glowing squares',at:[380,680,200,130],t:"The charcoal has split into squares, glowing at the seams, like a field of tiny hearths seen from very high up."},
  {id:'rise',label:'The sparks',at:[1200,460,200,240],t:"Sparks rise past you, slow from in here, each one a small sun on its way to being a star for a moment, and then dark.",snd:'chime'}
 ],
 hearth_burn:[
  {id:'paper',label:'The paper',when:(s,n)=>!n.ash,at:[800,610,260,110],t:(s,n)=>n.burn?"The paper curls toward the heat, as if it has been wanting to all along.":"A scrap of paper, soft, a little torn at one corner. Big enough for one true thing.",snd:['paper_1',{v:.08}]},
  {id:'pencil',label:'The pencil stub',when:(s,n)=>!n.burn&&!n.ash,at:[300,780,90,40],t:"A pencil stub, sharpened with a knife, the end chewed. Somebody thought hard with this."},
  {id:'ash',label:'The grey page',when:(s,n)=>n.ash,at:[800,610,260,110],t:"A grey ghost of a page. You could still read it if you bent close. You don't."},
  {id:'coals',label:'The coals',at:[800,850,400,50],t:"The coals under it, patient. They will take anything you give them and turn it into the same three things: warmth, light, ash.",snd:['fire_catch_1',{v:.04,lp:1200}]},
  {id:'sparks',label:'The sparks',at:[800,300,300,150],t:"Sparks lift off the burning edge and wink out, one by one, like words said aloud and then let go."}
 ],
 hearth_kitchen:[
  {id:'firebox',label:'The firebox',at:[355,505,90,60],t:s=>s.stove?"Through the slits in the firebox door, the fire: white at the heart, orange at the edges, talking to itself in small clicks.":"The firebox door hangs open on a cold grate.",snd:['iron_open_1',{v:.07}]},
  {id:'damper',label:'The damper',at:[307,195,50,60],t:"The damper handle on the pipe. Turn it across and the fire slows. Turn it along and the fire roars. The whole house's warmth hangs on this small iron key.",snd:['hearth_iron_close',{v:.05}]},
  {id:'jar',label:'The jar on the shelf',at:[1010,235,45,50],t:"On the warm shelf above the stove: a jar with a cloth tied over its mouth, a pale sour paste inside. A slow bubble rises in it as you watch.",opens:["Lean down into the jar","st0"],snd:'bub'},
  {id:'bowl',label:'The wooden bowl',at:[1120,620,110,50],t:s=>s.hearth_dough?"The bowl under its cloth. You don't lift it. You can almost feel it breathing.":"The wooden bowl, worn pale inside. So many loaves have left it smooth as an egg.",snd:['soft_1',{v:.08}]},
  {id:'woodbox',label:'The woodbox',at:[1400,690,110,70],t:"Split wood, sorted by size. The smell of it, dry and sweet, is half of what makes this room feel like somewhere.",snd:['wood_light_1',{v:.07}]},
  {id:'window',label:'The small window',at:[1330,310,90,110],t:"A small window over the woodbox. Someone once drew a sun on the fogged glass with a finger. It never quite washed off. When the room steams up, the sun comes back."}
 ],
 hearth_bench:[
  {id:'hands',label:'The handprints',at:[1270,600,120,40],t:"Three handprints in the clay: large, middle, small. The small one pressed so hard the palm went deep, as if it wanted to be sure."},
  {id:'fourth',label:'The empty outline',at:[1440,610,50,35],t:s=>been(s,'hearth_hand4')?"The outline you laid your hand in. It still doesn't fit. It still holds.":"An outline scratched around nothing, wide enough for any hand."},
  {id:'pipe',label:'The stovepipe',at:[170,280,50,200],t:"The stovepipe comes down and goes into the bench, carrying the fire's breath through the earth before it lets it go.",snd:['tick_1',{v:.05,rate:.7}]},
  {id:'niche',label:'The niche',at:[760,345,60,80],t:"A small arched niche in the wall, just big enough for a candle stub or a folded note. The clay around it is smudged with fingerprints, as if it has been reached into often."},
  {id:'sheep',label:'The sheepskin',at:[705,580,170,30],t:"A sheepskin along the bench, the wool flattened where someone always sat. You can tell which end they liked.",snd:['cloth_1',{v:.08}]}
 ],
 hearth_table:[
  {id:'chair4',label:'The far chair',at:[1130,450,70,90],t:"The far chair is pushed in, tidy, as if nobody has ever sat in it. The other three are pulled out a little.",snd:['wood_light_1',{v:.06,rate:.7}]},
  {id:'marks',label:'The table edge',at:[800,825,300,30],t:"The edge of the table, scored with a thousand knife marks. Bread, onions, apples, letters opened with a blade."},
  {id:'lamp',label:'The lamp',at:[800,480,40,50],t:"The lamp at the far end, turned low. Everything at the table leans toward it a little.",snd:['glass_1',{v:.05}]},
  {id:'bowl',label:'Your bowl',at:[560,760,70,30],t:"Your bowl, and a spoon worn flat on one side by a habit that wasn't yours.",snd:['hearth_clay',{v:.05}]},
  {id:'drawing',label:'The drawing',when:(s,n)=>n.draw,at:[800,712,90,60],t:"The crayon drawing. The smile floating over the fourth chair has no face yet. It doesn't look sad about it.",snd:['paper_1',{v:.06}]}
 ],
 hearth_oven:[
  {id:'dome',label:'The dome',at:[920,540,200,90],t:(s,n)=>n.lit?"The dome is too hot to touch now. Heat comes off it in waves you can see, bending the stars behind it.":"The dome is cool and rough under your palm, earth and straw. It holds heat the way the ground holds a footprint.",snd:['crumble_1',{v:.05}]},
  {id:'mouth',label:'The mouth',at:[920,655,60,50],t:(s,n)=>n.lit?"Inside the mouth the fire curls up along the dome and rolls back down, as if the oven were breathing it.":"The small arched mouth. Just the size for a loaf, and a hand."},
  {id:'plinth',label:'The stones under it',at:[920,740,260,30],t:["The oven sits on a bed of stones, up off the wet ground. A wall is only as good as what it stands on.",{e:"Foundation at least 6 inches above grade; 12-18 is better."}],snd:['step_stone_2',{v:.07}]},
  {id:'peel',label:'The peel',at:[1225,560,40,160],t:"A wooden peel leaning on the post, its blade thin and scorched at the tip. It has slid more loaves than anyone counted.",snd:['wood_knock_2',{v:.07}]},
  {id:'sky',label:'The sky',at:[400,200,300,120],t:(s,n)=>n.morn?"Morning comes up pink over the ridge. The smoke from the oven goes straight up into it.":"Over the oven roof, the first stars. The smoke, when there is smoke, goes up to meet them."},
  {id:'house',label:'The back of the house',at:[120,560,110,160],t:"The back wall of the house, close enough to touch. The same earth as the oven. Probably the same hands."}
 ],
 hearth_lamp:[
  {id:'flame',label:'The flame',at:[640,470,40,50],t:(s,n)=>n.low?"A bead of gold on the wick. It is enough.":"The flame stands up in its glass, steady as a held breath. It has burned since you lit it, and has never once been the same flame.",snd:['glass_1',{v:.04}]},
  {id:'oil',label:'The oil',at:[640,580,80,50],t:"The reservoir is half full. Oil, a cloth wick, and air. It will last the night if you let it."},
  {id:'moth',label:'The moth',when:(s,n)=>!n.low&&n.k!='hearth_lalow',at:[760,330,40,40],t:"A moth taps at the glass. Again. Again. It doesn't seem to mind that it can't get in.",snd:['soft_1',{v:.03,rate:2}]},
  {id:'window',label:'The window',at:[1200,370,250,220],t:(s,n)=>n.low?"Through the window, the night, all of it, now that you've stopped outshining it.":"In the window, the room, golden. You in it. Nothing outside."},
  {id:'table',label:'The table',at:[400,780,280,60],t:"The table under the lamp, scrubbed and oiled. A pale ring where someone once set a hot pot down and was sorry."}
 ],
 hearth_desk:[
  {id:'cairn',label:'The little drawing',at:[930,650,70,60],t:s=>s.hearth_wrote=='stone'?"Five stones, and a sixth on top, a bit crooked. Yours.":"Five stones, one on another, in pencil. You saw them on the road: cairns, one after another, all the way here."},
  {id:'hand',label:'The handwriting',at:[730,400,200,80],t:"The handwriting slants forward, as if leaning into a wind. It presses hardest at the ends of lines.",snd:['paper_1',{v:.06}]},
  {id:'pencil',label:'The pencil',at:[1160,630,90,40],t:"A pencil stub, sharpened with a knife. It has written more than it has left.",snd:['page_1',{v:.05}]},
  {id:'pages',label:'The other pages',when:s=>s.hearth_pages,at:[330,490,140,140],t:"The pages you found, fanned out. The same slant on every one, across what must have been years.",snd:['page_1',{v:.06}]},
  {id:'drawing',label:'The crayon drawing',when:s=>s.hearth_drawing,at:[1310,420,140,120],t:"The crayon drawing. The sun is wearing sunglasses. The girl has drawn herself the tallest, taller than the house."},
  {id:'light',label:'The lamplight',at:[180,150,150,120],t:"Lamplight from the corner, lying on the page like a hand."}
 ],
 hearth_bed:[
  {id:'blanket',label:'The blanket',at:[860,690,300,80],t:"Wool, heavy and rough and warm, striped red and cream and indigo. The red stripe is woven thickest in the middle, where a body would lie.",snd:['cloth_1',{v:.08}]},
  {id:'pillow',label:'The pillow',at:[420,600,90,50],t:"A dent in the pillow, the shape of someone's head. You put your hand in it. Cool now."},
  {id:'pegs',label:'The pegs',at:[310,340,170,110],t:"Three pegs: a blue work shirt worn white at the elbows, a red wool shawl, a yellow scarf. Hung up as if somebody meant to wear them tomorrow.",snd:['cloth_1',{v:.06,rate:.8}]},
  {id:'window',label:'The window',at:[1130,310,100,140],t:"The window over the bed looks east. Whoever slept here woke up with the goats."},
  {id:'basket',label:'The basket',at:[1400,780,80,60],t:"A basket by the bed. Yellow wool on two needles, a few inches done. Set down, it seems, a minute ago.",snd:['soft_1',{v:.06}]}
 ],
 hearth_dream:[
  {id:'house',label:'The house of light',when:(s,n)=>!n.dv||n.dv=='build',at:[800,420,300,120],t:"The outline of the house, drawn in light, as if it were remembered rather than built."},
  {id:'voices',label:'The voices',when:(s,n)=>!n.dv,at:[1300,700,160,120],t:"Outside, through the unfinished wall: laughter, and the wet slap of mud thrown into place.",snd:'breath'},
  {id:'build',label:'The layers',when:(s,n)=>n.dv=='build',at:[800,760,300,100],t:"Each layer of the wall is a different day. You can see fingers in every one."},
  {id:'figures',label:'The ones at the table',when:(s,n)=>n.dv=='table',at:[760,480,280,120],t:"Three shapes of light around the table. The smallest one turns toward you."},
  {id:'chair',label:'The fourth chair',when:(s,n)=>n.dv=='table',at:[1180,560,80,90],t:"The fourth chair, made of light, with nothing in it but a smile."},
  {id:'fires',label:'The fires',when:(s,n)=>n.dv=='fire',at:[800,640,200,200],t:"The fires go back and back, getting smaller, never going out."},
  {id:'stick',label:'The stick in your hand',when:(s,n)=>n.dv=='fire',at:[500,830,90,70],t:"A stick someone handed you. Still warm from their hand."},
  {id:'grains',label:'The grains',when:(s,n)=>n.dv=='earth',at:[800,650,400,160],t:"Every grain of sand is a small stone that was once part of a mountain. Each one glows a little, holding the day."},
  {id:'roots',label:'The root',when:(s,n)=>n.dv=='earth',at:[1320,290,160,120],t:"A root passes through, slow as a thought."},
  {id:'circle',label:'The open circle',when:(s,n)=>n.dv=='none',at:[800,450,220,220],t:"A circle drawn in light, not quite closed, as if the hand slipped. Or as if it was left open on purpose.",snd:'chime'},
  {id:'warm',label:'The warmth',when:(s,n)=>n.dv=='none',at:[800,800,300,80],t:"Warmth, belonging to nothing."},
  {id:'motes',label:'The drifting lights',at:[280,250,160,120],t:"Small lights drift through the dream like dust in a sunbeam. You don't have to understand them."}
 ],
 /* added to Chapter One's fire circle */
 fire:[
  {id:'hearth_coal',label:'The coals',when:s=>s.lit,at:[800,805,120,30],t:"Under the flames, the coals: a deep throbbing red, every one of them breathing. Look long enough and one of them seems to open.",opens:["Fall into the coal","hearth_mf0"],snd:['fire_catch_1',{v:.05,lp:1200}]}
 ]
};

/* ================= the story ================= */
const N={
 /* ---------- the fire circle: keeping a fire ---------- */
 hearth_f0:{art:'hearth_ring',where:'The fire circle',t:["You stay. Everything else is somewhere out in the dusk: the barn, the water, the house. Here there is only the fire, and it is hungry in a way you are beginning to understand.","A fire is not a thing you make once. It is a thing you keep.",{v:"It will teach you, if you let it. How will you listen?"}],
  c:[["Watch what it asks for","hearth_fwatch",way('watch')],["Feed it, and get it wrong","hearth_ftry",way('try')],["Sit, and let it show you","hearth_fsit",way('sit')]]},
 hearth_fwatch:{art:'hearth_ring',t:["You watch. The flames lean, always, toward the side the air comes from. Where two sticks touch, the fire runs along the seam between them. Where a log lies flat on the ash, it smokes and sulks.","It wants three things at once: something to burn, heat enough to keep burning, and air. Take any one away and it goes.",{e:"Fuel, heat and air. Small to big. Leave gaps: a fire breathes through the spaces you leave it."}],
  c:[["Help it breathe","hearth_fair"],["Ask it what it wants","hearth_fask",way('ask')]]},
 hearth_ftry:{art:'hearth_ring',t:["You take the biggest log from the pile and lay it right across the middle, to get it over with.","The flames go flat. Smoke pours out sideways, thick and yellow, into your eyes. The fire isn't dead, but it has stopped talking to you.",{v:"Whatever catches first goes down first."}],
  c:[["Pull it back off","hearth_fair"],["Blow on it, hard","hearth_fblow"]]},
 hearth_fblow:{art:'hearth_ring',t:["You get down on your knees and blow as hard as you can. Ash leaps up into your face. You sit back coughing, eyes streaming, grey to the eyebrows.","Then you try again, gently. A long slow breath, the way you'd cool soup. Under the log a coal brightens, and brightens, and a flame stands up out of it as if it had only been waiting to be asked nicely."],
  c:[["Go on","hearth_fair"]]},
 hearth_fsit:{art:'hearth_ring',t:["You sit on the log bench and do nothing. It takes a while to stop wanting to help.","Then the fire starts showing you things. The pop of a pocket of sap, giving up. A log that settles with a sigh. The flames shrinking, the light going redder, the heat coming lower and steadier, from the heart instead of the edges.",{v:"Nothing in it is in a hurry, and none of it is wasted."}],
  c:[["Listen to the woods it burns","hearth_fwoods"],["Think of all the ways to make one","hearth_fmake"],["Let it burn down to its heart","hearth_fheart"]]},
 hearth_fmake:{art:'hearth_ring',t:["You count them, the way you might count the doors of a house.","You can rub wood on wood until the dust smokes, the way the hand drill does. You can strike a spark from stone and steel. You can gather the sun through a glass. Or you can carry fire from a fire that is already burning.","Every way but the last is hard. The last is the oldest: never letting it go out at all.",{e:"Rub, strike, gather the sun, or carry it. Of all of them, keeping a fire is the oldest skill."}],
  c:[["Learn to keep it","hearth_fheart"]]},
 hearth_fask:{art:'hearth_ring',t:["\"What do you want?\" you ask it, out loud. You feel foolish, and ask again anyway.","It doesn't answer. It leans. Toward the gap between two sticks. Toward your side, where the night air comes down off the ridge. Toward the dry end of a branch you are holding without knowing it.","Someone carved this on a beam in the barn, years ago:",{l:"The land doesn't respond to control. It responds to relationship."},"It seems to mean fire, too."],
  c:[["Give it what it's leaning toward","hearth_fair"]]},
 hearth_fair:{art:'hearth_ring',t:["You lift the smothering stick and lean it on another, so there's a gap under them like a little doorway. The flame finds it at once and climbs in.","Small sticks first, then bigger, each one laid where the fire can reach it, none so close they choke it.","It's less like building something than like making room."],
  c:[["Listen to the woods it burns","hearth_fwoods"],["Let it burn down to its heart","hearth_fheart"]]},
 hearth_fwoods:{art:'hearth_wood',where:'The woodpile',t:["You walk over to the lean-to. Under the slant roof, split wood stacked by kind, the cut ends turned out like faces.","Pale ends. Yellow ends beaded with resin. Red ends that smell like a closet full of old coats. And off to one side, a heap with its bark still tight and its ends still wet.",{e:"Dry wood, never green, never treated. Dead standing wood is usually ready here; green wood wants 1-2 years. Hardwood (oak, fruit woods, apple) burns hotter and longer. Pine, fir, spruce and juniper: more smoke, more popping."},{v:"Which will you give it?"}],
  c:[["The pale apple wood","hearth_fapple"],["The yellow pine","hearth_fpine"],["The green wood, to see","hearth_fgreen",way('try')]]},
 hearth_fapple:{art:'hearth_ring',where:'The fire circle',t:["You carry back two pieces of apple and lay them on, a little apart. They catch slowly. Then the smell comes up: sweet, like something baking far away.","This was a tree. For years it made apples, and dropped them, and someone picked them up. Now it is giving the last thing it has, the summers it stored in its wood.","It burns steady and slow. It doesn't need watching."],
  c:[["Let it burn down to its heart","hearth_fheart"]]},
 hearth_fpine:{art:'hearth_ring',where:'The fire circle',t:["You lay on the yellow pine. It goes up fast and bright and loud, popping, spitting, resin hissing in beads along the grain.","A spark jumps out and lands on your sleeve. You brush it off and it leaves a small black hole. You move your feet back.","Pine is wonderful for starting a fire and poor for keeping one. It is all enthusiasm. You find you like it anyway."],
  c:[["Let it burn down to its heart","hearth_fheart"]]},
 hearth_fgreen:{art:'hearth_ring',where:'The fire circle',t:["You lay on a piece of the green wood. It doesn't catch. It hisses. Water bubbles out of the cut ends and boils there, and steam rises with the smoke.","The fire spends everything it has trying to dry the log out. Around it the flames shrink.","In a year or two it will be exactly what a fire wants. Tonight it is only early.",{v:"Some things are only waiting for their time."}],
  c:s=>been(s,'deep_gr0')?[["Lift it off, and let the fire find its heart","hearth_fheart"]]:[["Put your ear close to the hissing end","deep_gr0",s=>s.zo=[800,700]],["Lift it off, and let the fire find its heart","hearth_fheart"]]},
 hearth_fheart:{art:'hearth_ring',bed:'hearth_ringcoal',coal:1,where:'The fire circle',t:["The flames go down. What's left is the heart of it: a bed of coals, red and orange and a deep throbbing rose, every one of them breathing.","No smoke now, and almost no sound. Just heat, coming off in waves you can see bending the stars.",{v:"Will you keep it till morning?"}],
  c:[["Bank it under its ash","hearth_fbank",way('feel')],["Carry some of it inside","hearth_fpot",way('try')],["Let it go out","hearth_fout",way('sit')]]},
 hearth_fbank:{art:'hearth_ring',bed:'hearth_ringcoal',bank:1,fx:s=>s.hearth_bank=1,t:["With a stick you rake the coals together into one heap, close, so they keep each other warm. Then you draw the ash up over them, all the way, the way you'd pull a blanket over someone asleep.","The light goes out of the circle. The heat doesn't. You can feel it through the grey, steady as a body.",{e:"Rake the coals into a heap and bury them under ash. Banked, a fire sleeps for hours. In the morning, brush the ash back, add tinder, and breathe."},"The fire isn't gone. It is only resting, the way you will be soon."],
  c:[["Sit with it a while","hearth_fafter"],back()]},
 hearth_fpot:{art:'hearth_ring',bed:'hearth_ringcoal',coal:1,pot:1,fx:s=>{if(!s.hearth_pot)s.hearth_pot=1},t:["By the bench sits a clay pot with a lid full of small holes, black inside from use. You put a handful of ash in the bottom, lift three good coals in with two sticks, and settle the lid.","The holes glow. The pot is warm in your hands and getting warmer. You are carrying fire.","People carried it like this for a very long time: from one camp to the next, from an old hearth to a new one, so it never had to be made again from nothing."],
  c:[["Take it to the house","hearth_fpotin"],["Set it down by the ring","hearth_fafter"]]},
 hearth_fpotin:{art:'hearth_kitchen',where:'The house',fx:s=>{s.hearth_stovewas=s.stove?1:0;s.stove=1;s.hearth_pot=2},t:s=>[s.hearth_stovewas?"You carry the pot across the dark yard and into the house, and tip the coals into the stove, onto the bed of its own. Two fires become one fire. The iron ticks, as if in greeting.":"You carry the pot across the dark yard and into the house. In the cold stove you make a nest of shavings, tip one coal into it, and breathe. Once. Again. The nest blooms. You feed it small, then smaller than you'd think, then a little bigger.","Fire from the ring of stones, warming the house. It walked here in your hands.",{v:"The same fire. It only changed rooms."}],
  c:[["Stay with the stove a while","hearth_k0"],["Look around the room","housein"]]},
 hearth_fout:{art:'hearth_ring',bed:'hearth_ringcoal',coal:1,t:["You let it go. You don't add anything. You only watch.","The coals dim one by one, from the edges in. Red, then less red, then a grey that still glows if you breathe on it. You don't breathe on it.","The last coal holds on longer than the others. Then it doesn't.",{v:"Letting it end is part of keeping it."}],
  c:[["Sit in the dark","hearth_fdark"]]},
 hearth_fdark:{art:'hearth_ring',out:1,bed:'hearth_ringout',t:["Without the fire, the night comes all the way in. At first it is only black. Then your eyes open, the way a hand opens.","The stars come out that the fire was hiding. Hundreds. The ridge, the shape of the barn, the pale line of the path. The dark was full the whole time.","You aren't cold yet. The stones are still giving back the heat you gave them."],
  c:[back("Walk back through the dark")]},
 hearth_fafter:{art:'hearth_ring',bed:'hearth_ringcoal',after:1,where:'The fire circle',t:s=>[s.hearth_bank?"You sit by the grey mound. Now and then a seam in the ash glows and fades, like an eye opening and closing in sleep.":"You sit by the coals with the clay pot warm at your feet.","Under the flat rock by the ring, half out of the dirt, a scrap folded in oilcloth. Pencil, in a slanted hand:",{l:"Last match, April 3rd. Forty minutes with the hand drill, some language I won't write down. Fire."},{l:"Someone will come to hold the board."}],
  c:s=>{const o=[];if(!been(s,'hearth_mf0'))o.push(["Look into the coals until you fall in","hearth_mf0",s=>s.zo=[800,760]]);if(!been(s,'hearth_bw0'))o.push(["Give the fire something","hearth_bw0"]);o.push(back());return o}},

 /* ---------- inside the coal: a small world ---------- */
 hearth_mf0:{art:'hearth_mflame',hid:1,where:'Inside the coal',t:["You look into one coal until it is the only thing there is. Then it is bigger than you. Then you are inside it.","Canyons of light. The grain of the wood runs away on every side in long glowing ridges, split into squares like the back of some great sleeping animal. Heat comes up through you like a tide.",{v:"Something here is letting go, and it has been letting go for a long time."}],
  c:[["Ask what is burning","hearth_mfl1"],["Let go of your edges","hearth_mfb1"]]},
 hearth_mfl1:{art:'hearth_mflame',hid:1,d:1,t:["Close up, nothing here is solid. Where the wood is still wood, the heat drives the water out first: that was the hiss, the steam, the sap popping.","Then the wood itself comes apart into gases, and the gases rise and meet the air, and that is the flame. The flame is not the wood burning. It is the wood's breath, burning just above it.","What's left glows without any flame: charcoal, burning slowly from the outside in.",{e:"Heat drives out the water, then the wood breaks down into gases that burn as flame. What is left is charcoal, which glows. Ash is what the fire can't take."}],
  c:[["Where did it all come from?","hearth_mfl2"],["Feel the heat as your own","hearth_mfb2"]]},
 hearth_mfl2:{art:'hearth_mflame',hid:1,d:1,sun:1,t:["Ask the wood where it came from and it would say: the air.","A tree takes air in through its leaves, and with sunlight and water it builds itself, ring by ring, out of almost nothing you can see. Wood is mostly air and light, folded up and put away.","So this heat on your face is old summer. Every afternoon that tree stood in the sun is coming back out now, all at once, into the dark.",{v:"Every fire is a summer, let go."}],
  c:[["And the ash?","hearth_mfl3"]]},
 hearth_mfl3:{art:'hearth_mflame',hid:1,d:1,t:["Below you the ash gathers, soft and pale, finer than flour. It is the part of the tree that came up out of the ground through the roots: the earth in it.","The fire can't take that, so it gives it back. To the garden. To the ash-water the old ones used for corn, carefully, because ash-water bites.",{e:"Simmer dry corn in clear wood-ash water until the skins slip, then rinse it well. Ash water is lye, and lye is caustic: clean hardwood ash, gloves, pour slowly and away from your face."},"Somewhere on this land, someone wrote:",{l:"Nothing leaves this place. It just changes clothes."}],
  c:[["Rise out of the coal","hearth_mfone"]]},
 hearth_mfb1:{art:'hearth_mflame',hid:1,d:2,t:["You stop holding the shape of a person. It is easier here than anywhere. The heat doesn't push against you, because there is no you for it to push against.","You glow. Not the way a lamp glows. The way the coal does: from all the way inside, slow, bright, dim, bright, like breathing.","Somewhere a long way off, a person is sitting on a log bench with a hot face. You are sort of them. You are mostly this."],
  c:[["Rise with the flame","hearth_mfb2"],["Ask what is burning","hearth_mfl1"]]},
 hearth_mfb2:{art:'hearth_mflame',hid:1,d:2,t:["You rise as flame. You are the tree, giving back its years. Here is a thin ring: a dry summer, and you remember the thirst. Here is a wide one: rain, rain, everything easy. You let them go one at a time, each one a small burst of light.","It doesn't hurt. It is the opposite of hurt. It is setting down something you have carried for a hundred years.",{v:"Who is burning?"}],
  c:[["Become the smoke","hearth_mfb3"]]},
 hearth_mfb3:{art:'hearth_mflame',hid:1,d:2,smoke:1,t:["You thin out. You are smoke now, climbing, spreading, a long pale scarf over the yard. You drift through the cracks of the barn and a goat breathes you in and out again without waking.","You settle into the trees, and the trees take you in through their leaves, a little, and begin, very slowly, to build you back into wood.","There is no edge here between the fire and the night. There never was."],
  c:[["Come back down as warmth","hearth_mfone"]]},
 hearth_mfone:{art:'hearth_mflame',hid:1,d:1,t:s=>[been(s,'hearth_mfb1')?"You come back down the way warmth comes down: into the stones, into the ground, into a pair of hands held out to the coals.":"You rise out of the coal through the shimmering air.","Water, then gas, then flame, then light. Then ash, which is earth again. Then smoke, which is air again, which is tree again.",{v:"Fire only ever gives back."}],
  c:[["Open your eyes","hearth_mfback"]]},
 hearth_mfback:{art:'hearth_ring',bed:'hearth_ringcoal',coal:1,where:'The fire circle',t:s=>["You blink. A coal, a ring of stones, your face hot and your back cold.",been(s,'hearth_mfb1')?"For a moment the warmth on your skin and the warmth in the coal are the same warmth, and you can't tell which side of it you're on.":"You know now what you're watching: water leaving, wood breathing out, old summer coming home.","The coal breathes. Bright, dim, bright."],
  c:[["Go on","@from"]]},

 /* ---------- what burns away ---------- */
 hearth_bw0:{art:'hearth_burn',where:'The fire circle',t:["On the bench, under a stone, a scrap of paper and a stub of pencil, as if someone left them for exactly this.","You understand without being told. You write something down, and you give it to the fire.",{v:"What would you give it?"}],
  c:[["A fear","hearth_bwfear",s=>s.hearth_gave='fear'],["A rule I live by","hearth_bwrule",s=>s.hearth_gave='rule'],["Who I was, before","hearth_bwwho",s=>s.hearth_gave='who']]},
 hearth_bwfear:{art:'hearth_burn',burn:1,t:["You write it small. It looks different on paper: smaller than it is inside you, and more honest.","You hold it over the coals. At first it doesn't want to go. Then one corner browns, and curls, and catches.","Your chest does something odd while it burns. First the old tightening. Then, under it, curiosity: what is it, really, this thing you've carried so far? Then, under both, something quieter.","In the journal of the one who lived here:",{l:"First panic. Then curiosity. Then something under both of them that felt like trust."}],
  c:[["Watch it go","hearth_bwash"]]},
 hearth_bwrule:{art:'hearth_burn',burn:1,t:["You write down a rule. One you have lived by so long you thought it was you. It fits on one line.","The paper catches. The rule goes black, and then, for a moment, the words shine orange and readable, brighter than they ever were in pencil.","Somewhere on this land, someone else did the same:",{l:"Tonight I burned the notebook of rules. It's all in the hands now."}],
  c:[["Watch it go","hearth_bwash"]]},
 hearth_bwwho:{art:'hearth_burn',burn:1,t:["You try to write down who you were before you came here. Your name. Your work. The things you used to say when people asked.","It takes both sides of the scrap. It feels like too much to burn, and also like hardly anything.","It goes up all at once, bright, and you laugh, surprised at how light the smoke is.","In a slanted hand, on a wall somewhere on this land:",{l:"Last night I tried to remember who I was. Nobody came. It was the most peaceful thing I've ever felt."}],
  c:[["Watch it go","hearth_bwash"]]},
 hearth_bwash:{art:'hearth_burn',ash:1,t:s=>["The paper is gone, but its shape stays a moment longer: a grey ghost lying on the coals, the words still there, pale on dark. "+({fear:"Your fear, in ash.",rule:"Your rule, in ash.",who:"Your old name, in ash."}[s.hearth_gave]||""),"A breath of wind comes down off the ridge. The ghost lifts, breaks into a hundred grey flakes, and is gone into the dark.",{v:"What burns away was never the fire's to keep. Or yours."}],
  c:[["Sit a while longer","hearth_fafter"],back()]},

 /* ---------- the stove and the kitchen ---------- */
 hearth_k0:{art:'hearth_kitchen',where:'The kitchen',t:["You stay by the stove. The room comes forward around it, the way a face comes out of the dark when someone lifts a lamp.","Behind the stove, a corner you hadn't noticed: a shelf of jars, a sack of flour, a wooden bowl worn pale inside, a black skillet, a crock of beans set to soak by someone who expected to be here.",{v:"What does the house want to teach you tonight?"}],
  c:s=>{const o=[["How to keep a stove","hearth_ks1"],["Bread","hearth_kb0"],["Supper","hearth_ksup"]].filter(x=>!been(s,x[1]));return o.length?o:[["Look around the room","housein"]]}},
 hearth_ks1:{art:'hearth_kitchen',t:["The stove is iron and fire and air, and the air is the part you steer. Low on the door, a slide. Up on the pipe, a flat handle: the damper.","Open, the fire roars and the heat runs up the chimney. Closed down, it slows and settles and gives its heat to the iron instead.",{e:"The book's winter fire: small dry wood (1-3 inches), burned hot. One 2-3 hour morning fire can warm a well-insulated room all day."},"Along the wall the stovepipe doesn't go straight up. It turns, and runs, and disappears into a long low bench of earth."],
  c:[["Feed it the way you'd guess","hearth_kfeed",way('try')],["Follow the pipe to the bench","hearth_kbench",way('watch')]]},
 hearth_kfeed:{art:'hearth_kitchen',t:["You open the door and fill the firebox, three big rounds, to get ahead of the night.","It roars, then chokes. Smoke curls out around the door. The room goes hazy and sharp. Behind the iron the fire sulks, too crowded to breathe.",{v:"A big fire is mostly smoke."}],
  c:[["Take some out. Lay it small","hearth_kfeed2"]]},
 hearth_kfeed2:{art:'hearth_kitchen',t:["You pull two rounds back out with the poker and set them smoking on the hearthstone. In their place, small split pieces, a little apart.","The fire goes white-hot and quiet. Almost no smoke from the chimney. The iron starts to tick and doesn't stop.","The trick of it seems to be this: small, hot, and often. Never more than it can finish."],
  c:[["Follow the pipe to the bench","hearth_kbench"],["Look around the room","housein"]]},
 hearth_kbench:{art:'hearth_bench',where:'The house',t:s=>["The pipe runs along the wall and dives into a bench built of the same earth as the house: long, low, rounded at the ends, like something poured and left to set.",s.stove?"You put your hand on it. Warm. Not hot. Warm all the way through, like an animal lying in the sun.":"You put your hand on it. Cool now, but the cool of something that knows how to be warm.","The fire's breath goes through it on the way out, and gives the bench its heat instead of giving it to the sky.",{e:"The book's winter fire is the rocket mass heater: small dry wood burned hot, the exhaust run through a cob bench. 80-90% less wood. The bench radiates for 8-24 hours."}],
  c:[["Look at the marks in the clay","hearth_hands",way('watch')],["Lie along it","hearth_kbench2",way('feel')]]},
 hearth_hands:{art:'hearth_bench',t:["Near the end of the bench, pressed into the clay before it dried: hands.","A big one, the fingers long. A middle one, slim, with a ring that left its own small groove. A little one, fat-fingered, pressed so hard the palm went deep.","And beside them a fourth shape, scratched around with a nail. Empty. Somebody drew the outline of a hand that wasn't there.",{v:"Whose is the fourth?"}],
  c:[["Put your hand in the empty one","hearth_hand4"],["Leave it empty","hearth_kbench2"]]},
 hearth_hand4:{art:'hearth_bench',t:["You lay your hand in the outline. It doesn't fit, quite. Your fingers are in the wrong places. Your thumb hangs over the line.","Then you see that the outline doesn't fit any hand exactly. It was drawn wide on purpose, wide enough for anyone.","The clay is warm under your palm. The house settles around you, one long creak in the beams, the way a person shifts to make room on a bench.","Scratched small along the edge:",{l:"If you're reading this, you were always here."}],
  c:[["Lie along the bench","hearth_kbench2"]]},
 hearth_kbench2:{art:'hearth_bench',t:["You lie down along the bench. The warmth comes up into your back slowly, from below, from the earth, steady as a held note.","The clay was ground once. Dug from here, trodden with bare feet, laid a course at a time and left to dry. Now it holds the fire's heat all night and gives it back without being asked.","After a while you can't tell where the warm stops and your back begins. The house breathes in, very slowly, all day. It breathes out all night. You are lying in its breath.","Over the bench, scratched into the wall:",{l:"May we be malleable, malleable with our ideas, our ideals, our beliefs, our bodies, our minds, our relationships."}],
  c:s=>[...(been(s,'hearth_bed0')?[]:[["Go to the bed","hearth_bed0"]]),["Get up, slowly","housein"]]},

 /* ---------- bread ---------- */
 hearth_kb0:{art:'hearth_kitchen',t:["The wooden bowl, worn pale and smooth inside. A sack of flour. A crock of salt. And on the warm shelf above the stove, the jar with the cloth over its mouth.","Bread is flour, water, salt, the living starter, and time. Mostly time.",{e:"Two loaves: 1000 g flour, about 700 g water, 200 g active starter, 25 g salt."},{v:"Flour, water, salt, and something alive. Where do your hands go first?"}],
  c:s=>[been(s,'st0')?["Feed the starter first","hearth_kbfeed"]:["Look into the starter first","st0",s=>s.zo=[1010,235]],["Just begin, with your hands","hearth_kbmix",way('try')],["Ask the bowl how it's done","hearth_kbask",way('ask')]]},
 hearth_kbfeed:{art:'hearth_kitchen',t:s=>["You take the jar down. It smells sour and alive. You keep a spoonful back, feed the rest flour and water, and stir.",been(s,'st0')?"Down there, right now, it is snowing. You know who is eating.":"A bubble breaks at the surface, as if to say thank you.",{e:"Every day keep 50 g and feed it 50 g flour, 50 g water. Ready when it doubles within 4-8 hours of a feeding, or a spoonful floats."},"The fresh feeding needs time to wake. Tonight's bread can use what it already made."],
  c:[["Begin the dough","hearth_kbmix"]]},
 hearth_kbask:{art:'hearth_kitchen',t:["\"How did you do it?\" you ask the bowl. It says nothing, being a bowl.","But on the flour sack, in pencil, two lines, one under the other, in two different hands:",{l:"The bread wants longer than you think. It always does."},{l:"Something here got done while I wasn't watching it. I think that was the whole lesson."}],
  c:[["Begin the dough","hearth_kbmix"]]},
 hearth_kbmix:{art:'hearth_kitchen',t:["Flour in the bowl. The starter, the water. You push your hands in.","It is terrible. It sticks to everything: your fingers, your knuckles, the backs of your hands, in long grey strings. Your hands want to get away from it. You want to fix it.","Pencilled on the bowl's rim, small:",{l:"Don't hover. Taste, hum, add."}],
  c:[["Add more flour, to stop the sticking","hearth_kbflour",way('try')],["Leave it alone a while","hearth_kbrest",way('sit')],["Keep working it, slow","hearth_kbknead",way('feel')]]},
 hearth_kbflour:{art:'hearth_kitchen',t:["You add flour, and more flour, until it stops sticking. It also stops being dough. It's a stiff pale lump that cracks when you fold it, like clay left out in the sun.","You stand there with it, a little ashamed, which is silly, because it's only flour.","You wet your hands and work some water back in, a splash at a time, until it is soft and sticky again. Sticky, it turns out, was what it was meant to be.",{l:"Every time I'm certain, I'm wrong in a new and educational way."}],
  c:[["Leave it alone a while","hearth_kbrest"]]},
 hearth_kbrest:{art:'hearth_kitchen',t:["You scrape your fingers clean, cover the bowl with a cloth, and do nothing. It feels like cheating.","When you lift the cloth, the dough has changed without you. Smoother. Softer. It has started to come together by itself, the flour drinking the water, the strands finding each other in the dark of the bowl.",{l:"Just because you don't see a change doesn't mean something incredible isn't happening underneath."}],
  c:[["Now fold it","hearth_kbknead"]]},
 hearth_kbknead:{art:'hearth_kitchen',t:["Wet hands. Lift one side of the dough, stretch it up until it almost tears, and fold it over. Turn the bowl. Again. Again.","Each time it is a little stronger. It begins to hold itself up. When you stretch a piece thin against the light, the light comes through it like through a leaf.","After a while you stop counting. There is only the lift and the fold and the turn, the soft weight of it, and your breath going along. Your hands are doing something very old, and they seem to know how.",{e:"Folding stretches the wheat's gluten into a net, and the net holds the starter's breath. That is what lets bread rise."}],
  c:[["Salt it, shape it, cover it","hearth_kbcover"]]},
 hearth_kbcover:{art:'hearth_kitchen',fx:s=>s.hearth_dough=1,t:["Salt, worked in. A last fold, tucked into a round with the seam underneath. You set it back in the bowl, lay the cloth over it, and put it where the warmth is gentle.","It looks like nothing. A pale lump under a cloth.","Now it needs the one thing you can't hurry, can't do for it, and can't even watch happen. It needs the night.",{v:"Some things you can only help by leaving them alone."}],
  c:s=>[...(been(s,'hearth_ov0')?[]:[["Go and look at the bread oven","hearth_ov0"]]),["Look around the room","housein"]]},

 /* ---------- supper ---------- */
 hearth_ksup:{art:'hearth_kitchen',sup:1,bed:'hearth_kitchensup',t:["The crock of beans has been soaking since before you came. Someone set it here meaning to cook it tonight. You decide to do it for them.","You pick through them for little stones and find one, and hold it a moment: a pebble that rode in with the harvest, all the way from the field to this bowl. Fresh water, and the pot to the back of the stove, where it's hot but not too hot.",{e:"Pick them over for little stones and rinse. Soak overnight in plenty of water, then simmer until fully tender but not mushy. Soaking first shortens the cook, and on a wood stove that saves fuel."}],
  c:[["Wait with the beans","hearth_kbeans",way('sit')],["Take down the black skillet","hearth_kiron",way('watch')]]},
 hearth_kbeans:{art:'hearth_kitchen',sup:1,bed:'hearth_kitchensup',t:["Beans take what they take. You sit on the bench and watch the lid lift and settle, lift and settle, a little breath of steam each time.","You taste one. Not yet. You wait. You taste another. Soft, but still a heart in it. You wait.","When they're done they are done all at once, creamy through, and the room smells like supper in a house where people live.","On the inside of the crock's lid, scratched:",{l:"Twelve at the table, one pot, and nobody asked what anybody used to be."}],
  c:[["Eat at the long table","hearth_keat"]]},
 hearth_kiron:{art:'hearth_kitchen',sup:1,bed:'hearth_kitchensup',t:["The skillet is heavy and black and slick as a river stone. Not paint. Fat, baked on again and again, a little more each meal, until the iron wears all its suppers like a skin.","You wipe it, warm it at the back of the stove, rub in a thin shine of fat. It drinks it.",{e:"Dry and lightly oiled, never soaking. Fat baked on again and again makes it slick. Preheated, it holds heat: a crisp crust from below."},"Somebody's whole life of cooking is in this pan. Now a little of yours is too."],
  c:[["Eat at the long table","hearth_keat"]]},
 hearth_keat:{art:'hearth_table',where:'The long table',t:["You eat at the long table, from a wooden bowl, with a spoon worn thin on one side by somebody's habit of scraping.","Four chairs. You are in one of them. Two others are pulled out a little, the way chairs are when people have just stood up. The fourth is pushed in neat.","For a moment, almost, you hear it: a spoon against a bowl, a child laughing at nothing, someone talking too long about the soil while everyone else goes quietly sleepy.",{v:"The house remembers everyone who ever ate here."}],
  c:[["Look under the table","hearth_tabdraw",way('watch')],back("Wash the bowl and go out")]},
 hearth_tabdraw:{art:'hearth_table',draw:1,t:["Taped to the underside of the table, where only someone sitting on the floor would find it: a crayon drawing.","The long table from above, four plates, three people with round heads, and the fourth chair drawn in very lightly, nobody in it yet, just a smile floating where a face would be. Under it:",{l:"FOUR AT THE TABLE. ONE IS NOBODY YET."}],
  c:[["Sit in the fourth chair","hearth_chair4"],back("Tape it back, and go out")]},
 hearth_chair4:{art:'hearth_table',t:["You pull out the fourth chair and sit down in it. It creaks once and takes your weight.","You are nobody yet. You sit with that. It doesn't feel like nothing. It feels like a door with no wall around it.","The lamp hums. The beans are warm in you. Somewhere in the walls the house lets out a breath it has been holding since the last time all four chairs were full."],
  c:[back("Go out into the night")]},

 /* ---------- the bread oven ---------- */
 hearth_ov0:{art:'hearth_oven',where:'The bread oven',t:["Behind the house, under a little roof on posts, a round dome of earth sits on a bed of stones like an animal asleep with its chin on its paws. A small arched mouth, a wooden door set across it.","It's made of the same earth as the house. You can see the fingermarks.",{v:"Do you want to wake it?"}],
  c:[["Fire it","hearth_ovfire",way('try')],["Put your hand inside first","hearth_ovhand",way('feel')],back("Let it sleep")]},
 hearth_ovhand:{art:'hearth_oven',t:["You lift the door aside and reach into the mouth. Cool air. Fine ash on the floor, soft as cloth. The inside of the dome is smooth and curved and black.","It smells of every loaf it ever made. You couldn't explain how a smell can be that old and that kind.","Under your fingers, near the mouth, a few marks pressed into the clay: a small cairn. Someone signed it."],
  c:[["Fire it","hearth_ovfire"],back("Let it sleep")]},
 hearth_ovfire:{art:'hearth_oven',lit:1,bed:'hearth_ovenlit',t:["You lay a fire deep inside the dome, shavings, kindling, then split wood, and light it from a coal. It catches and roars, and the smoke rolls along the curve of the roof and pours out of the mouth.","The inside goes black with soot. You keep feeding it. After a long while the black begins to burn away, and the clay of the dome turns pale, almost white, in the firelight.",{e:"The cob oven is ready when you can hold your hand 6 inches over the floor for 3-4 seconds. Bread goes in first."}],
  c:[["Test it with your hand","hearth_ovtest",way('feel')],["Sit with your back against it and wait","hearth_ovwait",way('sit')]]},
 hearth_ovwait:{art:'hearth_oven',lit:1,bed:'hearth_ovenlit',t:["You sit on the stones with your back against the dome. It warms through your coat slowly, then all at once, until you have to lean forward.","The stars come out over the little roof. The oven ticks as it heats. There's nothing to do. You let there be nothing to do."],
  c:[["Now test it","hearth_ovtest"]]},
 hearth_ovtest:{art:'hearth_oven',lit:1,bed:'hearth_ovenlit',fx:s=>s.hearth_oven=1,t:s=>["You rake the coals to the sides and hold your hand flat over the floor. You pull it back almost at once. Too hot. Bread would burn before it rose.","You wait, and try again, and again. At last you can hold it there for three breaths, four, before the heat says enough.",s.hearth_dough?"The oven is ready. The dough is not. It is in the house under its cloth, wanting the whole night.":"The oven is ready. There is no bread. You laugh at yourself, alone in the dark behind a house.",{v:s.hearth_dough?"Two things, each ready on its own clock.":"Ready, for nothing. It doesn't seem to mind."}],
  c:[["Close its door, and let it hold the heat","hearth_ovclose"]]},
 hearth_ovclose:{art:'hearth_oven',t:s=>["You sweep the last coals out into the ash pail and set the wooden door across the mouth. The dome sits in the dark, hot all the way through, giving its heat to the cold air like a sleeping body.","By morning it will be cooler, still warm. It will want firing again. That's all right. It knows how.",s.hearth_dough?"In the house, the dough. Out here, the oven. Two things waiting for each other in the dark.":"It will be here when there is bread."],
  c:[back()]},

 /* ---------- baking (any chapter after the first, once the dough has had its night) ---------- */
 hearth_bk0:{art:'hearth_oven',morn:1,where:'The bread oven',t:["Morning. You lift the cloth. The dough has more than doubled in the night: domed, soft, full of breath, pocked with small holes, smelling sour and sweet.","You tip it out, cut it in two, shape two rounds, tucking each one tight, and let them rest while you go out to the oven.","In the journal, a line you keep coming back to:",{l:"I came back because there was bread to bake."}],
  c:[["Fire the oven","hearth_bk1"]]},
 hearth_bk1:{art:'hearth_oven',morn:1,lit:1,bed:'hearth_ovenlit',t:["You fire the dome the way it likes, and wait, and rake the coals out, and sweep the floor with a wet broom that hisses on the hot clay.","Hand over the floor. Three breaths. Four. Ready.","You slide the loaves in on the wooden peel, one, two, and set the door across the mouth. Bread goes in first, while the oven is at its hottest."],
  c:[["Wait for the bread","hearth_bk2",way('sit')]]},
 hearth_bk2:{art:'hearth_oven',morn:1,loaves:1,fx:s=>s.hearth_baked=1,t:["The smell comes first, out around the edges of the door, and the whole yard fills with it. A bird lands on the oven roof to see.","When you lift the door the loaves are dark gold, split along the top where they rose. You knock on the bottom of one. It sounds hollow, like a drum.","On the board, cooling, the crust crackles. A small, fine music. The bread is singing to itself.",{v:"It was never only yours to make."}],
  c:[["Leave one loaf on the gate post","hearth_bk3"],back()]},
 hearth_bk3:{art:'gate',where:'The gate',t:["You wrap one loaf in a cloth and walk it down to the gate, and set it on the post where anyone coming along the road would see it.","You don't know who it's for. That seems to be the point.","Aja wrote it in a cedar drawer:",{l:"Leave it unlocked for whoever comes next."}],
  c:[back()]},

 /* ---------- the lamp ---------- */
 hearth_la0:{art:'hearth_lamp',where:'The house',t:["You sit at the table with the lamp in front of you. The flame stands up straight in its glass, steady, a small gold tongue that only moves when you breathe.","Around it, a circle of light the size of the table. Past the edge of the circle the room goes soft. Past the window, the night.",{v:"What does a light do?"}],
  c:[["It shows me things","hearth_lashow",way('watch')],["It makes the dark darker","hearth_ladark",way('feel')],["It calls things to it","hearth_lamoth",way('sit')]]},
 hearth_lashow:{art:'hearth_lamp',t:["In the lamplight the table shows you everything it has been: knife scores, a burn ring, a child's careful initial cut with a nail and then guiltily rubbed at, the pale grain worn into hollows where elbows went.","Small things. The kind you never see by day, because daylight is everywhere at once.","Scratched under the lamp's base, where only someone lifting it to clean would find it:",{l:"People who notice small things are exactly who this place is for. Y."}],
  c:[["Turn it down","hearth_lalow"]]},
 hearth_ladark:{art:'hearth_lamp',t:["You look up from the lamp to the window. There's nothing out there. Only the room again, golden, and you in it, looking back.","The brighter the lamp, the less of the night you can see. The yard, the fire ring, the stars: all of it gone behind your own reflection.","Someone wrote about this, on this land:",{l:"You can't see the light on the hill with the porch light on."}],
  c:[["Turn it down","hearth_lalow"]]},
 hearth_lamoth:{art:'hearth_lamp',t:["A moth finds the lamp. It comes out of the dark in a soft spiral, bumps the glass, falls back, comes again. Its wings are the colour of dust and dry grass, and when the light catches them, of gold.","It doesn't want anything from you. It wants the light the way water wants downhill. You watch it circle, and notice you are leaning a little toward the lamp yourself.","You cup your hands around it, very gently. It sits still in the dark of your palms, ticking against your skin, and you carry it to the window and let it go into the night."],
  c:[["Turn the lamp down","hearth_lalow"]]},
 hearth_lalow:{art:'hearth_lamp',low:1,t:s=>["You turn the little wheel and the flame goes down, and down, until it's a bead of gold on the wick.","The room loosens. The corners come closer. And the window opens like an eye: the yard, the ridge, the pale path, stars over the barn"+(s.lit?", and across the yard, very small, your fire.":"."),{v:"A little light, and the night comes closer. It is not unkind."}],
  c:s=>{const o=[];if(s.letterOpen&&!been(s,'hearth_lewrite'))o.push(["Write something by it","hearth_lewrite"]);if(!been(s,'hearth_bed0'))o.push(["Lie down on the bed","hearth_bed0"]);o.push(["Look around the room","housein"]);return o}},

 /* ---------- the letter, and who wrote it ---------- */
 hearth_le0:{art:'hearth_desk',where:'The house',t:["You smooth the letter flat on the table and look at it again, longer.","The hand is careful, a little slanted, pressed hardest at the ends of lines, as if the writer kept making up their mind. The paper has been folded and unfolded many times. At the bottom, instead of a name, the little drawing: five stones, one on another.",{v:"Somebody pressed hard at the ends of their lines. Where will you look for them?"}],
  c:[["Look for more of the same hand","hearth_lelook",way('watch')],["Ask the house","hearth_leask",way('ask')],["Feel the paper","hearth_lefeel",way('feel')]]},
 hearth_lelook:{art:'hearth_desk',fx:s=>s.hearth_pages=1,t:["You go through the house slowly, the way you'd look for something you lost yourself.","In the woodbox, under the kindling, a page in the same slanted hand:",{l:"Before the lights went out there was a quiet. Not silence. More like a held breath."},{l:"The world was never the thing holding us together anyway."}],
  c:[["Keep looking","hearth_lelook2"]]},
 hearth_lelook2:{art:'hearth_desk',t:["In a niche in the cob wall, pushed to the back:",{l:"Tried to build the wall alone. It leaned. Called a friend. We finished before sunset."},{l:"I'm accepting the lesson. Slowly. Like cob."},"And pinned inside the cupboard where the starter lives:",{l:"Amiya offered me a worm. I declined, graciously."}],
  c:[["Lay them all out together","hearth_lewho"]]},
 hearth_leask:{art:'hearth_desk',fx:s=>s.hearth_drawing=1,t:["\"Who wrote this?\" you ask the room.","Nothing. Then the house does what it does: settles, a long creak in the beams. A drawer by the bed, not quite shut, slides a finger's width further open.","Inside, a crayon drawing: a man, a woman and a small girl, two goats with enormous ears, and a sun wearing sunglasses. The white goat is labeled JUNIPER. The girl has drawn herself the tallest."],
  c:[["Lay it beside the letter","hearth_lewho"]]},
 hearth_lefeel:{art:'hearth_desk',t:["You close your eyes and run your fingertips over the page. The pencil has pressed grooves into it. You can feel the words better than you can read them.","The deepest groove is under one word. You open your eyes. It's the word fail.","On the back, so faint it was nearly rubbed out, in the same hand:",{l:"I failed at most of it at least once. Some of it I'm still failing at. I keep a list."}],
  c:[["Look for the rest of them","hearth_lewho"]]},
 hearth_lewho:{art:'hearth_desk',t:s=>["You lay out what you have. "+(s.hearth_pages?"Pages in one slanted hand, signed with a Y when they are signed at all.":s.hearth_drawing?"A drawing of three people and two goats, and a letter in a careful slanted hand.":"One letter, a list of failures on its back, and a little cairn."),"A man who wrote things down. A woman who corrected him: on a board by the door, carved long ago, ALWAYS TRUST THE LAND, and under it, the ALWAYS scratched through, in a different hand:",{l:"Trust the land. Check the sky. Ask someone who's lived here longer than you. Aja."},"And a child, somewhere in every room: a crayon sun, a small handprint, a tooth mark on a spoon.",{v:"Does it matter who wrote it?"}],
  c:[["Yes. I want to know them","hearth_lefam"],["No. It was written to whoever came","hearth_lewhoever"]]},
 hearth_lefam:{art:'hearth_desk',t:["Yoshua. Aja. Amiya. You find the names a piece at a time: on a seed jar, under a drawing, in the margin of a page. You say them out loud, once, and the room seems to hold them a moment after.","Where they went, nothing says. In a cedar drawer, in the woman's hand, one more page:",{l:"This was never a hideout. It's a school. We built it so we could learn to leave."},"And under it, smaller:",{l:"We are not going anywhere. We are going everywhere."}],
  c:[["Write back","hearth_lewrite"],["Fold the letter and keep it","housein"]]},
 hearth_lewhoever:{art:'hearth_desk',t:["You turn the letter over in your hands. It says whoever you are. It never needed a name, theirs or yours.","Tucked in the fold, a smaller slip you missed the first time. A conversation, written as if to someone sitting across the table:",{l:"Me: Last one, probably."},{l:"You: Who are you?"},{l:"Me: Whoever's reading. Hi. I've been writing to you the whole time."}],
  c:[["Write back","hearth_lewrite"],["Fold the letter and keep it","housein"]]},
 hearth_lewrite:{art:'hearth_desk',t:["There's a pencil stub on the table, sharpened with a knife. You turn the letter to its clean side.",{v:"What do you write?"}],
  c:[["Thank you","hearth_lew1",s=>s.hearth_wrote='thanks'],["I'm afraid","hearth_lew2",s=>s.hearth_wrote='afraid'],["Nothing. I add a stone to the cairn","hearth_lew3",s=>s.hearth_wrote='stone']]},
 hearth_lew1:{art:'hearth_desk',t:["You write thank you, and then you sit there, because it seems like it should be longer. For the wood in the box. For the beans. For the fire laid ready. For thinking someone would come.","In the end you leave it at thank you. It holds all of that.","A line from one of the pages comes back to you:",{l:"It was never mine. It was just passing through my hands for a while."}],
  c:[["Leave it on the table","housein"]]},
 hearth_lew2:{art:'hearth_desk',t:["You write I'm afraid. Your hand shakes a little on the last word.","Then you look at it. It's true. It is also only two words on a table in a warm room, and you are still here, and the stove is still ticking.","On another page, in the slanted hand:",{l:"Whoever you are, it's your turn. Don't be afraid. Or be afraid, and come anyway. The apples are ripe."}],
  c:[["Leave it on the table","housein"]]},
 hearth_lew3:{art:'hearth_desk',t:["You don't write anything. Above the little drawing of five stones, you draw a sixth, on top, a bit crooked.","That's all. It feels like the most honest thing you could say.","Someone will find it, the way you found theirs, and know that someone was here, and stayed a night, and added a stone."],
  c:[["Leave it on the table","housein"]]},

 /* ---------- the bed, and dreams ---------- */
 hearth_bed0:{art:'hearth_bed',where:'The house',t:["The bed is low and wide, under a wool blanket striped red and cream and indigo. The pillow still has a dent in it, the shape of someone's head.","You sit on the edge. It creaks once and settles. It smells of cedar and wool and, faintly, a person.",{v:"Rest, or only lie here a moment?"}],
  c:[["Close your eyes","hearth_dr0"],["Lie awake and listen to the house","hearth_bedlisten",way('sit')],["Get up again","housein"]]},
 hearth_bedlisten:{art:'hearth_bed',t:s=>["You take your boots off and lie on top of the blanket and listen.",(s.stove?"The stove ticks, slower and slower as it settles, like a heart going calm.":"The cold stove says nothing. The house is listening too.")+" The walls give up the day's warmth in tiny sounds. A mouse somewhere, very busy, very polite. The wind leaning on the door and deciding not to come in.","Your bare feet can feel the house through the bed frame. Every small creak.","Under a child's drawing of two bare feet with ears on their soles, someone wrote:",{l:"Shoes make the ground quiet."}],
  c:[["Close your eyes","hearth_dr0"]]},
 hearth_dr0:{art:'hearth_dream',where:'Asleep',t:["You don't notice falling asleep. You notice that you are standing in the house, and the house is younger.","The walls are wet. Not finished. Light comes in where the roof isn't yet. Outside, voices, laughing, and the wet slap of mud thrown into place.",{v:"The house remembers. Will you let it show you?"}],
  c:[["Go with its memory","hearth_drbuild"],["Go where its fires go","hearth_drfire"],["Go down into the earth of its walls","hearth_drearth"]]},
 hearth_drbuild:{art:'hearth_dream',dv:'build',t:["Three people treading mud in a pit, bare-legged, shrieking at the cold. A girl too small to tread rides on a shoulder and kicks her heels.","They lift the mud in their hands and press it onto the wall, one layer, and wait, and lay the next. A day. Three days. A wall rising like a slow tide.","And before this wall, another, the first one, built in a hurry from whatever was underfoot:",{l:"OUR FIRST WALL CRACKED IN ITS FIRST FROST, TOP TO BOTTOM. I BUILT IT FROM WHATEVER WAS UNDER MY BOOTS AND NEVER ASKED THE EARTH WHAT IT WAS MADE OF. AJA SAYS EARTH WILL TELL YOU, IF YOU LET IT SETTLE."},{e:"Shake soil and water hard in a jar and let it settle for hours: sand, then silt, then clay on top. Good cob soil shows visible clay."}],
  c:[["Stay in the memory","hearth_drtable"]]},
 hearth_drtable:{art:'hearth_dream',dv:'table',t:["Evening in the dream house. The walls are dry and the roof is green. Three people at the long table, a lamp between them, and a fourth chair.","The man is talking, arms wide, about the land. The woman listens with her chin on her hand. The girl is asleep sitting up, a spoon still in her fist.","You can't hear the words, only the warmth of them. Then the girl opens her eyes and looks straight at you, not surprised at all, and pats the empty chair."],
  c:[["Sit down","hearth_drnone"],["Wake","hearth_wake"]]},
 hearth_drfire:{art:'hearth_dream',dv:'fire',t:["You follow the fire. It goes back and back. Tonight's fire, last winter's, the one before. Every fire the stove has held, every fire in the ring of stones, laid one behind another like lamps along a road.","At each one someone is crouching, feeding it, breathing on it. You can't see their faces. Each one turns as you pass, hands you a stick, and goes back to the warmth.","At the very front there is a fire with nobody at it yet. It's yours. You kneel, and you are holding the stick, and breathing on it, and the breath doesn't feel like only yours."],
  c:[["Go deeper","hearth_drearth"],["Wake","hearth_wake"]]},
 hearth_drearth:{art:'hearth_dream',dv:'earth',t:["You sink into the wall. Sand, silt, clay, straw. You were ground once, on a slope above the creek, with roots through you and worms passing through you like slow thoughts.","Then you were dug, and soaked, and trodden by bare feet, laughing feet, and pressed into place by hands. You remember the hands. You remember every one.","Now you stand. All day you drink the sun through the window. All night you give it back to whoever is sleeping. You don't decide to. That is simply what you are.",{v:"A wall is only the ground, standing up a while to keep someone warm."}],
  c:[["Go deeper still","hearth_drnone"]]},
 hearth_drnone:{art:'hearth_dream',dv:'none',t:["Deeper than the wall. Deeper than the ground. No house, no family, no fire. No one to be dreaming it.","And still: warmth. Not anyone's warmth. Just warmth, the way it is before it belongs to a fire or a body or a bench of clay.","You are not there. It is lovely that you are not there. Nothing is missing."],
  c:[["Wake","hearth_wake"]]},
 hearth_wake:{art:'hearth_bed',where:'The house',t:s=>["You wake. The blanket is warm around you. Hardly any time has passed: the window is the same dark, the same stars.",been(s,'hearth_drtable')?"The fourth chair, in your mind, still has the shape of you in it.":been(s,'hearth_drnone')?"For a while you lie still and let your name come back on its own. It does, eventually, a little lighter than it left.":"Your hands smell faintly of clay, which is impossible, and you decide not to mind.",s.hearth_dough?"In the kitchen, under its cloth, the dough is breathing too.":"The house breathes around you, slow and patient, glad of the company."],
  c:[back("Get up, and go out into the night")]}
};

/* ================= sound ================= */
const BEDS={
 hearth_ring:k=>{k.noise('brown',{f:320,v:.1,lfo:[.27,.35]});k.loop('loop_fire_1',.26,{pan:-.1});k.loop('loop_fire_1',.16,{pan:.25,rate:.9});k.crackle(14,.028,0);k.crick(.08+.1*k.nt);k.owls(.03)},
 hearth_ringcoal:k=>{k.noise('brown',{f:200,v:.06,lfo:[.15,.4]});k.loop('loop_fire_1',.08,{lp:700});k.crackle(4,.014,0,2200);k.crick(.14);k.owls(.035)},
 hearth_ringout:k=>{k.wind(.07,380);k.crick(.18);k.owls(.04);k.frogs(.02,-.6,[3,9]);return 4},
 hearth_wood:k=>{k.wind(.08);k.crick(.12);k.crackle(5,.01,.6,1800);k.loop('loop_fire_1',.05,{lp:900,pan:.7})},
 hearth_mflame:k=>{k.hush(.07,240);k.hum(58,.012);k.noise('brown',{f:140,v:.07,lfo:[.2,.5]});k.crackle(9,.012,0,2600);k.every([2,6],()=>k.chime(.006,k.R(-.7,.7),1));return 3},
 hearth_burn:k=>{k.loop('loop_fire_1',.22);k.crackle(18,.03,0);k.noise('pink',{f:1200,v:.015,lfo:[.4,.5]});k.crick(.05)},
 hearth_kitchen:k=>{k.noise('brown',{f:120,v:.05});k.loop('loop_crickets_1',.02,{lp:1200,pan:.6});if(k.S.stove){k.loop('loop_fire_1',.12,{lp:900,pan:-.4});k.crackle(6,.012,-.4,1800);k.every([3,9],()=>k.play('tick_1',{v:k.R(.02,.05),rate:k.R(.5,1.3),pan:-.4,lp:2500}))}},
 hearth_kitchensup:k=>{k.noise('brown',{f:120,v:.05});k.loop('loop_fire_1',.1,{lp:900,pan:-.4});k.crackle(5,.01,-.4,1800);k.loop('hearth_boil',.05,{lp:1200,pan:-.2});k.every([4,10],()=>k.play('tick_1',{v:.03,rate:.7,pan:-.4,lp:2500}))},
 hearth_bench:k=>{k.noise('brown',{f:100,v:.06,lfo:[.05,.4]});k.hum(48,.006);if(k.S.stove){k.crackle(2,.008,-.6,1200);k.every([5,12],()=>k.play('tick_1',{v:.025,rate:.6,pan:-.5,lp:1800}))}},
 hearth_table:k=>{k.noise('brown',{f:110,v:.045});k.loop('loop_crickets_1',.025,{lp:1400,pan:.6});k.hum(120,.003,.1);if(k.S.stove)k.crackle(2,.006,-.7,1200)},
 hearth_oven:k=>{if(k.n.morn){k.wind(.05);k.birds(.9)}else{k.wind(.08);k.crick(.1+.15*k.nt);k.owls(.035)}},
 hearth_ovenlit:k=>{k.loop('loop_fire_1',.2,{pan:.1});k.noise('brown',{f:260,v:.08,lfo:[.2,.4]});k.crackle(10,.02,.1);if(k.n.morn)k.birds(.7);else k.crick(.1)},
 hearth_lamp:k=>{k.noise('brown',{f:100,v:.035});k.hum(120,.003,.2);k.loop('loop_crickets_1',.03,{lp:1500,pan:.6})},
 hearth_desk:k=>{k.noise('brown',{f:110,v:.04});k.hum(120,.003,-.2);k.loop('loop_crickets_1',.025,{lp:1300,pan:.5});k.every([6,14],()=>k.play('tick_1',{v:.02,rate:.6,pan:-.6,lp:2000}))},
 hearth_bed:k=>{k.wind(.03,300);k.noise('brown',{f:90,v:.04});k.every([7,15],()=>k.play('tick_1',{v:.018,rate:.55,pan:-.7,lp:1600}));k.loop('loop_crickets_1',.02,{lp:1100,pan:.7});return 3.5},
 hearth_dream:k=>{k.hush(.05,320);k.hum(66,.01);k.every([5,12],()=>k.chime(k.R(.004,.009),k.R(-.7,.7),1));k.every([9,20],()=>k.breath(.012,k.R(-.5,.5)));return 4.5}
};
const ONE={
 hearth_f0:k=>k.play('wood_light_1',{v:.12}),
 hearth_ftry:k=>{k.play('wood_knock_2',{v:.16,rate:.7});k.whoosh()},
 hearth_fblow:k=>{k.play('blow_1',{v:.2});k.play('blow_1',{v:.12,at:2.2,rate:.9});k.play('fire_catch_2',{v:.18,at:3})},
 hearth_fair:k=>{k.play('wood_light_1',{v:.1});k.play('fire_catch_2',{v:.12,at:1})},
 hearth_fapple:k=>{k.play('wood_light_1',{v:.12});k.play('fire_catch_2',{v:.1,at:1.6})},
 hearth_fpine:k=>{k.play('wood_light_1',{v:.12});for(let i=0;i<7;i++)setTimeout(()=>k.pop(k.R(.05,.12),k.R(-.3,.3)),600+i*k.R(180,420))},
 hearth_fgreen:k=>{k.play('wood_knock_2',{v:.12,rate:.7});k.play('loop_pour_1',{v:.04,rate:1.6,lp:3000,at:1})},
 hearth_fbank:k=>{k.play('hearth_scrape',{v:.08,rate:.6});k.play('crumble_1',{v:.12,at:1});k.play('hearth_sweep',{v:.08,at:2.2})},
 hearth_fpot:k=>{k.play('hearth_clay',{v:.12});k.play('hearth_clay',{v:.08,at:1.3,rate:1.1})},
 hearth_fpotin:k=>{k.steps('dirt',4,.5,.1);k.play('iron_open_1',{v:.12,at:2.4});k.play('blow_1',{v:.14,at:3.4});k.play('fire_catch_1',{v:.16,at:4.6,lp:1800})},
 hearth_fout:k=>k.breath(.03,0,null,.8),
 hearth_fdark:k=>k.play('crumble_1',{v:.05,rate:.6,w:.5}),
 hearth_fafter:k=>k.play('paper_1',{v:.1,at:1.2}),
 hearth_bw0:k=>k.play('paper_1',{v:.14}),
 hearth_bwfear:k=>{k.play('paper_1',{v:.1});k.play('fire_catch_2',{v:.16,at:1.4})},
 hearth_bwrule:k=>{k.play('paper_1',{v:.1});k.play('fire_catch_2',{v:.16,at:1.4})},
 hearth_bwwho:k=>{k.play('paper_1',{v:.1});k.play('fire_catch_1',{v:.18,at:1.2})},
 hearth_bwash:k=>k.breath(.03,.3,null,1),
 hearth_k0:k=>k.play('iron_open_1',{v:.12}),
 hearth_kfeed:k=>{k.play('iron_open_1',{v:.12});k.play('wood_knock_2',{v:.14,at:.8,rate:.7});k.whoosh()},
 hearth_kfeed2:k=>{k.play('wood_light_1',{v:.12});k.play('fire_catch_1',{v:.12,at:1,lp:1800});k.play('hearth_iron_close',{v:.1,at:2})},
 hearth_kbench:k=>k.play('cloth_1',{v:.08,at:.4}),
 hearth_hand4:k=>k.play('crumble_1',{v:.05,rate:.8}),
 hearth_kbench2:k=>k.play('creak_2',{v:.08,rate:.6,at:1.5,w:.6}),
 hearth_kb0:k=>k.play('jar_1',{v:.1}),
 hearth_kbfeed:k=>{k.play('jar_1',{v:.1});k.bub(.03,0)},
 hearth_kbmix:k=>{k.play('mud_1',{v:.08,rate:1.4});k.play('mud_2',{v:.06,rate:1.5,at:1})},
 hearth_kbflour:k=>k.play('cloth_1',{v:.08,rate:1.3}),
 hearth_kbrest:k=>k.play('cloth_1',{v:.08}),
 hearth_kbknead:k=>{for(let i=0;i<3;i++)k.play('mud_2',{v:.05,rate:1.3,at:i*1.4})},
 hearth_kbcover:k=>k.play('cloth_1',{v:.1,at:.6}),
 hearth_ksup:k=>{k.play('hearth_lid',{v:.08});k.play('plop_1',{v:.06,at:1.2})},
 hearth_kbeans:k=>k.play('hearth_lid',{v:.05,at:2,rate:1.2}),
 hearth_kiron:k=>{k.play('tin_1',{v:.06,rate:.6});k.play('hearth_scrape',{v:.05,at:1})},
 hearth_keat:k=>k.play('hearth_clay',{v:.08}),
 hearth_tabdraw:k=>k.play('paper_1',{v:.1}),
 hearth_chair4:k=>k.play('wood_light_1',{v:.1,rate:.6}),
 hearth_ovhand:k=>k.play('crumble_1',{v:.08}),
 hearth_ovfire:k=>{k.play('match_1',{v:.2});k.play('fire_catch_1',{v:.22,at:1});k.whoosh()},
 hearth_ovtest:k=>k.breath(.03,.2,null,.5),
 hearth_ovclose:k=>{k.play('hearth_sweep',{v:.08});k.play('wood_knock_1',{v:.12,at:1.4,rate:.8})},
 hearth_bk0:k=>k.play('cloth_1',{v:.1}),
 hearth_bk1:k=>{k.play('fire_catch_1',{v:.18});k.play('hearth_sweep',{v:.1,at:2})},
 hearth_bk2:k=>{k.play('wood_knock_1',{v:.12,at:1.6,rate:1.3});k.play('wood_knock_1',{v:.1,at:1.9,rate:1.3})},
 hearth_bk3:k=>k.steps('dirt',5,.55,.12),
 hearth_la0:k=>k.play('glass_1',{v:.06}),
 hearth_lamoth:k=>{k.play('soft_1',{v:.03,rate:2});k.play('soft_1',{v:.025,rate:2.2,at:1.1})},
 hearth_lalow:k=>k.play('glass_1',{v:.05,rate:.8}),
 hearth_le0:k=>k.play('paper_1',{v:.12}),
 hearth_lelook:k=>{k.play('wood_light_1',{v:.08});k.play('paper_1',{v:.1,at:1})},
 hearth_lelook2:k=>k.play('page_1',{v:.1}),
 hearth_leask:k=>{k.play('creak_2',{v:.1,rate:.6,w:.6});k.play('wood_light_1',{v:.06,at:1.6,rate:1.4})},
 hearth_lefeel:k=>k.play('paper_1',{v:.06,rate:.8}),
 hearth_lewrite:k=>k.play('page_1',{v:.1}),
 hearth_bed0:k=>{k.play('creak_1',{v:.08,rate:.8});k.play('cloth_1',{v:.08,at:.6})},
 hearth_bedlisten:k=>k.play('cloth_1',{v:.06,rate:.8}),
 hearth_dr0:k=>k.swoop(false),
 hearth_wake:k=>{k.swoop(true);k.play('cloth_1',{v:.06,at:1.4})}
};

/* ================= deeper light: colour that breathes, layered motion, the dream at the edges =================
 Laid over the painters and live layers above, which stay as they are. Every scene gets a colour grade (static, one
 soft-light layer), a pool of light whose hue drifts (the same shape in three colours crossfading, opacity only), and
 two or three more slow moving layers grown from what is really in the picture: heat over the fire, embers, the coal
 breathing at a calm breath's pace, the dough breathing under its cloth, the starter's small bubbles, a light on the
 far hill that only shows when the lamp is low. Counts shrink on narrow screens. Kit classes only, so reduced motion
 and a hidden page stop all of it. Nothing here moves a thing you can touch, so the hotspots stay where they were. */
const C={ember:'#ff9a3c',saffron:'#ffc15a',rose:'#e0526b',plum:'#5a2a6e',verd:'#2fa58a',lichen:'#bcd04a',aspen:'#f2c33a',glacier:'#8fd3ff',ultra:'#2b3aa8',teal:'#3fe0c5',violet:'#b48cff'};
const cap=n=>{let k=1;try{k=innerWidth<500?.55:1}catch(e){}return Math.max(1,Math.round(n*k))};
const rg=(id,c,o0=.9)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o0}"/><stop offset=".35" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
/* a colour grade over the whole picture: top, middle and ground tones, soft-light, never animated */
const grade=(id,top,mid,bot,op=.42)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${bot}"/></linearGradient><rect width="${W}" height="${H}" fill="url(#${id})" opacity="${op}" style="mix-blend-mode:soft-light" pointer-events="none"/>`;
/* one pool of light whose hue drifts: the same shape in each colour, crossfading slowly */
const hue=(id,x,y,rx,ry,cols,op=.35,dur=36)=>`<g opacity="${op}">`+cols.map((c,i)=>rg(id+i,c)+`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id+i})" class="mpulse" style="animation-duration:${dur}s;animation-delay:-${f(i*dur/cols.length)}s"/>`).join('')+'</g>';
/* a bead of light running along a path */
const flow=(d,col,w,op,dur,delay,len=170)=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${len} ${1700-len}" opacity="${op}" class="dflow" style="animation-duration:${f(dur)}s;animation-delay:-${f(delay)}s"/>`;
/* small sharp points of light that come and go */
const glints=(seed,x0,x1,y0,y1,n,cols,r0=1.4)=>{const r=rng(seed);let o='';n=cap(n);for(let i=0;i<n;i++){const x=f(x0+r()*(x1-x0)),y=f(y0+r()*(y1-y0)),c=cols[i%cols.length],R=f(r0+r()*r0);
  o+=`<g class="mpulse" style="animation-delay:-${f(r()*9)}s;animation-duration:${f(5+r()*7)}s"><circle cx="${x}" cy="${y}" r="${f(R*5)}" fill="${c}" opacity=".2"/><circle cx="${x}" cy="${y}" r="${R}" fill="#fffaf0"/></g>`}return o};
/* soft beams from one point, breathing */
const beams=(id,x,y,n,len,spread,dir,col,op=.5,seed=1)=>{const r=rng(seed);let o=`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${len}"><stop offset="0" stop-color="${col}" stop-opacity=".55"/><stop offset=".6" stop-color="${col}" stop-opacity=".14"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><g opacity="${op}">`;
  for(let i=0;i<n;i++){const a=(dir+(n>1?i/(n-1)-.5:0)*spread+(r()-.5)*5)*Math.PI/180,w=.03+r()*.04;
   o+=`<path d="M${x} ${y}L${f(x+Math.cos(a-w)*len)} ${f(y+Math.sin(a-w)*len)}L${f(x+Math.cos(a+w)*len)} ${f(y+Math.sin(a+w)*len)}Z" fill="url(#${id})" class="ray" style="animation-delay:-${f(r()*12)}s;animation-duration:${f(9+r()*8)}s"/>`}
  return o+'</g>'};
/* a soft glow that breathes at a calm breath's pace (about five and a half seconds) */
const breath=(id,x,y,rx,ry,col,op=.5,dur=5.6)=>rg(id,col)+`<g opacity="${op}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})" class="mbreathe" style="animation-duration:${dur}s"/></g>`;
/* two pale points in the dark past the firelight, there and gone */
const eyes=(x,y,k,dur,delay=0)=>`<g class="mpulse" style="animation-duration:${dur}s;animation-delay:-${delay}s"><circle cx="${x}" cy="${y}" r="${f(9*k)}" fill="#cfe8c0" opacity=".18"/><circle cx="${x}" cy="${y}" r="${f(2.6*k)}" fill="#eef8e0"/><circle cx="${f(x+15*k)}" cy="${f(y+1)}" r="${f(9*k)}" fill="#cfe8c0" opacity=".18"/><circle cx="${f(x+15*k)}" cy="${f(y+1)}" r="${f(2.6*k)}" fill="#eef8e0"/></g>`;
/* little curls of handwriting lifting off a burning page like sparks */
const curls=(seed,x,y,w,n,col)=>{const r=rng(seed);let o='';n=cap(n);for(let i=0;i<n;i++){const cx=f(x+(r()-.5)*w),cy=f(y-r()*30);
  o+=`<path d="M${cx} ${cy}q4 -7 8 0t8 0t8 0" stroke="${col}" stroke-width="1.6" fill="none" stroke-linecap="round" class="spark" style="animation-delay:-${f(r()*6)}s;animation-duration:${f(4+r()*3)}s"/>`}return o};
/* cool shadow at the edges of a warm room, so the firelight has something to glow against */
const edge=(id,col,op=.4)=>`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="800" cy="470" r="980"><stop offset=".42" stop-color="${col}" stop-opacity="0"/><stop offset="1" stop-color="${col}" stop-opacity=".9"/></radialGradient><rect width="${W}" height="${H}" fill="url(#${id})" opacity="${op}" pointer-events="none"/>`;
const winClip=(id,x,y,w,h)=>`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`;

const MORE={
 hearth_ring:(s,n)=>{const md=ringMode(s,n),lit=md=='lit',lv=A.DL;
  let o=grade('hgr_ring',C.ultra,C.plum,lit?C.ember:C.rose,.4);
  if(lit){o+=hue('hdr_ring',800,720,560,190,[C.ember,C.rose,C.saffron],.5,30)
   +`<g opacity=".42">${A.shimmer(1491,700,900,440,620,cap(8),'#ffe4bc')}</g>`
   +A.sparks(1492,800,640,150,cap(7),C.rose)+A.sparks(1493,800,640,110,cap(6),C.saffron)
   +`<g opacity=".55">${A.steam(800,470,3,90,1494)}</g>`}
  else if(md=='coal'||md=='bank'){o+=hue('hdr_ring',800,760,420,150,[C.rose,C.ember,C.plum],.55,24)
   +breath('hbr_coal',800,760,240,70,C.ember,.75)
   +glints(1495,700,900,730,790,10,[C.ember,C.saffron,C.rose],1.2)
   +`<g opacity=".4">${A.steam(800,700,2,70,1496)}</g>`}
  else{o+=hue('hdr_ring',800,760,520,170,[C.teal,C.ultra,C.glacier],.28,40)
   +breath('hbr_warm',800,770,200,46,C.rose,.4,6.2)
   +A.ffly(1497,120,1480,560,860,cap(8))
   +A.lightLines(1498,2,740,880,[C.teal,C.glacier],.3,1.5)}
  /* past the reach of the light: something looking back, unhurried */
  o+=eyes(186,556,lit?.8:1.1,lit?23:17,4)+(lv>=2?eyes(1490,520,.7,29,13):'');
  return o},

 hearth_wood:s=>grade('hgr_wood',C.plum,C.rose,C.ember,.36)
  +hue('hdr_wood',1560,720,440,320,[C.ember,C.saffron,C.rose],.42,34)
  +glints(1501,560,830,400,740,14,[C.saffron,C.aspen,'#fff0c0'],1.1)
  +A.ffly(1502,100,1500,640,860,cap(6))
  +A.leaves(1503,cap(6),120,1480,60,[C.aspen,C.rose,C.lichen]),

 /* inside one coal: the years glowing as ridges, cracks of light like veins, warm specks rising; on the BECOME path a
    flame tongue repeated round the centre, turning very slowly */
 hearth_mflame:(s,n)=>{const d=n.d||0,r=rng(1510);
  let o=hue('hdr_mf',800,520,780,400,[C.ember,C.rose,C.violet],.32,26)
   +A.fractal(1511,800,920,150,-90,6,C.saffron,2.4,.36,30)+A.fractal(1512,180,920,110,-70,5,C.rose,2,.3,28)+A.fractal(1513,1420,920,110,-110,5,C.ember,2,.3,28);
  const fc=[C.saffron,C.rose,C.ember,C.teal];
  for(let i=0;i<cap(4);i++){const y=130+i*170;o+=flow(`M-50 ${y}C400 ${y-40} 800 ${y+50} 1200 ${y-10}S1600 ${y+30} 1700 ${y}`,fc[i%4],3,.6,11+i*2,i*3,200)}
  o+=A.biolum(1514,cap(16),0,1600,260,880,[C.saffron,C.rose,C.ember]);
  if(d==2){const tongue=`<path d="M800 430C770 360 780 250 800 150C820 250 830 360 800 430Z" fill="${C.saffron}" fill-opacity=".1" stroke="${C.saffron}" stroke-width="1.6"/><path d="M800 410C792 350 794 280 800 220" stroke="${C.rose}" stroke-width="1.2" fill="none"/>`;
   o+=`<g opacity=".38" transform="translate(800 450)"><g class="dspin"><g transform="translate(-800 -450)">${A.kaleido(tongue,10)}</g></g></g>`}
  if(n.smoke)o+=A.lightLines(1515,3,120,600,[C.glacier,C.violet,C.teal],.4,2);
  if(n.sun)o+=beams('hbm_sun',800,160,9,760,150,90,'#fff2c0',.6,1516);
  return o},

 hearth_burn:(s,n)=>{let o=grade('hgr_burn',C.plum,C.rose,C.ember,.38)+hue('hdr_burn',800,640,520,240,[C.ember,C.rose,C.saffron],.4,26);
  if(n.burn)o+=`<g opacity=".8"><path d="M540 736Q600 706 700 718Q860 740 1040 700" stroke="${C.ember}" stroke-width="5" fill="none" class="mpulse" style="animation-duration:3.2s"/></g>`+curls(1521,800,690,440,9,C.saffron);
  else if(n.ash)o+=A.biolum(1522,cap(12),560,1040,480,760,[C.glacier,C.violet,C.teal],.9)+A.breathe(800,610,120,C.violet,3,.4);
  else o+=A.ffly(1523,160,1440,600,860,cap(5));
  return o+glints(1524,300,1300,780,890,8,[C.ember,C.saffron],1.1)},

 hearth_kitchen:(s,n)=>{const lit=s.stove;
  let o=grade('hgr_kit',C.plum,C.ember,'#3a1a0a',.36)+edge('hed_kit',C.plum,.42);
  if(lit)o+=hue('hdr_kit',355,505,420,300,[C.ember,C.rose,C.saffron],.42,28);
  o+=hue('hdr_kit2',1330,320,300,240,[C.glacier,C.ultra,C.teal],lit?.22:.35,40);
  /* the window: a few stars that come and go */
  o+=glints(1531,1262,1400,212,410,6,[C.glacier,'#fff'],1);
  /* the starter on its shelf: small bubbles surfacing */
  o+=glints(1532,992,1028,200,250,5,['#fff4d8',C.saffron],.9);
  /* the dough, under its cloth, breathing */
  if(s.hearth_dough||/hearth_kb(rest|knead|cover)/.test(n.k||''))o+=`<g transform="translate(1120 612)"><g class="mbreathe" style="animation-duration:6s"><path d="M-84 4Q-70 -40 0 -46Q70 -40 84 4Z" fill="#eadcbc" opacity=".9"/><path d="M-60 -14Q0 -30 60 -14" stroke="#c8b48c" stroke-width="2" fill="none"/></g></g>`;
  if(lit)o+=A.motes(1533,180,640,260,620,cap(10),C.saffron)+`<g opacity=".38">${A.shimmer(1534,270,450,300,370,cap(5),'#ffe4bc')}</g>`;
  return o},

 hearth_bench:(s,n)=>{const k=n.k||'';
  let o=grade('hgr_bench',C.plum,C.ember,'#3a1a0a',.34)+edge('hed_bench',C.plum,.45)+hue('hdr_bench',800,640,760,190,[C.ember,C.rose,C.saffron],.36,32);
  /* the three hands keep a little of the warmth; the wide outline breathes */
  o+=`<g opacity=".5">${breath('hbr_h1',1190,600,70,40,C.saffron,.6,7)}${breath('hbr_h2',1270,604,60,34,C.saffron,.5,6.4)}${breath('hbr_h3',1340,610,44,28,C.saffron,.5,5.8)}</g>`;
  if(/hand/.test(k)||A.DL>=2)o+=A.breathe(1440,612,46,C.saffron,3,.5);
  if(s.stove)o+=`<g opacity=".55">${A.shimmer(1535,240,1400,530,566,cap(8),'#ffd8a0')}</g>`;
  return o+A.motes(1536,600,1100,280,560,cap(8),C.saffron)},

 hearth_table:(s,n)=>{let o=grade('hgr_tab',C.plum,C.ember,'#2a140a',.34)+edge('hed_tab',C.plum,.4)+hue('hdr_tab',800,470,360,260,[C.saffron,C.ember,C.rose],.45,30);
  o+=breath('hbr_ch4',1130,470,130,130,n.k=='hearth_chair4'?C.saffron:C.violet,n.k=='hearth_chair4'?.5:.22,7.4);
  if(n.k=='hearth_chair4'||A.DL>=2)o+=A.breathe(1130,470,80,C.saffron,3,.4);
  return o+glints(1541,360,1240,520,840,8,[C.saffron,'#fff0d0'],1)},

 hearth_oven:(s,n)=>{let o='';
  if(n.morn){o+=grade('hgr_ov',C.rose,C.saffron,C.verd,.4)+beams('hbm_ov',1500,-60,6,1200,40,128,'#ffe8c0',.5,1551)
    +glints(1552,0,1600,820,896,12,[C.glacier,C.lichen,'#ffffff'],1.2)}
  else o+=grade('hgr_ov',C.ultra,C.plum,C.ember,.38);
  if(n.lit){o+=hue('hdr_ov',920,640,320,220,[C.ember,C.rose,C.saffron],.5,26)
    +`<g opacity=".65">${A.shimmer(1553,780,1060,350,440,cap(10),'#ffe0b0')}</g>`+A.sparks(1554,920,640,60,cap(6),C.ember)+`<g opacity=".5">${A.steam(920,430,3,70,1555)}</g>`}
  else o+=hue('hdr_ov',920,600,360,200,n.morn?[C.saffron,C.rose,C.lichen]:[C.rose,C.violet,C.ember],.3,38);
  if(n.loaves)o+=`<g opacity=".7">${A.steam(470,790,3,40,1556)}</g>`;
  if(n.k=='hearth_ovwait'||A.DL>=2)o+=A.breathe(920,600,150,C.saffron,3,.35);
  if(!n.morn&&!n.lit)o+=A.leaves(1557,cap(5),200,1500,60,[C.aspen,C.rose,C.lichen]);
  return o},

 /* the lamp: with it turned low, the night through the window comes all the way in, and on the far hill, a light
    the lamp was outshining */
 hearth_lamp:(s,n)=>{const low=n.low||n.k=='hearth_lalow';
  let o=grade('hgr_lamp',low?C.ultra:C.plum,C.plum,C.ember,.36)+edge('hed_lamp',low?C.ultra:C.plum,.4)+hue('hdr_lamp',640,440,low?220:380,low?180:300,[C.saffron,C.ember,C.rose],low?.3:.42,30);
  o+=winClip('hcl_lamp',950,140,500,460)+`<g clip-path="url(#hcl_lamp)">`;
  if(low){o+=glints(1561,960,1440,150,440,12,[C.glacier,'#ffffff',C.violet],1.1)+A.meteor(1420,200,3,21)
    +`<g transform="translate(950 110) scale(.32 .5)">${A.aurora(1562,200,.3,[C.teal,C.ultra,C.violet])}</g>`
    +rg('hhill','#fff2c8')+`<g class="dbl" style="animation-duration:13s"><ellipse cx="1410" cy="452" rx="70" ry="26" fill="url(#hhill)"/><ellipse cx="1410" cy="455" rx="12" ry="4" fill="#fff8e0" opacity=".8"/></g>`}
  else o+=glints(1563,960,1440,150,440,5,[C.glacier,'#ffffff'],.9);
  o+='</g>';
  return o},

 hearth_desk:(s,n)=>{let o=grade('hgr_desk',C.plum,C.ember,'#2a1408',.34)+edge('hed_desk',C.plum,.36)+hue('hdr_desk',600,360,640,420,[C.saffron,C.ember,C.rose],.36,34);
  /* the pressed lines of the letter catch the light, as if the pencil were still going */
  const lv=A.DL;for(let i=0;i<cap(5);i++){const y=300+i*80;o+=flow(`M500 ${y}Q640 ${y-6} 780 ${y}T1040 ${y-4}`,i%2?C.saffron:'#fff0c8',2,lv>=1?.55:.25,9+i*1.6,i*2.2,140)}
  return o+glints(1571,1100,1220,600,660,3,[C.saffron,'#fff'],1)},

 hearth_bed:(s,n)=>{const wake=n.k=='hearth_wake';
  let o=grade('hgr_bed',C.ultra,C.plum,s.stove?C.ember:C.plum,.38)+edge('hed_bed',C.ultra,.32);
  o+=hue('hdr_bed',1130,320,240,220,wake?[C.rose,C.saffron,C.lichen]:[C.glacier,C.ultra,C.violet],.38,38);
  if(s.stove)o+=hue('hdr_bed2',0,620,420,320,[C.ember,C.rose,C.saffron],.3,30);
  o+=glints(1581,1060,1200,200,430,7,[C.glacier,'#ffffff'],1);
  /* the blanket rises and falls a little, like someone under it */
  o+=breath('hbr_bed',900,680,420,80,wake?C.saffron:C.violet,.35,6);
  return o},

 /* dreams: the house remembering, and colour coming loose from things */
 hearth_dream:(s,n)=>{const v=n.dv||'';
  let o=hue('hdr_dr',800,450,800,460,[C.violet,C.teal,C.rose],.3,32)+A.lightLines(1591,3,180,820,[C.teal,C.violet,C.saffron],.32,1.8);
  if(!v){const win=`<path d="M780 250V214Q780 196 800 196Q820 196 820 214V250Z" fill="${C.saffron}" fill-opacity=".25" stroke="${C.saffron}" stroke-width="1.5"/>`;
   o+=`<g opacity=".3" transform="translate(800 450)"><g class="dspin"><g transform="translate(-800 -450)">${A.kaleido(win,8)}</g></g></g>`}
  if(v=='build')o+=A.biolum(1592,cap(14),200,1400,500,880,[C.saffron,C.lichen,C.rose]);
  if(v=='table')[[640,500],[780,480],[920,500]].forEach(([x,y],i)=>{o+=breath('hbr_fig'+i,x,y,90,110,[C.saffron,C.rose,C.lichen][i],.4,5.4+i*.7)});
  if(v=='table')o+=A.breathe(1180,560,50,C.saffron,3,.35);
  if(v=='fire')o+=A.phyllo(800,620,230,cap(120),[C.ember,C.saffron,C.rose],.22)+A.sparks(1593,800,700,300,cap(8),C.saffron);
  if(v=='earth')o+=[0,1,2].map(i=>`<path class="mdr" style="animation-duration:${16+i*5}s" d="M0 ${560+i*130}Q400 ${530+i*130} 800 ${560+i*130}T1600 ${560+i*130}" stroke="${[C.saffron,C.lichen,C.rose][i]}" stroke-width="2" fill="none" opacity=".45"/>`).join('')
   +A.fractal(1594,1320,240,120,110,6,C.lichen,2,.4,30)+glints(1595,200,1400,560,860,10,[C.saffron,'#fff'],1);
  if(v=='none')o+=A.phyllo(800,450,280,cap(160),[C.glacier,C.violet,C.saffron],.2)+A.breathe(800,450,200,'#f0d8a8',3,.4)+A.biolum(1596,cap(14),200,1400,200,800,[C.teal,C.violet,C.glacier]);
  return o}
};
for(const[k,fn]of Object.entries(MORE)){const b=LIVE[k];LIVE[k]=(s,n)=>(b?b(s,n):'')+fn(s,n)}

/* dream levels, as art metadata kept apart from the node lines (which the writers own). Ordinary work stays calm (0);
   sitting, staying, letting go and night rise to 1 or 2; the deepest dream and the BECOME paths in the coal reach 3. */
const DREAM_AT={hearth_f0:1,hearth_fwatch:1,hearth_fsit:2,hearth_fmake:1,hearth_fask:2,hearth_fair:1,hearth_fwoods:1,hearth_fapple:1,hearth_fpine:1,hearth_fgreen:1,
 hearth_fheart:2,hearth_fbank:1,hearth_fpot:1,hearth_fout:2,hearth_fdark:2,hearth_mf0:2,hearth_mfb1:3,hearth_mfb2:3,hearth_mfb3:3,hearth_mfback:1,
 hearth_bw0:1,hearth_bwfear:1,hearth_bwrule:2,hearth_bwwho:2,hearth_bwash:2,
 hearth_k0:1,hearth_kbrest:1,hearth_kbask:1,hearth_kbeans:1,hearth_kbench:1,hearth_hands:1,hearth_hand4:2,hearth_kbench2:2,
 hearth_keat:1,hearth_tabdraw:1,hearth_chair4:2,hearth_ovwait:2,hearth_ovfire:1,hearth_bk0:1,hearth_bk2:1,
 hearth_la0:1,hearth_ladark:1,hearth_lamoth:1,hearth_lalow:2,hearth_lefeel:1,hearth_lewhoever:2,hearth_lew2:1,hearth_lew3:2,
 hearth_bed0:1,hearth_bedlisten:2,hearth_wake:1,hearth_dr0:2,hearth_drbuild:2,hearth_drtable:2,hearth_drfire:2,hearth_drearth:2,hearth_drnone:3};
for(const[k,v]of Object.entries(DREAM_AT))if(N[k]&&N[k].dream==null)N[k].dream=v;

/* ================= register ================= */
HS.register({id:'hearth',
  nodes:N,art:ART,live:LIVE,hotspots:HOTS,beds:BEDS,oneshots:ONE,
  micro:['hearth_mflame'],
  outdoor:['hearth_oven'],
  quiet:['hearth_mf0','hearth_mfl1','hearth_mfl2','hearth_mfl3','hearth_mfb1','hearth_mfb2','hearth_mfb3','hearth_mfone','hearth_mfback','hearth_bwash','hearth_dr0','hearth_drbuild','hearth_drtable','hearth_drfire','hearth_drearth','hearth_drnone','hearth_wake'],
  skilled:['hearth_fbank','hearth_fpotin','hearth_kfeed2','hearth_kbcover','hearth_ovtest','hearth_bk2'],
  hooks:{
   choices:{
    fire:(s,c)=>s.lit&&!been(s,'hearth_f0')&&c.length<3?[["Keep it company tonight","hearth_f0"]]:[],
    firefelt:(s,c)=>s.lit&&!been(s,'hearth_f0')&&c.length<3?[["Stay, and learn to keep it","hearth_f0"]]:[],
    firesit:(s,c)=>s.lit&&!been(s,'hearth_f0')&&c.length<3?[["Stay, and learn to keep it","hearth_f0"]]:[],
    stovelit:(s,c)=>!been(s,'hearth_k0')&&c.length<3?[["Stay with the stove a while","hearth_k0"]]:[],
    lamp:(s,c)=>!been(s,'hearth_la0')&&c.length<3?[["Sit in its light a while","hearth_la0"]]:[],
    letteropen:(s,c)=>!been(s,'hearth_le0')&&c.length<3?[["Who wrote this?","hearth_le0"]]:[],
    housein:(s,c)=>{const o=[];if(s.stove&&!been(s,'hearth_k0'))o.push(["The kitchen corner, by the stove","hearth_k0"]);if((s.stove||s.lamp)&&!been(s,'hearth_bed0'))o.push(["Lie down on the bed","hearth_bed0"]);return o.slice(0,Math.max(0,3-c.length))}
   },
   yard:s=>{const ch=HS.chapterOf(s);
    if(ch!='ch1'&&s.hearth_dough&&!s.hearth_baked&&!been(s,'hearth_bk0'))return ["The dough rose in the night","hearth_bk0"];
    if(ch=='ch1'&&(s.hearth_dough||s.stove)&&!been(s,'hearth_ov0'))return ["The bread oven, behind the house","hearth_ov0"];
    return null},
   yardText:s=>{if(HS.chapterOf(s)!='ch1')return null;
    if(s.hearth_dough&&!been(s,'hearth_ovclose'))return "In the house, under its cloth, the dough is rising in its own time.";
    if(s.hearth_bank)return "Under its ash, your fire keeps one red eye open.";
    return null},
   nightfall:s=>s.hearth_dough&&!s.hearth_baked?"In the house, under a cloth, the dough is breathing, and it will take all night.":s.hearth_bank?"Your fire sleeps under a blanket of its own ash.":s.hearth_pot?"Your fire walked indoors in a clay pot, and the stove is keeping it.":s.hearth_wrote?"On the long table, a note in your hand waits for whoever comes next.":been(s,'hearth_dr0')?"For a moment on the bed, you dreamed the house was dreaming you.":null
  }
});
})();
