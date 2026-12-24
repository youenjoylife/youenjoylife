/* echoes: the people who lived here, or only the world doing what it does. Each is a moment I am never sure I saw:
   a shape in the warm air over the stones that might be a child stacking them, or a bird; light in the water that moves
   like someone with a pail, or is only the ripple; a knot of branches in the hedge's shadow that stands like someone at
   the gate. Each is made of the place's own stuff (stones and warm air, ripple light, twigs, dust, smoke and embers,
   blown grass, leaves and dew), half formed, and goes back to being that stuff when I look straight at it or my finger
   comes near. They come when I am still, at the edge of what I look at. They never speak. What they do is the clue.
   Each is one painted piece with a thin ink of its own colour, and they share one small pool of motes. */
import { THREE, RM, C, clamp, sm } from '../world3d/core/base.js';
import { scene, Q } from '../world3d/core/gfx.js';
import { M, box, cyl, ball, paintMat, made } from '../world3d/world/paint.js';
import { glowSlot } from '../world3d/core/feedback.js';

const P = Math.PI;
/* their own dice, so building them leaves the world's seed alone */
let seed = 7331; const rn = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }, ra = (a, b) => a + (b - a) * rn();
const col = (h, amt = 0.1) => { const c = C(h), t = new THREE.Color(); return () => t.copy(c).multiplyScalar(1 + (rn() - 0.5) * amt * 2); };
const mix2 = (a, b) => { const A = C(a), B = C(b), t = new THREE.Color(); return () => t.copy(A).lerp(B, rn()); };
const up = new THREE.Vector3(0, 1, 0);
/* a thin piece from a to c */
function limb(b, a, c, r0, r1, colr, seg = 5) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...c), d = B.clone().sub(A), L = d.length();
  b.add(cyl(r1, r0, L, seg), new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(up, d.normalize()), new THREE.Vector3(1, 1, 1)), colr);
}
/* fill a rough silhouette (a list of ellipsoids [x, y, z, rx, ry, rz]) with loose pieces, mostly near its skin, so it
   reads as a shape from far and as a heap of the world's things from near */
function scatter(b, parts, n, piece) {
  const w = parts.map(p => p[3] * p[4] * p[5]), tot = w.reduce((a, x) => a + x, 0);
  for (let i = 0; i < n; i++) {
    let r = rn() * tot, j = 0; while (r > w[j] && j < parts.length - 1) r -= w[j++];
    const [x, y, z, a, h, c] = parts[j]; let u, v, s; do { u = ra(-1, 1); v = ra(-1, 1); s = ra(-1, 1); } while (u * u + v * v + s * s > 1);
    const k = 0.55 + 0.45 * Math.cbrt(rn()), l = Math.hypot(u, v, s) || 1; piece(b, x + u / l * a * k, y + v / l * h * k, z + s / l * c * k, i, j);
  }
}
/* the soft shape under the pieces, so the whole reads at a glance */
const core = (b, parts, c) => parts.forEach(([x, y, z, a, h, d]) => b.add(ball(1, 2), M(x, y, z, 0, 0, 0, a * 0.86, h * 0.86, d * 0.86), c, { round: true }));
const rot = () => [ra(0, 6.3), ra(0, 6.3), ra(0, 6.3)];
const leaf = (b, x, y, z, s, c) => { const [a, e, f] = rot(); b.add(ball(1, 1), M(x, y, z, a, e, f, s, s * 0.22, s * 1.7), c, { round: true }); };
const pebble = (b, x, y, z, s, c) => b.add(ball(1, 1), M(x, y, z, ra(-0.4, 0.4), ra(0, 6), ra(-0.4, 0.4), s, s * ra(0.55, 0.8), s * ra(0.8, 1.1)), c, { round: true });
const blob = (b, x, y, z, s, c) => b.add(ball(1, 1), M(x, y, z, 0, ra(0, 6), 0, s, s * ra(0.8, 1.2), s), c, { round: true });

