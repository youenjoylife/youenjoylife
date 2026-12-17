/* Homestead: The Hand Remembers, in three dimensions. This file only starts things and turns the frame: the engine is in
   core/, the painted world in world/, the page furniture in ui/, and the story in regions/ (see PLUGIN.md).
   Address flags: ?q=0..3 pins quality, ?view=tp starts behind the walker, ?rm asks for reduced motion,
   ?nosave keeps nothing, and for tests ?instant (no handwriting) and ?speed=N (a faster clock). */
import { THREE, RM, COARSE, SPEED, $ } from './core/base.js';
import { U, renderer, scene, camera, Q, applyQuality, watchFrames } from './core/gfx.js';
import { S, G, hasSave, load, wipe } from './core/state.js';
import { buildGround } from './world/land.js';
import { outdoors, updateSky, buildMist } from './world/sky.js';
import { buildGrass, updateGrass } from './world/grass.js';
import { motes } from './world/motes.js';
import { bakeStatic } from './world/props.js';
import { here } from './core/places.js';
import { P, walk, moveWalker, poseWalker } from './core/player.js';
import { cam, V, setView, moveCamera } from './core/camera.js';
import { poseHands } from './core/hands.js';
import { stepFeedback } from './core/feedback.js';
import { buildCues, stepMark } from './core/cues.js';
import { ptr, onKey, stepInput } from './core/input.js';
import { REGIONS, THINGS, api, boot, start, goStep, updateGame, target, tp, screenOf, cur } from './core/game.js';
import { soundStart, listen, audioState } from './audio/audio.js';
import { journalBusy } from './ui/journal.js';
import './regions/a_kitchen.js';
import './regions/a_opening.js';

G.speed = SPEED;
boot();
outdoors.add(buildGround()); buildGrass(); buildMist(); bakeStatic(); buildCues(3);
if (hasSave()) { load(); if (S.step == 'end') wipe(); }
let first = start(false);

/* ---- begin, or go on */
function begin(fresh) {
  if (G.started) return; if (fresh) first = start(true);
  G.started = true; soundStart({ hrtf: Q.level >= 2 });
  $('title').classList.add('gone'); $('mute').style.display = 'block'; $('view').style.display = 'block';
  setTimeout(() => goStep(first), G.instant ? 0 : 1500);
}
$('title').addEventListener('click', () => begin(false));
$('fresh').addEventListener('click', e => { e.stopPropagation(); begin(true); });
onKey.begin = () => begin(false);
$('again').onclick = () => { wipe(); location.reload(); };
if (G.restored) { $('go').textContent = COARSE ? 'Tap to go on' : 'Click to go on'; $('fresh').style.display = 'inline-block'; }
else if (!COARSE) $('go').textContent = 'Click to begin';
if (!COARSE) $('how').textContent = 'Esc frees the mouse. V changes the view. B opens the book.';
/* paper grain */
{ const c = document.createElement('canvas'); c.width = c.height = 110; const x = c.getContext('2d'), d = x.createImageData(110, 110); for (let i = 0; i < d.data.length; i += 4) { const v = 120 + Math.random() * 135; d.data[i] = v; d.data[i + 1] = v * 0.94; d.data[i + 2] = v * 0.82; d.data[i + 3] = Math.random() * 255; } x.putImageData(d, 0, 0); $('grain').style.backgroundImage = 'url(' + c.toDataURL() + ')'; }

/* ---- the frame */
let last = performance.now(); const ZERO = [0, 0], fwd = new THREE.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, 0.1) * SPEED; G.t += dt; const t = G.t; U.uTime.value = t;
  watchFrames(raw, G.started);
  if (G.started) { cam.intro = Math.min(1, cam.intro + dt / (RM ? 0.6 : 2.4)); moveWalker(dt); }
  G.still = P.moving || ptr.drag || !G.started ? 0 : (G.still || 0) + dt;
  poseWalker(dt, t); moveCamera(dt, t); poseHands(dt, t);
  U.uHead.value.set(Math.sin(P.h), Math.cos(P.h)); U.uPlayer.value.x = P.x; U.uPlayer.value.z = P.z;
  const pl = here(), flick = RM ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7 + 1.3) + 0.04 * Math.sin(t * 5.1);
  U.uFire.value = pl.light ? pl.light(t, flick) : 0;
  for (const r of REGIONS) if (r.update) r.update(dt, t, api);
  updateGame(dt, t); updateSky(dt, t);
  if (pl.outdoor) { const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw); updateGrass(P.x, P.z, fx, fz); motes.material.uniforms.uCenter.value.set(P.x + fx * 9, P.z + fz * 9); }
  stepFeedback(dt); stepMark(dt); stepInput();
  { const e = pl.ear || ZERO; camera.getWorldDirection(fwd); listen(camera.position.x + e[0], camera.position.y, camera.position.z + e[1], fwd.x, fwd.y, fwd.z); }   /* my ears go where my eyes go */
  renderer.render(scene, camera);
}
setView(V.view); applyQuality();
moveCamera(0, 0); poseWalker(0, 0);
requestAnimationFrame(t => { last = t; frame(t); requestAnimationFrame(() => $('title').classList.add('on')); });

/* ---- a small window for the play tests */
const so = { x: 0, y: 0, z: 0 };
window.__w3d = {
  get stepId() { const s = cur(); return G.ended ? 'end' : s ? s.id : null; }, get started() { return G.started; }, get ended() { return G.ended; }, get restored() { return !!G.restored; },
  get view() { return V.view; }, get audio() { return audioState(); }, get place() { return G.place; }, get asked() { return S.asked.slice(); }, get signs() { return S.signs.slice(); }, get flags() { return Object.assign({}, S.f); },
  get holding() { return [S.held.R, S.held.L]; }, get fps() { return Q.fps; }, get q() { return Q.level; }, get busy() { return journalBusy(); }, get page() { return G.page ? G.page.n : 0; },
  get sitting() { return !!G.sitting; }, get lying() { return !!G.lying; }, get still() { return G.still || 0; },
  get player() { return { x: P.x, z: P.z, moving: P.moving }; }, get walking() { return walk.pts.length > 0; },
  get info() { return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; },
  target, thing(k) { const th = THINGS[k]; if (!th) return null; const p = tp(th); screenOf(p, so); return { x: so.x, y: so.y, front: so.z < 1, here: th.place == G.place }; },
  ground(x, z) { screenOf([x, here().floor(x, z), z], so); return { x: so.x, y: so.y, front: so.z < 1 }; },
  cam
};
