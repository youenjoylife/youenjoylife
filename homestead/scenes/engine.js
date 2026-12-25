/* engine: place to place. Each place is a standpoint: I never walk, but I can turn my head all the way round and look
   up and down (drag, tilt the phone, the arrow keys, or the mouse at the edges of the screen), eased, with a little
   inertia. Things in the view glow a little under the finger or the pointer;
   a tap looks or uses (a drag never taps). The ways on are marks on things in the world (a path, a gap, the way back),
   which I may have to turn to find; an arrow at the screen's edge says which way. A tap on one glides the eye on. The painted world,
   the sky, the grass, the fire and the motes are the 3D game's own (homestead/world3d), imported as they are.
   A chapter is a list of places (scene()), each with its things, its exits and its puzzles; a later chapter is loaded
   when the one before it ends (or when a saved walk is already in it) and adds its places the same way. How I see (the
   hidden meters, meters.js) grades the light, the sound, the lines, the hints and the loud mind.
   Address flags: ?instant (tests: lines and glides at once), ?speed=N, ?nosave, ?rm, ?q=0..3, ?at=place, and the meters'
   own (?t=8, ?feet=bare, ?sh=3, ?ta=4). */
import { THREE, RM, QS, $, clamp, sm, wrap } from '../world3d/core/base.js';
import { U, renderer, scene, camera, Q, applyQuality, watchFrames, resize } from '../world3d/core/gfx.js';
import '../world3d/world/map.js';
import { buildGround, landNear, groundFollow, hgt } from '../world3d/world/land.js';
import { updateSky, buildMist, setMood, sky, MOODS } from '../world3d/world/sky.js';
import { buildGrass, updateGrass, GRASSFX } from '../world3d/world/grass.js';
import { buildWater, updateWater } from '../world3d/world/water.js';
import { motes } from '../world3d/world/motes.js';
import { glowSlot, flushGlows, stepFeedback, puff, buzz } from '../world3d/core/feedback.js';
import { stepGhosts, ghostInfo } from './ghosts.js';
import { stepSheen } from './sheen.js';
import { stepVista, hazeOn, hazeOff } from './vista.js';
import * as SND from './audio.js';
import * as MT from './meters.js';

export const INSTANT = QS.has('instant');
export const SPEED = Math.max(0.25, Math.min(8, +QS.get('speed') || 1));
const NOSAVE = QS.has('nosave'), KEY = 'homestead.scenes.v1';
export const PLACES = {}, ITEMS = {}, RECIPES = [], ORDER = [];
export const G = { t: 0, scene: null, glide: null, idle: 0, busy: false, choice: null, ended: false, started: false, timers: [], hover: null, sel: -1, moodName: null, look: { y: 0, p: 0, ty: 0, tp: 0, vy: 0, vp: 0, tx: 0, tt: 0, ex: 0, ey: 0, kx: 0, ky: 0 }, nudge: { ids: [], t: 0 }, wave: { t: 99, x: 0, z: 0 }, card: false };
const fresh = () => ({ scene: null, f: {}, held: [], hint: {}, seen: {}, ch: 1 });
export let S = fresh();
MT.attach(() => S.f);
function save() { if (NOSAVE) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function load() { if (NOSAVE) return false; try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.scene) { S = Object.assign(fresh(), j); return true; } } catch (e) {} return false; }
export const hasSave = () => { if (NOSAVE) return false; try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); return !!(j && j.scene); } catch (e) { return false; } };
export function wipe() { try { localStorage.removeItem(KEY); } catch (e) {} S = fresh(); MT.init(); }

/* ---- the chapter adds its places, its held things and what two held things make together */
export function place(def) { PLACES[def.id] = def; ORDER.push(def.id); def.things = def.things || {}; def.exits = def.exits || []; def.puzzles = def.puzzles || []; return def; }
/* areas: groups of the world drawn only from the places that can see them (a place lists them in areas) */
export const AREAS = {};
export function area(name, parent) { const g = new THREE.Group(); g.name = name; g.visible = false; (parent || scene).add(g); AREAS[name] = g; return g; }
function showAreas(ids) { const on = new Set(); ids.forEach(id => { const p = PLACES[id]; if (p) (p.areas || []).forEach(a => on.add(a)); }); for (const k in AREAS) AREAS[k].visible = on.has(k) || !!AREAS[k].userData.always; }
export function item(name, o) { ITEMS[name] = o; }
export function recipe(a, b, out, act) { RECIPES.push({ a, b, out, act }); }

/* ---- how I see: the light of a place, graded by the band. Fear mixes it toward the cool of under the trees, the
   colour drained a little and the shadows long and blue; open mixes it a little toward the honey of a fire */
const COOL = { shadow: '#2c3768', fog: '#8f9ab4', glow: '#b9c4e0', light: '#e8ecf6' };
function graded(name) {
  const b = MT.band(); if (b == 'wary' || !MOODS[name]) return name; const key = name + '@' + b; if (MOODS[key]) return key;
  const A = MOODS[name], E = MOODS.ember, o = {};
  for (const k in A) { const x = A[k];
    if (x && x.isColor) { const c = x.clone(); if (b == 'fear') { const l = c.r * 0.3 + c.g * 0.55 + c.b * 0.15; c.lerp(new THREE.Color(l, l, l * 1.08), 0.3); if (COOL[k]) c.lerp(new THREE.Color(COOL[k]), 0.28); } else c.lerp(E[k], k == 'light' || k == 'glow' || k == 'shadow' ? 0.2 : 0.12); o[k] = c; }
    else if (x && x.isVector3) o[k] = x.clone(); else o[k] = b == 'fear' && k == 'fogK' ? x * 1.12 : x; }
  MOODS[key] = o; return key;
}
/* the loud mind: a short thought when I have been idle a while. In fear one at every idle stretch; wary, one in three,
   and half of those questions; open, rarely, and only a plain noticing. A chapter hands over its three lists */
