/* Region A (prefix a_): the opening, the yard, the fire, the kitchen.
   THIS FILE IS THE TEMPLATE SLICE: the very opening through lighting the first fire, built the way every region should be.
   Copy its shape: places, things with look/verbs/use, items with icons, combos, one rare page, nudges, a rhythm, a world.

   Built here: a_dark (the first page, the door), a_road (the fallen cairn stone, piece 0), a_gate (the old chain and the key),
   a_yard (a picture, not a list), a_fire (fuel ladder, air, the drill that only gives after you quit, the matches),
   a_coal (inside a coal: an authored small world).
   Still to build by the A builder, in this file or a second a_*.js file: a_wood, a_kitchen, a_oven, a_bench (BLEND.md 3A),
   the stove and bread, the sealed cone in the coals, keeping fire, A's secrets and season work. */
(()=>{
const {q,qs,hotT}=BL,A=HS.art;
/* story hotspot text, read when it is shown (so it sees the live state) */
const hT=(a,id,two)=>()=>hotT(a,id,two);
const st=id=>BL.st(id);
const lit=s=>!!s.lit;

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
 ember:`<path d="M-24 -10C-30 10 -22 30 0 30S30 10 24 -10Z" fill="#9a5a34"/><ellipse cx="0" cy="-10" rx="25" ry="7" fill="#5a2a14"/><ellipse cx="0" cy="-12" rx="16" ry="4" fill="#ff8a2a" opacity=".85"/><path d="M-20 -14H20" stroke="#c07a4a" stroke-width="2" opacity=".5"/>`
};
const ic=k=>s=>typeof IC[k]=='function'?IC[k](s):IC[k];

/* ---------------- art: two small painters wrap the story's own ---------------- */
const rays=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#lw)" class="flick" opacity=".55"/>`;
const ART={
 /* the dark: the story's black, and once you have waited, a ring of light that breathes once where the door is */
 a_black:(s,n)=>ART0.black(s,{k:s.a_doorOpen?'door':s.a_waited?'wait':''})+(s.a_waited&&!s.a_doorOpen?`${A.LDEF}<g opacity=".28">${A.glow(800,500,70,90,.8,'pulse')}</g>`:''),
 /* the gate: the story's gate while it is shut; open, the five bars swing in against the far post */
 a_gate:(s,n)=>{if(!s.a_gateOpen)return ART0.gate(s,n);const p=A.PAL.dusk;
  return A.defs(p,A.cob)+A.skyL(p,700,560)+A.stars(40,3,300,.7)+A.ridge(21,470,120,p.far)+A.mist(500,.12,5)+A.ridge(22,560,40,p.mid)+A.trees(8,1080,1500,560,5,'#221f2a',.8)+A.house(560,430,.52,false,false)+A.barn(900,402,.48,false)+A.land(p,600)+A.grass(6,590,900,800,p.grass,8,36,1.3)
   +`<rect x="300" y="420" width="34" height="480" fill="#2a1f18"/><rect x="1266" y="420" width="34" height="480" fill="#2a1f18"/><rect x="270" y="396" width="1060" height="44" rx="6" fill="#3a2b20"/><path d="M280 400h1040" stroke="${p.lite}" stroke-width="2" opacity=".5"/><text x="800" y="427" text-anchor="middle" font-family="Alegreya,serif" font-style="italic" font-size="26" fill="#cfae84" opacity=".85">Let go, and go in.</text>`
   +[0,1,2,3,4].map(i=>`<path d="M1266 ${560+i*64}L1150 ${520+i*54}L1150 ${532+i*54}L1266 ${576+i*64}Z" fill="#3a2c22"/>`).join('')+`<path d="M1262 870L1154 520" stroke="#3a2c22" stroke-width="12"/>`
   +`<path d="M600 900C700 760 760 660 800 600" stroke="#c8b48a" stroke-width="60" opacity=".12" fill="none"/>`+A.grass(7,800,900,260,'#151a14',30,80,2.2)}
};
const ART0=HS.ART;   /* the story painters, read-only */

/* ---------------- draws: the state of things, painted over the place ---------------- */
const D={
 looseStone:`<g transform="translate(1010 834) scale(1.1)"><ellipse cx="0" cy="6" rx="30" ry="12" fill="#000" opacity=".35"/><ellipse cx="0" cy="0" rx="28" ry="16" fill="#4a4858"/><ellipse cx="-8" cy="-5" rx="14" ry="5" fill="#9aa0c8" opacity=".35"/></g>`,
 fixedStone:`<g transform="translate(866 826)"><ellipse cx="0" cy="0" rx="26" ry="9" fill="#5a5868"/><ellipse cx="-6" cy="-3" rx="12" ry="3" fill="#b8bfe0" opacity=".4"/></g>`,
 note:`<g transform="translate(317 560) rotate(-4)"><rect x="-24" y="-30" width="48" height="60" fill="#d8ccb0" opacity=".92"/><path d="M-16 -16h32M-16 -6h28M-16 4h30M-16 14h20" stroke="#6a5a48" stroke-width="2" opacity=".55"/><circle cx="0" cy="-24" r="3" fill="#3a2a20"/></g>`,
 bucket:`<g transform="translate(1283 646) rotate(180)"><path d="M-26 -22L-20 26H20L26 -22Z" fill="#6a3a1e"/><path d="M-26 -22H26" stroke="#a86a3a" stroke-width="5"/><path d="M-22 0H22" stroke="#4a2410" stroke-width="2.4" opacity=".7"/><circle cx="8" cy="8" r="6" fill="#a85a2a" opacity=".5"/></g><circle cx="1283" cy="610" r="3" fill="#1a120c"/>`,
 chain:s=>s.a_gateOpen?`<path d="M1266 690c-10 20 -14 40 -10 70" stroke="#5a5048" stroke-width="5" fill="none" stroke-dasharray="7 4"/>`
   :`<path d="M1300 680c10 14 10 34 -2 46M1266 680c-26 6 -36 22 -30 40" stroke="#6a6058" stroke-width="5" fill="none" stroke-dasharray="7 4"/><g transform="translate(1238 736) rotate(${s.a_lockDown?180:0})"><path d="M-9 -12C-9 -26 9 -26 9 -12" stroke="#7a7068" stroke-width="5" fill="none"/><rect x="-14" y="-12" width="28" height="26" rx="5" fill="#5a5048"/><circle cx="0" cy="${s.a_lockDown?4:-2}" r="3.6" fill="${s.a_lockClear?'#1a1410':'#8a6a40'}"/></g>`,
 silt:`<g transform="translate(1290 846)"><ellipse cx="0" cy="0" rx="34" ry="10" fill="#6a5a40" opacity=".8"/><ellipse cx="-12" cy="-4" rx="10" ry="5" fill="#8a7a58" opacity=".7"/></g>`,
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
   return o+'</g>'}
};

