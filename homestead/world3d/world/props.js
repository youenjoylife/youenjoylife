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

/* a broadleaf tree. o: far (few forms, no bumping), fine (rounder leaves, for the ones I wake under) */
export function tree(x, z, sc = 1, o = {}) {
  const far = !!o.far, y = hgt(x, z), lean = o.straight ? 0 : rr(-0.12, 0.12), th = rr(2.6, 3.8) * sc, tr = o.tr || rr(0.2, 0.3) * sc, ry = rnd() * 6.28;
  const tc = shade2('#4a2f2a', '#8A4E1E', y, y + th);
  SOLID.add(cyl(tr * 0.62, tr * 1.25, th, far ? 5 : 7), M(x, y + th / 2 - 0.15, z, lean, ry, lean * 0.6), tc);
  if (!far) SOLID.add(cyl(tr * 0.3, tr * 0.5, th * 0.6, 5), M(x + Math.cos(ry) * 0.6 * sc, y + th * 0.95, z + Math.sin(ry) * 0.6 * sc, 0.2, ry, -0.75), tc);
  const top = y + th, n = far ? 3 : 6, cs = ['#4C6A33', '#6F8A4E', '#5b7a3e', '#86964a', '#3f5c34', '#6F8A4E', '#9a9a48'];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + rnd(), d = (i == 0 ? 0 : rr(0.7, 1.5)) * sc, r = (i == 0 ? rr(1.5, 1.9) : rr(0.95, 1.45)) * sc * (far ? 1.25 : 1), by = top + (i == 0 ? rr(0.7, 1.1) : rr(-0.2, 1.3)) * sc;
    const base = C(cs[(i + (x > 0 ? 2 : 0)) % cs.length]), dk = base.clone().multiplyScalar(0.72), t = new THREE.Color(), cy = by;
    LEAF.add(ball(r, o.fine ? 2 : 1), M(x + Math.cos(a) * d, by, z + Math.sin(a) * d, rnd(), rnd() * 6, rnd(), 1, rr(0.72, 0.86), rr(0.9, 1.05)),
      v => { const k = sm(cy - r * 0.6, cy + r * 0.7, v.y) * 0.8 + 0.2 * Math.sin(v.x * 3.1 + v.z * 2.7); return t.copy(dk).lerp(base, clamp(Math.round(k * 3) / 3, 0, 1)); },
      { round: true, sway: v => clamp((v.y - top + sc) / (3 * sc), 0.15, 1) });
  }
  if (!far) { colliders.push([x, z, 0.3 + tr]); if (o.block !== false) blockers.push([x, top + 0.7 * sc, z, 2.2 * sc]); }
}
/* a pine: a straight trunk and skirts of dark needles */
export function pine(x, z, sc = 1, o = {}) {
  const far = !!o.far, y = hgt(x, z), th = rr(5.2, 7.4) * sc, tr = rr(0.16, 0.24) * sc, n = far ? 2 : 4, lean = rr(-0.04, 0.04);
  SOLID.add(cyl(tr * 0.4, tr * 1.2, th * 0.72, 6), M(x, y + th * 0.36 - 0.15, z, lean, 0, lean), shade2('#3e2a26', '#7a4a2a', y, y + th * 0.7));
  const base = C(rnd() < 0.5 ? '#3f5c34' : '#4a6a3a'), dk = base.clone().multiplyScalar(0.66), t = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const k = i / n, r = (1.75 - 1.15 * k) * sc * (far ? 1.2 : 1), h = (far ? 3.6 : 2.3) * sc, cy = y + th * (0.36 + 0.62 * k) + h * 0.2;
    LEAF.add(new THREE.ConeGeometry(r, h, far ? 6 : 8), M(x + rr(-0.06, 0.06), cy, z + rr(-0.06, 0.06), lean, rnd() * 6, lean),
      v => t.copy(dk).lerp(base, clamp(Math.round(sm(cy - h * 0.5, cy + h * 0.4, v.y) * 3) / 3, 0, 1)), { sway: v => clamp((v.y - y) / (9 * sc), 0.05, 0.6) });
  }
  if (!far) colliders.push([x, z, 0.28 + tr]);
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
