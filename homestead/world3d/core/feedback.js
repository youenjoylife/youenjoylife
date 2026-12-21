/* feedback: what answers a touch. An ink ripple where the finger lands, a small buzz where the phone can, a puff of
   dust or petals from a touched thing, a wobble, a warm wash over the page, and a small pool of soft lights.
   Every tap on a thing is answered at once (touch): the thing gives a little under the finger, a soft ring of light
   closes on it and lets go, it makes the sound of what it is made of, and the phone gives a small buzz to match. */
import { THREE, RM, $, clamp } from './base.js';
import { scene, camera, canvas, onResize } from './gfx.js';
import { tapSound } from '../audio/audio.js';

/* the phone's small buzz. buzz(ms), buzz([on, off, on, ...]) or buzz('name') for one of these. Phones that cannot
   (iPhones) simply do nothing; reduced motion turns it off. Every buzz is counted (FB.buzzes, FB.lastBuzz) for the tests */
export const BUZZES = {
  tap: 8, soft: 5,
  catch: [12, 70, 18, 60, 28, 50, 40],          /* the fire catching: a swell of small pulses */
  wood: 5, stone: 4,                            /* a footstep on boards or on rock: barely there */
  heart: [14, 130, 22],                         /* one soft double beat (heartbeat() keeps it going in the dark) */
  hush: [6, 90, 6]
};
export const buzz = p => { if (typeof p == 'string') p = BUZZES[p]; if (p == null) return; FB.buzzes = (FB.buzzes || 0) + 1; FB.lastBuzz = p; FB.lastBuzzT = performance.now();
  try { if (navigator.vibrate && !RM) navigator.vibrate(p); } catch (e) {} };
/* a slow heartbeat felt in the hand, for the dark moments: on(true) starts it (a beat about every 1.1 s, a run of eight
   then a long rest, so it never nags), on(false) lets it fade. The game turns it on by itself in the dark away from a
   fire (stepHeart); a region can ask with api.heartbeat(true/false) */
const HB = { want: false, t: 0, n: 0, rest: 0, auto: false };
export function heartbeat(on) { HB.want = !!on; }
export function stepHeart(dt, dark) {
  const on = HB.want || dark; FB.heart = on;
  if (!on) { HB.t = 0; HB.n = 0; HB.rest = Math.max(0, HB.rest - dt); return; }
  if (HB.rest > 0) { HB.rest -= dt; return; }
  HB.t -= dt; if (HB.t > 0) return;
  buzz('heart'); HB.n++; HB.t = 1.05 + Math.random() * 0.12;
  if (HB.n >= 8) { HB.n = 0; HB.rest = 24; }
}
/* a soft blink: the lids close and open in about a quarter of a second (never while they are already shut or opening) */
let blinkAt = -1e9;
export function blink() {
  const l = $('lids'), now = performance.now(); if (RM || !l || l.classList.contains('shut') || l.classList.contains('open') || now - blinkAt < 2500) return false;
  blinkAt = now; FB.blinks = (FB.blinks || 0) + 1; l.classList.remove('blink'); void l.offsetWidth; l.classList.add('blink'); setTimeout(() => l.classList.remove('blink'), 420); return true;
}
const blooms = [0, 1, 2].map(() => { const d = document.createElement('i'); d.className = 'bloom'; document.body.appendChild(d); return d; }); let bloomI = 0;
export function bloom(x, y, warm) { const d = blooms[bloomI++ % 3]; d.style.left = x + 'px'; d.style.top = y + 'px'; d.classList.toggle('warm', !!warm); d.classList.remove('go'); void d.offsetWidth; d.classList.add('go'); }
/* waking: my lids are shut; then they open, close once, and open, and the world swims into focus */
let blurT = 0, blurD = 1;
export function eyesShut() { const l = $('lids'); l.classList.remove('open'); l.classList.add('shut'); }
export function wakeEyes(sec = 9) { const l = $('lids'); l.classList.remove('shut'); l.classList.add('open'); blurD = RM ? 1 : sec; blurT = 0.0001; setTimeout(() => { l.classList.remove('open'); setTimeout(blink, 900); }, 6000); }   /* and once awake, one soft blink */
function stepEyes(dt) {
  if (blurT <= 0) return; blurT += dt; const k = clamp(blurT / blurD, 0, 1), e = (1 - k) * (1 - k);
  canvas.style.filter = k >= 1 ? '' : `blur(${(e * (RM ? 5 : 13) * (RM ? 1 : 0.78 + 0.22 * Math.sin(blurT * 2.3))).toFixed(1)}px) brightness(${(1 + e * 0.3).toFixed(2)})`;
  if (k >= 1) blurT = 0;
}
export function wash() { const ws = $('wash'); ws.classList.remove('go'); void ws.offsetWidth; ws.classList.add('go'); }

