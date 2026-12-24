/* the animals of chapter one, each one itself: the doe with her pale throat, dark muzzle and white flag of a tail; the fox
   in her black socks with the white tip to her brush; the goats, patched and bearded, with their sideways ears. Each is a
   few painted pieces in the toon paint with its ink (a body, a head on its neck, ears, eyes, a tail), so that each can
   be a little alive even standing still: it breathes, blinks, flicks an ear, and turns its head to me when I look at it.
   alive(a, dt, t) does that, after the chapter has put the animal where it is. */
import { THREE, RM, C, clamp } from '../world3d/core/base.js';
import { camera } from '../world3d/core/gfx.js';
import { M, cyl, ball, made, MAT, INKTHIN } from '../world3d/world/paint.js';

const P = Math.PI;
let seed = 4111; const rn = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }, ra = (a, b) => a + (b - a) * rn();
const up = new THREE.Vector3(0, 1, 0), mul = (a, b) => new THREE.Matrix4().multiplyMatrices(a, b);
function limb(b, a, c, r0, r1, col, seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...c), d = B.clone().sub(A), L = d.length();
  b.add(cyl(r1, r0, L, seg), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(up, d.normalize()), new THREE.Vector3(1, 1, 1)), col);
}
/* a colour by where on the body: rules [test(v, n), colour], the first that holds; a touch of grain so it reads as fur */
const fur = (base, rules = []) => { const B = C(base), R = rules.map(([f, c]) => [f, C(c)]), t = new THREE.Color();
  return (v, n) => { let c = B; for (const [f, cc] of R) if (f(v, n)) { c = cc; break; } return t.copy(c).multiplyScalar(0.96 + rn() * 0.08); }; };
