/* chapter one, as places: the woods and the ridge (homestead/world3d/regions/a_woods.js, DESIGN.md "Puzzle first").
   Eleven framed views, each with a small puzzle of two or three answers: out of the hollow under the roots; the wood and
   the carved hand; the child's cairn; something dry after rain; a heart for the tinder; where the doe went on; the gate
   latched twice; the old ring (dry wood, the hidden drill, the wind); kneeling with my back to the wind, the fire; the
   three woods and the night; first light. The words are the 3D game's own, a journal as it is written, first person,
   present tense. The people who lived here are only echoes (ghosts.js): they show, they never speak.
   How I see (meters.js) moves with the night's choices: the slow wood, keeping still for the fox, answering her, the
   open sky; a wall of smoke moves it the other way. By first light a fearful night and a trusting one look different. */
import { THREE, RM, clamp, sm, rr, rnd } from '../world3d/core/base.js';
import { U, scene as SCN, camera, Q, renderer } from '../world3d/core/gfx.js';
import { hgt, pathX } from '../world3d/world/land.js';
import { FX, FZ, MAP } from '../world3d/world/map.js';
import { MOODS } from '../world3d/world/sky.js';
import { Builder, M, cyl, ball, shade2, vary, painted, paintMat, made, INK, INKTHIN, LEAFINK } from '../world3d/world/paint.js';
import { cairn, handMark, stoneC } from '../world3d/world/props.js';
import { tree, pine, FINE, box, log } from './forms.js';
import { makeFire } from '../world3d/world/fire.js';
import { glowSlot } from '../world3d/core/feedback.js';
import { place, item, recipe, area, AREAS, world, api, G, say, choose, jump, INSTANT, teach, journalBusy, aimAt } from './engine.js';
import { ghost } from './ghosts.js';
import { doe, fox as foxShape, goat as goatShape, alive } from './animals.js';

const Y = hgt, P = Math.PI;
/* a place's own frame: (r, f) metres to the right of and ahead of where I stand, heading (hx, hz) */
function frameAt(ox, oz, hx, hz) { const l = Math.hypot(hx, hz), fx = hx / l, fz = hz / l, rx = -fz, rz = fx;
  const F = { ox, oz, fx, fz, rx, rz, L: (r, f) => [ox + r * rx + f * fx, oz + r * rz + f * fz], at: (r, f, y = 0) => { const [x, z] = F.L(r, f); return [x, Y(x, z) + y, z]; },
    face: () => Math.atan2(-fx, -fz), cam: (h, f, y, zoom) => ({ pos: F.at(0, 0, h), look: F.at(0, f, y), zoom }) }; return F; }
const WIND = [0.8, 0.6];
/* the moods between the afternoon and the night, mixed from the 3D game's own */
function mix(a, b, k, name) { const A = MOODS[a], B = MOODS[b], o = {}; for (const key in A) { const x = A[key]; o[key] = x.isColor ? x.clone().lerp(B[key], k) : x.isVector3 ? x.clone().lerp(B[key], k).normalize() : x + (B[key] - x) * k; } MOODS[name] = o; }
mix('ridge', 'dusk', 0.45, 'late'); mix('dusk', 'night', 0.3, 'dusk2'); mix('dusk', 'night', 0.55, 'dusk3'); mix('woods', 'dusk', 0.25, 'under');

/* ---- the places, where they stand on the 3D game's land */
const WAKE = { x: MAP.wake[0], z: MAP.wake[1] };
const FH = frameAt(WAKE.x, WAKE.z + 0.15, 0, -1);                                 /* the hollow: facing out, north */
const CARVE = { x: 1.15, z: 36.6 };
const FW = frameAt(-1.3, 41.4, CARVE.x + 1.3, CARVE.z - 41.4);                   /* the wood: toward the carved tree */
const FC = frameAt(5.0, 26.7, -0.42, -0.91);                                      /* the cairn, the valley beyond */
const FP = frameAt(pathX(19.8) - 1.0, 20.6, 0.85, -0.5);                          /* the lone pine, the wooded hill behind */
const FS = frameAt(pathX(17.6) + 0.27, 16.72, -0.9, -0.46);                       /* the seep, the valley at its back (clear of the lone pine behind) */
const FR = frameAt(pathX(7.5) + 0.5, 7.6, -0.1, -1);                               /* the bare rock, the trail north */
const FG = frameAt(pathX(-4.6) + 0.45, -4.6, 0.04, -1);                            /* the hedge and its gate */
const RING = { x: FX, z: FZ };
const FRG = frameAt(FX + 4.7 * 0.98, FZ + 4.7 * 0.2, -0.98, -0.2);              /* the old ring, the sun going down behind it */
const UP = { x: FX - WIND[0] * 2.6, z: FZ - WIND[1] * 2.6 }, SEAT = { x: FX - WIND[0] * 2.75, z: FZ - WIND[1] * 2.75 };
const FK = frameAt(UP.x, UP.z, WIND[0], WIND[1]);                                  /* kneeling, back to the wind */
const FN = frameAt(SEAT.x, SEAT.z, 0.71, 0.705);                                  /* the seat, at night */
const PEN = { x: MAP.pen[0], z: MAP.pen[1] };
const BED = { x: FX + 1.14, z: FZ - 1.52 }, NAP = { x: FX - 3.6, z: FZ + 1.4 };
const FD = frameAt(BED.x, BED.z, PEN.x - BED.x, PEN.z - BED.z);                  /* first light, by the ring */
const FD2 = frameAt(NAP.x, NAP.z, PEN.x - NAP.x + 2, PEN.z - NAP.z);              /* first light, under the pines */

/* the way I came: a point a few metres back toward the place before, where the way back is tapped */
function backTo(F, G0) { const dx = G0.ox - F.ox, dz = G0.oz - F.oz, l = Math.hypot(dx, dz), d = Math.min(4.5, l * 0.6), x = F.ox + dx / l * d, z = F.oz + dz / l * d; return [x, Y(x, z) + 0.9, z]; }
const facing = (p, a = 0.9) => Math.abs(aimAt(p).yaw) < a;
/* where the world must stay clear, so nothing grows in front of a view */
const VIEWS = [[FH, 6, 0.5], [FW, 16, 0.16], [FC, 30, 0.42], [FP, 14, 0.45], [FS, 40, 0.45], [FR, 26, 0.36], [FG, 18, 0.4], [FRG, 26, 0.42], [FK, 14, 0.5], [FN, 14, 0.5], [FD, 42, 0.26], [FD2, 42, 0.24]];
const clearOf = (x, z, pad = 0.8) => !VIEWS.some(([F, far, w]) => { const dx = x - F.ox, dz = z - F.oz, f = dx * F.fx + dz * F.fz, r = dx * F.rx + dz * F.rz; return f > -1.2 && f < far && Math.abs(r) < Math.max(0, f) * w + pad + 0.6; });

/* ---- builders: one painted mesh and its ink for each area of the land, and one far mesh with no ink */
const BX = {}, WMAT = paintMat({ moss: true });             /* the land's paint: stones cut in facets, mossed on top (sheen.js) */
const B = name => BX[name] || (BX[name] = { s: new Builder(), l: new Builder(), cols: [] });
const into = name => ({ into: { solid: B(name).s, leaf: B(name).l, cols: B(name).cols } });
const A = {};
function bake(name, ink = true) {
  const b = BX[name]; if (!b) return; for (let i = 0; i < b.l.o.length; i++) b.l.o[i] *= LEAFINK;
  for (const k of ['p', 'n', 'c', 'o', 's', 'l']) { const a = b.s[k], c = b.l[k]; for (let i = 0; i < c.length; i++) a.push(c[i]); }
  if (!b.s.p.length) return; const m = painted(b.s.build(), ink ? INK : null, WMAT); m.frustumCulled = false; (AREAS[name] || SCN).add(m); return m;
}
/* a thing that can glow under the finger: its own paint */
const thing = (name, fill, at, ink = INKTHIN, glow = 0) => { const mat = paintMat({ glow, moss: true }); const m = made(fill, ink, mat); m.position.set(at[0], at[1], at[2]); m.userData.glow0 = glow; AREAS[name].add(m); return m; };
const scatter = (n, gap, pickP, ok) => { const pts = []; for (let i = 0; pts.length < n && i < n * 40; i++) { const [x, z] = pickP(); if (!ok(x, z) || pts.some(p => Math.hypot(p[0] - x, p[1] - z) < gap)) continue; pts.push([x, z]); } return pts; };

/* ---- what I can hold, drawn small for the strip */
const svg = b => `<svg viewBox="0 0 48 48">${b}</svg>`;
item('the small stone', { spare: 1, icon: svg('<ellipse cx="24" cy="27" rx="15" ry="8" fill="#a9a08c" stroke="#3a2430" stroke-width="1.6"/><ellipse cx="21" cy="24" rx="8" ry="2.6" fill="#d8d2c4" opacity=".8"/>'), look: "The flat stone. Warm on one side, cold on the other." });
item('the painted pebble', { spare: 1, icon: svg('<ellipse cx="24" cy="26" rx="11" ry="8" fill="#c9742e" stroke="#3a2430" stroke-width="1.6"/><circle cx="20" cy="24" r="1.8" fill="#fbf4e2"/><circle cx="26" cy="27" r="1.4" fill="#fbf4e2"/><circle cx="29" cy="23" r="1.1" fill="#fbf4e2"/>'), look: "Orange, with three pale dots. Somebody small took a long time over it." });
item('the dry grass', { icon: svg('<g stroke="#dccb92" stroke-width="2.2" stroke-linecap="round"><path d="M14 36L22 12"/><path d="M18 37L26 10"/><path d="M22 37L30 13"/><path d="M26 37L35 15"/><path d="M16 36L16 14" stroke="#cdb488"/><path d="M30 37L24 13" stroke="#cdb488"/></g><path d="M13 33h22" stroke="#8a6a46" stroke-width="2.4" stroke-linecap="round"/>'), look: "Last year's grass. It snaps." });
item('the old nest', { icon: svg('<path d="M9 22q15 20 30 0z" fill="#9a8458" stroke="#3a2430" stroke-width="1.6"/><ellipse cx="24" cy="22" rx="15" ry="4" fill="#ece2cc" stroke="#3a2430" stroke-width="1.2"/>'), look: "Grass and moss and down, woven tight. Dry as paper." });
item('the cattail fluff', { icon: svg('<g fill="#efe8d8" stroke="#b9ae98" stroke-width="1"><circle cx="18" cy="26" r="7"/><circle cx="28" cy="22" r="8"/><circle cx="30" cy="31" r="6"/></g>'), look: "Soft as smoke. It takes a spark, if anything does." });
item('the tinder nest', { icon: svg('<path d="M9 24q15 18 30 0z" fill="#d8c48a" stroke="#3a2430" stroke-width="1.6"/><ellipse cx="24" cy="23" rx="15" ry="5" fill="#eadfb8" stroke="#3a2430" stroke-width="1.2"/><circle cx="24" cy="22" r="4.5" fill="#fbf4e2"/>'), look: "A nest with a soft white heart. Warm from my skin." });
item('the dry wood', { icon: svg('<g stroke="#3a2430" stroke-width="1.4"><rect x="8" y="18" width="32" height="6" rx="3" fill="#c9c2b6" transform="rotate(-14 24 21)"/><rect x="9" y="26" width="30" height="5" rx="2.5" fill="#b3aca0" transform="rotate(8 24 28)"/></g>'), look: "Grey wood with no bark. It rings when I knock it." });
item('the hand drill', { icon: svg('<rect x="8" y="30" width="30" height="7" rx="2" fill="#b89a6a" stroke="#3a2430" stroke-width="1.4"/><circle cx="30" cy="33" r="2" fill="#241a1c"/><path d="M30 31L22 6" stroke="#c9b48a" stroke-width="3" stroke-linecap="round"/><path d="M30 31L22 6" stroke="#3a2430" stroke-width=".8" opacity=".5"/>'), look: "A straight stalk, and a small board with a black notch burned into its edge." });
recipe(['the dry grass', 'the old nest'], ['the cattail fluff'], 'the tinder nest', { set: 'nest', sfx: [['cloth_1', 0.3, 0.9]],
  say: ["I fold the fluff into the dry, a soft heart inside it.", "I put it inside my shirt, against my skin, where the wet cannot get it."] });

/* ---- the fire: how big, how fast, how much smoke; what each wood does (regions/a_woods.js) */
const BURN = {
  punky: k => k < 1 ? [0.55, 0.6, 0] : k < 10 ? [0.2, 0.5, 0.95 * sm(1, 2.5, k)] : [0.42, 0.25, 0.95 * sm(16, 10, k)],
  pine: k => k < 4.5 ? [1.45, 1.8, 0.25] : [0.38, 0.35, 0.1 * sm(9, 5, k)],
  apple: k => k < 3.5 ? [0.45, 0.4, 0.15] : [0.95, 0.12, 0],
  nApple: () => [0.7, 0.2, 0], nPunky: k => [0.28, 0.5, 0.9 * sm(0, 3, k)], nPine: k => k < 22 ? [1.75, 0.9, 0.25] : [0.2, 0.12, 0.05]
};
const FIRE = { grow: 0, want: null, rate: 0, smokeX: 0, burn: null, litAt: 0, breathAt: 0, breathed: false, gust: 0 };
function burn(kind) { FIRE.burn = { kind, t: 0 };
  if (/unky/.test(kind)) { api.sfx('blow_1', 0.18, 0.55, 0.9); api.sfx('crumble_1', 0.12, 0.7, 0.4); }
  if (/ine/.test(kind)) { api.sfx('fire_catch_1', 0.42, 1.1, 0.8); [1.3, 1.9, 2.4].forEach(d => api.sfx('wood_knock_1', 0.08, 2.6, d)); api.buzz([10, 40, 14]); }
  if (/pple/.test(kind)) { api.sfx('wood_knock_1', 0.18, 0.62); api.sfx('wood_knock_1', 0.1, 0.62, 0.35); } }

let fire, smoke, farSmoke, fox, deer, darkShell, shaftMat;
const GL = {};
const anim = {};
const goats = [];
const WD = {};

function build() {
  FINE.at = [FH, FW, FC, FP, FS, FR, FG, FRG, FK, FN, FD, FD2].map(F => [F.ox, F.oz]);           /* trees near where I stand are drawn in full (forms.js) */
  ['far', 'woods', 'east', 'hollow', 'wood', 'ridge', 'hedge', 'ring', 'pen'].forEach(n => area(n));
  AREAS.far.userData.always = true;
  const away = (x, z, o, r) => Math.hypot(x - o.x, z - o.z) > r;

  /* ---- trees: the woods I wake in, the wooded hill to the east, and many far off */
  tree(CARVE.x, CARVE.z, 1.3, { fine: true, straight: true, tr: 0.3, ...into('wood') });
  scatter(46, 3.2, () => [rr(-22, 26), rr(28, 62)], (x, z) => clearOf(x, z) && away(x, z, WAKE, 3.4) && away(x, z, CARVE, 2.6) && Math.abs(x - (pathX(26) + (z - 26) * -0.256)) > 2.2)
    .forEach(([x, z], i) => i % 3 == 1 ? pine(x, z, rr(0.85, 1.25), into('woods')) : tree(x, z, rr(0.95, 1.4), into('woods')));
  [[-4.8, 37.8, 1.2], [3.6, 38.6, 1.1], [-3.2, 33.4, 1.25], [4.4, 32.2, 1.0], [-0.8, 46.6, 1.1], [2.2, 44.2, 1.2]].forEach(([x, z, s], i) => (i % 2 ? pine : tree)(x, z, s, into('woods')));
  scatter(58, 3.6, () => { const z = rr(-74, 27.5); return [pathX(z) + rr(8.5, 44), z]; }, (x, z) => clearOf(x, z) && away(x, z, RING, 9) && away(x, z, PEN, 8))
    .forEach(([x, z], i) => i % 5 < 2 ? pine(x, z, rr(0.9, 1.3), into('east')) : tree(x, z, rr(1, 1.5), into('east')));
  scatter(110, 5, () => { const z = rr(-190, 110); return [pathX(z) - rr(18, 125), z]; }, (x, z) => Math.abs(x - (pathX(z) - 78 + 7 * Math.sin(z * 0.045))) > 5).forEach(([x, z], i) => i % 3 ? pine(x, z, rr(1, 1.7), { far: true, ...into('far') }) : tree(x, z, rr(1.2, 2), { far: true, ...into('far') }));
  scatter(40, 6, () => { const z = rr(-150, 100); return [pathX(z) + rr(46, 120), z]; }, () => true).forEach(([x, z], i) => i % 2 ? pine(x, z, rr(1.2, 1.8), { far: true, ...into('far') }) : tree(x, z, rr(1.3, 2), { far: true, ...into('far') }));
  scatter(22, 6, () => [rr(-60, 70), rr(64, 120)], () => true).forEach(([x, z], i) => i % 2 ? pine(x, z, rr(1.2, 1.8), { far: true, ...into('far') }) : tree(x, z, rr(1.3, 2), { far: true, ...into('far') }));

  buildHollow(); buildWood(); buildRidge(); buildHedge(); buildRing(); buildPen(); buildAround();
  ['far', 'woods', 'east', 'hollow', 'wood', 'ridge', 'hedge', 'ring', 'pen'].forEach(n => bake(n, n != 'far'));
  buildBirds();
  world.update.push(update);
}

/* ---- the hollow under the roots: the root plate leans over me, roots and leaves make a low roof, a dead branch lies
   across where the light leaks in, and a drift of leaves banks the side where a bird is heard */
