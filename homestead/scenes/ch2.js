/* chapter two, as places: the pen and the stream (SCRIPT.md section 6, after world3d/regions/b_stream.js). Ten framed
   views, afternoon to first light: down the ridge toward the bells; a woman at the gate, and a herd that will not be
   told; the milking stand; the west slope; three ways over the ford; a man at the weir; the basket below it; dusk by the
   pool, and the heron; the night; first light, when I can see the bottom. The two people are people: they ask and
   answer with their bodies, never with words, and the owner's words are only cut into the things they keep. How I
   see (meters.js) is moved by what I do, and shows in the light, the lines, the animals and the echoes. */
import { THREE, RM, clamp, sm, rr, rnd } from '../world3d/core/base.js';
import { U, scene as SCN, camera, Q } from '../world3d/core/gfx.js';
import { hgt, pathX, streamX } from '../world3d/world/land.js';
import { MAP } from '../world3d/world/map.js';
import { water } from '../world3d/world/water.js';
import { MOODS } from '../world3d/world/sky.js';
import { Builder, M, cyl, ball, shade2, vary, painted, paintMat, made, INK, INKTHIN, LEAFINK, MAT2 } from '../world3d/world/paint.js';
import { handMark, stoneC } from '../world3d/world/props.js';
import { tree, pine, willow, FINE, box, log } from './forms.js';
import { makeFire } from '../world3d/world/fire.js';
import { glowSlot } from '../world3d/core/feedback.js';
import { reeds, stone } from '../world3d/regions/bc/forms.js';
import { place, item, area, AREAS, world, api, G, say, choose, jump, INSTANT, teach, journalBusy, aimAt } from './engine.js';
import { ghost } from './ghosts.js';
import { fox as foxShape, goat as goatShape, heron, fishFill, alive } from './animals.js';
import { person, gesture, stepPerson, edges } from './people.js';

const Y = hgt, P = Math.PI, sx = streamX, wy = z => hgt(sx(z), z) + 0.6;
function frameAt(ox, oz, hx, hz) { const l = Math.hypot(hx, hz), fx = hx / l, fz = hz / l, rx = -fz, rz = fx;
  const F = { ox, oz, fx, fz, rx, rz, L: (r, f) => [ox + r * rx + f * fx, oz + r * rz + f * fz], at: (r, f, y = 0) => { const [x, z] = F.L(r, f); return [x, Y(x, z) + y, z]; },
    face: () => Math.atan2(fx, fz), cam: (h, f, y, zoom) => ({ pos: F.at(0, 0, h), look: F.at(0, f, y), zoom }) }; return F; }
const mixMood = (a, b, k, name) => { const A = MOODS[a], B = MOODS[b], o = {}; for (const key in A) { const x = A[key]; o[key] = x.isColor ? x.clone().lerp(B[key], k) : x.isVector3 ? x.clone().lerp(B[key], k).normalize() : x + (B[key] - x) * k; } MOODS[name] = o; };
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const on = (x, z, y = 0) => [x, Y(x, z) + y, z];

/* ---- where things are. North is -z, the stream runs north along the valley floor; the far bank is the west one */
const PEN = { x: MAP.pen[0], z: MAP.pen[1] }, GX = PEN.x - 4.12, GZ0 = PEN.z - 0.79, GZ1 = PEN.z + 0.79;      /* the pen, its gate posts */
const FSL = frameAt(pathX(-36) + 0.3, -36, 0.42, -1);                         /* the ridge, going down toward the bells */
const FPN = frameAt(GX - 4.1, PEN.z + 0.25, 1, -0.04);                      /* outside the gate */
const FST = frameAt(PEN.x - 1.95, PEN.z + 1.05, 1, -0.38);                   /* in the pen, at the milking stand */
const FWS = frameAt(-75.0, -61.5, 0.25, -1);                                 /* the west slope, at the water, looking down the valley */
const ZF = -85, FFD = frameAt(sx(ZF) + 5.1, ZF + 0.55, -1, -0.1);            /* the east bank at the ford */
const ZW = -110, FWR = frameAt(-78.0, -105.6, 0.8, -0.6);                  /* the west bank above the weir */
const FBK = frameAt(-74.9, -113.4, 1, -0.22);                                /* below the weir, by the basket */
const FPL = frameAt(-75.2, -112.0, 0.12, -1);                     /* the flat rock by the pool, at dusk */
const FNT = frameAt(-74.3, -117.6, -0.62, 0.78);                              /* by his fire, at night */
const FDW = frameAt(-73.5, -114.4, 1, 0.45);                                 /* first light, at the water's edge */
const HOUSE = [MAP.house[0], MAP.house[1]];
/* the stands, the stones, the weir */
const STAND = [PEN.x - 0.2, PEN.z + 0.5], STAND2 = [PEN.x - 0.2, PEN.z - 0.7], TAMK = [PEN.x - 0.3, PEN.z - 1.25], KETTLE = [PEN.x - 1.3, PEN.z - 2.3];
const STONES = [2.3, 0.75, -0.8, -2.35].map(d => [sx(ZF) + d, ZF + (d > 0 ? 0.25 : -0.2) * (Math.abs(d) < 1 ? -1 : 1)]);
const NARROW = [sx(-81.4), -81.4], SMOOTH = [sx(-88.6) + 1.2, -88.6], LINE = [sx(-86.3) + 2.7, -86.3];
const A0 = [sx(ZW) + 3.7, ZW + 0.9], A1 = [sx(ZW) - 3.7, ZW + 0.9], POINT = [sx(ZW) + 0.1, ZW - 1.9];
const GAPC = [A1[0] + (POINT[0] - A1[0]) * 0.53, A1[1] + (POINT[1] - A1[1]) * 0.53], OLDPOST = [A1[0] - 1.0, A1[1] - 1.1];
const ORR = { weir: [GAPC[0] - 0.35, GAPC[1] - 0.75], bank: [-72.55, -115.7], fire: [-76.5, -115.5], lean: [-78.3, -113.4], up: [sx(ZW) - 1.8, ZW - 0.6] };
const SEAM = [sx(-114) - 1.3, -114], FAST = [sx(-113.2) + 0.6, -113.2], HPRINT = [sx(-112.6) - 3.6, -112.6], BASKET0 = [-74.2, -112.0];
const FIRE2 = [-75.2, -115.6], FLATST = [-74.2, -115.1], HERON = [sx(-118.3) - 2.6, -118.3], WIL2 = [-79.6, -119.8];
const B = {}, GL = {}, an = { gate: 0, herd: 0, scat: 0, kick: 0, limb: 0, basket: 0 };
let tam, orr, foxB, her, herT = null, fireB, latcher, walker;
const goats = {};

/* ---- builders: one painted mesh and its ink for each area */
const BX = {}, WMAT = paintMat({ moss: true });             /* the land's paint: stones cut in facets, mossed on top (sheen.js) */
const Bd = name => BX[name] || (BX[name] = { s: new Builder(), l: new Builder(), n: new Builder(), cols: [] });
const into = name => ({ into: { solid: Bd(name).s, leaf: Bd(name).l, cols: Bd(name).cols } });
function bake(name, ink = true) {
  const b = BX[name]; if (!b) return; for (let i = 0; i < b.l.o.length; i++) b.l.o[i] *= LEAFINK;
  for (const k of ['p', 'n', 'c', 'o', 's', 'l']) { const a = b.s[k], c = b.l[k]; for (let i = 0; i < c.length; i++) a.push(c[i]); }
  if (b.n.p.length) { const n = painted(b.n.build(), null); n.frustumCulled = false; AREAS[name].add(n); }   /* reeds, stems and grass: too thin for ink */
  if (!b.s.p.length) return; const m = painted(b.s.build(), ink ? INK : null, WMAT); m.frustumCulled = false; AREAS[name].add(m); return m;
}
const thing = (name, fill, at, ink = INKTHIN, glow = 0, mat) => { const m = made(fill, ink, mat || paintMat({ glow, moss: true })); m.position.set(at[0], at[1], at[2]); m.userData.glow0 = glow; AREAS[name].add(m); return m; };

/* ---- what I can hold */
const svg = b => `<svg viewBox="0 0 48 48">${b}</svg>`;
item('the cloth', { icon: svg('<path d="M10 14h28l-3 22H13z" fill="#ece2cc" stroke="#3a2430" stroke-width="1.6"/><path d="M14 20h20M15 26h18" stroke="#c9b89a" stroke-width="1.4"/>'), look: "A square of clean cloth, folded. Dry." });
item('the warm cloth', { icon: svg('<path d="M10 16h28l-3 20H13z" fill="#f4e6c8" stroke="#3a2430" stroke-width="1.6"/><path d="M18 12q2-4 0-8M24 12q2-4 0-8M30 12q2-4 0-8" stroke="#fbf4e2" stroke-width="1.6" fill="none" opacity=".8"/>'), look: "Warm and damp from the kettle. It steams a little in the air.", nope: "Not with that." });
item('the milk jar', { icon: svg('<path d="M16 12h16v4l3 6v16a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V22l3-6z" fill="#f6f1e4" stroke="#3a2430" stroke-width="1.6"/><path d="M14 24h20" stroke="#d9cfb8" stroke-width="1.2"/>'), look: f => f.b_milkWarm ? "The rest of the milk, still her temperature, a cloth tied over the jar." : "Milk, cooled in the stream until the jar sweated, a cloth tied over it." });
item('the cottonwood limb', { icon: svg('<path d="M5 30L43 18" stroke="#c9bfa8" stroke-width="6" stroke-linecap="round"/><path d="M5 30L43 18" stroke="#3a2430" stroke-width="1" opacity=".5"/><path d="M26 24l5-9" stroke="#c9bfa8" stroke-width="3" stroke-linecap="round"/>'), look: "A grey limb of dead cottonwood, light for how long it is. Dry right through." });
item('the willow withies', { icon: svg('<g stroke="#9aa65a" stroke-width="2" stroke-linecap="round" fill="none"><path d="M10 40Q20 20 38 8"/><path d="M13 41Q24 22 41 12"/><path d="M8 37Q18 18 34 6"/></g>'), look: "Long willow shoots, green and bendy. They go round my wrist without cracking." });
item('the river stones', { icon: svg('<ellipse cx="18" cy="30" rx="10" ry="7" fill="#a9a08c" stroke="#3a2430" stroke-width="1.6"/><ellipse cx="31" cy="27" rx="9" ry="6" fill="#8f8a84" stroke="#3a2430" stroke-width="1.6"/>'), look: "Stones from the gravel, round from the water. Heavy. Two at a time." });
item('the fish in dock leaves', { icon: svg('<path d="M8 26q16-14 32 0q-16 14-32 0z" fill="#86964a" stroke="#3a2430" stroke-width="1.6"/><path d="M14 26q10-6 20 0" stroke="#4C6A33" stroke-width="1.4" fill="none"/>'), look: "Two fish for tonight and two to carry, wrapped in dock leaves. Cool. Heavy for their size." });

/* =================================================================== the world of chapter two */
function build() {
  FINE.at = [FSL, FPN, FST, FWS, FFD, FWR, FBK, FPL, FNT, FDW].map(F => [F.ox, F.oz]);           /* trees near where I stand are drawn in full (forms.js) */
  ['b_slope', 'b_pen', 'b_val', 'b_ford', 'b_weir', 'b_pool'].forEach(n => area(n));
  mixMood('stream', 'dusk', 0.35, 'b_late'); mixMood('dusk', 'night', 0.25, 'b_dusk');
  buildSlope(); buildPen(); buildValley(); buildFord(); buildWeir(); buildPool();
  ['b_slope', 'b_pen', 'b_val', 'b_ford', 'b_weir', 'b_pool'].forEach(n => bake(n));
  buildLiving(); buildEchoes();
  world.update.push(update);
}

/* ---- the ridge going down: the scree straight below, the thorns along the goat path with pale hairs in them, a bell
   far down, and (to bare feet) a warm line in the grass where the sun has been */
const SCREE = FSL.at(-2.4, 5.5), THORN = FSL.at(1.7, 3.6, 0.6), BELLP = [PEN.x - 2, Y(PEN.x - 2, PEN.z + 3) + 1.2, PEN.z + 3], WARM = FSL.at(0.6, 2.6, 0.05);
function buildSlope() {
  const S = Bd('b_slope').s, L = Bd('b_slope').l, N = Bd('b_slope').n, grey = vary('#9a948a', 0.14);
  for (let i = 0; i < 70; i++) { const [x, z] = FSL.L(-2.4 + rr(-1.8, 1.8), 5.5 + rr(-3, 4)); S.add(ball(1, 1), M(x, Y(x, z) + 0.02, z, rr(-0.3, 0.3), rnd() * 6, 0, rr(0.08, 0.28), rr(0.05, 0.12), rr(0.08, 0.24)), grey, { round: true }); }
  for (let i = 0; i < 5; i++) { const [x, z] = FSL.L(1.7 + i * 0.7, 3.6 + i * 2.1); const y = Y(x, z);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; N.add(cyl(0.006, 0.014, rr(0.5, 0.9), 4), M(x + Math.cos(a) * 0.1, y + 0.35, z + Math.sin(a) * 0.1, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5), vary('#5a4434', 0.1)); }
    L.add(ball(0.34, 1), M(x, y + 0.6, z, 0, 0, 0, 1, 0.7, 1), vary('#6f7a44', 0.14), { round: true, sway: 0.3 });
    for (let k = 0; k < 4; k++) L.add(ball(0.03, 0), M(x + rr(-0.3, 0.3), y + rr(0.35, 0.85), z + rr(-0.3, 0.3)), vary('#a86ab0', 0.1)); }
  /* a few pines and stones down the shoulder, grass going over to seed */
  [[-4.5, 9], [3.8, 11], [-6, 3], [5.2, -3], [-3.6, -6]].forEach(([r, f], i) => { const [x, z] = FSL.L(r, f); (i % 2 ? pine : tree)(x, z, rr(0.9, 1.15), into('b_slope')); });
  for (let i = 0; i < 22; i++) { const [x, z] = FSL.L(rr(-1.2, 3), rr(0.8, 9)), y = Y(x, z), h = rr(0.35, 0.7); N.add(new THREE.ConeGeometry(0.025, h, 3), M(x, y + h * 0.45, z, rr(-0.2, 0.2), rnd() * 6, rr(-0.2, 0.2)), vary(i % 3 ? '#c9b870' : '#a7ab6e', 0.1), { sway: 0.25 }); }
  /* the warm line: only bare feet know it is there; drawn as grass a shade more gold, a faint glow along it */
  B.warm = thing('b_slope', b => { for (let i = 0; i < 26; i++) { const k = i / 25, [x, z] = FSL.L(0.6 + Math.sin(k * 2.6) * 1.3, 2.4 + k * 9), y = Y(x, z) - Y(...FSL.L(0.6, 2.4));
    b.add(new THREE.ConeGeometry(0.02, 0.34, 3), M(x - WARM[0] + rr(-0.12, 0.12), y + 0.16, z - WARM[2] + rr(-0.12, 0.12), rr(-0.2, 0.2), 0, rr(-0.2, 0.2)), vary('#f2d27a', 0.08)); } }, [WARM[0], Y(...FSL.L(0.6, 2.4)), WARM[2]], null, 0.32);
  world.vis.warmline = B.warm;
  GL.warm = [0, 1, 2, 3].map(() => glowSlot(1, 0.85, 0.5));
  /* behind me: the way I came, a cairn of three stones someone stood here once */
  { const [x, y, z] = FSL.at(0.8, -3.2); [0.2, 0.15, 0.1].forEach((r, i) => S.add(ball(1, 1), M(x, y + 0.08 + i * 0.16, z, 0, rnd() * 6, 0, r, r * 0.6, r), stoneC, { round: true })); }
}

