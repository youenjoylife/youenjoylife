/* journal: the hand writes at the foot of the page. A line is a string, or {l} (words read off a page), {v} (the land's
   own voice), {say} (a visitor's voice), {sign} (a glyph and its note, kept). {note:..} inside a string is a pencilled
   margin note. The 2D game's pacing marks ({slow}, {pause} and the like) are read and dropped. */
import { $, RM, clamp } from '../core/base.js';
import { G } from '../core/state.js';
import { glyphSvg } from './glyphs.js';

const J = { q: [], busy: false, timer: 0, fade: 0, finish: null };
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
  const p = document.createElement('p'); p.className = 'mind'; p.textContent = text; jin.replaceChildren(p);
  J.fade = setTimeout(() => { if (!J.busy && !G.page && !G.ended) { jbox.classList.remove('on'); } }, G.instant ? 3500 : 6500);
  return true;
}
function nextLine() {
  const l = J.q.shift();
  if (l == null) { J.busy = G.busy = false; clearTimeout(J.fade); J.fade = setTimeout(() => { if (!J.busy && !G.ended && !G.page) jbox.classList.remove('on'); }, 9000); return; }
  if (typeof l == 'function') { l(); return nextLine(); }
  J.busy = G.busy = true; clearTimeout(J.fade); jbox.classList.add('on');
  const p = document.createElement('p');
  jin.replaceChildren();                                  /* one line at a time: an older line lingering above read as a second voice */
  let text;
  if (typeof l == 'string') text = clean(l);
  else if (l.sign) { const sg = SIGNS[l.sign] || {}; p.className = 'sign'; p.innerHTML = glyphSvg(sg.glyph); text = sg.note || ''; }
  else { text = clean(l.l || l.v || l.say || ''); p.className = l.l ? 'letter' : l.say ? 'voice say' : 'voice';
    if (l.say && !/^["\u201c]/.test(text)) text = '\u201c' + text + '\u201d'; }   /* someone else's words wear quotes */
  jin.appendChild(p);
  const parts = []; text.replace(/\{note:([^}]*)\}|([^{]+)/g, (m, n, t) => { parts.push(n != null ? { n } : { t }); });
  const spans = parts.map(x => { const s = document.createElement('span'); if (x.n != null) s.className = 'note'; p.appendChild(s); return [s, x.n != null ? x.n : x.t]; });
  let si = 0, ci = 0; const total = text.length;
  const hold = () => { J.finish = null; J.timer = setTimeout(nextLine, G.instant ? 260 : clamp(total * 36, 1600, 4200)); };
  J.finish = () => { spans.forEach(([s, t]) => s.textContent = t); J.finish = null; };
  if (RM || G.instant) { spans.forEach(([s, t]) => s.textContent = t); return hold(); }
  const tick = () => {
    if (si < spans.length) { const [s, t] = spans[si]; ci++; s.textContent = t.slice(0, ci); if (ci >= t.length) { si++; ci = 0; } }
    if (si >= spans.length) return hold();
    const ch = spans[si][1][ci - 1]; J.timer = setTimeout(tick, ch == '.' || ch == ',' || ch == ':' ? 150 : 26);
  };
  tick();
}
