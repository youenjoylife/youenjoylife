/* AFTERGLOW — ACT I: THE DARK MORNING
   Day 1, late August, 5:12 AM. The power is out and the sky is on fire. */

const sunUp = () => S.act !== 1 || S.day > 1 || hour() >= 6.5;
const pressure = () => S.act === 1 && !flag('dry');
function storeWater(n, how) {
  stat('water', n);
  if (S.stats.water >= 12 && !flag('water12')) { set('water12'); learn('waterneed'); say('<span class="up">That\'s 12 gallons: three days for a family of four, at a gallon per person per day. Keep going if you can. Two weeks is better.</span>'); }
  if (how) learn(how);
}

/* ===================== BEDROOM ===================== */
SCENES.bedroom = {
  name: 'Your Bedroom',
  first: 'You wake to silence. No hum from the fridge. No whir from the ceiling fan. The clock on the nightstand is blank. Through the window, the sky is doing something skies don\'t do here: it ripples green and red, like a curtain in the wind. Pepper the dog stands at the foot of the bed, ears up, staring at it with you.',
  desc: () => S.act === 1 && !sunUp() ? 'Your bedroom, lit only by the eerie glow from the window.' : 'Your bedroom. The bed is unmade. Nothing here hums or blinks anymore.',
  tint: () => nightTint() + coldTint(),
  draw: () => room({ wall: '#4a5a7a', side: '#3a4868', floor: '#5a3f2a', ceil: '#2a3048' }) + windowBack(118, 40, 74, 50) +
    prop.bed(56, 120) + (S.scene === 'bedroom' && S.act === 1 && !flag('pepperUp') ? prop.dog(106, 104, false) : '') +
    prop.nightstand(160, 122) + prop.clock(162, 112, false) + prop.lamp(176, 96) + prop.closet(218, 52, flag('closetOpen')) + sideDoor('left'),
  objects: () => ({
    window: {
      name: 'Window', at: [115, 37, 80, 56],
      look: () => {
        if (S.act !== 1) return 'Outside, the neighborhood goes on, a little quieter than before.';
        if (sunUp()) return 'The sun is up. The weird lights have faded, but no lights are on in any house. No traffic hum. Just birds, very loud birds, in a very quiet world.';
        set('sawAurora');
        return 'You press your forehead to the glass. The whole sky is moving: green curtains, red folds, pale purple streaks. An aurora? Here? Auroras belong in the Arctic, not over your suburban street. Every house on the block is dark. Every streetlight is out.';
      },
      open: 'You open the window a crack. Warm summer air. Somewhere, a car alarm is going off. Then it stops. Then silence again.',
      hit: 'You knock on the glass. The sky does not respond.',
    },
    bed: { name: 'Bed', at: [52, 96, 100, 60],
      look: 'Your bed. Still warm. It would be very nice to crawl back in and pretend this is a normal Tuesday.',
      use: () => {
        if (S.act === 1 && flag('dinner')) { endAct1(); return; }
        if (S.act === 1) return 'You lie back down for one second. Pepper licks your face. Right. Not now. Your family needs you.';
        return 'Not now. There\'s too much to do.';
      },
      take: 'You can\'t take the bed. You\'d look silly carrying it around.',
    },
    pepper: { name: 'Pepper', at: [100, 96, 40, 22], show: () => S.act === 1 && !flag('pepperUp'),
      look: 'Pepper, your scruffy brown mutt. Her nose twitches. She knows something is different.',
      talk: () => { set('pepperUp'); return '"Hey girl. You feel it too, huh?" Pepper thumps her tail twice and hops off the bed, ready to follow you anywhere. A good dog is a good omen.'; },
      hit: 'You would never hit Pepper. Pepper knows this. Pepper gives you a look anyway.',
      take: 'Pepper is 40 pounds of mutt. She will follow you; no need to carry her.',
      use: () => { set('pepperUp'); return 'You scratch Pepper behind the ears. She leans into it and hops down to follow you.'; },
    },
    nightstand: { name: 'Nightstand', at: [158, 118, 30, 38],
      look: 'Your nightstand. There\'s a drawer.',
      open: () => {
        if (flag('gotFlash')) return 'Just lip balm, a novel you\'ll never finish, and a dried-up pen.';
        set('gotFlash'); give('flashlight');
        return 'In the drawer, under a tangle of chargers, your trusty flashlight! You click it. Nothing. It\'s empty.';
      },
      take: 'It\'s heavier than it looks and you have nowhere to put it.',
    },
    clock: { name: 'Clock', at: [160, 108, 22, 14],
      look: 'The alarm clock\'s face is dark. It runs on wall power. No power, no time. Your phone says 5:12 AM.',
      use: 'You press every button. It stays blank.',
    },
    lamp: { name: 'Lamp', at: [170, 94, 24, 28],
      look: 'Your bedside lamp.',
      use: () => { set('triedLamp'); return 'Click. Click. Click-click-click. Nothing. It isn\'t the bulb: the clock is dead too, and the fan. The power is out.'; },
      open: 'There\'s nothing to open on a lamp. Unless you count your heart, to sadness.',
    },
    closet: { name: 'Closet', at: [216, 50, 54, 102],
      look: () => flag('closetOpen') ? 'Clothes, a backpack, and the shoe pile.' : 'Your closet.',
      open: () => {
        if (!flag('closetOpen')) { set('closetOpen'); if (S.act === 1) { give('shoes'); return 'You open the closet. Your sneakers are right on top of the shoe pile.'; } return 'You open the closet.'; }
        return 'It\'s already open.';
      },
    },
    door: { name: 'Door to Hallway', at: [6, 56, 30, 136], exit: 'hall',
      look: 'The door to the upstairs hallway. Beyond it, total darkness: the hall has no windows.' },
  }),
  exits: [{ to: 'hall', label: 'Hallway', dir: '←' }],
};

/* ===================== HALL ===================== */
SCENES.hall = {
  name: 'Upstairs Hall',
  dark: () => true,
  darkDesc: 'The hallway is PITCH black. No windows. You can feel the carpet under your feet and the walls with your fingertips.',
  desc: 'The upstairs hallway. Doors to the kids\' room, the bathroom, and the linen closet. The stairs lead down to the living room.',
  enter: () => {
    if (!flag('shoes') && !flag('glassCut') && !lightOn() && S.act === 1) {
      set('glassCut');
      say('<b>CRUNCH.</b> Something sharp bites into your bare foot. A picture frame fell off the wall at some point and shattered. You hop, hiss, and pull out a sliver of glass.');
      stat('health', -8);
      learn('shoes');
    }
  },
  draw: () => room({ wall: '#7a6a5a', side: '#5a4a3a', floor: '#4a3a5a', ceil: '#3a3028' }) +
    backDoor(54, 34, '#6a4a2a', 'KIDS') + backDoor(170, 30, '#8a7a6a', 'LINEN') +
    R(232, 60, 44, 92, '#2a2018') + R(232, 60, 44, 4, C.wood) + LN(236, 70, 236, 152, C.wood, 2) + LN(272, 70, 272, 152, C.wood, 2) + TX(236, 56, 'STAIRS', C.light, 4) +
    R(110, 26, 18, 5, '#e8e8e0') + CI(119, 29, 1, flag('alarmGone') ? '#555' : C.red) +
    R(104, 92, 12, 16, '#e0dcd0') + R(106, 95, 8, 6, '#333') +
    (flag('frameUp') ? R(130, 60, 30, 24, '#c8a040') + R(133, 63, 24, 18, '#7aa0c8') : R(136, 166, 30, 6, '#c8a040') + R(140, 160, 4, 4, '#cfe') + R(152, 162, 5, 3, '#cfe')) +
    sideDoor('left') + sideDoor('right', '#7a7a8a'),
  objects: () => ({
    smoke: { name: 'Smoke Alarm', at: [106, 24, 26, 10],
      look: 'A battery-powered smoke alarm on the ceiling. Its little red light still blinks. It doesn\'t need the grid.',
      take: () => { learn('candles'); return 'You reach up to steal its battery... and stop. In a blackout, with candles and camp stoves around, a working smoke alarm matters MORE, not less. Never borrow batteries from a smoke or CO alarm. Also, it takes a 9-volt, the wrong size for your flashlight.'; },
      open: () => { learn('candles'); return 'You could pop it open for the battery. But a blackout is exactly when fires happen. Leave the smoke alarm alone.'; },
      hit: 'You whack the smoke alarm. It chirps at you, offended. At least you know it works.',
    },
    frame: { name: () => flag('frameUp') ? 'Family Photo' : 'Broken Frame', at: () => flag('frameUp') ? [128, 58, 34, 28] : [132, 156, 38, 18],
      look: () => flag('frameUp') ? 'A beach photo from last summer. Everyone squinting into the sun. Grandma wearing two hats.' : 'A family photo that fell off its nail and shattered. Glass everywhere. A great argument for shoes.',
      take: () => { if (flag('frameUp')) return 'It\'s fine where it is.'; set('frameUp'); stat('morale', 2); return 'You carefully pick up the big pieces of glass and lean the photo against the wall. One less hazard in the dark.'; },
      use: () => { if (flag('frameUp')) return 'It\'s fine where it is.'; set('frameUp'); stat('morale', 2); return 'You carefully pick up the glass and prop the photo up.'; },
    },
    thermostat: { name: 'Thermostat', at: [102, 90, 16, 20],
      look: 'The thermostat screen is blank. Even gas furnaces and AC need electricity for their fans and controls. In August that means heat. In winter it would mean cold. Worth remembering.',
      use: 'You poke the buttons. Nothing. It needs power.',
    },
    linen: { name: 'Linen Closet', at: [168, 80, 34, 72],
      look: 'The linen closet: towels, sheets, and the family first aid kit, if memory serves.',
      open: () => {
        if (flag('linenOpen')) return 'Towels, sheets, and blankets. You took what you need for now.';
        set('linenOpen'); give('firstaid'); give('candle');
        return 'Inside: towels, sheets, the red first aid kit, and an emergency candle. You take the kit and the candle.';
      },
    },
    kids: { name: 'Kids\' Room', at: [52, 80, 38, 72], exit: 'kidsroom', look: 'Junie and Theo\'s room. Junie\'s glow-in-the-dark stars sign is on the door.' },
    stairs: { name: 'Stairs Down', at: [230, 56, 48, 96], exit: 'living', look: 'The stairs down to the living room. Careful in the dark.' },
    bath: { name: 'Bathroom Door', at: [286, 56, 30, 136], exit: 'bathroom', look: 'The bathroom.' },
    bedroomdoor: { name: 'Your Bedroom', at: [4, 56, 30, 136], exit: 'bedroom', look: 'Your bedroom.' },
  }),
  exits: [{ to: 'bedroom', label: 'Bedroom', dir: '←' }, { to: 'kidsroom', label: 'Kids\' Room', dir: '↑' }, { to: 'bathroom', label: 'Bathroom', dir: '→' }, { to: 'living', label: 'Stairs Down', dir: '↓' }],
};

