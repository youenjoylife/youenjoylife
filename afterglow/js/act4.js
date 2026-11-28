/* AFTERGLOW — ACT IV: AFTERGLOW
   Day 203, March. The power is coming back today. Coming back is its own danger. */

const prepDone = () => !!(flag('unplugged') && flag('mainOff4') && flag('lampOn'));

/* ---------- home hooks ---------- */
SCENES.living.actExits = () => [{ to: 'kitchen', label: 'Kitchen', dir: '←' }, { to: 'hall', label: 'Upstairs', dir: '↑' }, { to: S.act === 2 ? 'street' : S.act === 3 ? 'street3' : 'street4', label: 'Street', dir: '→' }];
const _living3 = SCENES.living.more;
SCENES.living.more = () => {
  if (S.act !== 4) return _living3();
  return {
    tv: { name: 'TV & Computer', at: [64, 102, 54, 44],
      look: () => flag('unplugged') ? 'Unplugged and safe from surges.' : 'The TV, the old desktop computer, and the router are all still plugged into the wall.',
      use: () => { if (flag('unplugged')) return 'Already unplugged.'; set('unplugged'); learn('breaker'); return 'You unplug the TV, the computer, the router, and the microwave. When power comes back after a long outage, it can flicker and surge, and sensitive electronics hate that.'; },
      take: () => SCENES.living.more().tv.use(),
    },
    grandma: { name: 'Grandma Rosa', at: [180, 126, 36, 48], look: 'Grandma, in her good sweater, ready for the town meeting.', talk: () => resolve(ACTS[4].hint) },
    fireplace: { name: 'Fireplace', at: [126, 86, 78, 66], look: 'The fireplace, cold and swept. It kept you alive all winter. Grandma pats the mantel like an old friend.' },
    front: { name: 'Front Door', at: [286, 56, 30, 136], exit: 'street4', look: 'Out to the street.' },
    remote: null, suitcase: null, junie: null, theo: null, coalarm: null, window: { name: 'Window', at: [50, 36, 64, 54], look: 'Spring sunshine. Daffodils by the walk.' },
  };
};
SCENES.bedroom.more = () => (S.act === 4 ? {
  lamp: { name: 'Lamp', at: [170, 94, 24, 28], look: () => flag('powerBack') ? 'The lamp is ON. Glowing. You stare at it like it\'s a miracle, because after 203 days, it is.' : 'Your bedside lamp. Switched off.', use: () => { if (flag('lampOn')) return 'It\'s switched on, waiting.'; set('lampOn'); learn('breaker'); return 'You switch the lamp ON and leave it. It can\'t light yet. But when the power returns, it will, and you\'ll know.'; } },
} : {});
SCENES.basement.more = (() => { const prev = SCENES.basement.more; return () => (S.act === 4 ? {
  breakers: { name: 'Breaker Panel', at: [108, 42, 34, 54], look: () => breakerLook(), use: () => breakerUse(), open: () => breakerUse() },
} : prev()); })();
SCENES.kitchen.more = (() => { const prev = SCENES.kitchen.more; return () => (S.act === 4 ? {
  fridge: { name: 'Fridge', at: [42, 54, 44, 100], look: () => flag('powerBack') ? 'The fridge HUMS. You almost hug it.' : 'The empty fridge, door propped open, waiting.', open: () => foodCheck(), use: () => foodCheck() },
  sink: { name: 'Sink', at: [186, 90, 34, 18], look: 'The kitchen faucet.', use: () => waterCheck() },
  stove: { name: 'Stove', at: [122, 94, 48, 64], look: 'The stove.' },
} : prev()); })();

