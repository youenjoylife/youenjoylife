/* AFTERGLOW — item, combo and death helpers + items shared across acts */

function I_(id, name, ic, p = {}) {
  const it = Object.assign({ icon: ic }, p);
  if (typeof name === 'function') Object.defineProperty(it, 'name', { get: name, enumerable: true });
  else it.name = name;
  ITEMS[id] = it;
}
function CB(a, b, fn) { COMBOS[[a, b].sort().join('+')] = fn; }
function D_(id, title, text, lesson, guide = []) { DEATHS[id] = { title, text, lesson, guide }; }
function EV(id, act, when, fn) { EVENTS.push({ id, act, when, fn }); }
function nightTint() { return isNight() ? R(0, 0, 320, 200, '#0a0830', 'opacity=".5"') + R(0, 0, 320, 200, '#38ff9c', 'opacity=".05"') : ''; }
function coldTint() { return S.act === 3 && !flag('fireLit') ? R(0, 0, 320, 200, '#9ac8ff', 'opacity=".12"') : ''; }

D_('worn', 'Running on Empty',
  'Your body finally sits down and refuses to get back up. Too many bumps, too little water, too little rest.',
  'Survival is a long game. Small injuries, dehydration, and exhaustion add up. Rest, drink, eat, and treat every small cut. Pace yourself like it\'s a marathon, because it is.');

/* ---------- light sources & basics ---------- */
I_('phone', 'Phone', ['phone', '#3a8ac8'], {
  look: () => flag('phoneSaved') ? 'Your phone, in airplane mode and low-power mode. 3%. No signal. It\'s now a very expensive flashlight you shouldn\'t use.' : 'Your phone. 3% battery. No signal, no Wi-Fi. The last notification says "Severe Geomagnetic Storm Watch," from yesterday. You swiped it away.',
  use: () => {
    if (flag('phoneSaved')) return 'Your phone has no signal. Every second the screen is on costs battery you may need later.';
    set('phoneSaved'); learn('phone');
    return 'No bars. The phone is burning battery searching for a tower that isn\'t there. You switch on airplane mode and low-power mode. 3% might have to last a while.';
  },
  hit: 'You consider throwing your phone across the room. You remember it holds every photo of your kids. You don\'t.',
  talk: '"Hey phone, what\'s happening?" The phone says nothing. For once.',
});

