/* Homestead Gate: sound.
   Sound effects are real recordings (CC0, music/sfx/, sources in music/sfx/CREDITS.md), played in a
   generated space; anything with no recording, or not decoded yet, is synthesized in the browser.
   - Music: a plucked-string (Karplus-Strong) folk accompaniment, slow and warm, plus three recorded themes.
   - Ambience per room, from the room's "ambient" list in content (wind, creek, fire, goats, hens, birds,
     crickets, drip, wood, room), filled out by place and season: a clock in the kitchen, straw in the barn,
     bees in the summer orchard, swifts over the land until Early Fall, ducks on the river, crows at frost.
   - Foley: footsteps by surface, doors and the gate, things picked up and set down by what they are made of,
     fire, water, milking, wood, digging, paper, animals and weather. Recorded takes where we have them, picked
     at random with a little pitch and level variation; the rest built from physical models (modal
     resonators for struck wood, metal, glass and clay; stick-slip friction for creaks; granular clusters for
     gravel, straw, leaves and paper; bubble resonances for water) and played in a space: a small wooden room,
     the barn, the stone cellar, or open air, each with its own generated reverb. Nothing repeats exactly.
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

// volume sliders (Menu): music and sounds, 0..1, remembered on this device
SND.vol = { music: 0.6, sounds: 0.6 };
try { const v = JSON.parse(localStorage.getItem('hg_volume') || '{}'); ['music', 'sounds'].forEach((k) => { if (typeof v[k] === 'number') SND.vol[k] = Math.max(0, Math.min(1, v[k])); }); } catch (e) { /* storage blocked */ }
function mv() { return SND.vol.music; }
function sv() { return SND.vol.sounds; }
function sndVolume(kind, v) {
  SND.vol[kind] = Math.max(0, Math.min(1, v));
  try { localStorage.setItem('hg_volume', JSON.stringify(SND.vol)); } catch (e) { /* ignore */ }
  if (!SND.ctx) return;
  const t = SND.ctx.currentTime;
  if (SND.musicBus) SND.musicBus.gain.setTargetAtTime(SND.music ? 0.9 * mv() : 0, t, 0.05);
  if (SND.recOut) SND.recOut.gain.setTargetAtTime(mv(), t, 0.05);
  if (SND.ambBus) SND.ambBus.gain.setTargetAtTime(SND.amb ? 0.7 * sv() : 0, t, 0.05);
  if (SND.sfxBus) SND.sfxBus.gain.setTargetAtTime(0.6 * sv(), t, 0.05);
  if (SND.fxBus) SND.fxBus.gain.setTargetAtTime(SND.amb ? FX_LEVEL * sv() : 0, t, 0.05);
}
function sndSavePrefs() { try { localStorage.setItem('homestead_audio', JSON.stringify({ music: SND.music, amb: SND.amb })); } catch (e) { /* ignore */ } }

// iPhones: treat this as media playback so the ring/silent switch doesn't mute it,
// and play a tiny silent clip inside the first tap to unlock audio. It must have real length:
// a zero-length clip on loop restarts thousands of times a second and starves the page.
function unlockIOS() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* not supported */ }
  try {
    if (!SND.silent) {
      const a = SND.silent = new Audio('data:audio/wav;base64,UklGRmQfAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YUAfAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==');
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
    SND.master = ctx.createGain(); SND.master.gain.value = 1; SND.master.connect(comp); comp.connect(makeup); SND.out = makeup;
    // a brick-wall limiter last, so stacked sounds never clip
    const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12;
    const clip = ctx.createWaveShaper(); const cv = new Float32Array(2048); for (let i = 0; i < 2048; i++) { const x = (i / 2047) * 2 - 1; cv[i] = Math.tanh(x * 1.25) / Math.tanh(1.25) * 0.98; } clip.curve = cv;
    makeup.connect(lim); lim.connect(clip); clip.connect(ctx.destination); SND.lim = clip;
    // a little room: feedback delay as a cheap reverb
    const verbIn = ctx.createGain(); verbIn.gain.value = 0.25;
    const d1 = ctx.createDelay(); d1.delayTime.value = 0.13; const d2 = ctx.createDelay(); d2.delayTime.value = 0.21;
    const fb = ctx.createGain(); fb.gain.value = 0.35; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    verbIn.connect(d1); d1.connect(d2); d2.connect(lp); lp.connect(fb); fb.connect(d1); lp.connect(SND.master);
    SND.musicBus = ctx.createGain(); SND.musicBus.gain.value = SND.music ? 0.9 * mv() : 0; SND.duck = ctx.createGain(); SND.duck.connect(SND.master); SND.musicBus.connect(SND.duck); SND.musicBus.connect(verbIn);
    SND.ambBus = ctx.createGain(); SND.ambBus.gain.value = SND.amb ? 0.7 * sv() : 0; SND.ambBus.connect(SND.master);
    SND.sfxBus = ctx.createGain(); SND.sfxBus.gain.value = 0.6 * sv(); SND.sfxBus.connect(SND.master); SND.sfxBus.connect(verbIn);
    SND.noise = makeNoise(ctx, 3);
    fxInit(ctx);
    SND.started = true;
    smpInit();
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
  const target = want ? 0.9 * mv() : 0;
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
  fxTick();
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
    try { const g = SND.ctx.createGain(); g.gain.value = 0; SND.ctx.createMediaElementSource(el).connect(g); g.connect(recOut()); REC.gains[k] = g; el.volume = 1; } catch (e) { /* fall back to element volume */ }
  }
  return el;
}
function recOut() { // the recorded themes go straight out, through a gain the foley can duck
  if (!SND.recOut) { SND.recOut = SND.ctx.createGain(); SND.recOut.gain.value = mv(); SND.recOut.connect(SND.ctx.destination); }
  return SND.recOut;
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


/* =====================================================================
   Foley and ambience: physical models, played in a space.
   ===================================================================== */
const FOL = { cache: {}, noise: {}, space: null, conv: [], ci: 0, milk: 0, lastGot: null, ov: '', ctx: null, walked: false, lastCue: 0 };
const FX_LEVEL = 0.5; // foley sits a little under the music, like sound in a film
const rnd = (a, b) => a + Math.random() * (b - a);
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const clamp1 = (v) => Math.max(-1, Math.min(1, v));

function fxInit(ctx) {
  // the foley bus follows "Sounds of the land"; it feeds the master dry and the room's reverb wet
  SND.fxBus = ctx.createGain(); SND.fxBus.gain.value = SND.amb ? FX_LEVEL * sv() : 0; SND.fxBus.connect(SND.master);
  SND.verbSend = ctx.createGain(); SND.verbSend.gain.value = 1;
  for (let i = 0; i < 2; i++) {
    const c = ctx.createConvolver(); const g = ctx.createGain(); g.gain.value = 0;
    SND.verbSend.connect(c); c.connect(g); g.connect(SND.master); FOL.conv.push({ c, g });
  }
  // ambience reaches the room too, a little (drips ring in the cellar, a creak in the barn)
  const as = ctx.createGain(); as.gain.value = 0.35; SND.ambBus.connect(as); as.connect(SND.verbSend);
  setSpace('open');
}
function fxTick() {
  if (!SND.fxBus) return;
  SND.fxBus.gain.setTargetAtTime(SND.amb ? FX_LEVEL * sv() : 0, SND.ctx.currentTime, 0.1);
  // the notebook: a page turns when it opens and whenever you turn to another page
  const o = G && G.ui && G.ui.overlay;
  const key = o && o.kind === 'notebook' ? 'nb:' + (o.open || '') : '';
  if (key && key !== FOL.ov) sfx('page');
  FOL.ov = key;
}

/* ---------- noise, buffers, voices ---------- */
function noiseBuf(col) {
  if (FOL.noise[col]) return FOL.noise[col];
  const ctx = SND.ctx, n = ctx.sampleRate * 4, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    if (col === 'pink') { // Paul Kellet's filter
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856; b4 = 0.55000 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.0168980;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    } else if (col === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    else d[i] = w;
  }
  return (FOL.noise[col] = b);
}
function renderBuf(secs, ch, fill) {
  const ctx = SND.ctx, sr = ctx.sampleRate, n = Math.max(1, Math.floor(secs * sr));
  const b = ctx.createBuffer(ch, n, sr);
  for (let c = 0; c < ch; c++) fill(b.getChannelData(c), sr, c);
  return b;
}
// a small pool of variants per sound, grown lazily, so no two footsteps are the same
function variant(key, n, make) {
  const a = FOL.cache[key] || (FOL.cache[key] = []);
  if (a.length < n) { const b = make(); a.push(b); return b; }
  return a[Math.floor(Math.random() * a.length)];
}
function T(d = 0) { return SND.ctx.currentTime + 0.02 + d; }
// one sound's output: gain, stereo place, and a send into the room
function vox(pan = 0, gain = 1, wet = 1) {
  const ctx = SND.ctx; const g = ctx.createGain(); g.gain.value = gain; let head = g;
  if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = clamp1(pan); g.connect(p); head = p; }
  head.connect(SND.fxBus);
  if (wet > 0) { const s = ctx.createGain(); s.gain.value = wet; head.connect(s); s.connect(SND.verbSend); }
  return g;
}
function chainF(node, o) {
  const ctx = SND.ctx;
  const add = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; node.connect(b); node = b; return b; };
  if (o.hp) add('highpass', o.hp, o.hpq || 0.7);
  if (o.lp) add('lowpass', o.lp, o.lpq || 0.7);
  let bf = null; if (o.f) bf = add(o.ft || 'bandpass', o.f, o.q || 1);
  return { node, bf };
}
function playBuf(buf, t, out, o = {}) {
  const ctx = SND.ctx; const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = o.rate || 1;
  const { node } = chainF(s, o);
  const g = ctx.createGain(); g.gain.value = o.gain === undefined ? 1 : o.gain; node.connect(g); g.connect(out);
  s.start(t); return s;
}

/* ---------- recorded foley: CC0 recordings in music/sfx/ (sources in music/sfx/CREDITS.md) ----------
   The single-file build inlines them as base64 (window.__SFX); the app and dev pages load them from
   music/sfx/. Nothing is fetched or decoded before the first tap starts the audio. Each sound has several
   takes: a play picks one (never the same take twice running) and varies its pitch and level a little.
   A sound that isn't decoded yet falls back to its synthesized version, so nothing waits or goes silent. */
const SMP = { index: null, data: null, bufs: {}, state: {}, last: {}, plays: {}, synth: {} };
const SMP_LEVEL = 0.82; // recordings are peak-normalized; this sits them with the synthesized sounds, under the limiter
const SMP_EARLY = ['step_wood', 'step_grass', 'step_dirt', 'step_stone', 'step_snow', 'door_open', 'door_close', 'cloth', 'page', 'paper',
  'wood_light', 'wood_knock', 'glass', 'metal', 'pail', 'creak', 'clay', 'soft', 'leather', 'loop_wind', 'loop_creek', 'loop_fire', 'drip'];
function smpInit() {
  if (SMP.index || SMP.asked) return;
  SMP.asked = true;
  const inl = window.__SFX;
  if (inl && inl.index) { SMP.index = inl.index; SMP.data = inl.files; smpWarm(); return; }
  if (!/^https?:/.test(location.protocol) || !window.fetch) return; // straight from disk without the build: synthesis only
  fetch('music/sfx/index.json').then((r) => r.json()).then((ix) => { SMP.index = ix; smpWarm(); }).catch(() => {});
}
function smpWarm() { // the everyday sounds first, one at a time so the page stays smooth
  let i = 0; const next = () => { if (i < SMP_EARLY.length) smpLoad(SMP_EARLY[i++]).then(next, next); }; next();
}
function smpBytes(file) {
  if (SMP.data && SMP.data[file]) {
    const s = atob(SMP.data[file]), u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return Promise.resolve(u.buffer);
  }
  return fetch('music/sfx/' + file).then((r) => { if (!r.ok) throw new Error(file); return r.arrayBuffer(); });
}
function smpDecode(ab) { return new Promise((res, rej) => { try { const p = SND.ctx.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); } catch (e) { rej(e); } }); }
function smpLoad(key) {
  if (SMP.state[key]) return SMP.state[key];
  const list = SMP.index && SMP.index[key];
  if (!list || !SND.ctx) return Promise.reject(new Error('no sound ' + key));
  return (SMP.state[key] = Promise.all(list.map((e) => {
    const f = Array.isArray(e) ? e[0] : e, period = Array.isArray(e) ? e[1] : 0;
    return smpBytes(f).then(smpDecode).then((buf) => ({ buf, period })).catch(() => null);
  })).then((a) => { a = a.filter(Boolean); if (a.length) SMP.bufs[key] = a; return a; }));
}
// the takes of a sound if they're decoded; asks for them if not
function smpTakes(key) { const a = SMP.bufs[key]; if (a) return a; if (SMP.index && SND.ctx) smpLoad(key).catch(() => {}); return null; }
function smpPick(key, a, take) {
  if (take !== undefined) return a[Math.min(take, a.length - 1)];
  if (a.length === 1) return a[0];
  let i; do i = Math.floor(Math.random() * a.length); while (i === SMP.last[key]);
  SMP.last[key] = i; return a[i];
}
/* Play a take of a recorded sound. o.gain, o.rate (varied by +-4% unless o.exact), o.hp/o.lp/o.f filters,
   o.at (start offset), o.dur (cut short with a fade), o.loop (hold a loop for o.dur seconds, fading o.fade),
   o.take (a particular take). Returns the source, or null when the caller should synthesize instead. */
