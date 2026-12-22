/* Hands and objects (STORY.md 18), by touch on an emulated iPhone 13 from a debug start in chapter one:
   picks the fallen stone up (the hand reaches, the stone travels into it, the fingers close, the hand dips under the
   weight and settles), walks and looks round with it (it sways on its spring), turns it over with a tap on the hand,
   sets it on the cairn (it travels there), puts a thing down on bare ground (it stays where it was set), holds three
   things (one in each hand, one tucked in the arm), and measures how long a tap takes to be answered on the screen.
   Then the same walk with reduced motion: nothing sways. Fails on any console error.
     node homestead/world3d/tests/hands.js
   Pictures go to <SHOTS>/hands (never the repo). */
const fs = require('fs');
const { launch, open, begin, tap, drag, sleep, close, SHOTS } = require('./lib.js');
const DIR = SHOTS + '/hands';
const need = (ok, msg) => { if (!ok) throw new Error(msg); };
const range = a => Math.max(...a) - Math.min(...a);

(async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const browser = await launch();
  const pic = async (page, name, close) => { const vp = page.viewportSize(), f = `${DIR}/${name}.png`; await page.screenshot(close ? { path: f, clip: { x: 0, y: vp.height * 0.42, width: vp.width, height: vp.height * 0.58 } } : { path: f }); console.log('  shot', f); };
  /* record the hands every frame while something is done */
  const rec = async (page, ms, act) => {
    await page.evaluate(() => { const w = window.__w3d; window.__hrec = []; window.__hon = true; (function f() { if (!window.__hon) return; window.__hrec.push({ t: performance.now(), h: w.api.handsInfo(), hold: w.holding.slice(), calls: w.info.calls }); requestAnimationFrame(f); })(); });
    if (act) await act(); await sleep(ms);
    return page.evaluate(() => { window.__hon = false; return window.__hrec; });
  };
  /* the cairn is a puzzle now (regions/a_woods.js): no ring on one thing, so the stone and the top of the cairn are found by name */
  const W = page => page.evaluate(() => { const w = window.__w3d; return { id: w.stepId, hold: w.api.S.held, h: w.api.handsInfo(), t: w.stepId == 'cairn' ? w.thing(w.api.S.held.R == 'the small stone' ? 'a_top' : 'stone') : w.target(), calls: w.info.calls, p: w.player, busy: w.busy, fb: Object.assign({}, w.api.FB) }; });
  const until = async (page, fn, ms, msg) => { const t0 = Date.now(); for (;;) { const w = await W(page); if (page.errors.length) throw new Error(page.errors.join('\n')); if (fn(w)) return w; if (Date.now() - t0 > ms) { await pic(page, 'zz_fail'); throw new Error(msg + ' ' + JSON.stringify(w).slice(0, 900)); } await sleep(120); } };
  /* stand a little way from a spot, facing it */
  const face = (page, dx, dz, dist) => page.evaluate(([dx, dz, dist]) => { const w = window.__w3d, a = w.api, x = a.pathX(23.5) + dx, z = 23.5 + dz; w.warp(x, z + dist); w.cam.yaw = 0; w.cam.lp = -0.25; a.P.h = Math.PI; }, [dx, dz, dist]);
  const settle = async page => { await page.evaluate(() => { for (const id of ['label', 'teach', 'journal']) { const e = document.getElementById(id); if (e) e.style.visibility = 'hidden'; } }); await sleep(900); };

  const run = async rm => {
    const page = await open(browser, 'ch=1&step=cairn&flags=up,a_out,out&speed=1&q=2' + (rm ? '&rm' : '')), vp = page.viewportSize(), out = {};
    await begin(page); await until(page, w => w.id == 'cairn', 30000, 'the debug start did not reach the cairn');
    await face(page, 0.95, 0.9, 2.6); await sleep(1600);
    const base = (await W(page)).calls;
    if (!rm) await pic(page, '01_before');

    /* ---- the tap is answered at once: how long from the finger lifting to the first frame that shows it */
    await page.evaluate(() => {
      window.__tap = [];
      const w = window.__w3d; let n0 = 0, b0 = 0;
      document.getElementById('world').addEventListener('pointerup', () => { n0 = w.api.FB.taps; b0 = w.api.FB.buzzes || 0; }, true);
      addEventListener('pointerup', e => {                                    /* on the window: after the game's own handler has run */
        const r = { ev: e.timeStamp, sync: performance.now(), n0, b0, n1: w.api.FB.taps, b1: w.api.FB.buzzes || 0, bloom: !!document.querySelector('.bloom.go'), fps: w.fps };
        requestAnimationFrame(() => requestAnimationFrame(() => { r.frame = performance.now(); window.__tap.push(r); }));      /* the game's frame has drawn by the second */
      });
    });
    let t = (await W(page)).t; need(t && t.front, 'the stone is not in view: ' + JSON.stringify(t));
    /* ---- pick it up */
    const up = await rec(page, 100, async () => { await tap(page, t.x, t.y); await until(page, w => w.hold.R == 'the small stone', 20000, 'the stone was not picked up'); await sleep(rm ? 900 : 2600); });
    const tp = (await page.evaluate(() => window.__tap))[0];
    need(tp && tp.n1 == tp.n0 + 1 && tp.bloom && tp.b1 > tp.b0, 'a tap on a thing was not answered inside its own event: ' + JSON.stringify(tp));
    out.tapMs = tp.frame - tp.ev; out.syncMs = tp.sync - tp.ev; out.drawMs = tp.frame - tp.sync; out.fps = tp.fps;
    const fl = up.filter(f => f.h.models['the small stone']), fly = fl.filter(f => f.h.models['the small stone'].k < 1);
    if (!rm) {
      need(fly.length >= 3, 'the stone popped into the hand: only ' + fly.length + ' frames of travel');
      const d0 = Math.hypot(...fly[0].h.models['the small stone'].p), d1 = Math.hypot(...fl[fl.length - 1].h.models['the small stone'].p);
      need(d0 > d1 + 0.25, 'the stone did not travel in from where it lay: ' + d0.toFixed(2) + ' to ' + d1.toFixed(2));
      const r0 = up[up.length - 1].h.R, zs = up.filter(f => f.h.show[0] > 0.5).map(f => Math.hypot(f.h.R[0] - r0[0], f.h.R[1] - r0[1], f.h.R[2] - r0[2])); need(range(zs) > 0.05, 'the hand did not reach: ' + range(zs).toFixed(3) + ' in ' + up.length + ' frames');
      const landed = fl.findIndex(f => f.h.models['the small stone'].k >= 1), after = up.slice(up.indexOf(fl[landed]));
      need(Math.min(...after.map(f => f.h.sway[1])) < -0.004, 'the hand did not dip under the weight: ' + Math.min(...after.map(f => f.h.sway[1])).toFixed(4));
      need(Math.abs(after[after.length - 1].h.sway[1]) < 0.006, 'the hand did not settle: ' + after[after.length - 1].h.sway[1]);
      out.reach = range(zs); out.flight = fly.length; out.dip = Math.min(...after.map(f => f.h.sway[1]));
    }
    const curl = up[up.length - 1].h.curl[0]; need(curl > 0.3, 'the fingers did not close: ' + curl);
    need(up[up.length - 1].h.up[0] > 0.9, 'the palm did not turn up to hold');
    await until(page, w => !w.busy, 20000, 'the words did not finish'); await settle(page);
    if (!rm) { await pic(page, '02_holding_one'); await pic(page, '02_holding_one_close', true); }

    /* ---- walk and look: it sways (or, with reduced motion, it does not) */
    const walk = await rec(page, 2600, async () => { await tap(page, vp.width * 0.14, vp.height * 0.5); });
    const look = await rec(page, 900, async () => { await drag(page, vp.width * 0.7, vp.height * 0.4, vp.width * 0.3, vp.height * 0.4); });
    const sw = range(walk.map(f => f.h.models['the small stone'].p[1])), sl = range(look.map(f => f.h.sway[0])), so = range(walk.concat(look).map(f => f.h.sway[4]));
    if (rm) need(range(walk.map(f => f.h.sway[1])) < 0.0005 && sl < 0.0005 && so < 0.0005, 'reduced motion: the held thing still sways: ' + [sw, sl, so]);
    else need(sw > 0.004 && sl > 0.004 && so > 0.01, 'the held thing does not sway with walking and looking: ' + [sw, sl, so]);
    out.sway = [sw, sl, so];
    const pm = (await W(page)).fb.taps; await face(page, 0.95, 0.9, 5); await sleep(500); await tap(page, vp.width * 0.12, vp.height * 0.62); await sleep(60);
    need((await page.evaluate(() => window.__tap)).slice(-1)[0].bloom, 'a tap on nothing left no mark'); need((await W(page)).fb.taps == pm, 'the ground is not a thing');
    await sleep(1200);

    /* ---- turn it over with a tap on the hand */
    let w = await W(page); const s0 = w.h.models['the small stone']; need(s0.flip < 0.01, 'it started turned over');
    const q0 = s0.q; await tap(page, s0.s[0], s0.s[1] + 6); await sleep(rm ? 500 : 1400);
    w = await W(page); const s1 = w.h.models['the small stone']; need(s1.flip > 0.95 && w.hold.R == 'the small stone', 'a tap on the hand did not turn the thing over: ' + JSON.stringify(s1));
    need(Math.abs(q0[0] * s1.q[0] + q0[1] * s1.q[1] + q0[2] * s1.q[2] + q0[3] * s1.q[3]) < 0.3, 'its other side is not showing');
    if (!rm) { await sleep(900); await pic(page, '03_turned_over_close', true); }

    /* ---- set it on the cairn: it travels there, and the hand is empty */
    await until(page, w => w.id == 'cairn' && w.hold.R == 'the small stone', 10000, 'not at the cairn with the stone'); await face(page, 1.7, 0, 2.4); await sleep(1200);
    t = (await W(page)).t; need(t && t.front, 'the cairn is not in view');
    const down = await rec(page, 100, async () => { await tap(page, t.x, t.y); await until(page, w => !w.hold.R, 20000, 'the stone was not put down'); await sleep(1500); });
    const og = down.filter(f => f.h.models['the small stone'] && f.h.models['the small stone'].out);
    if (!rm) { need(og.length >= 3, 'the stone vanished from the hand: ' + og.length + ' frames of travel'); const a = og[0].h.models['the small stone'].p, b = og[og.length - 1].h.models['the small stone'].p; need(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.3, 'the stone did not travel to the cairn'); out.put = og.length; }
    need(!down[down.length - 1].h.models['the small stone'], 'the stone is still in the hand');
    await until(page, w => !w.busy, 20000, 'the words did not finish');

    /* ---- put a thing down where there is nothing: it rests on the ground in front of me */
    await sleep(3400);
    await page.evaluate(() => window.__w3d.api.hold('the dry grass')); await sleep(1300);
    await page.evaluate(() => window.__w3d.api.drop('the dry grass')); await sleep(1500);
    w = await W(page); need(w.h.rested.length == 1 && w.h.rested[0].id == 'the dry grass', 'a thing put down did not stay in the world: ' + JSON.stringify(w.h.rested));
    const rp = w.h.rested[0].p, dd = Math.hypot(rp[0] - w.p.x, rp[2] - w.p.z); need(dd > 0.4 && dd < 1.6, 'it was not set down in front of me: ' + dd);
    out.rest = dd;

    /* ---- three things: one in each hand, one tucked in the arm; a tap brings the tucked one round */
    const c0 = (await W(page)).calls;
    await page.evaluate(() => { const a = window.__w3d.api; a.hold('the small stone'); a.hold('the twigs'); a.hold('the tinder nest'); });
    await sleep(2200); await settle(page);
    w = await W(page); need(w.hold.R == 'the small stone' && w.hold.L == 'the twigs' && w.hold.T == 'the tinder nest', 'three things are not held: ' + JSON.stringify(w.hold));
    need(Object.keys(w.h.models).length == 3 && w.h.models['the tinder nest'].slot == 'T', 'the third thing is not shown');
    need(await page.evaluate(() => { const a = window.__w3d.api; return a.has('the tinder nest') && a.has('the twigs') && /, and the tinder nest/.test(document.getElementById('hand').textContent); }), 'has() or the hand line does not know the third thing');
    out.calls = [c0, w.calls];
    if (!rm) { await pic(page, '04_holding_three'); await pic(page, '04_holding_three_close', true); }
    const s3 = w.h.models['the tinder nest'].s; await tap(page, s3[0], s3[1] + 6); await sleep(1500);
    w = await W(page); need(w.hold.R == 'the tinder nest' && w.hold.T == 'the twigs', 'a tap on the tucked thing did not bring it round: ' + JSON.stringify(w.hold));
    if (!rm) {
      /* at night, and empty hands held out to a fire */
      await page.evaluate(() => window.__w3d.api.setMood('night', 0.3)); await sleep(3200); await pic(page, '05_night_three'); await pic(page, '05_night_three_close', true);
      await page.evaluate(() => { const a = window.__w3d.api; a.drop(true); }); await sleep(1600);
      await page.evaluate(() => { const a = window.__w3d.api, w = window.__w3d; a.sit(w.player.x, w.player.z, w.player.x, w.player.z - 2); a.G.warmHands = true; }); await sleep(2600);
      await pic(page, '06_night_empty_close', true); await pic(page, '06_night_empty');
      await page.evaluate(() => { const a = window.__w3d.api; a.setMood('ridge', 0.3); a.set('hands_soil'); a.set('hands_cracked'); a.set('sleeves'); a.S.day = 6; a.sync(); }); await sleep(3200);
      await pic(page, '07_empty_worked_close', true);
      await page.evaluate(() => { const a = window.__w3d.api; a.rise(); a.hold('the small stone'); a.hold('the spindle'); a.hold('the hearth board'); }); await sleep(2400); await pic(page, '08_worked_three_close', true);
    }
    need(!page.errors.length, page.errors.join('\n'));
    await page.ctx.close(); return out;
  };
  const a = await run(false);
  console.log(`tap to first visual response: the press, the bloom, the sound and the buzz are set inside the touch event's own handler (${a.syncMs.toFixed(1)} ms after the touch, the wait for the main thread), and drawn by the next frame, ${a.drawMs.toFixed(1)} ms later (${a.tapMs.toFixed(1)} ms in all, at ${a.fps.toFixed(0)} frames a second in software rendering)`);
  console.log(`pick up: reach ${a.reach.toFixed(3)} m, ${a.flight} frames of travel, dip ${a.dip.toFixed(4)}; sway walk/look/thing ${a.sway.map(v => v.toFixed(4)).join(' ')}; put down ${a.put} frames; rested ${a.rest.toFixed(2)} m ahead`);
  console.log(`draw calls: ${a.calls[0]} with the hands empty and out of sight, ${a.calls[1]} holding three things (+${a.calls[1] - a.calls[0]})`);
  need(a.calls[1] - a.calls[0] <= 10, 'holding three things costs too many draw calls: ' + (a.calls[1] - a.calls[0]));
  const b = await run(true);
  console.log(`reduced motion: sway ${b.sway.map(v => v.toFixed(5)).join(' ')}, tap to frame ${b.drawMs.toFixed(1)} ms`);
  await browser.close(); close();
  console.log('PASS: hands reach, take, sway, turn over, put down and hold three; every tap answered within a frame; reduced motion is still; no console errors');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
