/* The sound of my own body (audio/audio.js): the audio context runs after the first click, and footsteps change with
   the ground under me (at least three kinds: grass, leaf litter, stone, water in the stream, the cave floor), bare feet
   are heard as bare, and breathing goes on by itself. Reads __w3d.sound. Fails on any console error.
     node homestead/world3d/tests/sound.js */
const { chromium } = require('playwright');
const { serve, watch, sleep, ARGS } = require('./lib.js');

(async () => {
  const server = await serve(), url = `${server.url}/index.html?instant&speed=3&q=2&ch=1&flags=up,out,barefoot`;
  const browser = await chromium.launch({ args: ARGS.concat(['--autoplay-policy=no-user-gesture-required']) });
  const ctx = await browser.newContext({ viewport: { width: 900, height: 600 } }), page = await ctx.newPage(), errors = watch(page);
  const need = (ok, msg) => { if (!ok) throw new Error(msg + '\n' + errors.join('\n')); };
  await page.goto(url); await page.waitForFunction(() => window.__w3d && document.getElementById('title').classList.contains('on'), null, { timeout: 60000 });
  await page.click('#title'); await sleep(2500);
  need(await page.evaluate(() => window.__w3d.audio) == 'running', 'the audio context is not running');
  need(await page.evaluate(() => !!window.__w3d.sound), 'no __w3d.sound');
  const walk = async (x, z, place, ms = 2600) => {
    await page.evaluate(([x, z, p]) => window.__w3d.warp(x, z, p), [x, z, place]); await sleep(700);
    await page.keyboard.down('w'); await sleep(ms); await page.keyboard.up('w'); await sleep(400);
    return page.evaluate(() => window.__w3d.sound);
  };
  const near = await page.evaluate(() => window.__w3d.player);
  let s = await walk(near.x, near.z); console.log('  start', s.feet.slice(-3), s.mode);
  /* the open grass of the ridge, the woods, the rock, the stream */
  const spots = await page.evaluate(async () => { const m = await import('./world/map.js'), l = await import('./world/land.js');
    return { rock: m.MAP.rock, ridge: [m.pathX(20) + 6, 20], woods: [-4.6, 44], stream: [l.streamX(-85), -85] }; });
  for (const [k, p] of Object.entries(spots)) { s = await walk(p[0], p[1], 'out', k == 'rock' ? 1200 : 2600); console.log('  ' + k, s.feet.slice(-2), s.mode); }
  console.log('  kinds', JSON.stringify(s.kinds), 'crackles', s.crackles, 'wind pan', s.wind.toFixed(2));
  let kinds = Object.keys(s.kinds);
  need(kinds.length >= 3, 'footsteps should change with the ground: only ' + kinds);
  need(s.feet.some(f => /:bare$/.test(f)), 'bare feet should sound bare');
  need(s.mode, 'no breathing');
  /* the cave floor, in its long answer */
  await page.goto(url.replace('ch=1&flags=up,out,barefoot', 'ch=3')); await page.waitForFunction(() => window.__w3d && document.getElementById('title').classList.contains('on'), null, { timeout: 60000 });
  await page.click('#title'); await sleep(2500); await page.evaluate(() => window.__w3d.warp(62, 6, 'out')); await sleep(4000); s = await walk(303, 0, 'cave', 1800); console.log('  cave', s.feet.slice(-2), s.mode);
  need(s.kinds.cave, 'no footsteps on the cave floor');
  need(!errors.length, 'errors:\n' + errors.join('\n'));
  kinds = kinds.concat(Object.keys(s.kinds)).filter((k, i, a) => a.indexOf(k) == i); console.log('sound: ok,', kinds.length, 'grounds:', kinds.join(' '));
  await browser.close(); server.close();
})().catch(e => { console.error(e.message); process.exit(1); });
