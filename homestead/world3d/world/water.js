/* water: the stream, one ribbon along the fold of the valley. From the ridge it is a thread of light. At the bank it
   is a moving surface over a bed of stones. Once I can see under water (sense_water) the surface clears: stones, and
   the slow shapes of fish. No one is reflected in it. api.water() gives it to a region. */
import { THREE, clamp } from '../core/base.js';
import { U, COMMON, NOISE } from '../core/gfx.js';
import { hgt, streamX } from './land.js';
import { outdoors } from './sky.js';

/* opt-in light on the water (the scenes set it; 0 draws as before): its strength and its clock */
export const WATERFX = { k: { value: 0 }, t: { value: 0 } };
let mesh = null, low = 0, lowWant = 0;
const REV = { x: 0, z: 0, r: 0, t: 99, off: 0 };
const W = {
  get mesh() { return mesh; },
  x: streamX,                                             /* the middle of the stream at a z */
  y: z => hgt(streamX(z), z) + 0.6 - low * 0.35,          /* the height of the surface there */
  bed: z => hgt(streamX(z), z),
  half: z => 3.4 - low * 1.5,                             /* half its width at the surface */
  over: (x, z) => Math.abs(x - streamX(z)) < 3.4 - low * 1.5 && hgt(x, z) < hgt(streamX(z), z) + 0.6 - low * 0.35,     /* is this spot under water */
  depth: (x, z) => Math.max(0, hgt(streamX(z), z) + 0.6 - low * 0.35 - hgt(x, z)),
  low(k) { lowWant = clamp(k, 0, 1); },
  back(x, z, r = 9, secs = 2.6) { REV.x = x; REV.z = z; REV.r = r; REV.t = 0; REV.secs = secs; },     /* for one breath the water here runs the other way */
  get backing() { return REV.t < (REV.secs || 0); },                   /* the evening drop: 0 full, 1 low */
  get clear() { return mesh ? mesh.material.uniforms.uClear.value : 0; }
};
export const water = () => W;
export function buildWater() {
  const pos = [], uv = [], idx = []; let k = 0;
  for (let z = 130; z >= -230; z -= 3) { const x = streamX(z), w = 4.6, y = hgt(x, z) + 0.6; pos.push(x - w, y, z, x + w, y, z); uv.push(-1, z, 1, z); if (k) idx.push(k * 2 - 2, k * 2 - 1, k * 2, k * 2, k * 2 - 1, k * 2 + 1); k++; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uWSheen: WATERFX.k, uWSheenT: WATERFX.t, uClear: { value: 0 }, uLow: { value: 0 }, uRev: { value: new THREE.Vector3(0, 0, 1) }, uRevOff: { value: 0 } }, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vW;varying vec2 vU;uniform float uLow;void main(){vU=uv;vec3 p=position;p.y-=uLow*.35;vW=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec3 vW;varying vec2 vU;uniform float uClear,uRevOff,uWSheen,uWSheenT;uniform vec3 uRev;${COMMON}${NOISE}
void main(){
  float d=length(vW-cameraPosition);
  /* far off: a thread of light */
  float s=.82+.18*sin(vW.z*.9+uTime*1.6);
  vec3 farc=mix(vec3(.62,.76,.86),vec3(1.,.97,.9),.45)*uLight*s+uGlowCol*.2;
  /* near: moving water. Broken where it is shallow (the riffles), smooth and dark in the pools */
  float rk=uRevOff==0.?0.:smoothstep(uRev.z,uRev.z*.35,length(vW.xz-uRev.xy));
  vec2 q=vec2(vW.x*1.3,vW.z*.6+uTime*.55-rk*uRevOff);
  float rip=noise(q*2.2)*.6+noise(q*5.+vec2(0.,uTime*.8-rk*uRevOff*1.45))*.4;
  float riff=smoothstep(.35,.8,sin(vW.z*.39+1.2)*.5+.5);
  float glint=smoothstep(mix(.74,.56,riff),.9,rip);
  vec3 deep=mix(vec3(.2,.34,.36),vec3(.36,.52,.5),riff)*mix(uShadow,uLight,.6);
  vec3 near=deep+vec3(1.,.97,.88)*glint*uLight*.55+uGlowCol*.1;
  /* seen through: the stones of the bed, and fish holding in the slow water */
  vec2 sp=vW.xz*1.7;vec2 ci=floor(sp),cf=fract(sp)-.5;float st=smoothstep(.46,.3,length(cf+vec2(hash(ci)-.5,hash(ci+7.)-.5)*.3));
  vec3 bed=mix(vec3(.34,.3,.24),vec3(.62,.56,.46),st*(.5+.5*hash(ci+3.)))*mix(uShadow,uLight,.55);
  float cx=vU.x*4.6,fish=0.;for(int i=0;i<3;i++){float fi=float(i);float fx=sin(uTime*.31+fi*2.1)*1.6;float lz=mod(vW.z+uTime*(.25+fi*.1)+fi*23.,46.)-23.;
    fish=max(fish,smoothstep(1.,.5,length(vec2((cx-fx)*2.6,lz*.9))));}
  bed=mix(bed,bed*.45,fish*(1.-riff));
  near=mix(near,bed+vec3(1.,.97,.88)*glint*uLight*.22,uClear*.78);
  /* opt-in (the scenes; 0 everywhere else): light that moves on the water in soft bands, and sparks in faint colours */
  if(uWSheen>0.){float tt=uWSheenT;float ca=sin(vW.x*2.3+sin(vW.z*1.3+tt*.7)*1.6+tt*.9)*sin(vW.z*1.9-tt*.6+sin(vW.x*1.1+tt*.3)*1.3);
    vec3 iri=.62+.38*cos(6.2832*(vec3(0.,.33,.67)+vW.z*.05+vW.x*.08+tt*.03));
    near+=(uLight*.5+iri*.4)*smoothstep(.62,.98,ca)*.22*uWSheen;
    vec2 gp=floor(vW.xz*3.);float sp=hash(gp);float tw=pow(max(sin(tt*2.+sp*60.),0.),14.)*step(.82,sp)*smoothstep(.2,.05,length(fract(vW.xz*3.)-.5));
    near+=iri*uLight*tw*.8*uWSheen;farc+=iri*.08*uWSheen;}
  vec3 c=mix(near,farc,smoothstep(26.,70.,d));
  float edge=smoothstep(1.,.72,abs(vU.x));
  float a=mix(.9-.25*uClear,1.,smoothstep(26.,70.,d))*edge;
  gl_FragColor=vec4(applyFog(c,vW),a);
}` }));
  mesh.frustumCulled = false; mesh.renderOrder = 2; outdoors.add(mesh); return mesh;
}
export function updateWater(dt, f) {
  if (!mesh) return; const u = mesh.material.uniforms;
  u.uClear.value += ((f.sense_water ? 1 : 0) - u.uClear.value) * Math.min(1, dt * 0.3);
  low += (lowWant - low) * Math.min(1, dt * 0.15); u.uLow.value = low;
  /* the water runs back for a breath (rate -0.55 where it was +0.55), then quietly catches itself up again */
  if (REV.t < 99) { REV.t += dt; const on = REV.t < REV.secs; REV.off += on ? dt * 1.1 * Math.min(1, REV.t * 2, (REV.secs - REV.t) * 2) : -dt * 0.2; if (!on && REV.off <= 0) { REV.off = 0; REV.t = 99; }
    u.uRev.value.set(REV.x, REV.z, REV.r); }
  u.uRevOff.value = REV.off;
}