const BOUGH = FH.at(0.25, 1.75), DRIFT = FH.at(-0.42, 1.2);
function buildHollow() {
  const S = B('hollow').s, y = Y(WAKE.x, WAKE.z), earth = shade2('#2a1f17', '#4a3626', y, y + 2.6), root = vary('#5a4232', 0.12), leafD = vary('#6e5034', 0.14);
  const RP = { x: WAKE.x - 0.1, z: WAKE.z + 1.5 };
  S.add(cyl(1.75, 1.75, 0.45, 12), M(RP.x, y + 1.3, RP.z, P / 2 - 0.42, 0, 0), earth, { round: true });
  S.add(cyl(0.3, 0.38, 7.2, 8), M(RP.x - 0.3, y + 0.42, RP.z + 3.7, P / 2 - 0.05, 0, 0.04), shade2('#4a382c', '#7a6450', y, y + 0.7));
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = rr(0.8, 1.7), l = rr(0.4, 1.1);
    S.add(cyl(0.012, 0.045, l, 4), M(RP.x + Math.cos(a) * r, y + 1.3 + Math.sin(a) * r * 0.91, RP.z - 0.25 - Math.sin(a) * r * 0.41 - l * 0.3, rr(-1.3, -0.6), rnd() * 6, rr(-0.5, 0.5)), root); }
  /* the roof: roots from the plate behind me arch over my head and down to the ground at either side; one arches across the front */
  for (let i = 0; i < 14; i++) { const sd = i % 2 ? 1 : -1, a = [WAKE.x + rr(-0.7, 0.7), y + rr(1.7, 2.1), WAKE.z + rr(0.6, 1.1)], c = [WAKE.x + sd * rr(1.05, 1.5), y - 0.05, WAKE.z + rr(-0.9, 0.7)], m = [(a[0] + c[0]) / 2 + sd * 0.35, (a[1] + c[1]) / 2 + 0.35, (a[2] + c[2]) / 2];
    seg(S, a, m, 0.05, 0.035, root); seg(S, m, c, 0.035, 0.02, root);
    for (const k of [0.3, 0.6, 0.85]) { const q = k < 0.5 ? lerp3(a, m, k * 2) : lerp3(m, c, (k - 0.5) * 2); S.add(ball(1, 1), M(q[0], q[1] + 0.03, q[2], rr(-0.4, 0.4), rnd() * 6, rr(-0.4, 0.4), rr(0.16, 0.24), 0.05, rr(0.14, 0.2)), leafD, { round: true }); } }
  { const L0 = [WAKE.x - 1.3, y - 0.05, WAKE.z - 0.85], L1 = [WAKE.x - 0.5, y + 1.55, WAKE.z - 0.95], L2 = [WAKE.x + 0.6, y + 1.6, WAKE.z - 0.9], L3 = [WAKE.x + 1.35, y - 0.05, WAKE.z - 0.8];
    seg(S, L0, L1, 0.06, 0.05, root); seg(S, L1, L2, 0.05, 0.05, root); seg(S, L2, L3, 0.05, 0.06, root);
    for (let k = 0; k < 6; k++) { const q = lerp3(L1, L2, k / 5); S.add(ball(1, 1), M(q[0], q[1] + 0.06, q[2] + rr(0, 0.25), rr(-0.3, 0.3), rnd() * 6, 0, rr(0.2, 0.28), 0.07, rr(0.18, 0.26)), leafD, { round: true }); }
    for (let k = 0; k < 10; k++) { const sd = k % 2 ? 1 : -1, x = WAKE.x + sd * rr(1.0, 1.4), z = WAKE.z + rr(-0.9, 0.8); S.add(ball(1, 1), M(x, y + rr(0.2, 1.2), z, rr(-0.5, 0.5), rnd() * 6, sd * 1.1, rr(0.18, 0.26), 0.06, rr(0.18, 0.26)), leafD, { round: true }); } }
  S.add(ball(1, 1), M(WAKE.x + 1.35, y + 0.25, WAKE.z + 0.2, 0, 0.3, 0, 0.7, 0.75, 1.5), earth, { round: true });
  S.add(ball(1, 1), M(WAKE.x - 1.45, y + 0.2, WAKE.z + 0.1, 0, 0.3, 0, 0.6, 0.6, 1.4), earth, { round: true });
  for (let i = 0; i < 12; i++) { const a = rnd() * 6.283, r = rr(0.3, 1.1); S.add(ball(1, 1), M(WAKE.x + Math.cos(a) * r, y - 0.01, WAKE.z - 0.3 + Math.sin(a) * r * 0.8, 0, rnd() * 6, 0, rr(0.2, 0.34), 0.05, rr(0.18, 0.3)), leafD, { round: true }); }
  A.bough = thing('hollow', b => { b.add(cyl(0.035, 0.05, 2.1, 5), M(0, 0.5, 0, 0, 0.2, 1.1), vary('#5e4838', 0.08));
    for (let i = 0; i < 26; i++) { const k = i / 25; b.add(ball(1, 0), M(-0.85 + k * 1.7 + rr(-0.12, 0.12), 0.1 + k * 0.8 + rr(-0.16, 0.22), rr(-0.2, 0.2), rr(-0.6, 0.6), rnd() * 6, rr(-0.6, 0.6), rr(0.07, 0.12), 0.025, rr(0.05, 0.08)), vary(['#9c6a3a', '#b8843e', '#7a5434', '#c99a4a'][i % 4], 0.12)); } },
    [BOUGH[0], Y(BOUGH[0], BOUGH[2]), BOUGH[2]]);
  A.bough.rotation.y = 0.15; A.bough.userData.home = A.bough.position.clone();
  A.drift = thing('hollow', b => { [[0, 0.22, 0, 0.5, 0.36, 0.5], [0.25, 0.16, 0.3, 0.38, 0.27, 0.36], [-0.2, 0.14, -0.25, 0.4, 0.25, 0.4]].forEach(([x, yy, z, a, h, c]) => { b.add(ball(1, 1), M(x, yy, z, 0, rnd() * 6, 0, a, h, c), vary('#7e5c38', 0.12), { round: true });
      /* loose dry leaves over the bank, so it reads as a drift and not a stone */
      for (let i = 0; i < 16; i++) { const u = rnd() * 6.283, w = rr(0.15, 1.25), k = Math.min(1, w); b.add(ball(1, 0), M(x + Math.cos(u) * a * k * 0.92, yy + h * Math.sqrt(Math.max(0, 1 - k * k)) * 0.96 + 0.01, z + Math.sin(u) * c * k * 0.92, rr(-0.5, 0.5), rnd() * 6, rr(-0.5, 0.5), rr(0.06, 0.1), 0.014, rr(0.04, 0.07)), vary(['#9c6a3a', '#b8843e', '#7a5434', '#c99a4a', '#8a6a3a'][i % 5], 0.12)); } }); },
    [DRIFT[0], Y(DRIFT[0], DRIFT[2]), DRIFT[2]]);
  /* the dark round my eyes, open where the light leaks in and, a little, where the bird is */
  darkShell = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({ uniforms: { uA: { value: 1 }, uH1: { value: new THREE.Vector3(0, 0, -1) }, uH2: { value: new THREE.Vector3(-1, 0, 0) }, uH3: { value: new THREE.Vector3(0, 0, 1) }, uT: U.uTime },
    transparent: true, depthTest: false, depthWrite: false, side: THREE.BackSide,
    vertexShader: `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 vD;uniform vec3 uH1,uH2,uH3;uniform float uA,uT;void main(){vec3 d=normalize(vD);float h1=smoothstep(.93,.995,dot(d,uH1))*(.85+.15*sin(uT*1.3)),h2=smoothstep(.96,.998,dot(d,uH2)),h3=smoothstep(.975,.998,dot(d,uH3));
      float a=uA*(.44-.36*h1-.2*h2-.22*h3);gl_FragColor=vec4(.03,.024,.018,clamp(a,0.,1.));}` }));
  /* behind me the root plate, a snail shell held in it and a chink of light above; at my side a spider's web */
  S.add(ball(1, 1), M(RP.x + 0.25, y + 0.95, RP.z - 0.42, 0.3, 0.4, 0, 0.06, 0.05, 0.06), vary('#efe6d6', 0.04), { round: true });
  S.add(ball(1, 1), M(RP.x + 0.31, y + 0.97, RP.z - 0.45, 0.3, 0.4, 0, 0.025, 0.035, 0.025), vary('#c9b89a', 0.04), { round: true });
  buildWeb(S, root);
  for (let i = 0; i < 9; i++) { const z = WAKE.z + rr(-0.9, 0.9), x = WAKE.x + rr(0.68, 0.8), q = [x + 0.25, y + rr(0.9, 1.3), z + rr(-0.2, 0.2)];
    seg(S, [x, y - 0.05, z], q, 0.03, 0.02, root); if (i % 2) S.add(ball(1, 1), M(q[0] - 0.1, q[1] - rr(0.2, 0.6), q[2], rr(-0.4, 0.4), rnd() * 6, 1.2, rr(0.14, 0.2), 0.05, rr(0.14, 0.2)), leafD, { round: true }); }
  darkShell.renderOrder = 998; darkShell.frustumCulled = false; darkShell.scale.setScalar(0.5); AREAS.hollow.add(darkShell);
  GL.leak = glowSlot(1, 0.92, 0.7);
}

/* ---- the spider's web at my side, between two roots: fine silk that catches what light there is, dew strung along
   the spiral, and the spider herself mending a gap. In the dark it is a faint grey ghost; once the light comes in it
   shines, and a tap sends a shiver through it. Its own two draws (the silk, the dew) and the spider's */
const WEBC = [WAKE.x + 0.6, 0.74, WAKE.z - 0.1], WEBR = 0.25;
const WEB = { silk: null, dew: null, spider: null, lit: 0, shiver: 0, sp: 0.62, rest: 2 };
const webAt = (u, v) => [WEBC[0], Y(WAKE.x, WAKE.z) + WEBC[1] + v, WEBC[2] + u];           /* (u, v) in the web's plane, metres */
const spiralAt = a => { const r = WEBR * (0.16 + 0.84 * a / (6.283 * 5.2)), q = a; return [Math.cos(q) * r * (1 + 0.06 * Math.sin(q * 2.7)), Math.sin(q) * r * 0.94]; };
function buildWeb(S, root) {
  const y0 = Y(WAKE.x, WAKE.z);
  /* the two roots the web hangs between, and a third it is tied to above */
  seg(S, [WEBC[0] + 0.05, y0 - 0.05, WEBC[2] - 0.36], [WEBC[0] + 0.12, y0 + 1.45, WEBC[2] - 0.3], 0.03, 0.022, root);
  seg(S, [WEBC[0] + 0.06, y0 - 0.05, WEBC[2] + 0.34], [WEBC[0] + 0.16, y0 + 1.4, WEBC[2] + 0.26], 0.03, 0.02, root);
  const pos = [], nrm = [], side = [], along = [], kind = [], idx = [];
  const line = (a, b, k, sag = 0) => { const n = sag ? 6 : 1; let prev = a;
    for (let i = 1; i <= n; i++) { const t = i / n, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * P) * sag];
      const dx = q[0] - prev[0], dy = q[1] - prev[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, o = pos.length / 3;
      for (const [p, s] of [[prev, -1], [prev, 1], [q, -1], [q, 1]]) { pos.push(0, p[1], p[0]); nrm.push(0, ny, nx); side.push(s); along.push(Math.hypot(p[0], p[1])); kind.push(k); }
      idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); prev = q; } };
  /* the frame: threads out to the roots and up to the roof */
  const anchors = [[-0.33, 0.12], [-0.31, -0.3], [0.3, 0.2], [0.29, -0.28], [-0.05, 0.42], [0.06, -0.38]];
  const ring = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + 0.1, r = WEBR * (1 + 0.08 * Math.sin(i * 2.3)); ring.push([Math.cos(a) * r, Math.sin(a) * r * 0.94]); }
  for (let i = 0; i < 14; i++) line(ring[i], ring[(i + 1) % 14], 0, 0.006);
  anchors.forEach(([u, v]) => { let b = ring[0], d = 9; ring.forEach(p => { const e = Math.hypot(p[0] - u, p[1] - v); if (e < d) { d = e; b = p; } }); line(b, [u, v], 0, 0.004); });
  /* the spokes, from the hub out to the frame */
  ring.forEach(p => line([0, 0], p, 0));
  /* the sticky spiral, but for a gap low on one side that she is mending */
  const step = 0.09; let prev = spiralAt(0.9);
  for (let a = 0.9 + step; a < 6.283 * 5.2; a += step) { const q = spiralAt(a), gap = ((a % 6.283) > 4.1 && (a % 6.283) < 4.9 && a > 6.283 * 2.4 && a < 6.283 * 4.6);
    if (!gap) line(prev, q, 1); prev = q; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aN', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(side, 1)); g.setAttribute('aU', new THREE.Float32BufferAttribute(along, 1)); g.setAttribute('aK', new THREE.Float32BufferAttribute(kind, 1)); g.setIndex(idx);
  const un = { uTime: U.uTime, uLight: U.uLight, uGlow: U.uGlowCol, uLit: { value: 0.3 }, uShiver: { value: 0 }, uPxK: { value: 0.002 }, uHot: { value: 0 }, uDp: { value: 1 } };
  WEB.silk = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: un, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aN;attribute float aS,aU,aK;uniform float uPxK,uTime,uShiver;varying float vS,vU,vK;void main(){vec4 c=modelViewMatrix*vec4(position,1.);
      float w=max(.0011,1.25*uPxK*-c.z);vec3 p=position+aN*aS*w;p.x+=sin(aU*40.-uTime*7.)*uShiver*.012*smoothstep(0.,.1,aU);vS=aS;vU=aU;vK=aK;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform vec3 uLight,uGlow;uniform float uLit,uTime,uShiver,uHot;varying float vS,vU,vK;void main(){float a=smoothstep(1.,.1,abs(vS));
      float gl=pow(max(0.,sin(vU*26.-uTime*.55+vK*1.7)),14.)*uLit,rim=pow(max(0.,sin(vU*61.+uTime*.3)),30.)*.5*uLit;
      vec3 c=mix(vec3(.72,.74,.8),mix(uLight,vec3(1.,.97,.9),.6),uLit)+uGlow*(gl*.9+rim+uShiver*.6+uHot*.25);
      gl_FragColor=vec4(c,a*(.32+.5*uLit+gl*.4+uShiver*.3+uHot*.15));}` }));
  WEB.silk.position.set(WEBC[0], y0 + WEBC[1], WEBC[2]); WEB.silk.renderOrder = 7; WEB.silk.frustumCulled = false; AREAS.hollow.add(WEB.silk);
  /* the dew, strung along the spiral and on the frame */
  const dp = [], ds = []; for (let i = 0; i < 46; i++) { const a = 1.2 + rnd() * 6.283 * 4.9, m = a % 6.283; if (m > 4.1 && m < 4.9 && a > 6.283 * 2.4 && a < 6.283 * 4.6) continue; const q = spiralAt(a); dp.push(0, q[1] - 0.003, q[0]); ds.push(rnd()); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); dg.setAttribute('aS', new THREE.Float32BufferAttribute(ds, 1));
  WEB.dew = new THREE.Points(dg, new THREE.ShaderMaterial({ uniforms: un, transparent: true, depthWrite: false,
    vertexShader: `attribute float aS;uniform float uTime,uLit,uShiver,uDp;varying float vT;void main(){vec4 c=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*c;
      vT=.55+.45*sin(uTime*(.5+aS*.6)+aS*40.);gl_PointSize=(3.2+3.6*aS+uShiver*2.)*(.6+.4*uLit)/max(-c.z,.3)*uDp;}`,
    fragmentShader: `uniform vec3 uLight,uGlow;uniform float uLit,uShiver;varying float vT;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);if(d>.5)discard;
      float core=smoothstep(.5,.15,d),spec=smoothstep(.16,.0,length(q-vec2(-.12,-.13)));vec3 c=mix(vec3(.66,.72,.82),mix(uLight,vec3(.9,.95,1.),.5),uLit)*(.75+.35*uLit)+vec3(1.,.97,.88)*spec*(.6+1.1*uLit*vT)+uGlow*smoothstep(.5,.3,d)*.25*uLit;
      gl_FragColor=vec4(c+uGlow*uShiver*.4,core*(.4+.6*uLit)*(.75+.25*vT));}` }));
  WEB.dew.position.copy(WEB.silk.position); WEB.dew.renderOrder = 8; WEB.dew.frustumCulled = false; AREAS.hollow.add(WEB.dew);
  /* the spider: small and dark, eight thin legs */
  WEB.spider = thing('hollow', b => { const c = vary('#2a2026', 0.05), leg = vary('#3a2c30', 0.05);
    b.add(ball(1, 1), M(0, -0.012, 0, 0, 0, 0, 0.011, 0.016, 0.012), vary('#8a6238', 0.05), { round: true }); b.add(ball(1, 1), M(0, 0.008, 0, 0, 0, 0, 0.007, 0.008, 0.007), c, { round: true });
    b.add(ball(1, 0), M(-0.009, -0.014, 0, 0, 0, 0, 0.004, 0.007, 0.006), vary('#f0dcae', 0.05));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.5; b.add(cyl(0.0012, 0.0016, 0.03, 3), M(-0.002, 0.006 + Math.sin(a) * 0.014, s * 0.016, s * (1.2 - Math.abs(a) * 0.3), 0, a * 1.2), leg); } },
    webAt(...spiralAt(6.283 * 3.4 + 4.3)), INKTHIN);
  WEB.spider.rotation.y = P / 2; WEB.spider.scale.setScalar(1.5); WEB.spider.userData.s0 = 1.5;
}
function stepWeb(dt, t, f, sc) {
  if (!WEB.silk) return; const on = sc == 'hollow' || G.prev == 'hollow'; WEB.silk.visible = WEB.dew.visible = on; if (!on) return;
  const u = WEB.silk.material.uniforms, lit = f.a_out ? 1 : 0.34;
  WEB.lit += (lit - WEB.lit) * Math.min(1, dt * 0.5); u.uLit.value = WEB.lit;
  u.uPxK.value = 2 * Math.tan(camera.fov * P / 360) / Math.max(200, innerHeight); u.uDp.value = renderer.getPixelRatio();
  if (WEB.shiver > 0) WEB.shiver = Math.max(0, WEB.shiver - dt * 0.6); u.uShiver.value = RM ? 0 : WEB.shiver * WEB.shiver;
  u.uHot.value = G.hover && G.hover.id == 'web' ? 1 : 0;
  /* she works round the gap, a few steps at a time, then rests */
  if (!RM) { WEB.rest -= dt; if (WEB.rest < 0) { WEB.sp += dt * 0.05; if (WEB.rest < -1.4) WEB.rest = 2 + Math.random() * 4; } }
  const a = 6.283 * 3.4 + 4.1 + 0.8 * (0.5 + 0.5 * Math.sin(WEB.sp * 6)), q = webAt(...spiralAt(a)); WEB.spider.position.set(q[0] - 0.006, q[1], q[2]);
  WEB.spider.rotation.x = Math.atan2(Math.cos(a), -Math.sin(a)) * 0.6;
}
/* the dead branch, pushed: it rolls away to the side, out of the way out, and lies down in the leaves */
function boughAt(k) { const h = A.bough.userData.home, x = h.x + 1.05 * k, z = h.z - 0.9 * k; A.bough.position.set(x, h.y + (Y(x, z) - h.y) * k - 0.36 * k + Math.sin(k * P) * 0.08, z); A.bough.rotation.set(0, 0.15 + 1.1 * k, -0.46 * k); }
const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const UPV = new THREE.Vector3(0, 1, 0), QQ = new THREE.Quaternion(), EE = new THREE.Euler();
function seg(S, a, c, r0, r1, col) { const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]), l = d.length(); QQ.setFromUnitVectors(UPV, d.normalize()); EE.setFromQuaternion(QQ);
  S.add(cyl(r1, r0, l, 5), M((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2, EE.x, EE.y, EE.z), col); }

/* ---- the wood: the carved hand, pale mushrooms, moss on one side, shafts of light toward the edge */
const MARK = (() => { const d = Math.hypot(FW.ox - CARVE.x, FW.oz - CARVE.z), k = 0.36 / d; return [CARVE.x + (FW.ox - CARVE.x) * k, Y(CARVE.x, CARVE.z) + 1.3, CARVE.z + (FW.oz - CARVE.z) * k]; })();
const SHROOM = FW.at(-0.75, 3.1), MOSS = FW.L(-1.9, 6.8), GAP = [pathX(26.5), Y(pathX(26.5), 26.5) + 1.8, 26.5];
function buildWood() {
  const S = B('wood').s, L = B('wood').l;
  A.mark = thing('wood', b => handMark(b, 1.5), MARK, null, 0.22); A.mark.material.side = THREE.DoubleSide; A.mark.rotation.y = Math.atan2(FW.ox - CARVE.x, FW.oz - CARVE.z);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, x = SHROOM[0] + Math.cos(a) * 0.5, z = SHROOM[2] + Math.sin(a) * 0.45, h = rr(0.06, 0.11);
    S.add(cyl(0.012, 0.016, h, 5), M(x, Y(x, z) + h / 2, z), vary('#e9e0cc', 0.04)); S.add(ball(1, 1), M(x, Y(x, z) + h, z, 0, 0, 0, 0.05, 0.024, 0.05), vary('#efe6d2', 0.05), { round: true }); }
  /* a trunk with moss thick as a sleeve, on the one side only */
  { const [x, z] = MOSS, y = Y(x, z); tree(x, z, 1.2, { fine: true, straight: true, tr: 0.3, ...into('wood') });
    const fx = FW.ox - x, fz = FW.oz - z, l = Math.hypot(fx, fz), nx = fx / l, nz = fz / l, sx = -nz, sz = nx;
    for (let i = 0; i < 22; i++) { const hy = rr(0.05, 2.0), a = rr(-0.9, 0.1), r = 0.36 - hy * 0.04; S.add(ball(1, 1), M(x + (nx * Math.cos(a) + sx * Math.sin(a)) * r, y + hy, z + (nz * Math.cos(a) + sz * Math.sin(a)) * r, 0, rnd() * 6, 0, rr(0.07, 0.13), rr(0.08, 0.16), rr(0.07, 0.12)), vary(i % 2 ? '#6f8a4e' : '#86964a', 0.1), { round: true }); } }
  /* leaf litter, ferns, fallen sticks */
  for (let i = 0; i < 28; i++) { const [x, z] = FW.L(rr(-3, 3), rr(1.5, 12)), y = Y(x, z); if (Math.abs(x - SHROOM[0]) < 0.7 && Math.abs(z - SHROOM[2]) < 0.7) continue;
    if (i % 3 == 0) for (let k = 0; k < 5; k++) { const a = k * 1.26 + rnd(); L.add(new THREE.ConeGeometry(0.05, 0.5, 3), M(x + Math.cos(a) * 0.15, y + 0.16, z + Math.sin(a) * 0.15, Math.cos(a) * 0.9, a, Math.sin(a) * 0.9), vary('#5b7a3e', 0.12), { sway: 0.3 }); }
    else S.add(cyl(0.012, 0.02, rr(0.4, 0.9), 4), M(x, y + 0.03, z, P / 2, rnd() * 6, 0), vary('#6a4a36', 0.15)); }
  /* shafts of light through the canopy (regions/a_woods.js) */
  shaftMat = new THREE.ShaderMaterial({ uniforms: { uCol: U.uGlowCol, uA: { value: 0.34 }, uTime: U.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vU;uniform vec3 uCol;uniform float uA,uTime;void main(){float a=smoothstep(0.,.5,vU.x)*smoothstep(1.,.5,vU.x)*smoothstep(0.,.25,vU.y)*smoothstep(1.,.55,vU.y);
      a*=.72+.28*sin(vU.x*17.+uTime*.3);gl_FragColor=vec4(uCol*a*uA,1.);}` });
  const geo = []; [[-0.6, 33.5, 1.5, 0.5], [1.9, 30.4, 2.1, -0.3], [-2.2, 36.2, 1.2, 0.2], [0.7, 28.2, 2.6, 0.1], [2.6, 34.4, 1.1, -0.6], [-1.3, 38.9, 0.9, -0.2]].forEach(([x, z, w, r]) => {
    geo.push(new THREE.PlaneGeometry(w, 11).rotateZ(0.32).rotateY(r).translate(x, Y(x, z) + 4.6, z)); });
  const sh = new THREE.Mesh(mergeGeo(geo), shaftMat); sh.renderOrder = 4; AREAS.wood.add(sh);
  GL.ring = [0, 1, 2, 3, 4, 5, 6].map(() => glowSlot(1, 0.9, 0.6)); GL.gap = glowSlot(1, 0.94, 0.7);
}
function mergeGeo(list) { const pos = [], uv = [], idx = []; let o = 0; for (const g of list) { const p = g.attributes.position, t = g.attributes.uv; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); uv.push(t.getX(i), t.getY(i)); } for (let i = 0; i < g.index.count; i++) idx.push(o + g.index.getX(i)); o += p.count; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }

