/* journal: the hand writes a little below the middle of the page, near the horizon (placeJournal keeps it out of the
   way of what I am about to touch). A line is a string, or {l} (words read off a page), {v} (the land's
   own voice), {say} (a visitor's voice), {sign} (a glyph and its note, kept). {note:..} inside a string is a pencilled
   margin note. The 2D game's pacing marks ({slow}, {pause} and the like) are read and dropped. */
import { $, RM, clamp } from '../core/base.js';
import { G } from '../core/state.js';
import { glyphSvg } from './glyphs.js';

const J = { q: [], busy: false, timer: 0, fade: 0, finish: null, hold: null };
const jin = $('jin'), jbox = $('journal');
export const SIGNS = {};                                /* filled by the regions: id -> {glyph, note} */
const clean = t => t.replace(/\{\/?(slow|fast|drift|pause)\}/g, '').replace(/~~/g, '').replace(/\s{2,}/g, ' ').trim();
export function write(lines, then) {
  const L = [].concat(lines).filter(l => l != null && l !== '' && !(typeof l == 'object' && l.e));
  L.forEach(l => J.q.push(l)); if (then) J.q.push(then);
  if (J.busy) {            /* something new happened: finish the line in hand, let stale lines go, write the new */
    const n = L.length + (then ? 1 : 0), stale = J.q.splice(0, J.q.length - n);
    stale.forEach(f => { if (typeof f == 'function') f(); });
    clearTimeout(J.timer); if (J.finish) J.finish();
  }
  nextLine();
}
export const journalBusy = () => J.busy;
export function hush() { jbox.classList.remove('on'); }
/* a thought, not a line: the loud mind (core/mind.js). Shown only while nothing is being written; it fades by itself,
   and the next written line simply replaces it */
