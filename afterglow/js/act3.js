/* AFTERGLOW — ACT III: FIRST FROST
   Day 74, early November. 18°F outside, 41°F inside, and Theo hasn't come home. */

I_('blankets', 'Heavy Blankets', ['blanket', '#8a3a5a', '#c85a7a'], { look: 'A stack of heavy wool blankets and a quilt from the linen closet.' });
I_('towel', 'Bath Towel', ['cloth', '#5ac8c8', '#3a8a8a'], { look: 'A big bath towel. Rolled up, it makes a draft snake.' });
I_('dryclothes', 'Spare Wool Layers', ['cloth', '#6a5a8a', '#c8c8c8'], { look: 'A spare set of dry layers: merino base layer, wool socks, a fleece, a hat. For whoever needs them most.' });
I_('firewood', 'Dry Firewood', ['stick', '#c8905a'], { look: 'Split oak, seasoned under the tarp for a year. The ends are cracked and gray, and two pieces knocked together go CLACK.' });
I_('wetwood', 'Snowy Logs', ['stick', '#6a7a8a'], { look: 'Logs from the top of the pile, crusted with snow and soaked through. Two pieces knocked together go... thud.' });
I_('kindling', 'Kindling', ['stick', '#e0b070', '#8f5a32'], { look: 'A bundle of thin, dry sticks, from pencil-thin to thumb-thick.' });
I_('lint', 'Dryer Lint', ['cloth', '#b8b8c8', '#8a8a9a'], { look: 'A fluffy wad of dryer lint. Super-flammable tinder, and finally a use for it.' });
I_('thermos', () => flag('cocoa') ? 'Hot Cocoa' : 'Thermos', ['thermos', '#c83a3a', '#e8e8e8'], { look: () => flag('cocoa') ? 'A thermos of hot, sweet cocoa. Sugar is fuel, and warm liquid warms the core.' : 'An empty steel thermos.' });
I_('snowpot', 'Pot of Snow', ['pot', '#eef4ff', '#a8a8b0'], {
  look: 'A pot heaped with fresh snow. It looks like a lot of water. It isn\'t: fresh snow is mostly air.',
  self: () => { learn('snowwater'); stat('health', -3); return 'You eat a handful. Brain freeze, then a deep shiver. Eating snow makes your body burn precious heat to melt it. Melt it FIRST.'; },
});

/* ---------- art helpers ---------- */
function snowWood() {
  let s = R(14, 150, 60, 30, '#6a3d24');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) s += CI(20 + c * 12, 156 + r * 9, 4.5, '#8f5a32') + CI(20 + c * 12, 156 + r * 9, 2, '#c8905a');
  s += R(12, 144, 64, 8, flag('tarpOff') ? C.snow : '#3a5aa8') + R(10, 140, 68, 5, C.snow);
  return s;
}

