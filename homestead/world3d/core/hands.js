/* hands: two hands of light, see through, seen in first person (once painted hands with an inked edge), and whatever they hold. A region gives each thing
   that can be carried a small model (heldModel). The right hand takes first, then the left; a third thing is tucked in
   the crook of the left arm. A hand reaches to a thing, closes, and the thing travels into it; the hand dips under the
   weight, lifts and settles. Held things sway on a spring with walking and turning. A thing put down travels to where it
   is set and stays there. The skin shows what the body has become: soil, ash, scratches, calluses, sun, clay, water. */
import { THREE, RM, clamp, sm, wrap, rnd } from './base.js';
import { U, COMMON, NOISE, camera, scene, onResize, Q } from './gfx.js';
import { S, G } from './state.js';
import { P } from './player.js';
import { here } from './places.js';
import { cam, firstPerson, breath } from './camera.js';
import { Builder, M, box, cyl, ball, shade2, vary, MAT2, INKTHIN } from '../world/paint.js';

/* ---- the paint: the same banded light and ink hull as world/paint.js, with a warm rim, a floor so the hands read at
   night, a hand-mixed wobble in the bands and the line, fingers that curl, and marks painted from where the skin is */
const ZK = -0.056;                                   /* the knuckle line */
const HAND_V = `
attribute vec3 color;attribute vec3 aOut;attribute float aSway;
varying vec3 vC;varying vec3 vN;varying vec3 vW;varying vec3 vL;varying float vCloth;
${COMMON}
uniform float uOutW,uOutMin,uCurl;
void main(){
  vec3 p=position,n=normal,o=aOut;vL=position;vCloth=step(1.5,aSway);
  #ifdef SKIN
  if(aSway>0.&&aSway<1.5){float a=uCurl*1.75*aSway,c=cos(a),s=sin(a);float y=p.y-.002,z=p.z-(${ZK.toFixed(3)});
    p.y=.002+y*c-z*s;p.z=${ZK.toFixed(3)}+y*s+z*c;n.yz=vec2(n.y*c-n.z*s,n.y*s+n.z*c);o.yz=vec2(o.y*c-o.z*s,o.y*s+o.z*c);}
  else if(aSway<0.){float a=-uCurl*1.15*aSway,c=cos(a),s=sin(a);float x=p.x-.04,y=p.y;
    p.x=.04+x*c-y*s;p.y=x*s+y*c;n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);o.xy=vec2(o.x*c-o.y*s,o.x*s+o.y*c);}
  #endif
  vec4 wp=modelMatrix*vec4(p,1.);
  vN=normalize(mat3(modelMatrix)*n);vC=color;vW=wp.xyz;
  vec4 mv=viewMatrix*wp;
  #ifdef OUTLINE
  vec3 on=normalize(mat3(viewMatrix)*mat3(modelMatrix)*o);
  float wob=.8+.38*sin(position.x*150.+position.z*95.)*sin(position.y*130.+position.z*40.+1.);      /* a line drawn by hand is never one width */
  mv.xyz+=on*clamp(-mv.z*uOutW,uOutMin,.16)*wob;
  #endif
  gl_Position=projectionMatrix*mv;
  gl_Position.z=-gl_Position.w+(gl_Position.z+gl_Position.w)*.04;
}`;
const HAND_F = `
varying vec3 vC;varying vec3 vN;varying vec3 vW;varying vec3 vL;varying float vCloth;
${COMMON}
${NOISE}
uniform vec3 uInk;uniform float uGlowAdd,uPulse;uniform vec4 uMarks,uMarks2;
void main(){
  #ifdef OUTLINE
  gl_FragColor=vec4(applyFog(mix(uInk,uInk*uShadow*1.8,.5)+vec3(.05,.045,.07)*uLift,vW),1.);
  #else
  vec3 n=normalize(vN);
  #ifdef WEAR
  if(!gl_FrontFacing)n=-n;
  #endif
  vec3 base=vC;
  float g1=noise(vL.xz*64.+vL.y*38.),g2=noise(vL.zy*150.+vL.x*90.+3.);
  #ifdef SKIN
  float sk=1.-vCloth;
  /* sun: forearms and the backs of the hands go brown */
  base=mix(base,base*vec3(.93,.83,.74),uMarks2.x*sk*.6*(.5+.3*smoothstep(.01,-.01,vL.y)));      /* only ever a faint warmth */
  /* cloth: the weave of the sleeve */
  base*=1.-vCloth*.1*(g2-.5)*2.;
  #endif
  #ifdef WEAR
  /* paint laid on by hand, pale scuffs where a thing has been handled, grime where it sat on the ground */
  base*=.9+.2*g1;
  base=mix(base,base*1.22+.035,smoothstep(.7,.9,g2)*.55);
  base*=mix(.78,1.,smoothstep(-.012,.045,vL.y+(g1-.5)*.02));
  float w1=abs(fract(vL.x*47.+vL.y*23.+vL.z*31.+g1*1.6)-.5);
  base*=1.-.3*smoothstep(.035,.0,w1)*smoothstep(.55,.75,noise(vL.xy*31.+vL.z*17.+9.));
  #endif
  vec3 v=normalize(cameraPosition-vW);
  #ifdef SKIN
  float nl=dot(n,uSunDir)*.5+.5+n.y*.12+(g1-.5)*.012*vCloth+.16*max(dot(n,v),0.);
  #else
  float nl=dot(n,uSunDir)*.5+.5+n.y*.12+(g1-.5)*.07+(g2-.5)*.03+.13*max(dot(n,v),0.);
  #endif      /* a little light from where I stand, so what I hold can be read */
  #ifdef SKIN
  /* skin is not banded like the painted world: one soft continuous wash of light, a warm blush where light turns to
     shadow (light through skin), and the fingertips a touch rosier still */
  float band=smoothstep(.12,.92,nl);
  vec3 c=base*mix(uShadow*1.08,uLight,band);
  c+=base*vec3(.3,.1,.05)*smoothstep(.15,.5,nl)*smoothstep(.85,.45,nl)*(1.-vCloth)*.5;
  #else
  float band=smoothstep(.36,.41,nl)*.5+smoothstep(.62,.67,nl)*.5;
  vec3 c=base*mix(uShadow,uLight,band);
  #endif
  vec3 L=uFirePos-vW;float fl=fireAt(vW);
  float fb=smoothstep(-.15,.1,dot(n,normalize(L)))*.6+smoothstep(.45,.55,dot(n,normalize(L)))*.5;
  c+=base*uFireCol*fl*(.3+fb*1.3);
  /* never lost in the dark: a cool floor under the paint */
  float lum=dot(c,vec3(.3,.55,.15));
  c+=base*vec3(.3,.33,.46)*smoothstep(.3,.03,lum)*.55;
  /* a warm rim, as if the low sun or the fire were always just behind the hand */
  float rim=pow(1.-clamp(dot(n,v),0.,1.),2.4);
  float lit=dot(uLight,vec3(.33));
  vec3 rc=mix(vec3(1.,.8,.52),uFireCol,clamp(fl*1.5,0.,1.));
  #ifdef SKIN
  c+=rc*base*rim*smoothstep(-.5,.5,n.y+dot(n,uSunDir)*.6)*(.16+.26*lit+fl*.7);      /* a soft rim only */
  #else
  c+=rc*base*rim*smoothstep(-.5,.5,n.y+dot(n,uSunDir)*.6)*(.3+.5*lit+fl*.9);
  c+=rc*rim*(.07+.05*lit);
  #endif
  c+=base*uGlowAdd+base*uMarks2.z*(.1+.5*smoothstep(.72,.9,g2)*rim);       /* wet: a shine */
  c+=vec3(1.,.84,.55)*(rim*.8+.12)*uPulse;                                /* touched: the edge glows */
  #ifdef SKIN
  /* the owner asked for hands of flowing light that still feel real and alive: cool by day, warm by the fire, the
     sleeve thinning to nothing toward the elbow */
  float fr=pow(1.-clamp(abs(dot(n,v)),0.,1.),1.8);
  /* alive: real skin underneath, warm and solid at the middle, thinning to light at the edges; light flows through it
     from the wrist out to the fingertips like blood, and the whole hand swells faintly with a slow heartbeat */
  float sh=noise(vL.xz*38.+vec2(uTime*.12,-uTime*.09)+vL.y*30.);
  float hb=pow(.5+.5*sin(uTime*6.28*.9),8.)+.5*pow(.5+.5*sin(uTime*6.28*.9-.9),10.);
  float flow=noise(vec2(vL.x*70.+sh*1.5,vL.z*45.+uTime*1.1))*noise(vec2(vL.x*31.,vL.z*22.+uTime*.55));
  float vein=smoothstep(.32,.6,flow)*(1.-vCloth*.7);
  float tip=smoothstep(-.06,-.12,vL.z);                     /* toward the fingertips the light gathers */
  vec3 tint=mix(vec3(.7,.86,1.),vec3(1.,.78,.5),clamp(fl*1.5,0.,1.));
  /* mystical: the edge turns slowly through dawn colours, and fine threads of light drift over the skin like a pattern
     half remembered, never a symbol anyone could read */
  float hue=fr*2.2+uTime*.07+vL.z*9.;
  vec3 iri=.55+.45*cos(6.28*(hue+vec3(0.,.33,.67)));
  tint=mix(tint,iri*1.1,.45*fr);
  float th=noise(vec2(vL.x*110.+sin(vL.z*40.+uTime*.3)*1.2,vL.z*14.+uTime*.25)+vL.y*20.);
  float thread=smoothstep(.018,.0,abs(th-.5))*smoothstep(.2,.8,sin(uTime*1.1-vL.z*70.)*.5+.5)*(1.-vCloth)*(1.-smoothstep(.0,.08,vL.z));
  vec3 skin=mix(c*1.05,base*.8,.3)+base*vec3(.4,.13,.06)*(.45+.6*fr);        /* light through skin: red at the thin edges */
  vec3 gc=mix(skin,tint*1.2,.18+.45*fr)+tint*(.55*vein+.25*tip*(.5+.5*sh)+.7*thread)*(1.+.6*hb)+vec3(1.,.86,.6)*uPulse*.5;
  float ga=clamp(.6+.3*fr+.15*vein+.2*thread+.1*hb*sh+.3*uPulse-.25*smoothstep(.55,.9,sh),0.,.96)*(1.-smoothstep(.1,.3,vL.z));
  gl_FragColor=vec4(applyFog(gc,vW),ga);
  #else
  gl_FragColor=vec4(applyFog(c,vW),1.);
  #endif
  #endif
}`;
const MARKS = { value: new THREE.Vector4() }, MARKS2 = { value: new THREE.Vector4() };
function hmat(o = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { ...U, uOutW: { value: o.w || 0.011 }, uOutMin: { value: o.min || 0.003 }, uInk: { value: new THREE.Color('#3a2430') }, uGlowAdd: { value: 0 }, uCurl: o.curl || { value: 0 }, uPulse: o.pulse || { value: 0 }, uMarks: MARKS, uMarks2: MARKS2 },
    vertexShader: HAND_V, fragmentShader: HAND_F,
    defines: Object.assign(o.outline ? { OUTLINE: 1 } : {}, o.skin ? { SKIN: 1 } : {}, o.wear ? { WEAR: 1 } : {}), side: o.outline ? THREE.BackSide : (o.side || THREE.FrontSide)
  });
}
const CURL = { R: { value: 0 }, L: { value: 0 } }, PULSE = { value: 0 };
const SKINM = { R: hmat({ skin: 1, curl: CURL.R }), L: hmat({ skin: 1, curl: CURL.L }) };
/* motes: small lights that rise off the fingertips and fade, as if the hands were giving something back to the air */
const MOTE_V = `attribute float aSeed;uniform float uTime;varying float vA;
void main(){float t=fract(uTime*(.16+.1*fract(aSeed*7.))+aSeed);
  vec3 p=position+vec3(sin(uTime*1.3+aSeed*40.)*.012,-.05*t-.01*t*t,-.03*t)+vec3(cos(aSeed*90.+uTime*.7),0.,sin(aSeed*60.+uTime*.9))*.008*t;
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_Position.z=-gl_Position.w+(gl_Position.z+gl_Position.w)*.04;
  vA=sin(t*3.1416)*(.5+.5*fract(aSeed*13.));gl_PointSize=(3.+8.*vA)*(.06/max(-mv.z,.05))*10.;}`;