function breakerLook() {
  if (flag('restored')) return 'Every breaker ON, the panel ticking softly. You\'re back on the grid.';
  if (flag('mainOff4')) return 'The MAIN breaker is OFF. Below it, all the circuit breakers: KITCHEN/FRIDGE, LIGHTS, FURNACE, BEDROOMS, WATER HEATER, OUTLETS.';
  return 'The breaker panel. The MAIN breaker at the top is still ON.';
}
function breakerUse() {
  if (flag('restored')) return 'All set. Leave it be.';
  if (!flag('mainOff4')) { set('mainOff4'); learn('breaker'); return 'You flip the MAIN breaker OFF. Now when the grid comes back, your house won\'t slam on all at once. You\'ll bring it back yourself, one piece at a time.'; }
  if (!flag('powerBack')) return 'Not yet. The power isn\'t back. You\'ll know when the lamp upstairs turns on... except, with the main OFF, it won\'t! Hmm. You hear the neighbors, though. And Hollis has the radio.';
  ask('The street is live. Your main breaker is OFF. How do you bring the house back?', [
    { t: 'Flip everything ON at once. We\'ve waited long enough!', fn: () => { stat('morale', -2); learn('breaker'); return 'You reach for all of them... and Mr. Hollis\'s voice rings in your head: "Cold load pickup, kid." Every fridge, furnace, and water heater on the street starting at once can overload the line and trip it right back off. One at a time.'; } },
    { t: 'Main ON. Wait a few minutes. Then the fridge, then the furnace, then the rest, one at a time.', fn: () => {
      set('restored'); learn('breaker'); stat('morale', 12); community(1);
      return 'CLACK. The main goes on. You count to three hundred. Then KITCHEN/FRIDGE: a hum. FURNACE: a whoosh of warm air from the vents, and Junie shrieks. LIGHTS: the basement bulb blazes on, and you have to squint. WATER HEATER, then the rest. Upstairs, everyone is cheering. Pepper is barking at the furnace vent like it\'s a burglar.';
    } },
    { t: 'Leave it all off. Who needs power now?', fn: () => 'Theo appears on the stairs. "Please. I am begging you. I haven\'t charged anything in six months."' },
  ]);
}
function foodCheck() {
  if (!flag('powerBack')) return 'No power yet. The fridge has been empty since August.';
  if (flag('foodChecked')) return 'Clean, cold, and stocked with the eggs the Garcias gave you.';
  set('foodChecked'); learn('fridge');
  ask('The fridge is humming. Mrs. Garcia stops by: "Our freezer had meat in it when the power died. Dale says it\'s been cold in his garage all winter, so it\'s probably fine?"', [
    { t: '"When in doubt, throw it out." It thawed in August. No way.', fn: () => { stat('health', 3); return 'Mrs. Garcia sighs and nods. "My mother would have said the same." That meat sat through a summer heat wave before winter ever came. You can\'t smell or taste the bacteria that make people sick.'; } },
    { t: '"If it smells okay, it\'s okay."', fn: () => { return 'Grandma, from the doorway: "NO. Bacteria don\'t always smell, mija. When in doubt, throw it out." Mrs. Garcia tosses it.'; } },
  ]);
}
function waterCheck() {
  if (!flag('powerBack')) return 'Dry. City water will come back after the pumps get power.';
  if (flag('waterChecked')) return 'Clear water, and the boil-water advisory has been posted on the community board.';
  set('waterChecked'); learn('citywater');
  ask('The faucet coughs, sputters, spits brown water... then runs. City water is back! The radio says a BOIL-WATER ADVISORY is in effect. What do you do?', [
    { t: 'Run the cold taps a few minutes to flush the pipes, and keep boiling drinking water until officials lift the advisory', fn: () => { learn('boil'); stat('health', 3); return 'Right. While the pressure was low, dirty water could have seeped into broken pipes. Flushing clears out sediment; boiling handles germs until the system is tested and declared safe.'; } },
    { t: 'Drink straight from the tap. It\'s CITY water.', fn: () => { learn('citywater'); return 'Grandma snatches the glass. "Boil advisory means BOIL, mija. Low pressure all winter: who knows what got into those pipes." Flush the taps, boil until the advisory lifts.'; } },
  ]);
}

