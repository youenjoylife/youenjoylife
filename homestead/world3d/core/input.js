/* input: a finger (tap to walk or use, drag to look), a mouse (it is the eye; click to use), and the keys. */
import { COARSE, $, clamp } from './base.js';
import { canvas } from './gfx.js';
import { G } from './state.js';
import { keys } from './player.js';
import { cam, V, firstPerson, lookBy, setView } from './camera.js';
import { bloom } from './feedback.js';
import { tap, useCurrent, askHint } from './game.js';
import { SH, SHED, shedLevel } from './shed.js';

export const ptr = { id: null, x: 0, y: 0, sx: 0, sy: 0, t: 0, drag: false };
/* desktop: moving the mouse turns the view, with no button held. A click locks the pointer where the browser allows it,
   and then a click uses whatever sits under the small dot in the middle. Without a lock the view still follows the mouse
   and keeps turning while the cursor rests near a side edge. */
const MOUSELOOK = !COARSE;
const dot = document.createElement('div');
dot.style.cssText = 'position:fixed;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#FBF4E2;box-shadow:0 0 0 1.5px rgba(58,40,23,.55),0 0 8px rgba(255,213,138,.7);pointer-events:none;z-index:5;opacity:0;transition:opacity .3s';
document.body.appendChild(dot);
const locked = () => document.pointerLockElement === canvas;
const free = () => { if (locked() && document.exitPointerLock) document.exitPointerLock(); };
document.addEventListener('pointerlockchange', () => { dot.style.opacity = locked() ? '1' : '0'; canvas.style.cursor = locked() ? 'none' : ''; });
const edge = { x: -1, y: -1, fresh: false, out: 0, outT: 0 };
if (MOUSELOOK) {
  addEventListener('mousemove', e => {                      /* on the window, so the ring's words under the cursor do not stop the eye */
    edge.x = e.clientX; edge.y = e.clientY; if (ptr.drag || G.page || G.book || !G.started || G.ended) return;
    const mx = e.movementX || 0, my = e.movementY || 0;
    if (Math.abs(mx) > 90 || Math.abs(my) > 90 || edge.fresh) { edge.fresh = false; return; }      /* a jump as the cursor enters, not a look */
    const onUi = !!(e.target && e.target.closest && e.target.closest('button, #book, #title, #end, a, input'));   /* only real buttons stop the eye; text and the compass never do */
    if (locked()) lookBy(mx, my, 1); else if (e.buttons === 0 && !onUi) { lookBy(mx, 0, 0.8); lookBy(0, my, 0.35); }
  });
  /* the cursor slipping out the side keeps the turn going (for a few seconds) instead of stopping dead */
  document.documentElement.addEventListener('mouseleave', () => {
    const w = innerWidth; edge.out = edge.x >= 0 && edge.x < w * 0.2 ? -1 : edge.x > w * 0.8 ? 1 : 0; edge.outT = performance.now();
    edge.x = -1; edge.fresh = true;
  });
  document.documentElement.addEventListener('mouseenter', () => { edge.fresh = true; edge.out = 0; });
  addEventListener('blur', () => { edge.out = 0; edge.x = -1; });
  let lastT = performance.now();
  (function edgeTurn() {
    requestAnimationFrame(edgeTurn);
    const now = performance.now(), k = Math.min(4, (now - lastT) / 16.7); lastT = now;   /* the same speed at any frame rate */
    if (locked() || ptr.id != null || G.page || G.book || !G.started || G.ended) return;
    if (edge.out) { if (performance.now() - edge.outT < 4000) lookBy(edge.out * 5 * k, 0, 1); else edge.out = 0; return; }
    if (edge.x < 0) return;
    const m = innerWidth * 0.12; let s = 0;
    if (edge.x < m) s = -(1 - edge.x / m); else if (edge.x > innerWidth - m) s = 1 - (innerWidth - edge.x) / m;
    if (s) lookBy(Math.sign(s) * (0.25 + 0.75 * Math.abs(s)) * Math.abs(s) * 6 * k, 0, 1);   /* near the edge the view keeps turning, faster the closer */
  })();
}
canvas.addEventListener('pointerdown', e => {
  if (MOUSELOOK && e.pointerType == 'mouse' && G.started && !G.ended && !G.page && !G.book) {
    if (locked()) { e.preventDefault(); tap(innerWidth / 2, innerHeight / 2); return; }
    /* no automatic pointer lock: the cursor stays free so the hand, the book and every button can be clicked */
  }
  if (ptr.id != null) return; ptr.id = e.pointerId; ptr.x = ptr.sx = e.clientX; ptr.y = ptr.sy = e.clientY; ptr.t = performance.now(); ptr.drag = false; try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerId != ptr.id) return;
  if (!ptr.drag && Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 12) ptr.drag = true;
  if (ptr.drag) lookBy(e.clientX - ptr.x, e.clientY - ptr.y, 2);
  ptr.x = e.clientX; ptr.y = e.clientY;
});
const pup = e => { if (e.pointerId != ptr.id) return; ptr.id = null; if (!ptr.drag && e.type == 'pointerup' && performance.now() - ptr.t < 600) tap(e.clientX, e.clientY); ptr.drag = false; };
canvas.addEventListener('pointerup', pup); canvas.addEventListener('pointercancel', pup);
canvas.addEventListener('contextmenu', e => e.preventDefault());
$('label').addEventListener('click', e => { e.stopPropagation(); bloom(e.clientX, e.clientY, true); useCurrent(); });
/* the need line is where I ask for a hint (H does the same). If the ring's words lie under it, the tap is theirs */
$('need').addEventListener('click', e => { e.stopPropagation(); const L = $('label'), r = L.getBoundingClientRect();
  if (L.classList.contains('on') && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) return useCurrent(); bloom(e.clientX, e.clientY, true); askHint(); });
