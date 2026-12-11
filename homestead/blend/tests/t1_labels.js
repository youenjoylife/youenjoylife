/* Every printed label on the picture stays on the screen and apart: the exit chips (.xchip) and, with the eye on, the
   eye's tags (.rtag, .redge). Visits every place in a few states, at the place's own view and panned to both ends.
   run: (cd homestead && python3 -m http.server 8800) then node t1_labels.js   (OUT=dir for a few screenshots) */
const {chromium}=require('playwright');
const OUT=process.env.OUT||'';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 await pg.goto('http://localhost:8800/blend/');await pg.evaluate(()=>__blend.ready);
 const states=[{chap:'ch1',ticks:3},{chap:'arc_ch3',season:'summer',ticks:8}];
 let bad=[],n=0,places=0;
 for(const st of states){
  const list=await pg.evaluate(st=>{const B=__blend;B.instant=true;B.reset();if(B.page)B.choose(0);B.finish();Object.assign(B.S,{lit:1,a_gateOpen:1,c_backOpen:1,b_hide:1,c_littleOpen:1},st);
   return Object.keys(B.PLACES).filter(p=>!B.PLACES[p].world&&!/^bl_/.test(p))},st);
  for(const p of list){
   const ok=await pg.evaluate(p=>{const B=__blend;try{B.go(p);B.finish();let k=0;while(B.page&&k++<6){B.choose(0);B.finish()}}catch(e){return false}return B.S.place==p},p);
   if(!ok)continue;places++;
   for(const pos of ['view','min','max']){
    for(const eye of [false,true]){
     const r=await pg.evaluate(async([pos,eye])=>{const B=__blend;
      if(pos=='min')B.centerOn(0);if(pos=='max')B.centerOn(1600);
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      if(eye){BL.reveal();await new Promise(r=>setTimeout(r,60))}
      const W=document.documentElement.clientWidth;const els=[...document.querySelectorAll('#xl .xchip:not(.hid),#scene .rtag,#scene .redge')];
      const R=els.map(e=>{const b=e.getBoundingClientRect();return{t:e.textContent,x:b.left,y:b.top,r:b.right,b:b.bottom,eye:e.classList.contains('rtag')||e.classList.contains('redge')}}).filter(q=>q.r>q.x);
      const out=R.filter(q=>q.x<0||q.r>W).map(q=>'OUT '+q.t+' '+Math.round(q.x)+'..'+Math.round(q.r));
      const ov=[];for(let i=0;i<R.length;i++)for(let j=i+1;j<R.length;j++){const a=R[i],c=R[j];
        if(a.x<c.r-2&&c.x<a.r-2&&a.y<c.b-2&&c.y<a.b-2)ov.push('OVERLAP '+a.t+' / '+c.t)}
      const sw=document.documentElement.scrollWidth;
      document.getElementById('scene').classList.remove('reveal');document.querySelectorAll('#scene .rtag,#scene .redge').forEach(x=>x.remove());
      return{n:R.length,bad:out.concat(ov,sw>W?['HSCROLL '+sw]:[])}},[pos,eye]);
     n+=r.n;r.bad.forEach(x=>bad.push(p+' '+pos+(eye?' eye ':' ')+x))}}
   if(OUT&&/^(a_yard|b_barn|c_pond|d_garden)$/.test(p)){await pg.evaluate(()=>{__blend.centerOn(800);BL.reveal()});await pg.waitForTimeout(100);await pg.screenshot({path:OUT+'labels_'+p+'.png'})}
  }}
 bad=[...new Set(bad)];
 console.log('places',places,'labels checked',n);console.log(bad.slice(0,40).join('\n'));
 console.log((bad.length?'FAIL':'PASS')+' every label on screen and apart',bad.length);
 console.log((errs.length?'FAIL':'PASS')+' no errors',errs.slice(0,5).join('\n'));
 await b.close()})();
