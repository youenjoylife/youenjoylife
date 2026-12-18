/* wonder: the things to look closer at (STORY.md 17) and the hint that is asked for (STORY.md 16), in chapters 1 to 3.
   Each chapter is opened by a debug start on an iPhone 13. I am set down beside one optional thing, turned to face it, and
   it is tapped: it must say its lines, raise its question (or teach its sign), and never put up a second prompt. Then the
   need line is tapped three times: a nudge, a clue, and then the ring's words. Fails on any console error.
     node homestead/world3d/tests/wonder.js          all three chapters
     node homestead/world3d/tests/wonder.js 2        one chapter
   Pictures go to the scratchpad (never the repo): <SHOTS>/wonder/. */
const { launch, open, begin, play, state, shot, tap, sleep, close, SHOTS } = require('./lib.js');
const DIR = SHOTS + '/wonder';
/* q: the address; until: play to this step first; looks: [thing, where to stand [x, z, place], flag it sets, question raised, sign taught] */
const RUNS = [
  { ch: 1, q: 'ch=1', until: 'edge', looks: [['a_moss', [-3.3, 37.4, 'out'], 'a_sawMoss', 'moss', null]] },
  { ch: 1, q: 'ch=1&step=drill1&flags=up,hand,out,stoneUp,cairnFixed,wet,nest,rock,twig,pit,laidT,laidW,laidS,kit', at: [-1.0, -17.5, 'out'], looks: [['a_rub', [-0.6, -5.6, 'out'], 'a_sawRub', 'rub', null]], hint: 'drill1', way: ['wind', 'tree', 'a_windTree', 'drill2'], signs: ['w_wind'] },
  { ch: 2, q: 'ch=2&step=b_cross&flags=b_seen,sleeves,b_drank', at: [-72.6, -83, 'out'], looks: [['b_silt', [-74.4, -67.6, 'out'], 'b_sawBend', 'bend', null], ['b_drift', [-71.8, -74.8, 'out'], 'b_sawDrift', 'drift', null]], hint: 'b_cross' },
  { ch: 2, q: 'ch=2&step=b_seam&flags=b_seen,sleeves,b_drank,b_readWater,b_over,b_far,b_cross_ford,b_met,b_withy,b_woven,b_gapDone,b_sawBend', at: [-75.6, -106, 'out'], looks: [['b_prints', [-75.2, -114.6, 'out'], 'b_sawPrints', 'prints', null], ['b_line', [-76.2, -117.4, 'out'], 'b_sawLine', null, 's_drift']],
    way: ['b_seam', 'slack', 'b_slackRead', 'b_ask'], signs: ['s_seam', 's_bend'] },
  { ch: 3, q: 'ch=3&step=c_mouth&flags=c_up,c_ridge,c_pebSeen,c_cairnSet', at: [50, 2, 'out'], looks: [['c_mossT', [36.2, -4.6, 'out'], 'c_sawMoss', null, 'c_moss'], ['c_firL', [57.4, -2.6, 'out'], 'c_sawFir', 'fir', null]], hint: 'c_mouth' },
  { ch: 3, q: 'ch=3&phase=dusk&step=c_fire&flags=c_seen,c_coldFelt,c_inside,c_met,c_boxed,c_salted,c_packed,c_mouseSeen,c_st_stone,c_stored,lampLeft,c_rain,c_sawFir', at: [62, 6, 'out'], looks: [], way: ['c_fire', 'fir', 'c_fire_fir', 'c_sit'] }
];
const face = (page, id) => page.evaluate(k => window.__w3d.thing(k), id);

