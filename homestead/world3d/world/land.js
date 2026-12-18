/* land: the shape of the ground, in JS and in GLSL (kept the same on purpose), and the painted ground itself.
   Regions flatten spots (flat), wear dirt discs (clearing) and dirt paths (path) before the ground is built.
   The deer trail and the ridge it follows are part of the land itself. */
import { THREE, clamp, sm } from '../core/base.js';
import { U, COMMON, NOISE } from '../core/gfx.js';

const NF = 4, NC = 6, NS = 6;
const FAR = 1e5;
U.uFlat = { value: Array.from({ length: NF }, () => new THREE.Vector4(FAR, FAR, 1, 2)) };     /* x, z, r0 (flat inside), r1 (full height outside) */
U.uClear = { value: Array.from({ length: NC }, () => new THREE.Vector4(FAR, FAR, 1, 0)) };    /* x, z, r, 0 */
U.uSegA = { value: Array.from({ length: NS }, () => new THREE.Vector4(FAR, FAR, FAR, FAR)) }; /* ax, az, bx, bz */
U.uSegW = { value: new Array(NS).fill(1) };
U.uRoad = { value: new THREE.Vector2(-58, 30) };                                              /* the deer trail runs between these two z */
let nf = 0, nc = 0, ns = 0;
export function flat(x, z, r0, r1) { if (nf < NF) U.uFlat.value[nf++].set(x, z, r0, r1); }
export function clearing(x, z, r) { if (nc < NC) U.uClear.value[nc++].set(x, z, r, 0); }
export function path(ax, az, bx, bz, w = 0.9) { if (ns < NS) { U.uSegW.value[ns] = w; U.uSegA.value[ns++].set(ax, az, bx, bz); } }

/* the deer trail wanders along the back of the ridge; the land is shaped round it: it falls away to the west into a
   wide valley, rises wooded to the east, and steps down toward the north */
export const pathX = z => 2.2 * Math.sin(z * 0.09) + 1.2 * Math.sin(z * 0.043 + 1);
export function hgt(x, z) {
  const d = x - pathX(z), amp = 0.25 + 2.6 * sm(14, 80, Math.abs(d));
  let n = (Math.sin(x * 0.071 + 1.3) * Math.cos(z * 0.063 - 0.4) + 0.5 * Math.sin(x * 0.153 - z * 0.117 + 2.1)) * amp;
  for (let i = 0; i < nf; i++) { const f = U.uFlat.value[i]; n *= sm(f.z, f.w, Math.hypot(x - f.x, z - f.y)); }
  const u = Math.max(0, -d - 6);                                         /* steep off the shoulder, easing toward the valley floor */
  return n - 17 * (1 - Math.exp(-u * u / (u + 6) / 28)) + 9 * sm(105, 230, -d) + 5 * sm(9, 70, d) - 3.2 * sm(22, 44, -z);
}
/* how much this spot is under trees: 0 open ridge, 1 the woods */
export function woodsAt(x, z) { return Math.max(sm(25, 32, z), sm(8, 17, x - pathX(z))); }
const segD = (x, z, s) => { const dx = s.z - s.x, dz = s.w - s.y, t = clamp(((x - s.x) * dx + (z - s.y) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - s.x - dx * t, z - s.y - dz * t); };
/* is this spot worn to dirt (for footsteps) */
export function onDirt(x, z) {
  if (Math.abs(x - pathX(z)) < 0.6 && z > U.uRoad.value.x && z < U.uRoad.value.y) return true;
  for (let i = 0; i < nc; i++) { const c = U.uClear.value[i]; if (Math.hypot(x - c.x, z - c.y) < c.z) return true; }
  for (let i = 0; i < ns; i++) if (segD(x, z, U.uSegA.value[i]) < U.uSegW.value[i]) return true;
  return false;
}
export const LAND = `
uniform vec4 uFlat[${NF}];uniform vec4 uClear[${NC}];uniform vec4 uSegA[${NS}];uniform float uSegW[${NS}];uniform vec2 uRoad;
float pathX(float z){return 2.2*sin(z*.09)+1.2*sin(z*.043+1.);}
float hgt(vec2 p){
  float d=p.x-pathX(p.y),amp=.25+2.6*smoothstep(14.,80.,abs(d));
  float n=(sin(p.x*.071+1.3)*cos(p.y*.063-.4)+.5*sin(p.x*.153-p.y*.117+2.1))*amp;
  for(int i=0;i<${NF};i++)n*=smoothstep(uFlat[i].z,uFlat[i].w,length(p-uFlat[i].xy));
  float u=max(0.,-d-6.);
  return n-17.*(1.-exp(-u*u/(u+6.)/28.))+9.*smoothstep(105.,230.,-d)+5.*smoothstep(9.,70.,d)-3.2*smoothstep(22.,44.,-p.y);}
float woodsAt(vec2 p){return max(smoothstep(25.,32.,p.y),smoothstep(8.,17.,p.x-pathX(p.y)));}
float pathMask(vec2 p){
  float m=(1.-smoothstep(.2,.85,abs(p.x-pathX(p.y))))*smoothstep(uRoad.x-5.,uRoad.x,p.y)*(1.-smoothstep(uRoad.y,uRoad.y+5.,p.y))*.47;
  for(int i=0;i<${NC};i++)m=max(m,1.-smoothstep(uClear[i].z*.66,uClear[i].z,length(p-uClear[i].xy)));
  for(int i=0;i<${NS};i++){vec2 a=uSegA[i].xy,b=uSegA[i].zw-a;float t=clamp(dot(p-a,b)/dot(b,b),0.,1.);
    m=max(m,1.-smoothstep(uSegW[i]*.55,uSegW[i]*1.15,length(p-a-b*t)));}
  return m;}
`;

export let ground = null;
export function buildGround() {
  const g = new THREE.PlaneGeometry(2, 2, 170, 170); g.rotateX(-Math.PI / 2);
  const P = g.attributes.position, wp = u => Math.sign(u) * Math.pow(Math.abs(u), 1.6) * 380;          /* small cells near the trail, big ones far off */
  for (let i = 0; i < P.count; i++) { const x = wp(P.getX(i)), z = wp(P.getZ(i)) - 5; P.setXYZ(i, x, hgt(x, z), z); }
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
  float wd=woodsAt(p+vec2(noise(p*.21)-.5,noise(p*.17+3.)-.5)*7.);
  vec3 litter=mix(vec3(.3,.25,.16),vec3(.42,.36,.2),floor(n*3.+.5)/3.)*mix(uShadow,uLight,.46);
  g=mix(g,mix(litter,g,.32+.25*step(.62,noise(p*.5+11.))),wd*.9);
  vec3 c=mix(g,dirt,smoothstep(.25,.6,pm));
  float d=length(p-uPlayer.xz);c*=1.-.34*(1.-smoothstep(.15,.62,d))*uPlayer.y;
  float fl=fireAt(vW);c+=c*uFireCol*fl*1.7+uFireCol*fl*fl*.12;
  gl_FragColor=vec4(applyFog(c,vW),1.);
}`
  }));
  ground.frustumCulled = false; return ground;
}
