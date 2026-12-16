/* engine.js: the blended interaction core. The story's surface (painted picture, journal hand, dream layer, sound,
   stillness and visitors) over the old game's world (things you touch, carry and combine, puzzles across places,
   verbs that loosen). Read PLUGIN.md. Regions call BL.region({...}). The engine owns gestures, petals, hands and pack,
   rules, the journal writer, the lens, stillness and visitors, page mode, time, put-it-down and save. */
/* Contracts the regions can rely on (POLISH C1 to C13; PLUGIN.md should copy this block):
   C1  guide(s,o) returns {t, v, item, turn, say, hint, hint2, to, prio, soft, choice} or null. hint shows after a quiet
       spell (8 s a wordless shimmer, then the hint at 12 s in ch1 and on a first visit, 20 s later), hint2 on a second
       spell. prio:'low' waits until the engine has nothing more urgent. Return non-null only on your own places.
   C2  printed guide words are second person and short: "Tap the warm cloth."
   C4  sleepAt:[thingId|placeId] lists where lying down works; at night (ticks >= 12) the guide walks there and rings it
       (a place id: sitting there at night is sleep). Any thing with a sleep verb counts too.
   C5  fresh() season is 'fall'; BL.season(s) is s.season, else the chapter's season.
   C6  labels may be functions: read them with plainOf/call (exit chips, eye tags, the guide's words).
   C7  vname:{verb:'Words'} names a petal; at most three petals: go first, then declared verbs, the third kept for Use/Give.
   C8  every act sounds: rule sfx/act > thing snd (listen) > a default by verb and material. sfx:null is silence on purpose.
   C9  a world's rise thing defaults to at:[800,170,170,55]; #where is hidden in worlds.
   C10 a visitor arriving holds the guide 5 s and turns the picture so it is in view; then the invitation is ringed.
   C12 twinkles, shimmers and sways carry tw|shim|sway|tsw as their first class; about 30 move at once on a phone.
   Also: a place may set camY (art units, 0 to 120) to lift its picture clear of the journal; a rule with big:true keeps
   the guide quiet for 6 s; BL.buzz(pattern) is a guarded vibration; BL.pathTo(place) is the first exit toward it. */
(()=>{
const BL=window.BL;
const $=id=>document.getElementById(id);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const still=()=>RM.matches||document.documentElement.classList.contains('rm');
const now=()=>Date.now();
const arr=x=>x==null||x===false?[]:Array.isArray(x)?x:[x];
const call=(f,...a)=>{try{return typeof f=='function'?f(...a):f}catch(e){console.warn('[blend]',e);return null}};
const SAVE='homestead_blend_v1';

/* ================= the registry ================= */
const PLACES={},THINGS={},ITEMS={},COMBOS=[],PAGES={},LINKS=[],TIMERS={},MINI={},REGIONS={},SEASON={},SIGNS={};
const HOOKS={still:[],nightfall:[],enter:[],leave:[],away:[],act:[],night:[],read:[],storm:[]};
const GOALS=[],QUESTIONS={},FOUND=[],ECHOES=[],WX={},BUSY=[];   /* the reason for every task (MYSTERY.md 5.1 to 5.4) */
const TEXTS=[];
const GUIDES=[],SLEEPAT=[];        /* regions' guide(s): the next thing a new player could touch */           /* static strings the regions registered, for the lint */
const DOING=['take','open','make'],BEING=['ask','listen','stay','soften','release'];
const VERBS=[...DOING,...BEING,'go','give','read'];
const KIND_TEMP={out:'cold',room:'warm',barn:'dry',cellar:'cold',micro:'dry'};
function collect(o,depth=0){if(depth>7||o==null)return;
  if(typeof o=='string'){TEXTS.push(o);return}
  if(Array.isArray(o)){o.forEach(x=>collect(x,depth+1));return}
  if(typeof o=='object')for(const[k,v]of Object.entries(o)){
    if(['at','art','live','beds','sfx','oneshots','id','icon','draw','mat','world','glyph','go','set','unset','inc','give','take','swap','setDown','page','trace','pen','state','accepts','roam','places','bed','kind','temp','letgo','skilled','a','b','make','item','to','from','fork','rise','micro','mini','if','when','fx','view','ink','glow','arrive','leave','talk','sound','figure','where','stillness','dream','sit','speaker','journey','teach','flag','after','each','step','region','key','who'].includes(k)&&k!='where')continue;
    if(k=='where'&&typeof v=='string'){TEXTS.push(v);continue}
    if(k=='where')continue;
    collect(v,depth+1)}}
BL.region=function(m){
  const id=m.id||'anon';REGIONS[id]=m;const pre=id+'_';
  const chk=(k,what)=>{if(!k.startsWith(pre)&&!(m.public||[]).includes(k))console.warn(`[${id}] ${what} "${k}" should start with ${pre}`)};
  for(const[k,p]of Object.entries(m.places||{})){chk(k,'place');PLACES[k]={sit:true,...p,id:k,region:id}}
  for(const[k,w]of Object.entries(m.worlds||{})){chk(k,'world');PLACES[k]={kind:'micro',sit:true,dream:2,...w,id:k,region:id,world:true};
    if(w.art&&!MIC.has(w.art)){MIC.add(w.art);try{HS.ext({micro:[w.art]})}catch(e){}}
    for(const[tk,t]of Object.entries(w.things||{}))THINGS[tk]={...t,id:tk,place:tk.split('.')[0]};
    if(w.rise){const [label,to]=w.rise;THINGS[k+'.rise']={id:k+'.rise',place:k,at:w.riseAt||[800,170,170,55],label,go:to,look:w.riseLook||null,rise:true}}}
  for(const[k,t]of Object.entries(m.things||{})){chk(k,'thing');THINGS[k]={...t,id:k,place:k.split('.')[0]}}
  for(const[k,it]of Object.entries(m.items||{})){chk(k,'item');ITEMS[k]={...it,id:k,region:id}}
  (m.combos||[]).forEach(c=>COMBOS.push({...c,region:id}));
  for(const[k,p]of Object.entries(m.pages||{})){chk(k,'page');PAGES[k]=p}
  (m.links||[]).forEach((l,i)=>LINKS.push({...l,id:id+'_link'+i,region:id}));
  if((m.links||[]).length>6)console.warn(`[${id}] more than 6 links`);
  Object.assign(TIMERS,m.timers||{});
  for(const[k,f]of Object.entries(m.mini||{}))MINI[k]=f;
  if(m.season)SEASON[id]=m.season;
  /* goals: a region's own, and its season items that carry a need */
  const addGoal=(g,season)=>{if(!g||!g.id)return;chk(g.id,'goal');if(GOALS.some(x=>x.id==g.id))return;
    if(typeof g.done!='function')console.warn(`[${id}] goal "${g.id}" has no done(s)`);
    for(const k of ['need','why'])if(typeof g[k]=='string'&&/[\u2013\u2014]/.test(g[k]))console.warn(`[${id}] goal "${g.id}" ${k} has a dash`);
    GOALS.push({kind:'need',w:1,...g,region:id,season:season||g.season||null})};
  (m.goals||[]).forEach(g=>addGoal(g));
  for(const[sn,L]of Object.entries(m.season||{}))arr(L).forEach(g=>{if(g&&g.need)addGoal(g,sn)});
  for(const[k,q]of Object.entries(m.questions||{})){chk(k,'question');if(typeof q.q=='string'&&/[\u2013\u2014]/.test(q.q))console.warn(`[${id}] question "${k}" has a dash`);QUESTIONS[k]={glyph:'eye',order:99,...q,id:k,region:id}}
  (m.found||[]).forEach(f=>{if(f&&f.id&&!FOUND.some(x=>x.id==f.id))FOUND.push({...f,region:id})});
  (m.echoes||[]).forEach(e=>{if(e&&e.id){chk(e.id,'echo');ECHOES.push({...e,region:id})}});
  for(const[kind,w]of Object.entries(m.weather||{})){const W0=WX[kind]=WX[kind]||{signs:[],ready:{},exposed:{},after:{}};
    W0.signs.push(...arr(w.signs));Object.assign(W0.ready,w.ready||{});Object.assign(W0.exposed,w.exposed||{});Object.assign(W0.after,w.after||{})}
  if(m.busy)BUSY.push(m.busy);
  /* things named <place>.m_<name> belong to the mystery thread (region m) only */
  if(id!='m')for(const k of Object.keys(m.things||{}))if(/\.m_/.test(k))console.warn(`[${id}] thing "${k}": .m_ names belong to region m`);
  for(const[k,g]of Object.entries(m.signs||{})){chk(k,'sign');SIGNS[k]={...g,id:k,region:id}}
  Object.assign(GLYPHS,m.glyphs||{});
  const h=m.hooks||{};for(const k of Object.keys(HOOKS))if(h[k])HOOKS[k].push(h[k]);
  (m.visitors||[]).forEach(v=>HS.visitor(v));
  if(m.art)Object.assign(ART,m.art);
  if(m.live)Object.assign(LIVE,m.live);
  if(m.dream)Object.assign(HS.DREAM,m.dream);
  (m.micro||[]).forEach(a=>MIC.add(a));
  try{HS.ext({beds:m.beds,oneshots:m.oneshots,sfx:m.sfx,micro:m.micro,outdoor:m.outdoor,soft:m.soft})}catch(e){}
  if(m.start)BL.START=m.start;
  if(m.guide)GUIDES.push(m.guide);
  arr(m.sleepAt).forEach(x=>{if(!SLEEPAT.includes(x))SLEEPAT.push(x)});
  collect({goals:(m.goals||[]).map(g=>({need:g.need,why:g.why,dawn:g.dawn,answer:g.answer})),questions:m.questions,echoes:m.echoes,signs:m.signs,places:m.places,worlds:m.worlds,things:m.things,items:m.items,combos:m.combos,pages:m.pages,links:m.links,timers:m.timers});
  return m;
};

/* ================= state ================= */
let S;
function fresh(){return{place:null,from:null,items:{},seen:{},vr:{},acts:0,pg:0,ticks:0,visits:0,day:1,chap:'ch1',season:'fall',
  stl:{},met:{},vseen:{},marks:[],pages:[],been:[],ways:{},found:{},log:[],traces:[],grip:{pts:{},grasp:0,ghostUse:0},mw:0,mw3:0,
  colored:{},pd:{n:0,last:0,at:0},nudged:{},stuck:{},ess:[],seenPlace:[],lastW:{place:null,t:0},ghost:null,lamp:0,lit:0,taught:{},signs:[],
  goal:null,goalT:0,goalsDone:{},today:[],qs:{},did:{},echo:{},warmToday:0}}
/* C5: the season. A chapter's own season unless a region set s.season (D sets it on each chapter turn) */
const SEAS_OF={1:'fall',2:'spring',3:'summer',4:'fall',5:'winter',6:'spring'};
BL.season=s=>{s=s||S;return (s&&s.season)||SEAS_OF[CHI[s&&s.chap]||1]||'fall'};
BL.reset=()=>{S=fresh();BL.S=S;try{localStorage.removeItem(SAVE)}catch(e){}};
Object.defineProperty(BL,'S',{get:()=>S,set:v=>{S=v},configurable:true});
let saveT=0;
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}},250)}
function load(){try{const x=JSON.parse(localStorage.getItem(SAVE)||'null');if(x&&x.place&&PLACES[x.place]){S=Object.assign(fresh(),x);BL.S=S;return true}}catch(e){}return false}

/* ================= hands and pack ================= */
const SLOTS=['L','R','P0','P1','P2','P3'];
const at=id=>S.items[id]&&S.items[id].at;
const inSlot=sl=>Object.keys(S.items).find(k=>S.items[k].at===sl)||null;
const held=()=>['L','R'].map(inSlot).filter(Boolean);
const carried=()=>SLOTS.map(inSlot).filter(Boolean);
const has=id=>SLOTS.includes(at(id));
const free=(list)=>list.find(sl=>!inSlot(sl));
BL.has=has;BL.held=held;BL.carried=carried;BL.inSlot=inSlot;
BL.st=id=>S.items[id]?S.items[id].st:null;
function give(id,st){
  if(!ITEMS[id])console.warn('give: unknown item',id);
  if(has(id)){if(st!=null)S.items[id].st=st;return true}
  const sl=free(['R','L'])||free(['P0','P1','P2','P3']);if(!sl)return false;
  const it=ITEMS[id]||{};S.items[id]={st:st!=null?st:(it.states?it.states[0]:(it.st||null)),at:sl,t:S.ticks};
  setTimeout(()=>{const b=document.querySelector(`[data-slot="${sl}"]`);if(b){b.classList.remove('glow');void b.offsetWidth;b.classList.add('glow')}},30);
  return true}
function drop(id){delete S.items[id]}
function toHand(id){const a=at(id);if(a=='L'||a=='R')return a;const sl=free(['R','L']);if(sl){S.items[id].at=sl;return sl}
  /* both hands full: swap with the right hand */
  const r=inSlot('R');if(r){S.items[r].at=a}S.items[id].at='R';return 'R'}
function setDown(id,place,x,y){if(!S.items[id])return;S.items[id].at=[place,Math.round(x),Math.round(y)];S.items[id].temp=placeTemp(place)}
const placeTemp=p=>{const P=PLACES[p]||{};return P.temp||KIND_TEMP[P.kind||'out']||'dry'};
const itemsHere=p=>Object.entries(S.items).filter(([k,v])=>Array.isArray(v.at)&&v.at[0]==p).map(([k])=>k);
BL.give=give;BL.drop=drop;BL.setDown=setDown;BL.itemsHere=p=>itemsHere(p||S.place);

/* ================= the grip: verbs that fade ================= */
const CHI={ch1:1,arc_ch2:2,arc_ch3:3,arc_ch4:4,arc_ch5:5,arc_ch6:6};
const chapN=()=>CHI[S.chap]||(+String(S.chap||'').replace(/\D/g,'')||1);
const points=()=>Object.keys(S.grip.pts).length-Math.min(3,S.grip.grasp||0);
function gripOf(v){const p=points(),c=chapN();
  switch(v){
    case'take':return c>=4?'gone':p>=5&&c>=2?'ghost':'held';
    case'make':return c>=5?'gone':c>=3?'ghost':'held';
    case'open':return c>=5?'ghost':'held';
    case'ask':case'listen':return 'shown';
    case'stay':return p>=3||c>=2?'shown':'hidden';
    case'soften':return p>=5&&c>=2?'shown':'hidden';
    case'release':return c>=4?'shown':'hidden';
    default:return 'held'}}
BL.grip=gripOf;BL.points=()=>points();

/* ================= rules ================= */
const passes=(r,ctx)=>!r||!r.if||!!call(r.if,S,ctx);
function pick(rule,ctx){if(rule==null)return null;if(Array.isArray(rule)){for(const r of rule)if(r&&passes(r,ctx))return r;return null}return passes(rule,ctx)?rule:null}
const rules=(...a)=>a;
BL.R={rules,once:(flag,r)=>({...r,if:s=>!s[flag]&&(!r.if||r.if(s)),set:[].concat(r.set||[],flag)}),
  has:id=>s=>has(id),read:id=>s=>!!(s||S)&&(s||S).signs.includes(id),unread:id=>s=>!(s||S).signs.includes(id),not:f=>s=>!s[f],flag:f=>s=>!!s[f],all:(...fs)=>s=>fs.every(f=>f(s)),any:(...fs)=>s=>fs.some(f=>f(s))};
const POOL={take:["I try to take it. It isn't the kind of thing that comes away in a hand.","My hand closes on it and opens again. It stays."],
  open:["I try to open it. It isn't that kind of thing.","There's nothing here to open. I try anyway."],
  make:["My hands look for something to make of it, and don't find it.","Not now. Nothing in it wants making."],
  ask:["I ask, quietly. Nothing answers I can hear.","I ask. The question stays in the air a moment, then goes wherever questions go."],
  listen:["I listen. Wind, mostly. My own breath.","I hold still and listen. A small sound, then not."],
  stay:["I stay with it a while.","I stay. It doesn't mind."],soften:["I let my hands go soft.","Something in my shoulders lets go."],
  release:["I let it be.","I open my hand, though there was nothing in it."],give:["I hold it out. Nothing takes it."],
  use:["Nothing. It doesn't want that.","I try it. No.","They don't go together, not like this."],combine:["They don't go together. Not like this.","I hold the two together. Nothing happens between them."],
  go:["There's no way through there."]};
const pool=k=>{const L=POOL[k]||POOL.use;S.pi=(S.pi||0)+1;return L[S.pi%L.length]};
/* apply one rule; returns lines written */
function apply(r,ctx){
  const lines=[];let progress=!!r.hint;
  for(const f of arr(r.set)){S[f]=S[f]&&typeof S[f]=='number'?S[f]:1;progress=true}
  for(const f of arr(r.unset)){delete S[f];progress=true}
  for(const f of arr(r.inc)){S[f]=(S[f]||0)+1;progress=true}
  if(r.take)for(const i of arr(r.take)){drop(i);progress=true}
  if(r.swap){const [a,b]=r.swap;const sl=at(a);drop(a);if(sl&&!Array.isArray(sl)){S.items[b]={st:ITEMS[b]&&ITEMS[b].states?ITEMS[b].states[0]:null,at:sl}}else give(b);progress=true}
  if(r.give)for(const i of arr(r.give)){if(!give(i)){lines.push("My hands are full.");}else{teach('take');flyIn(i,ctx&&ctx.thing)}progress=true}
  if(r.setDown){const id=r.setDown,P=ctx&&ctx.thing&&ctx.thing.at||[800,800];setDown(id,S.place,P[0]+30,P[1]+20);progress=true}
  if(r.state){for(const x of arr(r.state)){if(S.items[x.item])S.items[x.item].st=x.to}progress=true}
  if(r.clock)tick(r.clock);
  if(r.letgo&&!S.grip.pts[r.letgo]){S.grip.pts[r.letgo]=S.ticks+1}
  if(r.grasp){S.grip.grasp=Math.min(3,(S.grip.grasp||0)+1);if(DOING.some(v=>gripOf(v)=='ghost')&&!S.grip.gl){S.grip.gl=1;lines.push("My hand closed before I decided to.")}}
  if(r.trace&&!S.traces.includes(r.trace)){S.traces.push(r.trace);traces()}
  if(r.dream){const l=r.dream;S.dl={l,n:2}}
  if(r.skilled){S.skilledPending=r.skilled;S.skills=S.skills||[];if(!S.skills.includes(r.skilled))S.skills.push(r.skilled)}
  let say=r.say;if(typeof say=='function')say=call(say,S,ctx);
  lines.unshift(...arr(say));
  if(r.essentials){const e=r.essentials;lines.push({e});if(!S.ess.includes(e))S.ess.push(e)}
  if(r.sfx){const [nm,o]=Array.isArray(r.sfx)?r.sfx:[r.sfx];try{HS.sfx(nm,o)}catch(e){}}
  if(r.act)BL.act(r.act);
  if(r.ghost)ghostLine(r.ghost);
  if(r.fx)call(r.fx,S,ctx);
  for(const q of arr(r.ask))if(ask(q,lines))progress=true;
  for(const q of arr(r.answer))if(answer(q,lines))progress=true;
  for(const g of arr(r.sign))if(SIGNS[g]&&!S.signs.includes(g)){if(!lines.some(x=>x&&x.sign==g))lines.push({sign:g});progress=true;signGot(g)}
  return{lines,progress};
}
/* the one entry point for every act: a petal, a drag, a combine, a rhythm beat that resolves */
const HABIT=["Old habit. It still works, lightly.","The hand remembers, and does it anyway. Lightly.","An old reach. It still works, though it grips less than it did.","Habit does it for me, lighter than it used to."];
/* will the hands hold what this rule gives? (what it takes away frees a slot first) */
function roomFor(r){if(!r||!r.give)return true;const need=arr(r.give).filter(i=>!has(i)).length;if(!need)return true;
  const free=SLOTS.filter(sl=>!inSlot(sl)).length+arr(r.take).filter(i=>has(i)).length+(r.swap?0:0);return need<=free}
/* C8: every act has a sound. A rule's sfx or act wins (sfx:null is silence on purpose), then the thing's own, then these */
const FOLEY={stone:'arc_stone_1',wood:'wood_light_1',metal:'tin_1',fibre:'cloth_1',water:'plop_1',seed:'garden_rattle_1',earth:'mud_1',ash:'crumble_1',glass:'glass_1',alive:'cloth_1'};
const THUD={stone:'arc_stone_2',wood:'wood_knock_1',metal:'tin_1',water:'plop_2',glass:'glass_1'};
function foley(r,ctx,kind){if(r&&(('sfx' in r)||r.act))return;try{
  const v=ctx&&ctx.verb,t=ctx&&ctx.thing,it=r&&r.give?ITEMS[arr(r.give)[0]]:ctx&&ctx.item?ITEMS[ctx.item]:null;
  const mat=(it&&it.mat)||(t&&call(t.mat,S))||'';let nm=null,o={v:.1,w:.3};
  if(!r){nm='wood_knock_2';o={v:.04,w:.2}}
  else if(v=='listen'&&t&&t.snd){const [a,b]=Array.isArray(t.snd)?t.snd:[t.snd];nm=a;o=b||o}
  else if(v=='open'){nm=(S.acts%2)?'hinge_1':'latch_1';o={v:.08,w:.3}}
  else if(v=='combine'||kind=='combine'){nm=(S.acts%2)?'cloth_1':'crumble_1';o={v:.08,w:.3}}
  else if(v=='take'||v=='give'||v=='use'||v=='make'||r.give){nm=FOLEY[mat]||'cloth_1'}
  else if(BEING.includes(v)||v=='listen'||v=='read'){HS.sfx('breath');return}
  else if(r.setDown){nm=THUD[mat]||'soft_1';o={v:.08,w:.3}}
  else{nm='soft_1';o={v:.06,w:.3}}const play=()=>{try{HS.sfx(nm,o)}catch(e){}};if(v=='use'&&!still()&&!BL.instant)setTimeout(play,460);else play()}catch(e){}}
function doAct(rule,ctx,kind){
  S.acts++;closeFan();sitStop();STL.idle=0;CO.flash=null;
  let r=pick(rule,ctx),lines,progress=false;
  if(r&&!roomFor(r)){lines=["My hands are full. I'd have to set something down."];r=null;
    if(!S.fullTold){S.fullTold=1;setTimeout(()=>coachSay('Tap something in your hands, then tap the ground to set it down.',document.querySelector('#dock [data-slot="R"]'),8000),BL.instant?0:900)}}
  else if(!r){lines=[pool(kind||'use')]}
  else{if(ctx&&ctx.verb=='use'&&ctx.item)flyOut(ctx.item,ctx.thing);
    const o=apply(r,ctx);lines=o.lines;progress=o.progress;if(r.big)CO.bigT=now();
    if(ctx&&ctx.verb&&DOING.includes(ctx.verb)&&gripOf(ctx.verb)=='ghost'&&S.habitDay!==S.day&&S.place!='d_end'){S.habitDay=S.day;S.grip.ghostUse=(S.grip.ghostUse||0)+1;lines.push(HABIT[(S.grip.ghostUse-1)%HABIT.length])}}
  if(ctx&&ctx.thing&&ctx.verb){S.vr[ctx.thing.id+':'+ctx.verb]=(S.vr[ctx.thing.id+':'+ctx.verb]||0)+1;if(r){const dk=ctx.thing.id+'|'+ctx.verb;S.did=S.did||{};if(!S.did[dk])S.did[dk]=S.day}warmCheck(ctx.thing)}
  if(ctx&&ctx.verb!='combine'&&S.undo)S.undo=null;
  if(progress){S.stuck[S.place]=0}else{S.stuck[S.place]=(S.stuck[S.place]||0)+1;if(S.stuck[S.place]%8==0)S.nudgeDue=1}
  foley(r,ctx,kind);
  if(lines.length)write(lines,{pen:r&&r.pen});
  if(ctx&&ctx.thing)pulseThing(ctx.thing,progress,!r);
  buzz(progress?[8,40,8]:!r?4:0);
  if(progress)coachProgress();
  for(const fn of HOOKS.act)call(fn,S,{...ctx,rule:r,kind});
  checkGhost();goalCheck();
  save();
  /* moves come after the words */
  if(r){
    if(r.page)setTimeout(()=>openPage(r.page),still()||BL.instant?0:Math.min(2600,400+lines.length*700));
    else if(r.world)enterWorld(r.world,ctx&&ctx.thing&&ctx.thing.at);
    else if(r.go){if(ctx&&ctx.thing&&ctx.thing.at)NAVDIR=ctx.thing.at[0]<650?-1:ctx.thing.at[0]>950?1:0;go(r.go)}
    else paint();
  }else paint();
  return r;
}
BL.act=name=>{try{HS.node(name,soundN(),S)}catch(e){}};

/* ================= places and things ================= */
const P=()=>PLACES[S.place]||{};
const goOf=t=>{const g=call(t.go,S);return g&&(PLACES[g]||g=='@rise'||PAGES[g])?g:null};
function thingsIn(pid){
  return Object.values(THINGS).filter(t=>{
    const here=t.roam?arr(call(t.roam.places,S)).includes(pid)&&(!t.roam.when||call(t.roam.when,S,pid)):t.place==pid;
    if(!here)return false;if(t.when&&!call(t.when,S))return false;
    if(t.go!=null&&!t.verbs&&!goOf(t))return false;  /* an exit to a place nobody has built yet stays hidden */
    return true})}
BL.thingsIn=p=>thingsIn(p||S.place).map(t=>t.id);
const textOf=(x,ctx)=>{const v=call(x,S,ctx);return v==null||v===''?[]:arr(v)};
function lookOf(t){
  const n=S.seen[t.id]||0;let L2=n?textOf(t.look2,t):[];
  let L=L2.length?L2:textOf(t.look,t);
  return L}
/* at most three words: the way on first, then the thing's verbs in their declared order (the most useful survive when
   there are more; tried ones are shown dimmer, never re-sorted), and the third place kept for Use or Give */
