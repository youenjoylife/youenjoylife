/* Homestead: The Hand Remembers, in three dimensions. This file only starts things and turns the frame: the engine is in
   core/, the painted world in world/, the page furniture in ui/, and the story in regions/ (see PLUGIN.md).
   Address flags: ?q=0..3 pins quality, ?view=tp starts behind the walker, ?rm asks for reduced motion,
   ?nosave keeps nothing, and for tests ?instant (no handwriting) and ?speed=N (a faster clock).
   The debug start is ?ch=N&flags=a,b&step=id&phase=night (see PLUGIN.md); it never touches the save. */
import { THREE, RM, COARSE, SPEED, QS, $, clamp } from './core/base.js';
import { U, renderer, scene, camera, Q, QL, applyQuality, watchFrames, FPS } from './core/gfx.js';
import { S, G, hasSave, load, wipe } from './core/state.js';
import './world/map.js';
import { buildGround, landNear, groundFollow } from './world/land.js';
import { outdoors, updateSky, buildMist } from './world/sky.js';
import { buildGrass, updateGrass } from './world/grass.js';
import { buildWater, updateWater } from './world/water.js';
import { buildLandmarks, updateLandmarks } from './world/landmarks.js';
import { updateWeather, weather } from './world/weather.js';
import { grow } from './world/gathering.js';
import { motes } from './world/motes.js';
import { updateMagic, magicState } from './world/magic.js';
import { bakeStatic, cullStatic } from './world/props.js';
import { cullPainted, batchStill } from './world/paint.js';
import { here, PLACES } from './core/places.js';
import { P, walk, moveWalker, poseWalker, stopWalk } from './core/player.js';
import { cam, V, setView, moveCamera, refreshView, breath } from './core/camera.js';
import { poseHands } from './core/hands.js';
import { stepFeedback, stepHeart, FB } from './core/feedback.js';
import { buildCues, stepMark } from './core/cues.js';
import { ptr, onKey, stepInput, compassEl, tiltState } from './core/input.js';
import { SH } from './core/shed.js';
import { REGIONS, THINGS, STEPS, api, region, boot, start, goStep, updateGame, warmLight, regionsNear, loaded, drawn, enter, target, tp, screenOf, cur, shownCues, useThing } from './core/game.js';
import { loadUpTo } from './core/chapters.js';
import { clock, updateClock } from './core/clock.js';
import { sense, updateBody } from './core/body.js';
import { VIS, updateVision, updateInk } from './core/vision.js';
import { updateFounders, founderList } from './core/founders.js';
import { solved } from './core/puzzle.js';
import { soundStart, listen, audioState } from './audio/audio.js';
import { journalBusy } from './ui/journal.js';
import './regions/a_woods.js';
import { homeBoot, homeBegin, homeState } from './core/home.js';
import { HOME } from './core/state.js';

G.speed = SPEED;
/* the debug start: ?ch=N&flags=a,b&step=id&phase=night (and ?mod=path, one more region file, for the tests) */
const dbg = QS.has('ch') ? { ch: clamp(+QS.get('ch') || 1, 1, 99), flags: (QS.get('flags') || '').split(',').filter(Boolean), step: QS.get('step'), phase: QS.get('phase') } : null;
if (hasSave()) load();
if (QS.get('mod')) await import('./' + QS.get('mod').replace(/^[./]+/, ''));
else await loadUpTo(dbg ? Math.min(8, dbg.ch) : Math.min(8, S.ch + (S.step == 'end' ? 1 : 0)), !!dbg);          /* the chapters this walk has reached; the next is fetched as this one ends */
boot();
outdoors.add(buildGround()); buildGrass(); buildMist(); buildWater(); buildLandmarks(); bakeStatic(); buildCues(3);
let first = start(false, dbg); homeBoot();