/* ---------- STREET IN SPRING ---------- */
SCENES.street4 = {
  name: 'Maple Street in Spring',
  first: 'Spring on Maple Street. Mud, crocuses, birdsong. The community garden is sprouting. At the end of the block, a bucket truck from a utility company three states away has its arm raised to the power pole. A line worker in a hard hat works up in the bucket. People keep stopping to stare at her like she\'s a superhero.',
  desc: 'Maple Street, warming up. The utility truck, Dale\'s garage, the community board, and the road to Lincoln Elementary.',
  draw: () => {
    let s = sky(0, 0, 320, 110, 's4s');
    s += R(0, 34, 320, 1, '#333') + R(0, 40, 320, 1, '#333');
    s += prop.house(14, 66, 66, 48, '#6a7a9a', '#3a3a5a', { lit: flag('restored') }) + prop.house(96, 70, 62, 44, '#8a8a6a', '#4a4a3a', { lit: flag('powerBack') });
    s += R(176, 70, 70, 44, '#9a8a7a') + PL('170,70 211,46 252,70', '#5a4a3a') + R(186, 84, 50, 30, flag('daleStopped') ? '#3a3a3a' : '#1a1a1a');
    if (!flag('daleStopped')) s += R(196, 98, 20, 14, C.red) + `<g class="fumes">${CI(200, 92, 3, '#999', 'opacity=".5"')}${CI(206, 84, 4, '#999', 'opacity=".3"')}</g>` + R(216, 104, 16, 2, '#ff9a2a');
    s += prop.ground('#4a8a3a', '#6ab04a', 114) + R(0, 150, 320, 50, '#4a4a50') + R(0, 172, 320, 2, '#c8b83a');
    for (let i = 0; i < 10; i++) s += CI(20 + i * 9, 120 + (i % 3) * 3, 2, ['#ffec27', '#ff77a8', '#c8a0ff'][i % 3]);
    s += R(282, 30, 4, 120, '#6a4a2a') + R(272, 34, 24, 3, '#6a4a2a') + R(270, 42, 10, 8, '#888');
    s += R(240, 132, 54, 22, '#e8e8e8') + R(240, 128, 20, 8, '#e8e8e8') + R(244, 132, 12, 8, '#a8d8ff') + CI(250, 156, 5, '#111') + CI(284, 156, 5, '#111') + LN(270, 132, 266, 60, '#c8c83a', 3) + R(254, 52, 18, 12, '#e8c83a') + prop.person(258, 40, { k: 0.4, hair: '#e8c83a', shirt: '#ff9a2a', skin: '#c8906a' });
    s += prop.tree(160, 116, 0.75) + R(146, 120, 28, 20, '#c8a060');
    return s;
  },
  objects: () => ({
    home: { name: 'Your House', at: [14, 40, 66, 74], exit: 'living', look: () => flag('restored') ? 'Your house, every window glowing.' : 'Home.' },
    dale: { name: 'Dale\'s Garage', at: [176, 70, 70, 46], exit: 'dale', look: 'Dale\'s garage door is half open. A generator is roaring INSIDE it, and a thick orange cord snakes into the house through the laundry room door.' },
    lineworker: { name: 'Line Worker', at: [248, 34, 30, 34], look: 'A line worker named Carla, from a utility crew that drove in from another state to help. Mutual aid: utilities lend each other crews after big disasters.',
      talk: () => { learn('backfeed'); learn('community'); return 'Carla leans out of the bucket. "Energizing Maple at noon! Do me a favor: if anybody\'s got a generator plugged into a wall outlet, make them STOP. Backfeed can come up through the transformer at thousands of volts and kill me. We treat every wire as hot until proven otherwise."'; } },
    board: { name: 'Community Board', at: [144, 118, 32, 24], look: '"TOWN MEETING at LINCOLN ELEMENTARY, 1 PM TODAY. Every household come! — Mayor Alvarez" And under it, in Junie\'s handwriting: "MAPLE ST. RULES: 1. Check on neighbors. 2. Boil water. 3. No generators inside EVER."' },
    hollis: { name: 'Hollis\'s House', at: [94, 30, 66, 84], look: 'Mr. Hollis is on his porch with a handheld radio, relaying the restoration schedule to the net.', talk: () => '"Noon, they say! When it comes on, don\'t go flipping everything at once," Hollis calls. "Cold load pickup! The whole street hits the line at once and trips it right back off."' },
    road: { name: 'Road to School', at: [0, 150, 40, 50], exit: 'school', look: 'The road to Lincoln Elementary.' },
  }),
  exits: [{ to: 'living', label: 'Home', dir: '↓' }, { to: 'dale', label: 'Dale\'s Garage', dir: '↑' }, { to: 'school', label: 'Lincoln Elementary', dir: '←', gate: () => flag('restored') ? null : 'Grandma calls from the porch: "The meeting is at one, after the power comes back. Get the house ready first, mija!"' }],
};

