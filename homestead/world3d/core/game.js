/* game: the small engine the regions plug into. A region declares signs, questions, things, steps and spots; this file
   walks the steps one at a time, shows the one ring and its few words, keeps what was learned, moves me between places,
   builds a region when I come near it and lets it go when I am far, and saves after every step.
   Nothing here knows about any one place. See PLUGIN.md and BUILD.md. */
import { THREE, RM, COARSE, INSTANT, $, clamp, sm, val, arr } from './base.js';
import { U, camera, scene } from './gfx.js';
import { S, G, save, load, wipe, hasSave, blank } from './state.js';
import { PLACES, place, here } from './places.js';
import { P, walk, goTo, stopWalk } from './player.js';
import { cam, firstPerson, refreshView } from './camera.js';
import { handPop, heldModel, strike, carry, reach, took, put, turn, cycle, hitHand, joinHands, pulseHeld, matOfHeld, handsInfo } from './hands.js';
import { buzz, bloom, puff, wobble, wash, glowSlot, eyesShut, wakeEyes, touch, pat, squash, matOf, FB } from './feedback.js';
import { showCues, ring, showMark, refreshGlyphs } from './cues.js';
import { sfx, sfxAt, loop, emit, sounds, preload, humTo, swell, chime, owl, setRoom, ringing, memory, bell, voice, pimSound, warmHum, birdChime } from '../audio/audio.js';
import { write, hush, SIGNS, journalBusy, placeJournal, skipLine } from '../ui/journal.js';
import { setNeed, hideNeed } from '../ui/need.js';
import { page } from '../ui/page.js';
import { GLYPHS } from '../ui/glyphs.js';
import { QUESTIONS, signToast, showBookButton, closeBook } from '../ui/book.js';
import { setMood, outdoors, starLine, STARS } from '../world/sky.js';
import { Builder, painted, INK, INKLEAF } from '../world/paint.js';
import { colliders, tree, pine, willow, cairn, quad, handMark, jar, crock, lamp } from '../world/props.js';
import { MAP, ZONES, PATHS, FX, FZ, allowed, route, clampTo, zoneDist, zoneAt } from '../world/map.js';
import { hgt, pathX, streamX, onDirt } from '../world/land.js';
import { water } from '../world/water.js';
import { rain, hail } from '../world/weather.js';
import { grow } from '../world/gathering.js';
import { founder, founderNear, faces } from './founders.js';
import { clock, phase } from './clock.js';
import { vision, drawnTrail } from './vision.js';
import { sense, calm, syncBody, needWords } from './body.js';
import { PUZ, solved, checkSolve, zoneTest, hintThing } from './puzzle.js';
import { loadChapter, chapterOf, TITLES, WORDS } from './chapters.js';
import { shed, shedTick, autoHintAllowed, autoHintShown } from './shed.js';

export const REGIONS = [], THINGS = {}, STEPS = [], SPOTS = [];
let booted = false;
/* a region file calls this once. After boot (a chapter fetched later) it is taken in at once. */
export function region(id, def) { const r = Object.assign({ id, chapter: 1 }, def); REGIONS.push(r); if (booted) define(r); return r; }

/* ---- what a region is handed. Each region gets its own copy with solid, leaf and group (see define) */
const lights = [], beds = {}, surfs = [], walls = [];
export const api = {
  S, G, P, cam, U, place, PLACES, write, sfx, sfxAt, loop, emit, swell, chime, owl, puff, wobble, wash, buzz, glowSlot, setMood, heldModel, strike, humTo, warmHum, birdChime, ringing, memory, bell, eyesShut, wakeEyes, facing: p => facing(p),
  f: k => !!S.f[k], set: (k, v = 1) => { S.f[k] = v; }, shed, read: id => S.signs.includes(id), has: id => has(id), turn, touch, squash, handsInfo, FB,
  hold, drop, enter, sit, rise, lie, veil, run, sync, finish, goTo,
  after(sec, fn) { return setTimeout(fn, INSTANT ? Math.min(sec * 1000, 120) : sec * 1000 / G.speed); },
  /* the one land */
  MAP, ZONES, PATHS, FX, FZ, hgt, pathX, streamX, zoneAt, water, grow,
  /* who is met, and how they are spoken with */
  founder: (id, o) => founder(id, o), voice, talk: (def, done) => openTalk(def, done),
  pim(pos, kind = 'laugh') { return pimSound(pos, kind, () => [P.x, P.z]); },
  /* the day, sleep, and what is seen with the eyes shut */
  clock, phase, sleep: (p, done) => goSleep(p, done), vision, drawnTrail, faces,
  /* the body and what it can read */
  sense, calm, carry: (name, fill, o) => { carry(name, fill, o); if (name) hold(name); else drop(true); },
  /* puzzles */
  solved, zoneTest,
  /* weather, stars, a light */
  rain, hail, starLine, STARS, light(p, level) { lights.push([p[0], p[1], p[2], level]); },
  /* a zone's bed of sound: [[loop, vol], ...]. Cross-faded by how far I am from the zone (or 'cave', 'house': while I am in that place) */
  bed(zone, list) { beds[zone] = list; },
  /* shared makers */
  quad, handMark, jar, crock, lamp, tree, pine, willow, cairn,
  surf(fn) { surfs.push(fn); return fn; }, wall(fn) { walls.push(fn); return fn; }, collider(c) { colliders.push(c); return c; }
};
api.S = S;

