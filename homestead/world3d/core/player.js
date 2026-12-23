/* player: where I stand, how I walk (a tapped spot, or the keys), what I bump into, and the walker in the long coat who
   is only seen in third person. */
import { THREE, RM, clamp, lerp, wrap, sm } from './base.js';
import { U, scene } from './gfx.js';
import { G } from './state.js';
import { here, floorAt } from './places.js';
import { Builder, M, box, cyl, ball, shade2, vary, painted, INKTHIN } from '../world/paint.js';
import { sfx } from '../audio/audio.js';
import { buzz } from './feedback.js';

export const P = { x: 0, z: 0, h: Math.PI, ph: 0, speed: 0, acc: 0, sv: 0, lv: 0, sit: 0, lie: 0, reach: 0, moving: false, pz: 0, bare: false, quiet: false, load: 0 };
export const walk = { pts: [], act: null, stuck: 0 };
export const keys = {};
export const input = { yaw: () => 0 };              /* the camera tells the walker which way the keys point */
export const who = new THREE.Group(); scene.add(who);
const body = new THREE.Group(); who.add(body);
const part = (b, x, y, z, parent = body, ink = INKTHIN) => { const m = painted(b.build(), ink); m.position.set(x, y, z); parent.add(m); return m; };
let legL, legR, armL, armR, tail, torso, coatM, shirtM, packM; const boots = [], bare = [], armC = [], armS = [];
{
  const coat = shade2('#6b3a24', '#a05a30', 0.3, 1.5), coatD = vary('#5a301e', 0.04), skin = vary('#d9b48a', 0.03);
  let b = new Builder();
  /* the long coat: a lathe that flares to the hem */
  const prof = [[0.0, 0.36], [0.33, 0.36], [0.36, 0.42], [0.3, 0.75], [0.2, 1.06], [0.215, 1.28], [0.25, 1.4], [0.2, 1.47], [0.085, 1.52], [0.0, 1.52]].map(p => new THREE.Vector2(p[0], p[1]));
  b.add(new THREE.LatheGeometry(prof, 14), M(0, 0, 0, 0, 0, 0, 1, 1, 0.82), coat);
  coatM = part(b, 0, 0, 0); b = new Builder();
  /* under the coat: a pale shirt and dark trousers, seen once the coat is left on its peg */
  { const sp = [[0.0, 0.5], [0.2, 0.5], [0.19, 1.02], [0.185, 1.28], [0.215, 1.4], [0.18, 1.47], [0.085, 1.52], [0.0, 1.52]].map(p => new THREE.Vector2(p[0], p[1]));
    b.add(new THREE.LatheGeometry(sp, 12), M(0, 0, 0, 0, 0, 0, 1, 1, 0.78), shade2('#5a4a3a', '#e6dcc4', 0.95, 1.08)); shirtM = part(b, 0, 0, 0); shirtM.visible = false; b = new Builder(); }
  b.add(box(0.5, 0.07, 0.42), M(0, 1.04, 0, 0, 0, 0, 0.84, 1, 0.86), vary('#3A2817', 0.03), { round: true });           /* belt */
  b.add(new THREE.TorusGeometry(0.115, 0.06, 6, 12), M(0, 1.5, 0, Math.PI / 2, 0, 0), vary('#E3B44A', 0.04));               /* scarf */
  b.add(ball(0.145, 2), M(0, 1.68, 0.01), skin, { round: true });                                                         /* head */
  b.add(ball(0.152, 2), M(0, 1.7, -0.03, 0, 0, 0, 1, 0.95, 1), vary('#3A2817', 0.04), { round: true });                   /* hair */
  b.add(cyl(0.34, 0.36, 0.03, 14), M(0, 1.79, 0, 0.07, 0, 0), vary('#6E5638', 0.04));                                      /* hat brim */
  b.add(cyl(0.135, 0.16, 0.17, 12), M(0, 1.88, 0, 0.07, 0, 0), vary('#6E5638', 0.04));
  b.add(cyl(0.165, 0.165, 0.04, 12), M(0, 1.825, 0, 0.07, 0, 0), vary('#9A4B2A', 0.03));                                   /* hat band */
  torso = part(b, 0, 0, 0); b = new Builder();
  b.add(box(0.2, 0.22, 0.09), M(0.27, 0.9, -0.05, 0, 0, 0.08), vary('#C9AE80', 0.04), { round: true });                    /* satchel */
  b.add(box(0.035, 0.75, 0.02), M(0.03, 1.22, -0.2, 0, 0, 0.62), vary('#8A6a4a', 0.03));                                   /* its strap, across the back */
  packM = part(b, 0, 0, 0);
  const leg = () => { const b = new Builder(); b.add(cyl(0.075, 0.065, 0.48, 7), M(0, -0.24, 0), coatD); return b; };
  const foot = (c, h) => { const b = new Builder(); b.add(box(0.13, h, 0.25), M(0, -0.5 - (0.11 - h) / 2, 0.05), vary(c, 0.03), { round: true }); return b; };
  legL = part(leg(), -0.11, 0.56, 0); legR = part(leg(), 0.11, 0.56, 0);
  for (const l of [legL, legR]) { boots.push(part(foot('#2e2018', 0.11), 0, 0, 0, l)); bare.push(part(foot('#d9b48a', 0.07), 0, 0, 0, l)); }
  const arm = () => { const b = new Builder(); b.add(cyl(0.062, 0.07, 0.56, 7), M(0, -0.27, 0), coat); b.add(ball(0.062, 1), M(0, -0.58, 0), skin, { round: true }); return b; };
  const sarm = () => { const b = new Builder(); b.add(cyl(0.05, 0.056, 0.56, 7), M(0, -0.27, 0), vary('#e6dcc4', 0.04)); b.add(ball(0.058, 1), M(0, -0.58, 0), skin, { round: true }); return b; };
  const pivot = x => { const g = new THREE.Group(); g.position.set(x, 1.4, 0); body.add(g); armC.push(part(arm(), 0, 0, 0, g)); const s = part(sarm(), 0, 0, 0, g); s.visible = false; armS.push(s); return g; };
  armL = pivot(-0.275); armR = pivot(0.275); armL.rotation.z = -0.1; armR.rotation.z = 0.1;
  b = new Builder(); b.add(box(0.1, 0.42, 0.03), M(0, -0.21, 0), shade2('#C98A2B', '#E3B44A', 1.0, 1.5), { round: true });
  tail = part(b, 0.07, 1.5, -0.14); tail.rotation.x = 0.25;
}
/* what I am wearing: the long coat (or the shirt under it), and the pack */
const worn = { coat: true, pack: true };
export function dress(o) {
  Object.assign(worn, o); coatM.visible = worn.coat; shirtM.visible = !worn.coat; packM.visible = worn.pack; tail.visible = worn.coat;
  armC.forEach(a => { a.visible = worn.coat; }); armS.forEach(s => { s.visible = !worn.coat; });
}
export function poseWalker(dt, t) {
  boots.forEach(m => { m.visible = !P.bare; }); bare.forEach(m => { m.visible = !!P.bare; });
  const w = clamp(P.speed / 2.6, 0, 1), s = Math.sin(P.ph), sit = P.sit;
  const sw = 0.62 * w, bob = RM ? 0 : Math.abs(Math.cos(P.ph)) * 0.045 * w, breath = Math.sin(t * 1.7) * 0.008 * (1 - w);
  legL.rotation.x = lerp(s * sw, -1.45, sit); legR.rotation.x = lerp(-s * sw, -1.45, sit);
  armL.rotation.x = lerp(-s * sw * 0.7, -0.75, sit); armR.rotation.x = lerp(s * sw * 0.7, -0.75, sit) - P.reach * 1.35;
  body.position.y = bob - sit * 0.33; body.rotation.x = 0.07 * w + sit * 0.06; body.rotation.z = Math.sin(P.ph) * 0.025 * w;
  torso.scale.y = coatM.scale.y = shirtM.scale.y = 1 + breath; torso.rotation.y = coatM.rotation.y = shirtM.rotation.y = packM.rotation.y = Math.sin(P.ph) * 0.06 * w;
  tail.rotation.x = 0.25 + 0.5 * w + Math.sin(t * 2.3) * 0.12 * U.uWind.value; tail.rotation.z = Math.sin(t * 1.7 + 1) * 0.15 * U.uWind.value;
  if (P.hs == null || dt <= 0) P.hs = P.h; else P.hs += wrap(P.h - P.hs) * Math.min(1, dt * 10);          /* the body turns; it never flips */
  who.position.set(P.x, floorAt(P.x, P.z), P.z); who.rotation.y = P.hs;
}


