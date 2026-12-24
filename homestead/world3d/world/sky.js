/* sky: the brushed dome with its too-big moon, stars, three painted ridges, flat clouds, bands of mist, and the moods
   the light moves between (under the trees, the gold of the open ridge, dusk, the honey of a fire, night, first light). */
import { THREE, C, rnd, rr, RM } from '../core/base.js';
import { U, NOISE, scene, onResize, onQuality } from '../core/gfx.js';
import { hgt } from './land.js';

/* every mood names the same colours; setMood eases all of them at once */
const K = ['shadow', 'light', 'fog', 'glow', 'skyTop', 'skyMid', 'skyLow', 'cloud', 'far', 'mid', 'near'];
export const MOODS = {
  woods: { shadow: '#4f6274', light: '#fff0c4', fog: '#aebd96', glow: '#ffe9a8', skyTop: '#6f97c2', skyMid: '#b9d0cf', skyLow: '#f4e3ae', cloud: '#fff4dc', far: '#8fa3b8', mid: '#7f9a8c', near: '#6f8f5c', star: 0, fogK: 0.017, sun: [-0.7, 0.5, -0.6] },
  ridge: { shadow: '#6a6494', light: '#ffe6b6', fog: '#d6b89c', glow: '#ffc078', skyTop: '#5674ae', skyMid: '#c4a8b4', skyLow: '#ffc98a', cloud: '#ffdcb4', far: '#9a8fb0', mid: '#7f8a94', near: '#6f8a5c', star: 0, fogK: 0.0082, sun: [-0.85, 0.26, -0.45] },
  dusk:  { shadow: '#5a5f9c', light: '#ffd9b4', fog: '#9a8fb6', glow: '#f5a96c', skyTop: '#262c58', skyMid: '#75659a', skyLow: '#f0a070', cloud: '#c79aa6', far: '#7d76a8', mid: '#5f6d8c', near: '#4f6a56', star: 0.7, fogK: 0.0095, sun: [-0.85, 0.16, -0.45] },
  ember: { shadow: '#96586a', light: '#ffe2a4', fog: '#d79f78', glow: '#ffd58a', skyTop: '#46355c', skyMid: '#b96f72', skyLow: '#ffcb80', cloud: '#f0b890', far: '#a8788c', mid: '#8b7468', near: '#7a7a4c', star: 0.8, fogK: 0.0095, sun: [-0.85, 0.14, -0.45] },
  night: { shadow: '#353b70', light: '#99a2d6', fog: '#343a66', glow: '#6c6fa6', skyTop: '#0d1029', skyMid: '#1e2450', skyLow: '#454778', cloud: '#3c4170', far: '#2c305c', mid: '#262b52', near: '#222a48', star: 1.5, fogK: 0.011, sun: [0.25, 0.4, -1] },
  /* the day moods of the later zones (BUILD.md 2.5): the water, the west slope, the beds, the yard, the bald crown */
  stream: { shadow: '#4f6a7c', light: '#fff2cc', fog: '#b7cdbf', glow: '#fff0b8', skyTop: '#6a98c4', skyMid: '#bcd6d2', skyLow: '#f6e8b8', cloud: '#fff6e0', far: '#8fa6b8', mid: '#7f9c90', near: '#6f9060', star: 0, fogK: 0.0125, sun: [-0.6, 0.55, -0.5] },
  slope: { shadow: '#62688e', light: '#ffeab8', fog: '#cdbf9e', glow: '#ffcf88', skyTop: '#5c7eb4', skyMid: '#c0b4b8', skyLow: '#ffd494', cloud: '#ffe4bc', far: '#978fae', mid: '#7f8c92', near: '#6f8c5c', star: 0, fogK: 0.0088, sun: [-0.8, 0.34, -0.45] },
  terraces: { shadow: '#5d6e6a', light: '#fff0bc', fog: '#d2cf9c', glow: '#ffe08e', skyTop: '#6690c0', skyMid: '#c4d2bc', skyLow: '#f8e6a4', cloud: '#fff4d6', far: '#93a2a8', mid: '#84987c', near: '#768f52', star: 0, fogK: 0.0086, sun: [-0.5, 0.6, 0.5] },
  yard: { shadow: '#6e6472', light: '#ffe9b4', fog: '#dcc39a', glow: '#ffc980', skyTop: '#5e7eb2', skyMid: '#cbb7ae', skyLow: '#ffd592', cloud: '#ffe6c0', far: '#9d92a8', mid: '#88897c', near: '#7a8a56', star: 0, fogK: 0.0084, sun: [-0.7, 0.4, 0.3] },
  meadow: { shadow: '#5f6c96', light: '#fff4d2', fog: '#c9d2d0', glow: '#ffe2a2', skyTop: '#4f7cc0', skyMid: '#a9c6da', skyLow: '#f2e6c0', cloud: '#ffffff', far: '#8b9cc0', mid: '#7f94a0', near: '#72905e', star: 0, fogK: 0.0058, sun: [-0.6, 0.5, -0.3] },
  /* rooms: a cold cave by one lamp, a round house by its hearth. Neither is ever black */
  cave: { shadow: '#3b4660', light: '#c8cfdc', fog: '#2c3446', glow: '#ffd58a', skyTop: '#1a2030', skyMid: '#222a3c', skyLow: '#2c3446', cloud: '#2c3446', far: '#222a3c', mid: '#222a3c', near: '#222a3c', star: 0, fogK: 0.03, sun: [0.3, 0.7, 0.5] },
  house: { shadow: '#5c4648', light: '#f2ddb4', fog: '#4a3a36', glow: '#ffd58a', skyTop: '#2a2028', skyMid: '#3a2c30', skyLow: '#4a3a36', cloud: '#4a3a36', far: '#3a2c30', mid: '#3a2c30', near: '#3a2c30', star: 0, fogK: 0.02, sun: [0.2, 0.8, 0.4] },
  dawn:  { shadow: '#9a7f86', light: '#fff0c8', fog: '#f1d6a6', glow: '#ffd58a', skyTop: '#86a6c4', skyMid: '#f3caa0', skyLow: '#ffe2a0', cloud: '#fbeccb', far: '#c9aa94', mid: '#a99c7a', near: '#8c9a5c', star: 0, fogK: 0.0072, sun: [0.9, 0.3, 0.2] }
};
for (const m in MOODS) { for (const k of K) MOODS[m][k] = C(MOODS[m][k]); MOODS[m].sun = new THREE.Vector3(...MOODS[m].sun).normalize(); }
export const sky = { name: 'woods', secs: 0.01, cur: {}, star: 0 };
for (const k of K) sky.cur[k] = MOODS.woods[k].clone();
export function setMood(name, secs = 6) { if (!MOODS[name]) return; sky.name = name; sky.secs = Math.max(0.01, secs); sky.ramp = secs > 0.5 ? 0 : 1; if (secs <= 0.02) updateSky(1e3, 0); }

