/* Region C (prefix c_): water, ditch, creek, house and cellar.
   Built on regions/a_opening.js's shape (read PLUGIN.md). Everything here is done with the hands, or by holding still.

   Places: c_pond (water), c_ditch (ditch, the headgate), c_creek (creek, the cairn stone, barefoot), c_spring (the spring
   box, cold), c_low (the low meadow, floods), c_pool (the ford), c_bend (the old fruit trees), c_night (the night meadow),
   c_storm and c_rain (the summer hail), c_house (outside), c_front (the front room: lamp, letter, bed, the settling jar),
   c_cellar (salt, lime, the lantern, bins, the back door), c_deep (behind the back door), c_door (the little door, ch2+).
   Worlds: c_drop (the water cycle), c_body (the land as one body), c_jar (a jar of settling earth), c_ink (inside the ink).
   Visitors: the heron (creek, the low meadow when flooded; a journey), the toad (spring: sits on the cold seep), the trout
   (pool), the moth (front room, only while the lamp is lit).
   Puzzles: the headgate and the side ditch (water to the garden without flooding the low field), carrying water in A's
   bucket (st 'full'), the boots and the creek stone (piece 2), the lamp (lit, low, out) and the light on the hill,
   the letter and its ink, the spring box (lid, seep, the note under the stone), the ford, the jar of earth (shake it,
   let it settle, lean in), the cellar (lantern, salt, lime, bins, the back door that only C's key opens), the hail.
   Public flags owned here: lamp, water. Handoffs: a_bucket st 'full' is water; c_salt, c_lime for A and D;
   c_cellarkey (given by D's compost) opens the back of the cellar; d_potatoes and d_kraut are taken into the cellar.

   POLISH contracts used here (see POLISH.md section 1; all optional, the engine tolerates them missing):
   C1/C2 guide(s,o): the first loop at the pond and the ditch, second person, hint (observation) then hint2 (the act);
         returns null off c_ places, and sets s.c_loop1 (through hooks.act) once the side ditch waters the garden.
   C4 sleepAt:['c_front.bed'].  C5 season read through BL.season when the engine has it.  C7 vname on the wheel and
   other things whose verbs need a plain name.  C14 camY on c_cellar.  C13 the creek and lintel marks write a margin
   note the first time a mark is found.  Dark interiors get their own light (lamp, stove, door crack, light shaft). */