$('view').onclick = e => { e.stopPropagation(); setView(V.view == 'fp' ? 'tp' : 'fp'); };
export const onKey = { begin: null };
addEventListener('keydown', e => {
  if (e.code == 'KeyV' && G.started && !e.repeat) setView(V.view == 'fp' ? 'tp' : 'fp');
  if (e.code == 'KeyH' && G.started && !e.repeat) askHint();
  if (e.code == 'Enter' || e.code == 'Space') { if (!G.started) { if (onKey.begin) onKey.begin(); return; } if (!e.repeat) { if (G.page) { const b = $('choices').querySelector('button'); if (b) b.click(); } else useCurrent(); } e.preventDefault(); }
  if (/^Digit[123]$/.test(e.code) && G.page) { const b = $('choices').querySelectorAll('button')[+e.code.slice(5) - 1]; if (b) b.click(); }
  if (e.code == 'Escape' || e.code == 'KeyB') { if (e.code == 'KeyB' && G.started) { free(); $('bookb').click(); } }
  keys[e.code] = true; if (/^(Key[WASD]|Arrow)/.test(e.code)) G.still = 0;
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
/* a page of choices or the open book needs the cursor back */
export function stepInput() { if ((G.page || G.book || G.ended) && locked()) free(); }

/* a small hand-drawn compass that turns as I look around. In chapter 2 its needle starts to wander, and at that
   chapter's end it fades away for good (core/shed.js) */
let cneedle = null;
const compass = document.createElement('div');
compass.setAttribute('aria-hidden', 'true');
compass.style.cssText = 'position:fixed;right:max(11px,env(safe-area-inset-right));top:calc(max(10px,env(safe-area-inset-top)) + 156px);width:46px;height:46px;z-index:4;pointer-events:none;opacity:0;transition:opacity .8s';
compass.innerHTML = '<svg viewBox="0 0 46 46" width="46" height="46"><circle cx="23" cy="23" r="20" fill="rgba(58,40,23,.42)" stroke="#F3E7CC" stroke-opacity=".7" stroke-width="1.4"/><g id="cneedle"><path d="M23 6 L27 23 L23 21 L19 23 Z" fill="#E9A24E" stroke="#3A2817" stroke-width=".8"/><path d="M23 40 L19 23 L23 25 L27 23 Z" fill="#F3E7CC" fill-opacity=".75" stroke="#3A2817" stroke-width=".8"/><text x="23" y="5.2" text-anchor="middle" font-size="6.5" font-family="Fraunces,serif" fill="#FBF4E2">N</text></g></svg>';
document.body.appendChild(compass);
export const compassEl = () => compass;
(function cloop() { requestAnimationFrame(cloop); compassTurn(); })();
function compassTurn() {
  if (!cneedle) cneedle = compass.querySelector('#cneedle');
  const keep = shedLevel() < SHED.NO_COMPASS, show = G.started && !G.ended && !G.page && !G.book && keep, op = show ? '0.9' : '0';
  if (compass.style.opacity != op) { compass.style.transition = keep ? 'opacity .8s' : 'opacity 3.5s ease-in'; compass.style.opacity = op; }
  if (cneedle && (show || +getComputedStyle(compass).opacity > 0)) cneedle.setAttribute('transform', 'rotate(' + (cam.yaw * 180 / Math.PI + SH.wander).toFixed(1) + ' 23 23)');
}