/* ---------- LIVING ROOM (the warm room) ---------- */
function living3More() {
  return {
    grandma: { name: 'Grandma Rosa', at: [180, 126, 36, 48], look: 'Grandma, bundled in three sweaters and a hat, hands wrapped around a mug of hot water. Shivering a little.', talk: () => grandmaTalk3() },
    fireplace: { name: 'Fireplace', at: [126, 86, 78, 66], look: () => fireLook(), use: () => fireUse(), open: () => damper(),
      with: { matches: () => fireUse('matches'), battery9v: () => fireUse('steel'), steelwool: () => fireUse('steel'), magnifier: () => 'You hold up the magnifying glass. The sky is gray, the sun hidden behind snow clouds. A magnifier needs strong, direct sunlight. Not today.', firewood: () => fireUse(), kindling: () => fireUse(), lint: () => fireUse(), wetwood: () => fireUse('wet'), thermos: () => makeCocoa(), snowpot: () => meltSnow() } },
    coalarm: { name: 'CO Alarm', at: [92, 60, 14, 14],
      look: () => flag('coFixed') ? 'The carbon monoxide alarm\'s green light glows steadily. It will scream if CO builds up.' : 'A battery-powered carbon monoxide alarm. It chirps every minute: LOW BATTERY. It takes two AAs.',
      with: { batteries: () => fixCO('batteries'), flashlight: () => fixCO('flashlight') },
      use: () => flag('coFixed') ? 'You press TEST. BEEP-BEEP-BEEP. Working.' : 'It chirps. It needs two AA batteries.',
    },
    window: { name: 'Front Window', at: [50, 36, 64, 54], look: () => flag('winBlanket') ? 'A heavy blanket covers the window. It traps a layer of air: a cheap, quick extra pane.' : 'The window is frosted on the INSIDE. Cold pours off the glass. You can feel it from across the room.',
      with: { blankets: () => sealWin() }, use: () => has('blankets') ? sealWin() : 'You need something to cover it with. Blankets?' },
    kdoor: { name: 'Kitchen Doorway', at: [6, 56, 30, 136], exit: 'kitchen', look: () => flag('doorBlanket') ? 'A blanket hangs over the kitchen doorway, keeping the warm air in this room.' : 'The open doorway to the kitchen. Cold air rolls in like fog.', with: { blankets: () => sealDoor() } },
    front: { name: 'Front Door', at: [286, 56, 30, 136], exit: 'street3', look: () => flag('draftSnake') ? 'A rolled towel blocks the gap under the front door.' : 'You can feel an icy draft hissing under the front door.', with: { towel: () => { lose('towel'); set('draftSnake'); checkRoom(); return 'You roll the towel into a draft snake and push it against the bottom of the door. The icy hiss stops.'; } } },
    junie: { name: 'Junie', at: [216, 136, 26, 30], look: 'Junie in her puffy coat, hat, and mittens, inside the house.', talk: () => flag('theoHome') ? '"Theo\'s okay? THEO\'S OKAY!"' : flag('theoMissing') ? '"Where\'s Theo? It\'s getting dark. Pepper keeps whining at the back door."' : '"I can see my breath INSIDE. That\'s not supposed to happen inside."' },
    tv: { name: 'TV', at: [64, 102, 54, 44], look: 'The dead TV, gathering dust and frost.' },
    remote: { name: 'TV Remote', at: [76, 144, 30, 10], show: () => !flag('gotRemote'), look: 'The TV remote. There are still two AA batteries inside it.', take: () => { set('gotRemote'); give('batteries'); return 'You pop out the remote\'s two AA batteries.'; } },
    suitcase: null, pepper: null, theo: null,
  };
}
function sealWin() { if (!has('blankets')) return 'You need blankets.'; set('winBlanket'); learn('oneroom'); checkRoom(); return 'You tack a heavy wool blanket over the window frame. Instantly the room feels less like a refrigerator.'; }
function sealDoor() { if (!has('blankets')) return 'You need blankets.'; set('doorBlanket'); learn('oneroom'); checkRoom(); return 'You hang the quilt over the kitchen doorway. The living room is now its own little world. The rest of the house can freeze; this room is home.'; }
function checkRoom() {
  if (flag('winBlanket') && flag('doorBlanket') && flag('draftSnake') && !flag('roomSealed')) {
    set('roomSealed'); lose('blankets'); stat('morale', 4); learn('oneroom');
    say('<span class="up">The living room is sealed: window covered, doorway hung, draft blocked. One warm room is better than a cold house.</span>');
  }
}
function fixCO(src) {
  if (flag('coFixed')) return 'It\'s already working.';
  if (src === 'flashlight') {
    if (!flag('flBatt')) return 'The flashlight has no batteries in it.';
    set('flBatt', false); if (S.light === 'flashlight') S.light = null;
  } else lose('batteries');
  set('coFixed'); learn('co');
  return 'You slide two AA batteries into the CO alarm. Its green light glows. A working CO alarm matters more than a working flashlight, especially with a fire going. You\'ve got the crank light for seeing.';
}
function damper() {
  if (flag('damperOpen')) return 'The damper is already open. You can see a sliver of gray sky up the chimney.';
  set('damperOpen'); learn('fireplace');
  return 'You reach up inside the fireplace and find the damper handle, a metal flap that seals the chimney. It was CLOSED, to keep cold air out all summer. You push it open with a rusty CLANK. Cold air whooshes down. Now smoke can go up instead of into the room.';
}
function fireLook() {
  if (flag('fireLit')) return 'The fire crackles behind the screen, orange and alive. The whole family has pulled the couch cushions close.';
  learn('fireplace');
  return flag('damperOpen') ? 'The fireplace, damper open, ready for a fire. You need tinder, kindling, and fuel wood.' : 'The fireplace. You peer up the chimney: total darkness. The damper must be shut.';
}
function fireUse(how) {
  if (flag('fireLit')) return 'The fire is going. Add a log now and then. Never let it smother.';
  if (!flag('damperOpen')) {
    if (how) { stat('health', -6); learn('fireplace'); return 'You light a little paper... and smoke billows straight back into the room. Coughing, you smother it. The DAMPER is closed! Smoke and carbon monoxide had nowhere to go. Open it first.'; }
    return 'Peering up the chimney: dark. The damper is closed. (Try OPEN on the fireplace.)';
  }
  if (!flag('coFixed')) return 'Grandma blocks your way. "Not until that CO alarm is working, mija. A fire in a sealed room with no alarm? No."';
  if (how === 'wet' || (has('wetwood') && !has('firewood'))) { learn('fireplace'); return 'You try the snowy logs. They hiss, steam, and smoke but won\'t catch. Wet wood wastes its heat boiling off water and coats the chimney with creosote. Find DRY, seasoned wood.'; }
  const need = ['lint', 'kindling', 'firewood'].filter((x) => !has(x));
  if (need.length) { learn('firetriangle'); return `A fire needs tinder, kindling, and fuel. You still need: ${need.map((n) => ITEMS[n].name.toLowerCase()).join(', ')}.`; }
  ask('Damper open, alarm working, dry materials in hand. How do you build it?', [
    { t: 'Big logs at the bottom, lint on top, light the lint', fn: () => { learn('firetriangle'); return 'The lint flares and dies in two seconds. The logs don\'t even notice. Heat rises: the small stuff must be at the bottom, catching the bigger stuff above it.'; } },
    { t: 'Lint in the middle, a teepee of kindling around it, logs leaning on that, with gaps for air', fn: () => igniteFire() },
    { t: 'Everything piled together, packed tight so it burns longer', fn: () => { learn('firetriangle'); return 'Packed tight, the fire smothers itself. Fire needs OXYGEN as much as fuel and heat: leave gaps.'; } },
  ]);
}
function igniteFire() {
  learn('firetriangle');
  const opts = [];
  if (has('matches')) opts.push({ t: 'Strike a match', fn: () => lightIt('A match, cupped against the draft. The lint catches with a WHOOF.') });
  if (has('steelwool') && has('battery9v')) opts.push({ t: 'Touch the 9-volt battery to the steel wool', fn: () => { learn('firealt'); return lightIt('You touch the 9-volt to the steel wool. The strands glow orange, crackle, and spit sparks into the lint. It catches! Junie screams "SCIENCE!"'); } });
  if (has('magnifier')) opts.push({ t: 'Use the magnifying glass', fn: () => { learn('firealt'); return 'No sun. The sky is solid gray. A magnifier needs strong, direct sunlight. Try something else.'; } });
  if (!opts.length) return 'You have no way to light it! Matches, or steel wool and a 9-volt battery, would do it.';
  ask('Fire is laid. How do you light it?', opts);
}
function lightIt(t) {
  set('fireLit'); lose('lint'); lose('kindling'); lose('firewood');
  stat('morale', 10); stat('health', 5);
  return `${t} The kindling crackles, then the oak catches. Heat! Real heat! In an hour the sealed room climbs from 41°F to 58°F. Everyone huddles close. Pepper stretches out like a rug in front of the screen.`;
}
function makeCocoa() {
  if (!flag('fireLit')) return 'You need a fire to heat it.';
  if (flag('cocoa')) return 'It\'s already full of hot cocoa.';
  set('cocoa');
  return 'You heat water in a pan over the fire, stir in cocoa and lots of sugar, and fill the thermos. Sugar is quick fuel for a body that needs to make heat.';
}
function meltSnow() {
  if (!flag('fireLit')) return 'You need heat to melt it.';
  lose('snowpot'); learn('snowwater'); learn('boil'); stat('water', 2);
  return 'You set the pot by the fire. The huge heap of snow melts down to... barely an inch of water. Snow is mostly air! You add more, again and again, then boil it. About 2 gallons, after a lot of snow.';
}
function grandmaTalk3() {
  ask(`Grandma's teeth chatter a little. "${flag('fireLit') ? 'Ahh, that\'s better.' : 'Cold, cold, cold.'}"`, [
    { t: 'Ask what to do', fn: () => resolve(ACTS[3].hint) },
    { t: 'Give her the spare wool layers', show: () => has('dryclothes') && !flag('theoMissing'), fn: () => '"Keep those, mija. Someone may need them more than me. I have three sweaters already, and my stubbornness."' },
    { t: 'Ask her to make cocoa', show: () => has('thermos') && !flag('cocoa'), fn: () => flag('fireLit') ? makeCocoa() : '"With what fire, mija?"' },
    { t: 'Ask about the cold', fn: () => { learn('layers'); return '"Wet is the enemy. Cotton gets wet from sweat and steals your heat. Wool stays warm even damp. Layers, not one big coat. And a hat!"'; } },
  ]);
}

