/* audio for the scenes: the recordings of the 3D game (homestead/world3d/snd, read from where they are), loops that cross
   over as the place and the hour change, one-shots placed left or right of the view, and a few voices made live (the
   ringing in my ears, the low end of something very large, a held tone when the land answers, a small bell).
   Starts on the first tap and remembers the sound button. */
const BASE = new URL('../world3d/snd/', import.meta.url).href;
const A = { ctx: null, buf: {}, pend: {}, loops: {}, on: true, master: null };
try { A.on = localStorage.getItem('homestead.scenes.mute') != '1'; } catch (e) {}
export const soundOn = () => A.on;
export function setSound(on) { A.on = on; try { localStorage.setItem('homestead.scenes.mute', on ? '0' : '1'); } catch (e) {} if (A.master) A.master.gain.setTargetAtTime(on ? 0.9 : 0, A.ctx.currentTime, 0.2); }
export const audioState = () => A.ctx ? A.ctx.state : 'none';
const WANT = new Set();
function fetchOne(n) {
  if (A.buf[n] || A.pend[n] || !A.ctx) return; A.pend[n] = 1;
  fetch(BASE + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error(n))).then(b => new Promise((ok, no) => A.ctx.decodeAudioData(b, ok, no)))
    .then(b => { A.buf[n] = b; for (const id in A.loops) if (A.loops[id].n == n && !A.loops[id].src) startLoop(id); }).catch(() => {});
}
export function want(names) { names.forEach(n => { WANT.add(n); fetchOne(n); }); }
export function soundStart() {
  if (A.ctx) { wake(); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    const c = A.ctx = new AC(); A.master = c.createGain(); A.master.gain.value = A.on ? 0.9 : 0;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; A.master.connect(comp); comp.connect(c.destination);
    A.muffle = c.createBiquadFilter(); A.muffle.type = 'lowpass'; A.muffle.frequency.value = 18000; A.muffle.connect(A.master);
    wake(); A.woke = true;
    WANT.forEach(fetchOne);
  } catch (e) { A.ctx = null; }
}
/* iPhones: sound only from inside a real tap, and through the ringer switch only while a media element plays. A silent
   looping clip keeps the page in playback; a one-sample buffer unlocks the context; loops are restarted after a resume */
function silentWav() {
  const n = 800, b = new ArrayBuffer(44 + n), v = new DataView(b), w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
}
function relevel() { for (const id in A.loops) { const l = A.loops[id]; if (!l.src) startLoop(id); } }
function wake() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  if (!A.tag) { try { A.tag = new Audio(silentWav()); A.tag.loop = true; A.tag.setAttribute('playsinline', ''); } catch (e) {} }
  try { const p = A.tag && A.tag.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
  const c = A.ctx; if (!c) return;
  if (c.state != 'running') { try { const r = c.resume(); if (r && r.then) r.then(relevel).catch(() => {}); } catch (e) {} }
  try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (e) {}
}
['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => addEventListener(ev, () => { if (A.ctx && (A.ctx.state != 'running' || !A.woke)) { A.woke = true; wake(); } }, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (!A.ctx) return;
  if (document.hidden) { A.ctx.suspend().catch(() => {}); try { if (A.tag) A.tag.pause(); } catch (e) {} }
  else { A.woke = false; A.ctx.resume().then(relevel).catch(() => {}); try { const p = A.tag && A.tag.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} } });
