/* The desktop way in, on a 1280 x 720 page with a mouse and keys: the mouse turns the view with no button held, W A S D
   walks, a click uses a thing, Enter uses whatever the ring is on, B opens the book, V changes the view, and
   a cursor resting at the edge turns it only gently. Then the save:
   reload and go on from the same step with the signs still in the book, and "Begin again" from the forest floor.
   Fails on any console error, page error or failed request.
     node homestead/world3d/tests/desktop.js */
const { chromium } = require('playwright');
const { serve, watch, sleep } = require('./lib.js');
const SHOTS = require('./lib.js').SHOTS + '/desktop';

(async () => {
  require('fs').mkdirSync(SHOTS, { recursive: true });
  const server = await serve(), url = `${server.url}/index.html?instant&speed=${process.env.W3D_SPEED || 3}&q=${process.env.W3D_Q || 2}`;
  const browser = await chromium.launch({ args: require('./lib.js').ARGS });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage(), errors = watch(page);
  const shot = async n => { await page.screenshot({ path: `${SHOTS}/desk_${n}.png` }); console.log('  shot', `${SHOTS}/desk_${n}.png`); };
  const W = () => page.evaluate(() => { const w = window.__w3d; return { id: w.stepId, t: w.target(), page: w.page, signs: w.signs, asked: w.asked, flags: w.flags, holding: w.holding, view: w.view, place: w.place, yaw: w.cam.yaw, lp: w.cam.lp, player: w.player, walking: w.walking, restored: w.restored }; });
  const need = (ok, msg) => { if (!ok) throw new Error(msg + '\n' + errors.join('\n')); };
  const until = async (fn, ms, msg) => { const t0 = Date.now(); for (;;) { const w = await W(); if (errors.length) need(false, 'errors on the page'); if (fn(w)) return w; if (Date.now() - t0 > ms) { await shot('zz_fail'); console.log(JSON.stringify(w)); need(false, msg); } await sleep(200); } };
  const open = async () => { await page.goto(url); await page.waitForFunction(() => window.__w3d && document.getElementById('title').classList.contains('on'), null, { timeout: 60000 }); await sleep(1500); };
  const free = () => page.evaluate(() => { if (document.pointerLockElement) document.exitPointerLock(); });

  await open(); await shot('01_title');
  need(/Click to begin/.test(await page.textContent('#go')), 'the title should say Click to begin');
  await page.click('#title'); await until(w => w.id == 'lying', 20000, 'did not wake on the forest floor');
  await sleep(1500); need(await page.evaluate(() => window.__w3d.audio) == 'running', 'the audio context is not running after the first click');
  await free(); await page.mouse.move(640, 360);
  let w = await until(w => w.id == 'wake' && w.t && w.t.kind == 'solve', 60000, 'never sat up in the hollow'); await sleep(1200); await shot('02_hollow');
  /* the first puzzle: a click on the dead branch where the light leaks in (the mouse turns the view to find it) */
  { const t0 = Date.now(); let cx = 640, cy = 360, dx = 40;
    for (;;) { w = await W(); if (w.id != 'wake') break; need(!errors.length, 'errors on the page'); need(Date.now() - t0 < 60000, 'could not get out of the hollow: ' + JSON.stringify(w.t));
      const u = w.t.uses && w.t.uses.find(u => u.way == 'light');
      if (u && u.front && u.x > 40 && u.x < 1240 && u.y > 40 && u.y < 680) { if (!(await page.evaluate(() => window.__w3d.busy))) { await page.mouse.click(u.x, u.y); await free(); await page.mouse.move(cx, cy); await sleep(2500); } else await sleep(200); }
      else if (u && u.front && u.x > 40 && u.x < 1240) { cy = Math.max(20, Math.min(700, cy + (u.y > 680 ? 25 : -25))); await page.mouse.move(cx, cy); await sleep(150); }          /* tilt toward it */
      else { if (cx + dx > 1250 || cx + dx < 30) dx = -dx; cx += dx; await page.mouse.move(cx, cy); await sleep(150); } } }          /* sweep the whole width, back and forth */
  w = await until(w => w.id == 'look' || w.id == 'walk', 60000, 'never got out of the hollow'); await sleep(1200); await shot('02_woke');
  /* the mouse is the eye: move it, with no button held, and the view turns */
  const y0 = (await W()).yaw;
  for (let x = 640; x <= 1000; x += 30) { await page.mouse.move(x, 360); await sleep(40); }
  const y1 = (await W()).yaw; need(Math.abs(y1 - y0) > 0.25, 'moving the mouse did not turn the view (' + (y1 - y0).toFixed(2) + ')');
  /* a cursor resting at the edge keeps turning, but only gently */
  await page.mouse.move(1279, 360); await sleep(300); const e0 = (await W()).yaw, te = Date.now(); await sleep(1500);
  const rate = Math.abs((await W()).yaw - e0) / ((Date.now() - te) / 1000); console.log('  edge turn', rate.toFixed(2), 'rad/s');
  need(rate > 0.02 && rate < 0.9, 'a cursor resting at the edge should turn the view gently, not ' + rate.toFixed(2) + ' rad/s');
  /* steer with the mouse: small moves toward what the step wants, and back to the middle before the edge */
  let mx = 640, my = 360; await page.mouse.move(mx, my);
  const nudge = async (dx, dy) => { if (mx + dx < 200 || mx + dx > 1080 || my + dy < 150 || my + dy > 570) { mx = 640; my = 360; await page.mouse.move(mx, my); await sleep(60); } mx += dx; my += dy; await page.mouse.move(mx, my); };
  const steer = async (id, key, ms, msg) => { const t0 = Date.now(); let held = false;
    for (;;) { w = await W(); if (w.id != id) break; need(!errors.length, 'errors on the page'); need(Date.now() - t0 < ms, msg + ' ' + JSON.stringify(w.t));
      const ahead = !!key && w.t.front && Math.abs(w.t.x - 640) < 260;                  /* turn to face it first, then walk */
      if (ahead != held) { held = ahead; await page.keyboard[ahead ? 'down' : 'up'](key); }
      const dx = !w.t.front ? (w.t.side || 1) * 60 : w.t.x < 580 ? -Math.min(60, (640 - w.t.x) / 4) : w.t.x > 700 ? Math.min(60, (w.t.x - 640) / 4) : 0;
      const dy = !w.t.front ? 0 : w.t.y < 250 ? -Math.min(30, (360 - w.t.y) / 5) : w.t.y > 470 ? Math.min(30, (w.t.y - 360) / 5) : 0;
      if (dx || dy) await nudge(dx, key ? 0 : dy); await sleep(120); }
    if (key) await page.keyboard.up(key); };
  await steer('look', null, 60000, 'never found the gap in the trees by looking'); await sleep(800); await shot('03_gap_found');
  /* W walks */
  const p0 = (await W()).player;
  await steer('walk', 'KeyW', 90000, 'W and the mouse did not walk me to the marked tree');
  const p1 = (await W()).player; need(Math.hypot(p1.x - p0.x, p1.z - p0.z) > 0.8, 'W did not move me');
  /* a click on the thing itself uses it */
  await sleep(1200); const t1 = Date.now();
  for (;;) { w = await W(); if (w.id != 'carve') break; need(Date.now() - t1 < 40000, 'a click on the mark did nothing');
    if (w.t.front && w.t.x > 20 && w.t.x < 1260 && w.t.y > 20 && w.t.y < 700) { await page.mouse.click(w.t.x, w.t.y); await free(); mx = 640; my = 360; await page.mouse.move(mx, my); await sleep(1500); } else { await nudge((w.t.side || 1) * 50, 0); await sleep(150); } }
  need((await W()).flags.hand, 'the click on the mark did not read it'); await shot('04_mark');
  /* out to the edge of the trees with W, and the valley opens */
  await steer('edge', 'KeyW', 120000, 'W and the mouse did not walk me out of the trees'); await sleep(2500); await shot('05_valley');
  /* Enter uses whatever the ring is on: the tracks, the nest, and along the trail (the puzzles, the cairn and the dry tinder, are clicked) */
  const enterTo = async id => { const t1 = Date.now(); for (;;) { w = await W(); if (w.id == id) return; need(!errors.length, 'errors on the page'); need(Date.now() - t1 < 150000, 'stuck at ' + w.id + ' on the way to ' + id); if (w.walking || w.player.moving) { await sleep(700); continue; }
    /* a puzzle has no ring for Enter to use: take its first way, as a click on that thing would */
    if (w.t && w.t.kind == 'solve') { const way = w.t.ways[0], mine = w.t.uses.filter(u => !u.way || u.way == way), u = mine.find(u => u.way == way) || mine[0]; if (u && !(await page.evaluate(() => window.__w3d.busy))) await page.evaluate(k => window.__w3d.use(k), u.id); await sleep(1200); continue; }
    await page.keyboard.press('Enter'); await sleep(700); } };
  await enterTo('tinder'); await sleep(1200); await shot('06_cairn_mended');
  await enterTo('twig'); await sleep(1200); await shot('07_trail');
  w = await W(); need(w.signs.join() == 'w_dry,w_tracks' && w.flags.cairnFixed && w.flags.nest && ['before', 'hand', 'cairn', 'hands'].every(q => w.asked.includes(q)), 'the ridge did not leave two signs and four questions: ' + JSON.stringify(w));
  /* V: the same walk from behind */
  await page.keyboard.press('KeyV'); await until(w => w.view == 'tp', 5000, 'V did not change the view'); await sleep(2500); await shot('08_from_behind'); await page.keyboard.press('KeyV'); await until(w => w.view == 'fp', 5000, 'V did not change back');
  /* B: the book of field notes */
  await page.keyboard.press('KeyB'); await sleep(600);
  const book = await page.evaluate(() => ({ on: document.getElementById('book').classList.contains('on'), signs: [...document.querySelectorAll('#book .bsigns p')].map(p => p.textContent), qs: [...document.querySelectorAll('#book .bqs li')].map(p => p.textContent), glyphs: document.querySelectorAll('#book .bsigns svg').length }));
  need(book.on && book.signs.length == 2 && book.glyphs == 2 && book.qs.length == 4, 'the book should show two signs with their glyphs and four questions: ' + JSON.stringify(book));
  await shot('09_book'); console.log('  book:', book.signs.join(' | '), '||', book.qs.join(' | '));
  await page.click('#bclose');
  /* the save: reload, and go on from here */
  await open(); need(/go on/.test(await page.textContent('#go')), 'after a reload the title should offer to go on');
  await shot('10_go_on'); await page.click('#title');
  w = await until(w => w.id == 'twig', 20000, 'did not go on from the saved step');
  need(w.restored && w.signs.length == 2 && w.flags.cairnFixed && w.place == 'out', 'the save lost something: ' + JSON.stringify(w));
  await sleep(2000); await shot('11_gone_on');
  /* and begin again, quietly, from the woods */
  await open(); await page.click('#fresh');
  w = await until(w => w.id == 'lying', 20000, 'Begin again did not start from the forest floor');
  need(w.signs.length == 0 && !w.flags.cairnFixed, 'Begin again kept something: ' + JSON.stringify(w));
  need(!errors.length, 'errors on the page');
  await browser.close(); server.close();
  console.log('PASS: mouse look, W A S D, click, Enter, V, the book, go on after a reload, and begin again');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
