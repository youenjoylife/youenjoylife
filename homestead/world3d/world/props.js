/* props: the things many places share. Everything still is baked into two meshes (solids, and leaves that sway), so the
   whole land is a few draw calls. Trees and cairns are here; a region adds its own forms to the same two builders. */
import { THREE, C, clamp, sm, rnd, rr } from '../core/base.js';
import { Builder, M, cyl, ball, shade2, vary, painted, INK, INKLEAF } from './paint.js';
import { hgt } from './land.js';
import { outdoors } from './sky.js';

export const SOLID = new Builder(), LEAF = new Builder();
export const colliders = [];                       /* outdoors: circles the walker slides round: [x,z,r] */
export const blockers = [];                        /* outdoors: spheres the third-person camera keeps out of: [x,y,z,r] */
export const stoneC = vary('#b3a492', 0.12), wood = vary('#9a7850', 0.1), woodD = vary('#7c5e46', 0.1);

export function tree(x, z, sc = 1, far = false) {
  const y = hgt(x, z), lean = rr(-0.12, 0.12), th = rr(2.2, 3.1) * sc, tr = rr(0.26, 0.36) * sc, ry = rnd() * 6.28;
  const tc = shade2('#4a2f2a', '#8A4E1E', y, y + th);
  SOLID.add(cyl(tr * 0.62, tr * 1.25, th, 7), M(x, y + th / 2, z, lean, ry, lean * 0.6), tc);
  SOLID.add(cyl(tr * 0.3, tr * 0.5, th * 0.6, 5), M(x + Math.cos(ry) * 0.6 * sc, y + th * 0.95, z + Math.sin(ry) * 0.6 * sc, 0.2, ry, -0.75), tc);
  const top = y + th, n = far ? 4 : 7, cs = ['#4C6A33', '#6F8A4E', '#5b7a3e', '#86964a', '#3f5c34', '#6F8A4E', '#9a9a48'];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + rnd(), d = (i == 0 ? 0 : rr(0.7, 1.5)) * sc, r = (i == 0 ? rr(1.5, 1.9) : rr(0.95, 1.45)) * sc, by = top + (i == 0 ? rr(0.7, 1.1) : rr(-0.2, 1.3)) * sc;
    const base = C(cs[(i + (x > 0 ? 2 : 0)) % cs.length]), dk = base.clone().multiplyScalar(0.72), t = new THREE.Color(), cy = by;
    LEAF.add(ball(r, far ? 1 : 2), M(x + Math.cos(a) * d, by, z + Math.sin(a) * d, rnd(), rnd() * 6, rnd(), 1, rr(0.72, 0.86), rr(0.9, 1.05)),
      v => { const k = sm(cy - r * 0.6, cy + r * 0.7, v.y) * 0.8 + 0.2 * Math.sin(v.x * 3.1 + v.z * 2.7); return t.copy(dk).lerp(base, clamp(Math.round(k * 3) / 3, 0, 1)); },
      { round: true, sway: v => clamp((v.y - top + sc) / (3 * sc), 0.15, 1) });
  }
  if (!far) { colliders.push([x, z, 1.9 * sc]); blockers.push([x, top + 0.7 * sc, z, 3.1 * sc]); }
}
/* a cairn: flat stones low, small ones high. skip leaves a gap where a stone has fallen out */
export const CAIRN = [[0.34, 0.16], [0.27, 0.14], [0.21, 0.12], [0.15, 0.1], [0.09, 0.09]];
export function cairn(x, z, s = 1, skip = -1, b = SOLID) {
  let y = hgt(x, z); const at = [];
  CAIRN.forEach(([r, h], i) => {
    at.push(y + h * s * 0.5);
    if (i != skip) b.add(ball(1, 1), M(x + rr(-0.03, 0.03), y + h * s * 0.5, z + rr(-0.03, 0.03), 0, rnd() * 6, rr(-0.08, 0.08), r * s, h * s * 0.62, r * s * rr(0.8, 1)), stoneC, { round: true });
    y += h * s * 0.9;
  });
  colliders.push([x, z, 0.5]); return at;
}
/* call once, after every region has added its forms */
export function bakeStatic() {
  outdoors.add(painted(SOLID.build(), INK));
  outdoors.add(painted(LEAF.build(), INKLEAF));
}
