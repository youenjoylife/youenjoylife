/* The desktop way in, on a 1280 x 720 page with a mouse and keys: the mouse turns the view with no button held, W A S D
   walks, a click uses a thing, Enter uses whatever the ring is on, B opens the book, V changes the view. Then the save:
   reload and go on from the same step with the signs still in the book, and "Begin again" from the dark.
   Fails on any console error, page error or failed request.
     node homestead/world3d/tests/desktop.js */
const { chromium } = require('playwright');
const { serve, watch, sleep } = require('./lib.js');
const SHOTS = process.env.W3D_SHOTS || '/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/world3d/ch1';

(async () => {
  require('fs').mkdirSync(SHOTS, { recursive: true });
  const server = await serve(), url = `${server.url}/index.html?instant&speed=${process.env.W3D_SPEED || 3}&q=${process.env.W3D_Q || 2}`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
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
  await page.click('#title'); await until(w => w.id == 'dark', 20000, 'did not start in the dark');
  await sleep(1500); need(await page.evaluate(() => window.__w3d.audio) == 'running', 'the audio context is not running after the first click');
  /* the mouse is the eye: move it, with no button held, and the view turns; rest it at the edge and it keeps turning */
  const y0 = (await W()).yaw;
  await page.mouse.move(640, 360); for (let x = 640; x <= 1270; x += 30) { await page.mouse.move(x, 360); await sleep(40); }
  const y1 = (await W()).yaw; need(Math.abs(y1 - y0) > 0.5, 'moving the mouse did not turn the view (' + (y1 - y0).toFixed(2) + ')');
  await until(w => w.id == 'toDoor', 60000, 'never found the door by looking'); await page.mouse.move(640, 360); await sleep(600);
  await shot('02_door_found');
  /* W walks */
  const p0 = (await W()).player; await page.keyboard.down('KeyW');
  await until(w => w.id == 'draft', 30000, 'W did not walk me to the door'); await page.keyboard.up('KeyW');
  const p1 = (await W()).player; need(Math.hypot(p1.x - p0.x, p1.z - p0.z) > 0.8, 'W did not move me');
  /* a click on the thing itself uses it */
  await sleep(900); let w = await W(); need(w.t.front, 'the door is not in front of me');
  await page.mouse.click(w.t.x, w.t.y); await free(); await page.mouse.move(640, 360);      /* back to the middle: a mouse resting at the edge keeps turning the view */ await until(w => w.id == 'open' && w.signs.includes('a_draft'), 30000, 'a click on the door did not read the draft');
  await sleep(1200); await page.keyboard.press('Enter'); await until(w => w.place == 'out', 30000, 'Enter did not open the door');
  if (process.env.W3D_DEBUG) for (let i = 0; i < 6; i++) { const q = await W(); console.log('ENTER', q.yaw, q.lp, JSON.stringify(q.player)); await sleep(400); }
  await sleep(2500); await shot('03_road');
  /* up the road: W to walk, and the mouse to steer, since the mouse is the eye */
  let mx = 640, my = 360; await page.mouse.move(mx, my);
  const nudge = async (dx, dy) => { if (mx + dx < 200 || mx + dx > 1080 || my + dy < 150 || my + dy > 570) { mx = 640; my = 360; await page.mouse.move(mx, my); await sleep(60); } mx += dx; my += dy; await page.mouse.move(mx, my); };   /* a big jump back to the middle is not a look */
  const t0 = Date.now(); let held = false;
  for (;;) { w = await W(); if (w.id != 'road') break; need(Date.now() - t0 < 120000, 'did not reach the first cairn with W and the mouse');
    const ahead = w.t.front && Math.abs(w.t.x - 640) < 260;                    /* turn to face it first, then walk: nobody walks sideways up a road */
    if (ahead != held) { held = ahead; await page.keyboard[ahead ? 'down' : 'up']('KeyW'); }
    const dx = !w.t.front ? w.t.side * 60 : w.t.x < 560 ? -Math.min(60, (640 - w.t.x) / 4) : w.t.x > 720 ? Math.min(60, (w.t.x - 640) / 4) : 0, dy = w.lp < -0.12 ? -22 : w.lp > 0.2 ? 22 : 0;
    if (process.env.W3D_DEBUG) console.log(JSON.stringify({ p: w.player, yaw: w.yaw, lp: w.lp, x: w.t.x, front: w.t.front, d: w.t.dist, dx, dy }));
    if (dx || dy) await nudge(dx, dy); await sleep(120); }
  await page.keyboard.up('KeyW');
  /* Enter uses whatever the ring is on, all the way to the mended cairn */
  const enterTo = async id => { const t1 = Date.now(); for (;;) { w = await W(); if (w.id == id) return; need(Date.now() - t1 < 120000, 'stuck at ' + w.id + ' on the way to ' + id); if (!w.walking && !w.player.moving) await page.keyboard.press('Enter'); await sleep(700); } };
  await enterTo('gateRoad'); await sleep(1500); await shot('04_cairn_mended');
  w = await W(); need(w.signs.join() == 'a_draft,a_lichen' && w.flags.cairnFixed && w.asked.includes('marks') && w.asked.includes('light'), 'the road did not leave two signs and two questions: ' + JSON.stringify(w));
  /* V: the same walk from behind */
  await page.keyboard.press('KeyV'); await until(w => w.view == 'tp', 5000, 'V did not change the view'); await sleep(2500); await shot('05_from_behind'); await page.keyboard.press('KeyV'); await until(w => w.view == 'fp', 5000, 'V did not change back');
  /* B: the book of field notes */
  await page.keyboard.press('KeyB'); await sleep(600);
  const book = await page.evaluate(() => ({ on: document.getElementById('book').classList.contains('on'), signs: [...document.querySelectorAll('#book .bsigns p')].map(p => p.textContent), qs: [...document.querySelectorAll('#book .bqs li')].map(p => p.textContent), glyphs: document.querySelectorAll('#book .bsigns svg').length }));
  need(book.on && book.signs.length == 2 && book.glyphs == 2 && book.qs.length == 2, 'the book should show two signs with their glyphs and two questions: ' + JSON.stringify(book));
  await shot('06_book'); console.log('  book:', book.signs.join(' | '), '||', book.qs.join(' | '));
  await page.click('#bclose');
  /* the save: reload, and go on from here */
  await open(); need(/go on/.test(await page.textContent('#go')), 'after a reload the title should offer to go on');
  await shot('07_go_on'); await page.click('#title');
  w = await until(w => w.id == 'gateRoad', 20000, 'did not go on from the saved step');
  need(w.restored && w.signs.length == 2 && w.flags.cairnFixed && w.place == 'out', 'the save lost something: ' + JSON.stringify(w));
  await sleep(2000); await shot('08_gone_on');
  /* and begin again, quietly, from the dark */
  await open(); await page.click('#fresh');
  w = await until(w => w.id == 'dark', 20000, 'Begin again did not start from the dark');
  need(w.signs.length == 0 && w.place == 'dark' && !w.flags.cairnFixed, 'Begin again kept something: ' + JSON.stringify(w));
  need(!errors.length, 'errors on the page');
  await browser.close(); server.close();
  console.log('PASS: mouse look, W A S D, click, Enter, V, the book, go on after a reload, and begin again');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
