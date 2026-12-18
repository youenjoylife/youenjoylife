/* game: the small engine the regions plug into. A region declares signs, questions, things, steps and spots; this file
   walks the steps one at a time, shows the one ring and its few words, keeps what was learned, moves me between places,
   and saves after every step. Nothing here knows about any one place. See PLUGIN.md. */
import { THREE, RM, COARSE, INSTANT, $, clamp, sm, val, arr } from './base.js';
import { U, camera } from './gfx.js';
import { S, G, save, load, wipe, hasSave } from './state.js';
import { PLACES, place, here } from './places.js';
import { P, walk, goTo, stopWalk } from './player.js';
import { cam, firstPerson, refreshView } from './camera.js';
import { handPop, heldModel, strike } from './hands.js';
import { buzz, bloom, puff, wobble, wash, glowSlot, eyesShut, wakeEyes } from './feedback.js';
import { showCues, ring, showMark } from './cues.js';
import { sfx, sfxAt, loop, emit, sounds, preload, humTo, swell, chime, owl, setRoom, ringing, memory, bell } from '../audio/audio.js';
import { write, hush, SIGNS, journalBusy } from '../ui/journal.js';
import { setNeed, hideNeed } from '../ui/need.js';
import { page } from '../ui/page.js';
import { QUESTIONS, signToast, showBookButton, closeBook } from '../ui/book.js';
import { setMood, outdoors } from '../world/sky.js';

export const REGIONS = [], THINGS = {}, STEPS = [], SPOTS = [];
export function region(id, def) { REGIONS.push(Object.assign({ id }, def)); }

/* ---- what a region is handed */
export const api = {
  S, G, P, cam, U, place, PLACES, write, sfx, sfxAt, loop, emit, swell, chime, owl, puff, wobble, wash, buzz, glowSlot, setMood, heldModel, strike, humTo, ringing, memory, bell, eyesShut, wakeEyes, facing: p => facing(p),
  f: k => !!S.f[k], set: (k, v = 1) => { S.f[k] = v; }, read: id => S.signs.includes(id), has: id => S.held.R == id || S.held.L == id,
  hold, drop, enter, sit, rise, lie, veil, run, sync, finish, goTo,
  after(sec, fn) { return setTimeout(fn, INSTANT ? Math.min(sec * 1000, 120) : sec * 1000 / G.speed); }
};
api.S = S;

export function boot() {
  for (const r of REGIONS) {
    Object.assign(SIGNS, r.signs || {}); Object.assign(QUESTIONS, r.questions || {}); if (r.sounds) sounds(r.sounds);
    if (r.build) r.build(api);
    for (const k in r.things || {}) THINGS[k] = Object.assign({ id: k, place: 'out', r: 1, stand: 1 }, r.things[k]);
    (r.steps || []).forEach(s => STEPS.push(s)); (r.spots || []).forEach(s => SPOTS.push(s));
  }
}
export function sync() { for (const r of REGIONS) if (r.sync) r.sync(S.f, api); }

/* ---- things: where they are */
const out3 = [0, 0, 0];
export function tp(t) { const p = val(t.p, camera); out3[0] = p[0]; out3[2] = p[2]; out3[1] = t.far ? p[1] : p[1] + (PLACES[t.place] || here()).floor(p[0], p[2]); return out3; }
const shown = t => t.place == G.place && (!t.show || t.show(S.f, S));
function standPoint(t, s) {
  const st = (s && s.stand) || t.stand; if (Array.isArray(st)) return st;
  const p = val(t.p, camera), far = firstPerson() ? 0.4 : 0;
  let dx = P.x - p[0], dz = P.z - p[2]; const d = Math.hypot(dx, dz) || 1; if (d < 0.3) { dx = 0; dz = 1; }
  return [p[0] + dx / d * (st + far), p[2] + dz / d * (st + far)];
}

/* ---- hands */
function chip() { const a = [S.held.R, S.held.L].filter(Boolean), el = $('hand'); el.textContent = a.length == 2 ? 'In my hands: ' + a[0] + ', and ' + a[1] : a.length ? 'In my hand: ' + a[0] : ''; el.classList.toggle('on', a.length > 0); }
export function hold(id) { if (S.held.R == id || S.held.L == id) return; if (!S.held.R) S.held.R = id; else S.held.L = id; handPop(); buzz(8); sfx('cloth_1', 0.09, 1.45, 0.05); chip(); }
export function drop(id) { if (id === true) S.held.R = S.held.L = null; else { if (S.held.L == id) S.held.L = null; if (S.held.R == id) { S.held.R = S.held.L; S.held.L = null; } } chip(); }

