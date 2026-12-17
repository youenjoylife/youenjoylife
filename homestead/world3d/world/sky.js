/* sky: the brushed dome with its too-big moon, stars, three painted ridges, flat clouds, bands of mist, and the moods
   the light moves between (dusk, the honey of a fire, night, the first dawn, a dark room, a warm one). */
import { THREE, C, rnd, rr, RM } from '../core/base.js';
import { U, NOISE, scene, onResize, onQuality } from '../core/gfx.js';
import { hgt } from './land.js';

/* every mood names the same colours; setMood eases all of them at once */
const K = ['shadow', 'light', 'fog', 'glow', 'skyTop', 'skyMid', 'skyLow', 'cloud', 'far', 'mid', 'near'];
export const MOODS = {
  dusk:  { shadow: '#5a5f9c', light: '#ffd9b4', fog: '#9a8fb6', glow: '#f5a96c', skyTop: '#262c58', skyMid: '#75659a', skyLow: '#f0a070', cloud: '#c79aa6', far: '#7d76a8', mid: '#5f6d8c', near: '#4f6a56', star: 0.7, fogK: 0.0105, sun: [0.22, 0.3, -1] },
  ember: { shadow: '#96586a', light: '#ffe2a4', fog: '#d79f78', glow: '#ffd58a', skyTop: '#46355c', skyMid: '#b96f72', skyLow: '#ffcb80', cloud: '#f0b890', far: '#a8788c', mid: '#8b7468', near: '#7a7a4c', star: 0.8, fogK: 0.0105, sun: [0.22, 0.3, -1] },
  night: { shadow: '#2c315f', light: '#8e97cc', fog: '#343a66', glow: '#6c6fa6', skyTop: '#0d1029', skyMid: '#1e2450', skyLow: '#454778', cloud: '#3c4170', far: '#2c305c', mid: '#262b52', near: '#222a48', star: 1.5, fogK: 0.012, sun: [0.25, 0.4, -1] },
  dawn:  { shadow: '#9a7f86', light: '#fff0c8', fog: '#f1d6a6', glow: '#ffd58a', skyTop: '#86a6c4', skyMid: '#f3caa0', skyLow: '#ffe2a0', cloud: '#fbeccb', far: '#c9aa94', mid: '#a99c7a', near: '#8c9a5c', star: 0, fogK: 0.0125, sun: [0.9, 0.34, 0.35] },
  dark:  { shadow: '#06060a', light: '#15131c', fog: '#050508', glow: '#0a0910', skyTop: '#050508', skyMid: '#050508', skyLow: '#050508', cloud: '#050508', far: '#050508', mid: '#050508', near: '#050508', star: 0, fogK: 0.02, sun: [0, 0.4, -1] },
  room:  { shadow: '#3f3a5c', light: '#b3a3ad', fog: '#2a2438', glow: '#6a5a78', skyTop: '#0d1029', skyMid: '#1e2450', skyLow: '#454778', cloud: '#3c4170', far: '#2c305c', mid: '#262b52', near: '#222a48', star: 1.3, fogK: 0.004, sun: [0.5, 0.55, -0.6] },
  roomWarm: { shadow: '#8a5a3c', light: '#ffe6b0', fog: '#5a3a26', glow: '#ffd58a', skyTop: '#0d1029', skyMid: '#1e2450', skyLow: '#454778', cloud: '#3c4170', far: '#2c305c', mid: '#262b52', near: '#222a48', star: 1.3, fogK: 0.004, sun: [0.5, 0.55, -0.6] },
  roomDawn: { shadow: '#b08a62', light: '#fff3cf', fog: '#e9c98f', glow: '#ffd58a', skyTop: '#86a6c4', skyMid: '#f3caa0', skyLow: '#ffe2a0', cloud: '#fbeccb', far: '#c9aa94', mid: '#a99c7a', near: '#8c9a5c', star: 0, fogK: 0.004, sun: [0.75, 0.5, -0.45] }
};
for (const m in MOODS) { for (const k of K) MOODS[m][k] = C(MOODS[m][k]); MOODS[m].sun = new THREE.Vector3(...MOODS[m].sun).normalize(); }
export const sky = { name: 'dusk', secs: 0.01, cur: {}, star: 0.7 };
for (const k of K) sky.cur[k] = MOODS.dusk[k].clone();
export function setMood(name, secs = 6) { if (!MOODS[name]) return; sky.name = name; sky.secs = Math.max(0.01, secs); if (secs <= 0.02) updateSky(1e3, 0); }