function petalsFor(t){
  const decl=Object.keys(t.verbs||{}).filter(v=>v!='go');let vs=decl.filter(v=>{const g=gripOf(v);return g!='hidden'&&g!='gone'});
  const score=v=>{const r=pick(t.verbs[v],{thing:t,verb:v});return (r&&!S.vr[t.id+':'+v]?0:1)*100+(BEING.includes(v)&&points()>=3?0:10)+decl.indexOf(v)};
  const u=useFor(t);
  const h=held().concat(carried()).filter(i=>(t.accepts||[]).includes(i)&&i!==u);
  /* the hold lesson, after three plain taps: a word that does the same as holding (it outranks Use for that while) */
  const leanNow=S.holdMiss>=3&&!taught('hold')&&!!(t.world&&PLACES[call(t.world,S)]||call(t.mat,S));
  const tail=leanNow?['lean']:u?['use']:h.length?['give']:[];
  const head=goOf(t)||(t.verbs&&t.verbs.go&&pick(t.verbs.go,{thing:t,verb:'go'}))?['go']:[];
  /* an unread sign comes first after the way on: noticing is the heart of the place */
  const rd=signOf(t)&&!vs.includes('read')?['read']:[];vs=vs.filter(v=>v!='read'||rd.length==0);
  const room=Math.max(0,3-head.length-rd.length-tail.length);
  const keep=vs.slice().sort((a,b)=>score(a)-score(b)).slice(0,room);vs=vs.filter(v=>keep.includes(v));
  return head.concat(rd,vs,tail).slice(0,3)}
/* the item the Use petal offers: one I carry that this thing has its own answer for (the lifted one first) */
function useFor(t){const u=t.use||{};const c=[SEL.id].concat(held(),carried()).filter((x,i,A)=>x&&A.indexOf(x)==i);
  return c.find(i=>u[i]!=null&&pick(u[i],{thing:t,item:i,verb:'use'}))||null}
const shortName=id=>String((ITEMS[id]||{}).name||id).replace(/^(the|a|an|some) /i,'');
const lcf=x=>String(x||'').replace(/^(The|A|An|My) /,m=>m.toLowerCase());
const VN={lean:'Look closer',take:'Take',open:'Open',make:'Make',ask:'Ask',listen:'Listen',stay:'Stay',soften:'Soften',release:'Let go',give:'Give',go:'Go',sleep:'Sleep'};
function verbName(t,v){const own=t.vname&&call(t.vname[v],S,t);if(own)return own;
  if(v=='use'){const i=useFor(t);return i?'Use '+shortName(i):'Use'}
  if(v=='give'){const i=held().concat(carried()).find(x=>(t.accepts||[]).includes(x));return i?'Give '+shortName(i):'Give'}
  if(v=='go'){const g=goOf(t);const w=g&&PLACES[g]&&plainOf(PLACES[g].where||'');return g=='@rise'?'Go back up':w?'Go to '+lcf(w):'Go'}
  if(v=='read'){const g=call(t.sign,S,t),d=SIGNS[g]||{};return plainOf(call(d.verb,S)||'')||'Look closer'}
  return VN[v]||(v.charAt(0).toUpperCase()+v.slice(1))}
BL.verbName=(id,v)=>THINGS[id]?verbName(THINGS[id],v):v;
BL.petals=id=>{const t=THINGS[id];return t?petalsFor(t):[]};

/* ================= reading the land: signs =================
   A thing may carry a sign (sign:'a_wind'); the region describes it once in signs:{a_wind:{glyph,note,verb}}. While it
   is unread the thing offers a Read word (named by the sign's verb, "Feel the wind"), and holding the thing reads it
   too. Reading runs the thing's read rule (its words), then the journal sketches the sign's glyph in the margin with
   its note, and the sign is kept (S.signs, the ribbon on the journal, the book). Any rule can also collect one with
   sign:'id'. Rules ask with if:BL.R.read('a_wind'). Glyphs are pencil marks in a 40 x 40 box. */
const GLYPHS={
  draft:'<path d="M5 12c5-4 9 4 14 0s9-4 14 0M5 21c5-4 9 4 14 0s9-4 14 0M5 30c5-4 9 4 14 0"/><path d="M33 27l3 3-3 3"/>',
  wind:'<path d="M4 15h20c5 0 5-7 0-7s-4 5-2 5"/><path d="M4 22h28c6 0 6 8 0 8s-5-5-2-5"/><path d="M4 29h12"/>',
  lichen:'<path d="M5 31c0-9 7-15 15-15s15 6 15 15z"/><path d="M11 20c2-2 4-1 5 0M19 17c2-1 4 0 5 1M27 20c1-1 3 0 3 2"/><path d="M5 31h30" stroke-dasharray="2 3"/>',
  rust:'<path d="M9 9L13 33H27L31 9"/><path d="M8 9h24"/><path d="M11 18c4 2 14 2 18 0" stroke-dasharray="3 2"/><path d="M15 24l1 2M22 26l1 1M25 22l1 2"/>',
  rain:'<path d="M20 6c4 7 8 11 8 16a8 8 0 0 1-16 0c0-5 4-9 8-16z"/><path d="M17 23v4M20 20v9M23 23v4"/>',
  tracks:'<path d="M13 32v-7M13 25l-5-6M13 25V16M13 25l5-6M13 25l0 4"/><path d="M27 22v-7M27 15l-5-6M27 15V6M27 15l5-6"/>',
  dusk:'<path d="M4 28h32"/><path d="M11 28a9 9 0 0 1 18 0"/><path d="M30 9l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/><path d="M8 34c2 1 4 1 6 0M22 34c2 1 4 1 6 0"/>',
  smoke:'<path d="M20 34c-5-4 5-7 0-11s5-7 0-11"/><path d="M14 36h12"/>',
  dew:'<path d="M8 34C14 26 20 18 30 8"/><path d="M24 20c2 3 3 4 3 6a3 3 0 0 1-6 0c0-2 1-3 3-6z"/>',
  warmth:'<path d="M12 32c-4-5 4-7 0-12s4-7 0-12M20 32c-4-5 4-7 0-12s4-7 0-12M28 32c-4-5 4-7 0-12s4-7 0-12"/>',
  birds:'<path d="M5 18c3-3 6-3 8 0 2-3 5-3 8 0M19 28c2-2 4-2 6 0 2-2 4-2 6 0"/>',
  moon:'<path d="M24 6a14 14 0 1 0 10 22A11 11 0 0 1 24 6z"/>',
  eye:'<path d="M4 20c5-7 10-10 16-10s11 3 16 10c-5 7-10 10-16 10S9 27 4 20z"/><circle cx="20" cy="20" r="4"/>',
  ear:'<path d="M14 30c-4-3-6-8-6-13a12 12 0 0 1 24 0c0 6-5 7-6 11s-2 6-6 6c-3 0-4-2-4-4"/><path d="M15 17a5 5 0 0 1 10 0c0 3-3 4-3 6"/>',
  flow:'<path d="M4 12c6-4 10 4 16 0s10-4 16 0M4 21c6-4 10 4 16 0s10-4 16 0M4 30c6-4 10 4 16 0s10-4 16 0"/><path d="M30 6l5 6-6 2"/>',
  squeeze:'<path d="M9 24c0-6 4-9 11-9s11 3 11 9-5 10-11 10S9 30 9 24z"/><path d="M14 15V9M20 14V6M26 15V9"/><path d="M13 27c3 2 11 2 14 0" stroke-dasharray="2 3"/>',
  halo:'<circle cx="20" cy="20" r="5"/><circle cx="20" cy="20" r="13" stroke-dasharray="3 3"/><path d="M4 34h32"/>',
  ripe:'<path d="M20 12c-7-3-14 2-13 10 1 9 7 13 13 11 6 2 12-2 13-11 1-8-6-13-13-10z"/><path d="M20 12c0-4 2-6 4-7M21 9c3-2 7-2 8 1-3 2-6 1-8-1z"/>',
  hand:'<path d="M12 33c-3-3-5-8-5-12l1-3c1-1 3 0 3 2v3V9c0-2 3-2 3 0v10V6c0-2 3-2 3 0v13V8c0-2 3-2 3 0v12-7c0-2 3-2 3 0v11c0 5-3 9-7 9h-4z"/>',
  hoof:'<path d="M12 8c-4 4-5 12-3 19 1 4 4 6 7 6l2-1V9c-2-1-4-2-6-1zM28 8c4 4 5 12 3 19-1 4-4 6-7 6l-2-1V9c2-1 4-2 6-1z"/>',
  feather:'<path d="M31 6C21 8 12 16 10 30l-3 5"/><path d="M31 6c1 10-5 20-17 23M26 9l-9 3M28 15l-11 4M25 22l-10 3"/>',
  crayon:'<path d="M8 30L26 12l5 5-18 18H8z"/><path d="M26 12l3-5 5 5-5 3"/><path d="M13 25l5 5"/>',
  circle:'<circle cx="20" cy="20" r="13"/><path d="M20 7v-3M20 36v-3"/>'};
BL.GLYPHS=GLYPHS;BL.SIGNS=SIGNS;
const glyphSvg=(g,cls)=>`<svg class="${cls||'gly'}" viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[g]||GLYPHS.eye}</g></svg>`;
/* the sign a thing carries now, if it is still unread (and its own when allows) */
function signOf(t){const g=call(t.sign,S,t);if(!g||!SIGNS[g]||S.signs.includes(g))return null;if(wxSign(g)&&!wxWarn())return null;return g}
BL.read=id=>!!S&&S.signs.includes(id);BL.signs=()=>S?S.signs.slice():[];
function signGot(g){if(S.signs.includes(g))return;S.signs.push(g);
  try{HS.scratch(6,1.3)}catch(e){}
  /* the glyph flies from the margin to the ribbon; the book opens only if the ribbon is tapped */
  setTimeout(()=>{signsUI(true);signFly(g);if(!S.taught.sign)teach('sign')},BL.instant?0:1600);
  for(const fn of HOOKS.read)call(fn,S,g)}
function signFly(g){if(still()||BL.instant)return;try{const sb=$('signsb'),from=[...document.querySelectorAll('#journal p.sign .gly')].pop();if(!sb||!from)return;
  const a=from.getBoundingClientRect(),b=sb.getBoundingClientRect();if(!a.width||!b.width)return;const d=document.createElement('div');d.className='gfly';d.innerHTML=glyphSvg((SIGNS[g]||{}).glyph);document.body.appendChild(d);
  d.animate([{transform:`translate3d(${a.left}px,${a.top}px,0) scale(1)`,opacity:.9},{transform:`translate3d(${b.right-30}px,${b.top+4}px,0) scale(.5)`,opacity:.2}],{duration:900,easing:'cubic-bezier(.4,0,.3,1)'}).onfinish=()=>d.remove();setTimeout(()=>d.remove(),1200)}catch(e){}}
function signsUI(fresh){const b=$('signsb');if(!b)return;const L=S.signs.filter(g=>SIGNS[g]);b.classList.toggle('on',L.length>0);
  b.innerHTML=L.map((g,i)=>glyphSvg(SIGNS[g].glyph,'gly'+(fresh&&i==L.length-1&&!still()?' new':''))).join('');
  b.setAttribute('aria-label',L.length?`Signs I have read: ${L.map(g=>plainOf(SIGNS[g].note||'')).join('; ')}. Open the journal at the signs.`:'Signs')}
/* ================= the journal hand (ported from story/index.html) ================= */
const TY={job:null,raf:0,skipAt:0};
const MARK=x=>{let h=String(x)
  .replace(/~~(.+?)~~/g,'<span class="hx-st">$1<i class="hx-sx" aria-hidden="true"></i></span>')
  .replace(/\{note:([^}]*)\}/g,'<span class="hx-note">$1</span>')
  .replace(/\{(fast|slow|drift)\}/g,'<span class="hx-$1">').replace(/\{\/(fast|slow|drift)\}/g,'</span>')
  .replace(/\{pause\}/g,'<span class="hx-pause"></span>');
  const open=(h.match(/<span/g)||[]).length,shut=(h.match(/<\/span>/g)||[]).length;
  if(shut>open){let k=shut-open;h=h.replace(/<\/span>(?![\s\S]*<span)/g,m=>k-->0?'':m)}
  return h+'</span>'.repeat(Math.max(0,open-shut))};
const plain=x=>String(x).replace(/~~(.+?)~~/g,'').replace(/\{note:([^}]*)\}/g,' ($1) ').replace(/\{\/?(fast|slow|drift|pause)\}/g,'').replace(/\s{2,}/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();
const NIB=`<svg viewBox="0 0 44 44"><path d="M2 42L7 33C14 22 26 10 42 2C36 14 24 28 11 37Z" fill="#efe3cb" fill-opacity=".72"/><path d="M7 33C14 22 26 10 42 2" stroke="#fff7e4" stroke-width=".7" fill="none" opacity=".7"/><path d="M2 42L9 34" stroke="#2a2030" stroke-width="2.2" stroke-linecap="round"/><circle cx="2.4" cy="41.6" r="1.7" style="fill:var(--wet)"/></svg>`;
function moveNib(job,c){const n=job.nib;if(!n)return;try{const a=c.getBoundingClientRect(),b=job.el.getBoundingClientRect();
  n.style.transform=`translate(${f(a.right-b.left)}px,${f(a.bottom-b.top-a.height*.24+(Math.random()-.5)*3)}px)`;n.classList.add('on')}catch(e){}}
function typeFinish(skipped){
  const j=TY.job;if(!j)return;TY.job=null;cancelAnimationFrame(TY.raf);
  for(const u of j.U){if(u.k=='c'||u.k=='note'||u.k=='blk')u.el.classList.add('on');else if(u.k=='strike')u.el.classList.add('x')}
  j.el.classList.remove('writing');j.el.removeAttribute('aria-busy');
  if(j.nib){const n=j.nib;n.classList.remove('on');setTimeout(()=>n.remove(),700)}
  if(j.spk)$('scene').classList.remove('spk');
  /* once the ink has dried, drop the per-letter animations: hundreds of finished clip-path fills keep the journal repainting */
  clearTimeout(TY.dryT);TY.dryT=setTimeout(()=>{if(TY.job)return;document.querySelectorAll('#journal p:not(.dried),#pmtext p:not(.dried)').forEach(p=>p.classList.add('dried'))},3200);
  if(j.done)j.done(!!skipped);
}
function inkSplit(e){
  const U=[],rnd=Math.random;
  e.querySelectorAll(':scope > p').forEach((p,pi)=>{
    if(pi)U.push({k:'para'});
    if(p.classList.contains('ess')||p.classList.contains('slip')||p.classList.contains('sign')||p.classList.contains('ask')){U.push({k:'blk',el:p});return}
    const ph=rnd()*6.3,say=p.classList.contains('say'),shake=p.classList.contains('shake');let idx=0,first=say;
    const split=t=>{
      const par=t.parentNode,pace=say?'say':par.closest('.hx-fast')?'fast':par.closest('.hx-slow')?'slow':'',drift=!!par.closest('.hx-drift'),fr=document.createDocumentFragment();
      for(const w of t.nodeValue.split(/(\s+)/)){if(!w)continue;
        if(/^\s+$/.test(w)){fr.appendChild(document.createTextNode(w));U.push({k:'gap'});continue}
        const ws=document.createElement('span');ws.className='w';const chars=[...w];
        chars.forEach((c,ci)=>{const g=document.createElement('span');g.className='c';g.textContent=c;idx++;
          const amp=(pace=='fast'?1.9:pace=='slow'?.6:pace=='say'?.5:1)*(shake?2.2:1),y=(Math.sin(idx*.37+ph)*.035+(rnd()-.5)*.03)*amp,r=pace=='say'?0:((rnd()-.5)*2.6+(pace=='fast'?-3:0))*amp;
          let st=`--y:${y.toFixed(3)}em;--r:${r.toFixed(2)}deg`+(pace=='say'?'':`;font-weight:${Math.round((pace=='slow'?610:pace=='fast'?410:470)+(rnd()-.5)*90)}`);
          if(pace&&pace!='say')st+=`;--d:${pace=='fast'?.12:.42}s`;
          if(drift)st+=`;--dx:${((rnd()-.5)*7).toFixed(1)}px;--dy:${((rnd()-.5)*6).toFixed(1)}px;--dr:${((rnd()-.5)*14).toFixed(0)}deg;--dd:${(7+rnd()*6).toFixed(1)}s;--dl:${(-rnd()*6).toFixed(1)}s`;
          g.style.cssText=st;
          if(!say&&ci==chars.length-1&&/[a-z]/i.test(c)&&rnd()<.13)g.classList.add('bl');
          ws.appendChild(g);U.push({k:'c',el:g,c,pace,w:ci?0:chars.length,first});first=false});
        fr.appendChild(ws)}
      par.replaceChild(fr,t)};
    const walk=node=>{for(const ch of [...node.childNodes]){
      if(ch.nodeType==3){if(ch.nodeValue)split(ch)}
      else if(ch.nodeType==1){
        if(ch.classList.contains('hx-pause')){U.push({k:'hold',ms:700});continue}
        if(ch.classList.contains('hx-sx')||ch.classList.contains('sr'))continue;
        if(ch.classList.contains('hx-note'))U.push({k:'note',el:ch});
        walk(ch);
        if(ch.classList.contains('hx-st'))U.push({k:'strike',el:ch})}}};
    walk(p);
  });
  e.querySelectorAll(':scope > button').forEach(b=>U.push({k:'blk',el:b}));
  return U;
}
function typeOut(e,done){
  typeFinish();
  e.classList.remove('writing','inked');
  if(still()||BL.instant){if(done)done(true);return}
  const U=inkSplit(e),job={el:e,U,done,nib:null,t0:now()};TY.job=job;
  if(!U.some(u=>u.k=='c'||u.k=='blk')){typeFinish();return}
  e.classList.add('writing','inked');e.setAttribute('aria-busy','true');
  const nib=document.createElement('span');nib.className='nib';nib.setAttribute('aria-hidden','true');nib.innerHTML=NIB;e.appendChild(nib);job.nib=nib;
  const total=U.filter(u=>u.k=='c').length,cps=Math.min(46,29*Math.sqrt(Math.max(1,total/400)));
  let i=0,budget=0,last=performance.now(),hold=0,lastScr=0;
  const step=nw=>{
    if(TY.job!==job)return;
    /* a long gap between frames (the page was hidden, the phone slept): the rest of the line is simply there */
    if(nw-last>1500){typeFinish(true);return}
    if(nw<hold){last=nw;TY.raf=requestAnimationFrame(step);return}
    budget+=Math.min(.1,(nw-last)/1000)*cps;last=nw;
    let lastC=null;
    while(i<U.length){
      const u=U[i];
      if(u.k=='c'){const cost=u.pace=='fast'?.45:u.pace=='slow'?2.1:u.pace=='say'?1.7:1;if(budget<cost)break;budget-=cost;
        u.el.classList.add('on');lastC=u.el;i++;
        if(u.first){try{HS.voice()}catch(_){}}
        if(u.w&&u.pace!='say'&&nw-lastScr>130){lastScr=nw;try{HS.scratch(u.w,u.pace=='slow'?1.3:u.pace=='fast'?.7:1)}catch(_){}}
        const nx=U[i],end=!nx||nx.k!='c';
        if(end&&'.!?'.includes(u.c)){hold=nw+(u.pace=='fast'?160:360);budget=0;break}
        if(end&&',;:'.includes(u.c)){hold=nw+(u.pace=='fast'?60:140);budget=0;break}
        continue}
      i++;
      if(u.k=='gap'){if(Math.random()<.16){hold=nw+40+Math.random()*90;budget=0;break}continue}
      if(u.k=='para'){hold=nw+420;budget=0;break}
      if(u.k=='hold'){hold=nw+u.ms;budget=0;break}
      if(u.k=='strike'){u.el.classList.add('x');hold=nw+560;budget=0;try{HS.scratch(7,1.5)}catch(_){}break}
      if(u.k=='note'){u.el.classList.add('on');hold=nw+320;budget=0;break}
      if(u.k=='blk'){u.el.classList.add('on');hold=nw+(u.el.tagName=='P'?700:200);budget=0;break}
    }
    if(lastC){const sp=lastC.parentNode.closest('.say');if(sp){if(job.nib)job.nib.classList.remove('on')}else moveNib(job,lastC);
      if(!!sp!==!!job.spk){job.spk=!!sp;$('scene').classList.toggle('spk',job.spk)}
      if(job.el.id=='pmtext'){const pm=$('pm'),b=lastC.getBoundingClientRect(),lim=innerHeight-70;if(b.bottom>lim)pm.scrollTop+=Math.ceil(b.bottom-lim)}else scrollJ()}
    if(i<U.length)TY.raf=requestAnimationFrame(step);else typeFinish();
  };
  TY.raf=requestAnimationFrame(step);
}
const hwp=(x,cls)=>`<p${cls?` class="${cls}"`:''}><span class="sr">${esc(plain(x))}</span><span class="hw" aria-hidden="true">${MARK(esc(x))}</span></p>`;
let SPK='';
const sayp=(x,who)=>{const v=HS.VISM[who]||{},ink=okc(v.ink||'#dcecff');return `<p class="say" style="--say:${ink}"><span class="sr">${esc(v.name?v.name+': ':'A voice: ')}${esc(plain(x))}</span><span class="hw" aria-hidden="true">${MARK(esc(x))}</span></p>`};
/* a line: string (the hand), {v} margin voice, {l} a found page or carving, {e} essentials slip, {say} a visitor, {slip} a print slip, {h} an entry head */
const fmt=(x,cls='')=>x==null||x===false||x===''?'':typeof x=='string'?hwp(x,cls):x.say!=null?sayp(x.say,x.who||SPK):x.l?hwp(x.l,'letter'):x.e?`<p class="ess"><b>The essentials.</b> ${esc(plain(x.e))}</p>`:x.slip?`<p class="slip">${esc(plain(x.slip))}</p>`:x.h?hwp(x.h,'head'):x.v?hwp(x.v,'voice'):x.sign?signp(x.sign):x.ask?askp(x.ask):x.ans?ansp(x.ans):'';
const plainOf=x=>typeof x=='string'?plain(x):x&&(x.say||x.l||x.e||x.slip||x.h||x.v)?plain(x.say||x.l||x.e||x.slip||x.h||x.v):x&&x.sign&&SIGNS[x.sign]?'Sign: '+plain(SIGNS[x.sign].note||''):x&&(x.ask||x.ans)&&QUESTIONS[x.ask||x.ans]?(x.ans?'Struck: ':'')+plain(call(QUESTIONS[x.ask||x.ans].q,S)||''):'';
/* a sign in the margin: the glyph sketched in pencil, and its few words */
const signp=g=>{const d=SIGNS[g]||{};return `<p class="sign"><span class="sr">${esc('Sign: '+plain(d.note||''))}</span>${glyphSvg(d.glyph)}<span class="sn" aria-hidden="true">${esc(plain(d.note||''))}</span></p>`};
const WRITTEN=[];
function scrollJ(){const j=$('journal');if(j)j.scrollTop=j.scrollHeight}
function dotOff(){document.querySelectorAll('#journal .pdot').forEach(d=>d.remove())}
function dotOn(){dotOff();const j=$('journal');const ps=j.querySelectorAll('p:not(.ess):not(.slip):not(.ghostp):not(.sign)');const p=ps[ps.length-1];if(p){const d=document.createElement('span');d.className='pdot';d.setAttribute('aria-hidden','true');(p.querySelector('.hw')||p).appendChild(d)}}
/* write lines into the journal. o.kind: 'act' (ink) | 'notice' (pencil) | 'head'; o.join forces a new paragraph off */
function write(lines,o={}){
  lines=arr(lines).filter(x=>x!=null&&x!==''&&x!==false);if(!lines.length&&!o.head)return null;
  const j=$('journal');dotOff();
  const t=now(),same=S.lastW.place==S.place&&t-S.lastW.t<40000&&!o.head;
  const cls=o.kind=='notice'?'pencil':o.pen=='shake'?'shake':'';
  let html='';
  if(o.head)html+=fmt({h:o.head});
  lines.forEach((x,i)=>{const c2=i==0&&same&&typeof x=='string'?(cls+' cont').trim():cls;
    html+=fmt(typeof x=='string'&&o.pen=='fast'?'{fast}'+x+'{/fast}':typeof x=='string'&&o.pen=='slow'?'{slow}'+x+'{/slow}':x,c2)});
  const ch=document.createElement('div');ch.className='chunk';ch.innerHTML=html;j.appendChild(ch);
  /* keep the page light: older chunks go to the book only */
  while(j.children.length>40)j.firstChild.remove();
  const day=S.day;
  if(o.head)S.log.push({d:day,h:o.head});
  lines.forEach(x=>{const p=plainOf(x);if(p){S.log.push(x&&x.sign?{d:day,t:p,k:'s',sg:x.sign}:x&&(x.ask||x.ans)?{d:day,t:p,k:x.ask?'q':'qa',q:x.ask||x.ans}:{d:day,t:p,k:o.kind=='notice'?'n':''});WRITTEN.push(typeof x=='string'?x:(x.say||x.l||x.e||x.slip||x.h||x.v))}});
  if(S.log.length>500)S.log.splice(0,S.log.length-500);
  S.lastW={place:S.place,t};
  scrollJ();
  typeOut(ch,()=>{dotOn();scrollJ();if(o.done)o.done()});
  return ch;
}
BL.write=(l,o)=>write(l,o);
BL.note=l=>write(arr(l).map(x=>typeof x=='string'?'{note:'+x+'}':x),{kind:'notice'});
function pulseLine(txt){const ps=[...document.querySelectorAll('#journal p')].reverse();const p=ps.find(x=>(x.querySelector('.sr')||{}).textContent==plain(txt));
  if(p){p.classList.remove('pulse');void p.offsetWidth;p.classList.add('pulse');p.scrollIntoView({block:'nearest'})}return !!p}
/* the ghost pencil: a faint line already on the page before the act it names */
function ghostLine(g){const line=typeof g=='string'?g:g.line;S.ghost={place:S.place,line,day:S.day,when:typeof g=='object'?g.when:null,inked:0};
  const ch=document.createElement('div');ch.className='chunk';ch.innerHTML=hwp(line,'ghostp');ch.firstChild.dataset.ghost='1';$('journal').appendChild(ch);scrollJ()}
const GHOSTW=[];
function checkGhost(){const g=S.ghost;if(!g||g.inked)return;let hit=false;
  if(typeof g.when=='function')hit=!!call(g.when,S);else if(g.whenFlag)hit=!!S[g.whenFlag];
  if(hit){g.inked=1;document.querySelectorAll('#journal p[data-ghost]').forEach(p=>p.classList.add('inked'))}}
BL.ghost=(line,when)=>{ghostLine({line});if(when)S.ghost.when=when};
const TRACE={soot:'#1b1714',mud:'#5a4632',flour:'#efe6d4',water:'#8fb8d8',milk:'#f4efe4',leaf:'#c9902c',snow:'#e8f0ff',hoof:'#3a2a20'};
function traces(){const el=$('traces');if(!el)return;el.innerHTML=(S.traces||[]).map(t=>{const c=TRACE[t]||'#888';
  return `<i style="background-image:url(&quot;data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><g fill='${c}'><ellipse cx='20' cy='21' rx='${t=='hoof'?7:12}' ry='${t=='hoof'?9:10}' opacity='.55'/><circle cx='12' cy='12' r='2.5' opacity='.4'/><circle cx='30' cy='28' r='1.8' opacity='.35'/></g>${t=='water'?`<circle cx='20' cy='20' r='13' fill='none' stroke='${c}' stroke-width='2' opacity='.6'/>`:''}</svg>`)}&quot;)" title="${esc(t)}"></i>`}).join('')}

/* ================= the picture ================= */
const PAN={x:0,y:0,w:0,min:0,v:0,raf:0};let NAVDIR=0;
let lastArt='',lastView=null,DLV=0;
const panEl=()=>$('pan');
const curSvg=()=>panEl().querySelector('.kb:not(.out) .cam > svg:not(.out)');
const curG=()=>{const s=curSvg();return s&&s.querySelector('g[aria-hidden]')};
function layoutPan(keep){
  const sc=$('scene'),W0=sc.clientWidth,H0=sc.clientHeight,pw=Math.max(W0,Math.round(H0*16/9));
  const cx=PAN.w?(-PAN.x+W0/2)/PAN.w:null;
  PAN.w=pw;PAN.W0=W0;PAN.H0=H0;PAN.min=Math.min(0,W0-pw);panEl().style.width=pw+'px';
  if(keep&&cx!=null)setPan(W0/2-cx*pw);else setPan(PAN.x)}
function setPan(x,ease){PAN.x=Math.max(PAN.min,Math.min(0,x));const p=panEl();setTimeout(coachPos,ease?600:0);
  /* camY: a place may lift its picture a little (art units), so what sits low stays clear of the journal */
  const cy=S&&!PM.on&&!S.mwv?Math.max(0,Math.min(120,+call(P().camY,S)||0)):0;PAN.y=-cy*PAN.w/1600;
  p.style.transition=ease&&!still()?'transform .55s cubic-bezier(.3,.6,.3,1)':'none';p.style.transform=`translate3d(${f(PAN.x)}px,${f(PAN.y)}px,0)`;
  if(G.d&&G.d.pan||ease)chipsSoon();else{cancelAnimationFrame(XL.raf);XL.raf=0;try{chips()}catch(e){}}if(ease&&!still())setTimeout(chipsSoon,580);
  clearTimeout(PAN.gt);PAN.gt=setTimeout(glints,ease?600:60)}
const artX=x=>x*PAN.w/1600;
function centerOn(x,ease){setPan(PAN.W0/2-artX(x),ease)}
function easeToThing(t){const sx=artX(t.at[0])+PAN.x;if(sx<PAN.W0/3||sx>PAN.W0*2/3)centerOn(t.at[0],true)}
function toArt(cx,cy){const s=curSvg();if(!s)return[800,450];try{const pt=s.createSVGPoint();pt.x=cx;pt.y=cy;const m=s.getScreenCTM().inverse();const q=pt.matrixTransform(m);return[q.x,q.y]}catch(e){return[800,450]}}
function toScreen(x,y){const s=curSvg();if(!s)return[0,0];try{const pt=s.createSVGPoint();pt.x=x;pt.y=y;const q=pt.matrixTransform(s.getScreenCTM());const r=$('scene').getBoundingClientRect();return[q.x-r.left,q.y-r.top]}catch(e){return[0,0]}}
function glints(){const g=$('glints');if(!g||!S)return;if(S.mwv||PM.on){g.innerHTML='';return}
  const l0=-PAN.x/PAN.w*1600,l1=(-PAN.x+PAN.W0)/PAN.w*1600;let L=0,Rr=0;
  for(const t of thingsIn(S.place)){if(S.seen[t.id])continue;if(t.at[0]<l0-10)L=1;else if(t.at[0]>l1+10)Rr=1}
  g.innerHTML=(L?'<i class="glint l"></i>':'')+(Rr?'<i class="glint r"></i>':'')}
/* the node the painters see: a place, a world, a page, or a material world */
function viewNode(){
  if(PM.on&&PM.n){const n=PM.n;const art=n.art&&n.art!='@here'&&ART[n.art]?n.art:placeArt();return{...n,art,k:PM.id,place:!(n.art&&n.art!='@here')}}
  if(S.mwv)return{art:S.mwv.depth>=3?'bl_tiny':'bl_mat',k:'bl_mat'+S.mwv.depth,dream:S.mwv.depth>=3?3:S.mwv.depth,dreamLayer:S.mwv.depth<3,mat:S.mwv.mat,depth:S.mwv.depth};
  const p=P();return{art:placeArt(),k:S.place,dream:p.dream,dreamLayer:p.dreamLayer,place:true,kind:p.kind,where:p.where}}
const placeArt=()=>{const a=call(P().art,S);return a&&ART[a]?a:'black'};
/* sound: what the kit's beds see */
function soundN(){const v=viewNode();const p=P();const n={art:v.art};if(!PM.on&&!S.mwv&&p.bed)n.bed=p.bed;return n}
let soundSeq=0;
function sound(fresh){try{HS.node(fresh?((PM.on?PM.id:S.mwv?'bl_mat':S.place)):'bl_refresh'+(++soundSeq),soundN(),S)}catch(e){}}
function pcap(body){
  /* particles: at most 20 moving specks on a phone, 40 on a wide screen; twinkles and flickers share a larger budget */
  const cap=innerWidth<500?20:40,P=/class="(mote|ffly|spark|emb|snow|leaf|dbio|mrise|steam|bokeh|mdr|abird|smk|breath)"/g;
  const n=(body.match(P)||[]).length;if(n>cap){let i=0,kept=0;body=body.replace(P,m=>{i++;if(kept<cap*i/n){kept++;return m}return'class="still"'})}
  /* twinkles, shimmers and sways (C12: the first class names it) share one budget, about 30 on a phone */
  const T=/class="(tw|shim|sway|tsw|mpulse|etw|flick|aflk|pulse)(\s[^"]*)?"/g,tc=innerWidth<500?30:90,m=(body.match(T)||[]).length;
  if(m>tc){let i=0,kept=0;body=body.replace(T,x=>{i++;if(kept<tc*i/m){kept++;return x}return'class="still"'})}
  const FL=/class="dflow"/g,nfl=(body.match(FL)||[]).length,fcap=innerWidth<500?12:24;
  if(nfl>fcap){let i=0,kept=0;body=body.replace(FL,x=>{i++;if(kept<fcap*i/nfl){kept++;return x}return''})}
  return body}
