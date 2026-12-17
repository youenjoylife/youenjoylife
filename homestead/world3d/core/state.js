/* state: what the story remembers. S is saved to this browser after every step; G is only for the running moment. */
import { QS, INSTANT } from './base.js';

const KEY = 'homestead.world3d.v1';
const fresh = () => ({ v: 1, step: null, f: {}, signs: [], asked: [], seen: {}, taught: {}, held: { R: null, L: null }, place: null, pos: null, day: 1 });
export let S = fresh();
export const G = { started: false, ended: false, t: 0, still: 0, sitting: false, page: null, busy: false, instant: INSTANT, place: null, focus: null, lookAt: null, lockLook: 0 };
const mem = !QS.has('nosave');
export function hasSave() { try { const j = mem && JSON.parse(localStorage.getItem(KEY) || 'null'); return !!(j && j.v == 1 && j.step); } catch (e) { return false; } }
export function load() { try { const j = mem && JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.v == 1 && j.step) { S = Object.assign(fresh(), j); return true; } } catch (e) {} return false; }
export function save() { if (!mem) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
export function wipe() { try { localStorage.removeItem(KEY); } catch (e) {} S = fresh(); }
/* flags, the way a region asks for them */
export const flag = k => !!S.f[k];
export const set = (k, v = 1) => { S.f[k] = v; };
export const read = id => S.signs.includes(id);
export const asked = id => S.asked.includes(id);
export const has = id => S.held.R == id || S.held.L == id;
