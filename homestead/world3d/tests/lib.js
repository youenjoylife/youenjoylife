/* shared by the play tests (BUILD.md 2.14): a tiny static server for this folder, a watcher that collects anything that
   went wrong, an iPhone 13 page with touch, and a driver that plays the game by taps from what __w3d.target() says.
     const { launch, serve, open, play, watch, sleep } = require('./lib.js');
     const browser = await launch(), server = await serve();
     const page = await open(browser, 'ch=2&flags=barefoot', { server });        // or open(browser, query) with one shared server
     await play(page, { until: 'b_sleep', choose: { b_ask: 1 }, ways: { b_cross: 'log' } });
   Screenshots never go in the repo: SHOTS is in the scratchpad unless W3D_SHOTS says otherwise. */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.md': 'text/plain', '.txt': 'text/plain' };
const ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const SHOTS = process.env.W3D_SHOTS || '/tmp/claude-0/-home-user-youenjoylife/4b8a503a-89c3-5d67-9123-37a0dc74798f/scratchpad/world3d/full';
const sleep = ms => new Promise(r => setTimeout(r, ms));
exports.sleep = sleep; exports.SHOTS = SHOTS; exports.ARGS = ARGS;
exports.serve = () => new Promise(ok => {
  const server = http.createServer((req, res) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('no'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  server.listen(0, '127.0.0.1', () => { server.url = `http://127.0.0.1:${server.address().port}`; ok(server); });
});
/* collects every console error, page error, failed request and bad response. The list is also kept on the page as page.errors */
exports.watch = page => {
  if (page.errors) return page.errors;
  const errors = page.errors = [];
  page.on('console', m => { if (m.type() == 'error') errors.push('console: ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
  page.on('response', r => { if (r.status() >= 400) errors.push('http ' + r.status() + ': ' + r.url()); });
  return errors;
};
exports.launch = () => require('playwright').chromium.launch({ args: ARGS });
let shared = null;
/* an iPhone 13 page with touch, the page loaded and waiting at its title card. query: the address flags, without the "?".
   Tests run with no handwriting and a faster clock unless the query says otherwise.
   o: server (else one is started and shared), ctx (reuse a context, to keep its save), keep (true: do not add ?nosave),
      home (true: ?paths, the visit and its paths kept for later; else the story from chapter one, the main game) */
exports.open = async (browser, query = '', o = {}) => {
  const { devices } = require('playwright');
  const server = o.server || shared || (shared = await exports.serve());
  const ctx = o.ctx || await browser.newContext({ ...devices['iPhone 13'] }), page = await ctx.newPage();
  exports.watch(page); page.cdp = await ctx.newCDPSession(page); page.server = server; page.ctx = ctx;
  /* W3D_REAL=1: the world's clock at its own speed (the hand still writes at once: software rendering slows its timers,
     so the journal counts what each line would take on a phone instead, __w3d.clock) */
  const q = new URLSearchParams(query); if (!q.has('instant')) q.set('instant', ''); if (!q.has('speed')) q.set('speed', process.env.W3D_REAL ? '1' : process.env.W3D_SPEED || '3');
  if (!q.has('q') && process.env.W3D_Q != 'auto') q.set('q', process.env.W3D_Q || '2'); if (!o.keep && !q.has('ch')) q.set('nosave', '');
  if (o.home) q.set('paths', '');          /* the visit and its paths (tests/home.js); without it, the story */ if (process.env.W3D_RM) q.set('rm', '');
  await page.goto(server.url + '/index.html?' + q.toString().replace(/=(&|$)/g, '$1'));
  await page.waitForFunction(() => window.__w3d && document.getElementById('title').classList.contains('on'), null, { timeout: 90000 });
  return page;
};
exports.close = () => { if (shared) { shared.close(); shared = null; } };
/* touch */
const tap = (page, x, y) => { const vp = page.viewportSize(); return page.touchscreen.tap(Math.round(Math.max(8, Math.min(vp.width - 8, x))), Math.round(Math.max(8, Math.min(vp.height - 8, y)))); };
const drag = async (page, x0, y0, x1, y1) => {
  const pt = (x, y) => [{ x: Math.round(x), y: Math.round(y), id: 1 }];
  await page.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt(x0, y0) });
  for (let i = 1; i <= 8; i++) { await page.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pt(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8) }); await sleep(30); }
  await page.cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};
exports.tap = tap; exports.drag = drag;
let shotN = 0;
exports.shot = async (page, name, dir = SHOTS) => { fs.mkdirSync(dir, { recursive: true }); const f = `${dir}/${String(++shotN).padStart(2, '0')}_${name}.png`; await page.screenshot({ path: f }); console.log('  shot', f); return f; };
/* what the page says of itself */
const state = page => page.evaluate(() => {
  const w = window.__w3d, L = document.getElementById('label'), r = L.getBoundingClientRect(), T = document.getElementById('teach'), t = w.target();
  const C = document.getElementById('outside'), cb = document.getElementById('outback').getBoundingClientRect();
  return { clock: w.clock, shed: w.shed, card: w.card && C.classList.contains('on') ? { x: cb.left + cb.width / 2, y: cb.top + cb.height / 2 } : null, fv: w.founders.filter(f => f.visible).map(f => f.id), trail: w.trail, mind: w.mind, flags: w.flags,
    id: w.stepId, ended: w.ended, started: w.started, t, busy: w.busy, walking: w.walking, moving: w.player.moving, page: w.page, quiet: w.quiet, place: w.place, ch: w.ch, phase: w.phase, vision: w.vision, talk: w.talk,
    fps: w.fps, info: w.info, lying: w.lying, label: L.classList.contains('on') ? { x: r.left + r.width / 2, y: r.top + r.height / 2, text: L.textContent } : null, teach: T.classList.contains('on') ? T.textContent : '',
    buttons: [...document.querySelectorAll('#choices.on button')].map(b => { const q = b.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, text: b.textContent }; }) };
});
exports.state = state;
/* tap the title card and wait until the walk has begun */
exports.begin = async (page, fresh) => {
  if (await page.evaluate(() => window.__w3d.started)) return;
  const vp = page.viewportSize();
  if (fresh) await page.evaluate(() => document.getElementById('fresh').click()); else await tap(page, vp.width / 2, vp.height / 2);
  await page.waitForFunction(() => window.__w3d.started && window.__w3d.stepId, null, { timeout: 30000 });
};
/* play by touch until a step is reached (or the end card).
   o.until   a step id to stop at (before doing it; also stops if it has already gone by), or a function of the state;
             without it, plays to the end card
   o.choose  { stepId: 0 | 1 | 2 | 'quiet' }: which answer where the story asks (default o.pick or 0; the last if there are fewer)
   o.ways    { stepId: 'way' }: which way to finish a puzzle (default: the first way it names)
   o.pics    { stepId: ms }: take a picture at these steps, after letting them settle
   o.log     false to say nothing; o.stuck: ms at one step before giving up (default 150000)
   Returns { order, minFps, maxCalls, choices }. Throws on a console error, two prompts at once, or a fourth choice. */