/* ---- the pen: a gate in the gap with two latches and words on the top bar, a grain pan on the post, the milking
   stands under the shed's roof, a fire with a kettle, a bell on the gatepost; the herd */
const BAR = [GX - 0.03, 0, PEN.z], TOPL = [GX - 0.06, 0, GZ1 - 0.06], LOWL = [GX - 0.06, 0, GZ1 - 0.06], PAN = [GX - 0.1, 0, GZ0 - 0.18], BELLPOST = [GX - 0.02, 0, GZ0];
function buildPen() {
  const S = Bd('b_pen').s, y0 = Y(GX, PEN.z), w = vary('#a0907a', 0.08), dark = vary('#5a4434', 0.06);
  /* the gate, hinged on the north post */
  B.gate = thing('b_pen', b => { const L = GZ1 - GZ0 - 0.06; b.add(box(0.06, 1.1, 0.07), M(0, 0.6, 0.03), w, { round: true }); b.add(box(0.06, 1.1, 0.07), M(0, 0.6, L - 0.03), w, { round: true });
    [0.3, 0.62].forEach(h => b.add(box(0.045, 0.07, L), M(0, h, L / 2), w, { round: true })); b.add(box(0.07, 0.1, L + 0.08), M(0, 1.06, L / 2), vary('#b3a48a', 0.05), { round: true });
    b.add(box(0.035, 0.06, L * 1.15), M(0, 0.66, L / 2, 0.75, 0, 0), w, { round: true });
    for (let i = 0; i < 9; i++) b.add(box(0.012, 0.012, 0.06), M(-0.04, 1.06, 0.2 + i * 0.12), vary('#4a3628', 0.05)); }, [GX, y0, GZ0 + 0.03]);
  world.vis.gate = B.gate;
  /* the two latches and the grain pan, baked with the pen (they do not move) */
  B.topL = [GX - 0.05, y0 + 1.06, GZ1 - 0.18]; B.lowL = [GX - 0.05, y0 + 0.3, GZ1 - 0.15]; B.pan = [GX - 0.12, y0 + 0.95, GZ0 - 0.05];
  S.add(box(0.05, 0.05, 0.22), M(...B.topL), dark, { round: true }); S.add(box(0.05, 0.05, 0.16), M(...B.lowL), dark, { round: true });
  S.add(new THREE.TorusGeometry(0.045, 0.01, 4, 8), M(B.lowL[0] - 0.02, B.lowL[1] - 0.04, B.lowL[2] + 0.06, 0, P / 2, 0), vary('#8a4a2a', 0.06));
  S.add(cyl(0.18, 0.14, 0.07, 12, true), M(B.pan[0], B.pan[1], B.pan[2], 0, 0, P / 2), vary('#7a6a5a', 0.06));
  for (let i = 0; i < 9; i++) S.add(ball(0.018, 0), M(B.pan[0] - 0.03, B.pan[1] + rr(-0.1, 0.1), B.pan[2] + rr(-0.1, 0.1)), vary('#d9b86a', 0.08));
  /* the bell on the gatepost, and a goat hair caught in its twine */
  B.bell = thing('b_pen', b => { b.add(cyl(0.03, 0.055, 0.08, 8, true), M(0, -0.06, 0), vary('#b89a4a', 0.05)); b.add(cyl(0.004, 0.004, 0.08, 3), M(0, 0.0, 0), vary('#d8c9a2', 0.04)); }, [GX - 0.1, y0 + 1.22, GZ0 - 0.02], INKTHIN);
  B.hair = thing('b_pen', b => b.add(cyl(0.002, 0.002, 0.16, 3), M(0, -0.08, 0, 0, 0, 0.3), vary('#f2ece0', 0.02)), [GX - 0.1, y0 + 1.26, GZ0 - 0.04], null, 0.4); B.hair.visible = false;
  /* the stands under the roof: a raised board with a head yoke and a box for grain */
  for (const [x, z] of [STAND, STAND2]) { const y = Y(x, z); S.add(box(1.1, 0.06, 0.46), M(x, y + 0.42, z), vary('#8a735a', 0.06), { round: true });
    for (const dx of [-0.48, 0.48]) for (const dz of [-0.18, 0.18]) S.add(box(0.06, 0.42, 0.06), M(x + dx, y + 0.21, z + dz), vary('#6a5442', 0.06));
    S.add(box(0.06, 0.8, 0.06), M(x + 0.55, y + 0.82, z - 0.1), vary('#6a5442', 0.06)); S.add(box(0.06, 0.8, 0.06), M(x + 0.55, y + 0.82, z + 0.1), vary('#6a5442', 0.06));
    S.add(box(0.22, 0.14, 0.3), M(x + 0.72, y + 0.72, z), vary('#7a6248', 0.06), { round: true }); }
  /* words on the stand, cut where the hand goes */
  B.standWords = [STAND[0] - 0.55, Y(...STAND) + 0.46, STAND[1] + 0.24];
  S.add(box(0.5, 0.008, 0.012), M(STAND[0] - 0.3, Y(...STAND) + 0.455, STAND[1] + 0.235), vary('#4a3628', 0.05));
  /* the fire and its kettle, inside the pen */
  { const [x, z] = KETTLE, y = Y(x, z); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; S.add(ball(1, 1), M(x + Math.cos(a) * 0.32, y + 0.05, z + Math.sin(a) * 0.32, 0, rnd() * 6, 0, 0.1, 0.07, 0.09), stoneC, { round: true }); }
    B.kettle = [x, y + 0.12, z]; S.add(ball(1, 1), M(x, y + 0.24, z, 0, 0, 0, 0.14, 0.12, 0.14), vary('#3a3030', 0.05), { round: true }); S.add(cyl(0.03, 0.04, 0.12, 6), M(x + 0.15, y + 0.29, z, 0, 0, -0.9), vary('#3a3030', 0.05)); S.add(new THREE.TorusGeometry(0.1, 0.008, 4, 10, P), M(x, y + 0.36, z), vary('#5a4a40', 0.05));
    fireB = makeFire({ scale: 0.22, halo: 0.2 }); fireB.position.set(x, y + 0.04, z); AREAS.b_pen.add(fireB); }
  B.cloth = thing('b_pen', b => { b.add(box(0.05, 0.03, 0.26), M(0, 0, 0), vary('#c9bc9c', 0.04)); b.add(box(0.012, 0.16, 0.24), M(0.03, -0.09, 0), vary('#c9bc9c', 0.04)); }, [STAND[0] + 0.55, Y(...STAND) + 1.22, STAND[1]]);
  { const ys = Y(...STAND), px = STAND[0] - 0.12, pz = STAND[1] + 0.42, gx = STAND[0] + 0.3, gz = STAND[1] + 0.95;
    S.add(cyl(0.13, 0.11, 0.24, 10, true), M(px, ys + 0.12, pz), vary('#8a735a', 0.06)); S.add(cyl(0.11, 0.11, 0.01, 10), M(px, ys + 0.06, pz), vary('#f6f1e4', 0.02));            /* a pail */
    S.add(cyl(0.05, 0.04, 0.08, 8, true), M(STAND[0] - 0.35, ys + 0.49, STAND[1] - 0.16), vary('#2a2224', 0.05));                                                                 /* the dark cup */
    S.add(cyl(0.2, 0.18, 0.4, 10), M(gx, ys + 0.2, gz), vary('#7a6248', 0.06)); S.add(cyl(0.18, 0.18, 0.01, 10), M(gx, ys + 0.4, gz), vary('#d9b86a', 0.08)); }                  /* grain */
  /* a small collar on a nail, on the shed wall */
  S.add(new THREE.TorusGeometry(0.06, 0.012, 4, 10), M(PEN.x + 2.95, Y(PEN.x, PEN.z) + 1.05, PEN.z + 1.24, 0, 0, 0), vary('#8a4a2a', 0.06));
  /* straw on the floor of the shed, a hay rack */
  for (let i = 0; i < 18; i++) { const x = PEN.x + rr(1.2, 2.9), z = PEN.z - 0.2 + rr(-1.2, 1.2); S.add(box(rr(0.2, 0.4), 0.01, 0.015), M(x, Y(x, z) + 0.01, z, 0, rnd() * 6, 0), vary('#d8c48a', 0.1)); }
  S.add(box(0.12, 0.7, 1.6), M(PEN.x - 1.5, Y(PEN.x - 1.5, PEN.z - 3.2) + 0.6, PEN.z - 3.2, 0, 0.5, 0), vary('#c9b47a', 0.1), { round: true });
}

/* ---- the valley: willows on both banks, reeds and stones along the water, a great cottonwood at the narrows with a
   dead grey limb at its foot, the round house far down the valley, a round wall and half a roof */
const COT = [-72.6, -69.0], LIMBP = [-73.8, -67.6], SLACK = FWS.at(-1.9, 2.4);
/* trees by the water, but never on top of where I stand */
const roomy = f => (x, z, ...a) => { if ([FWS, FFD, FWR, FBK, FPL, FNT, FDW].some(F => Math.hypot(F.ox - x, F.oz - z) < 2.6)) return; return f(x, z, ...a); };
const treeG = roomy(tree), pineG = roomy(pine), willowG = roomy(willow);
function buildValley() {
  const S = Bd('b_val').s, L = Bd('b_val').l, N = Bd('b_val').n;
  [[COT[0], COT[1], 1.85]].forEach(([x, z, s]) => treeG(x, z, s, { tr: 0.55, ...into('b_val') }));
  [[sx(-58) + 8.2, -55.2], [sx(-78) - 6.5, -77], [sx(-90) + 6.4, -90.5], [sx(-96) - 6.6, -97], [sx(-104) + 6.6, -104], [WIL2[0], WIL2[1]], [sx(-112) - 8.6, -112.6], [sx(-123) + 6.4, -123], [sx(-70) - 6.4, -70]].forEach(([x, z], i) => willowG(x, z, rr(0.95, 1.2), into('b_val')));
  for (let z = -60; z > -126; z -= 2.6) { const e = rnd() < 0.5 ? 1 : -1, x = sx(z) + e * rr(3.6, 4.4); if (Math.abs(z - ZF) < 3 || Math.abs(z - ZW) < 3) continue; if ([FWS, FFD, FWR, FBK, FPL, FNT, FDW].some(F => Math.hypot(F.ox - x, F.oz - z) < 2)) continue;      /* never in my face where I stand */
    reeds(N, Y, x, z, 6, 0.7); }
  for (let i = 0; i < 70; i++) { const z = rr(-126, -60), x = sx(z) + rr(-4.8, 4.8), r = rr(0.1, 0.4); if (Math.abs(z - ZF) < 2.4 && Math.abs(x - sx(z)) < 3.4) continue; stone(S, x, Math.min(Y(x, z), wy(z) - 0.02) + r * 0.2, z, r, 0.5); }
  /* behind each place by the water, a tree or two and a stone, so the way I came is not only grass */
  [FWS, FFD, FWR, FBK, FPL, FDW].forEach((F, i) => { const [x1, z1] = F.L(-2.2, -7.5 - i % 2), [x2, z2] = F.L(2.6, -10.5), [x3, z3] = F.L(0.9, -3.4);
    (i % 2 ? willowG : treeG)(x1, z1, rr(0.9, 1.1), into('b_val')); (i % 2 ? treeG : pineG)(x2, z2, rr(0.9, 1.15), into('b_val')); for (const r of [-4.5, 4]) { const [x4, z4] = F.L(r, -15 - i % 3); (i % 2 ? pineG : treeG)(x4, z4, rr(1.1, 1.3), into('b_val')); } stone(S, x3, Y(x3, z3) + 0.1, z3, rr(0.3, 0.45), 0.55);
    for (let k = 0; k < 4; k++) { const [x, z] = F.L(rr(-2, 2), rr(-5, -2.5)); L.add(ball(rr(0.25, 0.4), 1), M(x, Y(x, z) + 0.25, z, 0, rnd() * 6, 0, 1, 0.7, 1), vary(k % 2 ? '#6f7a44' : '#86964a', 0.12), { round: true, sway: 0.2 }); } });
  /* a few trees up the valley sides, so every view has a far side */
  for (let i = 0; i < 26; i++) { const z = rr(-128, -58), side = i % 2 ? 1 : -1, x = sx(z) + side * rr(11, 26); (i % 3 ? treeG : pineG)(x, z, rr(1, 1.4), into('b_val')); }
  /* the dead limb at the cottonwood's foot, and fluff in the grass */
  for (let i = 0; i < 16; i++) { const x = COT[0] + rr(-4, 3), z = COT[1] + rr(-3, 4); S.add(ball(1, 1), M(x, Y(x, z) + 0.04, z, 0, 0, 0, rr(0.06, 0.13), 0.035, rr(0.06, 0.13)), vary('#f4f0e4', 0.03), { round: true }); }
  B.limb = thing('b_val', b => { b.add(cyl(0.07, 0.1, 3.8, 7), M(0, 0, 0, 0, 0, P / 2), shade2('#b9ac94', '#d6ccb4', -0.1, 0.1)); b.add(cyl(0.025, 0.04, 0.6, 5), M(0.8, 0.16, 0.1, 0.4, 0, 0.5), vary('#b9ac94', 0.06)); }, on(LIMBP[0], LIMBP[1], 0.1));
  B.limb.rotation.y = 0.7;
  /* the round house, far: a round wall, half a roof, a door's dark */
  { const [x, z] = HOUSE, y = Y(x, z); S.add(cyl(5.5, 5.7, 2.4, 20, true), M(x, y + 1.1, z), shade2('#b8a07a', '#d8c4a0', y, y + 2.4));
    S.add(new THREE.ConeGeometry(6.4, 2.6, 20, 1, true, 0, P * 1.1), M(x, y + 3.5, z, 0, 0.6, 0), vary('#7a8a4a', 0.08)); S.add(box(1.0, 1.7, 0.2), M(x + 0.2, y + 0.85, z + 5.55), vary('#2a2028', 0.04)); }
}