/* ---- the ridge: the child's cairn, the lone pine and its bush, the seep, the bare rock */
const KID = FC.at(0.05, 2.9), STONE = FC.at(-0.32, 1.6), PEB = FC.at(0.4, 2.55), ROUND = FC.at(-0.55, 2.6), VALLEY = FC.at(-6, 40, 2);
const PINE3 = FP.L(0.25, 4.6), DRYG = FP.at(0.95, 4.65), BUSH = FP.at(-0.75, 2.6), TUFT1 = FP.at(0.15, 1.7), FLAG = FC.L(2.6, 16);
const SEEP = FS.at(0.35, 3.8), CATT = FS.at(-0.45, 3.4), PRINTS = FS.at(0.25, 1.9), RINGWET = FS.at(0.95, 3.5);
const ROCK = FR.at(0, 3.3), TWIG = FR.at(0.62, 5.3, 0.55), BENT = FR.at(-0.5, 5.8), DEER = FR.at(0.4, 15.5);
const KIDTOP = { y: 0 }, NESTP = (() => { const q = FP.at(-0.64, 2.28); q[1] = BUSH[1] + 0.86; return q; })();
function buildRidge() {
  const S = B('ridge').s, L = B('ridge').l;
  const tops = cairn(KID[0], KID[2], 0.62, 4, S); KIDTOP.y = tops[4];
  const stoneFill = s => b => b.add(ball(1, 1), M(0, 0, 0, 0, 0.4, 0, 0.16 * s, 0.085 * s, 0.13 * s), v => new THREE.Color(v.y > 0.01 * s ? '#a9a08c' : '#d8d2c4'), { round: true });
  A.stone = thing('ridge', stoneFill(0.6), [STONE[0], STONE[1] + 0.04, STONE[2]]);
  A.peb = thing('ridge', b => b.add(ball(1, 1), M(0, 0, 0, 0, 0, 0, 0.05, 0.03, 0.045), vary('#c9742e', 0.05), { round: true }), [PEB[0], PEB[1] + 0.035, PEB[2]], INKTHIN, 0.12);
  A.round = thing('ridge', b => b.add(ball(1, 1), M(0, 0, 0, 0, 0, 0, 0.11, 0.1, 0.11), vary('#9a9284', 0.06), { round: true }), [ROUND[0], ROUND[1] + 0.06, ROUND[2]]);
  /* a few stones and grey grass at the cairn's foot */
  for (let i = 0; i < 10; i++) { const [x, z] = FC.L(rr(-1.4, 1.4), rr(1.0, 4.5)); S.add(ball(1, 1), M(x, Y(x, z) + 0.01, z, 0, rnd() * 6, 0, rr(0.05, 0.12), rr(0.03, 0.06), rr(0.05, 0.1)), stoneC, { round: true }); }
  /* the lone pine, dry in its lee; a bush with last year's nest in its fork; long wet grass by the trail */
  pine(PINE3[0], PINE3[1], 1.05, into('ridge'));
  /* the dry grass in the pine's lee: pale gold against the green, a thing of its own so it is cut when I take it */
  A.dryg = thing('ridge', b => { for (let i = 0; i < 22; i++) { const x = rr(-0.42, 0.42), z = rr(-0.36, 0.36), h = rr(0.32, 0.55);
    b.add(new THREE.ConeGeometry(0.028, h, 3), M(x, h * 0.48, z, rr(-0.35, 0.35), rnd() * 6, rr(-0.35, 0.35)), vary(i % 3 ? '#e8d69a' : '#d6bd86', 0.1)); } }, [DRYG[0], Y(DRYG[0], DRYG[2]), DRYG[2]], null, 0.08);
  S.add(ball(1, 1), M(DRYG[0], DRYG[1] - 0.02, DRYG[2], 0, 0, 0, 1.0, 0.05, 0.9), vary('#8a6a46', 0.1), { round: true });
  { const [x, y, z] = BUSH;
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, l = rr(0.9, 1.3); S.add(cyl(0.01, 0.02, l, 4), M(x + Math.cos(a) * 0.12, y + l * 0.46, z + Math.sin(a) * 0.12, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3), vary('#5a4434', 0.1));
      L.add(ball(rr(0.22, 0.32), 1), M(x + Math.cos(a) * 0.42, y + l * 0.92, z + Math.sin(a) * 0.42, 0, 0, 0, 1, 0.75, 1), vary('#6f8a46', 0.14), { round: true, sway: 0.4 }); }
    A.bnest = thing('ridge', b => { b.add(cyl(0.11, 0.07, 0.07, 9, true), M(0, 0, 0), vary('#9a8458', 0.1), { round: true }); b.add(cyl(0.085, 0.085, 0.01, 9), M(0, 0.02, 0), vary('#ece2cc', 0.05)); }, NESTP); seg(S, [x, y + 0.5, z], [NESTP[0], NESTP[1] - 0.03, NESTP[2]], 0.018, 0.012, vary('#5a4434', 0.1)); A.bnest.scale.setScalar(1.25); }
  for (let i = 0; i < 20; i++) { const x = TUFT1[0] + rr(-0.5, 0.5), z = TUFT1[2] + rr(-0.45, 0.45), h = rr(0.5, 0.85);
    L.add(new THREE.ConeGeometry(0.03, h, 3), M(x + WIND[0] * h * 0.14, Y(x, z) + h * 0.48, z + WIND[1] * h * 0.14, WIND[1] * 0.3, rnd() * 6, -WIND[0] * 0.3), vary(i % 3 ? '#8f9f5c' : '#a7ab6e', 0.1), { sway: v => clamp((v.y - Y(x, z)) * 1.6, 0, 1.4) });
    if (i % 4 == 0) S.add(ball(0.012, 0), M(x, Y(x, z) + h * 0.7, z), vary('#e8f0f4', 0.04)); }
  combed(S, L, FLAG[0], FLAG[1], 1);
  /* the seep: still water, cattails with their fluff, mud, and the deer's prints */
  { const [x, y, z] = SEEP;
    A.pool = thing('ridge', b => b.add(cyl(1.1, 1.1, 0.02, 16), M(0, 0, 0, 0, 0, 0, 1, 1, 0.72), vary('#7f9aa6', 0.03)), [x, y + 0.03, z], null, 0.18);
    S.add(cyl(1.5, 1.6, 0.03, 14), M(x - 0.2, y + 0.005, z + 0.3, 0, 0, 0, 1, 1, 0.9), vary('#5a4630', 0.08));
    for (let i = 0; i < 13; i++) { const cx = CATT[0] + rr(-0.5, 0.5), cz = CATT[2] + rr(-0.45, 0.45), cy = Y(cx, cz), h = rr(1.05, 1.5), sw = v => clamp((v.y - cy) * 0.7, 0, 1);
      L.add(cyl(0.012, 0.016, h, 4), M(cx, cy + h / 2, cz), vary('#8a9a5a', 0.1), { sway: sw });
      L.add(cyl(0.036, 0.036, 0.2, 6), M(cx, cy + h - 0.16, cz), vary('#6a4326', 0.08), { sway: sw });
      if (i % 2 == 0) L.add(ball(1, 1), M(cx + 0.03, cy + h - 0.06, cz, 0, 0, 0, 0.07, 0.09, 0.07), vary('#fff1cc', 0.04), { round: true, sway: sw });
      L.add(new THREE.ConeGeometry(0.03, h * 0.8, 3), M(cx + 0.08, cy + h * 0.4, cz + 0.05, 0.1, rnd() * 6, 0.16), vary('#7f9a5a', 0.1), { sway: sw }); }
    const ink = vary('#2a1e16', 0.04);
    for (let i = 0; i < 6; i++) { const [px, pz] = FS.L(0.25 + (i % 2 ? 0.1 : -0.1), 1.3 + i * 0.32), py = Y(px, pz) + 0.02, r = Math.atan2(FS.fx, FS.fz);
      for (const s of [-1, 1]) S.add(ball(1, 1), M(px + Math.cos(r) * s * 0.026, py, pz - Math.sin(r) * s * 0.026, 0, r + s * 0.12, 0, 0.022, 0.008, 0.055), ink, { round: true }); }
    S.add(ball(1, 1), M(PRINTS[0], PRINTS[1] - 0.01, PRINTS[2] - 0.1, 0, 0.3, 0, 0.55, 0.02, 0.9), vary('#866a48', 0.06), { round: true });
    S.add(ball(1, 1), M(RINGWET[0], RINGWET[1] + 0.02, RINGWET[2], 0, 0.3, 0, 0.32, 0.05, 0.26), stoneC, { round: true });
    A.wet = thing('ridge', b => b.add(new THREE.TorusGeometry(0.09, 0.012, 4, 16), M(0, 0, 0, P / 2, 0, 0), vary('#4a5a60', 0.04)), [RINGWET[0], RINGWET[1] + 0.075, RINGWET[2]], null); A.wet.visible = false; }
  /* bare rock across the trail; past it a bush with one twig snapped, and grass pressed down */
  for (let i = 0; i < 6; i++) { const [x, z] = FR.L(rr(-1.3, 1.3), 3.3 + rr(-0.7, 0.7)), r = rr(0.45, 0.85); S.add(ball(1, 1), M(x, Y(x, z) - 0.025, z, 0, rnd() * 6, 0, r, 0.06, r * rr(0.6, 0.9)), vary('#8f8a82', 0.08), { round: true }); }
  { const [x, , z] = FR.at(0.62, 5.3), y = Y(x, z);
    for (let i = 0; i < 7; i++) { const a = rnd() * 6.28, l = rr(0.7, 1.15); S.add(cyl(0.008, 0.016, l, 4), M(x + Math.cos(a) * 0.12, y + l * 0.46, z + Math.sin(a) * 0.12, Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32), vary('#6a4a36', 0.1));
      L.add(ball(rr(0.16, 0.24), 1), M(x + Math.cos(a) * 0.4, y + l * 0.95, z + Math.sin(a) * 0.4, 0, 0, 0, 1, 0.7, 1), vary('#7a8f4a', 0.14), { round: true, sway: 0.5 }); }
    A.twig = thing('ridge', b => { b.add(cyl(0.007, 0.009, 0.34, 4), M(0, -0.15, 0, 0, 0, 0.5), vary('#6a4a36', 0.1)); b.add(ball(0.02, 1), M(-0.01, 0.01, 0), vary('#fbf0d0', 0.03), { round: true }); b.add(cyl(0.006, 0.008, 0.09, 4), M(0.03, 0.04, 0, 0, 0, -0.9), vary('#efe0b8', 0.04)); }, [x - 0.3, y + 0.58, z + 0.1], INKTHIN, 0.14); A.twig.scale.setScalar(1.7); }
  for (let i = 0; i < 14; i++) { const [x, z] = FR.L(-0.5 + rr(-0.12, 0.12), 5.0 + i * 0.13); L.add(new THREE.ConeGeometry(0.025, 0.4, 3), M(x, Y(x, z) + 0.05, z, -1.2, Math.atan2(FR.fx, FR.fz), 0), vary('#9aa65a', 0.12), { sway: 0.1 }); }
  deer = doe();
  deer.visible = false; AREAS.ridge.add(deer);
  /* the shoulder of the ridge: a few pines, rocks and sedge */
  [[FC, -2.4, 9], [FS, 2.6, 7], [FR, 2.4, 9], [FP, -2.2, 7.5]].forEach(([F, r, f]) => { const [x, z] = F.L(r, f); if (clearOf(x, z, -0.4) || true) pine(x, z, rr(0.9, 1.15), into('ridge')); });
}
/* a pine the wind has combed: every bough it has kept is on the lee side */
const aim = (x, y, z) => { const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l; return [Math.atan2(z, y), 0, -Math.asin(clamp(x, -1, 1))]; };
function combed(S, L, x, z, sc) {
  const y = Y(x, z), h = 3.3 * sc, [wx, wz] = WIND, tr = aim(wx * 0.13, 1, wz * 0.13);
  S.add(cyl(0.04 * sc, 0.12 * sc, h, 6), M(x + wx * 0.2 * sc, y + h / 2 - 0.1, z + wz * 0.2 * sc, tr[0], 0, tr[2]), shade2('#4a342a', '#8a6a4a', y, y + h));
  for (let i = 0; i < 7; i++) { const k = i / 6, hy = h * (0.3 + 0.66 * k), l = (1.55 - 1.05 * k) * sc, up = 0.12 + 0.5 * k, r = aim(wx, up, wz), off = 0.13 * hy + l * 0.46, n = Math.hypot(1, up);
    L.add(new THREE.ConeGeometry(0.34 * sc * (1.05 - 0.55 * k), l, 5), M(x + wx * off / n, y + hy + up * l * 0.46 / n, z + wz * off / n, r[0], 0, r[2]), vary(i % 2 ? '#3f5c34' : '#4a6a3a', 0.12), { sway: 0.35 }); }
}

/* ---- the hedge of dead brush at the edge of the meadow, its gate latched twice, the place where it sags */
const MG = FG.at(-1.2, 3.9), MGW = 1.35, LATCH = FG.at(-1.2 + MGW - 0.05, 3.9, 0.72), TWINE = FG.at(-1.2 + MGW + 0.06, 3.9, 1.12), SAG = FG.at(0.85, 4.0, 0.4), GATEC = FG.at(-0.55, 3.9, 0.6);
function buildHedge() {
  const S = B('hedge').s, brush = vary('#6a5442', 0.16), dead = vary('#7a6248', 0.14), ry = FG.face() + P;
  for (let r = -6; r < 6; r += 0.2) { if (r > -1.25 && r < -1.2 + MGW + 0.1) continue; const sag = Math.abs(r - 0.85) < 0.5, h = sag ? rr(0.35, 0.5) : rr(0.8, 1.1), [x, z] = FG.L(r, 3.9 + rr(-0.22, 0.22)), y = Y(x, z);
    S.add(cyl(0.012, 0.03, h * 1.5, 4), M(x, y + h * 0.45, z, rr(-0.9, 0.9), rnd() * 6, rr(-0.9, 0.9)), brush);
    if (rnd() < 0.6) S.add(ball(1, 1), M(x, y + h * rr(0.5, 0.85), z, 0, rnd() * 6, 0, rr(0.16, 0.26), rr(0.1, 0.16), rr(0.16, 0.24)), dead, { round: true }); }
  const post = vary('#7c6650', 0.08);
  for (const r of [-1.26, -1.2 + MGW + 0.06]) { const [x, z] = FG.L(r, 3.9); S.add(box(0.12, 1.3, 0.12), M(x, Y(x, z) + 0.6, z, 0, ry, 0), post, { round: true }); }
  const w = vary('#a0907a', 0.08);
  A.mg = thing('hedge', b => { b.add(box(0.07, 0.95, 0.06), M(0.05, 0.55, 0), w, { round: true }); b.add(box(0.07, 0.95, 0.06), M(MGW - 0.1, 0.55, 0), w, { round: true });
    [0.3, 0.6, 0.9].forEach(h => b.add(box(MGW - 0.08, 0.07, 0.04), M(MGW / 2 - 0.02, h, 0.01), w, { round: true })); b.add(box(MGW + 0.2, 0.06, 0.035), M(MGW / 2 - 0.02, 0.6, -0.02, 0, 0, 0.6), w, { round: true }); }, [MG[0], MG[1], MG[2]]);
  A.mg.rotation.y = ry + P; A.mg.userData.r0 = A.mg.rotation.y;
  A.latch = thing('hedge', b => { b.add(box(0.24, 0.055, 0.06), M(0.06, 0, 0), vary('#9a7a52', 0.06), { round: true }); b.add(cyl(0.014, 0.014, 0.08, 6), M(-0.05, 0, 0.03, P / 2, 0, 0), vary('#4a3a2e', 0.05)); }, LATCH, INKTHIN, 0.04); A.latch.rotation.y = ry; A.latch.userData.ry = ry; A.latch.scale.setScalar(1.3);
  A.twine = thing('hedge', b => { b.add(new THREE.TorusGeometry(0.085, 0.01, 4, 12), M(0, 0, 0, P / 2, 0, 0), vary('#d8c9a2', 0.05)); for (let i = 0; i < 3; i++) b.add(box(0.004, 0.05, 0.004), M(0.06 + i * 0.012, -0.03, 0.04, 0.4, 0, 0.3), vary('#efe6d4', 0.03)); }, TWINE, INKTHIN, 0.06); A.twine.scale.setScalar(1.4);
}

/* ---- the old fire pit: blackened stones, six logs to sit on, a dead tree standing, wood on the wet ground, pines with dead
   low twigs, a flat stone too flat, a mark on one ring stone, a path worn from one log, old ash with a scrap in it */
