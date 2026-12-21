/* props: the things many places share. Everything still is baked into two meshes (solids, and leaves that sway), so the
   whole land is a few draw calls. Trees and cairns are here; a region adds its own forms to the same two builders. */
import { THREE, C, clamp, sm, rnd, rr } from '../core/base.js';
import { Builder, M, box, cyl, ball, shade2, vary, painted, paintMat, made, INK, INKLEAF, INKTHIN, MAT2, LEAFINK } from './paint.js';
import { U, COMMON } from '../core/gfx.js';
import { glowSlot } from '../core/feedback.js';
import { hgt } from './land.js';
import { outdoors } from './sky.js';

export const SOLID = new Builder(), LEAF = new Builder();
const SOLID0 = SOLID, LEAF0 = LEAF;
export const colliders = [];                       /* outdoors: circles the walker slides round: [x,z,r] */
const COLS = colliders, NONE = { add() {} };
export const blockers = [];                        /* outdoors: spheres the third-person camera keeps out of: [x,y,z,r] */
/* a form drawn finely near and plainly far: only the shared land builders keep both (Builder.chunks); a region's own builder
   keeps the fine one. lo may be null (gone when far) */
function pair(B, hi, lo, m, col, opt = {}) {
  if (B === SOLID0 || B === LEAF0) { B.add(hi, m, col, { ...opt, lod: 1 }); if (lo) B.add(lo, m, col, { ...opt, lod: 2 }); }
  else { B.add(hi, m, col, opt); if (lo) lo.dispose(); }
}
export const stoneC = vary('#b3a492', 0.12), wood = vary('#9a7850', 0.1), woodD = vary('#7c5e46', 0.1);

