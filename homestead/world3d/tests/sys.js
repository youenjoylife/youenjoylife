/* The shared systems (BUILD.md section 2), each exercised once on an emulated iPhone 13 by touch, with no console errors.
   Chapter one has only a few of them in it, so most of this plays a small made-up chapter (tests/sys_region.js)
   through the debug start: ?ch=9&mod=tests/sys_region.js.
     1  debug start ?ch=1&step=boots&flags=...: the boots come off, the body changes
     2  a talk with three answers (two spoken, one quiet), each setting its own flag; a fourth answer is refused
     3  a founder firms for a talk, fades and appears; only one is seen until sense_many
     4  a puzzle with two ways and no ring; the sense tier that reveals a sign; clear water
     5  the mushroom vision: enter, no walking, exit
     6  sleep: walk, lie down, dream, a day later, first light
     7  the end of a chapter (next: 1)
     8  a region built when near, let go when far and behind, built again; a cave room
     9  the clock and night sight, rain and hail, star lines, a carried load, Pim's sound, the gathering's growth
     node homestead/world3d/tests/sys.js */
const { launch, open, play, begin, state, shot, tap, sleep, close, SHOTS } = require('./lib.js');
const DIR = SHOTS + '/sys', MOD = 'ch=9&mod=tests/sys_region.js';
const need = (ok, msg) => { if (!ok) throw new Error(msg); };