/* ---------------- the fire: the fuel ladder, air, and the drill ---------------- */
const TINDER=['a_tinder','a_fluff','a_grass'];
const LADDER={a_fluff:"I set the fluff in the middle of the ring.",a_grass:"Dry grass, loose, in the middle of the ring.",a_tinder:"I set the nest in the ring, soft heart up.",
  a_twigs:"Twigs, no thicker than a match, leaned over it like a small roof.",a_green:"The green branch goes on. It's heavy, and cold, and wet inside."};
function lay(k){return s=>{
  const L=s.a_stack=s.a_stack||[];const t=Date.now();s.a_drops=(s.a_drops||[]).filter(x=>t-x<3000);s.a_drops.push(t);
  const big=k=='a_wood';const lines=[];
  if(big&&!L.length)lines.push("I put the big wood in first. It sits there like a guest who came too early.");
  else if(big)lines.push(L.includes('a_wood')?"Another split piece, packed on tight.":"A split piece on top, across the twigs.");
  else lines.push(LADDER[k]);
  L.push(k);BL.drop(k);
  if(s.a_drops.length>=3||L.filter(x=>x=='a_wood').length>=2){if(!s.a_choked){s.a_choked=1;lines.push("{fast}Too much, too fast.{/fast}")}}
  return lines}}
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
  if(src=='match'){out.push(q('matches',0),q('matches',1),q('matches',2));after()}
  else{const t=q('drillslow',null,{rested:1});if(src=='coal')out.push(t[1],t[2]);out.push(t[3],t[4]);BL.act('drillslow')}
  s.lit=1;s.a_how=src=='match'?'matches':'drill';s.a_stack=[];delete s.a_choked;
  setTimeout(()=>BL.sound(),300);
  return out}}
const LIGHT={hint:true,skilled:'a_fire',trace:'soot'};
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
  if(ready){BL.doAct({say:ignite('coal'),...LIGHT,set:'a_firstFire'});return 'end'}
  const t=q('drillslow',null,{rested:1});BL.write([t[1],"A coal, and nothing ready yet to give it to."]);s.a_coalT=0;BL.give('a_coal');BL.paint();return 'end'}
const give=id=>BL.give(id);

