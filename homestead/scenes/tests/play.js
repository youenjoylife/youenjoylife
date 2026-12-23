/* Plays chapter one of the scenes from waking to first light, by taps on an iPhone 13 page, twice: each run takes a
   different answer to most puzzles, tries a wrong thing or two, asks for hints, and makes different choices at night.
   Fails on any console error, page error, failed request or bad response.
     node homestead/scenes/tests/play.js            (SHOTS=1 also saves a picture of each place to the scratchpad) */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = process.env.SCENES_ROOT ? path.resolve(process.env.SCENES_ROOT) : path.resolve(__dirname, '..', '..');   /* SCENES_ROOT and SCENES_BASE=/ play a copy served on its own */
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const SHOTS = process.env.SCENES_SHOTS || '/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/scenes/play';
const BASE = process.env.SCENES_BASE || '/scenes/';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const serve = () => new Promise(ok => {
  const server = http.createServer((req, res) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, ''));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('no'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  server.listen(0, '127.0.0.1', () => { server.url = `http://127.0.0.1:${server.address().port}`; ok(server); });
});

function driver(page, name) {
  const log = s => console.log(`  [${name}] ${s}`);
  const sc = expr => page.evaluate(expr);
  const tap = (x, y) => page.touchscreen.tap(Math.round(x), Math.round(y));
  const fail = msg => { throw new Error(`[${name}] ${msg}`); };
  const settle = async (ms = 15000) => { const t0 = Date.now(); await sleep(120); while (Date.now() - t0 < ms) { if (!(await sc('__sc.busy'))) return; await sleep(80); } };
  const until = async (expr, ms = 20000, what = expr) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await sc(expr)) return; await sleep(100); } fail('timed out waiting for ' + what + ' in ' + await sc('__sc.scene') + ' flags ' + JSON.stringify(await sc('__sc.flags'))); };
  const D = {
    log, sc, until, settle,
    async thing(id) {
      let p = null; const t0 = Date.now();
      while (Date.now() - t0 < 8000) { p = await sc(`__sc.thing(${JSON.stringify(id)})`); if (p && !(await sc('__sc.glide')) && !(await sc('__sc.busy'))) break; await sleep(100); }
      if (!p) fail(`"${id}" is not on screen in ${await sc('__sc.scene')} (things: ${await sc('__sc.things()')})`);
      await tap(p.x, p.y); await settle(); log(`tap ${id}`);
    },
    async exit(id, to) {
      await settle(); let e = null; const t0 = Date.now();
      while (Date.now() - t0 < 8000) { e = (await sc('__sc.exits()')).find(x => x.id == id); if (e) break; await sleep(100); }
      if (!e) fail(`no exit "${id}" in ${await sc('__sc.scene')}`);
      await tap(e.x, e.y); await until(`__sc.scene == ${JSON.stringify(to)} && !__sc.glide`, 15000, 'arrival at ' + to); await settle(); log(`→ ${to}`);
      if (process.env.SHOTS) { await sleep(600); await page.screenshot({ path: `${SHOTS}/${name}_${to}.png` }); }
    },
    async combine(a, b) {
      const slots = await sc('__sc.slots()'), A = slots.find(s => s.n == a), B = slots.find(s => s.n == b);
      if (!A || !B) fail(`cannot find ${a} and ${b} in the strip: ${slots.map(s => s.n)}`);
      await tap(A.x, A.y); await sleep(250); await tap(B.x, B.y); await settle(); log(`combine ${a} + ${b}`);
    },
    async choose(text) {
      await until('!!__sc.choice', 30000, 'a choice before "' + text + '"'); await sleep(INSTANT_WAIT);
      const b = (await sc('__sc.buttons()')).find(x => x.text.startsWith(text)); if (!b) fail(`no choice "${text}": ${(await sc('__sc.choice'))}`);
      await tap(b.x, b.y); await until('!__sc.choice', 5000); await settle(); log(`choose ${text}`);
    },
    async hint() { const h = await sc('__sc.hintXY()'); await tap(h.x, h.y); await settle(); return sc('__sc.log.slice(-1)[0]'); },
    async expect(expr, what) { if (!(await sc(expr))) fail('expected ' + (what || expr) + '; flags ' + JSON.stringify(await sc('__sc.flags')) + ' held ' + JSON.stringify(await sc('__sc.held'))); },
    async still(ms) { await sleep(ms); }
  };
  return D;
}
const INSTANT_WAIT = 500;

