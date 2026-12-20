/* gfx: the renderer, the one scene and camera, the uniforms every painted shader shares, and quality that scales itself. */
import { THREE, QS, RM, COARSE, $, clamp, C } from './base.js';

export const U = {
  uTime: { value: 0 }, uWarm: { value: 0 }, uWind: { value: RM ? 0.3 : 1 },
  uSunDir: { value: new THREE.Vector3(0.22, 0.3, -1).normalize() },
  uShadow: { value: C('#000') }, uLight: { value: C('#fff') }, uFogCol: { value: C('#000') }, uGlowCol: { value: C('#000') },
  uFogK: { value: 0.0105 }, uFirePos: { value: new THREE.Vector3(0, 0.5, 0) }, uFire: { value: 0 }, uFireCol: { value: C('#ffb060') },
  uPlayer: { value: new THREE.Vector3() }, uFP: { value: 1 },
  uBow: { value: 0 }, uQuiet: { value: 0 }, uHead: { value: new THREE.Vector2(0, -1) },
  uDeep: { value: 0 }, uVision: { value: 0 }, uVisPt: { value: new THREE.Vector3() }, uLift: { value: 0 },
  uCalm: { value: 0 }, uPool: { value: 0 }, uBreath: { value: RM ? 0 : 1 }, uMagic: { value: 0 }, uMagicPt: { value: new THREE.Vector4(0, -99, 0, 0) }      /* world/magic.js: stillness, the light that pools, its breathing, the shimmer that runs out over the land */
  /* colour deepened by a changed eye; a vision; where the trees lean to; the dark given shape */
};
/* shared GLSL: the uniforms, the fire's reach, and the pastel fog */
export const COMMON = `
uniform float uTime,uWarm,uWind,uFogK,uFire,uFP,uBow,uQuiet,uDeep,uVision,uLift,uCalm,uPool,uBreath,uMagic;uniform vec2 uHead;
uniform vec3 uSunDir,uShadow,uLight,uFogCol,uGlowCol,uFirePos,uFireCol,uPlayer,uVisPt;uniform vec4 uMagicPt;
float fireAt(vec3 wp){vec3 L=uFirePos-wp;return uFire/(1.+dot(L,L)*.045);}
vec3 applyFog(vec3 c,vec3 wp){
  vec3 v=wp-cameraPosition;float d=length(v);
  float f=1.-exp(-d*d*uFogK*uFogK);f*=mix(1.,.5,smoothstep(0.,45.,wp.y));
  float g=pow(max(dot(normalize(v.xz),normalize(uSunDir.xz)),0.),3.);
  float l=dot(c,vec3(.3,.55,.15));
  c=mix(vec3(l),c,1.+.42*uDeep+.34*uCalm);c*=1.+uCalm*.05;
  /* light that pools on the land in soft warm patches, and breathes */
  if(uPool>0.){float pl=sin(wp.x*.12+sin(wp.z*.071)*2.3)*sin(wp.z*.14+sin(wp.x*.053)*1.9);
    pl=smoothstep(.2,.95,pl)*(1.-uBreath*.35+uBreath*.35*sin(uTime*.31+wp.x*.017+wp.z*.011));c+=c*uGlowCol*pl*uPool*.2;}
  /* the shimmer that runs out over the land when it shows me something */
  if(uMagic>0.){float md=length(wp.xz-uMagicPt.xz)-uMagicPt.w;float mw=exp(-md*md*.18);c+=(uGlowCol*.3+c*.3)*mw*uMagic;}c+=(vec3(.2,.21,.3)*(1.-smoothstep(0.,.5,l)))*uLift;
  if(uVision>0.){vec3 t=mix(vec3(.2,.26,.13),vec3(1.,.8,.42),smoothstep(.05,.75,l+.06*sin(wp.x*.35+wp.z*.27${RM ? '' : '+uTime*.5'})));c=mix(c,t,uVision*.62);}
  return max(mix(c,mix(uFogCol,uGlowCol,g*.5),clamp(f,0.,1.)),0.);}
`;
export const NOISE = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
`;

export const canvas = $('world');
let r;
try { r = new THREE.WebGLRenderer({ canvas, antialias: !QS.has('noaa'), powerPreference: 'high-performance', alpha: false }); }
catch (e) { $('err').style.display = 'flex'; $('title').style.display = 'none'; throw e; }
export const renderer = r;
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor('#0b0a10');
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 520); scene.add(camera);

/* quality: starts by device, steps down by itself if frames run slow. ?q=0..3 pins it. */
export const QL = [
  { dpr: 1, near: 9000, far: 3000, flow: 500, motes: 40, mist: false },
  { dpr: 1.25, near: 16000, far: 5000, flow: 900, motes: 70, mist: true },
  { dpr: 1.5, near: 26000, far: 7000, flow: 1300, motes: 100, mist: true },
  { dpr: 1.5, near: 38000, far: 9000, flow: 1700, motes: 130, mist: true }];
export const QPIN = QS.has('q') ? clamp(+QS.get('q') | 0, 0, 3) : -1;
export const Q = { level: QPIN >= 0 ? QPIN : (COARSE ? 2 : 3), fps: 60, px: 1, portrait: true, fov: () => 60 };
export const MAXN = QL[3];
const resizers = [], qualities = [];
export const onResize = f => resizers.push(f), onQuality = f => qualities.push(f);
export function resize() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, QL[Q.level].dpr);
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
  Q.portrait = h > w; camera.aspect = w / h; camera.fov = Q.fov(); camera.updateProjectionMatrix();
  Q.px = h * dpr / 900; Q.dpr = dpr;
  resizers.forEach(f => f(Q));
}
export function applyQuality() { qualities.forEach(f => f(QL[Q.level])); resize(); }
addEventListener('resize', resize);
let fAcc = 0, fN = 0, slow = 0;
export function watchFrames(raw, running) {
  if (raw < 0.5) { fAcc += raw; fN++; }
  if (fAcc > 1.5) { Q.fps = fN / fAcc; fAcc = 0; fN = 0; if (QPIN < 0 && running && Q.fps < 45 && Q.level > 0) { if (++slow >= 2) { Q.level--; slow = 0; applyQuality(); } } else slow = 0; }
}
