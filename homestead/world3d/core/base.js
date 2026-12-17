/* base: three.js, the few flags read from the address, and small maths used everywhere. Nothing here draws. */
import * as THREE from '../lib/three.module.min.js';
THREE.ColorManagement.enabled = false;
export { THREE };
export const QS = new URLSearchParams(location.search);
export const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || QS.has('rm');
export const COARSE = matchMedia('(pointer: coarse)').matches;
export const INSTANT = QS.has('instant');            /* tests: no handwriting, short waits */
export const SPEED = Math.max(0.25, Math.min(8, +QS.get('speed') || 1));   /* tests: the world's clock runs faster */
export const $ = id => document.getElementById(id);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const wrap = d => Math.atan2(Math.sin(d), Math.cos(d));
export const C = h => new THREE.Color(h);
let seed = 7;
export const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
export const rr = (a, b) => a + (b - a) * rnd();
export const val = (x, ...a) => typeof x == 'function' ? x(...a) : x;
export const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
/* honey, clay and moss */
export const PAL = { paper: '#F3E7CC', tan: '#C9AE80', ink: '#3A2817', umber: '#6E5638', moss: '#6F8A4E', deep: '#4C6A33', honey: '#C98A2B',
  clay: '#9A4B2A', cream: '#FBF4E2', glow: '#FFD58A', amber: '#E9A24E', brown: '#8A4E1E', gold: '#E3B44A', yellow: '#F4D35E' };
