/* slice: the first fifteen minutes, played by a new player who follows only what the screen rings, from the first
   page through the dark room, the road, the gate, the yard, the fire, nightfall, sitting still, and the first visitor
   speaking. Checks: every sign of the slice is read and kept (journal margin and ribbon), the guide rings signs (Read
   words) on the way, the crow arrives and talks, no console errors, no horizontal scroll at 400 px. A screenshot of
   every tap goes to OUT.
   run: (cd homestead && python3 -m http.server 8800) then node slice.js   (PORT, OUT and SHOTS=0 to skip pictures) */
const {chromium}=require('playwright');
const fs=require('fs');
const PORT=process.env.PORT||8800;
const OUT=process.env.OUT||'/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/blend/slice/';
const SHOTS=process.env.SHOTS!=='0';
const WANT=['a_draft','a_lichen','a_rust','a_rain','a_wind','a_dusk','a_tracks'];
(async()=>{if(SHOTS)fs.mkdirSync(OUT,{recursive:true});
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.type()+' '+m.text())});
 await pg.clock.install();
 await pg.goto(`http://localhost:${PORT}/blend/`);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
 await pg.waitForTimeout(1200);
 let n=0,waits=0,taps=0,readTaps=0,maxSw=0,talked=0;const log=[];const say=x=>{log.push(x);if(process.env.V)console.log(x)};
 const shot=async name=>{if(!SHOTS)return;n++;await pg.screenshot({path:OUT+String(n).padStart(3,'0')+'_'+name.replace(/[^a-z0-9]+/gi,'_').slice(0,40)+'.png'})};
 const state=()=>pg.evaluate(()=>{const B=__blend,S=B.S;return {place:S.place,page:B.page,lit:!!S.lit,signs:B.signs.slice(),met:!!(S.met||{}).vis_crow,vis:S.vis&&S.vis.id,sw:document.documentElement.scrollWidth,been:S.been.slice()}});
 await shot('begin');
 for(let i=0;i<500;i++){
  const st=await state();maxSw=Math.max(maxSw,st.sw);
  if(st.page&&/^a_crow[0-3]$/.test(st.page))talked=1;
  if(st.met&&talked&&!st.page&&!st.vis){say('the crow has talked and gone');break}
  const ring=await pg.evaluate(()=>{const c=document.getElementById('coach');if(!c||!c.classList.contains('on'))return null;const r=c.querySelector('.cring');if(!r||r.style.display=='none')return null;const b=r.getBoundingClientRect();
   const x=b.left+b.width/2,y=b.top+b.height/2;const el=document.elementFromPoint(x,y);const p=el&&el.closest&&el.closest('.petal');
   return {x,y,t:c.querySelector('.cbub').textContent,read:!!(p&&p.classList.contains('read'))}});
  if(ring){say(`tap ${st.place}${st.page?' ['+st.page+']':''} "${ring.t}"${ring.read?' (read)':''}`);await shot(st.place+'_'+(st.page||ring.t||'tap'));
   if(ring.read)readTaps++;await pg.mouse.click(ring.x,ring.y);taps++;waits=0;await pg.waitForTimeout(1400);continue}
  if(await pg.evaluate(()=>__blend.putDownOn)){say('pen down: tap to pick it up');await pg.mouse.click(200,430);await pg.waitForTimeout(800);continue}
  if(st.page){const c=await pg.evaluate(()=>document.querySelectorAll('#choices button').length);
   if(c==1){say('page '+st.page+': the only button');await shot('page_'+st.page);await pg.click('#choices button');await pg.waitForTimeout(1200);continue}}
  waits++;if(waits>6){say('STUCK '+JSON.stringify(st));break}
  await pg.clock.fastForward(26000);await pg.waitForTimeout(600);
 }
 const end=await state();await shot('end');
 const jr=await pg.evaluate(()=>({margin:document.querySelectorAll('#journal p.sign').length,ribbon:document.querySelectorAll('#signsb .gly').length}));
 console.log(log.join('\n'));
 const ok=(name,c,info)=>console.log((c?'PASS ':'FAIL ')+name+(c?'':' :: '+JSON.stringify(info)));
 ok('slice reaches the lit fire',end.lit||end.been.includes('a_fire'),end);
 ok('the first visitor arrives and talks',end.met&&talked,{met:end.met,talked});
 const miss=WANT.filter(g=>!end.signs.includes(g));
 ok('every sign of the slice read: '+WANT.join(' '),!miss.length,{miss,signs:end.signs});
 ok('signs kept in the ribbon',jr.ribbon>=WANT.length,jr);
 ok('the guide rings Read words',readTaps>=5,{readTaps});
 ok('no h-scroll at 400',maxSw<=400,maxSw);
 ok('no console errors',!errs.length,errs.slice(0,8));
 console.log('taps',taps,'read taps',readTaps);
 await b.close()})();
