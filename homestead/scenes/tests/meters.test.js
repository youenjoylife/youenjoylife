/* the meters alone, in node: every move is one step; the band; the drift brings even a wall at every turn to open by
   chapter 8, and a trusting walk sooner.   node homestead/scenes/tests/meters.test.js */
const path = require('path');
(async () => {
  const MT = await import(path.resolve(__dirname, '..', 'meters.js'));
  let f = {}; MT.attach(() => f); let bad = 0; const ok = (c, w) => { if (!c) { bad++; console.log('FAIL', w); } };
  ok(MT.get('t') == 2 && MT.band() == 'fear' && f.feet == 'boots', 'starts at t 2, fear, boots');
  MT.m('t', 5); ok(MT.get('t') == 3, 'one step at most');
  MT.m('sh', -9); MT.m('sh', -1); MT.m('sh', -1); MT.m('sh', -1); MT.m('sh', -1); MT.m('sh', -1); ok(MT.get('sh') == -5, 'held to its range');
  f = {}; MT.init(); MT.m('t', -1); MT.m('t', -1); MT.m('t', -1);
  for (let ch = 2; ch <= 8; ch++) { f.ch = ch; MT.drift(ch); MT.drift(ch); }
  ok(MT.get('t') == 7 && MT.band() == 'open' && f.openAt == 8, 'from t 0 the drift alone opens by chapter 8 (t ' + MT.get('t') + ', openAt ' + f.openAt + ')');
  f = {}; MT.init(); for (let i = 0; i < 4; i++) MT.m('t', 1); f.ch = 2; MT.drift(2); ok(MT.band() == 'open' && f.openAt == 2, 'a trusting first night opens on entering chapter 2');
  ok(MT.two('a', 'b') == 'b', 'open line'); f.m.t = 5; ok(MT.two('a', 'b') == '~~a~~ b', 'wary strikes the fear line'); f.m.t = 1; ok(MT.two('a', 'b') == 'a', 'fear line');
  MT.setFeet(true); ok(MT.feetK() == 1.25, 'bare feet are slow at first'); f.m.sole = 2; ok(MT.feetK() == 1, 'and not later'); MT.setFeet(false); ok(MT.feetK() == 0.85, 'boots are quick');
  console.log(bad ? `meters: ${bad} failure(s)` : 'meters: all as SCRIPT.md section 2 says'); process.exit(bad ? 1 : 0);
})();