function thingsSvg(list,first){
  if(PM.on)return'';
  const hs=list.map((t,i)=>{const [x,y,rx,ry]=t.at,hx=Math.max(rx,50),hy=Math.max(ry,50);
    return `<g class="th${t.ringed&&call(t.ringed,S)?' ring':''}${S.seen[t.id]?' seen':''}${rx>150||ry>110?' big':''}" tabindex="0" role="button" aria-label="${esc(t.label||'Something')}" data-t="${esc(t.id)}"><ellipse class="hg" cx="${x}" cy="${y}" rx="${f(rx*1.35)}" ry="${f(ry*1.35)}" fill="url(#hg)" style="animation-delay:${f(i*.9%7)}s"/><ellipse class="hol" cx="${x}" cy="${y}" rx="${f(Math.max(rx,26)*1.12)}" ry="${f(Math.max(ry,22)*1.12)}" style="animation-delay:${f(i*.9%7)}s"/>${exitMark(t)}<ellipse class="hit" cx="${x}" cy="${y}" rx="${hx}" ry="${hy}"/></g>`}).join('');
  const sd=S.mwv?'':itemsHere(S.place).map(id=>{const v=S.items[id].at;const it=ITEMS[id]||{};
    return `<g class="th setd" tabindex="0" role="button" aria-label="${esc(it.name||id)}" data-i="${esc(id)}"><g transform="translate(${v[1]} ${v[2]}) scale(.85)">${iconOf(id)}</g><ellipse class="hit" cx="${v[1]}" cy="${v[2]}" rx="70" ry="70"/></g>`}).join('');
  return `<defs><radialGradient id="hg"><stop offset="0" stop-color="#ffe7bd" stop-opacity=".55"/><stop offset=".45" stop-color="#f0b458" stop-opacity=".22"/><stop offset="1" stop-color="#f0b458" stop-opacity="0"/></radialGradient></defs><g class="things${first?' first':''}">${hs}${sd}</g>`}
/* an exit: a soft arrow and the name of where it leads, printed, so the way on is never a guess */
function exitMark(t){return '';const g=goOf(t);if(!g)return '';const [x,y,rx,ry]=t.at;
  const name=g=='@rise'?'Back up':plainOf((PLACES[g]||{}).where||t.label||'');if(!name)return '';
  const dir=t.rise?'u':x<300?'l':x>1300?'r':y>800?'d':'u';
  const ax=dir=='l'?Math.max(40,x-rx*.2):dir=='r'?Math.min(1560,x+rx*.2):x;
  let ay=dir=='d'?Math.min(860,y+10):Math.max(70,y-ry-24);
  const ar=dir=='l'?'M14 -12L0 0L14 12':dir=='r'?'M-14 -12L0 0L-14 12':dir=='d'?'M-12 -7L0 5L12 -7':'M-12 7L0 -5L12 7';
  const ty=dir=='d'?ay-22:ay-18,anc=dir=='l'?'start':dir=='r'?'end':'middle',tx=dir=='l'?ax-6:dir=='r'?ax+6:ax;
  return `<g class="exm" aria-hidden="true"><path d="${ar}" transform="translate(${f(ax)} ${f(ay)})"/><text x="${f(Math.max(24,Math.min(1576,tx)))}" y="${f(ty)}" text-anchor="${anc}">${esc(name)}</text></g>`}