/* ---------- KITCHEN (cold side) ---------- */
function kitchen3More() {
  return {
    sink: { name: 'Sink', at: [186, 90, 34, 18], look: () => flag('pipesDone') ? 'Faucets open, pipes empty. Nothing to freeze.' : 'There\'s still water standing in the pipes. With the house below freezing at night, it will turn to ice and expand.', use: () => drainPipes() },
    cabinet: { name: 'Cabinet', at: [204, 114, 30, 34], look: 'A cabinet with a thermos on the top shelf.', open: () => { if (flag('gotThermos')) return 'Mugs and pans.'; set('gotThermos'); give('thermos'); return 'You take the steel thermos.'; } },
    stove: { name: 'Stove', at: [122, 94, 48, 64], look: 'The gas stove. Gas still flows, and it\'s fine for cooking. But NEVER use a gas stove or oven to heat your home: it can fill the house with carbon monoxide.', use: () => { learn('co'); return 'You\'re tempted to open the oven door and crank it for heat. You don\'t. Ovens and stoves are not heaters. People die of CO every winter doing exactly that.'; } },
    under: null, junk: null, drawer: null,
    window: { name: 'Kitchen Window', at: [176, 36, 56, 44], look: 'Thick frost ferns on the glass, on the inside.' },
  };
}
function drainPipes() {
  if (flag('pipesDone')) return 'The pipes are drained.';
  if (!flag('mainShut')) return 'You open the faucet. Water trickles in. The city system has a little pressure back, sometimes. As long as the main valve is open, the pipes stay full and can freeze. Shut off the MAIN first, in the basement.';
  set('pipesDone'); learn('pipes');
  return 'You open every faucet in the house, upstairs first, then down here, and let the last water drain out into buckets. Empty pipes can\'t freeze and burst.';
}
function pipesUse() {
  if (flag('mainShut')) return 'The main valve is already off.';
  set('mainShut'); learn('pipes');
  return 'You crank the main water valve clockwise. Righty-tighty. It squeals, then stops. No more water can enter the house. Now drain the pipes by opening the faucets.';
}
function winterBin() {
  if (flag('layers')) return 'Hats, mittens, and scarves. Everyone is bundled.';
  ask('The winter bin: cotton sweatshirts, jeans, merino wool base layers, fleece jackets, rain shells, wool socks, hats. How do you dress for a day outside at 18°F?', [
    { t: 'Two cotton hoodies and jeans. Cotton is cozy!', fn: () => { learn('layers'); return 'Cozy... until you sweat. Wet cotton loses almost all its warmth. Hikers say "cotton kills." Try again.'; } },
    { t: 'Wool base layer → fleece → windproof shell, plus wool socks and a hat', fn: () => {
      set('layers'); learn('layers'); give('dryclothes'); stat('health', 5);
      return 'Base layer to wick sweat, fleece to trap warmth, shell to block wind. You dress the whole family, then pack one spare dry set "just in case." Grandma nods approvingly.';
    } },
    { t: 'One giant parka and nothing underneath', fn: () => { learn('layers'); return 'Too hot when you\'re working, too cold when you stop, and no way to adjust. Layers let you add or remove warmth as you go.'; } },
  ]);
}