function smp(key, t, out, o = {}) {
  const a = smpTakes(key); if (!a) { SMP.synth[key] = (SMP.synth[key] || 0) + 1; return null; }
  const take = smpPick(key, a, o.take), ctx = SND.ctx, s = ctx.createBufferSource(); s.buffer = take.buf;
  s.playbackRate.value = (o.rate || 1) * (o.exact ? 1 : rnd(0.96, 1.04));
  const { node } = chainF(s, o);
  const g = ctx.createGain(), peak = SMP_LEVEL * (o.gain === undefined ? 1 : o.gain) * (o.exact ? 1 : rnd(0.88, 1.05));
  node.connect(g); g.connect(out);
  if (o.loop && take.period) {
    s.loop = true; s.loopStart = 0.1; s.loopEnd = 0.1 + take.period;
    const fade = o.fade || 0.3, dur = o.dur || 3;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + fade);
    g.gain.setValueAtTime(peak, t + Math.max(fade, dur - fade)); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.start(t, 0.1 + Math.random() * take.period); s.stop(t + dur + 0.05);
  } else {
    g.gain.setValueAtTime(peak, t);
    if (o.dur) { const end = t + o.dur; g.gain.setValueAtTime(peak, Math.max(t, end - 0.06)); g.gain.linearRampToValueAtTime(0.0001, end); s.start(t, o.at || 0); s.stop(end + 0.02); }
    else s.start(t, o.at || 0);
  }
  SMP.plays[key] = (SMP.plays[key] || 0) + 1;
  if (!o.quiet && peak >= 0.16) duckMusic(t);
  return s;
}
// a held bed from a loop, for ambience: starts once decoded, unless the layer has gone by then
function smpBed(key, L, out, gain, o = {}, fallback) {
  const go = () => {
    if (SND.layers[L.k] !== L) return;
    const a = SMP.bufs[key]; if (!a) { if (fallback) fallback(); return; }
    const take = smpPick(key, a, o.take), ctx = SND.ctx, s = ctx.createBufferSource(); s.buffer = take.buf; s.loop = true;
    if (take.period) { s.loopStart = 0.1; s.loopEnd = 0.1 + take.period; }
    s.playbackRate.value = o.rate || 1;
    const { node } = chainF(s, o); const g = ctx.createGain(); g.gain.value = gain; node.connect(g); g.connect(out);
    s.start(ctx.currentTime, 0.1 + Math.random() * (take.period || take.buf.duration * 0.5));
    L.nodes.push(s); if (o.keep) L[o.keep] = g;
    SMP.plays[key] = (SMP.plays[key] || 0) + 1;
  };
  if (SMP.bufs[key]) setTimeout(go, 0); // after the layer is registered
  else if (SMP.index && SND.ctx) smpLoad(key).then(go, () => { if (fallback) fallback(); });
  else { SMP.synth[key] = (SMP.synth[key] || 0) + 1; if (fallback) fallback(); }
}
// foley pushes the music back a touch, the way a film mix makes room for a sound
function duckMusic(t) {
  const now = SND.ctx.currentTime, at = Math.max(now, t || now);
  if (at - (FOL.duckAt || 0) < 0.2) return; FOL.duckAt = at;
  [SND.duck, SND.recOut].forEach((g) => { if (!g) return; g.gain.cancelScheduledValues(at); g.gain.setTargetAtTime(0.7, at, 0.03); g.gain.setTargetAtTime(1, at + 0.45, 0.45); });
}
// a burst of filtered noise with an envelope; f2 sweeps the band during the burst
function nz(t, out, o = {}) {
  const ctx = SND.ctx; const s = ctx.createBufferSource(); s.buffer = noiseBuf(o.col || 'white'); s.loop = true;
  if (o.rate) s.playbackRate.value = o.rate;
  const a = o.a || 0.003, dur = o.dur || 0.1, peak = o.peak || 0.3;
  const { node, bf } = chainF(s, o);
  if (bf && o.f2) bf.frequency.exponentialRampToValueAtTime(o.f2, t + a + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
  if (o.lin) { g.gain.linearRampToValueAtTime(peak, t + a); g.gain.linearRampToValueAtTime(0.0001, t + a + dur); }
  else { g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dur); }
  node.connect(g); g.connect(out);
  s.start(t, Math.random() * 3); s.stop(t + a + dur + 0.05);
  return g;
}
// modal synthesis: a struck body rings at its own inharmonic partials, each dying at its own rate
function modal(t, out, modes, o = {}) {
  const ctx = SND.ctx; const m = ctx.createGain(); m.gain.value = o.gain || 0.3; m.connect(out);
  const j = 1 + rnd(-(o.jit || 0.03), o.jit || 0.03);
  for (const [f, d, a] of modes) {
    const osc = ctx.createOscillator(); osc.frequency.value = f * j * (1 + rnd(-0.006, 0.006));
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(g); g.connect(m); osc.start(t); osc.stop(t + d + 0.03);
  }
  if (o.click !== 0) nz(t, m, { dur: o.clickD || 0.005, a: 0.0005, peak: o.click || 0.6, hp: o.clickF || 2500 });
  return m;
}
const MAT = {
  wood: [[190, 0.09, 1], [430, 0.07, 0.6], [860, 0.05, 0.4], [1480, 0.03, 0.25]],
  hollow: [[170, 0.32, 1], [352, 0.22, 0.5], [710, 0.14, 0.3], [1260, 0.08, 0.15]],
  thud: [[95, 0.12, 1], [210, 0.07, 0.4], [430, 0.04, 0.15]],
  metal: [[2150, 0.6, 1], [3780, 0.45, 0.6], [5530, 0.35, 0.45], [7300, 0.25, 0.3]],
  pail: [[520, 1.2, 1], [1090, 0.9, 0.7], [1730, 0.7, 0.5], [2480, 0.55, 0.35], [3350, 0.4, 0.25]],
  iron: [[178, 0.7, 1], [413, 0.6, 0.7], [767, 0.45, 0.5], [1240, 0.35, 0.35], [1900, 0.25, 0.2]],
  glass: [[1830, 1.1, 1], [4120, 0.8, 0.5], [6750, 0.5, 0.3]],
  clay: [[160, 0.06, 0.8], [880, 0.18, 1], [1930, 0.12, 0.6], [3120, 0.08, 0.35]],
  stone: [[720, 0.05, 1], [1340, 0.04, 0.6], [2620, 0.03, 0.4]],
  link: [[2600, 0.12, 1], [4350, 0.09, 0.6], [6100, 0.06, 0.4]],
};
function strike(t, out, mat, o = {}) {
  const base = MAT[mat] || MAT.wood, sc = o.scale || 1, dd = o.decay || 1;
  return modal(t, out, base.map(([f, d, a]) => [f * sc, d * dd, a]), o);
}

/* ---------- granular clusters: gravel, straw, leaves, paper, soil ---------- */
// groups: [{t0, spread, n, f:[lo,hi], tau:[lo,hi], amp}] -> each grain a tiny decaying ring
function grainsBuf(dur, groups) {
  return renderBuf(dur, 1, (d, sr) => {
    for (const gq of groups) {
      for (let k = 0; k < gq.n; k++) {
        const tt = gq.t0 + (gq.even ? Math.random() * gq.spread : Math.min(gq.spread * 3, -Math.log(1 - Math.random() * 0.999) * gq.spread / 3));
        const p0 = Math.floor(tt * sr); if (p0 >= d.length) continue;
        const f = gq.f[0] * Math.pow(gq.f[1] / gq.f[0], Math.random());
        const tau = rnd(gq.tau[0], gq.tau[1]) * sr;
        const shape = gq.shape ? gq.shape(tt / dur) : 1;
        const a = gq.amp * shape * Math.pow(Math.random(), gq.pow || 1.6) * (Math.random() < 0.5 ? -1 : 1);
        const L = Math.min(d.length - p0, Math.floor(tau * 6)), w = 2 * Math.PI * f / sr, ph = Math.random() * 6.28;
        const r = Math.exp(-1 / tau), k1 = 2 * r * Math.cos(w), k2 = r * r; let y2 = a * Math.sin(ph - w) / r, y1 = a * Math.sin(ph);
        for (let i = 0; i < L; i++) { d[p0 + i] += y1; const y = k1 * y1 - k2 * y2; y2 = y1; y1 = y; }
      }
    }
    let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
    if (m > 0) { const s = 0.9 / m; for (let i = 0; i < d.length; i++) d[i] *= s; }
  });
}
// stick-slip friction: a train of tiny catches whose rate is the pitch of the creak
function creakBuf(dur, f0, f1, o = {}) {
  const jit = o.jit === undefined ? 0.25 : o.jit, wob = o.wob || 0.25, ph = Math.random() * 6.28, wf = rnd(0.8, 2.2);
  return renderBuf(dur + 0.03, 1, (d, sr) => {
    const n = dur * sr; let pos = 0;
    while (pos < n) {
      const u = pos / n;
      const f = (f0 + (f1 - f0) * (0.5 - 0.5 * Math.cos(Math.PI * u))) * (1 + wob * Math.sin(2 * Math.PI * wf * u * dur + ph));
      const env = Math.pow(Math.sin(Math.PI * Math.min(1, u)), 0.5) * (o.env ? o.env(u) : 1);
      const amp = env * (0.55 + 0.45 * Math.random());
      const L = Math.floor(sr * 0.003), tau = sr * 0.0005;
      for (let i = 0; i < L && pos + i < d.length; i++) d[pos + i] += amp * Math.exp(-i / tau) * (i === 0 ? 1 : (Math.random() * 2 - 1) * 0.5);
      pos += Math.max(1, Math.floor(sr / (Math.max(4, f) * (1 + (Math.random() * 2 - 1) * jit))));
    }
  });
}
function creak(t, out, dur, f0, f1, body, gain = 0.5, o = {}) {
  const ctx = SND.ctx; const b = creakBuf(dur, f0, f1, o);
  const s = ctx.createBufferSource(); s.buffer = b; const m = ctx.createGain(); m.gain.value = gain; m.connect(out);
  for (const [f, q, g] of body) { const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = f * rnd(0.95, 1.05); bf.Q.value = q; const gg = ctx.createGain(); gg.gain.value = g; s.connect(bf); bf.connect(gg); gg.connect(m); }
  s.start(t);
}
const WOODBODY = [[420, 6, 1], [980, 8, 0.7], [2100, 6, 0.35]];
const HINGE = [[640, 9, 1], [1380, 11, 0.7], [2750, 8, 0.35]];
const GATEBODY = [[360, 12, 1], [810, 14, 0.8], [1720, 12, 0.5], [2900, 10, 0.2]];

/* ---------- water: bubbles ring at the Minnaert frequency and rise as they surface ---------- */
function bubblesBuf(dur, rate, fr, o = {}) {
  return renderBuf(dur, o.stereo ? 2 : 1, (d, sr, ch) => {
    const count = Math.floor(rate * dur);
    for (let k = 0; k < count; k++) {
      const tt = Math.random() * dur, p0 = Math.floor(tt * sr);
      const f0 = fr[0] * Math.pow(fr[1] / fr[0], Math.pow(Math.random(), o.skew || 1.4));
      const tau = (0.6 / Math.pow(f0, 0.75)) * rnd(0.5, 1.5) * sr * (o.tauMul || 1);
      const sig = rnd(0.5, 3) * (o.rise || 1);
      const a = Math.pow(Math.random(), 2.2) * (o.env ? o.env(tt / dur) : 1) * (Math.random() < 0.5 ? -1 : 1);
      const L = Math.min(d.length - p0, Math.floor(tau * 5)), dec = Math.exp(-1 / tau);
      let c = a, sn = 0, rc = 1, rs = 0; // a rotating phasor; its step is refreshed every 32 samples as the pitch rises
      for (let i = 0; i < L; i++) {
        if ((i & 31) === 0) { const w = 2 * Math.PI * f0 * (1 + sig * i / sr * 8) / sr; rc = Math.cos(w) * dec; rs = Math.sin(w) * dec; }
        const nc = c * rc - sn * rs; sn = c * rs + sn * rc; c = nc; d[p0 + i] += sn;
      }
    }
    if (o.loop) { const x = Math.floor(sr * 0.25); for (let i = 0; i < x; i++) { const w = i / x; d[i] = d[i] * w + d[d.length - x + i] * (1 - w); } }
    let m = 0; for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
    if (m > 0) { const s = 0.9 / m; for (let i = 0; i < d.length; i++) d[i] *= s; }
  });
}

/* ---------- rooms: a generated impulse response per kind of space ---------- */
const SPACES = {
  open: { secs: 0.45, wet: 0.1, damp: 0.55, early: [[0.011, 0.25], [0.13, 0.08]] },
  wood: { secs: 0.6, wet: 0.32, damp: 0.42, early: [[0.006, 0.5], [0.011, 0.4], [0.017, 0.35], [0.024, 0.3], [0.033, 0.2]] },
  barn: { secs: 1.5, wet: 0.42, damp: 0.3, early: [[0.014, 0.4], [0.027, 0.35], [0.043, 0.3], [0.062, 0.2]] },
  stone: { secs: 1.3, wet: 0.55, damp: 0.16, early: [[0.004, 0.6], [0.008, 0.5], [0.013, 0.45], [0.019, 0.4], [0.026, 0.3]] },
  micro: { secs: 2.6, wet: 0.55, damp: 0.1, early: [[0.03, 0.3]] },
};
function irBuf(name) {
  const sp = SPACES[name];
  return FOL.cache['ir_' + name] || (FOL.cache['ir_' + name] = renderBuf(sp.secs, 2, (d, sr) => {
    let lp = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr, decay = Math.exp(-6.9 * t / sp.secs);
      const k = Math.min(0.95, sp.damp + (1 - sp.damp) * (t / sp.secs) * 0.9); // darker as it dies
      lp = lp * k + (Math.random() * 2 - 1) * (1 - k);
      d[i] = lp * decay * (t < 0.004 ? t / 0.004 : 1) * 2.2;
    }
    for (const [tt, a] of sp.early) { const p = Math.floor(tt * sr * rnd(0.9, 1.1)); if (p < d.length) d[p] += a * (Math.random() < 0.5 ? -1 : 1); }
  }));
}
function roomSpace(rid) {
  const r = G && G.C && G.C.rooms[rid]; if (!r) return 'open';
  if (r.micro) return 'micro';
  if (rid === 'barn' || rid === 'butchery') return 'barn';
  if (['cellar', 'dairy', 'underhill', 'icebox'].includes(rid)) return 'stone';
  return roomOutdoor(rid) ? 'open' : 'wood';
}
function roomOutdoor(rid) {
  const r = G && G.C && G.C.rooms[rid]; if (!r) return true;
  const amb = (r.ambient || (typeof defaultAmbience === 'function' ? defaultAmbience(r) : [])).map((a) => (typeof a === 'string' ? a : a.sound));
  return amb.some((a) => ['wind', 'birds', 'creek'].includes(a));
}
function setSpace(name) {
  if (!SND.ctx || FOL.space === name) return;
  FOL.space = name; const now = SND.ctx.currentTime;
  const old = FOL.conv[FOL.ci]; FOL.ci = 1 - FOL.ci; const nu = FOL.conv[FOL.ci];
  try { nu.c.buffer = irBuf(name); } catch (e) { return; }
  old.g.gain.setTargetAtTime(0, now, 0.25); nu.g.gain.setTargetAtTime(SPACES[name].wet, now, 0.25);
}

