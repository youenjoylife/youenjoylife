/* T2 (MYSTERY.md): every task has a reason. Plays as a new player on an iPhone 13 (touch) following only the guide,
   from the dark room to the white crow, and checks that each A step the guide gives carries a need and a why, and that
   three questions are open by the time she comes. Then, scripted at 400 x 860: a choked fire is recoverable by doing
   what the ring offers; the day-two milking is guided to the jar without leaving the barn; chapter six lays the fire
   and locks the gate from inside, striking two questions. No console errors (warnings count), no sideways scroll,
   guided things big enough for a finger.
   run: (cd homestead && python3 -m http.server 8836) then PORT=8836 node t2_goal.js */
const {chromium,devices}=require('playwright');
const PORT=process.env.PORT||8800;
const OUT=process.env.OUT||'/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/blend/mystery/t2/';
const URL=`http://localhost:${PORT}/blend/`;
const res=[];const ok=(name,cond,info)=>{const l=(cond?'PASS ':'FAIL ')+name+(cond?'':' :: '+JSON.stringify(info).slice(0,700));res.push(l);console.log(l)};
const watch=(pg,errs)=>{pg.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.type()+' '+m.text())})};
(async()=>{const b=await chromium.launch();

 /* ---------- 1. iPhone 13, touch: the guide from the dark to the crow ---------- */
 {const ctx=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});const pg=await ctx.newPage();const errs=[];watch(pg,errs);
  await pg.clock.install();
  await pg.goto(URL);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
  await pg.waitForTimeout(1200);
  const W=await pg.evaluate(()=>innerWidth);
  let waits=0,taps=0;const log=[],noReason=[],steps=new Set();
  for(let i=0;i<300;i++){
   const st=await pg.evaluate(()=>{const B=__blend,S=B.S;const g=B.REGIONS.a.guide(S,B.page?{page:B.page}:{});
    return {place:S.place,page:B.page,crow:!!(S.met||{}).vis_crow,vis:!!S.vis,rhy:B.rhythm,sit:B.sitting,pd:B.putDownOn,
     step:g&&!B.page&&String(S.place).startsWith('a_')?{t:g.t||g.to||(g.sit?'sit':g.item||'?'),v:g.v||'',need:g.need||null,why:g.why||null}:null}});
   if(st.crow&&!st.vis&&!st.page){log.push('the crow has been');break}
   if(st.step){const k=st.place+' '+st.step.t+' '+st.step.v;if(!steps.has(k)){steps.add(k);if(!st.step.need||!st.step.why)noReason.push(k)}}
   if(st.pd){await pg.touchscreen.tap(W/2,300);await pg.waitForTimeout(1000);if(await pg.evaluate(()=>__blend.putDownOn))await pg.evaluate(()=>__blend.putUp());continue}
   if(st.rhy){await pg.evaluate(()=>__blend.beat({good:true}));await pg.waitForTimeout(400);continue}
   const RING=()=>pg.evaluate(()=>{const c=document.getElementById('coach');if(!c||!c.classList.contains('on'))return null;const r=c.querySelector('.cring');if(r.style.display=='none')return null;const b=r.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,t:c.querySelector('.cbub').textContent}});
   let ring=await RING();
   /* let the camera finish its pan before the finger comes down, as a person would */
   if(ring){await pg.clock.runFor(1200);await pg.waitForTimeout(150);ring=await RING()}
   if(ring){log.push(`tap ${st.place} "${ring.t}" ${JSON.stringify(st.step)}`+(process.env.FULL?' @'+Math.round(ring.x)+','+Math.round(ring.y)+' '+await pg.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e?(e.closest('.th')?'th:'+(e.closest('.th').dataset.t||e.closest('.th').dataset.i):e.closest('.petal')?'petal:'+e.textContent:(e.id||e.tagName)+'.'+(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)):'none'},[ring.x,ring.y]):''));
    if(/^Hold/.test(ring.t)){await pg.mouse.move(ring.x,ring.y);await pg.mouse.down();await pg.waitForTimeout(1700);await pg.mouse.up()}
    else await pg.touchscreen.tap(ring.x,ring.y);
    taps++;waits=0;await pg.waitForTimeout(1300);continue}
   if(st.page){const n=await pg.evaluate(()=>document.querySelectorAll('#choices button').length);
    if(n>=1){log.push('page '+st.page);const bb=await pg.evaluate(()=>{const r=document.querySelector('#choices button').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}});
     await pg.touchscreen.tap(bb.x,bb.y);await pg.waitForTimeout(1200);continue}}
   waits++;if(waits==4&&st.sit){await pg.evaluate(()=>{const b=document.getElementById('sitb');b&&b.click()});continue}
   if(waits>7){log.push('STUCK '+JSON.stringify(st));break}
   await pg.clock.fastForward(26000);await pg.waitForTimeout(600)}
  const end=await pg.evaluate(()=>({crow:!!(__blend.S.met||{}).vis_crow,qs:Object.keys(__blend.S.a_qs||{}),sw:document.documentElement.scrollWidth,place:__blend.S.place}));
  console.log((process.env.FULL?log:log.slice(-6)).join('\n'));
  ok('iPhone: the guide leads from the dark room to the crow',end.crow,{end,tail:log.slice(-5)});
  ok('iPhone: every A step on the way carries a need and a why',noReason.length==0,{noReason,steps:[...steps]});
  ok('iPhone: three questions open by the crow',end.qs.length>=3,end.qs);
  ok('iPhone: no sideways scroll',end.sw<=W,end.sw);
  ok('iPhone: no console errors',errs.length==0,errs.slice(0,6));
  await pg.screenshot({path:OUT+'goal_crow.png'});
  await ctx.close()}

 /* ---------- 2. 400 x 860, scripted ---------- */
 const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});const errs=[];watch(pg,errs);
 await pg.goto(URL);await pg.evaluate(()=>__blend.ready);
 await pg.evaluate(()=>{const B=__blend;B.instant=true;
  window.FRESH=(o)=>{B.reset();if(B.page)B.choose(0);B.finish();Object.assign(B.S,o||{})};
  window.G=x=>{B.go(x);B.finish();if(B.putDownOn)B.putUp();let n=0;while(B.page&&n<8){B.choose(0);B.finish();n++}};
  window.V=(id,v)=>{B.verb(id,v);B.finish();let n=0;while(B.page&&n<8){B.choose(0);B.finish();n++}return B.lastLine()};
  window.D=(i,id)=>{B.drag(i,id);B.finish();return B.lastLine()};
  /* do what a guide step says, as the ring would: an item onto a thing, a word, a walk, a sit, a read */
  window.FOLLOW=(rg,max,stop)=>{const S=B.S,log=[];for(let i=0;i<max;i++){if(stop(S))break;
    const g=B.REGIONS[rg].guide(S,{});if(!g){log.push('null');break}
    log.push(JSON.stringify({t:g.t,v:g.v,item:g.item,to:g.to,turn:g.turn,sit:g.sit,need:g.need}));
    if(B.rhythm){let n=0;while(B.rhythm&&n<8){B.beat({good:true});n++}B.finish();continue}
    if(g.to){G(g.to);continue}
    if(g.item&&g.turn){B.verb(g.item,'turn');B.finish();continue}
    if(g.item&&g.t){S.a_drops=[];D(g.item,g.t);continue}
    if(g.sit){B.sitDown();B.wait(30);B.sitStop&&B.sitStop();B.finish();continue}
    if(g.t&&g.v=='read'){B.read(g.t);B.finish();continue}
    if(g.t&&g.v){V(g.t,g.v);while(B.rhythm){B.beat({good:true});B.finish()}continue}
    if(g.t){B.tap(g.t);B.finish();continue}
    log.push('?');break}
   return log}});

 /* the choked fire: big wood first, packed; the ring offers Pull it apart first, and the guide gets it lit */
 let r=await pg.evaluate(()=>{const B=__blend;FRESH({a_doorOpen:1,a_cairnFixed:1,a_gateOpen:1,a_stoneTaken:1,a_silt:1,a_lockClear:1,been:['a_dark','a_road','a_gate','a_yard']});G('a_fire');
  B.give('a_wood');D('a_wood','a_fire.ring');B.give('a_wood');D('a_wood','a_fire.ring');
  const S=B.S,g=B.REGIONS.a.guide(S,{}),p=B.petals('a_fire.ring'),name=B.REGIONS&&__blend.THINGS['a_fire.ring']?BL.verbName('a_fire.ring','take'):'';
  const pulled=V('a_fire.ring','take');const after=(S.a_stack||[]).length;
  const log=FOLLOW('a',40,s=>!!s.lit);
  return {g:{t:g.t,v:g.v,need:g.need},p,name,after,lit:!!S.lit,log:log.slice(-4)}});
 ok('choked fire: the guide says pull it apart, with a reason',r.g.t=='a_fire.ring'&&r.g.v=='take'&&!!r.g.need,r);
 ok('choked fire: the ring offers it first, by name',r.p[0]=='take'&&r.name=='Pull it apart',r);
 ok('choked fire: pulled apart, then followed to a lit fire',r.after==0&&r.lit,r);

 /* the ash drawing on day two, and the bundle the second time */
 r=await pg.evaluate(()=>{const B=__blend;FRESH({day:2,a_firstFire:1,a_doorOpen:1,a_cairnFixed:1,a_gateOpen:1,been:['a_dark','a_road','a_gate','a_yard','a_fire']});G('a_fire');
  const S=B.S,g=B.REGIONS.a.guide(S,{});B.tap('a_fire.ring');B.finish();const L=B.lines().slice(-3);
  V('a_fire.basket','take');const bundle=B.has?B.hands():null;return {g:{t:g.t,v:g.v},ash:S.m_ash,L,bundle,has:!!S.items.a_bundle}});
 ok('day two: the guide rings the ash, and the drawing is seen',r.g.t=='a_fire.ring'&&r.ash==2&&r.L.join(' ').includes('drew'),r);
 ok('second fire: the basket gives a tied bundle',r.has,r);

 /* day two: the first milking, guided to the jar without leaving the barn */
 r=await pg.evaluate(()=>{const B=__blend;FRESH({day:2,a_firstFire:1,lit:0,a_gateOpen:1,been:['a_yard','b_barn']});G('b_barn');
  const log=FOLLOW('b',30,s=>!!s.b_jarred);const S=B.S;
  return {jar:!!S.b_jarred,milk:!!S.items.b_milk,place:S.place,today:!!S.b_milkedToday,n:log.length,left:log.filter(x=>/"to":"(?!b_barn)/.test(x)),noNeed:log.filter(x=>x!='null'&&!/"need"/.test(x)),log}});
 ok('day two milking: guided to the jar',r.jar&&r.milk&&r.today,r);
 ok('day two milking: six steps or fewer, all in the barn',r.n<=6&&r.left.length==0&&r.place=='b_barn',r);
 ok('day two milking: every step has a reason',r.noNeed.length==0,r);
 /* the next morning: three steps */
 r=await pg.evaluate(()=>{const B=__blend;B.night();B.finish();let n=0;while(B.page&&n<8){B.choose(0);B.finish();n++}
  B.S.b_eggsDay=B.S.day;B.S.b_loop1=1;if(B.S.place!='b_barn')G('b_barn');const log=FOLLOW('b',16,s=>!!s.b_milkedToday&&!s.b_pailFull);
  const milk=log.filter(x=>/milk her/.test(x)&&!/"to"/.test(x));return {n:milk.length,log,done:!!B.S.b_milkedToday}});
 ok('the next milking: three steps',r.done&&r.n<=3,r);

 /* chapter six: the keeper's round */
 r=await pg.evaluate(()=>{const B=__blend;FRESH({chap:'arc_ch6',day:3,a_firstFire:1,a_doorOpen:1,a_cairnFixed:1,a_gateOpen:1,a_matchesTaken:1,a_qs:{m_q_fire:1,m_q_gate:1},been:['a_dark','a_road','a_gate','a_yard','a_fire']});G('a_fire');
  const S=B.S,g=B.REGIONS.a.guide(S,{}),p=B.petals('a_fire.ring');
  const log=FOLLOW('a',10,s=>!!s.m_laid&&!!s.m_locked);
  return {g:{t:g.t,v:g.v,need:g.need,why:g.why},p,laid:S.m_laid,locked:S.m_locked,qa:Object.keys(S.a_qa||{}),log,place:S.place,shut:!!S.a_shut}});
 ok('chapter six: the guide leads the keeper\'s round with a reason',r.g.v=='release'&&!!r.g.need&&!!r.g.why&&r.p.includes('release'),r);
 ok('chapter six: fire laid and gate locked from inside',!!r.laid&&!!r.locked&&r.shut,r);
 ok('chapter six: two questions struck',r.qa.includes('m_q_fire')&&r.qa.includes('m_q_gate'),r);
 await pg.evaluate(()=>{__blend.instant=false;BL.paint()});await pg.waitForTimeout(600);await pg.screenshot({path:OUT+'goal_ch6_gate.png'});

 /* fingers: the new things a guide can ring are at least 44 px where they are drawn */
 r=await pg.evaluate(async()=>{const B=__blend;B.instant=true;const out=[];
  const cases=[[{chap:'arc_ch6',a_gateOpen:1,a_firstFire:1},'a_gate','a_gate.chain'],[{a_cairnFixed:1,a_doorOpen:1},'a_road','a_road.hill'],
   [{day:2,a_firstFire:1,b_grainOn:1},'b_barn','b_barn.cloth'],[{chap:'arc_ch5',season:'winter',a_bankKept:1,stove:1},'a_bench','a_bench.cat']];
  for(const [o,p,id] of cases){FRESH(o);G(p);B.centerOn(B.THINGS[id].at[0]);await new Promise(r=>setTimeout(r,80));
   const g=document.querySelector(`.th[data-t="${CSS.escape(id)}"]`);if(!g){out.push({id,missing:true});continue}
   const rc=g.querySelector('.hg').getBoundingClientRect();const x=rc.x+rc.width/2,y=rc.y+rc.height/2,e=document.elementFromPoint(x,y);
   out.push({id,w:Math.round(rc.width),h:Math.round(rc.height),hit:!!(e&&e.closest&&e.closest('.th')===g)})}
  return out});
 ok('fingers: guided things are tappable and at least 44 px',r.every(x=>!x.missing&&x.hit&&x.w>=44&&x.h>=44),r);

 const sw=await pg.evaluate(()=>document.documentElement.scrollWidth);
 ok('400: no sideways scroll',sw<=400,sw);
 ok('400: no console errors',errs.length==0,errs.slice(0,6));
 await b.close();
 console.log(res.some(x=>x.startsWith('FAIL'))?'SOME FAIL':'ALL PASS')})();
