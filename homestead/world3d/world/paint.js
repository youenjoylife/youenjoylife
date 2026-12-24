/* paint: the toon look. A builder bakes simple forms into one buffer with a colour per vertex, an outward direction for
   the ink hull, and a sway weight for leaves. One material draws banded light with tinted shadows; its twin draws the ink. */
import { THREE, C, RM, clamp, sm, rnd } from '../core/base.js';
import { U, COMMON } from '../core/gfx.js';

export class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.o = []; this.s = []; this.l = []; }
  /* opt: round (ink pushed out from the middle), sway (a weight, or a function of the vertex), ink (a wider or thinner
     ink line, carried in the length of aOut), lod (1 drawn near only, 2 drawn far only: see chunks below) */
  add(geom, m, col, opt = {}) {
    const g = geom.index ? geom.toNonIndexed() : geom, P = g.attributes.position, N = g.attributes.normal;
    const v = new THREE.Vector3(), n = new THREE.Vector3(), o = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m);
    const c0 = typeof col == 'function' ? null : C(col);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); o.copy(v);
      n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
      if (opt.round) o.normalize().applyMatrix3(nm).normalize(); else o.copy(n);
      if (opt.ink) o.multiplyScalar(opt.ink);
      v.applyMatrix4(m);
      const c = c0 || col(v, n);
      this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.o.push(o.x, o.y, o.z); this.c.push(c.r, c.g, c.b);
      this.s.push(opt.sway ? (typeof opt.sway == 'function' ? opt.sway(v) : opt.sway) : 0); this.l.push(opt.lod || 0);
    }
    if (g !== geom) g.dispose(); geom.dispose(); return this;
  }
  /* tris: which triangles to keep (a list of triangle indices); without it, all but the far-only ones */
  build(tris) {
    if (!tris) { tris = []; for (let t = 0, n = this.p.length / 9; t < n; t++) if (this.l[t * 3] != 2) tris.push(t); }
    const k = tris.length, P = new Float32Array(k * 9), N = new Float32Array(k * 9), Cc = new Float32Array(k * 9), O = new Float32Array(k * 9), Sw = new Float32Array(k * 3);
    for (let i = 0; i < k; i++) { const t = tris[i];
      for (let j = 0; j < 9; j++) { P[i * 9 + j] = this.p[t * 9 + j]; N[i * 9 + j] = this.n[t * 9 + j]; Cc[i * 9 + j] = this.c[t * 9 + j]; O[i * 9 + j] = this.o[t * 9 + j]; }
      for (let j = 0; j < 3; j++) Sw[i * 3 + j] = this.s[t * 3 + j]; }
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(a, n);
    g.setAttribute('position', f(P, 3)); g.setAttribute('normal', f(N, 3)); g.setAttribute('color', f(Cc, 3));
    g.setAttribute('aOut', f(O, 3)); g.setAttribute('aSway', f(Sw, 1));
    g.computeBoundingSphere(); return g;
  }
  /* the still land cut into square cells of the triangles keep(lod) takes: [{ geom, rect: [x0, z0, x1, z1] }]. noInk: those
     lods are given no ink (aOut of length 0) */
  chunks(cell, ox, oz, keep, noInk) {
    const cells = new Map();
    for (let t = 0, n = this.p.length / 9; t < n; t++) {
      const l = this.l[t * 3]; if (!keep(l)) continue;
      const x = (this.p[t * 9] + this.p[t * 9 + 3] + this.p[t * 9 + 6]) / 3, z = (this.p[t * 9 + 2] + this.p[t * 9 + 5] + this.p[t * 9 + 8]) / 3;
      const i = Math.floor((x - ox) / cell), j = Math.floor((z - oz) / cell), key = i + ',' + j; let c = cells.get(key); if (!c) cells.set(key, c = { t: [], rect: [ox + i * cell, oz + j * cell, ox + (i + 1) * cell, oz + (j + 1) * cell] });
      c.t.push(t);
    }
    /* the inked triangles come first, so the ink can draw just those (inked: how many) */
    return [...cells.values()].map(c => { if (noInk) c.t.sort((a, b) => noInk(this.l[a * 3]) - noInk(this.l[b * 3]));
      const g = this.build(c.t); let inked = c.t.length;
      if (noInk) { const O = g.attributes.aOut.array; for (let i = 0; i < c.t.length; i++) if (noInk(this.l[c.t[i] * 3])) { O.fill(0, i * 9, i * 9 + 9); inked = Math.min(inked, i); } }
      return { geom: g, rect: c.rect, inked }; });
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
uniform float uOutW,uOutMin,uLean,uGustK,uSheenT;
void main(){
  vec4 wp=modelMatrix*vec4(position,1.);
  float g=smoothstep(.2,1.,sin(dot(wp.xz,vec2(.8,.6))*.11-uTime*.9));
  wp.x+=(sin(uTime*1.1+wp.x*.3+wp.z*.2)*.1+g*.16)*aSway*uWind;
  wp.z+=(cos(uTime*.9+wp.x*.2)*.07+g*.1)*aSway*uWind;
  /* opt-in (the scenes): the long gusts that roll over the grass bow the leaves as they pass (grass.js GRASSFX.gust) */
  if(uGustK>0.&&aSway>0.){float gw=dot(wp.xz,vec2(.8,.6))*.16-uSheenT*1.25+sin(wp.x*.03+wp.z*.021)*2.2+sin(dot(wp.xz,vec2(-.6,.8))*.045+uSheenT*.2)*1.6;
    float G=pow(.5+.5*sin(gw),4.)*(.55+.45*sin(dot(wp.xz,vec2(-.6,.8))*.07+uSheenT*.15))*uGustK;wp.xz+=vec2(.8,.6)*G*.32*aSway;}
  #ifndef HANDS
  if(uVision>0.){float hh=max(wp.y-uVisPt.y-.4,0.);vec2 to=uVisPt.xz-wp.xz;float tl=length(to)+.001;wp.xz+=to/tl*min(hh*hh*.035,tl*.6)*uVision*uLean;}
  #endif
  vN=normalize(mat3(modelMatrix)*normal);vC=color;vW=wp.xyz;
  vec4 mv=viewMatrix*wp;
  #ifdef OUTLINE
  float la=length(aOut);if(la<.001){gl_Position=vec4(0.,0.,2.,1.);return;}          /* no ink here (Builder.chunks) */
  vec3 on=normalize(mat3(viewMatrix)*mat3(modelMatrix)*aOut);
  mv.xyz+=on*clamp(-mv.z*uOutW*la,uOutMin,.16)*(1.+uVision*uLean*(.7+.7*sin(uTime*1.3+wp.x*.2)));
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
uniform float uSheen,uSheenT,uRimK;uniform vec3 uSheenCol,uRimCol;
void main(){
  #ifdef OUTLINE
  gl_FragColor=vec4(applyFog(mix(uInk,uInk*uShadow*1.8,.5),vW),1.);
  #else
  vec3 n=normalize(vN);
  #ifdef INSIDE
  n=-n;
  #endif
  vec3 base=vC,ns=n;
  #ifdef MOSS
  /* opt-in (the scenes): stone greys are cut in facets, with moss on the faces that look up */
  if(uSheen>0.){float mx=max(vC.r,max(vC.g,vC.b)),mn=min(vC.r,min(vC.g,vC.b)),lum=dot(vC,vec3(.3,.55,.15));
    float grey=(1.-smoothstep(.13,.22,mx-mn))*smoothstep(.3,.42,lum)*(1.-smoothstep(.86,.96,lum));
    if(grey>.01){vec3 fn=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(fn,n)<0.)fn=-fn;ns=normalize(mix(n,fn,grey*.85));
      float mn2=sin(vW.x*6.1+sin(vW.z*5.3)*1.7)*cos(vW.z*5.7-vW.x*1.9)+.5*sin(vW.x*13.+vW.z*11.+vW.y*7.);
      float mp=smoothstep(.55,.85,fn.y)*smoothstep(.1,.45,mn2);
      base=mix(vC,mix(vec3(.33,.42,.22),vec3(.46,.54,.28),step(.7,mn2))*(.85+.25*lum),grey*mp*.8);}}
  #endif
  float nl=dot(ns,uSunDir)*.5+.5+ns.y*.12;
  float band=smoothstep(.36,.41,nl)*.5+smoothstep(.62,.67,nl)*.5;
  vec3 c=base*mix(uShadow,uLight,band);
  vec3 L=uFirePos-vW;float fl=fireAt(vW);
  float fb=smoothstep(-.15,.1,dot(n,normalize(L)))*.6+smoothstep(.45,.55,dot(n,normalize(L)))*.5;
  c+=base*uFireCol*fl*(.3+fb*1.3);
  c+=base*(uGlowAdd+uAlive*uDeep*.3);
  #ifndef HANDS
  /* opt-in (the scenes; 0 everywhere else): a soft iridescent rim in toon bands, a shimmer that drifts over things, and
     the fire's light breathing */
  if(uSheen>0.){vec3 V=normalize(cameraPosition-vW);float fr=1.-clamp(dot(n,V),0.,1.);
    float rim=smoothstep(.52,.74,fr)*.7+smoothstep(.8,.94,fr)*.55;
    float ph=fr*1.4+dot(vW,vec3(.045,.07,.035))+uSheenT*.04;
    vec3 iri=.58+.42*cos(6.2832*(vec3(0.,.33,.67)+ph));
    vec3 rc=mix(mix(iri,uSheenCol,.5),uRimCol*1.5,uRimK);
    c+=rc*rim*uSheen*(.42+.3*band)*(.6+.4*min(length(base),1.2))+uGlowCol*smoothstep(.3,.9,fr)*uSheen*.07;
    c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.+.12*uSheen);
    float sh=sin(dot(vW,vec3(.61,.43,.52))*1.7+uSheenT*.5)*sin(dot(vW,vec3(-.37,.81,.29))*1.1-uSheenT*.37);
    c+=base*iri*smoothstep(.5,.97,sh)*uSheen*.3;
    c+=base*uFireCol*fl*uSheen*(.22+.2*sin(uSheenT*1.3)+.08*sin(uSheenT*3.7))*(.3+fb);}
  #endif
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
/* the sheen: opt-in, shared by every paint. 0 (as homestead/world3d leaves it) draws exactly as before; the scenes set it
   (scenes/sheen.js): its strength, its tint, its own clock (still under reduced motion), and the gusts in the leaves */
export const SHEEN = { k: { value: 0 }, col: { value: C('#ffe6b0') }, t: { value: 0 }, gust: { value: 0 } };
export function paintMat(opt = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uOutW: { value: opt.w || 0.0042 }, uOutMin: { value: opt.min || 0.012 }, uInk: { value: C('#3a2430') }, uGlowAdd: { value: opt.glow || 0 }, uSolid: { value: 1 }, uAlive: { value: opt.alive || 0 }, uLean: { value: RM ? 0 : 1 },
      uSheen: SHEEN.k, uSheenCol: SHEEN.col, uSheenT: SHEEN.t, uGustK: SHEEN.gust, uRimCol: { value: C(opt.rim || '#000') }, uRimK: { value: opt.rim ? (opt.rimK || 0.8) : 0 } },
    vertexShader: PAINT_V, fragmentShader: PAINT_F,
    defines: Object.assign(opt.outline ? { OUTLINE: 1 } : {}, opt.hands ? { HANDS: 1 } : {}, opt.inside ? { INSIDE: 1 } : {}, opt.moss ? { MOSS: 1 } : {}, opt.ghost ? { GHOST: 1, GHOSTRATE: RM ? '0.' : '18.' } : {}), side: opt.outline ? THREE.BackSide : (opt.side || THREE.FrontSide)
  });
}
export const MAT = paintMat(), MAT2 = paintMat({ side: THREE.DoubleSide }), INK = paintMat({ outline: true }), INKTHIN = paintMat({ outline: true, w: 0.0028 }), INKLEAF = paintMat({ outline: true, w: 0.0052 });
export const LEAFINK = 0.0052 / 0.0042;      /* the leaves' ink, as a width on INK (opt.ink), so leaves and solids can share one draw */
/* a painted mesh with its ink hull as a child. The bounds take in the ink and the sway, so both are skipped together when
   out of sight */
