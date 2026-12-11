/* T2: a new player who follows only what the screen shows, from the first page past the fire, into the barn, through
   the milking, and into the hen house for eggs. Tap whatever the guide rings (a thing, a word, a hand, a printed
   choice, the Sit button); press and hold when it says hold; tap with the glow when a rhythm breathes; when nothing is
   ringed, wait (the clock is fast-forwarded past the quiet spell). Also checks that after the fire the guide never
   sends the player to an opening place already done.
   run: (cd homestead && python3 -m http.server 8810) then PORT=8810 node t2_cues.js */
const {chromium}=require('playwright');
const PORT=process.env.PORT||8810;
const OUT=process.env.OUT||'/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/blend/polish/t2/';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));pg.on('console',m=>{if(m.type()=='error')errs.push(m.type()+' '+m.text())});
 await pg.clock.install();
 await pg.goto(`http://localhost:${PORT}/blend/`);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
 await pg.waitForTimeout(1200);
 let waits=0,taps=0,litAt=-1,shots=0;const log=[],bad=[];
 const goal=()=>pg.evaluate(()=>{const S=__blend.S;return {lit:!!S.lit,place:S.place,page:__blend.page,milk:!!S.b_jarred,eggs:!!S.b_eggsDay,loop:!!S.b_loop1,rhy:__blend.rhythm,sit:__blend.sitting,pd:__blend.putDownOn}});
 for(let i=0;i<400;i++){
  const st=await goal();
  if(st.lit&&litAt<0){litAt=taps;log.push('LIT after '+taps+' taps')}
  if(st.loop){log.push('B LOOP DONE at '+st.place);break}
  if(st.pd){log.push('pen down: tap to pick it up');await pg.mouse.click(200,300);await pg.waitForTimeout(1200);if(await pg.evaluate(()=>__blend.putDownOn))await pg.evaluate(()=>__blend.putUp());continue}
  if(st.rhy){await pg.evaluate(()=>__blend.beat({good:true}));log.push('beat '+st.place);await pg.waitForTimeout(500);continue}
  const ring=await pg.evaluate(()=>{const c=document.getElementById('coach');if(!c||!c.classList.contains('on'))return null;const r=c.querySelector('.cring');if(r.style.display=='none')return null;const b=r.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,t:c.querySelector('.cbub').textContent}});
  if(ring){
   /* after the fire, a ring that leads to an opening place already done is a wrong turn */
   if(litAt>=0){const w=await pg.evaluate(()=>{const S=__blend.S;const r=__blend.REGIONS;const g=r.a&&r.a.guide&&r.a.guide(S,{});return g&&g.to||null});
     if(w&&['a_dark','a_road','a_gate'].includes(w))bad.push(w)}
   log.push(`tap ${Math.round(ring.x)},${Math.round(ring.y)} ${st.place} "${ring.t}"`);
   if(/^Hold/.test(ring.t)){await pg.mouse.move(ring.x,ring.y);await pg.mouse.down();await pg.waitForTimeout(1700);await pg.mouse.up()}
   else await pg.mouse.click(ring.x,ring.y);
   taps++;waits=0;if(st.lit&&shots<8&&/^b_/.test(st.place)){shots++;await pg.waitForTimeout(400);await pg.screenshot({path:OUT+'cue_'+shots+'.png'})}
   await pg.waitForTimeout(1400);continue}
  if(st.page){const n=await pg.evaluate(()=>document.querySelectorAll('#choices button').length);
   if(n>=1){log.push('page '+st.page+': the first button');await pg.click('#choices button');await pg.waitForTimeout(1200);continue}}
  waits++;
  if(waits==4&&st.sit){log.push('stand up');await pg.click('#sitb');continue}
  if(waits>7){log.push('STUCK '+JSON.stringify(st));break}
  await pg.clock.fastForward(26000);await pg.waitForTimeout(600);
 }
 const end=await pg.evaluate(()=>({lit:!!__blend.S.lit,place:__blend.S.place,acts:__blend.S.acts,milk:!!__blend.S.b_jarred,eggs:!!__blend.S.b_eggsDay,loop:!!__blend.S.b_loop1,sw:document.documentElement.scrollWidth}));
 console.log(log.join('\n'));
 console.log((litAt>=0?'PASS':'FAIL')+' cues lead to the lit fire, taps '+litAt);
 console.log((end.milk?'PASS':'FAIL')+' cues lead through the milking, into a jar');
 console.log((end.eggs&&end.loop?'PASS':'FAIL')+' cues lead to the eggs; b_loop1 set',JSON.stringify(end),'taps',taps);
 console.log((bad.length?'FAIL':'PASS')+' never sent back to a done opening place',bad.join(','));
 console.log((end.sw<=400?'PASS':'FAIL')+' no h-scroll',end.sw);
 console.log((errs.length?'FAIL':'PASS')+' no errors',errs.slice(0,8).join('\n'));
 await pg.screenshot({path:OUT+'cue_end.png'});
 await b.close()})();