/* a broadleaf tree. o: far (few forms, no bumping), fine (rounder leaves, for the ones I wake under) */
export function tree(x, z, sc = 1, o = {}) {
  const bald = !!o.far && hgt(x, z) > 22;                /* the high meadow is bare above the tree line */
  const SOLID = bald ? NONE : (o.into && o.into.solid) || SOLID0, LEAF = bald ? NONE : (o.into && o.into.leaf) || LEAF0, colliders = (o.into && o.into.cols) ? { push: c => { COLS.push(c); o.into.cols.push(c); } } : COLS;
  const far = !!o.far, y = hgt(x, z), lean = o.straight ? 0 : rr(-0.12, 0.12), th = rr(2.6, 3.8) * sc, tr = o.tr || rr(0.2, 0.3) * sc, ry = rnd() * 6.28;
  const tc = shade2('#4a2f2a', '#8A4E1E', y, y + th);
  pair(SOLID, cyl(tr * 0.62, tr * 1.25, th, far ? 5 : 7), cyl(tr * 0.62 * 0.78, tr * 1.25 * 0.78, th * 0.98, 4, true), M(x, y + th / 2 - 0.15, z, lean, ry, lean * 0.6), tc);
  if (!far) pair(SOLID, cyl(tr * 0.3, tr * 0.5, th * 0.6, 5), null, M(x + Math.cos(ry) * 0.6 * sc, y + th * 0.95, z + Math.sin(ry) * 0.6 * sc, 0.2, ry, -0.75), tc);
  const top = y + th, n = far ? 3 : 6, cs = ['#4C6A33', '#6F8A4E', '#5b7a3e', '#86964a', '#3f5c34', '#6F8A4E', '#9a9a48'];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + rnd(), d = (i == 0 ? 0 : rr(0.7, 1.5)) * sc, r = (i == 0 ? rr(1.5, 1.9) : rr(0.95, 1.45)) * sc * (far ? 1.25 : 1), by = top + (i == 0 ? rr(0.7, 1.1) : rr(-0.2, 1.3)) * sc;
    const base = C(cs[(i + (x > 0 ? 2 : 0)) % cs.length]), dk = base.clone().multiplyScalar(0.72), t = new THREE.Color(), cy = by;
    pair(LEAF, ball(r, o.fine ? 2 : 1), ball(r, 0), M(x + Math.cos(a) * d, by, z + Math.sin(a) * d, rnd(), rnd() * 6, rnd(), 1, rr(0.72, 0.86), rr(0.9, 1.05)),
      v => { const k = sm(cy - r * 0.6, cy + r * 0.7, v.y) * 0.8 + 0.2 * Math.sin(v.x * 3.1 + v.z * 2.7); return t.copy(dk).lerp(base, clamp(Math.round(k * 3) / 3, 0, 1)); },
      { round: true, sway: v => clamp((v.y - top + sc) / (3 * sc), 0.15, 1) });
  }
  if (!far) { colliders.push([x, z, 0.3 + tr]); if (o.block !== false) blockers.push([x, top + 0.7 * sc, z, 2.2 * sc]); }
}
/* a pine: a straight trunk and skirts of dark needles */
export function pine(x, z, sc = 1, o = {}) {
  const bald = !!o.far && hgt(x, z) > 22;                /* the high meadow is bare above the tree line */
  const SOLID = bald ? NONE : (o.into && o.into.solid) || SOLID0, LEAF = bald ? NONE : (o.into && o.into.leaf) || LEAF0, colliders = (o.into && o.into.cols) ? { push: c => { COLS.push(c); o.into.cols.push(c); } } : COLS;
  const far = !!o.far, y = hgt(x, z), th = rr(5.2, 7.4) * sc, tr = rr(0.16, 0.24) * sc, n = far ? 2 : 4, lean = rr(-0.04, 0.04);
  pair(SOLID, cyl(tr * 0.4, tr * 1.2, th * 0.72, 6), cyl(tr * 0.4 * 0.78, tr * 1.2 * 0.78, th * 0.71, 4, true), M(x, y + th * 0.36 - 0.15, z, lean, 0, lean), shade2('#3e2a26', '#7a4a2a', y, y + th * 0.7));
  const base = C(rnd() < 0.5 ? '#3f5c34' : '#4a6a3a'), dk = base.clone().multiplyScalar(0.66), t = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const k = i / n, r = (1.75 - 1.15 * k) * sc * (far ? 1.2 : 1), h = (far ? 3.6 : 2.3) * sc, cy = y + th * (0.36 + 0.62 * k) + h * 0.2;
    pair(LEAF, new THREE.ConeGeometry(r, h, far ? 6 : 8), new THREE.ConeGeometry(r * 0.85, h * 0.97, 5, 1, true), M(x + rr(-0.06, 0.06), cy, z + rr(-0.06, 0.06), lean, rnd() * 6, lean),
      v => t.copy(dk).lerp(base, clamp(Math.round(sm(cy - h * 0.5, cy + h * 0.4, v.y) * 3) / 3, 0, 1)), { sway: v => clamp((v.y - y) / (9 * sc), 0.05, 0.6) });
  }
  if (!far) colliders.push([x, z, 0.28 + tr]);
}
/* a cairn: flat stones low, small ones high. skip leaves a gap where a stone has fallen out */
export const CAIRN = [[0.34, 0.16], [0.27, 0.14], [0.21, 0.12], [0.15, 0.1], [0.09, 0.09]];
export function cairn(x, z, s = 1, skip = -1, b = SOLID, cols) {
  b = b || SOLID;
  let y = hgt(x, z); const at = [];
  CAIRN.forEach(([r, h], i) => {
    at.push(y + h * s * 0.5);
    if (i != skip) b.add(ball(1, 1), M(x + rr(-0.03, 0.03), y + h * s * 0.5, z + rr(-0.03, 0.03), 0, rnd() * 6, rr(-0.08, 0.08), r * s, h * s * 0.62, r * s * rr(0.8, 1)), stoneC, { round: true });
    y += h * s * 0.9;
  });
  const c = [x, z, 0.5]; colliders.push(c); if (cols) cols.push(c); return at;
}
/* a willow: a short leaning trunk and long hanging withies that sway. Willow means water near the top of the ground */
export function willow(x, z, sc = 1, o = {}) {
  const S_ = (o.into && o.into.solid) || SOLID0, L_ = (o.into && o.into.leaf) || LEAF0, y = hgt(x, z), th = rr(2.0, 2.8) * sc, lean = rr(-0.18, 0.18), ry = rnd() * 6.28;
  S_.add(cyl(0.16 * sc, 0.34 * sc, th, 7), M(x, y + th / 2 - 0.15, z, lean, ry, lean * 0.7), shade2('#4a3a2c', '#8a7a5a', y, y + th));
  const top = y + th, base = C('#9aa65a'), dk = C('#5b7a3e'), t = new THREE.Color();
  L_.add(ball(1.5 * sc, 1), M(x, top + 0.5 * sc, z, 0, ry, 0, 1, 0.6, 1), v => t.copy(dk).lerp(base, clamp(Math.round(sm(top, top + sc, v.y) * 3) / 3, 0, 1)), { round: true, sway: 0.5 });
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + rnd() * 0.4, d = rr(0.9, 1.7) * sc, l = rr(1.6, 2.6) * sc, wx = x + Math.cos(a) * d, wz = z + Math.sin(a) * d, cy = top + 0.3 * sc - l / 2;
    L_.add(new THREE.ConeGeometry(0.22 * sc, l, 4), M(wx, cy, wz, Math.PI, a, 0), v => t.copy(base).lerp(dk, clamp(Math.round(sm(cy + l / 2, cy - l / 2, v.y) * 3) / 3, 0, 1)), { sway: v => clamp((top + 0.4 * sc - v.y) / (2.2 * sc), 0.2, 1.5) }); }
  const c = [x, z, 0.36 * sc]; COLS.push(c); if (o.into && o.into.cols) o.into.cols.push(c);
}
/* an open hand, cut small: the mark the founders left. Drawn in the XY plane, facing +z */
export function handMark(b, s, col = vary('#ecdcb2', 0.03)) {
  b.add(ball(1, 1), M(0, 0, 0, 0, 0, 0, 0.05 * s, 0.055 * s, 0.006 * s), col, { round: true });
  [-0.038, -0.013, 0.013, 0.038].forEach((x, i) => b.add(box(0.017 * s, (0.075 + (i == 1 || i == 2 ? 0.014 : 0)) * s, 0.008 * s), M(x * s * 1.15, 0.09 * s, 0, 0, 0, -x * 5), col, { round: true }));
  b.add(box(0.018 * s, 0.06 * s, 0.008 * s), M(-0.066 * s, 0.012 * s, 0, 0, 0, 0.95), col, { round: true });
}
/* a four-legged animal from a few forms: it faces +z. One maker serves deer, fox, goats, elk. k: len, tall, girth, neck,
   col, legc, nose, ear, earOut, earc, horn, beard, tail(b), mat. The group's userData holds head, tail and top */