/* ---- taking a region in: its signs, things, steps and spots. Nothing is built yet. */
function define(r) {
  if (r.defined) return; r.defined = true;
  for (const k in r.signs || {}) { SIGNS[k] = r.signs[k]; r.signs[k].region = r; }
  Object.assign(QUESTIONS, r.questions || {});
  if (r.glyphs) { Object.assign(GLYPHS, r.glyphs); refreshGlyphs(); }
  const a = r.api = Object.create(api); a.region = r; a.own = { cols: [], rooms: [], surfs: [], walls: [], founders: [], places: [] };
  a.room = () => { const g = new THREE.Group(); g.visible = false; scene.add(g); a.own.rooms.push(g); return g; };
  a.place = (id, def) => { const p = place(id, def); p.region = r; if (!a.own.places.includes(id)) a.own.places.push(id); return p; };
  a.founder = (id, o) => { const fo = founder(id, o); a.own.founders.push(fo); return fo; };
  a.collider = c => { colliders.push(c); a.own.cols.push(c); return c; };
  a.surf = fn => { surfs.push(fn); a.own.surfs.push(fn); return fn; }; a.wall = fn => { walls.push(fn); a.own.walls.push(fn); return fn; };
  const into = () => ({ solid: a.solid, leaf: a.leaf, cols: a.own.cols });
  a.tree = (x, z, s, o) => tree(x, z, s, Object.assign({ into: into() }, o)); a.pine = (x, z, s, o) => pine(x, z, s, Object.assign({ into: into() }, o));
  a.willow = (x, z, s, o) => willow(x, z, s, Object.assign({ into: into() }, o)); a.cairn = (x, z, s, skip) => cairn(x, z, s, skip, a.solid, a.own.cols);
  for (const k in r.things || {}) THINGS[k] = Object.assign({ id: k, place: 'out', r: 1, stand: 1, region: r }, r.things[k]);
  (r.steps || []).forEach(s => {
    s.region = r; s.ch = r.chapter;
    if (s.page && s.page.choices.length > 3) throw new Error(s.id + ': more than three choices');
    if (s.talk && (s.talk.answers || []).length + (s.talk.quiet ? 1 : 0) > 3) throw new Error(s.id + ': a talk has at most three answers, counting quiet');
    if (s.sleep && (s.sleep.places.length < 2 || s.sleep.places.length > 3)) throw new Error(s.id + ': two or three places to sleep');
    if (s.solve) PUZ[s.id] = s;
    STEPS.push(s);
  });
  (r.spots || []).forEach(s => { s.region = r; SPOTS.push(s); });
}
/* build what is seen. Safe to run again after the region was let go. */
function build(r, now) {
  if (r.built || r.building) return; r.building = true;
  const a = r.api, old = r.id == 'a_woods';                /* chapter one bakes into the two shared meshes, and is never let go */
  a.solid = new Builder(); a.leaf = new Builder(); a.group = new THREE.Group();
  if (r.sounds) sounds(r.sounds);
  if (r.build) r.build(a);
  const bake = () => {
    if (!old) { if (a.solid.p.length) a.group.add(painted(a.solid.build(), INK)); if (a.leaf.p.length) a.group.add(painted(a.leaf.build(), INKLEAF)); }
    a.solid = a.leaf = null; outdoors.add(a.group); r.built = true; r.building = false; r.near = true; if (r.sync) r.sync(S.f, a);
  };
  if (now) bake(); else jobs.push(bake);
}
function free(r) {
  const a = r.api, o = a.own;
  const drop_ = g => { g.traverse(m => { if (m.geometry) m.geometry.dispose(); }); if (g.parent) g.parent.remove(g); };
  drop_(a.group); o.rooms.forEach(drop_); o.rooms.length = 0;
  o.cols.forEach(c => { const i = colliders.indexOf(c); if (i >= 0) colliders.splice(i, 1); }); o.cols.length = 0;
  o.surfs.forEach(fn => { const i = surfs.indexOf(fn); if (i >= 0) surfs.splice(i, 1); }); o.walls.forEach(fn => { const i = walls.indexOf(fn); if (i >= 0) walls.splice(i, 1); }); o.surfs.length = o.walls.length = 0;
  o.founders.forEach(fo => fo.remove()); o.founders.length = 0; o.places.forEach(id => { if (PLACES[id] && id != 'out') PLACES[id].groups = []; });
  a.group = null; r.built = false; r.near = false;
}
/* which regions are built, drawn, or let go: by how far I am from their zone */
const jobs = [];
let nearT = 0;
export function regionsNear(now) {
  for (const r of REGIONS) {
    if (!r.defined) continue;
    const mine = here().region === r, out = !!here().outdoor;
    const d = !r.zone || !ZONES[r.zone] ? 0 : mine ? 0 : out ? zoneDist(r.zone, P.x, P.z) : r.built && r.near ? 0 : 999;
    if (!r.built) { if (d < 90 && (now || (!G.talk && !G.vision && !G.page))) build(r, now || r.chapter == 1); continue; }
    r.near = d < 150; if (r.api.group) r.api.group.visible = r.near;
    if (!r.near && S.ch - r.chapter >= 2 && r.zone != 'a' && r.zone != 'e' && r.chapter != 1) free(r);
  }
}
export const loaded = () => REGIONS.filter(r => r.built).map(r => r.id);
export const drawn = zone => REGIONS.some(r => r.built && r.near && r.zone == zone && r.steps && r.steps.length);

export function boot() {
  REGIONS.sort((a, b) => a.chapter - b.chapter);
  for (const r of REGIONS) define(r);
  for (const r of REGIONS) if (r.chapter == 1 || !r.zone) build(r, true);
  booted = true;
  /* the open land: where I may stand, the way a tapped walk goes, and what is underfoot */
  const out = PLACES.out; if (out) {
    const surf0 = out.surf, light0 = out.light;
    delete out.bounds;
    out.allow = (x, z) => allowed(x, z, S.ch); out.clamp = (x0, z0, x1, z1) => clampTo(x0, z0, x1, z1, S.ch);
    out.route = (x0, z0, x1, z1, via) => route(x0, z0, x1, z1, S.ch, via);
    out.walls = walls;
    out.surf = (x, z) => { for (const fn of surfs) { const k = fn(x, z); if (k) return k; } const w = water(); if (w.over(x, z)) return 'water'; return surf0 ? surf0(x, z) : null; };
    out.light0 = light0;
  }
}
export function sync() {
  /* a thing the story shows or hides after an act does not pop: it grows in, or sinks away (see stepSoft). Under the veil,
     before the walk begins, and with reduced motion, it is simply there or not */
  const live = G.started && !G.frozen && !RM, before = live ? new Map() : null;
  if (live) { for (const [o, e] of SOFT) if (e.dir < 0) o.visible = false; eachSoft(o => before.set(o, o.visible)); }
  for (const r of REGIONS) if (r.built && r.sync) r.sync(S.f, r.api); syncBody(S.f);
  if (live) { for (const [o, v] of before) if (o.visible != v) soften(o, o.visible); for (const [o, e] of SOFT) if (e.dir < 0) o.visible = true; }
}
const SOFT = new Map();
function eachSoft(fn) {
  for (const o of outdoors.children) fn(o);
  for (const r of REGIONS) if (r.built && r.api) { if (r.api.group) for (const o of r.api.group.children) fn(o); for (const g of r.api.own.rooms) for (const o of g.children) fn(o); }
}
function soften(o, on) {
  /* only a thing drawn about its own middle can grow from it (a mesh baked in world places would fly in from afar) */
  if (!SOFT.has(o)) { if (o.geometry) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const b = o.geometry.boundingSphere; if (!b || b.center.length() > Math.max(1, b.radius * 1.5)) return; } else if (o.position.lengthSq() < 1e-4) return; }
  const e = SOFT.get(o) || { k: on ? 0 : 1, base: o.scale.clone(), set: null }; e.dir = on ? 1 : -1; SOFT.set(o, e);
}
function stepSoft(dt) {
  for (const [o, e] of SOFT) {
    if (e.set && !o.scale.equals(e.set)) e.base.copy(o.scale);          /* the region moved its scale itself this frame: grow from that */
    e.k = clamp(e.k + e.dir * dt / (e.dir > 0 ? 0.42 : 0.32), 0, 1);
    const k = e.k, f = e.dir > 0 ? 1 - (1 - k) ** 3 * (1 - 1.4 * k * (1 - k)) : k * k * (3 - 2 * k);      /* in: a quick swell that settles; out: a soft sink */
    if ((e.dir > 0 && k >= 1) || (e.dir < 0 && k <= 0)) { o.scale.copy(e.base); if (e.dir < 0) o.visible = false; SOFT.delete(o); continue; }
    o.visible = true; o.scale.copy(e.base).multiplyScalar(Math.max(0.001, f)); e.set = (e.set || new THREE.Vector3()).copy(o.scale);
  }
}

