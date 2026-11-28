/* AFTERGLOW — ACT II: THE LONG HOT WEEK
   Day 12. The taps are dry. 97°F in the shade. The street must become a village. */

const isA2 = () => S.act === 2;

/* ---------- items ---------- */
I_('wagon', 'Junie\'s Wagon', ['wagon', '#c83a2a'], { look: 'Junie\'s red wagon. Water weighs 8.3 pounds per gallon. Ten gallons is 83 pounds, way too heavy to carry a mile in this heat. With the wagon, it rolls.' });
I_('creekwater', 'Creek Water', ['jug', '#8a9a5a', '#5a6a3a'], {
  look: 'Two jugs of creek water, slightly cloudy, with bits floating in it. It looks almost drinkable. It is NOT.',
  self: () => drinkBad('creek'),
});
I_('clearwater', 'Filtered Water', ['jug', '#a8d8e8', '#1d6fb8'], {
  look: 'Creek water that dripped through your filter. It\'s clear now! But bacteria, viruses, and parasites are far too small to be stopped by sand. It still needs disinfecting.',
  self: () => drinkBad('filtered'),
});
I_('bottle', 'Clear Bottles', ['bottle', '#d8f0ff', '#8ac8e8'], { look: 'A bundle of clear 2-liter soda bottles from the recycling bin, labels peeled off. Useful for a filter... or for sunlight disinfection.' });
I_('sand', 'Sand', ['pile', '#e0c890', '#b8a060'], { look: 'A bag of clean, fine sand.' });
I_('gravel', 'Gravel', ['pile', '#8a8580', '#5f574f'], { look: 'A bag of pea gravel, rinsed.' });
I_('charcoal', 'Charcoal', ['pile', '#2a2a2a', '#555'], { look: 'Crushed charcoal. Its surface is full of microscopic pores that trap some chemicals, tastes, and smells.' });
I_('bandana', 'Bandana', ['cloth', '#3a6ab8', '#fff'], { look: 'A clean cotton bandana. Good as a pre-filter, a sweatband, a sling, a sun shield...' });
I_('filter', 'Water Filter', ['bottle', '#c8a06a', '#2a2a2a'], { look: 'Your homemade layered filter: a cut-off bottle, spout-down, with cloth, charcoal, fine sand, and gravel. It makes water CLEAR. It does not make it SAFE.' });
I_('claypots', 'Clay Pots', ['pot', '#c86a3a', '#8a3a1a'], { look: 'Two unglazed terracotta pots, one big and one small. Unglazed matters: water has to seep through the clay.' });
I_('zeer', 'Pot-in-Pot Cooler', ['pot', '#c86a3a', '#e0c890'], { look: () => flag('zeerWet') ? 'The zeer: small pot inside big pot, wet sand between, damp cloth on top. It feels cool to the touch.' : 'Small pot inside big pot, dry sand between. Now it needs water.' });
I_('carbattery', 'Car Battery', ['battery', '#2a2a2a', '#c84a4a'], { look: 'A 12-volt car battery, about 40 pounds. Enough juice to run a radio for days, if you can keep it charged.' });
I_('solarpanel', 'Solar Panel', ['panel', '#1a3a7a'], { look: 'A 100-watt folding solar panel with a charge controller and clamps. From Mr. Park\'s hardware store.' });
I_('milkjug', 'Milk Jug', ['jug', '#f0f0f0', '#3a8ac8'], { look: 'An empty, rinsed gallon milk jug with a handle.' });
I_('sticks', 'Sticks', ['stick', '#8f5a32'], { look: 'Three sturdy sticks: two forked uprights and a crossbar. Plus a short one for a foot pedal.' });
I_('string', 'String', ['cord', '#e8d8a8', '#8a6a3a'], { look: 'A ball of strong cotton string.' });
I_('tippykit', 'Tippy Tap Kit', ['jug', '#f0f0f0', '#8f5a32'], { look: 'A milk jug with a small hole, sticks, string, and soap. Everything for a hands-free handwashing station. Now find the right spot to build it.' });
I_('dandelions', 'Dandelions', ['plant', '#ffec27', '#3a8a3a'], {
  look: 'A bunch of dandelion greens and flowers. Every part is edible.',
  self: () => { lose('dandelions'); stat('health', 3); stat('morale', 2); learn('foraging'); return 'You eat the dandelion greens. Bitter, like arugula with attitude. Full of vitamins A, C, and K.'; },
});
I_('mushroom', 'Wild Mushroom', ['plant', '#e8e0c0', '#c8b070'], {
  look: 'A pale, pretty mushroom with a white cap and a little skirt around its stem. It looks like it belongs in a fairy tale. Fairy tales are often about death.',
  self: () => die('deathcap'),
});
I_('seeds', 'Seed Packets', ['paper', '#c8e0a0', '#3a8a3a'], { look: 'Seed packets from the library box: bush beans, radishes, lettuce, kale.' });

function drinkBad(kind) {
  learn('watersource'); learn('boil');
  stat('health', -20);
  return kind === 'filtered'
    ? 'It LOOKS clean. You drink. Two days later, your stomach staging a revolution teaches you what Giardia is. Filtering removes dirt, not germs. Always disinfect after filtering.'
    : 'You gulp the creek water straight. By evening you are very, very well acquainted with the bathroom bucket. Clear water can still be full of germs. Always treat it.';
}

/* ---------- combos: the filter ---------- */
const FILTER_PARTS = ['sand', 'gravel', 'charcoal', 'bandana'];
FILTER_PARTS.forEach((p) => CB('bottle', p, () => buildFilter()));
function buildFilter() {
  if (flag('filterBuilt')) return 'You already built a filter.';
  const missing = FILTER_PARTS.filter((p) => !has(p));
  if (missing.length) return `You cut the bottom off a bottle and flip it, spout down. For a layered filter you still need: ${missing.map((m) => ITEMS[m].name.toLowerCase()).join(', ')}.`;
  ask('You cut the bottom off a bottle and turn it upside-down, like a funnel. Water goes in the top and drips out the spout. In what order do you layer it, from the SPOUT up?', [
    { t: 'Gravel → Sand → Charcoal → Cloth (cloth on top)', fn: () => 'You try it. The gravel at the spout lets sand pour straight through, and the cloth on top clogs with mud in seconds. Think: what should catch the BIG stuff first, and what should stop the small stuff from falling out?' },
    { t: 'Cloth → Charcoal → Fine sand → Gravel (gravel on top)', fn: () => {
      FILTER_PARTS.forEach((p) => lose(p)); give('filter'); set('filterBuilt'); learn('filter');
      return 'Perfect. Cloth over the spout keeps everything in. Charcoal traps some chemicals and smells. Sand catches fine particles. Gravel on top stops leaves and grit so the sand doesn\'t clog. Big stuff stops first, small stuff last. You have a filter!';
    } },
    { t: 'Charcoal → Gravel → Cloth → Sand', fn: () => 'You pour water in and get a gush of gray sludge. Charcoal dust right at the spout washes straight out, and the cloth in the middle does nothing. Think about it like a series of nets, coarsest first.' },
  ]);
}
CB('creekwater', 'filter', () => {
  lose('creekwater'); give('clearwater'); set('filtered');
  return 'You pour the creek water in slowly. Drip... drip... It comes out the spout CLEAR. It looks perfect. It isn\'t yet: filtering removes dirt, not germs. Now disinfect it.';
});
CB('bandana', 'creekwater', () => 'You strain the creek water through the bandana. A great first step that catches big particles. But to really clear it, you need a layered filter, and then to disinfect it.');
CB('bleach', 'clearwater', () => bleachWater());
CB('clearwater', 'scentbleach', () => { learn('bleach'); return 'Grandma grabs your wrist before the first drop. "NOT that one! Lavender? Splash-less? Those have perfumes and thickeners. Only PLAIN, unscented bleach for drinking water."'; });
CB('bleach', 'creekwater', () => 'Grandma shakes her head. "Clear it first, mija. Bleach works badly in cloudy water; the dirt hides the germs. Filter it, THEN bleach it."');
CB('bottle', 'clearwater', () => sodis());
CB('bottle', 'creekwater', () => { learn('sodis'); return 'You fill a bottle with cloudy creek water and hold it up to the sun. The light barely gets through the murk. Sunlight disinfection only works on CLEAR water. Filter it first.'; });
function bleachWater() {
  ask('Plain unscented 6% bleach. You have about 10 gallons of filtered water. How much bleach do you add?', [
    { t: 'A big glug, maybe a cup. Better safe than sorry!', fn: () => { stat('health', -5); learn('bleach'); return 'The water smells like a swimming pool had a breakdown. Junie takes one sip and gags. Too much chlorine can make people sick. Grandma makes you dump it and do it right: 8 drops per gallon. (You re-filter more creek water. Hot, sweaty, educational.)'; } },
    { t: '8 drops per gallon (80 drops, about a teaspoon), stir, wait 30 minutes', fn: () => { learn('bleach'); return safeWater('bleach', 'You count out the drops, stir, and wait 30 minutes. The water smells faintly of chlorine. That means it worked. Safe to drink!'); } },
    { t: '1 drop for the whole thing', fn: () => { learn('bleach'); return 'Grandma squints. "One drop? For ten gallons? Not enough to kill anything, mija. 8 drops per gallon of plain 6% bleach. Then wait 30 minutes."'; } },
  ]);
}
function sodis() {
  learn('sodis');
  if (isNight()) return 'Sunlight disinfection needs, well, sunlight. Try in the morning.';
  tick(360);
  return safeWater('sodis', 'You fill the clear bottles, cap them, and lay them flat on the hot garage roof on a sheet of foil. Then you wait six long, hot hours. UV light and heat do the work. By late afternoon, the water is safe. Free, silent, and solar-powered.');
}
function safeWater(how, text) {
  lose('clearwater'); set('waterSafe'); set('safeBy', how);
  stat('water', 10, true);
  say(text);
  stat('morale', 5);
  say('<span class="up">+10 gal safe water</span>');
  community(0);
}