export function quad(k) {
  const g = new THREE.Group(), top = k.tall + k.girth, mat = k.mat || MAT2;
  g.add(made(b => {
    b.add(ball(1, 2), M(0, top, 0, 0, 0, 0, k.girth, k.girth * 0.92, k.len / 2), k.col, { round: true });
    for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) b.add(cyl(k.girth * 0.24, k.girth * 0.14, k.tall + k.girth * 0.4, 5), M(sx * k.girth * 0.5, k.tall / 2 + k.girth * 0.15, sz * k.len * 0.33), k.legc || k.col);
  }, INKTHIN, mat));
  const head = new THREE.Group(); head.position.set(0, top + k.girth * 0.25, k.len * 0.4); g.add(head);
  head.add(made(b => {
    const hy = k.neck * 0.92, hz = k.neck * 0.5, gi = k.girth;
    b.add(cyl(gi * 0.38, gi * 0.55, k.neck * 1.1, 6), M(0, k.neck * 0.4, k.neck * 0.2, 0.5, 0, 0), k.col);
    b.add(ball(1, 2), M(0, hy, hz, 0.25, 0, 0, gi * 0.44, gi * 0.44, gi * 0.62), k.col, { round: true });
    b.add(ball(1, 1), M(0, hy - gi * 0.1, hz + gi * 0.62, 0.3, 0, 0, gi * 0.22, gi * 0.2, gi * 0.38), k.nose || k.col, { round: true });
    for (const s of [-1, 1]) {
      b.add(new THREE.ConeGeometry(gi * 0.17, k.ear, 4), M(s * gi * 0.36, hy + gi * 0.44, hz - gi * 0.12, -0.2, 0, -s * k.earOut), k.earc || k.col);
      b.add(ball(0.013 + gi * 0.03, 1), M(s * gi * 0.37, hy + gi * 0.1, hz + gi * 0.3), vary('#241a1c', 0.02), { round: true });
      if (k.horn) b.add(cyl(0.008, 0.022, k.horn, 5), M(s * gi * 0.2, hy + gi * 0.5, hz - gi * 0.2, -0.75, 0, -s * 0.25), vary('#6a5a4a', 0.06));
    }
    if (k.beard) b.add(new THREE.ConeGeometry(gi * 0.12, gi * 0.6, 4), M(0, hy - gi * 0.55, hz + gi * 0.5, Math.PI, 0, 0), k.nose || k.col);
  }, INKTHIN, mat));
  const tail = new THREE.Group(); tail.position.set(0, top + k.girth * 0.25, -k.len / 2); g.add(tail);
  tail.add(made(b => (k.tail || (b => b.add(ball(1, 1), M(0, 0, -0.03, 0, 0, 0, 0.04, 0.07, 0.04), k.col, { round: true })))(b), INKTHIN, mat));
  g.userData = { head, tail, top }; return g;
}
/* a glass jar with a cloth lid. label: a few words in a pencilled hand on a paper label (one more draw call; leave it
   out for a shelf of plain jars). o: fill (what is in it, a colour), s (size), into + at (bake it into a builder instead) */
