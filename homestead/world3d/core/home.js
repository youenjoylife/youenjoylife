/* home: the shape of a visit (VISION.md). After "tap to begin", a few things float in a soft painted space: a bundle of
   kindling, a goat bell, a crock, a cup of stream water, and a leaf for "let the land choose". At most three paths and
   the leaf are shown at once. Choosing drops me straight into that path's place. Every path ends at the fire pit, with
   a card for trying it for real and a gentle close; what I learned stays on the land (the woodpile).
   Only "fire and wood" is open yet. The first visit ever starts with a short wake-up by the ring of stones. */
import { $, RM, QS, INSTANT } from './base.js';
import { S, G, HOME, save } from './state.js';
import { STEPS, goStep, api, sync } from './game.js';
import { P, stopWalk } from './player.js';
import { cam, refreshView } from './camera.js';
import { setMood } from '../world/sky.js';
import { write, hush } from '../ui/journal.js';
import { hideNeed } from '../ui/need.js';
import { HOME as SPOT, VIEW, look, pileShown } from '../regions/p_fire.js';
import { FX, FZ } from '../world/map.js';

G.home = HOME;
export const H = { mode: 'title', line: '', shown: [], chose: null, card: false };
const ink = 'stroke="#3A2817" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
/* hand-inked things, warm and a little uneven */
const ART = {
  fire: `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="104" rx="40" ry="7" fill="#3A2817" opacity=".18"/>
    <g ${ink}><path d="M22 86l74-30" fill="none" stroke-width="9" stroke="#7a5236"/><path d="M24 74l72 4" fill="none" stroke-width="8" stroke="#a87a50"/><path d="M28 94l70-46" fill="none" stroke-width="7" stroke="#8a6040"/>
    <path d="M30 60l66 32" fill="none" stroke-width="6" stroke="#c49a66"/><path d="M26 82l74-14" fill="none" stroke-width="5" stroke="#6a4a30"/></g>
    <path d="M52 56c3 8 3 30 0 40M62 54c3 9 3 32 0 42" fill="none" stroke="#c0673a" stroke-width="5" stroke-linecap="round"/>
    <g fill="none" ${ink} stroke-width="1.6"><path d="M22 86l74-30M24 74l72 4M28 94l70-46M30 60l66 32"/></g>
    <path d="M90 40c4-6 2-12-2-16 0 6-6 8-6 14 0 4 4 6 8 2z" fill="#ffcf6a" opacity=".85"/></svg>`,
  goats: `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="106" rx="30" ry="6" fill="#3A2817" opacity=".18"/>
    <path d="M40 22c6-12 34-12 40 0" fill="none" stroke="#9A4B2A" stroke-width="7" stroke-linecap="round"/>
    <path d="M44 34c0-8 32-8 32 0l6 50c-14 8-30 8-44 0z" fill="#c9a24a" ${ink}/><path d="M50 40c2 14 0 30-2 42" fill="none" stroke="#f4dc8a" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    <path d="M36 84c16 7 32 7 48 0" fill="none" ${ink}/><circle cx="60" cy="94" r="6" fill="#6a4a30" ${ink}/></svg>`,
  food: `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="106" rx="36" ry="7" fill="#3A2817" opacity=".18"/>
    <path d="M34 40c-8 20-8 44 4 62h44c12-18 12-42 4-62z" fill="#b98a62" ${ink}/><path d="M30 36c0-6 60-6 60 0v6c0 4-60 4-60 0z" fill="#8a6a4a" ${ink}/>
    <path d="M56 26c0-4 8-4 8 0v6h-8z" fill="#6a4a30" ${ink}/><path d="M38 60c14 4 30 4 44 0" fill="none" stroke="#e8d2a8" stroke-width="3" opacity=".7"/>
    <path d="M42 52c-3 14-2 30 3 42" fill="none" stroke="#e8cfa2" stroke-width="4" stroke-linecap="round" opacity=".6"/></svg>`,
  water: `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="104" rx="30" ry="6" fill="#3A2817" opacity=".18"/>
    <path d="M36 44l6 52c0 6 36 6 36 0l6-52z" fill="#9aa6a0" ${ink}/><ellipse cx="60" cy="44" rx="24" ry="7" fill="#6f9fb8" ${ink}/>
    <path d="M48 44c6-3 16-3 22 0" fill="none" stroke="#e8f4f4" stroke-width="2.4" stroke-linecap="round"/><path d="M84 58c12 0 12 22 0 22" fill="none" ${ink} stroke-width="3.2"/>
    <path d="M44 56c1 12 2 24 4 34" fill="none" stroke="#e4ece6" stroke-width="3.4" stroke-linecap="round" opacity=".6"/></svg>`,
  land: `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M30 86c6-32 30-54 64-58-4 34-26 58-64 58z" fill="#9aa65a" ${ink}/>
    <path d="M30 86c18-16 34-32 56-50M52 70l-2-14M64 58l-1-14M66 66l14 0M52 76l14 2" fill="none" ${ink} stroke-width="1.6"/>
    <path d="M20 40c10-4 18-2 24 4M16 56c8-2 14 0 18 4" fill="none" stroke="#F3E7CC" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></svg>`
};
const PATHS = [
  { id: 'fire', words: 'fire and wood', aria: 'A bundle of kindling: fire and wood', open: true },
  { id: 'goats', words: 'goats and milk', aria: 'A goat bell: goats and milk', quiet: 'The bell is quiet. Another day.' },
  { id: 'food', words: 'keeping food', aria: 'A stone crock: keeping food', quiet: 'The crock stays sealed. Another day.' },
  { id: 'water', words: 'water', aria: 'A cup of stream water: water', quiet: 'The water in the cup is still. Another day.' }
];
/* the light at home follows the clock where I am (?hour=N says otherwise, for the tests and the pictures) */
export function hourNow() { return QS.has('hour') ? +QS.get('hour') : new Date().getHours(); }
export function homeMood() { const h = hourNow(); return h < 5 || h >= 21 ? 'night' : h < 8 ? 'dawn' : h < 17 ? 'woods' : 'dusk'; }
const after = (ms, fn) => setTimeout(fn, INSTANT ? Math.min(ms, 150) : ms);

