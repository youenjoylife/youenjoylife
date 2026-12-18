/* book: my field notes. The signs I can read (each a glyph and its line), the things I don't know yet, and, quietly
   at the foot, a way to begin again. Opened by the small book button; never forced open. */
import { $ } from '../core/base.js';
import { S, G, wipe } from '../core/state.js';
import { glyphSvg } from './glyphs.js';
import { SIGNS } from './journal.js';

export const QUESTIONS = {};                             /* filled by the regions: id -> words */
const el = $('book'), btn = $('bookb');
const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
export function bookOpen() { return el.classList.contains('on'); }
export function openBook() {
  const sg = S.signs.filter(g => SIGNS[g]), qs = S.asked.filter(q => QUESTIONS[q]);
  el.querySelector('.in').innerHTML = `<h2>Field notes</h2>`
    + `<h3>Signs I can read</h3>` + (sg.length ? `<div class="bsigns">` + sg.map(g => `<p>${glyphSvg(SIGNS[g].glyph)}<span>${esc(SIGNS[g].note)}</span></p>`).join('') + `</div>` : `<p class="none">None yet.</p>`)
    + `<h3>Things I don't know yet</h3>` + (qs.length ? `<ul class="bqs">` + qs.map(q => `<li>${esc(QUESTIONS[q])}</li>`).join('') + `</ul>` : `<p class="none">Nothing yet.</p>`)
    + `<div class="bfoot"><button id="bclose">Close</button><button id="bagain" class="quiet">Begin again</button></div>`;
  $('bclose').onclick = closeBook;
  $('bagain').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { wipe(); location.reload(); } else { b.dataset.sure = 1; b.textContent = 'Begin again from the woods?'; } };
  el.classList.add('on'); btn.classList.remove('new'); G.book = true;
}
export function closeBook() { el.classList.remove('on'); G.book = false; }
btn.onclick = e => { e.stopPropagation(); bookOpen() ? closeBook() : openBook(); };
el.addEventListener('click', e => { if (e.target === el) closeBook(); });
/* a sign was kept: its glyph flies from the middle of the page to the book */
export function signToast(glyph) {
  btn.style.display = 'block'; btn.classList.add('new');
  if (G.instant) return;
  const d = document.createElement('div'); d.className = 'gfly'; d.innerHTML = glyphSvg(glyph); document.body.appendChild(d);
  const b = btn.getBoundingClientRect(), x0 = innerWidth / 2 - 30, y0 = innerHeight * 0.42;
  try {
    d.animate([{ transform: `translate3d(${x0}px,${y0 + 20}px,0) scale(.6)`, opacity: 0 }, { transform: `translate3d(${x0}px,${y0}px,0) scale(1.25)`, opacity: 1, offset: 0.25 }, { transform: `translate3d(${x0}px,${y0}px,0) scale(1.15)`, opacity: 1, offset: 0.62 },
      { transform: `translate3d(${b.left - 8}px,${b.top - 8}px,0) scale(.45)`, opacity: 0.2 }], { duration: 2400, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = () => d.remove();
  } catch (e) { d.remove(); }
  setTimeout(() => d.remove(), 2800);
}
export function showBookButton() { btn.style.display = 'block'; }
