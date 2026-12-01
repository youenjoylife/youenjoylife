/* Homestead Gate: sound.
   Everything is synthesized in the browser, so no audio files are needed.
   - Music: a plucked-string (Karplus-Strong) folk accompaniment, slow and warm.
   - Ambience per room, from the room's "ambient" list in content: wind, creek,
     fire, goats, hens, birds, crickets, drip, wood (creaks).
   - Music fades out whenever the player is reading a choice, a death screen or
     the notebook, as the brief asks: no music during puzzles that need reading. */

const SND = {
  ctx: null, master: null, musicBus: null, ambBus: null, sfxBus: null,
  music: true, amb: true, started: false,
  layers: {}, room: null, timer: null, nextBeat: 0, beat: 0, bar: 0, cache: {},
};
try {
  const pref = JSON.parse(localStorage.getItem('homestead_audio') || '{}');
  if (pref.music === false) SND.music = false;
  if (pref.amb === false) SND.amb = false;
} catch (e) { /* storage blocked */ }

function sndSavePrefs() { try { localStorage.setItem('homestead_audio', JSON.stringify({ music: SND.music, amb: SND.amb })); } catch (e) { /* ignore */ } }

// iPhones: treat this as media playback so the ring/silent switch doesn't mute it,
// and play a tiny silent clip inside the first tap to unlock audio.
function unlockIOS() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not supported */ }
  try {
    if (!SND.silent) {
      const a = SND.silent = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=');
      a.setAttribute('playsinline', ''); a.loop = true; a.volume = 0.01;
    }
    const pr = SND.silent.play(); if (pr && pr.catch) pr.catch(() => {});
  } catch (e) { /* ignore */ }
}
function sndResume() {
  if (!SND.ctx) return;
  if (SND.ctx.state !== 'running') { try { SND.ctx.resume(); } catch (e) { /* ignore */ } unlockIOS(); }
}
['pointerdown', 'touchend', 'keydown'].forEach((ev) => window.addEventListener(ev, () => { if (SND.started) sndResume(); }, { passive: true, capture: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && SND.started) sndResume(); });