/* ---------- BACKYARD in snow ---------- */
function backyard3Objects() {
  return {
    woodpile: { name: 'Woodpile', at: [10, 138, 70, 44],
      look: () => { learn('fireplace'); return flag('tarpOff') ? 'Under the tarp, dry split oak, seasoned for a year. Ends cracked and gray.' : 'The woodpile, under a blue tarp heaped with snow. The logs on top of the tarp are crusted with snow and ice.'; },
      open: () => { set('tarpOff'); return 'You brush off the snow and pull back the tarp. Underneath, the wood is DRY, split and seasoned. You knock two pieces together: CLACK. That\'s the sound of good firewood.'; },
      take: () => {
        if (!flag('tarpOff')) { if (!has('wetwood')) give('wetwood'); return 'You grab the snowy logs on top of the tarp. Heavy, cold, wet. Knocked together they go "thud."'; }
        if (has('firewood') || flag('fireLit')) return 'You have enough wood for now.';
        give('firewood'); if (!has('kindling')) give('kindling');
        return 'You load your arms with dry oak, plus a bundle of thin split kindling from the box beside the pile.';
      },
    },
    snow: { name: 'Snow', at: [100, 150, 100, 30], look: 'A foot of fresh snow, glittering.', take: () => { if (!has('pot')) return 'You need a pot to collect it.'; lose('pot'); give('snowpot'); return 'You heap the pot with snow. That\'s a lot of water, right?'; }, with: { pot: () => { lose('pot'); give('snowpot'); return 'You heap the pot with snow.'; } }, use: () => { learn('snowwater'); return 'You consider eating it. Your body would spend heat melting it. Melt it by the fire instead.'; } },
    tracks: { name: 'Footprints', at: [240, 160, 60, 30], show: () => !!flag('theoMissing'), look: 'Theo\'s sneaker prints lead out the back gate toward the woods trail. The newest snow is already softening the edges.' },
    gate: { name: 'Back Gate', at: [220, 90, 28, 24], show: () => !!flag('theoMissing'), exit: 'woods', look: 'The back gate. The woods trail starts just beyond the fence.' },
    sky: { name: 'Sky', at: [0, 0, 320, 60], look: () => isNight() ? 'Clouds breaking. Stars beginning to show.' : 'Heavy gray clouds. Snow drifting down.' },
    door: { name: 'Back Door', at: [140, 176, 40, 24], exit: 'kitchen', look: 'Back inside.' },
    grill: { name: 'Grill', at: [164, 120, 56, 50], look: 'The grill, buried in snow. Out of propane anyway. Never use a grill indoors for heat, even in desperate cold.' },
  };
}

/* ---------- HALL / BATH additions ---------- */
SCENES.hall.more = () => (S.act === 3 ? {
  linen: { name: 'Linen Closet', at: [168, 80, 34, 72], look: 'The linen closet.', open: () => { if (flag('gotBlankets')) return 'Just sheets now.'; set('gotBlankets'); give('blankets'); return 'You haul out every heavy blanket and the big quilt.'; } },
} : null) || {};
SCENES.bathroom.more = () => (S.act === 3 ? {
  towel: { name: 'Towel', at: [44, 60, 30, 40], show: () => !flag('gotTowel'), look: 'A big bath towel on the hook.', take: () => { set('gotTowel'); give('towel'); return 'You take the bath towel.'; } },
  cabinet: { name: 'Medicine Cabinet', at: [234, 42, 38, 44], look: 'Pain relievers, bandages.' },
} : {});
SCENES.basement.more = () => (S.act === 3 ? {
  dryer: { name: 'Dryer', at: [176, 146, 34, 38], look: 'The clothes dryer. Its lint trap is full of fluffy gray lint.', open: () => { if (has('lint') || flag('fireLit')) return 'Empty lint trap.'; give('lint'); learn('firetriangle'); return 'You pull a big wad of dryer lint from the trap. Perfect tinder: fluffy, dry, and full of air.'; }, take: () => { if (has('lint') || flag('fireLit')) return 'Empty lint trap.'; give('lint'); learn('firetriangle'); return 'You grab the dryer lint. Perfect tinder.'; } },
} : {});