/* ---------- STREET (hub) ---------- */
SCENES.street = {
  name: 'Maple Street',
  first: 'Twelve days without power. The street has changed. Cars sit unmoving; nobody wants to burn gas. Laundry hangs from porch railings. Someone has set up a corkboard on the old oak, covered in handwritten notes. It is 97°F in the shade, and the shade is losing.',
  desc: 'Maple Street, sweltering. Your house, Mr. Hollis\'s place, Mrs. Okafor\'s, the community board, and Park\'s Hardware on the corner. A path leads north to the park and the creek.',
  tint: () => nightTint(),
  draw: () => {
    let s = sky(0, 0, 320, 110, 'sts');
    s += prop.house(14, 66, 66, 48, '#6a7a9a', '#3a3a5a');
    s += prop.house(96, 70, 62, 44, '#8a8a6a', '#4a4a3a') + R(140, 34, 2, 32, '#888') + R(132, 34, 18, 2, '#888');
    s += prop.house(176, 68, 62, 46, '#8a6a5a', '#4a3a3a');
    s += R(250, 60, 66, 54, '#5a6a5a') + R(250, 54, 66, 10, '#c83a2a') + TX(254, 62, 'PARK\'S', C.white, 5) + R(270, 86, 22, 28, '#3a2a1a') + R(256, 72, 10, 10, '#2a3048');
    s += prop.ground('#7a8a3a', '#9aaa4a', 114) + R(0, 150, 320, 50, '#4a4a50') + R(0, 172, 320, 2, '#c8b83a');
    s += prop.tree(160, 116, 0.75) + R(146, 120, 28, 20, '#c8a060') + R(149, 123, 6, 5, '#fff') + R(157, 126, 7, 4, '#ffec88') + R(166, 123, 5, 6, '#aaffcc');
    s += R(226, 132, 16, 18, '#3a6a3a') + R(224, 130, 20, 3, '#2a4a2a');
    if (!flag('hollisSaved') && isA2()) s += R(116, 112, 22, 6, '#c8a080');
    s += R(296, 112, 24, 4, '#6a5a3a');
    if (flag('tippyBuilt')) s += R(186, 128, 2, 22, C.wood) + R(204, 128, 2, 22, C.wood) + R(186, 128, 20, 2, C.wood) + R(191, 130, 8, 10, '#f0f0f0');
    return s;
  },
  objects: () => ({
    home: { name: 'Your House', at: [14, 40, 66, 74], exit: 'living', look: 'Home. Grandma, Junie, and Pepper are inside, keeping out of the heat.' },
    hollis: { name: 'Hollis\'s House', at: [94, 30, 66, 84], exit: 'hollis', look: () => flag('hollisSaved') ? 'Mr. Hollis\'s house, antennas bristling.' : 'Mr. Hollis\'s house. His curtains are still drawn at noon. That\'s not like him.' },
    okafor: { name: 'Okafor\'s House', at: [174, 40, 66, 74], exit: 'okafor', look: 'Mrs. Okafor\'s house. A hand-painted sign on the porch: "FIRST AID: KNOCK."' },
    store: { name: 'Park\'s Hardware', at: [248, 52, 70, 62], exit: 'hardware', look: 'Park\'s Hardware. The door is propped open. A sign: "OPEN. NO CARDS. NO CASH. LET\'S TALK."' },
    board: { name: 'Community Board', at: [144, 118, 32, 24],
      look: () => { learn('community'); return 'Notes pinned to the oak: <i>"Water: creek N of the park, USE THE UPSTREAM RIFFLE, BOIL IT!" · "3 kids on Elm sick w/ diarrhea, see Mrs. Okafor" · "Trading eggs for batteries — Garcia" · "LOST CAT: Mr. Biscuits (orange, rude)" · "Ham radio = news? Ask Hollis"</i> The street is becoming a village.'; },
      use: () => SCENES.street.objects().board.look(),
      with: { tippykit: () => buildTippy() },
    },
    recycle: { name: 'Recycling Bin', at: [222, 128, 24, 22],
      look: 'A blue recycling bin overflowing with bottles and jugs nobody\'s collecting.',
      take: () => recycleTake(), open: () => recycleTake(),
    },
    car: { name: 'Your Car', at: [294, 104, 26, 16], look: 'Your car would need gas you don\'t have. It sits in the driveway as a 3,000-pound shade umbrella. The battery under the hood might be more useful than the car.' },
    path: { name: 'Path North', at: [0, 150, 30, 50], exit: 'park', look: 'The path to the park and the creek, a mile north.' },
  }),
  exits: [{ to: 'living', label: 'Home', dir: '↓' }, { to: 'hollis', label: 'Hollis', dir: '↑' }, { to: 'okafor', label: 'Okafor', dir: '↑' }, { to: 'hardware', label: 'Hardware', dir: '→' }, { to: 'park', label: 'Park & Creek', dir: '←' }],
};
function recycleTake() {
  if (flag('gotRecycle')) return 'Just crushed cans and pizza boxes now.';
  set('gotRecycle'); give('bottle'); give('milkjug');
  return 'You dig out several clear 2-liter soda bottles (perfect: PET plastic, no tint) and a gallon milk jug with a handle. One family\'s trash is a survival kit.';
}
function buildTippy() {
  lose('tippykit'); set('tippyBuilt'); learn('tippytap'); community(1); stat('morale', 3);
  checkSanitation();
  return 'You hammer two forked sticks into the ground by the community board, hang the jug from the crossbar, tie the pedal string, and dangle the soap from a string. Junie demonstrates: step, tip, a thin stream of water, release. Hands-free! A crowd of kids lines up to try it. It uses just a few spoonfuls of water per wash.';
}
CB('milkjug', 'sticks', () => tippyKit());
CB('milkjug', 'string', () => tippyKit());
CB('milkjug', 'soap', () => tippyKit());
CB('sticks', 'string', () => tippyKit());
function tippyKit() {
  const need = ['milkjug', 'sticks', 'string', 'soap'].filter((x) => !has(x));
  if (need.length) return `For a tippy tap you need a jug, sticks, string, and soap. Still missing: ${need.map((n) => ITEMS[n].name.toLowerCase()).join(', ')}.`;
  ['milkjug', 'sticks', 'string', 'soap'].forEach(lose); give('tippykit');
  return 'You poke a small hole in the jug near the cap, tie string to its handle, and bundle the sticks. A hands-free handwashing station, ready to build. Where would the most people use it?';
}

