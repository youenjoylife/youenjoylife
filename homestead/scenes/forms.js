/* forms: the scenes' own trees, fuller than the 3D game's (world3d/world/props.js) and drawn in the same paint: a trunk
   with a shaped foot, roots that grip the ground and bark lines inked up it; a broadleaf canopy in layers of rounded
   puffs, sunlit on top and deep underneath; pines in frilled skirts of needles; willows with more and longer withies.
   Each takes the same arguments as the 3D game's and draws the same random numbers from the shared stream in the same
   order (so the land is laid out as before); the extra detail draws from a stream of its own. */
import { THREE, C, clamp, sm, rnd, rr } from '../world3d/core/base.js';
import { M, cyl, ball, shade2 } from '../world3d/world/paint.js';
import { colliders as COLS, blockers } from '../world3d/world/props.js';
import { hgt } from '../world3d/world/land.js';

const NONE = { add() {} };
/* where I stand (a chapter sets it): trees within FINE.r m of one of these get their full forms; further off, the plain ones */
export const FINE = { at: [], r: 18 };
const fine = (x, z) => !FINE.at.length || FINE.at.some(p => Math.hypot(p[0] - x, p[1] - z) < FINE.r);
let seed = 77017; const lr = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }, lrr = (a, b) => a + (b - a) * lr();
const up = new THREE.Vector3(0, 1, 0);

/* a trunk turned on a lathe: a flared foot, a little swell, narrowing to the crown */
function trunkGeo(rb, rt, h, seg = 9) {
  const pr = [[rb * 1.55, 0], [rb * 1.12, h * 0.06], [rb * 0.98, h * 0.16], [rb * 0.94, h * 0.4], (rb + rt) * 0.5 > 0 ? [rt * 1.12, h * 0.75] : [rt, h * 0.75], [rt, h], [0, h]];
  return new THREE.LatheGeometry(pr.map(p => new THREE.Vector2(p[0], p[1] - h / 2)), seg);
}
/* roots: a few long humps that run out from the foot and into the ground */
function roots(S, x, y, z, r, col, n = 4) {
  const a0 = lr() * 6.283;
  for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283 + lrr(-0.3, 0.3), l = r * lrr(2.4, 3.4);
    S.add(ball(1, 0), M(x + Math.cos(a) * l * 0.45, y + r * 0.05, z + Math.sin(a) * l * 0.45, 0, -a, lrr(-0.25, -0.1), l * 0.55, r * 0.42, r * 0.36), col, { round: true }); }
}
/* bark lines: thin dark strokes that wander up the trunk, set a hair out from the bark so they read as ink */
function bark(S, x, y, z, rb, rt, h, lean, ry, n = 4) {
  const ink = C('#3a2430'), dk = C('#4a2f2a'), t = new THREE.Color(), col = () => t.copy(dk).lerp(ink, 0.6);
  for (let i = 0; i < n; i++) { const a = ry + i / n * 6.283 + lrr(-0.4, 0.4); let px = 0, py = h * lrr(0.05, 0.2);
    for (let j = 0; j < 2; j++) { const len = h * lrr(0.18, 0.32), yy = py + len / 2, k = yy / h, rr0 = rb * (1 - k) + rt * k + 0.012, aa = a + px;
      S.add(new THREE.BoxGeometry(0.022, len, 0.018), M(x + Math.cos(aa) * rr0 + lean * (yy - h / 2) * 0.6, y + yy - 0.15, z + Math.sin(aa) * rr0 - lean * (yy - h / 2), lean, -aa, lrr(-0.12, 0.12)), col);
      py += len * lrr(1.1, 1.6); px += lrr(-0.35, 0.35); if (py > h * 0.85) break; } }
}