/* ---------- SNOWY STREET ---------- */
SCENES.street3 = {
  name: 'Maple Street in Snow',
  desc: 'Maple Street under a foot of snow, silent. Thin smoke rises from a few chimneys. Mr. Hollis\'s antennas wear little snow caps.',
  draw: () => {
    let s = sky(0, 0, 320, 110, 's3s');
    s += prop.house(14, 66, 66, 48, '#6a7a9a', '#3a3a5a') + prop.house(96, 70, 62, 44, '#8a8a6a', '#4a4a3a') + prop.house(176, 68, 62, 46, '#8a6a5a', '#4a3a3a');
    s += `<g class="fumes">${CI(116, 38, 4, '#ccc', 'opacity=".5"')}${CI(112, 28, 6, '#ccc', 'opacity=".3"')}</g>`;
    s += prop.ground('#fff', '#fff', 114) + R(0, 150, 320, 50, '#dde6f2') + prop.tree(160, 116, 0.75, true);
    s += snowfall();
    return s;
  },
  objects: () => ({
    home: { name: 'Your House', at: [14, 40, 66, 74], exit: 'living', look: 'Home.' },
    hollis: { name: 'Hollis\'s House', at: [94, 30, 66, 84], look: 'Smoke from Hollis\'s chimney. He waves from the window and holds up a sign: "1 ROOM. FIRE OK. CO ALARM ON. 52°F INSIDE!"', talk: () => { learn('neighbors'); return 'Hollis cracks the window: "Radio says it\'s 18 and dropping. Bring your people in close! And that boy of yours went toward the woods hours ago. Is he back?"'; } },
    okafor: { name: 'Okafor\'s House', at: [174, 40, 66, 74], look: 'Mrs. Okafor is shoveling her walk in a parka. She salutes with the shovel.', talk: () => { learn('hypothermia'); return '"Watch for the umbles," she calls. "Stumbles, mumbles, fumbles, grumbles. That\'s hypothermia talking. Warm the core first, not the hands and feet."'; } },
  }),
  exits: [{ to: 'living', label: 'Home', dir: '↓' }],
};

/* ---------- WOODS ---------- */
SCENES.woods = {
  name: 'The Woods Trail',
  first: 'The woods are blue with dusk. Snow falls in fat, silent flakes. Theo\'s tracks lead up the trail, getting softer and fainter under new snow. At a fork, they vanish completely. Left, the trail dips into a hollow. Right, it climbs toward the ridge. Pepper whines, nose to the ground.',
  desc: 'The fork in the woods trail. Snow everywhere. Theo\'s tracks have vanished.',
  dark: () => isNight(),
  darkDesc: 'It\'s nearly dark under the trees. You can barely see the trail.',
  tint: () => coldTint(),
  draw: () => {
    let s = sky(0, 0, 320, 90, 'wds');
    for (let i = 0; i < 9; i++) s += prop.pine(20 + i * 36, 70 + (i % 3) * 12, 0.9 + (i % 2) * 0.3, true);
    s += R(0, 120, 320, 80, C.snow) + PL('130,200 150,120 170,120 190,200', '#dfe8f5') + PL('150,120 80,90 70,96 140,126', '#dfe8f5') + PL('170,120 240,88 252,94 180,126', '#dfe8f5');
    for (let i = 0; i < 5; i++) s += R(150 + i * 3, 196 - i * 16, 4, 3, '#b8c8dc');
    s += prop.dog(196, 170, false);
    s += snowfall();
    return s;
  },
  objects: () => ({
    tracks: { name: 'Tracks', at: [140, 120, 50, 80], look: 'Theo\'s tracks fade out right at the fork. New snow has filled them in.' },
    pepper: { name: 'Pepper', at: [190, 164, 40, 24], look: 'Pepper, nose down, tail stiff, whining.', talk: () => { set('pepperSniff'); return '"Find Theo, Pepper! Where\'s Theo?" Pepper snuffles in circles, then plunges LEFT toward the hollow, barking. Dogs can smell trails under fresh snow.'; }, use: () => { set('pepperSniff'); return 'You let Pepper sniff Theo\'s spare glove from your pocket. She bolts LEFT, toward the hollow.'; } },
    left: { name: 'Path to Hollow', at: [60, 80, 80, 40], exit: 'hollow', look: 'The trail dips left into a sheltered hollow full of pines.' },
    right: { name: 'Path to Ridge', at: [180, 80, 80, 40], look: 'The trail climbs right toward the open, windy ridge.', go: () => { stat('health', -4); return 'You climb toward the ridge, calling his name. The wind cuts like a knife up here. No tracks, no Theo. You slog back down to the fork, colder. Think: how could you find him without guessing?'; } },
    back: { name: 'Back Home', at: [130, 180, 60, 20], exit: 'backyard', look: 'Back toward home.' },
  }),
  exits: [{ to: 'backyard', label: 'Home', dir: '↓' }, { to: 'hollow', label: 'Left: Hollow', dir: '←' }],
};
const _whUse = ITEMS.whistle.use;
ITEMS.whistle.use = () => {
  if (S.act === 3 && S.scene === 'woods' && !flag('theoFound')) {
    set('whistled'); learn('whistle'); learn('stop');
    return 'FWEET. FWEET. FWEET. Three blasts, the universal distress signal. You hold your breath. Then, faint and far to the LEFT, from the hollow: fweet... fweet... fweet. Theo has the other whistle from the first aid kit! He STOPPED, stayed put, and answered.';
  }
  return _whUse();
};

