/* The whole walk on one save (BUILD.md 2.14, and "done" 1): from the title card of chapter one to the end card of the
   last chapter that has been built (regions/built.js), by touch on an emulated iPhone 13, taking the first answer and
   the first way everywhere unless told otherwise. Then the page is loaded again: the save must still be there.
   Fails on any console error, two prompts at once, a fourth choice, or more than 120 draw calls.
     node homestead/world3d/tests/all.js
     W3D_PICK=1         take the second answer everywhere (the last if there are fewer)
     W3D_UNTIL=stepId   stop early */
const fs = require('fs'), path = require('path');
const { launch, open, play, shot, sleep, close, SHOTS } = require('./lib.js');
const DIR = SHOTS + '/ch1v2/all';
/* which chapters are in: the manifest is a small module, read here as text */
const built = fs.readFileSync(path.join(__dirname, '../regions/built.js'), 'utf8');
const FILES = ['a_woods', 'b_stream', 'c_caves', 'd_terraces', 'e_gathering', 'f_meadow', 'g_shedding', 'h_end'];
let last = 1; while (last < 8 && new RegExp(FILES[last] + ':\\s*1').test(built)) last++;

(async () => {
  const browser = await launch(), page = await open(browser, '', { keep: true });
  await page.evaluate(() => { localStorage.removeItem('homestead.world3d.v3'); localStorage.removeItem('homestead.world3d.v2'); }); await page.reload();
  await page.waitForFunction(() => window.__w3d && document.getElementById('title').classList.contains('on'), null, { timeout: 90000 });
  const chapters = {}, T0 = Date.now();
  const seenCh1 = new Set(), trail = []; let mind = 0;
  const each = w => { if (w.ch == 1) { w.fv.forEach(id => seenCh1.add(id)); mind = Math.max(mind, w.mind); } if (w.ch == 2 && w.trail && w.trail.on) trail.push(w.trail.d); };
  /* the first answer everywhere, except: share the bread with the fox, so she follows into chapter two */
  const r = await play(page, { pick: +(process.env.W3D_PICK || 0), choose: { fox: 2 }, each, shots: DIR, until: process.env.W3D_UNTIL || (w => { if (!chapters[w.ch]) { chapters[w.ch] = w.id; console.log(`--- chapter ${w.ch} begins at ${w.id}, ${((Date.now() - T0) / 60000).toFixed(1)} min in`); } return false; }), stuck: 240000 });
  await sleep(3000); await shot(page, 'end', DIR);
  const end = await page.evaluate(() => ({ ended: window.__w3d.ended, ch: window.__w3d.ch, flags: window.__w3d.flags, quiet: document.getElementById('quiet').textContent, signs: window.__w3d.signs.length, body: document.body.innerText }));
  console.log('order:', r.order.join(' ')); console.log('lowest fps (software rendering):', r.minFps.toFixed(1), ' most draw calls:', r.maxCalls, ' signs read:', end.signs);
  if (!process.env.W3D_UNTIL) {
    if (!end.ended) throw new Error('the walk did not reach an end card');
    for (let n = 1; n <= last; n++) if (!end.flags['ch' + n]) throw new Error('chapter ' + n + ' was not finished: ' + JSON.stringify(end.flags));
    if (end.flags['ch' + (last + 1)]) throw new Error('a chapter ended that is not built');
    if (seenCh1.size) throw new Error('a founder was seen in chapter one: ' + [...seenCh1].join(' '));
    if (!mind) throw new Error('the loud mind never spoke in chapter one');
    if (!end.flags.foxFed || !trail.length) throw new Error('the fox that was fed did not follow into chapter two');
    if (!end.flags.banked || !end.flags.relit) throw new Error('the apple wood did not keep its coals till morning: ' + JSON.stringify(end.flags));
    console.log('no founder in chapter one; thoughts:', mind, '; the fox followed in chapter two', trail.length, 'times');
  }
  if (r.maxCalls >= 120) throw new Error('more than 120 draw calls: ' + r.maxCalls);
  if (/[\u2013\u2014]/.test(end.body)) throw new Error('a dash on the page');
  /* the save: load the page again, and the same walk is offered */
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('homestead.world3d.v3') || 'null'));
  if (!saved || saved.v != 3 || !saved.f.ch1 || !Array.isArray(saved.signs) || !saved.phase || !saved.day) throw new Error('the save is not version 3: ' + JSON.stringify(saved).slice(0, 300));
  await page.reload(); await page.waitForFunction(() => window.__w3d && document.getElementById('title').classList.contains('on'), null, { timeout: 90000 });
  if (!/go on/.test(await page.textContent('#go'))) throw new Error('after a reload the title should offer to go on');
  if (page.errors.length) throw new Error(page.errors.join('\n'));
  await page.evaluate(() => { localStorage.removeItem('homestead.world3d.v3'); });
  await browser.close(); close();
  console.log(`PASS: chapters 1 to ${last} played on one save by touch, in ${((Date.now() - T0) / 60000).toFixed(1)} minutes, no console errors`);
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
