/* vista: the far and the near of every place, so the world feels huge and close at once. Far off: a last pale range of
   mountains behind the others, a few landmarks on the near ridge (a lone tree on a hill, a row of old stones, a far
   homestead with its smoke), soft painted clouds that drift and catch the sun, the sun itself with a glow round it, and
   at the golden hours broad rays and a bloom that spills over everything. The haze goes with how I see: afraid, it is
   cooler and closer; open, warmer, clearer and farther. Near: long gusts roll over the grass and through the leaves
   (grass.js GRASSFX.gust, paint.js SHEEN.gust, land.js LANDFX), with a petal or a leaf carried on them now and then;
   tufts, flowers and pebbles crowd round my feet; soft shadows lie under the trees and the stones.
   Phones first: seven draws in all (the far range and landmarks, the clouds and the sun, the bloom, the petals, the
   shadows, the tufts and flowers, the pebbles); quality drops the tufts, the pebbles and the bloom first; reduced motion
   keeps the clouds, the gusts and the petals still. */
import { THREE, RM, C, clamp, sm } from '../world3d/core/base.js';
import { U, NOISE, COMMON, scene, camera, onQuality, onResize, Q } from '../world3d/core/gfx.js';
import { LAND, LANDFX, hgt } from '../world3d/world/land.js';
import { sky, outdoors, moon, SKYFX } from '../world3d/world/sky.js';
import { GRASSFX, grassLayer } from '../world3d/world/grass.js';
import { SHEEN } from '../world3d/world/paint.js';
import { colliders } from '../world3d/world/props.js';

const T = GRASSFX.t;                          /* the scenes' own clock (still under reduced motion) */
const V = { sunK: { value: 0 }, rays: { value: 0 }, moonK: { value: 0 }, cloudA: { value: 1 }, cover: { value: 0.62 }, smoke: { value: 1 }, smokeE: { value: new THREE.Vector2() }, octs: { value: 3 },
  far: { value: C('#000') }, near: { value: C('#000') }, cloud: { value: C('#000') }, skyMid: { value: C('#000') }, skyTop: { value: C('#000') }, sunCol: { value: C('#000') }, haze: { value: 1 } };
const GUST = `float gustAt(vec2 p,float t){float gw=dot(p,vec2(.8,.6))*.16-t*.55+sin(p.x*.03+p.y*.021)*2.2+sin(dot(p,vec2(-.6,.8))*.045+t*.2)*1.6;
  return pow(.5+.5*sin(gw),4.)*(.55+.45*sin(dot(p,vec2(-.6,.8))*.07+t*.15));}`;

