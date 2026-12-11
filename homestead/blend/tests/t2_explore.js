/* T2: a random explorer at the gate. It knows nothing: it taps a random thing, picks a random word from its fan, or
   lifts a random held thing and tries it on a random thing. It never walks away. The gate must open within 150 taps
   (a thing then a word is 2 taps; a hand then a thing is 2 taps) for every seed.
   run: (cd homestead && python3 -m http.server 8810) then PORT=8810 node t2_explore.js [seeds] */
const {chromium}=require('playwright');
const PORT=process.env.PORT||8810,N=+(process.argv[2]||20),CAP=150;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 await pg.goto(`http://localhost:${PORT}/blend/`);await pg.evaluate(()=>__blend.ready);
 const res=[];
 for(let seed=1;seed<=N;seed++){
  const r=await pg.evaluate(([seed,CAP])=>{const B=__blend;B.instant=true;B.reset();if(B.page)B.choose(0);B.finish();
   let x=seed*9301+49297;const rnd=n=>{x=(x*9301+49297)%233280;return Math.floor(x/233280*n)};
   B.go('a_gate');B.finish();let taps=0;const log=[];
   while(taps<CAP&&!B.S.a_gateOpen){
    if(B.page){B.choose(0);B.finish();taps++;continue}
    if(B.S.place!='a_gate'){B.go('a_gate');B.finish();continue}
    const T=B.things('a_gate').map(id=>B.THINGS[id]).filter(t=>!(t.go&&!t.verbs));const hand=['L','R'].map(k=>B.hands()[k]).concat(B.hands().pack).filter(Boolean);
    if(hand.length&&rnd(10)<4){const i=hand[rnd(hand.length)],t=T[rnd(T.length)];B.drag(i,t.id);B.finish();taps+=2;log.push(i+'>'+t.id);continue}
    const t=T[rnd(T.length)];B.tap(t.id);B.finish();taps++;
    const P=B.petals(t.id).filter(v=>v!='go');if(!P.length)continue;const v=P[rnd(P.length)];B.verb(t.id,v);B.finish();taps++;log.push(t.id+':'+v);
    if(B.S.place!='a_gate'){B.go('a_gate');B.finish()}}
   return {seed,open:!!B.S.a_gateOpen,taps,st:[B.S.a_bucketTaken,B.S.a_silt,B.S.a_lockDown,B.S.a_lockClear,B.S.a_keyTries,B.S.a_downTries].map(x=>x?1:0).join(''),tail:log.slice(-6)}},[seed,CAP]);
  res.push(r);console.log(JSON.stringify(r));
 }
 const ok=res.filter(r=>r.open).length;
 console.log((ok==N?'PASS':'FAIL')+` gate opened in ${ok}/${N} seeds within ${CAP} taps; mean ${Math.round(res.reduce((a,r)=>a+r.taps,0)/N)}`);
 console.log((errs.length?'FAIL':'PASS')+' no errors',errs.slice(0,5).join(' | '));
 await b.close()})();