SCENES.hollow = {
  name: 'The Hollow',
  first: 'In the hollow, under a big pine, a dark shape sits curled against the trunk. THEO. His cotton hoodie is soaked dark with snow and sweat. He\'s shaking hard. A pile of firewood lies beside him, dropped. "H-hey," he says. "I\'m f-f-fine. Just r-resting. Lost the t-trail."',
  desc: () => flag('theoWarm') ? 'The hollow. Theo, wrapped and warming, ready to move.' : 'The hollow. Theo, shivering under the pine.',
  dark: () => isNight(),
  draw: () => {
    let s = sky(0, 0, 320, 90, 'hls');
    s += prop.pine(160, 46, 2.2, true) + prop.pine(40, 70, 1, true) + prop.pine(280, 66, 1.1, true);
    s += R(0, 140, 320, 60, C.snow);
    s += prop.person(150, 118, { k: 0.8, hair: '#1a1010', shirt: flag('theoWarm') ? '#6a5a8a' : '#3a3a4a', skin: flag('theoWarm') ? '#c8906a' : '#a8a0b8', sitting: true, shiver: !flag('theoWarm') });
    if (flag('theoBlanket')) s += R(140, 132, 40, 22, '#d8d8e8', 'opacity=".85"');
    s += R(190, 160, 30, 8, '#8f5a32') + R(196, 154, 26, 6, '#8f5a32');
    s += snowfall();
    return s;
  },
  objects: () => ({
    theo: { name: 'Theo', at: [136, 112, 50, 50],
      look: () => flag('theoWarm') ? 'Theo, color back in his face, sipping and grumbling. Grumbling is a good sign now.' : 'Shivering hard. Slurred speech. Clumsy hands. Wet cotton. He stumbles, mumbles, fumbles, grumbles: "the umbles." Hypothermia.',
      talk: () => theoRescue(), use: () => theoRescue(),
      with: { dryclothes: () => theoRescue(), spaceblanket: () => theoRescue(), thermos: () => theoRescue() },
    },
    wood: { name: 'Dropped Firewood', at: [186, 150, 40, 20], look: 'He gathered a whole load of dead branches before he got lost. Good kid.' },
    back: { name: 'Back to Fork', at: [0, 160, 40, 40], exit: 'woods', look: 'Back to the fork.' },
  }),
  exits: () => flag('theoWarm') ? [{ to: 'ridge', label: 'Find the Way Home', dir: '↑' }] : [{ to: 'woods', label: 'Fork', dir: '→' }],
  enter: () => { if (!flag('theoFound')) { set('theoFound'); learn('hypothermia'); } },
};
function theoRescue() {
  if (flag('theoWarm')) return '"Can we go home now? I want to sit by a fire for like a week."';
  ask('Theo is hypothermic: wet, shaking, clumsy. What do you do first?', [
    { t: 'Rub his hands and feet hard to get blood flowing', fn: () => { learn('frostbite'); return '"OW! Stop!" Rubbing can damage frozen skin, and warming his arms and legs first can send cold blood rushing back to his core. Warm the CORE first. And get him out of the wet.'; } },
    { t: 'Get the wet cotton off and dry wool layers on, out of the wind', fn: () => theoStep2() },
    { t: 'Give him a swig of brandy from Hollis\'s flask', show: () => true, fn: () => { learn('hypothermia'); return 'You don\'t have brandy, and thank goodness. Alcohol makes you FEEL warm by opening blood vessels in your skin, which dumps core heat faster. It\'s a dangerous old myth.'; } },
  ]);
}
function theoStep2() {
  if (has('dryclothes')) { lose('dryclothes'); say('You shield him behind the pine trunk, peel off the soaked hoodie, and pull the spare merino base layer, fleece, wool socks, and hat onto him. The difference is immediate.'); }
  else { stat('health', -10); say('You don\'t have spare dry clothes! You strip off your own fleece and hat and put them on him. Now YOU\'RE cold. (A spare set from the winter bin would have helped.)'); }
  learn('layers');
  if (has('spaceblanket')) { lose('spaceblanket'); set('theoBlanket'); say('You wrap him in the crinkly emergency blanket. It reflects his body heat back at him.'); }
  else say('You wrap him in your coat. (An emergency blanket would have been lighter and warmer.)');
  if (has('thermos') && flag('cocoa')) { set('cocoa', false); say('He\'s alert enough to swallow, so you give him the hot sweet cocoa. Sugar fuels his shivering; warm liquid warms his core.'); }
  else say('If only you\'d brought something warm and sweet to drink...');
  set('theoWarm'); stat('morale', 8);
  return 'Ten minutes later, his shivering slows. "Thanks," he mutters. "I blew the whistle like you said. Three times. Stayed put." It\'s dark now. The clouds are breaking. Time to find the way home.';
}

