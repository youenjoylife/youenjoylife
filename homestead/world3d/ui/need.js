/* need: the line at the head of the page. What I need, and a pencilled reason. */
import { $ } from '../core/base.js';

let cur = '';
export function setNeed(need, why, bare) {
  const el = $('need'), key = (need || '') + '|' + (why || '') + (bare ? '|b' : ''); if (key == cur) return; cur = key;
  if (!need) { el.classList.remove('on'); return; }
  el.innerHTML = ''; const s = document.createElement('span'); s.className = 'nw'; s.textContent = bare ? '' : 'I need to '; const b = document.createElement('b'); b.textContent = need;
  /* the words can be tapped to ask for a hint (core/game.js askHint): a small pencilled mark says so */
  const q = document.createElement('i'); q.textContent = ' ?'; q.title = 'Ask for a hint'; q.style.cssText = 'font:16px var(--hand);color:var(--pencil);opacity:.75;padding:0 6px';
  const wrap = document.createElement('div'); wrap.append(s, b, q); wrap.style.cssText = 'pointer-events:auto;cursor:pointer;display:inline-block'; el.append(wrap);
  if (why) { const sm_ = document.createElement('small'); sm_.textContent = why; sm_.style.pointerEvents = 'auto'; el.append(sm_); }
  el.classList.remove('pen'); void el.offsetWidth; el.classList.add('on', 'pen');
}
export function hideNeed() { cur = ''; $('need').classList.remove('on'); }
