/* ghosts: the people who lived here, as echoes. Each is one figure in the 3D game's ghost paint (whole in the middle,
   thin at the edges), lit from inside, doing one everyday thing over and over: latching a gate, carrying water, a child
   setting a stone. They come when I am still, at the edge of what I look at, and they thin to nothing when I look
   straight at them or reach toward them. They never speak. What they do is the clue.
   The figure is drawn as founders.js draws its people (copied here, so the scenes do not pull in the walking game). */
import { THREE, RM, clamp, sm } from '../world3d/core/base.js';
import { scene } from '../world3d/core/gfx.js';
import { M, box, cyl, ball, shade2, vary, paintMat, made } from '../world3d/world/paint.js';
import { glowSlot } from '../world3d/core/feedback.js';

const lathe = (b, prof, col, sz = 0.8, n = 12) => b.add(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), n), M(0, 0, 0, 0, 0, 0, 1, 1, sz), col);
/* a standing figure from a few forms, facing +z. k: robe [low, high], skin, hair, hairStyle, hat, shawl, wide, prop(b) */
export function figure(b, k) {
  const w = k.wide || 1, robe = shade2(k.robe[0], k.robe[1], 0.1, 1.3), skin = vary(k.skin || '#d2a67c', 0.03), hair = vary(k.hair || '#5a4636', 0.05);
  lathe(b, [[0, 0.02], [0.34 * w, 0.02], [0.32 * w, 0.4], [0.24 * w, 0.98], [0.21 * w, 1.26], [0.24 * w, 1.39], [0.19 * w, 1.46], [0.08, 1.51], [0, 1.51]], robe);
  if (k.shawl) b.add(new THREE.TorusGeometry(0.17 * w, 0.08, 6, 12), M(0, 1.4, 0, Math.PI / 2 + 0.12, 0, 0), vary(k.shawl, 0.06));
  b.add(ball(0.14, 2), M(0, 1.66, 0.01), skin, { round: true });
  const hs = k.hairStyle || 'short';
  if (hs != 'bald') b.add(ball(0.146, 2), M(0, 1.69, -0.035, 0, 0, 0, 1, 0.95, 1), hair, { round: true });
  if (hs == 'plait') b.add(cyl(0.035, 0.05, 0.5, 6), M(0.02, 1.3, -0.17, 0.12, 0, 0), hair);
  if (hs == 'long') b.add(ball(1, 2), M(0, 1.42, -0.1, 0.1, 0, 0, 0.17, 0.34, 0.1), hair, { round: true });
  if (k.hat == 'straw') { const c = vary('#d9c48a', 0.06); b.add(cyl(0.4, 0.42, 0.025, 14), M(0, 1.78, 0, 0.1, 0, 0.04), c); b.add(cyl(0.13, 0.16, 0.13, 10), M(0, 1.85, 0, 0.1, 0, 0.04), c); }
  if (k.hat == 'scarf') b.add(ball(1, 2), M(0, 1.71, -0.02, 0, 0, 0, 0.158, 0.15, 0.16), vary(k.hatc || '#9A4B2A', 0.05), { round: true });
  b.add(cyl(0.05, 0.06, 0.52, 6), M(0.27 * w, 1.14, 0.06, k.reach ? -1.1 : -0.35, 0, 0.12), robe); b.add(ball(0.055, 1), M(0.3 * w, k.reach ? 1.0 : 0.9, k.reach ? 0.42 : 0.16), skin, { round: true });
  b.add(cyl(0.05, 0.06, 0.52, 6), M(-0.27 * w, 1.14, 0.02, -0.1, 0, -0.1), robe); b.add(ball(0.055, 1), M(-0.3 * w, 0.88, 0.05), skin, { round: true });
  if (k.prop) k.prop(b, w);
}
export const LIST = [];
const v = new THREE.Vector3();
/* o: k (the figure), h (scale), path(u, g) sets g.x, g.z, g.ry, g.lean, g.drop for u from 0 to 1 over o.secs, y(x, z) the ground,
   prop (a fill for a small thing that moves with them, placed by path as g.px, g.py, g.pz), max (how firm at most) */
