/* Homestead story file: arc (the chapters, the days and seasons, how it all chains).
 Node ids start with arc_. Art, hotspot, bed and one-shot keys also start with arc_ unless you are
 adding to an existing scene. Everything lives inside this block so nothing leaks into other files.
 See story/PLUGIN.md for the API.

 THE SHAPE
  Chapter Two   The First Morning   spring   ask        an open hand
  Chapter Three Long Light          summer   listen     a dot in a ring
  Chapter Four  All the Way Round   fall     let go     a circle
  Chapter Five  Staying In          winter   stay       an eye
  Chapter Six   Under the Hill      the year turns: the fifth hollow, no edge; then the loop
 Each chapter has its own hub (arc_out, arc_sum, arc_fall, arc_win). A hub lists this file's places,
 plus any other file's `places` whose `when` is gated to that chapter (true now, false in ch1).
 The Thread notes (books, "The Thread") surface one by one across the year. The family's pages
 (Yoshua's Journal, Aja's Notes, Amiya's Drawings, Voices, Teachings) are quoted verbatim.
 The stag's verbs fade across the seasons: spring stay, summer stay or soften, fall soften or release
 (drawing the bow only after the butchery, s.butch), winter release.
 The ending writes the first night's letter, builds the last cairn, waves from the north field in the
 long coat, and begins again with s.arc_round kept: the start, the gate and the yard notice. */