/* ---- the ford: four stones where the water breaks white, a flat stone for whoever would rather wait, the narrows
   between two boulders, a dark line on a rock a hand above the water, caddis under a stone; the open hand */
function buildFord() {
  const S = Bd('b_ford').s;
  STONES.forEach(([x, z], i) => stone(S, x, wy(z) - 0.1, z, 0.44 - (i == 2 ? 0.06 : 0), 0.4, vary(i == 3 ? '#b3a492' : '#9a9486', 0.06)));
  for (let i = 0; i < 16; i++) { const x = sx(ZF) + rr(-3.2, 3.2), z = ZF + rr(-2.2, 2.2); stone(S, x, wy(z) - 0.13, z, rr(0.1, 0.2), 0.5, vary('#6f6a62', 0.1)); }
  B.hand = thing('b_ford', b => handMark(b, 1.5, vary('#e6dcc4', 0.03)), [STONES[3][0], wy(STONES[3][1]) + 0.08, STONES[3][1]], null, 0.14, paintMat({ glow: 0.14, side: THREE.DoubleSide })); B.hand.rotation.set(-P / 2, 0, 0.5);
  B.foam = thing('b_ford', b => { for (let i = 0; i < 26; i++) b.add(box(rr(0.12, 0.34), 0.012, 0.05), M(rr(-3.1, 3.1), rr(0, 0.02), rr(-1.9, 1.9), 0, rr(-0.5, 0.5), 0), vary('#f4f1e4', 0.03)); }, [sx(ZF), wy(ZF) + 0.03, ZF], null, 0.25);
  /* the narrows: two boulders pinch the stream to a stride */
  for (const s of [-1, 1]) { const x = NARROW[0] + s * 2.1, z = NARROW[1]; stone(S, x, wy(z) - 0.1, z, 1.1, 0.75, vary('#a39a8c', 0.06)); }
  B.bridge = thing('b_ford', b => b.add(cyl(0.08, 0.1, 3.4, 7), M(0, 0, 0, 0, 0, P / 2), shade2('#b9ac94', '#d6ccb4', -0.1, 0.1)), [NARROW[0], wy(NARROW[1]) + 0.55, NARROW[1]]); B.bridge.visible = false;
  B.flat = [FFD.at(-1.5, 0.9)[0], FFD.at(-1.5, 0.9)[1] + 0.18, FFD.at(-1.5, 0.9)[2]]; stone(S, B.flat[0], B.flat[1] - 0.04, B.flat[2], 0.6, 0.34, vary('#b3a492', 0.05));
  { const [x, z] = LINE; stone(S, x, wy(z) - 0.3, z, 0.55, 1.2, vary('#8f8a84', 0.06)); S.add(cyl(0.5, 0.52, 0.06, 10), M(x, wy(z) + 0.12, z), vary('#4a3e36', 0.06)); }
  B.caddisAt = FFD.at(0.7, 1.7); stone(S, B.caddisAt[0], B.caddisAt[1] + 0.06, B.caddisAt[2], 0.22, 0.5);
  /* behind me, up the bank: thorn and a fallen trunk, the way the goats come down to drink */
  { const [x, y, z] = FFD.at(0.5, -4.5); log(S, M(x, y + 0.24, z, 0, 0.4, P / 2 - 0.05), 4.2, 0.22, 0.3, shade2('#5e4636', '#9a7a56', y, y + 0.5)); }
  for (let i = 0; i < 8; i++) { const [x, z] = FFD.L(rr(-3, 3), rr(-7, -2.5)); S.add(ball(1, 1), M(x, Y(x, z) + 0.01, z, 0, rnd() * 6, 0, 0.05, 0.012, 0.03), vary('#3a2e26', 0.05), { round: true }); }
}

/* ---- the weir: two arms of stakes and woven willow meeting downstream at a point, a hole in the near arm, a basket,
   the oldest post with words down its side, a notched stick of flood heights, withies on a willow, stones on the gravel */
function buildWeir() {
  const S = Bd('b_weir').s, wood = shade2('#5e4636', '#9a7a56', -21, -15), grey = vary('#a39a8c', 0.08), top = wy(ZW) + 0.36;
  const arm = (a, west) => { const n = 15; for (let i = 0; i <= n; i++) { const k = i / n, x = a[0] + (POINT[0] - a[0]) * k, z = a[1] + (POINT[1] - a[1]) * k, gap = west && k > 0.4 && k < 0.66;
      if (!gap || i % 4 == 0) S.add(cyl(0.028, 0.04, rr(0.95, 1.15), 5), M(x, top - 0.45 + (gap ? -0.2 : 0), z, rr(-0.07, 0.07), 0, rr(-0.07, 0.07)), i % 3 ? wood : grey); }
    const ry = -Math.atan2(POINT[1] - a[1], POINT[0] - a[0]), len = Math.hypot(POINT[0] - a[0], POINT[1] - a[1]);
    const band = (k0, k1, h, c) => S.add(box(len * (k1 - k0), 0.085, 0.07), M(a[0] + (POINT[0] - a[0]) * (k0 + k1) / 2, top - h, a[1] + (POINT[1] - a[1]) * (k0 + k1) / 2, 0, ry, rr(-0.03, 0.03)), c, { round: true });
    for (const h of [0.1, 0.24, 0.38]) { const c = vary(h > 0.3 ? '#7a6a4a' : '#a89a6a', 0.1); if (west) { band(0, 0.4, h, c); band(0.66, 1, h, c); } else band(0, 1, h, c); } };
  arm(A0, false); arm(A1, true);
  const ry = -Math.atan2(POINT[1] - A1[1], POINT[0] - A1[0]);
  B.woven = thing('b_weir', b => { for (const h of [0.1, 0.24, 0.38]) b.add(box(2.1, 0.09, 0.08), M(0, -h, 0, 0, 0, rr(-0.05, 0.05)), vary('#9aa65a', 0.12), { round: true }); }, [GAPC[0], top, GAPC[1]]); B.woven.rotation.y = ry;
  B.stoned = thing('b_weir', b => { [[-0.6, 0.3], [0.05, 0.36], [0.65, 0.28], [-0.25, 0.2], [0.4, 0.2]].forEach(([dx, r], i) => b.add(ball(1, 1), M(dx, -0.42 + (i > 2 ? 0.3 : 0), rr(-0.08, 0.08), 0, rnd() * 6, 0, r, r * 0.7, r * 0.8), vary('#a9a08c', 0.1), { round: true })); }, [GAPC[0], top, GAPC[1]]); B.stoned.rotation.y = ry;
  B.stick = thing('b_weir', b => b.add(cyl(0.05, 0.06, 2.0, 6), M(0, 0, 0, 0, 0, P / 2), vary('#6a5040', 0.08)), [GAPC[0], top - 0.2, GAPC[1]]); B.stick.rotation.y = ry; B.stick.visible = false;
  B.woven.visible = B.stoned.visible = false;
  /* the oldest post, words cut down its side; the notched stick leaning on it */
  S.add(box(0.2, 1.5, 0.2), M(OLDPOST[0], Y(...OLDPOST) + 0.7, OLDPOST[1], 0.03, 0.4, -0.04), grey, { round: true });
  for (let i = 0; i < 7; i++) S.add(box(0.012, 0.05, 0.03), M(OLDPOST[0] - 0.1, Y(...OLDPOST) + 0.5 + i * 0.12, OLDPOST[1] + 0.06, 0, 0.4, 0), vary('#3a2e26', 0.05));
  { const x = OLDPOST[0] - 0.35, z = OLDPOST[1] + 0.3, y = Y(x, z); S.add(cyl(0.025, 0.03, 1.3, 5), M(x, y + 0.6, z, 0.2, 0, -0.3), vary('#8a735a', 0.06)); for (let i = 0; i < 9; i++) S.add(box(0.06, 0.01, 0.01), M(x + 0.1 + i * 0.03, y + 0.2 + i * 0.11, z + 0.02, 0, 0, -0.3), vary('#2a2020', 0.05)); }
  /* withies ready on a willow; stones on the gravel; a thick stick */
  B.withyAt = [-76.6, -109.2]; for (let i = 0; i < 9; i++) S.add(cyl(0.008, 0.014, rr(1.5, 2.1), 4), M(B.withyAt[0] + rr(-0.15, 0.15), Y(...B.withyAt) + 0.9, B.withyAt[1] + rr(-0.12, 0.12), rr(-0.12, 0.12), 0, 0.22 + rr(-0.08, 0.08)), vary('#9aa65a', 0.14));
  willow(B.withyAt[0] + 0.45, B.withyAt[1] - 1.25, 1.0, into('b_weir'));
  B.rocksAt = [-74.6, -105.9]; for (let i = 0; i < 7; i++) stone(S, B.rocksAt[0] + rr(-0.7, 0.7), Y(...B.rocksAt) + 0.1, B.rocksAt[1] + rr(-0.6, 0.6), rr(0.14, 0.3), 0.6);
  B.stickAt = [-74.4, -108.4]; S.add(cyl(0.05, 0.06, 2.0, 6), M(B.stickAt[0], Y(...B.stickAt) + 0.06, B.stickAt[1], 0, 0.9, P / 2), vary('#6a5040', 0.08));
  /* the basket: a woven cone with its mouth upstream; it waits on the bank until I know where to set it */
  B.basket = thing('b_weir', b => { b.add(new THREE.ConeGeometry(0.34, 1.0, 9, 1, true), M(0, 0, -0.35, -P / 2, 0, 0), shade2('#8a7a4a', '#c9b47a', -0.3, 0.3)); for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(0.33 - i * 0.1, 0.014, 4, 10), M(0, 0, 0.14 - i * 0.3), vary('#6a5a3a', 0.08)); }, on(BASKET0[0], BASKET0[1], 0.3), INKTHIN, 0, paintMat({ side: THREE.DoubleSide }));
  B.fish = thing('b_weir', fishFill(4, true), on(BASKET0[0] + 0.4, BASKET0[1] + 0.7, 0.03), INKTHIN, 0, paintMat({ rim: '#a8ecff', rimK: 0.8 })); B.fish.visible = false;
  /* the seam: a line where the fast water runs beside the slow; heron prints in the mud at the edge */
  B.seam = thing('b_weir', b => { for (let i = 0; i < 12; i++) b.add(ball(1, 1), M(rr(-0.12, 0.12), 0, -1.8 + i * 0.32, 0, rr(-0.3, 0.3), 0, 0.03, 0.005, 0.22), vary('#e8f4f4', 0.03)); }, [SEAM[0], wy(SEAM[1]) + 0.02, SEAM[1]], null, 0.2);
  for (let i = 0; i < 6; i++) { const x = HPRINT[0] + 0.35 * i, z = HPRINT[1] - 0.12 * (i % 2), y = Y(x, z) + 0.012; for (const a of [-0.5, 0, 0.5]) S.add(box(0.12, 0.006, 0.012), M(x + Math.cos(a) * 0.06, y, z + Math.sin(a) * 0.06, 0, -a, 0), vary('#3a2e26', 0.05)); }
}

/* ---- the pool: the flat rock, his fire on the gravel, a flat stone by his place, the lean-to, the willow */
function buildPool() {
  const S = Bd('b_pool').s;
  { const [x, y, z] = FPL.at(-1.0, 0.9); stone(S, x, y + 0.05, z, 0.5, 0.25, vary('#b3a492', 0.05)); }
  { const [x, z] = FIRE2, y = Y(x, z); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; S.add(ball(1, 1), M(x + Math.cos(a) * 0.36, y + 0.05, z + Math.sin(a) * 0.36, 0, rnd() * 6, 0, 0.11, 0.07, 0.1), stoneC, { round: true }); }
    const fire = makeFire({ scale: 0.32, halo: 0.3 }); fire.position.set(x, y + 0.04, z); AREAS.b_pool.add(fire); B.fire2 = fire;
    B.sticks = thing('b_pool', b => { for (const s of [-1, 1]) { b.add(cyl(0.008, 0.01, 0.9, 4), M(s * 0.12, 0.3, 0, 0, 0, s * 0.5 + 0.2), vary('#8a9a5a', 0.08)); b.add(ball(1, 1), M(s * 0.12 + 0.24, 0.58, 0, 0, 0, s * 0.5, 0.025, 0.08, 0.02), vary('#b8a888', 0.06), { round: true }); } }, [x, y, z + 0.1]); B.sticks.visible = false; }
  { const [x, z] = FLATST; stone(S, x, Y(x, z) + 0.06, z, 0.3, 0.3, vary('#b3a492', 0.05));
    B.stoneFish = thing('b_pool', fishFill(1, false), [x, Y(x, z) + 0.1, z], INKTHIN, 0, paintMat({ rim: '#a8ecff', rimK: 0.8 })); B.stoneFish.visible = false;
    B.prints = thing('b_pool', b => { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, px = Math.cos(a) * 0.5, pz = Math.sin(a) * 0.45; for (const t of [-0.5, 0, 0.5]) b.add(box(0.1, 0.006, 0.012), M(px + Math.cos(a + t) * 0.05, 0, pz + Math.sin(a + t) * 0.05, 0, -(a + t), 0), vary('#3a2e26', 0.05)); } }, [x, Y(x, z) + 0.015, z], null);
    B.prints.visible = false; world.vis.prints = B.prints; }
  /* his lean-to: poles, a slope of bark and boughs, a bed of rushes */
  { const [x, z] = ORR.lean, y = Y(x, z), wood = vary('#7c5e46', 0.08);
    for (const s of [-1, 1]) S.add(cyl(0.05, 0.06, 1.8, 6), M(x + 0.9, y + 0.85, z + s * 1.3, 0, 0, 0.06 * s), wood);
    S.add(cyl(0.045, 0.05, 2.8, 6), M(x + 0.9, y + 1.7, z, P / 2, 0, 0), wood);
    for (let i = 0; i < 8; i++) S.add(cyl(0.03, 0.04, 2.6, 5), M(x - 0.05, y + 0.9, z - 1.3 + i * 0.37, 0, 0, 0.93), i % 2 ? wood : vary('#a39a8c', 0.08));
    S.add(box(2.0, 0.25, 2.6), M(x - 0.1, y + 1.0, z, 0, 0, 0.93), vary('#5a6a3a', 0.1), { round: true });
    S.add(box(1.8, 0.08, 1.0), M(x + 0.2, y + 0.04, z + 0.2), vary('#c9b47a', 0.08), { round: true }); }
  /* a bench of a log by the fire, and a pot */
  { const [x, z] = [FIRE2[0] - 1.1, FIRE2[1] - 0.9]; log(S, M(x, Y(x, z) + 0.2, z, 0, 0.6, P / 2), 1.5, 0.2, 0.22, shade2('#5a4636', '#9a8266', Y(x, z), Y(x, z) + 0.45)); }
}