/* ---------- footsteps by surface ---------- */
function surfaceOf(rid) {
  const r = G && G.C && G.C.rooms[rid]; if (!r || r.micro) return null;
  const ph = typeof phaseIndex === 'function' && G.S ? phaseIndex() : 0;
  if (rid === 'barn') return 'straw';
  if (['cellar', 'dairy', 'underhill', 'icebox'].includes(rid)) return 'stone';
  if (!roomOutdoor(rid)) return 'wood';
  if (['gate', 'street', 'trailhead', 'build', 'range'].includes(rid)) return ph >= 5 ? 'frost' : 'gravel';
  if (['river', 'hills'].includes(rid)) return ph >= 5 ? 'frost' : 'pebble';
  if (ph >= 5) return 'frost';
  if (ph === 4 && ['orchard', 'land', 'circle', 'garden'].includes(rid)) return 'leaves';
  return rid === 'land' || rid === 'circle' || rid === 'orchard' ? 'grass' : 'dirt';
}
const STEPS = {
  gravel: () => grainsBuf(0.32, [{ t0: 0, spread: 0.05, n: 75, f: [1600, 6500], tau: [0.0004, 0.0016], amp: 1 }, { t0: rnd(0.08, 0.12), spread: 0.07, n: 55, f: [1600, 6500], tau: [0.0004, 0.0016], amp: 0.7 }]),
  pebble: () => grainsBuf(0.32, [{ t0: 0, spread: 0.05, n: 26, f: [1100, 4200], tau: [0.001, 0.003], amp: 1, pow: 1.2 }, { t0: rnd(0.08, 0.12), spread: 0.06, n: 18, f: [1100, 4200], tau: [0.001, 0.003], amp: 0.7, pow: 1.2 }]),
  straw: () => grainsBuf(0.42, [{ t0: 0, spread: 0.12, n: 170, f: [2400, 9000], tau: [0.0002, 0.0007], amp: 1 }, { t0: rnd(0.1, 0.14), spread: 0.14, n: 120, f: [2400, 9000], tau: [0.0002, 0.0007], amp: 0.7 }]),
  leaves: () => grainsBuf(0.4, [{ t0: 0, spread: 0.1, n: 150, f: [1800, 7000], tau: [0.0003, 0.0011], amp: 1 }, { t0: rnd(0.09, 0.13), spread: 0.12, n: 110, f: [1800, 7000], tau: [0.0003, 0.0011], amp: 0.8 }]),
  frost: () => grainsBuf(0.36, [{ t0: 0.01, spread: 0.16, n: 140, f: [900, 3600], tau: [0.0005, 0.002], amp: 1, even: true, shape: (u) => Math.min(1, u * 4) }]),
  grass: () => grainsBuf(0.3, [{ t0: 0, spread: 0.12, n: 40, f: [3000, 8000], tau: [0.0002, 0.0005], amp: 0.6, even: true }]),
  dirt: () => grainsBuf(0.25, [{ t0: 0, spread: 0.04, n: 18, f: [500, 2200], tau: [0.0008, 0.002], amp: 0.8 }, { t0: 0.1, spread: 0.04, n: 10, f: [500, 2200], tau: [0.0008, 0.002], amp: 0.5 }]),
};
const STEP_SMP = { // surface: [recording, its settings]
  wood: ['step_wood', { gain: 0.5 }], stone: ['step_stone', { gain: 0.42, rate: 0.95 }], frost: ['step_snow', { gain: 0.5 }],
  grass: ['step_grass', { gain: 0.45 }], gravel: ['step_dirt', { gain: 0.5, rate: 1.06, hp: 250 }], pebble: ['step_dirt', { gain: 0.45, rate: 1.15, hp: 300 }],
  dirt: ['step_dirt', { gain: 0.42, rate: 0.92, lp: 4500 }], straw: ['step_grass', { gain: 0.32, rate: 0.9 }], leaves: ['step_grass', { gain: 0.35, rate: 1.05 }],
};
function footstep(t, surf, pan = 0, gain = 1) {
  if (!surf) return;
  const out = vox(pan, gain, 1);
  const [key, so] = STEP_SMP[surf] || [];
  if (key && smp(key, t, out, Object.assign({ quiet: true }, so))) {
    if (surf === 'wood' && Math.random() < 0.15) smp('creak', t + 0.04, out, { gain: 0.12, rate: rnd(0.9, 1.2), dur: 0.5, quiet: true });   // a board gives
    if (surf === 'straw' || surf === 'leaves') playBuf(variant('step_' + surf, 6, STEPS[surf]), t, out, { rate: rnd(0.9, 1.12), hp: surf === 'straw' ? 1500 : 900, gain: 0.25 }); // the crisp layer on top
    return;
  }
  if (surf === 'wood') {
    strike(t, out, 'thud', { gain: 0.5, scale: rnd(0.9, 1.25), click: 0.25, clickF: 1800 });
    strike(t + rnd(0.07, 0.11), out, 'thud', { gain: 0.25, scale: rnd(1.1, 1.5), click: 0.15 });
    if (Math.random() < 0.22) creak(t + 0.05, out, rnd(0.22, 0.5), rnd(35, 60), rnd(70, 130), WOODBODY, 0.22);
    return;
  }
  if (surf === 'stone') {
    strike(t, out, 'stone', { gain: 0.18, scale: rnd(0.9, 1.3), click: 0.5, clickF: 3000 });
    nz(t + 0.01, out, { dur: 0.06, a: 0.01, peak: 0.08, hp: 2800 });
    strike(t + rnd(0.07, 0.1), out, 'stone', { gain: 0.1, scale: rnd(1.1, 1.5), click: 0.3, clickF: 3000 });
    return;
  }
  const b = variant('step_' + surf, 6, STEPS[surf]);
  const o = { gravel: { hp: 500, gain: 0.55 }, pebble: { hp: 400, gain: 0.5 }, straw: { hp: 1500, gain: 0.42 }, leaves: { hp: 900, gain: 0.5 }, frost: { hp: 400, lp: 5000, gain: 0.5 }, grass: { hp: 1800, gain: 0.35 }, dirt: { lp: 3000, gain: 0.4 } }[surf];
  playBuf(b, t, out, Object.assign({ rate: rnd(0.9, 1.12) }, o));
  if (surf === 'grass') nz(t, out, { col: 'pink', dur: 0.14, a: 0.03, peak: 0.12, hp: 2500 });
  // the body's weight landing, under every outdoor step
  strike(t, out, 'thud', { gain: surf === 'straw' ? 0.18 : 0.32, scale: rnd(0.6, 0.85), click: 0, decay: 0.7 });
}
function walk(t, surf, n, pan0 = 0, gap = 0.5) {
  for (let i = 0; i < n; i++) footstep(t + i * gap * rnd(0.92, 1.08), surf, pan0 + (i % 2 ? 0.12 : -0.12), (0.75 + 0.25 * (i / Math.max(1, n - 1))));
}

/* ---------- doors and the gate ---------- */
function doorOpen(t, out, o = {}) {
  if (smp('door_open', t, out, { gain: 0.55 * (o.creak ? o.creak / 0.3 : 1) })) return;
  strike(t, out, 'metal', { gain: 0.07, scale: rnd(0.55, 0.7), decay: 0.15, click: 0.5, clickF: 3500 });         // the latch lifts
  creak(t + 0.08, out, rnd(0.45, 0.85), rnd(40, 60), rnd(110, 170), HINGE, o.creak || 0.35);                     // the hinge
  nz(t + 0.1, out, { col: 'pink', dur: 0.5, a: 0.2, peak: 0.05, lp: 500 });                                      // air moving
}
function doorClose(t, out, heavy = 1) {
  if (smp('door_close', t, out, { gain: 0.6 * Math.min(1.3, heavy), rate: heavy > 1 ? 0.85 : 1 })) return;
  strike(t, out, 'thud', { gain: 0.55 * heavy, scale: rnd(0.75, 0.95), click: 0.4, clickF: 1200, decay: 1.4 });
  strike(t + 0.012, out, 'wood', { gain: 0.25 * heavy, scale: rnd(0.9, 1.1) });
  strike(t + 0.03, out, 'metal', { gain: 0.05, scale: rnd(0.6, 0.7), decay: 0.12, click: 0.4, clickF: 3500 });    // latch drops
}
function gateSwing(t, out) {
  if (smpTakes('hinge')) { // chain off the post, the long iron groan, against the stop
    if (!smp('chain', t, out, { gain: 0.3, dur: 0.7 })) smp('keys', t, out, { gain: 0.3 });
    smp('hinge', t + 0.5, out, { gain: 0.6, rate: rnd(0.62, 0.72) });
    smp('iron_close', t + 2.0, out, { gain: 0.35, rate: 0.8 });
    return;
  }
  // chain off the post, link by link
  const n = 5 + Math.floor(Math.random() * 4);
  for (let i = 0; i < n; i++) strike(t + i * rnd(0.04, 0.09), out, 'link', { gain: rnd(0.03, 0.07), scale: rnd(0.7, 1.3), decay: rnd(0.6, 1.4), click: 0.4, clickF: 4000 });
  creak(t + 0.55, out, rnd(1.1, 1.6), rnd(16, 24), rnd(45, 70), GATEBODY, 0.45, { wob: 0.35 });                     // the long iron groan
  strike(t + 2.0, out, 'iron', { gain: 0.12, scale: rnd(1.4, 1.7), decay: 0.7, click: 0.5 });                     // against the stop
}
function barnDoor(t, out) {
  if (smpTakes('hinge')) { smp('latch', t, out, { gain: 0.35, rate: 0.8 }); smp('hinge', t + 0.15, out, { gain: 0.5, rate: rnd(0.5, 0.58), lp: 3000 }); smp('creak', t + 0.4, out, { gain: 0.25, rate: 0.7 }); return; }
  strike(t, out, 'iron', { gain: 0.06, scale: 2.2, decay: 0.3, click: 0.4 });
  creak(t + 0.1, out, rnd(1.0, 1.4), rnd(22, 30), rnd(55, 80), [[300, 6, 1], [700, 7, 0.6], [1500, 6, 0.3]], 0.45);
  nz(t + 0.1, out, { col: 'brown', dur: 1.2, a: 0.3, peak: 0.12, lp: 300 });
}
function trapdoor(t, out) {
  if (smpTakes('creak')) { smp('creak', t, out, { gain: 0.45, rate: rnd(0.8, 0.95) }); smp('wood_heavy', t + 0.75, out, { gain: 0.7 }); return; }
  creak(t, out, rnd(0.5, 0.8), rnd(30, 45), rnd(80, 120), WOODBODY, 0.4);
  strike(t + 0.75, out, 'thud', { gain: 0.6, scale: 0.7, decay: 1.6, click: 0.3 });
}
function fxWalk(from, to) {
  if (!fxOn()) return;
  const sa = surfaceOf(from), sb = surfaceOf(to);
  const space = roomSpace(to);
  if (!sa || !sb || !fxBudget(3)) { setSpace(space); return; }
  const outA = roomOutdoor(from), outB = roomOutdoor(to);
  let t = T(0.02);
  const nA = 2 + (Math.random() < 0.5 ? 1 : 0);
  walk(t, sa, nA, 0, rnd(0.46, 0.54)); t += nA * 0.5;
  const via = (G.C.rooms[from].exits || []).find((e) => e.to === to);
  const vias = (via && via.via) || [];
  const out = vox(0, 1, 1);
  let doorT = 0;
  if (vias.includes('gate') || (from === 'gate' && to === 'land') || (from === 'land' && to === 'gate')) { gateSwing(t, out); doorT = 2.3; }
  else if ((from === 'barn' || to === 'barn') && outA !== outB) { barnDoor(t, out); doorClose(t + 1.5, out, 1.3); doorT = 1.9; }
  else if (from === 'cellar' || to === 'cellar') { trapdoor(t, out); doorT = 1.0; }
  else if (outA !== outB || vias.some((v) => /door|fridge|house/.test(v)) || (!outA && !outB)) { doorOpen(t, out, { creak: outA !== outB ? 0.35 : 0.22 }); doorClose(t + rnd(1.0, 1.3), out, outA !== outB ? 1 : 0.6); doorT = 1.5; }
  setTimeout(() => setSpace(space), (t - SND.ctx.currentTime + doorT * 0.6) * 1000);
  t += doorT;
  walk(t, sb, 2 + (Math.random() < 0.5 ? 1 : 0), 0, rnd(0.46, 0.54));
}

/* ---------- what things are made of ---------- */
const MATERIALS = [
  ['egg', /egg/],
  ['soft', /cheese\b|soft_cheese|butter|bread|loaf|squash|corn\b/],
  ['clay', /claypot|clay pot|crock|jug\b|lye_water|kraut/],
  ['pail', /bucket|pail|water_bucket|manure_bucket|compost_bucket/],
  ['glass', /jar|bottle|ketchup|hot_sauce|honey|loupe|lamp|thermometer/],
  ['metal', /key|knife|skillet|pots?\b|soap_pot|whistle|wire|radio|trout_line|pump_leather|pump_soaked|cl_rush/],
  ['clay', /crock|claypot|jug|ember_pot|lye_water|kraut/],
  ['stone', /stone|warmstone|flint|sunclock/],
  ['liquid', /milk|water|vinegar|brine|cream|yogurt|tea|clabber|whey|rennet|spring_water|starter/],
  ['wood', /\bwood\b|dry_wood|wet_wood|kindling|bow\b|fiddle|stick|drill|plough|pitchfork|hive_box|panels|board|spindle|wood_quarters/],
  ['paper', /note|letter|page|flyer|map|book|echo_page|crayon/],
  ['cloth', /cloth|rug|rag|sweater|hide|gut|chord|hailcloth|candles|tallow|soap/],
  ['rattle', /bean|seed|corn|humseed|oldseed|crow_bead|crow_button|nixtamal/],
  ['sack', /\b(flour|salt|lime|ash|masa|sugar)\b/],
  ['dry', /grass|leaves|straw|greens|herbs|nettles\b|cattail|tinder|dried|rush|feather|mushroom/],
  ['wet', /trout|meat|haunch|backstrap|charcuterie|dough|clay_soil|clay|manure/],
];
function materialOf(id) {
  const it = (G && G.C && G.C.items.items && G.C.items.items[id]) || {};
  const s = (id + ' ' + (it.name || '')).toLowerCase();
  for (const [m, re] of MATERIALS) if (re.test(s)) return m;
  return 'soft';
}
// lifting a thing (put=false) or setting it down (put=true)
function handle(id, put, pan = 0) {
  if (!fxOn() || !fxBudget(0.7)) return;
  const m = materialOf(id), t = T(), out = vox(pan, 1, 0.8), k = put ? 1 : 0.55;
  if (handleRec(m, id, put, t, out, k)) return;
  switch (m) {
    case 'pail': strike(t, out, 'pail', { gain: 0.09 * k, scale: rnd(0.9, 1.1), click: 0.5 }); if (put) strike(t, out, 'thud', { gain: 0.3, click: 0 }); else creak(t + 0.05, out, 0.18, 120, 90, [[2400, 12, 1], [3900, 14, 0.5]], 0.1); break;
    case 'glass': strike(t, out, 'glass', { gain: 0.06 * k, scale: rnd(0.85, 1.2), click: 0.6, clickF: 5000 }); break;
    case 'metal': strike(t, out, 'metal', { gain: 0.07 * k, scale: rnd(0.7, 1.1), decay: put ? 1 : 0.5, click: 0.5 }); break;
    case 'clay': strike(t, out, 'clay', { gain: 0.22 * k, scale: rnd(0.85, 1.15) }); break;
    case 'stone': strike(t, out, 'stone', { gain: 0.3 * k, scale: rnd(0.8, 1.2) }); if (put) strike(t, out, 'thud', { gain: 0.3, click: 0 }); break;
    case 'liquid': slosh(t, out, put ? 0.5 : 0.35); strike(t, out, 'clay', { gain: 0.12 * k }); break;
    case 'wood': strike(t, out, Math.random() < 0.5 ? 'wood' : 'hollow', { gain: 0.3 * k, scale: rnd(0.8, 1.3) }); if (put) strike(t + rnd(0.05, 0.1), out, 'wood', { gain: 0.12, scale: rnd(1.1, 1.4) }); break;
    case 'paper': paper(t, out, put ? 0.25 : 0.35); break;
    case 'cloth': cloth(t, out, put ? 0.25 : 0.3); break;
    case 'rattle': rattle(t, out, put ? 1 : 2); break;
    case 'sack': nz(t, out, { col: 'brown', dur: 0.12, a: 0.01, peak: put ? 0.4 : 0.2, lp: 600 }); cloth(t, out, 0.15); break;
    case 'dry': playBuf(variant('dry', 4, () => grainsBuf(0.35, [{ t0: 0, spread: 0.2, n: 120, f: [2500, 9000], tau: [0.0002, 0.0006], amp: 1, even: true }])), t, out, { hp: 2000, gain: 0.3 }); break;
    case 'wet': nz(t, out, { col: 'brown', dur: 0.09, a: 0.004, peak: 0.45, lp: 900, f: 450, q: 1.5 }); bubbleBits(t + 0.02, out, 3, 0.1); break;
    case 'egg': strike(t, out, 'clay', { gain: 0.06, scale: 1.8, decay: 0.4 }); strike(t + 0.09, out, 'clay', { gain: 0.04, scale: 1.9, decay: 0.4 }); break;
    default: nz(t, out, { col: 'brown', dur: 0.08, a: 0.005, peak: put ? 0.3 : 0.18, lp: 700 }); cloth(t, out, 0.12);
  }
}
// the recorded version of lifting or setting down; false when it should be synthesized
function handleRec(m, id, put, t, out, k) {
  const q = { quiet: !put };
  switch (m) {
    case 'pail': return smp('pail', t, out, Object.assign({ gain: 0.45 * k, rate: put ? 0.9 : 1.05 }, q));
    case 'glass': return smp('glass', t, out, Object.assign({ gain: 0.4 * k }, q));
    case 'metal': return /key/.test(id) ? smp('keys', t, out, { gain: 0.4 }) : /knife/.test(id) ? smp('unsheath', t, out, { gain: 0.35 }) : smp(put ? 'metal' : 'tin', t, out, Object.assign({ gain: 0.4 * k }, q));
    case 'clay': return smp('clay', t, out, Object.assign({ gain: 0.45 * k, rate: rnd(0.85, 1) }, q));
    case 'stone': return smp('stone', t, out, Object.assign({ gain: 0.45 * k, lp: 5000, rate: 0.9 }, q));
    case 'liquid': if (!smpTakes('clay')) return false; smp('clay', t, out, { gain: 0.3 * k, quiet: true }); slosh(t + 0.03, out, put ? 0.4 : 0.3); return true;
    case 'wood': return smp(put ? 'wood_knock' : 'wood_light', t, out, Object.assign({ gain: (put ? 0.5 : 0.4) * k + 0.1 }, q));
    case 'paper': return smp(put ? 'paper' : 'page', t, out, { gain: 0.45, quiet: true });
    case 'cloth': return smp('cloth', t, out, { gain: 0.45, quiet: true });
    case 'rattle': return smp('rattle', t, out, { gain: 0.4, dur: put ? 0.5 : 0.9, quiet: true });
    case 'sack': if (!smpTakes('soft')) return false; smp('soft', t, out, { gain: put ? 0.6 : 0.35, rate: 0.85, quiet: true }); smp('cloth', t, out, { gain: 0.25, quiet: true }); return true;
    case 'dry': return false;
    case 'wet': return smp('mud', t, out, { gain: 0.4, quiet: true });
    case 'egg': return smp('clay', t, out, { gain: 0.18, rate: 1.7, quiet: true });
    default: if (!smpTakes('soft')) return false; smp('soft', t, out, { gain: put ? 0.45 : 0.25, quiet: true }); smp('leather', t, out, { gain: 0.2, quiet: true }); return true;
  }
}
function paper(t, out, g = 0.3) {
  if (smp(g >= 0.3 ? 'page' : 'paper', t, out, { gain: Math.min(0.6, g * 1.6), quiet: true })) return;
  playBuf(variant('paper', 5, () => grainsBuf(0.45, [{ t0: 0, spread: 0.25, n: 110, f: [2000, 8500], tau: [0.0002, 0.0007], amp: 1, even: true, shape: (u) => Math.sin(Math.PI * Math.min(1, u * 1.3)) }])), t, out, { hp: 1200, gain: g });
  nz(t + 0.05, out, { col: 'pink', dur: 0.25, a: 0.1, peak: g * 0.25, hp: 1500 });
  nz(t + 0.32, out, { col: 'pink', dur: 0.05, a: 0.004, peak: g * 0.5, f: 700, q: 1 }); // the leaf settles
}
function cloth(t, out, g = 0.3) {
  if (smp('cloth', t, out, { gain: Math.min(0.6, g * 1.5), quiet: true })) return;
  nz(t, out, { col: 'pink', dur: 0.3, a: 0.08, peak: g * 0.5, f: rnd(1600, 2600), q: 0.6 });
  playBuf(variant('cloth', 4, () => grainsBuf(0.35, [{ t0: 0, spread: 0.25, n: 50, f: [1200, 4000], tau: [0.0008, 0.002], amp: 1, even: true }])), t, out, { gain: g * 0.4, lp: 5000 });
}
function rattle(t, out, shakes = 2) {
  if (smp('rattle', t, out, { gain: 0.4, dur: 0.35 + shakes * 0.25, quiet: true })) return;
  for (let i = 0; i < shakes; i++) playBuf(variant('rattle', 4, () => grainsBuf(0.15, [{ t0: 0, spread: 0.06, n: 45, f: [2800, 7500], tau: [0.0003, 0.0008], amp: 1 }])), t + i * 0.16, out, { hp: 2000, gain: 0.35 });
}
function slosh(t, out, g = 0.4) {
  if (smp('splash', t, out, { gain: g * 0.6, rate: rnd(0.75, 0.9), lp: 2600, dur: 0.6, quiet: true })) return;
  const ctx = SND.ctx; const s = ctx.createBufferSource(); s.buffer = noiseBuf('brown'); s.loop = true;
  const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.Q.value = 2.5; bf.frequency.setValueAtTime(320, t);
  bf.frequency.linearRampToValueAtTime(rnd(650, 900), t + 0.18); bf.frequency.linearRampToValueAtTime(rnd(300, 420), t + 0.45);
  const gg = ctx.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(g, t + 0.06); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
  s.connect(bf); bf.connect(gg); gg.connect(out); s.start(t, Math.random() * 3); s.stop(t + 0.6);
  bubbleBits(t + 0.1, out, 4, 0.12);
}
function bubbleBits(t, out, n, g) { playBuf(variant('bb', 4, () => bubblesBuf(0.4, 30, [500, 2200])), t, out, { gain: g * n / 4 }); }

