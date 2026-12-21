/* audio: the sound of the place. Recorded one-shots and loops (see CREDITS.md) and a few voices made live (a low pad, the
   chime of a sign learned, a far owl, a ringing in the ears, the low memory of something ending, a goat's bell).
   Every source in the world has a position: it is heard from where it is, turns as I turn, fades and dulls with
   distance. Indoors the outside world is muffled and the room answers with a small reverb. My own body is heard close:
   footsteps by the ground under them, breathing that follows how I am, and a heartbeat under the fearful night (feel()).
     world bus : positioned sources under the sky  -> a lowpass that closes indoors -> master
     near bus  : my own hands and feet, and sources inside a room               -> master, and a send to the reverb
   Starts on the first touch, plays through a phone's silent switch, wakes again on the next touch if the phone put it
   to sleep, and remembers the mute button. */
import { $, clamp } from '../core/base.js';

const SND = { ctx: null, buf: {}, pending: {}, master: null, on: true, loops: {}, want: new Set(), hrtf: true, room: 0 };
try { SND.on = localStorage.getItem('homestead.world3d.mute') != '1'; } catch (e) {}
$('mute').classList.toggle('off', !SND.on);
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---- loading: a region lists what it plays at once; the rest is fetched when its place is entered */
export function sounds(names) { names.forEach(n => { if (SND.want.has(n)) return; SND.want.add(n); if (SND.ctx) fetchOne(n); }); }
export const preload = sounds;
function fetchOne(n) {
  if (SND.buf[n] || SND.pending[n]) return; SND.pending[n] = 1;
  fetch('snd/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => new Promise((ok, no) => SND.ctx.decodeAudioData(a, ok, no)))
    .then(b => { SND.buf[n] = b; for (const id in SND.loops) if (SND.loops[id].n == n && !SND.loops[id].src) startLoop(id); }).catch(() => {});
}

/* ---- waking: phones play through the ringer switch, and only from inside a real tap */
function silentWav() {
  const n = 800, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
export function soundWake() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  if (!SND.tag) { try { SND.tag = new Audio(silentWav()); SND.tag.loop = true; SND.tag.setAttribute('playsinline', ''); } catch (e) {} }
  try { const p = SND.tag && SND.tag.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  const c = SND.ctx; if (!c) return;
  if (c.state !== 'running') { try { const r = c.resume(); if (r && r.then) r.then(relevel).catch(() => {}); } catch (e) {} }
  try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (e) {}
}
/* after a wake, every loop is started if it never got to, and set back to its level */
function relevel() { for (const id in SND.loops) { if (!SND.loops[id].src) startLoop(id); else loopVol(id, SND.loops[id].v, 1); } }
['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, () => { if (SND.ctx && (SND.ctx.state !== 'running' || !SND.woke)) { SND.woke = true; soundWake(); } }, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => {
  if (!SND.ctx) return;
  if (document.hidden) { SND.ctx.suspend().catch(() => {}); try { if (SND.tag) SND.tag.pause(); } catch (e) {} }
  else { SND.woke = false; SND.ctx.resume().then(relevel).catch(() => {}); try { const p = SND.tag && SND.tag.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }   /* if the phone refuses here, the next touch wakes it */
});
export const audioState = () => SND.ctx ? SND.ctx.state : 'none';

/* ---- the graph */
function impulse(c, secs, decay) {      /* a small room, made from fading noise */
  const n = Math.floor(c.sampleRate * secs), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const x = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); lp += (x - lp) * 0.35; d[i] = lp; } }
  return b;
}
export function soundStart(opt = {}) {
  if (SND.ctx) return soundWake();
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = SND.ctx = new AC(); SND.hrtf = opt.hrtf !== false;
    SND.master = c.createGain(); SND.master.gain.value = SND.on ? 0.9 : 0;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; SND.master.connect(comp); comp.connect(c.destination);
    SND.world = c.createGain(); SND.muffle = c.createBiquadFilter(); SND.muffle.type = 'lowpass'; SND.muffle.frequency.value = 18000; SND.world.connect(SND.muffle); SND.muffle.connect(SND.master);
    SND.near = c.createGain(); SND.near.connect(SND.master);
    SND.verb = c.createConvolver(); SND.verb.buffer = impulse(c, 1.1, 2.6); SND.wet = c.createGain(); SND.wet.gain.value = 0.05; SND.near.connect(SND.wet); SND.wet.connect(SND.verb); SND.verb.connect(SND.master);
    SND.airWet = c.createGain(); SND.airWet.gain.value = 0.05; SND.world.connect(SND.airWet); SND.airWet.connect(SND.verb);
    soundWake(); setRoom(SND.room, 0.01, SND.roomKind);
    SND.want.forEach(fetchOne);
  } catch (e) { SND.ctx = null; }
  invite();
  try { if (window.__w3d && !('sound' in window.__w3d)) Object.defineProperty(window.__w3d, 'sound', { get: bodyState }); } catch (e) {}          /* for the play tests */
}
/* once, at the very start: a quiet word that the place is best heard with headphones. It comes, stays a moment, and goes */
function invite() {
  try { if (localStorage.getItem('homestead.world3d.phones')) return; localStorage.setItem('homestead.world3d.phones', '1'); } catch (e) {}
  try { const d = document.createElement('div'); d.id = 'phones'; d.setAttribute('aria-live', 'polite');
    d.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" style="vertical-align:-3px;margin-right:8px"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/></svg>best with headphones';
    d.style.cssText = 'position:fixed;left:50%;top:calc(max(14px, env(safe-area-inset-top)) + 46px);transform:translateX(-50%);z-index:3;pointer-events:none;font:17px "Patrick Hand",cursive;letter-spacing:.02em;color:rgba(251,244,226,.82);text-shadow:0 1px 6px rgba(0,0,0,.45);opacity:0;transition:opacity 1.6s ease;white-space:nowrap';
    document.body.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => { d.style.opacity = '1'; }));
    setTimeout(() => { d.style.opacity = '0'; }, 4200); setTimeout(() => d.remove(), 6200); } catch (e) {}
}
/* 0 under the sky, 1 in a room: the outside is muffled and the room answers. kind 'cave': a long stone answer. */
export function setRoom(k, sec = 1.2, kind) {
  SND.room = k; SND.roomKind = kind; const c = SND.ctx; if (!c) return; const t = c.currentTime, cave = k && kind == 'cave';
  try {
    if (cave && !SND.caveVerb) { SND.caveVerb = c.createConvolver(); SND.caveVerb.buffer = impulse(c, 3.2, 1.7); SND.caveWet = c.createGain(); SND.caveWet.gain.value = 0; SND.near.connect(SND.caveWet); SND.caveWet.connect(SND.caveVerb); SND.caveVerb.connect(SND.master); }
    SND.muffle.frequency.setTargetAtTime(k ? (cave ? 300 : 520) : 18000, t, sec / 3); SND.world.gain.setTargetAtTime(k ? (cave ? 0.3 : 0.55) : 1, t, sec / 3);
    SND.wet.gain.setTargetAtTime(k ? (cave ? 0.1 : 0.32) : 0.05, t, sec / 3); if (SND.caveWet) SND.caveWet.gain.setTargetAtTime(cave ? 0.42 : 0, t, sec / 3);
  } catch (e) {}
}
/* where my ears are, and which way they face. Call every frame. */
const ear = [0, 0, 0];
export function listen(x, y, z, fx, fy, fz) {
  ear[0] = x; ear[1] = y; ear[2] = z; const c = SND.ctx; if (!c) return; const L = c.listener;
  try {
    if (L.positionX) { L.positionX.value = x; L.positionY.value = y; L.positionZ.value = z; L.forwardX.value = fx; L.forwardY.value = fy; L.forwardZ.value = fz; L.upX.value = 0; L.upY.value = 1; L.upZ.value = 0; }
    else { L.setPosition(x, y, z); L.setOrientation(fx, fy, fz, 0, 1, 0); }
  } catch (e) {}
  /* far things lose their brightness */
  for (const id in SND.loops) { const l = SND.loops[id]; if (!l.tone || !l.pos) continue; const d = Math.hypot(l.pos[0] - x, l.pos[1] - y, l.pos[2] - z), f = clamp(11000 / (1 + d * d / (l.ref * l.ref * 14)), 700, 11000); if (Math.abs(f - l.f) > l.f * 0.08) { l.f = f; try { l.tone.frequency.setTargetAtTime(f, c.currentTime, 0.2); } catch (e) {} } }
  if (c.state != 'running') return;
  const t = c.currentTime;
  /* the wind that is everywhere comes from somewhere: a slow-turning quarter of the sky, heard against which way I face */
  const wa = t * 0.045 + 0.9 * Math.sin(t * 0.11), fl = Math.hypot(fx, fz) || 1, pan = clamp((Math.cos(wa) * -fz + Math.sin(wa) * fx) / fl, -1, 1) * 0.65;
  if (t > (SND.windT || 0)) { SND.windT = t + 0.25; SND.windPan = pan; for (const id in SND.loops) { const l = SND.loops[id]; if (l.sp) try { l.sp.pan.setTargetAtTime(pan, t, 0.8); } catch (e) {} } }
  /* fires crackle where they are: small dry pops over the loop, more when the fire is high */
  for (const id in SND.loops) { const l = SND.loops[id]; if (l.n != 'loop_fire_1' || !l.pos || l.v < 0.03) continue; const d = Math.hypot(l.pos[0] - x, l.pos[2] - z); if (d > 18) continue;
    if (!l.pop || t > l.pop) { l.pop = t + rnd(0.12, 0.9) / Math.min(1.4, l.v + 0.4); if (l.pop - t < 0.5 || Math.random() < 0.5) crackle(l.pos, l.v, l.ref); } }
  bodyTick(t);
}
/* one pop of a fire: a tiny bright click and a warm tick under it, from where the fire is */
function crackle(pos, v, ref) {
  const c = SND.ctx;
  try { const p = panner([pos[0] + rnd(-0.3, 0.3), pos[1] + rnd(0, 0.3), pos[2] + rnd(-0.3, 0.3)], ref || 2.4, false), t = c.currentTime + 0.01, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), hz = rnd(1800, 4200);
    s.buffer = noiseBuf(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = 2.5; const a = 0.06 * Math.min(1, v) * rnd(0.4, 1.2), len = rnd(0.008, 0.03);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + len + 0.03); s.connect(f); f.connect(g); g.connect(p); p.connect(SND.world); s.start(t, Math.random() * 1.8); s.stop(t + 0.1);
    SND.crackN = (SND.crackN || 0) + 1; } catch (e) {}
}
function panner(pos, ref = 3, hrtf) {
  const c = SND.ctx, p = c.createPanner(); p.panningModel = hrtf && SND.hrtf ? 'HRTF' : 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = ref; p.rolloffFactor = 1.15; p.maxDistance = 400;
  place(p, pos); return p;
}
function place(p, pos) { try { if (p.positionX) { p.positionX.value = pos[0]; p.positionY.value = pos[1]; p.positionZ.value = pos[2]; } else p.setPosition(pos[0], pos[1], pos[2]); } catch (e) {} }

