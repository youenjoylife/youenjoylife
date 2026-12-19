/* Measures how smooth the eye is. On an emulated iPhone 13 (touch), it samples the camera every frame (yaw, pitch and
   where the eye stands) through the opening of chapter one (waking, a finger look, a walk to the mark and touching it)
   and through the evening at the fire (a choice, a walk to the seat, sitting down, sitting still, another choice), and
   flags any frame whose change is too big for the time that frame took:
     speed  yaw over 3.5 rad/s, pitch over 2.5 rad/s, or the eye moving over 6 m/s (a snap)
     jolt   the turn rate changing faster than 30 rad/s per second, or the eye's speed faster than 30 m/s per second
            (a sudden start or stop)
   The frames just after my own finger moves the view are not counted: my own look always wins, and is never a jerk.
   Neither are frames under the veil or with the eyes shut (a cut, on purpose).
     node homestead/world3d/tests/smooth.js
     W3D_SPEED=2  the world's clock (default 2: dt is still measured in the world's own seconds)
     W3D_STEP=33  ms of page time per drawn frame (an even clock, whatever the software renderer manages)
   Fails if any frame is flagged, or on a console error. Screenshots go to SHOTS/smooth. */
const { launch, open, play, begin, shot, sleep, close, SHOTS } = require('./lib.js');
const DIR = SHOTS + '/smooth';
const SPEED = +(process.env.W3D_SPEED || 2), STEP = +(process.env.W3D_STEP || 33);
/* software rendering is slow (a few frames a second), which would hide a jerk between far-apart samples. So the page is
   handed an even clock: every frame is STEP ms of world time, however long it took to draw */
const CLOCK = step => { const raf = window.requestAnimationFrame.bind(window); let vt = 0;
  (function tick() { raf(tick); vt += step; })(); window.requestAnimationFrame = cb => raf(() => cb(vt)); };
const page0 = async (browser, q) => { const { devices } = require('playwright'); const ctx = await browser.newContext({ ...devices['iPhone 13'] }); await ctx.addInitScript(CLOCK, STEP); return open(browser, q, { ctx }); };
const LIM = { yaw: 3.5, pitch: 2.5, move: 6, ayaw: 30, apitch: 30, amove: 30 };

/* in the page: one sample per frame, taken after the game's own frame */
const SAMPLER = speed => {
  const w = window.__w3d, S = window.__smooth = []; let last = performance.now(), touchAt = -1e9;
  addEventListener('pointermove', e => { touchAt = performance.now(); }, true);
  addEventListener('pointerdown', e => { touchAt = performance.now(); }, true);
  (function rec(now) {
    requestAnimationFrame(rec);
    const raw = last < 0 ? 0 : (now - last) / 1000; last = now; if (!w.started) return;
    const c = w.cam, cut = document.getElementById('veil').classList.contains('on') || document.getElementById('lids').classList.contains('shut');
    S.push({ dt: Math.min(raw, 0.1) * speed, yaw: c.yaw, lp: c.lp, x: c.pos.x, y: c.pos.y, z: c.pos.z, own: performance.now() - touchAt < 250, cut, step: w.stepId });
  })(0);
};
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
function judge(S, name) {
  const r = { name, frames: 0, flagged: 0, kinds: {}, max: { yaw: 0, pitch: 0, move: 0, ayaw: 0, apitch: 0, amove: 0 }, where: {} };
  let pv = null;
  for (let i = 1; i < S.length; i++) {
    const a = S[i - 1], b = S[i], dt = b.dt; if (dt <= 0) { pv = null; continue; }
    const v = { yaw: Math.abs(wrap(b.yaw - a.yaw)) / dt, pitch: Math.abs(b.lp - a.lp) / dt, move: Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / dt,
      wy: wrap(b.yaw - a.yaw) / dt, wp: (b.lp - a.lp) / dt, vx: (b.x - a.x) / dt, vy: (b.y - a.y) / dt, vz: (b.z - a.z) / dt };
    const skip = b.own || a.own || b.cut || a.cut;
    if (pv && !skip) {
      v.ayaw = Math.abs(v.wy - pv.wy) / dt; v.apitch = Math.abs(v.wp - pv.wp) / dt; v.amove = Math.hypot(v.vx - pv.vx, v.vy - pv.vy, v.vz - pv.vz) / dt;
      r.frames++; let bad = false;
      for (const k in LIM) { const x = v[k]; if (x > r.max[k]) r.max[k] = x; if (x > LIM[k]) { r.kinds[k] = (r.kinds[k] || 0) + 1; bad = true; } }
      if (bad) { r.flagged++; r.where[b.step] = (r.where[b.step] || 0) + 1; if (process.env.W3D_DEBUG) console.log('  frame', i, b.step, JSON.stringify(v, (k, x) => typeof x == 'number' ? +x.toFixed(2) : x), 'around', JSON.stringify(S.slice(i - 3, i + 2).map(q => [+q.yaw.toFixed(3), +q.lp.toFixed(3), +q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2)]))); }
    }
    pv = skip ? null : v;
  }
  for (const k in r.max) r.max[k] = +r.max[k].toFixed(2);
  return r;
}
const show = r => console.log(`${r.name}: ${r.frames} frames, ${r.flagged} flagged ${JSON.stringify(r.kinds)}  max ${JSON.stringify(r.max)}  at ${JSON.stringify(r.where)}`);

