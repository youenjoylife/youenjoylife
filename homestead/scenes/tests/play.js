/* Plays chapters one and two of the scenes, from waking to the second card, by taps on an iPhone 13 page, twice: each
   run takes a different answer to most puzzles, tries a wrong thing or two, asks for hints, and makes different choices.
   Way A is barefoot, the fox fed, things shared and food let in; way B keeps its boots, feeds no one and keeps what it
   has. After each chapter the test checks the hidden meters and what they do to the world on screen.
   Each place is a standpoint I can look all the way round from: in one place on each way the test drags a full turn
   (no tap may come of a drag), checks the draw calls all the way round, and taps something behind the first view.
   Fails on any console error, page error, failed request or bad response.
     node homestead/scenes/tests/play.js            (SHOTS=1 also saves a picture of each place to the scratchpad;
                                                     CH2=1 starts at chapter two with chapter one's meters set) */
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
  let cdp = null;
  /* a finger drag across the screen, by touch events, held still a moment at the end so it does not fling */
  const drag = async (x, y, dx, dy, steps = 12) => {
    cdp = cdp || await page.context().newCDPSession(page);
    const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    await T('touchStart', [{ x, y }]);
    for (let i = 1; i <= steps; i++) { await T('touchMove', [{ x: x + dx * i / steps, y: y + dy * i / steps }]); await sleep(16); }
    await sleep(140); await T('touchEnd', []);
  };
  const still = async () => { const t0 = Date.now(); await sleep(60); while (Date.now() - t0 < 5000 && (await sc('__sc.look')).moving) await sleep(50); };
  /* turn my head toward a thing or a way on, by dragging, until it is near the middle of the view */
  const turnToward = async id => {
    for (let i = 0; i < 14; i++) { const a = await sc(`__sc.aim(${JSON.stringify(id)})`); if (!a) fail(`nothing called "${id}" to turn toward`);
      if (process.env.DEBUG) log(`aim ${id} ${a.yaw.toFixed(2)} ${a.pitch.toFixed(2)} ${JSON.stringify(await sc('__sc.look'))}`);
      if (Math.abs(a.yaw) < 0.2 && Math.abs(a.pitch) < 0.3) return; const k = await sc('__sc.radPx');
      await drag(195, 330, Math.max(-300, Math.min(300, a.yaw / k)), Math.max(-220, Math.min(220, a.pitch / k))); await still(); }
  };
  const onScreen = p => p && p.x > 30 && p.x < 360 && p.y > 100 && p.y < 580;
  const D = {
    log, sc, until, settle, drag, still, turnToward, tap,
    async thing(id) {
      await settle(); let p = await sc(`__sc.thing(${JSON.stringify(id)})`); if (!onScreen(p) && await sc(`!!__sc.aim(${JSON.stringify(id)})`)) { await turnToward(id); log(`turn toward ${id}`); }
      const t0 = Date.now();
      while (Date.now() - t0 < 8000) { p = await sc(`__sc.thing(${JSON.stringify(id)})`); if (p && !(await sc('__sc.glide')) && !(await sc('__sc.busy'))) break; await sleep(100); }
      if (!p) fail(`"${id}" is not on screen in ${await sc('__sc.scene')} (things: ${await sc('__sc.things()')})`);
      await tap(p.x, p.y); await settle(); log(`tap ${id}`);
    },
    async exit(id, to) {
      await settle(); let e = null, t0 = Date.now(), turned = false;
      while (Date.now() - t0 < 8000) { e = (await sc('__sc.exits()')).find(x => x.id == id); if (e) break; if (!turned && Date.now() - t0 > 600 && await sc(`!!__sc.aim(${JSON.stringify(id)})`)) { turned = true; await turnToward(id); log(`turn toward ${id}`); t0 = Date.now(); } await sleep(100); }
      if (!e) fail(`no exit "${id}" in ${await sc('__sc.scene')}`);
      for (let i = 0; i < 3; i++) { await sleep(500); e = (await sc('__sc.exits()')).find(x => x.id == id) || e; await tap(e.x, e.y);
        const t1 = Date.now(); while (Date.now() - t1 < 3000 && !(await sc(`__sc.glide || __sc.scene == ${JSON.stringify(to)}`))) await sleep(80);
        if (await sc(`__sc.glide || __sc.scene == ${JSON.stringify(to)}`)) break; log(`the tap on ${id} did not take, again`); }
      await until(`__sc.scene == ${JSON.stringify(to)} && !__sc.glide`, 15000, 'arrival at ' + to); await settle(); log(`→ ${to}`);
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
      const was = JSON.stringify(await sc('__sc.choice'));          /* a choice may lead straight to the next one: wait for this one to go */
      await tap(b.x, b.y); await until(`!__sc.choice || JSON.stringify(__sc.choice) != ${JSON.stringify(was)}`, 5000, 'the choice "' + text + '" to be taken'); await settle(); log(`choose ${text}`);
    },
    async hint() { const h = await sc('__sc.hintXY()'); await tap(h.x, h.y); await settle(); return sc('__sc.log.slice(-1)[0]'); },
    async expect(expr, what) { if (!(await sc(expr))) fail('expected ' + (what || expr) + '; flags ' + JSON.stringify(await sc('__sc.flags')) + ' held ' + JSON.stringify(await sc('__sc.held'))); },
    /* a whole turn of the head, by drags that start on things: no tap may come of it; the draw calls stay low all the way round */
    async fullTurn() {
      const n0 = await sc('__sc.taps'), sc0 = await sc('__sc.scene'), y0 = (await sc('__sc.look')).off, k = await sc('__sc.radPx');
      const step = 270, n = Math.ceil(2 * Math.PI / (step * k)) + 1; let calls = 0, onThing = 0;
      for (let i = 0; i < n; i++) { let x = 70, y = 400;
        for (const th of await sc('__sc.things()')) { const p = await sc(`__sc.thing(${JSON.stringify(th)})`); if (p && p.x > 60 && p.x < 110 && p.y > 160 && p.y < 520) { x = p.x; y = p.y; onThing++; break; } }
        await drag(x, y, step, i % 2 ? 30 : -30); await still(); calls = Math.max(calls, await sc('__sc.calls')); }
      const turned = (await sc('__sc.look')).off - y0;
      if (turned < 2 * Math.PI - 0.05) fail(`a full turn by drags turned only ${turned.toFixed(2)} rad`);
      if (await sc('__sc.taps') != n0 || await sc('__sc.scene') != sc0) fail('a drag tapped something');
      if (calls > 60) fail(`${calls} draw calls looking round`);
      log(`full turn in ${await sc('__sc.scene')}: ${turned.toFixed(2)} rad in ${n} drags (${onThing} begun on a thing), no taps, draw calls at most ${calls}`); D.maxCalls = Math.max(D.maxCalls || 0, calls);
    },
    async behind(id) { const a = await sc(`__sc.aim(${JSON.stringify(id)})`); if (!a || Math.abs(a.yaw) < 1.6) fail(`"${id}" is not behind me (yaw ${a && a.yaw.toFixed(2)})`); },
    async hintFor(id) { await sc('__sc.setLook(0, 0)'); await still(); const h = (await sc('__sc.hints()')).find(x => x.id == id); if (!h) fail(`no edge hint for "${id}" while it is behind me`);
      await tap(h.x, h.y); await still(); if (!(await sc('__sc.exits()')).find(x => x.id == id)) fail(`the edge hint did not turn me to "${id}"`); log(`edge hint turns me to ${id}`); },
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
  await d.fullTurn(); await d.behind('fallen'); await d.thing('fallen'); await d.expect('__sc.flags.l_fallen', 'the fallen tree behind me answers a tap');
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
  /* the slow wood, stillness, the bread, the open sky: t 2 to 6, wary; one thing shared; bare feet */
  await d.expect('__sc.meters.t == 6 && __sc.meters.band == "wary" && __sc.meters.sh == 1 && __sc.meters.feet == "bare"', 'the meters of a trusting first night');
  await d.expect('__sc.mood == "dawn" && __sc.deep > -0.05', 'a trusting dawn in its own colours');
}
async function wayB(d) {
  let h = await d.hint(); h = await d.hint(); h = await d.hint();
  if (!/drift|bird/.test(h || '')) throw new Error('[B] the third hint should say what to do, said: ' + h);
  await d.thing('drift'); await d.expect('__sc.flags.a_out && __sc.flags.a_dug');
  await d.exit('out', 'wood');
  await d.thing('moss'); await d.thing('carve');
  await d.exit('edge', 'cairn');
  await d.fullTurn(); await d.hintFor('back'); await d.sc('__sc.setLook(0, 0)'); await d.still();
  await d.behind('post'); await d.thing('post'); await d.expect('__sc.flags.l_post', 'the post behind me answers a tap');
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
  await d.choose('The punky wood'); await d.until('__sc.flags.foxSeen', 40000, 'the fox');
  await d.expect('!__sc.choice || !__sc.choice.includes("Stay still")', 'past the smoke the fox gives no choice');
  await d.choose('Back under the pines');
  await d.until('__sc.scene == "dawn" && !__sc.busy', 40000, 'first light');
  await d.choose('Put the boots'); await d.thing('north'); await d.until('__sc.ended', 30000, 'the closing card');
  /* a wall of smoke, and no answer to the fox: t 2 to 2, fear; nothing shared; boots */
  await d.expect('__sc.meters.t == 2 && __sc.meters.band == "fear" && __sc.meters.sh == 0 && __sc.meters.feet == "boots"', 'the meters of a fearful first night');
  await d.expect('__sc.mood == "dawn@fear" && __sc.deep < -0.1', 'a fearful dawn, drained and blue');
  await d.expect('__sc.log.some(l => /as if they could see me/.test(l))', 'the fearful line at the bells');
}
/* chapter two, after the card: Go on */
async function goOn(d) {
  await d.expect('__sc.nextCh == 2', 'the first card offers chapter two'); const b = await d.sc('__sc.cardOn()'); if (!b) throw new Error('no Go on button');
  await d.tap(b.x, b.y); await d.until('__sc.scene == "b_slope" && !__sc.busy && __sc.ch == 2', 40000, 'chapter two'); d.log('→ chapter two');
}
async function wayA2(d) {
  await d.expect('__sc.meters.band == "open"', 'a trusting night comes to the second day open');
  await d.expect('__sc.vis("warmline") && __sc.vis("fox")', 'bare feet find the warm line, and the fox follows');
  await d.expect('__sc.log.some(l => /Thistles/.test(l))', 'bare feet on the slope');
  await d.thing('warm'); await d.expect('__sc.flags.b_slopeDone');
  await d.exit('down', 'b_pen');
  await d.thing('bar'); await d.expect('__sc.log.some(l => /responds to relationship/.test(l))', 'the words on the top bar');
  await d.thing('tamsin'); await d.choose('Lean on the gate'); await d.expect('__sc.flags.b_goatsWatched');
  await d.thing('chase'); await d.expect('!__sc.flags.b_herded', 'chasing scatters them');
  await d.thing('lead'); await d.expect('__sc.flags.b_herded');
  await d.thing('topL'); await d.expect('__sc.flags.b_ajar && !__sc.flags.b_latched', 'one latch is for hands');
  await d.thing('lowL'); await d.expect('__sc.flags.b_latched');
  await d.exit('in', 'b_stand');
  await d.thing('doe'); await d.expect('!__sc.flags.b_letdown', 'pulling does not do it');
  await d.thing('cloth'); await d.thing('kettle'); await d.expect('__sc.held.includes("the warm cloth")');
  await d.thing('doe'); await d.expect('__sc.flags.b_letdown');
  await d.choose('Leave one side'); await d.choose('Drink it warm'); await d.until('__sc.flags.b_tamGone', 20000, 'the empty gate');
  await d.exit('out', 'b_west');
  await d.thing('limb'); await d.expect('__sc.held.includes("the cottonwood limb")');
  await d.exit('ford', 'b_ford');
  await d.thing('smooth'); await d.expect('!__sc.flags.b_ford', 'smooth water is deep');
  await d.thing('narrow'); await d.expect('__sc.flags.b_ford == "limb"');
  await d.exit('on', 'b_weir');
  await d.until('__sc.flags.b_orrMet', 30000, 'the man at the weir');
  await d.thing('stick'); await d.expect('!__sc.flags.b_gap', 'one stick does not hold water');
  await d.thing('withies'); await d.thing('gap'); await d.expect('__sc.flags.b_woven');
  await d.choose('Open my hands'); await d.expect('__sc.flags.shed_grievance');
  await d.exit('down', 'b_basket');
  await d.thing('fast'); await d.expect('!__sc.flags.b_set', 'nothing holds in the fast');
  await d.thing('prints'); await d.thing('basket'); await d.expect('__sc.flags.b_set');
  await d.thing('basket'); await d.choose('Let the old one go'); await d.choose('Watch his hands'); await d.until('__sc.flags.b_fishDone', 20000, 'the fish wrapped');
  await d.exit('pool', 'b_pool');
  await d.thing('rock'); await d.until('__sc.flags.heronIn', 30000, 'the heron, by keeping still');
  await d.thing('heron'); await d.expect('__sc.flags.heronStay', 'open, the heron stays');
  await d.thing('fire'); await d.choose('Give one to the fox'); await d.expect('__sc.flags.b_foxFish');
  await d.exit('night', 'b_night');
  await d.choose('In his lean-to'); await d.until('__sc.scene == "b_dawn" && !__sc.busy', 40000, 'first light by the water');
  await d.expect('__sc.vis("fox") && __sc.vis("orrin")', 'the fox curled by the willows, and Orrin upstream');
  await d.thing('bottom'); await d.until('__sc.ended', 30000, 'the second card');
  await d.expect('__sc.meters.t == 10 && __sc.meters.band == "open" && __sc.meters.sh == 4 && __sc.meters.ta == 2 && __sc.meters.feet == "bare"', 'the meters of an open second day');
  await d.expect('__sc.mood == "dawn@open" && __sc.deep > 0.05', 'an open dawn, warmed');
  await d.expect('__sc.log.some(l => /lifts one hand/.test(l)) && __sc.log.some(l => /gone sour/.test(l))', 'Orrin lifts a hand; the warm milk has soured');
}
async function wayB2(d) {
  await d.expect('__sc.meters.band == "fear"', 'a fearful night comes to the second day afraid');
  await d.expect('!__sc.vis("warmline") && !__sc.vis("fox")', 'boots feel no warm line, and no fox follows');
  await d.expect('__sc.log.some(l => /boots take the slope/.test(l))', 'boots on the slope');
  await d.thing('scree'); await d.expect('!__sc.flags.b_slopeDone', 'the scree is the wrong way down');
  await d.thing('bell'); await d.expect('__sc.flags.b_slopeDone');
  await d.exit('down', 'b_pen');
  await d.thing('tamsin'); await d.choose('Ask again'); await d.expect('__sc.flags.b_tamAsk');
  await d.thing('pan'); await d.expect('__sc.flags.b_herded');
  await d.thing('lowL'); await d.thing('topL'); await d.expect('__sc.flags.b_latched');
  await d.exit('in', 'b_stand');
  await d.thing('kid'); await d.expect('__sc.flags.b_letdown');
  await d.choose('Milk both sides'); await d.choose('Cool it'); await d.until('__sc.flags.b_tamGone', 20000, 'the empty gate');
  await d.exit('out', 'b_west');
  await d.thing('slack'); await d.exit('ford', 'b_ford');
  let h = await d.hint(); h = await d.hint(); h = await d.hint();
  if (!/breaks white/.test(h || '')) throw new Error('[B] the third hint at the ford should say where to cross, said: ' + h);
  await d.thing('white'); await d.choose('Wade in the boots'); await d.expect('__sc.flags.b_wadeBoots');
  await d.exit('on', 'b_weir');
  await d.until('__sc.flags.b_orrMet', 30000, 'the man at the weir');
  await d.thing('rocks'); await d.thing('gap'); await d.expect('__sc.flags.b_stoned');
  await d.choose('Nod'); await d.expect('__sc.flags.b_agreed');
  await d.exit('down', 'b_basket');
  await d.thing('bank'); await d.until('__sc.flags.b_holdAt', 20000, 'the fish, by sitting still');
  await d.thing('basket'); await d.thing('basket'); await d.choose('Keep her'); await d.choose('Cook them whole'); await d.until('__sc.flags.b_fishDone', 20000, 'the fish wrapped');
  await d.exit('pool', 'b_pool');
  await d.thing('fire'); await d.expect('!__sc.choice.some(c => /fox/.test(c))', 'no fox to give a fish to'); await d.choose('Eat both');
  await d.exit('night', 'b_night');
  await d.choose('Under the willow'); await d.until('__sc.scene == "b_dawn" && !__sc.busy', 40000, 'first light by the water');
  await d.expect('!__sc.vis("fox") && __sc.vis("orrin")', 'no fox at first light; Orrin upstream');
  await d.thing('bottom'); await d.until('__sc.ended', 30000, 'the second card');
  await d.expect('__sc.meters.t == 3 && __sc.meters.band == "fear" && __sc.meters.sh == -2 && __sc.meters.ta == 0 && __sc.meters.feet == "boots" && __sc.meters.blis == 2', 'the meters of a fearful second day');
  await d.expect('__sc.mood == "dawn@fear" && __sc.deep < -0.1', 'a fearful dawn, drained and blue');
  await d.expect('__sc.log.some(l => /still telling it/.test(l)) && __sc.log.some(l => /still sweet/.test(l))', 'Orrin still chopping at the water; the cold milk sweet');
}

