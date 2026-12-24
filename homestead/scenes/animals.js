/* the animals, each one itself: the doe with her pale throat, dark muzzle, white flag of a tail and dapples of light on
   her back; the fox in her black socks with the white tip to her brush and her ruff, her fur edged with ember light; the
   goats, patched and bearded, in curly coats, with ridged horns, sideways ears and amber eyes; the heron, long and grey
   as the water, a neck like a question and a black plume; the fish, speckled and finned. Each is a few painted pieces
   in the toon paint with its ink (a body, a head on its neck, ears, eyes, a tail), rounded and full, with a sheen of its
   own at the edges (sheen.js), so that each can be a little alive even standing still: it breathes, blinks, flicks an
   ear, and turns its head to me when I look at it. alive(a, dt, t) does that, after the chapter has put it where it is. */
import { THREE, RM, C, clamp } from '../world3d/core/base.js';
import { camera } from '../world3d/core/gfx.js';
import { M, box, cyl, ball, shade2, vary, made, paintMat, INKTHIN } from '../world3d/world/paint.js';

const P = Math.PI;
let seed = 4111; const rn = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }, ra = (a, b) => a + (b - a) * rn();
const up = new THREE.Vector3(0, 1, 0), mul = (a, b) => new THREE.Matrix4().multiplyMatrices(a, b);
/* a tapered limb from a to c, its ends rounded so it never reads as a stick */
function limb(b, a, c, r0, r1, col, seg = 7, ends = true) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...c), d = B.clone().sub(A), L = d.length();
  b.add(cyl(r1, r0, L, seg), new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(up, d.normalize()), new THREE.Vector3(1, 1, 1)), col);
  if (ends) { b.add(ball(r0 * 1.02, r0 > 0.05 ? 1 : 0), M(...a), col, { round: true }); b.add(ball(r1 * 1.02, r1 > 0.05 ? 1 : 0), M(...c), col, { round: true }); }
}
/* a colour by where on the body: rules [test(v, n), colour], the first that holds; a touch of grain so it reads as fur */
const fur = (base, rules = []) => { const B = C(base), R = rules.map(([f, c]) => [f, C(c)]), t = new THREE.Color();
  return (v, n) => { let c = B; for (const [f, cc] of R) if (f(v, n)) { c = cc; break; } return t.copy(c).multiplyScalar(0.96 + rn() * 0.08); }; };
const solid = h => fur(h);
/* each animal its own paint: a rim of its own colour (sheen.js), and eyes that hold a little light */
const mats = (rim, rimK = 0.8) => ({ body: paintMat({ rim, rimK }), eye: paintMat({ glow: 0.22 }) });
function rig(o) {
  const K = o.mat || mats('#ffe0a8', 0.5), piece = (fill, ink = INKTHIN, m = K.body) => made(fill, ink, m);
  const g = new THREE.Group(), body = piece(o.body); g.add(body);
  const head = new THREE.Group(); head.position.set(...o.headAt); g.add(head);
  const ears = new THREE.Group(); ears.position.set(...o.earsAt); head.add(ears);
  const eyes = new THREE.Group(); eyes.position.set(...o.eyesAt); head.add(eyes);
  /* far off (the goats), ears and eyes are baked into the head: two fewer draws each, and no blink to see */
  const at = (b, p) => { const T = M(...p); return { add: (gg, m, c, op) => b.add(gg, mul(T, m), c, op) }; };
  if (o.bake) head.add(piece(b => { o.head(b); o.ears(at(b, o.earsAt)); o.eyes(at(b, o.eyesAt)); }));
  else { head.add(piece(o.head)); ears.add(piece(o.ears)); const e = piece(o.eyes, null, K.eye); e.userData.glow0 = 0.22; eyes.add(e); }
  const tail = new THREE.Group(); tail.position.set(...o.tailAt); g.add(tail); tail.add(piece(o.tail));
  g.userData = { body, head, ears, eyes, tail, breath: o.breath, top: o.top, hb: 0, hy: 0, turn: 0, blink: ra(1, 4), flick: ra(2, 6), fk: 0, ph: ra(0, 6), sleepy: false, wag: o.wag || 0 };
  return g;
}
/* an eye: a dark glossy ball, a ring round it, a pupil, and a point of light. iris: a colour, or null for all dark */
function eye(b, x, y, z, r, iris, ring, pupil = 'round', turn = 0) {
  const s = Math.sign(x) || 1;
  if (ring) b.add(ball(1, 1), M(x - s * r * 0.15, y, z - r * 0.1, 0, s * turn, 0, r * 0.75, r * 1.25, r * 1.25), solid(ring), { round: true });
  b.add(ball(1, 1), M(x, y, z, 0, s * turn, 0, r * 0.6, r, r), solid(iris || '#1a1214'), { round: true });
  if (iris) b.add(pupil == 'bar' ? box(r * 0.5, r * 0.34, r * 1.4) : ball(1, 1), pupil == 'bar' ? M(x + s * r * 0.32, y, z, 0, s * turn, 0) : M(x + s * r * 0.3, y, z + r * 0.05, 0, s * turn, 0, r * 0.35, pupil == 'slit' ? r * 0.85 : r * 0.55, pupil == 'slit' ? r * 0.25 : r * 0.55), solid('#140c0c'));
  b.add(ball(r * 0.22, 0), M(x + s * r * 0.52, y + r * 0.38, z + r * 0.3), solid('#ffffff'));
}

