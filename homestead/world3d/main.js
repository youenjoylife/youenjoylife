/* Homestead, a walkable test: the opening of "Homestead: The Hand Remembers" as a small third-person 3D slice.
   The gate at dusk, the key where the rain once went, the ring of stones, the first fire. All journal text is
   taken word for word from the 2D game (blend/regions/a_opening.js and the story lines it reads).
   One module, no build step. three.js is vendored in lib/. Everything is drawn with a handful of small painted
   shaders: banded light with tinted shadows, inverted-hull ink lines, pastel fog. No real-time shadows. */
import * as THREE from './lib/three.module.min.js';

THREE.ColorManagement.enabled = false;
const QS = new URLSearchParams(location.search);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || QS.has('rm');
const COARSE = matchMedia('(pointer: coarse)').matches;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const C = h => new THREE.Color(h);
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rr = (a, b) => a + (b - a) * rnd();

/* ------------------------------------------------------------------ the land */
const FX = 1.6, FZ = -13.5;                       /* the fire circle */
const pathX = z => -1.6 * Math.sin(z * 0.11);
function hgt(x, z) {
  const r = Math.hypot(x, z - 4), amp = 0.22 + 3.2 * sm(26, 95, r);
  const n = Math.sin(x * 0.071 + 1.3) * Math.cos(z * 0.063 - 0.4) + 0.5 * Math.sin(x * 0.153 - z * 0.117 + 2.1);
  return n * amp * sm(2.5, 8, Math.hypot(x, z)) * sm(2.5, 7, Math.hypot(x - FX, z - FZ));
}
const PAL = { paper: '#F3E7CC', tan: '#C9AE80', ink: '#3A2817', umber: '#6E5638', moss: '#6F8A4E', deep: '#4C6A33', honey: '#C98A2B',
  clay: '#9A4B2A', cream: '#FBF4E2', glow: '#FFD58A', amber: '#E9A24E', brown: '#8A4E1E', gold: '#E3B44A', yellow: '#F4D35E' };

/* dusk, and the honey it warms to once the fire is lit */
const MOOD = {
  shadow: [C('#5a5f9c'), C('#96586a')], light: [C('#ffd9b4'), C('#ffe2a4')],
  fog: [C('#9a8fb6'), C('#d79f78')], glow: [C('#f5a96c'), C('#ffd58a')],
  skyTop: [C('#262c58'), C('#46355c')], skyMid: [C('#75659a'), C('#b96f72')], skyLow: [C('#f0a070'), C('#ffcb80')],
  cloud: [C('#c79aa6'), C('#f0b890')], far: [C('#7d76a8'), C('#a8788c')], mid: [C('#5f6d8c'), C('#8b7468')], near: [C('#4f6a56'), C('#7a7a4c')]
};
const U = {
  uTime: { value: 0 }, uWarm: { value: 0 }, uWind: { value: RM ? 0.3 : 1 },
  uSunDir: { value: new THREE.Vector3(0.22, 0.3, -1).normalize() },
  uShadow: { value: C('#000') }, uLight: { value: C('#fff') }, uFogCol: { value: C('#000') }, uGlowCol: { value: C('#000') },
  uFogK: { value: 0.0105 }, uFirePos: { value: new THREE.Vector3(FX, 0.5, FZ) }, uFire: { value: 0 }, uFireCol: { value: C('#ffb060') },
  uPlayer: { value: new THREE.Vector3() }, uFP: { value: 1 },
  uBow: { value: 0 }, uQuiet: { value: 0 }, uHead: { value: new THREE.Vector2(0, -1) }
};
const COMMON = `
uniform float uTime,uWarm,uWind,uFogK,uFire,uFP,uBow,uQuiet;uniform vec2 uHead;
uniform vec3 uSunDir,uShadow,uLight,uFogCol,uGlowCol,uFirePos,uFireCol,uPlayer;
float pathX(float z){return -1.6*sin(z*.11);}
float hgt(vec2 p){
  float r=length(p-vec2(0.,4.)),amp=.22+3.2*smoothstep(26.,95.,r);
  float n=sin(p.x*.071+1.3)*cos(p.y*.063-.4)+.5*sin(p.x*.153-p.y*.117+2.1);
  return n*amp*smoothstep(2.5,8.,length(p))*smoothstep(2.5,7.,length(p-uFirePos.xz));}
float pathMask(vec2 p){
  float m=(1.-smoothstep(.7,1.45,abs(p.x-pathX(p.y))))*smoothstep(-14.5,-12.,p.y);
  return max(m,1.-smoothstep(1.7,2.7,length(p-uFirePos.xz)));}
float fireAt(vec3 wp){vec3 L=uFirePos-wp;return uFire/(1.+dot(L,L)*.045);}
vec3 applyFog(vec3 c,vec3 wp){
  vec3 v=wp-cameraPosition;float d=length(v);
  float f=1.-exp(-d*d*uFogK*uFogK);f*=mix(1.,.5,smoothstep(0.,45.,wp.y));
  float g=pow(max(dot(normalize(v.xz),normalize(uSunDir.xz)),0.),3.);
  return mix(c,mix(uFogCol,uGlowCol,g*.5),clamp(f,0.,1.));}
`;
const NOISE = `
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
`;

/* ------------------------------------------------------------------ renderer */
const canvas = $('world');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !QS.has('noaa'), powerPreference: 'high-performance', alpha: false }); }
catch (e) { $('err').style.display = 'flex'; $('title').style.display = 'none'; throw e; }
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.setClearColor('#262c58');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 520); scene.add(camera);

/* quality: starts by device, steps down by itself if frames run slow. ?q=0..3 pins it. */
const QL = [
  { dpr: 1, near: 9000, far: 3000, flow: 500, motes: 40, mist: false },
  { dpr: 1.25, near: 16000, far: 5000, flow: 900, motes: 70, mist: true },
  { dpr: 1.5, near: 26000, far: 7000, flow: 1300, motes: 100, mist: true },
  { dpr: 1.5, near: 38000, far: 9000, flow: 1700, motes: 130, mist: true }];
const QPIN = QS.has('q') ? clamp(+QS.get('q') | 0, 0, 3) : -1;
let qLevel = QPIN >= 0 ? QPIN : (COARSE ? 2 : 3);
const MAXN = QL[3];

/* ------------------------------------------------------------------ painted geometry */
/* A builder bakes simple forms into one buffer with a colour per vertex, an outward direction for the ink hull,
   and a sway weight for leaves. */
class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.o = []; this.s = []; }
  add(geom, m, col, opt = {}) {
    const g = geom.index ? geom.toNonIndexed() : geom, P = g.attributes.position, N = g.attributes.normal;
    const v = new THREE.Vector3(), n = new THREE.Vector3(), o = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m);
    const c0 = typeof col == 'function' ? null : C(col);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); o.copy(v);
      n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      if (opt.round) o.normalize().applyMatrix3(nm).normalize(); else o.copy(n);
      v.applyMatrix4(m);
      const c = c0 || col(v, n);
      this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.o.push(o.x, o.y, o.z); this.c.push(c.r, c.g, c.b);
      this.s.push(opt.sway ? (typeof opt.sway == 'function' ? opt.sway(v) : opt.sway) : 0);
    }
    g.dispose(); return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3));
    g.setAttribute('aOut', f(this.o, 3)); g.setAttribute('aSway', f(this.s, 1));
    g.computeBoundingSphere(); return g;
  }
}
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, s = 8) => new THREE.CylinderGeometry(rt, rb, h, s, 1);
const ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
const shade2 = (a, b, y0, y1) => { const ca = C(a), cb = C(b), t = new THREE.Color(); return v => t.copy(ca).lerp(cb, sm(y0, y1, v.y)); };
const vary = (h, amt = 0.06) => { const c = C(h), t = new THREE.Color(); return () => { const k = 1 + (rnd() - 0.5) * amt * 2; return t.copy(c).multiplyScalar(k); }; };

const PAINT_V = `
attribute vec3 color;attribute vec3 aOut;attribute float aSway;
varying vec3 vC;varying vec3 vN;varying vec3 vW;
${COMMON}
uniform float uOutW,uOutMin;
void main(){
  vec4 wp=modelMatrix*vec4(position,1.);
  float g=smoothstep(.2,1.,sin(dot(wp.xz,vec2(.8,.6))*.11-uTime*.9));
  wp.x+=(sin(uTime*1.1+wp.x*.3+wp.z*.2)*.1+g*.16)*aSway*uWind;
  wp.z+=(cos(uTime*.9+wp.x*.2)*.07+g*.1)*aSway*uWind;
  vN=normalize(mat3(modelMatrix)*normal);vC=color;vW=wp.xyz;
  vec4 mv=viewMatrix*wp;
  #ifdef OUTLINE
  vec3 on=normalize(mat3(viewMatrix)*mat3(modelMatrix)*aOut);
  mv.xyz+=on*clamp(-mv.z*uOutW,uOutMin,.16);
  #endif
  gl_Position=projectionMatrix*mv;
  #ifdef HANDS
  gl_Position.z=-gl_Position.w+(gl_Position.z+gl_Position.w)*.04;
  #endif
}`;
const PAINT_F = `
varying vec3 vC;varying vec3 vN;varying vec3 vW;
${COMMON}
uniform vec3 uInk;uniform float uGlowAdd;
void main(){
  #ifdef OUTLINE
  gl_FragColor=vec4(applyFog(mix(uInk,uInk*uShadow*1.8,.5),vW),1.);
  #else
  vec3 n=normalize(vN);
  float nl=dot(n,uSunDir)*.5+.5+n.y*.12;
  float band=smoothstep(.36,.41,nl)*.5+smoothstep(.62,.67,nl)*.5;
  vec3 c=vC*mix(uShadow,uLight,band);
  vec3 L=uFirePos-vW;float fl=fireAt(vW);
  float fb=smoothstep(-.15,.1,dot(n,normalize(L)))*.6+smoothstep(.45,.55,dot(n,normalize(L)))*.5;
  c+=vC*uFireCol*fl*(.3+fb*1.3);
  c+=vC*uGlowAdd;
  gl_FragColor=vec4(applyFog(c,vW),1.);
  #endif
}`;
function paintMat(opt = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uOutW: { value: opt.w || 0.0042 }, uOutMin: { value: opt.min || 0.012 }, uInk: { value: C('#3a2430') }, uGlowAdd: { value: opt.glow || 0 } },
    vertexShader: PAINT_V, fragmentShader: PAINT_F, defines: Object.assign(opt.outline ? { OUTLINE: 1 } : {}, opt.hands ? { HANDS: 1 } : {}), side: opt.outline ? THREE.BackSide : (opt.side || THREE.FrontSide)
  });
}
const MAT = paintMat(), MAT2 = paintMat({ side: THREE.DoubleSide }), INK = paintMat({ outline: true }), INKTHIN = paintMat({ outline: true, w: 0.0028 });
/* a painted mesh with its ink hull as a child */
function painted(geom, ink = INK, mat = MAT) {
  const m = new THREE.Mesh(geom, mat);
  if (ink) { const o = new THREE.Mesh(geom, ink); o.frustumCulled = false; m.add(o); m.userData.ink = o; }
  return m;
}

/* ------------------------------------------------------------------ sky, too-big moon, hills, clouds */
const sky = new THREE.Mesh(new THREE.SphereGeometry(480, 32, 20), new THREE.ShaderMaterial({
  uniforms: { ...U, uTop: { value: C('#000') }, uMid: { value: C('#000') }, uLow: { value: C('#000') }, uMoon: { value: new THREE.Vector3(0.25, 0.4, -1).normalize() }, uMoonR: { value: 0.135 } },
  side: THREE.BackSide, depthWrite: false, depthTest: false,
  vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`,
  fragmentShader: `varying vec3 vD;uniform vec3 uTop,uMid,uLow,uMoon,uSunDir,uGlowCol;uniform float uTime,uWarm,uMoonR;
${NOISE}
void main(){
  vec3 d=normalize(vD);
  /* brushed bands: the gradient is nudged by slow strokes and softly stepped */
  float h=d.y+.035*sin(d.x*7.+d.z*5.+1.)+.02*sin(d.x*19.-d.z*13.)+.03*(noise(d.xz*6.+d.y*9.)-.5);
  float hs=mix(h,floor(h*14.+.5)/14.,.55);
  vec3 c=mix(uLow,uMid,smoothstep(-.02,.26,hs));c=mix(c,uTop,smoothstep(.2,.72,hs));
  float sd=max(dot(normalize(d.xz),normalize(uSunDir.xz)),0.);
  c+=uGlowCol*pow(sd,6.)*(1.-smoothstep(0.,.42,d.y))*.55;
  /* the moon, far too big, with soft seas */
  float a=acos(clamp(dot(d,uMoon),-1.,1.));float R=uMoonR;
  vec3 mx=normalize(cross(uMoon,vec3(0.,1.,0.)));vec3 my=cross(mx,uMoon);vec2 q=vec2(dot(d,mx),dot(d,my))/R;
  float sea=smoothstep(.45,.6,noise(q*1.7+3.))*.5+smoothstep(.5,.62,noise(q*3.6+9.))*.3;
  vec3 moon=mix(vec3(.99,.95,.86),vec3(.93,.78,.66),sea*.55);
  moon=mix(moon,uGlowCol*1.05,smoothstep(.3,1.1,length(q+vec2(.25,.2)))*.28);
  float disc=1.-smoothstep(R-.004,R+.004,a);
  c+=vec3(1.,.9,.72)*(exp(-a*5.5)*.3+exp(-a*16.)*.25);
  c=mix(c,moon,disc);
  gl_FragColor=vec4(c,1.);
}`
}));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

/* stars */
{
  const n = 260, p = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = rnd() * 6.283, e = rr(0.25, 1.45), r = 470; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; s[i] = rnd(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const st = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aS;uniform float uTime,uPx;varying float vA;void main(){vA=(.35+.65*aS)*(.7+.3*sin(uTime*(.6+aS*2.)+aS*40.))*smoothstep(.15,.5,normalize(position).y);
      vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;gl_PointSize=(1.4+aS*2.2)*uPx;}`,
    fragmentShader: `varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.8)*vA*smoothstep(.5,.1,d),1.);}`
  }));
  st.frustumCulled = false; st.renderOrder = -9; scene.add(st); scene.userData.stars = st;
}

