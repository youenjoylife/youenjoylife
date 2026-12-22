/* Plays chapter one by touch on an emulated iPhone 13, from the title card into the first steps of chapter two: wakes in
   the dark under roots and gets out (the first puzzle), looks round with a finger drag, walks by tapping, touches the
   mark, sets the top stone back on the little cairn, finds something dry after the rain and folds two held things
   together, reads the signs, finds where the doe went, gets through the gate latched twice, finds dry wood and the
   hidden drill, makes the fire, learns three woods, gives the fire pine for
   the night, sits still for the fox and shares the bread, sleeps under the pines, takes the boots off (or not), sees
   loose goats and someone else's smoke far off, puts away the take-it-outside card, and goes on into chapter two, where
   the first person is met at the gate. Fails on any console error, page error or failed request, on two prompts shown
   at once, on more than three choices, on any founder seen in chapter one, if the loud mind never speaks, or if the fox
   that was fed does not follow into chapter two, or if the compass is not there in chapter one (or wanders there).
   Prints how long chapter one takes a player (DESIGN.md: about ten minutes; W3D_REAL=1 for a true clock). Screenshots go to SHOTS/ch1v2 (outside the repo).
     node homestead/world3d/tests/play.js
     W3D_Q=3            pin the quality level (0..3); W3D_Q=auto lets the page scale itself
     W3D_SPEED=3        how fast the world's clock runs (software rendering is slow)
     W3D_RM=1           ask for reduced motion
     W3D_SHOTS=/dir     where to save screenshots
     W3D_REAL=1         the world's clock at its own speed and no pictures: prints how long chapter one takes a player
                        who does not dawdle (the clock, plus the time the hand takes to write each line and the reading
                        after it, as on a phone; DESIGN.md: about ten minutes)
   The driver itself is play() in tests/lib.js, shared with every chapter's test. */
const { launch, open, play, begin, shot, sleep, close, SHOTS } = require('./lib.js');
const DIR = SHOTS + '/ch1v2';
/* the moments worth a picture: a step id, and how long to let it settle first */
const PICS = { wake: 2500, look: 2500, carve: 1200, edge: 1500, cairn: 2500, tinder: 2000, fold: 1500, tracks: 2000, twig: 1500, mgate: 2000, trail2: 3000, wood: 1500, flat: 2000, drill1: 1500, wind: 2500, woods: 3000, dusk: 7000,
  night: 3000, sit: 2000, still: 3000, fox: 6000, foxGo: 4000, bed: 2500, dawn: 3500, boots: 4000, smokeFar: 5000, quiet: 3000, card: 1, last: 1200,
  b_bells: 3000, b_tamsin: 2500, b_gate: 2500, b_back: 2500, b_leave: 2500 };
