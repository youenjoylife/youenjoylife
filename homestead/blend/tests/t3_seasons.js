/* T3 seasons: each season's water and garden task, played on screen by following the ring alone.
   For each scene the game is set to that season, and the test taps only the ringed spot (touch on an iPhone 13, mouse
   at 400 x 860, and once with reduced motion), and checks:
   - the task gets done by the ring (the hail covered, the light on the hill seen, the spring box shut and the stone
     lifted, the page where the frogs start again, the storm met and the beds seen after)
   - every step the C or D guide gives on the way carries a need and a why (the reason for the task)
   - no "haven't touched" or "haven't been" hint while the scene's goal is open
   - no h-scroll, no console errors; screenshots of the first rings and the end
   run: (cd homestead && python3 -m http.server 8800) then node t3_seasons.js   (PORT, OUT, ONLY=hail,lamp,...) */
const {chromium,devices}=require('playwright');const fs=require('fs');
const PORT=process.env.PORT||8800;
const OUT=process.env.OUT||'/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/blend/mystery/t3/seasons/';
fs.mkdirSync(OUT,{recursive:true});
const res=[];const ok=(name,c,info)=>{res.push(c);console.log((c?'PASS ':'FAIL ')+name+(c||info==null?'':' '+JSON.stringify(info).slice(0,700)))};
const URL=`http://localhost:${PORT}/blend/`;
const BASE={lit:1,a_gateOpen:1,a_silt:1,a_loop1:1,b_loop1:1,c_loop1:1,d_loop1:1,d_init:1,d_grub:'alive',d_mix:[],
 taught:{tap:1,petal:1,take:1,use:1,walk:1,hold:1,sit:1,rise:1,turn:1,read:1,book:1,sleep:1,rhythm:1,vis:1}};
/* each scene: chapter and season, extra state, where to start, and when it is done (evaluated in the page) */
const SCENES=[
 {id:'hail',chap:'arc_ch3',season:'summer',at:'c_house',set:'{c_gate:3,c_chapT:3,wx:{kind:"hail",day:S.day}}',ticks:0,
  done:'(S.c_gate==null?1:S.c_gate)<=1&&!!S.d_clothUp',goal:/c_g_wx/},
 {id:'storm',chap:'arc_ch3',season:'summer',at:'c_pond',set:'{c_gate:1,c_chapT:3,d_clothUp:1,wx:{kind:"hail",day:S.day}}',ticks:7,
  done:'!!S.c_stormed&&S.place=="d_beds"',goal:/./},
 {id:'lamp',chap:'arc_ch4',season:'fall',at:'c_house',set:'{c_chapT:4,c_cellarFull:1,d_keepers:1,d_krautPacked:1,d_weighed:1,d_garlic:"straw"}',ticks:2,
  done:'!!S.c_hillAns',goal:/c_g_lamp/},
 {id:'springbox',chap:'arc_ch5',season:'winter',at:'c_house',set:'{d_bedded:1}',ticks:1,
  done:'!!S.c_crayon',goal:/c_g_(spring|crayon)/},
 {id:'frogs',chap:'arc_ch2',season:'spring',at:'c_pond',set:'{c_chapT:2,c_ditchSet:1,water:1,c_gate:2,c_check:1,d_springPlanted:1,d_collared:1,d_starts:1,pages:["sec_pg1"]}',ticks:1,
  done:'(S.sec_pg||[]).includes(2)',goal:/c_g_page2/}];