/* ---------- RIDGE: navigate by stars ---------- */
SCENES.ridge = {
  name: 'Under the Stars',
  first: 'The clouds have blown away. Above the treetops, the sky is crowded with stars, more than you\'ve ever seen. Without city lights, the Milky Way smears across the dark. Theo leans on your shoulder. "Which way is home?" Your paper map says: home is SOUTH of the woods.',
  desc: 'A clearing under a brilliant night sky. Home is south. Which way is south?',
  draw: () => {
    let s = R(0, 0, 320, 200, '#05061a') + R(0, 0, 320, 200, 'url(#mw)');
    s = `<defs><linearGradient id="mw" x1="0" y1="0" x2="1" y2="1"><stop offset=".3" stop-color="#05061a" stop-opacity="0"/><stop offset=".5" stop-color="#2a2a5a" stop-opacity=".6"/><stop offset=".7" stop-color="#05061a" stop-opacity="0"/></linearGradient></defs>` + s;
    s += stars(0, 0, 320, 140, 60, 7);
    // Big Dipper
    const dip = [[90, 96], [112, 92], [132, 98], [150, 104], [156, 124], [180, 126], [184, 104]];
    dip.forEach(([x, y]) => { s += R(x - 1, y - 1, 3, 3, '#fff') + CI(x, y, 3, '#fff', 'opacity=".25"'); });
    if (flag('sawDipper')) s += `<polyline points="${dip.map((d) => d.join(',')).join(' ')} 150,104" fill="none" stroke="#38ff9c" stroke-width=".7" opacity=".6"/>`;
    if (flag('pointers')) s += LN(184, 104, 196, 46, '#ffa300', 0.8, 'stroke-dasharray="2 2"');
    s += R(195, 44, 3, 3, '#fff') + CI(196, 45, 3.5, '#fff', 'opacity=".3"');
    s += R(270, 70, 4, 4, '#cfe8ff') + CI(272, 72, 5, '#cfe8ff', 'opacity=".35"');
    s += R(0, 150, 320, 50, '#0a0e1a');
    for (let i = 0; i < 10; i++) s += prop.pine(16 + i * 34, 150, 0.7, true);
    s += R(0, 188, 320, 12, C.snow);
    return s;
  },
  objects: () => ({
    dipper: { name: 'Big Dipper', at: [84, 86, 106, 46], look: () => { set('sawDipper'); return 'Seven bright stars shaped like a ladle: the Big Dipper. Four make the cup, three make the handle. The two stars at the outer edge of the cup are called the "pointer stars."'; } },
    pointers: { name: 'Pointer Stars', at: [176, 96, 16, 34], look: () => { if (!flag('sawDipper')) return 'Two bright stars, one above the other.'; set('pointers'); learn('polaris'); return 'Merak and Dubhe, the pointer stars on the end of the Dipper\'s cup. Draw a line from the bottom one through the top one and keep going, about five times the gap between them...'; } },
    polaris: { name: 'Faint Star', at: [188, 36, 18, 18],
      look: () => {
        if (!flag('pointers')) return 'A medium-bright star sitting alone. Nothing special about it... or is there?';
        set('foundNorth'); learn('polaris');
        return 'POLARIS. The North Star. It sits almost directly above the North Pole, so it barely moves all night. You face it: that\'s NORTH. Home is south, so you turn your back to Polaris and walk.';
      } },
    bright: { name: 'Brilliant Star', at: [264, 64, 16, 16], look: 'A dazzling blue-white star, the brightest in this part of the sky. Bright, but not the North Star. Polaris isn\'t especially bright; it\'s just in the right place.' },
    moss: { name: 'Mossy Trunk', at: [100, 150, 40, 40], look: 'Moss grows thick on one side of this pine. The old saying: "moss grows on the north side."', go: () => { stat('health', -6); learn('moss'); return 'You follow the moss, tree to tree. Twenty freezing minutes later you arrive... back in the same clearing. Moss grows wherever it\'s shady and damp, on any side. Folklore failed you. Try the stars.'; }, use: () => SCENES.ridge.objects().moss.go() },
  }),
  exits: () => flag('foundNorth') ? [{ to: 'living', label: 'Walk South (Home)', dir: '↓', gate: () => { theoHomeNow(); return null; } }] : [],
};
function theoHomeNow() {
  if (flag('theoHome')) return;
  set('theoHome'); community(1);
  say('Polaris at your backs, you walk south through the trees. Twenty minutes later you see it: the faint orange flicker of YOUR fireplace in YOUR window. Junie is waiting at the back door with Pepper. Grandma doesn\'t say anything. She just holds Theo\'s face in both hands.');
}

/* ---------- events & act config ---------- */
EV('a3missing', 3, () => !flag('theoMissing') && (flag('fireLit') || S.moves - (S.flags.a3start || 0) >= 30), () => {
  set('theoMissing'); setTime(S.day, 16, 40);
  say('<span class="down">Junie tugs your sleeve. "Where\'s Theo?" He went to gather firewood in the woods behind the house at noon. It\'s nearly five. It\'s getting dark, and snow is falling harder. Theo isn\'t back.</span>');
  if (!has('whistle')) give('whistle', true);
});
EV('a3dark', 3, () => flag('theoFound') && !isNight(), () => setTime(S.day, 18, 10));
EV('a3end', 3, () => flag('theoHome') && S.scene === 'living' && flag('fireLit'), () => endAct3());
EV('a3nofire', 3, () => flag('theoHome') && S.scene === 'living' && !flag('fireLit'), () => say('<span class="down">The living room is freezing. Theo needs a FIRE. Get it lit!</span>'));