/* ---------- fire ---------- */
function crackleBits(t, out, n, spanS, g = 0.3, grow = false) {
  for (let i = 0; i < n; i++) {
    const u = grow ? Math.sqrt(Math.random()) : Math.random(), tt = t + u * spanS;
    const a = g * (grow ? 0.25 + 0.75 * u : 1) * Math.pow(Math.random(), 1.5);
    strike(tt, out, 'link', { gain: a * 0.4, scale: rnd(0.3, 1.2), decay: rnd(0.02, 0.06), click: 1, clickF: rnd(1500, 5000), clickD: 0.002 });
  }
}
function fireCatch(t, out, big = 1) {
  if (smp('fire_catch', t, out, { gain: 0.55 * big, lp: 6000 })) { crackleBits(t + 0.3, out, Math.round(16 * big), 2.6, 0.4, true); return; }
  nz(t, out, { col: 'brown', dur: 1.4, a: 0.5, peak: 0.35 * big, lp: 250, f: 300, f2: 900, q: 0.7 });   // whoomph as it takes
  nz(t + 0.2, out, { col: 'pink', dur: 2.0, a: 0.8, peak: 0.06 * big, hp: 3000 });                      // hiss
  crackleBits(t + 0.2, out, Math.round(26 * big), 2.6, 0.5, true);
}
function matchStrike(t, out) {
  if (smp('match', t, out, { gain: 0.5 })) return;
  playBuf(variant('match', 3, () => grainsBuf(0.12, [{ t0: 0, spread: 0.1, n: 90, f: [1500, 6000], tau: [0.0002, 0.0006], amp: 1, even: true }])), t, out, { hp: 1200, gain: 0.5 });
  nz(t + 0.08, out, { col: 'brown', dur: 0.6, a: 0.02, peak: 0.3, lp: 1400, f: 900, f2: 300, q: 0.6 });  // the flare
  nz(t + 0.08, out, { col: 'white', dur: 0.4, a: 0.01, peak: 0.05, hp: 4000 });
}
function drillStroke(t, out, heat = 0) {
  // spindle in the notch: a dry rasp that rises in pitch as the wood heats, with a squeak of stick-slip
  if (smp('creak', t, out, { gain: 0.22 + 0.12 * heat, rate: 1.5 + 1.1 * heat, at: rnd(0, 0.15), dur: 0.17, hp: 600, quiet: true })) {
    nz(t, out, { col: 'pink', dur: 0.14, a: 0.05, peak: 0.12, f: 700 + 1500 * heat, q: 2.2, lin: true });                    // the dry rasp under it
    if (heat > 0.65) nz(t + 0.05, out, { col: 'white', dur: 0.2, a: 0.05, peak: 0.03 * heat, hp: 5000 });
    return;
  }
  nz(t, out, { col: 'pink', dur: 0.14, a: 0.05, peak: 0.25, f: 700 + 1500 * heat, q: 2.2, lin: true });
  creak(t, out, 0.16, 90 + 160 * heat, 120 + 220 * heat, [[1100 + 900 * heat, 5, 1], [2400, 6, 0.5]], 0.18);
  if (heat > 0.65) nz(t + 0.05, out, { col: 'white', dur: 0.2, a: 0.05, peak: 0.03 * heat, hp: 5000 });  // smoke hissing off the dust
}
function breath(t, out, dur = 1.2, g = 0.18) {
  if (smp('blow', t, out, { gain: g * 2.4, rate: rnd(0.8, 0.95), lp: 2500, quiet: true })) return;
  nz(t, out, { col: 'pink', dur, a: dur * 0.4, peak: g, f: 520, q: 0.8, lp: 1600, lin: true });
}
function emberToFlame(t, out) {
  crackleBits(t, out, 6, 1.2, 0.12);
  breath(t + 0.3, out, 1.3, 0.16); breath(t + 1.9, out, 1.4, 0.2);
  fireCatch(t + 3.0, out, 0.8);
}
function stoveDoor(t, out, close = true) {
  if (smp('iron_open', t, out, { gain: 0.45 })) { if (close) smp('iron_close', t + 0.9, out, { gain: 0.5 }); return; }
  strike(t, out, 'iron', { gain: 0.12, scale: rnd(1.6, 1.9), decay: 0.35, click: 0.6 });                    // latch
  creak(t + 0.05, out, 0.35, 70, 120, [[900, 10, 1], [2100, 12, 0.5]], 0.15);                              // iron hinge
  if (close) strike(t + 0.9, out, 'iron', { gain: 0.25, scale: rnd(0.95, 1.1), decay: 0.6, click: 0.8 });   // clank shut
}

/* ---------- water work ---------- */
function pourInto(t, out, dur = 1.6, g = 0.2) {
  const ctx = SND.ctx;
  if (smpTakes('loop_pour')) { // a real pour, through the vessel's note rising as it fills
    const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.Q.value = 3; pk.gain.value = 8; pk.connect(out);
    pk.frequency.setValueAtTime(rnd(320, 420), t); pk.frequency.exponentialRampToValueAtTime(rnd(1300, 1700), t + dur);
    smp('loop_pour', t, pk, { loop: true, dur, fade: 0.08, gain: g * 2.6, rate: rnd(0.9, 1.1) });
    return;
  } const s = ctx.createBufferSource(); s.buffer = variant('pour', 3, () => bubblesBuf(2.2, 260, [700, 2600], { skew: 1 }));
  const bf = ctx.createBiquadFilter(); bf.type = 'peaking'; bf.Q.value = 4; bf.gain.value = 9;
  bf.frequency.setValueAtTime(rnd(280, 380), t); bf.frequency.exponentialRampToValueAtTime(rnd(1300, 1700), t + dur); // the vessel's note rises as it fills
  const gg = ctx.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(g, t + 0.08); gg.gain.setValueAtTime(g, t + dur - 0.2); gg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(bf); bf.connect(gg); gg.connect(out); s.start(t); s.stop(t + dur + 0.05);
  nz(t, out, { col: 'pink', dur, a: 0.05, peak: g * 0.18, f: 900, f2: 2200, q: 1.5, lin: true });
}
function splash(t, out, g = 0.5) {
  if (smp('splash', t, out, { gain: Math.min(0.8, g * 1.2), lp: 9000 })) return;
  nz(t, out, { col: 'white', dur: 0.35, a: 0.005, peak: g * 0.5, lp: 4500, hp: 300 });
  nz(t, out, { col: 'brown', dur: 0.2, a: 0.005, peak: g * 0.6, lp: 500 });
  playBuf(variant('splash', 3, () => bubblesBuf(0.9, 90, [300, 2400], { env: (u) => Math.exp(-u * 4) })), t + 0.02, out, { gain: g * 0.6 });
  playBuf(variant('drops', 3, () => bubblesBuf(1.0, 14, [900, 3000], { env: (u) => (u > 0.15 ? Math.exp(-(u - 0.15) * 3) : 0) })), t, out, { gain: g * 0.4 });
}
function pump(t, out) {
  if (smpTakes('creak')) {
    for (let i = 0; i < 3; i++) {
      const tt = t + i * 0.75;
      smp('creak', tt, out, { gain: 0.3, rate: rnd(1.2, 1.4), dur: 0.32, quiet: true });                                  // dry handle
      smp('metal', tt + 0.3, out, { gain: 0.15, rate: 1.3, quiet: true });
      if (i > 0) smp('plop', tt + 0.35, out, { gain: 0.25, rate: 0.6, quiet: true });                                     // the gush comes up
    }
    splash(t + 1.9, out, 0.3); pourInto(t + 1.9, out, 1.2, 0.18);
    return;
  }
  for (let i = 0; i < 3; i++) {
    const tt = t + i * 0.75;
    creak(tt, out, 0.28, 150, 260, [[1500, 10, 1], [3100, 12, 0.5]], 0.12);                                 // dry handle
    strike(tt + 0.3, out, 'iron', { gain: 0.06, scale: 2.4, decay: 0.2, click: 0.3 });
    if (i > 0) nz(tt + 0.35, out, { col: 'brown', dur: 0.45, a: 0.06, peak: 0.25, f: 500, f2: 900, q: 2 });   // the gush comes up
  }
  splash(t + 1.9, out, 0.3); pourInto(t + 1.9, out, 1.2, 0.18);
}
function milkSquirt(t, out, fill = 0) {
  const ring = Math.max(0, 1 - fill * 3);
  if (smpTakes('tin')) {
    nz(t, out, { col: 'white', dur: 0.12, a: 0.008, peak: 0.1, f: 3000 - 1600 * fill, q: 1.2 });                          // the jet
    if (ring > 0) smp('tin', t + 0.02, out, { gain: 0.3 * ring, rate: rnd(1.1, 1.3), quiet: true });                        // ringing on bare tin
    if (fill > 0.15) smp('plop', t + 0.03, out, { gain: 0.08 + 0.14 * fill, rate: rnd(1.6, 2.1), hp: 400, quiet: true });   // into froth
    return;
  }
  nz(t, out, { col: 'white', dur: 0.12, a: 0.008, peak: 0.12, f: 3000 - 1600 * fill, q: 1.2 });                // the jet
  if (ring > 0) strike(t + 0.02, out, 'pail', { gain: 0.08 * ring, scale: rnd(1.0, 1.15), click: 0.4, clickF: 5000 }); // ringing on bare tin
  if (fill > 0.15) { nz(t + 0.02, out, { col: 'pink', dur: 0.18, a: 0.02, peak: 0.12 * fill, f: 1400 - 600 * fill, q: 1.5 }); bubbleBits(t + 0.03, out, 2 + 4 * fill, 0.08); } // into froth
}

