/* map: one land. Every anchor, zone and path of BUILD.md section 1 is named here once, so no region types a coordinate
   twice. This file also shapes the land for all eight chapters (flats, hills, benches, worn paths) before the ground is
   built, says where a walker may stand, and routes a tapped walk along the paths. North is -z, west is -x.
   Heights are never stored: call hgt(x, z). */
import { pathX, streamX, hgt, flat, clearing, path, hill, bench } from './land.js';
export { pathX, streamX, hgt };

export const FX = pathX(-15) + 3.6, FZ = -15;
const PEN = [pathX(-52) + 5.5, -52], GATE = [PEN[0] - 4.12, PEN[1] - 0.79];
/* the benches of the terraces climb the north face of their hill, 1.6 m a step: [x, z, y] */
const BEDS = [[44, -92, 2.2], [44, -100, 3.8], [44, -108, 5.4], [44, -116, 7.0]];
export const MAP = {
  /* a: the woods and the ridge */
  wake: [-2, 44], mushrooms: [-5.2, 42.6], seep: [pathX(16) - 3.1, 16], rock: [pathX(3), 3], fire: [FX, FZ], pen: PEN, gate: GATE,
  /* b: the stream */
  ford: [streamX(-85), -85], cottonwood: [streamX(-72), -72], weir: [streamX(-100), -100], pool: [streamX(-108), -108], leanto: [-98, -92], lookout: [-104, -112],
  /* c: the east woods, and the cave (a room built far away) */
  cave: [64, 6], log: [34, 22], den: [46, -12], ledge: [70, 14], snag: [52, 20], caveRoom: [300, 0], caveEar: [-236, 6],
  /* d: the terraces */
  compost: [26, -84], beds: BEDS, frame: [52, -96], shelf: [60, -112],
  /* e: the gathering place, and the inside of the round house */
  house: [-6, -155], houseR: 5.5, table: [5, -146], hearth: [-1, -141], oven: [11, -151], clay: [-22, -150], yardGate: [-14, -132], houseRoom: [300, -155], houseEar: [-306, 0],
  /* f: the high meadow */
  crown: [150, -60], hide: [138, -70], butt: [128, -58], poles: [162, -48], polesR: 6, herbs: [170, -56], elk: [176, -82]
};
/* a zone opens with its chapter and stays open */
export const ZONES = {
  a: { x0: -25, x1: 27, z0: -61, z1: 53, ch: 1 }, b: { x0: -112, x1: -20, z0: -125, z1: -45, ch: 2 }, c: { x0: 20, x1: 95, z0: -40, z1: 50, ch: 3 },
  d: { x0: 18, x1: 72, z0: -128, z1: -68, ch: 4 }, e: { x0: -40, x1: 22, z0: -185, z1: -125, ch: 5 }, f: { x0: 95, x1: 215, z0: -125, z1: 10, ch: 6 }
};
const dense = pts => { const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5)); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return out; };
const trailPts = []; for (let z = 53; z >= -135; z -= 4) trailPts.push([pathX(z), z]);
const RAW = {
  slope: [GATE, [-6, -56], [-28, -66], [-52, -78], MAP.ford], eastwoods: [MAP.fire, [14, -12], [30, -8], [50, 2], MAP.cave],
  hillfoot: [MAP.cave, [58, -30], [40, -62], MAP.compost], lane: [MAP.compost, [16, -108], [10, -130], MAP.table],
  climb: [MAP.shelf, [84, -112], [104, -96], [124, -76], MAP.hide, MAP.poles]
};
export const PATHS = {
  trail: { pts: trailPts, ch: 2 }, slope: { pts: dense(RAW.slope), ch: 2 }, eastwoods: { pts: dense(RAW.eastwoods), ch: 3 },
  hillfoot: { pts: dense(RAW.hillfoot), ch: 4 }, lane: { pts: dense(RAW.lane), ch: 5 }, climb: { pts: dense(RAW.climb), ch: 6 }
};