const solid = h => fur(h);
const piece = (fill, ink = INKTHIN) => made(fill, ink, MAT);
function rig(o) {
  const g = new THREE.Group(), body = piece(o.body); g.add(body);
  const head = new THREE.Group(); head.position.set(...o.headAt); g.add(head);
  const ears = new THREE.Group(); ears.position.set(...o.earsAt); head.add(ears);
  const eyes = new THREE.Group(); eyes.position.set(...o.eyesAt); head.add(eyes);
  /* far off (the goats), ears and eyes are baked into the head: two fewer draws each, and no blink to see */
  const at = (b, p) => { const T = M(...p); return { add: (gg, m, c, op) => b.add(gg, mul(T, m), c, op) }; };
  if (o.bake) head.add(piece(b => { o.head(b); o.ears(at(b, o.earsAt)); o.eyes(at(b, o.eyesAt)); }));
  else { head.add(piece(o.head)); ears.add(piece(o.ears)); eyes.add(piece(o.eyes, null)); }
  const tail = new THREE.Group(); tail.position.set(...o.tailAt); g.add(tail); tail.add(piece(o.tail));
  g.userData = { body, head, ears, eyes, tail, breath: o.breath, top: o.top, hb: 0, hy: 0, turn: 0, blink: ra(1, 4), flick: ra(2, 6), fk: 0, ph: ra(0, 6), sleepy: false, wag: o.wag || 0 };
  return g;
}
/* ---- the doe: long in the leg, deep in the chest, ears like two leaves */
export function doe() {
  const tan = fur('#b08a5a', [[(v, n) => v.z < -0.42 && v.y < 1.02 && Math.abs(n.x) < 0.75, '#f3ead6'], [v => v.y < 0.74, '#efe2c6'], [v => v.y > 1.02, '#94704a']]);
  const leg = fur('#a07a4e', [[v => v.y < 0.1, '#3a2a24'], [(v, n) => n.z < -0.5 && v.y < 0.5, '#e8dcc4']]);
  return rig({ headAt: [0, 1.0, 0.42], earsAt: [0, 0.5, 0.18], eyesAt: [0, 0.445, 0.245], tailAt: [0, 1.0, -0.52], breath: 1.6, top: 1.1,
    body: b => { b.add(ball(1, 2), M(0, 0.88, 0, 0, 0, 0, 0.19, 0.21, 0.5), tan, { round: true }); b.add(ball(1, 2), M(0, 0.87, 0.3, 0, 0, 0, 0.18, 0.23, 0.22), tan, { round: true }); b.add(ball(1, 2), M(0, 0.91, -0.3, 0, 0, 0, 0.2, 0.22, 0.24), tan, { round: true });
      for (const s of [-1, 1]) { limb(b, [s * 0.09, 0.82, 0.32], [s * 0.085, 0.42, 0.35], 0.05, 0.03, leg); limb(b, [s * 0.085, 0.42, 0.35], [s * 0.08, 0.04, 0.33], 0.028, 0.02, leg);
        limb(b, [s * 0.1, 0.88, -0.32], [s * 0.09, 0.45, -0.45], 0.075, 0.035, leg); limb(b, [s * 0.09, 0.45, -0.45], [s * 0.085, 0.04, -0.37], 0.028, 0.02, leg);
        for (const z of [0.33, -0.37]) b.add(ball(1, 1), M(s * 0.082, 0.03, z + 0.01, 0, 0, 0, 0.026, 0.03, 0.035), solid('#2e2220'), { round: true }); } },
    head: b => { limb(b, [0, -0.02, 0], [0, 0.36, 0.15], 0.1, 0.06, fur('#b08a5a', [[(v, n) => n.z > 0.25 && v.y > 0.16 && v.y < 0.33, '#f6efe0']]));      /* the neck, and her pale throat */
      b.add(ball(1, 2), M(0, 0.42, 0.2, 0.2, 0, 0, 0.078, 0.082, 0.105), fur('#a88052', [[v => v.y > 0.47, '#8f6a42']]), { round: true });
      b.add(ball(1, 2), M(0, 0.385, 0.32, 0.35, 0, 0, 0.05, 0.05, 0.1), fur('#a07a4e', [[v => v.z > 0.37, '#3a2a24']]), { round: true });                  /* the dark muzzle */
      b.add(ball(1, 1), M(0, 0.355, 0.33, 0.3, 0, 0, 0.036, 0.02, 0.06), solid('#f3ead6'), { round: true });
      b.add(ball(1, 1), M(0, 0.392, 0.415, 0, 0, 0, 0.026, 0.02, 0.018), solid('#1e1416'), { round: true });
      for (const s of [-1, 1]) b.add(ball(1, 1), M(s * 0.06, 0.445, 0.24, 0, 0, 0, 0.012, 0.028, 0.03), solid('#efe2c6'), { round: true }); },
    eyes: b => { for (const s of [-1, 1]) { b.add(ball(1, 1), M(s * 0.068, 0, 0, 0, 0, 0, 0.012, 0.02, 0.022), solid('#1a1214'), { round: true }); b.add(ball(0.006, 1), M(s * 0.078, 0.008, 0.01), solid('#ffffff')); } },
    ears: b => { for (const s of [-1, 1]) { const E = M(s * 0.06, 0.02, 0, 0.25, 0, -s * 0.8);
      b.add(ball(1, 2), mul(E, M(0, 0.11, 0, 0, 0, 0, 0.042, 0.12, 0.016)), fur('#b8925e', [[(v, n) => v.y > 0.15, '#5a4232']]), { round: true });
      b.add(ball(1, 1), mul(E, M(0, 0.1, 0.012, 0, 0, 0, 0.028, 0.085, 0.008)), solid('#e8b49a'), { round: true }); } },
    tail: b => b.add(ball(1, 1), M(0, -0.07, -0.03, 0.35, 0, 0, 0.05, 0.1, 0.032), fur('#fbf4e2', [[(v, n) => n.z < -0.35, '#6a4a32']]), { round: true }) });
}
/* ---- the fox: low and long, a narrow face with white cheeks, black socks, black backs to her ears, a white tip */
export function fox() {
  const red = fur('#c8642a', [[v => v.y < 0.22 && v.z > 0.06, '#f6ecd8'], [v => v.y < 0.2, '#e3a06a'], [v => v.y > 0.335, '#a84e22']]);
  const leg = fur('#b85a26', [[v => v.y < 0.15, '#2a1c1c']]);
  return rig({ headAt: [0, 0.31, 0.24], earsAt: [0, 0.12, 0.07], eyesAt: [0, 0.088, 0.13], tailAt: [0, 0.3, -0.25], breath: 2.2, top: 0.4, wag: 1,
    body: b => { b.add(ball(1, 2), M(0, 0.27, 0, 0, 0, 0, 0.09, 0.095, 0.26), red, { round: true }); b.add(ball(1, 2), M(0, 0.26, 0.16, 0, 0, 0, 0.088, 0.105, 0.11), red, { round: true });
      for (const s of [-1, 1]) { limb(b, [s * 0.05, 0.24, 0.17], [s * 0.05, 0.02, 0.18], 0.024, 0.017, leg); limb(b, [s * 0.058, 0.27, -0.15], [s * 0.056, 0.13, -0.21], 0.045, 0.024, leg); limb(b, [s * 0.056, 0.13, -0.21], [s * 0.054, 0.02, -0.16], 0.02, 0.016, leg);
        for (const z of [0.19, -0.155]) b.add(ball(1, 1), M(s * 0.052, 0.015, z, 0, 0, 0, 0.02, 0.015, 0.028), solid('#24181a'), { round: true }); } },
    head: b => { limb(b, [0, -0.03, -0.02], [0, 0.06, 0.06], 0.06, 0.05, fur('#c8642a', [[(v, n) => n.z > 0.15 && v.y < 0.05, '#f6ecd8']]));
      b.add(ball(1, 2), M(0, 0.075, 0.08, 0, 0, 0, 0.068, 0.06, 0.068), fur('#c8642a', [[v => v.y < 0.05, '#f6ecd8']]), { round: true });
      b.add(new THREE.ConeGeometry(0.034, 0.12, 7), M(0, 0.058, 0.17, P / 2, 0, 0), fur('#c8642a', [[v => v.y < 0.05, '#f6ecd8']]));                        /* the narrow face */
      for (const s of [-1, 1]) b.add(ball(1, 1), M(s * 0.045, 0.045, 0.1, 0, 0, 0, 0.04, 0.03, 0.05), solid('#f6ecd8'), { round: true });                    /* white cheeks */
      b.add(ball(0.015, 1), M(0, 0.06, 0.228), solid('#1a1214'), { round: true }); },
    eyes: b => { for (const s of [-1, 1]) { b.add(ball(1, 1), M(s * 0.036, 0, 0, 0, s * 0.5, 0, 0.012, 0.011, 0.01), solid('#e0a030'), { round: true }); b.add(ball(1, 1), M(s * 0.04, 0, 0.006, 0, 0, 0, 0.004, 0.009, 0.004), solid('#140c0c')); b.add(ball(0.0035, 1), M(s * 0.042, 0.005, 0.01), solid('#ffffff')); } },
    ears: b => { for (const s of [-1, 1]) { const E = M(s * 0.04, 0, 0, -0.1, s * 0.25, -s * 0.3);
      b.add(new THREE.ConeGeometry(0.034, 0.09, 4), mul(E, M(0, 0.045, 0, 0, P / 4, 0, 1, 1, 0.45)), fur('#c8642a', [[(v, n) => n.z < -0.1 || v.y > 0.16, '#2a1c1c']]));    /* black backs */
      b.add(new THREE.ConeGeometry(0.022, 0.06, 4), mul(E, M(0, 0.038, 0.01, 0, P / 4, 0, 1, 1, 0.3)), solid('#f3e2c8')); } },
    tail: b => { for (let i = 0; i < 7; i++) { const k = i / 6, r = 0.04 + 0.032 * Math.sin(P * Math.min(1, k * 1.15));
      b.add(ball(1, 1), M(0, -0.04 - 0.13 * k, -0.05 - 0.27 * k, 0.5, 0, 0, r, r, r * 1.5), solid(k > 0.85 ? '#fbf4e2' : k > 0.7 ? '#b8562a' : '#c8642a'), { round: true }); } } });
}
/* ---- a goat: square-bodied, patched, a beard, horns swept back, ears out sideways. s: size */
/* ---- a goat: square-bodied, patched, a beard, horns swept back, ears out sideways. s: size. o (chapter two's dairy
   goats, after the books): ears 'long' (hanging past the jaw), horns false (the buck is hornless), collar (a colour: the
   lead doe's, with a bell), udder, one (the whole goat in one painted piece, for the herd: cheaper, and it walks) */