const RA = Math.atan2(-WIND[1], -WIND[0]);
const LOGS = [0, 1, 2, 3, 4, 5].map(i => { const a = RA + 0.52 + i * 1.047; return [FX + Math.cos(a) * 2.7, FZ + Math.sin(a) * 2.7, a]; });
const NEARLOG = LOGS[1], FLATP = [FX + Math.cos(RA + 1.3) * 1.5, FZ + Math.sin(RA + 1.3) * 1.5], RMARKA = RA + 1.3;
const SNAG = FRG.at(-1.45, 8.6), DEADFALL = FRG.at(-0.95, 4.3), PINES = FRG.at(-2.2, 9.6), LOWS = FRG.at(-1.7, 8.2, 0.9), TUFT = FRG.at(-0.62, 3.5), FLAG2 = FRG.L(1.2, 12), ASH = [FX - 0.3, Y(FX, FZ) + 0.05, FZ + 0.4];
const WOOD = { punky: FK.at(-0.42, 1.5, 0.075), pine: FK.at(0.0, 1.42, 0.06), apple: FK.at(0.42, 1.5, 0.072) };
function buildRing() {
  const S = B('ring').s, L = B('ring').l, y = Y(FX, FZ), dark = vary('#6f665e', 0.12);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 0.78 + rr(-0.04, 0.04), s = rr(0.17, 0.25); S.add(ball(1, 1), M(FX + Math.cos(a) * r, y + 0.08, FZ + Math.sin(a) * r, 0, rnd() * 6, 0, s, s * 0.68, s * rr(0.8, 1.1)), i % 3 ? dark : stoneC, { round: true }); }
  S.add(cyl(0.66, 0.7, 0.04, 12), M(FX, y + 0.02, FZ), vary('#4a4446', 0.08));
  LOGS.forEach(([x, z, a], i) => { if (i == 2) return; const l = i ? rr(1.3, 1.8) : 1.6; log(S, M(x, Y(x, z) + 0.2, z, 0, -a + P / 2 + P / 2 + (i ? rr(-0.15, 0.15) : 0), P / 2), l, 0.21, 0.23, shade2('#5a4636', '#9a8266', y, y + 0.45)); });
  /* the dead tree that still stands, and the wood that lies on the wet ground */
  { const [x, yy, z] = SNAG; S.add(cyl(0.07, 0.2, 4.6, 6), M(x, yy + 2.2, z, 0.05, 0, -0.04), shade2('#8f8a84', '#c9c2b6', yy, yy + 4.4));
    for (let i = 0; i < 6; i++) { const a = i * 1.9 + 0.4, h = 0.9 + i * 0.55, l = rr(0.5, 1.0); S.add(cyl(0.012, 0.035, l, 4), M(x + Math.cos(a) * l * 0.42, yy + h + l * 0.18, z + Math.sin(a) * l * 0.42, Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1), vary('#b3aca0', 0.06)); } }
  A.deadfall = thing('ring', b => { b.add(cyl(0.1, 0.17, 2.6, 6), M(0, 0.18, 0, 0, 0.5, P / 2 - 0.05), shade2('#3e2e24', '#6a5040', -0.1, 0.4)); for (let i = 0; i < 10; i++) b.add(cyl(0.008, 0.014, rr(0.35, 0.6), 4), M(rr(-0.6, 0.6), 0.06 + rr(0, 0.2), rr(-0.4, 0.4), rr(0.8, 2.2), rnd() * 6, rr(-0.5, 0.5)), vary('#4a3a2e', 0.2)); }, DEADFALL);
  /* pines past the ring, their lowest branches dead and bare */
  { const [x, yy, z] = PINES; [[0, 0, 1.15], [1.4, -1.6, 1.05], [-1.2, 1.4, 1.1]].forEach(([dx, dz, s]) => pine(x + dx, z + dz, s, into('ring')));
    A.lows = thing('ring', b => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.add(cyl(0.008, 0.014, rr(0.5, 0.9), 4), M(Math.cos(a) * 0.3, rr(-0.1, 0.25), Math.sin(a) * 0.3, Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25), vary('#9a8a7a', 0.12)); } }, LOWS); }
  /* the long grass by the ring, every blade leaning away from the valley */
  for (let i = 0; i < 18; i++) { const x = TUFT[0] + rr(-0.42, 0.42), z = TUFT[2] + rr(-0.38, 0.38), h = rr(0.75, 1.15);
    L.add(new THREE.ConeGeometry(0.035, h, 3), M(x + WIND[0] * h * 0.16, y + h * 0.48, z + WIND[1] * h * 0.16, WIND[1] * 0.34, rnd() * 6, -WIND[0] * 0.34), vary(i % 3 ? '#9aa65a' : '#c2b870', 0.1), { sway: v => clamp((v.y - y) * 1.6, 0, 1.6) }); }
  combed(S, L, FLAG2[0], FLAG2[1], 0.9);
  /* the flat stone, the kit under it, the mark on a ring stone, the worn path, the scrap in the ash */
  A.flat = thing('ring', b => b.add(ball(1, 1), M(0, 0, 0, 0, 0.3, 0, 0.34, 0.06, 0.26), stoneC, { round: true }), [FLATP[0], Y(FLATP[0], FLATP[1]) + 0.06, FLATP[1]]);
  A.flat.userData.home = A.flat.position.clone();
  A.kit = thing('ring', b => { b.add(box(0.34, 0.04, 0.24), M(0, 0, 0), vary('#6a5a3a', 0.05), { round: true }); b.add(cyl(0.008, 0.01, 0.4, 5), M(0.02, 0.03, 0, 0, 0.4, P / 2), vary('#c9b48a', 0.06)); b.add(cyl(0.03, 0.03, 0.05, 7), M(-0.1, 0.05, 0.06), vary('#d8c89a', 0.05)); }, [FLATP[0], Y(FLATP[0], FLATP[1]) + 0.03, FLATP[1]]);
  A.kit.visible = false;
  A.rmark = thing('ring', b => handMark(b, 0.9, vary('#d8cdb6', 0.03)), [FX + Math.cos(RMARKA) * 0.8, y + 0.24, FZ + Math.sin(RMARKA) * 0.8], null, 0.12);
  A.rmark.material.side = THREE.DoubleSide; A.rmark.rotation.set(-1.0, P / 2 - RMARKA + P, 0);
  { const [lx, lz] = NEARLOG, mx = (lx + FLATP[0]) / 2, mz = (lz + FLATP[1]) / 2; S.add(box(Math.hypot(lx - FLATP[0], lz - FLATP[1]), 0.01, 0.32), M(mx, Y(mx, mz) + 0.015, mz, 0, -Math.atan2(lz - FLATP[1], lx - FLATP[0]), 0), vary('#8a7a58', 0.08)); }
  S.add(box(0.07, 0.004, 0.05), M(ASH[0], ASH[1], ASH[2], 0, 0.6, 0.1), vary('#d9cfb8', 0.06));
  /* what goes into the ring, laid in turn */
  A.nest = thing('ring', b => b.add(ball(1, 1), M(0, 0.1, 0, 0, 0, 0, 0.2, 0.09, 0.2), vary('#e8dcb4', 0.08), { round: true }), [FX, y, FZ], null);
  A.woodL = thing('ring', b => { for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.4; b.add(cyl(0.05, 0.06, 0.66, 5), M(Math.cos(a) * 0.17, 0.29, Math.sin(a) * 0.17, Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55), vary(i % 2 ? '#b3aca0' : '#9a9084', 0.1)); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; b.add(cyl(0.012, 0.016, 0.46, 4), M(Math.cos(a) * 0.13, 0.22, Math.sin(a) * 0.13, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6), vary('#7a5a3e', 0.2)); } }, [FX, y, FZ]);
  A.ash = thing('ring', b => b.add(cyl(0.6, 0.64, 0.03, 12), M(0, 0, 0), vary('#b8b2aa', 0.05)), [FX, y + 0.05, FZ], null); A.ash.visible = false;
  A.boots = thing('ring', b => { for (const s of [-1, 1]) { b.add(box(0.11, 0.1, 0.27), M(s * 0.09, 0.05, 0.04, 0, s * 0.12, 0), vary('#2e2018', 0.05), { round: true }); b.add(cyl(0.055, 0.06, 0.22, 7), M(s * 0.09, 0.2, -0.05, 0.05, 0, s * 0.06), vary('#3a281e', 0.05)); } }, [FX - 1.05, y, FZ + 0.95]);
  A.boots.rotation.y = 2.2; A.boots.visible = false;
  /* three pieces of wood by the ring, each its own kind */
  const put = (fill, w, r) => { const m = thing('ring', fill, w); m.rotation.y = r; m.visible = false; m.userData.home = m.position.clone(); m.userData.rot = r; return m; };
  WD.punky = put(b => { b.add(cyl(0.075, 0.085, 0.42, 7), M(0, 0, 0, 0, 0, P / 2), shade2('#6c5f52', '#9a8c7a', -0.08, 0.08), { round: true });
    for (let i = 0; i < 5; i++) b.add(ball(0.022, 1), M(-0.15 + i * 0.075, 0.06 + (i % 2) * 0.012, 0.035 - (i % 3) * 0.03), vary('#3c322c', 0.06), { round: true }); }, WOOD.punky, 0.5);
  WD.pine = put(b => { b.add(cyl(0.085, 0.085, 0.5, 3), M(0, 0, 0, 0, 0, P / 2), shade2('#d9b98a', '#f2dcae', -0.08, 0.08)); b.add(box(0.5, 0.02, 0.05), M(0, -0.035, 0.05, 0.5, 0, 0), vary('#8a4f2e', 0.06)); b.add(ball(0.016, 1), M(0.06, 0.05, 0.02), vary('#f7c95a', 0.04), { round: true }); }, WOOD.pine, 0.15);
  WD.apple = put(b => { b.add(cyl(0.07, 0.074, 0.4, 9), M(0, 0, 0, 0, 0, P / 2), shade2('#3e2a22', '#6a4a36', -0.08, 0.08), { round: true }); for (const s of [-1, 1]) b.add(cyl(0.066, 0.066, 0.01, 9), M(s * 0.2, 0, 0, 0, 0, P / 2), vary('#c79a6a', 0.04)); }, WOOD.apple, -0.3);
  /* the fire, and its smoke leaning the way the wind goes */
  fire = makeFire({ scale: 0.5, halo: 0.42 }); fire.position.set(FX, y + 0.06, FZ); AREAS.ring.add(fire);
  const n = 12, sd = new Float32Array(n), ps = new Float32Array(n * 3); for (let i = 0; i < n; i++) sd[i] = i / n;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(ps, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sd, 1));
  const smokeMat = w => new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uA: { value: 0 }, uPx: { value: 1 }, uFogCol: U.uFogCol, uLight: U.uLight, uW: { value: new THREE.Vector2(w[0], w[1]) }, uStill: { value: RM ? 1 : 0 } }, transparent: true, depthWrite: false,
    vertexShader: `attribute float aS;uniform float uTime,uPx,uStill;uniform vec2 uW;varying float vA;void main(){float f=fract(aS+uTime*(uStill>.5?.02:.085));
      vec3 p=vec3(uW.x*f*f*4.2+sin(aS*40.+uTime*.6)*.12*f,.5+f*4.6,uW.y*f*f*4.2+cos(aS*31.+uTime*.5)*.12*f);vA=smoothstep(0.,.12,f)*(1.-f);
      vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uPx*(150.+420.*f)/max(-mv.z,1.);}`,
    fragmentShader: `uniform vec3 uFogCol,uLight;uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.1,d)*vA*uA;if(a<.01)discard;gl_FragColor=vec4(mix(uFogCol,uLight,.45)*1.05,a*.5);}` });
  smoke = new THREE.Points(g, smokeMat(WIND)); smoke.position.set(FX, y, FZ); smoke.frustumCulled = false; smoke.renderOrder = 6; AREAS.ring.add(smoke);
  farSmoke = new THREE.Points(g, smokeMat([0.12, 0.06])); farSmoke.position.set(PEN.x + 3.4, Y(PEN.x + 3.4, PEN.z - 2.4), PEN.z - 2.4); farSmoke.scale.setScalar(1.7); farSmoke.frustumCulled = false; farSmoke.renderOrder = 6; AREAS.pen.add(farSmoke);
  fox = foxShape();
  fox.visible = false; AREAS.ring.add(fox);
  GL.eyes = [glowSlot(0.62, 1, 0.5), glowSlot(0.62, 1, 0.5)];
}
/* ---- down the ridge: an old round pen, goats loose on the slope at first light */
function buildPen() {
  const S = B('pen').s, y = Y(PEN.x, PEN.z), grey = shade2('#8f8a84', '#c2b8a6', y, y + 1.4), N = 16, R = 4.2;
  for (let i = 0; i < N; i++) { const a = P + 0.19 + i / (N - 1) * (6.283 - 0.38), a2 = P + 0.19 + (i + 1) / (N - 1) * (6.283 - 0.38), x = PEN.x + Math.cos(a) * R, z = PEN.z + Math.sin(a) * R, py = Y(x, z);
    S.add(box(0.15, 1.4, 0.15), M(x, py + 0.62, z), grey, { round: true }); if (i == N - 1) break;
    const x2 = PEN.x + Math.cos(a2) * R, z2 = PEN.z + Math.sin(a2) * R, Ln = Math.hypot(x2 - x, z2 - z), ry = -Math.atan2(z2 - z, x2 - x);
    for (const h of [0.42, 0.78, 1.14]) S.add(box(Ln + 0.1, 0.085, 0.045), M((x + x2) / 2, (py + Y(x2, z2)) / 2 + h, (z + z2) / 2, 0, ry, 0), vary('#a39a8c', 0.08)); }
  const sx = PEN.x + 2.0, sz = PEN.z - 0.2, wl = vary('#8a735a', 0.08);
  S.add(box(0.12, 1.25, 2.6), M(sx + 1.0, y + 0.62, sz), wl); S.add(box(2.0, 1.25, 0.12), M(sx, y + 0.62, sz - 1.3), wl); S.add(box(2.0, 1.25, 0.12), M(sx, y + 0.62, sz + 1.3), wl);
  S.add(box(2.5, 0.16, 3.1), M(sx - 0.05, y + 1.38, sz, 0, 0, 0.16), shade2('#4C6A33', '#86964a', y + 1.1, y + 1.7), { round: true });
  const goat = (c, c2, s) => { const g = goatShape(c, c2, s); AREAS.pen.add(g); return g; };
  [[goat('#e9dfcc', '#8a6a4a', 1), -2.6, 9.5, 1.9], [goat('#6a5040', '#3a2c26', 0.92), 1.9, 11.8, -0.6], [goat('#f1e9da', '#c9b08a', 0.62), -0.4, 13.4, 2.6]].forEach(([g, dx, dz, h]) => { g.position.set(PEN.x + dx, Y(PEN.x + dx, PEN.z + dz), PEN.z + dz); g.rotation.y = h; goats.push(g); });
}
/* ---- round about each standpoint, to the sides and behind: things worth turning for */
const STUMP = FW.at(2.3, 0.4), POST = FC.at(-3.0, -0.6), ANTS = FP.at(2.4, 0.3), TROUGH = FS.at(2.2, -0.8), FEATHER = FR.at(1.5, -0.2), WHEEL = FG.at(-3.0, 0.4), RAKE = FRG.at(-2.8, 0.6);
function buildAround() {
  { const S = B('wood').s, [x, y, z] = STUMP; S.add(cyl(0.3, 0.36, 0.42, 9), M(x, y + 0.19, z), shade2('#4a3628', '#6e5440', y, y + 0.4)); S.add(cyl(0.29, 0.29, 0.02, 9), M(x, y + 0.41, z), vary('#c9ae84', 0.05));
    for (let i = 0; i < 3; i++) S.add(cyl(0.2 - i * 0.06, 0.2 - i * 0.06, 0.006, 9), M(x, y + 0.425, z), vary('#9a7a56', 0.05)); }
  { const S = B('ridge').s, [x, y, z] = POST; S.add(box(0.13, 1.2, 0.13), M(x, y + 0.55, z, 0.06, 0.5, 0.04), shade2('#7a7068', '#b8ae9e', y, y + 1.2), { round: true });
    S.add(new THREE.TorusGeometry(0.09, 0.008, 4, 10), M(x + 0.02, y + 0.85, z, P / 2, 0, 0.2), vary('#8a4a2a', 0.06)); S.add(cyl(0.006, 0.006, 0.7, 4), M(x + 0.3, y + 0.6, z, 0, 0, 1.1), vary('#8a4a2a', 0.06)); }
  { const S = B('ridge').s, [x, y, z] = ANTS; S.add(new THREE.ConeGeometry(0.42, 0.45, 9), M(x, y + 0.2, z), vary('#8a6a46', 0.12)); }
  { const S = B('ridge').s, [x, y, z] = TROUGH, r = Math.atan2(FS.fx, FS.fz); S.add(box(0.5, 0.3, 1.6), M(x, y + 0.1, z, 0, r, 0), shade2('#4e3a2c', '#7a6048', y - 0.05, y + 0.25), { round: true });
    S.add(box(0.36, 0.02, 1.4), M(x, y + 0.24, z, 0, r, 0), vary('#6f8a8e', 0.04)); for (let i = 0; i < 5; i++) S.add(ball(1, 1), M(x + rr(-0.2, 0.2), y + 0.26, z + rr(-0.6, 0.6), 0, 0, 0, 0.07, 0.04, 0.07), vary('#6f8a4e', 0.1), { round: true }); }
  { const S = B('ridge').s, [x, y, z] = FEATHER; S.add(ball(1, 1), M(x, y + 0.03, z, 0, 0.7, 0, 0.045, 0.01, 0.16), v => new THREE.Color(Math.sin(v.z * 120) > 0 ? '#8a6a4a' : '#e8dcc4'), { round: true }); }
  { const S = B('hedge').s, [x, y, z] = WHEEL, ry = FG.face(); S.add(new THREE.TorusGeometry(0.5, 0.035, 5, 18), M(x, y + 0.08, z, P / 2 - 0.12, 0, 0), vary('#7a4a2e', 0.1));
    S.add(cyl(0.09, 0.09, 0.14, 8), M(x, y + 0.1, z), vary('#5a4434', 0.06)); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; S.add(cyl(0.015, 0.02, 0.44, 4), M(x + Math.cos(a) * 0.24, y + 0.09, z + Math.sin(a) * 0.24, P / 2, -a + P / 2, 0), vary('#8a735a', 0.08)); } }
  { const S = B('ring').s, [x, y, z] = RAKE; S.add(cyl(0.02, 0.022, 1.7, 5), M(x, y + 0.04, z, P / 2, 0.4, 0), vary('#a08a66', 0.06)); const ex = x + Math.sin(0.4) * 0.85, ez = z + Math.cos(0.4) * 0.85;
    S.add(box(0.5, 0.05, 0.06), M(ex, y + 0.05, ez, 0, 0.4, 0), vary('#8a735a', 0.06)); for (let i = 0; i < 6; i++) S.add(box(0.02, 0.1, 0.02), M(ex + Math.cos(0.4) * (i - 2.5) * 0.08, y + 0.1, ez - Math.sin(0.4) * (i - 2.5) * 0.08, 0.9, 0.4, 0), vary('#7a6248', 0.06)); }
}
/* ---- a few birds that cross the sky by day: small dark strokes that beat their wings */
let birds;
function buildBirds() {
  const n = 6, s = new Float32Array(n), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) s[i] = rnd();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  birds = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uC: { value: new THREE.Vector3() }, uDir: { value: new THREE.Vector2(1, 0) }, uK: { value: 0 }, uPx: { value: 1 }, uA: { value: 0 } }, transparent: true, depthWrite: false,
    vertexShader: `attribute float aS;uniform float uTime,uK,uPx;uniform vec3 uC;uniform vec2 uDir;varying float vF;void main(){vec2 side=vec2(-uDir.y,uDir.x);
      vec3 p=uC+vec3(uDir.x,0.,uDir.y)*(uK*80.-40.+aS*5.)+vec3(side.x,0.,side.y)*(aS-.5)*7.+vec3(0.,sin(aS*40.)*1.5+sin(uTime*.7+aS*9.)*.3,0.);
      vF=sin(uTime*(9.+aS*4.)+aS*30.);vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uPx*900./max(-mv.z,1.);}`,
    fragmentShader: `varying float vF;uniform float uA;void main(){vec2 q=gl_PointCoord-.5;q.y=-q.y;float w=.12+.16*vF,ax=abs(q.x);
      float y=ax*(.5+w*1.2)-w*.25-ax*ax*vF*.25,th=mix(.06,.014,smoothstep(.02,.44,ax));                /* wings thick at the root, fine at the tips */
      float wing=smoothstep(th,th-.018,abs(q.y-y))*step(ax,.45),body=smoothstep(.06,.04,length(vec2(q.x*1.5,q.y+.02)));
      float tail=step(-.15,q.y)*step(q.y,-.03)*step(ax,(-.01-q.y)*.55);float a=max(max(wing,body),tail)*uA;if(a<.02)discard;
      float edge=smoothstep(th*.2,th,abs(q.y-y))*wing;gl_FragColor=vec4(mix(vec3(.16,.12,.16),vec3(.98,.78,.5),edge*.45),a*.88);}` }));
  birds.frustumCulled = false; birds.renderOrder = -5; SCN.add(birds); birds.userData = { t: 99, next: 6 };
}

