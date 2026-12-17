/* motes: fireflies and drifting seeds of light, one pooled cloud of points wrapped round the walker. Stand still long
   enough and the fireflies gather into a ring for a moment. */
import { THREE, RM, rnd } from '../core/base.js';
import { U, COMMON, MAXN, onResize, onQuality } from '../core/gfx.js';
import { LAND } from './land.js';
import { outdoors } from './sky.js';

export const motes = (() => {
  const n = MAXN.motes, o = new Float32Array(n * 3), s = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { o[i * 3] = rnd() * 40; o[i * 3 + 1] = rnd(); o[i * 3 + 2] = rnd() * 40; s[i * 2] = rnd(); s[i * 2 + 1] = i % 3 == 0 ? 1 : 0; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(o, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 2));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { ...U, uPx: { value: 1 }, uCenter: { value: new THREE.Vector2() }, uStill: { value: RM ? 1 : 0 }, uGather: { value: 0 }, uGC: { value: new THREE.Vector3() }, uGR: { value: new THREE.Vector3(1, 0, 0) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec2 aS;uniform float uPx,uStill,uGather;uniform vec2 uCenter;uniform vec3 uGC,uGR;varying vec3 vC;varying float vK;${COMMON}${LAND}
void main(){
  float seedK=aS.y;float t=uTime*(1.-uStill*.7);
  vec2 drift=vec2(.8,.6)*t*(seedK>.5?.55:.08);
  vec2 p=mod(position.xz+drift-uCenter+20.,40.)-20.+uCenter;
  float y=seedK>.5?.6+mod(position.y*6.+t*.16+aS.x,1.)*5.5:.35+position.y*1.9;
  vec3 wp=vec3(p.x+sin(t*.7+aS.x*30.)*.7,hgt(p)+y+sin(t*1.1+aS.x*50.)*.25,p.y+cos(t*.6+aS.x*20.)*.7);
  float edge=1.-smoothstep(15.,20.,length(p-uCenter));
  float blink=seedK>.5?.75+.25*sin(t*1.3+aS.x*9.):smoothstep(.1,.9,sin(t*(1.2+aS.x)+aS.x*40.)*.5+.5);
  if(uStill>.5)blink=.8;
  if(seedK<.5){float ga=aS.x*6.283+uTime*.35;float gk=uGather*smoothstep(0.,1.,uGather*1.6-aS.x*.6);
    wp=mix(wp,uGC+uGR*cos(ga)*1.25+vec3(0.,sin(ga)*1.25,0.),gk);blink=mix(blink,1.,gk);edge=mix(edge,1.,gk);}
  vK=seedK;vC=(seedK>.5?mix(vec3(1.,.93,.75),uGlowCol,.4):vec3(.96,.83,.37))*blink*edge*(seedK>.5?.8:1.)*(1.+uQuiet*.6);
  vec4 mv=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mv;
  gl_PointSize=uPx*(seedK>.5?40.:24.)/max(-mv.z,1.5);
}`,
    fragmentShader: `varying vec3 vC;varying float vK;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);
  float a=smoothstep(.5,0.,d);a=a*a*.55+smoothstep(.12,.04,d);
  if(vK>.5){a=smoothstep(.5,0.,d)*.35+smoothstep(.09,.03,d)+max(0.,1.-abs(q.x)*26.)*max(0.,1.-d*2.2)*.5+max(0.,1.-abs(q.y)*26.)*max(0.,1.-d*2.2)*.5;}
  gl_FragColor=vec4(vC*a,1.);}`
  }));
  m.frustumCulled = false; m.renderOrder = 7; outdoors.add(m); return m;
})();

onResize(q => { motes.material.uniforms.uPx.value = q.px * 4.2; });
onQuality(q => motes.geometry.setDrawRange(0, q.motes));
