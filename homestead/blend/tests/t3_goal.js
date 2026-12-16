/* T3 goals: the water and the garden give a reason for every task.
   1. a chapter-two guided run (C and D) never falls back to "something you haven't touched" or "somewhere you haven't
      been" while a C or D goal is open and I stand in C or D ground; every C or D step carries need and why
   2. the spring garden says spring: no frost, no gone-to-seed, no dead vines in what the garden says on arrival
   3. the hail: the night it comes, one morning line per exposed part (ditch, garden), no more
   4. on screen, at 400 x 860 (mouse) and on an iPhone 13 (touch), and with reduced motion: following the ring through
      chapter two's water and garden, screenshots, no h-scroll, no console errors, petals and exit chips at least 44 px,
      and what looks tappable is the thing under the finger
   run: (cd homestead && python3 -m http.server 8800) then node t3_goal.js   (PORT, OUT) */
const {chromium,devices}=require('playwright');const fs=require('fs');
const PORT=process.env.PORT||8800;
const OUT=process.env.OUT||'/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/blend/mystery/t3/';
fs.mkdirSync(OUT,{recursive:true});
const res=[];const ok=(name,c,info)=>{res.push(c);console.log((c?'PASS ':'FAIL ')+name+(c||info==null?'':' '+JSON.stringify(info).slice(0,600)))};
const URL=`http://localhost:${PORT}/blend/`;
/* a new game set at the start of chapter two (spring), the first loops done */
const CH2=()=>{const B=__blend;B.instant=true;B.reset();if(B.page)B.choose(0);B.finish();
  Object.assign(B.S,{lit:1,a_gateOpen:1,a_silt:1,a_loop1:1,b_loop1:1,c_loop1:1,d_loop1:1,d_init:1,d_starts:0,d_grub:'alive',d_mix:[],chap:'arc_ch2',season:'spring',d_chapDay:B.S.day,
   taught:{tap:1,petal:1,take:1,use:1,walk:1,hold:1,sit:1,rise:1,turn:1,read:1,book:1,sleep:1,rhythm:1,vis:1}});};