const MIND = { lists: null, next: 16, n: 0, last: '', t: 0 };
export function think(s) { const el = $('mind'); if (!el) return false; el.textContent = s; el.classList.add('on'); MIND.t = INSTANT ? 1.2 : 5.5; MIND.last = s; S.mind = (S.mind || []).concat([s]).slice(-40); return true; }
function stepMind(dt) {
  if (MIND.t > 0) { MIND.t -= dt; if (MIND.t <= 0) $('mind').classList.remove('on'); }
  const gap = INSTANT ? 5 : 16; if (G.idle < 1) MIND.next = gap;
  if (!MIND.lists || !G.started || G.ended || G.choice || G.glide || G.veiled || J.cur != null || G.idle < MIND.next) return;
  const b = MT.band(); MIND.next += b == 'fear' ? gap : gap * 2; const go = b == 'fear' ? true : b == 'wary' ? MIND.n++ % 3 == 0 : MIND.n++ % 5 == 0; if (!go) return;
  const L = (val(MIND.lists, S.f) || {})[b] || [], ok = L.filter(x => (typeof x == 'string' ? x : x.s) != MIND.last && (typeof x == 'string' || !x.when || x.when(S.f)));
  if (ok.length) { const x = ok[Math.random() * ok.length | 0]; think(typeof x == 'string' ? x : x.s); }
}

/* ---- the eye */
Q.fov = () => Q.portrait ? 62 : 50;
const eye = { pos: new THREE.Vector3(), yaw: 0, pitch: 0, fov: 0 };
function frameOf(p) { const c = p.cam, d = new THREE.Vector3(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]); const l = d.length();
  return { pos: new THREE.Vector3(...c.pos), yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(d.y / l), zoom: c.zoom || 1 }; }
function camFor(p) { const c = p.cam; return typeof c == 'function' ? c(S.f) : c; }
function frameNow(p) { const c = camFor(p); return frameOf({ cam: c }); }
let zoom = 1;
const PMIN = -35 * Math.PI / 180, PMAX = 30 * Math.PI / 180;
function lookHome() { const L = G.look; L.y = L.p = L.ty = L.tp = L.vy = L.vp = 0; }
/* how far to turn (yaw, pitch) to face a point, from where I look now */
export function aimAt(p) { const d = v3a.set(p[0] - camera.position.x, p[1] - camera.position.y, p[2] - camera.position.z); return { yaw: wrap(Math.atan2(-d.x, -d.z) - camera.rotation.y), pitch: Math.asin(d.y / d.length()) - camera.rotation.x }; }
const v3a = new THREE.Vector3();
function placeEye(dt, t) {
  const L = G.look, g = G.glide;
  let pos, yaw, pitch;
  if (g) { g.t += dt / g.secs; const k = sm(0, 1, g.t), a = g.a, b = g.b;
    pos = a.pos.clone().lerp(b.pos, k); pos.y += Math.sin(k * Math.PI) * (g.lift || 0);
    yaw = a.yaw + wrap(b.yaw - a.yaw) * k; pitch = a.pitch + (b.pitch - a.pitch) * k; zoom = a.zoom + (b.zoom - a.zoom) * k;
    /* between places the view goes soft through the haze of the place, as in a dream (a dark veil when asked for, or with reduced motion) */
    if (RM || g.dim) $('veil').style.opacity = RM ? (k < 0.5 ? k * 2 : (1 - k) * 2).toFixed(2) : (Math.sin(k * Math.PI) * g.dim).toFixed(3);
    else { const hz = $('haze'); if (hz) { if (!g.col) { g.col = '#' + U.uFogCol.value.clone().lerp(U.uLight.value, 0.35).getHexString(); hz.style.background = g.col; } hz.style.opacity = (Math.pow(Math.sin(k * Math.PI), 1.6) * 0.34).toFixed(3); } }
    if (g.t >= 1) { G.glide = null; $('veil').style.opacity = ''; if ($('haze')) $('haze').style.opacity = '0'; g.done(); } }
  else { const fr = G.frame; pos = fr.pos.clone(); yaw = fr.yaw; pitch = fr.pitch; zoom += (fr.zoom - zoom) * Math.min(1, dt * 1.5); }
  /* look round: all the way round, and up and down (a drag, the keys, the mouse at the edges, the tilt of the phone);
     the eye eases after where I want to look, and a flick keeps turning a little (not with reduced motion) */
  if (!g) {
    if (!G.dragging) { L.ty += L.vy * dt; L.tp += L.vp * dt; const k = Math.exp(-dt * 4.5); L.vy *= k; L.vp *= k; if (Math.abs(L.vy) < 0.002) L.vy = 0; if (Math.abs(L.vp) < 0.002) L.vp = 0; }
    L.ty += (L.ex + L.kx) * dt; L.tp += (L.ey + L.ky) * dt;
    L.tp = clamp(L.tp, PMIN - pitch, PMAX - pitch);
    const e = Math.min(1, dt * (RM ? 14 : 7)); L.y += (L.ty - L.y) * e; L.p += (L.tp - L.p) * e;
    yaw += L.y + L.tx; pitch = clamp(pitch + L.p + L.tt, PMIN, PMAX);
  }
  const br = RM ? 0 : 1;
  pos.y += br * 0.012 * Math.sin(t * 1.35); pos.x += br * 0.01 * Math.sin(t * 0.21); pos.z += br * 0.008 * Math.sin(t * 0.17 + 1);
  yaw += br * 0.006 * Math.sin(t * 0.13); pitch += br * 0.004 * Math.sin(t * 0.19 + 2);
  camera.position.copy(pos); camera.rotation.set(pitch, yaw, 0, 'YXZ');
  const f = Q.fov() / zoom; if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
}

/* ---- the page */
const size = { w: innerWidth, h: innerHeight };
addEventListener('resize', () => { size.w = innerWidth; size.h = innerHeight; });
const v3 = new THREE.Vector3();
export function toScreen(p) { v3.set(p[0], p[1], p[2]).project(camera); return { x: (v3.x * 0.5 + 0.5) * size.w, y: (-v3.y * 0.5 + 0.5) * size.h, on: v3.z < 1 && v3.z > -1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05, z: v3.z }; }
const pxPerM = d => (size.h / 2) / Math.tan(camera.fov * Math.PI / 360) / Math.max(0.3, d);
const val = (x, ...a) => typeof x == 'function' ? x(...a) : x;
const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];

