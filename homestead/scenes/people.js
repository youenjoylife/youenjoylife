/* people: the ones who live here, met as living people from chapter two on (SCRIPT.md 5.2). Solid and ordinary, in the
   toon paint with its ink, and a little hard to hold at the edges: when I am afraid the edges flicker; when I am not, the
   light comes a little way through them, and I stop noticing. They never speak. They ask and answer with the body: a
   chin tipped toward the goats, a finger tapped on a latch, a head shaken once, a hand chopping at the water, a hand
   lifted the way you lift it to someone you will see at supper. Each is three painted pieces (body, head, right arm).
   person(id) makes one; gesture(p, name, secs) plays a gesture; stepPerson(p, dt, t) moves them every frame. */
import { THREE, RM, clamp, sm } from '../world3d/core/base.js';
import { M, box, cyl, ball, shade2, vary, paintMat, made, INKTHIN } from '../world3d/world/paint.js';

const P = Math.PI;
/* one material for all of them: the edge of a person, read by the band */
const MATP = paintMat();
MATP.uniforms.uEdgeL = { value: 0 }; MATP.uniforms.uEdgeF = { value: 0 };
MATP.fragmentShader = MATP.fragmentShader.replace('uniform vec3 uInk;uniform float uGlowAdd,uSolid,uAlive;', 'uniform vec3 uInk;uniform float uGlowAdd,uSolid,uAlive,uEdgeL,uEdgeF;')
  .replace(/gl_FragColor=vec4\(applyFog\(c,vW\),1\.\);(\s*#endif\s*\}\s*)$/, `float nv2=abs(dot(n,normalize(cameraPosition-vW)));float eg2=1.-smoothstep(.12,.5,nv2);
  c=mix(c,uGlowCol*1.05+uLight*.2,eg2*uEdgeL);
  if(uEdgeF>0.){float hh=fract(sin(dot(floor(gl_FragCoord.xy/2.),vec2(12.9898,78.233))+floor(uTime*${RM ? '0.' : '13.'})*.37)*43758.5453);if(eg2>.55&&hh<uEdgeF*.55)discard;}
  gl_FragColor=vec4(applyFog(c,vW),1.);$1`);
MATP.needsUpdate = true;
/* the band, as the edges: fear flickers, open lets the light through */
export function edges(band, dt = 1) { const u = MATP.uniforms, L = band == 'open' ? 0.55 : band == 'wary' ? 0.15 : 0, F = band == 'fear' ? 1 : 0;
  u.uEdgeL.value += (L - u.uEdgeL.value) * Math.min(1, dt * 0.8); u.uEdgeF.value += (F - u.uEdgeF.value) * Math.min(1, dt * 0.8); }

const lathe = (b, prof, col, sz = 0.8, n = 14, at = M()) => b.add(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), n), at.clone().multiply(M(0, 0, 0, 0, 0, 0, 1, 1, sz)), col);
const up = new THREE.Vector3(0, 1, 0);
/* a rounded limb from a to c: a tapered piece with a ball at each end, so nothing reads as a stick */
function limb(b, a, c, r0, r1, col, seg = 9) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...c), d = B.clone().sub(A), L = d.length();
  b.add(cyl(r1, r0, L, seg), new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(up, d.normalize()), new THREE.Vector3(1, 1, 1)), col);
  b.add(ball(r0, 0), M(...a), col, { round: true }); b.add(ball(r1, 0), M(...c), col, { round: true });
}
/* a hand: a soft mitten of a palm, the fingers curled together, a thumb */
function hand(b, x, y, z, skin, s = 1, side = 1) {
  b.add(ball(1, 1), M(x, y, z, 0, 0, 0, 0.042 * s, 0.055 * s, 0.03 * s), skin, { round: true });
  b.add(ball(1, 0), M(x, y - 0.045 * s, z + 0.006 * s, 0.2, 0, 0, 0.036 * s, 0.03 * s, 0.026 * s), skin, { round: true });
  b.add(ball(1, 0), M(x + side * 0.034 * s, y - 0.004 * s, z + 0.016 * s, 0, 0, side * 0.5, 0.014 * s, 0.032 * s, 0.014 * s), skin, { round: true });
}
/* a face: eyes with a point of light, brows, a nose, ears, warm cheeks and a mouth */
const face = (b, y, z, skin, brow, cheek = '#d88a78') => {
  for (const s of [-1, 1]) { b.add(ball(0.019, 1), M(s * 0.05, y, z), vary('#2a1e22', 0.02), { round: true }); b.add(ball(0.006, 1), M(s * 0.054, y + 0.006, z + 0.016), vary('#ffffff', 0));
    b.add(box(0.045, 0.012, 0.014), M(s * 0.052, y + 0.036, z - 0.006, 0.1, 0, -s * 0.12), vary(brow, 0.04));
    b.add(ball(1, 0), M(s * 0.075, y - 0.035, z - 0.018, 0, 0, 0, 0.026, 0.018, 0.01), vary(cheek, 0.04), { round: true });
    b.add(ball(1, 0), M(s * 0.135, y - 0.012, -0.0, 0, 0, 0, 0.018, 0.034, 0.024), skin, { round: true }); }
  b.add(ball(1, 1), M(0, y - 0.03, z + 0.012, 0, 0, 0, 0.022, 0.028, 0.026), skin, { round: true });
  b.add(box(0.05, 0.008, 0.01), M(0, y - 0.075, z - 0.01, 0, 0, 0), vary('#8a4a44', 0.04));
};
/* who they are, to look at (SCRIPT.md 5.2, after world3d/core/founders.js) */
const LOOK = {
  /* Tamsin: tall, straight, a grey plait, a straw hat, a sage dress, a rust shawl; rough hands */
  tamsin: { h: 0.96,
    body(b) { const dress = shade2('#5f7058', '#9aa67a', 0.1, 1.3), skin = vary('#c99a70', 0.03), rust = vary('#b5683a', 0.06);
      lathe(b, [[0, 0.02], [0.37, 0.02], [0.38, 0.08], [0.34, 0.4], [0.27, 0.8], [0.235, 0.98], [0.215, 1.2], [0.24, 1.36], [0.2, 1.46], [0.07, 1.52], [0, 1.52]], dress);
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b.add(ball(1, 0), M(Math.cos(a) * 0.36, 0.05, Math.sin(a) * 0.29, 0, -a, 0, 0.05, 0.04, 0.03), shade2('#4e5e48', '#5f7058', 0, 0.1), { round: true }); }   /* the hem's folds */
      for (const s of [-1, 1]) b.add(ball(1, 1), M(s * 0.09, 0.04, 0.24, 0, 0, 0, 0.07, 0.05, 0.1), vary('#4a3428', 0.05), { round: true });                        /* her boots, under the hem */
      b.add(new THREE.TorusGeometry(0.17, 0.09, 8, 16), M(0, 1.4, 0, P / 2 + 0.12, 0, 0), rust);
      b.add(ball(1, 2), M(0, 1.28, -0.17, 0.2, 0, 0, 0.22, 0.14, 0.07), vary('#a85a30', 0.05), { round: true });                         /* the shawl's point down her back */
      for (let i = 0; i < 7; i++) b.add(new THREE.ConeGeometry(0.012, 0.07, 4), M((i - 3) * 0.05, 1.13 + Math.abs(i - 3) * 0.025, -0.2, P + 0.25, 0, 0), vary('#8a4424', 0.05));   /* its fringe */
      for (const s of [-1, 1]) b.add(ball(1, 1), M(s * 0.22, 1.38, 0.01, 0, 0, 0, 0.085, 0.07, 0.08), rust, { round: true });                  /* shoulders, under the shawl */
      limb(b, [-0.26, 1.36, 0.02], [-0.29, 1.1, 0.05], 0.06, 0.052, dress); limb(b, [-0.29, 1.1, 0.05], [-0.3, 0.92, 0.06], 0.052, 0.045, dress);
      b.add(new THREE.TorusGeometry(0.046, 0.014, 5, 12), M(-0.3, 0.92, 0.06, P / 2, 0, 0), vary('#d8cdb0', 0.04)); hand(b, -0.3, 0.86, 0.06, skin, 1, 1);
      lathe(b, [[0, 0.42], [0.25, 0.44], [0.27, 0.62], [0.25, 0.9], [0, 0.95]], vary('#d8cdb0', 0.04), 0.4, 14, M(0, 0, 0.17));                                  /* an apron */
      b.add(box(0.15, 0.1, 0.02), M(0.05, 0.62, 0.29, -0.06, 0, 0.04), vary('#c4b898', 0.04)); b.add(box(0.15, 0.012, 0.024), M(0.05, 0.665, 0.292, -0.06, 0, 0.04), vary('#9a8a68', 0.04));   /* its pocket */
      b.add(new THREE.TorusGeometry(0.235, 0.018, 5, 18), M(0, 0.94, 0, P / 2, 0, 0, 1, 0.8, 1), vary('#9a8a68', 0.04)); },                   /* the apron strings */
    head(b) { const skin = vary('#c99a70', 0.03), straw = vary('#d9c48a', 0.06), hair = vary('#8a8078', 0.05);
      b.add(cyl(0.055, 0.065, 0.1, 10), M(0, 0.0, 0), skin);
      b.add(ball(1, 2), M(0, 0.14, 0.01, 0, 0, 0, 0.135, 0.145, 0.135), skin, { round: true }); b.add(ball(0.146, 2), M(0, 0.175, -0.035, 0, 0, 0, 1, 0.92, 1), hair, { round: true }); face(b, 0.152, 0.13, skin, '#6a625c');
      for (let i = 0; i < 6; i++) b.add(ball(1, 1), M(0.01 + Math.sin(i * 1.3) * 0.012, 0.04 - i * 0.075, -0.15 - i * 0.012, 0.1, 0, (i % 2 ? 1 : -1) * 0.4, 0.04 - i * 0.003, 0.045, 0.035), hair, { round: true });   /* the plait */
      b.add(cyl(0.018, 0.02, 0.03, 8), M(0.01, -0.41, -0.22), vary('#b5683a', 0.05));
      b.add(cyl(0.4, 0.42, 0.025, 20), M(0, 0.26, 0, 0.1, 0, 0.04), straw); b.add(cyl(0.13, 0.16, 0.13, 14), M(0, 0.33, 0, 0.1, 0, 0.04), straw);
      b.add(new THREE.TorusGeometry(0.41, 0.016, 4, 22), M(0, 0.262, 0, P / 2 + 0.1, 0, 0.04), vary('#c4ae70', 0.05));                         /* a rolled brim */
      b.add(cyl(0.165, 0.165, 0.035, 14), M(0, 0.285, 0, 0.1, 0, 0.04), vary('#b5683a', 0.05));
      for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; b.add(ball(1, 0), M(0.15 + Math.cos(a) * 0.022, 0.31, 0.06 + Math.sin(a) * 0.022, 0, 0, 0, 0.018, 0.012, 0.018), vary('#f0e4c0', 0.04), { round: true }); }
      b.add(ball(0.014, 1), M(0.15, 0.318, 0.06), vary('#e8b040', 0.04), { round: true }); },                                                  /* a flower in the band */
    arm(b) { const sl = shade2('#5f7058', '#9aa67a', -0.5, 0);
      limb(b, [0, -0.02, 0], [0, -0.26, 0.01], 0.06, 0.052, sl); limb(b, [0, -0.26, 0.01], [0, -0.44, 0.02], 0.052, 0.045, sl);
      b.add(new THREE.TorusGeometry(0.046, 0.014, 5, 12), M(0, -0.45, 0.02, P / 2, 0, 0), vary('#d8cdb0', 0.04)); hand(b, 0, -0.51, 0.02, vary('#c99a70', 0.03), 1, -1); } },
  /* Orrin: long and stooped, a grey cap, a grey blue coat, wet to the knee */
  orrin: { h: 0.98,
    body(b) { const coat = shade2('#4f5a62', '#8796a0', 0.4, 1.4), skin = vary('#c8a07a', 0.03), wet = vary('#3a424a', 0.05), trews = vary('#5a5048', 0.05);
      for (const s of [-1, 1]) { limb(b, [s * 0.1, 0.62, 0], [s * 0.1, 0.34, 0.01], 0.08, 0.072, trews); limb(b, [s * 0.1, 0.34, 0.01], [s * 0.1, 0.1, 0], 0.072, 0.066, wet);
        b.add(ball(1, 1), M(s * 0.1, 0.36, 0.06, 0, 0, 0, 0.05, 0.05, 0.02), vary('#6a5e50', 0.05), { round: true });                      /* a patched knee */
        b.add(ball(1, 1), M(s * 0.1, 0.06, 0.05, 0, 0, 0, 0.08, 0.065, 0.13), vary('#3a2a22', 0.05), { round: true }); }                 /* boots */
      lathe(b, [[0, 0.6], [0.31, 0.6], [0.3, 0.66], [0.28, 0.8], [0.23, 1.05], [0.21, 1.28], [0.24, 1.38], [0.19, 1.47], [0.07, 1.52], [0, 1.52]], coat, 0.78);
      b.add(new THREE.TorusGeometry(0.15, 0.05, 7, 16), M(0, 1.46, 0.01, P / 2 + 0.15, 0, 0), vary('#3f4a52', 0.05));                      /* the collar turned up */
      for (let i = 0; i < 4; i++) b.add(cyl(0.018, 0.018, 0.012, 8), M(0, 1.3 - i * 0.16, 0.2 + i * 0.012, P / 2 - 0.15, 0, 0), vary('#c8b88a', 0.05));   /* buttons */
      for (const s of [-1, 1]) b.add(box(0.12, 0.1, 0.02), M(s * 0.14, 0.82, 0.2, -0.15, s * 0.4, 0), vary('#46525a', 0.04));                   /* pockets */
      b.add(box(0.44, 0.05, 0.34), M(0, 1.0, 0, 0, 0, 0, 0.84, 1, 0.86), vary('#3A2817', 0.04), { round: true }); b.add(box(0.05, 0.05, 0.012), M(0, 1.0, 0.15), vary('#b89a4a', 0.04));
      for (const s of [-1, 1]) b.add(ball(1, 1), M(s * 0.21, 1.38, 0.02, 0, 0, 0, 0.08, 0.07, 0.08), coat, { round: true });
      limb(b, [-0.24, 1.36, 0.04], [-0.26, 1.12, 0.1], 0.06, 0.054, coat); limb(b, [-0.26, 1.12, 0.1], [-0.27, 0.94, 0.16], 0.054, 0.048, coat);
      hand(b, -0.27, 0.88, 0.17, skin, 1.05, 1); },
    head(b) { const skin = vary('#c8a07a', 0.03), grey = vary('#9a9a94', 0.05);
      b.add(cyl(0.055, 0.065, 0.1, 10), M(0, 0.0, 0), skin);
      b.add(ball(1, 2), M(0, 0.14, 0.01, 0, 0, 0, 0.13, 0.142, 0.13), skin, { round: true }); b.add(ball(0.14, 2), M(0, 0.16, -0.04, 0, 0, 0, 1, 0.9, 1), vary('#8a8a86', 0.05), { round: true }); face(b, 0.15, 0.124, skin, '#9a9a94', '#c8806e');
      /* a beard, in soft lumps */
      for (const [x, y, z, r] of [[0, 0.04, 0.1, 0.075], [-0.06, 0.06, 0.08, 0.05], [0.06, 0.06, 0.08, 0.05], [0, -0.03, 0.09, 0.055], [-0.03, -0.07, 0.08, 0.035], [0.03, -0.07, 0.08, 0.035]]) b.add(ball(1, 1), M(x, y, z, 0, 0, 0, r, r * 1.1, r * 0.8), grey, { round: true });
      b.add(ball(1, 1), M(0, 0.085, 0.13, 0, 0, 0, 0.05, 0.016, 0.02), vary('#b0b0a8', 0.04), { round: true });                         /* the moustache */
      b.add(ball(1, 2), M(0, 0.25, 0.01, 0, 0, 0, 0.158, 0.08, 0.168), vary('#3f4a52', 0.05), { round: true }); b.add(ball(1, 1), M(0, 0.225, 0.16, 0.15, 0, 0, 0.11, 0.014, 0.07), vary('#3a444c', 0.05), { round: true });
      b.add(ball(0.025, 1), M(0, 0.33, 0.01), vary('#3a444c', 0.05), { round: true }); },
    arm(b) { const sl = shade2('#4f5a62', '#8796a0', -0.5, 0);
      limb(b, [0, -0.02, 0], [0, -0.26, 0.01], 0.06, 0.054, sl); limb(b, [0, -0.26, 0.01], [0, -0.44, 0.02], 0.054, 0.048, sl);
      b.add(new THREE.TorusGeometry(0.05, 0.012, 5, 12), M(0, -0.45, 0.02, P / 2, 0, 0), vary('#3f4a52', 0.05)); hand(b, 0, -0.51, 0.02, vary('#c8a07a', 0.03), 1.05, -1); } }
};
/* poses: how far down the body goes, how far it leans forward */
const POSE = { stand: [0, 0], lean: [0, 0.16], stoop: [0, 0.3], kneel: [-0.5, 0.3], sit: [-0.46, 0.06], crouch: [-0.42, 0.5] };
export function person(id) {
  const k = LOOK[id], g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const body = made(k.body, INKTHIN, MATP); inner.add(body);
  const head = new THREE.Group(); head.position.set(0, 1.52, 0); inner.add(head); head.add(made(k.head, INKTHIN, MATP));
  const arm = new THREE.Group(); arm.position.set(0.25, 1.38, 0.03); inner.add(arm); arm.add(made(k.arm, INKTHIN, MATP));
  inner.scale.setScalar(k.h || 1);
  const p = { id, g, inner, body, head, arm, pose: 'stand', pk: [0, 0], gest: null, look: null, ph: Math.random() * 6, hy: 0, hx: 0, ax: 0, az: 0 };
  g.userData.person = p; return p;
}
/* a gesture: chin (tip toward the look point), tap (reach and tap twice), shake (the head, once), chop (a hand at the
   water), lift (a hand raised), point, weave, clean, eat, laugh, milk */
export function gesture(p, name, secs) { p.gest = { name, t: 0, secs: secs || ({ chin: 2.6, tap: 2.2, shake: 1.6, chop: 4.5, lift: 3, point: 3, laugh: 2.4, eat: 3 })[name] || 4 }; }
const v = new THREE.Vector3();
export function stepPerson(p, dt, t) {
  if (!p.g.visible) return;
  const want = POSE[p.pose] || POSE.stand; p.pk[0] += (want[0] - p.pk[0]) * Math.min(1, dt * 3); p.pk[1] += (want[1] - p.pk[1]) * Math.min(1, dt * 3);
  const br = RM ? 0 : Math.sin(t * 1.3 + p.ph);
  p.inner.position.y = p.pk[0]; p.inner.rotation.x = p.pk[1] + br * 0.006;
  /* the head: toward what they look at (a point in the world), limited to what a neck can do */
  let hy = 0, hx = 0;
  if (p.look) { p.g.updateMatrixWorld(); v.set(...p.look); p.inner.worldToLocal(v); v.sub(p.head.position); hy = clamp(Math.atan2(v.x, v.z), -1.1, 1.1); hx = clamp(-Math.atan2(v.y, Math.hypot(v.x, v.z)), -0.5, 0.6); }
  let ax = 0, az = 0.06, gx = 0, gy = 0, sh = 0;
  const G = p.gest;
  if (G) { G.t += dt; const u = clamp(G.t / G.secs, 0, 1), on = sm(0, 0.18, u) * (1 - sm(0.82, 1, u)), w = RM ? 0 : 1;
    if (G.name == 'chin') { gx = -0.32 * on; }
    else if (G.name == 'shake') { gy = Math.sin(u * P * 4) * 0.35 * on; }
    else if (G.name == 'tap') { ax = -1.15 * on + Math.max(0, Math.sin(u * P * 6)) * 0.18 * on * w; az = 0.2 * on; }
    else if (G.name == 'chop') { ax = -1.5 * on + Math.sin(u * P * 9) * 0.45 * on * w; az = 0.15 * on; }
    else if (G.name == 'lift') { ax = -2.7 * on; az = 0.25 * on; }
    else if (G.name == 'point') { ax = -1.45 * on; az = -0.1 * on; }
    else if (G.name == 'weave' || G.name == 'clean' || G.name == 'milk') { ax = -0.9 * on + Math.sin(t * (G.name == 'milk' ? 7 : 3)) * 0.18 * on * w; az = (G.name == 'weave' ? Math.sin(t * 1.6) * 0.3 : 0.1) * on * w; }
    else if (G.name == 'eat') { const e = Math.max(0, Math.sin(u * P * 3)); ax = -1.9 * on * e - 0.7 * on * (1 - e); az = -0.5 * on * e; }
    else if (G.name == 'laugh') { gx = 0.25 * on; sh = Math.sin(t * 22) * 0.01 * on * w; }
    if (G.t >= G.secs && !G.hold) p.gest = null; }
  p.hy += (hy + gy - p.hy) * Math.min(1, dt * 4); p.hx += (hx + gx - p.hx) * Math.min(1, dt * 4);
  p.head.rotation.set(p.hx, p.hy, 0, 'YXZ'); p.inner.position.y += sh;
  p.ax += (ax - p.ax) * Math.min(1, dt * 6); p.az += (az - p.az) * Math.min(1, dt * 6); p.arm.rotation.set(p.ax, 0, p.az);
}