/* ---------- wood, soil, kitchen work ---------- */
function chop(t, out) {
  if (smp('chop', t, out, { gain: 0.75 })) { smp('wood_fall', t + rnd(0.32, 0.42), out, { gain: 0.4 }); return; }   // the axe bites, the halves fall
  strike(t, out, 'wood', { gain: 0.6, scale: rnd(0.7, 0.85), click: 1, clickF: 1500 });                     // the axe bites
  nz(t, out, { col: 'brown', dur: 0.05, a: 0.002, peak: 0.5, lp: 1500 });
  playBuf(variant('crack', 4, () => grainsBuf(0.14, [{ t0: 0, spread: 0.035, n: 80, f: [700, 4500], tau: [0.0005, 0.002], amp: 1 }])), t + 0.02, out, { gain: 0.55 }); // the grain tears open
  strike(t + rnd(0.32, 0.4), out, 'hollow', { gain: 0.3, scale: rnd(0.9, 1.2) });                             // the halves fall
  strike(t + rnd(0.45, 0.6), out, 'hollow', { gain: 0.22, scale: rnd(1.0, 1.3) });
}
function knock(t, out, kind = 'wood', n = 3) {
  if (smpTakes('wood_knock')) { for (let i = 0; i < n; i++) smp(kind === 'thud' ? 'wood_heavy' : 'wood_knock', t + i * rnd(0.17, 0.21), out, { gain: 0.6, rate: kind === 'hollow' ? 0.8 : 1, quiet: i > 0 }); return; }
  for (let i = 0; i < n; i++) strike(t + i * rnd(0.17, 0.21), out, kind, { gain: kind === 'hollow' ? 0.4 : 0.45, scale: rnd(0.95, 1.05), click: 0.6, clickF: 1800 });
}
function dig(t, out, n = 2) {
  for (let i = 0; i < n; i++) {
    const tt = t + i * 1.1;
    if (smp('step_dirt', tt, out, { gain: 0.5, rate: 0.75, quiet: true })) {                                                  // steel into soil, a boot on the blade
      smp('mud', tt + 0.22, out, { gain: 0.25, rate: 0.8, lp: 2500, quiet: true });
      playBuf(variant('spill', 4, () => grainsBuf(0.5, [{ t0: 0, spread: 0.4, n: 90, f: [350, 2000], tau: [0.001, 0.003], amp: 1, even: true, shape: (u) => Math.exp(-u * 3) }])), tt + 0.6, out, { gain: 0.3 }); // tossed
      continue;
    }
    nz(tt, out, { col: 'white', dur: 0.15, a: 0.01, peak: 0.1, f: 3400, q: 3 });                               // steel into soil
    strike(tt, out, 'metal', { gain: 0.03, scale: 0.6, decay: 0.2, click: 0 });
    playBuf(variant('soil', 4, () => grainsBuf(0.3, [{ t0: 0, spread: 0.12, n: 60, f: [400, 2400], tau: [0.001, 0.003], amp: 1 }])), tt + 0.02, out, { gain: 0.45 });
    strike(tt + 0.25, out, 'thud', { gain: 0.3, scale: 0.7, click: 0 });                                       // a boot on the blade
    playBuf(variant('spill', 4, () => grainsBuf(0.5, [{ t0: 0, spread: 0.4, n: 90, f: [350, 2000], tau: [0.001, 0.003], amp: 1, even: true, shape: (u) => Math.exp(-u * 3) }])), tt + 0.6, out, { gain: 0.35 }); // tossed
  }
}
function forkPile(t, out, n = 2) {
  for (let i = 0; i < n; i++) {
    const tt = t + i * 0.9;
    if (smp('mud', tt, out, { gain: 0.45, quiet: true })) { smp('cloth', tt + 0.3, out, { gain: 0.15, hp: 1500, quiet: true }); continue; }
    playBuf(variant('wetcrunch', 4, () => grainsBuf(0.3, [{ t0: 0, spread: 0.1, n: 50, f: [300, 1800], tau: [0.0015, 0.004], amp: 1 }])), tt, out, { gain: 0.45 });
    nz(tt, out, { col: 'brown', dur: 0.25, a: 0.03, peak: 0.25, f: 450, f2: 300, q: 2 });                        // squelch
    playBuf(variant('dry', 4, () => grainsBuf(0.35, [{ t0: 0, spread: 0.2, n: 120, f: [2500, 9000], tau: [0.0002, 0.0006], amp: 1, even: true }])), tt + 0.3, out, { hp: 2000, gain: 0.2 });
  }
}
function squish(t, out, n = 3) {
  for (let i = 0; i < n; i++) {
    const tt = t + i * rnd(0.35, 0.5);
    if (smp('mud', tt, out, { gain: 0.4, rate: rnd(1, 1.2), quiet: true })) continue;
    nz(tt, out, { col: 'brown', dur: 0.22, a: 0.04, peak: 0.35, f: rnd(280, 420), f2: rnd(500, 700), q: 3 });
    bubbleBits(tt + 0.1, out, 2, 0.06);
  }
}
function grind(t, out, turns = 2) {
  if (smp('grind', t, out, { gain: 0.55, dur: turns * 0.85 + 0.3, lp: 7000 })) return;   // stone on stone, the handle going round
  for (let i = 0; i < turns; i++) {
    const tt = t + i * 0.85;
    nz(tt, out, { col: 'brown', dur: 0.7, a: 0.2, peak: 0.35, f: 260, q: 1.5, lin: true });                     // stone on stone
    playBuf(variant('grit', 3, () => grainsBuf(0.8, [{ t0: 0, spread: 0.75, n: 220, f: [700, 3200], tau: [0.0004, 0.0015], amp: 1, even: true, shape: (u) => Math.sin(Math.PI * u) }])), tt, out, { gain: 0.3 });
    creak(tt + 0.1, out, 0.5, 30, 45, WOODBODY, 0.08);                                                            // the handle
  }
}
function sawStrokes(t, out, n = 4) {
  if (smp('saw', t, out, { gain: 0.5, take: 0, dur: n * 0.42, exact: true })) return;
  for (let i = 0; i < n; i++) {
    const tt = t + i * 0.42, push = i % 2 === 0;
    const ctx = SND.ctx; const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = push ? 38 : 30; // teeth catching
    const s = ctx.createBufferSource(); s.buffer = noiseBuf('white'); s.loop = true;
    const am = ctx.createGain(); am.gain.value = 0; o.connect(am.gain); s.connect(am);
    const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = push ? 2600 : 2100; bf.Q.value = 2.5;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(0.25, tt + 0.1); g.gain.linearRampToValueAtTime(0.0001, tt + 0.38);
    am.connect(bf); bf.connect(g); g.connect(out); o.start(tt); s.start(tt, Math.random() * 3); o.stop(tt + 0.4); s.stop(tt + 0.4);
  }
}
function hammer(t, out, n = 3) {
  if (smpTakes('hammer')) { for (let i = 0; i < n; i++) smp('hammer', t + i * rnd(0.42, 0.5), out, { gain: 0.6, quiet: i > 0 }); return; }
  for (let i = 0; i < n; i++) { const tt = t + i * rnd(0.42, 0.5); strike(tt, out, 'metal', { gain: 0.12, scale: rnd(0.8, 0.95), decay: 0.4, click: 1 }); strike(tt, out, 'wood', { gain: 0.35, scale: 0.85 }); }
}
function knifeBoard(t, out, n = 5) { if (smpTakes('knife')) { for (let i = 0; i < n; i++) smp('knife', t + i * rnd(0.2, 0.26), out, { gain: 0.4, quiet: i > 0 }); return; } for (let i = 0; i < n; i++) { const tt = t + i * rnd(0.2, 0.26); strike(tt, out, 'wood', { gain: 0.3, scale: rnd(1.3, 1.6), click: 0.8, clickF: 3000 }); nz(tt - 0.03, out, { col: 'white', dur: 0.03, a: 0.01, peak: 0.04, hp: 4000 }); } }
function sweep(t, out, n = 3) { if (smpTakes('sweep')) { for (let i = 0; i < n; i++) smp('sweep', t + i * rnd(0.45, 0.55), out, { gain: 0.45, quiet: i > 0 }); return; } for (let i = 0; i < n; i++) nz(t + i * 0.5, out, { col: 'pink', dur: 0.3, a: 0.12, peak: 0.22, f: rnd(2500, 3500), q: 0.6, lin: true }); }
function churn(t, out, n = 4) { for (let i = 0; i < n; i++) { const tt = t + i * 0.55; if (!smp('wood_light', tt, out, { gain: 0.3, rate: 0.75, quiet: true })) strike(tt, out, 'hollow', { gain: 0.25, scale: 0.8 }); slosh(tt + 0.05, out, 0.3); } }
function boil(t, out) { if (smp('loop_boil', t, out, { loop: true, dur: 2.6, fade: 0.5, gain: 0.35, lp: 4000 })) return; playBuf(variant('boil', 2, () => bubblesBuf(2.5, 120, [180, 900], { tauMul: 1.5 })), t, out, { gain: 0.16, lp: 2500 }); nz(t, out, { col: 'pink', dur: 2.2, a: 0.4, peak: 0.03, hp: 3000, lin: true }); }
function radioStatic(t, out) {
  if (smp('radio', t, out, { gain: 0.38, dur: 1.7, hp: 300 })) return;
  nz(t, out, { col: 'white', dur: 1.6, a: 0.05, peak: 0.12, f: 1800, q: 0.6, lin: true });
  crackleBits(t, out, 10, 1.5, 0.2);
  const ctx = SND.ctx; const o = ctx.createOscillator(); o.frequency.setValueAtTime(rnd(1200, 2400), t + 0.2); o.frequency.exponentialRampToValueAtTime(rnd(300, 700), t + 1.4);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + 0.2); g.gain.linearRampToValueAtTime(0.012, t + 0.5); g.gain.linearRampToValueAtTime(0.0001, t + 1.5); o.connect(g); g.connect(out); o.start(t + 0.2); o.stop(t + 1.6);
}
function jarLid(t, out) {
  if (smp('jar', t, out, { gain: 0.45 })) { smp('glass', t + 0.45, out, { gain: 0.15, quiet: true }); return; }
  playBuf(variant('twist', 3, () => grainsBuf(0.3, [{ t0: 0, spread: 0.28, n: 40, f: [2500, 6000], tau: [0.001, 0.004], amp: 1, even: true }])), t, out, { gain: 0.25 });
  strike(t + 0.32, out, 'glass', { gain: 0.05, scale: 1.1, decay: 0.5 });
  nz(t + 0.3, out, { col: 'pink', dur: 0.04, a: 0.002, peak: 0.25, f: 900, q: 2 }); // the seal pops
}
function lockKey(t, out) {
  if (smp('keys', t, out, { gain: 0.35, dur: 0.4 })) { smp('lock', t + 0.35, out, { gain: 0.5 }); return; }
  playBuf(variant('keyin', 3, () => grainsBuf(0.22, [{ t0: 0, spread: 0.2, n: 30, f: [3000, 7000], tau: [0.001, 0.003], amp: 1, even: true }])), t, out, { gain: 0.25 });
  strike(t + 0.35, out, 'metal', { gain: 0.1, scale: 0.7, decay: 0.25, click: 1 });
  strike(t + 0.42, out, 'iron', { gain: 0.08, scale: 2.5, decay: 0.2, click: 0.5 });
}
function bite(t, out) {
  if (smp('bite', t, out, { gain: 0.5, quiet: true })) return;
  playBuf(variant('crunch', 3, () => grainsBuf(0.18, [{ t0: 0, spread: 0.06, n: 80, f: [1500, 5000], tau: [0.0004, 0.0012], amp: 1 }])), t, out, { gain: 0.35 });
  nz(t + 0.02, out, { col: 'brown', dur: 0.12, a: 0.01, peak: 0.2, f: 600, q: 1.5 });
}
function doughWork(t, out, tear = false) {
  if (!tear && smp('mud', t + 0.5, out, { gain: 0.2, lp: 1500, rate: 0.8, quiet: true })) { nz(t, out, { col: 'pink', dur: 0.5, a: 0.3, peak: 0.08, lp: 900, lin: true }); return; }
  if (tear && smp('tear', t, out, { gain: 0.4, rate: rnd(0.75, 0.9), lp: 4000 })) return;
  if (tear) { playBuf(variant('tear', 3, () => grainsBuf(0.25, [{ t0: 0, spread: 0.22, n: 100, f: [900, 4500], tau: [0.0005, 0.0015], amp: 1, even: true, shape: (u) => u }])), t, out, { gain: 0.35 }); return; }
  nz(t, out, { col: 'pink', dur: 0.5, a: 0.3, peak: 0.1, lp: 900, lin: true });           // the slow stretch
  nz(t + 0.55, out, { col: 'brown', dur: 0.12, a: 0.01, peak: 0.3, f: 380, q: 2 });       // folded down
  bubbleBits(t + 0.57, out, 2, 0.05);
}

/* ---------- animals: recorded calls (music/sfx), a buzzing source through the shape of a throat as the fallback ----------
   amb: called by an ambience bed, where a recording that isn't decoded yet just waits its turn rather than
   falling back to the synthesized voice. */