/* ---- the shape of the land, for every chapter. Only this file calls these. */
flat(FX, FZ, 3.2, 8); flat(PEN[0] - 1, PEN[1], 6, 11); flat(MAP.seep[0], MAP.seep[1], 1.6, 5); flat(MAP.wake[0], MAP.wake[1], 2, 6);
clearing(FX, FZ, 2.3); clearing(PEN[0], PEN[1], 4.7); clearing(MAP.seep[0] + 0.9, MAP.seep[1], 1.7); clearing(MAP.rock[0], MAP.rock[1], 1.5);
hill(44, -130, 52, 9); hill(MAP.crown[0], MAP.crown[1], 92, 34);
flat(MAP.leanto[0], MAP.leanto[1], 3, 7); flat(MAP.lookout[0], MAP.lookout[1], 2.5, 6); flat(MAP.cave[0] - 3, MAP.cave[1], 3, 7);
flat(MAP.compost[0], MAP.compost[1], 5, 9); flat(-4, -152, 22, 34); flat(MAP.poles[0], MAP.poles[1], 7.5, 13); flat(MAP.hide[0], MAP.hide[1], 3, 7); flat(MAP.elk[0], MAP.elk[1], 5, 11);
BEDS.forEach(([x, z, y]) => bench(x, z, 40, 5.6, y, 1.3));
bench(-4, -152, 40, 40, -3, 12);
clearing(MAP.leanto[0], MAP.leanto[1], 2.4); clearing(MAP.cave[0] - 3.5, MAP.cave[1], 3); clearing(MAP.compost[0], MAP.compost[1], 4.2);
clearing(-3, -148, 10); clearing(MAP.poles[0], MAP.poles[1], 6.6); clearing(MAP.hide[0], MAP.hide[1], 2.6);
for (const k in RAW) for (let i = 1; i < RAW[k].length; i++) path(RAW[k][i - 1][0], RAW[k][i - 1][1], RAW[k][i][0], RAW[k][i][1], k == 'lane' ? 1.1 : 0.8);
/* one spare flat a zone: a track asks, S writes the spot here. flat(x, z, r0, r1) */
export const SPARE = { b: null, c: null, d: null, e: null, f: null };
for (const k in SPARE) if (SPARE[k]) flat(...SPARE[k]);

/* ---- where a walker may stand: inside an open zone, or within 4 m of an open path */
const inZone = (q, x, z, pad = 0) => x >= q.x0 - pad && x <= q.x1 + pad && z >= q.z0 - pad && z <= q.z1 + pad;
function nearest(pts, x, z) { let bi = 0, bd = 1e9; for (let i = 0; i < pts.length; i++) { const d = (pts[i][0] - x) ** 2 + (pts[i][1] - z) ** 2; if (d < bd) { bd = d; bi = i; } } return [bi, Math.sqrt(bd)]; }
export function allowed(x, z, ch = 1) {
  for (const k in ZONES) if (ch >= ZONES[k].ch && inZone(ZONES[k], x, z)) return true;
  for (const k in PATHS) if (ch >= PATHS[k].ch && nearest(PATHS[k].pts, x, z)[1] < 4.6) return true;
  return false;
}
/* the zone a spot is in ('a'..'f'), or null on a path between zones */
export function zoneAt(x, z) { for (const k of ['b', 'c', 'd', 'e', 'f', 'a']) if (inZone(ZONES[k], x, z)) return k; return null; }
/* how far a spot is from a zone's edge (0 inside) */
export function zoneDist(k, x, z) { const q = ZONES[k]; if (!q) return 0; return Math.hypot(Math.max(q.x0 - x, 0, x - q.x1), Math.max(q.z0 - z, 0, z - q.z1)); }
const lineOk = (x0, z0, x1, z1, ch) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.5); for (let i = 1; i <= n; i++) if (!allowed(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, ch)) return false; return true; };
/* the way from one spot to another: straight where that is allowed, else along the open path that serves best.
   via names a path to take whatever the straight line would do */
export function route(x0, z0, x1, z1, ch = 1, via) {
  if (!via && lineOk(x0, z0, x1, z1, ch)) return null;
  let best = null, bd = 1e9;
  for (const k in PATHS) { const p = PATHS[k]; if (ch < p.ch && !(k == 'trail')) continue; if (via && via != k) continue;
    const a = nearest(p.pts, x0, z0), b = nearest(p.pts, x1, z1), d = a[1] + b[1]; if (d < bd) { bd = d; best = [p.pts, a[0], b[0]]; } }
  if (!best || (!via && bd > 40)) return null;
  const [pts, i0, i1] = best, out = [], s = i1 >= i0 ? 1 : -1;
  for (let i = i0; i != i1 + s; i += s) out.push([pts[i][0], pts[i][1]]);
  if (out.length > 1 && Math.hypot(out[0][0] - x0, out[0][1] - z0) < Math.hypot(out[1][0] - out[0][0], out[1][1] - out[0][1])) out.shift();   /* do not step back to join */
  out.push([x1, z1]); return out;
}
/* pull a wanted spot back toward where I stand until it is somewhere I may be */
export function clampTo(x0, z0, x1, z1, ch = 1) {
  if (allowed(x1, z1, ch)) return [x1, z1];
  for (let k = 0.95; k > 0; k -= 0.05) { const x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k; if (allowed(x, z, ch)) return [x, z]; }
  return [x0, z0];
}