/* ---- the journal: one line at a time */
const J = { q: [], cur: null, t: 0, dur: 0, idle: 0 };
function lineHTML(s) { return String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c])).replace(/\{note:([^}]*)\}/g, '<span class="note">$1</span>').replace(/~~([^~]*)~~/g, '<s>$1</s>'); }
export function say(lines, append) {
  const L = arr(lines).flat().filter(l => l != null && l !== '');
  if (!L.length) return; if (!append) J.q = []; J.q.push(...L); if (!append || !J.cur) nextLine();
}
function nextLine() {
  const el = $('jin'), jr = $('journal');
  while (J.q.length && typeof J.q[0] == 'function') J.q.shift()();
  if (!J.q.length) { J.cur = null; return; }
  const l = J.q.shift(), letter = typeof l == 'object', s = letter ? l.l : l;
  el.innerHTML = `<p class="${letter ? 'letter' : ''}">${lineHTML(s)}</p>`; jr.classList.add('on');
  J.cur = s; J.t = 0; const n = String(s).replace(/\{note:|\}/g, '').length; J.dur = INSTANT ? 0.35 : clamp(1.6 + n * 0.05, 2.4, 7);
  S.log = (S.log || []).concat([String(s)]).slice(-200);
}
function stepJournal(dt) {
  if (J.cur == null) { J.idle += dt; return; } J.idle = 0; J.t += dt;
  if (J.t > J.dur) { if (J.q.length) nextLine(); else if (J.t > J.dur + (INSTANT ? 0.3 : 6)) { $('journal').classList.remove('on'); J.cur = null; } }
}
export const journalBusy = () => J.q.length > 0;
let teachT = 0;
export function teach(s, secs = 6) { const el = $('teach'); el.textContent = s; el.classList.add('on'); teachT = INSTANT ? 1 : secs; }

/* ---- what I hold: three, no more */
export const has = n => S.held.includes(n);
export function give(n) { if (has(n)) return true; if (S.held.length >= 3) return false; S.held.push(n); drawStrip(n); return true; }
export function take(n) { const i = S.held.indexOf(n); if (i >= 0) { S.held.splice(i, 1); if (G.sel >= S.held.length) G.sel = -1; drawStrip(); } }
function drawStrip(popped) {
  const st = $('strip'); st.innerHTML = '';
  for (let i = 0; i < 3; i++) { const n = S.held[i], b = document.createElement('button'); b.className = 'slot' + (n ? ' full' : '') + (G.sel == i && n ? ' sel' : '') + (n && n == popped ? ' pop' : '');
    b.setAttribute('aria-label', n || 'empty hand'); b.dataset.i = i; if (n && ITEMS[n]) b.innerHTML = ITEMS[n].icon; b.onclick = e => { e.stopPropagation(); tapSlot(i); }; st.appendChild(b); }
}
function tapSlot(i) {
  if (G.choice || G.glide || !G.started) return; const n = S.held[i]; if (!n) { G.sel = -1; drawStrip(); return; }
  activity();
  if (G.sel >= 0 && G.sel != i && S.held[G.sel]) {
    const a = S.held[G.sel], r = RECIPES.find(r => (r.a.includes(a) && r.b.includes(n)) || (r.a.includes(n) && r.b.includes(a)));
    G.sel = -1;
    if (r) { take(a); take(n); give(r.out); run(r.act); return; }
    drawStrip(); say(ITEMS[n] && ITEMS[n].nope || "They do not go together."); return;
  }
  G.sel = G.sel == i ? -1 : i; drawStrip(); if (G.sel >= 0 && ITEMS[n]) { say(ITEMS[n].look); SND.sfx('cloth_1', 0.1, 1.4); }
}

/* ---- doing: an action is { say, set, give, take, sfx, do, mood, teach }, or a function of the flags that gives one */
export const api = {
  get f() { return S.f; }, get S() { return S; }, get t() { return G.t; }, get idle() { return G.idle; }, INSTANT, RM,
  set(k, v = 1) { arr(k).forEach(x => { S.f[x] = v; }); }, has, give, take, say, teach,
  sfx: (n, v, r, d, pan) => SND.sfx(n, v, r, d, pan), snd: SND, buzz, puff,
  mood(name, secs = 6) { G.moodName = name; setMood(graded(name), INSTANT ? 0.3 : secs); },
  m: (k, d) => MT.m(k, d), band: () => MT.band(), two: (a, b) => MT.two(a, b), meters: MT, think: s => think(s), minds: l => { MIND.lists = l; },
  wave(x, z) { G.wave = { t: 0, x, z }; }, swell: (p, h) => SND.swell(p, h),
  after(secs, fn) { G.timers.push({ at: G.t + (INSTANT ? Math.min(secs, 0.4) : secs), fn }); },
  go: (id, o) => go(id, o), choose: p => choose(p), card: (t, p, next) => showCard(t, p, next), veil: (fn, text, secs) => veil(fn, text, secs),
  run: a => run(a), save
};
export function run(a, thing) {
  a = val(a, S.f, api); if (!a) return;
  if (a.need && !has(a.need)) { say(val(a.needSay, S.f) || "I would need something for that."); return; }
  if (a.give) { const gs0 = arr(a.give).filter(n => !has(n)), room = () => 3 - S.held.length + arr(a.take).filter(has).length;      /* never stuck with full hands: a thing I no longer need is set down */
    while (room() < gs0.length) { const sp = S.held.find(n => ITEMS[n] && ITEMS[n].spare && !arr(a.take).includes(n)); if (!sp) break; take(sp); say('I set down ' + sp + '.'); } }
  if (a.give) { const gs = arr(a.give).filter(n => !has(n)); if (S.held.length + gs.length - arr(a.take).filter(has).length > 3) { say(["My hands are full.", "{note:three things is all I can carry}"]); shakeStrip(); return; } }
  arr(a.take).forEach(take); arr(a.give).forEach(give);
  if (a.set) api.set(a.set);
  if (a.m) MT.apply(val(a.m, S.f));
  arr(a.sfx).forEach(s => SND.sfx(s[0], s[1], s[2], s[3], thing ? panOf(thing) : 0));
  if (a.say) say(val(a.say, S.f, api), a.append);
  if (a.teach) teach(a.teach);
  if (a.mood) api.mood(...arr(a.mood));
  if (a.do) a.do(api, thing);
  if (a.go) api.after(a.goAfter || 0.2, () => go(a.go));
  checkPuzzles(); save();
}
function shakeStrip() { const st = $('strip'); st.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 }); }
const panOf = th => { const s = toScreen(th.at); return clamp((s.x / size.w - 0.5) * 1.4, -0.8, 0.8); };