const MOTE_F = `varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.0,d)*vA;gl_FragColor=vec4(vec3(1.,.93,.78)*1.3,a);}`;
const MOTEM = new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime }, vertexShader: MOTE_V, fragmentShader: MOTE_F, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
function motes() {
  const n = RM ? 0 : 20, pos = new Float32Array(n * 3), seed = new Float32Array(n), tips = [-0.036, -0.0122, 0.0125, 0.036, 0.055];
  for (let i = 0; i < n; i++) { const f = i % 5; pos[i * 3] = tips[f] + (Math.random() - 0.5) * 0.01; pos[i * 3 + 1] = -0.006; pos[i * 3 + 2] = f == 4 ? -0.06 : ZK - [0.049, 0.064, 0.071, 0.064][f] + 0.01; seed[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.Points(g, MOTEM); m.frustumCulled = false; m.renderOrder = 11; return m;
}
/* see through: a depth pass first, so only the nearest skin shows and the fingers do not double over the palm */
const SKINZ = { R: hmat({ skin: 1, curl: CURL.R }), L: hmat({ skin: 1, curl: CURL.L }) };
for (const k of ['R', 'L']) { SKINM[k].transparent = true; SKINM[k].depthWrite = false; SKINZ[k].colorWrite = false; SKINZ[k].transparent = true; }      /* both drawn after the world, the depth pass first */
const HOBJ = hmat({ wear: 1, side: THREE.DoubleSide, pulse: PULSE }), HINK = hmat({ outline: 1 });

/* ---- a builder that takes the hard corners off: a box becomes a chamfered box, a closed cylinder gets a bevelled rim.
   Everything carved for the hands goes through it, so edges catch the light and the ink hull closes at the corners. */
function chamfer(g) {
  const p = g.parameters; if (!p) return g;
  g.computeBoundingBox(); const bb = g.boundingBox;
  if (Math.abs(bb.min.x + bb.max.x) + Math.abs(bb.min.y + bb.max.y) + Math.abs(bb.min.z + bb.max.z) > 1e-5) return g;      /* it has been moved since it was made: leave it */
  let out = null;
  if (g.type == 'BoxGeometry') {
    const w = p.width, h = p.height, d = p.depth, c = Math.min(w, h, d) * 0.22; if (c < 0.0006) return g;
    const X = w / 2 - c, Y = h / 2 - c, s = new THREE.Shape();
    s.moveTo(-X + c, -Y); s.lineTo(X - c, -Y); s.lineTo(X, -Y + c); s.lineTo(X, Y - c); s.lineTo(X - c, Y); s.lineTo(-X + c, Y); s.lineTo(-X, Y - c); s.lineTo(-X, -Y + c); s.closePath();
    out = new THREE.ExtrudeGeometry(s, { depth: d - 2 * c, bevelEnabled: true, bevelThickness: c, bevelSize: c, bevelOffset: 0, bevelSegments: 1, steps: 1, curveSegments: 1 });
    out.translate(0, 0, -(d - 2 * c) / 2);
  } else if (g.type == 'CylinderGeometry' && !p.openEnded && p.radialSegments >= 5 && p.thetaLength >= 6.28) {
    const rt = p.radiusTop, rb = p.radiusBottom, h = p.height, c = Math.min(h * 0.2, Math.min(rt, rb) * 0.3); if (c < 0.0006) return g;
    const pts = [[0, -h / 2], [rb - c, -h / 2], [rb, -h / 2 + c], [rt, h / 2 - c], [rt - c, h / 2], [0, h / 2]].map(q => new THREE.Vector2(q[0], q[1]));
    out = new THREE.LatheGeometry(pts, p.radialSegments);
  }
  if (!out) return g;
  g.dispose(); return out;
}
class Carver extends Builder { add(g, m, col, opt) { return super.add(chamfer(g), m, col, opt); } }
function carved(fill, ink, mat) {
  const b = new Carver(); fill(b); const g = b.build(), m = new THREE.Mesh(g, mat); m.frustumCulled = false;
  if (ink) { const o = new THREE.Mesh(g, ink); o.frustumCulled = false; m.add(o); m.userData.ink = o; }
  return m;
}

/* ---- the hands: palm up (+y), fingers away from me (-z), the thumb on the outside (+x on the right hand) */
const hands = new THREE.Group(); camera.add(hands);
const handR = new THREE.Group(), handL = new THREE.Group(), inner = {}, held = {}, meta = {};
{
  /* soft forms only: smooth spheres and tapered lathes with smooth normals, coloured by a smooth function (no speckle),
     with no ink hull. Palm up is +y, the back of the hand (what I see most) is -y */
  const back = new THREE.Color('#c39279'), palm = new THREE.Color('#d9ac94'), rosy = new THREE.Color('#cc8a7c'), nailC = new THREE.Color('#efcfbf'), tc = new THREE.Color();
  const SPH = () => new THREE.SphereGeometry(1, 22, 16);
  const skinAt = (v, n) => tc.copy(back).lerp(palm, sm(-0.35, 0.55, n.y)).lerp(rosy, 0.3 * sm(-0.08, -0.125, v.z));
  /* where two forms meet, a little shade, so the fingers read apart without a line between them */
  const sideShade = (v, n) => tc.multiplyScalar(1 - 0.2 * sm(0.5, 0.95, Math.abs(n.x)));
  /* a finger: one tapered form from the root to a rounded tip, a little fuller at the middle joint, flattened a touch */
  const fingerGeo = (r, len) => {
    const pts = [new THREE.Vector2(0.0001, -r * 0.9), new THREE.Vector2(r * 0.6, -r * 0.75), new THREE.Vector2(r * 0.92, -r * 0.35)];
    const body = len - r * 0.75;
    for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(r * (1 - 0.3 * t) * (1 + 0.04 * Math.sin(t * Math.PI * 2.1 + 0.4)), t * body)); }
    const rt = r * 0.7; for (let j = 1; j <= 6; j++) { const a = j / 6 * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(0.0001, rt * Math.cos(a)), body + rt * 0.95 * Math.sin(a))); }
    return new THREE.LatheGeometry(pts, 14);
  };
  /* the palm and the back of the hand: one smooth form, not a stack of balls. A sphere pushed square across the
     knuckles, narrowing into the wrist, a little domed on the back, with the ball of the thumb swelling out of it */
  const palmGeo = () => {
    const g = new THREE.SphereGeometry(1, 28, 20), P = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); const sq = a => Math.sign(a) * Math.abs(a) ** 0.72;
      const zz = v.z, front = sm(0.1, -0.9, zz), wrist = sm(0.0, 1, zz);
      let x = sq(v.x) * (0.05 - 0.016 * wrist), y = v.y * (0.019 + 0.003 * front * (v.y < 0 ? 1 : 0) - 0.003 * wrist), z = (zz < 0 ? -sq(-zz) * 0.06 : zz * 0.125) - 0.006;      /* and on into the wrist, in one piece */
      const th = Math.exp(-(((v.x - 0.55) / 0.42) ** 2) - (((zz - 0.15) / 0.55) ** 2)); if (v.y > 0) y += 0.008 * th * v.y; x += 0.006 * th * Math.max(v.x, 0);      /* the ball of the thumb */
      P.setXYZ(i, x, y, z);
    }
    g.computeVertexNormals(); return g;
  };
  /* lay a form along -z from (x, y, z), turned out by yaw (toward +x), flattened in its depth */
  const along = (x, y, z, yaw, flat = 0.84, pitch = 0) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(-yaw)).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2 + pitch)).multiply(new THREE.Matrix4().makeScale(1, 1, flat));
  const FING = [[-0.036, 0.049, 0.0104, 1.16, -0.13], [-0.0122, 0.064, 0.0114, 1.08, -0.04], [0.0125, 0.071, 0.0119, 1.0, 0.02], [0.036, 0.064, 0.0114, 0.92, 0.09]];      /* little, ring, middle, first: x, length, thickness, how much it curls, splay */
  const fill = (b, bare) => {
    /* the palm, with its back gently domed, the heel, and the ball of the thumb, all melting into one another */
    b.add(palmGeo(), M(0, 0, 0), skinAt);
    for (const [x, L, r, k, splay] of FING) {
      const w = v => clamp((ZK + 0.004 - v.z) / L, 0.001, 1) ** 1.15 * k;
      const z0 = ZK + 0.01, tipZ = z0 - L;
      const col = (v, n) => { skinAt(v, n); const nl = sm(-0.25, -0.7, n.y) * sm(tipZ + L * 0.3, tipZ + L * 0.12, v.z); tc.lerp(nailC, nl * 0.4); return sideShade(v, n); };      /* the nail: only a paler, pinker patch */
      b.add(fingerGeo(r, L + 0.01), along(x, -0.001, z0, splay * 0.5, 0.84), col, { sway: w });
    }
    /* the thumb: one tapered form from the ball of the thumb, out to the side and forward */
    const tw = v => -clamp(Math.hypot(v.x - 0.04, v.z + 0.004) / 0.07, 0.05, 1);
    b.add(fingerGeo(0.0148, 0.074), along(0.04, 0.006, 0.0, 0.38, 0.86, 0.12), (v, n) => { skinAt(v, n); return tc.lerp(nailC, 0.4 * sm(-0.25, -0.7, n.y) * sm(-0.05, -0.064, v.z)); }, { sway: tw });
    if (bare) {
      /* sleeves pushed up, or the coat left on its peg: a bare forearm and a roll of cloth near the elbow */
      b.add(new THREE.LatheGeometry([[0, -0.19], [0.03, -0.19], [0.0335, -0.15], [0.037, -0.08], [0.045, 0.03], [0.05, 0.13], [0.05, 0.17], [0, 0.17]].map(q => new THREE.Vector2(q[0], q[1])), 16), M(0, -0.008, 0.215, Math.PI / 2, 0, 0, 1, 1, 0.84), skinAt);
      b.add(new THREE.TorusGeometry(0.052, 0.016, 8, 16), M(0, -0.008, 0.36, 0, 0, 0, 1, 0.88, 1.5), vary('#a05a30', 0.02), { sway: 2 });
      b.add(new THREE.TorusGeometry(0.05, 0.013, 8, 16), M(0, -0.008, 0.385, 0, 0, 0, 1, 0.88, 1.5), vary('#8a4c2a', 0.02), { sway: 2 });
    } else {
      /* the coat sleeve: a turned-back cuff and one horn button */
      b.add(cyl(0.05, 0.062, 0.32, 16), M(0, -0.012, 0.235, Math.PI / 2, 0, 0, 1, 1, 0.9), shade2('#7a4226', '#a8603a', -0.07, 0.04), { sway: 2 });
      b.add(new THREE.TorusGeometry(0.061, 0.012, 8, 18), M(0, -0.012, 0.085, 0, 0, 0, 1, 0.9, 1.6), vary('#5c321f', 0.02), { sway: 2 });
      b.add(SPH(), M(0.03, 0.041, 0.095, 0.5, 0, -0.5, 0.0085, 0.003, 0.0085), vary('#e6d2a4', 0.02), { sway: 2 });
    }
  };
  const make = (k, side) => {
    const g = new THREE.Group(); g.scale.x = side;
    const mk = bare => { const b = new Builder(); fill(b, bare); const g2 = b.build(), m = new THREE.Mesh(g2, SKINM[k]), z = new THREE.Mesh(g2, SKINZ[k]); m.frustumCulled = z.frustumCulled = false; m.renderOrder = 10; z.renderOrder = 9; m.add(z); return m; };
    const sleeve = mk(false), bare = mk(true); bare.visible = false;
    g.add(sleeve, bare, motes()); g.userData = { sleeve, bare }; inner[k] = g; return g;
  };
  handR.add(make('R', 1)); handL.add(make('L', -1)); hands.add(handR, handL);
}
/* what the body has become (core/body.js calls this with what it knows). Any of these may also be set as plain flags:
   hands_sun, hands_callus, hands_scratch. Bare forearms brown by themselves as the days pass. */