(async () => {
  const browser = await launch(); const out = [];
  /* one: waking, the finger look, the walk to the mark, touching it, the walk on toward the edge */
  {
    const page = await page0(browser, 'speed=' + SPEED);
    await page.evaluate(SAMPLER, SPEED);
    await begin(page);
    await play(page, { until: 'edge', log: false });
    await sleep(2500); await shot(page, 'open_upright_day', DIR);
    /* the text placement, on its side too */
    await page.setViewportSize({ width: 844, height: 390 }); await sleep(1200);
    await page.evaluate(() => { document.getElementById('jin').innerHTML = '<p>The light comes through the trees from the west, low and gold, and the wind is in my face.</p>'; document.getElementById('journal').classList.add('on'); });
    await sleep(1500); await shot(page, 'open_landscape_day', DIR);
    await page.setViewportSize({ width: 390, height: 664 }); await sleep(800);
    out.push(judge(await page.evaluate(() => window.__smooth), 'opening (look, walk-to, touch)'));
    if (page.errors.length) throw new Error(page.errors.join('\n'));
    await page.close();
  }
  /* two: the evening by the fire: the choice of wood for the night, the walk to the seat, sitting, sitting still, the fox's choice */
  {
    const page = await page0(browser, 'ch=1&step=night&phase=dusk&flags=up,hand,out,stoneUp,cairnFixed,wet,nest,rock,twig,pit,laidT,laidW,laidS,kit,gust,lit,a_apple,night&speed=' + SPEED);
    await page.evaluate(SAMPLER, SPEED);
    await begin(page);
    await play(page, { until: 'foxGo', log: false, choose: { night: 1, fox: 2 }, pics: { still: 2500 }, shots: DIR });
    await sleep(1500); await shot(page, 'fire_upright_night', DIR);
    await page.setViewportSize({ width: 844, height: 390 }); await sleep(1500); await shot(page, 'fire_landscape_night', DIR);
    out.push(judge(await page.evaluate(() => window.__smooth), 'evening (choice, walk-to, sit, still, choice)'));
    if (page.errors.length) throw new Error(page.errors.join('\n'));
    await page.close();
  }
  out.forEach(show);
  await browser.close(); close();
  const bad = out.reduce((n, r) => n + r.flagged, 0);
  if (bad) { console.log('FAIL: ' + bad + ' jerky frames'); process.exit(1); }
  console.log('PASS: no frame jumps or jolts beyond the limits');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