/* ---- the shapes. Units are a grown person's (about 1.7 tall), facing +z; o.h scales them */
const SHAPES = {
  /* over the cairn: small, hunched, quick. Stones and warm air. A child kneeling, or a bird with its wings half up */
  heat(b) {
    const st = mix2('#d9a64a', '#ffe0a0'), warm = col('#ffcf6a', 0.08), red = col('#ff8a4a', 0.08);
    const parts = [[0, 0.6, 0, 0.32, 0.38, 0.3], [0, 1.1, 0.08, 0.18, 0.18, 0.18]]; core(b, parts, col('#f0b858', 0.04));
    scatter(b, parts, 30, (b, x, y, z) => pebble(b, x, y, z, ra(0.06, 0.11), st));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) leaf(b, s * (0.3 + i * 0.03), 0.72 + i * 0.07, -0.08 - i * 0.05, 0.1, warm);   /* wings, or shoulders */
    for (let i = 0; i < 5; i++) leaf(b, 0.04 * Math.sin(i), 1.0 - i * 0.04, -0.2 - i * 0.09, 0.07 - i * 0.006, red);                     /* a scarf, or a tail */
    b.add(new THREE.ConeGeometry(0.05, 0.16, 4), M(0, 1.1, 0.33, P / 2, 0, 0), warm);                                                   /* a beak, or a hand held out */
  },
  /* at the seep: tall, slow, rings of water light stacked into a shape that walks like someone with a pail */
  ripple(b) {
    const prof = [[0.03, 0.4], [0.05, 0.34], [0.2, 0.32], [0.4, 0.27], [0.6, 0.22], [0.8, 0.19], [1.0, 0.16], [1.18, 0.15], [1.34, 0.19], [1.46, 0.14], [1.6, 0.11], [1.7, 0.12], [1.8, 0.08]];
    const wc = mix2('#a9d2f0', '#f2fbff');
    prof.forEach(([y, r], i) => { b.add(new THREE.TorusGeometry(r, 0.012 + 0.008 * (i % 2), 4, 18), M(ra(-0.02, 0.02), y, ra(-0.02, 0.02), P / 2 + ra(-0.12, 0.12), 0, ra(-0.12, 0.12)), wc);
      if (i % 3 == 1) b.add(new THREE.TorusGeometry(r * 0.6, 0.014, 4, 12), M(0, y + 0.06, 0, P / 2 + ra(-0.2, 0.2), 0, 0), wc); });
    for (let i = 0; i < 10; i++) { const y = ra(0.2, 1.6); b.add(ball(1, 1), M(ra(-0.12, 0.12), y, ra(-0.12, 0.12), 0, 0, 0, 0.03, 0.05, 0.03), col('#ffffff', 0.04), { round: true }); }
  },
  /* on a gatepost (chapter two): the shimmer of heat over the post and the dust a goat raises, all in straight lines.
     Upright, angular, a straight back and a flat brim; it could be someone resting an arm on the gate, or the post's
     own heat haze with a hair of goat caught in it */
  latch(b) {
    const sl = mix2('#5f7058', '#b8c48a'), rust = col('#b5683a', 0.1), dust = mix2('#c9ae80', '#efe0b8'), straw = col('#e3cf8e', 0.06);
    const S = (x, y, z, w, h, d, c, r = 0) => b.add(box(w, h, d), M(x, y, z, 0, 0, r), c);
    for (let i = 0; i < 9; i++) { const x = -0.2 + i * 0.05; S(x, 0.62 + ra(-0.03, 0.03), ra(-0.06, 0.06), 0.016, 1.15 - Math.abs(x) * 0.6, 0.016, sl); }          /* a straight back, a long skirt of lines */
    for (let i = 0; i < 6; i++) S(ra(-0.16, 0.16), 1.32 + i * 0.012, ra(-0.05, 0.05), 0.34, 0.016, 0.016, rust, ra(-0.15, 0.15));                                 /* a shawl, or a rail */
    for (let i = 0; i < 4; i++) S(0.24, 1.25 - i * 0.012, 0.18 + i * 0.03, 0.016, 0.016, 0.4, sl);                                                                 /* an arm along the gate */
    for (let i = 0; i < 5; i++) S(ra(-0.07, 0.07), 1.6, ra(-0.07, 0.07), 0.016, 0.2, 0.016, dust);                                                                 /* a head of dust */
    for (let i = 0; i < 12; i++) { const a = i / 12 * P; b.add(box(0.62, 0.012, 0.028), M(0, 1.74, 0, 0, a, 0), straw); }      /* a flat brim */
    b.add(box(0.2, 0.1, 0.2), M(0, 1.8, 0), straw);
    for (let i = 0; i < 16; i++) b.add(box(0.012, ra(0.05, 0.14), 0.012), M(ra(-0.3, 0.3), ra(0.0, 0.4), ra(-0.2, 0.2), ra(-0.4, 0.4), 0, ra(-0.4, 0.4)), dust);       /* dust at the foot */
  },
  /* on the stream bank (chapter two): water light thrown up on the bank, broken by ripples. Long and stooped, made of
     upright lines that waver, banded across like the light off moving water; it casts no reflection */
  walker(b) {
    const wl = mix2('#4f5a62', '#cfe4f0'), hi = col('#f2fbff', 0.04);
    for (let i = 0; i < 26; i++) { const a = ra(-0.2, 0.2), z = ra(-0.12, 0.12), h = ra(1.3, 1.75) - Math.abs(a) * 0.8, lean = 0.22;
      limb(b, [a, 0.02, z], [a * 0.8, h, z + h * lean * 0.5], 0.008, 0.006, wl, 3); }
    for (let i = 0; i < 9; i++) { const y = 0.25 + i * 0.16; b.add(box(0.46 - i * 0.02, 0.012, 0.03), M(0, y, y * 0.11 + 0.04, 0, ra(-0.2, 0.2), 0), hi); }   /* the bands of thrown light */
    b.add(ball(1, 1), M(0, 1.72, 0.36, 0, 0, 0, 0.11, 0.12, 0.12), wl, { round: true });                                                                     /* a head bowed toward the water */
    b.add(ball(1, 1), M(0, 1.78, 0.34, 0, 0, 0, 0.13, 0.05, 0.14), col('#4f5a62', 0.06), { round: true });                                                   /* a cap */
    limb(b, [0.18, 1.35, 0.25], [0.3, 0.9, 0.55], 0.03, 0.02, wl, 4);                                                                                         /* a hand toward the water */
  },
  /* in the hedge's shadow: a sturdy knot of branches that stands like someone at the gate, a hat of twigs, a belt of them */
  knot(b) {
    const tw = mix2('#6a4428', '#c9823a'), lit = col('#ffb04a', 0.1), lf = mix2('#6a7a3a', '#a8a04a');
    const L = (a, c, r = 0.03) => limb(b, a, c, r, r * 0.6, tw, 4);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const o = ra(-0.05, 0.05); L([s * 0.14 + o, 0.0, ra(-0.04, 0.04)], [s * 0.18 + o, 0.9, ra(-0.05, 0.05)], 0.035); }          /* legs */
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, r = ra(0.24, 0.34); L([Math.cos(a) * r * 0.9, 0.85, Math.sin(a) * r * 0.7], [Math.cos(a + 0.4) * r, 1.5, Math.sin(a + 0.4) * r * 0.75], 0.03); }  /* a broad trunk */
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, c = i / 9 * 6.28 + 0.9; L([Math.cos(a) * 0.33, 0.93, Math.sin(a) * 0.26], [Math.cos(c) * 0.33, 0.95, Math.sin(c) * 0.26], 0.026); }    /* a belt */
    L([0.3, 0.93, 0.08], [0.34, 0.62, 0.1], 0.02); b.add(box(0.06, 0.06, 0.16), M(0.3, 0.97, 0.1, 0, 0, 0.1), lit);                                                                        /* something hung from it */
    b.add(box(0.12, 0.14, 0.07), M(-0.3, 0.83, 0.1, 0, 0.3, 0), tw);
    L([0.32, 1.45, 0], [0.38, 1.22, 0.3], 0.04); L([0.38, 1.22, 0.3], [0.36, 1.34, 0.46], 0.03); L([-0.32, 1.45, 0], [-0.36, 1.0, 0.1], 0.04);                                         /* arms, reaching for the latch */
    scatter(b, [[0, 1.68, 0.02, 0.14, 0.15, 0.14]], 14, (b, x, y, z) => leaf(b, x, y, z, 0.07, lf));                                                                                 /* a head of leaves */
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; L([Math.cos(a) * 0.12, 1.8, Math.sin(a) * 0.12], [Math.cos(a + 0.3) * 0.32, 1.76 + ra(-0.03, 0.03), Math.sin(a + 0.3) * 0.32], 0.014); }  /* a brim */
  },
  /* on the near log: dust and dry leaves in a slant of light, rounded like someone sitting with a shawl, leaning down */
  dust(b) {
    const lv = mix2('#c98a2b', '#f3d27a'), sh = col('#e8a83a', 0.1);
    const parts = [[0, 0.75, 0, 0.34, 0.5, 0.3], [0, 1.3, 0, 0.32, 0.14, 0.27], [0, 1.6, 0.04, 0.14, 0.15, 0.14], [0, 1.66, -0.13, 0.08, 0.08, 0.08]]; core(b, parts, col('#d8a040', 0.04));
    scatter(b, parts, 54, (b, x, y, z, i, j) => leaf(b, x, y, z, j == 1 ? 0.1 : 0.075, j == 1 ? sh : lv));
    limb(b, [0.28, 1.3, 0.05], [0.3, 0.95, 0.4], 0.04, 0.03, lv);
  },
  /* round the fire: smoke and embers sat on the logs, hands to the warmth; the faces are only embers */
  ember(b, n) {
    const sm2 = mix2(['#7a3a2a', '#6a4a52', '#7a4a2a', '#5a3a3a'][n], '#ffb35a'), hot = col(['#ff8a3a', '#ffb35a', '#e8643a', '#ffd27a'][n], 0.1);
    const w = [1.15, 0.9, 1.3, 0.75][n], hh = [1.0, 1.12, 0.95, 0.8][n];
    const parts = [[0, 0.32, 0.08, 0.36 * w, 0.28, 0.36 * w], [0, 0.82 * hh, 0, 0.26 * w, 0.36 * hh, 0.22 * w], [0, 1.32 * hh, n == 0 ? 0.08 : 0.02, 0.13, 0.14, 0.13], [0, 0.78 * hh, 0.34, 0.16 * w, 0.06, 0.1]]; core(b, parts, sm2);
    scatter(b, parts, 20, (b, x, y, z) => blob(b, x, y, z, ra(0.08, 0.13), sm2));
    if (n == 0) for (let i = 0; i < 4; i++) leaf(b, 0, 1.4 - i * 0.03, -0.05 - i * 0.07, 0.12, sm2);        /* a hood, or smoke */
    if (n == 1) for (let i = 0; i < 6; i++) leaf(b, ra(-0.12, 0.12), 1.3 * hh - i * 0.08, -0.14, 0.09, sm2);   /* long hair, or smoke */
    for (let i = 0; i < 5; i++) b.add(ball(0.035, 1), M(ra(-0.07, 0.07), 1.32 * hh + ra(-0.06, 0.04), 0.14, 0, 0, 0), hot, { round: true });
  },
  /* on the ridge: blown grass, streaming downwind, in the shape of someone walking with an armful */
  chaff(b) {
    const g = mix2('#cdb870', '#f6eab0');
    const parts = [[0, 0.5, 0, 0.17, 0.5, 0.13], [0, 1.25, 0, 0.24, 0.3, 0.17], [0, 1.66, 0, 0.11, 0.12, 0.11]]; 
    scatter(b, parts, 150, (b, x, y, z) =>
      b.add(new THREE.ConeGeometry(0.016, ra(0.2, 0.4), 3), M(x, y, z, P / 2 + ra(-0.5, 0.5), ra(0, 6.3), ra(-0.5, 0.5)), g));
  },
  /* between the trunks: something tall of leaves and shadow, a bundle of sticks or antlers, and too many eyes of dew */
  moss(b) {
    const lv = mix2('#3f5c34', '#9ab86a'), dark = col('#2a3a2a', 0.08), dew = col('#f2fbff', 0.03);
    const parts = [[0, 0.55, 0, 0.19, 0.55, 0.15], [0, 1.25, 0, 0.26, 0.3, 0.2], [0, 1.66, 0.03, 0.14, 0.15, 0.14]]; core(b, parts, col('#4a6a3a', 0.04));
    scatter(b, parts, 50, (b, x, y, z) => leaf(b, x, y, z, ra(0.07, 0.1), rn() < 0.3 ? dark : lv));
    for (const s of [-1, 1]) { limb(b, [s * 0.06, 1.78, 0], [s * 0.2, 2.05, -0.04], 0.018, 0.01, dark); limb(b, [s * 0.15, 1.95, -0.02], [s * 0.3, 2.02, 0.06], 0.012, 0.007, dark); }
    [[0.06, 1.7], [-0.06, 1.7], [0.1, 1.6], [-0.1, 1.61], [0, 1.55], [0.13, 1.74], [-0.13, 1.73]].forEach(([x, y]) => b.add(ball(0.022, 1), M(x, y, 0.16), dew, { round: true }));
  }
};
/* how each one comes and goes, its own light, and its motes */
const STYLES = {
  heat: { tint: '#ffcf6a', rim: '#fff4cc', ink: '#a8642a', come: 'gather', mix: 0.42, wob: [0.012, 9, 7], rate: 1.6, flick: [9, 0.16], motes: 'heat', n: 18 },
  ripple: { tint: '#cfe8ff', rim: '#ffffff', ink: '#5a7fa8', come: 'rise', mix: 0.5, wob: [0.018, 5, 2.2], rate: 0.6, flick: [1.3, 0.1], motes: 'drip', n: 18 },
  knot: { tint: '#ffb04a', rim: '#ffe2a8', ink: '#4a2a1a', come: 'side', mix: 0.32, wob: [0.004, 3, 1], rate: 0.8, flick: [0.7, 0.06], motes: 'glint', n: 10 },
  dust: { tint: '#ffd27a', rim: '#fff0c0', ink: '#8a5a1a', come: 'gather', mix: 0.38, wob: [0.006, 4, 1.2], rate: 0.7, flick: [0.5, 0.08], motes: 'dust', n: 14 },
  ember: { tint: '#ff9a4a', rim: '#ffd890', ink: '#5a2a1a', come: 'fire', mix: 0.45, wob: [0.01, 7, 5], rate: 1.2, flick: [6, 0.14], motes: 'ember', n: 8 },
  chaff: { tint: '#f6e6a8', rim: '#fffbe0', ink: '#8a7a3a', come: 'gather', mix: 0.36, wob: [0.014, 6, 4], rate: 1, flick: [2, 0.1], motes: 'chaff', n: 14 },
  moss: { tint: '#cfe6a8', rim: '#f4ffe0', ink: '#24341e', come: 'walk', mix: 0.3, wob: [0.006, 4, 1.4], rate: 0.8, flick: [0.6, 0.08], motes: 'dew', n: 12 },
  latch: { tint: '#c8d29a', rim: '#fff0c8', ink: '#4a5a40', come: 'top', mix: 0.36, wob: [0.003, 2, 0.8], rate: 0.7, flick: [0, 0.3], tick: 1, motes: 'dust', n: 10 },
  walker: { tint: '#bfe0f2', rim: '#ffffff', ink: '#3f5a6e', come: 'rise', mix: 0.48, wob: [0.03, 1.2, 2.6], rate: 0.6, flick: [1.1, 0.12], motes: 'drip', n: 12 }
};
/* the 3D game's ghost paint, made to come in its own way: a reveal plane (uRev), coarser grain while half formed
   (uBlock), its own light (uTint, uRim), and a shimmer of its stuff (uWob) */