(()=>{
const {q,qs,hotT}=BL,A=HS.art,f=A.f;
const hT=(a,id,two)=>()=>hotT(a,id,two);
const ART0=HS.ART;
const gate=s=>s.c_gate==null?1:s.c_gate;
const chapN=s=>{const c=String((s&&s.chap)||'ch1');return c=='ch1'?1:(+c.replace(/\D/g,'')||1)};
const night=s=>(s.ticks||0)>=12, late=s=>(s.ticks||0)>=6;
const sea=s=>{try{return BL.season?BL.season(s):(s.season||'fall')}catch(e){return s.season||'fall'}};
const winter=s=>sea(s)=='winter', summer=s=>sea(s)=='summer';
const WATERS=['c_pond','c_ditch','c_creek','c_pool','c_bend','c_low','c_spring','c_night','b_woods'];
const P=k=>window.__blend.PLACES[k];
const lampOn=s=>!!s.lamp;
const hillOn=s=>!s.lamp&&!!s.c_lampOut&&late(s);
const cloth=s=>!!(s.d_cloth||s.d_clothUp||s.d_hailCloth||s.d_hailcloth||s.d_hail);
const pages=s=>{s.pages=s.pages||[];return s.pages};
const markNote=(s,i)=>{s.marks=s.marks||[];if(s.marks.includes(i))return;const first=!s.marks.length;s.marks.push(i);
  setTimeout(()=>{try{BL.note(first?'the little cairn again. a piece of something':'another little cairn. another piece of the line')}catch(e){}},BL.instant?0:900)};
/* a pressed page found: kept as a number in sec_pg (the Found count) and by its story node in pages, as A and D keep it */
const addPage=n=>s=>{if(!pages(s).includes('sec_pg'+n))s.pages.push('sec_pg'+n);s.sec_pg=s.sec_pg||[];if(!s.sec_pg.includes(n))s.sec_pg.push(n)};
const spring=s=>sea(s)=='spring',fall=s=>sea(s)=='fall';
const pg=(s,n)=>(s.sec_pg||[]).includes(n)||pages(s).includes(n)||pages(s).includes('sec_pg'+n);
/* A keeps its pages by node name only: copy them into the Found count once (harmless when A does it too) */
const syncPages=s=>{for(const x of pages(s)){const m=/^sec_pg(\d)$/.exec(String(x));if(m){s.sec_pg=s.sec_pg||[];if(!s.sec_pg.includes(+m[1]))s.sec_pg.push(+m[1])}}};
/* MYSTERY contracts (MYSTERY.md section 5), every one optional: the questions, the goals engine, the weather */
const ask=id=>{try{if(BL.ask&&!(BL.asked&&BL.asked(id)))BL.ask(id)}catch(e){}};
const answer=id=>{try{if(BL.answer&&!(BL.answered&&BL.answered(id)))BL.answer(id)}catch(e){}};
const API=()=>typeof BL.goal=='function';
const read=id=>{try{return BL.read(id)}catch(e){return false}};
/* in chapter four on, Take has faded from the fan: what the year asks for is asked for, not taken */
const tv=s=>chapN(s)>=4?'ask':'take';
/* the word that lowers the headgate board: make, until making fades from the hands */
const lowerV=s=>chapN(s)>=4?'release':'make';
function wheelVerbs(s){const t=(window.__blend.THINGS||{})['c_ditch.wheel'];if(!t)return;const v=lowerV(s),o=v=='make'?'release':'make';
  if(!t.verbs[v]){t.verbs[v]=t.verbs[o];delete t.verbs[o]}}
/* the weather: C plans the hail (s.wx) early in chapter three; the day before, the sky warns */
const wxToday=s=>!!s.wx&&s.wx.day==s.day&&s.wxDone!=s.wx.day;
const wxEve=s=>!!s.wx&&s.wx.day==s.day+1&&late(s);
const wxWarn=s=>wxToday(s)||wxEve(s);
/* what is still out under the sky, from every region that declares a part (B's hens and hay come in when T2 lands) */
function wxParts(s){const out=[];try{if(typeof BL.wx=='function'){const w=BL.wx();if(w&&w.ready){for(const[k,v]of Object.entries(w.ready))out.push({k,ok:!!v,ph:null});(w.exposed||[]).forEach((p,i)=>{const o=out.filter(x=>!x.ok)[i];if(o)o.ph=p});return out}}}catch(e){}
  for(const m of Object.values(window.__blend.REGIONS)){const h=m.weather&&m.weather.hail;if(!h||!h.ready)continue;
    for(const[k,f]of Object.entries(h.ready)){let ok=true;try{ok=!!f(s)}catch(e){}out.push({k,ok,ph:(h.exposed||{})[k]||null})}}
  return out}
const wxExposed=s=>wxParts(s).filter(p=>!p.ok);

/* ---------------- icons ---------------- */
const IC={
 check:`<rect x="-40" y="-12" width="80" height="24" rx="3" fill="#8a6440"/><path d="M-36 -4H36M-36 5H30" stroke="#5a3e22" stroke-width="2" opacity=".6"/><rect x="-40" y="-12" width="8" height="24" fill="#6a4a2c"/>`,
 boots:`<path d="M-34 24V-14Q-34 -26 -22 -26H-12V10L8 14Q20 16 20 24Z" fill="#4a3424"/><path d="M2 24V-20Q2 -30 12 -30H22V6L36 10Q44 12 44 24Z" fill="#5a3e2a" transform="translate(-8 4)"/><path d="M-30 -18h14M-30 -10h14M-30 -2h14" stroke="#c8a878" stroke-width="2"/>`,
 salt:`<path d="M-26 -6C-30 22 -16 32 0 32S30 22 26 -6Z" fill="#e8e2d4"/><path d="M-26 -6Q0 -22 26 -6" fill="#d8d0c0"/><path d="M-6 -16Q0 -30 6 -16" stroke="#b8a888" stroke-width="3" fill="none"/>${[[-10,8],[6,14],[-2,22],[12,4]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.4" fill="#fff"/>`).join('')}`,
 lime:`<path d="M-24 -4C-28 22 -14 30 0 30S28 22 24 -4Z" fill="#c8c0b0"/><path d="M-24 -4Q0 -20 24 -4" fill="#f4f2ee"/><circle cx="-6" cy="-8" r="5" fill="#fff" opacity=".8"/>`,
 key:`<circle cx="-18" cy="0" r="13" fill="none" stroke="#b8a888" stroke-width="6"/><path d="M-5 0H34M24 0V10M32 0V8" stroke="#b8a888" stroke-width="6" stroke-linecap="round"/><circle cx="-24" cy="-6" r="3" fill="#fff" opacity=".6"/>`,
 lantern:st=>`<path d="M-14 -34Q0 -46 14 -34" stroke="#3a3030" stroke-width="4" fill="none"/><rect x="-20" y="-30" width="40" height="8" fill="#3a3030"/><rect x="-16" y="-22" width="32" height="40" rx="4" fill="${st=='lit'?'#ffd590':'#5a6878'}" opacity="${st=='lit'?.95:.6}"/>${st=='lit'?'<ellipse cx="0" cy="0" rx="7" ry="11" fill="#fff4d8"/>':''}<rect x="-20" y="18" width="40" height="10" fill="#3a3030"/>`,
 cherries:`${[[-12,6],[8,10],[0,-6],[16,-4],[-18,-8]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#3a0a18"/><circle cx="${x-3}" cy="${y-3}" r="2.4" fill="#c86a8a" opacity=".7"/>`).join('')}<path d="M0 -6Q4 -30 18 -36M8 10Q10 -20 18 -36" stroke="#4a5a2a" stroke-width="2" fill="none"/>`,
 water:`<path d="M-26 -18L-20 30H20L26 -18Z" fill="#7a4a2a"/><ellipse cx="0" cy="-18" rx="26" ry="7" fill="#7ab8d8"/><ellipse cx="-6" cy="-19" rx="10" ry="2.4" fill="#e8f6ff" opacity=".8"/><path d="M-24 -18C-24 -44 24 -44 24 -18" fill="none" stroke="#3a2a20" stroke-width="3"/>`
};
const ic=k=>(s,st)=>typeof IC[k]=='function'?IC[k](st):IC[k];

/* ---------------- art: wraps of the story's own, and one new painter ---------------- */
const ART={
 /* the ditch, with the board standing at the height the wheel has set */
 c_ditch:(s,n)=>ART0.ditch(s,{...n,k:gate(s)>=2?'gateup':'ditch'}),
 /* the heron's journey: the creek seen from above as one long animal lying down the valley */
 c_creekbody:(s,n)=>{const p=A.PAL.night,r=A.rng(331);
  let o=A.defs(p)+A.skyL(p,800,240)+A.stars(150,332,300)+A.ridge(333,280,60,p.far)+A.mist(300,.18,334)
   +`<path d="M0 300C420 280 1180 280 1600 300V900H0Z" fill="${A.mix(p.ground,p.far,.45)}"/>`+A.spruces(335,0,1600,316,26,'#0a0d14',.4)
   +`<defs><linearGradient id="cbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f8ff"/><stop offset=".5" stop-color="#9fe6ff"/><stop offset="1" stop-color="#6ab0d8"/></linearGradient></defs>`;
  const spine='M1380 300C1300 380 1180 400 1100 470S920 560 860 620S700 700 640 760S520 840 470 880';
  o+=`<path d="${spine}" stroke="#9fe6ff" stroke-width="44" fill="none" opacity=".12"/><path d="${spine}" stroke="url(#cbg)" stroke-width="10" fill="none" opacity=".85" stroke-linecap="round"/>`;
  /* ribs: the ditches going off into the fields */
  [[1100,470,-1],[980,540,1],[860,620,-1],[760,680,1],[640,760,-1]].forEach(([x,y,d],i)=>{o+=`<path d="M${x} ${y}q${d*80} ${20+i*6} ${d*190} ${10+i*10}" stroke="#bfe8ff" stroke-width="3" fill="none" opacity=".5"/>`});
  /* breath along the riffles */
  for(let i=0;i<9;i++){const t=i/8,x=1380-t*910,y=300+t*580;o+=`<circle cx="${f(x+(r()-.5)*30)}" cy="${f(y+(r()-.5)*20)}" r="${f(3+r()*3)}" fill="#e8f8ff" class="pulse" style="animation-delay:-${f(r()*4)}s" opacity=".7"/>`}
  o+=`<ellipse cx="470" cy="880" rx="120" ry="34" fill="url(#wat)" opacity=".9"/>`+A.house(720,430,.26,1,0)+A.LDEF+A.glow(1380,296,60,30,.6,'pulse');
  if(A.DL>=3)o+=A.lightLines(336,4,380,860,['#d8e6ff','#9fe6ff','#ffd27a'],.5,2);
  return o}
};

/* ---------------- draws ---------------- */
const D={
 lateral:s=>{const g=gate(s),run=!!s.water,wet=g>=2;
  return `<path d="M640 812C520 830 380 846 110 876" stroke="#1c1712" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M640 812C520 830 380 846 110 876" stroke="${run?'#9fd0f0':wet?'#4a6a7a':'#2a2620'}" stroke-width="${run?14:6}" fill="none" stroke-linecap="round" opacity="${run?.85:.6}"/>`
   +(s.c_check?`<g transform="translate(700 812) rotate(-8)"><rect x="-46" y="-10" width="92" height="22" rx="2" fill="#7a5638"/><path d="M-40 -2H40" stroke="#4a3220" stroke-width="2"/></g>`:`<path d="M664 796V828M736 790V826" stroke="#2a2018" stroke-width="6" opacity=".8"/>`)},
 spill:s=>gate(s)>=4?`<g opacity=".8"><path d="M1060 690C1120 700 1200 730 1300 800C1200 780 1120 760 1060 720Z" fill="#9fd0f0" opacity=".5"/>${[0,1,2].map(i=>`<path d="M${1080+i*30} ${700+i*8}q60 30 ${140+i*30} ${80+i*10}" stroke="#e8f4ff" stroke-width="2" fill="none" class="shim" opacity=".6"/>`).join('')}</g>`:`<path d="M1040 702q60 -10 130 2" stroke="#3a4a30" stroke-width="6" fill="none" opacity=".6"/>`,
 board:`<g transform="translate(300 540) rotate(12)"><rect x="-48" y="-10" width="96" height="20" rx="2" fill="#6a4a2c"/><path d="M-42 -2H42" stroke="#3a2818" stroke-width="2"/></g>`,
 branch:`<g transform="translate(1100 500) rotate(-8)"><path d="M-140 0C-60 -12 40 8 150 -6" stroke="#3a2a1c" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M-40 -4l-30 -30M40 2l26 -28M90 -2l40 -20" stroke="#3a2a1c" stroke-width="6" stroke-linecap="round"/></g><ellipse cx="1150" cy="530" rx="40" ry="10" fill="#2a2016" opacity=".7"/>`,
 lid:s=>s.c_lidOpen?`<rect x="660" y="530" width="300" height="30" rx="4" fill="#0a1c26"/><ellipse cx="810" cy="546" rx="120" ry="9" fill="#9fe6ff" opacity=".35" class="shim"/>${s.c_fouled?`<g fill="#8a6a2a">${[[700,544],[760,548],[860,542],[900,549]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="12" ry="4"/>`).join('')}</g>`:''}<g transform="translate(1010 590) rotate(16)"><rect x="-90" y="-12" width="180" height="22" rx="3" fill="#6a4e30"/><path d="M-90 -1H90" stroke="#3a2a1a" stroke-width="2"/></g>`:'',
 seep:`<ellipse cx="690" cy="716" rx="50" ry="12" fill="#9fe6ff" opacity=".18" class="pulse"/>`,
 doorOpen:`<path d="M990 670V500Q990 420 1070 420Q1150 420 1150 500V670" fill="#ffcc78" opacity=".8"/>`,
 bed:`<g transform="translate(1420 690)"><rect x="-170" y="-20" width="360" height="70" rx="10" fill="#3a2a1e"/>${['#9a2a2a','#e8dcc4','#2a3a6a','#9a2a2a','#e8dcc4'].map((c,i)=>`<rect x="${-160+i*70}" y="-34" width="70" height="40" fill="${c}" opacity=".85"/>`).join('')}<ellipse cx="-130" cy="-40" rx="44" ry="16" fill="#e8e0d0" opacity=".85"/><path d="M-170 50v40M180 50v40" stroke="#2a1c12" stroke-width="12"/></g>`,
 jar:s=>{const st=s.c_jarSt||'settled';return `<g transform="translate(1200 486)"><rect x="-20" y="-34" width="40" height="56" rx="7" fill="#c8d8e0" opacity=".35"/>${st=='settled'?`<rect x="-18" y="6" width="36" height="14" fill="#c8a868"/><rect x="-18" y="-2" width="36" height="8" fill="#8a7054"/><rect x="-18" y="-8" width="36" height="6" fill="#5a4a3a"/><rect x="-18" y="-28" width="36" height="20" fill="#c8b898" opacity=".35"/>`:st=='settling'?`<rect x="-18" y="2" width="36" height="18" fill="#a88a60"/><rect x="-18" y="-28" width="36" height="30" fill="#8a7054" opacity=".7"/>`:`<rect x="-18" y="-28" width="36" height="48" fill="#7a5e40" opacity=".95"/>`}<rect x="-22" y="-40" width="44" height="8" rx="2" fill="#5a4a3a"/></g>`},
 lampLow:s=>s.c_lampSt=='low'?`<rect width="1600" height="900" fill="#05030a" opacity=".42"/><circle cx="860" cy="560" r="5" fill="#ffd590"/>${A.LDEF}${A.glow(860,560,90,70,.45,'pulse')}`:'',
 salt:`<g transform="translate(520 790)"><path d="M-30 -30C-36 20 -24 36 0 36S36 20 30 -30Z" fill="#8a8478"/><ellipse cx="0" cy="-30" rx="30" ry="8" fill="#e8e2d4"/></g>`,
 lime:`<g transform="translate(630 800)"><path d="M-24 -20C-28 16 -18 28 0 28S28 16 24 -20Z" fill="#6a6660"/><ellipse cx="0" cy="-20" rx="24" ry="6" fill="#f4f2ee"/></g>`,
 lantern:`<g transform="translate(560 250)"><path d="M0 -60V-30" stroke="#2a2420" stroke-width="3"/><path d="M-12 -32Q0 -42 12 -32" stroke="#3a3030" stroke-width="3" fill="none"/><rect x="-16" y="-30" width="32" height="7" fill="#3a3030"/><rect x="-13" y="-23" width="26" height="34" rx="3" fill="#5a6878" opacity=".6"/><rect x="-16" y="11" width="32" height="8" fill="#3a3030"/></g>`,
 backDoor:s=>`<g transform="translate(1150 668)"><rect x="-62" y="-110" width="124" height="200" rx="10" fill="#120c0a"/><rect x="-54" y="-102" width="108" height="186" rx="8" fill="${s.c_backOpen?'#05040a':'#3a2818'}"/>${s.c_backOpen?'':`<path d="M-54 -50H54M-54 10H54M-18 -102V84M18 -102V84" stroke="#241810" stroke-width="3"/><circle cx="30" cy="18" r="5" fill="#0a0806"/>`}${winter(s)&&s.c_stripped?`<g stroke="#c8b8a0" stroke-width="2.4" opacity=".7"><path d="M-40 -70l16 40M-30 -74l16 40M-20 -72l16 40"/></g>`:''}${s.c_backOpen?A.LDEF+A.glow(0,0,60,90,.25,'pulse'):`<rect x="-14" y="-70" width="28" height="34" fill="#d8ccb0" opacity="${s.c_lanternHere||BL.has('c_lantern')&&BL.st('c_lantern')=='lit'?.85:.25}"/>`}</g>`,
 lanternGlow:s=>(BL.has('c_lantern')&&BL.st('c_lantern')=='lit')?`${A.LDEF}${A.glow(800,700,500,260,.35,'flick')}`:'',
 passage:s=>{const r=A.rng(77);let o=`<rect width="1600" height="900" fill="#1a120c"/><path d="M0 0H1600V900H0Z" fill="url(#cdp)"/><defs><radialGradient id="cdp" cx=".5" cy=".68" r=".62"><stop offset="0" stop-color="#846246"/><stop offset=".55" stop-color="#4e3922"/><stop offset="1" stop-color="#1e150e"/></radialGradient><linearGradient id="cdsh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4e2c0" stop-opacity=".7"/><stop offset="1" stop-color="#f4e2c0" stop-opacity="0"/></linearGradient></defs>`;
  /* a faint shaft of daylight down through a crack in the roof of the hill */
  o+=`<path d="M560 0H620L760 900H420Z" fill="url(#cdsh)" opacity=".42"/>`;
  o+=`<path d="M300 900L640 420H960L1300 900Z" fill="#241810" opacity=".8"/><path d="M640 420H960V180Q800 120 640 180Z" fill="#100a08"/>`;
  for(let i=0;i<26;i++){const x=r()*1600,y=r()*380;o+=`<path d="M${f(x)} ${f(y)}c${f((r()-.5)*80)} ${f(40+r()*60)} ${f((r()-.5)*120)} ${f(90+r()*80)} ${f((r()-.5)*60)} ${f(160+r()*120)}" stroke="#4a3424" stroke-width="${f(1.5+r()*4)}" fill="none" opacity=".75"/>`}
  /* one big root against the shaft, in silhouette */
  o+=`<g stroke="#1e130b" fill="none" stroke-linecap="round"><path d="M600 0C590 70 640 130 612 210S540 320 566 400" stroke-width="12"/><path d="M612 130C650 160 690 160 712 204" stroke-width="6"/><path d="M582 280C552 300 530 300 518 336" stroke-width="5"/></g>`;
  o+=`<defs><linearGradient id="cdfl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0a868" stop-opacity="0"/><stop offset="1" stop-color="#e0a868" stop-opacity="1"/></linearGradient></defs><rect y="560" width="1600" height="340" fill="url(#cdfl)" opacity=".15"/>`;
  o+=`<g transform="translate(800 640)"><rect x="-40" y="-58" width="80" height="104" rx="6" fill="#2a1c12"/><path d="M-40 -58H40" stroke="#5a4030" stroke-width="3"/>${A.LDEF}<path d="M-40 -56V46M40 -56V46M-38 46H38" stroke="#ffd8a0" stroke-width="2.4" opacity="${s.c_littleOpen?.9:.55}" class="pulse"/><circle cx="24" cy="0" r="3.4" fill="#0a0604"/></g>`;
  return o},
 flood:`<g opacity=".85"><path d="M0 740C300 700 700 720 1000 700S1400 690 1600 712V880H0Z" fill="#6a8aa8" opacity=".38"/>${[0,1,2,3].map(i=>`<path d="M${120+i*360} ${770+i%2*30}q90 -12 180 0" stroke="#e8f4ff" stroke-width="2" fill="none" class="shim" opacity=".5"/>`).join('')}</g>`,
 farPage:`<g transform="translate(1380 702)"><ellipse cx="0" cy="6" rx="46" ry="12" fill="#3a3a44"/><rect x="14" y="-6" width="22" height="12" fill="#e8dcc4" opacity=".9" transform="rotate(-10)"/></g>`,
 hill:`<g>${A.LDEF}${A.glow(930,418,30,22,.8,'pulse')}<circle cx="930" cy="418" r="3" fill="#ffe4a8"/></g>`
};

/* ---------------- the headgate: one board decides where the creek goes ---------------- */
function settle(s){const g=gate(s),garden=(!!s.c_check&&g>=2)||g>=4,flood=g>=4;
  if(garden)s.water=1;else delete s.water;
  if(flood){if(s.c_floodT==null)s.c_floodT=s.ticks}else delete s.c_floodT;
  return {g,garden,flood}}
const UPL={2:[q('gateup',0)],3:["Another turn. The ditch runs full to the lip, quick and dark, and the willows lean over it as if to look."],4:["One more turn.",q('gateup',1)]};
const DOWNL={3:["I give it back a turn. The water drops off the low place in the bank and goes back to being a ditch."],2:["Back a turn. The ditch settles a finger lower."],1:[q('gateup',2)],
  0:["I turn it all the way down. The board sits on the sill. Below it the ditch goes thin and talks to itself, and far off the pond goes quiet."]};
const SKILL=s=>{const f=settle(s);if(f.garden&&!f.flood&&!s.c_ditchSet){s.c_ditchSet=1;s.skilledPending='c_ditch';s.skills=s.skills||[];if(!s.skills.includes('c_ditch'))s.skills.push('c_ditch');
  if(!s.grip.pts.water)s.grip.pts.water=s.ticks+1;return ["Down the side ditch the dark line of wet goes on toward the garden, and nowhere else. The low place in the bank stays dry.","{note:just so}"]}return []};
const TURN_UP=[{if:s=>gate(s)>=4,say:"It won't turn further. The board is as high as the frame allows, and the ditch is roaring."},
  {say:s=>{s.c_gate=gate(s)+1;const L=UPL[s.c_gate].slice();return L.concat(SKILL(s))},sfx:['creak_3',{v:.12,rate:.7}],hint:true}];
const TURN_DOWN=[{if:s=>gate(s)<=0,say:"The board is down hard on the sill. There's nothing more to give back."},
  {say:s=>{s.c_gate=gate(s)-1;const L=DOWNL[s.c_gate].slice();return L.concat(SKILL(s))},sfx:['creak_3',{v:.12,rate:.6}],hint:true}];
const splitLook=s=>{const g=gate(s),c=!!s.c_check;
  if(g>=4)return "The side ditch runs full, and so does everything else.";
  if(g==0)return "Where a little side ditch leaves the main one, both are nearly dry.";
  if(c&&g>=2)return "Backed up behind the board, the water finds the mouth of the side ditch and goes in, all at once. A dark line of wet runs off toward the garden.";
  if(c)return "The board in the slot holds the water back. It rises, and stops a few fingers short of the side ditch's mouth. A puddle, no more.";
  if(g>=3)return "The ditch runs high enough that the side ditch drinks a little at its edge: a thin wet line that doesn't get far.";
  if(g==2)return "The water runs higher now. At the side ditch's mouth it takes a sip and gives it back.";
  return "A little side ditch leaves the main one here, heading off toward the garden. Its mouth sits a hand above the water. Two grooves are cut in the banks just below it, facing each other, empty."};

/* ---------------- water in A's bucket ---------------- */
const FILL=src=>[
 {if:s=>BL.st('a_bucket')=='full',say:"It's full already. Water slops over my wrist."},
 {if:s=>src=='pond'&&winter(s),say:"Ice at the edge, a hand thick, and the bucket skates on it. {note:the spring keeps running under the snow}"},
 {if:s=>!s.a_silt,say:"Something is packed hard in the bottom of it. It only takes a little, and the little goes brown."},
 {say:s=>[{pond:"I lean out from the bank and lower the bucket in. It fills heavy and green-smelling, a water beetle turning in it.",spring:"I hold the bucket under the pipe. It fills cold and clear, so cold the iron sweats.",creek:"I dip it in the current. It fills in one swallow and nearly pulls me in after it.",ditch:"I dip it below the headgate. The water is brown with silt, rich, the way a garden likes it.",low:"Slow water, warm on top. It fills with the sky in it."}[src],
   "{note:heavy now. carry it with both hands}"],state:{item:'a_bucket',to:'full'},sfx:['splash_2',{v:.1}],trace:'water',
  fx:s=>{s.c_waterFrom=src;s.c_carried=(s.c_carried||0)+1;if(winter(s))s.c_snowWater=1},hint:true}];
const POUR=[{if:s=>BL.st('a_bucket')=='full',say:"I tip it back. It goes home without a sound.",state:{item:'a_bucket',to:null}},{say:"Empty. I knock it on my knee."}];

/* ---------------- the lamp ---------------- */
const LIGHT=src=>[{if:s=>s.c_lampSt=='lit'||s.c_lampSt=='low',say:"It's burning already."},
 {say:s=>{const out=[];if(src=='match'){s.a_matchN=(s.a_matchN==null?3:s.a_matchN)-1;if(s.a_matchN<=0){BL.drop('a_matches');out.push("{note:the last match}")}}
   if(src=='coal')BL.drop('a_coal');if(src=='flame')BL.drop('a_flame');
   s.lamp=1;s.c_lampSt='lit';s.c_lampEver=1;
   return [q('lamp',0),q('lamp',1),q('lamp',2)].concat(s.c_lampLit?[]:[q('lamp',3)]).concat(out)},set:'c_lampLit',act:'lamp',hint:true}];
const DOWN=[{if:s=>s.c_lampSt=='lit',say:[q('hearth_lalow',0),q('hearth_lalow',1)],fx:s=>{s.c_lampSt='low'},letgo:'lamp'},
 {if:s=>s.c_lampSt=='low',say:s=>["I turn the little wheel the last of the way. The bead of gold goes out.",late(s)?"The room is the night's now. My eyes open to it slowly.":"The room goes grey and plain, and the window fills with the yard."],
  fx:s=>{s.c_lampSt='out';delete s.lamp;s.c_lampOut=1;if(s.vis&&s.vis.id=='c_moth'){s.vis.ph='leave';setTimeout(()=>{if(s.vis&&s.vis.id=='c_moth'){s.vis=null;BL.paint()}},1600);BL.write(["The moth lifts off the glass and goes out through the dark, looking for some other light."],{kind:'notice'})}}},
 {say:"Cold glass. The wick smells faintly of oil."}];

/* ---------------- the spring box: leaves, the branch, the lid, the loose stone ---------------- */
const LEAVES=[{if:s=>!!s.c_fouled,unset:'c_fouled',say:"I lift the leaves out one by one and fling them downhill, and wipe my hand on my knee.",hint:true},{say:"I put my hand in. So cold it's like being bitten, and so clear I can't see where the water starts."}];
const BRANCH=[{if:s=>!s.c_cleared,set:'c_cleared',say:s=>s.c_branchW?["I drag the branch off the soft ground and lay it in the snow below, where it can't do any harm.","My own prints go round the soft place now, not across it."]:[q('waters_sclear',1),q('waters_sclear',2)],letgo:'spring'},{say:"Nothing more to take off it. I leave it be."}];
const LIDSHUT=[{if:s=>!!s.c_lidOpen&&!!s.c_fouled,say:"Not yet. There are leaves in it."},
 {if:s=>!!s.c_lidOpen,unset:'c_lidOpen',say:s=>[q('waters_sclose',0)].concat(s.c_cleared&&winter(s)&&!s.c_crayon?["As the lid goes down, the loose stone at the corner rocks, and settles crooked."]:[]),
  fx:s=>{if(s.c_cleared){s.c_boxShut=1;if(!s.c_springKept){s.c_springKept=1;s.skilledPending='c_spring';s.skills=s.skills||[];if(!s.skills.includes('c_spring'))s.skills.push('c_spring')}}},hint:true},
 {say:"The lid is down. Heavy, and meant to be."}];
const STONE=[
 {if:s=>winter(s)&&!!s.c_boxShut&&!s.c_crayon,say:s=>{const L=["The stone rocks under my fingers and lifts. Under it, in a dry hollow pressed into the earth, a stub of white crayon, worn to the length of a thumb."];
   if(window.__blend.ITEMS.m_crayon&&!BL.give('m_crayon'))return L.concat(["My hands are full. I leave it in its hollow, and remember where."]);s.c_crayon=1;return L.concat(["{note:white. who draws with white?}"])},
  hint:true,sfx:['arc_stone_1',{v:.08}]},
 {if:s=>!!s.c_lidOnce&&!s.c_lidOpen&&!s.c_springNote,set:'c_springNote',say:[q('waters_sclose',1),{l:"Spring found. Keep the box clean, it keeps you. Gave him the loupe today. Engraved it myself."},q('waters_sclose',3)],sfx:['paper_1',{v:.12}]},
 {if:s=>!!s.c_springNote,say:"Just the stone now. I set it back square."},{say:"It doesn't want to come up while the box stands open. Or I don't want it to."}];

/* the light on the hill: only with my own lamp out, in the dark (the question it answers: m_q_light) */
function hillAnswer(s){if(s.c_hillAns)return;s.c_hillAns=1;answer('m_q_light')}
const DUSK=[
 {if:s=>fall(s)&&chapN(s)>=4&&!s.c_hillAns&&!late(s),say:["I sit at the window and let the evening come in. The glass goes blue, then grey, then it's the room's.","I light the lamp from the stove without thinking, the way I do every evening now, and turn it low. The flame sits small. The oil won't last the night."],
  fx:s=>{const n=6-(s.ticks||0);if(n>0)window.__blend.ticks(n);s.lamp=1;s.c_lampSt='low';s.c_lampEver=1;s.c_lampLit=1;setTimeout(()=>BL.paint(),20)},hint:true},
 {if:s=>!s.lamp&&late(s)&&!s.c_hillAns&&(fall(s)||!!s.c_lampOut),say:["I stay at the glass until my eyes stop looking for the room.","There. On the far hill, a small light. It doesn't flicker like fire. It doesn't move.","It has been there every night, behind my own."],
  fx:hillAnswer,letgo:'hill',pen:'slow',hint:true}];

/* the cellar is full when any three stores are in: potatoes in the sand, kraut on the cold shelf, apples on the trays, squash on the shelf */
function cellarCheck(s){if(s.c_cellarFull)return;if([s.c_binsN>0,!!s.c_kraut,!!s.c_applesIn,!!s.c_squashIn].filter(Boolean).length>=3){s.c_cellarFull=1;
  setTimeout(()=>{try{BL.note('full enough, for whoever comes next')}catch(e){}},BL.instant?0:900)}}

/* the turn of a chapter, seen from the water: the ditch dries over winter, the hail is planned, leaves get into the box */
function seasonTurn(s){const c=chapN(s);if(s.c_chapT===c)return;const prev=s.c_chapT;s.c_chapT=c;if(prev==null&&c==1)return;
 const se=sea(s);
 if(se=='spring'&&c==2){s.c_gate=1;delete s.c_check;delete s.c_ditchSet;delete s.water;if(!BL.has('c_check'))delete s.c_checkTaken;delete s.c_flooded;delete s.c_floodSeen}
 if(se=='summer'&&!s.wx)s.wx={kind:'hail',day:(s.day||1)+1};
 if(se=='winter'){s.c_fouled=1;s.c_branchW=1;delete s.c_cleared;delete s.c_boxShut;delete s.c_lidOpen}}
/* the night of the hail: what was ready held, what was not is lost, gently (one line in the morning) */
function stormNight(s){if(s.c_wxNight===s.day)return;s.c_wxNight=s.day;
 if(!s.c_stormed){s.c_stormed=1;s.c_stormAway=1;s.c_beds=cloth(s)?'safe':'shredded';try{HS.sfx('waters_thunder_2',{v:.1})}catch(e){}}
 const ok=gate(s)<=1;s.c_wxDitch=ok?'safe':'lost';if(!ok){s.c_flooded=1;s.c_floodT=s.ticks}
 if(typeof BL.wx!='function'){const H=(window.__blend.REGIONS.c.weather||{}).hail||{};s.c_wxLine=[s.day,((H.after||{}).ditch||[])[ok?0:1]]}}

/* ---------------- boots ---------------- */
const bootsOn=s=>{if(!s.c_bare)return [];if(BL.has('c_boots')){BL.drop('c_boots');delete s.c_bare;return ["I sit on a stone and lace my boots back on. My feet go deaf."]}
  if(!s.c_bootsLeft){s.c_bootsLeft=1;return ["My boots are somewhere behind me. I go on barefoot."]}return []};

/* ---------------- worlds: advance helpers ---------------- */
const DROPART=['waters_mdrop','waters_mcloud','waters_msnow','waters_msnow','waters_mdrop'];
const DROPL=[null,[q('waters_mdrop1',0),q('waters_mdrop1',1),q('waters_mdrop1',2),q('waters_mdrop1',3)],[q('waters_mdrop2',0),q('waters_mdrop2',1),q('waters_mdrop2',2)],
  [q('waters_mdrop3',0),q('waters_mdrop3',1),q('waters_mdrop3',2),q('waters_mdrop3',3)],[q('waters_mdrop4',0),q('waters_mdrop4',1),q('waters_mdrop4',2),q('waters_mdrop4',3)]];
const ADV=k=>({if:s=>(s.c_dropSt||0)==k,say:s=>{s.c_dropSt=k+1;return DROPL[k+1]},dream:k>=1?3:2,hint:true,fx:s=>setTimeout(()=>BL.sound(),50)});
const dropThing=(k,at,label,look)=>({at,label,when:s=>(s.c_dropSt||0)==k,look,verbs:{ask:ADV(k),stay:ADV(k),release:ADV(k),listen:{say:"No sound. Then a sound so small it is only the shape of one."}}});

/* ---------------- goals: the reason for every task (MYSTERY.md 2, contract 5.1) ----------------
   Each goal says what I need (need) and why (why, the pencil). Its step rings the next thing to touch; the step's own
   hint is what the hand would notice, hint2 (a second quiet spell) names the act. When the engine has its goals system
   (BL.goal), it picks today's goal and walks me to `at`; until then this region's guide does both. */
const seenT=(s,id)=>!!(s.seen&&s.seen[id]);
const isC=p=>/^c_/.test(p||'')&&!(P(p)||{}).world;
const atP=(s,pl,st)=>s.place==pl?st:{to:pl,hint:st.walk||null,hint2:'Go to '+lcw((P(pl)||{}).where||'it')+'.'};
const lcw=x=>String(x).replace(/^(The|A|An) /,m=>m.toLowerCase());
const potsAt=s=>['d_potatoes','d_potatoes2'].find(i=>s.items[i]&&Array.isArray(s.items[i].at)&&s.items[i].at[0]=='d_shed');
const STORES=s=>[s.c_binsN>0,!!s.c_kraut,!!s.c_applesIn,!!s.c_squashIn].filter(Boolean).length;
/* the ditch: the side ditch to the garden, the wheel, the short board (ch1 and spring) */
function ditchStep(s){
 const H=BL.has,g=gate(s);
 if(s.place=='c_pond')return {to:'c_ditch',hint:'Uphill, out of sight, water is moving.',hint2:'Follow the sound of water, uphill.'};
 if(s.place!='c_ditch')return {to:'c_ditch',hint:'Somewhere uphill, a ditch decides where the water goes.',hint2:'Go to the ditch.'};
 if(!read('c_flow')&&!seenT(s,'c_ditch.split'))return {t:'c_ditch.split',v:'read',say:'A little side ditch leaves here. Tap it.',hint:'A side ditch leaves the main one here, dry.',hint2:'Watch the water where the side ditch leaves.'};
 if(g>=4)return {t:'c_ditch.wheel',v:lowerV(s),hint:'Water is pouring over the low place in the bank.',hint2:'Lower the board a turn.'};
 if(g<2)return {t:'c_ditch.wheel',v:'open',hint:'The side ditch sits a hand above the water.',hint2:'Raise the board on the wheel, one turn.'};
 if(chapN(s)==1&&H('a_bucket')&&BL.st('a_bucket')!='full'&&s.a_silt&&!s.c_carried)return {t:'c_ditch.water',item:'a_bucket',hint:'Brown water under the board, rich with silt.',hint2:'Fill the bucket below the headgate.'};
 if(!s.c_check&&!H('c_check')&&!s.c_checkTaken)return {t:'c_ditch.board',v:tv(s),hint:'Something cut to a width lies in the willows.',hint2:'Take the short board from the willows.'};
 if(!s.c_check&&H('c_check'))return {t:'c_ditch.split',item:'c_check',hint:'Two grooves in the banks, facing each other, empty.',hint2:'Slide the short board into the grooves.'};
 return null}
/* the hail: lower the board, the cloth on the hoops; other regions' parts are theirs to lead */
function wxStep(s){
 if(!read('c_swallows')&&wxToday(s)&&(s.place=='c_house'||s.place=='c_pond'))return {t:s.place=='c_house'?'c_house.swallows':'c_pond.swallows',v:'read',hint:'The swallows are flying low over the grass.',hint2:'Watch the swallows.'};
 for(const p of wxExposed(s)){
  if(p.k=='ditch'){if(s.place!='c_ditch')return {to:'c_ditch',hint:'The headgate is up. Hail swells a creek in an hour.',hint2:'Go to the ditch and lower the board.'};
   return {t:'c_ditch.wheel',v:lowerV(s),hint:'The board is up. The low meadow will take whatever comes over.',hint2:'Lower the board a turn.'}}
  if(p.k=='garden'){if(BL.has('d_cloth'))return atP(s,'d_beds',{t:'d_beds.hoops',item:'d_cloth',hint:'The hoops are bare.',hint2:'Put the cloth over the hoops.',walk:'The hoops over the beds are bare.'});
   return atP(s,'d_shed',{t:'d_shed.cloth',v:tv(s),hint:'A roll of pale cloth under the bench. The label says hoops.',hint2:'Take the roll of cloth.',walk:'There was a roll of pale cloth in the seed shed.'})}}
 return null}
/* the lamp in the fall: let it go out, sit in the dark, look out */
function lampStep(s){
 if(s.place!='c_front')return {to:'c_front',hint:'The house. The lamp oil is low.',hint2:'Go into the front room.'};
 if(!late(s))return {t:'c_front.window',v:'stay',hint:'Dark is a while off yet. The window is still full of the yard.',hint2:'Stay at the window until dark.'};
 if(s.lamp&&!read('c_wick'))return {t:'c_front.lamp',v:'read',hint:'The flame is sitting very low.',hint2:'Look at the wick.'};
 if(s.lamp)return {t:'c_front.lamp',v:chapN(s)>=4?'release':'take',hint:'The flame sits on the wick like a bead.',hint2:'Let the lamp go out.'};
 return {t:'c_front.window',v:'stay',hint:'The window holds the dark now, not the room.',hint2:'Stay at the window.'}}
/* the cellar: what kept, carried down; first, what is behind the last jar */
function cellarStep(s){
 const H=BL.has;
 if(s.place=='c_cellar'&&!s.c_yDoor)return {t:'c_cellar.jars',v:'open',hint:'Something pale behind the last jar on the bottom shelf.',hint2:'Reach behind the jars.'};
 if(H('d_potatoes')||H('d_potatoes2'))return atP(s,'c_cellar',{t:'c_cellar.sand',item:H('d_potatoes')?'d_potatoes':'d_potatoes2',hint:'The bins of sand, dark and cool.',hint2:'Lay the potatoes in the sand.',walk:'The potatoes want the cellar sand now.'});
 if(H('d_squash'))return atP(s,'c_cellar',{t:'c_cellar.jars',item:'d_squash',hint:'A gap on the bottom shelf, the size of a squash.',hint2:'Set the squash on the shelf.',walk:'The squash wants the cellar shelf.'});
 if(H('d_apples')&&BL.st('d_apples')=='keepers')return atP(s,'c_cellar',{t:'c_cellar.apples',item:'d_apples',hint:'Slatted trays, empty.',hint2:'Lay the apples on the trays.',walk:'The keepers want the cellar trays.'});
 if(H('d_kraut'))return atP(s,'c_cellar',{t:'c_cellar.crock',item:'d_kraut',hint:'The cold shelf, with room on it.',hint2:'Set the crock on the cold shelf.',walk:'The crock wants the cold shelf.'});
 if(!s.c_binsN&&potsAt(s))return atP(s,'d_shed',{t:'d_shed.under',v:tv(s),hint:'The potatoes under the bench have firm skins now.',hint2:'Take up the potatoes.',walk:'The potatoes are curing under the bench in the seed shed.'});
 if(!s.c_squashIn)return atP(s,'d_garden',{t:'d_garden.squash',v:tv(s),hint:'Squash in the rows, skins hard as wood.',hint2:'Lift a squash.',walk:'Squash lie in the garden rows, skins gone hard.'});
 if(!s.c_kraut&&s.d_sour&&!s.d_krautTaken)return atP(s,'d_crocks',{t:'d_crocks.crock',v:tv(s),hint:'The kraut is sour and clean under its stone.',hint2:'Lift the crock.',walk:'The kraut in the crock cellar has gone sour.'});
 return null}
const C_GOALS=[
 {id:'c_g_wx',kind:'need',if:wxWarn,done:s=>!wxExposed(s).length,need:'get everything under cover before dark',
  why:s=>wxExposed(s).map(p=>p.ph).filter(Boolean).join('. ')||'the sky is wrong',at:s=>{const p=wxExposed(s)[0];return p&&p.k=='garden'?'d_beds':'c_ditch'},
  sign:'c_swallows',w:9,byDark:1,busy:1,dawn:'Swallows low over the grass, and the air too still.',step:wxStep,
  answer:["Everything that can be covered is covered. The rest is the sky's."]},
 {id:'c_g_storm',kind:'need',if:s=>wxToday(s)&&late(s)&&!s.c_stormed,done:s=>!!s.c_stormed,need:'watch the weather come',
  why:'everything I could cover is covered. the west has gone the colour of a bruise',at:'c_pond',w:9,
  step:s=>s.place=='c_pond'||s.place=='c_ditch'?{t:s.place+'.weather',v:'go',hint:'Over the west the sky is the colour of a bruise, and the air has stopped.',hint2:'Go up on the rise and watch it come.'}:null,
  answer:["It came, and it went over, and I was out in it."]},
 {id:'c_g_drink',kind:'need',if:s=>chapN(s)==1&&!s.c_loop1,done:s=>!!(s.c_drank||s.c_sdrank),need:'drink',why:'my mouth is dust',at:'c_pond',w:3,
  step:s=>s.place=='c_pond'?{t:'c_pond.water',v:'take',say:'Tap the still water at your feet.',hint:'Still water at my feet, clear at the edge.',hint2:'Drink from the pond.'}:null,
  answer:["Cold, and green-smelling. I drink until my teeth ache."]},
 {id:'c_g_source',kind:'question',if:s=>chapN(s)==1&&!s.c_loop1,done:s=>read('c_flow')||seenT(s,'c_ditch.split'),need:'find where this water comes from',
  why:'still water comes from somewhere. uphill, something creaks',at:'c_ditch',w:2,step:ditchStep},
 {id:'c_g_ditch',kind:'need',if:s=>(chapN(s)==1&&!s.c_loop1)||(chapN(s)==2&&!s.c_ditchSet),done:s=>!!s.c_ditchSet&&!!s.water,need:'get water to the garden',
  why:s=>chapN(s)>=2?'the starts are wilting. the ditch is dry':read('d_squeeze')?'the beds are cracked dry. the side ditch is dust':'someone set the board just so. for what?',
  sign:'c_flow',at:'c_ditch',w:3,step:ditchStep,dawn:'The ditch is dry.',
  answer:["A dark line of wet goes off through the grass toward the beds, and nowhere else."]},
 {id:'c_g_ford',kind:'clue',if:s=>summer(s)&&!s.c_crossed,done:s=>!!s.c_crossed,need:'cross to the far bank',
  why:s=>pg(s,3)?'the page said: the far bank, under a flat stone':'something pale under a stone on the far bank',sign:'c_heron',at:'c_pool',w:1,
  step:s=>s.place!='c_pool'?null:!read('c_heron')?{t:'c_pool.ford',v:'read',hint:'A line of stones across the tail of the pool. Some of them rock.',hint2:'Look for the stones a heron would trust.'}
   :{t:'c_pool.ford',v:'open',hint:'The big flat stones, a stride apart.',hint2:'Cross on the stones.'},
  answer:["Stone to stone, and none of them rocks. My feet knew before I did."]},
 {id:'c_g_page4',kind:'clue',if:s=>summer(s)&&!!s.c_crossed&&!!s.c_stormed&&!pg(s,4),done:s=>pg(s,4),need:'lift the flat stone on the far bank',
  why:'the storm moved it. it would not move for me',at:'c_pool',w:2,
  step:s=>s.place=='c_pool'?{t:'c_pool.far',v:tv(s),hint:'The flat stone has shifted. A corner of paper, dry.',hint2:'Lift the flat stone.'}:null},
 {id:'c_g_spring',kind:'need',if:s=>winter(s)&&!s.c_boxShut,done:s=>!!s.c_boxShut,need:'keep the spring box clean',
  why:'the water at the house tastes of leaves',sign:'c_seep',at:'c_spring',w:3,dawn:'The water tastes of leaves.',
  step:s=>{if(s.place!='c_spring')return null;
   if(!read('c_seep'))return {t:'c_spring.pipe',v:'read',hint:'The pipe runs a little brown.',hint2:'Taste the water from the pipe.'};
   if(!s.c_lidOpen&&s.c_fouled)return {t:'c_spring.lid',v:'open',hint:'The heavy lid. Something is in the box.',hint2:'Slide the lid aside.'};
   if(s.c_lidOpen&&s.c_fouled)return {t:'c_spring.box',v:chapN(s)>=4?'release':'take',hint:'Leaves on the water in the box.',hint2:'Lift the leaves out.'};
   if(!s.c_cleared)return {t:'c_spring.uphill',v:chapN(s)>=4?'release':'take',hint:'A branch down across the soft ground above the box.',hint2:'Lift the branch off.'};
   if(s.c_lidOpen)return {t:'c_spring.lid',v:chapN(s)>=4?'release':'take',hint:'The water lies open to the light.',hint2:'Slide the lid back.'};
   return null},
  answer:["The box is dark and shut, and the water under it is only water again."]},
 {id:'c_g_crayon',kind:'clue',if:s=>winter(s)&&!!s.c_boxShut&&!s.c_crayon,done:s=>!!s.c_crayon,need:'lift the loose stone at the corner',
  why:'it rocked when the lid went down. something under it',at:'c_spring',w:2,
  step:s=>s.place=='c_spring'?{t:'c_spring.stone',v:'ask',hint:'A loose stone at the corner of the box, rocking.',hint2:'Lift the loose stone.'}:null},
 {id:'c_g_lamp',kind:'question',if:s=>fall(s)&&chapN(s)>=4&&!s.c_hillAns,done:s=>!!s.c_hillAns,need:'sit in the dark at the house',
  why:'the lamp oil is low, and the dark is easier to see in',sign:'c_wick',at:'c_front',w:5,/* above the coop (4): both want the dusk, and the coop can wait till the light is seen */step:lampStep,dawn:'The lamp oil is low.',
  answer:["Out there, on the far hill, the small light. It was there all along, behind my own."]},
 {id:'c_g_cellar',kind:'need',if:s=>fall(s)&&chapN(s)>=4&&!s.c_cellarFull&&!!cellarStep(s),done:s=>!!s.c_cellarFull,need:'fill the cellar',
  why:s=>s.c_yDoor?'somebody always comes. the bins are empty':'the bins are empty. winter is long',at:'c_cellar',w:3,step:cellarStep,dawn:'The cellar bins are empty.',
  answer:["Bins, trays, the cold shelf. Full enough. I stand on the steps and look at it a while."]},
 {id:'c_g_cellar6',kind:'need',if:s=>chapN(s)>=6&&!s.c_cellarFull,done:s=>!!s.c_cellarFull,need:'leave the cellar full',
  why:'whoever comes next will be hungry. I was',at:'c_cellar',w:3,
  step:s=>s.place!='c_cellar'?null:!s.c_yDoor?{t:'c_cellar.jars',v:'open',hint:'Something pale behind the last jar.',hint2:'Reach behind the jars.'}:{t:'c_cellar.sand',v:'open',hint:'What kept, and what went soft.',hint2:'Sort what kept.'},
  answer:["What kept is at the front, where it will be found first."]},
 /* the pressed pages (clues): the page from the gatepost says where the next one is, and that is the reason to go */
 {id:'c_g_page2',kind:'clue',if:s=>pg(s,1)&&!pg(s,2)&&!winter(s),done:s=>pg(s,2),need:'find where the frogs start again',
  why:'the page in the gatepost said the next one is there',at:'c_pond',w:1,
  step:s=>s.place!='c_pond'?null:!s.c_frogsWait&&!s.c_frogs?{t:'c_pond.frogs',v:'listen',hint:'Silence along the edge, where the frogs were.',hint2:'Listen for the frogs.'}
   :!s.c_frogs?{sit:1,rest:1,hint:'They are waiting to see what I am. Sit, and be a stone.',hint2:'Sit, and be a stone.'}
   :{t:'c_pond.page',v:tv(s),hint:'Low in the cattails, something pale that is not a cattail.',hint2:'Reach into the cattails.'},
  answer:["Two pages, one hand. I look back at the cattails, as if someone might still be standing in them."]}
];
const atOf=(g,s)=>typeof g.at=='function'?g.at(s):g.at;
const dress=(g,st,s)=>st?Object.assign({need:g.need,why:typeof g.why=='function'?g.why(s):g.why,goal:g.id},st):null;
/* the pressed pages: each one says where the next is. When nothing else is asked, that is the hint (low) */
function pageStep(s){
 if(s.c_frogs&&!pg(s,2)&&s.place=='c_pond')return {t:'c_pond.page',v:tv(s),prio:'low',hint:'Something pale in the cattails.',hint2:'Reach into the cattails.'};
 return null}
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
 if((P(s.place)||{}).world)return null;
 /* the hail itself: get under something, then go out into what is left of it, then down to the beds */
 if(s.place=='c_storm'&&!s.c_stormed)return {t:'c_storm.eave',v:'open',need:'get under something',why:'the first ice is coming across the field',hint:'The grey curtain is halfway across the field. The barn eave is close.',hint2:'Run for the eave.'};
 if(s.place=='c_rain'&&!s.c_walkedOut)return {t:'c_rain.open',v:'open',need:'see what the storm left',why:'it is going over. it is only rain now',hint:'The ice has turned to rain. Warm rain.',hint2:'Walk out into it.'};
 if(s.place=='c_rain')return {t:'c_rain.after',v:'go',need:'see what the storm left',why:'the beds were under the sky',hint:'Down the slope, the beds.',hint2:'Go down to the beds.'};
 const early=!(chapN(s)>=2||(!!s.lit&&!!s.b_loop1));
 for(const g of C_GOALS){let ok=false;try{ok=(!g.if||g.if(s))&&!g.done(s)}catch(e){}if(!ok)continue;
  const st=g.step&&g.step(s);
  if(st&&(!st.to||isC(s.place)))return dress(g,st,s);
  /* off C's own ground: walk there only without the engine's goals, never in the first hour, never over D's ground */
  const at=atOf(g,s);
  const walk=st||(at&&s.place!=at?{to:at,hint:cap(typeof g.why=='function'?g.why(s):g.why)+'.',hint2:'Go to '+lcw((P(at)||{}).where||'it')+'.'}:null);
  /* a must (the weather) leads from anywhere, D's ground too: the garden's part of it is mine to point at */
  if(walk&&(isC(s.place)||(!API()&&(g.w>=9||(!early&&!/^d_/.test(s.place||''))))))return dress(g,walk,s);
  if(isC(s.place)||API())continue;break}
 if(s.c_loop1&&chapN(s)==1&&!s.d_loop1&&(s.place=='c_ditch'||s.place=='c_pond'))return {to:'d_garden',need:'follow the water to the garden',why:'the side ditch runs off toward the beds',hint:'The side ditch runs off toward the garden.',hint2:'Follow the water to the garden.'};
 if(isC(s.place))return pageStep(s);
 return null}
const cap=x=>String(x||'').charAt(0).toUpperCase()+String(x||'').slice(1);

/* ---------------- light for the dark rooms: drawn over the story's own picture, only in C's places ---------------- */
const WASH=(cx,cy,rx,ry,o,id,c0='#ffd9a0',c1='#e8a868')=>`<defs><radialGradient id="${id}"><stop offset="0" stop-color="${c0}" stop-opacity=".9"/><stop offset=".45" stop-color="${c1}" stop-opacity=".35"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})" opacity="${o}"/>`;
const FLOOR=(o=.15)=>`<defs><linearGradient id="cflr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0a868" stop-opacity="0"/><stop offset="1" stop-color="#e0a868" stop-opacity="1"/></linearGradient></defs><rect y="560" width="1600" height="340" fill="url(#cflr)" opacity="${o}"/>`;
const LIFT={
 /* the front room: the stove's mouth glowing low on the left, a lamp pool on the table, warm floor */
 c_front:s=>{const on=!!s.lamp,low=s.c_lampSt=='low';
  return `<rect width="1600" height="900" fill="#c89870" opacity=".1"/>`+FLOOR(.16)
   +WASH(290,600,320,230,s.stove?.7:.42,'cfst','#ffc890','#d8783a')
   +`<rect x="244" y="598" width="54" height="14" rx="3" fill="#ffb060" opacity="${s.stove?.8:.35}" class="flick"/>`
   +WASH(860,560,on?520:380,on?330:250,on?(low?.35:.55):.32,'cflp')
   +WASH(1420,700,300,140,.22,'cfbd','#f4d8b0','#c89870')},
 /* the house from outside: the window holds lamplight, not a glare */
 c_house:s=>`<defs><radialGradient id="chwn" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#ffdca0"/><stop offset="1" stop-color="#c98a48"/></radialGradient></defs>`
   +WASH(560,490,190,150,s.lamp?.5:.3,'chwg')
   +`<path d="M492 550V466Q492 412 560 412Q628 412 628 466V550Z" fill="#2a1e18" opacity=".92"/><path d="M500 543V468Q500 421 560 421Q620 421 620 468V543Z" fill="url(#chwn)" opacity="${s.lamp?.92:.64}"/><path d="M560 421V543M500 486H620" stroke="#2a1e18" stroke-width="6"/>`,
 /* the root cellar: warm light through the crack of the door at the top of the steps, and a floor wash */
 c_cellar:s=>`<rect width="1600" height="900" fill="#b89878" opacity=".1"/>`
   +WASH(800,130,300,170,.6,'cccr','#ffe0b0','#e8a868')+`<path d="M760 60H840" stroke="#ffe8c0" stroke-width="4" opacity=".75" class="flick"/>`
   +`<path d="M740 70L560 900H1040L860 70Z" fill="#f0d0a0" opacity=".08"/>`+FLOOR(.16)
};
const liftArt=(key,place)=>{const f0=HS.ART[key];if(!f0||f0.c_lift)return;const w=(s,n)=>{const o=f0(s,n);return s&&s.place==place&&!s.mwv?o+LIFT[place](s):o};w.c_lift=1;HS.ART[key]=w};

/* ---------------- the region ---------------- */
BL.region({
 id:'c',
 guide,
 goals:C_GOALS,
 sleepAt:['c_front.bed'],
 /* reading the land (PLUGIN.md "Reading the land"): the signs at the water and the house */
 signs:{
  c_flow:{glyph:'flow',verb:'Watch the water',note:'water goes only where it is let'},
  c_silt:{glyph:'flow',verb:'Look at the grass',note:'where water spreads it leaves silt, and green'},
  c_seep:{glyph:'rain',verb:'Taste the water',note:'water tastes of what lies in it'},
  c_heron:{glyph:'tracks',verb:'Read the stones',note:'a heron stands only where the footing holds'},
  c_halo:{glyph:'halo',verb:'Look at the moon',note:'a ring round the moon: weather by tomorrow'},
  c_swallows:{glyph:'birds',verb:'Watch the swallows',note:'swallows low over the grass: a storm coming'},
  c_wick:{glyph:'warmth',verb:'Look at the wick',note:'a bead of flame on a low wick: the oil is nearly done'}},
 glyphs:Object.fromEntries(Object.entries({
  flow:'<path d="M5 14c6-5 10 5 16 0s10-5 14 0M5 24c6-5 10 5 16 0s10-5 14 0"/><path d="M30 31l5 -3l-5 -3"/>',
  halo:'<circle cx="20" cy="20" r="5"/><circle cx="20" cy="20" r="13" stroke-dasharray="3 4"/>'}).filter(([k])=>!BL.GLYPHS[k])),
 /* the hail (contract 5.4): C's part is the ditch */
 weather:{hail:{signs:['c_halo','c_swallows'],ready:{ditch:s=>gate(s)<=1},exposed:{ditch:'the board on the headgate is up'},
  after:{ditch:["The ditch ran brown and loud all night under the board, and kept to itself. The low meadow is only wet.",
   "The ditch came over the low place in the night. The low meadow is a lake, and the heron is standing in the middle of it."]}}},
 /* the land remembers (contract 5.3) */
 echoes:[
  {id:'c_e_silt',if:s=>!!s.water&&chapN(s)>=2,wait:{nights:2},at:'d_beds',line:"The leaves at the ditch end of the bed are darker than the rest. The silt went somewhere."},
  {id:'c_e_cellar',if:s=>!!s.c_cellarFull,wait:{season:'winter'},at:'c_cellar',line:"Snow to the eaves, and down here the bins still full. I eat from the back and leave the best at the front."},
  {id:'c_e_heron',if:s=>!!s.c_crossed,wait:{nights:1},at:'c_low',line:"Heron prints in the mud by the slow water. It walked the ford before me this morning."}],
 art:ART,
 outdoor:['c_ditch','c_creekbody'],soft:['c_ditch'],
 micro:['waters_mdrop','waters_mcloud','waters_msnow','waters_mbody','deep_mjar','sec_mink'],
 beds:{c_pondquiet:k=>{k.wind(.05,420);k.crick(.03+.06*k.nt);k.every([7,15],()=>k.play('plop_1',{v:.012,pan:k.R(-.6,.6),w:.6}));return 3},
  c_creekbody:k=>{k.wind(.06,500);k.loop('loop_creek_1',.05,{lp:1400,lfo:.05});k.hum(55,.006);return 4}},
 sfx:{c_bare:k=>{for(let i=0;i<4;i++)k.play(['step_soft_1','step_soft_2','step_soft_3'],{v:.07,at:.15+i*.5,w:.2})}},
 pages:{
  c_backpage:{art:'@here',t:["The key goes in low, and turns as easily as if someone turned it yesterday.","Behind the door the hill goes on: cool, dark, a smell of roots, and under it something that isn't earth."],
   c:[["Go in","c_deep"],["Not yet","@close"]]},
  /* the heron: talk, a journey down the creek as one long animal, parting */
  c_heron0:{art:'@here',speaker:'c_heron',t:["It doesn't look at me. It looks at the water, and stands on one leg, and the water goes past it the way it goes past a reed.",
    {say:"Still."},"I hold still. It turns one eye toward me, yellow, and back to the water."],
   c:[["Stand still with it","c_heron1"],["Let it be","@part"]]},
  c_heron1:{art:'@here',speaker:'c_heron',t:["We stand a long time. A fish comes and hangs in the current by its leg, and it doesn't take it.",
    {say:"You walk beside the water. I walk in it."},{say:"Come and see how long it is."}],
   c:[["Stay on the bank","@part"]],journey:{guide:'c_heron',into:'c_heronj0',label:'Go with it'}},
  c_heronj0:{art:'c_creekbody',where:'Over the valley',figure:[1240,300,1.2,1],
   t:["I don't get up. And then the creek is below me, and it isn't a creek.","It is one long animal lying down the valley: its head in the snow, its back the riffles, its ribs the ditches going off into the fields, its tail laid in the pond.",
    "It breathes. The riffles are its breath. The headgate is a joint in it, where someone made a little room."],
   c:[["Go down its whole length","c_heronj1"],["Come back","@part"]]},
  c_heronj1:{art:'c_creekbody',where:'The length of it',figure:[560,820,1,1],
   t:["Down past the pool, where it turns over in its sleep. Down the ditch to the low meadow, where it lies down wide and rests.","Every frog, every willow, every hoof print filling at the edge is somewhere along its back.",
    {say:"You thought it was going somewhere."},{say:"It is already everywhere it goes."}],
   c:[["Come back to the bank","@part"]]},
  /* the moth, while the lamp is lit */
  c_moth0:{art:'@here',speaker:'c_moth',t:[q('hearth_lamoth',0),q('hearth_lamoth',1),{say:"Warm."}],
   c:[["Cup it in your hands","c_moth1"],["Let it circle","@part"]]},
  c_moth1:{art:'@here',speaker:'c_moth',fx:s=>{if(!s.grip.pts.moth)s.grip.pts.moth=s.ticks+1},t:[q('hearth_lamoth',2),{say:"Dark is warm too."}],
   c:[["Watch it go","@part"]]}
 },
 visitors:[
  {id:'c_heron',name:'The heron',where:['c_creek','c_low'],when:s=>s.place=='c_creek'||!!s.c_flooded,stillness:60,weight:1,
   at:{c_creek:[1040,740,1.5,1],c_low:[900,720,1.4,1]},arrive:'mist',leave:'mist',ink:'#d6e8f4',glow:[0,-120,80],
   figure:(s,o)=>A.heron(0,0,1,{}),sound:'chime',
   notice:["Something tall and grey has come down out of the dusk and stands in the shallows, so still I took it for a post.","A heron. It lifts one foot out of the water, slow as a thought, and sets it down a little further on."],
   invite:'Stand still with it',talk:'c_heron0',go:'Go with it',
   parting:s=>["It lifts off the water with two heavy beats and rows away downstream, slow as a thought.","Where it stood, the water closes over its footprints and goes on."]},
  {id:'c_moth',name:'The moth',where:['c_front'],when:s=>!!s.lamp,stillness:25,weight:1,
   at:{c_front:[800,470,2.4]},arrive:'glow',leave:'glow',ink:'#f4e4b8',glow:[0,0,50],figure:(s,o)=>A.moth(0,0,1,{}),
   notice:["Something soft comes out of the dark corner of the room in a spiral and bumps the lamp glass."],invite:'Watch it',talk:'c_moth0',
   parting:s=>["It goes out of the window into the night, a pale fleck, and then not even that."]},
  {id:'c_toad',name:'The toad',where:['c_spring'],stillness:40,weight:1,at:{c_spring:[690,724,1.3]},arrive:'mist',leave:'mist',ink:'#c8d8b8',glow:[0,-14,40],
   figure:(s,o)=>A.toad(0,0,1,{}),
   notice:["Something the colour of the wet stones moves, and is a toad. It settles at the foot of the box where the stones are darkest, and stays there, its throat going.","Where it sits, the stones sweat. That is where the cold comes out of the hill."],
   onArrive:s=>{s.c_toadMet=1}},
  {id:'c_trout',name:'The trout',where:['c_pool'],stillness:50,weight:1,at:{c_pool:[820,660,1.6]},arrive:'water',leave:'water',ink:'#c8e0d8',glow:[0,0,60],
   figure:(s,o)=>A.trout(0,0,1,{}),
   notice:["In the clear edge of the pool a trout holds against the current, working only enough to stay.","I stop breathing so loud. It doesn't go."]}
 ],
 places:{
  c_pond:{art:'water',where:'The pond',view:800,kind:'out',temp:'wet',dot:[520,650],bed:s=>gate(s)===0?'c_pondquiet':'water',
   colored:s=>!!s.c_frogs,
   enter:(s,first)=>first?[q('water',0),q('water',1),q('water',2)]:gate(s)===0?["The pond has dropped a hand's width off its mud. The inflow is a trickle, and the frogs are quiet."]:null,
   onSit:[{if:s=>!s.c_frogs&&!!s.c_frogsWait,say:[q('listen',0)],fx:s=>{s.c_frogs=1;s.found=s.found||{};s.found['water.frogs']=1;setTimeout(()=>BL.paint(),30)}}],
   life:s=>[hotT('water','sec_still')[0],"Out on the water a ring opens, and another, where something came up to look and went down again."],
   away:["The frogs had the pond to themselves while I was gone. They don't seem to have missed me."]},
  c_ditch:{art:'c_ditch',where:'The ditch',view:800,kind:'out',temp:'wet',dot:[600,540],bed:s=>gate(s)>=2?'ditch1':'ditch0',
   colored:s=>!!s.c_ditchSet,
   enter:(s,first)=>{if(first){s.traces=s.traces||[];if(!s.traces.includes('mud'))s.traces.push('mud');return [q('ditch',0),q('ditch',1),q('ditch',2)]}
     return gate(s)>=4?["The ditch is roaring. Across the field, the low place still pours."]:null},
   life:s=>["A water strider rows across the slack water behind the board, and the ripples go out and fold back in."],
   away:["The ditch kept running the way I left it. Water doesn't wait to be told twice."]},
  c_creek:{art:'creek',where:'The creek',view:820,kind:'out',temp:'cold',dot:[420,420],
   colored:s=>!!(s.marks||[]).includes(2),
   enter:(s,first)=>first?[q('creek',0),q('creek',1)]:null,
   life:s=>["A dipper comes and goes from under the current like the water is only another room of its house."],
   away:["The creek said the same thing the whole time I was gone. It will be saying it when I'm old."]},
  c_spring:{art:'waters_spring',where:'The spring',view:820,kind:'out',temp:'cold',dot:[300,420],stillFirst:14,
   colored:s=>!!s.c_springKept,
   enter:(s,first)=>first?[q('waters_spring0',0),q('waters_spring0',1)]:null,
   life:s=>["The ferns lift a little, all together, when the air comes down the slope."],
   away:["The spring ran the whole time I was gone. It never once asked where I was."]},
  c_low:{art:'waters_low',where:'The low meadow',view:700,kind:'out',temp:'wet',dot:[300,760],
   enter:(s,first)=>{const L=[];if(first)L.push(q('waters_low0',0));
     if(s.c_flooded&&!s.c_floodSeen){s.c_floodSeen=1;L.push("The low field is under water to the knees: sheets of it, silver, lying where the meadow was. The sedges stand in it up to their necks.","{note:small changes up there travel a long way down}")}return L.length?L:null},
   life:s=>["The slow water carries a leaf past me, and keeps none of it."],
   away:["The slow water went on going while I was away. It's still here."]},
  c_pool:{art:'waters_pool',where:'The deep pool',view:800,kind:'out',temp:'cold',dot:[460,380],
   enter:(s,first)=>first?[q('waters_pool0',0),"Across the tail of the pool, a line of flat stones, a stride apart."]:null,
   life:s=>["The fish I was watching slides out of the current and holds in the slack water by my ankle, working just hard enough to stay."],
   away:["The pool turned over and over the whole time, and kept its shape."]},
  c_bend:{art:'waters_bend',where:'The bend',view:700,kind:'out',temp:'wet',dot:[380,520],
   enter:(s,first)=>first?[q('waters_bend',0)]:s.c_stripped?["The trees at the bend look lighter, like a room someone has moved out of."]:null},
  c_night:{art:'waters_night',where:'The night meadow',view:800,kind:'out',dot:[900,480],stillFirst:12,
   enter:(s,first)=>first?[q('waters_night0',0),q('waters_night0',1)]:null,
   onSit:[{if:s=>!s.c_layBack,set:'c_layBack',say:"I lie back in the grass. The cold comes through my shirt, and the sky is everything."}]},
  c_storm:{art:'waters_storm',where:'The rise',view:800,kind:'out',dot:[700,700],sit:false,
   enter:(s,first)=>first?[q('waters_storm0',0),q('waters_storm0',1)]:null},
  c_rain:{art:'waters_rain',where:'In the rain',view:800,kind:'out',temp:'wet',dot:[700,700],
   enter:(s,first)=>{const L=[];if(s.c_beds&&!s.c_bedsSaid){s.c_bedsSaid=1;
     L.push(s.c_beds=='safe'?"Down in the garden the beds sit safe under their white sheet. The ice bounced off it like something laughing.":"Down in the garden the beds look as if someone threw them. Leaves shredded, stems snapped, everything lying down.");
     L.push("On the hoop stake, scratched small:",{l:"Watching is not the same as doing nothing. Now the cloth goes up in June."})}return L.length?L:null}},
  c_house:{art:'house',where:'The house',view:820,kind:'out',dot:[676,452],
   enter:(s,first)=>first?[q('house',0),q('house',1)]:null,
   life:s=>night(s)?["The house gives up the day's warmth in small ticks and settles, the way a person shifts in a chair."]:sea(s)=='fall'||winter(s)?["Leaves skitter along the foot of the wall and stop against it, as if it were warm. It is."]:["Swallows go in and out under the eave, low, quick, not minding me."],
   away:["The house waited. It's good at that."]},
  c_front:{art:'inside',where:'The front room',view:820,kind:'room',dot:[676,452],
   colored:s=>!!s.c_lampEver,
   enter:(s,first)=>first?[q('housein',0)]:null,
   away:s=>[s.lamp?"The lamp burned on while I was gone. The room arranged itself around it without me.":"The room went on being a room without me in it."]},
  c_cellar:{art:'cellar',where:'The root cellar',view:800,camY:60,kind:'cellar',dot:[520,470],
   colored:s=>!!s.c_lanternLit,
   enter:(s,first)=>first?[q('cellar',0),q('cellar',1),q('cellar',2)]:null,
   away:["Down here nothing noticed I was gone. That is what a cellar is for."]},
  c_deep:{art:'cellar',where:'Behind the back door',view:800,kind:'cellar',dot:[520,470],dream:s=>1,
   enter:(s,first)=>first?["A passage, low, the walls raw earth with roots coming through them like the ends of thoughts.","At the far end, a little door, no higher than my knee, light at its seams."]:null},
  c_door:{art:'sec_door',where:'The little door',view:800,kind:'out',dream:s=>2,
   enter:(s,first)=>first?[q('sec_door0',0),q('sec_door0',1),q('sec_door0',2)]:null}
 },
 worlds:{
  c_drop:{art:s=>DROPART[s.c_dropSt||0],where:'Inside the water',dream:s=>(s.c_dropSt||0)>=1?3:2,
   enter:(s,first)=>{s.c_dropSt=0;return [q('waters_mdrop0',0),q('waters_mdrop0',1),first?q('waters_mdrop0',2):null].filter(Boolean)},
   things:{
    'c_drop.light':dropThing(0,[800,200,240,140],'The light above',"Light comes down from somewhere above in long slow ribbons."),
    'c_drop.speck':{at:[520,620,90,70],label:'A glass-shelled creature',when:s=>(s.c_dropSt||0)==0,mat:'alive',look:"A glass-shelled creature turning like a slow coin. It doesn't know which way is up. Neither do I."},
    'c_drop.others':dropThing(1,[800,320,320,160],'The others, gathering',"White, all around. Everything that went up today, finding everything else."),
    'c_drop.sleep':dropThing(2,[800,640,320,140],'The held breath',"Snow on snow. Under it, everything still, and waiting."),
    'c_drop.dark':dropThing(3,[800,720,320,120],'Down through the dark',"Cracks finer than a hair. A year goes by like an afternoon."),
    'c_drop.hands':{at:[800,560,240,160],label:'Into a pair of hands',when:s=>(s.c_dropSt||0)>=4,look:"Into a cup. Into a pair of hands.",
     verbs:{ask:{say:q('waters_mdrop4',3),fx:s=>setTimeout(()=>BL.rise(),BL.instant?0:1800),letgo:'water'},stay:{say:q('waters_mdrop4',3),fx:s=>setTimeout(()=>BL.rise(),BL.instant?0:1800),letgo:'water'},listen:{say:"My own pulse, in my ears, going on like water."}}}
   },
   rise:['Come back up','@rise']},
  c_body:{art:'waters_mbody',where:'The land as one body',dream:2,
   enter:(s,first)=>first?[q('waters_mbody0',0),q('waters_mbody0',1),q('waters_mbody0',2)]:["The valley again, breathing too slowly to see."],
   things:{
    'c_body.spine':{at:[800,330,240,180],label:'The creek, a spine of light',look:"The creek, a spine of light, coming down out of the high country.",
     verbs:{listen:{say:[q('waters_mbody1',0),q('waters_mbody1',1)],dream:3},stay:{say:[q('waters_mbody1',0),q('waters_mbody1',1)],dream:3}}},
    'c_body.vein':{at:[520,640,200,120],label:'A ditch, a vein',look:s=>s.water?"A thin bright vein runs off the spine toward the garden. Mine.":"The ditches branch off the creek the way veins do, thinner and thinner.",
     verbs:{ask:{say:[q('waters_mbody1',2)]},listen:{say:[q('waters_mbody1',2)]}}},
    'c_body.shore':{at:[1120,620,220,160],label:'Where the land ends',look:"Looking for the place where the land ends and the looker begins.",
     verbs:{ask:{say:[q('waters_mbody2',1),q('waters_mbody2',2),q('waters_mbody2',3),q('waters_mbody2',4)],dream:3,letgo:'shore'},stay:{say:[q('waters_mbody2',1),q('waters_mbody2',2),q('waters_mbody2',3),q('waters_mbody2',4)],dream:3,letgo:'shore'}}}
   },
   rise:['Come back to the ditch','@rise']},
  c_jar:{art:'deep_mjar',where:'Inside the jar',dream:2,
   enter:(s,first)=>first?[q('deep_jr0',0),q('deep_jr0',1),q('deep_jr0',2),q('deep_jr0',3),q('deep_jr0',4)]:["Brown water, full, everything falling at its own speed."],
   things:{
    'c_jar.big':{at:[560,640,200,160],label:'What lands first',look:"Big grains, sharp, glinting, dropping past like hail.",
     verbs:{listen:[{if:s=>!s.c_jarL1,set:'c_jarL1',say:[q('deep_jrl1',0),q('deep_jrl1',1),q('deep_jrl1',2)]},{say:[q('deep_jrl2',0),q('deep_jrl2',1)],essentials:"Shake soil and water hard in a jar and let it settle for hours: sand, then silt, then clay on top. Good cob soil shows visible clay."}],
      ask:{say:[q('deep_jrl1',0),q('deep_jrl1',1),q('deep_jrl1',2)],set:'c_jarL1'}}},
    'c_jar.fall':{at:[1040,380,220,200],label:'Falling with them',look:"Everything falling. Slowly. Each at its own speed.",
     verbs:{stay:[{if:s=>!s.c_jarB1,set:'c_jarB1',say:[q('deep_jrb1',0),q('deep_jrb1',1),q('deep_jrb1',2)],dream:3},{say:[q('deep_jrb2',0),q('deep_jrb2',1),q('deep_jrb2',2)],dream:3,letgo:'layer'}],
      release:[{if:s=>!s.c_jarB1,set:'c_jarB1',say:[q('deep_jrb1',0),q('deep_jrb1',1),q('deep_jrb1',2)],dream:3},{say:[q('deep_jrb2',0),q('deep_jrb2',1),q('deep_jrb2',2)],dream:3,letgo:'layer'}],
      ask:[{if:s=>!s.c_jarB1,set:'c_jarB1',say:[q('deep_jrb1',0),q('deep_jrb1',1),q('deep_jrb1',2)],dream:3},{say:[q('deep_jrb2',0),q('deep_jrb2',1),q('deep_jrb2',2)],dream:3,letgo:'layer'}]}}
   },
   rise:['Rise through the clear water','@rise'],riseLook:[q('deep_jrone',0)]},
  c_ink:{art:'sec_mink',where:'Inside the ink',dream:2,
   enter:(s,first)=>first?[q('sec_ink0',0),q('sec_ink0',1),q('sec_ink0',2)]:["Back in the dark of one letter. The grains turn as if I'd never left."],
   things:{
    'c_ink.grains':{at:[620,440,220,200],label:'Where the black comes from',look:"Grains by the million, round and soft, every one slowly turning.",
     verbs:{ask:{say:[q('sec_inkl1',0),q('sec_inkl1',1),q('sec_inkl1',2)]},listen:{say:[q('sec_inkl1',0),q('sec_inkl1',1),q('sec_inkl1',2)]}}},
    'c_ink.between':{at:[1060,520,220,200],label:'The dark between the letters',look:"Gold light comes through the gaps.",
     verbs:{stay:{say:[q('sec_inkb1',0),q('sec_inkb1',1),q('sec_inkb1',2)],dream:3,letgo:'ink'},ask:{say:[q('sec_inkb1',0),q('sec_inkb1',1),q('sec_inkb1',2)],dream:3}}}
   },
   rise:['Rise back to the page','@rise'],riseLook:[q('sec_inkup',0)]}
 },
 items:{
  c_check:{name:'the short board',mat:'wood',icon:ic('check'),look:"A short board, cut to a width, its ends worn smooth where it has been slid in and out of something many times."},
  c_boots:{name:'my boots',mat:'fibre',icon:ic('boots'),look:"My boots, laces trailing. They smell of the road.",
   turn:{if:s=>!!s.c_bare,say:"I sit and pull my boots back on. My feet go deaf.",take:'c_boots',unset:'c_bare'}},
  c_salt:{name:'the salt',mat:'stone',icon:ic('salt'),look:"Coarse grey salt in a twist of cloth. Plain salt, nothing added."},
  c_lime:{name:'the lime',mat:'stone',icon:ic('lime'),look:"A twist of slaked lime, white as a cloud. It bites if my fingers are wet."},
  c_cellarkey:{name:'the cellar key',mat:'metal',icon:ic('key'),look:"A key, clean as a spoon. It's warmer than it should be."},
  c_lantern:{name:'the lantern',mat:'glass',states:['dark','lit'],icon:ic('lantern'),look:(s,st)=>st=='lit'?"The lantern, lit. It makes a small room wherever I carry it.":"A tin lantern, glass smoked at the top. Oil in it, and a wick."},
  c_cherries:{name:'a handful of chokecherries',mat:'seed',icon:ic('cherries'),look:"Chokecherries, nearly black. They stain my palm.",
   turn:{say:[qs('waters_leave',0,3)],take:'c_cherries',essentials:"Use the fruit only. Never eat the seeds or crack the pits."}}
 },
 combos:[
  {a:'c_lantern',b:'a_ember',keep:true,take:[],state:{item:'c_lantern',to:'lit'},set:'c_lanternLit',say:"I tip the lantern and touch a coal to the wick. It takes, and the glass fills with gold."},
  {a:'c_lantern',b:'a_matches',keep:true,take:[],state:{item:'c_lantern',to:'lit'},set:'c_lanternLit',say:"A match, the glass lifted, the wick. It takes.",fx:s=>{s.a_matchN=(s.a_matchN==null?3:s.a_matchN)-1;if(s.a_matchN<=0)BL.drop('a_matches')}},
  {a:'c_lantern',b:'a_flame',keep:true,take:['a_flame'],state:{item:'c_lantern',to:'lit'},set:'c_lanternLit',say:"I light the wick from the burning nest and drop the rest in the dirt and step on it."},
  {a:'c_lantern',b:'a_coal',keep:true,take:['a_coal'],state:{item:'c_lantern',to:'lit'},set:'c_lanternLit',say:"I blow on the coal and touch it to the wick. It takes."}
 ],
 things:{
  /* ================= the pond ================= */
  'c_pond.water':{at:[820,770,230,60],label:'The water at my feet',mat:'water',world:'c_drop',vname:{take:s=>s.c_drank?'Drink again':'Drink'},
   look:s=>winter(s)?"Ice at the edge, a hand thick, with grass frozen into it.":gate(s)===0?"The water has drawn back off the mud, leaving a dark rim and the prints of everything that came to drink.":"Still water at my feet, clear at the edge, the sky laid flat on it.",
   verbs:{take:[{if:s=>!s.c_drank,set:'c_drank',say:[q('drink',0),q('drink',1),q('drinksmell',0)],essentials:"Keep the spring covered and the ground above it clear. Rain barrels are for seedlings. Doubtful water is filtered, then boiled."},
     {say:[q('drinksmell',2),q('drinksmell',3)]}],
    listen:{say:"Only a lap at the edge, and under it the small clicks of things living in the mud.",sfx:['waters_drip_1',{v:.09}]}},
   use:{a_bucket:FILL('pond'),'*':{say:"I hold it over the water and think better of it."}},accepts:['a_bucket'],
   nudge:["{note:still water. where does it come from?}"]},
  'c_pond.sky':{at:[800,640,200,60],label:'The sky in the pond',mat:'water',world:'c_drop',look:hT('water','sky'),sign:s=>wxEve(s)?'c_halo':null,
   read:{say:["In the pond, the moon, and round it a ring, wide and pale. Inside the ring the stars are few.","The air is very still. Nothing in the reeds is moving."]},
   look2:s=>late(s)?[q('pondsky',0),q('pondsky',1),q('pondsky',2)]:null},
  'c_pond.cattail':{at:[200,690,170,140],label:'The cattails',mat:'fibre',look:hT('water','cattail'),look2:"Cattails. The fluff comes away at a touch.",
   verbs:{take:[{if:s=>!BL.has('a_fluff')&&!BL.has('a_tinder'),say:"I pull a head apart. A fistful of fluff, pale as smoke.",give:'a_fluff'},{say:"I have some already. The rest can stay and hold the bank."}]}},
  'c_pond.frogs':{at:[620,740,140,70],label:'The frogs',mat:'alive',look:s=>s.c_frogs?"The frogs are back at it, the whole edge of the pond going like a pulse.":"Silence where the frogs were. They stopped when I came.",
   verbs:{listen:[{if:s=>!s.c_frogs,set:'c_frogsWait',say:"I listen. Nothing. They stopped when I came, and they're waiting to see what I am. {note:sit. be a stone}",sfx:null},{say:hT('water','frogs'),sfx:'frog'}],
     take:{say:"I reach. The frog nearest me is a ring on the water, and then not even that.",grasp:true}},
   nudge:["{note:things come back when you stop}"]},
  'c_pond.page':{at:[1150,740,60,40],label:'Something in the cattails',when:s=>!!s.c_frogs&&!pg(s,2),
   draw:s=>`<g transform="translate(1150 742) rotate(-14)" opacity=".9"><rect x="-16" y="-10" width="32" height="20" rx="2" fill="#e8dcc4"/><path d="M-10 -3h20M-10 3h14" stroke="#8a7a60" stroke-width="1.4" opacity=".6"/></g><path d="M1132 760q6 -40 2 -80M1170 762q-4 -44 4 -86" stroke="#3a4a2a" stroke-width="5" fill="none"/>`,
   look:"Low in the cattails, something pale that isn't a cattail.",
   /* the page's last line says the leaves are falling: only in the fall; in any other season the hand just folds it in */
   verbs:{take:{say:s=>[q('sec_pg2',0),q('sec_pg2',1),q('sec_pg2',2),fall(s)?q('sec_pg2',3):"I fold it in with the first one."],fx:addPage(2),sfx:['paper_1',{v:.12}],hint:true}}},
  'c_pond.mud':{at:[430,830,120,40],label:'Mud at the edge',mat:'earth',look:q('water',1),look2:"My own prints among the others now, filling slowly."},
  'c_pond.reeds':{at:[1420,700,160,120],label:'The far reeds',look:hT('water','reeds'),verbs:{listen:{say:"A slow beat of wings, going away down the valley."}}},
  'c_pond.uphill':{at:[1540,600,60,90],label:'The sound of moving water',look:"Uphill, out of sight, water is moving.",go:'c_ditch'},
  'c_pond.down':{at:[60,600,60,90],label:'Where the pond spills out',look:"Where the pond spills out through the cattails, a slow trickle wanders off downhill.",go:'c_low'},
  'c_pond.meadow':{at:[330,560,110,50],label:'The high grass, past the barn',when:late,look:"Past the cattails the high grass has gone silver. The sky over it is huge.",go:'c_night'},
  'c_pond.yard':{at:[800,860,130,40],label:'The path back to the yard',look:"The path back up to the yard.",go:'a_yard'},
  'c_pond.swallows':{at:[560,520,150,70],label:'Swallows over the water',when:s=>wxToday(s)&&!s.c_stormed,sign:'c_swallows',mat:'alive',
   look:"Swallows over the pond, low, so low their wings touch the water and leave rings.",
   read:{say:["They fly a hand above the grass and the water, back and forth, fast. The flies they hunt have come down low, and so have they.","Something in the air is pressing everything down."]}},
  'c_pond.weather':{at:[1100,300,260,140],label:'The weather turning',when:s=>wxToday(s)&&late(s)&&!s.c_stormed,look:[q('waters_storm0',0),q('waters_storm0',2)],go:'c_storm'},

  /* ================= the ditch and the headgate ================= */
  'c_ditch.wheel':{at:[800,480,70,70],label:'The wheel on the headgate',mat:'metal',glyph:'ring',
   draw:s=>{const g=gate(s);return `<g opacity=".8"><path d="M772 452a40 40 0 0 1 56 0" stroke="#e8f0f4" stroke-width="3" fill="none" opacity=".45"/>${g>=1?[0,1,2].map(i=>`<ellipse cx="${822+i*6}" cy="${528+i*22}" rx="2.4" ry="4" fill="#cfe6f4" class="pulse" style="animation-delay:-${i*.7}s"/>`).join(''):''}<path d="M760 ${560-g*8}H840" stroke="#cfe6f4" stroke-width="3" opacity="${.25+g*.08}"/></g>`},
   look:s=>gate(s)==1&&!s.c_gateTouched?["The wheel is worn bright where hands turned it. Under it, the board stands a hand's width off the sill.","Someone set it just so."]:["The wheel. The board stands "+["down on the sill","a hand's width up","two hands up","three hands up, high","as high as it goes"][gate(s)]+"."],
   onLook:{if:s=>!s.c_gateTouched,set:'c_gateTouched'},
   nudge:s=>!s.c_ditchSet?["{note:watch where it goes before you change it}","{note:the water knows the way down}"]:null,
   /* three words only, so raising and lowering are always both on the fan. Lowering is Make until the hands let go of
      making (chapter four); from then on it is a letting go (lowerV, swapped in on arrival) */
   vname:{open:'Raise the board',make:'Lower the board',release:'Lower the board'},
   verbs:{open:TURN_UP,make:TURN_DOWN,
    stay:[{if:s=>!s.c_watched,set:'c_watched',say:[q('gateleave',0),q('gateleave',1)],letgo:'watch'},{say:[q('waters_hgate',0),q('waters_hgate',1)]}]}},
  'c_ditch.frame':{at:[690,610,36,90],label:'The frame of the headgate',mat:'wood',glyph:'eye',
   look:s=>s.c_watched?[q('ditchread',0),q('ditchread',2),{l:"Observation is the highest skill on a homestead."},q('ditchread',4)]:"The frame of the headgate, grey and split along the grain. Something is carved on it, very small, and the light is going.",
   verbs:{listen:{say:"I put my ear to the post. The whole creek, coming through the wood as a hum."},ask:{say:"I ask what it's for. The water answers by going where it's let."}}},
  'c_ditch.split':{at:[700,812,110,50],label:'Where the side ditch leaves',draw:D.lateral,mat:'earth',accepts:['c_check'],sign:'c_flow',
   read:{say:s=>[splitLook(s),"Whoever set the wheel knew this. The water goes only where it is let."]},
   look:splitLook,look2:splitLook,
   nudge:s=>!s.c_check?["{note:two grooves, facing. for what?}","{note:the water goes where it's let}"]:gate(s)<2?["{note:the board is in. the water is too low}"]:null,
   verbs:{take:[{if:s=>!!s.c_check,say:"I work the short board up out of its grooves. The water drops back into its old road.",give:'c_check',unset:'c_check',fx:s=>{settle(s)}},{say:"Two grooves in the banks, and nothing in them. My fingers fit them exactly."}],
    listen:{say:s=>[s.water?"A new small sound: the side ditch running, going off through the grass toward the garden.":"Only the main ditch, going on toward the pond."]}},
   use:{c_check:{say:s=>{s.c_check=1;const f=settle(s);return ["The short board slides down the grooves as if it knew the way, and stops on the sill. The water piles up behind it.",splitLook(s)].concat(SKILL(s))},take:'c_check',hint:true},
    a_bucket:FILL('ditch'),'*':{say:"It doesn't belong in the ditch."}}},
  'c_ditch.low':{at:[1120,712,90,50],label:'A low place in the bank',draw:D.spill,mat:'earth',sign:'c_silt',
   read:{say:["Past the low place the grass is greener than anywhere on the field, and under it the soil is fine and grey.","Every time this bank went over, the water left its silt there, and walked away."]},
   look:s=>gate(s)>=4?"Water pours over the low place in the bank and goes off across the field where nothing asked for it.":"A low place in the bank, worn smooth. The grass on the far side grows greener than anywhere else.",
   verbs:{listen:{say:s=>[gate(s)>=4?"Water talking in a new place, across the field. It's going somewhere it hasn't been told.":"Nothing. Wet grass. A cricket."]}}},
  'c_ditch.board':{at:[300,540,60,40],label:'A short board in the willows',when:s=>!s.c_checkTaken,draw:D.board,mat:'wood',
   look:"A short board lies in the willows, cut to a width, its ends worn smooth.",verbs:{take:{say:"I pull the board out of the willows. Cut to a width, worn at the ends, as if it fit something.",give:'c_check',set:'c_checkTaken'}}},
  'c_ditch.water':{at:[800,820,150,70],label:'The water under the board',mat:'water',world:'c_body',
   look:hT('ditch','water'),verbs:{soften:{say:[q('waters_hgfeel',0),q('waters_hgfeel',1)],letgo:'hgfeel'},listen:{say:"It doesn't want anything. It just goes downhill."},
    take:{say:[q('waters_hgfeel',0)]}},
   use:{a_bucket:FILL('ditch')},accepts:['a_bucket']},
  'c_ditch.willow':{at:[300,430,200,110],label:'The willows',mat:'alive',look:hT('ditch','willow')},
  'c_ditch.up':{at:[1500,520,90,90],label:'Upstream',look:"Upstream, the creek, loud between spruce.",go:'c_creek'},
  'c_ditch.down':{at:[960,866,100,34],label:'Down to the pond',look:"The ditch goes on down to the pond.",go:'c_pond'},
  'c_ditch.garden':{at:[150,850,90,40],label:'The side ditch, toward the garden',look:s=>s.water?"A dark line of wet runs off through the grass toward the garden beds.":"The side ditch runs off toward the garden, dry, a line of dust in the grass.",go:'d_garden',
   verbs:{listen:{say:s=>[s.water?"Water, going away from me through the grass, and the beds at the end of it.":"Nothing in it yet."]}}},
  'c_ditch.weather':{at:[1100,240,260,140],label:'The weather turning',when:s=>wxToday(s)&&late(s)&&!s.c_stormed,look:[q('waters_storm0',0),q('waters_storm0',2)],go:'c_storm'},

  /* ================= the creek: boots, and the cairn stone ================= */
  'c_creek.bank':{at:[330,790,130,70],label:'A flat rock on the bank',mat:'stone',
   look:s=>s.c_bare?"The flat rock on the bank, warm from my sitting, and the cold stones beyond it.":"A flat rock on the bank, dry, a good place to sit and unlace boots.",
   verbs:{take:[{if:s=>!s.c_bare,say:"I sit on the rock and unlace my boots and set my bare feet on the stones. Cold. Every pebble, separately.",give:'c_boots',set:'c_bare',letgo:'shoes',sfx:'c_bare'},
     {if:s=>BL.has('c_boots'),say:"I sit and pull my boots back on. My feet go deaf.",take:'c_boots',unset:'c_bare'},{say:"My boots aren't here."}],
    stay:{say:"I sit on the rock with the creek going past my feet, and do nothing, which takes a while to get good at."}}},
  'c_creek.stone':{at:[1020,822,95,45],label:'A flat stone in the shallows',mat:'stone',glyph:'circle',
   look:s=>s.c_bare?hotT('creek','stone'):"Out in the current, a flat stone, dry on top. Something is scratched on it. The rocks between here and there are slick and round.",
   look2:s=>s.c_bare?hotT('creek','stone',true):null,
   onLook:{if:s=>!!s.c_bare,fx:s=>markNote(s,2),hint:true},
   nudge:["{note:boots slide. feet hold}"],
   verbs:{take:[{if:s=>!s.c_bare,say:"I step out in my boots. The first rock rolls and I'm wet to the shin, and back on the bank.",trace:'water',grasp:true},
     {say:"I wade out to it. My bare feet find the stones the way hands find a rail in the dark."}],
    listen:{say:"The creek runs past it, saying the same thing over and over.",sfx:['loop_trickle_1',{v:.12}]}}},
  'c_creek.cold':{at:[760,700,140,80],label:'The cold water',mat:'water',world:'c_drop',look:hT('creek','cold'),
   use:{a_bucket:FILL('creek')},accepts:['a_bucket'],verbs:{listen:{say:"Loud, and under the loud, a thousand small voices taking turns."}}},
  'c_creek.snow':{at:[800,360,260,90],label:'The high country',look:hT('creek','snow'),
   verbs:{ask:{say:[q('creekup',1),q('creekup',2)]},listen:{say:"Wind, a long way up, coming down."}}},
  'c_creek.spruce':{at:[150,640,140,160],label:'The spruce',mat:'alive',look:hT('creek','spruce')},
  'c_creek.dipper':{at:[620,760,50,40],label:'A small grey bird',mat:'alive',look:hT('creek','waters_dipper')},
  'c_creek.ditch':{at:[560,878,90,24],label:'Down along the ditch',look:"Back down, along the ditch.",go:'c_ditch'},
  'c_creek.pool':{at:[1420,760,90,80],label:'Downstream',look:"Downstream, the creek drops over a lip of stone into something deeper.",go:'c_pool'},
  'c_creek.woods':{at:[120,520,80,80],label:'Into the trees',look:"Into the trees, where the spruce go dark.",go:'b_woods'},

  /* ================= the spring box ================= */
  'c_spring.lid':{at:[810,546,170,30],label:'The heavy lid',draw:D.lid,mat:'wood',vname:{take:s=>s.c_lidOpen?'Slide it back':null,release:s=>s.c_lidOpen?'Let it down':null},
   look:s=>s.c_lidOpen?"The lid, slid aside. Light is getting in.":hotT('waters_spring','lid'),
   nudge:s=>s.c_lidOpen?["{note:no light, no leaves}"]:null,
   verbs:{open:[{if:s=>!s.c_lidOpen,set:['c_lidOpen','c_lidOnce'],say:[q('waters_slid',0),q('waters_slid',1),q('waters_slid',2)],essentials:"A spring box must be covered: no livestock, debris or light. Never graze or compact the ground uphill of a spring.",sfx:['wood_knock_1',{v:.1,rate:.6}]},{say:"It's open. The water lies there with the sky on it."}],
    take:LIDSHUT,release:LIDSHUT,
    listen:{say:"Nothing. It makes no sound. It has been doing this all day."}}},
  'c_spring.box':{at:[810,560,150,34],label:'The water in the box',when:s=>!!s.c_lidOpen,mat:'water',world:'c_drop',
   look:s=>s.c_fouled?"Leaves on the water, and the sand under them moving anyway.":q('waters_slid',1),
   vname:{take:s=>s.c_fouled?'Lift the leaves out':null,release:s=>s.c_fouled?'Lift the leaves out':null},
   verbs:{take:LEAVES,release:LEAVES},
   use:{a_bucket:FILL('spring')},accepts:['a_bucket']},
  'c_spring.uphill':{at:[1100,500,140,60],label:'The soft ground above',vname:{take:s=>s.c_cleared?null:'Lift the branch off',release:s=>s.c_cleared?null:'Lift the branch off',make:'Lay a path round'},draw:s=>s.c_cleared?'':D.branch,mat:'earth',
   look:s=>s.c_cleared?"The soft green ground above the box, clear now. My own prints go around it, not across.":winter(s)&&s.c_branchW?"A branch down across the soft ground above the box, snow on it, its needles brown.":[q('waters_sclear',0)],
   verbs:{take:BRANCH,release:BRANCH,
    make:[{if:s=>!s.c_path,set:'c_path',say:"I set three flat stones round the edge of the soft ground, a path that goes around it instead of across.",sfx:['arc_stone_1',{v:.08}]},{say:"The three stones lie where I set them. My feet already know to use them."}],
    soften:{say:"I step off the soft ground and go around. Whatever happens up here happens, a few days later, in the house's cup."}}},
  'c_spring.pipe':{at:[1100,760,100,60],label:'The pipe',mat:'metal',look:hT('waters_spring','pipe'),sign:s=>s.c_fouled?'c_seep':null,
   read:{say:["I cup my hand under the pipe and drink. Cold, and under the cold a brown taste, like tea left in the pot.","Leaves. Something has got into the box."]},
   verbs:{take:[{if:s=>!s.c_sdrank,set:'c_sdrank',say:[q('waters_sdrink',0),q('waters_sdrink',1),q('waters_sdrink',3)],essentials:"Doubtful water: filter first, then a rolling boil for one minute (three, above 6,500 feet)."},
     {say:s=>[s.c_fouled?"It runs a little brown, and tastes of leaves.":"Cold over my wrists. Later, boiled, it will be tea."]}],listen:{say:"A trickle at the mouth of the pipe, going down to the house."}},
   use:{a_bucket:[{if:s=>!!s.c_fouled,say:"It comes out tasting of leaves. Something's got into the box."},...FILL('spring')]},accepts:['a_bucket']},
  'c_spring.stone':{at:[1010,698,50,24],label:'A loose stone at the corner',mat:'stone',look:hT('waters_spring','stone'),
   vname:{ask:'Lift it'},
   verbs:{ask:STONE,take:STONE}},
  'c_spring.ferns':{at:[260,620,90,60],label:'The ferns',mat:'alive',look:hT('waters_spring','ferns')},
  'c_spring.seep':{at:[690,716,60,30],label:'The cold seep',when:s=>!!s.c_toadMet,draw:D.seep,ringed:s=>true,mat:'water',
   look:"Where the toad sat, the stones sweat. The coldest place on the hill. Anything left here keeps."},
  'c_spring.house':{at:[200,840,100,50],label:'Down to the house',look:"The pipe runs down through the grass to the house.",go:'c_house'},

  /* ================= the low meadow ================= */
  'c_low.flood':{at:[1400,800,80,40],label:'Standing water',when:s=>!!s.c_flooded,draw:D.flood,mat:'water',
   look:"Water standing where the meadow was, the sedges up to their necks in it.",verbs:{listen:{say:"Small sounds everywhere: things that live in grass, finding out they live in water now."}}},
  'c_low.jar':{at:[330,610,40,50],label:'A jar on the willow',look:hT('waters_low','jar'),
   verbs:{open:[{if:s=>!s.c_jar1,set:'c_jar1',say:[q('waters_low0',1),q('waters_low0',2)],sfx:['jar_1',{v:.1}]},
     {if:s=>!!s.c_lookedUp&&!s.c_jar2,set:'c_jar2',say:[q('waters_lsome',2),q('waters_lsome',3)],sfx:['paper_1',{v:.1}]},
     {if:s=>!!s.c_lstay&&!s.c_jar3,set:'c_jar3',say:[q('waters_lstay',3),q('waters_lstay',4)]},
     {say:"I roll the drawing back up and tie the jar to the willow, the way it was."}]},
   nudge:s=>s.c_jar1&&!s.c_lookedUp?["{note:who is down here?}"]:null},
  'c_low.tracks':{at:[260,850,150,30],label:'Tracks in the mud',mat:'earth',look:hT('waters_low','tracks'),
   verbs:{ask:{say:[q('waters_lsome',0),q('waters_lsome',1),q('waters_lup',0),q('waters_lup',1),q('waters_lup',2)],set:'c_lookedUp'},
    stay:{say:[q('waters_lup',0),q('waters_lup',1),q('waters_lup',2)],set:'c_lookedUp'}}},
  'c_low.fish':{at:[930,722,100,30],label:'A shadow in the water',mat:'alive',look:hT('waters_low','fish'),
   verbs:{take:{say:[q('waters_lgrab',0),q('waters_lgrab',1),q('waters_lgrab',2)],grasp:true,trace:'mud'},
    listen:{say:[q('waters_lfish',0),q('waters_lfish',1)],essentials:"Leave the old ones and the small ones. Take what you'll eat from a pool, and stop before it goes quiet."},
    stay:{say:[q('waters_lstay',0),q('waters_lstay',1),q('waters_lstay',2)],set:'c_lstay',letgo:'fish'}}},
  'c_low.sedge':{at:[900,800,200,40],label:'Sedges',mat:'alive',look:hT('waters_low','sedge')},
  'c_low.sky':{at:[600,690,160,40],label:'The sky in the slow water',mat:'water',world:'c_drop',look:hT('waters_low','sky'),use:{a_bucket:FILL('low')},accepts:['a_bucket']},
  'c_low.edge':{at:[640,780,150,40],label:'The edge of the slow water',mat:'water',look:"The edge of the slow water, soft mud going down into it.",vname:{open:'Wade in'},
   verbs:{open:{say:[q('waters_lwade',0),q('waters_lwade',1),q('waters_lwade',2),q('waters_lwade',3),q('waters_lwade',4)],trace:'mud',letgo:'root'}}},
  'c_low.pond':{at:[1520,560,80,80],label:'Back up to the pond',look:"The trickle, back uphill to the pond.",go:'c_pond'},

  /* ================= the pool and the ford ================= */
  'c_pool.ford':{at:[820,770,70,26],label:'The biggest flat stone',mat:'stone',ringed:s=>!!s.c_heronTaught&&!s.c_crossed,look:["Scratched deep in the big stone, by someone who meant it:",{l:"Use the ford. I mean it."}],
   sign:'c_heron',read:{say:["I look at the stones the way a heron would. On the big flat ones, a stride apart, white splashes where something tall has stood. On the round ones, nothing."]},
   vname:{open:'Cross the stones'},
   verbs:{open:[
     {if:s=>!s.c_crossed&&!read('c_heron')&&!s.c_fordStop,set:'c_fordStop',say:["I step onto the nearest stone. It rolls, and I'm in to the shin, cold, and back on the bank.","{note:which stones would a heron trust?}"],trace:'water',grasp:true},
     {if:s=>!s.c_crossed&&!read('c_heron'),set:'c_crossed',sign:'c_heron',say:["This time I look first. White splashes on the big flat stones, and nowhere else.",q('waters_pford',0),q('waters_pford',1),q('waters_pford',2),q('waters_pford',3)],sfx:['step_stone_1',{v:.1}],hint:true},
     {if:s=>!s.c_crossed,set:'c_crossed',say:[q('waters_pford',0),q('waters_pford',1),q('waters_pford',2),q('waters_pford',3)],sfx:['step_stone_1',{v:.1}],hint:true},
     {say:"Stone to stone, back across. None of them rocks."}]}},
  'c_pool.deep':{at:[800,650,200,50],label:'The deep middle',mat:'water',world:'c_drop',look:hT('waters_pool','deep'),vname:{open:'Wade in'},
   verbs:{open:{say:[q('waters_pwade',0),q('waters_pwade',1),q('waters_pwade',2)],essentials:"Brown trout spawn in fall, scrubbing nests called redds into clean gravel at the tail of a pool. Don't wade across redds.",set:'c_waded',grasp:true,trace:'water',pen:'fast'},
    listen:{say:"Under the noise of the fall, a deeper sound, like something turning over in its sleep."}}},
  'c_pool.redds':{at:[760,806,200,30],label:'Pale patches in the gravel',look:hT('waters_pool','redds'),look2:s=>s.c_waded?"Pale patches swept clean. I nearly walked through them.":null},
  'c_pool.fall':{at:[800,530,90,60],label:'The fall',mat:'water',world:'c_drop',look:hT('waters_pool','fall'),
   verbs:{stay:{say:[q('waters_psit',0),q('waters_psit',1),q('waters_psit',2)],letgo:'pool'},listen:{say:[q('waters_psit',1)]}}},
  'c_pool.dipper':{at:[1060,586,40,30],label:'A small grey bird',mat:'alive',look:hT('waters_pool','dipper')},
  'c_pool.far':{at:[1380,700,90,50],label:'A flat stone on the far bank',when:s=>!!s.c_crossed,draw:s=>summer(s)&&!pg(s,4)?D.farPage:'',mat:'stone',
   look:s=>summer(s)&&!pg(s,4)?(s.c_stormed?"The storm has shifted the flat stone a hand's width. Under its edge, a corner of paper. Dry.":"On the far bank, a flat stone set deep, and under it a corner of paper. Dry."):"A flat stone on the far bank, warm, with the river going round it.",
   verbs:{take:[{if:s=>summer(s)&&!pg(s,4)&&!s.c_stormed,say:["I get my fingers under it and pull. It doesn't move. It is set into the bank like a tooth.","{note:the river will move it before I do}"]},
     {if:s=>summer(s)&&!pg(s,4),say:["It lifts now, easily, as if the water had loosened it for me.",q('sec_pg4',0),q('sec_pg4',1)],fx:addPage(4),sfx:['paper_1',{v:.12}],hint:true},{say:"I lift it. Underneath, damp sand and a beetle who wasn't expecting me. I set it back."}],
    stay:{say:[q('waters_psit',0),q('waters_psit',1)]}}},
  'c_pool.bend':{at:[150,620,90,80],label:'Downstream, the bend',look:"Downstream, where the old creek bed bends, a stand of black-barked trees.",go:'c_bend'},
  'c_pool.creek':{at:[1500,460,80,80],label:'Back up the creek',look:"Back up along the creek.",go:'c_creek'},

  /* ================= the bend ================= */
  'c_bend.trees':{at:[980,430,260,150],label:'The old fruit trees',mat:'alive',
   look:s=>s.c_stripped?"Bare branches, picked clean. They look lighter, like a room someone has moved out of.":"Chokecherry and wild plum, black-barked, older than the fence. The last of the fruit hangs dark among the leaves.",
   verbs:{take:[{if:s=>!s.c_handful,set:'c_handful',say:"A handful, dark and cold.",give:'c_cherries'},
     {if:s=>!s.c_stripped,set:'c_stripped',say:[q('waters_bare',0)],pen:'fast',grasp:true},
     {say:"There's nothing left on them."}],
    stay:[{if:s=>!s.c_stripped,say:[q('waters_leave',2),q('waters_leave',3)],letgo:'leave'},{say:"I stand with them. Bare, they don't seem to hold it against me."}],
    listen:{say:"A thin whistle in the branches, like wire. Then many."}}},
  'c_bend.post':{at:[150,560,40,90],label:'A fence post',mat:'wood',look:[q('waters_bend',1),q('waters_bend',2)]},
  'c_bend.stone':{at:[1190,805,70,26],label:'A flat stone at the water',mat:'stone',
   look:s=>s.c_stripped?"Under the flat stone at the water's edge, a jar. A note.":"A flat stone at the water's edge.",
   verbs:{take:[{if:s=>!!s.c_stripped&&!s.c_bareNote,set:'c_bareNote',say:[q('waters_bare',1),q('waters_bare',2)]},{say:"Cold underneath. A crawdad backs away from the light."}]}},
  'c_bend.pool':{at:[1520,560,80,80],label:'Back up to the pool',look:"Back upstream to the pool.",go:'c_pool'},

  /* ================= the night meadow ================= */
  'c_night.pole':{at:[1040,230,60,60],label:'A modest star',look:hT('waters_night','pole'),
   verbs:{stay:{say:[q('waters_nstill',1),q('waters_nstill',2)],letgo:'pole'},ask:{say:[q('waters_nstill',0),q('waters_nstill',1),q('waters_nstill',2)]},listen:{say:"Nothing. The whole sky turning, without a sound."}}},
  'c_night.river':{at:[800,280,300,100],label:'The river of stars',look:hT('waters_night','river'),
   verbs:{make:{say:[q('waters_ncount',0),q('waters_ncount',1)]},take:{say:"I reach up. My hand covers half the sky and none of it."}}},
  'c_night.owl':{at:[1430,604,40,40],label:'Two small lamps in a tree',mat:'alive',look:hT('waters_night','owl'),verbs:{listen:{say:"It answers something far off. Something far off answers it."}}},
  'c_night.grass':{at:[300,840,160,50],label:'The grass by my head',mat:'alive',look:hT('waters_night','grass')},
  'c_night.ridge':{at:[300,790,200,30],label:'The ridge',look:hT('waters_night','ridge'),verbs:{listen:{say:[q('waters_nmeteor',2),q('waters_nmeteor',3)]}}},
  'c_night.yard':{at:[800,870,130,30],label:'Back to the house',look:"The pale path back to the house, through the dark.",go:'c_house'},

  /* ================= the storm and the rain ================= */
  'c_storm.tower':{at:[1100,260,300,180],label:'The thunderhead',look:hT('waters_storm','tower'),verbs:{listen:{say:"A grumble, far off and enormous, that I feel in my chest before my ears."}}},
  'c_storm.curtain':{at:[1160,640,260,140],label:'The grey curtain',look:hT('waters_storm','curtain')},
  'c_storm.hoops':{at:[420,730,300,70],label:'The hoops over the beds',look:s=>cloth(s)?"The hoops wear their white cloth already, weighed at the edges with stones.":hotT('waters_storm','hoops')},
  'c_storm.roll':{at:[860,770,80,30],label:'A roll of white cloth',when:s=>!cloth(s),look:[hotT('waters_storm','roll'),"It's down there by the beds, and the curtain is already halfway across the field."]},
  /* three ways to meet the hail, each its own act (not exits: they all end in the rain, and would share one name) */
  'c_storm.eave':{at:[200,540,140,90],label:'The barn eave',look:"The eave of the barn, deep and dry, close enough to run to.",vname:{open:'Run for the eave'},
   verbs:{open:{say:s=>{hail(s,'eave');return ["{fast}I run for the barn and get under the eave as the first ice hits, white, small, then bigger.{/fast}","I crouch there with my back to the boards and watch the world turn to noise."]},go:'c_rain'}}},
  'c_storm.spruce':{at:[1480,520,120,140],label:'A spruce at the edge of the trees',look:"A spruce at the edge of the trees, its lowest branches sweeping the ground.",vname:{open:'Get under it'},
   verbs:{open:{say:s=>{hail(s,'spruce');return [q('waters_sfear',0),q('waters_sfear',1)]},go:'c_rain'}}},
  'c_storm.rise':{at:[800,820,200,60],label:'Here, on the rise',look:hT('waters_storm','light'),
   verbs:{stay:{say:s=>{hail(s,'rise');return [q('waters_swatch',0),q('waters_swatch',1)]},go:'c_rain',pen:'slow'},
    listen:{say:s=>{hail(s,'rise');return [q('waters_swatch',0),q('waters_swatch',1)]},go:'c_rain'}}},
  'c_rain.open':{at:[800,560,240,140],label:'Out in the open rain',look:hT('waters_rain','threads'),vname:{open:'Walk out into it'},
   verbs:{open:[{if:s=>!s.c_walkedOut,set:'c_walkedOut',say:[q('waters_sfear',2),q('waters_rain0',0),q('waters_rain0',1),{l:"Afraid no more, walk into the stormy night."}],letgo:'rain',trace:'water'},{say:[q('waters_rain0',2)]}]}},
  'c_rain.puddle':{at:[820,850,150,30],label:'A puddle',mat:'water',look:hT('waters_rain','puddle'),world:'c_drop'},
  'c_rain.willow':{at:[1400,660,120,120],label:'The willow in its own small lake',mat:'alive',look:hT('waters_rain','willow')},
  'c_rain.leaf':{at:[480,690,70,40],label:'A drop on a leaf',mat:'water',world:'c_drop',look:hT('waters_rain','leaf')},
  'c_rain.worm':{at:[640,830,50,24],label:'A worm on the wet ground',when:s=>!s.c_worm,mat:'alive',look:()=>hotT('waters_rain','worm')[0],
   verbs:{take:{say:()=>[hotT('waters_rain','worm')[1]],set:'c_worm',letgo:'worm'}}},
  'c_rain.after':{at:[180,820,120,50],label:'Down to the beds, after',look:[q('waters_safter',2)],go:'d_beds',
   verbs:{listen:{say:"The storm walks off east, grumbling."}}},

  /* ================= the house, outside ================= */
  'c_house.door':{at:[1070,545,90,130],label:'The door',draw:s=>s.lamp&&s.c_doorOpen?D.doorOpen:'',mat:'wood',look:hT('house','door'),go:'c_front',
   verbs:{open:{say:"The door opens before I push.",set:'c_doorOpen',go:'c_front',act:'housein'},
    ask:[{if:s=>!s.c_knocked,set:'c_knocked',say:[q('knock',0)]},{say:"I knock again. The house has already answered."}],
    listen:{say:"Inside, nothing. A tick, maybe, as the walls give up the day's warmth."}}},
  'c_house.wall':{at:[400,600,150,90],label:'The cob wall',mat:'earth',look:hT('house','wall'),
   verbs:{listen:{say:"I lay my palm flat on it. It's warmer than the air, still giving back the afternoon."}}},
  'c_house.around':{at:[1300,600,90,120],label:'The corner of the house',look:"The wall goes on round the corner, soft-cornered, the colour of the ground.",vname:{open:'Walk round it'},
   verbs:{open:[{if:s=>!s.c_walked,set:'c_walked',say:[q('housewalk',0),q('housewalk',2)],essentials:"About 1 part clay soil to 3-4 parts sharp sand, straw at 15-20%, until a twisted rope of it holds. Screen the soil through 1/2-inch mesh."},{say:"Around again. Each layer set, left to dry, and the next one on it."}]}},
  'c_house.roof':{at:[780,240,300,90],label:'The grass roof',mat:'alive',look:hT('house','roof')},
  'c_house.chimney':{at:[1127,237,60,80],label:'The chimney',look:s=>s.stove?"Smoke rising from the chimney: my fire, inside, telling the whole valley someone is home.":"A cold chimney. The first smoke from it will be mine."},
  'c_house.window':{at:[560,480,90,90],label:'The house window',mat:'glass',look:s=>s.lamp?"The window glows. I lit that. It looks different from out here.":"Dark glass, and in it the last of the sky."},
  'c_house.spring':{at:[1480,470,90,70],label:'The path up the hill',look:"A path climbs the hill behind the house, toward the ferns.",go:'c_spring'},
  'c_house.cellar':{at:[170,690,100,80],label:'A door in the bank',look:"Low in the bank beside the house, a door set into the hill.",go:'c_cellar'},
  'c_house.yard':{at:[800,866,140,34],label:'Back to the yard',look:"Back across to the yard.",go:'a_yard'},
  'c_house.swallows':{at:[820,330,170,70],label:'Swallows under the eave',when:s=>wxToday(s)&&!s.c_stormed,sign:'c_swallows',mat:'alive',
   look:"The swallows are out from under the eave, all of them, flying low across the yard.",
   read:{say:["They skim the grass, a hand above it, back and forth, fast. Whatever they hunt has come down low, and so have they.","The air is pressing everything down. Even the smoke."]}},
  'c_house.sky':{at:[1380,170,90,90],label:'A ring round the moon',when:wxEve,sign:'c_halo',
   draw:s=>`<g opacity=".7"><circle cx="1380" cy="170" r="16" fill="#efe6d2" opacity=".8"/><circle cx="1380" cy="170" r="70" fill="none" stroke="#e8e4f0" stroke-width="5" opacity=".3"/></g>`,
   look:"Over the roof, the moon, and a pale ring round it, wide as a hand held up.",
   read:{say:["A ring round the moon, very wide, the stars inside it thin and few.","Tomorrow the weather turns."]}},

  /* ================= the front room ================= */
  'c_front.lamp':{at:[860,560,60,90],label:'The oil lamp',draw:D.lampLow,mat:'glass',snd:['glass_1',{v:.06}],
   sign:s=>s.lamp&&fall(s)&&chapN(s)>=4?'c_wick':null,
   read:{say:["The wick is burned down to a stub, and the flame sits on it like a bead. The oil in the glass is a finger deep.","On the lamp's base, a strip of old tape, and on the tape, in pencil:",{l:"You can't see the light on the hill with the porch light on."}]},
   vname:{release:s=>s.lamp?'Let it go out':null},
   look:s=>({lit:"The flame stands in its glass, steady. The whole room has arranged itself around it.",low:"A bead of gold on the wick. The room has come closer.",out:"The lamp, out. The glass still warm."}[s.c_lampSt]||hotT('inside','lamp')),
   nudge:s=>!s.lamp&&!s.c_lampEver?["{note:a flame from somewhere}"]:s.lamp&&!s.c_lampOut?["{note:the window shows only the room}"]:null,
   verbs:{take:DOWN,soften:DOWN,release:DOWN,
    open:[{if:s=>!!s.lamp&&!s.c_lampBase,set:'c_lampBase',say:["I lift the lamp to trim the wick.",q('hearth_lashow',2),q('hearth_lashow',3)]},{if:s=>!s.lamp,say:"I lift the glass chimney. The wick is trimmed, waiting. {note:it wants a flame}"},{say:"I trim the wick a little. The flame stands up straighter."}],
    listen:{say:s=>[s.lamp?"A small hiss, like breath through teeth.":"Nothing. Oil, waiting."]}},
   use:{a_ember:LIGHT('ember'),a_matches:LIGHT('match'),a_coal:LIGHT('coal'),a_flame:LIGHT('flame'),c_lantern:[{if:s=>BL.st('c_lantern')=='lit',...LIGHT('lantern')[1]},{say:"The lantern's dark too."}],
    '*':{say:"It wants a flame."}},accepts:['a_ember','a_matches','a_coal','a_flame']},
  'c_front.letter':{at:[665,630,70,40],label:'The letter',mat:'fibre',world:s=>s.c_letterOpen?'c_ink':null,
   look:s=>s.c_letterOpen?"The letter, folded along its old folds. A small blot where the pen stopped to think.":q('letter',0),
   verbs:{open:[{if:s=>!s.c_letterOpen,set:'c_letterOpen',say:[q('letteropen',0),q('letteropen',1),q('letteropen',2),q('letteropen',3),q('letteropen',4)],sfx:['paper_1',{v:.12}]},{say:[q('letteropen',2)]}],
    take:{say:"I fold it and put it in the journal, between the pages, and then take it out again and set it back on the table where it waited."},
    listen:{say:"Paper, soft from waiting. Nothing else."}}},
  'c_front.table':{at:[790,680,180,40],label:'The long table',mat:'wood',look:s=>s.lamp?[q('hearth_lashow',0),q('hearth_lashow',1)]:hotT('inside','table')},
  /* with my own lamp out, in the dark: the small light on the far hill sits low in the glass (shown, never explained) */
  'c_front.window':{at:[1100,365,140,150],label:'The window',mat:'glass',
   draw:s=>!s.lamp&&late(s)&&s.c_lampEver?`<g><path d="M978 506Q1044 472 1110 474T1228 500V510H978Z" fill="#120e1a" opacity=".9"/>${A.LDEF}${A.glow(1122,474,22,14,.7,'pulse')}<circle cx="1122" cy="474" r="2.4" fill="#ffe4a8"/></g>`:'',
   look:s=>s.c_lampSt=='lit'?[q('hearth_ladark',0),q('hearth_ladark',1)]:!s.lamp&&late(s)&&s.c_lampEver?["The glass is all night now. And there, on the far hill, a small light that doesn't flicker."]:s.c_lampSt=='low'||s.c_lampSt=='out'?[q('hearth_lalow',1)]:hotT('inside','window'),
   verbs:{ask:[{if:s=>s.c_lampSt=='lit'&&!s.c_hillRead,set:'c_hillRead',say:[q('hearth_ladark',2),q('hearth_ladark',3)]},{say:"I ask what's out there. The glass gives me the room back."}],
    stay:[...DUSK,{if:s=>s.c_lampSt=='lit'&&!s.c_hillRead,set:'c_hillRead',say:[q('hearth_ladark',2),q('hearth_ladark',3)]},{say:"I stay at the glass until my eyes give up looking for the room."}]}},
  'c_front.sill':{at:[1200,490,44,50],label:'A jar on the sill',draw:D.jar,mat:'glass',world:s=>s.c_jarSt=='cloudy'||s.c_jarSt=='settling'?'c_jar':null,
   look:s=>({cloudy:"The jar, brown all through, every grain of it in the air.",settling:"The jar is clearing from the top down. Something is falling in it, slowly, layer on layer."}[s.c_jarSt]||[q('housewalk',3)]),
   look2:s=>s.c_jarSt=='settled'&&s.c_jarShook?"Three bands, settled, still: pale grit at the bottom, then a grey, then a dark skin on top.":null,
   nudge:s=>!s.c_jarShook?["{note:someone's question, still settling}"]:null,
   verbs:{make:{say:"I take it off the sill and shake it hard, both hands, until it's all brown, and set it back.",fx:s=>{s.c_jarSt='cloudy';s.c_jarT=s.ticks;s.c_jarShook=1},hint:true,sfx:['jar_1',{v:.12}]},
    take:{say:"I take it off the sill and shake it hard, both hands, until it's all brown, and set it back.",fx:s=>{s.c_jarSt='cloudy';s.c_jarT=s.ticks;s.c_jarShook=1},hint:true,sfx:['jar_1',{v:.12}]},
    stay:{say:s=>s.c_jarSt=='cloudy'?(s.c_jarSt='settling',["I watch it. Nothing, then the top goes from brown to the colour of weak tea."]):["I watch it. Nothing moves that I can see."]}}},
  'c_front.stove':{at:[270,520,140,150],label:'The stove',mat:'metal',look:hT('inside','stove'),go:'a_kitchen',verbs:{listen:{say:s=>[s.stove?"The iron ticks as it gives up its heat.":"Nothing. Cold iron keeps its own counsel."]}}},
  'c_front.woodbox':{at:[485,640,80,60],label:'The woodbox',mat:'wood',look:hT('inside','woodbox')},
  'c_front.bed':{at:[1420,680,180,60],label:'The bed',draw:D.bed,mat:'fibre',
   look:[q('hearth_bed0',0)],look2:hT('hearth_bed','blanket'),
   verbs:{take:[{if:night,say:["I take my boots off and lie down under the wool. It smells of cedar and, faintly, a person.","The house settles around me."],fx:s=>{s.c_slept=1;setTimeout(()=>BL.night(),BL.instant?0:1600)}},
     {say:[q('hearth_bed0',1),"{note:not yet. the night isn't done with me}"]}],
    stay:[{if:night,say:["I lie down under the wool and let the house hold me."],fx:s=>{s.c_slept=1;setTimeout(()=>BL.night(),BL.instant?0:1600)}},{say:[q('hearth_bed0',1)]}],
    listen:{say:[q('hearth_bedlisten',1),q('hearth_bedlisten',3),q('hearth_bedlisten',4)]}}},
  'c_front.door':{at:[60,700,90,140],label:'The door out',look:"The door, and the night on the other side of it.",go:'c_house'},

  /* ================= the root cellar ================= */
  'c_cellar.lintel':{at:[800,137,110,45],label:'The lintel over the steps',mat:'stone',glyph:'eye',look:hT('cellar','lintel'),look2:hT('cellar','lintel',true),
   onLook:{fx:s=>markNote(s,3)}},
  'c_cellar.up':{at:[800,40,120,40],label:'Up the steps',look:"The steps, up into what's left of the light.",go:'c_house'},
  'c_cellar.jars':{at:[240,300,170,120],label:'The jars',mat:'glass',accepts:['d_squash'],
   look:s=>s.c_squashIn?["The jars, and on the bottom shelf a squash, its skin hard as wood."].concat(s.c_yDoor?[]:["Behind the last jar, something pale."]):(chapN(s)>=4&&!s.c_yDoor)?[[].concat(hotT('cellar','jars'))[0]||"Jars on the shelves.","Behind the last jar on the bottom shelf, something pale, folded in cloth."]:hotT('cellar','jars'),
   vname:{open:s=>s.c_yDoor?null:'Reach behind them'},
   verbs:{open:[{if:s=>!s.c_yDoor,set:'c_yDoor',say:["Behind the last jar on the bottom shelf, a square of cheesecloth, folded round a page.",{l:"I thought the lessons were the house. They were the door."},{l:"Leave the cellar full. Somebody always comes."},"I read it twice. Somebody came. Me."],sfx:['paper_1',{v:.12}],hint:true},
     {say:"I move the jars and put them back. Nothing else behind them but the cool of the wall."}]},
   use:{d_squash:{say:"I set the squash on the bottom shelf, stem up, not touching the jars.",take:'d_squash',set:'c_squashIn',fx:s=>cellarCheck(s),hint:true},'*':{say:"Not on the shelf."}}},
  'c_cellar.sand':{at:[270,770,150,80],label:'The bins of sand',mat:'earth',accepts:['d_potatoes','d_potatoes2'],
   look:s=>s.c_binsN?["The bins, potatoes in them now, each one not touching the next. They smell of the field."]:hotT('cellar','sand'),
   use:{d_potatoes:{say:"I lay the potatoes in the sand one by one, not touching, and cover them. Dark and cool. They'll keep.",take:'d_potatoes',inc:'c_binsN',fx:s=>cellarCheck(s),hint:true},
    d_potatoes2:{say:"The second basket, into the next bin, one by one.",take:'d_potatoes2',inc:'c_binsN',fx:s=>cellarCheck(s),hint:true},'*':{say:"Not in the sand."}},
   vname:{open:s=>chapN(s)>=6&&!s.c_cellarFull?'Sort what kept':null},
   verbs:{open:[{if:s=>chapN(s)>=6&&!s.c_cellarFull,set:'c_cellarFull',say:["I go through the bins with the lantern. What kept goes to the front, where it will be found first. What went soft goes in a basket for the heap.","Not full. Enough. Somebody always comes."],hint:true},{say:"I put my hand in the cool sand. It keeps what it's given."}]}},
  'c_cellar.apples':{at:[1360,300,170,120],label:'The apples',mat:'seed',accepts:['d_apples'],look:s=>s.c_applesIn?"The trays, my apples on them now, stems on, not touching.":hotT('cellar','apples'),
   use:{d_apples:[{if:s=>BL.st('d_apples')!='keepers',say:"A bruise is spreading on one already. These won't keep. {note:eat the bruised ones. keep the sound}"},
     {say:"I lay the apples on the slatted trays one by one, stems up, not touching. They smell of the tree.",take:'d_apples',set:'c_applesIn',fx:s=>cellarCheck(s),hint:true}],'*':{say:"Not with the apples."}}},
  'c_cellar.crock':{at:[1040,780,70,80],label:'The crock',mat:'earth',accepts:['d_kraut'],look:s=>s.c_kraut?"The crock I carried down, on the cold shelf now, its stone pressing the cabbage under.":hotT('cellar','crock'),
   use:{d_kraut:{say:"I set the crock on the cold shelf beside the other, its stone square on top.",take:'d_kraut',set:'c_kraut',fx:s=>cellarCheck(s),hint:true},'*':{say:"It doesn't go in the brine."}}},
  'c_cellar.drip':{at:[800,600,120,80],label:'A drip somewhere',look:hT('cellar','drip'),verbs:{listen:{say:"A drop. A long time. A drop. The cellar keeps time."}}},
  'c_cellar.salt':{at:[520,790,50,50],label:'A crock of salt',draw:D.salt,mat:'stone',look:"A crock of coarse grey salt, a wooden scoop in it.",
   verbs:{take:[{if:s=>!BL.has('c_salt'),say:"I scoop salt into a twist of cloth and knot it.",give:'c_salt'},{say:"I have some already."}]}},
  'c_cellar.lime':{at:[630,800,44,44],label:'A crock of lime',draw:D.lime,mat:'stone',look:"A smaller crock, white powder in it, a lid weighed with a stone.",
   verbs:{take:[{if:s=>!BL.has('c_lime'),say:"I tip some into a paper twist, careful, dry-handed.",give:'c_lime'},{say:"I have some already."}]}},
  'c_cellar.lantern':{at:[560,250,40,60],label:'A lantern on a nail',when:s=>!s.c_lanternTaken,draw:D.lantern,mat:'glass',
   look:"A tin lantern on a nail by the steps. Oil in it.",verbs:{take:{say:"I lift the lantern off its nail. It sloshes.",give:'c_lantern',set:'c_lanternTaken'}}},
  'c_cellar.glow':{at:[800,700,10,10],label:'Lantern light',when:s=>BL.has('c_lantern')&&BL.st('c_lantern')=='lit',draw:D.lanternGlow,look:"The lantern makes a small room of light."},
  'c_cellar.back':{at:[1150,668,70,100],label:'The back of the cellar',draw:D.backDoor,mat:'wood',accepts:['c_cellarkey'],
   look:s=>{const lit=BL.has('c_lantern')&&BL.st('c_lantern')=='lit';const L=[];
     if(s.c_backOpen)return "The little back door, open on the dark of the hill.";
     if(!lit)L.push("At the very back, a second door, smaller. In the dark my fingers find planks, a cold seam, no handle.");
     else L.push("A door, smaller than the one I came in by. Planks, an iron keyhole low down, a cobweb across the seam. Pinned to it, a scrap of paper:",{l:"The back of the cellar is the last thing you should open."});
     if(winter(s)&&s.c_stripped)L.push("Claw marks across the planks, deep, and the frame torn.");return L},
   nudge:s=>!BL.has('c_cellarkey')?["{note:things come back up in the black dirt}"]:null,
   verbs:{open:[{if:s=>!!s.c_backOpen,say:"It stands open.",go:'c_deep'},{if:s=>BL.has('c_cellarkey'),say:"I fit the clean key to the keyhole.",take:'c_cellarkey',set:'c_backOpen',page:'c_backpage'},
     {say:"It doesn't open. There's a keyhole, low down, and nothing in my hands that fits it."}],
    listen:{say:"I put my ear to the planks. Far in, a sound like wind, though there can't be any wind in a hill."}},
   use:{c_cellarkey:{say:"I fit the clean key to the keyhole.",take:'c_cellarkey',set:'c_backOpen',page:'c_backpage'},'*':{say:"It doesn't fit."}},go:s=>s.c_backOpen?'c_deep':null},

  /* ================= behind the back door ================= */
  'c_deep.passage':{at:[800,200,500,160],label:'The roots in the ceiling',draw:D.passage,mat:'alive',look:"Roots come through the ceiling like the ends of thoughts. Some of them are moving, very slowly, toward water I can't hear."},
  'c_deep.little':{at:[800,640,60,70],label:'A little door',mat:'wood',glyph:'hand',
   look:s=>chapN(s)>=2?"A little door, no higher than my knee. The light at its seams is the light of a night outside.":"A little door, no higher than my knee, light at its seams. It doesn't feel locked. It feels early.",go:s=>chapN(s)>=2?'c_door':null,
   verbs:{open:[{if:s=>chapN(s)>=2,say:"I crouch and pull. It opens easily, as if it had been waiting to be asked.",set:'c_littleOpen',go:'c_door'},{say:"It doesn't open. Not tonight. It doesn't feel locked. It feels early."}],
    listen:{say:"On the other side: crickets. Outside crickets, in the middle of a hill."},
    ask:{say:"I ask it, quietly. The light at the seams breathes once."}}},
  'c_deep.floor':{at:[800,820,220,60],label:'The floor of the passage',mat:'earth',look:"Packed earth, cool, the prints of bare feet in it, small ones and big ones, all going the same way."},
  'c_deep.back':{at:[120,820,100,60],label:'Back to the cellar',look:"Back through the door, to the jars and the sand.",go:'c_cellar'},

  /* ================= the little door ================= */
  'c_door.fig':{at:[830,600,90,90],label:'Someone at the wall',look:hT('sec_door','fig'),
   verbs:{stay:{say:[q('sec_door1',0),q('sec_door1',1),q('sec_door1',2)],dream:3,letgo:'door'},listen:{say:[q('sec_door1',0)]},ask:{say:[q('sec_door1',0),q('sec_door1',1),q('sec_door1',2)],dream:3}}},
  'c_door.cairn':{at:[400,660,70,60],label:'A scratched cairn',look:hT('sec_door','cairn')},
  'c_door.back':{at:[120,820,100,60],label:'Back through the little door',look:"The little door, behind me, open on the hill's dark.",go:'c_deep'},

  /* ================= the light on the hill (seen from A's yard: a roamer owned here) ================= */
  'c_house.hill':{at:[930,418,50,40],label:'A light on the far hill',draw:D.hill,
   roam:{places:['a_yard'],when:s=>hillOn(s)&&!Object.keys(window.__blend.THINGS).some(k=>k!='c_house.hill'&&/^a_yard\..*hill/.test(k))},
   look:"On the far hill, a small light. It doesn't flicker like fire. It doesn't move.",look2:"Still there. As if it had been there every night, behind my own.",
   onLook:{fx:s=>{s.c_hillSeen=(s.c_hillSeen||0)+1;hillAnswer(s);if(s.c_letterOpen&&!s.c_hillCairn){s.c_hillCairn=1;setTimeout(()=>{try{BL.note('the same cairn?')}catch(e){}},BL.instant?0:900)}}},
   verbs:{stay:{say:"I stand in the dark yard and look at it until I can't tell if it's far or near.",letgo:'hill'},listen:{say:"Nothing comes from it. Not a sound. Only the light."},ask:{say:"I ask whose it is. It keeps shining, which might be an answer."}}}
 },
 links:[
  {at:'d_beds',if:s=>!!s.water,line:"The side ditch is running. The bed edges are dark with water."},
  {at:'c_cellar',if:s=>winter(s)&&!!s.c_stripped,line:"Claw marks on the cellar's back door, deep, and the frame torn."}
 ],
 hooks:{
  act:(s)=>{if(!s.c_loop1&&s.c_ditchSet&&s.water)s.c_loop1=1},
  enter:(s,pid)=>{const L=[];seasonTurn(s);syncPages(s);wheelVerbs(s);
   /* the morning after the hail: one line for the ditch, wherever I first walk */
   if(s.c_wxLine&&s.c_wxLine[0]<s.day&&!s.c_wxSaid){s.c_wxSaid=1;if(s.c_wxLine[1])L.push(s.c_wxLine[1])}
   /* the low field floods the tick after the headgate goes all the way up */
   if(s.c_floodT!=null&&s.ticks>s.c_floodT&&gate(s)>=4)s.c_flooded=1;
   /* the jar settles while you're away */
   if((s.c_jarSt=='cloudy'||s.c_jarSt=='settling')&&s.ticks-(s.c_jarT||0)>=3){s.c_jarSt='settled';if(pid=='c_front')L.push("On the sill, the jar has settled: three bands, the water clear above them.")}
   if(s.c_bare&&WATERS.includes(pid)){s.stepKind='soft';try{HS.sfx('c_bare')}catch(e){}}else if(s.stepKind=='soft')delete s.stepKind;
   /* ghost pencil, from chapter two: lines that point into other regions */
   if(chapN(s)>=2&&!s.ghost){
    if(pid=='c_ditch'&&!s.c_gh1){s.c_gh1=1;setTimeout(()=>BL.ghost('the water knows the way down',s2=>s2.place=='d_beds'),40)}
    else if(pid=='c_cellar'&&!s.c_gh2){s.c_gh2=1;setTimeout(()=>BL.ghost('things come back up in the black dirt',s2=>s2.place=='d_bays'),40)}
    else if(pid=='c_front'&&!s.c_gh3){s.c_gh3=1;setTimeout(()=>BL.ghost('the second stone from the left is warm',s2=>s2.place=='a_road'),40)}}
   return L},
  leave:(s,from,to)=>{const tp=P(to)||{};if(s.c_bare&&!WATERS.includes(to)&&!tp.world&&WATERS.includes(from)){const L=bootsOn(s);if(L.length)setTimeout(()=>BL.write(L,{kind:'notice'}),30)}},
  still:(s,p)=>{
   if(s.place=='c_pond'&&!s.c_frogs&&s.c_frogsWait){s.c_frogs=1;s.found=s.found||{};s.found['water.frogs']=1;setTimeout(()=>BL.paint(),30);return hotT('water','sec_still')}
   if(s.place=='c_front'&&s.c_jarSt=='cloudy'){s.c_jarSt='settling';setTimeout(()=>BL.paint(),30);return ["On the sill the jar is clearing from the top down."]}
   if(s.place=='c_night'&&!s.c_nbig){s.c_nbig=1;return [q('waters_nbig',0),q('waters_nbig',1),q('waters_nbig',2),q('waters_nbig',3),q('waters_nbig',4)]}
   if(s.place=='c_night'&&s.c_nbig&&!s.c_meteor){s.c_meteor=1;return [q('waters_nmeteor',0),q('waters_nmeteor',1)]}
   if(s.place=='c_house'&&night(s)&&!s.c_knock&&(s.day%2==1)){s.c_knock=1;return ["Three knocks, soft, from inside the house. I don't get up.","After a while the house settles, a long low creak, and nothing else comes."]}
   return false},
  night:s=>{
   seasonTurn(s);
   /* the hail, when the engine has no weather of its own: the ditch is C's part */
   if(wxToday(s)&&typeof BL.wx!='function'){stormNight(s)}
   if(s.c_lidOpen)s.c_fouled=1;
   if(gate(s)<4&&s.c_flooded){delete s.c_flooded;delete s.c_floodSeen}
   if((s.c_jarSt=='cloudy'||s.c_jarSt=='settling'))s.c_jarSt='settled';
   if(s.c_lampSt=='lit'||s.c_lampSt=='low'){s.c_lampSt='out';delete s.lamp;s.c_lampOut=1}
   delete s.c_bootsLeft},
  storm:(s,wx,ready)=>{stormNight(s);return null},
  nightfall:s=>s.c_slept?"I lie down in the bed in the house, under the wool, and the house holds still around me."
   :s.c_ditchSet&&s.water?"The side ditch ran all evening. The garden drank, and the low field stayed dry."
   :s.c_stormAway?"Hail in the afternoon, and I was somewhere else when it came."
   :s.c_lampEver?"I lit a lamp in a house that was waiting for me.":null,
  away:(s,place,ms)=>place=='c_front'&&s.c_jarSt&&s.c_jarSt!='settled'?"It settled while I wasn't looking.":null
 },
 mini:{lamp:s=>!!s.lamp,water:s=>!!s.water,snow:s=>s.season=='winter'},
 season:{
  spring:[{id:'c_headgate',label:'the headgate set for the garden',done:s=>!!s.c_ditchSet}],
  summer:[{id:'c_storm',label:'through the storm',done:s=>!!s.c_stormed}],
  fall:[{id:'c_cellar',label:'the cellar stocked',done:s=>!!(s.c_cellarFull||s.c_binsN&&s.c_kraut)}],
  winter:[{id:'c_springbox',label:'the spring box kept clean',done:s=>!!s.c_boxShut}]
 }
});

/* light for the dark rooms, painted only while the player is in that place */
liftArt('inside','c_front');liftArt('cellar','c_cellar');liftArt('house','c_house');
{const L0=HS.LIVE.house;if(L0&&!L0.c_lift){const w=(s,n)=>{const o=L0(s,n);return s&&s.place=='c_house'?String(o).replace(/<ellipse cx="560" cy="48[02]" rx="1[14]0" ry="1[14]0" fill="url\(#(lc|c1glacier)\)"[^>]*\/>/g,''):o};w.c_lift=1;HS.LIVE.house=w}}
/* the rain's rainbow stays a quiet one: the bright second copy goes, the first is drawn through half saturation */
{const quiet=o=>String(o).replace(/<g class="lbr"><g opacity="[\d.]+" fill="none"><path d="M40 600A520[\s\S]*?<\/g><\/g>/,'').replace(/<g opacity="([\d.]+)" fill="none"><path d="M40 600A520/g,(m,op)=>`<g opacity="${(+op*.6).toFixed(3)}" fill="none" style="filter:saturate(.5)"><path d="M40 600A520`);
 for(const T of [HS.ART,HS.LIVE]){const f0=T.waters_rain;if(f0&&!f0.c_lift){const w=(s,n)=>{const o=f0(s,n);return s&&s.place=='c_rain'?quiet(o):o};w.c_lift=1;T.waters_rain=w}}}
/* every listen has a real sound: where a listen rule names none, it gets the voice of what it is made of (C8 order: rule sfx first) */
{const VO={water:['waters_drip_2',{v:.07}],stone:['waters_stone_1',{v:.06}],wood:['creak_2',{v:.05,rate:.8}],metal:['tin_1',{v:.04,rate:.7}],glass:['glass_1',{v:.04}],fibre:['cloth_1',{v:.05}],earth:['crumble_1',{v:.05}],seed:['garden_rattle_1',{v:.05}],alive:['bird_small_2',{v:.04}]};
 const byPlace=id=>/pond|ditch|creek|pool|low|spring|rain|brine|bays\.barrel/.test(id)?VO.water:/night|storm|end|kite/.test(id)?['loop_wind_1',{v:.05}]:/cellar|crocks|deep|under/.test(id)?['loop_drips_1',{v:.05}]:['soft_1',{v:.04}];
 for(const t of Object.values(window.__blend.THINGS)){if(!t.id||!t.id.startsWith('c_')||!t.verbs||!t.verbs.listen)continue;
  const v=VO[t.mat]||byPlace(t.id);for(const r of [].concat(t.verbs.listen))if(r&&typeof r=='object'&&!('sfx' in r)&&!r.act)r.sfx=v}}
/* the heron teaches the ford: after its talk the stone that holds is ringed at the pool (shown, never told) */
if(HS.VISM.c_heron)HS.VISM.c_heron.teach={flag:'c_heronTaught',after:'c_heron1'};
/* the hail: where you were when it came, and whether D's cloth was up */
function hail(s,where){if(s.c_stormed)return;s.c_stormed=1;s.c_stormWhere=where;s.c_beds=cloth(s)?'safe':'shredded';if(where=='away')s.c_stormAway=1;try{HS.sfx('waters_thunder_2',{v:.1})}catch(e){}}

/* A's bucket can hold water: a state, drawn and noticed here (A's own look and icon are kept for every other state) */
const B=window.__blend.ITEMS.a_bucket;
if(B&&!B.c_wrapped){const L0=B.look,I0=B.icon;B.c_wrapped=1;
  B.look=(s,st)=>st=='full'?"Full to the rim, and heavy. It wants both hands and a slow walk.":(typeof L0=='function'?L0(s,st):L0);
  B.icon=(s,st)=>st=='full'?IC.water:(typeof I0=='function'?I0(s,st):I0)}
/* a verbs.go rule (an exit that does something) stays callable but off the petal list, so the fan shows 'go' once */
for(const t of Object.values(window.__blend.THINGS))if(t.id.startsWith('c_')&&t.verbs&&Object.prototype.propertyIsEnumerable.call(t.verbs,'go')){const g=t.verbs.go;delete t.verbs.go;Object.defineProperty(t.verbs,'go',{value:g,enumerable:false,configurable:true})}
/* pouring water back where it came from */
const T=window.__blend.THINGS;
for(const id of ['c_pond.water','c_creek.cold','c_low.sky'])if(T[id]){T[id].use=T[id].use||{};const fill=T[id].use.a_bucket;T[id].use.a_bucket=[{if:s=>BL.st('a_bucket')=='full',...POUR[0]},...fill]}
})();
