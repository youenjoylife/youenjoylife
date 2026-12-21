/* Looking by moving the phone (core/input.js), on an emulated iPhone 13: the gentle invitation at the start, then
   simulated deviceorientation events (at about 60 a second, with a little hand tremor in them):
     hold    the phone held still with tremor: the view must not shake (frame to frame under 0.004 rad, drift under 0.02)
     turn    the phone turned 40 degrees left over a second: the view turns the same way by about as much, smoothly
             (never faster than twice the phone's own turn, so no jumps, and no turning back)
     tip     the top tipped back 20 degrees: the view looks up by about as much
     drag    a finger drag still turns the view, and the next turn of the phone adds to where the drag left it
     rotate  the screen turned to landscape: no jump, and turning the phone still turns the view the same way
     off     the button turns it off: the phone no longer moves the view
   Fails on any console error. Screenshots in SHOTS/tilt.
     node homestead/world3d/tests/tilt.js */
const { launch, open, begin, sleep, close, drag, shot, SHOTS } = require('./lib.js');
const DIR = SHOTS + '/tilt';
const need = (ok, msg, errors) => { if (!ok) throw new Error(msg + (errors && errors.length ? '\n' + errors.join('\n') : '')); console.log('  ok  ', msg); };

/* in the page: a stream of orientation events toward a pose, and a record of the view every frame */
const RIG = () => {
  const T = window.__tilt = { pose: [0, 90, 0], target: [0, 90, 0], rate: 0, noise: 0.25, rec: [], on: true };
  let last = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = (now - last) / 1000; last = now; if (!T.on) return;
    for (let i = 0; i < 3; i++) { const d = T.target[i] - T.pose[i]; T.pose[i] += Math.sign(d) * Math.min(Math.abs(d), T.rate * dt || Math.abs(d)); }
    const n = () => (Math.random() - 0.5) * 2 * T.noise;
    window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: T.pose[0] + n(), beta: T.pose[1] + n(), gamma: T.pose[2] + n(), absolute: false }));
  }, 16);
  (function rec() { requestAnimationFrame(rec); const c = window.__w3d && window.__w3d.cam; if (c) T.rec.push([performance.now(), c.yaw, c.lp]); if (T.rec.length > 4000) T.rec.splice(0, 2000); })();
};