/* a broadleaf tree. o: far (few forms, no bumping), fine (rounder leaves, for the ones I wake under), into, tr, straight, block */
export function tree(x, z, sc = 1, o = {}) {
  const bald = !!o.far && hgt(x, z) > 22;
  const SOLID = bald ? NONE : o.into.solid, LEAF = bald ? NONE : o.into.leaf, colliders = { push: c => { COLS.push(c); o.into.cols.push(c); } };
  const far = !!o.far, y = hgt(x, z), lean = o.straight ? 0 : rr(-0.12, 0.12), th = rr(2.6, 3.8) * sc, tr = o.tr || rr(0.2, 0.3) * sc, ry = rnd() * 6.28, full = !far && fine(x, z);
  const tc = shade2('#4a2f2a', '#8A4E1E', y, y + th);
  if (!full) SOLID.add(cyl(tr * 0.62, tr * 1.25, th, far ? 5 : 7), M(x, y + th / 2 - 0.15, z, lean, ry, lean * 0.6), tc);
  else { SOLID.add(trunkGeo(tr * 1.2, tr * 0.6, th, 8), M(x, y + th / 2 - 0.15, z, lean, ry, lean * 0.6), tc);
    roots(SOLID, x, y - 0.05, z, tr, shade2('#3e2824', '#6e4426', y - 0.2, y + 0.3)); bark(SOLID, x, y, z, tr * 1.05, tr * 0.6, th, lean, ry, 3); }
  if (!far) { SOLID.add(cyl(tr * 0.3, tr * 0.5, th * 0.6, 6), M(x + Math.cos(ry) * 0.6 * sc, y + th * 0.95, z + Math.sin(ry) * 0.6 * sc, 0.2, ry, -0.75), tc);
    if (full) SOLID.add(cyl(tr * 0.22, tr * 0.4, th * 0.45, 5), M(x - Math.cos(ry) * 0.45 * sc, y + th * 0.9, z - Math.sin(ry) * 0.45 * sc, -0.15, ry, 0.7), tc); }
  const top = y + th, n = far ? 3 : 6, cs = ['#4C6A33', '#6F8A4E', '#5b7a3e', '#86964a', '#3f5c34', '#6F8A4E', '#9a9a48'];
  const sun = C('#b4c060'), deep = C('#2e4a30');
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + rnd(), d = (i == 0 ? 0 : rr(0.7, 1.5)) * sc, r = (i == 0 ? rr(1.5, 1.9) : rr(0.95, 1.45)) * sc * (far ? 1.25 : 1), by = top + (i == 0 ? rr(0.7, 1.1) : rr(-0.2, 1.3)) * sc;
    const base = C(cs[(i + (x > 0 ? 2 : 0)) % cs.length]), dk = base.clone().lerp(deep, 0.45), hi = base.clone().lerp(sun, 0.4), t = new THREE.Color(), cy = by;
    const cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, s1 = rnd(), s2 = rnd() * 6, s3 = rnd(), sy = rr(0.72, 0.86), sz = rr(0.9, 1.05);
    const paint = (c0, r0) => v => { const k = sm(c0 - r0 * 0.6, c0 + r0 * 0.7, v.y) * 0.8 + 0.2 * Math.sin(v.x * 3.1 + v.z * 2.7), q = clamp(Math.round(k * 3) / 3, 0, 1);
      return q > 0.9 ? t.copy(base).lerp(hi, 0.8) : t.copy(dk).lerp(base, q); };
    const sway = v => clamp((v.y - top + sc) / (3 * sc), 0.15, 1);
    LEAF.add(ball(r, o.fine ? 2 : 1), M(cx, by, cz, s1, s2, s3, 1, sy, sz), paint(cy, r), { round: true, sway });
    if (!full) continue;
    /* the layers: rounded puffs round the lump's shoulder, a sunlit one on top, a dark skirt below */
    const np = i == 0 ? 2 : i % 2;
    for (let j = 0; j < np; j++) { const b = lr() * 6.283, e = lrr(-0.15, 0.55), pr = r * lrr(0.42, 0.58), px = cx + Math.cos(b) * Math.cos(e) * r * 0.86, pz = cz + Math.sin(b) * Math.cos(e) * r * 0.86, py = by + Math.sin(e) * r * sy * 0.9;
      LEAF.add(ball(pr, 1), M(px, py, pz, lr(), lr() * 6, lr(), 1, lrr(0.75, 0.9), 1), paint(py, pr), { round: true, sway }); }
    if (i == 0) LEAF.add(ball(r * 0.55, 1), M(cx + lrr(-0.2, 0.2), by + r * sy * 0.78, cz + lrr(-0.2, 0.2), 0, lr() * 6, 0, 1, 0.7, 1), () => t.copy(base).lerp(hi, 0.85), { round: true, sway });
  }
  if (!far) { colliders.push([x, z, 0.3 + tr]); if (o.block !== false) blockers.push([x, top + 0.7 * sc, z, 2.2 * sc]); }
}
/* a pine skirt: a cone whose rim is frilled into points of needles, the points a little drooped */
function skirt(r, h, seg, frill) {
  const g = new THREE.ConeGeometry(r, h, seg, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), rad = Math.hypot(vx, vz); if (vy > -h / 2 + 1e-4 || rad < 1e-4) continue;
    const a = Math.atan2(vz, vx), k = Math.round(a / (6.2832 / seg)) % 2 ? 1 + frill : 1 - frill * 0.25; p.setXYZ(i, vx * k, vy - (k > 1 ? h * 0.12 : 0), vz * k); }
  g.computeVertexNormals(); return g;
}
/* a pine: a straight trunk on a gripping foot and skirts of dark needles, frilled */
export function pine(x, z, sc = 1, o = {}) {
  const bald = !!o.far && hgt(x, z) > 22;
  const SOLID = bald ? NONE : o.into.solid, LEAF = bald ? NONE : o.into.leaf, colliders = { push: c => { COLS.push(c); o.into.cols.push(c); } };
  const far = !!o.far, y = hgt(x, z), th = rr(5.2, 7.4) * sc, tr = rr(0.16, 0.24) * sc, n = far ? 2 : 4, lean = rr(-0.04, 0.04), full = !far && fine(x, z);
  const tc = shade2('#3e2a26', '#7a4a2a', y, y + th * 0.7);
  if (!full) SOLID.add(cyl(tr * 0.4, tr * 1.2, th * 0.72, 6), M(x, y + th * 0.36 - 0.15, z, lean, 0, lean), tc);
  else { SOLID.add(trunkGeo(tr * 1.15, tr * 0.4, th * 0.72, 8), M(x, y + th * 0.36 - 0.15, z, lean, 0, lean), tc);
    roots(SOLID, x, y - 0.05, z, tr, shade2('#3a2622', '#62402a', y - 0.2, y + 0.3), 3); bark(SOLID, x, y, z, tr * 1.0, tr * 0.45, th * 0.6, lean, 0, 3); }
  const base = C(rnd() < 0.5 ? '#3f5c34' : '#4a6a3a'), dk = base.clone().multiplyScalar(0.62), hi = base.clone().lerp(C('#8aa058'), 0.45), t = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const k = i / n, r = (1.75 - 1.15 * k) * sc * (far ? 1.2 : 1), h = (far ? 3.6 : 2.3) * sc, cy = y + th * (0.36 + 0.62 * k) + h * 0.2;
    const ox = rr(-0.06, 0.06), oz = rr(-0.06, 0.06), ry = rnd() * 6;
    const paint = (c0, hh) => v => { const q = clamp(Math.round(sm(c0 - hh * 0.5, c0 + hh * 0.4, v.y) * 3) / 3, 0, 1); return q > 0.9 ? t.copy(base).lerp(hi, 0.6) : t.copy(dk).lerp(base, q); };
    LEAF.add(far ? new THREE.ConeGeometry(r, h, 6) : skirt(r, h, full ? 12 : 8, full ? 0.16 : 0.1), M(x + ox, cy, z + oz, lean, ry, lean), paint(cy, h), { sway: v => clamp((v.y - y) / (9 * sc), 0.05, 0.6) });
    /* between the skirts, a smaller frilled tier, so the boughs read as layered */
    if (full) { const r2 = r * 0.78, h2 = h * 0.6, c2 = cy - h * 0.42; LEAF.add(skirt(r2, h2, 10, 0.2), M(x + ox, c2, z + oz, lean, ry + 0.3, lean), paint(c2, h2), { sway: v => clamp((v.y - y) / (9 * sc), 0.05, 0.6) }); }
  }
  if (full) { const cy = y + th * 0.98 + 0.6 * sc; LEAF.add(new THREE.ConeGeometry(0.28 * sc, 1.3 * sc, 7), M(x, cy, z, lean, 0, lean), () => t.copy(base).lerp(hi, 0.3), { sway: 0.6 }); }
  if (!far) colliders.push([x, z, 0.28 + tr]);
}
/* a willow: a short leaning trunk on a wide foot and long hanging withies that sway. Willow means water near the top of the ground */
export function willow(x, z, sc = 1, o = {}) {
  const S_ = o.into.solid, L_ = o.into.leaf, y = hgt(x, z), th = rr(2.0, 2.8) * sc, lean = rr(-0.18, 0.18), ry = rnd() * 6.28;
  S_.add(trunkGeo(0.32 * sc, 0.16 * sc, th, 9), M(x, y + th / 2 - 0.15, z, lean, ry, lean * 0.7), shade2('#4a3a2c', '#8a7a5a', y, y + th));
  roots(S_, x, y - 0.05, z, 0.3 * sc, shade2('#3e3226', '#6a5a44', y - 0.2, y + 0.3)); bark(S_, x, y, z, 0.3 * sc, 0.17 * sc, th, lean, ry);
  const top = y + th, base = C('#9aa65a'), dk = C('#5b7a3e'), hi = C('#c4c878'), t = new THREE.Color();
  L_.add(ball(1.5 * sc, 1), M(x, top + 0.5 * sc, z, 0, ry, 0, 1, 0.6, 1), v => { const q = clamp(Math.round(sm(top, top + sc, v.y) * 3) / 3, 0, 1); return q > 0.9 ? t.copy(base).lerp(hi, 0.6) : t.copy(dk).lerp(base, q); }, { round: true, sway: 0.5 });
  const withy = (a, d, l) => { const wx = x + Math.cos(a) * d, wz = z + Math.sin(a) * d, cy = top + 0.3 * sc - l / 2;
    L_.add(new THREE.ConeGeometry(0.22 * sc, l, 5), M(wx, cy, wz, Math.PI, a, 0), v => t.copy(base).lerp(dk, clamp(Math.round(sm(cy + l / 2, cy - l / 2, v.y) * 3) / 3, 0, 1)), { sway: v => clamp((top + 0.4 * sc - v.y) / (2.2 * sc), 0.2, 1.5) }); };
  for (let i = 0; i < 11; i++) withy(i / 11 * 6.283 + rnd() * 0.4, rr(0.9, 1.7) * sc, rr(1.6, 2.6) * sc);
  for (let i = 0; i < 4; i++) withy(lr() * 6.283, lrr(0.4, 1.3) * sc, lrr(1.2, 2.2) * sc);
  const c = [x, z, 0.36 * sc]; COLS.push(c); if (o.into && o.into.cols) o.into.cols.push(c);
}
/* a chunky box with its edges and corners rounded off, for posts, rails, boards and stands: the same size as a plain
   box, so it can stand in for one */