/* far mountain, middle hills, near hills: flat painted layers that go pastel with distance */
const ridges = [];
function ridge(radius, base, hf, moodKey, haze, yoff) {
  const seg = 180, pos = [], col = [];
  for (let i = 0; i <= seg; i++) {
    const a = i / seg * Math.PI * 2, x = Math.sin(a) * radius, z = -Math.cos(a) * radius, h = hf(a);
    pos.push(x, yoff, z, x, base + h, z); col.push(1, 1, 1, 0, 0, 0);
  }
  const idx = []; for (let i = 0; i < seg; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(col.filter((_, i) => i % 3 == 0), 1)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uCol: { value: C('#000') }, uFogCol: U.uFogCol, uGlowCol: U.uGlowCol, uSunDir: U.uSunDir, uHaze: { value: haze }, uSnow: { value: 1e6 } }, side: THREE.DoubleSide,
    vertexShader: `attribute float aB;varying float vB;varying vec3 vP;void main(){vB=aB;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position.x+cameraPosition.x,position.y,position.z+cameraPosition.z,1.);}`,
    fragmentShader: `varying float vB;varying vec3 vP;uniform vec3 uCol,uFogCol,uGlowCol,uSunDir;uniform float uHaze,uSnow;
      void main(){float g=pow(max(dot(normalize(vP.xz),normalize(uSunDir.xz)),0.),3.);vec3 f=mix(uFogCol,uGlowCol,g*.6);
      float b=smoothstep(0.,1.,vB);float a=atan(vP.x,-vP.z);float sn=step(uSnow+9.*sin(a*31.)+6.*sin(a*67.+1.)+14.*abs(sin(a*13.)),vP.y);
      vec3 base=mix(uCol,mix(uGlowCol,vec3(1.,.93,.86),.55),sn*.5);float lit=smoothstep(-.02,.02,sin(a*9.+vP.y*.035))*.07;base+=lit*uGlowCol;vec3 c=mix(base,f,uHaze+(1.-uHaze)*b*b*.9);gl_FragColor=vec4(c,1.);}`
  }));
  m.frustumCulled = false; m.userData.mood = moodKey; scene.add(m); ridges.push(m); return m;
}
const peak = (a, a0, w, h) => { let d = Math.abs(a - a0); d = Math.min(d, Math.PI * 2 - d); return h * Math.pow(Math.max(0, 1 - d / w), 1.6); };
ridge(430, 18, a => 26 + 12 * Math.sin(a * 3 + 1) + 7 * Math.sin(a * 7 + 2) + 4 * Math.sin(a * 17) + peak(a, 6.14, 0.42, 150) + peak(a, 0.36, 0.2, 46) + peak(a, 5.7, 0.26, 60) + 3 * Math.sin(a * 41), 'far', 0.5, -20).material.uniforms.uSnow.value = 118;
ridge(300, 8, a => 20 + 9 * Math.sin(a * 4 + 0.6) + 5 * Math.sin(a * 9 + 1.7) + 2.5 * Math.sin(a * 23), 'mid', 0.34, -20).renderOrder = -7;
ridge(170, 2, a => 9 + 4 * Math.sin(a * 5 + 2.2) + 2.2 * Math.sin(a * 11 + 0.3) + 1.2 * Math.sin(a * 29), 'near', 0.2, -12).renderOrder = -6;

/* clouds: flat round shapes in drifting clumps */
const clouds = new THREE.Group();
{
  const pos = [], shade = [], add = (cx, cy, cz, r, s) => {
    const seg = 14, ax = new THREE.Vector3(-cz, 0, cx).normalize(), ay = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < seg; i++) {
      const a0 = i / seg * 6.283, a1 = (i + 1) / seg * 6.283;
      pos.push(cx, cy, cz, cx + ax.x * Math.cos(a0) * r, cy + Math.sin(a0) * r * 0.62, cz + ax.z * Math.cos(a0) * r, cx + ax.x * Math.cos(a1) * r, cy + Math.sin(a1) * r * 0.62, cz + ax.z * Math.cos(a1) * r);
      shade.push(s, s, s);
    }
  };
  for (let k = 0; k < 9; k++) {
    const a = rr(0, 6.283), e = rr(0.16, 0.5), R = 400, cx = Math.sin(a) * R, cz = -Math.cos(a) * R, cy = Math.tan(e) * R * 0.75, w = rr(26, 54);
    const tx = -cz / R, tz = cx / R;
    for (let j = 0; j < 6; j++) { const o = (j - 2.5) * w * 0.42; add(cx + tx * o, cy + rr(-3, 6) + (j == 2 || j == 3 ? w * 0.22 : 0), cz + tz * o, w * rr(0.34, 0.6), j % 2 ? 1 : 0.86); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(shade, 1));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uCol: { value: C('#000') }, uFogCol: U.uFogCol }, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `attribute float aS;varying float vS;varying float vY;void main(){vS=aS;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*vec4(w.x+cameraPosition.x,w.y,w.z+cameraPosition.z,1.);}`,
    fragmentShader: `varying float vS;varying float vY;uniform vec3 uCol,uFogCol;void main(){gl_FragColor=vec4(mix(uFogCol,uCol*vS,.72),.9*smoothstep(20.,70.,vY));}`
  }));
  m.frustumCulled = false; m.renderOrder = -8.5; clouds.add(m); scene.add(clouds);
}

/* ------------------------------------------------------------------ ground */
{
  const g = new THREE.PlaneGeometry(700, 700, 140, 140); g.rotateX(-Math.PI / 2);
  const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, hgt(P.getX(i), P.getZ(i)));
  const ground = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...U },
    vertexShader: `varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 vW;${COMMON}${NOISE}
void main(){
  vec2 p=vW.xz;float n=noise(p*.33)*.6+noise(p*1.4)*.4;
  float hue=sin(p.x*.21+sin(p.y*.17)*1.7)*.5+.5;
  vec3 g=mix(vec3(.2,.31,.2),mix(vec3(.36,.47,.26),vec3(.5,.5,.24),hue*.6),.35+.3*floor(n*4.)/4.);
  float gust=smoothstep(.2,1.,sin(dot(p,vec2(.8,.6))*.11-uTime*.9+sin(p.x*.045+p.y*.03)*2.5));
  g*=mix(uShadow,uLight,.42+gust*.12*uWind);
  vec3 dirt=mix(vec3(.43,.34,.22),vec3(.72,.6,.42),floor(n*3.+.5)/3.)*mix(uShadow,uLight,.62);
  float pm=pathMask(p+vec2(noise(p*1.1)-.5,noise(p*.9+7.)-.5)*.9);
  vec3 c=mix(g,dirt,smoothstep(.25,.6,pm));
  float d=length(p-uPlayer.xz);c*=1.-.34*(1.-smoothstep(.15,.62,d));
  float fl=fireAt(vW);c+=c*uFireCol*fl*1.7+uFireCol*fl*fl*.12;
  gl_FragColor=vec4(applyFog(c,vW),1.);
}`
  }));
  ground.frustumCulled = false; scene.add(ground);
}

