/* state: what the story remembers. S is saved to this browser after every step; G is only for the running moment.
   The save is version 3 (chapter, day and phase added). A version 2 save is read and carried forward; it is not deleted. */
import { QS, INSTANT } from './base.js';

/* HOME: the visit and its choice of paths (VISION.md), kept for later and reached only with ?paths (core/home.js,
   regions/p_fire.js). The story is the main game again (STORY.md 19): tap to begin starts chapter one; ?ch=N is the
   debug start into a chapter. */
export const HOME = QS.has('paths') && !QS.has('ch');
const KEY = HOME ? 'homestead.world3d.home.v1' : 'homestead.world3d.v3', KEY2 = HOME ? '' : 'homestead.world3d.v2';
const fresh = () => ({ v: 3, ch: 1, step: null, f: {}, signs: [], asked: [], seen: {}, taught: {}, held: { R: null, L: null }, place: null, pos: null, day: 1, phase: 'afternoon', shed: 0 });
export let S = fresh();
export const G = { started: false, ended: false, t: 0, still: 0, sitting: false, page: null, busy: false, instant: INSTANT, place: null, focus: null, lookAt: null, lockLook: 0 };
const mem = !QS.has('nosave') && !QS.has('ch');          /* a debug start (?ch=N) never touches what is stored */
function stored() {
  if (!mem) return null;
  try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.v == 3 && (j.step || j.home)) return j; } catch (e) {}
  if (!KEY2) return null;
  try { const j = JSON.parse(localStorage.getItem(KEY2) || 'null'); if (j && j.v == 2 && j.step) { j.v = 3; j.ch = 1; j.phase = j.f && j.f.dawn ? 'first' : j.f && j.f.night ? 'night' : j.f && j.f.pit ? 'dusk' : 'afternoon'; return j; } } catch (e) {}
  return null;
}
export function hasSave() { return !!stored(); }
export function load() { const j = stored(); if (j) { S = Object.assign(fresh(), j); return true; } return false; }
export function save() { if (!mem) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
export function wipe() { try { localStorage.removeItem(KEY); if (KEY2) localStorage.removeItem(KEY2); } catch (e) {} S = fresh(); }
/* a clean state in memory, leaving what is stored alone (the debug start) */
export function blank() { S = fresh(); return S; }
/* flags, the way a region asks for them */
export const flag = k => !!S.f[k];
export const set = (k, v = 1) => { S.f[k] = v; };
export const read = id => S.signs.includes(id);
export const asked = id => S.asked.includes(id);
export const has = id => S.held.R == id || S.held.L == id;