/* ---- the living: the two people, the herd, the fox, the heron */
const GOATS = [
  { id: 'lead', c: '#e9dfcc', c2: '#8a6a4a', s: 1, o: { ears: 'long', collar: '#8a4a2a', udder: true }, out: [-2.4, 2.3], pen: [PEN.x - 0.6, PEN.z - 1.6], stand: [STAND2[0], STAND2[1]] },
  { id: 'young', c: '#c9a27a', c2: '#6a5040', s: 0.86, o: { ears: 'long', udder: true }, out: [2.9, 2.1], pen: [PEN.x - 1.4, PEN.z + 1.6], stand: [STAND[0], STAND[1]] },
  { id: 'kid', c: '#f1e9da', c2: '#c9b08a', s: 0.5, o: { ears: 'long', horns: false, one: true }, out: [2.1, 1.1], pen: [PEN.x - 0.2, PEN.z + 2.2], stand: [STAND[0] - 0.4, STAND[1] + 0.55] },
  { id: 'buck', c: '#6a5040', c2: '#3a2c26', s: 1.08, o: { ears: 'long', horns: false, one: true }, out: [-3.9, 5.6], pen: [PEN.x - 2.0, PEN.z + 2.6], stand: [PEN.x - 2.0, PEN.z + 2.6] },
  { id: 'doe3', c: '#f1e9da', c2: '#9a7a5a', s: 0.94, o: { ears: 'long', one: true, udder: true }, out: [1.4, -2.6], pen: [PEN.x + 0.6, PEN.z - 2.6], stand: [PEN.x + 0.6, PEN.z - 2.6] }
];
function buildLiving() {
  tam = person('tamsin'); AREAS.b_pen.add(tam.g); world.vis.tamsin = tam.g;
  orr = person('orrin'); SCN.add(orr.g); orr.g.visible = false; world.vis.orrin = orr.g;
  GOATS.forEach(q => { const g = goatShape(q.c, q.c2, q.s, q.o); AREAS.b_pen.add(g); const [x, z] = FPN.L(...q.out); q.home = [x, z]; g.position.set(x, Y(x, z), z); g.rotation.y = rnd() * 6; goats[q.id] = { q, g, k: 0, sc: 0 }; });
  foxB = foxShape(); foxB.visible = false; SCN.add(foxB); world.vis.fox = foxB;
  her = heron(); her.visible = false; her.scale.setScalar(1.2); SCN.add(her); world.vis.heron = her;
  GL.eyes = [glowSlot(0.62, 1, 0.5), glowSlot(0.62, 1, 0.5)];
}
/* ---- the echoes of chapter two, made of the place's own stuff: on the gatepost, the latcher (heat shimmer and goat
   dust in straight lines, a flat brim; its light ticks twice, like a double latch); on the bank above the weir, the
   stream walker (water light thrown up on the bank, a long stoop, no reflection) */
function buildEchoes() {
  const BP = [GX - 0.35, PEN.z - 0.95];
  latcher = ghost({ id: 'latcher', style: 'latch', max: 0.58, secs: 9, y: Y, path(u, g) { g.x = BP[0]; g.z = BP[1]; g.ry = P / 2; g.lean = 0.05 * Math.sin(u * P); g.drop = 0; },
    done() { if (api.f.e_latcher) return; api.run({ set: 'e_latcher', say: () => ["On the gatepost behind me, a shimmer of heat, straight up and down, with a brim to it. It ticks twice, like a latch. Then it is a goat hair caught in the twine, swinging in no wind.",
      api.two("When I look, it goes. As if I did something.", "When I look, it goes. It was never for looking at.")] }); } });
  const W0 = ORR.weir;
  walker = ghost({ id: 'walker', style: 'walker', max: 0.55, secs: 8, y: (x, z) => Math.max(Y(x, z), wy(z) - 0.35), path(u, g) { g.x = W0[0]; g.z = W0[1]; g.ry = Math.atan2(GAPC[0] - W0[0], GAPC[1] - W0[1]) + 0.5; g.lean = 0.12; g.drop = -0.1 * (1 - Math.sin(u * P)); },
    done() { api.set('b_walkerDone'); } });
}
const val = x => typeof x == 'function' ? x(api.S.f) : x;
const facing = (p, a = 0.9) => Math.abs(aimAt(p).yaw) < a;

/* =================================================================== every frame */
const tmp = new THREE.Vector3();
function update(dt, t) {
  const f = api.S.f, sc = G.scene; if (!/^b_/.test(sc || '')) { edges(api.band(), 1); return; }
  const band = api.band(), ak = api.meters.animalK(); edges(band, dt);
  /* the people */
  stepTamsin(dt, t, f, sc); stepOrrin(dt, t, f, sc);
  /* the herd: loose on the slope, then in through the gate, then at the stands and along the fence */
  stepGoats(dt, t, f, sc, band);
  /* the gate swings; the bell on the post swings in no wind when nobody is at the gate */
  const gopen = !f.b_herded ? 1.35 : f.b_ajar && !f.b_latched ? 0.5 : 0; an.gate += (gopen - an.gate) * Math.min(1, dt * 2); B.gate.rotation.y = -an.gate;
  B.bell.rotation.x = f.b_tamGone && !RM ? Math.sin(t * 3.1) * 0.35 * (0.6 + 0.4 * Math.sin(t * 0.4)) : 0;
  B.hair.visible = !!f.e_latcher; B.cloth.visible = !f.b_cloth;
  B.warm.visible = f.feet == 'bare' && !f.b_slopeDone; GL.warm.forEach((g, i) => { const [x, y, z] = FSL.at(0.6 + Math.sin(i / 3 * 2.6) * 1.3, 2.4 + i * 3, 0.15); g(x, y, z, B.warm.visible && sc == 'b_slope' ? 0.18 + 0.06 * Math.sin(t * 1.5 + i) : 0, 120); });
  /* the pen's little fire and kettle; Orrin's fire at the pool */
  fireB.userData.set(sc == 'b_pen' || sc == 'b_stand' ? 0.6 : 0, RM ? 1 : 0.9 + 0.1 * Math.sin(t * 11), t, camera);
  const night = sc == 'b_pool' || sc == 'b_night', fireK = night ? (sc == 'b_night' ? 0.8 : 0.9) : sc == 'b_dawn' ? 0.2 : 0;
  B.fire2.userData.set(fireK, RM ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7), t, camera);
  if (night || sc == 'b_dawn') { U.uFirePos.value.set(FIRE2[0], Y(...FIRE2) + 0.4, FIRE2[1]); U.uFire.value = fireK * 0.75; }
  else if (sc == 'b_stand' || sc == 'b_pen') { U.uFirePos.value.set(KETTLE[0], Y(...KETTLE) + 0.3, KETTLE[1]); U.uFire.value = 0.25; }
  U.uWarm.value += ((night ? 0.45 : 0) - U.uWarm.value) * Math.min(1, dt * 0.3);
  B.sticks.visible = !!f.b_pool && !f.b_poolDone;
  /* the weir and the basket */
  B.woven.visible = !!f.b_woven; B.stoned.visible = !!f.b_stoned && !f.b_woven; B.stick.visible = !!f.b_stickTried && !f.b_gap;
  if (f.b_set && !f.b_lifted) { an.basket = Math.min(1, an.basket + dt / (RM ? 0.3 : 1.2)); const a = sm(0, 1, an.basket), to = [SEAM[0], wy(SEAM[1]) - 0.12, SEAM[1] + 0.6], fr = on(BASKET0[0], BASKET0[1], 0.3);
    B.basket.position.set(...lerp3(fr, to, a)); B.basket.position.y += Math.sin(a * P) * 0.4; B.basket.rotation.y = a * 0.3; }
  if (f.b_lifted) { const to = on(BASKET0[0] + 0.1, BASKET0[1] + 0.2, 0.25); B.basket.position.set(...to); }
  B.fish.visible = !!f.b_lifted && !f.b_fishDone;
  B.bridge.visible = f.b_ford == 'limb'; B.limb.visible = !f.b_limbTaken;
  B.stoneFish.visible = !!f.b_stoneFish && sc != 'b_dawn'; B.prints.visible = !!f.b_stoneFish && sc == 'b_dawn';
  /* the evening drop at the ford, and at first light the water clears */
  water().low(f.b_ford == 'wait' && (sc == 'b_ford') ? 1 : 0); if (sc == 'b_dawn' && !f.sense_water) api.set('sense_water');
  /* the fox, and the heron */
  stepFox(dt, t, f, sc, ak); stepHeron(dt, t, f, sc, band);
  /* the echoes */
  if (sc == 'b_stand' && f.b_milkDone && !f.e_latcher && !latcher.play && G.t > (B.latchAt || 0) && !G.choice && G.idle > (INSTANT ? 0.6 : 3)) { latcher.u = 0; latcher.play = true; latcher.want = 1; B.latchAt = G.t + (INSTANT ? 4 : 30); }
  if (sc == 'b_weir' && f.b_arrivedW && !f.b_walkerDone && !walker.play && G.t > (B.walkAt || 0)) { walker.u = 0; walker.play = true; walker.want = 1; B.walkAt = G.t + 99; }
  alive(foxB, dt, t); goatsAlive(dt, t);
  sound(dt, t, f, sc, band);
}
/* ---- Tamsin: at the gate, then milking forehead to flank, then gone */
function stepTamsin(dt, t, f, sc) {
  const p = tam; if (sc != 'b_pen' && sc != 'b_stand' && sc != 'b_slope') return;
  p.g.visible = !f.b_tamGone && sc != 'b_slope';
  if (f.b_milking || sc == 'b_stand') { const [x, z] = TAMK; p.g.position.set(x, Y(x, z), z); p.g.rotation.y = 0.1; p.pose = 'kneel'; p.look = f.b_watching ? camera.position.toArray() : [STAND2[0], Y(...STAND2) + 0.9, STAND2[1]]; if (!p.gest || p.gest.name == 'milk') { if (!p.gest) gesture(p, 'milk', 99); } }
  else { const x = GX + 0.45, z = GZ1 + 0.6; p.g.position.set(x, Y(x, z), z); p.g.rotation.y = -P / 2; p.pose = 'lean'; if (G.t > (p.hold || 0)) p.look = camera.position.toArray(); }
  stepPerson(p, dt, t);
}
/* ---- Orrin: in the shallows at the weir, on the bank with the fish, at his fire, upstream at first light */
function stepOrrin(dt, t, f, sc) {
  const p = orr, where = sc == 'b_weir' ? (f.b_walkerDone || f.e_walker ? 'weir' : null) : sc == 'b_basket' ? 'bank' : sc == 'b_pool' || sc == 'b_night' ? 'fire' : sc == 'b_dawn' ? 'up' : null;
  p.g.visible = !!where; if (!where) return;
  const [x, z] = ORR[where], inWater = where == 'weir' || where == 'up', y = inWater ? Math.max(Y(x, z), wy(z) - 0.55) : where == 'bank' ? Math.max(Y(x, z), wy(z) - 0.2) : Y(x, z);
  p.g.position.set(x, y, z);
  if (where == 'weir') { p.g.rotation.y = f.b_orrQ && !f.b_orrDone ? Math.atan2(camera.position.x - x, camera.position.z - z) : Math.atan2(GAPC[0] - x, GAPC[1] - z); p.pose = 'stoop'; if (!p.gest && !f.b_orrQ) gesture(p, 'weave', 6); if (f.b_orrQ && !f.b_orrDone) p.look = camera.position.toArray(); else p.look = [GAPC[0], wy(GAPC[1]), GAPC[1]]; }
  else if (where == 'bank') { p.g.rotation.y = Math.atan2(SEAM[0] - x, SEAM[1] - z) - 0.35; p.pose = 'crouch'; p.look = [x + 0.6, y + 0.2, z + 0.3]; if (!p.gest && (f.b_lifted && !f.b_fishDone || f.b_watch)) gesture(p, 'clean', 5); }
  else if (where == 'fire') { p.g.rotation.y = Math.atan2(FIRE2[0] - x, FIRE2[1] - z); p.pose = 'sit'; p.look = [FIRE2[0], Y(...FIRE2) + 0.3, FIRE2[1]]; if (sc == 'b_pool' && f.b_eating && !p.gest) gesture(p, 'eat', 3); }
  else { p.g.rotation.y = Math.atan2(camera.position.x - x, camera.position.z - z) + (f.shed_grievance || api.band() == 'open' ? 0 : 1.6); p.pose = 'stoop'; p.look = camera.position.toArray();
    if (!p.gest) gesture(p, f.shed_grievance || api.band() == 'open' ? 'lift' : 'chop', 5); }
  stepPerson(p, dt, t);
}
/* ---- the goats */
function stepGoats(dt, t, f, sc, band) {
  if (sc != 'b_pen' && sc != 'b_stand') return;
  if (f.b_herded) an.herd = Math.min(1, an.herd + dt / (INSTANT ? 0.6 : RM ? 2 : 5)); an.scat = Math.max(0, an.scat - dt / 3);
  const gate = [GX - 0.7, PEN.z], gin = [GX + 0.8, PEN.z];
  for (const id in goats) { const G0 = goats[id], q = G0.q, g = G0.g, i = GOATS.indexOf(q);
    let x, z, h, walk = 0;
    if (sc == 'b_stand' && f.b_herded) { const st = (id == 'lead' || id == 'young') ? q.stand : band == 'open' && f.b_milkDone ? [PEN.x - 3.2 + i * 0.3, PEN.z + 2.5 - i * 0.6] : q.pen; x = st[0]; z = st[1]; h = id == 'lead' || id == 'young' ? P / 2 : Math.atan2(camera.position.x - x, camera.position.z - z) * 0.6 + i;
      if (id == 'young' && !f.b_letdown) { const d = an.kick > 0 ? Math.sin(an.kick * 20) * 0.12 : (RM ? 0 : Math.sin(t * 2.3) * 0.04); z += d; h += d * 2; }
      if (id == 'kid' && (f.b_kidFirst || f.b_kidSide)) { x = STAND[0] - 0.3; z = STAND[1] + 0.3; h = P / 2 + 0.3; } }
    else { const k = clamp(an.herd * 1.6 - i * 0.12, 0, 1), [hx, hz] = q.home, sk = an.scat * 3.2;
      const sx0 = hx + Math.cos(i * 2.1) * sk, sz0 = hz + Math.sin(i * 2.1) * sk;
      if (k <= 0) { x = sx0; z = sz0 + (RM ? 0 : Math.sin(t * 0.3 + i) * 0.2); h = (G0.h0 == null ? (G0.h0 = rnd() * 6) : G0.h0) + Math.sin(t * 0.2 + i) * 0.4; }
      else { const path = [[sx0, sz0], gate, gin, q.pen], seg = k * 3, si = Math.min(2, Math.floor(seg)), u = seg - si, a = path[si], b = path[si + 1];
        x = a[0] + (b[0] - a[0]) * u; z = a[1] + (b[1] - a[1]) * u; h = Math.atan2(b[0] - a[0], b[1] - a[1]); walk = k < 1 ? 1 : 0; }
      if (an.scat > 0) walk = 1; }
    /* never so close that a goat fills the view or cuts through the near edge of it */
    if (sc == 'b_stand') { const cx = G.frame ? G.frame.pos.x : camera.position.x, cz = G.frame ? G.frame.pos.z : camera.position.z, dx = x - cx, dz = z - cz, dl = Math.hypot(dx, dz); if (dl < 1.6) { x = cx + dx / (dl || 1) * 1.6; z = cz + dz / (dl || 1) * 1.6; } }
    g.position.set(x, Y(x, z) + (walk && !RM ? Math.abs(Math.sin(t * 9 + i)) * 0.03 : 0), z); g.rotation.y = h;
    const u = g.userData; if (u.head) { const graze = !walk && Math.sin(t * 0.31 + i * 2.2) > 0.2 && sc == 'b_pen' && !f.b_herded; u.head.rotation.x += ((graze ? 0.95 : 0.05) - u.head.rotation.x) * Math.min(1, dt * 1.6); } }
  if (an.kick > 0) an.kick = Math.max(0, an.kick - dt);
}
function goatsAlive(dt, t) { for (const id in goats) alive(goats[id].g, dt, t); }
/* ---- the fox: a bread-fed fox follows at her own distance (farther when I am afraid) */
function stepFox(dt, t, f, sc, ak) {
  let at = null, sit = 1, curl = false;
  if (f.foxFed) { if (sc == 'b_slope') at = FSL.at(2.1, -4.3 * ak); else if (sc == 'b_pen' && !f.b_herded) at = FPN.at(-2.5 - ak, -1.5 * ak); else if (sc == 'b_pool') at = FPL.at(-2.2 * ak, 1.6); else if (sc == 'b_night') at = FNT.at(-2.6 * ak, 1.2); else if (sc == 'b_dawn') { at = FDW.at(-3.2, -2.2); curl = true; } else if (sc == 'b_ford') at = FFD.at(1.5, -3 * ak); }
  else if (f.foxHand && sc == 'b_pen' && f.b_tamDone && !f.b_herded) at = FPN.at(-1.4, 2.6);
  else if (f.foxStay && sc == 'b_pool') at = [HERON[0] - 9, Y(HERON[0] - 9, HERON[1] - 5) , HERON[1] - 5];
  foxB.visible = !!at; if (!at) { GL.eyes.forEach(g => g(0, -99, 0, 0, 1)); return; }
  const [x, , z] = at, cp = camera.position, h = Math.atan2(cp.x - x, cp.z - z), u = foxB.userData;
  foxB.position.set(x, Y(x, z) - (curl ? 0.13 : 0), z); foxB.rotation.set(curl ? 0 : -0.52 * sit, curl ? 2.2 : h, 0, 'YXZ'); u.sleepy = curl; u.tail.rotation.y = curl ? 1.4 : 0; u.head.rotation.x = curl ? -0.2 : 0.5 * sit;
  const ni = sc == 'b_pool' || sc == 'b_night'; GL.eyes.forEach((g, i) => { const hy = Y(x, z) + 0.56, s = i ? 1 : -1; g(x + Math.sin(h) * 0.3 + Math.cos(h) * 0.035 * s, hy, z + Math.cos(h) * 0.3 - Math.sin(h) * 0.035 * s, ni && !curl ? 0.7 : 0, 26); });
}
/* ---- the heron: comes to the still one; at my first move, if I am afraid, she lifts off rough as a gate */
function stepHeron(dt, t, f, sc, band) {
  if (sc != 'b_pool') { if (!herT) her.visible = false; return; }
  const [hx, hz] = HERON, hy = wy(hz) - 0.34, u = her.userData;
  if (!herT) { her.visible = !!f.heronIn && !f.heronUp; if (her.visible) { her.position.set(hx, hy, hz); her.rotation.set(0, -2.2 + (RM ? 0 : Math.sin(t * 0.3) * 0.12), 0); u.pose(1, 0, RM ? 0 : Math.sin(t * 0.7) * 0.06); } return; }
  const c = herT; c.t += dt; her.visible = true;
  if (c.ph == 'in') { const k = clamp(c.t / (INSTANT ? 0.6 : 5), 0, 1), e = 1 - (1 - k) * (1 - k); her.position.set(hx + 20 * (1 - e), hy + 9 * (1 - e) * (1 - e), hz - 30 * (1 - e)); her.rotation.set(0.1 * (1 - k), Math.atan2(-20, 30), 0); u.pose(k > 0.85 ? 1 : 0, RM ? 0.2 : Math.sin(c.t * 5.5) * 0.6 * (1 - k)); if (k >= 1) { herT = null; api.set('heronIn'); } }
  else { const k = clamp(c.t / (INSTANT ? 0.6 : 4), 0, 1), e = k * k; her.position.set(hx - 6 * e, hy + 12 * e + k, hz - 50 * e); her.rotation.set(-0.25, P + 0.1, 0); u.pose(0, RM ? 0.2 : Math.sin(c.t * 5.5) * 0.7); if (k >= 1) { herT = null; her.visible = false; } }
}
/* ---- the air: wind, the stream (louder when I am afraid), goats and bells at the pen, crickets at dusk, the fire */
function sound(dt, t, f, sc, band) {
  const S = api.snd, on = G.started ? 1 : 0, wk = band == 'fear' ? 1.4 : band == 'open' ? 0.85 : 1, atWater = /^b_(west|ford|weir|basket|pool|night|dawn)$/.test(sc), dark = sc == 'b_night';
  S.ringing(0);
  S.loop('wind', 'loop_wind_1', on * wk * (dark ? 0.06 : 0.12), 3);
  S.loop('wind2', 'loop_wind_1', on * (sc == 'b_slope' ? 0.1 : 0.02), 4, 1.2, 0.5);
  S.loop('creek', 'loop_creek_1', on * wk * (atWater ? (sc == 'b_ford' || sc == 'b_weir' ? 0.34 : 0.22) : sc == 'b_stand' || sc == 'b_pen' ? 0.03 : 0), 4, 0.9, -0.3);
  S.loop('river', 'b_river_1', on * wk * (sc == 'b_ford' || sc == 'b_weir' || sc == 'b_basket' ? 0.14 : 0), 4);
  S.loop('crickets', 'loop_crickets_1', on * (sc == 'b_pool' ? 0.25 : dark ? 0.45 : 0), 5);
  S.loop('fire', 'loop_fire_1', on * (sc == 'b_pool' || dark ? 0.3 : sc == 'b_stand' ? 0.08 : 0), 2.5);
  if (!on) return;
  if ((sc == 'b_pen' || sc == 'b_stand' || sc == 'b_slope') && t > (an.bellAt || 0)) { an.bellAt = t + (sc == 'b_slope' ? 3 : 1.4) + Math.random() * 2.6; S.bell([980, 760, 1320][Math.random() * 3 | 0], sc == 'b_slope' ? 0.012 : 0.022); }
  if ((sc == 'b_pen' || sc == 'b_stand') && t > (an.goatAt || 0)) { an.goatAt = t + (f.b_herded ? 9 : 4) + Math.random() * 6; S.sfx(['goat_1', 'goat_2', 'goat_3', 'goat_5'][Math.random() * 4 | 0], f.b_herded ? 0.08 : 0.16, 1, 0, Math.random() - 0.5); }
  if (!dark && sc != 'b_dawn' && t > (an.birdAt || 4) && !(band == 'fear' && Math.random() < 0.5)) { an.birdAt = t + 5 + Math.random() * 8; S.sfx(['bird_blackbird_1', 'bird_robin_2', 'bird_small_2', 'bird_small_3'][Math.random() * 4 | 0], 0.12, 1, 0, Math.random() * 1.4 - 0.7); }
  if (sc == 'b_dawn' && t > (an.birdAt || 0)) { an.birdAt = t + 1.4 + Math.random() * 2.4; S.sfx(['bird_robin_1', 'bird_blackbird_2', 'bird_small_1'][Math.random() * 3 | 0], 0.2, 1, 0, Math.random() * 1.4 - 0.7); }
}