/* ---------- HOLLIS ---------- */
SCENES.hollis = {
  name: () => flag('hollisSaved') ? 'Hollis\'s Radio Shack' : 'Hollis\'s Porch',
  first: 'You knock. No answer. The door is unlocked. Inside, it\'s an oven: windows shut, curtains drawn, easily 100°F. Mr. Hollis is slumped in his armchair in a flannel shirt, his face red and dry. He looks at you without recognizing you. "Margaret? Is that you? Tell the boys... the antenna..."',
  desc: () => flag('hollisSaved') ? 'Mr. Hollis\'s radio room: shelves of radios, a microphone, a Morse key, and maps covered in pins.' : 'Mr. Hollis is slumped in his chair, confused and overheated.',
  draw: () => {
    let s = room({ wall: '#7a6a4a', side: '#5a4a30', floor: '#5a4030', ceil: '#3a3020' });
    s += prop.shelf(48, 40, 70, 3, false);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += R(54 + j * 22, 46 + i * 22, 18, 13, ['#4a4a4a', '#6a5a3a', '#3a3a5a'][(i + j) % 3]) + R(56 + j * 22, 49 + i * 22, 6, 6, '#222') + R(65 + j * 22, 50 + i * 22, 4, 2, flag('radioOn') ? C.yellow : '#555');
    s += R(130, 100, 80, 6, C.wood) + R(134, 106, 4, 46, C.bark) + R(202, 106, 4, 46, C.bark);
    s += R(140, 84, 36, 16, '#3a3a3a') + R(143, 87, 14, 10, '#111') + R(160, 88, 12, 3, flag('radioOn') ? C.aurora : '#444') + R(184, 90, 4, 10, '#888') + CI(186, 88, 3, '#222');
    if (flag('batteryIn')) s += R(146, 130, 30, 20, '#222') + R(150, 126, 4, 4, C.red) + R(168, 126, 4, 4, '#888');
    s += R(222, 40, 52, 40, '#e8e0c0') + R(232, 50, 3, 3, C.red) + R(252, 58, 3, 3, C.red) + R(244, 66, 3, 3, C.red);
    s += R(222, 112, 46, 28, '#6a3a2a') + R(226, 96, 38, 18, '#7a4a3a');
    s += prop.person(232, flag('hollisSaved') ? 92 : 98, { k: 0.75, grey: true, glasses: true, shirt: flag('hollisCooled') ? '#e8e8e8' : '#c84a3a', skin: flag('hollisSaved') ? '#e0b090' : '#e87060', sitting: true, sad: !flag('hollisSaved') });
    s += sideDoor('left', '#6a4a2a');
    return s;
  },
  objects: () => ({
    hollis: { name: 'Mr. Hollis', at: [220, 88, 50, 54],
      look: () => flag('hollisSaved') ? 'Mr. Hollis, cooled down and clear-eyed, sipping water and fiddling with a radio dial.' : 'His skin is red, hot, and DRY. He isn\'t sweating, even in this heat. He\'s confused, mumbling about his late wife. His pulse is racing.',
      talk: () => flag('hollisSaved') ? hollisTalk2() : heatStroke(),
      use: () => flag('hollisSaved') ? hollisTalk2() : heatStroke(),
      with: { bandana: () => flag('hollisSaved') ? 'He\'s okay now.' : heatStroke() },
    },
    radio: { name: 'Ham Radio', at: [138, 80, 54, 22],
      look: () => { learn('ham'); return flag('radioOn') ? 'The big radio glows, alive. The dial hums with voices.' : 'A big HF/VHF ham transceiver. It needs 13.8 volts DC, so it runs straight from a 12-volt battery. It\'s cold and dark.'; },
      use: () => radioUse2(),
      with: { carbattery: () => putBattery(), solarpanel: () => putPanel() },
    },
    bench: { name: 'Radio Bench', at: [130, 104, 80, 48],
      look: () => flag('batteryIn') ? `A car battery sits on the bench, clamped to the radio's power leads.${flag('panelIn') ? ' The solar panel lies in the yard window, wired to it through a charge controller.' : ''}` : 'Power cables with big clamps dangle off the bench, waiting for a battery.',
      with: { carbattery: () => putBattery(), solarpanel: () => putPanel() },
    },
    map: { name: 'Wall Map', at: [220, 38, 56, 44], look: 'A county map covered in pushpins: every ham radio operator in the emergency net. There\'s a pin on Lincoln Elementary labeled "EOC RELAY."' },
    window: { name: 'Window', at: [48, 104, 60, 40], show: () => false },
    door: { name: 'Door', at: [6, 56, 30, 136], exit: 'street', look: 'Back out to the street.' },
  }),
  exits: [{ to: 'street', label: 'Street', dir: '←' }],
};
function heatStroke() {
  if (flag('hollisSaved')) return hollisTalk2();
  ask('Mr. Hollis is red, hot, dry, and confused. What\'s going on?', [
    { t: 'Heat exhaustion. He needs a nap and some water.', fn: () => { learn('heatstroke'); return 'Look again: heat exhaustion means heavy sweating and cool, clammy skin. He\'s hot, DRY, and confused. His body\'s cooling system has failed. This is worse.'; } },
    { t: 'Heat STROKE. It\'s an emergency. Cool him down fast.', fn: () => heatStroke2() },
    { t: 'He\'s cold. Get him a blanket.', fn: () => { stat('morale', -2); return 'You reach for the afghan on the couch... and stop. His skin is burning. Wrapping him up could kill him. Look at the signs again.'; } },
  ]);
}
function heatStroke2() {
  learn('heatstroke');
  ask('Heat stroke: the body can\'t cool itself. Every minute counts. What do you do FIRST? (Theo is right behind you.)', [
    { t: 'Make him chug a big bottle of cold water', fn: () => 'He fumbles the bottle and chokes on the first gulp. Someone confused can\'t swallow safely. No drinks until he\'s alert. Cool his BODY first.' },
    { t: 'Send Theo running for Mrs. Okafor. Then get Mr. Hollis into the shade, strip his flannel, soak him, and fan hard', fn: () => {
      set('hollisCooled');
      tick(20);
      ask('Theo sprints off. You haul the window open, peel off the flannel, and soak Mr. Hollis with wet towels while fanning with a pizza box. Where would cold packs help most?', [
        { t: 'Neck, armpits, and groin, where big blood vessels run close to the skin', fn: () => saveHollis(true) },
        { t: 'His forehead, like a fever', fn: () => saveHollis(false) },
      ]);
    } },
    { t: 'Let him rest and check back in an hour', fn: () => 'You hesitate... and look at his face again. An hour could be too late. Heat stroke can kill. ACT NOW.' },
  ]);
}
function saveHollis(best) {
  set('hollisSaved'); community(2); learn('neighbors');
  stat('morale', 6);
  return `${best ? 'You tuck the cold packs from the neighbors\' coolers into his armpits, at his neck, and at his groin, where big blood vessels carry heat away fastest.' : 'You put a cold pack on his forehead. It helps a little, but Mrs. Okafor moves the packs to his neck, armpits, and groin, where big blood vessels carry heat away fastest.'} Mrs. Okafor arrives, thermometer in hand: 105°F, falling. Ten minutes later, Mr. Hollis blinks. "...Why am I wet? Why are you in my house? Why is the nurse here?" Then, quietly: "Thank you." When he can swallow, he sips water. "Closed the windows to keep the heat out," he admits. "Old man\'s mistake."`;
}
function hollisTalk2() {
  if (flag('radioOn') && flag('callDone')) return '"County net says aid is coming, and they want weekly reports from Maple Street. You\'re our reporter now," Hollis grins.';
  ask('"I owe you one," says Mr. Hollis. "So. Want to help me get this old girl on the air?"', [
    { t: 'What does the radio need?', fn: () => { learn('ham'); learn('solar'); return '"Twelve volts. A car battery would do. Yours, maybe, since your car\'s not going anywhere. A wrench gets it out. Then something to keep it charged: Park has a solar panel, but he\'s not selling it for cash."'; } },
    { t: 'What\'s the ham radio emergency net?', fn: () => { learn('ham'); return '"Licensed amateurs all over the county, checking in at 7 PM every night. We relay messages for the hospital, the shelters, and the Emergency Operations Center at Lincoln Elementary. When the towers fall, we\'re the backup for the backup."'; } },
    { t: 'Tell me about the phonetic alphabet', fn: () => { learn('phonetic'); return '"Alfa, Bravo, Charlie, Delta... B, D, E, P, T all sound the same on a crackly radio. My call sign is W4HLS. On the air, that\'s Whiskey-Four-Hotel-Lima-Sierra."'; } },
  ]);
}
function putBattery() {
  if (!has('carbattery')) return 'You need a 12-volt battery.';
  lose('carbattery'); set('batteryIn');
  return 'You heave the car battery onto the bench. Hollis clamps on the leads: red to plus, black to minus. "Easy now, red to red. Never cross \'em." The radio\'s panel flickers to life.';
}
function putPanel() {
  if (!flag('batteryIn')) return '"Battery first," Hollis says.';
  lose('solarpanel'); set('panelIn'); learn('solar');
  return 'You unfold the solar panel in the sunny yard and run its cable through the window to the charge controller, then to the battery. The controller\'s light turns green: CHARGING. "Free power, every day the sun shows up," Hollis says.';
}
function radioUse2() {
  if (!flag('hollisSaved')) return 'You can\'t worry about the radio while Mr. Hollis is in danger!';
  if (!flag('batteryIn')) return 'The radio is dead. It needs a 12-volt battery.';
  if (!flag('panelIn')) return 'The radio has power, but Hollis taps the battery: "Without a way to recharge her, we\'ll be dead again in a few days. Get that solar panel."';
  if (flag('callDone')) return hollisTalk2();
  set('radioOn');
  ask('Static, then voices. "This is the county emergency net, all stations check in." Hollis hands you the mic, hands shaking. "You do it. Say my call sign: W4HLS. Use phonetics."', [
    { t: '"Whiskey Four Hotel Lima Sierra"', fn: () => radioCall() },
    { t: '"W, four, H, L, S"', fn: () => { learn('phonetic'); return '"...Station calling, say again? Was that W4-B? D? E?" Static eats half the letters. Hollis whispers, "Phonetics! Whiskey, Four, Hotel..."'; } },
    { t: '"Walrus Four Happy Llama Sandwich"', fn: () => { learn('phonetic'); stat('morale', 3); return 'A pause. Then the net controller laughs. "Creative, but let\'s stick to the standard: Whiskey, Hotel, Lima, Sierra." Hollis is wheezing. Try again, properly.'; } },
  ]);
}
function radioCall() {
  set('callDone'); learn('phonetic'); community(2); stat('morale', 8);
  return '"W4HLS, good copy, welcome back, we were worried about you." You report: 14 households, 3 kids sick, the creek in use, one heat stroke treated. The net controller: "Copy all. Water distribution starts at Lincoln Elementary on Day 20. Teams are restoring the big substations first. They\'re saying weeks, maybe months for neighborhoods. Prepare for cold weather." Maple Street is connected to the world again.';
}