function call(key, t, out, gain, amb, o = {}) {
  if (smp(key, t, out, Object.assign({ gain, rate: rnd(0.95, 1.05), quiet: !!amb }, o))) return true;
  return !!(amb && SMP.index);
}
function throat(t, out, o) {
  const ctx = SND.ctx; const dur = o.dur;
  const osc = ctx.createOscillator(); osc.type = 'sawtooth';
  const f0 = o.f0 * rnd(0.94, 1.06); osc.frequency.setValueAtTime(f0 * (o.start || 1), t);
  osc.frequency.linearRampToValueAtTime(f0, t + dur * 0.2); osc.frequency.linearRampToValueAtTime(f0 * (o.end || 0.85), t + dur);
  const src = ctx.createGain(); osc.connect(src);
  if (o.rough) { const n = ctx.createBufferSource(); n.buffer = noiseBuf('white'); n.loop = true; const ng = ctx.createGain(); ng.gain.value = o.rough; n.connect(ng); ng.connect(src); n.start(t, Math.random() * 3); n.stop(t + dur + 0.05); }
  const amp = ctx.createGain(); amp.gain.setValueAtTime(0.0001, t); amp.gain.linearRampToValueAtTime(o.peak || 0.2, t + (o.a || 0.04)); amp.gain.setValueAtTime((o.peak || 0.2) * 0.8, t + dur * 0.7); amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  if (o.trem) { const lf = ctx.createOscillator(); lf.frequency.value = o.trem * rnd(0.9, 1.1); const lg = ctx.createGain(); lg.gain.value = (o.peak || 0.2) * (o.tremDepth || 0.5); lf.connect(lg); lg.connect(amp.gain); lf.start(t); lf.stop(t + dur + 0.05); const fg = ctx.createGain(); fg.gain.value = f0 * 0.04; lf.connect(fg); fg.connect(osc.frequency); }
  const mix = ctx.createGain(); mix.connect(amp); amp.connect(out);
  for (const [f, q, g] of o.formants) { const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = f * rnd(0.95, 1.05); bf.Q.value = q; const gg = ctx.createGain(); gg.gain.value = g; src.connect(bf); bf.connect(gg); gg.connect(mix); }
  osc.start(t); osc.stop(t + dur + 0.05);
}
function goat(t, out, g = 1, amb) { if (call('goat', t, out, 0.5 * g, amb)) return; throat(t, out, { f0: rnd(280, 380), dur: rnd(0.7, 1.1), start: 1.1, end: 0.82, trem: rnd(14, 19), tremDepth: 0.65, peak: 0.28 * g, rough: 0.15, formants: [[620, 7, 1], [1750, 9, 0.6], [2650, 11, 0.3]] }); }
function crow(t, out, g = 1, amb) { if (call('crow', t, out, 0.5 * g, amb)) return; const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) throat(t + i * rnd(0.42, 0.55), out, { f0: rnd(430, 560), dur: rnd(0.28, 0.38), start: 1.05, end: 0.8, peak: 0.22 * g, rough: 0.6, a: 0.02, formants: [[950, 5, 1], [1350, 6, 0.8], [2500, 7, 0.35]] }); }
function duck(t, out, g = 1, amb) { if (call('duck', t, out, 0.45 * g, amb)) return; const n = 2 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) throat(t + i * rnd(0.2, 0.28), out, { f0: rnd(220, 280) * (1 - i * 0.04), dur: rnd(0.14, 0.22), start: 1.2, end: 0.75, peak: 0.25 * g * (1 - i * 0.12), rough: 0.25, a: 0.01, formants: [[750, 6, 1], [1250, 7, 0.9], [2500, 9, 0.4]] }); }
function heron(t, out, g = 1, amb) { if (call('heron', t, out, 0.55 * g, amb, { rate: rnd(0.9, 1.02) })) return; throat(t, out, { f0: rnd(120, 150), dur: rnd(0.45, 0.6), start: 1.25, end: 0.7, peak: 0.3 * g, rough: 0.9, a: 0.015, formants: [[480, 4, 1], [1100, 5, 0.7], [2100, 6, 0.3]] }); }
function hen(t, out, g = 1, song = false, amb) {
  if (call('hen', t, out, 0.42 * g, amb)) { if (song && smpTakes('hen')) smp('hen', t + rnd(0.9, 1.4), out, { gain: 0.36 * g, rate: rnd(0.95, 1.08), quiet: true }); return; }
  const n = song ? 4 : 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) throat(t + i * rnd(0.14, 0.2), out, { f0: rnd(330, 420), dur: 0.08, start: 1.3, end: 0.8, peak: 0.2 * g, rough: 0.2, a: 0.006, formants: [[800, 5, 1], [1600, 6, 0.6]] });
  if (song) throat(t + n * 0.2 + 0.1, out, { f0: rnd(420, 480), dur: 0.45, start: 0.8, end: 1.15, peak: 0.24 * g, rough: 0.3, formants: [[900, 5, 1], [1700, 6, 0.6], [2700, 8, 0.25]] });
}
function purr(t, out, dur = 2.4) {
  if (smp('loop_purr', t, out, { loop: true, dur, fade: 0.5, gain: 0.55, quiet: true })) return;
  const ctx = SND.ctx; const s = ctx.createBufferSource(); s.buffer = noiseBuf('brown'); s.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
  const am = ctx.createGain(); am.gain.value = 0; const lf = ctx.createOscillator(); lf.type = 'square'; lf.frequency.value = rnd(23, 27); const lg = ctx.createGain(); lg.gain.value = 0.5; lf.connect(lg); lg.connect(am.gain);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t);
  for (let k = 0; k < dur; k += 1.2) { g.gain.linearRampToValueAtTime(0.25, t + k + 0.5); g.gain.linearRampToValueAtTime(0.12, t + k + 1.1); } // breathing in and out
  g.gain.linearRampToValueAtTime(0.0001, t + dur);
  s.connect(lp); lp.connect(am); am.connect(g); g.connect(out); s.start(t, Math.random() * 3); lf.start(t); s.stop(t + dur + 0.1); lf.stop(t + dur + 0.1);
}
function whistleNote(t, out, f0, f1, dur, g, fm = 0) {
  const ctx = SND.ctx; const o = ctx.createOscillator(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  if (fm) { const m = ctx.createOscillator(); m.frequency.value = fm; const mg = ctx.createGain(); mg.gain.value = f0 * 0.06; m.connect(mg); mg.connect(o.frequency); m.start(t); m.stop(t + dur + 0.02); }
  const gg = ctx.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(g, t + Math.min(0.02, dur / 3)); gg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(gg); gg.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
const BIRD_KEY = { robin: 'bird_robin', chickadee: 'bird_small', wren: 'bird_small', dove: 'bird_blackbird', blackbird: 'bird_blackbird' };
function songbird(t, out, kind, g = 0.03, amb) {
  if (call(BIRD_KEY[kind] || 'bird_robin', t, out, Math.min(0.5, g * 6.5), amb || g < 0.05, amb ? { lp: rnd(4500, 11000) } : {})) return;
  if (kind === 'chickadee') { whistleNote(t, out, 4000, 3950, 0.28, g); whistleNote(t + 0.36, out, 3400, 3350, 0.32, g); return; }          // fee-bee
  if (kind === 'wren') { const n = 14 + Math.floor(Math.random() * 10), b = rnd(4200, 5600); for (let i = 0; i < n; i++) whistleNote(t + i * 0.045, out, b * (1 + 0.15 * Math.sin(i)), b * 0.8, 0.035, g * 0.8); return; }
  if (kind === 'dove') { [[470, 0.35], [560, 0.5], [500, 0.4], [480, 0.4]].forEach(([f, d], i) => whistleNote(t + [0, 0.45, 1.1, 1.65][i], out, f, f * 0.95, d, g * 1.6, 6)); return; }
  // robin-like carolling: short rising and falling phrases
  const n = 3 + Math.floor(Math.random() * 4); let tt = t;
  for (let i = 0; i < n; i++) { const f = rnd(2000, 3400), d = rnd(0.08, 0.16); whistleNote(tt, out, f, f * rnd(0.8, 1.3), d, g, rnd(0, 40)); tt += d + rnd(0.04, 0.09); }
}
// a stereo drift for a recording that passes by (bees, swallows)
function drift(t, out, dur) {
  const ctx = SND.ctx; if (!ctx.createStereoPanner) return out;
  const p = ctx.createStereoPanner(), p0 = rnd(-0.9, 0.9); p.pan.setValueAtTime(p0, t); p.pan.linearRampToValueAtTime(clamp1(-p0 * rnd(0.4, 1)), t + dur); p.connect(out); return p;
}
function swifts(t, out, g = 0.03, amb) {
  if (call('swallow', t, drift(t, out, 2), Math.min(0.5, g * 11), amb || g < 0.04, { hp: 1200 })) return;   // swallows wheeling over
  const ctx = SND.ctx; const n = 2 + Math.floor(Math.random() * 4);
  for (let i = 0; i < n; i++) {
    const tt = t + rnd(0, 0.8), dur = rnd(0.4, 0.8), f = rnd(5200, 7200);
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(f, tt); o.frequency.linearRampToValueAtTime(f * rnd(0.8, 0.92), tt + dur);
    const m = ctx.createOscillator(); m.frequency.value = rnd(35, 55); const mg = ctx.createGain(); mg.gain.value = f * 0.08; m.connect(mg); mg.connect(o.frequency);
    const am = ctx.createGain(); am.gain.setValueAtTime(0.0001, tt); am.gain.linearRampToValueAtTime(g, tt + 0.05); am.gain.exponentialRampToValueAtTime(0.0001, tt + dur);
    let head = am; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); const p0 = rnd(-1, 1); p.pan.setValueAtTime(p0, tt); p.pan.linearRampToValueAtTime(clamp1(-p0 * 0.8), tt + dur); am.connect(p); head = p; }
    o.connect(am); head.connect(out); o.start(tt); m.start(tt); o.stop(tt + dur + 0.02); m.stop(tt + dur + 0.02);
  }
}
function beeFly(t, out, g = 0.05, amb) {
  if (call('bee', t, drift(t, out, 2.6), Math.min(0.5, g * 6), amb || g < 0.06, { rate: rnd(0.9, 1.1) })) return;
  const ctx = SND.ctx; const dur = rnd(1.2, 2.4), f = rnd(200, 250);
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.04, t); o.frequency.linearRampToValueAtTime(f * 0.96, t + dur); // a little Doppler
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
  const am = ctx.createGain(); am.gain.setValueAtTime(0.0001, t); am.gain.linearRampToValueAtTime(g, t + dur * 0.45); am.gain.linearRampToValueAtTime(0.0001, t + dur);
  let head = am; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); const p0 = rnd(-1, 1); p.pan.setValueAtTime(p0, t); p.pan.linearRampToValueAtTime(clamp1(-p0), t + dur); am.connect(p); head = p; }
  o.connect(lp); lp.connect(am); head.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function cricketChirp(t, out, f, g = 0.012, pulses = 3) {
  const ctx = SND.ctx;
  for (let i = 0; i < pulses; i++) {
    const tt = t + i * 0.034, o = ctx.createOscillator(); o.frequency.value = f;
    const gg = ctx.createGain(); gg.gain.setValueAtTime(0.0001, tt); gg.gain.linearRampToValueAtTime(g, tt + 0.004); gg.gain.setValueAtTime(g, tt + 0.014); gg.gain.linearRampToValueAtTime(0.0001, tt + 0.02);
    o.connect(gg); gg.connect(out); o.start(tt); o.stop(tt + 0.025);
  }
}
function waterDrop(t, out, g = 0.06) {
  if (smp('drip', t, out, { gain: Math.min(0.5, g * 5), rate: rnd(0.8, 1.3), quiet: true })) return;
  const ctx = SND.ctx; const o = ctx.createOscillator(); const f = rnd(900, 1700);
  o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * rnd(1.8, 2.6), t + 0.05);     // the bubble rises
  const gg = ctx.createGain(); gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(g, t + 0.002); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
  o.connect(gg); gg.connect(out); o.start(t); o.stop(t + 0.08);
  nz(t, out, { col: 'white', dur: 0.01, a: 0.001, peak: g * 0.4, hp: 3000 });
}

/* ---------- weather ---------- */
function gust(t, out, g = 0.25, dur = 2.5) {
  if (smp('loop_wind', t, out, { loop: true, dur, fade: dur * 0.4, gain: g * 1.6 })) return;
  nz(t, out, { col: 'pink', dur, a: dur * 0.4, peak: g, hp: 900, lp: 5000, lin: true });
  nz(t, out, { col: 'brown', dur, a: dur * 0.5, peak: g * 0.6, f: 260, f2: 380, q: 1.2, lin: true });
}
function rain(t, out, dur = 3, g = 0.3) {
  if (smp('loop_rain', t, out, { loop: true, dur, fade: 0.6, gain: g * 1.6 })) return;
  playBuf(variant('rain', 2, () => grainsBuf(3.2, [{ t0: 0, spread: 3.1, n: 2400, f: [1800, 8000], tau: [0.0002, 0.0008], amp: 1, even: true, shape: (u) => Math.min(1, u * 5, (1 - u) * 5) }])), t, out, { gain: g, hp: 800 });
  nz(t, out, { col: 'pink', dur, a: 0.6, peak: g * 0.3, hp: 1200, lin: true });
}
function hail(t, out, dur = 2.5) {
  if (smp('hail', t, out, { gain: 0.55 })) { smp('loop_rain', t, out, { loop: true, dur: dur + 0.6, fade: 0.4, gain: 0.25, lp: 5000 }); return; }
  playBuf(variant('hail', 2, () => grainsBuf(2.6, [{ t0: 0, spread: 2.5, n: 110, f: [900, 3200], tau: [0.003, 0.012], amp: 1, even: true, pow: 1 }, { t0: 0, spread: 2.5, n: 30, f: [2500, 5500], tau: [0.02, 0.06], amp: 0.5, even: true }])), t, out, { gain: 0.25 });
  for (let i = 0; i < 6; i++) strike(t + Math.random() * dur, out, 'metal', { gain: rnd(0.01, 0.03), scale: rnd(1.2, 2), decay: 0.2, click: 1, clickF: 3000 }); // a few on the bucket
}
function thunder(t, out) {
  if (smp('thunder', t, out, { gain: 0.8, lp: 7000 })) return;
  crackleBits(t, out, 8, 0.25, 0.4);
  nz(t + 0.1, out, { col: 'brown', dur: 3.5, a: 0.3, peak: 0.6, lp: 140 });
  nz(t + 0.6, out, { col: 'brown', dur: 2.5, a: 0.5, peak: 0.35, lp: 90 });
}
function frostCrunch(t, out) {
  if (smp('step_snow', t, out, { gain: 0.4, rate: 0.9, quiet: true })) { creak(t + 0.1, out, 0.4, 300, 220, [[3200, 10, 1]], 0.03); return; }
  playBuf(variant('ice', 3, () => grainsBuf(0.6, [{ t0: 0, spread: 0.55, n: 70, f: [2500, 9000], tau: [0.0003, 0.002], amp: 1, even: true }])), t, out, { gain: 0.3, hp: 1500 });
  creak(t + 0.1, out, 0.4, 300, 220, [[3200, 10, 1]], 0.04);
}
function lampLight(t, out) { if (!smp('glass', t, out, { gain: 0.25, quiet: true })) strike(t, out, 'glass', { gain: 0.05, scale: 0.85, decay: 0.6 }); matchStrike(t + 0.5, out); nz(t + 1.1, out, { col: 'brown', dur: 0.5, a: 0.05, peak: 0.15, lp: 700 }); }