/* ===================== KIDS ROOM ===================== */
SCENES.kidsroom = {
  name: 'Kids\' Room',
  first: 'The kids\' room. Glow-in-the-dark stars on the ceiling still shine faintly. On the top bunk, a small shape sits bolt upright: Junie, 8, clutching her stuffed axolotl. On the bottom bunk, a long lump with headphones snores. That\'s Theo, 15.',
  desc: 'The kids\' room: bunk beds, a toy chest, and Theo\'s cluttered desk.',
  tint: () => nightTint(),
  draw: () => {
    let s = room({ wall: '#5a7a6a', side: '#4a6a5a', floor: '#6a4a3a', ceil: '#3a4a40' });
    for (let i = 0; i < 9; i++) s += R(50 + i * 26, 28 + (i * 7) % 12, 2, 2, '#c8ffc8', 'class="twinkle t' + (i % 4) + '"');
    s += windowBack(200, 44, 50, 40);
    // bunk bed
    s += R(50, 60, 6, 92, C.wood) + R(150, 60, 6, 92, C.wood) + R(52, 84, 104, 10, '#c84a4a') + R(52, 128, 104, 10, '#3a5aa0');
    if (!flag('junieOk')) s += prop.person(96, 66, { k: 0.55, hair: '#2a1a10', shirt: '#ff77a8', long: true, sitting: true, skin: '#c8906a' });
    if (!flag('theoAwake')) s += R(70, 120, 70, 9, '#5a6a8a') + R(118, 116, 14, 10, '#c8906a') + R(116, 114, 18, 4, '#1a1010');
    s += prop.box(170, 126, 38, 26, '#c84a8a', 'TOYS');
    s += R(222, 108, 52, 6, C.wood) + R(226, 114, 4, 38, C.bark) + R(266, 114, 4, 38, C.bark) + R(232, 90, 24, 18, '#222') + R(234, 92, 20, 13, '#111') + (flag('gotPB') ? '' : R(258, 102, 10, 6, '#333') + R(260, 103, 2, 2, C.aurora));
    s += sideDoor('left');
    return s;
  },
  objects: () => ({
    junie: { name: 'Junie', at: [86, 60, 40, 30], show: () => !flag('junieOk'),
      look: 'Junie, eight years old, five questions per minute. She is very quiet right now, which is how you know she\'s scared.',
      talk: () => junieTalk(),
      hit: 'Absolutely not. What kind of game do you think this is?',
      use: () => junieTalk(),
    },
    theo: { name: 'Theo', at: [66, 112, 80, 20], show: () => !flag('theoAwake'),
      look: 'Theo, fifteen, asleep in a nest of hoodie. One earbud in. His phone is face-down on his chest, dead.',
      talk: () => {
        const n = inc('theoPoke');
        if (n === 1) return '"Theo. Theo. Buddy." He mumbles, "five more minutes," and rolls over. Teenagers can sleep through anything, apparently including the apocalypse.';
        return theoWake();
      },
      hit: () => { say('You gently bonk him with a pillow. FWUMP.'); return theoWake(); },
      use: () => theoWake(),
    },
    toys: { name: 'Toy Chest', at: [168, 122, 42, 32],
      look: 'Junie\'s toy chest. Stickers say "PRIVATE" and "DANGER: DRAGONS."',
      open: () => {
        if (flag('toysOpen')) return 'Stuffed animals, a jump rope, and a lot of glitter. Nothing else useful.';
        set('toysOpen'); give('magnifier'); give('plug');
        return 'You dig through the dragons. You find Junie\'s detective magnifying glass, and... the bathtub plug, tied to a toy pirate ship as an anchor. Mystery solved.';
      },
    },
    desk: { name: 'Theo\'s Desk', at: [220, 86, 56, 30],
      look: 'Theo\'s desk: a dead laptop, energy drink cans, and a power bank with little green lights.',
      take: () => { if (flag('gotPB')) return 'Just cans and cables now.'; set('gotPB'); give('powerbank'); return 'You take Theo\'s power bank. He\'ll understand. Probably. Eventually.'; },
      open: () => { if (flag('gotPB')) return 'Just cans and cables.'; set('gotPB'); give('powerbank'); return 'You find Theo\'s power bank, half charged.'; },
    },
    window: { name: 'Window', at: [196, 40, 58, 48], look: () => sunUp() ? 'Morning light over dark houses.' : 'The aurora pours colored light through the window. Junie stares at it like it might come inside.' },
    door: { name: 'Door', at: [6, 56, 30, 136], exit: 'hall', look: 'Back to the hall.' },
  }),
  exits: [{ to: 'hall', label: 'Hallway', dir: '←' }],
};
function junieTalk() {
  if (flag('junieOk')) return 'Junie is with Grandma downstairs.';
  ask('"Is the sky broken?" Junie whispers. "Is it monsters?"', [
    { t: '"It\'s an aurora. Light from the Sun hitting our air. It\'s rare here, but it\'s nature, not monsters."', show: () => flag('sawAurora') || flag('news'), fn: () => {
      learn('aurora'); stat('morale', 6); junieOk();
      return 'Junie\'s eyes go wide. "Like the Northern Lights? From the Sun? COOL." Fear becomes curiosity, which is basically Junie\'s natural state. She hands you her glow stick: "For emergencies. This is one, right?"';
    } },
    { t: '"I don\'t know yet. But we\'re going to find out together."', fn: () => {
      stat('morale', 4); junieOk();
      return 'She thinks about that, then nods. "Okay. Detectives." She hands you her glow stick from the fair. "Use it if it\'s dark. I\'m brave now."';
    } },
    { t: '"It\'s nothing. Go back to sleep."', fn: () => {
      stat('morale', -3);
      return 'Junie\'s lip wobbles. "It\'s NOT nothing. The stars are wrong and my nightlight is off." Kids can tell when you\'re brushing them off. Try again.';
    } },
  ]);
}
function junieOk() {
  set('junieOk'); give('glowstick');
  say('Junie climbs down. "I\'m going to sit with Grandma." She pads off toward the stairs, holding her axolotl like a lantern.');
}
function theoWake() {
  if (flag('theoAwake')) return 'Theo is already up.';
  set('theoAwake');
  stat('morale', 2);
  return 'Theo jolts awake. "WHAT. What time is it?" He grabs his phone. Dead. "Ugh, no Wi-Fi? No... wait, no SIGNAL?" He sits up, suddenly fifteen going on fifty. "Okay. Okay. What do you need me to do?" He heads downstairs, hoodie up.';
}

/* ===================== BATHROOM ===================== */
SCENES.bathroom = {
  name: 'Bathroom',
  dark: () => !sunUp(),
  darkDesc: 'The bathroom is black. A tiny frosted window shows a faint smudge of color, but you can\'t see the room.',
  desc: 'The bathroom: tub, toilet, sink, and a medicine cabinet. Small, white, echoey.',
  draw: () => room({ wall: '#c8d8e0', side: '#a8b8c8', floor: '#e0e0e8', ceil: '#9aa8b8', tile: '#b8c0d0' }) +
    R(210, 34, 30, 22, '#e8f0ff', 'opacity=".7"') +
    R(48, 118, 120, 34, '#f0f4f8') + R(52, 122, 112, 24, flag('tubFull') ? '#6ab0e8' : '#d8e0e8') + R(140, 100, 4, 18, '#c8ccd0') + R(140, 100, 12, 3, '#c8ccd0') +
    R(190, 108, 30, 44, '#f0f4f8') + R(188, 96, 34, 14, '#f8f8fc') + EL(205, 128, 12, 6, '#e8eef4') +
    R(236, 100, 34, 6, '#f0f4f8') + R(240, 106, 26, 30, '#e0e4e8') + R(250, 88, 3, 12, '#c8ccd0') +
    R(236, 44, 34, 40, '#d8dce0') + R(239, 47, 28, 34, '#a8c8e0') + sideDoor('left', '#8a8a9a'),
  objects: () => ({
    tub: { name: 'Bathtub', at: [46, 98, 124, 56],
      look: () => flag('tubFull') ? 'The tub is full: about 40 gallons. Not ideal for drinking, but perfect for flushing toilets, washing, and (once treated) emergencies.' : 'An empty bathtub. Holds about 40 gallons. The plug is missing.',
      use: () => {
        if (flag('tubFull')) return 'It\'s full.';
        if (!flag('tubPlug')) return 'You turn the tap, but the water runs straight down the drain. Where is the plug?!';
        if (!pressure()) return 'You turn the tap. A sad gurgle. Nothing. The water pressure is gone.';
        set('tubFull'); storeWater(8, 'citywater'); learn('toilettank');
        return 'The water thunders into the tub. You let it fill while you think. A tub of tap water is a reservoir for flushing, washing, and emergency drinking water after treatment. (We\'ll count 8 gallons toward drinking water and the rest for washing and flushing.)';
      },
      with: { plug: () => { lose('plug'); set('tubPlug'); return 'You fit the plug into the drain. Ready to fill.'; } },
    },
    toilet: { name: 'Toilet', at: [186, 94, 38, 58],
      look: 'The toilet. The tank on the back holds clean water, the same water that comes out of your faucets.',
      open: () => {
        if (flag('tankWater')) return 'You already took the tank water.';
        if (!has('pot') && !has('bucket')) return 'You lift the tank lid. Clean, clear water: about 2 gallons, no blue tablets. You need a container to collect it.';
        set('tankWater'); storeWater(2, 'toilettank');
        return 'You lift the tank lid and scoop out about 2 gallons of clear water. The TANK, not the bowl! It\'s the same clean water from the pipes. (Treat it before drinking.)';
      },
      use: () => { learn('toilettank'); return 'You almost flush, then stop. Each flush uses about 1.6 gallons of water you may not get back. In an emergency, flush with leftover wash water poured into the bowl.'; },
      with: { pot: () => SCENES.bathroom.objects().toilet.open(), bucket: () => SCENES.bathroom.objects().toilet.open() },
    },
    sink: { name: 'Sink', at: [234, 86, 40, 52],
      look: 'The bathroom sink.',
      use: () => pressure() ? 'Water runs from the tap. Still working, for now. You need a container to save any.' : 'Dry.',
      with: { pot: () => fillFrom('pot'), bucket: () => fillFrom('bucket'), jugs: () => fillFrom('jugs') },
    },
    cabinet: { name: 'Medicine Cabinet', at: [234, 42, 38, 44],
      look: 'The medicine cabinet. Your reflection looks like someone who just woke up in a disaster movie.',
      open: () => { if (flag('cabOpen')) return 'Toothpaste, pain reliever, bandages.'; set('cabOpen'); give('soap', true); return 'Pain reliever, bandages, toothpaste, and a bar of soap. You take the soap. Clean hands will matter a lot soon. <span class="got">+ Soap</span>'; },
    },
    door: { name: 'Door', at: [6, 56, 30, 136], exit: 'hall', look: 'Back to the hall.' },
  }),
  exits: [{ to: 'hall', label: 'Hallway', dir: '←' }],
};
I_('soap', 'Soap', ['soap', '#f0e0f8'], { look: 'A bar of plain soap. Soap breaks apart the oily coat around many germs and lifts dirt off your skin. It\'s a tiny miracle.' });