/* ---------- OKAFOR ---------- */
SCENES.okafor = {
  name: 'Okafor\'s Porch Clinic',
  first: 'Mrs. Okafor has turned her shady front porch into a clinic: a folding table, a cooler, a first-aid kit, and three miserable kids on blankets. "Diarrhea," she says. "Half the street. People are drinking creek water untreated and nobody can wash their hands. In a disaster, this is what kills people. Not the disaster. The germs."',
  desc: 'Mrs. Okafor\'s porch clinic.',
  draw: () => {
    let s = sky(0, 0, 320, 80, 'oks');
    s += R(0, 30, 320, 120, '#8a6a5a') + R(0, 24, 320, 8, '#5a3a2a');
    for (let i = 0; i < 6; i++) s += R(10 + i * 56, 32, 6, 116, '#e8e0d0');
    s += R(0, 148, 320, 52, '#9a7a5a') + R(0, 148, 320, 3, '#6a4a2a');
    s += R(110, 116, 100, 6, '#d8d8d8') + R(116, 122, 4, 30, '#888') + R(200, 122, 4, 30, '#888') + R(130, 104, 24, 12, C.white) + R(138, 106, 8, 3, C.red) + R(141, 103, 2, 9, C.red) + R(170, 102, 30, 14, '#3a7ac8');
    s += prop.person(150, 70, { k: 0.85, hair: '#1a1010', shirt: '#2bb5a0', skin: '#7a4a2a' });
    for (let i = 0; i < 3; i++) s += R(28 + i * 26, 170, 22, 10, ['#c84a4a', '#3a8ac8', '#e8c83a'][i]) + R(30 + i * 26, 164, 10, 8, ['#c8906a', '#7a4a2a', '#e0b090'][i]);
    s += R(240, 150, 60, 36, '#6a4a2a') + TX(244, 162, 'SICK', C.white, 4) + TX(244, 172, 'BUCKETS', C.white, 4);
    s += prop.bucket(250, 170, '#e8e8e8') + prop.bucket(272, 170, '#e8e8e8');
    return s;
  },
  objects: () => ({
    okafor: { name: 'Mrs. Okafor', at: [136, 64, 46, 64], look: 'Mrs. Okafor, ER nurse, exhausted, unstoppable.', talk: () => okaforTalk() },
    kids: { name: 'Sick Kids', at: [24, 160, 82, 24],
      look: 'Three kids from Elm Street, pale and listless. Diarrhea drains water and salts from the body. In small kids it can turn deadly in days.',
      talk: '"I\'m thirsty," whispers one. Water alone isn\'t enough; they\'re losing salts too.',
      use: () => orsQuiz(),
    },
    buckets: { name: 'Bucket Toilet', at: [238, 146, 64, 42],
      look: () => { learn('sanitation'); return 'A two-bucket toilet system, demonstrated with clean buckets: one for pee, one for poop, lined with bags, with sawdust for covering. Mrs. Okafor has built a model for the street to copy.'; },
      use: () => { learn('sanitation'); return '"One bucket for urine, one for solids, with a scoop of sawdust after each use," Mrs. Okafor explains. "No smell, no flies. And NEVER near the creek. A hundred feet away at least, and downhill. Somebody upstream has been dumping their bucket in the water. That\'s why everyone\'s sick."'; },
    },
    table: { name: 'Clinic Table', at: [108, 100, 104, 22], look: 'A first-aid kit, a thermometer, sugar, salt, and a measuring spoon.', use: () => orsQuiz() },
    door: { name: 'Street', at: [0, 150, 30, 50], exit: 'street', look: 'Back to the street.' },
  }),
  exits: [{ to: 'street', label: 'Street', dir: '←' }],
};
function okaforTalk() {
  ask('"What do you need? I\'ve got about four minutes before the next kid throws up."', [
    { t: 'How can I help the sick kids?', fn: () => { learn('ors'); return '"Oral rehydration solution. Sugar, salt, clean water, in the right amounts. Too much salt makes it worse. Help me mix the next batch; it\'s on the table."'; } },
    { t: 'How do we stop it spreading?', fn: () => { learn('sanitation'); set('askSanit'); return '"Clean hands and clean water. People need a handwashing station. Ever heard of a tippy tap? A jug, some sticks, string, and soap. Build one by the community board where everybody passes. And get the word out: bucket toilets, a hundred feet from the creek."'; } },
    { t: 'Grandma\'s medicine needs to stay cool', fn: () => { learn('zeer'); learn('medicine'); return '"In Nigeria, my aunties kept tomatoes fresh for weeks in a zeer pot: a small clay pot in a big one, wet sand in between. Evaporation pulls the heat out. Park\'s Hardware has terracotta pots. Sand from the playground or the creek. Keep it wet, in the shade, in a breeze."'; } },
    { t: 'What about heat?', fn: () => { learn('heatstroke'); return '"Check on the old folks. Heat stroke means hot, red skin, confusion, maybe no sweat: emergency. Cool them FAST, cold packs at the neck, armpits, groin. Heat exhaustion is sweaty, clammy, weak: shade, water, rest."'; } },
  ]);
}
function orsQuiz() {
  if (flag('orsDone')) return 'The kids are sipping their ORS. Color is coming back to their cheeks.';
  ask('Mrs. Okafor hands you a 1-liter bottle of boiled water, sugar, and salt. "WHO recipe. You mix."', [
    { t: '6 level teaspoons sugar + ½ level teaspoon salt', fn: () => { set('orsDone'); learn('ors'); community(1); stat('morale', 3); checkSanitation(); return '"Textbook!" You shake it up. The kids sip it slowly. The sugar helps their guts absorb the salt and water. It\'s one of the simplest, most important medical discoveries ever. Within hours, the kids perk up.'; } },
    { t: '6 teaspoons salt + ½ teaspoon sugar', fn: () => { learn('ors'); return 'Mrs. Okafor snatches the bottle. "That\'s seawater! Too much salt pulls water OUT of the body. Swap them: SIX sugar, HALF salt."'; } },
    { t: 'Just plain water. Lots of it.', fn: () => { learn('ors'); return '"Water helps, but they\'re losing SALTS too. Without them, the body can\'t hold on to the water. Sugar and salt, in the right ratio."'; } },
  ]);
}
function checkSanitation() {
  if (flag('tippyBuilt') && flag('orsDone') && !flag('sanitation')) {
    set('sanitation'); learn('sanitation'); community(1);
    say('<span class="up">With handwashing and rehydration, the stomach bug stops spreading. Mrs. Okafor hugs you, which is a lot coming from her.</span>');
  }
}