(async () => {
  const browser = await launch();
  const W = page => page.evaluate(() => { const w = window.__w3d; return { id: w.stepId, ch: w.ch, phase: w.phase, day: w.day, sense: w.sense, growth: w.growth, founders: w.founders, vision: w.vision, visionK: w.visionK, loaded: w.loaded, flags: w.flags, body: w.body, cues: w.cues, place: w.place, player: w.player, talk: w.talk, quiet: w.quiet, page: w.page, ended: w.ended, lift: w.lift, weather: w.weather, holding: w.holding, info: w.info }; });
  const until = async (page, fn, ms, msg) => { const t0 = Date.now(); for (;;) { const w = await W(page); need(!page.errors.length, 'errors on the page\n' + page.errors.join('\n')); if (fn(w)) return w; if (Date.now() - t0 > ms) { await shot(page, 'zz_fail', DIR); throw new Error(msg + ' ' + JSON.stringify(w)); } await sleep(150); } };
  const who = (w, id) => w.founders.find(f => f.id == id);
  let page, w;

  /* 1: the debug start in chapter one, at the boots */
  page = await open(browser, 'ch=1&step=boots&phase=first&flags=up,hand,out,pit,lit,night,heart,bootsOff,sleptFire,dawn,sharp');
  await begin(page); w = await until(page, w => w.id == 'boots' && w.page == 2, 30000, 'the debug start did not open at the boots');
  need(w.ch == 1 && w.phase == 'first' && w.flags.dawn && !w.body.bare && w.sense == 1, 'the debug start set the wrong things: ' + JSON.stringify(w));
  await play(page, { until: 'smokeFar', choose: { boots: 0 } }); w = await W(page);
  need(w.flags.barefoot && w.body.bare, 'the boots did not come off'); await sleep(800); await shot(page, 'boots_off', DIR);
  await page.ctx.close(); console.log('ok 1: debug start, boots off');

  /* 2 and 3: the talk, three ways, and the founder who gives it */
  const answers = [[0, 'z_yes'], ['quiet', 'z_quiet'], [1, 'z_ask']];
  for (const [pick, flag] of answers) {
    page = await open(browser, MOD + (pick === 0 ? '' : '&step=z_talk'));
    await begin(page); w = await until(page, w => w.id == 'z_talk' && w.page == 2, 40000, 'the talk did not open');
    need(w.ch == 9 && w.quiet && w.talk == 'orrin', 'the talk should have two answers and a quiet one: ' + JSON.stringify(w));
    need((await page.evaluate(() => document.querySelector('#choices p.faint').textContent)) == 'or say nothing', 'the quiet answer is not the one faint line');
    need(w.flags.ch1 && w.flags.ch8 && w.flags.gone && w.flags.sharp && w.growth == 1, 'the debug start did not set the earlier chapters: ' + JSON.stringify(w.flags));
    if (pick === 0) {
      w = await until(page, w => who(w, 'orrin').solid > 0.9, 15000, 'the founder did not firm for the talk');
      need(!who(w, 'ilse').visible, 'two founders are visible without sense_many'); await shot(page, 'talk', DIR);
      const bad = await page.evaluate(() => { try { window.__w3d.region('z_bad', { chapter: 9, steps: [{ id: 'z_bad', talk: { who: 'orrin', say: [], answers: [['a', {}], ['b', {}], ['c', {}]], quiet: [5, {}] } }] }); return 'accepted'; } catch (e) { return e.message; } });
      need(/at most three/.test(bad), 'a fourth answer was not refused: ' + bad);
    }
    await play(page, { until: 'z_cross', choose: { z_talk: pick } }); w = await W(page);
    need(w.flags[flag] && answers.every(([, f]) => f == flag || !w.flags[f]), 'the answer set the wrong flag: ' + JSON.stringify(w.flags));
    if (pick !== 1) await page.ctx.close();
  }
  console.log('ok 2: a talk with three answers, a fourth refused');
  /* fade, appear, and seeing more than one */
  await page.evaluate(() => { window.__rec = {}; setInterval(() => { const w = window.__w3d; window.__rec[w.vision || 'none'] = 1; window.__rec[w.phase] = 1; }, 40); window.__w3d.api.G.sys.orrin.fade(0.3); });
  await until(page, w => !who(w, 'orrin').visible, 15000, 'the founder did not fade');
  await page.evaluate(() => window.__w3d.api.G.sys.orrin.appear(0.3));
  await until(page, w => who(w, 'orrin').visible, 15000, 'the founder did not appear');
  await page.evaluate(() => { window.__w3d.api.set('sense_many'); window.__w3d.api.sync(); });
  w = await until(page, w => who(w, 'orrin').visible && who(w, 'ilse').visible, 15000, 'sense_many did not show both founders'); need(w.sense == 5, 'sense_many should be tier 5');
  await page.evaluate(() => { delete window.__w3d.api.S.f.sense_many; window.__w3d.api.sync(); });
  w = await until(page, w => !(who(w, 'orrin').visible && who(w, 'ilse').visible), 15000, 'both founders stayed visible'); need(w.sense == 1, 'the sense tier should be back at 1');
  console.log('ok 3: a founder firms, fades, appears; one at a time');

  /* 4: the puzzle by its second way; the tier that shows a sign */
  need(!w.cues.includes('z_water'), 'a tier 2 sign shows at tier 1');
  need(await page.evaluate(() => window.__w3d.solved('z_cross')) == null, 'the puzzle is solved before it began');
  const t = (await state(page)).t; need(t.kind == 'solve' && t.ways.join() == 'rock,log' && t.uses.length == 2 && !t.name, 'a puzzle should offer its things and no ring: ' + JSON.stringify(t));
  await play(page, { until: 'z_vis', ways: { z_cross: 'log' } });
  w = await until(page, w => w.cues.includes('z_water'), 10000, 'the sign did not show at tier 2');
  need(w.sense == 2 && w.flags.z_cross_log && !w.flags.z_cross_rock && await page.evaluate(() => window.__w3d.solved('z_cross')) == 'log', 'the puzzle did not record its way: ' + JSON.stringify(w.flags));
  await shot(page, 'tier2_sign', DIR); console.log('ok 4: puzzle, sense tier, sign revealed');

  /* 5: the vision */
  w = await until(page, w => w.vision == 'mushroom' && w.visionK > 0.3, 30000, 'the vision did not begin'); await shot(page, 'vision', DIR);
  const p0 = w.player, vp = page.viewportSize(); await tap(page, vp.width / 2, vp.height * 0.6); await sleep(500);
  w = await W(page); need(w.vision != 'mushroom' || Math.hypot(w.player.x - p0.x, w.player.z - p0.z) < 0.05, 'I could walk in a vision');
  w = await until(page, w => !w.vision && w.flags.z_seen && w.visionK < 0.05, 60000, 'the vision did not end');
  console.log('ok 5: vision enter and exit');

  /* 6 and 7: sleep, the dream, first light a day later, and the chapter's end */
  const day0 = w.day; await play(page, { until: 'z_end', choose: { z_sleep: 1 } }); w = await W(page);
  const rec = await page.evaluate(() => window.__rec);
  need(w.flags.sleptZSlope && !w.flags.sleptZBank && w.flags.z_woke && w.day == day0 + 1 && w.phase == 'first' && rec.dream && rec.mushroom, 'sleep did not bring first light a day later: ' + JSON.stringify([w.flags, w.day, w.phase, rec]));
  await sleep(1500); await shot(page, 'first_light', DIR);
  await until(page, w => w.ended && w.flags.ch9 && w.flags.z_done, 40000, 'the chapter did not end');
  await page.ctx.close(); console.log('ok 6, 7: sleep and dawn, the chapter ends');

  /* 8: regions come and go */
  page = await open(browser, MOD + '&step=z_sleep&flags=sense_water'); await begin(page);
  w = await until(page, w => w.id == 'z_sleep', 30000, 'the debug start did not reach the step asked for');
  need(w.loaded.includes('a_woods') && w.loaded.includes('z_sys') && !w.loaded.includes('z_far'), 'the wrong regions are built: ' + w.loaded);
  need(await page.evaluate(() => window.__w3d.api.G.sys.here === true), 'zoneTest should be true where I stand');
  await page.evaluate(() => window.__w3d.warp(58, 6)); w = await until(page, w => w.loaded.includes('z_far'), 10000, 'a region was not built when I came near'); await sleep(600); await shot(page, 'east_woods', DIR);
  await page.evaluate(() => window.__w3d.warp(300, 0, 'z_cave')); w = await until(page, w => w.place == 'z_cave', 10000, 'the cave room did not open'); await sleep(600); await shot(page, 'cave_room', DIR);
  await page.evaluate(() => window.__w3d.warp(-110, -120, 'out')); w = await until(page, w => w.place == 'out' && !w.loaded.includes('z_far'), 10000, 'a far region two chapters behind was not let go');
  need(w.loaded.includes('a_woods'), 'the woods must never be let go');
  await page.evaluate(() => window.__w3d.warp(58, 6)); await until(page, w => w.loaded.includes('z_far'), 10000, 'a region could not be built a second time');
  await page.evaluate(() => window.__w3d.warp(-70, -80)); await until(page, w => w.loaded.includes('z_sys'), 10000, 'could not come back');
  console.log('ok 8: region load, unload, load again; a cave room');

  /* 9: the small systems */
  const small = await page.evaluate(async () => {
    const w = window.__w3d, a = w.api, out = {}, wait = ms => new Promise(r => setTimeout(r, ms));
    a.phase('night', 0.3); a.set('sense_night'); await wait(1500); out.night = [w.phase, w.sense, w.lift];
    out.line = typeof a.starLine([0, 1, 2]).clear; a.rain(true, 0.8); a.hail(true); await wait(2000); out.wet = w.weather; a.rain(false); a.hail(false);
    a.G.sys.lift(true); await wait(500); out.load = [w.holding[0], w.body.load]; a.G.sys.lift(false); await wait(500); out.unload = [w.holding[0], w.body.load];
    const p = a.pim([w.player.x + 3, 1, w.player.z], 'laugh'); out.pim = p.moved; a.pim([w.player.x + 30, 1, w.player.z], 'hum').stop(); a.voice('ilse', 'warm');
    out.grow0 = [a.grow.count(), a.grow.has('gate'), a.grow.has('bench')]; a.set('grow_bench'); a.set('grow_hearth'); out.grow1 = a.grow.count();
    const wa = a.water('b'); out.water = [wa.over(wa.x(-85), -85), wa.over(wa.x(-85) + 20, -85), wa.clear > 0.5, wa.y(-85) > a.hgt(wa.x(-85), -85)];
    out.calm = a.calm(); out.clock = a.clock.phase; out.map = [typeof a.MAP.ford[0], a.ZONES.b.ch, a.PATHS.slope.pts.length > 4];
    a.phase('afternoon', 0.3); await wait(600); return out;
  });
  need(small.night[0] == 'night' && small.night[1] == 6 && small.night[2] > 0.2, 'night sight did not lift the night: ' + JSON.stringify(small.night));
  need(small.line == 'function' && small.wet.rain > 0.2 && small.wet.hail > 0.2, 'weather or star lines: ' + JSON.stringify(small));
  need(small.load[0] == 'the long log' && small.load[1] && !small.unload[0] && !small.unload[1], 'the carried load: ' + JSON.stringify(small));
  need(small.pim == 1 && small.grow0.join() == '1,true,false' && small.grow1 == 3, 'Pim or the gathering growth: ' + JSON.stringify(small));
  need(small.water.join() == 'true,false,true,true' && small.calm === false && small.clock == 'night', 'the water or the clock: ' + JSON.stringify(small));
  w = await W(page); need(w.info.calls < 120, 'too many draw calls: ' + w.info.calls); await sleep(800); await shot(page, 'stream', DIR);
  need(!page.errors.length, page.errors.join('\n'));
  await browser.close(); close();
  console.log('PASS: founders, talk, puzzle, sense tiers, vision, sleep and dawn, chapter end, debug start, region load and unload, and the small systems, by touch with no console errors');
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