ACTS[3] = {
  title: 'FIRST FROST',
  tagline: 'Day 74. 18°F outside. 41°F inside. And getting colder.',
  waterNeed: 8,
  goals: [
    { t: 'Dress the family in proper layers', done: () => !!flag('layers') },
    { t: 'Seal one room: cover the window, hang the doorway, block the draft', done: () => !!flag('roomSealed') },
    { t: 'Light a SAFE fire (damper, CO alarm, dry wood)', done: () => !!flag('fireLit') },
    { t: 'Protect the pipes from freezing', done: () => !!flag('pipesDone') },
    { t: 'Find Theo', done: () => !!flag('theoFound'), show: () => flag('theoMissing') },
    { t: 'Treat Theo\'s hypothermia', done: () => !!flag('theoWarm'), show: () => flag('theoMissing') },
    { t: 'Find the way home in the dark', done: () => !!flag('theoHome'), show: () => flag('theoMissing') },
    { t: 'Melt snow for water', done: () => S.guide.includes('snowwater') && !has('snowpot') && flag('fireLit'), optional: true },
  ],
  hint: () => {
    if (flag('theoMissing') && !flag('theoFound')) return '"Out back, past the gate, into the woods. Call him the way that carries: the whistle! Three blasts. Or trust Pepper\'s nose."';
    if (flag('theoFound') && !flag('theoWarm')) return '"Off with wet cotton, on with dry wool. Wrap him. Warm the core, never rub."';
    if (flag('theoWarm') && !flag('theoHome')) return '"Look up. Find the Dipper, follow the pointers to the North Star. Home is south: keep it at your back."';
    if (!flag('layers')) return '"The winter bin in the basement. Layers, mija, and no cotton next to the skin."';
    if (!flag('roomSealed')) return '"One room. Blankets from the linen closet over the window and the doorway, and a towel from the bathroom under the front door."';
    if (!flag('fireLit')) return '"The fire: open the damper first! The CO alarm needs batteries. Dry wood is under the tarp. Lint from the dryer for tinder."';
    if (!flag('pipesDone')) return '"The main water valve in the basement. Shut it, then open the faucets so the pipes drain."';
    return '"Stay close to the fire, all of you."';
  },
  start: () => {
    setTime(74, 14, 30);
    S.flags.a3start = S.moves;
    S.scene = 'living';
    S.light = null;
    S.stats.water = flag('callDone') ? 10 : 6;
    S.stats.food = flag('planted') ? 9 : 6;
    if (!has('crankflash')) S.inv.push('crankflash');
    ['pot', 'matches', 'wrench'].forEach((i) => { if (!has(i)) S.inv.push(i); });
    if (!has('firstaid') && !has('whistle')) S.inv.push('firstaid');
    set('auroraNight', false);
    card({
      eyebrow: 'ACT III',
      title: 'First Frost',
      body: `<p><b>Day 74. Early November.</b> The heat broke in September. ${flag('planted') ? 'The community garden fed the street through October: radishes, kale, and beans.' : 'Food got thin in October, but the neighbors shared.'} ${flag('callDone') ? 'Thanks to Hollis\'s radio, Maple Street got its name on the water-truck route.' : 'The water truck rarely came down Maple Street. Nobody knew to send it.'}</p>
        <p>Then, overnight, the temperature dropped like a stone. This morning: <b>18°F outside, 41°F inside</b>, and falling. The furnace is a cold metal box without electricity. Frost ferns grow on the <i>inside</i> of the windows.</p>
        <p>Theo went into the woods behind the house at noon to gather firewood. "Back in an hour," he said.</p>`,
      button: 'BUNDLE UP',
      next: () => { OUT = []; go('living'); say('Everyone is wearing coats indoors. Your breath fogs. Grandma\'s lips are bluish, and she won\'t admit she\'s cold.'); },
    });
  },
};

function endAct3() {
  sfx('act');
  const burst = !flag('pipesDone');
  if (burst) { S.stats.morale = clamp(S.stats.morale - 10, 0, 100); }
  card({
    eyebrow: 'END OF ACT III',
    title: 'The Long Night',
    body: `<p>That night, the whole family sleeps in a nest of blankets in front of the fire: Grandma in the armchair, Junie and Pepper in a pile, Theo wrapped in two sleeping bags, telling the story of getting lost for the fourth time. Each time, he's braver in it.</p>
      ${burst ? '<p>At 3 AM, a sharp CRACK from the kitchen wall. A frozen pipe has split. When it thaws, there will be a flood. You should have drained them. You\'ll be mopping for days.</p>' : '<p>Outside it drops to 6°F. The empty pipes don\'t care. Nothing cracks.</p>'}
      <div class="tally"><div><b>FAMILY HEALTH</b>${Math.round(S.stats.health)}</div><div><b>MORALE</b>${Math.round(S.stats.morale)}</div><div><b>COMMUNITY</b>${S.community}</div><div><b>FIELD GUIDE</b>${S.guide.length} pages</div></div>
      <p>The winter is long. You keep one room warm, melt snow, and trade firewood for eggs. You learn what quiet really sounds like.</p>
      <p>And then, one morning in March, the radio crackles with news you'd almost stopped hoping for.</p>`,
    button: 'BEGIN ACT IV',
    next: () => startAct(4),
  });
}