function fillFrom(c) {
  if (!pressure()) return 'You open the tap. Nothing. The pressure is gone.';
  const amt = { pot: 1.5, bucket: 3, jugs: 10 }[c];
  if (c === 'jugs') {
    lose('jugs'); set('jugsFilled');
    storeWater(amt, 'citywater');
    return 'You fill both 5-gallon jugs, cap them, and line them up in the pantry. Ten gallons of clean tap water.';
  }
  if (flag('filled_' + c)) return `You've already filled every clean storage bottle you have with the ${ITEMS[c].name.toLowerCase()}. You need bigger containers. (Jugs, a bathtub...)`;
  set('filled_' + c);
  storeWater(amt, 'citywater');
  return `You fill the ${ITEMS[c].name.toLowerCase()} again and again, pouring it into every clean pitcher and bottle in the house. Covered and labeled. Clean tap water, safe to drink.`;
}
const gasDanger = () => S.act === 1 && !flag('gasClear');

/* ===================== LIVING ROOM ===================== */
SCENES.living = {
  name: 'Living Room',
  first: () => 'The living room. Grandma Rosa is visiting this month and sleeps on the pull-out couch. She\'s awake, sitting upright with her reading glasses on, as if she\'s been waiting for you.',
  desc: 'The living room: couch, TV, bookshelf, fireplace, and the front door.',
  tint: () => nightTint() + coldTint(),
  draw: () => {
    let s = room({ wall: '#8a6a5a', side: '#6a5040', floor: '#5a3a2a', ceil: '#4a3a30' });
    s += windowBack(54, 40, 56, 46, { covered: S.act === 3 && flag('winBlanket') });
    s += prop.books(230, 70, 46);
    s += prop.fireplace(130, 92, S.act === 3 && flag('fireLit'));
    s += prop.tv(66, 104) + R(76, 146, 30, 6, '#3a2a20');
    s += prop.couch(150, 150, '#7a3a4a');
    s += R(132, 166, 18, 14, '#c8a040') + R(132, 166, 18, 3, '#8a6a20');
    if (S.act === 1 || S.act === 2) s += prop.person(194, 130, { k: 0.75, grey: true, glasses: true, shirt: '#3a8a8a', skin: '#c8906a', sitting: true });
    if (S.act === 1 && flag('junieOk')) s += prop.person(222, 140, { k: 0.5, hair: '#2a1a10', shirt: '#ff77a8', long: true, sitting: true, skin: '#c8906a' });
    if (S.act === 1 && flag('theoAwake')) s += prop.person(262, 116, { k: 0.75, hair: '#1a1010', shirt: '#4a4a5a', skin: '#c8906a' });
    s += prop.dog(116, 174, false);
    if (S.act === 3) s += R(92, 60, 14, 14, '#e8e8e8') + CI(99, 67, 2, flag('coFixed') ? C.aurora : C.red);
    if (S.act === 3 && flag('doorBlanket')) s += PL('2,0 38,22 38,152 2,200', '#6a3d5a', 'opacity=".9"');
    if (S.act === 3 && flag('draftSnake')) s += PL('282,184 318,196 318,200 282,190', '#5ac8c8');
    s += sideDoor('left', '#6a4a2a') + sideDoor('right', '#6a4a2a');
    return s;
  },
  objects: () => ({
    grandma: { name: 'Grandma Rosa', at: [180, 126, 36, 48], show: () => S.act <= 2,
      look: 'Grandma Rosa, 72. She lived through Hurricane Maria in Puerto Rico in 2017, with months of no power. She has a bad knee, a sharp mind, and opinions about everything.',
      talk: () => grandmaTalk(), hit: '"Try it, mija," Grandma says, without looking up. You don\'t.',
    },
    suitcase: { name: 'Grandma\'s Suitcase', at: [130, 164, 22, 18], show: () => S.act === 1,
      look: 'Grandma\'s battered suitcase. Stickers from San Juan, Miami, and a cruise she still complains about.',
      open: () => {
        if (flag('gotRadio')) return 'Clothes, rosaries, a lot of hard candy, and her medicine bag.';
        if (!flag('askRadio')) return '"Mija! That is a lady\'s suitcase," Grandma scolds. Maybe ask her first.';
        set('gotRadio'); give('radio');
        return 'Under the hard candies and church shoes: Grandma\'s red emergency radio with a crank handle. "Never travel without it," she says. "Not since Maria."';
      },
    },
    tv: { name: 'TV', at: [64, 102, 54, 44],
      look: 'The big black screen reflects the room back at you. Without power, it\'s a very expensive mirror.',
      use: 'You press the power button. Nothing. But the REMOTE has batteries in it...',
    },
    remote: { name: 'TV Remote', at: [76, 144, 30, 10], show: () => !flag('gotRemote'),
      look: 'The TV remote, on the TV stand. Two AA batteries inside, now doing nothing useful.',
      take: () => { set('gotRemote'); give('batteries'); return 'You pop the back off the remote and take its two AA batteries. The TV won\'t miss them.'; },
      open: () => { set('gotRemote'); give('batteries'); return 'You pop the back off the remote: two AA batteries! You take them.'; },
    },
    books: { name: 'Bookshelf', at: [228, 68, 50, 54],
      look: 'Cookbooks, novels, an old Scout handbook, and a road atlas.',
      take: () => {
        if (flag('gotMap')) return 'You\'ve got the map. The Scout handbook stays here for reference.';
        set('gotMap'); give('map'); learn('rule3');
        return 'You take a folded paper county map from the atlas. Paper doesn\'t need batteries. Inside the old Scout handbook, someone underlined: "Survival priorities: AIR, SHELTER, WATER, FOOD." The Rule of Threes.';
      },
      open: () => SCENES.living.objects().books.take(),
    },
    fireplace: { name: 'Fireplace', at: [126, 86, 78, 66],
      look: () => S.act === 3 ? fireLook() : 'The fireplace. It\'s August; nobody has lit it since March. Grandma eyes it anyway. "In winter, that will be your best friend."',
      use: () => S.act === 3 ? fireUse() : 'It\'s far too hot for a fire.',
      with: { matches: () => S.act === 3 ? fireUse('matches') : 'In August? You\'d cook yourselves.' },
    },
    window: { name: 'Front Window', at: [50, 36, 64, 54], look: () => S.act === 3 && flag('winBlanket') ? 'A heavy blanket hangs over the window, holding in the warmth.' : 'The street outside. Neighbors are starting to come out onto their porches, looking up.' },
    pepper: { name: 'Pepper', at: [110, 168, 40, 20], look: 'Pepper, lying on the rug, watching you with total faith.', talk: 'Pepper wags. She needs water too. Pets count when you plan water.', hit: 'Nope.' },
    junie: { name: 'Junie', at: [216, 136, 26, 30], show: () => S.act === 1 && flag('junieOk'),
      look: 'Junie sits close to Grandma, asking question after question.',
      talk: () => flag('meeting') ? '"Dinner\'s outside tonight, right? Like camping!"' : pick(['"Grandma says this happened in Puerto Rico but with wind instead of space."', '"Can I be in charge of Pepper\'s water? Pets need water too."', '"Are the lights coming back today?"']),
    },
    theo: { name: 'Theo', at: [256, 110, 26, 60], show: () => S.act === 1 && flag('theoAwake'),
      look: 'Theo, hoodie up, trying to look calm.',
      talk: () => theoTalk(),
    },
    front: { name: 'Front Door', at: [286, 56, 30, 136], exit: () => S.act === 1 ? 'front' : 'street', look: 'The front door, out to the street.' },
    kdoor: { name: 'Kitchen Door', at: [6, 56, 30, 136], exit: 'kitchen', look: 'The kitchen is through here.' },
  }),
  exits: () => S.act === 1 ? [{ to: 'hall', label: 'Upstairs', dir: '↑' }, { to: 'kitchen', label: 'Kitchen', dir: '←' }, { to: 'front', label: 'Front Yard', dir: '→' }] : (resolve(SCENES.living.actExits) || []),
};
function grandmaTalk() {
  if (S.act === 2) return grandmaTalk2();
  if (S.act !== 1) return '';
  const canMeet = flag('news') && flag('theoAwake') && flag('junieOk') && !flag('meeting');
  ask('"Bueno. You\'re up. So. The lights are gone and the sky is green." Grandma folds her hands.', [
    { t: 'Ask about the strange sky', fn: () => { set('askSky'); if (!S.guide.includes('carrington')) learn('carrington'); return '"When I was a girl, my abuelo told me about a night in 1859 when the whole sky burned red, all the way to Cuba. Telegraph wires sparked and caught paper on fire. The Carrington Event, they called it. Maybe tonight is its little sister."'; } },
    { t: 'Ask if she has a radio', show: () => !flag('askRadio'), fn: () => { set('askRadio'); return '"Of course I have a radio. In my suitcase. Hand crank, no batteries. After Maria, I learned: when the power dies, the radio is how you find out the truth." She waves at the suitcase. "Go on."'; } },
    { t: 'Ask about her medicine', fn: () => { set('askMeds'); learn('medicine'); return '"My pills are fine for now. The bottle says keep below 77 degrees, out of the sun. But if this heat keeps up... we may need to get clever. In Puerto Rico, my neighbor kept her insulin cool in a clay pot." She taps her temple. "Remember that."'; } },
    { t: 'Ask what to do first', fn: () => {
      if (!flag('news')) return '"First? Find out what happened. Wind my radio. Then WATER. Always water. In Maria, the taps stopped on the second day. The pumps need electricity, mija."';
      if (!flag('water12')) { learn('citywater'); return '"Water. Fill everything while the taps still run: pots, jugs, the bathtub. And there\'s a whole tank of clean water in that water heater downstairs, if you\'re smart about it."'; }
      if (!flag('gasClear')) return '"Something in the kitchen smells like rotten eggs. Go see. And NO matches until you know why."';
      return '"Get everyone around the kitchen table. We make a plan. A family with a plan is calm. A family without one... argues."';
    } },
    { t: 'Gather everyone for a family meeting', show: () => canMeet, fn: () => {
      if (!flag('gasClear')) return '"Not until somebody deals with that rotten-egg smell in the kitchen, mija. That\'s gas. We\'re not sitting by it."';
      return familyMeeting();
    } },
    { t: 'Tell her about dinner', show: () => flag('meeting') && !flag('dinner'), fn: () => '"Cook OUTSIDE, on the grill. Fridge food first: the chicken won\'t last. Grills and stoves make carbon monoxide; they never come inside. Not even in the garage."' },
  ]);
}
function theoTalk() {
  if (flag('meeting') && !flag('theoJob')) {
    set('theoJob');
    if (pressure()) { storeWater(4, 'citywater'); return '"On it," Theo says, and spends twenty minutes filling every clean pot, pitcher, and water bottle in the house. Delegation: it\'s a survival skill.'; }
    return '"Water\'s dead. I\'ll check if the neighbors need anything," Theo says, and heads out. He comes back with a jug of water Mr. Hollis insisted on sharing.';
  }
  return pick(['"So the internet\'s gone. Like, gone gone. Cool cool cool."', '"Do you think school\'s cancelled? ...Not that I care."', '"I read about solar storms once. Big ones can fry transformers. Those take, like, a year to build."']);
}