const ONLY=(process.env.ONLY||'').split(',').filter(Boolean);
async function boot(pg){await pg.goto(URL);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready)}
(async()=>{const b=await chromium.launch();
 const runs=[{name:'iphone13',ctx:{...devices['iPhone 13'],deviceScaleFactor:1},touch:true},
  {name:'400',ctx:{viewport:{width:400,height:860},deviceScaleFactor:1},touch:false},
  {name:'reduced',ctx:{viewport:{width:400,height:860},deviceScaleFactor:1,reducedMotion:'reduce'},touch:false,only:['hail','springbox']}];
 for(const R of runs)for(const SC of SCENES){if(ONLY.length&&!ONLY.includes(SC.id))continue;if(R.only&&!R.only.includes(SC.id))continue;
  const cx=await b.newContext(R.ctx);const pg=await cx.newPage();const errs=[];
  pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
  await pg.clock.install();await boot(pg);
  await pg.evaluate(SC=>{const B=__blend;B.instant=true;B.reset();if(B.page)B.choose(0);B.finish();const S=B.S;
   Object.assign(S,JSON.parse(JSON.stringify(SC.base)),{chap:SC.chap,season:SC.season,d_chapDay:S.day},eval('('+SC.set+')'));
   /* a scene set mid-year: A and B's own goals would be long done by now, so they are set aside (the water and garden lead) */
   S.goalsDone=S.goalsDone||{};B.goals().filter(i=>/^[ab]_/.test(i)).forEach(i=>S.goalsDone[i]=1);S.goal=null;
   if(SC.ticks)B.ticks(SC.ticks);B.go(SC.at);B.finish();B.instant=false},{...SC,base:BASE});
  await pg.waitForTimeout(1200);
  const name=R.name+'_'+SC.id;let taps=0,shots=0,waits=0;const said=[],noWhy=new Set(),bad=new Set(),offFan=new Set();
  const isDone=()=>pg.evaluate(d=>{const S=__blend.S;return eval(d)},SC.done);
  for(let i=0;i<90&&taps<40;i++){
   if(await isDone())break;
   /* a rhythm (turning the heap): tap with the breath, as a player would */
   if(await pg.evaluate(()=>__blend.rhythm)){await pg.evaluate(()=>{let k=0;while(__blend.rhythm&&k++<8)__blend.beat({good:true})});await pg.waitForTimeout(900);continue}
   if(await pg.evaluate(()=>!!__blend.putDownOn)){await pg.evaluate(()=>__blend.putUp());await pg.waitForTimeout(800);continue}
   /* the step the guide gives now, as the regions give it */
   const st=await pg.evaluate(()=>{try{const s=BL.step&&BL.step();if(!s)return null;const fan=s.t&&s.v&&!['go','read'].includes(s.v)&&__blend.THINGS[s.t]?__blend.petals(s.t):null;
     return {goal:s.goal||null,need:s.need||null,why:s.why||null,hint:s.hint||'',t:s.t||null,v:s.v||null,off:!!fan&&!fan.includes(s.v),place:__blend.S.place}}catch(e){return {err:e.message}}});
   if(st&&/^[cd]_/.test(st.place||'')){if(st.goal&&!(st.need&&st.why))noWhy.add(st.goal);if(/haven't (touched|been)/.test(st.hint))bad.add(st.place+': '+st.hint);if(st.off)offFan.add(st.t+':'+st.v)}
   const ring=await pg.evaluate(()=>{const c=document.getElementById('coach');if(!c||!c.classList.contains('on'))return null;const r=c.querySelector('.cring');if(!r||r.style.display=='none')return null;const q=r.getBoundingClientRect();return{x:q.left+q.width/2,y:q.top+q.height/2,t:c.querySelector('.cbub').textContent,place:__blend.S.place}});
   if(ring){if(ring.t)said.push(ring.place+': '+ring.t+(st&&st.need?'   [I need to '+st.need+' / '+st.why+']':''));
    if(shots<6&&ring.t){shots++;await pg.screenshot({path:OUT+name+'_'+String(shots).padStart(2,'0')+'.png'})}
    const W=await pg.evaluate(()=>innerWidth),H=await pg.evaluate(()=>innerHeight);const x=Math.max(4,Math.min(W-4,ring.x)),y=Math.max(4,Math.min(H-4,ring.y));
    if(R.touch)await pg.touchscreen.tap(x,y);else await pg.mouse.click(x,y);taps++;waits=0;await pg.waitForTimeout(1300);continue}
   if(await pg.evaluate(()=>!!__blend.page)){if(R.touch)await pg.tap('#choices button');else await pg.click('#choices button');await pg.waitForTimeout(900);continue}
   waits++;if(waits>5)break;await pg.clock.fastForward(26000);await pg.waitForTimeout(600)}
  const done=await isDone();
  const end=await pg.evaluate(()=>({sw:document.documentElement.scrollWidth,w:document.documentElement.clientWidth,place:__blend.S.place}));
  await pg.screenshot({path:OUT+name+'_end.png'});
  console.log('--- '+name+' taps '+taps+' '+JSON.stringify(end));console.log(said.slice(0,16).join('\n'));
  ok(name+': done by following the ring',done,{taps,end});
  ok(name+': every C or D step says what I need and why',!noWhy.size,[...noWhy]);
  ok(name+': no untouched or unseen hint on C or D ground',!bad.size,[...bad]);
  ok(name+': every ringed word is on the fan',!offFan.size,[...offFan]);
  ok(name+': no h-scroll',end.sw<=end.w,end);
  ok(name+': no console errors',!errs.length,errs.slice(0,5));
  await cx.close()}
 console.log(res.every(Boolean)?'ALL PASS':'SOME FAILED');await b.close()})();