export function painted(geom, ink = INK, mat = MAT) {
  const m = new THREE.Mesh(geom, mat);
  if (!geom.boundingSphere) geom.computeBoundingSphere(); if (!geom.userData.padded) { geom.boundingSphere.radius += 0.3; geom.userData.padded = true; }
  m.userData.painted = true;
  if (ink) { const o = new THREE.Mesh(geom, ink); m.add(o); m.userData.ink = o; }
  return m;
}
/* a small painted thing from a function that fills a builder */
export function made(fill, ink = INKTHIN, mat = MAT) { const b = new Builder(); fill(b); return painted(b.build(), ink, mat); }
/* small painted things far off are not drawn at all, and their ink goes sooner: a thing r across keeps its ink to
   about 10 + 40r m and itself to about 40 + 80r m (k scales both, by quality). It works by layers, not visible, so a
   region's own showing and hiding is never touched. Call each frame; it walks the scene every fourth */
const wc = new THREE.Vector3(); let cullN = 0;
export function cullPainted(root, cam, k = 1) {
  if (cullN++ % 4) return;
  root.traverseVisible(o => {
    if (!o.userData.painted || o.userData.cell || o.userData.batched) return;
    const bs = o.geometry.boundingSphere, r = bs.radius * Math.max(o.matrixWorld.getMaxScaleOnAxis(), 1e-3); if (r > 25) return;
    const d = wc.copy(bs.center).applyMatrix4(o.matrixWorld).distanceTo(cam), far = d > (40 + r * 80) * k, ink = o.userData.ink;
    o.layers.mask = far ? 2 : 1; if (ink) ink.layers.mask = far || d > (10 + r * 40) * k ? 2 : 1;
  });
}

