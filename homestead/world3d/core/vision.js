/* vision: what is seen with the eyes shut, or with them too far open.
   'dream'    4 to 8 seconds, eyes shut: pencil lines on the dark, a slow wash, the dream's own words.
   'mushroom' 60 to 90 seconds, eyes open: I may look but not walk. Colours drift toward honey and moss, the ink lines
              breathe, tall things lean toward one point, the trail can be inked ahead of me (drawnTrail), and the
              founders can wear my own outline for a breath (faces, in founders.js).
   Reduced motion: a still wash and the words. Nothing here is advice. */
import { THREE, RM, INSTANT, $, clamp, sm, arr } from './base.js';
import { U, scene } from './gfx.js';
import { S, G } from './state.js';
import { P, stopWalk } from './player.js';
import { cam } from './camera.js';
import { here } from './places.js';
import { eyesShut } from './feedback.js';
import { write } from '../ui/journal.js';
import { swell } from '../audio/audio.js';
import { pathX, hgt } from '../world/land.js';

export const VIS = { kind: null, t: 0, sec: 0, o: null, said: 0 };
/* o: sec, say (lines), scene(api, k) every frame with k from 0 to 1, then() */
export function vision(kind, o = {}) {
  if (VIS.kind) return false;
  const dream = kind != 'mushroom', sec = dream ? clamp(o.sec || 6, 4, 8) : clamp(o.sec || 75, 60, 90);
  VIS.kind = dream ? 'dream' : 'mushroom'; VIS.t = 0; VIS.sec = INSTANT ? sec / 12 : sec; VIS.o = o; VIS.said = 0; VIS.lines = arr(o.say).filter(Boolean);
  G.vision = VIS.kind; stopWalk();
  if (dream) { eyesShut(); $('dream').classList.add('on'); swell(0.04, VIS.sec, 1.5); write(VIS.lines); VIS.said = VIS.lines.length; }
  else { const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw); U.uVisPt.value.set(P.x + fx * 16, here().floor(P.x, P.z), P.z + fz * 16); swell(0.07, VIS.sec * 0.8, 6); }
  return true;
}
export function updateVision(dt, t, api) {
  if (!VIS.kind) { if (U.uVision.value > 0) U.uVision.value = Math.max(0, U.uVision.value - dt * 0.5); return; }
  VIS.t += dt; const k = clamp(VIS.t / VIS.sec, 0, 1), o = VIS.o;
  if (VIS.kind == 'mushroom') {
    U.uVision.value = sm(0, 0.12, k) * sm(1, 0.9, k) * (RM ? 0.7 : 1);
    const n = VIS.lines.length; if (VIS.said < n && k > 0.08 + 0.8 * VIS.said / n) write(VIS.lines[VIS.said++]);     /* the words come one at a time, through the whole of it */
  }
  if (o.scene) o.scene(api, k);
  if (k >= 1) { const then = o.then; VIS.kind = null; VIS.o = null; G.vision = null; $('dream').classList.remove('on'); drawnTrail(false); if (then) then(api); }
}
/* the trail ahead, inked as I look along it: a pencil line someone is drawing as I walk */
let ink = null, inkOn = false;
export function drawnTrail(on) {
  inkOn = !!on;
  if (on && !ink) {
    const N = 60, pos = new Float32Array(N * 6), u = new Float32Array(N * 4), idx = [];
    for (let i = 0; i < N; i++) { u[i * 4] = i / (N - 1); u[i * 4 + 1] = 0; u[i * 4 + 2] = i / (N - 1); u[i * 4 + 3] = 1; if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setIndex(idx);
    ink = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uTime: U.uTime }, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
      vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vU;uniform float uK,uTime;void main(){float e=1.-abs(vU.y-.5)*2.;float w=.55+.45*sin(vU.x*140.+sin(vU.x*37.)*3.);
        float a=smoothstep(0.,.5,e)*smoothstep(uK,uK-.05,vU.x)*w*smoothstep(0.,.04,vU.x);if(a<.02)discard;gl_FragColor=vec4(.16,.1,.08,a*.85);}` }));
    ink.frustumCulled = false; ink.renderOrder = 12; scene.add(ink);
  }
  if (ink) { ink.visible = inkOn; if (on) { ink.userData.k = 0; ink.userData.z0 = P.z; ink.userData.dir = Math.cos(cam.yaw) > 0 ? -1 : 1; layInk(); } }
}
function layInk() {
  const P_ = ink.geometry.attributes.position, N = P_.count / 2, d = ink.userData;
  for (let i = 0; i < N; i++) { const z = d.z0 + d.dir * (2 + i * 1.2), x = pathX(z), y = hgt(x, z) + 0.12; P_.setXYZ(i * 2, x - 0.16, y, z); P_.setXYZ(i * 2 + 1, x + 0.16, y, z); }
  P_.needsUpdate = true;
}
export function updateInk(dt) {
  if (!ink || !inkOn) return; const d = ink.userData;
  const along = Math.abs(Math.cos(cam.yaw)) > 0.6 && (Math.cos(cam.yaw) > 0 ? -1 : 1) == d.dir;      /* it only draws while I look along it */
  if (along || RM) d.k = Math.min(1, d.k + dt * (RM ? 1 : 0.11));
  ink.material.uniforms.uK.value = d.k;
}