/* ------------------------------------------------------------------ grass and wildflowers (instanced, wrapped round the walker) */
const GRASS_V = `
attribute vec3 aOff;attribute vec4 aData;
uniform float uTile,uWide;uniform vec2 uCenter;
varying vec3 vC;
${COMMON}
void main(){
  vec2 c=uCenter;
  vec2 p=mod(aOff.xz-c+uTile*.5,uTile)-uTile*.5+c;
  float y=position.y;
  float edge=1.-smoothstep(uTile*.4,uTile*.5,length(p-c));
  float hs=aData.y*edge*(1.-smoothstep(.15,.6,pathMask(p)))*smoothstep(.15,.5,abs(p.y)+step(1.3,abs(p.x))*9.);
  hs*=mix(1.,mix(.28,.92,smoothstep(.5,4.5,length(p-cameraPosition.xz))),uFP);
  float ca=cos(aData.x),sa=sin(aData.x);
  float lx=position.x*aData.z*uWide*(1.-y*.8);
  vec3 wp=vec3(p.x+lx*ca,hgt(p),p.y+lx*sa);
  vec2 wd=vec2(.8,.6);
  float gust=smoothstep(.2,1.,sin(dot(p,wd)*.11-uTime*.9+sin(p.x*.045+p.y*.03)*2.5));
  float fl=sin(uTime*2.6+p.x*.9+aData.w*6.28)*.1+sin(uTime*1.3+p.y*.4)*.08;
  vec2 bend=wd*(.1+gust*.6+fl)*uWind+vec2(sa,-ca)*(aData.w-.5)*.45;
  /* the grass ripples in toward whoever walks it, and parts round their feet */
  vec2 dp=p-uPlayer.xz;float dl=length(dp)+.001;
  float rip=sin(dl*1.4+uTime*2.1)*.5+.5;float ra=smoothstep(12.,4.,dl)*smoothstep(.8,2.4,dl);
  bend-=dp/dl*rip*ra*.42*max(uWind,.4)*(1.+uQuiet*.9);
  vec2 dq=p-(uPlayer.xz+uHead*1.5);float ql=length(dq)+.001;bend+=dq/ql*(1.-smoothstep(.2,1.5,ql))*.6*uFP;
  bend+=vec2(.15,-1.)*uBow*(1.-smoothstep(2.5,12.,length(p)))*1.2;
  bend+=dp/dl*(1.-smoothstep(.2,1.2,dl))*.8;
  float k=y*y;
  wp.xz+=bend*k*hs;wp.y+=y*hs*(1.-.22*min(dot(bend,bend),1.5)*k);
  float hue=sin(p.x*.21+sin(p.y*.17)*1.7)*.5+.5;
  vec3 tip=mix(vec3(.44,.56,.3),vec3(.62,.62,.28),hue*.7+(aData.w-.5)*.3);
  tip=mix(tip,vec3(.8,.66,.32),step(.9,aData.w)*.7);
  tip=mix(tip,vec3(.33,.5,.34),step(aData.w,.12)*.6);
  vec3 root=vec3(.17,.28,.19);
  #ifdef FLOWER
  float head=step(.99,y);
  vec3 fc=aData.w<.3?vec3(.957,.827,.369):aData.w<.52?vec3(.984,.957,.886):aData.w<.72?vec3(.914,.635,.306):aData.w<.86?vec3(.89,.706,.29):vec3(.76,.4,.26);
  tip=mix(tip,fc,head);
  if(head>.5){wp.x+=position.x*aData.z*ca-position.z*aData.z*sa-lx*ca;wp.z+=position.x*aData.z*sa+position.z*aData.z*ca-lx*sa;wp.y+=position.z*aData.z*.5;}
  #endif
  vec3 col=mix(root,tip,y)*mix(uShadow,uLight,.22+.6*y+gust*.2*y*uWind);
  col+=tip*uLight*rip*ra*.16*y;
  float rim=pow(max(dot(normalize(p-cameraPosition.xz),normalize(uSunDir.xz)),0.),2.);
  col+=uGlowCol*rim*.3*y*y;
  float f=fireAt(wp);col+=tip*uFireCol*f*(.5+1.2*y);
  #ifdef FLOWER
  col=mix(col,fc*mix(uShadow,uLight,.8)+fc*uFireCol*f,head);
  #endif
  vC=applyFog(col,wp);
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
function grassLayer(count, tile, wide, hMin, hMax, flower) {
  const g = new THREE.InstancedBufferGeometry();
  if (flower) {
    /* a stem and a six-petal disc tilted to the sky */
    const p = [-0.22, 0, 0, 0.22, 0, 0, 0, 0.98, 0], n = 7;
    for (let i = 0; i < n; i++) { const a0 = i / n * 6.283, a1 = (i + 1) / n * 6.283; p.push(0, 1, 0, Math.cos(a0), 1, Math.sin(a0), Math.cos(a1), 1, Math.sin(a1)); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  } else {
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, -0.5, 0.5, 0, 0.5, 0.5, 0, 0, 1, 0], 3));
    g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  }
  const off = new Float32Array(count * 3), dat = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    off[i * 3] = rnd() * tile; off[i * 3 + 2] = rnd() * tile;
    dat[i * 4] = rnd() * 6.283; dat[i * 4 + 1] = rr(hMin, hMax) * (flower ? 1 : (0.7 + 0.6 * rnd() * rnd())); dat[i * 4 + 2] = flower ? rr(0.05, 0.085) : rr(0.07, 0.13); dat[i * 4 + 3] = rnd();
  }
  g.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 3)); g.setAttribute('aData', new THREE.InstancedBufferAttribute(dat, 4));
  g.instanceCount = count;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...U, uTile: { value: tile }, uWide: { value: wide }, uCenter: { value: new THREE.Vector2() } }, side: THREE.DoubleSide,
    defines: flower ? { FLOWER: 1 } : {}, vertexShader: GRASS_V, fragmentShader: `varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}`
  }));
  m.frustumCulled = false; scene.add(m); return m;
}
const grassNear = grassLayer(MAXN.near, 30, 1, 0.42, 0.78);
const grassFar = grassLayer(MAXN.far, 84, 3.4, 0.5, 0.95);
const flowers = grassLayer(MAXN.flow, 44, 1, 0.5, 0.95, true);

/* ------------------------------------------------------------------ static things: trees, fence, cairns, the ring, the house */
const blockers = [];                               /* spheres the camera keeps out of: [x,y,z,r] */
const colliders = [];                              /* circles the walker slides round: [x,z,r] */
const S = new Builder(), SL = new Builder();       /* S: inked solids. SL: leaves (inked a little thicker, swaying) */
function tree(x, z, sc = 1, far = false) {
  const y = hgt(x, z), lean = rr(-0.12, 0.12), th = rr(2.2, 3.1) * sc, tr = rr(0.26, 0.36) * sc, ry = rnd() * 6.28;
  const tc = shade2('#4a2f2a', '#8A4E1E', y, y + th);
  S.add(cyl(tr * 0.62, tr * 1.25, th, 7), M(x, y + th / 2, z, lean, ry, lean * 0.6), tc);
  S.add(cyl(tr * 0.3, tr * 0.5, th * 0.6, 5), M(x + Math.cos(ry) * 0.6 * sc, y + th * 0.95, z + Math.sin(ry) * 0.6 * sc, 0.2, ry, -0.75), tc);
  const top = y + th, n = far ? 4 : 7, cs = ['#4C6A33', '#6F8A4E', '#5b7a3e', '#86964a', '#3f5c34', '#6F8A4E', '#9a9a48'];
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + rnd(), d = (i == 0 ? 0 : rr(0.7, 1.5)) * sc, r = (i == 0 ? rr(1.5, 1.9) : rr(0.95, 1.45)) * sc, by = top + (i == 0 ? rr(0.7, 1.1) : rr(-0.2, 1.3)) * sc;
    const base = C(cs[(i + (x > 0 ? 2 : 0)) % cs.length]), dk = base.clone().multiplyScalar(0.72), t = new THREE.Color(), cy = by;
    SL.add(ball(r, far ? 1 : 2), M(x + Math.cos(a) * d, by, z + Math.sin(a) * d, rnd(), rnd() * 6, rnd(), 1, rr(0.72, 0.86), rr(0.9, 1.05)),
      v => { const k = sm(cy - r * 0.6, cy + r * 0.7, v.y) * 0.8 + 0.2 * Math.sin(v.x * 3.1 + v.z * 2.7); return t.copy(dk).lerp(base, clamp(Math.round(k * 3) / 3, 0, 1)); },
      { round: true, sway: v => clamp((v.y - top + sc) / (3 * sc), 0.15, 1) });
  }
  if (!far) { colliders.push([x, z, 1.9 * sc]); blockers.push([x, top + 0.7 * sc, z, 3.1 * sc]); }
}
[[-6.5, 15, 1.05], [7.5, 18, 0.95], [-10.5, 4.5, 1.2], [9, 6, 1.1], [-6.5, -7.5, 1], [8.5, -8, 1.15], [-13, -19, 1.25], [11.5, -21, 1.1], [7.5, -29, 1.3], [-17, 24, 1.2], [15, 29, 1.1], [-5.5, 31, 1], [19, 9, 1.2], [-21, -4, 1.3]]
  .forEach(t => tree(t[0], t[1], t[2]));
for (let i = 0; i < 26; i++) { const a = rr(0, 6.283), r = rr(44, 120), x = Math.sin(a) * r, z = 4 - Math.cos(a) * r; if (Math.abs(x) < 9 && z < 0) continue; tree(x, z, rr(1.3, 2.3), true); }

/* the fence, with a gap for the gate */
const wood = vary('#9a7850', 0.1), woodD = vary('#7c5e46', 0.1), stoneC = vary('#b3a492', 0.12);
for (let x = -44.2; x <= 44.3; x += 2.6) {
  if (Math.abs(x) < 1.6) continue;
  const y = hgt(x, 0);
  S.add(box(0.16, 1.35, 0.16), M(x, y + 0.6, rr(-0.04, 0.04), rr(-0.06, 0.06), rr(0, 0.5), rr(-0.06, 0.06)), woodD, { round: true });
  const xn = x + 2.6; if (xn > 44.3 || Math.abs(x + 1.3) < 1.6) continue;
  const yn = hgt(xn, 0), sl = Math.atan2(yn - y, 2.6);
  S.add(box(2.7, 0.09, 0.05), M(x + 1.3, (y + yn) / 2 + 1.0, 0.07, 0, 0, sl + rr(-0.02, 0.02)), wood, { round: true });
  S.add(box(2.7, 0.09, 0.05), M(x + 1.3, (y + yn) / 2 + 0.55, 0.07, 0, 0, sl + rr(-0.03, 0.03)), wood, { round: true });
}
/* the gateposts and the beam over them */
S.add(box(0.26, 3.1, 0.26), M(-1.47, 1.5, 0, 0, 0.05, 0.012), woodD, { round: true });
S.add(box(0.26, 3.1, 0.26), M(1.47, 1.5, 0, 0, -0.04, -0.01), woodD, { round: true });
S.add(box(3.7, 0.24, 0.3), M(0, 3.02, 0, 0, 0, 0.008), wood, { round: true });
S.add(box(0.5, 0.1, 0.34), M(-1.47, 2.86, 0), woodD, { round: true }); S.add(box(0.5, 0.1, 0.34), M(1.47, 2.86, 0), woodD, { round: true });
/* cairns: flat stones low, small ones high */
function cairn(x, z, s = 1) {
  let y = hgt(x, z);
  [[0.34, 0.16], [0.27, 0.14], [0.21, 0.12], [0.15, 0.1], [0.09, 0.09]].forEach(([r, h], i) => {
    S.add(ball(1, 1), M(x + rr(-0.03, 0.03), y + h * s * 0.5, z + rr(-0.03, 0.03), 0, rnd() * 6, rr(-0.08, 0.08), r * s, h * s * 0.62, r * s * rr(0.8, 1)), stoneC, { round: true }); y += h * s * 0.9;
  });
  colliders.push([x, z, 0.5]);
}
cairn(pathX(15) + 1.7, 15); cairn(-2.6, 1.6, 1.15);
/* the ring of stones */
for (let i = 0; i < 11; i++) {
  const a = i / 11 * 6.283, r = 0.98 + rr(-0.05, 0.05), s = rr(0.2, 0.3);
  S.add(ball(1, 1), M(FX + Math.cos(a) * r, 0.1, FZ + Math.sin(a) * r, 0, rnd() * 6, 0, s, s * 0.68, s * rr(0.8, 1.1)), stoneC, { round: true });
}
/* a log to sit on, the lean-to with split wood under it, a flat stone for the matches */
const SEAT = { x: FX + 0.15, z: FZ + 2.35 };
S.add(cyl(0.24, 0.26, 1.7, 9), M(SEAT.x, 0.24, SEAT.z, 0, 0.08, Math.PI / 2), shade2('#5e4432', '#8A6a4a', 0.05, 0.45), { round: false });
const LEAN = { x: FX + 3.3, z: FZ - 1.2 };
S.add(box(0.12, 1.5, 0.12), M(LEAN.x - 0.8, 0.75, LEAN.z + 0.5), woodD, { round: true }); S.add(box(0.12, 1.5, 0.12), M(LEAN.x + 0.8, 0.75, LEAN.z + 0.5), woodD, { round: true });
S.add(box(0.12, 1.05, 0.12), M(LEAN.x - 0.8, 0.52, LEAN.z - 0.5), woodD, { round: true }); S.add(box(0.12, 1.05, 0.12), M(LEAN.x + 0.8, 0.52, LEAN.z - 0.5), woodD, { round: true });
for (let i = 0; i < 5; i++) S.add(box(0.4, 0.05, 1.55), M(LEAN.x - 0.84 + i * 0.42, 1.34 + (i % 2) * 0.015, LEAN.z, 0.42, 0, rr(-0.02, 0.02)), vary(i % 2 ? '#a8845a' : '#8c6c4a', 0.08), { round: true });
for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++)
  S.add(cyl(0.11, 0.11, 0.62, 5), M(LEAN.x - 0.55 + i * 0.22 + r * 0.11, 0.11 + r * 0.19, LEAN.z + 0.05, Math.PI / 2, 0, 0), vary(r % 2 ? '#b08a5a' : '#9a744a', 0.12));
colliders.push([LEAN.x, LEAN.z, 1.25]);
const MSTONE = { x: FX - 1.25, z: FZ + 1.75 };
S.add(ball(1, 1), M(MSTONE.x, 0.07, MSTONE.z, 0, 0.4, 0, 0.3, 0.09, 0.24), stoneC, { round: true });
/* the basket of tinder, and the heap of twigs */
const BASKET = { x: FX - 2.15, z: FZ + 0.35 }, TWIGS = { x: FX + 1.95, z: FZ + 1.05 };
S.add(cyl(0.3, 0.22, 0.26, 10), M(BASKET.x, 0.13, BASKET.z), shade2('#8A6a3a', '#C9AE80', 0, 0.28));
S.add(ball(1, 1), M(BASKET.x, 0.27, BASKET.z, 0, 0, 0, 0.27, 0.12, 0.27), vary('#e8dcb4', 0.08), { round: true });
for (let i = 0; i < 12; i++) S.add(cyl(0.012, 0.016, rr(0.4, 0.6), 4), M(TWIGS.x + rr(-0.12, 0.12), 0.05 + i * 0.012, TWIGS.z + rr(-0.1, 0.1), Math.PI / 2, rr(-0.5, 0.5), rr(-0.15, 0.15)), vary('#7a5a3e', 0.2));
/* far off, a cob house with grass growing on its roof, one window faintly warm */
const HOUSE = { x: -10, z: -34 };
{
  const y = hgt(HOUSE.x, HOUSE.z);
  S.add(cyl(3.1, 3.4, 2.5, 14), M(HOUSE.x, y + 1.2, HOUSE.z), shade2('#b89468', '#e3cfa2', y, y + 2.6));
  S.add(new THREE.ConeGeometry(4.1, 2.3, 14), M(HOUSE.x, y + 3.55, HOUSE.z), shade2('#4C6A33', '#86964a', y + 2.5, y + 4.6), { sway: 0.05 });
  S.add(cyl(0.3, 0.34, 1.1, 6), M(HOUSE.x - 1.4, y + 4.2, HOUSE.z - 0.6), stoneC);
  S.add(cyl(0.72, 0.72, 0.1, 14), M(HOUSE.x + 0.9, y + 1.0, HOUSE.z + 3.18, Math.PI / 2, 0, 0), vary('#6b3f1c', 0.05));
  colliders.push([HOUSE.x, HOUSE.z, 3.9]); blockers.push([HOUSE.x, y + 2, HOUSE.z, 5]);
}
scene.add(painted(S.build(), INK));
scene.add(painted(SL.build(), paintMat({ outline: true, w: 0.0052 })));
const windowGlow = new THREE.Mesh(new THREE.CircleGeometry(0.42, 12), new THREE.MeshBasicMaterial({ color: '#ffc870' }));
windowGlow.position.set(HOUSE.x - 1.1, hgt(HOUSE.x, HOUSE.z) + 1.45, HOUSE.z + 3.2); windowGlow.rotation.y = -0.33; scene.add(windowGlow);

/* ------------------------------------------------------------------ the gate, the chain, the note, the bucket */
const gate = new THREE.Group(); gate.position.set(-1.3, 0.02, 0); scene.add(gate);
{
  const b = new Builder(), w = vary('#9a7a56', 0.1);
  b.add(box(0.1, 1.3, 0.08), M(0.06, 0.8, 0), w, { round: true }); b.add(box(0.1, 1.3, 0.08), M(2.52, 0.8, 0), w, { round: true });
  [0.28, 0.52, 0.78, 1.06, 1.36].forEach(y => b.add(box(2.5, 0.09, 0.05), M(1.29, y, 0.02, 0, 0, -0.012), w, { round: true }));
  b.add(box(2.66, 0.08, 0.04), M(1.29, 0.82, -0.03, 0, 0, 0.42), w, { round: true });
  gate.add(painted(b.build(), INKTHIN)); gate.rotation.z = 0;
}
const chain = new THREE.Group(); chain.position.set(1.34, 1.0, 0); scene.add(chain);
{
  const b = new Builder(), iron = vary('#5a5560', 0.1);
  for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(0.2, 0.022, 5, 12), M(0.08, 0.06 - i * 0.055, 0, Math.PI / 2 + rr(-0.12, 0.12), 0, rr(-0.1, 0.1)), iron);
  chain.add(painted(b.build(), null));
}
const padlock = new THREE.Group(); padlock.position.set(1.12, 0.9, 0.1); scene.add(padlock);
{
  const b = new Builder();
  b.add(box(0.15, 0.14, 0.06), M(0, 0, 0), vary('#8a7a5a', 0.06), { round: true });
  b.add(new THREE.TorusGeometry(0.05, 0.016, 5, 10, Math.PI), M(0, 0.07, 0), vary('#6a6570', 0.06));
  padlock.add(painted(b.build(), INKTHIN));
}
const note = (() => { const b = new Builder(); b.add(box(0.24, 0.3, 0.012), M(0, 0, 0, 0, 0, -0.07), vary('#F3E7CC', 0.03), { round: true }); const m = painted(b.build(), INKTHIN, paintMat({ glow: 0.12 })); m.position.set(-1.47, 1.42, 0.14); scene.add(m); return m; })();
const bucket = new THREE.Group(); bucket.position.set(1.47, 1.36, 0.27); scene.add(bucket);
{
  const b = new Builder();
  b.add(new THREE.CylinderGeometry(0.12, 0.17, 0.27, 10, 1, true), M(0, 0, 0), shade2('#7a3a22', '#b0603a', -0.14, 0.14));
  b.add(new THREE.CircleGeometry(0.12, 10), M(0, 0.135, 0, -Math.PI / 2, 0, 0), vary('#8a4226', 0.05));
  bucket.add(painted(b.build(), INKTHIN, MAT2));
}
const silt = (() => { const b = new Builder(); for (let i = 0; i < 5; i++) b.add(ball(1, 1), M(rr(-0.16, 0.16), 0.03, rr(-0.12, 0.12), 0, rnd() * 6, 0, rr(0.05, 0.1), 0.035, rr(0.05, 0.09)), vary('#a8906a', 0.1), { round: true }); const m = painted(b.build(), null); m.position.set(1.5, 0.02, 0.62); m.visible = false; scene.add(m); return m; })();
colliders.push([-1.47, 0, 0.34], [1.47, 0, 0.34]);

/* what is laid in the ring: the nest, the twigs, the split wood */
const laid = {};
{
  let b = new Builder(); b.add(ball(1, 1), M(FX, 0.1, FZ, 0, 0, 0, 0.22, 0.1, 0.22), vary('#e8dcb4', 0.08), { round: true }); laid.nest = painted(b.build(), null);
  b = new Builder(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.add(cyl(0.012, 0.016, 0.5, 4), M(FX + Math.cos(a) * 0.14, 0.24, FZ + Math.sin(a) * 0.14, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6), vary('#7a5a3e', 0.2)); } laid.twigs = painted(b.build(), null);
  b = new Builder(); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.4; b.add(cyl(0.07, 0.08, 0.78, 5), M(FX + Math.cos(a) * 0.2, 0.34, FZ + Math.sin(a) * 0.2, Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55), vary(i % 2 ? '#b08a5a' : '#8a6a44', 0.1)); } laid.wood = painted(b.build(), INKTHIN);
  for (const k in laid) { laid[k].visible = false; scene.add(laid[k]); }
}
const matchbox = (() => { const b = new Builder(); b.add(box(0.13, 0.045, 0.085), M(0, 0, 0, 0, 0.5, 0), vary('#c9742e', 0.04), { round: true }); const m = painted(b.build(), INKTHIN, paintMat({ glow: 0.1 })); m.position.set(MSTONE.x, 0.185, MSTONE.z); scene.add(m); return m; })();

/* ------------------------------------------------------------------ the walker: a person in a long coat, seen from behind */
const P = { x: pathX(23), z: 23, h: Math.PI, ph: 0, speed: 0, sit: 0, reach: 0, moving: false };
const who = new THREE.Group(); scene.add(who);
const body = new THREE.Group(); who.add(body);
const part = (b, x, y, z, parent = body, ink = INKTHIN) => { const m = painted(b.build(), ink); m.position.set(x, y, z); parent.add(m); return m; };
let legL, legR, armL, armR, tail, torso;
{
  const coat = shade2('#6b3a24', '#a05a30', 0.3, 1.5), coatD = vary('#5a301e', 0.04), skin = vary('#d9b48a', 0.03);
  let b = new Builder();
  /* the long coat: a lathe that flares to the hem */
  const prof = [[0.0, 0.36], [0.33, 0.36], [0.36, 0.42], [0.3, 0.75], [0.2, 1.06], [0.215, 1.28], [0.25, 1.4], [0.2, 1.47], [0.085, 1.52], [0.0, 1.52]].map(p => new THREE.Vector2(p[0], p[1]));
  b.add(new THREE.LatheGeometry(prof, 14), M(0, 0, 0, 0, 0, 0, 1, 1, 0.82), coat);
  b.add(box(0.5, 0.07, 0.42), M(0, 1.04, 0, 0, 0, 0, 0.84, 1, 0.86), vary('#3A2817', 0.03), { round: true });           /* belt */
  b.add(new THREE.TorusGeometry(0.115, 0.06, 6, 12), M(0, 1.5, 0, Math.PI / 2, 0, 0), vary('#E3B44A', 0.04));               /* scarf */
  b.add(ball(0.145, 2), M(0, 1.68, 0.01), skin, { round: true });                                                         /* head */
  b.add(ball(0.152, 2), M(0, 1.7, -0.03, 0, 0, 0, 1, 0.95, 1), vary('#3A2817', 0.04), { round: true });                   /* hair */
  b.add(cyl(0.34, 0.36, 0.03, 14), M(0, 1.79, 0, 0.07, 0, 0), vary('#6E5638', 0.04));                                      /* hat brim */
  b.add(cyl(0.135, 0.16, 0.17, 12), M(0, 1.88, 0, 0.07, 0, 0), vary('#6E5638', 0.04));
  b.add(cyl(0.165, 0.165, 0.04, 12), M(0, 1.825, 0, 0.07, 0, 0), vary('#9A4B2A', 0.03));                                   /* hat band */
  b.add(box(0.2, 0.22, 0.09), M(0.27, 0.9, -0.05, 0, 0, 0.08), vary('#C9AE80', 0.04), { round: true });                    /* satchel */
  b.add(box(0.035, 0.75, 0.02), M(0.03, 1.22, -0.2, 0, 0, 0.62), vary('#8A6a4a', 0.03));                                   /* its strap, across the back */
  torso = part(b, 0, 0, 0);
  const leg = () => { const b = new Builder(); b.add(cyl(0.075, 0.065, 0.48, 7), M(0, -0.24, 0), coatD); b.add(box(0.13, 0.11, 0.25), M(0, -0.5, 0.05), vary('#2e2018', 0.03), { round: true }); return b; };
  legL = part(leg(), -0.11, 0.56, 0); legR = part(leg(), 0.11, 0.56, 0);
  const arm = () => { const b = new Builder(); b.add(cyl(0.062, 0.07, 0.56, 7), M(0, -0.27, 0), coat); b.add(ball(0.062, 1), M(0, -0.58, 0), skin, { round: true }); return b; };
  armL = part(arm(), -0.275, 1.4, 0); armR = part(arm(), 0.275, 1.4, 0); armL.rotation.z = -0.1; armR.rotation.z = 0.1;
  b = new Builder(); b.add(box(0.1, 0.42, 0.03), M(0, -0.21, 0), shade2('#C98A2B', '#E3B44A', 1.0, 1.5), { round: true });
  tail = part(b, 0.07, 1.5, -0.14); tail.rotation.x = 0.25;
}
function poseWalker(dt, t) {
  const w = clamp(P.speed / 2.6, 0, 1), s = Math.sin(P.ph), sit = P.sit;
  const sw = 0.62 * w, bob = RM ? 0 : Math.abs(Math.cos(P.ph)) * 0.045 * w, breath = Math.sin(t * 1.7) * 0.008 * (1 - w);
  legL.rotation.x = lerp(s * sw, -1.45, sit); legR.rotation.x = lerp(-s * sw, -1.45, sit);
  armL.rotation.x = lerp(-s * sw * 0.7, -0.75, sit); armR.rotation.x = lerp(s * sw * 0.7, -0.75, sit) - P.reach * 1.35;
  body.position.y = bob - sit * 0.33; body.rotation.x = 0.07 * w + sit * 0.06; body.rotation.z = Math.sin(P.ph) * 0.025 * w;
  torso.scale.y = 1 + breath; torso.rotation.y = Math.sin(P.ph) * 0.06 * w;
  tail.rotation.x = 0.25 + 0.5 * w + Math.sin(t * 2.3) * 0.12 * U.uWind.value; tail.rotation.z = Math.sin(t * 1.7 + 1) * 0.15 * U.uWind.value;
  who.position.set(P.x, hgt(P.x, P.z), P.z); who.rotation.y = P.h;
}

/* ------------------------------------------------------------------ first person: two cartoon hands, and what they hold */
const hands = new THREE.Group(); camera.add(hands);
const HMAT = paintMat({ hands: true }), HMAT2 = paintMat({ hands: true, side: THREE.DoubleSide }), HINK = paintMat({ outline: true, hands: true, w: 0.011, min: 0.003 });
const handR = new THREE.Group(), handL = new THREE.Group(), held = {};
{
  const hand = () => {
    const b = new Builder(), skin = vary('#e2bd92', 0.03);
    b.add(cyl(0.05, 0.06, 0.32, 9), M(0, -0.012, 0.215, Math.PI / 2, 0, 0), shade2('#7a4226', '#a05a30', -0.06, 0.04));
    b.add(cyl(0.062, 0.062, 0.04, 9), M(0, -0.012, 0.06, Math.PI / 2, 0, 0), vary('#5a301e', 0.03));
    b.add(ball(1, 2), M(0, 0, -0.02, 0, 0, 0, 0.052, 0.033, 0.068), skin, { round: true });
    b.add(ball(1, 2), M(0, 0.014, -0.086, 0.5, 0, 0, 0.047, 0.026, 0.032), skin, { round: true });
    b.add(ball(1, 1), M(-0.052, 0.014, -0.03, 0, 0.5, 0, 0.02, 0.02, 0.036), skin, { round: true });
    const m = painted(b.build(), HINK, HMAT); m.frustumCulled = false; return m;
  };
  handR.add(hand()); const l = hand(); l.scale.x = -1; handL.add(l); hands.add(handR, handL);
  const item = (k, b, parent, x = 0, y = 0.04, z = -0.03, ink = HINK) => { const m = painted(b.build(), ink, HMAT2); m.frustumCulled = false; m.position.set(x, y, z); m.visible = false; parent.add(m); held[k] = m; return m; };
  let b = new Builder(); const iron = vary('#c2b49a', 0.05);
  b.add(new THREE.TorusGeometry(0.024, 0.007, 6, 14), M(0, 0.03, 0), iron); b.add(box(0.011, 0.085, 0.011), M(0, 0.094, 0), iron, { round: true });
  b.add(box(0.028, 0.01, 0.01), M(0.014, 0.13, 0), iron, { round: true }); b.add(box(0.022, 0.01, 0.01), M(0.011, 0.108, 0), iron, { round: true });
  item('key', b, handR, 0, 0.03, -0.05).rotation.set(-0.3, 0.3, -0.25);
  b = new Builder(); b.add(ball(1, 2), M(0, 0.02, 0, 0, 0, 0, 0.07, 0.038, 0.065), vary('#eadfb8', 0.06), { round: true });
  for (let i = 0; i < 9; i++) b.add(cyl(0.0035, 0.0035, rr(0.1, 0.16), 4), M(rr(-0.03, 0.03), 0.045, rr(-0.03, 0.03), rr(0.9, 2.2), rnd() * 6, 0), vary('#c9ae80', 0.12));
  item('nest', b, handR, -0.01, 0.035, -0.04, null);
  b = new Builder(); for (let i = 0; i < 8; i++) b.add(cyl(0.005, 0.007, rr(0.2, 0.3), 5), M(rr(-0.025, 0.025), 0.1, rr(-0.02, 0.02), rr(-0.35, 0.1), 0, rr(-0.3, 0.3)), vary('#8a6a48', 0.18));
  item('twigs', b, handR, 0, 0.0, -0.04);
  b = new Builder(); b.add(cyl(0.045, 0.05, 0.34, 5), M(0, 0.03, 0, 0, 0, 1.25), shade2('#9a744a', '#c9a070', 0, 0.08));
  item('wood', b, handR, -0.03, 0.045, -0.04);
  b = new Builder(); b.add(box(0.085, 0.03, 0.055), M(0, 0.015, 0, 0, 0.3, 0), vary('#d27a30', 0.03), { round: true }); b.add(box(0.087, 0.012, 0.057), M(0, 0.015, 0, 0, 0.3, 0), vary('#6b3f1c', 0.03), { round: true });
  item('box', b, handL, 0, 0.035, -0.04);
  b = new Builder(); b.add(cyl(0.004, 0.004, 0.11, 5), M(0, 0.055, 0), vary('#f0e2c0', 0.03)); b.add(ball(0.008, 1), M(0, 0.112, 0), vary('#9A4B2A', 0.03), { round: true });
  const match = item('match', b, handR, 0, 0.03, -0.06, null); match.rotation.set(-0.25, 0, -0.2);
  /* its small flat flame */
  const fl = new THREE.Group(); fl.position.set(0, 0.12, 0); match.add(fl); held.flame = fl;
  [['#E9A24E', 1], ['#FFD58A', 0.66], ['#FBF4E2', 0.36]].forEach(([c, k], i) => {
    const sh = new THREE.Shape(); sh.moveTo(0, 0.07 * k); sh.quadraticCurveTo(0.03 * k, 0.03 * k, 0.018 * k, 0.006); sh.quadraticCurveTo(0, -0.012 * k, -0.018 * k, 0.006); sh.quadraticCurveTo(-0.03 * k, 0.03 * k, 0, 0.07 * k);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 6), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, depthTest: false })); m.renderOrder = 30 + i; m.frustumCulled = false; fl.add(m);
  });
}
const HELD = { 'the old key': 'key', 'the tinder nest': 'nest', 'the twigs': 'twigs', 'the split wood': 'wood', 'the box of matches': 'box' };
const HV = { d: 0.5, hw: 0.16, hh: 0.35, s: 1, show: 0, showL: 0 };
function poseHands(dt, t) {
  hands.visible = view == 'fp' && G.started && !G.ended; if (!hands.visible) return;
  const k = HELD[G.has], striking = G.matchT > 0; if (striking) G.matchT -= dt;
  for (const n of ['key', 'nest', 'twigs', 'wood']) held[n].visible = k == n && !striking;
  held.box.visible = k == 'box' || striking; held.match.visible = striking;
  const lit = striking && G.matchT < 2.5; held.flame.visible = lit;
  if (lit) { const f = RM ? 1 : 0.9 + 0.12 * Math.sin(t * 17) + 0.06 * Math.sin(t * 31); held.flame.scale.set(1.5 * f, 1.5 * (2 - f), 1); held.flame.quaternion.copy(held.match.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(camera.quaternion); }
  HV.pop = Math.max(0, (HV.pop || 0) - dt * 2.2); { const e = HV.pop, c = Math.cos(e * 10) * e; for (const n of ['key', 'nest', 'twigs', 'wood', 'box']) held[n].scale.set(1 - 0.22 * c, 1 + 0.4 * c, 1 - 0.22 * c); }
  const reach = Math.sin(clamp(P.reach, 0, 1) * Math.PI), warm = G.sitting ? P.sit : 0, two = k == 'nest' || k == 'wood' || k == 'box' || striking || warm > 0;
  HV.show += (((k && k != 'box') || striking || warm > 0 || P.reach > 0.02 ? 1 : 0) - HV.show) * Math.min(1, dt * 7);
  HV.showL += ((two ? 1 : 0) - HV.showL) * Math.min(1, dt * 7);
  const w = clamp(P.speed / 2.6, 0, 1), sx = RM ? 0 : Math.sin(P.ph) * 0.012 * w, sy = RM ? 0 : Math.abs(Math.cos(P.ph)) * 0.014 * w + Math.sin(t * 1.6) * 0.004;
  const bx = Math.min(HV.hw * 0.56, 0.3), by = -HV.hh * (0.44 + 0.36 * warm), s = HV.s;   /* sat down, both hands are held out to the warmth */
  handR.scale.setScalar(s); handL.scale.setScalar(s);
  handR.position.set(bx - bx * 0.75 * reach + sx, by - (1 - HV.show) * HV.hh * 1.7 + HV.hh * 0.3 * reach + sy, -HV.d - 0.16 * reach);
  handR.rotation.set(0.5 - 0.25 * reach + (striking ? 0.15 : 0) + 0.35 * warm, 0.32 + 0.2 * reach, -0.08);
  handL.position.set(-bx - sx, by - (1 - HV.showL) * HV.hh * 1.7 + sy * 0.8, -HV.d);
  handL.rotation.set(0.5 + 0.35 * warm, -0.32, 0.08);
}

/* ------------------------------------------------------------------ fire: flat layered flame, glow, sparks */
const fire = new THREE.Group(); fire.position.set(FX, 0.12, FZ); scene.add(fire);
const flame = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.7).translate(0, 1.35, 0), new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uGrow: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 vU;uniform float uT,uGrow;
float fl(vec2 uv,float s,float ph){
  float hh=s*uGrow*(.86+.14*sin(uT*3.1+ph*1.7));float y=uv.y/max(hh,.001);
  float x=uv.x+(sin(y*5.5-uT*4.4+ph)*.15+sin(y*11.-uT*7.1+ph*2.3)*.06)*y*s;
  float w=s*.52*sqrt(max(1.-y,0.))*sqrt(smoothstep(-.02,.2,y))*(.8+.2*uGrow);
  return smoothstep(0.,.018,w-abs(x))*step(0.,uv.y);}
void main(){
  vec2 uv=vec2((vU.x-.5)*2.,vU.y-.02);
  vec4 c=vec4(0.);
  float a;
  a=fl(uv,1.,0.);c=mix(c,vec4(.604,.294,.165,.96),a);
  a=fl(uv,.84,1.3);c=mix(c,vec4(.788,.541,.169,1.),a);
  a=fl(uv,.68,2.6);c=mix(c,vec4(.914,.635,.306,1.),a);
  a=fl(uv,.5,3.9);c=mix(c,vec4(1.,.835,.541,1.),a);
  a=fl(uv,.3,5.2);c=mix(c,vec4(.984,.957,.886,1.),a);
  for(int i=0;i<3;i++){float fi=float(i);float fy=fract(uT*.55+fi*.37);
    vec2 q=vec2(sin(fi*2.4+uT*1.3)*.2*(1.-fy),(.5+fy*.5)*uGrow);float r=.06*(1.-fy)*uGrow;
    vec2 d=uv-q;d.y*=.6;a=smoothstep(r,r-.015,length(d));c=mix(c,vec4(.914,.635,.306,1.),a*step(.3,uGrow));}
  if(c.a<.01)discard;gl_FragColor=c;
}`
}));
flame.renderOrder = 5; fire.add(flame);
const halo = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.ShaderMaterial({
  uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec2 vU;void main(){vU=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 vU;uniform float uA;void main(){float d=length(vU)*2.;float a=pow(max(1.-d,0.),2.2);gl_FragColor=vec4(vec3(1.,.66,.3)*a*uA,1.);}`
}));
halo.position.y = 0.9; halo.renderOrder = 4; fire.add(halo);
const sparks = (() => {
  const n = 42, s = new Float32Array(n), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) s[i] = rnd();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uT: U.uTime, uGrow: { value: 0 }, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aS;uniform float uT,uGrow,uPx;varying float vA;void main(){
      float f=fract(uT*(.22+aS*.3)+aS*17.);vec3 p=vec3(sin(aS*40.+uT*1.7+f*5.)*.35*f+sin(aS*91.)*.2,.5+f*(2.2+aS*2.6),cos(aS*57.+uT*1.3+f*4.)*.35*f+cos(aS*33.)*.2);
      vA=(1.-f)*uGrow;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uPx*(26.+aS*30.)*(1.-f*.6)/-mv.z;}`,
    fragmentShader: `varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.72,.36)*vA*smoothstep(.5,.15,d),1.);}`
  }));
  m.frustumCulled = false; m.renderOrder = 6; fire.add(m); return m;
})();

