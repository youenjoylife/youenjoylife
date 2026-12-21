/* magic: the world glows a little more than it should (STORY.md 20). Nothing here says that magic is real; it is all
   felt, never named.
   - Stillness: the longer I keep still under the sky, the deeper and warmer the colours (uCalm), and the held tone
     under the wind swells a little. After about twelve seconds with no input, outdoors, the land shimmers once (a soft
     wave of light runs out from me) and shows me one hidden thing nearby: a glyph of light on a stone, a ring of tiny
     lights in the grass, or a faint path of light toward where I am going next. Once per place, and never often.
     A region names its own hidden things with hidden({...}); elsewhere the land offers a ring or a path.
   - Light that pools on the land and slowly breathes (uPool, in core/gfx.js), a few shafts of light through the
     canopy, a soft halo on the thing I am looking at, motes that lean toward it (world/motes.js), a shimmer at the
     edges of my eyes at dusk and first light, and at night a slow luminous haze across the sky (world/sky.js).
   - wave(x, z) and stir(k) let a chapter's one impossible moment borrow the shimmer and the tone.
   Phones first: one extra draw (the shafts); the hidden lights ride in the motes' pool, the halo in the glows' pool, the
   edge shimmer is a page layer. Reduced motion: nothing breathes and nothing shimmers; the hidden thing still shows. */
import { THREE, RM, clamp, sm } from '../core/base.js';
import { U, COMMON, camera, onQuality } from '../core/gfx.js';
import { G, S } from '../core/state.js';
import { P } from '../core/player.js';
import { here } from '../core/places.js';
import { glowSlot } from '../core/feedback.js';
import { journalBusy } from '../ui/journal.js';
import { cur, run } from '../core/game.js';
import { held, birdChime, swell, warmHum } from '../audio/audio.js';
import { hgt, LAND } from './land.js';
import { sky, outdoors } from './sky.js';
import { motes, RN } from './motes.js';

/* ---- shafts of light through the canopy: a few long soft planes slanting down from the sun, wrapped round me, only
   where there are trees overhead and only by day */
const RAYS = 9, rays = (() => {
  const q = [], idx = [];
  for (let i = 0; i < RAYS; i++) { const x = Math.random() * 36, z = Math.random() * 36, k = i * 4;
    for (const [u, v] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) q.push(x, z, u, v);
    idx.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(RAYS * 12), 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 4)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...U, uCenter: { value: new THREE.Vector2() }, uA: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aQ;uniform vec2 uCenter;uniform float uA;varying vec2 vU;varying float vA;${COMMON}${LAND}
void main(){
  vec2 p=mod(aQ.xy-uCenter+18.,36.)-18.+uCenter;float sd=fract(aQ.x*.731+aQ.y*.417);
  vec3 L=normalize(uSunDir+vec3(0.,.25,0.));
  vec3 base=vec3(p.x,hgt(p)-.3,p.y),top=base+L*(11.+sd*5.);
  vec3 mid=mix(base,top,.5),side=normalize(cross(top-base,cameraPosition-mid));
  vec3 wp=mix(base,top,aQ.w)+side*aQ.z*(.5+sd*.9)*(1.+aQ.w*.7);
  float cd=length(cameraPosition-mid);
  vA=uA*woodsAt(p)*(1.-smoothstep(12.,18.,length(p-uCenter)))*smoothstep(2.5,7.,cd)*(.65+.35*sin(uTime*(.21+sd*.2)*uBreath+sd*40.));
  vU=aQ.zw;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader: `varying vec2 vU;varying float vA;uniform vec3 uLight,uGlowCol;void main(){float e=1.-abs(vU.x);
  float a=e*e*smoothstep(0.,.3,vU.y)*smoothstep(1.,.5,vU.y)*vA;if(a<.003)discard;gl_FragColor=vec4(mix(uLight,uGlowCol,.5)*a*.16,1.);}`
  }));
  m.frustumCulled = false; m.renderOrder = 6; outdoors.add(m); return m;
})();
onQuality(q => rays.geometry.setDrawRange(0, Math.min(RAYS, q.rays) * 6));

