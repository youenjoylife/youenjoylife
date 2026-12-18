/* paint: the toon look. A builder bakes simple forms into one buffer with a colour per vertex, an outward direction for
   the ink hull, and a sway weight for leaves. One material draws banded light with tinted shadows; its twin draws the ink. */
import { THREE, C, RM, clamp, sm, rnd } from '../core/base.js';
import { U, COMMON } from '../core/gfx.js';

export class Builder {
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
    if (g !== geom) g.dispose(); geom.dispose(); return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3));
    g.setAttribute('aOut', f(this.o, 3)); g.setAttribute('aSway', f(this.s, 1));
    g.computeBoundingSphere(); return g;
  }
}
export const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (rt, rb, h, s = 8, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open);
export const ball = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
export const shade2 = (a, b, y0, y1) => { const ca = C(a), cb = C(b), t = new THREE.Color(); return v => t.copy(ca).lerp(cb, sm(y0, y1, v.y)); };
export const vary = (h, amt = 0.06) => { const c = C(h), t = new THREE.Color(); return () => { const k = 1 + (rnd() - 0.5) * amt * 2; return t.copy(c).multiplyScalar(k); }; };

const PAINT_V = `
attribute vec3 color;attribute vec3 aOut;attribute float aSway;
varying vec3 vC;varying vec3 vN;varying vec3 vW;
${COMMON}
uniform float uOutW,uOutMin,uLean;
void main(){
  vec4 wp=modelMatrix*vec4(position,1.);
  float g=smoothstep(.2,1.,sin(dot(wp.xz,vec2(.8,.6))*.11-uTime*.9));
  wp.x+=(sin(uTime*1.1+wp.x*.3+wp.z*.2)*.1+g*.16)*aSway*uWind;
  wp.z+=(cos(uTime*.9+wp.x*.2)*.07+g*.1)*aSway*uWind;
  #ifndef HANDS
  if(uVision>0.){float hh=max(wp.y-uVisPt.y-.4,0.);vec2 to=uVisPt.xz-wp.xz;float tl=length(to)+.001;wp.xz+=to/tl*min(hh*hh*.035,tl*.6)*uVision*uLean;}
  #endif
  vN=normalize(mat3(modelMatrix)*normal);vC=color;vW=wp.xyz;
  vec4 mv=viewMatrix*wp;
  #ifdef OUTLINE
  vec3 on=normalize(mat3(viewMatrix)*mat3(modelMatrix)*aOut);
  mv.xyz+=on*clamp(-mv.z*uOutW,uOutMin,.16)*(1.+uVision*uLean*(.7+.7*sin(uTime*1.3+wp.x*.2)));
  #endif
  gl_Position=projectionMatrix*mv;
  #ifdef HANDS
  gl_Position.z=-gl_Position.w+(gl_Position.z+gl_Position.w)*.04;
  #endif
}`;
const PAINT_F = `
varying vec3 vC;varying vec3 vN;varying vec3 vW;
${COMMON}
uniform vec3 uInk;uniform float uGlowAdd,uSolid,uAlive;
void main(){
  #ifdef OUTLINE
  gl_FragColor=vec4(applyFog(mix(uInk,uInk*uShadow*1.8,.5),vW),1.);
  #else
  vec3 n=normalize(vN);
  #ifdef INSIDE
  n=-n;
  #endif
  float nl=dot(n,uSunDir)*.5+.5+n.y*.12;
  float band=smoothstep(.36,.41,nl)*.5+smoothstep(.62,.67,nl)*.5;
  vec3 c=vC*mix(uShadow,uLight,band);
  vec3 L=uFirePos-vW;float fl=fireAt(vW);
  float fb=smoothstep(-.15,.1,dot(n,normalize(L)))*.6+smoothstep(.45,.55,dot(n,normalize(L)))*.5;
  c+=vC*uFireCol*fl*(.3+fb*1.3);
  c+=vC*(uGlowAdd+uAlive*uDeep*.3);
  #ifdef GHOST
  /* someone who is here and not here: whole in the middle, thin at the edges, thinner when not looked at */
  float nv=abs(dot(n,normalize(cameraPosition-vW)));float ga=mix(.22,1.,smoothstep(.08,.62,nv))*uSolid;
  float gh=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233))+floor(uTime*GHOSTRATE)*.37)*43758.5453);
  if(gh>ga)discard;
  c=mix(c,uGlowCol*.85+c*.35,(1.-smoothstep(.08,.62,nv))*.55);
  #endif
  gl_FragColor=vec4(applyFog(c,vW),1.);
  #endif
}`;
export function paintMat(opt = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uOutW: { value: opt.w || 0.0042 }, uOutMin: { value: opt.min || 0.012 }, uInk: { value: C('#3a2430') }, uGlowAdd: { value: opt.glow || 0 }, uSolid: { value: 1 }, uAlive: { value: opt.alive || 0 }, uLean: { value: RM ? 0 : 1 } },
    vertexShader: PAINT_V, fragmentShader: PAINT_F,
    defines: Object.assign(opt.outline ? { OUTLINE: 1 } : {}, opt.hands ? { HANDS: 1 } : {}, opt.inside ? { INSIDE: 1 } : {}, opt.ghost ? { GHOST: 1, GHOSTRATE: RM ? '0.' : '18.' } : {}), side: opt.outline ? THREE.BackSide : (opt.side || THREE.FrontSide)
  });
}
export const MAT = paintMat(), MAT2 = paintMat({ side: THREE.DoubleSide }), INK = paintMat({ outline: true }), INKTHIN = paintMat({ outline: true, w: 0.0028 }), INKLEAF = paintMat({ outline: true, w: 0.0052 });
/* a painted mesh with its ink hull as a child */
export function painted(geom, ink = INK, mat = MAT) {
  const m = new THREE.Mesh(geom, mat);
  if (ink) { const o = new THREE.Mesh(geom, ink); o.frustumCulled = false; m.add(o); m.userData.ink = o; }
  return m;
}
/* a small painted thing from a function that fills a builder */
export function made(fill, ink = INKTHIN, mat = MAT) { const b = new Builder(); fill(b); return painted(b.build(), ink, mat); }