I_('flashlight', () => flag('flBatt') ? 'Flashlight' : 'Flashlight (empty)', ['light', '#c8c8c8', '#888'], {
  look: () => flag('flBatt') ? 'A sturdy aluminum flashlight with two AA batteries in it.' : 'A good flashlight. You click it. Nothing. You shake it. Nothing rattles. The battery compartment is empty. Someone borrowed the batteries. Someone always borrows the batteries.',
  use: () => {
    if (!flag('flBatt')) return 'Click. Nothing. It needs two AA batteries.';
    if (S.light === 'flashlight' && lightOn()) { S.light = null; return 'You switch off the flashlight to save the batteries.'; }
    if (S.charge.flashlight === undefined) S.charge.flashlight = 45;
    if (S.charge.flashlight <= 0) return 'The batteries are dead.';
    S.light = 'flashlight';
    return 'Click. A beautiful beam of white light. You could cry. You don\'t, because Junie is watching.';
  },
});
I_('batteries', 'AA Batteries', ['battery', '#e8c83a', '#8a6a1a'], { look: 'Two AA batteries, borrowed from the TV remote. The TV is useless now anyway.' });
CB('flashlight', 'batteries', () => {
  lose('batteries'); set('flBatt'); S.charge.flashlight = 45; S.light = 'flashlight';
  learn('candles');
  return 'You slide the AAs into the flashlight. Click. LIGHT. (Flashlights beat candles: no flame, no fire risk.)';
});
I_('glowstick', 'Glow Stick', ['stick', '#38ff9c'], {
  look: () => flag('glowCracked') ? 'Junie\'s glow stick, glowing a soft alien green. It can\'t be switched off.' : 'Junie\'s glow stick from the county fair. Bend it to crack the vial inside and it glows for hours.',
  use: () => {
    if (flag('glowCracked')) { S.light = 'glowstick'; return S.charge.glowstick > 0 ? 'You hold up the glow stick.' : 'It\'s faded out.'; }
    set('glowCracked'); S.charge.glowstick = 30; S.light = 'glowstick';
    return 'SNAP. You shake it and the glow stick blooms bright green. A chemical reaction makes light with no heat and no flame. It\'s perfect around gas or kids.';
  },
});
I_('solarlights', 'Solar Garden Lights', ['light', '#e8e090', '#5a5a5a'], {
  look: 'Three solar garden lights pulled from the yard. They soaked up yesterday\'s sunshine and will glow for hours. Clever.',
  use: () => {
    if (S.charge.solarlights === undefined) S.charge.solarlights = 35;
    if (S.charge.solarlights <= 0) return 'They\'ve used up yesterday\'s sunshine. They\'ll recharge outside tomorrow.';
    S.light = 'solarlights';
    learn('solar');
    return 'You hold up the bundle of solar lights. A soft glow, free of charge. Yesterday\'s sunlight, saved for tonight.';
  },
});
I_('crankflash', 'Crank Flashlight', ['light', '#ffa300', '#8a4a00'], {
  look: 'A hand-crank flashlight, still in its box from a long-ago holiday gift. Crank it and a little generator inside charges it. No batteries required, ever.',
  use: () => {
    S.charge.crankflash = Math.min(40, (S.charge.crankflash || 0) + 20);
    S.light = 'crankflash';
    return 'Whirrrrr. You crank the handle for a minute. Your arm burns a little. The light glows bright. Muscle power, turned into light.';
  },
});
I_('candle', () => flag('candleLit') ? 'Lit Candle' : 'Candle', ['candle', '#f0e8d0'], {
  look: () => flag('candleLit') ? 'A lit candle, flickering. Real fire. Keep it away from curtains, kids, pets, and anything that smells like gas.' : 'A plain white emergency candle.',
  use: () => flag('candleLit') ? (S.light = 'candle', 'You hold up the candle carefully.') : 'You need something to light it with.',
  onEmpty: () => { set('candleLit', false); },
});
I_('matches', 'Matches', ['match', '#c84a2a', '#8a2a1a'], {
  look: 'A box of kitchen matches. About 30 left. Matches are precious now. Every one counts.',
  use: () => {
    if (S.scene === 'kitchen' && gasDanger()) { die('gasboom'); return; }
    return 'You strike a match. A tiny bright flame. You let it burn down and blow it out. Probably shouldn\'t waste those. Try using them ON something.';
  },
});
CB('candle', 'matches', () => {
  if (S.scene === 'kitchen' && gasDanger()) { die('gasboom'); return; }
  set('candleLit'); S.charge.candle = 40; S.light = 'candle';
  learn('candles');
  return 'You light the candle. Warm, flickering light. Grandma\'s voice in your head: "Never leave a flame alone, mija." Flashlights are safer, but this works.';
});
I_('shoes', 'Sneakers', ['shoe', '#e8e8e8', '#c84a4a'], {
  look: 'Your old sneakers. Sturdy soles.',
  self: () => { lose('shoes'); set('shoes'); learn('shoes'); return 'You lace up your sneakers. Broken glass, nails, and debris don\'t care how brave you are. Shoes on.'; },
  use: () => { lose('shoes'); set('shoes'); learn('shoes'); return 'You lace up your sneakers. Broken glass, nails, and debris don\'t care how brave you are. Shoes on.'; },
});
I_('firstaid', 'First Aid Kit', ['box', '#e8e8e8', '#c83a3a'], {
  look: 'A red-cross first aid kit: bandages, gauze, tape, antiseptic, pain relievers, tweezers, a whistle, and a crinkly emergency blanket.',
  open: () => { give('whistle'); give('spaceblanket'); learn('firstaid'); return 'You take out the whistle and the folded emergency blanket so they\'re easy to grab.'; },
  self: () => { if (S.stats.health >= 95) return 'You\'re not hurt badly enough to need it. Save the supplies.'; stat('health', 10); return 'You clean and bandage your scrapes. A small cut can become a big infection when there\'s no doctor down the street.'; },
});
I_('whistle', 'Whistle', ['whistle', '#ffa300', '#8a4a00'], {
  look: 'A loud plastic safety whistle. Three blasts means "HELP" anywhere in the world.',
  use: () => { learn('whistle'); return 'FWEET FWEET FWEET. Three sharp blasts. Pepper barks back, three times, which is either a coincidence or proof that Pepper is a genius.'; },
});
I_('spaceblanket', 'Emergency Blanket', ['blanket', '#d8d8e0', '#ffcc00'], {
  look: 'A crinkly silver "space blanket." It reflects up to about 90% of your body heat back at you. It weighs almost nothing.',
});
I_('magnifier', 'Magnifying Glass', ['glass', '#a8d8ff', '#8a5a2a'], {
  look: 'Junie\'s detective magnifying glass. In strong sunlight it can focus a dot hot enough to light tinder.',
});
I_('radio', 'Crank Radio', ['radio', '#c83a2a'], {
  look: 'Grandma Rosa\'s emergency radio: hand crank, a little solar panel, AM/FM and NOAA weather bands. She says it has survived three hurricanes and one ex-husband.',
  use: () => radioUse(),
  talk: () => radioUse(),
});
I_('powerbank', 'Power Bank', ['battery', '#3a3a3a', '#38ff9c'], {
  look: () => flag('pbUsed') ? 'Theo\'s power bank. Empty now.' : 'Theo\'s power bank. Its lights show half charged. Enough to refill a phone once.',
});
CB('phone', 'powerbank', () => {
  if (flag('pbUsed')) return 'The power bank is empty.';
  set('pbUsed'); set('phoneCharged');
  return 'You plug in your phone. 3%... 20%... 60%. Still no signal, but now it can work as a camera, a clock, and a (last-resort) flashlight. Theo grumbles that you owe him.';
});
I_('canopener', 'Can Opener', ['tool', '#c8c8c8', '#c84a4a'], { look: 'A manual can opener. Not glamorous. Absolutely essential. Electric can openers are now very sad paperweights.' });
I_('bleach', 'Unscented Bleach', ['bottle', '#e8f0ff', '#3a6ab8'], { look: 'A jug of regular, unscented household bleach, 6% sodium hypochlorite. The label says nothing about scents or "splash-less." That matters: this is the kind you can use to disinfect drinking water.' });
I_('scentbleach', 'Lavender Bleach', ['bottle', '#d8b8ff', '#8a4ab8'], { look: '"LAVENDER BREEZE Splash-Less Bleach." It smells like a spa that is lying to you. Scented and splash-less bleaches contain additives. They are NOT for drinking water.' });
I_('pot', 'Cooking Pot', ['pot', '#a8a8b0', '#5a5a60'], { look: 'A big stainless steel stockpot. Holds about a gallon and a half.' });
I_('bucket', 'Bucket', ['pot', '#e86a2a', '#8a3a1a'], { look: 'A 3-gallon plastic bucket from under the sink.' });
I_('jugs', 'Water Jugs', ['jug', '#6ab0e8', '#1d6fb8'], { look: 'Two empty 5-gallon water jugs from the camping bin. 10 gallons of potential.' });
I_('plug', 'Bath Plug', ['key', '#c8c8c8'], { look: 'The bathtub plug, with a little chain. Junie had been using it as an anchor for her bath-toy pirate ship.' });
I_('keys', 'Car Keys', ['key', '#e8c83a'], { look: 'The car keys, from the hook by the back door.' });
I_('map', 'Paper Map', ['paper', '#f0e8c8', '#5a8a5a'], { look: 'A folded paper map of the county. No battery, no signal, no problem. It shows your street, the creek north of the park, the woods behind it, and Lincoln Elementary.' });
I_('beans', 'Canned Beans', ['can', '#c84a2a', '#e8c83a'], { look: 'Three cans of black beans. Protein, fiber, and long shelf life. Also a great trade item.' });
I_('fridgefood', 'Fridge Food', ['food', '#ff77a8', '#fff1e8'], { look: 'Chicken, peppers, and corn from the fridge. Perishable, so it should be eaten first, tonight, before it spoils.' });
I_('wrench', 'Wrench', ['tool', '#a8a8b0', '#5a5a60'], { look: 'An adjustable wrench. Lefty-loosey, righty-tighty.' });
I_('steelwool', 'Steel Wool', ['cloth', '#b8b8c0', '#8a8a90'], { look: 'A pad of fine (#0000) steel wool. Strangely, it\'s also a fire starter.' });
I_('battery9v', '9-Volt Battery', ['battery', '#3a3a3a', '#c8c8c8'], { look: 'A 9-volt battery. Both terminals are on top. Touch them to steel wool and...' });
CB('battery9v', 'steelwool', () => 'You touch the 9-volt to the steel wool. The fine strands glow orange and crackle! A real spark. You pinch it out. Better to save this for when you have tinder ready.');
I_('tomato', 'Tomatoes', ['food', '#ff004d', '#3a8a3a'], {
  look: 'Ripe tomatoes from the garden. Real food, grown in your own yard.',
  self: () => { lose('tomato'); stat('morale', 3); return 'You eat a sun-warm tomato. It tastes like summer and normal life.'; },
});