/* before the title is tapped: stand (or lie, the first time) just off the ring, in the light of the hour */
export function homeBoot() {
  if (!HOME) return;
  S.home = S.home || { visits: 0 };
  if (S.f.woke) { S.f.up = S.f.out = S.f.pit = 1; }
  S.held.R = S.held.L = S.held.T = null;
  P.x = SPOT.x; P.z = SPOT.z; P.h = Math.atan2(VIEW[0] - SPOT.x, VIEW[2] - SPOT.z); cam.yaw = P.h - Math.PI; cam.lp = -0.16; G.lookAt = look(VIEW);
  G.fpOn = false; G.fpBurn = null; G.fireWant = S.f.lit ? 0.35 : null; G.fireRate = 0; G.smokeX = 0;
  setMood(homeMood(), 0.01); refreshView(); sync();
}
/* the title was tapped */
export function homeBegin() {
  if (!HOME) return;
  S.home.visits = (S.home.visits || 0) + 1; save();
  if (S.f.woke) return openChoice();
  /* the first visit ever: a short wake-up on the ground by the ring of stones */
  H.mode = 'wake'; G.lying = true; api.wakeEyes(RM ? 1 : 6);
  after(1400, () => write(["I wake on the ground by a ring of old stones. Leaves move over me, and the sky moves behind them.",
    "One stone of the ring has an open hand cut into it, worn nearly smooth. I look at it longer than I mean to."], () => {
    api.rise(); S.f.up = S.f.out = S.f.pit = S.f.woke = 1; G.lying = false; G.levelT = 3; api.sfx('cloth_1', 0.2, 0.7); sync(); save();
    after(900, openChoice);
  }));
}

