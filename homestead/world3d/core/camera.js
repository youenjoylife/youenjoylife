/* camera: through my own eyes by default (eye height, a very gentle bob, a look that eases toward where I walk and what
   I need), or from behind and a little above. Rooms are always seen through my eyes. */
import { THREE, RM, $, clamp, lerp, sm, wrap } from './base.js';
import { U, camera, Q, resize } from './gfx.js';
import { G } from './state.js';
import { here, floorAt } from './places.js';
import { P, walk, keys, who, input } from './player.js';
import { blockers } from '../world/props.js';
import { QS } from './base.js';
import { blink } from './feedback.js';

/* my breath: a slow rise and fall of the eye and the hands, slower when I have been still, quicker and a little deeper
   after walking (exertion climbs while I walk and settles over half a minute). Off under reduced motion */
export const breath = { ph: 0, v: 0, ex: 0, rate: 0.2 };
function breathe(dt) {
  if (RM) { breath.v = 0; return; }
  const walking = P.moving ? clamp(P.speed / 2.6, 0, 1) : 0;
  breath.ex = clamp(breath.ex + (walking ? walking * dt / 14 : -dt / 30), 0, 1);
  const want = 0.19 + 0.17 * breath.ex; breath.rate += (want - breath.rate) * Math.min(1, dt * 0.5);     /* the rate itself eases, so the rhythm never skips */
  breath.ph += dt * breath.rate * Math.PI * 2;
  const s = Math.sin(breath.ph); breath.v = (s > 0 ? s : s * 0.8) * (0.7 + 0.5 * breath.ex);              /* in a little longer than out */
}
/* the phone held up as a window (core/input.js): a turn of the phone turns my head by the same angle. My own look, but
   gentle hand tremor does not count as moving (stillness is not broken by it) */
export function lookTilt(dy, dp) {
  if (!G.started || G.ended || G.frozen || G.lying) return;
  const sp = Math.hypot(dy, dp) / Math.max(cam.dt, 1 / 120);
  if (sp > 0.12) { cam.vy = cam.vp = 0; cam.auto = Math.max(cam.auto, 2.5); }
  if (sp > 0.8) G.still = 0;
  if (firstPerson()) { cam.yaw += dy; cam.lp = clamp(cam.lp + dp, -1.05, 0.85); }
  else { cam.yaw += dy; cam.pitch = clamp(cam.pitch - dp * 0.6, 0.04, 0.75); }
}

export const cam = { yaw: 0, pitch: 0.2, lp: -0.03, auto: 0, intro: 0, idle: 0, sitT: 0, started: false, pos: new THREE.Vector3(), look: new THREE.Vector3(),
  vy: 0, vp: 0, off: new THREE.Vector3(), offV: new THREE.Vector3(), last: new THREE.Vector3(), dt: 0, t: 0 };
export const V = { view: QS.get('view') == 'tp' ? 'tp' : 'fp' };
export const firstPerson = () => V.view == 'fp' || !!here().fp;
input.yaw = () => cam.yaw;
Q.fov = () => firstPerson() ? (Q.portrait ? 72 : 60) : (Q.portrait ? 62 : 50);
export function setView(v) { V.view = v; cam.started = false; $('view').classList.toggle('tp', v == 'tp'); refreshView(); }
export function refreshView() { const fp = firstPerson(); U.uFP.value = fp ? 1 : 0; who.visible = !fp; cam.started = false; resize(); }
export function lookBy(dx, dy, s) {
  if (!G.started || G.ended || G.frozen || G.lying) return;
  G.still = 0; cam.vy = cam.vp = 0;                 /* my own look always wins: whatever the guide was doing stops at once */
  if (firstPerson()) { cam.yaw -= dx * 0.0026 * s; cam.lp = clamp(cam.lp - dy * 0.0022 * s, -1.05, 0.85); cam.auto = 5; }
  else { cam.yaw -= dx * 0.003 * s; cam.pitch = clamp(cam.pitch + dy * 0.002 * s, 0.04, 0.75); cam.auto = 7; }
}
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
/* the guide (the camera leaning toward where I walk or what I need) asks for a turn; the turn itself is the second half
   of a critically damped spring: its rate eases in and out, so a guide that starts or stops never jerks. */