/* ---- the edge of my eyes at dusk and first light: a page layer, so it costs no draw */
const shim = (() => {
  const st = document.createElement('style');
  st.textContent = `#shim{position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0;overflow:hidden}
#shim:before{content:'';position:absolute;inset:-4%;background:radial-gradient(118% 92% at 50% 48%,rgba(0,0,0,0) 62%,rgba(255,214,160,.13) 80%,rgba(214,190,255,.22) 100%);animation:shimA 9s ease-in-out infinite alternate}
#shim:after{content:'';position:absolute;inset:-6%;background-image:radial-gradient(circle,rgba(255,240,205,.6) 0 1.2px,rgba(0,0,0,0) 2.2px),radial-gradient(circle,rgba(230,215,255,.5) 0 1.2px,rgba(0,0,0,0) 2.2px);
  background-size:53px 47px,71px 67px;background-position:0 0,23px 31px;-webkit-mask-image:radial-gradient(115% 90% at 50% 48%,transparent 66%,#000 100%);mask-image:radial-gradient(115% 90% at 50% 48%,transparent 66%,#000 100%);animation:shimB 23s linear infinite}
@keyframes shimA{from{transform:scale(1)}to{transform:scale(1.035)}}
@keyframes shimB{from{transform:translate(0,0)}to{transform:translate(-53px,-47px)}}
@media (prefers-reduced-motion:reduce){#shim{display:none}}`;
  document.head.appendChild(st); const d = document.createElement('div'); d.id = 'shim'; d.setAttribute('aria-hidden', 'true');
  const w = document.getElementById('wash'); if (w && w.parentNode) w.parentNode.insertBefore(d, w); else document.body.appendChild(d); return d;
})();

/* ---- what stillness shows: { id, at() -> [x, y, z] (the place, y the ground or the stone), kind 'glyph' | 'ring' |
   'path', to() -> [x, z] (for a path), reach (how near I must be, default 16), when(f), place (default 'out') } */
const HID = [];
export function hidden(def) { HID.push(def); return def; }
const halo = glowSlot(1, 0.93, 0.74);
const R = { cur: null, n: 0, last: null, next: 0, boost: 0, birdAt: 0 };
const W = { x: 0, z: 0, t: 99, k: 0, speed: 7 };
/* the shimmer runs out over the land from (x, z) */
export function wave(x, z, k = 1, speed = 7) { W.x = x; W.z = z; W.t = 0; W.k = k; W.speed = speed; }
/* the held tone swells for a while (k about 1) */
export function stir(k = 1) { R.boost = Math.max(R.boost, k); }
export const magicState = () => ({ reveals: R.n, last: R.last, on: !!R.cur, calm: U.uCalm.value, kind: R.cur ? R.cur.kind : null, wave: W.t });