(async () => {
  const only = process.argv[2], browser = await launch(); let failed = 0;
  for (const r of RUNS.filter(r => !only || String(r.ch) == only)) {
    console.log('\n== chapter ' + r.ch + '   ?' + r.q);
    const page = await open(browser, r.q), bad = [], vp = page.viewportSize();
    const warp = async w => { await page.evaluate(([x, z, pl]) => window.__w3d.warp(x, z, pl), w); await sleep(700); };
    /* drag the view until a thing is in the middle part of the screen */
    const find = async id => { let t = null; for (let i = 0; i < 40; i++) { t = await face(page, id); if (!t) return null;
        if (t.front && t.x > 60 && t.x < vp.width - 60 && t.y > 130 && t.y < vp.height * 0.68) return t;
        const cdp = page.cdp, pt = (x, y) => [{ x: Math.round(x), y: Math.round(y), id: 1 }], horiz = !t.front || t.x <= 60 || t.x >= vp.width - 60;
        const dx = horiz ? (!t.front ? 130 : t.x <= 60 ? -110 : 110) : 0, dy = horiz ? 0 : (t.y <= 130 ? -70 : 70), x0 = vp.width / 2;
        /* begin the drag on the world itself, not on the ring's words if they happen to lie there */
        const y0 = await page.evaluate(([x, ys]) => ys.find(y => { const e = document.elementFromPoint(x, y); return e && e.id == 'world'; }) || ys[0], [x0, [0.5, 0.62, 0.4, 0.3].map(k => Math.round(vp.height * k))]);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
        for (let k = 1; k <= 6; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + dx * k / 6, y0 + dy * k / 6) }); await sleep(25); }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(260); }
      console.log('  last seen at', JSON.stringify(t), JSON.stringify(await state(page))); return null; };
    const quiet = async () => { for (let i = 0; i < 80; i++) { const w = await state(page); if (!w.busy && !w.walking && !w.moving) return w; await sleep(250); } return state(page); };
    try {
      if (r.until) await play(page, { until: r.until, log: false }); else await begin(page);
      if (r.at) await warp(r.at);
      await quiet();
      for (const [id, at, flag, q, sign] of r.looks) {
        await warp(at); const t = await find(id); if (!t) { bad.push('could not see ' + id); continue; }
        await sleep(300); await tap(page, t.x, t.y);
        let got = null; for (let i = 0; i < 60; i++) { await sleep(300); got = await page.evaluate(() => ({ f: window.__w3d.flags, asked: window.__w3d.asked, signs: window.__w3d.signs })); if (got.f[flag]) break; }
        if (!got.f[flag]) { bad.push('tapping ' + id + ' did nothing'); await shot(page, 'ch' + r.ch + '_' + id + '_fail', DIR); continue; }
        await sleep(1500); await shot(page, 'ch' + r.ch + '_' + id, DIR);
        const w = await quiet(), g2 = await page.evaluate(() => ({ asked: window.__w3d.asked, signs: window.__w3d.signs }));
        if (q && !g2.asked.includes(q)) bad.push(id + ' did not raise its question');
        if (sign && !g2.signs.includes(sign)) bad.push(id + ' did not teach ' + sign);
        if (w.label && w.teach) bad.push('two prompts at once after ' + id); if (w.buttons.length) bad.push('a page of choices after ' + id);
        console.log('  looked at ' + id + (q ? ', asked: ' + q : '') + (sign ? ', sign: ' + sign : ''));
      }
      if (r.hint) {
        /* the hint, asked for three times: nothing is written at the first, a clue at the second, the ring's words by the third */
        if (r.at) await warp(r.at); await quiet();
        const need = await page.evaluate(() => { const b = document.querySelector('#need b'); if (!b) return null; const q = b.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, on: document.getElementById('need').classList.contains('on') }; });
        if (!need || !need.on) bad.push('no need line to ask'); else {
          const jtext = () => page.evaluate(() => document.getElementById('journal').innerText);
          const j0 = await jtext(); await tap(page, need.x, need.y); await sleep(900); await shot(page, 'ch' + r.ch + '_hint1_nudge', DIR);
          await quiet(); await tap(page, need.x, need.y); await sleep(1400); const j2 = await jtext(); await shot(page, 'ch' + r.ch + '_hint2_clue', DIR);
          if (j2 == j0) bad.push('the second ask wrote no clue');
          await quiet(); await tap(page, need.x, need.y); await sleep(1600); const w = await state(page); await shot(page, 'ch' + r.ch + '_hint3_answer', DIR);
          if (!w.label) bad.push('the third ask did not show what to do'); if (w.label && w.teach) bad.push('two prompts at once after a hint');
          if ((await state(page)).id != r.hint) bad.push('asking for a hint moved the story on');
          console.log('  hint: nudge, clue, then "' + (w.label ? w.label.text : '') + '"');
        }
      }
      if (r.way) {
        /* the puzzle is finished by the way that an observation opened */
        const [step, way, flag, next] = r.way; await quiet();
        await play(page, { until: next, ways: { [step]: way }, log: false, stuck: 120000 });
        await sleep(1200); await shot(page, 'ch' + r.ch + '_' + step + '_' + way, DIR);
        const g = await page.evaluate(() => ({ f: window.__w3d.flags, signs: window.__w3d.signs }));
        if (!g.f[flag]) bad.push(step + ' was not finished by ' + way); for (const s of r.signs || []) if (!g.signs.includes(s)) bad.push('sign not read: ' + s);
        console.log('  ' + step + ' finished by: ' + way);
      }
      if (page.errors.length) bad.push(...page.errors);
    } catch (e) { bad.push(String(e.message).split('\n').slice(0, 5).join(' | ')); }
    console.log(bad.length ? 'FAIL chapter ' + r.ch + '\n   ' + bad.join('\n   ') : 'ok   chapter ' + r.ch); if (bad.length) failed++;
    await page.ctx.close();
  }
  await browser.close(); close();
  console.log(failed ? `\nFAIL: ${failed} run(s) of the wonder check failed` : '\nPASS: a thing was looked at in every chapter, a hint was asked for, and an observation finished a puzzle, no console errors');
  process.exit(failed ? 1 : 0);
})();