export function handMarks(o) {
  const f = S.f || {};
  for (const k of ['R', 'L']) { const u = inner[k].userData; u.sleeve.visible = !o.sleeves; u.bare.visible = !!o.sleeves; }
  const sun = o.sun != null ? +o.sun : f.hands_sun ? 1 : clamp(((S.day || 1) - 1) / 5, 0, 1) * (o.sleeves ? 0.8 : 0.4);
  /* the owner asked for hands that look like hands: no stamped soil, ash, scratches, clay or calluses. Only a faint sun-warmth, and a wet shine */
  MARKS.value.set(0, 0, 0, 0); MARKS2.value.set(sun, 0, o.wet ? 1 : 0, 0);
}
/* a load for two hands (a log, a bucket, a hod of cob): give it a shape once, then hold it by name. The walk slows. */
export function carry(name, fill, opt = {}) { if (name && fill && !held[name]) heldModel(name, fill, Object.assign({ two: true, pos: [-0.14, 0.03, -0.1], load: 1 }, opt)); }
export const loaded = () => { const k = S.held.R; return !!(k && meta[k] && meta[k].load); };
/* give a carried thing its shape. fill(b) adds forms to a builder, about a hand's size (metres), sitting on the palm.
   opt: pos [x,y,z], rot [x,y,z], ink (false for soft things), two (it wants the other hand under it too),
   grip (0 an open palm .. 1 a closed fist; default 0.5, or 0.2 for a thing held in two hands), mat (what it sounds like) */