function drawsOf(list){return list.map(t=>t.draw?(call(t.draw,S,t)||''):'').join('')}
function paint(o){
  if(!S)return;const slow=!!(o&&o.slow);const n=viewNode();const pan=panEl();
  const pa=lastArt;lastArt=n.art;
  const list=S.mwv||PM.on?[]:thingsIn(S.place);
  const first=!S.mwv&&!PM.on&&list.length&&!S.seenPlace.includes(S.place);if(first)S.seenPlace.push(S.place);
  const jin=!!(S.jr&&S.jr.fresh),jout=!!(S.vis&&S.vis.ret);if(jin)S.jr.fresh=0;if(jout)S.vis.ret=0;
  const iris=MIC.has(n.art)&&!MIC.has(pa),zin=iris||jin,zout=jout||!!pa&&MIC.has(pa)&&!MIC.has(n.art)&&!jin;
  const zo=S.zo||[800,450],org=`${f(zo[0]/W*100)}% ${f(zo[1]/H*100)}%`;
  DL=HS.dreamOf(n,S);
  /* everyday places keep the storybook's quiet colour: the dream layer lives in small worlds, the material lens,
     pages that ask for it, and for a moment after an act that lifts it */
  const small=!!S.mwv||!!P().world||MIC.has(n.art)||!!(PM.on&&PM.n&&PM.n.dream)||!!S.jr;
  if(!small)DL=S.dl&&S.dl.n>0?Math.min(1,DL):0;
  DLV=DL;
  let art='';try{art=ART[n.art](S,n)}catch(e){console.warn('art',n.art,e);art=ART.black(S,{k:''})}
  let live='';try{live=LIVE[n.art]?LIVE[n.art](S,n):''}catch(e){console.warn('live',e)}
  let ai='';try{ai=air(n.art,art+live,S,n)}catch(e){}
  let dl='';const night=lum(CUR.sky[2])<.2;
  /* the honey rooms (kit): a round window, a shelf of ferments, a flat flame where something burns */
  let hl='';if(n.place&&!small)try{hl=HS.honey(n.art,S,{night})}catch(e){}
  if(DL&&n.dreamLayer!==false)try{let sp='';try{sp=HS.spaceOf(n.art)}catch(e){}if(MIC.has(n.art))sp='micro';
    const sm=art.match(/<ellipse cx="(-?[\d.]+)" cy="(-?[\d.]+)" rx="820" ry="280" fill="url\(#sun\)"/);
    dl=dream(DL,{seed:hash(n.art)%9973+1,space:sp||'out',night,sx:sm?+sm[1]:undefined,sy:sm?+sm[2]:undefined})}catch(e){console.warn('dream',e)}
  const sc=$('scene');sc.dataset.dream=DL;document.documentElement.dataset.dream=DL;
  /* for the light: what kind of place this is, and whether it is night or a small world (no warm key light there) */
  sc.dataset.kind=n.place&&!small?(P().kind||'out'):'other';sc.dataset.night=night?'1':'0';
  /* the homestead coming alive warms the outdoors toward honey, a little (blend.css reads --hw) */
  try{sc.style.setProperty('--hw',f(HS.warmth(S)))}catch(e){}
  try{document.documentElement.style.setProperty('--tint',MIC.has(n.art)?okc(MG):CUR.sky[1])}catch(e){}
  let vf='';try{vf=visLayer(n)}catch(e){console.warn('visitor',e)}
  const dr=n.place?drawsOf(list):'';
  let body=pcap(DDEFS+art+dr+hl+dl+live+vf+ai);
  pan.querySelectorAll('.out').forEach(x=>x.remove());
  const old=pan.querySelector('.kb:not(.out)'),calm=still()||!old,same=!calm&&n.art==pa&&!zin&&!zout;
  const cls=calm?(old||still()?'':'sfade'):zin?'zin':zout?'zout':same?'':'xin';
  const nav=NAVDIR;NAVDIR=0;
  const svg=`<svg class="${cls}" style="transform-origin:${zin||zout?org:'50% 55%'}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice"><g aria-hidden="true">${body}${iris&&!still()?IRIS:''}</g>${thingsSvg(list,first)}${visHit(n)}</svg>`;
  if((jin||jout)&&!still()){const fl=document.createElement('div');fl.className='jfl';fl.setAttribute('aria-hidden','true');fl.style.setProperty('--jx',org.split(' ')[0]);fl.style.setProperty('--jy',org.split(' ')[1]);sc.appendChild(fl);setTimeout(()=>fl.remove(),3000)}
  const lsh=sc.querySelector('.lsh');if(DL>=2&&!lsh)sc.insertAdjacentHTML('beforeend','<div class="lsh" aria-hidden="true"></div>');else if(DL<2&&lsh)lsh.remove();
  colour();
  if(calm){
    /* reduced motion: a plain cross fade, no slide and no zoom */
    if(old&&still()&&n.art!==pa){old.classList.add('out');old.setAttribute('aria-hidden','true');const nk=document.createElement('div');nk.className='kb';nk.innerHTML=`<div class="cam">${svg}</div>`;pan.insertBefore(nk,old);
      try{old.animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'}).onfinish=()=>old.remove()}catch(e){old.remove()}setTimeout(()=>old.remove(),800);after();return}
    pan.innerHTML=`<div class="kb"><div class="cam">${svg}</div></div>`;after();return}
  const cam=old.querySelector('.cam');
  if(same){const os=[...cam.children];cam.insertAdjacentHTML('afterbegin',svg);
    os.forEach(x=>{x.classList.add('out');x.setAttribute('aria-hidden','true');x.style.pointerEvents='none';
      try{x.animate([{opacity:1},{opacity:0}],{duration:slow?3200:700,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>x.remove()}catch(e){x.remove()}
      setTimeout(()=>x.remove(),slow?3700:1100)});after();return}
  const kt=getComputedStyle(old).transform,ct=getComputedStyle(cam).transform;
  /* the outgoing picture stops moving inside (its twinkles and flames), so the cross fade does not stutter */
  try{old.getAnimations({subtree:true}).forEach(a=>{try{a.pause()}catch(_){}})}catch(e){}
  old.style.animation='none';old.style.transform=kt=='none'?'':kt;cam.style.animation='none';cam.style.transform=ct=='none'?'':ct;old.style.willChange='opacity';
  old.classList.add('out');old.setAttribute('aria-hidden','true');
  const nk=document.createElement('div');nk.className='kb';nk.innerHTML=`<div class="sl"><div class="cam">${svg}</div></div>`;pan.insertBefore(nk,old);
  if(!zin&&!zout){
    /* walking: the new place slides in 24 px from the side of the exit taken, the old one out the other way */
    const dx=nav*24,sl=nk.firstChild;
    try{sl.animate([{opacity:0,transform:`translate3d(${dx}px,0,0)`},{opacity:1,transform:'none'}],{duration:900,easing:'cubic-bezier(.3,.6,.3,1)',fill:'backwards'});
      old.animate([{opacity:1,transform:kt=='none'?'none':kt},{opacity:0,transform:`translate3d(${-dx}px,0,0) `+(kt=='none'?'':kt)}],{duration:900,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>old.remove()}catch(e){old.remove()}
    setTimeout(()=>old.remove(),1300);after();return}
  const c0=ct=='none'?'':ct+' ';cam.style.transformOrigin=zin||zout?org:'50% 55%';
  const dur=zin||zout?1400:1300;
  try{cam.animate([{transform:c0||'none'},{transform:c0+(zin?'scale(5)':zout?'scale(.25)':'scale(1.06)')}],{duration:dur,easing:zin||zout?'cubic-bezier(.5,0,.75,.4)':'ease-in-out',fill:'forwards'});
    old.animate([{opacity:1},{opacity:0}],{duration:dur,easing:zin?'cubic-bezier(.6,0,.8,.6)':'ease-in-out',fill:'forwards'}).onfinish=()=>old.remove()}catch(e){old.remove()}
  setTimeout(()=>old.remove(),dur+400);after();
}
function after(){glints();dockUI();sitUI();whereUI();if(RHY.on)rhyPos()}
/* earned colour: a place that declares colored stays muted until it is true, then blooms once and stays */
function colour(){const pan=panEl(),p=P();if(PM.on&&PM.n&&PM.n.art&&PM.n.art!='@here'||S.mwv||p.colored==null){pan.classList.remove('muted','bloom');return}
  const ok=!!call(p.colored,S);
  if(!ok){pan.classList.add('muted');pan.classList.remove('bloom');return}
  pan.classList.remove('muted');if(!S.colored[S.place]){S.colored[S.place]=1;if(!still()){pan.classList.remove('bloom');void pan.offsetWidth;pan.classList.add('bloom');setTimeout(()=>pan.classList.remove('bloom'),2600)}}}
function whereUI(){const w=$('where');const t=PM.on||S.mwv||P().world?'':(P().where||'');if(w.textContent!==t){w.textContent=t;w.classList.add('on');clearTimeout(w._t);w._t=setTimeout(()=>w.classList.remove('on'),3000)}}
function ripple(x,y){if(still())return;const sc=$('scene'),r=sc.getBoundingClientRect();
  ['ripl','ripl r2'].forEach(c=>{const d=document.createElement('div');d.className=c;d.style.left=f(x-r.left)+'px';d.style.top=f(y-r.top)+'px';sc.appendChild(d);setTimeout(()=>d.remove(),1700)})}

/* ================= items: icons ================= */
const MATC={wood:['#8a6a48','#c9a57a'],stone:['#6f6c7a','#b8b4c8'],water:['#4a7aa8','#a8d0f0'],earth:['#5a4430','#9a7a58'],metal:['#7a5a40','#c08a5a'],fibre:['#c8bc98','#f0e8d0'],seed:['#6a5a30','#c0a860'],ash:['#6a6a6a','#c8c8c8'],alive:['#4a7a3a','#a0d080'],glass:['#5a8a9a','#c0e8f0']};
function iconOf(id){const it=ITEMS[id]||{};const v=it.icon?call(it.icon,S,S.items[id]&&S.items[id].st):null;if(v)return v;
  const [a,b]=MATC[it.mat]||MATC.stone;return `<ellipse cx="0" cy="6" rx="26" ry="18" fill="${a}"/><ellipse cx="-6" cy="0" rx="14" ry="8" fill="${b}" opacity=".5"/>`}
BL.iconOf=iconOf;
function dockUI(){
  document.querySelectorAll('#dock [data-slot]').forEach(b=>{const sl=b.dataset.slot,id=inSlot(sl);
    const key=(id||'')+':'+(id&&S.items[id].st||'')+(SEL.id&&SEL.id==id?':s':'');if(b._k===key)return;b._k=key;
    b.classList.toggle('empty',!id);b.classList.toggle('sel',!!id&&SEL.id==id);
    b.innerHTML=(id?`<svg viewBox="-50 -50 100 100" aria-hidden="true">${iconOf(id)}</svg>`:'')+(id&&(sl=='L'||sl=='R')?`<span class="hcap" aria-hidden="true">${esc(shortName(id))}</span>`:'');
    b.setAttribute('aria-label',(sl=='L'?'Left hand':sl=='R'?'Right hand':'Pack')+(id?': '+((ITEMS[id]||{}).name||id):', empty'))});
  canGlow();hpUI()}
/* 3.11: what a lifted thing could go to glows in the picture */
const canUse=(t,id)=>!!t&&(((t.accepts||[]).includes(id))||(t.use&&t.use[id]!=null&&!!pick(t.use[id],{thing:t,item:id,verb:'use'})));
function canGlow(){const id=SEL.id;document.querySelectorAll('#pan .th[data-t]').forEach(g=>g.classList.toggle('can',!!id&&canUse(THINGS[g.dataset.t],id)))}
/* 3.11 to 3.13: a lifted thing shows its few words above the hands: Turn it over (when it turns), Look, Set down; a
   second lifted thing that goes with it asks first, in the combo's own words; a thing just made can be pulled apart once */
const HP={combo:null};
function hpUI(){let el=$('hpetals');if(!el){el=document.createElement('div');el.id='hpetals';el.className='hpetals';$('app').appendChild(el)}
  const id=SEL.id;if(!id||!has(id)||PM.on){if(el.firstChild)el.innerHTML='';el.classList.remove('on');HP.combo=null;return}
  const it=ITEMS[id]||{};const L=[];
  if(HP.combo&&HP.combo.a==id&&has(HP.combo.b)){const c=HP.combo;L.push(['combo',call(c.c.ask,S)||`Put the ${shortName(c.a)} with the ${shortName(c.b)}`])}
  else{if(S.undo&&S.undo.make==id&&S.undo.acts==S.acts)L.push(['undo','Pull them apart']);
    if(it.turn)L.push(['turn','Turn it over']);L.push(['look','Look']);if(!S.mwv&&!P().world)L.push(['down','Set it down'])}
  const key=id+'|'+L.map(x=>x[0]+x[1]).join('|');if(el._k===key&&el.classList.contains('on'))return;el._k=key;
  el.innerHTML=L.slice(0,3).map(([v,w])=>`<button type="button" class="petal hp${v=='undo'?' ghost':''}" data-v="${v}">${esc(w)}</button>`).join('');
  const sl=at(id),b=document.querySelector(`#dock [data-slot="${sl}"]`),r=b?b.getBoundingClientRect():{left:innerWidth/2,width:0,top:innerHeight-80};
  el.classList.add('on');const w=el.offsetWidth;el.style.left=Math.max(8,Math.min(innerWidth-8-w,r.left+r.width/2-w/2))+'px';const et=r.top-el.offsetHeight-14;el.style.top=et+'px';
  const g=$('stag');if(g&&g.classList.contains('on'))g.style.top=Math.max(8,et-g.offsetHeight-8)+'px';
  el.onclick=e=>{const x=e.target.closest('button');if(!x)return;e.stopPropagation();try{HS.gesture()}catch(_){}buzz(6);hpDo(x.dataset.v)}}
function hpDo(v){const id=SEL.id;if(!id)return;const c=HP.combo;SEL.id=null;HP.combo=null;$('stag')&&$('stag').classList.remove('on');
  if(v=='combo'&&c){dockUI();if(!['L','R'].includes(at(c.a)))toHand(c.a);if(!['L','R'].includes(at(c.b)))toHand(c.b);combine(c.a,c.b);return}
  if(v=='undo'){dockUI();undoCombine();return}
  if(v=='turn'){dockUI();lookItem(id);return}
  if(v=='look'){dockUI();const it=ITEMS[id]||{};const L=textOf(it.look,S.items[id]&&S.items[id].st);S.acts++;write(L.length?L:["I look at "+(it.name||'it')+" in my hand."],{kind:'notice'});save();return}
  if(v=='down'){dockUI();const sr=$('scene').getBoundingClientRect();const [x,y]=toArt(sr.left+sr.width*(at(id)=='L'?.38:.62),sr.bottom-90);setDownHere(id,x,y);return}}
/* the one undo: the thing just made comes apart into what made it, until the next act */
function undoCombine(){const u=S.undo;if(!u||u.acts!==S.acts||!has(u.make))return false;const sl=at(u.make);drop(u.make);
  u.parts.forEach(([pid,st])=>{give(pid,st)});S.undo=null;S.acts++;write(["I pull them apart again. Nothing lost."],{kind:'notice'});dockUI();paint();save();return true}
BL.undo=undoCombine;

/* ================= gestures ================= */
const SEL={id:null};
const FAN={t:null,timer:0};
const G={d:null};
function closeFan(){FAN.t=null;clearTimeout(FAN.timer);const p=$('petals');p.querySelectorAll('.petal,.ptitle').forEach(x=>x.remove())}
function openFan(t,sx,sy){
  closeFan();const vs=petalsFor(t);if(!vs.length)return;FAN.t=t;
  const p=$('petals'),W0=$('scene').clientWidth,H0=$('scene').clientHeight;
  /* the thing's name, printed, and under it the words you can act with, in rows near the finger */
  const ti=document.createElement('button');ti.type='button';ti.className='ptitle';ti.textContent=plainOf(t.label||'');if(t.label)p.appendChild(ti);
  ti.onclick=e=>{e.stopPropagation();try{HS.gesture()}catch(_){}buzz(6);notice(t,sx,sy)};
  const bs=vs.map((v,i)=>{const b=document.createElement('button');b.type='button';b.className='petal'+(gripOf(v)=='ghost'?' ghost':'')+(S.vr[t.id+':'+v]&&!['go','use','give'].includes(v)?' tried':'')+(v=='give'?' give':'')+(v=='use'?' use':'')+(v=='go'?' go':'')+(v=='read'?' read':'');b.textContent=verbName(t,v);b.dataset.v=v;
    if(v=='read'){const d=SIGNS[call(t.sign,S,t)]||{};b.insertAdjacentHTML('afterbegin',glyphSvg(d.glyph,'pg'))}
    b.style.animationDelay=(i*40)+'ms';b.style.left='-999px';b.style.top='-999px';
    b.onclick=e=>{e.stopPropagation();try{HS.gesture()}catch(_){}buzz(6);verb(t.id,v)};p.appendChild(b);return b});
  const gap=8,maxW=W0-20,rows=[[]];let rw=0;
  bs.forEach(b=>{const w=b.offsetWidth;if(rows[rows.length-1].length&&rw+gap+w>maxW){rows.push([]);rw=0}rows[rows.length-1].push(b);rw+=(rw?gap:0)+w});
  const rh=46,total=rows.length*rh+(t.label?30:0);
  let top=sy-40-total;if(top<6)top=Math.min(H0-total-4,sy+44);top=Math.max(4,top);
  let y=top;if(t.label){const tw=ti.offsetWidth||120;ti.style.left=Math.max(tw/2+6,Math.min(W0-tw/2-6,sx))+'px';ti.style.top=(y+12)+'px';y+=30}
  rows.forEach(r=>{const w=r.reduce((a,b)=>a+b.offsetWidth,0)+gap*(r.length-1);let x=Math.max(10,Math.min(W0-10-w,sx-w/2));
    r.forEach(b=>{const bw=b.offsetWidth;b.style.left=(x+bw/2)+'px';b.style.top=(y+rh/2)+'px';x+=bw+gap});y+=rh});
  /* the words stay up while the guide is ringing one of them: the finger may be on its way */
  FAN.timer=setTimeout(function fanEnd(){const e=CO.tgt&&CO.tgt.el;if(e&&e.isConnected&&e.closest&&e.closest('#petals')&&$('coach').classList.contains('on')){FAN.timer=setTimeout(fanEnd,4000);return}closeFan()},9000)}
/* tap on a thing: notice it, and open the fan */
function notice(t,sx,sy){
  teach('tap');CO.flash=null;if(CO.step&&CO.step.t==t.id&&!S.seen[t.id])coachProgress();
  if(!taught('hold')){let cs=null;try{cs=stepNow()}catch(e){}if(cs&&cs.hold&&cs.t==t.id)S.holdMiss=(S.holdMiss||0)+1}buzz(6);
  const L=lookOf(t);S.seen[t.id]=(S.seen[t.id]||0)+1;warmCheck(t);
  if(t.mark!=null&&!S.marks.includes(t.mark))S.marks.push(t.mark);
  if(t.onLook){const r=pick(t.onLook,{thing:t});if(r)apply(r,{thing:t})}
  if(t.snd)try{const [nm,o]=Array.isArray(t.snd)?t.snd:[t.snd];HS.sfx(nm,o)}catch(_){}
  else try{HS.scratch(2,.6)}catch(_){}
  const key=L.map(plainOf).join('|');
  const extra=[];if(S.nudgeDue&&!STL.sitting){S.nudgeDue=0;const nd=nudge();if(nd)extra.push(nd)}
  if(L.length&&S.lastLook&&S.lastLook[t.id]===key&&!extra.length){pulseLine(L[L.length-1])}
  else if(L.length||extra.length){S.lastLook=S.lastLook||{};S.lastLook[t.id]=key;write(L.concat(extra),{kind:'notice'})}
  easeToThing(t);
  if(sx!=null)openFan(t,sx,sy);
  save()}
function nudge(){const list=[];thingsIn(S.place).forEach(t=>{const n=call(t.nudge,S);arr(n).forEach(x=>list.push(x))});
  const i=S.nudged[S.place]||0;if(i>=list.length)return null;S.nudged[S.place]=i+1;return list[i]}
function verb(id,v){const t=THINGS[id];if(!t)return;teach('petal');
  if(v=='use'){const it=useFor(t);if(it){useItem(it,id);return}}
  if(v=='go'){teach('walk');const g=goOf(t);NAVDIR=t.at[0]<650?-1:t.at[0]>950?1:0;const r=t.verbs&&t.verbs.go;if(r){doAct(r,{thing:t,verb:'go'},'go');return}
    S.acts++;closeFan();save();if(g=='@rise'){rise();return}go(g);return}
  if(v=='give'){const it=held().concat(carried()).find(i=>(t.accepts||[]).includes(i));if(it){useItem(it,id);return}}
  if(v=='lean'){lean(t);return}
  if(v=='read'){readThing(t);return}
  doAct((t.verbs||{})[v],{thing:t,verb:v},v)}
/* reading a sign: the thing's read rule (or the sign's own words), then the glyph in the margin */
function readThing(t){const g=signOf(t);teach('read');
  if(!g){doAct((t.verbs||{}).read||{say:lookOf(t)},{thing:t,verb:'read'},'read');return}
  const d=SIGNS[g]||{};const own=pick(t.read!=null?t.read:d.read,{thing:t,verb:'read'});
  const r={hint:true,...(own||{say:d.say||lookOf(t)}),sign:[g].concat(arr(own&&own.sign)),if:null};S.ways.watch=(S.ways.watch||0)+1;
  doAct(r,{thing:t,verb:'read'},'read')}
function useItem(item,id){const t=THINGS[id];if(!t)return;if(!has(item))return;toHand(item);S.nUse=(S.nUse||0)+1;teach('use');
  const u=t.use||{};doAct(u[item]!=null?u[item]:u['*'],{thing:t,item,verb:'use'},'use')}
function combine(a,b){if(a==b)return;S.nUse=(S.nUse||0)+1;teach('combo');const c=COMBOS.find(x=>(x.a==a&&x.b==b)||(x.a==b&&x.b==a));
  const r=c?{...c,take:c.keep?c.take:[].concat(c.take||[],c.a,c.b).filter((x,i,A)=>A.indexOf(x)==i&&x!=c.keepA&&!(arr(c.keepItems).includes(x)))}:null;
  if(r&&c.make){const sl=at(a);const fx=r.fx;r.fx=(s,ctx)=>{give(c.make);if(sl&&(sl=='L'||sl=='R')&&S.items[c.make]){const cur=at(c.make);if(cur!=sl&&!inSlot(sl))S.items[c.make].at=sl}if(fx)fx(s,ctx)};delete r.make}
  if(r)flyMeet(a,b);const parts=[[a,BL.st(a)],[b,BL.st(b)]];const made=c&&c.make;
  const done=doAct(r,{item:a,with:b,verb:'combine'},'combine');
  if(done&&made&&has(made)&&!has(a)&&!has(b)&&!c.noUndo)S.undo={make:made,parts,acts:S.acts};else S.undo=null;dockUI()}
BL.combine=combine;
function lookItem(id){const it=ITEMS[id]||{};S.acts++;
  const r=pick(it.turn,{item:id});if(r){teach('turn');doAct(r,{item:id,verb:'turn'},'use');return}
  const L=textOf(it.look,S.items[id]&&S.items[id].st);write(L.length?L:["I turn "+(it.name||'it')+" over in my hand."],{kind:'notice'});save()}
function stow(id,sl){const cur=inSlot(sl);const from=at(id);if(cur)S.items[cur].at=from;S.items[id].at=sl;dockUI();save()}
function setDownHere(id,x,y){if(S.mwv)return;setDown(id,S.place,x,Math.max(560,y));const it=ITEMS[id]||{};S.acts++;
  write([P().kind=='room'?`I set ${it.name||'it'} down.`:`I set ${it.name||'it'} down on the ground.`],{});
  try{HS.sfx(THUD[it.mat]||'soft_1',{v:.08,w:.3})}catch(e){}buzz(6);
  for(const fn of HOOKS.act)call(fn,S,{item:id,verb:'setdown',kind:'setdown'});
  paint();save()}
function pickUp(id){const was=S.items[id]&&Array.isArray(S.items[id].at)?S.items[id].at:null;if(!give(id)){write(["My hands are full. I'd have to set something down."]);return}S.acts++;write([`I pick up ${(ITEMS[id]||{}).name||'it'} again.`],{kind:'notice'});
  try{HS.sfx(FOLEY[(ITEMS[id]||{}).mat]||'cloth_1',{v:.1,w:.3})}catch(e){}flyIn(id,was?{at:[was[1],was[2]]}:null);paint();save()}
function thingAt(cx,cy){const el=document.elementFromPoint(cx,cy);if(!el)return null;
  const v=el.closest&&el.closest('.vhs');if(v)return{vis:1};
  const g=el.closest&&el.closest('.th');if(!g)return null;if(g.dataset.i)return{item:g.dataset.i};
  /* hit areas overlap where small things sit close (the bucket over the padlock): take the thing whose own shape is nearest the finger */
  let best=THINGS[g.dataset.t],bd=Infinity;
  try{const [ax,ay]=toArt(cx,cy);const seen=new Set();
    for(const e of document.elementsFromPoint(cx,cy)){const h=e.closest&&e.closest('.th');if(!h||seen.has(h)||!h.dataset.t||h.closest('.out'))continue;seen.add(h);
      const t=THINGS[h.dataset.t];if(!t)continue;const [x,y,rx,ry]=t.at;const d=((ax-x)/Math.max(rx,20))**2+((ay-y)/Math.max(ry,20))**2;if(d<bd){bd=d;best=t}}}catch(e){}
  return{t:best}}
/* the ring is a promise: a tap inside it (or where it stood a moment ago, while the picture turned) is a tap on what it rings */
function ringedAt(cx,cy){const c=$('coach');if(!c||!c.classList.contains('on')||!CO.tgt||!CO.tgt.t||!CO.tgt.t.id)return null;const t=THINGS[CO.tgt.t.id];
  if(!t||!thingsIn(S.place).includes(t))return null;const t0=now();
  const hit=q=>q&&q.w&&((cx-q.x)/(q.w/2))**2+((cy-q.y)/((q.h||q.w)/2))**2<=1;
  return hit(CO.rc)||(CO.rch||[]).some(q=>q.id===t.id&&t0-q.t<900&&hit(q))?t:null}
function tapAt(cx,cy){
  let h=thingAt(cx,cy);if(!h||(!h.t&&!h.vis&&!h.item)){const rt=ringedAt(cx,cy);if(rt)h={t:rt}}
  /* told to drag the picture, a finger that only taps the ground turns it for you (and never drops what it holds) */
  if(!h&&CO.panWait&&now()<CO.panWait.until&&!S.mwv){const t=CO.panWait.t;CO.panWait=null;PAN.userT=0;ringInView(t);ripple(cx,cy);return}const r=$('scene').getBoundingClientRect(),sx=cx-r.left,sy=cy-r.top;
  ripple(cx,cy);
  if(S.mwv){rise();return}
  if(FAN.t&&(!h||!h.t||h.t!==FAN.t)){closeFan();if(!h)return}
  if(h&&h.vis){openTalk();return}
  if(SEL.id){const id=SEL.id;SEL.id=null;dockUI();
    if(h&&h.t){useItem(id,h.t.id);return}
    if(!h){const [x,y]=toArt(cx,cy);setDownHere(id,x,y);return}}
  if(h&&h.item){const id=h.item;const it=ITEMS[id]||{};write(textOf(it.look,S.items[id].st).slice(0,1).concat([]),{kind:'notice'});pickUp(id);return}
  if(h&&h.t){notice(h.t,sx,sy);return}
  /* empty ground */
  const g=P().ground;if(g){const rr=pick(g,{});if(rr){const o=apply(rr,{});write(o.lines,{kind:'notice'});save()}}
}
function holdDone(h,cx,cy){
  if(S.mwv){if(S.mwv.depth<3)deeper();else rise();return}
  if(h&&h.t){if(signOf(h.t)){readThing(h.t);return}lean(h.t);return}
  if(P().world&&!h){rise();return}
  sitDown();
}
const scene=()=>$('scene');
/* the finger's first touch: a small dim ring at once, that becomes the ripple on release (or goes, if it was a drag) */
function pressOn(x,y){if(still())return;pressOff();const d=document.createElement('div');d.className='press';d.style.left=f(x)+'px';d.style.top=f(y)+'px';$('scene').appendChild(d)}
function pressOff(){$('scene').querySelectorAll('.press').forEach(d=>{d.classList.add('off');setTimeout(()=>d.remove(),250)})}
function ringAt(x,y,ground){let r=$('scene').querySelector('.hring');if(!r){r=document.createElement('div');r.className='hring';r.innerHTML='<svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="34"/></svg>';$('scene').appendChild(r)}
  r.style.left=x+'px';r.style.top=y+'px';r.classList.toggle('ground',!!ground);r.classList.remove('fill');void r.offsetWidth;r.classList.add('on','fill');return r}
function ringOff(){const r=$('scene').querySelector('.hring');if(r)r.classList.remove('on','fill')}
function bindScene(){
  const sc=scene();
  sc.addEventListener('pointerdown',e=>{
    if(e.target.closest('.petal')||e.target.closest('.ptitle')||e.target.closest('.rtag')||e.target.closest('.where')||e.target.closest('.xchip')||e.target.closest('.redge'))return;
    if(PM.on||PD.on)return;
    try{HS.gesture()}catch(_){}
    if(STL.sitting&&!RHY.on)sitStop();
    if(RHY.on){e.preventDefault();rhyBeat(e);return}
    const h=thingAt(e.clientX,e.clientY);const r=sc.getBoundingClientRect();
    G.d={x:e.clientX,y:e.clientY,t:performance.now(),h,moved:false,pan:false,px:PAN.x,held:false,vx:0,lx:e.clientX,lt:performance.now(),pid:e.pointerId};
    pressOn(e.clientX-r.left,e.clientY-r.top);
    try{sc.setPointerCapture(e.pointerId)}catch(_){}
    G.d.ht=setTimeout(()=>{if(!G.d||G.d.moved)return;G.d.held=true;closeFan();pressOff();ringAt(G.d.x-r.left,G.d.y-r.top,!(h&&h.t));
      G.d.ft=setTimeout(()=>{if(!G.d||!G.d.held)return;const d=G.d;G.d=null;ringOff();buzz(15);holdDone(d.h,d.x,d.y)},800)},500)});
  sc.addEventListener('pointermove',e=>{const d=G.d;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;
    if(!d.moved&&Math.hypot(dx,dy)>10){d.moved=true;clearTimeout(d.ht);pressOff();if(d.held){clearTimeout(d.ft);d.held=false;ringOff()}if(Math.abs(dx)>Math.abs(dy))d.pan=true}
    if(d.pan){PAN.userT=now();if(!taught('pan'))teach('pan');const t=performance.now();d.vx=(e.clientX-d.lx)/Math.max(1,t-d.lt);d.lx=e.clientX;d.lt=t;setPan(d.px+dx);closeFan()}});
  const up=e=>{const d=G.d;if(!d)return;G.d=null;clearTimeout(d.ht);clearTimeout(d.ft);pressOff();
    if(d.held){ringOff();return}
    if(d.pan){let v=d.vx*16;const stepI=()=>{v*=.9;if(Math.abs(v)<.5)return;setPan(PAN.x+v);PAN.raf=requestAnimationFrame(stepI)};if(!still())stepI();return}
    if(!d.moved&&e.type=='pointerup')tapAt(d.x,d.y)};
  sc.addEventListener('pointerup',up);sc.addEventListener('pointercancel',up);
  sc.addEventListener('keydown',e=>{if(e.key!='Enter'&&e.key!=' ')return;const g=e.target.closest&&e.target.closest('.th');if(!g)return;e.preventDefault();
    const b=(g.querySelector('.hit')||g).getBoundingClientRect();tapAt(b.left+b.width/2,b.top+b.height/2)});
  $('where').onclick=e=>{e.stopPropagation();openBook('places')};
}
/* the dock: drag from a hand to use, combine, stow or set down; or tap to lift (the tap-only path) */
function bindDock(){
  const dock=$('dock');let D=null,ghost=null;
  dock.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-slot]');if(!b)return;try{HS.gesture()}catch(_){}if(STL.sitting)sitStop();
    const id=inSlot(b.dataset.slot);D={b,sl:b.dataset.slot,id,x:e.clientX,y:e.clientY,moved:false};try{b.setPointerCapture(e.pointerId)}catch(_){}});
  dock.addEventListener('pointermove',e=>{if(!D||!D.id)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;
    if(!D.moved&&Math.hypot(dx,dy)>8){D.moved=true;closeFan();ghost=document.createElement('div');ghost.className='dragghost';ghost.innerHTML=`<svg viewBox="-50 -50 100 100">${iconOf(D.id)}</svg>`;document.body.appendChild(ghost);DRAG.on=true}
    if(D.moved&&ghost){ghost.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0)`;
      document.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'));const el=document.elementFromPoint(e.clientX,e.clientY);const s=el&&el.closest&&el.closest('[data-slot]');if(s&&s!==D.b)s.classList.add('drop')}});
  const end=e=>{if(!D)return;const d=D;D=null;DRAG.on=false;if(ghost){ghost.remove();ghost=null}document.querySelectorAll('.drop').forEach(x=>x.classList.remove('drop'));
    if(e.type=='pointercancel')return;
    if(!d.moved){slotTap(d.sl);return}
    const el=document.elementFromPoint(e.clientX,e.clientY);if(!el)return;
    const s=el.closest&&el.closest('[data-slot]');
    if(s){const sl=s.dataset.slot;if(sl==d.sl)return;const other=inSlot(sl);
      if(other&&(sl=='L'||sl=='R')&&(d.sl=='L'||d.sl=='R')){combine(d.id,other);return}
      if(other&&(sl=='L'||sl=='R')){toHand(d.id);combine(d.id,other);return}
      stow(d.id,sl);return}
    if(el.closest&&el.closest('#scene')&&!PM.on){if(S.mwv)return;const h=thingAt(e.clientX,e.clientY);
      if(h&&h.t){useItem(d.id,h.t.id);return}
      if(!h){const [x,y]=toArt(e.clientX,e.clientY);setDownHere(d.id,x,y)}}};
  dock.addEventListener('pointerup',end);dock.addEventListener('pointercancel',end);
  $('sitb').onclick=e=>{e.stopPropagation();try{HS.gesture()}catch(_){}if(STL.sitting)sitStop();else sitDown()};
}
const DRAG={on:false};
function slotTap(sl){const id=inSlot(sl);slotTag(sl,id,SEL.id);
  if(SEL.id){const s=SEL.id;SEL.id=null;
    if(s==id){dockUI();lookItem(id);return}
    const cmbo=id&&COMBOS.find(x=>(x.a==s&&x.b==id)||(x.a==id&&x.b==s)),cmb=!!cmbo;
    if(cmbo&&!BL.instant){SEL.id=s;HP.combo={a:s,b:id,c:cmbo};dockUI();return}
    if(id&&(sl=='L'||sl=='R'||cmb)){dockUI();if(!['L','R'].includes(at(s)))toHand(s);if(!['L','R'].includes(at(id)))toHand(id);combine(s,id);return}
    if(!id||sl.startsWith('P')){stow(s,sl);return}
    dockUI();return}
  if(id){SEL.id=id;HP.combo=null;closeFan();dockUI();buzz(6);try{HS.sfx('cloth_1',{v:.05,w:.2})}catch(e){}}}

/* ================= stillness, sitting and visitors (ported) ================= */
const ST_FIRST=18,ST_GAP=40,ST_SIT_FIRST=6,ST_SIT_GAP=26,ST_MAX=3,ST_SIT=20;
const STL={idle:0,next:ST_FIRST,m:0,page:'',sitting:false};
const stl=()=>{const t=S.stl=S.stl||{};t.p=t.p||{};t.t=t.t||0;t.sm=t.sm||[];t.gl=t.gl||[];t.sits=t.sits||0;return t};
const stillKey=()=>S.mwv?'bl_mat':S.place;
const stillOf=(s,a)=>{const t=(s&&s.stl)||{};return Math.round(((t.p||{})[a]||0)+(t.t||0)/4)};
BL.stillOf=a=>stillOf(S,a||stillKey());
function canSit(){if(!S||PM.on||PD.on||FAN.t||DRAG.on||RHY.on||G.d)return false;if(S.mwv)return true;return P().sit!==false}
const LIFE={
  out:["An ant climbs my boot, crosses the laces and goes down the other side. I am a hill now, apparently.",
    "The grass by my hand starts up its small sounds again. They had stopped for me. Now they don't bother.",
    "A beetle walks the length of a stem, stops at the top, and opens its back into wings.",
    "A spider has started a thread from my knee to the nearest stalk. I try not to need my knee."],
  night:["Something small moves in the grass and stops. Moves. Stops. It is checking whether I am a stone. I am doing my best.",
    "A moth lands on the back of my hand, soft as ash, and stays.",
    "Close by, a cricket I had not heard starts up again, as if I had been let in on something."],
  room:["A spider lets herself down from the beam on one thread and hangs at the height of my eyes, considering.",
    "In the quiet the house starts its own small talk: a tick in the wall, a mouse somewhere, a board settling.",
    "A fly walks a slow circle on the table, washing its face. Neither of us is in a hurry."],
  barn:["A mouse comes out from under the manger, looks at me, and decides I am furniture.",
    "Over my head the swallows start coming and going again, in and out of the dark."],
  cellar:["Somewhere two jars away a cricket starts up, and the dark gets a little bigger and a little kinder."],
  micro:["Nothing here hurries. I stop trying to.","Everything keeps moving, very slowly, around the place where I am not."]
};
const SITL=["I sit down where I am.","I sit. Nothing needs me for a while.","I stay where I am and let my breath slow down."];
function lifeLine(){const p=P();const own=arr(call(p.life,S));const t=stl();
  for(const x of own){const id=S.place+':'+plainOf(x);if(!t.gl.includes(id)){t.gl.push(id);return x}}
  const sp=S.mwv?'micro':p.kind||'out';const night=lum(CUR.sky[2])<.2;const key=sp=='out'?(night?'night':'out'):LIFE[sp]?sp:'room',L=LIFE[key];
  for(let i=0;i<L.length;i++){const j=(i+(t.sits|0)+t.sm.length)%L.length,id=key+j;if(!t.gl.includes(id)){t.gl.push(id);return L[j]}}return null}
function smallLife(){const t=stl(),k=stillKey();
  for(const fn of HOOKS.still){const r=call(fn,S,P());if(r){if(r!==true)write(arr(r),{kind:'notice'});return true}}
  if(t.sm.includes(k))return false;t.sm.push(k);
  const L=lifeLine();if(!L)return false;write([L],{kind:'notice'});
  const g=curG();if(g&&!still()&&(BL.season(S)=='summer'))g.insertAdjacentHTML('beforeend',`<g opacity=".7">${LDEF}${ffly(hash(k)%997,500,1100,700,860,3)}</g>`);
  return true}
const vWhere=(v)=>{const w=v.where;const n={art:placeArt(),k:S.place};if(typeof w=='function')return !!call(w,S,n);return arr(w).some(x=>x==n.art||x==S.place)};
function pickVisitor(){if(S.mwv||P().world)return null;const sc=stillOf(S,S.place)+stillOf(S,placeArt())-Math.round((S.stl.t||0)/4),met=S.met||{},seen=S.vseen||{};
  const L=HS.VIS.filter(v=>{try{return vWhere(v)&&(v.again||!met[v.id])&&(seen[v.id]||0)<(v.tries||3)&&sc>=(v.stillness!=null?v.stillness:45)&&(!v.when||v.when(S,{art:placeArt(),k:S.place}))}catch(e){return false}});
  if(!L.length)return null;let tot=L.reduce((a,v)=>a+Math.max(0,v.weight!=null?v.weight:1),0),x=Math.random()*tot;
  for(const v of L){x-=Math.max(0,v.weight!=null?v.weight:1);if(x<=0)return v}return L[L.length-1]}
const atOf=(v,n)=>{let a=v&&v.at;if(typeof a=='function')a=a(S,n);else if(a&&!Array.isArray(a)&&a.x==null)a=a[n.art]||a[n.k]||a[S.place]||a.default;
  a=a||[1150,770,1];return Array.isArray(a)?{x:a[0],y:a[1],s:a[2]||1,flip:!!a[3],pose:a[4]}:{s:1,...a}};
function figMarkup(v,a,phase,n){
  const ink=okc(v.ink||'#dcecff'),gl=v.glow||[0,-40,70];
  let fig='';try{fig=v.figure(S,{pose:a.pose,phase,art:n.art,k:n.k})||''}catch(e){console.warn('visitor figure',v.id,e)}
  const gd=`<defs><radialGradient id="vg${ink.slice(1)}"><stop offset="0" stop-color="${ink}" stop-opacity=".55"/><stop offset=".4" stop-color="${ink}" stop-opacity=".16"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient></defs>`;
  const glow=`<circle class="vsp" cx="${gl[0]}" cy="${gl[1]}" r="${gl[2]}" fill="url(#vg${ink.slice(1)})"/>`;
  const style=phase=='leave'?(v.leave||v.arrive||'mist'):(v.arrive||'mist');
  let inner=glow+fig,pre='';
  if(phase!='here'&&typeof style=='function'){try{return `<g class="vis" data-v="${esc(v.id)}">${style(phase,`<g transform="translate(${f(a.x)} ${f(a.y)}) scale(${f(a.flip?-a.s:a.s)} ${f(a.s)})">${gd}${inner}</g>`,a,S)}</g>`}catch(e){}}
  if(phase!='here'){
    if(style=='mist')pre=`<ellipse class="vmist" cx="${gl[0]}" cy="-8" rx="${f(gl[2]*1.7)}" ry="${f(gl[2]*.5)}" fill="url(#vg${ink.slice(1)})"/>`;
    if(style=='glow')pre=`<circle class="vglo" cx="${gl[0]}" cy="${gl[1]}" r="${f(gl[2]*1.3)}" fill="url(#vg${ink.slice(1)})"/>`;
    if(style=='water')pre=[0,.8,1.6].map(d=>`<ellipse class="vrip" cx="0" cy="0" rx="${f(gl[2])}" ry="${f(gl[2]*.18)}" fill="none" stroke="${ink}" stroke-width="2" style="animation-delay:${d}s"/>`).join('');
    if(style=='fly'){let fl='';try{fl=v.figure(S,{pose:'fly',phase,art:n.art,k:n.k})||''}catch(e){}inner=`<g class="vland">${inner}</g><g class="vflyb">${fl}</g>`}}
  const wc=phase=='here'?'':` class="${phase=='leave'?'vl vl-':'va va-'}${style}"`;
  return `<g class="vis" data-v="${esc(v.id)}" transform="translate(${f(a.x)} ${f(a.y)}) scale(${f(a.flip?-a.s:a.s)} ${f(a.s)})">${gd}${pre}<g${wc}>${inner}</g></g>`}
function visLayer(n){const v=S.vis&&HS.VISM[S.vis.id];if(!v)return '';
  if(n.figure)return figMarkup(v,atOf({at:n.figure},n),'here',n);
  if(S.jr||!n.place&&!(PM.on&&PM.n&&(PM.n.art=='@here'||!PM.n.art))||S.vis.place!==S.place||S.mwv)return '';
  return figMarkup(v,atOf(v,n),S.vis.ph=='leave'?'leave':'here',n)}
function visHit(n){const v=S.vis&&HS.VISM[S.vis.id];if(!v||!v.talk||PM.on||S.jr||S.mwv||S.vis.place!==S.place||S.vis.ph=='leave')return '';
  const a=atOf(v,n),gl=v.glow||[0,-40,70];
  return `<g class="hs vhs" tabindex="0" role="button" aria-label="${esc(v.invite||'Stay with them')}"><ellipse class="hit" cx="${f(a.x+gl[0]*a.s)}" cy="${f(a.y+gl[1]*a.s)}" rx="${f(Math.max(80,gl[2]*a.s))}" ry="${f(Math.max(80,gl[2]*a.s*1.1))}" fill="#000" fill-opacity="0" pointer-events="all"/></g>`}
function arrive(v){const n={art:placeArt(),k:S.place,place:true};
  S.vis={id:v.id,place:S.place,art:n.art,ph:'arrive'};S.hereArt=n.art;S.vseen[v.id]=(S.vseen[v.id]||0)+1;
  CO.hold=now()+5000;coachHide();try{const a=atOf(v,n),sx=artX(a.x)+PAN.x;if(sx<PAN.W0*.2||sx>PAN.W0*.8)centerOn(a.x,true)}catch(e){}
  const g=curG();if(g){g.insertAdjacentHTML('beforeend',figMarkup(v,atOf(v,n),'arrive',n));const h=visHit(n);if(h)g.ownerSVGElement.insertAdjacentHTML('beforeend',h)}
  S.vis.ph='here';
  try{if(v.sound)HS.sfx(v.sound);setTimeout(()=>{try{HS.voice(.01)}catch(e){}},1600)}catch(e){}
  let t=v.notice;try{t=typeof t=='function'?t(S,n):t}catch(e){t=null}
  const ch=write(arr(t||"Someone has come, and is staying a while."),{kind:'notice'});
  if(ch&&v.talk&&(PAGES[v.talk]||HS.N[v.talk])){const b=document.createElement('button');b.type='button';b.className='dgo';b.textContent=v.invite||'Stay with them';b.onclick=()=>openTalk();ch.appendChild(b);scrollJ();setTimeout(scrollJ,60)}
  try{if(v.onArrive)v.onArrive(S,n)}catch(e){}
  save()}
function openTalk(){const v=S.vis&&HS.VISM[S.vis.id];if(v&&v.talk){teach('vis');openPage(v.talk)}}
function moment(){if(S.vis)return false;const v0=pickVisitor();if(v0&&call(v0.eager,S)){arrive(v0);return v0.id}if(smallLife())return 'small';const v=pickVisitor();if(v){arrive(v);return v.id}return false}
function stillTick(dt=1){
  if(!S||!BL.ready||document.hidden)return;
  if(TY.job){STL.idle=0;return}
  if(STL.page!==stillKey()){STL.page=stillKey();STL.idle=0;STL.m=0;STL.next=STL.sitting?ST_SIT_FIRST:(call(P().stillFirst,S)||ST_FIRST)}
  STL.idle+=dt;
  if(!canSit()||(STL.idle<4&&!STL.sitting))return;
  const empty=!held().length,t=stl(),k=(STL.sitting?2:1)*(STL.sitting&&empty?1.5:1),key=stillKey();
  t.p[key]=(t.p[key]||0)+dt*k;t.t+=dt*k;const a=placeArt();if(a!==key)t.p[a]=(t.p[a]||0)+dt*k;
  if(STL.m<ST_MAX&&STL.idle>=STL.next){STL.m++;STL.idle=0;STL.next=STL.sitting?ST_SIT_GAP:ST_GAP;moment();save()}
}
function sitUI(){const b=$('sitb');if(!b)return;b.setAttribute('aria-pressed',STL.sitting?'true':'false');b.lastChild.textContent=STL.sitting?'Sitting':'Sit';
  $('scene').classList.toggle('sitting',STL.sitting);let v=$('scene').querySelector('.sitv');if(!v){v=document.createElement('div');v.className='sitv';v.setAttribute('aria-hidden','true');$('scene').appendChild(v)}}
function sitDown(){if(!S||PM.on)return false;S.nSat=(S.nSat||0)+1;if(P().sit===false&&!S.mwv){write(["Not here."],{kind:'notice'});return false}
  teach('sit');STL.sitting=true;STL.sitT=now();STL.idle=0;STL.next=ST_SIT_FIRST;const t=stl(),k=stillKey();t.p[k]=(t.p[k]||0)+ST_SIT;t.t+=ST_SIT;t.sits++;
  S.ways.sit=(S.ways.sit||0)+1;
  const r=pick(P().onSit,{});
  if(r){const o=apply(r,{});write(o.lines.length?o.lines:[SITL[(t.sits-1)%SITL.length]],{kind:'notice'})}
  else if(!S.vis)write([SITL[(t.sits-1)%SITL.length]],{kind:'notice'});
  if(!held().length&&!S.grip.pts.sitEmpty)S.grip.pts.sitEmpty=S.ticks+1;
  try{HS.sfx('breath')}catch(e){}
  sitUI();save();return true}
function sitStop(){if(!STL.sitting)return;STL.sitting=false;STL.next=Math.max(STL.next,ST_FIRST);sitUI()}
/* a finger on the "I need to" line while sitting is not a fidget: the stillness keeps counting */
['pointerdown','keydown','wheel','touchstart'].forEach(e=>addEventListener(e,ev=>{if(STL.sitting&&ev.target&&ev.target.closest&&ev.target.closest('#need'))return;STL.idle=0},{passive:true,capture:true}));
/* stillness follows the time that passed (a throttled or skipped timer still counts the seconds), at most 30 s a tick */
let stlLast=Date.now();setInterval(()=>{const t=Date.now(),dt=Math.max(1,Math.min(30,Math.round((t-stlLast)/1000)));stlLast=t;try{stillTick(dt)}catch(e){console.warn('stillness',e)}},1000);
/* ---------- journeys and parting (ported) ---------- */
const journeyFx=j=>s=>{
  const base=s.vis&&s.vis.id==j.guide?s.vis:{id:j.guide,place:S.place,art:placeArt()};
  const v=HS.VISM[j.guide],a=v?atOf(v,{art:base.art,k:S.place}):{x:800,y:600,s:1},gl=(v&&v.glow)||[0,-40,70];
  s.vis=Object.assign(base,{ph:'here'});s.hereArt=base.art;
  s.jr={guide:j.guide,art:base.art,step:0,fresh:1,zo:[f(a.x+gl[0]*a.s*(a.flip?-1:1)),f(a.y+gl[1]*a.s)]};s.zo=s.jr.zo;
  try{HS.sfx('whoosh');HS.voice(.012)}catch(e){}};
function partBegin(){
  if(S.jr){S.vis=S.vis||{id:S.jr.guide,place:S.place,art:S.jr.art};S.vis.ret=1;S.zo=S.jr.zo;S.jr=null;S.dl={l:1,n:1};try{HS.sfx('chime')}catch(e){}}
  if(S.vis){S.vis.ph='leave';if(!S.met[S.vis.id])S.met[S.vis.id]=1;vteach(S.vis.id)}}
/* a visitor's teach:{flag,after} (named apart from the guide's teach(), which used to shadow it) */
function vteach(id){const v=HS.VISM[id];const tc=v&&v.teach;if(tc&&tc.flag&&(!tc.after||S.been.includes(tc.after)))S[tc.flag]=1}
function visitStep(k,n){if(k=='parting'||!S.vis)return;if(S.jr){S.jr.step++;return}
  if(n.speaker&&n.speaker==S.vis.id){if(!S.vis.talked){S.vis.talked=1;S.met[S.vis.id]=(S.met[S.vis.id]||0)+1}}}
const PARTING={art:'@here',t:s=>{const v=s.vis&&HS.VISM[s.vis.id];let t=v&&v.parting;try{t=typeof t=='function'?t(s):t}catch(e){t=null}
  return t&&arr(t).length?arr(t):["When I look up again there is only the place, and me in it."]},c:[["Go on","@close"]]};

/* ================= page mode: the rare printed choices ================= */
const PM={on:false,id:null,n:null,c:[]};
const pageNode=id=>id=='parting'?PARTING:PAGES[id]||HS.N[id]||null;
const pageable=id=>id=='parting'||!!PAGES[id]||!!(HS.N[id]&&(HS.N[id].speaker||S.jr||HS.N[id].page));
function openPage(id){
  const n=pageNode(id);if(!n){console.warn('no page',id);return}
  closeFan();sitStop();PM.on=true;PM.id=id;PM.n=n;S.pg++;SEL.id=null;try{hpUI()}catch(e){}
  if(S.dl&&PM.id!==id){S.dl.n--;if(!(S.dl.n>0))delete S.dl}
  visitStep(id,n);if(!S.been.includes(id))S.been.push(id);
  if(n.fx)call(n.fx,S);
  SPK=n.speaker||'';
  $('app').classList.add('paging');$('app').classList.toggle('opening',!!(BL.START&&id==BL.START.page));
  const pm=$('pm');pm.classList.add('on');
  let t=call(n.t,S)||[];t=arr(t);
  const tx=$('pmtext');tx.innerHTML=t.map(x=>fmt(x)).join('');
  t.forEach(x=>{const p=plainOf(x);if(p){S.log.push({d:S.day,t:p,k:'p'});WRITTEN.push(typeof x=='string'?x:(x.say||x.l||x.e||x.slip||x.h||x.v))}});
  let c=arr(call(n.c,S));if(n.journey&&pageNode(n.journey.into)){const g=HS.VISM[n.journey.guide]||{};c=c.concat([[n.journey.label||g.go||'Go with them',n.journey.into,journeyFx(n.journey)]])}
  if(!c.length)c=[["Go on","@close"]];c=c.slice(0,3);PM.c=c;
  const ch=$('choices');ch.innerHTML=c.map((x,i)=>`<button type="button" data-i="${i}"><b>${i+1}</b>${esc(x[0])}</button>`).join('');
  ch.className='choices wait';
  ch.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(TY.job){typeFinish(true);TY.skipAt=performance.now();return}if(performance.now()-TY.skipAt<300)return;try{HS.gesture()}catch(_){}choose(+b.dataset.i)};
  paint();sound(true);
  $('pm').scrollTop=0;
  typeOut(tx,sk=>{ch.classList.remove('wait');if(!sk)ch.classList.add('cin');const pm=$('pm');pm.scrollTo({top:pm.scrollHeight,behavior:still()||sk?'auto':'smooth'})});
  if(BL.instant||still())ch.classList.remove('wait');
  save()}
function choose(i){const x=PM.c[i];if(!x)return;const [label,target,fx]=x;
  if(fx)call(fx,S);
  if(target=='@part'){partBegin();openPage('parting');return}
  if(target=='@close'||target=='@from'||target==null){closePage();return}
  if(PLACES[target]){closePage(true);go(target);return}
  if(pageNode(target)&&pageable(target)){openPage(target);return}
  closePage()}
function closePage(moving){const was=PM.id;
  if(S.dawnDue&&was!=null){S.dawnDue=0;if(GOALS.length){pickToday();setTimeout(()=>{if(!PM.on)dawnWrite();else S.dawnLate=1},BL.instant?0:400)}else if((S.wxAfter||[]).length)setTimeout(()=>write(S.wxAfter.splice(0),{kind:'notice'}),BL.instant?0:400)}
  PM.on=false;PM.id=null;PM.n=null;SPK='';$('pm').classList.remove('on');$('app').classList.remove('paging','opening');
  if(S.vis&&(S.vis.ph=='leave'||S.vis.talked)){vteach(S.vis.id);const keep=S.vis;S.vis.ph='leave';setTimeout(()=>{if(S.vis===keep){S.vis=null;save()}},4200)}
  S.jr=null;
  if(!moving){paint();sound(true)}if(S.pendEnter)setTimeout(firstEnter,500);
  if(S.dawnLate&&!PM.on){S.dawnLate=0;setTimeout(dawnWrite,BL.instant?0:400)}
  goalCheck();save()}
BL.page=openPage;BL.closePage=()=>closePage();BL.doAct=(r,ctx)=>doAct(r,ctx||{},'use');BL.paint=o=>paint(o);BL.sound=()=>sound(false);BL.__places=PLACES;

/* ================= moving between places ================= */
function tick(n=1){S.ticks+=n;S.visits=S.ticks<6?0:S.ticks<12?2:4;
  for(const[k,tm]of Object.entries(TIMERS))if(tm.each=='tick')stepTimer(k,tm)}
function go(pid,o={}){
  const p=PLACES[pid];if(!p){console.warn('go: no place',pid);return}
  closeFan();sitStop();rhyStop('leave');SEL.id=null;
  {const sc=$('scene');sc.classList.remove('reveal');sc.querySelectorAll('.rtag,.redge').forEach(x=>x.remove());CO.eye=0}
  const from=S.place;
  if(from&&from!==pid){for(const fn of HOOKS.leave)call(fn,S,from,pid);const lp=PLACES[from];if(lp&&lp.leave)call(lp.leave,S,pid)}
  if(!o.free&&from&&!p.world&&!(PLACES[from]||{}).world)tick(1);
  if(S.vis&&S.vis.place!==pid)S.vis=null;
  if(S.mwv)S.mwv=null;
  S.place=pid;if(p.world&&o.from)S.from=o.from;
  if(o.zo)S.zo=o.zo;
  /* put it down: after a real skill, the next walk to another place lays the pen across the page */
  /* the pen goes down only once the player knows the ground: after sitting, and once a second region has been walked */
  const wider=S.been.some(x=>PLACES[x]&&PLACES[x].region&&PLACES[x].region!='a');
  const pdNow=from&&from!==pid&&S.skilledPending&&!busyNow()&&taught('sit')&&wider&&!p.world&&!(PLACES[from]||{}).world&&S.pd.n<3&&now()-(S.pd.last||0)>600000;
  const firstTime=!S.been.includes(pid);if(firstTime)S.been.push(pid);
  if(!p.world)S.fresh1=firstTime?pid:(S.fresh1==pid?pid:null);
  const lines=[];
  for(const l of LINKS){if(l.at==pid&&!S['lk_'+l.id]&&call(l.if,S)){S['lk_'+l.id]=1;if(l.do)call(l.do,S);if(l.line)lines.push(l.line)}}
  for(const fn of HOOKS.enter)arr(call(fn,S,pid)).forEach(x=>lines.push(x));
  if(!p.world)echoAt(pid,lines);
  const en=call(p.enter,S,firstTime);if(en)lines.unshift(...arr(en));
  let head=null;const hv=p.head;if(typeof hv=='function')head=call(hv,S,firstTime);else if(firstTime&&hv)head=hv;
  paint();sound(true);layoutPan();centerOn(call(p.view,S)||800,false);coachProgress();
  if(lines.length||head)write(lines.length?lines:[],{head});
  if(pdNow){S.skilledPending=null;setTimeout(putDown,BL.instant?0:400)}
  goalCheck();save()}
BL.go=go;
function enterWorld(wid,from){const w=PLACES[wid];if(!w){console.warn('no world',wid);return}
  CO.worldT=now();S.zo=from?[from[0],from[1]]:[800,450];S.lens=S.lens||[];S.lens.push(S.place);go(wid,{from:S.place,zo:S.zo,free:true})}
function rise(){teach('rise');
  if(S.mwv){S.mwv.depth--;if(S.mwv.depth<=0){S.mwv=null;paint();sound(true);write([pick(RISEL,{})||"Back."],{kind:'notice'});return}paint();sound(true);return}
  const back=(S.lens||[]).pop()||(P().rise&&P().rise[1])||S.from;if(back&&PLACES[back]){go(back,{free:true});write([RISEB[(S.mw+S.acts)%RISEB.length]],{kind:'notice'})}}
const RISEL=[{if:s=>!s.risen1,set:'risen1',say:"Back. My handwriting looks like someone else's for a line or two."},{say:"Back."}];
const RISEB=["I come back up into my own size.","Back in the air. My hands feel large.","I lift my head. Everything is where I left it."];
BL.rise=rise;BL.enterWorld=enterWorld;
/* ================= the lens: material worlds, and the tiny homestead at depth 3 ================= */
function lean(t){
  closeFan();sitStop();S.acts++;S.nLean=(S.nLean||0)+1;teach('hold');
  if(t.world&&PLACES[call(t.world,S)]){const w=call(t.world,S);if(!S.grip.pts.lens)S.grip.pts.lens=S.ticks+1;enterWorld(w,t.at);return}
  const mat=call(t.mat,S);
  if(!mat){write(["I lean in close. Only more of the same, closer."],{kind:'notice'});return}
  S.zo=[t.at[0],t.at[1]];S.mwv={mat,depth:1,from:S.place};S.mw=(S.mw||0)+1;
  paint();sound(true);
  write([BL.matLine?BL.matLine(mat,1,S):"Closer."],{kind:'notice'});save()}
function deeper(){if(!S.mwv)return;teach('hold');S.mwv.depth=Math.min(3,S.mwv.depth+1);S.zo=[800,450];paint();sound(true);
  if(S.mwv.depth==3){if(!S.mw3){S.mw3=1;write(["{drift}It's here too.{/drift}"],{kind:'notice'})}}
  else write([BL.matLine?BL.matLine(S.mwv.mat,S.mwv.depth,S):"Closer."],{kind:'notice'});save()}
BL.mini=()=>{const o={};for(const[k,f]of Object.entries(MINI))o[k]=call(f,S);return o};

/* ================= rhythm: a steady breath under the thumb (the drill, the bow, milking) ================= */
const RHY={on:false,o:null,t0:0,last:0,idleT:0};
function rhythm(o){rhyStop('replace');RHY.on=true;RHY.o=o;RHY.t0=performance.now();RHY.last=0;RHY.n=0;closeFan();sitStop();
  let g=$('pan').querySelector('.rglow');if(!g){g=document.createElement('div');g.className='rglow';$('pan').appendChild(g)}
  g.style.setProperty('--per',(o.per||5.5)+'s');g.classList.remove('beat');void g.offsetWidth;g.classList.add('beat');rhyPos();rhyIdle()}
function rhyPos(){const g=$('pan').querySelector('.rglow');if(!g||!RHY.o)return;const [x,y]=RHY.o.at||[800,700];const sc=PAN.w/1600;g.style.left=f(x*sc)+'px';g.style.top=f($('scene').clientHeight-(900-y)*sc)+'px';
  const sx=x*sc+PAN.x;if(sx<70||sx>PAN.W0-70)centerOn(x,true)}
function rhyIdle(){clearTimeout(RHY.idleT);RHY.idleT=setTimeout(()=>rhyStop('idle'),(RHY.o&&RHY.o.idle||9)*1000)}
function rhyBeat(e){const t=performance.now(),per=(RHY.o.per||5.5)*1000;const ph=((t-RHY.t0)%per)/per;const dt=RHY.last?(t-RHY.last)/1000:99;RHY.last=t;RHY.n++;
  const info={dt,phase:ph,good:Math.abs(ph-.5)<.2&&dt>1.4,fast:dt<1.1,n:RHY.n};ripple(e.clientX,e.clientY);rhyIdle();
  if(info.good){RHY.good=(RHY.good||0)+1;buzz(4);if(RHY.good>=3)teach('rhythm')}
  S.acts++;const r=call(RHY.o.beat,S,info);if(r=='end')rhyStop('done');save()}
function rhyStop(why){if(!RHY.on)return;const o=RHY.o;RHY.on=false;RHY.o=null;RHY.good=0;
  if(why=='idle'&&!S.rhyIdleTold){S.rhyIdleTold=1;coachSay('The rhythm stopped. Start it again, and tap with the glow.',null,6500)}if(why=='done')teach('rhythm');clearTimeout(RHY.idleT);const g=$('pan').querySelector('.rglow');if(g)g.remove();if(o&&o.stop&&why!='done')call(o.stop,S,why)}
BL.rhythm=rhythm;BL.rhythmStop=()=>rhyStop('done');Object.defineProperty(BL,'rhythmOn',{get:()=>RHY.on});

/* ================= time, nights, timers ================= */
function stepTimer(k,tm){const id=tm.item;const v=S.items[id];if(!v)return;const where=Array.isArray(v.at)?{temp:v.temp||placeTemp(v.at[0]),place:v.at[0]}:{temp:'carried',place:null};
  const nx=call(tm.step,v.st,where,S);if(nx!=null&&nx!==v.st){v.st=nx;v.changed=S.day}}
function night(){for(const[k,tm]of Object.entries(TIMERS))if(tm.each!='tick')stepTimer(k,tm);
  echoArm();wxNight();
  for(const fn of HOOKS.night)call(fn,S);
  const L=HOOKS.nightfall.flatMap(fn=>arr(call(fn,S))).filter(Boolean);
  const two=L.length<=2?L:[L[S.day%L.length],L[(S.day+1)%L.length]];
  S.day++;S.ticks=0;S.visits=0;S.traces=[];traces();S.warmToday=0;S.dawnDue=1;S.goal=null;
  if(S.ghost&&!S.ghost.inked)S.ghost=null;
  PAGES.bl_nightfall={art:'@here',t:["{slow}The day comes to its end on the page.{/slow}",...two,"The pen gets heavy. The last word trails off the line."],c:[["Sleep","@close"]]};
  return two}
BL.night=()=>{const l=night();openPage('bl_nightfall');return l};
/* real time away: at most one line, and at most once a real day one night's wait skipped for one thing */
BL.away=()=>{const t=S.savedAt||0;return t?(now()-t)/3600000:0};

/* ================= put it down ================= */
const PD={on:false};
function putDown(){PD.on=true;S.pd.n++;S.pd.last=now();S.pd.at=now();
  write(["I lay the pen across the page."],{kind:'notice'});BL.act('pause');
  const d=$('pd');d.innerHTML=`<div><svg viewBox="0 0 120 40" aria-hidden="true"><path d="M8 30L104 12" stroke="#efe3cb" stroke-width="2.4" stroke-linecap="round"/><path d="M104 12l10 -3l-6 7z" fill="#efe3cb"/></svg>The pen is down. Go and do one real thing. The page will wait.<small>Tap to pick the pen up.</small></div>`;
  d.classList.add('on');let ht=0;
  d.onpointerdown=()=>{ht=setTimeout(()=>putUp(),3000)};
  d.onclick=()=>{clearTimeout(ht);putUp()};save()}
function putUp(){if(!PD.on)return;PD.on=false;$('pd').classList.remove('on');BL.act('away');
  const gone=now()-(S.pd.at||now());if(gone>=60000){const a=arr(call(P().away,S));const fromHooks=HOOKS.away.flatMap(fn=>arr(call(fn,S,S.place,gone)));const L=a.concat(fromHooks);if(L.length)write([L[S.pd.n%L.length]],{kind:'notice'})}
  sound(true);save()}
BL.putDown=putDown;BL.putUp=putUp;

/* ================= the book: earlier pages, found pages, slips, and the back cover ================= */
function openBook(sec){const b=$('book');let h=`<button type="button" class="close" data-x="1">Close</button>`;
  const signsH=()=>{const L=S.signs.filter(g=>SIGNS[g]);return L.length?`<h2 id="bsigns">Signs I can read</h2><div class="bsigns">`+L.map(g=>`<p>${glyphSvg(SIGNS[g].glyph)}<span>${esc(plain(SIGNS[g].note||''))}</span></p>`).join('')+'</div>':''};
  /* the questions I carry, oldest first (struck ones keep their mark), and what I have found against empty outlines */
  const qsH=()=>{const L=Object.entries(S.qs||{}).filter(([k,v])=>QUESTIONS[k]&&!v.wait).sort((a,b)=>(a[1].a?1:0)-(b[1].a?1:0)||a[1].t-b[1].t||a[1].n-b[1].n);
    return L.length?`<h2 id="bqs">Things I don't know yet</h2><div class="bqs">`+L.map(([k,v])=>{const t=esc(plain(call(QUESTIONS[k].q,S)||''));
      return v.a?`<p class="qa">${glyphSvg(QUESTIONS[k].glyph||'eye')}<s>${t}</s></p>`:`<p><span class="qm" aria-hidden="true">?</span><span>${t}</span></p>`}).join('')+'</div>':''};
  const foundH=()=>{const F=foundNow().filter(f=>f.of>0);return F.length?`<h2 id="bfound">Found</h2><div class="bfound">`+F.map(f=>`<div class="fr"><p><span>${esc(plain(f.label||''))}</span> <em>${Math.min(f.n,f.of)} of ${f.of}</em></p><div class="fos" aria-hidden="true">${Array.from({length:f.of},(_,i)=>outline(f.id,i,i<f.n)).join('')}</div></div>`).join('')+'</div>':''};
  if(sec=='signs'){h+=signsH()+qsH()+foundH()}
  else if(sec=='questions'){h+=qsH()+foundH()+signsH()}
  else if(sec=='places'){h+=`<h2>Places I know</h2><div class="places">`+S.seenPlace.filter(p=>PLACES[p]&&!PLACES[p].world&&p!=S.place).map(p=>`<button type="button" data-go="${esc(p)}">${esc(plainOf(PLACES[p].where||p))}</button>`).join('')+'</div>'}
  else{const days={};S.log.forEach(x=>{(days[x.d]=days[x.d]||[]).push(x)});
    Object.keys(days).forEach(d=>{h+=`<h2>Day ${d}</h2>`+days[d].map(x=>`<p class="bl${x.h?' h':''}${x.k=='n'?' n':''}">${esc(x.h||x.t)}</p>`).join('')});
    h+=signsH()+qsH()+foundH();
    if(S.ess.length)h+=`<h2>Slips copied in</h2>`+S.ess.map(e=>`<p class="slip" style="font:15px/1.5 Alegreya,serif;color:var(--dim)">${esc(e)}</p>`).join('');
    h+=`<h2>The back cover</h2><div class="row"><button type="button" data-k="snd">${HS.muted?'Sound off':'Sound on'}</button><button type="button" data-k="size">Text size</button><button type="button" data-k="rm">${document.documentElement.classList.contains('rm')?'Motion: reduced':'Motion: full'}</button>${navigator.vibrate?`<button type="button" data-k="touch">${touchOn()?'Touch: on':'Touch: off'}</button>`:''}<button type="button" data-k="restart">Start over</button></div>`}
  b.innerHTML=h;b.classList.add('on');b.scrollTop=sec=='places'||sec=='signs'||sec=='questions'?0:b.scrollHeight;
  b.onclick=e=>{const x=e.target.closest('button');if(!x)return;
    if(x.dataset.x){b.classList.remove('on');teach('book');CO.shown='';coachTick();return}
    if(x.dataset.go){b.classList.remove('on');go(x.dataset.go);return}
    const k=x.dataset.k;
    if(k=='snd'){try{HS.toggle()}catch(e){}x.textContent=HS.muted?'Sound off':'Sound on';if(!HS.muted)sound(true)}
    if(k=='size'){const s=[19,21,24];const cur=+getComputedStyle(document.documentElement).getPropertyValue('--jfs').replace('px','')||21;const nx=s[(s.indexOf(cur)+1)%s.length];document.documentElement.style.setProperty('--jfs',nx+'px');try{localStorage.setItem('homestead_blend_size',nx)}catch(e){}}
    if(k=='rm'){const on=!document.documentElement.classList.contains('rm');document.documentElement.classList.toggle('rm',on);try{localStorage.setItem('homestead_blend_rm',on?'1':'')}catch(e){}x.textContent=on?'Motion: reduced':'Motion: full'}
    if(k=='touch'){const on=!touchOn();try{localStorage.setItem('homestead_blend_touch',on?'1':'0')}catch(e){}x.textContent=on?'Touch: on':'Touch: off';buzz(10)}
    if(k=='restart'){if(x.dataset.sure){b.classList.remove('on');BL.reset();boot(true)}else{x.dataset.sure=1;x.textContent='Start over: tap again'}}}}
BL.openBook=openBook;
const touchOn=()=>{try{return localStorage.getItem('homestead_blend_touch')!=='0'}catch(e){return true}};

/* ================= boot ================= */
function restoreJournal(){const j=$('journal');j.innerHTML='';const L=S.log.filter(x=>x.d==S.day).slice(-14);
  const ch=document.createElement('div');ch.className='chunk';ch.innerHTML=L.map(x=>x.h?hwp(x.h,'head'):x.k=='s'&&x.sg?signp(x.sg):x.k=='q'&&x.q?askp(x.q):x.k=='qa'&&x.q?ansp(x.q):hwp(x.t,x.k=='n'?'pencil':'')).join('');ch.querySelectorAll('.sign,.ask').forEach(p=>p.classList.add('on'));j.appendChild(ch);dotOn();scrollJ();traces();signsUI()}
function boot(forceNew){
  if(forceNew||!load()){S=fresh();BL.S=S;const st=BL.START||{place:Object.keys(PLACES)[0]};$('journal').innerHTML='';
    S.place=st.place;S.been.push(st.place);layoutPan();paint();centerOn(call(P().view,S)||800);
    S.pendEnter=st.place;if(st.page)openPage(st.page);else firstEnter()}
  else{layoutPan();paint();centerOn(call(P().view,S)||800);restoreJournal();
    if(S.pendEnter&&BL.START&&BL.START.page)openPage(BL.START.page);
    else{const w=plainOf(P().where||'');setTimeout(()=>{if(PM.on)return;if(w)write([`{note:Where I was: ${lcf(w)}.}`],{kind:'notice'});CO.last=0;CO.shown='';coachTick()},BL.instant?0:3000)}}
  dockUI();sitUI();signsUI();
  try{goalCheck(true);needUI(true)}catch(e){console.warn('[blend] goals',e)}
}
/* the first place's own enter lines, written once the opening page is closed */
function firstEnter(){if(!S.pendEnter||S.pendEnter!=S.place){delete S.pendEnter;return}delete S.pendEnter;
  const L=arr(call(P().enter,S,true)).filter(Boolean);const h=call(P().head,S,true);if(L.length||h)write(L,{head:h||undefined});save()}
function init(){
  try{const sz=localStorage.getItem('homestead_blend_size');if(sz)document.documentElement.style.setProperty('--jfs',sz+'px');if(localStorage.getItem('homestead_blend_rm'))document.documentElement.classList.add('rm')}catch(e){}
  bindScene();bindDock();
  $('grab').onclick=()=>openBook();
  {const nd=$('need');if(nd){nd.onclick=e=>{e.stopPropagation();needTap()};nd.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();needTap()}};nd.addEventListener('pointerdown',e=>e.stopPropagation())}}
  {const sb=$('signsb');if(sb)sb.onclick=e=>{e.stopPropagation();try{HS.gesture()}catch(_){}buzz(6);CO.flash=null;openBook('signs')}}
  let gy=null;$('sheet').addEventListener('pointerdown',e=>{if(e.target.closest('.grab'))gy=e.clientY});$('sheet').addEventListener('pointerup',e=>{if(gy!=null&&gy-e.clientY>40)openBook();gy=null});
  $('journal').addEventListener('pointerdown',()=>{if(TY.job){typeFinish(true);TY.skipAt=performance.now()}});
  $('pm').addEventListener('pointerdown',e=>{if(!TY.job||!PM.on)return;typeFinish(true);TY.skipAt=performance.now();
    const bs=[...$('choices').querySelectorAll('button')];const i=bs.findIndex(b=>{const q=b.getBoundingClientRect();return e.clientX>=q.left&&e.clientX<=q.right&&e.clientY>=q.top&&e.clientY<=q.bottom});
    PM.pend=i>=0?{i,x:e.clientX,y:e.clientY,id:PM.id}:null});
  $('pm').addEventListener('pointerup',e=>{const p=PM.pend;PM.pend=null;if(!p||!PM.on||PM.id!==p.id||Math.hypot(e.clientX-p.x,e.clientY-p.y)>14)return;TY.skipAt=performance.now();try{HS.gesture()}catch(_){}choose(p.i)});
  document.addEventListener('keydown',e=>{if(TY.job&&!['Shift','Tab'].includes(e.key)){typeFinish(true);return}
    if(PM.on&&/^[1-3]$/.test(e.key)){const b=$('choices').querySelectorAll('button')[+e.key-1];if(b)b.click()}
    if(e.key=='Escape'){$('book').classList.remove('on');closeFan()}});
  document.addEventListener('visibilitychange',()=>{document.documentElement.classList.toggle('hid',document.hidden);if(document.hidden&&S){S.savedAt=now();try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}}});
  addEventListener('resize',()=>{layoutPan(true);if(RHY.on)rhyPos()});
  boot();
  coachInit();
  BL.ready=true;
}
/* ================= the reason for every task: goals, the intention line, questions, found, echoes, weather =================
   (MYSTERY.md 5.1 to 5.5, PLUGIN.md "Goals".) One pool of goals from every region. Each morning the engine picks today's
   (the highest w among those available, nearest first) and lists up to three at the head of the day. The current goal
   is the intention line at the top of the journal: "I need to" and the region's few words, a small why under it. When
   it is done the line is struck through, the hand writes its answer, and the next goal writes itself. The guide asks the
   current goal's step before the other regions' steps. Questions are what the player does not know yet: raised by
   something tapped, struck by something done; the oldest open one is the guide's fallback. Regions without goals
   behave as before. */