/* ---- a rule: the few things an act can do. Any key may be left out.
   sfx, take, give, set, mood, sign, ask, say, do(api), then(api) (after the words are written) */
export function run(r, after) {
  if (typeof r == 'function') r = r(api);
  if (!r) { if (after) after(); return; }
  arr(r.sfx).forEach(x => Array.isArray(x) ? sfx(...x) : sfx(x, 0.3));          /* 'name', or a list of names and [name, vol, rate, delay] */
  if (r.take) arr(r.take).forEach(drop);
  if (r.give) arr(r.give).forEach(hold);
  if (r.set) arr(r.set).forEach(k => { S.f[k] = 1; });
  if (r.unset) arr(r.unset).forEach(k => { delete S.f[k]; });
  if (r.mood) setMood(...arr(r.mood));
  const lines = arr(val(r.say, S.f, api)).filter(Boolean).slice();
  if (r.sign && !S.signs.includes(r.sign)) { S.signs.push(r.sign); const g = (SIGNS[r.sign] || {}).glyph; lines.push(() => { signToast(g); sfx('arc_page', 0.12, 1.2); chime(); buzz([8, 40, 8]); }, { sign: r.sign }); }
  if (r.ask && !S.asked.includes(r.ask)) { S.asked.push(r.ask); lines.push(() => { showBookButton(); swell(0.05, 4); }, '{note:' + QUESTIONS[r.ask] + '}'); }
  if (r.do) r.do(api);
  sync();
  const fin = (r.then || after) ? () => { if (r.then) r.then(api); if (after) after(); } : null;
  if (lines.length) write(lines, fin); else if (fin) fin();
}

/* ---- steps */
export const cur = () => G.ended ? null : STEPS[G.si];
const stepIndex = id => STEPS.findIndex(s => s.id == id);
export function goStep(i) {
  while (STEPS[i] && STEPS[i].if && !STEPS[i].if(S.f, S)) i++;
  G.si = i; G.stepAt = G.t; G.doing = false; G.lookT = 0; const s = STEPS[i];
  if (!s) { S.step = 'end'; save(); return finish(); }
  S.step = s.id; S.pos = [P.x, P.z, cam.yaw]; S.place = G.place;
  if (s.need) S.need = s.need.slice(); else if (s.why && S.need) S.need = [S.need[0], s.why];
  if (S.need) setNeed(S.need[0], S.need[1]);
  save();
  if (s.enter) s.enter(api);
  if (s.page) openPage(s, i);
}
function advance(i) { if (G.si == i) goStep(i + 1); }
function openPage(s, i) {
  G.doing = true;
  page(arr(val(s.page.say, S.f)), s.page.choices.map(([label, rule]) => [label, () => { G.doing = false; G.still = 0; run(rule, () => advance(i)); }]), s.id);
}
export function doStep() {
  const s = cur(); if (!s || G.doing || s.page) return; const i = G.si, t = THINGS[s.t];
  if (t && !s.near && !s.look && !s.still && !t.far) { P.reach = 1; react(t); } else if (s.hands) { handPop(); buzz(10); }
  if (s.teach) S.taught[s.id] = 1;
  if (s.wait) { G.doing = true; run(s, () => { G.doing = false; advance(i); }); }
  else { run(s); goStep(i + 1); }
}
export function react(t) {
  if (t.wob) wobble(val(t.wob));
  if (!t.far) { const p = tp(t); puff(p[0], p[1] + 0.1, p[2], t.puff || 'dust', 7); }
  G.glint = { t, a: 0 }; sfx('cloth_1', 0.07, 1.7); buzz(12);
}
/* use a thing: walk to it, then do the step it belongs to, or just look at it */
export function useThing(t) {
  const s = cur(), mine = s && s.t == t.id && !s.look && !s.still && !s.page;
  const act = () => {
    const now = cur(); if (!t.far) { const p = val(t.p, camera); P.h = Math.atan2(p[0] - P.x, p[2] - P.z); }
    if (mine && now === s && !G.doing) { if (!s.near) doStep(); }
    else if (t.look && !journalBusy()) { if (!t.far) { P.reach = 1; react(t); } run(val(t.look, S.f, api)); }
  };
  if (t.far) return act();
  if (G.sitting) { if (G.keepSeat) return; rise(); }
  const sp = standPoint(t, mine ? s : null); goTo(sp[0], sp[1], act);
}
/* the words on the ring were tapped (or Enter pressed): the same as tapping the thing itself */
export function useCurrent() {
  const s = cur(); if (!s || !G.started || G.ended || G.doing || G.frozen) return;
  if (s.hands) return doStep();
  const t = THINGS[s.t]; if (!t || s.look || s.still) return;
  if (s.near) { if (G.sitting) { if (G.keepSeat) return; rise(); } const sp = standPoint(t, s); goTo(sp[0], sp[1]); } else useThing(t);
}