const ps = motes.geometry.attributes.position, as = motes.geometry.attributes.aS, fwd = new THREE.Vector3();
function lay(pts) {
  for (let i = 0; i < RN; i++) { const q = pts[i]; if (q) ps.setXYZ(i, q[0], q[1], q[2]); else ps.setXYZ(i, 0, -99, 0); as.setX(i, 0); }
  ps.needsUpdate = as.needsUpdate = true;
}
function reveal(kind, key, p, to, def) {
  const pts = [], gy = (x, z) => hgt(x, z);
  if (kind == 'ring') { const n = 14; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.sin(i * 2.3) * 0.08, r = 0.8 + Math.sin(i * 1.7) * 0.06, x = p[0] + Math.cos(a) * r, z = p[2] + Math.sin(a) * r; pts.push([x, gy(x, z) + 0.1 + Math.sin(i * 3.1) * 0.03, z]); } }
  else if (kind == 'glyph') {
    /* a spiral of light on the face of a stone, turned toward me, with four small marks round it like a sun */
    const dx = P.x - p[0], dz = P.z - p[2], dl = Math.hypot(dx, dz) || 1, rx = -dz / dl, rz = dx / dl, ox = dx / dl * 0.05, oz = dz / dl * 0.05;
    for (let i = 0; i < 22; i++) { const k = i / 21, a = k * 6.283 * 1.7, r = 0.035 + k * 0.27; pts.push([p[0] + ox + rx * Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2] + oz + rz * Math.cos(a) * r]); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.4, r = 0.42; pts.push([p[0] + ox + rx * Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2] + oz + rz * Math.cos(a) * r]); }
  } else {
    /* a faint path toward where I am going next: a line of small lights a stride apart, fading as it goes */
    const dx = to[0] - P.x, dz = to[1] - P.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, n = Math.min(RN, Math.floor((Math.min(L, 30) - 2) / 0.95));
    for (let i = 0; i < n; i++) { const s = 1.6 + i * 0.95, w = Math.sin(i * 0.9) * 0.18, x = P.x + ux * s - uz * w, z = P.z + uz * s + ux * w; pts.push([x, gy(x, z) + 0.08, z]); }
  }
  lay(pts); R.cur = { kind, key, t: 0, n: pts.length, dur: 18, p: p.slice() }; R.n++; R.last = key; S.seen[key] = 1;
  if (!RM) wave(P.x, P.z, 0.9);
  stir(1); swell(0.03, 6, 3); birdChime([p[0], p[1] + 1.2, p[2]], 0.04);
  if (def && def.hum) warmHum(0.04, 3.5);
  /* my eyes go to it, gently, unless something else is holding them (and my own look always wins) */
  if (kind != 'path' && !G.lookAt) { R.look = G.lookAt = { p: [p[0], p[1] + (kind == 'ring' ? 0.1 : 0), p[2]] }; R.lookT = 9; }
  R.sign = def && def.sign && !S.signs.includes(def.sign) ? def.sign : null;
}
function pick() {
  const f = S.f, pl = G.place || 'out';
  let best = null, bd = 1e9;
  for (const h of HID) { if (S.seen['m_' + h.id] || (h.place || 'out') != pl || (h.when && !h.when(f))) continue; const a = h.at(), d = Math.hypot(P.x - a[0], P.z - a[2]); if (d < (h.reach || 16) && d < bd) { bd = d; best = h; } }
  if (best) return reveal(best.kind || 'glyph', 'm_' + best.id, best.at(), best.to && best.to(), best);
  /* elsewhere, once per stretch of land: a path toward what is next if it is a way off, or a ring in the grass ahead */
  const cell = Math.round(P.x / 30) + ',' + Math.round(P.z / 30), fp = G.focus && G.focus.p, fd = fp ? Math.hypot(fp[0] - P.x, fp[2] - P.z) : 0;
  if (fp && fd > 9) { const key = 'm_path' + cell; if (!S.seen[key]) return reveal('path', key, [P.x, hgt(P.x, P.z), P.z], [fp[0], fp[2]]); }
  const key = 'm_ring' + cell; if (S.seen[key]) { R.next = G.t + 30; return; }
  camera.getWorldDirection(fwd); const l = Math.hypot(fwd.x, fwd.z) || 1, x = P.x + fwd.x / l * 3, z = P.z + fwd.z / l * 3;
  reveal('ring', key, [x, hgt(x, z), z]);
}