/* walk to a spot, then do something there */
export function goTo(x, z, act, via) {
  const pl = here(), b = pl.bounds;
  if (pl.clamp) { const c = pl.clamp(P.x, P.z, x, z); x = c[0]; z = c[1]; }
  if (b) { if (b.r) { const d = Math.hypot(x - b.cx, z - b.cz); if (d > b.r) { x = b.cx + (x - b.cx) / d * b.r; z = b.cz + (z - b.cz) / d * b.r; } } else { x = clamp(x, b.x0, b.x1); z = clamp(z, b.z0, b.z1); } }
  walk.pts = (pl.route && pl.route(P.x, P.z, x, z, via)) || [[x, z]]; walk.act = act || null; walk.stuck = 0;
  return walk.pts[walk.pts.length - 1];
}
export function stopWalk() { walk.pts = []; walk.act = null; }
function collide(ox, oz) {
  const pl = here();
  for (const c of pl.colliders) { const dx = P.x - c[0], dz = P.z - c[1], d = Math.hypot(dx, dz); if (d < c[2] && d > 0.0001) { P.x = c[0] + dx / d * c[2]; P.z = c[1] + dz / d * c[2]; } }
  for (const w of pl.walls) w(P);
  /* the open land: only where a zone or a path is open to me */
  if (pl.allow && !pl.allow(P.x, P.z) && pl.allow(ox, oz)) { if (pl.allow(P.x, oz)) P.z = oz; else if (pl.allow(ox, P.z)) P.x = ox; else { P.x = ox; P.z = oz; } }
  const b = pl.bounds;
  if (b) { if (b.r) { const d = Math.hypot(P.x - b.cx, P.z - b.cz); if (d > b.r) { P.x = b.cx + (P.x - b.cx) / d * b.r; P.z = b.cz + (P.z - b.cz) / d * b.r; } } else { P.x = clamp(P.x, b.x0, b.x1); P.z = clamp(P.z, b.z0, b.z1); } }
}
let stepSide = 0;
function stepOnce(dt) {
  let vx = 0, vz = 0, want = 0, cap = 99, glide = false;
  const kx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), kz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  if ((kx || kz) && !G.page && !G.frozen && !G.vision) {
    walk.pts = []; walk.act = null; const yaw = input.yaw(), fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    vx = fx * kz - fz * kx; vz = fz * kz + fx * kx; const l = Math.hypot(vx, vz); vx /= l; vz /= l; want = 1; P.kb = true; P.dx = vx; P.dz = vz;
  } else if (walk.pts.length) { P.kb = false;
    const [tx, tz] = walk.pts[0], dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz);
    const last = walk.pts.length == 1;
    if (d < (last ? 0.03 : 0.3)) { walk.pts.shift(); if (!walk.pts.length && walk.act) { const a = walk.act; walk.act = null; a(); } }
    else { vx = dx / d; vz = dz / d; want = 1; if (last) cap = Math.min(Math.sqrt(7 * d), 7 * d); }      /* only the last stretch slows, and briefly: a walk settles where it ends, it does not drift on */
  } else if (P.kb && P.speed > 0.03 && !G.frozen) { vx = P.dx; vz = P.dz; glide = true; }      /* the keys let go: a step or two of slowing, not a dead stop */
  const target = want * 2.3 * (1 - 0.3 * P.load);
  /* and eases in: I lean into a step, I do not jump into it. The speed is a soft spring, so it never starts or stops dead */
  P.acc += ((target - P.speed) * (target > P.speed ? 3.2 : 5) - P.acc) * Math.min(1, dt * 9); P.speed = Math.max(0, P.speed + P.acc * dt);
  if (P.speed > cap) { P.acc = Math.min(P.acc, (cap - P.speed) / Math.max(dt, 1e-3)); P.speed = cap; }
  P.pz = P.z; P.px = P.x; const ox = P.x, oz = P.z;
  /* a tree or a stone in the way: lean round it before touching it, rather than bumping and sliding off it */
  if (want && walk.pts.length) { const pl = here(), [tx, tz] = walk.pts[0];
    for (const c of pl.colliders) { const dx = P.x - c[0], dz = P.z - c[1], d = Math.hypot(dx, dz), m = c[2] + 0.7; if (d >= m || d < 1e-4 || Math.hypot(tx - c[0], tz - c[1]) < m + 0.05) continue;
      const nx = dx / d, nz = dz / d, dot = vx * nx + vz * nz; if (dot >= 0) continue; const w = sm(m, c[2], d);
      vx -= nx * dot * w; vz -= nz * dot * w; const l = Math.hypot(vx, vz); if (l > 1e-3) { vx /= l; vz /= l; } else { vx = -nz; vz = nx; } } }
  /* the way I go turns on a curve, never on a point: round a corner of a route, or as the keys change */
  if (want) { if (P.mx == null || P.speed < 0.05) { P.mx = vx; P.mz = vz; } else { const k = Math.min(1, dt * 7); P.mx += (vx - P.mx) * k; P.mz += (vz - P.mz) * k; const l = Math.hypot(P.mx, P.mz) || 1; P.mx /= l; P.mz /= l; }
    if (walk.pts.length != 1 || Math.hypot(walk.pts[0][0] - P.x, walk.pts[0][1] - P.z) > 0.5) { vx = P.mx; vz = P.mz; } }
  if (want || glide) {
    const st = walk.pts.length == 1 ? Math.min(P.speed * dt, Math.hypot(walk.pts[0][0] - P.x, walk.pts[0][1] - P.z)) : P.speed * dt;
    P.x += vx * st; P.z += vz * st;
    if (P.speed > 0.02) P.h += wrap(Math.atan2(vx, vz) - P.h) * Math.min(1, dt * 7);
    collide(ox, oz);
    const moved = Math.hypot(P.x - ox, P.z - oz);
    if (walk.pts.length) { walk.stuck = moved < P.speed * dt * 0.35 ? walk.stuck + dt : 0; if (walk.stuck > 0.7) { const a = walk.act, [tx, tz] = walk.pts[walk.pts.length - 1]; walk.pts = []; walk.act = null; if (a && Math.hypot(tx - P.x, tz - P.z) < 1.8) a(); } }
    const before = Math.floor(P.ph / Math.PI); P.ph += moved * 2.35;
    if (Math.floor(P.ph / Math.PI) != before) {
      const pl = here(), kind = (pl.surf && pl.surf(P.x, P.z)) || (pl.step == 'wood' ? 'wood' : pl.dirt && pl.dirt(P.x, P.z) ? 'dirt' : pl.step);   /* the sound of a step is the ground it lands on */
      const q = P.bare ? 0.55 : 1, lo = P.bare ? 0.84 : 1;          /* bare feet are quieter */
      if (kind == 'wood' || kind == 'stone' || kind == 'scree') buzz(kind == 'wood' ? 'wood' : 'stone');      /* boards and rock answer the foot, very lightly */
      if (kind == 'wood') sfx('step_wood_' + (1 + (stepSide++ % 3)), 0.14 * q, 0.9 + Math.random() * 0.16);
      else if (kind == 'water') { sfx('mud_1', 0.2, 1.5 + Math.random() * 0.3); sfx('splash_1', 0.07, 1.3 + Math.random() * 0.3, 0.03); stepSide++; }
      else if (kind == 'mud') sfx('mud_1', 0.26 * q, 0.95 + Math.random() * 0.2);
      else if (kind == 'cob') sfx('step_dirt_' + (1 + (stepSide++ % 5)), 0.13 * q, (0.72 + Math.random() * 0.1) * lo);
      else if (kind == 'scree') { sfx('step_stone_' + (1 + (stepSide++ % 3)), 0.12 * q, (0.8 + Math.random() * 0.2) * lo); sfx('crumble_1', 0.05 * q, 1.5 + Math.random() * 0.4, 0.04); }
      else if (P.quiet && (kind == 'grass' || kind == 'leaf' || !kind)) stepSide++;          /* I have learned to walk without a sound on grass */
      else if (kind == 'stone') sfx('step_stone_' + (1 + (stepSide++ % 3)), 0.13 * q, (0.9 + Math.random() * 0.16) * lo);
      else if (kind == 'dirt') sfx('step_dirt_' + (1 + (stepSide++ % 5)), 0.16 * q, (0.92 + Math.random() * 0.16) * lo);
      else if (kind == 'leaf') { sfx('step_grass_' + (1 + (stepSide++ % 4)), 0.16 * q, (0.74 + Math.random() * 0.12) * lo); sfx('step_dirt_' + (1 + (stepSide % 5)), 0.07 * q, 0.8); }
      else sfx('step_grass_' + (1 + (stepSide++ % 4)), 0.22 * q, (0.92 + Math.random() * 0.16) * lo);
    }
  } else { P.ph += (Math.round(P.ph / Math.PI) * Math.PI - P.ph) * Math.min(1, dt * 8); }
  P.moving = want > 0 || glide;
}
/* sitting down, getting up, lying down and waking are critically damped springs: they ease in and out, with no jolt */
const spring = (x, v, to, w, dt) => { const h = Math.min(dt, 0.04); for (let left = dt; left > 1e-5; left -= h) { const s = Math.min(h, left); v += (-(w * w) * (x - to) - 2 * w * v) * s; x += v * s; } return [x, v]; };
export function moveWalker(dt) {
  P.reach = Math.max(0, P.reach - dt * 1.3);
  if (RM) { P.sit = G.sitting ? 1 : 0; P.lie = G.lying ? 1 : 0; P.sv = P.lv = 0; }
  else { [P.sit, P.sv] = spring(P.sit, P.sv, G.sitting ? 1 : 0, G.sitting ? 3.2 : 4.5, dt); [P.lie, P.lv] = spring(P.lie, P.lv, G.lying ? 1 : 0, 2.6, dt);
    if (!G.sitting && P.sit < 0.002 && Math.abs(P.sv) < 0.01) P.sit = P.sv = 0; P.sit = clamp(P.sit, 0, 1.02); P.lie = clamp(P.lie, 0, 1.02); }
  if (G.sitting || G.lying || G.frozen) { P.speed = P.acc = 0; P.moving = false; return; }
  for (let left = dt; left > 0.0001; left -= 0.05) stepOnce(Math.min(0.05, left));   /* small steps, so a fast clock cannot walk through a fence */
}