/* ---- taps */
const tmpV = new THREE.Vector3(), so = { x: 0, y: 0, z: 0 }, ndc = new THREE.Vector2(), ray = new THREE.Raycaster();
export function screenOf(p, out = so) { tmpV.set(p[0], p[1], p[2]).project(camera); out.x = (tmpV.x * 0.5 + 0.5) * innerWidth; out.y = (-tmpV.y * 0.5 + 0.5) * innerHeight; out.z = tmpV.z; return out; }
function thingAt(x, y) {
  const s = cur(); let best = null, bd = 1e9;
  for (const k in THINGS) {
    const t = THINGS[k]; if (!shown(t) || t.quiet) continue;
    const isCur = s && s.t == k && !s.look; if (!isCur && !t.look) continue;
    const p = tp(t); screenOf(p); if (so.z > 1) continue;
    const dist = t.far ? 60 : Math.hypot(camera.position.x - p[0], camera.position.z - p[2]); if (!isCur && !t.far && dist > 14) continue;
    const rad = t.far ? 70 : Math.max(isCur ? 44 : 30, (t.r * (isCur ? 0.62 : 0.4)) / Math.max(dist, 0.3) * innerHeight / (2 * Math.tan(camera.fov * Math.PI / 360)));
    const d = Math.hypot(so.x - x, so.y - y) / rad; if (d < 1 && d - (isCur ? 0.5 : 0) < bd) { bd = d - (isCur ? 0.5 : 0); best = t; }
  }
  return best;
}
export function tap(x, y) {
  if (!G.started || G.ended || G.frozen || G.page || G.book || G.lying) return;
  G.still = 0;
  const t = thingAt(x, y); bloom(x, y, !!t); if (t) { buzz(6); useThing(t); return; }
  if (G.sitting) { if (G.keepSeat) return; rise(); }
  ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -0.02) return;
  const fl = here().floor; let tt = -(o.y - fl(o.x, o.z)) / d.y; for (let i = 0; i < 3; i++) { const hx = o.x + d.x * tt, hz = o.z + d.z * tt; tt = (fl(hx, hz) - o.y) / d.y; }
  const max = firstPerson() ? 34 : 60; if (tt > max) tt = max;
  const e = goTo(o.x + d.x * tt, o.z + d.z * tt); showMark(e[0], fl(e[0], e[1]), e[1]);
}

/* ---- places */
export function veil(fn, hold = 0.25) {
  const el = $('veil'); el.classList.add('on'); G.frozen = true; stopWalk();
  setTimeout(() => { fn(); setTimeout(() => { el.classList.remove('on'); G.frozen = false; }, INSTANT ? 40 : hold * 1000); }, INSTANT ? 50 : 750);
}
function setPlace(id) {
  G.place = S.place = id; const pl = PLACES[id];
  for (const k in PLACES) PLACES[k].groups.forEach(g => { g.visible = false; });
  pl.groups.forEach(g => { g.visible = true; }); outdoors.visible = !!pl.outdoor; U.uPlayer.value.y = pl.outdoor ? 1 : 0;
  setRoom(pl.outdoor ? 0 : 1, 2.2); for (const r of REGIONS) if (r.lazy && r.lazy[id]) preload(r.lazy[id]);          /* a room muffles the world; its own sounds are fetched as I come in */
}
/* o: x, z, yaw (where I arrive and which way I face), veil (false to cut without the fade), mood secs, then */
export function enter(id, o = {}) {
  const go = () => {
    const old = here(); if (old && old.leave && G.place != id) old.leave(api);
    setPlace(id); const pl = PLACES[id];
    if (o.x != null) { P.x = o.x; P.z = o.z; } if (o.yaw != null) { cam.yaw = o.yaw; P.h = o.yaw + Math.PI; cam.lp = 0; cam.auto = 2; }
    stopWalk(); refreshView(); if (pl.enter) pl.enter(api);
    const m = val(pl.mood, S.f); if (m) setMood(m, o.mood == null ? 0.01 : o.mood);
    sync(); if (o.then) o.then(api);
  };
  if (o.veil === false) go(); else veil(go);
}
export function sit(x, z, fx, fz, keep = true) { stopWalk(); G.sitting = true; G.keepSeat = keep; G.still = 0; P.x = x; P.z = z; P.h = Math.atan2(fx - x, fz - z); G.sitYaw = P.h + Math.PI; cam.sitT = 0; cam.auto = 0; }
export function rise() { G.sitting = false; G.keepSeat = false; G.lying = false; G.lookAt = null; G.warmHands = false; cam.auto = 0; }
export function lie() { stopWalk(); G.lying = true; }

