/* T4: the mystery thread (regions/m_mystery.js). At 400x860 (mouse) and on an iPhone 13 (touch taps):
   - each drawing comes under the house door on its night (stubbed flags), the paper is tappable (hit >= 44 px), its
     word on the fan unfolds it, the drawing shows with a white bird in its corner, Found counts go up;
   - the feather comes to the post the dawn after a loaf, and raises "What does the white crow know?";
   - the crow's later look at the pail adds "She looked at this." once;
   - her last visit at the gate strikes the question (with the engine's questions API, or a recording stub without it);
   - every {l:} line in m_mystery.js and every caption painted on a drawing is found verbatim in story/ or skills.json;
   - no dashes or banned phrases in the region's words; no console errors (also with the questions API missing);
     no horizontal scroll at 400 px; a reduced motion pass.
   index.html gets regions/m_mystery.js added (last) for the run if it does not list it yet.
   run: (cd homestead && python3 -m http.server 8800) then PORT=8800 node t4_mystery.js   (OUT for screenshots) */
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
const PORT=process.env.PORT||8800,OUT=process.env.OUT||'';
const ROOT=path.join(__dirname,'..');
let fails=0;const ok=(n,c,i)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n+(c?'':' :: '+String(JSON.stringify(i)).slice(0,500)))};