/* =================================================================== the places */
const SOUNDS = ['loop_wind_1', 'loop_crickets_1', 'loop_fire_1', 'loop_creek_1', 'b_river_1', 'b_heron_1', 'b_plop_1', 'b_splash_2', 'b_trickle_1', 'splash_1', 'step_stone_1', 'step_stone_2', 'latch_1', 'creak_2', 'cloth_1', 'wood_knock_1', 'arc_stone_1', 'mud_1', 'goat_1', 'goat_2', 'goat_3', 'goat_5'];
/* the food: the first thing I eat in a chapter moves how I see, as well as how far I let food in */
const ateOnce = api => { if (!api.f.b_ateT) { api.set('b_ateT'); api.m('t', 1); } };
const back = (F, F0) => { const dx = F0.ox - F.ox, dz = F0.oz - F.oz, l = Math.hypot(dx, dz), d = Math.min(4.5, l * 0.6), x = F.ox + dx / l * d, z = F.oz + dz / l * d; return [x, Y(x, z) + 0.9, z]; };

/* ---- 1. down the ridge, toward the bells */
const slopeSay = f => [f.feet == 'bare' ? "Thistles. Every third step is a decision." : "The boots take the slope for me.",
  f.feet == 'bare' ? "{note:the grass is warm where the sun has been, and cold where it has not}" : null,
  f.foxFed ? "Behind me, at her own distance, the fox comes too." : null];
place({ id: 'b_slope', areas: ['b_slope', 'ring', 'east', 'pen', 'b_pen'], cam: FSL.cam(1.6, 6, -0.6), mood: 'slope', moodSecs: 4, waveAt: THORN,
  enter(api, first) { api.snd.want(SOUNDS); if (first && api.f.feet != 'bare' && !api.f.b_blis1) { api.set('b_blis1'); api.m('blis', 1); api.after(INSTANT ? 0.3 : 6, () => say("Something hot starts on my left heel, the size of a coin.", true)); } },
  first: f => ["The bells again, from far down the ridge. The smoke, still going up.", ...slopeSay(f)],
  things: {
    scree: { p: SCREE, r: 1.2, label: 'Straight down.', puff: 'dust', show: f => !f.b_slopeDone,
      use: { set: 'b_scree', sfx: [['crumble_1', 0.3, 0.8], ['arc_stone_1', 0.2, 0.7, 0.3]], say: ["Straight down. The stones slide, all at once, and I sit down hard.", "My feet decide that one for me. I go back up."] } },
    thorns: { p: THORN, r: 0.5, label: 'Thorn bushes, along the slope.', puff: 'petal', show: f => !f.b_slopeDone,
      use: { set: ['b_down', 'b_hairs'], sfx: [['cloth_1', 0.2, 1.2]], say: ["Pale hairs caught on the thorns, coarse, at the height of my knee. One bush, then the next, round the scree and not down it.", "Goats came this way. Goats do not take the steep way."] } },
    bell: { p: BELLP, r: 2.5, label: 'The bells, far down.', show: f => !f.b_slopeDone,
      use: { set: ['b_down', 'b_listened'], do: api => api.snd.bell(980, 0.05), say: ["I stand still and listen. The bell rings, and again, always from the same side of the scree.", "I go the way the sound goes."] } },
    warm: { p: WARM, r: 0.7, label: 'The grass under my feet.', show: f => f.feet == 'bare' && !f.b_slopeDone,
      use: { set: ['b_down', 'b_warmLine'], say: ["Warm under my soles where the sun has lain all morning, cold where it has not. The warm runs in a line, round the scree.", "I follow it with my feet, not my eyes."] } },
    ring: { p: [MAP.fire[0], Y(...MAP.fire) + 0.5, MAP.fire[1]], r: 2.5, label: 'The ring, behind me.', use: { say: "Behind me, the ring, and my own thin smoke over it. I can see the logs from here. Small." } },
    cairn3: { p: FSL.at(0.8, -3.2, 0.3), r: 0.35, label: 'Three stones.', use: { say: "Three stones, one on another, by the trail. Somebody stood here, once, and looked down where I am looking." } }
  },
  puzzles: [{ id: 'b_slopeDone', need: 'find the way down', why: 'the bells are down there. the slope is steep, and the stones are loose', solved: f => f.b_down, nudge: f => f.feet == 'bare' ? ['thorns', 'bell', 'warm'] : ['thorns', 'bell'],
    clue: "{note:goats do not take the steep way. they take the easy one, every time}", answer: "Follow the pale hairs on the thorns. Or the bell.",
    done: { do: api => api.snd.bell(1320, 0.04) } }],
  exits: [{ id: 'down', to: 'b_pen', p: FSL.at(1.2, 10, 0.6), dir: 'up', label: 'Down, toward the bells', show: f => f.b_slopeDone }]
});
/* ---- 2. a woman at the gate */
const tamPage = { say: ["She looks at the goats a long time. Then she tips her chin at them."],
  choices: [
    ['Ask again, louder', { set: ['b_tamAsk', 'b_tamDone'], say: ["I ask it again, louder. She points at the goats again, with her whole arm this time.", "{note:what happened. it goes on the page of things I do not know}"], do: api => gesture(tam, 'point') }],
    ['Say nothing', { set: ['shed_control', 'b_tamDone'], m: { t: 1 }, say: ["I say nothing. She nods, as if I had said something sensible."] }],
    ['Lean on the gate and watch the goats with her', { set: ['b_goatsWatched', 'b_tamDone'], m: { t: 1 }, say: ["I lean on the gate beside her and watch the goats. They are worth watching.", "The lead doe comes over and lips my sleeve, thoroughly, as if it were a letter."] }]] };