export function heldModel(id, fill, opt = {}) {
  if (held[id]) { held[id].m.geometry.dispose(); if (held[id].m.parent) held[id].m.parent.remove(held[id].m); }
  const m = carved(fill, opt.ink === false ? null : HINK, HOBJ), p = opt.pos || [0, 0.04, -0.03];
  m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new THREE.Vector3());
  m.visible = false; handR.add(m);
  held[id] = { id, m, c, pos: new THREE.Vector3(p[0], p[1], p[2]), quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(...(opt.rot || [0, 0, 0]))), slot: null, par: handR, k: 1, dur: 0.4, wait: 0, from: null, out: null, flip: 0, flipTo: 0, turnT: 0, sq: 0 };
  meta[id] = opt;
  if (opt.extra) opt.extra(m);
}
/* the match and its small flat flame: built in, since striking is the hands' own act */
let match, flameG;
{
  match = carved(b => { b.add(cyl(0.004, 0.004, 0.11, 5), M(0, 0.055, 0), vary('#f0e2c0', 0.03)); b.add(ball(0.008, 1), M(0, 0.112, 0), vary('#9A4B2A', 0.03), { round: true }); }, null, HOBJ);
  match.position.set(0, 0.03, -0.06); match.rotation.set(-0.25, 0, -0.2); match.visible = false; handR.add(match);
  flameG = new THREE.Group(); flameG.position.set(0, 0.12, 0); match.add(flameG);
  [['#E9A24E', 1], ['#FFD58A', 0.66], ['#FBF4E2', 0.36]].forEach(([c, k], i) => {
    const sh = new THREE.Shape(); sh.moveTo(0, 0.07 * k); sh.quadraticCurveTo(0.03 * k, 0.03 * k, 0.018 * k, 0.006); sh.quadraticCurveTo(0, -0.012 * k, -0.018 * k, 0.006); sh.quadraticCurveTo(-0.03 * k, 0.03 * k, 0, 0.07 * k);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 6), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, depthTest: false })); m.renderOrder = 30 + i; m.frustumCulled = false; flameG.add(m);
  });
}
export const HV = { d: 0.5, hw: 0.16, hh: 0.35, s: 1, show: 0, showL: 0, rest: 0, pop: 0, matchT: 0, out: 0, join: 0, live: false };
export function strike(sec = 3.4, out = 0) { HV.matchT = sec; HV.out = out; }     /* out: the flame dies after this many seconds lit (wind) */
export function handPop() { HV.pop = 1; }
/* both hands come together over what they hold (folding two things into one) */
export function joinHands() { HV.join = 1; HV.pop = 1; }
onResize(() => { HV.hh = Math.tan(camera.fov * Math.PI / 360) * HV.d; HV.hw = HV.hh * camera.aspect; HV.s = clamp(HV.hw * 5.2, 0.7, 1.25); });