export function ghost(o) {
  const mat = paintMat({ ghost: true, side: THREE.DoubleSide, glow: 0.34 }); mat.uniforms.uSolid.value = 0;
  const mesh = made(b => figure(b, o.k), null, mat), group = new THREE.Group(); group.add(mesh); mesh.scale.setScalar(o.h || 1); group.visible = false; scene.add(group);
  let prop = null; if (o.prop) { prop = made(o.prop, null, mat); prop.visible = false; scene.add(prop); }
  const g = { id: o.id, o, mat, mesh, group, prop, solid: 0, want: 0, u: 0, x: 0, z: 0, ry: 0, lean: 0, drop: 0, px: 0, py: -99, pz: 0, play: false, seen: 0, plays: 0, glow: glowSlot(1, 0.92, 0.72), sx: -1, sy: -1, gone: 0 };
  o.path(0, g); LIST.push(g); return g;
}
/* each frame: k is how much the place allows them now (0..1); near(sx, sy) says how close the finger or the pointer is
   to a point on the screen (pixels), centre how near the middle of the view */
export function stepGhosts(dt, t, cam, size, nearPx) {
  for (const g of LIST) {
    if (g.play) { g.u += dt / g.o.secs; if (g.u >= 1) { g.u = 1; g.play = false; g.want = 0; g.plays++; if (g.o.done) g.o.done(g); } g.o.path(g.u, g); }
    /* where they are on the screen, and how straight I look at them */
    v.set(g.x, g.o.y(g.x, g.z) + 1.1 * (g.o.h || 1), g.z).project(cam);
    const on = v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2; g.sx = (v.x * 0.5 + 0.5) * size.w; g.sy = (-v.y * 0.5 + 0.5) * size.h;
    const near = on ? nearPx(g.sx, g.sy) : 1e9, centre = Math.hypot(v.x * size.w / size.h, v.y);
    const looked = sm(150, 50, near);                       /* a finger or pointer reaching toward them */
    g.gone = Math.max(0, g.gone - dt); if (looked > 0.6 && g.solid > 0.08) g.gone = 1.2;
    let want = g.want * (g.o.max || 0.62) * (0.55 + 0.45 * sm(0.04, 0.3, centre)) * (1 - looked) * (g.gone > 0 ? 0 : 1);
    if (!RM && want > 0) want *= 0.86 + 0.14 * Math.sin(t * 2.3 + g.x);            /* a light that is not quite steady */
    g.solid += (want - g.solid) * Math.min(1, dt * (want < g.solid ? 6 : 1.4));
    g.mat.uniforms.uSolid.value = g.solid; const vis = g.solid > 0.015; g.group.visible = vis;
    if (vis) { const yy = g.o.y(g.x, g.z); g.group.position.set(g.x, yy + g.drop + (RM ? 0 : Math.sin(t * 1.1 + g.z) * 0.01), g.z); g.group.rotation.y = g.ry; g.mesh.rotation.x = g.lean;
      if (g.solid > 0.2 && on && centre < 1) g.seen += dt; }
    if (g.prop) { g.prop.visible = vis && g.py > -50; if (g.prop.visible) g.prop.position.set(g.px, g.py, g.pz); }
    g.glow(g.x, g.o.y(g.x, g.z) + 1.0 * (g.o.h || 1) + g.drop, g.z, vis ? g.solid * 0.32 : 0, 340 * (g.o.h || 1));
  }
}
export const ghostInfo = () => LIST.map(g => ({ id: g.id, solid: +g.solid.toFixed(2), play: g.play, plays: g.plays, x: Math.round(g.sx), y: Math.round(g.sy) }));