/* soft lights, pooled: a region asks for a slot once and sets it each frame */
const GLN = 48, glows = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(GLN * 3), 3)); g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(GLN), 1));
  g.setAttribute('aSz', new THREE.BufferAttribute(new Float32Array(GLN), 1)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(GLN * 3).fill(1), 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aA,aSz;attribute vec3 aC;uniform float uPx;varying vec3 vC;void main(){vC=aC*aA;vec4 mv=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
      gl_PointSize=aSz<0.?-aSz*uPx:uPx*aSz/max(-mv.z,.6);}`,
    fragmentShader: `varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(vC*(a*a*.7+smoothstep(.14,.02,d)*.6),1.);}`
  }));
  m.frustumCulled = false; m.renderOrder = 8; scene.add(m); return m;
})();
let glowN = 0;
/* a light of one colour. The returned function places it: (x,y,z, alpha, size). A negative size is in screen pixels. */
export function glowSlot(r = 1, g = 0.86, b = 0.55) {
  const i = glowN++ % GLN, ga = glows.geometry.attributes; ga.aC.setXYZ(i, r, g, b); ga.aC.needsUpdate = true;
  return (x, y, z, a, sz) => { ga.position.setXYZ(i, x, y, z); ga.aA.setX(i, a); ga.aSz.setX(i, sz); };
}
export function flushGlows() { const ga = glows.geometry.attributes, a = ga.aA.array; ga.position.needsUpdate = ga.aA.needsUpdate = ga.aSz.needsUpdate = true;
  let on = false; for (let i = 0; i < glowN && i < GLN; i++) if (a[i] > 0.002) { on = true; break; } glows.visible = on; }      /* no lit slot, no draw */

/* dust, petals and sparks that puff out of a touched thing: one small pool */
const PN = 44, puffs = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PN * 3), 3)); g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(PN), 1)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(PN * 3), 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uPx: { value: 1 } }, transparent: true, depthWrite: false,
    vertexShader: `attribute float aA;attribute vec3 aC;uniform float uPx;varying vec4 vC;void main(){vC=vec4(aC,aA);vec4 mv=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uPx*(10.+16.*aA)/max(-mv.z,.5);}`,
    fragmentShader: `varying vec4 vC;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.32,d)*vC.a;if(a<.02)discard;gl_FragColor=vec4(vC.rgb,a);}`
  }));
  m.frustumCulled = false; m.renderOrder = 9; m.userData = { v: new Float32Array(PN * 3), life: new Float32Array(PN), next: 0, live: 0 }; scene.add(m); return m;
})();
const PUFF = { dust: ['#C9AE80', '#e3cfa2', '#a8906a'], petal: ['#F4D35E', '#FBF4E2', '#E9A24E', '#E3B44A'], spark: ['#FFD58A', '#E9A24E', '#FBF4E2'], pale: ['#FBF4E2', '#d9cfe6'], ash: ['#b8b4b0', '#8a8a8a', '#d8d4cc'] };
export function puff(x, y, z, kind = 'dust', n = 8) {
  if (RM) n = Math.min(n, 3);
  const d = puffs.userData, Pp = puffs.geometry.attributes.position, Cc = puffs.geometry.attributes.aC, cs = PUFF[kind] || PUFF.dust, c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const k = d.next = (d.next + 1) % PN; Pp.setXYZ(k, x + (Math.random() - 0.5) * 0.1, y + (Math.random() - 0.5) * 0.1, z + (Math.random() - 0.5) * 0.1);
    d.v[k * 3] = (Math.random() - 0.5) * 1.1; d.v[k * 3 + 1] = 0.4 + Math.random() * (kind == 'dust' ? 0.5 : 1.1); d.v[k * 3 + 2] = (Math.random() - 0.5) * 1.1; d.life[k] = 0.7 + Math.random() * 0.5;
    c.set(cs[i % cs.length]); Cc.setXYZ(k, c.r, c.g, c.b);
  }
  Cc.needsUpdate = true; d.live = 1.4;
}
/* ---- what a thing is made of: wood stone cloth water leaf clay. A thing may say (mat: 'stone'); else its name is read */
const MATRX = [['stone', /stone|rock|cairn|flint|slab|scree|wall|hearth|mark/], ['wood', /wood|twig|log|limb|tree|board|spindle|drill|door|gate|bench|carv|snag|hook|post|fence|shelf|latch|stump|branch|plank|withies/],
  ['water', /water|seep|stream|spring|pool|ford|drip|rain|well|bucket/], ['leaf', /grass|tuft|leaf|leaves|fluff|cattail|shroom|herb|moss|fern|flower|tinder|nest|willow|reed|root|seed|berry|bush/], ['clay', /clay|cob|pot|jar|crock|bowl|kiln|mud|brick|daub/], ['cloth', /cloth|coat|pack|blanket|rope|cord|sack|boot|scarf|hide|wool/]];
const BUZZ = { wood: 10, stone: [6, 24, 8], cloth: 5, water: [4, 18, 4, 18, 4], leaf: 4, clay: 14 };
export function matOf(o) { if (!o) return 'cloth'; if (o.mat) return o.mat; const n = String(o.id || o).toLowerCase(); for (const [m, rx] of MATRX) if (rx.test(n)) return m; return 'cloth'; }
/* a soft ring of light that closes on a touched thing and lets go: one small quad, drawn only while it lasts */
const pressM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uWarm: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec2 vU;void main(){vU=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 vU;uniform float uT,uWarm;void main(){float d=length(vU)*2.;
    float in_=smoothstep(0.,.16,uT),out_=smoothstep(.16,1.,uT);float r=mix(.82,.62,in_)+.3*out_*(2.-out_);
    float a=(smoothstep(.13,0.,abs(d-r))*.75+smoothstep(.45,0.,abs(d-r))*.28+smoothstep(r,0.,d)*.16*(1.-out_))*(1.-out_)*(1.-out_)*smoothstep(1.,.9,d);
    gl_FragColor=vec4(mix(vec3(.9,.92,1.),vec3(1.,.84,.5),uWarm)*a,1.);}`
}));
pressM.renderOrder = 21; pressM.frustumCulled = false; pressM.visible = false; scene.add(pressM);
export const FB = { tapAt: 0, taps: 0 };
export function press(x, y, z, r = 0.6, warm = 1) {
  pressM.position.set(x, y, z); pressM.scale.setScalar(Math.max(0.2, r * 1.5)); pressM.quaternion.copy(camera.quaternion);
  pressM.material.uniforms.uT.value = RM ? 0.16 : 0; pressM.material.uniforms.uWarm.value = warm; pressM.visible = true; FB.tapAt = performance.now(); FB.taps++;
}
/* a thing gives under the finger, then springs back (its scale, so a wobble can go on at the same time) */
const sqs = [];
export function squash(o, amt = 1) {
  if (!o || !o.scale) return; let q = sqs.find(q => q.o === o);
  if (!q) { q = { o, s: o.scale.clone(), t: 0, a: amt }; sqs.push(q); } q.t = 0; q.a = amt;
  const k = 0.07 * amt; o.scale.set(q.s.x * (1 + k * 0.6), q.s.y * (1 - k), q.s.z * (1 + k * 0.6));                    /* at once: the press is seen in the very next frame */
}
/* the whole answer to a finger on a thing. o: p [x,y,z], r (its size), mat, mesh (to squash), v (how loud), far */
export function touch(o) {
  const mat = matOf(o), p = o.p;
  if (p) press(p[0], p[1], p[2], o.far ? Math.hypot(p[0] - camera.position.x, p[1] - camera.position.y, p[2] - camera.position.z) * 0.1 : o.r || 0.6);
  if (o.mesh) squash(o.mesh, o.hard ? 1.6 : 1);
  tapSound(mat, o.v == null ? 0.6 : o.v); buzz(o.hard ? (Array.isArray(BUZZ[mat]) ? BUZZ[mat] : BUZZ[mat] + 6) : BUZZ[mat]);
  return mat;
}
/* a finger on the bare ground: the smallest answer, the sound of what is underfoot and a breath of dust */
export function pat(x, y, z, kind) {
  tapSound(kind == 'water' ? 'water' : kind == 'wood' ? 'wood' : kind == 'stone' || kind == 'scree' ? 'stone' : kind == 'mud' || kind == 'cob' ? 'clay' : 'ground', 0.3);
  if (kind != 'water' && kind != 'wood' && kind != 'stone') puff(x, y + 0.04, z, 'dust', 2);
  buzz(3);
}
const wobs = [];
export function wobble(o) { if (o) wobs.push({ o, t: 0, z: o.userData.rz0 != null ? o.userData.rz0 : (o.userData.rz0 = o.rotation.z) }); }
export function stepFeedback(dt) {
  stepEyes(dt);
  const d = puffs.userData; puffs.visible = d.live > 0;
  if (d.live > 0) {
    d.live -= dt; const Pp = puffs.geometry.attributes.position, A = puffs.geometry.attributes.aA;
    for (let k = 0; k < PN; k++) {
      if (d.life[k] <= 0) { A.setX(k, 0); continue; }
      d.life[k] -= dt; d.v[k * 3 + 1] -= dt * 1.5; d.v[k * 3] *= 1 - dt * 1.5; d.v[k * 3 + 2] *= 1 - dt * 1.5;
      Pp.setXYZ(k, Pp.getX(k) + d.v[k * 3] * dt + 0.25 * dt, Pp.getY(k) + d.v[k * 3 + 1] * dt, Pp.getZ(k) + d.v[k * 3 + 2] * dt + 0.18 * dt); A.setX(k, clamp(d.life[k] * 1.6, 0, 1));
    }
    Pp.needsUpdate = true; A.needsUpdate = true;
  }
  if (pressM.visible) { const u = pressM.material.uniforms.uT; u.value += dt / 0.55; pressM.quaternion.copy(camera.quaternion); if (u.value >= 1) pressM.visible = false; }
  for (let i = sqs.length - 1; i >= 0; i--) {
    const q = sqs[i]; q.t += dt; const k = RM ? (q.t < 0.12 ? 0.07 * q.a : 0) : 0.07 * q.a * Math.cos(q.t * 26) * Math.exp(-q.t * 9);
    q.o.scale.set(q.s.x * (1 + k * 0.6), q.s.y * (1 - k), q.s.z * (1 + k * 0.6)); if (q.t > 0.7) { q.o.scale.copy(q.s); sqs.splice(i, 1); }
  }
  for (let i = wobs.length - 1; i >= 0; i--) { const w = wobs[i]; w.t += dt; w.o.rotation.z = w.z + Math.sin(w.t * 22) * 0.28 * Math.exp(-w.t * 5); if (w.t > 1.2) { w.o.rotation.z = w.z; wobs.splice(i, 1); } }
  flushGlows();
}
onResize(q => { glows.material.uniforms.uPx.value = q.px; puffs.material.uniforms.uPx.value = q.px; });