const labelMat = tex => new THREE.ShaderMaterial({ uniforms: { ...U, uMap: { value: tex } }, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `varying vec2 vU;varying vec3 vW;uniform sampler2D uMap;${COMMON}void main(){vec3 c=texture2D(uMap,vU).rgb*mix(uShadow,uLight,.72);c+=c*uFireCol*fireAt(vW);gl_FragColor=vec4(applyFog(c,vW),1.);}` });
export function jar(label, o = {}) {
  const s = o.s || 1, fill = b => { const m = o.at || new THREE.Matrix4(), add = (g, mm, c, op) => b.add(g, new THREE.Matrix4().multiplyMatrices(m, mm), c, op);
    add(cyl(0.075 * s, 0.07 * s, 0.17 * s, 9), M(0, 0.085 * s, 0), shade2(o.fill || '#b98a4a', '#cfe0d8', 0.11 * s, 0.14 * s));
    add(cyl(0.062 * s, 0.075 * s, 0.03 * s, 9), M(0, 0.185 * s, 0), vary('#cfe0d8', 0.03));
    add(cyl(0.07 * s, 0.07 * s, 0.022 * s, 9), M(0, 0.208 * s, 0), vary(o.lid || '#C9AE80', 0.05)); };
  if (o.into) { fill(o.into); return null; }
  const g = new THREE.Group(); g.add(made(fill, INKTHIN));
  if (label) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#efe4c6'; x.fillRect(0, 0, 128, 64);
    x.fillStyle = '#4a3a30'; x.textAlign = 'center'; x.textBaseline = 'middle'; let px = 30; x.font = px + 'px "Patrick Hand", cursive'; while (x.measureText(label).width > 116 && px > 12) { px -= 2; x.font = px + 'px "Patrick Hand", cursive'; }
    x.save(); x.translate(64, 33); x.rotate(-0.04); x.fillText(label, 0, 0); x.restore();
    const tex = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(0.11 * s, 0.055 * s), labelMat(tex)); m.position.set(0, 0.09 * s, 0.0765 * s); g.add(m); g.userData.label = m;
  }
  return g;
}
/* a stoneware crock with a weighted lid, for what is packed in salt. o: s, col, into + at */
export function crock(o = {}) {
  const s = o.s || 1, fill = b => { const m = o.at || new THREE.Matrix4(), add = (g, mm, c, op) => b.add(g, new THREE.Matrix4().multiplyMatrices(m, mm), c, op);
    add(cyl(0.17 * s, 0.14 * s, 0.34 * s, 11), M(0, 0.17 * s, 0), shade2('#6a5244', o.col || '#b9a88a', 0.02, 0.3 * s));
    add(cyl(0.18 * s, 0.18 * s, 0.03 * s, 11), M(0, 0.34 * s, 0), vary('#8a735a', 0.05));
    add(cyl(0.15 * s, 0.16 * s, 0.03 * s, 11), M(0, 0.37 * s, 0), vary('#7c6650', 0.05));
    add(ball(1, 1), M(0, 0.41 * s, 0, 0, 0.4, 0, 0.08 * s, 0.045 * s, 0.07 * s), stoneC, { round: true }); };
  if (o.into) { fill(o.into); return null; }
  return made(fill, INKTHIN);
}
/* a small lamp and its glow. Returns the group; call lamp.userData.set(level, t) every frame (level 0 puts it out),
   and api.light(lamp.userData.p, level) if it should light what is near it */