(async () => {
  const { chromium, devices } = require('playwright');
  if (process.env.SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const server = await serve(), browser = await chromium.launch({ args: ARGS });
  let bad = 0;
  const CH2 = !!process.env.CH2, START = { A: '&t=6&feet=bare&sh=1', B: '&t=2&feet=boots' };
  for (const [name, way, way2] of [['A', wayA, wayA2], ['B', wayB, wayB2]]) { if (process.env.ONLY && process.env.ONLY != name) continue;
    const ctx = await browser.newContext({ ...devices['iPhone 13'] }), page = await ctx.newPage(), errors = [];
    page.on('console', m => { if (m.type() == 'error') errors.push('console: ' + m.text()); });
    page.on('pageerror', e => errors.push('pageerror: ' + e.message));
    page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
    page.on('response', r => { if (r.status() >= 400) errors.push('http ' + r.status() + ': ' + r.url()); });
    const t0 = Date.now();
    try {
      await page.goto(server.url + BASE + 'index.html?instant&nosave&speed=3' + (CH2 ? '&at=b_slope' + START[name] : ''));
      await page.waitForFunction(() => window.__sc && document.getElementById('title').classList.contains('on'), null, { timeout: 90000 });
      if (CH2 && name == 'A') await page.evaluate(() => { __sc.setFlag('foxFed'); __sc.setFlag('bootsDone'); });
      await page.touchscreen.tap(195, 420);
      await page.waitForFunction(CH2 ? () => __sc.started && __sc.scene == 'b_slope' : () => __sc.started && __sc.scene == 'hollow', null, { timeout: 10000 });
      await sleep(1500);
      const d = driver(page, name);
      if (!CH2) { await way(d); console.log(`  [${name}] chapter one card in ${((Date.now() - t0) / 1000).toFixed(0)}s`); await goOn(d); }
      await way2(d);
      const f = await page.evaluate('__sc.flags'), calls = await page.evaluate('__sc.calls'), g = await page.evaluate('__sc.ghosts()');
      const echoes = g.filter(x => x.plays > 0).map(x => x.id);
      console.log(`  [${name}] second card in ${((Date.now() - t0) / 1000).toFixed(0)}s; meters ${JSON.stringify(await page.evaluate('__sc.meters'))}; draw calls ${calls}; echoes seen: ${echoes.join(', ') || 'none'}`);
      if (!echoes.includes('walker')) throw new Error(`[${name}] the stream walker did not come`);
      if (!echoes.length) throw new Error(`[${name}] no echo of the homesteaders played`);
      if (d.maxCalls) console.log(`  [${name}] most draw calls looking round: ${d.maxCalls}`);
      if (calls > 60) throw new Error(`[${name}] ${calls} draw calls`);
      const lines = (await page.evaluate('__sc.log')).join('\n'); if (/[\u2013\u2014]/.test(lines)) throw new Error(`[${name}] a dash in the journal`);
      if (process.env.SHOTS) await page.screenshot({ path: `${SHOTS}/${name}_card.png` });
    } catch (e) { bad++; console.log('FAIL', e.message); try { await page.screenshot({ path: `${SHOTS}_fail_${name}.png` }); } catch (_) {} }
    if (errors.length) { bad++; console.log(`FAIL [${name}] errors:\n  ` + errors.slice(0, 10).join('\n  ')); }
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(bad ? `scenes play: ${bad} failure(s)` : `scenes play: both ways through ${CH2 ? 'chapter two' : 'chapters one and two'}, no errors`);
  process.exit(bad ? 1 : 0);
})();