/* the two ways through */
async function wayA(d) {
  await d.thing('roof'); await d.expect('!__sc.flags.a_out', 'the roof does not open');
  await d.thing('bough'); await d.expect('__sc.flags.a_out');
  await d.exit('out', 'wood');
  await d.thing('carve'); await d.expect('__sc.flags.hand');
  await d.exit('edge', 'cairn');
  await d.thing('round'); await d.thing('stone'); await d.expect('__sc.held.includes("the small stone")');
  await d.thing('top'); await d.expect('__sc.flags.cairnFixed && __sc.flags.a_flatTop');
  await d.exit('ridge', 'pine');
  await d.thing('under'); await d.expect('__sc.held.includes("the dry grass")');
  await d.exit('seep', 'seep');
  await d.thing('cattail'); await d.combine('the dry grass', 'the cattail fluff'); await d.expect('__sc.held.includes("the tinder nest") && __sc.flags.nest');
  await d.thing('prints'); await d.expect('__sc.flags.rock');
  await d.exit('on', 'rock');
  await d.thing('rockT'); await d.thing('twig'); await d.expect('__sc.flags.twig');
  await d.exit('on', 'hedge');
  await d.thing('mg'); await d.expect('!__sc.flags.a_gateOpen', 'pushing the gate does nothing');
  await d.thing('latch'); await d.expect('!__sc.flags.a_gateOpen', 'one latch is not enough');
  await d.thing('twine'); await d.expect('__sc.flags.a_gateOpen');
  await d.exit('on', 'ring');
  await d.thing('ring'); await d.expect('__sc.flags.laidT');
  await d.thing('snag'); await d.thing('ring'); await d.expect('__sc.flags.laidS');
  await d.thing('ash'); await d.thing('rhand'); await d.thing('flat'); await d.expect('__sc.flags.kit && __sc.held.includes("the hand drill")');
  await d.thing('ring'); await d.expect('__sc.flags.gust');
  await d.thing('tuft'); await d.expect('__sc.flags.p_wind');
  await d.exit('kneel', 'hearth');
  await d.thing('ring'); await d.until('__sc.flags.lit && __sc.flags.woodsShown', 20000, 'the fire and the three woods');
  await d.thing('punky'); await d.thing('pine'); await d.thing('apple'); await d.expect('__sc.flags.p_woods');
  await d.thing('dusk'); await d.expect('__sc.flags.night');
  await d.exit('sit', 'night');
  await d.choose('The apple wood'); await d.expect('__sc.flags.banked');
  await d.until('__sc.flags.foxSeen', 40000, 'the fox, by keeping still');
  await d.choose('Share the bread'); await d.expect('__sc.flags.foxFed');
  await d.choose('By the fire'); await d.until('__sc.scene == "dawn" && !__sc.busy', 40000, 'first light');
  await d.choose('Leave the boots'); await d.expect('__sc.flags.barefoot');
  await d.thing('north'); await d.until('__sc.ended', 30000, 'the closing card');
}
async function wayB(d) {
  let h = await d.hint(); h = await d.hint(); h = await d.hint();
  if (!/drift|bird/.test(h || '')) throw new Error('[B] the third hint should say what to do, said: ' + h);
  await d.thing('drift'); await d.expect('__sc.flags.a_out && __sc.flags.a_dug');
  await d.exit('out', 'wood');
  await d.thing('moss'); await d.thing('carve');
  await d.exit('edge', 'cairn');
  await d.thing('peb'); await d.thing('top'); await d.expect('__sc.flags.a_pebTop');
  await d.exit('ridge', 'pine');
  await d.thing('gtuft'); await d.expect('!__sc.flags.tinderA', 'wet grass does not count');
  await d.thing('bnest'); await d.expect('__sc.held.includes("the old nest")');
  await d.exit('seep', 'seep');
  await d.thing('cattail'); await d.combine('the cattail fluff', 'the old nest'); await d.expect('__sc.flags.nest');
  await d.thing('prints'); await d.exit('on', 'rock');
  await d.thing('bent'); await d.expect('__sc.flags.twig');
  await d.exit('on', 'hedge');
  await d.thing('sag'); await d.expect('__sc.flags.a_gateOpen && __sc.flags.a_over');
  await d.exit('on', 'ring');
  await d.thing('ring'); await d.thing('deadfall'); await d.expect('!__sc.flags.laidS', 'wet wood does not count');
  await d.thing('lows'); await d.thing('ring'); await d.expect('__sc.flags.laidS');
  await d.thing('flat'); await d.expect('__sc.flags.kit');
  await d.thing('ring'); await d.thing('flag2'); await d.expect('__sc.flags.a_windTree');
  await d.exit('kneel', 'hearth');
  await d.thing('ring'); await d.until('__sc.flags.woodsShown', 20000);
  await d.thing('apple'); await d.thing('dusk');
  await d.exit('sit', 'night');
  await d.choose('All the pine'); await d.until('__sc.flags.foxSeen', 40000, 'the fox');
  await d.choose('Stay still'); await d.choose('Back under the pines');
  await d.until('__sc.scene == "dawn" && !__sc.busy', 40000, 'first light');
  await d.choose('Put the boots'); await d.thing('north'); await d.until('__sc.ended', 30000, 'the closing card');
}