/* ---------- static checks: sources and content rules ---------- */
(function statics(){const src=fs.readFileSync(path.join(ROOT,'regions/m_mystery.js'),'utf8'),kit=fs.readFileSync(path.join(ROOT,'kit.js'),'utf8');
 const story=fs.readdirSync(path.join(ROOT,'story')).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(ROOT,'story',f),'utf8')).join('\n');
 let skills='';try{skills=fs.readFileSync(path.join(ROOT,'../content/skills.json'),'utf8')}catch(e){}
 const hay=story+'\n'+skills;
 const ls=[...src.matchAll(/\{l:\s*(["'`])((?:\\.|(?!\1).)*)\1\s*\}/g)].map(m=>m[2]);
 const miss=ls.filter(l=>!hay.includes(l));ok('every {l:} in m_mystery is verbatim from story/ or skills.json ('+ls.length+')',!miss.length,miss);
 const caps=(kit.match(/const CAP=\{([^}]*)\}/)||[,''])[1].match(/'([^']+)'/g)||[];const cm=caps.map(x=>x.slice(1,-1)).filter(c=>!hay.includes(c));
 ok('drawing captions verbatim ('+caps.length+')',caps.length==4&&!cm.length,cm);
 const strs=[...src.matchAll(/(["'`])((?:\\.|(?!\1).)*)\1/g)].map(m=>m[2]).filter(x=>/\s/.test(x));
 const dash=strs.filter(x=>/[\u2013\u2014]/.test(x));ok('no em or en dashes in the words',!dash.length,dash);
 const bad=strs.filter(x=>/step into the light|quantum|manifest|permit|best friend/i.test(x));ok('no banned phrases',!bad.length,bad);
 const qs=[...src.matchAll(/q:'([^']+)'/g)].map(m=>m[1]);ok('five questions, in the player\'s words',qs.length==5&&qs.every(x=>/\?$/.test(x)&&!/[\u2013\u2014]/.test(x)),qs)})();

async function run(o){const b=await chromium.launch();
 const ctx=await b.newContext(o.iphone?{...devices['iPhone 13'],deviceScaleFactor:1}:{viewport:{width:400,height:860},deviceScaleFactor:1});
 const pg=await ctx.newPage();if(o.rm)await pg.emulateMedia({reducedMotion:'reduce'});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.type()+' '+m.text())});
 await pg.route(/\/blend\/(index\.html)?$/,async r=>{const res=await r.fetch();let t=await res.text();if(!/m_mystery/.test(t))t=t.replace("'regions/d_garden.js',","'regions/d_garden.js',\n 'regions/m_mystery.js',");r.fulfill({response:res,body:t})});
 await pg.goto(`http://localhost:${PORT}/blend/`);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
 const tag=o.name,W=ms=>pg.waitForTimeout(ms),shot=async n=>{if(OUT)await pg.screenshot({path:path.join(OUT,tag+'_'+n+'.png')})};
 const fin=()=>pg.evaluate(()=>{try{__blend.finish&&__blend.finish()}catch(e){}});
 /* without the engine's questions API, record what the region asks and answers */
 const real=await pg.evaluate(()=>{const has=typeof BL.ask=='function';if(!has){const Q={};window.__mq=Q;BL.ask=id=>{Q[id]=Q[id]||{t:1,a:0}};BL.answer=id=>{(Q[id]=Q[id]||{t:1}).a=1};BL.asked=id=>!!Q[id];BL.answered=id=>!!(Q[id]&&Q[id].a)}return has});
 const qstate=()=>pg.evaluate(()=>{if(window.__mq)return window.__mq;try{return __blend.qs?__blend.qs():(__blend.S.qs||{})}catch(e){return {}}});
 const tap=async(x,y)=>{if(o.iphone)await pg.touchscreen.tap(x,y);else await pg.mouse.click(x,y)};
 const thingRect=id=>pg.evaluate(id=>{const g=document.querySelector(`#scene g.th[data-t="${id}"]`);if(!g)return null;const e=g.querySelector('.hit')||g;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}},id);
 const tapThing=async id=>{let r=await thingRect(id);if(!r)return null;
   /* off to one side: drag the picture to it, as a player would (the guide's ring does the same) */
   if(r.x<30||r.x>(o.iphone?360:370)){await pg.evaluate(id=>{const t=__blend.THINGS[id];__blend.centerOn(t.at[0])},id);await W(300);r=await thingRect(id)}
   /* tap the visible part of its hit area that is really this thing */
   const pt=await pg.evaluate(([id,r])=>{for(const [dx,dy] of [[0,0],[0,-.25],[.25,0],[-.25,0],[0,.25]]){const x=r.x+dx*r.w,y=r.y+dy*r.h;const el=document.elementFromPoint(x,y);if(el&&el.closest&&el.closest(`g.th[data-t="${id}"]`))return [x,y]}return null},[id,r]);
   if(!pt)return {blocked:true,...r};await tap(pt[0],pt[1]);return r};
 const tapPetal=async v=>{const p=await pg.evaluate(v=>{const b=document.querySelector(`#petals .petal[data-v="${v}"]`);if(!b)return null;const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,t:b.textContent}},v);if(p)await tap(p.x,p.y);return p};
 const tapChoice=async i=>{for(let k=0;k<12;k++){await fin();const p=await pg.evaluate(i=>{const c=document.getElementById('choices');const b=c&&c.querySelectorAll('button')[i];if(!b||c.classList.contains('wait'))return null;const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}},i);if(p){await tap(p.x,p.y);await W(250);return true}await W(250)}return false};
 const closePages=async()=>{for(let i=0;i<8;i++){const p=await pg.evaluate(()=>__blend.page);if(!p)return;await pg.evaluate(()=>{__blend.finish&&__blend.finish();__blend.choose(0)});await W(150)}};
 await pg.evaluate(()=>{const B=__blend;B.instant=true;if(B.page)B.choose(0);B.finish&&B.finish();
  Object.assign(B.S,{lit:1,a_firstFire:1,day:2,chap:'ch1',met:{vis_crow:1}})});

 /* drawing 1 needs the first milking; nothing comes before it */
 await pg.evaluate(()=>{BL.night()});await closePages();
 ok(tag+': no drawing before the first milking',!(await pg.evaluate(()=>__blend.S.m_drWait)));
 const DUE={1:{b_milked:1},2:{chap:'arc_ch3',season:'summer',b_cleanMilks:1},3:{chap:'arc_ch4',season:'fall',a_stackDone:1},4:{chap:'arc_ch5',season:'winter',a_bankKept:1}};
 let prevFound=0;
 for(const k of [1,2,3,4]){
  await pg.evaluate(d=>{const S=__blend.S;Object.assign(S,d);S.d_chapDay=S.day},DUE[k]);
  await pg.evaluate(()=>{BL.night()});await closePages();
  const st=await pg.evaluate(()=>({w:__blend.S.m_drWait,f:BL.m.drawFor()}));ok(`${tag}: drawing ${k} comes the night after`,st.w=='m_dr'+k&&st.f=='m_dr'+k,st);
  if(k==1){await pg.evaluate(()=>__blend.go('a_yard'));await W(300);const l=await pg.evaluate(()=>__blend.lines().join(' '));ok(tag+': the yard says something pale lies at the house door',/something pale lies at the foot of the house door/.test(l),l.slice(-200))}
  await pg.evaluate(()=>__blend.go('c_house'));await W(500);await fin();
  const cue=await pg.evaluate(()=>BL.cue());if(k==1)ok(tag+': the guide rings the paper at the door',cue&&cue.t=='c_house.m_door',cue);
  if(k==1)await shot('house_paper');
  const r=await tapThing('c_house.m_door');ok(`${tag}: paper ${k} is tappable, hit >= 44 px`,r&&!r.blocked&&r.w>=44&&r.h>=44,r);
  await W(350);const pt=await tapPetal('open');ok(`${tag}: its word is "Unfold it"`,pt&&/Unfold it/.test(pt.t),pt);
  await W(600);await fin();
  const pg1=await pg.evaluate(()=>{const b=document.querySelector('#scene .mwbird');const r=b&&b.getBoundingClientRect();return {page:__blend.page,bird:!!b,in:!!r&&r.width>4&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,txt:__blend.pageText()}});
  ok(`${tag}: drawing ${k} opens with its words`,pg1.page=='m_drpage'&&pg1.txt.length>=3,pg1);ok(`${tag}: a white bird is in drawing ${k}, on screen`,pg1.bird&&pg1.in,pg1);
  await shot('drawing'+k);
  ok(`${tag}: look at the corner`,await tapChoice(1));await fin();
  const zb=await pg.evaluate(()=>{const b=document.querySelector('#scene .mwbird');const r=b&&b.getBoundingClientRect();return {page:__blend.page,w:r&&r.width}});ok(`${tag}: the corner shows the bird close`,zb.page=='m_drlook'&&zb.w>30,zb);
  if(k==1)await shot('corner');
  ok(`${tag}: fold it into the journal`,await tapChoice(0));
  const fd=await pg.evaluate(()=>({f:BL.m.found(),w:__blend.S.m_drWait,eng:__blend.found?__blend.found():null}));
  ok(`${tag}: Found drawings ${k} of 4`,fd.f.drawings.n==k&&!fd.w,fd);if(fd.eng)ok(tag+': engine Found agrees',JSON.stringify(fd.eng).includes(String(k)),fd.eng);
  if(k==4){const t=pg1.txt.join(' ');ok(tag+': the fourth points under the hill',/UNDER THE HILL/.test(t),t.slice(-160))}
  prevFound=k}
 const q1=await qstate();ok(tag+': "What does the white crow know?" is open',!!q1.m_q_crow,q1);

 /* the feather, the dawn after a loaf on the post */
 await pg.evaluate(()=>{const S=__blend.S;S.chap='arc_ch3';S.season='summer';S.a_loafLeft=S.day;S.a_gateOpen=1});await pg.evaluate(()=>BL.night());await closePages();
 await pg.evaluate(()=>__blend.go('a_gate'));await W(500);await fin();
 const fr=await tapThing('a_gate.m_feather');ok(tag+': the feather on the post is tappable',fr&&!fr.blocked&&fr.w>=44,fr);await W(300);
 let fp=await tapPetal('take');if(!fp){await W(500);const r2=await tapThing('a_gate.m_feather');await W(400);fp=await tapPetal('take')}
 await W(300);const hh=await pg.evaluate(()=>({h:__blend.hands(),l:__blend.lines().slice(-3),pet:[...document.querySelectorAll('#petals .petal')].map(x=>x.dataset.v)}));ok(tag+': the feather goes to a hand',JSON.stringify(hh.h).includes('m_feather'),{fp,...hh});await shot('feather');

 /* the crow looks at the pail; the next act on it notices */
 await pg.evaluate(()=>{const S=__blend.S;S.chap='arc_ch5';S.season='winter';__blend.go('b_barn');__blend.sitDown()});
 let came=null;for(let i=0;i<10&&!came;i++){await pg.evaluate(()=>__blend.wait(10));came=await pg.evaluate(()=>__blend.S.vis&&__blend.S.vis.id)}
 ok(tag+': the white crow comes back to the barn',came=='m_crow',came);await shot('barn_crow');
 await pg.evaluate(()=>{__blend.verb('b_barn.pail','take')});await W(1300);
 const lk=await pg.evaluate(()=>__blend.lines().filter(x=>x=='She looked at this.').length);ok(tag+': "She looked at this." once',lk==1,lk);
 await pg.evaluate(()=>{__blend.verb('b_barn.pail','take')});await W(1300);
 const lk2=await pg.evaluate(()=>__blend.lines().filter(x=>x=='She looked at this.').length);ok(tag+': and only once',lk2==1,lk2);

 /* her last visit */
 await pg.evaluate(()=>{const S=__blend.S;S.vis=null;S.chap='arc_ch6';S.season='spring';S.m_locked=1;S.a_gateOpen=0;__blend.go('a_gate')});await W(600);await fin();
 const cr=await tapThing('a_gate.m_crow');ok(tag+': the crow on the gate is tappable',cr&&!cr.blocked&&cr.w>=44,cr);await W(300);
 const sp=await tapPetal('stay');ok(tag+': Stay is on her fan',!!sp,sp);await W(600);await fin();await shot('crowlast');
 const lp=await pg.evaluate(()=>({page:__blend.page,t:__blend.pageText()}));ok(tag+': her last visit',lp.page=='m_crowlast'&&/takes nothing/.test(lp.t.join(' ')),lp);
 await tapChoice(0);const q2=await qstate();ok(tag+': the crow question is struck',q2.m_q_crow&&!!q2.m_q_crow.a,q2);
 ok(tag+': she does not come back',!(await pg.evaluate(()=>BL.thingsIn().includes('a_gate.m_crow'))));

 const sw=await pg.evaluate(()=>document.documentElement.scrollWidth);ok(tag+': no h-scroll',sw<=innerWidthOf(o),sw);
 ok(tag+': no console errors'+(real?'':' (questions API stubbed)'),!errs.length,errs);
 await b.close()}
