/* land: the shape of the ground, in JS and in GLSL (kept the same on purpose), and the painted ground itself.
   Regions flatten spots (flat), wear dirt discs (clearing) and dirt paths (path) before the ground is built. */
import { THREE, clamp, sm } from '../core/base.js';
import { U, COMMON, NOISE } from '../core/gfx.js';

const NF = 4, NC = 6, NS = 6;
const FAR = 1e5;
U.uFlat = { value: Array.from({ length: NF }, () => new THREE.Vector4(FAR, FAR, 1, 2)) };     /* x, z, r0 (flat inside), r1 (full height outside) */
U.uClear = { value: Array.from({ length: NC }, () => new THREE.Vector4(FAR, FAR, 1, 0)) };    /* x, z, r, 0 */
U.uSegA = { value: Array.from({ length: NS }, () => new THREE.Vector4(FAR, FAR, FAR, FAR)) }; /* ax, az, bx, bz */
U.uSegW = { value: new Array(NS).fill(1) };
U.uRoad = { value: new THREE.Vector2(-14.5, -12) };                                           /* where the winding road fades out, going north */
let nf = 0, nc = 0, ns = 0;
export function flat(x, z, r0, r1) { if (nf < NF) U.uFlat.value[nf++].set(x, z, r0, r1); }
export function clearing(x, z, r) { if (nc < NC) U.uClear.value[nc++].set(x, z, r, 0); }
export function path(ax, az, bx, bz, w = 0.9) { if (ns < NS) { U.uSegW.value[ns] = w; U.uSegA.value[ns++].set(ax, az, bx, bz); } }

export const pathX = z => -1.6 * Math.sin(z * 0.11);
export function hgt(x, z) {
  const r = Math.hypot(x, z - 4), amp = 0.22 + 3.2 * sm(26, 95, r);
  let n = (Math.sin(x * 0.071 + 1.3) * Math.cos(z * 0.063 - 0.4) + 0.5 * Math.sin(x * 0.153 - z * 0.117 + 2.1)) * amp;
  for (let i = 0; i < nf; i++) { const f = U.uFlat.value[i]; n *= sm(f.z, f.w, Math.hypot(x - f.x, z - f.y)); }
  return n;
}
const segD = (x, z, s) => { const dx = s.z - s.x, dz = s.w - s.y, t = clamp(((x - s.x) * dx + (z - s.y) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - s.x - dx * t, z - s.y - dz * t); };
/* is this spot worn to dirt (for footsteps) */
export function onDirt(x, z) {
  if (Math.abs(x - pathX(z)) < 1.1 && z > U.uRoad.value.y) return true;
  for (let i = 0; i < nc; i++) { const c = U.uClear.value[i]; if (Math.hypot(x - c.x, z - c.y) < c.z) return true; }
  for (let i = 0; i < ns; i++) if (segD(x, z, U.uSegA.value[i]) < U.uSegW.value[i]) return true;
  return false;
}
export const LAND = `
uniform vec4 uFlat[${NF}];uniform vec4 uClear[${NC}];uniform vec4 uSegA[${NS}];uniform float uSegW[${NS}];uniform vec2 uRoad;
float pathX(float z){return -1.6*sin(z*.11);}
float hgt(vec2 p){
  float r=length(p-vec2(0.,4.)),amp=.22+3.2*smoothstep(26.,95.,r);
  float n=(sin(p.x*.071+1.3)*cos(p.y*.063-.4)+.5*sin(p.x*.153-p.y*.117+2.1))*amp;
  for(int i=0;i<${NF};i++)n*=smoothstep(uFlat[i].z,uFlat[i].w,length(p-uFlat[i].xy));
  return n;}
float pathMask(vec2 p){
  float m=(1.-smoothstep(.7,1.45,abs(p.x-pathX(p.y))))*smoothstep(uRoad.x,uRoad.y,p.y);
  for(int i=0;i<${NC};i++)m=max(m,1.-smoothstep(uClear[i].z*.66,uClear[i].z,length(p-uClear[i].xy)));
  for(int i=0;i<${NS};i++){vec2 a=uSegA[i].xy,b=uSegA[i].zw-a;float t=clamp(dot(p-a,b)/dot(b,b),0.,1.);
    m=max(m,1.-smoothstep(uSegW[i]*.55,uSegW[i]*1.15,length(p-a-b*t)));}
  return m;}
`;

export let ground = null;
export function buildGround() {
  const g = new THREE.PlaneGeometry(700, 700, 140, 140); g.rotateX(-Math.PI / 2);
  const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, hgt(P.getX(i), P.getZ(i)));
  ground = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...U },
    vertexShader: `varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 vW;${COMMON}${LAND}${NOISE}
void main(){
  vec2 p=vW.xz;float n=noise(p*.33)*.6+noise(p*1.4)*.4;
  float hue=sin(p.x*.21+sin(p.y*.17)*1.7)*.5+.5;
  vec3 g=mix(vec3(.2,.31,.2),mix(vec3(.36,.47,.26),vec3(.5,.5,.24),hue*.6),.35+.3*floor(n*4.)/4.);
  float gust=smoothstep(.2,1.,sin(dot(p,vec2(.8,.6))*.11-uTime*.9+sin(p.x*.045+p.y*.03)*2.5));
  g*=mix(uShadow,uLight,.42+gust*.12*uWind);
  vec3 dirt=mix(vec3(.43,.34,.22),vec3(.72,.6,.42),floor(n*3.+.5)/3.)*mix(uShadow,uLight,.62);
  float pm=pathMask(p+vec2(noise(p*1.1)-.5,noise(p*.9+7.)-.5)*.9);
  vec3 c=mix(g,dirt,smoothstep(.25,.6,pm));
  float d=length(p-uPlayer.xz);c*=1.-.34*(1.-smoothstep(.15,.62,d))*uPlayer.y;
  float fl=fireAt(vW);c+=c*uFireCol*fl*1.7+uFireCol*fl*fl*.12;
  gl_FragColor=vec4(applyFog(c,vW),1.);
}`
  }));
  ground.frustumCulled = false; return ground;
}
