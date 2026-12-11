/* t1: a new player who follows only what the screen shows, past the first fire: reaches the barn, with no long
   stretch where nothing is ringed (a spell is 26 s of fast forwarded quiet). Same rules as cues.js.
   run: (cd homestead && python3 -m http.server 8800) then node t1_cues.js */
const {chromium}=require('playwright');
const OUT=process.env.OUT||'/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/blend/';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.type()+' '+m.text())});
 await pg.clock.install();
 await pg.goto('http://localhost:8800/blend/');await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
 await pg.waitForTimeout(1200);
 let shots=0,waits=0,taps=0,lit0=0,nulls=0,maxNull=0;const log=[];const _p=log.push.bind(log);log.push=x=>{if(process.env.V)console.log(x);return _p(x)};
 const MAX=+(process.env.SHOTS||6);
 const shot=async name=>{if(shots<MAX){shots++;await pg.screenshot({path:OUT+'fix_'+shots+'_'+name+'.png'})}};
 await shot('begin');
 for(let i=0;i<700;i++){
  const st=await pg.evaluate(()=>({lit:!!__blend.S.lit,place:__blend.S.place,page:__blend.page}));
  if(st.lit&&!lit0){lit0=1;log.push('LIT at '+st.place+' taps '+taps)}if(lit0&&st.place=='b_barn'){log.push('BARN after taps '+taps);break}
  /* a printed choice: a ringed one, or the only path forward the page offers */
  const ring=await pg.evaluate(()=>{const c=document.getElementById('coach');if(!c||!c.classList.contains('on'))return null;const r=c.querySelector('.cring');if(r.style.display=='none')return null;const b=r.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2,t:c.querySelector('.cbub').textContent}});
  if(ring){if(shots<MAX&&ring.t)await shot(String(taps));log.push(`tap ${Math.round(ring.x)},${Math.round(ring.y)} ${st.place} "${ring.t}"`);await pg.mouse.click(ring.x,ring.y);taps++;waits=0;await pg.waitForTimeout(1400);continue}
  /* the pen laid down: the overlay says to tap it to pick the pen up */
  if(await pg.evaluate(()=>__blend.putDownOn)){log.push('pen down: tap to pick it up');await pg.mouse.click(200,430);await pg.waitForTimeout(800);continue}
  if(st.page){const n=await pg.evaluate(()=>document.querySelectorAll('#choices button').length);
   if(n==1){log.push('page '+st.page+': the only button');await pg.click('#choices button');await pg.waitForTimeout(1200);continue}}
  /* nothing ringed: wait, as a player would */
  waits++;nulls=waits;maxNull=Math.max(maxNull,waits);if(waits>6){log.push('STUCK '+JSON.stringify(st)+' cue '+JSON.stringify(await pg.evaluate(()=>BL.cue())));break}
  await pg.clock.fastForward(26000);await pg.waitForTimeout(600);
 }
 const end=await pg.evaluate(()=>({barn:__blend.S.been.includes('b_barn'),been:__blend.S.been.join(' '),lit:!!__blend.S.lit,place:__blend.S.place,acts:__blend.S.acts,sw:document.documentElement.scrollWidth}));
 console.log(log.join('\n'));console.log('max null stretch (26 s spells)',maxNull);
 console.log((end.barn?'PASS':'FAIL')+' cues lead past the fire to the barn',JSON.stringify(end),'taps',taps);
 console.log((end.sw<=400?'PASS':'FAIL')+' no h-scroll',end.sw);
 console.log((errs.length?'FAIL':'PASS')+' no errors',errs.slice(0,8).join('\n'));
 await pg.screenshot({path:OUT+'fix_end.png'});
 await b.close()})();
