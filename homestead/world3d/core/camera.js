/* camera: through my own eyes by default (eye height, a very gentle bob, a look that eases toward where I walk and what
   I need), or from behind and a little above. Rooms are always seen through my eyes. */
import { THREE, RM, $, clamp, lerp, sm, wrap } from './base.js';
import { U, camera, Q, resize } from './gfx.js';
import { G } from './state.js';
import { here, floorAt } from './places.js';
import { P, walk, keys, who, input } from './player.js';
import { blockers } from '../world/props.js';
import { QS } from './base.js';

export const cam = { yaw: 0, pitch: 0.2, lp: -0.03, auto: 0, intro: 0, idle: 0, sitT: 0, started: false, pos: new THREE.Vector3(), look: new THREE.Vector3() };
export const V = { view: QS.get('view') == 'tp' ? 'tp' : 'fp' };
export const firstPerson = () => V.view == 'fp' || !!here().fp;
input.yaw = () => cam.yaw;
Q.fov = () => firstPerson() ? (Q.portrait ? 72 : 60) : (Q.portrait ? 62 : 50);
export function setView(v) { V.view = v; cam.started = false; $('view').classList.toggle('tp', v == 'tp'); refreshView(); }
export function refreshView() { const fp = firstPerson(); U.uFP.value = fp ? 1 : 0; who.visible = !fp; cam.started = false; resize(); }
export function lookBy(dx, dy, s) {
  if (!G.started || G.ended || G.frozen || G.lying) return;
  G.still = 0;
  if (firstPerson()) { cam.yaw -= dx * 0.0026 * s; cam.lp = clamp(cam.lp - dy * 0.0022 * s, -1.05, 0.85); cam.auto = 5; }
  else { cam.yaw -= dx * 0.003 * s; cam.pitch = clamp(cam.pitch + dy * 0.002 * s, 0.04, 0.75); cam.auto = 7; }
}
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
export function moveCamera(dt, t) {
  cam.auto -= dt; cam.idle = P.moving ? 0 : cam.idle + dt;
  if (firstPerson()) return eyeCamera(dt, t);
  const f = G.focus;
  if (G.sitting) { cam.sitT += dt; if (cam.auto <= 0) cam.yaw += cam.sitT < 5 ? wrap(P.h + Math.PI + 0.3 - cam.yaw) * Math.min(1, dt * 1.2) : dt * (RM ? 0 : 0.03); }
  else if (P.moving && cam.auto <= 0 && !(keys.KeyS || keys.ArrowDown)) cam.yaw += wrap(P.h + Math.PI - cam.yaw) * Math.min(1, dt * 0.9);
  if (f && G.started && !G.sitting && cam.auto <= 0 && cam.idle > 0.9 && cam.intro >= 1) {
    const dx = P.x - f.p[0], dz = P.z - f.p[2];
    if (Math.hypot(dx, dz) > 1.2) { const d = wrap(Math.atan2(dx, dz) - cam.yaw), lim = Q.portrait ? 0.16 : 0.3; if (Math.abs(d) > lim) cam.yaw += (d - Math.sign(d) * lim) * Math.min(1, dt * 1.6); }
  }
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
function eyeCamera(dt, t) {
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
  const w = clamp(P.speed / 2.6, 0, 1), bob = RM ? 0 : Math.sin(P.ph * 2) * 0.022 * w, intro = 1 - sm(0, 1, cam.intro);
  tmpV.set(P.x, eyeY + bob, P.z);
  const k = cam.started ? Math.min(1, dt * 12) : 1; cam.started = true;
  cam.pos.lerp(tmpV, k); camera.position.copy(cam.pos);
  camera.rotation.set(cam.lp + intro * 0.5 * (here().outdoor ? 1 : 0), cam.yaw, (RM ? 0 : Math.sin(P.ph) * 0.004 * w) + lie * 0.5, 'YXZ');
}