/* ---- the choice: things to tap, floating in a soft painted space */
const box = () => $('paths');
export function openChoice() {
  H.mode = 'choose'; H.line = ''; H.chose = null; G.frozen = true; stopWalk(); hideNeed(); hush(); $('label').classList.remove('on'); $('teach').classList.remove('on');
  const v = S.home.visits || 1, others = PATHS.filter(p => !p.open), skip = v % others.length;
  const list = [PATHS[0], ...others.filter((p, i) => i != skip)];          /* three paths, the two that are not yet turning with the visits */
  H.shown = list.map(p => p.id).concat('land');
  const el = box(), row = el.querySelector('.row');
  row.replaceChildren(); el.querySelector('.pline').textContent = '';
  list.forEach((p, i) => row.appendChild(thing(p.id, p.words, p.aria, i, () => pick(p))));
  const lb = el.querySelector('.land'); lb.replaceChildren(thing('land', 'let the land choose', 'A leaf on the wind: let the land choose', 3, surprise));
  el.style.display = 'flex'; void el.offsetWidth; el.classList.add('on');
}
function thing(id, words, aria, i, fn) {
  const b = document.createElement('button'); b.className = 'pth'; b.dataset.path = id; b.setAttribute('aria-label', aria); b.style.animationDelay = (-i * 1.7) + 's';
  b.innerHTML = ART[id] + '<span>' + words + '</span>';
  b.onclick = e => { e.stopPropagation(); if (H.mode != 'choose') return; b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); api.buzz(8); fn(b); };
  return b;
}
function say(line) { H.line = line; const p = box().querySelector('.pline'); p.classList.remove('on'); p.textContent = line; void p.offsetWidth; p.classList.add('on'); }
function pick(p, b) {
  if (!p.open) { say(p.quiet); api.sfx(p.id == 'goats' ? 'latch_1' : p.id == 'food' ? 'c_lid_1' : 'b_plop_1', 0.08, 1.2); const el = box().querySelector(`[data-path="${p.id}"]`); if (el) el.classList.add('hush'); return; }
  choose(p.id);
}
function surprise() { H.mode = 'land'; say('The wind turns the leaf over, and over, and lays it on the kindling.'); api.sfx('blow_1', 0.1, 1.2); after(1800, () => choose('fire')); }
function choose(id) {
  H.mode = 'path'; H.chose = id; api.sfx('wood_knock_1', 0.1, 1.4);
  const el = box(); el.classList.remove('on'); after(RM ? 300 : 1100, () => { el.style.display = 'none'; });
  G.frozen = false; startFire();
}

/* ---- the fire path begins at the ring, cold */
const CLEAN = ['laidT', 'laidW', 'laidS', 'lit', 'kit', 'gust', 'nest', 'heart', 'banked', 'out_', 'night', 'dawn', 'a_windGrass', 'a_windTree', 'f_wind_grass', 'f_wind_tree', 'f_woods_hard', 'fp_punky', 'fp_soft', 'fp_hard', 'fp_cade'];
function startFire() {
  CLEAN.forEach(k => { delete S.f[k]; }); S.held.R = S.held.L = S.held.T = null; api.drop(true);
  S.f.up = S.f.out = S.f.pit = S.f.woke = 1;
  G.fpOn = true; G.fpBurn = null; G.fireWant = null; G.fireRate = 0; G.fireGrow = 0; G.smokeX = 0; G.fireSnd = false; G.litAt = 0; G.ended = false;
  for (const k in S.taught) if (/^f_/.test(k)) delete S.taught[k];
  sync(); setMood(homeMood(), 4);
  after(RM ? 200 : 900, () => goStep(STEPS.findIndex(s => s.id == 'f_wonder')));
}

/* ---- take it outside: the card, then home */
G.homeCard = () => {
  H.mode = 'card'; H.card = true; hideNeed(); hush(); $('label').classList.remove('on');
  const c = $('outside'); c.style.display = 'flex'; void c.offsetWidth; c.classList.add('on');
};
function closeVisit() {
  const c = $('outside'); c.classList.remove('on'); after(RM ? 200 : 900, () => { c.style.display = 'none'; });
  H.mode = 'closing'; H.card = false;
  delete S.f.fp_cade; if (G.sitting) api.rise(); api.goTo(SPOT.x, SPOT.z, () => { P.h = Math.atan2(VIEW[0] - P.x, VIEW[2] - P.z); G.lookAt = look(VIEW); }); G.fpOn = false; G.fpBurn = null; G.fireWant = 0.35; G.fireRate = 0.25; G.smokeX = 0;
  const first = !S.f.woodpile; S.f.woodpile = 1; S.home.fire = (S.home.fire || 0) + 1; sync(); save();
  write([first ? "By the logs, the wood is stacked now, by kind. Heavy rounds at the bottom, pine split for starting, a bundle of kindling on top. The rotten piece is set apart, for the beetles."
    : "The woodpile is where I left it, by kind. I add what I learned to it.",
    "The fire is low and red. It will keep without me."], () => after(1200, rest));
}
function rest() { hush(); H.mode = 'rest'; const r = $('rest'); r.style.display = 'flex'; void r.offsetWidth; r.classList.add('on'); }
export const homeState = () => ({ mode: H.mode, line: H.line, shown: H.shown.slice(), chose: H.chose, card: H.card, woodpile: !!S.f.woodpile, visits: S.home ? S.home.visits : 0,
  pile: pileShown() });

if (HOME) {
  $('outback').onclick = e => { e.stopPropagation(); closeVisit(); };
  $('restmore').onclick = e => { e.stopPropagation(); const r = $('rest'); r.classList.remove('on'); after(RM ? 200 : 700, () => { r.style.display = 'none'; openChoice(); }); };
}