/* ------------------------------------------------------------------ fireflies and drifting seeds of light */
const motes = (() => {
  const n = MAXN.motes, o = new Float32Array(n * 3), s = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { o[i * 3] = rnd() * 40; o[i * 3 + 1] = rnd(); o[i * 3 + 2] = rnd() * 40; s[i * 2] = rnd(); s[i * 2 + 1] = i % 3 == 0 ? 1 : 0; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(o, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 2));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { ...U, uPx: { value: 1 }, uCenter: { value: new THREE.Vector2() }, uStill: { value: RM ? 1 : 0 }, uGather: { value: 0 }, uGC: { value: new THREE.Vector3() }, uGR: { value: new THREE.Vector3(1, 0, 0) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec2 aS;uniform float uPx,uStill,uGather;uniform vec2 uCenter;uniform vec3 uGC,uGR;varying vec3 vC;varying float vK;${COMMON}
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
  m.frustumCulled = false; m.renderOrder = 7; scene.add(m); return m;
})();

/* layered mist that turns the far shapes pastel */
const mists = [];
[[-38, 150, 7, 0.34], [-70, 240, 11, 0.42], [-112, 360, 16, 0.5], [46, 200, 8, 0.3]].forEach(([z, w, h, a], i) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2 - 0.6, 0), new THREE.ShaderMaterial({
    uniforms: { uFogCol: U.uFogCol, uGlowCol: U.uGlowCol, uTime: U.uTime, uA: { value: a }, uK: { value: i * 3.1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vU;uniform vec3 uFogCol,uGlowCol;uniform float uTime,uA,uK;void main(){
      float w=.5+.5*sin(vU.x*9.+uK+uTime*.05)*sin(vU.x*23.-uTime*.03+uK*2.);
      float a=smoothstep(1.,.0,vU.y+w*.35)*smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x)*smoothstep(0.,.08,vU.y);
      gl_FragColor=vec4(mix(uFogCol,uGlowCol,.25)*1.06,a*uA);}`
  }));
  m.position.set(0, hgt(0, z) - 0.2, z); m.renderOrder = 3; scene.add(m); mists.push(m);
});

/* ------------------------------------------------------------------ the guide ring, and the mark where I tapped */
const ringMat = new THREE.ShaderMaterial({
  uniforms: { uTime: U.uTime, uA: { value: 0 }, uStill: { value: RM ? 1 : 0 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vU;void main(){vU=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 vU;uniform float uTime,uA,uStill;void main(){float d=length(vU)*2.;float p=uStill>.5?.5:.5+.5*sin(uTime*2.2);
    float r=.74+.06*p;float a=smoothstep(.12,0.,abs(d-r))*.9+smoothstep(.5,0.,abs(d-r))*.25+smoothstep(.9,0.,d)*.12;
    gl_FragColor=vec4(vec3(1.,.84,.5)*a*uA*(.7+.3*p),1.);}`
});
const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ringMat); ring.renderOrder = 20; ring.frustumCulled = false; scene.add(ring);
const mark = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), ringMat.clone()); mark.material.uniforms.uTime = U.uTime; mark.renderOrder = 19; mark.visible = false; scene.add(mark);