/* ---- the echoes: what the people who lived here are still doing */
const KNEEL = -0.58, SIT = -0.46;
const gy = (x, z) => Y(x, z);
const EG = {};
function buildGhosts() {
  /* at the cairn, in the warm air over the stones: a child, or a bird; sets a flat stone on top, flat ones low and small ones high */
  { const st = FC.at(0.55, 2.55), top = [KID[0], KIDTOP.y + 0.03, KID[2]];
    EG.kid = ghost({ id: 'kid', style: 'heat', h: 0.6, max: 0.6, secs: 9, y: gy,
      prop: b => b.add(ball(1, 1), M(0, 0, 0, 0, 0.4, 0, 0.1, 0.05, 0.08), vary('#d8d2c4', 0.04), { round: true }),
      path(u, g) { const [x, , z] = FC.at(0.62, 2.75); g.x = x; g.z = z; g.ry = Math.atan2(KID[0] - x, KID[2] - z); g.drop = KNEEL * 0.6; g.lean = 0.25 + 0.15 * Math.sin(u * P);
        const k = sm(0.35, 0.7, u); g.px = st[0] + (top[0] - st[0]) * k; g.py = st[1] + 0.05 + (top[1] - st[1]) * k + Math.sin(k * P) * 0.12; g.pz = st[2] + (top[2] - st[2]) * k; if (u > 0.86) g.py = -99; } }); }
  /* at the seep: someone kneels with a pail, and carries it away up the slope */
  { EG.water = ghost({ id: 'water', style: 'ripple', max: 0.55, secs: 11, y: gy,
      prop: b => { b.add(cyl(0.13, 0.1, 0.22, 10, true), M(0, 0, 0), vary('#8a735a', 0.06)); b.add(new THREE.TorusGeometry(0.12, 0.008, 4, 10, P), M(0, 0.12, 0), vary('#5a4a3a', 0.05)); },
      path(u, g) { const a = FS.at(0.75, 3.55), b = FS.at(2.3, 5.2); const k = sm(0.45, 1, u); g.x = a[0] + (b[0] - a[0]) * k; g.z = a[2] + (b[2] - a[2]) * k;
        g.ry = k > 0.01 ? Math.atan2(b[0] - a[0], b[2] - a[2]) : Math.atan2(SEEP[0] - a[0], SEEP[2] - a[2]); g.drop = KNEEL * (1 - sm(0.32, 0.48, u)); g.lean = 0.35 * (1 - sm(0.3, 0.45, u));
        const hx = g.x + Math.sin(g.ry) * 0.35, hz = g.z + Math.cos(g.ry) * 0.35; g.px = k > 0 ? g.x + Math.cos(g.ry) * 0.3 : hx; g.pz = k > 0 ? g.z - Math.sin(g.ry) * 0.3 : hz; g.py = Y(g.px, g.pz) + (k > 0 ? 0.62 : 0.08 + 0.1 * sm(0.3, 0.45, u)); },
      done() { api.set('s_wet'); } }); }
  /* at the gate: someone lifts the latch, and then the loop on the post, and goes through */
  { EG.gate = ghost({ id: 'gate', style: 'knot', max: 0.55, secs: 10, y: gy,
      path(u, g) { const a = FG.at(-0.15, 3.2), b = FG.at(-0.55, 5.2); const k = sm(0.62, 0.95, u); g.x = a[0] + (b[0] - a[0]) * k; g.z = a[2] + (b[2] - a[2]) * k; g.ry = FG.face() + P;
        g.lean = u < 0.3 ? 0.3 * Math.sin(sm(0.05, 0.3, u) * P) : u < 0.58 ? -0.2 * Math.sin(sm(0.32, 0.58, u) * P) : 0; g.drop = 0; } }); }
  /* by the ring: someone on the near log leans down to the flat stone, as if it were a drawer */
  { EG.sit = ghost({ id: 'sit', style: 'dust', max: 0.55, secs: 9, y: gy,
      path(u, g) { g.x = NEARLOG[0]; g.z = NEARLOG[1]; g.ry = Math.atan2(FLATP[0] - g.x, FLATP[1] - g.z); g.drop = SIT; g.lean = 0.1 + 0.45 * Math.sin(sm(0.3, 0.8, u) * P); } }); }
  /* at night, round the fire: for a breath every log has someone on it */
  EG.circle = [0, 3, 4, 5].map((i, n) => { const [x, z] = LOGS[i];
    return ghost({ id: 'circle' + n, style: 'ember', n, fire: [FX, FZ], max: 0.42, secs: 12, y: gy, path(u, g) { g.x = x; g.z = z; g.ry = Math.atan2(FX - x, FZ - z); g.drop = SIT; g.lean = 0.12 + 0.04 * Math.sin(u * 12 + n); } }); });
  /* on the ridge behind me, the way I came: someone walks by with an armful of dry grass */
  { EG.carry = ghost({ id: 'carry', style: 'chaff', max: 0.5, secs: 10, y: gy,
      prop: b => { for (let i = 0; i < 9; i++) b.add(cyl(0.006, 0.01, 0.7, 3), M(rr(-0.06, 0.06), 0, rr(-0.06, 0.06), P / 2 + rr(-0.3, 0.3), rr(-0.3, 0.3), 0), vary('#dccb92', 0.08)); },
      path(u, g) { const a = FP.at(-4, -4.5), b = FP.at(4.5, -5.5); g.x = a[0] + (b[0] - a[0]) * u; g.z = a[2] + (b[2] - a[2]) * u; g.ry = Math.atan2(b[0] - a[0], b[2] - a[2]); g.lean = 0.04; g.drop = RM ? 0 : Math.abs(Math.sin(u * 28)) * 0.02;
        g.px = g.x - Math.cos(g.ry) * 0.28; g.pz = g.z + Math.sin(g.ry) * 0.28; g.py = Y(g.x, g.z) + 1.1; } }); }
  /* in the wood: someone between the trunks, a bundle of sticks on one hip */
  { EG.sticks = ghost({ id: 'sticks', style: 'moss', max: 0.5, secs: 10, y: gy,
      prop: b => { for (let i = 0; i < 6; i++) b.add(cyl(0.012, 0.016, 0.9, 4), M(rr(-0.05, 0.05), 0, rr(-0.05, 0.05), P / 2 + rr(-0.2, 0.2), rr(-0.2, 0.2), 0), vary('#7a5a3e', 0.15)); },
      path(u, g) { const a = FW.at(2.6, 8.5), b = FW.at(-2.6, 10.5); g.x = a[0] + (b[0] - a[0]) * u; g.z = a[2] + (b[2] - a[2]) * u; g.ry = Math.atan2(b[0] - a[0], b[2] - a[2]); g.lean = 0.05; g.drop = RM ? 0 : Math.abs(Math.sin(u * 30)) * 0.02;
        g.px = g.x + Math.cos(g.ry) * 0.3; g.pz = g.z - Math.sin(g.ry) * 0.3; g.py = Y(g.x, g.z) + 0.95; } }); }
}
/* an echo plays when I have been still a while, once, and again now and then; the line I write after it, only the first time */
const ECHO = {};
function echo(g, after, every, line, when = true) {
  const e = ECHO[g.id] || (ECHO[g.id] = { last: -1e9, wrote: false });
  if (!when || g.play) return;
  if (G.idle > (INSTANT ? Math.min(after, 1.2) : after) && G.t - e.last > (INSTANT ? 3 : every) && !G.glide && !G.choice && !G.veiled && !api.S.f['g_' + g.id + '_off']) {
    e.last = G.t; g.u = 0; g.play = true; g.want = 1;
    if (!e.wrote && line) { e.wrote = true; const done = g.o.done; g.o.done = gg => { if (done) done(gg); if (!api.S.f['e_' + g.id]) { api.set('e_' + g.id); say(line, true); api.save(); } g.o.done = done; }; }
  }
}

/* ---- every frame, whatever the place: the fire, the light, the animals, the echoes, the sound */
const tmp = new THREE.Vector3();
let foxT = null, deerT = null, flick = 1;
function update(dt, t) {
  const f = api.S.f, sc = G.scene;
  /* the fire grows when lit, sinks to coals, sleeps under ash or goes out */
  if (FIRE.burn && f.dawn) FIRE.burn = null;
  if (FIRE.burn) { FIRE.burn.t += dt; const [w, r, sx] = BURN[FIRE.burn.kind](FIRE.burn.t); FIRE.want = w; FIRE.rate = r; FIRE.smokeX = sx;
    if (/unky/.test(FIRE.burn.kind) && sx > 0.5 && t > (FIRE.pAt || 0)) { FIRE.pAt = t + (RM ? 1.6 : 0.5); api.puff(FX + WIND[0] * 0.2, Y(FX, FZ) + 0.45, FZ + WIND[1] * 0.2, 'pale', RM ? 3 : 5); } }
  else { FIRE.want = null; FIRE.rate = 0; FIRE.smokeX = 0; }
  for (const k in WD) { const m = WD[k], u = m.userData; if (!u.fly) continue; u.fly = Math.min(u.fly + dt / (RM ? 0.3 : 0.9), 9); const a = clamp(u.fly, 0, 1), e = a * a * (3 - 2 * a), h = u.home;
    m.position.set(h.x + (FX - h.x) * e, h.y + (Y(FX, FZ) + 0.16 - h.y) * e + (RM ? 0 : Math.sin(a * P) * 0.35), h.z + (FZ - h.z) * e); m.rotation.y = u.rot + e * 0.8;
    if (a >= 1) { const b = FIRE.burn && FIRE.burn.kind == k ? FIRE.burn.t : 99, s = k == 'pine' ? 1 - sm(1.5, 8, b) : k == 'punky' ? 1 - 0.25 * sm(2, 14, b) : 1; m.scale.setScalar(Math.max(0.001, s)); if (s < 0.01) { m.visible = false; u.fly = 0; u.gone = 1; } } }
  const lit = !!f.lit && (!FIRE.litAt || G.t > FIRE.litAt);
  const want = !f.lit ? 0 : !lit ? 0 : f.dawn ? (f.relit ? 0.6 : f.banked ? 0.1 : f.smoky ? 0.14 : 0) : FIRE.want != null ? FIRE.want : f.out_ ? 0.2 : f.bedDone ? 0.25 : 1;
  if (lit && !FIRE.caught && f.lit) { FIRE.caught = true; if (FIRE.litAt) { api.buzz([18, 60, 30]); api.puff(FX, Y(FX, FZ) + 0.5, FZ, 'spark', 12); } else FIRE.grow = want; }
  FIRE.grow += (want - FIRE.grow) * Math.min(1, dt * (FIRE.rate || (want > FIRE.grow ? 0.45 : 0.3)));
  flick = RM ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7 + 1.3) + 0.04 * Math.sin(t * 5.1);
  /* the one impossible thing here: the new fire breathes back at me, once */
  let br = 1;
  if (FIRE.breathAt && FIRE.litAt) { const u = (G.t - Math.max(FIRE.breathAt, FIRE.litAt + 0.4)) / 2.6;
    if (u >= 0 && !FIRE.breathed) { FIRE.breathed = true; api.wave(FX, FZ); api.snd.hum(0.06, 2.4); api.swell(0.035, 3); const c = camera.position;
      for (const a of [0.3, 0.5, 0.7]) api.puff(FX + (c.x - FX) * a * 0.55, Y(FX, FZ) + 0.7 + a * 0.3, FZ + (c.z - FZ) * a * 0.55, 'spark', 4); }
    if (u >= 0 && u < 1) br = u < 0.3 ? 1 - 0.4 * Math.sin(u / 0.3 * P) : 1 + (RM ? 0.3 : 0.75) * Math.sin((u - 0.3) / 0.7 * P); }
  fire.userData.set(FIRE.grow * br, flick * (0.6 + 0.4 * br), t, camera);
  U.uFirePos.value.set(FX, Y(FX, FZ) + 0.5, FZ); U.uFire.value = FIRE.grow * flick * 0.8 * (AREAS.ring.visible ? 1 : 0);
  U.uWarm.value += ((f.lit && !f.night ? 1 : f.lit && !f.dawn ? 0.5 : 0) - U.uWarm.value) * Math.min(1, dt * 0.16);
  const smokeOn = FIRE.grow > 0.02 || FIRE.smokeX > 0.02 || FIRE.gust > 0 || (!!f.dawn && !!(f.banked || f.smoky || f.relit));
  smoke.visible = smokeOn; smoke.material.uniforms.uA.value = FIRE.gust > 0 ? 0.55 * sm(0, 1, FIRE.gust) : f.dawn ? (f.smoky && !f.relit ? 0.85 : 0.35) : 0.3 + 0.5 * Math.min(FIRE.grow, 1.2) + FIRE.smokeX; smoke.material.uniforms.uPx.value = Q.px;
  farSmoke.visible = !!f.dawn; farSmoke.material.uniforms.uA.value = 0.65; farSmoke.material.uniforms.uPx.value = Q.px;
  /* a breath of wind when the ember is nearly there */
  if (FIRE.gust > 0) FIRE.gust -= dt;
  const wind = RM ? 0.3 : FIRE.gust > 0 ? 2.2 : f.gust && !f.lit ? 1.35 : 1; U.uWind.value += (wind - U.uWind.value) * Math.min(1, dt * 1.5);
  /* things laid in the ring, things that show what happened */
  A.nest.visible = !!f.laidT && !f.dawn; A.woodL.visible = !!f.laidS && !f.dawn;
  A.kit.visible = !!f.kit; if (!anim.flat) { A.flat.position.x = A.flat.userData.home.x + (f.kit ? 0.45 : 0); A.flat.rotation.z = f.kit ? 0.5 : 0; }
  A.ash.visible = !!f.dawn && !!f.out_;
  A.boots.visible = !!f.bootsOff && !f.booted;
  for (const k in WD) { const u = WD[k].userData; WD[k].visible = !!f.lit && !f.night && !u.gone && (!f['a_' + k] || !!u.fly); }
  A.stone.visible = !!f.a_flatTop || !f.stoneUp; if (f.a_flatTop) { A.stone.position.set(KID[0], KIDTOP.y + 0.02, KID[2]); A.stone.scale.setScalar(0.72); }
  A.peb.visible = !!f.a_pebTop || !f.a_pebUp; if (f.a_pebTop) A.peb.position.set(KID[0], KIDTOP.y + 0.04, KID[2]);
  A.latch.rotation.set(0, A.latch.userData.ry, f.a_latchUp || f.a_gateOpen ? 0.85 : 0);
  A.bnest.visible = !f.a_oldNest; A.dryg.scale.y = f.a_dryGrass ? 0.3 : 1; A.twine.visible = !f.a_twineOff && !f.a_gateOpen; A.wet.visible = !!f.s_wet;
  A.twig.visible = true;
  stepWeb(dt, t, f, sc);
  /* the hollow: dark round my eyes but where the light leaks in, until I am out */
  const hollow = sc == 'hollow' && !f.a_out;
  anim.dark = anim.dark == null ? (hollow ? 1 : 0) : anim.dark + ((hollow ? 1 : 0) - anim.dark) * Math.min(1, dt * (hollow ? 3 : RM ? 2 : 0.6));
  darkShell.visible = anim.dark > 0.01; darkShell.material.uniforms.uA.value = anim.dark; darkShell.position.copy(camera.position);
  if (darkShell.visible) { const cp = camera.position, du = darkShell.material.uniforms; du.uH1.value.set(BOUGH[0] - cp.x, BOUGH[1] + 0.55 - cp.y, BOUGH[2] - 0.45 - cp.z).normalize(); du.uH2.value.set(DRIFT[0] - cp.x, DRIFT[1] + 0.3 - cp.y, DRIFT[2] - cp.z).normalize(); du.uH3.value.set(WAKE.x + 0.2 - cp.x, Y(WAKE.x, WAKE.z) + 2.1 - cp.y, WAKE.z + 1.2 - cp.z).normalize(); }
  GL.leak(BOUGH[0] + 0.1, BOUGH[1] + 0.6, BOUGH[2] - 0.55, hollow && G.started ? (0.5 + 0.2 * Math.sin(t * 1.3)) * anim.dark : 0, 160);
  if (anim.bough) { anim.bough = Math.min(1, anim.bough + dt / (RM ? 0.3 : 1.1)); const k = 1 - Math.pow(1 - anim.bough, 2), h = A.bough.userData.home; boughAt(k); if (anim.bough >= 1) anim.bough = 0; }
  else if (f.a_bough) boughAt(1);
  if (anim.drift) { anim.drift = Math.min(1, anim.drift + dt / (RM ? 0.3 : 1.0)); A.drift.scale.set(1 + 0.3 * anim.drift, 1 - 0.65 * anim.drift, 1 + 0.3 * anim.drift); if (anim.drift >= 1) anim.drift = 0; }
  else if (f.a_dug) A.drift.scale.set(1.3, 0.35, 1.3);
  if (anim.mg) { anim.mg = Math.min(1, anim.mg + dt / 1.6); A.mg.rotation.y = A.mg.userData.r0 - 1.45 * (1 - Math.pow(1 - anim.mg, 3)); if (anim.mg >= 1) anim.mg = 0; }
  else A.mg.rotation.y = A.mg.userData.r0 - (f.a_gateOpen ? 1.45 : 0);
  if (anim.flat) { anim.flat = Math.min(1, anim.flat + dt / 0.9); const a = sm(0, 1, anim.flat), h = A.flat.userData.home; A.flat.position.x = h.x + 0.45 * a; A.flat.rotation.z = 0.5 * a; A.flat.position.y = h.y + Math.sin(a * P) * 0.16; if (anim.flat >= 1) anim.flat = 0; }
  /* the wood: the gap glows a little until I go; stillness lights a ring round the pale mushrooms */
  GL.gap(GAP[0], GAP[1], GAP[2] - 3, sc == 'wood' ? 0.45 : 0, 900);
  const ringK = sc == 'wood' && !RM ? sm(10, 14, G.idle) : 0; anim.ringK = (anim.ringK || 0) + (ringK - (anim.ringK || 0)) * Math.min(1, dt * (ringK > anim.ringK ? 0.8 : 4));
  GL.ring.forEach((g, i) => { const a = i / 7 * 6.283 + t * 0.1; g(SHROOM[0] + Math.cos(a) * 0.62, SHROOM[1] + 0.12 + 0.04 * Math.sin(t * 1.3 + i), SHROOM[2] + Math.sin(a) * 0.55, anim.ringK * (0.5 + 0.2 * Math.sin(t * 2 + i)), 70); });
  if (anim.ringK > 0.6 && !f.w_ring) { api.set('w_ring'); say("Round the pale mushrooms, small lights, in a ring, like breath on cold glass. I look straight at them and they are only mushrooms."); api.swell(0.03, 3); api.save(); }
  shaftMat.uniforms.uA.value = 0.3 + 0.08 * Math.sin(t * 0.2);
  /* the doe: she stands, looks back, and is gone */
  if (deerT) { const d = deerT, D = deer; d.t += dt; D.visible = true;
    if (d.ph == 'stand') { D.position.set(DEER[0], DEER[1], DEER[2]); D.rotation.y = Math.atan2(camera.position.x - DEER[0], camera.position.z - DEER[2]) + (api.band() == 'fear' ? 2.9 : 0.6); D.userData.head.rotation.y = api.band() == 'fear' ? 0 : -0.5; D.userData.tail.rotation.x = RM ? 0 : Math.sin(t * 9) * 0.3 * (Math.sin(t * 0.9) > 0.6 ? 1 : 0); if (d.t > (INSTANT ? 0.6 : 3.2)) { d.ph = 'go'; d.t = 0; api.sfx('step_grass_2', 0.12, 1.3, 0, 0.3); } }
    else { const k = clamp(d.t / 2.6, 0, 1), [x0, , z0] = DEER, x = x0 + FR.rx * 14 * k + FR.fx * 6 * k, z = z0 + FR.rz * 14 * k + FR.fz * 6 * k; D.position.set(x, Y(x, z) + (RM ? 0 : Math.abs(Math.sin(k * 5 * P)) * 0.7 * (1 - k * 0.3)), z); D.rotation.y = Math.atan2(FR.rx * 14 + FR.fx * 6, FR.rz * 14 + FR.fz * 6); D.userData.head.rotation.y = 0; D.userData.tail.rotation.x = -1.2; if (k >= 1) { deerT = null; D.visible = false; } } }
  /* the fox: eyes first, then all of her; she sits, and when she is ready she goes */
  stepFox(dt, t, f);
  /* goats at first light, grazing outside the pen */
  goats.forEach(gt => { gt.visible = !(api.S.ch >= 2); });
  goats.forEach((gt, i) => { const u = gt.userData, graze = Math.sin(t * 0.31 + i * 2.2) > 0.1; u.head.rotation.x += ((graze ? 0.95 : 0.05) - u.head.rotation.x) * Math.min(1, dt * 1.6); u.head.rotation.y = graze ? 0 : Math.sin(t * 0.6 + i) * 0.5; });
  /* each of them a little alive: breath, a blink, an ear, a look back at me */
  alive(deer, dt, t); alive(fox, dt, t); goats.forEach(gt => alive(gt, dt, t));
  /* birds by day */
  const day = (!f.pit || f.dawn) && !f.dark, bu = birds.material.uniforms, bd = birds.userData; bu.uPx.value = Q.px;
  if (bd.t > 1) { if (t > bd.next && day && !RM && sc != 'hollow') { bd.t = 0; const a = rnd() * 6.283; bu.uDir.value.set(Math.cos(a), Math.sin(a)); camera.getWorldDirection(tmp); bu.uC.value.set(camera.position.x + tmp.x * 40, camera.position.y + 14 + rnd() * 8, camera.position.z + tmp.z * 40); api.sfx('bird_small_' + (1 + (rnd() * 3 | 0)), 0.08, 1); } bu.uA.value = 0; }
  else { bd.t += dt / 22; bu.uK.value = bd.t; bu.uA.value = sm(0, 0.08, bd.t) * sm(1, 0.9, bd.t); if (bd.t > 1) bd.next = t + 8 + rnd() * 14; }
  /* the echoes, place by place */
  if (sc == 'wood') echo(EG.sticks, 6, 40, "Between the trunks someone walks with a bundle of sticks on one hip. I blink. Trunks.");
  if (sc == 'cairn') echo(EG.kid, 5, 26, "For a breath, someone small kneels at the cairn and sets a flat stone on top. Then only the cairn, and its gap.", !f.cairnFixed);
  if (sc == 'pine') echo(EG.carry, 3, 24, "Behind me on the ridge, someone goes by with an armful of dry grass, from the pine's side. I turn full round, and the ridge is empty.", facing(FP.at(0, -5)));
  if (sc == 'seep') echo(EG.water, 5, 34, "Someone kneels at the water with a pail, and stands, and carries it up the slope. The water has not moved.");
  if (sc == 'hedge') echo(EG.gate, 5, 26, "Someone at the gate. They lift the latch, then the loop over the post, and walk through it as if it were open. Then nobody.", !f.a_gateOpen);
  if (sc == 'ring') echo(EG.sit, 5, 26, "Someone on the near log, leaning down to the flat stone as if it were a drawer. Then the log is empty.", !!f.laidS && !f.kit);
  if (sc == 'night') EG.circle.forEach((g, i) => echo(g, 4 + i * 0.3, 60, i == 0 ? "For a breath every log has someone on it, faces lit, hands to the warmth. Then the logs are only logs." : null, !!f.bread && !f.bedDone));
  sound(dt, t, f);
}
const F0 = FN.at(2.6, 9), F1 = FN.at(1.15, 3.7);
function foxTo(ph) { if (foxT) { foxT.ph = ph; foxT.t = 0; } }
function stepFox(dt, t, f) {
  let ex = 0;
  if (foxT) { const c = foxT, u = fox.userData; c.t += dt; let x, z, h, bob = 0, sitk = 0, liek = 0;
    const far = !!f.smoky, E = far ? F0 : [F0[0] * 0.4 + F1[0] * 0.6, 0, F0[2] * 0.4 + F1[2] * 0.6], T0 = far ? [F0[0] * 0.4 + F1[0] * 0.6, 0, F0[2] * 0.4 + F1[2] * 0.6] : F1, cp = camera.position;
    /* she keeps her own distance: twice as far when I am afraid, nearer when I am not */
    const ak = api.meters.animalK(), bk = ak > 1 ? 0.45 : ak < 1 ? -0.2 : 0, T = [T0[0] + (F0[0] - T0[0]) * bk, 0, T0[2] + (F0[2] - T0[2]) * bk];
    if (c.ph == 'eyes') { x = E[0]; z = E[2]; h = Math.atan2(cp.x - x, cp.z - z); ex = c.t < 1.2 ? 1 : c.t < 1.9 ? 0 : 1; if (c.t > (INSTANT ? 0.6 : 3.4)) foxTo('in'); }
    else if (c.ph == 'in') { const k = clamp(c.t / (INSTANT ? 0.6 : 3.6), 0, 1), e = k * k * (3 - 2 * k); x = E[0] + (T[0] - E[0]) * e; z = E[2] + (T[2] - E[2]) * e; h = Math.atan2(T[0] - E[0], T[2] - E[2]); bob = k < 1 ? 1 : 0; ex = 1; if (k >= 1) foxTo('sit'); }
    else if (c.ph == 'sit' || c.ph == 'lie' || c.ph == 'sniff' || c.ph == 'eat') { x = T[0]; z = T[2]; h = Math.atan2(cp.x - x, cp.z - z); sitk = c.ph == 'sit' ? sm(0, 0.8, c.t) : c.ph == 'lie' ? 1 - sm(0, 1, c.t) : 1 - sm(0, 0.6, c.t); liek = c.ph == 'lie' ? sm(0.3, 1.5, c.t) : 0; ex = 1;
      if (c.ph == 'sniff' || c.ph == 'eat') { const k = sm(0, 1.5, c.t), r = c.ph == 'eat' ? 0.3 : 0.14; x += (cp.x - x) * r * k; z += (cp.z - z) * r * k; } }
    else { const fed = !!f.foxFed, k = clamp(c.t / (INSTANT ? 0.8 : fed ? 3.5 : 5.5), 0, 1), x0 = c.x0 != null ? c.x0 : (c.x0 = fox.position.x), z0 = c.z0 != null ? c.z0 : (c.z0 = fox.position.z), tx = fed ? F0[0] : FX + 14, tz = fed ? F0[2] : FZ - 12;
      x = x0 + (tx - x0) * k; z = z0 + (tz - z0) * k; h = Math.atan2(tx - x0, tz - z0); bob = 1; if (k >= 1) { foxT = fed ? { ph: 'curl', t: 0 } : null; if (!fed) fox.visible = false; } }
    if (foxT && foxT.ph != 'curl') { fox.visible = c.ph != 'eyes'; u.sleepy = false; fox.position.set(x, Y(x, z) + (RM ? 0 : Math.abs(Math.sin(c.t * 9)) * 0.025 * bob) - liek * 0.13, z); fox.rotation.set(-0.52 * sitk, h, 0, 'YXZ');
      u.head.rotation.x = 0.5 * sitk - liek * 0.2; u.tail.rotation.y = liek * 1.4 + (RM ? 0 : Math.sin(t * 2.1) * 0.25 * (1 - bob)); u.tail.rotation.x = -0.3 * sitk;
      const hy = Y(x, z) + 0.36 + 0.2 * sitk - liek * 0.2, hx = x + Math.sin(h) * 0.3, hz = z + Math.cos(h) * 0.3, px = Math.cos(h) * 0.035, pz = -Math.sin(h) * 0.035, ea = ex * (c.ph == 'out' ? 0 : 0.8);
      GL.eyes[0](hx + px, hy, hz + pz, ea, 26); GL.eyes[1](hx - px, hy, hz - pz, ea, 26); return; } }
  /* the fox I fed: curled at the edge of the trees till morning */
  if (f.foxFed && (G.scene == 'dawn' || (foxT && foxT.ph == 'curl'))) { const [x, , z] = G.scene == 'dawn' ? (f.sleptPines ? FD2.at(-1.6, 6) : FD.at(1.6, 6.5)) : F0; fox.visible = true; fox.position.set(x, Y(x, z) - 0.13, z); fox.rotation.set(0, 2.2, 0, 'YXZ'); fox.userData.sleepy = true; fox.userData.tail.rotation.y = 1.4; fox.userData.head.rotation.x = -0.2; }
  else if (!foxT) fox.visible = false;
  GL.eyes[0](0, -99, 0, 0, 1); GL.eyes[1](0, -99, 0, 0, 1);
}
/* the air of each place: wind, birds, the fire, crickets, the stream far down, the ringing in my ears at first */
function sound(dt, t, f) {
  if (api.S.ch >= 2) return;                                  /* chapter two keeps its own air */
  const bw = ({ fear: 1.35, wary: 1, open: 0.8 })[api.band()];
  const S = api.snd, on = G.started ? 1 : 0, sc = G.scene, night = !!f.night && !f.dawn, inRing = sc == 'ring' || sc == 'hearth' || sc == 'night' || sc == 'dawn';
  S.ringing(!on || f.dawn ? 0 : sc == 'hollow' ? 0.012 : f.pit ? 0.0015 : f.out ? 0.003 : 0.006);
  S.loop('wind', 'loop_wind_1', on * bw * (sc == 'hollow' && !f.a_out ? 0.02 : night ? 0.08 : 0.16) * (FIRE.gust > 0 ? 2 : 1), 3);
  S.loop('wind2', 'loop_wind_1', on * (sc == 'wood' || sc == 'pine' ? 0.12 : 0.04), 4, 1.2, 0.5);
  S.loop('crickets', 'loop_crickets_1', on * (f.dawn ? 0 : night ? 0.5 : f.pit ? 0.22 : 0), 5);
  S.loop('fire', 'loop_fire_1', on * (inRing && FIRE.grow > 0.02 ? 0.25 + 0.6 * Math.min(1, FIRE.grow) : 0), 2.5);
  S.loop('creek', 'loop_creek_1', on * (sc == 'seep' ? 0.08 : f.dawn ? 0.18 : 0), 6, 0.9, -0.4);
  if (!on) return;
  if (t > (anim.birdAt || 3)) { anim.birdAt = t + (f.dawn ? 1.2 + Math.random() * 2.6 : f.pit ? 12 + Math.random() * 12 : sc == 'hollow' ? 2.6 + Math.random() * 2 : 4 + Math.random() * 6);
    if (!night && !(f.pit && !f.dawn && Math.random() < 0.6) && !(bw > 1 && Math.random() < 0.45)) { const names = ['bird_blackbird_1', 'bird_robin_2', 'bird_small_2', 'bird_small_3', 'bird_robin_1', 'bird_blackbird_2', 'bird_small_1'];
      S.sfx(sc == 'hollow' ? 'bird_robin_1' : names[Math.random() * (f.dawn ? 7 : 4) | 0], sc == 'hollow' ? 0.22 : f.dawn ? 0.24 : 0.16, 0.94 + Math.random() * 0.12, 0, sc == 'hollow' && !f.a_out ? -0.7 : Math.random() * 1.4 - 0.7); } }
  if (f.bells && t > (anim.bellAt || 0)) { anim.bellAt = t + 0.9 + Math.random() * 2.6; S.bell([980, 760, 1320][Math.random() * 3 | 0], 0.025); }
  if (f.bells && t > (anim.goatAt || 0)) { anim.goatAt = t + 7 + Math.random() * 8; S.sfx(['goat_1', 'goat_2', 'goat_3', 'goat_5'][Math.random() * 4 | 0], 0.06, 1, 0, 0.2); }
}