/* ---- one-shots. Each is played a little differently every time, so nothing repeats like a machine. */
function shot(n, v, rate, delay, pos, o) {
  const c = SND.ctx; if (!c) return; const b = SND.buf[n]; if (!b) { if (!SND.want.has(n)) sounds([n]); return; }
  try {
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate * rnd(0.965, 1.035); g.gain.value = v * rnd(0.88, 1.1); s.connect(g);
    const bus = o && o.near ? SND.near : SND.world;
    if (pos) { const p = panner(pos, (o && o.ref) || 3, false); g.connect(p); if (pos[1] !== undefined && o && o.dull) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.dull; p.connect(f); f.connect(bus); } else p.connect(bus); }
    else g.connect(SND.near);
    s.start(c.currentTime + delay);
  } catch (e) {}
}
/* in my hands or under my feet. A step the walker asks for while I am walking is heard as a footstep: see below */
export function sfx(n, v = 0.3, rate = 1, delay = 0) { if (FOOT.test(n) && footstep()) return; shot(n, v, rate, delay, null); }

/* ---- my own body, close: footsteps by what is underfoot, my breathing, and under the fearful night my heart.
   A region hands feel() a function that says how I am: { on, moving, bare, kind, sit, lie, mind (seconds since the
   loud mind spoke), dark, fear }. The walker's own step sounds come through sfx(); while I am walking they are taken
   as the beat of a step and replaced here by the ground's own layers, a little different every time. */