/* ---------------- the region ---------------- */
BL.region({
 id:'a',
 start:{place:'a_dark',page:'a_start'},
 art:ART,
 live:{a_gate:HS.LIVE.gate},
 outdoor:['a_gate'],
 pages:{
  a_start:{art:'@here',t:[q('start',0)],c:s=>[[HS.muted?'Begin':'Begin (sound on)','@close',()=>{try{HS.gesture()}catch(e){}}]]},
  a_beam:{art:'@here',t:[q('gate',1),{v:"Let go, and go in."}],c:[["Go in","a_yard"],["Stand here a while","a_gatewait"]]},
  a_gatewait:{art:'@here',fx:s=>{if(!s.grip.pts.gate)s.grip.pts.gate=s.ticks+1},t:q('gatewait'),c:[["Go in","a_yard"]]}
 },
 places:{
  a_dark:{art:'a_black',where:'',view:800,kind:'out',sit:true,stillFirst:20,bed:s=>s.a_waited?'wait':'dark',
   enter:(s,first)=>first?[q('start',1),q('start',2),q('start',3)]:null,
   ground:[{if:s=>(s.a_dk||0)%3==0,inc:'a_dk',say:"Nothing. Floor, maybe."},{if:s=>(s.a_dk||0)%3==1,inc:'a_dk',say:"My fingers find the edge of something, and lose it."},{inc:'a_dk',say:"The dark goes on in every direction I reach."}]},
  a_road:{art:'road',where:'The road',view:860,kind:'out',dot:[700,860],
   enter:(s,first)=>first?[q('road',0),q('road',1),q('road',2),"{note:touch what you see}"]:null,
   onSit:[{if:s=>!s.a_lookedUp,set:'a_lookedUp',say:["I lie down in the road a moment.",q('look',0),q('look',1)]}],
   away:["The road is the same road. The light is not."]},
  a_gate:{art:'a_gate',bed:'gate',where:'The gate',view:820,kind:'out',dot:[640,780],
   enter:(s,first)=>first?["The last cairn stands at a five-bar gate, chained and padlocked. A note nailed to one post. A rusty bucket on the other.","Beyond it: a cob house with grass growing on its roof, a dark red barn, a ring of stones."]:null},
  a_yard:{art:'yard',where:'The homestead',view:820,kind:'out',dot:[760,520],
   head:(s,first)=>first?'Dusk, the first day.':null,
   colored:s=>!!s.lit,
   enter:(s,first)=>first?["I stand in the yard. Packed earth, a path worn pale between the buildings, a smell of hay and smoke and cold water.","Nothing moves, but I feel watched, not unkindly. As if the land itself has been expecting me."]
     :[["The sky has turned a deeper blue.","The first stars are out over the barn.","The ridges have gone dark. Only the far edge of the sky still holds a little light.","Night. The stars are thick, and the cold comes up out of the ground."][Math.min(3,Math.floor(s.ticks/3))]+(s.lit?" My fire is a small gold eye in the dark.":"")],
   away:["The yard went on without me. A light I left is still a light."]},
  a_fire:{art:'fire',where:'The fire circle',view:760,kind:'out',dot:[780,560],
   colored:s=>!!s.lit,
   stillFirst:s=>s.a_crowTaught?8:18,
   enter:(s,first)=>{if(first)return [qs('fire',0,1),"Beside it, things laid out on the ground as if someone knew I was coming."];
     if(s.a_tried&&s.a_walked&&!s.a_rested&&!s.lit){s.a_rested=1;if(!s.grip.pts.drill)s.grip.pts.drill=s.ticks+1;return ["When I come back to the ring my hands feel like someone else's: slower, surer."]}
     return s.lit?[q('fire',0,s)]:null},
   leave:s=>{if(s.a_tried&&!s.lit)s.a_walked=1},
   onSit:[{if:s=>lit(s)&&!s.a_firesat,set:'a_firesat',say:[q('firesit',0)]}],
   life:s=>lit(s)?["A coal rolls out of the ring and lies in the ash by my foot. It brightens and dims, and after a while it is doing it when I breathe."]:["The stones tick as they cool. Somewhere in the woodpile, something small shifts and goes still."],
   away:["The coals went grey while I was gone. One still breathes, low down."]}
 },
 worlds:{
  a_coal:{art:'hearth_mflame',where:'Inside the coal',dream:2,
   enter:(s,first)=>first?[q('hearth_mf0',0)]:["Back inside the coal. It doesn't seem to have noticed I left."],
   things:{
    'a_coal.flame':{at:[800,380,200,160],label:'The flame above the wood',look:qs('hearth_mfl1',1,2),
      verbs:{listen:{say:[qs('hearth_mfl2',0),qs('hearth_mfl2',1)]},stay:{say:q('hearth_mfb1',0),letgo:'coal',dream:3}}},
    'a_coal.ash':{at:[800,780,260,80],label:'The ash below',look:qs('hearth_mfl3',0,2),mat:'ash'}
   },
   rise:['Rise out of the coal','a_fire']}
 },
 items:{
  a_stone:{name:'the loose stone',mat:'stone',states:['round','flat'],icon:ic('stone'),
   look:st=>st=='flat'?"Flat side down now. It sits in my palm like it belongs there.":"Round on one side, flat on the other.",
   turn:{if:s=>st('a_stone')=='round',state:{item:'a_stone',to:'flat'},say:"I turn the stone over in my palm. One face is flat, as if it had sat a hundred years in the same place."}},
  a_bucket:{name:'the rusty bucket',mat:'metal',icon:ic('bucket'),look:s=>BL.S.a_silt?"Empty now, and light, the way it should have been.":"Heavy, for empty. Something packed in the bottom."},
  a_key:{name:'the old key',mat:'metal',icon:ic('key'),look:"An old iron key, still gritty with silt."},
  a_fluff:{name:'the cattail fluff',mat:'fibre',icon:ic('fluff'),look:"Cattail fluff, pale as smoke. It catches on my fingers."},
  a_grass:{name:'the dry grass',mat:'fibre',icon:ic('grass'),look:"Dry grass, rough and light. It crackles when I close my hand."},
  a_tinder:{name:'the tinder nest',mat:'fibre',icon:ic('tinder'),look:"A nest of dry grass, and in its heart the fluff."},
  a_twigs:{name:'the twigs',mat:'wood',icon:ic('twigs'),look:"Twigs no thicker than a match. Dry. They snap clean."},
  a_wood:{name:'the split wood',mat:'wood',icon:ic('wood'),look:"Split wood, dry and grey on the outside, pale inside."},
  a_green:{name:'the green branch',mat:'alive',icon:ic('green'),look:"A green branch. It bends instead of breaking. Wet under the bark."},
  a_matches:{name:'the box of matches',mat:'wood',icon:ic('matches'),look:s=>{const n=BL.S.a_matchN==null?3:BL.S.a_matchN;return n>=3?"A small box of matches, its corners gone soft from pockets. It rattles thin.":n==2?"The box is lighter.":"It barely rattles."}},
  a_spindle:{name:'the spindle',mat:'wood',states:['raw','glazed'],icon:ic('spindle'),look:st=>st=='glazed'?"The tip is shiny, like it was varnished. My thumbnail slides off it.":"A straight dry stalk, grey and light as bone. My thumbnail dents it."},
  a_pine:{name:'the pine stick',mat:'wood',states:['raw','glazed'],icon:ic('pine'),look:"A straight pine stick from the woodpile. Sticky where the bark is broken."},
  a_coal:{name:'the coal',mat:'ash',icon:ic('coal'),look:"A coal on a curl of bark, breathing red. It won't wait long."},
  a_flame:{name:'the burning nest',mat:'fibre',icon:ic('flame'),look:"The bundle, burning in my hands. It wants somewhere to go."},
  a_ember:{name:'the ember pot',mat:'earth',icon:ic('ember'),look:"Live coals in the clay pot, the lid on. Warm through my sleeve."}
 },
 combos:[
  {a:'a_fluff',b:'a_grass',make:'a_tinder',say:"I fold the fluff into the grass, a nest with a soft heart.",hint:true},
  {a:'a_coal',b:'a_tinder',make:'a_flame',say:[q('drillslow',2)]},
  {a:'a_coal',b:'a_fluff',make:'a_flame',say:[q('drillslow',2)]},
  {a:'a_coal',b:'a_grass',make:'a_flame',say:[q('drillslow',2)]}
 ],
 things:{
  /* ---- the dark ---- */
  'a_dark.door':{at:[800,520,90,140],label:'The door',ringed:s=>!!s.a_waited,
   look:"My hand finds a cold handle.",
   verbs:{open:{say:[q('door',0),q('door',1)],set:'a_doorOpen',act:'door',go:'a_road'},listen:{say:"Wind, on the other side. Not a hallway sound."}}},
  'a_dark.hands':{at:[470,760,150,100],label:'My hands',look:hT('black','hands'),look2:"Still there."},
  'a_dark.quiet':{at:[1190,300,170,130],label:'The silence',look:hT('black','quiet')},
  /* ---- the road ---- */
  'a_road.cairn':{at:[880,790,110,120],label:'The nearest cairn',mark:0,mat:'stone',snd:['step_stone_1',{v:.12,rate:.7}],
   look:s=>s.a_cairnFixed?["Five stones and one more, smallest on top.",{l:"There is no me,"}]:hotT('road','cairn'),look2:s=>s.a_cairnFixed?null:hotT('road','cairn',1),
   nudge:s=>s.a_stoneTaken&&!s.a_cairnFixed?["{note:a stone has two sides}"]:null,
   use:{a_stone:[
     {if:s=>st('a_stone')!='flat'&&(s.a_rock||0)<2,inc:'a_rock',say:s=>s.a_rock?"It rocks again.":["I set the stone back on the cairn, low, where there's a gap.","It rocks."]},
     {say:s=>[st('a_stone')=='flat'?"Flat side down, on the second course.":"I turn it over, flat side down, and set it on the second course.","It's cool, and it doesn't rock."],take:'a_stone',set:'a_cairnFixed',fx:s=>{if(!s.marks.includes(0))s.marks.push(0)}}],
    '*':{say:"It doesn't belong on a cairn."}}},
  'a_road.stone':{at:[1010,834,50,40],label:'A loose stone',when:s=>!s.a_stoneTaken,draw:D.looseStone,mat:'stone',
   look:"A stone lies loose by the cairn, as if it fell from it.",
   verbs:{take:{say:"I pick it up. Cold, and heavier than it looks.",give:'a_stone',set:'a_stoneTaken'}}},
  'a_road.fixed':{at:[866,826,30,20],label:'The stone I set back',when:s=>!!s.a_cairnFixed,draw:D.fixedStone,look:"The stone I set back. Nobody will know it fell."},
  'a_road.river':{at:[640,250,240,110],label:'The river of stars',look:hT('road','river')},
  'a_road.grass':{at:[300,800,160,90],label:'The grass by the road',mat:'alive',look:hT('road','grass'),snd:'steps'},
  'a_road.on':{at:[806,596,70,60],label:'The far light, where the cairns lead',look:hT('road','glow'),go:'a_gate',snd:['soft_1',{v:.06}]},
  /* ---- the gate ---- */
  'a_gate.note':{at:[317,560,40,50],label:'The note on the post',draw:D.note,
   look:["A note nailed to the post, soft from weather:",{l:"If you're reading this, the lights went out for you too. The land will feed you if you feed it first. Start at the end. The beginning never was. The key is where the rain once went."}],
   look2:[{l:"The key is where the rain once went."}]},
  'a_gate.leftpost':{at:[317,720,40,70],label:'The near gatepost',look:hT('gate','post'),mat:'wood',snd:['creak_1',{v:.06,rate:.6}]},
  'a_gate.bucket':{at:[1283,646,46,50],label:'The rusty bucket',when:s=>!s.a_bucketTaken,draw:D.bucket,mat:'metal',
   look:"A rusty bucket hangs upside down on a nail on the post. Rust has eaten a ring round the rim.",
   nudge:["{note:heavy, for an empty bucket}"],
   verbs:{take:{say:"I lift the bucket off the post. Heavy, for empty.",give:'a_bucket',set:'a_bucketTaken',sfx:['tin_1',{v:.12}]},
     listen:{say:"I knock on it. A dull sound, not a hollow one."}}},
  'a_gate.post':{at:[1283,800,40,60],label:'The far gatepost',draw:s=>s.a_silt?D.silt:'',mat:'wood',
   look:s=>s.a_silt?"Old silt on the ground at the foot of the post, broken like a cake.":"The far gatepost. Solid, grey, split along its grain.",
   use:{a_bucket:'SILT','*':{say:"I knock it on the post. The post doesn't care."}}},
  'a_gate.gate':{at:[800,690,420,140],label:'The gate',when:s=>!s.a_gateOpen,mat:'wood',
   look:"Weathered pine, five bars, an old sag. The chain is wound round the latch post and padlocked on the yard side.",
   nudge:s=>!s.a_silt?["{note:the rain once went somewhere}"]:!s.a_lockClear?["{note:rain goes down. keyholes too}"]:null,
   verbs:{open:'OPEN',listen:{say:"The chain clinks against the post when the wind leans on the gate."}},
   use:{a_bucket:'SILT',a_key:'KEY'},accepts:['a_key']},
  'a_gate.lock':{at:[1238,736,34,34],label:'The padlock',when:s=>!s.a_gateOpen,draw:D.chain,mat:'metal',
   look:s=>!s.a_lockDown?"The padlock. Its keyhole points straight up at the sky, rimmed with dried mud.":!s.a_lockClear?"The keyhole hangs downward now, still packed with dried mud.":"The keyhole is clear. I can see a little light through it.",
   verbs:{take:[
     {if:s=>!s.a_lockDown,set:'a_lockDown',say:"I turn the padlock over in my fingers. The keyhole hangs downward now, still packed with dried mud."},
     {if:s=>!s.a_lockClear,set:'a_lockClear',say:"I knock the padlock on the post, once, twice, three times. Dry silt runs out in a thin stream, like an hourglass.",act:'knock'},
     {say:"It hangs clean and heavy on the chain."}],
    open:'OPEN'},
   use:{a_key:'KEY',a_bucket:'SILT'},accepts:['a_key']},
  'a_gate.chain':{at:[1266,700,30,40],label:'The loose chain',when:s=>!!s.a_gateOpen,draw:D.chain,look:"The chain hangs loose from the post. I leave the key in the lock."},
  'a_gate.beam':{at:[800,418,260,50],label:'The carved beam',look:hT('gate','beam')},
  'a_gate.house':{at:[660,480,120,70],label:'The far house',look:hT('gate','house')},
  'a_gate.barn':{at:[985,470,100,80],label:'The far barn',look:hT('gate','barn'),snd:['goat_3',{v:.05,lp:1200,w:.6}]},
  'a_gate.in':{at:[800,640,200,140],label:'Through the gate',when:s=>!!s.a_gateOpen,look:"The gate stands open. The path climbs to the yard.",go:'a_yard'},
  'a_gate.road':{at:[110,820,90,60],label:'The road back',look:"The road back, and the cairns going down into the dark.",go:'a_road'},
  /* ---- the yard: a picture, not a list ---- */
  'a_yard.ring':{at:[860,700,110,60],label:'The fire ring',look:s=>lit(s)?"My fire. From across the yard it is the brightest thing for miles, and it is very small.":"A ring of stones. Cold.",go:'a_fire'},
  'a_yard.window':{at:[217,500,90,80],label:'The house window',look:hT('yard','window'),go:'c_house',verbs:{listen:{say:"Nothing inside. A tick, maybe, as the walls give up the day's warmth."}}},
  'a_yard.barn':{at:[1225,470,90,90],label:'The barn',look:hT('yard','lantern'),go:'b_barn',verbs:{listen:{say:"A soft bleat, and the creak of a board taking weight."}},snd:['goat_1',{v:.05,lp:1400,w:.6}]},
  'a_yard.pond':{at:[430,790,250,60],label:'The pond',look:hT('yard','pond'),go:'c_pond',mat:'water',snd:['plop_2',{v:.07,w:.5}]},
  'a_yard.garden':{at:[1500,760,90,90],label:'The garden gate',look:"A low gate in a fence of woven sticks, and beyond it, beds.",go:'d_garden'},
  'a_yard.sky':{at:[700,200,260,110],label:'The sky over the ridge',look:hT('yard','sky')},
  'a_yard.gate':{at:[800,836,120,40],label:'The path back to the gate',look:"The path back down to the gate.",go:'a_gate'},
  /* ---- the fire circle ---- */
  'a_fire.ring':{at:[800,770,130,60],label:'The ring of stones',draw:D.stack,mat:'ash',world:s=>lit(s)?'a_coal':null,
   look:s=>lit(s)?null:(s.a_stack||[]).length?["What's in the ring, bottom to top: "+s.a_stack.map(k=>({a_fluff:'fluff',a_grass:'grass',a_tinder:'the nest',a_twigs:'twigs',a_wood:'split wood',a_green:'the green branch'}[k])).join(', ')+"."]:[hotT('fire','ash')],
   nudge:s=>lit(s)?null:["{note:small things catch first}","{note:fire wants air as much as wood}"],
   verbs:{
    listen:[{if:s=>!!s.a_choked,say:[qs('firefeed',0,3)]},{if:s=>lit(s),say:"It talks to itself, a crackle and a sigh, and something like breathing."},{say:"Nothing. The stones tick as they cool."}],
    open:[{if:s=>(s.a_stack||[]).length&&!lit(s),say:"I pull the pile apart and set it all aside, and start again.",fx:s=>{s.a_stack=[];delete s.a_choked},hint:true},{say:"There's nothing in the ring to pull apart."}],
    take:[{if:s=>(s.a_stack||[]).length&&!lit(s),say:"I lift the top of the pile back off.",fx:s=>{const k=s.a_stack.pop();if(!BL.give(k))s.a_stack.push(k);if(!s.a_stack.length)delete s.a_choked}},{say:"Nothing to take out."}]},
   use:{
    a_fluff:{if:s=>!lit(s),say:lay('a_fluff')},a_grass:{if:s=>!lit(s),say:lay('a_grass')},a_tinder:{if:s=>!lit(s),say:lay('a_tinder')},
    a_twigs:{if:s=>!lit(s),say:lay('a_twigs')},a_wood:[{if:s=>lit(s),say:"I lay a split piece on, across the flames, and wait for it to catch before I think of another.",take:'a_wood',letgo:'feed'},{say:lay('a_wood')}],a_green:{if:s=>!lit(s),say:lay('a_green')},
    a_matches:[{if:s=>lit(s),say:"It's lit already. I keep the matches."},{say:ignite('match'),...LIGHT,set:'a_firstFire'}],
    a_coal:[{if:s=>lit(s),say:"I drop it in with the others.",take:'a_coal'},{say:ignite('coal'),take:'a_coal',...LIGHT,set:'a_firstFire'}],
    a_flame:[{if:s=>lit(s),say:"I give it to the fire.",take:'a_flame'},{say:ignite('flame'),take:'a_flame',...LIGHT,set:'a_firstFire'}],
    a_spindle:{say:"Not in the ring. {note:the board}"},'*':{say:"It doesn't belong in the ring."}},
   accepts:['a_twigs','a_tinder']},
  'a_fire.basket':{at:[440,745,90,30],label:'The basket of tinder',when:s=>!lit(s),
   look:hT('fire','tinder'),
   verbs:{take:[{if:s=>!BL.has('a_fluff')&&!BL.has('a_tinder'),say:"A fistful of cattail fluff, pale as smoke.",give:'a_fluff'},{if:s=>!BL.has('a_grass'),say:"A twist of dry grass.",give:'a_grass'},{say:"I have some of it already."}]},
   snd:['cloth_1',{v:.1}]},
  'a_fire.twigs':{at:[560,818,70,40],label:'The heap of twigs',when:s=>!lit(s),draw:D.twigs,mat:'wood',
   look:"A heap of twigs, the smallest no thicker than a match.",verbs:{take:{if:s=>!BL.has('a_twigs'),say:"A handful of twigs. They snap clean.",give:'a_twigs'}}},
  'a_fire.wood':{at:[440,680,110,35],label:'The split wood under the plank',mat:'wood',
   look:s=>lit(s)?"Split wood, stacked under the plank. Dry, never green.":hotT('fire','plank'),
   verbs:{take:{if:s=>!BL.has('a_wood'),say:"I take a piece of split wood. It's lighter than I expect, dry all the way through.",give:'a_wood'}}},
  'a_fire.green':{at:[1130,740,50,80],label:'The green branch',when:s=>!lit(s)&&!s.a_greenTaken,draw:D.green,mat:'alive',
   look:"A green branch leans on a stone, leaves still on it. Somebody's pruning.",verbs:{take:{say:"I take the branch. It bends instead of breaking.",give:'a_green',set:'a_greenTaken'}}},
  'a_fire.pine':{at:[300,812,70,30],label:'A pine stick',when:s=>!lit(s)&&!s.a_pineTaken,draw:D.pine,mat:'wood',
   look:"A straight pine stick fallen off the woodpile. Sticky where the bark is broken.",verbs:{take:{say:"I take the pine stick. It's straight. It might spin.",give:'a_pine',set:'a_pineTaken'}}},
  'a_fire.matches':{at:[930,830,40,30],label:'A box of matches',when:s=>!lit(s)&&!s.a_matchesTaken,draw:D.matches,
   look:qs('firehow',1),verbs:{take:{say:"I pick up the box. It rattles thin.",give:'a_matches',set:'a_matchesTaken'}}},
  'a_fire.board':{at:[650,770,60,45],label:'The spindle and hearth board',when:s=>!lit(s),mat:'wood',
   look:s=>BL.has('a_spindle')||s.a_spindleTaken?"The flat board, with a notch cut at its edge. The wood around it is scorched dark from other evenings.":hotT('fire','drill'),
   nudge:s=>s.a_tried&&!s.a_rested?["{note:put it down a while}"]:null,
   verbs:{take:{if:s=>!s.a_spindleTaken,say:"I lift the stalk off the board. Grey, light as bone.",give:'a_spindle',set:'a_spindleTaken'},
     make:[{if:s=>BL.has('a_spindle'),say:[qs('drill',0,1),"{note:slow, with the glow}"],fx:drillOn('a_spindle')},{if:s=>BL.has('a_pine'),say:"I set the pine stick in the notch and press it between my palms.",fx:drillOn('a_pine')},{say:"Nothing to spin. The stalk would go in the notch."}]},
   use:{a_spindle:[{if:s=>st('a_spindle')=='glazed',say:"It slides in the notch, slick. The tip is shiny, like it was varnished."},{say:[qs('drill',0,1),"{note:slow, with the glow}"],fx:drillOn('a_spindle')}],
     a_pine:[{if:s=>st('a_pine')=='glazed',say:"It skates. Pitch, all through it."},{say:"I set the pine stick in the notch and press it between my palms.",fx:drillOn('a_pine')}],
     '*':{say:"The notch is for the stalk."}}},
  'a_fire.stone':{at:[1006,800,60,40],label:'A stone in the ring',glyph:'eye',mat:'stone',look:hT('fire','stone'),snd:['step_stone_2',{v:.1,rate:.8}],
   nudge:s=>st('a_spindle')=='glazed'?["{note:the stone is rough as a file}"]:null,
   use:{a_spindle:[{if:s=>st('a_spindle')=='glazed',say:"I scuff the glazed tip on the rough stone until it's soft, raw wood again. My thumbnail dents it now.",state:{item:'a_spindle',to:'raw'},hint:true},{say:"The stone is rough as a file. The tip doesn't need it yet."}],
     a_pine:{say:"I scuff the tip clean. It goes sticky again the moment it warms.",state:{item:'a_pine',to:'raw'}},'*':{say:"I set it against the stone, and take it back."}}},
  'a_fire.flame':{at:[800,640,150,140],label:'The flames',when:lit,world:'a_coal',look:hT('fire','flame'),snd:['fire_catch_2',{v:.08}],
   verbs:{stay:{say:q('firestars',0),letgo:'firestay'},listen:{say:"It talks to itself, a crackle and a sigh."}},use:{a_wood:{say:"I lay a split piece on, across the flames, and wait for it to catch before I think of another.",take:'a_wood'}}},
  'a_fire.pot':{at:[1240,826,50,40],label:'The clay pot',when:s=>!BL.has('a_ember')&&!s.a_emberOut,draw:D.pot,mat:'earth',
   look:s=>lit(s)?"A clay pot with a lid. For carrying coals.":"A clay pot with a lid. Empty. For carrying coals, once there are coals.",
   verbs:{take:[{if:lit,say:"I scoop live coals into the clay pot and set the lid on. It's warm through my sleeve.",give:'a_ember',set:'a_emberOut'},{say:"Not yet. There's nothing to carry."}]}},
  'a_fire.trees':{at:[250,480,200,140],label:'The dark trees',look:hT('fire','trees'),snd:'owl'},
  'a_fire.yard':{at:[90,830,80,50],label:'The path back to the yard',look:"The path back across the yard.",go:'a_yard'}
 },
 hooks:{
  /* the dark: touching nothing writes wait, and a ring of light breathes once where the door is */
  still:(s,p)=>{
   if(s.place=='a_dark'&&!s.a_waited){s.a_waited=1;setTimeout(()=>{BL.paint();BL.sound()},50);return [q('wait',0),q('wait',1)]}
   if(s.place=='a_fire'&&s.a_tried&&!s.a_rested&&!s.lit&&!BL.rhythmOn){s.a_rested=1;if(!s.grip.pts.drill)s.grip.pts.drill=s.ticks+1;
     return ["I put the stalk down. My palms throb. I watch the ridges go from violet to grey. A bat, then another."]}
   return false},
  /* a live coal held too long goes grey */
  act:(s,c)=>{if(BL.has('a_coal')){s.a_coalT=(s.a_coalT||0)+1;if(s.a_coalT>=5){BL.drop('a_coal');s.a_coalT=0;BL.write(["The coal goes grey on its curl of bark, and then it is only ash."],{kind:'notice'})}}},
  nightfall:s=>s.lit?(s.a_how=='drill'?"I made a fire with my hands. There is soot on this page.":"A fire, lit with a match from a thin box."):null
 },
 mini:{fire:s=>!!s.lit,smoke:s=>!!s.lit},
 season:{spring:[],summer:[],fall:[],winter:[]}
});
/* rules shared by several things: written once, named, swapped in */
const SILT=[{if:s=>!s.a_silt,set:'a_silt',give:'a_key',say:["I knock the bucket upside down against the post.","A cake of old silt drops out of the bottom and breaks on the ground. In it, something hard: a key."],sfx:['tin_1',{v:.14}]},
  {say:"Empty now. Light as it should have been."}];