const dome = new THREE.Mesh(new THREE.SphereGeometry(480, 32, 20), new THREE.ShaderMaterial({
  uniforms: { ...U, uTop: { value: C('#000') }, uMid: { value: C('#000') }, uLow: { value: C('#000') }, uMoon: { value: new THREE.Vector3(0.25, 0.4, -1).normalize() }, uMoonR: { value: 0.135 }, uMoonA: { value: 1 }, uHaze: { value: 0 } },
  side: THREE.BackSide, depthWrite: false, depthTest: false,
  vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`,
  fragmentShader: `varying vec3 vD;uniform vec3 uTop,uMid,uLow,uMoon,uSunDir,uGlowCol;uniform float uTime,uWarm,uMoonR,uMoonA,uHaze,uBreath;
${NOISE}
void main(){
  vec3 d=normalize(vD);
  /* brushed bands: the gradient is nudged by slow strokes and softly stepped */
  float h=d.y+.035*sin(d.x*7.+d.z*5.+1.)+.02*sin(d.x*19.-d.z*13.)+.03*(noise(d.xz*6.+d.y*9.)-.5);
  float hs=mix(h,floor(h*14.+.5)/14.,.55);
  vec3 c=mix(uLow,uMid,smoothstep(-.02,.26,hs));c=mix(c,uTop,smoothstep(.2,.72,hs));
  float sd=max(dot(normalize(d.xz),normalize(uSunDir.xz)),0.);
  c+=uGlowCol*pow(sd,6.)*(1.-smoothstep(0.,.42,d.y))*.55;
  /* at night a slow luminous river of haze across the sky, drifting, a little brighter on a still night */
  if(uHaze>0.){float b=dot(d,vec3(.42,.3,-.86));float band=exp(-b*b*5.);
    float hn=noise(d.xz*4.2+vec2(uTime*.006,0.))*.62+noise(d.xy*9.-vec2(0.,uTime*.004))*.38;
    c+=mix(vec3(.5,.46,.82),vec3(.95,.82,.9),hn)*band*smoothstep(.35,.85,hn+band*.3)*smoothstep(-.02,.3,d.y)*uHaze*(.42+.08*uBreath*sin(uTime*.23));}
  /* the moon, far too big, with soft seas */
  float a=acos(clamp(dot(d,uMoon),-1.,1.));float R=uMoonR;
  vec3 mx=normalize(cross(uMoon,vec3(0.,1.,0.)));vec3 my=cross(mx,uMoon);vec2 q=vec2(dot(d,mx),dot(d,my))/R;
  float sea=smoothstep(.45,.6,noise(q*1.7+3.))*.5+smoothstep(.5,.62,noise(q*3.6+9.))*.3;
  vec3 moon=mix(vec3(.99,.95,.86),vec3(.93,.78,.66),sea*.55);
  moon=mix(moon,uGlowCol*1.05,smoothstep(.3,1.1,length(q+vec2(.25,.2)))*.28);
  float disc=1.-smoothstep(R-.004,R+.004,a);
  c+=vec3(1.,.9,.72)*(exp(-a*5.5)*.3+exp(-a*16.)*.25)*uMoonA;
  c=mix(c,mix(c,moon,.1+.9*uMoonA),disc);
  gl_FragColor=vec4(c,1.);
}`
}));
dome.frustumCulled = false; dome.renderOrder = -10;
const DOME_R = 470;
export const moon = dome.material.uniforms;

const stars = (() => {
  const n = 260, p = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = rnd() * 6.283, e = rr(0.25, 1.45), r = 470; p[i * 3] = Math.cos(a) * Math.cos(e) * r; p[i * 3 + 1] = Math.sin(e) * r; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; s[i] = rnd(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const st = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uTime: U.uTime, uPx: { value: 1 }, uA: { value: 0.7 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aS;uniform float uTime,uPx,uA;varying float vA;void main(){vA=uA*(.35+.65*aS)*(.7+.3*sin(uTime*(.6+aS*2.)+aS*40.))*smoothstep(.15,.5,normalize(position).y);
      vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;gl_PointSize=(1.4+aS*2.2)*uPx;}`,
    fragmentShader: `varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.8)*vA*smoothstep(.5,.1,d),1.);}`
  }));
  st.frustumCulled = false; st.renderOrder = -9; return st;
})();