SCENES.dale = {
  name: 'Dale\'s Garage',
  first: 'The garage is loud, hot, and smells of exhaust. A generator rumbles on the concrete, the door only half open. A thick cord with a plug on BOTH ends runs from the generator into a dryer outlet on the wall. Dale, a big friendly guy in a hunting vest, grins at you over the noise. "Pretty slick, huh? Whole house is powered! Lights, fridge, everything!"',
  desc: () => flag('daleStopped') ? 'Dale\'s garage. Generator off and outside, cord unplugged. Quiet.' : 'Dale\'s garage. Generator roaring, the double-plug cord running into the wall.',
  draw: () => {
    let s = room({ wall: '#7a7a6a', side: '#5a5a4a', floor: '#4a4a48', ceil: '#3a3a30', tile: '#3a3a38' });
    s += R(130, 30, 140, 50, '#000') + sky(130, 30, 140, 50, 'dgs') + R(130, 80, 140, 70, '#b8b8a8');
    if (!flag('daleStopped')) s += R(80, 128, 40, 26, C.red) + R(84, 120, 32, 10, '#333') + `<g class="fumes">${CI(124, 126, 4, '#999', 'opacity=".5"')}${CI(130, 116, 5, '#999', 'opacity=".35"')}${CI(126, 104, 6, '#999', 'opacity=".2"')}</g>`;
    s += `<path d="M120 140 C 160 160, 220 160, 262 104" stroke="#ff9a2a" stroke-width="3" fill="none" ${flag('daleStopped') ? 'opacity=".3"' : ''}/>` + R(256, 96, 14, 12, '#ddd') + R(259, 99, 3, 5, '#333') + R(265, 99, 3, 5, '#333');
    s += prop.person(196, 104, { k: 0.85, hair: '#6a4a2a', shirt: '#5a6a3a', skin: '#e0b090' });
    s += sideDoor('left', '#6a4a2a');
    return s;
  },
  objects: () => ({
    dale: { name: 'Dale', at: [186, 98, 40, 54], look: 'Dale. Kind, generous, a little too proud of his wiring. He loaned you a shovel in January.', talk: () => daleTalk() },
    generator: { name: 'Generator', at: [76, 116, 50, 40], look: () => flag('daleStopped') ? 'Off. Dale will run it outside, 20 feet from the house, plugging appliances in with extension cords.' : 'Running INSIDE a half-open garage. Exhaust is drifting toward the kitchen door.', use: () => daleTalk() },
    cord: { name: 'Double-Plug Cord', at: [130, 100, 140, 60], look: () => { learn('backfeed'); return 'A homemade cord with a MALE plug on both ends. Electricians call it a "suicide cord." The exposed prongs on the unplugged end are live, too.'; }, take: () => flag('daleStopped') ? 'Dale already coiled it up for the trash.' : 'You reach for it. Dale steps in front of you: "Whoa, buddy. Explain first." (Talk to Dale.)' },
    door: { name: 'Door', at: [6, 56, 30, 136], exit: 'street4', look: 'Back to the street.' },
  }),
  exits: [{ to: 'street4', label: 'Street', dir: '←' }],
};
function daleTalk() {
  if (flag('daleStopped')) return '"Transfer switch," Dale repeats, writing it down. "Licensed electrician. Got it. Thanks for not letting me kill anybody today."';
  ask('"So what\'s the problem? It WORKS," Dale shouts over the generator.', [
    { t: '"That cord sends power BACKWARDS into the lines. The transformer steps it up to thousands of volts. It could electrocute Carla, the line worker up the pole."', fn: () => {
      set('daleBackfeed'); learn('backfeed');
      if (flag('daleCO')) return daleWin();
      ask('Dale\'s face goes pale. He yanks the cord out of the wall. "I... never thought about where it GOES." Then: "But the generator\'s fine in here, right? Door\'s open."', [
        { t: '"No! Carbon monoxide. Never in a garage, even with the door open. Twenty feet from the house, exhaust away from windows."', fn: () => { set('daleCO'); learn('co'); return daleWin(); } },
        { t: '"Yeah, with the door open it\'s fine."', fn: () => { learn('co'); return 'Behind you, Dale\'s CO alarm starts SHRIEKING from the kitchen. Dale stares at you. You stare at the alarm. "...Okay, NOT fine," you admit. "Get it outside, twenty feet from the house."'; } },
      ]);
    } },
    { t: '"It might wear out your generator."', fn: () => '"Eh, it\'s an old generator." Dale shrugs. That\'s not the real danger. Think about where the electricity GOES once it leaves his house.' },
    { t: '"Looks great, Dale!"', fn: () => { stat('morale', -2); return 'Dale beams. Up the street, Carla is about to climb the pole. Your stomach twists. You know better. Say something.'; } },
  ]);
}
function daleWin() {
  set('daleStopped'); community(2); learn('generator');
  return 'Dale shuts the generator off, rolls it out to the driveway, far from the house, and coils up the cord. "I watched a video," he admits. "The video did NOT mention killing people." He shakes your hand, then goes to tell Carla himself. Up on the pole, she gives you a thumbs-up.';
}

