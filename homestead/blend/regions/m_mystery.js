/* regions/m_mystery.js: the mystery thread (T4). Loaded last, after d_garden.js.
   Nothing here explains. The thread is told through objects, absences, marks and a visitor:
   - five open questions in the player's own words (the book page "Things I don't know yet"), raised and struck by other
     regions' rules (ask:/answer:) and by the things below; the guide only ever rings where to look;
   - Found: pressed pages, drawings, marks, with torn outlines for what is still missing;
   - four drawings slid under the house door, one a season, each with a small bird in white crayon in its corner;
   - a white feather on the gatepost the dawn after a loaf is left there;
   - the white crow coming back, later, to look at one thing (the pail, the headgate, the cellar door) and nothing else;
   - her last visit at the gate in chapter six, which strikes "What does the white crow know?";
   - lines for the ash drawing and the white crayon, for the regions that place them (BL.m.clueLine).
   Every call into an engine API that may not exist yet (goals, questions, found, echoes) is guarded.

   Sources for verbatim lines (story/arc.js): arc_eve2 (drawing 1, lines 1 to 3), arc_eve3 (drawing 2, lines 1 to 3),
   arc_eve4 (drawing 3, lines 1 to 3), arc_eve5 (drawing 4, lines 1 to 3; and 4 to 6 once all four are found).
   The captions painted on the drawings (kit.js, HS.art.drawing) are the same {l:} lines, verbatim.
   Every other line in this file is the player's own hand, new, first person, no family voice. */
