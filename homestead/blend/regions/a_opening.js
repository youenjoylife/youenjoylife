/* Region A (prefix a_): the opening, the yard, the fire, the woodpile, the kitchen, the oven and the bench.

   Places: a_dark (the first page, the door), a_road (the fallen cairn stone, piece 0), a_gate (the old chain and the key,
   the pressed page), a_yard (a picture, not a list; the hill light, the night everything breathes, the homestead answers,
   the gold leaf page), a_fire (fuel ladder, air, the drill that only gives after you quit, the matches, keeping fire:
   flame, heart, banking, the ember pot, letting it go out, the sealed cone, giving the fire something), a_wood (the
   lean-to: the kinds of wood, reading the check and splitting, stacking bark up), a_kitchen (the stove and its cold flue,
   the starter, the float test, the dough, the cat), a_oven (firing, soot to white, the hand test, baking), a_bench (the
   cob bench, the handprints, sleep).
   Small worlds: a_coal (inside a coal), a_starter (inside the starter), a_grain (the grain of a green log).
   Visitor: the white crow at the lit fire (story visitors.js), who teaches the drill (a_crowTaught: 8 s of rest, not 18).
   Handoffs: gives a_bucket, a_ember, a_ash, a_peel, a_seeds_cone; takes b_cone (opens in coals overnight), c_salt and
   water from C. Public flags owned here: lit, stove.
   Engine gaps handled inside this file: a custom 'sleep' petal (the engine shows unknown verbs as held), the fire's
   aging by ticks (hooks.enter), the starter and dough by nights (hooks.night), the hill light read from C's public
   'lamp' (A remembers it was once lit), season work as [{id,label,done}] for D to read. */