const dome = new THREE.Mesh(new THREE.SphereGeometry(480, 32, 20), new THREE.ShaderMaterial({
  uniforms: { ...U, uTop: { value: C('#000') }, uMid: { value: C('#000') }, uLow: { value: C('#000') }, uMoon: { value: new THREE.Vector3(0.25, 0.4, -1).normalize() }, uMoonR: { value: 0.135 }, uMoonA: { value: 1 } },
  side: THREE.BackSide, depthWrite: false, depthTest: false,
  vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`,
  fragmentShader: `varying vec3 vD;uniform vec3 uTop,uMid,uLow,uMoon,uSunDir,uGlowCol;uniform float uTime,uWarm,uMoonR,uMoonA;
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
  c+=vec3(1.,.9,.72)*(exp(-a*5.5)*.3+exp(-a*16.)*.25)*uMoonA;
  c=mix(c,mix(c,moon,.35+.65*uMoonA),disc);
  gl_FragColor=vec4(c,1.);
}`
}));
dome.frustumCulled = false; dome.renderOrder = -10;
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

/* far mountain, middle hills, near hills: flat painted layers that go pastel with distance */
const ridges = [];
function ridge(radius, base, hf, moodKey, haze, yoff) {
  const seg = 180, pos = [], aB = [];
  for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, x = Math.sin(a) * radius, z = -Math.cos(a) * radius, h = hf(a); pos.push(x, yoff, z, x, base + h, z); aB.push(1, 0); }
  const idx = []; for (let i = 0; i < seg; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(aB, 1)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uCol: { value: C('#000') }, uFogCol: U.uFogCol, uGlowCol: U.uGlowCol, uSunDir: U.uSunDir, uHaze: { value: haze }, uSnow: { value: 1e6 } }, side: THREE.DoubleSide,
    vertexShader: `attribute float aB;varying float vB;varying vec3 vP;void main(){vB=aB;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position.x+cameraPosition.x,position.y,position.z+cameraPosition.z,1.);}`,
    fragmentShader: `varying float vB;varying vec3 vP;uniform vec3 uCol,uFogCol,uGlowCol,uSunDir;uniform float uHaze,uSnow;
      void main(){float g=pow(max(dot(normalize(vP.xz),normalize(uSunDir.xz)),0.),3.);vec3 f=mix(uFogCol,uGlowCol,g*.6);
      float b=smoothstep(0.,1.,vB);float a=atan(vP.x,-vP.z);float sn=step(uSnow+9.*sin(a*31.)+6.*sin(a*67.+1.)+14.*abs(sin(a*13.)),vP.y);
      vec3 base=mix(uCol,mix(uGlowCol,vec3(1.,.93,.86),.55),sn*.5);float lit=smoothstep(-.02,.02,sin(a*9.+vP.y*.035))*.07;base+=lit*uGlowCol;vec3 c=mix(base,f,uHaze+(1.-uHaze)*b*b*.9);gl_FragColor=vec4(c,1.);}`
  }));
  m.frustumCulled = false; m.userData.mood = moodKey; ridges.push(m); return m;
}
const peak = (a, a0, w, h) => { let d = Math.abs(a - a0); d = Math.min(d, Math.PI * 2 - d); return h * Math.pow(Math.max(0, 1 - d / w), 1.6); };
ridge(430, 18, a => 26 + 12 * Math.sin(a * 3 + 1) + 7 * Math.sin(a * 7 + 2) + 4 * Math.sin(a * 17) + peak(a, 6.14, 0.42, 150) + peak(a, 0.36, 0.2, 46) + peak(a, 5.7, 0.26, 60) + 3 * Math.sin(a * 41), 'far', 0.5, -20).material.uniforms.uSnow.value = 118;
ridge(300, 8, a => 20 + 9 * Math.sin(a * 4 + 0.6) + 5 * Math.sin(a * 9 + 1.7) + 2.5 * Math.sin(a * 23), 'mid', 0.34, -20).renderOrder = -7;
ridge(170, 2, a => 9 + 4 * Math.sin(a * 5 + 2.2) + 2.2 * Math.sin(a * 11 + 0.3) + 1.2 * Math.sin(a * 29), 'near', 0.2, -12).renderOrder = -6;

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
  [[-52, 170, 7, 0.34], [-84, 260, 11, 0.42], [-122, 360, 16, 0.5], [46, 200, 8, 0.3]].forEach(([z, w, h, a], i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2 - 0.6, 0), new THREE.ShaderMaterial({
      uniforms: { uFogCol: U.uFogCol, uGlowCol: U.uGlowCol, uTime: U.uTime, uA: { value: a }, uK: { value: i * 3.1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vU;uniform vec3 uFogCol,uGlowCol;uniform float uTime,uA,uK;void main(){
        float w=.5+.5*sin(vU.x*9.+uK+uTime*.05)*sin(vU.x*23.-uTime*.03+uK*2.);
        float a=smoothstep(1.,.0,vU.y+w*.35)*smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x)*smoothstep(0.,.08,vU.y);
        gl_FragColor=vec4(mix(uFogCol,uGlowCol,.25)*1.06,a*uA);}`
    }));
    m.position.set(0, hgt(0, z) - 0.2, z); m.renderOrder = 3; outdoors.add(m); mists.push(m);
  });
}
/* everything that is only there under the open sky hangs on this one group, so a room can switch it all off at once */
export const outdoors = new THREE.Group(); scene.add(outdoors);
outdoors.add(dome, stars, ...ridges, clouds);
onResize(q => { stars.material.uniforms.uPx.value = Math.max(1, q.dpr); });
onQuality(q => mists.forEach(m => m.visible = q.mist));

const tc = new THREE.Color();
export function updateSky(dt, t) {
  const m = MOODS[sky.name], k = 1 - Math.exp(-dt * 3 / sky.secs), c = sky.cur;
  for (const key of K) c[key].lerp(m[key], k);
  sky.star += (m.star - sky.star) * k; U.uFogK.value += (m.fogK - U.uFogK.value) * k; U.uSunDir.value.lerp(m.sun, k).normalize();
  U.uShadow.value.copy(c.shadow); U.uLight.value.copy(c.light); U.uFogCol.value.copy(c.fog); U.uGlowCol.value.copy(c.glow);
  const su = dome.material.uniforms; su.uTop.value.copy(c.skyTop); su.uMid.value.copy(c.skyMid); su.uLow.value.copy(c.skyLow);
  su.uMoonA.value += ((m.star > 0.05 ? 1 : 0.12) - su.uMoonA.value) * k;
  stars.material.uniforms.uA.value = sky.star;
  ridges.forEach(r => r.material.uniforms.uCol.value.copy(c[r.userData.mood]));
  clouds.children[0].material.uniforms.uCol.value.copy(c.cloud); clouds.rotation.y = t * 0.0018 * U.uWind.value;
  su.uMoonR.value = 0.135 * (1 + 0.13 * U.uQuiet.value + 0.05 * U.uWarm.value);
}