export function goat(c, c2, s, o = {}) {
  const patch = (v, n) => Math.sin(v.x * 7 + v.z * 6 + s * 30) + Math.sin(v.z * 11 - v.y * 5) * 0.6 > 0.35;
  const coat = fur(c, [[v => v.y > 0.95 && Math.abs(v.x) < 0.05, c2], [patch, c2]]), leg = fur(c, [[v => v.y < 0.07, '#3a2c26'], [v => v.y < 0.3, c2]]);
  const K = { headAt: [0, 0.85, 0.36], earsAt: [0, 0.3, 0.12], eyesAt: [0, 0.31, 0.17], tailAt: [0, 0.92, -0.44], breath: 1.4, top: 1.0, wag: 2, bake: true,
    body: b => { b.add(ball(1, 2), M(0, 0.78, 0, 0, 0, 0, 0.2, 0.22, 0.44), coat, { round: true }); b.add(ball(1, 1), M(0, 0.75, 0.22, 0, 0, 0, 0.19, 0.24, 0.2), coat, { round: true });
      for (const [x, z] of [[-1, 0.27], [1, 0.27], [-1, -0.3], [1, -0.3]]) { limb(b, [x * 0.11, 0.66, z], [x * 0.1, 0.04, z + 0.02], 0.045, 0.028, leg); b.add(ball(1, 1), M(x * 0.1, 0.03, z + 0.03, 0, 0, 0, 0.03, 0.03, 0.04), solid('#2a201e'), { round: true }); }
      if (o.udder) { b.add(ball(1, 1), M(0, 0.55, -0.22, 0, 0, 0, 0.1, 0.08, 0.1), solid('#e8b8a8'), { round: true }); for (const x of [-1, 1]) b.add(cyl(0.012, 0.016, 0.06, 5), M(x * 0.045, 0.47, -0.22), solid('#d89a8a')); } },
    head: b => { limb(b, [0, -0.05, -0.02], [0, 0.26, 0.12], 0.1, 0.075, coat);
      b.add(ball(1, 2), M(0, 0.3, 0.16, 0.5, 0, 0, 0.075, 0.08, 0.12), fur(c, [[v => v.z > 0.25, '#e8dccb']]), { round: true });                 /* a long pale nose */
      b.add(new THREE.ConeGeometry(0.03, 0.12, 5), M(0, 0.16, 0.24, P, 0, 0), solid(c2));                                                           /* the beard */
      if (o.horns !== false) for (const sx of [-1, 1]) { limb(b, [sx * 0.035, 0.37, 0.1], [sx * 0.05, 0.45, 0.02], 0.016, 0.012, solid('#6a5a4a')); limb(b, [sx * 0.05, 0.45, 0.02], [sx * 0.07, 0.43, -0.08], 0.012, 0.005, solid('#6a5a4a')); }
      if (o.collar) { b.add(new THREE.TorusGeometry(0.1, 0.018, 4, 12), M(0, 0.05, 0.02, P / 2 - 0.5, 0, 0), solid(o.collar)); b.add(cyl(0.025, 0.035, 0.05, 6), M(0, -0.03, 0.12), solid('#b89a4a')); } },
    eyes: b => { for (const sx of [-1, 1]) { b.add(ball(1, 1), M(sx * 0.07, 0, 0, 0, 0, 0, 0.01, 0.014, 0.016), solid('#d8b040'), { round: true }); b.add(ball(1, 1), M(sx * 0.079, 0, 0.002, 0, 0, 0, 0.003, 0.004, 0.011), solid('#140c0c')); } },
    ears: o.ears == 'long' ? b => { for (const sx of [-1, 1]) b.add(ball(1, 1), M(sx * 0.095, -0.07, 0.02, 0.15, 0, sx * 0.22, 0.028, 0.13, 0.016), fur(c, [[patch, c2]]), { round: true }); }
      : b => { for (const sx of [-1, 1]) b.add(ball(1, 1), M(sx * 0.1, 0, 0, 0, 0, sx * 1.3, 0.025, 0.085, 0.015), fur(c, [[patch, c2]]), { round: true }); },
    tail: b => b.add(new THREE.ConeGeometry(0.025, 0.1, 5), M(0, 0.04, -0.01, -0.5, 0, 0), solid(c2)) };
  let g;
  if (o.one) { const at = (b, p) => { const T = M(...p); return { add: (gg, m, cc, op) => b.add(gg, mul(T, m), cc, op) }; };
    g = new THREE.Group(); g.add(piece(b => { K.body(b); const H = at(b, K.headAt); K.head(H); K.ears({ add: (gg, m, cc, op) => H.add(gg, mul(M(...K.earsAt), m), cc, op) }); K.eyes({ add: (gg, m, cc, op) => H.add(gg, mul(M(...K.eyesAt), m), cc, op) }); K.tail(at(b, K.tailAt)); }));
    g.userData = { one: true }; }
  else g = rig(K);
  g.scale.setScalar(s * 1.05); return g;
}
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