const UNI = 'uniform vec3 uInk;', MYUNI = 'uniform vec3 uInk,uTint,uRim;uniform vec4 uRev;uniform vec3 uWob;uniform float uBlock,uRate,uMix,uPulse;';
const REVEAL = `float rv=dot(uRev.xyz,vW)-uRev.w;vec2 gq=floor(gl_FragCoord.xy/max(1.,floor(uBlock)));
  float gh=fract(sin(dot(gq,vec2(12.9898,78.233))+floor(uTime*GHOSTRATE*uRate)*.37)*43758.5453);`;
function ghostMats(st) {
  const body = paintMat({ ghost: true, side: THREE.DoubleSide }), ink = paintMat({ outline: true, w: 0.0026, min: 0.006 });
  for (const m of [body, ink]) {
    m.defines.GHOST = 1; m.defines.GHOSTRATE = RM ? '0.' : '18.';
    Object.assign(m.uniforms, { uTint: { value: C(st.tint) }, uRim: { value: C(st.rim) }, uRev: { value: new THREE.Vector4(0, 0, 0, -1) }, uWob: { value: new THREE.Vector3(RM ? 0 : st.wob[0], st.wob[1], st.wob[2]) },
      uBlock: { value: 1 }, uRate: { value: st.rate }, uMix: { value: st.mix }, uPulse: { value: 1 }, uSolid: { value: 0 } });
    m.vertexShader = m.vertexShader.replace('uniform float uOutW', 'uniform vec3 uWob;uniform float uOutW').replace('vN=normalize', 'wp.x+=sin(wp.y*uWob.y+uTime*uWob.z)*uWob.x;wp.z+=cos(wp.y*uWob.y*.8+uTime*uWob.z*1.3)*uWob.x;vN=normalize');
    m.fragmentShader = m.fragmentShader.replace(UNI, MYUNI);
  }
  ink.uniforms.uInk.value = C(st.ink);
  ink.fragmentShader = ink.fragmentShader.replace(/gl_FragColor=vec4\(applyFog\(mix\(uInk,uInk\*uShadow\*1\.8,\.5\),vW\),1\.\);/,
    `${REVEAL}float ga=uSolid*.9*smoothstep(0.,.08,rv),gr=clamp((uBlock-1.)/3.,0.,1.);if(gh>mix(1.,ga*1.4,gr)||ga<.02)discard;gl_FragColor=vec4(applyFog(mix(uInk,uTint,.25),vW),ga);`);
  body.fragmentShader = body.fragmentShader.replace(/float nv=abs[\s\S]*?\.55\);\n/, `float nv=abs(dot(n,normalize(cameraPosition-vW)));float eg=1.-smoothstep(.08,.62,nv);${REVEAL}
  float ga=mix(.35,1.,1.-eg)*uSolid*smoothstep(0.,.08,rv),gr=clamp((uBlock-1.)/3.,0.,1.);if(gh>mix(1.,ga*1.4,gr)||ga<.02)discard;
  c=mix(c,uTint*(.62+band*.5),uMix)*uPulse+uRim*(eg*.35+(1.-smoothstep(0.,.14,rv))*.7);
`).replace(/gl_FragColor=vec4\(applyFog\(c,vW\),1\.\);(\s*#endif\s*\}\s*)$/, 'gl_FragColor=vec4(applyFog(c,vW),min(1.,ga*1.25));$1');
  body.transparent = ink.transparent = true;
  body.needsUpdate = ink.needsUpdate = true; return { body, ink };
}
/* the motes: one pool for all of them. Each echo has its own few, and its own way of moving them */
const MN = 168, mp = new Float32Array(MN * 3), mc = new Float32Array(MN * 3), ma = new Float32Array(MN), ms = new Float32Array(MN), mv = new Float32Array(MN * 3), ml = new Float32Array(MN * 2), mgr = new Float32Array(MN), mwg = new Float32Array(MN), mtw = new Float32Array(MN);
const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('aC', new THREE.BufferAttribute(mc, 3)); mg.setAttribute('aA', new THREE.BufferAttribute(ma, 1)); mg.setAttribute('aSz', new THREE.BufferAttribute(ms, 1));
const motes = new THREE.Points(mg, new THREE.ShaderMaterial({ uniforms: { uPx: { value: 1 } }, transparent: true, depthWrite: false,
  vertexShader: `attribute vec3 aC;attribute float aA,aSz;uniform float uPx;varying vec3 vC;varying float vA;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=uPx*aSz*260./max(-m.z,.5);vC=aC;vA=aA;}`,
  fragmentShader: `varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.1,d)*vA;if(a<.01)discard;gl_FragColor=vec4(vC+smoothstep(.22,0.,d)*.5,a);}` }));
motes.frustumCulled = false; motes.renderOrder = 7; motes.visible = false; scene.add(motes); let mUsed = 0;
const WIND = [0.8, 0.6], tv = new THREE.Vector3();
/* where each kind of mote is born (in the shape's own frame) and how it moves: [x, y, z], velocity, size, life, colour */
const MOTE = {
  heat: (i, k) => i % 3 ? { at: [ra(-0.3, 0.3), ra(0.3, 1.2), ra(-0.25, 0.3)], v: [0, ra(0.25, 0.5), 0], s: 0.05, life: ra(0.8, 1.4), c: '#ffd88a', wig: 3 }
    : { at: [0.02, 0.95 - ra(0, 0.1), -0.5], v: [ra(-0.1, 0.1), ra(0, 0.12), -ra(0.3, 0.5)], s: 0.06, life: ra(0.6, 1), c: '#ff9a5a', wig: 2 },          /* warm air going up; the scarf, or tail, going on in sparks */
  drip: () => ({ at: [ra(-0.3, 0.3), ra(0.1, 1.4), ra(-0.25, 0.25)], v: [0, -ra(0.1, 0.3), 0], g: -2.2, s: 0.045, life: ra(0.6, 1.1), c: '#e8f6ff' }),
  glint: () => ({ at: [ra(-0.35, 0.35), ra(0.8, 1.7), ra(-0.2, 0.3)], v: [0, 0.02, 0], s: 0.07, life: ra(0.4, 0.9), c: '#ffe0a0', tw: 1 }),
  dust: () => ({ at: [ra(-0.6, 0.6), ra(0.4, 1.9), ra(-0.4, 0.6)], v: [ra(-0.04, 0.04), ra(-0.03, 0.05), ra(-0.04, 0.04)], s: 0.04, life: ra(2, 4), c: '#fff0b0' }),
  ember: () => ({ at: [ra(-0.2, 0.2), ra(0.9, 1.3), ra(0, 0.2)], v: [ra(-0.05, 0.05), ra(0.25, 0.5), 0], s: 0.05, life: ra(1, 1.8), c: '#ffb04a', wig: 2, tw: 1 }),
  chaff: () => ({ at: [ra(-0.2, 0.2), ra(0.9, 1.5), ra(-0.2, 0.2)], v: [0, ra(0, 0.1), 0], w: 0.7, s: 0.04, life: ra(1, 2), c: '#f8eab8', wig: 4 }),
  dew: () => ({ at: [ra(-0.18, 0.18), ra(1.5, 1.78), 0.18], v: [0, 0, 0], s: 0.05, life: ra(0.5, 1.4), c: '#f4fdff', tw: 1 })
};

/* an older figure, kept for anything that still wants a plain one (founders.js draws its people the same way) */
const lathe = (b, prof, c, n = 12) => b.add(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), n), M(), c);
export function figure(b, k) { lathe(b, [[0, 0.02], [0.34, 0.02], [0.24, 0.98], [0.21, 1.26], [0.19, 1.46], [0, 1.51]], col(k.robe[1])); b.add(ball(0.14, 2), M(0, 1.66, 0.01), col(k.skin || '#d2a67c'), { round: true }); }