/* ---------- ambience beds ---------- */
function brookBuf(river) {
  return variant(river ? 'river' : 'brook', 1, () => {
    const b = bubblesBuf(6, river ? 420 : 340, river ? [250, 1800] : [450, 2600], { loop: true, stereo: true, skew: 1.2 });
    return b;
  });
}
function fireBuf() {
  return variant('firebed', 1, () => renderBuf(8, 2, (d, sr, ch) => {
    let lp = 0, lp2 = 0, env = 0.5, target = 0.5;
    const n = d.length;
    for (let i = 0; i < n; i++) {
      if (i % 2000 === 0) target = 0.35 + Math.random() * 0.65;
      env += (target - env) * 0.0004;
      const w = Math.random() * 2 - 1;
      lp = lp * 0.985 + w * 0.015; lp2 = lp2 * 0.6 + w * 0.4;
      d[i] = lp * 6 * env + (w - lp2) * 0.025;                                    // roar under, a thread of hiss
    }
    const pops = 8 * 14 + (ch ? 9 : 0);
    for (let k = 0; k < pops; k++) {                                              // crackles: tiny sharp breaks, a few big pops
      const big = Math.random() < 0.08, p0 = Math.floor(Math.random() * (n - sr * 0.05));
      const f = big ? rnd(500, 1500) : rnd(1500, 6000), tau = (big ? rnd(0.002, 0.006) : rnd(0.0005, 0.002)) * sr;
      const a = (big ? rnd(0.5, 0.9) : rnd(0.05, 0.4)) * (Math.random() < 0.5 ? -1 : 1), L = Math.floor(tau * 6), w = 2 * Math.PI * f / sr;
      for (let i = 0; i < L; i++) d[p0 + i] += a * Math.exp(-i / tau) * (Math.sin(w * i) * 0.7 + (Math.random() * 2 - 1) * 0.3);
    }
    const x = Math.floor(sr * 0.3); for (let i = 0; i < x; i++) { const u = i / x; d[i] = d[i] * u + d[n - x + i] * (1 - u); }
  }));
}
function loopSrc(buf, out, gain, o = {}) {
  const ctx = SND.ctx; const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; if (o.loopEnd) { s.loopStart = 0; s.loopEnd = o.loopEnd; }
  const { node } = chainF(s, o); const g = ctx.createGain(); g.gain.value = gain; node.connect(g); g.connect(out); s.start(ctx.currentTime, Math.random() * (buf.duration - 0.5));
  return { s, g };
}
function ambExtras(list) {
  // fill out the room's own list by place and season
  const rid = G && G.S && G.S.room, r = rid && G.C.rooms[rid];
  if (!r || r.micro) return list;
  const ph = typeof phaseIndex === 'function' ? phaseIndex() : 0, out = roomOutdoor(rid), firstEve = !(G.S.flags || {}).dawnDone;
  const set = new Set(list);
  if (rid === 'kitchen') set.add('clock');
  if (rid === 'barn') set.add('straw');
  if (rid === 'river') { set.add('flow'); if (ph < 5) set.add('ducks'); }
  if (out) {
    if (firstEve) set.add('crickets');
    if (firstEve) set.delete('birds');
    if (ph >= 1 && ph <= 3 && !set.has('crickets')) set.add('crickets');
    if ((rid === 'orchard' || rid === 'garden' || rid === 'herbs') && ph >= 0 && ph <= 3) set.add('bees');
    if (['land', 'gate', 'garden', 'orchard', 'build'].includes(rid) && ph <= 3 && !firstEve) set.add('swifts');
    if (ph >= 4) set.add('crows');
    if (ph >= 5) { set.delete('birds'); set.delete('crickets'); set.delete('bees'); set.add('winter'); }
  }
  return [...set];
}
function setAmbience(list) {
  if (!SND.started) return;
  if (G && G.S) setSpace(roomSpace(G.S.room));
  const want = new Set(ambExtras(list || []));
  for (const k of Object.keys(SND.layers)) if (!want.has(k)) stopLayer(k);
  for (const k of want) if (!SND.layers[k]) { try { startLayer(k); } catch (e) { /* a layer that can't start stays quiet */ } }
}
function noiseSrc(col) { const s = SND.ctx.createBufferSource(); s.buffer = col ? noiseBuf(col) : SND.noise; s.loop = true; return s; }
// recorded beds under the animals; asked for again by the ambience tick if the recordings weren't indexed yet
function animalBed(L) {
  if (L.bedAsk || !SMP.index || !SND.ctx) return; L.bedAsk = true;
  if (L.k === 'goats') smpBed('loop_barn', L, L.out, 0.2, { lp: 5000, keep: 'bedG' }, null);   // the barn itself: goats shifting and chewing, a bell now and then
  if (L.k === 'crickets') { // two copies of the field cricket, a touch apart in speed, so the loop never lines up with itself
    smpBed('loop_crickets', L, L.out, 0.045, { hp: 2500, keep: 'bedG' }, null);
    smpBed('loop_crickets', L, L.out, 0.028, { hp: 2500, lp: 7000, rate: 0.94 }, null);
  }
}
function startLayer(k) {
  const ctx = SND.ctx, now = ctx.currentTime;
  const out = ctx.createGain(); out.gain.value = 0; out.connect(SND.ambBus);
  out.gain.setTargetAtTime(1, now, 1.5);
  const L = { k, out, nodes: [], next: now + 1 + Math.random() * 3 };
  const ph = typeof phaseIndex === 'function' && G.S ? phaseIndex() : 0;
  if (k === 'micro' || k === 'aura') {
    // a shimmering, slowly beating pad: detuned sines through a wandering filter
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 6; f.connect(out);
    const lf = ctx.createOscillator(); const lg = ctx.createGain(); lf.frequency.value = 0.08; lg.gain.value = 600; lf.connect(lg); lg.connect(f.frequency); lf.start(); L.nodes.push(lf);
    [55, 62, 67, 71, 74].forEach((m, i) => { [0, 0.4].forEach((det) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = mtof(m) + det + i * 0.13; const g = ctx.createGain(); g.gain.value = k === 'aura' ? 0.014 : 0.035; o.connect(g); g.connect(f); o.start(); L.nodes.push(o); }); });
  }
  if (k === 'wind' || k === 'winter') {
    // leaves and grass up high; a low body of moving air; gusts come and go
    const hi = noiseSrc('pink'), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1100;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; const gh = ctx.createGain(); gh.gain.value = 0.03;
    hi.connect(hp); hp.connect(lp); lp.connect(gh); gh.connect(out); hi.start(now, Math.random() * 3);
    const lo = noiseSrc('brown'), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = k === 'winter' ? 420 : 300; bp.Q.value = k === 'winter' ? 3 : 1.2;
    const gl = ctx.createGain(); gl.gain.value = 0.045; lo.connect(bp); bp.connect(gl); gl.connect(out); lo.start(now, Math.random() * 3);
    L.nodes.push(hi, lo); L.g = gh; L.gl = gl; L.windLp = lp; L.bp = bp; L.strong = ph >= 4 ? 1.6 : 1;
    // the recorded wind under it all, its level following the gusts; the synthesized air thins to a breath
    smpBed('loop_wind', L, out, 0.05, { keep: 'gs', lp: k === 'winter' ? 6000 : 4500, rate: k === 'winter' ? 1.08 : 1 }, null);
    if (SMP.index) { gh.gain.value = 0.015; gl.gain.value = 0.02; L.thin = 0.45; }
  }
  if (k === 'creek' || k === 'flow') {
    const synthBrook = () => setTimeout(() => { if (SND.layers[k] !== L) return; const r = loopSrc(brookBuf(k === 'flow'), out, k === 'flow' ? 0.1 : 0.12, k === 'flow' ? { lp: 1400 } : { hp: 300 }); L.nodes.push(r.s); }, 60);
    smpBed(k === 'flow' ? 'loop_river' : 'loop_creek', L, out, k === 'flow' ? 0.16 : 0.13, k === 'flow' ? { lp: 5000 } : { hp: 200 }, synthBrook);
    if (k === 'creek') smpBed('loop_trickle', L, out, 0.05, { hp: 600, rate: 1.1 }, null);
    const bed = noiseSrc('pink'), bf = ctx.createBiquadFilter(); bf.type = k === 'flow' ? 'lowpass' : 'bandpass'; bf.frequency.value = k === 'flow' ? 500 : 1500; bf.Q.value = 0.6;
    const g = ctx.createGain(); g.gain.value = k === 'flow' ? 0.05 : 0.02; bed.connect(bf); bf.connect(g); g.connect(out); bed.start(now, Math.random() * 3); L.nodes.push(bed);
  }
  if (k === 'fire') {
    const synthFire = () => setTimeout(() => { if (SND.layers[k] !== L) return; const r = loopSrc(fireBuf(), out, 0.13, { lp: 9000 }); L.nodes.push(r.s); }, 60);
    // two copies of the recorded fire at different speeds, so its short loop never lines up with itself
    smpBed('loop_fire', L, out, 0.09, { lp: 8000 }, synthFire);
    smpBed('loop_fire', L, out, 0.06, { rate: 0.83, lp: 5000 }, null);
  }
  if (k === 'drip') smpBed('loop_drips', L, out, 0.05, { hp: 300 }, null);
  if (k === 'goats' || k === 'crickets') animalBed(L);
  if (k === 'goats') ['goat', 'hen'].forEach((key) => smpLoad(key).catch(() => {}));
  if (k === 'hens' || k === 'ducks' || k === 'crows' || k === 'birds' || k === 'bees' || k === 'swifts') {
    ({ hens: ['hen'], ducks: ['duck'], crows: ['crow'], birds: ['bird_robin', 'bird_small', 'bird_blackbird'], bees: ['bee'], swifts: ['swallow'] })[k].forEach((key) => smpLoad(key).catch(() => {}));
  }
  if (k === 'room') {
    const s = noiseSrc('brown'), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 160; const g = ctx.createGain(); g.gain.value = 0.05;
    s.connect(f); f.connect(g); g.connect(out); s.start(now, Math.random() * 3); L.nodes.push(s);
  }
  if (k === 'bees' && !SMP.index) {
    // a hum of many wings: detuned buzzes, each wandering
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; const g = ctx.createGain(); g.gain.value = 0.006; lp.connect(g); g.connect(out);
    for (let i = 0; i < 6; i++) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = rnd(190, 260); const w = ctx.createOscillator(); w.frequency.value = rnd(0.1, 0.5); const wg = ctx.createGain(); wg.gain.value = rnd(3, 8); w.connect(wg); wg.connect(o.frequency); o.connect(lp); o.start(); w.start(); L.nodes.push(o, w); }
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
// a bed's level drifting between lo and hi, so a loop never repeats the same way
function wander(L, now, lo, hi) { if (L.bedG) L.bedG.gain.setTargetAtTime(rnd(lo, hi), now, rnd(2, 5)); }
function ambientTick() {
  const ctx = SND.ctx, now = ctx.currentTime;
  const ph = typeof phaseIndex === 'function' && G && G.S ? phaseIndex() : 0;
  const out0 = () => SND.ambBus;
  for (const [k, L] of Object.entries(SND.layers)) {
    if (now < L.next) continue;
    const far = () => vox(rnd(-0.9, 0.9), 1, 0); // events in the bed: placed somewhere around you
    try {
      if (k === 'wind' || k === 'winter') {
        const s = L.strong || 1, peak = (0.035 + Math.random() * 0.04) * s, up = 1.2 + Math.random() * 2.5;
        const th = L.thin || 1;
        L.g.gain.cancelScheduledValues(now); L.g.gain.setTargetAtTime(peak * th, now, up / 3); L.g.gain.setTargetAtTime((0.018 + Math.random() * 0.01) * th, now + up, 1 + Math.random() * 1.5);
        L.gl.gain.setTargetAtTime((0.045 + peak * 0.8) * th, now, up / 2); L.gl.gain.setTargetAtTime(0.035 * th, now + up, 2);
        if (L.gs) { L.gs.gain.cancelScheduledValues(now); L.gs.gain.setTargetAtTime(0.04 + peak * 1.4, now, up / 2); L.gs.gain.setTargetAtTime(0.035 + Math.random() * 0.015, now + up, 1.5); }
        L.windLp.frequency.setTargetAtTime(3800 + Math.random() * 2600, now, 1);
        if (k === 'winter') L.bp.frequency.setTargetAtTime(rnd(350, 700), now, 1.5);
        if (ph === 4 && Math.random() < 0.6) { const o = vox(rnd(-0.8, 0.8), 1, 0); playBuf(variant('step_leaves', 6, STEPS.leaves), now + up * 0.6, o, { hp: 1500, gain: 0.08, rate: rnd(0.6, 0.9) }); } // leaves skittering
        L.next = now + up + 2 + Math.random() * 7;
      }
      else if (k === 'creek' || k === 'flow') { if (Math.random() < 0.5) waterDrop(now + 0.05, far(), rnd(0.01, 0.025)); L.next = now + rnd(0.5, 2.5); }
      else if (k === 'fire') { if (Math.random() < 0.15) { const o = vox(rnd(-0.3, 0.3), 1, 0); strike(now + 0.05, o, 'thud', { gain: 0.15, scale: 0.8, click: 0 }); crackleBits(now + 0.1, o, 10, 1.2, 0.2); } else crackleBits(now + 0.05, vox(rnd(-0.3, 0.3), 1, 0), 2, 0.4, 0.15); L.next = now + rnd(1.5, 6); }
      else if (k === 'birds') { const sp = ph >= 4 ? pickOne(['chickadee', 'chickadee', 'robin']) : pickOne(['robin', 'robin', 'chickadee', 'wren', 'dove']); songbird(now + 0.05, far(), sp, rnd(0.02, 0.045), true); L.next = now + rnd(3, 9); }
      else if (k === 'goats') { animalBed(L); goat(now + 0.05, far(), rnd(0.35, 0.7), true); wander(L, now, 0.13, 0.26); L.next = now + rnd(9, 22); }
      else if (k === 'hens') { hen(now + 0.05, far(), rnd(0.35, 0.75), Math.random() < 0.08, true); L.next = now + rnd(2.5, 8); }
      else if (k === 'crickets' && SMP.index) { animalBed(L); wander(L, now, 0.03, 0.055); L.next = now + rnd(4, 9); }
      else if (k === 'crickets') { const n = 1 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) cricketChirp(now + 0.05 + i * rnd(0.1, 0.3), far(), rnd(4300, 4900), rnd(0.004, 0.01), Math.random() < 0.5 ? 3 : 4); L.next = now + rnd(0.45, 0.9); }
      else if (k === 'drip') { waterDrop(now + 0.05, vox(rnd(-0.6, 0.6), 1, 1.2), rnd(0.02, 0.05)); L.next = now + rnd(2, 6); }
      else if (k === 'wood') { const o = far(); if (!smp('creak', now + 0.05, o, { gain: rnd(0.06, 0.12), rate: rnd(0.6, 0.85), lp: 3000, quiet: true })) creak(now + 0.05, o, rnd(0.4, 0.9), rnd(30, 50), rnd(60, 110), WOODBODY, rnd(0.04, 0.09)); L.next = now + rnd(8, 20); }
      else if (k === 'room') { if (Math.random() < 0.3) { const o = far(); if (!smp('wood_light', now + 0.05, o, { gain: rnd(0.04, 0.08), rate: rnd(0.7, 0.9), lp: 2500, quiet: true })) strike(now + 0.05, o, 'wood', { gain: 0.03, scale: rnd(1.2, 2), click: 0.3 }); } L.next = now + rnd(10, 25); } // the house settling
      else if (k === 'clock') {
        // a wind-up clock on the shelf: tick, tock
        L.tk = !L.tk; const co = vox(-0.35, 1, 0.5);
        if (smpTakes('tick')) smp('tick', now + 0.05, co, { take: (L.tk ? 0 : 1) + (Math.random() < 0.5 ? 0 : 2), gain: rnd(0.07, 0.08), exact: true, lp: 6000, quiet: true });
        else if (!SMP.index) strike(now + 0.05, co, 'wood', { gain: 0.035, scale: L.tk ? 6.5 : 5.6, decay: 0.3, click: 0.25, clickF: 3500 }); L.next = (L.next < now - 1 ? now : L.next) + 1;
      }
      else if (k === 'straw') { if (Math.random() < 0.35 && smp('step_grass', now + 0.05, far(), { gain: rnd(0.06, 0.14), rate: rnd(0.6, 0.8), quiet: true })) { /* a hoof shifting */ } else if (Math.random() < 0.6) playBuf(variant('step_straw', 6, STEPS.straw), now + 0.05, far(), { hp: 1500, gain: rnd(0.05, 0.12), rate: rnd(0.7, 1) }); else nz(now + 0.05, far(), { col: 'pink', dur: 0.25, a: 0.05, peak: 0.05, f: 900, q: 1 }); L.next = now + rnd(3, 9); } // shifting hooves, a snort
      else if (k === 'bees') { beeFly(now + 0.05, out0(), rnd(0.02, 0.05), true); L.next = now + rnd(2.5, 7); }
      else if (k === 'swifts') { swifts(now + 0.05, out0(), rnd(0.01, 0.022), true); L.next = now + rnd(12, 35); }
      else if (k === 'crows') { crow(now + 0.05, vox(rnd(-0.9, 0.9), 0.4, 0.3), rnd(0.3, 0.6), true); L.next = now + rnd(18, 45); }
      else if (k === 'ducks') { duck(now + 0.05, vox(rnd(-0.9, 0.9), 0.5, 0.2), rnd(0.3, 0.6), true); L.next = now + rnd(25, 60); }
      else if (k === 'bells') { pluck(mtof([84, 86, 88, 91, 93, 96][Math.floor(Math.random() * 6)]), now + 0.05, 0.05, 0.98, L.out); L.next = now + 3 + Math.random() * 6; }
      else if (k === 'micro') { if (Math.random() < 0.5) pluck(mtof([79, 83, 86, 88, 91][Math.floor(Math.random() * 5)]), now + 0.05, 0.05, 0.95, L.out); L.next = now + 1.5 + Math.random() * 3; }
      else L.next = now + 60;
    } catch (e) { L.next = now + 10; }
  }
}

/* ---------- small cues ----------
   Musical cues for moments in the story (a new skill, the season turning, death, shrinking);
   real sounds for everything the hands do. sfx(kind, value, pan) is safe to call any time. */
