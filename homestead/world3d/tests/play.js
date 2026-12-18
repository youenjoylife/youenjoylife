/* Plays all of chapter one by touch on an emulated iPhone 13, from the title card to the empty gate: wakes in the woods,
   looks round with a finger drag, walks by tapping, touches the mark, carries a stone to the little cairn, folds two
   held things together, reads the signs, makes the fire, sits still for the fox, chooses where to sleep, takes the boots
   off (or not), and goes down to the bells. Fails on any console error, page error or failed request, on two prompts
   shown at once, and on more than three choices. Screenshots go to SHOTS (outside the repo by default).
     node homestead/world3d/tests/play.js
     W3D_Q=3            pin the quality level (0..3); W3D_Q=auto lets the page scale itself
     W3D_PICK=0|1|2     which choice to take where there is one (the third falls back to the last). Default 0.
     W3D_SPEED=3        how fast the world's clock runs (software rendering is slow)
     W3D_RM=1           ask for reduced motion
     W3D_SHOTS=/dir     where to save screenshots
   The driver itself is play() in tests/lib.js, shared with every chapter's test. */
const { launch, open, play, begin, shot, sleep, close, SHOTS } = require('./lib.js');
const PICK = +(process.env.W3D_PICK || 0), DIR = SHOTS + '/play';
const BUILT = require('fs').readFileSync(require('path').join(__dirname, '../regions/built.js'), 'utf8'), FILES = ['a_woods', 'b_stream', 'c_caves', 'd_terraces', 'e_gathering', 'f_meadow', 'g_shedding', 'h_end'];
let LAST = 1; while (LAST < 8 && new RegExp(FILES[LAST] + ':\\s*1').test(BUILT)) LAST++;
/* the moments worth a picture: a step id, and how long to let it settle first */
const PICS = { look: 2500, walk: 1500, carve: 1200, edge: 1500, stone: 3500, cairn: 1200, grass: 1500, fluff: 1200, fold: 1500, tracks: 2000, trail1: 2500, twig: 1500, trail2: 3000, layT: 4000, twigs: 1200, wood: 1500, flat: 1500, drill1: 1500, wind: 2500, drill2: 1500,
  dusk: 7000, smoke: 6000, sit: 2000, still: 3000, fox: 6000, foxGo: 2500, heart: 4000, bed: 2500, dawn: 3500, boots: 4000, bells: 5000, meet: 2500, gate: 2500, hook: 3500, see: 1500, back: 2500, last: 1200 };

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

  const r = await play(page, { pick: PICK, pics: PICS, shots: DIR });
  await sleep(3500); await shot(page, 'end', DIR);
  const end = await page.evaluate(() => ({ quiet: document.getElementById('quiet').textContent, open: [...document.querySelectorAll('#open li')].map(l => l.textContent), signs: window.__w3d.signs, flags: window.__w3d.flags, founders: window.__w3d.founders, loaded: window.__w3d.loaded }));
  console.log('order:', r.order.join(' '));
  console.log('signs:', end.signs.join(' ')); console.log('questions:', end.open.join(' | ')); console.log('lowest fps (software rendering):', r.minFps.toFixed(1), ' most draw calls:', r.maxCalls);
  for (const s of ['w_tracks', 'w_twig', 'w_wind', 'w_dusk', 'w_smoke', 'w_still', 'w_water']) if (!end.signs.includes(s)) throw new Error('sign not read: ' + s);
  /* with only chapter one built the walk ends at its own card; with more built (regions/built.js) it runs on to the last of them */
  if (LAST == 1) { if (end.open.length != 6) throw new Error('expected six open questions, got ' + end.open.length); if (!/Chapter One ends here/.test(end.quiet)) throw new Error('no end card'); }
  else { if (end.open.length < 6) throw new Error('expected at least six open questions, got ' + end.open.length); if (!end.quiet.trim()) throw new Error('no end card'); for (let n = 2; n <= LAST; n++) if (!end.flags['ch' + n]) throw new Error('chapter ' + n + ' was not finished'); }
  if (!end.flags.gone || !end.flags.latched || !(end.flags.sleptFire || end.flags.sleptPines)) throw new Error('the morning did not happen: ' + JSON.stringify(end.flags));
  if (!end.flags.ch1) throw new Error('the last step did not set ch1');
  if (!end.founders.some(f => f.id == 'tamsin')) throw new Error('Tamsin is not a founder');
  if (/[\u2013\u2014]/.test(await page.evaluate(() => document.body.innerText))) throw new Error('a dash on the page');
  if (errors.length) throw new Error(errors.join('\n'));
  await browser.close(); close();
  console.log('PASS: chapter one played by touch from waking in the woods to the empty gate, no console errors');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