(()=>{
const {way,both}=HS,A=HS.art,f=A.f,rng=A.rng,mix=A.mix,W=1600,H=900;

/* ================= seasons and palettes ================= */
const SP={
 spring:{sky:['#221d3a','#7a5a82','#f2c49a'],sun:'#ffd9a0',far:'#6a5878',mid:'#4a4060',hill:'#30303e',ground:'#25302a',grass:'#4c6040',lite:'#f6cf98'},
 summer:{sky:['#1f2244','#5e5a84','#f0b678'],sun:'#ffcf88',far:'#5e5a78',mid:'#454460',hill:'#2e3038',ground:'#2e2e22',grass:'#7a7440',lite:'#f6c070'},
 fall:{sky:['#1c1830','#5a3a58','#e48e5a'],sun:'#f6a060',far:'#5a4660',mid:'#3e3044',hill:'#2a2430',ground:'#2a2218',grass:'#7a5230',lite:'#f2a462'},
 winter:{sky:['#161c34','#4a5276','#b8b8d4'],sun:'#e0e4ff',far:'#6a7090',mid:'#7a8098',hill:'#a8aec4',ground:'#cdd2e2',grass:'#9aa2b8',lite:'#eef0ff'},
 pre:{sky:['#0a0c1c','#1e2242','#4a4466'],sun:'#8a86b8',far:'#2a2c48',mid:'#1e2034',hill:'#15161f',ground:'#101310',grass:'#1c241c',lite:'#a8b0d8'}
};
const SEA=s=>({arc_ch3:'summer',arc_ch4:'fall',arc_ch5:'winter'})[HS.chapterOf(s)]||'spring';
const pal=(s,n)=>n&&n.eve?A.PAL.dusk:n&&n.pre?SP.pre:SP[SEA(s)];
const base=(p,sd,o={})=>A.defs(p,o.d||'')+A.skyL(p,o.sx||800,o.sy||560)+(o.st?A.stars(o.st,sd,440,o.so||1):'')+A.ridge(sd,o.r1||440,o.a1||130,p.far)+A.mist(o.my||470,.13,sd)+A.ridge(sd+1,o.r2||520,o.a2||60,p.mid);
const snowy=s=>SEA(s)=='winter';

/* ================= small painters ================= */
function ftree(x,y,k,sd,crown,n,dots){const r=rng(sd);let o=`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 0C-10 -60 -24 -120 -8 -170L8 -170C20 -120 8 -60 14 0Z" fill="#2a1e18"/><path d="M-6 -150C-40 -190 -80 -200 -110 -230M4 -160C30 -200 70 -210 100 -240M0 -170C0 -210 -6 -240 4 -280" stroke="#2a1e18" stroke-width="9" fill="none" stroke-linecap="round"/><g class="sway" style="animation-duration:${f(8+r()*4)}s">`;
 if(crown)for(let i=0;i<14;i++)o+=`<ellipse cx="${f((r()-.5)*260)}" cy="${f(-200-r()*120)}" rx="${f(40+r()*40)}" ry="${f(30+r()*26)}" fill="${crown}" opacity="${f(.65+r()*.3)}"/>`;
 for(let i=0;i<n;i++)o+=`<circle cx="${f((r()-.5)*290)}" cy="${f(-170-r()*160)}" r="${f(3+r()*5)}" fill="${dots[i%dots.length]}" opacity="${f(.55+r()*.45)}"/>`;
 return o+'</g></g>'}
const cot=(x,y,k,lit,snow)=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="200" cy="204" rx="240" ry="16" fill="#000" opacity=".3"/>${lit?`<ellipse cx="110" cy="140" rx="260" ry="160" fill="url(#warm)" class="pulse"/>`:''}<path d="M0 204C-2 140 6 92 30 66L372 66C394 92 402 140 400 204Z" fill="${snow?'#6a5a54':'#6a4e3a'}"/><path d="M-26 74C40 -6 360 -6 426 74C380 62 20 62 -26 74Z" fill="${snow?'#e6eaf4':'#3a4a30'}"/><path d="M70 162V124Q70 96 104 96Q138 96 138 124V162Z" fill="${lit?'#ffcd7c':'#15141e'}"/><path d="M104 96V162M70 128H138" stroke="#3a2a1c" stroke-width="4"/><path d="M244 204V136Q244 104 276 104Q308 104 308 136V204Z" fill="#2a1a10"/><rect x="318" y="6" width="26" height="50" fill="#3c2f28"/>${[0,1,2].map(i=>`<ellipse cx="331" cy="-6" rx="22" ry="16" fill="#9c96a6" opacity=".3" filter="url(#soft)" class="smk" style="animation-delay:-${i*3.3}s"/>`).join('')}</g>`;
const cat=(x,y,k,col='#6a6672')=>`<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="0" rx="26" ry="6" fill="#000" opacity=".3"/><path d="M-22 0C-26 -30 -12 -46 0 -46C12 -46 22 -30 20 0Z" fill="${col}"/><circle cx="0" cy="-54" r="13" fill="${col}"/><path d="M-11 -62l-3 -12l9 7M11 -62l3 -12l-9 7" fill="${col}"/><path d="M18 -2C34 -2 40 -14 34 -24" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-5 -55h3M3 -55h3" stroke="#e8d090" stroke-width="2" opacity=".7"/></g>`;
const paper=(x,y,w,h,rot=0,o=.85)=>`<g transform="translate(${x} ${y}) rotate(${rot})" opacity="${o}"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" fill="#efe6cf"/><path d="M${-w/2+6} ${-h/2+8}h${w*.6}M${-w/2+6} ${-h/2+16}h${w*.75}M${-w/2+6} ${-h/2+24}h${w*.5}" stroke="#7a6a5a" stroke-width="1.5" opacity=".5"/></g>`;
const coat=(x,y,k,o=1)=>`<g transform="translate(${x} ${y}) scale(${k})" opacity="${o}"><ellipse cx="0" cy="0" rx="30" ry="6" fill="#000" opacity=".3"/><path d="M-20 0L-16 -90C-24 -100 -24 -120 -14 -130L14 -130C24 -120 24 -100 16 -90L22 0Z" fill="#1a1820"/><circle cx="0" cy="-142" r="13" fill="#1a1820"/></g>`;
const tracks=(sd,x0,y0,x1,y1,n,col='#8a92ae')=>{const r=rng(sd);let o='';for(let i=0;i<n;i++){const t=i/(n-1),x=x0+(x1-x0)*t+(i%2?10:-10)*(1-t*.6),y=y0+(y1-y0)*t,k=1-t*.7;o+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(9*k)}" ry="${f(4*k)}" fill="${col}" opacity=".7"/>`}return o};
const flakes=(sd,n,y0=0,y1=900)=>{const r=rng(sd);let o='';for(let i=0;i<n;i++)o+=`<circle cx="${f(r()*W)}" cy="${f(y0+r()*(y1-y0))}" r="${f(1.5+r()*3)}" fill="#f4f6ff" opacity="${f(.5+r()*.5)}" class="mote" style="animation-delay:-${f(r()*18)}s;animation-duration:${f(10+r()*10)}s"/>`;return o};
const bale=(x,y,k,top)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-90" y="-110" width="180" height="120" rx="12" fill="#6a5a36"/>${top?`<path d="M-96 -104Q0 -150 96 -104L90 -90H-90Z" fill="${top}"/>`:''}<circle cx="0" cy="-50" r="44" fill="none" stroke="#c8b898" stroke-width="5" opacity=".45"/></g>`;
const kite=(x,y,k,rot=12)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><path d="M0 -50L32 0L0 70L-32 0Z" fill="#c8402e"/><path d="M0 -50V70M-32 0H32" stroke="#6a1e14" stroke-width="3"/><path d="M0 70q-14 30 6 50t-4 60" stroke="#e8c070" stroke-width="3" fill="none"/>${[0,1,2].map(i=>`<path d="M${-6+i*2} ${100+i*28}l10 6l-10 6Z" fill="#e8a040"/>`).join('')}</g>`;
/* the four marks of the year, from Amiya's tin: an open hand, a dot in a ring, a circle, an eye */
const MARK={hand:'M-14 18V-4l-6 -14M-6 18V-22M2 18V-24M10 18V-18M18 18V0l8 -10M-14 18Q2 30 18 18',ring:'M-20 0a20 20 0 1 0 40 0a20 20 0 1 0 -40 0M-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',circle:'M-20 0a20 20 0 1 0 40 0a20 20 0 1 0 -40 0',eye:'M-26 0Q0 -22 26 0Q0 22 -26 0M-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0'};
const mark=(m,x,y,k,col='#f0d8a0',o=.8)=>`<g transform="translate(${x} ${y}) scale(${k})" opacity="${o}"><path d="${MARK[m]}" stroke="${col}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;

/* ================= the hub and the day ================= */
const HUBS={arc_ch2:'arc_out',arc_ch3:'arc_sum',arc_ch4:'arc_fall',arc_ch5:'arc_win'};
const adv=s=>{s.arc_t=(s.arc_t||0)+1;s.visits=0};
const mk=k=>s=>{s.arc_d=s.arc_d||[];if(!s.arc_d.includes(k))s.arc_d.push(k)};
const ok=(w,s)=>{try{return !!w(s)&&!w({...s,chap:'ch1'})}catch(e){return false}};
/* other files' places gated to this chapter (true now, false in ch1) join the hub */
const foreign=s=>HS.PLACES.filter(p=>p[2]&&!(s.done||[]).includes(p[1])&&ok(p[2],s)).map(p=>[p[0],p[1]]);
const hubC=(list,close)=>s=>{const d=s.arc_d||[];const mine=list.filter(([l,k,w])=>!d.includes(k)&&(!w||w(s))).map(([l,k])=>[l,k,mk(k)]);
 const left=mine.concat(foreign(s)),n=list.filter(x=>d.includes(x[1])).length;
 if(!left.length)return [close];return n>=2?left.slice(0,2).concat([close]):left.slice(0,3)};
const home=(hub,label)=>[label||'Back into the day',hub,adv];
const h2=l=>home('arc_out',l||'Back into the morning'),h3=l=>home('arc_sum',l||'Back into the long light'),h4=l=>home('arc_fall',l||'Back into the gold'),h5=l=>home('arc_win',l||'Back into the snow');
const addMark=m=>s=>{s.arc_marks=s.arc_marks||[];if(!s.arc_marks.includes(m))s.arc_marks.push(m)};
const enter=s=>{s.arc_d=[];s.arc_t=0;s.visits=0;s.arc_marks=s.arc_marks||[]};
const card=(id,lines,glyph)=>({art:'arc_card',where:'',glyph,t:s=>{const nx=HS.nextChapter(id);return lines.concat([{v:nx?nx.title+'.':'The rest is not written yet.'}])},
 c:s=>{const nx=HS.nextChapter(id);return (nx?[["Wake",nx.start,HS.enterChapter(nx.id)]]:[]).concat([["Put it down a while","arc_off"]])}});
const RISE=(to,l='Rise back up')=>[l,to];

/* ================= the land remembers =================
 One line at the start of a season and one in the middle of it, drawn from what you did before.
 Picked by chapter and time of day, so a re-render shows the same line. */
const bn=(s,k)=>(s.been||[]).includes(k);
const MEM=[
 [s=>s.how=='drill',"By the fire ring the hand-drill stalk lies where you left it, its tip black, the notch in the board a little deeper than you found it."],
 [s=>s.how=='matches',"The matchbox sits on the fire ring's flat stone, lighter than it was. Your hands remember the order without it: fluff, grass, twigs, sticks."],
 [s=>s.milk,"Juniper calls from the barn as you cross the yard. She knows your step already, and the hour."],
 [s=>bn(s,'milktry')&&!s.milk,"Juniper turns her shoulder when you pass the barn door. Not unkind. Not yet. She remembers the pail."],
 [s=>bn(s,'gateup')&&SEA(s)!='winter',"Down the field runs a strip of grass greener than the rest, where the water went for a minute when you lifted the ditch gate. The land kept a note of it."],
 [s=>bn(s,'ditchread')||bn(s,'gateleave'),"The ditch gate is still raised a hand's width, the way you found it and left it. Below it the water runs exactly as it did."],
 [s=>s.stag=='stayed'&&SEA(s)!='winter',"At the field's edge, close to the house, a pressed-down oval in the grass where something large lay down for the night."],
 [s=>s.stag=='taken',"In the cool shed the salt barrel is lower and the hide is stretched and drying. Nothing was wasted. The quiet in there is not a sad one."],
 [s=>s.hearth_bank,"When you brush the ash back in the fire ring, a red eye opens. It kept the night for you, the way you asked it to."],
 [s=>s.hearth_wrote,"Your note is still on the long table, under the salt crock, waiting for whoever comes next."],
 [s=>bn(s,'hearth_bk3'),"On the gatepost, where you left a loaf, someone has left a smooth white stone. You never see who."],
 [s=>s.cured,"The potatoes you laid out to cure have thickened their skins in the dark, doing nothing, which was their work."],
 [s=>s.animals_burr,"Bramble comes to the fence when she sees you and leans, just slightly, into your hand. The worn place on her neck has grown back."],
 [s=>s.animals_latch,"The hen house latch is down, the way you leave it now. Every hen is accounted for, muttering."],
 [s=>s.garden_greedy,"The bin of apples you took, every one, kept well, mostly. The few that didn't went to the heap and came back as soil. The land doesn't scold. It just finishes things."],
 [s=>s.garden_garlic&&SEA(s)=='spring',"Where you set the garlic, green spears have come up through the straw, in rows, exactly where your hands put them."],
 [s=>s.letterOpen,"The letter is in your coat pocket. You keep touching it without meaning to, the way you'd touch a key."],
 [s=>s.arc_cloth&&SEA(s)!='spring',"The hail cloth is still up over the beds, sun-bleached, holding. Under it, everything you were asked to protect is fine."],
 [s=>s.arc_card&&SEA(s)!='spring',"In the little room your blank card is still pinned in late spring. It's starting to look like an answer."],
 [s=>s.arc_kite=='free',"Now and then you catch yourself looking at the ridge for a red dot. It's out there somewhere, still being let go."],
 [s=>bn(s,'deep_jr0'),"The jar on the back sill has kept its three bands all this time. Nobody has shaken it. Nobody needs to."]
];
const mem=(s,late)=>{const L=MEM.filter(([c])=>{try{return c(s)}catch(e){return false}}).map(x=>x[1]);if(!L.length)return '';
 const ci=Math.max(0,['arc_ch2','arc_ch3','arc_ch4','arc_ch5'].indexOf(HS.chapterOf(s)));return L[(ci*2+(late?1:0))%L.length]};

/* ================= Chapter Two: The First Morning (spring: ask) ================= */
const ch2={
 arc_wake:{art:'arc_dawn',where:'First morning',t:s=>["You wake to a sound you have never heard from inside a house: birds, hundreds of them, all talking at once.","Grey light at the window. The blanket smells of wool and smoke. For a moment you don't know where you are, and it doesn't frighten you.",{shelter:"The house kept the cold out all night. It did exactly what you hoped it would, and asked nothing back.",teacher:"The stove is cold and the woodbox is full, and you understand that this is the first lesson of the day.",unknown:"You still don't know what this house is to you. It doesn't seem to need you to."}[s.hf]||"",{v:"Good morning. You stayed."}].filter(Boolean),c:[["Get up and go out","arc_out"],["Lie still and listen first","arc_wlisten",way('sit')]]},
 arc_wlisten:{art:'arc_dawn',t:["You lie still. A rooster you hadn't known about, somewhere past the barn. The goat, complaining. The stove ticking as it cools. The ditch, talking to itself.","Tucked in the window frame by your head, a page from a journal, the pencil gone soft with handling:",{l:"Every sound is a story I'm telling myself. Bigu sleeps through all of it, which is either wisdom or bad hearing."},"At the foot of the bed, something grey and warm stretches, yawns enormously, and goes back to sleep."],c:[["Get up","arc_out"]]},
 arc_out:{art:'arc_dawn',where:'The homestead, morning',t:s=>{const t=s.arc_t||0;
   if(!t)return ["Morning changes everything and nothing. The barn is the same red, only now you can see swallows going in and out under its eaves. The pond is breathing mist. The ash in the fire ring is cold, and grey, and perfectly round.","In daylight you see what the dark kept: tools hung where hands could find them, a bench worn pale where people sat, a path beaten between the house and the barn.",mem(s),{v:"Yesterday you came with nothing. What will you ask of today?"}].filter(Boolean);
   return [["The sun has cleared the ridge. The mist lifts off the pond in one slow sheet.","The morning is warm now. Bees in every blossom. The grey cat has found the one patch of sun on the step.","The light has gone long and gold across the grass. Somewhere a door bangs softly in the wind."][Math.min(t-1,2)],t==2?mem(s,1):'',{v:"Where now?"}].filter(Boolean)},
  c:hubC([['The little room with the painted wall','arc_wall'],['The plum trees in blossom','arc_orch'],['The north field, where someone is standing','arc_north',s=>(s.arc_t||0)>=1]],["Let the first day end","arc_eve2"])},
 /* the calendar room */
 arc_wall:{art:'arc_wall',where:'The room with the painted wall',t:["A small room built onto the back of the house, all one wall. On it, painted, a chart of the whole year in bands of colour: late spring at one end, first frost at the other.","Most of the bands have faded back to pencil. Blank cards wait on the sill beside a pot of pins. It smells of paper and pine.",{v:"This, you understand, is the room the whole place was built around."}],c:[["Look at the child's drawing pinned low","arc_pencil"],["Read the wall","arc_cal",way('watch')]]},
 arc_pencil:{art:'arc_wall',t:s=>["A child's pencil drawing of the homestead, gate to hills. A few things are coloured in, on different days: the gate, the stove, the barn. Most of it is still pencil. Along the bottom, in careful capitals:",{l:"WHEN YOU LEARN IT IT GETS COLORS. AMIYA"},"And on the back, smaller, as if she asked someone and wrote down the answer:",{l:"WHERE DO THE COLORS GO WHEN WE LEAVE? PAPA SAYS THEY COME WITH US."},(s.lit||s.milk||s.garden)?"You look again. The "+(s.lit?"fire ring":s.milk?"goat":"potato row")+" is coloured too, in crayon that looks newer than the rest. You are almost sure it wasn't, a moment ago.":"You look again. Something about the fire ring in the drawing looks unfinished, as if it were waiting.",{v:"What do you want to learn into colour?"}],
  c:[["All of it, slowly","arc_cal",s=>s.arc_want='all'],["One thing, properly","arc_cal",s=>s.arc_want='one'],["I don't know yet","arc_cal",s=>s.arc_want='none']]},
 arc_cal:{art:'arc_wall',t:s=>[s.arc_want=='all'?"All of it, then. The wall seems to approve of that, and also to find it funny.":s.arc_want=='one'?"One thing, properly. The wall seems to approve of that.":s.arc_want=='none'?"Honest. The wall has heard that one before.":"You stand back and let the wall show you what it is.","The bands are full of small painted words, not orders, more like reminders a friend leaves on a door.",{e:"Seeds indoors February to April. Tomatoes and peppers out after the last frost, June 1 as the target. First killing frost October 5-15: harvest everything before it. Garlic in once the soil drops below 60°F, around October 15. Potatoes cure 10-14 days before the cellar. October: firewood in."},"In the corner, in pencil, smaller:",{l:"Read it as a rhythm, not a rulebook."}],
  c:[["Take a blank card and pin it somewhere","arc_card1",way('ask')],h2("Leave it as it is")]},
 arc_card1:{art:'arc_wall',fx:s=>s.arc_card=1,t:["You take a blank card from the sill. You don't know what to write on it.","So you pin it blank, in the band that is today: late spring. It looks right there. A question in the shape of a card.",{v:"Asking is a kind of planting. You don't get to see the root."}],c:[h2()]},
 /* the orchard */
 arc_orch:{art:'arc_orchard',where:'The orchard',t:["Below the house the old trees are in blossom, white and pink, and the whole row is humming. Bees in every flower.","At the end of the row, a hole already dug, a spade standing in the pile, and a young tree waiting with its roots wrapped in wet sacking.",{v:"Someone started this and left it for you. How do you begin?"}],
  c:[["Plant it the way it looks like it wants","arc_plant1",way('try')],["Ask the tree first","arc_plantask",way('ask')],["Watch the old trees a while","arc_plantwatch",way('watch')]]},
 arc_plantwatch:{art:'arc_orchard',t:["You sit under the oldest tree. Its trunk leans a little downhill, the way the cold air drains in the night. Its roots grip the slope like a hand on a railing.","Tied to the young tree's sacking with string, a page:",{l:"We planted a plum. A small one, because the small ones root deep. Amiya asked why trees grow so slow. I said so they can watch us."}],c:[["Plant the small one","arc_plant2"]]},
 arc_plantask:{art:'arc_orchard',t:["You feel foolish. You crouch and ask the little tree, out loud, where it wants to go.","Nothing answers. But down here you notice what you'd missed standing: the hole is in the one place along the row where the ground stays dark and damp, where the slope pauses to rest.","Someone asked before you did.",{v:"Asking is mostly listening with your hands open."}],c:[["Plant it there","arc_plant2"]]},
 arc_plant1:{art:'arc_orchard',t:["You drop it in and shovel the soil back fast. The tree leans. You push it straight; it leans again.","When you pull it up to look, the roots are bunched in a fist at the bottom of the hole, the way they came out of the sacking.",{v:"What did it need that you didn't give it?"}],c:[["Lift it and begin again","arc_plant2",way('try')]]},
 arc_plant2:{art:'arc_orchard',fx:s=>s.arc_plum=1,t:["This time you look first. The roots want to spread, not curl, so you fan them over a little mound of soil in the bottom of the hole, like fingers resting on a table.","You set it no deeper than it grew before. You can see the line on its stem where the old ground came to.","Soil back in, crumbled by hand. Water, to settle the soil around the roots, so the ground holds it instead of you.",{e:"Plant small: small trees root deep. Spread the roots, keep the stem at the depth it grew, water it in. Wrap young trunks in hardware cloth before winter."},"When you stand, the bees haven't noticed anything. The ground has. Something settled."],
  c:[["Lie down under the old trees","arc_bloom",way('sit')],["Look in the seed jar on the bench","arc_seed"],h2()]},
 arc_seed:{art:'arc_orchard',t:["Behind the oldest seed jar on the bench, a slip of paper in a woman's hand:",{l:"Plant some. Save some. Never all of either."},"The jar is full of plum stones, dried, each one a small closed door.",{e:"Wild plum fruits in August. Use the fruit only. Never eat the seeds or crack the pits."},{v:"A whole tree is folded up in every one of them."}],c:[["Go into the stone","arc_ms0",s=>s.zo=[190,760]],h2()]},
 arc_bloom:{art:'arc_orchard',t:["You lie down under the oldest tree. The humming is everywhere, so thick it sounds like the tree itself thinking.","Petals come down one at a time, unhurried. One lands on your lip. After a while you stop brushing them off.","There is the hum, and the white, and the slow fall, and somewhere in it a body lying on the ground. The tree has done this every spring with no one under it. It doesn't need you here and it doesn't mind you here, and lying in that is like lying in warm water.",{v:"You don't have to earn a place under a tree."}],c:[h2()]},
 /* inside a plum stone */
 arc_ms0:{art:'arc_mseed',hid:1,where:'Inside the stone',t:["You hold a plum stone to your eye and keep looking, and the stone opens the way a dark room opens when your eyes get used to it.","Inside the hard shell, folded in on itself like a sleeper: a whole tree. Two pale leaves pressed together. A root tucked under like a foot. A store of food to last until the light.",{v:"It doesn't know it's a tree yet. It knows how to wait."}],c:[["Learn what it waits for","arc_ms1"],["Be the waiting","arc_ms2"]]},
 arc_ms1:{art:'arc_mseed',hid:1,d:1,t:["It waits for winter. Not to survive it: to be told by it. Wet and cold, a long time of it, softening the shell, and some slow chemistry in the seed counting the cold until it has been enough.","Only then, when the ground warms, does the root push out and turn downward, the way water turns downhill. It never has to be shown which way is down.",{v:"Some doors only open after a winter."}],c:[RISE('arc_seedup')]},
 arc_ms2:{art:'arc_mseed',hid:1,d:2,t:["You stop being the one who looks. You fold. Knees to chest, then smaller, then smaller than that, until you are two leaves pressed together in the dark, and a root, and patience.","There is no hurry in here. No tree yet, and no person. Only the thing that could become either, holding still the way a held breath holds a whole song.","Far above, a cold is coming. You aren't afraid of it. It's the thing you have been waiting for.",{v:"You were a tree once, folded small. You still are."}],c:[RISE('arc_seedup')]},
 arc_seedup:{art:'arc_orchard',t:["You blink. A stone in your palm, small and brown and ordinary. You put it back in the jar with the others, carefully: a closed door you know the inside of now.","Out in the orchard the bees go on working the blossom. Somewhere in all that hum, next year's stones are already being made."],c:[h2()]},
 /* the north field, and the one in the long coat */
 arc_north:{art:'arc_north',coat:1,where:'The north field',t:["The north field lies grey with dew. The bales are still there, and the post where the bow hung.","And at the far end, half in the mist, someone is standing. Tall. A long coat. Not moving.",{v:"Do you go out to them?"}],c:[["Wave","arc_wave",way('ask')],["Walk toward them","arc_walk",way('try')],["Stand still and watch","arc_nwatch",way('watch')]]},
 arc_wave:{art:'arc_north',coat:1,t:["You lift your hand. For a long moment, nothing. Then the figure lifts a hand back, slowly, the way you wave to someone you have waited for a long time and were afraid wouldn't come.","Even from here, you can see the shoulders drop. Relief.","The mist moves across the field. When it clears, the far end is empty."],c:[["Go and look where they stood","arc_coatpage"]]},
 arc_walk:{art:'arc_north',coat:1,t:["You walk. The dew soaks your legs to the knee. The figure doesn't come closer, and doesn't go farther away, the way the far side of a dream doesn't.","When you reach the end of the field there is no one. Only a patch of flattened grass, the shape of two boots, facing the house."],c:[["Look around","arc_coatpage"]]},
 arc_nwatch:{art:'arc_north',coat:1,t:["You stand still. So does it.","The longer you look, the less sure you are what you're looking at, or whether it is looking at you, or at the house behind you, or at something behind the house that hasn't happened yet.","The sun touches the field. The mist lifts. It's gone."],c:[["Go and look where it stood","arc_coatpage"]]},
 arc_coatpage:{art:'arc_north',stag:1,t:["Wedged in a crack of the old post, a folded page in the journal's hand. It's written like a conversation, both sides in the same pencil:",{l:"Me: There's someone in the north field at dawn. Long coat. Just standing."},{l:"You: Did you go out to him?"},{l:"Me: He waved. I waved back. He looked so relieved."},{l:"You: Who was it?"},{l:"Me: Ask me in a year."},"When you look up, at the tree line: something pale. The stag, watching you read."],
  c:s=>s.butch&&s.stag!='taken'?[["Reach for the bow on the post","arc_stagdraw"],["Stay","arc_stagstay"]]:[["Stay","arc_stagstay",way('sit')],["Soften your eyes","arc_stagsoft",way('feel')]]},
 arc_stagdraw:{art:'arc_north',stag:1,t:["You reach for the bow. You know what comes after now; the cool shed taught you. Your hands are steady.","But it is spring. Its coat is ragged from the winter, its ribs show, and in the trees behind it something smaller moves, all legs.","Your arms lower on their own.",{v:"The shed taught you how. The field teaches you when."}],c:[["Stay","arc_stagstay"]]},
 arc_stagstay:{art:'arc_north',stag:1,t:["You stay. It stays. Neither of you is waiting for anything.","Dew soaks through your knees. A blackbird starts up in the hedge and stops. Your breath and the stag's breath go up into the same cold air.","A long time, or not long. Then it lowers its head and eats, as if you were a tree.",{v:"Staying is a way of saying yes without reaching."}],c:[h2()]},
 arc_stagsoft:{art:'arc_north',stag:1,t:["You let your eyes go soft, the way you look at a fire, at no one thing. The whole field comes in at once: the stag, the mist, the post, your own breath smoking.","Nothing is in the middle. Nothing is at the edge.",{v:"When nothing is in the middle, nothing is left out."}],c:[h2()]},
 /* evening */
 arc_eve2:{art:'arc_dawn',eve:1,bed:'arc_dusk',where:'The first evening',fx:addMark('hand'),t:s=>[["The first day goes down behind the ridge. You don't know what time it is. Nothing here has asked you.",s.arc_plum?"Somewhere below the house a small tree is drinking in the dark.":"",s.arc_card?"In the little room, a blank card is pinned in late spring.":""].filter(Boolean).join(" "),"When you go in, there is a drawing slid under the door. A girl holding her hand out flat to a goat, nothing in it, and the goat sniffing it. Blossoms on the tree behind them, pink scribbles. In the corner, very carefully, an open hand. Under it:",{l:"JUNIPER SAYS YES IF YOU ASK."},"On the back: 1.",{v:"You started by asking. That's a good place to start."}],c:[["Sleep","arc_end2"]]},
 arc_end2:card('arc_ch2',["Chapter Two ends here.","Spring goes on without you while you sleep. It doesn't need watching to happen. It likes it, though."],'hand')
};

/* ================= Chapter Three: Long Light (summer: listen) ================= */
const ch3={
 arc_sum:{art:'arc_summer',where:'High summer',t:s=>{const t=s.arc_t||0;
   if(!t)return ["You wake into summer. Not the next morning: the season has turned while you were busy, the way it does.",(s.arc_plum?"The plum you planted has leaves now, a handful, very green. ":"")+"The grass is to your knees and gold at the tips. The ditch is running full with snowmelt from the high country, and everything is talking at once: insects, birds, water, the barn roof ticking in the heat.",mem(s),{v:"So much is speaking. Which voice will you follow?"}].filter(Boolean);
   return [["Noon. The shadows have crawled under things to hide.","The heat stands on the field like an animal that won't move. The swallows fly low.","The light goes long and amber. Over the ridge in the west, the sky is building something."][Math.min(t-1,2)],t==2?mem(s,1):'',{v:"Where now?"}].filter(Boolean)},
  c:hubC([['The tall grass behind the house','arc_grass'],['Down to where the ditch goes','arc_river'],['The drying screen by the barn','arc_screen']],["Watch the sky in the west","arc_storm0"])},
 arc_grass:{art:'arc_grass',where:'The tall grass',t:["Behind the house the grass is taller than it looks from the path. You wade in and it closes behind you like water.","At the edge, on a stone, someone has left a pair of small shoes, neatly, side by side, the way a child leaves them when she's been told to and has decided to anyway.",{v:"Shoes on, or off?"}],c:[["Take yours off","arc_feet",way('feel')],["Lie down and put your ear to the ground","arc_ear",way('sit')]]},
 arc_feet:{art:'arc_grass',t:["The ground is warm on top and cool a finger deep. Stubble, a stone, the soft give of an ant hill. You step around it. The ants are busy, and they aren't late.","Your feet start telling you things your eyes didn't: where the ground is packed from walking, where it's loose, where it's damp because the ditch seeps under it all the way from the gate.",{e:"Watch a year before doing anything permanent: wind, where water runs and pools, shade, where plants thrive. Walk it after rain."}],c:[["Lie down","arc_ear",way('sit')],h3()]},
 arc_ear:{art:'arc_grass',t:["You lie down and put your ear to the earth. At first, only your own heart, loud.","Then under it, very faint: a ticking, a shifting. Roots. Something small digging. Water moving.","And far off, through the ground, a soft thud, thud. Something walking. Something large.",{v:"Listen until you can't tell what is listening."}],c:[["Go down with the sound","arc_mr0",s=>s.zo=[800,820]],["Lift your head and look","arc_deer"]]},
 arc_deer:{art:'arc_grass',deer:1,t:["You lift your head. Far off at the edge of the field, a deer, small with distance, walking. You heard it long before you saw it.","You remember a drawing you haven't seen yet, the way you sometimes remember things here: a deer, very carefully, every leg, walking past a tall brown shape with leaves on its head and two eyes shut."],c:[["Be a tree","arc_tree",way('sit')],h3()]},
 arc_tree:{art:'arc_grass',deer:2,t:["You stand, slowly. You stop being someone who wants to see a deer. Your arms get heavy. Your eyes half close. The wind moves you a little and you let it.","The deer comes on, grazing, closer than any animal has ever come to you. Close enough that you hear it tearing the grass, and its breath.","It doesn't see you. You aren't hiding. You're just not in the way.",{v:"Being still isn't the same as being gone."}],c:[h3()]},
 /* down among the roots */
 arc_mr0:{art:'arc_mroots',hid:1,where:'Under the field',t:["You let the sound pull you down, through the warm crust, past roots like ropes, into the dark where the threads are.","Golden threads everywhere, finer than hair, running root to root. The thud of the deer comes through them as a shiver, passed along: tree to grass to tree.","Something you read, or will read, in a woman's hand:",{l:"Under the whole forest, one root talking to the next. We thought we were three people. The soil never did."}],c:[["Learn what passes along it","arc_mr1"],["Be the thread","arc_mr2"]]},
 arc_mr1:{art:'arc_mroots',hid:1,d:1,t:["It is a trade. The threads reach into gaps no root could fit and carry back water, and what the plants can't get alone. The plants pay in sugar they made out of light.","One net, under the field and the orchard and the woods, joining what looks separate from above. A plum you planted in spring is in it now. So is the old tree you lay under.",{v:"Nothing out here is only itself."}],c:[RISE('arc_grassup')]},
 arc_mr2:{art:'arc_mroots',hid:1,d:2,t:["You are a thread. Sugar comes one way through you and water the other. At one end, a plum tree. At the other, a deer's footstep, still arriving.","You are not between them. You are what both of them are doing.","And all along you, everywhere at once, the field is listening. Not to anything. Just listening, the way water is wet.",{v:"Who is listening, when the whole field is?"}],c:[RISE('arc_grassup')]},
 arc_grassup:{art:'arc_grass',t:["You lift your head. Grass in your hair, the print of stalks on your cheek, a beetle walking the back of your hand as if it were a road.","The field is just a field. It is also not.","When you stand, the grass you lay in rises behind you, stalk by stalk, until there's no sign you were there."],c:[h3()]},
 /* where the ditch goes */
 arc_river:{art:'arc_river',where:'The river',t:["You follow the ditch downhill, past everything you know, until it slips out under the last fence and goes wide and slow and gives itself to the river at the bottom of the land.","Cottonwoods lean over the water. On the fence post, a crayon drawing in a jar lid, gone soft with weather.",{v:"Do you go in?"}],c:[["Cross at the shallows","arc_ford"],["Sit on the bank and listen","arc_rlisten",way('sit')],["Look for the somebody in the drawing","arc_somebody",way('watch')]]},
 arc_ford:{art:'arc_river',t:["A row of flat stones crosses at the wide place, where the river spreads out and goes shallow and talks over gravel. Upstream, where it narrows, it goes quiet and dark and fast.","Scratched into the first flat stone, so you'd see it before you stepped:",{l:"Under the water, it was the quietest I have ever been. I came back because there was bread to bake. Use the ford. I mean it."},"You use the ford. The water pulls at your ankles, cold, insistent, and lets you go."],c:[["Stand in the middle and feel it go past","arc_rmid",way('feel')],h3()]},
 arc_rmid:{art:'arc_river',t:["You stand mid-river with the water going through your legs. The same water never touches you twice. You can't hold any of it, and after a while you stop trying.","Then you are not standing in the river. You are a place the river goes around, the way it goes around a stone. And the stone is part of the river's shape. And so are you.","A child's sentence comes back to you, from the post:",{l:"The river is always leaving and it's always here. Like Papa."}],c:[h3()]},
 arc_rlisten:{art:'arc_river',t:["You sit on the bank. The river says the same thing over and over and never once the same way.","A fish holds still in the current, working just hard enough to stay where it is. You watch it so long you start doing it too: just enough, and no more.",{v:"Listening is not waiting for your turn to talk."}],c:[h3()]},
 arc_somebody:{art:'arc_river',t:["In the drawing, the river goes wide and wiggly, a big grey fish swims in it, and a tall someone with no face stands waving.","You look. Downstream, in the wide place, a big grey fish holds in the current. On the far bank, a heron stands up out of the reeds, tall and faceless against the light, and opens its slow wings once.","You laugh out loud. The heron doesn't mind.",{v:"Somebody is always down there. Today it's you."}],c:[h3()]},
 /* the drying screen */
 arc_screen:{art:'arc_screen',where:'Behind the barn',t:["Behind the barn, in full sun, a screened frame on legs: a dark back, a clear cover, herbs laid out on it and a few rings of last year's apple gone leathery and sweet.",{e:"Get the moisture below 10% and microbes stop. A solar dryer (screened frame, dark back, clear cover) reaches 120-140°F."},"On the barn wall, a long roll of cloth in its ties, and a board with something carved in it."],c:[["Lift the cheesecloth","arc_th7"],["Unroll the cloth on the wall","arc_hailcloth"]]},
 arc_th7:{art:'arc_screen',t:["Under the cheesecloth, a note, flattened and dried like everything else here:",{l:"THE LAST WEEK OF SUMMER, SOMETHING PALE STOOD AT THE FAR END OF THE NORTH FIELD. I HAD AN ARROW ON THE STRING BEFORE I'D EVEN SEEN IT PROPERLY. IT WAITED, VERY PATIENT, UNTIL I WAS ASHAMED OF THAT."},{v:"It waited. Things here often do."}],c:[["Unroll the cloth","arc_hailcloth"],h3()]},
 arc_hailcloth:{art:'arc_screen',t:["Rolled inside the cloth, a page:",{l:"Aja said put up the hail cloth. I said the land will tell us when. I said watching was enough. I said a lot of things. The land told us, in July, in about ten minutes. I sat in the shredded tomatoes for an hour. Aja sat next to me and didn't say a word, which was worse. Watching is not the same as doing nothing. Now the cloth goes up in June."},"It's past June.",{v:"Do you put it up?"}],c:[["Put it up now","arc_cloth",way('try')],["The sky is clear. Leave it.","arc_cloth0"]]},
 arc_cloth:{art:'arc_screen',fx:s=>s.arc_cloth=1,t:["It's a job for two and you are one, so it takes a long time and some language you won't write down.","Posts along the beds. The cloth over, tied off at each post: slack enough to shed the weight of what falls, taut enough not to flap itself to rags. You work it out with your hands, one wrong knot at a time.","When it's up, the garden looks like it is holding its breath under a veil.",{v:"Not because you're afraid. Because you were told, and you listened."}],c:[h3()]},
 arc_cloth0:{art:'arc_screen',t:["You leave it. The sky is blue to every edge. A swallow goes over, low. Then another, lower.","Only after you've walked away do you hear it: you said it the way he said it in the note."],c:[h3()]},
 /* the storm */
 arc_storm0:{art:'arc_storm',st:0,bed:'arc_still',where:'The storm',t:["In the west, over the ridge, the sky has gone the colour of a bruise. The air has stopped moving. The birds have stopped. Even the insects.","The goat, somewhere, calls once and goes quiet.",{v:"What do you feel?"}],c:[["Afraid","arc_storm1",s=>s.arc_af=1],["Nothing yet","arc_storm1",s=>s.arc_af=2],["Curious","arc_storm1",s=>s.arc_af=3]]},
 arc_storm1:{art:'arc_storm',st:1,t:s=>[["Then afraid is what you take into it.","Then nothing is what you take into it, and it fills up fast.","Then curious is what you take into it."][(s.arc_af||2)-1],"Wind first, flattening the grass silver. Then a hiss, then a roar, and white stones the size of peas, then bigger, hammering the roof and the barn and the ground, bouncing knee high.",s.arc_cloth?"Over the beds, the cloth bellies and takes it, and holds.":"In the garden, you can hear it happening: leaves torn, stems snapped, all of it at once.","You notice you are going through it in an order: panic, then curiosity, then something under both of them that you don't have a word for yet."],c:[["Go out when it turns to rain","arc_storm2",way('try')],["Stay in the doorway and watch","arc_storm3",way('watch')]]},
 arc_storm2:{art:'arc_storm',st:1,t:["The hail turns to rain, enormous and warm, and you go out into it. In a breath you are wet to the skin, and there is nothing left to protect.","You stand in the yard with your face up. It's loud. It's only loud.",{v:"Fear came, went all the way through you, and left the door open behind it."}],c:[["Let it pass","arc_storm4"]]},
 arc_storm3:{art:'arc_storm',st:1,t:["You stay in the doorway and watch it. You watch the way you'd watch a fire: not one thing, all of it.","The ground goes white, then grey, then running. Every ditch on the land starts talking at once.",{v:"Watching, all the way through. That's different from looking away."}],c:[["Let it pass","arc_storm4"]]},
 arc_storm4:{art:'arc_storm',st:2,t:s=>["It stops the way it started, all at once. Water running everywhere. The air smells of torn green and stone.",s.arc_cloth?"You lift the edge of the cloth. Under it the tomatoes stand dripping, whole. You stand there longer than you need to.":"The garden is shredded. You sit down in it. Nobody sits next to you, which is worse, and also, you find, survivable.","Stuck to the wet door when you come back, a scrap you're sure wasn't there before:",{l:"Afraid no more, walk into the stormy night."}],c:[["Let the summer end","arc_eve3"]]},
 arc_eve3:{art:'arc_summer',eve:1,bed:'arc_dusk',where:'A summer night',fx:addMark('ring'),t:["The night after the storm is cool and rinsed and full of frogs. The stars come out clean.","Under the door, another drawing. A girl lying in tall grass with her ear on the ground, and far off, very small, a deer. The grass is taller than she is, coloured hard in summer yellow. In the corner, a dot inside a ring. Under it:",{l:"I CAN HEAR THEM COMING."},"On the back: 2.",{v:"You listened. Some of what you heard was you."}],c:[["Sleep","arc_end3"]]},
 arc_end3:card('arc_ch3',["Chapter Three ends here.","Summer goes to seed. The light gets shorter by a few breaths each evening, too slowly to see, the way a child gets taller."],'ring')
};

/* ================= Chapter Four: All the Way Round (fall: let go) ================= */
const ch4={
 arc_fall:{art:'arc_fall',where:'Fall',t:s=>{const t=s.arc_t||0;
   if(!t)return ["You wake to cold. Your breath smokes in the house. The light is thin and gold and comes in sideways.","The cottonwoods along the river have turned. The whole valley smells of apples and woodsmoke, and of something underneath both, sweet and brown: leaves becoming ground.",mem(s),{v:"Everything is letting go now. Will you?"}].filter(Boolean);
   return [["Geese go over, high, calling, in a long loose line that keeps rearranging itself.","The wind picks up. Leaves come off the cottonwoods in handfuls and go sideways across the yard like birds.","The sun is low already. The shadows are three times as long as the things that cast them."][Math.min(t-1,2)],t==2?mem(s,1):'',{v:"Where now?"}].filter(Boolean)},
  c:hubC([['The old apple trees','arc_apples'],['The kite hill','arc_kite'],['The woodpile','arc_wood'],['The north field','arc_n4']],["Let the leaves come down","arc_eve4"])},
 arc_apples:{art:'arc_apples',where:'The apple trees',t:["The old trees are bowed with apples. Windfalls in the grass, wasps in the windfalls. A ladder leans in the biggest tree, and baskets wait beneath it.","Tucked in among the ripe apples in the first basket, a page:",{l:"Whoever you are, it's your turn. Don't be afraid. Or be afraid, and come anyway. The apples are ripe."},{v:"How much do you take?"}],c:[["All of it. Winter is coming.","arc_pickall",way('try')],["Some. Leave some.","arc_picksome",way('feel')],["First, see who else is eating","arc_pickwatch",way('watch')]]},
 arc_pickall:{art:'arc_apples',t:["You strip the first tree, then the second. The baskets fill. Your shoulders burn. It feels like being ready.","At the foot of the oldest tree, under a flat stone, a jar with a note:",{l:"OUR FIRST AUGUST WE PICKED THE OLD TREES BARE, EVERY LAST ONE. THAT WINTER THE WAXWINGS NEVER CAME, AND IN MARCH THERE WERE CLAW MARKS ON THE CELLAR DOOR. AMIYA SAID THE TREES WERE SAD. I'M NOT SURE SHE WAS WRONG."},"You look at your full baskets, and the bare branches. You leave the third tree as it is."],c:[["Carry them down","arc_pick2"]]},
 arc_picksome:{art:'arc_apples',t:["Some. You take what you can reach from the ladder and leave the high ones for the birds, and the windfalls for whoever comes in the night.","It's harder than it sounds. Your hands keep reaching for one more.",{v:"Never all of either. You've heard that before somewhere."}],c:[["Carry them down","arc_pick2"]]},
 arc_pickwatch:{art:'arc_apples',t:["You stand still under the trees and look. Waxwings in the high branches, sleek as if they'd been painted. Wasps drunk in a windfall. Deer tracks in the soft ground. And on the trunk of the oldest tree, higher than your head, five long scratches in the bark.","Pinned to the ladder:",{l:"Plant enough for everyone. Everyone includes the bear. I don't love it. I'm learning to love not loving it."}],c:[["Pick, and leave some","arc_pick2",way('feel')]]},
 arc_pick2:{art:'arc_apples',fx:s=>s.arc_apples=1,t:["You carry them down to the cool of the cellar, handling each one like an egg. A bruise spreads; one bad apple really does go through a bin.",{e:"Apples and pears keep longest: 32-35°F, humid, 2-6 months. Keep apples away from other produce: their ethylene spoils it. Check monthly."},{v:"Ripe things don't ask to be held. They ask to be let go of, carefully."}],c:[["Bite one","arc_bite"],["Follow a windfall down into the grass","arc_ma0",s=>s.zo=[1000,820]],h4()]},
 arc_bite:{art:'arc_apples',t:["Cold, sour, sweet, loud. Juice down your wrist.","This was a blossom in spring, while you were planting a plum a few trees down. You were here for the whole of it. You weren't watching, and it happened anyway, all the way to this."],c:[h4()]},
 /* into a windfall */
 arc_ma0:{art:'arc_mapple',hid:1,where:'Inside the windfall',t:["You crouch by a windfall, one bite out of it, and look until looking turns into going in.","Brown spreads out from the bruise like a slow sunset. Inside, the flesh is softening, sweetening, giving way. Threads of white mould, bright as frost, are walking into it. Things too small to name are drinking.","Folded into a jar lid on the basket ledge, you'd read it, earlier, without understanding:",{l:"THE GOATS WASTE HALF THEIR HAY. THE HENS SCRATCH THE REST INTO THE MUD. AMIYA ASKED WHERE IT ALL GOES WHEN IT ROTS. I SAID: INTO EVERYTHING ELSE. SHE ASKED WHERE THAT IS."}],c:[["Learn where","arc_ma1"],["Go with it","arc_ma2"]]},
 arc_ma1:{art:'arc_mapple',hid:1,d:1,t:["Sugar into the mould and the yeasts and the bacteria. Them into the worms that come at night. The worms into the dark crumb of the soil. The soil into the roots of this tree, which will make next spring's blossom out of this fall's apple.","Nothing in it is wasted, and nothing in it is in a hurry.",{l:"Nothing leaves this place. It just changes clothes."}],c:[RISE('arc_appleup')]},
 arc_ma2:{art:'arc_mapple',hid:1,d:2,t:["You stop holding the shape of an apple. It's easier than holding it.","Your edges go soft and sweet and full of guests. You are being eaten and it doesn't hurt. It feels like being needed.","Into the worm. Into the crumb. Into a root hair drinking. Up, slowly, through the long wood of the trunk, toward a bud already folded and waiting.","Into everything else. You try to point at where that is, and you can't, because you'd be pointing at yourself.",{v:"Nothing is lost here. It's just being finished."}],c:[RISE('arc_appleup')]},
 arc_appleup:{art:'arc_apples',t:["You come up out of the apple the way you come up out of sleep. Grass under your knees. Cold air on your face.","The windfall lies in front of you, a wasp already at the bruise.","You leave it exactly where it is. It's busy becoming everything else."],c:[h4()]},
 /* the kite hill */
 arc_kite:{art:'arc_kite',where:'The kite hill',t:["On the hill above the orchard the wind never stops. At its foot, a small shed, and hanging on a nail inside: a red kite, patched in three places, its string wound on a stick.","Pinned beside it, a drawing: a red kite very high, with no string at all, and three stick people on a hill with their arms up, and one hand drawn very big, open, with nothing in it."],c:[["Fly it","arc_kfly",way('try')],h4("Leave it on its nail")]},
 arc_kfly:{art:'arc_kite',kf:1,t:["The wind takes it out of your hands before you're ready. It dives. You pull. It dives harder. You pull harder. It hits the grass.","You try again, and this time when it pulls, you let out string. It climbs. The less you hold, the higher it goes. That's the whole trick, and it isn't easy at all.",{v:"How far do you let it go?"}],c:[["Hold on. Keep it.","arc_khold"],["All the way. Open your hand.","arc_klet",way('feel')]]},
 arc_khold:{art:'arc_kite',kf:1,fx:s=>s.arc_kite='kept',t:["You keep it. It flies, tugging, a red heartbeat on a thread. It's lovely. Your arm aches.","When the wind drops you wind it in and hang it back on its nail, and something in you is a little sorry and a little relieved.",{v:"Both are allowed. Holding is allowed."}],c:[h4()]},
 arc_klet:{art:'arc_kite',kf:2,fx:s=>s.arc_kite='free',t:["You open your hand. The stick goes, the string goes, and the kite climbs, free, smaller, red, a dot, gone over the ridge.","Your hand is still open. It feels enormous. Empty, and enormous.","On the shed wall, one more page you hadn't seen, a conversation in one hand:",{l:"Me: Amiya got her hand stuck in the pickle crock today. Screamed the house down."},{l:"You: How did she get it out?"},{l:"Me: She let go of the pickle."},{l:"You: That's it?"},{l:"Me: That's all of it. Took me forty years."}],c:[h4()]},
 /* the woodpile */
 arc_wood:{art:'arc_wood',where:'The woodpile',t:["Behind the house, the woodpile: last year's wood split and stacked bark up, and this year's still in rounds, in a heap. A splitting maul stands in the chopping block.","Over the stack, a plank with burned letters:",{l:"The most productive thing you can do in winter is rest."},"It isn't winter yet.",{v:"The maul is heavy and the round is patient. How will you meet it?"}],c:[["Swing hard","arc_swing",way('try')],["Read the wood first","arc_readwood",way('watch')],["Ask the wood where it wants to open","arc_askwood",way('ask')]]},
 arc_swing:{art:'arc_wood',t:["You set a round on the block and swing as hard as you can. The maul hits a knot and bounces sideways and nearly takes your shin. Your hands ring.","The round sits there, whole, with a dent in it, patient as a stone. You stand over it breathing hard. Your hands sting all the way up to the elbows."],c:[["Look at it properly","arc_readwood",way('watch')]]},
 arc_askwood:{art:'arc_wood',t:["You put your palm flat on the face of a round. Rough, cool. Under your hand, cracks run out from the dark heart to the bark like the spokes of a wheel.","It already has its lines. It has been opening along them, slowly, ever since it was cut."],c:s=>[["Split along them","arc_split"]].concat((s.been||[]).includes('deep_gr0')?[]:[["Follow one crack in","deep_gr0",s=>s.zo=[800,600]]])},
 arc_readwood:{art:'arc_wood',t:["The end of a round tells you everything if you look: dark heart, pale rings, checks already running out from the middle. Knots where branches were, where the grain twists and won't give.","You turn the round so a check faces you, away from the knot."],c:[["Split it","arc_split"]]},
 arc_split:{art:'arc_wood',fx:s=>s.arc_wood=1,t:["You lift the maul and let its own weight do the falling. You only guide it. It goes through with a sound like a door opening.",{e:"Dry wood, never green, never treated. Dead standing wood is usually ready here; green wood wants 1-2 years. Hardwood (oak, fruit woods, apple) burns hotter and longer."},"By the twentieth round you've stopped deciding to swing. There is lifting, and falling, and wood opening.",{v:"The maul falls. You only lift it."}],c:[["Stack it","arc_stack"],h4()]},
 arc_stack:{art:'arc_wood',t:["Bark up, so the rain runs off. A little air between the rows, so the wind can get in. A year from now someone will burn this. Maybe you.","Tucked in the oldest row, a page in a different hand from the journal:",{l:"People have gotten ready for winter here for a very long time. I'm just the newest one."}],c:[h4()]},
 /* the north field in fall */
 arc_n4:{art:'arc_north',stag:1,where:'The north field',t:s=>["The north field is stubble now, gold and grey. The bow hangs on its post, the string slack.","Carved small into the backstop post, where the pale one stood in the note:",{l:"OUR FIRST WALL CRACKED IN ITS FIRST FROST, TOP TO BOTTOM. I BUILT IT FROM WHATEVER WAS UNDER MY BOOTS AND NEVER ASKED THE EARTH WHAT IT WAS MADE OF. AJA SAYS EARTH WILL TELL YOU, IF YOU LET IT SETTLE."},"And at the far end of the field, fat with the summer, its neck thick, its antlers clean: the stag.",s.butch?{v:"It's the season for it. You know what comes after. What do your hands want?"}:{v:"What do your hands want?"}],
  c:s=>s.butch&&s.stag!='taken'?[["Take the bow from the post","arc_n4draw"],["Soften","arc_n4soft",way('feel')],["Release","arc_n4rel"]]:[["Soften","arc_n4soft",way('feel')],["Release","arc_n4rel"]]},
 arc_n4draw:{art:'arc_north',stag:1,t:["You take it down and string it. You nock an arrow and draw. The stag lifts its head and looks at you down the whole length of the arrow, and this time your arms don't shake.",{v:"If you take it, take all of it: the meat, the hide, the long night's work, the thanks."}],c:[["Release the arrow","arc_n4take"],["Lower the bow","arc_n4soft"]]},
 arc_n4take:{art:'arc_north',fx:s=>s.stag='taken',t:["It is clean. The stag takes a few steps and kneels in the stubble as if it had decided to, and lies down.","You go to it and put your hand on its neck. You say thank you, out loud, and it doesn't feel foolish at all. Then the long work, in the cool shed, the way you learned it, until it's done.","Folded into the butcher's apron on its hook:",{l:"I cried at the table. Amiya said, \"That's the circle.\" She was three. I'm still catching up to her."}],c:[h4()]},
 arc_n4soft:{art:'arc_north',stag:1,t:["You soften. Shoulders, jaw, eyes. The stag goes back to grazing.","The want is still in you, and you let it be there without doing what it says. It's a strange thing to hold: wanting, and not taking, and not hating the wanting."],c:[h4()]},
 arc_n4rel:{art:'arc_north',stag:1,fx:s=>s.arc_rel=1,t:["Release. Not the arrow.","You take the bow down from its post, unstring it, and lay it across a bale. The stag watches you do it.","Then it turns and walks back into the trees, not running."],c:[h4()]},
 arc_eve4:{art:'arc_fall',eve:1,bed:'arc_dusk',where:'A fall evening',fx:addMark('circle'),t:s=>[["The leaves come down all night. In the morning the trees will be lighter by a whole summer.",s.arc_kite=='free'?"Somewhere past the ridge, a red kite is lying in a field, or still flying.":"",s.arc_wood?"The woodpile is taller than it was.":""].filter(Boolean).join(" "),"Under the door, the third drawing: a girl on a hill letting go of a kite's string, the string going up in a loop, apples red on the tree behind her. In the corner, a circle. Under it:",{l:"LET IT GO ALL THE WAY ROUND."},"On the back: 3."],c:[["Sleep","arc_end4"]]},
 arc_end4:card('arc_ch4',["Chapter Four ends here.","The last leaf on the plum lets go in the night. Nobody sees it go. It goes anyway."],'circle')
};

/* ================= Chapter Five: Staying In (winter: stay) ================= */
const ch5={
 arc_win:{art:'arc_winter',where:'Winter',t:s=>{const t=s.arc_t||0;
   if(!t)return ["Snow. You knew it was coming by the quiet before it. Now the whole land is white and soft-edged, the sky is the same white, and the only colours left are the barn and the smoke.","Your steps squeak. Your breath hangs. Even the ditch is quiet, talking to itself under the ice.",mem(s),{v:"Nothing needs you to hurry now. Can you bear that?"}].filter(Boolean);
   return [["The snow has stopped. Everything is so still you can hear the barn breathing.","Blue shadows. A crow goes over, its wingbeats loud in the cold.","It's getting dark already, in the middle of the afternoon. The window glows."][Math.min(t-1,2)],t==2?mem(s,1):'',{v:"Where now?"}].filter(Boolean)},
  c:hubC([['The window seat','arc_window'],['The long table','arc_table'],['The north field in the snow','arc_n5'],['The back of the cellar, past the bins','arc_bins',s=>(s.arc_d||[]).length>=1]],["Let the year turn","arc_eve5"])},
 arc_window:{art:'arc_window',cat:1,where:'The window seat',t:["The window seat in the house is deep as a bed, with the stove at your back. Outside the snow comes down in big slow pieces, and the grey cat is already there, in the warm place, as if she'd been saving it.","Tucked in the cushion, a scrap:",{l:"Greatest teacher on this homestead, and she has never once read a book. Thank you, Master Bigu."},{v:"A whole day, and nothing that needs doing. What will you do with it?"}],c:[["Nothing. On purpose.","arc_nothing",way('sit')],["Watch one snowflake","arc_msn0",s=>s.zo=[900,330]],["Feed the stove","arc_stove5"]]},
 arc_nothing:{art:'arc_window',cat:2,t:["At first your hands want a job. Then your head gives them one: counting. Wood. Jars. Days to spring. What went wrong this year. The counting is loud.","You don't argue with it. You just stay. After a while it gets smaller, like a radio in another room.","The cat climbs onto your legs and turns around three times and lies down. That settles it.",{l:"I did nothing, which took enormous effort. By Thursday something else had solved it. Observation, not reaction. I'm getting less bad."},{v:"The land is resting under all that snow. You're allowed to be land."}],c:[h5()]},
 arc_stove5:{art:'arc_window',cat:1,t:["Small dry wood, a hot fire, then close it down and let the iron and the earth walls hold it. The heat goes into everything slowly, the way a person warms who has been cold a long time.","Chalked on the stovepipe:",{l:"Don't let the heat leave until it's given you everything it has."}],c:[h5()]},
 arc_msn0:{art:'arc_msnow',hid:1,where:'One snowflake',t:["You pick one flake out of all of them and follow it down past the glass, and then you are close enough to see its arms.","Each arm branched, each branch branched again, clear as glass, every arm matching the others and none of it like any flake that has ever fallen.",{v:"It fell a long way to be this. It will be water by spring."}],c:[["Learn how it grew","arc_msn1"],["Fall with it","arc_msn2"]]},
 arc_msn1:{art:'arc_msnow',hid:1,d:1,t:["It grew falling. A speck of dust high in a cloud, and water freezing onto it out of the cold air, arm by arm.","Every arm felt the same cold and the same wet at the same moment, so they grew alike. No plan. Only the weather it fell through, written down in ice.",{v:"Everything here is a record of what it went through. So are you."}],c:[RISE('arc_winup')]},
 arc_msn2:{art:'arc_msnow',hid:1,d:2,t:["You fall. Slowly, turning, almost no weight. Every bit of cold and wet you pass through, you become. You aren't making your shape. Your shape is what happens to you, and it is beautiful, and you are not in charge of it.","Then the ground. A soft landing among millions like you. Nobody is any particular flake now. There is snow, lying still, holding the warmth of the earth under it the way a blanket holds a sleeper.",{v:"Snow only stays. It keeps a whole field alive doing it."}],c:[RISE('arc_winup')]},
 arc_winup:{art:'arc_window',cat:2,t:["The window. The stove at your back, ticking. The cat has moved onto your lap, and you don't remember her arriving.","Outside, the snow goes on doing the only thing it does.","You don't get up for a long time. Nothing needs you to."],c:[h5()]},
 /* the long table, and the voices */
 arc_table:{art:'arc_table',where:'The long table',t:["The long table, scrubbed pale. In its drawer, a tin of letters tied with string, and a drawing.","Cut into the table's edge with a knife, small:",{l:"Twelve at the table, one pot, and nobody asked what anybody used to be."},{v:"Which do you read?"}],c:[["The neighbours' letters","arc_voices",way('ask')],["The drawing of the table","arc_four"],["The letter with no name","arc_martin"]]},
 arc_voices:{art:'arc_table',t:["In a looping hand on lined paper:",{l:"Nice people. Strange people. Wouldn't take a check for eggs, only a trade. Ask him a simple question, you'd get a story about a tomato. When the lights went out, the valley went to the shelter. They didn't. Faith or foolishness; seventy years haven't taught me the difference. Fattest goats in the county, though."},"Signed Hal, from the next place over. And under it, in shaky pencil, from someone called Walt, who farmed here before:",{l:"The one thing I know: listen to the person who wants to stay."}],c:[["The letter with no name","arc_martin"],h5()]},
 arc_martin:{art:'arc_table',t:["Unsigned, typed, the paper creased hard:",{l:"I paid for a weekend of teachings and got a shovel and a riddle. Every question got a question back. They kept saying the answer was already in me. That's dangerous in a quiet way. What if it isn't? What if some of us need someone to just tell us? I hope you find what you came for. I didn't."},"They kept it. They put it in the tin with the others. And under it, in the journal's hand:",{l:"Question everything. This page included. You may hear the truth, whatever it turns out to be for you. Then you can question that too."}],c:[["Sit with that","arc_sitdoubt",way('sit')],h5()]},
 arc_sitdoubt:{art:'arc_table',t:["You sit with it. What if it isn't in you? What if someone should just tell you?","The stove ticks. Nobody here is going to tell you. That's either the hard thing about this place or the gift of it, and you sit long enough to find it doesn't have to be one or the other.",{v:"You don't have to believe any of this. Just keep looking."}],c:[h5()]},
 arc_four:{art:'arc_table',four:1,t:["The long table drawn from above: four plates, three people with round heads, and the fourth chair drawn very lightly, nobody in it yet, just a smile floating where a face would be. Under it:",{l:"FOUR AT THE TABLE. ONE IS NOBODY YET."},"You pull out the fourth chair and sit in it. Across from you, three empty plates.","You are nobody yet. It feels less like being missing and more like being room."],c:[h5()]},
 /* the north field in snow */
 arc_n5:{art:'arc_north',stag:1,where:'The north field',t:s=>["The north field is white and blank. The bales are humps of snow. The post stands up out of it, bare"+(s.arc_rel?", where you left the bow on a bale in the fall, now a soft white line.":"."),"Tracks cross the field: big, split hooves, walking, not running, toward the trees. And there at the edge, its breath going up in slow clouds: the stag.",{v:"There is only one thing left to do here."}],c:[["Release","arc_n5rel"]]},
 arc_n5rel:{art:'arc_north',stag:1,t:["You release. There's nothing in your hands to let go of, so you let go of the rest: the wanting and the not wanting, and the person who stood in this field at dusk with an arrow and didn't know what came after.","The stag breathes. You breathe. The two clouds go up together and you can't say which one was yours."],c:[h5()]},
 /* past the bins */
 arc_bins:{art:'arc_bins',coat:1,where:'The back of the cellar',t:["Down the cellar steps, past the jars, past the sand bins, to where the lantern light gives out.","Something sits back there. Very still. You can feel it the way you feel someone in a dark room.","Scratched inside a jar lid on the last shelf, with a nail:",{l:"YOU'RE LEARNING THE YEAR. AMIYA WON'T GO PAST THE BINS ANYMORE. SHE SAYS SOMETHING SITS BACK THERE IN THE DARK, VERY STILL. YOSHUA TOOK A LIGHT DOWN TO SHOW HER THERE WAS NOTHING. HE CAME BACK UP QUIET."},{v:"Look once, or twice?"}],c:[["Look twice","arc_twice",way('watch')],["Sit with it in the dark","arc_binsit",way('sit')],h5("Go back up")]},
 arc_binsit:{art:'arc_bins',coat:1,t:["You sit on the cold bottom step. The dark back there doesn't move, and neither do you.","After a while it doesn't feel like something watching you. It feels like something keeping still with you. Two stillnesses. Then, somehow, one."],c:[["Look twice","arc_twice"]]},
 arc_twice:{art:'arc_bins',coat:1,door:1,t:["You look. A coat on a peg: long, heavy, the hem stiff with old mud.","You look again. A coat on a peg. And also the shoulders of someone standing very still, who has waited a long time and would wait longer.","Pinned to the peg:",{l:"Me: Amiya won't go in the cellar. She says there's a man down there."},{l:"You: Is there?"},{l:"Me: My coat. I hung it there so she'd learn to look twice."},{l:"You: Did she?"},{l:"Me: She looked once and saw a coat. I looked twice and saw a man. We're working on it."},"Behind the coat, set into the earth wall, a low door. Very old. No handle on this side."],c:[h5("Go back up, and leave it")]},
 arc_eve5:{art:'arc_winter',eve:1,bed:'arc_dusk',where:'The longest night',fx:addMark('eye'),t:["The longest night. You keep the stove going and you don't count anything.","Under the door, the last drawing: a girl in the window seat, knees up, very still, and snow coming down outside in big blue dots. The stove behind her in orange scribbles. In the corner, an eye. Under it:",{l:"STAYING IN. WATCHING THE SNOW."},"On the back: 4.","You lay all four on the table, side by side. An open hand, a dot in a ring, a circle, an eye. Spring, summer, fall, winter. Ask, listen, let go, stay.","Folded inside the last one, in a child's careful capitals:",{l:"FOR THE NEW ONE. MY LAST GAME HAS NO MARKS. YOU MAKE THEM. UNDER THE HILL."}],c:[["Sleep","arc_end5"]]},
 arc_end5:card('arc_ch5',["Chapter Five ends here.","Under the snow, under the frozen crust, under the dark, the threads go on talking. The plum stone in the jar is counting the cold."],'eye')
};

/* ================= Chapter Six: Under the Hill (the year turns) ================= */
const ch6={
 arc_thaw:{art:'arc_dawn',pre:1,bed:'arc_thawb',where:'The thaw',t:["You wake before light. The snow went soft in the night; you can hear it, a thousand small waters running.","A year. It has been a year. You know it the way you know your own hands.","Across the yard, the cellar door stands open. You didn't leave it open.",{v:"Come down. It's time."}],c:[["Go down","arc_under0"]]},
 arc_under0:{art:'arc_bins',door:2,where:'The low door',t:s=>["Past the jars. Past the bins"+(s.arc_apples?", where your apples sleep in the cold.":".")+" The coat is gone from its peg.","The low door in the earth stands open, and the light that comes out of it is the colour of bread. Over the door, cut in the clay:",{l:"May we be malleable, malleable with our ideas, our ideals, our beliefs, our bodies, our minds, our relationships."},{v:"What are you carrying?"}],c:[["Set everything down at the door","arc_under1",s=>s.arc_set=1],["Go in as you are","arc_under1"]]},
 arc_under1:{art:'arc_under',where:'Under the hill',t:s=>[s.arc_set?"You set it all down: the tools you weren't holding, the year, the person who came up the road in the dark. The door seems wider after.":"You duck under the lintel as you are.","A round room under the hill, warm as bread, lit by nothing you can see. Roots ribbon the ceiling. The walls are drawings and handwriting, three hands. The floor is worn smooth where people sat, often, for a long time.",{v:"It doesn't feel like underground. It feels like the inside of something glad you came."}],c:[["Read the walls","arc_walls",way('watch')],["Sit in the worn place","arc_sit0",way('sit')]]},
 arc_walls:{art:'arc_under',t:s=>["Goats with enormous ears. The pile with a door in it and light coming out. A tall man in a long coat in white crayon, hand up, and under him: HE SAYS HI.","And lower down, in a fourth hand, a hand you know, because it is yours:",{l:"Every drawing on that wall is my year. She drew it before I came. I'm not scared of that anymore."},"You haven't written that. Not yet.","Along the bottom, all of it again in crayon: the family in every place you worked this year, the tree, the river, the woodpile, the snow. At the fire circle, among them, an outline nobody filled in, holding the small girl's hand.",{v:"Who stands there?"}],
  c:[["You","arc_outline",s=>s.arc_who=1],["All of them, and you","arc_outline",s=>s.arc_who=2],["Leave it open","arc_outline",s=>s.arc_who=3]]},
 arc_outline:{art:'arc_under',t:s=>[["There's a blue stub of crayon on the floor. You draw yourself into the outline, holding her hand. When you step back the face is one you know, and also isn't.","You colour the outline in as all of them: tall, round, small, a cat at the feet. It takes all the blue there is. When you step back, everyone in it is holding your hand too.","You trace the outline once in blue and leave the middle empty. Anyone could stand there. You did. Someone will."][(s.arc_who||3)-1]],c:[["Sit in the worn place","arc_sit0",way('sit')]]},
 arc_sit0:{art:'arc_under',t:["You sit where they sat. At once your mind starts counting: jars, wood, days, what you got wrong this year, what you got right, what's next. The counting is loud in here, louder than anything.",{v:"What do you do with it?"}],c:[["Push it away","arc_sit1"],["Listen under it","arc_sit2",way('sit')]]},
 arc_sit1:{art:'arc_under',t:["You push. It clings, the way a thought does when you push it, the way a burr does.","You stop pushing. You breathe out, longer than you breathe in. Then again.","It isn't the counting that has to go. It's the hurry in your breath."],c:[["Listen under it","arc_sit2"]]},
 arc_sit2:{art:'arc_under',t:["Under the counting: roots ticking in the walls. And breathing. Three breaths, a tall one, a round one, a small quick one, all around you in the warm, the way people breathe who've sat somewhere a long time.","Your own breath is the fast one. You let it slow, and slower, until it falls in with theirs. Then you can't tell which of the four is yours.","The counting stops. Not because you stopped it. There's nothing left for it to count."],c:[["Look at the floor","arc_hollows"]]},
 arc_hollows:{art:'arc_under',hol:1,t:s=>["Around the worn floor, cut into the clay where you'd sit, five small hollows. In four of them, faintly lit, the marks from the drawings: an open hand, a dot in a ring, a circle, an eye.","The fifth is bare. It's a different shape from the others: no edge at all.","Under the first, in three hands, his, hers and a child's: SAY IT YOUR WAY. END WHERE WE ENDED.",{v:"The last way isn't a doing."}],c:[["Put your hand in the fifth hollow","arc_void0",s=>s.zo=[800,760]],["Don't do anything at all","arc_void0",both(way('sit'),s=>s.zo=[800,760])]]},
 arc_void0:{art:'arc_mvoid',hid:1,where:'',t:["Nothing. Not cold, not warm. No edge where the clay stops and the hollow starts. You lean closer, and the hollow is bigger than the room. Bigger than the hill.","You look for the one who is looking. Behind the eyes. Behind that.","On the wall of this room, someone wrote it before you:",{l:"Last night I tried to remember who I was. Nobody came. It was the most peaceful thing I've ever felt."},{v:"Who is here?"}],c:[["I am","arc_void1",s=>s.arc_vw=1],["No one","arc_void1",s=>s.arc_vw=2],["Just this","arc_void1",s=>s.arc_vw=3]]},
 arc_void1:{art:'arc_mvoid',hid:1,d:1,t:s=>[{1:"I am, you say. The hollow takes it. The am stays. The I goes somewhere quiet and doesn't come back for it.",2:"No one, you say. The hollow takes it, and someone is still here to have said so. Later, that will make you laugh.",3:"Just this, you say. The hollow agrees, without a word."}[s.arc_vw]||"Whatever you said, the hollow took it, and didn't get any fuller.",s.arc_vw?"It doesn't get any fuller.":"","The fire you lit, the goat's gold eye, the crumb of soil, the plum stone, the river going round your legs, the apple going into everything else, the one snowflake, the stag's breath going up with yours: none of them were outside you. You were never outside them. There was never an outside to stand in.","Scratched over the low door on your way in, so small you didn't see it until now:",{l:"There is no me, there is no you, what are we to do, but see right through?"}].filter(Boolean),c:[["See right through","arc_void2"]]},
 arc_void2:{art:'arc_mvoid',hid:1,d:2,t:["And seeing through, nothing is missing. Nothing has been, under all the worrying. You stop trying to survive, and notice you are fine.","You laugh. It comes out loud in the round room, and the room laughs with you: three voices, far away and very close.",{l:"This book has no ending, for life is not a line but a holographic circle."}],c:[["Rise","arc_risen"]]},
 arc_risen:{art:'arc_under',hol:2,t:["You are sitting in the worn place. All five hollows are lit. The fifth has nothing in it, and that's its mark.","On the wall above, in charcoal, a line you're sure wasn't there:",{l:"The door is the same door. You don't open it. You stop holding it shut."},"And under it, in pencil, the last page of the conversation:",{l:"Me: Last one, probably."},{l:"You: Who are you?"},{l:"Me: Whoever's reading. Hi. I've been writing to you the whole time."}],c:[["Climb back up","arc_last"]]},
 arc_last:{art:'arc_wall',full:1,where:'The room with the painted wall',t:s=>["Up the steps, out into the grey before dawn, and into the little room. Every band on the painted wall is coloured now."+(s.arc_card?" Your blank card is still pinned in late spring.":""),"The child's drawing under it is coloured from the gate to the hills. In a drawer below, in a woman's hand, a page left on top:",{l:"This was never a hideout. It's a school. We built it so we could learn to leave. The lessons are on the wall, and in the soil, the goats, the weather and each other. When you have learned the year, you'll understand that the lessons are the door. Leave it unlocked for whoever comes next."},{v:"Whoever comes next. What will you leave them?"}],c:[["A letter, on the long table","arc_write"],["A cairn, on the road","arc_cairn"]]},
 arc_write:{art:'arc_table',where:'The long table',t:["You sit at the long table with paper and a pencil. You don't know who it's for. You know they'll come in the dark, the way you did, with nothing.",{v:"What do you write first?"}],c:[["Let the house teach you.","arc_wrote",s=>s.arc_note=0],["Watch before you change anything.","arc_wrote",s=>s.arc_note=1],["When you fail, it's how the land talks back.","arc_wrote",s=>s.arc_note=2]]},
 arc_wrote:{art:'arc_table',fx:s=>s.arc_wrote=1,t:["You write it, and then more, and when you read it back it's in a hand you know from somewhere.","The letter on this table, the first night. Your name was on the outside of it, in this hand.","You fold it, and on the outside you write a name you don't know yet, and you leave it on the long table where it was.","Then, at the bottom of the last page of the journal, under everything else, you add one line of your own:",{l:"If you're reading this, the lights went out for you too."}],c:[["Go down to the road","arc_cairn"]]},
 arc_cairn:{art:'arc_road',where:'The road',t:s=>[(s.arc_wrote?"":"You go down to the road. ")+"Where the cairns lead up from the dark, the last one before the bend has fallen in the thaw. You build it again: flat stones low, small ones high, each one set until it stops rocking.","Under the bottom stone, where only someone kneeling would find it, a scrap:",{l:"People who notice small things are exactly who this place is for. Y."},"Someone built these for whoever would come next. You did."],c:[["Look back up at the place","arc_carry"]]},
 arc_carry:{art:'arc_road',t:s=>{const K=[[s.how=='drill',"how a coal is born: not from force, from staying"],[s.lit&&s.how!='drill',"how fire climbs, smallest to largest, each thing handing its heat up to the next"],[s.hearth_bank,"how to put a fire to bed under its own ash so it wakes when you do"],[s.milk,"that a goat lets down for calm hands, and for nothing else"],[s.cured||s.garden,"that some things are finished by being left alone in the dark"],[s.hearth_baked||s.hearth_dough,"that bread wants longer than you think"],[s.garden_turned||s.garden_built||bn(s,'co0'),"that rot is only food changing hands"],[s.butch,"what comes after a death, and how cold it needs to be"],[s.stag=='taken',"how to take a life cleanly, and kneel after, and waste nothing"],[s.stag&&s.stag!='taken',"how to stand so still that something wild eats beside you"],[s.arc_plum,"that small trees root deep"],[s.arc_cloth,"that watching is not the same as doing nothing"],[s.arc_apples,"how to keep apples through a winter: cold, apart, checked"],[s.arc_wood||bn(s,'arc_split'),"where wood wants to open"],[s.waters_ford,"where to put your feet in moving water"],[s.animals_latch,"that a latch dropped every night is a kind of kindness"],[bn(s,'deep_jrl1'),"how earth tells you what it is, if you let it settle"],[bn(s,'deep_egl1'),"that a shell breathes"]].filter(x=>x[0]).map(x=>x[1]).slice(0,5);
   return ["You stand at the bend in the road with stone dust on your hands and look back up at the place. The grass roof. The red barn. Smoke going straight up into the still air.","A year ago you came up this road in the dark with nothing. You still have nothing you could carry in a sack.",K.length?"But your hands know things now. "+K.map(x=>"They know "+x+".").join(" "):"You couldn't name what you learned. Your hands could.","None of it is yours. All of it is in your hands.",{v:"Wherever you go from here there will be fire, and water, and ground, and someone hungry. You know how to begin."}]},
  c:[["Go up to the north field","arc_coat"]]},
 arc_coat:{art:'arc_north',coat:2,newc:1,where:'The north field, dawn',t:["Dawn. You go up to the north field in the long coat from the cellar peg, because it's cold and it was there. You stand at the far end, in the mist.","Down at the house, a door opens. Someone comes out, new, holding their elbows against the cold, looking at everything the way you did. They see you. They lift a hand.",{v:"Do you wave?"}],c:[["Wave back","arc_waveback"]]},
 arc_waveback:{art:'arc_north',coat:2,newc:1,stag:2,t:["You wave back. Even from here you see their shoulders drop.","And yours drop too. Relief, so big it surprises you. They came. Someone always comes.","The mist moves across the field between you. You turn and go down into the trees, walking, not running, and something pale walks beside you, and you don't need it to be either."],c:[["Let go, and go in.","arc_fin"]]},
 arc_fin:{art:'arc_card',where:'',glyph:'all',t:["Somewhere, in the dark, someone has a hand on a door.",{l:"We are not going anywhere. We are going everywhere."},{l:"If you're reading this, you were always here. The end. Or the beginning, depending on how you look at it. Y."},{v:"Let go, and go in."}],
  c:[["Begin again","start",s=>{const keep={arc_round:(s.arc_round||0)+1,arc_note:s.arc_note,arc_who:s.arc_who};window.__story.reset();Object.assign(window.__story.S,keep)}],["Put it down a while","arc_off"]]}
};

/* ================= the loop, and putting it down ================= */
const OFF={arc_ch2:"Plant one seed in a cup of soil. Water it, and let it be.",arc_ch3:"Take your shoes off and stand on the ground. Listen to it until it's louder than you.",arc_ch4:"Give something away you've been holding on to. Open your hand.",arc_ch5:"Sit by a window and do nothing, on purpose, for as long as you can bear. Then a little longer.",arc_ch6:"Leave a note for whoever comes after you. Anywhere. They'll find it."};
const loop={
 arc_off:{art:'arc_card',hid:1,where:'',t:s=>[{l:OFF[HS.chapterOf(s)]||OFF.arc_ch6},{v:"Go. The homestead will keep."}],c:[["I'm back","@from"]]},
 arc_again:{art:'black',where:'',t:s=>["The lights went out.","This time you don't reach for anything. You know the smell that is coming before it comes: woodsmoke. You know there is a road, and stones stacked by a hand that might be yours.",{v:"Welcome back. You were always here."}],c:[["Walk","road"]]},
 arc_pail:{art:'gate',hid:1,t:s=>["By the gatepost, a pail turned upside down, as if someone sat on it a long while, waiting. Under it, a folded note in a hand you almost know:",{l:["Let the house teach you.","Watch before you change anything.","When you fail, it's how the land talks back."][s.arc_note||0]}],c:[["Go on","@from"]]}
};

/* ================= art ================= */
const ART={
 arc_dawn:(s,n)=>{const p=pal(s,n),t=n.eve?0:Math.min(s.arc_t||0,3),sy=n.eve?640:n.pre?700:600-t*70;
  let o=base(p,301,{d:A.cob,sx:n.eve?1100:820,sy,st:n.pre?220:n.eve?60:0,r1:440,r2:520})+A.trees(302,960,1560,540,7,mix(p.mid,'#000000',.3),.9)+A.barn(1060,300,.95,!!n.eve)+A.house(110,360,1.05,!!(n.eve||n.pre),true);
  o+=A.land(p,560)+A.grass(303,560,900,900,p.grass,6,30,1.2);
  o+=`<g transform="translate(560 600)"><rect x="0" y="0" width="220" height="34" fill="#3a2a1c"/><rect x="0" y="-6" width="220" height="10" fill="#2a1e14"/>${A.grass(304,-10,0,60,'#5a7a44',6,20,1.4).replace('<path','<path transform="scale(.14 1)"')}</g>`;
  o+=`<ellipse cx="430" cy="790" rx="300" ry="62" fill="url(#wat)"/>`+A.mist(780,.2,305,'#e8e0ee')+A.cattails(306,140,340,800,12,'#141512','#2e2419',.8)+A.fire(860,700,.7,false);
  if(!n.pre&&!n.eve)o+=paper(1225,562,30,20,-8)+cat(440,578,.9);
  if(n.pre)o+=`<g transform="translate(1250 600)"><path d="M-40 0L0 -40L40 0Z" fill="#2a2420"/><rect x="-22" y="-26" width="44" height="26" fill="#ffd690" opacity=".85"/></g>`;
  if(SEA(s)=='spring'&&!n.pre)o+=A.motes(307,0,1600,300,700,10,'#fff0d0');
  return o+A.grass(308,780,900,320,'#0f120e',30,70,2)},
 arc_wall:(s,n)=>{const full=n.full,ch=HS.chapterOf(s),lit=full?6:({arc_ch2:1,arc_ch3:3,arc_ch4:5,arc_ch5:6,arc_ch6:6})[ch]||1;
  const cols=['#9fbf7f','#c4cf6f','#e0b85a','#d49a4c','#c0713c','#b9cbe0'];let o=A.defs(A.PAL.dusk,`<linearGradient id="arcpl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a2e"/><stop offset="1" stop-color="#6a5440"/></linearGradient>`)+`<rect width="${W}" height="${H}" fill="url(#arcpl)"/>`;
  o+=`<rect x="1420" y="160" width="140" height="380" fill="#b8a8c8" opacity=".55"/><path d="M1490 160V540M1420 350H1560" stroke="#2a1d12" stroke-width="8"/><path d="M1420 160L1000 900H1300L1560 540Z" fill="#ffe0b0" opacity=".06"/>`;
  o+=`<rect x="190" y="120" width="1180" height="500" fill="#e8dcc0" opacity=".9"/>`;
  for(let i=0;i<6;i++){const x=210+i*193;o+=`<rect x="${x}" y="140" width="183" height="460" fill="${i<lit?cols[i]:'#d8ccb0'}" opacity="${i<lit?.75:.35}"/>`+A.grass(310+i,150,600,24,i<lit?'#5a4a34':'#9a8c74',10,40,1.2).replace('<path',`<path transform="translate(${x} 0) scale(.11 1)" opacity=".5"`)+`<path d="M${x+14} 180h120M${x+14} 210h90M${x+14} 240h140" stroke="${i<lit?'#3a2a1c':'#9a8c74'}" stroke-width="3" opacity=".45"/>`}
  if(s.arc_card)o+=`<rect x="240" y="400" width="44" height="30" fill="#fbf6ea" transform="rotate(-4 262 415)"/><circle cx="262" cy="402" r="4" fill="#c03a2a"/>`;
  o+=`<rect y="${H-200}" width="${W}" height="200" fill="#2a1e14"/><rect x="1380" y="550" width="200" height="22" fill="#3a2a1c"/>`+paper(1500,535,40,24,6)+`<circle cx="1440" cy="530" r="14" fill="#6a5a7a"/>`+paper(1340,640,60,30,-3,.7);
  const cf=full?1:0;o+=`<g transform="translate(330 715) rotate(-3)"><rect x="-110" y="-80" width="220" height="160" fill="#f4ecd8"/><path d="M-100 40Q-40 -10 0 20T100 0" stroke="#7a7060" stroke-width="2" fill="none"/><rect x="-70" y="-10" width="30" height="24" fill="${s.stove||cf?'#e07a3a':'none'}" stroke="#7a7060" stroke-width="2"/><path d="M-90 60h40M-90 50v20M-50 50v20" stroke="${cf?'#c8402e':'#7a7060'}" stroke-width="3"/><rect x="10" y="-30" width="40" height="40" fill="${s.milk||cf?'#a8402a':'none'}" stroke="#7a7060" stroke-width="2"/><circle cx="70" cy="40" r="12" fill="${s.lit||cf?'#f0a040':'none'}" stroke="#7a7060" stroke-width="2"/><path d="M-100 -40Q-50 -70 0 -50T100 -60" stroke="${cf?'#6a8a4a':'#9a9080'}" stroke-width="${cf?6:2}" fill="none"/></g>`;
  return o},
 arc_orchard:(s,n)=>{const p=SP.spring;let o=base(p,320,{sx:900,sy:520})+A.trees(321,1200,1600,560,4,mix(p.mid,'#000000',.3),.8)+A.land(p,580)+A.grass(322,580,900,800,p.grass,6,28,1.2);
  const bl=['#fbe8ee','#f4c8d8','#ffffff','#e8b0c8'];o+=ftree(300,700,1.25,323,'#a87a96',90,bl)+ftree(640,640,.85,324,'#9a7090',70,bl)+ftree(1320,690,1.3,325,'#a87a96',100,bl);
  o+=`<g transform="translate(960 730)"><ellipse cx="0" cy="0" rx="70" ry="16" fill="#1a140e"/><ellipse cx="80" cy="-10" rx="44" ry="20" fill="#3a2a1c"/><path d="M110 -20L130 -140" stroke="#6a5a44" stroke-width="7"/><path d="M118 -24l-20 30h30Z" fill="#8a8a90"/>`+(s.arc_plum?`<path d="M0 0V-120" stroke="#3a2a1c" stroke-width="5"/><path d="M0 -60l-26 -24M0 -80l24 -22M0 -100l-14 -18" stroke="#3a2a1c" stroke-width="3"/>${[[-28,-86],[26,-104],[-16,-120],[6,-128]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="#7aa060"/>`).join('')}`:`<g transform="translate(-40 -20) rotate(-20)"><path d="M0 0V-110" stroke="#3a2a1c" stroke-width="5"/><ellipse cx="0" cy="6" rx="22" ry="16" fill="#8a7a5a"/></g>`)+`</g>`;
  o+=`<g transform="translate(120 780)"><rect x="0" y="0" width="200" height="14" fill="#5a4630"/><path d="M14 14v60M186 14v60" stroke="#3a2a1c" stroke-width="10"/><path d="M58 -50h30l4 50h-38Z" fill="#d8d0c0" opacity=".45"/><ellipse cx="73" cy="-50" rx="16" ry="4" fill="#8a7a5a"/>${[0,1,2,3].map(i=>`<ellipse cx="${64+i*6}" cy="${-14-i*8}" rx="5" ry="4" fill="#6a4a30"/>`).join('')}</g>`;
  return o+A.grass(326,800,900,260,'#151c12',30,70,2)},
 arc_mseed:(s,n)=>{const d=n.d||0;let o=A.mdefs(['#4a3424','#22160e','#0c0806'],'#f6dca0')+A.mbase([[800,450,620,.35],[500,320,260,.3],[1200,640,300,.25]]);
  o+=`<g opacity=".4">${A.hyph(331,8,[0,0,1600,900],'#f0d0a0',3,0)}</g>`;
  o+=`<g transform="translate(800 450)"><g class="mbreathe" style="animation-duration:${d==2?7:5.5}s"><path d="M-340 0C-300 -230 300 -230 340 0C300 230 -300 230 -340 0Z" fill="#6a4a30" opacity=".55" stroke="#e8c890" stroke-opacity=".5" stroke-width="4"/><path d="M-280 0C-240 -170 240 -170 280 0C240 170 -240 170 -280 0Z" fill="#f4e6c4" opacity="${d==2?.5:.32}"/><path d="M-200 -20C-120 -120 140 -110 200 -10C120 -40 -100 -40 -200 -20Z" fill="#fff4d8" opacity=".7"/><path d="M-200 20C-120 120 140 110 200 10C120 40 -100 40 -200 20Z" fill="#fff0cc" opacity=".6"/><path d="M200 0C240 10 260 30 250 60" stroke="#fff8e0" stroke-width="16" fill="none" stroke-linecap="round" opacity=".8"/></g></g>`;
  if(d==1)o+=A.bubs(332,14,[200,500,1400,900],6,18,'#f0dcb0');if(d==2)o+=A.glowAt(1050,470,180,.7)+A.ring(16,380,`<circle r="4" fill="#fff4d0" class="mpulse"/>`,'mspinr');
  return o+A.mlens},
 arc_north:(s,n)=>{const sea=n.coat==2||n.newc?'spring':SEA(s),p=SP[sea],w=sea=='winter';let o=base(p,340,{d:A.cob,sx:1100,sy:560,my:500,r1:460,a1:110,r2:530,a2:40})+A.trees(341,0,1600,580,16,mix(p.mid,'#000000',w?.15:.4),.8)+A.land(p,590)+A.grass(342,590,900,w?200:900,p.grass,6,30,1.2);
  o+=bale(1000,620,.55,w?'#e8ecf6':0)+bale(620,690,.9,w?'#e8ecf6':0);
  o+=`<g transform="translate(420 520)"><rect x="-10" y="0" width="20" height="300" fill="#2a2018"/>${sea=='fall'&&!s.arc_rel&&!n.stag2?`<path d="M-30 30C-80 110 -80 230 -30 300" stroke="#4a3220" stroke-width="10" fill="none"/>`:''}</g>`;
  if(w)o+=tracks(343,1260,600,700,860,14);
  if(n.coat)o+=coat(n.newc?1180:1330,590,n.newc?1.1:.8,n.coat==1?.75:1);
  if(n.newc)o+=`<g transform="translate(150 700) scale(.5)">${A.house(0,0,1,true,true)}</g><g transform="translate(330 790)"><rect x="-5" y="-40" width="10" height="40" fill="#1a1820"/><circle cx="0" cy="-48" r="7" fill="#1a1820"/><path d="M0 -36l16 -18" stroke="#1a1820" stroke-width="4"/></g>`;
  if(n.stag)o+=A.stag(n.stag==2?1320:1280,600,n.stag==2?.3:.42,.92);
  o+=A.mist(600,w?.1:.2,344,'#e8e4f0');
  return o+(w?flakes(345,30,0,700):'')+A.grass(346,820,900,w?60:240,w?'#b8c0d4':'#141812',26,70,2)},
 arc_summer:(s,n)=>{const p=n.eve?A.PAL.late:SP.summer;let o=base(p,350,{d:A.cob,sx:n.eve?1000:800,sy:n.eve?620:380,st:n.eve?120:0})+A.trees(351,980,1600,540,6,mix(p.mid,'#000000',.3),.9)+A.barn(1060,300,.95,!!n.eve)+A.house(110,360,1.05,!!n.eve,!!n.eve);
  o+=A.land(p,560)+A.grass(352,560,900,1200,p.grass,10,46,1.3);
  if(s.arc_cloth)o+=`<path d="M520 640Q640 610 760 640L760 660H520Z" fill="#e8e4dc" opacity=".55"/><path d="M520 640v30M640 625v40M760 640v30" stroke="#5a4a3a" stroke-width="5"/>`;
  if(s.arc_plum)o+=`<g transform="translate(900 650)"><path d="M0 0V-90" stroke="#3a2a1c" stroke-width="5"/>${[[-24,-60],[22,-74],[-14,-90],[8,-100],[20,-50]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="14" ry="8" fill="#6a9a50"/>`).join('')}</g>`;
  o+=`<path d="M1600 760C1400 780 1300 820 1100 900" stroke="url(#wat)" stroke-width="60" fill="none" opacity=".9"/>`+A.shimmer(353,1150,1600,770,880,14,p.lite);
  return o+A.grass(354,780,900,500,mix(p.grass,'#000000',.4),30,80,2)},
 arc_grass:(s,n)=>{const p=SP.summer;let o=base(p,360,{sx:900,sy:460,r1:600,a1:80,r2:660,a2:30,my:640})+A.land(p,700);
  if(n.deer)o+=`<g transform="translate(${n.deer==2?1000:1300} ${n.deer==2?720:640}) scale(${n.deer==2?1:.35})"><path d="M-60 0C-50 -40 40 -44 60 -30L80 -70L92 -66L80 -24C80 0 70 10 60 14L64 60M40 14L36 60M-40 14L-44 60M-56 10L-60 60" stroke="#6a4a30" stroke-width="10" fill="#6a4a30" stroke-linecap="round"/></g>`;
  o+=`<g class="wind">${A.grass(361,560,900,700,'#8a7a40',40,160,2.2)}</g><g class="wind" style="animation-delay:-2s;animation-duration:6.5s">${A.grass(362,700,900,400,'#5a5028',80,260,3)}</g>`;
  if(n.k=='arc_grass')o+=`<g transform="translate(300 810)"><ellipse cx="0" cy="18" rx="80" ry="10" fill="#000" opacity=".3"/><path d="M-60 0Q-60 -16 -36 -16H-8Q0 -16 0 0V12H-60Z" fill="#5a3a2a"/><path d="M8 0Q8 -16 32 -16H60Q68 -16 68 0V12H8Z" fill="#5a3a2a"/></g>`;
  o+=`<g>${[...Array(14)].map((_,i)=>`<circle cx="${640+i*10}" cy="${852-Math.sin(i)*3}" r="2.5" fill="#1a1410"/>`).join('')}</g>`;
  for(let i=0;i<7;i++){const x=900+i*90,y=360+(i%3)*40;o+=`<g class="sway" style="animation-duration:${6+i%3}s"><path d="M${x} 900Q${x+10} ${y+200} ${x} ${y}" stroke="#a8944a" stroke-width="3" fill="none"/><ellipse cx="${x}" cy="${y}" rx="8" ry="30" fill="#c8b060"/></g>`}
  return o},
 arc_mroots:(s,n)=>{const d=n.d||0;let o=A.mdefs(['#2c2014','#140e10','#06050a'],'#ffd88a')+A.mbase([[800,450,640,.3],[300,700,300,.3],[1250,250,300,.3]]);
  o+=`<path d="M780 -20C760 200 820 300 790 500S760 800 800 920" stroke="#d8c8a8" stroke-width="44" fill="none" opacity=".35"/><path d="M380 -20C400 200 300 400 360 700" stroke="#d8c8a8" stroke-width="26" fill="none" opacity=".3"/><path d="M1260 -20C1220 160 1320 380 1240 640" stroke="#d8c8a8" stroke-width="30" fill="none" opacity=".3"/>`;
  o+=A.hyph(361,d==2?40:26,[0,80,1600,880],'#f0c870',2.5,1);if(d==2)o+=A.glowAt(800,450,320,.55);
  return o+A.mlens},
 arc_river:(s,n)=>{const p=SP.summer;let o=base(p,370,{sx:700,sy:500})+A.trees(371,0,1600,560,12,'#4a5a3a',.9)+A.land(p,600);
  o+=`<path d="M0 640Q800 610 ${W} 650V820Q800 790 0 830Z" fill="url(#wat)"/>`+A.shimmer(372,0,1600,640,820,50,p.lite);
  for(let i=0;i<7;i++)o+=`<ellipse cx="${560+i*70}" cy="${740-i*14}" rx="${34-i*2}" ry="${12-i}" fill="#5a5448"/><path d="M${530+i*70} ${736-i*14}q30 -10 60 0" stroke="${p.lite}" stroke-width="2" fill="none" opacity=".5"/>`;
  o+=`<g transform="translate(1260 600)"><path d="M0 0V-70M0 -70C10 -90 30 -96 40 -90L20 -84M-4 -40C-20 -30 -26 -10 -20 0" stroke="#8a90a8" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-40" rx="12" ry="26" fill="#8a90a8"/></g>`;
  o+=`<g transform="translate(220 640)"><rect x="-10" y="0" width="20" height="200" fill="#3a2a1c"/><circle cx="0" cy="-10" r="22" fill="#dce4f0" opacity=".6"/><path d="M-12 -12q12 -8 24 0" stroke="#3a6ab8" stroke-width="3" fill="none"/></g><ellipse cx="640" cy="790" rx="40" ry="10" fill="#4a4a5a" opacity=".6"/>`;
  return o+A.cattails(373,1300,1600,900,10,'#1a1c14','#3a2a18',1.2)+A.grass(374,820,900,300,'#2a3020',30,70,2)},
 arc_screen:(s,n)=>{const p=SP.summer;let o=A.defs(p)+A.skyL(p,600,300)+`<path d="M1000 0H${W}V${H}H1000Z" fill="#4a2a24"/>`;for(let i=0;i<12;i++)o+=`<path d="M${1010+i*50} 0V${H}" stroke="#341c18" stroke-width="3"/>`;
  o+=A.land(p,640)+A.grass(380,640,900,500,p.grass,8,30,1.2);
  o+=`<g transform="translate(600 620)"><path d="M-260 0L-240 -40H240L260 0Z" fill="#2a2a2e"/><path d="M-240 -40H240" stroke="#d8d0c0" stroke-width="2"/>${[...Array(8)].map((_,i)=>`<path d="M${-220+i*56} -20q14 -14 28 0" stroke="#6a8a4a" stroke-width="7" fill="none"/>`).join('')}${[0,1,2].map(i=>`<circle cx="${-130+i*36}" cy="-12" r="12" fill="none" stroke="#c8904a" stroke-width="6"/>`).join('')}<path d="M120 -44L200 -34L180 -8Z" fill="#f4ecdc" opacity=".7"/><path d="M-250 0V80M250 0V80" stroke="#3a2a1c" stroke-width="8"/></g>`;
  o+=`<g transform="translate(1250 420)"><rect x="-100" y="-20" width="200" height="40" rx="20" fill="#e0dcd0"/><path d="M-60 -20V20M60 -20V20" stroke="#8a6a4a" stroke-width="5"/></g><rect x="1140" y="540" width="220" height="44" fill="#6a4a30"/><path d="M1160 562h180" stroke="#2a1a10" stroke-width="3" opacity=".6"/><path d="M1180 556h60" stroke="#2a1a10" stroke-width="2"/>`;
  o+=[0,1,2,3].map(i=>`<g transform="translate(${1060+i*40} 260)"><path d="M0 0V30" stroke="#5a4a30" stroke-width="2"/><path d="M-10 30Q0 80 10 30Z" fill="#7a8a50"/></g>`).join('');
  return o+A.grass(381,820,900,240,'#2a301c',30,70,2)},
 arc_storm:(s,n)=>{const st=n.st||0,p=st==2?A.PAL.late:{sky:['#1a1426','#3a2a3e','#6a4a4a'],sun:'#8a6a6a',far:'#3a3040',mid:'#2a2430',hill:'#1e1c22',ground:'#1a1c18',grass:'#3a442e',lite:'#c8b8c8'};
  let o=A.defs(p,A.cob)+A.skyL(p,1300,500)+`<ellipse cx="1300" cy="200" rx="700" ry="220" fill="#140e18" opacity="${st==2?.2:.6}" filter="url(#blur)"/>`+A.ridge(390,440,130,p.far)+A.ridge(391,520,60,p.mid)+A.house(1040,380,.9,true,true)+A.land(p,600)+A.grass(392,600,900,700,p.grass,8,30,1.3);
  o+=`<path d="M300 680Q420 660 540 680L540 700H300Z" fill="${s.arc_cloth?'#e8e4dc':'#3a4a2a'}" opacity="${s.arc_cloth?.55:.8}"/>`;
  o+=`<rect x="0" y="300" width="200" height="600" fill="#2a1e14"/><rect x="40" y="380" width="120" height="420" fill="#120e0c"/>`;
  if(st==1){const r=rng(393);let rn='';for(let i=0;i<120;i++){const x=r()*W,y=r()*H;rn+=`<path d="M${f(x)} ${f(y)}l-14 40" stroke="#c8c8dc" stroke-width="1.5" opacity="${f(.2+r()*.4)}"/>`}o+=`<g class="drift" style="animation-duration:3s">${rn}</g>`;for(let i=0;i<60;i++)o+=`<circle cx="${f(r()*W)}" cy="${f(620+r()*280)}" r="${f(3+r()*4)}" fill="#eef0f8" opacity=".8"/>`}
  if(st==2)o+=paper(120,520,40,28,4)+A.shimmer(394,0,1600,620,880,30,'#e8e2f0');
  return o},
 arc_fall:(s,n)=>{const p=n.eve?A.PAL.dusk:SP.fall;let o=base(p,400,{d:A.cob,sx:n.eve?1100:900,sy:n.eve?640:520,st:n.eve?80:0})+A.trees(401,0,520,560,6,'#c8902a',.9)+A.trees(402,1280,1600,560,4,'#a8702a',.8)+A.barn(1060,300,.95,!!n.eve)+A.house(110,360,1.05,true,true);
  o+=A.land(p,560)+A.grass(403,560,900,900,p.grass,6,26,1.2);
  if(s.arc_plum)o+=`<g transform="translate(900 650)"><path d="M0 0V-96" stroke="#3a2a1c" stroke-width="5"/>${[[-24,-60],[22,-74],[-14,-90]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="10" ry="6" fill="#c84a2a"/>`).join('')}</g>`;
  o+=`<path d="M1040 170l20 10l20 -10M1100 150l18 9l18 -9M1150 190l16 8l16 -8M990 200l16 8l16 -8" stroke="#2a2030" stroke-width="3" fill="none"/>`;
  return o+A.grass(404,780,900,320,'#1a1410',30,70,2)},
 arc_apples:(s,n)=>{const p=SP.fall;let o=base(p,410,{sx:1100,sy:500})+A.land(p,600)+A.grass(411,600,900,700,p.grass,6,26,1.2);
  const ap=['#c8302a','#e04a30','#d8a030'];o+=ftree(800,760,1.9,412,'#3a3a24',s.arc_apples?40:120,ap)+ftree(240,700,1.1,413,'#3a3a24',60,ap)+ftree(1400,700,1.2,414,'#3a3a24',s.arc_apples?20:70,ap);
  o+=`<path d="M660 860L740 300M720 860L800 300" stroke="#6a5030" stroke-width="8"/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${668+i*9} ${800-i*66}h58" stroke="#6a5030" stroke-width="6"/>`).join('')}`;
  o+=[0,1].map(i=>`<g transform="translate(${360+i*120} 790)"><path d="M-50 0L-40 50H40L50 0Z" fill="#7a5a30"/><path d="M-50 0H50" stroke="#a88050" stroke-width="4"/>${[0,1,2,3,4].map(j=>`<circle cx="${-30+j*15}" cy="-4" r="9" fill="${ap[j%3]}"/>`).join('')}</g>`).join('');
  o+=[[960,830],[1010,840],[1060,826],[900,850]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="#8a3a20"/>`).join('')+`<path d="M810 500l-6 50M818 500l-4 50M826 500l-2 50" stroke="#1a120c" stroke-width="3"/>`;
  o+=[[1080,230],[1130,250],[1050,270]].map(([x,y])=>`<path d="M${x} ${y}q10 -14 24 -6l-6 8q-10 0 -18 -2Z" fill="#8a6a50"/>`).join('');
  return o+A.grass(415,820,900,240,'#1a140c',30,70,2)},
 arc_mapple:(s,n)=>{const d=n.d||0;let o=A.mdefs(['#6a2a1e','#3a1418','#120608'],'#ffb070')+A.mbase([[800,450,640,.35],[500,300,300,.4],[1200,650,320,.3]]);
  o+=A.cells(420,d==2?30:18,[80,80,1520,820],24,70,'#f0c090',{bud:d>=1});o+=A.hyph(421,d==2?24:14,[0,0,1600,900],'#fff8f0',2,1,'#ffffff');
  o+=A.bubs(422,16,[100,500,1500,900],5,16,'#ffd8a0');if(d==2)o+=A.glowAt(800,450,300,.6);
  return o+A.mlens},
 arc_kite:(s,n)=>{const p=SP.fall;let o=base(p,430,{sx:600,sy:420,r1:560,a1:80,r2:640,a2:30,my:600})+`<path d="M0 760Q500 560 900 600T${W} 700V${H}H0Z" fill="${p.ground}"/>`+`<g class="wind">${A.grass(431,620,900,600,p.grass,10,40,1.4)}</g>`;
  o+=`<g transform="translate(250 680)"><path d="M-90 0V-110L0 -160L90 -110V0Z" fill="#3a2a1e"/><rect x="-36" y="-90" width="72" height="90" fill="#140e0a"/>${n.kf?'':kite(0,-60,.5,0)}${paper(30,-130,26,20,5,.7)}</g>`;
  const kf=n.kf||0;if(kf==1)o+=`<path d="M560 760Q800 500 1100 250" stroke="#e8d8b0" stroke-width="1.5" fill="none" opacity=".7"/>`+`<g class="sway" style="transform-origin:1100px 250px;animation-duration:3s">${kite(1100,250,1,14)}</g><g transform="translate(560 780)"><rect x="-6" y="-60" width="12" height="60" fill="#1a1820"/><circle cx="0" cy="-70" r="10" fill="#1a1820"/></g>`;
  if(kf==2)o+=kite(1300,140,.25,30);
  return o},
 arc_wood:(s,n)=>{const p=SP.fall;let o=base(p,440,{d:A.cob,sx:600,sy:560})+A.house(-200,300,1.2,false,true)+A.land(p,600)+A.grass(441,600,900,500,p.grass,6,24,1.2);
  const r=rng(442);let st='';for(let row=0;row<5;row++)for(let i=0;i<9;i++){const x=470+i*44+(row%2)*20,y=600-row*40;st+=`<circle cx="${x}" cy="${y}" r="21" fill="${mix('#8a6a40','#c8a070',r())}" stroke="#4a3220" stroke-width="3"/><circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#6a4a2a" stroke-width="1.5" opacity=".6"/>`}o+=st;
  o+=`<rect x="460" y="290" width="300" height="34" fill="#5a4028"/><path d="M480 307h120M620 307h120" stroke="#1a100a" stroke-width="3"/>`;
  o+=`<g transform="translate(1000 760)"><rect x="-60" y="-30" width="120" height="70" rx="10" fill="#7a5a38"/><ellipse cx="0" cy="-30" rx="60" ry="16" fill="#b8905a"/><path d="M0 -30L-20 -150" stroke="#5a4028" stroke-width="10"/><path d="M-34 -150h40l-10 -24h-24Z" fill="#6a6a72"/></g>`;
  o+=[[1250,800],[1330,790],[1290,740],[1400,810]].map(([x,y])=>`<g transform="translate(${x} ${y})"><rect x="-40" y="-36" width="80" height="60" rx="8" fill="#6a4a2a"/><ellipse cx="0" cy="-36" rx="40" ry="12" fill="#c8a070"/><path d="M0 -36l-30 -6M0 -36l28 -8M0 -36l4 10" stroke="#6a4a2a" stroke-width="2"/></g>`).join('');
  return o+A.grass(443,820,900,200,'#1a140c',30,70,2)},
 arc_winter:(s,n)=>{const p=n.eve?{...SP.winter,sky:['#0a0d1c','#22284a','#4a4a70'],ground:'#8a90aa',grass:'#7a82a0',lite:'#c8d0f0'}:SP.winter;
  let o=base(p,450,{sx:900,sy:n.eve?680:520,st:n.eve?200:0})+A.spruces(451,1200,1600,560,10,'#3a4058',1)+A.barn(1060,300,.95,!!n.eve)+`<path d="M1060 345L1106 280L1222 240L1338 280L1384 345Q1222 300 1060 345Z" fill="#eef0f8" opacity=".9"/>`+cot(110,360,1.05,true,true);
  o+=A.land(p,560)+A.grass(452,560,900,200,p.grass,6,20,1.2)+tracks(453,520,880,1100,600,16,'#7a82a0')+`<ellipse cx="430" cy="790" rx="300" ry="62" fill="#dfe4f0"/><path d="M180 790q250 -30 500 0" stroke="#a8b0c8" stroke-width="2" fill="none"/>`;
  return o+flakes(454,n.eve?20:40,0,800)},
 arc_window:(s,n)=>{let o=A.defs(SP.winter,`<linearGradient id="arcwl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a1e"/><stop offset="1" stop-color="#5c4532"/></linearGradient>`)+`<rect width="${W}" height="${H}" fill="url(#arcwl)"/>`;
  o+=`<path d="M640 120H1180V580H640Z" fill="#c8d0e4"/><path d="M640 400Q900 360 1180 410V580H640Z" fill="#eef0f8"/>`+A.spruces(461,640,1180,420,6,'#6a7290',.8)+`<path d="M910 120V580M640 350H1180" stroke="#2a1d12" stroke-width="12"/><rect x="620" y="580" width="580" height="30" fill="#2a1d12"/><rect x="560" y="610" width="700" height="110" fill="#4a3a2e"/><path d="M580 640q330 -30 660 0" stroke="#7a6a8a" stroke-width="30" fill="none" opacity=".6"/>`;
  o+=`<g transform="translate(250 520)"><rect x="-90" y="-60" width="180" height="200" rx="10" fill="#151213"/><rect x="-60" y="-10" width="120" height="70" rx="6" fill="#ff9a4a" opacity=".55"/><rect x="-14" y="-400" width="28" height="340" fill="#121010"/></g><ellipse cx="250" cy="560" rx="300" ry="200" fill="url(#warm)" class="pulse"/>`;
  if(n.cat)o+=n.cat==2?`<g transform="translate(760 630)"><ellipse cx="0" cy="0" rx="60" ry="24" fill="#6a6672"/><circle cx="50" cy="-10" r="18" fill="#6a6672"/><path d="M42 -24l-2 -12l10 8M58 -24l4 -12l-10 6" fill="#6a6672"/></g>`:`<g class="brth" style="animation-duration:3.6s">${cat(800,640,1)}</g>`;
  o+=`<rect x="580" y="650" width="44" height="12" fill="#efe6cf" transform="rotate(-6 600 656)"/><rect y="720" width="${W}" height="180" fill="#20160e"/>`;
  return o},
 arc_msnow:(s,n)=>{const d=n.d||0;let o=A.mdefs(['#3a4a70','#18203a','#060812'],'#e8f0ff')+A.mbase([[800,450,600,.35],[400,250,260,.3],[1250,700,300,.25]]);
  const arm=`<path d="M0 0V-300M0 -90l-60 -60M0 -90l60 -60M0 -170l-50 -50M0 -170l50 -50M0 -240l-30 -30M0 -240l30 -30" stroke="#f4f8ff" stroke-width="10" stroke-linecap="round" opacity=".85"/><path d="M0 0V-300" stroke="#ffffff" stroke-width="3"/>`;
  o+=`<g class="${d==2?'mspin':'mbreathe'}" style="transform-origin:800px 450px">${[0,60,120,180,240,300].map(a=>`<g transform="translate(800 450) rotate(${a})">${arm}</g>`).join('')}<circle cx="800" cy="450" r="40" fill="#f4f8ff" opacity=".6"/></g>`;
  /* light caught at each arm's tip, a prism edge, and the rest of the snowfall drifting past */
  o+=A.glowAt(800,450,200,.55)+[0,60,120,180,240,300].map((a,i)=>{const x=f(800+Math.sin(a*Math.PI/180)*300),y=f(450-Math.cos(a*Math.PI/180)*300);return `<g class="mpulse" style="animation-delay:-${i*.7}s;animation-duration:5s">${A.glowAt(x,y,60,.8)}<circle cx="${x}" cy="${y}" r="5" fill="#fff"/></g>`}).join('')+`<g opacity=".35"><circle cx="796" cy="450" r="330" fill="none" stroke="#ffb0e0" stroke-width="2"/><circle cx="804" cy="450" r="330" fill="none" stroke="#a0fff0" stroke-width="2"/></g>`;
  o+=A.snow(472,26,0,1600,'#eef4ff',1.3)+A.bubs(470,d==1?20:10,[0,0,1600,900],3,8,'#e8f0ff','mdr');if(d==2)o+=A.glowAt(800,450,420,.5);
  return o+A.mlens},
 arc_table:(s,n)=>{let o=A.defs(A.PAL.night,`<linearGradient id="arctw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2218"/><stop offset="1" stop-color="#4a3626"/></linearGradient>`)+`<rect width="${W}" height="${H}" fill="url(#arctw)"/>`;
  o+=`<ellipse cx="800" cy="460" rx="700" ry="380" fill="url(#warm)" opacity=".7" class="pulse"/><path d="M800 0V250" stroke="#120c08" stroke-width="4"/><g class="flk" style="animation-duration:2.6s"><path d="M780 250h40l-6 70h-28Z" fill="#ffd690" opacity=".9"/></g>`;
  o+=`<path d="M160 560L1440 560L1520 720L80 720Z" fill="#8a6a48"/><path d="M160 560H1440" stroke="#c8a878" stroke-width="3"/><path d="M120 720v160M1480 720v160" stroke="#3a2818" stroke-width="22"/>`;
  o+=[[420,620],[700,600],[980,620]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="60" ry="18" fill="#e8dcc8" opacity=".85"/>`).join('')+`<ellipse cx="1260" cy="620" rx="60" ry="18" fill="none" stroke="#e8dcc8" stroke-width="2" opacity=".5"/>`;
  o+=`<g transform="translate(1350 560)"><path d="M-50 -200V120M50 -200V120M-50 -100H50M-50 -40H50" stroke="#5a4028" stroke-width="12" opacity="${n.four?1:.55}"/></g><rect x="370" y="560" width="70" height="34" rx="5" fill="#7a7a80"/><path d="M370 576h70" stroke="#c8402e" stroke-width="3"/>`+paper(1000,574,80,46,4,.9)+`<path d="M680 580q20 -30 40 0" stroke="#3a2a1c" stroke-width="22" fill="none"/>`;
  if(s.arc_wrote&&n.k!='arc_write')o+=paper(560,600,60,40,-6,.95);
  return o},
 arc_bins:(s,n)=>{const op=n.door==2;let o=A.defs(A.PAL.late)+`<rect width="${W}" height="${H}" fill="#0d0b09"/>`;const r=rng(480);
  for(let y=0;y<H;y+=46)for(let x=(y/46%2)*40-40;x<W;x+=84)o+=`<rect x="${f(x+r()*6)}" y="${f(y+r()*4)}" width="${f(74+r()*6)}" height="40" rx="10" fill="${mix('#16120e','#221c16',r())}"/>`;
  o+=`<g transform="translate(600 120)"><path d="M0 0V60" stroke="#1a140e" stroke-width="3"/><g class="flk" style="animation-duration:2.2s"><rect x="-18" y="60" width="36" height="50" rx="8" fill="#ffd690" opacity=".85"/></g></g><ellipse cx="600" cy="260" rx="560" ry="420" fill="url(#warm)" opacity=".55"/>`;
  o+=[[100,640],[300,660]].map(([x,y])=>`<g transform="translate(${x} ${y})"><rect width="180" height="120" fill="#2a2016"/><ellipse cx="90" cy="0" rx="90" ry="12" fill="#8a7a5a"/>${[0,1,2].map(i=>`<ellipse cx="${40+i*50}" cy="-2" rx="14" ry="6" fill="#a8783a"/>`).join('')}</g>`).join('');
  o+=`<rect x="380" y="560" width="260" height="12" fill="#2e2216"/>${[0,1,2,3].map(i=>`<rect x="${390+i*60}" y="500" width="44" height="60" rx="8" fill="#7a4a2a" opacity=".6"/><ellipse cx="${412+i*60}" cy="500" rx="22" ry="5" fill="#8a8a90"/>`).join('')}`;
  o+=`<g transform="translate(1150 640)"><path d="M-90 0V-150Q-90 -220 0 -220Q90 -220 90 -150V0Z" fill="${op?'#ffe2a8':n.door?'#1c140e':'#0a0806'}" opacity="${op?.95:1}"/>${op?`<ellipse cx="0" cy="-80" rx="400" ry="320" fill="url(#warm)" class="pulse"/>`:''}<path d="M-90 0V-150Q-90 -220 0 -220Q90 -220 90 -150V0" stroke="#3a2a1c" stroke-width="10" fill="none"/></g>`;
  if(n.coat&&!op)o+=`<g transform="translate(1000 240)"><circle cx="0" cy="0" r="6" fill="#6a5a44"/>${coat(0,330,1.2,.95).replace('<circle cx="0" cy="-142" r="13" fill="#1a1820"/>','')}</g>`;
  return o+A.mist(820,.08,481,'#c8b8a8')},
 arc_under:(s,n)=>{let o=A.defs(A.PAL.dusk,`<radialGradient id="arcuh" cx=".5" cy=".46" r=".62"><stop offset="0" stop-color="#f8e8c0"/><stop offset=".6" stop-color="#c89a60"/><stop offset="1" stop-color="#3a2210"/></radialGradient>`)+`<rect width="${W}" height="${H}" fill="url(#arcuh)"/>`;
  const r=rng(490);
  for(let i=0;i<9;i++)o+=`<path d="M${f(r()*W)} -10C${f(r()*W)} ${f(60+r()*60)} ${f(r()*W)} ${f(40+r()*80)} ${f(r()*W)} ${f(100+r()*60)}" stroke="#7a5030" stroke-width="${f(4+r()*8)}" fill="none" opacity=".6"/>`;
  [[220,300],[420,260],[620,320],[980,280],[1300,300]].forEach(([x,y],i)=>{o+=`<g transform="translate(${x} ${y}) rotate(${(i%2?3:-3)})"><g class="tsw" style="transform-origin:50% 0%;animation-duration:${6+i}s;animation-delay:-${i*1.7}s"><rect x="-70" y="-50" width="140" height="100" fill="#fbf6e8" opacity=".85"/><path d="M-50 20q20 -30 40 0t40 0" stroke="${['#3a3a8a','#8a3a2a','#3a7a4a','#c8902a','#5a3a6a'][i]}" stroke-width="4" fill="none"/><circle cx="${-20+i*8}" cy="-16" r="10" fill="none" stroke="#5a4a3a" stroke-width="3"/></g></g>`});
  o+=`<path d="M1150 330v120M1150 360l-30 40M1150 360l30 30M1150 450l-24 60M1150 450l24 60" stroke="#6a9ad8" stroke-width="5" stroke-dasharray="6 6" fill="none"/><circle cx="1150" cy="310" r="22" fill="none" stroke="#6a9ad8" stroke-width="5" stroke-dasharray="6 6"/>`+(s.arc_who&&s.arc_who<3?`<circle cx="1150" cy="310" r="20" fill="#6a9ad8" opacity=".45"/><path d="M1150 330v120" stroke="#6a9ad8" stroke-width="14" opacity=".4"/>`:'')+`<g transform="translate(1210 470)"><path d="M0 -40v40M0 -30l-20 -10M0 0l-12 30M0 0l12 30" stroke="#c8402e" stroke-width="4"/><circle cx="0" cy="-52" r="12" fill="none" stroke="#c8402e" stroke-width="4"/></g>`;
  o+=`<ellipse cx="800" cy="760" rx="520" ry="110" fill="#a87a48" opacity=".55"/><ellipse cx="800" cy="740" rx="300" ry="50" fill="#e8c890" opacity=".35"/>`;
  const ms=['hand','ring','circle','eye'];[[500,780],[650,820],[950,820],[1100,780]].forEach(([x,y],i)=>{o+=`<ellipse cx="${x}" cy="${y}" rx="44" ry="18" fill="#6a4a2a"/>`+(n.hol?mark(ms[i],x,y-2,.7,'#fff0c8',n.hol==2?1:.7):'')});
  o+=`<ellipse cx="800" cy="850" rx="50" ry="18" fill="#3a2414" opacity=".8"/>`+(n.hol==2?`<ellipse cx="800" cy="850" rx="70" ry="28" fill="#fff4d8" opacity=".35" class="pulse"/>`:'');
  return o},
 arc_mvoid:(s,n)=>{const d=n.d||0;let o=A.mdefs(['#141026','#08060f','#020104'],d==2?'#fff0d0':'#c8c0f0')+A.mbase([[800,450,620,d==2?.4:.18]]);
  for(let i=0;i<6;i++)o+=`<circle cx="800" cy="450" r="${90+i*70}" fill="none" stroke="#e8e0ff" stroke-width="${f(2-i*.2)}" opacity="${f((.35-i*.05)*(d+1)/2)}" class="mpulse" style="animation-delay:-${i*.7}s;animation-duration:7s"/>`;
  o+=A.stars(d==2?260:120,500,900,.6);
  if(d>=1){const ms=['hand','ring','circle','eye'];[[420,450],[800,110],[1180,450],[800,790]].forEach(([x,y],i)=>o+=mark(ms[i],x,y,1.2,'#fff0c8',.55))}
  return o+A.mlens},
 arc_road:(s,n)=>{const p=SP.pre;let o=A.defs(p)+A.skyL(p,800,700)+A.milky(510)+A.stars(260,511,560)+A.ridge(512,560,90,p.far)+A.mist(560,.16,513)+A.ridge(514,640,50,p.mid)+`<path d="M640 ${H} C700 760 760 660 792 600 L808 600 C842 660 900 760 960 ${H}Z" fill="#1d1c2a"/>`;
  [[840,740,.95],[822,680,.66],[812,640,.46],[806,616,.32]].forEach(([x,y,k])=>o+=A.cairn(x,y,k*1.6,'#3c3a48','#9aa0c8'));
  o+=n.k=='arc_cairn'?A.cairn(890,860,2.2,'#4a4858','#c8c8e8'):'';
  return o+A.grass(515,620,900,700,'#1a2019',10,40,1.4)+A.grass(516,760,900,300,'#121611',30,70,2.2)},
 arc_card:(s,n)=>{const p=A.PAL.night;let o=A.defs(p)+`<rect width="${W}" height="${H}" fill="#05060c"/>`+A.milky(520)+A.stars(380,521,900)+A.ridge(522,760,60,'#07080d');
  const g=n.glyph;if(g=='all'){['hand','ring','circle','eye'].forEach((m,i)=>o+=mark(m,560+i*160,420,1.4,'#f0d8a0',.55))}else if(g)o+=mark(g,800,420,3,'#f0d8a0',.6);
  return o}
};
const LDEF=A.LDEF;
const LIVE={
 arc_dawn:(s,n)=>LDEF+(n.pre?A.glow(1250,590,60,40,.7):n.eve?A.ffly(600,140,760,700,860,8):A.glow(820,600-Math.min(s.arc_t||0,3)*70,360,200,.25,'pulse')+`<g class="drift" style="animation-duration:30s"><path d="M1200 330l10 6l10 -6M1260 350l8 5l8 -5M1170 360l8 5l8 -5" stroke="#1a1418" stroke-width="2.5" fill="none"/></g>`),
 arc_wall:()=>LDEF+A.motes(601,1000,1560,160,760,18,'#ffe8c0')+`<path d="M1420 160L1000 900H1300L1560 540Z" fill="url(#lw)" opacity=".12" class="pulse slow"/>`,
 arc_orchard:()=>LDEF+A.motes(602,100,1500,300,700,26,'#ffe9a0')+A.leaves(603,12,100,1500,300,['#fbe8ee','#f4c8d8','#ffffff']),
 arc_north:(s,n)=>LDEF+(n.stag?A.breathAt(n.stag==2?1376:1352,520):'')+A.mist(640,.1,623)+`<g class="wind" style="animation-duration:6.2s">${A.grass(624,800,900,150,'#121612',24,60,1.8)}</g>`,
 arc_summer:(s,n)=>LDEF+(n.eve?A.ffly(604,100,900,640,860,12):A.motes(605,0,1600,400,800,20,'#fff0b0')),
 arc_grass:()=>LDEF+A.rays(900,380,6,700,70,96,619,.8)+A.motes(606,0,1600,300,800,24,'#fff4c0'),
 arc_river:()=>LDEF+A.rips(607,[[400,720,90],[800,680,120],[1100,760,140],[1400,700,80]])+A.shimmer(625,300,1300,630,700,18,'#f4e4c8'),
 arc_screen:()=>LDEF+A.motes(608,200,1000,400,700,14,'#fff0c0'),
 arc_storm:(s,n)=>LDEF+(n.st==1?A.glow(1220,500,200,140,.35):n.st==2?A.rips(609,[[600,800,100],[1000,840,120],[300,860,90]]):''),
 arc_fall:(s,n)=>LDEF+(n.eve?A.ffly(610,200,800,700,860,4):'')+A.leaves(611,14,0,1600,160,['#e8a040','#d8702a','#f0c060','#b8502a']),
 arc_apples:()=>LDEF+A.motes(612,700,1200,700,880,12,'#f0d070'),
 arc_kite:()=>LDEF+A.motes(613,0,1600,300,700,12,'#e8a040')+A.leaves(620,8,200,1600,200,['#e8a040','#d8702a','#f0c060']),
 arc_wood:()=>LDEF+A.motes(614,0,1600,300,800,10,'#e8a040')+A.steam(197,286,3,26,626)+`<g class="wind" style="animation-duration:5.8s">${A.grass(627,820,900,140,'#14110c',22,56,1.8)}</g>`,
 arc_winter:(s,n)=>LDEF+A.glow(110+104*1.05,360+130*1.05,140,100,.55)+A.snow(621,n.eve?22:34,0,1600),
 arc_window:()=>LDEF+A.glow(250,540,220,160,.4)+flakes(615,40,120,580).replace(/<circle cx="([\d.]+)"/g,(m,x)=>`<circle cx="${f(650+(+x)/W*520)}"`),
 arc_table:()=>LDEF+A.motes(616,500,1100,260,560,16),
 arc_bins:(s,n)=>LDEF+A.rips(622,[[640,860,46]],'#c8bedc')+A.motes(617,500,1300,200,800,18,'#c8bedc')+(n.door==2?A.glow(1150,560,200,160,.6):''),
 arc_under:()=>LDEF+A.motes(618,0,1600,0,900,30,'#fff4d0')+A.glow(800,450,600,380,.25,'pulse'),
 arc_road:()=>LDEF+`<g class="flick"><circle cx="806" cy="596" r="60" fill="url(#lw)" opacity=".7"/></g>`,
 arc_card:()=>`<g class="drift" style="animation-duration:90s">${A.stars(70,530,900,.55)}</g>`+A.meteor(1180,150,6,23)
};

/* ================= immersion: deeper colour and layered moving light =================
 Art only. Every scene carries at least three slow moving layers over the painting. When a moment runs deep
 (A.DL, the dream level) the nature in it turns luminous: roots pass light, frost draws itself, the colours
 on the wall breathe, the small worlds arrange in rings. Transform and opacity only, capped, still under reduced motion. */
const EMB='#ff9a3c',SAF='#ffc15a',ROSE='#e0526b',PLUM='#5a2a6e',VERD='#2fa58a',LICH='#bcd04a',AGOLD='#f2c33a',GLAC='#8fd3ff',TEAL='#3fe0c5',ULTRA='#2b3aa8';
const HUE=[EMB,ROSE,SAF];
const DLv=()=>A.DL||0;
/* living specks share one budget with the engine's dream layer (about 36 a scene) */
const BIO=k=>Math.max(3,Math.min(k,36-[0,10,20,32][DLv()]));
const gk=c=>'aim'+c.slice(1);
const gdef=cs=>`<defs>${cs.map(c=>`<radialGradient id="${gk(c)}"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset=".4" stop-color="${c}" stop-opacity=".28"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs>`;
const wash=(x,y,rx,ry,c,o)=>gdef([c])+`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" fill="url(#${gk(c)})" opacity="${o}"/>`;
const hue=(x,y,rx,ry,o=.3,cs=HUE)=>gdef(cs)+cs.map((c,i)=>`<g opacity="${o}"><ellipse cx="${f(x)}" cy="${f(y)}" rx="${rx}" ry="${ry}" fill="url(#${gk(c)})" class="dbl" style="animation-delay:-${i*6}s;animation-duration:${13+i*4}s"/></g>`).join('');
const flow=(d,c,w,o,dur,delay=0)=>`<g opacity="${o}" fill="none" stroke-linecap="round"><path d="${d}" stroke="${c}" stroke-width="${f(w*5)}" stroke-opacity=".12"/><path d="${d}" stroke="${c}" stroke-width="${w}" stroke-dasharray="150 1550" class="dflow" style="animation-duration:${dur}s;animation-delay:-${delay}s"/></g>`;
const wg=(sd,y0,y1,n,col,h0,h1,w,dur)=>`<g class="wind" style="animation-duration:${dur}s;animation-delay:-${f(sd%7)}s">${A.grass(sd,y0,y1,n,col,h0,h1,w)}</g>`;
/* far birds crossing slowly */
const flock=(y,dur,col='#1a1418')=>`<g class="drift" style="animation-duration:${dur}s"><g class="abird" style="animation-duration:${dur*1.4}s"><path d="M-40 ${y}l10 6l10 -6M20 ${y+20}l8 5l8 -5M-70 ${y+30}l8 5l8 -5" stroke="${col}" stroke-width="2.5" fill="none"/></g></g>`;
/* glints on snow: a few points that catch and let go of the light */
const glints=(sd,n,x0,x1,y0,y1,col='#ffffff')=>{const r=rng(sd);let o='';for(let i=0;i<n;i++)o+=`<circle cx="${f(x0+r()*(x1-x0))}" cy="${f(y0+r()*(y1-y0))}" r="${f(1.2+r()*1.6)}" fill="${col}" class="tw" style="animation-delay:-${f(r()*6)}s;animation-duration:${f(2.5+r()*4)}s"/>`;return o};
const SEAC={spring:[SAF,ROSE,LICH],summer:[SAF,EMB,LICH],fall:[AGOLD,EMB,ROSE],winter:[GLAC,TEAL,'#b48cff'],pre:[GLAC,'#b48cff',TEAL]};
const sc=s=>SEAC[SEA(s)];

const MORE={
 arc_dawn:(s,n)=>{const L=DLv(),p=pal(s,n),t=n.eve?0:Math.min(s.arc_t||0,3),sy=n.eve?640:n.pre?700:600-t*70;
  return (n.pre?A.lightLines(7001,1+L,140,420,[GLAC,'#b48cff',TEAL],.18+L*.08,1.4)+A.motes(7002,0,1600,500,860,8,'#c8d0f0')
     :hue(n.eve?1100:820,sy,320,170,.3)+A.clouds(p,820,sy,3)+flock(300,70))
   +A.rips(7003,[[380,790,70],[520,800,50]],p.lite)
   +wg(7004,840,900,60,'#0f120e',26,64,2,6)
   +(n.eve?A.biolum(7005,BIO(6+L*3),200,1400,620,860,[SAF,'#9dff9a',ROSE],.8):'')},
 arc_wall:(s,n)=>{const L=DLv(),full=n.full,ch=HS.chapterOf(s),lit=full?6:({arc_ch2:1,arc_ch3:3,arc_ch4:5,arc_ch5:6,arc_ch6:6})[ch]||1;
  const cols=['#9fbf7f','#c4cf6f','#e0b85a','#d49a4c','#c0713c','#b9cbe0'];let b='';
  for(let i=0;i<lit;i++)b+=A.bloom(f(302+i*193),370,f(110+L*20),cols[i],.16+L*.07);
  return b+hue(1490,350,180,260,.24,[SAF,ROSE,AGOLD])
   +A.lightLines(7011,full?4:1,180,580,cols.slice(0,lit+1),.14+L*.1,1.6)
   +(full?A.breathe(780,370,260,SAF,3,.3):'')},
 arc_orchard:(s,n)=>{const L=DLv();
  return hue(900,520,300,180,.28,[SAF,ROSE,'#ffd8e8'])
   +A.bloom(300,520,130,'#ff8ad8',.12+L*.06)+A.bloom(1320,500,140,'#ff8ad8',.12+L*.06)
   +(L>=1?A.biolum(7021,BIO(8+L*3),100,1500,380,760,[SAF,LICH,'#ff8ad8'],.7):A.motes(7022,200,1400,420,760,8,SAF))
   +wg(7023,820,900,60,'#151c12',26,64,2,6.6)
   +(L>=2?A.kaleido(`<ellipse cx="300" cy="380" rx="7" ry="16" fill="#ffe0ee" opacity=".3"/>`,5,300,470):'')},
 arc_mseed:(s,n)=>{const d=n.d||0;
  return A.breathe(800,450,200,d==2?'#6ff7d8':SAF,3,.28+d*.06)
   +A.biolum(7031,BIO(10+d*5),140,1460,120,820,[SAF,'#9dff9a',LICH],1)
   +A.lightLines(7032,2+d,260,660,[SAF,AGOLD,'#9dff9a'],.24+d*.08,1.6)
   +(d==2?A.mandala(800,450,330,10,['#9dff9a',SAF,'#6ff7d8'],7033,.3):'')},
 arc_north:(s,n)=>{const L=DLv(),sea=n.coat==2||n.newc?'spring':SEA(s),p=SP[sea],w=sea=='winter',cs=SEAC[sea];
  const sx=n.stag?(n.stag==2?1320:1280):0;
  return hue(1100,560,360,170,.26,cs)+A.clouds(p,1100,560,3)
   +(w?A.snow(7041,20,0,1600)+glints(7042,12,0,1600,640,880):A.motes(7043,0,1600,420,820,10,cs[0]))
   +(sx?A.bloom(sx,560,f(90+L*30),GLAC,.16+L*.08)+(L>=2?A.breathe(sx,540,120,GLAC,3,.26):''):'')
   +(n.newc?A.biolum(7044,BIO(10),900,1500,420,760,[SAF,'#ff8ad8',LICH],.8):'')
   +(n.coat&&!n.newc?wash(1330,560,120,200,SAF,.12):'')},
 arc_summer:(s,n)=>{const L=DLv(),p=n.eve?A.PAL.late:SP.summer;
  return hue(n.eve?1000:800,n.eve?620:380,340,200,.26,n.eve?[ROSE,EMB,'#b48cff']:[SAF,EMB,LICH])
   +(n.eve?A.biolum(7051,BIO(8+L*3),100,1500,600,860,[SAF,'#9dff9a',ROSE],.8):A.clouds(p,800,380,3)+flock(260,80))
   +wg(7052,800,900,60,'#2a2a16',30,80,2,5.6)
   +A.shimmer(7053,1120,1600,780,880,10,'#fff0c8')},
 arc_grass:(s,n)=>{const L=DLv();
  return hue(900,460,320,200,.28,[SAF,AGOLD,LICH])+A.clouds(SP.summer,900,520,3)
   +(L>=1?A.biolum(7061,BIO(8+L*3),200,1400,520,860,[SAF,LICH,'#9dff9a'],.7):'')
   +flow('M0 880C300 850 560 890 800 860S1300 870 1600 850',AGOLD,1.8,.14+L*.12,18)
   +(n.deer==2?A.breathAt(1060,672):'')},
 arc_mroots:(s,n)=>{const d=n.d||0;
  return A.fractal(7071,800,-10,150,90,7,AGOLD,2.4,.3+d*.1,24)+A.fractal(7072,380,-10,110,94,6,VERD,1.8,.26+d*.08)+A.fractal(7073,1260,-10,120,86,6,TEAL,1.8,.26+d*.08)
   +flow('M380 520C520 440 660 560 800 480S1120 420 1260 500',AGOLD,2.2,.4+d*.12,9)
   +flow('M360 700C560 640 700 760 800 700S1100 640 1240 640',TEAL,1.8,.3+d*.1,12,4)
   +A.biolum(7074,BIO(10+d*5),80,1520,120,860,[AGOLD,TEAL,'#9dff9a'],.9)
   +(d==2?A.breathe(800,450,220,AGOLD,3,.3):'')},
 arc_river:(s,n)=>{const L=DLv();
  return hue(700,600,380,120,.26,[SAF,ROSE,GLAC])
   +A.lightLines(7081,2+L,650,800,[GLAC,VERD,'#fff4dc'],.16+L*.1,1.4)
   +A.mist(600,.08,7082,'#e8f0f4')
   +A.motes(7083,200,1500,560,820,8,'#f0f8ff')
   +(L>=2?A.breathe(800,720,160,GLAC,3,.24):'')},
 arc_screen:(s,n)=>{const L=DLv();
  return hue(600,300,300,200,.26,[SAF,EMB,LICH])+A.clouds(SP.summer,500,300,2)
   +`<g class="sway" style="animation-duration:7.5s">${[0,1,2,3].map(i=>`<path d="M${1070+i*40} 300Q${1066+i*40} 320 ${1072+i*40} 338" stroke="#a8b870" stroke-width="2" fill="none" opacity=".5"/>`).join('')}</g>`
   +A.ffly(7091,300,900,480,640,2)
   +(L>=1?A.lightLines(7092,1,560,640,[SAF,LICH],.16,1.2):'')},
 arc_storm:(s,n)=>{const st=n.st||0,p=st==2?A.PAL.late:null;
  if(st==2)return hue(900,420,420,220,.22,[SAF,ROSE,GLAC])+A.motes(7101,0,1600,500,860,10,'#f4ecff')+A.shimmer(7102,0,1600,640,880,14,'#e8e2f0')+`<g class="drift" style="animation-duration:20s">${A.mist(500,.12,7103,'#e8e2f0')}</g>`;
  return A.glow(1300,260,520,200,st==1?.16:.08,'flick')+wg(7104,620,900,90,'#2a3020',30,70,1.8,st==1?2.6:4.2)
   +A.leaves(7105,st==1?10:4,0,1600,300,['#3a4a2a','#5a6a3a','#2a3420'])
   +(st==1?A.rips(7106,[[620,840,40],[980,860,50],[1300,820,36]],'#c8c8dc'):A.mist(560,.1,7107,'#a89ab8'))},
 arc_fall:(s,n)=>{const L=DLv(),p=n.eve?A.PAL.dusk:SP.fall;
  return hue(n.eve?1100:900,n.eve?640:520,360,190,.3,[AGOLD,EMB,ROSE])+A.clouds(p,900,520,3)+flock(220,64,'#2a2030')
   +wg(7111,820,900,60,'#1a1410',28,66,2,5.8)
   +(n.eve&&L>=1?A.biolum(7112,BIO(6+L*3),200,1400,620,860,[AGOLD,ROSE,'#9dff9a'],.8):'')},
 arc_apples:(s,n)=>{const L=DLv(),r=rng(7121);let ap='';
  for(let i=0;i<7;i++){const x=800+(r()-.5)*560,y=760-(160+r()*300)*1.1;ap+=A.bloom(f(x),f(y),f(18+L*8),i%2?ROSE:AGOLD,.24+L*.1)}
  return ap+hue(1100,500,320,180,.26,[AGOLD,EMB,ROSE])
   +A.leaves(7122,8,300,1500,240,[AGOLD,EMB,ROSE])
   +A.ffly(7123,900,1100,780,860,3)
   +(L>=2?A.breathe(800,420,240,AGOLD,3,.26):'')},
 arc_mapple:(s,n)=>{const d=n.d||0;
  const seed=`<path d="M800 330Q822 380 800 420Q778 380 800 330Z" fill="#3a1a10" stroke="#ffb070" stroke-width="2" opacity=".55"/>`;
  return A.kaleido(seed,5,800,450,false)+A.breathe(800,450,180,'#ffb070',3,.26+d*.06)
   +A.biolum(7131,BIO(10+d*5),100,1500,100,820,[EMB,'#ff8ad8',SAF],1)
   +A.lightLines(7132,2+d,200,700,[SAF,'#ff8ad8',EMB],.22+d*.08,1.6)
   +(d==2?A.mandala(800,450,340,10,[EMB,'#ff8ad8',SAF,LICH],7133,.32):'')},
 arc_kite:(s,n)=>{const L=DLv(),kf=n.kf||0;
  return hue(600,420,320,200,.26,[AGOLD,SAF,ROSE])+A.clouds(SP.fall,700,520,4)
   +wg(7141,800,900,50,'#1a1410',30,70,2,3.6)
   +(kf==2?A.bloom(1300,140,40,SAF,.4)+(L>=2?A.lightLines(7142,2,120,420,[SAF,'#ff8ad8',GLAC],.3,1.4):''):kf==1?A.bloom(1100,250,60,ROSE,.22):'')
   +flock(240,58,'#2a2030')},
 arc_wood:(s,n)=>{const L=DLv();
  return hue(600,560,340,180,.28,[AGOLD,EMB,ROSE])
   +A.leaves(7151,8,300,1600,220,[AGOLD,EMB,'#d8a040'])
   +A.motes(7152,900,1100,560,760,6,'#f0c890')
   +(L>=1?A.breathe(1000,730,70,AGOLD,3,.2+L*.06)+A.lightLines(7153,1,560,640,[AGOLD,EMB],.18,1.2):'')},
 arc_winter:(s,n)=>{const L=DLv();
  return hue(110+104*1.05,360+130*1.05,180,130,.3)
   +glints(7161,16,0,1600,580,880)
   +A.mist(560,.1,7162,n.eve?'#8a90c8':'#e8ecf8')
   +(n.eve?A.biolum(7163,BIO(6+L*3),0,1600,140,480,[GLAC,TEAL,'#b48cff'],.6):flock(240,90,'#3a4058'))},
 arc_window:(s,n)=>{const L=DLv();
  /* frost drawn on the glass from the corners, holding still once drawn, breathing faintly */
  return A.fractal(7171,644,576,60,-50,5,GLAC,1.4,.28+L*.08,32)+A.fractal(7172,1176,576,60,-130,5,GLAC,1.4,.28+L*.08,32)+A.fractal(7173,644,124,50,40,4,'#e8f4ff',1.2,.22,30)
   +hue(250,540,260,180,.3)
   +A.motes(7174,100,500,360,700,8,'#ffd8a0')
   +(L>=2?A.breathe(800,640,140,SAF,3,.22):'')},
 arc_msnow:(s,n)=>{const d=n.d||0;
  return (d>=1?A.kaleido(A.fractal(7181,800,450,90,-90,5,GLAC,1.6,.5,34),6,800,450,false):'')
   +A.biolum(7182,BIO(10+d*5),60,1540,60,860,[GLAC,TEAL,'#b48cff'],1)
   +A.lightLines(7183,2+d,160,760,[TEAL,GLAC,'#b48cff'],.2+d*.08,1.4)
   +A.breathe(800,450,260,TEAL,3,.2+d*.06)},
 arc_table:(s,n)=>{const L=DLv();
  return hue(800,300,420,260,.28)
   +A.steam(420,604,3,26,7191)+A.steam(700,584,2,24,7192)+A.steam(980,604,3,26,7193)
   +(n.four?A.bloom(1260,600,f(70+L*20),SAF,.22+L*.08):'')
   +(s.arc_wrote&&n.k!='arc_write'?A.bloom(560,600,60,SAF,.26):'')
   +(L>=2?A.lightLines(7194,2,520,640,[SAF,ROSE],.2,1.2):'')},
 arc_bins:(s,n)=>{const L=DLv(),op=n.door==2;
  return hue(600,190,220,200,.32)
   +A.rips(7201,[[300,662,40]],'#c8bedc')
   +(op?A.rays(1150,420,7,900,140,90,7202,.5)+A.breathe(1150,520,200,SAF,3,.34)+A.lightLines(7203,3,360,700,[SAF,AGOLD,'#ff8ad8'],.3,1.6)
     :n.door?A.bloom(1150,560,120,GLAC,.12+L*.06):'')
   +(n.coat&&!op?A.bloom(1000,420,140,TEAL,.08+L*.05)+A.biolum(7204,BIO(4+L*2),880,1120,300,620,[TEAL,GLAC],.7):'')},
 arc_under:(s,n)=>{const L=DLv(),ms=[[500,780],[650,820],[950,820],[1100,780]];let h='';
  if(n.hol)ms.forEach(([x,y],i)=>h+=A.bloom(x,y-2,f(50+L*12),[SAF,GLAC,'#9dff9a','#b48cff'][i],.3+(n.hol==2?.15:0)));
  return h+hue(800,420,520,320,.22)
   +flow('M0 60C300 120 520 30 800 90S1300 40 1600 110',AGOLD,2,.24+L*.1,16)+flow('M0 150C340 110 600 200 900 140S1340 180 1600 130',VERD,1.5,.18+L*.08,21,8)
   +(n.hol==2?A.breathe(800,850,90,SAF,3,.4):A.motes(7211,300,1300,600,860,8,'#fff0c8'))},
 arc_mvoid:(s,n)=>{const d=n.d||0;
  return A.biolum(7221,BIO(10+d*6),100,1500,80,820,['#b48cff',GLAC,SAF],.9)
   +A.breathe(800,450,240,d==2?SAF:'#b48cff',3,.26+d*.08)
   +A.lightLines(7222,1+d,200,700,[SAF,GLAC,'#b48cff'],.18+d*.08,1.3)
   +(d==2?A.mandala(800,450,300,12,[SAF,'#ff8ad8',GLAC,'#9dff9a'],7223,.34):'')},
 arc_road:(s,n)=>{const L=DLv();
  return hue(800,620,360,120,.2,[ULTRA,'#b48cff',GLAC])
   +A.biolum(7231,BIO(5+L*3),640,960,620,880,[GLAC,TEAL,SAF],.7)
   +A.mist(600,.12,7232,'#9aa0d0')
   +A.meteor(1180,120,7,24)
   +(L>=2?A.lightLines(7233,2,600,820,[SAF,GLAC],.22,1.3):'')},
 arc_card:(s,n)=>{const L=DLv();
  return A.bloom(800,420,f(150+L*30),SAF,.18+L*.05)
   +A.breathe(800,420,160,'#b48cff',3,.18+L*.05)
   +A.biolum(7241,BIO(6+L*3),200,1400,500,860,[GLAC,'#b48cff',SAF],.7)}
};
Object.keys(MORE).forEach(k=>{const b=LIVE[k],m=MORE[k];LIVE[k]=(s,n)=>(b?b(s,n):LDEF)+m(s,n)});

/* still colour laid into the painting: warmer bands at the horizon, deeper shadow, seasons in full colour */
const PAINT={
 arc_dawn:(s,n)=>n.pre?wash(800,640,900,120,ULTRA,.24):wash(820,560,900,120,ROSE,.22)+wash(430,790,300,62,SAF,.14)+wash(1300,820,400,120,PLUM,.22),
 arc_wall:(s,n)=>wash(1490,350,160,240,SAF,.18)+wash(800,800,900,120,PLUM,.2),
 arc_orchard:(s,n)=>wash(900,520,900,120,ROSE,.2)+wash(800,820,900,100,VERD,.14),
 arc_north:(s,n)=>{const sea=n.coat==2||n.newc?'spring':SEA(s);return wash(1100,560,900,110,SEAC[sea][1],.18)+wash(300,800,500,140,sea=='winter'?ULTRA:PLUM,.16)},
 arc_summer:(s,n)=>wash(800,520,900,100,n.eve?ROSE:SAF,.2)+wash(1300,820,420,90,VERD,.16),
 arc_grass:(s,n)=>wash(900,560,900,120,SAF,.18)+wash(800,880,900,90,LICH,.1),
 arc_river:(s,n)=>wash(800,720,900,100,VERD,.2)+wash(700,500,600,90,ROSE,.14),
 arc_screen:(s,n)=>wash(500,380,600,160,SAF,.14),
 arc_storm:(s,n)=>(n.st||0)==2?wash(900,480,900,140,ROSE,.16):wash(800,260,900,200,PLUM,.24),
 arc_fall:(s,n)=>wash(900,540,900,120,EMB,.2)+wash(260,480,320,200,AGOLD,.14),
 arc_apples:(s,n)=>wash(1100,520,800,140,EMB,.18)+wash(800,880,900,80,PLUM,.18),
 arc_kite:(s,n)=>wash(600,460,800,160,AGOLD,.16),
 arc_wood:(s,n)=>wash(600,580,800,140,EMB,.18)+wash(1300,820,400,100,PLUM,.2),
 arc_winter:(s,n)=>wash(900,560,900,120,n.eve?ULTRA:GLAC,n.eve?.26:.16)+wash(219,496,220,150,EMB,.16),
 arc_window:(s,n)=>wash(910,350,300,240,GLAC,.16)+wash(250,560,300,200,EMB,.16),
 arc_table:(s,n)=>wash(800,640,700,120,EMB,.14)+wash(100,300,260,400,PLUM,.2)+wash(1500,300,260,400,PLUM,.2),
 arc_bins:(s,n)=>wash(1150,560,260,300,n.door==2?SAF:PLUM,n.door==2?.3:.2),
 arc_under:(s,n)=>wash(800,760,600,130,EMB,.16)+wash(800,120,900,140,PLUM,.18),
 arc_road:(s,n)=>wash(800,560,900,140,ULTRA,.2),
 arc_card:(s,n)=>wash(800,760,900,120,ULTRA,.22)
};
Object.keys(PAINT).forEach(k=>{const b=ART[k],m=PAINT[k];ART[k]=(s,n)=>b(s,n)+m(s,n)});

/* how deep each moment runs (art metadata only). The storm and the taking stay at 0; thresholds and the last pages go deepest */
const DEPTH={
 arc_wake:1,arc_wlisten:2,arc_eve2:2,arc_pencil:1,
 arc_orch:1,arc_plantwatch:1,arc_seed:1,arc_bloom:2,arc_seedup:1,
 arc_north:1,arc_wave:2,arc_nwatch:2,arc_coatpage:1,arc_stagdraw:0,arc_stagstay:2,arc_stagsoft:2,
 arc_sum:1,arc_grass:1,arc_feet:2,arc_ear:2,arc_deer:1,arc_tree:2,arc_grassup:1,
 arc_rmid:1,arc_rlisten:2,arc_somebody:1,arc_th7:1,
 arc_storm0:0,arc_storm1:0,arc_storm2:0,arc_storm3:0,arc_storm4:1,arc_eve3:2,
 arc_fall:1,arc_pickwatch:1,arc_bite:2,arc_appleup:1,arc_kfly:1,arc_khold:1,arc_klet:2,arc_askwood:1,arc_readwood:1,
 arc_n4:1,arc_n4draw:0,arc_n4take:0,arc_n4soft:2,arc_n4rel:2,arc_eve4:2,
 arc_win:1,arc_window:1,arc_nothing:2,arc_winup:1,arc_four:2,arc_write:1,arc_wrote:2,
 arc_n5:1,arc_n5rel:2,arc_bins:1,arc_binsit:2,arc_twice:2,arc_eve5:2,
 arc_thaw:2,arc_under0:3,arc_under1:2,arc_walls:1,arc_outline:1,arc_sit0:1,arc_sit1:2,arc_sit2:2,arc_hollows:3,arc_risen:2,
 arc_last:3,arc_cairn:1,arc_carry:2,arc_coat:3,arc_waveback:2,arc_fin:3,arc_off:1
};
[ch2,ch3,ch4,ch5,ch6,loop].forEach(o=>Object.keys(DEPTH).forEach(k=>{if(o[k])o[k].dream=DEPTH[k]}));

/* ================= things you can touch ================= */
const C2=s=>HS.chapterOf(s)=='arc_ch2',C6=s=>HS.chapterOf(s)=='arc_ch6';
const HOTS={
 arc_dawn:[
  {id:'th1',label:'A scrap on the barn step',at:[1225,562,50,30],when:(s,n)=>!n.pre&&!n.eve,snd:'paper_1',t:["Under a stone on the barn step, a scrap of paper:",{l:"JUNE 9. LEFT THE PAIL ON THE STEP THROUGH THE MORNING CHORES. BY NOON IT SMELLED SHARP. BY SUPPER, CLABBER."},"On the back, in crayon: a pail under a huge yellow sun, green stink lines rising off it, and a goat holding her nose."],t2:"Milk is alive. Left in the sun, it goes on being alive, just not for you."},
  {id:'th4',label:'The raised bed',at:[670,616,120,34],when:(s,n)=>!n.eve,snd:'crumble_1',t:["Tucked under the edge board of the raised bed, a note:",{l:"THE CELLAR IS A PROMISE. BUT EVERY SPRING THE BEDS GO GRAY AND TIRED, LIKE DOUGH THAT FORGOT TO RISE. AMIYA PUT HER EAR TO ONE AND SAID IT WAS GROWLING."}],t2:"You put your ear to it. Nothing. Then, maybe, something. Like a stomach in another room."},
  {id:'cat',label:'The grey cat',at:[440,548,45,45],when:(s,n)=>!n.pre&&!n.eve,snd:['arc_cat',{v:.08}],t:["The grey cat looks at you as if you were the one who's new here, which is fair. She closes her eyes slowly at you, and you find yourself doing it back."],t2:"She has not moved. She has been teaching the whole time."},
  {id:'ash',label:'The fire ring',at:[860,690,110,50],t:s=>s.lit?"Last night's fire is a round of grey ash, perfectly settled. It held its shape all night after there was nothing left to hold.":"A ring of stones and cold grey ash from some other night. Someone's fire, kept, and let go.",snd:['crumble_1',{v:.06}]},
  {id:'pond',label:'The pond',at:[430,790,220,60],t:(s,n)=>n.pre?"The ice on the pond has gone grey and soft. Under it, something is already moving.":"The pond breathes mist into the cold air. A frog says one word and thinks better of it.",snd:'frog'},
  {id:'barn',label:'The barn',at:[1220,400,170,120],t:(s,n)=>n.pre?"A lantern is lit in the cellar mouth beside the barn. Small, steady, waiting.":"Swallows go in and out under the eaves so fast they leave the air behind them still moving.",snd:['swallow_1',{v:.08}]}
 ],
 arc_wall:[
  {id:'chart',label:'The painted year',at:[780,370,560,220],t:s=>["Six bands. The coloured ones are the ones you have lived. The rest are pencil, waiting.",{l:"Read it as a rhythm, not a rulebook."}],snd:['arc_page',{v:.1}]},
  {id:'drawing',label:"The child's drawing",at:[330,715,110,80],t:"Pencil, mostly. A few things in colour. When you learn it, it gets colours.",snd:['paper_1',{v:.1}]},
  {id:'pins',label:'The pot of pins',at:[1460,540,70,40],t:"Blank cards, a pot of pins. Enough for a whole year of not knowing yet.",t2:"There are always a few more cards than you think you'll need."},
  {id:'window',label:'The window',at:[1490,350,70,170],t:"Morning comes in sideways and lies across the floorboards like a cat.",snd:'chime'},
  {id:'corner',label:'A note in the corner',at:[1340,640,60,30],t:[{l:"When you can put the whole year on this wall, you won't need my notes anymore."}]},
  {id:'card',label:'Your card',at:[262,415,40,30],when:s=>s.arc_card,t:"Your card, still blank. It looks less like a question every time you see it."}
 ],
 arc_orchard:[
  {id:'old',label:'The oldest tree',at:[300,420,180,170],t:"Its bark is cracked into plates like a dry riverbed. Bees go in and out of a hole halfway up. It has been blooming here since before anyone counted.",snd:['arc_bee_1',{v:.06}]},
  {id:'young',label:'The young tree',at:[960,640,60,100],t:s=>s.arc_plum?"Your plum. Four leaves. It doesn't look like much. Underneath, it is already reaching.":"Its roots in wet sacking, a few buds swelling. Waiting the way only trees can.",snd:['mud_1',{v:.06}]},
  {id:'jar',label:'The seed jar',at:[193,745,40,40],t:"Plum stones, dried. Plant some. Save some.",snd:['jar_1',{v:.08}]},
  {id:'bees',label:'The bees',at:[1320,430,150,120],t:["You stand so close the hum is in your teeth. Not one bee minds you.","They go flower to flower, and the trees go on being trees, and between them, without anyone deciding it, next year's fruit."],snd:['arc_bee_2',{v:.07}]},
  {id:'spade',label:'The spade',at:[1080,660,40,80],t:"The handle is worn pale and smooth in two places, exactly where two hands go."}
 ],
 arc_mseed:[
  {id:'leaves',label:'The folded leaves',at:[800,450,200,90],t:"Two leaves, pressed face to face like hands in a prayer nobody taught them.",snd:'chime'},
  {id:'root',label:'The tucked root',at:[1050,470,60,60],t:"The root tip. When it moves, it will already know which way is down.",snd:'bub'},
  {id:'shell',label:'The shell',at:[800,240,240,50],t:"Hard as bone. It isn't a wall. It's a coat for the winter."}
 ],
 arc_north:[
  {id:'post',label:'The old post',at:[420,640,40,170],t:s=>SEA(s)=='fall'&&!s.arc_rel?"The bow hangs on it, string slack. The post is worn smooth at shoulder height, where hands have rested.":"The post is worn smooth at shoulder height, where hands have rested. People stood here a long time doing nothing much.",snd:['wood_knock_1',{v:.06}]},
  {id:'bales',label:'The bales',at:[1000,580,90,60],t:s=>snowy(s)?"Humps of snow. Under each one, last summer, dry and sweet.":"Faded rings painted on them. Pocked in the middle, a few holes low. Thousands of arrows, shot slowly enough to learn from."},
  {id:'figure',label:'The one in the long coat',at:[1330,500,40,100],when:(s,n)=>n.coat==1,t:"Too far to see a face. Standing the way someone stands who has stood there before, often."},
  {id:'stag',label:'Something pale',at:[1290,520,120,100],when:(s,n)=>n.stag,t:"It is there. It is breathing. That is all it is doing, and it is doing it completely.",snd:'breath'},
  {id:'mist',label:'The mist',at:[800,600,300,50],t:"The mist moves over the field like breath over a mirror. For a moment the far end of the field and the near end are the same grey.",snd:['loop_wind_1',{v:.05}]},
  {id:'tracks',label:'The tracks',at:[980,730,180,60],when:s=>snowy(s),t:"Split hooves, walking. Each print a little blue at the bottom where the snow is packed. It came this way and didn't hurry."},
  {id:'new',label:'The new one, by the house',at:[330,770,40,50],when:(s,n)=>n.newc,t:"They hold their elbows against the cold. They look at everything. You remember exactly how that felt, and how little you knew it was the beginning."}
 ],
 arc_summer:[
  {id:'plum',label:'Your plum',at:[900,600,50,70],when:s=>s.arc_plum,t:"A handful of leaves, very green. It doesn't look like it's growing. It is. Underneath, mostly."},
  {id:'ditch',label:'The full ditch',at:[1300,820,160,50],t:"Snowmelt from the high country, still cold in the middle of summer. Winter, arriving late and in pieces.",snd:['splash_1',{v:.06}]},
  {id:'heat',label:'The heat',at:[800,220,320,90],t:"The air over the field wavers. The ridge looks like it's underwater."},
  {id:'barn',label:'The barn',at:[1220,420,170,120],t:"The goat in the shade of the doorway, eyes shut, chewing. Summer is her favourite thing to do nothing in.",snd:['goat_3',{v:.06}]},
  {id:'insects',label:'The grass',at:[400,780,220,70],t:"Grasshoppers go up in front of every step like sparks off a fire.",snd:'click'}
 ],
 arc_grass:[
  {id:'shoes',label:'The small shoes',at:[300,800,80,30],when:(s,n)=>n.k=='arc_grass',t:["Under one of them, a crayon drawing folded small: two bare feet, each with a small ear drawn on the sole, standing on brown earth full of worms. Under it:",{l:"Shoes make the ground quiet."}]},
  {id:'ants',label:'The ants',at:[700,852,100,22],t:["A long line of them, every one carrying something, none of them running.","You remember a drawing of exactly this, every leg counted, and under it, in a father's hand: \"Why are you walking so fast? The ants aren't late.\""]},
  {id:'heads',label:'The seed heads',at:[1100,400,240,90],t:"Every seed head bows the same way: the way the wind goes, most days. The grass has been keeping a record."},
  {id:'sky',label:'The sky',at:[800,160,320,90],t:"So blue it hums. A hawk turns in it, very high, not flapping, and you feel the turn in your own stomach."},
  {id:'deer',label:'The deer',at:[1300,610,60,50],when:(s,n)=>n.deer==1,t:"It stops, lifts its head, listens. Then goes on. It has decided you are weather."}
 ],
 arc_mroots:[
  {id:'thread',label:'A golden thread',at:[800,460,240,70],t:"Light runs along it and away, then back, like a word passed down a long table.",snd:'chime'},
  {id:'root',label:'A root',at:[790,300,60,200],t:"A root like a pale tree upside down. Its hairs are drinking from the dark crumbs, one cell at a time.",snd:'bub'},
  {id:'shiver',label:'A shiver',at:[1250,300,110,110],t:"A footstep, far above, arrives here as a tremor in the threads. The field knows the deer is coming before you do.",snd:'breath'}
 ],
 arc_river:[
  {id:'th5',label:'The drawing on the post',at:[220,630,40,60],t:["In the jar lid, a crayon drawing: the garden at the top, and a blue line running from it down and down, off the bottom edge. Where the blue goes wide and wiggly, a big grey fish, and a tall someone with no face, waving.",{l:"WHERE DOES THE DITCH GO ALL DAY? SOMEBODY IS DOWN THERE."}],snd:['paper_1',{v:.1}]},
  {id:'ford',label:'The ford',at:[770,710,260,50],t:"Flat stones set across the wide shallows, each one a stride apart. Someone's legs set these.",snd:['step_stone_1',{v:.08}]},
  {id:'heron',label:'The heron',at:[1260,550,40,90],t:"It stands on one leg so long you start to wonder if it's a stick. Then it isn't.",snd:['heron_1',{v:.08}]},
  {id:'deep',label:'The narrow place',at:[1380,690,180,40],t:"Upstream the river narrows, and goes quiet, and dark, and fast. The quiet is the part to respect."},
  {id:'fish',label:'The fish',at:[640,790,70,24],t:"It holds in the current, working just hard enough to stay where it is.",snd:['plop_2',{v:.06}]}
 ],
 arc_screen:[
  {id:'screen',label:'The drying screen',at:[600,590,260,70],t:"Mint, nettle, calendula, laid out thin. The sun does the work. The screen just keeps the flies off."},
  {id:'rings',label:'The apple rings',at:[470,608,70,30],t:"Leathery, sweet, last year's apples. You eat one. It tastes like a fall you weren't here for."},
  {id:'cloth',label:'The rolled cloth',at:[1250,420,110,40],t:"Tied in three places. Someone tied it carefully, meaning to come back.",snd:['cloth_1',{v:.08}]},
  {id:'rule',label:'The carved board',at:[1250,562,120,40],t:["Carved deep, years ago: ALWAYS TRUST THE LAND. Under it, scratched through the word ALWAYS, newer and smaller, in a different hand:",{l:"Trust the land. Check the sky. Ask someone who's lived here longer than you. Aja."}]},
  {id:'herbs',label:'The hanging herbs',at:[1120,300,100,60],t:["Bundles hanging head down from a nail. Tied to one, a tag:",{l:"Ask the plant first. Then listen."}]}
 ],
 arc_storm:[
  {id:'sky',label:'The sky',at:[1200,220,380,140],t:(s,n)=>n.st==2?"The cloud goes east, dragging its grey skirts. Behind it the sky is washed so clean it hurts.":"The cloud has a shelf on the front of it like a lip. Under it, a curtain, grey, walking toward you.",snd:['arc_thunder',{v:.06}]},
  {id:'garden',label:'The garden',at:[420,680,140,40],t:s=>s.arc_cloth?"Under the cloth, everything still standing.":"The beds, open to the sky, the way he left them that July."},
  {id:'door',label:'The doorway',at:[100,560,90,200],t:"The door frame is cool and solid against your shoulder. Houses are for this."},
  {id:'hail',label:'The hailstones',at:[900,820,220,50],when:(s,n)=>n.st>=1,t:"You pick one up. Layered inside like an onion: it went up and down in the cloud, again and again, gathering itself, before it fell.",snd:['arc_hail',{v:.06}]},
  {id:'note',label:'The scrap on the door',at:[120,520,40,30],when:(s,n)=>n.st==2,t:[{l:"Afraid no more, walk into the stormy night."}]}
 ],
 arc_fall:[
  {id:'cotton',label:'The cottonwoods',at:[260,420,240,120],t:"Gold all the way down to the river. Their roots hold the bank. In a few weeks their leaves will be holding the ground.",snd:['loop_wind_1',{v:.05}]},
  {id:'geese',label:'The geese',at:[1080,180,120,50],t:"No one is in front for long. They take turns breaking the wind for each other, and the line keeps changing shape and never breaks."},
  {id:'plum',label:'Your plum',at:[900,600,50,70],when:s=>s.arc_plum,t:"Three red leaves left. It will let them go when it's ready, not before."},
  {id:'smoke',label:'The smoke',at:[460,280,60,80],t:"Woodsmoke from the chimney, going straight up in the still cold, then bending all at once where the wind is."},
  {id:'barn',label:'The barn',at:[1220,400,170,120],t:"Hay to the rafters. The goats are fat and smug about it.",snd:['goat_1',{v:.05}]}
 ],
 arc_apples:[
  {id:'th2',label:'A jar lid on the basket ledge',at:[360,740,40,25],t:["Folded into a jar lid on the ledge by the baskets, a note:",{l:"THE GOATS WASTE HALF THEIR HAY. THE HENS SCRATCH THE REST INTO THE MUD. AMIYA ASKED WHERE IT ALL GOES WHEN IT ROTS. I SAID: INTO EVERYTHING ELSE. SHE ASKED WHERE THAT IS."}],snd:['paper_1',{v:.1}]},
  {id:'ladder',label:'The ladder',at:[730,540,50,220],t:"A rung near the top is newer wood than the rest. Somebody fell, or nearly. Somebody fixed it.",snd:['creak_1',{v:.06}]},
  {id:'windfalls',label:'The windfalls',at:[990,835,120,30],t:["Ripe fruit and windfalls draw bears.",{e:"Pick as it ripens; clean up windfalls. Don't feed deer or elk. Wrap young trunks in hardware cloth before winter."}]},
  {id:'birds',label:'The waxwings',at:[1090,250,90,50],t:"Sleek, crested, tipped with wax-red at the wing. They eat with their whole bodies, and pass the apple bits beak to beak.",snd:['bird_small_2',{v:.07}]},
  {id:'scratch',label:'The marks on the trunk',at:[818,525,30,40],t:"Five long scratches, higher than your head. Everybody here is hungry for something."}
 ],
 arc_mapple:[
  {id:'frost',label:'The white threads',at:[800,300,260,90],t:"Mould, bright as frost, walking into the sweet. It isn't spoiling the apple. It's finishing it.",snd:'chime'},
  {id:'cells',label:'The swelling cells',at:[500,560,160,120],t:"Yeasts, budding, drinking the sugar the bruise let out. Each bud lets go and is its own.",snd:'bub'},
  {id:'deep',label:'The dark below',at:[800,760,300,80],t:"Under all of it, the soil, waiting with its mouth open, the way it has waited under every apple that ever fell."}
 ],
 arc_kite:[
  {id:'kite',label:'The kite',at:[1100,250,80,90],when:(s,n)=>n.kf==1,t:"It hangs on the wind and shivers, a red heartbeat. The string hums.",snd:['loop_wind_1',{v:.06}]},
  {id:'far',label:'A red dot',at:[1300,140,40,40],when:(s,n)=>n.kf==2,t:"Smaller. Smaller. There."},
  {id:'shed',label:'The shed',at:[250,620,100,80],t:"Dark inside, smelling of old string and apples. A nail with nothing on it, or something on it."},
  {id:'drawing',label:'The pinned drawing',at:[280,550,30,24],t:["Under the drawing of the kite with no string:",{l:"THE KITE KNOWS THE WAY UP."}]},
  {id:'valley',label:'The valley',at:[800,720,320,70],t:"From up here the whole land is small enough to hold in your eye: house, barn, orchard, the pale thread of the ditch. It looked so big the night you came."}
 ],
 arc_wood:[
  {id:'plank',label:'The plank',at:[610,307,160,30],t:[{l:"The most productive thing you can do in winter is rest."},"You read it twice. It still doesn't sound like a thing anyone in a hurry would believe."]},
  {id:'maul',label:'The maul',at:[990,640,60,100],t:"Heavy at one end and light at the other. It wants to fall. All you do is lift it.",snd:['arc_chop_1',{v:.06}]},
  {id:'rounds',label:'The rounds',at:[1320,770,150,60],t:"The end grain tells you which ones are ready: grey, checked, light. The pale heavy ones want another year.",snd:['wood_knock_1',{v:.08}]},
  {id:'stack',label:'The stack',at:[660,520,230,110],t:"Bark up, ends out, air between. The stack is a year of warmth, standing still.",snd:['wood_light_1',{v:.06}]}
 ],
 arc_winter:[
  {id:'window',label:'The lit window',at:[220,500,60,60],t:"Yellow in all that blue. From out here the house looks like it's holding something warm in its two hands.",snd:'tick'},
  {id:'tracks',label:'The tracks',at:[800,750,240,60],t:"Your own, from this morning. Already softening at the edges, the way footsteps do in snow, and in memory.",snd:['arc_snow_1',{v:.1}]},
  {id:'barn',label:'The barn',at:[1220,420,170,120],t:"The goats breathe in there. You can see it: a little steam at the gaps in the boards, coming and going.",snd:['goat_5',{v:.05}]},
  {id:'pond',label:'The frozen pond',at:[430,790,240,50],t:"White, and still. Under it, the frogs, sleeping in the mud, not dead, not quite alive, just waiting it out. You could learn a lot from a frog."},
  {id:'spruce',label:'The spruce',at:[1420,480,150,90],t:"Snow loads the branches until one tips and lets it go, all at once, and springs back up lighter. Then it starts to load again."}
 ],
 arc_window:[
  {id:'snow',label:'The snow',at:[900,330,250,190],t:"It doesn't fall so much as arrive. Every flake taking its time.",snd:'chime'},
  {id:'stove',label:'The stove',at:[250,520,110,140],t:"The iron ticks. Small fire, long heat.",snd:['tick_1',{v:.08}]},
  {id:'cat',label:'The cat',at:[790,610,70,40],when:(s,n)=>n.cat,t:"Master Bigu, asleep, purring, utterly certain that this is the most important thing anyone could be doing. She may be right.",snd:['arc_purr',{v:.08}]},
  {id:'frost',label:'The frost on the glass',at:[1100,200,60,60],t:"Ferns of ice on the glass. Nobody drew them. The cold and the wet did, meeting."}
 ],
 arc_msnow:[
  {id:'arm',label:'One arm',at:[800,230,70,140],t:"Branched, and branched again, each branch remembering the same moment of cold as all the others.",snd:'chime'},
  {id:'heart',label:'The centre',at:[800,450,60,60],t:"A speck of dust at the heart of it. All of this grew around almost nothing."},
  {id:'others',label:'The others',at:[1300,300,150,150],t:"Millions more, all falling. None of them in a hurry. None of them the same."}
 ],
 arc_table:[
  {id:'tin',label:'The tin of letters',at:[405,576,50,30],t:"Letters from neighbours, visitors, someone who stayed one summer, someone who didn't like it here. They kept all of them.",snd:['tin_1',{v:.08}]},
  {id:'wren',label:'A letter in round handwriting',at:[470,640,40,30],t:[{l:"I came up here broken, wanting someone to tell me what to do. They didn't fix me. They handed me a shovel."},"Signed Wren, who stayed one summer."]},
  {id:'drawing',label:'The drawing',at:[1000,574,60,36],t:"Four plates. A floating smile in the fourth chair.",snd:['paper_1',{v:.1}]},
  {id:'chair',label:'The fourth chair',at:[1350,520,60,130],t:"It doesn't match the others. Somebody made it later, for somebody later.",snd:['creak_2',{v:.06}]},
  {id:'lamp',label:'The lamp',at:[800,290,40,60],t:"Lamplight makes a room of the table, and the dark outside it doesn't matter."},
  {id:'letter',label:'Your letter',at:[560,600,40,30],when:s=>s.arc_wrote,t:"Folded, on the long table, where it was. A name on the outside you don't know yet."}
 ],
 arc_bins:[
  {id:'coat',label:'The coat on the peg',at:[1000,420,70,170],when:(s,n)=>n.coat,t:"Long, heavy wool, the hem stiff with mud. It smells of smoke and cold air. It would fit you.",snd:['cloth_1',{v:.08}]},
  {id:'lid',label:'The jar lid',at:[510,500,40,24],t:"Scratched with a nail, the letters gone over twice to make them deep.",snd:['jar_1',{v:.06}]},
  {id:'bins',label:'The sand bins',at:[280,650,180,40],t:s=>s.garden?"Your potatoes sleep in the sand, in the dark, in the cold. The cellar is a promise.":"Roots asleep in sand, in the dark, in the cold. The cellar is a promise."},
  {id:'door',label:'The low door',at:[1150,540,90,110],when:(s,n)=>n.door,t:(s,n)=>n.door==2?"Light the colour of bread. Warm air coming out of the hill like breath.":"Old wood. No handle on this side. You put your palm flat on it, and it's warm.",snd:['wood_knock_2',{v:.05}]},
  {id:'lantern',label:'The lantern',at:[600,200,40,60],t:"Its light reaches exactly as far as it reaches. Past that, you have to bring yourself."}
 ],
 arc_under:[
  {id:'drawings',label:'The drawings',at:[420,300,220,90],t:"Goats, the pile with a door in it, the fire circle, the tall man in the long coat. Every drawing on the wall is a year. Yours.",snd:['paper_1',{v:.08}]},
  {id:'outline',label:'The outline',at:[1150,390,60,130],t:s=>s.arc_who?["You drew yourself in.","You drew all of them in, and you.","You left it open."][s.arc_who-1]+" Under it, in blue capitals, very small: WHO IS HOLDING MY HAND. Under that, in a rounder hand: WHOEVER STANDS THERE.":"An outline nobody filled in, holding the small girl's hand."},
  {id:'roots',label:'The roots',at:[800,80,420,60],t:"Roots ribbon the ceiling. Somewhere above, they're a tree. Down here, they're a roof that is also listening.",snd:'tick'},
  {id:'hollows',label:'The hollows',at:[800,800,320,60],t:"Five hollows around the worn floor. Four with marks. One with nothing, and that's its mark.",snd:'chime'},
  {id:'floor',label:'The worn place',at:[800,730,220,40],t:"Worn smooth by people sitting, not working. Hold still, and the walls murmur: three voices laughing, far away and very close.",snd:'breath'}
 ],
 arc_mvoid:[
  {id:'centre',label:'The middle',at:[800,450,90,90],t:"There's nothing here, and it isn't empty. Like the inside of a bell, after.",snd:'chime'},
  {id:'edge',label:'Where the edge would be',at:[800,130,200,60],t:"You look for the edge. It's wherever you stop looking."},
  {id:'dark',label:'The dark around it',at:[1250,700,160,120],when:(s,n)=>!n.d,t:"Not black. Not anything. Like the dark behind your eyes when they're closed, and you notice it has been there the whole time."},
  {id:'marks',label:'The four marks',at:[420,450,70,70],when:(s,n)=>n.d>=1,t:"Ask, listen, let go, stay. Four ways around one thing that was never in the middle of anything."}
 ],
 arc_road:[
  {id:'cairn',label:'The cairn',at:[890,800,90,90],t:"Flat stones low, small ones high. It stops rocking when each one finds the stone under it. They all do, eventually.",snd:['arc_stone_1',{v:.1}]},
  {id:'far',label:'The road below',at:[800,620,80,40],t:"The road goes down into the dark the way it came up. Somewhere at the bottom, a city with its lights off, and someone with a hand on a door."},
  {id:'stars',label:'The river of stars',at:[800,220,320,110],t:"The same pale river you walked under the first night. You know its shape now, the way you know the ceiling of your own room."}
 ],
 arc_card:[
  {id:'mark',label:'The mark',at:[800,420,130,130],when:(s,n)=>n.glyph&&n.glyph!='all',t:(s,n)=>({hand:"An open hand. Ask.",ring:"A dot in a ring. Listen.",circle:"A circle. Let go.",eye:"An eye. Stay."})[n.glyph]},
  {id:'marks',label:'The four marks',at:[800,420,300,80],when:(s,n)=>n.glyph=='all',t:"Spring, summer, fall, winter. Ask, listen, let go, stay. And the fifth, that has no edge."},
  {id:'stars',label:'The stars',at:[800,200,320,100],t:"See you in the morning."},
  {id:'turn',label:'The slow turning',at:[1250,520,200,130],t:"Watch long enough and the whole sky turns, slowly, around one still point. Everything moving. Something not."},
  {id:'ridge',label:'The dark ridge',at:[400,800,240,70],t:"A line of no-stars along the bottom of the sky. Somewhere behind it, a house, a fire burned to coals, a goat asleep standing up."}
 ],
 /* the transformed loop: the gate remembers */
 gate:[{id:'arc_pail',label:'The pail by the post',at:[1240,840,50,40],when:s=>s.arc_round>0,t:"A pail, upside down by the gatepost, as if someone sat on it waiting.",opens:['Look under it','arc_pail']}]
};

/* ================= sound ================= */
const SNOW=['arc_snow_1','arc_snow_2','arc_snow_3'];
const bees=(k,v=.04)=>k.every([2,6],()=>k.play(['arc_bee_1','arc_bee_2'],{v:k.R(v*.5,v),pan:k.R(-.8,.8),w:.3}));
const BEDS={
 arc_dawn:k=>{k.wind(.06);k.birds(1);k.goatFar(.5,.04);k.loop('loop_trickle_1',.05,{pan:-.6,lp:1600});k.every([20,50],()=>k.play('arc_cat',{v:.03,pan:-.5,lp:2500}))},
 arc_dusk:k=>{const w=k.season=='winter';k.wind(w?.08:.05,w?300:380);k.crick(.14);k.frogs(.03,-.4);k.owls(.035);if(w){k.loop('loop_fire_1',.07,{lp:800,pan:-.5});k.crackle(3,.008,-.5,1500)}return 3},
 arc_thawb:k=>{k.loop('loop_drips_1',.18,{w:.5});k.loop('loop_trickle_1',.12,{pan:.4});k.wind(.05,300);k.owls(.03);return 4},
 arc_wall:k=>{k.noise('brown',{f:120,v:.04});k.every([4,10],()=>k.play(k.BIRDS,{v:.035,lp:1400,pan:.7,w:.3}));k.every([14,30],()=>k.play('tick_1',{v:.02,rate:.6,pan:.3}))},
 arc_orchard:k=>{k.wind(.05);k.birds(.6);bees(k,.06);k.noise('pink',{t:'bandpass',f:230,q:5,v:.012,lfo:[.3,.6]})},
 arc_mseed:k=>{k.hush(.06,240);k.hum(48,.012);k.every([6,14],()=>k.chime(.008,k.R(-.6,.6),true));return 3},
 arc_north:k=>{const w=snowy(k.S);k.wind(w?.12:.08,w?620:480);if(!w)k.birds(SEA(k.S)=='spring'?.7:.3);if(SEA(k.S)=='summer')k.crick(.12);if(SEA(k.S)=='fall'||w)k.every([18,40],()=>k.play('arc_crow',{v:.04,pan:k.R(-.8,.8),lp:3000,w:.6}))},
 arc_summer:k=>{k.wind(.05);k.crick(.18);k.birds(.4);bees(k,.04);k.loop('loop_trickle_1',.06,{pan:.7})},
 arc_grass:k=>{k.wind(.05,300);k.crick(.22);k.every([3,7],()=>k.pop(.012,k.R(-.4,.4)))},
 arc_mroots:k=>{k.hush(.07,180);k.hum(55,.012);k.crackle(4,.008,0,6000);k.every([4,9],()=>k.pulse(.025));return 3},
 arc_river:k=>{k.loop('loop_river_1',.28,{pan:-.2,lfo:.05});k.loop('loop_creek_1',.1,{pan:.4});k.wind(.05);k.birds(.3);k.every([30,70],()=>k.play('heron_1',{v:.04,pan:.6,lp:2500,w:.7}))},
 arc_screen:k=>{k.wind(.05);k.crick(.14);k.birds(.3);bees(k,.035);k.goatFar(-.5,.04)},
 arc_still:k=>{k.wind(.03,220);k.noise('brown',{f:90,v:.05,lfo:[.05,.5]});k.every([14,26],()=>k.play('arc_thunder',{v:.04,lp:700,pan:-.6,w:.8}),6);return 4},
 arc_storm:k=>{if(k.n.st==1){k.loop('arc_rain',.32,{lfo:.07});k.wind(.18,420);k.every([2,5],()=>k.play('arc_hail',{v:k.R(.03,.07),pan:k.R(-.7,.7),w:.3}));k.every([9,20],()=>k.play('arc_thunder',{v:.12,pan:k.R(-.6,.6),w:.8}),2)}else{k.loop('loop_trickle_1',.16,{lfo:.06});k.loop('loop_drips_1',.12,{pan:.4});k.birds(.4);k.frogs(.04,-.2)}return 2},
 arc_fall:k=>{k.wind(.1,450);k.birds(.3);k.every([20,45],()=>k.play('arc_crow',{v:.035,pan:k.R(-.8,.8),w:.6}));k.goatFar(.6,.04)},
 arc_apples:k=>{k.wind(.06);k.birds(.5);bees(k,.05)},
 arc_mapple:k=>{k.hush(.06,300);k.crackle(8,.01,0,3000);k.hum(62,.01);k.every([1.5,4],()=>k.bub(k.R(.008,.02),k.R(-.7,.7)));return 3},
 arc_kite:k=>{k.wind(.22,620);k.noise('pink',{t:'highpass',f:2200,v:.02,lfo:[.3,.8]})},
 arc_wood:k=>{k.wind(.07);k.birds(.3);k.every([22,50],()=>k.play('arc_crow',{v:.03,pan:-.6,w:.6}))},
 arc_winter:k=>{k.wind(.06,280);k.noise('pink',{t:'highpass',f:3000,v:.008,lfo:[.1,.6]});k.every([25,60],()=>k.play('arc_crow',{v:.03,pan:k.R(-.8,.8),lp:2400,w:.7}));k.goatFar(.6,.03)},
 arc_window:k=>{k.loop('loop_fire_1',.1,{lp:900,pan:-.5});k.crackle(4,.01,-.5,1800);k.loop('arc_purr',.05,{pan:.2,lp:1200});k.wind(.03,250);k.every([4,10],()=>k.play('tick_1',{v:.03,rate:.7,pan:-.5}))},
 arc_msnow:k=>{k.hush(.05,700);k.every([3,7],()=>k.chime(.01,k.R(-.8,.8)));return 3},
 arc_table:k=>{k.noise('brown',{f:120,v:.05});k.loop('loop_fire_1',.06,{lp:800,pan:-.7});k.crackle(3,.008,-.6,1500);k.every([5,12],()=>k.play('tick_1',{v:.02,rate:.6,pan:-.6}))},
 arc_bins:k=>{k.loop('loop_drips_1',.2,{w:.5});k.noise('brown',{f:90,v:.06});k.hum(40,.006);return 3},
 arc_under:k=>{k.hum(66,.012);k.hum(99,.006,.3);k.hush(.04,300);k.every([4,7],()=>{k.breath(.018,-.5);k.breath(.014,.4,1.3);k.breath(.012,0,2.2)});return 4},
 arc_mvoid:k=>{k.hush(.03,200);k.hum(33,.01);k.every([12,24],()=>k.chime(.006,k.R(-.5,.5),true));return 5},
 arc_road:k=>{k.wind(.1);k.crick(.06);k.owls(.04)},
 arc_card:k=>{k.wind(.025,300);return 4}
};
const ONE={
 arc_wake:k=>k.play(['bird_robin_1','bird_blackbird_2'],{v:.12,at:.6,pan:.4,w:.4}),
 arc_out:k=>k.play('door_open_1',{v:.1,rate:.8,w:.3}),
 arc_card1:k=>k.play('arc_page',{v:.12}),
 arc_plant1:k=>{k.play('mud_1',{v:.14});k.play('mud_2',{v:.12,at:.8})},
 arc_plant2:k=>{k.play('crumble_1',{v:.12});k.play('loop_pour_1',{v:.08,at:1.6,rate:.8})},
 arc_wave:k=>k.breath(.03,.4,null,.6),
 arc_coatpage:k=>k.play('paper_1',{v:.14}),
 arc_stagdraw:k=>k.play('creak_1',{v:.06,rate:1.7}),
 arc_feet:k=>k.steps('grass',4,.6,.1),
 arc_ear:k=>k.pulse(.04),
 arc_ford:k=>{k.play('splash_1',{v:.1,rate:.8});k.play('splash_2',{v:.08,at:1.1,rate:.9})},
 arc_cloth:k=>{k.play('cloth_1',{v:.14});k.play('wood_knock_1',{v:.1,at:1.2})},
 arc_storm1:k=>k.play('arc_thunder',{v:.18,w:.8}),
 arc_storm4:k=>k.play('arc_thunder',{v:.05,lp:600,pan:.8,w:.9,at:2}),
 arc_pickall:k=>{k.play('crumble_1',{v:.08});k.play('soft_1',{v:.1,at:.6})},
 arc_bite:k=>k.play('crumble_1',{v:.12,rate:1.6}),
 arc_kfly:k=>k.whoosh(),
 arc_klet:k=>{k.whoosh();k.breath(.03,0,null,1.4)},
 arc_swing:k=>k.play('wood_knock_2',{v:.16,rate:.7}),
 arc_split:k=>{k.play('arc_chop_1',{v:.18});k.play('arc_chop_2',{v:.14,at:1.3});k.play('wood_light_1',{v:.1,at:1.7})},
 arc_stack:k=>{k.play('wood_light_1',{v:.1});k.play('wood_knock_1',{v:.08,at:.7})},
 arc_n4take:k=>k.bow('soft_1',true),
 arc_n4rel:k=>k.play('wood_light_1',{v:.08,rate:.7,at:.8}),
 arc_win:k=>SNOW.forEach((x,i)=>k.play(x,{v:.12,at:.2+i*.55})),
 arc_n5:k=>SNOW.concat(SNOW).forEach((x,i)=>k.play(x,{v:.1,at:.2+i*.6})),
 arc_n5rel:k=>k.breath(.035,.4,null,.4),
 arc_stove5:k=>{k.play('iron_open_1',{v:.12});k.play('fire_catch_2',{v:.1,at:1.2})},
 arc_bins:k=>k.steps('stone',4,.6,.1),
 arc_twice:k=>k.play('cloth_1',{v:.06,rate:.8,at:.4}),
 arc_under0:k=>k.play('door_open_1',{v:.12,rate:.6,w:.6}),
 arc_hollows:k=>k.chime(.03,0,null,true),
 arc_void2:k=>{k.chime(.03,-.3);k.chime(.025,.3)},
 arc_wrote:k=>{k.play('page_1',{v:.12});k.play('paper_1',{v:.1,at:1.6})},
 arc_cairn:k=>{['arc_stone_1','arc_stone_2','arc_stone_1'].forEach((x,i)=>k.play(x,{v:.12,at:.4+i*.8}))},
 arc_waveback:k=>k.breath(.03,.3,null,.5),
 arc_again:k=>k.pulse(.05)
};

/* ================= register ================= */
const NODES={...ch2,...ch3,...ch4,...ch5,...ch6,...loop};
HS.register({id:'arc',nodes:NODES,art:ART,live:LIVE,hotspots:HOTS,beds:BEDS,oneshots:ONE,
 micro:['arc_mseed','arc_mroots','arc_mapple','arc_msnow','arc_mvoid'],
 quiet:['arc_wake','arc_end2','arc_end3','arc_end4','arc_end5','arc_off','arc_again','arc_pail','arc_void0','arc_void1','arc_void2','arc_risen','arc_fin','arc_eve2','arc_eve3','arc_eve4','arc_eve5','arc_thaw','arc_coat','arc_waveback'],
 skilled:['arc_plant2','arc_cloth','arc_pick2','arc_split','arc_stack'],
 outdoor:['arc_dawn','arc_orchard','arc_north','arc_summer','arc_grass','arc_river','arc_screen','arc_fall','arc_apples','arc_kite','arc_wood','arc_road'],
 soft:['arc_orchard','arc_north','arc_summer','arc_grass','arc_river','arc_apples','arc_kite'],
 chapters:[
  {id:'arc_ch2',order:2,title:'Chapter Two: The First Morning',start:'arc_wake',enter},
  {id:'arc_ch3',order:3,title:'Chapter Three: Long Light',start:'arc_sum',enter},
  {id:'arc_ch4',order:4,title:'Chapter Four: All the Way Round',start:'arc_fall',enter},
  {id:'arc_ch5',order:5,title:'Chapter Five: Staying In',start:'arc_win',enter},
  {id:'arc_ch6',order:6,title:'Chapter Six: Under the Hill',start:'arc_thaw',enter}
 ],
 hooks:{
  /* in round two and after, the yard knows you */
  yardText:s=>{const c=HS.chapterOf(s);if(HUBS[c])return "It's a different season out here now. The yard is the same yard, and it isn't.";if(s.arc_round>0&&!s.visits)return "It's the same yard. You are not the same.";return null},
  nightfall:s=>s.arc_round>0?"Under all of it, the feeling of having done this before, gently, like a song you know the words to.":null,
  choices:{
   start:s=>s.arc_round>0?[["You know this dark","arc_again"]]:[],
   /* a place from another file returns to the yard; in an arc chapter, the yard leads back into the day */
   yard:(s,c)=>{const hub=HUBS[HS.chapterOf(s)];if(!hub)return [];for(let i=c.length-1;i>=0;i--)if(c[i][1]=='end')c.splice(i,1);if(c.length>2)c.length=2;return [["Back into the day",hub]]}
  }
 }
});
})();