/* ---------- SCHOOL / TOWN MEETING ---------- */
SCENES.school = {
  name: 'Lincoln Elementary Gym',
  first: 'The gym at Lincoln Elementary, lights blazing for the first time in 203 days. Folding chairs, a podium, a banner painted by kids: "WE MADE IT." Half the town is here. Mayor Alvarez spots you and waves you up front. "Maple Street! Everyone\'s been talking about Maple Street."',
  desc: 'The town meeting. Mayor Alvarez is waiting for you at the podium.',
  draw: () => {
    let s = room({ wall: '#c8a878', side: '#a88858', floor: '#c89858', ceil: '#6a5a4a' });
    s += R(60, 30, 200, 20, '#3a6ab8') + TX(110, 44, 'WE MADE IT', C.white, 8);
    for (let i = 0; i < 6; i++) s += R(50 + i * 40, 24, 16, 4, '#fff8c0');
    s += R(146, 96, 28, 40, '#7a4a2a') + R(142, 92, 36, 6, '#9a6a3a');
    s += prop.person(170, 80, { k: 0.7, hair: '#2a1a10', shirt: '#c83a6a', skin: '#c8906a', long: true });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) s += prop.person(44 + i * 28, 150 + r * 16, { k: 0.4, hair: ['#2a1a10', '#c8a040', '#6a3a1a', '#ccc'][(i + r) % 4], shirt: ['#3a8ac8', '#c84a4a', '#5aa85a', '#e8c83a', '#a85ac8'][(i + r * 2) % 5], skin: ['#e0b090', '#7a4a2a', '#c8906a'][(i + r) % 3], sitting: true });
    return s;
  },
  objects: () => ({
    mayor: { name: 'Mayor Alvarez', at: [140, 76, 50, 62], look: 'Mayor Alvarez, who spent the winter running the emergency operations center out of this gym.', talk: () => townMeeting(), use: () => townMeeting() },
    podium: { name: 'Podium', at: [140, 90, 40, 48], look: 'The podium, with a microphone that works.', use: () => townMeeting() },
    banner: { name: 'Banner', at: [60, 30, 200, 20], look: 'Painted by the kids of Lincoln Elementary. Junie painted the "M." She will tell you this many times.' },
    crowd: { name: 'Neighbors', at: [30, 140, 260, 50], look: 'Mrs. Okafor, Mr. Park and his grandson, the Garcias, Mr. Hollis in a bow tie, Dale, Carla the line worker. Everyone you got through the winter with.' },
    door: { name: 'Exit', at: [286, 56, 30, 136], exit: 'street4', look: 'Back to Maple Street.' },
  }),
  exits: [{ to: 'street4', label: 'Maple Street', dir: '→' }],
};