/* small painted things that have stood still near me are drawn together, one draw for each paint (MAT, MAT2) and one more
   for its ink, instead of one or two draws each. A thing that moves, changes or is hidden leaves its batch the same frame
   and is drawn on its own again; one that has kept still for a moment joins. Only things in those two paints, with no
   ink or the usual ink, out of the camera's hands, smaller than 4 m and within near m of me. Call just before the
   render, after scene.updateMatrixWorld() */
const INKW = new Map([[INK, 1], [INKTHIN, 0.0028 / 0.0042]]), BATCHES = [MAT, MAT2].map(mat => ({ mat, mesh: null, ink: null, members: [], key: '' }));
let batchN = 0;
const sigOf = o => { const e = o.matrixWorld.elements, g = o.geometry.attributes; return e[0] + e[5] * 3 + e[10] * 7 + e[12] * 11 + e[13] * 13 + e[14] * 17 + e[1] * 19 + e[2] * 23 + e[6] * 29 + g.position.version * 31 + g.color.version * 37 + o.geometry.id * 41; };
const shown = (o, root) => { let p = o; for (; p.parent; p = p.parent) if (!p.visible) return false; return p === root && p.visible; };   /* shown, and still in the scene */
function canBatch(o, cam, near) {
  if (!o.isMesh || !o.userData.painted || o.userData.cell || o.geometry.index || !o.geometry.attributes.aSway) return false;
  const ink = o.userData.ink; if (o.children.length != (ink ? 1 : 0) || (ink && !INKW.has(ink.material))) return false;
  if (o.layers.mask & 2) return false;                                  /* far off: cullPainted has it */
  const bs = o.geometry.boundingSphere, r = bs.radius * o.matrixWorld.getMaxScaleOnAxis(); if (r > 4) return false;
  return wc.copy(bs.center).applyMatrix4(o.matrixWorld).distanceTo(cam.position) < near;
}
const okStill = (o, root) => o.userData.sig === sigOf(o) && shown(o, root);
export function batchStill(scene, cam, near = 60) {
  let broke = false;
  for (const B of BATCHES) for (const o of B.members) if (!okStill(o, scene)) { broke = true; break; }
  if (!broke && batchN++ % 15) return;
  /* who could join: in the scene, shown, not under the camera, and still since the last look */
  const cand = BATCHES.map(() => []);
  scene.traverseVisible(o => {
    if (o === cam || !o.userData.painted) return;
    const sg = sigOf(o), was = o.userData.sig; o.userData.sig = sg; const bi = BATCHES.findIndex(B => B.mat === o.material);
    if (bi >= 0 && was === sg && canBatch(o, cam, near)) { let under = false; for (let p = o.parent; p; p = p.parent) if (p === cam) { under = true; break; } if (!under) cand[bi].push(o); }
  });
  BATCHES.forEach((B, bi) => {
    const c = cand[bi];
    for (const o of B.members) if (!c.includes(o) && okStill(o, scene) && canBatch(o, cam, near + 4)) c.push(o);     /* a little give, so the edge does not flicker */
    c.sort((a, b) => (b.userData.ink ? 1 : 0) - (a.userData.ink ? 1 : 0) || a.id - b.id);
    const key = c.length < 2 ? '' : c.map(o => o.id).join(','); if (key === B.key) return; B.key = key;
    rebatch(B, scene, c);
  });
}
function rebatch(B, scene, cand) {
  for (const o of B.members) { o.userData.batched = false; o.layers.mask = 1; if (o.userData.ink) o.userData.ink.layers.mask = 1; } B.members = [];
  if (B.mesh) { B.mesh.parent.remove(B.mesh); B.mesh.geometry.dispose(); B.ink.geometry.dispose(); B.mesh = B.ink = null; }
  if (cand.length < 2) return;
  let n = 0, inked = 0; for (const o of cand) { n += o.geometry.attributes.position.count; if (o.userData.ink) inked += o.geometry.attributes.position.count; }
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Cc = new Float32Array(n * 3), O = new Float32Array(n * 3), Sw = new Float32Array(n), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  let k = 0;
  for (const o of cand) {
    const g = o.geometry.attributes, m = o.matrixWorld, w = o.userData.ink ? INKW.get(o.userData.ink.material) : 0; nm.getNormalMatrix(m);
    for (let i = 0; i < g.position.count; i++, k++) {
      v.fromBufferAttribute(g.position, i).applyMatrix4(m); P[k * 3] = v.x; P[k * 3 + 1] = v.y; P[k * 3 + 2] = v.z;
      v.fromBufferAttribute(g.normal, i).applyMatrix3(nm).normalize(); N[k * 3] = v.x; N[k * 3 + 1] = v.y; N[k * 3 + 2] = v.z;
      v.fromBufferAttribute(g.aOut, i); const la = v.length(); v.applyMatrix3(nm).normalize().multiplyScalar(la * w); O[k * 3] = v.x; O[k * 3 + 1] = v.y; O[k * 3 + 2] = v.z;
      Cc[k * 3] = g.color.getX(i); Cc[k * 3 + 1] = g.color.getY(i); Cc[k * 3 + 2] = g.color.getZ(i); Sw[k] = g.aSway.getX(i);
    }
    o.userData.batched = true; o.layers.mask = 4; if (o.userData.ink) o.userData.ink.layers.mask = 4;
  }
  B.members = cand;
  const g = new THREE.BufferGeometry(), f = (a, s) => new THREE.BufferAttribute(a, s);
  g.setAttribute('position', f(P, 3)); g.setAttribute('normal', f(N, 3)); g.setAttribute('color', f(Cc, 3)); g.setAttribute('aOut', f(O, 3)); g.setAttribute('aSway', f(Sw, 1));
  g.computeBoundingSphere(); g.boundingSphere.radius += 0.3;
  B.mesh = new THREE.Mesh(g, B.mat); B.mesh.matrixAutoUpdate = false;
  const gi = new THREE.BufferGeometry(); for (const a in g.attributes) gi.setAttribute(a, g.attributes[a]); gi.boundingSphere = g.boundingSphere; gi.setDrawRange(0, inked);
  B.ink = new THREE.Mesh(gi, INK); B.ink.visible = inked > 0; B.mesh.add(B.ink); scene.add(B.mesh); B.mesh.updateMatrixWorld(true);
}
export const batchState = () => BATCHES.map(B => B.members.length);