const FOOT = /^(step_|mud_1$|splash_1$|crumble_1$)/, BODY = { probe: null, at: -1, side: 0, log: [], kinds: {}, br: 0, ht: 0, mode: '' };
export function feel(fn) { BODY.probe = fn; }
const state = () => { try { return BODY.probe ? BODY.probe() : null; } catch (e) { return null; } };
const rn = k => 1 + (Math.random() * k | 0);
/* each ground: [file, volume, rate] layers; a number for the file is a soft brush of noise at that band (Hz) */
const GROUND = {
  grass: () => [['step_grass_' + rn(4), 0.2, 1], [2600, 0.012, 0.09]],
  dirt: () => [['step_dirt_' + rn(5), 0.16, 1]],
  leaf: () => [['step_grass_' + rn(4), 0.14, 0.8], ['crumble_1', 0.05, 1.9], ['step_dirt_' + rn(5), 0.05, 0.8]],
  stone: () => [['step_stone_' + rn(3), 0.13, 1]],
  wood: () => [['step_wood_' + rn(3), 0.14, 1]],
  water: () => [['splash_1', 0.07, 1.4], ['mud_1', 0.13, 1.6], [900, 0.02, 0.22]],
  mud: () => [['mud_1', 0.24, 1]],
  cob: () => [['step_dirt_' + rn(5), 0.13, 0.76]],
  scree: () => [['step_stone_' + rn(3), 0.12, 0.88], ['crumble_1', 0.05, 1.6]],
  cave: () => [['step_stone_' + rn(3), 0.11, 0.8], ['crumble_1', 0.02, 2.3]]
};
function footstep() {
  const s = state(); if (!s || !s.moving) return false;
  const now = performance.now() / 1000; if (now - BODY.at < 0.14) return true;          /* the second layer of the same step: already heard */
  BODY.at = now; const cave = SND.room && SND.roomKind == 'cave';
  const kind = cave && s.kind != 'water' ? 'cave' : GROUND[s.kind] ? s.kind : 'grass';
  if (s.quiet && (kind == 'grass' || kind == 'leaf')) return true;
  const layers = GROUND[kind](), bare = !!s.bare && kind != 'water' && kind != 'mud';
  BODY.side ^= 1; const pan = (BODY.side ? 0.1 : -0.1) * rnd(0.6, 1.2), late = rnd(0, 0.035);          /* left, right, never quite on the beat */
  for (const [n, v, r] of layers) {
    if (typeof n == 'number') brush(n, v * (bare ? 0.6 : 1), r, late, pan);
    else footShot(n, v * (bare ? 0.55 : 1), r * (bare ? 0.86 : 1) * rnd(0.94, 1.06), late + (n == 'crumble_1' ? 0.03 : 0), bare ? 1500 : kind == 'cave' ? 2600 : 0, pan);
  }
  BODY.log.push(kind + ':' + layers.filter(l => typeof l[0] == 'string').map(l => l[0].replace(/_\d+$/, '')).join('+') + (bare ? ':bare' : '')); if (BODY.log.length > 24) BODY.log.shift();
  BODY.kinds[kind] = (BODY.kinds[kind] || 0) + 1;
  return true;
}
function footShot(n, v, rate, delay, lp, pan) {
  const c = SND.ctx; if (!c) return; const b = SND.buf[n]; if (!b) { if (!SND.want.has(n)) sounds([n]); return; }
  try { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v * rnd(0.85, 1.1); s.connect(g); let o = g;
    if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); o = f; }
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; o.connect(p); o = p; }
    o.connect(SND.near); s.start(c.currentTime + delay); } catch (e) {}
}
/* a soft brush of air or water: a short breath of noise through a band */
function noiseBuf() {
  const c = SND.ctx; if (SND.noise) return SND.noise; const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let p = 0;
  for (let i = 0; i < n; i++) { p = p * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = p * 1.6; }
  for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[n - 2000 + i] * (1 - k); }
  return SND.noise = b;
}
function brush(hz, v, len, delay, pan) {
  const c = SND.ctx; if (!c) return;
  try { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + delay; s.buffer = noiseBuf(); f.type = 'bandpass'; f.frequency.value = hz * rnd(0.85, 1.15); f.Q.value = 0.9;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * 0.3); g.gain.linearRampToValueAtTime(0, t + len); s.connect(f); f.connect(g); let o = g;
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); o = p; }
    o.connect(SND.near); s.start(t, Math.random() * 1.5); s.stop(t + len + 0.05); } catch (e) {}
}
/* breathing: noise through a band that opens on the breath in and closes on the breath out, very quiet, by my ears.
   calm: slow and even. quick: shorter and shallower (the loud mind, the dark). deep: slow and long (sitting by the fire) */