const FINAL_Q = [
  { g: 'waterneed', q: 'How much water should a family plan per person, per day?', a: ['About a cup', 'About one gallon', 'About ten gallons'], c: 1 },
  { g: 'co', q: 'Where is it safe to run a generator?', a: ['In the garage with the door open', 'In the basement, by a window', 'Outside, 20+ feet from the house, exhaust pointed away'], c: 2 },
  { g: 'filter', q: 'After running water through a sand-and-charcoal filter, it is...', a: ['Clearer, but still needs disinfecting', 'Totally safe to drink', 'Ruined'], c: 0 },
  { g: 'boil', q: 'How long should you boil water at a rolling boil (at low elevation)?', a: ['1 second', '1 minute', '1 hour'], c: 1 },
  { g: 'bleach', q: 'Which bleach can disinfect drinking water?', a: ['Lavender splash-less bleach', 'Plain, unscented household bleach', 'Any bleach with a cleaner added'], c: 1 },
  { g: 'fridge', q: 'In a blackout, a closed fridge keeps food safe for about...', a: ['4 hours', '4 days', '4 weeks'], c: 0 },
  { g: 'gas', q: 'You smell rotten eggs in the kitchen. What do you NOT do?', a: ['Open the windows', 'Light a match to see better', 'Turn off the burner knob'], c: 1 },
  { g: 'heatstroke', q: 'Someone is hot, red, confused, and not sweating. You should...', a: ['Wrap them in a blanket', 'Get help and cool them fast: shade, water on skin, fan, cold packs', 'Let them sleep it off'], c: 1 },
  { g: 'ors', q: 'The WHO oral rehydration recipe for 1 liter of clean water is...', a: ['6 tsp sugar + ½ tsp salt', '6 tsp salt + ½ tsp sugar', 'Just water'], c: 0 },
  { g: 'hypothermia', q: 'Treating hypothermia, you warm which part first?', a: ['Hands and feet, by rubbing', 'The core: chest, neck, armpits', 'Nothing; give them alcohol'], c: 1 },
  { g: 'layers', q: 'Which is the WORST base layer in wet cold?', a: ['Merino wool', 'Synthetic fabric', 'Cotton'], c: 2 },
  { g: 'polaris', q: 'How do you find the North Star?', a: ['Follow the Big Dipper\'s pointer stars', 'Find the brightest star', 'Look for moss'], c: 0 },
  { g: 'backfeed', q: 'Why is plugging a generator into a wall outlet deadly?', a: ['It just wastes gas', 'It can send high voltage back up the lines to line workers', 'It makes the lights too bright'], c: 1 },
  { g: 'rule3', q: 'By the Rule of Threes, which comes FIRST?', a: ['Food', 'Water', 'Air and shelter'], c: 2 },
  { g: 'whistle', q: 'The universal signal for "help" is...', a: ['Three of anything: blasts, flashes, fires', 'One long scream', 'Waving both arms'], c: 0 },
  { g: 'sanitation', q: 'How far should a latrine be from a water source?', a: ['At least 100 feet (30 m), and downhill', 'Right next to it, for convenience', '10 feet'], c: 0 },
];
function townMeeting() {
  if (flag('finalDone')) return 'Mayor Alvarez is shaking hands. Everyone wants to talk to you.';
  const learned = FINAL_Q.filter((q) => S.guide.includes(q.g));
  const pool = (learned.length >= 5 ? learned : learned.concat(FINAL_Q.filter((q) => !S.guide.includes(q.g)))).slice();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  S.flags.finalQ = pool.slice(0, 5).map((q) => FINAL_Q.indexOf(q));
  S.flags.finalScore = 0; S.flags.finalI = 0;
  say('Mayor Alvarez hands you the microphone. "We\'re writing the town\'s first real emergency guide, and Maple Street came through this better than anyone. Teach us. The kids have questions." Five hands shoot up.');
  finalAsk();
}
function finalAsk() {
  const i = S.flags.finalI;
  if (i >= 5) return finishFinal();
  const q = FINAL_Q[S.flags.finalQ[i]];
  const asker = ['A kid in a dinosaur shirt', 'Mr. Park\'s grandson', 'A girl with a clipboard', 'Junie (who knows the answer)', 'A tiny kid on his dad\'s shoulders'][i];
  ask(`${asker} asks: "${q.q}"`, q.a.map((a, k) => ({ t: a, fn: () => {
    S.flags.finalI += 1;
    if (k === q.c) { S.flags.finalScore += 1; learn(q.g); say('<span class="up">Right!</span> The crowd nods. Somebody writes it down.'); }
    else { learn(q.g); say(`<span class="down">Not quite.</span> Grandma corrects you from the front row: "${q.a[q.c]}." The crowd laughs, kindly. Everyone learns something.`); }
    finalAsk();
  } })));
}
function finishFinal() {
  set('finalDone');
  endGame();
}

