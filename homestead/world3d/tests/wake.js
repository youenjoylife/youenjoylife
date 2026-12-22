/* The first puzzle (DESIGN.md, puzzle first): I wake in the dark under the roots of a fallen tree, and getting out can be
   done two ways, toward the light leaking through a dead branch, or toward the bird past a drift of leaves. Pushing up at
   the earth roof fails softly and lets me try again. Played by touch on an emulated iPhone 13, once each way: the hollow
   must be dark and muffled before, the way must be the one taken, and after it the world is open, the sign of the dry
   lee is kept, and the walk goes on to the gap in the trees. Fails on any console error.
     node homestead/world3d/tests/wake.js
   Pictures go to the scratchpad (never the repo): <SHOTS>/puzzle1/. */
const { launch, open, play, shot, sleep, close, SHOTS } = require('./lib.js');
const DIR = SHOTS + '/puzzle1';

(async () => {
  const browser = await launch(), bad = [];
  for (const way of ['light', 'sound']) {
    const page = await open(browser, ''), W = () => page.evaluate(() => { const w = window.__w3d; return { id: w.stepId, flags: w.flags, solved: w.solved('wake'), signs: w.signs, sitting: w.sitting, audio: w.audio }; });
    await play(page, { until: 'wake', log: false });
    await page.waitForFunction(() => window.__w3d.stepId == 'wake' && !window.__w3d.busy, null, { timeout: 30000 });
    await sleep(2500); await shot(page, way + '_waking', DIR);
    /* the earth roof: it does not give, and nothing is solved */
    await page.evaluate(() => window.__w3d.use('a_roof')); await sleep(3500);
    let w = await W(); if (w.solved || w.flags.a_out) bad.push(way + ': pushing at the roof should not get me out');
    if (way == 'light') await shot(page, 'roof_soft_fail', DIR);
    await play(page, { until: 'look', ways: { wake: way }, log: false, pics: { wake: 1 }, shots: DIR });
    w = await W(); console.log(way + ':', JSON.stringify({ id: w.id, solved: w.solved, a_out: w.flags.a_out, signs: w.signs }));
    if (w.solved != way) bad.push('the hollow was left by ' + w.solved + ', not by the ' + way);
    if (!w.flags.a_out || !w.flags.up) bad.push(way + ': the flags of waking were not set');
    if (!w.signs.includes('w_dry')) bad.push(way + ': the dry lee was not learned');
    await sleep(1800); await shot(page, way + '_out', DIR);
    await play(page, { until: 'walk', log: false });
    if (page.errors.length) bad.push(...page.errors);
    await page.close();
  }
  await browser.close(); close();
  if (bad.length) { console.error('FAIL\n' + bad.join('\n')); process.exit(1); }
  console.log('PASS: the first puzzle is solved both ways, toward the light and toward the bird, and the roof fails softly');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