export const LIST = [];
const v = new THREE.Vector3();
/* o: style (one of SHAPES; ember takes n), h (scale), path(u, g) sets g.x, g.z, g.ry, g.lean, g.drop for u from 0 to 1 over
   o.secs, y(x, z) the ground, prop (a fill for a small thing that moves with them, placed by path as g.px, g.py, g.pz),
   max (how firm at most) */
export function ghost(o) {
  const st = STYLES[o.style] || STYLES.dust, { body, ink } = ghostMats(st), mat = body;
  const mesh = made(b => o.style ? SHAPES[o.style](b, o.n || 0) : figure(b, o.k), ink, body), group = new THREE.Group(); group.add(mesh); mesh.renderOrder = 3; mesh.userData.ink.renderOrder = 4; mesh.scale.setScalar(o.h || 1); group.visible = false; scene.add(group);
  let prop = null; if (o.prop) { prop = made(o.prop, null, mat); prop.visible = false; scene.add(prop); }
  const tc = C(st.tint), g = { id: o.id, o, st, mat, ink, mesh, group, prop, solid: 0, want: 0, u: 0, x: 0, z: 0, ry: 0, lean: 0, drop: 0, px: 0, py: -99, pz: 0, play: false, seen: 0, plays: 0,
    glow: glowSlot(tc.r, tc.g, tc.b), sx: -1, sy: -1, gone: 0, thin: 0, m0: mUsed, mn: Math.min(st.n, MN - mUsed), ph: (LIST.length * 1.7) % 6.28 };
  mUsed += g.mn; for (let i = g.m0; i < g.m0 + g.mn; i++) { ml[i * 2] = -1; ma[i] = 0; mp[i * 3 + 1] = -99; }
  o.path(0, g); LIST.push(g); return g;
}
/* each frame: nearPx(sx, sy) says how far the finger or the pointer is from a point on the screen (pixels); pr is how I
   see (meters.js presence()): in fear they keep to the very edge of the eye, firm and quick, and go the instant I look;
   in the open they come nearer the middle, softer and warmer, and hold half a breath when looked at */