/* ---- the far range and the landmarks: one mesh round me, like the 3D game's ridges (sky.js) */
const R0 = 169, R1 = 468;
const nearTop = a => 2 + 9 + 4 * Math.sin(a * 5 + 2.2) + 2.2 * Math.sin(a * 11 + 0.3) + 1.2 * Math.sin(a * 29);     /* the crest of the 3D game's near ridge */
const bands = (() => {
  const pos = [], aK = [], idx = []; let o = 0;
  const quad = (pts, k) => { for (const p of pts) { pos.push(p[0], p[1], p[2]); aK.push(k[0], k[1]); } };
  /* the last range: tall, pale peaks between the others */
  const seg = 200, pk = (a, a0, w, h) => { let d = Math.abs(a - a0); d = Math.min(d, Math.PI * 2 - d); return h * Math.pow(Math.max(0, 1 - d / w), 1.3); };
  const hf = a => 46 + 16 * Math.sin(a * 4 + 2.6) + 9 * Math.sin(a * 9 + 0.4) + 4 * Math.sin(a * 23 + 1) + 2 * Math.sin(a * 53)
    + pk(a, 5.35, 0.3, 70) + pk(a, 4.4, 0.22, 52) + pk(a, 1.1, 0.25, 64) + pk(a, 2.6, 0.3, 48) + pk(a, 3.5, 0.2, 40) + pk(a, 0.25, 0.18, 36);
  for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, x = Math.sin(a) * R1, z = -Math.cos(a) * R1; quad([[x, -20, z], [x, 18 + hf(a), z]], [0, 1]); }
  for (let i = 0; i < seg; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  o = pos.length / 3;
  /* a shape stood on the near ridge's crest at bearing a: pts are [along, up] in metres from the crest */
  const on = (a, list, k = 1) => { const base = nearTop(a) - 0.6, r = R0, cx = Math.sin(a) * r, cz = -Math.cos(a) * r, tx = Math.cos(a), tz = Math.sin(a);
    const s = o; for (const [u, y] of list) { pos.push(cx + tx * u, base + y, cz + tz * u); aK.push(k, y > 0.5 ? 1 : 0); o++; } return s; };
  const fan = (a, list, k) => { const s = on(a, list, k); for (let i = 1; i < list.length - 1; i++) idx.push(s, s + i, s + i + 1); };
  const rect = (a, u0, u1, h, lean = 0, k = 1) => fan(a, [[u0, -3], [u1, -3], [u1 + lean, h], [u0 + lean, h]], k);
  const disc = (a, cu, cy, r, n = 14, sy = 1, k = 1) => { const l = [[cu, cy]]; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2; l.push([cu + Math.cos(t) * r, cy + Math.sin(t) * r * sy]); } fan(a, l, k); };
  /* a lone tree on a round hill */
  { const a = 5.02; const hl = []; for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI; hl.push([-Math.cos(t) * 22, Math.sin(t) * 6 - 0.5]); } fan(a, [[0, -3], ...hl], 1);
    rect(a, -0.8, 0.8, 10, 0.3); disc(a, 0.6, 12.5, 6.2, 16, 0.82); disc(a, -3.6, 10.6, 3.8, 12, 0.8); disc(a, 4.6, 11, 3.6, 12, 0.8); }
  /* old stones in a row on a far ridge */
  { const a = 5.82; [[-12, 1.9, 4.6, 0.2], [-7, 2.2, 6.2, -0.1], [-2.4, 1.7, 3.8, 0.15], [2, 2.4, 6.8, 0], [6.6, 1.9, 4.2, -0.2], [11, 1.6, 3.2, 0.25]].forEach(([u, w, h, l]) => rect(a, u - w / 2, u + w / 2, h, l));
    fan(a, [[0.4, 6.4], [8.4, 6.4], [8.4, 7.6], [0.4, 7.6]], 1); }
  /* far homesteads: a house with a pitched roof and a chimney, a tree or two by it */
  for (const a of [0.62, 3.72]) { rect(a, -5, 5, 4.2); fan(a, [[-6.2, 4], [6.2, 4], [0, 8.4]], 1); rect(a, 2.6, 3.8, 9); disc(a, -9.5, 6.5, 3.6, 12, 0.9); disc(a, 10, 5.6, 2.8, 12, 0.9); }
  /* a few lone pines along the crests, so the eye can measure the distance */
  for (const [a, h] of [[5.3, 9], [5.36, 7], [4.7, 8], [0.35, 8.5], [1.4, 7.5], [2.2, 9], [3.0, 8], [3.95, 7], [4.15, 9.5]]) fan(a, [[-2.4, 0], [2.4, 0], [0, h]], 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(aK, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uFogCol: U.uFogCol, uGlowCol: U.uGlowCol, uSunDir: U.uSunDir, uFar: V.far, uNear: V.near, uSkyMid: V.skyMid, uHaze: V.haze },
    vertexShader: `attribute vec2 aK;varying vec2 vK;varying vec3 vP;void main(){vK=aK;vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(position.x+cameraPosition.x,position.y,position.z+cameraPosition.z,1.);}`,
    fragmentShader: `varying vec2 vK;varying vec3 vP;uniform vec3 uFogCol,uGlowCol,uSunDir,uFar,uNear,uSkyMid;uniform float uHaze;
      void main(){float g=pow(max(dot(normalize(vP.xz),normalize(uSunDir.xz)),0.),3.);vec3 f=mix(uFogCol,uGlowCol,g*.6);
        vec3 c;if(vK.x<.5){float h=clamp((vP.y-20.)/110.,0.,1.);vec3 air=mix(f,uSkyMid,.45);c=mix(mix(uFar,air,.62),air,.78-h*.22);c+=uGlowCol*smoothstep(.7,1.,h)*.08*(.5+g);c=mix(c,f,(.25+.5*(1.-h))*uHaze);}
        else{c=mix(uNear,f,.2+.15*uHaze);c+=uGlowCol*vK.y*g*.06;}
        gl_FragColor=vec4(c,1.);}`
  }));
  m.material.side = THREE.DoubleSide; m.frustumCulled = false; m.renderOrder = -6.5; outdoors.add(m); return m;
})();