function familyMeeting() {
  set('meeting');
  ask('Everyone gathers. Junie, Theo, Grandma, and Pepper look at you. First question, from Grandma: "What matters most right now?"', [
    { t: 'Water. You can only last about 3 days without it.', fn: () => { stat('morale', 5); learn('rule3'); return meeting2('Grandma nods. "Air, shelter, water, food. In that order. The house is our shelter. So: water."'); } },
    { t: 'Food. We need to stock up.', fn: () => { learn('rule3'); return meeting2('"Food matters," Grandma says, "but a person lasts weeks without food and only days without water. Rule of Threes: air, shelter, water, food."'); } },
    { t: 'Getting the internet back.', fn: () => { stat('morale', 2); learn('rule3'); return meeting2('Theo laughs out loud. Grandma does not. "Air, shelter, water, food, mijo. Wi-Fi is not on the list."'); } },
  ]);
}
function meeting2(prev) {
  say(prev);
  ask('Theo asks: "What if we get split up and our phones are dead?"', [
    { t: 'Two meeting spots: the big oak in front, and Lincoln Elementary if we can\'t get home. Numbers written on paper.', fn: () => { stat('morale', 5); learn('familyplan'); return meeting3('Junie writes it on the back of the map in purple crayon. "OAK. SCHOOL. Grandma\'s cell number. Aunt Lucia in Ohio." An out-of-area contact is smart: long-distance calls often get through first.'); } },
    { t: 'We\'ll text each other.', fn: () => { learn('familyplan'); return meeting3('Theo holds up his dead phone. Silence. "Okay," you admit. "Meeting spots: the oak tree out front, and Lincoln Elementary. And we write the numbers on PAPER."'); } },
  ]);
}
function meeting3(prev) {
  say(prev);
  ask('"And what does everybody DO?" Junie asks.', [
    { t: 'Give everyone a job: Theo on water, Junie on Pepper and lights, Grandma on the radio.', fn: () => {
      stat('morale', 8);
      return endMeeting('Everyone has a job. The room changes. Scared people become a team. Junie salutes. Theo cracks his knuckles. Grandma turns up the radio.');
    } },
    { t: 'I\'ll handle everything myself.', fn: () => {
      stat('morale', -4); stat('health', -5);
      return endMeeting('You try to do it all. By afternoon you\'re exhausted and everyone else feels useless. Grandma pats your hand: "Ay, mija. Even a hero needs a team." You hand out jobs after all.');
    } },
  ]);
}
function endMeeting(prev) {
  say(prev);
  community(0);
  setTime(1, 18, 40);
  say('<b>The hours tumble by.</b> You count supplies, close curtains against the heat, and listen to the radio. By evening, the sun is a red ball over dark houses. Stomachs growl. Time to make dinner. <b>Outside.</b>');
  set('evening');
  stat('food', 0);
}