/* ---------- HARDWARE ---------- */
SCENES.hardware = {
  name: 'Park\'s Hardware',
  first: 'Park\'s Hardware is dim and smells like sawdust and rubber. Mr. Park, 60s, sits behind the counter with a ledger, a pencil, and a cat. "No cards, no cash," he says. "Bank\'s closed, card machine\'s dead. What do you have? Or better: what do you KNOW?"',
  desc: 'Park\'s Hardware. Shelves of everything. Mr. Park behind the counter, trading.',
  draw: () => {
    let s = room({ wall: '#6a7a6a', side: '#4a5a4a', floor: '#7a6a5a', ceil: '#3a4a3a', tile: '#6a5a4a' });
    s += prop.shelf(44, 34, 64, 4) + prop.shelf(212, 34, 64, 4);
    s += R(112, 110, 96, 42, '#7a5a3a') + R(112, 106, 96, 6, '#9a7a5a');
    s += prop.person(150, 62, { k: 0.8, hair: '#2a2a2a', grey: true, shirt: '#5a7aa8', skin: '#d8a878', glasses: true });
    s += EL(186, 104, 8, 4, '#e8902a') + CI(192, 100, 4, '#e8902a');
    if (!flag('gotPots')) s += prop.pot(120, 88, 16, '#c86a3a') + prop.pot(122, 78, 12, '#c86a3a');
    if (!flag('gotPanel')) s += R(214, 140, 40, 10, '#1a3a7a') + LN(224, 140, 224, 150, '#8ab', 1) + LN(234, 140, 234, 150, '#8ab', 1) + LN(244, 140, 244, 150, '#8ab', 1);
    s += R(60, 150, 40, 30, '#c8a060') + TX(62, 166, 'SAND', '#5a3a1a', 4);
    s += R(112, 156, 60, 10, '#e8d8a8', 'opacity=".7"');
    return s;
  },
  objects: () => ({
    park: { name: 'Mr. Park', at: [136, 56, 44, 52], look: 'Mr. Park. He has run this store for 31 years. He knows everyone\'s furnace filter size by heart.', talk: () => parkTalk() },
    cat: { name: 'Cat', at: [176, 94, 22, 14], look: 'A huge orange cat. Hey... is that Mr. Biscuits, the lost cat from the board?', talk: 'Mr. Biscuits stares at you with contempt. Definitely Mr. Biscuits.', take: () => { if (flag('catFound')) return 'Mr. Biscuits has gone home.'; set('catFound'); community(1); stat('morale', 2); return '"That\'s not my cat? He just showed up a week ago," says Mr. Park. You carry Mr. Biscuits (orange, rude) back to the Garcias. Junie is ecstatic. The Garcias give you a dozen eggs.'; }, hit: 'Mr. Biscuits would win.' },
    pots: { name: 'Clay Pots', at: [116, 74, 24, 32], show: () => !flag('gotPots'), look: 'Unglazed terracotta pots, one big, one small.', take: () => '"Those are for trade," says Mr. Park. Talk to him.' },
    panel: { name: 'Solar Panel', at: [212, 136, 46, 18], show: () => !flag('gotPanel'), look: 'A folding 100-watt solar panel with a charge controller. The only one left in town, probably.', take: () => '"That\'s my best item," Mr. Park says. "Talk to me."' },
    shelves: { name: 'Shelves', at: [42, 32, 68, 92], look: 'Screws, tape, rope, string, buckets, tarps, aquarium supplies...',
      take: () => {
        if (flag('gotShelf')) return 'Mr. Park waves you off. "That\'s enough freebies for one day."';
        if (!flag('parkFriend')) return '"Ask before you grab," Mr. Park says, without looking up.';
        set('gotShelf'); give('string'); give('charcoal');
        return 'Mr. Park lets you take a ball of string and a bag of activated aquarium charcoal: "For the street." Generosity spreads like a virus. A good one.';
      } },
    sand: { name: 'Play Sand', at: [58, 148, 44, 34], look: 'Bags of washed play sand.', take: () => { if (has('sand')) return 'You have enough sand.'; give('sand'); return 'Mr. Park nods. "Take a bag. Sand\'s cheap. People are expensive."'; } },
    door: { name: 'Door', at: [280, 56, 36, 136], exit: 'street', look: 'Back to the street.' },
  }),
  exits: [{ to: 'street', label: 'Street', dir: '←' }],
};
function parkTalk() {
  ask('"So," says Mr. Park, pencil ready. "What are we trading?"', [
    { t: 'Offer cash for the solar panel', show: () => !flag('gotPanel'), fn: () => { learn('barter'); return 'He laughs, not unkindly. "Cash? What will I do with cash? I can\'t eat it, the bank\'s closed, and nobody\'s taking it. Money only works when everyone trusts it. Bring me something useful, or teach me something."'; } },
    { t: 'Trade canned beans for the clay pots', show: () => !flag('gotPots') && has('beans'), fn: () => { lose('beans'); set('gotPots'); give('claypots'); learn('barter'); return '"Beans! Deal. Protein\'s worth more than terracotta right now." He hands over two unglazed pots, a big one and a small one.'; } },
    { t: 'Trade tomatoes for the clay pots', show: () => !flag('gotPots') && has('tomato') && !has('beans'), fn: () => { lose('tomato'); set('gotPots'); give('claypots'); learn('barter'); return '"Real tomatoes? From a garden? Sold." Fresh food is gold.'; } },
    { t: '"What do you want for the panel?"', show: () => !flag('gotPanel'), fn: () => parkQuiz() },
    { t: 'Ask about supplies for the street', fn: () => { set('parkFriend'); learn('community'); return '"For the street? For a handwashing station or a filter? Help yourself from the shelves: string, charcoal. If we all get sick, nobody buys anything ever again."'; } },
  ]);
}
function parkQuiz() {
  ask('"People keep coming in sick from the creek. My own grandson. You seem to know things. Tell me how to make creek water safe to drink, and the panel\'s yours."', [
    { t: '"Collect upstream where it flows, filter out the dirt, then disinfect: boil 1 minute, or 8 drops of unscented bleach per gallon and wait 30 minutes."', fn: () => {
      set('gotPanel'); give('solarpanel'); learn('barter'); community(1);
      return 'Mr. Park writes every word on a sign and tapes it in the window: HOW TO MAKE WATER SAFE. "Knowledge, you see? Worth more than money." He hands you the solar panel. "For Hollis\'s radio, I hope."';
    } },
    { t: '"Just run it through a filter. Clear water is clean water."', fn: () => { learn('filter'); return '"My grandson\'s water WAS clear," he says flatly. "Then why is he sick?" Clear isn\'t clean. Germs pass through sand.'; } },
    { t: '"Use any bleach. Squirt it in."', fn: () => { learn('bleach'); return '"Any bleach? I sell lavender bleach. You want my customers drinking lavender?" He shakes his head. "Come back when you know."'; } },
  ]);
}