const goalOf=id=>GOALS.find(g=>g.id==id)||null;
const seasonOk=g=>!g.season||BL.season(S)==g.season;
const goalDone=g=>!!(S.goalsDone&&S.goalsDone[g.id])||!!call(g.done,S);
const goalAvail=g=>!!g&&seasonOk(g)&&!goalDone(g)&&(g.if==null||!!call(g.if,S));
/* how far a goal's place is (0 here, 1 the same region, 2 elsewhere) */
const goalFar=g=>{const at=call(g.at,S);if(!at||at==S.place)return 0;const pr=(PLACES[S.place]||{}).region;return (PLACES[at]||{}).region==pr?1:2};
const goalScore=g=>(+g.w||1)*10-goalFar(g)+(S.goal==g.id?5:0)+((S.today||[]).includes(g.id)?2:0);
function bestGoal(){let b=null,bs=-1e9;for(const g of GOALS){if(!goalAvail(g))continue;const v=goalScore(g);if(v>bs){bs=v;b=g}}return b}
BL.goal=()=>S&&S.goal?goalOf(S.goal):null;
BL.goalSet=id=>{const g=goalOf(id);if(!g)return false;if(S.goal!==id){S.goal=id;S.goalT=S.day;needUI(true)}return true};
BL.goalsToday=()=>S?(S.today||[]).slice():[];
BL.R.goal=id=>s=>!!(s||S)&&(s||S).goal==id;
/* wake: today's goals, at most three, the strongest first (a must, w 9, always leads) */
function pickToday(){const L=GOALS.filter(goalAvail).sort((a,b)=>goalScore(b)-goalScore(a)).slice(0,3);S.today=L.map(g=>g.id);if(L[0]){S.goal=L[0].id;S.goalT=S.day}else S.goal=null;return S.today}
/* after every act: is the goal done? (the answer, then the next goal); a stronger one may take over (a sub task, a must) */
let goalBusy=0;
function goalCheck(quiet){if(!S||!GOALS.length||goalBusy)return;goalBusy=1;try{
  const cur=BL.goal();
  if(cur&&goalDone(cur)){
    if(!S.goalsDone[cur.id])S.goalsDone[cur.id]=S.day;
    const L=textOf(cur.answer,cur);
    if(cur.then){const r=pick(cur.then,{});if(r){const o=apply(r,{});L.push(...o.lines);if(r.page)setTimeout(()=>openPage(r.page),still()||BL.instant?0:1800)}}
    S.goal=null;needStrike();if(L.length&&!quiet)write(L,{});dawnTick()}
  else if(cur&&!goalAvail(cur))S.goal=null;
  /* other goals done by the way: kept, so they never come back */
  for(const g of GOALS)if(!S.goalsDone[g.id]&&(S.today||[]).includes(g.id)&&goalDone(g)){S.goalsDone[g.id]=S.day;dawnTick()}
  const b=bestGoal();if(b&&b.id!==S.goal&&(!S.goal||(+b.w||1)>(+(goalOf(S.goal)||{}).w||1))){S.goal=b.id;S.goalT=S.day}
  needUI()}finally{goalBusy=0}}