function sndStart() {
  unlockIOS();
  recPrime();
  if (SND.started) { sndResume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    const ctx = SND.ctx = new AC();
    if (ctx.state !== 'running') ctx.resume();
    // master: gentle compression plus makeup gain so it's audible on phone speakers
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -26; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.25;
    const makeup = ctx.createGain(); makeup.gain.value = 2.4;
    SND.master = ctx.createGain(); SND.master.gain.value = 1; SND.master.connect(comp); comp.connect(makeup); makeup.connect(ctx.destination); SND.out = makeup;
    // a little room: feedback delay as a cheap reverb
    const verbIn = ctx.createGain(); verbIn.gain.value = 0.25;
    const d1 = ctx.createDelay(); d1.delayTime.value = 0.13; const d2 = ctx.createDelay(); d2.delayTime.value = 0.21;
    const fb = ctx.createGain(); fb.gain.value = 0.35; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    verbIn.connect(d1); d1.connect(d2); d2.connect(lp); lp.connect(fb); fb.connect(d1); lp.connect(SND.master);
    SND.musicBus = ctx.createGain(); SND.musicBus.gain.value = SND.music ? 0.9 : 0; SND.musicBus.connect(SND.master); SND.musicBus.connect(verbIn);
    SND.ambBus = ctx.createGain(); SND.ambBus.gain.value = SND.amb ? 0.7 : 0; SND.ambBus.connect(SND.master);
    SND.sfxBus = ctx.createGain(); SND.sfxBus.gain.value = 0.6; SND.sfxBus.connect(SND.master); SND.sfxBus.connect(verbIn);
    SND.noise = makeNoise(ctx, 3);
    SND.started = true;
    SND.nextBeat = ctx.currentTime + 0.3;
    SND.timer = setInterval(sndTick, 120);
  } catch (e) { SND.started = false; }
}
function makeNoise(ctx, secs) {
  const b = ctx.createBuffer(1, ctx.sampleRate * secs, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

/* ---------- plucked string (Karplus-Strong, rendered once per pitch) ---------- */
function pluckBuffer(freq, bright = 0.5, secs = 2.6) {
  const key = `${freq.toFixed(2)}_${bright}`;
  if (SND.cache[key]) return SND.cache[key];
  const ctx = SND.ctx, sr = ctx.sampleRate;
  const len = Math.floor(sr * secs), period = Math.max(2, Math.round(sr / freq));
  const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
  const ring = new Float32Array(period);
  for (let i = 0; i < period; i++) ring[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * bright);
  let idx = 0, prev = 0;
  const damp = 0.4985 + bright * 0.0012;
  for (let i = 0; i < len; i++) {
    const cur = ring[idx];
    const next = ring[(idx + 1) % period];
    ring[idx] = (cur + next) * damp;
    d[i] = cur * 0.6 + prev * 0.4; prev = cur;
    idx = (idx + 1) % period;
  }
  SND.cache[key] = buf;
  return buf;
}
function pluck(freq, when, vol = 0.3, bright = 0.5, bus = SND.musicBus) {
  const ctx = SND.ctx;
  const src = ctx.createBufferSource(); src.buffer = pluckBuffer(freq, bright);
  const g = ctx.createGain(); g.gain.value = vol;
  const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (pan) { pan.pan.value = (Math.random() - 0.5) * 0.5; src.connect(g); g.connect(pan); pan.connect(bus); } else { src.connect(g); g.connect(bus); }
  src.start(when);
}
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

/* ---------- the music: slow folk progressions that shift with the season ---------- */
const PROGS = [
  // Late Spring .. First Frost: each a list of chords (MIDI note arrays, low to high)
  [[43, 50, 55, 59, 62], [48, 52, 55, 60, 64], [50, 54, 57, 62, 66], [43, 50, 55, 59, 62]],       // G C D G
  [[43, 50, 55, 59, 62], [40, 47, 52, 55, 59], [48, 52, 55, 60, 64], [50, 54, 57, 62, 66]],       // G Em C D
  [[48, 52, 55, 60, 64], [43, 50, 55, 59, 62], [45, 52, 57, 60, 64], [50, 54, 57, 62, 66]],       // C G Am D
  [[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [48, 52, 55, 60, 64], [43, 50, 55, 59, 62]],       // Am F C G
  [[40, 47, 52, 55, 59], [48, 52, 55, 60, 64], [43, 50, 55, 59, 62], [50, 54, 57, 62, 66]],       // Em C G D
  [[45, 52, 57, 60, 64], [40, 47, 52, 55, 59], [41, 48, 53, 57, 60], [40, 47, 52, 56, 59]],       // Am Em F E
];
const PATTERN = [0, 3, 2, 4, 1, 3, 2, 4]; // arpeggio: bass, then fingerpicked voices
function musicWanted() {
  if (!SND.music || !G || !G.S || !G.S.started) return false;
  if (G.ui.choice) return false;
  const o = G.ui.overlay;
  if (o && ['death', 'notebook', 'name', 'log', 'help'].includes(o.kind)) return false;
  const r = G.C && G.C.rooms[G.S.room];
  return !(r && r.music === false);
}
function sndTick() {
  const ctx = SND.ctx;
  if (!ctx) return;
  recTick();
  const want = musicWanted() && !recPlaying();
  const target = want ? 0.9 : 0;
  SND.musicBus.gain.setTargetAtTime(target, ctx.currentTime, want ? 1.2 : 0.35);
  const tempo = 62; // slow, unhurried
  const step = 60 / tempo / 2;
  while (SND.nextBeat < ctx.currentTime + 0.5) {
    if (want || SND.musicBus.gain.value > 0.02) {
      const phase = G && G.S ? Math.min(PROGS.length - 1, phaseIndex()) : 0;
      const rm = G && G.C && G.S ? G.C.rooms[G.S.room] : null;
      const prog = rm && rm.mood === 'mystery' ? PROGS[5] : PROGS[phase];
      const chord = prog[SND.bar % prog.length];
      const p = PATTERN[SND.beat % PATTERN.length];
      const note = chord[p];
      const t = SND.nextBeat + (Math.random() - 0.5) * 0.02; // a human hand
      pluck(mtof(note), t, p === 0 ? 0.34 : 0.2, p === 0 ? 0.3 : 0.55);
      if (SND.beat % 8 === 6 && Math.random() < 0.5) pluck(mtof(chord[4] + 12), t + step * 0.5, 0.12, 0.8); // a high answering note
    }
    SND.nextBeat += step;
    SND.beat += 1;
    if (SND.beat % 8 === 0) SND.bar += 1;
  }
  ambientTick();
}

/* ---------- recorded themes ----------
   "Waking at the Gate" carries the first evening, until the first dawn.
   "Empty Gate at Dawn" plays once when you wake by the stove, and whenever you stand at the gate.
   "Streamside Quiet" plays whenever you're at the river.
   While one plays, the fingerpicked music rests. Reading and choices duck it low. */
const TRACKS = { waking: { src: 'music/waking-at-the-gate.mp3', loop: true }, dawn: { src: 'music/empty-gate-at-dawn.mp3', loop: false }, stream: { src: 'music/streamside-quiet.mp3', loop: true } };
const REC = { els: {}, gains: {}, now: null, dawnHeard: false, atGate: false, lastRoom: null };
function recEl(k) {
  if (REC.els[k]) return REC.els[k];
  const el = new Audio(TRACKS[k].src); el.preload = 'auto'; el.loop = TRACKS[k].loop; el.volume = 0;
  el.addEventListener('ended', () => { if (k === 'dawn') { REC.dawnHeard = true; REC.atGate = false; } if (REC.now === k) REC.now = null; });
  REC.els[k] = el;
  // Route through Web Audio where we can (iOS ignores element volume); straight out otherwise.
  if (SND.ctx && /^https?:/.test(location.protocol)) {
    try { const g = SND.ctx.createGain(); g.gain.value = 0; SND.ctx.createMediaElementSource(el).connect(g); g.connect(SND.ctx.destination); REC.gains[k] = g; el.volume = 1; } catch (e) { /* fall back to element volume */ }
  }
  return el;
}
function recPrime() {
  // called from a tap: start each element once so the browser lets it play later
  try { Object.keys(TRACKS).forEach((k) => { const el = recEl(k); if (el.paused && REC.now !== k) { const pr = el.play(); if (pr && pr.then) pr.then(() => { if (REC.now !== k) el.pause(); }).catch(() => {}); } }); } catch (e) { /* no audio */ }
}
function recWanted() {
  if (!SND.music) return null;
  if (!G || !G.S || !G.S.started) return 'waking';                // the title screen
  if (!(G.S.flags || {}).dawnDone) return 'waking';              // the first evening
  if (G.S.room === 'river') return 'stream';                      // "Streamside Quiet", whenever you're at the river
  if (!REC.dawnHeard) return 'dawn';                              // the first morning, once through
  if (REC.atGate) return 'dawn';                                  // back at the gate
  return null;                                                    // the fingerpicking takes over
}
function recVol(k, v) {
  const el = REC.els[k]; if (!el) return;
  const g = REC.gains[k];
  if (g) g.gain.setTargetAtTime(v, SND.ctx.currentTime, 0.6); else el.volume = Math.max(0, Math.min(1, el.volume + (v - el.volume) * 0.35));
}
function recPlaying() { return !!REC.now; }
function recTick() {
  if (!G || !G.S) return;
  // arriving at the gate (after the first morning) plays the dawn theme again, once per visit
  if (G.S.room !== REC.lastRoom) { REC.atGate = G.S.room === 'gate' && REC.dawnHeard && !!G.S.flags.dawnDone; REC.lastRoom = G.S.room; if (REC.atGate && REC.els.dawn) REC.els.dawn.currentTime = 0; }
  const want = recWanted();
  if (want !== REC.now) {
    const old = REC.now;
    if (old) { const el = REC.els[old]; setTimeout(() => { if (REC.now !== old) el.pause(); }, 3000); if (old === 'dawn') REC.dawnHeard = true; }
    REC.now = want;
    if (want) { const el = recEl(want); const pr = el.play(); if (pr && pr.catch) pr.catch(() => {}); }
  }
  if (REC.now) recVol(REC.now, (musicWanted() || !G.S.started) ? 0.8 : 0.15);
  Object.keys(REC.els).forEach((k) => { if (k !== REC.now && !REC.els[k].paused) recVol(k, 0); }); // fade the others out
}

/* ---------- ambience ---------- */
function setAmbience(list) {
  if (!SND.started) return;
  const want = new Set(list || []);
  for (const k of Object.keys(SND.layers)) if (!want.has(k)) { stopLayer(k); }
  for (const k of want) if (!SND.layers[k]) startLayer(k);
}
function noiseSrc() { const s = SND.ctx.createBufferSource(); s.buffer = SND.noise; s.loop = true; return s; }
function startLayer(k) {
  const ctx = SND.ctx, now = ctx.currentTime;
  const out = ctx.createGain(); out.gain.value = 0; out.connect(SND.ambBus);
  out.gain.setTargetAtTime(1, now, 1.5);
  const L = { out, nodes: [], next: now + 1 + Math.random() * 3 };
  if (k === 'micro' || k === 'aura') {
    // a shimmering, slowly beating pad: detuned sines through a wandering filter
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 6; f.connect(out);
    const lf = ctx.createOscillator(); const lg = ctx.createGain(); lf.frequency.value = 0.08; lg.gain.value = 600; lf.connect(lg); lg.connect(f.frequency); lf.start(); L.nodes.push(lf);
    [55, 62, 67, 71, 74].forEach((m, i) => { [0, 0.4].forEach((det) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = mtof(m) + det + i * 0.13; const g = ctx.createGain(); g.gain.value = k === 'aura' ? 0.014 : 0.035; o.connect(g); g.connect(f); o.start(); L.nodes.push(o); }); });
  }
  if (k === 'wind' || k === 'creek' || k === 'fire' || k === 'room') {
    const s = noiseSrc();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    // wind is a breeze in grass and leaves: high, light, with irregular gusts (a slow low swell sounds like surf)
    if (k === 'wind') { f.type = 'highpass'; f.frequency.value = 1300; f.Q.value = 0.5; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; f.disconnect(); s.connect(f); f.connect(lp); lp.connect(g); g.gain.value = 0.03; L.g = g; L.windLp = lp; }
    if (k === 'creek') { f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.9; g.gain.value = 0.07; }
    if (k === 'fire') { f.type = 'lowpass'; f.frequency.value = 380; g.gain.value = 0.12; }
    if (k === 'room') { f.type = 'lowpass'; f.frequency.value = 220; g.gain.value = 0.05; }
    if (k !== 'wind') s.connect(f), f.connect(g);
    g.connect(out); s.start();
    L.nodes.push(s);
    if (k !== 'wind') {
      // quick ripples for water, slow breathing for fire and rooms
      const lfo = ctx.createOscillator(); const lg = ctx.createGain();
      lfo.frequency.value = k === 'creek' ? 1.3 : 0.25; lg.gain.value = g.gain.value * (k === 'creek' ? 0.35 : 0.5);
      lfo.connect(lg); lg.connect(g.gain); lfo.start(); L.nodes.push(lfo);
    }
  }
  SND.layers[k] = L;
}
function stopLayer(k) {
  const L = SND.layers[k]; if (!L) return;
  const now = SND.ctx.currentTime;
  L.out.gain.setTargetAtTime(0, now, 0.6);
  setTimeout(() => { L.nodes.forEach((n) => { try { n.stop(); } catch (e) { /* already stopped */ } }); try { L.out.disconnect(); } catch (e) { /* ignore */ } }, 3000);
  delete SND.layers[k];
}
function ambientTick() {
  const ctx = SND.ctx, now = ctx.currentTime;
  for (const [k, L] of Object.entries(SND.layers)) {
    if (now < L.next) continue;
    if (k === 'wind') { const peak = 0.045 + Math.random() * 0.05, up = 1.2 + Math.random() * 2.5; L.g.gain.cancelScheduledValues(now); L.g.gain.setTargetAtTime(peak, now, up / 3); L.g.gain.setTargetAtTime(0.022 + Math.random() * 0.012, now + up, 1 + Math.random() * 1.5); L.windLp.frequency.setTargetAtTime(3800 + Math.random() * 2600, now, 1); L.next = now + up + 2 + Math.random() * 7; }
    else if (k === 'creek') { bubble(L.out, now); L.next = now + 0.12 + Math.random() * 0.5; }
    else if (k === 'fire') { crackle(L.out, now); L.next = now + 0.05 + Math.random() * 0.35; }
    else if (k === 'birds') { chirp(L.out, now); L.next = now + 2 + Math.random() * 6; }
    else if (k === 'goats') { bleat(L.out, now); L.next = now + 8 + Math.random() * 14; }
    else if (k === 'hens') { cluck(L.out, now); L.next = now + 1.5 + Math.random() * 5; }
    else if (k === 'crickets') { cricket(L.out, now); L.next = now + 0.6 + Math.random() * 1.2; }
    else if (k === 'drip') { drip(L.out, now); L.next = now + 1.5 + Math.random() * 4; }
    else if (k === 'wood') { creak(L.out, now); L.next = now + 6 + Math.random() * 12; }
    else if (k === 'bells') { pluck(mtof([84, 86, 88, 91, 93, 96][Math.floor(Math.random() * 6)]), now + 0.05, 0.05, 0.98, L.out); L.next = now + 3 + Math.random() * 6; }
    else if (k === 'micro') { if (Math.random() < 0.5) pluck(mtof([79, 83, 86, 88, 91][Math.floor(Math.random() * 5)]), now + 0.05, 0.05, 0.95, L.out); L.next = now + 1.5 + Math.random() * 3; }
    else L.next = now + 60;
  }
}
function bubble(out, t) {
  const ctx = SND.ctx; const o = ctx.createOscillator(); const g = ctx.createGain();
  const f0 = 500 + Math.random() * 900; o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * (1.4 + Math.random() * 0.6), t + 0.06);
  env(g, t, 0.005, 0.02 + Math.random() * 0.02, 0.07); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.1);
}
function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function crackle(out, t) {
  const ctx = SND.ctx; const s = ctx.createBufferSource(); s.buffer = SND.noise;
  const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1200 + Math.random() * 3000;
  const g = ctx.createGain(); env(g, t, 0.002, 0.05 + Math.random() * 0.12, 0.03 + Math.random() * 0.05);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 2, 0.15);
}
function chirp(out, t) {
  const ctx = SND.ctx; const n = 2 + Math.floor(Math.random() * 4); const base = 2600 + Math.random() * 1800;
  for (let i = 0; i < n; i++) {
    const o = ctx.createOscillator(); o.type = 'sine'; const g = ctx.createGain(); const tt = t + i * 0.11;
    o.frequency.setValueAtTime(base, tt); o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.4), tt + 0.07);
    env(g, tt, 0.01, 0.025, 0.07); o.connect(g); g.connect(out); o.start(tt); o.stop(tt + 0.12);
  }
}
function bleat(out, t) {
  const ctx = SND.ctx; const o = ctx.createOscillator(); o.type = 'sawtooth'; const base = 300 + Math.random() * 120;
  o.frequency.setValueAtTime(base, t); o.frequency.linearRampToValueAtTime(base * 0.85, t + 0.6);
  const vib = ctx.createOscillator(); const vg = ctx.createGain(); vib.frequency.value = 22; vg.gain.value = 18; vib.connect(vg); vg.connect(o.frequency);
  const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 900; f1.Q.value = 3;
  const g = ctx.createGain(); env(g, t, 0.05, 0.05, 0.6);
  o.connect(f1); f1.connect(g); g.connect(out); o.start(t); vib.start(t); o.stop(t + 0.8); vib.stop(t + 0.8);
}
function cluck(out, t) {
  const ctx = SND.ctx; const n = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) {
    const o = ctx.createOscillator(); o.type = 'triangle'; const tt = t + i * 0.16; const g = ctx.createGain();
    o.frequency.setValueAtTime(700 + Math.random() * 200, tt); o.frequency.exponentialRampToValueAtTime(420, tt + 0.07);
    env(g, tt, 0.005, 0.04, 0.07); o.connect(g); g.connect(out); o.start(tt); o.stop(tt + 0.1);
  }
}
function cricket(out, t) {
  const ctx = SND.ctx; const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 4300 + Math.random() * 300;
  const am = ctx.createOscillator(); am.frequency.value = 38; const ag = ctx.createGain(); ag.gain.value = 0.5; const g = ctx.createGain(); g.gain.value = 0;
  am.connect(ag); ag.connect(g.gain); env(g, t, 0.02, 0.012, 0.25); o.connect(g); g.connect(out); o.start(t); am.start(t); o.stop(t + 0.3); am.stop(t + 0.3);
}
function drip(out, t) {
  const ctx = SND.ctx; const o = ctx.createOscillator(); o.type = 'sine'; const g = ctx.createGain();
  o.frequency.setValueAtTime(1400 + Math.random() * 600, t); o.frequency.exponentialRampToValueAtTime(600, t + 0.08);
  env(g, t, 0.003, 0.05, 0.12); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.2);
}
function creak(out, t) {
  const ctx = SND.ctx; const o = ctx.createOscillator(); o.type = 'sawtooth'; const g = ctx.createGain(); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 8;
  o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(140, t + 0.5);
  env(g, t, 0.08, 0.03, 0.5); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t + 0.7);
}