const BREATH = { calm: [4.6, 1.5, 2.1, 0.03, 1], walk: [3.3, 1.1, 1.6, 0.026, 1.1], quick: [2.3, 0.7, 1.0, 0.022, 1.2], deep: [6.8, 2.4, 3.4, 0.04, 0.8], sleep: [6.2, 2.2, 3.2, 0.018, 0.7] };
function breathe(mode, t) {
  const c = SND.ctx, [per, tin, tout, v, hz] = BREATH[mode], k = rnd(0.9, 1.1);
  try { if (!SND.breath) { const s = c.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; const f = SND.breathF = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.value = 900;
      const g = SND.breath = c.createGain(); g.gain.value = 0; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; s.connect(f); f.connect(g); g.connect(lp); lp.connect(SND.near); s.start(); }
    const g = SND.breath.gain, f = SND.breathF.frequency, a = t + 0.05, b = a + tin * k, e = b + 0.25 + tout * k;
    g.cancelScheduledValues(a); g.setValueAtTime(0.0001, a); g.linearRampToValueAtTime(v * 0.8 * rnd(0.85, 1.1), b); g.linearRampToValueAtTime(v * 0.35, b + 0.2); g.linearRampToValueAtTime(v, b + 0.45); g.linearRampToValueAtTime(0.0001, e);
    f.cancelScheduledValues(a); f.setValueAtTime(1250 * hz, a); f.linearRampToValueAtTime(1500 * hz, b); f.linearRampToValueAtTime(720 * hz, b + 0.3); f.linearRampToValueAtTime(560 * hz, e);
  } catch (e) {}
  return per * k;
}
/* the heart, felt more than heard: lub, dub, low and soft, pitched where a phone can still carry it */
function thump(t, v) {
  const c = SND.ctx;
  try { [[0, 1], [0.24, 0.62]].forEach(([at, a]) => { const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(), s = t + at; f.type = 'lowpass'; f.frequency.value = 240;
    o.type = 'sine'; o.frequency.setValueAtTime(92, s); o.frequency.exponentialRampToValueAtTime(58, s + 0.14); o2.type = 'triangle'; o2.frequency.setValueAtTime(140, s); o2.frequency.exponentialRampToValueAtTime(90, s + 0.1);
    g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v * a, s + 0.018); g.gain.setTargetAtTime(0, s + 0.04, 0.05); o.connect(g); o2.connect(f); f.connect(g); g.connect(SND.near); o.start(s); o2.start(s); o.stop(s + 0.4); o2.stop(s + 0.4); }); } catch (e) {}
}
function bodyTick(t) {
  const s = state(); if (!s || !s.on) { BODY.mode = ''; return; }
  const mode = s.lie ? 'sleep' : s.sit && !s.fear ? 'deep' : s.mind < 7 || s.fear || s.dark && !s.sit ? 'quick' : s.moving ? 'walk' : 'calm'; BODY.mode = mode;
  if (t >= BODY.br) BODY.br = t + breathe(mode, t);
  if (s.fear && !s.lie) { if (t >= BODY.ht) { BODY.ht = t + rnd(0.74, 0.8); thump(t + 0.05, 0.09); } BODY.heart = 1; } else BODY.heart = 0;
}
export const bodyState = () => ({ mode: BODY.mode, heart: BODY.heart, feet: BODY.log.slice(), kinds: Object.assign({}, BODY.kinds), wind: SND.windPan || 0, crackles: SND.crackN || 0, state: audioState() });
/* what a touched thing sounds like, by what it is made of: wood stone cloth water leaf clay (and the bare ground) */
const TAPS = { wood: [['wood_knock_1', 0.8, 1.3], ['step_wood_2', 0.9, 1.15]], stone: [['step_stone_2', 1, 1.2], ['arc_stone_1', 0.6, 1.25], ['step_stone_3', 1, 1.1]], cloth: [['cloth_1', 0.6, 1.55], ['cloth_1', 0.55, 1.8]],
  water: [['splash_1', 0.45, 1.6], ['splash_1', 0.4, 1.85]], leaf: [['step_grass_2', 0.9, 1.35], ['step_grass_4', 0.9, 1.5]], clay: [['mud_1', 0.8, 1.4], ['step_dirt_3', 0.9, 0.8]], ground: [['step_dirt_2', 0.5, 1.5], ['step_grass_1', 0.5, 1.6]] };
