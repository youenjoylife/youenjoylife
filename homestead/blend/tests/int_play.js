/* Integration: (1) a guide-following player from a fresh book to "Begin again", acting only on what the guide points at
   (night when it has nothing); (2) six random explorers at 400x860. Checks: no console errors, no horizontal scroll,
   exit chips on screen, the guide has a next step in every region, and no soft-lock (from every place reached, a way home).
   run: (cd homestead && python3 -m http.server 8800) then node int_play.js */
const {chromium}=require('playwright');const PORT=process.env.PORT||8800;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));pg.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${PORT}/blend/`);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
 let fails=0;const ok=(n,c,i)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n+(c?'':' :: '+JSON.stringify(i).slice(0,600)))};
 /* shared in-page helpers */
 await pg.evaluate(()=>{const B=__blend;
  window.CHK=()=>{const W=document.documentElement.clientWidth;const o={sw:document.documentElement.scrollWidth>W,cut:[]};
   document.querySelectorAll('#xl .xchip:not(.hid)').forEach(e=>{const r=e.getBoundingClientRect();if(r.right>r.left&&(r.left<-1||r.right>W+1))o.cut.push(B.S.place+':'+e.textContent)});return o};
  window.ACT=st=>{const S=B.S;
   if(st.down){B.setDown(st.down,800,700);return 'down '+st.down}
   if(st.mw||st.rise){B.rise();return 'rise'}
   if(st.vis){const b=[...document.querySelectorAll('#journal .dgo')].pop();if(b){b.click();return 'vis'}return null}
   if(st.sit){if(st.sleep){B.night();return 'night'}B.sitDown();B.wait(40);B.sitStop&&B.sitStop();return 'sit'}
   if(st.item&&st.turn&&BL.has(st.item)){const h=B.hands();const sl=['L','R'].find(k=>h[k]==st.item)||('P'+h.pack.indexOf(st.item));const el=document.querySelector(`#dock [data-slot="${sl}"]`);if(el){const pt=t=>el.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:1,clientY:1,pointerId:1}));for(let k=0;k<2;k++){pt('pointerdown');pt('pointerup')}return 'turn '+st.item}return null}
   if(st.item&&BL.has(st.item)&&st.t){B.drag(st.item,st.t);return 'use '+st.item+'>'+st.t}
   if(st.item&&st.with&&BL.has(st.item)&&BL.has(st.with)){B.combine(st.item,st.with);return 'combine '+st.item+'+'+st.with}
   if(st.hold&&st.t){B.hold(st.t);return 'hold '+st.t}
   if(st.t&&st.v){B.tap(st.t);B.verb(st.t,st.v);return st.t+':'+st.v}
   if(st.t){B.tap(st.t);const P=B.petals(st.t);if(P.length){B.verb(st.t,P[0]);return st.t+':'+P[0]}return 'tap '+st.t}
   return null}});

 /* 1. guided play-through to Begin again */
 const g=await pg.evaluate(async()=>{const B=__blend;B.instant=true;B.reset();B.finish();
  const reg=p=>(p||'').split('_')[0];const per={},nul={},log=[];let last='',rep=0,idle=0,nights=0,steps=0,begin=false,cut=new Set(),sw=false;
  for(;steps<6000;steps++){
   if(B.S.arc_round>=1){begin=true;break}
   if(B.rhythm){let k=0;while(B.rhythm&&k++<60)B.beat({});if(B.rhythm)B.rhythmStop('done');B.finish();log.push('rhythm '+k);continue}
   if(B.page){const id=B.page;const st=BL.step();const bt=[...document.querySelectorAll('#choices button')];
    const bi=bt.findIndex(x=>/Begin again/.test(x.textContent));const i=bi>=0?bi:(st&&st.choice!=null?st.choice:0);
    if(bi>=0)log.push('BEGIN AGAIN on '+id);B.choose(i);B.finish();if(bi>=0){await new Promise(r=>setTimeout(r,200))}continue}
   const st=BL.step();const r=reg(B.S.place);per[r]=(per[r]||0)+1;
   let a=null;if(st&&!st.err){const k=JSON.stringify(st);if(k==last)rep++;else rep=0;last=k;if(rep==4&&!window.DBG&&/^c_/.test(B.S.place)){B.tap(st.t);window.DBG={st,hands:B.hands(),petals:st.t?B.petals(st.t):null,line:B.lastLine(),place:B.S.place,items:Object.keys(B.S.items).filter(i=>B.S.items[i].at&&!Array.isArray(B.S.items[i].at))};if(st.t&&st.v){B.verb(st.t,st.v);B.finish();DBG.after=B.lastLine();DBG.hands2=B.hands()}}if(rep>=1&&rep<4)await new Promise(r=>setTimeout(r,1600));if(rep<4){if(st.item&&st.t=='a_fire.ring'&&!B.S.lit)await new Promise(r=>setTimeout(r,3300));a=ACT(st)}}
   if(!st||st.err){nul[r]=(nul[r]||0)+1;if(st&&st.err)log.push('ERR '+st.err)}
   if(!a){if(idle<3){B.wait(30);idle++;a='wait'}else{B.night();nights++;idle=0;a='night'}}else idle=0;
   B.finish();if(steps%25==0){const c=CHK();c.cut.forEach(x=>cut.add(x));sw=sw||c.sw}
   if(log.length<8000)log.push(B.S.place+' '+a+(a=='wait'&&st?' '+JSON.stringify(st).slice(0,160)+' | '+B.lastLine().slice(0,80):''))}
  return{begin,steps,nights,chap:B.S.chap,round:B.S.arc_round,place:B.S.place,per,nul,cut:[...cut],sw,tail:log.slice(-12),top:Object.entries(log.reduce((m,x)=>{const k=x.slice(0,90);m[k]=(m[k]||0)+1;return m},{})).sort((a,b)=>b[1]-a[1]).slice(0,25),loops:['a','b','c','d'].map(r=>r+':'+!!B.S[r+'_loop1']).join(' ')}});
 console.log('guided',JSON.stringify(g));
 ok('guided play reaches Begin again',g.begin,g.tail);
 const nr=Object.entries(g.per).filter(([r,n])=>n>5&&(g.nul[r]||0)/n>.5);
 ok('guide has a step in every region (null share <50%)',!nr.length,{per:g.per,nul:g.nul});
 ok('guided: exit chips on screen',!g.cut.length,g.cut);ok('guided: no h-scroll',!g.sw);

 /* 2. six random explorers */
 for(let seed=1;seed<=6;seed++){
  const r=await pg.evaluate(async seed=>{const B=__blend;B.instant=true;B.reset();B.finish();
   let x=seed*7919+13;const rnd=n=>{x=(x*9301+49297)%233280;return Math.floor(x/233280*n)};
   const been=new Set(),cut=new Set(),guideNull={},per={};let sw=false,stuck=[];
   for(let i=0;i<700;i++){
    try{
    if(B.rhythm){let k=0;while(B.rhythm&&k++<60)B.beat({good:rnd(3)>0});if(B.rhythm)B.rhythmStop('idle');continue}
    if(B.page){const n=document.querySelectorAll('#choices button').length;const bi=[...document.querySelectorAll('#choices button')].findIndex(b=>/Begin again/.test(b.textContent));let k=rnd(Math.max(1,n));if(k==bi&&n>1)k=(k+1)%n;B.choose(k);B.finish();continue}
    const p=B.S.place;been.add(p);const rg=p.split('_')[0];per[rg]=(per[rg]||0)+1;if(!BL.step())guideNull[rg]=(guideNull[rg]||0)+1;
    if(B.PLACES[p].world&&rnd(3)==0){B.rise();B.finish();continue}
    const T=B.things(p);const hand=['L','R'].map(k=>B.hands()[k]).concat(B.hands().pack).filter(Boolean);const d=rnd(20);
    if(d==0){B.night();B.finish();continue}
    if(d==1){B.sitDown();B.wait(20);B.sitStop&&B.sitStop();B.finish();continue}
    if(hand.length&&d<6&&T.length){B.drag(hand[rnd(hand.length)],T[rnd(T.length)]);B.finish();continue}
    if(d==6&&T.length){const t=T.find(id=>B.THINGS[id].world);if(t){B.hold(t);B.finish();continue}}
    if(!T.length){B.night();B.finish();continue}
    const t=T[rnd(T.length)];B.tap(t);const P=B.petals(t);if(P.length){B.verb(t,P[rnd(P.length)])}B.finish();
    if(i%20==0){const c=CHK();c.cut.forEach(q=>cut.add(q));sw=sw||c.sw}
    }catch(e){stuck.push(String(e).slice(0,120))}}
   /* soft-lock: from every place reached there is a way back to the yard (or we are in a world that rises) */
   const S=B.S;const home=[];for(const p of been){if(B.PLACES[p].world||p=='a_yard'||p=='a_dark'||/^bl_/.test(p))continue; /* a_dark: the first page, no way back into it */try{B.go(p);B.finish();if(B.page){B.choose(0);B.finish()}if(S.place==p&&!BL.pathTo('a_yard')&&!BL.pathTo('a_fire'))home.push(p)}catch(e){}}
   return{seed,been:been.size,chap:S.chap,cut:[...cut],sw,noWay:home,thrown:stuck.slice(0,3),guideNull,per}},seed);
  console.log('random',JSON.stringify(r));
  ok(`random ${seed}: no soft-lock`,!r.noWay.length&&!r.thrown.length,r);
  ok(`random ${seed}: chips on screen, no h-scroll`,!r.cut.length&&!r.sw,r.cut);
 }
 ok('no console errors',!errs.length,errs.slice(0,8));
 console.log(fails?'SOME FAILED':'ALL PASS');await b.close()})();