/* ---- a few bright stars that can be joined into lines, the way Oona reads the sky. STARS[i] is where star i stands:
   [east of north in radians, height above the horizon in radians]. starLine([i, j, ...]) pencils a line through them
   (a star may also be given as [bearing, height]); it draws itself over two seconds and returns { clear() }. */
export const STARS = [[0.15, 0.62], [0.5, 0.78], [0.86, 0.6], [1.2, 0.9], [-0.3, 0.5], [-0.7, 0.72], [-1.1, 0.55], [1.7, 0.5], [2.3, 0.7], [2.9, 0.45], [-1.8, 0.8], [-2.5, 0.6]];
const starDir = s => { const [a, e] = Array.isArray(s) ? s : STARS[s] || STARS[0]; return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); };
const bright = (() => {
  const p = new Float32Array(STARS.length * 3); STARS.forEach((s, i) => { const d = starDir(i).multiplyScalar(DOME_R); p[i * 3] = d.x; p[i * 3 + 1] = d.y; p[i * 3 + 2] = d.z; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uPx: { value: 1 }, uA: { value: 0 }, uTime: U.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uPx;void main(){vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;gl_PointSize=7.*uPx;}`,
    fragmentShader: `uniform float uA;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float a=smoothstep(.5,.0,d)*.5+smoothstep(.16,.04,d)+max(0.,1.-abs(q.x)*14.)*max(0.,1.-d*2.2)*.5+max(0.,1.-abs(q.y)*14.)*max(0.,1.-d*2.2)*.5;gl_FragColor=vec4(vec3(1.,.95,.84)*a*uA,1.);}` }));
  m.frustumCulled = false; m.renderOrder = -9; return m;
})();
const lineMat = new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 }, uK: { value: 0 } }, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide,
  vertexShader: `attribute float aT;varying float vT;varying vec2 vU;void main(){vT=aT;vU=uv;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`,
  fragmentShader: `varying float vT;varying vec2 vU;uniform float uA,uK;void main(){float e=1.-abs(vU.y-.5)*2.;float a=smoothstep(0.,.6,e)*step(vT,uK)*(.6+.4*sin(vT*90.))*uA;if(a<.02)discard;gl_FragColor=vec4(vec3(.93,.9,1.),a*.8);}` });
const lines = [];
export function starLine(list) {
  const pts = list.map(starDir), pos = [], aT = [], uv = [], idx = [], n = pts.length; if (n < 2) return { clear() {} };
  const W = 0.006, side = new THREE.Vector3(); let k = 0;
  for (let i = 0; i < n - 1; i++) for (let j = 0; j <= 6; j++) {
    const d = pts[i].clone().lerp(pts[i + 1], j / 6).normalize(); side.crossVectors(d, pts[i + 1].clone().sub(pts[i])).normalize().multiplyScalar(W);
    const a = d.clone().add(side).multiplyScalar(DOME_R - 4), b = d.clone().sub(side).multiplyScalar(DOME_R - 4), t = (i + j / 6) / (n - 1);
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z); aT.push(t, t); uv.push(t, 0, t, 1); if (j) idx.push(k - 2, k - 1, k, k, k - 1, k + 1); k += 2;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aT', new THREE.Float32BufferAttribute(aT, 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const mat = lineMat.clone(), m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = -8.8; outdoors.add(m);
  const L = { m, k: RM ? 1 : 0, gone: false, clear() { L.gone = true; } }; lines.push(L); return L;
}

/* opt-in looks for the far ridges (the scenes set them; 0 draws as before): k, air and sunlit crests; haze, how thick the
   air between me and them (more is closer, less is clearer and farther) */
export const SKYFX = { k: { value: 0 }, haze: { value: 1 } };
/* far mountain, middle hills, near hills: flat painted layers that go pastel with distance. All three in one draw: each
   vertex knows its ridge (aR), and the colours, haze and snow line come per ridge */
const RIDGE = { pos: [], aB: [], aR: [], idx: [], cols: [C('#000'), C('#000'), C('#000')], keys: [] };
function ridge(radius, base, hf, moodKey, haze, yoff, snow = 1e6) {
  const seg = 180, R = RIDGE, r = R.keys.length, o = R.pos.length / 3; R.keys.push([moodKey, haze, snow]);
  for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, x = Math.sin(a) * radius, z = -Math.cos(a) * radius, h = hf(a); R.pos.push(x, yoff, z, x, base + h, z); R.aB.push(1, 0); R.aR.push(r, r); }
  for (let i = 0; i < seg; i++) { const k = o + i * 2; R.idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
}
const peak = (a, a0, w, h) => { let d = Math.abs(a - a0); d = Math.min(d, Math.PI * 2 - d); return h * Math.pow(Math.max(0, 1 - d / w), 1.6); };
ridge(170, 2, a => 9 + 4 * Math.sin(a * 5 + 2.2) + 2.2 * Math.sin(a * 11 + 0.3) + 1.2 * Math.sin(a * 29), 'near', 0.2, -12);
ridge(300, 8, a => 20 + 9 * Math.sin(a * 4 + 0.6) + 5 * Math.sin(a * 9 + 1.7) + 2.5 * Math.sin(a * 23), 'mid', 0.34, -20);
ridge(430, 18, a => 26 + 12 * Math.sin(a * 3 + 1) + 7 * Math.sin(a * 7 + 2) + 4 * Math.sin(a * 17) + peak(a, 6.14, 0.42, 150) + peak(a, 0.36, 0.2, 46) + peak(a, 5.7, 0.26, 60) + 3 * Math.sin(a * 41), 'far', 0.5, -20, 118);
const ridges = [(() => {
  const R = RIDGE, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(R.pos, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(R.aB, 1));
  g.setAttribute('aR', new THREE.Float32BufferAttribute(R.aR, 1)); g.setIndex(R.idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uCols: { value: R.cols }, uFogCol: U.uFogCol, uGlowCol: U.uGlowCol, uSunDir: U.uSunDir, uHazes: { value: new THREE.Vector3(...R.keys.map(k => k[1])) }, uSnows: { value: new THREE.Vector3(...R.keys.map(k => k[2])) }, uVista: SKYFX.k, uHazeK: SKYFX.haze }, side: THREE.DoubleSide,
    vertexShader: `attribute float aB,aR;uniform vec3 uCols[3];uniform vec3 uHazes,uSnows;varying float vB;varying vec3 vP;varying vec3 vCol;varying vec2 vHS;
      void main(){vB=aB;vP=position;int r=int(aR+.5);vCol=r==0?uCols[0]:r==1?uCols[1]:uCols[2];vHS=r==0?vec2(uHazes.x,uSnows.x):r==1?vec2(uHazes.y,uSnows.y):vec2(uHazes.z,uSnows.z);
      gl_Position=projectionMatrix*viewMatrix*vec4(position.x+cameraPosition.x,position.y,position.z+cameraPosition.z,1.);}`,
    fragmentShader: `varying float vB;varying vec3 vP;varying vec3 vCol;varying vec2 vHS;uniform vec3 uFogCol,uGlowCol,uSunDir;
      uniform float uVista,uHazeK;
      void main(){float uHaze=vHS.x,uSnow=vHS.y;vec3 uCol=vCol;float g=pow(max(dot(normalize(vP.xz),normalize(uSunDir.xz)),0.),3.);vec3 f=mix(uFogCol,uGlowCol,g*.6);
      float b=smoothstep(0.,1.,vB);float a=atan(vP.x,-vP.z);float sn=step(uSnow+9.*sin(a*31.)+6.*sin(a*67.+1.)+14.*abs(sin(a*13.)),vP.y);
      vec3 base=mix(uCol,mix(uGlowCol,vec3(1.,.93,.86),.55),sn*.5);float lit=smoothstep(-.02,.02,sin(a*9.+vP.y*.035))*.07;base+=lit*uGlowCol;
      float hz=uHaze;
      /* opt-in (the scenes; 0 everywhere else): air between me and each ridge turns it bluer, the crests catch the sun,
         and the haze lies thick and bright along the foot of every ridge */
      if(uVista>0.){vec3 air=mix(f,vec3(.56,.68,.9)*max(dot(f,vec3(.33)),.12)*1.5,.3);base=mix(base,mix(base,air,.5),uHaze*uVista);
        float cr=1.-smoothstep(0.,.05,vB);base+=uGlowCol*cr*(.05+.28*g)*uVista;hz=uHaze*uHazeK;b=pow(b,mix(1.,.6,uVista));}
      vec3 c=mix(base,f,hz+(1.-hz)*b*b*.9);gl_FragColor=vec4(c,1.);}`
  }));
  m.frustumCulled = false; m.renderOrder = -6; return m;
})()];

/* clouds: flat round shapes in drifting clumps */
const clouds = new THREE.Group();
{
  const pos = [], shade = [], add = (cx, cy, cz, r, s) => {
    const seg = 14, ax = new THREE.Vector3(-cz, 0, cx).normalize();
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
  m.frustumCulled = false; m.renderOrder = -8.5; clouds.add(m);
}
/* layered mist that turns the far shapes pastel */
const mists = [];
export function buildMist() {
  /* the mist lies in the valley, in long bands seen from the ridge: three bands, one draw */
  const pos = [], uv = [], ak = [], idx = [];
  [[-58, 260, 8, 0.3, 0], [-92, 380, 13, 0.42, 1], [-140, 520, 20, 0.5, 2]].reverse().forEach(([x, w, h, a, i]) => {      /* far first: seen from the ridge they lie back to front */
    const g = new THREE.PlaneGeometry(w, h).translate(0, h / 2 - 0.6, 0).rotateY(Math.PI / 2).translate(x, hgt(x, -20) - 0.5, -20);
    const P = g.attributes.position, T = g.attributes.uv, o = pos.length / 3;
    for (let k = 0; k < P.count; k++) { pos.push(P.getX(k), P.getY(k), P.getZ(k)); uv.push(T.getX(k), T.getY(k)); ak.push(a, i * 3.1); }
    for (let k = 0; k < g.index.count; k++) idx.push(o + g.index.getX(k)); g.dispose();
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aK', new THREE.Float32BufferAttribute(ak, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uFogCol: U.uFogCol, uGlowCol: U.uGlowCol, uTime: U.uTime }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec2 aK;varying vec2 vU;varying vec2 vK;void main(){vU=uv;vK=aK;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 vU;varying vec2 vK;uniform vec3 uFogCol,uGlowCol;uniform float uTime;void main(){float uA=vK.x,uK=vK.y;
      float w=.5+.5*sin(vU.x*9.+uK+uTime*.05)*sin(vU.x*23.-uTime*.03+uK*2.);
      float a=smoothstep(1.,.0,vU.y+w*.35)*smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x)*smoothstep(0.,.08,vU.y);
      gl_FragColor=vec4(mix(uFogCol,uGlowCol,.25)*1.06,a*uA);}`
  }));
  m.renderOrder = 3; outdoors.add(m); mists.push(m);
}
/* everything that is only there under the open sky hangs on this one group, so a room can switch it all off at once */
export const outdoors = new THREE.Group(); scene.add(outdoors);
outdoors.add(dome, stars, bright, ...ridges, clouds);
onResize(q => { stars.material.uniforms.uPx.value = Math.max(1, q.dpr); bright.material.uniforms.uPx.value = Math.max(1, q.dpr); });
onQuality(q => mists.forEach(m => m.visible = q.mist));