/* ------------------------------------------------------------------ sound (recorded, see CREDITS.md) */
const SND = { ctx: null, buf: {}, master: null, on: true, loops: {} };
const SFX = ['loop_wind_1', 'loop_crickets_1', 'loop_fire_1', 'step_grass_1', 'step_grass_2', 'step_grass_3', 'step_grass_4', 'step_dirt_1', 'step_dirt_2', 'step_dirt_3', 'step_dirt_4', 'step_dirt_5',
  'latch_1', 'hinge_1', 'match_1', 'fire_catch_1', 'bird_blackbird_1', 'bird_robin_2', 'bird_small_2', 'tin_1', 'chain_1', 'cloth_1', 'wood_knock_1', 'creak_2', 'arc_page'];
function soundStart() {
  if (SND.ctx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    SND.ctx = new AC(); SND.master = SND.ctx.createGain(); SND.master.gain.value = 0.9; SND.master.connect(SND.ctx.destination);
    SND.ctx.resume().catch(() => {});
    SFX.forEach(n => fetch('snd/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(a => new Promise((ok, no) => SND.ctx.decodeAudioData(a, ok, no)))
      .then(b => { SND.buf[n] = b; if (SND.loops[n] && !SND.loops[n].src) startLoop(n); }).catch(() => {}));
  } catch (e) { SND.ctx = null; }
}
function sfx(n, v = 0.3, rate = 1, delay = 0) {
  const c = SND.ctx, b = SND.buf[n]; if (!c || !b) return;
  try { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = v; s.connect(g); g.connect(SND.master); s.start(c.currentTime + delay); } catch (e) {}
}
function startLoop(n) {
  const c = SND.ctx, L = SND.loops[n]; if (!c || !SND.buf[n] || L.src) return;
  try { L.src = c.createBufferSource(); L.src.buffer = SND.buf[n]; L.src.loop = true; L.gain = c.createGain(); L.gain.gain.value = 0; L.src.connect(L.gain); L.gain.connect(SND.master); L.src.start(); loopVol(n, L.v, 2.5); } catch (e) {}
}
function loop(n, v) { SND.loops[n] = SND.loops[n] || { v }; SND.loops[n].v = v; if (SND.loops[n].gain) loopVol(n, v, 2); else startLoop(n); }
function loopVol(n, v, sec) { const L = SND.loops[n]; if (L && L.gain) try { L.gain.gain.setTargetAtTime(v, SND.ctx.currentTime, sec / 3); } catch (e) {} }
$('mute').onclick = e => { e.stopPropagation(); SND.on = !SND.on; $('mute').classList.toggle('off', !SND.on); if (SND.master) SND.master.gain.setTargetAtTime(SND.on ? 0.9 : 0, SND.ctx.currentTime, 0.1); };
document.addEventListener('visibilitychange', () => { if (!SND.ctx) return; if (document.hidden) SND.ctx.suspend().catch(() => {}); else SND.ctx.resume().catch(() => {}); });

/* ------------------------------------------------------------------ the journal: the hand writes at the foot of the page */
const J = { q: [], busy: false, timer: 0, fade: 0 };
const jin = $('jin'), jbox = $('journal');
/* a line is a string, or {l:..} (words read off a page), or {v:..} (the land's own voice). {note:..} inside a
   string is a pencilled margin note. */
function write(lines, then) {
  [].concat(lines).forEach(l => J.q.push(l)); if (then) J.q.push(then);
  if (J.busy) {            /* something new happened: finish the line in hand, let stale lines go, write the new */
    const n = [].concat(lines).length + (then ? 1 : 0), stale = J.q.splice(0, J.q.length - n);
    stale.forEach(f => { if (typeof f == 'function') f(); });
    clearTimeout(J.timer); if (J.finish) J.finish();
  }
  nextLine();
}
function nextLine() {
  const l = J.q.shift(); if (l == null) { J.busy = false; clearTimeout(J.fade); J.fade = setTimeout(() => { if (!J.busy && !G.ended) jbox.classList.remove('on'); }, 9000); return; }
  if (typeof l == 'function') { l(); return nextLine(); }
  J.busy = true; clearTimeout(J.fade); jbox.classList.add('on');
  const p = document.createElement('p'); let text = typeof l == 'string' ? l : (l.l || l.v);
  if (typeof l != 'string') p.className = l.l ? 'letter' : 'voice';
  [...jin.children].forEach(c => c.classList.add('old')); while (jin.children.length > 1) jin.firstChild.remove();
  if (jin.firstChild && jin.firstChild.textContent.length + text.length > 210) jin.firstChild.remove();
  jin.appendChild(p);
  const parts = []; text.replace(/\{note:([^}]*)\}|([^{]+)/g, (m, n, t) => { parts.push(n != null ? { n } : { t }); });
  const spans = parts.map(x => { const s = document.createElement('span'); if (x.n != null) s.className = 'note'; p.appendChild(s); return [s, x.n != null ? x.n : x.t]; });
  let si = 0, ci = 0; const total = text.length;
  const hold = () => { J.finish = null; J.timer = setTimeout(nextLine, clamp(total * 36, 1600, 4200)); };
  J.finish = () => { spans.forEach(([s, t]) => s.textContent = t); J.finish = null; };
  if (RM || G.instant) { spans.forEach(([s, t]) => s.textContent = t); return hold(); }
  const tick = () => {
    const step = 1;
    for (let k = 0; k < step && si < spans.length; k++) { const [s, t] = spans[si]; ci++; s.textContent = t.slice(0, ci); if (ci >= t.length) { si++; ci = 0; } }
    if (si >= spans.length) return hold();
    const ch = spans[si][1][ci - 1]; J.timer = setTimeout(tick, ch == '.' || ch == ',' || ch == ':' ? 150 : 26);
  };
  tick();
}

/* ------------------------------------------------------------------ the goal chain (the opening's logic and words) */
const G = { step: -1, started: false, ended: false, has: null, gateOpen: false, lit: false, litAt: 0, warmTo: 0, instant: QS.has('instant'), t: 0 };
const RAIN = "The keyhole faces the sky, rimmed with dried mud. Years of rain went in there, and the dust came after it, and dried.";
const NEED_GATE = ['get through the gate', 'it is chained, and the padlock hangs on the yard side'], KEYWHY = 'the key is where the rain once went';
const T = {   /* things that can be tapped: where they are, where to stand, how big the ring is */
  cairn: { p: [-2.6, 0.5, 1.6], stand: [-1.2, 3.4], r: 1.5, flat: 1 },
  note: { p: [-1.47, 1.42, 0.16], stand: [-1.2, 1.9], r: 0.62 },
  bucket: { p: [1.47, 1.36, 0.3], stand: [1.55, 2.0], r: 0.62 },
  lock: { p: [1.12, 0.9, 0.1], stand: [0.75, 1.85], r: 0.55 },
  ring: { p: [FX, 0.08, FZ], stand: 1.75, r: 3.1, flat: 1 },
  basket: { p: [BASKET.x, 0.25, BASKET.z], stand: 0.95, r: 1.0 },
  twigs: { p: [TWIGS.x, 0.12, TWIGS.z], stand: 0.9, r: 0.95 },
  wood: { p: [LEAN.x - 0.1, 0.4, LEAN.z + 0.3], stand: [LEAN.x - 0.9, LEAN.z + 1.55], r: 1.2 },
  matches: { p: [MSTONE.x, 0.2, MSTONE.z], stand: 0.85, r: 0.7 },
  seat: { p: [SEAT.x, 0.4, SEAT.z], stand: [SEAT.x, SEAT.z + 0.75], r: 1.5 },
  /* not asked for by any goal: there for whoever is curious */
  cairn0: { p: [pathX(15) + 1.7, 0.55, 15], stand: 1.25, r: 1.1 },
  feather: { p: [-1.47, 2.02, 0.16], stand: [-1.2, 2.1], r: 0.6 },
  mark: { p: [FX + Math.cos(1.714) * 0.98, 0.22, FZ + Math.sin(1.714) * 0.98], stand: [FX + Math.cos(1.714) * 2.3, FZ + Math.sin(1.714) * 2.3], r: 0.6 },
  hill: { far: 1, r: 3, get p() { const x = camera.position.x + 121.5, z = camera.position.z - 272; return [x, 30 - hgt(x, z), z]; } }
};
const hold = (name) => { if (name) { HV.pop = 1; buzz(8); } G.has = name; $('hand').textContent = name ? 'In my hand: ' + name : ''; $('hand').classList.toggle('on', !!name); };
const STEPS = [
  { id: 'road', need: ['follow the cairns', 'somebody keeps them, and there is a light'], t: 'cairn', label: 'Follow the cairns.', near: 7.5,
    act() { write("The last cairn stands at a five-bar gate, chained and padlocked. A note is nailed to one post. A rusty bucket hangs on the other."); } },
  { id: 'note', need: NEED_GATE, t: 'note', label: 'Read the note.',
    act() { sfx('arc_page', 0.25); write(["A note nailed to the post, soft from weather:", { l: "If you're reading this, the lights went out for you too. The land will feed you if you feed it first. Start at the end. The beginning never was. The key is where the rain once went." }, "The padlock hangs on the far side of the chain. The yard side.", ask('gate')]); } },
  { id: 'rust', need: [NEED_GATE[0], KEYWHY], t: 'bucket', label: 'Read the rust on the bucket.',
    act() { sfx('tin_1', 0.12, 0.7); write(["Rust has eaten a line round it a hand below the rim, the same line inside and out. It stood the right way up for years, full of rain, and the water sat at that line.", "Then somebody hung it upside down, with whatever the rain had left in it."]); } },
  { id: 'knock', t: 'bucket', label: 'Knock the bucket out.',
    act() { sfx('tin_1', 0.4); sfx('tin_1', 0.3, 0.9, 0.28); anim.bucket = 0.001; silt.visible = true; hold('the old key');
      write(["I lift it off the nail and knock it hard on the post.", "A cake of old silt drops out and breaks on the ground. In it, something hard: a key.", "I hang the bucket back on its nail, the right way up, to catch the rain."]); } },
  { id: 'try', t: 'lock', label: 'Try the key in the padlock.',
    act() { sfx('tin_1', 0.2, 1.4); anim.lock = 0.001; write("I fit the key to the padlock. It goes in a finger's width and grates to a stop. Grit. I stop before anything snaps. {note:where did the rain go?}"); } },
  { id: 'look', need: ['clear the lock', 'the rain went in there too'], t: 'lock', label: 'Look at the keyhole.',
    act() { sfx('chain_1', 0.14); anim.lock = 0.001; write(["I lift the padlock and look at it properly.", RAIN]); } },
  { id: 'clear', t: 'lock', label: 'Knock the lock clear.',
    act() { sfx('wood_knock_1', 0.3); sfx('wood_knock_1', 0.3, 1, 0.3); sfx('wood_knock_1', 0.3, 1.05, 0.6); anim.lock = 0.001; write("I turn the keyhole to the ground and knock the padlock on the post, once, twice, three times. Dry silt runs out in a thin stream, like an hourglass."); } },
  { id: 'open', need: [NEED_GATE[0], 'the keyhole is clear'], t: 'lock', label: 'Now the key.',
    act() { sfx('latch_1', 0.5); sfx('chain_1', 0.2, 1, 0.5); sfx('hinge_1', 0.4, 1, 1.5); sfx('creak_2', 0.22, 0.7, 2.2); hold(null); G.gateOpen = true; anim.gate = 0.001; chain.visible = false; padlock.visible = false;
      write(["The key slides all the way in, turns stiffly, then all at once, and the shackle springs.", "I unwind the chain from the yard side, three turns. Whoever locked this gate locked it from inside.", "The gate swings wide with a long, dry creak.", "Carved into the beam over the gate, worn smooth by hands:", { v: "Let go, and go in." }]); } },
  { id: 'goin', need: ['make a fire before dark', 'the cold is coming up out of the ground'], t: 'ring', label: 'Go to the fire circle.', near: 5,
    act() { write(["A ring of stones, swept clean. Beside it, a basket of dry grass and cattail fluff, a heap of twigs, and split wood stacked under a lean-to, as if someone knew I was coming.", ask('fire')].filter(Boolean)); } },
  { id: 'tinder', need: ['make a fire before dark', 'everything I need is laid out. by whom?'], t: 'basket', label: 'Take some tinder from the basket.',
    act() { sfx('cloth_1', 0.3); hold('the tinder nest'); write("A twist of dry grass, and a fistful of cattail fluff folded into its heart. A nest."); } },
  { id: 'layT', t: 'ring', label: 'Put it in the ring.', act() { sfx('cloth_1', 0.2, 0.8); hold(null); laid.nest.visible = true; write("I set the nest in the ring, soft heart up."); } },
  { id: 'twigs', t: 'twigs', label: 'Take a handful of twigs.', act() { sfx('wood_knock_1', 0.12, 1.8); hold('the twigs'); write("A handful of twigs. They snap clean."); } },
  { id: 'layW', t: 'ring', label: 'Lay the twigs in the ring.', act() { sfx('wood_knock_1', 0.1, 1.6); hold(null); laid.twigs.visible = true; write("Twigs, no thicker than a match, leaned over it like a small roof."); } },
  { id: 'wood', t: 'wood', label: 'Take a piece of split wood.', act() { sfx('wood_knock_1', 0.25); hold('the split wood'); write("I take a piece of split wood. It's lighter than I expect, dry all the way through."); } },
  { id: 'layS', t: 'ring', label: 'Lay the split wood on.', act() { sfx('wood_knock_1', 0.3, 0.85); hold(null); laid.wood.visible = true; write("A split piece on top, across the twigs."); } },
  { id: 'matches', need: ['strike a match', 'three in the box. only three'], t: 'matches', label: 'Take the matches.',
    act() { sfx('wood_knock_1', 0.08, 2.2); hold('the box of matches'); matchbox.visible = false; write("I pick up the box. It rattles thin."); } },
  { id: 'strike', t: 'ring', label: 'Strike a match at the ring.',
    act() { sfx('match_1', 0.5); sfx('fire_catch_1', 0.4, 1, 1.1); G.lit = true; G.litAt = G.t + 0.9; G.matchT = 3.4; hold(null);
      write(["I strike one. A hiss, a bloom of sulphur, a small flame shaking in my cupped hands.", "I hold it under the grass. The grass takes it and hands it up to the twigs, and the twigs to the sticks, the way the pile seemed to ask.", "It works. I'm glad the box was there."]); } },
  { id: 'sit', need: ['watch the night come', 'the light is going over the ridge'], t: 'seat', label: 'Sit by the fire.',
    act() { G.sitting = true; P.x = SEAT.x; P.z = SEAT.z + 0.12; P.h = Math.atan2(FX - P.x, FZ - P.z); cam.auto = 99;
      write(["The fire is going. It doesn't need me right now, and that feels like a kind of welcome.", "I sit by the stones. After a while I realize the quiet isn't empty. It's full of small things: a cricket, the grass settling, my own breath.", () => { G.lookHill = 1; }, "On the far hill, where there is no house, a light. Small and steady, the colour of a lamp turned low.", ask('light') || '{note:' + QN.light + '}', { v: "Sitting is also a way of beginning." }], () => setTimeout(endSlice, G.instant ? 300 : 4600)); } }
];
const anim = { gate: 0, bucket: 0, lock: 0 };
function setNeed(n) {
  const el = $('need'); el.innerHTML = ''; const s = document.createElement('span'); s.className = 'nw'; s.textContent = 'I need to '; const b = document.createElement('b'); b.textContent = n[0];
  const sm_ = document.createElement('small'); sm_.textContent = n[1]; const wrap = document.createElement('div'); wrap.append(s, b); el.append(wrap, sm_);
  el.classList.remove('pen'); void el.offsetWidth; el.classList.add('on', 'pen');
}
let curNeed = null;
function goStep(i) {
  G.step = i; const s = STEPS[i]; G.stepAt = G.t;
  if (!s) { $('label').classList.remove('on'); return; }
  for (let k = i; k >= 0; k--) if (STEPS[k].need) { if (curNeed !== STEPS[k].need) { curNeed = STEPS[k].need; setNeed(curNeed); } break; }
  $('label').textContent = s.label;
}
function doStep() { const s = STEPS[G.step]; if (!s) return; P.reach = s.near ? 0 : 1; if (!s.near) react(s.t); s.act(); goStep(G.step + 1); }
function endSlice() {
  if (G.ended) return; G.ended = true; $('need').classList.remove('on'); $('label').classList.remove('on');
  $('quiet').textContent = 'Sitting is also a way of beginning.';
  const ol = $('open'); (G.asked || []).forEach(id => { const li = document.createElement('li'); li.textContent = QN[id]; ol.appendChild(li); });
  const e = $('end'); e.style.display = 'flex'; void e.offsetWidth; e.classList.add('on'); jbox.classList.remove('on');
  loopVol('loop_wind_1', 0.08, 5); loopVol('loop_crickets_1', 0.1, 5);
}
$('again').onclick = () => location.reload();
$('label').addEventListener('click', e => { e.stopPropagation(); const c = STEPS[G.step]; if (!c || !G.started || G.ended || G.sitting) return; if (c.near) { const sp = standPoint(c.t); goTo(sp[0], sp[1]); } else useThing(c.t); });

/* ------------------------------------------------------------------ walking */
const walk = { pts: [], act: null, stuck: 0 };
const keys = {};
function standPoint(k) {
  const t = T[k]; if (Array.isArray(t.stand)) return t.stand;
  const far = view == 'fp' ? (k == 'ring' ? 1.1 : 0.4) : 0;
  let dx = P.x - t.p[0], dz = P.z - t.p[2]; const d = Math.hypot(dx, dz) || 1; if (k == 'ring' && d < 0.3) { dx = 0; dz = 1; }
  return [t.p[0] + dx / d * (t.stand + far), t.p[2] + dz / d * (t.stand + far)];
}
function goTo(x, z, act) {
  x = clamp(x, -38, 38); z = clamp(z, -40, 36);
  const pts = [];
  if ((P.z > 0) != (z > 0)) {                     /* the fence lies between: only the gate lets through */
    if (!G.gateOpen) { z = P.z > 0 ? Math.max(z, 0.75) : Math.min(z, -0.75); if (Math.abs(x) < 1.5 && P.z > 0) z = Math.max(z, 0.9); }
    else { const s = P.z > 0 ? 1 : -1; pts.push([0, s * 1.0], [0, -s * 1.0]); }
  }
  pts.push([x, z]); walk.pts = pts; walk.act = act || null; walk.stuck = 0;
}
function useThing(k) {
  if (T[k].far) return extra(k);
  const cur = STEPS[G.step], t = T[k], sp = standPoint(k);
  goTo(sp[0], sp[1], () => { P.h = Math.atan2(t.p[0] - P.x, t.p[2] - P.z); if (cur && cur === STEPS[G.step] && cur.t == k && !cur.near) doStep(); else if (EXTRA[k]) extra(k); else if (k == 'lock' || k == 'note') look(k); });
}
function look(k) {
  if (J.busy) return;
  if (k == 'lock' && !G.gateOpen) write("Weathered pine, five bars, an old sag. The chain is wound round the latch post and padlocked on the yard side.");
}
function collide() {
  for (const c of colliders) { const dx = P.x - c[0], dz = P.z - c[1], d = Math.hypot(dx, dz); if (d < c[2] && d > 0.0001) { P.x = c[0] + dx / d * c[2]; P.z = c[1] + dz / d * c[2]; } }
  { const dx = P.x - FX, dz = P.z - FZ, d = Math.hypot(dx, dz), r = 1.4; if (d < r && d > 0.0001 && !G.sitting) { P.x = FX + dx / d * r; P.z = FZ + dz / d * r; } }
  if (!G.sitting) { const dz = P.z - SEAT.z; if (Math.abs(P.x - SEAT.x) < 0.95 && Math.abs(dz) < 0.42) P.z = SEAT.z + (dz >= 0 ? 0.42 : -0.42); }
  const open = G.gateOpen && Math.abs(P.x) < 1.15;
  if (!open && Math.abs(P.z) < 0.42) P.z = (P.pz >= 0 ? 1 : -1) * 0.42;
  if (!open && (P.z > 0) != (P.pz > 0)) P.z = (P.pz >= 0 ? 1 : -1) * 0.42;
  P.x = clamp(P.x, -38, 38); P.z = clamp(P.z, -40, 36);
}
let stepSide = 0;
function moveWalker(dt) {
  if (G.sitting) { P.speed = 0; P.sit = Math.min(1, P.sit + dt * 1.4); P.reach = Math.max(0, P.reach - dt * 1.3); return; }
  let vx = 0, vz = 0, want = 0;
  const kx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), kz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  if (kx || kz) {
    walk.pts = []; walk.act = null; const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
    vx = fx * kz - fz * kx; vz = fz * kz + fx * kx; const l = Math.hypot(vx, vz); vx /= l; vz /= l; want = 1;
  } else if (walk.pts.length) {
    const [tx, tz] = walk.pts[0], dx = tx - P.x, dz = tz - P.z, d = Math.hypot(dx, dz);
    if (d < 0.12) { walk.pts.shift(); if (!walk.pts.length && walk.act) { const a = walk.act; walk.act = null; a(); } }
    else { vx = dx / d; vz = dz / d; want = clamp(d / 0.6, 0.35, 1); }
  }
  const target = want * 2.7;
  P.speed += (target - P.speed) * Math.min(1, dt * 7);
  P.pz = P.z; const ox = P.x, oz = P.z;
  if (want) {
    P.x += vx * P.speed * dt; P.z += vz * P.speed * dt;
    let dh = Math.atan2(vx, vz) - P.h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); P.h += dh * Math.min(1, dt * 9);
    collide();
    const moved = Math.hypot(P.x - ox, P.z - oz);
    if (walk.pts.length) { walk.stuck = moved < P.speed * dt * 0.35 ? walk.stuck + dt : 0; if (walk.stuck > 0.7) { const a = walk.act, [tx, tz] = walk.pts[walk.pts.length - 1]; walk.pts = []; walk.act = null; if (a && Math.hypot(tx - P.x, tz - P.z) < 1.6) a(); } }
    const before = Math.floor(P.ph / Math.PI); P.ph += moved * 2.35;
    if (Math.floor(P.ph / Math.PI) != before) {
      const dirt = Math.abs(P.x - pathX(P.z)) < 1.1 && P.z > -13 || Math.hypot(P.x - FX, P.z - FZ) < 2.4;
      sfx(dirt ? 'step_dirt_' + (1 + (stepSide++ % 5)) : 'step_grass_' + (1 + (stepSide++ % 4)), dirt ? 0.16 : 0.22, 0.92 + Math.random() * 0.16);
    }
  } else { P.ph += (Math.round(P.ph / Math.PI) * Math.PI - P.ph) * Math.min(1, dt * 8); }
  P.moving = want > 0; P.reach = Math.max(0, P.reach - dt * 1.3);
}

