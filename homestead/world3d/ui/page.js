/* page: the rare moment the story asks. A few words, then at most three ways on, printed as buttons. */
import { $ } from '../core/base.js';
import { G } from '../core/state.js';
import { write } from './journal.js';

const box = $('choices'); let timer = 0, gen = 0;
/* the cards go the way they came: they sink and fade (the class 'on' is gone at once, so nothing reads them as still asking) */
function away() {
  const g = ++gen; box.classList.remove('on'); box.classList.add('leaving');
  setTimeout(() => { if (g != gen) return; box.classList.remove('leaving'); box.innerHTML = ''; }, 300);
}
/* lines are written by the hand first; then the choices rise. Each choice is [words, fn]. */
/* quiet: { sec, words, fn }: saying nothing for that long is an answer too, shown as one faint line, never a button */
export function page(lines, choices, id, quiet) {
  const me = id || 'page'; clearTimeout(timer); G.page = { id: me, n: 0 }; gen++; box.innerHTML = ''; box.classList.remove('on', 'leaving');
  write(lines, () => {
    choices.slice(0, 3).forEach(([label, fn], i) => {
      const b = document.createElement('button'); b.textContent = label; b.dataset.i = i;
      b.onclick = e => { e.stopPropagation(); if (!G.page) return; clearTimeout(timer); G.page = null; away(); fn && fn(); };
      box.appendChild(b);
    });
    if (quiet) { const p = document.createElement('p'); p.className = 'faint'; p.textContent = quiet.words || 'or say nothing'; box.appendChild(p);
      timer = setTimeout(() => { if (!G.page || G.page.id != me) return; G.page = null; away(); quiet.fn && quiet.fn(); }, quiet.sec * 1000); }
    G.page.n = Math.min(3, choices.length); G.page.quiet = !!quiet; gen++; box.classList.remove('leaving'); box.classList.add('on');
  });
}