/* ---- reaching, taking, putting down, turning over */
const SLOTS = ['R', 'L', 'T'], GROUP = { R: handR, L: handL, T: handL }, hint = { src: {}, dst: {} };
const RC = { R: { t: 9, aim: null }, L: { t: 9, aim: null } };
const CROOK = new THREE.Vector3(0.07, 0.012, 0.07), CROOKQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.3, 0.5, -0.6)), TUCK = 0.7;
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), XAX = new THREE.Vector3(1, 0, 0), YAX = new THREE.Vector3(0, 1, 0), ZAX = new THREE.Vector3(0, 0, 1);
const ease = k => k * k * (3 - 2 * k);
/* a hand goes out to a place in the world (or just forward), and comes back */
export function reach(p, key) {
  const k = key || (!S.held.R ? 'R' : !S.held.L ? 'L' : 'R'), r = RC[k == 'L' ? 'L' : 'R'];
  /* a hand already out does not snap back to start again: it carries on from where it is */
  const now = reachOf(r); let t0 = 0; if (now > 0.001) { let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (ease(m) < now) lo = m; else hi = m; } t0 = lo * 0.2; }
  r.t = t0; r.aim = p ? new THREE.Vector3(p[0], p[1], p[2]) : null;
}
/* the game says where a thing just taken was lying, or where a thing let go of should be set */
export function took(id, p) { if (p) hint.src[id] = { p: new THREE.Vector3(p[0], p[1], p[2]), t: G.t }; else delete hint.src[id]; }
export function put(id, o) { hint.dst[id] = { p: o && o.at ? new THREE.Vector3(o.at[0], o.at[1], o.at[2]) : null, gone: !!(o && (o.gone || o.into)), into: !!(o && o.into), t: G.t }; }
/* turn the thing in a hand over, to see its other side */
export function turn(key = 'R') { const md = held[S.held[key]]; if (!md || md.out) return false; md.flipTo = md.flipTo ? 0 : 1; md.turnT = 1; return true; }
/* the third thing comes round into the right hand; each of the others moves on one place */
export function cycle() {
  const h = S.held; if (!h.T || loaded()) return false;
  const r = h.R; h.R = h.T; h.T = h.L; h.L = r; return true;
}
/* which hand (or the thing tucked in the arm) is under a finger: 'R', 'L', 'T' or null */
export function hitHand(x, y) {
  if (!hands.visible) return null; let best = null, bd = innerHeight * 0.085;
  for (const k of SLOTS) {
    const id = S.held[k], md = id && held[id]; if (!id || !md || !md.m.visible) continue;
    md.m.getWorldPosition(v1).project(camera); if (v1.z > 1) continue;
    const d = Math.hypot((v1.x * 0.5 + 0.5) * innerWidth - x, (-v1.y * 0.5 + 0.5) * innerHeight - y - innerHeight * 0.02); if (d < bd) { bd = d; best = k; }
  }
  return best;
}
export const matOfHeld = id => (meta[id] && meta[id].mat) || null;