export function lamp(x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z);
  g.add(made(b => { b.add(cyl(0.05, 0.06, 0.13, 7), M(0, 0.075, 0), vary('#f4e2a8', 0.04)); b.add(cyl(0.068, 0.068, 0.02, 7), M(0, 0.15, 0), vary('#5a4a3a', 0.04)); b.add(cyl(0.068, 0.068, 0.02, 7), M(0, 0.005, 0), vary('#5a4a3a', 0.04));
    b.add(new THREE.TorusGeometry(0.05, 0.006, 4, 8, Math.PI), M(0, 0.16, 0), vary('#5a4a3a', 0.04)); }, INKTHIN, paintMat({ glow: 0.25 })));
  const slot = glowSlot(1, 0.84, 0.5), p = [x, y + 0.08, z];
  g.userData = { p, set(level, t = 0) { p[0] = g.position.x; p[1] = g.position.y + 0.08; p[2] = g.position.z; slot(p[0], p[1], p[2], g.visible ? level * (0.8 + 0.1 * Math.sin(t * 9.1) + 0.06 * Math.sin(t * 17.3)) : 0, 150); } };
  return g;
}
/* call once, after every region has added its forms. The leaves join the solids (their wider ink rides in aOut). Then
   the land is cut two ways: big cells (90 m) hold everything plain (the props, and each tree's far form, which has no
   ink), and small cells (30 m) hold each tree's fine form and its ink, drawn only near me. A far form sits just inside
   its fine one, so where both are drawn only the fine one shows. A cell out of sight is skipped (cullStatic) */
const BIG = 90, SMALL = 30, O = [-17, 29], cells = [];      /* laid so the places I linger (waking, the fire) sit in a small cell's middle */
export function bakeStatic() {
  const A = SOLID0, B = LEAF0;
  for (let i = 0; i < B.o.length; i++) B.o[i] *= LEAFINK;
  for (const k of ['p', 'n', 'c', 'o', 's', 'l']) { const a = A[k], b = B[k]; for (let i = 0; i < b.length; i++) a.push(b[i]); b.length = 0; }
  const add = (ch, fine) => {
    const m = painted(ch.geom, fine ? INK : null); m.userData.cell = true; outdoors.add(m);
    if (!fine && ch.inked) { const g = new THREE.BufferGeometry(); for (const k in ch.geom.attributes) g.setAttribute(k, ch.geom.attributes[k]);       /* the ink of the props only */
      g.boundingSphere = ch.geom.boundingSphere; g.setDrawRange(0, ch.inked * 3); const o = new THREE.Mesh(g, INK); m.add(o); m.userData.ink = o; }
    cells.push({ m, ink: m.userData.ink, rect: ch.rect, fine });
  };
  A.chunks(BIG, O[0] - SMALL, O[1] - SMALL, l => l != 1, l => l == 2).forEach(ch => add(ch, false));
  A.chunks(SMALL, O[0], O[1], l => l == 1).forEach(ch => add(ch, true));
  for (const k of ['p', 'n', 'c', 'o', 's', 'l']) A[k].length = 0;
}
/* near: how far (m, from me to a cell's edge) the fine forms reach; the plain cells keep their ink a little further.
   Beyond FAR nothing shows through the fog. In a vision the trees lean, so then everything is drawn */
const FAR = 200;
export function cullStatic(cx, cz, near, vision) {
  for (const c of cells) {
    const r = c.rect, d = Math.hypot(Math.max(r[0] - cx, 0, cx - r[2]), Math.max(r[1] - cz, 0, cz - r[3]));
    c.m.visible = vision || (c.fine ? d < near : d < FAR); if (c.ink) c.ink.visible = vision || d < (c.fine ? near : near + 20);
    c.m.frustumCulled = !vision; if (c.ink) c.ink.frustumCulled = !vision;
  }
}