/* ---------- events ---------- */
EV('a4power', 4, () => prepDone() && flag('daleStopped') && !flag('powerBack'), () => {
  set('powerBack'); setTime(S.day, 12, 0);
  say('<b>12:00 NOON.</b> Up the street, Carla yells "ENERGIZING!" A deep electric hum fills the air, a sound you\'d forgotten. Mr. Hollis\'s porch light flicks on. Somewhere, a smoke alarm chirps awake. The neighbors cheer. Your house stays dark: your main breaker is still OFF, just as planned. Now bring it back, safely, one circuit at a time. (Basement.)');
});
EV('a4ready', 4, () => prepDone() && !flag('daleStopped') && !flag('a4dalehint'), () => {
  set('a4dalehint');
  say('Your house is ready. But Carla is still waiting at the top of the pole. She won\'t energize the line while anyone could be backfeeding. Didn\'t Dale say something about wiring his generator into the house?');
});

ACTS[4] = {
  title: 'AFTERGLOW',
  tagline: 'Day 203. March. The lights are coming back.',
  waterNeed: 12,
  goals: [
    { t: 'Unplug sensitive electronics', done: () => !!flag('unplugged') },
    { t: 'Switch the main breaker OFF', done: () => !!flag('mainOff4') },
    { t: 'Leave one lamp switched on', done: () => !!flag('lampOn') },
    { t: 'Stop Dale\'s dangerous generator setup', done: () => !!flag('daleStopped') },
    { t: 'Bring the power back safely, circuit by circuit', done: () => !!flag('restored') },
    { t: 'Check the food and the water', done: () => !!(flag('foodChecked') && flag('waterChecked')), optional: true },
    { t: 'Speak at the town meeting', done: () => !!flag('finalDone') },
  ],
  hint: () => {
    if (!flag('unplugged')) return '"Unplug the TV and the computer, mija. Power comes back with hiccups."';
    if (!flag('mainOff4')) return '"The main breaker, in the basement. OFF, so the house doesn\'t slam on all at once."';
    if (!flag('lampOn')) return '"Switch on one lamp, the one by your bed, so we know when it\'s back."';
    if (!flag('daleStopped')) return '"Dale has done something foolish with that generator, I can hear it from here. Go talk sense into him before that nice line worker gets hurt."';
    if (!flag('restored')) return '"The power\'s on the street! Now the basement: main ON, wait, then one circuit at a time."';
    return '"The town meeting at Lincoln Elementary! Put on a clean shirt."';
  },
  start: () => {
    setTime(203, 9, 0);
    S.scene = 'living';
    S.light = null;
    S.stats.water = 12; S.stats.food = 8;
    S.stats.health = clamp(S.stats.health + 15, 0, 100);
    S.stats.morale = clamp(S.stats.morale + 10, 0, 100);
    card({
      eyebrow: 'ACT IV',
      title: 'Afterglow',
      body: `<p><b>Day 203. March.</b> The snow is gone. Crocuses push through the mud. The radio crackles: <i>"...Maple Street and surrounding blocks will be re-energized at <b>noon today</b>..."</i></p>
        <p>Grandma crosses herself. Junie jumps up and down. Theo hugs his dead phone like a teddy bear.</p>
        <p>But Mr. Hollis taps the radio: "Power coming back is its own kind of danger. Surges. Overloads. And folks doing fool things with generators. Let's do this right."</p>`,
      button: 'GET READY',
      next: () => { OUT = []; go('living'); },
    });
  },
};

