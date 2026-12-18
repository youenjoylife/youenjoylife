/* forms for the stream and the caves (track T1): a heron, small bats, fish, reeds, river stones, a rock outcrop, and the
   inside of a cave. Everything is made of the same few painted forms as the rest of the land. */
import { THREE, RM, clamp, sm, rnd, rr } from '../../core/base.js';
import { M, box, cyl, ball, shade2, vary, paintMat, made, INKTHIN, MAT2 } from '../../world/paint.js';

/* ---- a heron: tall, grey as the water, a neck like a question. Faces +z. userData: neck, wingL, wingR, legs */
export function heron() {
  const g = new THREE.Group(), grey = shade2('#6f8090', '#a9b8c4', 0.5, 0.9), dark = vary('#3f4a58', 0.05), pale = vary('#e6e9ea', 0.03);
  const legs = made(b => { for (const s of [-1, 1]) { b.add(cyl(0.012, 0.014, 0.56, 5), M(s * 0.05, 0.28, 0), vary('#6a6048', 0.05)); b.add(box(0.03, 0.012, 0.1), M(s * 0.05, 0.008, 0.03), vary('#6a6048', 0.05)); } }, INKTHIN, MAT2); g.add(legs);
  const body = new THREE.Group(); body.position.set(0, 0.62, 0); g.add(body);
  body.add(made(b => {
    b.add(ball(1, 2), M(0, 0.02, 0, -0.5, 0, 0, 0.11, 0.1, 0.25), grey, { round: true });
    b.add(new THREE.ConeGeometry(0.05, 0.22, 5), M(0, -0.1, -0.24, -1.9, 0, 0), dark);
    for (let i = 0; i < 4; i++) b.add(new THREE.ConeGeometry(0.012, 0.16, 3), M(rr(-0.04, 0.04), 0.0, 0.2, 2.6 + rr(-0.2, 0.2), 0, rr(-0.3, 0.3)), pale);
  }, INKTHIN, MAT2));
  const neck = new THREE.Group(); neck.position.set(0, 0.1, 0.2); body.add(neck);
  neck.add(made(b => {
    b.add(cyl(0.022, 0.03, 0.22, 6), M(0, 0.09, -0.02, -0.35, 0, 0), pale);
    b.add(cyl(0.02, 0.022, 0.2, 6), M(0, 0.25, 0.0, 0.3, 0, 0), pale);
    b.add(ball(1, 1), M(0, 0.36, 0.05, 0, 0, 0, 0.032, 0.03, 0.05), pale, { round: true });
    b.add(new THREE.ConeGeometry(0.014, 0.17, 5), M(0, 0.355, 0.17, Math.PI / 2, 0, 0), vary('#d9b04a', 0.04));
    b.add(new THREE.ConeGeometry(0.008, 0.14, 3), M(0, 0.385, -0.04, -1.9, 0, 0), dark);
    for (const s of [-1, 1]) b.add(ball(0.007, 1), M(s * 0.024, 0.37, 0.07), vary('#241a1c', 0.02), { round: true });
  }, INKTHIN, MAT2));
  const wing = s => { const w = new THREE.Group(); w.position.set(s * 0.07, 0.06, 0.02); body.add(w);
    w.add(made(b => { b.add(box(0.62, 0.016, 0.3), M(s * 0.31, 0, -0.02, 0, 0, 0), shade2('#5a6878', '#8a9aa8', 0.6, 0.72)); b.add(box(0.36, 0.014, 0.2), M(s * 0.74, 0, -0.07, 0, s * 0.25, 0), dark); }, INKTHIN, MAT2)); return w; };
  const wingL = wing(-1), wingR = wing(1);
  g.userData = { neck, wingL, wingR, legs, body };
  /* fold: 1 wings shut along the body, 0 spread. flap: radians above level */
  g.userData.pose = (fold, flap = 0, stoop = 0) => {
    for (const [w, s] of [[wingL, -1], [wingR, 1]]) { w.rotation.z = s * (fold * 1.45 - flap); w.rotation.y = s * fold * 1.25; w.scale.setScalar(1 - fold * 0.45); }
    neck.rotation.x = stoop; legs.visible = true;
  };
  g.userData.pose(1); return g;
}
/* a handful of bats: each a dark fleck with two wings; they are moved and flapped by whoever owns them */
export function bats(n = 7) {
  const g = new THREE.Group(), mat = paintMat({ side: THREE.DoubleSide }), list = [];
  for (let i = 0; i < n; i++) {
    const m = made(b => { b.add(ball(1, 1), M(0, 0, 0, 0, 0, 0, 0.022, 0.02, 0.04), vary('#2a2430', 0.04), { round: true });
      for (const s of [-1, 1]) { b.add(box(0.11, 0.004, 0.07), M(s * 0.065, 0.006, 0, 0, 0, s * 0.35), vary('#3a3040', 0.05)); b.add(box(0.07, 0.004, 0.05), M(s * 0.14, 0.02, -0.01, 0, 0, s * 0.1), vary('#2e2836', 0.05)); } }, null, mat);
    m.visible = false; g.add(m); list.push(m);
  }
  g.userData = { list }; return g;
}
/* fish, as a fill: n small ones, and big adds the old one */
export const fishFill = (n, big) => b => {
  const one = (x, z, l, ry, c0, c1) => { b.add(ball(1, 2), M(x, 0.035, z, 0, ry, 0, l * 0.2, l * 0.13, l * 0.5), shade2(c0, c1, 0.01, 0.06), { round: true }); b.add(new THREE.ConeGeometry(l * 0.14, l * 0.24, 4), M(x - Math.sin(ry) * l * 0.56, 0.035, z - Math.cos(ry) * l * 0.56, Math.PI / 2, 0, -ry, 1, 1, 0.35), vary(c0, 0.05)); };
  for (let i = 0; i < n; i++) one(-0.05 + i * 0.09, i * 0.03, 0.17, 0.3 + i * 0.5, '#6f7a6a', '#c9c8a8');
  if (big) one(0.0, -0.09, 0.36, 1.4, '#4a4a3c', '#a89a6a');
};
/* reeds and rushes at a wet edge, into a leaf builder */
export function reeds(L, hgt, x0, z0, n, spread = 0.9, tall = 1) {
  for (let i = 0; i < n; i++) { const x = x0 + rr(-spread, spread), z = z0 + rr(-spread, spread), y = hgt(x, z), h = rr(0.7, 1.3) * tall, sw = v => clamp((v.y - y) * 0.8, 0, 1.2);
    L.add(new THREE.ConeGeometry(0.028, h, 3), M(x, y + h * 0.46, z, rr(-0.12, 0.12), rnd() * 6, rr(-0.12, 0.12)), vary(i % 3 ? '#7f9a5a' : '#a9a85c', 0.12), { sway: sw });
    if (i % 4 == 0) L.add(cyl(0.022, 0.022, 0.14, 5), M(x + 0.03, y + h * 0.9, z), vary('#6a4326', 0.08), { sway: sw }); }
}
/* a water-worn stone */
export const stone = (S, x, y, z, r, flat = 0.5, col) => S.add(ball(1, 1), M(x, y, z, rr(-0.1, 0.1), rnd() * 6, rr(-0.1, 0.1), r, r * flat, r * rr(0.75, 1)), col || vary(rnd() < 0.5 ? '#a9a08c' : '#8f8a84', 0.12), { round: true });
/* a bluff of pale rock, lumpy, baked into a solid builder: a list of [x, y, z, rx, ry, rz] lumps */
export function bluff(S, lumps, y0, y1) {
  const c = shade2('#77706a', '#c2b8a6', y0, y1);
  lumps.forEach(([x, y, z, rx, ry, rz]) => S.add(ball(1, 2), M(x, y, z, rnd() * 0.4, rnd() * 6, rnd() * 0.4, rx, ry, rz), v => c(v).multiplyScalar(0.92 + 0.12 * Math.sin(v.y * 5.1 + v.x * 1.7)), { round: true }));
}
/* the inside of a cave: a lumpy shell seen from within. cx, cy, cz its middle; rx, ry, rz its size */
export function caveShell(cx, cy, cz, rx, ry, rz) {
  const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
    const n = 1 + 0.1 * Math.sin(v.x * 5.3 + v.z * 3.1) * Math.cos(v.y * 4.7 + v.x * 2.2) + 0.06 * Math.sin(v.z * 9.1 + v.y * 7.3) + 0.04 * Math.sin(v.x * 13 - v.z * 11);
    v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  const lo = new THREE.Color('#5a5660'), hi = new THREE.Color('#a89c8c'), wet = new THREE.Color('#4a5260'), t = new THREE.Color();
  return made(b => b.add(g, M(cx, cy, cz, 0, 0, 0, rx, ry, rz), q => { const k = sm(cy - ry * 0.5, cy + ry * 0.7, q.y), band = 0.5 + 0.5 * Math.sin(q.y * 5.2 + Math.sin(q.x * 0.9 + q.z * 0.7) * 1.6);
    return t.copy(lo).lerp(hi, clamp(k * 0.7 + band * 0.3, 0, 1)).lerp(wet, sm(0.55, 1, Math.sin(q.x * 0.8 + 1.3) * Math.cos(q.z * 0.9)) * 0.5); }), null, paintMat({ inside: 1, side: THREE.BackSide }));
}
/* daylight seen from inside: an arch of plain colour, and its spill on the floor. Returns { mesh, spill, set(colour, a) } */
export function daylight(x, y, z, w, h) {
  const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(-w / 2, h * 0.55); sh.quadraticCurveTo(-w * 0.42, h, 0, h); sh.quadraticCurveTo(w * 0.42, h, w / 2, h * 0.55); sh.lineTo(w / 2, 0); sh.closePath();
  const mat = new THREE.MeshBasicMaterial({ color: '#f6e8b8', side: THREE.DoubleSide }), mesh = new THREE.Mesh(new THREE.ShapeGeometry(sh, 8), mat);
  mesh.position.set(x, y, z); mesh.rotation.y = Math.PI / 2;
  const spill = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.5, 5), new THREE.ShaderMaterial({ uniforms: { uCol: { value: mat.color }, uA: { value: 0.5 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vU;uniform vec3 uCol;uniform float uA;void main(){float a=smoothstep(0.,.45,vU.x)*smoothstep(1.,.55,vU.x)*smoothstep(1.,0.,vU.y);gl_FragColor=vec4(uCol*a*a*uA,1.);}` }));
  spill.rotation.set(-Math.PI / 2, 0, -Math.PI / 2); spill.position.set(x + 2.4, y + 0.03, z); spill.renderOrder = 3;
  return { mesh, spill, mat, set(c, a) { mat.color.set(c); spill.material.uniforms.uA.value = a; } };
}
/* a ring of pale mushrooms. Nothing about them is meant to be recognised */
export function paleRing(S, hgt, cx, cz, r = 0.6, n = 9) {
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rr(-0.1, 0.1), x = cx + Math.cos(a) * r * rr(0.94, 1.06), z = cz + Math.sin(a) * r * rr(0.9, 1.06), h = rr(0.06, 0.12);
    S.add(cyl(0.012, 0.016, h, 5), M(x, hgt(x, z) + h / 2, z), vary('#e9e0cc', 0.04)); S.add(ball(1, 1), M(x, hgt(x, z) + h, z, 0, 0, 0, 0.046, 0.022, 0.046), vary('#efe6d2', 0.05), { round: true }); }
}
/* a painted pebble as a fill: one bright stone, s its size */
export const pebbleFill = (col, s = 1) => b => b.add(ball(1, 1), M(0, 0, 0, 0, 0.5, 0, 0.055 * s, 0.032 * s, 0.045 * s), vary(col, 0.04), { round: true });
/* ---- things to look closer at (STORY.md 17) */
/* the turn that points a form's own up (+y) along a direction: [rx, ry, rz] for M */
export const aim = (dx, dy, dz) => { const l = Math.hypot(dx, dy, dz) || 1; return [Math.atan2(dz / l, dy / l), 0, -Math.asin(clamp(dx / l, -1, 1))]; };
/* moss on one side of a trunk: flat green pads round the side that faces (nx, nz), from the roots to head height */
export function mossOn(S, x, y, z, r, nx, nz, n = 14) {
  const a0 = Math.atan2(nx, nz);
  for (let i = 0; i < n; i++) { const a = a0 + rr(-0.95, 0.95), h = 0.06 + (i / n) * 1.75 + rr(0, 0.1), rad = r * (1 - h * 0.11) + 0.012, w = rr(0.09, 0.15) * (1 - Math.abs(a - a0) * 0.3);
    S.add(ball(1, 1), M(x + Math.sin(a) * rad, y + h, z + Math.cos(a) * rad, 0, a, 0, w, w * rr(1, 1.5), 0.035), vary(i % 3 ? '#6f8f3c' : '#8aa84a', 0.1), { round: true }); }
}
/* one faint mote over the nearest thing I have not yet looked at closely. list: [{ p: [x, y, z], seen: 'flag', when(f), place }] */
export function wonderGlow(slot, list, f, P, place, t, on) {
  let best = null, bd = 13;
  if (on) for (const w of list) { if (f[w.seen] || (w.place || 'out') != place || (w.when && !w.when(f))) continue; const d = Math.hypot(P.x - w.p[0], P.z - w.p[2]); if (d < bd) { bd = d; best = w; } }
  if (best) slot(best.p[0], best.p[1], best.p[2], 0.3 * (RM ? 0.8 : 0.7 + 0.3 * Math.sin(t * 1.7)) * sm(13, 7, bd) * sm(0.8, 2.2, bd), 60); else slot(0, -99, 0, 0, 1);
}
export { RM };
