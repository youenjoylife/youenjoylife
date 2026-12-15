/* T2: in every place of regions A and B, at 400 x 860 with reduced motion, and on an iPhone 13: each exit name on screen
   is tappable where it sits (elementFromPoint at its centre is the name itself) and big enough for a finger; tapping one
   on the iPhone with a real touch walks you there; no sideways scroll; nothing of A or B's own text uses a long dash.
   run: (cd homestead && python3 -m http.server 8836) then PORT=8836 node t2_reach.js */
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
const PORT=process.env.PORT||8800;const URL=`http://localhost:${PORT}/blend/`;
let fails=0;const ok=(n,c,i)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n+(c?'':' :: '+JSON.stringify(i).slice(0,900)))};
const watch=(pg,errs)=>{pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error')errs.push(m.text())})};
(async()=>{
 /* the source: no em or en dash inside A or B's strings */
 {const bad=[];for(const f of ['a_opening.js','b_barn.js']){const L=fs.readFileSync(path.join(__dirname,'..','regions',f),'utf8').split('\n');
   L.forEach((l,i)=>{const code=l.replace(/\/\*.*?\*\//g,'').replace(/\/\/.*$/,'');if(/[–—]/.test(code))bad.push(f+':'+(i+1))})}
  ok('A and B: no long dashes in their own text',!bad.length,bad)}
 const b=await chromium.launch();
 const chipScan=async(pg,place)=>pg.evaluate(async place=>{const B=__blend;B.go(place);B.finish();await new Promise(r=>setTimeout(r,900));
   const W=document.documentElement.clientWidth,out=[];
   document.querySelectorAll('#xl .xchip:not(.hid)').forEach(el=>{const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return;
    const cs=getComputedStyle(el);if(cs.visibility=='hidden'||+cs.opacity<.2)return;
    const x=r.left+r.width/2,y=r.top+r.height/2;const e=document.elementFromPoint(x,y);
    out.push({x:el.dataset.x,t:el.textContent,hit:!!e&&(e===el||el.contains(e)),by:e?(e.id||e.className&&String(e.className.baseVal!=null?e.className.baseVal:e.className)):'none',
     w:Math.round(r.width),h:(()=>{/* the hit area, not the drawn chip: T1 gives chips an invisible 44 px finger zone */let up=0,dn=0;for(let d=1;d<30;d++){const q=document.elementFromPoint(x,y-d);if(q&&(q===el||el.contains(q)))up=d;else break}for(let d=1;d<30;d++){const q=document.elementFromPoint(x,y+d);if(q&&(q===el||el.contains(q)))dn=d;else break}return Math.max(Math.round(r.height),up+dn+1)})(),pe:cs.pointerEvents,cut:r.left<-1||r.right>W+1})});
   return {place,sw:document.documentElement.scrollWidth>W,chips:out}},place);
 /* 1. 400 x 860, reduced motion */
 {const ctx=await b.newContext({viewport:{width:400,height:860},deviceScaleFactor:1,reducedMotion:'reduce'});const pg=await ctx.newPage();const errs=[];watch(pg,errs);
  await pg.goto(URL);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
  /* a played-in book: the gate open, the first fire done, so every A and B place has its exits */
  await pg.evaluate(()=>{const B=__blend,S=B.S;B.instant=true;if(B.page)B.choose(0);B.finish();Object.assign(S,{a_doorOpen:1,a_cairnFixed:1,a_gateOpen:1,a_lockClear:1,a_firstFire:1,day:2});
   S.been=[...new Set([...(S.been||[]),'a_dark','a_road','a_gate','a_yard','a_fire'])];B.instant=false});
  const places=await pg.evaluate(()=>Object.keys(__blend.PLACES).filter(p=>/^[ab]_/.test(p)&&!__blend.PLACES[p].world&&p!='a_dark'));
  const bad=[],small=[],cut=[];let sw=false,n=0;
  for(const p of places){const r=await chipScan(pg,p);sw=sw||r.sw;for(const c of r.chips){n++;if(!c.hit||c.pe=='none')bad.push(p+' '+c.t+' by '+c.by);if(c.w<44||c.h<44)small.push(p+' '+c.t+' '+c.w+'x'+c.h);if(c.cut)cut.push(p+' '+c.t)}}
  console.log('400 reduced: places',places.length,'exit names',n);
  ok('400 reduced motion: every exit name in A and B is tappable where it sits',!bad.length,bad);
  /* 44 px hit areas are T1's (MYSTERY.md 3.7): enforced once T1's helpers are in; before that, a note */
  if(await pg.evaluate(()=>typeof __blend.ringHit=='function'))ok('400 reduced motion: exit names at least 44 px',!small.length,small);
  else console.log('NOTE (T1 3.7 pending) exit names under 44 px:',small.length,small.slice(0,4).join('; '));
  ok('400 reduced motion: no exit name cut off',!cut.length,cut);
  ok('400 reduced motion: no sideways scroll',!sw);
  ok('400 reduced motion: no console errors',!errs.length,errs.slice(0,5));
  await ctx.close()}
 /* 2. iPhone 13, touch: an exit name walks you there in one tap, in A and in B */
 {const ctx=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1});const pg=await ctx.newPage();const errs=[];watch(pg,errs);
  await pg.goto(URL);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
  await pg.evaluate(()=>{const B=__blend,S=B.S;B.instant=true;if(B.page)B.choose(0);B.finish();Object.assign(S,{a_doorOpen:1,a_cairnFixed:1,a_gateOpen:1,a_lockClear:1,a_firstFire:1,day:2});B.instant=false});
  const tried=[];
  for(const p of ['a_yard','a_gate','b_barn','b_coopyard']){
   const r=await chipScan(pg,p);const c=r.chips.find(c=>c.hit);if(!c){tried.push({p,none:true});continue}
   const pos=await pg.evaluate(x=>{const e=document.querySelector(`#xl .xchip[data-x="${x}"]`);const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}},c.x);
   await pg.touchscreen.tap(pos.x,pos.y);await pg.waitForTimeout(1800);
   const to=await pg.evaluate(()=>{const B=__blend;if(B.putDownOn)B.putUp();return B.S.place});tried.push({p,t:c.t,to,moved:to!=p})}
  ok('iPhone: an exit name walks you there in one touch',tried.every(x=>x.moved),tried);
  await pg.screenshot({path:(process.env.OUT||'/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/blend/mystery/t2/')+'reach_iphone.png'});
  ok('iPhone: no console errors',!errs.length,errs.slice(0,5));
  await ctx.close()}
 await b.close();console.log(fails?'SOME FAILED':'ALL PASS');process.exit(fails?1:0)})();