const bc = new THREE.Vector3(), bv = new THREE.Vector3();
export function box(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d, 2, 2, 2), p = g.attributes.position, r = Math.min(w, h, d) * 0.3, hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) { bv.fromBufferAttribute(p, i); bc.set(clamp(bv.x, -hx, hx), clamp(bv.y, -hy, hy), clamp(bv.z, -hz, hz)); bv.sub(bc);
    if (bv.lengthSq() > 1e-12) bv.normalize().multiplyScalar(r); p.setXYZ(i, bc.x + bv.x, bc.y + bv.y, bc.z + bv.z); }
  g.computeVertexNormals(); return g;
}
/* a log to sit on: m places it (its length along y), r0 and r1 its ends. Bark inked along it, a stub of a branch, and
   pale cut ends with their rings */
export function log(S, m, l, r0, r1, col) {
  const at = a => new THREE.Matrix4().multiplyMatrices(m, a), t = new THREE.Color(), wood = C('#dcc08e'), ring = C('#a8875a'), ink = C('#4a3030');
  S.add(cyl(r0, r1, l, 10), m, col);
  for (const [s, r] of [[1, r0], [-1, r1]]) { S.add(cyl(r * 0.88, r * 0.88, 0.02, 10), at(M(0, s * (l / 2 + 0.004), 0)), () => t.copy(wood));
    S.add(new THREE.TorusGeometry(r * 0.52, r * 0.05, 3, 12), at(M(0, s * (l / 2 + 0.014), 0, P2, 0, 0)), () => t.copy(ring));
    S.add(ball(r * 0.13, 0), at(M(0, s * (l / 2 + 0.012), 0, 0, 0, 0, 1, 0.3, 1)), () => t.copy(ring)); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + lr() * 0.8, h = l * lrr(0.3, 0.6), r = (r0 + r1) / 2 + 0.006;
    S.add(new THREE.BoxGeometry(0.022, h, 0.018), at(M(Math.cos(a) * r, lrr(-0.25, 0.25) * l, Math.sin(a) * r, 0, -a, 0)), () => t.copy(ink)); }
  const a = lr() * 6.283, r = (r0 + r1) / 2;
  S.add(cyl(r * 0.16, r * 0.26, r * 0.9, 6), at(M(Math.cos(a) * r * 1.2, lrr(-0.3, 0.3) * l, Math.sin(a) * r * 1.2, 0, -a, -Math.PI / 2 + 0.25)), col);
}
const P2 = Math.PI / 2;
