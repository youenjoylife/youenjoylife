/* t1_reach: everything the guide rings can be reached by a finger, and everything that looks tappable is.
   Plays the first fifteen minutes (the first page to the crow) by tapping only the middle of the ring, at 400x860 with
   the mouse and as an iPhone 13 with touch taps. On every ringed step: __blend.ringHit() is true (the finger at the
   ring's middle lands on the ringed thing or button). Throughout: no visible .xchip, .rtag, .ptitle or button has
   pointer-events:none; every one has a 44 px reach (its box, or its box widened by its ::before/::after); no
   horizontal scroll at 400; no console errors. Also a reduced-motion pass: the intention line is not animated.
   run: (cd homestead && python3 -m http.server 8800) then node t1_reach.js   (PORT, OUT for screenshots, ONLY=desk|phone) */
const {chromium,devices}=require('playwright');
const fs=require('fs');
const PORT=process.env.PORT||8800;
const OUT=process.env.OUT||'';
const ONLY=process.env.ONLY||'';
const res=[];const ok=(name,c,info)=>{res.push(c);console.log((c?'PASS ':'FAIL ')+name+(c?'':' :: '+JSON.stringify(info).slice(0,600)))};
const AUDIT=()=>{const bad=[];const vis=e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;const cs=getComputedStyle(e);if(cs.visibility=='hidden'||cs.display=='none')return false;
   let o=1;for(let x=e;x&&x.nodeType==1;x=x.parentElement){const c=getComputedStyle(x);o*=+c.opacity;if(c.display=='none')return false}return o>.3&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight};
  const els=[...document.querySelectorAll('#xl .xchip, #scene .rtag, #petals .ptitle, #petals .petal, #dock button, #sheet button, #need, .tools button, #choices button, #journal .dgo, #hpetals .petal')].filter(vis);
  for(const e of els){if(e.classList.contains('hid')||e.classList.contains('under'))continue;const cs=getComputedStyle(e);const nm=(e.id?'#'+e.id:'')+'.'+String(e.className).split(' ')[0]+' "'+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,24)+'"';
   if(cs.pointerEvents=='none'&&!e.closest('.wait')&&!e.closest('.paging'))bad.push('NOPTR '+nm);
   const r=e.getBoundingClientRect();let h=r.height,w=r.width;
   for(const ps of ['::before','::after']){const p=getComputedStyle(e,ps);if(p.content&&p.content!='none'&&p.position=='absolute'){h=Math.max(h,parseFloat(p.height)||0,parseFloat(p.minHeight)||0);const pw=parseFloat(p.width);if(pw)w=Math.max(w,pw)}}
   if(h<43.5)bad.push('SMALL h'+Math.round(h)+' '+nm);if(w<36)bad.push('NARROW w'+Math.round(w)+' '+nm)}
  return bad};
async function run(name,ctxOpt,touch,rm){
 const b=await chromium.launch();const ctx=await b.newContext(ctxOpt);const pg=await ctx.newPage();
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.type()+' '+m.text())});
 if(rm)await pg.emulateMedia({reducedMotion:'reduce'});
 await pg.clock.install();
 await pg.goto(`http://localhost:${PORT}/blend/`);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
 await pg.waitForTimeout(1200);
 const tap=async(x,y)=>{if(touch)await pg.touchscreen.tap(x,y);else await pg.mouse.click(x,y)};
 let waits=0,taps=0,maxSw=0,talked=0,shots=0,litSeen=0;const miss=[],bad=new Set();const log=[];
 for(let i=0;i<520;i++){
  const st=await pg.evaluate(()=>{const B=__blend,S=B.S;return {place:S.place,page:B.page,lit:!!S.lit,met:!!(S.met||{}).vis_crow,vis:S.vis&&S.vis.id,sw:document.documentElement.scrollWidth}});
  maxSw=Math.max(maxSw,st.sw);if(st.lit)litSeen=1;if(st.page&&/^a_crow[0-3]$/.test(st.page))talked=1;
  if(st.met&&talked&&!st.page&&!st.vis)break;
  (await pg.evaluate(AUDIT)).forEach(x=>bad.add(st.place+' '+x));
  const ring=await pg.evaluate(()=>{const r=__blend.ringAt();if(!r)return null;return {...r,hit:__blend.ringHit()}});
  if(ring&&ring.w){if(!ring.hit)miss.push(`${st.place} ${ring.key} "${ring.text}" over ${ring.who}`);
   log.push(`${st.place} ${ring.key} "${ring.text}" hit=${ring.hit}`);
   if(OUT&&shots<40&&(ring.text||i%5==0)){shots++;await pg.screenshot({path:`${OUT}reach_${name}_${String(shots).padStart(2,'0')}.png`})}
   await tap(ring.x,ring.y);taps++;waits=0;await pg.waitForTimeout(1300);continue}
  if(await pg.evaluate(()=>__blend.putDownOn)){await tap(200,430);await pg.waitForTimeout(700);continue}
  if(st.page){const c=await pg.evaluate(()=>document.querySelectorAll('#choices button').length);
   if(c==1){const bb=await pg.evaluate(()=>{const q=document.querySelector('#choices button').getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]});await tap(bb[0],bb[1]);await pg.waitForTimeout(1100);continue}}
  waits++;if(waits>6){log.push('STUCK '+JSON.stringify(st));break}
  await pg.clock.fastForward(26000);await pg.waitForTimeout(600);
 }
 const end=await pg.evaluate(()=>({lit:!!__blend.S.lit,met:!!(__blend.S.met||{}).vis_crow,need:(()=>{const n=document.getElementById('need');if(!n)return null;const a=n.getAnimations({subtree:true});return {anim:a.length,shown:!!n.offsetHeight}})()}));
 if(process.env.V)console.log(log.join('\n'));
 ok(`${name}: reaches the crow (${taps} taps)`,litSeen&&end.met&&talked,{end,talked,last:log.slice(-4)});
 ok(`${name}: every ring lands on what it rings`,!miss.length,miss.slice(0,10));
 ok(`${name}: every tappable-looking label is tappable, 44 px`,!bad.size,[...bad].slice(0,12));
 if(!touch)ok(`${name}: no h-scroll at 400`,maxSw<=400,maxSw);
 if(rm)ok(`${name}: reduced motion, no animation on the intention line`,!end.need||end.need.anim==0,end.need);
 ok(`${name}: no console errors`,!errs.length,errs.slice(0,6));
 await b.close()}
(async()=>{if(OUT)fs.mkdirSync(OUT,{recursive:true});
 if(ONLY!='phone')await run('desk',{viewport:{width:400,height:860},deviceScaleFactor:1},false,false);
 if(ONLY!='desk')await run('phone',{...devices['iPhone 13'],deviceScaleFactor:1},true,false);
 if(!ONLY)await run('rm',{viewport:{width:400,height:860},deviceScaleFactor:1},false,true);
 console.log(res.every(Boolean)?'ALL PASS':'SOME FAIL')})();