/* ---------- PARK & CREEK ---------- */
SCENES.park = {
  name: 'Willow Park',
  first: 'Willow Park, brown and crunchy in the heat. The playground is empty. The community garden plots are wilting. A shady path leads down toward the creek.',
  desc: 'Willow Park: the playground, the community garden, a seed library box, and the path down to the creek.',
  tint: () => nightTint(),
  draw: () => {
    let s = sky(0, 0, 320, 110, 'pks');
    s += prop.tree(50, 90, 1.1) + prop.tree(270, 86, 1.2);
    s += prop.ground('#8a9a3a', '#a8b04a', 110);
    s += R(110, 120, 80, 30, '#e0c890') + R(120, 96, 4, 30, C.red) + R(170, 96, 4, 30, C.red) + R(118, 94, 58, 4, C.red) + R(140, 98, 1, 18, '#888') + R(136, 116, 10, 3, '#5a3a20');
    s += R(200, 140, 90, 40, '#5a3a20');
    for (let i = 0; i < 8; i++) s += R(206 + i * 10, 132, 3, 10, flag('planted') ? '#4aa83a' : '#9a8a3a');
    s += R(24, 132, 16, 20, '#5a8a5a') + R(22, 130, 20, 4, '#3a6a3a') + R(28, 152, 4, 16, C.bark);
    for (let i = 0; i < 6; i++) s += CI(70 + i * 7, 168 + (i % 2) * 6, 2, C.yellow);
    if (!flag('gotMush')) s += R(92, 150, 2, 6, '#e8e0c0') + EL(93, 150, 5, 3, '#f0ecd8');
    s += R(140, 186, 40, 14, '#6a5a3a');
    return s;
  },
  objects: () => ({
    playground: { name: 'Sandbox', at: [108, 118, 84, 34], look: 'The sandbox under the swings. Clean-ish sand.', take: () => { if (has('sand')) return 'You have enough sand.'; give('sand'); return 'You scoop a bag of sand from the sandbox, the top layer of clean, sun-baked sand.'; } },
    garden: { name: 'Community Garden', at: [198, 126, 94, 56],
      look: () => { learn('garden'); return flag('planted') ? 'Your rows of beans, radishes, and kale are sprouting. Neighbors take turns watering with gray water.' : 'Wilted plots. Nobody has had water to spare. But fall is coming: a perfect time to plant quick crops like radishes, greens, and beans.'; },
      use: () => plantGarden(), with: { seeds: () => plantGarden() },
    },
    seedbox: { name: 'Seed Library', at: [20, 126, 26, 44], look: 'A little wooden box on a post: "SEED LIBRARY. Take some, plant some, save some."', open: () => { if (flag('gotSeeds')) return 'A few packets left for others.'; set('gotSeeds'); give('seeds'); learn('garden'); return 'You take packets of bush beans, radishes, lettuce, and kale.'; }, take: () => SCENES.park.objects().seedbox.open() },
    dandelions: { name: 'Dandelions', at: [64, 160, 50, 18], look: 'Bright yellow dandelions in the grass. A "weed" that\'s entirely edible.', take: () => { if (has('dandelions')) return 'You have plenty.'; give('dandelions'); learn('foraging'); return 'You pick a bunch of dandelion greens and flowers, away from the road where cars and sprays could contaminate them.'; } },
    mushroom: { name: 'Mushroom', at: [86, 144, 14, 14], show: () => !flag('gotMush'), look: 'A pale white mushroom with a skirt-like ring on its stem and a bulb at its base.', take: () => { set('gotMush'); give('mushroom'); return 'You pick the pretty mushroom. It has a faint, sweet smell.'; } },
    sticks: { name: 'Fallen Branches', at: [26, 70, 54, 50], look: 'Fallen branches under the big tree, some forked.', take: () => { if (has('sticks') || flag('tippyBuilt') || has('tippykit')) return 'You have enough sticks.'; give('sticks'); return 'You pick out two forked uprights, a crossbar, and a short pedal stick.'; } },
    path: { name: 'Path to Creek', at: [136, 182, 48, 18], exit: 'creek', look: 'The path down to the creek.' },
    back: { name: 'Back to Street', at: [280, 150, 40, 50], exit: 'street', look: 'Back to Maple Street.' },
  }),
  exits: [{ to: 'street', label: 'Street', dir: '→' }, { to: 'creek', label: 'Creek', dir: '↓' }],
};
function plantGarden() {
  if (flag('planted')) return 'Already planted. Now it needs water and time.';
  if (!has('seeds')) return 'You need seeds.';
  lose('seeds'); set('planted'); learn('garden'); community(1); stat('morale', 4);
  return 'You and Junie mulch the beds with dry grass to hold moisture, and plant radishes (25 days), kale, and bush beans. Beans feed nitrogen back into the soil. Neighbors pledge to water with leftover dishwater. In a month, Maple Street will eat something it grew.';
}

SCENES.creek = {
  name: 'Willow Creek',
  first: 'Willow Creek. Down here it\'s ten degrees cooler. The creek splits around a gravel bar: upstream, water chuckles over rocks in a fast riffle. Downstream, it pools, still and greenish, near a road culvert. Something furry is floating in the pool.',
  desc: 'Willow Creek: the fast upstream riffle, the gravel bar, and the still pool by the culvert.',
  draw: () => {
    let s = sky(0, 0, 320, 70, 'cks');
    s += prop.tree(30, 60, 1) + prop.tree(290, 54, 1.1) + prop.tree(160, 50, 0.8);
    s += R(0, 70, 320, 130, '#5a7a3a');
    s += PL('0,110 120,96 200,100 320,92 320,130 200,140 120,134 0,150', '#3a7ab8') + PL('0,118 120,104 200,108 320,100 320,120 200,128 120,124 0,140', '#5a9ad8');
    for (let i = 0; i < 8; i++) s += R(200 + i * 14, 104 + (i % 3) * 4, 6, 2, C.white, 'class="twinkle t' + (i % 4) + '"');
    s += EL(80, 168, 70, 18, '#4a6a5a') + EL(80, 168, 60, 14, '#3a5a4a') + R(50, 164, 10, 6, '#7a6a5a');
    s += R(180, 168, 140, 32, '#5a5a50') + EL(160, 150, 40, 10, '#8a8580');
    for (let i = 0; i < 12; i++) s += CI(130 + i * 6, 150 + (i % 3) * 3, 2, '#a8a090');
    s += R(0, 156, 30, 30, '#5a5a5a') + EL(15, 170, 10, 12, '#222');
    return s;
  },
  objects: () => ({
    riffle: { name: 'Upstream Riffle', at: [196, 90, 124, 44],
      look: () => { learn('watersource'); return 'Fast, clear water tumbling over rocks, upstream of the road and the culvert. Moving water is a better bet than still water. It still needs treating.'; },
      use: () => collectWater(true), with: { jugs: () => collectWater(true), pot: () => collectWater(true), bucket: () => collectWater(true) },
    },
    pool: { name: 'Still Pool', at: [16, 148, 130, 40],
      look: () => { learn('watersource'); return 'A still, greenish pool below the road culvert. Oily sheen. A very dead raccoon floats in it. Hard pass.'; },
      use: () => collectWater(false), with: { jugs: () => collectWater(false), pot: () => collectWater(false), bucket: () => collectWater(false) },
    },
    gravel: { name: 'Gravel Bar', at: [118, 138, 90, 24], look: 'A bar of washed, rounded pea gravel.', take: () => { if (has('gravel')) return 'You have gravel.'; give('gravel'); return 'You scoop a bag of clean pea gravel.'; } },
    sand: { name: 'Sandy Bank', at: [180, 166, 140, 34], look: 'A bank of fine creek sand.', take: () => { if (has('sand')) return 'You have enough sand.'; give('sand'); return 'You fill a bag with fine creek sand and rinse it in the riffle.'; } },
    path: { name: 'Path Up', at: [0, 70, 40, 40], exit: 'park', look: 'Back up to the park.' },
  }),
  exits: [{ to: 'park', label: 'Park', dir: '↑' }],
};
function collectWater(good) {
  if (!good) { learn('watersource'); stat('morale', -1); return 'You kneel by the still pool. The dead raccoon bobs closer, as if to say hello. NOPE. Still water near roads, culverts, and dead animals is the worst choice. You head upstream to the flowing riffle.'; }
  if (has('creekwater') || has('clearwater') || flag('waterSafe')) return 'You already have water to deal with. Treat what you\'ve got first.';
  if (!has('jugs')) return 'You need something to carry water in: the big jugs, ideally.';
  if (!has('wagon')) { learn('waterneed'); return 'You fill the jugs and try to lift them. Ten gallons of water weighs 83 pounds. In 97° heat, a mile home? No way. You pour most of it back. You need wheels. (Junie\'s wagon, maybe?)'; }
  lose('jugs'); give('creekwater'); learn('watersource'); learn('waterneed');
  return 'You fill both jugs at the riffle, upstream of the road, and load them in Junie\'s wagon. 83 pounds of water, rolling home. It\'s a little cloudy. Now: make it safe.';
}

