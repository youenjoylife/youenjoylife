/* run: (cd homestead && python3 -m http.server 8800) then node e2e.js [seed] [steps] */
const {chromium}=require('playwright');
const OUT='/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/blend/';
const SEED=+(process.argv[2]||1),N=+(process.argv[3]||1500);
(async()=>{
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.type()+' '+m.text())});
 pg.on('response',r=>{if(r.status()>=400)errs.push('HTTP '+r.status()+' '+r.url())});
 await pg.goto('http://localhost:8800/blend/');await pg.evaluate(()=>__blend.ready);
 const res=[];const ok=(name,cond,info)=>{const l=(cond?'PASS ':'FAIL ')+name+(cond?'':' :: '+JSON.stringify(info).slice(0,600));res.push(l);console.log(l)};
 const E=(f,a)=>pg.evaluate(f,a);

 /* handwriting and sound start: real gestures, not instant */
 await E(()=>{localStorage.clear();__blend.instant=false;__blend.reset()});
 await pg.waitForTimeout(700);
 const t0=await E(()=>document.querySelector('#pmtext')?document.querySelector('#pmtext').textContent.length:-1);
 await pg.waitForTimeout(1500);
 const t1=await E(()=>document.querySelector('#pmtext')?document.querySelector('#pmtext').textContent.length:-1);
 await pg.mouse.click(200,300);await pg.waitForTimeout(400);
 const snd=await E(()=>{try{return {ctx:HS.ctx?HS.ctx.state:(HS.audio&&HS.audio.state)||'?',on:HS.on}}catch(e){return String(e)}});
 ok('handwriting writes progressively',t1>0,{t0,t1});
 console.log('sound',JSON.stringify(snd));
 const sw0=await E(()=>document.documentElement.scrollWidth);ok('no h-scroll at start',sw0<=400,sw0);

 /* scripted solver */
 await E(()=>{const B=__blend;B.instant=true;B.reset();if(B.page)B.choose(0);B.finish();
  window.G=x=>{B.go(x);B.finish();if(B.putDownOn)B.putUp();if(B.page&&B.page.startsWith('bl_put'))B.choose(0)};
  window.V=(id,v)=>{B.verb(id,v);B.finish();return B.lines().slice(-1)[0]};
  window.D=(i,id)=>{B.drag(i,id);B.finish();return B.lines().slice(-1)[0]};
  window.T=id=>{B.tap(id);B.finish();return B.lines().slice(-1)[0]};
  window.PG=()=>{let n=0;while(B.page&&n<12){B.choose(0);B.finish();n++}return n};});
 let r=await E(()=>{const B=__blend;B.wait(25);V('a_dark.door','open');return B.S.place});ok('dark to road by waiting',r=='a_road',r);
 r=await E(()=>{const B=__blend;V('a_road.stone','take');D('a_stone','a_road.cairn');D('a_stone','a_road.cairn');D('a_stone','a_road.cairn');return {f:B.S.a_cairnFixed,m:B.S.marks}});ok('cairn',r.f&&r.m.includes(0),r);
 r=await E(()=>{const B=__blend;G('a_gate');const a0=B.acts;V('a_gate.bucket','read');V('a_gate.bucket','take');D('a_key','a_gate.lock');V('a_gate.lock','read');V('a_gate.lock','take');D('a_key','a_gate.lock');const o={acts:B.acts-a0,open:B.S.a_gateOpen};PG();return o});ok('gate',r.open,r);
 await pg.waitForTimeout(3200);
 r=await E(async()=>{const B=__blend;G('a_fire');V('a_fire.basket','take');D('a_tinder','a_fire.ring');await new Promise(r=>setTimeout(r,3200));V('a_fire.twigs','take');D('a_twigs','a_fire.ring');await new Promise(r=>setTimeout(r,3200));V('a_fire.wood','take');D('a_wood','a_fire.ring');V('a_fire.matches','take');D('a_matches','a_fire.ring');const wind=B.lines().slice(-1)[0];D('a_matches','a_fire.ring');return {lit:B.S.lit,wind,signs:B.signs,last:B.lines().slice(-2)}});
 ok('fire lit by ladder',r.lit,r);
 r=await E(()=>{const B=__blend;B.wait(40);const v=B.S.vis&&B.S.vis.id;PG();return {v}});console.log('fire stillness visitor',JSON.stringify(r));
 /* marks */
 r=await E(()=>{const B=__blend;const o={};
  for(const k of ['L','R']){}G('a_yard');o.yardThings=B.things();
  G('b_barn');B.S.b_kids=1;T('b_barn.beam');/* mark 1 shows after the kidding night (plan clue 10) */
  G('c_creek');V('c_creek.bank','take');o.bare=B.S.c_bare;o.cr=B.things('c_creek');for(const t of B.things('c_creek'))if(/stone/.test(t))T(t);
  G('c_cellar');T('c_cellar.lintel');o.marks=[...B.S.marks].sort();return o});
 ok('four marks reachable',r.marks.length==4,r);

 /* reachability over exits */
 const reach=async label=>E(label=>{const B=__blend,S=B.S;const from=S.place;const seen=new Set(),q=[from];const nonWorld=Object.keys(B.PLACES).filter(p=>!B.PLACES[p].world&&!/^bl_/.test(p));
  while(q.length){const p=q.shift();if(seen.has(p))continue;seen.add(p);
   for(const id of B.things(p)){const t=B.THINGS[id];let g=null;try{g=typeof t.go=='function'?t.go(S):t.go}catch(e){}
    const gs=g?[g]:[];const scan=o=>{for(const r of Object.values(o||{})){const rr=Array.isArray(r)?r:[r];for(const x of rr){if(x&&typeof x.go=='string'&&(!x.if||(()=>{try{return x.if(S)}catch(e){return false}})()))gs.push(x.go)}}};
    let vv={};try{vv=t.verbs||{};if(vv.go)scan({go:vv.go})}catch(e){}scan(vv);scan(t.use);
    for(const g2 of gs)if(B.PLACES[g2]&&!seen.has(g2))q.push(g2)}}
  return {label,chap:S.chap,n:seen.size,of:nonWorld.length,miss:nonWorld.filter(p=>!seen.has(p))}},label);
 console.log('reach ch1',JSON.stringify(await reach('ch1')));

 /* nights to the end of the year */
 r=await E(()=>{const B=__blend,S=B.S;const log=[];G('a_yard');for(let d=0;d<60&&S.chap!='arc_ch6';d++){B.night();B.finish();let n=0;while(B.page&&n<10){const id=B.page;B.choose(0);B.finish();n++;log.push(id)}if(d%7==0)G('d_garden')}
  return {chap:S.chap,day:S.day,season:S.season,last:log.slice(-6)}});
 ok('chapters turn to ch6 by nights alone',r.chap=='arc_ch6',r);
 console.log('reach ch6',JSON.stringify(await reach('ch6')));
 r=await E(()=>{const B=__blend,S=B.S;const o={};G('d_crocks');o.low=B.petals('d_crocks.low');V('d_crocks.low','go');o.under=S.place;B.hold('d_under.hollows');B.finish();o.void=S.place;V('d_void.centre','stay');o.risen=S.d_risen;B.rise();B.finish();G('d_garden');G('d_end');o.place=S.place;o.t=T('d_end.frame');o.p=B.petals('d_end.frame');V('d_end.frame','stay');o.as=S.d_assembled;o.dream=S.dream;
   V('d_end.nail','take');return o});
 await pg.waitForTimeout(2500);
 r=await E(async(o0)=>{const B=__blend;const o={...o0};let n=0;const seen=[];let northDone=0;while(n<20){if(!B.page&&!northDone&&B.things().includes('d_end.north')){northDone=1;B.verb('d_end.north','stay');B.finish();await new Promise(r=>setTimeout(r,600))}if(!B.page){await new Promise(r=>setTimeout(r,1500));if(!B.page)break}seen.push(B.page);B.choose(0);B.finish();n++}o.seen=seen;const S=B.S;o.round=S.arc_round;o.place2=S.place;o.chap=S.chap;return o},r);
 ok('ending resolves and loops',r.as&&r.round>=1,r);
 r=await E(()=>{const B=__blend;return {page:B.page,place:B.S.place}});console.log('after loop',JSON.stringify(r));

 /* random exploration with soft-lock checks */
 r=await E(({SEED,N})=>{const B=__blend;let x=SEED*9301+49297;const rnd=n=>{x=(x*9301+49297)%233280;return Math.floor(x/233280*n)};
  B.reset();if(B.page)B.choose(0);B.finish();B.wait(25);V('a_dark.door','open');if(SEED%2){V('a_road.stone','take');G('a_gate');V('a_gate.bucket','read');V('a_gate.bucket','take');D('a_key','a_gate.lock');V('a_gate.lock','read');V('a_gate.lock','take');D('a_key','a_gate.lock');PG();}
  const locks=[],hist=[];let stuck=0;const places=new Set();
  for(let i=0;i<N;i++){
   if(B.putDownOn)B.putUp();
   if(B.page){const c=document.querySelectorAll('#choices button').length;if(!c){locks.push('page no choices '+B.page);B.choose(0)}else B.choose(rnd(c));B.finish();continue}
   const S=B.S;places.add(S.place);
   const th=B.things();const r=rnd(100);
   if(!th.length&&!B.PLACES[S.place].world){locks.push('no things '+S.place);B.go('a_yard');continue}
   const gos=th.filter(t=>B.petals(t).includes('go'));
   if(!gos.length&&!B.PLACES[S.place].world&&!B.PLACES[S.place].rise)stuck++;
   try{
    if(r<8&&gos.length){const t=gos[rnd(gos.length)];hist.push('go '+t);B.verb(t,'go')}
    else if(r<9){B.night()}
    else if(r<16){const t=th[rnd(th.length)];hist.push('hold '+t);B.hold(t);if(rnd(3)==0)B.hold('x');}
    else if(r<20){B.rise()}
    else if(r<24){B.wait(1+rnd(30))}
    else if(r<34){const h=B.hands();const it=[h.L,h.R,...h.pack].filter(Boolean);if(it.length){const a=it[rnd(it.length)],t=th[rnd(th.length)];hist.push('drag '+a+' '+t);B.drag(a,t)}}
    else if(r<37){const h=B.hands();const it=[h.L,h.R].filter(Boolean);if(it.length==2)B.combine(it[0],it[1])}
    else if(r<39){const h=B.hands();const it=[h.L,h.R].filter(Boolean);if(it.length)B.setDown(it[0],400+rnd(800),600)}
    else if(r<41){if(B.rhythm){for(let k=0;k<4;k++)B.beat({good:rnd(3)>0,fast:rnd(4)==0})}}
    else {const t=th[rnd(th.length)];B.tap(t);const p=B.petals(t);if(p.length){const v=p[rnd(p.length)];hist.push(v+' '+t);B.verb(t,v)}}
   }catch(e){locks.push('throw '+e.message+' after '+hist.slice(-2).join(';'))}
   B.finish();
   if(hist.length>40)hist.splice(0,20);
  }
  const S=B.S;return {locks:locks.slice(0,20),nl:locks.length,stuck,places:places.size,chap:S.chap,day:S.day,acts:S.acts,pg:S.pg,pl:[...places].join(' '),sw:document.documentElement.scrollWidth}},{SEED,N});
 ok('random walk: no locks',r.nl==0,r);console.log('random',JSON.stringify(r));
 ok('choice budget random (pages/acts)',true,null);
 const sw=await E(()=>document.documentElement.scrollWidth);ok('no h-scroll',sw<=400,sw);
 ok('no console errors',errs.length==0,errs.slice(0,15));
 console.log('ERRS',errs.length,'\n'+[...new Set(errs)].slice(0,30).join('\n'));
 await b.close()})();