/* the choices: pine for the night (a cold grey ring at dawn), share the bread (the fox follows), sleep under the pines (the doe at first light) */
const CHOOSE = { night: 1, fox: 2, bed: 1, boots: 0, b_tamsin: 2 };
(async () => {
  const browser = await launch(), page = await open(browser, ''), errors = page.errors;
  const fail = async msg => { await shot(page, 'zz_fail', DIR); throw new Error(msg + '\n' + errors.join('\n')); };
  await sleep(2400); await shot(page, 'title', DIR);
  await begin(page);
  await page.waitForFunction(() => window.__w3d.stepId == 'lying', null, { timeout: 20000 });
  await sleep(1200); await shot(page, 'waking', DIR); await sleep(2500); await shot(page, 'waking2', DIR);
  /* the first tap must wake the sound: the audio context has to be running, and the mute choice has to be remembered */
  const snd = await page.evaluate(() => window.__w3d.audio); console.log('audio after the first tap:', snd);
  if (snd != 'running') await fail('the audio context is not running after the first tap: ' + snd);

  const comp = { 1: 0, 2: 0 }; let wander = 0;
  const seenCh1 = new Set(), trail = [], C0 = await page.evaluate(() => window.__w3d.clock); let mind = 0, T1 = 0, lastId = ''; const beats = [];
  const minutes = c => ((c.t - C0.t) + (c.read - C0.read) - 0.26 * (c.lines - C0.lines)) / 60;
  const r = await play(page, { choose: CHOOSE, pics: process.env.W3D_REAL ? {} : PICS, shots: DIR, until: w => { if (!T1 && w.id == 'card') T1 = w.clock; if (process.env.W3D_REAL && w.ch == 1 && w.id != lastId) { lastId = w.id; beats.push(minutes(w.clock).toFixed(1) + ' ' + w.id); } return w.id == 'b_slope' || (process.env.W3D_REAL && w.id == 'card'); }, each: w => {
    if (w.ch == 1) { w.fv.forEach(id => seenCh1.add(id)); mind = Math.max(mind, w.mind); }
    if (w.ch <= 2 && !w.page) comp[w.ch] = Math.max(comp[w.ch], w.shed.compass); if (w.ch == 1) wander = Math.max(wander, Math.abs(w.shed.wander));
    if (w.ch == 2 && w.trail && w.trail.on) trail.push(w.trail.d);
  } });
  if (T1) console.log(`chapter one, waking to the card, as a player has it: ${minutes(T1).toFixed(1)} min` + (process.env.W3D_REAL ? '' : ' (the clock ran fast: set W3D_REAL=1)'));
  if (process.env.W3D_REAL) { console.log('minute by minute:', beats.join(' | ')); await browser.close(); close(); return; }
  await sleep(2500); await shot(page, 'ch2_slope', DIR);
  const end = await page.evaluate(() => ({ asked: window.__w3d.asked, signs: window.__w3d.signs, flags: window.__w3d.flags, founders: window.__w3d.founders, mind: window.__w3d.mind, body: document.body.innerText }));
  console.log('order:', r.order.join(' '));
  console.log('choices:', r.choices.map(c => c.join(': ')).join(' | '));
  console.log('signs:', end.signs.join(' ')); console.log('questions:', end.asked.join(' ')); console.log('lowest fps (software rendering):', r.minFps.toFixed(1), ' most draw calls:', r.maxCalls);
  console.log('loud mind, thoughts in chapter one:', mind, ' fox seen following in chapter two:', trail.length, 'times, at', trail.slice(0, 6).join(' '), 'm');
  for (const s of ['w_tracks', 'w_twig', 'w_wind', 'w_woods', 'w_dusk', 'w_smoke', 'w_still', 'w_water']) if (!end.signs.includes(s)) throw new Error('sign not read: ' + s);
  if (end.asked.length < 6) throw new Error('expected at least six questions asked, got ' + end.asked.join(' '));
  if (seenCh1.size) throw new Error('a founder was seen in chapter one: ' + [...seenCh1].join(' '));
  if (!end.flags.ch1) throw new Error('the last step did not set ch1');
  if (!end.flags.pineNight || !end.flags.out_ || !end.flags.foxFed || !end.flags.sleptPines || !end.flags.a_apple) throw new Error('the choices were not kept: ' + JSON.stringify(end.flags));
  if (!end.flags.latched || !end.flags.gone || !end.flags.shed_control) throw new Error('Tamsin was not met at the start of chapter two: ' + JSON.stringify(end.flags));
  const order = r.order.join(' ');
  if (!/foxGo.*bed.*dawn.*boots.*smokeFar.*card.*last.*b_bells.*b_tamsin.*b_gate/.test(order)) throw new Error('chapter one did not run in its order: ' + order);
  if (mind < 1) throw new Error('the loud mind never spoke in chapter one');
  console.log('compass in chapter one:', comp[1].toFixed(2), ' its needle off true by at most', wander, 'degrees');
  if (comp[1] < 0.5) throw new Error('the compass was not shown in chapter one');
  if (wander > 0.5) throw new Error('the compass needle wandered in chapter one');
  if (!trail.length) throw new Error('the fox that was fed did not follow into chapter two');
  if (!end.founders.some(f => f.id == 'tamsin')) throw new Error('Tamsin is not a founder');
  if (/[\u2013\u2014]/.test(end.body)) throw new Error('a dash on the page');
  if (errors.length) throw new Error(errors.join('\n'));
  await browser.close(); close();
  console.log('PASS: chapter one played by touch, alone, from waking to the card; the fed fox followed into chapter two, where Tamsin was met; no console errors');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