/* =================================================================== the places */
const SOUNDS = ['loop_wind_1', 'loop_crickets_1', 'loop_fire_1', 'loop_creek_1', 'step_grass_1', 'step_grass_2', 'step_grass_3', 'step_grass_4', 'fire_catch_1', 'cloth_1', 'arc_page', 'wood_knock_1', 'arc_stone_1', 'arc_stone_2', 'blow_1', 'mud_1', 'crumble_1', 'latch_1', 'creak_2',
  'bird_blackbird_1', 'bird_blackbird_2', 'bird_robin_1', 'bird_robin_2', 'bird_small_1', 'bird_small_2', 'bird_small_3', 'goat_1', 'goat_2', 'goat_3', 'goat_5'];

/* ---- 1. under the roots */
place({ id: 'hollow', areas: ['hollow', 'woods'], cam: FH.cam(0.5, 1.4, 0.48, 0.84), mood: f => f.a_out ? 'woods' : 'under', waveAt: BOUGH,
  enter(api, first) { api.snd.want(SOUNDS); if (first) { api.snd.memory(0.34, 5); api.snd.muffle(1, 0.1); const d = document.getElementById('dark'); d.style.transition = 'none'; d.style.opacity = '1'; requestAnimationFrame(() => { d.style.transition = `opacity ${INSTANT ? 0.3 : RM ? 1 : 6}s ease`; d.style.opacity = '0'; }); }
    else if (!api.f.a_out) api.snd.muffle(1, 0.5); },
  first: ["Dark. Leaves on my face. A weight on me, light, and all over.", "Far off, something very large is finishing. I feel it in my teeth more than I hear it.", "I sit up into roots. Earth over me, close.", "I do not know what happened. I do not know my name."],
  things: {
    bough: { p: [BOUGH[0], BOUGH[1] + 0.5, BOUGH[2]], r: 0.5, label: 'The light, through the dead leaves.', obj: () => A.bough, puff: 'dust', show: f => !f.a_out,
      use: { set: 'a_bough', sfx: [['crumble_1', 0.2, 0.8], ['cloth_1', 0.2, 0.7, 0.2]], do: () => { anim.bough = 0.001; }, say: "I push at the dead branch. It is all dry leaves and no weight. It rolls away down the slope." } },
    drift: { p: [DRIFT[0], DRIFT[1] + 0.3, DRIFT[2]], r: 0.42, label: 'The bird, past the leaves.', obj: () => A.drift, puff: 'dust', show: f => !f.a_out,
      use: { set: 'a_dug', sfx: [['crumble_1', 0.2, 1.1], ['crumble_1', 0.16, 0.9, 0.35]], do: () => { anim.drift = 0.001; }, say: "I dig toward the bird with both hands. The leaves are loose and dry. Then air on my fingers." } },
    plate: { p: [WAKE.x + 0.15, Y(WAKE.x, WAKE.z) + 1.0, WAKE.z + 1.1], r: 0.5, label: 'The wall of roots behind me.', puff: 'dust',
      use: { set: 'l_plate', sfx: [['crumble_1', 0.08, 1.3]], say: ["Behind me the roots stand up like a wall, earth still packed between them. A white snail shell is held in it, empty.", "{note:the whole tree went over, and took its floor with it}"] } },
    web: { p: webAt(0, 0), r: 0.3, label: 'Roots at my side.', puff: 'pale', obj: () => WEB.spider,
      use: { set: 'l_web', do: () => { WEB.shiver = 1; WEB.rest = 3; }, say: "Roots come down at my side like the bars of a cot. Between two of them a spider is mending her web after the rain." } },
    roof: { p: FH.at(-0.5, 1.5, 1.3), r: 0.4, label: 'The roof of roots.', puff: 'dust', show: f => !f.a_out,
      use: { sfx: [['crumble_1', 0.14, 0.7]], say: ["I push up. Cold earth sifts into my collar. Roots hold it.", "{note:not that way}"] } }
  },
  puzzles: [{ id: 'a_out', need: 'find a way out', why: 'the air in here moves. it is coming from somewhere', solved: f => f.a_bough || f.a_dug, nudge: ['bough', 'drift'],
    clue: "{note:where does the light get in? where is the bird?}", answer: "The light, through the dead leaves in front. Or the bird, past the drift at my side.",
    done: { say: ["The whole wood comes in at once: light, birds, wind in the tops.", "I slept under the roots of a fallen tree. It rained. They kept me dry."], do: api => { api.snd.muffle(0, 2.5); api.mood('woods', 4); [0, 0.3, 0.6].forEach((d, i) => api.sfx('bird_small_' + (1 + i), 0.18, 1 + i * 0.1, d, i - 1)); } } }],
  exits: [{ id: 'out', to: 'wood', p: FH.at(0.1, 3, 0.8), dir: 'up', label: 'Out, into the wood', show: f => f.a_out }]
});
/* ---- 2. the wood */
place({ id: 'wood', areas: ['woods', 'wood', 'hollow'], cam: FW.cam(1.62, 5, 0.85), mood: 'woods',
  first: ["There. Between the trunks, a brighter place, where the trees stop."],
  things: {
    carve: { p: MARK, r: 0.35, label: 'The mark on the tree.', obj: () => A.mark, puff: 'pale',
      use: f => f.hand ? { say: "The open hand. The cut is older than I can guess. Moss has started in the thumb." }
        : { set: 'hand', sfx: [['wood_knock_1', 0.07, 0.6]], do: api => api.swell(0.04, 4), say: ["Cut into the bark at the height of my chest, an open hand.", "I lay my palm on it. It fits, finger for finger.", "{note:plenty of hands are this size} I take mine back."] } },
    shroom: { p: [SHROOM[0], SHROOM[1] + 0.1, SHROOM[2]], r: 0.45, label: 'Pale mushrooms.', puff: 'pale', use: { say: "Pale mushrooms in the leaf litter, a ring of them, perfect. I do not know them. I leave them where they are." } },
    moss: { p: [MOSS[0], Y(MOSS[0], MOSS[1]) + 1.0, MOSS[1]], r: 0.5, label: 'Moss on a trunk.', puff: 'petal',
      use: { set: 'a_sawMoss', say: ["Moss on this trunk, thick as a sleeve, from the roots to above my head. But only on the one side.", "Round the back the bark is bare and dry. I walk round it twice to be sure.", "{note:why only this side?}"] } },
    fallen: { p: [WAKE.x - 0.1, Y(WAKE.x, WAKE.z) + 1.3, WAKE.z + 1.5], r: 0.9, label: 'The fallen tree.', puff: 'dust',
      use: { set: 'l_fallen', say: ["The tree I slept under, lying on its side. From out here its roots are a wall of earth stood on edge.", "{note:I would not have found myself}"] } },
    stump: { p: [STUMP[0], STUMP[1] + 0.4, STUMP[2]], r: 0.4, label: 'An old stump.', puff: 'dust',
      use: { set: 'l_stump', sfx: [['wood_knock_1', 0.08, 0.8]], say: ["A stump, cut flat, a long time ago. Saw marks, not an axe.", "{note:somebody cut wood here, and carried it somewhere}"] } },
    shafts: { p: FW.at(0.4, 7.5, 2.6), r: 0.7, label: 'Light through the leaves.', use: { say: "The light comes down in slabs between the trunks. Seeds turn in it, slowly, as if the air were water." } }
  },
  puzzles: [{ id: 'w_where', quiet: true, need: 'find out where I am', why: 'I do not know these woods, or how I came to be in them', solved: f => f.hand, nudge: ['carve'], clue: "{note:something here was made by a hand}", answer: "The mark on the tree. Touch it." }],
  exits: [{ id: 'edge', to: 'cairn', p: GAP, dir: 'up', label: 'Where the trees thin', show: f => !!f.hand }]
});
/* ---- 3. the edge of the trees: a child's cairn, its top stone fallen */
const dropStones = api => { [['the small stone', 'stoneUp'], ['the painted pebble', 'a_pebUp']].forEach(([n, k]) => { if (api.has(n)) { api.take(n); api.S.f[k] = 0; } }); };
place({ id: 'cairn', areas: ['ridge', 'east'], cam: FC.cam(1.5, 3.1, 0.12), mood: 'ridge', moodSecs: 7, waveAt: KID,
  enter(api, first) { if (first) api.set('out'); },
  first: ["No roofs. No smoke. No road. Everything shines with rain.", "On the wind, for one breath, something burnt. Not wood."],
  things: {
    top: { p: [KID[0], KIDTOP.y, KID[2]], r: 0.3, label: 'The top of the cairn.', puff: 'pale', show: f => !f.cairnFixed,
      with: n => n == 'the small stone' || n == 'the painted pebble' ? topWith(n) : null,
      use: (f, api) => api.has('the small stone') ? topWith('the small stone') : api.has('the painted pebble') ? topWith('the painted pebble') : { say: "Small stones, stacked by small hands, flat ones low and small ones high. The top one is missing." } },
    stone: { p: [STONE[0], STONE[1] + 0.06, STONE[2]], r: 0.22, label: 'The fallen stone.', obj: () => A.stone, puff: 'pale', show: f => !f.stoneUp && !f.cairnFixed,
      use: { give: 'the small stone', set: 'stoneUp', sfx: [['arc_stone_1', 0.16, 1.3]], say: "Flat, and warm on the side the sun had. Cold on the side the ground had." } },
    peb: { p: [PEB[0], PEB[1] + 0.04, PEB[2]], r: 0.16, label: 'The painted pebble.', obj: () => A.peb, puff: 'pale', show: f => !f.a_pebUp && !f.cairnFixed,
      use: { give: 'the painted pebble', set: 'a_pebUp', sfx: [['arc_stone_1', 0.12, 1.6]], say: "A pebble painted orange, by a small careful hand. Left like a gift." } },
    round: { p: [ROUND[0], ROUND[1] + 0.08, ROUND[2]], r: 0.18, label: 'A round stone.', obj: () => A.round, puff: 'pale', show: f => !f.cairnFixed,
      use: { sfx: [['arc_stone_1', 0.1, 1.2]], say: "Round as an egg. It would roll off anything." } },
    cairnS: { p: [KID[0], KID[1] + 0.25, KID[2]], r: 0.28, label: 'The little cairn.', show: f => !!f.cairnFixed,
      use: { sfx: [['arc_stone_2', 0.08, 1.4]], say: "Small stones, stacked by small hands. Somebody small comes here, or came." } },
    post: { p: [POST[0], POST[1] + 0.8, POST[2]], r: 0.4, label: 'A post, on its own.', puff: 'dust',
      use: { set: 'l_post', say: ["A fence post on its own in the grass, grey and split. A twist of rusted wire still holds to it.", "{note:no fence. just the post, keeping its place}"] } },
    valley: { p: VALLEY, r: 3, label: 'The valley.', use: { say: ["The land falls away west into a long valley. Mist lies in the bottom of it.", "No roofs down there either."] } }
  },
  puzzles: [{ id: 'cairnFixed', need: 'put the top stone back', why: 'someone small stacked this, and it mattered to them', solved: f => f.a_flatTop || f.a_pebTop,
    nudge: f => f.stoneUp || f.a_pebUp ? ['top'] : ['stone', 'peb'], clue: "{note:which of these would stay where it is put?}", answer: "Flat ones low, small ones high.",
    done: f => ({ do: dropStones, say: [f.a_pebTop ? "The orange pebble on top. It is not how stones go. It is how someone small would have it." : "It sits, and it does not rock.", "Someone small built this. There is nobody here to show it to."] }) }],
  exits: [{ id: 'ridge', to: 'pine', p: FC.at(1.6, 7, 1.2), dir: 'right', label: 'Along the ridge', show: f => f.cairnFixed }, { id: 'back', to: 'wood', p: backTo(FC, FW), dir: 'down', label: 'Back into the wood' }]
});
function topWith(n) { return n == 'the small stone' ? { take: n, set: 'a_flatTop', sfx: [['arc_stone_2', 0.2, 1.1]] } : { take: n, set: 'a_pebTop', sfx: [['arc_stone_2', 0.16, 1.5]] }; }
/* ---- 4. the lone pine: something dry after rain */
place({ id: 'pine', areas: ['ridge', 'east'], cam: FP.cam(1.55, 4.0, 0.45), mood: 'ridge', waveAt: DRYG,
  things: {
    gtuft: { p: [TUFT1[0], TUFT1[1] + 0.45, TUFT1[2]], r: 0.45, label: 'The long grass.', puff: 'petal', show: f => !f.nestA,
      use: { sfx: [['cloth_1', 0.2, 1.1]], say: ["Long grass by the trail, beaded with rain. It bends instead of snapping.", "{note:wet. it would only smoke}"] } },
    under: { p: [DRYG[0], DRYG[1] + 0.2, DRYG[2]], r: 0.42, label: "Under the pine's low boughs.", puff: 'petal', obj: () => A.dryg, show: f => !f.a_dryGrass && !f.a_oldNest,
      use: { give: 'the dry grass', set: 'a_dryGrass', sfx: [['cloth_1', 0.3]], say: "In the lee of the pine the ground is dry, and so is last year's grass. It snaps instead of bending." } },
    bnest: { p: [NESTP[0], NESTP[1] + 0.04, NESTP[2]], r: 0.28, label: 'The fork of the bush.', obj: () => A.bnest, puff: 'petal', show: f => !f.a_dryGrass && !f.a_oldNest,
      use: { give: 'the old nest', set: 'a_oldNest', sfx: [['cloth_1', 0.24, 1.2]], say: ["In the fork of the bush, last year's nest. Grass and moss and down, woven tight, dry as paper.", "{note:somebody already did the hardest part}"] } },
    ants: { p: [ANTS[0], ANTS[1] + 0.35, ANTS[2]], r: 0.45, label: 'An ant hill.', puff: 'dust',
      use: { set: 'l_ants', say: "A heap of pine needles as high as my knee, busy all over. Now the rain is done the ants are carrying their eggs up into the sun." } },
    pineT: { p: [PINE3[0], Y(PINE3[0], PINE3[1]) + 2.4, PINE3[1]], r: 0.8, label: 'The pine.', use: { say: "A pine alone on the ridge. Under its skirt the needles are brown and dry. The rain came in on the wind, and the tree took it." } }
  },
  puzzles: [{ id: 'tinderA', need: 'find something dry enough to catch', why: 'the sun is past the top of the sky. up here the night will be cold', solved: f => f.a_dryGrass || f.a_oldNest, nudge: ['under', 'bnest'],
    clue: "{note:where was I dry, when I woke?}", answer: "Under a pine's low boughs. Or somewhere a bird kept dry.", done: { say: "{note:dry on the outside. it wants a soft heart}" } }],
  exits: [{ id: 'seep', to: 'seep', p: FP.at(-1.8, 3, 0.5), dir: 'left', label: 'Down to the wet ground', show: f => f.tinderA }, { id: 'back', to: 'cairn', p: backTo(FP, FC), dir: 'down', label: 'Back to the cairn' }]
});
/* ---- 5. the seep: a soft heart for the tinder, and the deer's prints */
place({ id: 'seep', areas: ['ridge', 'east'], cam: FS.cam(1.55, 3.4, 0.3), mood: 'ridge', waveAt: SEEP,
  first: ["The ground goes soft. Water stands in the grass, and comes out of the hill in a slow seep."],
  things: {
    cattail: { p: [CATT[0], CATT[1] + 1.2, CATT[2]], r: 0.5, label: 'The cattails.', puff: 'pale', show: f => !f.nest && !api.has('the cattail fluff'),
      use: f => ({ give: 'the cattail fluff', set: 'wet', sfx: [['mud_1', 0.4], ['cloth_1', 0.24, 1.2, 0.5]], say: "The mud takes my boots to the ankle. Cold water comes in over the tops. The fluff in the heads is dry.",
        do: api => { if (api.has('the dry grass') || api.has('the old nest')) api.after(INSTANT ? 0.2 : 4, () => teach('Tap one held thing, then the other, to put them together.')); } }) },
    pool: { p: [SEEP[0], SEEP[1] + 0.05, SEEP[2]], r: 0.7, label: 'The water.', obj: () => A.pool, puff: 'pale', use: { sfx: [['b_trickle_1', 0.1]], say: "A seep, not a stream. The water comes up out of the hill and lies still, and the sky lies in it." } },
    prints: { p: [PRINTS[0], PRINTS[1] + 0.03, PRINTS[2]], r: 0.4, label: 'Marks in the mud.', puff: 'dust',
      use: f => f.rock ? { say: "Two toes, split like a heart. North, along the ridge." } : { set: 'rock', say: ["In the mud by the seep, prints. Two toes, split like a heart, pressed deepest at the tip.", "A deer, walking. The prints go north along the ridge."] } },
    trough: { p: [TROUGH[0], TROUGH[1] + 0.3, TROUGH[2]], r: 0.6, label: 'A trough in the grass.', puff: 'pale',
      use: { set: 'l_trough', sfx: [['wood_knock_1', 0.07, 0.7]], say: ["A trough hollowed out of one log, half sunk in the grass. Rainwater in it, and moss on the lip.", "{note:somebody watered animals here}"] } },
    wet: { p: [RINGWET[0], RINGWET[1] + 0.08, RINGWET[2]], r: 0.25, label: 'A flat stone by the water.', show: f => !!f.s_wet, obj: () => A.wet,
      use: { say: "A ring of wet on the flat stone, the size of a pail's foot. It is drying as I look." } }
  },
  puzzles: [
    { id: 'nest', need: 'make a heart for the fire', why: 'it wants a soft heart, something that takes a spark', solved: f => f.nest, nudge: ['cattail'], quiet: false,
      clue: "{note:something soft and dry, inside something dry}", answer: "The cattail fluff, folded into the dry grass. Tap one held thing, then the other." },
    { id: 'tracks', when: f => f.nest, need: 'follow the deer trail', why: 'a deer goes where the going is easy', solved: f => f.rock, nudge: ['prints'], clue: "{note:something passed here, by the water}", answer: "The prints in the mud." }],
  exits: [{ id: 'on', to: 'rock', p: FS.at(2.6, 3, 0.6), dir: 'right', label: 'Follow the prints', show: f => f.nest && f.rock }, { id: 'back', to: 'pine', p: backTo(FS, FP), dir: 'down', label: 'Back to the pine' }]
});
/* ---- 6. the bare rock: where did she go on, where stone keeps no prints? */
place({ id: 'rock', areas: ['ridge', 'east', 'hedge'], cam: FR.cam(1.6, 4.2, 0.2), mood: 'ridge', waveAt: TWIG,
  first: ["The prints go on along the trail, and stop where it crosses bare rock."],
  things: {
    rockT: { p: [ROCK[0], ROCK[1] + 0.08, ROCK[2]], r: 0.8, label: 'The bare rock.', puff: 'dust', show: f => !f.twig, use: { say: "Bare rock. It keeps nothing." } },
    twig: { p: TWIG, r: 0.3, label: 'The bush past the rock.', obj: () => A.twig, puff: 'petal', show: f => !f.twig && !f.a_snap,
      use: { set: 'a_snap', sfx: [['wood_knock_1', 0.1, 2.2]], say: "Past the rock, a twig snapped at the height of my knee. The break is pale, and still wet inside." } },
    feather: { p: [FEATHER[0], FEATHER[1] + 0.05, FEATHER[2]], r: 0.3, label: 'A feather.', puff: 'petal',
      use: { set: 'l_feather', say: "A feather in the grass, barred brown and pale. An owl's. I wave it, and it makes no sound at all." } },
    bent: { p: [BENT[0], BENT[1] + 0.06, BENT[2]], r: 0.45, label: 'The grass past the rock.', puff: 'petal', show: f => !f.twig && !f.a_bent,
      use: { set: 'a_bent', say: "Past the rock the grass lies down in a line, all one way, and is still getting up." } }
  },
  puzzles: [{ id: 'twig', need: 'find where she went on', why: 'stone keeps no tracks. something else might', solved: f => f.a_snap || f.a_bent, nudge: ['twig', 'bent'],
    clue: "{note:she went on. what did she touch on the way?}", answer: "A snapped twig past the rock. Grass still getting up.",
    done: { say: "She went this way, and not long ago.", do: () => { deerT = { ph: 'stand', t: 0 }; } } }],
  exits: [{ id: 'on', to: 'hedge', p: FR.at(0.2, 8, 1.0), dir: 'up', label: 'After her', show: f => f.twig }, { id: 'back', to: 'seep', p: backTo(FR, FS), dir: 'down', label: 'Back to the seep' }]
});
/* ---- 7. a gate in a hedge of dead brush, latched twice */
place({ id: 'hedge', areas: ['hedge', 'east', 'ring'], cam: FG.cam(1.6, 3.9, 0.5), mood: 'ridge', waveAt: GATEC,
  first: ["Her trail goes on into a meadow. Across it, a hedge of dead brush, and a gate."],
  things: {
    latch: { p: LATCH, r: 0.16, label: 'The latch.', obj: () => A.latch, puff: 'dust', show: f => !f.a_latchUp && !f.a_gateOpen,
      use: { set: 'a_latchUp', sfx: [['latch_1', 0.3, 1.1]], say: ["I lift the latch. The gate gives a finger's width, and stops.", "{note:something else holds it}"] } },
    twine: { p: TWINE, r: 0.14, label: 'The loop on the post.', obj: () => A.twine, puff: 'pale', show: f => !f.a_twineOff && !f.a_gateOpen,
      use: { set: 'a_twineOff', sfx: [['cloth_1', 0.2, 1.3]], say: ["A loop of twine over the post, holding the gate to it. I lift it off.", "Pale hairs caught in the twist. Coarse. Not a deer's."] } },
    sag: { p: SAG, r: 0.4, label: 'Where the hedge sags.', puff: 'dust', show: f => !f.a_over && !f.a_gateOpen,
      use: { set: 'a_over', sfx: [['wood_knock_1', 0.14, 1.8], ['crumble_1', 0.14, 1, 0.3]], say: "Where the hedge sags I climb over. It cracks under me, and holds." } },
    wheel: { p: [WHEEL[0], WHEEL[1] + 0.15, WHEEL[2]], r: 0.55, label: 'An old cart wheel.', puff: 'dust',
      use: { set: 'l_wheel', sfx: [['wood_knock_1', 0.08, 0.9]], say: ["An old cart wheel lying in the grass, its rim rusted thin as lace. Grass grows up through the spokes.", "{note:there was a cart. there was a road for it, once}"] } },
    mg: { p: GATEC, r: 0.35, label: 'The gate.', obj: () => A.mg, puff: 'dust', show: f => !f.a_gateOpen, use: { sfx: [['wood_knock_1', 0.1, 0.9]], say: "I push the gate. It is shut, and it means it." } }
  },
  puzzles: [{ id: 'a_gateOpen', need: 'get through the hedge', why: 'her trail goes on into the meadow', solved: f => (f.a_latchUp && f.a_twineOff) || f.a_over, nudge: ['latch', 'twine', 'sag'],
    clue: "{note:a latch is not the only way to hold a gate shut}", answer: "The latch, and the loop over the post. Or over the hedge, where it sags.",
    done: f => ({ do: api => { anim.mg = 0.001; api.sfx('creak_2', 0.2, 1.1, 0.2); }, say: f.a_latchUp && f.a_twineOff ? ["Latched, and then tied. Somebody here was cleverer than one latch. Or something was.", "{note:latched twice. against what?}"] : "From this side the loop lifts off with one finger. I swing the gate open, and leave it open." }) }],
  exits: [{ id: 'on', to: 'ring', p: FG.at(-0.5, 7, 0.9), dir: 'up', label: 'Into the meadow', show: f => f.a_gateOpen, o: { lift: 0.4 } }, { id: 'back', to: 'rock', p: backTo(FG, FR), dir: 'down', label: 'Back to the rock' }]
});
/* ---- 8. the old fire pit, the sun going down behind it */
const ringMood = f => f.gust ? 'dusk3' : f.kit ? 'dusk2' : f.laidS ? 'dusk' : 'late';
const ringUse = (f, api) => {
  if (!f.laidT) return api.has('the tinder nest') ? { take: 'the tinder nest', set: 'laidT', sfx: [['cloth_1', 0.2, 0.8]], say: "I lay the nest in the middle of the ring, on the old black." } : { say: "Blackened stones in a ring. Old ash, packed by the rain. Somebody made many fires here." };
  if (!f.laidS) return api.has('the dry wood') ? { take: 'the dry wood', set: ['laidW', 'laidS'], sfx: [['wood_knock_1', 0.1, 1.6], ['wood_knock_1', 0.3, 0.85, 0.4]], say: "It is a good fire. It is not a fire yet. I have nothing to light it with." }
    : { say: "The nest, alone in the ring. It wants wood over it, small and dry, and then bigger." };
  if (!f.kit) return { say: "A good fire, laid. No matches. My pockets are empty, or nearly." };
  if (!f.gust) return { set: 'gust', sfx: [['cloth_1', 0.12, 2.2], ['cloth_1', 0.12, 2.3, 0.3], ['cloth_1', 0.12, 2.4, 0.6], ['blow_1', 0.28, 1, 1.6]], do: api => { FIRE.gust = INSTANT ? 1 : 4; api.puff(FX + 0.4, Y(FX, FZ) + 0.25, FZ + 0.3, 'pale', 6); },
    say: ["I kneel and spin the stalk between my palms. It is clumsy. Then it is less clumsy. My palms burn.", "Smoke, a thread of it. Then a breath of wind comes in under my arm, and the thread is gone, into my eyes. {note:which way is the wind?}"] };
  return { say: "The wind keeps taking it. Not from this side." };
};
place({ id: 'ring', areas: ['ring', 'east', 'hedge'], cam: FRG.cam(1.8, 4.7, 0.05), mood: ringMood, moodSecs: 14, waveAt: [FX, 0, FZ],
  enter(api, first) { if (first) api.set('pit'); },
  first: ["I do not decide to go to it. My feet do. Round it, logs to sit on, worn smooth. Nobody on any of them."],
  things: {
    ring: { p: [FX, Y(FX, FZ) + 0.15, FZ], r: 0.6, label: f => f.laidS ? 'The laid fire.' : 'The old ring.', obj: () => f0(A.nest), puff: 'ash', use: ringUse },
    deadfall: { p: [DEADFALL[0], DEADFALL[1] + 0.2, DEADFALL[2]], r: 0.6, label: 'Wood on the ground.', obj: () => A.deadfall, puff: 'dust', show: f => !!f.laidT && !f.laidS,
      use: { sfx: [['wood_knock_1', 0.12, 0.5]], say: ["Wood on the ground, dark with rain. It bends. Knocked, it thuds.", "{note:the ground keeps it wet}"] } },
    snag: { p: [SNAG[0], SNAG[1] + 1.5, SNAG[2]], r: 0.6, label: 'The dead tree, still standing.', puff: 'dust', show: f => !!f.laidT && !f.laidS && !api.has('the dry wood'),
      use: { give: 'the dry wood', set: 'a_snagW', sfx: [['wood_knock_1', 0.3], ['wood_knock_1', 0.22, 1.2, 0.35]], say: "A dead tree, still standing, grey and barkless. The rain ran off it. Its twigs snap with a crack." } },
    lows: { p: LOWS, r: 0.45, label: 'The low twigs under the pines.', obj: () => A.lows, puff: 'dust', show: f => !!f.laidT && !f.laidS && !api.has('the dry wood'),
      use: { give: 'the dry wood', set: 'a_lowW', sfx: [['wood_knock_1', 0.24, 1.4], ['wood_knock_1', 0.2, 1.6, 0.3]], say: "Under the pines the lowest branches are dead and bare. They snap off clean, dry as bone." } },
    rhand: { p: A_RM(), r: 0.16, label: 'A ring stone with a mark.', obj: () => A.rmark, puff: 'spark', show: f => !!f.laidS && !f.kit,
      use: { set: 'a_sawHand', sfx: [['wood_knock_1', 0.08, 0.5]], do: api => api.swell(0.04, 4), say: "One stone of the ring has the open hand scratched into it, worn nearly smooth by heat. Its fingers point out of the ring, at one flat stone." } },
    worn: { p: (() => { const mx = (NEARLOG[0] + FLATP[0]) / 2, mz = (NEARLOG[1] + FLATP[1]) / 2; return [mx, Y(mx, mz) + 0.04, mz]; })(), r: 0.3, label: 'Worn grass by a log.', puff: 'petal', show: f => !!f.laidS && !f.kit,
      use: { set: 'a_sawPath', say: "From one log to one flat stone, the grass is worn thin. Somebody reached there often from their seat." } },
    flat: { p: [FLATP[0], Y(FLATP[0], FLATP[1]) + 0.1, FLATP[1]], r: 0.3, label: 'The flat stone.', obj: () => A.flat, puff: 'dust', show: f => !f.kit,
      use: f => !f.laidS ? { sfx: [['arc_stone_1', 0.12, 0.9]], say: "A flat stone by the ring, too flat for this ground. Heavy at one edge." }
        : { give: 'the hand drill', set: 'kit', sfx: [['arc_stone_1', 0.2, 0.8], ['arc_page', 0.14, 0.8, 0.7]], do: () => { anim.flat = 0.001; },
          say: ["Under it, dry, wrapped in oiled cloth: a straight stalk, a small board with a black notch burned into its edge, and a little jar.", "On the jar's lid one word, DRY, in a neat hand. Under it the same word again, bigger, in a child's letters.", "{note:left for whoever came next. that is me, now}"] } },
    ash: { p: ASH, r: 0.16, label: 'Old ash at the edge.', puff: 'ash', show: f => !f.lit,
      use: f => f.a_note ? { say: "Only ash, packed by the rain." } : { set: 'a_note', sfx: [['arc_page', 0.12, 1.1]], say: ["In the old ash at the edge of the ring, a scrap of paper burnt to a curl. One line is left, in pencil:", { l: "Don't let the heat leave until it's given you everything it has." }] } },
    tuft: { p: [TUFT[0], TUFT[1] + 0.55, TUFT[2]], r: 0.45, label: 'The long grass by the ring.', puff: 'petal', show: f => !!f.gust,
      use: { set: 'a_windGrass', sfx: [['blow_1', 0.14, 0.8]], say: ["I wet a finger and hold it up. It goes cold on the valley side.", "The long grass by the ring says the same. Every blade leans away from the valley."] } },
    flag2: { p: [FLAG2[0], Y(FLAG2[0], FLAG2[1]) + 1.8, FLAG2[1]], r: 0.9, label: 'The pine with one side.', puff: 'petal',
      use: f => f.gust ? { set: 'a_windTree', sfx: [['blow_1', 0.14, 0.8]], say: ["A pine past the ring with every branch on one side. Bare toward the valley, streaming away from it.", "No tree grows like that by choice. One wind did this, for years, out of the valley. It is the wind that took my smoke."] }
        : { say: "A pine with all its branches on one side, like a flag on a pole." } },
    rake: { p: [RAKE[0], RAKE[1] + 0.1, RAKE[2]], r: 0.6, label: 'A wooden rake.', puff: 'petal',
      use: { set: 'l_rake', say: "A wooden rake lying in the grass, its teeth worn to stubs. Put down for a minute, by someone who never came back for it." } },
    logs: { p: [NEARLOG[0], Y(NEARLOG[0], NEARLOG[1]) + 0.3, NEARLOG[1]], r: 0.5, label: 'The near log.', puff: 'dust', use: { say: "A log worn smooth on top by sitting. Five of them round the ring, and a gap where a sixth was. The grass between them is short." } }
  },
  puzzles: [
    { id: 'p_lay', need: 'make a fire before dark', why: 'the light is going, and my feet are wet', solved: f => f.laidT, nudge: ['ring'], clue: "{note:a fire starts small, in the middle}", answer: "Lay the tinder nest in the ring." },
    { id: 'p_wood', when: f => f.laidT, need: 'find dry wood', why: 'everything on the ground is dark with rain', solved: f => f.laidS, nudge: f => api.has('the dry wood') ? ['ring'] : ['snag', 'lows'],
      clue: "{note:what wood never lay on the wet ground?}", answer: "Wood that died standing. The dead twigs low under a pine. Then lay it in the ring." },
    { id: 'p_kit', when: f => f.laidS, need: 'find a way to light it', why: 'somebody sat here often', solved: f => f.kit, nudge: ['rhand', 'worn', 'flat'],
      clue: "{note:somebody sat here often. where did they keep what they lit it with?}", answer: "Somewhere dry, close to hand. The flat stone by the ring.", done: { mood: ['dusk2', 12] } },
    { id: 'p_spin', when: f => f.kit, need: 'spin an ember', why: 'a stalk, a notched board, and my two palms', solved: f => f.gust, nudge: ['ring'], answer: "Kneel at the ring and spin the stalk on the board.", quiet: true },
    { id: 'p_wind', when: f => f.gust, need: 'find which way the wind comes', why: 'the wind took my smoke. something here must show which way it comes', solved: f => f.a_windGrass || f.a_windTree, nudge: ['tuft', 'flag2'],
      clue: "{note:what does the wind lean on, all day, every day?}", answer: "The long grass by the ring. The pine with all its branches on one side.",
      done: { say: "{note:it comes out of the valley. then I kneel on that side, with my back to it}" } }],
  exits: [{ id: 'kneel', to: 'hearth', p: [UP.x, Y(UP.x, UP.z) + 0.9, UP.z], dir: 'up', label: 'Kneel with my back to the wind', show: f => f.a_windGrass || f.a_windTree, o: { lift: 0.6 } },
    { id: 'back', to: 'hedge', p: backTo(FRG, FG), dir: 'down', label: 'Back to the gate', show: f => !f.gust }]
});
function f0(o) { return o.visible ? o : null; }
function A_RM() { return [FX + Math.cos(RMARKA) * 0.8, Y(FX, FZ) + 0.24, FZ + Math.sin(RMARKA) * 0.8]; }
/* ---- 9. kneeling with my back to the wind: the fire, and three woods */
const HEARTH = { n: 0 };
const catchFire = api => ({ take: 'the hand drill', set: 'lit', sfx: [['cloth_1', 0.12, 2.2], ['cloth_1', 0.12, 2.3, 0.3], ['cloth_1', 0.12, 2.4, 0.6], ['blow_1', 0.2, 0.7, 1.4]],
  say: ["My back to the wind. The stalk, the board, my palms. It is less clumsy now.", "Smoke. Then, in the black dust, a coal no bigger than a lentil. I tip it into the nest and breathe on it, long and slow.",
    () => { FIRE.litAt = G.t + 0.3; api.sfx('fire_catch_1', 0.45, 1, 0.1); api.mood('ember', 9); }, "Then it is fire.", () => { FIRE.breathAt = G.t + (INSTANT ? 0 : 1.2); }, "It breathes back. Once. Warm, on my face.",
    () => api.after(INSTANT ? 0.3 : 3, () => { say(["The fire wants something to eat. By the ring, three pieces of wood: grey and crumbly, pale and split, dark and heavy.", "{note:weigh each one in my hand. knock it on a stone. listen}"], true); api.set('woodsShown'); }) ] });