/* ---- the doe: long in the leg, deep in the chest, ears like two leaves, dapples of light down her back */
export function doe() {
  const tan = fur('#b08a5a', [[(v, n) => v.z < -0.42 && v.y < 1.02 && Math.abs(n.x) < 0.75, '#f3ead6'], [v => v.y < 0.74, '#efe2c6'], [v => v.y < 0.8, '#d8bf98'], [v => v.y > 1.03, '#94704a']]);
  const leg = fur('#a07a4e', [[v => v.y < 0.1, '#3a2a24'], [(v, n) => n.z < -0.5 && v.y < 0.5, '#e8dcc4']]);
  return rig({ mat: mats('#ffd890', 0.6), headAt: [0, 1.0, 0.42], earsAt: [0, 0.5, 0.18], eyesAt: [0, 0.445, 0.245], tailAt: [0, 1.0, -0.52], breath: 1.6, top: 1.1,
    body: b => { b.add(ball(1, 2), M(0, 0.88, 0, 0, 0, 0, 0.2, 0.22, 0.5), tan, { round: true }); b.add(ball(1, 2), M(0, 0.86, 0.3, 0, 0, 0, 0.19, 0.25, 0.23), tan, { round: true }); b.add(ball(1, 2), M(0, 0.92, -0.3, 0, 0, 0, 0.21, 0.23, 0.25), tan, { round: true });
      b.add(ball(1, 1), M(0, 0.79, 0.4, 0.4, 0, 0, 0.13, 0.15, 0.1), fur('#f3ead6'), { round: true });                                                        /* the pale chest */
      /* dapples: pale spots along the back, as if light came through leaves onto her */
      for (let i = 0; i < 22; i++) { const side = i % 2 ? 1 : -1, z = -0.4 + (i >> 1) * 0.075 + ra(-0.02, 0.02), a = 0.55 + ra(0, 0.45), f = Math.sqrt(Math.max(0.2, 1 - (z / 0.52) ** 2)), r = 0.205 * f;
        b.add(ball(1, 0), M(side * Math.sin(a) * r * 0.985, 0.88 + Math.cos(a) * 0.222 * f * 0.985, z, 0, 0, side * -a, 0.014 + ra(0, 0.008), 0.004, 0.016 + ra(0, 0.008)), solid(i % 3 ? '#f4e2b8' : '#fff0cc')); }
      for (const s of [-1, 1]) { b.add(ball(1, 1), M(s * 0.1, 0.8, 0.31, 0, 0, 0, 0.075, 0.13, 0.09), tan, { round: true });                                        /* shoulders */
        b.add(ball(1, 1), M(s * 0.11, 0.84, -0.34, 0, 0, 0, 0.09, 0.16, 0.14), tan, { round: true });                                                              /* haunches */
        limb(b, [s * 0.09, 0.72, 0.33], [s * 0.085, 0.42, 0.35], 0.048, 0.032, leg); limb(b, [s * 0.085, 0.42, 0.35], [s * 0.08, 0.06, 0.33], 0.03, 0.022, leg);
        limb(b, [s * 0.1, 0.78, -0.36], [s * 0.09, 0.45, -0.45], 0.065, 0.036, leg); limb(b, [s * 0.09, 0.45, -0.45], [s * 0.085, 0.06, -0.37], 0.03, 0.022, leg);
        for (const z of [0.33, -0.37]) b.add(new THREE.ConeGeometry(0.03, 0.07, 6), M(s * 0.082, 0.035, z + 0.012, 0.12, 0, 0), solid('#2e2220')); } },
    head: b => { limb(b, [0, -0.02, 0], [0, 0.36, 0.15], 0.105, 0.066, fur('#b08a5a', [[(v, n) => n.z > 0.25 && v.y > 0.16 && v.y < 0.33, '#f6efe0']]));      /* the neck, and her pale throat */
      b.add(ball(1, 2), M(0, 0.425, 0.2, 0.2, 0, 0, 0.085, 0.088, 0.108), fur('#a88052', [[v => v.y > 0.47, '#8f6a42']]), { round: true });
      b.add(ball(1, 2), M(0, 0.385, 0.32, 0.35, 0, 0, 0.052, 0.052, 0.1), fur('#a07a4e', [[v => v.z > 0.37, '#3a2a24']]), { round: true });                  /* the dark muzzle */
      b.add(ball(1, 1), M(0, 0.355, 0.33, 0.3, 0, 0, 0.038, 0.022, 0.062), solid('#f3ead6'), { round: true });
      b.add(ball(1, 1), M(0, 0.394, 0.418, 0, 0, 0, 0.03, 0.022, 0.02), solid('#1e1416'), { round: true });
      b.add(ball(1, 1), M(0, 0.47, 0.25, 0.3, 0, 0, 0.04, 0.012, 0.05), solid('#8a6440'), { round: true });                                                    /* a darker brow */
      for (const s of [-1, 1]) b.add(ball(1, 1), M(s * 0.064, 0.445, 0.24, 0, 0, 0, 0.014, 0.03, 0.032), solid('#f6ecd8'), { round: true }); },
    eyes: b => { for (const s of [-1, 1]) eye(b, s * 0.072, 0, 0.002, 0.022, null, null); },
    ears: b => { for (const s of [-1, 1]) { const E = M(s * 0.06, 0.02, 0, 0.25, 0, -s * 0.8);
      b.add(ball(1, 2), mul(E, M(0, 0.105, 0, 0, 0, 0, 0.046, 0.112, 0.018)), fur('#b8925e', [[(v, n) => v.y > 0.16, '#5a4232']]), { round: true });
      b.add(ball(1, 1), mul(E, M(0, 0.105, 0.013, 0, 0, 0, 0.032, 0.09, 0.008)), solid('#f0c0a6'), { round: true });
      b.add(ball(1, 1), mul(E, M(0, 0.07, 0.02, 0, 0, 0, 0.018, 0.04, 0.006)), solid('#fff2e6'), { round: true }); } },
    tail: b => { b.add(ball(1, 2), M(0, -0.07, -0.03, 0.35, 0, 0, 0.055, 0.105, 0.036), fur('#fbf4e2', [[(v, n) => n.z < -0.35, '#6a4a32']]), { round: true });
      b.add(ball(1, 1), M(0, -0.12, -0.045, 0.35, 0, 0, 0.04, 0.05, 0.03), solid('#fffaf0'), { round: true }); } });
}
/* ---- the fox: low and long, a narrow face with white cheeks and a ruff, black socks, black backs to her ears, a full
   brush with a white tip; her coat edged with ember light */