const CUES = {
  page: (t, o) => paper(t, o, 0.35),
  ember: (t, o) => emberToFlame(t, o),
  fire: (t, o) => fireCatch(t, o, 1),
  match: (t, o) => { matchStrike(t, o); fireCatch(t + 0.8, o, 0.6); },
  stove: (t, o) => stoveDoor(t, o),
  pour: (t, o) => pourInto(t, o),
  fill: (t, o) => { splash(t, o, 0.3); pourInto(t + 0.15, o, 1.4, 0.18); strike(t + 1.7, o, 'pail', { gain: 0.04, scale: 0.8, click: 0 }); },
  splash: (t, o) => splash(t, o, 0.55),
  pump: (t, o) => pump(t, o),
  milking: (t, o) => { for (let i = 0; i < 6; i++) { FOL.milk = Math.min(1, FOL.milk + 0.05); milkSquirt(t + i * rnd(0.42, 0.5), o, FOL.milk); } },
  chop: (t, o) => chop(t, o),
  knock: (t, o, v) => knock(t, o, v === 'thud' ? 'thud' : v === 'ring' ? 'hollow' : 'wood', 3),
  saw: (t, o) => sawStrokes(t, o),
  hammer: (t, o) => hammer(t, o),
  dig: (t, o) => dig(t, o),
  hoe: (t, o) => { if (smpTakes('step_dirt')) { for (let i = 0; i < 3; i++) { smp('step_dirt', t + i * 0.6, o, { gain: 0.45, rate: 0.7, hp: 200, quiet: i > 0 }); smp('mud', t + i * 0.6 + 0.08, o, { gain: 0.12, rate: 1.2, quiet: true }); } return; } for (let i = 0; i < 3; i++) { nz(t + i * 0.6, o, { col: 'white', dur: 0.12, a: 0.01, peak: 0.08, f: 3000, q: 3 }); playBuf(variant('soil', 4, () => grainsBuf(0.3, [{ t0: 0, spread: 0.12, n: 60, f: [400, 2400], tau: [0.001, 0.003], amp: 1 }])), t + i * 0.6, o, { gain: 0.35 }); } },
  fork: (t, o) => forkPile(t, o),
  grind: (t, o) => grind(t, o),
  churn: (t, o) => churn(t, o),
  dough: (t, o) => doughWork(t, o),
  tear: (t, o) => doughWork(t, o, true),
  squish: (t, o) => squish(t, o),
  sweep: (t, o) => sweep(t, o),
  knife: (t, o) => knifeBoard(t, o),
  boil: (t, o) => boil(t, o),
  radio: (t, o) => radioStatic(t, o),
  lock: (t, o) => lockKey(t, o),
  jar: (t, o) => jarLid(t, o),
  lamp: (t, o) => lampLight(t, o),
  bite: (t, o) => bite(t, o),
  seeds: (t, o) => rattle(t, o, 3),
  cloth: (t, o) => cloth(t, o, 0.35),
  slosh: (t, o) => slosh(t, o, 0.45),
  crow: (t, o) => crow(t, o),
  heron: (t, o) => heron(t, o),
  duck: (t, o) => duck(t, o),
  goat: (t, o) => goat(t, o),
  hen: (t, o) => hen(t, o, 1, Math.random() < 0.3),
  bees: (t, o) => { for (let i = 0; i < 4; i++) beeFly(t + i * 0.4, o, 0.06); },
  swifts: (t, o) => swifts(t, o, 0.04),
  purr: (t, o) => purr(t, o),
  cat: (t, o) => { if (!smp('cat', t, o, { gain: 0.4, rate: rnd(0.95, 1.05) })) purr(t, o); },
  stack: (t, o) => { if (!smp('wood_fall', t, o, { gain: 0.5 })) knock(t, o, 'hollow', 2); },
  book: (t, o) => { if (!smp('book', t, o, { gain: 0.45 })) paper(t, o, 0.35); },
  latch: (t, o) => { if (!smp('latch', t, o, { gain: 0.45 })) strike(t, o, 'metal', { gain: 0.07, scale: 0.6, decay: 0.15, click: 0.5, clickF: 3500 }); },
  bird: (t, o) => songbird(t, o, pickOne(['robin', 'chickadee', 'wren']), 0.05),
  gust: (t, o) => gust(t, o),
  rain: (t, o) => rain(t, o),
  hail: (t, o) => hail(t, o),
  thunder: (t, o) => thunder(t, o),
  frost: (t, o) => frostCrunch(t, o),
  door: (t, o) => { doorOpen(t, o); doorClose(t + 1.2, o); },
  dooropen: (t, o) => doorOpen(t, o),
  doorclose: (t, o) => doorClose(t, o),
  gate: (t, o) => gateSwing(t, o),
  drill: (t, o, v) => drillStroke(t, o, v || 0),
  squirt: (t, o, v) => milkSquirt(t, o, v || 0),
  forkful: (t, o) => forkPile(t, o, 1),
  handful: (t, o) => squish(t, o, 1),
  water: (t, o) => { splash(t, o, 0.25); },
  put: (t, o, v) => handle(v, true),
  // something giving way and sifting to nothing (a verb fading); colour coming back
  crumble: (t, o) => { if (smp('crumble', t, o, { gain: 0.5, rate: rnd(0.9, 1.05) })) return; playBuf(variant('crumble', 3, () => grainsBuf(1.6, [{ t0: 0, spread: 1.5, n: 160, f: [600, 2600], tau: [0.0008, 0.003], amp: 1, even: true, shape: (u) => Math.pow(1 - u, 1.6) }])), t, o, { gain: 0.35, lp: 3000 }); },
  bloom: (t, o) => { if (smp('bloom', t, o, { gain: 0.5, rate: rnd(0.97, 1.03) })) return; [60, 67, 72, 76, 79].forEach((m, i) => pluck(mtof(m), t + i * 0.12, 0.1, 0.55, SND.sfxBus)); },
};
function fxOn() { return !!(SND.started && SND.ctx && SND.fxBus && SND.amb); }
// a budget: very fast tapping can't pile up more sound than the audio thread can carry
function fxBudget(cost = 1) {
  const now = SND.ctx.currentTime; FOL.spent = (FOL.spent || 0) * Math.exp(-(now - (FOL.spentAt || now)) / 1.5); FOL.spentAt = now;
  if (FOL.spent + cost > 8) return false;
  FOL.spent += cost; return true;
}
function sfx(kind, v, pan) {
  if (!SND.started || !SND.ctx) return;
  try {
    const t = SND.ctx.currentTime + 0.02;
    if (kind === 'get') { if (FOL.lastGot) handle(FOL.lastGot, false, pan || 0); else if (fxOn()) cloth(t, vox(0, 1, 0.5), 0.2); FOL.lastGot = null; return; }
    if (kind === 'skill') { [67, 71, 74, 79].forEach((m, i) => pluck(mtof(m), t + i * 0.09, 0.14, 0.8, SND.sfxBus)); return; }
    if (kind === 'death') { [57, 53, 50, 45].forEach((m, i) => pluck(mtof(m), t + i * 0.28, 0.22, 0.3, SND.sfxBus)); return; }
    if (kind === 'shrink') { [88, 84, 79, 76, 72, 67, 64, 60].forEach((m, i) => pluck(mtof(m), t + i * 0.07, 0.12, 0.9, SND.sfxBus)); return; }
    if (kind === 'phase') { [55, 62, 67, 71, 74].forEach((m, i) => pluck(mtof(m), t + i * 0.16, 0.16, 0.6, SND.sfxBus)); return; }
    if (kind === 'tick') { if (fxOn() && smp('tick', t, vox(0, 1, 0.3), { gain: 0.16, rate: rnd(1.5, 1.7), exact: true, hp: 600, quiet: true })) return; if (fxOn()) strike(t, vox(0, 1, 0.3), 'wood', { gain: 0.08, scale: rnd(2.6, 3), decay: 0.4, click: 0.3, clickF: 3000 }); else pluck(mtof(81), t, 0.05, 0.9, SND.sfxBus); return; }
    const c = CUES[kind]; if (!c || !fxOn() || !fxBudget(['drill', 'squirt', 'forkful', 'handful', 'page', 'cloth', 'seeds'].includes(kind) ? 0.5 : 2)) return;
    c(t, vox(pan || 0, 1, 1), v);
  } catch (e) { /* a sound that fails stays quiet */ }
}

/* ---------- reading what happened: a sound for what the hands just did ---------- */
const TEXT_CUES = [
  [/\b(hand ?drill|spindle|bow drill|fire plough)\b[^.]*\b(coal|ember|smoke)|\b(coal|ember)\b[^.]*\b(breathe|blow)/, 'ember'],
  [/\bstrike a match|\bmatch (flares|catches|scratches)|\b(strike|scratch) (the|a) match/, 'match'],
  [/\b(light|lit|kindle) (the )?(lamp|lantern|candle|wick|rushlight)/, 'lamp'],
  [/\b(fire|flame|flames|kindling|blaze)\b[^.]{0,40}\b(catch|catches|caught|takes hold|crackl|roar|leaps|climbs)|\blight the (stove|fire)|\bthe stove (is lit|roars|ticks)/, 'fire'],
  [/\b(stove|firebox|oven)\b/, 'stove'],
  [/\b(udder|teat|squirt|milk pail|you milk|milking)\b|\bmilk (her|juniper|the goat)/, 'milking'],
  [/\bpump\b/, 'pump'],
  [/\b(fill|filled|fills|dip|dipped|draw|drew)\b[^.]{0,30}\b(bucket|pail|jug|jar|kettle|trough|can|crock)\b/, 'fill'],
  [/\b(pour|pours|poured|ladle|ladled)\b/, 'pour'],
  [/\b(splash|splashes|wade|waded|plunge|dunk|rinse|rinsed|wash|washed)\b/, 'splash'],
  [/\b(split|splits|axe|chop|chops|chopped|maul|wedge)\b/, 'chop'],
  [/\b(stack|stacks|stacked|woodpile|woodbox|armload)\b/, 'stack'],
  [/\b(sawing|you saw through|crosscut)\b/, 'saw'],
  [/\b(hammer|hammered|nail it|nails it|pound|pounded)\b/, 'hammer'],
  [/\b(dig|digs|dug|digging|spade|shovel|trowel)\b/, 'dig'],
  [/\b(hoe|hoed|hoeing|weed|weeding|weeded)\b/, 'hoe'],
  [/\b(fork|forked|forkful|pitchfork|turn the pile|turn it over)\b/, 'fork'],
  [/\b(grind|grinds|grinding|ground the|hand mill|quern)\b/, 'grind'],
  [/\bchurn/, 'churn'],
  [/\b(knead|kneads|kneaded|stretch and fold|dough)\b/, 'dough'],
  [/\b(clay|mud|squelch|plaster)\b/, 'squish'],
  [/\b(knock|knocks|knocked|rap|raps|thump|thumps)\b/, 'knock'],
  [/\b(sweep|swept|broom)\b/, 'sweep'],
  [/\b(slice|sliced|dice|diced|chop the|knife)\b/, 'knife'],
  [/\b(kettle|boil|boils|boiling|simmer|simmers)\b/, 'boil'],
  [/\b(radio|static|dial)\b/, 'radio'],
  [/\b(unlock|unlocks|key turns|turn the key|the lock)\b/, 'lock'],
  [/\b(lid|jar)\b/, 'jar'],
  [/\b(eat|eats|bite|bites|crunch|chew)\b/, 'bite'],
  [/\b(book|books)\b/, 'book'],
  [/\b(page|pages|notebook|letter|note|map|flyer)\b/, 'page'],
  [/\b(gate)\b[^.]{0,30}\b(open|swing|swings|creak|shut|close|groan)/, 'gate'],
  [/\b(door)\b[^.]{0,30}\b(open|opens|swing|swings|creak|creaks|shut|shuts|close|closes)/, 'door'],
  [/\b(latch|latches|latched|hasp|bolt)\b/, 'latch'],
  [/\bthunder/, 'thunder'], [/\bhail\b/, 'hail'], [/\b(rain|raining|rains)\b/, 'rain'], [/\b(frost|rime|ice)\b/, 'frost'],
  [/\b(gust|wind picks|wind rises)\b/, 'gust'],
  [/\b(heron)\b/, 'heron'], [/\b(caw|caws|crow|crows)\b/, 'crow'], [/\b(duck|ducks|quack)\b/, 'duck'],
  [/\b(bleat|bleats|goat|goats|juniper|nanny)\b/, 'goat'], [/\b(hen|hens|chicken|chickens|cluck)\b/, 'hen'],
  [/\b(bee|bees|hive|swarm)\b/, 'bees'], [/\bswifts?\b/, 'swifts'], [/\b(purr|purrs|purring)\b/, 'purr'], [/\b(meow|meows|mews|cat|cats)\b/, 'cat'],
  [/\b(seed|seeds|beans)\b/, 'seeds'], [/\b(cloth|sweater|blanket|rag|sack|apron)\b/, 'cloth'],
];
// verbs that do nothing physical, except to hear what's there
const STILL = new Set(['look', 'speak', 'stay', 'soften', 'release', 'go']);
const HEAR = new Set(['heron', 'crow', 'duck', 'goat', 'hen', 'bees', 'swifts', 'purr', 'cat', 'page', 'gust', 'rain', 'thunder', 'radio', 'boil']);
function fxPan(hsId) {
  try { const h = hotspots().find((x) => x.id === hsId); if (h && h.rect) return clamp1(((h.rect[0] + h.rect[2] / 2) / 1536 - 0.5) * 1.4); } catch (e) { /* no scene */ }
  return 0;
}
function cueFor(text, verb) {
  if (!text) return null;
  if (/\b(can't|cannot|won't|nothing happens|not yet|isn't|doesn't)\b/.test(text.slice(0, 60))) return null; // it didn't work
  for (const [re, kind] of TEXT_CUES) {
    if (!re.test(text)) continue;
    if ((verb === 'look' || verb === 'speak' || verb === 'stay') && !HEAR.has(kind)) continue;
    if (verb === 'listen' && !HEAR.has(kind)) continue;
    let v;
    if (kind === 'knock') v = /\b(ring|rings|hollow)\b/.test(text) ? 'ring' : /\b(thud|dull|dead)\b/.test(text) ? 'thud' : '';
    return [kind, v];
  }
  return null;
}
function fxAfter(ctx) {
  if (!fxOn() || !ctx || ctx.walked || ctx.text === undefined) return;
  const text = ctx.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').toLowerCase();
  const verb = ctx.verb || '';
  if (STILL.has(verb) && verb !== 'look' && verb !== 'speak' && verb !== 'stay') return;
  const c = cueFor(text, verb);
  if (c) { const pan = ctx.hs ? fxPan(ctx.hs) : 0; setTimeout(() => sfx(c[0], c[1], pan), ctx.got ? 180 : 40); }
}
// wrap the engine's entry points so sounds follow what actually happens, without the engine knowing
function fxWrap() {
  if (FOL.wrapped || typeof actHotspot !== 'function') return;
  FOL.wrapped = true;
  const _give = give, _setDown = setDown, _finish = finish, _actExit = actExit, _actHotspot = actHotspot, _actItem = actItem, _choose = choose;
  give = function (id) { const ok = _give.apply(this, arguments); if (ok) { FOL.lastGot = id; if (FOL.ctx) FOL.ctx.got = true; } return ok; };
  setDown = function (id) { const r = _setDown.apply(this, arguments); if (FOL.ctx) FOL.ctx.got = true; try { handle(id, true); } catch (e) { /* quiet */ } return r; };
  finish = function () { if (FOL.ctx && FOL.ctx.text === undefined && G.S && G.S.room === FOL.ctx.room) FOL.ctx.text = G.out.join(' '); return _finish.apply(this, arguments); };
  actExit = function (to) {
    const from = G.S && G.S.room; if (FOL.ctx) FOL.ctx.walked = true;
    const r = _actExit.apply(this, arguments);
    try { const now = G.S && G.S.room; if (now && now !== from) fxWalk(from, now); } catch (e) { /* quiet */ }
    return r;
  };
  const around = (fn, mk) => function () {
    const outer = !FOL.ctx; if (outer) FOL.ctx = mk.apply(this, arguments);
    try { return fn.apply(this, arguments); } finally { if (outer) { const c = FOL.ctx; FOL.ctx = null; try { fxAfter(c); } catch (e) { /* quiet */ } } }
  };
  actHotspot = around(_actHotspot, (id) => ({ verb: G.ui.verb, hs: id, room: G.S && G.S.room }));
  actItem = around(_actItem, () => ({ verb: G.ui.verb, room: G.S && G.S.room }));
  choose = around(_choose, () => ({ verb: 'use', room: G.S && G.S.room }));
}
fxWrap();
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