/* ---- puzzles: each is solved when its test passes; its done action is the world answering */
export function current(p = G.scene && PLACES[G.scene]) { if (!p) return null; return p.puzzles.find(z => !S.f[z.id] && (!z.when || z.when(S.f))) || null; }
function checkPuzzles() {
  const p = PLACES[G.scene]; if (!p) return; let again = true;
  while (again) { again = false;
    for (const z of p.puzzles) if (!S.f[z.id] && (!z.when || z.when(S.f)) && z.solved(S.f, api)) { S.f[z.id] = 1; again = true; G.nudge.ids = [];
      const d = val(z.done, S.f, api); if (d) { if (d.say) say(val(d.say, S.f, api), true); if (d.set) api.set(d.set); if (d.m) MT.apply(d.m); if (d.do) d.do(api); if (d.mood) api.mood(...arr(d.mood)); }
      if (!z.quiet) { SND.swell(0.035, 2.5); const c = val(z.at || p.waveAt || p.cam.look, S.f); if (c) api.wave(c[0], c[2]); } }
  }
  drawNeed();
}
function drawNeed() {
  const z = current(), el = $('need');
  if (!z || !z.need || G.ended) { el.classList.remove('on'); return; }
  const why = val(z.why, S.f); el.innerHTML = `${lineHTML(val(z.need, S.f))}${why ? `<small>${lineHTML(why)}</small>` : ''}`; el.classList.add('on');
}
/* a hint, in three steps: the world nudges (the right things glow), then a clue, then what to do */
export function hint() {
  if (G.choice || G.glide || !G.started) return; activity();
  const z = current(); if (!z) { say(val(PLACES[G.scene].onward, S.f) || "Nothing here asks anything of me. The way on is open."); nudgeExits(); return; }
  const k = (S.hint[z.id] || 0) + 1; S.hint[z.id] = Math.min(3, k);
  G.nudge = { ids: arr(val(z.nudge, S.f)), t: INSTANT ? 3 : 7 };
  if (k == 2 && z.clue) say([MT.hintNote(), z.clue]); else if (k >= 3 && z.answer) say(z.answer); else if (k == 1) say("{note:look again, slowly}");
  $('hint').classList.add('on'); setTimeout(() => $('hint').classList.remove('on'), 600); save();
}
function nudgeExits() { document.querySelectorAll('.exit.on, .ehint.on').forEach(e => e.animate([{ transform: e.style.transform + ' scale(1)' }, { transform: e.style.transform + ' scale(1.25)' }, { transform: e.style.transform + ' scale(1)' }], { duration: 900 })); }

/* ---- a choice: never more than three */
export function choose(p) {
  const lines = arr(val(p.say, S.f)), ch = p.choices.filter(c => !c[2] || c[2](S.f)).slice(0, 3);
  G.choice = p; $('cq').innerHTML = lines.map(l => `<p>${lineHTML(l)}</p>`).join(''); const cb = $('cb'); cb.innerHTML = '';
  ch.forEach(([label, act]) => { const b = document.createElement('button'); b.textContent = label; b.onclick = e => { e.stopPropagation(); if (G.choice !== p) return; G.choice = null; $('choices').classList.remove('on'); $('journal').classList.remove('on'); activity(); run(act); }; cb.appendChild(b); });
  $('journal').classList.remove('on'); J.q = []; J.cur = null;
  setTimeout(() => $('choices').classList.add('on'), INSTANT ? 0 : 400);
}

/* ---- moving on: a glide of the eye, or a slow veil */
export function go(id, o = {}) {
  const to = PLACES[id]; if (!to || G.glide) return; const from = G.scene; G.sel = -1; drawStrip(); hideLabel();
  const b = frameNow(to), a = G.frame ? { pos: camera.position.clone(), yaw: camera.rotation.y, pitch: camera.rotation.x, zoom } : b;
  enterScene(id, true); lookHome();
  const d = a.pos.distanceTo(b.pos), secs = INSTANT ? 0.25 : RM ? 0.8 : clamp(1.6 + d * 0.06, 1.8, 3.4) * (S.f.bootsDone ? MT.feetK() : 1);
  G.glide = { a, b, t: 0, secs: o.secs || secs, lift: o.lift != null ? o.lift : Math.min(0.5, d * 0.03), dim: o.dim, done: () => arrived(id, from) };
  SND.sfx('step_grass_' + (1 + (Math.random() * 4 | 0)), 0.07, 1); SND.sfx('step_grass_' + (1 + (Math.random() * 4 | 0)), 0.06, 1, 0.45);
}
function enterScene(id, moving) {
  const p = PLACES[id]; G.prev = G.scene; G.scene = id; S.scene = id; G.frame = frameNow(p);
  showAreas(moving ? [G.prev, id] : [id]);
  const m = val(p.mood, S.f); if (m) api.mood(m, val(p.moodSecs, S.f) || 6);
  if (p.ground !== false) groundFollow(G.frame.pos.x, G.frame.pos.z, true);
  save();
}
function arrived(id, from) {
  const p = PLACES[id]; showAreas([id]);
  G.idle = 0; G.ghostT = 0;
  const first = !S.seen[id]; S.seen[id] = 1;
  if (p.enter) p.enter(api, first, from);
  if (first && p.first) say(val(p.first, S.f, api));
  checkPuzzles(); save();
}
export function veil(fn, text, secs = 3) {
  const el = $('veil'); el.innerHTML = text ? `<p>${lineHTML(text)}</p>` : ''; el.classList.add('on'); G.veiled = true;
  setTimeout(() => { fn && fn(); setTimeout(() => { el.classList.remove('on'); G.veiled = false; }, INSTANT ? 50 : 600); }, INSTANT ? 120 : (RM ? 900 : 1100) + secs * 1000);
}
/* jump straight to a place, with no glide (a saved walk, a night passing) */
export function jump(id) { enterScene(id, false); lookHome(); G.frame = frameNow(PLACES[id]); arrived(id, null); }
export function reframe() { if (G.scene) G.frame = frameNow(PLACES[G.scene]); }

/* ---- the card at the end of the chapter */
function showCard(t, p, next) { G.card = true; G.ended = true; G.next = next && LOADERS[next] ? next : null; next = G.next; $('cardT').textContent = t; $('cardP').textContent = p; $('cardOn').style.display = next ? '' : 'none'; $('card').classList.add('on'); drawNeed(); save(); }
$('cardStay').onclick = e => { e.stopPropagation(); $('card').classList.remove('on'); G.card = false; };
$('cardOn').onclick = e => { e.stopPropagation(); if (!G.next) return; const n = G.next; G.next = null; $('cardOn').style.display = 'none'; nextChapter(n); };
$('cardAgain').onclick = e => { e.stopPropagation(); again(); };

