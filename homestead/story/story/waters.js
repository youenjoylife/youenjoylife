/* Homestead story file: waters (the pond, creek, ditch, spring, rain, the woods and ridge, weather, night).
 Node ids start with waters_. Art, hotspot, bed and one-shot keys also start with waters_ unless they add to an
 existing scene. Everything lives inside this block so nothing leaks into other files. See story/PLUGIN.md.

 Ways in (all through the registry, ch1.js is untouched):
  - places: "The woods and the ridge" on the yard list
  - hooks.yard: the storm (early), the spring, the night meadow (late), one per visit, gone once used
  - hooks.choices on ch1 water nodes: creekup, creekfelt, gateleave, gateup, ditchread, drinksmell, stagpond, pondsky
 Small worlds (micro): waters_mdrop, waters_mcloud, waters_msnow (become the water cycle), waters_mroot (under the
 woods), waters_mbody (read the land as one body). Every walk ends with HS.back(). */
(()=>{
const {way,both,back}=HS,A=HS.art,f=A.f;
const been=(s,k)=>(s.been||[]).includes(k);
const P=s=>A.PAL[A.pk(s)];
const ZO=(x,y)=>s=>{s.zo=[x,y]};

/* ================= small painting helpers ================= */
let WEYES=null; /* while the woods are painted: where the near trunks' eyes are, so the moving layer can let them breathe */
/* an aspen trunk: pale, tapering, with dark eyes where old branches fell */
function trunk(x,w,yb,top,seed,col,eye,op=1,eyes=6){const r=A.rng(seed),m=(yb+top)/2;
  let o=`<g opacity="${op}"><path d="M${f(x-w/2)} ${yb}C${f(x-w*.42)} ${f(m)} ${f(x-w*.36)} ${f(top+60)} ${f(x-w*.32)} ${top}H${f(x+w*.32)}C${f(x+w*.36)} ${f(top+60)} ${f(x+w*.42)} ${f(m)} ${f(x+w/2)} ${yb}Z" fill="${col}"/>`+
   `<path d="M${f(x+w*.2)} ${yb}C${f(x+w*.22)} ${f(m)} ${f(x+w*.18)} ${f(top+40)} ${f(x+w*.15)} ${top}" stroke="#000" stroke-opacity=".2" stroke-width="${f(w*.3)}" fill="none"/>`;
  for(let i=0;i<eyes;i++){const ey=top+80+r()*(yb-top-160),ex=x+(r()-.5)*w*.3,ew=w*(.14+r()*.14);if(WEYES&&op>=1)WEYES.push([ex,ey,ew]);o+=`<path d="M${f(ex-ew)} ${f(ey)}q${f(ew)} ${f(-ew*.6)} ${f(ew*2)} 0q${f(-ew)} ${f(ew*.6)} ${f(-ew*2)} 0Z" fill="${eye}"/>`}
  return o+'</g>'}
function aspens(seed,x0,x1,yb,n,sz,col,eye,op){const r=A.rng(seed);let o='';for(let i=0;i<n;i++)o+=trunk(x0+r()*(x1-x0),(14+r()*12)*sz,yb+r()*30*sz,-20,seed*7+i,col,eye,op,4);return o}
/* leaves: a soft crown of small ellipses */
function crown(seed,x,y,rx,ry,n,cols,op=.8){const r=A.rng(seed);let o=`<g opacity="${op}">`;for(let i=0;i<n;i++){const a=r()*6.28,d=Math.sqrt(r());o+=`<ellipse cx="${f(x+Math.cos(a)*rx*d)}" cy="${f(y+Math.sin(a)*ry*d)}" rx="${f(10+r()*16)}" ry="${f(7+r()*10)}" fill="${cols[i%cols.length]}"/>`}return o+'</g>'}
function fern(x,y,s,col,seed){const r=A.rng(seed);let d='';for(let i=0;i<5;i++){const a=(-150+i*30+(r()-.5)*14)*Math.PI/180,L=(70+r()*40)*s,ex=x+Math.cos(a)*L,ey=y+Math.sin(a)*L;
  d+=`M${f(x)} ${f(y)}Q${f(x+Math.cos(a)*L*.5)} ${f(y+Math.sin(a)*L*.5-14*s)} ${f(ex)} ${f(ey)}`;
  for(let k=1;k<7;k++){const t=k/7,px=x+(ex-x)*t,py=y+(ey-y)*t-Math.sin(t*3.14)*8*s,l=(1-t)*14*s+4*s;d+=`M${f(px)} ${f(py)}l${f(-Math.sin(a)*l)} ${f(Math.cos(a)*l*.5)}M${f(px)} ${f(py)}l${f(Math.sin(a)*l)} ${f(-Math.cos(a)*l*.5)}`}}
  return `<path d="${d}" stroke="${col}" stroke-width="${f(1.6*s)}" fill="none" stroke-linecap="round"/>`}
function willow(x,y,s,col,seed){const r=A.rng(seed);let o=`<path d="M${f(x-8*s)} ${y}q${f(4*s)} ${f(-60*s)} ${f(-6*s)} ${f(-120*s)}h${f(18*s)}q${f(-4*s)} ${f(60*s)} ${f(6*s)} ${f(120*s)}Z" fill="${col}"/><g class="sway" style="animation-duration:${f(7+r()*3)}s">`;
  for(let i=0;i<30;i++){const sx=x+(r()-.5)*150*s,sy=y-110*s-r()*70*s,L=(60+r()*90)*s;o+=`<path d="M${f(sx)} ${f(sy)}q${f((r()-.5)*30*s)} ${f(L*.5)} ${f((r()-.3)*20*s)} ${f(L)}" stroke="${col}" stroke-width="${f(2*s)}" fill="none" opacity="${f(.6+r()*.4)}"/>`}
  return o+'</g>'}
function sedge(seed,x0,x1,y,n,col,h=60){const r=A.rng(seed);let d='';for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),hh=h*(.5+r()),l=(r()-.5)*hh*.8;d+=`M${f(x)} ${f(y+r()*20)}q${f(l*.1)} ${f(-hh*.7)} ${f(l)} ${f(-hh)}`}return `<path d="${d}" stroke="${col}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`}
/* an old fruit tree, black-barked, with dark berry clusters */
function oldTree(x,y,s,seed,p,fruit){const r=A.rng(seed);let o=`<path d="M${f(x-24*s)} ${y}C${f(x-30*s)} ${f(y-80*s)} ${f(x+20*s)} ${f(y-120*s)} ${f(x-10*s)} ${f(y-200*s)}L${f(x+12*s)} ${f(y-204*s)}C${f(x+40*s)} ${f(y-130*s)} ${f(x+2*s)} ${f(y-80*s)} ${f(x+26*s)} ${y}Z" fill="#1a1416"/>`+
  `<path d="M${f(x-6*s)} ${f(y-160*s)}q${f(-50*s)} ${f(-30*s)} ${f(-90*s)} ${f(-20*s)}M${f(x+4*s)} ${f(y-150*s)}q${f(50*s)} ${f(-36*s)} ${f(96*s)} ${f(-30*s)}" stroke="#1a1416" stroke-width="${f(9*s)}" fill="none" stroke-linecap="round"/>`;
  o+=crown(seed+1,x,y-230*s,150*s,70*s,46,[A.mix(p.grass,'#000000',.2),A.mix(p.grass,'#3a4a2a',.5),A.mix(p.grass,'#000000',.45)],.95);
  if(fruit)for(let i=0;i<14;i++){const cx=x+(r()-.5)*240*s,cy=y-200*s-r()*90*s;for(let k=0;k<6;k++)o+=`<circle cx="${f(cx+(r()-.5)*14*s)}" cy="${f(cy+k*5*s)}" r="${f(4*s)}" fill="#2a0c18"/><circle cx="${f(cx+(r()-.5)*14*s-1)}" cy="${f(cy+k*5*s-1.5)}" r="${f(1.2*s)}" fill="${p.lite}" opacity=".6"/>`}
  return o}
const bird=(x,y,s,col)=>`<path d="M${f(x-14*s)} ${y}q${f(7*s)} ${f(-7*s)} ${f(14*s)} 0q${f(7*s)} ${f(-7*s)} ${f(14*s)} 0" stroke="${col}" stroke-width="${f(2.4*s)}" fill="none" stroke-linecap="round"/>`;
const perched=(x,y,s,col)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="9" ry="6" fill="${col}"/><circle cx="8" cy="-5" r="4" fill="${col}"/><path d="M11 -6l5 1l-5 2M-8 -1l-10 4M2 -8l4 -5" stroke="${col}" stroke-width="2" fill="none"/><path d="M-16 4l-4 2" stroke="#e8c040" stroke-width="2.4"/></g>`;
/* rain or hail streaks */
function streaks(seed,x0,x1,y0,y1,n,col,op=.35,len=40,cls='tw'){const r=A.rng(seed);let o=`<g opacity="${op}">`;for(let i=0;i<n;i++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0);o+=`<path d="M${f(x)} ${f(y)}l${f(-len*.25)} ${f(len)}" stroke="${col}" stroke-width="1.5" stroke-linecap="round" class="${cls}" style="animation-delay:-${f(r()*3)}s;animation-duration:${f(.8+r()*1.6)}s"/>`}return o+'</g>'}
/* a cumulus tower: piled soft balls lit from one side */
/* a cumulus tower: soft billows that melt at their edges, lit from above, darkening to a heavy base */
function tower(seed,x,y,w,h,dark,lit,rim){const r=A.rng(seed),id=`wtw${seed}`;let o='';
  for(let b=0;b<4;b++){const c=A.mix(dark,lit,b/3);o+=`<radialGradient id="${id}${b}" cx="46%" cy="38%" r="56%"><stop offset="0" stop-color="${A.mix(c,lit,.25)}"/><stop offset=".62" stop-color="${c}" stop-opacity=".92"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`}
  o+=`<ellipse cx="${x}" cy="${f(y+10)}" rx="${f(w*.62)}" ry="${f(h*.16)}" fill="${dark}" opacity=".55"/>`;
  const balls=[];for(let i=0;i<46;i++){const t=r(),cx=x+(r()-.5)*w*(1-t*.5),cy=y-t*h,R=(40+r()*60)*(1-t*.35),k=Math.min(1,t*1.1+r()*.2);balls.push([cy,`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R*1.25)}" fill="url(#${id}${Math.min(3,Math.round(k*3))})"/>`])}
  o+=balls.sort((a,b)=>b[0]-a[0]).map(q=>q[1]).join('');
  for(let i=0;i<14;i++){const t=.55+r()*.45,cx=x+(r()-.5)*w*.6,cy=y-t*h-10;if(i<8)o+=`<ellipse cx="${f(cx)}" cy="${f(cy+6)}" rx="${f(50+r()*30)}" ry="14" fill="${rim}" opacity="${f(.08+r()*.1)}"/>`;else r()}return o}