/* ---- begin, or go on */
function begin(fresh) {
  if (G.started) return; if (fresh) { first = start(true, dbg); homeBoot(); }
  G.started = true; soundStart({ hrtf: Q.level >= 2 });
  $('title').classList.add('gone'); $('mute').style.display = 'block'; $('view').style.display = 'block';
  if (HOME) setTimeout(homeBegin, G.instant ? 0 : 1200);          /* ?paths: a visit opens on the choice of paths (core/home.js), kept for later */
  else setTimeout(() => goStep(first), G.instant ? 0 : 1500);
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
  const pl = here(), out = !!pl.outdoor, flick = RM ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7 + 1.3) + 0.04 * Math.sin(t * 5.1);
  if (out) { landNear(P.x, P.z); groundFollow(P.x, P.z); }
  updateClock(); updateBody(dt, t);
  for (const r of REGIONS) if (r.built && r.update && (r.near || r.chapter == 1)) r.update(dt, t, r.api);
  if (pl.update) pl.update(dt, t, api);
  updateVision(dt, t, api); updateInk(dt); updateFounders(dt, t);
  updateGame(dt, t); warmLight(t, flick); updateSky(dt, t); updateWater(dt, S.f); updateWeather(dt, t, out); updateLandmarks(dt, t, drawn, camera); updateMagic(dt, t);
  if (out) { const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw); updateGrass(P.x, P.z, fx, fz); cullStatic(camera.position.x, camera.position.z, QL[Q.level].lod, U.uVision.value > 0); motes.material.uniforms.uCenter.value.set(P.x + fx * 9, P.z + fz * 9); }
  stepFeedback(dt); stepMark(dt); stepInput(Math.min(raw, 0.1));
  /* the dark away from any fire: a slow heartbeat in the hand (core/feedback.js) */
  stepHeart(Math.min(raw, 0.1), G.started && !G.ended && !G.page && (out ? S.phase == 'night' : !!pl.dark) && U.uFire.value < 0.12);
  { const e = pl.ear || ZERO; camera.getWorldDirection(fwd); listen(camera.position.x + e[0], camera.position.y, camera.position.z + e[1], fwd.x, fwd.y, fwd.z); }   /* my ears go where my eyes go */
  cullPainted(scene, camera.position, QL[Q.level].reach); scene.updateMatrixWorld(); batchStill(scene, camera);
  renderer.render(scene, camera); if (FPS) FPS.frame(now);
}
scene.matrixWorldAutoUpdate = false;               /* the frame updates it once, itself, just before the render (batchStill needs it) */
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
  /* chapters and the shared systems (BUILD.md 2.8) */
  get ch() { return S.ch; }, get phase() { return S.phase; }, get day() { return S.day; }, get sense() { return sense(); }, get growth() { return grow.count(); },
  get founders() { return founderList(); }, solved, get vision() { return G.vision || null; }, get visionK() { return U.uVision.value; }, get loaded() { return loaded(); },
  get talk() { return G.talk ? G.talk.who : null; }, get quiet() { return !!(G.page && G.page.quiet); }, get body() { return { bare: !!P.bare, quiet: !!P.quiet, load: !!P.load }; },
  get home() { return homeState(); }, get magic() { return magicState(); }, get mind() { return G.mind ? G.mind.n : 0; }, get shed() { return { level: S.shed || 0, compass: +getComputedStyle(compassEl()).opacity, wander: +SH.wander.toFixed(1), autoHints: Object.assign({}, SH.autoHints) }; }, get clock() { return { t: G.t / SPEED, read: G.readT || 0, lines: G.readN || 0 }; }, get trail() { return G.trail || null; }, get card() { return !!G.card; }, use(k) { const th = THINGS[k]; if (th) useThing(th); },
  get cues() { return shownCues(); }, get weather() { return weather(); }, get lift() { return U.uLift.value; }, get steps() { return STEPS.map(s => s.id); },
  /* for the system tests only: the api a region is handed, a way to add a region, and a way to be somewhere at once */
  api, region, warp(x, z, place) { stopWalk(); if (place && place != G.place) enter(place, { x, z, veil: false }); else { P.x = x; P.z = z; } if (here().outdoor) { landNear(P.x, P.z); groundFollow(P.x, P.z, true); } regionsNear(true); refreshView(); },
  target, thing(k) { const th = THINGS[k]; if (!th) return null; const p = tp(th); screenOf(p, so); return { x: so.x, y: so.y, front: so.z < 1, here: th.place == G.place }; },
  ground(x, z) { screenOf([x, here().floor(x, z), z], so); return { x: so.x, y: so.y, front: so.z < 1 }; },
  cam, gfx: { scene, renderer, camera },
  /* the phone held as a window, and the body (breath, buzzes, blinks, the heartbeat in the dark) */
  get tilt() { return tiltState(); }, get feel() { return { breath: breath.v, rate: breath.rate, ex: breath.ex, buzzes: FB.buzzes || 0, last: FB.lastBuzz, blinks: FB.blinks || 0, heart: !!FB.heart }; }
};