/* ---- things under the finger */
const hoverGlow = glowSlot(1, 0.9, 0.62), nudgeGlows = [0, 1, 2].map(() => glowSlot(1, 0.95, 0.75));
function things() { const p = PLACES[G.scene]; if (!p) return []; const out = []; for (const id in p.things) { const th = p.things[id]; th.id = id; if (th.show && !th.show(S.f)) continue; th.at = val(th.p, S.f); out.push(th); } return out; }
function pick(x, y, slack = 1) {
  let best = null, bd = 1e9;
  for (const th of things()) { const s = toScreen(th.at); if (!s.on) continue; const dist = camera.position.distanceTo(v3.set(...th.at)); const R = Math.max(30, (th.r || 0.4) * pxPerM(dist)) * slack, d = Math.hypot(s.x - x, s.y - y);
    if (d < R && d / R < bd) { bd = d / R; best = th; } }
  return best;
}
function showLabel(th, x, y) { const el = $('label'); if (!th || !th.label) { el.classList.remove('on'); return; } el.textContent = val(th.label, S.f); el.style.left = clamp(x, 70, size.w - 70) + 'px'; el.style.top = Math.max(40, y) + 'px'; el.classList.add('on'); }
function hideLabel() { $('label').classList.remove('on'); G.hover = null; }
function useThing(th) {
  if (!th) return; activity(); G.hover = th; G.hoverT = 0.8; G.taps = (G.taps || 0) + 1;
  const o = th.obj && th.obj(); if (o) o.userData.press = 1;
  if (th.puff) puff(th.at[0], th.at[1], th.at[2], th.puff, 6); buzz(6);
  /* a held thing chosen first is tried on what I tap */
  if (G.sel >= 0 && S.held[G.sel] && th.with) { const n = S.held[G.sel]; G.sel = -1; drawStrip(); const w = th.with(n, S.f, api); if (w) { run(w, th); return; } say(ITEMS[n] && ITEMS[n].nope2 || "Not with that."); return; }
  G.sel = -1; drawStrip();
  run(th.use || th.look, th);
}

/* ---- input: a drag turns my head (it never taps); a tap that barely moved does; the mouse at the screen's edges and
   the arrow keys turn it too */
const ptr = { x: -1e3, y: -1e3, down: false, sx: 0, sy: 0, moved: 0, mouse: false, t: 0, id: null, hist: [] };
const cv = $('world');
function activity() { G.idle = 0; }
const radPx = () => 2 * Math.tan(camera.fov * Math.PI / 360) / size.h * 1.45;     /* a drag holds the world under the finger, a little quicker */
const lookFree = () => G.started && !G.glide && !G.choice && !G.card && !G.veiled;
cv.addEventListener('pointermove', e => {
  ptr.mouse = e.pointerType == 'mouse'; ptr.x = e.clientX; ptr.y = e.clientY;
  if (ptr.mouse && !ptr.down) { const ex = e.clientX / size.w, ey = e.clientY / size.h, m = 0.07;     /* the mouse at an edge turns the head */
    G.look.ex = ex < m ? 1.3 * sm(m, 0, ex) : ex > 1 - m ? -1.3 * sm(1 - m, 1, ex) : 0; G.look.ey = ey < m * 0.8 ? 0.7 * sm(m * 0.8, 0, ey) : ey > 1 - m * 0.8 && ey < 1 ? -0.7 * sm(1 - m * 0.8, 1, ey) : 0; }
  if (ptr.down && e.pointerId === ptr.id) { const dx = e.clientX - ptr.lx, dy = e.clientY - ptr.ly; ptr.lx = e.clientX; ptr.ly = e.clientY; ptr.moved = Math.max(ptr.moved, Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy));
    if (!G.dragging && ptr.moved > (ptr.mouse ? 6 : 10)) { G.dragging = true; hideLabel(); G.look.vy = G.look.vp = 0; }
    if (G.dragging && lookFree()) { const k = radPx(); G.look.ty += dx * k; G.look.tp += dy * k; G.idle = 0;
      const now = performance.now(); ptr.hist.push([now, dx * k, dy * k]); while (ptr.hist.length && now - ptr.hist[0][0] > 90) ptr.hist.shift(); } }
  if (!G.choice && !G.glide && G.started && !G.dragging) { const th = pick(e.clientX, e.clientY); if (th !== G.hover) { G.hover = th; showLabel(th, e.clientX, e.clientY - 26); cv.style.cursor = th ? 'pointer' : ''; } else if (th) showLabel(th, e.clientX, e.clientY - 26); }
});
cv.addEventListener('pointerleave', () => { G.look.ex = G.look.ey = 0; });
addEventListener('blur', () => { G.look.ex = G.look.ey = G.look.kx = G.look.ky = 0; KEYS.clear(); });
cv.addEventListener('pointerdown', e => {
  if (ptr.down) return;
  ptr.down = true; ptr.id = e.pointerId; ptr.sx = ptr.lx = ptr.x = e.clientX; ptr.sy = ptr.ly = ptr.y = e.clientY; ptr.moved = 0; ptr.hist = []; ptr.mouse = e.pointerType == 'mouse'; G.dragging = false; activity();
  G.look.vy = G.look.vp = 0; G.look.ty = G.look.y + (G.look.ty - G.look.y) * 0.3; G.look.tp = G.look.p + (G.look.tp - G.look.p) * 0.3;   /* a touch catches the turn */
  if (!ptr.mouse && !G.choice && !G.glide) { const th = pick(e.clientX, e.clientY, 1.15); G.hover = th; showLabel(th, e.clientX, e.clientY - 60); }
  askTilt();
});
const up = e => {
  if (!ptr.down || e.pointerId !== ptr.id) return; ptr.down = false; const wasDrag = G.dragging; G.dragging = false;
  if (wasDrag) { const now = performance.now(), h = ptr.hist.filter(q => now - q[0] < 90); if (!RM && h.length >= 2) { const span = Math.max(0.03, (now - h[0][0]) / 1000); G.look.vy = clamp(h.reduce((a, q) => a + q[1], 0) / span * 0.5, -4, 4); G.look.vp = clamp(h.reduce((a, q) => a + q[2], 0) / span * 0.35, -2, 2); } }
  if (!ptr.mouse) { ptr.x = ptr.y = -1e3; setTimeout(() => { if (!ptr.down) hideLabel(); }, 700); }
  if (e.type == 'pointercancel' || e.target !== cv || wasDrag || G.choice || G.glide || !G.started || G.card || G.veiled) return;
  const th = pick(e.clientX, e.clientY, ptr.mouse ? 1 : 1.2);
  if (th) useThing(th); else if (J.cur && J.q.length) { nextLine(); } else if (G.sel >= 0) { G.sel = -1; drawStrip(); }
};
addEventListener('pointerup', up); addEventListener('pointercancel', up);
const KEYS = new Set();
const keyLook = () => { G.look.kx = (KEYS.has('ArrowLeft') ? 1.25 : 0) - (KEYS.has('ArrowRight') ? 1.25 : 0); G.look.ky = (KEYS.has('ArrowUp') ? 0.7 : 0) - (KEYS.has('ArrowDown') ? 0.7 : 0); };
addEventListener('keydown', e => { if (e.key == 'h' || e.key == '?') hint();
  if (/^Arrow/.test(e.key)) { e.preventDefault(); KEYS.add(e.key); keyLook(); activity(); } });
