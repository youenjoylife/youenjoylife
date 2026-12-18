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
     W3D_SHOTS=/dir     where to save screenshots */
const { chromium, devices } = require('playwright');
const { serve, watch, sleep } = require('./lib.js');

const SHOTS = process.env.W3D_SHOTS || '/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/world3d/rework';
const Q = process.env.W3D_Q || '2', PICK = +(process.env.W3D_PICK || 0), SPEED = process.env.W3D_SPEED || '3';
/* the moments worth a picture: a step id, and how long to let it settle first */
const PICS = { look: 2500, walk: 1500, carve: 1200, edge: 1500, stone: 3500, cairn: 1200, grass: 1500, fluff: 1200, fold: 1500, tracks: 2000, trail1: 2500, twig: 1500, trail2: 3000, layT: 4000, twigs: 1200, wood: 1500, flat: 1500, drill1: 1500, wind: 2500, drill2: 1500,
  dusk: 7000, smoke: 6000, sit: 2000, still: 3000, fox: 6000, foxGo: 2500, heart: 4000, bed: 2500, dawn: 3500, boots: 4000, bells: 5000, meet: 2500, gate: 2500, hook: 3500, see: 1500, back: 2500, last: 1200 };

(async () => {
  require('fs').mkdirSync(SHOTS, { recursive: true });
  const server = await serve();
  const url = `${server.url}/index.html?nosave&instant&speed=${SPEED}` + (Q == 'auto' ? '' : '&q=' + Q) + (process.env.W3D_RM ? '&rm' : '');
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage(), errors = watch(page), cdp = await ctx.newCDPSession(page);
  const vp = page.viewportSize(); let n = 0;
  const shot = async name => { const f = `${SHOTS}/${String(++n).padStart(2, '0')}_${name}.png`; await page.screenshot({ path: f }); console.log('  shot', f); };
  const tap = (x, y) => page.touchscreen.tap(Math.round(Math.max(8, Math.min(vp.width - 8, x))), Math.round(Math.max(8, Math.min(vp.height - 8, y))));
  const drag = async (x0, y0, x1, y1) => {
    const pt = (x, y) => [{ x: Math.round(x), y: Math.round(y), id: 1 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
    for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8) }); await sleep(30); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  const W = () => page.evaluate(() => { const w = window.__w3d, L = document.getElementById('label'), r = L.getBoundingClientRect(); return { id: w.stepId, ended: w.ended, t: w.target(), busy: w.busy, walking: w.walking, moving: w.player.moving, page: w.page, place: w.place, holding: w.holding, signs: w.signs, asked: w.asked, flags: w.flags, fps: w.fps, q: w.q, info: w.info, sitting: w.sitting, still: w.still,
    taughtNow: !!(w.target() && w.target().teaching), label: L.classList.contains('on') ? { x: r.left + r.width / 2, y: r.top + r.height / 2, text: L.textContent } : null, teach: document.getElementById('teach').classList.contains('on') ? document.getElementById('teach').textContent : '' }; });
  const fail = async msg => { await shot('zz_fail'); console.log(JSON.stringify(await W())); throw new Error(msg + '\n' + errors.join('\n')); };

  await page.goto(url);
  await page.waitForFunction(() => window.__w3d && document.getElementById('title').classList.contains('on'), null, { timeout: 60000 });
  await sleep(2400); await shot('title');
  await tap(vp.width / 2, vp.height / 2);
  await page.waitForFunction(() => window.__w3d.started && window.__w3d.stepId == 'lying', null, { timeout: 20000 });
  await sleep(1200); await shot('waking'); await sleep(2500); await shot('waking2');
  /* the first tap must wake the sound: the audio context has to be running, and the mute choice has to be remembered */
  const snd = await page.evaluate(() => window.__w3d.audio); console.log('audio after the first tap:', snd);
  if (snd != 'running') await fail('the audio context is not running after the first tap: ' + snd);

  const seen = {}, teach = {}, order = []; let last = '', since = Date.now(), tries = 0, minFps = 99;
  const T0 = Date.now();
  for (;;) {
    if (errors.length) await fail('errors on the page');
    const w = await W(); if (w.ended) break;
    if (Date.now() - T0 > 40 * 60000) await fail('took too long');
    if (w.id != last) { last = w.id; since = Date.now(); tries = 0; order.push(w.id); console.log(`step ${w.id}  (${w.t ? w.t.kind : ''})  ${w.place}  fps ${w.fps.toFixed(0)}  calls ${w.info.calls} tris ${w.info.tris}`); }
    minFps = Math.min(minFps, w.fps);
    if (w.label && w.teach) await fail('two prompts at once: "' + w.label.text + '" and "' + w.teach + '"');
    const tw = w.teach || (w.label && w.taughtNow ? w.label.text : ''); if (tw && !teach[w.id]) { teach[w.id] = tw; console.log('   teach:', tw); }
    if (PICS[w.id] && !seen[w.id]) { seen[w.id] = 1; await sleep(PICS[w.id]); await shot(w.id); continue; }
    if (Date.now() - since > 150000) await fail('stuck at step ' + w.id);
    const t = w.t; if (!t) { await sleep(300); continue; }
    if (t.kind == 'choice') {
      if (!w.page) { await sleep(300); continue; }
      const want = PICK;
      const b = await page.evaluate(i => { const bs = document.querySelectorAll('#choices button'); if (bs.length > 3) return { many: bs.length }; const el = bs[Math.min(i, bs.length - 1)], r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, text: el.textContent, n: bs.length }; }, want);
      if (b.many) await fail('more than three choices'); console.log(`   choice (${b.n}): ${b.text}`); await sleep(500); await tap(b.x, b.y); await sleep(700); continue;
    }
    if (t.kind == 'look') { await drag(vp.width * 0.75, vp.height * 0.5, vp.width * 0.3, vp.height * 0.5); await sleep(700); continue; }      /* a finger drag turns the view */
    if (t.kind == 'still' || t.kind == 'wait') { await sleep(400); continue; }
    if (w.walking || w.moving) { await sleep(250); continue; }
    if (!w.label) { await sleep(300); continue; }
    /* tap the thing itself where it can be seen; otherwise the words on the ring */
    const onScreen = t.front && t.x > 30 && t.x < vp.width - 30 && t.y > 110 && t.y < vp.height * 0.7;
    if (t.kind == 'tap' && onScreen && tries % 2 == 0) await tap(t.x, t.y); else await tap(w.label.x, w.label.y);
    tries++; await sleep(900);
  }
  await sleep(3500); await shot('end');
  const end = await page.evaluate(() => ({ quiet: document.getElementById('quiet').textContent, open: [...document.querySelectorAll('#open li')].map(l => l.textContent), signs: window.__w3d.signs, flags: window.__w3d.flags }));
  console.log('order:', order.join(' '));
  console.log('signs:', end.signs.join(' ')); console.log('questions:', end.open.join(' | ')); console.log('lowest fps outdoors/indoors (software rendering):', minFps.toFixed(1));
  for (const s of ['w_tracks', 'w_twig', 'w_wind', 'w_dusk', 'w_smoke', 'w_still', 'w_water']) if (!end.signs.includes(s)) throw new Error('sign not read: ' + s);
  if (end.open.length != 6) throw new Error('expected six open questions, got ' + end.open.length);
  if (!/Chapter One ends here/.test(end.quiet)) throw new Error('no end card');
  if (!end.flags.gone || !end.flags.latched || !(end.flags.sleptFire || end.flags.sleptPines)) throw new Error('the morning did not happen: ' + JSON.stringify(end.flags));
  if (/[\u2013\u2014]/.test(await page.evaluate(() => document.body.innerText))) throw new Error('a dash on the page');
  if (errors.length) throw new Error(errors.join('\n'));
  await browser.close(); server.close();
  console.log('PASS: chapter one played by touch from waking in the woods to the empty gate, no console errors');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
