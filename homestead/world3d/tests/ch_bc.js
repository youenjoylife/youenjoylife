/* ch_bc: chapters 2 (the stream) and 3 (caves and secret places), played by touch on an iPhone 13 from a debug
   start to each chapter's end. Every way through every puzzle, every sleeping place, every answer and each of the
   three choices at the mushroom ring is taken in one run or another. A run fails on any console error, on two
   prompts at once, on a fourth choice, or if a flag the story should have set is missing at the end.
     node tests/ch_bc.js            all runs
     node tests/ch_bc.js b          only chapter 2 (or c: only chapter 3)
     node tests/ch_bc.js c_eat      one run by name
   Pictures go to the scratchpad (never the repo): <SHOTS>/T1/<run>/. */
const { launch, open, play, begin, shot, close, sleep, SHOTS } = require('./lib.js');
const DIR = SHOTS + '/T1';
const FULL_B = 'sleeves,b_drank,b_readWater,b_over,b_far,b_met,b_gapDone,b_lifted,b_fishDone,b_night';
const FULL_C = 'c_seen,c_coldFelt,c_inside,c_met,c_boxed,c_salted,c_packed,c_mouseSeen,c_st_stone,c_stored,lampLeft,c_rain,c_dry,c_tinder,c_tin_shelf,c_lit,c_bats,c_trailC,c_at_den,c_found,c_ring';
const RUNS = [
  /* ---- chapter 2 */
  { name: 'b_ford', q: 'ch=2', ways: { b_cross: 'ford', b_gap: 'withy' }, choose: { b_ask: 1, b_fish: 0, b_heron: 0, b_sleep: 0 },
    pics: { b_house: 1500, b_willowS: 1500, b_cross: 2500, b_meet: 2000, b_gap: 2500, b_seam: 2500, b_ask: 2500, b_trap: 2500, b_heron: 3000, b_fire: 3000, b_sleep: 2000, b_under: 3000, b_bye: 2500 },
    want: ['sleeves', 'b_cross_ford', 'b_gap_withy', 'shed_grievance', 'fishLeft', 'heronStay', 'sleptWillow', 'sense_water', 'hands_cracked', 'grow_bench', 'clue_4', 'clue_6'], signs: ['s_willow', 's_riffle', 's_seam', 's_heron', 's_under'] },
  { name: 'b_log', q: 'ch=2', ways: { b_cross: 'log', b_gap: 'stone' }, choose: { b_ask: 0, b_fish: 1, b_heron: 1, b_sleep: 1 }, pics: { b_meet: 2000, b_seam: 2500, b_fire: 3000, b_under: 3000 },
    want: ['b_cross_log', 'b_gap_stone', 'b_agreed', 'fishKept', 'b_heronUp', 'sleptLeanto', 'sense_water', 'grow_bench', 'clue_7'], not: ['shed_grievance', 'heronStay'] },
  { name: 'b_wait', q: 'ch=2&step=b_cross&flags=b_seen,sleeves,b_drank', ways: { b_cross: 'wait', b_gap: 'withy' }, choose: { b_ask: 'quiet' }, until: 'b_trap', pics: { b_meet: 2500, b_ask: 2000 }, start: [-72.6, -83, 'out'],
    want: ['b_cross_wait', 'b_lowWater', 'b_far', 'b_quiet'], not: ['shed_grievance', 'b_agreed'] },
  /* ---- chapter 3 */
  { name: 'c_leave', q: 'ch=3', ways: { c_store: 'stone', c_fire: 'shelf', c_hide: 'cairn' }, choose: { c_ask: 1, c_lamp: 0, c_bat: 0, c_ringQ: 0, c_sleep: 0 },
    pics: { c_pebble: 1500, c_set: 1500, c_cold: 2500, c_meet: 3000, c_warm: 2500, c_spring: 2500, c_store: 2500, c_jar: 2500, c_ask: 3000, c_fire: 3000, c_sit: 3000, c_bat: 2500, c_hide: 3000, c_ringQ: 2500, c_sleep: 2500, c_shapeS: 3000, c_leave: 2500 },
    want: ['c_cairnSet', 'c_store_stone', 'c_fire_shelf', 'c_hide_cairn', 'c_hid_den', 'shed_fear', 'lampLeft', 'batStay', 'mushroomLeft', 'sleptMouth', 'sense_dark', 'hands_ash', 'grow_store', 'clue_4', 'clue_6', 'clue_8', 'clue_10'],
    not: ['mushroom', 'clue_12'], signs: ['c_cold', 'c_drip', 'c_mouse', 'c_bat', 'c_shape'] },
  { name: 'c_ask', q: 'ch=3&flags=fishKept,!fishLeft', ways: { c_store: 'lid', c_fire: 'snag', c_hide: 'pebble' }, choose: { c_ask: 0, c_lamp: 1, c_bat: 1, c_ringQ: 1, c_sleep: 1 }, pics: { c_store: 2500, c_fire: 3000, c_hide: 3000, c_back: 2500, c_shapeS: 3000 },
    want: ['c_store_lid', 'c_fire_snag', 'c_hide_pebble', 'c_hid_log', 'c_promised', 'lampTaken', 'c_ducked', 'mushroomAsked', 'mushroomLeft', 'sleptStore', 'sense_dark', 'grow_store'], not: ['mushroom', 'shed_fear', 'clue_12'] },
  { name: 'c_eat', q: 'ch=3&phase=dusk&step=c_ringGo&flags=' + FULL_C, choose: { c_ringQ: 2 }, pics: { c_shapeS: 3000 }, vision: 1, start: [46, 2, 'out'],
    want: ['mushroom', 'c_dawn', 'sense_dark', 'clue_12', 'grow_store'], not: ['mushroomLeft', 'sleptMouth', 'sleptStore', 'sleptLedge'] },
  { name: 'c_eat_still', q: 'ch=3&rm&phase=dusk&step=c_ringQ&flags=' + FULL_C, choose: { c_ringQ: 2 }, vision: 1, start: [42.4, 5.6, 'out'], want: ['mushroom', 'clue_12', 'sense_dark'] },
  { name: 'c_ledge', q: 'ch=3&phase=night&step=c_store&flags=c_seen,c_coldFelt,c_inside,c_met,c_boxed,c_salted,c_packed,c_mouseSeen', ways: { c_store: 'basket', c_fire: 'shelf', c_hide: 'cairn' }, choose: { c_ask: 'quiet', c_ringQ: 0, c_sleep: 2 }, pics: { c_jar: 2000, c_sleep: 2000 },
    start: [[62, 6, 'out'], [302, 0, 'cave']], want: ['c_store_basket', 'c_quiet', 'sleptLedge', 'sense_dark', 'grow_store'], not: ['shed_fear', 'c_promised'] }
];