/* ---- things: where they are */
const out3 = [0, 0, 0];
export function tp(t) { const p = val(t.p, camera); out3[0] = p[0]; out3[2] = p[2]; out3[1] = t.far ? p[1] : p[1] + (PLACES[t.place] || here()).floor(p[0], p[2]); return out3; }
const shown = t => t.place == G.place && (!t.region || t.region.built) && (!t.show || t.show(S.f, S));
function standPoint(t, s) {
  const st = (s && s.stand) || t.stand; if (Array.isArray(st)) return st;
  const p = val(t.p, camera), fp = firstPerson();
  let dx = P.x - p[0], dz = P.z - p[2]; const d = Math.hypot(dx, dz) || 1; if (d < 0.3) { dx = 0; dz = 1; }
  /* the owner, on a phone: a tap glided me right up to the tree, almost through it. Stop at arm's length and a bit, and if
     I am already within reach, do not walk at all: just turn and reach */
  const want = fp ? Math.max((+st || 0.9) + 0.4, 1.5 + (t.r || 0) * 0.5) : (+st || 0.9);
  if (fp && d >= want * 0.75 && d <= want + 1.4) return [P.x, P.z];
  return [p[0] + dx / d * want, p[2] + dz / d * want];
}

/* ---- hands */
/* up to three things: one in each hand, and a third tucked in the crook of the arm */
const SLOTS = ['R', 'L', 'T'], has = id => S.held.R == id || S.held.L == id || S.held.T == id;
function chip() { const a = SLOTS.map(k => S.held[k]).filter(Boolean), el = $('hand'); el.textContent = a.length == 3 ? 'In my hands: ' + a[0] + ', ' + a[1] + ', and ' + a[2] : a.length == 2 ? 'In my hands: ' + a[0] + ', and ' + a[1] : a.length ? 'In my hand: ' + a[0] : ''; el.classList.toggle('on', a.length > 0); }
/* where the thing I last touched is, for a few moments after: a thing taken comes from there, a thing put down goes there */
const touched = () => { const c = G.touched; return c && c.place == G.place && G.t - c.t < 3 ? c.p : null; };
/* o: from [x,y,z] (where it was lying; default: the thing just touched) */
export function hold(id, o) {
  if (has(id)) return; const k = !S.held.R ? 'R' : !S.held.L ? 'L' : 'T';
  if (S.held[k]) put(S.held[k], null);                      /* a fourth thing: the tucked one is set down */
  S.held[k] = id; took(id, (o && o.from) || touched()); buzz(8); sfx('cloth_1', 0.09, 1.45, 0.05); chip();
}
/* o: at [x,y,z] (where to set it; default: on the thing just touched, else on the ground in front of me),
   gone (it is used up: it does not stay in the world), into (it is folded into what the hands hold next) */
export function drop(id, o) {
  const ids = id === true ? SLOTS.map(k => S.held[k]).filter(Boolean) : has(id) ? [id] : [];
  for (const d of ids) { const at = (o && o.at) || touched(); put(d, at || (o && (o.gone || o.into)) ? { at, gone: o && o.gone, into: o && o.into } : null); for (const k of SLOTS) if (S.held[k] == d) S.held[k] = null; }
  const left = SLOTS.map(k => S.held[k]).filter(Boolean); SLOTS.forEach((k, i) => { S.held[k] = left[i] || null; });
  chip();
}

/* ---- a rule: the few things an act can do. Any key may be left out.
   sfx, take, give, set, unset, shed (a level, core/shed.js), mood, phase, sign, ask, say, talk, do(api), then(api) (after the words are written) */
export function run(r, after) {
  if (typeof r == 'function') r = r(api);
  if (!r) { if (after) after(); return; }
  arr(r.sfx).forEach(x => Array.isArray(x) ? sfx(...x) : sfx(x, 0.3));          /* 'name', or a list of names and [name, vol, rate, delay] */
  if (r.take) arr(r.take).forEach(id => drop(id, r.used ? { gone: true } : r.hands || (r.give && !touched()) ? { into: true } : null));
  if (r.give) arr(r.give).forEach(hold);
  if (r.set) arr(r.set).forEach(k => { S.f[k] = 1; });
  if (r.unset) arr(r.unset).forEach(k => { delete S.f[k]; });
  if (r.shed) shed(r.shed);
  if (r.mood) setMood(...arr(r.mood));
  if (r.phase) phase(...arr(r.phase));
  const lines = arr(val(r.say, S.f, api)).filter(Boolean).slice();
  if (r.sign && !S.signs.includes(r.sign)) { S.signs.push(r.sign); const g = (SIGNS[r.sign] || {}).glyph; lines.push(() => { signToast(g); sfx('arc_page', 0.12, 1.2); chime(); buzz([8, 40, 8]); }, { sign: r.sign }); }
  if (r.ask && !S.asked.includes(r.ask)) { S.asked.push(r.ask); lines.push(() => { showBookButton(); swell(0.05, 4); }, '{note:' + QUESTIONS[r.ask] + '}'); }
  if (r.do) r.do(api);
  sync(); G.solveCheck = true;
  const fin = (r.then || after) ? () => { if (r.then) r.then(api); if (after) after(); } : null;
  if (r.talk) { const go = () => openTalk(r.talk, fin); if (lines.length) write(lines, go); else go(); return; }
  if (lines.length) write(lines, fin); else if (fin) fin();
}