BL.goalCheck=()=>goalCheck();
/* the goal's next step for the guide: its own step, else its sign while unread, else the walk to its place */
function goalStep(){const g=BL.goal();if(!g)return null;
  let st=call(g.step,S,{page:null});
  if(!st&&g.sign&&!S.signs.includes(g.sign)){const t=thingsIn(S.place).find(t=>signOf(t)==g.sign);if(t)st={t:t.id,v:'read'}}
  const at=call(g.at,S);if(!st&&at&&at!=S.place&&PLACES[at])st={to:at};
  if(!st)return null;st={...st,goal:g.id};
  /* every goal step carries its need and its why, so whoever shows the step can say what it is for */
  if(!st.need)st.need=plainOf(call(g.need,S)||'');if(!st.why&&g.why)st.why=plainOf(call(g.why,S)||'');
  if(st.to&&!st.t){const e=pathTo(st.to);if(!e)return null;st.t=e;st.v='go'}
  if(!st.hint&&g.why)st.hint=plainOf(cap(call(g.why,S)||''));
  return st}
const cap=x=>{x=String(x||'');return x.charAt(0).toUpperCase()+x.slice(1)+(/[.?!]$/.test(x)||!x?'':'.')};
/* ---------- the intention line ---------- */
const NEED={need:'',why:'',el:null,t:0};
/* what the line says now: the step's own need and why (they override), else the goal's */
function needNow(){if(!S||PM.on||S.mwv)return null;let st=null;try{st=CO.step||stepNow()}catch(e){}
  const g=BL.goal();const need=(st&&st.need)||(g&&call(g.need,S))||'';if(!need)return null;
  const why=(st&&st.why)||(g&&call(g.why,S))||'';return{need:plainOf(need),why:plainOf(why),dark:!!(g&&g.byDark&&(S.ticks||0)>=4),id:g&&g.id}}
function needUI(force){const el=$('need');if(!el||!S)return;const n=needNow();
  if(!n){if(NEED.need&&!el.classList.contains('strike')){el.classList.remove('on');NEED.need=''}return}
  if(!force&&n.need===NEED.need&&n.why===NEED.why&&el.classList.contains('on')){el.classList.toggle('dark',n.dark);return}
  const was=NEED.need&&el.classList.contains('on')&&n.need!==NEED.need;NEED.need=n.need;NEED.why=n.why;
  const put=()=>{el.classList.remove('strike','pen');el.innerHTML=`<span class="nw">I need to</span> <b>${esc(n.need)}</b>${n.dark?glyphSvg('dusk','ndk'):''}${n.why?`<small>${esc(n.why)}</small>`:''}`;
    el.setAttribute('aria-label','I need to '+n.need+(n.why?'. '+n.why:'')+'. Tap to see where.');el.classList.add('on');el.classList.toggle('dark',n.dark);
    if(!still()&&!BL.instant){void el.offsetWidth;el.classList.add('pen')}};
  if(was&&!still()&&!BL.instant){clearTimeout(NEED.t);el.classList.add('strike');NEED.t=setTimeout(put,900)}else put()}
function needStrike(){const el=$('need');if(el&&el.classList.contains('on')){el.classList.add('strike');NEED.need='~'}}
/* tapping the line rings the next step at once */
function needTap(){try{HS.gesture()}catch(_){}buzz(6);
  /* sitting is the step: say so, and let the quiet go on */
  if(STL.sitting&&!PM.on){coachSay(S.vis?'Something has come close. Tap it.':'Stay still. Let it come to you.',$('sitb'),4500);return}CO.force=now()+9000;CO.last=0;CO.shown='';CO.key='';CO.eased='';PAN.userT=0;
  if($('book').classList.contains('on'))$('book').classList.remove('on');coachTick()}
/* ---------- the head of the day: up to three goals, ticked when done, each a way there ---------- */
function dawnWrite(){const L=(S.today||[]).map(goalOf).filter(Boolean);
  const after=(S.wxAfter||[]).splice(0);if(after.length)write(after,{kind:'notice'});
  if(!L.length)return;
  const ch=write([],{head:L.length>1?'Today':'Today, one thing'});if(!ch)return;
  const box=document.createElement('div');box.className='dawnl';box.setAttribute('role','list');
  L.forEach(g=>{const b=document.createElement('button');b.type='button';b.className='dl'+(goalDone(g)?' done':'');b.dataset.g=g.id;b.setAttribute('role','listitem');
    const d=call(g.dawn,S);b.innerHTML=`${glyphSvg(g.glyph||(g.kind=='question'?'eye':g.kind=='clue'?'circle':'hand'),'dg')}<span>${esc(plainOf(d||cap(call(g.need,S))))}</span>`;
    b.onclick=e=>{e.stopPropagation();goalGo(g.id)};box.appendChild(b)});
  ch.appendChild(box);scrollJ()}
function dawnTick(){document.querySelectorAll('#journal .dawnl .dl').forEach(b=>{const g=goalOf(b.dataset.g);if(g)b.classList.toggle('done',goalDone(g))})}
/* a goal tapped in the head: it becomes the line, and the way there is walked (or its next thing ringed) */
function goalGo(id){const g=goalOf(id);if(!g||goalDone(g)||PM.on)return;BL.goalSet(id);try{HS.gesture()}catch(_){}buzz(6);
  const at=call(g.at,S);if(at&&at!=S.place&&PLACES[at]){const e=pathTo(at);if(e){verb(e,'go');return}}needTap()}
/* ---------- questions and found ---------- */
const qOpen=()=>Object.entries(S.qs||{}).filter(([k,v])=>!v.a&&!v.wait&&QUESTIONS[k]).sort((a,b)=>a[1].t-b[1].t||(QUESTIONS[a[0]].order-QUESTIONS[b[0]].order)).map(([k])=>k);
BL.asked=id=>!!(S&&S.qs&&S.qs[id]);BL.answered=id=>!!(S&&S.qs&&S.qs[id]&&S.qs[id].a);
BL.R.asked=id=>s=>!!((s||S).qs||{})[id];BL.R.answered=id=>s=>!!(((s||S).qs||{})[id]||{}).a;
/* raise: a margin line with a question mark (the fifth waits for a place, in order) */
function ask(id,lines){if(!QUESTIONS[id]){console.warn('ask: unknown question',id);return false}if(S.qs[id])return false;
  const wait=qOpen().length>=4;S.qs[id]={t:S.day,a:0,n:Object.keys(S.qs).length,...(wait?{wait:1}:{})};
  if(!wait){const l={ask:id};if(lines)lines.push(l);else write([l],{kind:'notice'})}return true}
function answer(id,lines){const q=S.qs[id];if(!QUESTIONS[id]){console.warn('answer: unknown question',id);return false}
  if(q&&q.a)return false;S.qs[id]={...(q||{t:S.day,n:Object.keys(S.qs).length}),a:S.day};delete S.qs[id].wait;
  const l={ans:id};if(lines)lines.push(l);else write([l],{kind:'notice'});
  /* the next waiting question takes the free place */
  const w=Object.entries(S.qs).filter(([k,v])=>v.wait).sort((a,b)=>a[1].n-b[1].n)[0];if(w){delete S.qs[w[0]].wait;S.qs[w[0]].t=S.day;(lines||[]).push({ask:w[0]});if(!lines)write([{ask:w[0]}],{kind:'notice'})}
  return true}
BL.ask=id=>ask(id);BL.answer=id=>answer(id);
const askp=id=>{const q=QUESTIONS[id]||{};const t=plain(call(q.q,S)||'');return `<p class="ask"><span class="sr">${esc('A question: '+t)}</span><span class="qm" aria-hidden="true">?</span><span class="sn" aria-hidden="true">${esc(t)}</span></p>`};
const ansp=id=>{const q=QUESTIONS[id]||{};const t=plain(call(q.q,S)||'');return `<p class="ask ans"><span class="sr">${esc('No longer a question: '+t)}</span>${glyphSvg(q.glyph||'eye')}<span class="sn hx-st" aria-hidden="true">${esc(t)}<i class="hx-sx"></i></span></p>`};
function foundNow(){return FOUND.map(f=>({id:f.id,label:f.label,of:+f.of||0,n:Math.max(0,+call(f.n,S)||0)}))}
function outline(kind,i,on){let h='';try{if(BL.m&&BL.m.outline)h=BL.m.outline(kind,on)||''}catch(e){}
  if(h)return `<i class="fo${on?' on':''}">${h}</i>`;
  return `<i class="fo${on?' on':''}" aria-hidden="true"><svg viewBox="0 0 40 50"><path d="M5 6l9-2 8 3 7-2 6 2-1 10 2 9-2 10 1 9-8 2-7-2-9 2-6-2 1-11-2-9 2-9z" fill="${on?'rgba(239,227,203,.16)':'none'}" stroke="currentColor" stroke-width="1.6" ${on?'':'stroke-dasharray="3 3"'} stroke-linejoin="round"/></svg></i>`}
/* the fallback when no goal or region has a next step: the place of the oldest open question, with the question */
function questionStep(){for(const id of qOpen()){const q=QUESTIONS[id];let st=call(q.step,S,{page:null});const at=call(q.at,S);
    if(!st&&at&&at!=S.place&&PLACES[at])st={to:at};if(!st)continue;st={...st,q:id,soft:1};
    if(st.to&&!st.t){const e=pathTo(st.to);if(!e)continue;st.t=e;st.v='go'}
    if(!st.hint)st.hint=plain(call(q.q,S)||'');return st}return null}
/* ---------- the land remembers: echoes ---------- */
function echoArm(){for(const e of ECHOES){const st=S.echo[e.id]=S.echo[e.id]||{};if(st.done||st.armed!=null)continue;if(call(e.if,S))st.armed=S.day}}
const echoReady=e=>{const st=S.echo[e.id]||{};if(st.done||st.armed==null)return false;const w=e.wait||{};
  if(w.nights!=null&&S.day-st.armed<w.nights)return false;if(w.season&&BL.season(S)!=w.season)return false;
  if(w.chap&&(CHI[S.chap]||0)<(CHI[w.chap]||0))return false;return true};
function echoAt(pid,lines){echoArm();for(const e of ECHOES){if(call(e.at,S)!=pid||!echoReady(e))continue;S.echo[e.id].done=S.day;
    lines.push(...textOf(e.line,e));if(e.then){const r=pick(e.then,{});if(r)lines.push(...apply(r,{}).lines)}return}}
BL.did=(id,v)=>S&&S.did?(S.did[id+'|'+v]||0):0;
/* warm hands: a lit fire or stove touched, worked or sat by today (reset at wake). A thing may say warm:s=>bool */
const WARMT=/(^|[._])(fire|ring|flame|stove|firebox|hearth|coal|oven|bench)(\b|_|$)/;
function warmCheck(t){if(!t||S.warmToday)return;const w=t.warm!=null?!!call(t.warm,S):WARMT.test(t.id)&&(!!S.lit||!!S.stove);if(w)S.warmToday=S.day}
/* ---------- the weather turns ---------- */
BL.wx=()=>{const w=S&&S.wx;if(!w||!w.kind||(S.wxDone||0)>=w.day)return null;const W0=WX[w.kind]||{ready:{},exposed:{}};
  const ready={},exposed=[];for(const[k,f]of Object.entries(W0.ready)){ready[k]=!!call(f,S);if(!ready[k]&&W0.exposed[k])exposed.push(call(W0.exposed[k],S))}
  return{kind:w.kind,day:w.day,in:w.day-S.day,ready,exposed}};
const wxSign=g=>{for(const W0 of Object.values(WX))if(W0.signs.includes(g))return true;return false};
const wxWarn=()=>{const w=S&&S.wx;return !!w&&(S.wxDone||0)<w.day&&S.day>=w.day-1&&S.day<=w.day};
/* the night of the storm: each part's morning-after line (safe or lost), then the regions' own */
function wxNight(){const w=BL.wx();if(!w||w.day!=S.day)return;const W0=WX[w.kind]||{after:{}},L=[];
  for(const[k,a]of Object.entries(W0.after||{})){const x=arr(a)[w.ready[k]?0:1];if(x)L.push(x)}
  for(const fn of HOOKS.storm){const r=call(fn,S,w,w.ready);if(r)L.push(...arr(r))}
  S.wxAfter=L;S.wxDone=w.day}
function wxUI(){const sc=$('scene');if(!sc||!S)return;const w=S.wx;sc.classList.toggle('wxdark',!!w&&(S.wxDone||0)<w.day&&S.day==w.day&&(S.ticks||0)>=4)}
/* put it down waits while a need is unfinished, or a region says it is busy */
function busyNow(){const g=BL.goal();if(g&&(g.busy||g.kind=='need')&&!goalDone(g))return true;return BUSY.some(f=>!!call(f,S))}
/* ================= the guide: a soft ring on the next thing to touch, and a few printed words beside it =================
   Each gesture is taught once, the first time it is needed, and the words stay only until it is done: tap a glowing
   thing, choose a word from it, take, use from the hand, walk, hold to look closer, sit. After that the guide keeps
   quiet: when nothing useful happens, the next thing first shimmers without words (8 s), then its pencilled hint
   (12 s in the first chapter and on a first visit, 20 s later), then on a second quiet spell the plainer hint2.
   Regions describe their next step with guide(s,o): {t, v, item, turn, say, hint, hint2, to, prio, soft, choice}.
   The engine's own order, when nothing else is asked for: a small world's way back up, a visitor's invitation, a place
   to lie down at night, the regions' steps (prio:'low' ones held back), hold, sit, something here untouched, somewhere
   not yet been (anywhere on the map), the low steps, and last a rest. Nothing here writes in the journal. */
const CO={vwarn:{},step:null,key:'',last:now(),shown:'',el:null,ring:null,bub:null,tgt:null,eased:'',hold:0,flash:null,stage:0,bigT:0};
const SHIMMER=8000;
const idleMs=()=>S&&(S.chap=='ch1'||S.fresh1==S.place)?12000:20000;
function teach(k){if(!S)return;S.taught=S.taught||{};if(!S.taught[k]){S.taught[k]=1;CO.key='';coachTick()}}
const taught=k=>!!(S&&S.taught&&S.taught[k]);
function coachProgress(){CO.last=now();if(CO.shown&&!CO.teach){CO.shown='';coachHide()}}
/* a short lesson the engine needs once (full hands, a rhythm that stopped): printed words, a ring on el, for a few seconds */
function coachSay(text,el,ms){CO.flash={text,el:el||null,until:now()+(ms||6000)};CO.shown='';coachTick()}
const isNight=()=>!!S&&(S.ticks||0)>=12;
/* the way to a place: the first exit on a shortest walk there */
function walkFrom(pred){if(!S)return null;const seen=new Set([S.place]),q=[[S.place,null]];
  while(q.length){const [p,first]=q.shift();
    for(const t of thingsIn(p)){const g=goOf(t);if(!g||g=='@rise'||PAGES[g]||seen.has(g)||!PLACES[g]||PLACES[g].world)continue;
      const f0=first||t.id;if(pred(g))return{place:g,exit:f0};seen.add(g);q.push([g,f0])}}
  return null}
function pathTo(pid){if(!S||S.place==pid)return null;const w=walkFrom(g=>g==pid);return w?w.exit:null}
BL.pathTo=pathTo;
/* the nearest place never been to, remembered until something changes (the walk is not cheap) */
const NEAR={k:'',v:null};
function nearUnseen(){const k=[S.place,S.been.length,S.acts,S.ticks,S.day].join('|');if(NEAR.k!==k){NEAR.k=k;NEAR.v=walkFrom(g=>!S.been.includes(g))}return NEAR.v}
/* where lying down works: a region's sleepAt (things, or places where sitting at night is sleep), and any thing with a sleep verb */
const sleepThing=t=>SLEEPAT.includes(t.id)||!!(t.verbs&&t.verbs.sleep);
const sleepVerb=t=>['sleep','stay','listen','take'].find(v=>t.verbs&&t.verbs[v])||null;
const SLEEPN={k:'',v:null};
function sleepStep(){
  const here=thingsIn(S.place).find(sleepThing);
  /* the night is the need: the day's goal waits for the morning */
  const nd={need:'lie down for the night',why:S.day<=1?'my eyes are closing. whatever comes, comes tomorrow':'the dark is all the way down. the rest keeps till morning'};
  if(here)return{t:here.id,v:sleepVerb(here),say:'Night. Lie down here.',hint:'Night. Lie down here.',sleep:1,...nd};
  if(SLEEPAT.includes(S.place)&&P().sit!==false&&!STL.sitting)return{sit:1,sleep:1,hint:'Night. Sit here, and let the night come.',...nd};
  const k=S.place+'|'+S.ticks+'|'+S.acts;if(SLEEPN.k!==k){SLEEPN.k=k;SLEEPN.v=walkFrom(g=>SLEEPAT.includes(g)||thingsIn(g).some(sleepThing))}
  const w=SLEEPN.v;return w?{t:w.exit,v:'go',say:'Night. Find somewhere to lie down.',hint:'Night. Find somewhere to lie down.',sleep:1,...nd}:null}
