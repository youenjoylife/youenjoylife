/* sheen: the magic in the light of the scenes. Every painted thing has a soft rim of colour that turns as I look round
   it, a faint shimmer that drifts over it, and the fire's light breathing on it (world3d/world/paint.js SHEEN, opt-in);
   the grass is of many kinds and wears dew at first light (grass.js GRASSFX); the water carries moving light
   (water.js WATERFX); and small glints hang and turn in the air round me. How I see moves it: afraid, it is dull and
   cool; open, it is rich and warm. Reduced motion keeps it all still. One draw for the glints. */
import { THREE, RM, C, clamp } from '../world3d/core/base.js';
import { U, scene, camera, onResize, onQuality } from '../world3d/core/gfx.js';
import { SHEEN } from '../world3d/world/paint.js';
import { GRASSFX } from '../world3d/world/grass.js';
import { WATERFX } from '../world3d/world/water.js';

const BAND = { fear: { k: 0.42, col: C('#9fb0e8'), glint: 0.35 }, wary: { k: 0.85, col: C('#ffe2b8'), glint: 0.75 }, open: { k: 1.2, col: C('#ffd08a'), glint: 1.15 } };
const N = 140, BOX = 16;
const glints = (() => {
  const g = new THREE.BufferGeometry(), p = new Float32Array(N * 3), s = new Float32Array(N * 4);
  let seed = 9173; const r = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < N; i++) { p[i * 3] = r() * BOX; p[i * 3 + 1] = r() * 4.2; p[i * 3 + 2] = r() * BOX; s[i * 4] = r(); s[i * 4 + 1] = r(); s[i * 4 + 2] = r(); s[i * 4 + 3] = 0.6 + r() * 0.8; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 4));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uK: { value: 0 }, uPx: { value: 1 }, uC: { value: new THREE.Vector3() }, uTint: SHEEN.col, uFogCol: U.uFogCol, uLight: U.uLight, uFireCol: U.uFireCol, uFirePos: U.uFirePos, uFire: U.uFire },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aS;uniform float uT,uK,uPx;uniform vec3 uC,uTint,uLight,uFireCol,uFirePos;uniform float uFire;varying vec3 vC;varying float vA;
void main(){
  vec3 p=position;p.y+=fract(aS.x+uT*.006*aS.w)*4.2-position.y;
  p.x+=sin(uT*.21*aS.w+aS.y*30.)*.6;p.z+=cos(uT*.17*aS.w+aS.z*30.)*.6;p.y+=sin(uT*.4+aS.x*20.)*.15;
  vec3 w=vec3(mod(p.x-uC.x+${BOX / 2}.,${BOX}.)+uC.x-${BOX / 2}.,uC.y-1.4+p.y,mod(p.z-uC.z+${BOX / 2}.,${BOX}.)+uC.z-${BOX / 2}.);
  float tw=.35+.65*pow(.5+.5*sin(uT*(1.1+aS.w)+aS.y*40.),3.);
  float life=sin(fract(aS.x+uT*.006*aS.w)*3.1416);
  vec3 iri=.62+.38*cos(6.2832*(vec3(0.,.33,.67)+aS.z+uT*.02));
  vec3 L=uFirePos-w;float f=uFire/(1.+dot(L,L)*.09);
  vC=mix(iri,uTint,.4)*(.55+.45*uLight)+uFireCol*f*.8;vA=tw*life*uK;
  vec4 mv=viewMatrix*vec4(w,1.);float d=-mv.z;vA*=smoothstep(.6,1.6,d)*(1.-smoothstep(9.,13.,d));
  gl_Position=projectionMatrix*mv;gl_PointSize=uPx*(14.+aS.w*10.)/max(d,1.);
}`,
    fragmentShader: `varying vec3 vC;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);
  float a=smoothstep(.5,.0,d);a=a*a*.5+smoothstep(.14,.03,d)+max(0.,1.-abs(q.x)*22.)*max(0.,1.-d*2.4)*.35+max(0.,1.-abs(q.y)*22.)*max(0.,1.-d*2.4)*.35;
  gl_FragColor=vec4(vC*a*vA,1.);}`
  }));
  m.frustumCulled = false; m.renderOrder = 8; scene.add(m); return m;
})();
onResize(q => { glints.material.uniforms.uPx.value = q.px * 3.4; });
onQuality(q => glints.geometry.setDrawRange(0, Math.min(N, 50 + q.motes)));

const S = { k: 0.85, glint: 0.7, dew: 0, wk: 0, clock: 0 }, col = new THREE.Color();
/* each frame: band (fear, wary, open), the place I am in, the sky's mood, and whether a place of water is near */
export function stepSheen(dt, band, place, mood) {
  const B = BAND[band] || BAND.wary, e = Math.min(1, dt * 0.6);
  if (!RM) S.clock += dt;
  SHEEN.t.value = GRASSFX.t.value = WATERFX.t.value = S.clock;
  const night = /night/.test(mood || ''), dawn = /dawn/.test(place || '') || /dawn/.test(mood || '');
  S.k += (B.k * (night ? 0.75 : 1) - S.k) * e; SHEEN.k.value = S.k;
  col.copy(B.col); if (night) col.lerp(C('#a8b8ff'), 0.35); SHEEN.col.value.lerp(col, e);
  S.dew += ((dawn ? 1 : 0.12) * (band == 'fear' ? 0.5 : 1) - S.dew) * e; GRASSFX.dew.value = S.dew; GRASSFX.vary.value = 1;
  S.wk += (B.k * 0.9 - S.wk) * e; WATERFX.k.value = S.wk;
  S.glint += (B.glint * (night ? 1.3 : dawn ? 1.2 : 1) - S.glint) * e;
  const u = glints.material.uniforms; u.uT.value = S.clock; u.uK.value = S.glint * 0.9; u.uC.value.copy(camera.position);
}
