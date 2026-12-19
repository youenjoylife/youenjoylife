/* ?paths, the visit model kept for later (VISION.md, "How we build it", step 1), by touch on an emulated iPhone 13:
   a fresh visit wakes by the ring of stones, the choice of paths floats up (at most three and the leaf), a "not yet"
   path answers gently, the kindling drops me into the fire path, which is played to its take-it-outside card (the three
   woods tried one by one on the way), then home: the woodpile appears and the visit closes quietly. Then the page is
   reloaded with its save: no wake-up, the woodpile is still there, and "let the land choose" picks the fire path.
   Fails on any console error, page error or failed request, or two prompts at once.
     node homestead/world3d/tests/home.js
   Pictures go to <SHOTS>/home (never the repo). */
const fs = require('fs');
const { launch, open, play, tap, sleep, close, SHOTS } = require('./lib.js');
const DIR = SHOTS + '/home';
const need = (ok, msg) => { if (!ok) throw new Error(msg); };

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const browser = await launch();
  const pic = async (page, name) => { const f = `${DIR}/${name}.png`; await page.screenshot({ path: f }); console.log('  shot', f); };
  const H = page => page.evaluate(() => Object.assign(window.__w3d.home, { id: window.__w3d.stepId, busy: window.__w3d.busy, flags: window.__w3d.flags, lying: window.__w3d.lying }));
  const until = async (page, fn, ms, msg) => { const t0 = Date.now(); for (;;) { const h = await H(page); if (page.errors.length) throw new Error(page.errors.join('\n')); if (fn(h)) return h; if (Date.now() - t0 > ms) { await pic(page, 'zz_fail'); throw new Error(msg + ' ' + JSON.stringify(h).slice(0, 700)); } await sleep(150); } };
  const btn = (page, path) => page.evaluate(p => { const b = document.querySelector(`#paths.on [data-path="${p}"]`); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, path);
  const press = async (page, path) => { const b = await btn(page, path); need(b, 'no "' + path + '" to tap'); await tap(page, b.x, b.y); };
  const hour = process.env.W3D_HOUR || '20';

  /* ---- a fresh visit */
  const ctx = await browser.newContext({ ...require('playwright').devices['iPhone 13'] });
  let page = await open(browser, 'hour=' + hour, { home: true, keep: true, ctx });
  need(!(await page.evaluate(() => window.__w3d.restored)), 'a fresh visit should have no save');
  const vp = page.viewportSize(); await tap(page, vp.width / 2, vp.height / 2);
  await until(page, h => h.mode == 'wake', 20000, 'did not wake');
  await sleep(500); await pic(page, '01_wake');
  let h = await until(page, h => h.mode == 'choose', 30000, 'the choice of paths did not come');
  await sleep(1400); await pic(page, '02_choice');
  need(h.shown.length <= 4 && h.shown[0] == 'fire' && h.shown.includes('land'), 'the choice should show the kindling, at most two not yet paths and the leaf: ' + h.shown);
  need(await page.evaluate(() => document.querySelectorAll('#choices.on button').length == 0 && !document.getElementById('label').classList.contains('on')), 'two prompts at once at the choice');
  /* a path that is not open yet answers gently */
  const notYet = h.shown.find(p => p != 'fire' && p != 'land'); await press(page, notYet);
  h = await until(page, h => /Another day\./.test(h.line), 5000, 'a not yet path said nothing');
  need(h.mode == 'choose', 'a not yet path should leave the choice open'); console.log('  not yet:', h.line);
  await sleep(700); await pic(page, '03_not_yet');
  /* the kindling: straight into the fire path */
  await press(page, 'fire');
  await until(page, h => h.mode == 'path' && h.id == 'f_wonder', 15000, 'the kindling did not start the fire path');
  const t0 = Date.now();
  const o = await play(page, { until: 'f_woods', pics: { f_meet: 1600, f_drill2: 2500 }, shots: DIR });
  /* try it: the three woods, one by one, and watch how each burns */
  await until(page, h => h.id == 'f_woods' && !h.busy, 30000, 'the woods did not come');
  const fire = () => page.evaluate(() => window.__w3d.api.G.fireGrow);
  for (const k of ['punky', 'soft']) {
    await page.evaluate(k => window.__w3d.use('fp_' + k), k);
    await until(page, h => h.flags['fp_' + k], 15000, 'the ' + k + ' wood did not go on');
    await sleep(1000); const g = await fire(), s = await page.evaluate(() => window.__w3d.api.G.smokeX); console.log('  ' + k + ': fire', g.toFixed(2), 'smoke', s.toFixed(2));
    if (k == 'punky') need(g < 0.5 && s > 0.4, 'punky wood should sulk and smoke'); else need(g > 1.0, 'pine should flare');
    await pic(page, '04_burn_' + k);
    await until(page, h => !h.busy, 30000, 'the words did not finish');
  }
  const r = await play(page, { until: 'f_card', pics: { f_why: 2500 }, shots: DIR });
  await until(page, h => h.card, 30000, 'the take-it-outside card did not come');
  console.log('  fire path played in', ((Date.now() - t0) / 1000).toFixed(0), 's (fast clock); steps', o.order.concat(r.order).join(' '));
  console.log('  min fps', Math.min(o.minFps, r.minFps).toFixed(0), 'max draw calls', Math.max(o.maxCalls, r.maxCalls));
  const card = await page.evaluate(() => document.querySelector('#outside .in').innerText);
  need(/allowed/.test(card) && /Water at hand/.test(card) && /Never leave it/.test(card), 'the card should say where, water and never leave it');
  need(!/[\u2013\u2014]/.test(card), 'no dashes on the card');
  await sleep(1200); await pic(page, '05_outside_card');
  await page.evaluate(() => document.getElementById('outback').click());
  h = await until(page, h => h.mode == 'rest', 60000, 'the visit did not close');
  need(h.woodpile && h.pile, 'the woodpile did not appear'); await sleep(1500);
  await page.evaluate(() => { document.getElementById('rest').style.visibility = 'hidden'; }); await pic(page, '06_home_woodpile');
  await page.evaluate(() => { document.getElementById('rest').style.visibility = ''; }); await pic(page, '07_rest');
  need(!page.errors.length, page.errors.join('\n'));

  /* ---- the next visit: the save brings the woodpile back, and the land chooses */
  await page.reload(); await page.waitForFunction(() => window.__w3d && document.getElementById('title').classList.contains('on'), null, { timeout: 90000 });
  need(await page.evaluate(() => window.__w3d.restored), 'the save did not come back');
  h = await H(page); need(h.woodpile && h.pile, 'after a reload the woodpile is not there');
  await tap(page, vp.width / 2, vp.height * 0.45);
  h = await until(page, h => h.mode == 'choose' || h.mode == 'wake', 20000, 'the second visit did not open');
  need(h.mode == 'choose', 'the second visit should not wake again'); await sleep(1200); await pic(page, '08_second_choice');
  await press(page, 'land');
  h = await until(page, h => h.mode == 'land', 5000, 'the leaf did nothing'); console.log('  the land:', h.line);
  h = await until(page, h => h.mode == 'path' && h.chose == 'fire', 15000, 'the land did not choose fire');
  await until(page, h => h.id == 'f_wonder', 15000, 'the fire path did not begin');
  await sleep(2500); await pic(page, '09_woodpile_again');
  need(!page.errors.length, page.errors.join('\n'));
  console.log('home: ok');
  await browser.close(); close();
})().catch(e => { console.error(e); process.exit(1); });
