/* hands: two cartoon hands with ink lines, seen in first person, and whatever they hold. A region gives each thing that
   can be carried a small model (heldModel). The right hand takes first, then the left. They reach when a thing is used,
   and warm themselves at a fire when I sit. */
import { THREE, RM, clamp, rr, rnd } from './base.js';
import { camera, Q, onResize } from './gfx.js';
import { S, G } from './state.js';
import { P } from './player.js';
import { firstPerson } from './camera.js';
import { Builder, M, box, cyl, ball, shade2, vary, painted, paintMat } from '../world/paint.js';

const hands = new THREE.Group(); camera.add(hands);
const HMAT = paintMat({ hands: true }), HMAT2 = paintMat({ hands: true, side: THREE.DoubleSide }), HINK = paintMat({ outline: true, hands: true, w: 0.011, min: 0.003 });
const handR = new THREE.Group(), handL = new THREE.Group(), held = {}, meta = {};
{
  const part = (fill, ink = HINK) => { const b = new Builder(); fill(b); const m = painted(b.build(), ink, HMAT); m.frustumCulled = false; if (m.userData.ink) m.userData.ink.frustumCulled = false; return m; };
  const skin = vary('#e2bd92', 0.03);
  const hand = side => {
    const g = new THREE.Group();
    /* the hand itself */
    g.add(part(b => {
      b.add(ball(1, 2), M(0, 0, -0.02, 0, 0, 0, 0.052, 0.033, 0.068), skin, { round: true });
      b.add(ball(1, 2), M(0, 0.014, -0.086, 0.5, 0, 0, 0.047, 0.026, 0.032), skin, { round: true });
      b.add(ball(1, 1), M(-0.052, 0.014, -0.03, 0, 0.5, 0, 0.02, 0.02, 0.036), skin, { round: true });
    }));
    /* the coat sleeve, or (sleeves pushed up, or the coat left on its peg) a bare forearm */
    const sleeve = part(b => { b.add(cyl(0.05, 0.06, 0.32, 9), M(0, -0.012, 0.215, Math.PI / 2, 0, 0), shade2('#7a4226', '#a05a30', -0.06, 0.04)); b.add(cyl(0.062, 0.062, 0.04, 9), M(0, -0.012, 0.06, Math.PI / 2, 0, 0), vary('#5a301e', 0.03)); });
    const bare = part(b => { b.add(cyl(0.04, 0.05, 0.32, 9), M(0, -0.012, 0.215, Math.PI / 2, 0, 0), skin); b.add(cyl(0.064, 0.064, 0.05, 9), M(0, -0.012, 0.35, Math.PI / 2, 0, 0), vary('#a05a30', 0.04)); });
    /* what work leaves: fine lines on the knuckles, ash in the creases, soil that stays, clay to the elbow, a shine of water */
    const dark = (c, pts, s) => part(b => pts.forEach(([x, y, z, w, d, r]) => b.add(box(w, 0.0025, d), M(x, y, z, 0, r || 0, 0), vary(c, 0.04))), null);
    const cracked = dark('#8a5a3e', [[-0.022, 0.0335, -0.03, 0.02, 0.003, 0.4], [0.004, 0.0345, -0.036, 0.022, 0.003, -0.2], [0.026, 0.032, -0.026, 0.018, 0.003, 0.3], [-0.01, 0.034, -0.012, 0.016, 0.003, -0.5], [0.014, 0.0335, -0.006, 0.014, 0.003, 0.6]]);
    const ash = part(b => [[-0.02, 0.031, -0.05, 0.02], [0.016, 0.032, -0.044, 0.017], [0, 0.033, -0.004, 0.022], [0.024, 0.03, 0.012, 0.014]].forEach(([x, y, z, r]) => b.add(ball(1, 1), M(x, y, z, 0, 0, 0, r, 0.003, r * 0.8), vary('#9a968f', 0.06), { round: true })), null);
    const soil = part(b => { [[-0.03, 0.026, -0.108], [-0.01, 0.03, -0.114], [0.012, 0.03, -0.113], [0.031, 0.026, -0.106]].forEach(([x, y, z]) => b.add(ball(1, 1), M(x, y, z, 0.5, 0, 0, 0.008, 0.003, 0.006), vary('#3d2e22', 0.05), { round: true })); [[-0.014, 0.0345, -0.048, 0.03, 0.002, 0.15], [0.012, 0.0345, -0.05, 0.026, 0.002, -0.1]].forEach(([x, y, z, w, d, r]) => b.add(box(w, 0.002, d), M(x, y, z, 0, r, 0), vary('#4a3626', 0.05))); }, null);
    const clay = part(b => { const c = vary('#d9cdb8', 0.05);
      b.add(ball(1, 2), M(0, 0, -0.02, 0, 0, 0, 0.0535, 0.0345, 0.0695), c, { round: true }); b.add(ball(1, 2), M(0, 0.014, -0.086, 0.5, 0, 0, 0.0485, 0.0275, 0.0335), c, { round: true });
      b.add(ball(1, 1), M(-0.052, 0.014, -0.03, 0, 0.5, 0, 0.0215, 0.0215, 0.0375), c, { round: true }); b.add(cyl(0.0415, 0.05, 0.22, 9), M(0, -0.012, 0.165, Math.PI / 2, 0, 0), c); }, null);
    for (const m of [bare, cracked, ash, soil, clay]) m.visible = false;
    g.add(sleeve, bare, cracked, ash, soil, clay); g.userData = { sleeve, bare, cracked, ash, soil, clay }; if (side < 0) g.scale.x = -1; return g;
  };
  handR.add(hand(1)); handL.add(hand(-1)); hands.add(handR, handL);
}
/* what the body has become, from the flags (core/body.js calls this) */
export function handMarks(o) {
  for (const h of [handR, handL]) { const u = h.children[0].userData; u.sleeve.visible = !o.sleeves; u.bare.visible = !!o.sleeves && !o.clay; u.cracked.visible = !!o.cracked && !o.clay; u.ash.visible = !!o.ash && !o.clay; u.soil.visible = !!o.soil && !o.clay; u.clay.visible = !!o.clay; }
  HMAT.uniforms.uGlowAdd.value = o.wet ? 0.12 : 0;
}
/* a load for two hands (a log, a bucket, a hod of cob): give it a shape once, then hold it by name. The walk slows. */
export function carry(name, fill, opt = {}) { if (name && fill && !held[name]) heldModel(name, fill, Object.assign({ two: true, pos: [-0.14, 0.03, -0.1], load: 1 }, opt)); }
export const loaded = () => { const k = S.held.R; return !!(k && meta[k] && meta[k].load); };
/* give a carried thing its shape. fill(b) adds forms to a builder, about a hand's size (metres), sitting on the palm.
   opt: pos [x,y,z], rot [x,y,z], ink (false for soft things), two (it wants the other hand under it too) */
