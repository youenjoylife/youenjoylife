/* grass: blades and wildflowers, instanced, wrapped round the walker so a small patch covers the whole land. They lean with
   the wind (always up out of the valley), ripple toward whoever walks, part round the feet, and thin out on dirt. */
import { THREE, rnd, rr } from '../core/base.js';
import { U, COMMON, MAXN, onQuality, camera } from '../core/gfx.js';
import { LAND } from './land.js';
import { outdoors } from './sky.js';

const GRASS_V = `
attribute vec3 aOff;attribute vec4 aData;
uniform float uTile,uWide;uniform vec2 uCenter;uniform vec4 uCull;
uniform float uGVary,uDew,uGSheenT,uGGust,uGSun;uniform vec4 uGClr[6];uniform float uGStream;
varying vec3 vC;
${COMMON}${LAND}
void main(){
  vec2 c=uCenter;
  vec2 p=mod(aOff.xz-c+uTile*.5,uTile)-uTile*.5+c;
  /* a blade out of sight costs nothing more: outside the wedge the eye sees, it is put beyond the far plane at once */
  vec2 tc=p-cameraPosition.xz;float tl=length(tc)+.001;
  if(tl>uCull.w&&dot(tc/tl,uCull.xy)<uCull.z){vC=vec3(0.);gl_Position=vec4(0.,0.,2.,1.);return;}
  float y=position.y;
  float edge=1.-smoothstep(uTile*.4,uTile*.5,length(p-c));
  float hs=aData.y*edge*(1.-smoothstep(.15,.6,pathMask(p)))*mix(1.,WOODK,woodsAt(p));
  hs*=mix(1.,mix(.28,.92,smoothstep(.5,4.5,length(p-cameraPosition.xz))),uFP);
  #ifdef PLAIN
  hs*=smoothstep(6.,11.,tl);          /* the far blades are wide: close by they give way to the near ones */
  #endif
  /* opt-in (the scenes; 0 everywhere else): blades of many kinds, broad and fine, short and tall */
  float vk=fract(aData.w*7.31+aData.x*.37);
  if(uGVary>0.)hs*=mix(1.,.72+vk*.62,uGVary);
  /* opt-in (the scenes; radius 0 everywhere else): the grass lies low round a few small things, so they are not hidden */
  /* opt-in (the scenes; 0 everywhere else): no blades or flowers stand up out of the stream */
  if(uGStream>0.){float wsx=pathX(p.y)-78.+7.*sin(p.y*.045);if(abs(p.x-wsx)<5.5)hs*=smoothstep(-.06,.1,hgt(p)-hgt(vec2(wsx,p.y))-.6);}
  for(int i=0;i<6;i++){vec4 q=uGClr[i];if(q.z>0.)hs*=mix(1.,.22,q.w*(1.-smoothstep(q.z*.45,q.z,length(p-q.xy))));}
  float ca=cos(aData.x),sa=sin(aData.x);
  float lx=position.x*aData.z*uWide*(1.-y*.8)*(uGVary>0.?mix(1.,.55+fract(vk*5.3)*1.05,uGVary):1.);
  vec3 wp=vec3(p.x+lx*ca,hgt(p),p.y+lx*sa);
  vec2 wd=vec2(.8,.6);
  float gust=smoothstep(.2,1.,sin(dot(p,wd)*.11-uTime*.9+sin(p.x*.045+p.y*.03)*2.5));
  float fl=sin(uTime*2.6+p.x*.9+aData.w*6.28)*.1+sin(uTime*1.3+p.y*.4)*.08;
  vec2 bend=wd*(.1+gust*.6+fl)*uWind+vec2(sa,-ca)*(aData.w-.5)*.45;
  /* opt-in (the scenes; 0 everywhere else): long gusts that roll across the land in waves, on their own clock */
  float GW=0.;
  if(uGGust>0.){float gw=dot(p,wd)*.16-uGSheenT*.55+sin(p.x*.03+p.y*.021)*2.2+sin(dot(p,vec2(-.6,.8))*.045+uGSheenT*.2)*1.6;
    GW=pow(.5+.5*sin(gw),4.)*(.55+.45*sin(dot(p,vec2(-.6,.8))*.07+uGSheenT*.15))*uGGust;bend+=wd*GW*.45;}
  /* the grass ripples in toward whoever walks it, and parts round their feet */
  vec2 dp=p-uPlayer.xz;float dl=length(dp)+.001;
  float rip=sin(dl*1.4+uTime*2.1)*.5+.5;float ra=smoothstep(12.,4.,dl)*smoothstep(.8,2.4,dl);
  bend-=dp/dl*rip*ra*.42*max(uWind,.4)*(1.+uQuiet*.9);
  vec2 dq=p-(uPlayer.xz+uHead*1.5);float ql=length(dq)+.001;bend+=dq/ql*(1.-smoothstep(.2,1.5,ql))*.6*uFP;
  bend+=dp/dl*(1.-smoothstep(.2,1.2,dl))*.8;
  float k=y*y;
  wp.xz+=bend*k*hs;wp.y+=y*hs*(1.-.22*min(dot(bend,bend),1.5)*k);
  float hue=sin(p.x*.21+sin(p.y*.17)*1.7)*.5+.5;
  vec3 tip=mix(vec3(.44,.56,.3),vec3(.62,.62,.28),hue*.7+(aData.w-.5)*.3);
  tip=mix(tip,vec3(.8,.66,.32),step(.9,aData.w)*.7);
  tip=mix(tip,vec3(.33,.5,.34),step(aData.w,.12)*.6);
  vec3 root=vec3(.17,.28,.19);
  if(uGVary>0.){tip=mix(tip,mix(vec3(.5,.66,.36),vec3(.72,.7,.36),fract(vk*3.7)),step(.72,vk)*.55*uGVary);tip=mix(tip,vec3(.38,.6,.42),step(vk,.14)*.5*uGVary);}
  #ifdef FLOWER
  float head=step(.99,y);
  vec3 fc=aData.w<.3?vec3(.957,.827,.369):aData.w<.52?vec3(.984,.957,.886):aData.w<.72?vec3(.914,.635,.306):aData.w<.86?vec3(.89,.706,.29):vec3(.76,.4,.26);
  if(uGVary>0.){float ctr=head*step(abs(position.x)+abs(position.z),.01);fc=mix(fc,vec3(.98,.78,.3)*(aData.w<.3?.62:1.),ctr*uGVary);}
  tip=mix(tip,fc,head);
  if(head>.5){wp.x+=position.x*aData.z*ca-position.z*aData.z*sa-lx*ca;wp.z+=position.x*aData.z*sa+position.z*aData.z*ca-lx*sa;wp.y+=position.z*aData.z*.5;}
  #endif
  vec3 col=mix(root,tip,y)*mix(uShadow,uLight,.22+.6*y+gust*.2*y*uWind);
  col+=tip*uLight*rip*ra*.16*y;
  float rim=pow(max(dot(normalize(p-cameraPosition.xz),normalize(uSunDir.xz)),0.),2.);
  col+=uGlowCol*rim*.3*y*y;
  if(uGSun>0.){col=mix(col,tip*mix(uShadow,uLight,.7+.3*y),.3*uGSun);col*=1.+uGSun*.3*y;col+=(uGlowCol*.8+tip*.5)*rim*uGSun*.45*y*y;}
  if(uGGust>0.)col+=(uLight*.55+tip*.7)*GW*y*y*.6;
  float f=fireAt(wp);col+=tip*uFireCol*f*(.5+1.2*y);
  #ifdef FLOWER
  col=mix(col,fc*mix(uShadow,uLight,.8)+fc*uFireCol*f,head);
  #endif
  /* opt-in: dew on the tips at first light, each drop catching the light in turn, in faint colours */
  if(uDew>0.){float tw=pow(max(sin(uGSheenT*1.3+aData.w*97.+aOff.x*3.1+aOff.z*1.7),0.),6.);
    vec3 iri=.7+.3*cos(6.2832*(vec3(0.,.33,.67)+aData.w*3.+aOff.z*.2));col+=iri*uLight*tw*y*y*y*uDew*2.;}
  vC=applyFog(col,wp);
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
/* opt-in looks (the scenes set them; 0 draws as before): vary, the kinds of blade and flower; dew, at first light; t, its clock;
   gust, the waves of wind rolling over the land; sun, the warm light through the blades when they stand against the sun */
export const GRASSFX = { vary: { value: 0 }, dew: { value: 0 }, t: { value: 0 }, gust: { value: 0 }, sun: { value: 0 }, clear: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4()) }, stream: { value: 0 } };
const CULL = { value: new THREE.Vector4(0, -1, -2, 3) };          /* the eye's level forward (x, z), the cosine of half the wedge, and a ring always kept */
/* a layer of blades (or flowers): exported so a game can lay an extra one of its own (the scenes' tufts near the eye), with
   its own random numbers (R) so the shared stream, and so the land's layout, is not disturbed */
export function grassLayer(count, tile, wide, hMin, hMax, flower, plain, R = rnd) {
  const rnd_ = R, rr_ = (a, b) => a + (b - a) * R();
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
    off[i * 3] = rnd_() * tile; off[i * 3 + 2] = rnd_() * tile;
    dat[i * 4] = rnd_() * 6.283; dat[i * 4 + 1] = rr_(hMin, hMax) * (flower ? 1 : (0.7 + 0.6 * rnd_() * rnd_())); dat[i * 4 + 2] = flower ? rr_(0.05, 0.085) : rr_(0.07, 0.13); dat[i * 4 + 3] = rnd_();
  }
  g.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 3)); g.setAttribute('aData', new THREE.InstancedBufferAttribute(dat, 4));
  g.instanceCount = count;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...U, uTile: { value: tile }, uWide: { value: wide }, uCenter: { value: new THREE.Vector2() }, uCull: CULL, uGVary: GRASSFX.vary, uDew: GRASSFX.dew, uGSheenT: GRASSFX.t, uGGust: GRASSFX.gust, uGClr: GRASSFX.clear, uGStream: GRASSFX.stream, uGSun: GRASSFX.sun }, side: THREE.DoubleSide,
    defines: flower ? { FLOWER: 1, WOODK: '0.12' } : plain ? { WOODK: '0.5', PLAIN: 1 } : { WOODK: '0.5' }, vertexShader: GRASS_V, fragmentShader: `varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);}`
  }));
  m.frustumCulled = false; outdoors.add(m); return m;
}
export const WIND_DIR = [0.8, 0.6];                 /* the way the grass leans: away from the valley */
let near, far, flowers;
export function buildGrass() {
  /* each patch sits ahead of where I look (updateGrass), so few blades lie behind me */
  near = grassLayer(MAXN.near, 20, 1, 0.42, 0.78);
  far = grassLayer(MAXN.far, 72, 3.4, 0.5, 0.95, false, true);
  flowers = grassLayer(MAXN.flow, 40, 1, 0.5, 0.95, true);
  onQuality(q => { near.geometry.instanceCount = q.near; far.geometry.instanceCount = q.far; flowers.geometry.instanceCount = q.flow; });
}
const fw = new THREE.Vector3();
export function updateGrass(px, pz, fx, fz) {
  const ahead = U.uFP.value ? 5.5 : 2.5;           /* from behind the walker the camera stands back: keep grass under it */
  near.material.uniforms.uCenter.value.set(px + fx * ahead, pz + fz * ahead);
  far.material.uniforms.uCenter.value.set(px + fx * 28, pz + fz * 28);
  flowers.material.uniforms.uCenter.value.set(px + fx * 14, pz + fz * 14);
  /* the wedge the eye sees: half the level field of view, widened as the eye looks down, and a margin for the blades' lean */
  camera.getWorldDirection(fw); const h = Math.hypot(fw.x, fw.z), pitch = Math.asin(Math.max(-1, Math.min(1, fw.y)));
  const half = Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) + 0.35 + 0.7 * Math.abs(pitch);
  if (h < 0.2 || half >= Math.PI) CULL.value.set(0, -1, -2, 3); else CULL.value.set(fw.x / h, fw.z / h, Math.cos(half), 3);
}