/* things set down stay where they were put: a few, the oldest goes when there are more */
const rested = [];
function rest(md, wp, sc, yaw) {
  const m = new THREE.Mesh(md.m.geometry, MAT2); if (md.m.userData.ink) m.add(new THREE.Mesh(md.m.geometry, INKTHIN));
  const pl = here(); m.position.set(wp.x, pl.floor(wp.x, wp.z) + 0.012, wp.z); m.rotation.y = yaw; m.scale.setScalar(sc); m.userData = { place: G.place, id: md.id };
  scene.add(m); rested.push(m); while (rested.length > 2) scene.remove(rested.shift());
}
function unrest(id) { for (let i = rested.length - 1; i >= 0; i--) if (rested[i].userData.id == id) { scene.remove(rested[i]); rested.splice(i, 1); } }

/* springs: the hands hang from me, they are not bolted on */
const SW = { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, ox: 0, oz: 0, vox: 0, voz: 0, yaw: 0, lp: 0, set: false };
function springs(dt, tx, ty, tr) {
  for (let left = Math.min(dt, 0.3); left > 0.0001; left -= 0.016) {
    const h = Math.min(0.016, left);
    SW.vx += ((tx - SW.x) * 85 - SW.vx * 11) * h; SW.x += SW.vx * h;
    SW.vy += ((ty - SW.y) * 85 - SW.vy * 11) * h; SW.y += SW.vy * h;
    SW.vr += ((tr - SW.r) * 70 - SW.vr * 9) * h; SW.r += SW.vr * h;
    /* what is held swings a little after the hand: a softer spring, pushed by how the hand is moving */
    SW.vox += ((-SW.vy * 0.9 - SW.ox) * 46 - SW.vox * 6) * h; SW.ox += SW.vox * h;
    SW.voz += ((SW.vx * 0.8 + SW.r * 0.6 - SW.oz) * 46 - SW.voz * 6.5) * h; SW.oz += SW.voz * h;
  }
}
function track(vis) {
  const live = HV.live && vis, h = S.held;
  for (const key of SLOTS) {
    const id = h[key], md = id && held[id]; if (!md || (md.slot === key && !md.out)) continue;
    const seen = md.m.visible && live, s = hint.src[id];
    md.from = seen ? md.m.getWorldPosition(new THREE.Vector3()) : (live && s && G.t - s.t < 1.5 ? s.p.clone() : null);
    md.wait = md.from && !seen ? 0.16 : 0; md.dur = md.from ? (seen ? 0.36 : 0.44) : 0.3; md.k = live ? 0 : 1; md.fresh = !seen;
    md.par = GROUP[key]; md.slot = key; md.out = null; md.rise = !md.from && live ? 1 : 0; unrest(id); delete hint.src[id];
    if (live && !seen) reach(md.from ? [md.from.x, md.from.y, md.from.z] : null, key == 'L' ? 'L' : 'R');
  }
  for (const id in held) {
    const md = held[id]; if (!md.slot || md.out || h[md.slot] === id) continue;
    const d = hint.dst[id], hk = md.slot == 'R' ? 'R' : 'L'; delete hint.dst[id];
    let to = d && d.p && G.t - d.t < 1.5 ? d.p : null, gone = !!(d && d.gone);
    if (d && d.into) to = null;
    else if (!to) { const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), sd = md.slot == 'R' ? 0.2 : md.slot == 'L' ? -0.2 : 0, x = P.x + fx * 0.85 - fz * sd, z = P.z + fz * 0.85 + fx * sd; to = new THREE.Vector3(x, here().floor(x, z) + 0.02, z); }
    else gone = true;                                    /* set on the thing I touched: the place shows it from here on */
    md.out = { to, gone, into: !!(d && d.into), yaw: cam.yaw + (rnd() - 0.5) * 1.5 }; md.k = 0; md.dur = to ? 0.52 : 0.3; md.p0 = null; md.flipTo = 0;
    if (!live) { if (to && !gone) rest(md, to, HV.s, md.out.yaw); md.out = null; md.slot = null; md.m.visible = false; continue; }
    if (to) reach([to.x, to.y, to.z], hk);
  }
}
function models(dt, striking) {
  const e2 = HV.pop, pc = Math.cos(e2 * 10) * e2; let moving = false;
  for (const id in held) {
    const md = held[id], m = md.m, mt = meta[id];
    const on = md.out || (md.slot && S.held[md.slot] === id && !(md.slot == 'R' && striking) && !(mt.load && md.slot != 'R'));
    m.visible = !!on; if (!on) continue;
    const par = md.par; if (m.parent !== par) par.add(m);
    /* where it rests: on the palm, or tucked in the crook of the arm */
    if (md.slot == 'T' && !md.out) { v1.copy(CROOK); v1.y += md.pos.y - 0.04; q1.copy(CROOKQ).multiply(md.quat); }
    else { v1.copy(md.pos); if (md.slot == 'L' && !mt.two) v1.x = -v1.x; q1.copy(md.quat); }
    md.flip += (md.flipTo - md.flip) * Math.min(1, dt * (RM ? 30 : 6.5)); md.turnT = Math.max(0, md.turnT - dt / 1.5);
    if (md.flip > 0.002) { q2.setFromAxisAngle(XAX, md.flip * Math.PI); v2.copy(md.c).applyQuaternion(q1); q1.multiply(q2); v3.copy(md.c).applyQuaternion(q1); v1.add(v2).sub(v3); v1.y += Math.sin(md.flip * Math.PI) * 0.03; }
    /* it swings from where it is held */
    if (!RM) { q2.setFromAxisAngle(XAX, clamp(SW.ox, -0.3, 0.3)); q3.setFromAxisAngle(ZAX, clamp(SW.oz, -0.3, 0.3)); q1.premultiply(q2).premultiply(q3); }
    let sc = 1;
    if (md.out) {
      if (!md.p0) { md.p0 = m.position.clone(); md.q0 = m.quaternion.clone(); }
      md.k = Math.min(1, md.k + dt / (RM ? 0.12 : md.dur)); const e = ease(md.k); moving = true;
      if (md.out.to) {
        v2.copy(md.out.to); par.worldToLocal(v2); v1.lerpVectors(md.p0, v2, e); v1.y += Math.sin(e * Math.PI) * 0.035;
        par.getWorldQuaternion(q2).invert(); q3.setFromAxisAngle(YAX, md.out.yaw); q1.copy(md.q0).slerp(q2.multiply(q3), e); if (md.out.gone) sc = 1 - 0.3 * e * e;
      } else { v1.copy(md.p0); if (md.out.into) { v1.x *= 1 - e; v1.y += 0.02 * e; } sc = 1 - e; }      /* used up, or folded into something else: it goes small in the hand */
      if (md.k >= 1) {
        if (md.out.to && !md.out.gone) { m.position.copy(v1); m.updateMatrixWorld(true); rest(md, md.out.to, HV.s, md.out.yaw); }
        md.out = null; md.slot = null; md.flip = 0; m.visible = false; continue;
      }
    } else if (md.k < 1) {
      moving = true;
      if (md.wait > 0) md.wait -= dt; else md.k = Math.min(1, md.k + dt / (RM ? 0.12 : md.dur));
      const e = ease(md.k);
      if (md.from) { v2.copy(md.from); par.worldToLocal(v2); v1.lerpVectors(v2, v1, e); v1.y += Math.sin(e * Math.PI) * 0.03; sc = md.fresh ? 0.86 + 0.14 * e : 1; }
      if (md.k >= 1) { md.from = null; md.sq = 1; if (md.fresh && !RM) { SW.vy -= mt.load ? 0.75 : mt.two ? 0.55 : 0.4; SW.vr += (md.slot == 'L' ? -1 : 1) * 0.5; } }      /* it lands: the hand takes the weight */
    }
    md.sq = Math.max(0, md.sq - dt * 3.2);
    const c = pc + Math.cos(md.sq * 9) * md.sq * 0.55;
    m.position.copy(v1); m.quaternion.copy(q1); m.scale.set(sc * (1 - 0.2 * c), sc * (1 + 0.32 * c), sc * (1 - 0.2 * c)); if (md.slot == 'T' && !md.out) m.scale.multiplyScalar(TUCK + (1 - TUCK) * (1 - ease(md.k)));
  }
  return moving;
}
function reachOf(r) { return r.t < 0.2 ? ease(r.t / 0.2) : r.t < 0.4 ? 1 : r.t < 0.95 ? 1 - ease((r.t - 0.4) / 0.55) : 0; }
const base = new THREE.Vector3(), aim = new THREE.Vector3(), ST = { curlR: 0.1, curlL: 0.1, upR: 0, upL: 0, hug: 0, insp: 0 };
function aimOf(r, side, out, dt) {
  let ok = false;
  if (r.aim) { out.copy(r.aim); camera.worldToLocal(out); if (out.z < -0.05) { out.normalize().multiplyScalar(0.64); out.x = clamp(out.x, -HV.hw * 1.05, HV.hw * 1.05); out.y = clamp(out.y, -HV.hh * 0.9, HV.hh * 0.5); ok = true; } }
  if (!ok) out.set(side * HV.hw * 0.12, -HV.hh * 0.3, -HV.d - 0.14);
  /* a new aim while the hand is out: it bends toward it, it does not jump */
  if (!r.cur || RM) r.cur = out.clone(); else r.cur.lerp(out, Math.min(1, dt * 12));
  return out.copy(r.cur);
}
export function poseHands(dt, t) {
  const vis = firstPerson() && G.started && !G.ended && !G.lying && G.vision != 'dream'; hands.visible = vis;
  const kR = S.held.R, kL = S.held.L, kT = S.held.T, striking = HV.matchT > 0; if (striking) HV.matchT -= dt;
  P.load = kR && meta[kR] && meta[kR].load ? 1 : 0;
  for (const m of rested) m.visible = m.userData.place == G.place;
  track(vis); if (G.started) HV.live = true;
  if (!vis) { for (const id in held) { const md = held[id]; md.k = 1; md.from = null; if (md.out) { if (md.out.to && !md.out.gone) rest(md, md.out.to, HV.s, md.out.yaw); md.out = null; md.slot = null; } md.m.visible = false; } SW.set = false; return; }
  match.visible = striking;
  const lit = striking && HV.matchT < 2.5 && !(HV.out && HV.matchT < 2.5 - HV.out); flameG.visible = lit;
  HV.pop = Math.max(0, HV.pop - dt * 2.2); HV.join = Math.max(0, HV.join - dt / 0.9); PULSE.value = Math.max(0, PULSE.value - dt * 2.6);
  RC.R.t += dt; RC.L.t += dt;
  const rR = reachOf(RC.R), rL = reachOf(RC.L), warm = G.sitting && G.warmHands ? P.sit : 0, mR = kR && meta[kR], load = mR && mR.load ? 1 : 0;
  let flyR = false, flyL = false, turnR = 0, turnL = 0;
  for (const id in held) { const md = held[id]; if (md.out || md.k < 1) { if (md.par === handR) flyR = true; else flyL = true; } if (md.turnT > 0 && !md.out) { const u = Math.sin(Math.min(1, md.turnT * 1.4) * Math.PI * 0.5); if (md.slot == 'R') turnR = u; else if (md.slot == 'L') turnL = u; } }
  const two = !!kL || !!kT || (mR && mR.two) || striking || warm > 0 || flyL || RC.L.t < 0.95;
  /* empty hands are never quite gone: at rest they lie just in view at the bottom edge, lower while I walk */
  HV.rest += ((G.page || G.talk || G.sitting ? 0.2 : (Q.portrait ? 0.6 : 0.7) - (P.moving ? 0.12 : 0)) - HV.rest) * Math.min(1, dt * 2);
  HV.show += ((kR || striking || warm > 0 || RC.R.t < 0.95 || flyR ? 1 : HV.rest) - HV.show) * Math.min(1, dt * 7);
  HV.showL += ((two ? 1 : HV.rest * 0.9) - HV.showL) * Math.min(1, dt * 7);
  /* the springs: walking bobs the hands, turning leaves them a little behind, a weight pulls them down */
  const w = clamp(P.speed / 2.6, 0, 1), heavy = 1 + 0.5 * load + (kR ? 0.25 : 0);
  if (!SW.set) { SW.yaw = cam.yaw; SW.lp = cam.lp; SW.set = true; }
  const wy = clamp(wrap(cam.yaw - SW.yaw) / Math.max(dt, 0.001), -5, 5), wp = clamp((cam.lp - SW.lp) / Math.max(dt, 0.001), -4, 4); SW.yaw = cam.yaw; SW.lp = cam.lp;
  if (RM) { SW.x = SW.y = SW.r = SW.ox = SW.oz = SW.vx = SW.vy = SW.vr = SW.vox = SW.voz = 0; }
  else springs(dt, Math.sin(P.ph) * 0.013 * w * heavy + wy * 0.011, Math.abs(Math.cos(P.ph)) * 0.016 * w * heavy + Math.sin(t * 1.6) * 0.004 - wp * 0.012 - 0.01 * w, wy * 0.035 + Math.sin(P.ph) * 0.03 * w);
  /* looking down brings what I hold up toward my eye */
  ST.insp += (sm(-0.3, -0.9, cam.lp) - ST.insp) * Math.min(1, dt * 4);
  const s = HV.s, j = Math.sin(HV.join * Math.PI), insp = ST.insp;
  const bx = Math.min(HV.hw * 0.56, 0.3) * (1 - 0.3 * load), by = -HV.hh * (0.44 + 0.36 * warm + 0.1 * load - 0.1 * insp);   /* sat down, both hands are held out to the warmth */
  handR.scale.setScalar(s); handL.scale.setScalar(s);
  /* right */
  base.set(bx * (1 - 0.62 * j) - bx * 0.2 * turnR, by - (1 - HV.show) * HV.hh * 1.7 + HV.hh * (0.05 * j + 0.2 * turnR), -HV.d + 0.03 * turnR);
  aimOf(RC.R, 1, aim, dt); base.lerp(aim, rR * 0.72);
  const bh = breath.v * 0.0055;                  /* the hands rise and fall with my breath */
  handR.position.set(base.x + SW.x, base.y + SW.y + bh, base.z);
  handR.rotation.set(0.5 - 0.22 * rR + (striking ? 0.15 : 0) + 0.35 * warm + 0.16 * insp + 0.3 * turnR - SW.vy * 0.25, 0.32 + 0.18 * rR - 0.22 * j, -0.08 + SW.r + 0.25 * j);
  /* left */
  ST.hug += ((kT ? 1 : 0) - ST.hug) * Math.min(1, dt * 5);
  base.set(-bx * (1 - 0.62 * j) + bx * 0.2 * turnL + bx * 0.1 * ST.hug, by - (1 - HV.showL) * HV.hh * 1.7 + HV.hh * (0.05 * j + 0.2 * turnL + 0.05 * ST.hug), -HV.d + 0.03 * turnL);
  aimOf(RC.L, -1, aim, dt); base.lerp(aim, rL * 0.72);
  handL.position.set(base.x + SW.x * 0.85, base.y + SW.y * 0.9 + bh * 0.9, base.z);
  handL.rotation.set(0.5 - 0.22 * rL + 0.35 * warm + 0.16 * insp + 0.3 * turnL - SW.vy * 0.22 + 0.1 * ST.hug, -0.32 - 0.18 * rL + 0.22 * j + 0.14 * ST.hug, 0.08 + SW.r * 0.9 - 0.25 * j);
  /* palms turn up to hold; a hand that only reaches goes out palm down. Fingers close on what they hold */
  const gripOf = id => { const m = id && meta[id]; return !m ? 0 : m.grip != null ? m.grip : m.two || m.load ? 0.2 : 0.5; };
  const mdR = kR && held[kR], mdL = kL && held[kL];
  const inR = mdR && !mdR.out ? ease(mdR.k) : 0, inL = mdL && !mdL.out ? ease(mdL.k) : 0;
  const under = mR && (mR.two || mR.load) && !kL ? 1 : 0;                 /* the other hand comes under a thing that wants two */
  /* a hand at rest is never flat: the fingers lie in a loose curl that settles a little, slowly, as I breathe; reaching
     opens them, holding closes them round the thing */
  const rest = 0.3 + (RM ? 0 : 0.035 * Math.sin(t * 0.55) + 0.02 * Math.sin(t * 1.3 + 1)), restL = 0.3 + (RM ? 0 : 0.035 * Math.sin(t * 0.5 + 2) + 0.02 * Math.sin(t * 1.1 + 4));
  const cR = striking ? 0.95 : kR ? Math.max(gripOf(kR), 0.3) * inR * (1 - 0.55 * turnR) + rest * (1 - inR) : warm > 0 ? 0.2 : rest - 0.16 * rR;
  const cL = kL ? Math.max(gripOf(kL), 0.3) * inL * (1 - 0.55 * turnL) + restL * (1 - inL) : under ? 0.28 : warm > 0 ? 0.2 : restL - 0.16 * rL;
  const uR = striking ? 0.5 : kR ? 0.25 + 0.75 * inR : flyR ? 1 : 0, uL = kL ? 0.25 + 0.75 * inL : (under || flyL) ? 1 : kT ? 0.5 : 0;
  const rate = Math.min(1, dt * (RM ? 30 : 7));
  ST.curlR += (cR - ST.curlR) * rate; ST.curlL += (cL - ST.curlL) * rate; ST.upR += (uR - ST.upR) * rate; ST.upL += (uL - ST.upL) * rate;
  CURL.R.value = ST.curlR; CURL.L.value = ST.curlL;
  inner.R.rotation.z = -(1 - ST.upR) * Math.PI; inner.L.rotation.z = (1 - ST.upL) * Math.PI;
  camera.updateMatrixWorld(); models(dt, striking);
  if (lit) { const f = RM ? 1 : 0.9 + 0.12 * Math.sin(t * 17) + 0.06 * Math.sin(t * 31); flameG.scale.set(1.5 * f, 1.5 * (2 - f), 1); flameG.quaternion.copy(match.getWorldQuaternion(q1).invert()).multiply(camera.quaternion); }
}
/* a held thing answers a touch: its edge glows and it gives a little */
export function pulseHeld(key) { PULSE.value = 1; const md = held[S.held[key]]; if (md) md.sq = 1; }
/* for the tests: where the hands and what they hold are, in the eye's own space */
export function handsInfo() {
  const o = { show: [HV.show, HV.showL], curl: [ST.curlR, ST.curlL], up: [ST.upR, ST.upL], R: handR.position.toArray(), L: handL.position.toArray(), sway: [SW.x, SW.y, SW.r, SW.ox, SW.oz], visible: hands.visible, rested: rested.map(m => ({ id: m.userData.id, p: m.position.toArray(), place: m.userData.place })), models: {} };
  for (const id in held) { const md = held[id]; if (!md.m.visible) continue; md.m.getWorldPosition(v1); camera.worldToLocal(v1); o.models[id] = { slot: md.slot, k: md.k, out: !!md.out, flip: md.flip, p: v1.toArray(), q: md.m.quaternion.toArray() }; md.m.getWorldPosition(v1).project(camera); o.models[id].s = [(v1.x * 0.5 + 0.5) * innerWidth, (-v1.y * 0.5 + 0.5) * innerHeight]; }
  return o;
}