export function heldModel(id, fill, opt = {}) {
  const make = parent => {
    const b = new Builder(); fill(b); const m = painted(b.build(), opt.ink === false ? null : HINK, HMAT2); m.frustumCulled = false; if (m.userData.ink) m.userData.ink.frustumCulled = false;
    const p = opt.pos || [0, 0.04, -0.03]; m.position.set(p[0], p[1], p[2]); if (opt.rot) m.rotation.set(opt.rot[0], opt.rot[1], opt.rot[2]); m.visible = false; parent.add(m); return m;
  };
  held[id] = { R: make(handR), L: make(handL) }; meta[id] = opt; if (opt.load) held[id].L.visible = false;
  if (opt.extra) { opt.extra(held[id].R); opt.extra(held[id].L); }
}
/* the match and its small flat flame: built in, since striking is the hands' own act */
let match, flameG;
{
  const b = new Builder(); b.add(cyl(0.004, 0.004, 0.11, 5), M(0, 0.055, 0), vary('#f0e2c0', 0.03)); b.add(ball(0.008, 1), M(0, 0.112, 0), vary('#9A4B2A', 0.03), { round: true });
  match = painted(b.build(), null, HMAT2); match.frustumCulled = false; match.position.set(0, 0.03, -0.06); match.rotation.set(-0.25, 0, -0.2); match.visible = false; handR.add(match);
  flameG = new THREE.Group(); flameG.position.set(0, 0.12, 0); match.add(flameG);
  [['#E9A24E', 1], ['#FFD58A', 0.66], ['#FBF4E2', 0.36]].forEach(([c, k], i) => {
    const sh = new THREE.Shape(); sh.moveTo(0, 0.07 * k); sh.quadraticCurveTo(0.03 * k, 0.03 * k, 0.018 * k, 0.006); sh.quadraticCurveTo(0, -0.012 * k, -0.018 * k, 0.006); sh.quadraticCurveTo(-0.03 * k, 0.03 * k, 0, 0.07 * k);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 6), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, depthTest: false })); m.renderOrder = 30 + i; m.frustumCulled = false; flameG.add(m);
  });
}
export const HV = { d: 0.5, hw: 0.16, hh: 0.35, s: 1, show: 0, showL: 0, pop: 0, matchT: 0, out: 0 };
export function strike(sec = 3.4, out = 0) { HV.matchT = sec; HV.out = out; }     /* out: the flame dies after this many seconds lit (wind) */
export function handPop() { HV.pop = 1; }
onResize(() => { HV.hh = Math.tan(camera.fov * Math.PI / 360) * HV.d; HV.hw = HV.hh * camera.aspect; HV.s = clamp(HV.hw * 5.2, 0.7, 1.25); });
const q1 = new THREE.Quaternion();
export function poseHands(dt, t) {
  hands.visible = firstPerson() && G.started && !G.ended && !G.lying && G.vision != 'dream'; if (!hands.visible) return;
  const kR = S.held.R, kL = S.held.L, striking = HV.matchT > 0; if (striking) HV.matchT -= dt;
  for (const id in held) { held[id].R.visible = kR == id && !striking; held[id].L.visible = kL == id && !meta[id].load; }
  match.visible = striking;
  const lit = striking && HV.matchT < 2.5 && !(HV.out && HV.matchT < 2.5 - HV.out); flameG.visible = lit;
  if (lit) { const f = RM ? 1 : 0.9 + 0.12 * Math.sin(t * 17) + 0.06 * Math.sin(t * 31); flameG.scale.set(1.5 * f, 1.5 * (2 - f), 1); flameG.quaternion.copy(match.getWorldQuaternion(q1).invert()).multiply(camera.quaternion); }
  P.load = kR && meta[kR] && meta[kR].load ? 1 : 0;
  HV.pop = Math.max(0, HV.pop - dt * 2.2); { const e = HV.pop, c = Math.cos(e * 10) * e; for (const id in held) { held[id].R.scale.set(1 - 0.22 * c, 1 + 0.4 * c, 1 - 0.22 * c); held[id].L.scale.copy(held[id].R.scale); } }
  const reach = Math.sin(clamp(P.reach, 0, 1) * Math.PI), warm = G.sitting && G.warmHands ? P.sit : 0, two = !!kL || (kR && meta[kR] && meta[kR].two) || striking || warm > 0, load = kR && meta[kR] && meta[kR].load ? 1 : 0;
  HV.show += ((kR || striking || warm > 0 || P.reach > 0.02 ? 1 : 0) - HV.show) * Math.min(1, dt * 7);
  HV.showL += ((two ? 1 : 0) - HV.showL) * Math.min(1, dt * 7);
  const w = clamp(P.speed / 2.6, 0, 1), sx = RM ? 0 : Math.sin(P.ph) * 0.012 * w, sy = RM ? 0 : Math.abs(Math.cos(P.ph)) * 0.014 * w + Math.sin(t * 1.6) * 0.004;
  const bx = Math.min(HV.hw * 0.56, 0.3) * (1 - 0.3 * load), by = -HV.hh * (0.44 + 0.36 * warm + 0.1 * load), s = HV.s;   /* sat down, both hands are held out to the warmth */
  handR.scale.setScalar(s); handL.scale.setScalar(s);
  handR.position.set(bx - bx * 0.75 * reach + sx, by - (1 - HV.show) * HV.hh * 1.7 + HV.hh * 0.3 * reach + sy, -HV.d - 0.16 * reach);
  handR.rotation.set(0.5 - 0.25 * reach + (striking ? 0.15 : 0) + 0.35 * warm, 0.32 + 0.2 * reach, -0.08);
  handL.position.set(-bx - sx, by - (1 - HV.showL) * HV.hh * 1.7 + sy * 0.8, -HV.d);
  handL.rotation.set(0.5 + 0.35 * warm, -0.32, 0.08);
}
