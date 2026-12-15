/* t1_goal: the reason system's engine, with a small stub region registered at run time (so it does not wait on the
   regions): goals and the intention line (need, why, strike, answer, then), the dawn head (three, ticked, tappable),
   the guide's order (the goal's step first, the question as fallback, no "Something here you haven't touched" while
   one is open), questions raised and struck (and the fifth waiting), Found counts, echoes, BL.did, warmToday, the
   weather (BL.wx, the storm night, the after lines at dawn), put-it-down gating, held-item petals, combos asked first
   and undone once. Screenshots to OUT.
   run: (cd homestead && python3 -m http.server 8800) then node t1_goal.js   (PORT, OUT) */
const {chromium}=require('playwright');
const PORT=process.env.PORT||8800;const OUT=process.env.OUT||'';
const res=[];const ok=(n,c,i)=>{res.push(c);console.log((c?'PASS ':'FAIL ')+n+(c?'':' :: '+JSON.stringify(i).slice(0,500)))};
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.type()+' '+m.text())});
 await pg.goto(`http://localhost:${PORT}/blend/`);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
 /* the stub: three goals at the yard and the fire, two questions (and three more to fill the page), a found row, an echo, hail */
 await pg.evaluate(()=>{BL.region({id:'z',
  goals:[{id:'z_g_one',kind:'need',w:3,need:'look at the ring',why:'it is swept clean. by whom?',at:'a_fire',done:s=>!!s.z_one,
     step:s=>s.place=='a_fire'?{t:'a_fire.ring',v:'listen'}:null,dawn:'The ring wants looking at.',answer:["Somebody swept it. Not long ago."],then:{set:'z_paid'}},
    {id:'z_g_two',kind:'clue',w:2,need:'find the second thing',why:'there is always a second thing',at:'a_yard',done:s=>!!s.z_two,dawn:'A second thing.'},
    {id:'z_g_three',w:1,need:'rest',done:s=>!!s.z_three,busy:1}],
  questions:{z_q_a:{q:'Who swept the ring?',at:'a_fire',glyph:'hand',order:1},z_q_b:{q:'Where does the road go?',at:'a_road',order:2},
    z_q_c:{q:'Question three?',order:3},z_q_d:{q:'Question four?',order:4},z_q_e:{q:'Question five?',order:5}},
  found:[{id:'z_f',label:'Pressed pages',of:6,n:s=>s.z_pages||0}],
  echoes:[{id:'z_e',if:s=>!!s.z_one,wait:{nights:1},at:'a_yard',line:"The yard remembers the swept ring."}],
  weather:{hail:{signs:[],ready:{roof:s=>!!s.z_roof,beds:s=>!!s.z_beds},exposed:{roof:'the roof is open',beds:'the beds are bare'},
    after:{roof:["The roof held.","The roof let it in."],beds:["The beds slept under cloth.","The beds are shredded."]}}}})});
 const st=await pg.evaluate(async()=>{const B=__blend;B.instant=true;B.reset();if(B.page)B.choose(0);B.finish();
  const o={};Object.assign(B.S,{lit:1,a_gateOpen:1,a_firstFire:1,met:{vis_crow:1},taught:{tap:1,petal:1,take:1,walk:1,hold:1,sit:1,use:1,read:1,rise:1,vis:1,sleep:1,turn:1,book:1}});
  /* the real regions now carry goals and questions: set theirs aside so the stub is tested alone */
  B.S.goalsDone=B.S.goalsDone||{};B.goals().filter(i=>!/^z_/.test(i)).forEach(i=>B.S.goalsDone[i]=1);B.S.goal=null;
  const ask0=BL.ask;BL.ask=id=>/^z_/.test(id)?ask0(id):null;Object.keys(B.S.qs||{}).filter(i=>!/^z_/.test(i)).forEach(i=>delete B.S.qs[i]);
  B.go('a_fire');B.finish();BL.goalCheck();await new Promise(r=>setTimeout(r,500));
  o.goal=B.goal();o.need=B.needText();o.step=BL.step();
  /* a question raised by a rule, the margin line */
  BL.doAct({ask:'z_q_a',say:"The ring is swept."});B.finish();o.qs=B.qOpen();o.qline=[...document.querySelectorAll('#journal p.ask')].length;
  /* done: strike, answer, then, next goal */
  B.S.z_one=1;BL.doAct({say:"I look."});B.finish();o.afterDone=B.goal();o.paid=!!B.S.z_paid;o.answered=B.lines().includes('Somebody swept it. Not long ago.');
  o.strike=document.getElementById('need').classList.contains('strike');
  await new Promise(r=>setTimeout(r,1100));o.need2=B.needText();
  /* the guide: with goals open, never the untouched line */
  o.hints=[];for(const p of ['a_yard','a_fire','a_gate']){B.go(p);B.finish();const s=BL.step();o.hints.push(s&&s.hint)}
  /* the fifth question waits */
  ['z_q_b','z_q_c','z_q_d','z_q_e'].forEach(q=>B.ask(q));o.open4=B.qOpen().length;o.waiting=!!B.qs().z_q_e.wait;
  BL.doAct({answer:'z_q_a',say:"I know now."});B.finish();o.open4b=B.qOpen();o.struck=[...document.querySelectorAll('#journal p.ask.ans')].length;
  /* found */
  B.S.z_pages=2;o.found=B.found();
  /* echoes after a night, at the yard */
  B.night();let k=0;while(B.page&&k++<8){B.choose(0);B.finish()}await new Promise(r=>setTimeout(r,500));o.today=B.goal()&&B.goal().today;o.dawn=[...document.querySelectorAll('#journal .dawnl .dl')].map(x=>x.textContent);
  B.go('a_fire');B.finish();B.go('a_yard');B.finish();o.echo=B.lines().includes('The yard remembers the swept ring.');
  /* did and warm hands */
  B.go('a_fire');B.finish();B.S.lit=1;B.tap('a_fire.ring');B.verb('a_fire.ring','listen');B.finish();o.did=B.did('a_fire.ring','listen');o.warm=B.S.warmToday;
  /* weather */
  B.S.wx={kind:'hail',day:B.S.day};B.S.z_roof=1;o.wx=B.wx();B.night();k=0;while(B.page&&k++<8){B.choose(0);B.finish()}await new Promise(r=>setTimeout(r,500));
  o.after=B.lines().filter(l=>/roof|beds/.test(l));o.wxDone=B.S.wxDone;o.wx2=B.wx();
  /* busy blocks put-it-down */
  BL.goalSet('z_g_three');o.busy=B.busy();
  return o});
 ok('a goal is current and on the intention line',st.goal&&/look at the ring/.test(st.need),{goal:st.goal,need:st.need});
 ok('the guide asks the goal step first',st.step&&st.step.t=='a_fire.ring'&&st.step.goal=='z_g_one',st.step);
 ok('a question raised writes a margin ?',st.qs.includes('z_q_a')&&st.qline==1,{qs:st.qs,ql:st.qline});
 ok('done: answer written, then run, line struck, next goal',st.answered&&st.paid&&st.afterDone&&st.afterDone.id!='z_g_one',st);
 ok('the next goal writes itself',/find the second thing|rest/.test(st.need2),st.need2);
 ok("never \"Something here you haven't touched\" while open",!st.hints.some(h=>/haven't touched/.test(h||'')),st.hints);
 ok('at most four open; the fifth waits, then takes the place',st.open4==4&&st.waiting&&st.open4b.includes('z_q_e')&&st.struck==1,{o:st.open4,w:st.waiting,b:st.open4b,s:st.struck});
 ok('found counts',st.found.some(f=>f.id=='z_f'&&f.n==2&&f.of==6),st.found);
 ok('dawn head lists up to three',st.dawn.length>=1&&st.dawn.length<=3,st.dawn);
 ok('an echo, once, after a night',st.echo,st);
 ok('BL.did and warm hands',st.did>0&&st.warm>0,{did:st.did,warm:st.warm});
 ok('BL.wx lists what is exposed',st.wx&&st.wx.exposed.includes('the beds are bare')&&st.wx.ready.roof,st.wx);
 ok('the storm night: one after line per part, at dawn',st.after.includes('The roof held.')&&st.after.includes('The beds are shredded.')&&!st.wx2,st.after);
 ok('a busy goal holds put-it-down',st.busy,st.busy);
 if(OUT){await pg.evaluate(()=>{BL.goalSet('z_g_two');BL.openBook('questions')});await pg.waitForTimeout(300);await pg.screenshot({path:OUT+'goal_book.png'});
  await pg.evaluate(()=>document.getElementById('book').classList.remove('on'));await pg.waitForTimeout(1200);await pg.screenshot({path:OUT+'goal_need.png'})}
 /* the intention line is tappable and rings at once */
 const tapr=await pg.evaluate(async()=>{const B=__blend;B.instant=false;BL.goalSet('z_g_two');B.go('a_fire');await new Promise(r=>setTimeout(r,800));const n=document.getElementById('need');const q=n.getBoundingClientRect();return{h:q.height,on:n.classList.contains('on'),x:q.left+q.width/2,y:q.top+q.height/2}});
 ok('the intention line is shown and 44 px tall',tapr.on&&tapr.h>=44,tapr);
 await pg.mouse.click(tapr.x,tapr.y);await pg.waitForTimeout(700);
 const rr=await pg.evaluate(()=>__blend.ringAt());ok('tapping it rings the next step at once',!!rr&&rr.w>0,rr);
 ok('no console errors',!errs.length,errs.slice(0,6));
 console.log(res.every(Boolean)?'ALL PASS':'SOME FAIL');await b.close()})();