addEventListener('keyup', e => { if (/^Arrow/.test(e.key)) { KEYS.delete(e.key); keyLook(); } });
/* tilt: the phone's own lean looks round a little more (asked for once, on the first touch, where the phone asks) */
let tilt0 = null, tiltAsked = false;
function askTilt() {
  if (tiltAsked || RM) return; tiltAsked = true;
  const on = () => addEventListener('deviceorientation', ev => { if (ev.gamma == null) return; if (!tilt0) tilt0 = [ev.gamma, ev.beta]; G.look.tx = clamp(-(ev.gamma - tilt0[0]) / 30 * 0.12, -0.16, 0.16); G.look.tt = clamp((ev.beta - tilt0[1]) / 30 * 0.08, -0.1, 0.1); });
  try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission == 'function') DeviceOrientationEvent.requestPermission().then(r => { if (r == 'granted') on(); }).catch(() => {}); else on(); } catch (e) {}
}
$('hint').onclick = e => { e.stopPropagation(); hint(); };
$('need').onclick = e => { e.stopPropagation(); hint(); };
$('menuB').onclick = e => { e.stopPropagation(); $('menu').classList.toggle('on'); };
$('closeB').onclick = e => { e.stopPropagation(); $('menu').classList.remove('on'); };
$('sndB').onclick = e => { e.stopPropagation(); SND.setSound(!SND.soundOn()); $('sndB').textContent = 'Sound: ' + (SND.soundOn() ? 'on' : 'off'); };
$('againB').onclick = e => { e.stopPropagation(); again(); };
$('sndB').textContent = 'Sound: ' + (SND.soundOn() ? 'on' : 'off');
function again() { wipe(); try { localStorage.removeItem(KEY); } catch (e) {} const u = new URL(location.href); u.searchParams.delete('at'); location.href = u.toString(); }

/* ---- the ways on: a mark on the thing in the world itself (a path, a gap, the way back); when it is out of sight, a
   small hint at the edge of the screen says which way to turn (a tap on it turns me) */
const EX = {}, EH = {};
const ARROW = { up: 'M12 19V6M6 11l6-6 6 6', left: 'M18 12H5M10 6l-6 6 6 6', right: 'M6 12h13M14 6l6 6-6 6', down: 'M12 5v13M6 13l6 6 6-6', back: 'M12 5v13M6 13l6 6 6-6' };
function turnTo(p) { const a = aimAt(p), L = G.look; L.vy = L.vp = 0; L.ty = L.y + a.yaw; L.tp = L.p + a.pitch * 0.6; }
function stepExits() {
  const p = PLACES[G.scene], box = $('exits'), live = new Set(), sides = { l: 0, r: 0 };
  if (p && !G.glide && !G.choice && G.started && !G.ended) for (const x of p.exits) {
    if (x.show && !x.show(S.f)) continue; const key = G.scene + ':' + x.id; live.add(key);
    let el = EX[key]; if (!el) { el = EX[key] = document.createElement('button'); el.className = 'exit'; el.dataset.id = x.id;
      el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#fbf4e2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ARROW[x.dir || 'up']}"/></svg><span>${lineHTML(val(x.label, S.f))}</span>`;
      const born = performance.now(); el.onclick = e => { e.stopPropagation(); if (G.glide || G.choice || G.veiled || performance.now() - born < 450 || !el.classList.contains('on')) return; activity(); if (x.use) run(x.use); if (x.to) go(x.to, x.o); }; box.appendChild(el); }
    let hn = EH[key]; if (!hn) { hn = EH[key] = document.createElement('button'); hn.className = 'ehint'; hn.dataset.id = x.id; hn.setAttribute('aria-label', 'Turn toward: ' + val(x.label, S.f));
      hn.onclick = e => { e.stopPropagation(); if (G.glide || G.choice) return; activity(); turnTo(val(x.p, S.f)); }; box.appendChild(hn); }
    const at = val(x.p, S.f), s = toScreen(at), m = 60, inView = s.on && s.x > 20 && s.x < size.w - 20 && s.y > 50 && s.y < size.h - 120;
    el.classList.toggle('on', inView); hn.classList.toggle('on', !inView);
    if (inView) { const ex = clamp(s.x, m, size.w - m), ey = clamp(s.y, 100, size.h - 150); el.style.transform = `translate(${(ex - 50).toFixed(0)}px,${(ey - 30).toFixed(0)}px)`; el.style.width = '100px'; }
    else { const a = aimAt(at), left = a.yaw > 0, k = left ? sides.l++ : sides.r++, behind = Math.abs(a.yaw) > 1.9;
      hn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#fbf4e2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${left ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/>${behind ? `<path d="${left ? 'M20 5l-7 7 7 7' : 'M4 5l7 7-7 7'}" opacity=".55"/>` : ''}</svg>`;
      hn.style.transform = `translate(${left ? 4 : size.w - 48}px,${(size.h * 0.46 + k * 54).toFixed(0)}px)`; }
  }
  for (const k in EX) if (!live.has(k)) { EX[k].remove(); delete EX[k]; EH[k].remove(); delete EH[k]; }
}

/* ---- the world, built once */
export const world = { update: [], vis: {} };
let built = false;
export function buildWorld(build) {
  if (built) return; built = true;
  scene.add(buildGround()); buildGrass(); buildMist(); buildWater();
  U.uPlayer.value.set(1e4, 0, 1e4); U.uHead.value.set(0, -1); U.uFP.value = 1; U.uPool.value = 1; GRASSFX.stream.value = 1;
  build(api);
  applyQuality();
}