(async () => {
  const pickArg = process.argv[2], runs = RUNS.filter(r => !pickArg || r.name == pickArg || r.name.startsWith(pickArg + '_'));
  if (!runs.length) { console.error('no such run: ' + pickArg); process.exit(2); }
  const browser = await launch(); let failed = 0; const sum = [];
  for (const r of runs) {
    console.log('\n== ' + r.name + '   ?' + r.q);
    const page = await open(browser, r.q), ch = +/ch=(\d)/.exec(r.q)[1];
    try {
      let sawVision = 0;
      const until = r.until || (w => { if (w.vision) sawVision = 1; return w.ended || w.ch > ch; });
      if (r.start) { await begin(page); for (const w of Array.isArray(r.start[0]) ? r.start : [r.start]) { await page.evaluate(([x, z, pl]) => window.__w3d.warp(x, z, pl), w); await sleep(600); } }          /* a run that begins indoors */
      const out = await play(page, { until, ways: r.ways, choose: r.choose, pics: r.pics, shots: DIR + '/' + r.name, stuck: 150000 });
      await sleep(1200); await shot(page, r.name + '_end', DIR + '/' + r.name);
      const got = await page.evaluate(() => ({ f: window.__w3d.flags, signs: window.__w3d.signs, ch: window.__w3d.ch })), bad = [];
      for (const k of r.want || []) if (!got.f[k]) bad.push('missing flag ' + k);
      for (const k of r.not || []) if (got.f[k]) bad.push('flag should not be set: ' + k);
      for (const k of r.signs || []) if (!got.signs.includes(k)) bad.push('sign not read: ' + k);
      if (r.vision && !sawVision) bad.push('the vision did not play');
      if (page.errors.length) bad.push(...page.errors);
      if (out.choices.some(c => /\d{2,}\s?(g|mg|grams?)\b/i.test(c[1]))) bad.push('an amount in a choice');
      sum.push(`${bad.length ? 'FAIL' : 'ok  '} ${r.name}: ${out.order.length} steps, slowest ${out.minFps.toFixed(0)} fps, most draw calls ${out.maxCalls}` + (bad.length ? '\n     ' + bad.join('\n     ') : ''));
      console.log(sum[sum.length - 1]); if (bad.length) failed++;
    } catch (e) { failed++; sum.push('FAIL ' + r.name + ': ' + String(e.message).split('\n').slice(0, 6).join(' | ')); console.log(sum[sum.length - 1]); }
    await page.ctx.close();
  }
  console.log(`\n${failed ? 'FAIL' : 'PASS'}: ${runs.length - failed} of ${runs.length} runs of chapters 2 and 3 played to their end by touch` + (failed ? '\n' + sum.filter(l => l.startsWith('FAIL')).join('\n') : ', no console errors'));
  await browser.close(); close(); process.exit(failed ? 1 : 0);
})();