let tapN = 0;
sounds([].concat(...Object.values(TAPS)).map(a => a[0]));
export function tapSound(mat = 'cloth', v = 1) { const l = TAPS[mat] || TAPS.cloth, a = l[tapN++ % l.length]; shot(a[0], 0.2 * a[1] * v, a[2], 0, null); return a[0]; }
/* somewhere in the world: pos [x,y,z]; o: ref (how near it is at full strength), near (inside a room), dull (a lowpass, Hz) */
export function sfxAt(n, pos, v = 0.3, rate = 1, delay = 0, o) { shot(n, v, rate, delay, pos, o); }

/* ---- loops. A loop with a position is an emitter; call again to change its level or move it. */
function startLoop(id) {
  const c = SND.ctx, L = SND.loops[id]; if (!c || !L || L.src) return; const b = SND.buf[L.n]; if (!b) { sounds([L.n]); return; }
  try {
    L.src = c.createBufferSource(); L.src.buffer = b; L.src.loop = true; L.src.playbackRate.value = L.rate || 1; L.gain = c.createGain(); L.gain.gain.value = 0; L.src.connect(L.gain);
    const bus = L.near ? SND.near : SND.world;
    if (L.pos) { L.pan = panner(L.pos, L.ref, true); L.tone = c.createBiquadFilter(); L.tone.type = 'lowpass'; L.tone.frequency.value = L.f = 11000; L.gain.connect(L.tone);
      if (L.n == 'loop_fire_1') { const w = c.createBiquadFilter(); w.type = 'lowshelf'; w.frequency.value = 280; w.gain.value = 5; L.tone.connect(w); w.connect(L.pan); }          /* a fire sounds warm */
      else L.tone.connect(L.pan); L.pan.connect(bus); }
    else if (L.n == 'loop_wind_1' && c.createStereoPanner) { L.sp = c.createStereoPanner(); L.sp.pan.value = SND.windPan || 0; L.gain.connect(L.sp); L.sp.connect(bus); }          /* the wind all round me still comes from one side */
    else L.gain.connect(bus);
    L.src.start(0, Math.random() * b.duration); loopVol(id, L.v, L.sec || 2.5);
  } catch (e) {}
}
function loopVol(id, v, sec) { const L = SND.loops[id]; if (L && L.gain) try { L.gain.gain.setTargetAtTime(v, SND.ctx.currentTime, sec / 3); } catch (e) {} }
/* a bed with no place: all round me */
export function loop(n, v, sec = 2) { emit(n, n, null, v, sec); }
/* a source with a place. id names it; n is the file. o: ref, rate, near */
export function emit(id, n, pos, v, sec = 2, o = {}) {
  let L = SND.loops[id];
  if (!L) { if (v <= 0) return; L = SND.loops[id] = { n, v, sec, pos: pos ? pos.slice() : null, ref: o.ref || 3, rate: o.rate, near: o.near }; startLoop(id); return; }
  if (pos && L.pos && (pos[0] != L.pos[0] || pos[1] != L.pos[1] || pos[2] != L.pos[2])) { L.pos = pos.slice(); if (L.pan) place(L.pan, pos); }
  if (Math.abs(v - L.v) > 0.004 || (v == 0 && L.v != 0)) { L.v = v; if (L.gain) loopVol(id, v, sec); else startLoop(id); }
}