/* ---- the painted clouds, the sun's disc and the far homesteads' smoke: one far dome, behind everything near */
const clouds = (() => {
  const g = new THREE.SphereGeometry(440, 28, 10, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { uT: T, uSun: U.uSunDir, uGlow: U.uGlowCol, uFog: U.uFogCol, uShadow: U.uShadow, uCloud: V.cloud, uSkyMid: V.skyMid, uSkyTop: V.skyTop, uSunCol: V.sunCol, uK: V.sunK, uA: V.cloudA, uCover: V.cover, uSmoke: V.smoke, uSmokeE: V.smokeE, uOct: V.octs, uMoon: moon.uMoon, uMoonK: V.moonK },
    side: THREE.BackSide, transparent: true, depthWrite: false, premultipliedAlpha: true,
    vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}`,
    fragmentShader: `varying vec3 vD;uniform vec3 uSun,uGlow,uFog,uShadow,uCloud,uSkyMid,uSkyTop,uSunCol,uMoon;uniform float uT,uK,uA,uCover,uSmoke,uOct,uMoonK;uniform vec2 uSmokeE;
${NOISE}
float fbm(vec2 p){float v=noise(p)*.55+noise(p*2.07+3.1)*.28;if(uOct>2.5)v+=noise(p*4.3+7.7)*.17;else v+=.085;return v;}
void main(){
  vec3 d=normalize(vD);if(d.y<-.03)discard;
  vec2 uv=d.xz/(d.y+.11)*.75+vec2(.8,.6)*uT*.012;
  float n=fbm(uv*.58);
  float m=smoothstep(uCover,uCover+.1,n);
  vec2 sd=normalize(uSun.xz+vec2(1e-4))*.42;float n2=fbm(uv*.58+sd);
  float l=clamp((n-n2)*3.2+.55,0.,1.);float lit=smoothstep(.42,.5,l)*.55+smoothstep(.66,.72,l)*.45;
  float sa=max(dot(d,uSun),0.);float near=pow(sa,28.);
  vec3 shade=mix(uSkyTop,uShadow,.35)*.75+uCloud*.32;
  vec3 hi=mix(uCloud,vec3(1.,.98,.95),.45);
  vec3 col=mix(shade,hi,lit);
  col=mix(col,shade*1.08+uSunCol*.12,pow(sa,6.)*.55);
  float edge=smoothstep(uCover,uCover+.04,n)*(1.-smoothstep(uCover+.04,uCover+.15,n));
  col+=uSunCol*(near*.35+edge*(.18+near*1.4))*(.6+.4*uK);
  col=mix(uFog,col,.55+.45*smoothstep(.0,.25,d.y));
  float a=m*smoothstep(.015,.15,d.y)*(1.-smoothstep(.62,.92,d.y)*.7)*uA;
  /* the sun: a soft disc and a tight glow, hidden by anything nearer; the moon's glow at night */
  float as=acos(clamp(dot(d,uSun),-1.,1.));
  vec3 sun=(vec3(1.,.97,.9)*(1.-smoothstep(.034,.04,as))*.9+uSunCol*(exp(-as*36.)*.45+exp(-as*12.)*.16))*uK;
  float am=acos(clamp(dot(d,uMoon),-1.,1.));sun+=vec3(.7,.76,1.)*(exp(-am*7.)*.16+exp(-am*22.)*.2)*uMoonK;
  /* smoke from the far homesteads, leaning with the wind */
  float sm=0.;float b=atan(d.x,-d.z);
  for(int i=0;i<2;i++){float b0=i==0?.62:3.72;float db=b-b0;db=atan(sin(db),cos(db));float e=d.y/max(length(d.xz),.01);float e0=i==0?uSmokeE.x:uSmokeE.y;
    float h=(e-e0)*169.;if(h>0.&&h<70.){float w=(1.2+h*.16)/169.;float lean=h*h*.0016/169.;float x=(db-lean-sin(h*.12-uT*.7)*.35/169.)/w;
      sm+=exp(-x*x*1.6)*smoothstep(0.,4.,h)*(1.-smoothstep(25.,70.,h))*(.55+.45*noise(vec2(x*.7,h*.09-uT*.25)));}}
  sm*=uSmoke*.6;vec3 sc=mix(uFog,uCloud,.55)*1.04;
  vec3 c=col*a+sc*sm*(1.-a);float A=clamp(a+sm*(1.-a),0.,1.);
  gl_FragColor=vec4(c+sun*(1.-A),A);
}`
  }));
  m.frustumCulled = false; m.renderOrder = -8.4; outdoors.add(m); return m;
})();

/* ---- the bloom and the rays: a soft sphere round the eye, drawn last over everything, adding light */
const glow = (() => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12), new THREE.ShaderMaterial({
    uniforms: { uT: T, uSun: U.uSunDir, uSunCol: V.sunCol, uK: V.sunK, uRays: V.rays },
    side: THREE.BackSide, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader: `varying vec3 vD;uniform vec3 uSun,uSunCol;uniform float uT,uK,uRays;
void main(){vec3 d=normalize(vD);float cs=dot(d,uSun);float a=acos(clamp(cs,-1.,1.));
  vec3 sx=normalize(cross(uSun,vec3(0.,1.,0.))),sy=cross(sx,uSun);float ang=atan(dot(d,sy),dot(d,sx));
  float r=(.5+.5*sin(ang*11.+uT*.05))*(.5+.5*sin(ang*7.-uT*.034+1.3))+.6*pow(.5+.5*sin(ang*23.+uT*.021+.7),4.);
  float rays=r*r*exp(-a*1.7)*smoothstep(.04,.2,a)*step(0.,cs)*(.45+.55*smoothstep(.15,-.35,d.y-uSun.y));
  float bloom=exp(-a*3.6)*.13+exp(-a*10.)*.22;
  float hb=exp(-abs(d.y-.03)*7.)*pow(max(dot(normalize(d.xz+vec2(1e-4)),normalize(uSun.xz+vec2(1e-4))),0.),5.);
  vec3 c=uSunCol*(bloom*uK+rays*uRays+hb*uK*.12);
  gl_FragColor=vec4(c,1.);}`
  }));
  m.frustumCulled = false; m.renderOrder = 60; outdoors.add(m); return m;
})();

/* ---- petals and leaves carried on the gusts: a few, round me, seen only while a gust carries them */
const NP = 56, BOXP = 22;
const petals = (() => {
  const g = new THREE.BufferGeometry(), p = new Float32Array(NP * 3), s = new Float32Array(NP * 4);
  let seed = 4421; const r = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let i = 0; i < NP; i++) { p[i * 3] = r() * BOXP; p[i * 3 + 1] = r(); p[i * 3 + 2] = r() * BOXP; s[i * 4] = r(); s[i * 4 + 1] = r(); s[i * 4 + 2] = r(); s[i * 4 + 3] = r(); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 4));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { ...U, uT: T, uPx: { value: 1 }, uK: { value: 0 }, uC: { value: new THREE.Vector3() } }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aS;uniform float uT,uPx,uK;uniform vec3 uC;varying vec3 vC;varying float vA;varying float vR;
${COMMON}${LAND}${GUST}
void main(){
  float sp=1.4+aS.w*1.2;vec2 drift=vec2(.8,.6)*uT*sp;
  vec2 q=mod(position.xz+drift+vec2(sin(uT*.7+aS.x*30.),cos(uT*.6+aS.y*30.))*.8-uC.xz+${BOXP / 2}.,${BOXP}.)-${BOXP / 2}.+uC.xz;
  float gst=gustAt(q,uT);
  float y=hgt(q)+.25+position.y*2.2+gst*.7+sin(uT*.6+aS.z*20.)*.25;
  vec3 w=vec3(q.x,y,q.y);
  vC=aS.z<.3?vec3(1.,.86,.9):aS.z<.5?vec3(1.,.97,.9):aS.z<.7?vec3(.98,.84,.42):aS.z<.85?vec3(.66,.78,.38):vec3(.9,.6,.32);
  vC*=mix(uShadow,uLight,.75);vC=applyFog(vC,w);
  vec4 mv=viewMatrix*vec4(w,1.);float d=-mv.z;
  vA=smoothstep(.35,.8,gst)*.7*uK*smoothstep(.5,1.5,d)*(1.-smoothstep(9.,11.,d));vR=uT*(2.+aS.x*3.)+aS.y*6.28;
  gl_Position=projectionMatrix*mv;gl_PointSize=uPx*(9.+aS.w*6.)/max(d,.8);}`,
    fragmentShader: `varying vec3 vC;varying float vA;varying float vR;void main(){vec2 q=gl_PointCoord-.5;float c=cos(vR),s=sin(vR);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);
      q.y*=1.+.8*abs(sin(vR*1.7));float d=length(q*vec2(1.,2.1));float a=smoothstep(.5,.4,d)*vA;if(a<.02)discard;gl_FragColor=vec4(vC*(1.+.25*smoothstep(.2,.0,q.y)),a);}`
  }));
  m.frustumCulled = false; m.renderOrder = 7; outdoors.add(m); return m;
})();