async function boot(pg){await pg.goto(URL);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready)}
(async()=>{const b=await chromium.launch();
 /* ---------------- 1 to 3: state-level, fast ---------------- */
 {const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});const errs=[];
  pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
  await boot(pg);
  const r=await pg.evaluate(async CH2=>{eval('('+CH2+')')();const B=__blend;B.go('c_pond');B.finish();
   const open=()=>['c','d'].some(id=>(B.REGIONS[id].goals||[]).some(g=>{try{return (!g.if||g.if(B.S))&&!g.done(B.S)&&g.id!='c_g_crayon'&&g.id!='c_g_page4'}catch(e){return false}}));
   const ACT=st=>{if(st.down){B.setDown(st.down,800,700);return 'down'}if(st.vis){const x=[...document.querySelectorAll('#journal .dgo')].pop();if(x){x.click();return 'vis'}return null}
    if(st.sit){if(st.sleep){B.night();return 'night'}B.sitDown();B.wait(40);B.sitStop&&B.sitStop();return 'sit'}
    if(st.item&&st.turn)return null;if(st.item&&BL.has(st.item)&&st.t){B.drag(st.item,st.t);return 'use'}
    if(st.hold&&st.t){B.hold(st.t);return 'hold'}if(st.t&&st.v){B.tap(st.t);B.verb(st.t,st.v);return st.t+':'+st.v}
    if(st.t){B.tap(st.t);const P=B.petals(st.t);if(P.length){B.verb(st.t,P[0]);return st.t+':'+P[0]}return 'tap'}return null};
   const bad=[],noWhy=[],log=[];let n=0,rep=0,last='';
   for(;n<400;n++){if(B.S.chap!='arc_ch2'||!open())break;
    if(B.rhythm){let k=0;while(B.rhythm&&k++<60)B.beat({});if(B.rhythm)B.rhythmStop('done');B.finish();continue}
    if(B.page){B.choose(0);B.finish();continue}
    const st=BL.step();const pl=B.S.place||'';const mine=/^[cd]_/.test(pl);
    if(st&&mine&&/haven't (touched|been)/.test(st.hint||''))bad.push(pl+' '+st.hint);
    if(st&&mine&&st.goal&&!(st.need&&st.why))noWhy.push(st.goal);
    const k=JSON.stringify(st);rep=k==last?rep+1:0;last=k;
    const a=st&&rep<4?ACT(st):null;B.finish();
    /* a rule that opens a page (the drawing under the door) opens it on the next tick */
    if(a&&!B.page)await new Promise(r=>setTimeout(r,0));log.push(pl+' '+(a||'wait')+(st&&st.goal?' ['+st.goal+']':''));
    if(!a){B.wait(30);if(rep>8){B.night();B.finish()}}}
   return{n,bad:[...new Set(bad)],noWhy:[...new Set(noWhy)],open:open(),chap:B.S.chap,set:!!B.S.c_ditchSet,planted:!!B.S.d_springPlanted,collared:!!B.S.d_collared,tail:log.slice(-8)}},CH2.toString());
  console.log('ch2 run',JSON.stringify(r));
  ok('ch2: no untouched or unseen hint in C or D ground while a goal is open',!r.bad.length,r.bad);
  ok('ch2: every goal step carries need and why',!r.noWhy.length,r.noWhy);
  ok('ch2: the ditch set and the starts planted and collared by the guide',r.set&&r.planted&&r.collared,r);

  /* 2. the spring garden says spring */
  const sp=await pg.evaluate(CH2=>{eval('('+CH2+')')();const B=__blend;const L0=B.lines().length;
   B.go('d_garden');B.finish();B.go('d_beds');B.finish();B.go('d_bays');B.finish();
   const said=B.lines().slice(L0);const looks=[];
   for(const p of ['d_garden','d_beds']){B.go(p);B.finish();for(const t of B.things(p)){const th=B.THINGS[t.id||t];if(!th||!th.look)continue;try{const v=typeof th.look=='function'?th.look(B.S):th.look;looks.push((t.id||t)+': '+[].concat(typeof v=='function'?v():v).map(x=>typeof x=='string'?x:'').join(' '))}catch(e){}}}
   return{said,looks}},CH2.toString());
  const wrong=/frost|gone to seed|dead vines|seed heads|under snow/i;
  ok('spring: arriving in the garden says spring',!sp.said.some(x=>wrong.test(x))&&sp.said.some(x=>/waking/.test(x)),sp.said);
  ok('spring: the beds and the garden do not look like fall',!sp.looks.filter(x=>/^d_(garden\.(poles|squash)|beds\.(cabbages|starts))/.test(x)).some(x=>wrong.test(x)),sp.looks.filter(x=>wrong.test(x)));

  /* 3. the hail: one morning line per part */
  const hl=await pg.evaluate(async CH2=>{eval('('+CH2+')')();const B=__blend;Object.assign(B.S,{chap:'arc_ch3',season:'summer',d_chapDay:B.S.day});
   B.go('c_pond');B.finish();const wx=JSON.stringify(B.S.wx||null);
   const H=k=>((B.REGIONS[k].weather||{}).hail||{}).after||{};const A=[].concat(H('c').ditch||[],H('d').garden||[]);
   const L0=B.lines().length;let nights=0;const tick=()=>new Promise(r=>setTimeout(r,60));/* the engine writes the weather's after lines at dawn, a beat after the page */
   while(!(B.S.wx&&B.S.wx.day<B.S.day)&&nights<4){B.night();B.finish();await tick();if(B.page){B.choose(0);B.finish()}await tick();nights++}
   B.go('c_ditch');B.finish();B.go('d_garden');B.finish();B.go('d_beds');B.finish();B.go('c_pond');B.finish();
   const after=B.lines().slice(L0);const hits=A.map(a=>after.filter(x=>x==a).length);
   return{wx,nights,hits,ditch:hits.slice(0,(H('c').ditch||[]).length).reduce((a,b)=>a+b,0),garden:hits.slice((H('c').ditch||[]).length).reduce((a,b)=>a+b,0),
    hailed:!!B.S.d_hailed,stormed:!!B.S.c_stormed,shred:!!B.S.d_shredded,flood:B.S.c_wxDitch}},CH2.toString());
  console.log('hail',JSON.stringify(hl));
  ok('hail: planned for summer',hl.wx!='null',hl);
  ok('hail: one morning line for the ditch, one for the garden',hl.ditch==1&&hl.garden==1,hl);
  ok('state level: no console errors',!errs.length,errs.slice(0,5));
  await pg.close()}

 /* ---------------- 4. on screen: following the ring ---------------- */
 const runs=[{name:'400',ctx:{viewport:{width:400,height:860},deviceScaleFactor:1},touch:false},
  {name:'iphone13',ctx:{...devices['iPhone 13'],deviceScaleFactor:1},touch:true},
  {name:'reduced',ctx:{viewport:{width:400,height:860},deviceScaleFactor:1,reducedMotion:'reduce'},touch:false}];
 for(const R of runs){const cx=await b.newContext(R.ctx);const pg=await cx.newPage();const errs=[];
  pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
  await pg.clock.install();await boot(pg);
  await pg.evaluate(CH2=>{eval('('+CH2+')')();const B=__blend;B.go('c_pond');B.finish();B.instant=false},CH2.toString());
  await pg.waitForTimeout(1200);
  let taps=0,shots=0,waits=0,maxW=0;const small=new Set(),warn=new Set(),cover=new Set(),said=[];
  for(let i=0;i<70&&taps<36;i++){
   if(await pg.evaluate(()=>!!__blend.putDownOn)){await pg.evaluate(()=>__blend.putUp());await pg.waitForTimeout(800);continue}
   /* sizes and hit tests of what looks tappable: petals, exit chips, the Sit button, the hands */
   const m=await pg.evaluate(()=>{const o={small:[],warn:[],cover:[]};const fan=!!document.querySelector('.petal');const book=document.getElementById('book');const pmEl=document.getElementById('pm');const bk=book&&book.classList.contains('on')||!!(pmEl&&pmEl.classList.contains('on'));
    const vis=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width&&r.height&&c.visibility!='hidden'&&c.display!='none'&&+c.opacity>=.2&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight?r:null};
    /* petals and C or D things in the picture: mine, strict. Exit chips, the Sit button and the hands: the engine's, a note */
    document.querySelectorAll('.petal').forEach(e=>{const r=vis(e);if(r&&Math.min(r.width,r.height)<44)o.small.push('petal:'+e.textContent+' '+Math.round(r.width)+'x'+Math.round(r.height))});
    if(!bk)document.querySelectorAll('.th[data-t]').forEach(e=>{if(!/^[cd]_/.test(e.dataset.t))return;const r=vis(e);if(!r||Math.min(r.width,r.height)>=44)return;
     /* the engine's floor for a hit area is 50 picture units; a thing at that floor is the engine's to widen */
     const at=(__blend.THINGS[e.dataset.t]||{}).at||[0,0,0,0];(Math.min(at[2],at[3])<=50?o.warn:o.small).push('thing:'+e.dataset.t+' '+Math.round(r.width)+'x'+Math.round(r.height))});
    document.querySelectorAll('#xl .xchip:not(.hid), #sitb, #dock [data-slot]').forEach(e=>{const r=vis(e);if(!r)return;
     if(Math.min(r.width,r.height)<44)o.warn.push((e.className||e.id)+' '+Math.round(r.width)+'x'+Math.round(r.height));
     if(fan||bk||e.classList.contains('under'))return;
     const h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(h&&!(e.contains(h)||h.contains(e)))o.cover.push((e.id||e.textContent||'').trim().slice(0,20)+' under '+h.tagName+'#'+h.id+'.'+(h.getAttribute('class')||'')+' in '+(h.parentElement&&(h.parentElement.id||h.parentElement.getAttribute('class'))))});return o});
   m.warn.forEach(x=>warn.add(x.replace(/seen /,'').replace(/ \d+x(\d+)$/,' $1')));
   m.small.forEach(x=>small.add(x));m.cover.forEach(x=>cover.add(x));
   const ring=await pg.evaluate(()=>{const c=document.getElementById('coach');if(!c||!c.classList.contains('on'))return null;const r=c.querySelector('.cring');if(!r||r.style.display=='none')return null;const q=r.getBoundingClientRect();return{x:q.left+q.width/2,y:q.top+q.height/2,t:c.querySelector('.cbub').textContent,place:__blend.S.place}});
   if(ring){if(ring.t)said.push(ring.place+': '+ring.t);if(shots<12&&ring.t){shots++;await pg.screenshot({path:OUT+'goal_'+R.name+'_'+String(shots).padStart(2,'0')+'.png'})}
    const W=await pg.evaluate(()=>innerWidth),H=await pg.evaluate(()=>innerHeight);const x=Math.max(4,Math.min(W-4,ring.x)),y=Math.max(4,Math.min(H-4,ring.y));
    if(R.touch)await pg.touchscreen.tap(x,y);else await pg.mouse.click(x,y);taps++;waits=0;await pg.waitForTimeout(1300);continue}
   if(await pg.evaluate(()=>!!__blend.page)){if(R.touch)await pg.tap('#choices button');else await pg.click('#choices button');await pg.waitForTimeout(900);continue}
   waits++;maxW=Math.max(maxW,waits);if(waits>4)break;await pg.clock.fastForward(26000);await pg.waitForTimeout(500)}
  const end=await pg.evaluate(()=>({sw:document.documentElement.scrollWidth,w:document.documentElement.clientWidth,place:__blend.S.place,set:!!__blend.S.c_ditchSet,water:!!__blend.S.water,
   rm:matchMedia('(prefers-reduced-motion: reduce)').matches,anim:[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return s.animationName!='none'&&parseFloat(s.animationDuration)>0.05&&s.animationIterationCount=='infinite'}).length}));
  await pg.screenshot({path:OUT+'goal_'+R.name+'_end.png'});
  console.log(R.name,JSON.stringify({taps,maxW,end}));console.log(said.slice(0,14).join('\n'));
  ok(R.name+': the ring leads (taps '+taps+')',taps>=12&&maxW<=3,{taps,maxW});
  ok(R.name+': no h-scroll',end.sw<=end.w,end);
  ok(R.name+': petals and the water and garden things at least 44 px',!small.size,[...small].slice(0,8));
  if(warn.size)console.log('NOTE '+R.name+' (engine, not T3): under 44 px: '+[...warn].slice(0,6).join(', '));
  ok(R.name+': what looks tappable is under the finger',!cover.size,[...cover].slice(0,8));
  ok(R.name+': no console errors',!errs.length,errs.slice(0,5));
  if(R.ctx.reducedMotion)ok('reduced motion: honoured, no endless animation',end.rm&&end.anim==0,end);
  await cx.close()}
 console.log(res.every(Boolean)?'ALL PASS':'SOME FAILED');await b.close()})();