/* ---- voices made live */
/* a low hum by a cairn: two quiet sines, heard from where the cairn is */
export function humTo(v, pos) {
  const c = SND.ctx; if (!c) return;
  try {
    if (!SND.hum) { if (v <= 0) return; const g = c.createGain(); g.gain.value = 0; SND.humPan = panner(pos || [0, 0, 0], 2.5, true); g.connect(SND.humPan); SND.humPan.connect(SND.world); [98, 147.2].forEach((f, i) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; const og = c.createGain(); og.gain.value = i ? 0.5 : 1; o.connect(og); og.connect(g); o.start(); }); SND.hum = g; SND.humV = -1; }
    if (pos) place(SND.humPan, pos);
    if (Math.abs(v - SND.humV) > 0.003) { SND.humV = v; SND.hum.gain.setTargetAtTime(v, c.currentTime, 0.5); }
  } catch (e) {}
}
/* the pad: a few very low, slowly beating tones behind a closed filter. It is silent until something asks, swells, and goes. */
function padMake() {
  const c = SND.ctx, g = SND.pad = c.createGain(); g.gain.value = 0; const f = SND.padF = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320; f.Q.value = 0.7; f.connect(g); g.connect(SND.master); g.connect(SND.wet);
  [[73.42, 'sine', 1], [110.3, 'sine', 0.7], [146.5, 'triangle', 0.32], [220.9, 'sine', 0.2], [329.2, 'sine', 0.09]].forEach(([hz, type, a], i) => {
    const o = c.createOscillator(); o.type = type; o.frequency.value = hz; const og = c.createGain(); og.gain.value = a; o.connect(og); og.connect(f); o.start();
    const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.05 + i * 0.031; lg.gain.value = a * 0.45; l.connect(lg); lg.connect(og.gain); l.start();      /* each tone breathes at its own pace */
  });
}
/* a swell for a moment of mystery: up over `rise` seconds, held, and away */
export function swell(peak = 0.05, hold = 5, rise = 2.5) {
  const c = SND.ctx; if (!c) return;
  try { if (!SND.pad) padMake(); const t = c.currentTime, g = SND.pad.gain; g.cancelScheduledValues(t); g.setTargetAtTime(peak, t, rise / 3); g.setTargetAtTime(0, t + rise + hold, 2.2);
    SND.padF.frequency.cancelScheduledValues(t); SND.padF.frequency.setTargetAtTime(620, t, rise / 2); SND.padF.frequency.setTargetAtTime(300, t + rise + hold, 2.5); } catch (e) {}
}
/* a sign is learned: three soft partials, like a small bowl struck once */
export function chime(v = 0.055) {
  const c = SND.ctx; if (!c) return;
  try { const t = c.currentTime + 0.02, base = 659.3 * rnd(0.99, 1.01);
    [[1, 1, 2.4], [2.004, 0.42, 1.7], [2.99, 0.2, 1.1], [1.5, 0.3, 2.0]].forEach(([m, a, d], i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = base * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.012 + i * 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(SND.near); o.start(t); o.stop(t + d + 0.1); });
  } catch (e) {}
}
/* ---- the land's own voices (STORY.md 20). All of them are very quiet, and none of them is ever sharp. */
/* a held tone under the wind: three soft sines a fifth and an octave apart, each breathing at its own slow pace, behind a
   closed filter. Set its level every frame or so; it eases there. It is meant to be felt more than heard. */
export function held(v) {
  const c = SND.ctx; if (!c) return;
  try {
    if (!SND.held) { if (v <= 0) return; const g = SND.held = c.createGain(); g.gain.value = 0; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.Q.value = 0.5; f.connect(g); g.connect(SND.master); g.connect(SND.airWet);
      [[146.83, 1], [220.4, 0.6], [293.9, 0.32], [440.6, 0.07]].forEach(([hz, a], i) => { const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = hz; og.gain.value = a; o.connect(og); og.connect(f); o.start();
        const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.037 + i * 0.023; lg.gain.value = a * 0.5; l.connect(lg); lg.connect(og.gain); l.start(); });
      SND.heldV = 0; }
    if (Math.abs(v - SND.heldV) > 0.0006) { SND.heldV = v; SND.held.gain.setTargetAtTime(v, c.currentTime, 1.4); }
  } catch (e) {}
}
/* a chime that is almost a bird: two or three quick notes that slide like a song and then ring on like a small bowl.
   From where it is, if pos is given. */
