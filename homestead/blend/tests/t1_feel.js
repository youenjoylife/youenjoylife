/* t1: the engine's answers to a new player, checked one by one, with screenshots to OUT:
   rhythm coached at the glow; full hands said once and taught; the hold lesson escalates to a pressing ring and a
   "Look closer" word; night leads to somewhere to lie down; every act makes a sound (HS.sfx counted) unless sfx:null;
   after the fire the guide always has somewhere to point (no dead air); petals never more than three; no h-scroll.
   run: (cd homestead && python3 -m http.server 8800) then node t1_feel.js */
const {chromium}=require('playwright');
const OUT=process.env.OUT||'/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/blend/polish/t1/';
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message+' '+(e.stack||'').split('\n')[1]));pg.on('console',m=>{if(m.type()=='error')errs.push(m.text())});
 await pg.goto('http://localhost:8800/blend/');await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
 const res=[];const ok=(n,c,i)=>{const l=(c?'PASS ':'FAIL ')+n+(c?'':' :: '+JSON.stringify(i).slice(0,400));res.push(l);console.log(l)};
 const E=(f,a)=>pg.evaluate(f,a);
 const coach=()=>E(()=>{const c=document.getElementById('coach');return{on:c.classList.contains('on'),text:c.querySelector('.cbub').textContent,cls:c.className}});
 await E(()=>{const B=__blend;B.instant=true;B.reset();if(B.page)B.choose(0);B.finish();
  /* count sounds: every HS.sfx call, and story one-shots through BL.act */
  window.SND=0;const o=HS.sfx.bind(HS);HS.sfx=(...a)=>{window.SND++;return o(...a)};const oa=BL.act;BL.act=n=>{window.SND++;return oa(n)}});

 /* 1. rhythm: the glow is ringed and the words say how */
 await E(()=>{const B=__blend;Object.assign(B.S,{lit:1,a_gateOpen:1});B.S.taught={tap:1,petal:1,take:1,walk:1,use:1,hold:1,sit:1};B.go('a_fire');B.finish();B.instant=false;
  BL.rhythm({at:[650,740],per:5.5,idle:9,beat:()=>null})});
 await pg.waitForTimeout(900);let c=await coach();
 ok('rhythm: the glow is ringed with words',c.on&&/glow/.test(c.text),c);
 await pg.screenshot({path:OUT+'feel_rhythm.png'});
 await E(()=>{__blend.rhythmStop('idle')});await pg.waitForTimeout(500);c=await coach();
 ok('rhythm: an idle stop is explained once',c.on&&/rhythm stopped/i.test(c.text),c);
 await pg.waitForTimeout(400);await pg.screenshot({path:OUT+'feel_rhythm_stop.png'});

 /* 2. full hands */
 const full=await E(()=>{const B=__blend;B.instant=true;const ids=Object.keys(B.ITEMS).filter(i=>!B.S.items[i]).slice(0,6);ids.forEach(i=>B.give(i));
  B.S.fullTold=0;const before=JSON.stringify(B.hands());const t=Object.values(B.THINGS).find(t=>t.place==B.S.place&&t.verbs&&t.verbs.take&&!Array.isArray(t.verbs.take)&&t.verbs.take.give);
  const id=t?t.id:'a_fire.basket';const flags=Object.keys(B.S).length;B.verb(id,'take');B.finish();
  return{id,line:B.lastLine(),same:before==JSON.stringify(B.hands()),flags:Object.keys(B.S).length-flags}});
 ok('full hands: one plain line, nothing taken',/hands are full/.test(full.line)&&full.same,full);
 await pg.waitForTimeout(1300);c=await coach();ok('full hands: taught how to set something down',c.on&&/set it down/.test(c.text),c);
 await pg.screenshot({path:OUT+'feel_full.png'});
 await E(()=>{const B=__blend;for(const k of Object.keys(B.S.items))if(!Array.isArray(B.S.items[k].at))delete B.S.items[k];BL.paint()});

 /* 3. hold lesson escalates */
 const hold=await E(()=>{const B=__blend;B.instant=true;delete B.S.taught.hold;B.S.holdMiss=0;/* the first evening already read (A leads it before the engine's lessons) */for(const g of ['a_dusk','a_tracks'])if(!B.S.signs.includes(g))B.S.signs.push(g);B.S.met=Object.assign(B.S.met||{},{vis_crow:1});B.go('a_yard');B.go('a_fire');B.finish();
  const t=Object.values(B.THINGS).find(t=>t.place=='a_fire'&&t.world&&B.PLACES[typeof t.world=='function'?t.world(B.S):t.world]);if(!t)return{none:1};
  const cue0=BL.cue();B.tap(t.id);B.tap(t.id);B.finish();return{id:t.id,cue0,cue2:BL.cue()}});
 ok('hold: two plain taps turn the words into a press',hold.cue2&&/keep your finger down/.test(hold.cue2.text),hold);
 await E(()=>{const B=__blend;B.instant=false;B.S.holdMiss=2});await pg.waitForTimeout(800);await pg.screenshot({path:OUT+'feel_press.png'});
 const lean=await E(id=>{const B=__blend;B.tap(id);return B.petals(id)},hold.id);
 ok('hold: after three, a Look closer word',lean.includes('lean'),lean);
 await pg.waitForTimeout(500);await pg.screenshot({path:OUT+'feel_lean.png'});
 const inWorld=await E(id=>{const B=__blend;B.instant=true;B.verb(id,'lean');B.finish();return{place:B.S.place,world:!!B.PLACES[B.S.place].world}},hold.id);
 ok('hold: Look closer enters the world',inWorld.world,inWorld);
 await E(()=>{const B=__blend;B.rise();B.finish()});

 /* 4. night: somewhere to lie down */
 const nt=await E(()=>{const B=__blend;B.instant=true;B.S.taught.hold=1;B.go('a_yard');B.finish();B.S.ticks=13;return{cue:BL.cue(),path:BL.pathTo('a_fire')}});
 ok('night: the guide leads toward somewhere to lie down',nt.cue&&(/lie down|Night/i.test(nt.cue.text||'')||nt.cue.t),nt);
 await E(()=>{__blend.instant=false});await pg.waitForTimeout(900);await pg.screenshot({path:OUT+'feel_night.png'});

 /* 5. after the fire: the guide always has something to point at, in every place of the opening */
 const dead=await E(()=>{const B=__blend;B.instant=true;B.S.ticks=2;const out=[];for(const p of ['a_dark','a_road','a_gate','a_yard','a_fire','a_wood','a_kitchen','b_barn','c_pond','d_garden']){B.go(p);B.finish();while(B.page){B.choose(0);B.finish()}if(!BL.cue())out.push(p)}return out});
 ok('no dead air: a cue in every place after the fire',!dead.length,dead);

 /* 6. sound on every act */
 const snd=await E(()=>{const B=__blend;B.instant=true;B.go('a_fire');B.finish();const res=[];
  const ids=B.things('a_fire').concat(B.things('a_yard')).slice(0,14);
  for(const id of ids){const t=B.THINGS[id];if(t.place!=B.S.place){B.go(t.place);B.finish();while(B.page){B.choose(0);B.finish()}}
   for(const v of B.petals(id).filter(v=>!['go','lean'].includes(v))){const r=Array.isArray(t.verbs&&t.verbs[v])?null:t.verbs&&t.verbs[v];if(r&&r.sfx===null)continue;
    const s0=window.SND;B.verb(id,v);B.finish();while(B.page){B.choose(0);B.finish()}if(window.SND==s0)res.push(id+':'+v);if(B.S.place!=t.place){B.go(t.place);B.finish()}}}
  return res});
 ok('every act makes a sound',!snd.length,snd);

 /* 7. petals never more than three */
 const many=await E(()=>{const B=__blend;return Object.keys(B.THINGS).filter(id=>B.petals(id).length>3)});
 ok('at most three words on any thing',!many.length,many.slice(0,10));
 const sw=await E(()=>document.documentElement.scrollWidth);ok('no h-scroll',sw<=400,sw);
 ok('no console errors',!errs.length,errs.slice(0,6));
 console.log(res.filter(x=>x.startsWith('FAIL')).length?'SOME FAILED':'ALL PASS');
 await b.close()})();
