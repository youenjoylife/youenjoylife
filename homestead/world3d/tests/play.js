/* Plays the whole slice in first person on an emulated iPhone 13 with touch taps: title, the gate, the key, the ring, the lit fire,
   sitting, the end card. Fails on any console error, page error or failed request. Screenshots go to SHOTS
   (outside the repo by default).
     node homestead/world3d/tests/play.js
     W3D_Q=3 node ...      pin the quality level (0..3); W3D_Q=auto lets the page scale itself
     W3D_SHOTS=/some/dir   where to save screenshots */
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SHOTS = process.env.W3D_SHOTS || '/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/world3d/shots_fp';
const Q = process.env.W3D_Q || '2';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.md': 'text/plain', '.txt': 'text/plain' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const server = http.createServer((req, res) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('no'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/index.html` + (Q == 'auto' ? '' : '?q=' + Q);

  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ ...devices['iPhone 13'] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() == 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
  page.on('response', r => { if (r.status() >= 400) errors.push('http ' + r.status() + ': ' + r.url()); });

  const W = () => page.evaluate(() => { const w = window.__w3d; return { id: w.stepId, step: w.step, started: w.started, ended: w.ended, lit: w.lit, view: w.view, asked: w.asked, holding: w.holding, warm: w.warm, fps: w.fps, q: w.q, busy: w.busy, walking: w.walking, player: w.player, target: w.target(), info: w.info }; });
  const shot = async n => { await page.screenshot({ path: path.join(SHOTS, n + '.png') }); console.log('  shot', n); };
  const vp = page.viewportSize();
  const tap = (x, y) => page.touchscreen.tap(Math.round(Math.max(8, Math.min(vp.width - 8, x))), Math.round(Math.max(60, Math.min(vp.height - 8, y))));
  const fail = async msg => { await shot('zz_fail'); throw new Error(msg + '\n' + errors.join('\n')); };

  await page.goto(url);
  await page.waitForFunction(() => window.__w3d && document.getElementById('title').classList.contains('on'), null, { timeout: 60000 });
  await sleep(2600);
  await shot('01_title');
  await tap(vp.width / 2, vp.height / 2);
  await page.waitForFunction(() => window.__w3d.started, null, { timeout: 10000 });
  await page.waitForFunction(() => window.__w3d.step == 0, null, { timeout: 30000 });
  await sleep(5000);
  await shot('02_meadow');
  /* a curious tap, outside the goals: the first cairn, glowing a little, raises a question and answers nothing */
  { const c = await page.evaluate(() => window.__w3d.thing('cairn0')); if (!c.front) await fail('the first cairn is not in view'); await tap(c.x, c.y);
    await page.waitForFunction(() => window.__w3d.asked.includes('marks') || window.__w3d.busy && !window.__w3d.walking && !window.__w3d.player.moving, null, { timeout: 60000 });
    await sleep(2500); await shot('02b_cairn');
    await page.waitForFunction(() => window.__w3d.asked.includes('marks'), null, { timeout: 60000 }); }

  /* a tap on bare ground walks there; a drag turns the camera */
  const p0 = (await W()).player;
  await tap(vp.width * 0.32, vp.height * 0.6);
  await sleep(2500);
  const p1 = (await W()).player;
  if (Math.hypot(p1.x - p0.x, p1.z - p0.z) < 0.2) await fail('a ground tap did not walk');
  const yaw0 = await page.evaluate(() => window.__w3d.cam.yaw);
  {
    const cdp = await ctx.newCDPSession(page), y = Math.round(vp.height * 0.68);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y }] });
    for (let x = 280; x >= 120; x -= 20) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] }); await sleep(30); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  const yaw1 = await page.evaluate(() => window.__w3d.cam.yaw);
  if (Math.abs(yaw1 - yaw0) < 0.2) await fail('a drag did not turn the camera');
  await shot('03_turned');
  /* first person is the default; the small view button goes to third person and back */
  if ((await W()).view != 'fp') await fail('the slice did not start in first person');
  { const b = await page.locator('#view').boundingBox(); await tap(b.x + b.width / 2, b.y + b.height / 2); await sleep(1500);
    if ((await W()).view != 'tp') await fail('the view button did not change the view'); await shot('03b_third_person');
    await tap(b.x + b.width / 2, b.y + b.height / 2); await sleep(800); if ((await W()).view != 'fp') await fail('the view button did not come back to first person'); }
  await page.evaluate(y => { window.__w3d.cam.yaw = y; window.__w3d.cam.auto = 0; }, yaw0);

  /* the chain: tap whatever the ring is on, wait for the step to change */
  const shotsAt = { note: '04_gate', try: '05_key', layT: '08b_nest_in_hand', layW: '08c_twigs_in_hand', goin: '06_gate_open', tinder: '08_fire_circle', strike: '09_laid', sit: '10_fire_catch' };
  let guard = 0, midShot = false;
  for (;;) {
    const s = await W();
    if (s.id == 'end' || s.ended) break;
    if (++guard > 60) await fail('too many steps at ' + s.id);
    console.log(`step ${s.step} ${s.id}  fps ${s.fps.toFixed(1)} q${s.q}  player ${s.player.x.toFixed(1)},${s.player.z.toFixed(1)}  calls ${s.info.calls} tris ${s.info.tris}`);
    if (shotsAt[s.id]) { await sleep(s.id == 'goin' ? 6500 : s.id == 'sit' ? 3500 : 1200); await shot(shotsAt[s.id]); }
    for (let i = 0; i < 24 && (await W()).busy; i++) await sleep(500);   /* read what the hand is writing, as a person would */
    const t0 = Date.now(); let tries = 0;
    for (;;) {
      const n = await W();
      if (n.step != s.step || n.ended) break;
      if (Date.now() - t0 > 150000) await fail('stuck at ' + s.id);
      if (!n.walking && !n.player.moving) {
        const tg = n.target;
        if (tg && tg.front && tg.x > 0 && tg.x < vp.width && tg.y > 60 && tg.y < vp.height) await tap(tg.x, tg.y);
        else { const b = await page.locator('#label').boundingBox(); if (b) await tap(b.x + b.width / 2, b.y + b.height / 2); }
        tries++;
      }
      if (s.id == 'goin' && !midShot && n.player.z < -4) { midShot = true; await shot('07_up_the_path'); }
      await sleep(700);
    }
  }
  let s = await W();
  if (!s.lit) await fail('the fire was never lit');
  await shot('11_sitting');
  await page.waitForFunction(() => window.__w3d.warm > 0.8, null, { timeout: 180000 });
  await shot('12_honey');
  await page.waitForFunction(() => window.__w3d.ended, null, { timeout: 180000 });
  await sleep(3000);
  await shot('13_end');
  s = await W();
  const asked = await page.evaluate(() => window.__w3d.asked);
  for (const q of ['gate', 'fire', 'light']) if (!asked.includes(q)) await fail('the question was never raised: ' + q);
  console.log(`done. fps ${s.fps.toFixed(1)} (software GL) q${s.q}  draw calls ${s.info.calls}  triangles ${s.info.tris}`);
  await browser.close(); server.close();
  if (errors.length) { console.error('ERRORS:\n' + errors.join('\n')); process.exit(1); }
  console.log('PASS: played to the lit fire and the end card with no console errors');
})().catch(e => { console.error('FAIL:', e.message); process.exit(1); });