/* ---------- Home additions for Act II ---------- */
SCENES.living.actExits = () => [{ to: 'kitchen', label: 'Kitchen', dir: '←' }, { to: 'hall', label: 'Upstairs', dir: '↑' }, { to: S.act === 2 ? 'street' : 'street3', label: 'Street', dir: '→' }];
SCENES.kitchen.actExits = () => [{ to: 'living', label: 'Living Room', dir: '←' }, { to: 'basement', label: 'Basement', dir: '↓' }, { to: 'garage', label: 'Garage', dir: '→' }, { to: 'backyard', label: 'Backyard', dir: '↑' }];
SCENES.backyard.actExits = () => [{ to: 'kitchen', label: 'Kitchen', dir: '↓' }].concat(S.act === 3 ? [{ to: 'woods', label: 'Woods Trail', dir: '↑', show: () => !!flag('theoMissing') }] : []);
SCENES.backyard.actObjects = () => (S.act === 2 ? {
  wagon: { name: 'Junie\'s Wagon', at: [10, 160, 30, 20], show: () => !has('wagon') && !flag('wagonUsed'), look: 'Junie\'s red wagon.', take: () => { give('wagon'); return '"You can borrow it," Junie says solemnly, "if you bring it back with water in it."'; } },
  firepit: { name: 'Fire Pit', at: [214, 174, 36, 14], look: 'Ashes and chunks of hardwood charcoal from old campfires.', take: () => { if (has('charcoal')) return 'You have charcoal.'; give('charcoal'); return 'You crush chunks of hardwood charcoal from the fire pit into a coarse powder, using only plain wood charcoal, not briquettes (those have additives).'; } },
  grill: { name: 'Grill', at: [164, 120, 56, 50], look: 'The propane grill. The tank is nearly empty after twelve days of outdoor cooking.', use: () => boilWater('grill'), with: { clearwater: () => boilWater('grill'), creekwater: () => 'Filter it first. Boiling works on cloudy water, but it\'s better to strain out the dirt, and you only have a little propane left.' } },
  garden: { name: 'Garden', at: [28, 136, 76, 42], look: 'The garden is surviving on dishwater. The zucchini plants are enormous and smug.', take: () => { if (has('tomato')) return 'You have tomatoes.'; give('tomato'); return 'You pick a few tomatoes.'; } },
  barrel: { name: 'Rain Barrel', at: [116, 122, 28, 42], look: 'Empty. It hasn\'t rained in two weeks.' },
  sky: { name: 'Sky', at: [0, 0, 320, 60], look: 'White-hot sky. Not a cloud. Great for sunlight water disinfection, terrible for everything else.' },
  door: { name: 'Back Door', at: [140, 176, 40, 24], exit: 'kitchen', look: 'Back inside.' },
} : S.act === 3 ? backyard3Objects() : {});
function boilWater(where) {
  if (!has('clearwater')) return 'You need water to boil. (Filtered water, ideally.)';
  if (!has('pot')) return 'You need a pot.';
  if (!has('matches')) return 'You need matches to light it.';
  learn('boil');
  return safeWater('boil', `You light the ${where === 'grill' ? 'grill\'s last propane' : 'gas stove (natural gas still flows: the pipelines run on their own pressure)'} and bring the filtered water to a rolling boil for one full minute, batch after batch. You let it cool in covered jugs and pour it back and forth to bring back the taste. Safe to drink.`);
}
SCENES.kitchen.more = () => (S.act === 2 ? {
  stove: { name: 'Stove', at: [122, 94, 48, 64], look: 'The gas stove. Natural gas pipelines run on their own pressure, so gas still flows. You can light a burner with a match.', use: () => boilWater('stove'), with: { clearwater: () => boilWater('stove'), creekwater: () => 'Filter it first, then boil.', pot: () => boilWater('stove') } },
} : S.act === 3 ? kitchen3More() : {});
SCENES.garage.more = () => (S.act >= 2 ? {
  car: { name: 'Car', at: [38, 98, 90, 58], look: 'Your car. No gas to spare. But under the hood: a 12-volt battery.',
    open: () => carBattery(), use: () => carBattery(), with: { wrench: () => carBattery(), keys: () => 'There\'s no gas to waste. But the battery under the hood...' } },
  generator: null, cord: null,
} : {});
function carBattery() {
  if (S.act !== 2) return 'The car sits, battery-less, under a tarp.';
  if (flag('gotBattery')) return 'The battery\'s already out.';
  if (!has('wrench')) return 'You pop the hood. The battery terminals are bolted on. You need a wrench.';
  set('gotBattery'); give('carbattery');
  return 'You pop the hood and loosen the terminals: black (negative) FIRST, then red, so you can\'t short it against the car\'s frame. You heave out 40 pounds of 12-volt battery. Theo helps. Teamwork, and a back you\'ll feel tomorrow.';
}

SCENES.living.more = () => (S.act === 2 ? {
  zeerspot: { name: 'Shady Corner', at: [44, 150, 40, 30], show: () => flag('zeerPlaced'), look: 'The zeer pot sits on the shady back porch steps, damp and cool, with Grandma\'s medicine inside.' },
  remote: null, suitcase: null,
} : S.act === 3 ? living3More() : {});
CB('claypots', 'sand', () => { lose('claypots'); lose('sand'); set('usedSand'); give('zeer'); learn('zeer'); return 'You set the small pot inside the big pot and pour sand into the gap between them. Now it needs water to work.'; });
['creekwater', 'clearwater'].forEach((w) => CB('zeer', w, () => {
  set('zeerWet');
  return `You soak the sand with ${w === 'creekwater' ? 'creek water (dirty water is fine for this: you won\'t drink it)' : 'some filtered water'} and drape a damp cloth over the top. Within an hour the inner pot feels noticeably cool. Evaporation is pulling heat away, like sweat on skin.`;
}));
function grandmaTalk2() {
  ask(`Grandma fans herself with a church bulletin. "Ay, this heat. ${flag('zeerDone') ? 'At least my pills are cool now.' : 'My pills don\'t like it either. The label says below 77 degrees. It\'s 91 in here.'}"`, [
    { t: 'Give her the zeer pot for her medicine', show: () => has('zeer') && flag('zeerWet') && !flag('zeerDone'), fn: () => {
      lose('zeer'); set('zeerDone'); set('zeerPlaced'); stat('morale', 6); learn('medicine');
      return 'Grandma puts her pill bottles inside the cool inner pot, then sets the zeer in the shade where the breeze hits it. She pats your cheek. "Just like my neighbor in Maria. You listened." The thermometer inside reads 74°F while the porch is 96°F.';
    } },
    { t: 'Give her the dry zeer pot', show: () => has('zeer') && !flag('zeerWet'), fn: () => 'Grandma taps it. "Dry sand doesn\'t cool anything, mija. It needs WATER. Evaporation is the magic."' },
    { t: 'Ask what needs doing', fn: () => resolve(ACTS[2].hint) },
    { t: 'Ask how she survived Maria', fn: () => { learn('community'); return '"The government took weeks to come. The ones who did best? Neighbors. We pooled food, shared generators, took turns at the river. Somebody\'s abuela knew plants, somebody\'s son could fix engines. Nobody does it alone, mija. Nobody."'; } },
    { t: 'Ask about the old days', fn: () => { learn('carrington'); return '"My abuelo said in 1859 the sky was so bright that miners in the Rocky Mountains woke up and made breakfast at one in the morning. They thought it was dawn!"'; } },
  ]);
}

