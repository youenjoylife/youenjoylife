/* feedback: what answers a touch. An ink ripple where the finger lands, a small buzz where the phone can, a puff of
   dust or petals from a touched thing, a wobble, a warm wash over the page, and a small pool of soft lights. */
import { THREE, RM, $, clamp } from './base.js';
import { scene, canvas, onResize } from './gfx.js';

export const buzz = p => { try { if (navigator.vibrate && !RM) navigator.vibrate(p); } catch (e) {} };
const blooms = [0, 1, 2].map(() => { const d = document.createElement('i'); d.className = 'bloom'; document.body.appendChild(d); return d; }); let bloomI = 0;
export function bloom(x, y, warm) { const d = blooms[bloomI++ % 3]; d.style.left = x + 'px'; d.style.top = y + 'px'; d.classList.toggle('warm', !!warm); d.classList.remove('go'); void d.offsetWidth; d.classList.add('go'); }
/* waking: my lids are shut; then they open, close once, and open, and the world swims into focus */
let blurT = 0, blurD = 1;
export function eyesShut() { const l = $('lids'); l.classList.remove('open'); l.classList.add('shut'); }
export function wakeEyes(sec = 9) { const l = $('lids'); l.classList.remove('shut'); l.classList.add('open'); blurD = RM ? 1 : sec; blurT = 0.0001; setTimeout(() => l.classList.remove('open'), 6000); }
function stepEyes(dt) {
  if (blurT <= 0) return; blurT += dt; const k = clamp(blurT / blurD, 0, 1), e = (1 - k) * (1 - k);
  canvas.style.filter = k >= 1 ? '' : `blur(${(e * (RM ? 5 : 13) * (RM ? 1 : 0.78 + 0.22 * Math.sin(blurT * 2.3))).toFixed(1)}px) brightness(${(1 + e * 0.3).toFixed(2)})`;
  if (k >= 1) blurT = 0;
}
export function wash() { const ws = $('wash'); ws.classList.remove('go'); void ws.offsetWidth; ws.classList.add('go'); }

/* soft lights, pooled: a region asks for a slot once and sets it each frame */
const GLN = 16, glows = (() => {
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
export function flushGlows() { const ga = glows.geometry.attributes; ga.position.needsUpdate = ga.aA.needsUpdate = ga.aSz.needsUpdate = true; }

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
  for (let i = wobs.length - 1; i >= 0; i--) { const w = wobs[i]; w.t += dt; w.o.rotation.z = w.z + Math.sin(w.t * 22) * 0.28 * Math.exp(-w.t * 5); if (w.t > 1.2) { w.o.rotation.z = w.z; wobs.splice(i, 1); } }
  flushGlows();
}
onResize(q => { glows.material.uniforms.uPx.value = q.px; puffs.material.uniforms.uPx.value = q.px; });