/* ---- steps */
/* how far through its chapter the current step is, 0..1 (the shedding reads it: core/shed.js) */
const span = {};
function chapterProgress() {
  const s = STEPS[G.si]; if (!s || G.ended) return 1; const c = s.ch || 1;
  if (!span[c] || span[c][2] != STEPS.length) { let a = -1, b = -1; STEPS.forEach((x, i) => { if ((x.ch || 1) == c) { if (a < 0) a = i; b = i; } }); span[c] = [a, b, STEPS.length]; }
  return span[c][1] > span[c][0] ? (G.si - span[c][0]) / (span[c][1] - span[c][0]) : 0;
}
export const cur = () => G.ended ? null : STEPS[G.si];
const stepIndex = id => STEPS.findIndex(s => s.id == id);
function showNeed() { if (!S.need) return; const w = needWords(S.need, S.f); if (w) setNeed(w[0], w[1], w[2]); else hideNeed(); }
export function goStep(i) {
  while (STEPS[i] && STEPS[i].if && !STEPS[i].if(S.f, S)) i++;
  G.si = i; G.stepAt = G.t; G.doing = false; G.lookT = 0; G.hintT = 0; G.hint = null; G.hintN = 0; G.nudge = null; const s = STEPS[i];
  if (!s) { S.step = 'end'; save(); return finish(); }
  if (s.ch && s.ch != S.ch) S.ch = s.ch;
  S.step = s.id; S.pos = [P.x, P.z, cam.yaw]; S.place = G.place;
  if (s.need) S.need = s.need.slice(); else if (s.why && S.need) S.need = [S.need[0], s.why];
  showNeed();
  save();
  if (s.sleep || s.next) loadChapter(s.ch + 1);          /* the next chapter's file is fetched while this one ends */
  if (s.enter) s.enter(api);
  if (s.page) openPage(s, i); else if (s.talk) { G.doing = true; openTalk(s.talk, () => { G.doing = false; advance(i); }, s.id); } else if (s.sleep) openSleep(s, i);
}
/* a step with next: 1 ends its chapter */
function advance(i) {
  if (G.si != i) return; const s = STEPS[i];
  if (!s || !s.next) return goStep(i + 1);
  const n = s.ch || 1; S.f['ch' + n] = 1; S.ch = n + 1; save(); G.doing = true;
  loadChapter(n + 1).then(() => {
    G.doing = false; const nx = STEPS[i + 1];
    if (!nx) { S.ch = n; return goStep(i + 1); }
    sync(); const st = nx.region.start; if (st && st.phase) phase(st.phase, 40);
    if (TITLES[n + 1]) write('{note:' + TITLES[n + 1] + '}');
    goStep(i + 1);
  });
}
function openPage(s, i) {
  G.doing = true;
  page(arr(val(s.page.say, S.f)), s.page.choices.map(([label, rule]) => [label, () => { G.doing = false; G.still = 0; run(rule, () => advance(i)); }]), s.id);
}
/* a talk: a founder's lines, then at most three ways to answer, one of which may be to say nothing for a while */
export function openTalk(def, done, id) {
  const ans = def.answers || [], n = ans.length + (def.quiet ? 1 : 0); if (n > 3) throw new Error('a talk has at most three answers, counting quiet');
  const fo = founderNear(def.who, G.place, P.x, P.z); G.talk = { who: def.who }; if (fo) fo.talking = true;
  const lines = []; arr(val(def.say, S.f, api)).filter(Boolean).forEach(l => { if (l && l.say) lines.push(() => voice(def.who, def.mood, fo ? [fo.at[0], fo.y + 1.5, fo.at[1]] : null)); lines.push(l); });
  const end = rule => { G.talk = null; if (fo) fo.talking = false; G.still = 0; run(rule, done); };
  if (!n) return write(lines, () => end(null));
  page(lines, ans.map(([w, rule]) => [w, () => end(rule)]), id || 'talk', def.quiet ? { sec: def.quiet[0] / G.speed, words: 'or say nothing', fn: () => end(def.quiet[1]) } : null);
}
/* sleep: the page asks where; then I walk there, lie down, dream, and wake at first light a day later */
function openSleep(s, i) {
  G.doing = true; const d = s.sleep;
  page(arr(val(d.say, S.f)), d.places.map(p => [p.words, () => goSleep(p, () => { G.doing = false; advance(i); })]), s.id);
}
export function goSleep(p, done) {
  G.still = 0; if (G.sitting) rise();
  const down = () => {
    stopWalk(); G.napping = true; lie();
    api.after(1.8, () => { eyesShut(); api.after(1.4, () => vision('dream', { say: val(p.dream, S.f), then() {
      S.f['slept' + p.id] = 1; S.day = (S.day || 1) + 1; phase('first', 0.01);
      const w = Object.assign({ x: p.at[0], z: p.at[1] }, p.wake), wake = () => {
        P.x = w.x; P.z = w.z; if (w.yaw != null) { cam.yaw = w.yaw; P.h = w.yaw + Math.PI; } cam.lp = 0.05;
        rise(); G.napping = false; if (here().outdoor) setMood('dawn', 0.01); clock.applied = 'dawn'; sync(); wakeEyes(RM ? 1 : 5); save();
        run(val(p.notice, S.f, api), done);
      };
      if (w.place && w.place != G.place) enter(w.place, { veil: false, then: wake }); else wake();
    } })); });
  };
  if (p.place && p.place != G.place) enter(p.place, { x: p.at[0], z: p.at[1], then: down }); else goTo(p.at[0], p.at[1], down);
}
export function doStep() {
  const s = cur(); if (!s || G.doing || s.page || s.talk || s.sleep || s.solve) return; const i = G.si, t = THINGS[s.t];
  if (t && !s.near && !s.look && !s.still && !t.far) { P.reach = 1; react(t); } else if (s.hands) { joinHands(); buzz(10); sfx('cloth_1', 0.1, 1.2); }
  if (s.teach) S.taught[s.id] = 1;
  if (s.wait || s.next) { G.doing = true; run(s, () => { G.doing = false; advance(i); }); }
  else { run(s); goStep(i + 1); }
}
export function react(t) {
  const p = tp(t), w = t.wob && val(t.wob);
  if (w) wobble(w);
  if (!t.far) { puff(p[0], p[1] + 0.1, p[2], t.puff || 'dust', 7); G.touched = { p: [p[0], p[1], p[2]], t: G.t, place: G.place }; reach(p); }
  G.glint = { t, a: 0 }; touch({ id: t.id, mat: t.mat, p: [p[0], p[1], p[2]], r: t.r, far: t.far, mesh: w, v: 1, hard: true });
}
const plain = s => s && !s.look && !s.still && !s.page && !s.talk && !s.sleep && !s.solve;
/* use a thing: walk to it, then do the step it belongs to, or (in a puzzle) use it, or just look at it */
export function useThing(t) {
  const s = cur(), mine = plain(s) && s.t == t.id, puz = s && s.solve && t.use; let tries = 0;
  const act = () => {
    const now = cur(); if (!t.far) { const p = val(t.p, camera); P.h = Math.atan2(p[0] - P.x, p[2] - P.z); }
    if (mine && now === s && !G.doing) { if (!s.near) doStep(); }
    else if (puz && now === s && !G.doing && !journalBusy()) { P.reach = 1; react(t); G.hintT = 0; G.hint = null; run(val(t.use, S.f, api)); }
    else if (puz && now === s && !G.doing) { if (++tries < 40) setTimeout(act, 250); }          /* the hand is still writing: the tap is kept, not lost */
    else if (t.look && !journalBusy() && !G.talk) { if (!t.far) { P.reach = 1; react(t); } run(val(t.look, S.f, api)); }
  };
  if (t.far) return act();
  if (G.sitting) { if (G.keepSeat) return; rise(); }
  const sp = standPoint(t, mine ? s : null); goTo(sp[0], sp[1], act, mine ? s.via : null);
}
/* the words on the ring were tapped (or Enter pressed): the same as tapping the thing itself */
export function useCurrent() {
  const s = cur(); if (!s || !G.started || G.ended || G.doing || G.frozen || G.vision) return;
  if (s.solve) { if (G.hint) useThing(G.hint); return; }
  if (s.hands) return doStep();
  const t = THINGS[s.t]; if (!t || s.look || s.still) return;
  if (s.near) { if (G.sitting) { if (G.keepSeat) return; rise(); } const sp = standPoint(t, s); goTo(sp[0], sp[1], null, s.via); } else useThing(t);
}