export function birdChime(pos, v = 0.035) {
  const c = SND.ctx; if (!c) return;
  try { const out = c.createGain(); out.gain.value = 1; if (pos) { const p = panner(pos, 6, false); out.connect(p); p.connect(SND.world); } else out.connect(SND.near);
    const t0 = c.currentTime + 0.03, base = 1568 * rnd(0.97, 1.05), n = Math.random() < 0.5 ? 2 : 3, up = Math.random() < 0.5;
    for (let i = 0; i < n; i++) { const t = t0 + i * rnd(0.11, 0.16), hz = base * (up ? [1, 1.26, 1.5][i] : [1.5, 1.19, 1][i]), o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain();
      o.type = 'sine'; o2.type = 'sine'; o.frequency.setValueAtTime(hz * 0.94, t); o.frequency.exponentialRampToValueAtTime(hz, t + 0.05); o2.frequency.value = hz * 2.76; g2.gain.value = 0.12;
      const d = i == n - 1 ? 1.6 : 0.5; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * (i == n - 1 ? 1 : 0.7), t + 0.012); g.gain.setTargetAtTime(0, t + 0.04, d / 4);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(out); o.start(t); o2.start(t); o.stop(t + d + 0.5); o2.stop(t + d + 0.5); }
  } catch (e) {}
}
/* the land's low warm hum when something is right: a fire catching, a thing worked out. It rises slowly, holds, and goes */
export function warmHum(v = 0.05, hold = 1.6) {
  const c = SND.ctx; if (!c) return;
  try { const t = c.currentTime + 0.02, g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.9); g.gain.setTargetAtTime(0, t + 0.9 + hold, 0.9);
    f.connect(g); g.connect(SND.master); g.connect(SND.wet);
    [[110, 1], [164.8, 0.5], [220.3, 0.28], [329.9, 0.08]].forEach(([hz, a]) => { const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = hz * rnd(0.998, 1.002); og.gain.value = a; o.connect(og); og.connect(f); o.start(t); o.stop(t + hold + 6); });
  } catch (e) {}
}
/* an owl, far off: two short soft notes and a longer one, falling a little */
export function owl(pos, v = 0.16) {
  const c = SND.ctx; if (!c) return;
  try { const p = panner(pos, 14, false), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; p.connect(f); f.connect(SND.world); const t0 = c.currentTime + 0.05, hz = 372 * rnd(0.96, 1.04);
    [[0, 0.22], [0.36, 0.2], [0.78, 0.62]].forEach(([at, len]) => { const o = c.createOscillator(), g = c.createGain(), t = t0 + at; o.type = 'sine'; o.frequency.setValueAtTime(hz * 1.04, t); o.frequency.exponentialRampToValueAtTime(hz * 0.9, t + len);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.06); g.gain.setTargetAtTime(0, t + len * 0.55, len * 0.22); o.connect(g); g.connect(p); o.start(t); o.stop(t + len + 0.6); });
  } catch (e) {}
}

/* the ringing in my ears after whatever happened: two very high, very quiet tones that beat against each other.
   Set its level; it eases there over `sec` seconds. Zero lets it go. */
export function ringing(v, sec = 4) {
  const c = SND.ctx; if (!c) return;
  try {
    if (!SND.ring) { if (v <= 0) return; const g = SND.ring = c.createGain(); g.gain.value = 0; g.connect(SND.master); [[5720, 1], [5731, 0.8], [8410, 0.22]].forEach(([hz, a]) => { const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = hz; og.gain.value = a; o.connect(og); og.connect(g); o.start(); }); SND.ringV = -1; }
    if (Math.abs(v - SND.ringV) > 0.0004) { SND.ringV = v; SND.ring.gain.setTargetAtTime(v, c.currentTime, sec / 3); }
  } catch (e) {}
}
/* the far end of something very large, heard as a memory: slow low noise and a tone almost too deep to hear, rising,
   held, and gone. Keep peak under 0.5. */
export function memory(peak = 0.3, hold = 5, rise = 2) {
  const c = SND.ctx; if (!c) return;
  try {
    if (!SND.mem) {
      const n = c.sampleRate * 4, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let x = 0;
      for (let i = 0; i < n; i++) { x = (x + (Math.random() * 2 - 1) * 0.03) / 1.012; d[i] = x * 3.2; }
      for (let i = 0; i < 2400; i++) { const k = i / 2400; d[i] = d[i] * k + d[n - 2400 + i] * (1 - k); }                 /* so the loop does not click */
      const src = c.createBufferSource(); src.buffer = b; src.loop = true; src.loopEnd = (n - 2400) / c.sampleRate;
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 110; f.Q.value = 0.9; const g = SND.mem = c.createGain(); g.gain.value = 0;
      src.connect(f); f.connect(g); g.connect(SND.master); g.connect(SND.wet); src.start();
      const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = 41; og.gain.value = 0.5; o.connect(og); og.connect(g); o.start();
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.13; lg.gain.value = 9; l.connect(lg); lg.connect(o.frequency); l.start();
    }
    const t = c.currentTime, g = SND.mem.gain; g.cancelScheduledValues(t); g.setTargetAtTime(peak, t, rise / 3); g.setTargetAtTime(0, t + rise + hold, 2.6);
  } catch (e) {}
}
/* a small bell on an animal's neck: a dull struck note with a few partials that do not agree, heard from where it is */
export function bell(pos, v = 0.2, hz = 1040) {
  const c = SND.ctx; if (!c) return;
  try { const p = panner(pos, 5, false); p.connect(SND.world); const t = c.currentTime + 0.02, base = hz * rnd(0.985, 1.015);
    [[1, 1, 0.7], [2.42, 0.5, 0.42], [3.86, 0.3, 0.26], [5.3, 0.16, 0.16], [0.52, 0.3, 0.5]].forEach(([m, a, d]) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = base * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(p); o.start(t); o.stop(t + d + 0.05); });
  } catch (e) {}
}

