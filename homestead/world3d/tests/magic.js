/* magic: STORY.md 20 on an emulated iPhone 13. Stillness is rewarded: I am set down near the pale mushrooms in the first
   woods and touch nothing; within a short while the land must shimmer and show its hidden ring (once), and teach the
   sign of it. Then somewhere with no hidden thing of its own the land must still show a ring or a path, once per place.
   With W3D_MAGIC_PICS=1 it also takes the pictures for looking at: day, dusk and night, and the one impossible moment of
   each chapter (the fire that breathes back, the weir that runs uphill, the warm hands in the cave).
   Fails on any console error.
     node homestead/world3d/tests/magic.js
   Pictures go to the scratchpad (never the repo): <SHOTS>/magic/. */
const { launch, open, play, shot, sleep, close, SHOTS } = require('./lib.js');
const DIR = SHOTS + '/magic';
const M = page => page.evaluate(() => window.__w3d.magic);
const warp = (page, w) => page.evaluate(([x, z, pl]) => window.__w3d.warp(x, z, pl), w);
/* wait, touching nothing, until stillness shows something (or time runs out) */
async function idle(page, n0, secs = 70) { const t0 = Date.now(); for (;;) { const m = await M(page); if (m.reveals > n0) return m; if (Date.now() - t0 > secs * 1000) return m; await sleep(400); } }
/* when an impossible moment borrows the shimmer, it starts the wave: wait for it */
async function waveAt(page, secs = 40) { const t0 = Date.now(); for (;;) { const m = await M(page); if (m.wave < 1.2) return true; if (Date.now() - t0 > secs * 1000) return false; await sleep(120); } }

(async () => {
  const browser = await launch(), bad = [];
  /* ---- stillness, and the hidden ring in the first woods */
  if (process.env.W3D_MAGIC_PICS != 'only') {
    const page = await open(browser, 'ch=1'); await play(page, { until: 'edge', log: false });
    await warp(page, [-8.2, 41.4, 'out']); await page.evaluate(() => { window.__w3d.cam.yaw = Math.atan2(-3, -1.2); }); await sleep(600);
    const m0 = await M(page), m = await idle(page, m0.reveals);
    console.log('first woods, still:', JSON.stringify(m));
    if (m.reveals <= m0.reveals) bad.push('stillness showed nothing in the first woods');
    else if (m.last != 'm_a_ring') bad.push('the first woods should show the ring round the mushrooms, not ' + m.last);
    await sleep(2500); await shot(page, 'still_ring', DIR);
    await sleep(6000); const signs = await page.evaluate(() => window.__w3d.signs); if (!signs.includes('w_still')) bad.push('the ring did not teach its sign: ' + signs);
    /* once per place: the same spot does not show it again */
    await sleep(22000); const m2 = await idle(page, m.reveals, 12); if (m2.last == 'm_a_ring' && m2.reveals > m.reveals) bad.push('the ring was shown twice');
    /* somewhere else: the land offers a ring in the grass or a path toward what is next */
    await warp(page, [2, 14, 'out']); await sleep(600);
    const m3 = await M(page), m4 = await idle(page, m3.reveals, 120);
    console.log('the trail, still:', JSON.stringify(m4));
    if (m4.reveals <= m3.reveals || !/^m_(ring|path)/.test(m4.last)) bad.push('stillness showed nothing on the trail: ' + JSON.stringify(m4));
    else { await sleep(2500); await shot(page, 'still_' + m4.kind, DIR); }
    if (page.errors.length) bad.push(...page.errors);
    await page.close();
  }
  if (process.env.W3D_MAGIC_PICS) {
    /* the fire breathes back */
    { const page = await open(browser, 'ch=1&speed=1&step=drill2&flags=up,hand,out,stoneUp,cairnFixed,wet,nest,rock,twig,pit,laidT,laidW,laidS,kit,gust,a_windTree');
      await play(page, { until: w => w.id == 'drill2' && w.t && w.t.kind == 'tap', log: false });
      await page.evaluate(() => window.__w3d.use('ring')); await sleep(2600); await shot(page, 'ch1_lit', DIR);
      if (await waveAt(page)) { await sleep(700); await shot(page, 'ch1_breath', DIR); await sleep(900); await shot(page, 'ch1_breath2', DIR); } else bad.push('the fire never breathed back');
      await sleep(6000); await shot(page, 'ch1_ember_dusk', DIR);
      if (page.errors.length) bad.push(...page.errors); await page.close(); }
    /* the weir runs uphill */
    { const page = await open(browser, 'ch=2&speed=1&step=b_gap&flags=sleeves,b_drank,b_readWater,b_over,b_far,b_cross_ford,b_met,b_withy,b_woven');
      await play(page, { until: w => w.id == 'b_gap', log: false });
      await page.evaluate(() => { const w = window.__w3d, x = w.api.water('b').x(-108); w.warp(x - 4.2, -104.5, 'out'); w.cam.yaw = Math.atan2(-4.2, 5.5); });
      if (await waveAt(page)) { await sleep(900); await shot(page, 'ch2_uphill', DIR); await sleep(1200); await shot(page, 'ch2_uphill2', DIR); } else bad.push('the weir never ran uphill');
      if (page.errors.length) bad.push(...page.errors); await page.close(); }
    /* the warm hands */
    { const page = await open(browser, 'ch=3&speed=1&step=c_shapeS&flags=c_seen,c_coldFelt,c_inside,c_met,c_boxed,c_salted,c_packed,c_mouseSeen,c_st_stone,c_stored,lampLeft,c_rain,c_dry,c_tinder,c_tin_shelf,c_lit,c_bats,c_trailC,c_at_den,c_found,c_ring,mushroomLeft,sleptMouth,c_dawn,sense_dark');
      await play(page, { until: w => w.id == 'c_shapeS', log: false });
      await warp(page, [62, 6, 'out']); await sleep(4000); await warp(page, [307.2, -1.85, 'cave']); await sleep(1500); await shot(page, 'ch3_wall', DIR);
      await page.evaluate(() => window.__w3d.use('c_wallT')); await sleep(4500); await shot(page, 'ch3_warm', DIR); await sleep(3000); await shot(page, 'ch3_warm2', DIR);
      if (page.errors.length) bad.push(...page.errors); await page.close(); }
    /* day, dusk, night under the sky */
    for (const [n, q, at] of [['day_woods', 'ch=1', [-2, 30, 'out']], ['day_meadow', 'ch=2', [-30, -50, 'out']], ['dusk', 'ch=3&phase=dusk&step=c_ringGo&flags=c_seen,c_coldFelt,c_inside,c_met,c_boxed,c_salted,c_packed,c_mouseSeen,c_st_stone,c_stored,lampLeft,c_rain,c_dry,c_tinder,c_tin_shelf,c_lit,c_bats,c_trailC,c_at_den,c_found', [46, 2, 'out']],
      ['night', 'ch=2&phase=night&step=b_night', null]]) {
      const page = await open(browser, q + '&speed=1'); await play(page, { until: () => true, log: false }); if (at) await warp(page, at);
      await page.evaluate(() => { window.__w3d.cam.pitch = 0.05; }); await sleep(4000); await shot(page, n, DIR);
      if (page.errors.length) bad.push(...page.errors); await page.close(); }
  }
  await browser.close(); close();
  if (bad.length) { console.log('FAIL\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log('ok: stillness is rewarded, once per place');
})().catch(e => { console.error(e); process.exit(1); });