/* far peaks: uneven shoulders, snow lit on the sunward face and blue in the shade, haze at the foot */
const snowcaps=(seed,base,amp,col)=>{const r=A.rng(seed),r2=A.rng(seed+311);let d=`M0 ${base}`,caps='';let x=0,py=base;while(x<=A.W){const pk=base-amp*(.4+r()*.6),w=80+r()*140,px=x+w*(.4+r2()*.2),ey=base-amp*.2*r(),sl=pk+(py-pk)*(.35+r2()*.3),sr=pk+(ey-pk)*(.35+r2()*.3);
  d+=`L${f(x+w*.22)} ${f(sl)}L${f(px)} ${f(pk)}L${f(x+w*.74)} ${f(sr)}L${f(x+w)} ${f(ey)}`;
  const dp=amp*(.16+r2()*.12),jag=k=>f(pk+dp*(.7+r2()*.6)*k);
  caps+=`<path d="M${f(px)} ${f(pk)}L${f(px-(px-x-w*.22)*dp/(sl-pk+1))} ${f(pk+dp)}L${f(px-w*.05)} ${jag(.8)}L${f(px)} ${jag(1.1)}Z" fill="#ece6f2" opacity=".6"/><path d="M${f(px)} ${f(pk)}L${f(px)} ${jag(1.1)}L${f(px+w*.07)} ${jag(.75)}L${f(px+(x+w*.74-px)*dp/(sr-pk+1))} ${f(pk+dp)}Z" fill="#8a90b8" opacity=".35"/>`;
  x+=w;py=ey}
  const id=`wsc${seed}`;return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(base-amp)}" x2="0" y2="${f(base+60)}"><stop offset="0" stop-color="${col}"/><stop offset=".6" stop-color="${col}"/><stop offset="1" stop-color="${A.mix(col,A.CUR.sky[2],.3)}"/></linearGradient><path d="${d}V${A.H}H0Z" fill="url(#${id})"/>`+caps};

/* ================= the scenes ================= */
const ART={
 /* the aspen woods above the creek */
 waters_woods:(s,n)=>{const p=P(s),eye='#2a2230',bark=A.mix('#ddd6c8',p.sky[1],.18),far=A.mix(bark,p.far,.55);
  let o=A.defs(p,`<linearGradient id="waters_shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.lite}" stop-opacity=".38"/><stop offset="1" stop-color="${p.lite}" stop-opacity="0"/></linearGradient>`)+A.skyL(p,820,420)+A.stars(s.visits>=2?90:20,301,330)+A.ridge(302,400,90,p.far)+A.mist(430,.14,303)+A.spruces(304,0,1600,520,40,A.mix(p.mid,'#000000',.2),1);
  o+=aspens(305,0,1600,600,30,.5,far,A.mix(eye,p.far,.4),.7)+A.land(p,600);
  o+=`<path d="M660 0H760L1000 720H820Z" fill="url(#waters_shaft)"/><path d="M930 0H990L1180 700H1080Z" fill="url(#waters_shaft)" opacity=".7"/>`;
  o+=aspens(306,420,1180,700,9,.85,A.mix(bark,p.far,.3),eye,.9);
  o+=`<path d="M600 900C700 800 880 760 850 680S790 600 826 560L846 560C820 600 902 676 880 696S800 820 1000 900Z" fill="${A.mix(p.ground,p.lite,.16)}" opacity=".85"/>`+A.grass(307,600,900,600,A.mix(p.grass,'#6a7a50',.2),8,30,1.3);
  o+=`<path d="M1010 806q120 -30 262 -6l6 26q-142 -16 -268 8Z" fill="#2a2018"/><path d="M1016 802q120 -26 254 -6" stroke="${p.lite}" stroke-width="2" fill="none" opacity=".35"/>`;
  o+=`<rect x="1146" y="770" width="9" height="32" rx="3" fill="#d8ccb2"/><ellipse cx="1150" cy="770" rx="32" ry="13" fill="#ece0c8"/><path d="M1122 772q28 8 56 0" stroke="#9a8a70" stroke-width="1.5" fill="none"/><path d="M1142 782h18" stroke="#c8bca4" stroke-width="3"/>`;
  o+=trunk(230,62,920,-20,311,bark,eye,1,7)+`<path d="M214 392q16 -10 32 0q-16 10 -32 0Z" fill="${eye}"/>`+trunk(380,40,940,-20,312,A.mix(bark,'#000000',.08),eye,1,5);
  o+=trunk(1320,66,930,-20,313,bark,eye,1,6)+`<path d="M1306 470v110" stroke="#f4ecd8" stroke-width="22" opacity=".55" stroke-linecap="round"/><path d="M1300 486v80M1312 480v90" stroke="#8a6a50" stroke-width="2" opacity=".5"/>`+trunk(1490,44,950,-20,314,A.mix(bark,'#000000',.1),eye,1,5);
  o+=fern(120,880,1.4,A.mix(p.grass,'#5a6a3a',.4),315)+fern(560,870,1.1,A.mix(p.grass,'#5a6a3a',.3),316)+fern(1420,890,1.5,A.mix(p.grass,'#4a5a30',.4),317);
  if(n.k=='waters_wants'){const r=A.rng(318);for(let i=0;i<40;i++){const t=i/40;o+=`<ellipse cx="${f(640+t*420)}" cy="${f(860-t*60+Math.sin(t*12)*8)}" rx="4" ry="2.4" fill="#120c0a"/>`}r()}
  return o+A.grass(319,820,900,240,'#0d100c',30,70,2)},

 /* the clearing: a slope of food, medicine, nothing, or the end of you */
 waters_forage:(s,n)=>{const p=P(s),sage=A.mix(p.grass,'#6a7a58',.3);
  let o=A.defs(p)+A.skyL(p,760,480)+A.stars(s.visits>=2?80:14,321,320)+A.ridge(322,420,110,p.far)+A.mist(440,.14,323)+aspens(324,0,1600,520,40,.45,A.mix('#d8d2c6',p.far,.6),A.mix('#2a2230',p.far,.5),.6);
  o+=`<path d="M0 520Q500 470 1000 520T1600 560V900H0Z" fill="${sage}"/>`+A.grass(325,520,900,900,A.mix(sage,'#a8a070',.25),6,26,1.2);
  o+=`<ellipse cx="1350" cy="812" rx="200" ry="34" fill="url(#wat)" opacity=".85"/>`+A.shimmer(326,1180,1520,790,836,12,p.lite);
  o+=`<g transform="translate(760 590)">${crown(327,0,0,130,60,50,[A.mix(p.grass,'#000000',.3),A.mix(p.grass,'#2a3a22',.5),A.mix(p.grass,'#000000',.5)],.95)}${[...Array(22)].map((_,i)=>{const r=A.rng(330+i);return `<circle cx="${f((r()-.5)*220)}" cy="${f((r()-.5)*80)}" r="4.5" fill="#3a2a58"/>`}).join('')}</g>`;
  const rosette=(x,y,k)=>{let d='';for(let i=0;i<9;i++){const a=(i/9)*6.28,L=60*k,ex=x+Math.cos(a)*L,ey=y+Math.sin(a)*L*.3;d+=`M${x} ${y}L${f(ex)} ${f(ey)}`;for(let j=1;j<4;j++){const t=j/4;d+=`M${f(x+(ex-x)*t)} ${f(y+(ey-y)*t)}l${f(Math.cos(a+1)*8*k)} ${f(Math.sin(a+1)*4*k)}`}}return `<path d="${d}" stroke="${A.mix(p.grass,'#6a8a40',.5)}" stroke-width="${f(5*k)}" stroke-linecap="round" fill="none"/>`};
  o+=rosette(360,800,1.2)+`<path d="M372 796q6 -30 10 -56" stroke="#5a7a3a" stroke-width="3" fill="none"/>`+[...Array(16)].map((_,i)=>{const a=i/16*6.28;return `<path d="M382 740l${f(Math.cos(a)*16)} ${f(Math.sin(a)*16)}" stroke="#f0c040" stroke-width="4" stroke-linecap="round"/>`}).join('')+`<circle cx="382" cy="740" r="7" fill="#e8a830"/>`;
  o+=rosette(520,826,.8)+`<path d="M530 822q-4 -60 10 -124" stroke="#6a8a4a" stroke-width="3" fill="none"/><circle cx="540" cy="696" r="28" fill="#f4efe6" opacity=".22"/>`+[...Array(30)].map((_,i)=>{const a=i/30*6.28;return `<path d="M540 696l${f(Math.cos(a)*26)} ${f(Math.sin(a)*26)}" stroke="#f4efe6" stroke-width="1" opacity=".7"/><circle cx="${f(540+Math.cos(a)*27)}" cy="${f(696+Math.sin(a)*27)}" r="1.6" fill="#fff"/>`}).join('');
  o+=`<path d="M1080 820q-6 -60 0 -130" stroke="#5a6a42" stroke-width="3" fill="none"/>`+fern(1080,820,.8,'#6a7a4a',331)+[...Array(40)].map((_,i)=>{const r=A.rng(340+i);return `<circle cx="${f(1080+(r()-.5)*70)}" cy="${f(688+(r()-.5)*14)}" r="3.6" fill="#ece6d8"/>`}).join('');
  o+=`<rect x="1010" y="740" width="8" height="80" fill="#4a3826"/><rect x="996" y="728" width="36" height="22" fill="#d8ccb0" opacity=".8"/>`;
  o+=`<path d="M1380 800q-4 -90 6 -170" stroke="#4a5a38" stroke-width="5" fill="none"/>${[1384,1386].map((x,i)=>`<circle cx="${x}" cy="${740-i*40}" r="2" fill="#6a2a4a"/>`).join('')}`+[...Array(9)].map((_,i)=>{const a=-2.6+i*.28;return `<path d="M1386 630l${f(Math.cos(a)*58)} ${f(Math.sin(a)*30+22)}" stroke="#4a5a38" stroke-width="2"/>`+[...Array(5)].map((_,k)=>`<circle cx="${f(1386+Math.cos(a)*58+(k-2)*5)}" cy="${f(630+Math.sin(a)*30+22-k%2*3)}" r="3" fill="#f2eee4"/>`).join('')}).join('')+fern(1386,800,1,'#4a5a38',332);
  return o+A.grass(333,820,900,260,'#0d100c',30,70,2)},

 /* the bend: old chokecherry and plum over the old creek bed */
 waters_bend:(s,n)=>{const p=P(s),birds=n.k=='waters_leave';
  let o=A.defs(p)+A.skyL(p,840,520)+A.stars(s.visits>=2?100:20,341,360)+A.ridge(342,440,110,p.far)+A.mist(460,.14,343)+A.ridge(344,520,40,p.mid)+A.trees(345,1100,1600,560,5,A.mix(p.mid,'#000000',.3),.8)+A.land(p,560)+A.grass(346,560,900,700,p.grass,6,30,1.2);
  o+=`<path d="M0 700C300 660 500 760 800 740S1300 680 1600 720V780C1300 740 1100 800 800 800S300 720 0 760Z" fill="url(#wat)"/>`+A.shimmer(347,0,1600,700,800,30,p.lite);
  o+=[160,340,520,700].map((x,i)=>`<path d="M${x} ${640+i*4}l${i%2?6:-8} -120" stroke="#2a2018" stroke-width="10" stroke-linecap="round"/>`).join('')+`<path d="M160 560Q430 540 700 520" stroke="#6a6258" stroke-width="1.5" fill="none" opacity=".6"/><path d="M160 590Q430 580 700 560" stroke="#6a6258" stroke-width="1.5" fill="none" opacity=".5"/>`;
  o+=oldTree(560,720,1.25,348,p,!s.waters_bare)+oldTree(980,700,1.05,349,p,!s.waters_bare)+oldTree(1300,730,.8,350,p,!s.waters_bare);
  o+=`<ellipse cx="1190" cy="806" rx="70" ry="20" fill="#3a3640"/><path d="M1124 800q66 -22 132 0" stroke="${p.lite}" stroke-width="2" fill="none" opacity=".5"/>`;
  if(s.waters_gave)o+=[...Array(14)].map((_,i)=>`<circle cx="${1170+(i%5)*9}" cy="${796-Math.floor(i/5)*7}" r="4.6" fill="#2a0c18"/>`).join('');
  if(birds){const r=A.rng(351);for(let i=0;i<12;i++)o+=perched(f(420+r()*620),f(470+r()*120),1+r()*.4,A.mix('#8a7058',p.sky[1],.25))}
  return o+A.cattails(352,0,300,900,8,'#0d0e0c','#221a12',1.2)+A.grass(353,830,900,240,'#0d100c',30,70,2)},

 /* the ridge: the whole valley below, and the sky deciding something */
 waters_ridge:(s,n)=>{const se=n.season||0,p=se==4?A.PAL.late:P(s);const sky=se==1?A.mix(p.sky[2],'#a8c8a0',.25):p.sky[2];
  let o=A.defs({...p,sky:[p.sky[0],p.sky[1],sky]})+A.skyL(p,860,520)+A.stars(s.visits>=3?150:30,361,380)+snowcaps(362,420,se==2||se==3?110:170,p.far)+A.mist(440,.16,363);
  const storm=!se&&!s.waters_storm||se==2;
  if(storm)o+=tower(364,1320,430,420,330,A.mix(p.mid,'#000000',.2),A.mix(p.sky[2],'#f6e2c8',.55),p.sun);
  else o+=`<ellipse cx="1260" cy="300" rx="180" ry="30" fill="${A.mix(p.sky[1],'#ffffff',.2)}" opacity=".35" filter="url(#soft)"/>`;
  o+=`<path d="M0 540Q400 500 800 540T1600 530V900H0Z" fill="${p.mid}"/><path d="M0 600Q500 580 900 610T1600 600V900H0Z" fill="${A.mix(p.hill,p.grass,.4)}"/>`;
  o+=A.spruces(365,40,420,600,30,A.mix(p.hill,'#000000',.3),.5)+A.spruces(366,1100,1520,610,26,A.mix(p.hill,'#000000',.3),.5);
  const wc=se==4?'#dfe8f6':p.lite;
  o+=`<path d="M180 540C260 580 360 600 470 640S620 700 700 740C760 770 860 790 1000 800S1300 840 1600 860" stroke="${wc}" stroke-width="${se==1?7:4}" fill="none" opacity=".75"/><path d="M520 662C600 690 700 712 770 752S880 772 900 770" stroke="${wc}" stroke-width="2" fill="none" opacity=".85" class="shim" style="animation-duration:6s"/>`;
  o+=`<ellipse cx="910" cy="772" rx="62" ry="12" fill="url(#wat)"/><ellipse cx="910" cy="770" rx="44" ry="5" fill="${wc}" opacity=".5"/>`+A.house(700,722,.16,s.lamp||s.stove||se==4,s.stove||se==4)+A.barn(1010,716,.13,false)+`<path d="M740 770h60" stroke="${A.mix(p.grass,'#6a7a40',.4)}" stroke-width="6" opacity=".6"/>`;
  if(se==3)o+=`<g opacity=".55">${[[200,590,140],[300,610,90],[1240,600,160],[1400,610,100]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.22}" fill="#e0a03a"/>`).join('')}</g>`;
  if(se==4)o+=`<path d="M0 540Q400 500 800 540T1600 530V900H0Z" fill="#e4eaf4" opacity=".42"/>`;
  if(se==1)o+=`<path d="M0 600Q500 580 900 610T1600 600V900H0Z" fill="#7aa05a" opacity=".18"/>`;
  o+=bird(1100,250,2.2,'#15121d');
  o+=`<path d="M0 900V720Q160 670 360 700T720 820L760 900Z" fill="${p.hill}"/><path d="M1600 900V760Q1460 720 1300 780L1240 900Z" fill="${p.hill}"/>`;
  o+=`<ellipse cx="300" cy="736" rx="86" ry="22" fill="#2c2a34"/><path d="M220 730q80 -24 160 0" stroke="${p.lite}" stroke-width="2.5" fill="none" opacity=".55"/><rect x="452" y="600" width="12" height="130" fill="#2a2018"/><rect x="402" y="616" width="112" height="50" rx="3" fill="#4a3826"/><path d="M412 632h92M412 648h70" stroke="#d8c8a0" stroke-width="2" opacity=".45"/><path d="M412 632h40" stroke="#1a1410" stroke-width="2.5" opacity=".7"/>`;
  if(se==4)o+=streaks(367,0,1600,0,900,90,'#f4f6ff',.5,6,'tw');
  return o+A.grass(368,700,900,160,'#0d100c',24,70,2)},

 /* the storm building over the high country */
 waters_storm:(s,n)=>{const p=A.PAL.late,c=!!s.waters_cloth;
  let o=A.defs({...p,sky:['#1a1626','#3a2e4a','#c89058']})+A.skyL(p,500,520)+A.ridge(371,430,160,p.far);
  o+=tower(372,1100,460,760,420,'#221c2e','#f0d0a8','#f6b062')+`<path d="M760 140Q1100 70 1500 130Q1200 120 760 160Z" fill="#c8a888" opacity=".55"/><path d="M700 470Q1100 440 1560 470V500H700Z" fill="#1c1626"/>`;
  o+=streaks(373,820,1500,480,800,120,'#d8d4e8',.35,46,'tw')+A.mist(500,.12,374,'#b8b0c8');
  o+=`<path d="M0 560Q400 520 800 560T1600 560V900H0Z" fill="${p.mid}"/>`+A.land(p,640)+A.grass(375,640,900,600,p.grass,8,30,1.3);
  const beds=[[180,760],[420,770],[660,760]];
  o+=beds.map(([x,y])=>`<rect x="${x-90}" y="${y-8}" width="180" height="36" rx="6" fill="#2a2018"/><path d="M${x-80} ${y}q10 -26 30 -24q20 2 30 -20q14 22 34 18q20 -4 30 26" stroke="${A.mix(p.grass,'#6a8a40',.4)}" stroke-width="5" fill="none"/>`).join('');
  o+=beds.map(([x,y])=>[-70,0,70].map(d=>`<path d="M${x+d-30} ${y+4}Q${x+d} ${y-70} ${x+d+30} ${y+4}" stroke="#8a8e96" stroke-width="3" fill="none"/>`).join('')).join('');
  if(c)o+=beds.map(([x,y])=>`<path d="M${x-100} ${y+6}Q${x-100} ${y-72} ${x} ${y-72}Q${x+100} ${y-72} ${x+100} ${y+6}Z" fill="#ece8e0" opacity=".78"/><path d="M${x-96} ${y-30}Q${x} ${y-80} ${x+96} ${y-30}" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/>`).join('');
  else o+=`<g transform="translate(860 770) rotate(-8)"><rect x="-60" y="-14" width="120" height="28" rx="14" fill="#e4e0d6"/><ellipse cx="60" cy="0" rx="8" ry="14" fill="#c8c2b6"/></g>`;
  if(n.k=='waters_swatch'||n.k=='waters_shail')o+=streaks(376,0,1600,0,900,140,'#f4f6ff',.55,14,'tw');
  return o+A.grass(377,820,900,280,'#0c0e0b',30,80,2.2)},

 /* after the rain: every thread of water showing where it goes */
 waters_rain:(s,n)=>{const p=P(s),raining=n.k=='waters_rain0';
  let o=A.defs(p)+A.skyL(p,1100,560)+(raining?'':A.stars(s.visits>=2?80:10,381,300))+A.ridge(382,430,120,p.far)+tower(383,500,300,700,180,A.mix(p.sky[0],'#000000',.2),A.mix(p.sky[1],p.sun,.4),p.sun)+A.mist(470,.18,384)+A.ridge(385,520,50,p.mid)+A.land(p,560)+A.grass(386,560,900,800,A.mix(p.grass,'#4a6a40',.25),6,30,1.2);
  const wet=A.mix(p.sky[2],'#ffffff',.25);
  o+=`<g fill="none" stroke="${wet}" stroke-linecap="round" opacity=".75"><path d="M120 600C220 660 300 700 520 760S760 820 820 840" stroke-width="3"/><path d="M420 590C500 650 620 690 700 760S800 820 820 840" stroke-width="2.5"/><path d="M820 600C840 680 800 760 820 840" stroke-width="2.5"/><path d="M1300 600C1200 680 1040 760 940 820S860 840 820 846" stroke-width="3"/></g>`+A.shimmer(387,100,1320,600,840,26,wet);
  o+=`<ellipse cx="820" cy="852" rx="160" ry="24" fill="url(#wat)"/><ellipse cx="300" cy="820" rx="80" ry="12" fill="url(#wat)" opacity=".9"/><ellipse cx="1160" cy="800" rx="70" ry="10" fill="url(#wat)" opacity=".9"/>`;
  o+=willow(1400,760,1.3,A.mix(p.grass,'#000000',.3),388)+`<ellipse cx="1400" cy="784" rx="140" ry="18" fill="url(#wat)" opacity=".85"/>`;
  o+=`<g transform="translate(420 700) rotate(-20)"><path d="M0 0Q60 -40 130 0Q60 30 0 0Z" fill="${A.mix(p.grass,'#6a9a4a',.5)}"/><path d="M0 0Q60 -6 130 0" stroke="#2a3a22" stroke-width="2" fill="none"/><circle cx="80" cy="-10" r="9" fill="${wet}" opacity=".85"/><circle cx="77" cy="-13" r="3" fill="#fff"/></g>`;
  o+=`<path d="M600 830q20 -14 40 0t40 0" stroke="#c8846a" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if(raining)o+=streaks(389,0,1600,0,900,180,'#e6e4f2',.4,40,'tw');
  return o+A.grass(390,840,900,220,'#0d100c',30,70,2)},

 /* the spring box behind the house */
 waters_spring:(s,n)=>{const p=P(s),open=n.k=='waters_slid';
  let o=A.defs(p)+A.skyL(p,640,420)+A.stars(s.visits>=2?100:20,391,260)+A.ridge(392,330,90,p.far)+A.mist(360,.14,393)+A.spruces(394,0,1600,440,36,A.mix(p.mid,'#000000',.25),1.1);
  o+=`<path d="M0 420Q700 380 1600 460V900H0Z" fill="${A.mix(p.hill,p.grass,.5)}"/>`+A.grass(395,420,620,500,A.mix(p.grass,'#5a7a48',.3),6,26,1.2);
  o+=`<path d="M1000 520C1040 500 1120 500 1180 520" stroke="${A.mix(p.sky[2],'#fff',.3)}" stroke-width="3" fill="none" opacity=".5"/>`;
  o+=[[260,640],[420,720],[1180,700],[1330,640],[180,820],[1460,820]].map(([x,y],i)=>fern(x,y,1.2+(i%3)*.2,A.mix(p.grass,'#4a6a38',.45),396+i)).join('');
  o+=[[560,700,90],[1120,640,70],[680,820,120]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.28}" fill="#3a5a34" opacity=".7"/>`).join('');
  const r=A.rng(399);let st='';for(let row=0;row<4;row++)for(let i=0;i<7;i++){const x=650+i*44+(row%2)*20,y=560+row*34;st+=`<rect x="${f(x+r()*4)}" y="${y}" width="${f(40+r()*6)}" height="30" rx="9" fill="${A.mix('#4a4450','#6a6270',r())}"/>`}
  o+=st+`<path d="M640 560h330" stroke="${p.lite}" stroke-width="2" opacity=".5"/>`;
  if(open)o+=`<rect x="670" y="548" width="290" height="40" fill="url(#wat)"/><g fill="none" stroke="#e8e4f0" opacity=".6">${[[740,568],[820,574],[900,566]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="18" ry="5"/><ellipse cx="${x}" cy="${y}" rx="8" ry="2"/>`).join('')}</g><g transform="translate(980 520) rotate(30)"><rect x="0" y="-20" width="300" height="30" rx="4" fill="#5a4430"/><path d="M0 -14h300M100 -20v30M200 -20v30" stroke="#2a1c12" stroke-width="3"/></g>`;
  else o+=`<rect x="640" y="530" width="340" height="34" rx="4" fill="#5a4430"/><path d="M640 540h340M752 530v34M866 530v34" stroke="#2a1c12" stroke-width="3"/><path d="M644 532h332" stroke="${p.lite}" stroke-width="2" opacity=".45"/>`;
  o+=`<path d="M968 680C1040 690 1100 740 1180 800S1300 880 1360 900" stroke="#2a2a30" stroke-width="12" fill="none"/><path d="M968 676C1040 686 1100 736 1180 796" stroke="${p.lite}" stroke-width="2" fill="none" opacity=".35"/>`;
  o+=`<ellipse cx="1010" cy="700" rx="34" ry="14" fill="#3a3640"/><path d="M980 694q30 -12 60 0" stroke="${p.lite}" stroke-width="2" fill="none" opacity=".5"/>`;
  return o+A.grass(400,820,900,260,'#0d100c',30,70,2)},

 /* the low meadow where the ditch goes all day */
 waters_low:(s,n)=>{const p=P(s);
  let o=A.defs(p)+A.skyL(p,900,560)+A.stars(s.visits>=2?140:30,401,420)+A.ridge(402,470,100,p.far)+A.mist(490,.15,403)+A.ridge(404,540,30,p.mid)+A.land(p,580)+A.grass(405,580,900,700,p.grass,6,26,1.2);
  o+=`<path d="M0 640C300 620 500 690 760 680S1200 620 1600 650V760C1300 720 1100 790 800 800S300 740 0 780Z" fill="url(#wat)"/>`+A.shimmer(406,0,1600,650,790,50,p.lite);
  o+=`<g opacity="${n.k=='waters_lfish'||n.k=='waters_lstay'?.75:.4}"><g class="mbob" style="animation-duration:14s"><path d="M840 724q60 -22 130 -4q30 8 50 -8l-4 22l4 22q-20 -16 -50 -8q-70 18 -130 -4Z" fill="#2a3a3a"/><circle cx="858" cy="722" r="3" fill="#8a9a9a"/></g></g>`;
  o+=willow(320,640,1.4,A.mix(p.grass,'#000000',.35),407)+willow(1380,650,1.2,A.mix(p.grass,'#000000',.35),408)+`<g transform="translate(330 600)"><path d="M0 -20v18" stroke="#6a5a48" stroke-width="2"/><rect x="-14" y="0" width="28" height="38" rx="6" fill="#c8d8e0" opacity=".35"/><rect x="-10" y="8" width="20" height="24" fill="#e8dcc0" opacity=".7"/><rect x="-15" y="-4" width="30" height="8" rx="2" fill="#6a6a6e"/></g>`;
  o+=`<path d="M60 830Q300 810 600 840L600 900H60Z" fill="${A.mix(p.ground,'#4a3a2a',.5)}"/>`+[[140,850],[200,842],[260,854],[320,846],[380,858]].map(([x,y],i)=>i%2?`<path d="M${x} ${y}l-8 -10M${x} ${y}l0 -12M${x} ${y}l8 -10M${x} ${y}l0 6" stroke="#15121d" stroke-width="2.4"/>`:`<path d="M${x-5} ${y}q-2 -8 2 -12q2 6 -2 12M${x+5} ${y}q2 -8 -2 -12q-2 6 2 12" stroke="#15121d" stroke-width="2.2" fill="#15121d"/>`).join('')+[[460,870],[520,862]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="14" fill="url(#wat)" opacity=".8"/>`).join('');
  o+=sedge(409,600,1200,820,160,A.mix(p.grass,'#000000',.2),70)+A.cattails(410,1200,1500,900,10,'#0d0e0c','#221a12',1.1);
  if(n.k=='waters_lup')o+=bird(1240,300,2.6,'#15121d')+`<circle cx="1180" cy="200" r="3" fill="#fff6e0"/>`;
  return o+A.grass(411,840,900,200,'#0d100c',30,70,2)},

 /* the deep pool and the ford */
 waters_pool:(s,n)=>{const p=A.PAL[A.pk(s)=='dusk'?'late':A.pk(s)];
  let o=A.defs(p)+A.skyL(p,800,440)+A.stars(180,411,380)+A.ridge(412,360,170,p.far)+A.mist(400,.16,413)+A.spruces(414,0,1600,520,50,'#14151d',1.1)+A.land(p,540)+A.grass(415,540,900,400,p.grass,8,30,1.3);
  o+=`<path d="M680 440C690 470 700 500 720 520H880C900 500 910 470 920 440Z" fill="#2a2834"/>`+[...Array(9)].map((_,i)=>`<path d="M${726+i*18} 520v${60+(i%3)*14}" stroke="#ecebf4" stroke-width="3" opacity=".7" class="shim" style="animation-duration:${f(1.2+i%4*.3)}s"/>`).join('');
  o+=`<path d="M380 900C420 760 560 600 720 560H880C1040 600 1180 760 1220 900Z" fill="url(#wat)"/><ellipse cx="800" cy="650" rx="250" ry="62" fill="#0a0c18" opacity=".7"/>`;
  o+=[[700,640],[880,660],[790,630]].map(([x,y],i)=>`<g class="mbob" style="animation-duration:${10+i*3}s" opacity=".55"><path d="M${x} ${y}q30 -9 64 -2q14 4 24 -4l-2 10l2 10q-10 -8 -24 -4q-34 8 -64 -10Z" fill="#3a4a48"/></g>`).join('');
  o+=[[600,790,50],[760,800,60],[980,796,46]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f(r*.3)}" fill="#c8b898" opacity=".42"/>`).join('');
  o+=[[300,790],[430,780],[560,772],[690,768],[820,768],[950,772],[1080,780],[1210,790]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="${i==4?54:40}" ry="${i==4?16:12}" fill="#3a3842"/><path d="M${x-30} ${y-4}q30 -10 60 0" stroke="${p.lite}" stroke-width="2" fill="none" opacity=".5"/>`).join('')+`<path d="M806 766l10 -4l8 6l10 -6" stroke="#d8d0c0" stroke-width="1.5" fill="none" opacity=".7"/>`;
  o+=`<ellipse cx="1060" cy="600" rx="44" ry="16" fill="#2a2834"/>`+perched(1060,580,1.3,'#4a4a52');
  return o+A.shimmer(416,420,1200,560,900,34,'#e8e2f0')+A.spruces(417,0,300,900,4,'#0a0b0f',3)+A.spruces(418,1320,1600,900,4,'#0a0b0f',3)},

 /* lying on your back in the night meadow */
 waters_night:(s,n)=>{const p=A.PAL.night;
  let o=A.defs(p)+A.skyL(p,800,880)+A.milky(421)+A.stars(380,422,900)+A.stars(120,423,900,.5);
  if(n.k=='waters_nstill'){o+=`<g class="mspin" style="transform-origin:1040px 230px;animation-duration:240s">`;for(let i=1;i<16;i++)o+=`<circle cx="1040" cy="230" r="${i*42}" fill="none" stroke="#e8e4f8" stroke-width="1.2" stroke-dasharray="${f(i*20)} ${f(i*60)}" opacity="${f(.4-i*.018)}"/>`;o+='</g>'}
  o+=`<circle cx="1040" cy="230" r="3.6" fill="#fffaf0"/><circle cx="1040" cy="230" r="26" fill="url(#cool)" opacity=".6"/>`;
  if(n.k=='waters_nmeteor')o+=`<defs><linearGradient id="waters_met" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fffaf0" stop-opacity=".95"/></linearGradient></defs><path d="M360 140L620 300" stroke="url(#waters_met)" stroke-width="3" stroke-linecap="round"/><circle cx="620" cy="300" r="4" fill="#fff"/>`;
  o+=`<path d="M0 900V800Q200 770 420 790T800 800V900Z" fill="#090b10"/>`+A.trees(424,1340,1600,900,2,'#07080c',1.4)+`<g transform="translate(1430 610)"><ellipse cx="0" cy="0" rx="11" ry="15" fill="#05060a"/><path d="M-7 -14l-3 -6M7 -14l3 -6" stroke="#05060a" stroke-width="3"/><circle cx="-4" cy="-6" r="1.5" fill="#c8b880"/><circle cx="4" cy="-6" r="1.5" fill="#c8b880"/></g>`;
  o+=A.grass(425,880,900,180,'#05070a',60,190,2.6)+A.grass(426,900,900,60,'#07090c',120,300,3.4);
  return o},

 /* ---- small worlds ---- */
 waters_mdrop:(s,n)=>{const d=n.d||0,warm=d==2;let o=A.mdefs(warm?['#4a5a5a','#20304a','#0a0e1a']:['#2c4a6a','#162a48','#070b18'],warm?'#ffe0a8':'#bfe4ff')+A.mbase([[800,120,620,.5],[400,520,300,.3],[1240,620,340,.25]]);
  o+=`<path d="M0 90Q800 60 1600 96" stroke="#e8f6ff" stroke-width="3" opacity=".5"/>`+`<g opacity=".55">${A.hyph(501,8,[0,20,1600,160],'#dff4ff',2,1,'#ffffff')}</g>`;
  /* ribbons of light bending down through the drop: soft, wavering, never solid bars */
  for(let i=0;i<6;i++){const x0=200+i*240,x1=120+i*250;o+=`<g opacity=".1"><path d="M${x0} 90C${x0+40} 330 ${x1-50} 600 ${x1} 900" stroke="${warm?'#fff0d0':'#dff2ff'}" stroke-width="${30+i%3*24}" fill="none" stroke-linecap="round" class="mpulse" style="animation-duration:${7+i}s;animation-delay:-${i*1.3}s"/></g><g opacity=".18"><path d="M${x0} 90C${x0+40} 330 ${x1-50} 600 ${x1} 900" stroke="#ffffff" stroke-width="3" fill="none" class="caus" style="animation-duration:${9+i}s;animation-delay:-${i*2}s"/></g>`}
  const r=A.rng(502);for(let i=0;i<5;i++){const x=260+r()*1100,y=300+r()*460,R=30+r()*30;o+=`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r()*180)})"><g class="mbob" style="animation-duration:${f(10+r()*8)}s"><ellipse rx="${f(R*1.8)}" ry="${f(R*.7)}" fill="url(#mcell)" stroke="#dff4ff" stroke-opacity=".7" stroke-width="2"/>${[...Array(7)].map((_,k)=>`<path d="M${f(-R*1.5+k*R*.5)} ${f(-R*.6)}v${f(R*1.2)}" stroke="#dff4ff" stroke-width="1" opacity=".45"/>`).join('')}</g></g>`}
  o+=A.rods(503,40,[0,120,1600,880],warm?'#f0d8a0':'#a8d8f0',14)+A.bubs(504,warm?26:18,[100,300,1500,1000],5,26,'#f0faff');
  if(warm)o+=A.ring(10,320,`<circle r="16" fill="url(#mcell)" stroke="#ffe0a8" stroke-opacity=".7" stroke-width="2"/>`)+A.ring(20,240,`<circle r="4" fill="#fff4dc" opacity=".7"/>`,'mspinr')+A.glowAt(800,450,280,.4);
  return o+A.motes(505,0,1600,100,880,22,'#e8f6ff')+A.mlens},
 waters_mcloud:(s,n)=>{let o=A.mdefs(['#7a6a96','#3a2c5a','#120c22'],'#ffe2b0')+A.mbase([[1250,170,420,.6],[700,500,520,.3],[300,300,260,.25]]);
  o+=`<g opacity=".5">${A.ridge(511,820,60,'#1c1630')}${A.ridge(512,860,40,'#120e22')}</g><path d="M300 870C500 850 700 880 900 860S1300 870 1500 850" stroke="#ffe2b0" stroke-width="2" fill="none" opacity=".5"/><ellipse cx="900" cy="862" rx="20" ry="4" fill="#ffe2b0" opacity=".6"/>`;
  o+=A.bubs(513,46,[0,300,1600,1100],3,14,'#fff6e8')+A.bubs(514,20,[200,200,1400,900],10,30,'#fff2d8','mbob');
  const r=A.rng(515);for(let i=0;i<5;i++)o+=`<ellipse cx="${f(200+r()*1200)}" cy="${f(160+r()*260)}" rx="${f(200+r()*200)}" ry="${f(50+r()*40)}" fill="#f4e8ff" opacity=".1" filter="url(#mbl)" class="mdr" style="animation-duration:${f(14+r()*8)}s"/>`;
  o+=A.ring(14,300,`<circle r="6" fill="#fff6e8" opacity=".6"/>`)+A.glowAt(800,450,200,.25);
  return o+A.motes(516,0,1600,100,880,30,'#fff6e8')+A.mlens},
 waters_msnow:(s,n)=>{const melt=!!n.melt;let o=A.mdefs(melt?['#3a3a50','#1a1a2c','#08080e']:['#4a5a7a','#1e2640','#0a0c18'],melt?'#bfe4ff':'#e8f0ff')+A.mbase([[800,420,560,.4],[300,200,240,.25],[1300,700,260,.25]]);
  let arm='<path d="M0 0V-150" stroke="#f4f8ff" stroke-width="7" stroke-linecap="round"/>';for(let k=1;k<5;k++)arm+=`<path d="M0 ${-k*30}l${16+k*4} ${-18-k*2}M0 ${-k*30}l${-16-k*4} ${-18-k*2}" stroke="#f4f8ff" stroke-width="4" stroke-linecap="round"/>`;
  let fl='';for(let i=0;i<6;i++)fl+=`<g transform="rotate(${i*60})">${arm}</g>`;
  if(!melt)o+=A.glowAt(800,420,260,.6)+`<g class="mspin" style="animation-duration:300s"><g transform="translate(800 420)">${fl}<circle r="16" fill="#fff" opacity=".8"/></g></g>`;
  if(!melt){const r=A.rng(521);for(let i=0;i<40;i++)o+=`<g class="mrise" style="animation-direction:reverse;${A.anim(r,20,14)}"><circle cx="${f(r()*1600)}" cy="${f(100+r()*800)}" r="${f(2+r()*5)}" fill="#f4f8ff" opacity=".8"/></g>`;o+=`<path d="M0 800Q800 760 1600 800V900H0Z" fill="#dfe6f4" opacity=".35"/><path d="M0 830Q800 800 1600 834" stroke="#fff" stroke-width="2" opacity=".4"/>`}
  else{const r=A.rng(522);for(let i=0;i<22;i++){const x=r()*1600,y=200+r()*600,R=50+r()*90;o+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R)}" ry="${f(R*.6)}" fill="${A.mix('#2a2632','#3c3644',r())}" opacity=".9"/>`}
   o+=A.hyph(523,14,[200,60,1400,860],'#bfe4ff',2.6,1,'#f0faff')+`<g transform="translate(800 820)">${[0,1,2].map(i=>`<ellipse cx="${(i-1)*90}" cy="0" rx="34" ry="9" fill="none" stroke="#e8f6ff" stroke-width="2" class="mpulse" style="animation-delay:-${i}s"/>`).join('')}</g>`+A.bubs(524,10,[600,700,1000,900],3,8,'#e8f6ff')}
  return o+A.mlens},
 waters_mroot:(s,n)=>{const d=n.d||0;let o=A.mdefs(['#2a2034','#141018','#060508'],'#ffd27a')+A.mbase([[800,450,560,.3],[400,300,260,.3],[1200,620,280,.3]]);
  const r=A.rng(531);for(let i=0;i<24;i++){const x=r()*1600,y=r()*900,R=24+r()*70;o+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R)}" ry="${f(R*.7)}" fill="${A.mix('#221a20','#30262a',r())}" opacity=".9"/>`}
  [[400,1.6],[1150,1.1],[820,.7]].forEach(([x,k],i)=>{const d0=`M${x} -20C${x-40} 200 ${x+60} 360 ${x-10} ${f(500+k*120)}`;o+=`<path d="${d0}" stroke="#c8b08a" stroke-width="${f(40*k)}" fill="none" opacity=".75" stroke-linecap="round"/><path d="${d0}" stroke="#f0dcb0" stroke-width="${f(8*k)}" fill="none" opacity=".35" transform="translate(-8 0)"/>`+A.glowAt(x-10,f(500+k*120),f(70*k),.5)});
  o+=A.hyph(532,d==2?22:14,[200,300,1400,860],'#ffd27a',2.2,1,'#fff2c0')+A.hyph(533,8,[300,500,1300,800],'#bfe8c8',1.6,1,'#e8fff0');
  o+=A.rods(534,24,[300,420,1300,800],'#fff0b0',10,{chain:1});
  if(d>=1)o+=`<g transform="translate(1180 640)">${A.glowAt(0,0,120,.6)}<path d="M0 -60C-6 -20 8 20 0 60" stroke="#d8c8a0" stroke-width="10" fill="none" stroke-linecap="round"/></g>`;
  if(d==2)o+=A.ring(16,340,`<circle r="5" fill="#ffd27a" class="mpulse"/>`)+A.ring(9,260,`<path d="M0 -20v40" stroke="#fff2c0" stroke-width="3" stroke-linecap="round"/>`,'mspinr')+A.glowAt(800,450,260,.35);
  return o+A.motes(535,0,1600,0,900,20,'#ffe8b0')+A.mlens},
 waters_mbody:(s,n)=>{const d=n.d||0;let o=A.mdefs(['#2c2644','#141228','#07060e'],'#f0c890','<radialGradient id="waters_eye" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#1a1838"/><stop offset=".7" stop-color="#3a3470"/><stop offset="1" stop-color="#d8c8ff"/></radialGradient>')+A.mbase([[800,450,620,.3],[420,420,300,.35],[1180,420,300,.35]]);
  const sp='M800 -20C760 150 860 300 800 450S740 750 800 920';
  o+=`<path d="${sp}" stroke="#f0c890" stroke-width="40" fill="none" opacity=".18" filter="url(#mbl)"/><path d="${sp}" stroke="#fff0d0" stroke-width="7" fill="none" opacity=".8"/><path d="${sp}" stroke="#fff" stroke-width="2.5" fill="none" class="mpulse" style="animation-duration:5s"/>`;
  o+=A.hyph(541,d==2?26:18,[300,60,1300,860],'#9fd0f0',2.2,1,'#e0f4ff');
  [[430,430],[1170,430]].forEach(([x,y],i)=>{o+=`<g transform="translate(${x} ${y})"><g class="mbreathe" style="animation-duration:6s;animation-delay:-${i*.3}s"><ellipse rx="230" ry="300" fill="#6a8a58" opacity=".22" stroke="#b8d8a0" stroke-opacity=".5" stroke-width="3"/>${[...Array(40)].map((_,k)=>{const r=A.rng(550+k+i*40);return `<circle cx="${f((r()-.5)*360)}" cy="${f((r()-.5)*480)}" r="${f(4+r()*7)}" fill="#a8c890" opacity=".45"/>`}).join('')}</g></g>`});
  o+=A.glowAt(1000,620,130,.5)+`<g transform="translate(1000 620)"><g class="mbreathe" style="animation-duration:9s"><ellipse rx="86" ry="54" fill="url(#waters_eye)" stroke="#e8e0ff" stroke-width="3"/>${A.stars(30,543,1600).replace(/cx="([\d.]+)" cy="([\d.]+)"/g,(m,a,b)=>`cx="${f((a/1600-.5)*130)}" cy="${f((b/1600-.5)*80)}"`)}<ellipse cx="-30" cy="-22" rx="18" ry="7" fill="#fff" opacity=".4"/></g></g>`;
  o+=A.glowAt(640,700,90,.8)+`<g transform="translate(640 700)"><g class="mbreathe" style="animation-duration:4.5s"><circle r="26" fill="url(#mcell)" stroke="#ffd890" stroke-width="2.5"/><circle r="9" fill="#ffd890" opacity=".7"/></g></g>`;
  if(d==2)o+=`<g class="mbreathe" style="animation-duration:8s"><ellipse cx="800" cy="450" rx="660" ry="400" fill="none" stroke="#fff0d0" stroke-width="2" stroke-dasharray="6 14" opacity=".55"/></g>`+A.ring(12,380,`<circle r="5" fill="#bfe4ff" opacity=".7"/>`,'mspinr');
  return o+A.motes(544,0,1600,60,880,26,'#fff0d0')+A.mlens}
};