const PR = { edge: 0.55, hold: 0.15, near: 1, warm: 0.2 }, warmC = C('#ffb46a'), tc0 = new THREE.Color();
export function stepGhosts(dt, t, cam, size, nearPx, pr) {
  if (pr) for (const k in PR) PR[k] += (pr[k] - PR[k]) * Math.min(1, dt * 0.8);
  let anyMote = false; motes.material.uniforms.uPx.value = Q.px;
  for (const g of LIST) {
    const st = g.st, hh = g.o.h || 1;
    if (g.play) { g.u += dt / g.o.secs; if (g.u >= 1) { g.u = 1; g.play = false; g.want = 0; g.plays++; if (g.o.done) g.o.done(g); } g.o.path(g.u, g); }
    /* where they are on the screen, and how straight I look at them */
    v.set(g.x, g.o.y(g.x, g.z) + 1.1 * hh, g.z).project(cam);
    const on = v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2; g.sx = (v.x * 0.5 + 0.5) * size.w; g.sy = (-v.y * 0.5 + 0.5) * size.h;
    const near = on ? nearPx(g.sx, g.sy) : 1e9, centre = Math.hypot(v.x * size.w / size.h, v.y);
    const looked = sm(150, 50, near);                       /* a finger or pointer reaching toward them */
    const mid = sm(0.3, 0.05, centre); g.held = mid > 0.5 ? (g.held || 0) + dt : 0;                      /* how long I have looked straight at them */
    const stay = g.held < PR.hold ? 0.35 : 1;
    g.thin += (Math.max(looked, mid * 0.6 * stay) - g.thin) * Math.min(1, dt * 5);
    g.gone = Math.max(0, g.gone - dt); if (looked > 0.6 && g.solid > 0.08 && g.held >= PR.hold) g.gone = 1.2;
    const ek = 0.25 + 0.75 * PR.edge, edgeOk = 1 - ek * 0.6 + ek * 0.6 * sm(0.04, 0.3 + 0.25 * ek, centre);
    let want = g.want * Math.min(1, (g.o.max || 0.62) * PR.near) * edgeOk * (1 - looked * (g.held < PR.hold ? 0.3 : 1)) * (g.gone > 0 ? 0 : 1);
    if (!RM && want > 0) want *= 0.86 + 0.14 * Math.sin(t * 2.3 + g.x);            /* a light that is not quite steady */
    g.solid += (want - g.solid) * Math.min(1, dt * (want < g.solid ? 6 : 1.4));
    const vis = g.solid > 0.015, U2 = g.mat.uniforms, I2 = g.ink.uniforms, yy = g.o.y(g.x, g.z), k = sm(0.03, 0.8, g.solid / (g.o.max || 0.62));
    U2.uSolid.value = I2.uSolid.value = g.solid; g.group.visible = vis;
    U2.uTint.value.copy(g.tint0 || (g.tint0 = U2.uTint.value.clone())).lerp(warmC, PR.warm * 0.45); U2.uMix.value = g.st.mix * (1.15 - 0.3 * PR.warm);
    if (vis) {
      g.group.position.set(g.x, yy + g.drop + (RM ? 0 : Math.sin(t * 1.1 + g.z) * 0.01), g.z);
      if (PR.edge > 0.7 && !RM) g.group.position.y += Math.sin(t * 23 + g.x) * 0.006;                 /* in fear the shape will not quite hold still */ g.group.rotation.y = g.ry; g.mesh.rotation.x = g.lean;
      /* each comes its own way: out of a scatter of grains, up out of the ground or the water, in from one side */
      const ry = g.ry, R = U2.uRev.value, cx = g.x, cz = g.z;
      if (st.come == 'rise') R.set(0, -1, 0, -(yy + g.drop - 0.1 + k * 2.1 * hh));
      else if (st.come == 'side' || st.come == 'walk') { const nx = st.come == 'side' ? -Math.cos(ry) : Math.sin(ry), nz = st.come == 'side' ? Math.sin(ry) : Math.cos(ry); R.set(nx, 0, nz, nx * cx + nz * cz + 0.6 - k * 1.25); }
      else if (st.come == 'top') { const top = yy + g.drop + 1.95 * hh; R.set(0, 1, 0, top - k * 2.1 * hh); }
      else if (st.come == 'fire') { const fx = g.o.fire ? g.o.fire[0] : cx, fz = g.o.fire ? g.o.fire[1] : cz - 1, l = Math.hypot(cx - fx, cz - fz) || 1, nx = -(cx - fx) / l, nz = -(cz - fz) / l; R.set(nx, 0, nz, nx * cx + nz * cz + 0.55 - k * 1.15); }
      else R.set(0, 0, 0, -1);
      I2.uRev.value.copy(R);
      U2.uBlock.value = I2.uBlock.value = 1 + (st.come == 'gather' ? 4 : 1.5) * (1 - k) + 3 * g.thin;
      /* the latcher's light ticks twice, like a double latch; the others flicker their own way */
      const tk = (t * 0.55 + g.ph) % 1, fl = RM ? 0 : st.tick ? (sm(0, 0.03, tk) * (1 - sm(0.05, 0.09, tk)) + sm(0.16, 0.19, tk) * (1 - sm(0.21, 0.25, tk))) * 1.6 - 0.2 : Math.sin(t * st.flick[0] + g.ph) * 0.6 + Math.sin(t * st.flick[0] * 2.7 + g.ph * 3) * 0.4; U2.uPulse.value = 1 + st.flick[1] * fl;
      if (g.solid > 0.2 && on && centre < 1) g.seen += dt;
      g.group.updateMatrixWorld(true);
    }
    if (g.prop) { g.prop.visible = vis && g.py > -50; if (g.prop.visible) g.prop.position.set(g.px, g.py, g.pz); }
    g.glow(g.x, yy + 1.0 * hh + g.drop, g.z, vis ? g.solid * 0.32 * U2.uPulse.value : 0, 340 * hh);
    /* the motes: born on the shape while it is here, scattered when I reach for it */
    const make = MOTE[st.motes];
    for (let i = g.m0; i < g.m0 + g.mn; i++) {
      const j = i * 3; ml[i * 2] -= dt;
      if (ml[i * 2] <= 0) { if (!vis || g.solid < 0.05) { ma[i] = 0; continue; }
        const m = make(i, k); tv.set(...m.at); if (g.prop && g.prop.visible && st.motes == 'drip' && i % 2) tv.set(g.px + ra(-0.1, 0.1), g.py - 0.1, g.pz + ra(-0.1, 0.1)); else tv.applyMatrix4(g.mesh.matrixWorld);
        if (st.come == 'gather' && k < 0.9) { const a = ra(0, 6.28); mv[j] = -Math.cos(a) * 0.5; mv[j + 1] = 0; mv[j + 2] = -Math.sin(a) * 0.5; tv.x += Math.cos(a) * 0.5; tv.z += Math.sin(a) * 0.5; }   /* gathering in */
        else { const s = Math.sin(g.ry), c = Math.cos(g.ry); mv[j] = m.v[0] * c + m.v[2] * s + (m.w || 0) * WIND[0]; mv[j + 1] = m.v[1]; mv[j + 2] = -m.v[0] * s + m.v[2] * c + (m.w || 0) * WIND[1]; }
        if (RM) mv[j] = mv[j + 1] = mv[j + 2] = 0;
        mp[j] = tv.x; mp[j + 1] = tv.y; mp[j + 2] = tv.z; ml[i * 2] = ml[i * 2 + 1] = m.life; ms[i] = m.s * hh * (m.tw ? 1.3 : 1); const cc = C(m.c); mc[j] = cc.r; mc[j + 1] = cc.g; mc[j + 2] = cc.b;
        mgr[i] = m.g || 0; mwg[i] = m.wig || 0; mtw[i] = m.tw || 0; }
      const L = ml[i * 2] / ml[i * 2 + 1], th = g.thin * 1.6;
      if (!RM) { mv[j + 1] += mgr[i] * dt; const wg = mwg[i]; mp[j] += (mv[j] + (wg ? Math.sin(t * wg * 3 + i) * 0.08 * wg : 0) + (mp[j] - g.x) * th) * dt; mp[j + 1] += mv[j + 1] * dt; mp[j + 2] += (mv[j + 2] + (mp[j + 2] - g.z) * th) * dt; }
      ma[i] = Math.sin(L * P) * clamp(g.solid * 1.8, 0, 1) * (mtw[i] ? 0.5 + 0.5 * Math.sin(t * 7 + i * 2.1) : 1) * (1 - g.thin * 0.5);
      if (ma[i] > 0.01) anyMote = true;
    }
  }
  motes.visible = anyMote; const A = mg.attributes; A.position.needsUpdate = A.aC.needsUpdate = A.aA.needsUpdate = A.aSz.needsUpdate = true;
}
export const ghostInfo = () => LIST.map(g => ({ id: g.id, solid: +g.solid.toFixed(2), play: g.play, plays: g.plays, x: Math.round(g.sx), y: Math.round(g.sy) }));