/* ===================== KITCHEN ===================== */
SCENES.kitchen = {
  name: 'Kitchen',
  first: () => flag('gasOn') ? 'The kitchen. A sharp, rotten-egg smell hits you like a slap. Your nose wrinkles. Something is very wrong in here.' : 'The kitchen.',
  desc: () => flag('gasOn') ? 'The kitchen. That rotten-egg smell is still here. Strong.' : 'The kitchen: fridge, stove, sink, cabinets, and the table. Doors lead to the basement, the garage, and the backyard.',
  tint: () => nightTint() + coldTint(),
  enter: () => { if (S.light === 'candle' && lightOn() && gasDanger()) die('gasboom'); },
  draw: () => {
    let s = room({ wall: '#d8c890', side: '#b8a870', floor: '#c8b8a0', ceil: '#a89868', tile: '#a8987a' });
    s += prop.fridge(44, 56, false);
    s += backDoor(88, 32, '#7a5a3a', 'BASEMENT');
    s += R(124, 34, 44, 30, '#9a6a3a') + R(126, 36, 19, 26, '#aa7a4a') + R(147, 36, 19, 26, '#aa7a4a') + TX(126, 31, 'PANTRY', '#5a3a1a', 4);
    s += prop.stove(124, 102, S.act === 1 && flag('gasOn'));
    s += windowBack(180, 40, 48, 36, { covered: S.act === 3 && flag('kWin') });
    s += prop.counter(172, 106, 64) + prop.sink(190, 106);
    s += backDoor(242, 34, '#6a4a2a', 'BACK');
    s += R(244, 70, 10, 2, '#555') + (flag('gotKeys') ? '' : R(248, 72, 3, 6, C.yellow));
    s += prop.table(96, 170, 128) + R(100, 162, 14, 8, '#c84a4a');
    s += sideDoor('left', '#6a4a2a') + sideDoor('right', '#5a5a6a');
    return s;
  },
  objects: () => ({
    fridge: { name: 'Fridge', at: [42, 54, 44, 100],
      look: () => { learn('fridge'); return 'The fridge is silent. A magnet note in Grandma\'s handwriting: "FRIDGE 4 HRS. FREEZER 48 HRS. KEEP IT SHUT!" There\'s a little thermometer inside the door.'; },
      open: () => fridgeOpen(),
      take: () => fridgeOpen(),
    },
    stove: { name: 'Stove', at: [122, 94, 48, 64],
      look: () => flag('gasOn') ? 'A gas stove. One burner knob is turned to HIGH, but there\'s no flame. Gas is hissing out, unburned. The electric igniter can\'t click without power. Someone must have tried to make tea in the dark.' : 'A gas stove. All knobs off.',
      use: () => {
        if (flag('gasOn')) {
          set('gasOn', false); set('knobOff'); learn('gas');
          if (flag('winOpen')) { set('gasClear'); stat('morale', 2); return 'You turn the knob firmly to OFF. The hissing stops. With the window already open, the smell fades in a few minutes. The kitchen is safe again.'; }
          return 'You turn the knob firmly to OFF. The hissing stops. But the room is still full of gas. You need fresh air before anyone strikes a match.';
        }
        return 'You leave the stove off. You could light a burner with a match for cooking, but the fan is dead and it heats the house. The grill outside is better.';
      },
      with: { matches: () => gasDanger() ? die('gasboom') : 'You don\'t need the stove right now. Cook outside.', candle: () => gasDanger() ? die('gasboom') : 'Not now.' },
    },
    window: { name: 'Kitchen Window', at: [176, 36, 56, 44],
      look: () => flag('winOpen') ? 'Open. A warm breeze moves through.' : 'The window over the sink, shut tight.',
      open: () => { set('winOpen'); if (flag('knobOff')) { set('gasClear'); stat('morale', 2); return 'You throw open the window and the back door. A warm breeze sweeps through, and after a few minutes the rotten-egg smell fades. The kitchen is safe again.'; } return 'You open the window. Fresh air flows in. But gas is still hissing from somewhere...'; },
    },
    pantry: { name: 'Pantry', at: [122, 30, 48, 36],
      look: () => { learn('pantry'); return 'The pantry: canned beans, tuna, peanut butter, crackers, rice, oats. About 6 days of food if you\'re careful.'; },
      open: () => { learn('pantry'); if (!flag('gotBeans')) { set('gotBeans'); give('beans'); return 'Canned beans, tuna, peanut butter, crackers, rice, oats. Roughly six days of food. You grab a few cans of beans. Shelf-stable food, no fridge needed.'; } return 'Cans and boxes. Six days, give or take.'; },
    },
    drawer: { name: 'Junk Drawer', at: [176, 112, 26, 12],
      look: 'The legendary junk drawer. Every family has one. Every family\'s is a portal to chaos.',
      open: () => {
        if (flag('junkOpen')) return 'Rubber bands, takeout menus, a mystery key, three dead pens, and a cable for a device you haven\'t owned since 2011.';
        set('junkOpen'); give('matches'); give('canopener'); learn('pantry');
        return 'Rubber bands, takeout menus, mystery keys... and two treasures: a box of kitchen matches and a MANUAL can opener. The electric one on the counter is now decoration.';
      },
    },
    under: { name: 'Under the Sink', at: [204, 114, 30, 34],
      look: 'The cabinet under the sink.',
      open: () => {
        if (flag('underOpen')) return 'Dish soap, sponges, and a leak you\'ve been ignoring for a year.';
        set('underOpen'); give('bleach'); give('bucket');
        return 'Dish soap, sponges, a bucket, and a jug of plain unscented bleach. You take the bucket and the bleach.';
      },
    },
    sink: { name: 'Sink', at: [186, 90, 34, 18],
      look: () => pressure() ? (S.moves > 30 ? 'The tap sputters when you test it. The pressure is dropping.' : 'Water still comes out of the tap. For now.') : 'Bone dry.',
      use: () => pressure() ? 'Water flows. You need a container to save it: a pot, a bucket, jugs...' : 'Nothing. The city water has stopped.',
      with: { pot: () => fillFrom('pot'), bucket: () => fillFrom('bucket'), jugs: () => fillFrom('jugs') },
    },
    pots: { name: 'Pot Rack', at: [236, 42, 2, 2], show: () => false },
    keys: { name: 'Key Hook', at: [242, 66, 16, 14],
      look: () => flag('gotKeys') ? 'An empty key hook.' : 'The car keys hang on their hook.',
      take: () => { if (flag('gotKeys')) return 'Nothing left on the hook.'; set('gotKeys'); give('keys'); return 'You take the car keys.'; },
    },
    table: { name: 'Kitchen Table', at: [96, 160, 128, 36],
      look: () => flag('gotPot') ? 'The kitchen table, where every important family conversation happens.' : 'The kitchen table. There\'s a big cooking pot on it from last night\'s pasta.',
      take: () => { if (flag('gotPot')) return 'There\'s nothing else on the table.'; set('gotPot'); give('pot'); return 'You take the big cooking pot.'; },
      use: () => (flag('news') && flag('theoAwake') && flag('junieOk') && !flag('meeting')) ? (!flag('gasClear') ? 'You can\'t gather everyone in a kitchen that smells of gas!' : familyMeeting()) : 'The table where plans get made. Gather the family first: everyone awake, and the news known. (Talk to Grandma.)',
    },
    basement: { name: 'Basement Door', at: [86, 80, 36, 72], exit: 'basement', look: 'The basement stairs. Down there it will be darker than dark.' },
    back: { name: 'Back Door', at: [240, 80, 38, 72], exit: 'backyard', look: 'The back door, to the yard.' },
    garagedoor: { name: 'Garage Door', at: [286, 56, 30, 136], exit: 'garage', look: 'The door into the garage.' },
    ldoor: { name: 'To Living Room', at: [6, 56, 30, 136], exit: 'living', look: 'Back to the living room.' },
  }),
  exits: () => S.act === 1 ? [{ to: 'living', label: 'Living Room', dir: '←' }, { to: 'basement', label: 'Basement', dir: '↓' }, { to: 'garage', label: 'Garage', dir: '→' }, { to: 'backyard', label: 'Backyard', dir: '↑' }] : (resolve(SCENES.kitchen.actExits) || []),
};
function fridgeOpen() {
  learn('fridge');
  if (S.act !== 1) return S.act === 3 ? 'The fridge is empty and propped open. Outside, the whole world is a freezer now.' : 'The fridge is empty and propped open so it won\'t grow mold. It\'s just a cupboard now.';
  if (flag('evening') && !flag('gotFridgeFood')) {
    set('gotFridgeFood');
    if (flag('spoiled')) { return 'You open the fridge for dinner. Warm. The thermometer reads 52°F. You opened it too many times today. The chicken has to go. When in doubt, throw it out. You\'ll have to cook from the pantry: canned beans.'; }
    give('fridgeFood');
    return 'Thermometer: 39°F. Still safe! Keeping it shut paid off. You grab the chicken, peppers, and corn: perishables first, tonight.';
  }
  const n = inc('fridgeOpens');
  if (n >= 3 && !flag('spoiled')) { set('spoiled'); stat('food', -1.5); return 'You open the fridge AGAIN. A warm puff. The thermometer creeps past 40°F. Every opening let the cold pour out onto the floor. Some food is now in the danger zone. (Lesson learned: keep it shut!)'; }
  if (n === 1) return 'Cold air spills out over your feet. Thermometer: 38°F. Milk, eggs, chicken, leftovers. You close it fast. Every second open lets the cold escape.';
  return 'You open it again. The thermometer reads 40°F. Close it! The cold is pouring out.';
}
I_('fridgeFood', 'Fridge Food', ['food', '#ff77a8', '#fff1e8'], ITEMS.fridgefood);

/* ===================== BASEMENT ===================== */
SCENES.basement = {
  name: 'Basement',
  dark: () => true,
  darkDesc: 'The basement is total, absolute darkness. It smells like concrete and old cardboard. You hear a slow drip... drip... somewhere.',
  desc: 'The basement: the water heater, the breaker panel, a sump pump in its pit, metal shelves, and a workbench.',
  draw: () => room({ wall: '#7a7a80', side: '#5a5a60', floor: '#6a6a70', ceil: '#3a3a40', tile: '#5a5a60' }) +
    R(54, 50, 40, 98, '#c8c0b0') + EL(74, 50, 20, 6, '#d8d0c0') + R(70, 134, 8, 8, C.red) + R(60, 120, 10, 4, '#888') + TX(58, 70, 'WATER', '#5a5a5a', 4) + TX(58, 78, 'HEATER', '#5a5a5a', 4) + R(76, 40, 4, 12, '#a8a8a8') +
    R(110, 50, 30, 44, '#a8a8b0') + R(113, 53, 24, 38, '#888890') + R(116, 56, 6, 10, flag('mainOff') ? '#333' : '#c84a4a') + TX(111, 46, 'BREAKERS', C.light, 3) +
    EL(124, 166, 18, 6, '#3a3a40') + R(118, 152, 12, 14, '#4a6a8a') + (S.act === 1 ? '' : '') +
    prop.shelf(156, 50, 56, 4) +
    R(222, 110, 56, 6, C.wood) + R(226, 116, 4, 36, C.bark) + R(270, 116, 4, 36, C.bark) + R(230, 100, 10, 10, '#888') + R(246, 104, 16, 6, '#666') +
    (S.act === 3 ? R(230, 160, 46, 22, '#3a5a8a') + TX(233, 173, 'WINTER', C.light, 4) + R(178, 148, 30, 34, '#e8e8e8') + CI(193, 165, 9, '#9ab') + CI(96, 31, 6, flag('mainShut') ? '#5a5a5a' : '#c84a4a') : '') +
    R(240, 22, 30, 80, '#5a4a3a') + LN(240, 22, 270, 102, '#3a2a1a', 2),
  objects: () => ({
    heater: { name: 'Water Heater', at: [52, 36, 46, 112],
      look: () => { learn('waterheater'); return flag('heaterDrained') ? 'The water heater, mostly drained.' : 'A 40-gallon gas water heater. Full of clean water from last night. There\'s a gas control knob on the front, and a drain valve near the bottom.'; },
      use: () => {
        learn('waterheater');
        if (flag('heaterDrained')) return 'You\'ve already drained most of it. Leave the rest.';
        if (!flag('heaterOff')) { set('heaterOff'); return 'Step one: you turn the gas control knob to OFF so it doesn\'t try to heat an empty tank. The water inside is still warm. Next: the drain valve, into a container.'; }
        return 'You need a container under the drain valve: a bucket or a pot.';
      },
      open: () => SCENES.basement.objects().heater.use(),
      with: { bucket: () => drainHeater(), pot: () => drainHeater(), jugs: () => drainHeater() },
    },
    breakers: { name: 'Breaker Panel', at: [108, 42, 34, 54],
      look: () => S.act === 4 ? breakerLook() : 'The breaker panel: a big MAIN switch and rows of circuit switches. With no grid power, nothing here does anything... until the power comes back.',
      use: () => S.act === 4 ? breakerUse() : (() => { set('mainOff'); learn('breaker'); return 'You switch the MAIN breaker OFF and unplug the computer and TV. When the power returns, it may come back with a surge. This way you can bring circuits back one at a time. You leave one lamp switched on upstairs so you\'ll know when it\'s back.'; })(),
      open: () => SCENES.basement.objects().breakers.use(),
    },
    sump: { name: 'Sump Pump', at: [104, 150, 40, 22],
      look: 'The sump pump sits in a pit, ready to pump out groundwater when it rains. It runs on electricity. No power plus a big storm means a flooded basement. A battery backup would help. Something to remember.',
      use: 'It\'s electric. Without power it\'s a very heavy paperweight.',
    },
    shelves: { name: 'Shelves', at: [154, 48, 60, 94],
      look: 'Metal shelves of old stuff: holiday decorations, paint cans, a box marked "GIFTS (RE-GIFT?)".',
      open: () => {
        if (flag('gotCrank')) return 'Paint, tinsel, and twelve years of tax returns.';
        set('gotCrank'); give('crankflash');
        return 'In the re-gift box, still in its packaging: a HAND-CRANK FLASHLIGHT. The best gift you never used.';
      },
      take: () => SCENES.basement.objects().shelves.open(),
    },
    bench: { name: 'Workbench', at: [220, 96, 60, 24],
      look: 'Dad\'s old workbench. Tools hanging on pegboard.',
      take: () => {
        if (flag('gotBench')) return 'Screwdrivers and sawdust. Nothing else you need.';
        set('gotBench'); give('wrench'); give('steelwool'); give('battery9v');
        return 'You take an adjustable wrench, a pad of fine steel wool, and a 9-volt battery from the drawer. Separately. Steel wool and 9-volts should never be stored together. You\'ll see why.';
      },
      open: () => SCENES.basement.objects().bench.take(),
    },
    winterbin: { name: 'Winter Bin', at: [228, 156, 50, 28], show: () => S.act === 3,
      look: 'The big plastic bin of winter clothes.', open: () => winterBin(), take: () => winterBin(),
    },
    mainvalve: { name: 'Main Water Valve', at: [86, 22, 20, 18], show: () => S.act === 3,
      look: () => flag('mainShut') ? 'The main water valve, shut tight.' : 'The main water shutoff valve, where the city line enters the house.',
      use: () => pipesUse(), with: { wrench: () => pipesUse() },
    },
    stairs: { name: 'Stairs Up', at: [238, 20, 36, 84], exit: 'kitchen', glow: false, look: 'The wooden stairs up to the kitchen.' },
  }),
  exits: [{ to: 'kitchen', label: 'Upstairs', dir: '↑' }],
};
function drainHeater() {
  if (!flag('heaterOff')) return 'Turn the heater\'s gas control OFF first, so it won\'t try to heat an empty tank and burn itself out.';
  if (!flag('hotTapOpen')) {
    set('triedDrain');
    return 'You open the drain valve. A few cups glug out... then it stops. There\'s a vacuum. Water can\'t flow out unless air can get in. (Hint: open a HOT water faucet upstairs.)';
  }
  set('heaterDrained');
  storeWater(20, 'waterheater');
  return 'You open the drain valve. Now that air can get in through the open hot tap, clean water pours out. Bucket after bucket, about 20 gallons, carried upstairs and covered. The first bit had some rusty sediment, so you let it settle. Hidden water: found!';
}