/* a hint, asked for (STORY.md 16): a tap on the need line, or H. Three steps. A nudge in the world: a glint and one small
   bell where the thing is. Then a plain clue: the step's `clue`, else its pencilled reason. Then what to do: the ring and
   its words at once, and the step's `answer` if it has one. Never counted, never kept */
export function askHint() {
  const s = cur(); if (!s || !G.started || G.ended || G.doing || G.frozen || G.page || G.talk || G.vision || G.book || G.lying || s.auto != null || journalBusy()) return 0;
  const t = s.solve ? (G.hint || (s.hint && hintThing(s, THINGS, shown, P))) : THINGS[s.t]; let n = G.hintN = Math.min(3, (G.hintN || 0) + 1);
  buzz(6);
  if (n == 1) { if (t && t.place == G.place && !t.far) { const p = tp(t); G.nudge = { t, a: 0 }; bell([p[0], p[1] + 0.3, p[2]], 0.35, 1320); } else chime(0.05); return 1; }
  if (n == 2) { const c = val(s.clue, S.f, api) || (S.need && S.need[1] ? '{note:' + S.need[1] + '}' : ''); if (c) { write(c); return 2; } n = G.hintN = 3; }
  G.stepAt = Math.min(G.stepAt, G.t - 600); if (s.solve && t) { G.hint = t; G.hintT = 1e9; }
  const a = val(s.answer, S.f, api); if (a) write(a); else if (t && t.place == G.place && !t.far) G.nudge = { t, a: 0 };
  return 3;
}

