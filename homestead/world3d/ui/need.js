/* need: the line at the head of the page. What I need, and a pencilled reason. */
import { $ } from '../core/base.js';

let cur = '';
export function setNeed(need, why, bare) {
  const el = $('need'), key = (need || '') + '|' + (why || '') + (bare ? '|b' : ''); if (key == cur) return; cur = key;
  if (!need) { el.classList.remove('on'); return; }
  el.innerHTML = ''; const s = document.createElement('span'); s.className = 'nw'; s.textContent = bare ? '' : 'I need to '; const b = document.createElement('b'); b.textContent = need;
  const wrap = document.createElement('div'); wrap.append(s, b); el.append(wrap);
  if (why) { const sm_ = document.createElement('small'); sm_.textContent = why; el.append(sm_); }
  el.classList.remove('pen'); void el.offsetWidth; el.classList.add('on', 'pen');
}
export function hideNeed() { cur = ''; $('need').classList.remove('on'); }