export function fox() {
  const red = fur('#c8642a', [[v => v.y < 0.22 && v.z > 0.06, '#f6ecd8'], [v => v.y < 0.2, '#e3a06a'], [v => v.y > 0.335, '#a84e22']]);
  const leg = fur('#b85a26', [[v => v.y < 0.15, '#2a1c1c']]);
  return rig({ mat: mats('#ff7a2e', 1), headAt: [0, 0.31, 0.24], earsAt: [0, 0.12, 0.07], eyesAt: [0, 0.088, 0.13], tailAt: [0, 0.3, -0.25], breath: 2.2, top: 0.4, wag: 1,
    body: b => { b.add(ball(1, 2), M(0, 0.27, 0, 0, 0, 0, 0.095, 0.1, 0.26), red, { round: true }); b.add(ball(1, 2), M(0, 0.26, 0.16, 0, 0, 0, 0.094, 0.11, 0.115), red, { round: true });
      b.add(ball(1, 2), M(0, 0.275, -0.14, 0, 0, 0, 0.1, 0.105, 0.13), red, { round: true });
      for (let i = 0; i < 5; i++) b.add(new THREE.ConeGeometry(0.035, 0.09, 5), M((i - 2) * 0.03, 0.2, 0.24 - Math.abs(i - 2) * 0.012, P + 0.45, 0, (i - 2) * 0.18), solid(i % 2 ? '#fbf4e6' : '#f2e6d0'));   /* the ruff */
      for (const s of [-1, 1]) { b.add(ball(1, 1), M(s * 0.06, 0.25, 0.17, 0, 0, 0, 0.04, 0.07, 0.05), red, { round: true }); b.add(ball(1, 1), M(s * 0.065, 0.25, -0.15, 0, 0, 0, 0.05, 0.085, 0.075), red, { round: true });
        limb(b, [s * 0.05, 0.22, 0.17], [s * 0.05, 0.03, 0.18], 0.025, 0.019, leg); limb(b, [s * 0.058, 0.24, -0.16], [s * 0.056, 0.13, -0.21], 0.04, 0.025, leg); limb(b, [s * 0.056, 0.13, -0.21], [s * 0.054, 0.03, -0.16], 0.022, 0.018, leg);
        for (const z of [0.19, -0.155]) b.add(ball(1, 1), M(s * 0.052, 0.018, z, 0, 0, 0, 0.024, 0.017, 0.032), solid('#24181a'), { round: true }); } },
    head: b => { limb(b, [0, -0.03, -0.02], [0, 0.06, 0.06], 0.065, 0.055, fur('#c8642a', [[(v, n) => n.z > 0.15 && v.y < 0.05, '#f6ecd8']]));
      b.add(ball(1, 2), M(0, 0.077, 0.08, 0, 0, 0, 0.072, 0.064, 0.07), fur('#c8642a', [[v => v.y < 0.05, '#f6ecd8']]), { round: true });
      b.add(new THREE.ConeGeometry(0.036, 0.12, 8), M(0, 0.058, 0.17, P / 2, 0, 0), fur('#c8642a', [[v => v.y < 0.05, '#f6ecd8']]));                        /* the narrow face */
      for (const s of [-1, 1]) { b.add(ball(1, 1), M(s * 0.048, 0.045, 0.1, 0, 0, 0, 0.042, 0.032, 0.052), solid('#f6ecd8'), { round: true });                /* white cheeks */
        b.add(new THREE.ConeGeometry(0.022, 0.06, 5), M(s * 0.085, 0.04, 0.07, 0, 0, s * 1.9), solid('#f8eedc')); }                                          /* and their tufts */
      b.add(ball(1, 1), M(0, 0.066, 0.228, 0, 0, 0, 0.017, 0.014, 0.014), solid('#1a1214'), { round: true });
      b.add(ball(1, 1), M(0, 0.04, 0.2, 0, 0, 0, 0.01, 0.006, 0.02), solid('#2a1c1c'), { round: true });
      for (const s of [-1, 1]) b.add(box(0.008, 0.004, 0.05), M(s * 0.025, 0.084, 0.168, -0.2, s * 0.35, 0), solid('#3a2420')); },                         /* the dark lines from her eyes */
    eyes: b => { for (const s of [-1, 1]) eye(b, s * 0.037, 0, 0, 0.013, '#f0a828', null, 'slit', 0.5); },
    ears: b => { for (const s of [-1, 1]) { const E = M(s * 0.042, 0, 0, -0.1, s * 0.25, -s * 0.3);
      b.add(new THREE.ConeGeometry(0.04, 0.1, 6), mul(E, M(0, 0.05, 0, 0, P / 6, 0, 1, 1, 0.45)), fur('#c8642a', [[(v, n) => n.z < -0.1 || v.y > 0.17, '#2a1c1c']]));    /* black backs */
      b.add(new THREE.ConeGeometry(0.026, 0.066, 6), mul(E, M(0, 0.04, 0.011, 0, P / 6, 0, 1, 1, 0.3)), solid('#f3e2c8')); } },
    tail: b => { for (let i = 0; i < 9; i++) { const k = i / 8, r = 0.045 + 0.045 * Math.sin(P * Math.min(1, k * 1.1));
      b.add(ball(1, 1), M(0, -0.04 - 0.13 * k, -0.05 - 0.3 * k, 0.5, 0, 0, r, r, r * 1.5), solid(k > 0.86 ? '#fbf4e2' : k > 0.72 ? '#b8562a' : i % 2 ? '#c8642a' : '#d27038'), { round: true }); }
      for (let i = 0; i < 4; i++) b.add(new THREE.ConeGeometry(0.03, 0.08, 5), M(Math.sin(i * 1.7) * 0.03, -0.17 + i * 0.008, -0.4 - i * 0.012, -0.9 + i * 0.25, 0, (i - 1.5) * 0.4), solid('#fffaf0')); } });
}
/* ---- a goat: square-bodied, patched, a beard, ridged horns swept back, ears out sideways, a coat of curls. s: size.
   o (chapter two's dairy goats, after the books): ears 'long' (hanging past the jaw), horns false (the buck is hornless),
   collar (a colour: the lead doe's, with a bell), udder, one (the whole goat in one painted piece, for the herd: cheaper,
   and it walks) */