place({ id: 'b_pen', areas: ['b_pen', 'pen', 'b_val'], cam: FPN.cam(1.62, 4, 0.9), mood: 'slope', waveAt: [GX, 0, PEN.z],
  enter(api, first) { if (first) { api.sfx('goat_2', 0.25); api.sfx('goat_3', 0.2, 1, 0.4); } },
  first: f => [api.two("They are shouting at me.", "They are shouting for me. I am late, apparently."), "And leaning on the gate, a woman in a straw hat. She watches me come the way she would watch weather.",
    api.two("Her edges are wrong. I keep the gate between us.", "Where the morning comes round her, it comes a little way through. I lean on the gate too.")],
  things: {
    tamsin: { p: () => [tam.g.position.x, tam.g.position.y + 1.5, tam.g.position.z], r: 0.5, label: 'The woman at the gate.', show: f => !f.b_tamDone,
      use: { set: 'b_tamQ', say: ["\"What happened? Out there.\" My voice comes out rusty.", () => { gesture(tam, 'chin'); tam.hold = G.t + 2.6; tam.look = [goats.lead.g.position.x, goats.lead.g.position.y + 0.8, goats.lead.g.position.z]; }, () => api.after(INSTANT ? 0.2 : 2.2, () => choose(tamPage))] } },
    tam2: { p: () => [tam.g.position.x, tam.g.position.y + 1.5, tam.g.position.z], r: 0.5, label: 'Tamsin.', show: f => !!f.b_tamDone,
      use: f => ({ say: f.b_herded ? "She looks at the latch, and then at me, and waits." : "She looks at the goats, and then at me, and waits. They are out, and they want milking." }) },
    pan: { p: () => B.pan, r: 0.3, label: 'A pan on the post.', puff: 'dust', show: f => !!f.b_tamDone && !f.b_herded,
      use: { set: ['b_herdPan', 'b_herd0'], sfx: [['crumble_1', 0.2, 1.6], ['crumble_1', 0.2, 1.7, 0.3]], say: ["A pan with grain in the bottom. I shake it. Every head on the slope comes up at once.", "They come to the sound, all of them, in a hurry, as if they had thought of it."] } },
    lead: { p: () => { const g = goats.lead.g.position; return [g.x, g.y + 0.9, g.z]; }, r: 0.45, label: 'The goat with the collar.', show: f => !!f.b_tamDone && !f.b_herded,
      use: { set: ['b_herdLead', 'b_herd0'], sfx: [['goat_1', 0.2, 1.1]], say: ["The one with the collar and the bell. I take her by it, gently, and walk. She comes, complaining.", "And the rest come after her, because she is going."] } },
    round: { p: FPN.at(-4.6, 1.2, 0.8), r: 1.4, label: 'The long way round them.', show: f => !!f.b_tamDone && !f.b_herded,
      use: { set: ['b_herdWide', 'b_herd0'], sfx: [['step_grass_1', 0.1], ['step_grass_3', 0.1, 1, 0.5]], say: ["I walk out wide, slowly, round behind them, and stop. They drift ahead of me toward the gate.", "Slow is the fast way, with goats."] } },
    chase: { p: () => { const g = goats.young.g.position; return [g.x, g.y + 0.8, g.z]; }, r: 0.5, label: 'The goats.', show: f => !!f.b_tamDone && !f.b_herded,
      use: { set: 'b_chased', sfx: [['goat_3', 0.25], ['goat_5', 0.2, 1, 0.2], ['step_grass_2', 0.1]], do: api => { an.scat = 1; gesture(tam, 'laugh'); },
        say: ["I run at them. They go in five directions at once, yelling.", "A goat cannot be told. At the gate she laughs, without a sound."] } },
    topL: { p: () => B.topL, r: 0.2, label: 'The top latch.', puff: 'dust', show: f => !!f.b_herded && !f.b_latched,
      use: f => f.b_low ? { set: 'b_top', sfx: [['latch_1', 0.3, 1.1]] } : f.b_ajar ? { say: "I drop the top latch again. The lead doe is already looking at it." }
        : { set: 'b_ajar', sfx: [['latch_1', 0.3, 1.1], ['creak_2', 0.15, 1.3, 1.2]], say: ["I drop the top latch. The lead doe puts her lips to it and has it open within a breath.", () => api.after(INSTANT ? 0.2 : 1.6, () => { gesture(tam, 'tap'); say("Without a word, Tamsin taps the low latch with one finger.", true); })] } },
    lowL: { p: () => B.lowL, r: 0.2, label: 'The low latch.', puff: 'dust', show: f => !!f.b_herded && !f.b_latched,
      use: f => ({ set: f.b_ajar ? ['b_low', 'b_top'] : 'b_low', sfx: [['latch_1', 0.3, 0.8]], say: f.b_ajar ? "The low latch, and the top one again. The lead doe tries the top. It holds." : "I drop the low latch, down where a lip cannot reach." }) },
    bar: { p: () => [GX - 0.05, Y(GX, PEN.z) + 1.08, PEN.z], r: 0.3, label: 'The top bar of the gate.', puff: 'dust',
      use: { set: 'b_readBar', sfx: [['wood_knock_1', 0.06, 0.8]], say: ["Words cut into the top bar of the gate, where a hand would rest. The letters are worn soft.", { l: "The land doesn't respond to control. It responds to relationship." }] } },
    valley: { p: FPN.at(0, -40, -8), r: 4, label: 'The valley, behind me.', use: { say: ["Behind me the land falls away west, a long way, to a thread of light at the bottom.", "Water. I can hear it if I hold my breath."] } }
  },
  puzzles: [
    { id: 'b_herded', when: f => !!f.b_tamDone, need: 'get the goats in', why: 'they are out on the slope, and they want milking', solved: f => f.b_herdPan || f.b_herdLead || f.b_herdWide, nudge: ['lead', 'pan', 'round'],
      clue: "{note:the herd follows somebody. which one}", answer: "Take the lead doe by the collar. Or shake the grain in the pan.",
      done: { say: "In they go through the gate, one after another, the young ones last and loudest.", do: api => api.sfx('goat_1', 0.2, 1.1, 0.8) } },
    { id: 'b_latched', when: f => !!f.b_herded, need: 'latch the gate', why: 'a goat that wants to be out will find a way', solved: f => f.b_top && f.b_low, nudge: f => f.b_ajar ? ['lowL'] : ['topL', 'lowL'],
      clue: "{note:one latch is for hands. what is the other one for?}", answer: "The top latch and the low one. Both.", done: { say: "Latched twice. Now I know against what." } }],
  exits: [{ id: 'in', to: 'b_stand', p: [GX + 2.6, Y(GX, PEN.z) + 0.5, PEN.z - 1.9], dir: 'up', label: 'Into the pen, to the stands', show: f => f.b_latched }]
});
/* ---- 3. the milking stand */
const kidPage = { say: ["One kid has been at the far side the whole time, and always the far side."],
  choices: [['Leave one side for the kid', { set: ['b_kidSide', 'b_sideDone'], m: { sh: 1 }, say: ["I milk the near side only, and leave the far one for the kid. One for us, one for them.", "The kid has no opinion about this. The kid is busy."] }],
    ['Milk both sides out', { set: ['b_bothSides', 'b_sideDone'], m: { sh: -1 }, say: ["I milk both sides out until the udder is soft. The pail is heavy.", "The kid yells about it at length."] }]] };
const milkPage = { say: ["The milk in the pail is warm. It is still her temperature. I nearly put it down."],
  choices: [['Drink it warm', { set: ['b_milkWarm', 'b_milkDone'], m: { ta: 1 }, give: 'the milk jar', do: ateOnce, say: ["I drink from the cup, warm. It tastes of grass, and of her, and of the morning.", "I pour the rest into a jar for later."] }],
    ['Cool it in the stream, and carry it', { set: ['b_milkCold', 'b_milkDone'], give: 'the milk jar', say: ["I pour it into a jar and tie a cloth over it. I will cool it in the stream on the way down.", "{note:not yet. later, maybe}"] }]] };
const letdown = (f, api) => api.after(INSTANT ? 0.3 : 2.5, () => api.run({ say: ["First squirts into the dark cup, to see the milk is clean.", "Then squeeze, don't pull, until she is soft.", () => api.after(INSTANT ? 0.2 : 2, () => choose(kidPage))], teach: 'Squeeze. Do not pull.' }));
place({ id: 'b_stand', areas: ['b_pen', 'pen'], cam: FST.cam(1.5, 3, 0.5), mood: 'slope', waveAt: STAND,
  enter(api, first) { if (first) { api.set('b_milking'); api.after(INSTANT ? 0.3 : 4, () => say(api.f.b_letdown ? null : "Tamsin milks the lead doe on the next stand, forehead to flank. She does not look over.", true)); } },
  first: ["The young doe will not stand. She clamps her tail, squeezes her legs together, and dances off the stand."],
  update(dt, t, api) { const f = api.f; if (f.b_flank && !f.b_letdown && !G.choice && G.idle > (INSTANT ? 1.2 : 6) && !f.b_waited) api.run({ set: 'b_waited', say: "I keep my hand flat on her flank and wait, as if I had all day. After a while she lets her breath go. So do I." }); },
  things: {
    doe: { p: () => { const g = goats.young.g.position; return [g.x, g.y + 0.85, g.z]; }, r: 0.5, label: 'The young doe.', show: f => !f.b_letdown,
      with: n => n == 'the warm cloth' ? { take: n, set: 'b_clothOn', sfx: [['cloth_1', 0.2, 0.9]], say: "I shake grain into the box on the stand, and while her head is in it I lay the warm cloth on her udder. She goes still." } : null,
      use: (f, api) => api.has('the warm cloth') ? { take: 'the warm cloth', set: 'b_clothOn', sfx: [['cloth_1', 0.2, 0.9]], say: "I shake grain into the box on the stand, and while her head is in it I lay the warm cloth on her udder. She goes still." }
        : { do: () => { an.kick = 1; }, sfx: [['wood_knock_1', 0.2, 0.6], ['goat_5', 0.2, 1.2]], say: ["I reach under her and pull. She kicks the pail over.", "The moment I want it, she holds it back."] } },
    flank: { p: () => { const g = goats.young.g.position; return [g.x - 0.1, g.y + 0.7, g.z + 0.28]; }, r: 0.3, label: 'Her flank.', show: f => !f.b_letdown && !f.b_flank,
      use: { set: 'b_flank', say: "I put a hand flat on her flank. Warm. Her heart is going very fast. I do nothing else." } },
    kid: { p: () => { const g = goats.kid.g.position; return [g.x, g.y + 0.4, g.z]; }, r: 0.35, label: 'The kid.', show: f => !f.b_letdown,
      use: { set: 'b_kidFirst', sfx: [['goat_2', 0.12, 1.5]], say: ["I let the kid in first. She dives at the far side as if it might be taken away.", "And with the kid at her, the doe lets down on the near side too."] } },
    cloth: { p: () => [B.cloth.position.x, B.cloth.position.y - 0.15, B.cloth.position.z], r: 0.25, label: 'A cloth on the rail.', obj: () => B.cloth, show: f => !f.b_cloth && !f.b_letdown, use: { give: 'the cloth', set: 'b_cloth', sfx: [['cloth_1', 0.2, 1.1]], say: "A square of clean cloth, folded over the rail." } },
    kettle: { p: () => [B.kettle[0], B.kettle[1] + 0.15, B.kettle[2]], r: 0.3, label: 'The kettle on the fire.', puff: 'pale',
      with: n => n == 'the cloth' ? { take: n, give: 'the warm cloth', sfx: [['b_trickle_1', 0.2, 1.2]], say: "I pour a little hot water over the cloth and wring it out. Warm, not hot." } : null,
      use: (f, api) => api.has('the cloth') ? { take: 'the cloth', give: 'the warm cloth', sfx: [['b_trickle_1', 0.2, 1.2]], say: "I pour a little hot water over the cloth and wring it out. Warm, not hot." } : { say: "A black kettle on a small fire, ticking as it heats. Somebody keeps this going." } },
    words: { p: () => B.standWords, r: 0.25, label: 'The edge of the stand.', use: { set: 'b_readStand', say: ["Cut along the edge of the stand, where a hand goes when it climbs up:", { l: "Cleanliness is the practice that makes raw milk safe." }] } },
    buck: { p: () => { const g = goats.buck.g.position; return [g.x, g.y + 0.8, g.z]; }, r: 0.5, label: 'The buck.', use: { set: 'l_buck', say: ["The buck, hornless, has done something to his own front legs that I would rather not think about. He looks extremely pleased with himself.", "{note:I keep upwind of him}"] } },
    tamS: { p: () => [tam.g.position.x, tam.g.position.y + 1.1, tam.g.position.z], r: 0.45, label: 'Tamsin, milking.', show: f => !f.b_tamGone,
      use: { set: 'b_watching', say: "Her hands, at the lead doe. Squeeze, not pull, with the whole hand, top to bottom. She does not look up. She knows I am watching." } },
    hair: { p: () => [B.hair.position.x, B.hair.position.y - 0.05, B.hair.position.z], r: 0.25, label: 'The gatepost.', show: f => !!f.e_latcher, use: { say: "A goat hair, caught in the twine of the bell. Swinging, in no wind at all." } }
  },
  puzzles: [
    { id: 'b_letdown', need: 'let her milk down', why: 'a stressed goat will not let her milk down', solved: f => f.b_clothOn || f.b_waited || f.b_kidFirst, nudge: f => f.b_cloth ? ['kettle', 'flank'] : ['flank', 'kid', 'cloth'],
      clue: "{note:she is not holding milk. she is holding her breath}", answer: "Put a hand on her flank. Wait. Or let the kid in first.",
      done: (f, api) => ({ say: "She stands.", do: api => letdown(f, api) }) }],
  exits: [{ id: 'out', to: 'b_west', p: [GX - 1.5, Y(GX, PEN.z) + 0.7, PEN.z - 2.4], dir: 'down', label: 'Out, and down to the water', show: f => !!f.b_milkDone }]
});
/* the share choice leads to the milk choice; then the pen is latched and nobody is at the gate */
const _kidRun = kidPage.choices.map(c => c[1]);
_kidRun.forEach(a => { const d = a.do; a.do = api => { if (d) d(api); api.after(INSTANT ? 0.3 : 3, () => choose(milkPage)); }; });
milkPage.choices.forEach(([, a]) => { const d = a.do; a.do = api => { if (d) d(api); api.after(INSTANT ? 0.4 : 4, () => api.run({ set: 'b_tamGone', say: ["When I look up, the pen is latched and the goats are chewing, and no one is at the gate.", "The bell on the post is still swinging, in no wind at all."] })); }; });
/* ---- 4. the west slope */
place({ id: 'b_west', areas: ['b_val'], cam: FWS.cam(1.62, 6, -0.2), mood: 'stream', moodSecs: 7, waveAt: COT,
  enter(api, first) { if (first) api.set('sleeves'); },
  first: ["Down at the water, the air is a different air. Willows, and a cottonwood as wide as a door.", "I push my sleeves up past the elbow. I had not decided to."],
  things: {
    slack: { p: SLACK, r: 0.7, label: 'The slack water.', puff: 'pale', use: { set: 'b_face', sfx: [['b_trickle_1', 0.1]], say: "In the slack by the bank a face looks up, broken and mended by the ripples. I look at it twice. {note:older than I thought. or younger}" } },
    cot: { p: [COT[0], Y(...COT) + 2.4, COT[1]], r: 1.4, label: 'The cottonwood.', use: { set: 'l_cot', sfx: [['wood_knock_1', 0.08, 0.5]], say: "A cottonwood as wide as a door, its bark cut deep as a ploughed field. Its roots go down into the bank and hold it." } },
    limb: { p: () => [B.limb.position.x, B.limb.position.y + 0.1, B.limb.position.z], r: 0.6, label: 'A grey limb in the grass.', obj: () => B.limb, puff: 'dust', show: f => !f.b_limbTaken,
      use: { give: 'the cottonwood limb', set: 'b_limbTaken', sfx: [['wood_knock_1', 0.2, 0.8]], say: ["Dead cottonwood, fallen from the tree, grey and dry. Long, and light for how long it is.", "{note:dry cottonwood. it would make a good board for a fire, too}"] } },
    house: { p: [HOUSE[0], Y(...HOUSE) + 3, HOUSE[1]], r: 8, label: 'Something, far down the valley.', use: { set: 'b_sawHouse', say: ["Far down the valley, a round wall and half a roof. A house, round as a bowl.", "No smoke from it. Not yet."] } },
    up: { p: FWS.at(0, -30, 10), r: 5, label: 'The way I came.', use: { say: "Behind me, the slope goes up and up to the ridge. The pen is a small grey ring up there. I came all that way down without noticing." } }
  },
  exits: [{ id: 'ford', to: 'b_ford', p: FWS.at(-0.4, 9, 0.6), dir: 'up', label: 'Along the water', show: f => !!f.b_face || !!f.b_limbTaken || !!f.b_sawHouse || !!f.l_cot }]
});
/* ---- 5. the ford: three ways over */
const crossed = (how, f, api) => {
  const bare = f.feet == 'bare', wet = how != 'limb', lines = [];
  api.set('b_ford', how);
  if (wet && bare) { api.m('sole', 1); lines.push(how == 'stones' ? "My toes find the third stone rocking before my weight does. I step past it." : null, "Cold to the bone. Then nothing. Then my feet are my own again on the far side."); }
  if (api.has('the cottonwood limb') && how != 'limb') { api.take('the cottonwood limb'); lines.push("I leave the limb on the bank for whoever comes next."); }
  if (how == 'limb') { api.take('the cottonwood limb'); lines.push("I lay the limb across the narrows, boulder to boulder. It bends, and holds, and I go over it on my hands as much as my feet."); }
  if (lines.length) say(lines.filter(Boolean), true);
  if (wet && !bare) api.after(INSTANT ? 0.3 : 2.5, () => choose(bootsPage));
};
const bootsPage = { say: ["The water is over my ankles. In boots."],
  choices: [['Wade in the boots', { set: ['b_wadeBoots', 'b_bootsWet'], m: { blis: 1 }, say: ["I go across in them. Quick. They fill. Every step after this squelches."] }],
    ['Take them off and carry them', { set: ['b_bootsCarried', 'b_bootsWet'], m: { sole: 1 }, say: ["I sit, unlace them, hang them round my neck and go across bare. Slow. The stones hurt.", "On the far bank I lace them on again over wet feet."] }]] };