/* 1: muffled, as under earth; 0: open air */
export function muffle(k, sec = 1) { if (!A.ctx) return; A.muffle.frequency.setTargetAtTime(k ? 420 : 18000, A.ctx.currentTime, sec / 3); }
/* pan: -1 left .. 1 right */
export function sfx(n, v = 0.3, rate = 1, delay = 0, pan = 0) {
  const c = A.ctx; if (!c) return; const b = A.buf[n]; if (!b) { want([n]); return; }
  try { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate * (0.965 + Math.random() * 0.07); g.gain.value = v * (0.88 + Math.random() * 0.22);
    s.connect(g); let out = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); out = p; }
    out.connect(A.muffle); s.start(c.currentTime + delay); } catch (e) {}
}
function startLoop(id) {
  const l = A.loops[id], c = A.ctx, b = A.buf[l.n]; if (!c || !b || l.src) return;
  try { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = l.rate; s.connect(l.g); s.start(0, Math.random() * b.duration); l.src = s; } catch (e) {}
}
/* a loop held at a level: call every so often with what it should be now */
export function loop(id, n, v, sec = 2, rate = 1, pan = 0) {
  const c = A.ctx; if (!c) return;
  let l = A.loops[id];
  if (!l) { if (v < 0.002) return; l = A.loops[id] = { n, rate, v: 0, g: c.createGain() }; l.g.gain.value = 0; let out = l.g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; l.g.connect(p); out = p; } out.connect(A.muffle); want([n]); startLoop(id); }
  if (Math.abs(l.v - v) < 0.002) return; l.v = v;
  try { l.g.gain.setTargetAtTime(v, c.currentTime, sec / 3); } catch (e) {}
}
/* a tone that comes and goes: f Hz, peak, rise and hold in seconds */
function tone(f, peak, rise, hold, type = 'sine', q) {
  const c = A.ctx; if (!c) return; const t = c.currentTime;
  try { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + rise); g.gain.setTargetAtTime(0, t + rise + hold, Math.max(0.2, hold / 2));
    o.connect(g); if (q) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = q; g.connect(fl); fl.connect(A.muffle); } else g.connect(A.muffle); o.start(t); o.stop(t + rise + hold * 4 + 1); } catch (e) {}
}
/* the land answers: a soft held chord */
export function swell(peak = 0.04, hold = 3) { [196, 294, 392].forEach((f, i) => tone(f * (1 + (Math.random() - 0.5) * 0.004), peak / (1 + i * 0.6), 1.6, hold)); }
/* a warm low hum, when the fire breathes */
export function hum(peak = 0.05, hold = 1.8) { tone(98, peak, 0.6, hold, 'sine'); tone(147, peak * 0.5, 0.8, hold, 'sine'); }
/* a small bell: a few partials, quickly gone */
export function bell(hz = 1040, v = 0.05, delay = 0) {
  const c = A.ctx; if (!c) return; const t = c.currentTime + delay;
  try { [1, 2.76, 5.4].forEach((m, i) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = hz * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v / (1 + i * 2), t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6 / (1 + i)); o.connect(g); g.connect(A.muffle); o.start(t); o.stop(t + 2); }); } catch (e) {}
}
/* the ringing in my ears, fading over the first places */
let ring = null;
export function ringing(v) {
  const c = A.ctx; if (!c) return;
  if (!ring) { if (v < 0.0005) return; try { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 5200; g.gain.value = 0; o.connect(g); g.connect(A.master); o.start(); ring = { o, g, v: 0 }; } catch (e) { return; } }
  if (Math.abs(ring.v - v) < 0.0004) return; ring.v = v; ring.g.gain.setTargetAtTime(v, c.currentTime, 2);
}
/* the low end of something very large, far off: filtered noise that swells and goes */
export function memory(peak = 0.3, hold = 4) {
  const c = A.ctx; if (!c) return; const t = c.currentTime;
  try { const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let lp = 0; for (let i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.02; d[i] = lp * 3; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 90;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 1.5); g.gain.setTargetAtTime(0, t + 1.5 + hold, hold / 2);
    s.connect(f); f.connect(g); g.connect(A.master); s.start(t); s.stop(t + 1.5 + hold * 5); } catch (e) {}
}
/* the held tone under the wind, when I see the world as company: a low open fifth, barely there, eased in and out */
let dr = null;
export function drone(v) {
  const c = A.ctx; if (!c) return;
  if (!dr) { if (v < 0.0005) return; try { const g = c.createGain(); g.gain.value = 0; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; g.connect(f); f.connect(A.muffle);
    const os = [98, 147, 196.5].map((hz, i) => { const o = c.createOscillator(), og = c.createGain(); o.frequency.value = hz; og.gain.value = 1 / (1 + i); o.connect(og); og.connect(g); o.start(); return o; }); dr = { g, os, v: 0 }; } catch (e) { return; } }
  if (Math.abs(dr.v - v) < 0.0004) return; dr.v = v; dr.g.gain.setTargetAtTime(v, c.currentTime, 2.5);
}
