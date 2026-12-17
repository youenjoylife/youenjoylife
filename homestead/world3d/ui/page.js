/* page: the rare moment the story asks. A few words, then at most three ways on, printed as buttons. */
import { $ } from '../core/base.js';
import { G } from '../core/state.js';
import { write } from './journal.js';

const box = $('choices');
/* lines are written by the hand first; then the choices rise. Each choice is [words, fn]. */
export function page(lines, choices, id) {
  G.page = { id: id || 'page', n: 0 }; box.innerHTML = ''; box.classList.remove('on');
  write(lines, () => {
    choices.slice(0, 3).forEach(([label, fn], i) => {
      const b = document.createElement('button'); b.textContent = label; b.dataset.i = i;
      b.onclick = e => { e.stopPropagation(); if (!G.page) return; G.page = null; box.classList.remove('on'); box.innerHTML = ''; fn && fn(); };
      box.appendChild(b);
    });
    G.page.n = Math.min(3, choices.length); box.classList.add('on');
  });
}