/* a founder speaks: no words, one short soft tone at their own pitch, rising if they ask and falling if they are sure.
   who: a roster id or a pitch in Hz. mood: 'ask' | 'warm' | 'low' | 'laugh'. pos [x,y,z] or nothing (near). Very quiet. */
const PITCH = { tamsin: 220, orrin: 110, ilse: 247, fenn: 294, marta: 196, cade: 131, sable: 98, oona: 330, pim: 523 };
export function voice(who, mood, pos, v = 0.035) {
  const c = SND.ctx; if (!c) return;
  try {
    const hz = (typeof who == 'number' ? who : PITCH[who] || 200) * rnd(0.985, 1.015), t = c.currentTime + 0.03, n = mood == 'laugh' ? 3 : 2;
    const out = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hz * 3.2; out.connect(f);
    if (pos) { const p = panner(pos, 4, false); f.connect(p); p.connect(here_room() ? SND.near : SND.world); } else f.connect(SND.near);
    for (let i = 0; i < n; i++) {
      const at = t + i * (mood == 'laugh' ? 0.13 : 0.24), len = mood == 'laugh' ? 0.12 : i ? 0.42 : 0.2, bend = mood == 'ask' ? 1.09 : mood == 'low' ? 0.92 : mood == 'laugh' ? 1.05 : 0.97;
      const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o2.type = 'sine'; const h0 = hz * (i ? (mood == 'ask' ? 1.12 : 0.94) : 1);
      o.frequency.setValueAtTime(h0, at); o.frequency.exponentialRampToValueAtTime(h0 * bend, at + len); o2.frequency.setValueAtTime(h0 * 2.01, at); o2.frequency.exponentialRampToValueAtTime(h0 * 2.01 * bend, at + len);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 0.05); g.gain.setTargetAtTime(0, at + len * 0.6, len * 0.25);
      const g2 = c.createGain(); g2.gain.value = 0.25; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(out); o.start(at); o2.start(at); o.stop(at + len + 0.5); o2.stop(at + len + 0.5);
    }
  } catch (e) {}
}
const here_room = () => SND.room;
/* a child who is not seen yet: a laugh, a hum or quick steps from one spot, which is a little farther off each time
   I come near it. whereAmI() gives [x, z]. Returns { pos, moved, stop() }; call again for another sound. */
export function pimSound(pos, kind = 'laugh', whereAmI) {
  const h = { pos: pos.slice(), moved: 0, stop() {} };
  if (whereAmI) { const me = whereAmI(), dx = h.pos[0] - me[0], dz = h.pos[2] - me[1], d = Math.hypot(dx, dz) || 1; if (d < 9) { const k = (9 + rnd(3, 6)) / d; h.pos[0] = me[0] + dx * k; h.pos[2] = me[1] + dz * k; h.moved = 1; } }
  const c = SND.ctx; if (!c) return h;
  if (kind == 'steps') { for (let i = 0; i < 5; i++) shot('step_grass_' + (1 + i % 4), 0.2, 1.5, i * 0.17, [h.pos[0] + i * 0.5, h.pos[1], h.pos[2] + i * 0.4], { ref: 4 }); return h; }
  if (kind == 'laugh') { voice(PITCH.pim * 1.1, 'laugh', h.pos, 0.05); return h; }
  try {             /* a hum: four slow notes of no tune I know */
    const p = panner(h.pos, 5, false), g0 = c.createGain(); g0.connect(p); p.connect(SND.world); const t = c.currentTime + 0.05; let live = true;
    [1, 1.125, 1.25, 1.125].forEach((m, i) => { const o = c.createOscillator(), g = c.createGain(), at = t + i * 0.62; o.type = 'sine'; o.frequency.value = PITCH.pim * 0.75 * m; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.045, at + 0.12); g.gain.setTargetAtTime(0, at + 0.4, 0.12); o.connect(g); g.connect(g0); o.start(at); o.stop(at + 1.2); });
    h.stop = () => { if (live) { live = false; try { g0.gain.setTargetAtTime(0, c.currentTime, 0.1); } catch (e) {} } };
  } catch (e) {}
  return h;
}

$('mute').onclick = e => { e.stopPropagation(); SND.on = !SND.on; $('mute').classList.toggle('off', !SND.on); try { localStorage.setItem('homestead.world3d.mute', SND.on ? '0' : '1'); } catch (_) {} if (SND.master) SND.master.gain.setTargetAtTime(SND.on ? 0.9 : 0, SND.ctx.currentTime, 0.1); };