const OPEN=[{if:s=>BL.has('a_bucket')&&!s.a_knocked&&!s.a_silt,set:'a_knocked',say:"The padlock holds. The bucket in my hand knocks the post, and something packed in its bottom thuds."},
  {if:s=>!s.a_gateTried,set:'a_gateTried',say:"The padlock holds."},
  {say:"Chained shut with a heavy padlock. Old. Still works."}];
const KEY=[{if:s=>!!s.a_lockClear,take:'a_key',set:'a_gateOpen',hint:true,act:'gatewait',
   say:["The key slides all the way in, turns stiffly, then all at once, and the shackle springs.","I unwind the chain from the yard side, three turns, the way it was wound. Whoever locked this gate locked it from inside.","The gate swings wide with a long, dry creak."],page:'a_beam'},
  {if:s=>!!s.a_lockDown,inc:'a_keyTries',say:"It grates to a stop a finger's width in. The keyhole hangs downward now, still packed with dried mud."},
  {if:s=>!s.a_keyTries,inc:'a_keyTries',say:"I fit the key to the padlock. It goes in a finger's width and grates to a stop. Grit. I stop before anything snaps."},
  {inc:'a_keyTries',say:"A finger's width, and the same grating stop. Whatever is in that keyhole is packed hard, and it has been there a long time."}];
const T=window.__blend.THINGS;
for(const t of Object.values(T)){
  for(const[v,r]of Object.entries(t.verbs||{}))if(r==='OPEN')t.verbs[v]=OPEN;
  for(const[k,r]of Object.entries(t.use||{}))t.use[k]=r==='SILT'?SILT:r==='KEY'?KEY:r}
/* the white crow (story visitors.js) comes to the lit fire as she did in the story; after her first talk she teaches the drill */
if(HS.VISM.vis_crow)HS.VISM.vis_crow.teach={flag:'a_crowTaught',after:'vis_crow0'};
})();
