/* T3: a new player who follows only what is ringed, from the pond (fire lit, barn done) through the first loop at the
   pond and ditch (s.c_loop1) and on into the garden's first loop (s.d_loop1). Taps only the ring; when nothing is ringed
   it waits one idle spell (the clock is fast-forwarded). Fails on a null-cue stretch longer than 2 idle spells.
   run: (cd homestead && python3 -m http.server 8800) then node t3_loop.js   (PORT=8820 to use another port) */
const {chromium}=require('playwright');
const PORT=process.env.PORT||8800;
const OUT=process.env.OUT||'/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/blend/polish/t3/';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.type()+' '+m.text())});
 await pg.clock.install();
 await pg.goto(`http://localhost:${PORT}/blend/`);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
 await pg.evaluate(()=>{const B=__blend;B.instant=true;B.reset();if(B.page)B.choose(0);B.finish();
  Object.assign(B.S,{lit:1,a_gateOpen:1,a_silt:1,b_loop1:1,taught:{tap:1,petal:1,take:1,use:1,walk:1,hold:1,sit:1,rise:1,turn:1}});
  BL.give('a_bucket');B.go('c_pond');B.finish();B.instant=false});
 await pg.waitForTimeout(1500);
 let waits=0,taps=0,maxWaits=0,shots=0;const log=[];
 for(let i=0;i<220;i++){
  const st=await pg.evaluate(()=>({c:!!__blend.S.c_loop1,d:!!__blend.S.d_loop1,place:__blend.S.place,page:__blend.page}));
  if(st.c&&st.d){log.push('BOTH LOOPS DONE at '+st.place);break}
  /* the pen-down overlay (T1-5 retires it on a first visit): a player taps it away */
  if(await pg.evaluate(()=>!!__blend.putDownOn)){log.push('pen down: tap to pick it up');await pg.evaluate(()=>__blend.putUp());await pg.waitForTimeout(1200);continue}
  const ring=await pg.evaluate(()=>{const c=document.getElementById('coach');if(!c||!c.classList.contains('on'))return null;const r=c.querySelector('.cring');if(r.style.display=='none')return null;const b=r.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,t:c.querySelector('.cbub').textContent}});
  if(ring){if(shots<14&&ring.t){shots++;await pg.screenshot({path:OUT+'loop_'+String(shots).padStart(2,'0')+'.png'})}
   const x=Math.max(4,Math.min(396,ring.x)),y=Math.max(4,Math.min(856,ring.y));
   log.push(`tap ${Math.round(x)},${Math.round(y)} ${st.place} "${ring.t}"`);await pg.mouse.click(x,y);taps++;waits=0;await pg.waitForTimeout(1500);continue}
  if(st.page){const n=await pg.evaluate(()=>document.querySelectorAll('#choices button').length);
   if(n>=1){log.push('page '+st.page+': first button');await pg.click('#choices button');await pg.waitForTimeout(1200);continue}}
  /* a teaching bubble with no ring (drag the picture sideways) is a cue, not silence: a player would drag; the picture turns itself soon after */
  const teach=await pg.evaluate(()=>{const c=document.getElementById('coach');return !!c&&c.classList.contains('on')&&c.classList.contains('teach')&&!!c.querySelector('.cbub').textContent});
  if(teach){log.push('teach bubble: '+(await pg.evaluate(()=>document.querySelector('#coach .cbub').textContent)));waits=0;await pg.clock.fastForward(26000);await pg.waitForTimeout(600);continue}
  waits++;maxWaits=Math.max(maxWaits,waits);
  if(waits>4){log.push('STUCK '+JSON.stringify(st)+' cue '+JSON.stringify(await pg.evaluate(()=>{try{return BL.cue&&BL.cue()}catch(e){return String(e)}})));break}
  await pg.clock.fastForward(26000);await pg.waitForTimeout(600);
 }
 const end=await pg.evaluate(()=>({c:!!__blend.S.c_loop1,d:!!__blend.S.d_loop1,place:__blend.S.place,water:!!__blend.S.water,collared:!!__blend.S.d_collared,curing:!!__blend.S.d_curing,sw:document.documentElement.scrollWidth}));
 console.log(log.join('\n'));
 console.log((end.c?'PASS':'FAIL')+' c_loop1 (pond and ditch)',JSON.stringify(end),'taps',taps);
 console.log((end.d?'PASS':'FAIL')+' d_loop1 (garden)');
 console.log((maxWaits<=2?'PASS':'FAIL')+' no null-cue stretch over 2 idle spells (max '+maxWaits+')');
 console.log((end.sw<=400?'PASS':'FAIL')+' no h-scroll',end.sw);
 console.log((errs.length?'FAIL':'PASS')+' no errors',errs.slice(0,8).join('\n'));
 await pg.screenshot({path:OUT+'loop_end.png'});
 await b.close()})();