(async () => {
  const browser = await launch(), page = await open(browser, 'ch=1&step=walk&flags=up'), errors = page.errors;
  try { await page.ctx.grantPermissions(['accelerometer', 'gyroscope', 'magnetometer'], { origin: page.server.url }); } catch (e) { console.log('  (no sensor permissions to grant: ' + e.message.split('\n')[0] + ')'); }
  await page.evaluate(RIG);
  await begin(page);
  /* hold the guide off, so only the phone moves the view */
  await page.evaluate(() => setInterval(() => { window.__w3d.cam.auto = Math.max(window.__w3d.cam.auto, 50); }, 50));
  const st = () => page.evaluate(() => window.__w3d.tilt);
  /* the invitation */
  let s; for (let i = 0; i < 40; i++) { s = await st(); if (s.invite) break; await sleep(250); }
  need(s.can && s.invite && s.button, 'the invitation to look by moving the phone shows at the start, with its button', errors);
  await shot(page, 'invite', DIR);
  await page.tap('#tiltask .y'); await sleep(800);
  s = await st(); need(s.on && s.events > 2, 'Yes turns it on, and the phone is heard (' + s.events + ' events)', errors);
  need(await page.evaluate(() => !document.getElementById('tiltask').classList.contains('on')), 'the invitation goes once answered', errors);
  const mark = () => page.evaluate(() => window.__tilt.rec.length);
  const since = i => page.evaluate(i => window.__tilt.rec.slice(i), i);
  const set = (target, rate = 0) => page.evaluate(([t, r]) => { window.__tilt.target = t; window.__tilt.rate = r; }, [target, rate]);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const steps = r => { const d = []; for (let i = 1; i < r.length; i++) d.push([wrap(r[i][1] - r[i - 1][1]), r[i][2] - r[i - 1][2], Math.max(r[i][0] - r[i - 1][0], 1) / 1000]); return d; };

  /* hold: tremor only */
  await sleep(800); let i0 = await mark(); await sleep(2000); let r = await since(i0), d = steps(r);
  const shake = Math.max(...d.map(x => Math.hypot(x[0], x[1]))), drift = Math.hypot(wrap(r[r.length - 1][1] - r[0][1]), r[r.length - 1][2] - r[0][2]);
  need(shake < 0.004 && drift < 0.02, `hold: the view stays still under a trembling hand (largest frame step ${shake.toFixed(4)}, drift ${drift.toFixed(4)})`, errors);

  /* turn: 40 degrees left in a second */
  i0 = await mark(); const y0 = r[r.length - 1][1]; await set([40, 90, 0], 40); await sleep(2200); r = await since(i0); d = steps(r);
  let turned = wrap(r[r.length - 1][1] - y0), big = Math.max(...d.map(x => Math.abs(x[0]) / Math.max(x[2], 1 / 60))), back = Math.min(...d.map(x => x[0]));
  need(Math.abs(turned - 40 * Math.PI / 180) < 0.08, `turn: 40 degrees of phone turn the view ${(turned * 180 / Math.PI).toFixed(1)} degrees, the same way`, errors);
  need(big < 1.4 && back > -0.006, `turn: smoothly, never faster than twice the phone (fastest ${big.toFixed(2)} rad/s for 0.70, never back more than ${(-back).toFixed(4)} rad)`, errors);
  await shot(page, 'turned', DIR);

  /* tip: the top back 20 degrees, so I look up */
  i0 = await mark(); const p0 = r[r.length - 1][2]; await set([40, 110, 0], 30); await sleep(1800); r = await since(i0);
  const up = r[r.length - 1][2] - p0;
  need(Math.abs(up - 20 * Math.PI / 180) < 0.07, `tip: tipping the phone back 20 degrees looks up ${(up * 180 / Math.PI).toFixed(1)} degrees`, errors);
  await set([40, 90, 0], 30); await sleep(1500);

  /* drag: a finger still turns the view, and the phone adds to it from there */
  const vp = page.viewportSize(); let c0 = await page.evaluate(() => window.__w3d.cam.yaw);
  await drag(page, vp.width * 0.7, vp.height * 0.5, vp.width * 0.35, vp.height * 0.5); await sleep(600);
  let c1 = await page.evaluate(() => window.__w3d.cam.yaw);
  need(Math.abs(wrap(c1 - c0)) > 0.3, `drag: a finger drag still turns the view (${wrap(c1 - c0).toFixed(2)} rad)`, errors);
  await set([20, 90, 0], 40); await sleep(1500); let c2 = await page.evaluate(() => window.__w3d.cam.yaw);
  need(Math.abs(wrap(c2 - c1) + 20 * Math.PI / 180) < 0.08, `drag: then turning the phone 20 degrees back turns the view ${(wrap(c2 - c1) * 180 / Math.PI).toFixed(1)} degrees from where the drag left it`, errors);

  /* rotate: the screen to landscape. Holding the phone on its side, upright, the back still looks level */
  c0 = await page.evaluate(() => window.__w3d.cam.yaw);
  await page.evaluate(() => { window.__tilt.on = false; });
  await page.setViewportSize({ width: vp.height, height: vp.width });
  await page.evaluate(() => { try { Object.defineProperty(screen.orientation, 'angle', { get: () => 90, configurable: true }); } catch (e) { Object.defineProperty(window, 'orientation', { get: () => 90, configurable: true }); }
    window.__tilt.pose = [20, 0, -90]; window.__tilt.target = [20, 0, -90]; window.__tilt.on = true; window.dispatchEvent(new Event('orientationchange')); });
  await sleep(1500); c1 = await page.evaluate(() => window.__w3d.cam.yaw);
  need(Math.abs(wrap(c1 - c0)) < 0.05, `rotate: turning the screen to landscape does not jump the view (${wrap(c1 - c0).toFixed(3)} rad)`, errors);
  const lp = await page.evaluate(() => window.__w3d.cam.lp);
  await set([50, 0, -90], 40); await sleep(1800); c2 = await page.evaluate(() => window.__w3d.cam.yaw);
  need(Math.abs(wrap(c2 - c1) - 30 * Math.PI / 180) < 0.08, `rotate: in landscape, 30 degrees of turn turn the view ${(wrap(c2 - c1) * 180 / Math.PI).toFixed(1)} degrees`, errors);
  await set([50, 0, -80], 30); await sleep(1500); const lp2 = await page.evaluate(() => window.__w3d.cam.lp);
  need(Math.abs(Math.abs(lp2 - lp) - 10 * Math.PI / 180) < 0.06, `rotate: in landscape, tipping 10 degrees changes the look by ${((lp2 - lp) * 180 / Math.PI).toFixed(1)} degrees`, errors);
  await shot(page, 'landscape', DIR);

  /* off: the button */
  await page.tap('#tilt'); await sleep(400); s = await st(); need(!s.on, 'off: the button turns it off', errors);
  c0 = await page.evaluate(() => window.__w3d.cam.yaw); await set([90, 0, -90], 60); await sleep(1500); c1 = await page.evaluate(() => window.__w3d.cam.yaw);
  need(Math.abs(wrap(c1 - c0)) < 0.01, 'off: the phone no longer moves the view', errors);
  need(await page.evaluate(() => localStorage.getItem('homestead.tilt')) == 'off', 'off: the choice is kept', errors);
  need(!errors.length, 'no console errors', errors);
  await browser.close(); close(); console.log('tilt: all passed');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
