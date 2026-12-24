/* land: the shape of the ground, in JS and in GLSL (kept the same on purpose), and the painted ground itself.
   world/map.js flattens spots (flat), wears dirt discs (clearing) and dirt paths (path), raises hills (hill) and cuts
   level benches (bench) before the ground is built. The deer trail, the ridge it follows and the bed of the stream are
   part of the land itself. JS knows every shape; the shaders are sent only the few nearest the walker (landNear). */
import { THREE, clamp, sm } from '../core/base.js';
import { U, COMMON, NOISE } from '../core/gfx.js';

const NF = 4, NC = 6, NS = 6, NH = 3, NB = 6;
const FAR = 1e5;
U.uFlat = { value: Array.from({ length: NF }, () => new THREE.Vector4(FAR, FAR, 1, 2)) };     /* x, z, r0 (flat inside), r1 (full height outside) */
U.uClear = { value: Array.from({ length: NC }, () => new THREE.Vector4(FAR, FAR, 1, 0)) };    /* x, z, r, 0 */
U.uSegA = { value: Array.from({ length: NS }, () => new THREE.Vector4(FAR, FAR, FAR, FAR)) }; /* ax, az, bx, bz */
U.uSegW = { value: new Array(NS).fill(1) };
U.uHill = { value: Array.from({ length: NH }, () => new THREE.Vector4(FAR, FAR, 1, 0)) };     /* x, z, r, h */
U.uBenA = { value: Array.from({ length: NB }, () => new THREE.Vector4(FAR, FAR, 1, 1)) };     /* cx, cz, half width, half depth */
U.uBenB = { value: Array.from({ length: NB }, () => new THREE.Vector2(0, 1)) };               /* y, how soft the edge is */
U.uRoad = { value: new THREE.Vector2(-135, 30) };                                             /* the deer trail runs between these two z */
const FLATS = [], CLEARS = [], SEGS = [], HILLS = [], BENCHES = [];
let dirty = true;
export function flat(x, z, r0, r1) { FLATS.push([x, z, r0, r1]); dirty = true; }
export function clearing(x, z, r) { CLEARS.push([x, z, r]); dirty = true; }
export function path(ax, az, bx, bz, w = 0.9) { SEGS.push([ax, az, bx, bz, w]); dirty = true; }
/* a round hill, h high at its crown, gone at r */
export function hill(x, z, r, h) { HILLS.push([x, z, r, h]); dirty = true; }
/* a level bench w wide (x) and d deep (z) at height y: a terrace, a yard */
export function bench(cx, cz, w, d, y, soft = 1.6) { BENCHES.push([cx, cz, w / 2, d / 2, y, soft]); dirty = true; }

/* the deer trail wanders along the back of the ridge; the land is shaped round it: it falls away to the west into a
   wide valley where the stream runs, rises wooded to the east, and steps down toward the north */