place({ id: 'hearth', areas: ['ring', 'east'], cam: FK.cam(1.0, 2.6, 0.3, 0.78), mood: f => f.night ? 'night' : f.lit ? 'ember' : 'dusk3', moodSecs: f => f.night ? 22 : 9, waveAt: [FX, 0, FZ],
  first: ["I kneel on the side the wind comes from. It pushes at my back. In front of me the ring is quiet."],
  things: {
    ring: { p: [FX, Y(FX, FZ) + 0.2, FZ], r: 0.55, label: f => f.lit ? 'The fire.' : 'The laid fire.', obj: () => f0(A.woodL), puff: 'ash',
      use: f => !f.lit ? catchFire(api) : { sfx: [['wood_knock_1', 0.06, 1.2]], say: f.night ? "The fire, small in all that dark. Enough." : "Warm. On my hands, on my face, on my wet feet." } },
    punky: { p: WOOD.punky, r: 0.2, label: 'The grey, crumbly piece.', obj: () => WD.punky, puff: 'dust', show: f => !!f.woodsShown && !f.night && !f.a_punky,
      use: { set: 'a_punky', do: () => { WD.punky.userData.fly = 0.0001; burn('punky'); }, say: ["It is light in my hand, and soft. My thumb sinks into it. Rotten through.", "On the fire it hisses and sulks. White smoke rolls up into my eyes, and the flames shrink down under it.", "{note:it was full of water. the fire spends itself drying it out}"] } },
    pine: { p: WOOD.pine, r: 0.2, label: 'The pale split pine.', obj: () => WD.pine, puff: 'petal', show: f => !!f.woodsShown && !f.night && !f.a_pine,
      use: { set: 'a_pine', do: () => { WD.pine.userData.fly = 0.0001; burn('pine'); }, say: ["Pale pine, split, sticky where the pitch beads out. It smells like a whole forest.", "It goes up all at once, bright and loud, spitting sparks. For a moment it is a big fire.", "Then it is a small one again. The pine is nearly gone already."] } },
    apple: { p: WOOD.apple, r: 0.2, label: 'The heavy dark round.', obj: () => WD.apple, puff: 'dust', show: f => !!f.woodsShown && !f.night && !f.a_apple,
      use: { set: 'a_apple', do: () => { WD.apple.userData.fly = 0.0001; burn('apple'); }, say: ["Old apple wood, heavy for its size. I knock it on a stone and it rings like a bell. Dry right through.", "It takes its time to catch. Then it just burns, low and steady, and keeps on burning."] } },
    behind: { p: FK.at(0, -30, 4), r: 3, label: 'The valley behind me.', show: f => !f.night,
      use: { set: 'l_valley', say: ["Behind me the valley, where the wind comes from. It is cold on my face when I turn to it.", "The sun sits on the far ridge, big and soft, and I can look straight at it."] } },
    dusk: { p: FK.at(0.6, 30, 2.5), r: 3, label: 'The dark, coming up.', show: f => !!f.a_apple && !f.night,
      use: { set: 'night', mood: ['night', 22], say: ["The valley fills with blue from the bottom up. The high ground holds the light longest, and then it lets it go.", "{note:night rises out of the valleys}"] } }
  },
  puzzles: [
    { id: 'p_lit', need: 'spin an ember', why: 'my back to the wind. the stalk, the board, my palms', solved: f => f.lit, nudge: ['ring'], clue: "{note:the same as before. only the wind is behind me now}", answer: "Spin the stalk on the board again, here, in the ring.", quiet: true },
    { id: 'p_woods', when: f => !!f.woodsShown, need: 'feed the fire', why: 'three pieces of wood by the ring. they do not look alike', solved: f => f.a_apple, nudge: ['apple'],
      clue: "{note:which one will still be burning when it is dark?}", answer: "The heavy one that rings.",
      done: f => ({ say: f.a_punky && f.a_pine ? "Three pieces, three fires. One sulked, one shouted, one stays." : "The heavy one holds. {note:the other two are still by the ring. I could try them}" }) },
    { id: 'p_dusk', when: f => !!f.a_apple, need: 'watch the night come', why: 'the sun is on the far ridge', solved: f => f.night, nudge: ['dusk'], answer: "Look up, past the fire, at the dark coming up.", quiet: true },
    { id: 'p_sit', when: f => !!f.night, need: 'sit with the fire', why: 'the dark is all the way up now', solved: f => !!f.nightWood, nudge: ['ring'], answer: "Tap the way down, Sit where the smoke is not going. Or just wait.", quiet: true }],
  exits: [{ id: 'sit', to: 'night', p: FK.at(-0.6, 2.4, 0.6), dir: 'down', label: 'Sit where the smoke is not going', show: f => !!f.night }],
  /* the owner got stuck here: once the dark is up, the way on is in view, the need line says so, and if I only sit and watch, the night comes to me */
  update(dt, t, api) { const f = api.S.f; if (!f.night || G.choice || G.glide || G.veiled) { HEARTH.n = 0; return; } HEARTH.n = (HEARTH.n || 0) + dt; if (HEARTH.n > (INSTANT ? 2 : 14) && !journalBusy()) { HEARTH.n = -999; jump('night'); } }
});
/* ---- 10. the night by the fire: what it gets for the night, the fox, where I sleep */
const NIGHT = { at: 0 };
const nightPage = { say: ["The dark has come right up to the stones. The fire will want feeding all night.", "What do I give it?"],
  choices: [
    ['The apple wood, slow', { set: ['banked', 'nightWood'], m: { t: 1 }, do: () => burn('nApple'), say: ["I lay the heavy apple rounds on, close together. They take their time, and then they just burn.", "{note:when it is coals I will pull the ash over them like a blanket}"] }],
    ['All the pine, high and bright', { set: ['out_', 'pineNight', 'nightWood'], do: () => burn('nPine'), say: ["I heap on every piece of pine. It roars up taller than I am, and the dark goes back a long way.", "{note:it feels like courage}"] }],
    ['The punky wood, for smoke', { set: ['smoky', 'nightWood'], m: { t: -1 }, do: () => burn('nPunky'), say: ["I lay the rotten wood on. The flames sink under it, and a thick white smoke rolls out over the meadow.", "{note:nothing will come near this}"] }]] };