/* moving light over the scenes: transforms and opacity only (classes from index.html) */
const LIVE={
 waters_woods:(s)=>A.LDEF+A.motes(601,660,1180,80,700,22,'#ffe6b8')+A.leaves(614,9,300,1400,40,['#e8b84a','#d8a040','#f0cc70'])+(s.visits>=3?A.ffly(602,200,1400,620,860,6):''),
 waters_forage:(s)=>A.LDEF+A.motes(603,0,1600,500,860,12,'#fff4c8')+(s.visits>=2?A.ffly(604,100,1500,600,860,6):''),
 waters_bend:()=>A.LDEF+A.rips(605,[[400,740,60],[900,770,80],[1300,740,60]]),
 waters_ridge:(s,n)=>A.LDEF+`<g class="wind">${A.grass(606,720,900,180,'#101310',30,80,2)}</g>`+(n.season==2||(!n.season&&!s.waters_storm)?`<path d="M1300 300l-20 60l24 -6l-26 70" stroke="#fff4d8" stroke-width="3" fill="none" class="mpulse" style="animation-duration:11s"/>`:''),
 waters_storm:()=>A.LDEF+`<g class="mpulse" style="animation-duration:7s"><path d="M1180 460l-30 90l34 -10l-40 120l26 -6l-30 90" stroke="#fff8e8" stroke-width="4" fill="none"/><ellipse cx="1150" cy="420" rx="300" ry="120" fill="url(#lc)"/></g>`+`<g class="wind">${A.grass(607,760,900,200,'#0c0e0b',30,90,2.2)}</g>`,
 waters_rain:()=>A.LDEF+A.rips(608,[[820,852,60],[300,820,34],[1160,800,30],[1400,784,50]]),
 waters_spring:(s,n)=>A.LDEF+(n.k=='waters_slid'?A.glow(815,566,170,30,.4,'pulse'):'')+A.motes(609,600,1100,300,700,12,'#e8f0d8'),
 waters_low:(s)=>A.LDEF+A.rips(610,[[900,722,60],[500,700,50],[1200,690,70]])+(s.visits>=2?A.ffly(611,200,1500,620,840,7):''),
 waters_pool:()=>A.LDEF+A.rips(612,[[800,600,90],[700,660,70],[920,680,60]],'#f0ecf6'),
 waters_night:(s,n)=>A.LDEF+`<g class="drift" style="animation-duration:120s">${A.stars(40,613,700,.5)}</g>`+A.ffly(615,60,1500,700,880,12)+(n.k=='waters_nmeteor'?'':A.meteor(520,160,3,18))
};