export const pathX = z => 2.2 * Math.sin(z * 0.09) + 1.2 * Math.sin(z * 0.043 + 1);
export const streamX = z => pathX(z) - 78 + 7 * Math.sin(z * 0.045);
export function hgt(x, z) {
  const d = x - pathX(z), amp = 0.25 + 2.6 * sm(14, 80, Math.abs(d));
  let n = (Math.sin(x * 0.071 + 1.3) * Math.cos(z * 0.063 - 0.4) + 0.5 * Math.sin(x * 0.153 - z * 0.117 + 2.1)) * amp;
  for (let i = 0; i < FLATS.length; i++) { const f = FLATS[i]; n *= sm(f[2], f[3], Math.hypot(x - f[0], z - f[1])); }
  const u = Math.max(0, -d - 6);                                         /* steep off the shoulder, easing toward the valley floor */
  let h = n - 17 * (1 - Math.exp(-u * u / (u + 6) / 28)) + 9 * sm(105, 230, -d) + 5 * sm(9, 70, d) - 3.2 * sm(22, 44, -z);
  for (let i = 0; i < HILLS.length; i++) { const q = HILLS[i], t = Math.hypot(x - q[0], z - q[1]) / q[2]; if (t < 1) { const k = 1 - t * t; h += q[3] * k * k; } }
  const sd = d + 78 - 7 * Math.sin(z * 0.045); h -= Math.exp(-sd * sd / 12.5);          /* the bed of the stream */
  for (let i = 0; i < BENCHES.length; i++) { const b = BENCHES[i], k = (1 - sm(b[2], b[2] + b[5], Math.abs(x - b[0]))) * (1 - sm(b[3], b[3] + b[5], Math.abs(z - b[1]))); if (k > 0) h += (b[4] - h) * k; }
  return h;
}
/* how much this spot is under trees: 0 open ridge, 1 the woods */
export function woodsAt(x, z) { return Math.max(sm(25, 32, z), sm(8, 17, x - pathX(z))); }
const segD = (x, z, s) => { const dx = s[2] - s[0], dz = s[3] - s[1], t = clamp(((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz), 0, 1); return Math.hypot(x - s[0] - dx * t, z - s[1] - dz * t); };
/* is this spot worn to dirt (for footsteps) */
export function onDirt(x, z) {
  if (Math.abs(x - pathX(z)) < 0.6 && z > U.uRoad.value.x && z < U.uRoad.value.y) return true;
  for (let i = 0; i < CLEARS.length; i++) { const c = CLEARS[i]; if (Math.hypot(x - c[0], z - c[1]) < c[2]) return true; }
  for (let i = 0; i < SEGS.length; i++) if (segD(x, z, SEGS[i]) < SEGS[i][4]) return true;
  return false;
}
/* send the shaders the few shapes nearest the walker. Cheap; call every frame */
let nx = 1e9, nz = 1e9;
const pick = (list, n, key) => list.length <= n ? list : list.map(o => [key(o), o]).sort((a, b) => a[0] - b[0]).slice(0, n).map(o => o[1]);
export function landNear(x, z) {
  if (!dirty && Math.hypot(x - nx, z - nz) < 3) return; dirty = false; nx = x; nz = z;
  const f = pick(FLATS, NF, o => Math.hypot(x - o[0], z - o[1]) - o[3]), c = pick(CLEARS, NC, o => Math.hypot(x - o[0], z - o[1]) - o[2]), s = pick(SEGS, NS, o => segD(x, z, o) - o[4]);
  const hl = pick(HILLS, NH, o => Math.hypot(x - o[0], z - o[1]) - o[2]), b = pick(BENCHES, NB, o => Math.max(Math.abs(x - o[0]) - o[2], Math.abs(z - o[1]) - o[3]));
  for (let i = 0; i < NF; i++) { const o = f[i]; if (o) U.uFlat.value[i].set(o[0], o[1], o[2], o[3]); else U.uFlat.value[i].set(FAR, FAR, 1, 2); }
  for (let i = 0; i < NC; i++) { const o = c[i]; if (o) U.uClear.value[i].set(o[0], o[1], o[2], 0); else U.uClear.value[i].set(FAR, FAR, 1, 0); }
  for (let i = 0; i < NS; i++) { const o = s[i]; if (o) { U.uSegA.value[i].set(o[0], o[1], o[2], o[3]); U.uSegW.value[i] = o[4]; } else U.uSegA.value[i].set(FAR, FAR, FAR + 1, FAR); }
  for (let i = 0; i < NH; i++) { const o = hl[i]; if (o) U.uHill.value[i].set(o[0], o[1], o[2], o[3]); else U.uHill.value[i].set(FAR, FAR, 1, 0); }
  for (let i = 0; i < NB; i++) { const o = b[i]; if (o) { U.uBenA.value[i].set(o[0], o[1], o[2], o[3]); U.uBenB.value[i].set(o[4], o[5]); } else U.uBenA.value[i].set(FAR, FAR, 1, 1); }
}
export const LAND = `
uniform vec4 uFlat[${NF}];uniform vec4 uClear[${NC}];uniform vec4 uSegA[${NS}];uniform float uSegW[${NS}];uniform vec2 uRoad;
uniform vec4 uHill[${NH}];uniform vec4 uBenA[${NB}];uniform vec2 uBenB[${NB}];
float pathX(float z){return 2.2*sin(z*.09)+1.2*sin(z*.043+1.);}
float hgt(vec2 p){
  float d=p.x-pathX(p.y),amp=.25+2.6*smoothstep(14.,80.,abs(d));
  float n=(sin(p.x*.071+1.3)*cos(p.y*.063-.4)+.5*sin(p.x*.153-p.y*.117+2.1))*amp;
  for(int i=0;i<${NF};i++)n*=smoothstep(uFlat[i].z,uFlat[i].w,length(p-uFlat[i].xy));
  float u=max(0.,-d-6.);
  float h=n-17.*(1.-exp(-u*u/(u+6.)/28.))+9.*smoothstep(105.,230.,-d)+5.*smoothstep(9.,70.,d)-3.2*smoothstep(22.,44.,-p.y);
  for(int i=0;i<${NH};i++){float t=length(p-uHill[i].xy)/uHill[i].z;float k=max(1.-t*t,0.);h+=uHill[i].w*k*k;}
  float sd=d+78.-7.*sin(p.y*.045);h-=exp(-sd*sd/12.5);
  for(int i=0;i<${NB};i++){vec2 q=abs(p-uBenA[i].xy);float k=(1.-smoothstep(uBenA[i].z,uBenA[i].z+uBenB[i].y,q.x))*(1.-smoothstep(uBenA[i].w,uBenA[i].w+uBenB[i].y,q.y));h=mix(h,uBenB[i].x,k);}
  return h;}
float woodsAt(vec2 p){return max(smoothstep(25.,32.,p.y),smoothstep(8.,17.,p.x-pathX(p.y)));}
float pathMask(vec2 p){
  float m=(1.-smoothstep(.2,.85,abs(p.x-pathX(p.y))))*smoothstep(uRoad.x-5.,uRoad.x,p.y)*(1.-smoothstep(uRoad.y,uRoad.y+5.,p.y))*.47;
  for(int i=0;i<${NC};i++)m=max(m,1.-smoothstep(uClear[i].z*.66,uClear[i].z,length(p-uClear[i].xy)));
  for(int i=0;i<${NS};i++){vec2 a=uSegA[i].xy,b=uSegA[i].zw-a;float t=clamp(dot(p-a,b)/dot(b,b),0.,1.);
    m=max(m,1.-smoothstep(uSegW[i]*.55,uSegW[i]*1.15,length(p-a-b*t)));}
  return m;}
`;

/* the ground: small cells near its middle, big ones far off. The middle follows the walker (groundFollow), a few
   thousand points a frame, so every zone has small cells underfoot and no frame pays for the whole sheet. */
export let ground = null;
/* opt-in looks for the ground (the scenes set them; 0 draws as before): sun, light and shade on the shape of the hills;
   gust, the waves of wind seen far off; t, their clock */
export const LANDFX = { sun: { value: 0 }, gust: { value: 0 }, t: { value: 0 } };
const GN = 100, wp = u => Math.sign(u) * Math.pow(Math.abs(u), 1.6) * 380;
const G0 = { cx: 0, cz: -5, job: null };
export function buildGround() {
  const g = new THREE.PlaneGeometry(2, 2, GN, GN); g.rotateX(-Math.PI / 2);
  const P = g.attributes.position; G0.u = new Float32Array(P.count * 2);
  for (let i = 0; i < P.count; i++) { const ux = wp(P.getX(i)), uz = wp(P.getZ(i)); G0.u[i * 2] = ux; G0.u[i * 2 + 1] = uz; const x = ux + G0.cx, z = uz + G0.cz; P.setXYZ(i, x, hgt(x, z), z); }
  ground = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { ...U, uLSun: LANDFX.sun, uLGust: LANDFX.gust, uLT: LANDFX.t },
    vertexShader: `varying vec3 vW;varying vec3 vLN;uniform float uLSun;${LAND}
void main(){vW=position;vLN=vec3(0.,1.,0.);
  if(uLSun>0.){vec2 p=position.xz;float e=1.2+length(p-cameraPosition.xz)*.02;vLN=normalize(vec3(hgt(p-vec2(e,0.))-hgt(p+vec2(e,0.)),2.*e,hgt(p-vec2(0.,e))-hgt(p+vec2(0.,e))));}
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 vW;varying vec3 vLN;uniform float uLSun,uLGust,uLT;${COMMON}${LAND}${NOISE}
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
  /* opt-in (the scenes; 0 everywhere else): the hills take the sun in soft toon bands, warm on the lit side and cool in
     the lee, and the long gusts that roll over the grass show far off as lighter waves on the land (grass.js GRASSFX.gust) */
  if(uLSun>0.){float nl=dot(normalize(vLN),uSunDir)*.5+.5;float bd=smoothstep(.5,.6,nl)*.55+smoothstep(.7,.78,nl)*.45;
    c*=mix(vec3(1.),mix(uShadow*1.3+vec3(.05,.06,.1),uLight*1.32,bd),uLSun*.75);}
  if(uLGust>0.){float gw=dot(p,vec2(.8,.6))*.16-uLT*1.25+sin(p.x*.03+p.y*.021)*2.2+sin(dot(p,vec2(-.6,.8))*.045+uLT*.2)*1.6;
    c+=c*pow(.5+.5*sin(gw),4.)*(.55+.45*sin(dot(p,vec2(-.6,.8))*.07+uLT*.15))*uLGust*.35*(1.-smoothstep(.25,.6,pm));}
  float d=length(p-uPlayer.xz);c*=1.-.34*(1.-smoothstep(.15,.62,d))*uPlayer.y;
  float fl=fireAt(vW);c+=c*uFireCol*fl*1.7+uFireCol*fl*fl*.12;
  gl_FragColor=vec4(applyFog(c,vW),1.);
}`
  }));
  ground.frustumCulled = false; return ground;
}
export function groundFollow(x, z, now) {
  if (!ground) return; const P = ground.geometry.attributes.position, j = G0.job;
  if (!j) {
    if (Math.hypot(x - G0.cx, z - G0.cz) < 22) return;
    G0.job = { cx: Math.round(x / 8) * 8, cz: Math.round(z / 8) * 8, i: 0, a: new Float32Array(P.count * 3) }; if (!now) return;
  }
  const k = G0.job, n = now ? P.count : Math.min(P.count, k.i + 5200), u = G0.u, a = k.a;
  for (let i = k.i; i < n; i++) { const px = u[i * 2] + k.cx, pz = u[i * 2 + 1] + k.cz; a[i * 3] = px; a[i * 3 + 1] = hgt(px, pz); a[i * 3 + 2] = pz; }
  k.i = n;
  if (n >= P.count) { P.array.set(a); P.needsUpdate = true; G0.cx = k.cx; G0.cz = k.cz; G0.job = null; }
}