/* ---- taps */
const tmpV = new THREE.Vector3(), so = { x: 0, y: 0, z: 0 }, ndc = new THREE.Vector2(), ray = new THREE.Raycaster();
export function screenOf(p, out = so) { tmpV.set(p[0], p[1], p[2]).project(camera); out.x = (tmpV.x * 0.5 + 0.5) * innerWidth; out.y = (-tmpV.y * 0.5 + 0.5) * innerHeight; out.z = tmpV.z; return out; }
function thingAt(x, y) {
  const s = cur(); let best = null, bd = 1e9;
  for (const k in THINGS) {
    const t = THINGS[k]; if (!shown(t) || t.quiet) continue;
    const isCur = (s && s.t == k && !s.look && !s.solve) || G.hint === t, puz = s && s.solve && t.use; if (!isCur && !t.look && !puz) continue;
    const p = tp(t); screenOf(p); if (so.z > 1) continue;
    const dist = t.far ? 60 : Math.hypot(camera.position.x - p[0], camera.position.z - p[2]); if (!isCur && !t.far && dist > (puz ? 24 : 14)) continue;
    const rad = t.far ? 70 : Math.max(isCur ? 44 : 30, (t.r * (isCur ? 0.62 : 0.4)) / Math.max(dist, 0.3) * innerHeight / (2 * Math.tan(camera.fov * Math.PI / 360)));
    const d = Math.hypot(so.x - x, so.y - y) / rad; if (d < 1 && d - (isCur ? 0.5 : 0) < bd) { bd = d - (isCur ? 0.5 : 0); best = t; }
  }
  return best;
}
export function tap(x, y) {
  if (G.started && !G.ended) skipLine();          /* a tap while the hand writes: the line is all there at once */
  if (!G.started || G.ended || G.frozen || G.page || G.book || G.lying || G.vision) return;
  G.still = 0;
  const t = thingAt(x, y), s = cur(), mine = t && s && s.t == t.id, hk = mine ? null : hitHand(x, y);
  if (hk) { bloom(x, y, true); return handTap(hk); }
  bloom(x, y, !!t);
  if (t) { const p = tp(t); touch({ id: t.id, mat: t.mat, p: [p[0], p[1], p[2]], r: t.r, far: t.far, mesh: t.wob && val(t.wob), v: 0.55 }); useThing(t); return; }
  if (G.sitting) { if (G.keepSeat) return; rise(); }
  ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -0.02) return;
  const fl = here().floor; let tt = -(o.y - fl(o.x, o.z)) / d.y; for (let i = 0; i < 3; i++) { const hx = o.x + d.x * tt, hz = o.z + d.z * tt; tt = (fl(hx, hz) - o.y) / d.y; }
  const max = firstPerson() ? 14 : 60; if (tt > max) tt = max;          /* a tap on the ground is a few steps, not a long glide */
  let gx = o.x + d.x * tt, gz = o.z + d.z * tt;
  for (const c of here().colliders) { const cx = gx - c[0], cz = gz - c[1], cd = Math.hypot(cx, cz), m = c[2] + 0.9; if (cd < m) { const ux = cd > 1e-3 ? cx / cd : P.x - c[0], uz = cd > 1e-3 ? cz / cd : P.z - c[1], ul = Math.hypot(ux, uz) || 1; gx = c[0] + ux / ul * m; gz = c[1] + uz / ul * m; } }      /* never stop with my face in a trunk */
  const e = goTo(gx, gz), ey = fl(e[0], e[1]); showMark(e[0], ey, e[1]);
  pat(e[0], ey, e[1], (here().surf && here().surf(e[0], e[1])) || here().step);
}
/* a finger on my own hands: fold two things together when that is what is asked; else turn the thing over to see its
   other side; the thing tucked in my arm comes round into my hand */
function handTap(k) {
  const s = cur(), id = S.held[k];
  if (s && s.hands && !G.doing && !G.frozen) return useCurrent();
  if (k == 'T') { if (cycle()) { chip(); sfx('cloth_1', 0.1, 1.3); buzz(8); } return; }
  if (turn(k)) { pulseHeld(k); touch({ id, mat: matOfHeld(id), v: 0.7 }); }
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
  setRoom(pl.outdoor ? 0 : 1, 2.2, pl.room); for (const r of REGIONS) if (r.lazy && r.lazy[id]) preload(r.lazy[id]);          /* a room muffles the world; its own sounds are fetched as I come in */
}
/* o: x, z, yaw (where I arrive and which way I face), veil (false to cut without the fade), mood secs, then */
export function enter(id, o = {}) {
  const go = () => {
    const old = here(); if (old && old.leave && G.place != id) old.leave(api);
    setPlace(id); const pl = PLACES[id];
    if (o.x != null) { P.x = o.x; P.z = o.z; } if (o.yaw != null) { cam.yaw = o.yaw; P.h = o.yaw + Math.PI; cam.lp = 0; cam.auto = 2; }
    stopWalk(); refreshView(); if (pl.enter) pl.enter(api);
    const m = val(pl.mood, S.f); if (m) setMood(m, o.mood == null ? 0.01 : o.mood); clock.applied = '';
    regionsNear(true); sync(); if (o.then) o.then(api);
  };
  if (o.veil === false) go(); else veil(go);
}
export function sit(x, z, fx, fz, keep = true) { stopWalk(); G.sitting = true; G.keepSeat = keep; G.still = 0; P.x = x; P.z = z; P.h = Math.atan2(fx - x, fz - z); G.sitYaw = P.h + Math.PI; cam.sitT = 0; cam.auto = 0; }
export function rise() { G.sitting = false; G.keepSeat = false; G.lying = false; G.lookAt = null; G.warmHands = false; cam.auto = 0; }
export function lie() { stopWalk(); G.lying = true; }

/* ---- beginning, going on, ending. dbg: { ch, flags, step, phase } from the address (the debug start) */
export function start(fresh, dbg) {
  if (dbg) blank(); else if (fresh || !hasSave()) wipe();
  let ok = !dbg && !fresh && load(); api.S = S; for (const r of REGIONS) if (r.api) r.api.S = S;
  let i = 0, first = (REGIONS.find(r => r.start) || {}).start || { place: 'out', x: 0, z: 0, yaw: 0 };
  if (dbg) {
    const R = REGIONS.find(r => r.chapter == dbg.ch && r.steps && r.steps.length) || REGIONS[0];
    for (const r of REGIONS) if (r.chapter < dbg.ch) { (r.canon || []).forEach(k => { S.f[k] = 1; }); for (const k in r.signs || {}) if (!S.signs.includes(k)) S.signs.push(k); for (const k in r.questions || {}) if (!S.asked.includes(k)) S.asked.push(k); }
    for (let n = 1; n < dbg.ch; n++) S.f['ch' + n] = 1;
    (dbg.flags || []).forEach(k => { if (k[0] == '!') delete S.f[k.slice(1)]; else if (k) S.f[k] = 1; });
    S.ch = R.chapter; S.day = R.chapter; S.phase = dbg.phase || (R.start && R.start.phase) || 'afternoon';
    i = Math.max(0, dbg.step ? stepIndex(dbg.step) : STEPS.findIndex(s => s.region === R)); first = Object.assign({ place: 'out' }, first, R.start);
    if (dbg.step && STEPS[i].back) { first = Object.assign({}, first, { place: STEPS[i].back.place, x: STEPS[i].back.pos[0], z: STEPS[i].back.pos[1], yaw: STEPS[i].back.pos[2] }); }
  } else if (ok) {
    if (S.step == 'end') { i = STEPS.findIndex(s => s.ch == S.ch + 1); if (i < 0) i = STEPS.length; else { S.ch++; const st = STEPS[i].region.start; if (st && st.phase) S.phase = st.phase; } }          /* the next chapter if it has come; else the end card again, and the save is kept for it */
    else { i = stepIndex(S.step); if (i < 0) i = 0; const rs = STEPS[i].resume; if (rs) i = Math.max(0, stepIndex(rs)); if (STEPS[i].back) { S.pos = STEPS[i].back.pos; S.place = STEPS[i].back.place; } }
  }
  const want = (ok && S.place) || first.place || 'out';
  if (ok && S.pos) { P.x = S.pos[0]; P.z = S.pos[1]; cam.yaw = S.pos[2]; } else { P.x = first.x; P.z = first.z; cam.yaw = first.yaw || 0; }
  if (want != 'out') for (const r of REGIONS) { if (PLACES[want] && PLACES[want].groups.length) break; if (r.defined && r.chapter <= S.ch) build(r, true); }      /* a room is made by the region that owns it */
  setPlace(PLACES[want] ? want : 'out'); regionsNear(true);
  P.h = cam.yaw + Math.PI; const m = val(here().mood, S.f); if (m) setMood(m, 0.01); clock.applied = '';
  if (here().enter) here().enter(api);
  refreshView(); sync(); chip(); if (S.signs.length || S.asked.length) showBookButton();
  G.restored = ok; return i;
}
/* the end card. words: what it says (a chapter's own last line); else the chapter that just ended is named */
export function finish(words) {
  if (G.ended) return; G.ended = true; hideNeed(); $('label').classList.remove('on'); $('teach').classList.remove('on'); closeBook(); hush();
  const n = chapterOf(S.f); if (typeof words == 'string') $('quiet').textContent = words; else if (n > 1) $('quiet').textContent = 'Chapter ' + WORDS[n] + ' ends here.';
  const ol = $('open'); ol.innerHTML = ''; S.asked.forEach(id => { if (!QUESTIONS[id]) return; const li = document.createElement('li'); li.textContent = QUESTIONS[id]; ol.appendChild(li); });
  const e = $('end'); e.style.display = 'flex'; void e.offsetWidth; e.classList.add('on');
  loop('loop_wind_1', 0.08, 5);
}