function visStep(){const v=S.vis&&HS.VISM[S.vis.id];
  if(!v||!v.talk||S.vis.place!==S.place||S.vis.ph!='here'||S.vis.talked||!(PAGES[v.talk]||HS.N[v.talk]))return null;return{vis:1}}
/* hands full and the next step is to take something: first, set one thing down (the oldest carried, never the one the step needs) */
function stepNow(){const st=stepNow0();
  if(!st||!st.t||st.v!='take'||SLOTS.some(sl=>!inSlot(sl)))return st;
  const keep=[st.item].concat(arr(st.keep));const c=SLOTS.map(inSlot).filter(i=>i&&!keep.includes(i)).sort((a,b)=>(S.items[a].t||0)-(S.items[b].t||0));
  return c.length?{down:c[0],t:st.t,v:st.v,hint:'Your hands are full. Set something down first.'}:st}
function stepNow0(){
  if(!S)return null;
  if(S.mwv)return{mw:1,key:'mw'};
  if(P().world){for(const g of GUIDES){const st=call(g,S,{page:null,world:true});if(st&&st.t&&THINGS[st.t]&&thingsIn(S.place).includes(THINGS[st.t]))return st}
    const r=THINGS[S.place+'.rise'];return r?{t:r.id,v:'go',rise:1,key:'rise'}:null}
  /* a printed page: a region may ring a choice; otherwise, after a quiet spell, the first one glows */
  if(PM.on){for(const g of GUIDES){const st=call(g,S,{page:PM.id});if(st&&st.choice!=null)return st}return PM.c&&PM.c.length?{choice:0,soft:1}:null}
  const vs=visStep();if(vs)return vs;
  /* a region step marked lead:1 comes before the night and the engine's lessons (A's first evening) */
  for(const g of GUIDES){const st=call(g,S,{page:null});if(!st||!st.lead||st.choice!=null)continue;if(st.sit&&(STL.sitting||P().sit===false))return null;if(st.to&&!st.t){const e=pathTo(st.to);if(!e)continue;st.t=e;st.v='go'}return st}
  if(isNight()){const sl=sleepStep();if(sl)return sl}
  /* after the first fire, the two lessons that open the storybook's depth come before any region's tour: lean in, then sit */
  if(S.lit&&!taught('hold')){const t=thingsIn(S.place).find(t=>t.world&&PLACES[call(t.world,S)]);if(t)return{t:t.id,hold:1}}
  if(S.lit&&!taught('sit')&&taught('hold')&&P().sit!==false&&!STL.sitting)return{sit:1};
  /* the current goal's step comes before the other regions' steps */
  {const gs=goalStep();if(gs)return gs}
  let low=null;
  for(const g of GUIDES){const st=call(g,S,{page:null});if(!st||st.choice!=null)continue;
    if(st.to&&!st.t){const e=pathTo(st.to);if(!e)continue;st.t=e;st.v='go'}
    if(st.prio=='low'){if(!low)low=st;continue}
    return st}
  /* then the oldest open question: the place where it might be answered, with the question as the hint */
  {const qs=questionStep();if(qs)return qs}
  /* while a goal or a question is open, the untouched and the unseen wait behind the regions' own low steps */
  const open=!!BL.goal()||qOpen().length>0;
  if(open&&low)return low;
  /* after the first fire: lean in, then sit */
  if(!taught('hold')){const t=thingsIn(S.place).find(t=>t.world&&PLACES[call(t.world,S)]);if(t)return{t:t.id,hold:1}}
  if(!taught('sit')&&taught('hold')&&P().sit!==false&&!STL.sitting)return{sit:1};
  /* later: something here not yet touched, then somewhere not yet been, anywhere on the map */
  /* (with a goal or a question open, these last resorts carry its words instead of the old ones) */
  const why=open?(()=>{const g=BL.goal();if(g&&g.why)return cap(plainOf(call(g.why,S)||''));const q=qOpen()[0];return q?plain(call(QUESTIONS[q].q,S)||''):null})():null;
  const un=thingsIn(S.place).find(t=>!S.seen[t.id]&&!goOf(t));if(un)return{t:un.id,hint:open?why:"Something here you haven't touched.",soft:1,prio:'low'};
  const w=nearUnseen();if(w){const nm=plainOf((PLACES[w.place]||{}).where||'');return{t:w.exit,v:'go',hint:open?why:nm?`Somewhere you haven't been: ${lcf(nm)}.`:"Somewhere you haven't been.",soft:1,prio:'low'}}
  if(low)return low;
  if(P().sit!==false&&!STL.sitting)return{sit:1,soft:1,rest:1,hint:'Sit a while. When you are still, things come close.'};
  return null}
/* a label as the guide says it: "Tap her eye.", "Tap your coat.", but "Tap Juniper." */
const NAMES=['Juniper','Bramble','Speckle','Yoshua','Amiya','Aja'];
function coachName(x){let s=plainOf(x||'it');const w=s.split(' ')[0];
  if(!NAMES.includes(w.replace(/[^A-Za-z]/g,'')))s=s.charAt(0).toLowerCase()+s.slice(1);
  return s.replace(/\bmy\b/g,'your').replace(/\bMy\b/g,'Your').replace(/\bme\b/g,'you').replace(/\bI\b/g,'you')}
/* what to show for a step: target, words, and whether it is a first-time lesson (shown at once) or a hint (after idle) */
function cue(){
  if(!S||!BL.ready||PD.on||DRAG.on||$('helpc').classList.contains('on'))return null;
  /* the book open: after a look, the way back is Close */
  if($('book').classList.contains('on')){const c=$('book').querySelector('.close');return c?{el:c,text:null,teach:0,key:'bk',flow:'book'}:null}
  if(CO.flash&&now()<CO.flash.until)return{el:CO.flash.el,text:CO.flash.text,teach:1,key:'fl'+CO.flash.text,flow:'flash',scene:!CO.flash.el};
  if(RHY.on){const [x,y]=RHY.o.at||[800,700];return{t:{at:[x,y,95,95]},text:taught('rhythm')?null:'Tap with the glow. Slowly.',teach:1,key:'rhy',flow:'rhy'}}
  const st=stepNow();if(!st)return null;const k=cue0(st);
  if(k){k.flow=[st.t,st.v,st.down,st.item,st.turn,st.sit,st.mw,st.hold,st.vis].join('|');k.hint2=st.hint2||null;if(st.big)CO.bigT=now()}
  return k}
function cue0(st){
  if(PM.on){if(st.choice==null)return null;const b=$('choices').querySelectorAll('button')[st.choice];return b&&!$('choices').classList.contains('wait')?{el:b,text:null,teach:!st.soft,key:'pc'+PM.id+st.choice}:null}
  if(st.mw)return{scene:1,text:'Hold again to go deeper. Tap anywhere to come back up.',teach:!taught('rise'),key:'mw'};
  if(st.vis){const b=[...document.querySelectorAll('#journal .dgo')].pop();const v=HS.VISM[S.vis.id]||{};
    /* P0: the invitation is only ringed while it can be seen whole inside the journal; else it is brought in, else the bird is ringed */
    const inJ=()=>{if(!b||!b.isConnected)return false;const j=$('journal').getBoundingClientRect(),q=b.getBoundingClientRect();return q.height>0&&q.top>=j.top-1&&q.bottom<=j.bottom+1};
    if(b&&b.isConnected&&!inJ()){try{scrollJ();if(!inJ())b.scrollIntoView({block:'nearest'})}catch(e){}}
    if(b&&inJ())return{el:b,text:taught('vis')?st.hint||null:'Tap to stay a while.',teach:!taught('vis'),key:'vis'};
    const a=atOf(v,{art:placeArt(),k:S.place}),gl=v.glow||[0,-40,70];
    return{t:{at:[a.x+gl[0]*a.s,a.y+gl[1]*a.s,Math.max(60,gl[2]*a.s),Math.max(60,gl[2]*a.s)]},text:taught('vis')?null:'Something has come close. Tap it to stay a while.',teach:!taught('vis'),key:'visp'}}
  if(st.sit){const r=!!st.rest||!!st.sleep;return{el:$('sitb'),text:st.hint&&r?st.hint:'Tap Sit to stay a while. When you are still, things come close.',teach:st.sleep?!taught('sleep'):!r,key:st.sleep?'sleepsit':r?'rest':'sit',soft:st.soft}}
  /* sitting is its own quiet; after half a minute with nothing coming, the guide shows the next thing again */
  if(STL.sitting&&now()-(STL.sitT||0)<30000)return null;
  if(st.down&&has(st.down)){const nm=shortName(st.down),sl=at(st.down),slot=document.querySelector(`#dock [data-slot="${sl}"]`);
    if(SEL.id!==st.down)return{el:slot,text:`Your hands are full. Tap the ${nm}, then the ground, to set it down.`,teach:1,key:'down'+st.down,dock:1};
    const dt=$('dock').getBoundingClientRect().top;const [x,y]=toArt(innerWidth/2,dt-70);return{t:{at:[x,y,120,70]},text:'Now tap the ground here.',teach:1,key:'downg'+st.down}}
  const t=THINGS[st.t];
  if(st.item&&has(st.item)){const nm=shortName(st.item),sl=at(st.item),slot=document.querySelector(`#dock [data-slot="${sl}"]`);
    if(st.turn&&SEL.id==st.item){const hp=document.querySelector('#hpetals .petal[data-v="turn"]');if(hp)return{el:hp,text:taught('turn')?null:'Tap Turn it over.',teach:!taught('turn'),key:'turnP'+st.item,tk:'turn',dock:1}}
    /* two held things to put together: the first, then the second, then the combo's own word */
    if(st.with&&has(st.with)&&!t){const nm2=shortName(st.with),s2=document.querySelector(`#dock [data-slot="${at(st.with)}"]`);
      if(SEL.id==st.item){const cp=document.querySelector('#hpetals .petal[data-v="combo"]');
        if(cp&&HP.combo&&HP.combo.b==st.with)return{el:cp,text:taught('combo')?null:`Tap ${cp.textContent}.`,teach:!taught('combo'),key:'cmbP'+st.item+st.with,dock:1};
        return{el:s2,text:taught('combo')?st.hint||null:`Now tap the ${nm2}, to put them together.`,teach:!taught('combo'),key:'cmb2'+st.item+st.with,dock:1}}
      return{el:slot,text:taught('combo')?st.hint||null:`To put the ${nm} with the ${nm2}: tap the ${nm} first.`,teach:!taught('combo'),key:'cmb1'+st.item+st.with,dock:1}}
    if(st.turn)return{el:slot,text:SEL.id==st.item?`Tap the ${nm} again to turn it over.`:`Tap the ${nm} in your hand, then tap it again to turn it over.`,teach:!taught('turn'),key:'turn'+st.item+(SEL.id?1:0),tk:'turn',dock:1};
    if(t&&FAN.t===t){const pb=$('petals').querySelector('.petal[data-v="use"]');if(pb)return{el:pb,text:null,teach:!taught('use'),key:'useP'+t.id}}
    if(SEL.id!==st.item)return{el:slot,text:taught('use')?st.hint||`Try the ${nm} from your hand.`:`To use the ${nm}: tap it in your hand.`,teach:!taught('use'),key:'sel'+st.item+t.id,dock:1};
    if(t)return{t,text:taught('use')?st.hint||null:`Now tap ${coachName(t.label)}.`,teach:!taught('use'),key:'use'+st.item+t.id}}
  if(!t||!thingsIn(S.place).includes(t))return null;
  if(FAN.t===t&&st.v&&!$('petals').querySelector(`.petal[data-v="${st.v}"]`)){
    /* P0: the ringed word is not on the fan: ring the first word there is, and say so to the developer once */
    const p0=$('petals').querySelector('.petal');if(p0){if(!CO.vwarn[t.id+st.v]){CO.vwarn[t.id+st.v]=1;console.warn('[guide] verb',st.v,'not on the fan of',t.id)}
      return{el:p0,text:null,teach:0,key:'p0'+t.id+st.v}}}
  /* P0: a way on with its name printed on the screen: the name is the button, so the name is what is ringed */
  if(st.v=='go'&&FAN.t!==t){const xc=document.querySelector(`#xl .xchip[data-x="${CSS.escape(t.id)}"]`);
    if(xc&&xc.isConnected&&xc.offsetWidth&&!xc.classList.contains('hid')){const nm0=exitName(t);
      return{el:xc,chip:1,text:!taught('walk')?(st.say||`The way on: tap ${lcf(nm0)}.`):st.hint||null,teach:!taught('walk'),key:'xc'+t.id,soft:st.soft}}}
  if(FAN.t===t&&st.v){const pb=$('petals').querySelector(`.petal[data-v="${st.v}"]`);if(pb){
    const vn=pb.textContent;
    if(!taught('petal'))return{el:pb,text:`Words rise from what you touch. Tap ${vn}.`,teach:1,key:'p'+t.id+st.v};
    if(st.v=='take'&&!taught('take'))return{el:pb,text:`Tap ${vn}. It goes into your hands, below.`,teach:1,key:'p'+t.id+st.v};
    if(st.v=='go'&&!taught('walk'))return{el:pb,text:`Tap ${vn} to walk there.`,teach:1,key:'p'+t.id+st.v};
    if(st.v=='read'&&!taught('read'))return{el:pb,text:`Tap ${vn}.`,teach:1,key:'p'+t.id+st.v};
    if(st.sleep&&!taught('sleep'))return{el:pb,text:`Tap ${vn}.`,teach:1,key:'p'+t.id+st.v};
    return{el:pb,text:null,teach:!!CO.teach,key:'p'+t.id+st.v}}}
  const nm=coachName(t.label);
  if(!taught('tap'))return{t,text:st.say||`Tap ${nm}.`,teach:1,key:'tap'+t.id};
  if(st.hold&&FAN.t===t){const pb=$('petals').querySelector('.petal[data-v="lean"]');if(pb)return{el:pb,text:'Or tap Look closer.',teach:1,key:'leanP'+t.id}}
  if(st.hold){const m=S.holdMiss||0;return{t,text:m>=2?'Press and keep your finger down.':`Hold your finger on ${nm} to look closer.`,teach:!taught('hold'),key:'hold'+t.id+(m>=2?'p':''),press:m>=2}}
  /* a small world is for looking first: the way back up is shown only after a few quiet seconds inside */
  if(st.rise&&now()-(CO.worldT||0)<7000)return null;
  if(st.rise)return{t,text:'Tap here to come back up.',teach:!taught('rise'),key:'rise'+t.id};
  if(st.sleep)return{t,text:st.say,teach:!taught('sleep'),key:'sleep'+t.id};
  if(st.v=='go'&&!taught('walk'))return{t,text:st.say||`The way on: tap ${nm}.`,teach:1,key:'walk'+t.id};
  if(st.v=='take'&&!taught('take'))return{t,text:st.say||`Tap ${nm}. You can pick it up.`,teach:1,key:'take'+t.id};
  return{t,text:st.hint||st.say||null,teach:0,key:'h'+t.id+(st.v||''),soft:st.soft}}
function coachHide(){const c=$('coach');if(c)c.classList.remove('on','teach','shim','cpress');CO.tgt=null;CO.shown='';lowRing(false);document.querySelectorAll('#xl .xchip.under').forEach(x=>x.classList.remove('under'));chipsSoon()}
function coachTick(){
  const c=$('coach');if(!c)return;
  try{needUI();wxUI()}catch(e){console.warn('[blend] need',e)}
  /* a visitor arriving, the eye's tags, or a big moment (a fire catching): the guide waits */
  if(now()<CO.hold||now()<(CO.eye||0)||now()-CO.bigT<6000){coachHide();return}
  if(TY.job&&!CO.teach&&now()-(TY.job.t0||0)<12000)CO.last=Math.max(CO.last,now()-SHIMMER+1500);   /* the quiet starts when the ink dries */
  let k=null;try{k=cue()}catch(e){console.warn('[blend] guide',e)}
  if(!k){CO.step=null;CO.force=0;coachHide();return}
  try{CO.step=stepNow()}catch(e){}
  if(k.key!==CO.key)CO.key=k.key;
  /* a new step starts its own quiet time; a soft one (just something untouched) waits longer */
  if(k.flow!==CO.stepFlow){CO.stepFlow=k.flow;CO.last=Math.max(CO.last,now()+(k.soft?8000:0))}
  const quiet=now()-CO.last,idle=idleMs();
  const kept=CO.flow===k.flow&&now()-CO.flowT<15000&&CO.stage>=2;
  let stage=k.teach?3:quiet>=idle||kept||now()<(CO.force||0)?2:quiet>=SHIMMER?1:0;
  if(!stage){CO.shown='';coachHide();return}
  let text=stage==1?null:k.text;
  /* the words wait for the hand to finish its line (a ring alone meanwhile), at most a few seconds */
  if(text&&TY.job&&!k.el&&now()-(TY.job.t0||0)<2500)text=null;
  if(stage==2&&!k.teach&&k.hint2&&quiet>=idle*2)text=k.hint2;
  /* 4.1: once the first fire is behind me and the intention line is up, it says the why: a hint is a ring alone, words
     only on the second quiet spell (or when the line is tapped) */
  else if(stage==2&&!k.teach&&text&&S.lit&&now()>=(CO.force||0)&&$('need')&&$('need').classList.contains('on')&&quiet<idle*2)text=null;
  const key=k.key+'|'+stage+'|'+(text||'');
  CO.teach=!!k.teach;CO.tgt=k;CO.flow=k.flow;if(stage>=2)CO.flowT=now();CO.stage=stage;
  if(CO.shown!==key){CO.shown=key;
    CO.bub.textContent=text||'';CO.bub.classList.toggle('none',!text);c.classList.toggle('teach',!!k.teach);c.classList.toggle('shim',stage==1);c.classList.toggle('cpress',!!k.press);
    c.classList.remove('on');void c.offsetWidth;c.classList.add('on');
    }
  /* the picture turns to a ringed thing once per step, but never against a player who is looking around */
  if(k.t&&k.t.at&&(CO.eased!==k.key||now()-(CO.easedT||0)>6000)&&now()-(PAN.userT||0)>4000){const [x,,rx]=k.t.at,l=artX(x-rx)+PAN.x,r=artX(x+rx)+PAN.x;
    if(CO.eased!==k.key||l<0||r>PAN.W0){CO.eased=k.key;CO.easedT=now();
      /* 3.14: the first time the next thing is off the picture's edge, the picture is not turned for you at once: an
         arrow at that edge, and the words, then (if the finger did not) the picture turns by itself */
      if((l<0||r>PAN.W0)&&k.t.id&&!taught('pan')&&!k.teach){teach('pan');const side=l<0?'l':'r';panHint(side);coachSay('Drag the picture sideways to look that way.',null,3400);CO.panWait={t:k.t,until:now()+3600};
        const kt=k.t,pl=S.place,kk=k.key;setTimeout(()=>{if(S.place==pl&&CO.tgt&&CO.tgt.key==kk&&!PM.on&&now()-(PAN.userT||0)>3000)ringInView(kt)},3500);return}
      ringInView(k.t)}}
  coachPos();chipsSoon()}
/* a ringed thing is kept wholly on screen: ease the picture until the ring is inside a 40 px margin */
function panHint(side){if(still())return;const sc=$('scene');const d=document.createElement('div');d.className='panhint '+side;d.setAttribute('aria-hidden','true');sc.appendChild(d);setTimeout(()=>d.remove(),3600)}
function ringInView(t){const [x,,rx]=t.at;const l=artX(x-rx)+PAN.x,r=artX(x+rx)+PAN.x;if(l<40||r>PAN.W0-40)centerOn(x,true)}
function coachPos(){const k=CO.tgt,c=$('coach');if(!k||!c||!c.classList.contains('on'))return;
  let r;const sr=$('scene').getBoundingClientRect();
  if(k.el){if(!k.el.isConnected){CO.shown='';CO.key='';return}const b=k.el.getBoundingClientRect();const pad=k.round?0:16;r={x:b.left+b.width/2,y:b.top+b.height/2,w:b.width+pad,h:b.height+pad}}
  else if(k.t){const [x,y,rx,ry]=k.t.at;const a=toScreen(x-rx,y-ry),b=toScreen(x+rx,y+ry);
    const w=Math.max(54,Math.min(230,b[0]-a[0]+18)),h=Math.max(54,Math.min(180,b[1]-a[1]+18));
    /* a thing at the very edge of the art: ring the part of it that is on screen */
    r={x:Math.max(sr.left+26,Math.min(sr.right-26,sr.left+(a[0]+b[0])/2)),y:Math.max(sr.top+24,Math.min(sr.bottom-24,sr.top+(a[1]+b[1])/2)),w,h};
    /* P0: the middle of the ring must be the thing itself under a finger, not a name or a button over it: find a clear spot */
    if(k.t.id&&THINGS[k.t.id]){const c=clearPoint(k.t,r);if(c){r.x=c[0];r.y=c[1]}}}
  else if(k.scene){r={x:sr.left+sr.width/2,y:sr.top+sr.height*.5,w:0,h:0}}
  if(!r)return;
  CO.rc={x:r.x,y:r.y,w:r.w};
  /* where the ring has been in the last moment: a finger that comes down while the picture turns still means the ringed thing */
  if(k.t&&k.t.id&&r.w){const t0=now();CO.rch=(CO.rch||[]).filter(q=>t0-q.t<900&&q.id===k.t.id);CO.rch.push({x:r.x,y:r.y,w:r.w,h:r.h||r.w,t:t0,id:k.t.id})}
  const ring=CO.ring;ring.style.display=r.w?'':'none';ring.style.width=r.w+'px';ring.style.height=r.h+'px';ring.style.transform=`translate3d(${f(r.x-r.w/2)}px,${f(r.y-r.h/2)}px,0)`;
  /* a ring low in the picture: the journal sheet stops overlapping it */
  lowRing(!k.el&&r.y+r.h/2>sr.top+sr.height*.85&&r.y<sr.bottom+10);
  const bub=CO.bub;
  /* a name under the ring steps back and lets the finger through to the thing, words or no words */
  const underRing=x=>{const q=x.getBoundingClientRect(),rl=r.x-r.w/2,rt=r.y-r.h/2;return !!r.w&&!k.el&&q.right>rl+8&&q.left<rl+r.w-8&&q.bottom>rt+8&&q.top<rt+r.h-8};
  if(bub.classList.contains('none')){document.querySelectorAll('#xl .xchip').forEach(x=>x.classList.toggle('under',x!==k.el&&underRing(x)));return}
  const bw=Math.min(300,innerWidth-24);bub.style.maxWidth=bw+'px';const bh=bub.offsetHeight||40,ww=bub.offsetWidth||bw;
  let bx=Math.max(12,Math.min(innerWidth-12-ww,r.x-ww/2));
  const dockTop=$('dock').getBoundingClientRect().top;
  const pet=k.el&&k.el.classList&&k.el.classList.contains('petal')&&!k.el.closest('#hpetals');
  const hpet=k.el&&k.el.closest&&!!k.el.closest('#hpetals');
  /* above the ring, but never in the top band (the place name, the eye, ?); else below it */
  const topMin=sr.top+64;
  let by=r.y-r.h/2-12-bh;
  if(pet||by<topMin&&!(k.el&&r.y>dockTop-4))by=r.y+r.h/2+12;
  if(pet){const ps=[...$('petals').querySelectorAll('.petal')].map(x=>x.getBoundingClientRect().bottom);by=Math.max(by,Math.max(...ps)+12)}
  if(k.el&&r.y>dockTop-4||hpet)by=r.y-r.h/2-12-bh;
  if(by+bh>innerHeight-8)by=innerHeight-8-bh;
  /* 3.9: the words never sit over what they point at, a printed name, or the line the hand just wrote: try the other
     side, then beside, and keep the place that covers least */
  if(!pet&&!hpet&&!(k.el&&r.y>dockTop-4)){
    const avoid=[...document.querySelectorAll('#xl .xchip:not(.hid)')].filter(x=>x!==k.el).map(x=>x.getBoundingClientRect());
    const lp=[...document.querySelectorAll('#journal p')].pop();if(lp){const q=lp.getBoundingClientRect(),j=$('journal').getBoundingClientRect();if(q.bottom>j.top&&q.top<j.bottom)avoid.push({left:q.left,right:q.right,top:Math.max(q.top,j.top),bottom:Math.min(q.bottom,j.bottom)})}
    const tgt={left:r.x-r.w/2,right:r.x+r.w/2,top:r.y-r.h/2,bottom:r.y+r.h/2};
    const ov=(x,y)=>{let a=0;const cut=q=>Math.max(0,Math.min(x+ww,q.right)-Math.max(x,q.left))*Math.max(0,Math.min(y+bh,q.bottom)-Math.max(y,q.top));
      for(const q of avoid)a+=cut(q);return a+cut(tgt)*4+(y<topMin?2000:0)+(y+bh>innerHeight-8?4000:0)};
    const ys=[by,r.y-r.h/2-12-bh,r.y+r.h/2+12],xs=[bx,Math.max(12,Math.min(innerWidth-12-ww,r.x-r.w/2-ww-10)),Math.max(12,Math.min(innerWidth-12-ww,r.x+r.w/2+10))];
    let best=[bx,by],bs=ov(bx,by);if(bs>0)for(const y of ys)for(const x of xs){const v=ov(x,y);if(v<bs-1){bs=v;best=[x,y]}}
    [bx,by]=best}
  /* the hand's printed tag, when it shows, sits just above the words */
  const g=$('stag');if(g&&g.classList.contains('on')&&k.dock){const gt=by-g.offsetHeight-8;g.style.top=Math.max(8,gt)+'px'}
  bub.style.transform=`translate3d(${f(bx)}px,${f(by)}px,0)`;
  /* an exit name under the words steps back, so the two never print over each other */
  /* (a name under the ring steps back too, and lets the finger through to the thing) */
  document.querySelectorAll('#xl .xchip').forEach(x=>{if(x===k.el){x.classList.remove('under');return}const q=x.getBoundingClientRect();x.classList.toggle('under',(q.right>bx&&q.left<bx+ww&&q.bottom>by&&q.top<by+bh)||underRing(x))});
  /* the words can change height after this frame (new text): place once more when it settles */
  if(!CO.posAgain){CO.posAgain=1;requestAnimationFrame(()=>{CO.posAgain=0;if(bub.offsetHeight!==bh)coachPos()})}}