/* never while a step is asking me to look somewhere, to keep still for something else, or is about to go on by itself */
const quietStep = () => { const s = cur(); return !s || !(s.look || s.still || s.auto != null || s.page || s.talk || s.sleep); };
export function updateMagic(dt, t) {
  const pl = here(), out = !!pl.outdoor && G.started && !G.ended, still = G.still || 0, day = 1 - Math.min(1, sky.star * 1.3), room = sky.name == 'cave' || sky.name == 'house';
  /* stillness deepens the colours; the light pools by day */
  U.uCalm.value += ((out ? sm(4, 14, still) : 0) - U.uCalm.value) * Math.min(1, dt * 0.8);
  U.uPool.value += ((out && !room ? 0.35 + 0.65 * day : 0) - U.uPool.value) * Math.min(1, dt * 0.5);
  /* the shafts */
  rays.material.uniforms.uA.value += ((out && !room && !G.vision ? day : 0) - rays.material.uniforms.uA.value) * Math.min(1, dt * 0.6);
  rays.material.uniforms.uCenter.value.set(P.x, P.z); rays.visible = rays.material.uniforms.uA.value > 0.01;
  /* the edges of my eyes at dusk and first light */
  const sw = out && !RM && !G.vision && (sky.name == 'dusk' || sky.name == 'dawn' || sky.name == 'ember') ? 0.55 + 0.45 * U.uCalm.value : 0;
  shim.k = (shim.k || 0) + (sw - (shim.k || 0)) * Math.min(1, dt * 0.4); const so = shim.k.toFixed(2); if (shim.style.opacity !== so) shim.style.opacity = so;
  /* the thing that matters: a soft halo when I look at it, and the motes lean toward it */
  const fp = G.focus && G.focus.p, mu = motes.material.uniforms;
  let hk = 0;
  if (fp && G.started && !G.ended && !G.page && !G.talk && !G.vision) {
    camera.getWorldDirection(fwd); const dx = fp[0] - camera.position.x, dy = fp[1] - camera.position.y, dz = fp[2] - camera.position.z, d = Math.hypot(dx, dy, dz) || 1;
    const look = (dx * fwd.x + dy * fwd.y + dz * fwd.z) / d; hk = sm(0.975, 0.995, look) * sm(18, 9, d) * sm(0.8, 2, d);
    mu.uTgt.value.set(fp[0], fp[1], fp[2]);
  }
  R.hk = (R.hk || 0) + (hk - (R.hk || 0)) * Math.min(1, dt * 2.5);
  if (fp && R.hk > 0.01) halo(fp[0], fp[1] + 0.15, fp[2], R.hk * 0.2 * (RM ? 1 : 0.85 + 0.15 * Math.sin(t * 1.4)), 240); else halo(0, -99, 0, 0, 1);
  const td = fp ? Math.hypot(fp[0] - P.x, fp[2] - P.z) : 0;
  mu.uTgtK.value += ((out && fp && td > 2.5 && td < 45 ? 1 : 0) - mu.uTgtK.value) * Math.min(1, dt * 0.5);
  /* stillness shows me something */
  const calmOK = out && !G.page && !G.talk && !G.vision && !G.doing && !G.frozen && !G.lying && !G.book && !journalBusy() && U.uVision.value < 0.01;
  if (!R.cur && calmOK && still > 12 && t > R.next && quietStep()) pick();
  if (R.cur) { const c = R.cur; c.t += dt; const fade = 1 - sm(c.dur - 3, c.dur, c.t), far = Math.hypot(P.x - c.p[0], P.z - c.p[2]) > 30;
    if (far && c.t < c.dur - 3) c.t = c.dur - 3;
    const step = c.kind == 'path' ? 0.09 : 0.11;
    for (let i = 0; i < c.n; i++) as.setX(i, sm(i * step, i * step + 0.7, c.t) * fade * (c.kind == 'path' ? 0.55 * (1 - i / (c.n + 4)) + 0.2 : 0.8));
    as.needsUpdate = true;
    if (R.sign && c.t > 3 && calmOK) { run({ sign: R.sign }); R.sign = null; }
    if (R.look && ((R.lookT -= dt) <= 0 || G.lookAt !== R.look)) { if (G.lookAt === R.look) G.lookAt = null; R.look = null; }
    if (c.t >= c.dur) { lay([]); R.cur = null; R.next = t + 75; } }
  /* the shimmer wave */
  if (W.t < 6) { W.t += dt; U.uMagic.value = RM ? 0 : W.k * sm(0, 0.5, W.t) * (1 - sm(1.4, 3.6, W.t)); U.uMagicPt.value.set(W.x, 0, W.z, W.t * W.speed); } else U.uMagic.value = 0;
  /* the held tone under the wind; and now and then, when I have been still a long while by day, a chime that is almost a bird */
  R.boost = Math.max(0, R.boost - dt / 9);
  held(G.started && !G.ended ? (out ? 0.006 : 0.003) + 0.016 * U.uCalm.value + 0.022 * Math.min(1, R.boost) : 0);
  if (out && U.uCalm.value > 0.6 && day > 0.5 && t > R.birdAt) { const first = !R.birdAt; R.birdAt = t + 22 + Math.random() * 26; if (!first) { const a = Math.random() * 6.283; birdChime([P.x + Math.cos(a) * 12, hgt(P.x, P.z) + 6, P.z + Math.sin(a) * 12], 0.022); } }
}