/* ================= the things you can touch ================= */
const HOTS={
 waters_woods:[
  {id:'eyes',label:'The eyes in the bark',at:[230,392,60,70],t:["Every aspen is covered in dark eyes, where a branch once grew and fell away and the bark healed around the place.","They look at you whichever way you turn. After a while it stops feeling like being watched and starts feeling like being kept company."],t2:"The tree lost every one of those branches, and kept looking."},
  {id:'path',label:'The deer path',at:[820,700,80,100],t:["The path goes around every rock, every log, every soft place. Nothing on it is in a hurry.",{v:"A path made by walking is a map of what's easy. Follow it and you learn what the deer know."}],snd:['steps']},
  {id:'mush',label:'Something pale by the log',at:[1150,776,60,46],t:"By the fallen log, a mushroom, pale as a candle. It wasn't there a minute ago. It was, of course. You weren't.",opens:["Kneel and look closer","waters_mush"]},
  {id:'scrape',label:'The rubbed trunk',at:[1306,526,40,70],t:["The bark is rubbed raw, pale and wet underneath, at the height of a big animal's head. A stag has cleaned his antlers here.","Your hand fits over the place. The trunk is still a little warm. Or you are."]},
  {id:'light',label:'The light between the trunks',at:[860,280,140,120],t:"The last light comes down between the trunks in long slant bars, full of drifting specks. You put your hand in one. The specks go around your fingers the way the creek goes around a stone."}
 ],
 waters_forage:[
  {id:'dand',label:'The dandelion',at:[380,760,60,60],t:["A dandelion, wide open. A bee goes in head first and comes out yellow.",{v:"Everyone thinks they know this one. Sit with it a whole year and see."}],snd:['waters_bee_1',{v:.06,w:.3}]},
  {id:'clock',label:'The seed clock',at:[540,696,40,40],t:"A perfect white sphere of seeds, each one with its own tiny sail, waiting for a wind. Or a breath."},
  {id:'yarrow',label:'The flat white flowers',at:[1060,700,80,50],t:["Feathery leaves and a flat white head of tiny flowers. A small card on a stake beside it, in careful letters: YARROW.","Someone knew this plant well enough to introduce it."]},
  {id:'umbel',label:'The tall white umbrellas',at:[1386,660,80,80],t:["Tall, hollow stems, faintly blotched with purple. White umbrellas of flowers. Leaves as fine as lace.",{v:"Beautiful things can be the most dangerous ones. Not pretty sure. Certain, or nothing."}]},
  {id:'bush',label:'The berry bush',at:[760,590,130,60],t:["A serviceberry, one of the first fruits of the year. A bird is working it from the far side and doesn't mind you.",{e:"Serviceberry: white flowers in April, blue-purple berries in June-July. Sweet raw; jam, syrup, or dried for the trail. Bears, birds and deer want them too."}],snd:['bird_small_2',{v:.08,w:.4}]},
  {id:'seep',label:'The seep',at:[1350,810,150,34],t:"Water comes up out of the hillside here, just lies in the grass and shines. No spring box, no pipe. The land is simply wet in this place, and everything that likes wet has found it."}
 ],
 waters_bend:[
  {id:'bark',label:'The black bark',at:[560,620,50,90],t:"The bark is black and split and very old. You put your palm on it and think of an old person's hand, the skin gone thin and the grip still strong."},
  {id:'fruit',label:'The dark fruit',when:s=>!s.waters_bare,at:[560,440,140,70],t:["Clusters of dark fruit, almost black, shining a little.",{e:"Wild plum fruits in August; chokecherry in August and September, astringent raw, good cooked. Use the fruit only. Never eat the seeds or crack the pits."}]},
  {id:'fence',label:'The old fence',at:[430,600,180,50],t:"The fence is old, but the trees are older. The fence was put up around a field. The trees were here before there was a field to put a fence around."},
  {id:'stone',label:'The flat stone',at:[1190,800,70,24],t:"A flat stone at the water's edge, the kind someone sets things on. It's worn smooth on top.",snd:['waters_stone_1',{v:.06,rate:.8}]},
  {id:'water',label:'The old creek bed',at:[900,760,200,40],t:"The water here is quieter than in the ditch. It's in its old bed again, the one it chose before anyone moved it. It seems, if water can, at home."}
 ],
 waters_ridge:[
  {id:'valley',label:'The valley',at:[760,730,260,70],t:s=>["From up here the whole homestead fits under your thumb."+(s.lit?" A small gold eye down there: your fire.":""),"The water is the only thing moving. Everything else is waiting for it."]},
  {id:'hawk',label:'The hawk',at:[1100,250,60,40],t:"The hawk hangs in the updraft off the ridge, wings barely moving, looking down at the same valley you are, seeing a different one: mice, voles, the twitch of grass.",snd:['waters_crow_1',{v:.04,rate:1.3,w:.7}]},
  {id:'board',label:'The carved board',at:[458,640,70,50],t:"Two hands on one board. The first was so sure. The second loved the first enough to correct it."},
  {id:'snow',label:'The high country',at:[400,320,260,90],t:"Up there the snow lies all year in the shadowed places. Everything you drank today started there, or somewhere like it."},
  {id:'cloud',label:'The clouds',when:(s,n)=>(!n.season&&!s.waters_storm)||n.season==2,at:[1320,260,200,150],t:["Towers of cloud, white on top, dark underneath, growing while you watch.",{e:"Cumulus building into thunderheads means afternoon storms in a high-country summer."}],snd:['waters_thunder_2',{v:.05,lp:500,w:.9}]},
  {id:'stone',label:'The flat stone',at:[300,736,90,30],t:"Warm from the day. Someone has sat here so many times the stone has a shallow place exactly the size of sitting."}
 ],
 waters_storm:[
  {id:'tower',label:'The thunderhead',at:[1100,260,300,180],t:"It is taller than the mountains it came from. The top is still lit gold by a sun you can't see. The bottom is black, and something in it flickers.",snd:['waters_thunder_1',{v:.08,lp:700,w:.9}]},
  {id:'curtain',label:'The grey curtain',at:[1160,640,260,140],t:"Under the cloud, a grey curtain hangs to the ground and walks across the fields. Wherever it walks, the colors go out."},
  {id:'hoops',label:'The hoops over the beds',at:[420,730,300,70],t:s=>s.waters_cloth?"Under the white cloth the beds are dark and dry. You did that, with a few minutes and two hands.":"Bare hoops over the beds, like the ribs of something waiting for its skin."},
  {id:'roll',label:'The roll of white cloth',when:s=>!s.waters_cloth,at:[860,770,80,30],t:"A roll of white cloth, left right beside the beds. Someone meant to put it up. Someone always means to."},
  {id:'light',label:'The strange light',at:[400,420,200,120],t:"Everything has gone the color of old brass. The birds have stopped. Even the grass seems to be holding its breath."}
 ],
 waters_rain:[
  {id:'threads',label:'The little streams',at:[520,720,200,60],t:"Every thread of water knows exactly where to go: down, and toward the others. Not one of them is lost.",snd:['loop_trickle_1',{v:.08}]},
  {id:'puddle',label:'The low puddle',at:[820,850,150,30],t:"This is where it all meets. A low place in the ground you'd never have noticed dry. The land told you, just now, where it is lowest."},
  {id:'willow',label:'The willow',at:[1400,660,120,120],t:"The willow stands in its own small lake, perfectly content. It grew here because the water was here first. It's a sign, if you know how to read it."},
  {id:'leaf',label:'The leaf',at:[480,690,70,40],t:"One drop sits on a leaf, holding the whole sky in it, upside down. You lean close and see your own eye in it, very small."},
  {id:'worm',label:'The worm',at:[640,830,50,24],t:["A worm has come up on the wet ground, pink and shining, taking its chance.","You move it gently off the path, into the grass. It doesn't thank you. It doesn't need to."]}
 ],
 waters_spring:[
  {id:'lid',label:'The lid',at:[810,546,170,30],t:s=>s.waters_spring?"The lid sits square. No light gets in. You made sure.":"Heavy planks, fitted close. Someone wanted nothing to get in here: not light, not leaves, not a curious animal.",snd:['wood_knock_2',{v:.06,rate:.7}]},
  {id:'uphill',label:'The slope above',at:[1100,500,120,50],t:"The ground above the box is soft and green. Whatever happens here, the spring will taste of it, a little, later."},
  {id:'ferns',label:'The ferns',at:[260,620,80,60],t:"Ferns crowd the hillside around the spring, as if they'd come to drink and stayed for the conversation."},
  {id:'pipe',label:'The pipe',at:[1100,760,100,60],t:"The pipe runs down through the grass toward the house. Somewhere at the end of it, a tap, and a cup, and somebody's mouth.",snd:['waters_drip_1',{v:.06}]},
  {id:'stone',label:'The corner stone',at:[1010,698,50,24],t:"A loose stone at the corner, set a little apart, as if it were saving something."}
 ],
 waters_low:[
  {id:'jar',label:'The jar on the willow',at:[330,610,40,50],t:"A jar tied to a willow branch with twine, a drawing rolled up inside. The twine has been retied more than once."},
  {id:'tracks',label:'The tracks',at:[260,850,150,30],t:"Deer, split and neat. Heron, three long toes. Your own, filling slowly with water. Everyone comes to the low place in the end."},
  {id:'fish',label:'The shadow in the water',at:[930,722,100,30],t:"Something under the surface, long and grey, holding perfectly still against the current. It has been there a long time.",snd:['plop_2',{v:.06,w:.5}]},
  {id:'sedge',label:'The sedges',at:[900,790,200,40],t:"Sedges, edges you can feel with your thumb, standing in the wet. Where they grow, the ground stays wet all year. They're the land's handwriting."},
  {id:'sky',label:'The sky in the slow water',at:[600,690,160,40],t:"The water here moves so slowly the sky sits in it almost still. A cloud drifts across it, and out the other side, and down the valley."}
 ],
 waters_pool:[
  {id:'ford',label:'The ford stone',at:[820,768,60,24],t:"Scratched deep in the big stone, by someone who meant it: Use the ford. I mean it.",snd:['waters_stone_1',{v:.06}]},
  {id:'redds',label:'The pale gravel',at:[760,800,200,30],t:"Pale patches swept clean in the gravel at the tail of the pool. Something made these on purpose, with its whole body."},
  {id:'deep',label:'The deep middle',at:[800,650,200,50],t:"Dark, cold, and deeper than it looks. The current turns over down there, slowly, like something asleep."},
  {id:'fall',label:'The small fall',at:[800,530,90,60],t:"The creek drops over the lip in white threads. The same shape, always, made of water that is never the same.",snd:['splash_1',{v:.06,rate:.8,w:.4}]},
  {id:'dipper',label:'The grey bird',at:[1060,586,40,30],t:"A small grey bird on a wet rock, bobbing, bobbing. Then it walks straight into the creek and under, and comes up again somewhere else, completely unbothered."}
 ],
 waters_night:[
  {id:'pole',label:'The still star',at:[1040,230,60,60],t:"A modest star, not the brightest. Watch any other and it moves, slowly, all night. This one stays."},
  {id:'river',label:'The pale river',at:[800,280,300,100],t:"The pale river of stars runs right across the middle of the sky. The light reaching your eyes left before there was a homestead. Before there were hills."},
  {id:'owl',label:'The owl',at:[1430,604,40,40],t:"An owl in the dark tree, two small lamps. It turns its head and looks at you, and turns it back, as if you were exactly as expected.",snd:['owl']},
  {id:'grass',label:'The grass by your ear',at:[300,840,160,60],t:"The grass stands up around your head like a frame. A cricket is singing an inch from your ear, so loud, so small.",snd:['loop_crickets_1',{v:.06}]},
  {id:'ridge',label:'The dark ridge',at:[300,800,200,30],t:"Somewhere along the ridge, a coyote starts up, then another, singing the dark up into the sky. Then quiet, all at once, as if they'd agreed."}
 ],
 waters_mdrop:[
  {id:'light',label:'The ribbons of light',at:[700,300,200,200],t:"The light comes down in slow ribbons and bends where the water bends it. You are not looking at it. You are where it is going."},
  {id:'glass',label:'The glass-shelled one',at:[800,560,140,90],t:"A tiny creature in a shell like cut glass, turning slowly, catching the light. It has never been anywhere but here, which is everywhere."},
  {id:'bubble',label:'A rising bubble',at:[1200,500,80,80],t:"A bubble of air on its way up, wobbling, catching every color. It will reach the top and be sky again. It doesn't seem worried about it.",snd:['bub']}
 ],
 waters_mcloud:[
  {id:'drops',label:'The others',at:[700,450,200,200],t:"Around you, others like you: too small to see, gathered so close that together you're a shape the size of a ridge."},
  {id:'valley',label:'The valley far below',at:[900,860,300,30],t:"Far below, the thin bright thread of a ditch, and a small coin of a pond. You were down there. You are still down there, some of you."},
  {id:'sun',label:'The sun',at:[1250,170,140,120],t:"The sun is warm on the top of the cloud you are. It's what lifted you. It asks nothing back."}
 ],
 waters_msnow:[
  {id:'arms',label:'The six arms',when:(s,n)=>!n.melt,at:[800,420,150,150],t:"Six arms, each the same, none alike. You didn't decide on any of them. The cold did, and the air, and the way you fell."},
  {id:'pack',label:'The snowpack',when:(s,n)=>!n.melt,at:[800,830,300,40],t:"Under you, the others who fell before, pressing together into one long white sleep."},
  {id:'stone',label:'The dark stone',when:(s,n)=>!!n.melt,at:[500,500,140,90],t:"Stone, cracked so finely you fit through. It takes a year. You don't mind. You have nowhere to be except going."},
  {id:'sand',label:'The dancing sand',when:(s,n)=>!!n.melt,at:[800,820,180,40],t:"Up ahead, a little light, and sand grains dancing. A stone box on a hill. You've been here before. From the other side.",snd:['bub']},
  {id:'glow',label:'The glow',at:[300,200,140,140],t:"A soft light from nowhere in particular. In here, light doesn't come from anywhere. It's just around."}
 ],
 waters_mroot:[
  {id:'thread',label:'A glowing thread',at:[800,560,200,120],t:"A thread finer than hair, glowing faintly, running from one root to another. Something sweet is moving along it, slowly, the way news moves in a small town.",snd:['chime']},
  {id:'root',label:'The great root',at:[400,300,90,200],t:"An old aspen's root, thick as a body, going down into the dark. It has been holding this hill together since before the hill had a name."},
  {id:'seedling',label:'The small root',when:(s,n)=>(n.d||0)>=1,at:[1180,640,80,80],t:"A small root, from a small tree growing in deep shade. It is being fed, through the threads, by trees that have light to spare."}
 ],
 waters_mbody:[
  {id:'spine',label:'The spine of light',at:[800,300,60,200],t:"The creek, coming down out of the high country, carrying everything. From in here it looks less like a creek and more like a spine."},
  {id:'eye',label:'The eye',at:[1000,620,90,60],t:"The pond, open, with the whole sky in it. It doesn't look at the sky. It just holds it, and in holding it, sees."},
  {id:'lungs',label:'The breathing woods',at:[430,430,200,260],t:"The woods rise and fall, slowly. They breathe out what you breathe in. You breathe out what they breathe in. Somewhere in the middle, it's one breath.",snd:['breath']},
  {id:'house',label:'The small warm light',at:[640,700,50,50],t:"The house. One small warm cell in the body of the land, where a few people once lived and learned and left the door unlocked."}
 ],
 creek:[
  {id:'waters_dipper',label:'The grey bird on the rock',at:[620,760,50,40],t:"A small grey bird bobs on a rock in the rushing water, then walks straight in, under the current, and comes out further up, dry as you please. It belongs here more than the rocks do."}
 ]
};