(()=>{
const {q,qs,hotT}=BL,A=HS.art;
/* story text with any essentials slip removed: slips are copied in only verbatim from the books, below */
const noE=L=>[].concat(L==null?[]:L).filter(x=>!(x&&typeof x=='object'&&x.e));
const Q=(id,...ix)=>{const all=noE(q(id,null,BL.S));return ix.length?ix.map(i=>q(id,i,BL.S)).filter(x=>x!=null&&!(typeof x=='object'&&x.e)):all};
const hT=(a,id,two)=>()=>noE(hotT(a,id,two));
const st=id=>BL.st(id);
/* a label that changes with state (POLISH C6): a function the engine calls with S; its .say getter keeps an engine that
   only reads strings (plainOf) showing the right words too */
const dyn=f=>{Object.defineProperty(f,'say',{get:()=>f(BL.S||{})});return f};
const lit=s=>!!s.lit;
/* the rest of the homestead opens once a first fire has been lit (the first evening is the gate, the yard, the ring) */
const opened=s=>!!(s.lit||s.a_firstFire||s.day>1||(s.chap&&s.chap!='ch1'));
const chap2=s=>!!s.chap&&s.chap!='ch1';
const late=s=>(s.ticks||0)>=6;
const night=s=>(s.ticks||0)>=12;
const sea=s=>(BL.season?BL.season(s):(s.season||'fall'));
/* another region walked into: the yard's breathing night waits for that */
const away=s=>(s.been||[]).some(p=>!String(p).startsWith('a_'));
/* the books, verbatim */
const E={
 starter:"Starter: 50 g whole-grain flour, 50 g unchlorinated water. Every day keep 50 g and feed it 50 g flour, 50 g water.",
 ready:"Ready when it doubles within 4-8 hours of a feeding (day 5-7), or a spoonful floats.",
 loaves:"Two loaves: 1000 g flour, about 700 g water, 200 g active starter, 25 g salt.",
 oven:"The cob oven is ready when you can hold your hand 6 inches over the floor for 3-4 seconds. Bread goes in first.",
 drill:"Mullein stalk for the spindle, cottonwood for the board. Soft, dry, dead wood: it dents under a thumbnail without crumbling. Not pine, fir or spruce: they glaze with pitch.",
 tinder:"Drop the ember into a tinder bundle: dry grass, cattail fluff at the heart.",
 wood:"Dry wood, never green, never treated. Dead standing wood is usually ready here; green wood wants 1-2 years.",
 kinds:"Hardwood (oak, fruit woods, apple) burns hotter and longer. Pine, fir, spruce and juniper: more smoke, more popping.",
 winter:"The book's winter fire is the rocket mass heater: small dry wood (1-3 inches) burned hot, the exhaust run through a cob bench. 80-90% less wood.",
 bench:"One 2-3 hour morning fire can warm a well-insulated room all day; the bench radiates for 8-24 hours."
};

/* the signs read in the opening (reading the land, PLUGIN.md): each glyph and its few words in the margin */
const RAIN="The keyhole faces the sky, rimmed with dried mud. Years of rain went in there, and the dust came after it, and dried.";
const SIGNS={
 a_draft:{glyph:'draft',verb:'Feel the air',note:'a draft under the door: there is an outside'},
 a_lichen:{glyph:'lichen',verb:'Turn it over',note:'lichen grows on the side that faced the sky'},
 a_rust:{glyph:'rust',verb:'Read the rust',note:'a rust line: water stood here once'},
 a_rain:{glyph:'rain',verb:'Look at the keyhole',note:'rain goes in where it can, and leaves its silt'},
 a_wind:{glyph:'wind',verb:'Feel the wind',note:'wind down off the ridge: strike with your back to it'},
 a_dusk:{glyph:'dusk',verb:'Watch the sky',note:'dew, and the first star: night is near'},
 a_tracks:{glyph:'tracks',verb:'Look at the prints',note:'three toes forward, one back: something walks here'}};
const rd=id=>BL.read(id);
/* ---------------- the mystery (MYSTERY.md 1.2): questions raised by things, struck by acts ----------------
   T4 owns the questions' words (m_mystery.js) and T1 the page that keeps them (BL.ask, BL.answer). Until those land the
   hand writes the question in the margin itself, and strikes it the same way. Each is raised and struck once. */
const QTXT={m_q_gate:'Who locked this gate from inside?',m_q_fire:'Who laid this fire out for me?',m_q_crow:'What does the white crow know?',
 m_q_light:'What is the light on the hill?',m_q_marks:'Who scratches the little cairns?'};
const later=f=>setTimeout(()=>{try{f()}catch(e){}},BL.instant?0:80);
function askQ(id){const s=BL.S;if(!s)return;s.a_qs=s.a_qs||{};if(s.a_qs[id])return;s.a_qs[id]=s.day||1;
 if(typeof BL.ask=='function'){try{BL.ask(id)}catch(e){}return}
 later(()=>BL.write(['{note:'+QTXT[id]+'}'],{kind:'notice'}))}
function answerQ(id){const s=BL.S;if(!s)return;s.a_qa=s.a_qa||{};if(s.a_qa[id])return;s.a_qa[id]=s.day||1;
 if(typeof BL.answer=='function'){try{BL.answer(id)}catch(e){}return}
 later(()=>BL.write(['~~'+QTXT[id]+'~~'],{kind:'notice'}))}
/* the mystery thread's own helpers, when T4's file is loaded */
const clue=(id,fb)=>{try{const L=BL.m&&BL.m.clueLine&&BL.m.clueLine(id);if(L&&[].concat(L).length)return [].concat(L)}catch(e){}return fb};
/* ---------------- icons: small hand-drawn things in a -50..50 box (the dock, and set down in the picture) ---------------- */
const IC={
 stone:st=>`<ellipse cx="0" cy="8" rx="30" ry="${st=='flat'?12:18}" fill="#6f6c7a"/><ellipse cx="-8" cy="${st=='flat'?4:0}" rx="16" ry="6" fill="#b8b4c8" opacity=".45"/><path d="M-26 ${st=='flat'?14:16}h52" stroke="#3a3844" stroke-width="2" opacity="${st=='flat'?.8:0}"/>`,
 bucket:`<path d="M-26 -18L-20 30H20L26 -18Z" fill="#7a4a2a"/><path d="M-26 -18H26" stroke="#c08a5a" stroke-width="4"/><path d="M-24 -6H24M-22 12H22" stroke="#5a3418" stroke-width="2" opacity=".7"/><path d="M-24 -18C-24 -44 24 -44 24 -18" fill="none" stroke="#3a2a20" stroke-width="3"/><circle cx="10" cy="4" r="5" fill="#a85a2a" opacity=".6"/>`,
 key:`<circle cx="-18" cy="0" r="13" fill="none" stroke="#9a8a6a" stroke-width="6"/><path d="M-5 0H34M24 0V10M32 0V8" stroke="#9a8a6a" stroke-width="6" stroke-linecap="round"/><circle cx="-18" cy="0" r="4" fill="#5a4a3a"/>`,
 fluff:`<g fill="#ece4d4">${[[-14,0,14],[2,-8,16],[16,4,13],[0,10,15],[-4,-2,12]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" opacity=".8"/>`).join('')}</g><circle cx="2" cy="0" r="10" fill="#fffaf0" opacity=".6"/>`,
 grass:`<g stroke="#c8b070" stroke-width="2.6" stroke-linecap="round">${[-22,-14,-6,2,10,18].map((x,i)=>`<path d="M${x} 30C${x+4} 0 ${x-8} -20 ${x+10} -36" opacity="${.6+i%2*.3}" fill="none"/>`).join('')}</g><path d="M-20 14H24" stroke="#8a6a38" stroke-width="5"/>`,
 tinder:`<ellipse cx="0" cy="6" rx="34" ry="22" fill="#a8904e"/><g stroke="#d8c08a" stroke-width="2" fill="none">${[0,1,2,3,4].map(i=>`<path d="M${-30+i*4} ${10-i} C-10 ${-14+i*3} 12 ${-12+i*2} ${30-i*4} ${8+i}"/>`).join('')}</g><ellipse cx="0" cy="2" rx="14" ry="9" fill="#fbf4e4"/>`,
 twigs:`<g stroke="#8a6a48" stroke-width="3.4" stroke-linecap="round">${[[-32,20,30,-14],[-30,-10,32,16],[-24,28,22,-24],[-34,6,34,2]].map(([a,b,c,d])=>`<path d="M${a} ${b}L${c} ${d}"/>`).join('')}</g>`,
 wood:`<path d="M-36 -10L28 -24L36 14L-28 26Z" fill="#8a6440"/><path d="M28 -24L36 14L40 6L34 -26Z" fill="#c9a074"/><circle cx="34" cy="-6" r="9" fill="#d8b488" opacity=".8"/><path d="M-30 0L30 -12" stroke="#5a3e22" stroke-width="2" opacity=".6"/>`,
 green:`<path d="M-36 26C-10 8 10 -6 36 -26" stroke="#5a6a34" stroke-width="7" stroke-linecap="round" fill="none"/>${[[-10,8,-18,-8],[6,-4,0,-22],[18,-14,26,-30],[-2,2,10,12]].map(([a,b,c,d])=>`<path d="M${a} ${b}Q${(a+c)/2+6} ${(b+d)/2-6} ${c} ${d}" stroke="#7aa040" stroke-width="5" stroke-linecap="round" fill="none"/>`).join('')}`,
 matches:`<rect x="-26" y="-16" width="52" height="32" rx="4" fill="#c8a868"/><rect x="-26" y="-16" width="52" height="11" rx="3" fill="#a8342a"/><path d="M-20 10H20" stroke="#5a3a20" stroke-width="2" opacity=".5"/>`,
 spindle:st=>`<path d="M-34 34L30 -30" stroke="#d8cdb4" stroke-width="7" stroke-linecap="round"/><path d="M-34 34L-26 26" stroke="${st=='glazed'?'#f4f0e8':'#3a2a1c'}" stroke-width="7" stroke-linecap="round"/>${st=='glazed'?'<circle cx="-30" cy="30" r="6" fill="#fff" opacity=".7"/>':''}`,
 pine:st=>`<path d="M-34 34L30 -30" stroke="#6a4a2c" stroke-width="8" stroke-linecap="round"/><circle cx="-4" cy="4" r="3" fill="#e8c060" opacity=".8"/><circle cx="12" cy="-12" r="2.4" fill="#e8c060" opacity=".7"/>${st=='glazed'?'<circle cx="-30" cy="30" r="6" fill="#fff" opacity=".7"/>':''}`,
 coal:`<defs><radialGradient id="aic"><stop offset="0" stop-color="#fff0b0"/><stop offset=".4" stop-color="#ff8a2a"/><stop offset="1" stop-color="#5a1408"/></radialGradient></defs><path d="M-30 14C-34 -6 -10 -10 0 -6S30 -12 32 8S10 26 -6 22S-26 26 -30 14Z" fill="#3a2a22"/><ellipse cx="0" cy="6" rx="12" ry="8" fill="url(#aic)"/>`,
 flame:`<ellipse cx="0" cy="18" rx="34" ry="16" fill="#a8904e"/><path d="M0 -38C14 -16 22 -4 14 12C8 22 -8 22 -14 12C-22 -2 -10 -14 0 -38Z" fill="#ffb040"/><path d="M0 -18C6 -6 10 2 6 10C2 16 -4 16 -6 10C-10 2 -4 -6 0 -18Z" fill="#fff0b0"/>`,
 ember:`<path d="M-24 -10C-30 10 -22 30 0 30S30 10 24 -10Z" fill="#9a5a34"/><ellipse cx="0" cy="-10" rx="25" ry="7" fill="#5a2a14"/><ellipse cx="0" cy="-12" rx="16" ry="4" fill="#ff8a2a" opacity=".85"/><path d="M-20 -14H20" stroke="#c07a4a" stroke-width="2" opacity=".5"/>`,
 pot:`<path d="M-24 -10C-30 10 -22 30 0 30S30 10 24 -10Z" fill="#7a4a2c"/><ellipse cx="0" cy="-10" rx="25" ry="7" fill="#3a2014"/><path d="M-20 -14H20" stroke="#a06a42" stroke-width="2" opacity=".5"/>`,
 shav:`<g fill="none" stroke="#e8d0a0" stroke-width="3">${[[-18,-6],[0,4],[16,-8],[-6,14],[10,16]].map(([x,y])=>`<path d="M${x-10} ${y}c4 -10 16 -10 16 0s-10 8 -10 2"/>`).join('')}</g>`,
 kindle:`<g stroke-linecap="round">${[[-30,14,30,-6],[-28,0,32,-18],[-26,26,28,8]].map(([a,b,c,d])=>`<path d="M${a} ${b}L${c} ${d}" stroke="#a8845a" stroke-width="7"/><path d="M${a} ${b-2}L${c} ${d-2}" stroke="#d8b888" stroke-width="2"/>`).join('')}</g>`,
 flare:`<g fill="none" stroke="#c8a870" stroke-width="3"><path d="M-30 30L10 -6"/><path d="M-24 30L14 -2"/></g><path d="M12 -40C24 -22 28 -10 20 2C14 10 2 8 -2 0C-8 -12 4 -22 12 -40Z" fill="#ffb040"/><path d="M12 -22C16 -14 18 -8 14 -2C10 2 6 0 6 -4C4 -10 8 -14 12 -22Z" fill="#fff0b0"/>`,
 flour:`<path d="M-26 -6C-26 24 26 24 26 -6Z" fill="#8a6a44"/><ellipse cx="0" cy="-6" rx="26" ry="8" fill="#6a4e30"/><ellipse cx="0" cy="-9" rx="20" ry="7" fill="#f4ecdc"/><path d="M22 -8L42 -30" stroke="#8a6a44" stroke-width="5" stroke-linecap="round"/>`,
 water:`<path d="M-22 -16L-18 24H18L22 -16Z" fill="#8a7a6a"/><ellipse cx="0" cy="-16" rx="22" ry="7" fill="#5a4a3a"/><ellipse cx="0" cy="-15" rx="17" ry="5" fill="#9ac0e0" opacity=".85"/>`,
 salt:`<path d="M-20 -14Q-24 20 -14 26H14Q24 20 20 -14Z" fill="#a8a098"/><ellipse cx="0" cy="-14" rx="20" ry="6" fill="#f4f2ee"/>${[[-8,-15],[4,-13],[10,-16]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}`,
 jar:st=>`<path d="M-22 30V-20Q-22 -30 -14 -32H14Q22 -30 22 -20V30Z" fill="#e8d4a8" opacity=".85"/>${st=='doubled'?'<path d="M-22 -22Q0 -48 22 -22Z" fill="#efe0bc"/>':''}${st=='hooch'?'<rect x="-21" y="-14" width="42" height="9" fill="#8a8478" opacity=".9"/>':''}${[[-8,10,4],[6,0,3],[10,18,5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${st=='hooch'||st=='flat'?r*.5:r}" fill="none" stroke="#a08860" stroke-width="1.5" opacity=".7"/>`).join('')}<path d="M-24 -32Q0 -42 24 -32L20 -24Q0 -30 -20 -24Z" fill="#8a6a4a"/>`,
 dough:st=>`<ellipse cx="0" cy="10" rx="${st=='risen'?36:28}" ry="${st=='risen'?24:16}" fill="#d8c8a6"/><path d="M-24 4Q0 -8 24 4" stroke="#b8a888" stroke-width="2" fill="none"/>`,
 loaf:st=>`<ellipse cx="0" cy="10" rx="34" ry="${st=='dense'?14:22}" fill="${st=='burnt'?'#2a1a10':st=='dense'?'#c8a878':'#a8642a'}"/>${st=='good'?'<path d="M-18 2Q0 -10 18 2" stroke="#e8c088" stroke-width="4" fill="none"/>':''}`,
 apple:`<path d="M-36 -10L28 -24L36 14L-28 26Z" fill="#9a7a5a"/><ellipse cx="32" cy="-5" rx="9" ry="19" fill="#f0c8b0"/>`,
 pinew:`<path d="M-36 -10L28 -24L36 14L-28 26Z" fill="#8a6a3a"/><ellipse cx="32" cy="-5" rx="9" ry="19" fill="#e8c860"/><circle cx="33" cy="-8" r="2.5" fill="#fff4b0"/>`,
 juniper:`<path d="M-36 -10L28 -24L36 14L-28 26Z" fill="#6a4a3a"/><ellipse cx="32" cy="-5" rx="9" ry="19" fill="#c05a40"/>`,
 greenr:`<ellipse cx="0" cy="0" rx="30" ry="26" fill="#4a5a34"/><ellipse cx="0" cy="0" rx="22" ry="19" fill="#c8d8a0"/><circle cx="0" cy="0" r="8" fill="none" stroke="#8aa060" stroke-width="2"/><circle cx="0" cy="0" r="15" fill="none" stroke="#8aa060" stroke-width="1.5"/>`,
 round:`<ellipse cx="0" cy="0" rx="30" ry="26" fill="#6a5440"/><ellipse cx="0" cy="0" rx="23" ry="20" fill="#d8b888"/><path d="M0 0L18 -10" stroke="#4a3420" stroke-width="2.5"/><circle cx="0" cy="0" r="10" fill="none" stroke="#a88860" stroke-width="1.5"/>`,
 split:st=>`<g transform="rotate(${st=='up'?0:180})"><path d="M-34 8L34 8L22 -20Q0 -30 -22 -20Z" fill="#d8b888"/><path d="M-22 -20Q0 -30 22 -20" stroke="#4a3420" stroke-width="7" fill="none"/></g>`,
 ash:`<ellipse cx="0" cy="10" rx="30" ry="14" fill="#8a8a8a"/><ellipse cx="-6" cy="6" rx="16" ry="6" fill="#c8c8c8" opacity=".7"/>`,
 peel:`<g fill="none" stroke-linecap="round"><path d="M-26 10C-10 -16 10 20 26 -8" stroke="#c8a040" stroke-width="6"/><path d="M-20 20C-4 4 12 24 24 12" stroke="#8a4a30" stroke-width="5"/><path d="M-18 -6C-2 -20 8 -2 20 -18" stroke="#6a8a3a" stroke-width="5"/></g>`,
 seeds:`${[[-14,0],[0,-8],[12,4],[-4,10],[14,-12]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i*40})"><ellipse rx="6" ry="4" fill="#5a3a20"/><path d="M5 0Q14 -4 18 0Q14 4 5 0Z" fill="#c8a878" opacity=".8"/></g>`).join('')}`,
 /* a bundle for a fire: a split piece, twigs over it, a nest of grass on top, tied with a twist of grass */
 bundle:`<path d="M-34 14L26 2L32 20L-28 30Z" fill="#8a6440"/><g stroke="#8a6a48" stroke-width="3.2" stroke-linecap="round"><path d="M-30 6L28 -8"/><path d="M-26 -2L30 -14"/></g><ellipse cx="0" cy="-16" rx="22" ry="12" fill="#c8b070"/><ellipse cx="0" cy="-18" rx="9" ry="5" fill="#f4ecdc"/><path d="M-4 -26C-8 0 -6 18 -2 28M6 -26C10 0 8 18 4 28" stroke="#a8904e" stroke-width="2.4" fill="none"/>`,
 scrap:`<g transform="rotate(-8)"><rect x="-24" y="-16" width="48" height="32" fill="#e8dcc4"/><path d="M-16 -6h30M-16 4h22" stroke="#6a5a48" stroke-width="2" opacity=".6"/></g><path d="M18 14L36 -6" stroke="#5a5050" stroke-width="4" stroke-linecap="round"/>`
};
const ic=k=>(_s,st)=>typeof IC[k]=="function"?IC[k](st):IC[k];

/* ---------------- the state of the fire ring: flame, heart (coals), bank (coals under ash) ---------------- */
const fs=s=>lit(s)?(s.a_fs||'flame'):'out';
/* the first evening keeps one picture (the ring under the dusk going to night) until the first visitor has been */
const firstEve=s=>s.day==1&&(!s.chap||s.chap=='ch1');
const ringArt=s=>lit(s)&&(fs(s)=='heart'||fs(s)=='bank'||late(s)&&!firstEve(s));
function kindle(s){if(!s.lit)return;s.a_fs='flame';s.a_fedT=s.ticks;s.a_fedD=s.day;s.a_firstFire=1;s.a_cold=0}
function feed(s){s.a_fs='flame';s.a_fedT=s.ticks;s.a_fedD=s.day}
/* the fire ages by ticks: unfed it goes down to its heart, then out */
function syncFire(s){if(!s.lit||fs(s)=='bank')return null;
 if(s.a_fedD!=null&&s.a_fedD!==s.day){s.a_fedD=s.day;s.a_fedT=0}
 const age=s.ticks-(s.a_fedT||0);
 if(age>=9){s.lit=0;s.a_fs=null;s.a_cold=1;return s.place=='a_fire'?"The fire has gone out while I was away. The stones still hold a little of it.":"cold"}
 if(age>=5&&fs(s)=='flame'){s.a_fs='heart';return s.place=='a_fire'?Q('hearth_fheart',0)[0]:"heart"}
 return null}

/* ---------------- art: wrappers round the story's painters ---------------- */
const ART0=HS.ART,LIVE0=HS.LIVE;
const ringN=(s,n)=>({...n,coal:fs(s)=='heart',bank:fs(s)=='bank'});
const potAway=s=>!!(s.items.a_ember||s.items.a_pot);
const ART={
 /* the dark: a room with the power gone. Not black: moonlight leaks round the edges of a door and under it, lays a
    pale wedge on the floorboards, finds the edges of my hands and a window full of stars. Something to touch at once */
 a_black:(s,n)=>darkRoom(s),
 /* the gate: the story's gate while it is shut; open, the five bars swing in against the far post */
 a_gate:(s,n)=>{if(!s.a_gateOpen||s.a_shut)return ART0.gate(s,n).replace(/font-size="26" fill="#cfae84" opacity=".85">Let go/,'font-size="32" fill="#e8cc9c" opacity=".95">Let go');const p=A.PAL.dusk;
  return A.defs(p,A.cob)+A.skyL(p,700,560)+A.stars(40,3,300,.7)+A.ridge(21,470,120,p.far)+A.mist(500,.12,5)+A.ridge(22,560,40,p.mid)+A.trees(8,1080,1500,560,5,'#221f2a',.8)+A.house(560,430,.52,false,false)+A.barn(900,402,.48,false)+A.land(p,600)+A.grass(6,590,900,800,p.grass,8,36,1.3)
   +`<rect x="300" y="420" width="34" height="480" fill="#2a1f18"/><rect x="1266" y="420" width="34" height="480" fill="#2a1f18"/><rect x="270" y="396" width="1060" height="44" rx="6" fill="#3a2b20"/><path d="M280 400h1040" stroke="${p.lite}" stroke-width="2" opacity=".5"/><text x="800" y="427" text-anchor="middle" font-family="Alegreya,serif" font-style="italic" font-size="32" fill="#e8cc9c" opacity=".95">Let go, and go in.</text>`
   +[0,1,2,3,4].map(i=>`<path d="M1266 ${560+i*64}L1150 ${520+i*54}L1150 ${532+i*54}L1266 ${576+i*64}Z" fill="#3a2c22"/>`).join('')+`<path d="M1262 870L1154 520" stroke="#3a2c22" stroke-width="12"/>`
   +`<path d="M600 900C700 760 760 660 800 600" stroke="#c8b48a" stroke-width="60" opacity=".12" fill="none"/>`+A.grass(7,800,900,260,'#151a14',30,80,2.2)},
 /* the fire circle at full night, or down to its heart: the story's hearth_ring with the pot only while it is there */
 a_ring:(s,n)=>{let o=ART0.hearth_ring(s,ringN(s,n));if(potAway(s))o=o.replace(/<g transform="translate\(520 860\)">[\s\S]*?<\/g>/,'');return o},
 /* the road: the story's, quieter in colour, with a pale strip of gravel under the moon, a warm lavender band where the
    sky meets the hills, and the cairn stones catching a little more light, so the first outdoor place is not the darkest */
 a_road:(s,n)=>`<g style="filter:saturate(.55)">${ART0.road(s,n)}</g>`
  +`<defs><linearGradient id="arhz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8a8c8" stop-opacity="0"/><stop offset=".55" stop-color="#d8b4c0" stop-opacity=".34"/><stop offset="1" stop-color="#c8a8c8" stop-opacity="0"/></linearGradient>
   <linearGradient id="argr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a6480" stop-opacity=".2"/><stop offset="1" stop-color="#8a84a0" stop-opacity=".38"/></linearGradient>
   <radialGradient id="arcn"><stop offset="0" stop-color="#e8e0f0" stop-opacity=".34"/><stop offset="1" stop-color="#e8e0f0" stop-opacity="0"/></radialGradient>
   <radialGradient id="armn" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#b8b0d8" stop-opacity=".22"/><stop offset="1" stop-color="#b8b0d8" stop-opacity="0"/></radialGradient></defs>`
  +`<rect x="0" y="0" width="1600" height="900" fill="url(#armn)"/><rect x="0" y="450" width="1600" height="260" fill="url(#arhz)"/>`
  +`<path d="M630 900L792 592H812L912 900Z" fill="#4a4658" opacity=".5"/><path d="M630 900L792 592H812L912 900Z" fill="url(#argr)"/>`
  +`<path d="M632 900L793 594" stroke="#c8c4e0" stroke-width="3" opacity=".4" fill="none"/><path d="M909 900L811 594" stroke="#c8c4e0" stroke-width="2" opacity=".22" fill="none"/>`
  +[[836,820,90,70],[826,700,52,40],[812,640,34,26]].map(([x,y,rx,ry])=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#arcn)"/>`).join(''),
 /* the fire circle: the story's, held unlit for the first beat of the catch (catchMoment) so the flame can stand up */
 a_fire0:(s,n)=>ART0.fire({...s,lit:0},n)+FIRE_GROUND+(lit(s)&&!catchHold(s)?LITFIRE(s)+SMOKE:''),
 /* the kitchen: the story's, with the dough under its cloth when it is shaped */
 a_kitchen:(s,n)=>ART0.hearth_kitchen({...s,hearth_dough:['shaped','risen','over'].includes(s.a_dough)},n)+kitchenLight(s),
 /* the oven: lit while it burns */
 a_oven:(s,n)=>ART0.hearth_oven(s,{...n,lit:['burning','white'].includes(s.a_ov)})+OVEN_STONES,
 /* the woodpile: the story's wall of cut ends, muted a little, some ends with rings and a dark check running out from
    the heart, so it reads as wood that was cut and dried, not a pattern */
 a_woodA:(s,n)=>ART0.hearth_wood(s,n)+WOOD_ENDS
};
/* the trees by the fire stand on the ground, not on the hill line: a soft shadow at each foot */
const FIRE_GROUND=`<ellipse cx="130" cy="618" rx="70" ry="9" fill="#141018" opacity=".45"/><ellipse cx="432" cy="618" rx="96" ry="11" fill="#141018" opacity=".45"/>`;
/* a thin warm grey wisp over a burning fire, rising and thinning (transform and opacity only) */
const SMOKE=`<style>@media (prefers-reduced-motion:no-preference){.asmk{transform-box:fill-box;transform-origin:50% 100%;animation:asmk 7s linear infinite}}@media (prefers-reduced-motion:reduce){.asmk{opacity:.12}}
@keyframes asmk{0%{opacity:0;transform:translate(0,0) scale(.6)}20%{opacity:.2}100%{opacity:0;transform:translate(30px,-220px) scale(1.7)}}</style>`
 +[0,1,2].map(i=>`<ellipse class="asmk" style="animation-delay:-${i*2.3}s" cx="${800+i*6}" cy="430" rx="26" ry="34" fill="#8a8078" opacity="0"/>`).join('');
/* small deterministic noise for hand-made variety */
const rn=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const WOOD_ENDS=(()=>{let o='<rect x="230" y="390" width="910" height="380" fill="#2e2630" opacity=".16"/>';
 for(let r=0;r<8;r++)for(let c=0;c<18;c++){const i=r*18+c;if(rn(i)<.55)continue;
  const x=Math.round(255+c*49.5+(rn(i+7)-.5)*8),y=Math.round(420+r*45.5+(rn(i+9)-.5)*6),a=Math.round(rn(i+3)*360),L=Math.round(9+rn(i+5)*8);
  o+=`<g transform="translate(${x} ${y})" opacity=".55"><circle r="${(6+rn(i+11)*5).toFixed(1)}" fill="none" stroke="#5a3e26" stroke-width="1.2"/>${rn(i+13)<.6?`<path d="M0 0L${L} 0" transform="rotate(${a})" stroke="#3a2614" stroke-width="2" stroke-linecap="round"/>`:''}${rn(i+17)<.3?`<path d="M0 0L${L-3} 0" transform="rotate(${a+150})" stroke="#3a2614" stroke-width="1.6" stroke-linecap="round"/>`:''}</g>`}
 return o})();
/* the oven's plinth: stones of different sizes and greys, each with a lit top edge */
const OVEN_STONES=(()=>{let o='',x=672;let i=0;const F=['#8a8490','#76707e','#9a929c','#6c6874','#827a86'];
 while(x<1196){const rx=22+Math.round(rn(i+31)*14),ry=15+Math.round(rn(i+37)*8),y=748+Math.round((rn(i+41)-.5)*8);
  o+=`<ellipse cx="${x+rx}" cy="${y}" rx="${rx}" ry="${ry}" fill="${F[i%5]}"/><path d="M${x+6} ${y-ry+5}Q${x+rx} ${y-ry-3} ${x+2*rx-6} ${y-ry+5}" stroke="#c8c0d0" stroke-width="2" fill="none" opacity=".45"/>`;
  x+=2*rx-6;i++}
 return o})();
/* small worlds (T2-21): one quiet signature motion each, matte, no gloss. Few shapes, transforms and opacity only,
   still under reduced motion; the delay is read off the clock so a repaint carries on where it was. */
const WM_CSS=`<style>@media (prefers-reduced-motion:no-preference){.wm-set{animation:wmSet var(--d) linear infinite}.wm-glo{animation:wmGlo var(--d) ease-in-out infinite}.wm-crp{animation:wmCrp var(--d) cubic-bezier(.45,0,.55,1) infinite}}
@keyframes wmSet{0%{transform:translate(0,0) rotate(0deg);opacity:0}12%{opacity:.75}80%{opacity:.6}100%{transform:translate(var(--dx),150px) rotate(40deg);opacity:0}}
@keyframes wmGlo{0%,100%{opacity:.12}50%{opacity:.5}}
@keyframes wmCrp{0%{transform:translate(0,0);opacity:0}10%{opacity:.85}85%{opacity:.85}100%{transform:translate(520px,6px);opacity:0}}
@media (prefers-reduced-motion:reduce){.wm-set{opacity:.45}.wm-glo{opacity:.3}.wm-crp{opacity:.8}}
.wm-set,.wm-glo,.wm-crp{transform-box:fill-box;transform-origin:50% 50%}</style>`;
const wmD=(dur,off)=>`--d:${dur}s;animation-delay:-${(((Date.now()/1000)+off)%dur).toFixed(2)}s`;
/* the starter: flour settling, a grain at a time, through the honey light */
const WM_STARTER=()=>{let o='';for(let i=0;i<9;i++){const x=260+rn(i+40)*1080,y=140+rn(i+60)*260,d=16+rn(i+80)*10,w=6+rn(i+90)*8;
  o+=`<rect class="wm-set" style="${wmD(d,i*3.7)};--dx:${(rn(i+70)*40-20).toFixed(0)}px" x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(1)}" height="3" rx="1.5" fill="#ecd9ae" opacity="0"/>`}
 return WM_CSS+`<g aria-hidden="true">${o}</g>`};
/* the coal: the ridges of light breathe, slower than a heartbeat */
const WM_COAL=()=>WM_CSS+`<defs><radialGradient id="wmcl"><stop offset="0" stop-color="#ffb468" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a40" stop-opacity="0"/></radialGradient></defs>
 <g aria-hidden="true"><ellipse class="wm-glo" style="${wmD(7,0)}" cx="700" cy="230" rx="240" ry="46" fill="url(#wmcl)" opacity=".12"/><ellipse class="wm-glo" style="${wmD(7,2.4)}" cx="930" cy="205" rx="200" ry="38" fill="url(#wmcl)" opacity=".12"/><ellipse class="wm-glo" style="${wmD(7,4.8)}" cx="800" cy="262" rx="300" ry="34" fill="url(#wmcl)" opacity=".12"/></g>`;
/* the wood: one bead of water creeping out along the ring line, leaving */
const WM_GRAIN=()=>WM_CSS+`<g aria-hidden="true"><g class="wm-crp" style="${wmD(20,0)}" opacity="0"><ellipse cx="540" cy="452" rx="11" ry="8" fill="#a9c2cf" opacity=".7"/><ellipse cx="536" cy="449" rx="4" ry="2.5" fill="#e6eef0" opacity=".5"/></g>
 <g class="wm-crp" style="${wmD(20,10)}" opacity="0"><ellipse cx="560" cy="470" rx="7" ry="5" fill="#a9c2cf" opacity=".55"/></g></g>`;
/* the fire, hand-tuned for a phone: a small fire that sits in its ring. Five tongues breathing (scale and skew only),
   a hot white root, the light laid on the ground and on the near stones, six embers. It fades up after the catch. */
const LF_CSS=`<style>@media (prefers-reduced-motion:no-preference){.afl{transform-box:fill-box;transform-origin:50% 100%;animation:afl var(--d) ease-in-out infinite alternate}.aem{animation:aem var(--d) linear infinite}.agl{animation:agl 3.4s ease-in-out infinite alternate}.alf-in{animation:alfIn 1.6s ease-out both}}
@keyframes afl{0%{transform:scale(1,.9) skewX(-3deg)}50%{transform:scale(.94,1.06) skewX(2deg)}100%{transform:scale(1.03,.96) skewX(-1deg)}}
@keyframes aem{0%{transform:translate(0,0);opacity:0}15%{opacity:.9}100%{transform:translate(var(--x),-170px);opacity:0}}
@keyframes agl{0%{opacity:.82}100%{opacity:1}}@keyframes alfIn{0%{opacity:0}100%{opacity:1}}
@media (prefers-reduced-motion:reduce){.aem{opacity:0}}</style>`;
const LF_DEF=`<defs><radialGradient id="alfg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffc878" stop-opacity=".5"/><stop offset=".45" stop-color="#e88a48" stop-opacity=".18"/><stop offset="1" stop-color="#e88a48" stop-opacity="0"/></radialGradient>
 <linearGradient id="alfo" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff9a3c"/><stop offset=".6" stop-color="#e8642e" stop-opacity=".85"/><stop offset="1" stop-color="#c84a2a" stop-opacity="0"/></linearGradient>
 <linearGradient id="alfm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe0a0"/><stop offset=".55" stop-color="#ffb050"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></linearGradient>
 <linearGradient id="alfi" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fffbe8"/><stop offset="1" stop-color="#ffe6a8" stop-opacity="0"/></linearGradient></defs>`;
const tongue=(dx,w,h,lean)=>`M${dx-w} 0C${dx-w*1.1} ${-h*.3} ${dx-w*.45} ${-h*.5} ${dx-w*.1} ${-h*.72}C${dx+lean*.3} ${-h*.84} ${dx+lean*.8} ${-h*.92} ${dx+lean} ${-h}C${dx+w*.4} ${-h*.7} ${dx+w*1.15} ${-h*.4} ${dx+w} 0Z`;
const LITFIRE=s=>{const t=Date.now()-(s.a_litAt||0),fresh=!!s.a_litAt&&t<6000;const nt=night(s);
 let o=LF_CSS+LF_DEF+`<g${fresh?` class="alf-in" style="animation-delay:-${Math.max(0,(t-1400)/1000).toFixed(2)}s"`:''}>`;
 o+=`<ellipse class="agl" cx="800" cy="770" rx="${nt?600:520}" ry="${nt?190:160}" fill="url(#alfg)"/>`;
 /* light on the tops of the near stones and the logs' edges */
 o+=[[-1,0],[-.7,.7],[0,1],[.7,.7],[1,0],[-.92,.38],[.92,.38],[-.38,.92],[.38,.92]].map(([cx,sy])=>{const x=800+cx*240,y=770+sy*68;return `<path d="M${x-30} ${y-12}q30 -16 60 0" stroke="#f6b46a" stroke-width="3" fill="none" opacity="${(.35+.3*(1-Math.abs(cx))).toFixed(2)}" stroke-linecap="round"/>`}).join('');
 o+=`<path d="M690 776L912 740M718 742L944 782" stroke="#ff9a4a" stroke-width="4" opacity=".55" stroke-linecap="round"/>`;
 o+=`<g transform="translate(800 762)">`+[[0,62,210,-8,'alfo',1.5],[-40,40,140,-14,'alfo',1.2],[42,40,150,12,'alfo',1.8],[0,40,150,6,'alfm',1.1],[-12,24,100,-5,'alfm',.95],[6,18,66,3,'alfi',.8]]
  .map(([dx,w,h,l,g,d],i)=>`<path class="afl" style="--d:${d}s;animation-delay:-${(i*.37).toFixed(2)}s" d="${tongue(dx,w,h,l)}" fill="url(#${g})"/>`).join('')
  +`<ellipse cx="0" cy="-4" rx="56" ry="11" fill="#ffd890" opacity=".6"/>`
  +[[-20,-30,3.6],[14,-40,4.4],[-6,-24,5.2],[26,-34,3.9],[-30,-44,4.8],[4,-50,5.6]].map(([x,y,d],i)=>`<circle class="aem" style="--d:${d}s;--x:${(i%2?1:-1)*(10+i*4)+18}px;animation-delay:-${(i*.9).toFixed(1)}s" cx="${x}" cy="${y}" r="${(1.6+i%3*.5).toFixed(1)}" fill="#ffd38a" opacity="0"/>`).join('')
  +`</g></g>`;
 return o};
const catchHold=s=>!!s.a_litAt&&Date.now()-s.a_litAt<1400;
/* the story's own live layers, held before this region's entries land on the same shared table */
const LV0={st:LIVE0.mstarter,fl:LIVE0.hearth_mflame,gr:LIVE0.deep_mgrain};
const LIVE={mstarter:(s,n)=>(LV0.st?LV0.st(s,n):'')+WM_STARTER(),hearth_mflame:(s,n)=>(LV0.fl?LV0.fl(s,n):'')+WM_COAL(),deep_mgrain:(s,n)=>(LV0.gr?LV0.gr(s,n):'')+WM_GRAIN(),a_woodA:(s,n)=>LIVE0.hearth_wood?LIVE0.hearth_wood(s,n):'',a_road:(s,n)=>LIVE0.road?LIVE0.road(s,n):'',a_fire0:(s,n)=>LIVE0.fire?LIVE0.fire({...s,lit:0},n):'',a_gate:LIVE0.gate,a_ring:(s,n)=>LIVE0.hearth_ring(s,ringN(s,n)),a_kitchen:(s,n)=>LIVE0.hearth_kitchen(s,n),a_oven:(s,n)=>LIVE0.hearth_oven(s,{...n,lit:['burning','white'].includes(s.a_ov)})};

/* the kitchen is lit from its window: a pale warm wash across the table and floor, a low warm key over the middle of
   the room, and, once the stove is going, an ember glow at the firebox door */
function kitchenLight(s){const on=!!s.stove;
 return `<defs><linearGradient id="akww" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0e0c4" stop-opacity=".26"/><stop offset="1" stop-color="#f0e0c4" stop-opacity="0"/></linearGradient>
  <radialGradient id="akkey"><stop offset="0" stop-color="#e8c898" stop-opacity="${on?.26:.24}"/><stop offset="1" stop-color="#e8c898" stop-opacity="0"/></radialGradient>
  <radialGradient id="akemb"><stop offset="0" stop-color="#ffb060" stop-opacity=".55"/><stop offset=".5" stop-color="#e87830" stop-opacity=".18"/><stop offset="1" stop-color="#e87830" stop-opacity="0"/></radialGradient></defs>
  <path d="M1252 420H1408L1330 860H900Z" fill="url(#akww)"/>
  <ellipse cx="980" cy="600" rx="720" ry="330" fill="url(#akkey)"/>
  <rect x="1252" y="204" width="156" height="214" fill="#f0e0c4" opacity=".1"/>
  ${on?`<ellipse cx="355" cy="520" rx="190" ry="120" fill="url(#akemb)" class="pulse"/>`:''}`}
function darkRoom(s){const op=!!s.a_doorOpen;
 const st=[[1120,180],[1170,232],[1236,198],[1262,268],[1148,300],[1214,330],[1290,214],[1104,250]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i%3?1.6:2.4}" fill="#e8ecff" class="tw" style="animation-delay:${i*.7}s" opacity=".8"/>`).join('');
 const boards=[0,1,2,3,4,5,6].map(i=>`<path d="M${800-(i-3)*40} 742L${800+(i-3)*260} 900" stroke="#0c0a14" stroke-width="3" opacity=".5"/>`).join('');
 const edge=(d,w,o)=>`<path d="${d}" fill="none" stroke="#dfe6ff" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
 const gapD='M708 742V296H892V742';
 return `<defs><linearGradient id="adkw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16142a"/><stop offset=".8" stop-color="#1e1a30"/><stop offset="1" stop-color="#1a1626"/></linearGradient>
  <radialGradient id="adkh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c8d4ff" stop-opacity=".34"/><stop offset=".55" stop-color="#8a96d8" stop-opacity=".12"/><stop offset="1" stop-color="#8a96d8" stop-opacity="0"/></radialGradient>
  <linearGradient id="adks" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe6ff" stop-opacity=".5"/><stop offset="1" stop-color="#dfe6ff" stop-opacity="0"/></linearGradient>
  <linearGradient id="adkn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2050"/><stop offset=".7" stop-color="#3a4078"/><stop offset="1" stop-color="#6a6890"/></linearGradient></defs>
 <rect width="1600" height="900" fill="url(#adkw)"/>
 <path d="M0 742H1600V900H0Z" fill="#14111d"/>${boards}<path d="M0 742H1600" stroke="#2a2540" stroke-width="3"/>
 <g transform="translate(-130 0)"><rect x="1080" y="150" width="240" height="210" rx="6" fill="#0e1024"/>${st}<path d="M1200 150V360M1080 255H1320" stroke="#1d1a2c" stroke-width="10"/><rect x="1080" y="150" width="240" height="210" rx="6" fill="none" stroke="#2a2540" stroke-width="12"/><path d="M1070 368H1330" stroke="#2e2944" stroke-width="10" stroke-linecap="round"/></g>
 <path d="M150 520H420V560H150Z" fill="#1c1828"/><path d="M175 560V742M395 560V742" stroke="#1c1828" stroke-width="14"/><path d="M220 520V470H300V520" fill="#1a1626"/>
 <ellipse cx="800" cy="520" rx="320" ry="330" fill="url(#adkh)" class="pulse"/>
 <rect x="690" y="282" width="220" height="472" fill="#0c0a14"/>
 ${op?`<path d="M708 296H892V742H708Z" fill="url(#adkn)"/><circle cx="760" cy="380" r="2" fill="#fff"/><circle cx="836" cy="340" r="1.6" fill="#fff"/><circle cx="852" cy="430" r="2.2" fill="#fff"/><path d="M708 640Q800 610 892 630V742H708Z" fill="#232238"/><path d="M708 296L640 270V770L708 742Z" fill="#17142a"/>`
  :`<rect x="712" y="300" width="176" height="438" fill="#15131f"/><rect x="734" y="326" width="132" height="170" rx="4" fill="none" stroke="#221e32" stroke-width="6"/><rect x="734" y="530" width="132" height="180" rx="4" fill="none" stroke="#221e32" stroke-width="6"/>
  ${edge(gapD,26,.07)}${edge(gapD,10,.22)}${edge(gapD,3,.85)}
  <circle cx="866" cy="524" r="9" fill="#2a2638"/><circle cx="863" cy="521" r="3.2" fill="#c8d0f0" opacity=".8"/>`}
 <path d="M708 744H892L1060 900H540Z" fill="url(#adks)" opacity="${op?.9:.55}"/>
 <g transform="translate(470 790)"><path d="M-150 110C-150 40 -120 0 -90 -10C-86 -60 -60 -66 -56 -20C-50 -80 -24 -82 -22 -18C-14 -70 10 -68 12 -14C20 -50 40 -46 40 0C60 -10 80 0 70 30C50 70 20 110 0 110Z" fill="#24202f"/><path d="M-90 -10C-86 -60 -60 -66 -56 -20M-56 -20C-50 -80 -24 -82 -22 -18M-22 -18C-14 -70 10 -68 12 -14M12 -14C20 -50 40 -46 40 0" fill="none" stroke="#8a90b8" stroke-width="2.5" opacity=".45"/></g>
 <g transform="translate(1130 800) scale(-1 1)"><path d="M-150 110C-150 40 -120 0 -90 -10C-86 -60 -60 -66 -56 -20C-50 -80 -24 -82 -22 -18C-14 -70 10 -68 12 -14C20 -50 40 -46 40 0C60 -10 80 0 70 30C50 70 20 110 0 110Z" fill="#221e2c"/><path d="M-90 -10C-86 -60 -60 -66 -56 -20M-56 -20C-50 -80 -24 -82 -22 -18" fill="none" stroke="#8a90b8" stroke-width="2.5" opacity=".3"/></g>`}

/* ---------------- draws: the state of things, painted over the place ---------------- */
const D={
 looseStone:`<g transform="translate(1010 834) scale(1.1)"><ellipse cx="0" cy="6" rx="30" ry="12" fill="#000" opacity=".35"/><ellipse cx="0" cy="0" rx="28" ry="16" fill="#4a4858"/><ellipse cx="-8" cy="-5" rx="14" ry="5" fill="#9aa0c8" opacity=".35"/></g>`,
 fixedStone:`<g transform="translate(866 826)"><ellipse cx="0" cy="0" rx="26" ry="9" fill="#5a5868"/><ellipse cx="-6" cy="-3" rx="12" ry="3" fill="#b8bfe0" opacity=".4"/></g>`,
 note:`<g transform="translate(317 560) rotate(-4)"><rect x="-24" y="-30" width="48" height="60" fill="#d8ccb0" opacity=".92"/><path d="M-16 -16h32M-16 -6h28M-16 4h30M-16 14h20" stroke="#6a5a48" stroke-width="2" opacity=".55"/><circle cx="0" cy="-24" r="3" fill="#3a2a20"/></g>`,
 bucket:`<g transform="translate(1283 646) rotate(180)"><path d="M-26 -22L-20 26H20L26 -22Z" fill="#6a3a1e"/><path d="M-26 -22H26" stroke="#a86a3a" stroke-width="5"/><path d="M-22 0H22" stroke="#4a2410" stroke-width="2.4" opacity=".7"/><circle cx="8" cy="8" r="6" fill="#a85a2a" opacity=".5"/></g><circle cx="1283" cy="610" r="3" fill="#1a120c"/>`,
 bucketUp:`<g transform="translate(1283 650)"><path d="M-26 -22L-20 26H20L26 -22Z" fill="#6a3a1e"/><path d="M-26 -22H26" stroke="#a86a3a" stroke-width="5"/><path d="M-23 -6H23" stroke="#4a2410" stroke-width="2.4" opacity=".7"/><ellipse cy="-22" rx="24" ry="5" fill="#2a1a12"/><path d="M-24 -22C-24 -48 24 -48 24 -22" fill="none" stroke="#3a2a20" stroke-width="3"/></g><circle cx="1283" cy="606" r="3" fill="#1a120c"/>`,
 chain:s=>s.a_gateOpen&&!s.a_shut?`<path d="M1266 690c-10 20 -14 40 -10 70" stroke="#5a5048" stroke-width="5" fill="none" stroke-dasharray="7 4"/>`
   :`<path d="M1300 680c10 14 10 34 -2 46M1266 680c-26 6 -36 22 -30 40" stroke="#6a6058" stroke-width="5" fill="none" stroke-dasharray="7 4"/><g transform="translate(1238 736) rotate(${s.a_lockDown?180:0})"><path d="M-9 -12C-9 -26 9 -26 9 -12" stroke="#7a7068" stroke-width="5" fill="none"/><rect x="-14" y="-12" width="28" height="26" rx="5" fill="#5a5048"/><circle cx="0" cy="${s.a_lockDown?4:-2}" r="3.6" fill="${s.a_lockClear?'#1a1410':'#8a6a40'}"/></g>`,
 silt:`<g transform="translate(1290 846)"><ellipse cx="0" cy="0" rx="34" ry="10" fill="#6a5a40" opacity=".8"/><ellipse cx="-12" cy="-4" rx="10" ry="5" fill="#8a7a58" opacity=".7"/></g>`,
 page:`<g transform="translate(1305 772) rotate(8)"><rect x="-8" y="-14" width="16" height="26" fill="#efe6d0" opacity=".9"/><path d="M-4 -6h8M-4 0h7" stroke="#8a7a60" stroke-width="1.2"/></g>`,
 loafPost:`<g transform="translate(317 600)"><ellipse cx="0" cy="-6" rx="34" ry="18" fill="#e8dcc4"/><path d="M-30 -8Q0 -30 30 -8" stroke="#c8b898" stroke-width="2" fill="none"/></g>`,
 twigs:`<g transform="translate(560 818)" stroke="#6a5038" stroke-width="5" stroke-linecap="round">${[[-60,10,50,-16],[-56,-6,60,8],[-40,16,42,-26],[-62,2,62,-2],[-30,-14,48,14]].map(([a,b,c,d])=>`<path d="M${a} ${b}L${c} ${d}"/>`).join('')}</g>`,
 matches:`<g transform="translate(930 830) rotate(-6)"><rect x="-22" y="-13" width="44" height="26" rx="3" fill="#b89a5a"/><rect x="-22" y="-13" width="44" height="9" rx="2" fill="#8a2a22"/></g>`,
 green:`<g transform="translate(1130 790) rotate(-18)"><path d="M0 60C4 10 -6 -40 10 -110" stroke="#4a5a2a" stroke-width="12" stroke-linecap="round" fill="none"/>${[[4,-20,-34,-50],[6,-60,40,-84],[0,-2,34,-22],[8,-96,-22,-120]].map(([a,b,c,d])=>`<path d="M${a} ${b}Q${(a+c)/2} ${(b+d)/2-14} ${c} ${d}" stroke="#6a8a38" stroke-width="8" stroke-linecap="round" fill="none"/>`).join('')}</g>`,
 pine:`<g transform="translate(300 812) rotate(-12)"><path d="M-70 0H70" stroke="#5a3e24" stroke-width="10" stroke-linecap="round"/><circle cx="-10" cy="-2" r="3" fill="#e8c060" opacity=".8"/><circle cx="30" cy="1" r="2.4" fill="#e8c060" opacity=".7"/></g>`,
 pot:`<g transform="translate(1240 826)"><path d="M-28 -12C-34 12 -26 34 0 34S34 12 28 -12Z" fill="#8a4a2a"/><ellipse cx="0" cy="-12" rx="29" ry="8" fill="#4a2414"/><path d="M-26 -16H26" stroke="#b06a3a" stroke-width="3" opacity=".6"/></g>`,
 /* what is laid in the ring, bottom to top */
 stack:s=>{const L=s.a_stack||[];if(!L.length||lit(s))return '';let o='<g transform="translate(800 760)">';
   L.forEach((k,i)=>{const y=-i*9;o+=k=='a_wood'?`<path d="M-70 ${y}L60 ${y-14}L66 ${y+4}L-64 ${y+16}Z" fill="#7a5638"/>`:k=='a_green'?`<path d="M-80 ${y+6}C-20 ${y-6} 30 ${y-10} 84 ${y-24}" stroke="#5a7a30" stroke-width="10" fill="none" stroke-linecap="round"/>`
     :k=='a_twigs'?`<g stroke="#8a6a48" stroke-width="4" stroke-linecap="round"><path d="M-40 ${y+6}L30 ${y-30}"/><path d="M40 ${y+6}L-28 ${y-30}"/><path d="M-6 ${y+8}L6 ${y-36}"/></g>`
     :`<ellipse cx="0" cy="${y}" rx="${k=='a_fluff'?24:36}" ry="${k=='a_fluff'?14:18}" fill="${k=='a_fluff'?'#ece4d4':k=='a_grass'?'#c8b070':'#b8a060'}"/>${k=='a_tinder'?`<ellipse cx="0" cy="${y-3}" rx="13" ry="7" fill="#fbf4e4"/>`:''}`});
   if(s.a_choked)o+=`<g opacity=".5">${A.steam(0,-20,4,60,3)}</g>`;
   return o+'</g>'},
 /* the cone in the coals: shut, then open with its scales spread */
 cone:s=>{const op=s.a_cone=='open';return `<g transform="translate(870 790) rotate(-20)">${op?[...Array(9)].map((_,i)=>`<path d="M0 0L${Math.round(Math.cos(i*.7)*26)} ${Math.round(Math.sin(i*.7)*18)}" stroke="#6a4a2a" stroke-width="9" stroke-linecap="round"/>`).join(''):`<ellipse rx="26" ry="15" fill="#5a3a20"/>${[-14,-4,6,16].map(x=>`<path d="M${x} -12q6 12 0 24" stroke="#3a2414" stroke-width="2" fill="none"/>`).join('')}`}</g>`},
 tall:`<g transform="translate(1072 712)" stroke="#a8925a" stroke-width="3" stroke-linecap="round" fill="none" opacity=".9">${[-22,-14,-6,2,10,18,26].map((x,i)=>`<path d="M${x} 0C${x+4} -30 ${x+14} -52 ${x+30+i%3*4} ${-70-i%2*12}"/>`).join('')}<path d="M-30 0H34" stroke="#3a3020" stroke-width="5" opacity=".6"/></g>`,
 tracks:`<ellipse cx="958" cy="814" rx="70" ry="16" fill="#b89a78" opacity=".16"/><g transform="translate(958 812)" fill="none" stroke="#e2cba6" stroke-width="2.8" stroke-linecap="round" opacity=".62">${[[-34,10,-20],[-8,-2,-10],[18,8,-24],[42,-4,-8]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 6V-4M0 -4L-6 -10M0 -4V-12M0 -4L6 -10"/></g>`).join('')}</g>`,
 ashheap:`<g transform="translate(800 790)"><ellipse rx="90" ry="20" fill="#9a9698" opacity=".7"/><ellipse cx="-20" cy="-4" rx="40" ry="8" fill="#c8c4c8" opacity=".6"/></g>`,
 scrap:`<g transform="translate(330 770) rotate(-6)"><rect x="-16" y="-10" width="32" height="20" fill="#e8dcc4"/><path d="M-10 -3h20M-10 3h14" stroke="#6a5a48" stroke-width="1.5" opacity=".6"/></g>`,
 bed:`<g transform="translate(1270 790)" opacity=".85"><ellipse rx="110" ry="14" fill="#1a1410" opacity=".5"/></g>`,
 /* the woodpile: rounds waiting, a round on the block with its check, halves, my own short row */
 rounds:s=>{const n=s.a_roundsLeft==null?3:s.a_roundsLeft;let o='';for(let i=0;i<n;i++)o+=`<g transform="translate(${1060+i*48} ${790-(i%2)*8})"><ellipse rx="26" ry="22" fill="#5a4430"/><ellipse rx="20" ry="17" fill="#c8a478"/><circle r="7" fill="none" stroke="#9a7a52" stroke-width="1.5"/></g>`;return o},
 block:s=>{if(!s.a_onBlock)return '';const a=[90,0,90,0][s.a_rot||0]?90:0;const ali=s.a_rot%2==0;
   return `<g transform="translate(1250 778)"><ellipse rx="44" ry="18" fill="#6a5038"/><ellipse cy="-14" rx="40" ry="16" fill="#cfa878"/><circle cy="-14" r="6" fill="#8a6a44"/><g transform="translate(0 -14) scale(1 .4) rotate(${(s.a_rot||0)*90})"><path d="M0 0L0 -38" stroke="#3a2614" stroke-width="5"/></g>${ali?'':''}</g>`},
 halves:s=>{const n=s.a_halves||0;let o='';for(let i=0;i<n;i++)o+=`<g transform="translate(${1160+i*30} ${812}) rotate(${i%2?20:-15})"><path d="M-22 6L22 6L14 -12Q0 -18 -14 -12Z" fill="#d8b888"/></g>`;return o},
 row:s=>{const n=s.a_stacked||0;let o=`<g transform="translate(130 790)"><path d="M-80 10H80" stroke="#2a1e14" stroke-width="8"/>`;for(let i=0;i<n;i++)o+=`<g transform="translate(${-56+(i%4)*38} ${-8-Math.floor(i/4)*26})"><path d="M-17 10L17 10L11 -8Q0 -14 -11 -8Z" fill="#c8a478"/><path d="M-11 -8Q0 -14 11 -8" stroke="#4a3420" stroke-width="5" fill="none"/></g>`;return o+'</g>'},
 /* the kitchen */
 basin:`<g transform="translate(800 640)"><path d="M-70 -10Q-64 30 0 32Q64 30 70 -10Z" fill="#6a6670"/><ellipse cy="-10" rx="70" ry="14" fill="#4a4650"/><ellipse cy="-9" rx="58" ry="9" fill="#3a4a5a" opacity=".8"/><path d="M-50 30V100M50 30V100" stroke="#2a1c12" stroke-width="12"/></g>`,
 crock:`<g transform="translate(880 745)"><path d="M-34 -40Q-44 20 -26 36H26Q44 20 34 -40Z" fill="#7a6a58"/><ellipse cy="-40" rx="34" ry="9" fill="#4a3e32"/><ellipse cy="-40" rx="27" ry="6" fill="#5a7a9a" opacity=".7"/><path d="M-30 -20Q0 -26 30 -20" stroke="#a89880" stroke-width="2" fill="none" opacity=".6"/></g>`,
 fbowl:s=>`<g transform="translate(990 634)"><path d="M-32 -4Q-28 16 0 18Q28 16 32 -4Z" fill="#8a6a44"/><ellipse cy="-4" rx="32" ry="7" fill="#5a4630"/><ellipse cy="-4" rx="26" ry="5" fill="#7aa0c0" opacity=".8"/>${s.a_floatShow=='float'?'<ellipse cx="4" cy="-6" rx="8" ry="3" fill="#efe0bc"/>':s.a_floatShow=='sink'?'<ellipse cx="2" cy="6" rx="7" ry="3" fill="#c8b898" opacity=".6"/>':''}</g>`,
 tin:`<g transform="translate(1240 752)"><rect x="-26" y="-30" width="52" height="38" rx="4" fill="#6a6a70"/><g fill="none" stroke="#e8d0a0" stroke-width="3">${[-14,0,14].map(x=>`<path d="M${x-8} -30c4 -12 14 -12 14 -2"/>`).join('')}</g></g>`,
 scraps:`<g transform="translate(1010 770)"><path d="M-34 -6Q-30 16 0 18Q30 16 34 -6Z" fill="#6a5038"/><ellipse cy="-6" rx="34" ry="8" fill="#4a3624"/><path d="M-20 -10q8 -10 18 0M4 -8q8 -8 16 0" stroke="#c8a040" stroke-width="4" fill="none"/><path d="M-10 -6q6 -12 14 -2" stroke="#6a8a3a" stroke-width="4" fill="none"/></g>`,
 jar:s=>{const a=s.a_st||'hooch';if(BL.has('a_jar')||(s.items.a_jar&&Array.isArray(s.items.a_jar.at)))return `<g transform="translate(1010 240)"><rect x="-30" y="-36" width="60" height="64" fill="#2a1f18" opacity=".92"/><ellipse cy="26" rx="24" ry="3" fill="#1a120c" opacity=".7"/></g>`;
   return `<g transform="translate(1010 268)">${a=='doubled'?'<path d="M-25 -48Q0 -74 25 -48Z" fill="#efe0bc"/><path d="M-27 -60Q0 -80 27 -60L24 -50Q0 -66 -24 -50Z" fill="#8a6a4a"/>':''}${a=='hooch'?'<rect x="-25" y="-46" width="50" height="10" fill="#8a8478" opacity=".9"/>':''}${a=='fed'?'<circle cx="-6" cy="-30" r="3" fill="none" stroke="#fff0d0" stroke-width="1.2"/>':''}</g>`},
 bowl:s=>{const d=s.a_dough,b=s.a_bowl||{};if(['shaped','risen','over'].includes(d)||d=='taken')return '';const any=b.f||b.w||b.st;if(!any&&!d)return '';
   return `<g transform="translate(1120 624)"><ellipse rx="${d?60:50}" ry="${d=='stiff'?14:d?18:8}" fill="${d=='stiff'?'#e8dcc4':d?'#d8c8a6':b.f?'#f0e8d8':'#c8b898'}"/>${d=='kneaded'?'<path d="M-40 -6Q0 -20 40 -6" stroke="#c8b898" stroke-width="3" fill="none"/>':''}${d=='shaggy'?'<path d="M-30 -6l8 -8M0 -10l6 -8M24 -4l8 -8" stroke="#b8a888" stroke-width="3"/>':''}</g>`},
 cat:s=>{const on=!!s.stove;const [x,y]=on?[720,752]:[1420,640];
   return `<g transform="translate(${x} ${y})"><ellipse rx="48" ry="22" fill="#5a5a60"/><circle cx="${on?-38:38}" cy="-12" r="17" fill="#5a5a60"/><path d="M${on?-50:26} -24l6 -14l8 12M${on?-34:42} -26l6 -12l6 12" fill="#5a5a60"/><path d="M${on?30:-30} 6q30 14 ${on?16:-16} -20" stroke="#5a5a60" stroke-width="10" fill="none" stroke-linecap="round"/>${on?'':`<circle cx="44" cy="-14" r="2.6" fill="#e8d070"/>`}</g>`},
 /* the oven */
 soot:s=>s.a_ov=='burning'?`<path d="M760 700Q760 500 920 490Q1080 500 1080 700Z" fill="#0a0806" opacity=".35"/>`:s.a_ov=='white'?`<path d="M760 700Q760 500 920 490Q1080 500 1080 700Z" fill="#fff4e0" opacity=".12"/>`:'',
 ovdoor:s=>s.a_ov=='closed'?`<rect x="866" y="610" width="108" height="100" rx="40" fill="#4a3424"/><path d="M880 640H960M880 670H960" stroke="#2a1c12" stroke-width="4"/>`:'',
 raked:s=>['raked','ready','closed'].includes(s.a_ov)?`<g transform="translate(1010 760)"><ellipse rx="44" ry="10" fill="#5a2a14"/><ellipse cx="-8" cy="-2" rx="18" ry="5" fill="#ff7a30" class="pulse" opacity=".8"/></g>`:'',
 loafPeel:s=>s.a_loafShow?`<g transform="translate(1180 640)"><ellipse rx="40" ry="20" fill="${s.a_loafShow=='good'?'#a8642a':s.a_loafShow=='burnt'?'#2a1a10':'#c8a878'}"/></g>`:'',
 /* the yard */
 hill:`${A.LDEF}<g transform="translate(950 506)"><circle r="40" fill="url(#lw)" class="pulse" opacity=".5"/><circle r="3" fill="#ffe8b8"/></g>`,
 /* the road: one small steady light on a far hill where there is no house */
 roadHill:`<defs><radialGradient id="arhl"><stop offset="0" stop-color="#ffe2b0" stop-opacity=".55"/><stop offset="1" stop-color="#ffc888" stop-opacity="0"/></radialGradient></defs><circle cx="1240" cy="596" r="26" fill="url(#arhl)"/><circle cx="1240" cy="596" r="3.2" fill="#fff0d0"/>`,
 /* the ash, the morning after: a gate, a house with smoke, a figure at the gate seen from behind, scratched with a stick */
 ashDraw:`<g transform="translate(800 772)" fill="none" stroke="#3a3436" stroke-width="2.6" stroke-linecap="round" opacity=".8"><ellipse rx="96" ry="22" fill="#a8a4a6" stroke="none" opacity=".55"/>
  <path d="M-80 8V-10M-80 -6H-40M-80 2H-40M-40 8V-10"/><path d="M-14 8V-8L0 -18L14 -8V8Z"/><path d="M8 -16c4 -6 -2 -10 2 -16"/>
  <circle cx="-60" cy="-12" r="2.6"/><path d="M-60 -9V2M-64 -4H-56M-60 2l-3 6M-60 2l3 6"/><path d="M40 4q8 -10 16 0q8 -10 16 0" opacity=".5"/></g>`,
 /* the grey cat asleep on the warm end of the bench, by the pipe */
 benchCat:`<g transform="translate(540 572)"><ellipse rx="46" ry="18" fill="#5a5a60"/><circle cx="-36" cy="-6" r="15" fill="#5a5a60"/><path d="M-46 -16l5 -12l7 10M-32 -18l5 -11l5 11" fill="#5a5a60"/><path d="M40 4q26 10 10 -16" stroke="#5a5a60" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-42 -6q4 3 8 0" stroke="#2a2a30" stroke-width="1.6" fill="none"/></g>`,
 leaf:`<g transform="translate(800 640) rotate(-12)"><path d="M0 -16C14 -10 16 8 0 16C-16 8 -14 -10 0 -16Z" fill="#e8b030"/><path d="M0 -16V16" stroke="#a87010" stroke-width="1.5"/><rect x="-10" y="6" width="22" height="12" fill="#efe6d0" opacity=".8" transform="rotate(14)"/></g>`
};

/* ---------------- the fire: the fuel ladder, air, and the drill ---------------- */
const TINDER=['a_tinder','a_fluff','a_grass','a_shav'];
const KINDLE=['a_twigs','a_kindle'];
const BIG=['a_wood','a_apple','a_pinew','a_juniper'];
const LADDER={a_fluff:"I set the fluff in the middle of the ring.",a_grass:"Dry grass, loose, in the middle of the ring.",a_tinder:"I set the nest in the ring, soft heart up.",a_shav:"Curled shavings, a loose handful, in the middle of the ring.",
  a_twigs:"Twigs, no thicker than a match, leaned over it like a small roof.",a_kindle:"Kindling, leaned over it like a small roof.",a_green:"The green branch goes on. It's heavy, and cold, and wet inside."};
const norm=k=>k=='a_shav'?'a_grass':k=='a_kindle'?'a_twigs':BIG.includes(k)?'a_wood':k;
function lay(k){return s=>{
  const L=s.a_stack=s.a_stack||[];const t=Date.now();s.a_drops=(s.a_drops||[]).filter(x=>t-x<3000);s.a_drops.push(t);
  const nk=norm(k),big=nk=='a_wood';const lines=[];
  if(big&&!L.length)lines.push("I put the big wood in first. It sits there like a guest who came too early.");
  else if(big)lines.push(L.includes('a_wood')?"Another split piece, packed on tight.":"A split piece on top, across the twigs.");
  else lines.push(LADDER[k]||LADDER[nk]);
  L.push(nk);BL.drop(k);
  if((s.a_drops.length>=3&&big)||L.filter(x=>x=='a_wood').length>=2){if(!s.a_choked){s.a_choked=1;lines.push("{fast}Too much, too fast.{/fast}")}}
  return lines}}
/* a match from the thin box, wherever it is struck */
function strikeMatch(s,out){s.a_matchN=(s.a_matchN==null?3:s.a_matchN)-1;BL.act('matches');
  if(s.a_matchN<=0){BL.drop('a_matches');out.push("The box is empty. I fold it flat and put it in my pocket.")}else if(s.a_matchN==1)out.push("{note:it barely rattles}");else out.push("{note:the box is lighter}")}
/* light what is in the ring: by a match, a coal, or a bundle already burning in the hand */
function ignite(src){return s=>{
  const L=s.a_stack||[],out=[];
  const strike=()=>{if(src!='match')return;s.a_matchN=(s.a_matchN==null?3:s.a_matchN)-1;BL.act('matches')};
  const after=()=>{if(src!='match')return;if(s.a_matchN<=0){BL.drop('a_matches');out.push("The box is empty. I fold it flat and put it in my pocket.")}else if(s.a_matchN==1)out.push("{note:it barely rattles}");else out.push("{note:the box is lighter}")};
  const flame=src!='match';
  const tIdx=L.findIndex(k=>TINDER.includes(k)),twIdx=L.indexOf('a_twigs'),wIdx=L.indexOf('a_wood');
  if(!L.length){strike();out.push(src=='match'?"I strike one and hold it over the bare stones. It burns down to my fingers.":"I hold it over the bare stones. It has nothing to climb.");after();if(src=='coal')give('a_coal');if(src=='flame'){out.push("The bundle burns down in my hand and I drop it in the ring, and it goes out on the cold stone.");}return out}
  if(L[0]=='a_wood'||L[0]=='a_green'){strike();out.push("~~Fire.~~ It licks the wood and goes out. {note:what catches first?}");after();if(src=='coal')give('a_coal');return out}
  if(s.a_choked){strike();out.push("Smoke, thick and white, and no flame. The pile is packed too tight to breathe.");after();if(src=='coal')give('a_coal');return out}
  if(L.includes('a_green')){strike();out.push("The green branch hisses and spits, and puts out what was starting. {note:dry wood, never green}");after();if(src=='coal')give('a_coal');return out}
  if(!flame&&tIdx<0){strike();out.push("The match touches the twigs and shrinks from them. {note:something softer first}");after();return out}
  if(twIdx<0||(wIdx>=0&&wIdx<twIdx)){strike();out.push("The nest flares up bright, burns for the space of a breath, and dies. There was nothing in it to pass the flame along to.");
    if(tIdx>=0)L.splice(tIdx,1);after();return out}
  /* it takes */
  strike();
  if(src=='match'){out.push(q('matches',0),q('matches',1));
    if(s.a_matchN<=0){BL.drop('a_matches');out.push("The box is empty. I fold it flat and put it in my pocket.")}else out.push("{note:only a few left}")}
  else{const t=q('drillslow',null,{rested:1});if(src=='coal')out.push(t[1],t[2]);out.push(t[3],t[4]);BL.act('drillslow')}
  s.lit=1;s.a_how=s.a_how||(src=='match'?'matches':'drill');s.a_stack=[];delete s.a_choked;kindle(s);earn(s,'a_fire','soot');
  catchMoment(s);
  return out}}
/* the first catch is a moment of about 4 s: a flare at the ring, a small flame standing up from its base, warm light
   coming up over the ground, the catch, then the fire's own sound swelling in. Painted by the ring's draw, with a
   negative delay so a repaint mid-moment carries on where it was. */
function catchMoment(s){s.a_litAt=Date.now();
  setTimeout(()=>{try{HS.sfx('fire_catch_1',{v:.16})}catch(e){}},BL.instant?0:450);
  setTimeout(()=>{BL.paint();BL.sound()},BL.instant?0:1500);
  setTimeout(()=>{if(BL.S&&BL.S.a_litAt&&Date.now()-BL.S.a_litAt>=4000)BL.paint()},BL.instant?0:4300)}
const CATCH_CSS=`<style>@media (prefers-reduced-motion:no-preference){.alc-f{animation:alcF 1.1s ease-out both}.alc-t{transform-box:fill-box;transform-origin:50% 100%;animation:alcT 4s cubic-bezier(.3,0,.3,1) both}.alc-g{animation:alcG 4s ease-in-out both}}
@media (prefers-reduced-motion:reduce){.alc-f,.alc-t{opacity:0}.alc-g{animation:alcR 4s linear both}}
@keyframes alcF{0%{opacity:0;transform:scale(.2)}18%{opacity:1;transform:scale(1.15)}100%{opacity:0;transform:scale(.7)}}
@keyframes alcT{0%,10%{opacity:0;transform:scale(.12)}30%{opacity:1;transform:scale(.45)}70%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.05)}}
@keyframes alcG{0%,15%{opacity:0}60%{opacity:.5}100%{opacity:0}}@keyframes alcR{0%{opacity:0}50%{opacity:.35}100%{opacity:0}}</style>`;
const catchArt=s=>{const t=Date.now()-(s.a_litAt||0);if(!s.a_litAt||t>=4000)return '';const d=`style="animation-delay:-${(t/1000).toFixed(2)}s"`;
  return CATCH_CSS+`<defs><radialGradient id="alcw"><stop offset="0" stop-color="#ffd890" stop-opacity=".7"/><stop offset=".5" stop-color="#e89850" stop-opacity=".22"/><stop offset="1" stop-color="#e89850" stop-opacity="0"/></radialGradient></defs>`
  +`<ellipse class="alc-g" ${d} cx="800" cy="770" rx="560" ry="170" fill="url(#alcw)"/>`
  +`<g transform="translate(800 748)"><circle class="alc-f" ${d} r="26" fill="#fff4c8" style="transform-box:fill-box;transform-origin:center;animation-delay:-${(t/1000).toFixed(2)}s"/></g>`
  +`<g class="alc-t" ${d}><path d="M800 640C826 690 846 716 830 744C820 762 780 762 770 744C754 716 776 690 800 640Z" fill="#ffb040"/><path d="M800 690C812 712 818 726 812 740C806 750 794 750 788 740C782 726 790 712 800 690Z" fill="#fff0b0"/></g>`};
const LIGHT={hint:true,big:true};
/* the ring laid well enough to strike at: tinder first, twigs over it, nothing choking it */
const laid=s=>{const L=s.a_stack||[];return L.some(k=>TINDER.includes(k))&&L.includes('a_twigs')&&TINDER.includes(L[0])&&!s.a_choked&&!L.includes('a_green')};
const WIND=["I wet a finger and hold it up. It goes cold on one side, the ridge side.","The long grass by the ring leans away from the ridge, every blade the same way."];
/* the skill and the soot are earned only when it takes */
function earn(s,sk,tr){s.skilledPending=sk;s.skills=s.skills||[];if(!s.skills.includes(sk))s.skills.push(sk);if(tr&&!s.traces.includes(tr))s.traces.push(tr)}
/* the drill: a steady breath under the thumb. It never gives the coal on the first honest try, only after you let go */
function drillOn(kind){return s=>{s.a_good=0;s.a_fast=0;s.a_drillWith=kind;
  BL.rhythm({at:[650,740],per:5.5,idle:9,beat:(s,b)=>{const r=beat(s,b);BL.paint();return r},stop:(s,why)=>{if((s.a_good||0)>=1&&!s.a_rested&&!s.lit){s.a_tried=1;BL.write(["The smoke thins, and goes."])}}})}}
function beat(s,b){
  const w=s.a_drillWith,sp=w=='a_pine'?'a_pine':'a_spindle';
  if(!BL.has(sp)){BL.write(["My hands are empty. The stalk is somewhere else."]);return 'end'}
  if(st(sp)=='glazed'){BL.write(["It skates in the notch, squeaking, polishing instead of biting."]);return 'end'}
  if(w=='a_pine'){if(b.n>=2){BL.S.items.a_pine.st='glazed';BL.write(["The tip goes shiny, like it was varnished. It skates. Pitch, all through it."]);return 'end'}BL.write(["It turns, stiff and sticky."]);return}
  if(b.fast){s.a_fast=(s.a_fast||0)+1;s.grip.grasp=Math.min(3,(s.grip.grasp||0)+1);
    if(s.a_fast==1){BL.write([qs('drillhard',0,2),"My palms sting."],{pen:'fast'});return}
    if(s.a_fast>=2&&!s.a_glazedOnce){s.a_glazedOnce=1;BL.S.items.a_spindle.st='glazed';BL.write(["The spindle skates in the notch with a high squeak. The tip is shiny, like it was varnished."]);return 'end'}
    BL.write(["{fast}Faster.{/fast} Nothing."]);return}
  if(!b.good){if(b.n%2)BL.write(["I lose the breath of it, and find it again."],{kind:'notice'});return}
  s.a_good=(s.a_good||0)+1;
  if(!s.a_rested){
    if(s.a_good==1){BL.write(["A thread of smoke."]);return}
    s.a_tried=1;BL.write(["Then my arms burn, and the smoke dies."]);return 'end'}
  if(s.a_good==1){BL.write([q('drillslow',null,{rested:1})[0]]);return}
  if(s.a_good==2){BL.write(["Smoke rises and keeps rising."]);return}
  /* the coal, after you quit */
  const r=s.a_stack||[];const ready=r.some(k=>TINDER.includes(k))&&r.includes('a_twigs')&&!s.a_choked&&!r.includes('a_green')&&r[0]!='a_wood'&&!(r.indexOf('a_wood')>=0&&r.indexOf('a_wood')<r.indexOf('a_twigs'));
  if(!s.grip.pts.drill)s.grip.pts.drill=s.ticks+1;
  if(ready){s.a_how='drill';BL.doAct({say:ignite('coal'),...LIGHT});return 'end'}
  const t=q('drillslow',null,{rested:1});BL.write([t[1],"A coal, and nothing ready yet to give it to."]);s.a_coalT=0;BL.give('a_coal');BL.paint();return 'end'}
const give=id=>BL.give(id);

/* ---------------- keeping fire: feed, bank, carry, let go ---------------- */
const KINDS={a_wood:["I lay a split piece on, across the flames, and wait for it to catch before I think of another."],
 a_apple:()=>Q('hearth_fapple',0,2),a_pinew:()=>Q('hearth_fpine',0,2),a_juniper:["Juniper. It catches with a crackle and a smell like a closet full of old coats, and throws sparks at my boots."]};
const feedRule=k=>[
 {if:s=>fs(s)=='bank',say:"Not on the banked coals. Something soft first, to wake them.",hint:false},
 {if:lit,say:s=>{const K=KINDS[k];const L=typeof K=='function'?K():K;feed(s);return L},take:k,letgo:'feed'},
 {say:lay(k)}];
/* drop anything that flares onto banked coals: the morning fire */
const wake=k=>({if:s=>fs(s)=='bank',take:k,hint:true,say:s=>{feed(s);s.a_relit=(s.a_relit||0)+1;if(s.a_bankedFrom!=null&&s.a_bankedFrom<s.day)s.a_bankKept=1;
  return ["I brush the ash back. Under it the coals are still there, red, breathing, the way I left them.","I lay the "+({a_fluff:'fluff',a_grass:'grass',a_tinder:'nest',a_shav:'shavings',a_twigs:'twigs',a_kindle:'kindling'}[k]||'tinder')+" on and breathe. Once. Again. A flame stands up out of the grey as if it had only been waiting to be asked."]}});

/* ---------------- the kitchen: stove, starter, dough ---------------- */
const FIRES=['a_ember','a_coal','a_matches','a_flame','a_flare'];
const boxHas=(s,f)=>(s.a_box||[]).some(f);
function boxLight(src){return s=>{
 const B=s.a_box||[],out=[];const via={a_ember:"I tip a coal out of the pot",a_coal:"I lay the coal in",a_matches:"I strike a match",a_flame:"I hold the burning nest in",a_flare:"I hold the burning twist up inside the firebox, by the flue"}[src];
 if(src=='a_matches'){if((s.a_matchN==null?3:s.a_matchN)<=0)return ["The box is empty."];strikeMatch(s,out)}
 if(src=='a_coal')BL.drop('a_coal');if(src=='a_flame')BL.drop('a_flame');
 if(src=='a_flare'){BL.drop('a_flare');
   if(!B.length||s.a_damper!='open'){s.a_flue=1;out.unshift(via+". A hollow whoomp, and the draft takes the flame. The pipe warms. It pulls at my fingers."+(s.a_damper!='open'?" Then the smoke finds the shut damper and comes back down at me.":""));if(s.a_damper!='open')s.a_flue=0;return out}
   s.a_flue=1;
   /* the burning twist is its own tinder: with kindling laid and the pipe warm, it takes */
   if(boxHas(s,k=>KINDLE.includes(k))&&B.filter(k=>BIG.includes(k)).length<2)return light(s,out,via+". A hollow whoomp, and the draft takes the flame. The pipe warms")}
 if(s.a_stoveSmoked&&B.includes('coals')){if(boxHas(s,k=>KINDLE.includes(k))){return light(s,out)}out.unshift("There are coals in the box already. They want feeding small.");return out}
 if(!B.length){out.unshift(via+" onto the bare grate. It glows there alone and does nothing for anyone.");if(src=='a_ember')out.push("I put it back in the pot.");return out}
 if(!TINDER.includes(B[0])){out.unshift(via+". "+q('hearth_ftry',2).v+" {note:what catches first?}");return out}
 if(s.a_damper!='open'){s.a_box=B.filter(k=>!TINDER.includes(k));out.unshift(via+". The shavings catch, and the smoke comes straight back out round the door, into my eyes. The pipe is shut. {note:the iron key on the pipe}");return out}
 if(B.filter(k=>BIG.includes(k)).length>=2){s.a_box=['coals'];s.a_stoveSmoked=1;out.unshift(...Q('stovesmoke'));s.grip.grasp=Math.min(3,(s.grip.grasp||0)+1);return out}
 if(!s.a_flue&&s.a_corked&&boxHas(s,k=>KINDLE.includes(k))){s.a_flue=1;out.unshift("The pipe is a little warm from the last try.")}
 if(!s.a_flue){s.a_corked=1;s.a_box=B.filter(k=>!TINDER.includes(k));out.unshift(via+". A hollow whoomp as the draft catches, and then it chokes. Cold air sits in a cold pipe like a cork and pushes the smoke back down. {note:something that flares, held up by the flue}");return out}
 if(!boxHas(s,k=>KINDLE.includes(k))){s.a_box=B.filter(k=>!TINDER.includes(k));out.unshift(via+". The shavings flare and are gone, and nothing bigger was there to take it.");return out}
 return light(s,out,via)}}
function light(s,out,via){s.stove=1;earn(s,'a_stove');s.a_box=[];s.a_stoveDay=s.day;if(s.day>1)s.a_coldStove=1;
 out.unshift(...(via?[via+"."]:[]),...Q('stovelit'));setTimeout(()=>{BL.paint();BL.sound()},300);return out}
const stoveRule=src=>[{if:s=>!!s.stove,say:"The stove is going. It doesn't need more fire, only wood, small and often."},{say:boxLight(src),hint:true}];
/* the starter in its jar: hooch, flat, fed, doubled, then hungry again */
const stLook={hooch:"Grey liquid on top: hooch. The starter is hungry.",flat:"Pale paste, flat and quiet, a sour smell. Waiting.",half:"Flour on it, stirred in. Dry. It wants its water.",
 fed:"Fed. A few slow bubbles. It needs the night, and warmth.",cold:"Fed, but cold. It hardly moved.",doubled:"It has doubled. Domed, full of holes, pushing the cloth up. It smells of apples and vinegar."};
const water=(s,c)=>{const i=c&&c.item;return !!i&&(i=='a_water'||/water/.test(i)||(i=='a_bucket'&&/full|water/.test(String(st('a_bucket')||''))))};
function feedJar(kind){return s=>{const a=s.a_st||'hooch';
 if(a=='hooch')return ["The "+(kind=='f'?'flour':'water')+" sits on the grey liquid like snow on a pond. {note:pour it off first}"];
 if(a=='fed'||a=='cold')return ["It has eaten. It needs time now, not more."];
 if(kind=='f'){BL.drop('a_flour');if(a=='half')return ["More flour on flour. It's dry as a road."];s.a_st='half';return ["I keep a spoonful back and stir a scoop of flour into the rest. Dry, now. It wants its water."]}
 if(a=='flat'||a=='doubled'){return ["I pour the water in. It only makes the paste thinner. {note:flour, then water}"]}
 if(kind=='w'){if(BL.has('a_water'))BL.drop('a_water');s.a_st='fed';s.a_fedDay=s.day;s.a_feeds=(s.a_feeds||0)+1;
  return [q('hearth_kbfeed',1),"Now it needs the one thing I can't give it here: time, and a warm shelf."]}}}
const JARFEED={a_flour:{say:feedJar('f'),hint:true},'*':[{if:water,say:feedJar('w'),hint:true,fx:(s)=>{if(s.a_st=='fed'&&!s.a_starterSlip){s.a_starterSlip=1;BL.write([{e:E.starter}])}}},{say:"Not for the starter."}]};
/* the dough in the wooden bowl */
const bowlB=s=>s.a_bowl=s.a_bowl||{};
function bowlAdd(what){return (s,c)=>{const b=bowlB(s),d=s.a_dough;
 if(['shaped','risen','over'].includes(d))return ["The dough is shaped and resting under its cloth. I leave it alone."];
 if(what=='f'){if(d&&d!='stiff'){s.a_dough='stiff';BL.drop('a_flour');return Q('hearth_kbflour',0,1)}if(d=='stiff')return ["It's stiff as clay already."];if(b.f)return ["There's flour in the bowl."];b.f=1;BL.drop('a_flour')}
 if(what=='w'){if(d=='stiff'){s.a_dough='shaggy';const it=c&&c.item;if(it=='a_water')BL.drop('a_water');return Q('hearth_kbflour',2,3)}if(d)return ["It's wet enough."];if(b.w)return ["There's water in the bowl."];b.w=1;const it=c&&c.item;if(it=='a_water')BL.drop('a_water')}
 if(what=='st'){const a=s.a_st||'hooch';if(a=='hooch')return ["Only grey liquid on top. Not like this. {note:pour it off, feed it}"];if(d)return ["The starter is in."];if(b.st)return ["The starter is in."];b.st=a=='doubled'?'live':'weak';
   if(a=='doubled'){s.a_st='flat'}}
 if(what=='salt'){if(b.salt)return ["It's salted."];b.salt=1;if(c&&c.item=='a_salt')BL.drop('a_salt');return [Q('hearth_kbcover',0)[0].split('.')[0]+"."]}
 const L={f:"A scoop of flour in the wooden bowl.",w:"Water, poured in slowly.",st:b.st=='live'?"A spoon of the starter, domed and full of breath, folded in.":"A spoon of the starter. It's flat, and slides off the spoon like paste."}[what];
 if(b.f&&b.w&&b.st&&!d){s.a_dough='shaggy';s.a_folds=0;return [L,...Q('hearth_kbmix',0,1,2,3)]}
 return [L]}}
function knead(s){s.a_folds=s.a_folds||0;
 BL.rhythm({at:[1120,600],per:4,idle:10,beat:(s,b)=>{
   if(b.fast){s.a_folds=0;s.grip.grasp=Math.min(3,(s.grip.grasp||0)+1);BL.write(["{fast}I pull too hard. It tears{/fast} and sags back into the bowl, ragged and sticky."]);return}
   if(!b.good){BL.write(["I lose the rhythm of it, and find it again."],{kind:'notice'});return}
   s.a_folds++;const need=s.a_dough=='rested'?2:3;
   if(s.a_folds==1){BL.write([q('hearth_kbknead',0)]);if(need>1)return}
   if(s.a_folds==2&&need>2){BL.write([q('hearth_kbknead',1)]);return}
   s.a_dough='kneaded';BL.write([q('hearth_kbknead',s.a_folds>=3?2:1),...(s.a_folds<3?[q('hearth_kbknead',2)]:[])]);if(!BL.S.traces.includes('flour'))BL.doAct({trace:'flour',hint:true,say:[]});BL.paint();return 'end'},
  stop:(s,why)=>{if(why=='idle'&&s.a_dough!='kneaded')BL.write(["My hands stop. The dough sits there, half done, breathing a little."],{kind:'notice'})}})}
/* the oven */
const OVF=['a_wood','a_apple','a_pinew','a_juniper','a_twigs','a_kindle','a_fluff','a_grass','a_tinder','a_shav'];
function ovLay(k){return s=>{const L=s.a_ovLay=s.a_ovLay||[];
 if(s.a_ov=='burning'||s.a_ov=='white'){if(!BIG.includes(k))return ["It's past wanting small things. It wants wood."];BL.drop(k);s.a_ovFeed=(s.a_ovFeed||0)+1;
   if(s.a_ov=='burning'&&(s.a_ovFeed>=2||s.ticks>(s.a_ovT||0))){s.a_ov='white';BL.doAct({hint:true,say:[]});return [qs('hearth_ovfire',1,2)]}return ["It takes the wood. The inside of the dome is still black with soot."]}
 if(s.a_ov&&s.a_ov!='laid')return ["Not now. The oven has had its fire."];
 BL.drop(k);L.push(TINDER.includes(k)?'t':KINDLE.includes(k)?'k':'w');s.a_ov='laid';
 return [TINDER.includes(k)?"I lay the tinder deep inside the dome.":KINDLE.includes(k)?"Kindling over it, leaned, a little apart.":"Split wood on top, crossed, so the air can get between."]}}
function ovLight(src){return s=>{const L=s.a_ovLay||[],out=[];
 if(s.a_ov&&s.a_ov!='laid')return ["It's lit already."];
 if(!L.length)return ["There's nothing in there to light. Only fine ash, soft as cloth."];
 if(L[0]!='t'||!L.includes('k')||!L.includes('w'))return ["I hold it in, and it does nothing much. {note:the same ladder as the ring}"];
 if(src=='a_matches'){if((s.a_matchN==null?3:s.a_matchN)<=0)return ["The box is empty."];strikeMatch(s,out)}
 if(src=='a_coal')BL.drop('a_coal');if(src=='a_flame')BL.drop('a_flame');if(src=='a_flare')BL.drop('a_flare');
 s.a_ov='burning';s.a_ovT=s.ticks;s.a_ovFeed=0;s.a_ovLay=[];setTimeout(()=>{BL.paint();BL.sound()},200);
 return [q('hearth_ovfire',0),...out]}}
function bake(s){const d=st('a_dough'),q0=(s.a_bowlStarter||'live');let res;
 if(s.a_ov=='raked'&&!s.a_ovCool)res='burnt';else if(d!='risen'||q0!='live')res='dense';else res='good';
 BL.drop('a_dough');give('a_loaf');s.items.a_loaf.st=res;s.a_loafShow=res;s.a_ov='closed';s.a_baked=res=='good'?1:s.a_baked;if(res=='good')earn(s,'a_bread','flour');
 if(res=='good')return [qs('hearth_bk1',2,2),...Q('hearth_bk2',0,1,2)];
 if(res=='burnt')return ["I slide it in too soon. The crust goes black before the loaf can rise. The smell is bitter, not sweet.","I scrape the worst of it off. Inside it's raw. {note:the hand knows when}"];
 return ["I slide it in and set the door across. The smell comes, but thinly.","It comes out pale and close and heavy as a stone in my hand. I eat a piece anyway, standing up. It tastes of trying.",d!='risen'?"{note:it never rose. it needed the night}":"{note:the starter was asleep}"]}

/* ---------------- shared rules ---------------- */
const SILT=[{if:s=>!s.a_silt,set:'a_silt',give:'a_key',say:["I knock the bucket upside down against the post.","A cake of old silt drops out of the bottom and breaks on the ground. In it, something hard: a key."],sfx:['tin_1',{v:.14}]},
  {say:"Empty now. Light as it should have been."}];
/* the gate, read: the rust says the bucket stood full of rain; the keyhole says the rain went in there too. The hand
   keeps trying and learns (a third try reads it for you), so nobody stalls here */
const KEY=[{if:s=>!!s.a_lockClear,take:'a_key',set:'a_gateOpen',hint:true,act:'gatewait',big:true,
   say:["The key slides all the way in, turns stiffly, then all at once, and the shackle springs.","I unwind the chain from the yard side, three turns. Whoever locked this gate locked it from inside.","The gate swings wide with a long, dry creak."],page:'a_beam'},
  {if:s=>rd('a_rain')&&!s.a_lockClear&&(s.a_keyTries||0)>=1,set:['a_lockDown','a_lockClear'],act:'knock',hint:true,say:["It grates. I take it out, turn the keyhole to the ground and knock the padlock on the post, once, twice, three times.","Dry silt runs out in a thin stream, like an hourglass."]},
  {if:s=>(s.a_keyTries||0)>=2,set:'a_lockDown',sign:'a_rain',inc:'a_keyTries',say:["It grates again. I lift the padlock to see what stops it.",RAIN]},
  {if:s=>!s.a_keyTries,inc:'a_keyTries',say:"I fit the key to the padlock. It goes in a finger's width and grates to a stop. Grit. I stop before anything snaps. {note:where did the rain go?}",sfx:['tin_1',{v:.08,rate:1.4}]},
  {inc:'a_keyTries',say:"A finger's width, and the same grating stop. {note:where did the rain go?}",sfx:['tin_1',{v:.08,rate:1.4}]}];
const KNOCK={if:s=>BL.read('a_rain')&&!s.a_lockClear,set:['a_lockDown','a_lockClear'],act:'knock',hint:true,
  say:"I turn the keyhole to the ground and knock the padlock on the post, once, twice, three times. Dry silt runs out in a thin stream, like an hourglass."};
/* with the key in hand, Open (on the gate or the lock) tries the key: what a hand would do */
const WITHKEY=KEY.map(r=>({...r,if:s=>BL.has('a_key')&&(!r.if||r.if(s))}));
const OPEN=[...WITHKEY,{if:s=>!s.a_gateTried,set:'a_gateTried',say:"The padlock holds."},{say:"Chained shut with a heavy padlock. Old. Still works."}];
const SLEEP=[{if:s=>!night(s),say:"Not yet. The sky over the ridge is still pale."},{say:s=>[s.place=='a_bench'?"I lie down along the bench. The warmth comes up into my back from below, steady as a held note.":"I lie down on the log bench by the ring with my coat over me. The stars turn.","My eyes close before I decide they should."],fx:s=>setTimeout(()=>BL.night(),BL.instant?0:1800)}];

/* the homestead answers how it was treated (secrets.js, in the hand) */
function answers(s){const L=[];
 if(s.grip.pts.goat)L.push("From the barn, one short bleat as I cross the yard. Not hungry. Just letting me know she heard my step.");
 if(s.a_walked)L.push("By the fire ring, the stalk and the board I walked away from lie side by side, neatly, as if someone had tidied them. Nobody is here.");
 if(s.stag=='stayed')L.push("At the far edge of the field the pale shape stays a breath longer than it did before.");
 if(s.water)L.push("Up past the pond, the ditch talks to itself in the dark, a little louder now that I know where it goes.");
 if(s.a_fast||s.a_stoveSmoked)L.push("A crow on the barn roof watches me cross, head on one side. It waits until I slow down before it lifts off.");
 return L}
const hillOn=s=>late(s)&&!s.lamp&&!!s.a_lampSeen;

/* ---------------- the guide: the next thing a new player could touch ----------------
   Shape (PLUGIN.md, POLISH C1): {t, v, item, turn, say, hint, hint2, to, prio}. `say` is a first-time lesson, `hint` an
   observation after a quiet spell, `hint2` names the act on the second quiet spell. Second person, short (C2).
   Every step also carries the reason it is worth doing (MYSTERY.md 2): `need` (after the engine's "I need to") and a
   pencil `why`, taken from the goal it serves (GOALS, below). The hints say the reason too, for an engine without the
   intention line.
   Before the fire: the dark, the road, the gate, the yard, the fire. After it (lit, and sitting taught), A owns the
   hub tour (C3): the barn first, then the pond, then the garden, each while it is unvisited, then back to any hub whose
   first loop (s.b_loop1, s.c_loop1, s.d_loop1) is not done. A answers only on a_ places, so B, C and D guide their own. */
const A_OPEN=['a_dark','a_road','a_gate','a_yard','a_fire'];
const CHI={ch1:1,arc_ch2:2,arc_ch3:3,arc_ch4:4,arc_ch5:5,arc_ch6:6};
const chapN=s=>CHI[s.chap]||(+String(s.chap||'').replace(/\D/g,'')||1);
const beenAt=(s,p)=>(s.been||[]).includes(p);
const day1=s=>(s.day||1)==1&&chapN(s)==1;
const HUBS=[['b_barn','b_loop1',"The barn, across the yard. Something in there is calling.","Go to the barn.",'see what is calling in the barn','a lantern is lit in there. who lit it?'],
 ['c_pond','c_loop1',"The pond below the house. The ditch beside it has gone dry.","Go down to the pond.",'find where the water went','the ditch beside the pond has gone dry'],
 ['d_garden','d_loop1',"The garden gate, past the yard. The beds are waiting.","Go to the garden.",'look at the garden','the beds are turned, and nothing planted']];
function hubStep(s){
 if(!(s.taught||{}).sit)return null;
 const been=s.been||[],ok=p=>!!BL.pathTo&&!!BL.pathTo(p);
 for(const [p,,h,h2,need,why] of HUBS)if(!been.includes(p)&&ok(p))return {to:p,hint:h,hint2:h2,need,why};
 for(const [p,f,,h2,need,why] of HUBS)if(!s[f]&&ok(p))return {to:p,hint:h2.replace(/^Go( down)? to /,'Back to ').replace(/\.$/,'. Something there is not finished.'),prio:'low',need,why};
 return null}
/* the first evening after the catch: the sky, the prints, then sit, and she comes (lead: ahead of the night and the
   engine's own lessons). By now the guide points at a sign to read, not at the answer. */
function evening(s){
 if(!lit(s)||s.day>1||(s.chap&&s.chap!='ch1')||(s.met||{}).vis_crow||s.vis)return null;
 if(s.place!='a_fire')return String(s.place||'').startsWith('a_')?nw('a_g_night',{lead:1,to:'a_fire',hint:'The fire is waiting.',hint2:'Go back to the fire.'}):null;
 if(!rd('a_dusk'))return nw('a_g_night',{lead:1,t:'a_fire.sky',v:'read',hint:'The light is going.',hint2:'Watch the sky over the ridge.'});
 if(!night(s))return null;
 if(!rd('a_tracks'))return nw('a_g_night',{lead:1,t:'a_fire.tracks',v:'read',hint:'Something walked here before you.',hint2:'Look at the prints by the ring.'});
 return nw('a_g_crow',{lead:1,sit:1,hint:'Sit by the fire. Be still. Whatever walked here may come back.'})}

/* ---- steps, one per place or task; each returns a guide step or null ---- */
const stepDark=s=>rd('a_draft')?{t:'a_dark.door',v:'open',hint:'The air smells of grass, and woodsmoke. It comes from outside.',hint2:'Open the door.'}
 :{t:'a_dark.door',v:'read',say:'Tap the glowing door.',hint:'Light comes in round the door, and cold air.',hint2:'Feel the air at the door.'};
function stepRoad(s){const H=BL.has;
 if(!s.a_stoneTaken)return {t:'a_road.stone',v:'take',say:'A stone has fallen off the cairn. Tap it.',hint:'A stone has fallen off the cairn. Without it the next one is hard to see.',hint2:'Pick up the stone.'};
 if(!s.a_cairnFixed&&H('a_stone')){
  /* try first; the rock teaches the turn (MYSTERY.md 3.11) */
  if(!rd('a_lichen')&&st('a_stone')!='flat'&&!(s.a_rock||0))return {t:'a_road.cairn',item:'a_stone',hint:'There is a gap low in the cairn.',hint2:'Set the stone back in the cairn.'};
  if(!rd('a_lichen')&&st('a_stone')!='flat')return {item:'a_stone',turn:1,hint:'It rocks. Which face saw the weather?',hint2:'Turn the stone over in your hand.'};
  return {t:'a_road.cairn',item:'a_stone',hint:'Lichen up, the way it lay.',hint2:'Set the stone back on the cairn.'}}
 /* a second light, once, where no road goes: the question rides along to the gate (MYSTERY.md 1.3 #3) */
 if(day1(s)&&!(s.seen||{})['a_road.hill']&&!beenAt(s,'a_gate'))return {t:'a_road.hill',hint:'Another light, far off on the hill. The cairns don\'t go that way.',hint2:'Look at the far light.'};
 return {t:'a_road.on',v:'go',say:'The cairns lead on. Tap the light at the end of them.',hint:'Somebody keeps these cairns. They lead to a light.',hint2:'Follow the cairns to the light.'}}
function stepGate(s){const H=BL.has;
 if(s.a_gateOpen&&!s.a_shut)return {t:'a_gate.in',v:'go',hint:'The gate stands open. A smell of woodsmoke, up the path.',hint2:'Go in.'};
 if(!s.seen['a_gate.note'])return {t:'a_gate.note',say:'A note is nailed to the post. Tap it to read.',hint:'A note on the near post. Somebody left it for whoever came.',hint2:'Read the note.'};
 if(!H('a_key')&&!s.a_silt)return rd('a_rust')?{t:'a_gate.bucket',v:'take',hint:'It stood full of rain once. What did the rain leave?',hint2:'Knock the bucket out.'}
  :{t:'a_gate.bucket',v:'read',hint:'The key is where the rain once went. Rust keeps a record.',hint2:'Read the rust on the bucket.'};
 if(!s.a_lockClear&&!rd('a_rain')&&!(s.a_keyTries||0)&&H('a_key'))return {t:'a_gate.lock',item:'a_key',hint:'The key, and the padlock.',hint2:'Try the key in the padlock.'};
 if(!s.a_lockClear&&!rd('a_rain'))return {t:'a_gate.lock',v:'read',hint:'Grit in the lock. Where did the rain go?',hint2:'Look at the keyhole.'};
 if(!s.a_lockClear)return {t:'a_gate.lock',v:'take',hint:'The keyhole faces the sky, full of silt.',hint2:'Knock the lock clear.'};
 if(H('a_key'))return {t:'a_gate.lock',item:'a_key',hint:'The keyhole is clear.',hint2:'Now the key.'};
 return null}
/* the ring: lay it, light it. Day one teaches it hand by hand; later the hands know (the bundle, the drill without
   thinking, MYSTERY.md 3.18). `lay` stops once it is laid. */
const badPile=s=>{const L=s.a_stack||[],tw=L.indexOf('a_twigs'),wd=L.indexOf('a_wood');return !!s.a_choked||L.includes('a_green')||(L.length>0&&!TINDER.includes(L[0]))||(wd>=0&&tw<0)};
const handsKnow=s=>!!s.a_firstFire&&chapN(s)>=2;
function fireStep(s,lay){const H=BL.has,L=s.a_stack||[];
 if(s.place!='a_fire')return {to:'a_fire',hint:'Fire lives at the ring of stones.',hint2:'Go to the fire circle.'};
 if(lit(s))return null;
 if(badPile(s))return {t:'a_fire.ring',v:'take',hint:'Too much, or the wrong way up. A fire needs air as much as wood.',hint2:'Pull it apart and start again.'};
 if(handsKnow(s)&&!lay)return {t:'a_fire.ring',v:'stay',hint:'The hands know this now, all of it.',hint2:'Stay with the ring. Lay it, and light it.'};
 const use=(k,hint,hint2)=>({t:'a_fire.ring',item:k,hint,hint2});
 const ti=L.findIndex(k=>TINDER.includes(k)),tw=L.indexOf('a_twigs'),wd=L.indexOf('a_wood');
 if(!L.length&&H('a_bundle'))return use('a_bundle','The bundle has it all, in order.','Lay the bundle in the ring.');
 if(ti<0){const k=['a_tinder','a_fluff','a_grass','a_shav'].find(k=>H(k));return k?use(k,'Soft things catch first.','Put it in the ring.'):{t:'a_fire.basket',v:'take',hint:'A basket of something soft, set out by the ring.',hint2:'Take some tinder from the basket.'}}
 if(tw<0)return H('a_twigs')?use('a_twigs','Twigs next, over the soft things.','Lay the twigs in the ring.'):{t:'a_fire.twigs',v:'take',hint:'Twigs, thin as matches.',hint2:'Take a handful of twigs.'};
 if(wd<0)return H('a_wood')?use('a_wood','Bigger wood on top.','Lay the split wood on.'):{t:'a_fire.wood',v:'take',hint:'Split wood, under the plank.',hint2:'Take a piece of split wood.'};
 if(lay)return null;
 if(H('a_coal'))return use('a_coal','A coal, breathing. It will not wait long.','Give the coal to the ring.');
 if(H('a_matches')&&(s.a_matchN==null?3:s.a_matchN)>0){if(s.a_windStop&&!rd('a_wind'))return {t:'a_fire.grass',v:'read',hint:'The grass by the ring is leaning. A match is a match lost in the wind.',hint2:'Feel which way the wind comes.'};
  return use('a_matches','Everything is laid. Three in the box. Only three.','Strike a match at the ring.')}
 if(!s.a_matchesTaken)return {t:'a_fire.matches',v:'take',hint:'A small box lies by the ring. It rattles thin.',hint2:'Take the matches.'};
 if(s.a_tried&&!s.a_rested)return {sit:1,rest:1,hint:'Your arms burn. Put it down a while. Sit.'};
 if(!BL.has('a_spindle')&&!BL.has('a_pine'))return {t:'a_fire.board',v:'take',hint:'No matches left. The stalk and the board make fire too, slowly.',hint2:'Lift the stalk off the board.'};
 if(st('a_spindle')=='glazed')return {t:'a_fire.stone',item:'a_spindle',hint:'The tip has gone shiny. The scratched stone is rough as a file.',hint2:'Scuff the tip on the stone.'};
 return {t:'a_fire.board',v:'make',hint:'Slow, with the glow. It gives when you stop fighting it.',hint2:'Spin the stalk on the board.'}}
/* fire to carry: a match, a coal, the ember pot. Null when there is one in hand */
const FIREHAND=['a_ember','a_coal','a_flame','a_flare'];
function fireFrom(s){const H=BL.has;
 if(FIREHAND.some(k=>H(k))||(H('a_matches')&&(s.a_matchN==null?3:s.a_matchN)>0))return null;
 if(s.place!='a_fire')return {to:'a_fire',hint:'Fire lives at the ring. It can be carried.',hint2:'Go to the fire circle.'};
 if(fs(s)=='bank')return {t:'a_fire.ring',v:'open',hint:'Under the ash, the coals are still breathing.',hint2:'Brush the ash back and wake it.'};
 if(!lit(s))return fireStep(s);
 if(H('a_pot'))return {t:'a_fire.ring',item:'a_pot',hint:'The clay pot is for carrying coals.',hint2:'Fill the pot with coals.'};
 return {t:ringArt(s)?'a_fire.pot2':'a_fire.pot',v:'take',hint:'The clay pot is for carrying coals from one fire to the next.',hint2:'Take coals in the clay pot.'}}
/* the bread: wake the starter, a night, the dough, a night, the oven. Null while it is the night's turn */
function breadWaits(s){const a=s.a_st||'hooch',d=s.a_dough;return !BL.has('a_loaf')&&!BL.has('a_dough')&&!s.a_loafShow&&(d=='shaped'||(!d&&(a=='fed'||a=='cold')&&!BL.has('a_jar')&&!(s.items.a_jar&&Array.isArray(s.items.a_jar.at))))}
function breadStep(s,post){const H=BL.has,a=s.a_st||'hooch',d=s.a_dough,b=s.a_bowl||{};
 const K=(t,o)=>s.place!='a_kitchen'?{to:'a_kitchen',hint:'The kitchen. The starter is on the warm shelf.',hint2:'Go to the kitchen.'}:{t,...o};
 if(H('a_loaf')){if(!post||st('a_loaf')!='good')return null;
  return s.place!='a_gate'?{to:'a_gate',hint:'The loaf is warm. The gatepost is rubbed pale at hand height.',hint2:'Take the loaf down to the gate.'}
   :{t:'a_gate.leftpost',item:'a_loaf',hint:'Somebody leans here. Somebody might be hungry.',hint2:'Leave the loaf on the gatepost.'}}
 if(s.a_loafShow)return s.place!='a_oven'?{to:'a_oven',hint:'The loaf is on the peel.',hint2:'Go to the oven.'}:{t:'a_oven.peel',v:'take',hint:'The peel, with the loaf on it.',hint2:'Lift the loaf off the peel.'};
 if(d=='risen'||d=='over')return K('a_kitchen.bowl',{v:'take',hint:'Under the cloth it has risen in the night.',hint2:'Lift the dough out of the bowl.'});
 if(H('a_dough')){const ov=s.a_ov;
  if(s.place!='a_oven')return {to:'a_oven',hint:'The dough is ready. The oven is round the back.',hint2:'Go to the bread oven.'};
  if(ov=='ready'||(ov=='raked'&&s.a_ovCool))return ov=='ready'?{t:'a_oven.mouth',item:'a_dough',hint:'Three breaths, four. Bread goes in first.',hint2:'Slide the dough into the oven.'}
   :{t:'a_oven.mouth',v:'open',hint:'The hand knows when.',hint2:'Hold your hand in the mouth.'};
  if(ov=='raked')return {sit:1,rest:1,hint:'Too hot yet. Let the heat settle. Sit a while.'};
  if(ov=='white')return {t:'a_oven.mouth',v:'make',hint:'The soot has burned off. The dome is white.',hint2:'Rake out the coals.'};
  if(ov=='burning')return {sit:1,rest:1,hint:'The inside is black with soot. Let it burn. Sit with it.'};
  const L=s.a_ovLay||[];
  if(!L.length||L[0]!='t'||!L.includes('k')||!L.includes('w')){
   if(H('a_bundle'))return {t:'a_oven.mouth',item:'a_bundle',hint:'The same ladder as the ring.',hint2:'Lay the bundle deep in the dome.'};
   const k=[...TINDER,...KINDLE,...BIG].find(k=>H(k)&&(L.length?(!L.includes('k')?KINDLE.includes(k):BIG.includes(k)):TINDER.includes(k)));
   if(k)return {t:'a_oven.mouth',item:k,hint:'The same ladder as the ring: soft, then small, then split.',hint2:'Lay it in the dome.'};
   return {to:'a_fire',hint:'Something to burn. The basket by the ring.',hint2:'Go to the fire circle for wood.'}}
  const f=fireFrom(s);if(f&&s.place!='a_oven')return f;
  if(f)return {to:'a_fire',hint:'Laid. Now fire, carried from the ring.',hint2:'Go to the fire circle.'};
  const k=FIREHAND.find(k=>H(k))||'a_matches';return {t:'a_oven.mouth',item:k,hint:'Laid deep in the dome.',hint2:'Light the oven.'}}
 if(d=='shaped')return null;
 if(d=='shaggy'||d=='rested')return K('a_kitchen.bowl',{v:'make',hint:'Sticky is what it is meant to be.',hint2:'Knead it, slowly, with the glow.'});
 if(d=='stiff')return H('a_water')?K('a_kitchen.bowl',{item:'a_water',hint:'Stiff as clay. It wants water back in.',hint2:'Pour the water into the bowl.'}):K('a_kitchen.crock',{v:'take',hint:'Rainwater in the crock.',hint2:'Dip a cup of water.'});
 if(d=='kneaded'&&!b.salt){const k=H('a_salt')?'a_salt':H('c_salt')?'c_salt':null;return k?K('a_kitchen.bowl',{item:k,hint:'It wants its salt before it is shaped.',hint2:'Salt the dough.'}):K('a_kitchen.salt',{v:'take',hint:'A small grey crock of salt.',hint2:'Take a pinch of salt.'})}
 if(d=='kneaded')return K('a_kitchen.bowl',{v:'make',hint:'Strong now. It holds itself up.',hint2:'Shape it, and cover it for the night.'});
 if(d=='taken')return null;
 /* the starter first */
 if(a=='doubled'){
  if(!b.f)return H('a_flour')?K('a_kitchen.bowl',{item:'a_flour',hint:'Flour, water, the starter, in the wooden bowl.',hint2:'Put the flour in the bowl.'}):K('a_kitchen.sack',{v:'take',hint:'A sack of whole-grain flour.',hint2:'Take a scoop of flour.'});
  if(!b.w)return H('a_water')?K('a_kitchen.bowl',{item:'a_water',hint:'Water next, slowly.',hint2:'Pour the water into the bowl.'}):K('a_kitchen.crock',{v:'take',hint:'Rainwater in the crock.',hint2:'Dip a cup of water.'});
  return H('a_jar')?K('a_kitchen.bowl',{item:'a_jar',hint:'Domed, full of breath. A spoonful of it.',hint2:'Fold the starter into the bowl.'}):K('a_kitchen.jar',{v:'take',hint:'The starter has doubled. Domed, full of holes.',hint2:'Take the jar down.'})}
 if(H('a_jar')&&(a=='fed'||a=='cold'))return K('a_kitchen.shelf',{item:'a_jar',hint:'It needs warmth now, and the night.',hint2:'Set the jar back on the warm shelf.'});
 if(a=='fed'||a=='cold')return null;
 if(a=='hooch')return H('a_jar')?K('a_kitchen.basin',{item:'a_jar',hint:'Grey liquid on top: it is hungry.',hint2:'Pour the grey off into the basin.'}):K('a_kitchen.jar',{v:'open',hint:'The starter is hungry. Grey liquid on top.',hint2:'Open the jar and pour off the grey.'});
 if(a=='flat'){if(H('a_jar'))return K('a_kitchen.shelf',{item:'a_jar',hint:'It is fed on the shelf, where it is warm.',hint2:'Set the jar back on the shelf.'});
  return H('a_flour')?K('a_kitchen.jar',{item:'a_flour',hint:'Flour, then water.',hint2:'Feed it a scoop of flour.'}):K('a_kitchen.sack',{v:'take',hint:'Flour, then water.',hint2:'Take a scoop of flour.'})}
 if(a=='half')return H('a_water')?K('a_kitchen.jar',{item:'a_water',hint:'Dry, now. It wants its water.',hint2:'Feed it the water.'}):K('a_kitchen.crock',{v:'take',hint:'Rainwater in the crock.',hint2:'Dip a cup of water.'});
 return null}
/* the stove on a cold morning: fire carried in, the damper, the ladder in the firebox, then light */
function stoveStep(s){if(s.stove)return null;const H=BL.has,B=s.a_box||[];
 const f=fireFrom(s);if(f)return f;
 if(s.place!='a_kitchen')return {to:'a_kitchen',hint:'Fire in the pot. The stove is cold as a stone in a creek.',hint2:'Go to the kitchen.'};
 if(s.a_damper!='open')return {t:'a_kitchen.damper',v:'open',hint:'Cold air slides down the pipe. The iron key on it lies across.',hint2:'Open the damper.'};
 if(B.length&&!TINDER.includes(B[0])&&!B.includes('coals'))return {t:'a_kitchen.firebox',v:'open',hint:s.a_corked?'The pipe is a little warm from that try. It will draw now.':'Whatever catches first goes down first.',hint2:s.a_corked?'Rake it out and lay it again, shavings first.':'Rake it out and start again.'};
 const box=(k,h,h2)=>({t:'a_kitchen.firebox',item:k,hint:h,hint2:h2});
 if(!B.some(k=>TINDER.includes(k))&&!B.includes('coals'))return H('a_shav')?box('a_shav','Whatever catches first goes down first.','Put the shavings in the firebox.'):{t:'a_kitchen.tin',v:'take',hint:'A tin of curled shavings by the woodbox.',hint2:'Take a handful of shavings.'};
 if(!B.some(k=>KINDLE.includes(k)))return H('a_kindle')?box('a_kindle','Kindling over the shavings.','Put the kindling in.'):{t:'a_kitchen.woodbox',v:'take',hint:'The woodbox. Kindling, split thin as fingers.',hint2:'Take kindling from the woodbox.'};
 if(!B.includes('coals')&&!B.some(k=>BIG.includes(k)))return H('a_wood')?box('a_wood','Dry split wood across it, with air between.','Put the split wood in.'):{t:'a_kitchen.woodbox',v:'take',hint:'A small split piece from the woodbox.',hint2:'Take a split piece.'};
 const k=FIREHAND.find(k=>H(k))||'a_matches';
 return box(k,'Everything is laid. The pipe is open.','Light the stove.')}
/* the wood in the fall: one round at a time onto the block, read the check, split, my own row bark up */
function woodStep(s){if(s.a_stackDone)return null;const H=BL.has,ob=s.a_onBlock;
 if(s.place!='a_wood')return {to:'a_wood',hint:'The first frost. The woodpile is low.',hint2:'Go round to the woodpile.'};
 if(H('a_split'))return st('a_split')=='up'?{t:'a_wood.row',item:'a_split',hint:'Bark up, so the rain runs off.',hint2:'Lay it on your row.'}:{item:'a_split',turn:1,hint:'Which way would the rain want it?',hint2:'Turn the split over in your hand.'};
 if((s.a_halves||0)>0)return {t:'a_wood.halves',v:'make',hint:'Split halves by the block, pale faces up.',hint2:'Stack the halves on your row.'};
 if(ob)return {t:'a_wood.block',v:'make',hint:ob=='green'?'Green wood. It will not open for years.':s.a_rot%2==0?'The check runs straight along the line the axe would fall.':'Wood opens along its own lines. Read the check first.',hint2:ob=='green'?'Roll it off the block.':'Split it.'};
 if((s.a_roundsLeft==null?3:s.a_roundsLeft)>0)return {t:'a_wood.rounds',v:'make',hint:'Rounds waiting by the block.',hint2:'Stand a round on the block.'};
 return null}
/* the winter fire kept through the night: down to its heart, then banked under its own ash */
function bankStep(s){if(s.a_bankKept)return null;
 if(s.place!='a_fire')return {to:'a_fire',hint:'The longest night. The coals have to last till morning.',hint2:'Go to the fire circle.'};
 const f=fs(s);if(f=='bank')return null;
 if(!lit(s))return fireStep(s);
 if(f=='flame')return {t:'a_fire.ring',v:'stay',hint:'Too much flame to bank. It has to burn down to its heart.',hint2:'Stay with the fire.'};
 return {t:'a_fire.ring',v:'stay',hint:'Red, breathing, no flame. Ready to be put to bed.',hint2:'Bank it under its ash.'}}
/* chapter six, the keeper's round: what was done for me, done by my hands for whoever comes next */
function layStep(s){if(s.m_laid)return null;
 if(s.place!='a_fire')return {to:'a_fire',hint:'The ring, where everything was laid out for me.',hint2:'Go to the fire circle.'};
 if(lit(s))return {t:'a_fire.ring',v:'release',hint:'This fire is mine. The next one is not.',hint2:'Let this fire go out.'};
 return {t:'a_fire.ring',v:'release',hint:'Someone laid a fire here for me, and three matches in the box.',hint2:'Lay it for whoever comes next.'}}
function lockStep(s){if(s.m_locked)return null;
 if(s.place!='a_gate')return {to:'a_gate',hint:'The gate. The key goes where the rain once went.',hint2:'Go down to the gate.'};
 return {t:'a_gate.chain',v:'release',hint:'The gate stands open, the way I found it shut.',hint2:'Lock it from inside.'}}
/* day two: lines in the ash that weren't there last night */
const ashVis=s=>(s.day||1)>=2&&chapN(s)<=1&&!!s.a_firstFire&&(!lit(s)||fs(s)=='bank')&&!(s.a_stack||[]).length&&(!s.m_ash||s.m_ash==s.day);
const ashStep=s=>s.place=='a_fire'&&ashVis(s)&&!s.m_ash?{t:'a_fire.ring',hint:"Lines in the ash that weren't there last night.",hint2:'Look at the ash in the ring.'}:null;
const leafStep=s=>sea(s)=='fall'&&!!s.a_stackDone&&!s.pages.includes('sec_pg5')&&opened(s)?(s.place=='a_yard'?{t:'a_yard.leaf',v:'take',hint:"A gold leaf in the grass that doesn't move when the wind does.",hint2:'Lift the gold leaf.'}:{to:'a_yard',hint:'Something gold in the grass, between the house and the barn.',hint2:'Go out to the yard.',prio:'low'}):null;

/* ---------------- goals: the reason for every task (MYSTERY.md 2, 5.1) ----------------
   Read by T1's engine (the intention line, today's pick, the dawn list); this file also uses them itself to put a
   reason on every step (nw) and, after the first evening, to offer the season's work as low steps. */
const answerLine=(t)=>[t];
const GOALS=[
 {id:'a_g_air',kind:'need',w:9,at:'a_dark',if:s=>day1(s)&&!s.a_doorOpen,done:s=>!!s.a_doorOpen,
  need:'find where this air comes from',why:s=>rd('a_draft')?'it smells of grass, and woodsmoke':'a thin line of light, and cold air on my ankles',
  step:s=>s.place=='a_dark'?stepDark(s):null},
 {id:'a_g_cairn',kind:'need',w:9,at:'a_road',if:s=>day1(s)&&!!s.a_doorOpen&&!s.a_cairnFixed,done:s=>!!s.a_cairnFixed,
  need:'put the stone back',why:'the next cairn is hard to see in the dark',step:s=>s.place=='a_road'?stepRoad(s):null},
 {id:'a_g_road',kind:'clue',w:8,at:'a_road',if:s=>day1(s)&&!!s.a_cairnFixed&&!beenAt(s,'a_gate'),done:s=>beenAt(s,'a_gate'),
  need:'follow the cairns',why:'somebody keeps them, and there is a light',step:s=>s.place=='a_road'?stepRoad(s):null},
 {id:'a_g_gate',kind:'need',w:8,at:'a_gate',if:s=>beenAt(s,'a_gate')&&!s.a_gateOpen&&!((s.a_keyTries||0)>=1&&!s.a_lockClear),done:s=>!!s.a_gateOpen,
  need:'get through the gate',why:s=>(s.seen||{})['a_gate.note']?'the key is where the rain once went':'it is chained, and the padlock hangs on the yard side',
  step:s=>s.place=='a_gate'?stepGate(s):null},
 {id:'a_g_lock',kind:'need',w:9,at:'a_gate',if:s=>(s.a_keyTries||0)>=1&&!s.a_lockClear&&!s.a_gateOpen,done:s=>!!s.a_lockClear,
  need:'clear the lock',why:'the rain went in there too',step:s=>s.place=='a_gate'?stepGate(s):null},
 {id:'a_g_fire',kind:'need',w:8,at:'a_fire',byDark:1,if:s=>!!s.a_gateOpen&&!lit(s)&&!s.a_firstFire&&!laid(s),done:s=>lit(s)||!!s.a_firstFire||laid(s),
  need:'make a fire before dark',why:s=>beenAt(s,'a_fire')?'everything I need is laid out. by whom?':'the cold is coming up out of the ground',
  step:s=>s.place=='a_yard'?{t:'a_yard.ring',v:'go',say:'Tap the ring of stones. A fire would help.',hint:'A ring of stones, swept clean. The dark is coming.',hint2:'Go to the fire circle.'}:fireStep(s)},
 {id:'a_g_strike',kind:'need',w:9,at:'a_fire',byDark:1,if:s=>!lit(s)&&!s.a_firstFire&&laid(s)&&(BL.has('a_matches')||!s.a_matchesTaken),done:s=>lit(s)||!!s.a_firstFire,
  need:'strike a match',why:s=>(s.a_matchN==null||s.a_matchN>=3)?'three in the box. only three':'fewer in the box now. make it count',step:fireStep},
 {id:'a_g_drill',kind:'need',w:9,at:'a_fire',byDark:1,if:s=>!lit(s)&&!s.a_firstFire&&laid(s)&&!BL.has('a_matches')&&!!s.a_matchesTaken,done:s=>lit(s)||!!s.a_firstFire,
  need:'make fire with my hands',why:'the box is empty. the stalk and the board are left',step:fireStep},
 {id:'a_g_night',kind:'clue',w:9,at:'a_fire',if:s=>day1(s)&&lit(s)&&!(s.met||{}).vis_crow&&!(rd('a_dusk')&&rd('a_tracks')),done:s=>rd('a_dusk')&&rd('a_tracks'),
  need:'watch the night come',why:s=>rd('a_dusk')?'something walked here before me':'the light is going over the ridge',step:s=>evening(s)},
 {id:'a_g_crow',kind:'clue',w:9,at:'a_fire',if:s=>day1(s)&&lit(s)&&rd('a_tracks')&&!(s.met||{}).vis_crow,done:s=>!!(s.met||{}).vis_crow,
  need:'stay still',why:s=>s.vis&&s.vis.id=='vis_crow'?'she is looking at me with one eye':'whatever walked here might come back',step:s=>evening(s)},
 {id:'a_g_bake',kind:'need',w:1,at:'a_kitchen',if:s=>(s.day||1)>=2&&chapN(s)<=2&&!s.a_baked&&!breadWaits(s),done:s=>!!s.a_baked,
  need:'wake the starter and bake',why:'my stomach has started talking',dawn:'There is a starter on the warm shelf, and a cold oven.',step:s=>breadStep(s,false),
  answer:["Bread. I hold it against my chest like something that might get away."]},
 {id:'a_g_stove',kind:'need',w:2,at:'a_kitchen',if:s=>sea(s)=='spring'&&chapN(s)>=2&&!s.a_coldStove,done:s=>!!s.a_coldStove,
  need:'light the stove',why:'cold all through. the house has never had my smoke',dawn:'Frost on the inside of the window.',step:stoveStep,
  answer:["Smoke from the chimney. From the yard the house looks lived in. It is."]},
 {id:'a_g_bread',kind:'need',w:2,at:'a_kitchen',if:s=>sea(s)=='summer'&&chapN(s)>=2&&s.a_loafPostSea!='summer'&&!breadWaits(s),done:s=>s.a_loafPostSea=='summer',
  need:'bake for the post',why:s=>s.a_loafLeft?'the bread I left is gone. so is someone\'s hunger':'the gatepost is rubbed pale at hand height',dawn:'The gatepost, rubbed pale where a hand rests.',step:s=>breadStep(s,true)},
 {id:'a_g_wood',kind:'need',w:2,at:'a_wood',if:s=>sea(s)=='fall'&&chapN(s)>=2&&!s.a_stackDone,done:s=>!!s.a_stackDone,
  need:'split and stack the wood',why:'the first frost. the woodpile is low',dawn:'White on the grass. The first frost.',step:woodStep},
 {id:'a_g_bank',kind:'need',w:2,at:'a_fire',if:s=>sea(s)=='winter'&&chapN(s)>=2&&!s.a_bankKept,done:s=>!!s.a_bankKept,byDark:1,
  need:'keep the fire through the night',why:'the longest night. the coals have to last till morning',dawn:'The longest night is coming.',step:bankStep,
  answer:["Under the grey, red. It kept. Through the whole of the longest night, it kept."]},
 {id:'a_g_lay',kind:'question',w:6,at:'a_fire',if:s=>chapN(s)>=6&&!s.m_laid,done:s=>!!s.m_laid,
  need:'lay the fire for whoever comes next',why:'someone did it for me',step:layStep},
 {id:'a_g_lockin',kind:'question',w:6,at:'a_gate',if:s=>chapN(s)>=6&&!!s.m_laid&&!s.m_locked,done:s=>!!s.m_locked,
  need:'lock the gate from inside',why:'the key goes where the rain once went',step:lockStep}
];
const GOALMAP=Object.fromEntries(GOALS.map(g=>[g.id,g]));
const val=(x,s)=>typeof x=='function'?x(s):x;
/* a step with the reason of the goal it serves (a step's own need or why wins) */
function nw(id,st){const g=GOALMAP[id],s=BL.S||{};if(!st||!g)return st;if(st.need==null)st.need=g.need;if(st.why==null)st.why=val(g.why,s);st.goal=id;return st}
/* the goal this region would pick now (the engine picks across regions; this is for A's own steps) */
const goalNow=(s,ids)=>GOALS.filter(g=>(!ids||ids.includes(g.id))&&(!g.if||g.if(s))&&!g.done(s)).sort((a,b)=>(b.w||1)-(a.w||1))[0]||null;
function guide(s,o){
 if(o&&o.page)return o.page=='a_start'||o.page=='a_beam'||o.page=='a_gatewait'||(/^a_crow[0-3]$/.test(o.page)&&s.day==1)?{choice:0}:null;
 if(!String(s.place||'').startsWith('a_'))return null;
 {const ev=evening(s);if(ev)return ev}
 if(s.lit||s.a_firstFire||(s.day||1)>1||chapN(s)>1){
  if(s.place=='a_dark')return null;
  /* the end of the year comes first: it is what the whole year was for */
  {const g=goalNow(s,['a_g_lay','a_g_lockin']);if(g){const st=g.step(s);if(st)return nw(g.id,st)}}
  {const a=ashStep(s);if(a)return a}
  {const h=hubStep(s);if(h)return h}
  {const g=goalNow(s,['a_g_stove','a_g_bread','a_g_wood','a_g_bank','a_g_bake']);if(g){const st=g.step(s);if(st)return nw(g.id,{...st,prio:'low'})}}
  {const l=leafStep(s);if(l)return l}
  return null}
 if(!A_OPEN.includes(s.place))return nw('a_g_fire',{to:'a_fire',hint:'The fire circle is still cold, and the dark is coming.',hint2:'Go back to the fire circle.'});
 const g=goalNow(s);
 switch(s.place){
  case 'a_dark':return nw('a_g_air',stepDark(s));
  case 'a_road':return nw(s.a_cairnFixed?'a_g_road':'a_g_cairn',stepRoad(s));
  case 'a_gate':{const st=stepGate(s);return nw(g&&(g.id=='a_g_lock'||g.id=='a_g_gate')?g.id:'a_g_gate',st)}
  case 'a_yard':return nw('a_g_fire',{t:'a_yard.ring',v:'go',say:'Tap the ring of stones. A fire would help.',hint:'A ring of stones, swept clean. The dark is coming.',hint2:'Go to the fire circle.'});
  case 'a_fire':return nw(g&&/^a_g_(fire|strike|drill)$/.test(g.id)?g.id:'a_g_fire',fireStep(s))
 }
 return null}

/* ---------------- the hands that know: the bundle, the fire laid in one act, the keeper's round ----------------
   After the first fire the basket holds a bundle already tied, the way a second time is easier (MYSTERY.md 3.18).
   From chapter two the grip lets go of take and make, so the ring answers stay (lay and light, bring it down, bank it)
   and, in chapter six, release (let it go out, and lay it for whoever comes next). */
const BUNDLE=['a_tinder','a_twigs','a_wood'];
const bundleRing=[wake('a_bundle'),
 {if:s=>!lit(s)&&!(s.a_stack||[]).length,take:'a_bundle',hint:true,fx:s=>{s.a_stack=BUNDLE.slice();delete s.a_choked},
  say:"I untie it and lay it the way it was tied: the nest in the middle, the twigs across, the split piece leaned over, air between."},
 {if:s=>!lit(s),say:"There is something in the ring already. {note:pull it apart first}"},
 {take:'a_bundle',fx:feed,say:"I give it the whole bundle. The fire climbs it like a ladder."}];
const bundleOven=[{if:s=>!s.a_ov||(s.a_ov=='laid'&&!(s.a_ovLay||[]).length),take:'a_bundle',hint:true,fx:s=>{s.a_ovLay=['t','k','w'];s.a_ov='laid'},
  say:"I untie the bundle deep in the dome: the nest, the twigs over it, the split piece across. The same ladder as the ring."},
 {if:s=>s.a_ov=='burning'||s.a_ov=='white',take:'a_bundle',fx:s=>{s.a_ovFeed=(s.a_ovFeed||0)+1},say:"It takes the bundle whole."},
 {say:"Not now. The oven has had its fire."}];
const bundleBox=[{if:s=>!!s.stove,take:'a_bundle',say:"The bundle catches at once."},
 {if:s=>!(s.a_box||[]).length,take:'a_bundle',hint:true,fx:s=>{s.a_box=['a_tinder','a_twigs','a_wood']},say:"I untie it on the grate: the nest, the twigs across, the split piece over, air between."},
 {say:"There is something in the firebox already."}];
/* chapter two on: the hands lay and light it in one act, by the drill, without asking me */
function handFire(s){const o=[];
 if(badPile(s))o.push("I pull the old pile apart first and start again.");
 o.push("My hands do it without asking me. The nest in the middle, twigs across, a split piece leaned over, air between.",
  "The stalk in the notch, slow, with the glow. Smoke, then a coal, then a breath into the nest.");
 s.a_stack=[];delete s.a_choked;s.lit=1;s.a_how=s.a_how||'drill';kindle(s);catchMoment(s);o.push("It catches.");return o}
const downToHeart=s=>{s.a_fs='heart';s.a_fireHeart=1;setTimeout(()=>{BL.paint();BL.sound()},60);
 return ["I stay with it and add nothing. The flames sink into the wood, and the wood goes to coals, red and breathing."]};
/* chapter six: the fire laid for whoever comes next, the way it was laid for me */
function keeperLay(s){s.m_laid=s.day;s.a_stack=BUNDLE.slice();delete s.a_choked;s.a_keeperBox=1;answerQ('m_q_fire');
 return ["I lay it the way it was laid for me. A nest of dry grass with the fluff in its heart. Twigs across it, thin as matches. Split wood leaned over, air between.",
  "Beside it, a box with three matches in it. Only three.",
  "Things laid out on the ground as if someone knew they were coming."]}
function burnOut(s){s.lit=0;s.a_fs=null;s.a_cold=1;s.a_letOut=1;setTimeout(()=>{BL.paint();BL.sound()},60);
 return ["I let it burn down and give it nothing more. It goes to coals, and the coals go grey, and the ring is quiet."]}
/* chapter six: the gate locked from inside, the key where the rain will go */
function lockIn(s){s.a_shut=1;s.m_locked=s.day;answerQ('m_q_gate');
 const L=["I swing the gate shut and wind the chain round the post, three turns, the way it was.","I snap the padlock shut on the yard side."];
 if(!s.a_bucketTaken)L.push("I drop the key into the rusty bucket and hang it upside down on its nail. The rain and the dust can keep it a while.");
 else L.push("I hang the key on the nail where the bucket hung. The rain will find it.");
 L.push("{note:whoever comes next will have to stop here}");
 setTimeout(()=>{BL.paint();BL.sound()},60);return L}
const ASHLOOK=["In the ash, scratched with a stick: a gate, a house with smoke going up, and a small figure at the gate, seen from behind."];
const warmHere=s=>(s.place=='a_fire'&&lit(s))||((s.place=='a_kitchen'||s.place=='a_bench')&&!!s.stove);

/* ---------------- the region ---------------- */
BL.region({
 id:'a',
 start:{place:'a_dark',page:'a_start'},
 guide,
 goals:GOALS,
 echoes:[
  {id:'a_e_bench',if:s=>!!s.a_stackDone,wait:{season:'winter'},at:'a_bench',line:"The bench is warm all through. I sit on my own afternoons."},
  {id:'a_e_crows',if:s=>!!(s.met||{}).vis_crow,wait:{season:'spring'},at:'d_garden',line:"Crows along the seed rows, five or six, walking, pulling nothing up. One of them is white."}],
 signs:SIGNS,
 /* where lying down works (POLISH C4): the log bench by the ring (by day, or the far one at night), the warm bench indoors */
 sleepAt:['a_fire.bench','a_fire.logbed','a_bench.sheep'],
 art:ART,
 live:LIVE,
 outdoor:['a_gate','a_ring','a_oven','a_fire0','a_road'],
 micro:[],
 pages:{
  a_start:{art:'@here',t:[q('start',0)],c:s=>[[HS.muted?'Begin':'Begin (sound on)','@close',()=>{try{HS.gesture()}catch(e){}}]]},
  a_beam:{art:'@here',t:[q('gate',1),{v:"Let go, and go in."}],c:[["Go in","a_yard"],["Stand here a while","a_gatewait"]]},
  a_gatewait:{art:'@here',fx:s=>{if(!s.grip.pts.gate)s.grip.pts.gate=s.ticks+1;s.a_gateStill=1},t:q('gatewait'),c:[["Go in","a_yard"]]},
  /* giving the fire something: writing, the one page mode at the ring */
  a_bw0:{art:'hearth_burn',t:()=>Q('hearth_bw0'),c:[["A fear","a_bwfear"],["A rule I live by","a_bwrule"],["Who I was, before","a_bwwho"]]},
  a_bwfear:{art:'hearth_burn',fx:s=>{s.a_burned='fear';if(!s.grip.pts.burn)s.grip.pts.burn=s.ticks+1},t:()=>[...Q('hearth_bwfear'),...Q('hearth_bwash')],c:[["Go on","@close"]]},
  a_bwrule:{art:'hearth_burn',fx:s=>{s.a_burned='rule';if(!s.grip.pts.burn)s.grip.pts.burn=s.ticks+1},t:()=>[...Q('hearth_bwrule'),...Q('hearth_bwash')],c:[["Go on","@close"]]},
  a_bwwho:{art:'hearth_burn',fx:s=>{s.a_burned='who';if(!s.grip.pts.burn)s.grip.pts.burn=s.ticks+1},t:()=>[...Q('hearth_bwwho'),...Q('hearth_bwash')],c:[["Go on","@close"]]},
  /* the night everything breathes (secrets.js) */
  a_nb0:{art:'sec_nbreath',dream:2,t:()=>{const L=Q('sec_nb0'),s=BL.S||{};if(sea(s)=='summer')return L;
   return L.map(x=>typeof x=='string'?x.replace('The fireflies over the grass have all fallen into one slow pulse.',sea(s)=='winter'?'The stars over the snow seem to dim and brighten together, one slow pulse.':'The crickets in the grass have all fallen into one slow pulse.'):x)},c:[["Breathe with it","a_nb1"],["Let it be, and go on","@close"]]},
  a_nb1:{art:'sec_nbreath',dream:3,fx:s=>{if(!s.grip.pts.breathe)s.grip.pts.breathe=s.ticks+1},t:()=>Q('sec_nb1'),c:[["Come back, slowly","@close"]]},
  /* the pressed pages in A's places */
  a_pg1:{art:'sec_page',fx:s=>{if(!s.pages.includes('sec_pg1'))s.pages.push('sec_pg1')},t:()=>Q('sec_pg1'),c:[["Fold it away","@close"]]},
  a_pg5:{art:'sec_page',fx:s=>{if(!s.pages.includes('sec_pg5'))s.pages.push('sec_pg5')},t:()=>Q('sec_pg5'),c:[["Fold it away","@close"]]}
 },
 places:{
  a_dark:{art:'a_black',where:'',view:800,kind:'out',sit:true,stillFirst:20,bed:s=>s.a_waited?'wait':'dark',
   enter:(s,first)=>first?[q('start',1),"No hum, no screens. Only a thin line of moonlight round the edge of a door."]:null,
   ground:[{if:s=>(s.a_dk||0)%3==0,inc:'a_dk',say:"Nothing. Floor, maybe."},{if:s=>(s.a_dk||0)%3==1,inc:'a_dk',say:"My fingers find the edge of something, and lose it."},{inc:'a_dk',say:"The dark goes on in every direction I reach."}]},
  a_road:{art:'a_road',bed:'road',where:'The road',view:860,kind:'out',dot:[700,860],
   enter:(s,first)=>first?[q('road',0),q('road',1)]:null,
   onSit:[{if:s=>!s.a_lookedUp,set:'a_lookedUp',say:["I lie down in the road a moment.",q('look',0),q('look',1)]}],
   away:["The road is the same road. The light is not."]},
  /* view 660: on arrival the note on the near post and the words on the beam are both in the picture */
  a_gate:{art:'a_gate',bed:'gate',where:'The gate',view:s=>s.a_gateOpen?800:660,kind:'out',dot:[640,780],
   enter:(s,first)=>first?["The last cairn stands at a five-bar gate, chained and padlocked. A note is nailed to one post. A rusty bucket hangs on the other."]:null,
   away:["The gate stood open the whole time I was gone. Nothing came through but the wind."]},
  a_yard:{art:'yard',where:'The homestead',view:820,camY:40,kind:'out',dot:[760,520],
   head:(s,first)=>first?'Dusk, the first day.':null,
   colored:s=>!!s.lit||!!s.a_firstFire,
   enter:(s,first)=>first?["Packed earth, and a path worn pale between the buildings. A smell of hay, and cold water, and somewhere a fire long out.","Nothing moves, but I feel watched, not unkindly."]
     :[["The sky has turned a deeper blue.","The first stars are out over the barn.","The ridges have gone dark. Only the far edge of the sky still holds a little light.","Night. The stars are thick, and the cold comes up out of the ground."][Math.min(3,Math.floor(s.ticks/3))]+(s.lit?" My fire is a small gold eye in the dark.":"")+(s.stove?" Smoke goes straight up from the house chimney.":"")],
   life:s=>!night(s)?[]:sea(s)=='summer'?["Over the grass the fireflies stop blinking each on its own time. One, then another, then all of them, slowly, falling into one pulse."]
     :sea(s)=='winter'?["The snow in the yard gives back the starlight. Nothing moves on it but my breath."]:["Out in the grass the crickets have slowed with the cold. One, then another, then all of them, falling into one pulse."],
   away:["The yard went on without me. A light I left is still a light."]},
  a_fire:{art:s=>ringArt(s)?'a_ring':'a_fire0',where:'The fire circle',view:s=>lit(s)?780:740,camY:60,kind:'out',dot:[780,560],
   bed:s=>fs(s)=='heart'||fs(s)=='bank'?'hearth_ringcoal':lit(s)?'fire1':'fire0',
   colored:s=>!!s.lit||!!s.a_firstFire,
   stillFirst:s=>s.a_crowTaught?8:18,
   enter:(s,first)=>{if(first){askQ('m_q_fire');return [qs('fire',0,1),"Beside it, things laid out on the ground as if someone knew I was coming."]}
     if(ashVis(s)&&!s.m_ash&&!s.a_ashSaid){s.a_ashSaid=1;return ["In the ash, lines that weren't there last night."]}
     if(s.a_tried&&s.a_walked&&!s.a_rested&&!s.lit){s.a_rested=1;if(!s.grip.pts.drill)s.grip.pts.drill=s.ticks+1;return ["When I come back to the ring my hands feel like someone else's: slower, surer."]}
     if(s.a_outNight){s.a_outNight=0;return ["The ring is cold. The fire went out in the night, the way fires do when nobody banks them. Grey ash, and the smell of it."]}
     if(fs(s)=='bank')return ["A low grey mound in the ring. When I hold my palm over it, the heat comes up through the ash, steady as a body."];
     return s.lit&&fs(s)=='flame'?[q('fire',0,s)]:null},
   leave:s=>{if(s.a_tried&&!s.lit)s.a_walked=1},
   onSit:[{if:s=>lit(s)&&!s.a_firesat,set:'a_firesat',say:[q('firesit',0)]}],
   life:s=>lit(s)?["A coal rolls out of the ring and lies in the ash by my foot. It brightens and dims, and after a while it is doing it when I breathe."]:["The stones tick as they cool. Somewhere in the woodpile, something small shifts and goes still."],
   away:["The coals went grey while I was gone. One still breathes, low down."]},
  a_wood:{art:'a_woodA',bed:'hearth_wood',where:'The woodpile',view:1080,kind:'out',dot:[700,600],
   colored:s=>!!s.a_stackDone,
   enter:(s,first)=>first?[q('hearth_fwoods',0),q('hearth_fwoods',1)]:null,
   life:s=>["A mouse runs the top of the pile from one end to the other, stops at the last round, and looks out at the dark as if it owned it."],
   away:["The wood waited. That's all wood ever does, and it does it well."]},
  a_kitchen:{art:'a_kitchen',where:'The kitchen',view:s=>s.stove?700:1060,kind:'room',temp:'warm',dot:[300,520],bed:'hearth_kitchen',
   colored:s=>!!s.stove,
   enter:(s,first)=>{const L=[];if(first)L.push("The kitchen. Cast iron, cold as a stone in a creek. A shelf of jars, a sack of flour, a wooden bowl worn pale inside, a woodbox. A grey cat on the woodbox opens one eye at me and closes it.");
     if(s.a_restPend&&s.a_dough=='shaggy'){s.a_restPend=0;s.a_dough='rested';L.push(...Q('hearth_kbrest',1,2))}
     if(s.a_stoveOut){s.a_stoveOut=0;L.push("The stove went cold in the night. The iron ticks once when I put my hand on it, as if it remembers.")}
     if(s.a_doughNews){L.push(s.a_doughNews);s.a_doughNews=null}
     if(s.a_stNews){L.push(s.a_stNews);s.a_stNews=null}
     return L.length?L:null},
   leave:s=>{if(s.a_dough=='shaggy')s.a_restPend=1},
   onSit:[{if:s=>s.a_dough=='shaggy',say:()=>Q('hearth_kbrest',0,1,2),fx:s=>{s.a_dough='rested'},letgo:'dough',hint:true}],
   life:s=>s.stove?["The cat stretches one long leg toward the stove, spreads her toes at it, and folds it back in."]:["In the quiet the house starts its own small talk: a tick in the wall, a mouse somewhere, a board settling."],
   away:["The kitchen kept its smell of bread and smoke while I was gone. The cat didn't move."]},
  a_oven:{art:'a_oven',where:'The bread oven',view:900,camY:50,kind:'out',dot:[260,470],bed:'hearth_oven',
   colored:s=>!!s.a_baked,
   enter:(s,first)=>first?Q('hearth_ov0',0,1):s.a_ov=='raked'&&s.a_ovTest&&!s.a_ovCool?(s.a_ovCool=1,["The dome has had time to settle while I was away."]):null,
   onSit:[{if:s=>s.a_ov=='burning',say:()=>[...Q('hearth_ovwait',0,1),qs('hearth_ovfire',1,2)],fx:s=>{s.a_ov='white'},letgo:'oven',hint:true},
     {if:s=>s.a_ov=='raked'&&!s.a_ovCool,say:()=>Q('hearth_ovwait',0,1),fx:s=>{s.a_ovCool=1},letgo:'oven',hint:true}],
   life:s=>["The oven ticks as it heats, or as it cools. From here I can't tell which. Either way it is talking to itself."],
   away:["The oven held its heat for me while I was gone, and gave a little of it to the night."]},
  a_bench:{art:'hearth_bench',where:'The long bench',view:900,kind:'room',temp:'warm',dot:[300,540],bed:'hearth_bench',
   colored:s=>!!s.stove,
   enter:(s,first)=>first?Q('hearth_kbench',0,1,2):null,
   onSit:[{if:s=>!!s.stove&&!s.a_lay,set:'a_lay',say:()=>Q('hearth_kbench2'),letgo:'bench'},{if:s=>!s.stove,say:()=>[q('hearth_kbench',1)]}],
   life:s=>s.stove?["The bench gives its heat back without being asked. My back stops being cold and then forgets it ever was."]:["A spider lets herself down from the beam on one thread and hangs at the height of my eyes, considering."],
   away:["The bench kept the stove's heat the whole time I was gone, and gave it to nobody in particular."]}
 },
 worlds:{
  a_coal:{art:'hearth_mflame',where:'Inside the coal',dream:2,
   enter:(s,first)=>first?[q('hearth_mf0',0),q('hearth_mf0',1)]:["Back inside the coal. It doesn't seem to have noticed I left."],
   things:{
    'a_coal.flame':{at:[800,380,200,160],label:'The flame above the wood',look:qs('hearth_mfl1',1,2),
      verbs:{ask:{say:()=>Q('hearth_mfl2',0,1,2)},listen:{say:[qs('hearth_mfl2',0),qs('hearth_mfl2',1)]},stay:{say:()=>[q('hearth_mfb1',0),q('hearth_mfb1',1)],letgo:'coal',dream:3}}},
    'a_coal.grain':{at:[800,220,300,80],label:'The ridges of light',look:hT('hearth_mflame','grain'),verbs:{stay:{say:()=>Q('hearth_mfb2',0,1),letgo:'coal'},listen:{say:()=>[q('hearth_mfb2',2).v]}}},
    'a_coal.sparks':{at:[1200,460,140,180],label:'The sparks',look:hT('hearth_mflame','rise'),verbs:{release:{say:()=>Q('hearth_mfb3',0,1,2),dream:3}}},
    'a_coal.ash':{at:[800,780,260,80],label:'The ash below',look:qs('hearth_mfl3',0,2),mat:'ash',verbs:{ask:{say:()=>[q('hearth_mfl3',1).split('.')[0]+".",q('hearth_mfl3',3),q('hearth_mfl3',4)]}}}
   },
   rise:['Rise out of the coal','a_fire']},
  a_starter:{art:'mstarter',where:'Inside the starter',dream:2,
   enter:(s,first)=>first?Q('st0',0,1,2):["Back among the bubbles. Nobody here missed me. That is restful."],
   things:{
    'a_starter.yeast':{at:[560,420,130,105],label:'The budding yeast',look:hT('mstarter','yeast'),
      verbs:{ask:{say:()=>Q('stl1',0,1)},stay:{say:()=>Q('stb2',0,1),letgo:'yeast',dream:3}}},
    'a_starter.lacto':{at:[1120,385,140,120],label:'The crowded grains',look:hT('mstarter','lacto'),verbs:{ask:{say:()=>Q('stl2',0,1)},listen:{say:()=>Q('stb3',0,1)}}},
    'a_starter.gluten':{at:[800,200,260,60],label:'The long strand',look:hT('mstarter','gluten'),verbs:{ask:{say:()=>[q('stl2',2)]}}},
    'a_starter.bubble':{at:[1010,610,85,85],label:'The big bubble',look:hT('mstarter','bubble'),verbs:{stay:{say:()=>Q('stb1',1,2)},release:{say:()=>[q('stb3',2)],dream:3}}},
    'a_starter.hooch':{at:[800,820,320,45],label:'The dark layer',look:hT('mstarter','hooch'),verbs:{ask:{say:()=>Q('stl3',0,1),set:'a_knowHooch'}}}
   },
   rise:['Rise with the bubbles','a_kitchen']},
  a_grain:{art:'deep_mgrain',where:'Inside the grain',dream:2,
   enter:(s,first)=>first?Q('deep_gr0',0,1,2):["Back between the rings. Still wet. Still leaving."],
   things:{
    'a_grain.hall':{at:[560,450,70,260],label:'A long hall',look:hT('deep_mgrain','hall'),verbs:{ask:{say:()=>Q('deep_grl1',0,1,2)},stay:{say:()=>Q('deep_grb1',0,1,2),letgo:'grain',dream:3}}},
    'a_grain.bead':{at:[1120,300,90,90],label:'A bead of water',look:hT('deep_mgrain','bead'),verbs:{ask:{say:()=>Q('deep_grl2',0,1,2),set:'a_readChecks'},listen:{say:()=>[q('deep_grl2',3).v]}}},
    'a_grain.ring':{at:[800,450,300,40],label:'The ring line',look:hT('deep_mgrain','ring'),verbs:{release:{say:()=>Q('deep_grb2',0,1,2),dream:3},stay:{say:()=>Q('deep_grb2',0,1,2)}}}
   },
   rise:['Rise with the water','a_wood']}
 },
 items:{
  a_stone:{name:'the loose stone',mat:'stone',states:['round','flat'],icon:ic('stone'),
   look:(_s,st)=>st=='flat'?"Lichen on one face, pale and smooth on the other.":"Cold, and heavier than it looks.",
   turn:[{if:s=>st('a_stone')=='round',state:{item:'a_stone',to:'flat'},sign:'a_lichen',sfx:['arc_stone_1',{v:.08,rate:1.3}],
     say:"I turn it over in my palm. One face is crusted grey-green with lichen. The other is pale and smooth and cold, like the underside of a plate. It lay a long time with that side down."},
     {say:"Lichen on one face, pale on the other. I know which way it goes."}]},
  a_bucket:{name:'the rusty bucket',mat:'metal',icon:ic('bucket'),look:s=>BL.S.a_silt?"Empty now, and light, the way it should have been.":"Heavy, for empty. Something packed in the bottom."},
  a_key:{name:'the old key',mat:'metal',icon:ic('key'),look:"An old iron key, still gritty with silt."},
  a_fluff:{name:'the cattail fluff',mat:'fibre',icon:ic('fluff'),look:"Cattail fluff, pale as smoke. It catches on my fingers."},
  a_grass:{name:'the dry grass',mat:'fibre',icon:ic('grass'),look:"Dry grass, rough and light. It crackles when I close my hand."},
  a_tinder:{name:'the tinder nest',mat:'fibre',icon:ic('tinder'),look:["A nest of dry grass, and in its heart the fluff."]},
  a_twigs:{name:'the twigs',mat:'wood',icon:ic('twigs'),look:"Twigs no thicker than a match. Dry. They snap clean."},
  a_wood:{name:'the split wood',mat:'wood',icon:ic('wood'),look:"Split wood, dry and grey on the outside, pale inside."},
  a_green:{name:'the green branch',mat:'alive',icon:ic('green'),look:"A green branch. It bends instead of breaking. Wet under the bark."},
  a_matches:{name:'the box of matches',mat:'wood',icon:ic('matches'),look:s=>{const n=BL.S.a_matchN==null?3:BL.S.a_matchN;return n>=3?"A small box of matches, its corners gone soft from pockets. It rattles thin. Three pencil strokes on the side, like a tally.":n==2?"The box is lighter.":"It barely rattles."}},
  a_spindle:{name:'the spindle',mat:'wood',states:['raw','glazed'],icon:ic('spindle'),look:(_s,st)=>st=='glazed'?"The tip is shiny, like it was varnished. My thumbnail slides off it.":"A straight dry stalk, grey and light as bone. My thumbnail dents it."},
  a_pine:{name:'the pine stick',mat:'wood',states:['raw','glazed'],icon:ic('pine'),look:"A straight pine stick from the woodpile. Sticky where the bark is broken."},
  a_coal:{name:'the coal',mat:'ash',icon:ic('coal'),look:"A coal on a curl of bark, breathing red. It won't wait long."},
  a_flame:{name:'the burning nest',mat:'fibre',icon:ic('flame'),look:"The bundle, burning in my hands. It wants somewhere to go."},
  a_ember:{name:'the ember pot',mat:'earth',icon:ic('ember'),look:"Live coals in the clay pot, the lid on. The holes glow. Warm through my sleeve."},
  a_pot:{name:'the clay pot',mat:'earth',icon:ic('pot'),look:"The clay pot with its lid full of holes, black inside. Empty, and cold, and smelling of old smoke."},
  a_shav:{name:'the shavings',mat:'wood',icon:ic('shav'),look:"Curled shavings, thin as paper. They'd catch from a breath of anything."},
  a_kindle:{name:'the kindling',mat:'wood',icon:ic('kindle'),look:"Kindling, split thin as fingers. Dry. It rings when the pieces knock."},
  a_flare:{name:'the burning twist',mat:'fibre',icon:ic('flare'),look:"A twist of shavings, burning fast. It wants to be somewhere a draft can find it."},
  a_flour:{name:'a scoop of flour',mat:'seed',icon:ic('flour'),look:"Whole-grain flour, a scoop of it, soft and brown-flecked. It smells like a field after rain."},
  a_water:{name:'a cup of water',mat:'water',icon:ic('water'),look:"Rainwater from the crock. Soft, and a little cold."},
  a_salt:{name:'a pinch of salt',mat:'stone',icon:ic('salt'),look:"Coarse grey salt, a pinch in a twist of paper."},
  a_jar:{name:'the starter jar',mat:'glass',icon:s=>IC.jar(BL.S.a_st||'hooch'),look:s=>stLook[BL.S.a_st||'hooch']},
  a_dough:{name:'the dough',mat:'seed',states:['young','risen'],icon:ic('dough'),look:(_s,st)=>st=='risen'?"Risen in the night. Soft and full of breath. It sighs when I touch it.":"Shaped, and pale, and not much bigger than it was."},
  a_loaf:{name:'the loaf',mat:'seed',states:['good','dense','burnt'],icon:ic('loaf'),look:(_s,st)=>st=='good'?"Dark gold, split along the top where it rose. I knock on the bottom. Hollow, like a drum.":st=='burnt'?"Black on the outside. Raw in the middle. Still bread, more or less.":"Pale and heavy. Close-crumbed. Honest."},
  a_apple:{name:'a split of apple',mat:'wood',icon:ic('apple'),look:"Apple, the cut end pale, almost pink. It smells faintly of the orchard."},
  a_pinew:{name:'a split of pine',mat:'wood',icon:ic('pinew'),look:"Pine, yellow, beaded with resin. My fingers come away sticky."},
  a_juniper:{name:'a split of juniper',mat:'wood',icon:ic('juniper'),look:"Juniper, red at the heart. The smell is so strong I can taste it."},
  a_greenr:{name:'a green round',mat:'alive',icon:ic('greenr'),look:"A round of green wood, heavy and cold, its ends wet. It thuds when I knock it."},
  a_round:{name:'a round to split',mat:'wood',icon:ic('round'),look:"A round of dry wood, grey on the cut ends. A check runs out from the heart to the bark, like a spoke."},
  a_split:{name:'a split half',mat:'wood',states:['down','up'],icon:ic('split'),look:(_s,st)=>st=='up'?"Bark up, the way the rain would want it.":"Bark down, pale face up.",
   turn:{say:s=>{const u=st('a_split')=='up';BL.S.items.a_split.st=u?'down':'up';return u?"I turn it bark down.":"I turn it over in my hands, bark up."}}},
  a_ash:{name:'a handful of ash',mat:'ash',icon:ic('ash'),look:"Grey ash, finer than flour. The part of the wood that came up out of the ground."},
  a_peel:{name:'the kitchen scraps',mat:'alive',icon:ic('peel'),look:"Peelings and ends in a twist of cloth. Nothing here is wasted, only moved."},
  a_seeds_cone:{name:'the cone seeds',mat:'seed',icon:ic('seeds'),look:"Small dark seeds, each with a papery wing. They were shut in that cone for years, waiting for a fire."},
  a_bundle:{name:'the fire bundle',mat:'wood',icon:ic('bundle'),look:"A split piece, twigs over it, a nest of grass on top, tied with a twist of grass. Soft, then small, then split. Someone's hands know the order."},
  a_scrap:{name:'the scrap of paper',mat:'fibre',icon:ic('scrap'),look:"A scrap of paper and a stub of pencil. Somebody left them for exactly this."}
 },
 combos:[
  {a:'a_fluff',b:'a_grass',make:'a_tinder',say:"I fold the fluff into the grass, a nest with a soft heart.",hint:true},
  {a:'a_coal',b:'a_tinder',make:'a_flame',say:[q('drillslow',2)]},
  {a:'a_coal',b:'a_fluff',make:'a_flame',say:[q('drillslow',2)]},
  {a:'a_coal',b:'a_grass',make:'a_flame',say:[q('drillslow',2)]},
  /* a flare for a cold flue: shavings lit from what I carry */
  {a:'a_shav',b:'a_ember',make:'a_flare',keepItems:['a_ember'],hint:true,say:"I coax a coal from the pot into a twist of shavings until it flares."},
  {a:'a_shav',b:'a_coal',make:'a_flare',hint:true,say:"I fold the coal into a twist of shavings and breathe. It flares."},
  {a:'a_shav',b:'a_matches',make:'a_flare',keepItems:['a_matches'],hint:true,say:s=>{const o=[];if((s.a_matchN==null?3:s.a_matchN)<=0)return ["The box is empty."];strikeMatch(s,o);return ["I strike a match into a twist of shavings. It flares.",...o]}},
  {a:'a_grass',b:'a_ember',make:'a_flare',keepItems:['a_ember'],hint:true,say:"I coax a coal from the pot into a twist of dry grass until it flares."},
  {a:'a_flour',b:'a_jar',keepItems:['a_jar'],take:[],say:feedJar('f'),hint:true},
  {a:'a_water',b:'a_jar',keepItems:['a_jar'],take:[],say:feedJar('w'),hint:true}
 ],
 things:{
  /* ---- the dark ---- */
  'a_dark.door':{at:[800,520,90,140],label:'The door',ringed:s=>!s.a_doorOpen,sign:'a_draft',
   look:"My hand finds a cold handle.",
   read:{say:"I kneel and hold my palm to the crack under the door. Cold air, moving. It smells of grass, and far off, woodsmoke.",sfx:['blow_1',{v:.06,rate:.8}]},
   verbs:{open:{say:[q('door',0),q('door',1)],set:'a_doorOpen',act:'door',go:'a_road'},listen:{say:"Wind, on the other side. Not a hallway sound."}}},
  'a_dark.hands':{at:[470,760,150,100],label:'My hands',look:"I hold my hands up. In the light from the door I can just make out their edges. Warm. Mine. That is something to start from.",look2:"Still there."},
  'a_dark.quiet':{at:[1070,255,120,105],label:'The window',look:["No streetlights. No windows lit across the way. Only stars, more than I knew were there.",...noE(hotT('black','quiet'))]},
  /* ---- the road ---- */
  'a_road.cairn':{at:[880,790,110,120],label:'The nearest cairn',mark:0,mat:'stone',snd:['step_stone_1',{v:.12,rate:.7}],
   look:s=>s.a_cairnFixed?["Five stones and one more, smallest on top.",{l:"There is no me,"}]:hotT('road','cairn'),look2:s=>s.a_cairnFixed?null:hotT('road','cairn',1),
   nudge:s=>s.a_stoneTaken&&!s.a_cairnFixed?["{note:which face saw the weather?}"]:null,
   use:{a_stone:[
     {if:s=>!rd('a_lichen')&&st('a_stone')!='flat'&&(s.a_rock||0)<2,inc:'a_rock',sfx:['arc_stone_2',{v:.1}],say:s=>s.a_rock?"It rocks again. {note:which way did it lie?}":["I set it in the gap low in the cairn.","It rocks. {note:which way did it lie?}"]},
     {say:s=>[rd('a_lichen')||st('a_stone')=='flat'?"Lichen to the sky, the pale face down, in the gap on the second course.":"I turn it over, lichen up, and set it in the gap on the second course.","It settles with a small grinding sound, and doesn't rock.","On the pale face of the top stone, scratched small, a tiny cairn. The next cairn up the road shows a little higher against the sky."],sign:'a_lichen',sfx:['arc_stone_1',{v:.14,rate:.8}],take:'a_stone',set:'a_cairnFixed',fx:s=>{if(!s.marks.includes(0))s.marks.push(0);askQ('m_q_marks')}}],
    a_loaf:{say:"Not here. The gatepost is where bread is left."},
    '*':{say:"It doesn't belong on a cairn."}}},
  'a_road.stone':{at:[1010,834,50,40],label:'A loose stone',when:s=>!s.a_stoneTaken,draw:D.looseStone,mat:'stone',
   look:"A stone lies loose by the cairn, as if it fell from it.",
   verbs:{take:{say:"I pick it up. Cold, and heavier than it looks.",give:'a_stone',set:'a_stoneTaken'}}},
  'a_road.fixed':{at:[866,826,30,20],label:'The stone I set back',when:s=>!!s.a_cairnFixed,draw:D.fixedStone,look:"The stone I set back. Nobody will know it fell."},
  'a_road.river':{at:[640,250,240,110],label:'The river of stars',look:hT('road','river')},
  'a_road.grass':{at:[300,800,160,90],label:'The grass by the road',mat:'alive',look:hT('road','grass'),snd:'steps'},
  'a_road.hill':{at:[1240,596,70,60],label:'A light on the far hill',when:s=>!!s.a_cairnFixed||night(s)||(s.day||1)>1,draw:D.roadHill,onLook:{fx:s=>{askQ('m_q_light')}},
   look:"Far off, past where the cairns go, a light on a hill. Small and steady, the colour of a lamp turned low. No road goes that way that I can see.",
   look2:"Still there. It doesn't flicker once."},
  'a_road.on':{at:[806,596,70,60],label:'The far light, where the cairns lead',look:hT('road','glow'),go:'a_gate',snd:['soft_1',{v:.06}]},
  /* ---- the gate ---- */
  'a_gate.note':{at:[317,560,40,50],label:'The note on the post',draw:D.note,
   look:["A note nailed to the post, soft from weather:",{l:"If you're reading this, the lights went out for you too. The land will feed you if you feed it first. Start at the end. The beginning never was. The key is where the rain once went."},"The padlock hangs on the far side of the chain. The yard side."],onLook:{fx:s=>{askQ('m_q_gate')}},
   look2:[{l:"The key is where the rain once went."},"Where did the rain go, here? Into things that held it."]},
  'a_gate.leftpost':{at:[317,720,40,70],label:'The near gatepost',look:s=>s.a_loafLeft?"The near gatepost. Rubbed pale at hand height. The cloth with the loaf in it is gone. Somebody took it.":hotT('gate','post'),mat:'wood',snd:['creak_1',{v:.06,rate:.6}],
   draw:s=>s.a_loafLeft&&s.a_loafLeft==s.day?D.loafPost:'',
   use:{a_loaf:[{if:s=>st('a_loaf')=='good',take:'a_loaf',set:'a_loafLeft',fx:s=>{s.a_loafLeft=s.day;s.a_loafPost=s.day;s.a_loafPostSea=sea(s);if(!s.grip.pts.bread)s.grip.pts.bread=s.ticks+1},say:()=>Q('hearth_bk3')},
     {say:"Not this one. If I leave a loaf here, it will be a good one."}],a_bucket:SILT,'*':{say:"I set it against the post, and take it back."}},accepts:['a_loaf']},
  'a_gate.bucket':{at:[1283,646,46,50],label:'The rusty bucket',when:s=>!s.a_bucketTaken,draw:s=>s.a_silt&&!s.a_shut?D.bucketUp:D.bucket,mat:'metal',sign:s=>s.a_silt?null:'a_rust',
   look:s=>s.a_shut?"The rusty bucket hangs upside down on its nail again, with the key in it. The rain will find it.":s.a_silt?"The bucket hangs the right way up now, empty, waiting for rain.":"A rusty bucket hangs upside down on a nail on the post.",
   read:{say:["Rust has eaten a line round it a hand below the rim, the same line inside and out. It stood the right way up for years, full of rain, and the water sat at that line.","Then somebody hung it upside down, with whatever the rain had left in it."],sfx:['tin_1',{v:.05,rate:.7}]},
   vname:{take:s=>s.a_silt?'Take it':rd('a_rust')?'Knock it out':'Lift it'},
   verbs:{take:[{if:s=>!!s.a_silt,set:'a_bucketTaken',give:'a_bucket',say:"I take the bucket down. A bucket is always worth carrying.",sfx:['tin_1',{v:.1}]},
     {if:s=>rd('a_rust')||rd('a_rain')||(s.a_lifted||0)>=2,set:'a_silt',give:'a_key',sign:'a_rust',sfx:['tin_1',{v:.16}],big:true,
      say:["I lift it off the nail and knock it hard on the post.","A cake of old silt drops out and breaks on the ground. In it, something hard: a key.","I hang the bucket back on its nail, the right way up, to catch the rain."]},
     {inc:'a_lifted',sfx:['tin_1',{v:.1}],say:s=>s.a_lifted>1?"Heavy again. Something is packed in the bottom. {note:what did it hold, standing up?}":"I lift it off the nail. Heavy, for an empty bucket. I hang it back. {note:what did it hold?}"}],
     listen:[{if:s=>!s.a_silt&&(rd('a_rust')||rd('a_rain')||(s.a_lifted||0)>=1),set:'a_silt',give:'a_key',sign:'a_rust',sfx:['tin_1',{v:.16}],big:true,
       say:["A dull sound again: something is packed in there. I lift it off the nail and knock it hard on the post.","A cake of old silt drops out and breaks on the ground. In it, something hard: a key.","I hang the bucket back on its nail, the right way up, to catch the rain."]},
      {inc:'a_lifted',say:s=>s.a_silt?"A clean ring now. Empty, waiting for rain.":"I knock on it with a knuckle. A dull sound, not a hollow one.",sfx:['tin_1',{v:.06,rate:.6}]}]}},
  'a_gate.post':{at:[1283,800,40,60],label:'The far gatepost',draw:s=>s.a_silt?D.silt:'',mat:'wood',
   look:s=>s.a_silt?"Old silt on the ground at the foot of the post, broken like a cake.":"The far gatepost. Solid, grey, split along its grain.",
   use:{a_bucket:SILT,'*':{say:"I knock it on the post. The post doesn't care."}}},
  'a_gate.gate':{at:[800,690,420,140],label:'The gate',when:s=>!s.a_gateOpen,mat:'wood',
   look:"Weathered pine, five bars, an old sag. The chain is wound round the latch post and padlocked on the yard side.",
   nudge:s=>!s.a_silt?["{note:the rain once went somewhere}"]:!s.a_lockClear?["{note:where did the rain go?}"]:null,
   verbs:{open:OPEN,listen:{say:"The chain clinks against the post when the wind leans on the gate."}},
   use:{a_bucket:SILT,a_key:KEY},accepts:['a_key']},
  'a_gate.lock':{at:[1238,736,34,34],label:'The padlock',when:s=>!s.a_gateOpen,draw:D.chain,mat:'metal',sign:'a_rain',
   vname:{take:s=>s.a_lockClear?'Take':rd('a_rain')?'Knock it clear':'Tug it'},
   look:s=>s.a_lockClear?"The keyhole is clear. I can see a little light through it.":"A heavy padlock on the chain. Old, and shut.",
   read:{set:'a_lockDown',say:["I lift the padlock and look at it properly.",RAIN],sfx:['chain_1',{v:.06}]},
   verbs:{take:[KNOCK,...WITHKEY,{if:s=>!s.a_lockClear&&!rd('a_rain')&&!s.a_tugged,set:'a_tugged',say:"I tug the padlock. It holds. {note:look at it first}",sfx:['chain_1',{v:.08}]},
     {if:s=>!s.a_lockClear&&!rd('a_rain'),set:'a_lockDown',sign:'a_rain',say:["It holds again. I lift it to see why.",RAIN],sfx:['chain_1',{v:.06}]},
     {if:s=>!s.a_lockClear,say:"I tug the padlock. It holds.",sfx:['chain_1',{v:.08}]},{say:"It hangs clean and heavy on the chain."}],
    open:OPEN},
   use:{a_key:KEY,a_bucket:[{if:s=>rd('a_rain')&&!s.a_lockClear,...KNOCK},...SILT]},accepts:['a_key']},
  'a_gate.chain':{at:[1250,710,60,70],label:dyn(s=>s.a_shut?'The chain, locked':'The loose chain'),when:s=>!!s.a_gateOpen,draw:D.chain,mat:'metal',
   look:s=>s.a_shut?"Three turns of chain and the padlock, on the yard side. Whoever comes next will have to stop here.":chapN(s)>=6?"The chain hangs loose from the post, the padlock open on it. The gate has stood open all year.":"The chain hangs loose from the post. I leave the key in the lock.",
   vname:{release:'Lock it from inside'},
   verbs:{release:[{if:s=>chapN(s)>=6&&!s.a_shut,say:lockIn,hint:true,letgo:'gate',sfx:['chain_1',{v:.12}]},{if:s=>!!s.a_shut,say:"It holds. It is meant to."},{say:"I leave it hanging. Not yet."}],
    listen:{say:"It clinks against the post when the wind leans on the gate."}}},
  'a_gate.beam':{at:[800,418,260,50],label:'The carved beam',look:hT('gate','beam')},
  'a_gate.house':{at:[660,480,120,70],label:'The far house',look:hT('gate','house')},
  'a_gate.barn':{at:[985,470,100,80],label:'The far barn',look:hT('gate','barn'),snd:['goat_3',{v:.05,lp:1200,w:.6}]},
  'a_gate.pg':{at:[1305,770,40,50],label:'Something pale in a crack of the far post',when:s=>!!s.a_gateStill&&!s.pages.includes('sec_pg1'),draw:D.page,snd:['paper_1',{v:.1}],
   look:hT('gate','sec_pg'),verbs:{take:{say:"I work it out of the crack with two fingers.",page:'a_pg1',hint:true},open:{say:"I unfold it where it is.",page:'a_pg1',hint:true}}},
  'a_gate.in':{at:[800,700,200,110],label:dyn(s=>s.a_shut?'The path up to the yard':'Through the gate'),when:s=>!!s.a_gateOpen,look:s=>s.a_shut?"The gate is shut behind me. The path climbs to the yard.":"The gate stands open. The path climbs to the yard.",go:'a_yard'},
  'a_gate.road':{at:[110,820,90,60],label:'The road back',look:"The road back, and the cairns going down into the dark.",go:'a_road'},
  /* ---- the yard: a picture, not a list ---- */
  'a_yard.ring':{at:[860,700,110,60],label:dyn(s=>lit(s)?'My fire':'The fire ring'),look:s=>lit(s)?(fs(s)=='bank'?"A grey mound in the ring, warm when I hold out my hand.":"My fire. From across the yard it is the brightest thing for miles, and it is very small."):"A ring of stones. Cold.",go:'a_fire'},
  'a_yard.door':{at:[400,505,50,60],when:opened,label:'The house door',look:s=>s.stove?"The house door. Warm air leans out at me when I touch the latch, and the smell of iron and smoke.":"The house door, low and round-topped. Inside, the kitchen.",go:'a_kitchen',snd:['latch_1',{v:.08}]},
  'a_yard.window':{at:[217,500,90,80],when:opened,label:'The house window',look:hT('yard','window'),go:'c_house',verbs:{listen:{say:"Nothing inside. A tick, maybe, as the walls give up the day's warmth."}}},
  'a_yard.barn':{at:[1225,470,90,90],when:opened,label:'The barn',look:hT('yard','lantern'),go:'b_barn',verbs:{listen:{say:"A soft bleat, and the creak of a board taking weight."}},snd:['goat_1',{v:.05,lp:1400,w:.6}]},
  'a_yard.pond':{at:[430,790,250,60],when:opened,label:'The pond',look:hT('yard','pond'),go:'c_pond',mat:'water',snd:['plop_2',{v:.07,w:.5}]},
  'a_yard.garden':{at:[1500,760,90,90],when:opened,label:'The garden gate',look:"A low gate in a fence of woven sticks, and beyond it, beds.",go:'d_garden'},
  'a_yard.wood':{at:[50,600,60,80],when:opened,label:'The woodpile, round the side',look:"Round the side of the house, a lean-to roof over a wall of cut ends: the woodpile.",go:'a_wood'},
  'a_yard.back':{at:[570,560,50,60],when:opened,label:'The path behind the house',look:"A path goes round behind the house. A smell of old bread and older ash: the oven.",go:'a_oven'},
  'a_yard.sky':{at:[700,200,260,110],label:'The sky over the ridge',look:hT('yard','sky')},
  'a_yard.pale':{at:[1480,520,80,80],label:'Something pale at the field edge',look:hT('yard','pale'),when:s=>s.stag!='taken'},
  'a_yard.hill':{at:[950,506,40,40],label:'A light on the far hill',when:hillOn,draw:D.hill,
   onLook:{fx:s=>{s.a_hill=(s.a_hill||0)+1;s.a_hillDay=s.day;askQ('m_q_light')}},
   look:"On the far hill, where there is no house, a light. Small and steady, the colour of a lamp turned low.",
   look2:"Still there. I could not see it from the porch with the lamp lit. Now it is the clearest thing in the dark.",
   verbs:{listen:{say:"Nothing comes across the valley. Only the light, and my own breath going toward it."},stay:{say:"I stand in the dark and look at it until my eyes water. It doesn't flicker once.",letgo:'hill'}}},
  'a_yard.leaf':{at:[800,640,40,40],label:'A gold leaf in the grass',when:s=>opened(s)&&sea(s)=='fall'&&!s.pages.includes('sec_pg5'),draw:D.leaf,snd:['paper_1',{v:.1}],
   look:"In the long grass between the house and the barn, a gold leaf that doesn't move when the wind does. There's paper under it.",
   verbs:{take:{say:"I lift the leaf.",page:'a_pg5',hint:true},open:{say:"I lift the leaf.",page:'a_pg5',hint:true}}},
  'a_yard.gate':{at:[800,836,120,40],label:'The path back to the gate',look:"The path back down to the gate.",go:'a_gate'},
  /* ---- the fire circle ---- */
  'a_fire.ring':{at:[800,770,130,60],label:dyn(s=>lit(s)?'The fire':'The ring of stones'),draw:s=>D.stack(s)+(s.a_cone?D.cone(s):'')+(!lit(s)&&s.a_cold&&!ashVis(s)?D.ashheap:'')+(ashVis(s)?D.ashDraw:'')+(s.a_keeperBox&&!lit(s)?D.matches:'')+catchArt(s),mat:'ash',world:s=>lit(s)&&fs(s)!='bank'?'a_coal':null,
   onLook:{fx:s=>{if(ashVis(s))s.m_ash=s.day}},
   look:s=>{if(ashVis(s))return [...clue('m_ash',ASHLOOK),fs(s)=='bank'?"Someone drew this in the night, while the fire kept.":"Someone drew this in the night, while I slept."];const f=fs(s);if(f=='flame')return ["It burns. Small sticks first, then bigger, none so close they choke it."];if(f=='heart')return [Q('hearth_fheart',0)[0]];if(f=='bank')return ["Grey ash in a low mound. Under it, the coals, asleep."];
     return (s.a_stack||[]).length?["What's in the ring, bottom to top: "+s.a_stack.map(k=>({a_fluff:'fluff',a_grass:'grass',a_tinder:'the nest',a_twigs:'twigs',a_wood:'split wood',a_green:'the green branch'}[k])).join(', ')+"."]:[hotT('fire','ash')]},
   vname:{take:s=>!lit(s)&&badPile(s)?'Pull it apart':!lit(s)&&(s.a_stack||[]).length?'Lift the top off':null,stay:s=>!lit(s)&&handsKnow(s)&&!s.m_laid?'Lay it and light it':fs(s)=='flame'&&chapN(s)>=2?'Let it burn down':fs(s)=='heart'&&chapN(s)>=3?'Bank it':null,
    release:s=>chapN(s)>=6&&!lit(s)&&!s.m_laid?'Lay it for whoever comes next':null,open:s=>fs(s)=='bank'&&chapN(s)>=2?'Wake it':null},
   nudge:s=>fs(s)=='heart'?["{note:will I keep it till morning?}"]:lit(s)?null:["{note:small things catch first}","{note:fire wants air as much as wood}"],
   verbs:{
    listen:[{if:s=>!!s.a_choked&&!lit(s),say:[qs('firefeed',0,3)]},{if:s=>fs(s)=='heart',say:()=>[q('hearth_fheart',1)]},{if:s=>fs(s)=='bank',say:"Nothing. Then, very faint, a tick from under the ash."},{if:lit,say:"It talks to itself, a crackle and a sigh, and something like breathing."},{say:"Nothing. The stones tick as they cool."}],
    make:[{if:s=>fs(s)=='heart',say:()=>Q('hearth_fbank',0,1,3),fx:s=>{s.a_fs='bank';s.a_bankedFrom=s.day},hint:true,sfx:['hearth_sweep',{v:.1}]},
     {if:s=>!lit(s)&&handsKnow(s),say:handFire,hint:true,...LIGHT},
     {if:s=>fs(s)=='flame',say:"Too much flame still to bank it. It needs to burn down to its heart first. {note:sit with it}"},
     {if:s=>fs(s)=='bank',say:"It's banked. It's resting."},
     {say:"I start to lay a fire, and stop. The tinder goes in first, then twigs. My hands should do it, one thing at a time."}],
    stay:[{if:s=>fs(s)=='heart'&&chapN(s)>=3,say:()=>Q('hearth_fbank',0,1,3),fx:s=>{s.a_fs='bank';s.a_bankedFrom=s.day},letgo:'fire',hint:true,sfx:['hearth_sweep',{v:.1}]},
     {if:s=>fs(s)=='heart',say:()=>Q('hearth_fout',0,1,2,3),fx:s=>{s.lit=0;s.a_fs=null;s.a_cold=1;s.a_letOut=1},letgo:'fire',hint:true},
     {if:s=>fs(s)=='flame'&&chapN(s)>=2,say:downToHeart,hint:true},
     {if:s=>!lit(s)&&handsKnow(s)&&!s.m_laid,say:handFire,hint:true,...LIGHT},
     {if:lit,say:()=>[Q('hearth_fsit',0)[0]]},{say:"I stay by the cold stones a while."}],
    release:[{if:s=>chapN(s)>=6&&!lit(s)&&!s.m_laid,say:keeperLay,letgo:'lay',hint:true},
     {if:s=>chapN(s)>=6&&fs(s)=='flame'&&!s.m_laid,say:burnOut,hint:true},
     {if:s=>fs(s)=='heart'||fs(s)=='bank',say:()=>Q('hearth_fout',0,1,2,3),fx:s=>{s.lit=0;s.a_fs=null;s.a_cold=1;s.a_letOut=1},letgo:'fire',hint:true},{say:"I let it be what it is."}],
    open:[{if:s=>fs(s)=='bank'&&chapN(s)>=2,say:"I brush the ash back. Under it, the coals, red, breathing. I lay a twist of grass on them and breathe, and it takes.",fx:s=>{feed(s);s.a_relit=(s.a_relit||0)+1;if(s.a_bankedFrom!=null&&s.a_bankedFrom<s.day)s.a_bankKept=1},hint:true},
     {if:s=>fs(s)=='bank',say:"I brush the ash back a little. Under it, the coals, red, breathing. They want something soft.",hint:true},
     {if:s=>(s.a_stack||[]).length&&!lit(s),say:"I pull the pile apart and set it all aside, and start again.",fx:s=>{s.a_stack=[];delete s.a_choked},hint:true},{say:"There's nothing in the ring to pull apart."}],
    take:[{if:s=>s.a_cone=='open',say:"I rake the cone out of the ash with a stick. It's open now, every scale spread like fingers, and when I tap it on a stone, seeds fall out into my palm, each with a papery wing.",give:'a_seeds_cone',fx:s=>{s.a_cone='done'},hint:true},
     {if:s=>badPile(s)&&!lit(s),say:"I pull it all apart and set it aside, and start again from nothing. Soft things first.",fx:s=>{s.a_stack=[];delete s.a_choked},hint:true},
     {if:s=>(s.a_stack||[]).length&&!lit(s),say:"I lift the top of the pile back off.",fx:s=>{const k=s.a_stack.pop();if(!BL.give(k))s.a_stack.push(k);if(!s.a_stack.length)delete s.a_choked}},
     {if:s=>!lit(s)&&s.a_cold,say:"A handful of the cold ash. Soft as flour.",give:'a_ash'},{say:"Nothing to take out."}]},
   use:{
    a_bundle:bundleRing,
    a_fluff:[wake('a_fluff'),{if:s=>!lit(s),say:lay('a_fluff')},{say:"I give it to the fire. It's gone in a breath.",take:'a_fluff'}],
    a_grass:[wake('a_grass'),{if:s=>!lit(s),say:lay('a_grass')},{say:"I give it to the fire. It's gone in a breath.",take:'a_grass'}],
    a_tinder:[wake('a_tinder'),{if:s=>!lit(s),say:lay('a_tinder')},{say:"I give it to the fire.",take:'a_tinder'}],
    a_shav:[wake('a_shav'),{if:s=>!lit(s),say:lay('a_shav')},{say:"The shavings flare and are gone.",take:'a_shav'}],
    a_twigs:[wake('a_twigs'),{if:s=>!lit(s),say:lay('a_twigs')},{say:"I feed it the twigs. The flames climb them like a ladder.",take:'a_twigs',fx:feed}],
    a_kindle:[wake('a_kindle'),{if:s=>!lit(s),say:lay('a_kindle')},{say:"I feed it the kindling. The flames climb it like a ladder.",take:'a_kindle',fx:feed}],
    a_wood:feedRule('a_wood'),a_apple:feedRule('a_apple'),a_pinew:feedRule('a_pinew'),a_juniper:feedRule('a_juniper'),
    a_greenr:[{if:lit,say:()=>Q('hearth_fgreen',0,1,2,3),take:'a_greenr',fx:s=>{if(fs(s)=='flame')s.a_fedT=(s.a_fedT||0)-2}},{say:"A green round in a cold ring. It would only sit there and sweat."}],
    a_green:[{if:lit,say:"The green branch hisses and spits. Steam comes off it with the smoke. I pull it back out.",grasp:false},{say:lay('a_green')}],
    a_matches:[{if:lit,say:"It's lit already. I keep the matches."},
     /* reading the wind: a match struck into the wind is a match lost. The hand stops itself once, then (a second
        try) stops and reads it; a laid ring only, so the fuel ladder still teaches first */
     {if:s=>!rd('a_wind')&&laid(s)&&!s.a_windStop,set:'a_windStop',sfx:['blow_1',{v:.08}],say:"I cup a match to strike it, and a breath of wind gets in under my hand and across the nest. I stop before I waste it. {note:which way is the wind?}"},
     {if:s=>!rd('a_wind')&&laid(s),sign:'a_wind',...LIGHT,say:s=>["I stop, and wet a finger, and hold it up.",WIND[0].replace('I wet a finger and hold it up. ',''),WIND[1],{sign:'a_wind'},"I kneel with my back to the ridge, so the wind comes over my shoulder and into the nest.",...ignite('match')(s)]},
     {say:s=>{const L=ignite('match')(s);return s.lit&&rd('a_wind')?["I kneel with my back to the ridge, so the wind comes over my shoulder and into the nest.",...L]:L},...LIGHT}],
    a_coal:[{if:lit,say:"I drop it in with the others.",take:'a_coal'},{say:ignite('coal'),take:'a_coal',...LIGHT}],
    a_flame:[{if:lit,say:"I give it to the fire.",take:'a_flame'},{say:ignite('flame'),take:'a_flame',...LIGHT}],
    a_flare:[{if:lit,say:"I give it to the fire.",take:'a_flare'},{say:ignite('flame'),take:'a_flare',...LIGHT}],
    a_pot:[{if:s=>lit(s)&&fs(s)!='bank',swap:['a_pot','a_ember'],say:()=>Q('hearth_fpot',0,1),hint:true},{if:s=>fs(s)=='bank',say:"I'd have to wake it first. {note:brush the ash back}"},{say:"There are no coals to carry."}],
    a_ember:{say:"I tip the coals back into the ring.",swap:['a_ember','a_pot']},
    b_cone:[{if:s=>lit(s),say:"I set the cone at the edge of the coals, where the heat is steady. It doesn't open. It sits there, shut like a fist, and the fire works at it.",take:'b_cone',fx:s=>{s.a_cone='in';s.a_coneDay=s.day},hint:true},
     {say:"I set it on the cold stones. It sits there, shut like a fist. Nothing here to open it."}],
    a_scrap:[{if:s=>lit(s)&&fs(s)!='bank',take:'a_scrap',say:"I hold the pencil over the scrap.",page:'a_bw0'},{say:"Not to cold stones. It wants a fire to give it to."}],
    a_spindle:{say:"Not in the ring. {note:the board}"},'*':{say:"It doesn't belong in the ring."}},
   accepts:['a_twigs','a_tinder','a_bundle','b_cone','a_pot','a_scrap']},
  'a_fire.basket':{at:[440,745,90,30],label:'The tinder basket',when:s=>!lit(s),
   look:s=>[...noE(hotT('fire','tinder'))],
   verbs:{take:[{if:s=>!!s.a_firstFire&&!(s.a_stack||[]).length&&!BL.has('a_bundle'),give:'a_bundle',hint:true,say:"Under the loose grass, a bundle already tied: a split piece, twigs over it, a nest on top. As if someone knew I'd be back."},
     {if:s=>!BL.has('a_tinder')&&!BL.has('a_fluff')&&!(s.a_stack||[]).some(k=>TINDER.includes(k)),say:"A twist of dry grass, and a fistful of cattail fluff folded into its heart. A nest.",give:'a_tinder'},{if:s=>!BL.has('a_grass'),say:"A twist of dry grass.",give:'a_grass'},{say:"I have some of it already."}]},
   snd:['cloth_1',{v:.1}]},
  'a_fire.twigs':{at:[560,818,70,40],label:'The twigs',when:s=>!lit(s),draw:D.twigs,mat:'wood',
   look:"A heap of twigs, the smallest no thicker than a match.",verbs:{take:{if:s=>!BL.has('a_twigs'),say:"A handful of twigs. They snap clean.",give:'a_twigs'}}},
  'a_fire.wood':{at:[440,680,110,35],label:'The split wood',mat:'wood',when:s=>!ringArt(s),
   look:s=>lit(s)?"Split wood, stacked under the plank. Dry, never green.":"Split wood under a plank, grey on the outside. Dry.",
   verbs:{take:{if:s=>!BL.has('a_wood'),say:"I take a piece of split wood. It's lighter than I expect, dry all the way through.",give:'a_wood'}}},
  'a_fire.lean':{at:[1400,600,120,80],label:'The woodpile',mat:'wood',when:ringArt,look:hT('hearth_ring','woodpile'),
   verbs:{take:{if:s=>!BL.has('a_wood'),say:"I take a piece of split wood from under the lean-to. Bark up, the way it was stacked.",give:'a_wood'}},go:'a_wood'},
  'a_fire.green':{at:[1130,740,50,80],label:'The green branch',when:s=>!lit(s)&&!s.a_greenTaken,draw:D.green,mat:'alive',
   look:"A green branch leans on a stone, leaves still on it. Somebody's pruning.",verbs:{take:{say:"I take the branch. It bends instead of breaking.",give:'a_green',set:'a_greenTaken'}}},
  'a_fire.pine':{at:[300,812,70,30],label:'A pine stick',when:s=>!lit(s)&&!s.a_pineTaken,draw:D.pine,mat:'wood',
   look:"A straight pine stick fallen off the woodpile. Sticky where the bark is broken.",verbs:{take:{say:"I take the pine stick. It's straight. It might spin.",give:'a_pine',set:'a_pineTaken'}}},
  'a_fire.matches':{at:[930,830,40,30],label:'The matches',when:s=>!lit(s)&&!s.a_matchesTaken,draw:D.matches,
   look:()=>[...[].concat(qs('firehow',1)),"On the side of the box, three pencil strokes, like a tally."],verbs:{take:{say:"I pick up the box. It rattles thin.",give:'a_matches',set:'a_matchesTaken'}}},
  'a_fire.board':{at:[650,770,60,45],label:'The hand drill',when:s=>!lit(s),mat:'wood',
   look:s=>BL.has('a_spindle')||s.a_spindleTaken?["The flat board, with a notch cut at its edge. The wood around it is scorched dark from other evenings."]:[...noE(hotT('fire','drill')),...(s.a_drillSlip?[]:[{e:E.drill}])],
   onLook:{fx:s=>{s.a_drillSlip=1}},
   nudge:s=>s.a_tried&&!s.a_rested?["{note:put it down a while}"]:null,
   verbs:{take:{if:s=>!s.a_spindleTaken,say:"I lift the stalk off the board. Grey, light as bone.",give:'a_spindle',set:'a_spindleTaken'},
     make:[{if:s=>BL.has('a_spindle'),say:[qs('drill',0,1),"{note:slow, with the glow}"],fx:drillOn('a_spindle')},{if:s=>BL.has('a_pine'),say:"I set the pine stick in the notch and press it between my palms.",fx:drillOn('a_pine')},{say:"Nothing to spin. The stalk would go in the notch."}]},
   use:{a_spindle:[{if:s=>st('a_spindle')=='glazed',say:"It slides in the notch, slick. The tip is shiny, like it was varnished."},{say:[qs('drill',0,1),"{note:slow, with the glow}"],fx:drillOn('a_spindle')}],
     a_pine:[{if:s=>st('a_pine')=='glazed',say:"It skates. Pitch, all through it."},{say:"I set the pine stick in the notch and press it between my palms.",fx:drillOn('a_pine')}],
     '*':{say:"The notch is for the stalk."}}},
  'a_fire.stone':{at:[1006,800,60,40],label:'A scratched stone',glyph:'eye',mat:'stone',look:hT('fire','stone'),snd:['step_stone_2',{v:.1,rate:.8}],
   nudge:s=>st('a_spindle')=='glazed'?["{note:the stone is rough as a file}"]:null,
   use:{a_spindle:[{if:s=>st('a_spindle')=='glazed',say:"I scuff the glazed tip on the rough stone until it's soft, raw wood again. My thumbnail dents it now.",state:{item:'a_spindle',to:'raw'},hint:true},{say:"The stone is rough as a file. The tip doesn't need it yet."}],
     a_pine:{say:"I scuff the tip clean. It goes sticky again the moment it warms.",state:{item:'a_pine',to:'raw'}},'*':{say:"I set it against the stone, and take it back."}}},
  'a_fire.flame':{at:[800,640,150,140],label:'The flames',when:s=>fs(s)=='flame',world:'a_coal',look:hT('fire','flame'),snd:['fire_catch_2',{v:.08}],
   verbs:{stay:{say:q('firestars',0),letgo:'firestay'},listen:{say:"It talks to itself, a crackle and a sigh."},ask:{say:()=>Q('hearth_fask',0,1,2,3,4)}},
   use:{a_wood:feedRule('a_wood'),a_apple:feedRule('a_apple'),a_pinew:feedRule('a_pinew'),a_juniper:feedRule('a_juniper'),a_scrap:{take:'a_scrap',say:"I hold the pencil over the scrap.",page:'a_bw0'},
     b_cone:{say:"I set the cone at the edge of the coals, where the heat is steady. It sits there, shut like a fist, and the fire works at it.",take:'b_cone',fx:s=>{s.a_cone='in';s.a_coneDay=s.day},hint:true},'*':{say:"I hold it near the flames, and think better of it."}},
   accepts:['a_scrap','b_cone']},
  'a_fire.pot':{at:[1240,826,50,40],label:'The clay pot',when:s=>!potAway(s)&&!ringArt(s),draw:D.pot,mat:'earth',
   look:s=>lit(s)?"A clay pot with a lid full of holes, black inside. For carrying embers, from one fire to the next.":"A clay pot with a lid. Empty. For carrying coals, once there are coals.",
   verbs:{take:[{if:s=>lit(s)&&fs(s)!='bank',say:()=>Q('hearth_fpot',0,1),give:'a_ember',set:'a_emberOut',hint:true},{say:"I take the pot anyway. It's light, and cold, and smells of old smoke.",give:'a_pot'}]}},
  'a_fire.pot2':{at:[520,820,50,40],label:'The clay pot',when:s=>!potAway(s)&&ringArt(s),mat:'earth',
   look:hT('hearth_ring','pot'),
   verbs:{take:[{if:s=>lit(s)&&fs(s)!='bank',say:()=>Q('hearth_fpot',0,1),give:'a_ember',set:'a_emberOut',hint:true},{say:"I take the pot. Cold, for now.",give:'a_pot'}]}},
  'a_fire.bench':{at:[330,790,150,40],label:'The log bench',when:ringArt,draw:s=>s.a_scrapTaken||!s.a_fireHeart?'':D.scrap,
   look:s=>[hotT('hearth_ring','bench'),...(!s.a_scrapTaken&&s.a_fireHeart?["On the bench, under a stone, a scrap of paper and a stub of pencil."]:[])],
   verbs:{take:[{if:s=>!s.a_scrapTaken&&!!s.a_fireHeart,set:'a_scrapTaken',give:'a_scrap',say:"I take the scrap and the pencil. I understand without being told."},{say:"It's a log. It stays."}],sleep:SLEEP,stay:{say:"I sit on the log bench. On the firelit side the wood is warm. On the other side the dew is already coming."}}},
  'a_fire.rock':{at:[1006,860,60,30],label:'Under the flat rock',when:s=>!!s.a_fs&&fs(s)!='flame'||!!s.a_letOut,look:()=>Q('hearth_fafter',1,2,3)},
  'a_fire.logbed':{at:[1270,790,140,40],label:'The far log bench',when:s=>night(s)&&!ringArt(s),draw:D.bed,look:"The far log bench, dark with dew. A body could lie along it under a coat.",verbs:{sleep:SLEEP}},
  /* reading the land at the fire: the wind in the long grass (before), the sky going (after), the prints in the ash */
  'a_fire.grass':{at:[1072,668,52,64],label:'The long grass',when:s=>!lit(s)&&!ringArt(s),draw:D.tall,mat:'alive',sign:'a_wind',
   look:"Long grass at the edge of the ring, gone gold and dry.",
   read:{say:WIND,sfx:['blow_1',{v:.09}]},
   verbs:{listen:{say:"A dry hiss, very soft, all of it at once.",sfx:['blow_1',{v:.05}]}}},
  'a_fire.sky':{at:[800,250,260,120],label:'The sky over the ridge',when:s=>lit(s)&&!night(s),sign:'a_dusk',
   look:"The sky over the ridge, going.",
   read:{say:["I sit back on my heels and watch it. The ridge goes from violet to grey. One star, then three.","On the far side of the log bench, away from the fire, the dew is already coming."],
     fx:s=>{if((s.ticks||0)<12){s.ticks=12;s.visits=4}setTimeout(()=>{BL.write(["Night comes up out of the ground, the way it always has."],{kind:'notice',pen:'slow'});BL.paint({slow:1});BL.sound();try{HS.sfx('owl',{v:.06})}catch(e){}},BL.instant?0:3600)}}},
  'a_fire.tracks':{at:[958,812,46,30],label:'Prints by the ring',when:s=>lit(s)&&night(s)&&(!(s.met||{}).vis_crow||s.day<2),draw:D.tracks,mat:'earth',sign:'a_tracks',
   look:"Marks in the dust by the stones.",look2:"Her prints, and mine, in the dust by the ring.",
   read:{say:["In the dust at the edge of the ring, lit sideways by the fire, prints I didn't see in the dusk.","Three toes forward, one back. A line of them, walking, not hopping, right up to the warm stones and away."],sfx:['step_soft_1',{v:.05,rate:1.4}]}},
  'a_fire.trees':{at:[250,480,200,140],label:'The dark trees',look:hT('fire','trees'),snd:'owl'},
  'a_fire.towood':{at:[90,640,60,80],when:s=>opened(s)&&!ringArt(s),label:'The path to the lean-to',look:"Beyond the ring, the lean-to where the wood is kept.",go:'a_wood'},
  /* the way back sits high on the left edge, so its chip on a phone never lies over the tinder basket */
  'a_fire.yard':{at:[90,600,80,50],label:'The path back to the yard',look:"The path back across the yard.",go:'a_yard'},
  /* ---- the woodpile ---- */
  'a_wood.apple':{at:[400,600,130,170],label:'The pale wood',mat:'wood',look:hT('hearth_wood','apple'),verbs:{take:{if:s=>!BL.has('a_apple'),say:"A split of apple. Light in my hand for its size, and grey on the ends: dry.",give:'a_apple'},listen:{say:"I knock two pieces together. They ring."}}},
  'a_wood.pine':{at:[690,600,130,170],label:'The yellow wood',mat:'wood',look:hT('hearth_wood','pine'),verbs:{take:{if:s=>!BL.has('a_pinew'),say:"A split of pine. Sticky. It smells like a forest after rain.",give:'a_pinew'},listen:{say:"A bright knock. Dry."}}},
  'a_wood.juniper':{at:[985,600,130,170],label:'The red wood',mat:'wood',look:hT('hearth_wood','juniper'),verbs:{take:{if:s=>!BL.has('a_juniper'),say:"A split of juniper. Red at the heart.",give:'a_juniper'}}},
  'a_wood.green':{at:[1410,760,120,60],label:'The heap set apart',mat:'alive',world:'a_grain',look:hT('hearth_wood','green'),
   look2:s=>[{e:E.wood}],
   verbs:{listen:{say:"I knock two together. They thud instead of ring. Wet all the way in."},take:{if:s=>!BL.has('a_greenr'),say:"A green round. Heavy, and cold, and wet at the ends.",give:'a_greenr'}}},
  'a_wood.roof':{at:[690,290,400,60],label:'The lean-to roof',look:hT('hearth_wood','roof')},
  'a_wood.rounds':{at:[1110,790,90,40],label:'Rounds waiting to be split',when:s=>(s.a_roundsLeft==null?3:s.a_roundsLeft)>0,draw:D.rounds,mat:'wood',
   look:"Rounds of dry wood, sawn and left by the block, waiting. Grey on the ends. Cracks run out from the heart of each one like the spokes of a wheel.",
   verbs:{take:{if:s=>!BL.has('a_round'),say:"I lift a round. Light for its size.",give:'a_round',fx:s=>{s.a_roundsLeft=(s.a_roundsLeft==null?3:s.a_roundsLeft)-1}},
    make:[{if:s=>!s.a_onBlock,say:"I stand a round on the block.",fx:s=>{s.a_onBlock='dry';s.a_rot=1;s.a_roundsLeft=(s.a_roundsLeft==null?3:s.a_roundsLeft)-1},hint:true},{say:"There is a round on the block already."}]}},
  'a_wood.block':{at:[1250,800,70,50],label:'The chopping block',draw:s=>D.block(s)+D.halves(s),mat:'wood',
   look:s=>!s.a_onBlock?noE(hotT('hearth_wood','block')):s.a_rot%2==0?"The round on the block. The check runs out from the heart straight along the line the axe would fall.":"The round on the block. The check runs from the heart across my line, left to right.",
   nudge:s=>s.a_onBlock&&!s.a_splitOnce?["{note:wood opens along its own lines}"]:null,
   verbs:{
    make:[{if:s=>!s.a_onBlock&&BL.has('a_round'),take:'a_round',say:"I stand the round on the block.",fx:s=>{s.a_onBlock='dry';s.a_rot=1}},
     {if:s=>!s.a_onBlock,say:"I lift the axe, and there's nothing on the block. I set it down again."},
     {if:s=>s.a_onBlock=='green'&&chapN(s)>=4,say:"The axe goes into the green round with a wet thud. I work it loose and roll the round off the block. Green wants a year or two.",fx:s=>{s.a_onBlock=0;s.a_miss=0}},
     {if:s=>s.a_onBlock&&s.a_rot%2!=0&&chapN(s)>=4,say:s=>{s.a_rot=0;s.a_onBlock=0;s.a_halves=(s.a_halves||0)+2;s.a_splitOnce=1;s.a_miss=0;return ["I turn the round until the check runs along my line, without thinking about it.","The axe falls along it, and the round opens in two."]},hint:true,sfx:['hearth_chop',{v:.14}]},
     {if:s=>s.a_onBlock=='green',say:"The axe goes into the green round with a wet thud and stays there. I work it loose. {note:green wants a year or two}",grasp:true},
     {if:s=>s.a_rot%2==0,say:s=>{s.a_onBlock=0;s.a_halves=(s.a_halves||0)+2;s.a_splitOnce=1;s.a_miss=0;return ["I lift the axe and let its weight bring it down along the check.","The round opens along its own line with a sound like a held breath let go, and falls in two."]},hint:true,sfx:['hearth_chop',{v:.14}]},
     {if:s=>(s.a_miss||0)>=1,inc:'a_miss',grasp:true,pen:'fast',say:"Harder. The axe bounces off the grain and rings all the way up my arms."},
     {inc:'a_miss',say:"The axe bites across the grain and sticks. I work it loose.",sfx:['wood_knock_1',{v:.12}]}],
    take:[{if:s=>s.a_onBlock=='green',say:"I roll the green round off the block, back onto the heap set apart. A year or two, and it will split.",fx:s=>{s.a_onBlock=0;s.a_miss=0},hint:true},
     {if:s=>!!s.a_onBlock,say:"I turn the round a quarter on the block.",fx:s=>{s.a_rot=((s.a_rot||0)+1)%4;s.a_miss=0}},{if:s=>(s.a_halves||0)>0,say:"I pick up a split half. Pale face up.",fx:s=>{if(BL.give('a_split'))s.a_halves--;BL.S.items.a_split&&(BL.S.items.a_split.st='down')}},{say:"The block is too heavy to lift. It was meant to stay."}],
    listen:{say:s=>s.a_onBlock?"I knock the round with my knuckles. A dry ring.":"The block is quiet, a thousand small valleys in its top."}},
   use:{a_round:{if:s=>!s.a_onBlock,take:'a_round',say:"I stand the round on the block.",fx:s=>{s.a_onBlock='dry';s.a_rot=1}},a_greenr:{if:s=>!s.a_onBlock,take:'a_greenr',say:"I stand the green round on the block. It sits there, heavy, sweating at the ends.",fx:s=>{s.a_onBlock='green';s.a_rot=0}},'*':{say:"Not on the block."}},
   accepts:['a_round']},
  'a_wood.halves':{at:[1180,812,50,30],label:'The split halves',when:s=>(s.a_halves||0)>0,
   look:"Split halves on the ground by the block, pale faces up.",
   verbs:{take:{say:s=>(s.a_stacked||0)>0?"I pick up a half, and my hands turn it bark up without asking me.":"I pick up a half. Pale face up, bark down.",fx:s=>{if(BL.give('a_split')){s.a_halves--;BL.S.items.a_split.st=(s.a_stacked||0)>0?'up':'down'}},hint:true},
    make:{say:s=>{const n=Math.min(s.a_halves||0,4-(s.a_stacked||0));s.a_halves-=n;s.a_stacked=(s.a_stacked||0)+n;if(s.a_stacked>=4&&!s.a_stackDone){s.a_stackDone=1;s.a_stackDay=s.day;earn(s,'a_wood')}return ["I lay them on my row, bark up, a finger's gap apart, so the wind can get between."]},hint:true}}},
  'a_wood.row':{at:[130,770,120,60],label:'My own row, by the post',draw:D.row,mat:'wood',
   look:s=>s.a_stackDone?"My own short row by the post. Bark up, gaps between, the wind let in. It looks like it was always here.":(s.a_stacked||0)?"My own short row, begun. Bark up.":"A bare place by the post, swept, as if a row of wood were expected.",
   nudge:["{note:somebody stacked it bark up}"],
   verbs:{take:[{if:s=>(s.a_stacked||0)>0&&!BL.has('a_wood'),say:"I take a split from my own row.",give:'a_wood'},{say:"I'd only be undoing it."}]},
   use:{a_split:[{if:s=>st('a_split')=='up',take:'a_split',say:s=>{s.a_stacked=(s.a_stacked||0)+1;const n=s.a_stacked;return n==1?"I lay it bark up, a finger's gap from the post, so the wind can get between.":n<4?"Another, bark up, a little apart.":"The last one, bark up. A short row, with air in it. The rain will run off it all winter."},
     fx:s=>{if(s.a_stacked>=4&&!s.a_stackDone){s.a_stackDone=1;s.a_stackDay=s.day;earn(s,'a_wood');setTimeout(()=>BL.write([{e:E.wood}]),BL.instant?0:2200)}},hint:true},
     {say:"I lay it bark down, pale face to the sky. The first rain would sit in it like a cup. I pick it back up. {note:bark up, so the rain runs off}"}],
    '*':{say:"The row is for split wood."}},accepts:['a_split']},
  'a_wood.fire':{at:[1560,700,60,80],label:'The firelight past the lean-to',look:"Past the end of the lean-to, the ring of stones.",go:'a_fire'},
  'a_wood.yard':{at:[90,560,60,80],label:'The path back to the yard',look:"Round the side of the house, the yard.",go:'a_yard'},
  /* ---- the kitchen ---- */
  'a_kitchen.firebox':{at:[355,505,90,60],label:'The firebox',mat:'metal',
   look:s=>s.stove?"Behind the little door, the fire, white-hot and quiet. Almost no smoke from the pipe.":(s.a_box||[]).length?["In the firebox, bottom to top: "+s.a_box.map(k=>k=='coals'?'old coals':({a_shav:'shavings',a_fluff:'fluff',a_grass:'grass',a_tinder:'a nest',a_twigs:'twigs',a_kindle:'kindling',a_wood:'split wood',a_apple:'apple',a_pinew:'pine',a_juniper:'juniper'}[k]||'something')).join(', ')+"."]:[q('stove',0)],
   look2:s=>!s.stove&&!(s.a_box||[]).length&&!s.a_flueFelt?(s.a_flueFelt=1,"Cold air slides down the pipe and out of the firebox door against my hand."):null,
   nudge:s=>s.stove?null:["{note:whatever catches first goes down first}","{note:a cold pipe pushes smoke back down}"],
   verbs:{open:[{if:s=>(s.a_box||[]).length&&!s.stove,say:"I rake it all back out onto the hearthstone and start again.",fx:s=>{s.a_box=[]}},{say:"The little iron door swings open on its hinge, and shut."}],
    listen:[{if:s=>!!s.stove,say:"The iron ticks as it warms, and doesn't stop."},{say:"From high up the pipe, nothing. Cold, all the way up."}]},
   use:{
    ...Object.fromEntries([...TINDER,...KINDLE,...BIG].map(k=>[k,[{if:s=>!!s.stove&&BIG.includes(k),take:k,say:s=>{const t=Date.now();const fast=t-(s.a_stoveFedT||0)<4000;s.a_stoveFedT=t;return fast?Q('hearth_kfeed',1):"A small split piece, a little apart from the rest. The fire goes white-hot and quiet."}},
      {if:s=>!!s.stove,take:k,say:"It catches at once."},
      {if:s=>s.a_stoveSmoked&&(s.a_box||[]).includes('coals')&&KINDLE.includes(k),take:k,say:s=>light(s,[])},
      {take:k,say:s=>{s.a_box=s.a_box||[];s.a_box.push(k);const n=s.a_box.length;return TINDER.includes(k)?(n==1?"Shavings on the grate, loose, a nest with air in it.":"More tinder, on top of the rest."):KINDLE.includes(k)?"Kindling crossed over it.":s.a_box.filter(x=>BIG.includes(x)).length>=2?"Another split piece, packed in to get ahead of the night.":"Dry split wood across the kindling, not packed: air has to get between."}}]])),
    a_bundle:bundleBox,
    a_ember:stoveRule('a_ember'),a_coal:stoveRule('a_coal'),a_matches:stoveRule('a_matches'),a_flame:stoveRule('a_flame'),a_flare:stoveRule('a_flare'),
    '*':{say:"Not in the stove."}},
   accepts:['a_ember','a_flare']},
  'a_kitchen.damper':{at:[307,195,50,60],label:'The damper',mat:'metal',
   look:s=>[hotT('hearth_kitchen','damper'),s.a_damper=='open'?"It lies along the pipe now: open.":"It lies across the pipe: shut."],
   verbs:{open:[{if:s=>s.a_damper!='open',set:'a_damperOpen',say:"I reach up and turn the handle along the pipe. Open. The draft pulls at my fingers, faintly.",fx:s=>{s.a_damper='open'},hint:true},{say:s=>{s.a_damper='shut';return s.stove?q('hearth_ks1',1).split('. ')[1]:"I turn it back across the pipe. Shut."}}],
    take:[{if:s=>s.a_damper!='open',say:"I turn the handle along the pipe. Open.",fx:s=>{s.a_damper='open'},hint:true},{say:"I turn it across. Shut.",fx:s=>{s.a_damper='shut'}}],
    listen:{say:s=>s.stove?"The pipe hums, very low, a long breath going out.":"Nothing in the pipe. A cold quiet."}},
   use:{a_flare:{say:boxLight('a_flare'),hint:true},'*':{say:"I hold it up to the pipe. Nothing."}},accepts:['a_flare']},
  'a_kitchen.tin':{at:[1240,740,50,40],label:'The tin of shavings',draw:D.tin,mat:'wood',look:"A tin of curled shavings by the woodbox.",
   verbs:{take:{if:s=>!BL.has('a_shav'),say:"A handful of shavings, light as nothing.",give:'a_shav'}}},
  'a_kitchen.woodbox':{at:[1400,690,110,70],label:'The woodbox',mat:'wood',look:hT('hearth_kitchen','woodbox'),
   verbs:{take:[{if:s=>!BL.has('a_kindle')&&!(s.a_box||[]).some(k=>KINDLE.includes(k)),say:"Kindling, split thin as fingers.",give:'a_kindle'},{if:s=>!BL.has('a_wood'),say:"A small split piece.",give:'a_wood'},{say:"I have what I need from it."}]}},
  'a_kitchen.jar':{at:[1010,240,45,50],label:'The jar on the shelf',when:s=>!s.items.a_jar,draw:D.jar,mat:'glass',world:'a_starter',
   look:s=>s.a_seenJar?stLook[s.a_st||'hooch']:[hotT('hearth_kitchen','jar'),stLook[s.a_st||'hooch']],onLook:{fx:s=>{s.a_seenJar=1}},
   nudge:s=>s.a_st=='hooch'?["{note:hunger is not the same as gone}"]:s.a_st=='flat'?["{note:flour, then water}"]:null,
   verbs:{take:{say:"I take the jar down. It smells sour and alive.",give:'a_jar',hint:true},
    open:[{if:s=>(s.a_st||'hooch')=='hooch',say:"I untie the cloth and tip the grey liquid off into the basin, slowly, until only the pale paste is left. It smells sharp, then sweet.",fx:s=>{s.a_st='flat'},hint:true},{say:"I lift the cloth and look in, and set it back."}],
    listen:{say:s=>s.a_st=='doubled'||s.a_st=='fed'?"A tiny crackle, bubbles breaking at the top. Busy.":"Nothing. Quiet as a sleeping thing."}},
   use:JARFEED,accepts:['a_flour']},
  'a_kitchen.shelf':{at:[1100,262,200,30],label:'The warm shelf',when:s=>!!s.items.a_jar,draw:D.jar,look:"The warm shelf above the stove, and a pale ring where the jar sat.",
   use:{a_jar:{say:"I set the jar back on the warm shelf.",fx:s=>{BL.drop('a_jar')}},'*':{say:"It doesn't belong on the shelf."}},accepts:['a_jar']},
  'a_kitchen.sack':{at:[925,235,40,50],label:'The flour sack',mat:'seed',look:"A sack of whole-grain flour, rolled down at the top. A scoop stands in it.",
   verbs:{take:{if:s=>!BL.has('a_flour'),say:"A scoop of flour.",give:'a_flour'}}},
  'a_kitchen.salt':{at:[1165,245,30,40],label:'The salt crock',mat:'stone',look:"A small grey crock of coarse salt.",verbs:{take:{if:s=>!BL.has('a_salt')&&!BL.has('c_salt'),say:"A pinch of salt in a twist of paper.",give:'a_salt'}}},
  'a_kitchen.crock':{at:[880,720,50,60],label:'The water crock',draw:D.crock,mat:'water',look:"A crock of rainwater, the lid off. Soft water, nothing added.",
   verbs:{take:{if:s=>!BL.has('a_water'),say:"I dip a cup of water.",give:'a_water'}},use:{a_bucket:{say:"I pour from the bucket into the crock until it's full to the shoulder."},'*':{say:"Not in the drinking water."}}},
  'a_kitchen.basin':{at:[800,630,70,40],label:'The stone basin',draw:D.basin,mat:'stone',look:"A shallow stone basin on a stand, for washing, and for pouring off.",
   use:{a_jar:[{if:s=>(s.a_st||'hooch')=='hooch',say:"I untie the cloth and tip the grey liquid off into the basin, slowly, until only the pale paste is left. It smells sharp, then sweet.",fx:s=>{s.a_st='flat'},hint:true},{say:"Nothing to pour off. I keep it."}],
    a_loaf:{say:"Not bread in the basin."},'*':{say:"I rinse it, and dry it on my sleeve."}},accepts:['a_jar']},
  'a_kitchen.float':{at:[990,630,40,30],label:'The small bowl of water',draw:D.fbowl,mat:'water',look:s=>s.a_floatShow=='float'?"A spoonful of starter floats in it like a small raft.":"A small bowl of water on the table.",
   use:{a_jar:[{if:s=>(s.a_st||'hooch')=='hooch',say:"Only grey liquid on top. Not like this."},
     {if:s=>s.a_st=='doubled',say:"I drop a spoonful into the bowl of water. It floats. A small raft of breath.",fx:s=>{s.a_floatShow='float';s.a_floated=1},hint:true,essentials:E.ready},
     {say:"I drop a spoonful into the water. It sinks, slowly, and lies on the bottom like a pebble.",fx:s=>{s.a_floatShow='sink'}}],'*':{say:"I wet my fingers in it."}},accepts:['a_jar']},
  'a_kitchen.bowl':{at:[1120,620,110,50],label:'The wooden bowl',draw:D.bowl,mat:'wood',
   look:s=>{const d=s.a_dough,b=s.a_bowl||{};if(!d&&!b.f&&!b.w&&!b.st)return [hotT('hearth_kitchen','bowl')];
     if(!d)return ["In the bowl: "+[b.f&&'flour',b.w&&'water',b.st&&'starter'].filter(Boolean).join(', ')+"."];
     return [{shaggy:"A shaggy, sticky mass. It sticks to everything.",stiff:"A stiff pale lump that cracks when I fold it.",rested:"Smoother. Softer. It has started to come together by itself.",kneaded:s.a_bowl.salt?"Strong now. It holds itself up.":"Strong now. It holds itself up. Not salted yet.",shaped:"A pale round under a cloth. It needs the night.",risen:"Under the cloth it has more than doubled: domed, soft, full of breath.",over:"It rose in the night and fell again. Slack, and sour.",taken:"The bowl, empty, floury at the rim."}[d]]},
   nudge:s=>s.a_dough=='shaggy'?["{note:sticky was what it was meant to be}"]:s.a_dough=='kneaded'&&!(s.a_bowl||{}).salt?["{note:salt}"]:null,
   verbs:{make:[{if:s=>s.a_dough=='shaggy'||s.a_dough=='rested',say:"Wet hands. I lift one side of the dough. {note:slow, with the glow}",fx:knead,hint:true},
     {if:s=>s.a_dough=='stiff',say:"It cracks when I fold it. It wants water back in."},
     {if:s=>s.a_dough=='kneaded'&&!(s.a_bowl||{}).salt,say:"It wants its salt before it's shaped. {note:salt}"},
     {if:s=>s.a_dough=='kneaded',say:()=>Q('hearth_kbcover',0,1,2),fx:s=>{s.a_dough='shaped';s.a_bowlStarter=(s.a_bowl||{}).st;s.a_shapedDay=s.day},hint:true,essentials:E.loaves},
     {if:s=>!s.a_dough,say:"My hands want to begin. Flour, water, the starter: nothing's in the bowl yet that would hold together."},
     {say:"It's doing its own work now."}],
    take:[{if:s=>s.a_dough=='risen'||s.a_dough=='over'||s.a_dough=='shaped',say:s=>s.a_dough=='shaped'?"I lift the dough out of the bowl. It's barely bigger than it was.":"I tip it out onto my palms. It sighs.",fx:s=>{const r=s.a_dough;s.a_dough='taken';s.a_bowl={};BL.give('a_dough');BL.S.items.a_dough.st=r=='shaped'?'young':'risen'},hint:true},
     {if:s=>!s.a_dough,say:"I hold the bowl a moment. So many loaves have left it smooth as an egg."},{say:"Not yet."}],
    ask:{say:()=>[q('hearth_kbask',0),q('hearth_kbask',1),q('hearth_kbask',2),q('hearth_kbask',3)]},
    stay:[{if:s=>s.a_dough=='shaggy',say:()=>Q('hearth_kbrest',0,1,2),fx:s=>{s.a_dough='rested'},letgo:'dough',hint:true},{say:"I leave it be."}]},
   use:{a_flour:{say:bowlAdd('f'),hint:true},a_water:{say:bowlAdd('w'),hint:true},a_jar:{say:bowlAdd('st'),hint:true},a_salt:{say:bowlAdd('salt'),hint:true},c_salt:{say:bowlAdd('salt'),hint:true},
    '*':[{if:water,say:bowlAdd('w'),hint:true},{say:"Not in the bread."}]},
   accepts:['a_flour','a_water','a_salt','c_salt']},
  'a_kitchen.scraps':{at:[1010,770,50,30],label:'The scrap bowl',draw:D.scraps,mat:'alive',look:"A bowl of peelings and ends under the table. Nothing here is thrown away, only carried somewhere else.",
   verbs:{take:{if:s=>!BL.has('a_peel'),say:"I twist the scraps up in a cloth to carry.",give:'a_peel'}}},
  'a_kitchen.window':{at:[1330,310,90,110],label:'The small window',look:s=>s.stove?["The glass has fogged with the stove's warmth. The sun somebody once drew on it with a finger is back."]:hT('hearth_kitchen','window')()},
  'a_kitchen.cat':{at:[1420,640,60,40],label:'The grey cat',when:s=>!s.stove,draw:D.cat,mat:'alive',
   look:"A grey cat on the woodbox, curled tight against the cold. She opens one eye at me and closes it.",
   verbs:{take:{say:"I gather her up. She pours out of my arms like warm water and sits down a little way off, as if that had been her idea.",grasp:true},listen:{say:"Nothing. Then, very faint, a purr, and it stops the moment I lean closer."},stay:{say:"I stay where I am and don't reach. After a while she stretches, steps down, and leans her whole weight on my shin.",letgo:'cat'}}},
  'a_kitchen.cat2':{at:[720,752,70,40],label:'The grey cat by the stove',when:s=>!!s.stove,draw:D.cat,mat:'alive',
   look:"The cat has moved to the floor by the stove, long and loose, her belly to the warmth.",
   verbs:{listen:{say:"She purrs, loud as a kettle.",sfx:['arc_purr',{v:.1}]},take:{say:"I lift her. She goes boneless and heavy and doesn't wake. I put her back exactly where she was.",grasp:true},stay:{say:"I sit on the floor by the cat. The stove ticks. Neither of us has anywhere to be.",letgo:'cat'}}},
  'a_kitchen.out':{at:[110,560,80,120],label:'The door to the yard',look:"The door out to the yard.",go:'a_yard'},
  'a_kitchen.back':{at:[780,480,60,80],label:'The back door',look:"The back door. Beyond it, under a little roof on posts, the bread oven.",go:'a_oven'},
  'a_kitchen.pipe':{at:[140,280,60,100],label:'Where the pipe runs through the wall',look:q('hearth_ks1',3),go:'a_bench'},
  'a_kitchen.front':{at:[1560,560,60,120],label:'The front room',look:"Through the curtained doorway, the front room.",go:'c_front'},
  /* ---- the oven ---- */
  'a_oven.dome':{at:[920,540,200,90],label:'The dome',draw:D.soot,mat:'earth',
   look:s=>s.a_ov=='burning'?"The inside goes black with soot. Smoke rolls along the curve of the roof and pours out of the mouth.":s.a_ov=='white'?"The black has burned away. The clay of the dome glows pale, almost white, in the firelight.":hotT('hearth_oven','dome'),
   verbs:{listen:{say:s=>s.a_ov?"It ticks. Heating, or cooling.":"Nothing. It sleeps like an animal with its chin on its paws."}}},
  'a_oven.mouth':{at:[920,655,60,50],label:'The mouth',draw:s=>D.ovdoor(s)+D.raked(s)+D.loafPeel(s),
   look:s=>({laid:"A fire laid deep in the dome, waiting for a coal.",burning:"Fire deep in the dome. It roars.",white:"White-hot inside. The coals are ready to rake out.",raked:"The floor swept, hissing. The heat stands in the mouth like a held breath.",ready:"Ready. Three breaths, four. Bread goes in first.",closed:"The wooden door set across the mouth. The dome holds its heat like a sleeping body."}[s.a_ov]||hotT('hearth_oven','mouth')),
   nudge:s=>s.a_ov=='burning'?["{note:it keeps wanting wood. let it}"]:s.a_ov=='raked'?["{note:the hand knows when}"]:null,
   verbs:{
    make:[{if:s=>s.a_ov=='white',say:"I rake the coals to the sides and out into the ash pail, and sweep the floor with a wet broom that hisses on the hot clay.",fx:s=>{s.a_ov='raked';s.a_ovTest=0;s.a_ovCool=0},hint:true,sfx:['hearth_sweep',{v:.1}]},
     {if:s=>s.a_ov=='burning',say:"Not yet. The inside is still black. The soot has to burn off first."},
     {if:s=>s.a_ov=='ready',say:()=>[...Q('hearth_ovtest',2,3),q('hearth_ovclose',0)],fx:s=>{s.a_ov='closed'},hint:true},
     {say:s=>!s.a_ov?"I lay my hand on the dome. Cold. It wants a fire laid deep inside before it can bake anything.":"I lay my hand on the dome. It's not time for anything yet."}],
    open:[{if:s=>s.a_ov=='raked'&&!s.a_ovCool,say:()=>[q('hearth_ovtest',0)],fx:s=>{s.a_ovTest=1}},
     {if:s=>s.a_ov=='raked'&&s.a_ovCool,say:()=>[q('hearth_ovtest',1)],fx:s=>{s.a_ov='ready'},essentials:E.oven,hint:true},
     {if:s=>s.a_ov=='burning'||s.a_ov=='white',say:"Heat comes out of the mouth like a wall. I step back."},
     {if:s=>s.a_ov=='closed',say:"I lift the door aside. Warm air, and the smell of every loaf it ever made."},
     {say:()=>Q('hearth_ovhand',0,1,2)}],
    stay:[{if:s=>s.a_ov=='raked'&&!s.a_ovCool,say:()=>Q('hearth_ovwait',0,1),fx:s=>{s.a_ovCool=1},letgo:'oven',hint:true},{say:"I sit with my back against the dome a while."}]},
   use:{
    ...Object.fromEntries(OVF.map(k=>[k,{say:ovLay(k),hint:true}])),
    a_bundle:bundleOven,
    a_ember:{say:ovLight('a_ember'),hint:true},a_coal:{say:ovLight('a_coal'),hint:true},a_matches:{say:ovLight('a_matches'),hint:true},a_flame:{say:ovLight('a_flame'),hint:true},a_flare:{say:ovLight('a_flare'),hint:true},
    a_dough:[{if:s=>s.a_ov=='ready'||s.a_ov=='raked',say:bake,hint:true},{if:s=>s.a_ov=='burning'||s.a_ov=='white',say:"The fire is still in there. The loaf would burn before it rose."},{say:"The oven is cold. It would sit on the floor and do nothing."}],
    '*':{say:"Not in the oven."}},
   accepts:['a_dough','a_ember']},
  'a_oven.plinth':{at:[920,740,260,30],label:'The stones under it',look:()=>[hotT('hearth_oven','plinth')[0]]},
  'a_oven.peel':{at:[1225,560,40,160],label:'The peel',look:()=>[...noE(hotT('hearth_oven','peel')),"It leans by the oven mouth, waiting for a loaf to carry."],
   verbs:{take:[{if:s=>!!s.a_loafShow&&!BL.has('a_loaf')&&s.items.a_loaf==null,say:"I lift the loaf off the peel.",fx:s=>{BL.give('a_loaf');s.a_loafShow=null}},{say:"It leans where it leans."}]}},
  'a_oven.sky':{at:[400,200,300,120],label:'The sky',look:hT('hearth_oven','sky')},
  'a_oven.house':{at:[120,560,110,160],label:'The back of the house',look:hT('hearth_oven','house'),go:'a_kitchen'},
  'a_oven.yard':{at:[1500,790,80,50],label:'The path round to the yard',look:"The path round the house, back to the yard.",go:'a_yard'},
  /* ---- the bench ---- */
  'a_bench.hands':{at:[1270,600,120,40],label:'The handprints',look:hT('hearth_bench','hands')},
  'a_bench.fourth':{at:[1440,610,50,35],label:'The empty outline',look:hT('hearth_bench','fourth'),
   verbs:{ask:[{if:s=>!s.a_hand4,set:'a_hand4',say:()=>["Is it mine? I lay my hand in the outline to ask.",...Q('hearth_hand4',0,1,2,3,4,5)],dream:1,hint:true},{say:"I lay my hand in it again. It still doesn't fit. It still fits."}],
    take:{say:"I can't take an outline. I lay my hand in it instead.",fx:s=>{s.a_hand4=1}}}},
  'a_bench.pipe':{at:[170,280,50,200],label:'The stovepipe',mat:'metal',look:hT('hearth_bench','pipe'),
   verbs:{listen:[{if:s=>!!s.stove&&!s.a_benchSlip,set:'a_benchSlip',say:"The fire's breath goes through the earth on its way out, and leaves its heat in the bench instead of giving it to the sky.",essentials:E.winter},{if:s=>!!s.stove,say:"A low hum in the pipe, and the bench ticking as it takes the heat."},{say:"Cold metal. Nothing moving in it."}]}},
  'a_bench.niche':{at:[760,345,60,80],label:'The niche',look:hT('hearth_bench','niche')},
  'a_bench.sheep':{at:[705,580,170,30],label:'The sheepskin',mat:'fibre',look:hT('hearth_bench','sheep'),
   verbs:{sleep:SLEEP,stay:[{if:s=>!!s.stove,say:()=>Q('hearth_kbench2',0,1,2),letgo:'bench',essentials:E.bench},{say:()=>[q('hearth_kbench',1)]}]}},
  'a_bench.cat':{at:[540,572,110,50],label:'The grey cat on the bench',when:s=>sea(s)=='winter'&&!!s.a_bankKept,draw:D.benchCat,mat:'alive',
   look:["The grey cat, asleep on the warm end of the bench, by the pipe.","She stayed. Whatever happened here, she saw it."],
   verbs:{stay:{say:"I sit by her and don't reach. After a while her purr comes up through the bench, the same as the heat.",letgo:'cat'},listen:{say:"A purr, low and steady, like the pipe.",sfx:['arc_purr',{v:.1}]}}},
  'a_bench.back':{at:[60,600,70,120],label:'The doorway back to the kitchen',look:"Back through the doorway, the kitchen.",go:'a_kitchen'}
 },
 hooks:{
  /* stillness moments in A's places */
  still:(s,p)=>{
   if(s.place=='a_dark'&&!s.a_waited){s.a_waited=1;setTimeout(()=>{BL.paint();BL.sound()},50);return [q('wait',0),q('wait',1)]}
   if(s.place=='a_fire'&&s.a_tried&&!s.a_rested&&!s.lit&&!BL.rhythmOn){s.a_rested=1;if(!s.grip.pts.drill)s.grip.pts.drill=s.ticks+1;
     return ["I put the stalk down. My palms throb. I watch the ridges go from violet to grey. A bat, then another."]}
   if(s.place=='a_fire'&&fs(s)=='flame'&&!s.vis&&(s.met||{}).vis_crow&&(s.ticks-(s.a_fedT||0))>=1&&!s.a_sat2){s.a_sat2=1;s.a_fs='heart';s.a_fireHeart=1;setTimeout(()=>{BL.paint();BL.sound()},60);return Q('hearth_fsit',0,1)}
   if(s.place=='a_gate'&&!s.a_gateStill){s.a_gateStill=1;setTimeout(()=>BL.paint(),60);return noE(hotT('gate','sec_still'))}
   if(s.place=='a_yard'&&late(s)&&away(s)&&!s.a_nb&&((s.ways||{}).sit||0)>=1){s.a_nb=1;setTimeout(()=>BL.page('a_nb0'),BL.instant?0:2400);return sea(s)=='summer'?noE(hotT('yard','sec_still')):[sea(s)=='winter'?"The snow over the yard holds the starlight. Nothing moves, and then everything does, very slightly, together.":"Out in the grass the crickets stop singing each on its own time. One, then another, then all of them, slowly, falling into one pulse."]}
   if(s.place=='a_oven'&&s.a_ov=='raked'&&!s.a_ovCool){s.a_ovCool=1;return Q('hearth_ovwait',1)}
   if(s.place=='a_kitchen'&&s.a_dough=='shaggy'){s.a_dough='rested';return Q('hearth_kbrest',0,1,2)}
   return false},
  /* every arrival: the fire ages, the lamp is remembered, the yard answers, the pencil writes ahead */
  enter:(s,pid)=>{const L=[];
   if(s.lamp)s.a_lampSeen=1;
   const f=syncFire(s);if(f&&pid=='a_fire'&&typeof f=='string'&&f.length>8)L.push(f);
   if(fs(s)=='heart')s.a_fireHeart=1;
   if(pid=='a_yard'&&(s.visits==2||s.visits==4)){const k=s.day+':'+s.visits;if(s.a_ans!==k){s.a_ans=k;const A=answers(s);if(A.length)L.push(A[(s.visits>>1)%A.length])}}
   if(pid=='a_yard'&&hillOn(s)&&!s.a_hillNote){s.a_hillNote=1;L.push("Across the valley, on the far hill, something I hadn't seen before.")}
   if(chap2(s)&&!s.ghost){
     if(pid=='a_kitchen'&&!s.a_g1){s.a_g1=1;setTimeout(()=>BL.ghost("she lets down for the one who asks",x=>!!x.grip.pts.goat),BL.instant?0:1500)}
     else if(pid=='a_fire'&&!s.a_g2){s.a_g2=1;setTimeout(()=>BL.ghost("the heat is in the middle, not the top",x=>!!(x.d_steam||x.d_hot||x.d_heat)),BL.instant?0:1500)}
     else if(pid=='a_yard'&&!s.a_g3){s.a_g3=1;setTimeout(()=>BL.ghost("the hill is brighter with the lamp out",x=>!!x.a_hill),BL.instant?0:1500)}}
   return L},
  act:(s,c)=>{if(s.lamp)s.a_lampSeen=1;if(warmHere(s))s.warmToday=s.day;
   /* a live coal held too long goes grey */
   if(BL.has('a_coal')){s.a_coalT=(s.a_coalT||0)+1;if(s.a_coalT>=5){BL.drop('a_coal');s.a_coalT=0;BL.write(["The coal goes grey on its curl of bark, and then it is only ash."],{kind:'notice'})}}
   if(BL.has('a_flare')){s.a_flareT=(s.a_flareT||0)+1;if(s.a_flareT>=3){BL.drop('a_flare');s.a_flareT=0;BL.write(["The twist burns down to my fingers and I drop it. Gone."],{kind:'notice'})}}else s.a_flareT=0},
  /* each night: the fire, the stove, the starter, the dough, the cone */
  night:s=>{
   if(lit(s)&&s.a_cone=='in')s.a_cone='open';
   if(fs(s)=='bank'){s.a_fedD=s.day+1;s.a_fedT=0;if(s.a_bankedFrom!=null)s.a_bankKept=1}
   else if(lit(s)){s.lit=0;s.a_fs=null;s.a_cold=1;s.a_outNight=1}
   if(s.stove){s.stove=0;s.a_stoveOut=1}s.a_flue=0;s.a_stoveSmoked=0;s.a_box=[];
   if(s.items.a_ember){s.items.a_ember&&BL.drop('a_ember');if(!s.items.a_pot){s.items.a_pot={st:null,at:['a_fire',1240,820]}}}
   const jarWarm=!s.items.a_jar||(Array.isArray(s.items.a_jar.at)&&['a_kitchen','a_bench'].includes(s.items.a_jar.at[0]));
   const a=s.a_st||'hooch';
   if(a=='fed'){s.a_st=jarWarm?'doubled':'cold';if(jarWarm)s.a_stNews="On the warm shelf the starter has doubled in the night. Domed, full of holes, pushing the cloth up."}
   else if(a=='cold'){s.a_st=jarWarm?'doubled':'cold'}
   else if(a=='doubled'||a=='half'){s.a_st='hooch';s.a_stNews="The starter has eaten everything and sunk back, a grey layer over it. Hungry again."}
   if(s.a_dough=='shaped'){s.a_dough='risen';s.a_doughNews=q('hearth_bk0',0)}
   else if(s.a_dough=='risen'){s.a_dough='over'}
   if(['burning','white','raked','ready','closed'].includes(s.a_ov)){s.a_ov=null;s.a_ovLay=[]}
   s.a_floatShow=null;s.a_loafShow=null;s.a_sat2=0;delete s.warmToday},
  away:(s,place,ms)=>place=='a_kitchen'&&s.a_st=='fed'?"It rose a little while I wasn't looking.":null,
  nightfall:s=>{const L=[];
   if(s.a_baked&&s.a_bakedDay==null){s.a_bakedDay=s.day;L.push("There was bread today. Flour on this page.")}
   else if(s.lit||s.a_firstFire&&s.day==1)L.push(s.a_how=='drill'?"I made a fire with my hands. There is soot on this page.":"A fire, lit with a match from a thin box.");
   if(fs(s)=='bank')L.push("The fire is banked under its ash. It is only resting, the way I will be soon.");
   return L.length?L.slice(0,1):null}
 },
 mini:{fire:s=>!!s.lit,smoke:s=>!!s.lit||!!s.stove},
 /* season work, read by D: each is {id,label,done} */
 season:{
  spring:[{id:'a_spring',label:'The stove lit on a cold morning',done:s=>!!s.a_coldStove}],
  summer:[{id:'a_summer',label:'Bread baked',done:s=>!!s.a_baked}],
  fall:[{id:'a_fall',label:'Wood split and stacked',done:s=>!!s.a_stackDone}],
  winter:[{id:'a_winter',label:'The fire banked overnight',done:s=>!!s.a_bankKept}]}
});
/* every listen in A answers with a real sound (POLISH T2-15): a thing's own voice where it has one, else its material */
const LISTEN={'a_dark.door':'creak_2','a_gate.bucket':['tin_1',{v:.12}],'a_gate.gate':'chain_1','a_yard.window':'tick_1','a_yard.barn':['goat_2',{v:.07}],
 'a_yard.hill':['soft_1',{v:.04}],'a_fire.ring':'fire_catch_2','a_fire.flame':'fire_catch_2','a_wood.apple':'wood_knock_1','a_wood.pine':'wood_knock_2',
 'a_wood.green':['wood_knock_1',{v:.08,rate:.7}],'a_wood.block':'wood_knock_2','a_kitchen.firebox':'tick_1','a_kitchen.damper':['blow_1',{v:.05}],
 'a_kitchen.jar':['plop_3',{v:.05}],'a_bench.pipe':['blow_1',{v:.05}],'a_coal.flame':['fire_catch_2',{v:.05}],'a_coal.grain':['fire_catch_1',{v:.04}],
 'a_starter.lacto':['plop_1',{v:.04}],'a_grain.bead':'waters_drip_1'};
const MATS={wood:'wood_knock_1',metal:'tin_1',water:'waters_drip_1',stone:'arc_stone_1',fibre:'cloth_1',earth:'step_soft_1',glass:'glass_1',ash:'tick_1'};
BL.listenSfx=BL.listenSfx||((pre,map)=>{const TH=window.__blend.THINGS;
 for(const id in TH){if(!id.startsWith(pre))continue;const t=TH[id],d=Object.getOwnPropertyDescriptor(t,'verbs');if(!d||d.get||!t.verbs||!t.verbs.listen)continue;
  const sf=map[id]||MATS[t.mat]||['soft_1',{v:.05}];const S0=Array.isArray(sf)?sf:[sf,{v:.07}];
  for(const r of [].concat(t.verbs.listen))if(r&&typeof r=='object'&&r.sfx===undefined&&!r.act)r.sfx=S0}});
BL.listenSfx('a_',LISTEN);
/* a take that only works while my hands are empty of it falls through to the engine's "it isn't the kind of thing
   that comes away in a hand". Say the true thing instead (T2-22). */
for(const id of Object.keys(window.__blend.THINGS)){if(!id.startsWith('a_'))continue;const th=window.__blend.THINGS[id],d=Object.getOwnPropertyDescriptor(th,'verbs');
 if(!d||d.get||!th.verbs||!th.verbs.take||typeof th.verbs.take=='function')continue;const L=[].concat(th.verbs.take);
 if(L.length&&L.every(r=>r&&r.if))th.verbs.take=[...L,{say:"I already have some with me. I leave the rest where it is."}]}
/* the white crow (story visitors.js) comes to the lit fire as she did in the story; after her first talk she teaches the drill */
if(HS.VISM.vis_crow){const v=HS.VISM.vis_crow;v.teach={flag:'a_crowTaught',after:'vis_crow0'};if(Array.isArray(v.where)&&!v.where.includes('a_fire'))v.where.push('a_fire','a_ring');
 /* POLISH C10: in the blend she lands on the near-left stone, big enough to see on a phone, facing the fire, with a cool
    rim of light so the white of her reads against the dusk; her own call when she lands */
 /* her talk on the first evening: the story's own pages (verbatim), without the copied slip, and one line in my hand */
 const N=HS.N;if(N.vis_crow0&&N.vis_crow1&&N.vis_crow2&&N.vis_crow3){
  const noSlip=L=>L.filter(x=>!(x&&typeof x=='object'&&x.e)&&!(typeof x=='string'&&/^Later I find the page/.test(x)));
  BL.region({id:'a_crow',public:['a_crow0','a_crow1','a_crow2','a_crow3'],pages:{
   a_crow0:{art:'@here',speaker:'vis_crow',t:N.vis_crow0.t,c:[["Stay still","a_crow1"],["Ask what she wants","a_crow2"]]},
   a_crow2:{art:'@here',speaker:'vis_crow',t:N.vis_crow2.t,c:[["Hold still and let her look","a_crow1"]]},
   a_crow1:{art:'@here',speaker:'vis_crow',t:()=>[...noSlip(N.vis_crow1.t),"She reads me the way I read the rust, and the grass, and the prints in the dust. Slowly. Both sides."],c:[["Ask what she will do with it","a_crow3"],["Let her be","@part"]]},
   a_crow3:{art:'@here',speaker:'vis_crow',t:N.vis_crow3.t,c:N.vis_crow3.c,journey:N.vis_crow3.journey}}});
  v.talk='a_crow0';v.teach={flag:'a_crowTaught',after:'a_crow0'}}
 const P=[640,700,2.6,0];v.at={...(v.at||{}),fire:P,a_fire0:P,a_ring:P,a_fire:P};
 const fig0=v.figure;
 v.figure=(s,o)=>`<defs><radialGradient id="acrw"><stop offset="0" stop-color="#e8f0ff" stop-opacity=".42"/><stop offset=".55" stop-color="#b8c8f0" stop-opacity=".14"/><stop offset="1" stop-color="#b8c8f0" stop-opacity="0"/></radialGradient></defs>`
  +(o&&o.pose=='fly'?'':`<ellipse cx="2" cy="-30" rx="46" ry="40" fill="url(#acrw)"/>`)+fig0(s,o);
 const arr0=v.onArrive;v.onArrive=(s,n)=>{try{HS.sfx('arc_crow',{v:.14})}catch(e){}if(arr0)try{arr0(s,n)}catch(e){}};
 /* the first evening (reading the land): she comes once the night has been read, at the first quiet moment of sitting */
 const when0=v.when;v.when=(s,n)=>(when0?when0(s,n):!!s.lit)&&(s.day>1||BL.read('a_dusk')||!!(s.chap&&s.chap!='ch1'));
 v.eager=s=>!(s.met||{})[v.id]&&STL_SIT();
 const part0=v.parting;v.parting=s=>{const L=[].concat(typeof part0=='function'?part0(s):part0||[]);
  if(BL.read('a_tracks')&&!s.a_crowPrints){s.a_crowPrints=1;L.push("In the dust by the stone where she stood, her prints: three toes forward, one back. The ones I read at dusk.")}return L}}
/* a choked pile: pulling it apart is the first thing the ring offers (MYSTERY.md 3.3). Defined after the listen and
   take passes above, which leave getters alone. */
{const th=window.__blend.THINGS['a_fire.ring'],V=th.verbs;
 Object.defineProperty(th,'verbs',{configurable:true,enumerable:true,get(){const s=BL.S||{};if(lit(s)||!badPile(s))return V;
  const o={take:V.take};for(const k in V)if(k!='take')o[k]=V[k];return o}})}
const STL_SIT=()=>!!(window.__blend&&window.__blend.sitting);
})();