/* a spot inside the thing's shape where a finger lands on the thing (nearest the middle first) */
function clearPoint(tt,r){const t=THINGS[tt.id];const ok=(x,y)=>{const el=document.elementFromPoint(x,y);if(!el)return false;
    if(el.closest&&(el.closest('#xl')||el.closest('.petal')||el.closest('.ptitle')||el.closest('.rtag')||el.closest('.tools')||el.closest('.where')||el.closest('#sheet')||el.closest('#dock')))return false;
    const h=thingAt(x,y);return !!(h&&h.t===t)};
  if(ok(r.x,r.y))return null;const sr=$('scene').getBoundingClientRect();
  for(const f0 of [.3,.55,.8])for(let i=0;i<12;i++){const a=i/12*Math.PI*2,x=r.x+Math.cos(a)*r.w/2*f0,y=r.y+Math.sin(a)*r.h/2*f0;
    if(x<sr.left+8||x>sr.right-8||y<sr.top+8||y>sr.bottom-8)continue;if(ok(x,y))return[x,y]}
  return null}
function lowRing(on){const a=$('app');if(a&&a.classList.contains('lowring')!==!!on)a.classList.toggle('lowring',!!on)}

/* ================= exits: names printed on the screen, never cut off =================
   Each way on carries a small chip with the name of where it leads, kept inside the screen. An exit out of view is
   pinned to that edge ("‹ The kitchen"); tapping it turns the picture toward it. */
const XL={raf:0};
function chipsSoon(){if(XL.raf)return;XL.raf=requestAnimationFrame(()=>{XL.raf=0;try{chips()}catch(e){console.warn('[blend] chips',e)}})}
const exitDir=t=>{const [x,y]=t.at;return t.rise?'u':x<300?'l':x>1300?'r':y>800?'d':'u'};
function exitName(t){const g=goOf(t);if(!g)return '';if(t.rise)return plainOf(t.label||'Back up');return g=='@rise'?plainOf(t.label||'Back up'):plainOf((PLACES[g]||{}).where||t.label||'')}
function zones(sr){const z=[];const add=el=>{if(!el)return;const b=el.getBoundingClientRect();if(b.width&&b.height)z.push({x:b.left-sr.left-4,y:b.top-sr.top-4,w:b.width+8,h:b.height+8})};
  const w=$('where');if(w&&w.textContent)add(w);/* kept clear even while it fades in, so it never lands on a name */add(document.querySelector('#scene .tools'));{const sb=$('signsb');if(sb&&sb.classList.contains('on'))add(sb)}return z}
const hitR=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
/* find a free spot for a w x h box near (x,y): the nearest free height in its column, then the columns beside it;
   null when there is none */
function freeSpot(placed,x,y,w,h,ymin,ymax,xs,far){const W0=PAN.W0||innerWidth;
  for(const dx of xs||[0]){const xx=Math.max(4,Math.min(W0-4-w,x+dx));let best=null,bd=1e9;
    for(let yy=ymin;yy<=ymax-h;yy+=3){const rc={x:xx,y:yy,w,h};if(placed.some(b=>hitR(b,rc)))continue;const d=Math.abs(yy-y);if(d<bd){bd=d;best=rc}}
    if(best&&(far||bd<Math.max(90,h*3)))return best}
  return null}
function chips(){
  const L=$('xl');if(!L)return;
  if(!S||PM.on||S.mwv||!BL.ready){if(L.firstChild)L.innerHTML='';return}
  const sc=$('scene'),sr=sc.getBoundingClientRect(),W0=sr.width,H0=sr.height;
  const ex=thingsIn(S.place).filter(t=>goOf(t));
  const keep=new Set();const placed=zones(sr);const edge={l:[],r:[]},mid=[];
  const ringT=CO.tgt&&CO.tgt.t&&CO.bub&&!CO.bub.classList.contains('none')&&$('coach').classList.contains('on')?CO.tgt.t:null;
  /* two ways on that would print the same name (or a way back to where I stand): each shows its own label instead */
  const nm0={};for(const t of ex){const n=exitName(t);nm0[n]=(nm0[n]||0)+1}
  const nameOf=t=>{const n=exitName(t),g=goOf(t);return (nm0[n]>1||g==S.place)&&t.label?plainOf(t.label):n};
  for(const t of ex){const name=nameOf(t);if(!name)continue;keep.add(t.id);
    let el=L.querySelector(`[data-x="${CSS.escape(t.id)}"]`);
    if(!el){el=document.createElement('button');el.type='button';el.className='xchip';el.dataset.x=t.id;el.tabIndex=-1;el.setAttribute('aria-hidden','true');
      /* an edge chip turns the picture toward the way, and opens its words there */
      /* any exit name walks you that way in one tap */
      el.onclick=e=>{e.stopPropagation();const tt=THINGS[el.dataset.x];if(!tt||!S||PM.on||!thingsIn(S.place).includes(tt))return;try{HS.gesture()}catch(_){}buzz(6);
        /* a name that had not stepped back yet from a ring that just moved onto it: the finger meant the ringed thing */
        {const rt=e.clientX||e.clientY?ringedAt(e.clientX,e.clientY):null;if(rt&&rt!==tt&&!goOf(rt)){PAN.userT=0;tapAt(e.clientX,e.clientY);return}}PAN.userT=0;S.seen[tt.id]=1;verb(tt.id,'go')};L.appendChild(el)}
    const dir=exitDir(t),[x,y,rx,ry]=t.at,c=toScreen(x,y),top=toScreen(x,y-ry),hx=Math.max(rx,50),e0=toScreen(x-hx,y)[0],e1=toScreen(x+hx,y)[0];
    /* pinned to the edge only when none of it can be touched on screen */
    const out=e1<8?'l':e0>W0-8?'r':'';
    const txt=out=='l'?'‹ '+name:out=='r'?name+' ›':name;
    if(el._txt!==txt){el._txt=txt;el.innerHTML=(out?'':`<i class="xa xa-${dir}" aria-hidden="true"></i>`)+`<span class="xt">${esc(txt)}</span>`}
    el.classList.toggle('edge',!!out);el.classList.toggle('seen',!!S.seen[t.id]);el.classList.toggle('hid',ringT===t);
    if(out)edge[out].push({el,y:c[1]});else mid.push({el,dir,c,top})}
  /* edge chips first: pinned, stacked with room for a finger, clear of the top band */
  for(const side of ['l','r']){for(const o of edge[side].sort((a,b)=>a.y-b.y)){const w=o.el.offsetWidth,h=Math.max(44,o.el.offsetHeight),x=side=='l'?4:W0-4-w;
    const rc=freeSpot(placed,x,o.y-h/2,w,h,56,H0-26)||freeSpot(placed,x,o.y-h/2,w,h,4,H0-4,null,1)||{x,y:Math.max(56,Math.min(H0-h-26,o.y-h/2)),w,h};placed.push(rc);o.el.style.transform=`translate3d(${f(rc.x)}px,${f(rc.y)}px,0)`}}
  /* mid chips keep a whole finger's height (44 px) clear around them, so a neighbour's hit zone never eats theirs */
  for(const o of mid){const {el,dir,c,top}=o;const w=el.offsetWidth,h0=el.offsetHeight,h=Math.max(44,h0),pd=(h-h0)/2;
    const cx=Math.max(12+w/2,Math.min(W0-12-w/2,dir=='l'?Math.max(c[0],top[0]):dir=='r'?Math.min(c[0],top[0]):top[0]));
    const cy=dir=='d'?c[1]:top[1]-h0/2-6;
    const rc=freeSpot(placed,cx-w/2,cy-h/2,w,h,4,H0-26,[0,-w/2-6,w/2+6])||freeSpot(placed,cx-w/2,cy-h/2,w,h,4,H0-26,[0,-w/2-6,w/2+6,-w-8,w+8],1)||{x:cx-w/2,y:Math.max(4,Math.min(H0-h-26,cy-h/2)),w,h};placed.push(rc);el.style.transform=`translate3d(${f(rc.x)}px,${f(rc.y+pd)}px,0)`}
  L.querySelectorAll('.xchip').forEach(el=>{if(!keep.has(el.dataset.x))el.remove()})}

/* the eye: every touchable thing glows for a moment, with its name, kept on screen and apart from each other */
function reveal(){if(!S||PM.on)return;const sc=$('scene');sc.classList.remove('reveal');void sc.offsetWidth;sc.classList.add('reveal');
  CO.eye=now()+3400;coachHide();cancelAnimationFrame(XL.raf);XL.raf=0;try{chips()}catch(e){}
  sc.querySelectorAll('.rtag,.redge').forEach(x=>x.remove());const sr=sc.getBoundingClientRect(),W0=sr.width,H0=sr.height;
  const placed=zones(sr);document.querySelectorAll('#xl .xchip:not(.hid)').forEach(el=>{const b=el.getBoundingClientRect();placed.push({x:b.left-sr.left-3,y:b.top-sr.top-3,w:b.width+6,h:b.height+6})});
  const list=thingsIn(S.place).filter(t=>!goOf(t)).map(t=>({t,p:toScreen(t.at[0],t.at[1]-t.at[3]),c:toScreen(t.at[0],t.at[1])})).sort((a,b)=>a.p[1]-b.p[1]);
  const offL=list.filter(o=>o.c[0]<0).length,offR=list.filter(o=>o.c[0]>W0).length;
  const edgeTag=(side,n)=>{const d=document.createElement('button');d.type='button';d.className='redge '+side;d.textContent=side=='l'?`‹ ${n} more`:`${n} more ›`;
    d.onclick=e=>{e.stopPropagation();PAN.userT=now();setPan(PAN.x+(side=='l'?1:-1)*W0*.8,true);setTimeout(reveal,650)};sc.appendChild(d);
    const w=d.offsetWidth,h=d.offsetHeight,rc=freeSpot(placed,side=='l'?6:W0-6-w,H0/2-h/2,w,h,56,H0-26)||freeSpot(placed,side=='l'?6:W0-6-w,H0/2-h/2,w,h,4,H0-4);
    if(!rc){d.remove();return}placed.push(rc);d.style.top=f(rc.y)+'px'};
  if(offL)edgeTag('l',offL);if(offR)edgeTag('r',offR);
  for(const {t,p,c} of list){if(c[0]<0||c[0]>W0)continue;
    const d=document.createElement('button');d.type='button';d.className='rtag';d.textContent=plainOf(t.label||'Something');d.dataset.t=t.id;
    d.onclick=e=>{e.stopPropagation();try{HS.gesture()}catch(_){}buzz(6);const q=d.getBoundingClientRect(),sr2=$('scene').getBoundingClientRect();tagsOff();notice(t,q.left+q.width/2-sr2.left,q.top+q.height/2-sr2.top)};sc.appendChild(d);
    const w=d.offsetWidth,h=d.offsetHeight;const cx=Math.max(w/2+8,Math.min(W0-w/2-8,c[0]));
    const rc=freeSpot(placed,cx-w/2,p[1]-h-4,w,h,4,H0-24,[0,-w/2-6,w/2+6]);if(!rc){d.remove();continue}placed.push(rc);d.style.left=f(rc.x)+'px';d.style.top=f(rc.y)+'px'}
  /* the names stay until the next tap anywhere (a name is a button: it opens that thing's words) */
  clearTimeout(CO.rt);S.nEye=(S.nEye||0)+1}
function tagsOff(){const sc=$('scene');if(!sc)return;sc.classList.remove('reveal');sc.querySelectorAll('.rtag,.redge').forEach(x=>x.remove())}
addEventListener('pointerdown',e=>{const x=e.target;if(x&&x.closest&&(x.closest('.rtag')||x.closest('.redge')||x.closest('#eyeb')))return;if(document.querySelector('#scene .rtag'))setTimeout(tagsOff,0)},{capture:true});
BL.reveal=reveal;
/* a printed tag over a hand or pack slot: what it holds */
function slotTag(sl,id,selBefore){const b=document.querySelector(`#dock [data-slot="${sl}"]`);if(!b)return;
  const where=sl=='L'?'Left hand':sl=='R'?'Right hand':'Pack';
  let t=id?`${where}: ${(ITEMS[id]||{}).name||id}`:`${where}: empty`;
  const coached=CO.tgt&&CO.tgt.dock&&$('coach').classList.contains('on');
  /* lifting a thing: its words rise above the hand instead (3.11), and its name is under the hand */
  if(id&&!selBefore)return;
  if(id&&selBefore==id)t=`I turn ${(ITEMS[id]||{}).name||'it'} over in my hand.`;
  if(id&&selBefore&&selBefore!=id)t=`Together: ${shortName(selBefore)} and ${shortName(id)}.`;
  let g=$('stag');if(!g){g=document.createElement('div');g.id='stag';g.className='stag';document.body.appendChild(g)}
  g.textContent=t;const r=b.getBoundingClientRect();g.style.left=Math.max(12,Math.min(innerWidth-12-Math.min(300,innerWidth-24),r.left+r.width/2-140))+'px';g.style.top=(r.top-10-(g.offsetHeight||40))+'px';
  g.classList.remove('on');void g.offsetWidth;g.classList.add('on');clearTimeout(g._t);g._t=setTimeout(()=>g.classList.remove('on'),2600);coachPos()}
/* every act answers in the picture too: a soft pulse on the thing (a small shake when it did not take); taking flies
   the thing down into the hand, using flies the held thing out to it, combining brings the two together */
function pulseThing(t,good,bad){if(still()||!t||!t.at)return;const p=toScreen(t.at[0],t.at[1]);const sc=$('scene');
  const d=document.createElement('div');d.className='tpulse'+(good?' good':bad?' bad':'');d.style.left=f(p[0])+'px';d.style.top=f(p[1])+'px';sc.appendChild(d);setTimeout(()=>d.remove(),1300)}
function flyIn(id,t){if(still()||BL.instant)return;setTimeout(()=>{try{const sl=at(id);const b=document.querySelector(`#dock [data-slot="${sl}"]`);if(!b)return;
  const sr=$('scene').getBoundingClientRect();const p=t&&t.at?toScreen(t.at[0],t.at[1]):[sr.width/2,sr.height*.7];
  const x0=sr.left+p[0],y0=sr.top+p[1],r=b.getBoundingClientRect(),x1=r.left+r.width/2,y1=r.top+r.height/2;
  const g=document.createElement('div');g.className='dragghost fly';g.innerHTML=`<svg viewBox="-50 -50 100 100">${iconOf(id)}</svg>`;document.body.appendChild(g);
  g.animate([{transform:`translate3d(${x0}px,${y0}px,0) scale(1)`,opacity:0},{transform:`translate3d(${x0}px,${y0-20}px,0) scale(1.1)`,opacity:1,offset:.25},{transform:`translate3d(${x1}px,${y1}px,0) scale(.8)`,opacity:.9}],{duration:750,easing:'cubic-bezier(.4,0,.3,1)'}).onfinish=()=>{g.remove();buzz(10)};
  setTimeout(()=>g.remove(),1000)}catch(e){}},40)}
function flyOut(id,t){if(still()||BL.instant||!t||!t.at)return;try{const sl=at(id);const b=document.querySelector(`#dock [data-slot="${sl}"]`);if(!b)return;
  const sr=$('scene').getBoundingClientRect(),p=toScreen(t.at[0],t.at[1]),r=b.getBoundingClientRect();
  const g=document.createElement('div');g.className='dragghost fly';g.innerHTML=`<svg viewBox="-50 -50 100 100">${iconOf(id)}</svg>`;document.body.appendChild(g);
  const x0=r.left+r.width/2,y0=r.top+r.height/2,x1=sr.left+p[0],y1=sr.top+p[1];
  g.animate([{transform:`translate3d(${x0}px,${y0}px,0) scale(.8)`,opacity:.9},{transform:`translate3d(${x1}px,${y1}px,0) scale(1.08,.92)`,opacity:1,offset:.85},{transform:`translate3d(${x1}px,${y1}px,0) scale(1)`,opacity:0}],{duration:560,easing:'cubic-bezier(.4,0,.3,1)'}).onfinish=()=>g.remove();
  setTimeout(()=>g.remove(),900)}catch(e){}}
function flyMeet(a,b){if(still()||BL.instant)return;try{const A=document.querySelector(`#dock [data-slot="${at(a)}"]`),B=document.querySelector(`#dock [data-slot="${at(b)}"]`);if(!A||!B)return;
  const ra=A.getBoundingClientRect(),rb=B.getBoundingClientRect(),mx=(ra.left+ra.right+rb.left+rb.right)/4,my=Math.min(ra.top,rb.top)-40;
  [[a,ra],[b,rb]].forEach(([id,r])=>{const g=document.createElement('div');g.className='dragghost fly';g.innerHTML=`<svg viewBox="-50 -50 100 100">${iconOf(id)}</svg>`;document.body.appendChild(g);
    g.animate([{transform:`translate3d(${r.left+r.width/2}px,${r.top+r.height/2}px,0) scale(.8)`,opacity:.9},{transform:`translate3d(${mx}px,${my}px,0) scale(1)`,opacity:1,offset:.7},{transform:`translate3d(${mx}px,${my}px,0) scale(1.35)`,opacity:0}],{duration:620,easing:'cubic-bezier(.4,0,.3,1)'}).onfinish=()=>g.remove();setTimeout(()=>g.remove(),900)})}catch(e){}}
/* how to play, on one card */
const HELP=["Tap things in the picture. Words rise from them: Take, Open, Go. Tap one to act.","Drag the picture sideways to look around.","What you take goes into your hands, at the bottom. Tap it there, then tap a thing, to use it.","Tap a held thing twice to turn it. Tap one, then another, to put them together.","Tap a held thing, then the ground, to set it down.","Hold a thing to look closer. Tap Sit to wait and watch."];
function openHelp(){const h=$('helpc');h.innerHTML=`<div class="hcard" role="dialog" aria-label="How to play"><h2>How to play</h2><ol>${HELP.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="hnote">The eye button shows everything you can touch. The journal writes down what you do.</p><button type="button" class="hok">Back to the picture</button></div>`;
  h.classList.add('on');coachHide();h.onclick=e=>{if(e.target.closest('.hok')||e.target===h){h.classList.remove('on');CO.shown='';coachTick()}}}
BL.help=openHelp;
/* touch: a small pulse under the finger, where the phone can (and the player has not turned it off) */
function buzz(p){try{if(!p||still()||!navigator.vibrate||localStorage.getItem('homestead_blend_touch')==='0')return;navigator.vibrate(p)}catch(e){}}
BL.buzz=buzz;
function coachInit(){
  const c=document.createElement('div');c.id='coach';c.className='coach';c.setAttribute('aria-live','polite');
  c.innerHTML='<div class="cring" aria-hidden="true"></div><div class="cbub"></div>';document.body.appendChild(c);
  CO.ring=c.querySelector('.cring');CO.bub=c.querySelector('.cbub');
  $('eyeb').onclick=e=>{e.stopPropagation();try{HS.gesture()}catch(_){}buzz(6);reveal()};
  $('helpb').onclick=e=>{e.stopPropagation();try{HS.gesture()}catch(_){}buzz(6);openHelp()};
  ['eyeb','helpb'].forEach(id=>$(id).addEventListener('pointerdown',e=>e.stopPropagation()));
  setInterval(()=>{if(!document.hidden)coachTick()},350);
  addEventListener('resize',()=>{coachPos();chipsSoon()})}
BL.step=()=>{try{return stepNow()}catch(e){return {err:String(e)}}};
BL.cue=()=>{const k=cue();return k?{key:k.key,text:k.text,teach:!!k.teach,t:k.t&&k.t.id}:null};
/* compatibility for story code that runs inside a page (visitor talk, journeys) */
Object.assign(HS,{plain,mark:MARK,stillOf,note:l=>BL.note(l),sit:on=>on===false?sitStop():sitDown(),met:(s,id)=>((s||S).met||{})[id]||0,journey:journeyFx,canSit:()=>canSit()});
Object.defineProperty(HS,'sitting',{get:()=>STL.sitting,configurable:true});

/* ================= the test API ================= */
const allText=()=>{const out=TEXTS.slice();
  for(const t of Object.values(THINGS)){for(const k of ['look','look2','nudge'])arr(call(t[k],S,t)).forEach(x=>out.push(x))}
  for(const p of Object.values(PLACES)){for(const k of ['enter','head','away','life'])arr(call(p[k],S,true)).forEach(x=>out.push(x))}
  for(const p of Object.values(PAGES)){arr(call(p.t,S)).forEach(x=>out.push(x));arr(call(p.c,S)).forEach(c=>out.push(c[0]))}
  WRITTEN.forEach(x=>out.push(x));if(BL.matPool)out.push(...BL.matPool());
  Object.values(POOL).forEach(L=>out.push(...L));Object.values(LIFE).forEach(L=>out.push(...L));out.push(...SITL,...RISEB);
  return out.map(x=>typeof x=='string'?x:x&&(x.say||x.l||x.e||x.slip||x.h||x.v)||'').filter(Boolean)};
window.__blend={
  get ready(){return BL_LOADED.then(()=>new Promise(r=>{const w=()=>BL.ready?r(true):setTimeout(w,30);w()}))},
  get S(){return S},reset(){BL.reset();boot(true)},go:p=>go(p),
  tap(id){const t=THINGS[id];if(!t)throw new Error('no thing '+id);notice(t,PAN.W0/2,200)},
  verb(id,v){verb(id,v)},
  drag(item,id){if(item=='L'||item=='R')item=inSlot(item);useItem(item,id)},
  combine(a,b){if(!has(a)||!has(b))return false;toHand(a);toHand(b);combine(a,b)},setDown:(i,x,y)=>setDownHere(i,x,y),
  hold(id){const t=THINGS[id];if(t){if(signOf(t))readThing(t);else lean(t)}else if(S.mwv)deeper()},deeper,rise,sitDown,sitStop,
  read(id){const t=THINGS[id];if(!t)throw new Error('no thing '+id);readThing(t)},get signs(){return S.signs.slice()},SIGNS,
  wait(sec=1){for(let i=0;i<sec;i++){STL.idle=Math.max(STL.idle,4);stillTick(1)}},
  night:()=>BL.night(),ticks:n=>tick(n),beat:(info)=>{if(!RHY.on)return null;S.acts++;const r=call(RHY.o.beat,S,{dt:3,phase:.5,good:true,fast:false,n:++RHY.n,...info});if(r=='end')rhyStop('done');return r},
  rhythmStop:why=>rhyStop(why||'idle'),get rhythm(){return RHY.on},
  petals:id=>BL.petals(id),things:p=>BL.thingsIn(p),
  lines:()=>[...document.querySelectorAll('#journal p .sr')].map(x=>x.textContent),
  lastLine(){const L=this.lines();return L[L.length-1]||''},
  get page(){return PM.on?PM.id:null},choose:i=>choose(i),pageText:()=>[...document.querySelectorAll('#pmtext p .sr, #pmtext .ess')].map(x=>x.textContent),
  get acts(){return S.acts},get pages(){return S.pg},allText,
  get instant(){return !!BL.instant},set instant(v){BL.instant=!!v},
  hands:()=>({L:inSlot('L'),R:inSlot('R'),pack:['P0','P1','P2','P3'].map(inSlot)}),
  give:(i,st)=>give(i,st),putUp:()=>putUp(),get putDownOn(){return PD.on},finish:()=>typeFinish(true),
  PLACES,THINGS,ITEMS,PAGES,COMBOS,LINKS,REGIONS,grip:v=>gripOf(v),mini:()=>BL.mini(),
  moment:()=>moment(),get sitting(){return STL.sitting},
  /* true when a finger at the middle of the ring lands on the ringed thing or button (null when nothing is ringed) */
  ringHit(){const c=$('coach');if(!c||!c.classList.contains('on')||!CO.tgt||!CO.rc||!CO.rc.w)return null;const k=CO.tgt,{x,y}=CO.rc;const el=document.elementFromPoint(x,y);
    if(k.el)return !!el&&(el===k.el||k.el.contains(el));
    if(k.t&&k.t.id&&THINGS[k.t.id]){const h=thingAt(x,y);return !!(h&&h.t===THINGS[k.t.id])&&!(el&&el.closest&&(el.closest('#xl')||el.closest('#sheet')||el.closest('#dock')))}
    if(k.key=='visp'){const h=thingAt(x,y);return !!(h&&h.vis)}
    return !(el&&el.closest&&(el.closest('button')||el.closest('#sheet')))},
  goal:()=>{const g=BL.goal();return g?{id:g.id,need:plainOf(call(g.need,S)||''),why:plainOf(call(g.why,S)||''),today:BL.goalsToday(),done:Object.keys(S.goalsDone||{})}:null},
  goals:()=>GOALS.map(g=>g.id),qs:()=>JSON.parse(JSON.stringify(S.qs||{})),qOpen:()=>qOpen(),found:()=>foundNow(),
  ask:id=>ask(id),answer:id=>answer(id),wx:()=>BL.wx(),did:(id,v)=>BL.did(id,v),busy:()=>busyNow(),
  needText:()=>{const n=$('need');return n&&n.classList.contains('on')?n.textContent:''},
  ringAt(){if(!(CO.rc&&$('coach').classList.contains('on')))return null;const e=document.elementFromPoint(CO.rc.x,CO.rc.y);const h=e&&e.closest&&e.closest('[data-t],[id],[class]');
    return{...CO.rc,key:CO.tgt&&CO.tgt.key,text:CO.bub.textContent,who:h?(h.dataset&&h.dataset.t)||h.id||String(h.className&&h.className.baseVal!=null?h.className.baseVal:h.className):''}},get view(){return viewNode()},centerOn:x=>{PAN.userT=now();centerOn(x)}
};
BL_LOADED.then(()=>{try{init()}catch(e){console.error('[blend] init',e)}});
})();