/* ================= the story ================= */
const N={
 /* ---------- the woods ---------- */
 waters_woods0:{art:'waters_woods',where:'The woods',t:["Above the creek the spruce thin out and the aspen begin: white trunks standing close, every one of them marked with dark eyes where old branches fell away.","A path goes in. It's a deer path. It doesn't go where you would go. It goes around.",{v:"You've come to learn the woods. Where do you begin?"}],
  c:[["Walk slowly, and look","waters_wlook",way('watch')],["Take your shoes off","waters_wfeet",way('feel')],["Ask the woods, out loud","waters_wask",way('ask')]]},
 waters_wlook:{art:'waters_woods',t:["You walk at half your speed, then half of that.","The woods start to come out of hiding. A jay, scolding. A squirrel's heap of spruce scales by a stump. An aspen rubbed raw at shoulder height, where something with antlers cleaned them.","On a stake beside the path, a jar, and in the jar a child's drawing: a long line of ants, every leg counted, and above them a big person running with a blur behind.",{l:"Why are you walking so fast? The ants aren't late."}],
  c:[["Get down and watch the ants","waters_wants",way('watch')],["Go on, slowly","waters_clear"]]},
 waters_wants:{art:'waters_woods',t:["You lie on your belly in the needles. The ants are carrying the woods home in pieces: a seed, a wing, a crumb of something you dropped without knowing.","None of them hurry. None of them stop.","You watch until your eyes forget how big you are. The needles become logs. The path becomes a road. A single seed is a load for six.",{v:"Nobody here is late."}],
  c:[["Get up, and go on","waters_clear"]]},
 waters_wfeet:{art:'waters_woods',t:["You unlace your boots and stand.","Cold needles first. Then something softer under them, old leaves gone to crumb. Then a root, hard as a knuckle.","Every step is different. Your feet read the ground the way your eyes read a page, and faster than you can follow.","Nailed to a stump, a crayon drawing: two bare feet, each with a small ear on the sole, standing on brown earth full of worms.",{l:"Shoes make the ground quiet."},{v:"What are they hearing?"}],
  c:[["Lie down and put your ear to it","waters_wear",way('sit')],["Walk on, barefoot","waters_clear"]]},
 waters_wask:{art:'waters_woods',t:["You feel foolish. You say it anyway: \"What should I know?\"","Nothing. A jay laughs at you from somewhere. The wind goes over the tops of the trees and doesn't come down.","You wait. Still nothing, and then, slowly, the nothing fills up: a woodpecker far off, two trunks creaking where they lean together, the tick of something small in the needles.",{v:"The woods answers by going on. You can go on with it."}],
  c:[["Ask again, quieter","waters_wear",way('sit')],["Go on into the trees","waters_clear"]]},
 waters_wear:{art:'waters_woods',t:["You lie down on the path and put one ear to the ground.","At first only your own heart, loud in your ear. Then, under it, something slower. Not a sound. A kind of holding.","Pinned to the nearest trunk, gone soft with rain, another drawing: a row of white trees with eyes, eyelashes on every eye, and under the ground one long brown line joining all their feet.",{l:"All the trees are one tree holding hands under the ground. When you're scared in the woods it's only one tree looking at you, and it's nice."}],
  c:s=>been(s,'waters_mroot2')?[["Get up, and go on","waters_clear"]]:[["Go down, under the roots","waters_mroot0",ZO(800,820)],["Get up, and go on","waters_clear"]]},
 waters_mush:{art:'waters_woods',hid:1,t:["You kneel by the log. The mushroom is beautiful: a pale cap, gills like the pages of a closed book, a thin skirt around the stem.","You don't know what it is. It looks like something you've heard of. It looks like a few things you've heard of.",{e:"Never eat a mushroom you can't identify \"with total, boring, unexciting certainty.\" A failed ferment is compost. A misidentified mushroom can kill you. Learn one completely, from someone who knows this land, before the next."},{v:"Some things you learn by leaving them where they are."}],
  c:[["Leave it where it grew","@from"]]},

 /* under the woods: one root talking to the next */
 waters_mroot0:{art:'waters_mroot',hid:1,d:0,t:["Down. Through the leaf crumb, through the dark, between grains of soil as big as houses.","Roots come down out of the ceiling like the legs of slow animals. Around every root tip, a fuzz of threads finer than hair, glowing faintly, and the threads go on. And on. Out into the dark, to the next root, and the next.",{v:"You thought you were walking among trees. Look."}],
  c:[["Follow one thread","waters_mroot1"],["Rise back up","@from"]]},
 waters_mroot1:{art:'waters_mroot',hid:1,d:1,t:["You follow a thread from a big old aspen to a small one, half your height, growing in deep shade where the light never reaches.","Something sweet is moving along the thread. Slowly. From the one with light to the one without.","Further on, a spruce and an aspen, nothing alike above ground, are touching here through the same threads.",{l:"Under the whole forest, one root talking to the next. We thought we were three people. The soil never did."}],
  c:[["Let go of the thread","waters_mroot2"],["Rise back up","@from"]]},
 waters_mroot2:{art:'waters_mroot',hid:1,d:2,t:["You stop following. You stop being someone moving through the threads.","Then you are the threads. Sweetness going one way, water going the other. A whole hillside of trees, and under it one slow conversation that has been going on longer than the hill.","Somewhere above, a person is lying on a path with an ear to the ground. You can feel the weight of the head. You can feel the listening.",{v:"Which end of the listening are you?"}],
  c:[["Rise back up","@from"]]},

 /* ---------- the clearing: plants as teachers ---------- */
 waters_clear:{art:'waters_forage',where:'The clearing',t:["The aspen open onto a slope of grass and low green things. Near the bottom a seep darkens the ground, where water comes up out of the hill and lies around in the last of the sun.","Everything here is food, or medicine, or nothing, or the last thing a person ever eats. At first it all looks the same.",{v:"How will you learn which is which?"}],
  c:[["Pick what looks good","waters_fpick",way('try')],["Sit, and watch what eats what","waters_fwatch",way('watch')],["Learn one plant. Only one","waters_fone",way('sit')]]},
 waters_fpick:{art:'waters_forage',t:["You go straight for the prettiest thing: by the seep, tall stems with white umbrellas of flowers and leaves as fine as a carrot's. You have a handful before you think.","Then you think.","Some of that family is food. Some of it is not, at all, and they grow side by side in the same wet ground and look, to a new eye, like sisters.",{e:"The first rule: \"Not pretty sure. Not it looks like. Certain.\""},"You open your hand and let them fall. You wash your hands in the seep, slowly, both of them, all the way to the wrists.",{v:"Fear did its job. Let it go back to being care."}],
  c:[["Learn one plant, then","waters_fone",way('sit')],["Watch for a while instead","waters_fwatch",way('watch')]]},
 waters_fwatch:{art:'waters_forage',t:["You sit at the edge of the trees and keep still long enough to become furniture.","A deer comes out at the top of the slope and browses: a little here, a little there, never all of anything. A bird works the serviceberry. Bees on the dandelions. Nothing at all touches the white umbrellas by the seep.","What eats what is not proof. But it's a beginning, and it's free, and all it asks is that you stay put.",{e:"Spring greens: dandelion, chickweed, miner's lettuce, wood sorrel, early nettles. Young dandelion is mildest. Learn one or two plants at a time, through a whole season."}],
  c:[["Learn the plainest one","waters_fone",way('sit')],["Ask a plant","waters_fask",way('ask')],["Walk down to the old trees at the bend","waters_bend"]]},
 waters_fone:{art:'waters_forage',t:["You choose the plainest thing on the slope. Dandelion. Everyone already knows it, which is to say nobody does.","You sit with one. Leaves notched like teeth, pressed flat to the ground. A flower that shuts at dusk. A hollow stem that bleeds white. A root going straight down, deeper than you'd guess, opening the ground for whatever comes after.","To learn it properly would take a year: the mild leaves of spring, the flower, the seed clock, the root in fall. You can feel the year inside it, folded up, waiting.",{v:"One plant, all the way through, teaches you how to learn the next one."}],
  c:[["Taste a young leaf","waters_ftaste",way('try')],["Blow the seed clock","waters_fseed",way('feel')],["Go on to the old trees","waters_bend"]]},
 waters_ftaste:{art:'waters_forage',t:["Bitter, then green, then something under the green like the smell of rain.","You are eating a little of the slope. The slope was a little of the snow. The snow was a little of the sea.","It is a small taste, for something that came so far.",{v:"Everything you eat has been everywhere first."}],
  c:[["Blow the seed clock","waters_fseed",way('feel')],["Go on to the old trees","waters_bend"]]},
 waters_fseed:{art:'waters_forage',t:["You hold up the white clock and blow.","The seeds go. Each one hangs from its own small sail, and the wind takes them up over the slope, and for a moment, without deciding to, you go with one.","Over the clearing. Over the aspen, gold at the edges. Over the creek, loud, then not. Down at last on a scrape of bare ground by the barn, where a goat's hoof has opened the earth.","You wait there a winter. It isn't long. Then something in you pushes down, and something pushes up.",{v:"Letting go is how it gets anywhere at all."}],
  c:[["Come back to your hands, and go on","waters_bend"]]},
 waters_fask:{art:'waters_forage',t:["Near the trees, a clump of feathery leaves and a flat white head of tiny flowers. Yarrow, says the card on its stake. And under that, in the same careful hand:",{l:"Ask the plant first. Then listen."},"You don't know how. You crouch and ask anyway, in your head, the way you'd ask a stranger's dog if you could say hello.","You listen. No words. But something changes in how you are with it: slower hands, a softer look. You find you don't want to take it. You only want to know it.",{l:"Medicine isn't a thing you buy, it's a relationship you keep, one plant at a time, every year."},{e:"Drying herbs: bundles of 5-10 stems, upside down, somewhere warm, airy and dark. Dry when a leaf crumbles at once."}],
  c:[["Leave it growing, and go on","waters_bend"]]},

 /* ---------- the bend: what never to pick ---------- */
 waters_bend:{art:'waters_bend',where:'The bend',t:["Down where the old creek bed bends under the ditch, a stand of old trees leans over the water. Chokecherry and wild plum, black-barked, older than the fence that runs past them, and the fence is old.","The last of the fruit hangs dark among the leaves. On a post, in pencil gone silver:",{l:"The chokecherries at the bend are older than the fence I mended. So is the creek's old path, under the ditch."},{v:"There is fruit, and you are hungry. What do you take?"}],
  c:[["All of it. You found it","waters_bare",way('try')],["A handful, and leave the rest","waters_leave",way('feel')],["None. Just stand with them","waters_leave",both(way('sit'),s=>{s.waters_none=1})]]},
 waters_bare:{art:'waters_bend',fx:s=>{s.waters_bare=1},t:["You strip the branches. It takes a long time, and your hands go purple, and afterward the trees look different: lighter, like a room someone has moved out of.","Under the flat stone at the water's edge, a jar. A note.",{l:"OUR FIRST AUGUST WE PICKED THE OLD TREES BARE, EVERY LAST ONE. THAT WINTER THE WAXWINGS NEVER CAME, AND IN MARCH THERE WERE CLAW MARKS ON THE CELLAR DOOR. AMIYA SAID THE TREES WERE SAD. I'M NOT SURE SHE WAS WRONG."},{v:"Everyone on this land is hungry. You are only one of them."}],
  c:[["Leave most of it on the stone for whoever comes","waters_leave",s=>{s.waters_gave=1}]]},
 waters_leave:{art:'waters_bend',t:s=>[s.waters_gave?"You heap the fruit on the flat stone. It looks like an offering. Maybe it is.":s.waters_none?"You take nothing. You stand under them the way you'd stand with old people who don't need you to talk.":"You eat a handful. Sour, then sweet, then dry on the tongue. You spit the stones into your palm and set them in the grass.",{e:"Use the fruit only. Never eat the seeds or crack the pits."},(s.waters_gave?"While you're standing there a flock comes in all at once and finds your heap":"While you're standing there a flock comes in all at once and works the branches")+": soft brown birds with yellow-tipped tails and little crests, whistling thin as wire, taking turns, wasting nothing.",{l:"Plant enough for everyone. Everyone includes the bear."},{v:"Take what you need. Leave enough that the year can keep going."}],
  c:[["Climb the ridge","waters_ridge0"],back("Walk back to the yard")]},

 /* ---------- the ridge: reading the land ---------- */
 waters_ridge0:{art:'waters_ridge',where:'The ridge',t:["You climb out of the trees, and the wind finds you all at once.","The whole valley is below. The house small as a thumbnail. The barn. The pond, a coin someone dropped. And threading through all of it, catching the last light, the water: down out of the high country as the creek, turned aside at the headgate into the ditch, run along the slope to the garden, spilled into the pond, wandered off into the low meadow.",{v:"You've walked all of that. From up here, what is it?"}],
  c:[["Trace it with your eyes","waters_rtrace",way('watch')],["Close your eyes in the wind","waters_rwind",way('feel')],["Sit on the flat stone","waters_rsit",way('sit')]]},
 waters_rtrace:{art:'waters_ridge',t:["You follow the water with your eyes the way you'd follow a sentence with your finger.","Willows wherever the water lives, even where you can't see it. A green line along the ditch and dry gold just above it. A dark patch where the hill seeps. A pale scar where the old creek used to run, before someone moved it.",{e:"Watch a year before doing anything permanent: wind, where water runs and pools, shade, where plants thrive. Weeds are a map: curly dock for compacted, iron-rich soil; dandelion for ground it's opening up."},"Then the lines begin to look like something else. The ditch branching like a vein. The creek like a spine. The two dark woods, breathing.",{v:"Keep looking. Let it look back."}],
  c:[["Keep looking","waters_mbody0",ZO(800,720)],["Go down by the spring path","waters_spring0"]]},
 waters_rwind:{art:'waters_ridge',t:["You shut your eyes. The wind comes from the west, over the high country, always from the same side, and you can feel the whole valley shaped by it: the trees leaning away, the snow lying deep on the sheltered side of every rise.","When you open your eyes, a hawk is hanging in the air beside the ridge. Not flying. Hanging. Wings barely moving.","It isn't fighting the wind. It's leaning on it.",{v:"What have you been fighting that you could lean on?"}],
  c:[["Sit on the flat stone","waters_rsit",way('sit')],["Look down at the water","waters_rtrace",way('watch')]]},
 waters_rsit:{art:'waters_ridge',t:s=>["A flat stone at the top of the ridge, still warm from the day. Someone sat here a lot. Beside it, a board nailed to a post, and carved into the board, years ago:",{l:"ALWAYS TRUST THE LAND."},"Under it, scratched through the word ALWAYS, newer and smaller, in a different hand:",{l:"Trust the land. Check the sky. Ask someone who's lived here longer than you."},s.waters_storm?"You check the sky. The storm has gone east, grumbling. The air smells washed.":"You check the sky. Over the high country, clouds have been stacking up all afternoon, white and tall, and getting taller."],
  c:s=>s.waters_storm?[["Sit until the year goes round","waters_y1",way('sit')],["Go down by the spring path","waters_spring0"],back()]:[["Watch the clouds build","waters_storm0",way('watch')],["Sit until the year goes round","waters_y1",way('sit')],["Go down before the weather","waters_spring0"]]},
 waters_ridge1:{art:'waters_ridge',t:["You're sitting on the ridge. The valley is a valley again: a house, a barn, a pond, a ditch.","But you've seen it the other way now, and you can't quite unsee it. Down there, the water in the ditch is going exactly where the blood in your wrist is going: down, and around, and home.","Somebody painted it on a beam down there once. You can feel why.",{l:"The land doesn't respond to control. It responds to relationship."}],
  c:s=>[s.waters_storm?["Sit until the year goes round","waters_y1",way('sit')]:["Watch the clouds build","waters_storm0",way('watch')],["Go down by the spring path","waters_spring0"],back()]},

 /* the land as one body */
 waters_mbody0:{art:'waters_mbody',hid:1,d:0,t:["You look until the valley stops being a picture.","The creek is a spine of light coming down out of the high country. The ditches branch off it the way veins do, thinner and thinner, out into the fields. The pond is an eye, open, with the whole sky in it. The two woods rise and fall, slowly, like lungs.","In the middle of it all, one small warm cell: the house.",{v:"It was always one body. You were only seeing the parts."}],
  c:[["Feel its pulse","waters_mbody1"],["Come back to the stone","waters_ridge1"]]},
 waters_mbody1:{art:'waters_mbody',hid:1,d:1,t:["It has a pulse, but slow. So slow you'd have to sit here a year to feel one beat.","Snowmelt is the beat. In spring the whole body fills: the creek roars, the ditch brims, the low meadow drinks. By late summer it goes quiet, waiting. Then the snow again, holding everything white and still. The long breath in.","Now you understand the board in the ditch bank. Lift it and a field floods where nothing asked for it. A cut in the bank is a cut in a body.",{v:"You can't hurry a heartbeat. You can only learn it."}],
  c:[["Go further in","waters_mbody2"],["Come back to the stone","waters_ridge1"]]},
 waters_mbody2:{art:'waters_mbody',hid:1,d:2,t:["You look for the place where the land ends and you begin.","There's a line, you're fairly sure. Your skin. But the water inside your skin was in the creek this morning. The bread in you was a field. The breath in you was in the aspen a minute ago, and is going back to them now.","The line is still there. It just isn't a wall. It's more like a shore.","Someone scratched this into a stone down there once, beside a circle not quite closed:",{l:"then perhaps life is more fluid than we were told it to be"}],
  c:[["Come back to the stone","waters_ridge1"]]},

 /* the year, going round once in your body */
 waters_y1:{art:'waters_ridge',season:1,t:["You sit on the stone and let the light go, and come, and go. Days pass like breaths.","Spring. The snow in the high country lets go all at once, and the creek runs brown and loud and the ditch brims. White flowers on the serviceberry. Dandelions everywhere, mild while they're young.",{e:"Seeds indoors February to April. Tomatoes and peppers out after the last frost, June 1 as the target."},"Wedged under the stone, a child's drawing: a girl holding her hand out flat to a goat, nothing in it. In the corner, an open hand.",{l:"JUNIPER SAYS YES IF YOU ASK."}],
  c:[["Let it become summer","waters_y2"]]},
 waters_y2:{art:'waters_ridge',season:2,t:["Summer. The valley goes deep green along the water and gold everywhere else. Every afternoon the towers build over the high country. The serviceberries go dark, and the birds and the bears and the deer all know it.","Another drawing: a girl lying in tall grass with her ear on the ground, and far off, very small, a deer. In the corner, a dot inside a ring.",{l:"I CAN HEAR THEM COMING."},{v:"Listen."}],
  c:[["Let it become fall","waters_y3"]]},
 waters_y3:{art:'waters_ridge',season:3,t:["Fall. The aspen go gold all at once, a whole slope of them lit from inside, as if they were one tree. Maybe they are. The creek drops and clears. Woodsmoke from the chimney.",{e:"First killing frost October 5-15: harvest everything before it. Potatoes cure 10-14 days before the cellar. October: firewood in."},"A drawing: a girl on a hill letting go of a kite's string, the string going up in a loop. In the corner, a circle.",{l:"LET IT GO ALL THE WAY ROUND."}],
  c:[["Let it become winter","waters_y4"]]},
 waters_y4:{art:'waters_ridge',season:4,t:["Winter. Snow on everything, holding it still. The creek talks under the ice. The ditch is a white line. The house is a small warm light with its smoke going straight up.","Nothing to do. That is the work.","The last drawing: a girl in a window seat, knees up, very still, and snow outside in big blue dots. In the corner, an eye.",{l:"STAYING IN. WATCHING THE SNOW."},{v:"Ask. Listen. Let go. Stay. The year knows all four. Now you do too, a little."}],
  c:[["Let it come round again","waters_y5"]]},
 waters_y5:{art:'waters_ridge',t:["The snow lets go, and the creek goes loud, and you're sitting on a warm stone at dusk on the same day you sat down.","The year went round once in your body. It will take the real one a little longer.",{e:"Keeper of the calendar: \"Read it as a rhythm, not a rulebook.\""},{l:"It is in being with the seasons, the cycles, the changes, that we find out who we actually are (which ironically is no one)."}],
  c:[["Go down by the spring path","waters_spring0"],back()]},

 /* ---------- the weather ---------- */
 waters_storm0:{art:'waters_storm',where:'The weather',t:["Over the high country the clouds have been building all afternoon. White, then whiter, then tall: towers on towers, the tops spreading flat, the bottoms going dark as a bruise.","The light goes strange and yellow. The birds stop. Down in the garden the hoops stand bare over the beds, and beside them lies a roll of white cloth.",{e:"Learn the sky. Cumulus building into thunderheads means afternoon storms in a high-country summer. Those thick black clouds can give you a few minutes' warning to cover what you can."},{v:"You have a few minutes. What do you do with them?"}],
  c:[["Run down and cover the garden","waters_shail",way('try')],["Stay, and watch it come","waters_swatch",way('watch')],["Notice that you're afraid","waters_sfear",way('feel')]]},
 waters_shail:{art:'waters_storm',fx:s=>{s.waters_cloth=1},t:["You run. Down the slope to the beds. The cloth is stiff and the wind wants it more than you do. You fight it over one hoop, then the next, weighing the edges with stones, with boards, with your own knees.","The first ice hits as you tie the last corner. White, small, then bigger. It bounces off the cloth like something laughing.","You crouch under the barn eave and watch the garden sit safe under its white sheet while the world turns to noise.","Scratched into the hoop stake, by a hand that learned it the hard way:",{l:"Watching is not the same as doing nothing. Now the cloth goes up in June."}],
  c:[["Wait for it to pass","waters_safter"]]},
 waters_swatch:{art:'waters_storm',t:["You stay on the rise and watch. It's magnificent. The cloud's underside rolls like something alive. A grey curtain walks across the far fields toward you, and you hear it before it comes: a hiss, then a roar.","Then it's here. Ice, white and hard and everywhere. You cover your head. Below you, the garden goes flat in about the time it takes to say so.","When it passes, the beds look as if someone threw them.","On the hoop stake, small:",{l:"The land told us, in July, in about ten minutes."},{v:"Watching is a skill. So is knowing when to stop."}],
  c:[["Go down and see","waters_safter"]]},
 waters_sfear:{art:'waters_storm',t:["Your heart is going fast. You notice it the way you'd notice weather: here it is. Fast.","Thunder walks across the valley and you feel it in your chest before your ears. The first ice comes down. You crouch low under a spruce at the edge of the trees, arms over your head, small.","Then the hail passes and only rain is left, heavy and warm. And for no reason you can name, you stop being small. You stand up. You walk out into it, and it's loud and wet and cold as the creek, and you're laughing.",{l:"Afraid no more, walk into the stormy night."},{v:"Fear is only the first door. There's another one right behind it."}],
  c:[["Stay out in the rain","waters_rain0"]]},
 waters_rain0:{art:'waters_rain',t:["Rain. Real rain, the kind that soaks you to the skin in a minute and then has nothing more to prove.","It runs off your hair, your nose, your fingers. It runs off the slope in a hundred small silver threads, and every one of them knows where it's going.","The smell comes up out of the ground: dust and stone and green, all at once. The smell of the land drinking.",{v:"You're wet all the way through. Where do you stop, and where does the rain start?"}],
  c:[["Follow the little streams","waters_safter",way('watch')],["Become the rain","waters_mdrop0",ZO(800,300)]]},
 waters_safter:{art:'waters_rain',fx:s=>{s.waters_storm=1},t:s=>[s.waters_cloth?"The storm walks off east, grumbling. You pull back the cloth. Under it the garden is untouched, wet and bright, as if nothing happened.":"The storm walks off east, grumbling. You go down to the beds. Leaves shredded, stems snapped, everything lying down.",...(s.waters_cloth?[]:[{e:"After the hail: wait a few days before deciding what's dead. Crowns, vine tips and roots often come back. Cut only what's clearly finished, once new growth shows. The real defense: hail cloth over hoops, before the storm."}]),"Now the land is showing you everything. Water running in sheets off the hard path. A puddle where the ground is packed. The willows standing in their own small lake. Every low place, named.",{e:"Walk it after rain. Willows, cattails and sedges mark wet ground."},{v:"The land just told you where all its water goes. Will you remember?"}],
  c:[["Follow the runoff down","waters_low0"],["Go up to the spring","waters_spring0"],back()]},

 /* ---------- the spring ---------- */
 waters_spring0:{art:'waters_spring',where:'The spring',t:["Up the hill behind the house, where the ferns start, a box of stacked stone is set into the slope with a heavy wooden lid on top. A pipe runs out of its lower side and down the hill toward the house.","It's quiet. You'd walk right past it if you weren't looking. Somebody built it so you would.",{v:"This is where the house drinks from. What do you do here?"}],
  c:[["Lift the lid and look in","waters_slid",way('watch')],["Clear the ground above it","waters_sclear",way('try')],["Drink straight from the pipe","waters_sdrink",way('try')]]},
 waters_slid:{art:'waters_spring',t:["You lift the lid. It's heavy, and it's meant to be.","Inside, the water is so clear you can't see its surface until a drop from your hand breaks it. At the bottom, the sand is moving: small round places where water pushes up from below, and the grains dance in them, and settle, and dance again.","It makes no sound. It has been doing this all day. It was doing this every night of your life, before you knew this place was here.",{e:"A spring box must be covered: no livestock, debris or light. Never graze or compact the ground uphill of a spring."},{v:"Some things keep you alive without ever asking to be thanked."}],
  c:s=>[["Put the lid back","waters_sclose"],...(been(s,'waters_mdrop0')?[]:[["Watch the sand dance until you're in it","waters_mdrop0",ZO(815,566)]])]},
 waters_sclear:{art:'waters_spring',t:["Above the box the slope is soft and green, full of seep. A branch has come down across it, and something has been digging.","You lift the branch away, stepping only where the ground is firm, and then you step off the soft ground altogether and go around.","Whatever happens on this little slope happens, a few days later, in the house's cup.",{v:"Small care up here travels a long way down."}],
  c:[["Lift the lid and look in","waters_slid",way('watch')],["Close up and go","waters_sclose"]]},
 waters_sdrink:{art:'waters_spring',t:["You cup your hands under the pipe. The water is cold enough to ache, and it smells of nothing, which is the best thing water can smell of.","You're about to drink, and you stop. Clean-looking is a feeling, not a fact.",{e:"Water from an untreated source isn't drinking water just because it came up clean. Doubtful water: filter first, then a rolling boil for one minute (three, above 6,500 feet)."},"You let it run over your wrists instead. Later, boiled, it will be tea. That isn't so long to wait.",{v:"The waiting is part of the water."}],
  c:[["Lift the lid and look in","waters_slid",way('watch')],["Close up and go","waters_sclose"]]},
 waters_sclose:{art:'waters_spring',fx:s=>{s.waters_spring=1},t:["You set the lid down square and run your hand along the edge to be sure no light gets in.","Under the loose stone at the corner, wrapped in oilcloth, a note.",{l:"Spring found. Keep the box clean, it keeps you. Gave him the loupe today. Engraved it myself."},"Two lines, and a whole life of looking closely in them.",{v:"You kept the box. Now it keeps you."}],
  c:[["Follow the water down to where it ends","waters_low0"],back()]},

 /* ---------- the headgate (added to ch1's ditch) ---------- */
 waters_hgate:{art:'ditch',t:["You sit on the bank by the headgate with your hand on the wheel, not turning it.","This one board decides where the creek goes. Up here, a hand's width. Down there, a garden drinks or doesn't, a field floods or doesn't, a pond rises or falls.",{e:"Ditch water, when it runs, is the cheapest water there is, and rich in silt. Nobody keeps the turns now. Snowmelt still finds its way down by gravity; the rest is rain barrels, the cistern and the spring."},"Painted on the crossbar, faded:",{l:"It's not the amount of inches you've got, it's how you use them."},{v:"What does the water want?"}],
  c:[["Put your hand in the flow","waters_hgfeel",way('feel')],["Walk the ditch down to its end","waters_low0"]]},
 waters_hgfeel:{art:'ditch',t:["You put your hand flat in the water where it slides under the board. It presses. Not hard. Steadily. The whole weight of the high country, leaning on the back of your hand.","It doesn't want anything, you realize. It just goes downhill. Everything a ditch is, is someone listening to that and making a little room for it.",{v:"You don't move water. You make a place for it to go, and then you get out of the way."}],
  c:[["Walk the ditch down to its end","waters_low0"],back()]},

 /* ---------- the low meadow ---------- */
 waters_low0:{art:'waters_low',where:'The low meadow',t:["The ditch runs on past the pond, past where anyone would bother to follow it, and spreads out at last into a low wet meadow. Willows. Sedges. Slow water, wide and wandering, with the sky in it.","Tied to a willow by the bank, a jar, and in it a child's drawing: a blue line running down and down off the bottom of the page, going wide and wiggly, and in the wiggle a big grey fish and a tall someone with no face, waving.",{l:"WHERE DOES THE DITCH GO ALL DAY? SOMEBODY IS DOWN THERE."},{v:"So. Who is down here?"}],
  c:[["Look for the somebody","waters_lsome",way('ask')],["Watch for the fish","waters_lfish",way('watch')],["Wade in to your knees","waters_lwade",way('feel')]]},
 waters_lsome:{art:'waters_low',t:["You walk the bank, looking. No one. A heron's tracks, three long toes. A deer's, split and neat. Yours, behind you, filling slowly with water.","At the edge of the slow water you look down. A tall someone looks up at you, dark against the bright sky, with no face to speak of, because all the light is behind.","Rolled inside the jar, under the drawing, a second paper, in a grown-up hand.",{l:"Me: I keep writing like somebody's going to find these. You: Somebody is. I'm reading this by the river. Me: I know. Look at the tracks. Then look up."}],
  c:[["Look at the tracks. Then look up","waters_lup"]]},
 waters_lup:{art:'waters_low',t:["You look at the tracks: heron, deer, yours. All of them going to the water. All of them going the same way, really.","Then you look up.","The heron lifts off the far bank, slow as a thought, and rows away down the valley. Above it, the first star. Above that, nothing, all the way up.",{v:"Somebody is down here. Somebody always was. The one who came to look."}],
  c:[["Stay a while with the slow water","waters_lstay",way('sit')],back()]},
 waters_lfish:{art:'waters_low',t:["You stand still on the bank until the water forgets you're there.","Then a shadow under the surface, bigger than a shadow should be. An old fish, grey-green, longer than your forearm, holding in the slow current with the smallest movements of her fins. Now and then she rises to take something from the surface, and the rings go out.",{e:"Big old female fish produce far more eggs, and bigger, healthier ones, than small fish do. Leave the old ones and the small ones. Take what you'll eat from a pool, and stop before it goes quiet."},{v:"She's been here longer than the path you came down. What do you do?"}],
  c:[["Reach for her","waters_lgrab",way('try')],["Stay, and let her be","waters_lstay",way('sit')]]},
 waters_lgrab:{art:'waters_low',t:["You lie down on the bank and ease your arm into the water, slow, slow. Cold to the elbow. Cold to the shoulder.","Your fingers are nearly under her when she is simply not there. No splash. A darker place in the water, going, and gone.","You lie there with your arm in the meadow water and your cheek in the mud, and laugh, a little.",{v:"She didn't run from you. She just didn't stay for it."}],
  c:[["Stay, and wait for her to come back","waters_lstay",way('sit')]]},
 waters_lwade:{art:'waters_low',t:["You roll up your trousers and step in. Mud to the ankle, cold to the knee. The current leans on your shins, gently, all the time, like an animal that wants you to move.","You don't move. After a while the leaning stops feeling like pushing. It's only the water going, and you, a place it goes around.","Something touches your calf. A fish, nosing at you the way it would nose at a willow root.","Scratched small on the jar's lid: a deer walking right past a tall shape with leaves on its head and its eyes shut.",{l:"THE DEER DOES NOT SEE PAPA. PAPA IS BEING A TREE."}],
  c:[["Be a root a while longer","waters_lstay",way('sit')]]},
 waters_lstay:{art:'waters_low',fx:s=>{s.waters_low=1},t:["You stay. The light goes down. The slow water carries the sky past you, a little darker every minute, and keeps none of it.","The old fish comes back and holds in the current an arm's length away. Her gills open and close, open and close, and without meaning to, your breath has slowed to match.","There's no lesson in it. Just the two of you, breathing, and the water going through both.","On the back of the drawing in the jar, in crayon:",{l:"The river is always leaving and it's always here. Like Papa."}],
  c:s=>[...(been(s,'waters_mdrop0')?[]:[["Go into the water","waters_mdrop0",ZO(930,722)]]),back("Walk back up to the yard")]},

 /* ---------- the deep pool and the ford ---------- */
 waters_pool0:{art:'waters_pool',where:'The deep pool',t:["Downstream, the creek drops over a lip of stone into a deep pool, dark in the middle, clear at the edges. Below the pool it spreads and runs shallow over clean gravel.","Across the tail of the pool, a line of flat stones, set there on purpose, a stride apart. On the biggest, scratched deep:",{l:"Use the ford. I mean it."},{v:"You need to get to the other side. How?"}],
  c:[["Cross on the stones","waters_pford",way('watch')],["Wade straight across","waters_pwade",way('try')],["Sit on the bank first","waters_psit",way('sit')]]},
 waters_pwade:{art:'waters_pool',t:["You go in where it looks shallow. It isn't. Two steps and the cold has you to the thigh, and the pull is stronger than it looked, and the bottom is going away under your feet.","You stop. You back out, slowly, one foot feeling for the last place the other foot was.","Back on the bank, shaking, you see what you nearly walked through: pale patches in the gravel at the tail of the pool, swept clean, each one a nest.",{e:"Brown trout spawn in fall, scrubbing nests called redds into clean gravel at the tail of a pool. Don't wade across redds."},{v:"The water was telling you. You just hadn't learned the words yet."}],
  c:[["Cross on the stones","waters_pford",way('watch')]]},
 waters_pford:{art:'waters_pool',fx:s=>{s.waters_ford=1},t:["You go stone to stone. Each is exactly a stride apart, the stride of someone not very tall, and none of them rocks.","Halfway over, you understand. Someone set these here after the deep water taught them something, and left the lesson in stone so the next one wouldn't have to learn it in the pool.","On the far bank, in a crack in the rock, a strip of paper rolled tight.",{l:"Under the water, it was the quietest I have ever been. I came back because there was bread to bake. Use the ford. I mean it."},{v:"Some teachers leave stones instead of words. Walk on them."}],
  c:[["Sit on the far bank","waters_psit",way('sit')],back("Walk back up to the yard")]},
 waters_psit:{art:'waters_pool',t:["You sit with your feet nearly in it. The water comes over the lip, drops, turns over itself in the pool, and goes on.","It is never the same water twice. It never stops being this pool.","You try to see the moment one becomes the other, where falling water becomes pool water becomes leaving water, and you can't. There's no seam. There's only going.",{v:"Watch long enough and you start to wonder which one you are. The water, or the pool."}],
  c:s=>[...(s.waters_ford?[]:[["Cross on the stones","waters_pford",way('watch')]]),...(been(s,'waters_mdrop0')?[]:[["Go into the water","waters_mdrop0",ZO(800,640)]]),back("Walk back up to the yard")]},

 /* ---------- become the water ---------- */
 waters_mdrop0:{art:'waters_mdrop',hid:1,d:0,t:["The water closes over you. Then there isn't an over. Then there isn't a you for it to close over.","Light comes down from somewhere above in long slow ribbons. Things drift: a speck of leaf, a glass-shelled creature turning like a slow coin, a thread of green.","You look for the edge of yourself, the place where you stop and the water starts.",{v:"There isn't one. There's only water, and some of it is paying attention."}],
  c:[["Rise toward the light","waters_mdrop1"],["Come back up","@from"]]},
 waters_mdrop1:{art:'waters_mcloud',hid:1,t:["The sun finds you at the surface, and you let go.","No splash. You just lift, too small to see, and so does a little of the pond around you, and the breath of every leaf on the slope, and the damp off the backs of the goats. All of it going up together, invisible, warm.","Higher, it gets cold. You find the others. You gather, and you are a cloud over the ridge, and you can see the whole valley, and you aren't looking at it from anywhere in particular.",{l:"Nothing leaves this place. It just changes clothes."}],
  c:[["Fall","waters_mdrop2"],["Come back down","@from"]]},
 waters_mdrop2:{art:'waters_msnow',hid:1,t:["The cold goes all the way in, and you become six arms of ice, each one the same and none of them alike, and fall.","You land on the high country with a sound smaller than a sound. More come down on top of you. You sleep. The whole winter is one long held breath, white and still.",{l:"The most productive thing you can do in winter is rest."}],
  c:[["Wake","waters_mdrop3"]]},
 waters_mdrop3:{art:'waters_msnow',hid:1,melt:1,t:["Sun. You loosen. You let go of your six arms and you're water again, and the ground opens, and you go down into the dark.","No one sees this part. Through crumbled stone, through roots, through cracks finer than a hair, so slowly that a year goes by like an afternoon.",{l:"Just because you don't see a change doesn't mean something incredible isn't happening underneath."},"Then up, from below, into a stone box on a hill, where the sand dances."],
  c:[["Go on down","waters_mdrop4"]]},
 waters_mdrop4:{art:'waters_mdrop',hid:1,d:2,t:["Down the pipe. Down the creek, loud and bright. Turned aside at the headgate by a board someone set just so. Along the ditch, past the willows, into the roots of a garden bed and up a stem into a leaf, out into the air, back down as dew.","Into a cup. Into a pair of hands.","Into a mouth. Into a body walking across a yard at dusk, thinking it is a person and not a piece of weather.",{v:"You were never only watching the water. You were always some of it."}],
  c:[["Wake in your own body","@from"]]},

 /* ---------- the pond after dark (added to ch1's pond) ---------- */
 waters_pondd:{art:'water',t:["You stay. The stag is gone and the pond takes its picture back, smoothing it out.","The frogs start up, then the crickets, and the first stars come out on the water before they come out in the sky.","Your breath goes slower. Each one goes out across the pond and comes back as mist.",{v:"Stay long enough and it gets hard to say which side of the water you're on."}],
  c:s=>[...(been(s,'waters_mdrop0')?[]:[["Go down into it","waters_mdrop0",ZO(800,640)]]),back()]},

 /* ---------- the night meadow ---------- */
 waters_night0:{art:'waters_night',where:'The meadow, at night',t:["You walk out past the barn into the high grass and lie down on your back.","The ground is cold through your shirt, and the sky is everything. More stars than dark between them. The pale river right across the middle, from one edge of the world to the other.",{v:"How do you want to meet it?"}],
  c:[["Count them","waters_ncount",way('try')],["Find the still point","waters_nstill",way('watch')],["Let it be too big","waters_nbig",way('sit')]]},
 waters_ncount:{art:'waters_night',t:["You start in one corner. Eleven, twelve. You lose your place at forty and start again. At ninety you notice there are stars between the stars, and stars between those.","You laugh out loud in the dark, and an owl answers, which makes you laugh more.",{v:"Good. Now you've met it the way everyone does. By giving up."}],
  c:[["Stop counting","waters_nbig",way('sit')],["Find the still point","waters_nstill",way('watch')]]},
 waters_nstill:{art:'waters_night',t:["You pick one bright star and watch it. Nothing happens. You watch longer.","Slowly, slowly, it moves, and all the others with it, the whole sky wheeling like the lid of a great pot around one place that doesn't move.","You find it. A modest star, not even the brightest. Everything turns around it all night, and it just stays.",{v:"Everything turning, and one place in you that has been watching the whole time."}],
  c:[["Rest there","waters_nbig",way('sit')]]},
 waters_nbig:{art:'waters_night',t:["You stop trying to do anything with it.","The sky gets bigger. Or you get smaller. Or the difference stops mattering. The ground holds your back and the dark holds your front, and you are something small and warm in between, with starlight landing in your eyes that left before there was a homestead, before there were hills.","For a while you forget your name. Nothing is missing.","A line comes to you, in someone else's handwriting, the way a tune does:",{l:"Last night I tried to remember who I was. Nobody came. It was the most peaceful thing I've ever felt."}],
  c:[["Watch a little longer","waters_nmeteor"]]},
 waters_nmeteor:{art:'waters_night',fx:s=>{s.waters_night=1},t:["A streak of light, low and silent, there and not.","You don't wish on it. You don't need anything. That surprises you more than the star did.","Far off, a coyote, then another, singing up the dark. A line you read somewhere comes back:",{l:"Everybody here is hungry for something. So, no villains."},{v:"Go in when you're ready. The sky will keep."}],
  c:[back("Walk back to the house in the dark")]}
};