(async () => {
  const { chromium, devices } = require('playwright');
  if (process.env.SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const server = await serve(), browser = await chromium.launch({ args: ARGS });
  let bad = 0;
  for (const [name, way] of [['A', wayA], ['B', wayB]]) {
    const ctx = await browser.newContext({ ...devices['iPhone 13'] }), page = await ctx.newPage(), errors = [];
    page.on('console', m => { if (m.type() == 'error') errors.push('console: ' + m.text()); });
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
    page.on('response', r => { if (r.status() >= 400) errors.push('http ' + r.status() + ': ' + r.url()); });
    const t0 = Date.now();
    try {
      await page.goto(server.url + BASE + 'index.html?instant&nosave&speed=3');
      await page.waitForFunction(() => window.__sc && document.getElementById('title').classList.contains('on'), null, { timeout: 90000 });
      await page.touchscreen.tap(195, 420);
      await page.waitForFunction(() => __sc.started && __sc.scene == 'hollow', null, { timeout: 10000 });
      await sleep(1500);
      const d = driver(page, name); await way(d);
      const f = await page.evaluate('__sc.flags'), calls = await page.evaluate('__sc.calls'), g = await page.evaluate('__sc.ghosts()');
      const echoes = g.filter(x => x.plays > 0).map(x => x.id);
      console.log(`  [${name}] dawn reached in ${((Date.now() - t0) / 1000).toFixed(0)}s; draw calls ${calls}; echoes seen: ${echoes.join(', ') || 'none'}`);
      if (!echoes.length) throw new Error(`[${name}] no echo of the homesteaders played`);
      if (calls > 60) throw new Error(`[${name}] ${calls} draw calls`);
      const lines = (await page.evaluate('__sc.log')).join('\n'); if (/[\u2013\u2014]/.test(lines)) throw new Error(`[${name}] a dash in the journal`);
      if (process.env.SHOTS) await page.screenshot({ path: `${SHOTS}/${name}_card.png` });
    } catch (e) { bad++; console.log('FAIL', e.message); try { await page.screenshot({ path: `${SHOTS}_fail_${name}.png` }); } catch (_) {} }
    if (errors.length) { bad++; console.log(`FAIL [${name}] errors:\n  ` + errors.slice(0, 10).join('\n  ')); }
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(bad ? `scenes play: ${bad} failure(s)` : 'scenes play: both ways through chapter one, no errors');
  process.exit(bad ? 1 : 0);
})();
