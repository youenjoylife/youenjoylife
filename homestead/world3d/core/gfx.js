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

/* quality: starts by device, then follows the frames: it steps down when they run slow and back up when there is room.
   ?q=0..3 pins it. ?fps shows a small readout (frames a second, draw calls, triangles, level, pixel ratio) to report.
   dpr: the pixel ratio cap; near/far/flow: blades of grass and flowers; motes; mist bands; rays: shafts of light;
   lod: how far (m) trees keep their fine forms and their ink (world/props.js); reach: how far small things and their ink
   are drawn (world/paint.js cullPainted) */
export const QL = [
  { dpr: 1, near: 4500, far: 2000, flow: 400, motes: 36, mist: false, rays: 3, lod: 0, reach: 0.6 },
  { dpr: 1.25, near: 8000, far: 3000, flow: 650, motes: 64, mist: true, rays: 5, lod: 6, reach: 0.8 },
  { dpr: 1.5, near: 13000, far: 4000, flow: 950, motes: 96, mist: true, rays: 7, lod: 14, reach: 1 },
  { dpr: 1.75, near: 18000, far: 5600, flow: 1300, motes: 130, mist: true, rays: 9, lod: 26, reach: 1.3 }];
export const QPIN = QS.has('q') ? clamp(+QS.get('q') | 0, 0, 3) : -1;
export const Q = { level: QPIN >= 0 ? QPIN : (COARSE ? 2 : 3), fps: 60, ms: 16.7, px: 1, portrait: true, fov: () => 60 };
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
/* the frame watcher. Windows of about a second (shorter for the first few seconds, so a slow phone settles quickly). Slow:
   under 45 a second, two windows running (one in the first seconds): a level down. Room to spare: 57 or more for five
   windows running: a level up, unless that level was already found too slow in the last minute. A hidden page, or a
   frame over half a second (a stall, a tab coming back), is never counted */
const FW = { acc: 0, n: 0, worst: 0, slow: 0, good: 0, t: 0, failed: [0, 0, 0, 0], ups: 0 };
export function watchFrames(raw, running) {
  if (raw >= 0.5 || document.hidden) return;
  FW.acc += raw; FW.n++; FW.t += raw;
  const win = FW.t < 6 ? 0.8 : 1.2;
  if (FW.acc < win) return;
  Q.fps = FW.n / FW.acc; Q.ms = 1000 * FW.acc / FW.n; FW.acc = 0; FW.n = 0;
  if (QPIN >= 0 || !running) { FW.slow = FW.good = 0; return; }
  if (Q.fps < 45) { FW.good = 0; if (++FW.slow >= (FW.t < 8 ? 1 : 2) && Q.level > 0) { FW.failed[Q.level] = FW.t; Q.level--; FW.slow = 0; applyQuality(); } }
  else if (Q.fps >= 57) { FW.slow = 0; if (++FW.good >= 5 && Q.level < 3 && FW.t - FW.failed[Q.level + 1] > 60) { Q.level++; FW.good = 0; FW.ups++; applyQuality(); } }
  else FW.slow = FW.good = 0;
}
/* ?fps: the readout, for reporting what a real phone does */
export const FPS = QS.has('fps') ? (() => {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:max(6px,env(safe-area-inset-left));bottom:max(6px,env(safe-area-inset-bottom));z-index:50;font:11px/1.3 ui-monospace,monospace;color:#fff;background:rgba(0,0,0,.55);padding:3px 6px;border-radius:4px;pointer-events:none;white-space:pre';
  document.body.appendChild(el); let t = 0, calls = 0, tris = 0;
  return { frame(now) { calls = renderer.info.render.calls; tris = renderer.info.render.triangles; if (now - t < 500) return; t = now;
    el.textContent = `${Q.fps.toFixed(0)} fps  ${Q.ms.toFixed(1)} ms\n${calls} calls  ${(tris / 1000).toFixed(0)}k tris\nq${Q.level}${QPIN >= 0 ? ' pinned' : ''}  dpr ${(Q.dpr || 1).toFixed(2)}`; } };
})() : null;
