/* ---------- The Grip ----------
   Your verb bar is your mind. Each doing verb (take, use, open, make, close, and the clock)
   has a grip. When the land teaches you that you don't need it (config.grip[].loosen), the verb
   turns ghost: drawn as an outline, still usable. After the next puzzle you solve (or three
   actions) it is gone. Being verbs grow in the gaps (config.verbsGrow). Look becomes See, and
   is gone only in the last Act. Gone is for good, unless content restores it with {"grip": verb}.
   Content interface: README "The Grip". */
const DOING = ['take', 'use', 'open', 'make', 'close'];
const GLYPH = { hand: '✋', circle: '◯', eye: '👁', palm: '🖐', ring: '⊙' };
function gripList() { return cfg().grip || []; }
function gripState(v) { const g = G.S && G.S.grip; return (g && g[v]) || 'held'; }
// doing verbs still in your hands: unlocked, and not gone
function doingLeft() { return typeof verbsNow === 'function' ? verbsNow().filter((v) => DOING.includes(v.id)).map((v) => v.id) : []; }
function doingHeld() { return doingLeft().filter((v) => gripState(v) === 'held'); }
function gripSet(v, st) {
  const S = G.S; S.grip = S.grip || {}; S.gripAt = S.gripAt || {};
  S.grip[v] = st; S.gripAt[v] = { steps: S.counts.steps || 0, solved: S.counts.solved || 0 };
}
const GHOST_USE = ['Your hand remembers how.', 'You reach for it out of habit. It still works.', 'Old habit. It still works, lightly.'];
// called when the player uses a verb: a ghost verb still works, with a soft line
function gripUse(v) {
  if (!G.S || gripState(v) !== 'ghost' || v === 'look') return;
  const S = G.S; S.counts.ghostUse = (S.counts.ghostUse || 0) + 1;
  if (S.counts.ghostUse % 3 === 1) say(`<span class="dim ghostuse">${GHOST_USE[Math.floor(S.counts.ghostUse / 3) % GHOST_USE.length]}</span>`);
}
// effect {"tighten": verb}: forcing grips a ghost verb again, and the color steps back this turn
function gripTighten(v) {
  if (!G.S) return;
  G.ui.colorRecede = (G.ui.colorRecede || 0) + 1;
  if (gripState(v) === 'ghost') { gripSet(v, 'held'); (G.S.gripTight = G.S.gripTight || {})[v] = G.S.counts.steps || 0; }
}
// effect {"grip": verb}: the verb comes back to your hands
function gripRestore(v) { if (G.S) { gripSet(v, 'held'); (G.S.gripKept = G.S.gripKept || {})[v] = true; } } // kept: it won't loosen again on its own
function gripTick() {
  const S = G.S; if (!S || !S.started) return;
  S.grip = S.grip || {}; S.gripAt = S.gripAt || {};
  const now = S.counts.steps || 0;
  for (const g of gripList()) {
    const v = g.verb, st = gripState(v), at = S.gripAt[v] || { steps: 0, solved: 0 };
    const tight = (S.gripTight || {})[v];
    if (st === 'held' && !(S.gripKept || {})[v] && test(g.loosen) && (tight === undefined || now - tight >= 5)) {
      gripSet(v, 'ghost');
      say(`<span class="newverb grip">${fill(g.ghostText || (v === 'look' ? 'You stop looking at things and start seeing them.' : v === 'clock' ? 'You stop counting the days.' : `You reach for ${cap1(v)} less than you used to.`))}</span>`);
      if (v === 'take' && !S.flags.takeFadeTold) { S.flags.takeFadeTold = true; say('<span class="crayon">YOU DONT NEED THAT ONE ANYMORE.</span>'); }
    } else if (st === 'ghost' && (v !== 'look' || (S.act || 1) >= 5) && ((S.counts.solved || 0) > at.solved || now - at.steps >= 3)) {
      gripSet(v, 'gone');
      if (G.ui.verb === v) G.ui.verb = 'look';
      if (v === 'look' && G.ui.verb === 'look') G.ui.verb = 'stay';
      say(`<span class="newverb grip gone">${fill(g.goneText || (v === 'clock' ? 'The days stop needing to be counted.' : `${cap1(v)} is gone from your hands. You don't miss it.`))}</span>`);
    }
  }
  hiddenToTick(); patternTick();
}
// hotspots that only exist once a verb has let go
function hiddenOk(h) { return !h.hiddenTo || gripState(h.hiddenTo) === 'gone'; }
function hiddenToTick() {
  const S = G.S, r = room(); if (!r || r.micro) return;
  const seen = (S.hidSeen = S.hidSeen || {});
  const fresh = (r.hotspots || []).filter((h) => h.hiddenTo && hiddenOk(h) && test(h.if) && !seen[r.id + ':' + h.id]);
  if (!fresh.length) return;
  const vis = hotspots(r).filter((h) => h.id !== PILE_ID && !fresh.includes(h));
  fresh.forEach((h) => { seen[r.id + ':' + h.id] = true; });
  const h = fresh[0]; const w = typeof whereIs === 'function' ? whereIs(h, vis, r) : '';
  say(`<span class="notice hidden-to">Now that you aren't reaching for anything, you notice ${ref(h.name)}${w ? ', ' + w.replace(/,$/, '').replace(/^./, (c) => c.toLowerCase()) : ''}.</span>`);
  G.ui.noticed = fresh.map((x) => x.id);
  const fr = (S.fresh = S.fresh || {}); fr[r.id] = (fr[r.id] || []).concat(fresh.map((x) => x.id));
}
// the Patterns page: each pattern you live out gets stamped, with its glyph
function patternTick() {
  const S = G.S; S.pat = S.pat || {};
  for (const p of cfg().patterns || []) {
    if (S.pat[p.id] !== undefined || !test(p.when)) continue;
    S.pat[p.id] = S.counts.steps || 0; S.patLast = p.id;
    say(`<span class="pattern">${GLYPH[p.glyph] || '◯'} <b>${fill(p.title)}</b> <span class="dim">(Patterns, in your Notebook)</span></span>`);
  }
}
function patternNewest() { const S = G.S; const p = S && S.patLast && (cfg().patterns || []).find((x) => x.id === S.patLast); return p || null; }
function patternLine() { const p = patternNewest(); return p ? `${GLYPH[p.glyph] || '◯'} ${fill(p.title)}` : ''; }
// from Act 3 the patterns guide you, not the Next line
function patternsLead() { return !!(G.S && (G.S.act || 1) >= 3 && (cfg().patterns || []).length); }
function patternsHtml() {
  const S = G.S; const got = (cfg().patterns || []).filter((p) => (S.pat || {})[p.id] !== undefined).sort((a, b) => S.pat[a.id] - S.pat[b.id]);
  const by = {}; got.forEach((p) => { by[p.glyph] = (by[p.glyph] || 0) + 1; });
  return `<div class="eyebrow">What keeps happening</div><h3>Patterns</h3>
    <p class="dim">Each time the land answers the same way, it leaves its mark here.</p>
    ${got.length ? `<p class="glyphs">${Object.entries(by).map(([g, n]) => `<span title="${esc(g)}">${GLYPH[g] || '◯'}${n > 1 ? `<small>×${n}</small>` : ''}</span>`).join(' ')}</p><ul class="patterns">${got.map((p) => `<li><b>${GLYPH[p.glyph] || '◯'}</b> ${fill(p.title)}</li>`).join('')}</ul>` : '<p>Nothing yet. Keep watching.</p>'}`;
}
// how much pencil creeps in from the corners: more doing verbs held, more edge
function gripEdgeLevel() {
  if (!G.S || !gripList().length) return 0;
  const n = doingHeld().length;
  const lvl = n === 0 ? 0 : n <= 2 ? 1 : n === 3 ? 2 : 3;
  return Math.min(4, lvl + (G.ui.colorRecede || 0));
}
function gripRender() {
  const game = document.getElementById('game'); if (!game || !G.S) return;
  const lvl = gripEdgeLevel();
  [0, 1, 2, 3, 4].forEach((n) => game.classList.toggle('grip-' + n, lvl === n));
  game.classList.toggle('noclock', gripState('clock') === 'gone');
  game.classList.toggle('clockghost', gripState('clock') === 'ghost');
  G.ui.colorRecede = 0;
}