exports.play = async (page, o = {}) => {
  const errors = exports.watch(page), vp = page.viewportSize(), choose = o.choose || {}, ways = o.ways || {}, pics = o.pics || {}, say = o.log === false ? () => {} : console.log;
  const out = { order: [], minFps: 99, maxCalls: 0, choices: [] }, seen = {}; let last = '', since = Date.now(), tries = 0, turn = 0;
  const fail = async msg => { try { await exports.shot(page, 'zz_fail', o.shots); say(JSON.stringify(await state(page))); } catch (e) {} throw new Error(msg + '\n' + errors.join('\n')); };
  await exports.begin(page);
  const ids = await page.evaluate(() => window.__w3d.steps), at = id => ids.indexOf(id), goal = typeof o.until == 'string' ? at(o.until) : -1;
  if (typeof o.until == 'string' && goal < 0) throw new Error('no such step: ' + o.until);
  for (;;) {
    if (errors.length) await fail('errors on the page');
    const w = await state(page);
    if (w.ended) break;
    if (o.until && (typeof o.until == 'function' ? o.until(w) : at(w.id) >= goal)) break;          /* reached, or already passed (a step that goes by on its own) */
    if (w.id != last) { last = w.id; since = Date.now(); tries = 0; out.order.push(w.id); say(`step ${w.id}  (${w.t ? w.t.kind : ''})  ${w.place}  ch ${w.ch}  ${w.phase}  fps ${w.fps.toFixed(0)}  calls ${w.info.calls} tris ${w.info.tris}`); }
    out.minFps = Math.min(out.minFps, w.fps); out.maxCalls = Math.max(out.maxCalls, w.info.calls);
    if (w.label && w.teach) await fail('two prompts at once: "' + w.label.text + '" and "' + w.teach + '"');
    if (w.label && w.buttons.length) await fail('two prompts at once: "' + w.label.text + '" and a page of choices');
    if (w.buttons.length > 3) await fail('more than three choices at ' + w.id);
    if (o.each) o.each(w);
    if (w.card) { await sleep(o.cardWait || 1500); if (o.pics && o.pics.card && !seen.card) { seen.card = 1; await exports.shot(page, 'card', o.shots); } await tap(page, w.card.x, w.card.y); await sleep(900); continue; }
    if (pics[w.id] && !seen[w.id]) { seen[w.id] = 1; await sleep(pics[w.id]); await exports.shot(page, w.id, o.shots); continue; }
    if (Date.now() - since > (o.stuck || 150000)) await fail('stuck at step ' + w.id);
    const t = w.t; if (!t) { await sleep(300); continue; }
    if (t.kind == 'choice') {
      if (!w.buttons.length) { await sleep(300); continue; }
      const want = choose[w.id] != null ? choose[w.id] : (o.pick || 0);
      if (want == 'quiet') { if (!w.quiet) await fail('no quiet answer at ' + w.id); await sleep(500); continue; }
      const b = w.buttons[Math.min(want, w.buttons.length - 1)]; say(`   choice (${w.buttons.length}${w.quiet ? ' and quiet' : ''}): ${b.text}`); out.choices.push([w.id, b.text]);
      await sleep(400); await tap(page, b.x, b.y); await sleep(700); continue;
    }
    if (t.kind == 'look') { await drag(page, vp.width * 0.75, vp.height * 0.5, vp.width * 0.3, vp.height * 0.5); await sleep(700); continue; }      /* a finger drag turns the view */
    if (t.kind == 'still' || t.kind == 'wait') { await sleep(400); continue; }
    if (w.walking || w.moving || w.busy) { await sleep(250); continue; }
    const onScreen = u => u.front && u.x > 30 && u.x < vp.width - 30 && u.y > 110 && u.y < vp.height * 0.7;
    if (t.kind == 'solve') {
      /* a puzzle: no ring. Find the thing that belongs to the way I want, turn until it is in view, and tap it */
      const way = ways[w.id] || t.ways[0], mine = t.uses.filter(u => !u.way || u.way == way), u = mine.find(u => u.way == way) || mine[0];
      if (!u) { await sleep(500); continue; }
      if (onScreen(u)) { await tap(page, u.x, u.y); tries++; await sleep(1200); }
      else if (!u.front || u.x <= 30 || u.x >= vp.width - 30) { const s = u.front ? (u.x <= 30 ? -1 : 1) : u.side; await drag(page, vp.width / 2, vp.height * 0.45, vp.width / 2 + s * 120, vp.height * 0.45); await sleep(400); }
      else { await drag(page, vp.width / 2, vp.height * 0.45, vp.width / 2, vp.height * 0.45 + (u.y <= 110 ? -70 : 70)); await sleep(400); }
      continue;
    }
    if (!w.label) { await sleep(300); continue; }
    /* tap the thing itself where it can be seen; otherwise the words on the ring */
    if (t.kind == 'tap' && onScreen(t) && tries % 2 == 0) await tap(page, t.x, t.y); else await tap(page, w.label.x, w.label.y);
    tries++; await sleep(900);
  }
  return out;
};
