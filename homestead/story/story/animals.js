/* Homestead story file: animals (the barn and the herd, the hens, the stag across time, the butchery, the hide).
 Node ids start with animals_. Art, hotspot, bed and one-shot keys also start with animals_ unless they add to an existing scene.
 Everything lives inside this block so nothing leaks into other files. See story/PLUGIN.md for the API.
 Sources: the owner's books (Dairy, The Animals, Trapping Archery and Hunting, Meat and Harvest, Hides, Their Mistakes,
 Yoshua's Journal, Aja's Notes, Amiya's Drawings, The Thread). Quoted family lines are copied verbatim from content/skills.json. */
(()=>{
const {way,both,back}=HS,A=HS.art;
const {W,H,PAL,pk,rng,mix,f,defs,skyL,land,stars,milky,ridge,mist,grass,trees,spruces,glyph,stag,goat,house,barn,LDEF,glow,ffly,motes,breathAt,mdefs,mbase,mlens,cells,bubs,rods,hyph,ring,glowAt}=A;
const been=(s,k)=>(s.been||[]).includes(k);

/* ================= the stag across time =================
 Every meeting counts: at the pond, at the range, on the ridge, at first light on later days.
 As the meetings add up, the verbs on offer fade from reaching toward staying, softening, releasing.
 The bow is only offered once the butchery shed has taught what comes after (s.butch). */
const meet=s=>(s.animals_meet||0)+['stagpond','rangestag'].filter(k=>been(s,k)).length;
const canTake=s=>s.bow&&s.butch&&s.stag!='taken';
function stagChoices(s){const m=meet(s);
  if(m<=2)return [canTake(s)?["Raise the bow","animals_draw"]:["Ask it what it would take","animals_ask",way('ask')],["Walk toward it","animals_walk",way('try')],["Stay","animals_stay",way('sit')]];
  if(m==3)return [canTake(s)?["Raise the bow","animals_draw"]:["Walk toward it","animals_walk",way('try')],["Stay","animals_stay",way('sit')],["Soften","animals_soft",way('feel')]];
  return [["Stay","animals_stay",way('sit')],["Soften","animals_soft",way('feel')],["Release","animals_release",way('sit')]];
}

/* ================= painted pieces ================= */
const GG=`<linearGradient id="goatg" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#f4ecdc"/><stop offset=".5" stop-color="#c8b8a0"/><stop offset="1" stop-color="#4a3e34"/></linearGradient><linearGradient id="animals_gt" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#d8a868"/><stop offset=".5" stop-color="#8a5e38"/><stop offset="1" stop-color="#2e1e14"/></linearGradient>`;
const goatW=(x,y,s)=>goat(x,y,s);
const goatT=(x,y,s,flip)=>{const g=goat(x,y,s).replace('url(#goatg)','url(#animals_gt)');return flip?`<g transform="translate(${2*x} 0) scale(-1 1)">${g}</g>`:g};
const kid=(x,y,s,col='#e8dccb',cls='')=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><ellipse cx="0" cy="0" rx="44" ry="22" fill="${col}"/><path d="M30 -10q14 -26 30 -24q12 2 8 16l-14 8Z" fill="${col}"/><path d="M46 -30q-12 -6 -18 6M58 -32q6 -10 0 -16" stroke="${mix(col,'#000000',.4)}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="56" cy="-24" r="2.4" fill="#1a120c"/><path d="M-30 14l-4 40M-14 16l-2 40M16 16l2 40M30 14l4 40" stroke="${mix(col,'#000000',.25)}" stroke-width="6" stroke-linecap="round"/><path d="M-44 -6q-12 -10 -6 -18" stroke="${col}" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M-20 -14q30 -12 52 2" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/></g></g>`;
const hen=(x,y,s,col='#a85a2a',flip=0,legs=1,o=1)=>{const dk=col[0]=='#'?mix(col,'#000000',.35):'#3a3836',dk2=col[0]=='#'?mix(col,'#000000',.3):'#2a2826';return `<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})" opacity="${o}"><g class="brth" style="animation-delay:-${f(x%53/10)}s;animation-duration:${f(4+x%7*.3)}s"><ellipse cx="0" cy="0" rx="34" ry="24" fill="${col}"/><path d="M-28 -4Q-58 -28 -50 -48Q-36 -32 -20 -18Z" fill="${dk}"/><path d="M16 -10Q22 -38 32 -42Q46 -44 45 -28Q42 -12 30 -4Z" fill="${col}"/><path d="M34 -44q3 -9 7 -3q3 -8 7 0q4 -5 5 3Z" fill="#b8352a"/><path d="M45 -33l10 3l-10 3Z" fill="#e0b050"/><circle cx="38" cy="-34" r="2.2" fill="#120c08"/><path d="M42 -27q3 6 -1 9" stroke="#a83028" stroke-width="3" fill="none"/>${legs?'<path d="M-6 22v16M8 22v16" stroke="#d0a040" stroke-width="3"/>':''}<path d="M-20 -4q20 -16 40 0" stroke="#fff" stroke-width="2" fill="none" opacity=".25"/><path d="M-16 4q14 8 30 0" stroke="${dk2}" stroke-width="3" fill="none" opacity=".6"/></g></g>`};
const barred=`<pattern id="animals_bar" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#d8d4cc"/><path d="M0 2h8M0 6h8" stroke="#3a3836" stroke-width="2"/></pattern>`;
const egg=(x,y,s=1,col='#eadcc2')=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="13" ry="17" fill="${col}"/><ellipse cx="-4" cy="-6" rx="4" ry="6" fill="#fff" opacity=".45"/></g>`;
const hawk=(x,y,s,o=.8)=>`<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M0 0C-30 -14 -70 -12 -110 4C-70 0 -40 8 -14 12L0 26L14 12C40 8 70 0 110 4C70 -12 30 -14 0 0Z" fill="#141220"/></g>`;
const planks=(seed,y0,y1,c0,c1,w=46)=>{const r=rng(seed);let o='';for(let x=0;x<W;x+=w)o+=`<rect x="${x}" y="${y0}" width="${w-2}" height="${y1-y0}" fill="${mix(c0,c1,r())}"/><path d="M${f(x+8+r()*20)} ${f(y0+r()*120)}v${f(120+r()*260)}" stroke="#120c08" stroke-width="2" opacity=".5"/>`;return o};
const straw=(seed,y0,y1,n,col)=>grass(seed,y0,y1,n,col,6,18,1.2);
const lantern=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -150V-30" stroke="#0c0806" stroke-width="4"/><g class="flk" style="animation-duration:2.6s"><rect x="-20" y="-30" width="40" height="58" rx="9" fill="#ffd690" opacity=".9"/><ellipse cx="0" cy="0" rx="7" ry="14" fill="#fff4d0"/></g><path d="M-26 -30h52M-26 30h52" stroke="#1a120c" stroke-width="6"/></g>`;
const snowFall=(seed,x0,x1,y0,y1,n)=>`<g transform="translate(0 ${y0+y1}) scale(1 -1)">${motes(seed,x0,x1,y0,y1,n,'#f2f4fa')}</g>`;
let EYES=null; /* while a painter collects them: where the aspen eyes fell, so the moving layer can let them breathe */
const aspens=(seed,x0,x1,yb,n,sz=1,eye=1)=>{const r=rng(seed);let o='';for(let i=0;i<n;i++){const x=x0+(x1-x0)*r(),w=(10+r()*12)*sz,h=(380+r()*260)*sz,y=yb+r()*30*sz;o+=`<rect x="${f(x-w/2)}" y="${f(y-h)}" width="${f(w)}" height="${f(h)}" fill="url(#animals_asp)"/>`;if(eye)for(let k=0;k<3;k++){const ey=y-h*(.2+r()*.6);if(EYES)EYES.push([x,ey,w*.4,sz]);o+=`<path d="M${f(x-w*.4)} ${f(ey)}q${f(w*.4)} ${f(-5*sz)} ${f(w*.8)} 0q${f(-w*.4)} ${f(5*sz)} ${f(-w*.8)} 0Z" fill="#1a1814" opacity=".75"/>`}}return o};
const ASP=`<linearGradient id="animals_asp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8e4dc"/><stop offset=".6" stop-color="#b8b4bc"/><stop offset="1" stop-color="#5a566a"/></linearGradient>`;
const tracks=(pts)=>pts.map(([x,y,k])=>`<g transform="translate(${x} ${y}) scale(${k})" fill="#16141c" opacity=".7"><path d="M-7 0q-3 -14 2 -20q4 6 3 20Z"/><path d="M7 0q3 -14 -2 -20q-4 6 -3 20Z"/></g>`).join('');
const fence=(x0,x1,y,col='#2a2018',lite)=>{let o=`<path d="M${x0} ${y-60}H${x1}M${x0} ${y-30}H${x1}" stroke="${col}" stroke-width="6"/>`;for(let x=x0;x<=x1;x+=110)o+=`<rect x="${x-6}" y="${y-80}" width="12" height="86" fill="${col}"/>`;if(lite)o+=`<path d="M${x0} ${y-62}H${x1}" stroke="${lite}" stroke-width="1.5" opacity=".4"/>`;return o};

/* ================= scenes ================= */
const ART={
 /* deeper in the barn: the stand, two goats, the ladder, the hens' corner */
 animals_pen:(s,n)=>{let o=defs(PAL.dusk,GG+barred)+`<rect width="${W}" height="${H}" fill="#140e0a"/>`+planks(301,0,640,'#2a1d14','#3a2818');
  o+=`<rect width="${W}" height="64" fill="#0c0806"/><rect y="600" width="${W}" height="300" fill="#2a1e12"/><ellipse cx="760" cy="230" rx="820" ry="560" fill="url(#warm)" class="pulse" opacity=".75"/>`;
  o+=`<g class="lsway" style="transform-origin:760px 64px">${lantern(760,214,1)}</g>`;
  o+=`<g transform="translate(160 0)"><path d="M0 640V60M70 640V60" stroke="#3a2a1c" stroke-width="12"/>${[...Array(9)].map((_,i)=>`<path d="M0 ${120+i*60}H70" stroke="#4a3622" stroke-width="9"/>`).join('')}<rect x="-30" y="0" width="130" height="60" fill="#05040a"/></g>`;
  o+=`<path d="M0 62H${W}" stroke="#3a2818" stroke-width="16"/>`+glyph(980,90,1.6,.42,'#c8a878')+[...Array(14)].map((_,i)=>`<path d="M${952+i*5} 112v10" stroke="#c8a878" stroke-width="1.6" opacity=".4"/>`).join('');
  o+=`<g transform="translate(420 600)"><rect x="0" y="0" width="420" height="40" rx="6" fill="#5a4026"/><path d="M4 4h412" stroke="#c89a60" stroke-width="2" opacity=".5"/><path d="M30 40v140M390 40v140" stroke="#3a2818" stroke-width="16"/><path d="M380 0V-210M420 0V-210" stroke="#4a3220" stroke-width="12"/><path d="M372 -210h56" stroke="#4a3220" stroke-width="10"/></g>`;
  o+=goatW(610,612,1.25)+`<g transform="translate(800 586)"><rect x="-22" y="-14" width="44" height="18" rx="5" fill="#6a4a2a"/><ellipse cx="0" cy="-12" rx="18" ry="5" fill="#d8b860"/></g>`;
  o+=goatT(1180,700,1.15,!n.out)+(s.animals_burr?'':`<circle cx="${n.out?1234:1126}" cy="590" r="7" fill="#5a4024"/>`);
  o+=`<g transform="translate(1340 300)"><rect x="0" y="0" width="240" height="300" fill="#1e140c"/><rect x="10" y="40" width="70" height="60" fill="#2c1e12"/><rect x="90" y="40" width="70" height="60" fill="#2c1e12"/><rect x="170" y="40" width="70" height="60" fill="#2c1e12"/>${straw(305,92,100,40,'#c8a050').replace('<path','<path transform="translate(0 0) scale(.15 1)"')}<path d="M0 180H240" stroke="#4a3622" stroke-width="8"/>${hen(60,160,.8,'#a85a2a',0,0)}${hen(150,162,.8,'url(#animals_bar)',1,0)}${hen(210,160,.7,'#c88a4a',0,0)}${egg(46,92,.8)}</g>`;
  o+=straw(306,620,900,700,'#7a5a30')+straw(307,650,900,260,'#a07a40');
  const r=rng(308);for(let i=0;i<22;i++)o+=`<circle cx="${f(400+r()*800)}" cy="${f(120+r()*420)}" r="${f(1+r()*1.6)}" fill="#ffe0a0" class="mote" style="animation-delay:-${f(r()*18)}s;animation-duration:${f(11+r()*9)}s"/>`;
  return o},
 /* the hay loft: bales, the loft door open on the night field */
 animals_loft:(s,n)=>{const p=PAL[pk(s)=='dusk'?'late':pk(s)];let o=defs(p)+`<rect width="${W}" height="${H}" fill="#120c08"/>`;
  o=o.replace('</defs>','<clipPath id="animals_lw"><rect x="560" y="120" width="540" height="440"/></clipPath></defs>');
  o+=`<g clip-path="url(#animals_lw)"><g transform="translate(560 120) scale(.3375 .4889)">${skyL(p,800,640)+stars(140,311,620)+ridge(312,640,90,p.far)+mist(660,.14,313)+land(p,730)+grass(316,730,900,260,p.grass,8,30,2)+(s.stag?'':stag(1300,760,.35,.7))}</g></g>`;
  o+=`<path d="M540 100H1120V130H540ZM540 100V570M1120 100V570" stroke="#2a1c10" stroke-width="22" fill="none"/><path d="M548 560H1112" stroke="#2a1c10" stroke-width="18"/>`;
  o+=`<path d="M0 0L800 -40L${W} 0V90L800 40L0 90Z" fill="#0a0604"/>`;
  const bale=(x,y,k,c='#9a7a40')=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-120" y="-80" width="240" height="160" rx="14" fill="${c}"/>${straw(313,-70,80,70,mix(c,'#ffe0a0',.35)).replace('<path','<path transform="translate(-120 0) scale(.15 1)"')}<path d="M-120 -30h240M-120 30h240" stroke="#5a4020" stroke-width="5"/></g>`;
  o+=bale(180,520,1.2,'#7a5e30')+bale(330,700,1.4)+bale(110,760,1.3,'#8a6a34')+bale(1380,560,1.1,'#7a5e30')+bale(1500,720,1.4,'#8a6a34');
  o+=`<rect y="760" width="${W}" height="140" fill="#2a1e12"/>`+straw(314,700,900,800,'#a88040')+straw(315,740,900,300,'#c8a050');
  o+=`<ellipse cx="830" cy="340" rx="420" ry="300" fill="url(#cool)" opacity=".35"/><ellipse cx="300" cy="900" rx="700" ry="320" fill="url(#warm)" opacity=".45" class="pulse"/>`;
  o+=`<g transform="translate(1180 360)"><path d="M0 0q30 40 60 0" stroke="#4a3622" stroke-width="3" fill="none"/>${glyph(30,40,1.2,.4,'#c8a878')}</g>`;
  return o},
 /* the barn year: winter, kidding, spring, autumn */
 animals_kid:(s,n)=>{let o=defs(PAL.night,GG)+`<rect width="${W}" height="${H}" fill="#0e0c10"/>`+planks(321,0,640,'#1c1820','#2a2228');
  o+=`<rect y="600" width="${W}" height="300" fill="#241c14"/><path d="M1080 120H1420V640H1080Z" fill="#c8d0e0" opacity=".18"/><path d="M1080 120H1420V640H1080Z" fill="url(#cool)"/>`+snowFall(322,1090,1410,130,630,38)+`<path d="M1080 120V640M1420 120V640M1070 116H1430" stroke="#120e12" stroke-width="18"/><path d="M1080 600Q1250 560 1420 604V640H1080Z" fill="#e8ecf4" opacity=".55"/>`;
  o+=`<ellipse cx="520" cy="300" rx="760" ry="520" fill="url(#warm)" class="pulse" opacity=".55"/><g class="lsway" style="transform-origin:520px 0">${lantern(520,180,.9)}</g>`;
  if(n.born){o+=goatW(560,700,1.2)+kid(800,770,.9,'#efe6d6','mbob')+kid(910,790,.8,'#c89a68');}
  else o+=`<g transform="translate(600 760)"><ellipse cx="0" cy="0" rx="220" ry="40" fill="#000" opacity=".3"/></g>`+goatW(600,720,1.25);
  o+=straw(323,620,900,700,'#7a5e34')+straw(324,660,900,240,'#a68048');
  for(let i=0;i<5;i++)o+=`<ellipse cx="${640+i*18}" cy="${520-i*14}" rx="30" ry="14" fill="#dfe6f4" opacity=".12" class="breath" style="transform-origin:${640+i*18}px ${520-i*14}px;animation-delay:-${i*.9}s"/>`;
  return o},
 animals_pasture:(s,n)=>{const aut=n.season=='autumn';const p=aut?{...PAL.dusk,grass:'#5a4a24',ground:'#2a2416'}:{...PAL.dusk,sky:['#2a3150','#7a6a8a','#e8b088'],grass:'#3c5a34',ground:'#1e2a1c'};
  let o=defs(p,GG)+skyL(p,1000,560)+stars(20,331,260,.5)+ridge(332,450,110,p.far)+mist(480,.14,333)+ridge(334,540,50,p.mid)+trees(335,1100,1600,560,5,mix(p.mid,'#000000',.3),.8)+land(p,580)+grass(336,580,900,900,p.grass,8,36,1.3);
  if(!aut)o+=[...Array(26)].map((_,i)=>{const r2=rng(340+i);return `<circle cx="${f(r2()*W)}" cy="${f(620+r2()*260)}" r="${f(3+r2()*3)}" fill="${['#f0e0f0','#f8d888','#e8f0ff'][i%3]}" opacity=".75"/>`}).join('');
  o+=fence(80,1520,640,'#2a2018',p.lite)+`<g transform="translate(860 640)"><rect x="-10" y="-90" width="20" height="96" fill="#3a2a1e"/><path d="M10 -70L210 -70M10 -40L210 -40M10 -70L210 -40" stroke="#4a3624" stroke-width="7"/></g>`;
  o+=goatW(420,760,.8)+goatT(1140,780,.8,1);
  if(aut)o+=goatT(760,800,.62,0);
  else o+=kid(700,700,.7,'#efe6d6','mbob')+kid(980,690,.6,'#c89a68','mbob');
  return o+grass(337,820,900,300,mix(p.grass,'#000000',.5),30,80,2.2)},
 /* the hens' house */
 animals_coop:(s,n)=>{let o=defs(PAL.dusk,barred)+`<rect width="${W}" height="${H}" fill="#120d0a"/>`+planks(351,0,620,'#2a1e16','#3a2a1c',40);
  o+=`<rect y="600" width="${W}" height="300" fill="#2c2014"/><ellipse cx="300" cy="260" rx="700" ry="520" fill="url(#warm)" class="pulse" opacity=".7"/><g class="lsway" style="transform-origin:300px 0">${lantern(300,200,.9)}</g>`;
  o+=`<path d="M560 330H1560" stroke="#4a3420" stroke-width="12"/><path d="M560 330l-20 300M1560 330l20 300" stroke="#3a2818" stroke-width="10"/>`;
  [[660,'#a85a2a'],[790,'#c88a4a'],[920,'#7a3a1e'],[1050,'#d8c8a8'],[1180,'#a85a2a'],[1310,'#5a3a24']].forEach(([x,c],i)=>{o+=hen(x,308,.95,c,i%2,0)});
  o+=`<g transform="translate(80 520)">${[0,1,2].map(i=>`<rect x="${i*150}" y="0" width="140" height="110" fill="#2a1c10"/><rect x="${i*150+8}" y="10" width="124" height="100" fill="#1a120a"/>`).join('')}<path d="M0 110h450" stroke="#4a3622" stroke-width="10"/>${straw(352,80,110,80,'#c8a050').replace('<path','<path transform="scale(.29 1)"')}${n.k=='animals_eggs'||s.animals_eggs?'':egg(70,92)+egg(96,96,.9)}${egg(240,98,.8)}</g>`;
  o+=`<g transform="translate(380 560)">${hen(0,40,1.25,'url(#animals_bar)',0,0)}<ellipse cx="0" cy="66" rx="60" ry="10" fill="#000" opacity=".3"/></g>`;
  o+=`<g transform="translate(560 840)"><ellipse cx="0" cy="10" rx="56" ry="12" fill="#000" opacity=".35"/><path d="M-50 0h100l-10 18h-80Z" fill="#6a6a70"/><ellipse cx="0" cy="0" rx="50" ry="9" fill="${s.animals_water?'#8ab0d0':'#3a3436'}"/></g>`;
  o+=`<g transform="translate(1000 700)"><rect x="-60" y="0" width="120" height="110" rx="6" fill="#4a3a30"/><path d="M-60 0q60 -36 120 0" fill="#3a2a22"/></g>`;
  o+=straw(353,640,900,600,'#8a6a38')+[...Array(12)].map((_,i)=>{const r2=rng(354+i);return `<path d="M${f(600+r2()*900)} ${f(660+r2()*220)}l${f(r2()*30-15)} ${f(-r2()*20)}" stroke="#e8dcc8" stroke-width="2" opacity=".5"/>`}).join('');
  return o},
 /* outside the coop at dusk: the sky, the fence gap, the field */
 animals_coopyard:(s,n)=>{const p=PAL[n.k=='animals_coyote'||n.k=='animals_coysit'||n.k=='animals_snare'||n.k=='animals_latch'?'late':pk(s)];let o=defs(p,barred)+skyL(p,700,560)+stars(n.k=='animals_latch'?120:30,361,420,.8)+ridge(362,460,120,p.far)+mist(490,.12,363)+ridge(364,540,40,p.mid)+land(p,580)+grass(365,580,900,800,p.grass,8,32,1.3);
  if(n.hawk)o+=`<g class="drift" style="animation-duration:30s">${hawk(860,200,1.1)}</g>`;
  o+=`<g transform="translate(160 330)"><path d="M0 0L170 -90L340 0V320H0Z" fill="#3b2121"/><path d="M0 0L170 -90L340 0" stroke="#5a3a30" stroke-width="5" fill="none"/><rect x="130" y="180" width="80" height="140" fill="${n.k=='animals_latch'?'#140c0c':'#ffcf80'}"/>${n.k=='animals_latch'?'<path d="M200 230h22" stroke="#9a8a6a" stroke-width="6"/>':'<ellipse cx="170" cy="250" rx="160" ry="120" fill="url(#warm)" class="pulse"/>'}</g>`;
  o+=fence(560,1560,720,'#241a12',p.lite)+`<ellipse cx="1180" cy="724" rx="50" ry="12" fill="#0a0806"/>`+[...Array(7)].map((_,i)=>`<path d="M${1060+i*30} ${742+(i%3)*8}l10 -6l6 8Z" fill="#a85a2a" opacity=".8"/>`).join('')+tracks([[1250,780,1],[1300,810,1.1],[1350,840,1.2]]).replace(/fill="#16141c"/g,'fill="#100e0c"');
  if(!n.in)o+=hen(560,690,.8,'#a85a2a',0)+hen(650,700,.8,'url(#animals_bar)',1)+hen(740,686,.75,'#c88a4a',0)+hen(820,700,.8,'#7a3a1e',1);
  if(n.coy)o+=`<g opacity=".85"><path d="M1380 650q30 -20 70 -10l20 -24l6 24q16 4 18 16l-30 6l-10 40h-8l-4 -34q-30 6 -50 0l-6 34h-8Z" fill="#1a1612"/>${[0,1,2].map(i=>`<ellipse cx="${1300-i*44}" cy="${700+i*6}" rx="18" ry="10" fill="#1a1612"/>`).join('')}</g>`;
  return o+grass(366,820,900,300,mix(p.grass,'#000000',.5),30,80,2.2)},
 /* the north trail: aspens with eyes, mist, the tracks going on */
 animals_trail:(s,n)=>{const p=PAL[pk(s)=='dusk'?'late':pk(s)];let o=defs(p,ASP)+skyL(p,800,520)+stars(120,371,420)+ridge(372,470,120,p.far)+mist(500,.16,373)+aspens(374,0,1600,560,22,.5)+`<rect width="${W}" height="600" fill="${p.sky[1]}" opacity=".38"/>`+A.haze(520,200,p.sky[2],.3)+mist(560,.12,375)+land(p,600);
  o+=`<path d="M560 ${H}C660 780 760 660 790 590H812C842 660 940 780 1040 ${H}Z" fill="${mix(p.ground,'#3a3448',.35)}"/>`+tracks([[792,620,.5],[808,660,.6],[786,712,.75],[812,770,.9],[790,840,1.1]]);
  o+=aspens(376,0,520,920,5,1.4)+aspens(377,1080,1600,920,5,1.4)+grass(378,600,900,700,p.grass,8,30,1.3);
  if(n.bed)o+=`<ellipse cx="1060" cy="790" rx="150" ry="40" fill="${mix(p.grass,'#000000',.4)}"/><ellipse cx="1060" cy="788" rx="120" ry="28" fill="${mix(p.grass,'#c8c0a0',.15)}" opacity=".6"/>`;
  if(n.stag)o+=stag(900,600,.3,.55);
  return o+mist(760,.1,379,'#d8d0e4')+grass(380,830,900,260,mix(p.grass,'#000000',.5),30,80,2)},
 /* the high clearing: the whole range below, the homestead small and lit */
 animals_ridge:(s,n)=>{const p=PAL[n.dawn?'late':pk(s)=='dusk'?'late':pk(s)];let o=defs(p,A.cob+`<radialGradient id="animals_frost"><stop offset="0" stop-color="#e8eef8" stop-opacity=".35"/><stop offset="1" stop-color="#e8eef8" stop-opacity="0"/></radialGradient>`)+skyL(p,n.dawn?1300:800,n.dawn?560:640)+(n.dawn?'':milky(381))+stars(n.dawn?60:260,382,560,n.dawn?.5:1)+ridge(383,430,120,p.far)+mist(470,.14,384)+ridge(385,520,60,mix(p.far,p.mid,.5))+ridge(386,610,40,p.mid);
  o+=`<g transform="translate(420 640) scale(.22)">${house(0,0,1,true,true)}${barn(560,-60,1,true)}</g><circle cx="560" cy="688" r="5" fill="#ffc870"/><circle cx="560" cy="688" r="40" fill="url(#warm)" class="pulse"/><ellipse cx="470" cy="700" rx="40" ry="7" fill="url(#wat)"/>`;
  o+=`<path d="M700 ${H}C800 760 1100 680 ${W} 660V${H}Z" fill="${p.hill}"/>`+grass(387,660,900,500,p.grass,8,30,1.3).replace('<path','<path clip-path="url(#animals_rc)"');
  o=o.replace('</defs>',`<clipPath id="animals_rc"><path d="M700 ${H}C800 760 1100 680 ${W} 660V${H}Z"/></clipPath></defs>`);
  o+=`<g transform="translate(1000 760)"><rect x="-30" y="-20" width="60" height="26" rx="6" fill="#c8c0b0" opacity=".6"/></g>`;
  if(n.dawn)o+=`<rect width="${W}" height="${H}" fill="url(#animals_frost)"/>`;
  if(n.down)o+=mist(740,.3,388,'#dcd6e6')+`<ellipse cx="1180" cy="760" rx="120" ry="28" fill="#d8d2c4" opacity=".55"/>`;
  else if(n.stag)o+=stag(n.near?1080:1200,n.near?740:700,n.near?.62:.45,n.fade||.95);
  return o+grass(389,840,900,260,mix(p.grass,'#000000',.5),30,80,2)},
 /* the butchery, walked through one motion at a time */
 animals_bx:(s,n)=>{const took=s.stag=='taken'||s.animals_took;let o=defs(PAL.night,`<pattern id="animals_mesh" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0H10M0 0V10" stroke="#8aa0b8" stroke-width=".7" opacity=".35"/></pattern>`)+`<rect width="${W}" height="${H}" fill="#0e1318"/>`+planks(391,0,700,'#151c22','#1d252c',60);
  o+=`<rect x="1020" y="140" width="460" height="380" fill="#1e2c3c"/><rect x="1020" y="140" width="460" height="380" fill="url(#animals_mesh)"/><path d="M1250 140V520M1020 330H1480" stroke="#10161c" stroke-width="10"/><ellipse cx="1250" cy="400" rx="${n.cold?900:640}" ry="${n.cold?560:420}" fill="url(#cool)" opacity="${n.cold?.8:.5}"/>`;
  o+=`<rect width="${W}" height="80" fill="#0a0d10"/><rect y="80" width="${W}" height="36" fill="#241c16"/><circle cx="640" cy="140" r="22" fill="none" stroke="#5a5a62" stroke-width="6"/><path d="M640 162V320" stroke="#8a7a62" stroke-width="4"/><path d="M540 320H740" stroke="#6a6e78" stroke-width="10" stroke-linecap="round"/>`;
  o+=took?`<path d="M580 330C560 440 580 600 640 680C700 600 720 440 700 330Z" fill="#d8d2cc" opacity="${n.part?.35:.6}"/><path d="M600 350C590 460 600 580 640 650" stroke="#f0ece8" stroke-width="2" fill="none" opacity=".5"/>`:`<path d="M580 330C560 440 580 600 640 680C700 600 720 440 700 330Z" fill="#c8d4e0" fill-opacity=".05" stroke="#c8d4e0" stroke-width="2.5" stroke-dasharray="6 9" opacity=".55"/>`;
  if(n.bleed)o+=`<ellipse cx="640" cy="760" rx="90" ry="18" fill="#3a1418" opacity=".7"/>`;
  o+=`<rect x="140" y="230" width="320" height="10" fill="#2a2018"/>`+[180,250,320,400].map((x,i)=>`<g transform="translate(${x} 240)"><rect x="-2" y="0" width="14" height="40" fill="#2a1c12"/><path d="M0 40h10${['l6 80l-16 -20Z','c14 30 14 70 0 100l-10 -30Z','l40 50l-50 10Z','h40v80h-50Z'][i]}" fill="${n.blade==i?'#d8e4f0':'#7a8692'}"/></g>`).join('');
  o+=`<rect y="700" width="${W}" height="200" fill="#12171c"/><path d="M180 760H1060L1100 788H140Z" fill="#9aa2a8"/><rect x="140" y="788" width="960" height="20" fill="#5a6066"/>`;
  if(n.hide)o+=`<path d="M300 760Q420 700 560 740Q700 700 820 756Q700 780 560 770Q420 784 300 760Z" fill="#8a6a4a" opacity=".85"/>`;
  o+=`<g transform="translate(1300 680)"><rect width="150" height="200" rx="18" fill="#2a2420"/><path d="M0 50h150M0 150h150" stroke="#4a3c30" stroke-width="6"/><ellipse cx="75" cy="0" rx="75" ry="14" fill="#e8e6e0"/></g>`;
  o+=`<g transform="translate(110 400)"><path d="M0 0h70v130q-35 20 -70 0Z" fill="#3a3430"/><path d="M10 0q25 -30 50 0" stroke="#3a3430" stroke-width="5" fill="none"/></g>`;
  return o+mist(620,n.cold?.16:.08,392,'#c8d8e8')},
 /* behind the shed: the frame and the hide */
 animals_hide:(s,n)=>{const p=PAL.night;let o=defs(p)+skyL(p,800,600)+stars(220,401,520)+ridge(402,500,90,p.far)+mist(520,.12,403)+spruces(404,900,1600,600,30,'#0c0d14',1.1)+land(p,620)+grass(405,620,900,600,p.grass,8,28,1.3);
  o+=`<rect x="0" y="180" width="300" height="560" fill="#151c22"/><path d="M0 180H320" stroke="#241c16" stroke-width="20"/><rect x="40" y="300" width="200" height="180" fill="#1e2c3c" opacity=".8"/>`;
  o+=`<g class="lsway" style="transform-origin:330px 200px">${lantern(330,350,.8)}</g><ellipse cx="420" cy="460" rx="520" ry="360" fill="url(#warm)" class="pulse" opacity=".5"/>`;
  const fr=`<g transform="translate(560 220)"><path d="M0 0V520M440 0V520M-20 20H460M-20 500H460" stroke="#4a3624" stroke-width="16" stroke-linecap="round"/>`;
  const done=n.k=='animals_raw'||n.k=='animals_hideend';const soft=n.k=='animals_soft2';
  o+=fr+[...Array(14)].map((_,i)=>{const a=i/14*6.283,x=220+Math.cos(a)*160,y=260+Math.sin(a)*190,ex=220+Math.cos(a)*215,ey=260+Math.sin(a)*235;return `<path d="M${f(x)} ${f(y)}L${f(ex)} ${f(ey)}" stroke="#c8b898" stroke-width="2" opacity=".6"/>`}).join('')+`<path d="M220 60C320 70 390 140 380 260C390 380 320 450 220 460C120 450 50 380 60 260C50 140 120 70 220 60Z" fill="${done?'#e8dcc0':soft?'#d8c4a0':'#b89070'}" opacity=".92"/>${n.k=='animals_hide0'?`<path d="M220 60C320 70 390 140 380 260C390 380 320 450 220 460" stroke="#8a5040" stroke-width="10" fill="none" opacity=".5"/>`:''}<path d="M120 140Q220 110 320 150" stroke="#fff" stroke-width="2" fill="none" opacity=".25"/>${[...Array(9)].map((_,i)=>`<path d="M${110+i*24} ${110+(i%3)*14}Q${120+i*24} 260 ${104+i*25} ${400-(i%2)*20}" stroke="#6a4a34" stroke-width="1.6" fill="none" opacity=".28"/>`).join('')}<path d="M220 60C320 70 390 140 380 260C390 380 320 450 220 460C120 450 50 380 60 260C50 140 120 70 220 60Z" fill="none" stroke="#4a3020" stroke-width="4" opacity=".45"/></g>`;
  if(soft)for(let i=0;i<4;i++)o+=`<ellipse cx="${740+i*30}" cy="740" rx="50" ry="30" fill="#a49cb0" opacity=".3" filter="url(#soft)" class="smk" style="animation-delay:-${i*2.5}s"/>`;
  o+=`<g transform="translate(1180 760) rotate(-20)"><rect x="-80" y="-8" width="160" height="16" rx="6" fill="#6a5a48"/><path d="M-80 -8h160" stroke="#c8b8a0" stroke-width="1.5" opacity=".6"/></g>`;
  return o+grass(406,830,900,280,'#0a0c09',30,80,2.2)},

 /* ---- becoming: small worlds ---- */
 animals_vgoat:(s,n)=>{const d=n.d||0;let o=mdefs(['#5a3e2c','#2a1a24','#0e0a12'],'#ffd88a',GG)+mbase([[800,450,720,.45],[300,640,300,.3],[1300,300,300,.3]]);
  o+=`<defs><clipPath id="animals_pup"><ellipse cx="800" cy="400" rx="760" ry="${d==2?300:220}"/></clipPath></defs>`;
  o+=`<g clip-path="url(#animals_pup)"><rect x="0" y="100" width="${W}" height="600" fill="#2a1e18"/><ellipse cx="1000" cy="300" rx="700" ry="300" fill="url(#mgl)" opacity=".6"/>${planks(411,100,700,'#3a2818','#4a3420',60).replace(/opacity=".5"/g,'opacity=".2"')}<g transform="translate(0 40)">${goatT(380,560,1,1)}</g>${hen(1250,540,.8,'#a85a2a',0)}<circle cx="1000" cy="260" r="40" fill="#fff4d0" opacity=".8"/></g>`;
  o+=`<ellipse cx="800" cy="400" rx="760" ry="${d==2?300:220}" fill="none" stroke="#f0d8a8" stroke-width="3" opacity=".45"/>`;
  o+=`<path d="M0 720Q800 640 1600 720V900H0Z" fill="#3a2418" opacity=".9"/>`+glowAt(800,800,260,.5)+rods(412,50,[100,700,1500,890],'#f0b060',16)+cells(413,10,[200,720,1400,880],12,26,'#ffd88a')+bubs(414,14,[200,700,1400,900],4,12,'#ffe8c0');
  if(d>=1)o+=hyph(415,8,[0,700,1600,900],'#ffd88a',2,1);
  if(d==2)o+=ring(10,380,`<circle r="6" fill="#ffe8b0" opacity=".7"/>`)+glowAt(800,400,260,.35);
  return o+motes(416,0,1600,100,850,20,'#fff0c8')+mlens},
 animals_vegg:(s,n)=>{let o=mdefs(['#5e5040','#2e2420','#100c0c'],'#ffe0a0')+mbase([[800,450,700,.4],[340,450,260,.35]]);
  o+=`<ellipse cx="800" cy="450" rx="700" ry="520" fill="#f6eee0" opacity=".06"/><ellipse cx="800" cy="450" rx="660" ry="490" fill="none" stroke="#fff4e0" stroke-width="3" opacity=".35"/><ellipse cx="800" cy="450" rx="600" ry="440" fill="none" stroke="#fff4e0" stroke-width="1.5" opacity=".2"/>`;
  o+=`<ellipse cx="230" cy="450" rx="110" ry="300" fill="#d8e4f0" opacity=".12"/><path d="M300 170Q200 450 300 730" stroke="#e8f0ff" stroke-width="2" fill="none" opacity=".4"/>`;
  o+=`<path d="M560 450C640 380 700 360 760 400M1040 450C960 520 900 540 840 500" stroke="#f8f0d8" stroke-width="5" fill="none" opacity=".45"/>`;
  o+=glowAt(800,450,360,.6)+`<g transform="translate(800 450)"><g class="mbreathe" style="animation-duration:8s"><circle r="190" fill="#f0a030" opacity=".85"/><circle r="190" fill="url(#mcell)"/><circle r="150" fill="none" stroke="#ffd070" stroke-width="2" opacity=".6"/><circle r="110" fill="none" stroke="#ffd070" stroke-width="2" opacity=".5"/><circle r="70" fill="none" stroke="#ffd070" stroke-width="2" opacity=".4"/><circle cx="-40" cy="-120" r="16" fill="#fff8e8" opacity=".9"/><ellipse cx="-70" cy="-70" rx="50" ry="20" fill="#fff" opacity=".25"/></g></g>`;
  o+=bubs(421,16,[300,200,1300,900],4,14,'#fff8e8','mbob')+motes(422,200,1400,100,800,16,'#fff4d8');
  if(n.d==2)o+=ring(12,330,`<circle r="5" fill="#fff0c8" opacity=".7"/>`);
  return o+mlens},
 animals_vhen:(s,n)=>{const d=n.d||0;let o=mdefs(['#4a3448','#221830','#0c0812'],'#ffcf80')+mbase([[800,500,700,.35],[800,180,300,.4]]);
  o+=`<path d="M100 760Q800 -120 1500 760" stroke="#ffd890" stroke-width="3" fill="none" opacity=".4" stroke-dasharray="4 14"/>`;
  const days=d>=1?16:10;for(let i=0;i<24;i++){const a=Math.PI*(1-i/23),x=800+Math.cos(a)*700,y=760-Math.sin(a)*520;o+=`<circle cx="${f(x)}" cy="${f(y)}" r="${i<days?14:6}" fill="${i<days?'#ffd070':'#5a4a6a'}" opacity="${i<days?.8:.5}"${i<days?' class="mpulse" style="animation-delay:-'+i*.3+'s"':''}/>`}
  o+=glowAt(800,520,280,.55)+`<g transform="translate(800 520)"><g class="mbreathe" style="animation-duration:9s"><ellipse rx="120" ry="160" fill="#f6ead4" opacity=".2"/>${[150,120,90,60].map((r,i)=>`<ellipse rx="${r*.75}" ry="${r}" fill="none" stroke="#fff0d8" stroke-width="2" opacity="${.25+i*.12}"/>`).join('')}<circle r="44" fill="#f0a030" opacity=".85"/><circle r="44" fill="url(#mcell)"/></g></g>`;
  o+=`<path d="M0 860Q800 800 1600 860V900H0Z" fill="#2a1e14"/>`+rods(431,30,[0,840,1600,900],'#c8a050',20);
  if(d==2)o+=ring(16,360,`<circle r="5" fill="#ffd070" opacity=".7"/>`,'mspinr');
  return o+motes(432,0,1600,100,850,18,'#ffe8c0')+mlens},
 animals_vstag:(s,n)=>{const d=n.d||0;let o=mdefs(['#2a3448','#141a2c','#06080e'],'#bfe8d0')+mbase([[800,420,700,.35],[400,600,300,.3],[1200,300,300,.3]]);
  const r=rng(441);for(let i=0;i<9;i++){let dd=`M0 ${f(260+i*70+r()*20)}`;for(let x=100;x<=1700;x+=100)dd+=`Q${x-50} ${f(260+i*70+(r()-.5)*80)} ${x} ${f(260+i*70+(r()-.5)*40)}`;o+=`<path d="${dd}" stroke="#8fc8a8" stroke-width="1.5" fill="none" opacity="${f(.15+i*.04)}"/>`}
  o+=hyph(442,d>=1?12:7,[100,300,1500,860],'#bfe8d0',2.2,1,'#f0fff4');
  o+=`<path d="M600 712q40 -30 80 0v22h-80Z" fill="#0e1220"/><rect x="612" y="716" width="12" height="10" fill="#ffcf80"/><circle cx="640" cy="712" r="6" fill="#ffc870"/><circle cx="640" cy="712" r="60" fill="url(#mgl)" opacity=".6"/>`;
  const ANT='M800 470C780 380 760 300 720 200M790 410L740 360M770 330L720 300M760 260L700 250M800 470C820 380 840 300 880 200M810 410L860 360M830 330L880 300M840 260L900 250';
  o+=glowAt(800,300,300,.35)+`<path d="${ANT}" stroke="#f0fff4" stroke-width="${d==2?6:4}" fill="none" stroke-linecap="round" opacity=".7"/>`+[[720,200],[740,360],[720,300],[700,250],[880,200],[860,360],[880,300],[900,250]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="7" fill="#fff" class="mpulse" style="animation-delay:-${i*.5}s"/>`).join('');
  if(n.shed)o+=`<g opacity=".4" transform="translate(0 260)"><path d="${ANT}" stroke="#c8d8d0" stroke-width="4" fill="none"/></g>`;
  if(d==2)o+=ring(12,380,`<circle r="5" fill="#bfe8d0" opacity=".7"/>`)+ring(4,300,`<path d="M0 -14v28" stroke="#f0fff4" stroke-width="3"/>`,'mspinr');
  return o+motes(443,0,1600,80,880,24,'#e0f8ea')+mlens}
};

/* moving light over each scene (transforms and opacity only, through the shared classes) */
const LIVE={
 animals_pen:()=>LDEF+glow(760,230,180,180,.45),
 animals_loft:(s)=>LDEF+`<ellipse cx="830" cy="340" rx="260" ry="200" fill="url(#lc)" class="pulse slow"/>`+motes(451,100,1500,500,880,18),
 animals_kid:(s,n)=>LDEF+glow(520,190,160,160,.4),
 animals_pasture:(s,n)=>LDEF+(n.season=='autumn'?motes(452,0,1600,500,880,14,'#f0c070'):ffly(453,100,1500,620,860,5)),
 animals_coop:()=>LDEF+glow(300,210,170,170,.45)+motes(454,500,1500,200,640,14),
 animals_coopyard:(s,n)=>LDEF+(n.k=='animals_latch'?'':glow(330,580,120,90,.4))+(n.coy?breathAt(1470,640):''),
 animals_trail:(s,n)=>LDEF+ffly(455,100,1500,600,860,5)+A.leaves(459,7,200,1400,60,['#e8b84a','#d8a040','#c88a3a'])+(n.stag?breathAt(950,500):''),
 animals_ridge:(s,n)=>LDEF+`<g class="wind">${grass(456,740,900,240,'#141812',24,70,1.8)}</g>`+(n.stag&&!n.down?breathAt(n.near?1250:1320,n.near?560:610):''),
 animals_bx:(s,n)=>LDEF+`<ellipse cx="1250" cy="330" rx="300" ry="240" fill="url(#lc)" class="pulse slow"/>`+motes(457,1020,1480,160,700,14,'#dfe6f4'),
 animals_hide:()=>LDEF+glow(330,350,150,150,.45)+ffly(458,600,1500,640,860,4)
};

/* ================= the nodes ================= */
const nodes={
 /* ---------- the herd ---------- */
 animals_herd:{art:'animals_pen',where:'The barn',t:["{note:the barn, lantern lit} Past the lantern the barn goes on further than it looked from the door. A raised stand with a stanchion, polished pale where a hundred necks rested. A ladder up into the dark of the loft. In the far corner, behind a wire door, hens settling on a bar and muttering.","Two goats. The white one I met at the pail, and in the back pen a tan one with a hard, suspicious eye. Names burned small into the boards over their pens: JUNIPER. BRAMBLE.","Both of them are watching me write this.",{v:"Two goats. Or one herd with two bodies. Which do you see?"}],c:[["Two goats","animals_two",way('watch')],["One herd","animals_one",way('feel')],["Sit on the edge of the stand and just watch","animals_herdwatch",way('sit')]]},
 animals_two:{art:'animals_pen',t:["Juniper stands like someone who has never once been hurried. Bramble works the latch of her pen with her lips, patiently, the way she seems to test everything.","Every goat has her own mind, and they will test every fence I ever build. I write that down like a promise.",{e:"Close every gate behind you. Woven wire on wooden posts, at least 4 feet; 5 for Nubians. A hot wire at nose height."}],c:[["Watch how they move together","animals_one",way('watch')],["Go to Bramble","animals_bramble"]]},
 animals_one:{art:'animals_pen',t:["I watch long enough, and something odd happens. When Juniper lifts her head, Bramble lifts hers. When a hen shifts on the roost, both sets of ears turn together, like one animal hearing with four ears.","They face the same way to chew. They breathe at nearly the same pace. If one went out of sight, I think the other would call until she came back.","{slow}My own breath is slowing to theirs.{/slow}",{v:"Where does one goat end and the other begin?"}],c:[["Breathe with them","animals_vgoat0",s=>s.zo=[610,500]],["Go to Bramble","animals_bramble"]]},
 animals_herdwatch:{art:'animals_pen',t:["I sit on the edge of the stand. On the end of the beam an eye is carved, worn dark by hands, and under it a line of notches like days counted. Somebody sat here waiting a long time, and learned to.","Pinned beside the notches, a scrap of paper gone soft as cloth:",{l:"Sat in the goat pen to meditate on non-attachment. Bramble ate my notes. Lesson complete."},"One corner of the scrap is missing. It has a bite-shaped edge. Bramble is chewing, and not looking at me, very carefully."],c:[["Go to Bramble","animals_bramble"],["Climb to the loft","animals_loft"]]},
 animals_bramble:{art:'animals_pen',t:["Bramble watches me come with one eye, then the other. She grinds her neck against the post of her pen, and again, until the hair there is worn nearly to skin.","I hold out a hand. She swings her head at it, hard.",{v:"She's the difficult one. Or is she?"}],c:[["Reach for her anyway","animals_bramtry",way('try')],["Ask her","animals_bramask",way('ask')],["Keep my distance, and watch","animals_bramwatch",way('watch')]]},
 animals_bramtry:{art:'animals_pen',t:["I reach again, slower. She swings at my hand, harder, and backs into the corner.","~~Stubborn goat.~~ Not you, the swing seems to say. Not there.","My hand stings a little. My pride stings more."],c:[["Watch her instead","animals_bramwatch",way('watch')],["Ask her","animals_bramask",way('ask')]]},
 animals_bramask:{art:'animals_pen',t:["I feel foolish, and I ask her anyway: what's wrong?","She shakes her head. Shakes it again. Then turns and rubs that same spot on the post, slowly, her eyes half shut.","Something answered. I just don't speak it yet."],c:[["Look where she rubs","animals_bramwatch",way('watch')]]},
 animals_bramwatch:{art:'animals_pen',t:["I stop seeing the difficult one, and just look at her.","She rubs the same spot. Always the same spot. Under the collar, where she rubs, the hair is matted around something hard: a burr, worked deep, the size of a knuckle.","How long has it been there? Everyone was looking at what she did. Nobody was looking at her."],c:[["Work it out, slowly","animals_burr",way('feel')]]},
 animals_burr:{art:'animals_pen',out:1,fx:s=>s.animals_burr=1,t:["I slip two fingers under her collar and work the burr out, a hair at a time. She stands for it, shaking. I talk to her the whole time. I couldn't tell you now what I said.","It comes free. She shakes her whole body, ears flapping, then leans every pound she has against my leg and stays there. {note:still leaning}",{v:"How often is the difficult one only hurting?"}],c:s=>[been(s,'animals_vgoat0')?null:["Stay with her","animals_vgoat0",both(way('sit'),s=>s.zo=[1180,560])],been(s,'animals_loft')?null:["Climb to the loft","animals_loft"],back()].filter(Boolean)},

 /* ---------- becoming the goat ---------- */
 animals_vgoat0:{art:'animals_vgoat',d:0,where:'Inside the herd',t:["I sit very still in the straw. My breathing slows to hers. The lantern goes soft at the edges, and then {drift}the edges go.{/drift}","The world is wide. Nearly all the way round. The pupil a bar laid sideways, and the whole barn lies along it like a long low horizon: hay, lantern, a hen, the tan shape of Bramble at the very edge, felt more than seen.",{v:"How much can you see, when you stop looking at one thing?"}],c:[["Chew","animals_vgoat1"],["Listen for the herd","animals_vgoat2"]]},
 animals_vgoat1:{art:'animals_vgoat',d:1,t:["Chewing. Slow, side to side. Down below, a warm dark vat, full of small lives breaking summer grass back into something a body can use.","Who is doing the digesting? The goat? Or the countless small ones in the dark, who have never seen a barn, doing the work of being a goat for her?","No edge where the goat stops and the small ones start. {drift}No one looking for it.{/drift} The chewing goes on."],c:[["Listen for the herd","animals_vgoat2"]]},
 animals_vgoat2:{art:'animals_vgoat',d:2,t:["Bramble shifts in the next pen. Known the way a hand is known: without looking.","A board creaks outside. Both bodies tighten at once, and the milk draws up high and holds. Then nothing happens, and both bodies loosen at once, and it comes down again, warm, easy.","Milk comes down when nothing is afraid. That is all the secret there is.",{v:"Who is milking whom?"}],c:[["Come back slowly","animals_vgoatback"]]},
 animals_vgoatback:{art:'animals_pen',where:'The barn',t:["{note:back} I open my eyes in the straw. Juniper is chewing beside me. Bramble has her chin on the rail. My handwriting looks like someone else's for a line or two.","For a moment I'm not sure which side of the gold eye I was on. It doesn't seem to matter much to either of them.",{l:"The goat will not be told. I'm learning to ask, which is humbling, because she's a goat."},"Pencilled on the stand's edge, small, in the same soft hand as the notes."],c:s=>[been(s,'animals_loft')?null:["Climb to the loft","animals_loft"],back()].filter(Boolean)},

 /* ---------- the loft and the hay ---------- */
 animals_loft:{art:'animals_loft',where:'The hay loft',t:["{note:the loft, night} Up the ladder, into the sweet dark. Hay, stacked in bales along the edge, and a loft door standing open on the night field.","I count the bales without meaning to. Then I count the months until grass. The two numbers don't fit together.",{e:"A goat eats 2-4% of her body weight a day; a doe in milk, the top of that. One milking doe can eat about half a ton of hay through a foothills winter. Count your hay before the snow, not after."},{v:"Fewer bales than the winter is long. What do you do with that?"}],c:[["Count again","animals_count",way('try')],["Ask the hay","animals_hayask",way('ask')],["Sit on a bale a while","animals_haysit",way('sit')]]},
 animals_count:{art:'animals_loft',t:["I count again, slower, touching each bale. Same number.","I count a third time, as if the hay might be persuaded. It is very calm about not being persuaded.",{v:"You can't take more hay than there is."}],c:[["Ask the hay","animals_hayask",way('ask')],["Sit with it","animals_haysit",way('sit')]]},
 animals_hayask:{art:'animals_loft',t:["I ask the hay how long it will last. It doesn't answer, of course. But standing in it, the answer is plain: for two does in milk, not until spring.","Below me, Bramble is grey at the muzzle. Her udder is half what Juniper's is. She is tapering off on her own, the way an old doe does with the season.",{e:"Drying a doe off lowers what she needs."},{v:"What would you let go of?"}],c:[["The full loft I wanted","animals_haylet",way('sit')],["Bramble's milk, until spring","animals_haylet",way('feel')]]},
 animals_haysit:{art:'animals_loft',t:["I sit on a bale. Hay settling. A swallow shifting somewhere over my head. Something small turning over in its sleep.","From up here I can see the whole barn: two goats, the hens on their bar, the lantern turning slowly on its hook. And out the loft door, the field, the dark, the first stars.","Goats don't do arithmetic. That's my job. But nobody said I have to do it frightened."],c:[["Ask the hay","animals_hayask",way('ask')],["Lie back in the hay","animals_hayback",way('feel')]]},
 animals_hayback:{art:'animals_loft',t:["I lie back. The hay prickles, then holds me. It smells of a whole summer, folded up and dried.","This was grass, in a field, in the sun. The sun went into the grass. The grass will go into the goat. The goat will go into the milk. The milk will go into me.","Taped to the rafter over my face, a child's drawing: a big yellow sun curled up asleep between two goats. Under it, in grown-up handwriting:",{l:"The sun sleeps in the goats. That's why they're warm."}],c:[["Sit up in the loft door","animals_year0"],back("Climb down, and go back to the yard")]},
 animals_haylet:{art:'animals_loft',fx:s=>s.animals_dry=1,t:["I let go of the full loft I wanted. That still leaves the loft I have.","Bramble will be milked a little less each day, until she's dry. A dry doe needs less. She will milk again with the spring kids.","Nothing is lost by fitting what you have. It's only arithmetic, done with kindness instead of fear."],c:[["Sit in the loft door a while","animals_year0",way('sit')],back()]},

 /* ---------- the barn year ---------- */
 animals_year0:{art:'animals_loft',t:["I sit in the loft door with my legs hanging over the dark. The field. The ridge. The lantern below me, turning a little on its hook.",{v:"The whole year is out there, folded into one evening. Will you watch it turn?"}],c:[["Yes","animals_winter"],back("Not tonight")]},
 animals_winter:{art:'animals_kid',where:'The barn, in winter',t:["{note:snow} The page turns. Snow in the barn door. The water bucket wears a lid of ice every morning, and I break it with my fist, and again at dusk.","Juniper and Bramble lie close together, round as barrels. Their breath stands in the air. The barn is warm only where their bodies are.","Morning and evening, the same work, the same time. On the darkest days that sameness is a kind of handrail.",{v:"What keeps you warm, when nothing grows?"}],c:[["The animals","animals_kidding",s=>s.animals_wk=1],["The work","animals_kidding",s=>s.animals_wk=2],["Nothing. I just wait","animals_kidding",s=>s.animals_wk=3]]},
 animals_kidding:{art:'animals_kid',t:s=>[["So the animals keep me, the way I keep them.","So the work keeps me. It always has.","So the waiting keeps me. That counts too."][(s.animals_wk||1)-1],"Late in the winter, at the end of a long cold night, Juniper paws at the straw. She lies down. Gets up. Lies down again, talking low to herself in a voice I have not heard before.",{v:"She's kidding. What do you do?"}],c:[["Help her","animals_kidhelp",way('try')],["Stand back and watch","animals_kidwatch",way('watch')],["Sit in the straw by the door","animals_kidsit",way('sit')]]},
 animals_kidhelp:{art:'animals_kid',t:["I kneel beside her with my hands out, ready, not knowing for what.","She gets up and walks away from me, heavily, and lies down again in the far corner. My help is one more thing she has to keep an eye on.","My hands drop to my knees. They feel useless. Maybe that's what they're for, tonight."],c:[["Step back","animals_kidwatch",way('watch')]]},
 animals_kidwatch:{art:'animals_kid',fx:s=>s.animals_kids=1,t:["I stay back by the post and keep watching, which is harder than doing anything.","{fast}She strains, and rests, and strains. A small pale hoof. A nose laid along it, the way a diver goes in. Then the whole kid slides out in a rush, steaming,{/fast} and she is up and licking it, chuckling low, before I have breathed.","A second one, quicker. Then both of them, wet and folded, trying out legs that seem borrowed from a much larger animal.",{v:"She has done this since before there were barns."}],c:[["Go on","animals_kids"]]},
 animals_kidsit:{art:'animals_kid',fx:s=>s.animals_kids=1,t:["I sit in the straw by the door with the cold at my back. I can't fix anything. I can only be there.","First I'm afraid for her. Then curious. Then, somewhere in the long middle of it, something quieter than either.",{l:"First panic. Then curiosity. Then something under both of them that felt like trust."},"It's written on the inside of the barn door, low down, where someone sitting here would see it. I didn't write it. I could have. Then the kids come, one, then another, steaming in the lantern light."],c:[["Go on","animals_kids"]]},
 animals_kids:{art:'animals_kid',born:1,t:["Two kids. A white doeling with enormous ears, and a buckling, tan and loud already.","The buckling finds the udder by bumping into everything else first. Then he bumps it, hard, twice, and waits. He closes his mouth around the top of the teat and swallows. He never pulls. The milk just comes.",{v:"Who taught him that?"}],c:[["Nobody","animals_spring"],["She did","animals_spring"],["Learn it from him","animals_bump",way('watch')]]},
 animals_bump:{art:'animals_kid',born:1,fx:s=>s.animals_bump=1,t:["When the kids are asleep in a heap, I crouch by Juniper. I bump her udder with the back of my hand, twice, short and firm, the way he does.","She shifts her weight and sighs. Under my palm the udder goes from hard to heavy and warm: the milk coming down.","I learned the thing I was trying to learn all night from someone a few hours old."],c:[["Turn the page","animals_spring"]]},
 animals_spring:{art:'animals_pasture',season:'spring',where:'The pasture, in spring',t:["{note:spring. an open hand} The page turns. Grass. The pasture gate stands open, and on its top rail, burned small where a hand would rest, an open palm.","The does go out browsing, choosy, reaching up for leaves more than down for grass. And the kids, for no reason anyone has ever found, leap straight up into the air, all four feet at once, and land, and do it again.",{v:"When did you last jump straight up for no reason?"}],c:[["Not since I was small","animals_leap"],["Try it now","animals_leap",way('try')]]},
 animals_leap:{art:'animals_pasture',season:'spring',t:["I jump. It's ridiculous. Both kids stop and stare at me.","Then the doeling jumps, and the buckling, and me again, and for a moment the whole pasture is bouncing for no reason, and the reason turns out not to matter at all.",{v:"Joy doesn't need a reason. It only needs room."}],c:[["Turn the page","animals_autumn"]]},
 animals_autumn:{art:'animals_pasture',season:'autumn',where:'The pasture, in autumn',t:["{note:autumn. a circle} The page turns. The grass goes gold. The buckling is half grown, curling his lip at the does, louder every week, very pleased with himself.","A farm can only keep so many bucks. This one was raised to feed the family this fall. On a homestead, nothing is pretend.",{v:"What do you do with him?"}],c:s=>[s.butch?["Take him to the shed, calm and grateful","animals_buckshed",way('try')]:["I wouldn't know how","animals_buckknow"],["Walk him down the road to a herd that needs a buck","animals_buckroad",way('feel')],["Keep him another year","animals_buckstay",way('sit')]]},
 animals_buckknow:{art:'animals_pasture',season:'autumn',t:["Honest. If he were on the gambrel tonight, I wouldn't know where to begin, and he would be wasted.","There is a shed beside the barn with the knives hung in order. It teaches that, when I'm ready to learn it.",{v:"Not knowing. Start there."}],c:[["Walk him down the road","animals_buckroad",way('feel')],["Keep him another year","animals_buckstay",way('sit')]]},
 animals_buckshed:{art:'animals_pasture',season:'autumn',fx:s=>s.animals_buck='shed',t:["I kneel and put my hand on his neck. He leans into it, warm and solid. I stay like that longer than I need to.","{slow}Then I do what the shed taught me,{/slow} calmly, quickly, and with thanks. Nothing goes to waste. Even the fourth stomach is cleaned and salted and dried, so that next year's milk can become cheese.",{e:"Rennet sets milk into a firm curd. Traditionally it comes from the fourth stomach of a nursing kid, lamb or calf."},"Folded into the butcher's apron, a page:",{l:"I cried at the table. Amiya said, \"That's the circle.\" She was three. I'm still catching up to her."}],c:[["Turn the last page","animals_yearend"]]},
 animals_buckroad:{art:'animals_pasture',season:'autumn',fx:s=>s.animals_buck='road',t:["I put a rope on him and walk him down the road to a place whose old buck died in the spring. Juniper calls after him twice, and then not.","He goes into the new pasture without looking back, already curling his lip at strangers.","On the walk home my hand keeps closing on a rope that isn't there."],c:[["Turn the last page","animals_yearend"]]},
 animals_buckstay:{art:'animals_pasture',season:'autumn',fx:s=>s.animals_buck='stay',t:["I stand with my hand on his neck a long while. Not this year.","He'll winter here, and eat more hay than he is worth, and next fall he will be the herd's buck, and somebody will stand here with this same choice again.","Maybe me. Nothing about it has to be decided this minute, and also it will have to be decided."],c:[["Turn the last page","animals_yearend"]]},
 animals_yearend:{art:'animals_loft',where:'The hay loft',fx:s=>s.animals_year=1,t:["The page turns, and it's the same night. I'm sitting in the loft door with my legs over the dark. The lantern below, turning a little on its hook. Two goats, chewing.","Did any of that happen? Or is it about to? The barn doesn't seem to keep the difference. Neither, I notice, does this page.","Scratched into the frame of the loft door:",{l:"When you have learned the year, you'll understand that the lessons are the door."}],c:[back("Climb down, and go back to the yard")]},

 /* ---------- the hens ---------- */
 animals_coop:{art:'animals_coop',where:'The hen house',t:["{note:the hen house} Behind the wire door: nest boxes, a roost bar, and six hens of strong opinions, all of whom stop talking when I come in.","Eggs in the straw, and always one hidden under it. In the corner box a barred hen sits flat, her feathers puffed out to the walls.",{v:"They look at you sideways, one eye at a time. Where do you start?"}],c:[["Gather the eggs","animals_eggs",way('try')],["The hen in the corner box","animals_brood"],["Sit on the upturned bucket and watch","animals_coopwatch",way('watch')]]},
 animals_eggs:{art:'animals_coop',fx:s=>s.animals_eggs=1,t:["The eggs are warm. One is still damp. I find the hidden one last, under the straw, exactly where everyone hides theirs.","I carry them in the front of my shirt, the way I'd carry something that might wake.",{e:"Clean, unwashed eggs: leave the bloom on."},"Washing would rinse away the thin coat the hen put on to seal it. She thought of that before I did."],c:[["Hold one up to the lantern","animals_candle",way('watch')],["The hen in the corner box","animals_brood"]]},
 animals_candle:{art:'animals_coop',t:["I hold an egg up between my eye and the lantern. It lights from inside, amber, like a small moon at harvest.","At the blunt end, a pale pocket of air. In the middle, a darker shape, floating, turning a little as I turn it.",{v:"There is a whole sun folded up in there."}],c:[["Go in","animals_megg",s=>s.zo=[300,240]],["Put it back with the others","animals_brood"]]},
 animals_megg:{art:'animals_vegg',hid:1,d:2,where:'Inside the egg',t:["Inside, warm gold, {slow}very quiet.{/slow} The yolk hangs in the middle like a sun in a slow sky, held by two twisted cords that keep it from ever touching the walls.","Around it, the white, clear as water. Around that, a membrane like a sky over a sky. And at the blunt end, a small held breath of air, {drift}saved for later, for someone who isn't here yet.{/drift}",{v:"Which came first? Or is it all one long hen, and one long egg, all the way back?"}],c:[["Ask how it keeps","deep_egl1"],["Be the held breath","deep_egb1"],["Rise back out","@from"]]},
 animals_brood:{art:'animals_coop',t:["The barred hen flattens herself over the nest and makes a low sound like a kettle just before it sings. Not a no to me. A no to the whole world.","Her eye goes to the door. Then back to me. Then to the door again.",{v:"She doesn't want you. Or does she want something?"}],c:[["Reach under her","animals_broodreach",way('try')],["Ask her","animals_broodask",way('ask')],["Watch what she looks at","animals_broodwatch",way('watch')]]},
 animals_broodreach:{art:'animals_coop',t:["{fast}I slide a hand under her. She strikes, twice, fast,{/fast} and the egg I come away with is cracked in my palm, warm, and not mine.","I set it back, and pull my hand away, and look at the small red mark she left on my wrist.",{v:"A miss is information."}],c:[["Watch what she looks at","animals_broodwatch",way('watch')],["Ask her","animals_broodask",way('ask')]]},
 animals_broodwatch:{art:'animals_coop',t:["I stop and follow her eye. It goes to the water dish by the door. The dish is bone dry.","She won't leave the nest to drink. Not for anything. She has been choosing the eggs over her own thirst for who knows how long."],c:[["Fill her dish","animals_broodwater",way('feel')]]},
 animals_broodwater:{art:'animals_coop',fx:s=>s.animals_water=1,t:["I fill the dish and set it right by the nest box, where she can reach without standing.","She drinks without getting up, a long time, her eyes closing between swallows.","Some needs are small and plain and sitting right there, and still nobody sees them until they look."],c:[["Ask her now","animals_broodask",way('ask')]]},
 animals_broodask:{art:'animals_coop',fx:s=>s.animals_hen=1,t:["I crouch by the box and ask her, the way I'd ask anyone.","She shifts. Just enough. Under her, one egg is pipping: a crack, a wet beak working at it. Then she settles back over the eggs, and over my hand too, warm, as if I were one of hers.","When I draw my hand out, there is an egg in it, a cold one. One that was never going to hatch. She gave me that one.","On the wall by the box, a crayon drawing: a fat hen on a nest and a girl crouching beside her with both hands open on her knees. Under it: SPECKLE SAYS YES."],c:[["Stay until the chick is out","animals_hatch",way('sit')],back("Leave her to it")]},
 animals_hatch:{art:'animals_coop',t:["I stay. It takes a long time. The chick works at the shell, and rests, and works, and rests so long I'm sure it has stopped.","I want to help. I want to peel the shell away for it. I don't. The struggle is how it gets strong enough to live out here.","Then it's out, wet and ragged, more beak than bird, and the hen tucks it under her without even looking, and the whole box goes quiet.",{v:"Some help is holding back."}],c:[["Close your eyes among them","animals_vhen0",s=>s.zo=[380,560]],back()]},
 animals_coopwatch:{art:'animals_coop',t:["I sit on the upturned bucket. The hens forget me one at a time.","They count the daylight. Long days, lots of eggs. Short days, they rest. Nobody tells them to.","There is an order on the roost bar, and they argue about it every evening as if it were new, and then settle, and then mutter about it in their sleep.",{v:"They count the daylight. What do you count?"}],c:[["The hours I have left","animals_dusk"],["Nothing, right now","animals_dusk",way('sit')]]},

 /* ---------- dusk at the coop: hawk and coyote ---------- */
 animals_dusk:{art:'animals_coopyard',hawk:1,where:'Outside the hen house',t:["{note:dusk, outside the coop} I step out into the evening. And something is wrong, though I can't say what.","Nothing. That's what's wrong. The sparrows in the hedge have stopped, all at once. The hens out in the yard are frozen along the barn wall, every head cocked, one eye on the sky.","High up, a shape, turning.",{v:"What do you do?"}],c:[["Run them in, arms wide","animals_hawkrun",way('try')],["Watch it turn","animals_hawkwatch",way('watch')],["Ask them to go in","animals_hawkask",way('ask')]]},
 animals_hawkwatch:{art:'animals_coopyard',hawk:1,t:["I watch the shape turn. It's beautiful, the way it turns, as if the air had a staircase only it can see.","The hens don't move. Neither do I. They won't move on their own. Frozen is what they do.",{v:"Letting it be is for the hawk. The hens still need someone."}],c:[["Run them in","animals_hawkrun",way('try')]]},
 animals_hawkask:{art:'animals_coopyard',hawk:1,t:["I ask them, gently, to go in.","They can't hear me. They can only hear the sky.",{v:"Then ask with your whole body."}],c:[["Run at them, arms wide","animals_hawkrun",way('try')]]},
 animals_hawkrun:{art:'animals_coopyard',hawk:1,in:1,fx:s=>s.animals_hawk=1,t:["{fast}I run at them with my arms out wide, shouting nonsense, and they break and pour toward the coop door ahead of me, complaining, every one.{/fast}","I slam the door behind the last. The shadow crosses the yard once, empty, and goes on up the valley.","My heart is going hard. My legs are shaking. I'm laughing. This line is crooked and I'm leaving it.",{v:"Fear moved you. Where did it go, after?"}],c:[["Into my legs, and out","animals_coyote"],["It's still here, a little","animals_coyote",way('feel')]]},
 animals_coyote:{art:'animals_coopyard',in:1,t:["The light goes long and blue. From the north field, thin and high, a yip. Then smaller ones, more than one, all talking at once. Then quiet.","By the fence, red feathers, and a trail of them into the grass. At the gap under the wire, small prints, tumbling over each other.",{v:"Something out there is feeding someone. What do you do?"}],c:[["Latch the coop, and check it twice","animals_latch",way('watch')],["Sit by the coop door and see who comes","animals_coysit",way('sit')],["Twist a snare for the gap","animals_snare",way('try')]]},
 animals_snare:{art:'animals_coopyard',in:1,t:["I twist a loop from the spare wire on the coop wall and set it at the gap where the trail goes under the fence.","Cut into the fence post above the gap, older than the wire:",{l:"Trapping: check every trap every day. Kill clean. Waste nothing."},"I look at the snare, and at the post, and at what I would have to do every morning, and what I would have to do if it worked. It changes how the wire feels in my hand."],c:[["Latch the coop instead","animals_latch",way('watch')],["Sit and see who comes","animals_coysit",way('sit')]]},
 animals_coysit:{art:'animals_coopyard',in:1,coy:1,t:["I sit down in the grass by the coop door and stay while the light goes. The hens mutter and settle behind the boards.","Near dark she comes along the fence line, thin through the ribs, and behind her in the tall grass, three pups. She stops and looks at me for a long moment.","Everybody has to eat. She goes on."],c:[["Latch the coop","animals_latch"]]},
 animals_latch:{art:'animals_coopyard',in:1,fx:s=>s.animals_latch=1,t:["I drop the latch. Check it. Lift it and drop it again. A habit, then: shut every night, from now on.","Not against her, exactly. For both of us. Coyotes were hunting here long before there were chickens.",{v:"A latch is a kind of kindness too."}],c:s=>[been(s,'animals_roost')?null:["Look in on the roost","animals_roost"],back()].filter(Boolean)},
 animals_roost:{art:'animals_coop',where:'The hen house',t:["Inside, by the last of the lantern, they are all up on the bar, shoulder to shoulder, still arguing about places. One by one the arguing goes quiet.","Each one tucks her head back into her own feathers. The bar is a row of soft round shapes breathing.",{v:"Who keeps whom?"}],c:s=>[been(s,'animals_vhen0')?null:["Close your eyes among them","animals_vhen0",s=>s.zo=[900,300]],back()].filter(Boolean)},

 /* ---------- becoming the hen ---------- */
 animals_vhen0:{art:'animals_vhen',d:0,where:'Inside the hen',t:["I close my eyes. Then feet, closing around the bar, locking. {drift}A whole night could pass like this without falling.{/drift}","Somewhere inside, a small sun is being kept. Not the sky's sun: the daylight gathered today, counted, kept, one hour at a time.","And deep in the warm dark, very slowly, something is forming. Layer over layer, like a moon wrapping itself in cloud. The shell comes last, just before dawn.",{v:"How does it feel, to make something without trying?"}],c:[["Count the light","animals_vhen1"]]},
 animals_vhen1:{art:'animals_vhen',d:1,t:["The days are shortening. Felt the way a tide is felt, going out. Fewer hours to count. And so the body rests. No guilt in it. No list.","Then, far ahead, the days lengthen again, and the counting starts, and the eggs come back as if they had only been waiting in the light.",{v:"Nothing she gives is forced out of her."}],c:[["Wake","animals_vhen2"]]},
 animals_vhen2:{art:'animals_vhen',d:2,t:["Before dawn, the shell is finished. Smooth and whole.","And then, for no reason a person could explain, the urge to sing about it. Loud. To everyone. Every morning, as if it were the first egg ever laid in the history of the world.",{v:"What would you sing about, if you sang every time you made something?"}],c:[["Open your eyes","animals_vhenback"]]},
 animals_vhenback:{art:'animals_coop',where:'The hen house',t:["I open my eyes on the upturned bucket. My feet have gone to sleep, and so, for a line, has my hand.","From the nest boxes, a low contented burble, and then the egg song, loud and proud, for no one in particular, for the whole valley.","She wants everyone to know. I find I don't mind knowing."],c:[back()]},

 /* ---------- the north trail and the stag across time ---------- */
 animals_trail0:{art:'animals_trail',where:'The north trail',fx:s=>s.animals_trailN=(s.animals_trailN||0)+1,t:s=>[s.animals_trailN>1?"The trail north again, between the white trunks. My feet remember it before I do.":"{note:the north trail} A trail runs north out of the field, between aspens. White trunks with dark marks on them like eyes, every one looking at me, all of them calm.","Tracks pressed into the mud: two halves of a split heart, pointing the way it went. A sapling with its bark shredded where an antler was rubbed.",{v:"You're following it. Why?"}],c:[["To see it closer","animals_track",way('watch')],["To take it","animals_hunt0"],["I don't know","animals_track",way('feel')]]},
 animals_track:{art:'animals_trail',t:["I read the trail the way I'd read a letter in a hand I'm still learning. Here it walked. Here it stopped and browsed, the twigs bitten clean. Here the prints sink deeper in front: it stood a long time, listening.","A little off the trail, the grass is pressed flat in an oval bigger than me. Its bed. Still warm.",{l:"All the trees are one tree holding hands under the ground. When you're scared in the woods it's only one tree looking at you, and it's nice."},"Pinned to an aspen at child height, the paper wrinkled with rain."],c:[["Lie down in its bed","animals_bed",way('feel')],["Keep following","animals_ridge"]]},
 animals_bed:{art:'animals_trail',bed:1,t:["I lie down in its bed. The grass is warm in the shape of a body much bigger than mine. It smells of something wild and clean, musk and crushed leaves.","I put my ear to the ground. Far off, or very near, something is walking. Or it's my own heart. I can't tell which. After a while I stop needing to.","I remember a child's drawing I saw somewhere, a girl in tall grass with her ear to the ground, and under it: I CAN HEAR THEM COMING."],c:[["Close your eyes","animals_vstag0",s=>s.zo=[1060,790]],["Get up and follow","animals_ridge"]]},
 animals_hunt0:{art:'animals_trail',t:s=>["I walk faster. I notice my hands have closed.",{v:s.butch?"If it fell, right now, here, far from the shed, would you know what to do?":"If it fell, right now, here, would you know what to do?"}],c:s=>s.butch?[["Yes. I know what comes after","animals_hunt1"],["I don't know","animals_hunt2"],["Then why am I following?","animals_track",way('sit')]]:[["No","animals_hunt2"],["Then why am I following?","animals_track",way('sit')]]},
 animals_hunt2:{art:'animals_trail',t:["Honest. It would be meat and hide and a long cold night, far from the shed, and I wouldn't know where to begin, and most of it would be wasted.",{e:"Only what you'll use, only a clean shot."},{v:"Then follow it the other way. Not to take it. To learn it."}],c:[["Learn it","animals_track",way('watch')],back()]},
 animals_hunt1:{art:'animals_trail',t:["I do know. The shed taught me: bleed it, open it without cutting the gut, skin it soon, keep it cool.","But knowing what comes after is only half of it. The other half is the stag.",{l:"The skill matters, but the relationship matters more."},"The words come back to me from the range board. Do I know this animal? Where it beds. What it fears. How it walks when nothing is after it?"],c:[["Not yet. Let me learn it","animals_track",way('watch')],["Go on up to the clearing","animals_ridge"]]},
 animals_ridge:{art:'animals_ridge',stag:1,where:'The high clearing',fx:s=>s.animals_meet=(s.animals_meet||0)+1,t:s=>{const m=meet(s);return [m<=1?"{note:the high clearing} The trail opens onto a high clearing. Below me, the whole range: ridges folding into ridges, the creek a silver thread, and very small, the homestead. A lit window. A gold eye of fire. The barn lantern.":m<=3?"The high clearing again. The homestead small below, lit. I know the way up now without the tracks.":"The clearing. The range below. It feels less like coming somewhere and more like coming back.",
   m<=1?"At the far edge of the clearing, the stag, head low over a white stone where the salt is. It lifts its head. {slow}It has seen me.{/slow}":m<=3?"The stag is there, at the salt. It lifts its head and looks at me, and goes back to the salt. It has seen me before.":"The stag is there. It lifts its head, looks at me a long time, and doesn't go back to the salt. We have met enough times now that this is a meeting.",
   {v:m<=1?"This field, the draw, the creek, your yard: it walks all of it, every fall of its life. Whose land is this?":m<=3?"What would it take?":"What is left to do, between you?"}]},c:s=>stagChoices(s)},
 animals_walk:{art:'animals_ridge',stag:1,t:["I walk toward it. With every step I take, it takes one back. Exactly one. It keeps the same distance, as easily as a shadow keeps to a wall.","I walk faster. So does it, not hurrying.","As if the distance were the thing it came to show me."],c:[["Stop","animals_stay",way('sit')]]},
 animals_ask:{art:'animals_ridge',stag:1,t:["I ask it, out loud, what it would take.","It lowers its antlers to the grass, slowly, and lifts them. It doesn't come. It doesn't go. It waits, the way I wait for someone to stop talking.",{v:"Asking is a kind of reaching too."}],c:[["Stop reaching","animals_stay",way('sit')]]},
 animals_draw:{art:'animals_ridge',stag:1,near:1,t:["I nock an arrow and draw.","The stag lifts its head and looks straight at me, down the whole length of the arrow. It doesn't run.","My arms are shaking. {fast}So is this line.{/fast} Breath, stance, draw, anchor. All of it is right. And still the arrow waits on the string, as if it also wanted to be asked.",{v:"Is it time? Does it say so?"}],c:[["Release","animals_take",way('try')],["Wait until something answers","animals_drawwait",way('sit')],["Lower the bow","animals_stay",way('sit')]]},
 animals_drawwait:{art:'animals_ridge',stag:1,near:1,t:["I hold. My arms burn. The stag goes on looking at me, and nothing answers. No sign. No permission. It is only a stag, old, alive, eating salt on a hill.","Whether to let go is mine. It always was. Nobody is going to carry it for me.",{v:"Would you be grateful, either way?"}],c:[["Yes. Release","animals_take",way('try')],["Lower the bow","animals_stay",way('sit')]]},
 animals_take:{art:'animals_ridge',down:1,fx:s=>{s.stag='taken';s.animals_took=1},t:["I let go. {pause}It is clean. The stag takes three steps and kneels in the grass as if it had decided to, and lies down.","I walk to it. It is warm, and very large, and the clearing is so quiet I can hear the creek far below. I put my hand on its neck and leave it there until my hand and its neck are the same warmth.","Then the first work, right there and quick, so the meat cools.",{e:"Bleed it, open it without cutting the gut, skin it soon. Below 40°F as fast as you can."}],c:[["Kneel with it a while","animals_grat",way('sit')]]},
 animals_grat:{art:'animals_ridge',down:1,t:s=>[s.animals_took?"I kneel in the grass beside it. I name, out loud, what it is giving me. Meat for the cold months. The hide. Sinew for thread. Bone for broth. Fat for candles and soap. The winters it walked, the grass it ate, the salt on this hill.":"I kneel in the grass. I name, out loud, what it gave. Meat for the cold months. The hide. Sinew for thread. Bone for broth. Fat for candles and soap. The winters it walked, the grass it ate, the salt on this hill.","It goes on walking, I realise. Through the grass it ate, the soil it fed, and soon through me, walking these hills from inside.",{v:"Gratitude is not something you say. It's how carefully you do the rest."}],c:[["Carry it down to the shed","animals_bx0"],back("Walk home, slowly")]},
 animals_stay:{art:'animals_ridge',stag:1,fx:s=>{s.animals_stayed=1;if(s.stag!='taken')s.stag='stayed'},t:["I stay. I stop walking, stop asking, stop wanting it to come. It takes longer than is comfortable. It takes long enough that I forget it was supposed to lead anywhere.","The stag goes back to the salt. Each time it lowers its head, it is a step nearer, until I can hear the grass tear. For a while there is only that.","When it lifts its head and walks off, it's because it has finished. Not because of me.",{v:"Staying is also a way of meeting."}],c:s=>[been(s,'animals_vstag0')?null:["Close your eyes","animals_vstag0",s=>s.zo=[1200,600]],back("Walk home in the dark")].filter(Boolean)},
 animals_soft:{art:'animals_ridge',stag:1,near:1,fx:s=>{if(s.stag!='taken')s.stag='stayed'},t:["I let my eyes go soft. I stop looking at the stag and let the whole clearing in at once: the salt stone, the grass, the dark, the animal in it.","It comes up out of the edge of things, step by step, until I can see the pale lashes on its eyes. Close enough to touch. I don't.","It breathes once on my hand, warm. {note:the back of my hand. I keep looking at it.}",{v:"What were you so afraid of losing?"}],c:[["Let it go","animals_release",way('sit')],back("Stay a while, then walk home")]},
 animals_release:{art:'animals_ridge',stag:1,fade:.45,fx:s=>{s.animals_rel=1;if(s.stag!='taken')s.stag='stayed'},t:["I let it go. I don't follow, and I find I don't need to.","It walks up into the trees, unhurried, and stops once at the edge to look back at me, the way a person would. Then it's gone. Where it stood: the salt stone, and a scrap of paper tucked under it, weighted down.",{l:"THE LAST WEEK OF SUMMER, SOMETHING PALE STOOD AT THE FAR END OF THE NORTH FIELD. I HAD AN ARROW ON THE STRING BEFORE I'D EVEN SEEN IT PROPERLY. IT WAITED, VERY PATIENT, UNTIL I WAS ASHAMED OF THAT."},{v:"You can only let go of what you have really seen."}],c:[back("Walk home in the dark")]},

 /* ---------- becoming the stag ---------- */
 animals_vstag0:{art:'animals_vstag',d:0,where:'Inside the stag',t:["I close my eyes in the grass, and the clearing {drift}gets very large.{/drift}","The whole range is inside now, the way a house is inside the one who grew up in it. Every draw. Every crossing on the creek. Where the salt is. Where the snow stays late. A map made of walking.","The air is full of news. Smoke from a fire, far down. Goat. Wet stone. Something that was afraid here, an hour ago, and isn't now.",{v:"What does a place feel like, when you know it with your whole body?"}],c:[["Lift your head","animals_vstag1"]]},
 animals_vstag1:{art:'animals_vstag',d:1,shed:1,t:["The head is heavy with a crown. Every year it grows, out of nothing, out of grass and summer. Every year, in the cold, it falls in the snow and the walking goes on lighter.","Every year a crown. Every year, set it down.",{v:"What are you still carrying that you could set down?"}],c:[["Walk your range","animals_vstag2"]]},
 animals_vstag2:{art:'animals_vstag',d:2,t:["The old path down the ridge in the dark. Past the creek. Past the pond with the sky in it. To the edge of a field, where there is a small house with a lit window, and a fire, and someone sitting near it.","Every fall of this long life there has been a house here, and people in it, coming and going. This one is new. Small. Frightened, and trying not to be. Trying things with their hands.","Watching them a long time. They don't know. Or they do, and they look up, {drift}and for a moment there is no telling who is watching whom.{/drift}"],c:[["Come back","animals_vstagback"]]},
 animals_vstagback:{art:'animals_ridge',where:'The high clearing',t:["I open my eyes in the grass on the clearing. The stag is gone. My body feels heavy and light at once, like waking in a strange bed that turns out to be my own. For a line or two my hand writes like someone else's.","Far below, the homestead. A lit window. A gold eye of fire. Someone small, trying things with their hands.",{v:"Next time, it will know you. Maybe you will know it."}],c:[back("Walk home in the dark")]},

 /* ---------- another morning: the north field at first light (later days) ---------- */
 animals_dawn:{art:'animals_ridge',stag:1,dawn:1,where:'The north field, first light',fx:s=>{s.animals_dawnChap=HS.chapterOf(s);s.animals_meet=(s.animals_meet||0)+1},t:s=>["{note:first light, frost} Another morning. Frost on the north field, every blade of grass furred white. My breath goes up. So does the stag's, at the far end, by the salt.",{v:meet(s)<=3?"You've met before. What do you bring today?":"Each time, you come with a little less. What's left?"}],c:s=>stagChoices(s)},

 /* ---------- the butchery, one motion at a time ---------- */
 animals_bx0:{art:'animals_bx',where:'The butchery shed',t:s=>[s.stag=='taken'||s.animals_took?"The stag hangs from the gambrel in the cold shed, clear of the floor, where the night air moves through the screen.":"There is no animal here tonight. So I walk it through with my hands in the empty air, the way a dancer learns a dance before the music.","The knives on their rail, in order. The scrubbed table. The barrel of salt. The cold.",{v:"One motion at a time. Where does it begin?"}],c:[["With the bleeding","animals_bleed",way('try')],["With thanks","animals_thanks",way('sit')]]},
 animals_thanks:{art:'animals_bx',t:["Before anything, a hand on it. I stand there with my palm flat and say nothing, or I say thank you, or I say the animal's name if it had one.","Grief is right there, and that's all right. It belongs in this room as much as the knives do.",{v:"Let it be heavy. Where does it go?"}],c:[["Begin","animals_bleed"]]},
 animals_bleed:{art:'animals_bx',bleed:1,t:["Bleed. It hangs by the hind legs, right after, so that it bleeds out fully. The warmth leaves it slowly and goes down into the ground.",{e:"Hang by the hind legs right after, so it bleeds out fully. For a goat, 5-10 minutes before skinning."},"The blood goes into the soil, and the soil into the grass, and the grass into the next deer, and I can't find the place where any of it is lost."],c:[["Open it","animals_open"]]},
 animals_open:{art:'animals_bx',blade:0,t:["Open. The small curved knife, edge up, two fingers ahead of it, lifting, guiding. Slowly. The one thing I must not do is cut the gut.","Inside, everything is warm and folded and in its place, packed like a house for a long journey.",{v:"Is your breath slow too?"}],c:[["Skin it","animals_skin"],["Stop, and feel your hands","animals_bxhands",way('feel')]]},
 animals_bxhands:{art:'animals_bx',t:["I stop. My hands are shaking a little. Of course they are.","I don't argue with the fear. I let it be in the room. And I notice it has turned into something else while I wasn't looking: care. Close attention. The fear was only care that didn't know what to do yet.","My hands steady. They feel like hands that live here."],c:[["Skin it","animals_skin"]]},
 animals_skin:{art:'animals_bx',blade:1,hide:1,t:["Skin. Soon, while it's warm. The hide comes away with a sound like cloth tearing very slowly. My fist works between the hide and the body, and there is almost no cutting at all.",{e:"Hides rot: you have hours to a day to start, or freeze it."},"The skin was where the animal ended and the world began. Now I'm holding that line in my two hands."],c:[["Break it down","animals_break"],["Take the hide to the frame first","animals_hide0"]]},
 animals_break:{art:'animals_bx',blade:3,part:1,t:["Break it down. Along the joints, where it was always meant to come apart. The knife looks for the gaps, not the bone. When I find a joint, it opens almost by itself.","When I force it, the edge dulls and the meat tears. When I find the way it's already built, there's nothing to force.",{v:"It already knew how to open."}],c:[["Keep it cool","animals_cool"]]},
 animals_cool:{art:'animals_bx',cold:1,part:1,t:["Keep it cool. Everything in here is about that. The screen walls. The night air moving through. The cold, as fast as I can get it there.",{e:"Age a goat at 34-38°F for 5-10 days."},"I stand in the cold with it. My breath shows. After a while the cold is moving through the screen and through the meat and through me at the same pace, and there is no clear place where I stop and the room begins."],c:[["What does it give?","animals_gives"]]},
 animals_gives:{art:'animals_bx',part:1,fx:s=>s.animals_bx=1,t:["I lay it out in my mind. Meat for the cellar and the cold months. Fat, rendered low and slow until it sets white and hard: tallow, for candles and soap and salve. The hide. Sinew, for thread. Bones, for broth. The fourth stomach of a young one, for cheese.","Tucked into the salt barrel's lid, a page of Aja's notes:",{l:"Earthsilk: our own tallow and lard, plants from this bed. An animal raised here, fat rendered here, flowers grown here, back onto skin. The whole circle in one little jar."},{v:"Used all the way. Nothing left over but thanks."}],c:s=>[been(s,'animals_hide0')?null:["The hide","animals_hide0"],back()].filter(Boolean)},

 /* ---------- the hide ---------- */
 animals_hide0:{art:'animals_hide',where:'Behind the shed',t:["{note:behind the shed, late} Behind the shed, under a lantern, a frame of four poles lashed square. A hide laced into it on cords, like a drum not yet tight.","It's heavy, still a little warm on one side, already stiffening at the edges. Hides don't wait long.",{v:"How do you want to learn this one?"}],c:[["Start scraping","animals_scrape",way('try')],["Watch the grain of it first","animals_hidewatch",way('watch')],["Lay your hand flat on it","animals_hidefeel",way('feel')]]},
 animals_hidewatch:{art:'animals_hide',t:["I look before I touch. The inside of the hide is a pale film of fat and flesh, and under it, the skin itself, with a grain like wood.","There's a direction to it. Working with the grain, from the middle out, the film lifts. Against it, the scraper skips and gouges.",{v:"Everything has a grain."}],c:[["Start scraping","animals_scrape",way('try')]]},
 animals_hidefeel:{art:'animals_hide',t:["I lay my hand flat on it. It was the boundary of an animal: the place where it stopped and the wind and the snow and the grass began.","Now my hand rests on that boundary from the outside. My own skin against its skin. Two edges, touching.","Where does an animal end? I thought I knew. I thought I knew where I end, too."],c:[["Start scraping","animals_scrape",way('try')]]},
 animals_scrape:{art:'animals_hide',fx:s=>s.animals_scrape=1,t:["I take the scraper and work from the center out. Long strokes. The film curls off in ribbons. My shoulders ache, then burn, then go quiet and keep going.",{e:"Scrape off all fat and flesh on a frame, from the center out, 2-4 hours. Dried like that, it's rawhide."},"Somewhere in the long middle of it I stop being someone scraping a hide. {drift}There is only the stroke, and the next one,{/drift} and the lantern, and the hide getting paler."],c:[["Leave it to dry as rawhide","animals_raw",way('sit')],["Make it soft","animals_soft2",way('try')]]},
 animals_raw:{art:'animals_hide',t:["I leave it laced in the frame to dry. Overnight it goes hard and pale, tight as a drum. Rawhide. It will keep the shape it dries in.","Lacing. A drumhead. Bindings that shrink tight as they dry and never let go.",{v:"Some things keep their shape by being left alone."}],c:[["Go on","animals_hideend"]]},
 animals_soft2:{art:'animals_hide',t:["For soft leather, the work doesn't stop when the scraping does. A paste worked into it, then the hide stretched and pulled and worked the whole time it dries. If I stop, it stiffens.","Then smoke, both sides, so it stays soft even when it gets wet.",{e:"Soft leather: brain paste worked in 30-60 minutes, then stretched the whole time it dries. Smoke both sides."},"Softness here is not weakness. It's work that never stopped moving."],c:[["Go on","animals_hideend"]]},
 animals_hideend:{art:'animals_hide',fx:s=>s.animals_hide=1,t:["A pouch, someday. Laces. A blanket. Something I'll wear close, the animal's edge next to mine, keeping me warm the way it kept itself warm.",{v:"It gave everything it was. What do you give back?"}],c:[back("Attention",s=>s.animals_give='attention'),back("Using all of it",s=>s.animals_give='use'),back("I don't know yet",s=>s.animals_give='unknown')]}
};

/* ================= the things you can touch ================= */
const hotspots={
 animals_pen:[
  {id:'stand',label:'The milking stand',at:[630,620,220,60],t:["A raised stand with a stanchion that closes gently around a goat's neck while she eats. It holds her steady, so one person can milk alone.","Burned small into its edge, rubbed shiny by hands: an open hand."],snd:['wood_knock_1',{v:.07,rate:.8}]},
  {id:'juniper',label:'Juniper',at:[620,520,150,110],t:["Juniper, white and dignified. Her ears drop sideways when she's content, the way they're doing now.",{l:"Amiya was a month old when the goats came. They were born the same week she was. Juniper still thinks they're sisters."}],t2:"She leans into my scratching, chewing, unbothered by any of it.",snd:['goat_5',{v:.09}]},
  {id:'bramble',label:'Bramble',at:[1180,600,140,110],t:s=>s.animals_burr?"Bramble, chewing, a little embarrassed about all of it. The worn place on her neck has already started to grow back.":"Bramble rubs her neck against the post. Again. Always the same spot.",snd:['animals_goat_4',{v:.08}]},
  {id:'ladder',label:'The loft ladder',at:[195,330,70,250],t:"The rungs are worn pale in the middle and dark at the ends. Two heights of wear: a tall person's step and a small one, close together.",snd:['animals_leather_2',{v:.05}]},
  {id:'beam',label:'The carved eye',at:[985,100,80,40],t:["An eye, worn dark by hands, and under it a line of notches. Dozens.",{l:"The land doesn't respond to control. It responds to relationship. I argued with that for a week, then lost to a goat."},"Pinned behind the beam, gone soft as cloth."]},
  {id:'hens',label:"The hens' corner",at:[1460,460,120,90],t:"Behind the wire, a row of round shapes on a bar, muttering. One of them keeps a single eye on me the whole time.",snd:['animals_hen_10',{v:.06}]}
 ],
 animals_loft:[
  {id:'door',label:'The loft door',at:[830,340,250,190],t:s=>s.stag?"The field, the dark, the first stars. Nothing pale at the edge tonight. The field doesn't seem to miss it.":"The field, the dark, the first stars. At the far edge, something pale stands very still. Then it isn't there.",snd:['loop_wind_1',{v:.06}]},
  {id:'bales',label:'The bales',at:[300,660,180,110],t:["Each bale was a few square yards of summer field. I could, if I wanted, count my winter in bales.",{l:"THE GOATS WASTE HALF THEIR HAY. THE HENS SCRATCH THE REST INTO THE MUD. AMIYA ASKED WHERE IT ALL GOES WHEN IT ROTS. I SAID: INTO EVERYTHING ELSE. SHE ASKED WHERE THAT IS."},"Folded into a jar lid on the ledge."],snd:['soft_1',{v:.08}]},
  {id:'swallow',label:'The rafters',at:[800,40,300,40],t:"Something small turning over in its sleep up there. A swallow, dreaming of a sky the size of the world.",snd:'swallow_1'},
  {id:'mark',label:'Something scratched by the door',at:[1210,390,60,50],t:"A small scratched cairn, and beside it a mark like an open bowl. Whoever stood here leaned on this exact spot to look at the field.",snd:'tick'},
  {id:'straw',label:'The loose hay',at:[800,830,300,60],t:"I run my hand through the loose hay on the floor and come up with a dry seed head, a clover flower gone brown, a feather. Last summer, in pieces.",snd:['cloth_1',{v:.07}]}
 ],
 animals_kid:[
  {id:'door',label:'The snow in the door',at:[1250,380,170,240],t:"Snow comes in on the wind and melts on the warm straw before it lands. The world outside has gone very quiet and very white.",snd:['animals_snow_1',{v:.08}]},
  {id:'breath',label:'Her breath',at:[700,480,100,70],t:"Her breath stands in the cold air, a small cloud, gone. Another. The barn is warm only where bodies are.",snd:'breath'},
  {id:'lantern',label:'The lantern',at:[520,190,60,80],t:"The lantern has been lit every night of the winter. Somebody always lit it before I came. Someday I'll light it for someone.",snd:'tick'},
  {id:'kids',label:'The kids',when:(s,n)=>n.born,at:[850,770,150,70],t:"They sleep in a heap, the white one's ear over the tan one's eye. Every so often one of them kicks, dreaming of running.",snd:['animals_goat_6',{v:.08}]},
  {id:'straw',label:'The straw',at:[300,800,200,70],t:"Clean straw, laid deep. The kids are born into the softest thing in the barn, and I put it there.",snd:['soft_1',{v:.07}]}
 ],
 animals_pasture:[
  {id:'gate',label:'The open palm on the gate',at:[960,580,120,60],t:"Burned into the top rail where a hand would rest while the goats go out: an open palm. My hand fits over it. It's warm from the sun.",snd:['creak_1',{v:.06,rate:.7}]},
  {id:'goats',label:'The does',at:[420,700,140,90],t:"They reach up for leaves more than down for grass, choosy, stripping a branch, moving on. They never eat all of anything.",snd:['animals_goat_7',{v:.06,w:.5}]},
  {id:'kids',label:'The young ones',at:[840,690,200,70],t:s=>"Bounce. Bounce. A twist in the air for no reason at all. Then a sudden nap, all at once, as if somebody blew out a candle.",snd:['animals_goat_6',{v:.06}]},
  {id:'sky',label:'The sky over the ridge',at:[800,200,300,120],t:"The seasons turn over this ridge like pages. I can almost hear it, a long slow rustle, if I hold still.",snd:['loop_wind_1',{v:.06}]},
  {id:'flowers',label:'The grass',at:[300,840,200,50],t:"The grass is full of the next things: seeds, beetles, the green that will be hay, the hay that will be milk.",snd:'steps'}
 ],
 animals_coop:[
  {id:'roost',label:'The roost bar',at:[950,300,380,50],t:"Six hens shoulder to shoulder, each one sure she belongs nearer the middle. The arguing is how they settle.",snd:['animals_hen_11',{v:.07}]},
  {id:'nests',label:'The nest boxes',at:[300,590,220,60],t:["Straw in each box, pressed into a bowl. Someone made a habit of always leaving one egg behind.",{e:"1 ounce of pickling lime per quart of non-chlorinated water. Eggs in pointy end down, the crock closed tight. Cool, dark, the eggs always covered: they last 1 to 2 years."}],snd:['animals_hen_5',{v:.07}]},
  {id:'barred',label:'The barred hen',at:[380,590,90,70],t:s=>s.animals_hen?"She clucks once at me from the box, low, the way she speaks to the chick under her.":"Flat in her box, feathers out to the walls. Her eye never leaves me.",snd:['animals_hen_1',{v:.07}]},
  {id:'dish',label:'The water dish',at:[560,840,70,40],t:s=>s.animals_water?"Full, and right where she can reach it.":"Bone dry, with a little chaff in the bottom.",snd:['tin_1',{v:.06}]},
  {id:'lantern',label:'The lantern',at:[300,200,60,80],t:["The lantern swings a little whenever a hen shifts on the bar.","Hens count the daylight. A lantern like this, lit an hour before dawn in the short days, is enough to make them think the year is turning sooner."],snd:'tick'},
  {id:'feather',label:'A feather in the straw',at:[1000,780,160,90],t:"A barred feather, black and white, light as almost nothing. I turn it in my fingers. It was made to keep warm and to fly, and it does both by weighing nothing.",snd:['soft_1',{v:.06}]}
 ],
 animals_coopyard:[
  {id:'shape',label:'The shape in the sky',when:(s,n)=>n.hawk,at:[860,200,140,60],t:"It turns without beating its wings once. It's hungry. It's also beautiful. Both of those are true, and neither cancels the other.",snd:['animals_crow_3',{v:.05,w:.7}]},
  {id:'gap',label:'The gap under the fence',at:[1180,730,80,40],t:"Dug out and smooth, used often. Whoever comes through here knows exactly where they're going, and when.",snd:['crumble_1',{v:.06}]},
  {id:'door',label:'The coop door',at:[330,580,60,90],t:s=>s.animals_latch?"Latched. I check it once more anyway. It's that kind of habit now.":"The coop door stands open, warm light spilling out onto the dirt.",snd:['latch_1',{v:.08}]},
  {id:'hens',label:'The hens',when:(s,n)=>!n.in,at:[690,690,180,50],t:"Every head cocked, one eye up. Not one of them is breathing, it looks like.",snd:['animals_hen_2',{v:.06}]},
  {id:'field',label:'The north field',at:[1350,600,200,80],t:s=>"The field goes on into the dark. Out there, everything is eating, and being eaten, and going on.",snd:['owl']}
 ],
 animals_trail:[
  {id:'eyes',label:'The eyes on the aspens',at:[180,520,150,200],t:["Dark marks on the white bark, where branches fell away as the tree grew. They look like eyes. They look calm.",{l:"THE DEER DOES NOT SEE PAPA. PAPA IS BEING A TREE."},"Written in crayon on a slip of birch bark, tucked into a crack."],snd:['loop_wind_1',{v:.06}]},
  {id:'tracks',label:'The tracks',at:[800,760,90,90],t:"Split hearts pressed into the mud, the two halves a little apart where it was walking easy. Close together, where it stood listening.",snd:'steps'},
  {id:'rub',label:'The rubbed sapling',at:[1380,600,90,160],t:"The bark is shredded in long strips at the height of a stag's head. It was rubbing the velvet off its antlers. Or just rubbing, the way I'd rub tired eyes.",snd:['animals_scrape_2',{v:.05}]},
  {id:'mist',label:'The mist',at:[800,520,300,60],t:"The mist moves between the trunks at about the speed of walking. If I stand still long enough it closes over the trail behind me, and in front.",snd:'breath'},
  {id:'bed',label:'The flattened grass',when:(s,n)=>n.bed,at:[1060,790,150,40],t:"The grass is still springing back up, one blade at a time, slow as a breath going out."}
 ],
 animals_ridge:[
  {id:'home',label:'The homestead, far below',at:[520,690,140,50],t:"So small from here. The window, the fire, the barn lantern. Everything I did today fits under my thumbnail.",snd:['fire_catch_1',{v:.03,lp:900}]},
  {id:'salt',label:'The salt stone',at:[1000,750,60,30],t:"A white stone, licked smooth and hollow by tongues. Years of them. Maybe it was set here. Maybe it was always here and someone noticed.",snd:['step_stone_2',{v:.06}]},
  {id:'stag',label:'The stag',when:(s,n)=>n.stag&&!n.down,at:[1200,600,120,120],t:s=>meet(s)>=4?"It flicks one ear toward me. It doesn't bother to lift its head now.":"Its breath shows, a small cloud, gone. Then another. Without meaning to, I've started breathing at the same pace.",snd:'breath'},
  {id:'down',label:'The stag in the grass',when:(s,n)=>n.down,at:[1180,760,140,50],t:"Its eye is open, and still, and holds the whole sky. I close it with two fingers, as gently as I know how.",snd:'breath'},
  {id:'range',label:'The ridges',at:[800,450,400,90],t:"Ridge after ridge going blue into the distance. Every one of them a place it knows. Every one of them a place I don't, yet."},
  {id:'sky',label:'The sky',at:[700,160,300,100],t:s=>meet(s)>=3?"The stars have come out in the same order every night I've been here. I'm starting to know them too.":"So many stars that the dark between them looks like the unusual part."}
 ],
 animals_bx:[
  {id:'hook',label:'The gambrel',at:[640,320,110,40],t:["Cold steel on a pulley from the heavy beam.",{e:"A gambrel through the Achilles tendons, hoisted clear of the ground. Table, knives and buckets ready first."}],snd:['chain_1',{v:.06}]},
  {id:'knives',label:'The knives',at:[290,290,170,80],t:"Hung in the order I'll need them. Whoever hung them was thinking of me before I got here. Or of whoever came next. Same thing.",snd:['unsheath_1',{v:.06}]},
  {id:'screen',label:'The screen wall',at:[1250,330,230,190],t:"The night air moves through the screen, cold, steady. The room was built around that breath.",snd:['loop_wind_1',{v:.06}]},
  {id:'salt',label:'The salt barrel',at:[1375,700,80,60],t:["Coarse salt, cold to the wrist. Salt draws water out of meat, very quietly, and the work goes on without me.",{e:"Salt at 2.5-3% of the meat's weight. Cold, turned every 2-3 days, about 1 day per 1/4 inch of thickness."}],snd:['crumble_1',{v:.06}]},
  {id:'bucket',label:'The bucket by the door',at:[145,470,60,70],t:"Nothing goes to waste here. What isn't meat or hide or fat or bone goes to the pile, and the pile goes to the garden, and the garden goes to the goats.",snd:['pail_1',{v:.06}]}
 ],
 animals_hide:[
  {id:'hide',label:'The hide',at:[780,480,180,200],t:s=>s.animals_hide?"Pale and even now, from the middle to the edges. It looks like a map of somewhere I've been.":"Heavy, laced into the frame, the inside still pink and white. Hides don't wait.",snd:['animals_leather_1',{v:.07}]},
  {id:'cords',label:'The lacing cords',at:[570,480,50,240],t:"Each cord pulls a little, all the way round. No one cord holds it. All of them together do.",snd:['animals_leather_2',{v:.05}]},
  {id:'scraper',label:'The scraper',at:[1180,760,100,40],t:"A flat blade with two handles, worn to the shape of someone's grip. I hold it and my hands fall into the same places.",snd:['animals_scrape_1',{v:.06}]},
  {id:'lantern',label:'The lantern',at:[330,350,60,80],t:"Moths at the lantern. The hide and the moths and the lantern and me, all working late.",snd:'tick'},
  {id:'stars',label:'The stars over the spruce',at:[1200,200,300,120],t:"The spruce make a black edge against the stars. Somewhere past them, the high clearing, and the salt stone, and whatever is walking there tonight.",snd:'owl'}
 ],
 animals_vgoat:[
  {id:'wide',label:'The wide world',at:[800,400,400,120],t:"The world is a long low band, nearly all the way round. Nothing is in front. Everything is beside.",snd:'chime'},
  {id:'belly',label:'The warm dark below',at:[800,800,300,70],t:"Countless small lives, working in the warm dark. None of them has ever seen the barn. All of them are the goat.",snd:'bub'},
  {id:'herd',label:'The tan shape at the edge',at:[380,500,160,110],t:"Not quite seen. Not needed. Known, the way feet are known in the dark.",snd:['animals_goat_4',{v:.05,lp:900,w:.8}]}
 ],
 animals_vegg:[
  {id:'yolk',label:'The yolk',at:[800,450,190,190],t:"Gold, hung in clear water, held by two twisted cords so it never touches the walls. Everything it needs is already here.",snd:'chime'},
  {id:'air',label:'The pocket of air',at:[230,450,100,260],t:"A small held breath at the blunt end. Saved for someone who isn't here yet, for their very first breath.",snd:'bub'},
  {id:'shell',label:'The shell',at:[800,100,400,60],t:"From inside, the shell glows like a sky lit by a sun nobody can see. Thin enough to let air through. Strong enough to sit on.",snd:'chime'}
 ],
 animals_vhen:[
  {id:'suns',label:'The counted suns',at:[800,250,600,150],t:"Each light is an hour of daylight, kept. When there are many, the body gives. When there are few, it rests. No one decides it.",snd:'chime'},
  {id:'egg',label:'The forming egg',at:[800,520,130,160],t:"Layer over layer, like a moon wrapping itself in cloud. Nothing is hurried. The shell comes last.",snd:'bub'},
  {id:'ground',label:'The scratched ground',at:[800,870,500,30],t:"Seeds, grit, a beetle, a crumb. Every scratch at the ground is a question, and the ground keeps answering.",snd:['animals_hen_8',{v:.04,lp:1200,w:.8}]}
 ],
 animals_vstag:[
  {id:'crown',label:'The crown',at:[800,300,180,150],t:"Grown out of grass and summer. Carried all autumn. Set down in the snow. Every year.",snd:'chime'},
  {id:'map',label:'The lines of the range',at:[1200,600,300,150],t:"Every line is a path walked so many times it has become part of the land. Or part of whoever walks it. There isn't much difference.",snd:'bub'},
  {id:'house',label:'The small lit house',at:[640,712,80,50],t:"A small light at the edge of the field. Someone new there this year. Trying.",snd:['fire_catch_1',{v:.03,lp:900}]}
 ]
};

/* ================= sound ================= */
const beds={
 animals_pen:k=>{k.loop('loop_barn_1',.3,{lfo:.05});k.noise('brown',{f:170,v:.05});k.every([12,30],()=>k.play(k.GOATS,{v:k.R(.07,.14),pan:k.R(-.4,.4),w:.25}),k.R(4,9));k.every([9,22],()=>k.play(['animals_hen_10','animals_hen_11'],{v:k.R(.03,.06),pan:k.R(.5,.9),w:.3}));k.every([25,60],()=>k.play('swallow_1',{v:.05,pan:k.R(.3,.8),w:.6}))},
 animals_loft:k=>{k.wind(.05,420);k.loop('loop_barn_1',.1,{lp:900});k.crick(.05+.1*k.nt);k.every([20,50],()=>k.play('swallow_1',{v:.04,pan:k.R(-.6,.6),w:.6}));k.every([30,70],()=>k.owl(.03,k.R(-.4,.4)))},
 animals_kid:k=>{k.wind(.12,380);k.loop('loop_barn_1',.22,{lp:1400});k.every([14,32],()=>k.play(['animals_goat_6','goat_5'],{v:k.R(.05,.1),pan:k.R(-.3,.3),w:.3}),k.R(5,10))},
 animals_pasture:k=>{k.wind(.07);k.birds(.9);k.goatFar(-.3,.06);k.every([16,40],()=>k.play(['animals_goat_7','animals_goat_6'],{v:.05,pan:k.R(-.6,.6),w:.5}))},
 animals_coop:k=>{k.noise('brown',{f:150,v:.04});k.loop('loop_crickets_1',.03,{lp:1600,pan:.6});k.every([6,16],()=>k.play(['animals_hen_10','animals_hen_11','animals_hen_1'],{v:k.R(.04,.08),pan:k.R(-.6,.6),w:.25}),2);k.every([5,13],()=>k.play(['soft_1','cloth_1'],{v:.03,rate:k.R(.6,.9),lp:1500,pan:k.R(-.5,.5)}))},
 animals_coopyard:k=>{k.wind(.08);k.crick(.06+.12*k.nt);if(k.n.hawk){k.every([8,20],()=>k.play('animals_crow_3',{v:.03,pan:k.R(.3,.9),lp:2600,w:.7}))}else k.birds(k.dusk*.5);if(k.n.coy||k.n.k=='animals_coyote')k.every([20,45],()=>k.bugle(.008,k.R(.6,.9)));k.frogs(.02,-.6,[3,9])},
 animals_trail:k=>{k.wind(.1,520);k.crick(.06+.1*k.nt);k.owls(.04);k.stagCall();k.every([7,18],()=>k.play(['soft_1','step_grass_1'],{v:.03,rate:k.R(.6,.8),pan:k.R(-.8,.8),w:.5,lp:1400}))},
 animals_ridge:k=>{k.wind(.16,600);k.noise('pink',{t:'highpass',f:2400,v:.02,lfo:[.11,.8]});k.crick(.07);if(k.n.stag&&!k.n.down)k.every([4.2,5.4],()=>k.breath(.03,.5),1);if(!k.n.dawn)k.owls(.03)},
 animals_bx:k=>{k.noise('brown',{f:140,v:.05});k.noise('pink',{t:'bandpass',f:1100,q:.7,v:.02,lfo:[.07,.7],pan:.5});k.loop('loop_crickets_1',.04,{lp:2400,pan:.5});k.every([14,32],()=>k.play('chain_1',{v:.03,rate:k.R(.6,.8),lp:2000,w:.5}))},
 animals_hide:k=>{k.wind(.06,420);k.crick(.14);k.owls(.035);k.every([6,14],()=>k.play(['animals_scrape_1','animals_scrape_2'],{v:.025,rate:k.R(.8,1),pan:.1,w:.3}))},
 animals_vgoat:k=>{k.hush(.07,240);k.hum(k.R(64,68),.014);k.every([2,6],()=>k.bub(k.R(.006,.014),k.R(-.6,.6)));k.every([16,36],()=>k.play('goat_5',{v:.025,lp:700,w:.9,rate:.8}));return 3},
 animals_vegg:k=>{k.hush(.06,420);k.hum(k.R(110,114),.01);k.every([3,8],()=>k.chime(k.R(.006,.012),k.R(-.6,.6)));k.every([5,12],()=>k.bub(k.R(.004,.009),k.R(-.4,.4)));return 3},
 animals_vhen:k=>{k.hush(.06,320);k.hum(k.R(82,86),.012);k.every([4,9],()=>k.chime(k.R(.005,.011),k.R(-.7,.7),1));k.every([18,40],()=>k.play('animals_hen_10',{v:.025,lp:900,w:.9,rate:.85}));return 3},
 animals_vstag:k=>{k.hush(.07,260);k.hum(k.R(48,52),.014);k.every([5,12],()=>k.chime(k.R(.006,.012),k.R(-.8,.8),1));k.every([30,60],()=>k.bugle(.01,k.R(-.6,.6)));return 3}
};
const oneshots={
 animals_herd:k=>k.play('creak_2',{v:.08,rate:.7,w:.4}),
 animals_bramtry:k=>k.play('animals_goat_4',{v:.14,pan:.3,w:.2}),
 animals_burr:k=>{k.play('cloth_1',{v:.1});k.play('animals_goat_7',{v:.1,at:2.6,pan:.2,w:.3})},
 animals_loft:k=>k.play('creak_1',{v:.08,rate:.9,w:.3}),
 animals_count:k=>k.play('soft_1',{v:.1}),
 animals_hayback:k=>k.play('cloth_1',{v:.1,rate:.7}),
 animals_kidwatch:k=>{k.breath(.03,-.2,null,.5);k.play('animals_goat_6',{v:.12,at:3.5,w:.3})},
 animals_kids:k=>k.play('animals_goat_6',{v:.1,at:.6,w:.3}),
 animals_bump:k=>k.milk(),
 animals_leap:k=>k.play('animals_goat_7',{v:.1,w:.3}),
 animals_buckroad:k=>k.play('goat_2',{v:.06,at:2,lp:1400,w:.7,pan:-.6}),
 animals_coop:k=>{k.play('hinge_1',{v:.1,rate:1.1});k.play('animals_hen_1',{v:.09,at:.5,w:.2})},
 animals_eggs:k=>k.play('soft_1',{v:.1,rate:1.2}),
 animals_broodreach:k=>k.play('animals_hen_1',{v:.16,w:.2}),
 animals_broodwater:k=>k.play('loop_pour_1',{v:.08}),
 animals_broodask:k=>k.play('animals_hen_8',{v:.06,at:1.5,lp:1600,w:.3}),
 animals_hawkrun:k=>{k.steps('dirt',5,.3,.14);k.play('animals_hen_2',{v:.16,at:.3,w:.2});k.play('door_close_1',{v:.14,at:2.4,w:.3})},
 animals_latch:k=>k.play('latch_1',{v:.15,w:.3}),
 animals_vhenback:k=>k.play('animals_hen_5',{v:.12,at:1,w:.3}),
 animals_trail0:k=>k.steps('grass',5,.55,.1),
 animals_bed:k=>k.play('cloth_1',{v:.08,rate:.7}),
 animals_draw:k=>{k.play('creak_1',{v:.06,rate:1.7});k.breath(.03,.45)},
 animals_take:k=>k.bow('soft_1',true),
 animals_stay:k=>k.breath(.03,.45,null,.6),
 animals_soft:k=>k.breath(.035,.3,null,1.2),
 animals_release:k=>k.steps('grass',3,.7,.05),
 animals_bleed:k=>k.play('chain_1',{v:.08,w:.4}),
 animals_open:k=>k.play('knife_1',{v:.1,at:.5}),
 animals_skin:k=>{k.play('tear_1',{v:.1,rate:.6});k.play('animals_leather_1',{v:.08,at:1.4})},
 animals_break:k=>k.play('knife_1',{v:.08,rate:.8,at:.4}),
 animals_cool:k=>k.play('loop_wind_1',{v:.06}),
 animals_scrape:k=>{k.play('animals_scrape_1',{v:.1});k.play('animals_scrape_2',{v:.08,at:1.3})},
 animals_soft2:k=>k.play('animals_leather_2',{v:.1}),
 animals_hideend:k=>k.play('animals_leather_1',{v:.08})
};

/* ================= hooks into ch1 and the yard ================= */
const choices={
 barnfelt:s=>been(s,'animals_herd')?[]:[["Go deeper into the barn","animals_herd"]],
 barnleave:s=>[been(s,'animals_herd')?null:["Look around the barn first","animals_herd"],been(s,'animals_coop')?null:["The hens in the corner","animals_coop"]].filter(Boolean),
 barnstay:s=>[been(s,'animals_vgoat0')?null:["Stay until the barn forgets you","animals_vgoat0",both(way('sit'),s=>s.zo=[848,505])],been(s,'animals_coop')?null:["The hens in the corner","animals_coop"]].filter(Boolean),
 stagstay:(s,c)=>been(s,'animals_trail0')||c.length>=3?[]:[["Follow where it went","animals_trail0"]],
 stagpond:s=>been(s,'animals_trail0')?[]:[["Follow it, at a distance","animals_trail0",way('watch')]],
 stagtake:s=>been(s,'animals_grat')?[]:[["Kneel with it a while","animals_grat",way('sit')]],
 bfelt:s=>been(s,'animals_bx0')?[]:[["Walk it through, one motion at a time","animals_bx0",way('feel')]],
 bcircle:s=>been(s,'animals_bx0')?[]:[["Walk it through, one motion at a time","animals_bx0",way('feel')]]
};
const yard=s=>{
  if(s.stagSeen&&!been(s,'animals_trail0')&&(s.visits||0)>=1)return ["Follow the pale shape at the field edge","animals_trail0"];
  if(HS.chapterOf(s)!='ch1'&&been(s,'animals_ridge')&&s.animals_dawnChap!=HS.chapterOf(s))return ["Go to the north field at first light","animals_dawn"];
  return null;
};
const yardText=s=>{
  if(s.animals_latch&&(s.visits||0)>=3)return "From the hen house, a low murmur, then nothing: the latch is down.";
  if(s.animals_burr&&!s.animals_latch&&(s.visits||0)>=2)return "From the barn, Bramble calls once, low, and Juniper answers.";
  return null;
};
const nightfall=s=>{
  if(s.animals_took)return "On the high clearing you took the stag, and knelt with it, and thanked it.";
  if(s.animals_rel)return "On the high clearing you let the stag go, and it looked back once, the way a person would.";
  if(s.animals_stayed)return "On the high clearing you stayed, until the stag finished eating and walked away on its own time.";
  if(s.animals_hide)return "A hide is drying on the frame behind the shed.";
  if(s.animals_hen)return "In your pocket, a cold egg the barred hen gave you.";
  if(s.animals_latch)return "The coop is latched, and you checked it twice.";
  if(s.animals_year)return "You watched a whole year go round the barn in one evening.";
  if(s.animals_burr)return "Bramble leaned on you, once the burr was out.";
  return null;
};

/* ================= art and movement: vivid colour, layered motion, the dream =================
 A second pass painted over the scenes above. ADD lays static colour and light into the picture (deeper ember, rosehip,
 plum, verdigris, glacier; nothing here moves). MOV adds moving layers to LIVE: light that leans, specks that drift,
 breath that syncs. Only transform and opacity animate, through the engine's own classes, so reduced motion and a
 hidden tab stop all of it. Particle counts halve on narrow screens. Dream levels per node sit in DREAMS at the end:
 calm for chores and the butchery, luminous at night and in stillness, visionary only inside the stag, the goat,
 the egg and the hen, and at the stag's release. The words never name what the pictures do. */
const V={ember:'#ff9a3c',saffron:'#ffc15a',rosehip:'#e0526b',plum:'#5a2a6e',verd:'#2fa58a',lichen:'#bcd04a',aspen:'#f2c33a',glacier:'#8fd3ff',ultra:'#2b3aa8',teal:'#3fe0c5'};
const PN=k=>typeof innerWidth=='number'&&innerWidth<500?Math.max(1,Math.ceil(k/2)):k;
const DLv=()=>A.DL||0;
const rg=(id,col,o=.8)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"/><stop offset=".45" stop-color="${col}" stop-opacity="${f(o*.35)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
const lg=(id,stops,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
/* a pool of coloured light; cls moves it (the opacity lives on a wrapper so a moving class never overrides it) */
const pool=(id,x,y,rx,ry,col,op,cls='')=>`<defs>${rg(id,col)}</defs><g opacity="${op}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"${cls?` class="${cls}"`:''}/></g>`;
/* a band of colour across the picture, soft at both edges */
const band=(id,y0,y1,col,op)=>`<defs>${lg(id,[[0,col,0],[.5,col,1],[1,col,0]])}</defs><rect x="0" y="${y0}" width="${W}" height="${y1-y0}" fill="url(#${id})" opacity="${op}"/>`;
/* the edges of a room going plum */
const vig=(id,col,op)=>`<defs><radialGradient id="${id}" cx="50%" cy="48%" r="72%"><stop offset=".5" stop-color="${col}" stop-opacity="0"/><stop offset="1" stop-color="${col}" stop-opacity="1"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})" opacity="${op}"/>`;
/* a shaft of light from a lamp or a door, fading as it falls */
const shaft=(id,x0,w0,x1,w1,y0,y1,col,op,cls='ray')=>`<defs>${lg(id,[[0,col,.9],[.5,col,.32],[1,col,0]])}</defs><g opacity="${op}"><path d="M${f(x0-w0/2)} ${y0}H${f(x0+w0/2)}L${f(x1+w1/2)} ${y1}H${f(x1-w1/2)}Z" fill="url(#${id})" class="${cls}"/></g>`;
/* fireflies that mostly agree: two in three keep one slow shared pulse, the rest wander */
const syncF=(seed,x0,x1,y0,y1,n,dur=5.6)=>{const r=rng(seed);n=PN(n);let o='';for(let i=0;i<n;i++){const x=f(x0+r()*(x1-x0)),y=f(y0+r()*(y1-y0)),d=i%3?f(r()*.6):f(r()*dur);
  o+=`<g class="mpulse" style="animation-duration:${dur}s;animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="13" fill="url(#lw)" opacity=".55"/><circle cx="${x}" cy="${y}" r="2.4" fill="#f7eab0"/></g>`}return o};
/* the aspen eyes, slowly widening and narrowing */
let TRAILEYES=[];
const eyeLive=(list,col,max)=>list.filter(e=>e[3]>=1).slice(0,PN(max)).map(([x,y,w],i)=>`<g transform="translate(${f(x)} ${f(y)})"><g class="${DLv()>=1?'dbl':'pulse'}" style="animation-delay:-${f(i*1.7)}s;animation-duration:${f(7+i%3*1.4)}s"><ellipse rx="${f(w*2.6)}" ry="${f(w*1.1)}" fill="${col}" opacity=".16"/><ellipse rx="${f(w*1.2)}" ry="${f(w*.32)}" fill="${col}" opacity=".42"/></g></g>`).join('');
/* a butterfly wandering over the grass */
const fly=(x,y,k,col,d)=>`<g class="drift" style="animation-duration:${d}s;animation-delay:-${f(d*.37)}s"><g transform="translate(${x} ${y}) scale(${k})"><g class="mbob" style="animation-duration:${f(d/7)}s"><path d="M0 0C-14 -18 -28 -10 -18 2C-26 10 -12 17 0 4C12 17 26 10 18 2C28 -10 14 -18 0 0Z" fill="${col}" opacity=".9"/><path d="M0 -6V8" stroke="#1a120c" stroke-width="2"/></g></g></g>`;
/* slow cloud banks crossing */
const cloudBand=(seed,y,n,col,op)=>{const r=rng(seed);let o=`<g class="cld" style="animation-delay:-${f(r()*90)}s">`;for(let i=0;i<n;i++)o+=`<ellipse cx="${f(r()*W)}" cy="${f(y+(r()-.5)*60)}" rx="${f(160+r()*220)}" ry="${f(14+r()*16)}" fill="${col}" opacity="${op}" filter="url(#soft)"/>`;return o+'</g>'};
/* an iridescent rim: hue walking around an edge */
const iri=(id,cx,cy,rx,ry,op,w=3)=>`<defs>${lg(id,[[0,V.teal,1],[.25,V.glacier,1],[.5,'#b48cff',1],[.75,V.rosehip,1],[1,V.saffron,1]],1,1)}</defs><g opacity="${op}"><g class="mbreathe" style="animation-duration:9s"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="url(#${id})" stroke-width="${w}"/></g></g>`;
/* where the stag stands in this scene */
const stagAt=n=>{const x=n.near?1080:1200,y=n.near?740:700,k=n.near?.62:.45;return [x,f(y-150*k),k]};

const ADD={
 animals_pen:()=>pool('animals_xp1',760,770,640,170,V.ember,.42)+pool('animals_xp2',1460,430,320,250,V.rosehip,.24)+pool('animals_xp3',200,760,300,160,V.plum,.4)+vig('animals_xv1',V.plum,.5),
 animals_loft:()=>`<g clip-path="url(#animals_lw)">${band('animals_xb1',330,470,V.rosehip,.32)}${band('animals_xb2',120,300,V.ultra,.3)}</g>`+pool('animals_xp4',300,820,640,220,V.ember,.3)+pool('animals_xp5',1420,700,320,180,V.saffron,.14)+vig('animals_xv2',V.plum,.45),
 animals_kid:(s,n)=>`<defs>${lg('animals_xg1',[[0,V.glacier,.5],[1,V.glacier,0]])}</defs><path d="M1080 640H1420L1560 900H900Z" fill="url(#animals_xg1)" opacity=".28"/>`+pool('animals_xp6',600,780,420,140,V.ember,.3)+vig('animals_xv3',V.ultra,.35)+(n.born?pool('animals_xp7',850,770,260,120,V.saffron,.22):''),
 animals_pasture:(s,n)=>{const aut=n.season=='autumn';let o=pool('animals_xp8',1000,560,720,190,aut?V.rosehip:V.saffron,.34)+band('animals_xb3',0,320,aut?V.plum:V.ultra,.22)+`<defs>${lg('animals_xg2',[[0,aut?V.aspen:V.lichen,.7],[1,aut?V.ember:V.verd,.15]])}</defs><rect y="580" width="${W}" height="320" fill="url(#animals_xg2)" opacity=".2"/>`;
  if(!aut){const r=rng(461);for(let i=0;i<PN(30);i++)o+=`<circle cx="${f(r()*W)}" cy="${f(640+r()*240)}" r="${f(2.5+r()*3.5)}" fill="${[V.rosehip,V.saffron,'#b48cff',V.glacier][i%4]}" opacity=".8"/>`}
  return o},
 animals_coop:()=>pool('animals_xp9',300,640,560,260,V.ember,.45)+pool('animals_xp10',1060,300,620,160,V.rosehip,.26)+pool('animals_xp20',1000,760,300,120,V.saffron,.2)+vig('animals_xv4',V.plum,.5),
 animals_coopyard:(s,n)=>band('animals_xb4',360,560,n.k=='animals_latch'?V.ultra:V.rosehip,.34)+band('animals_xb5',0,260,V.ultra,.26)+(n.k=='animals_latch'?'':pool('animals_xp11',330,700,260,90,V.ember,.4)),
 animals_trail:()=>band('animals_xb6',0,340,V.ultra,.3)+band('animals_xb7',420,580,V.rosehip,.16)+pool('animals_xp12',800,720,340,150,V.lichen,.12)+pool('animals_xp13',200,880,420,120,V.verd,.22)+pool('animals_xp14',1400,880,420,120,V.verd,.22),
 animals_ridge:(s,n)=>band('animals_xb8',360,540,n.dawn?V.saffron:V.rosehip,n.dawn?.38:.26)+band('animals_xb9',-60,280,n.dawn?V.glacier:V.ultra,.3)+`<defs>${lg('animals_xg3',[[0,V.plum,0],[1,V.plum,.6]])}</defs><rect y="600" width="${W}" height="300" fill="url(#animals_xg3)" opacity=".5"/>`+(n.dawn?pool('animals_xp15',1300,560,520,220,V.saffron,.4):''),
 animals_bx:(s,n)=>pool('animals_xp16',1250,400,520,320,V.glacier,n.cold?.16:.1),
 animals_hide:()=>band('animals_xb10',0,300,V.ultra,.28)+pool('animals_xp17',780,480,340,300,V.ember,.18)+pool('animals_xp18',330,700,300,140,V.rosehip,.12),
 animals_vgoat:(s,n)=>{const d=n.d||0;let o=A.lightLines(462,2,330,470,[V.saffron,V.lichen],.3,1.6);
  if(d>=1)o+=A.biolum(463,PN(14),200,1400,720,880,[V.lichen,V.verd,V.saffron],1.1);
  if(d>=2)o+=A.phyllo(800,400,200,90,[V.saffron,V.rosehip,V.lichen],.2);
  return o+iri('animals_xi1',800,400,760,d==2?300:220,.35,2)},
 animals_vegg:(s,n)=>{let o=A.phyllo(800,450,170,150,[V.saffron,V.ember,'#fff4d8'],.38);
  [[0,970,450],[180,630,450],[-35,940,350],[215,660,550],[35,940,550],[145,660,350]].forEach(([a,x,y],i)=>{o+=A.fractal(464+i,x,y,i<2?110:80,a,5,V.rosehip,2.2,.32,22)});
  return o+iri('animals_xi2',800,450,660,490,.4,3)},
 animals_vhen:(s,n)=>{const d=n.d||0;let o=band('animals_xb11',140,420,V.rosehip,.18)+iri('animals_xi3',800,520,120,160,.45,3);
  if(d>=1)o+=A.biolum(465,PN(12),100,1500,780,880,[V.saffron,V.ember,V.lichen],1);
  return o},
 animals_vstag:(s,n)=>{const d=n.d||0;const ant=A.fractal(466,780,470,95,-112,6,V.teal,2.4,.42,24);let o=ant+`<g transform="translate(1600 0) scale(-1 1)">${ant}</g>`;
  if(d>=1)o+=A.lightLines(468,3,260,860,[V.teal,V.lichen,V.glacier],.3,1.6);
  return o}
};

const MOV={
 animals_pen:(s,n)=>shaft('animals_xs1',760,70,760,640,240,900,V.saffron,.2)+motes(469,560,960,260,860,PN(14),'#ffd690')+A.shimmer(470,420,1200,830,890,PN(10),V.saffron)+(DLv()>=1?A.breathe(610,520,130,V.saffron,2,.22):''),
 animals_loft:(s,n)=>shaft('animals_xs2',830,520,830,800,560,900,V.glacier,.14)+`<g clip-path="url(#animals_lw)">${syncF(471,580,1080,380,540,8)}</g>`+cloudBand(472,880,3,'#a89cc0',.12)+(DLv()>=2?A.bloom(330,700,220,V.saffron,.3):''),
 animals_kid:(s,n)=>`<defs><clipPath id="animals_xkw"><rect x="1080" y="120" width="340" height="520"/></clipPath></defs><g clip-path="url(#animals_xkw)">${A.snow(473,PN(18),1090,1410)}</g>`+motes(474,360,700,160,520,PN(10),'#ffd690')+shaft('animals_xs3',1250,340,1230,640,640,900,V.glacier,.1)+(n.born?A.breathe(850,770,110,V.saffron,2,.24):''),
 animals_pasture:(s,n)=>{const aut=n.season=='autumn';let o=cloudBand(475,300,4,aut?'#f0c0a0':'#f6e0e8',.18)+`<g class="wind">${grass(476,800,900,PN(220),aut?'#3a2e16':'#26401e',26,70,2)}</g>`;
  o+=aut?A.leaves(477,PN(12),100,1500,380,[V.aspen,V.ember,V.rosehip]):fly(600,640,1,V.saffron,38)+fly(1100,620,.8,V.glacier,44)+fly(300,700,.9,V.rosehip,50)+motes(478,0,1600,560,860,PN(12),V.saffron);
  return o},
 animals_coop:(s,n)=>shaft('animals_xs4',300,60,300,520,240,900,V.saffron,.18)+motes(479,500,1500,200,640,PN(8),'#fff4e6')+A.shimmer(480,600,1500,860,890,PN(8),V.saffron)+(DLv()>=1?A.breathe(380,590,110,V.saffron,2,.22):'')+(DLv()>=2?A.bloom(380,590,200,V.saffron,.3):''),
 animals_coopyard:(s,n)=>cloudBand(481,330,4,'#e8b8c0',.16)+`<g class="wind">${grass(482,820,900,PN(240),'#141410',28,80,2.2)}</g>`+(n.k=='animals_latch'?syncF(483,700,1500,600,860,6,6.2):ffly(484,600,1500,600,860,PN(5))),
 animals_trail:(s,n)=>A.mist(640,.08,485,'#c8d8f0')+eyeLive(TRAILEYES,DLv()>=1?V.glacier:'#e8e4f0',8)+(DLv()>=1?A.lightLines(486,2,640,880,[V.lichen,V.teal],.3,1.6):'')+(n.bed?A.breathe(1060,780,120,V.teal,2,.2):''),
 animals_ridge:(s,n)=>{let o=`<g class="drift" style="animation-duration:140s">${stars(PN(40),487,420,.55)}</g>`+cloudBand(488,470,3,'#c8b8d8',.12);
  if(!n.dawn&&!n.down)o+=A.meteor(380,140,6,23);
  if(n.stag&&!n.down){const [x,y,k]=stagAt(n);o+=pool('animals_xp19',x,y,f(260*k/.45),f(220*k/.45),n.dawn?V.saffron:V.glacier,.3,'lbr');
   if(DLv()>=2)o+=A.breathe(x,y,f(170*k/.45),n.dawn?V.saffron:V.glacier,3,.3)}
  if(n.dawn)o+=A.shimmer(489,700,1600,700,880,PN(14),'#f4f8ff');
  if(n.k=='animals_release')o+=A.bloom(1200,600,260,V.glacier,.35);
  return o},
 animals_bx:(s,n)=>shaft('animals_xs5',1250,420,960,560,520,900,V.glacier,.07)+A.mist(760,.05,490,'#c8d8e8'),
 animals_hide:(s,n)=>`<g class="drift" style="animation-duration:160s">${stars(PN(30),491,300,.5)}</g>`+A.mist(700,.07,492,'#b8b0d0')+(DLv()>=1?A.breathe(780,480,150,V.rosehip,2,.2):''),
 animals_vgoat:(s,n)=>A.breathe(800,400,240,V.saffron,2,.2)+`<g class="mdr">${A.lightLines(493,1,380,420,[V.saffron],.25,1.2)}</g>`,
 animals_vegg:()=>A.breathe(800,450,200,V.saffron,3,.25),
 animals_vhen:()=>A.breathe(800,520,170,V.saffron,2,.25)+A.biolum(494,PN(8),200,1400,120,400,[V.saffron,V.rosehip],1),
 animals_vstag:()=>A.breathe(800,320,200,V.teal,3,.25)+A.biolum(495,PN(10),200,1400,200,860,[V.teal,V.glacier,V.lichen],1)
};
for(const k in ADD){const b=ART[k],x=ADD[k];ART[k]=(s,n)=>{EYES=[];let o;try{o=b(s,n)}finally{if(k=='animals_trail')TRAILEYES=EYES;EYES=null}return o+x(s,n)}}
for(const k in MOV){const b=LIVE[k],x=MOV[k];LIVE[k]=(s,n)=>(b?b(s,n):(LDEF))+x(s,n)}

/* dream levels per node: art metadata only. Calm for work, death and the storm; luminous for stillness and night;
   visionary only at the stag's release and in the small worlds (which the engine already lifts). */
const DREAMS={animals_one:1,animals_herdwatch:1,animals_burr:1,animals_vgoatback:2,
 animals_haysit:1,animals_hayback:2,animals_haylet:1,animals_year0:1,animals_yearend:1,
 animals_kidsit:1,animals_kids:2,animals_bump:1,animals_leap:1,animals_buckstay:1,
 animals_candle:1,animals_broodask:1,animals_hatch:2,animals_roost:1,animals_vhenback:2,animals_coopwatch:1,
 animals_dusk:1,animals_coysit:1,
 animals_trail0:1,animals_track:1,animals_bed:2,animals_hunt0:0,animals_hunt1:0,animals_hunt2:0,
 animals_ridge:1,animals_ask:1,animals_walk:0,animals_draw:0,animals_drawwait:0,animals_take:0,animals_grat:0,
 animals_stay:2,animals_soft:2,animals_release:3,animals_vstagback:2,animals_dawn:2,
 animals_hidefeel:1,animals_soft2:1,animals_hideend:1};
for(const k in DREAMS)if(nodes[k])nodes[k].dream=DREAMS[k];

HS.register({id:'animals',
  nodes,art:ART,live:LIVE,hotspots,beds,oneshots,
  dream:{animals_bx:0,animals_pen:0,animals_coop:0},
  micro:['animals_vgoat','animals_vegg','animals_vhen','animals_vstag'],
  quiet:['animals_vgoat0','animals_vgoat1','animals_vgoat2','animals_megg','animals_vhen0','animals_vhen1','animals_vhen2','animals_vstag0','animals_vstag1','animals_vstag2'],
  skilled:['animals_burr','animals_kidwatch','animals_kidsit','animals_bump','animals_broodask','animals_latch','animals_gives','animals_scrape'],
  places:[['The hen house','animals_coop']],
  outdoor:['animals_pasture','animals_coopyard','animals_trail','animals_ridge','animals_hide'],
  soft:['animals_pasture','animals_trail','animals_ridge'],
  hooks:{yard,yardText,nightfall,choices}
});
})();
