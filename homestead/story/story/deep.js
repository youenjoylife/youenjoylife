/* Homestead story file: deep (small-world journeys added in the deepening pass).
 Node ids, art keys and state fields start with deep_. Everything lives inside this block.
 Three journeys, each with a LEARN path and a BECOME path that meet at the same rising node:
  - inside an egg held to the lantern   (opens from animals_megg; art animals_vegg)
  - inside the grain of a green log      (opens from hearth_fgreen and arc_askwood; art deep_mgrain)
  - inside the jar of settling earth     (opens from housewalk; art deep_mjar)
 Book sources: "Water-glassing eggs", "Dry wood only", "ALL THE TREES ARE ONE TREE", "The jar test", "Cob". */
(()=>{
const A=HS.art,f=A.f,rng=A.rng;
const been=(s,k)=>(s.been||[]).includes(k);
const learned=(s,p)=>been(s,p+'l1');

/* ================= art: two simple small-world compositions from the shared kit ================= */
const ART={
 /* the long water-halls of a log, seen from inside the grain; rings drift past; water leaves as beads */
 deep_mgrain:(s,n)=>{const d=n.d||0,r=rng(911);let o=A.mdefs(['#6a4428','#2e1c12','#0c0806'],'#ffd49a')+A.mbase([[800,420,660,.35],[260,760,300,.25],[1340,200,280,.22]]);
  for(let i=0;i<15;i++){const x=40+i*110+(r()-.5)*20,w=56+r()*26;o+=`<rect x="${f(x)}" y="-40" width="${f(w)}" height="980" rx="${f(w/2)}" fill="#3a2214" fill-opacity=".55" stroke="#d8a468" stroke-opacity="${f(.18+r()*.2)}" stroke-width="2"/>`}
  for(let i=0;i<7;i++){const y=60+i*130;o+=`<path class="mdr" style="animation-duration:${f(14+i*2)}s" d="M0 ${y}Q400 ${y-26} 800 ${y}T1600 ${y}" stroke="#f0c890" stroke-width="${i%2?1.5:3}" fill="none" opacity="${i%2?.25:.4}"/>`}
  o+=A.bubs(912,d==1?30:18,[60,80,1540,880],5,16,'#ffe6c0');
  if(d==2)o+=A.hyph(913,9,[100,620,1500,880],'#e8c080',2);
  return o+A.mlens},
 /* a jar of shaken earth: grains of every size, falling at their own speeds */
 deep_mjar:(s,n)=>{const d=n.d||0;let o=A.mdefs(['#6a5440','#33281e','#0e0b08'],'#f2dcb0')+A.mbase([[800,380,700,.32],[1200,700,300,.2]]);
  if(d>=1)o+=`<rect x="0" y="770" width="1600" height="130" fill="#8a7458" opacity=".55"/><rect x="0" y="720" width="1600" height="56" fill="#6a5846" opacity=".55"/><rect x="0" y="692" width="1600" height="30" fill="#4a3a30" opacity=".7"/>`;
  o+=A.cells(921,d>=1?10:22,[80,60,1520,d>=1?660:840],10,26,'#e8d0a8',{nuc:0,cls:'mdr'});
  o+=A.bubs(922,d==2?16:34,[40,40,1560,d>=1?650:860],2,7,'#f4e4c4','mdr');
  return o+A.mlens}
};

/* ================= hotspots for the new small worlds ================= */
const HOTS={
 deep_mgrain:[
  {id:'hall',label:'A long hall',at:[560,450,70,260],t:"A hall no wider than a hair, longer than I can see. All summer it carried water up to the leaves. It still remembers the way.",snd:'bub'},
  {id:'bead',label:'A bead of water',at:[1120,300,90,90],t:"A bead of water working its way out. It has been in this tree since spring. It is in no hurry to leave, and it is leaving."},
  {id:'ring',label:'The ring line',at:[800,450,300,40],t:"A seam where one year met the next: the pale quick wood of spring, then the dark close wood of late summer. I could count my way back to a seedling."}
 ],
 deep_mjar:[
  {id:'grain',label:'A falling grain',at:[620,300,80,80],t:"A grain of sand, sharp and glinting, falling past me at its own speed. It knows exactly how heavy it is.",snd:'chime'},
  {id:'cloud',label:'The fine cloud',at:[1100,240,200,110],t:"Clay, too fine to see as grains. It hangs and hangs. Patience, made of earth."},
  {id:'floor',label:'The floor',when:(s,n)=>n.d>=1,at:[800,800,500,80],t:"Sand, then silt, then a dark smooth skin of clay. Three answers, laid one on another, in the order they arrived."}
 ]
};

/* ================= nodes ================= */
const N={
 /* ---- inside the egg (from animals_megg) ---- */
 deep_egl1:{art:'animals_vegg',hid:1,t:["I drift out to the wall. From in here the shell is not a wall at all. It is full of doors: thousands of pores, finer than any needle, and through them, slowly, the air comes and goes.","{slow}The egg is breathing.{/slow}","Over the outside of all those doors lies a coat I could never see from out there, thin as a breath on glass: the bloom. The hen laid it on last, wet, and it dried in a moment."],c:[["What takes the coat away?","deep_egl2"],["Be the held breath","deep_egb1"]]},
 deep_egl2:{art:'animals_vegg',hid:1,t:["Water does. A wash, a scrub, a wipe with a wet cloth, and the coat is gone, and every door stands open to whatever wants in.","So the keepers of eggs leave a clean egg unwashed. And when the hens lay more than anyone can eat, the old way is a crock, a lime water, the eggs set point down, everything under, the lid tight, somewhere cool and dark.",{e:"Clean, unwashed eggs: leave the bloom on. 1 ounce of pickling lime per quart of non-chlorinated water. Eggs in pointy end down, the crock closed tight. Cool, dark, the eggs always covered: they last 1 to 2 years."},{v:"Keeping is mostly not taking away what was already given."}],c:[["Rise with the air","deep_egone"]]},
 deep_egb1:{art:'animals_vegg',hid:1,t:["No outside. There is gold, and the clear around the gold, and the curved sky over that.","{drift}Hanging, held by two twisted cords, turning a little whenever the world turns,{/drift} never touching the walls.","Far off, a lantern hums. A hand holds all of this, warm. Its pulse comes through the shell like weather."],c:[["Listen for someone","deep_egb2"],["Ask how it keeps","deep_egl1"]]},
 deep_egb2:{art:'animals_vegg',hid:1,t:["On the face of the gold, a pale spot, small as a seed. Nothing, yet. Everything, folded.","If the warmth ever comes and stays, it will know what to do. It will draw what it needs from all around it, the gold, the clear, the air through the doors, until it has used up the whole world it was given. Then it will knock on the sky from inside.","{drift}Not that someone. Not not them. Only the waiting, and the warmth, and the knock that hasn't come.{/drift}",{v:"Everything it will need was put here before it asked."}],c:[["Rise with the air","deep_egone"]]},
 deep_egone:{art:'animals_vegg',hid:1,t:s=>[been(s,'deep_egb1')?"I rise into the small held breath at the blunt end, and through it, and out through a thousand doors.":"I rise through the clear toward the small held breath at the blunt end, and out through the doors in the shell.","The lantern. The straw. An egg between my fingers, the colour of a field mouse, warm.",learned(s,'deep_eg')?"I don't wipe it. I set it back with the others in the front of my shirt, bloom and all.":"I lower it from the light slowly, the way I'd lower something sleeping.",{v:"A shell is not a wall. It is a skin that breathes."}],c:[["Rise back out","@from"]]},

 /* ---- inside the grain (from hearth_fgreen, arc_askwood) ---- */
 deep_gr0:{art:'deep_mgrain',hid:1,bed:'arc_mroots',where:'Inside the grain',t:s=>[s.from=='arc_askwood'?"I follow one crack in with my eyes, and then not only my eyes. The round is a wall of rings in front of me, and I go in between two of them like going in between pages.":"I lean in until the hiss is the only sound. The cut end of the log is a wall of rings in front of me, and I go in between two of them like going in between pages.","Long halls run away on every side, straight as reeds, packed side by side by the thousand.","Every one of them is wet.",{v:"A tree is mostly a way of lifting water toward the light."}],c:[["Ask where the water is going","deep_grl1"],["Lie down in one of the halls","deep_grb1"]]},
 deep_grl1:{art:'deep_mgrain',hid:1,d:1,bed:'arc_mroots',t:["Out. Slowly. While the tree stood, these halls carried water from the roots to every leaf, all day, all summer.","Now it's down, and the water has nowhere to go but out the cut ends and out through the bark, a bead at a time, into the air.","Split, stacked bark up, the wind let in between the rows, it goes faster. Faster is still a year. Two.",{e:"Dry wood, never green, never treated. Dead standing wood is usually ready here; green wood wants 1-2 years."}],c:[["And the cracks?","deep_grl2"],["Lie down in a hall","deep_grb1"]]},
 deep_grl2:{art:'deep_mgrain',hid:1,d:1,bed:'arc_mroots',t:["As the water goes, the wood draws in on itself. The rings tighten around the heart, and something has to give. Cracks open from the middle out to the bark, like the spokes of a wheel.","That's how I'll know it, out there. Grey ends. Checks running out from the heart. Light in my hand for its size.","A fire spends its first heat driving water out. Give it wet wood and it spends everything on that, and smokes, and sulks. Give it dry wood and the heat is all for whoever sits beside it.",{v:"Wood tells you when. It opens along its own lines."}],c:[["Rise with the water","deep_grone"]]},
 deep_grb1:{art:'deep_mgrain',hid:1,bed:'arc_mroots',t:["Lying down in the long hall, and the slow water takes over. It carries everything up, the way it went every summer, from the dark at the roots toward the bright at the leaves.","Years go past, laid one over the last: the pale quick wood of spring, the dark close wood of late summer. {drift}Pale, dark, pale, dark.{/drift}","Like breathing, written down."],c:[["Go down to the roots","deep_grb2"],["Ask where the water is going","deep_grl1"]]},
 deep_grb2:{art:'deep_mgrain',hid:1,d:2,bed:'arc_mroots',t:["Down at the bottom of the hall there is no bottom. The roots go on into the dark and meet other roots, and threads finer than hair run between them, out under the field to the next tree, and the next.","A child drew this once, a row of white trees with eyes and one long brown line joining all their feet. Under it, in her words, written down by someone else:",{l:"All the trees are one tree holding hands under the ground. When you're scared in the woods it's only one tree looking at you, and it's nice."},{v:"Where does a tree end?"}],c:[["Rise with the water","deep_grone"]]},
 deep_grone:{art:'deep_mgrain',hid:1,d:1,bed:'arc_mroots',t:s=>{const ax=s.from=='arc_askwood';return [ax?"I rise with the last of the water, out through a crack into cold gold air, and I am a person at a chopping block with my palm flat on a round.":"I rise with the last of the water, out through the cut end into the night, and I am a person crouched by a fire with my face near a hissing log.",learned(s,'deep_gr')?(ax?"I feel for the longest check with my fingertips. That's where it wants to open. It told me.":"I lift the green log off with a stick and set it back with its own kind. It isn't wrong. It's early."):(ax?"For a moment the whole woodpile is one long tree lying down, resting, still breathing out a little into the cold.":"I lift the green log off with a stick and lay it back on its heap. For a moment the whole woodpile is one long tree lying down, resting."),{v:"Every log is a few summers of weather, still leaving."}]},c:s=>s.from=='arc_askwood'?[["Go on","@from"]]:[["Let the fire find its heart","hearth_fheart"]]},

 /* ---- inside the jar of settling earth (from housewalk) ---- */
 deep_jr0:{art:'deep_mjar',hid:1,bed:'msoil',where:'Inside the jar',t:["I crouch at the sill and look through the glass, and keep looking, until","{drift}there is no glass{/drift}","and the water is brown, and full.","Grains. Some as big as boulders, sharp, glinting. Some small as dust in a sunbeam. Some so fine they're less like things than like a colour.","{drift}Everything falling. Slowly. Each at its own speed.{/drift}",{v:"Someone shook this world hard, and then left it alone."}],c:[["Watch what lands first","deep_jrl1"],["Fall with them","deep_jrb1"]]},
 deep_jrl1:{art:'deep_mjar',hid:1,bed:'msoil',d:1,t:["The big grains go first. Sand. They drop past me like hail and are down in moments, a pale gritty floor.","Then silt, finer, drifting down over hours like snow on a still night.","Last of all, the clay. So fine it hangs long after everything else has settled, a cloud that won't decide. When it lands, it lands on top: a smooth dark skin over everything."],c:[["What is it saying?","deep_jrl2"]]},
 deep_jrl2:{art:'deep_mjar',hid:1,bed:'msoil',d:1,t:["Read from the bottom up, the jar is an answer. How much of this ground is sand. How much is silt. How much is clay.","Clay is the glue. Sand is the bones. Straw, later, the sinew. Earth that holds its shape when I squeeze it has clay in it. Earth that crumbles wants more.",{e:"Shake soil and water hard in a jar and let it settle for hours: sand, then silt, then clay on top. Good cob soil shows visible clay. Squeeze test: holds its shape, has clay; crumbles, too sandy; sticky and never crumbles, add sand. Test before you decide."},{v:"Earth will tell you, if you let it settle."}],c:[["Rise through the clear water","deep_jrone"]]},
 deep_jrb1:{art:'deep_mjar',hid:1,bed:'msoil',t:["No holding up. A grain among grains, falling the way grains are made to fall: not fast, not slow, exactly its own speed.","Something heavier drops away beside. Something finer stays drifting above. Nobody racing. Nobody late.","The water clears, because everything in it is finding its place."],c:[["Land","deep_jrb2"],["Watch what lands first","deep_jrl1"]]},
 deep_jrb2:{art:'deep_mjar',hid:1,bed:'msoil',d:2,t:["Landing. Something lands on top, soft, and then more, and the weight is kind, like a blanket pulled up.","The last of the clay comes down through the dark like the end of a long day and lies over all of it, and the water above goes still and clear as a window.","{drift}Part of a layer now. No saying which grain it was. Only, very exactly, where it belongs.{/drift}",{v:"Shaken hard, then left alone. That's how anything finds its layer."}],c:[["Rise through the clear water","deep_jrone"]]},
 deep_jrone:{art:'deep_mjar',hid:1,bed:'msoil',d:1,t:s=>["Back at the sill, nose nearly on the glass. For a line or two my handwriting looks like someone else's.","The water has gone clear as glass, and the glass is a jar on a sill, and I am crouched by a house wall.",learned(s,'deep_jr')?"Sand at the bottom, a band of silt, a dark skin of clay on top. The ground under this house, answering a question somebody asked it.":"Three bands, settled, still. For a moment my own chest feels like that: the heavy things low, the water clear above them.","I lay my palm on the wall. The same earth. Shaken once, trodden, laid a course at a time and left to dry. It holds."],c:[["Go on","@from"]]}
};

const MICRO=['deep_mgrain','deep_mjar'];
HS.register({id:'deep',nodes:N,art:ART,hotspots:HOTS,micro:MICRO,
 quiet:Object.keys(N),
 skilled:['deep_egl2','deep_grl2','deep_jrl2'],
 hooks:{nightfall:s=>HS.chapterOf(s)!='ch1'?null:been(s,'deep_jr0')?"On the back sill, the jar of earth has finished settling in the dark: sand, silt, clay, and clear water over all of it.":been(s,'deep_gr0')?"Under the lean-to, the green wood goes on breathing out its summers, a bead at a time.":(been(s,'deep_egl1')||been(s,'deep_egb1'))?"In the hen house, in the straw, a shell is breathing through its thousand doors.":null}});
})();