/* ---- beginning, going on, ending */
export function start(fresh) {
  if (fresh || !hasSave()) wipe();
  const ok = !fresh && load(); api.S = S;
  let i = 0;
  if (ok) { i = stepIndex(S.step); if (i < 0) i = 0; const rs = STEPS[i].resume; if (rs) i = Math.max(0, stepIndex(rs)); if (STEPS[i].back) { S.pos = STEPS[i].back.pos; S.place = STEPS[i].back.place; } }
  const first = (REGIONS.find(r => r.start) || {}).start || { place: 'out', x: 0, z: 0, yaw: 0 };
  setPlace(ok && S.place ? S.place : first.place);
  if (ok && S.pos) { P.x = S.pos[0]; P.z = S.pos[1]; cam.yaw = S.pos[2]; } else { P.x = first.x; P.z = first.z; cam.yaw = first.yaw; }
  P.h = cam.yaw + Math.PI; const m = val(here().mood, S.f); if (m) setMood(m, 0.01);
  if (here().enter) here().enter(api);
  refreshView(); sync(); chip(); if (S.signs.length || S.asked.length) showBookButton();
  G.restored = ok; return i;
}
export function finish() {
  if (G.ended) return; G.ended = true; hideNeed(); $('label').classList.remove('on'); $('teach').classList.remove('on'); closeBook(); hush();
  const ol = $('open'); ol.innerHTML = ''; S.asked.forEach(id => { if (!QUESTIONS[id]) return; const li = document.createElement('li'); li.textContent = QUESTIONS[id]; ol.appendChild(li); });
  const e = $('end'); e.style.display = 'flex'; void e.offsetWidth; e.classList.add('on');
  loop('loop_wind_1', 0.08, 5);
}