const innerWidthOf=o=>o.iphone?390:400;

/* the guard: with no questions API at all, the region runs quietly */
async function guard(){const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860}});const errs=[];
 pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.type()+' '+m.text())});
 await pg.route(/\/blend\/(index\.html)?$/,async r=>{const res=await r.fetch();let t=await res.text();if(!/m_mystery/.test(t))t=t.replace("'regions/d_garden.js',","'regions/d_garden.js',\n 'regions/m_mystery.js',");
  r.fulfill({response:res,body:t})});
 await pg.goto(`http://localhost:${PORT}/blend/`);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
 const E=f=>pg.evaluate(f),P=()=>pg.waitForTimeout(120),close=async()=>{for(let i=0;i<6;i++){await P();if(!(await E(()=>__blend.page)))return;await E(()=>__blend.choose(0))}};
 await E(()=>{/* the questions API only: goals are the engine's own now and it calls BL.goal itself */['ask','answer','asked','answered'].forEach(k=>{try{delete BL[k]}catch(e){}});const B=__blend;B.instant=true;if(B.page)B.choose(0);
  Object.assign(B.S,{lit:1,day:3,chap:'arc_ch2',season:'spring',d_chapDay:3,b_milked:1,met:{vis_crow:1},a_loafLeft:3});BL.night()});await close();
 await E(()=>{__blend.go('c_house');__blend.verb('c_house.m_door','open')});await close();
 await E(()=>{__blend.go('a_gate');__blend.verb('a_gate.m_feather','take')});await P();
 await E(()=>{Object.assign(__blend.S,{chap:'arc_ch6',arc_wrote:1});__blend.go('a_gate');__blend.verb('a_gate.m_crow','stay')});await close();
 const r=await E(()=>{const B=__blend;return {dr:B.S.m_dr,f:B.S.m_featherTaken,c:B.S.m_crowLast}});
 ok('guard: the thread runs without the questions API',r.dr&&r.dr.length==1&&r.f&&r.c,r);ok('guard: no console errors',!errs.length,errs);await b.close()}

(async()=>{if(OUT)fs.mkdirSync(OUT,{recursive:true});
 await run({name:'w400'});await run({name:'iphone',iphone:true});await run({name:'rm',rm:true});await guard();
 console.log(fails?'T4 mystery FAIL '+fails:'T4 mystery ok');process.exit(fails?1:0)})();