function radioUse() {
  if (S.act !== 1) return 'Grandma\'s radio crackles with the county net: crews are working, stay safe, check on neighbors.';
  if (!flag('radioCranked')) {
    set('radioCranked');
    return 'You crank the handle. Whirr-whirr-whirr. The dial glows amber. Now: which band? (Use the radio again to tune it.)';
  }
  ask('Grandma\'s radio is charged. Which band do you try?', [
    { t: 'FM: the local music station', fn: () => { inc('radioTries'); return 'FM: Static. Just hiss. The local stations must be off the air, or their towers lost power.'; } },
    { t: 'WX: the NOAA weather band', fn: () => { inc('radioTries'); return 'WX: A robot voice reads a loop: "...Space Weather Prediction Center... G5 extreme geomagnetic storm in progress... widespread power grid problems possible..." Then it cuts out. Something big is happening.'; } },
    { t: 'AM: scan the dial for a distant station', fn: () => radioNews('radio') },
  ]);
}
function radioNews(src) {
  set('news');
  learn('aurora'); learn('solarstorm'); learn('radio');
  stat('morale', 5);
  return `${src === 'car' ? 'The car radio' : 'AM'} catches a far-off station loud and clear. At night, AM signals bounce off the ionosphere and travel hundreds of miles. A tired announcer: <i>"...repeat: an extreme solar storm overnight has damaged high-voltage transformers across the region. Officials warn power may be out for <b>weeks or longer</b>. Residents should conserve water, <b>fill clean containers now</b> while water pressure lasts, keep refrigerators closed, and check on elderly neighbors. Never run generators indoors..."</i> So that's what the sky was.`;
}