/* ---- soft shadows under the trees and the stones: one blot each, lying on the ground */
const BLOBMAX = 600;
const blobs = (() => {
  const base = new THREE.CircleGeometry(1, 12, 0, Math.PI * 2);
  const g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position);
  g.setAttribute('aB', new THREE.InstancedBufferAttribute(new Float32Array(BLOBMAX * 3), 3)); g.instanceCount = 0;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...U }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 aB;varying float vA;varying vec2 vQ;${COMMON}${LAND}
void main(){vQ=position.xy;vec2 sh=-normalize(uSunDir.xz+vec2(1e-4))*aB.z*.35*(1.-uSunDir.y);
  vec2 p=aB.xy+sh+position.xy*aB.z*vec2(1.,.92);float d=length(p-cameraPosition.xz);
  vA=1.-smoothstep(36.,46.,d);vec3 w=vec3(p.x,hgt(p)+.04,p.y);
  gl_Position=d>48.?vec4(0.,0.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying float vA;varying vec2 vQ;uniform vec3 uShadow;void main(){float r=length(vQ);float a=(1.-smoothstep(.2,1.,r))*.4*vA;gl_FragColor=vec4(uShadow*.32,a);}`
  }));
  m.frustumCulled = false; m.renderOrder = 1; outdoors.add(m); return m;
})();
let blobN = -1;
function fillBlobs() {
  const A = blobs.geometry.attributes.aB, n = Math.min(BLOBMAX, colliders.length);
  for (let i = 0; i < n; i++) { const c = colliders[i]; A.setXYZ(i, c[0], c[1], clamp(c[2] * 2.6, 0.35, 2.4)); }
  A.needsUpdate = true; blobs.geometry.instanceCount = n; blobN = colliders.length;
}

/* ---- pebbles round my feet: small faceted stones, wrapped round where I look like the grass */
const PEB = 340, PTILE = 11;
const pebbles = (() => {
  const base = new THREE.IcosahedronGeometry(1, 0), g = new THREE.InstancedBufferGeometry();
  const b2 = base.toNonIndexed(); g.setAttribute('position', b2.attributes.position); g.setAttribute('normal', b2.attributes.normal);
  let seed = 9091; const r = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const off = new Float32Array(PEB * 4); for (let i = 0; i < PEB; i++) { off[i * 4] = r() * PTILE; off[i * 4 + 1] = r() * PTILE; off[i * 4 + 2] = r() * 6.28; off[i * 4 + 3] = r(); }
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(off, 4)); g.instanceCount = PEB;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...U, uCenter: { value: new THREE.Vector2() } },
    vertexShader: `attribute vec4 aP;uniform vec2 uCenter;varying vec3 vC;${COMMON}${LAND}
void main(){vec2 c=uCenter;vec2 p=mod(aP.xy-c+${(PTILE / 2).toFixed(1)},${PTILE.toFixed(1)})-${(PTILE / 2).toFixed(1)}+c;
  float s=(.035+.075*aP.w*aP.w)*smoothstep(.9,1.8,length(p-cameraPosition.xz))*(1.-smoothstep(${(PTILE * 0.38).toFixed(1)},${(PTILE * 0.5).toFixed(1)},length(p-c)))*(1.-.6*woodsAt(p));
  float ca=cos(aP.z),sa=sin(aP.z);vec3 q=position*vec3(1.25,.5,.9);q=vec3(q.x*ca-q.z*sa,q.y,q.x*sa+q.z*ca);
  vec3 n=normalize(vec3(normal.x*ca-normal.z*sa,normal.y*2.,normal.x*sa+normal.z*ca));
  vec3 w=vec3(p.x,hgt(p)+s*.18,p.y)+q*s;
  float h=fract(aP.w*13.7);vec3 base=h<.4?vec3(.6,.56,.5):h<.7?vec3(.5,.48,.46):h<.85?vec3(.66,.54,.42):vec3(.46,.5,.54);
  float nl=dot(n,uSunDir)*.5+.5+n.y*.15;float band=smoothstep(.45,.5,nl)*.6+smoothstep(.7,.74,nl)*.4;
  vec3 col=base*mix(uShadow,uLight,band);col+=base*uFireCol*fireAt(w)*1.2;
  vC=applyFog(col,w);gl_Position=s<.002?vec4(0.,0.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}`
  }));
  m.frustumCulled = false; outdoors.add(m); return m;
})();

/* ---- tufts and flowers close by: an extra layer of the 3D game's own grass, short and many, only round my feet */
const TUFT = 5200, FLOW = 900;
let tseed = 31337; const trnd = () => { tseed = (tseed * 16807) % 2147483647; return (tseed - 1) / 2147483646; };
const tufts = grassLayer(TUFT, 9, 1.35, 0.28, 0.62, false, false, trnd);
const flowers = grassLayer(FLOW, 12, 0.8, 0.32, 0.62, true, false, trnd);

/* ---- quality: the tufts, the pebbles and the bloom go first */
onQuality(q => {
  const k = q.near / 18000;
  tufts.geometry.instanceCount = Math.round(TUFT * (k < 0.3 ? 0.25 : k));
  flowers.geometry.instanceCount = Math.round(FLOW * Math.max(0.3, k));
  pebbles.geometry.instanceCount = Math.round(PEB * (k < 0.3 ? 0.35 : Math.min(1, k * 1.1)));
  glow.userData.off = q.dpr <= 1; V.octs.value = q.dpr <= 1 ? 2 : 3;
  petals.userData.n = q.dpr <= 1 ? 24 : NP; petals.geometry.setDrawRange(0, petals.userData.n);
});
onResize(q => { petals.material.uniforms.uPx.value = q.px * 3.2; });

/* ---- each frame: how I see (fear, wary, open), the sky's mood, and where I look */
const S = { haze: 1, fogK: 1, gust: 0.45, sun: 0, gold: 0, warm: 0, cool: 0 };
const COOLF = C('#8d9cc0'), COOLC = C('#b4bcd4'), WARMF = C('#ffd9a0'), tc = new THREE.Color(), fw = new THREE.Vector3();
const BAND = { fear: { fog: 1.45, haze: 1.35, gust: 0.55, cool: 0.3, warm: 0 }, wary: { fog: 1, haze: 1, gust: 0.45, cool: 0, warm: 0 }, open: { fog: 0.7, haze: 0.7, gust: 0.4, cool: 0, warm: 0.12 } };
export function stepVista(dt, band, mood) {
  const B = BAND[band] || BAND.wary, e = Math.min(1, dt * 0.5), c = sky.cur;
  const night = sm(1.0, 1.4, sky.star), dark = /cave|house/.test(mood || '') ? 1 : 0;
  const sy = U.uSunDir.value.y, gold = sm(0.6, 0.18, sy) * (1 - night) * (1 - dark);
  S.fogK += (B.fog - S.fogK) * e; S.haze += (B.haze - S.haze) * e; S.cool += (B.cool - S.cool) * e; S.warm += (B.warm - S.warm) * e;
  S.gust += ((RM ? 0 : B.gust * (1 - 0.45 * night)) - S.gust) * e; S.gold += (gold - S.gold) * e;
  V.far.value.copy(c.far); V.near.value.copy(c.near); V.skyMid.value.copy(c.skyMid); V.skyTop.value.copy(c.skyTop); V.cloud.value.copy(c.cloud).lerp(COOLC, S.cool * 1.4);
  V.sunCol.value.copy(c.glow).lerp(c.light, 0.25);
  V.haze.value = S.haze; SKYFX.k.value = 1; SKYFX.haze.value = S.haze;
  const day = 1 - night;
  V.sunK.value = day * (0.55 + 0.45 * S.gold) * (band == 'fear' ? 0.7 : band == 'open' ? 1.1 : 1);
  V.rays.value = glow.userData.off ? 0 : S.gold * day * 0.5 * (band == 'fear' ? 0.6 : band == 'open' ? 1.2 : 1);
  glow.visible = !glow.userData.off && V.sunK.value > 0.02;
  V.moonK.value = night; V.cover.value = 0.62 + (band == 'fear' ? -0.02 : band == 'open' ? 0.02 : 0); V.cloudA.value = 0.92 - 0.3 * night;
  V.smoke.value = day * 0.9 + night * 0.25;
  GRASSFX.gust.value = SHEEN.gust.value = LANDFX.gust.value = S.gust; LANDFX.t.value = T.value;
  GRASSFX.sun.value = 0.35 + 0.65 * S.gold; LANDFX.sun.value = 1 - 0.5 * night;
  petals.material.uniforms.uK.value = RM ? 0 : day * 0.9; petals.visible = !RM && day > 0.05;
  petals.material.uniforms.uC.value.copy(camera.position);
  /* the near layers sit just ahead of where I look */
  camera.getWorldDirection(fw); const h = Math.hypot(fw.x, fw.z) || 1, fx = fw.x / h, fz = fw.z / h, cp = camera.position;
  tufts.material.uniforms.uCenter.value.set(cp.x + fx * 3.2, cp.z + fz * 3.2);
  flowers.material.uniforms.uCenter.value.set(cp.x + fx * 4.4, cp.z + fz * 4.4);
  pebbles.material.uniforms.uCenter.value.set(cp.x + fx * 3.6, cp.z + fz * 3.6);
  V.smokeE.value.set((nearTop(0.62) + 8.4 - cp.y) / R0, (nearTop(3.72) + 8.4 - cp.y) / R0);
  if (colliders.length != blobN) fillBlobs();
}
/* the haze of how I see, laid over the sky's own just for the drawing, so the sky's easing is never disturbed */
const keep = { k: 0, c: new THREE.Color() };
export function hazeOn() {
  keep.k = U.uFogK.value; keep.c.copy(U.uFogCol.value);
  const l = keep.c.r * 0.3 + keep.c.g * 0.55 + keep.c.b * 0.15;          /* the tint keeps the fog's own brightness, so a night stays dark */
  U.uFogK.value *= S.fogK; if (S.cool > 0.001) U.uFogCol.value.lerp(tc.copy(COOLF).multiplyScalar(l / 0.6), S.cool); if (S.warm > 0.001) U.uFogCol.value.lerp(tc.copy(WARMF).multiplyScalar(l * 1.12), S.warm);
}
export function hazeOff() { U.uFogK.value = keep.k; U.uFogCol.value.copy(keep.c); }