/* ---------- deaths ---------- */
D_('deathcap', 'Fairy Tale Ending',
  'The mushroom is delicious, mild and nutty. You feel fine. You feel fine for twelve whole hours. Then your liver files a formal complaint, and then it files nothing ever again.',
  'That was likely a DEATH CAP (Amanita phalloides): white cap, skirt-like ring, bulb at the base. It causes most mushroom-poisoning deaths worldwide, and symptoms are delayed until damage is underway. Cooking doesn\'t help. Never eat a wild mushroom unless an expert has identified it in person.',
  ['foraging']);

/* ---------- events ---------- */
EV('a2hollisHint', 2, () => S.scene === 'street' && !flag('hollisSaved') && S.seen.street >= 1, () => {
  say('Theo jogs up, sweating. "Hey. Mr. Hollis hasn\'t come out all day. His curtains are closed and it\'s like a hundred degrees. That\'s weird, right?"');
});
EV('a2end', 2, () => a2Ready() && S.scene === 'street', () => endAct2());
function a2Ready() {
  const extras = ['hollisSaved', 'zeerDone', 'sanitation', 'callDone'].filter((f) => flag(f)).length;
  return flag('waterSafe') && extras >= 3;
}

ACTS[2] = {
  title: 'THE LONG HOT WEEK',
  tagline: 'Day 12. The taps are dry. 97°F in the shade.',
  waterNeed: 12,
  goals: [
    { t: 'Haul water home from the creek', done: () => !!(has('creekwater') || flag('filtered') || flag('waterSafe')) },
    { t: 'Build a layered water filter', done: () => !!flag('filterBuilt') },
    { t: 'Make the water safe: boil, bleach, or sunlight', done: () => !!flag('waterSafe') },
    { t: 'Check on Mr. Hollis', done: () => !!flag('hollisSaved') },
    { t: 'Keep Grandma\'s medicine cool', done: () => !!flag('zeerDone') },
    { t: 'Stop the stomach bug: clean hands + rehydration', done: () => !!flag('sanitation') },
    { t: 'Get Hollis\'s radio on the air', done: () => !!flag('callDone') },
    { t: 'Plant the community garden', done: () => !!flag('planted'), optional: true },
    { t: 'Find Mr. Biscuits the cat', done: () => !!flag('catFound'), optional: true },
  ],
  hint: () => {
    if (!flag('hollisSaved')) return '"Somebody check on Hollis! An old man alone in a closed-up house in this heat... that\'s how people die in heat waves."';
    if (!has('creekwater') && !flag('filtered') && !flag('waterSafe')) return '"Water from the creek. Upstream, where it runs fast. And take Junie\'s wagon; water is heavy!"';
    if (!flag('filterBuilt')) return '"A filter, from a cut bottle: cloth, charcoal, sand, gravel. The recycling bin has bottles. Sand at the creek or playground. Charcoal from the fire pit, or Park\'s."';
    if (!flag('waterSafe')) return '"Now kill the germs. Boil it on the stove or the grill, plain bleach (8 drops a gallon!), or clear bottles in the sun for six hours."';
    if (!flag('zeerDone')) return '"Clay pots from Park, sand, and water. A pot in a pot. And give it to me when it\'s cold."';
    if (!flag('sanitation')) return '"Mrs. Okafor needs help: a tippy tap by the board, and the right sugar-salt water for the sick kids."';
    if (!flag('callDone')) return '"Hollis needs a battery, from your car, with a wrench, and Park\'s solar panel."';
    return '"Go out to the street, mija. I think the neighbors are planning something."';
  },
  start: () => {
    setTime(12, 13, 0);
    S.scene = 'living';
    const keep = ['phone', 'flashlight', 'crankflash', 'radio', 'matches', 'canopener', 'bleach', 'scentbleach', 'pot', 'wrench', 'steelwool', 'battery9v', 'firstaid', 'whistle', 'spaceblanket', 'map', 'magnifier', 'beans', 'soap', 'keys'];
    S.inv = S.inv.filter((i) => keep.includes(i));
    ['jugs', 'pot', 'soap', 'beans', 'matches', 'bandana', 'wrench'].forEach((i) => { if (!has(i)) S.inv.push(i); });
    if (!flag('underOpen') && !has('bleach')) S.inv.push('bleach');
    S.light = null;
    set('garageOpen'); set('dry'); set('auroraNight', false);
    S.stats.water = 2; S.stats.food = 5;
    S.stats.morale = clamp(S.stats.morale - 5, 20, 100);
    card({
      eyebrow: 'ACT II',
      title: 'The Long Hot Week',
      body: `<p><b>Day 12.</b> The taps coughed dry on Day 2. The county water truck came twice, then stopped coming. The radio says crews are replacing transformers that take months to build.</p>
        <p>The fridge is a cupboard now. The street smells like sunscreen and garbage. It is <b>97°F in the shade</b>, and the shade is losing.</p>
        ${flag('juneSick') ? '<p>Junie is only just over a stomach bug from water you didn\'t store enough of. Nobody wants a repeat.</p>' : ''}
        <p>You have <b>2 gallons</b> of water left. Your family drinks 4 a day. The creek is a mile north.</p>`,
      button: 'STEP OUTSIDE',
      next: () => { OUT = []; go('living'); say('Grandma is fanning herself. Junie is lying on the cool tile floor with Pepper. Theo is reading a paper book, which is how you know things are serious.'); },
    });
  },
};

function endAct2() {
  sfx('act');
  const done = ['hollisSaved', 'zeerDone', 'sanitation', 'callDone', 'planted', 'catFound'].filter((f) => flag(f)).length;
  card({
    eyebrow: 'END OF ACT II',
    title: 'The Potluck',
    body: `<p>At dusk, someone drags a table into the middle of Maple Street. Then another. The Garcias bring eggs. Mr. Park brings a guitar nobody knew he could play. Mrs. Okafor brings a cooler of ORS "for the toddlers, and for anyone who hugs me." Mr. Hollis, pink and alive, reads the county news off a notepad.</p>
      <div class="tally"><div><b>SAFE WATER</b>${flag('safeBy') === 'sodis' ? 'Sunlight' : flag('safeBy') === 'bleach' ? 'Bleach' : 'Boiling'}</div><div><b>STREET PROJECTS</b>${done} of 6</div><div><b>COMMUNITY</b>${S.community}</div><div><b>FIELD GUIDE</b>${S.guide.length} pages</div></div>
      <p>The aurora comes back, faint, just for an hour. Nobody's afraid of it anymore.</p>
      <p>Then Mr. Hollis clears his throat. "One more thing from the net. The big substations come first. Neighborhoods like ours... maybe spring." He looks up at the sky. "Folks, we're going to have to get through <b>winter</b>."</p>`,
    button: 'BEGIN ACT III',
    next: () => startAct(3),
  });
}