const tc = new THREE.Color();
export function updateSky(dt, t) {
  /* a change of light eases in as well as out: the first part of a fade starts slow, so dusk and dawn never lurch */
  sky.ramp = Math.min(1, (sky.ramp == null ? 1 : sky.ramp) + dt / Math.max(0.2, sky.secs * 0.3)); const rk = sky.ramp * sky.ramp * (3 - 2 * sky.ramp);
  const m = MOODS[sky.name], k = (1 - Math.exp(-dt * 3 / sky.secs)) * rk, c = sky.cur;
  for (const key of K) c[key].lerp(m[key], k);
  sky.star += (m.star - sky.star) * k; U.uFogK.value += (m.fogK - U.uFogK.value) * k; U.uSunDir.value.lerp(m.sun, k).normalize();
  U.uShadow.value.copy(c.shadow); U.uLight.value.copy(c.light); U.uFogCol.value.copy(c.fog); U.uGlowCol.value.copy(c.glow);
  const su = dome.material.uniforms; su.uTop.value.copy(c.skyTop); su.uMid.value.copy(c.skyMid); su.uLow.value.copy(c.skyLow);
  su.uMoonA.value += ((m.star > 0.05 ? 1 : 0.12) - su.uMoonA.value) * k;
  stars.material.uniforms.uA.value = sky.star; bright.material.uniforms.uA.value = Math.min(1, sky.star) * (0.8 + 0.3 * U.uLift.value);
  for (let i = lines.length - 1; i >= 0; i--) { const L = lines[i], u = L.m.material.uniforms; L.k = Math.min(1, L.k + dt / 2); u.uK.value = L.k; u.uA.value += ((L.gone ? 0 : Math.min(1, sky.star)) - u.uA.value) * Math.min(1, dt * 2);
    if (L.gone && u.uA.value < 0.02) { outdoors.remove(L.m); L.m.geometry.dispose(); L.m.material.dispose(); lines.splice(i, 1); } }
  RIDGE.keys.forEach((k, i) => RIDGE.cols[i].copy(c[k[0]]));
  clouds.children[0].material.uniforms.uCol.value.copy(c.cloud); clouds.rotation.y = t * 0.0018 * U.uWind.value;
  su.uHaze.value = Math.max(0, Math.min(1, sky.star) - 0.4) * (1 + 0.5 * U.uCalm.value);
  su.uMoonR.value = 0.135 * (1 + 0.13 * U.uQuiet.value + 0.05 * U.uWarm.value);
}