export function goat(c, c2, s, o = {}) {
  const patch = (v, n) => Math.sin(v.x * 7 + v.z * 6 + s * 30) + Math.sin(v.z * 11 - v.y * 5) * 0.6 > 0.35;
  const coat = fur(c, [[v => v.y > 0.95 && Math.abs(v.x) < 0.05, c2], [patch, c2]]), leg = fur(c, [[v => v.y < 0.07, '#3a2c26'], [v => v.y < 0.3, c2]]);
  const curl = (v, n) => coat(v, n).multiplyScalar(1.06);
  const horn = fur('#7a6a56', [[v => Math.sin(v.y * 160) > 0.4, '#5a4a3c']]);
  const K = { mat: mats('#fff0c8', 0.55), headAt: [0, 0.85, 0.36], earsAt: [0, 0.3, 0.12], eyesAt: [0, 0.31, 0.17], tailAt: [0, 0.92, -0.44], breath: 1.4, top: 1.0, wag: 2, bake: true,
    body: b => { b.add(ball(1, 2), M(0, 0.78, 0, 0, 0, 0, 0.21, 0.23, 0.44), coat, { round: true }); b.add(ball(1, 2), M(0, 0.75, 0.22, 0, 0, 0, 0.2, 0.25, 0.2), coat, { round: true });
      /* the curls of the coat, along the back and the flanks */
      const nc = o.one ? 16 : 30;
      for (let i = 0; i < nc; i++) { const z = -0.38 + (i / nc) * 0.7, a = (i * 2.39) % 2.6 - 1.3, f = Math.sqrt(Math.max(0.25, 1 - (z / 0.46) ** 2)), sz = 0.04 * (0.8 + 0.4 * f);
        b.add(ball(1, 0), M(Math.sin(a) * 0.2 * f, 0.78 + Math.cos(a) * 0.215 * f, z, ra(0, 3), ra(0, 3), 0, sz, sz * 0.7, sz), (v, n) => coat(v, n).multiplyScalar(1.06), { round: true }); }
      for (const [x, z] of [[-1, 0.27], [1, 0.27], [-1, -0.3], [1, -0.3]]) { limb(b, [x * 0.11, 0.66, z], [x * 0.1, 0.36, z + 0.01], 0.055, 0.035, leg); limb(b, [x * 0.1, 0.36, z + 0.01], [x * 0.1, 0.06, z + 0.02], 0.032, 0.026, leg);
        b.add(new THREE.CylinderGeometry(0.026, 0.034, 0.05, 6), M(x * 0.1, 0.03, z + 0.03), solid('#2a201e')); }
      if (o.udder) { b.add(ball(1, 2), M(0, 0.55, -0.22, 0, 0, 0, 0.1, 0.08, 0.1), solid('#e8b8a8'), { round: true }); for (const x of [-1, 1]) b.add(cyl(0.012, 0.016, 0.06, 5), M(x * 0.045, 0.47, -0.22), solid('#d89a8a')); } },
    head: b => { limb(b, [0, -0.05, -0.02], [0, 0.26, 0.12], 0.105, 0.08, coat);
      b.add(ball(1, 2), M(0, 0.3, 0.16, 0.5, 0, 0, 0.08, 0.085, 0.125), fur(c, [[v => v.z > 0.25, '#e8dccb']]), { round: true });                 /* a long pale nose */
      b.add(ball(1, 1), M(0, 0.27, 0.27, 0.5, 0, 0, 0.045, 0.035, 0.04), solid('#e8dccb'), { round: true }); b.add(ball(1, 1), M(0, 0.275, 0.305, 0, 0, 0, 0.022, 0.012, 0.01), solid('#4a3430'), { round: true });
      b.add(new THREE.ConeGeometry(0.034, 0.13, 6), M(0, 0.16, 0.24, P, 0, 0), solid(c2)); b.add(new THREE.ConeGeometry(0.022, 0.09, 5), M(0.012, 0.15, 0.235, P, 0, 0.15), solid(c2));   /* the beard */
      b.add(ball(1, 1), M(0, 0.38, 0.11, 0, 0, 0, 0.05, 0.03, 0.04), curl, { round: true });                                                       /* a curl between the horns */
      if (o.horns !== false) for (const sx of [-1, 1]) { const pts = [[sx * 0.035, 0.36, 0.1], [sx * 0.05, 0.43, 0.05], [sx * 0.065, 0.46, -0.02], [sx * 0.08, 0.44, -0.08], [sx * 0.09, 0.39, -0.11]], rr0 = [0.019, 0.016, 0.012, 0.008, 0.004];
        for (let i = 0; i < 4; i++) limb(b, pts[i], pts[i + 1], rr0[i], rr0[i + 1], horn, 6); }
      if (o.collar) { b.add(new THREE.TorusGeometry(0.105, 0.02, 5, 14), M(0, 0.05, 0.02, P / 2 - 0.5, 0, 0), solid(o.collar)); b.add(ball(1, 1), M(0, -0.03, 0.125, 0, 0, 0, 0.032, 0.036, 0.032), solid('#c8a84a'), { round: true }); } },
    eyes: b => { for (const sx of [-1, 1]) eye(b, sx * 0.072, 0, 0, 0.017, '#f0b030', null, 'bar'); },
    ears: o.ears == 'long' ? b => { for (const sx of [-1, 1]) { b.add(ball(1, 1), M(sx * 0.095, -0.07, 0.02, 0.15, 0, sx * 0.22, 0.032, 0.135, 0.018), fur(c, [[patch, c2]]), { round: true }); b.add(ball(1, 1), M(sx * 0.098, -0.06, 0.034, 0.15, 0, sx * 0.22, 0.02, 0.1, 0.006), solid('#e8b8a8'), { round: true }); } }
      : b => { for (const sx of [-1, 1]) { b.add(ball(1, 1), M(sx * 0.1, 0, 0, 0, 0, sx * 1.3, 0.03, 0.09, 0.017), fur(c, [[patch, c2]]), { round: true }); b.add(ball(1, 1), M(sx * 0.1, 0, 0.012, 0, 0, sx * 1.3, 0.018, 0.065, 0.006), solid('#e8b8a8'), { round: true }); } },
    tail: b => { b.add(new THREE.ConeGeometry(0.03, 0.11, 6), M(0, 0.04, -0.01, -0.5, 0, 0), solid(c2)); b.add(ball(1, 1), M(0, 0.09, -0.04, 0, 0, 0, 0.025, 0.03, 0.025), solid(c2), { round: true }); } };
  let g;
  if (o.one) { const at = (b, p) => { const T = M(...p); return { add: (gg, m, cc, op) => b.add(gg, mul(T, m), cc, op) }; };
    g = new THREE.Group(); g.add(made(b => { K.body(b); const H = at(b, K.headAt); K.head(H); K.ears({ add: (gg, m, cc, op) => H.add(gg, mul(M(...K.earsAt), m), cc, op) }); K.eyes({ add: (gg, m, cc, op) => H.add(gg, mul(M(...K.eyesAt), m), cc, op) }); K.tail(at(b, K.tailAt)); }, INKTHIN, K.mat.body));
    g.userData = { one: true }; }
  else g = rig(K);
  g.scale.setScalar(s * 1.05); return g;
}
/* ---- a heron: tall, grey as the water, a neck like a question, a black plume, a yellow dagger of a bill. Faces +z.
   userData: neck, wingL, wingR, legs, body, pose(fold, flap, stoop) */