/* ---------- small cues ---------- */
function sfx(kind) {
  if (!SND.started) return;
  const t = SND.ctx.currentTime + 0.02;
  if (kind === 'get') { pluck(mtof(74), t, 0.12, 0.8, SND.sfxBus); }
  else if (kind === 'skill') { [67, 71, 74, 79].forEach((m, i) => pluck(mtof(m), t + i * 0.09, 0.14, 0.8, SND.sfxBus)); }
  else if (kind === 'death') { [57, 53, 50, 45].forEach((m, i) => pluck(mtof(m), t + i * 0.28, 0.22, 0.3, SND.sfxBus)); }
  else if (kind === 'shrink') { [88, 84, 79, 76, 72, 67, 64, 60].forEach((m, i) => pluck(mtof(m), t + i * 0.07, 0.12, 0.9, SND.sfxBus)); }
  else if (kind === 'tick') { pluck(mtof(81), t, 0.05, 0.9, SND.sfxBus); }
  else if (kind === 'phase') { [55, 62, 67, 71, 74].forEach((m, i) => pluck(mtof(m), t + i * 0.16, 0.16, 0.6, SND.sfxBus)); }
}
// A short fiddle tune for the kitchen fiddle (a bowed tone: sawtooth with vibrato through a body filter).
function playFiddle() {
  if (!SND.started) return;
  const ctx = SND.ctx; const tune = [67, 69, 71, 74, 71, 69, 67, 64, 62, 64, 67, 67, 69, 71, 69, 67];
  const lens = [1, 1, 1, 2, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 3];
  let t = ctx.currentTime + 0.1; const beat = 0.24;
  const body = ctx.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 2800; body.gain.value = 6;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3800; body.connect(lp); lp.connect(SND.sfxBus);
  tune.forEach((m, i) => {
    const d = lens[i] * beat;
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m);
    const v = ctx.createOscillator(); v.frequency.value = 5.5; const vg = ctx.createGain(); vg.gain.value = mtof(m) * 0.006; v.connect(vg); vg.connect(o.frequency);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07, t + 0.05); g.gain.setValueAtTime(0.06, t + d - 0.04); g.gain.linearRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(body); o.start(t); v.start(t); o.stop(t + d + 0.02); v.stop(t + d + 0.02);
    if (i % 4 === 0) pluck(mtof(m - 12), t, 0.12, 0.4, SND.sfxBus); // friend keeping time on the table
    t += d;
  });
}