/* ---- every frame: arrivals, looking, stillness, the ring and its words, the glyphs over unread signs */
const AV = [], so2 = { x: 0, y: 0, z: 0 }, lab = { x: 0, y: 0 }, fwd = new THREE.Vector3(), tq = new THREE.Vector3(), cues = [];
const shimmer = glowSlot(1, 0.86, 0.55);
export function facing(p) { camera.getWorldDirection(fwd); tq.set(p[0] - camera.position.x, p[1] - camera.position.y, p[2] - camera.position.z).normalize(); return Math.acos(clamp(tq.dot(fwd), -1, 1)); }
export function updateGame(dt, t) {
  if (SOFT.size) stepSoft(dt);
  shedTick(dt, chapterProgress());
  const s = cur(), tg = s && THINGS[s.t], L = $('label'), T = $('teach'), busy = journalBusy();
  /* regions come and go as I walk; one small job a frame */
  if (jobs.length && !G.talk && !G.vision) jobs.shift()(); else if ((nearT -= dt) < 0) { nearT = 0.5; regionsNear(false); }
  if (G.started && !G.ended && s && !G.doing && !G.frozen && !G.vision) {
    const p = tg && tp(tg);
    if (s.solve) {
      if (!busy && (G.solveCheck || t - (G.solveAt || 0) > 1)) { G.solveCheck = false; G.solveAt = t; const w = checkSolve(s, api); if (w) { const i = G.si; G.doing = true; G.hint = null; warmHum(0.045); run(val(s.done, S.f, api), () => { G.doing = false; advance(i); }); } }
      if (!G.doing && s.hint && !busy) { G.hintT = (G.hintT || 0) + dt; if (G.hintT > s.hint.after && !G.hint && autoHintAllowed()) { G.hint = hintThing(s, THINGS, shown, P); if (G.hint) autoHintShown(); } if (G.hint && !shown(G.hint)) G.hint = null; }
    }
    else if (s.page || s.talk || s.sleep) {}
    else if (s.near && tg && tg.place == G.place && Math.hypot(P.x - p[0], P.z - p[2]) < s.near) doStep();
    else if (s.look && tg && cam.intro >= 1 && !G.lying) { if (facing(p) < s.look) { G.lookT += dt; if (G.lookT > 0.5) doStep(); } else G.lookT = 0; }
    else if (s.still && G.sitting && G.still > s.still) doStep();
    else if (s.auto != null && !busy && t - G.stepAt > s.auto && (!s.when || s.when(S.f))) doStep();
  }
  /* spots: a few words for arriving somewhere, once */
  if (G.started && !G.ended && !busy && !G.page && !G.talk && !G.vision) for (const sp of SPOTS) {
    if (S.seen[sp.id] || (sp.place || 'out') != G.place || (sp.region && !sp.region.built) || (sp.when && !sp.when(S.f)) || Math.hypot(P.x - sp.at[0], P.z - sp.at[1]) > sp.r) continue;
    S.seen[sp.id] = 1; run(sp); break;
  }
  /* the camera leans toward what I need */
  G.focus = null;
  const c2 = cur(), t2 = c2 && (c2.solve ? G.hint : THINGS[c2.t]);
  if (t2 && t2.place == G.place && !c2.look && !t2.far && t - G.stepAt > (c2.delay || 0)) { const p = tp(t2); G.focus = { p: [p[0], p[1], p[2]], flat: t2.flat, noLook: c2.noLook }; }
  /* the ring */
  const ready = c2 && G.started && !G.ended && !G.doing && !G.frozen && !G.page && !G.vision && !G.talk && t - G.stepAt > (c2.delay == null ? 0.6 : c2.delay) && !G.lying;
  const ringOn = ready && t2 && t2.place == G.place && !c2.look && !c2.still && !t2.far && !c2.hands;
  ring.material.uniforms.uA.value += ((ringOn ? 1 : 0) - ring.material.uniforms.uA.value) * Math.min(1, dt * 3);
  let labOn = false;
  /* a few words that teach one verb, the first time it is needed. They take the place of the words on the ring, so
     there is never more than one thing asking */
  const tw = ready && c2.teach && !S.taught[c2.id] && !busy ? val(typeof c2.teach == 'object' ? (COARSE ? c2.teach.touch : c2.teach.mouse) : c2.teach) : '';
  const words = c2 && (c2.solve ? (t2 ? t2.label || c2.label : '') : c2.label);
  if (ready && (words || tw) && (t2 ? t2.place == G.place : !c2.solve) && !c2.still) {
    let seen = false, txt = tw || words; const base = txt;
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
  /* the journal's words keep out of the way of the thing I am about to touch, its ring's words, and the teaching line */
  AV.length = 0;
  if (labOn) { const lh = L.offsetHeight || 40, lw = L.offsetWidth || 160; AV.push({ x0: lab.x, y0: lab.y, x1: lab.x + lw, y1: lab.y + lh }); }
  if (t2 && t2.place == G.place && !t2.far && G.started && !G.ended) {
    const p = tp(t2), sp = screenOf([p[0], p[1] + (t2.flat ? 0 : t2.r * 0.3), p[2]], so2);
    if (sp.z < 1) { const d = Math.max(0.5, camera.position.distanceTo(tmpV.set(p[0], p[1], p[2]))), px = clamp((t2.r || 1) * innerHeight / (d * 2 * Math.tan(camera.fov * Math.PI / 360)), 26, 150);
      AV.push({ x0: sp.x - px, y0: sp.y - px, x1: sp.x + px, y1: sp.y + px * 0.8 }); }
  }
  if (G.lookAt && G.lookAt.p && G.started) { const sp = screenOf(G.lookAt.p, so2); if (sp.z < 1) AV.push({ x0: sp.x - 70, y0: sp.y - 80, x1: sp.x + 70, y1: sp.y + 50 }); }      /* what the story turns my eyes to */
  if (tw2) { const r = T.getBoundingClientRect(); if (r.height) AV.push({ x0: r.left, y0: r.top, x1: r.right, y1: r.bottom }); }
  placeJournal(dt, AV);
  /* glyphs hang over signs not yet read. Some need a changed body (when) or a sense come back (tier) */
  cues.length = 0;
  if (G.started && !G.ended && !G.vision) { const tier = sense(); for (const id in SIGNS) {
    const sg = SIGNS[id]; if (!sg.at || S.signs.includes(id) || (sg.place || 'out') != G.place || (sg.region && !sg.region.built) || (sg.tier && tier < sg.tier) || (sg.when && !sg.when(S.f))) continue;
    const p = val(sg.at, camera), d = Math.hypot(camera.position.x - p[0], camera.position.z - p[2]);
    cues.push({ id, p, glyph: sg.glyph, a: sg.far ? 0.85 : (S.f.sharp ? sm(46, 14, d) : sm(26, 9, d)) * 0.95, far: sg.far, d });      /* sharper senses see a sign from farther off */
  } }
  cues.sort((a, b) => a.d - b.d); showCues(cues, t);
  /* a glint on a thing just used */
  if (G.glint) { G.glint.a += dt; const g = G.glint; if (g.a > 0.6 || g.t.far) G.glint = null; else { const p = tp(g.t); shimmer(p[0], p[1] + 0.05, p[2], 1.2 * (1 - g.a / 0.6), 210); } }
  else if (G.nudge) { const g = G.nudge; g.a += dt; if (g.a > 2.6 || g.t.place != G.place) { G.nudge = null; shimmer(0, -99, 0, 0, 1); } else { const p = tp(g.t); shimmer(p[0], p[1] + 0.05, p[2], (RM ? 0.8 : 0.35 + 0.75 * Math.abs(Math.sin(g.a * 3.6))) * sm(2.6, 2.0, g.a), 260); } }      /* a hint's first step: the thing glints */
  else shimmer(0, -99, 0, 0, 1);
  /* the beds of sound, by how near their zone is */
  const on = G.started && !G.ended ? 1 : 0;
  for (const z in beds) { const k = on * (ZONES[z] ? (here().outdoor ? sm(70, 8, zoneDist(z, P.x, P.z)) : 0) : (G.place == z ? 1 : 0)); beds[z].forEach(([n, v, rate]) => emit('bed_' + z + '_' + n, n, null, v * k, 4, { rate, near: !ZONES[z] })); }
}
export const shownCues = () => cues.map(c => c.id);
/* the one warm light: the place's own, or the strongest a region asked for this frame */
export function warmLight(t, flick) {
  const pl = here(), l0 = pl.light0 || pl.light; let best = l0 ? l0(t, flick) : 0, bk = best / (1 + ((U.uFirePos.value.x - P.x) ** 2 + (U.uFirePos.value.z - P.z) ** 2) * 0.045);
  for (const l of lights) { const k = l[3] / (1 + ((l[0] - P.x) ** 2 + (l[2] - P.z) ** 2) * 0.045); if (k > bk) { bk = k; best = l[3] * flick; U.uFirePos.value.set(l[0], l[1], l[2]); } }
  lights.length = 0;
  /* the warm light never jumps when a fire catches or goes out: it may change only so fast (the flicker is slower than this) */
  const dt = clamp(t - (warmLight.t ?? t), 0, 0.1), mx = RM ? 99 : 4 * dt + 0.002; warmLight.t = t;
  U.uFire.value += clamp(best - U.uFire.value, -mx, mx);
}
/* for the play tests: what to do next, and where it is on the screen */
export function target() {
  const s = cur(); if (!s || G.ended) return null; const t = s.solve ? G.hint : THINGS[s.t];
  const kind = G.vision ? 'wait' : G.page ? 'choice' : G.doing || G.frozen ? 'wait' : s.solve ? 'solve' : s.look ? 'look' : s.still ? 'still' : s.hands ? 'hands' : s.auto != null ? 'wait' : s.near ? 'near' : 'tap';
  const o = { id: s.id, kind, name: (t && t.id) || s.t || null, label: s.label || '', place: G.place, teaching: !!(s.teach && !S.taught[s.id]), ch: S.ch };
  const where = (t, o) => { const p = tp(t); screenOf(p); o.x = so.x; o.y = so.y; o.front = so.z < 1; tmpV.set(p[0], p[1], p[2]).applyMatrix4(camera.matrixWorldInverse); o.side = tmpV.x < 0 ? -1 : 1; o.dist = Math.hypot(P.x - p[0], P.z - p[2]); o.far = !!t.far; return o; };
  if (t && t.place == G.place) where(t, o);
  if (s.solve) { o.ways = Object.keys(s.solve); o.uses = []; for (const k in THINGS) { const th = THINGS[k]; if (th.use && shown(th)) o.uses.push(where(th, { id: k, way: th.way || null, wx: tp(th)[0], wz: tp(th)[2] })); } }
  return o;
}