export function heron() {
  const K = mats('#cfe8ff', 0.75), mk = (fill, mat = K.body) => made(fill, INKTHIN, mat), mat2 = paintMat({ rim: '#cfe8ff', rimK: 0.75, side: THREE.DoubleSide });
  const g = new THREE.Group(), grey = shade2('#6f8090', '#b4c2cc', 0.5, 0.9), dark = vary('#34404e', 0.05), pale = vary('#eef0f0', 0.03), legc = vary('#8a7a52', 0.05);
  const legs = mk(b => { for (const s of [-1, 1]) { limb(b, [s * 0.05, 0.6, -0.01], [s * 0.05, 0.3, 0.01], 0.016, 0.013, legc, 6); limb(b, [s * 0.05, 0.3, 0.01], [s * 0.05, 0.02, 0], 0.012, 0.01, legc, 6);
    for (const a of [-0.5, 0, 0.5]) limb(b, [s * 0.05, 0.012, 0], [s * 0.05 + Math.sin(a) * 0.08, 0.008, Math.cos(a) * 0.08], 0.007, 0.004, legc, 4, false); limb(b, [s * 0.05, 0.012, 0], [s * 0.05, 0.008, -0.05], 0.006, 0.004, legc, 4, false);
    b.add(ball(1, 1), M(s * 0.05, 0.62, 0, 0, 0, 0, 0.03, 0.05, 0.03), grey, { round: true }); } }); g.add(legs);
  const body = new THREE.Group(); body.position.set(0, 0.62, 0); g.add(body);
  body.add(mk(b => {
    b.add(ball(1, 2), M(0, 0.03, 0, -0.45, 0, 0, 0.12, 0.11, 0.26), shade2('#6f8090', '#b8c6d0', -0.06, 0.12), { round: true });
    b.add(ball(1, 1), M(0, 0.06, 0.15, -0.6, 0, 0, 0.09, 0.1, 0.12), pale, { round: true });                                    /* the pale breast */
    for (const s of [-1, 1]) b.add(ball(1, 1), M(s * 0.09, 0.05, -0.03, -0.45, 0, 0, 0.05, 0.085, 0.22), shade2('#56667a', '#a4b4c0', -0.04, 0.12), { round: true });   /* folded coverts */
    for (let i = 0; i < 5; i++) b.add(new THREE.ConeGeometry(0.03, 0.26, 4), M((i - 2) * 0.025, -0.08, -0.25 - Math.abs(i - 2) * 0.01, -1.95 + (i - 2) * 0.05, 0, (i - 2) * 0.08), dark);   /* the long dark tail */
    for (let i = 0; i < 6; i++) b.add(new THREE.ConeGeometry(0.014, 0.2, 4), M((i - 2.5) * 0.02, -0.05, 0.22, 2.75 + (i % 2) * 0.15, 0, (i - 2.5) * 0.08), pale);   /* breast plumes */
  }));
  const neck = new THREE.Group(); neck.position.set(0, 0.1, 0.2); body.add(neck);
  neck.add(mk(b => {
    /* an S of a neck, in tapering pieces that run into each other */
    const pts = [[0, -0.02, -0.03], [0, 0.08, 0.02], [0, 0.17, -0.03], [0, 0.27, -0.01], [0, 0.34, 0.04]], rs = [0.04, 0.03, 0.024, 0.022, 0.026];
    for (let i = 0; i < 4; i++) limb(b, pts[i], pts[i + 1], rs[i], rs[i + 1], pale, 7);
    for (let i = 0; i < 4; i++) b.add(ball(1, 1), M(0, 0.04 + i * 0.07, 0.01 + (i % 2 ? -0.03 : 0.012), 0, 0, 0, 0.008, 0.02, 0.008), dark, { round: true });   /* the dark streaks down the front */
    b.add(ball(1, 1), M(0, 0.36, 0.06, 0, 0, 0, 0.034, 0.032, 0.056), pale, { round: true });
    b.add(new THREE.ConeGeometry(0.016, 0.2, 7), M(0, 0.352, 0.19, P / 2, 0, 0), vary('#e8b840', 0.04));                                     /* the dagger bill */
    for (const s of [-1, 1]) b.add(box(0.008, 0.012, 0.08), M(s * 0.026, 0.375, 0.03, 0.1, 0, 0), dark);                                          /* the black brow */
    b.add(new THREE.ConeGeometry(0.008, 0.15, 4), M(0, 0.372, -0.03, -1.85, 0, 0), dark); b.add(new THREE.ConeGeometry(0.006, 0.12, 4), M(0.008, 0.366, -0.02, -2.0, 0, 0.1), dark);   /* the plume */
    for (const s of [-1, 1]) eye(b, s * 0.028, 0.366, 0.075, 0.009, '#f0d040', null);
  }));
  const wing = s => { const w = new THREE.Group(); w.position.set(s * 0.07, 0.06, 0.02); body.add(w);
    w.add(made(b => { b.add(box(0.64, 0.02, 0.3), M(s * 0.32, 0, -0.02), shade2('#5a6878', '#9aaab6', 0.6, 0.72));
      b.add(ball(1, 1), M(s * 0.18, 0.008, 0.06, 0, 0, 0, 0.2, 0.02, 0.07), grey, { round: true });                                       /* the coverts */
      for (let i = 0; i < 6; i++) b.add(box(0.36, 0.014, 0.065), M(s * (0.66 + i * 0.02), 0, -0.08 + i * 0.045 - 0.12, 0, s * (0.25 - i * 0.1), 0), i < 4 ? dark : vary('#4a5868', 0.05));   /* the long dark flight feathers */
    }, INKTHIN, mat2)); return w; };
  const wingL = wing(-1), wingR = wing(1);
  g.userData = { neck, wingL, wingR, legs, body };
  /* fold: 1 wings shut along the body, 0 spread. flap: radians above level */
  g.userData.pose = (fold, flap = 0, stoop = 0) => {
    for (const [w, s] of [[wingL, -1], [wingR, 1]]) { w.rotation.z = s * (fold * 1.45 - flap); w.rotation.y = s * fold * 1.25; w.scale.setScalar(1 - fold * 0.45); w.visible = fold < 0.9; }   /* folded, the wings are the coverts along the body */
    neck.rotation.x = stoop; legs.visible = true;
  };
  g.userData.pose(1); return g;
}
/* ---- fish, as a fill: n small ones, and big adds the old one. Speckled flanks, a pale belly, fins and a forked tail */
export const fishFill = (n, big) => b => {
  const one = (x, z, l, ry, c0, c1) => { const T = M(x, 0.035, z, 0, ry, 0), add = (g, m, c, op) => b.add(g, mul(T, m), c, op);
    add(ball(1, 2), M(0, 0, 0, 0, 0, 0, l * 0.2, l * 0.14, l * 0.5), shade2(c1, c0, -l * 0.08, l * 0.06), { round: true });
    add(ball(1, 1), M(0, -l * 0.02, l * 0.36, 0, 0, 0, l * 0.13, l * 0.11, l * 0.16), shade2(c1, c0, -l * 0.06, l * 0.05), { round: true });      /* the head */
    for (const s of [-1, 1]) add(new THREE.ConeGeometry(l * 0.1, l * 0.3, 5), M(0, s * l * 0.07, -l * 0.6, P / 2 + s * 0.5, 0, 0, 1, 1, 0.3), shade2(c0, c1, -l * 0.1, l * 0.1));   /* the forked tail */
    add(new THREE.ConeGeometry(l * 0.07, l * 0.2, 4), M(0, l * 0.15, -l * 0.02, -0.7, 0, 0, 0.3, 1, 1), vary(c0, 0.05));                              /* the back fin */
    for (const s of [-1, 1]) { add(new THREE.ConeGeometry(l * 0.05, l * 0.14, 4), M(s * l * 0.14, -l * 0.06, l * 0.22, -1.2, s * 0.6, 0, 1, 1, 0.3), vary(c1, 0.05));
      eye(b && { add }, s * l * 0.105, l * 0.02, l * 0.44, l * 0.035, '#e8d890', null);
      add(ball(1, 1), M(s * l * 0.15, -l * 0.005, -l * 0.02, 0, 0, 0, l * 0.06, l * 0.035, l * 0.4), solid('#e09a9a'), { round: true });          /* a rosy stripe down the side */
      for (let i = 0; i < 6; i++) add(ball(1, 0), M(s * l * 0.17, l * (0.03 - (i % 3) * 0.035), l * (0.25 - i * 0.09), 0, 0, 0, l * 0.022, l * 0.022, l * 0.022), solid(i % 2 ? '#c0503a' : '#3a3428')); } };   /* speckles */
  for (let i = 0; i < n; i++) one(-0.05 + i * 0.09, i * 0.03, 0.17, 0.3 + i * 0.5, '#6a7f6e', '#ece4c0');
  if (big) one(0.0, -0.09, 0.36, 1.4, '#4a4a3c', '#b8a874');
};
/* ---- a little alive: breathing, blinking, an ear flicked, the tail, and the head turned to me while I look at it */
const hw = new THREE.Vector3(), fw = new THREE.Vector3();
export function alive(a, dt, t) {
  const u = a.userData; if (!a.visible || u.one) return;
  if (RM) { u.eyes.scale.y = u.sleepy ? 0.12 : 1; return; }
  u.body.scale.set(1 + Math.sin(t * u.breath + u.ph) * 0.008, 1 + Math.sin(t * u.breath + u.ph) * 0.014, 1);
  /* blink; asleep, the eyes stay shut but for a look now and then */
  u.blink -= dt; if (u.blink < 0) u.blink = u.sleepy ? ra(5, 9) : ra(2.2, 5.5);
  u.eyes.scale.y = u.sleepy ? (u.blink < 1.4 && u.blink > 0.2 ? 1 : 0.12) : u.blink < 0.13 ? 0.12 : 1;
  /* an ear flicked back, now and then, and a slow listening turn */
  u.flick -= dt; if (u.flick < 0) { u.flick = ra(1.8, 5); u.fk = 0.25; } u.fk = Math.max(0, u.fk - dt);
  u.ears.rotation.x = -Math.sin(u.fk / 0.25 * P) * 0.45; u.ears.rotation.y = Math.sin(t * 0.7 + u.ph) * 0.12;
  if (u.wag) u.tail.rotation.z = Math.sin(t * (u.wag > 1 ? 7 : 1.6) + u.ph) * (u.wag > 1 ? (Math.sin(t * 0.5 + u.ph) > 0.3 ? 0.4 : 0) : 0.15);
  /* the head: what the chapter set it to, and toward me while I look at it */
  const h = u.head; if (h.rotation.y !== u.hy) u.hb = h.rotation.y;
  h.getWorldPosition(hw); camera.getWorldDirection(fw); const dx = camera.position.x - hw.x, dz = camera.position.z - hw.z, dd = Math.hypot(dx, dz, camera.position.y - hw.y) || 1;
  const looking = -(fw.x * dx + fw.y * (camera.position.y - hw.y) + fw.z * dz) / dd > 0.94 && dd < 30;
  let want = 0; if (looking) { let y = Math.atan2(dx, dz) - a.rotation.y - u.hb; y = Math.atan2(Math.sin(y), Math.cos(y)); want = clamp(y, -1, 1); }
  u.turn += (want - u.turn) * Math.min(1, dt * (looking ? 2.2 : 1)); h.rotation.y = u.hy = u.hb + u.turn;
}