const foxPage = { say: ["She looks at the fire. She looks at me. She is not afraid, and she is not tame."],
  choices: [
    ['Stay still', { set: ['foxStay', 'foxDone'], m: { t: 1 }, do: () => foxTo('lie'), say: ["I keep my hands where they are. She yawns, all teeth, and lies down with her chin on her paws.", "For a while there are two of us at this fire."] }],
    ['Hold out a hand', { set: ['foxHand', 'foxDone'], m: { t: 1 }, do: () => foxTo('sniff'), say: ["I hold out my hand, slowly, palm up. She stretches her neck and reads the air above it.", "Whatever she finds there, it does not trouble her."] }],
    ['Share the bread', { set: ['foxFed', 'foxDone'], m: { t: 1, sh: 1 }, do: () => foxTo('eat'), say: ["I break off what is left of the bread and toss it, gently, short of her.", "She looks at it a long time. Then it is gone, and she is a little closer than she was.", "{note:I do not know if that was wise. I do not mind}"] }]] };
const bedPage = { say: f => [api.two("The dark is so big. The fire is so small.", "The dark comes right up to the stones and stops there, like a guest."), "I unlace my wet boots and stand them by the stones. Out past the light, something snaps a stick, and stops.", "Where do I lie down?"],
  choices: [
    ['By the fire, under the open sky', { set: ['sleptFire', 'bedDone', 'bootsOff'], m: { t: 1 }, say: "The ground has kept some of the day. So have I.", do: () => nightOver() }],
    ['Back under the pines', { set: ['sleptPines', 'bedDone', 'bootsOff'], say: "I carry my boots to the edge of the trees and lie down on the needles, where the dew will not find me.", do: () => nightOver() }]] };
function nightOver() { api.after(INSTANT ? 0.5 : 4.5, () => api.veil(() => { api.set('dawn'); api.S.f.day = 2; FIRE.burn = null; jump('dawn'); }, "{note:a dream} A great noise, and then a great quiet. I am walking through it, calling a name I cannot hear.", INSTANT ? 0.2 : 4)); }
place({ id: 'night', areas: ['ring', 'east'], cam: FN.cam(0.95, 2.6, 0.2), mood: 'night', moodSecs: 18, waveAt: [FX, 0, FZ],
  enter(api) { NIGHT.at = G.t; flowNight(api, true); },
  update(dt, t, api) { flowNight(api, false); },
  things: {
    fire: { p: [FX, Y(FX, FZ) + 0.35, FZ], r: 0.5, label: f => f.foxGone && !f.bedDone ? 'Lie down.' : 'The fire.', use: f => f.foxGone && !f.bedDone ? (G.choice ? null : (choose(bedPage), null)) : f.foxSeen && !f.foxDone && !f.smoky ? (G.choice ? null : (choose(foxPage), null)) : ({ say: f.smoky ? "Smoke crawls out of the ring, low along the ground." : f.out_ ? "Tall and loud. It will not last the night, but it is a good fire now." : "Low and steady. The apple wood keeps its word." }) },
    stars: { p: FN.at(0, -20, 12), r: 4, label: 'The dark behind me.',
      use: { set: 'l_stars', say: ["Behind me the dark is full. More stars than I have ever seen, or than I remember.", "{note:the fire makes the night look darker than it is}"] } },
    edge: { p: FN.at(1.8, 8, 0.4), r: 1.2, label: 'Past the edge of the light.', show: f => !!f.bread && !f.foxSeen, use: { say: "Something is moving, out past the edge of the light. If I keep still, it might come closer." } },
    foxT: { p: [F1[0], F1[1] + 0.3, F1[2]], r: 0.4, label: 'The fox.', show: f => !!f.foxDone && !f.bedDone, use: { say: "She has the firelight in her eyes. She does not blink first." } }
  },
  puzzles: [{ id: 'p_still', when: f => !!f.bread, need: 'stay still', why: 'something is moving, out past the edge of the light', solved: f => f.foxSeen, nudge: ['edge'], quiet: true,
    clue: "{note:sit, and do nothing at all}", answer: "Put the phone down for a moment. Touch nothing. Wait." }]
});
function flowNight(api, entering) {
  const f = api.S.f; if (G.scene != 'night' || G.choice || G.veiled || G.glide) return;
  if (!f.nightWood) { if (!entering && G.t - NIGHT.at > (INSTANT ? 0.3 : 2.2) && !api.S.f._np) { f._np = 1; choose(nightPage); } else if (entering) api.after(INSTANT ? 0.2 : 2, () => { if (!f.nightWood && !G.choice) choose(nightPage); }); return; }
  if (!f.bread) { if (!NIGHT.b) { NIGHT.b = G.t; } if (G.t - NIGHT.b > (INSTANT ? 0.5 : 6) && !NIGHT.bs) { NIGHT.bs = 1; api.run({ set: 'bread', say: ["In my coat pocket, deeper than I looked, a heel of bread in a cloth. I do not remember it. I eat half, slowly.", "I have not thought anything for a while."], teach: 'Sit a while. When you are still, things come close.' }); G.idle = 0; } return; }
  if (!f.foxSeen) { if ((G.idle > (INSTANT ? 1.5 : 9) || G.t - (NIGHT.b || G.t) > (INSTANT ? 3 : 40)) && !foxT) { api.set('foxSeen'); api.m('t', 1); foxT = { ph: 'eyes', t: 0 }; api.swell(0.05, 6); api.run({ say: f.smoky ? ["Two green sparks, low down, out past the smoke. My heart goes hard against my ribs.", "A fox. She sneezes, offended, and sits out there in the dark. She will come no closer."] : ["Two green sparks, low down, at the edge of the light. My heart goes hard against my ribs.", "A fox. She walks into the last of the firelight as if she had an appointment here, and sits."] }); NIGHT.fs = G.t; } return; }
  if (!foxT && !f.foxDone && f.foxSeen) foxT = { ph: f.smoky ? 'sit' : 'sit', t: 0 };
  if (!f.foxDone) { if (f.smoky) { if (G.t - NIGHT.fs > (INSTANT ? 0.6 : 8)) { api.set(['foxDone']); foxTo('out'); say("She goes the way the deer trail goes.", true); NIGHT.fg = G.t; } }
    else if (G.t - (NIGHT.fs || 0) > (INSTANT ? 0.8 : 9) && (!journalBusy() || G.t - (NIGHT.fs || 0) > 25)) { choose(foxPage); NIGHT.fc = 1; } return; }
  if (!f.foxGone) { if (!NIGHT.fg) NIGHT.fg = G.t; if (G.t - NIGHT.fg > (INSTANT ? 0.5 : 7)) { api.set('foxGone'); if (!f.smoky) { foxTo('out'); api.sfx('step_grass_1', 0.08, 1.5, 0.5, 0.3); say(f.foxFed ? "She has not gone. She is only further away." : "She goes the way the deer trail goes.", true); } NIGHT.bd = G.t; } return; }
  if (!f.bedDone) { if (!NIGHT.bd) NIGHT.bd = G.t; if (G.t - NIGHT.bd > (INSTANT ? 0.5 : 6) && !G.choice && (!journalBusy() || G.t - NIGHT.bd > 18)) { api.set('heart'); choose(bedPage); } return; }
}
/* ---- 11. first light */
const dawnSay = f => [f.sleptPines ? "I wake under the pines, dry. Out in the meadow every blade is grey with dew." : f.out_ ? "I wake shaking with cold. The ring is grey to the bottom. The pine gave me all its heat at once, and then none." : f.smoky ? "I wake with my eyes stinging. Smoke still crawls out of the ring, low along the ground." : "I wake on the warm side of the ring. The ash is grey, but under it the coals are still breathing.",
  f.sleptPines ? (f.out_ ? "The ring is cold. The pine is all gone." : f.smoky ? "The ring is still smoking." : "By the ring a thin smoke stands up out of the ash. The coals kept.") : null,
  f.foxFed ? "At the edge of the trees, a red shape curled nose to tail. One eye opens. She is still here." : null, f.foxFed ? api.two("She is watching what I carry.", "She is watching the sun come up. So am I.") : null, "{note:You're not getting rewarded, you're getting rewilded.}"];
const bootsPage = { say: f => [(f.out_ && f.sleptFire ? "My boots have dried stiff, and so have I." : "My boots have dried stiff.") + " I stand up in my bare feet. Every blade is a separate thing."],
  choices: [['Leave the boots here', { set: ['barefoot', 'bootsDone'], do: api => api.meters.setFeet(true), say: ["I leave them standing side by side in the grass, empty.", "The ground is not quiet any more."] }],
    ['Put the boots back on', { set: ['booted', 'bootsDone'], do: api => api.meters.setFeet(false), sfx: [['cloth_1', 0.3, 0.7]], say: ["I lace them on again. They are stiff, and smaller than I remember.", "Not yet. Soon, maybe."] }]] };
place({ id: 'dawn', areas: ['ring', 'east', 'pen', 'hedge'], cam: f => f.sleptPines ? FD2.cam(1.6, 9, 0.3) : FD.cam(1.6, 6, 0.2), mood: 'dawn', moodSecs: 0.3, waveAt: [PEN.x, 0, PEN.z],
  enter(api, first) { if (!api.f.dawnSaid) { api.set('dawnSaid'); say(dawnSay(api.f)); api.sfx('bird_robin_1', 0.2); api.sfx('bird_blackbird_2', 0.16, 1, 0.7); api.sfx('bird_small_1', 0.16, 1, 1.5); }
    if (!api.f.bootsDone) api.after(INSTANT ? 0.4 : 14, () => { if (!api.f.bootsDone && !G.choice) choose(bootsPage); }); },
  things: {
    north: { p: [PEN.x, Y(PEN.x, PEN.z) + 2.5, PEN.z + 6], r: 3.5, label: 'Down the ridge, to the north.', show: f => !!f.bootsDone && !f.bells,
      use: f => ({ set: 'bells', do: api => api.swell(0.05, 6), say: ["Small bells, down the ridge. Small pale shapes on the slope, far down. Goats, loose. Goats are kept. Somebody kept these.", f.foxFed ? "The fox has come out of the trees behind me. When I stop, she stops." : null,
        "And smoke. Not mine. Someone else is awake.", api.two("I keep very still, as if they could see me from there.", "Somebody down there is making breakfast. I find I am glad."), "I wait for a figure. Nobody comes. The smoke just goes up.",
        () => api.after(INSTANT ? 0.3 : 3, () => api.run({ set: 'quiet', do: a => { if (a.f.banked || a.f.smoky) a.set('relit'); a.sfx('fire_catch_1', 0.2, 1.2, 0.6); },
          say: [api.f.out_ ? "My own ring is cold. I would have to start again from nothing. My hands know how now." : api.f.smoky ? "I pull the rotten wood off my ring. Under it, a few coals. I give them pine, and the fire comes back." : "I feed my coals a little apple wood. The fire comes back, as if it had only been resting.",
            "For a while the loud thoughts are quiet. I did not make them stop.", () => api.after(INSTANT ? 0.3 : 5, () => api.card('The woods and the ridge', 'Chapter one ends here, at first light. Somebody else\'s smoke, far down the ridge. Nobody comes. Not yet.', 2))] }))] }) },
    mist: { p: f => (f.sleptPines ? FD2 : FD).at(0, -30, 3), r: 3, label: 'The valley, behind me.',
      use: () => ({ set: 'l_mist', say: api.band() == 'fear' ? "Behind me the valley is full of mist to the brim. Anything at all could be under it." : "Behind me the valley is full of mist to the brim, and the sun is coming up out of it, slow and red." }) },
    ringD: { p: [FX, Y(FX, FZ) + 0.15, FZ], r: 0.5, label: 'The ring.', use: f => ({ say: f.out_ ? "Grey to the bottom. Cold." : f.smoky ? "Still smoking, low and sour." : "Under the grey, the coals are still breathing." }) },
    bootsT: { p: [FX - 1.05, Y(FX, FZ) + 0.15, FZ + 0.95], r: 0.3, label: 'My boots.', show: f => !!f.bootsOff && !f.booted, use: { say: "Side by side, empty, stiff with yesterday." } }
  },
  puzzles: [{ id: 'p_bells', when: f => !!f.bootsDone, need: 'listen', why: 'small bells, down the ridge to the north', solved: f => f.bells, nudge: ['north'], answer: "Look north, down the ridge.", quiet: true }]
});
/* the loud mind of chapter one: afraid, then asking, then only noticing (world3d/regions/a_woods.js, SCRIPT.md 4.3) */
const minds = {
  fear: ['What if no one is left.', 'Did I do something.', 'My name is right there. I cannot reach it.', 'That sound, before I woke. What was it.', { s: 'This is not safe.', when: f => !f.pit },
    { s: 'No roofs. No smoke. Where did everyone go.', when: f => !!f.out && !f.pit }, { s: 'What if it comes back.', when: f => !f.dawn }, { s: 'What is out there, past the light.', when: f => !!f.night && !f.dawn }],
  wary: [{ s: 'Who latched it the first time?', when: f => !!f.a_gateOpen }, { s: 'Why do my hands know this?', when: f => !!f.kit }, { s: 'Who made the cairn?', when: f => !!f.cairnFixed }, { s: 'Is anyone looking for me.' }, { s: 'Who carved the hand?', when: f => !!f.hand }],
  open: ['Warm.', 'Still here.', { s: 'The ringing has stopped. I did not notice when.', when: f => !!f.pit }]
};
export const chapter1 = { first: 'hollow', minds, build: () => { build(); buildGhosts(); } };