/* ---------- ending ---------- */
function endGame() {
  sfx('act');
  const total = Object.keys(GUIDE).length;
  const kn = S.guide.length / total;
  const quiz = S.flags.finalScore || 0;
  let end;
  if (S.community >= 10 && kn >= 0.55 && quiz >= 4) end = 'lighthouse';
  else if (S.stats.health >= 40) end = 'homefires';
  else end = 'longway';
  const E = {
    lighthouse: ['THE LIGHTHOUSE', 'Your family didn\'t just survive. Maple Street became the model for the whole county. Mayor Alvarez asks you to lead the town\'s new Community Emergency Response Team. Mrs. Okafor teaches first aid on Saturdays. Mr. Hollis trains six teenagers for their ham radio licenses, Theo first among them.'],
    homefires: ['HOME FIRES', 'Your family made it through, together and a little closer than before. You keep a water barrel full now, a crank radio on the shelf, and a box of matches in a jar. You know your neighbors\' names, and their kids\' names, and what their grandmothers need.'],
    longway: ['THE LONG WAY ROUND', 'It wasn\'t pretty. There were bad days, sick days, and cold nights. But you\'re here, all of you. And every mistake taught you something you\'ll never forget. Next time, you\'ll be ready.'],
  }[end];
  const ep = [
    `<b>Junie</b> ${flag('junieOk') ? 'wants to be an astronomer now, "for solar storms." She keeps a sky journal.' : 'still sleeps with a nightlight, and now also a glow stick, just in case.'}`,
    `<b>Theo</b> ${flag('callDone') ? 'got his ham radio license in April. His call sign ends in "T-H-O." He is insufferable about it.' : 'learned to build a fire, find north, and survive without Wi-Fi. He\'ll deny he enjoyed any of it.'}`,
    `<b>Grandma Rosa</b> ${flag('zeerDone') ? 'teaches a class at the library: "Clay Pots and Other Things Your Abuela Knew."' : 'goes home to Puerto Rico in May, with a new radio for her neighbor.'}`,
    `<b>Pepper</b> remains a very good dog.`,
  ];
  card({
    eyebrow: 'THE END',
    title: E[0],
    body: `<p>${E[1]}</p>
      <div class="tally"><div><b>FIELD GUIDE</b>${S.guide.length}/${total} pages</div><div><b>COMMUNITY</b>${S.community}</div><div><b>FAMILY HEALTH</b>${Math.round(S.stats.health)}</div><div><b>TOWN QUIZ</b>${quiz}/5</div></div>
      <p>${ep.join('</p><p>')}</p>
      <div class="lesson"><b>FOR YOUR REAL FAMILY</b><p>Everything in this game is real. Some things worth doing this week:</p>
      <p>· Store 1 gallon of water per person per day, at least 3 days' worth, ideally 2 weeks.<br>· Keep a flashlight and shoes by every bed.<br>· Get a hand-crank or battery radio.<br>· Put working smoke AND carbon monoxide alarms on every floor.<br>· Write important phone numbers on paper. Pick two family meeting places.<br>· Learn where your gas shutoff and main water valve are.<br>· Meet your neighbors. Especially the ones who live alone.</p></div>
      <p class="dim">Endings: The Lighthouse · Home Fires · The Long Way Round. Your Field Guide pages carry over to a new game, so you can try new paths and find the pages you missed.</p>`,
    button: 'PLAY AGAIN',
    next: () => { const keep = S.guide.slice(); S = newState(); S.guide = keep; S.started = true; startAct(1); },
  });
}