/* ===================== GARAGE ===================== */
SCENES.garage = {
  name: 'Garage',
  dark: () => !(flag('garageOpen') && sunUp()),
  darkDesc: 'The garage is black as a closed fist. It smells of gasoline and lawn clippings.',
  desc: () => flag('garageOpen') ? 'The garage, with the big door open to the driveway. Daylight shows the car, the generator, the shelves, and the camping bin.' : 'The garage: the car, the generator, shelves, and the camping bin. The big garage door is shut.',
  draw: () => {
    let s = room({ wall: '#8a8a7a', side: '#6a6a5a', floor: '#5a5a58', ceil: '#3a3a30', tile: '#4a4a48' });
    if (flag('garageOpen')) s += R(130, 30, 140, 118, '#000') + sky(130, 30, 140, 80, 'gsk') + R(130, 110, 140, 38, '#4a4a48');
    else { s += R(130, 30, 140, 118, '#c8c8b8'); for (let i = 0; i < 5; i++) s += R(130, 32 + i * 23, 140, 2, '#9a9a8a'); }
    s += R(130, 26, 140, 4, '#555') + R(196, 22, 4, 8, '#444');
    if (!flag('garageOpen')) s += LN(198, 30, 198, 62, C.red, 1) + R(195, 62, 6, 6, C.red);
    // car
    s += R(40, 120, 84, 26, '#2a5aa8') + PL('52,120 64,100 104,100 116,120', '#2a5aa8') + PL('58,118 68,104 86,104 86,118', '#a8d8ff') + PL('90,118 90,104 102,104 110,118', '#a8d8ff') + CI(58, 148, 9, '#111') + CI(106, 148, 9, '#111') + CI(58, 148, 4, '#888') + CI(106, 148, 4, '#888');
    if (!flag('genOut')) s += R(140, 130, 30, 20, C.red) + R(143, 124, 24, 8, '#333') + R(146, 152, 4, 4, '#111') + R(162, 152, 4, 4, '#111');
    s += prop.shelf(276, 60, 2, 0) + prop.box(220, 130, 40, 20, '#3a6a3a', 'CAMPING');
    s += R(190, 140, 24, 3, '#888') + CI(192, 146, 6, 'none', 'stroke="#222" stroke-width="2"') + CI(212, 146, 6, 'none', 'stroke="#222" stroke-width="2"');
    s += sideDoor('left', '#6a4a2a') + R(286, 80, 26, 70, '#6a5a3a') + R(288, 84, 22, 12, '#c8a0ff') + R(288, 100, 22, 12, '#e8e0c8') + R(288, 116, 22, 12, '#5aa8e8');
    return s;
  },
  objects: () => ({
    car: { name: 'Car', at: [38, 98, 90, 58],
      look: 'Your car, half a tank of gas. Gas is precious now: gas station pumps need electricity too. The car battery could charge a phone. The car radio could pick up news.',
      open: 'You open the car door. The dome light comes on! The car\'s battery is fine. Solar storms hit long power lines, not cars.',
      use: () => {
        if (!has('keys')) return 'The keys are on the hook in the kitchen.';
        return carUse();
      },
      with: { keys: () => carUse(), phone: () => 'With the engine off, you could drain the car battery. Use the power bank instead, or charge it while the engine runs OUTSIDE.' },
    },
    generator: { name: 'Generator', at: [138, 120, 34, 36], show: () => !flag('genOut'),
      look: () => { learn('generator'); return 'A portable gasoline generator, 3500 watts. Enough to run the fridge for a few hours. The label shouts in red: "DANGER: USING A GENERATOR INDOORS CAN KILL YOU IN MINUTES."'; },
      use: () => die('gengarage'),
      take: () => {
        if (!flag('garageOpen')) return 'You\'d need to get it OUTSIDE, which means opening the big garage door first.';
        set('genOut'); learn('generator');
        return 'You roll the generator down the driveway, well over 20 feet from the house, with the exhaust pointed at the street, away from every window and door. Now it can run safely out front.';
      },
      with: { matches: () => 'Generators don\'t need matches. They need to be OUTSIDE.' },
    },
    door: { name: () => flag('garageOpen') ? 'Open Garage Door' : 'Garage Door', at: [130, 30, 140, 116],
      look: () => flag('garageOpen') ? 'The garage door is up. Fresh air and daylight.' : 'The big garage door. The electric opener is dead.',
      open: () => flag('garageOpen') ? 'It\'s already open.' : 'You press the wall button. Nothing. The opener is electric. You heave at the door. It won\'t budge: it\'s locked to the opener\'s chain. There must be a manual way...',
      use: () => SCENES.garage.objects().door.open(),
    },
    cord: { name: 'Red Cord', at: [190, 30, 16, 42], show: () => !flag('garageOpen'),
      look: 'A red cord with a T-handle dangles from the opener rail. EMERGENCY RELEASE.',
      use: () => { set('garageOpen'); learn('garagedoor'); return 'You pull the red cord. CLUNK: the door disconnects from the motor. You lift it by hand (lift with your legs!) and it rolls up. Daylight and fresh air flood in.'; },
      take: () => SCENES.garage.objects().cord.use(), open: () => SCENES.garage.objects().cord.use(),
    },
    camping: { name: 'Camping Bin', at: [218, 126, 44, 26],
      look: 'The big green camping bin: tent, sleeping bags, a propane camp stove, a cooler, and water jugs.',
      open: () => {
        if (flag('campOpen')) return 'Tent, sleeping bags, the camp stove. The camp stove is for OUTSIDE.';
        set('campOpen'); give('jugs');
        return 'Tent, sleeping bags, a propane camp stove, a cooler, and two empty 5-gallon water jugs. You take the jugs. That\'s 10 gallons of possibility.';
      },
    },
    stove: { name: 'Camp Stove', at: [226, 120, 20, 8], show: () => flag('campOpen'),
      look: 'A two-burner propane camp stove. "FOR OUTDOOR USE ONLY," says the label.',
      use: () => die('campstove'),
    },
    shelves: { name: 'Shelves', at: [284, 78, 30, 74],
      look: 'Garage shelves: paint, fertilizer, a jug of lavender bleach, motor oil.',
      take: () => { if (flag('gotScent')) return 'Paint and motor oil.'; set('gotScent'); give('scentbleach'); return 'You grab the bleach. "LAVENDER BREEZE Splash-Less." Smells... aggressive.'; },
      open: () => SCENES.garage.objects().shelves.take(),
    },
    bike: { name: 'Bike', at: [184, 136, 34, 18], look: 'Your old bike, tires a little soft. When gas runs out, bikes still run on breakfast.' },
    kdoor: { name: 'Door to Kitchen', at: [6, 56, 30, 136], exit: 'kitchen', look: 'Back into the kitchen.' },
    drive: { name: 'Driveway', at: [150, 100, 100, 44], show: () => flag('garageOpen'), exit: 'front', look: 'The driveway, out to the street.' },
  }),
  exits: () => [{ to: 'kitchen', label: 'Kitchen', dir: '←' }].concat(flag('garageOpen') ? [{ to: 'front', label: 'Driveway', dir: '↑' }] : []),
};
function carUse() {
  if (!flag('garageOpen')) { die('cargarage'); return; }
  if (flag('news')) return 'You run the car for a few minutes in the open driveway... then turn it off. Gas is precious. Gas stations can\'t pump without power.';
  return radioNews('car');
}