/* ---- every frame */
let last = performance.now();
const tmpF = new THREE.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now; watchFrames(raw, G.started);
  const dt = Math.min(raw, 0.1) * SPEED; G.t += dt; const t = G.t; U.uTime.value = t;
  if (G.started && !G.choice && !G.glide) G.idle += dt;
  for (let i = G.timers.length - 1; i >= 0; i--) if (G.t >= G.timers[i].at) { const tm = G.timers.splice(i, 1)[0]; tm.fn(); }
  if (G.scene) placeEye(dt, t);
  const cp = camera.position; camera.getWorldDirection(tmpF); const fl = Math.hypot(tmpF.x, tmpF.z) || 1, fx = tmpF.x / fl, fz = tmpF.z / fl;
  landNear(cp.x, cp.z); groundFollow(cp.x, cp.z); updateGrass(cp.x - fx * 3, cp.z - fz * 3, fx, fz);
  motes.material.uniforms.uCenter.value.set(cp.x + fx * 9, cp.z + fz * 9);
  /* stillness deepens the colours and quiets the place; the land shimmers out from what was just worked out */
  const still = RM ? 0 : sm(6, 16, G.idle); U.uCalm.value += (still - U.uCalm.value) * Math.min(1, dt * 0.6); U.uQuiet.value += (still * 0.8 - U.uQuiet.value) * Math.min(1, dt);
  U.uBreath.value = RM ? 0 : 1;
  const W = G.wave; if (W.t < 4) { W.t += dt; U.uMagicPt.value.set(W.x, 0, W.z, W.t * 7); U.uMagic.value = RM ? 0 : 0.9 * sm(0, 0.3, W.t) * (1 - sm(1.5, 4, W.t)); } else U.uMagic.value = 0;
  updateSky(dt, t); updateWater(dt, S.f);
  /* the light never quite holds still: the sun wanders a hair round the sky */
  if (!RM) { const a = Math.sin(t * 0.045) * 0.05; const sd = U.uSunDir.value, c = Math.cos(a * dt), s = Math.sin(a * dt); const x = sd.x * c - sd.z * s; sd.z = sd.x * s + sd.z * c; sd.x = x; }
  const p = PLACES[G.scene];
  world.update.forEach(f => f(dt, t, api));
  if (p && p.update) p.update(dt, t, api);
  /* the glow under the finger, and the things a hint has nudged */
  const hv = G.hover && things().includes(G.hover) ? G.hover : null; G.hoverK = (G.hoverK || 0) + ((hv ? 1 : 0) - (G.hoverK || 0)) * Math.min(1, dt * 8);
  /* what matters now breathes a faint light, once I have stood a moment; the grass lies low round small things */
  const cz = current(), mats = cz ? arr(val(cz.nudge, S.f)) : [], br = (RM ? 0.05 : 0.045 + 0.03 * Math.sin(t * 1.3)) * sm(2.5, 9, G.idle) * (G.glide || G.choice ? 0 : 1);
  const low = [];
  for (const th of things()) { const o = th.obj && th.obj(); if (!o || o.visible !== false) { const gy = hgt(th.at[0], th.at[2]); if (th.at[1] - gy < 0.75) low.push([cp.distanceToSquared(v3.set(...th.at)), th]); }
    if (!o) continue; const nud = G.nudge.t > 0 && G.nudge.ids.includes(th.id), want = th === hv ? 0.22 : nud ? 0.16 + 0.1 * Math.sin(t * 4) : mats.includes(th.id) ? br : 0;
    o.traverse(m => { if (m.material && m.material.uniforms && m.material.uniforms.uGlowAdd && !m.material.defines.OUTLINE) { const u = m.material.uniforms.uGlowAdd; u.value += (want + (m.userData.glow0 || 0) - u.value) * Math.min(1, dt * 8); } });
    if (o.userData.press > 0) { o.userData.press = Math.max(0, o.userData.press - dt * 3); const k = o.userData.press; o.scale.setScalar((o.userData.s0 || (o.userData.s0 = o.scale.x)) * (1 - 0.06 * Math.sin(k * Math.PI))); } }
  low.sort((a, b) => a[0] - b[0]); GRASSFX.clear.value.forEach((q, i) => { const e = low[i]; if (e && e[0] < 200) q.set(e[1].at[0], e[1].at[2], Math.max(0.45, (e[1].r || 0.4) * 1.3), 1); else q.set(0, 0, 0, 0); });
  if (hv) { const d = cp.distanceTo(v3.set(...hv.at)); hoverGlow(hv.at[0], hv.at[1], hv.at[2], 0.28 * G.hoverK, Math.max(60, (hv.r || 0.4) * 520)); } else hoverGlow(0, -99, 0, 0, 1);
  if (G.nudge.t > 0) G.nudge.t -= dt;
  const nl = G.nudge.t > 0 ? things().filter(th => G.nudge.ids.includes(th.id)) : [];
  nudgeGlows.forEach((g, i) => { const th = nl[i]; if (th) g(th.at[0], th.at[1], th.at[2], (0.3 + 0.2 * Math.sin(t * 3.2)) * sm(0, 1, G.nudge.t), Math.max(90, (th.r || 0.4) * 700)); else g(0, -99, 0, 0, 1); });
  const mu = motes.material.uniforms; if (nl[0]) { mu.uTgt.value.set(...nl[0].at); mu.uTgtK.value += (1 - mu.uTgtK.value) * Math.min(1, dt); } else mu.uTgtK.value += (0 - mu.uTgtK.value) * Math.min(1, dt);
  stepGhosts(dt, t, camera, size, (x, y) => Math.hypot(ptr.x - x, ptr.y - y), MT.presence());
  /* the band: when it changes, the light of the place eases over to it; fear drains the colour, open deepens it; open
     keeps a held tone under the wind */
  const bnow = MT.band(); if (G.bandNow && bnow != G.bandNow && G.moodName) api.mood(G.moodName, 5); G.bandNow = bnow;
  /* the grade over everything: a soft light from above and a deeper floor, warmer when open, cooler when afraid, low at night */
  const bd = document.body.dataset; if (bd.band != bnow) bd.band = bnow; const skyK = /night/.test(sky.name || '') ? 'night' : /dusk|late/.test(sky.name || '') ? 'dusk' : /dawn/.test(sky.name || '') ? 'dawn' : 'day'; if (bd.sky != skyK) bd.sky = skyK;
  U.uDeep.value += (({ fear: -0.32, wary: 0, open: 0.16 })[bnow] - U.uDeep.value) * Math.min(1, dt * 0.5);
  SND.drone(G.started && bnow == 'open' && !G.card ? 0.012 : 0); stepMind(dt);
  stepSheen(dt, bnow, G.scene, sky.name); stepVista(dt, bnow, sky.name);
  stepFeedback(dt); flushGlows(); stepJournal(dt); stepExits();
  if (teachT > 0) { teachT -= dt; if (teachT <= 0) $('teach').classList.remove('on'); }
  hazeOn(); renderer.render(scene, camera); hazeOff();
}