/* ---- every frame: arrivals, looking, stillness, the ring and its words, the glyphs over unread signs */
const lab = { x: 0, y: 0 }, fwd = new THREE.Vector3(), tq = new THREE.Vector3(), cues = [];
const shimmer = glowSlot(1, 0.86, 0.55);
export function facing(p) { camera.getWorldDirection(fwd); tq.set(p[0] - camera.position.x, p[1] - camera.position.y, p[2] - camera.position.z).normalize(); return Math.acos(clamp(tq.dot(fwd), -1, 1)); }
export function updateGame(dt, t) {
  const s = cur(), tg = s && THINGS[s.t], L = $('label'), T = $('teach'), busy = journalBusy();
  if (G.started && !G.ended && s && !G.doing && !G.frozen) {
    const p = tg && tp(tg);
    if (s.near && tg && tg.place == G.place && Math.hypot(P.x - p[0], P.z - p[2]) < s.near) doStep();
    else if (s.look && tg && cam.intro >= 1 && !G.lying) { if (facing(p) < s.look) { G.lookT += dt; if (G.lookT > 0.5) doStep(); } else G.lookT = 0; }
    else if (s.still && G.sitting && G.still > s.still) doStep();
    else if (s.auto != null && !busy && t - G.stepAt > s.auto && (!s.when || s.when(S.f))) doStep();
  }
  /* spots: a few words for arriving somewhere, once */
  if (G.started && !G.ended && !busy && !G.page) for (const sp of SPOTS) {
    if (S.seen[sp.id] || (sp.place || 'out') != G.place || (sp.when && !sp.when(S.f)) || Math.hypot(P.x - sp.at[0], P.z - sp.at[1]) > sp.r) continue;
    S.seen[sp.id] = 1; run(sp); break;
  }
  /* the camera leans toward what I need */
  G.focus = null;
  const c2 = cur(), t2 = c2 && THINGS[c2.t];
  if (t2 && t2.place == G.place && !c2.look && !t2.far && t - G.stepAt > (c2.delay || 0)) { const p = tp(t2); G.focus = { p: [p[0], p[1], p[2]], flat: t2.flat, noLook: c2.noLook }; }
  /* the ring */
  const ready = c2 && G.started && !G.ended && !G.doing && !G.frozen && !G.page && t - G.stepAt > (c2.delay == null ? 0.6 : c2.delay) && !G.lying;
  const ringOn = ready && t2 && t2.place == G.place && !c2.look && !c2.still && !t2.far && !c2.hands;
  ring.material.uniforms.uA.value += ((ringOn ? 1 : 0) - ring.material.uniforms.uA.value) * Math.min(1, dt * 3);
  let labOn = false;
  /* a few words that teach one verb, the first time it is needed. They take the place of the words on the ring, so
     there is never more than one thing asking */
  const tw = ready && c2.teach && !S.taught[c2.id] && !busy ? val(typeof c2.teach == 'object' ? (COARSE ? c2.teach.touch : c2.teach.mouse) : c2.teach) : '';
  if (ready && (c2.label || tw) && (t2 ? t2.place == G.place : true) && !c2.still) {
    let seen = false, txt = tw || c2.label; const base = txt;
    if (c2.hands || c2.look || !t2) { seen = true; so.x = innerWidth / 2; so.y = innerHeight * (c2.hands ? 0.66 : 0.3) + 46; }
    else {
      const p = tp(t2); if (!t2.far) { ring.position.set(p[0], p[1], p[2]); ring.scale.setScalar(t2.r * (RM ? 1 : 1 + 0.045 * Math.sin(t * 2.2))); if (t2.flat) { ring.rotation.set(-Math.PI / 2, 0, 0); ring.position.y += 0.1; } else ring.quaternion.copy(camera.quaternion); }
      screenOf([p[0], p[1] + (t2.far ? 0 : t2.flat ? (firstPerson() ? 0.75 : 1.5) : t2.r * 0.62), p[2]]);
      seen = so.z < 1 && so.x > 20 && so.x < innerWidth - 20 && so.y > 96 && so.y < innerHeight * 0.74;
      if (!seen) { tmpV.set(p[0], p[1], p[2]).applyMatrix4(camera.matrixWorldInverse); txt = tmpV.x < 0 ? '\u2039 ' + base : base + ' \u203a'; }
    }
    labOn = true; if (L.textContent != txt) L.textContent = txt; L.classList.toggle('hands', !!c2.hands);
    const wd = L.offsetWidth || 160; lab.x = seen ? clamp(so.x - wd / 2, 8, innerWidth - wd - 8) : (innerWidth - wd) / 2; lab.y = seen ? so.y - 46 : innerHeight * 0.2;
    L.style.transform = `translate(${lab.x.toFixed(1)}px,${lab.y.toFixed(1)}px)`;
  }
  L.classList.toggle('on', labOn);
  const tw2 = labOn ? '' : tw;
  if (tw2 && T.textContent != tw2) T.textContent = tw2; T.classList.toggle('on', !!tw2);
  /* glyphs hang over signs not yet read */
  cues.length = 0;
  if (G.started && !G.ended) for (const id in SIGNS) {
    const sg = SIGNS[id]; if (!sg.at || S.signs.includes(id) || (sg.place || 'out') != G.place || (sg.when && !sg.when(S.f))) continue;
    const p = val(sg.at, camera), d = Math.hypot(camera.position.x - p[0], camera.position.z - p[2]);
    cues.push({ p, glyph: sg.glyph, a: sg.far ? 0.85 : (S.f.sharp ? sm(46, 14, d) : sm(26, 9, d)) * 0.95, far: sg.far, d });      /* sharper senses see a sign from farther off */
  }
  cues.sort((a, b) => a.d - b.d); showCues(cues, t);
  /* a glint on a thing just used */
  if (G.glint) { G.glint.a += dt; const g = G.glint; if (g.a > 0.6 || g.t.far) G.glint = null; else { const p = tp(g.t); shimmer(p[0], p[1] + 0.05, p[2], 1.2 * (1 - g.a / 0.6), 210); } } else shimmer(0, -99, 0, 0, 1);
}
/* for the play tests: what to do next, and where it is on the screen */
export function target() {
  const s = cur(); if (!s || G.ended) return null; const t = THINGS[s.t];
  const kind = G.page ? 'choice' : G.doing || G.frozen ? 'wait' : s.look ? 'look' : s.still ? 'still' : s.hands ? 'hands' : s.auto != null ? 'wait' : s.near ? 'near' : 'tap';
  const o = { id: s.id, kind, name: s.t || null, label: s.label || '', place: G.place, teaching: !!(s.teach && !S.taught[s.id]) };
  if (t && t.place == G.place) { const p = tp(t); screenOf(p); o.x = so.x; o.y = so.y; o.front = so.z < 1; tmpV.set(p[0], p[1], p[2]).applyMatrix4(camera.matrixWorldInverse); o.side = tmpV.x < 0 ? -1 : 1; o.dist = Math.hypot(P.x - p[0], P.z - p[2]); o.far = !!t.far; }
  return o;
}