place({ id: 'b_ford', areas: ['b_val', 'b_ford'], cam: FFD.cam(1.6, 5, -0.5), mood: 'stream', waveAt: [sx(ZF), 0, ZF],
  first: f => ["The water spreads out here and breaks white over stones.", api.two("The water is loud. It covers any other sound.", "The water is loud. Under it I can hear the stones.")],
  things: {
    white: { p: [sx(ZF) + 0.8, wy(ZF) + 0.15, ZF], r: 1.2, label: 'Where it breaks white.', obj: () => B.foam, puff: 'pale', show: f => !f.b_ford,
      use: (f, api) => ({ sfx: [['step_stone_1', 0.2], ['step_stone_2', 0.2, 1, 0.5], ['splash_1', 0.15, 1.1, 1.0]], say: "Where it breaks white, it is thin. Stone, and stone, and stone, a stride apart.", do: api => crossed('stones', f, api) }) },
    smooth: { p: [SMOOTH[0], wy(SMOOTH[1]) + 0.1, SMOOTH[1]], r: 1.2, label: 'The smooth green water.', puff: 'pale', show: f => !f.b_ford,
      use: { set: 'b_deep', sfx: [['splash_1', 0.25, 0.8]], say: ["Smooth and green and quiet. I step in. To the knee, at once, and cold enough to stop my breath.", "I come back out. {note:smooth is deep}"] } },
    narrow: { p: [NARROW[0], wy(NARROW[1]) + 0.6, NARROW[1]], r: 1.0, label: 'Where the stream narrows.', show: f => !f.b_ford,
      with: n => n == 'the cottonwood limb' ? { do: api => crossed('limb', api.f, api), sfx: [['wood_knock_1', 0.25, 0.8]] } : null,
      use: (f, api) => api.has('the cottonwood limb') ? { do: api => crossed('limb', f, api), sfx: [['wood_knock_1', 0.25, 0.8]] } : { say: "Two boulders pinch the stream to a long stride. Too long for me. Not too long for something laid across." } },
    flat: { p: () => B.flat, r: 0.5, label: 'A flat stone on the bank.', show: f => !f.b_ford,
      use: (f, api) => ({ say: ["I sit on the flat stone and wait. The sun goes over. The stones come up out of the water one by one, dark and then dry.", "The snow that feeds this melted yesterday, up high. By evening there is less of it."], do: api => { api.after(INSTANT ? 0.3 : 4, () => api.run({ say: "Now it is low enough to wade.", append: true, do: api => crossed('wait', api.f, api) })); } }) },
    line: { p: [LINE[0], wy(LINE[1]) + 0.25, LINE[1]], r: 0.5, label: 'A rock in the water.', show: f => !f.b_ford, use: { set: 'b_line', say: "A dark line on the rock, a hand above the water. The water was up there, and not long ago." } },
    caddis: { p: () => [B.caddisAt[0], B.caddisAt[1] + 0.1, B.caddisAt[2]], r: 0.3, label: 'A stone at the edge.', puff: 'pale',
      use: { set: 'l_caddis', sfx: [['b_plop_1', 0.1]], say: ["I turn the stone over. Under it, small tubes made of sand grains, glued. Something lives in each of them.", "I put the stone back exactly as it lay."] } },
    hand: { p: () => [B.hand.position.x, B.hand.position.y + 0.05, B.hand.position.z], r: 0.35, label: 'The last stone.', obj: () => B.hand, puff: 'spark', show: f => !!f.b_ford,
      use: { set: 'b_handStone', do: api => api.swell(0.04, 4), say: "On the last stone, under a skin of water, the open hand again. Cut, and worn by the water nearly smooth." } }
  },
  puzzles: [{ id: 'b_crossed', need: 'get across', why: 'the way on is down the far bank', solved: f => !!f.b_ford, nudge: ['line', 'white', 'narrow'],
    clue: "{note:white water is thin water. a narrow place is a short place. and a stream fed by snow is lower by evening}", answer: "Cross where it breaks white." }],
  exits: [{ id: 'on', to: 'b_weir', p: [sx(ZF) - 4.5, wy(ZF) + 1.2, ZF - 3], dir: 'up', label: 'Over, and on downstream', show: f => !!f.b_ford && !G.choice && (f.feet == 'bare' || f.b_ford == 'limb' || !!f.b_bootsWet) }]
});
/* ---- 6. a man at the weir */
const orrPage = { say: ["He tips his chin downstream. His hand chops at the air over the water, once, twice, and he looks at me, waiting to be agreed with."],
  choices: [['Nod', { set: ['b_agreed', 'b_orrDone'], m: { t: -1 }, say: ["I nod. He goes back to the weir, and nothing is different.", "{note:being right does not hold water}"] }],
    ['Open my hands: who?', { set: ['shed_grievance', 'b_orrDone'], m: { t: 1 }, say: ["I open my hands to him, palms up. Who?", "His hands stop. He looks at the water a long time, as if it might answer for him."] }],
    ['Pick up a withy and weave beside him', { set: ['b_wove', 'b_orrDone'], m: { t: 1 }, say: ["I pick up a withy and weave beside him. In front of one stake, behind the next. Neither of us hurries."] }]] };
const knot = f => f.b_woven || f.b_wove ? "I tie off the last withy round the stake. The knot is done before I look at it." : null;
place({ id: 'b_weir', areas: ['b_val', 'b_weir'], cam: FWR.cam(1.7, 8, -1.8), mood: 'stream', waveAt: GAPC,
  enter(api, first) { if (first) { api.set('b_arrivedW'); B.walkAt = G.t + (INSTANT ? 0.4 : 1.6); } },
  first: ["Downstream the water runs into a fence of stakes and woven willow, two arms that meet in a point.", "On the bank, where the water throws its light up, something long and stooped is standing very still."],
  update(dt, t, api) { const f = api.f; if (f.b_walkerDone && !f.b_orrMet && !G.choice) api.run({ set: 'b_orrMet', say: ["When I look straight at it, it is a heron's reflection, broken up by the ripples.", "Then a man is standing where it was, in the shallows, with his back to me, pushing a willow shoot between two stakes."] }); },
  things: {
    gap: { p: [GAPC[0], wy(GAPC[1]) + 0.2, GAPC[1]], r: 0.6, label: 'The hole in the near arm.', show: f => !!f.b_orrMet && !f.b_gap,
      with: n => n == 'the willow withies' ? { take: n, set: 'b_woven', sfx: [['cloth_1', 0.2, 0.7], ['wood_knock_1', 0.08, 1.3, 0.5]], say: "In front of one stake, behind the next. Then the other way. The water leans on it and it holds." }
        : n == 'the river stones' ? { take: n, set: 'b_stoned', sfx: [['arc_stone_1', 0.25, 0.7], ['b_plop_2', 0.2, 1, 0.4]], say: "I set the stones in the gap, big ones low, and chink the small ones in. Stone only has to sit there." } : null,
      use: (f, api) => api.has('the willow withies') ? { take: 'the willow withies', set: 'b_woven', sfx: [['cloth_1', 0.2, 0.7]], say: "In front of one stake, behind the next. Then the other way. The water leans on it and it holds." }
        : api.has('the river stones') ? { take: 'the river stones', set: 'b_stoned', sfx: [['arc_stone_1', 0.25, 0.7]], say: "I set the stones in the gap, big ones low, and chink the small ones in. Stone only has to sit there." }
        : { say: "A hole in the near arm of the weir, wide as my shoulders. The water leans on it and pours through." } },
    withies: { p: () => [B.withyAt[0], Y(...B.withyAt) + 1.0, B.withyAt[1]], r: 0.5, label: 'Withies on the willow.', show: f => !!f.b_orrMet && !f.b_gap && !api.has('the willow withies'), use: { give: 'the willow withies', sfx: [['cloth_1', 0.2, 1.3]], say: "Long willow shoots leaning on the willow, cut and waiting. They bend round my wrist and do not crack." } },
    rocks: { p: () => [B.rocksAt[0], Y(...B.rocksAt) + 0.2, B.rocksAt[1]], r: 0.5, label: 'Stones on the gravel.', show: f => !!f.b_orrMet && !f.b_gap && !api.has('the river stones'), use: { give: 'the river stones', sfx: [['arc_stone_1', 0.2, 1.1]], say: "Round stones from the gravel bar, heavy. Two at a time." } },
    stick: { p: () => [B.stickAt[0], Y(...B.stickAt) + 0.15, B.stickAt[1]], r: 0.5, label: 'A thick stick.', show: f => !!f.b_orrMet && !f.b_gap && !f.b_stickTried,
      use: { set: 'b_stickTried', sfx: [['wood_knock_1', 0.2, 0.6], ['splash_1', 0.1, 1.2, 0.4]], say: ["I wedge one thick stick across the gap. The water goes round it, both ends, and carries on as before.", "{note:it wants something that bends, or something that sits}"] } },
    post: { p: [OLDPOST[0], Y(...OLDPOST) + 1.0, OLDPOST[1]], r: 0.4, label: 'The oldest post.', use: { set: 'b_readPost', sfx: [['wood_knock_1', 0.08, 0.6]], say: ["The oldest post of the weir. Words are cut down the side of it, small, with a knife.", { l: "It's not the amount of inches you've got, it's how you use them." }, "Rain, I think it means. Or water. {note:or days}"] } },
    notch: { p: [OLDPOST[0] - 0.3, Y(...OLDPOST) + 0.6, OLDPOST[1] + 0.3], r: 0.35, label: 'A notched stick.', use: { set: 'l_notch', say: ["A long stick leaning on the post, notched all down one side. Each notch a flood, I think, and how high. Years of them.", "Somebody kept count. I do not know who he showed it to."] } },
    orrin: { p: () => [orr.g.position.x, orr.g.position.y + 1.4, orr.g.position.z], r: 0.5, label: 'The man in the water.', show: f => !!f.b_orrMet && (!f.b_gap || !!f.b_orrDone),
      use: f => ({ say: f.b_orrDone ? (f.shed_grievance ? "He lifts one hand from the water, the way you do to someone you will see at supper." : "He is weaving. He does not look up.") : "His back. Wet to the knee. He has been at this a long time, and he is not hurrying." }) }
  },
  puzzles: [{ id: 'b_gap', when: f => !!f.b_orrMet, need: 'mend the weir', why: 'there is a hole in the near arm. the fish go straight through', solved: f => f.b_woven || f.b_stoned, nudge: ['gap', 'withies', 'rocks'],
    clue: "{note:willow bends and weaves. stone only has to sit there}", answer: "Weave the withies through the stakes. Or set stones in the gap.",
    done: (f, api) => ({ say: [f.b_woven ? knot(f) : null], do: api => api.after(INSTANT ? 0.3 : 3, () => { api.set('b_orrQ'); gesture(orr, 'chin', 2.2); api.after(INSTANT ? 0.2 : 1.4, () => { gesture(orr, 'chop'); choose(orrPage); }); }) }) }],
  exits: [{ id: 'down', to: 'b_basket', p: [POINT[0] - 2, wy(POINT[1]) + 0.8, POINT[1] - 1.5], dir: 'right', label: 'Down to the basket', show: f => !!f.b_orrDone }]
});
orrPage.choices[2][1].do = api => api.after(INSTANT ? 0.2 : 3, () => { if (!api.f.b_woven) say(knot(api.f), true); });
/* ---- 7. the basket below the weir */
const fishPage = { say: ["Small fish, bright as tin, flipping. And one old fish, dark and thick and slow, who does not flip at all."],
  choices: [['Let the old one go', { set: ['fishLeft', 'b_fishOld'], m: { sh: 1 }, sfx: [['b_splash_2', 0.3, 0.8]], say: ["I lower her into the slow water and open my hands. She hangs there a breath, deciding, and then is only a shadow, and then not even that.", "{note:the old ones carry the most eggs}"] }],
    ['Keep her', { set: ['fishKept', 'b_fishOld'], m: { sh: -1 }, say: ["I keep her. She is heavy, and she will feed us for days.", "{note:somebody will know how to keep her}"] }]] };