(()=>{
const BL=window.BL,A=HS.art,q=BL.q,qv=BL.qv||((id,i)=>{try{return BL.q(id,i)}catch(e){return null}});
const CHI={ch1:1,arc_ch2:2,arc_ch3:3,arc_ch4:4,arc_ch5:5,arc_ch6:6};
const ch=s=>CHI[s&&s.chap]||1;
const W=()=>window.__blend||{};
const THING=id=>(W().THINGS||{})[id];
const here=(s,id)=>{try{return (BL.thingsIn?BL.thingsIn(s.place):[]).includes(id)}catch(e){return false}};
/* guarded engine calls (T1's questions API) */
const ask=id=>{try{if(BL.ask&&!(BL.asked&&BL.asked(id)))BL.ask(id)}catch(e){}};
const answer=id=>{try{if(BL.answer&&!(BL.answered&&BL.answered(id)))BL.answer(id)}catch(e){}};
const asked=id=>{try{return !!(BL.asked&&BL.asked(id))}catch(e){return false}};
const chapDays=s=>s.day-(s.d_chapDay||s.day)+1;
const featherV=()=>(BL.grip?BL.grip('take'):'held')=='gone'?'stay':'take';

/* ================= glyphs (only the ones the engine does not have yet) ================= */
const MG=A.mGlyphs||{};
const glyphs={};
for(const [k,src] of [['hand','hand'],['circle','circle'],['ring','ring'],['feather','feather'],['crayon','crayon'],['qstruck','qstruck']])
  if(!(BL.GLYPHS||{})[k]&&MG[src])glyphs[k]=MG[src];

/* ================= the drawings under the door ================= */
const NODE={1:'arc_eve2',2:'arc_eve3',3:'arc_eve4',4:'arc_eve5'};
const drN=id=>+String(id||'').replace(/\D/g,'')||0;
const drFound=s=>(s.m_dr||[]).slice();
const drWaiting=s=>!!s.m_drWait&&s.day>=(s.m_drWaitDay||0);
/* when the next drawing comes: the night after the act it shows, or two days into its season, or once its season has gone */
function drDue(k,s){const c=ch(s),d=chapDays(s);
  switch(k){
   case 1:return !!s.b_milked||c>=3||(c==2&&d>=2);
   case 2:return c>=4||(c==3&&((s.b_cleanMilks||0)>=1||d>=2));
   case 3:return c>=5||(c==4&&(!!s.a_stackDone||d>=2));
   case 4:return c>=6||(c==5&&(!!s.a_bankKept||d>=2));}
  return false}
/* the verbatim description of drawing k, trimmed (never rewritten): drawing 1's line begins "When I go in, there is a
   drawing slid under the door." and here the paper is found outside, so that first sentence is left off */
function drText(k,s){const n=NODE[k];if(!n)return [];const L=[];
  let d=qv(n,1,s);if(typeof d=='string'&&k==1)d=d.replace(/^When I go in, there is a drawing slid under the door\.\s*/,'');
  [d,qv(n,2,s),qv(n,3,s)].forEach(x=>{if(x!=null)L.push(x)});return L}
/* the player's hand: one plain thing about how the paper came, so each one deepens the question of who brings them */
const HOW={1:"Nobody came up the road in the night. I would have heard the chain on the gate.",
  2:"The grass by the door is grey with dew. The paper is dry.",
  3:"It was held down with a small white stone, so the wind would leave it.",
  4:"There are no prints in the snow up to the door. Only mine, going out yesterday."};
/* the corner, looked at closely: the bird is there in every one */
const CORNER={1:["In the top corner, so pale I nearly miss it: a small bird, in white crayon, sitting, looking left."],
  2:["The top corner. The white bird again, the same one, looking left."],
  3:["The white bird, in the corner. Looking left, toward the girl on the hill."],
  4:["The white bird. In every one of them, in the same corner, looking in."]};
const lastFour=s=>{const L=[];for(const i of [4,5,6]){const x=qv('arc_eve5',i,s);if(x!=null)L.push(x)}return L};

/* ================= the white crow, coming back to look at one thing ================= */
const LOOKS={b_barn:{t:'b_barn.pail',name:'the pail',at:[1010,776,1.4,1]},
  c_ditch:{t:'c_ditch.wheel',name:'the wheel on the headgate',at:[640,640,1.4,0]},
  c_house:{t:'c_house.cellar',name:'the low door in the bank',at:[470,790,1.4,1]}};
const crowMet=s=>!!((s.met||{}).vis_crow);
/* her last visit waits for the gate locked from inside (Region A's keeper's round); while A has no such step, the letter
   written in chapter six (D) is enough */
const aLocks=()=>{try{const A0=(W().REGIONS||{}).a||{};return (A0.goals||[]).some(g=>g&&g.id=='a_g_lockin')}catch(e){return false}};
const lastReady=s=>!!s.m_locked||(!aLocks()&&!!s.arc_wrote);
function calm(s){if(crowMet(s)&&!s.m_crowsCalm){s.m_crowsCalm=1}if(crowMet(s))ask('m_q_crow')}

/* ================= the guide's words for the questions (the question itself is the hint) ================= */
const MARKAT=[['a_road','a_road.cairn'],['b_barn','b_barn.beam'],['c_creek','c_creek.stone'],['c_cellar','c_cellar.lintel']];
const nextMark=s=>{const m=(s.marks||[]);for(let i=0;i<4;i++)if(!m.includes(i))return MARKAT[i];return null};
const ringIfHere=(s,id,o)=>here(s,id)?{t:id,...o}:null;
const crowAt=s=>s.m_drWait&&drWaiting(s)?'c_house':s.m_featherDay&&s.day>=s.m_featherDay&&!s.m_featherTaken?'a_gate':ch(s)>=6?'a_gate':'a_fire';
const QS={
 m_q_gate:{q:'Who locked this gate from inside?',at:'a_gate',glyph:'hand',order:1,
  step:s=>ringIfHere(s,'a_gate.lock',{hint:'Who locked this gate from inside?'})||ringIfHere(s,'a_gate.chain',{hint:'Who locked this gate from inside?'})},
 m_q_fire:{q:'Who laid this fire out for me?',at:'a_fire',glyph:'hand',order:2,
  step:s=>ringIfHere(s,'a_fire.ring',{hint:'Who laid this fire out for me?'})},
 m_q_crow:{q:'What does the white crow know?',at:crowAt,glyph:'eye',order:3,
  step:s=>ringIfHere(s,'c_house.m_door',{v:'open',hint:'What does the white crow know?'})||ringIfHere(s,'a_gate.m_feather',{v:featherV(),hint:'What does the white crow know?'})
   ||ringIfHere(s,'a_gate.m_crow',{v:'stay',hint:'What does the white crow know?'})||(s.place=='a_fire'&&s.lit?{sit:1,soft:1,hint:'What does the white crow know?'}:null)},
 m_q_light:{q:'What is the light on the hill?',at:'c_house',glyph:'moon',order:4,
  step:s=>ringIfHere(s,'c_house.window',{hint:'What is the light on the hill?'})},
 m_q_marks:{q:'Who scratches the little cairns?',at:s=>{const m=nextMark(s);return m?m[0]:'a_road'},glyph:'circle',order:5,
  step:s=>{const m=nextMark(s);return m?ringIfHere(s,m[1],{hint:'Who scratches the little cairns?'}):null}}};
const FOUND=[{id:'pages',label:'Pressed pages',of:6,n:s=>new Set((s.pages||[]).filter(p=>/^sec_pg[1-6]$/.test(p))).size},
  {id:'drawings',label:'Drawings',of:4,n:s=>(s.m_dr||[]).length},
  {id:'marks',label:'Marks',of:4,n:s=>new Set((s.marks||[]).filter(m=>m>=0&&m<4)).size}];

/* ================= the drawing painted large (page art) ================= */
const viewX=s=>{try{const p=(BL.__places||{})[s.place]||{};const v=typeof p.view=='function'?p.view(s):p.view;return Math.max(420,Math.min(1180,+v||800))}catch(e){return 800}};
function cardArt(s,n){const k=drN(s.m_view)||1,cx=viewX(s);
  let o=`<defs><radialGradient id="mcl" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#5a4a44"/><stop offset=".6" stop-color="#2e2530"/><stop offset="1" stop-color="#151219"/></radialGradient></defs>`
   +`<rect width="1600" height="900" fill="url(#mcl)"/>`;
  /* the boards of the step under it, a little lamp light from one side */
  for(let i=0;i<7;i++)o+=`<path d="M0 ${80+i*124}H1600" stroke="#1a141c" stroke-width="3" opacity=".55"/><path d="M0 ${84+i*124}H1600" stroke="#7a6658" stroke-width="1" opacity=".18"/>`;
  o+=`<ellipse cx="${cx-260}" cy="200" rx="520" ry="300" fill="#e8b878" opacity=".07"/>`;
  /* a short phone (an iPhone with its browser bars) shows less of the picture above the page: a smaller card, higher up */
  const short=typeof innerHeight=='number'&&innerHeight<760;
  if(s.m_zoom){const sc=2.6,bx=546,by=46;/* the corner, close: the bird near the middle of what a phone shows */
    o+=A.drawing(k,cx-(bx-300)*sc,(short?210:300)-(by-210)*sc,600*sc,{rot:0})}
  else o+=short?A.drawing(k,cx-10,278,480):A.drawing(k,cx,326,660);
  return o}

/* ================= the region ================= */
BL.region({id:'m',
 public:['c_house.m_door','a_gate.m_feather','a_gate.m_crow'],
 glyphs,
 art:{m_card:cardArt},
 beds:{m_card:k=>{k.hush(.04,300);try{k.crackle(3,.004,0,5000)}catch(e){}return 3}},

 questions:QS,
 found:FOUND,

 items:{
  m_feather:{name:'the white feather',mat:'feather',icon:()=>A.mIcon.feather(),
   look:"A white feather, grey at the tip. Light as nothing, and it doesn't feel like nothing."},
  m_crayon:{name:'the white crayon',mat:'wax',icon:()=>A.mIcon.crayon(),
   look:["A stub of white crayon, worn to the length of a thumb. The paper is torn back.","White. Who draws with white?"]},
  m_drawing:{name:'the drawings',mat:'fibre',states:['m_dr1','m_dr2','m_dr3','m_dr4'],icon:()=>A.mIcon.drawing(),
   look:st=>["The drawings from under the door, folded together. In each corner, a bird in white crayon."]}
 },

 things:{
  /* the paper under the house door: one a season, the night after the thing it shows */
  'c_house.m_door':{at:[1010,700,84,60],label:'Paper under the door',when:drWaiting,ringed:s=>true,mat:'fibre',snd:['paper_1',{v:.1}],
   draw:s=>`<g transform="translate(1010 702) rotate(-7)"><path d="M-40 -14L36 -18L42 12L-36 16Z" fill="#e6dcc4"/><path d="M2 -16L4 14" stroke="#b8ab92" stroke-width="2"/><path d="M-40 -14L36 -18" stroke="#fff8e8" stroke-width="1.5" opacity=".5"/>${A.whiteBird(26,-6,.32)}</g>`,
   look:s=>{const k=drN(s.m_drWait);return k<=1?["Something pale at the foot of the door: paper, folded small, pushed half under it.","It wasn't here at dusk."]
     :["Paper again, at the foot of the door, folded small."]},
   vname:{open:()=>'Unfold it'},
   /* open, not take: take fades from the fan by chapter four, and the drawings keep coming after that */
   verbs:{open:{say:"I pick it up and unfold it on my knee.",page:'m_drpage',hint:true}}},

  /* the dawn after a loaf is left on the post: the loaf gone, a white feather set where it was */
  'a_gate.m_feather':{at:[326,690,60,60],label:'A white feather on the post',mat:'feather',
   when:s=>!!s.m_featherDay&&s.day>=s.m_featherDay&&!s.m_featherTaken,ringed:s=>true,
   draw:s=>A.feather(326,716,.62,-12)+`<g fill="#3a3430" opacity=".55">${[[300,812],[336,826],[372,816]].map(([x,y])=>`<path d="M${x} ${y}l-9 -10M${x} ${y}l0 -13M${x} ${y}l9 -10M${x} ${y}l0 7" stroke="#2a2420" stroke-width="2.4" stroke-linecap="round"/>`).join('')}</g>`,
   look:["The loaf is gone from the post. Where it was, one white feather, set into the crack of the wood the way you'd set a note.",
    "In the dust under it, prints: three toes forward, one back."],
   verbs:{take:{say:["I take the feather. It's warm from the post, or from her.","{note:bread, and a feather back}"],give:'m_feather',set:'m_featherTaken',hint:true,
     fx:s=>ask('m_q_crow')},
    /* once take has faded from the hands, the feather can be left where she set it: the clue is still seen */
    stay:[{if:s=>(BL.grip?BL.grip('take'):'held')=='gone',say:["I leave it where she set it. It stirs a little when the wind does.","{note:bread, and a feather back}"],set:'m_featherTaken',hint:true,letgo:'feather',fx:s=>ask('m_q_crow')},
     {say:"I stand by the post a while. Nothing comes. The feather stirs a little when the wind does.",letgo:'feather'}]}},

  /* her last visit: chapter six, once the gate is locked from inside (or the letter written) */
  'a_gate.m_crow':{at:[900,520,70,64],label:'The white crow, on the gate',
   when:s=>ch(s)>=6&&!s.m_crowLast&&lastReady(s),ringed:s=>true,
   draw:s=>`<g><ellipse cx="900" cy="520" rx="70" ry="60" fill="#d8e6ff" opacity=".08"/>${A.crow(900,566,1.5,{flip:true,rim:'#ffffff'})}</g>`,
   look:["The white crow, on the top bar of the gate. She doesn't take her eyes off me."],
   verbs:{stay:{say:"I stay where I am.",page:'m_crowlast',hint:true},
    listen:{say:"Nothing. Then a small sound in her throat, like a stone dropped in a well, a long way down."}}}
 },

 pages:{
  /* a drawing, unfolded: the picture first, then its words (verbatim), and how it came (mine) */
  m_drpage:{art:'m_card',
   fx:s=>{const id=s.m_drWait||s.m_view;if(!id)return;s.m_view=id;s.m_zoom=0;s.m_dr=s.m_dr||[];if(!s.m_dr.includes(id))s.m_dr.push(id);delete s.m_drWait;delete s.m_drWaitDay;
     /* kept in the journal, not in the hands */},
   t:s=>{const k=drN(s.m_view);const L=drText(k,s);L.push(HOW[k]||'');if(k==4&&(s.m_dr||[]).length>=4)L.push(...lastFour(s));return L.filter(x=>x!=='')},
   c:s=>[["Fold it into the journal","@close",s2=>{s2.m_zoom=0}],["Look at the corner","m_drlook"]]},
  m_drlook:{art:'m_card',fx:s=>{s.m_zoom=1},
   t:s=>{const k=drN(s.m_view);return (CORNER[k]||CORNER[1]).slice()},
   c:[["Fold it into the journal","@close",s=>{s.m_zoom=0;ask('m_q_crow')}]]},
  /* the white crow's last visit: she takes nothing and leaves nothing */
  m_crowlast:{art:'@here',fx:s=>{s.m_crowLast=s.day;answer('m_q_crow')},
   t:s=>[s.m_locked?"She comes down onto the top bar of the gate I have just locked. She takes nothing. She leaves nothing."
      :"She comes down onto the top bar of the gate. She takes nothing. She leaves nothing.",
    s.m_locked?"She looks at the lock, and at the key hung where the rain once went, and at the cairns going down the road into the dusk."
      :"She looks at the lock, and at the cairns going down the road into the dusk.",
    "Then at me, a long time, one eye and then the other, the way she did the first night. As if checking my face against one she has carried a long way.",
    "{note:a long coat, in white crayon}",
    "Then she goes up over the north field, white, then grey, then gone."],
   c:[["Let her go","@close"]]}
 },

 visitors:[{id:'m_crow',name:'The white crow',
  where:Object.keys(LOOKS),again:true,tries:99,stillness:16,weight:2,
  when:s=>crowMet(s)&&ch(s)>=2&&s.m_crowLookDay!==s.day&&!!LOOKS[s.place]&&!(s.m_crowSaw||[]).includes(LOOKS[s.place].t)&&!!THING(LOOKS[s.place].t),
  eager:s=>!!(W().sitting),
  at:Object.fromEntries(Object.entries(LOOKS).map(([k,v])=>[k,v.at])),
  arrive:'fly',leave:'fly',ink:'#d8e6ff',glow:[6,-34,62],
  figure:(s,o)=>A.crow(0,0,1,{pose:o.pose,rim:'#ffffff'}),
  sound:'vis_caw',
  notice:s=>{const L=LOOKS[s.place]||{name:'the ground'};
   return ["The white crow comes down close by and folds herself small. She doesn't look at me this time.",
    `She looks at ${L.name}, a long while, one eye and then the other. Then she lifts off, low, and is gone.`]},
  onArrive:s=>{const L=LOOKS[s.place];if(!L)return;s.m_crowLook=L.t;s.m_crowLookDay=s.day;s.m_crowSaw=(s.m_crowSaw||[]).concat([L.t]);
   const leave=()=>{const S=W().S;if(S&&S.vis&&S.vis.id=='m_crow'){S.vis.ph='leave';BL.paint();setTimeout(()=>{const S2=W().S;if(S2&&S2.vis&&S2.vis.id=='m_crow'){S2.vis=null;BL.paint()}},2600)}};
   setTimeout(leave,BL.instant?0:5200)}}],

 /* the reason system (T1's goals): the clues pull, each with a felt why */
 goals:[
  {id:'m_g_drawing',kind:'clue',if:drWaiting,done:s=>!s.m_drWait,need:'see what is under the house door',
   why:s=>drN(s.m_drWait)<=1?'paper, folded small. nobody came up the road':'paper again. who brings them?',at:'c_house',w:5,
   step:s=>s.place=='c_house'?{t:'c_house.m_door',v:'open'}:null,dawn:'Something pale at the house door.'},
  {id:'m_g_feather',kind:'clue',if:s=>!!s.m_featherDay&&s.day>=s.m_featherDay&&!s.m_featherTaken,done:s=>!!s.m_featherTaken,
   need:'see who took the bread',why:'the loaf on the post is gone. something came at first light',at:'a_gate',w:5,
   step:s=>s.place=='a_gate'?{t:'a_gate.m_feather',v:featherV()}:null,dawn:'The bread on the post is gone.'},
  {id:'m_g_crow',kind:'question',if:s=>ch(s)>=6&&!s.m_crowLast&&lastReady(s),done:s=>!!s.m_crowLast,
   need:'stay by the gate a while',why:'she came the first night. she comes when something ends',at:'a_gate',w:5,
   step:s=>s.place=='a_gate'?{t:'a_gate.m_crow',v:'stay'}:null}],

 /* without the goals engine, the same clues are offered as guide steps, only where they are: a clue in front of you leads
    (they never exist during the first evening, so A's lead steps are never pre-empted) */
 guide:(s,o)=>{if(o&&(o.page||o.world))return null;
  if(here(s,'c_house.m_door'))return {t:'c_house.m_door',v:'open',lead:1,say:'Something pale under the door. Tap it.',hint:'Paper, under the door.',hint2:'Unfold the paper.'};
  if(here(s,'a_gate.m_feather'))return {t:'a_gate.m_feather',v:featherV(),lead:1,say:'A white feather where the loaf was. Tap it.',hint:'Where the loaf was, a feather.',hint2:featherV()=='take'?'Take the feather.':'Stay by the post.'};
  if(here(s,'a_gate.m_crow'))return {t:'a_gate.m_crow',v:'stay',lead:1,say:'The white crow is on the gate. Tap her.',hint:'She is waiting on the gate.',hint2:'Stay with her.'};
  if(drWaiting(s)&&s.place=='a_yard')return {to:'c_house',prio:'low',hint:'Something pale at the house door.',hint2:'Go to the house.'};
  return null},

 hooks:{
  night:s=>{calm(s);
   if(!s.m_drWait&&drFound(s).length<4){const k=drFound(s).length+1;if(drDue(k,s)){s.m_drWait='m_dr'+k;s.m_drWaitDay=s.day+1}}
   const loaf=s.a_loafPost||s.a_loafLeft;if(loaf&&!s.m_featherDay)s.m_featherDay=s.day+1},
  enter:(s,pid)=>{calm(s);
   if(pid=='a_yard'&&drWaiting(s)&&s.m_drSaid!==s.m_drWait){s.m_drSaid=s.m_drWait;return ["Across the yard, something pale lies at the foot of the house door."]}
   if(pid=='a_gate'&&s.m_featherDay&&s.day>=s.m_featherDay&&!s.m_featherTaken&&!s.m_featherSaid){s.m_featherSaid=1;return ["The loaf is gone from the near post. Something pale is left in its place."]}
   return null},
  act:(s,ctx)=>{calm(s);crowLooked(s,ctx&&ctx.thing)},
  look:(s,t)=>crowLooked(s,t)
 }
});
/* after she has looked at a thing, the next time I do something with it the hand notices, once */
function crowLooked(s,t){if(!t||!s.m_crowLook||t.id!==s.m_crowLook)return;s.m_crowTold=s.m_crowTold||{};if(s.m_crowTold[t.id])return;s.m_crowTold[t.id]=1;
  setTimeout(()=>{try{BL.write(["She looked at this."])}catch(e){}},BL.instant?0:900)}

/* her first visit (story visitors.js, wrapped by Region A) raises the question as she leaves; composed, nothing replaced */
const V=HS.VISM&&HS.VISM.vis_crow;
if(V){const p0=V.parting;V.parting=s=>{const L=typeof p0=='function'?p0(s):p0;try{s.m_crowsCalm=1;ask('m_q_crow')}catch(e){}return L}}

/* ================= exports for the other regions and the book ================= */
const CLUE={
 m_ash:["In the grey of the banked ash, lines scratched with a stick: a gate, a house with smoke, and a figure at the gate, drawn from behind.",
  "Someone drew this in the night, while the fire kept."],
 m_crayon:["Under the stone, a stub of white crayon, worn to the length of a thumb.","White. Who draws with white?"],
 m_feather:["Where the loaf was, one white feather, set into the crack of the post the way you'd set a note."]};
BL.m={
 /* the drawing waiting under the door now (an id like 'm_dr2'), or null */
 drawFor:s=>{s=s||BL.S;return s&&drWaiting(s)?s.m_drWait:null},
 /* the thing the white crow looked at on her last visit, or null */
 crowLookAt:s=>{s=s||BL.S;return (s&&s.m_crowLook)||null},
 /* lines for a clue another region places: 'm_ash', 'm_crayon', 'm_feather', 'm_dr1'..'m_dr4' */
 clueLine:id=>{if(CLUE[id])return CLUE[id].slice();const k=drN(id);return k?drText(k,BL.S):[]},
 /* the same as a rule: the words, the flag, and the question it raises */
 clueRule:id=>({say:BL.m.clueLine(id),...(id=='m_ash'?{set:'m_ash'}:{}),hint:true,
   fx:s=>{if(id=='m_ash')ask('m_q_fire');if(id=='m_crayon')ask('m_q_crow')}}),
 /* D's chapter-end page writes the season's drawing (EVE). When the drawing was already found or is waiting, skip it */
 eveSkip:(from,s)=>{s=s||BL.S;const k={arc_ch2:1,arc_ch3:2,arc_ch4:3,arc_ch5:4}[from];if(!k||!s)return false;return (s.m_dr||[]).includes('m_dr'+k)||s.m_drWait=='m_dr'+k},
 /* a drawing as a standalone svg (for the book's Found section) */
 drawingSvg:(k,o={})=>`<svg viewBox="0 0 640 460" class="${o.cls||'mdraw'}" aria-hidden="true">${A.drawing(drN(k)||+k||1,320,230,600,{rot:0})}</svg>`,
 /* a torn, dashed outline for what is not found yet: 'page' | 'drawing' | 'mark' */
 outline:(kind,o={})=>{const t=A.tornOutline(kind,o);return `<svg viewBox="${t.vb}" class="${o.cls||'mtorn'}" aria-hidden="true">${t.svg}</svg>`},
 found:s=>{s=s||BL.S;const o={};FOUND.forEach(x=>{o[x.id]={n:x.n(s),of:x.of,label:x.label}});return o},
 questions:QS
};
})();