/* ================= sound ================= */
const BEDS={
 waters_woods:k=>{k.wind(.07,640);k.birds(k.dusk*.7);k.crick(.03+.12*k.nt);if(k.nt>.3)k.owls(.04);
  k.every([9,22],()=>k.play(['wood_knock_1','wood_knock_2'],{v:.025,rate:k.R(1.5,1.9),pan:k.R(-.8,.8),w:.6,lp:2200}));
  k.every([16,40],()=>k.play('waters_crow_1',{v:.03,pan:k.R(-.9,.9),w:.7,lp:2500}))},
 waters_forage:k=>{k.wind(.06,560);k.birds(k.dusk*.5);k.crick(.06+.14*k.nt);k.loop('loop_trickle_1',.04,{pan:.6,lp:1600});
  k.every([6,16],()=>k.play('waters_bee_1',{v:k.R(.02,.05)*k.dusk+.005,pan:k.R(-.7,.7),w:.2}))},
 waters_bend:k=>{k.loop('loop_trickle_1',.1,{lfo:.06});k.wind(.05);k.birds(k.dusk*.6);k.crick(.05+.14*k.nt);k.frogs(.025,-.3,[3,9])},
 waters_ridge:k=>{k.wind(.17,640);k.noise('pink',{t:'highpass',f:2400,v:.02,lfo:[.11,.8]});k.crick(.03+.08*k.nt);
  k.every([25,60],()=>k.play('waters_crow_1',{v:.025,pan:k.R(-.9,.9),w:.8,lp:2000}));
  if(!k.S.waters_storm||k.n.season==2)k.every([18,40],()=>k.play(['waters_thunder_1','waters_thunder_2'],{v:.04,lp:420,w:.9,pan:.6}),6);
  if(k.n.season==4)return 4},
 waters_storm:k=>{k.wind(.2,420);k.loop('waters_rain_2',.05,{lp:1800,pan:.4});
  k.every([7,15],()=>k.play(['waters_thunder_1','waters_thunder_2'],{v:k.R(.08,.15),lp:900,w:.8,pan:k.R(-.6,.6)}),2);return 2},
 waters_rain:k=>{const r=k.n.k=='waters_rain0';k.loop('waters_rain_1',r?.16:.04,{lp:r?6000:2200});k.loop('loop_drips_1',.08,{w:.4});k.loop('loop_trickle_1',.12,{pan:-.3,lfo:.05});
  k.frogs(.03,-.2,[2,7]);k.birds(k.dusk*(r?.1:.5));k.every([20,45],()=>k.play('waters_thunder_2',{v:.03,lp:380,w:.9,pan:.8}))},
 waters_spring:k=>{k.loop('loop_trickle_1',.12,{lp:2200,pan:.2});k.loop('loop_drips_1',.05,{w:.5});k.wind(.04);k.crick(.05+.1*k.nt);
  k.every([4,10],()=>k.play(['waters_drip_1','waters_drip_2'],{v:k.R(.02,.05),pan:k.R(-.4,.4),w:.6,rate:k.R(.8,1.2)}))},
 waters_low:k=>{k.loop('loop_trickle_1',.07,{pan:-.4});k.frogs(.05,-.2,[1,5]);k.crick(.06+.15*k.nt);if(k.nt>.4)k.owls(.035);
  k.every([25,60],()=>k.play('heron_1',{v:.05,pan:k.R(.3,.9),lp:2500,w:.7}));k.every([6,16],()=>k.play(['plop_1','plop_2','plop_3'],{v:k.R(.04,.09),pan:k.R(-.7,.7),w:.5,rate:k.R(.7,1)}))},
 waters_pool:k=>{k.loop('loop_river_1',.3,{pan:-.2,lfo:.05});k.loop('loop_creek_1',.18,{pan:.3});k.wind(.05,700);k.owls(.03);
  k.every([8,20],()=>k.play('splash_1',{v:.03,rate:k.R(.6,.9),pan:k.R(-.5,.5),w:.6}))},
 waters_night:k=>{k.crick(.18);k.owls(.06);k.wind(.03,300);k.every([30,70],()=>k.play('waters_bloom_1',{v:.012,w:1,rate:k.R(.7,.9)}),20);return 4},
 waters_mdrop:k=>{k.hush(.07,460);k.hum(k.R(88,92),.01);k.every([1.2,3.5],()=>k.bub(k.R(.008,.02),k.R(-.7,.7)));k.every([5,12],()=>k.chime(k.R(.006,.012),k.R(-.8,.8)));return 3},
 waters_mcloud:k=>{k.hush(.05,700);k.hum(k.R(138,142),.007);k.wind(.03,900);k.every([3,8],()=>k.chime(k.R(.005,.01),k.R(-.8,.8),true));return 3},
 waters_msnow:k=>{k.hush(.05,900);k.hum(k.R(108,112),.008);k.every([2,6],()=>k.chime(k.R(.004,.009),k.R(-.8,.8)));if(k.n.melt)k.every([1.5,4],()=>k.bub(k.R(.006,.014),k.R(-.6,.6)));return 3},
 waters_mroot:k=>{k.hush(.07,200);k.hum(55,.012);k.crackle(4,.006,0,5000);k.every([4,9],()=>k.chime(k.R(.006,.012),k.R(-.7,.7),true));return 3},
 waters_mbody:k=>{k.hush(.06,300);k.hum(48,.014);k.every([5.6,6.4],()=>k.breath(.025,0),1);k.every([7,9],()=>k.pulse(.035),3);return 3}
};
const ONE={
 waters_woods0:k=>k.steps('grass',5,.6,.1),
 waters_wfeet:k=>{k.play('cloth_1',{v:.1});k.steps('grass',3,.8,.06)},
 waters_wear:k=>k.pulse(.04),
 waters_fpick:k=>k.play('tear_1',{v:.08,rate:1.3}),
 waters_fseed:k=>k.breath(.04,0,null,.2),
 waters_ftaste:k=>k.play('soft_1',{v:.06}),
 waters_bare:k=>k.play('crumble_1',{v:.12}),
 waters_leave:k=>{for(let i=0;i<4;i++)k.play(['bird_small_1','bird_small_2','bird_small_3'],{v:.07,at:1+i*.6,pan:k.R(-.6,.6),w:.4,rate:k.R(1.1,1.4)})},
 waters_ridge0:k=>k.steps('dirt',5,.55,.12),
 waters_y1:k=>k.play('waters_bloom_1',{v:.04,w:.9}),
 waters_storm0:k=>k.play('waters_thunder_1',{v:.12,lp:800,w:.8,at:.6}),
 waters_shail:k=>{k.steps('dirt',6,.35,.12);k.play('cloth_1',{v:.14,at:1.4});k.play(['waters_hail_1','waters_hail_2'],{v:.22,at:2.6})},
 waters_swatch:k=>{k.play(['waters_hail_1','waters_hail_2'],{v:.26,at:1.2});k.play('waters_thunder_2',{v:.12,lp:900,w:.8,at:.2})},
 waters_sfear:k=>{k.breath(.035,0,null,.2);k.play('waters_thunder_1',{v:.14,lp:700,w:.8,at:1})},
 waters_rain0:k=>k.play('waters_rain_2',{v:.12,w:.4}),
 waters_slid:k=>k.play('wood_light_1',{v:.12,rate:.7,w:.3}),
 waters_sclose:k=>k.play('wood_knock_1',{v:.1,rate:.6,w:.3}),
 waters_sdrink:k=>k.play('splash_1',{v:.12,rate:1.1,w:.3}),
 waters_sclear:k=>k.play('wood_light_1',{v:.1,rate:.9}),
 waters_hgfeel:k=>k.play('splash_2',{v:.08,rate:1.2,w:.3}),
 waters_lwade:k=>{k.play('splash_2',{v:.14,rate:.8});k.play('mud_1',{v:.1,at:.7})},
 waters_lgrab:k=>k.play('splash_1',{v:.12,rate:.7,at:2}),
 waters_pwade:k=>{k.play('splash_2',{v:.16,rate:.8});k.play('splash_1',{v:.12,at:.8})},
 waters_pford:k=>k.steps('stone',5,.6,.12),
 waters_mdrop0:k=>{k.bub(.04,-.3,null);k.bub(.03,.3,null,.2)},
 waters_mdrop2:k=>k.chime(.02,0,null),
 waters_nmeteor:k=>k.chime(.025,.3,null),
 waters_night0:k=>k.steps('grass',5,.6,.1)
};