const bloodPage = { say: f => [api.two("Blood to the wrist. I want it off me.", "Blood to the wrist. It is warm. It was a fish a moment ago.")],
  choices: [['Clean them myself', { set: ['b_bloodSelf', 'b_bloodDone'], m: { ta: 1 }, say: ["I open them at the water's edge the way my hands seem to know, and rinse them, and the stream takes the rest away, downstream, to whoever wants it."] }],
    ['Watch his hands first', { set: ['b_bloodWatched', 'b_bloodDone', 'b_watch'], m: { t: 1, ta: 1 }, say: ["Orrin cleans one, slowly, so I can see. One cut, his thumb along the inside, a rinse. Nothing wasted, nothing hurried.", "Then I do mine the same way."] }],
    ['Cook them whole', { set: ['b_fishWhole', 'b_bloodDone'], say: ["I leave them whole, for the fire, and wash my hands in the stream until they are cold."] }]] };
fishPage.choices.forEach(([, a]) => { a.do = api => api.after(INSTANT ? 0.3 : 3, () => choose(bloodPage)); });
bloodPage.choices.forEach(([, a]) => { a.do = api => api.after(INSTANT ? 0.3 : 3, () => api.run({ set: 'b_fishDone', give: 'the fish in dock leaves', say: ["I take two for tonight and two to carry. There were more. My hands stop on their own, and I let them.", "I wrap them in dock leaves."] })); });
place({ id: 'b_basket', areas: ['b_val', 'b_weir'], cam: FBK.cam(1.6, 5, -0.9), mood: 'b_late', moodSecs: 8, waveAt: SEAM,
  first: ["Below the weir the water goes on, fast in the middle, slow at the edges. Orrin's basket is on the bank, a woven cone with its mouth open.", "{note:where would a fish wait?}"],
  update(dt, t, api) { const f = api.f; if (f.b_sat && !f.b_set && !G.choice && G.idle > (INSTANT ? 1.2 : 6)) api.run({ set: ['b_holdSit', 'b_holdAt'], say: "If I sit still long enough, the shapes show: dark, all facing upstream, holding on the line where the fast water runs beside the slow." }); },
  things: {
    basket: { p: () => [B.basket.position.x, B.basket.position.y + 0.1, B.basket.position.z], r: 0.5, label: "Orrin's basket.", obj: () => B.basket, show: f => !f.b_lifted,
      use: f => f.b_set ? { set: 'b_lifted', sfx: [['b_splash_2', 0.3, 1], ['splash_1', 0.15, 1.3, 0.3]], do: api => api.after(INSTANT ? 0.3 : 2, () => choose(fishPage)), say: "I lift the basket out, streaming." }
        : f.b_holdAt ? { set: 'b_set', sfx: [['splash_1', 0.2, 0.9]], say: "I set the basket on the seam, mouth upstream, and weight it with a stone." } : { say: "A woven cone, mouth open, waiting to be put somewhere. {note:but where}" } },
    seam: { p: () => [SEAM[0], wy(SEAM[1]) + 0.05, SEAM[1]], r: 0.8, label: 'Where fast water meets slow.', obj: () => B.seam, puff: 'pale', show: f => !f.b_set,
      use: { set: ['b_holdSeam', 'b_holdAt'], say: "A seam in the water, where the fast runs beside the slow. Something waiting there could rest and still have its food brought to it." } },
    prints: { p: () => [HPRINT[0] + 0.8, Y(...HPRINT) + 0.05, HPRINT[1]], r: 0.5, label: 'Prints in the mud.', puff: 'dust', show: f => !f.b_set,
      use: { set: ['b_holdPrints', 'b_holdAt'], say: "Long-toed prints in the mud, three toes forward. A heron walked in here, to just where the water changes. She already did the looking." } },
    fast: { p: () => [FAST[0], wy(FAST[1]) + 0.05, FAST[1]], r: 0.8, label: 'The fast water.', puff: 'pale', show: f => !f.b_set,
      use: { set: 'b_fastTried', sfx: [['splash_1', 0.2]], say: ["I put my hands into the fast water. Nothing. Nothing would wait here. It would be carried off.", "{note:nothing holds in the fast}"] } },
    bank: { p: FBK.at(-0.6, 1.0, 0.3), r: 0.5, label: 'The bank.', show: f => !f.b_set && !f.b_sat, use: { set: 'b_sat', say: "I sit on the bank and watch the water and do nothing else." } },
    orrinB: { p: () => [orr.g.position.x, orr.g.position.y + 0.9, orr.g.position.z], r: 0.5, label: 'Orrin.', use: { say: "He crouches at the edge with his sleeves up. Wet to the elbow now, as well as the knee." } }
  },
  puzzles: [{ id: 'b_hold', need: 'find where the fish wait', why: 'the basket is no use in the wrong water', solved: f => f.b_set, nudge: f => f.b_holdAt ? ['basket'] : ['seam', 'prints', 'bank'],
    clue: "{note:fish wait where the food comes to them and the water does not}", answer: "On the seam where fast water runs beside slow. Then set the basket there." }],
  exits: [{ id: 'pool', to: 'b_pool', p: FBK.at(2.5, 6, 0.6), dir: 'right', label: 'Down to the pool', show: f => !!f.b_fishDone }]
});
/* ---- 8. dusk, by the pool */
const poolPage = { say: f => ["Fish on two green sticks over his coals, the fat spitting. We eat with our fingers. Nobody says anything wise.", f.b_fishWhole ? "Bitter at the middle. I eat round it." : null, "{note:fish on a stick. somebody burned theirs once, and everybody laughed. I cannot see who}"],
  choices: [['Leave one on the flat stone by his place', { set: ['b_stoneFish', 'b_poolDone'], m: { sh: 1 }, say: ["I lay one fish on the flat stone by his place. He looks at it, and at me, and leaves it there."] }],
    ['Give one to the fox', { set: ['b_foxFish', 'b_poolDone'], m: { sh: 1 }, say: ["I toss one, gently, short of her. She looks at it a long time. Then it is gone, and she is a little closer."] }, f => !!f.foxFed],
    ['Eat both', { set: ['b_ateBoth', 'b_poolDone'], say: ["I eat both. I was hungrier than I knew."] }]] };
place({ id: 'b_pool', areas: ['b_val', 'b_pool'], cam: FPL.cam(1.3, 6, -0.5), mood: 'dusk', moodSecs: 14, waveAt: HERON,
  enter(api, first) { if (first) api.set('b_dusk'); },
  first: f => ["A flat rock by the pool. The light is going gold, then grey. His fire is going on the gravel.", f.foxStay ? "Far across the water, at the edge of the willows, a red shape. Once. Then not." : null],
  update(dt, t, api) { const f = api.f; if (f.b_sitPool && !f.heronIn && !herT && !f.heronCome && G.idle > (INSTANT ? 1.2 : 5)) { api.set('heronCome'); herT = { ph: 'in', t: 0 }; api.sfx('b_heron_1', 0.2, 1); api.run({ say: "A heron. Grey as the water, tall as a child. She looks at the pool the way he does." }); } },
  things: {
    rock: { p: FPL.at(-1.0, 0.9, 0.2), r: 0.5, label: 'The flat rock.', show: f => !f.b_sitPool, use: { set: 'b_sitPool', say: "I sit on the flat rock and keep still." } },
    heron: { p: () => [her.position.x, her.position.y + 0.8, her.position.z], r: 0.5, label: 'The heron.', show: f => !!f.heronIn && !f.heronUp,
      use: (f, api) => api.band() == 'fear' ? { set: 'heronUp', do: () => { herT = { ph: 'up', t: 0 }; api.sfx('b_heron_1', 0.3, 1); }, say: "At my first move she lifts off, rough as a gate, and goes north along the stream." }
        : { set: 'heronStay', say: "For a while the pool has two of us looking at it, and she is much better at it." } },
    fire: { p: [FIRE2[0], Y(...FIRE2) + 0.4, FIRE2[1]], r: 0.5, label: 'His fire.', show: f => !f.b_pool, use: (f, api) => api.has('the fish in dock leaves') ? { take: 'the fish in dock leaves', set: ['b_pool', 'b_eating'], sfx: [['fire_catch_1', 0.15, 1.3]], do: api => { ateOnce(api); api.after(INSTANT ? 0.3 : 2, () => choose(poolPage)); } } : { say: "A fire the size of a hat, on the gravel. He keeps it small." } },
    orrinP: { p: () => [orr.g.position.x, orr.g.position.y + 1.0, orr.g.position.z], r: 0.5, label: 'Orrin, by his fire.', use: f => ({ say: f.b_pool ? "He eats slowly, looking at the water." : "He has the fire going and two green sticks cut. He looks at the fish I am carrying, and then at the sticks." }) },
    pool: { p: [HERON[0] - 1, wy(HERON[1]) + 0.1, HERON[1] + 1], r: 1.2, label: 'The pool.', use: { say: "Deep, slow, the colour of the sky going out. Something rises, and the rings go out to the edges." } }
  },
  puzzles: [{ id: 'b_supper', need: 'cook the fish', why: 'the light is going. he has the fire going', solved: f => !!f.b_poolDone, nudge: ['fire'], quiet: true, clue: "{note:the fire is lit. the sticks are cut}", answer: "Take the fish to his fire." }],
  exits: [{ id: 'night', to: 'b_night', p: FPL.at(-1.2, 2.2, 0.5), dir: 'down', label: 'Night', show: f => !!f.b_poolDone }]
});
/* ---- 9. night */
const sleepPage = { say: f => ["The fire is low. He has gone to his lean-to without a word, and left the door side open.", "Where do I lie down?"],
  choices: [['Under the willow', { set: ['b_sleptWillow', 'b_bed'], say: "The willow lets the stars through in pieces. The water talks all night.", do: api => nightOver(api, "{note:a dream} A whole table of voices, all talking at once, and a laugh I nearly know.") }],
    ['In his lean-to', { set: ['b_sleptLean', 'b_bed'], m: { t: 1 }, say: "I lie down on the rushes at the open side. He is already asleep, or pretending.", do: api => nightOver(api, "{note:a dream} The round house, whole, with smoke going straight up from it into a still sky.") }]] };
function nightOver(api, dream) { if (api.band() == 'fear') api.after(INSTANT ? 0.2 : 2, () => api.think('What if he is gone in the morning.')); api.after(INSTANT ? 0.5 : 5, () => api.veil(() => { api.set('b_dawnD'); jump('b_dawn'); }, dream, INSTANT ? 0.2 : 4)); }
place({ id: 'b_night', areas: ['b_val', 'b_pool'], cam: FNT.cam(1.3, 4, 0.3), mood: 'night', moodSecs: 14, waveAt: FIRE2,
  enter(api, first) { api.set('dark'); if (!api.f.b_bed) api.after(INSTANT ? 0.4 : 5, () => { if (!api.f.b_bed && !G.choice && G.scene == 'b_night') choose(sleepPage); }); },
  first: ["Night comes up the valley out of the water."],
  things: {
    fireN: { p: [FIRE2[0], Y(...FIRE2) + 0.35, FIRE2[1]], r: 0.5, label: 'The fire.', use: { say: "Low, and steady. The stones round it tick as they cool." } },
    lean: { p: [ORR.lean[0], Y(...ORR.lean) + 0.9, ORR.lean[1]], r: 0.9, label: 'His lean-to.', use: { say: "Poles and bark and boughs, and a bed of rushes. Built by somebody who meant to stay." } },
    stars: { p: FNT.at(0, -20, 14), r: 4, label: 'The sky.', use: { say: "Stars, thick as the gravel, and the water under them saying the same thing it has said all day." } }
  }
});
/* ---- 10. first light */
const dawnSay = f => ["I can see the bottom. Every stone of it, and the fish hanging over the stones like thoughts I am not having.",
  "My hands are cracked like a creek bed, and not hurting.",
  f.b_milkWarm ? "The milk in the jar has thickened. It has gone sour. It does not smell bad. It smells like something starting." : f.b_milkCold ? "The milk in the jar is still sweet, cold from the stream." : null,
  f.b_stoneFish ? "The fish on the flat stone is gone. Round the stone, three-toed prints in the mud. A heron's. Or something else's." : null,
  f.foxFed ? "The fox is curled at the edge of the willows, nose to tail." : null,
  f.shed_grievance || api.band() == 'open' ? "Upstream, at the weir, Orrin is already in the water. He lifts one hand, the way you lift it to someone you will see at supper." : "Upstream I can hear him at the weir, still telling it, chopping at the water."];
place({ id: 'b_dawn', areas: ['b_val', 'b_pool', 'b_weir'], cam: FDW.cam(1.5, 4, -1.3), mood: 'dawn', moodSecs: 0.3, waveAt: [sx(-115), 0, -115],
  enter(api, first) { api.set('dark', 0); if (!api.f.b_dawnSaid) { api.set('b_dawnSaid'); say(dawnSay(api.f)); api.sfx('bird_robin_1', 0.2); api.sfx('bird_blackbird_2', 0.16, 1, 0.7); } },
  things: {
    bottom: { p: [sx(-115), wy(-115) - 0.2, -115], r: 1.4, label: 'The water.', show: f => !f.b_end,
      use: { set: 'b_end', do: api => api.swell(0.05, 6), say: ["The shine is still there. I am looking through it. It was a window the whole time, and I was admiring the glass.",
        () => api.after(INSTANT ? 0.3 : 5, () => api.card('The pen and the stream', 'Chapter two ends here, at first light by the water. Somebody is already at work upstream. I could stay.'))] } },
    stoneD: { p: [FLATST[0], Y(...FLATST) + 0.2, FLATST[1]], r: 0.4, label: 'The flat stone.', use: f => ({ say: f.b_stoneFish ? "Bare. Three-toed prints all round it, pressed deep, going away toward the water." : "A flat stone by where he sits. Nothing on it but dew." }) },
    orrinD: { p: () => [orr.g.position.x, orr.g.position.y + 1.4, orr.g.position.z], r: 0.6, label: 'Upstream.', use: f => ({ say: f.shed_grievance || api.band() == 'open' ? "He has gone back to the weir. He does not need to look round to know I am here." : "His hand chops at the water. Whoever he is telling, it is not me." }) }
  }
});

/* ---- the loud mind of chapter two */
const minds = {
  fear: ['They are watching me.', 'What does she want from me.', 'What if they send me away.', { s: 'The water is too loud.', when: f => !!f.b_ford }, 'What if this is all there is.'],
  wary: ['Who latched it the first time?', 'Why do my hands know this?', 'What happened, out there?', { s: 'Why does nobody say anything?', when: f => !!f.b_tamDone }, { s: 'Who was he right about?', when: f => !!f.b_orrMet }],
  open: ['Warm.', 'Still here.', { s: 'Water.', when: f => !!f.b_ford }, 'The goats again. Good.']
};
export const chapter2 = { first: 'b_slope', minds, build };