/* ===================== BACKYARD ===================== */
SCENES.backyard = {
  name: 'Backyard',
  desc: () => flag('evening') ? 'The backyard at sunset. The grill waits. Dark houses all around, and a sky starting to glow again.' : 'The backyard: the grill, the rain barrel, the garden, the shed, and solar lights along the path.',
  tint: () => nightTint() + coldTint(),
  draw: () => {
    let s = sky(0, 0, 320, 130, 'bys');
    s += prop.house(20, 70, 70, 60, '#6a5a7a', '#3a2a4a') + prop.house(240, 76, 70, 54, '#5a6a7a', '#2a3a4a');
    s += R(0, 108, 320, 4, '#6a4a2a') + R(0, 104, 320, 2, '#6a4a2a');
    for (let i = 0; i < 30; i++) s += R(i * 11, 96, 3, 14, '#7a5a3a');
    s += prop.ground('#3e6b2f', '#5fa83a', 130);
    if (S.act !== 3) { s += R(30, 150, 70, 26, '#5a3a20'); for (let i = 0; i < 6; i++) s += R(36 + i * 11, 140, 3, 14, '#3a8a3a') + (S.act === 1 && !flag('gotTomato') ? CI(37 + i * 11, 146, 3, C.red) : ''); }
    s += R(118, 128, 24, 34, '#3a5a8a') + EL(130, 128, 12, 4, '#2a4a7a') + R(126, 144, 8, 3, '#888');
    s += R(170, 140, 36, 6, '#222') + R(166, 124, 44, 18, '#3a3a3a') + R(184, 146, 4, 22, '#333') + R(176, 166, 20, 3, '#333') + R(208, 150, 10, 18, '#e8e8e8');
    s += R(252, 112, 50, 50, '#7a5a3a') + PL('248,112 277,96 306,112', '#5a3a2a') + R(270, 136, 14, 26, '#4a2a1a') + R(281, 146, 2, 3, '#aaa');
    if (!flag('gotSolar') || S.act > 1) for (let i = 0; i < 3; i++) s += R(92 + i * 10, 172, 2, 12, '#555') + R(90 + i * 10, 168, 6, 4, isNight() ? '#fff8a0' : '#cfc8a0');
    s += EL(232, 182, 16, 5, '#4a4a4a') + R(222, 178, 20, 3, S.act === 3 ? '#666' : '#2a2a2a');
    if (S.act === 3) s += snowWood() + (flag('theoMissing') ? R(222, 94, 24, 18, '#5a3a20') + LN(222, 100, 246, 100, '#3a2a10', 1) + R(244, 166, 4, 3, '#b8c8dc') + R(262, 172, 4, 3, '#b8c8dc') + R(280, 168, 4, 3, '#b8c8dc') : '');
    s += snowfall();
    return s;
  },
  objects: () => S.act === 1 ? backyardObjects1() : (resolve(SCENES.backyard.actObjects) || {}),
  exits: () => S.act === 1 ? [{ to: 'kitchen', label: 'Kitchen', dir: '↓' }] : (resolve(SCENES.backyard.actExits) || []),
};
function backyardObjects1() {
  return {
    barrel: { name: 'Rain Barrel', at: [116, 122, 28, 42],
      look: () => { learn('rainwater'); return flag('barrelUsed') ? 'The rain barrel, empty now.' : 'A 50-gallon rain barrel, about a quarter full from last week\'s storm. Rainwater picks up dust and bird droppings from the roof. Fine for the garden and flushing. It must be treated before drinking.'; },
      use: () => 'You need a container.',
      with: { bucket: () => rainFill(), pot: () => rainFill(), jugs: () => rainFill() },
      talk: 'You say hi to the rain barrel. Your voice echoes inside. Spooky.',
    },
    grill: { name: 'Grill', at: [164, 120, 56, 50],
      look: () => { learn('co'); return 'A propane grill with a full tank. Outdoors, where it belongs. Grills make carbon monoxide; they must never be used inside, in a garage, or even on a covered porch.'; },
      use: () => grillUse(),
      with: { matches: () => grillUse('matches'), fridgeFood: () => grillUse('food'), beans: () => grillUse('beans') },
      take: () => die('grillinside'),
    },
    garden: { name: 'Garden', show: () => true, at: [28, 136, 76, 42],
      look: 'Your vegetable garden: tomatoes, zucchini, beans, and basil. Food that doesn\'t need a fridge, as long as it gets water.',
      take: () => { if (flag('gotTomato')) return 'You leave the green ones to ripen.'; set('gotTomato'); give('tomato'); return 'You pick a handful of ripe tomatoes.'; },
    },
    solar: { name: 'Solar Lights', at: [86, 164, 34, 22], show: () => !flag('gotSolar'),
      look: 'Three little solar garden lights along the path. They charge in the sun all day and glow all night. They\'re glowing right now.',
      take: () => { set('gotSolar'); give('solarlights'); learn('solar'); return 'You pull up the solar lights. Clever: yesterday\'s sunshine, bottled for tonight. They make great indoor night-lights in a blackout.'; },
    },
    shed: { name: 'Shed', at: [250, 94, 56, 70], look: 'The garden shed: rakes, a lawnmower, a wheelbarrow, bags of potting soil. Locked with a padlock whose combination nobody remembers. (Junie claims she knows it. She does not.)', open: 'Locked. The combination is lost to history.' },
    firepit: { name: 'Fire Pit', at: [214, 174, 36, 14], look: 'A small fire pit with old ashes and some leftover hardwood charcoal from the last s\'mores night.' },
    sky: { name: 'Sky', at: [0, 0, 320, 60], look: () => isNight() ? 'The aurora ripples overhead. Beautiful and terrifying.' : 'Bright blue. A perfectly normal-looking sky, over a not-normal world.' },
    door: { name: 'Back Door', at: [140, 176, 40, 24], exit: 'kitchen', look: 'Back inside.' },
  };
}
function rainFill() {
  if (flag('barrelUsed')) return 'The barrel is empty.';
  set('barrelUsed'); learn('rainwater');
  storeWater(5);
  return 'You collect about 5 gallons of rainwater and mark it "TREAT BEFORE DRINKING." For now it can wash dishes and flush toilets, which saves your clean water for drinking.';
}
function grillUse(w) {
  if (!flag('evening')) return 'It\'s not dinnertime yet. Priorities first: family, information, water.';
  if (flag('dinner')) return 'Dinner\'s done. The grill is cooling.';
  if (!flag('grillLit')) {
    if (w !== 'matches') return 'You turn on the gas and press the igniter. Click. Click. The old igniter is worn out. You\'ll need a flame. (Light it with something.)';
    set('grillLit');
    return 'You open the lid FIRST (so gas doesn\'t build up), turn on one burner, and hold a lit match to it. WHOOMP. Blue flames. Dinner can happen.';
  }
  if (w === 'food') { lose('fridgeFood'); return cookDinner('Grilled chicken, peppers, and corn: fridge food first, before it spoils. Junie declares it the best camping dinner ever.', 5); }
  if (w === 'beans') {
    if (!has('canopener')) return 'You need something to open the cans with. A manual can opener.';
    lose('beans'); return cookDinner('Warm beans in their cans, eaten with spoons under a strange sky. Theo calls it "apocalypse chic."', 2);
  }
  return 'The grill is hot. What will you cook? (Use food on the grill.)';
}
function cookDinner(text, mor) {
  set('dinner');
  stat('morale', mor);
  setTime(1, 20, 30);
  set('auroraNight');
  return `${text} As darkness falls, the aurora rises again, green and red. The whole family lies on the grass and watches. Grandma tells stories about Maria. Pepper falls asleep on Junie\'s feet. <b>Time for bed.</b> (Head up to your bed.)`;
}

/* ===================== FRONT YARD ===================== */
SCENES.front = {
  name: 'Front Yard',
  desc: () => sunUp() ? 'Your street. Every house is dark. Neighbors stand on porches with coffee mugs they can\'t refill, looking up and around.' : 'Your street under the aurora. Dark houses, dark streetlights. A few neighbors in bathrobes stand on their lawns, staring up.',
  tint: () => nightTint(),
  draw: () => {
    let s = sky(0, 0, 320, 120, 'fys');
    s += prop.house(20, 60, 90, 60, '#6a7a9a', '#3a3a5a') + R(96, 30, 2, 30, '#888') + R(86, 30, 22, 2, '#888') + R(90, 24, 14, 2, '#888');
    s += prop.house(210, 64, 90, 56, '#8a6a5a', '#4a3a3a');
    s += prop.ground('#4a7a3a', '#5fa83a', 120) + R(0, 160, 320, 40, '#3a3a40') + R(0, 178, 320, 2, '#d8c83a');
    s += R(150, 60, 4, 100, '#555') + R(144, 58, 16, 6, '#444');
    s += prop.tree(170, 104, 0.9);
    s += prop.person(62, 104, { k: 0.7, grey: true, shirt: '#8a8a5a', glasses: true, skin: '#e0b090' });
    if (!flag('okaforGone')) s += prop.person(250, 108, { k: 0.7, hair: '#1a1010', shirt: '#2bb5a0', skin: '#7a4a2a' }) + CI(240, 150, 7, 'none', 'stroke="#222" stroke-width="2"') + CI(272, 150, 7, 'none', 'stroke="#222" stroke-width="2"');
    if (flag('genOut')) s += R(110, 150, 30, 18, C.red) + R(113, 145, 24, 7, '#333') + (flag('genRun') ? `<g class="fumes">${CI(108, 146, 3, '#aaa', 'opacity=".5"')}${CI(104, 138, 4, '#aaa', 'opacity=".3"')}</g>` : '');
    return s;
  },
  objects: () => ({
    hollis: { name: 'Mr. Hollis', at: [54, 100, 40, 54],
      look: 'Mr. Hollis from next door, 78, retired electrician, ham radio nut. His roof bristles with antennas.',
      talk: () => hollisTalk1(),
    },
    okafor: { name: 'Mrs. Okafor', at: [234, 104, 50, 54], show: () => !flag('okaforGone'),
      look: 'Mrs. Okafor from across the street, a nurse, in scrubs, pumping up a bicycle tire.',
      talk: () => {
        set('okaforGone'); learn('neighbors'); community(1);
        return '"Morning! Hospital\'s on generators and they\'ll need every nurse," she says, tightening her helmet. "Cars still run, by the way, but gas stations can\'t pump without power, so I\'m biking. Do me a favor? Check on the older folks on the street. Heat and missed medicines hit them first." She pedals off.';
      },
    },
    antennas: { name: 'Antennas', at: [84, 20, 26, 44], look: 'Mr. Hollis\'s ham radio antennas: a tall vertical whip and a wire stretched to the oak tree.' },
    streetlight: { name: 'Streetlight', at: [142, 54, 20, 106], look: 'The streetlight is dark. So is every porch light, every window, every garage. The whole grid is down.' },
    oak: { name: 'Big Oak', at: [146, 74, 50, 70], look: () => flag('meeting') ? 'The big oak at the end of the driveway: your family\'s official meeting spot #1.' : 'The big oak tree at the end of your driveway. It\'s been here longer than the street has.' },
    generator: { name: 'Generator', at: [106, 142, 38, 30], show: () => flag('genOut'),
      look: 'The generator, 25 feet from the house, exhaust pointed at the street.',
      use: () => {
        if (flag('genRun')) return 'It\'s running. You let it power the fridge for a couple of hours, then shut it off to save gas.';
        set('genRun'); stat('food', 1); learn('generator'); learn('co');
        return 'You yank the cord. VRRRRMMM. Outdoors, far from windows, exhaust toward the street. You run a heavy outdoor extension cord to the fridge for two hours, enough to cool it back down. Then you shut it off. Gas is limited.';
      },
    },
    sky: { name: 'Sky', at: [0, 0, 320, 40], look: () => isNight() ? 'Curtains of green and red light rippling across the whole sky. Mr. Hollis is filming it on an old camcorder.' : 'The sky has faded to normal blue. You almost miss the weirdness.' },
    door: { name: 'Front Door', at: [56, 98, 18, 24], exit: 'living', look: 'Your front door.' },
  }),
  exits: () => [{ to: 'living', label: 'Inside', dir: '↓' }].concat(flag('garageOpen') ? [{ to: 'garage', label: 'Garage', dir: '←' }] : []),
};
function hollisTalk1() {
  ask('"Quite a show, eh?" Mr. Hollis points at the sky. "Forty years I\'ve been a ham radio operator. Never seen anything like it this far south."', [
    { t: '"What is it?"', fn: () => { learn('aurora'); return '"Aurora. Solar storm. A big one: a coronal mass ejection, I\'d bet my antennas on it. All the long power lines act like antennas for the storm current. My radios? Unplugged and fine. The grid? Not fine."'; } },
    { t: '"Is your radio working?"', fn: () => { learn('ham'); return '"Radios are fine, but I\'ve got no power to run the big one. Need a 12-volt battery and a way to charge it. When I get her running, I can reach the county emergency net. Ham operators are the backup for the backup."'; } },
    { t: '"Do you need anything? Water? Help?"', fn: () => { learn('neighbors'); community(1); set('askedHollis'); return 'He blinks, touched. "Kind of you. I\'m alright for today. I filled the tub as soon as the power blinked. Old habits. But check in on me if it gets hot, would you? I\'m not as tough as I look." That\'s a promise.'; } },
  ]);
}