/* ------------------------------------------------------------------ small wonders: things noticed and not explained */
/* a white feather set in the crack of the gatepost */
const feather = (() => {
  const b = new Builder(), wc = shade2('#b9b2b0', '#FBF4E2', 0.0, 0.1);
  b.add(box(0.012, 0.3, 0.006), M(0, 0.14, 0), vary('#e8e0d0', 0.02));
  b.add(ball(1, 1), M(0.0, 0.17, 0, 0, 0, 0, 0.05, 0.13, 0.008), wc, { round: true });
  const m = painted(b.build(), INKTHIN, paintMat({ glow: 0.16, side: THREE.DoubleSide })); m.position.set(-1.47, 1.9, 0.14); m.rotation.set(0.25, 0.5, -0.5); scene.add(m); return m;
})();
const CAIRN0 = { x: pathX(15) + 1.7, z: 15 }, MARK = { x: FX + Math.cos(1.714) * 0.98, z: FZ + Math.sin(1.714) * 0.98 }, HILL = { ox: 121.5, oz: -272, y: 30 };
/* a few soft lights, pooled: the cairns' glow, the mark on the ring stone, the light on the hill and its answer, a shimmer */
const GLN = 7, glows = (() => {
  const g = new THREE.BufferGeometry(), col = new Float32Array(GLN * 3);
  [[1, 0.86, 0.55], [1, 0.86, 0.55], [0.8, 0.95, 1], [1, 0.8, 0.5], [1, 0.62, 0.3], [1, 0.93, 0.7], [1, 1, 0.95]].forEach((c, i) => col.set(c, i * 3));
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(GLN * 3), 3)); g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(GLN), 1));
  g.setAttribute('aSz', new THREE.BufferAttribute(new Float32Array(GLN), 1)); g.setAttribute('aC', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aA,aSz;attribute vec3 aC;uniform float uPx;varying vec3 vC;void main(){vC=aC*aA;vec4 mv=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
      gl_PointSize=aSz<0.?-aSz*uPx:uPx*aSz/max(-mv.z,.6);}`,
    fragmentShader: `varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,0.,d);gl_FragColor=vec4(vC*(a*a*.7+smoothstep(.14,.02,d)*.6),1.);}`
  }));
  m.frustumCulled = false; m.renderOrder = 8; scene.add(m); return m;
})();
const glow = (i, x, y, z, a, sz) => { const P_ = glows.geometry.attributes.position, A = glows.geometry.attributes.aA, Z = glows.geometry.attributes.aSz; P_.setXYZ(i, x, y, z); A.setX(i, a); Z.setX(i, sz); };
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
const PUFF = { dust: ['#C9AE80', '#e3cfa2', '#a8906a'], petal: ['#F4D35E', '#FBF4E2', '#E9A24E', '#E3B44A'], spark: ['#FFD58A', '#E9A24E', '#FBF4E2'], pale: ['#FBF4E2', '#d9cfe6'] };
function puff(x, y, z, kind = 'dust', n = 8) {
  if (RM) n = Math.min(n, 3);
  const d = puffs.userData, Pp = puffs.geometry.attributes.position, Cc = puffs.geometry.attributes.aC, cs = PUFF[kind], c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const k = d.next = (d.next + 1) % PN; Pp.setXYZ(k, x + (Math.random() - 0.5) * 0.1, y + (Math.random() - 0.5) * 0.1, z + (Math.random() - 0.5) * 0.1);
    d.v[k * 3] = (Math.random() - 0.5) * 1.1; d.v[k * 3 + 1] = 0.4 + Math.random() * (kind == 'dust' ? 0.5 : 1.1); d.v[k * 3 + 2] = (Math.random() - 0.5) * 1.1; d.life[k] = 0.7 + Math.random() * 0.5;
    c.set(cs[i % cs.length]); Cc.setXYZ(k, c.r, c.g, c.b);
  }
  Cc.needsUpdate = true; d.live = 1.4;
}
function stepPuffs(dt) {
  const d = puffs.userData; puffs.visible = d.live > 0; if (d.live <= 0) return; d.live -= dt;
  const Pp = puffs.geometry.attributes.position, A = puffs.geometry.attributes.aA;
  for (let k = 0; k < PN; k++) {
    if (d.life[k] <= 0) { A.setX(k, 0); continue; }
    d.life[k] -= dt; d.v[k * 3 + 1] -= dt * 1.5; d.v[k * 3] *= 1 - dt * 1.5; d.v[k * 3 + 2] *= 1 - dt * 1.5;
    Pp.setXYZ(k, Pp.getX(k) + d.v[k * 3] * dt + 0.25 * dt, Pp.getY(k) + d.v[k * 3 + 1] * dt, Pp.getZ(k) + d.v[k * 3 + 2] * dt + 0.18 * dt); A.setX(k, clamp(d.life[k] * 1.6, 0, 1));
  }
  Pp.needsUpdate = true; A.needsUpdate = true;
}
/* touch: a small buzz where the phone can, an ink ripple where the finger landed, a wobble in the thing used */
const buzz = p => { try { if (navigator.vibrate && !RM) navigator.vibrate(p); } catch (e) {} };
const blooms = [0, 1, 2].map(() => { const d = document.createElement('i'); d.className = 'bloom'; document.body.appendChild(d); return d; }); let bloomI = 0;
function bloom(x, y, warm) { const d = blooms[bloomI++ % 3]; d.style.left = x + 'px'; d.style.top = y + 'px'; d.classList.toggle('warm', !!warm); d.classList.remove('go'); void d.offsetWidth; d.classList.add('go'); }
const wobs = [], WOB = { note: () => note, matches: () => matchbox, feather: () => feather };
const PUFFS = { note: 'pale', bucket: 'dust', lock: 'dust', basket: 'petal', twigs: 'petal', wood: 'dust', matches: 'dust', ring: 'dust', seat: 'petal', cairn0: 'pale', feather: 'pale', mark: 'spark' };
function react(k) {
  const t = T[k]; if (!t) return;
  if (WOB[k]) { const o = WOB[k](); wobs.push({ o, t: 0, z: o.userData.rz0 != null ? o.userData.rz0 : (o.userData.rz0 = o.rotation.z) }); }
  if (!t.far) puff(t.p[0], t.p[1] + hgt(t.p[0], t.p[2]) + 0.1, t.p[2], PUFFS[k] || 'dust', k == 'ring' ? 10 : 7);
  G.glint = { k, t: 0 }; sfx('cloth_1', 0.07, 1.7); buzz(k == 'ring' ? [10, 30, 14] : 12);
}
/* questions the place raises and this evening does not answer (the 2D game's own, word for word) */
const QN = { gate: 'Who locked this gate from inside?', fire: 'Who laid this fire out for me?', light: 'What is the light on the hill?', marks: 'Who scratches the little cairns?' };
function ask(id) { G.asked = G.asked || []; if (G.asked.includes(id)) return null; G.asked.push(id); return '{note:' + QN[id] + '}'; }
const EXTRA = {
  cairn0() { sfx('wood_knock_1', 0.1, 0.6); const first = !G.sawCairn; G.sawCairn = 1;
    write(first ? ["I crouch by the nearest cairn. Five stones, smallest on top, balanced so well they have outlasted whoever stacked them.", "On the top stone, scratched very small, a tiny drawing of a cairn. And beside it, words:", { l: "There is no me," }, "That's all. As if the rest were somewhere else.", ask('marks')].filter(Boolean) : ["Five stones and one more, smallest on top.", { l: "There is no me," }]); },
  feather() { sfx('arc_page', 0.12, 1.3); write(["Rubbed pale at hand height, where someone leaned, morning after morning, looking at the same view. I lean there too. It fits.", "A white feather, grey at the tip. Light as nothing, and it doesn't feel like nothing."]); },
  mark() { sfx('wood_knock_1', 0.08, 0.5); write(["One stone in the ring has words scratched into it, worn almost smooth by the heat of a thousand fires:", { l: "It is in being with the seasons, the cycles, the changes, that we find out who we actually are (which ironically is no one)." }]); },
  hill() { const first = !G.sawHill; G.sawHill = 1; buzz(8);
    write(first ? ["Far off, past where the cairns go, a light on a hill. Small and steady, the colour of a lamp turned low. No road goes that way that I can see.", ask('light')].filter(Boolean) : "Still there. It doesn't flicker once."); }
};
function extra(k) { P.reach = T[k].far ? 0 : 1; react(k); EXTRA[k](); }
/* a low hum by a cairn, made live (two quiet sines) */
function humTo(v) {
  if (!SND.ctx) return;
  try {
    if (!SND.hum) { const g = SND.ctx.createGain(); g.gain.value = 0; g.connect(SND.master); [98, 147.2].forEach((f, i) => { const o = SND.ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; const og = SND.ctx.createGain(); og.gain.value = i ? 0.5 : 1; o.connect(og); og.connect(g); o.start(); }); SND.hum = g; }
    SND.hum.gain.setTargetAtTime(v, SND.ctx.currentTime, 0.5);
  } catch (e) {}
}
const fwd = new THREE.Vector3(), tq = new THREE.Vector3();
function wonders(dt, t) {
  /* stillness: stand a while and the place comes a little more alive */
  G.still = P.moving || ptr.drag || !G.started ? 0 : (G.still || 0) + dt;
  const q = RM ? 0 : sm(5, 13, G.still); U.uQuiet.value += (q - U.uQuiet.value) * Math.min(1, dt * 1.5);
  sky.material.uniforms.uMoonR.value = 0.135 * (1 + 0.13 * U.uQuiet.value + 0.05 * U.uWarm.value);
  camera.getWorldDirection(fwd);
  /* the fireflies gather in a ring for a moment, then scatter */
  const mu = motes.material.uniforms; G.gT = G.gT || 0;
  if (!RM && G.still > 9 && G.gT <= 0 && t > (G.gNext || 0)) { G.gT = 7; G.gNext = t + 20; mu.uGC.value.set(camera.position.x + fwd.x * 5.5, camera.position.y + 0.5, camera.position.z + fwd.z * 5.5); mu.uGR.value.set(-fwd.z, 0, fwd.x).normalize(); }
  if (G.gT > 0) { G.gT -= dt; if (G.still < 0.2 && G.gT > 1.2) G.gT = 1.2; }
  mu.uGather.value = G.gT > 0 ? sm(7, 4.5, G.gT) * sm(0, 1.2, G.gT) : 0;
  /* cairns glow, and hum, as I pass */
  const pulse = 0.75 + 0.25 * Math.sin(t * 1.3), d0 = Math.hypot(P.x - CAIRN0.x, P.z - CAIRN0.z), d1 = Math.hypot(P.x + 2.6, P.z - 1.6);
  const c0 = sm(6, 1.6, d0), c1 = sm(6, 1.6, d1);
  glow(0, CAIRN0.x, hgt(CAIRN0.x, CAIRN0.z) + 0.62, CAIRN0.z, c0 * pulse * 0.8, 170);
  glow(1, -2.6, hgt(-2.6, 1.6) + 0.72, 1.6, c1 * pulse * 0.8, 180);
  humTo(Math.max(c0, c1) * 0.05 * (G.started && !G.ended ? 1 : 0));
  /* the mark on the ring stone shows only at the edge of the eye */
  tq.set(MARK.x - camera.position.x, 0.2 - camera.position.y, MARK.z - camera.position.z); const md = tq.length(); tq.normalize();
  const facing = tq.dot(fwd), away = sm(0.985, 0.9, facing) * sm(0.2, 0.5, facing) * sm(16, 7, md);
  G.markA = (G.markA || 0) + (away - (G.markA || 0)) * Math.min(1, dt * 2.5);
  glow(2, MARK.x, 0.3, MARK.z, G.markA * 0.9, 120);
  /* the light on the hill, small and steady; once my fire is going, something over there answers it */
  const hx = camera.position.x + HILL.ox, hz = camera.position.z + HILL.oz;
  glow(3, hx, HILL.y, hz, G.started ? 0.85 : 0.5, -9);
  const ans = G.lit ? sm(G.litAt + 7, G.litAt + 12, t) : 0;
  glow(4, hx + 9, HILL.y - 0.6, hz + 2, ans * (RM ? 0.8 : 0.6 + 0.25 * Math.sin(t * 9) + 0.15 * Math.sin(t * 23)), -7);
  /* a shimmer on whatever usable thing the eye rests on, and a glint on a thing just used */
  let bk = null, bd = 0.16;
  if (G.started && !G.sitting) for (const k in T) {
    if (k == 'cairn' || T[k].far || (k == 'lock' && G.gateOpen) || (k == 'matches' && !matchbox.visible)) continue;
    const tp = T[k].p; tq.set(tp[0] - camera.position.x, tp[1] + hgt(tp[0], tp[2]) - camera.position.y, tp[2] - camera.position.z); const dd = tq.length(); if (dd > 12) continue;
    const off = 1 - tq.normalize().dot(fwd); if (off < bd * 0.2) { bd = off / 0.2; bk = k; }
  }
  if (G.glint) { G.glint.t += dt; if (G.glint.t > 0.6) G.glint = null; }
  const gk = G.glint ? G.glint.k : bk;
  G.shA = (G.shA || 0) + ((gk ? 1 : 0) - (G.shA || 0)) * Math.min(1, dt * 5); if (gk) G.shK = gk;
  if (G.shK && !T[G.shK].far) { const tp = T[G.shK].p, tw = RM ? 0.6 : 0.5 + 0.5 * Math.sin(t * 6); glow(5, tp[0], tp[1] + hgt(tp[0], tp[2]) + 0.05, tp[2], G.shA * (G.glint ? 1.2 * (1 - G.glint.t / 0.6) : 0.28 + 0.22 * tw), G.glint ? 210 : 110); }
  glow(6, -1.47 + 0.05, 2.08, 0.16, 0.25 + 0.2 * Math.sin(t * 2.1), 36);
  const ga = glows.geometry.attributes; ga.position.needsUpdate = ga.aA.needsUpdate = ga.aSz.needsUpdate = true;
  /* wobble, and what the hands just took settling into them */
  for (let i = wobs.length - 1; i >= 0; i--) { const w = wobs[i]; w.t += dt; w.o.rotation.z = w.z + Math.sin(w.t * 22) * 0.28 * Math.exp(-w.t * 5); if (w.t > 1.2) { w.o.rotation.z = w.z; wobs.splice(i, 1); } }
  feather.rotation.x = 0.25 + Math.sin(t * 1.9) * 0.07 * U.uWind.value;
  stepPuffs(dt);
}

/* ------------------------------------------------------------------ camera: behind and a little above */
const cam = { yaw: 0, pitch: 0.2, lp: -0.03, dist: 6.6, auto: 0, intro: 0, pos: new THREE.Vector3(), look: new THREE.Vector3() };
let view = QS.get('view') == 'tp' ? 'tp' : 'fp';     /* first person by default; third person is one button away */
function setView(v) { view = v; U.uFP.value = v == 'fp' ? 1 : 0; who.visible = v == 'tp'; cam.started = false; $('view').classList.toggle('tp', v == 'tp'); resize(); }
let portrait = true, pxScale = 1;
function resize() {
  const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, QL[qLevel].dpr);
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
  portrait = h > w; camera.aspect = w / h; camera.fov = view == 'fp' ? (portrait ? 72 : 60) : (portrait ? 62 : 50); camera.updateProjectionMatrix();
  HV.hh = Math.tan(camera.fov * Math.PI / 360) * HV.d; HV.hw = HV.hh * camera.aspect; HV.s = clamp(HV.hw * 5.2, 0.7, 1.25);
  pxScale = h * dpr / 900;
  scene.userData.stars.material.uniforms.uPx.value = Math.max(1, dpr);
  glows.material.uniforms.uPx.value = pxScale; puffs.material.uniforms.uPx.value = pxScale;
  sparks.material.uniforms.uPx.value = pxScale * 1.3; motes.material.uniforms.uPx.value = pxScale * 4.2;
}
function applyQuality() {
  const q = QL[qLevel]; grassNear.geometry.instanceCount = q.near; grassFar.geometry.instanceCount = q.far; flowers.geometry.instanceCount = q.flow;
  motes.geometry.setDrawRange(0, q.motes); mists.forEach(m => m.visible = q.mist); resize();
}
addEventListener('resize', resize);
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
function moveCamera(dt, t) {
  cam.auto -= dt;
  if (view == 'fp') return eyeCamera(dt, t);
  if (G.sitting) { let d = (P.h + Math.PI + 0.3) - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); cam.sitT = (cam.sitT || 0) + dt; cam.yaw += cam.sitT < 5 ? d * Math.min(1, dt * 1.2) : dt * (RM ? 0 : 0.03); }
  else if (P.moving && cam.auto <= 0 && !(keys.KeyS || keys.ArrowDown)) { let d = (P.h + Math.PI) - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); cam.yaw += d * Math.min(1, dt * 0.9); }
  cam.idle = P.moving ? 0 : (cam.idle || 0) + dt;
  const cs = STEPS[G.step];
  if (cs && G.started && !G.sitting && cam.auto <= 0 && cam.idle > 0.9 && cam.intro >= 1) {
    const tg = T[cs.t], dx = P.x - tg.p[0], dz = P.z - tg.p[2];
    if (Math.hypot(dx, dz) > 1.2) { let d = Math.atan2(dx, dz) - cam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const lim = portrait ? 0.16 : 0.3; if (Math.abs(d) > lim) cam.yaw += (d - Math.sign(d) * lim) * Math.min(1, dt * 1.6); }
  }
  const intro = 1 - sm(0, 1, cam.intro), sit = P.sit;
  const D = (portrait ? 7.2 : 6.4) + intro * 7 + sit * 1.2, pitch = cam.pitch + intro * 0.22 - sit * 0.04;
  const py = hgt(P.x, P.z);
  tmpV.set(P.x + Math.sin(cam.yaw) * Math.cos(pitch) * D, py + 1.5 + Math.sin(pitch) * D, P.z + Math.cos(cam.yaw) * Math.cos(pitch) * D);
  for (let i = 0, d = D; i < 6; i++) {            /* never inside a tree or the house: come in closer instead */
    let hit = false; for (const b of blockers) if ((tmpV.x - b[0]) ** 2 + (tmpV.y - b[1]) ** 2 + (tmpV.z - b[2]) ** 2 < b[3] * b[3]) { hit = true; break; }
    if (!hit) break; d *= 0.76;
    tmpV.set(P.x + Math.sin(cam.yaw) * Math.cos(pitch) * d, py + 1.5 + Math.sin(pitch) * d, P.z + Math.cos(cam.yaw) * Math.cos(pitch) * d);
  }
  tmpV.y = Math.max(tmpV.y, hgt(tmpV.x, tmpV.z) + 0.7);
  if (Math.abs(tmpV.x) < 2.6) tmpV.y = Math.min(tmpV.y, lerp(2.2, 9, sm(0.5, 2.6, Math.abs(tmpV.z))));   /* duck under the beam over the gate */
  const bob = RM ? 0 : Math.abs(Math.cos(P.ph)) * 0.028 * clamp(P.speed / 2.6, 0, 1);
  tmpV.y += bob;
  const k = cam.started ? Math.min(1, dt * 6) : 1; cam.started = true;
  cam.pos.lerp(tmpV, k); camera.position.copy(cam.pos);
  tmpV2.set(P.x, py + (portrait ? 2.55 : 2.0) - sit * 0.3 + intro * 1.2, P.z);
  cam.look.lerp(tmpV2, k); camera.lookAt(cam.look);
}

/* first person: the eye at head height, a very gentle bob, and a look that eases toward where I walk and what I need */
function eyeCamera(dt, t) {
  const wrap = d => Math.atan2(Math.sin(d), Math.cos(d)), free = cam.auto <= 0, py = hgt(P.x, P.z), sit = P.sit;
  cam.idle = P.moving ? 0 : (cam.idle || 0) + dt;
  const eyeY = py + 1.62 - sit * 0.62;
  if (G.sitting) {
    cam.sitT = (cam.sitT || 0) + dt; const sway = RM ? 0 : Math.sin(cam.sitT * 0.25) * 0.12;
    cam.yaw += wrap(P.h + Math.PI + sway - (G.lookHill ? 0.24 : 0) - cam.yaw) * Math.min(1, dt * (G.lookHill ? 0.5 : 1.3)); cam.lp += (0.1 - cam.lp) * Math.min(1, dt * 1.0);
  } else if (free && walk.pts.length && P.moving) {
    cam.yaw += wrap(P.h + Math.PI - cam.yaw) * Math.min(1, dt * 2.6); cam.lp += (-0.05 - cam.lp) * Math.min(1, dt * 1.5);
  } else if (free && cam.idle > 0.3 && G.started && cam.intro >= 1) {
    const cs = STEPS[G.step];
    if (cs) {
      const tg = G.lit && G.t < G.litAt + 7 ? T.ring : T[cs.t], dx = P.x - tg.p[0], dz = P.z - tg.p[2], dd = Math.hypot(dx, dz);
      if (dd > 0.5) {
        const d = wrap(Math.atan2(dx, dz) - cam.yaw), lim = dd > 5 ? (portrait ? 0.12 : 0.25) : 0.03; if (Math.abs(d) > lim) cam.yaw += (d - Math.sign(d) * lim) * Math.min(1, dt * 2.2);
        const want = clamp(Math.atan2(tg.p[1] + hgt(tg.p[0], tg.p[2]) + (tg.flat ? 1.0 : 0.15) - eyeY, dd), -0.8, 0.3), dp = want - cam.lp, pl = dd > 5 ? 0.14 : 0.03;
        if (Math.abs(dp) > pl) cam.lp += (dp - Math.sign(dp) * pl) * Math.min(1, dt * 2.2);
      }
    }
  }
  const w = clamp(P.speed / 2.6, 0, 1), bob = RM ? 0 : Math.sin(P.ph * 2) * 0.022 * w, intro = 1 - sm(0, 1, cam.intro);
  tmpV.set(P.x, eyeY + bob, P.z);
  const k = cam.started ? Math.min(1, dt * 12) : 1; cam.started = true;
  cam.pos.lerp(tmpV, k); camera.position.copy(cam.pos);
  camera.rotation.set(cam.lp + intro * 0.5, cam.yaw, RM ? 0 : Math.sin(P.ph) * 0.004 * w, 'YXZ');
}

/* ------------------------------------------------------------------ touch, mouse, keys */
const ptr = { id: null, x: 0, y: 0, sx: 0, sy: 0, t: 0, drag: false };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function screenOf(p, out) { tmpV.set(p[0], p[1] + hgt(p[0], p[2]) * 1, p[2]).project(camera); out.x = (tmpV.x * 0.5 + 0.5) * innerWidth; out.y = (-tmpV.y * 0.5 + 0.5) * innerHeight; out.z = tmpV.z; return out; }
const so = { x: 0, y: 0, z: 0 };
function thingAt(x, y) {
  const cur = STEPS[G.step]; let best = null, bd = 1e9;
  for (const k in T) {
    if (k == 'cairn') continue;
    if ((k == 'lock') && G.gateOpen) continue; if (k == 'matches' && !matchbox.visible) continue;
    const t = T[k]; screenOf(t.p, so); if (so.z > 1) continue;
    const dist = Math.hypot(camera.position.x - t.p[0], camera.position.z - t.p[2]);
    const isCur = cur && cur.t == k, rad = Math.max(isCur ? 44 : 30, (t.r * (isCur ? 0.62 : 0.4)) / dist * innerHeight / (2 * Math.tan(camera.fov * Math.PI / 360)));
    const d = Math.hypot(so.x - x, so.y - y) / rad; if (d < 1 && d - (isCur ? 0.5 : 0) < bd) { bd = d - (isCur ? 0.5 : 0); best = k; }
  }
  return best;
}
function tap(x, y) {
  if (!G.started || G.ended || G.sitting) return;
  const k = thingAt(x, y); bloom(x, y, !!k); if (k) { buzz(6); useThing(k); return; }
  ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const o = ray.ray.origin, d = ray.ray.direction; if (d.y > -0.02) return;
  let tt = -o.y / d.y; for (let i = 0; i < 3; i++) { const hx = o.x + d.x * tt, hz = o.z + d.z * tt; tt = (hgt(hx, hz) - o.y) / d.y; }
  if (tt > (view == 'fp' ? 34 : 60)) tt = view == 'fp' ? 34 : 60; const hx = o.x + d.x * tt, hz = o.z + d.z * tt;
  goTo(hx, hz); const e = walk.pts[walk.pts.length - 1]; showMark(e[0], e[1]);
}
function showMark(x, z, soft) { mark.visible = true; mark.position.set(x, hgt(x, z) + 0.06, z); mark.userData.t = 0; mark.userData.soft = soft; }
/* desktop: the mouse is the eye. Moving it turns the view, with no button held. A click locks the pointer where the browser allows
   it, and then a click uses whatever sits under the small dot in the middle. Without a lock, the view still follows the mouse and
   keeps turning while the cursor rests near a side edge. */
const MOUSELOOK = !COARSE;
const dot = document.createElement('div');
dot.style.cssText = 'position:fixed;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#FBF4E2;box-shadow:0 0 0 1.5px rgba(58,40,23,.55),0 0 8px rgba(255,213,138,.7);pointer-events:none;z-index:5;opacity:0;transition:opacity .3s';
document.body.appendChild(dot);
const locked = () => document.pointerLockElement === canvas;
document.addEventListener('pointerlockchange', () => { dot.style.opacity = locked() ? '1' : '0'; canvas.style.cursor = locked() ? 'none' : ''; });
function lookBy(dx, dy, s) {
  if (!G.started || G.sitting || G.ended) return;
  if (view == 'fp') { cam.yaw -= dx * 0.0026 * s; cam.lp = clamp(cam.lp - dy * 0.0022 * s, -1.05, 0.85); cam.auto = 5; }
  else { cam.yaw -= dx * 0.003 * s; cam.pitch = clamp(cam.pitch + dy * 0.002 * s, 0.04, 0.75); cam.auto = 7; }
}
const edge = { x: -1, y: -1 };
if (MOUSELOOK) {
  canvas.addEventListener('mousemove', e => {
    edge.x = e.clientX; edge.y = e.clientY;
    if (ptr.drag) return;
    const mx = e.movementX || 0, my = e.movementY || 0;
    if (Math.abs(mx) > 90 || Math.abs(my) > 90 || edge.fresh) { edge.fresh = false; return; } /* a jump as the cursor enters, not a look */
    if (locked()) lookBy(mx, my, 1);
    else if (e.buttons === 0) { lookBy(mx, 0, 0.8); lookBy(0, my, 0.35); }
  });
  canvas.addEventListener('mouseleave', () => { edge.x = -1; edge.fresh = true; });
  canvas.addEventListener('mouseenter', () => { edge.fresh = true; });
  /* the view keeps turning while the free cursor rests near a side edge */
  (function edgeTurn() {
    requestAnimationFrame(edgeTurn);
    if (locked() || edge.x < 0 || ptr.id != null) return;
    const m = innerWidth * 0.08; let s = 0;
    if (edge.x < m) s = -(1 - edge.x / m); else if (edge.x > innerWidth - m) s = 1 - (innerWidth - edge.x) / m;
    if (s) lookBy(s * 9, 0, 1);
  })();
}
canvas.addEventListener('pointerdown', e => {
  if (MOUSELOOK && e.pointerType == 'mouse' && G.started && !G.ended) {
    if (locked()) { e.preventDefault(); tap(innerWidth / 2, innerHeight / 2); return; }
    try { const r = canvas.requestPointerLock && canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (_) {}
  }
  if (ptr.id != null) return; ptr.id = e.pointerId; ptr.x = ptr.sx = e.clientX; ptr.y = ptr.sy = e.clientY; ptr.t = performance.now(); ptr.drag = false; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} });
canvas.addEventListener('pointermove', e => {
  if (e.pointerId != ptr.id) return;
  if (!ptr.drag && Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 12) ptr.drag = true;
  if (ptr.drag && G.started && !G.sitting) {
    const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
    if (view == 'fp') { cam.yaw -= dx * 0.0052; cam.lp = clamp(cam.lp - dy * 0.0042, -1.05, 0.85); cam.auto = 5; }
    else { cam.yaw -= dx * 0.0062; cam.pitch = clamp(cam.pitch + dy * 0.004, 0.04, 0.75); cam.auto = 7; }
  }
  ptr.x = e.clientX; ptr.y = e.clientY;
});
const pup = e => { if (e.pointerId != ptr.id) return; ptr.id = null; if (!ptr.drag && e.type == 'pointerup' && performance.now() - ptr.t < 600) tap(e.clientX, e.clientY); };
$('label').addEventListener('click', e => bloom(e.clientX, e.clientY, true));
canvas.addEventListener('pointerup', pup); canvas.addEventListener('pointercancel', pup);
canvas.addEventListener('contextmenu', e => e.preventDefault());
$('view').onclick = e => { e.stopPropagation(); setView(view == 'fp' ? 'tp' : 'fp'); };
addEventListener('keydown', e => { if (e.code == 'KeyV' && G.started && !e.repeat) setView(view == 'fp' ? 'tp' : 'fp'); if (e.code == 'Enter' || e.code == 'Space') { if (!G.started) return begin(); const c = STEPS[G.step]; if (c && !c.near) useThing(c.t); } keys[e.code] = true; });
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

/* ------------------------------------------------------------------ begin */
function begin() {
  if (G.started) return; G.started = true;
  soundStart(); loop('loop_wind_1', 0.3); loop('loop_crickets_1', 0.13);
  $('title').classList.add('gone'); $('mute').style.display = 'block'; $('view').style.display = 'block';
  setTimeout(() => { goStep(0); }, G.instant ? 0 : 1800);
  G.birdAt = G.t + 5;
}
$('title').addEventListener('click', begin);
if (COARSE) $('how').innerHTML = 'Tap the ground to walk. Drag to look around.<br>Tap a glowing thing to use it.'; else { $('how').innerHTML = 'Move the mouse to look around. W A S D or the arrow keys to walk.<br>Click a glowing thing to use it. Esc frees the mouse. V changes the view.'; $('go').textContent = 'Click to begin'; }
/* paper grain */
{ const c = document.createElement('canvas'); c.width = c.height = 110; const x = c.getContext('2d'), d = x.createImageData(110, 110); for (let i = 0; i < d.data.length; i += 4) { const v = 120 + Math.random() * 135; d.data[i] = v; d.data[i + 1] = v * 0.94; d.data[i + 2] = v * 0.82; d.data[i + 3] = Math.random() * 255; } x.putImageData(d, 0, 0); $('grain').style.backgroundImage = 'url(' + c.toDataURL() + ')'; }

/* ------------------------------------------------------------------ the frame */
const tc = new THREE.Color();
const mood = (k, w) => tc.copy(MOOD[k][0]).lerp(MOOD[k][1], w);
let last = performance.now(), fAcc = 0, fN = 0, slow = 0, fps = 60;
const lab = { x: 0, y: 0 };
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, 0.1); G.t += dt; const t = G.t; U.uTime.value = t;
  /* quality steps down if the frame rate stays low */
  if (raw < 0.5) { fAcc += raw; fN++; }
  if (fAcc > 1.5) { fps = fN / fAcc; fAcc = 0; fN = 0; if (QPIN < 0 && G.started && fps < 45 && qLevel > 0) { if (++slow >= 2) { qLevel--; slow = 0; applyQuality(); } } else slow = 0; }

  if (G.started) { cam.intro = Math.min(1, cam.intro + dt / (RM ? 0.6 : 3.2)); moveWalker(dt); }
  /* arriving somewhere is enough for some steps */
  const cur = STEPS[G.step];
  if (cur && cur.near && Math.hypot(P.x - T[cur.t].p[0], P.z - T[cur.t].p[2]) < cur.near) doStep();
  poseWalker(dt, t); moveCamera(dt, t); poseHands(dt, t); wonders(dt, t);
  U.uHead.value.set(Math.sin(P.h), Math.cos(P.h));
  U.uPlayer.value.set(P.x, 0, P.z);

  /* the fire, and the dusk warming toward honey */
  if (G.lit && t > G.litAt) { const a = t - G.litAt; if (!G.fireSnd) { G.fireSnd = true; loop('loop_fire_1', 0.4); const ws = $('wash'); ws.classList.remove('go'); void ws.offsetWidth; ws.classList.add('go'); buzz([18, 60, 30]); puff(FX, 0.6, FZ, 'spark', 12); } G.fireGrow = sm(0, 4.5, a) * 0.85 + 0.15 * sm(0, 0.5, a); G.warmTo = 1; if (STEPS[G.step] && STEPS[G.step].id == 'sit' && a < 1) $('label').classList.remove('on'); }
  const grow = G.fireGrow || 0, flick = RM ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7 + 1.3) + 0.04 * Math.sin(t * 5.1);
  U.uWarm.value += (G.warmTo - U.uWarm.value) * Math.min(1, dt * 0.16); const w = U.uWarm.value;
  U.uFire.value = grow * flick * 1.15;
  flame.visible = halo.visible = sparks.visible = grow > 0.001;
  flame.material.uniforms.uT.value = RM ? t * 0.35 : t; flame.material.uniforms.uGrow.value = grow;
  flame.rotation.y = halo.rotation.y = Math.atan2(camera.position.x - FX, camera.position.z - FZ);
  halo.material.uniforms.uA.value = grow * flick * 0.5; sparks.material.uniforms.uGrow.value = grow;
  U.uShadow.value.copy(mood('shadow', w)); U.uLight.value.copy(mood('light', w)); U.uFogCol.value.copy(mood('fog', w)); U.uGlowCol.value.copy(mood('glow', w));
  const su = sky.material.uniforms; su.uTop.value.copy(mood('skyTop', w)); su.uMid.value.copy(mood('skyMid', w)); su.uLow.value.copy(mood('skyLow', w));
  ridges.forEach(r => r.material.uniforms.uCol.value.copy(mood(r.userData.mood, w)));
  clouds.children[0].material.uniforms.uCol.value.copy(mood('cloud', w)); clouds.rotation.y = t * 0.0018 * U.uWind.value;

  /* grass and motes follow the view */
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw);
  grassNear.material.uniforms.uCenter.value.set(P.x + fx * 3.5, P.z + fz * 3.5);
  grassFar.material.uniforms.uCenter.value.set(P.x + fx * 26, P.z + fz * 26);
  flowers.material.uniforms.uCenter.value.set(P.x + fx * 13, P.z + fz * 13);
  motes.material.uniforms.uCenter.value.set(P.x + fx * 9, P.z + fz * 9);

  /* small movements: the gate swinging, the bucket turned over, the padlock lifted */
  if (anim.gate) { anim.gate = Math.min(1, anim.gate + dt / 5.6); const g = clamp((anim.gate - 0.22) / 0.78, 0, 1), a = 1 - Math.pow(1 - g, 3);   /* a slow swing that settles, and the grass bows to it */
    gate.rotation.y = 1.78 * a + (RM ? 0 : Math.sin(g * 14) * 0.05 * (1 - g) * sm(0.5, 0.8, g)); U.uBow.value = RM ? 0 : Math.sin(g * Math.PI) * sm(0, 0.15, g); if (anim.gate >= 1) { anim.gate = 0; U.uBow.value = 0; } }
  if (anim.bucket) { anim.bucket = Math.min(1, anim.bucket + dt / 1.4); const a = anim.bucket; bucket.rotation.x = Math.PI * sm(0.35, 1, a); bucket.position.y = 1.36 + Math.sin(sm(0, 0.5, a) * Math.PI) * 0.12; bucket.position.z = 0.27 + Math.sin(a * Math.PI) * 0.12; }
  if (anim.lock) { anim.lock += dt / 0.9; const a = Math.min(1, anim.lock); padlock.rotation.z = Math.sin(a * Math.PI) * 0.8; padlock.position.y = 0.9 + Math.sin(a * Math.PI) * 0.06; if (a >= 1) anim.lock = 0; }
  note.rotation.z = Math.sin(t * 1.4) * 0.03 * U.uWind.value;

  /* the guide ring and its few words */
  const showRing = cur && G.started && !G.ended && t - G.stepAt > 0.6 && !(cur.id == 'sit' && t < G.litAt + 5);
  ringMat.uniforms.uA.value += ((showRing ? 1 : 0) - ringMat.uniforms.uA.value) * Math.min(1, dt * 3);
  if (cur) {
    const tg = T[cur.t]; ring.position.set(tg.p[0], tg.p[1] + hgt(tg.p[0], tg.p[2]), tg.p[2]); ring.scale.setScalar(tg.r * (RM ? 1 : 1 + 0.045 * Math.sin(t * 2.2)));
    if (tg.flat) { ring.rotation.set(-Math.PI / 2, 0, 0); ring.position.y += 0.1; } else ring.quaternion.copy(camera.quaternion);
    screenOf([tg.p[0], tg.p[1] + (tg.flat ? (view == 'fp' ? 0.75 : 1.5) : tg.r * 0.62), tg.p[2]], so);
    const L = $('label'), seen = so.z < 1 && so.x > 20 && so.x < innerWidth - 20 && so.y > 96 && so.y < innerHeight * 0.74;
    L.classList.toggle('on', !!showRing);
    if (showRing) {
      let txt = cur.label;
      if (!seen) { tmpV.set(tg.p[0], tg.p[1], tg.p[2]).applyMatrix4(camera.matrixWorldInverse); txt = tmpV.x < 0 ? '\u2039 ' + cur.label : cur.label + ' \u203a'; }
      if (L.textContent != txt) L.textContent = txt;
      const wd = L.offsetWidth || 160;
      lab.x = seen ? clamp(so.x - wd / 2, 8, innerWidth - wd - 8) : (innerWidth - wd) / 2; lab.y = seen ? so.y - 46 : innerHeight * 0.2;
      L.style.transform = `translate(${lab.x.toFixed(1)}px,${lab.y.toFixed(1)}px)`;
    }
  }
  if (mark.visible) { mark.userData.t += dt; const a = 1 - mark.userData.t / 0.9; if (a <= 0 || mark.userData.soft) mark.visible = false; else { mark.material.uniforms.uA.value = a * 0.8; mark.scale.setScalar(0.5 + mark.userData.t * 0.9); } }

  /* a bird now and then, till the fire is going */
  if (G.started && t > (G.birdAt || 0) && !G.ended) { G.birdAt = t + 14 + Math.random() * 16; sfx(['bird_blackbird_1', 'bird_robin_2', 'bird_small_2'][Math.random() * 3 | 0], 0.11 * (1 - w * 0.6), 0.95 + Math.random() * 0.1); }

  renderer.render(scene, camera);
}
setView(view); applyQuality();
moveCamera(0, 0); poseWalker(0, 0);
requestAnimationFrame(t => { last = t; frame(t); requestAnimationFrame(() => $('title').classList.add('on')); });

/* a small window for the play test */
window.__w3d = {
  get step() { return G.step; }, get stepId() { return STEPS[G.step] ? STEPS[G.step].id : 'end'; }, get started() { return G.started; }, get ended() { return G.ended; },
  get view() { return view; }, get asked() { return (G.asked || []).slice(); }, thing(k) { const tp = T[k]; if (!tp) return null; screenOf(tp.p, so); return { x: so.x, y: so.y, front: so.z < 1 }; }, get holding() { return G.has; }, get lit() { return G.lit; }, get warm() { return U.uWarm.value; }, get fps() { return fps; }, get q() { return qLevel; }, get busy() { return J.busy; },
  get player() { return { x: P.x, z: P.z, moving: P.moving }; }, get walking() { return walk.pts.length > 0; },
  get info() { return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; },
  target() { const c = STEPS[G.step]; if (!c) return null; const tg = T[c.t]; screenOf(tg.p, so); return { x: so.x, y: so.y, front: so.z < 1, near: !!c.near, name: c.t }; },
  ground(x, z) { screenOf([x, 0, z], so); return { x: so.x, y: so.y, front: so.z < 1 }; },
  cam
};