const GUIDE = 10;
function guided(dt, yaw0, lp0) {
  if (dt <= 0) return;
  const k = Math.min(1, dt * GUIDE), wy = clamp((cam.yaw - yaw0) / dt, -2.2, 2.2), wp = clamp((cam.lp - lp0) / dt, -1.4, 1.4);      /* and never faster than a calm turn of the head */
  cam.vy += (wy - cam.vy) * k; cam.vp += (wp - cam.vp) * k;
  cam.yaw = yaw0 + cam.vy * dt; cam.lp = clamp(lp0 + cam.vp * dt, -1.05, 1.1);
}
/* a cut in where I stand (sitting down on a seat, a wake somewhere else) is not a cut for the eye: the jump is taken up
   by an offset that springs back to nothing in about half a second. A veil or shut eyes hide a real cut */
function settle(dt, x, y, z) {
  const jx = x - cam.last.x, jy = y - cam.last.y, jz = z - cam.last.z, j = Math.hypot(jx, jy, jz);
  if (cam.started && dt > 0 && j > Math.max(0.12, 4.5 * dt) && j < 4 && !G.frozen) cam.off.add(tmpV2.set(-jx, -jy, -jz));
  cam.last.set(x, y, z);
  if (RM || G.frozen) { cam.off.set(0, 0, 0); cam.offV.set(0, 0, 0); return; }
  const w = 9, h = Math.min(dt, 0.05);                /* critically damped: x'' = -w^2 x - 2w x' */
  for (let left = dt; left > 1e-5; left -= h) { const s = Math.min(h, left);
    cam.offV.addScaledVector(cam.off, -w * w * s).multiplyScalar(Math.max(0, 1 - 2 * w * s)); cam.off.addScaledVector(cam.offV, s); }
  if (cam.off.lengthSq() < 1e-8) { cam.off.set(0, 0, 0); cam.offV.set(0, 0, 0); }
}
const TURN = { yaw: 0, rate: 0 };
export function moveCamera(dt, t) {
  breathe(dt);
  /* a very fast turn of the head: a soft blink (as eyes do) */
  if (dt > 0) { const r = Math.abs(wrap(cam.yaw - TURN.yaw)) / dt; TURN.rate += (r - TURN.rate) * Math.min(1, dt * 12); if (TURN.rate > 6.5 && G.started && firstPerson() && blink()) TURN.rate = 0; }
  TURN.yaw = cam.yaw;
  cam.auto -= dt; cam.idle = P.moving ? 0 : cam.idle + dt; cam.dt = dt; cam.t += dt;
  const yaw0 = cam.yaw, lp0 = cam.lp;
  if (firstPerson()) { eyeCamera(dt, t, yaw0, lp0); return; }
  const f = G.focus;
  if (G.sitting) { cam.sitT += dt; if (cam.auto <= 0) cam.yaw += cam.sitT < 5 ? wrap(P.h + Math.PI + 0.3 - cam.yaw) * Math.min(1, dt * 1.2) : dt * (RM ? 0 : 0.03); }
  else if (P.moving && cam.auto <= 0 && !(keys.KeyS || keys.ArrowDown)) cam.yaw += wrap(P.h + Math.PI - cam.yaw) * Math.min(1, dt * 0.9);
  if (f && G.started && !G.sitting && cam.auto <= 0 && cam.idle > 0.9 && cam.intro >= 1) {
    const dx = P.x - f.p[0], dz = P.z - f.p[2];
    if (Math.hypot(dx, dz) > 1.2) { const d = wrap(Math.atan2(dx, dz) - cam.yaw), lim = Q.portrait ? 0.16 : 0.3; if (Math.abs(d) > lim) cam.yaw += (d - Math.sign(d) * lim) * Math.min(1, dt * 1.6); }
  }
  if (cam.auto > 0) { cam.vy = cam.vp = 0; } else guided(dt, yaw0, lp0);
  const intro = 1 - sm(0, 1, cam.intro), sit = P.sit;
  const D = (Q.portrait ? 7.2 : 6.4) + intro * 7 + sit * 1.2, pitch = cam.pitch + intro * 0.22 - sit * 0.04;
  const py = floorAt(P.x, P.z);
  tmpV.set(P.x + Math.sin(cam.yaw) * Math.cos(pitch) * D, py + 1.5 + Math.sin(pitch) * D, P.z + Math.cos(cam.yaw) * Math.cos(pitch) * D);
  for (let i = 0, d = D; i < 6; i++) {            /* never inside a tree or a house: come in closer instead */
    let hit = false; for (const b of blockers) if ((tmpV.x - b[0]) ** 2 + (tmpV.y - b[1]) ** 2 + (tmpV.z - b[2]) ** 2 < b[3] * b[3]) { hit = true; break; }
    if (!hit) break; d *= 0.76;
    tmpV.set(P.x + Math.sin(cam.yaw) * Math.cos(pitch) * d, py + 1.5 + Math.sin(pitch) * d, P.z + Math.cos(cam.yaw) * Math.cos(pitch) * d);
  }
  tmpV.y = Math.max(tmpV.y, floorAt(tmpV.x, tmpV.z) + 0.7);
  if (here().camFix) here().camFix(tmpV);
  tmpV.y += RM ? 0 : Math.abs(Math.cos(P.ph)) * 0.028 * clamp(P.speed / 2.6, 0, 1);
  const k = cam.started ? Math.min(1, dt * 6) : 1; cam.started = true;
  cam.pos.lerp(tmpV, k); camera.position.copy(cam.pos);
  tmpV2.set(P.x, py + (Q.portrait ? 2.55 : 2.0) - sit * 0.3 + intro * 1.2, P.z);
  cam.look.lerp(tmpV2, k); camera.lookAt(cam.look);
}
function easeTo(tx, ty, tz, eyeY, dt, far, rate = 2.2) {
  const dx = P.x - tx, dz = P.z - tz, dd = Math.hypot(dx, dz); if (dd < 0.5) return;
  const d = wrap(Math.atan2(dx, dz) - cam.yaw), lim = far ? (Q.portrait ? 0.12 : 0.25) : 0.03; if (Math.abs(d) > lim) cam.yaw += (d - Math.sign(d) * lim) * Math.min(1, dt * rate);
  const want = clamp(Math.atan2(ty - eyeY, dd), -0.8, 0.5), dp = want - cam.lp, pl = far ? 0.14 : 0.03;
  if (Math.abs(dp) > pl) cam.lp += (dp - Math.sign(dp) * pl) * Math.min(1, dt * rate);
}
function eyeCamera(dt, t, yaw0, lp0) {
  const free = cam.auto <= 0, py = floorAt(P.x, P.z), sit = P.sit, lie = P.lie;
  const eyeY = py + 1.62 - sit * 0.62 - lie * 1.05;
  const f = G.lookAt || G.focus;
  if (G.lying) { cam.lp += (1.05 - cam.lp) * Math.min(1, dt * 0.8); }
  else if (G.sitting) {
    cam.sitT += dt;
    if (G.lookAt && free) easeTo(f.p[0], f.p[1], f.p[2], eyeY, dt, false, 0.7);       /* my own eyes win: guide only when I am not looking */
    else if (free) { const sway = RM ? 0 : Math.sin(cam.sitT * 0.25) * 0.1; cam.yaw += wrap((G.sitYaw == null ? P.h + Math.PI : G.sitYaw) + sway - cam.yaw) * Math.min(1, dt * 1.3); cam.lp += (0.06 - cam.lp) * Math.min(1, dt); }
  } else if (G.lookAt && cam.intro >= 1 && free) { easeTo(f.p[0], f.p[1], f.p[2], eyeY, dt, false, 1.6); }
  else if (free && walk.pts.length && P.moving) {
    cam.yaw += wrap(P.h + Math.PI - cam.yaw) * Math.min(1, dt * 2.6); cam.lp += (-0.05 - cam.lp) * Math.min(1, dt * 1.5);
  } else if (free && cam.idle > 0.3 && G.started && cam.intro >= 1 && f && !f.noLook) {
    const dd = Math.hypot(P.x - f.p[0], P.z - f.p[2]);
    easeTo(f.p[0], f.p[1] + (f.flat ? 1.0 : 0.15), f.p[2], eyeY, dt, dd > 5);
  }
  if (free) guided(dt, yaw0, lp0); else { cam.vy = cam.vp = 0; }
  /* a gentle head bob: a soft rise and fall with each step, gone as I slow */
  const w = clamp(P.speed / 2.6, 0, 1), bob = RM ? 0 : (1 - Math.cos(P.ph * 2)) * 0.011 * w * w, intro = 1 - sm(0, 1, cam.intro);
  settle(dt, P.x, eyeY, P.z);
  /* and my breath: the eye rises a few millimetres and the head tips back a hair on the in-breath */
  const br = breath.v * (1 - 0.6 * lie);
  cam.started = true; cam.pos.set(P.x + cam.off.x, eyeY + bob + cam.off.y + br * 0.0065, P.z + cam.off.z); camera.position.copy(cam.pos);
  camera.rotation.set(cam.lp + intro * 0.5 * (here().outdoor ? 1 : 0) + br * 0.0035, cam.yaw, (RM ? 0 : Math.sin(P.ph) * 0.004 * w) + lie * 0.5, 'YXZ');
}