/* ===================== EVENTS ===================== */
EV('sunrise', 1, () => S.day === 1 && hour() >= 6.5 && !flag('evening'), () => {
  say('<span class="up">The sun climbs over the rooftops. Daylight pours in through every window. The strange colors fade from the sky. Rooms with windows are bright now.</span>');
});
EV('pressure1', 1, () => S.moves >= 34 && !flag('evening'), () => { say('<span class="down">Somewhere in the walls, a pipe knocks and groans. The water pressure is dropping. The city pumps must be failing.</span>'); learn('citywater'); });
EV('pressure2', 1, () => S.moves >= 50 && !flag('evening'), () => { say('<span class="down">You hear the kitchen tap cough and sputter. Water pressure is almost gone.</span>'); });
EV('dry', 1, () => S.moves >= 62 || flag('evening'), () => { set('dry'); say('<span class="down">The pipes give one last gurgle. The taps are DRY. Whatever water you saved is what you have.</span>'); });
EV('hotTapAuto', 1, () => flag('triedDrain') && S.scene === 'kitchen' && !flag('hotTapOpen'), () => {
  say('You remember the water heater: it needs air to get in. You open the HOT tap at the kitchen sink and leave it open.'); set('hotTapOpen');
});
EV('hotTapBath', 1, () => flag('triedDrain') && S.scene === 'bathroom' && !flag('hotTapOpen'), () => {
  say('You open the HOT tap at the bathroom sink and leave it open, so air can flow into the water heater\'s pipes.'); set('hotTapOpen');
});

/* ===================== DEATHS ===================== */
D_('gasboom', 'KA-WHOOMP',
  'The match flares. For one bright instant you see the whole kitchen clearly. Then the gas cloud ignites. Your family will tell stories about your eyebrows, and about the rest of you, for a long, long time.',
  'Natural gas is odorless; utilities add a rotten-egg smell so you\'ll notice leaks. If you smell gas, NO flames or sparks. Turn off an obvious source (like a burner knob), ventilate, and if the smell is strong, get out and call the gas company from outside.',
  ['gas']);
D_('gengarage', 'The Quiet Hum',
  'The generator roars to life. The fridge hums! Lights! You feel like a genius. Then a headache. Then dizziness. You sit down to rest for just a moment... The garage fills with a gas you can\'t see, smell, or taste.',
  'Generators produce carbon monoxide (CO). NEVER run one indoors, in a garage, or in a basement, even with the door open. Keep it at least 20 feet from the house with the exhaust pointed away from windows and doors. CO poisoning feels like the flu, and sleeping people can die without waking.',
  ['co', 'generator']);
D_('cargarage', 'Engine Trouble',
  'The engine purrs. The radio comes on. You lean back to listen to the news... in a closed garage. Exhaust curls around you. The announcer\'s voice gets farther and farther away.',
  'Never run a car in a garage, even with the garage door open. Car exhaust is full of carbon monoxide. Open the garage (red emergency-release cord!) and back the car out first, or just turn the key to "accessory" to run the radio without the engine.',
  ['co']);
D_('campstove', 'Indoor Camping',
  'You light the camp stove right there in the garage to make coffee. Cozy! The flame burns blue. Carbon monoxide quietly fills the closed room.',
  'Camp stoves, grills, and heaters that burn fuel make carbon monoxide. "Outdoor use only" means OUTDOORS, never in garages, tents, or houses.',
  ['co']);
D_('grillinside', 'Dinner Is Served (To You, Forever)',
  'You decide it\'s too buggy outside and drag the grill into the kitchen. Dinner smells amazing. Everyone gets sleepy after eating... very, very sleepy.',
  'Grills, charcoal, and camp stoves are for OUTSIDE ONLY. Carbon monoxide from indoor grilling kills families every year during blackouts. A breeze through an open window is NOT enough ventilation.',
  ['co']);

/* ===================== ACT CONFIG ===================== */
ACTS[1] = {
  title: 'THE DARK MORNING',
  tagline: 'Day 1. Late August. The power is out, and the sky is on fire.',
  waterNeed: 12,
  goals: [
    { t: 'Find a light (or wait for the sun)', done: () => lightOn() || sunUp() },
    { t: 'Put on shoes', done: () => !!flag('shoes') },
    { t: 'Wake Theo and comfort Junie', done: () => !!(flag('theoAwake') && flag('junieOk')) },
    { t: 'Find out what happened', done: () => !!flag('news') },
    { t: 'Track down that rotten-egg smell', done: () => !!flag('gasClear') },
    { t: 'Store at least 12 gallons of water', done: () => S.stats.water >= 12 },
    { t: 'Hold a family meeting and make a plan', done: () => !!flag('meeting') },
    { t: 'Cook dinner safely', done: () => !!flag('dinner') },
    { t: 'Check on a neighbor', done: () => !!(flag('okaforGone') || flag('askedHollis')), optional: true },
    { t: 'Get the generator running safely', done: () => !!flag('genRun'), optional: true },
  ],
  hint: () => {
    if (!lightOn() && !sunUp()) return '"Your flashlight needs batteries, mija. Where else in this house are there AA batteries? Something we don\'t need anymore..."';
    if (!flag('news')) return '"Wind my radio. It\'s in my suitcase. Ask me first, I\'m a lady."';
    if (S.stats.water < 12) return '"Water! The taps are dying. Pots, buckets, jugs, the tub. And remember: the water heater holds a whole tank, if you let air in from a hot faucet."';
    if (!flag('gasClear')) return '"That smell in the kitchen is gas. Turn off what\'s leaking, then open a window. No flames!"';
    if (!flag('meeting')) return '"Gather everyone. Talk to me when everybody is awake and we know what happened."';
    if (!flag('dinner')) return '"Light the grill OUTSIDE. The old igniter is broken, so bring matches. Fridge food first."';
    return '"Bed, mija. Tomorrow is another day."';
  },
  start: () => {
    setTime(1, 5, 12);
    set('gasOn');
    S.stats = { water: 0, food: 6, health: 100, morale: 55 };
    go('bedroom');
  },
};

function endAct1() {
  const w = S.stats.water;
  const days = Math.floor(w / 4);
  sfx('act');
  const rows = [
    ['WATER STORED', `${fmtN(w)} gal = ${days} day${days === 1 ? '' : 's'}`],
    ['FIELD GUIDE', `${S.guide.length} pages`],
    ['MORALE', Math.round(S.stats.morale)],
    ['NEIGHBORS', S.community > 0 ? 'Checked on' : 'Not yet'],
  ];
  let after;
  if (days >= 5) after = 'Your stored water carried you through the first week while others scrambled. You even shared some with the Garcias down the street.';
  else if (days >= 3) after = 'Your stored water lasted the first few days, until the county set up a water truck at the church. You drank carefully.';
  else after = 'Your water ran out by Day 2. You waited in the sun for hours at the county water truck. Junie got a nasty stomach bug from water you didn\'t treat well enough.';
  card({
    eyebrow: 'END OF ACT I',
    title: 'The First Night',
    body: `<p>You fall asleep to the sound of crickets and nothing else. No hum, no traffic, no buzz. Just a family breathing in the dark.</p>
      <div class="tally">${rows.map(([a, b]) => `<div><b>${a}</b>${b}</div>`).join('')}</div>
      <p>${after}</p>
      <p>The days stack up. The power doesn't come back. The radio says crews are working, but big transformers take months to replace. And the weather is turning brutal...</p>`,
    button: 'BEGIN ACT II',
    next: () => {
      if (days < 3) { S.stats.health = clamp(S.stats.health - 15, 0, 100); S.flags.juneSick = true; }
      if (days >= 5) S.community += 1;
      startAct(2);
    },
  });
}
