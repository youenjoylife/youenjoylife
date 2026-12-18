/* weather: rain and hail, each one pooled cloud of points wrapped round the eye, so a storm costs one draw call.
   rain(on, strength) and hail(on). The sound comes with it. Reduced motion: fewer drops, falling slowly. */
import { THREE, RM, rnd } from '../core/base.js';
import { U, COMMON, onResize } from '../core/gfx.js';
import { outdoors } from './sky.js';
import { loop, sfx, sounds } from '../audio/audio.js';

const W = { rain: 0, rainWant: 0, hail: 0, hailWant: 0, m: null, h: null, hailAt: 0 };
function cloud(n, box, vs, fs, blend) {
  const p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = rnd() * box; p[i * 3 + 1] = rnd() * 14; p[i * 3 + 2] = rnd() * box; s[i] = rnd(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { ...U, uPx: { value: 1 }, uA: { value: 0 }, uStill: { value: RM ? 1 : 0 } }, transparent: true, depthWrite: false, blending: blend || THREE.NormalBlending, vertexShader: vs, fragmentShader: fs }));
  m.frustumCulled = false; m.renderOrder = 10; m.visible = false; outdoors.add(m); onResize(q => { m.material.uniforms.uPx.value = q.px; }); return m;
}
function make() {
  W.m = cloud(420, 26, `attribute float aS;uniform float uPx,uA,uStill;varying float vA;${COMMON}
void main(){float sp=(uStill>.5?4.:15.)+aS*5.;vec3 p=position;p.y=mod(p.y-uTime*sp,14.);
  p.xz=mod(p.xz-cameraPosition.xz+13.+vec2(.8,.6)*p.y*.12,26.)-13.+cameraPosition.xz;p.y+=cameraPosition.y-5.;
  vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vA=uA*step(aS,uA*1.2)*smoothstep(13.,9.,length(p.xz-cameraPosition.xz));gl_PointSize=uPx*(34.+aS*26.)/max(-mv.z,1.);}`,
    `varying float vA;uniform vec3 uLight;void main(){vec2 q=gl_PointCoord-.5;float a=smoothstep(.07,.0,abs(q.x+q.y*.12))*smoothstep(.5,.2,abs(q.y))*vA;if(a<.02)discard;gl_FragColor=vec4(mix(vec3(.72,.8,.9),uLight,.4),a*.55);}`);
  W.h = cloud(110, 22, `attribute float aS;uniform float uPx,uA,uStill;varying float vA;${COMMON}
void main(){float sp=(uStill>.5?5.:19.)+aS*6.;vec3 p=position;float ph=p.y-uTime*sp;p.y=mod(ph,14.);
  p.xz=mod(p.xz-cameraPosition.xz+11.,22.)-11.+cameraPosition.xz;p.y+=cameraPosition.y-4.;
  vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;vA=uA*step(aS,uA)*smoothstep(11.,8.,length(p.xz-cameraPosition.xz));gl_PointSize=uPx*(15.+aS*9.)/max(-mv.z,1.);}`,
    `varying float vA;uniform vec3 uLight;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.3,d)*vA;if(a<.02)discard;gl_FragColor=vec4(mix(vec3(.93,.95,1.),uLight,.3),a);}`);
}
/* strength 0 to 1 */
export function rain(on, strength = 0.7) { if (!W.m) make(); W.rainWant = on ? Math.max(0.15, Math.min(1, strength)) : 0; if (on) sounds(['waters_rain_1']); }
export function hail(on) { if (!W.m) make(); W.hailWant = on ? 1 : 0; if (on) sounds(['garden_hail_1']); }
export const weather = () => ({ rain: W.rain, hail: W.hail });
export function updateWeather(dt, t, out) {
  if (!W.m) return;
  W.rain += (W.rainWant - W.rain) * Math.min(1, dt * 0.5); W.hail += (W.hailWant - W.hail) * Math.min(1, dt * 0.8);
  W.m.visible = W.rain > 0.02 && out; W.m.material.uniforms.uA.value = W.rain; W.h.visible = W.hail > 0.02 && out; W.h.material.uniforms.uA.value = W.hail;
  loop('waters_rain_1', W.rain * 0.5, 2.5);
  if (W.hail > 0.3 && t > W.hailAt) { W.hailAt = t + 2.2 + Math.random() * 1.5; sfx('garden_hail_1', 0.3 * W.hail, 0.9 + Math.random() * 0.2); }
}