/* ---- begin */
/* ---- chapters: the first is built with the world; each later one is loaded when it is reached */
const LOADERS = {}, BUILT = {};
export function chapters(list) { Object.assign(LOADERS, list); }
async function loadChapter(n) { if (BUILT[n] || !LOADERS[n]) return BUILT[n]; let c = null; try { c = await LOADERS[n](); } catch (e) { return null; } c.build(api); applyQuality(); BUILT[n] = c; return c; }
const chapterOf = id => { const m = /^([b-h])_/.exec(id || ''); return m ? 'abcdefgh'.indexOf(m[1]) + 1 : 1; };
function startChapter(n, c) { S.ch = n; S.f.ch = n; MT.drift(n); if (c && c.minds) MIND.lists = c.minds; save(); }
function nextChapter(n) {
  veil(async () => { const c = await loadChapter(n); if (!c) return; $('card').classList.remove('on'); G.card = false; G.ended = false; startChapter(n, c); jump(c.first); }, null, 1.2);
}
export async function boot(first, c1) {
  const saved = load(); MT.init(); MT.fromAddress(QS); drawStrip(); if (c1 && c1.minds) MIND.lists = c1.minds;
  const at0 = QS.get('at'), upto = Math.max(S.ch || 1, at0 ? chapterOf(at0) : 1);
  for (let n = 2; n <= upto; n++) { const c = await loadChapter(n); if (c && c.minds) MIND.lists = c.minds; if (at0 && n == upto && !S.f['drift' + n]) startChapter(n, c); }
  if (saved) { $('goT').textContent = 'tap to go on'; $('fresh').style.display = 'block'; }
  const at = QS.get('at'); if (at && PLACES[at]) { S.scene = at; if (QS.get('flags')) QS.get('flags').split(',').forEach(k => { S.f[k] = 1; }); if (QS.get('held')) S.held = QS.get('held').split('|').slice(0, 3); }      /* a debug start: ?at=scene&flags=a,b&held=x|y */
  const id = S.scene && PLACES[S.scene] ? S.scene : first;
  enterScene(id, false);
  setMood(graded(G.moodName || 'woods'), 0.01); G.bandNow = MT.band(); placeEye(0, 0); resize();
  const begin = fresh => {
    if (G.started) return; if (fresh) { again(); return; }
    G.started = true; SND.soundStart(); $('title').classList.remove('on'); $('hint').style.display = 'block'; $('menuB').style.display = 'block';
    setTimeout(() => arrived(id, null), INSTANT ? 0 : 700);
  };
  $('title').addEventListener('click', () => begin(false)); $('fresh').addEventListener('click', e => { e.stopPropagation(); begin(true); });
  requestAnimationFrame(frame);
  /* for the play test */
  window.__sc = {
    get scene() { return G.scene; }, get flags() { return Object.assign({}, S.f); }, get held() { return S.held.slice(); }, get started() { return G.started; }, get glide() { return !!G.glide; },
    get busy() { return !!G.glide || G.veiled || J.q.length > 0; }, get choice() { return G.choice ? [...document.querySelectorAll('#cb button')].map(b => b.textContent) : null; }, get ended() { return G.ended; },
    get line() { return J.cur; }, get log() { return (S.log || []).slice(); }, get need() { const z = current(); return z ? z.id : null; }, get calls() { return renderer.info.render.calls; }, get tris() { return renderer.info.render.triangles; },
    get audio() { return SND.audioState(); }, get mood() { return sky.name; }, get meters() { return MT.snapshot(); }, get deep() { return +U.uDeep.value.toFixed(2); }, get mind() { return (S.mind || []).slice(); }, get ch() { return S.ch; },
    vis(n) { let o = world.vis[n]; if (!o || !o.visible) return false; while (o.parent) { o = o.parent; if (!o.visible) return false; } return true; }, get nextCh() { return G.next; },
    cardOn() { const r = $('cardOn').getBoundingClientRect(); return G.card && G.next ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }, ghosts: ghostInfo, get idle() { return G.idle; },
    thing(id) { const th = things().find(t => t.id == id); if (!th) return null; const s = toScreen(th.at); return s.on ? { x: s.x, y: s.y } : null; },
    things() { return things().map(t => t.id); },
    aim(id) { const th = things().find(t => t.id == id); if (th) return aimAt(th.at); const x = (PLACES[G.scene].exits || []).find(e => e.id == id); return x ? aimAt(val(x.p, S.f)) : null; },
    get radPx() { return radPx(); }, get taps() { return G.taps || 0; },
    setFlag(k, v = 1) { S.f[k] = v; }, jump(id) { jump(id); },
    get look() { const L = G.look; return { yaw: +camera.rotation.y.toFixed(3), pitch: +camera.rotation.x.toFixed(3), off: +L.y.toFixed(3), moving: Math.abs(L.ty - L.y) + Math.abs(L.tp - L.p) + Math.abs(L.vy) + Math.abs(L.vp) > 0.004 }; },
    setLook(y, p) { const L = G.look; L.vy = L.vp = 0; L.y = L.ty = y; L.p = L.tp = p || 0; },
    hints() { return [...document.querySelectorAll('.ehint.on')].map(e => { const r = e.getBoundingClientRect(); return { id: e.dataset.id, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); },
    exits() { return [...document.querySelectorAll('.exit.on')].map(e => { const r = e.getBoundingClientRect(); return { id: e.dataset.id, x: r.left + r.width / 2, y: r.top + 26 }; }); },
    slots() { return [...document.querySelectorAll('#strip .slot')].map(e => { const r = e.getBoundingClientRect(); return { n: e.getAttribute('aria-label'), x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); },
    buttons() { return [...document.querySelectorAll('#cb button')].map(e => { const r = e.getBoundingClientRect(); return { text: e.textContent, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); },
    card() { const r = $('cardStay').getBoundingClientRect(); return G.card ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; },
    hintXY() { const r = $('hint').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  };
}