export function think(text) {
  if (J.busy || G.page || G.ended) return false;
  clearTimeout(J.fade); jbox.classList.add('on');
  const p = document.createElement('p'); p.className = 'mind'; p.textContent = text; swap(p); jbox.classList.add('mind');
  J.fade = setTimeout(() => { if (!J.busy && !G.page && !G.ended) { jbox.classList.remove('on'); } }, G.instant ? 3500 : 6500);
  return true;
}
/* one line at a time: the line before does not vanish, it lifts and fades while the new one comes in under it */
function swap(p) {
  for (const o of [...jin.children]) { if (o.classList.contains('gone')) continue; if (RM) { o.remove(); continue; } o.classList.add('gone'); setTimeout(() => o.remove(), 420); }
  jin.appendChild(p);
}
/* a tap while the hand is still writing: the line is all there at once (the reading time after it is kept) */
export function skipLine() {
  if (!J.busy || !J.finish || !J.hold) return false;
  clearTimeout(J.timer); J.finish(); J.hold(); return true;
}
function nextLine() {
  const l = J.q.shift();
  if (l == null) { J.busy = G.busy = false; clearTimeout(J.fade); J.fade = setTimeout(() => { if (!J.busy && !G.ended && !G.page) jbox.classList.remove('on'); }, 9000); return; }
  if (typeof l == 'function') { l(); return nextLine(); }
  J.busy = G.busy = true; clearTimeout(J.fade); jbox.classList.add('on'); jbox.classList.remove('mind');
  const p = document.createElement('p');
  let text;
  if (typeof l == 'string') text = clean(l);
  else if (l.sign) { const sg = SIGNS[l.sign] || {}; p.className = 'sign'; p.innerHTML = glyphSvg(sg.glyph); text = sg.note || ''; }
  else { text = clean(l.l || l.v || l.say || ''); p.className = l.l ? 'letter' : l.say ? 'voice say' : 'voice';
    if (l.say && !/^["\u201c]/.test(text)) text = '\u201c' + text + '\u201d'; }   /* someone else's words wear quotes */
  swap(p);
  const parts = []; text.replace(/\{note:([^}]*)\}|([^{]+)/g, (m, n, t) => { parts.push(n != null ? { n } : { t }); });
  const spans = parts.map(x => { const s = document.createElement('span'); if (x.n != null) s.className = 'note'; p.appendChild(s); return [s, x.n != null ? x.n : x.t]; });
  let si = 0, ci = 0; const total = text.length;
  /* what this line takes on a phone, the hand writing it and the reading after (the play test's measure of a chapter) */
  G.readN = (G.readN || 0) + 1; G.readT = (G.readT || 0) + ([...text].reduce((m, c) => m + (c == '.' || c == ',' || c == ':' ? 0.15 : 0.026), 0) + clamp(total * 0.036, 1.6, 4.2));
  const hold = () => { J.finish = J.hold = null; J.timer = setTimeout(nextLine, G.instant ? 260 : clamp(total * 36, 1600, 4200)); };
  J.hold = hold;
  J.finish = () => { spans.forEach(([s, t]) => s.textContent = t); J.finish = null; };
  /* the line keeps its full height from the first letter, so nothing under it moves while the hand writes */
  spans.forEach(([s, t]) => { s.textContent = t; s.style.visibility = 'hidden'; }); const shown = s => { s.style.visibility = ''; };
  const fin0 = J.finish; J.finish = () => { spans.forEach(([s]) => shown(s)); fin0(); };
  if (RM || G.instant) { J.finish(); return hold(); }
  const tick = () => {
    if (si < spans.length) { const [s, t] = spans[si]; ci++; if (ci == 1) shown(s); s.textContent = t.slice(0, ci); if (ci < t.length) { const h = document.createElement('span'); h.style.visibility = 'hidden'; h.textContent = t.slice(ci); s.appendChild(h); } if (ci >= t.length) { si++; ci = 0; } }
    if (si >= spans.length) return hold();
    const ch = spans[si][1][ci - 1]; J.timer = setTimeout(tick, ch == '.' || ch == ',' || ch == ':' ? 150 : 26);
  };
  tick();
}

/* where the words sit: a little below the middle (58% of the height upright, 63% on its side), so the eye stays near
   the horizon. Each frame the game hands over what must not be covered (the thing I am about to touch, the words on its
   ring, the teaching line); if the words would sit on one of them they move a little up or down, on a soft spring, and
   keep to the side they chose while it still works, so they never hop back and forth. */
const JP = { y: -1, v: 0, side: 0, on: false, sab: 0, sat: 0 };
{ const mk = css => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;height:' + css; document.body.appendChild(d); return d; };
  const pb = mk('env(safe-area-inset-bottom)'), pt = mk('env(safe-area-inset-top)'), read = () => { JP.sab = pb.offsetHeight; JP.sat = pt.offsetHeight; };
  read(); addEventListener('resize', read); }
const hit = (y, h, x0, x1, r) => r.x1 > x0 && r.x0 < x1 && r.y1 > y && r.y0 < y + h;
export function placeJournal(dt, avoid) {
  const on = jbox.classList.contains('on'); if (!on && !JP.on && JP.y >= 0) return;
  const H = innerHeight, W = innerWidth, h = jbox.offsetHeight, w = jbox.offsetWidth, x0 = (W - w) / 2 - 10, x1 = (W + w) / 2 + 10;
  const base = H * (W > H ? 0.63 : 0.58), lo = Math.max(H * 0.36, JP.sat + 120), hi = H - JP.sab - 14 - h;
  const fits = y => y >= lo - 0.5 && y <= Math.max(lo, hi) + 0.5 && !avoid.some(r => hit(y, h, x0, x1, r));
  let want = clamp(base, lo, Math.max(lo, hi)), side = 0;
  if (!fits(want)) {
    const opts = []; for (const r of avoid) opts.push([r.y0 - 16 - h, -1], [r.y1 + 16, 1]);
    let best = null, bc = 1e9;
    for (const [y, sd] of opts) { if (!fits(y)) continue; const c = Math.abs(y - base) + (JP.side && sd != JP.side ? 60 : 0); if (c < bc) { bc = c; best = [y, sd]; } }
    if (best) { want = best[0]; side = best[1]; }
  }
  JP.side = side;
  if (JP.y < 0 || (on && !JP.on) || RM) { JP.y = want; JP.v = 0; }          /* coming in: it is simply there; it only glides while it is showing */
  else { const k = 7, s = Math.min(dt, 0.05); for (let left = dt; left > 1e-5; left -= s) { const d = Math.min(s, left); JP.v += (-(k * k) * (JP.y - want) - 2 * k * JP.v) * d; JP.y += JP.v * d; } }
  JP.on = on;
  jbox.style.transform = `translate(-50%,${JP.y.toFixed(1)}px)`;
}
export const journalBox = () => ({ y: JP.y, h: jbox.offsetHeight, w: jbox.offsetWidth, on: jbox.classList.contains('on') });