/* ================= art and movement: vivid colour, layered motion, the dream =================
 A second pass painted over the scenes above. ADD lays static colour and light into the picture; MOV adds moving
 layers to LIVE: water that carries light, eyes in the bark that slowly widen, fireflies that fall into one pulse,
 frost that grows six ways at once. Only transform and opacity animate (plus one travelling dash for flowing water),
 through the engine's classes, so reduced motion and a hidden tab stop all of it. Particle counts halve on narrow
 screens. The storm itself stays real (calm level); after it, and at night, and in the small worlds, nature goes
 quietly strange. The words never name what the pictures do. */
const V={ember:'#ff9a3c',saffron:'#ffc15a',rosehip:'#e0526b',plum:'#5a2a6e',verd:'#2fa58a',lichen:'#bcd04a',aspen:'#f2c33a',glacier:'#8fd3ff',ultra:'#2b3aa8',teal:'#3fe0c5'};
const PN=k=>typeof innerWidth=='number'&&innerWidth<500?Math.max(1,Math.ceil(k/2)):k;
const DLv=()=>A.DL||0;
const rg=(id,col,o=.8)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"/><stop offset=".45" stop-color="${col}" stop-opacity="${f(o*.35)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
const lg=(id,stops,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const pool=(id,x,y,rx,ry,col,op,cls='')=>`<defs>${rg(id,col)}</defs><g opacity="${op}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"${cls?` class="${cls}"`:''}/></g>`;
const band=(id,y0,y1,col,op)=>`<defs>${lg(id,[[0,col,0],[.5,col,1],[1,col,0]])}</defs><rect x="0" y="${y0}" width="${A.W}" height="${y1-y0}" fill="url(#${id})" opacity="${op}"/>`;
const shaft=(id,x0,w0,x1,w1,y0,y1,col,op,cls='ray')=>`<defs>${lg(id,[[0,col,.9],[.5,col,.32],[1,col,0]])}</defs><g opacity="${op}"><path d="M${f(x0-w0/2)} ${y0}H${f(x0+w0/2)}L${f(x1+w1/2)} ${y1}H${f(x1-w1/2)}Z" fill="url(#${id})" class="${cls}"/></g>`;
const syncF=(seed,x0,x1,y0,y1,n,dur=5.6)=>{const r=A.rng(seed);n=PN(n);let o='';for(let i=0;i<n;i++){const x=f(x0+r()*(x1-x0)),y=f(y0+r()*(y1-y0)),d=i%3?f(r()*.6):f(r()*dur);
  o+=`<g class="mpulse" style="animation-duration:${dur}s;animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="13" fill="url(#lw)" opacity=".55"/><circle cx="${x}" cy="${y}" r="2.4" fill="#f7eab0"/></g>`}return o};
const cloudBand=(seed,y,n,col,op)=>{const r=A.rng(seed);let o=`<g class="cld" style="animation-delay:-${f(r()*90)}s">`;for(let i=0;i<n;i++)o+=`<ellipse cx="${f(r()*A.W)}" cy="${f(y+(r()-.5)*60)}" rx="${f(160+r()*220)}" ry="${f(14+r()*16)}" fill="${col}" opacity="${op}" filter="url(#soft)"/>`;return o+'</g>'};
const fly=(x,y,k,col,d)=>`<g class="drift" style="animation-duration:${d}s;animation-delay:-${f(d*.37)}s"><g transform="translate(${x} ${y}) scale(${k})"><g class="mbob" style="animation-duration:${f(d/7)}s"><path d="M0 0C-14 -18 -28 -10 -18 2C-26 10 -12 17 0 4C12 17 26 10 18 2C28 -10 14 -18 0 0Z" fill="${col}" opacity=".9"/><path d="M0 -6V8" stroke="#1a120c" stroke-width="2"/></g></g></g>`;
const iri=(id,cx,cy,rx,ry,op,w=3)=>`<defs>${lg(id,[[0,V.teal,1],[.25,V.glacier,1],[.5,'#b48cff',1],[.75,V.rosehip,1],[1,V.saffron,1]],1,1)}</defs><g opacity="${op}"><g class="mbreathe" style="animation-duration:9s"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="url(#${id})" stroke-width="${w}"/></g></g>`;
/* water carrying light: a bright dash travelling the length of a path */
const flow=(d,col,w,op,dur=12,dash='140 1560')=>`<g opacity="${op}"><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-dasharray="${dash}" class="dflow" style="animation-duration:${dur}s"/></g>`;
let WOODEYES=[];
const eyeLive=(list,col,max)=>list.slice(0,PN(max)).map(([x,y,w],i)=>`<g transform="translate(${f(x)} ${f(y)})"><g class="${DLv()>=1?'dbl':'pulse'}" style="animation-delay:-${f(i*1.9)}s;animation-duration:${f(7+i%3*1.3)}s"><ellipse rx="${f(w*2.4)}" ry="${f(w*1.2)}" fill="${col}" opacity=".14"/><ellipse rx="${f(w*1.1)}" ry="${f(w*.36)}" fill="${col}" opacity=".4"/></g></g>`).join('');
const RIVER='M180 540C260 580 360 600 470 640S620 700 700 740C760 770 860 790 1000 800S1300 840 1600 860';
const THREADS=['M120 600C220 660 300 700 520 760S760 820 820 840','M420 590C500 650 620 690 700 760S800 820 820 840','M820 600C840 680 800 760 820 840','M1300 600C1200 680 1040 760 940 820S860 840 820 846'];
const rainbow=(cx,cy,R,op)=>`<g opacity="${op}" fill="none">${[V.rosehip,V.ember,V.saffron,V.lichen,V.verd,V.glacier,V.ultra].map((c,i)=>`<path d="M${cx-R+i*9} ${cy}A${R-i*9} ${R-i*9} 0 0 1 ${cx+R-i*9} ${cy}" stroke="${c}" stroke-width="9"/>`).join('')}</g>`;

const ADD={
 waters_woods:(s,n)=>band('waters_xb1',0,330,V.ultra,.22)+band('waters_xb2',380,560,V.rosehip,.16)+pool('waters_xp1',860,330,320,300,V.saffron,.26)+pool('waters_xp2',230,900,260,90,V.verd,.4)+pool('waters_xp3',1320,910,260,90,V.verd,.4)+pool('waters_xp4',820,760,260,120,V.lichen,.14),
 waters_forage:(s,n)=>pool('waters_xp5',760,480,760,180,V.saffron,.32)+band('waters_xb3',0,300,V.ultra,.2)+`<defs>${lg('waters_xg1',[[0,V.lichen,.6],[1,V.verd,.2]])}</defs><path d="M0 520Q500 470 1000 520T1600 560V900H0Z" fill="url(#waters_xg1)" opacity=".2"/>`+pool('waters_xp6',382,740,60,60,V.saffron,.5)+pool('waters_xp7',1350,812,240,50,V.glacier,.25),
 waters_bend:(s,n)=>band('waters_xb4',400,560,V.rosehip,.24)+pool('waters_xp8',840,750,820,70,V.saffron,.22)+pool('waters_xp9',560,640,320,180,V.plum,.3)+pool('waters_xp10',150,800,300,90,V.verd,.3),
 waters_ridge:(s,n)=>{const se=n.season||0;return band('waters_xb5',-40,300,V.ultra,.26)+band('waters_xb6',360,520,se==4?V.glacier:se==1?V.lichen:V.rosehip,.26)+`<defs>${lg('waters_xg2',[[0,V.plum,0],[1,V.plum,.55]])}</defs><rect y="620" width="${A.W}" height="280" fill="url(#waters_xg2)" opacity=".5"/>`+(se==3?pool('waters_xp11',800,620,800,120,V.aspen,.22):se==1?pool('waters_xp11',800,640,800,140,V.lichen,.2):'')+`<path d="${RIVER}" stroke="${V.glacier}" stroke-width="10" fill="none" opacity=".12"/>`},
 waters_storm:(s,n)=>pool('waters_xp12',1100,300,520,240,V.ember,.18)+band('waters_xb7',420,520,V.rosehip,.2)+`<defs>${lg('waters_xg3',[[0,V.plum,0],[1,V.plum,.6]])}</defs><rect y="380" width="${A.W}" height="120" fill="url(#waters_xg3)" opacity=".45"/>`,
 waters_rain:(s,n)=>(n.k=='waters_rain0'?'':rainbow(560,600,520,.12))+pool('waters_xp13',800,700,820,200,V.verd,.16)+band('waters_xb8',380,540,V.saffron,.18),
 waters_spring:(s,n)=>pool('waters_xp14',810,560,260,90,n.k=='waters_slid'?V.glacier:V.verd,n.k=='waters_slid'?.4:.24)+pool('waters_xp15',420,700,360,140,V.verd,.3)+pool('waters_xp16',1200,680,300,120,V.verd,.26)+band('waters_xb9',0,260,V.ultra,.22),
 waters_low:(s,n)=>band('waters_xb10',420,560,V.rosehip,.24)+pool('waters_xp17',800,712,820,70,V.saffron,.2)+pool('waters_xp18',1350,860,300,90,V.verd,.3),
 waters_pool:(s,n)=>pool('waters_xp19',800,560,220,140,V.glacier,.3)+pool('waters_xp20',800,660,360,90,V.verd,.3)+band('waters_xb11',0,300,V.ultra,.26),
 waters_night:(s,n)=>band('waters_xb12',0,380,V.ultra,.3)+band('waters_xb13',640,820,V.plum,.35),
 waters_mdrop:(s,n)=>{const d=n.d||0;let o=A.lightLines(611,3,200,820,d==2?[V.saffron,V.rosehip,V.lichen]:[V.glacier,V.teal,'#b48cff'],.45,1.8)+iri('waters_xi1',800,450,700,400,.3,2.4)+pool('waters_xp23',800,120,700,160,d==2?V.saffron:V.teal,.22);
  if(d==2)o+=A.phyllo(800,450,260,120,[V.saffron,V.rosehip,'#fff4dc'],.2);return o},
 waters_mcloud:()=>A.kaleido(`<circle cx="800" cy="250" r="9" fill="none" stroke="#fff6e8" stroke-width="2"/><circle cx="800" cy="170" r="5" fill="#ffe2b0"/><path d="M800 300V200" stroke="#ffe2b0" stroke-width="1.2" opacity=".6"/>`,8,800,450)+A.lightLines(612,2,300,800,[V.saffron,'#b48cff'],.25,1.4),
 waters_msnow:(s,n)=>n.melt?A.fractal(613,800,60,140,90,6,V.glacier,2.4,.35,24)+A.lightLines(614,2,400,860,[V.glacier,V.teal],.3,1.6)
   :A.kaleido(A.fractal(615,800,420,110,-90,5,'#e8f6ff',2,.5,34),6,800,420,false)+iri('waters_xi2',800,420,300,300,.3,2),
 waters_mroot:(s,n)=>{const d=n.d||0;let o=[[390,692,1.6],[1140,632,1.1],[810,584,.7]].map(([x,y,k],i)=>A.fractal(616+i,x,y,f(70*k),90,5,i%2?V.teal:V.saffron,2,.4,30)).join('');
  if(d>=1)o+=A.fractal(619,1180,700,60,90,5,V.lichen,2,.45,28);return o+pool('waters_xp21',800,700,700,180,V.verd,.18)},
 waters_mbody:(s,n)=>A.fractal(620,430,170,110,90,6,'#b8d8a0',2.4,.35,22)+A.fractal(621,1170,170,110,90,6,'#b8d8a0',2.4,.35,22)+A.lightLines(622,3,160,860,[V.glacier,V.teal,V.saffron],.28,1.6)
};

const MOV={
 waters_woods:(s,n)=>shaft('waters_xs1',710,100,910,180,0,720,V.saffron,.16)+eyeLive(WOODEYES,DLv()>=1?V.glacier:'#f0e8e0',7)+(DLv()>=1?A.lightLines(623,2,740,890,[V.saffron,V.teal],.32,1.6):'')+(n.k=='waters_mush'?A.fractal(624,1150,800,70,90,5,V.saffron,2,.5,30)+A.breathe(1150,776,80,V.saffron,2,.3):'')+(n.k=='waters_wfeet'?A.breathe(820,860,120,V.lichen,2,.24):''),
 waters_forage:(s,n)=>`<g class="wind">${A.grass(625,820,900,PN(200),'#1a2414',26,70,2)}</g>`+fly(700,620,1,V.saffron,40)+fly(1200,660,.8,V.glacier,46)+fly(420,700,.9,V.rosehip,52)+motes(626,500,620,560,700,PN(8),'#ffffff'),
 waters_bend:(s,n)=>A.leaves(627,PN(10),300,1400,420,[V.aspen,V.rosehip,V.ember])+A.shimmer(628,0,1600,710,790,PN(14),V.saffron)+cloudBand(629,330,3,'#e0b8c8',.14)+(DLv()>=1?A.biolum(630,PN(8),400,1400,380,560,[V.rosehip,V.saffron],.9):''),
 waters_ridge:(s,n)=>{const se=n.season||0;let o=flow(RIVER,'#f4fbff',3,.7,16)+cloudBand(631,280,4,se==4?'#e8eef8':'#e8c8d0',.14)+`<g class="drift" style="animation-duration:70s">${bird(700,220,1.6,'#15121d')}</g>`;
  if(se==4)o+=A.snow(632,PN(20),0,1600);if(se==3)o+=A.leaves(633,PN(10),0,1600,500,[V.aspen,V.ember,V.rosehip]);if(DLv()>=2)o+=A.breathe(910,770,160,V.glacier,3,.25);return o},
 waters_storm:(s,n)=>cloudBand(634,500,5,'#3a3048',.35)+`<g opacity=".5">${pool('waters_xp22',1150,460,360,180,'#fff2dc',1,'mpulse')}</g>`+(n.k=='waters_sfear'?A.breathe(800,700,160,V.glacier,2,.2):''),
 waters_rain:(s,n)=>`<g>${THREADS.map((d,i)=>flow(d,'#f4fbff',3,.75,9+i*2)).join('')}</g>`+(n.k=='waters_rain0'?'':`<g class="lbr">${rainbow(560,600,520,.1)}</g>`)+A.shimmer(635,100,1320,600,840,PN(10),V.glacier)+(DLv()>=2?A.bloom(820,852,220,V.glacier,.3):''),
 waters_spring:(s,n)=>A.mist(500,.08,636,'#d8f0e0')+syncF(637,200,1500,560,860,6,6)+(n.k=='waters_slid'?A.rips(638,[[740,568,30],[820,574,40],[900,566,30]],'#e8f6ff')+(DLv()>=2?A.breathe(815,566,140,V.glacier,3,.3):''):''),
 waters_low:(s,n)=>A.mist(660,.1,639,'#d8d0e8')+`<g class="wind">${sedge(640,600,1200,830,PN(80),'#141812',60)}</g>`+A.shimmer(641,0,1600,660,790,PN(12),V.saffron)+(DLv()>=2?A.breathe(930,722,120,V.teal,2,.25):''),
 waters_pool:(s,n)=>motes(642,700,900,480,620,PN(12),'#f0f6ff')+A.mist(560,.1,643,'#e0e8f4')+flow('M800 520V650',V.glacier,10,.3,4,'40 160')+(DLv()>=2?A.lightLines(644,2,600,880,[V.glacier,V.teal],.3,1.6):''),
 waters_night:(s,n)=>syncF(645,100,1500,640,860,10,5.6)+`<g class="wind">${A.grass(646,860,900,PN(120),'#05070a',60,170,2.4)}</g>`+(n.k=='waters_nbig'?A.meteor(1200,120,9,21):'')+(DLv()>=2?A.breathe(1040,230,120,V.glacier,3,.25):''),
 waters_mdrop:(s,n)=>A.breathe(800,450,220,(n.d||0)==2?V.saffron:V.glacier,3,.22)+A.biolum(647,PN(12),100,1500,200,860,(n.d||0)==2?[V.saffron,V.rosehip,V.lichen]:[V.teal,V.glacier,'#b48cff'],1),
 waters_mcloud:()=>A.breathe(1250,170,160,V.saffron,2,.25)+`<g class="mspin" style="animation-duration:240s">${A.kaleido('<circle cx="800" cy="120" r="3" fill="#fff6e8"/>',12,800,450)}</g>`,
 waters_msnow:(s,n)=>n.melt?A.biolum(648,PN(10),300,1300,500,880,[V.glacier,V.teal],1):A.breathe(800,420,200,V.glacier,3,.3),
 waters_mroot:(s,n)=>A.lightLines(649,(n.d||0)>=1?3:2,320,860,[V.saffron,V.teal,V.lichen],.35,1.8)+A.biolum(650,PN(12),200,1400,300,880,[V.saffron,V.teal,V.lichen],1),
 waters_mbody:(s,n)=>A.breathe(430,430,200,V.lichen,2,.2)+A.breathe(1170,430,200,V.lichen,2,.2)+flow('M800 -20C760 150 860 300 800 450S740 750 800 920',V.saffron,4,.6,10)
};
for(const k in ADD){const b=ART[k],x=ADD[k];ART[k]=(s,n)=>{WEYES=[];let o;try{o=b(s,n)}finally{if(k=='waters_woods')WOODEYES=WEYES;WEYES=null}return o+x(s,n)}}
for(const k in MOV){const b=LIVE[k],x=MOV[k];LIVE[k]=(s,n)=>(b?b(s,n):A.LDEF)+x(s,n)}
function motes(seed,x0,x1,y0,y1,n,col){return A.motes(seed,x0,x1,y0,y1,n,col)}

/* dream levels per node: art metadata only. The storm stays real; stillness, night and thresholds go luminous;
   the still point under the stars and the small worlds go furthest. Never two level 3 pages in a row outside a small world. */
const DREAMS={waters_woods0:1,waters_wlook:1,waters_wants:0,waters_wfeet:2,waters_wask:1,waters_wear:2,waters_mush:2,
 waters_clear:1,waters_fone:1,waters_fseed:1,waters_fask:1,waters_bend:1,waters_leave:1,
 waters_ridge0:1,waters_rwind:1,waters_rsit:2,waters_ridge1:1,waters_y1:1,waters_y2:0,waters_y3:1,waters_y4:1,waters_y5:2,
 waters_storm0:0,waters_shail:0,waters_swatch:0,waters_sfear:1,waters_rain0:1,waters_safter:2,
 waters_spring0:1,waters_slid:2,waters_sclear:1,waters_sdrink:1,waters_hgate:1,waters_hgfeel:2,
 waters_low0:1,waters_lup:1,waters_lstay:2,waters_pool0:1,waters_psit:2,waters_pondd:2,
 waters_night0:2,waters_ncount:1,waters_nstill:3,waters_nbig:2,waters_nmeteor:2};
for(const k in DREAMS)if(N[k])N[k].dream=DREAMS[k];

/* ================= ways in, and the night summary ================= */
const once=(id,label,node,fx)=>s=>been(s,node)?[]:[[label,node,fx]];
HS.register({id:'waters',nodes:N,art:ART,live:LIVE,hotspots:HOTS,beds:BEDS,oneshots:ONE,
  dream:{waters_storm:0},
  micro:['waters_mdrop','waters_mcloud','waters_msnow','waters_mroot','waters_mbody'],
  quiet:['waters_mroot0','waters_mroot1','waters_mroot2','waters_mbody0','waters_mbody1','waters_mbody2','waters_mdrop0','waters_mdrop1','waters_mdrop2','waters_mdrop3','waters_mdrop4','waters_y1','waters_y2','waters_y3','waters_y4','waters_mush'],
  skilled:['waters_fone','waters_sclose','waters_pford','waters_shail','waters_hgfeel','waters_lstay'],
  places:[['The woods and the ridge','waters_woods0']],
  outdoor:['waters_woods','waters_forage','waters_bend','waters_ridge','waters_storm','waters_rain','waters_spring','waters_low','waters_pool','waters_night'],
  soft:['waters_woods','waters_forage','waters_bend','waters_rain','waters_spring','waters_low','waters_night'],
  hooks:{
   yard:s=>{
    if(!been(s,'waters_storm0')&&s.visits>=1&&s.visits<=2)return["Watch the clouds building over the ridge","waters_storm0"];
    if(!been(s,'waters_spring0')&&s.visits>=1&&s.visits<=3)return["Walk up to the spring behind the house","waters_spring0"];
    if(!been(s,'waters_night0')&&s.visits>=3)return["Lie down in the meadow under the stars","waters_night0"];
    return null},
   yardText:s=>!been(s,'waters_storm0')&&s.visits==1?"Over the high country, clouds are stacking up, white and tall.":null,
   nightfall:s=>{
    if(s.waters_night)return "You lay in the meadow and forgot your name for a while, and nothing was missing.";
    if(been(s,'waters_mdrop4'))return "Somewhere a little of the water that was you is going on down the valley without you, and that's all right.";
    if(been(s,'waters_mbody0'))return "From the ridge you saw the whole valley as one body. It's still breathing out there in the dark.";
    if(s.waters_low)return "Down in the low meadow, the old fish holds in the dark current, breathing.";
    if(s.waters_storm)return s.waters_cloth?"The garden sleeps under its white cloth, safe, because you ran.":"The beds lie flattened by the hail. Wait a few days, the land says, before you decide what's dead.";
    if(s.waters_spring)return "Up the hill, under a heavy lid, the spring keeps on in the dark.";
    if(s.waters_ford)return "Your feet still remember the stones of the ford, a stride apart.";
    if(been(s,'waters_woods0'))return "Your feet still remember the woods.";
    return null},
   choices:{
    creekup:once(0,"Keep climbing, into the aspen","waters_woods0"),
    creekfelt:once(0,"Go downstream to the deep pool","waters_pool0"),
    gateleave:once(0,"Walk the ditch down to where it ends","waters_low0"),
    gateup:once(0,"Sit with the headgate a while","waters_hgate"),
    ditchread:once(0,"Climb to the spring that feeds the house","waters_spring0"),
    drinksmell:once(0,"Find where the house water comes from","waters_spring0"),
    stagpond:once(0,"Stay by the water as it gets dark","waters_pondd"),
    pondsky:s=>been(s,'waters_mdrop0')?[]:[["Go down into it","waters_mdrop0",ZO(800,640)]]
   }
  }
});
})();
