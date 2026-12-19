/* a_woods: chapter one of the rework. I wake on the forest floor, find the edge of the trees, follow a deer trail along
   the back of a ridge to an old fire pit, make fire with what my hands already know, sit still until a fox comes, sleep,
   and at first light go down to the bells, where a woman keeps goats and is oddly at ease with me. See STORY.md.
   The words are new, written for this telling: first person, present tense, a journal as it is written. */
import { THREE, RM, clamp, sm, rr, rnd, wrap } from '../core/base.js';
import { U, camera, Q } from '../core/gfx.js';
import { region, sit } from '../core/game.js';
import { G } from '../core/state.js';
import { P } from '../core/player.js';
import { hgt, onDirt, pathX, woodsAt } from '../world/land.js';
import { MAP, FX, FZ, streamX } from '../world/map.js';
import { M, box, cyl, ball, shade2, vary, paintMat, made, INKTHIN, MAT2 } from '../world/paint.js';
import { SOLID, LEAF, colliders, stoneC, wood, woodD, tree, pine, cairn, quad, handMark } from '../world/props.js';
import { outdoors } from '../world/sky.js';
import { makeFire } from '../world/fire.js';
import { motes } from '../world/motes.js';
import { aim, mossOn, wonderGlow } from './bc/forms.js';

/* ---- where things are. North is -z; the valley is to the west (-x); the trail is pathX(z) */
const at = p => ({ x: p[0], z: p[1] });
const WAKE = at(MAP.wake), CARVE = { x: 1.15, z: 36.6 }, GAP = [pathX(26), 1.9, 26];
const KID = { x: pathX(23.5) + 1.7, z: 23.5 }, STONE = { x: pathX(23.5) + 0.95, z: 24.4 };
const SEEP = at(MAP.seep), GTUFT = { x: pathX(19.5) + 1.4, z: 19.6 }, TRACKS = { x: pathX(13.6) - 0.5, z: 13.6 };
const ROCK = at(MAP.rock), TWIG = { x: pathX(-2.5) + 1.0, z: -2.5 }, DEER = { x: pathX(-11.5) + 0.3, z: -11.5 };
export { FX, FZ };
const WIND = [0.8, 0.6];                                              /* the way the grass leans: away from the valley */
const SEAT = { x: FX - WIND[0] * 2.7, z: FZ - WIND[1] * 2.7 }, UPWIND = [FX - WIND[0] * 2.05, FZ - WIND[1] * 2.05];
const TUFT = { x: FX - 1.0, z: FZ + 3.0 }, DEADFALL = { x: FX + 3.6, z: FZ + 2.4 }, SNAG = { x: FX + 2.9, z: FZ - 3.6 }, FLAT = { x: FX + 1.25, z: FZ - 1.05 };
const RMARK = { a: 3.9 }, BED = { x: FX - 0.2, z: FZ + 2.3 }, PINES = { x: FX + 7.2, z: FZ - 0.6 };
const F1 = { x: FX + 0.68, z: FZ + 3.26 }, F0 = { x: FX + 12, z: FZ + 6 };
const PEN = { x: MAP.pen[0], z: MAP.pen[1], r: 4.2 }, KEEP = { x: pathX(-52) + 0.55, z: -50.0 }, GATE = at(MAP.gate);
const LICHEN = { x: pathX(-30) + 2.2, z: -30 }, WARM = { x: pathX(-39), z: -39 };
const STREAM = [MAP.ford[0], hgt(MAP.ford[0], -85) + 0.6, -85];
/* things to look closer at (STORY.md 17): moss on one side of a trunk, two pines the wind has combed, a sapling rubbed
   bare, a pen post polished by goats, and the dry ground under the pines at first light */
const MOSS = { x: -3.6, z: 39.4 }, FLAG = { x: pathX(6.6) - 3.4, z: 6.6 }, FLAG2 = { x: FX - 5.4, z: FZ + 2.4 }, RUB = { x: pathX(-7) + 1.7, z: -7 };
const POSTA = Math.PI + 0.19 + 11 / 15 * (6.283 - 0.38), POST = { x: PEN.x + Math.cos(POSTA) * PEN.r, z: PEN.z + Math.sin(POSTA) * PEN.r }, DEW = { x: PINES.x - 1.7, z: PINES.z + 0.5 };
const WONDER = [{ p: [MOSS.x, hgt(MOSS.x, MOSS.z) + 1.1, MOSS.z - 0.5], seen: 'a_sawMoss', when: f => f.up }, { p: [FLAG.x, hgt(FLAG.x, FLAG.z) + 2.2, FLAG.z], seen: 'a_sawFlag', when: f => f.out },
  { p: [RUB.x, hgt(RUB.x, RUB.z) + 0.9, RUB.z], seen: 'a_sawRub', when: f => f.out }, { p: [POST.x, hgt(POST.x, POST.z) + 0.8, POST.z], seen: 'a_sawPost', when: f => f.dawn }, { p: [DEW.x, hgt(DEW.x, DEW.z) + 0.3, DEW.z], seen: 'a_sawDew', when: f => f.dawn }];

const A = {}, anim = { gate: 0, flat: 0 };
let fire, smoke, fox, foxT = null, deerT = null;
const Y = hgt, NEED_FIRE = 'make a fire before dark';

function build(api) {
  /* the lie of the land (level ground, worn earth) is shaped for every chapter in world/map.js */

  /* ---- trees. The woods I wake in, the wooded hill to the east, a few on the shoulder, and many far off */
  const scatter = (n, gap, pick, ok) => { const pts = []; for (let i = 0; pts.length < n && i < n * 40; i++) { const [x, z] = pick(); if (!ok(x, z) || pts.some(p => Math.hypot(p[0] - x, p[1] - z) < gap)) continue; pts.push([x, z]); } return pts; };
  const away = (x, z, o, r) => Math.hypot(x - o.x, z - o.z) > r;
  tree(CARVE.x, CARVE.z, 1.3, { fine: true, straight: true, tr: 0.3 });
  [[-4.6, 46.3], [0.9, 45.6], [-3.4, 41.0], [1.6, 41.6]].forEach(([x, z], i) => i % 2 ? pine(x, z, 1.05) : tree(x, z, 1.15, { fine: true }));
  const near = [[CARVE.x, CARVE.z], [-4.6, 46.3], [0.9, 45.6], [-3.4, 41.0], [1.6, 41.6]];
  scatter(58, 3.1, () => [rr(-25, 29), rr(27.5, 62)], (x, z) => (z > 40.5 || Math.abs(x - (pathX(26) + (z - 26) * -0.256)) > 2.0) && away(x, z, WAKE, 3) && !near.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.8) && away(x, z, KID, 3.5))
    .forEach(([x, z], i) => i % 3 == 1 ? pine(x, z, rr(0.85, 1.25)) : tree(x, z, rr(0.95, 1.4)));
  scatter(78, 3.5, () => { const z = rr(-74, 27.5); return [pathX(z) + rr(9.5, 46), z]; }, (x, z) => away(x, z, { x: FX, z: FZ }, 8.5) && away(x, z, PEN, 7.5) && away(x, z, PINES, 1.8))
    .forEach(([x, z], i) => i % 5 < 2 ? pine(x, z, rr(0.9, 1.3)) : tree(x, z, rr(1, 1.5), { block: false }));
  [[PINES.x + 1.6, PINES.z - 1.4], [PINES.x - 0.4, PINES.z + 2.2], [PINES.x + 2.4, PINES.z + 1.2]].forEach(([x, z]) => pine(x, z, 1.15));
  [[pathX(9) - 6.5, 9, 1.1], [pathX(-7) - 8, -7.5, 0.9], [pathX(-27) - 7, -27, 1.2], [pathX(21) - 8.5, 21, 1], [pathX(-44) - 6.5, -43, 1]].forEach(([x, z, s]) => pine(x, z, s));
  scatter(120, 5, () => { const z = rr(-190, 110); return [pathX(z) - rr(16, 125), z]; }, (x, z) => Math.abs(x - streamX(z)) > 5).forEach(([x, z], i) => i % 3 ? pine(x, z, rr(1, 1.7), { far: true }) : tree(x, z, rr(1.2, 2), { far: true }));
  scatter(46, 5, () => { const z = rr(-150, 100); return [pathX(z) + rr(46, 120), z]; }, () => true).forEach(([x, z], i) => i % 2 ? pine(x, z, rr(1.2, 1.8), { far: true }) : tree(x, z, rr(1.3, 2), { far: true }));
  scatter(26, 5, () => [rr(-60, 70), rr(62, 120)], () => true).forEach(([x, z], i) => i % 2 ? pine(x, z, rr(1.2, 1.8), { far: true }) : tree(x, z, rr(1.3, 2), { far: true }));

  const S = SOLID, dark = vary('#6f665e', 0.12);
  const add = (fill, x, y, z, ink = INKTHIN, mat) => { const m = made(fill, ink, mat); m.position.set(x, Y(x, z) + y, z); outdoors.add(m); return m; };

  /* ---- the woods: the mark on the tree, pale mushrooms, shafts of light toward the edge */
  A.mark = add(b => handMark(b, 1.5), CARVE.x, 1.3, CARVE.z + 0.34, null, paintMat({ glow: 0.22, side: THREE.DoubleSide }));
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, x = -5.2 + Math.cos(a) * 0.55, z = 42.6 + Math.sin(a) * 0.5, h = rr(0.06, 0.11);
    S.add(cyl(0.012, 0.016, h, 5), M(x, Y(x, z) + h / 2, z), vary('#e9e0cc', 0.04)); S.add(ball(1, 1), M(x, Y(x, z) + h, z, 0, 0, 0, 0.045, 0.022, 0.045), vary('#efe6d2', 0.05), { round: true }); }
  A.shafts = new THREE.Group(); outdoors.add(A.shafts);
  { const mat = new THREE.ShaderMaterial({ uniforms: { uCol: U.uGlowCol, uA: { value: 0 }, uTime: U.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vU;uniform vec3 uCol;uniform float uA,uTime;void main(){float a=smoothstep(0.,.5,vU.x)*smoothstep(1.,.5,vU.x)*smoothstep(0.,.25,vU.y)*smoothstep(1.,.55,vU.y);
        a*=.75+.25*sin(vU.x*17.+uTime*.3);gl_FragColor=vec4(uCol*a*uA,1.);}` });
    A.shaftMat = mat;
    [[-0.6, 33.5, 1.5, 0.5], [1.9, 30.4, 2.1, -0.3], [-2.9, 36.2, 1.2, 0.2], [0.7, 28.2, 2.6, 0.1], [-4.2, 40.6, 1.3, 0.7], [3.1, 34.4, 1.1, -0.6], [-1.6, 39.4, 0.9, -0.2]].forEach(([x, z, w, r]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 11), mat); m.position.set(x, Y(x, z) + 4.6, z); m.rotation.set(0, r, 0.32); m.renderOrder = 4; A.shafts.add(m); }); }

  /* ---- the edge of the trees: a child's small cairn with its top stone fallen; dry grass; a seep with cattails */
  A.top = cairn(KID.x, KID.z, 0.62, 4)[4];
  const stoneFill = s => b => b.add(ball(1, 1), M(0, 0, 0, 0, 0.4, 0, 0.16 * s, 0.085 * s, 0.13 * s), v => new THREE.Color(v.y > 0.01 * s ? '#a9a08c' : '#d8d2c4'), { round: true });
  A.stone = add(stoneFill(0.6), STONE.x, 0.04, STONE.z);
  S.add(ball(1, 1), M(KID.x + 0.42, Y(KID.x, KID.z) + 0.035, KID.z + 0.3, 0, 0, 0, 0.05, 0.03, 0.045), vary('#c9742e', 0.05), { round: true });       /* one painted pebble, left like a gift */
  for (let i = 0; i < 18; i++) { const x = GTUFT.x + rr(-0.5, 0.5), z = GTUFT.z + rr(-0.45, 0.45), h = rr(0.5, 0.85);
    LEAF.add(new THREE.ConeGeometry(0.03, h, 3), M(x + WIND[0] * h * 0.14, Y(x, z) + h * 0.48, z + WIND[1] * h * 0.14, WIND[1] * 0.3, rnd() * 6, -WIND[0] * 0.3), vary(i % 3 ? '#d8c48a' : '#c9ae80', 0.1), { sway: v => clamp((v.y - Y(x, z)) * 1.6, 0, 1.4) }); }
  A.pool = add(b => b.add(cyl(1.25, 1.25, 0.02, 14), M(0, 0, 0, 0, 0, 0, 1, 1, 0.72), vary('#7f9aa6', 0.03)), SEEP.x - 0.2, 0.03, SEEP.z, null, paintMat({ glow: 0.2 }));
  for (let i = 0; i < 11; i++) { const x = SEEP.x + rr(-0.9, 0.5), z = SEEP.z + rr(-0.7, 0.7), y = Y(x, z), h = rr(1.05, 1.5), sw = v => clamp((v.y - y) * 0.7, 0, 1);
    LEAF.add(cyl(0.012, 0.016, h, 4), M(x, y + h / 2, z), vary('#8a9a5a', 0.1), { sway: sw });
    LEAF.add(cyl(0.036, 0.036, 0.2, 6), M(x, y + h - 0.16, z), vary('#6a4326', 0.08), { sway: sw });
    if (i % 2 == 0) LEAF.add(ball(1, 1), M(x + 0.03, y + h - 0.06, z, 0, 0, 0, 0.07, 0.09, 0.07), vary('#efe8d8', 0.05), { round: true, sway: sw });
    LEAF.add(new THREE.ConeGeometry(0.03, h * 0.8, 3), M(x + 0.08, y + h * 0.4, z + 0.05, 0.1, rnd() * 6, 0.16), vary('#7f9a5a', 0.1), { sway: sw }); }
  /* the deer's prints: in the mud, and a few along the trail where the grass is thin */
  A.tracks = made(b => { const ink = vary('#3d2e22', 0.05), pr = (x, z, r) => { const y = Y(x, z) + 0.035; for (const s of [-1, 1]) b.add(ball(1, 1), M(x + Math.cos(r) * s * 0.022, y, z - Math.sin(r) * s * 0.022, 0, r, 0, 0.016, 0.006, 0.042), ink, { round: true }); };
    for (let i = 0; i < 9; i++) { const z = TRACKS.z + 0.5 - i * 0.62, x = pathX(z) - 0.5 + (i % 2 ? 0.09 : -0.09) + Math.min(i, 4) * 0.12; pr(x, z, 0.1); } }, null);
  outdoors.add(A.tracks);
  /* bare rock across the trail; past it a small bush with one twig snapped */
  for (let i = 0; i < 7; i++) { const x = ROCK.x + rr(-1.5, 1.5), z = ROCK.z + rr(-1.3, 1.3), r = rr(0.6, 1.2); S.add(ball(1, 1), M(x, Y(x, z) - 0.02, z, 0, rnd() * 6, 0, r, 0.07, r * rr(0.6, 0.9)), stoneC, { round: true }); }
  { const y = Y(TWIG.x, TWIG.z);
    for (let i = 0; i < 7; i++) { const a = rnd() * 6.28, l = rr(0.7, 1.15); S.add(cyl(0.008, 0.016, l, 4), M(TWIG.x + Math.cos(a) * 0.12, y + l * 0.46, TWIG.z + Math.sin(a) * 0.12, Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32), vary('#6a4a36', 0.1));
      LEAF.add(ball(rr(0.16, 0.24), 1), M(TWIG.x + Math.cos(a) * 0.4, y + l * 0.95, TWIG.z + Math.sin(a) * 0.4, 0, 0, 0, 1, 0.7, 1), vary('#7a8f4a', 0.14), { round: true, sway: 0.5 }); }
    A.twig = add(b => { b.add(cyl(0.007, 0.009, 0.34, 4), M(0, -0.15, 0, 0, 0, 0.5), vary('#6a4a36', 0.1)); b.add(ball(0.014, 1), M(-0.01, 0.01, 0), vary('#f3e6c4', 0.03), { round: true }); }, TWIG.x - 0.42, 0.58, TWIG.z + 0.1, null, paintMat({ glow: 0.18 })); }
  A.deer = quad({ len: 1.15, tall: 0.66, girth: 0.2, neck: 0.44, col: vary('#b08a5a', 0.06), legc: vary('#8a6a46', 0.05), nose: vary('#3a2a24', 0.04), ear: 0.17, earOut: 0.6, earc: vary('#c9a878', 0.05),
    tail: b => b.add(ball(1, 1), M(0, 0, -0.03, 0, 0, 0, 0.05, 0.09, 0.04), vary('#fbf4e2', 0.03), { round: true }) });
  A.deer.visible = false; outdoors.add(A.deer);

  /* ---- the old fire pit: blackened stones, a whole circle of logs, a dead tree, a fallen one, a stone too flat */
  { const y = Y(FX, FZ);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 0.78 + rr(-0.04, 0.04), s = rr(0.17, 0.25); S.add(ball(1, 1), M(FX + Math.cos(a) * r, y + 0.08, FZ + Math.sin(a) * r, 0, rnd() * 6, 0, s, s * 0.68, s * rr(0.8, 1.1)), i % 3 ? dark : stoneC, { round: true }); }
    S.add(cyl(0.66, 0.7, 0.04, 12), M(FX, y + 0.02, FZ), vary('#4a4446', 0.08));
    const a0 = Math.atan2(-WIND[1], -WIND[0]);
    for (let i = 0; i < 6; i++) { const a = a0 + i * 1.047, r = 2.7 + (i ? rr(-0.15, 0.25) : 0), x = FX + Math.cos(a) * r, z = FZ + Math.sin(a) * r, l = i ? rr(1.2, 1.8) : 1.6;
      S.add(cyl(0.21, 0.23, l, 8), M(x, Y(x, z) + 0.2, z, 0, a + Math.PI / 2 + (i ? rr(-0.2, 0.2) : 0), Math.PI / 2), i ? shade2('#5a4636', '#8a735a', y, y + 0.45) : shade2('#6a5240', '#b09674', y, y + 0.42)); }
    /* the dead tree that still stands, and the pine that fell */
    S.add(cyl(0.07, 0.2, 4.4, 6), M(SNAG.x, Y(SNAG.x, SNAG.z) + 2.1, SNAG.z, 0.05, 0, -0.04), shade2('#8f8a84', '#c9c2b6', y, y + 4.4));
    for (let i = 0; i < 6; i++) { const a = i * 1.9 + 0.4, h = 0.9 + i * 0.55, l = rr(0.5, 1.0); S.add(cyl(0.012, 0.035, l, 4), M(SNAG.x + Math.cos(a) * l * 0.42, Y(SNAG.x, SNAG.z) + h + l * 0.18, SNAG.z + Math.sin(a) * l * 0.42, Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1), vary('#b3aca0', 0.06)); }
    colliders.push([SNAG.x, SNAG.z, 0.42]);
    S.add(cyl(0.1, 0.17, 3.4, 6), M(DEADFALL.x + 0.9, Y(DEADFALL.x, DEADFALL.z) + 0.2, DEADFALL.z + 0.5, 0, 0.5, Math.PI / 2 - 0.05), shade2('#5e4636', '#8a6a4a', y, y + 0.5));
    for (let i = 0; i < 14; i++) S.add(cyl(0.008, 0.014, rr(0.35, 0.6), 4), M(DEADFALL.x + rr(-0.5, 0.5), Y(DEADFALL.x, DEADFALL.z) + 0.06 + rr(0, 0.25), DEADFALL.z + rr(-0.4, 0.4), rr(0.8, 2.2), rnd() * 6, rr(-0.5, 0.5)), vary('#7a5a3e', 0.2));
    for (let i = 0; i < 16; i++) { const x = TUFT.x + rr(-0.45, 0.45), z = TUFT.z + rr(-0.4, 0.4), h = rr(0.75, 1.15);
      LEAF.add(new THREE.ConeGeometry(0.035, h, 3), M(x + WIND[0] * h * 0.16, y + h * 0.48, z + WIND[1] * h * 0.16, WIND[1] * 0.34, rnd() * 6, -WIND[0] * 0.34), vary(i % 3 ? '#9aa65a' : '#c2b870', 0.1), { sway: v => clamp((v.y - y) * 1.6, 0, 1.6) }); }
    A.flat = add(b => b.add(ball(1, 1), M(0, 0, 0, 0, 0.3, 0, 0.36, 0.06, 0.27), stoneC, { round: true }), FLAT.x, 0.06, FLAT.z);
    A.kitSpot = add(b => b.add(cyl(0.3, 0.3, 0.01, 10), M(0, 0, 0, 0, 0, 0, 1, 1, 0.75), vary('#5a4a3a', 0.05)), FLAT.x, 0.02, FLAT.z, null);
    A.rmark = add(b => handMark(b, 0.9, vary('#d8cdb6', 0.03)), FX + Math.cos(RMARK.a) * 0.8, 0.24, FZ + Math.sin(RMARK.a) * 0.8, null, paintMat({ glow: 0.1, side: THREE.DoubleSide }));
    A.rmark.rotation.set(-1.0, Math.PI / 2 - RMARK.a + Math.PI, 0);
    A.nest = add(b => b.add(ball(1, 1), M(0, 0.1, 0, 0, 0, 0, 0.2, 0.09, 0.2), vary('#e8dcb4', 0.08), { round: true }), FX, 0, FZ, null);
    A.twigsL = add(b => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.add(cyl(0.012, 0.016, 0.46, 4), M(Math.cos(a) * 0.13, 0.22, Math.sin(a) * 0.13, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6), vary('#7a5a3e', 0.2)); } }, FX, 0, FZ, null);
    A.woodL = add(b => { for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.4; b.add(cyl(0.05, 0.06, 0.66, 5), M(Math.cos(a) * 0.17, 0.29, Math.sin(a) * 0.17, Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55), vary(i % 2 ? '#b3aca0' : '#9a9084', 0.1)); } }, FX, 0, FZ);
    A.boots = add(b => { for (const s of [-1, 1]) { b.add(box(0.11, 0.1, 0.27), M(s * 0.09, 0.05, 0.04, 0, s * 0.12, 0), vary('#2e2018', 0.05), { round: true }); b.add(cyl(0.055, 0.06, 0.22, 7), M(s * 0.09, 0.2, -0.05, 0.05, 0, s * 0.06), vary('#3a281e', 0.05)); } }, FX - 1.25, 0, FZ + 0.85);
    A.boots.rotation.y = 2.2;
    fire = makeFire({ scale: 0.5, halo: 0.42 }); fire.position.set(FX, y + 0.06, FZ); outdoors.add(fire);
    /* smoke: a few soft rounds that rise and lean the way the wind goes */
    const n = 12, sd = new Float32Array(n), ps = new Float32Array(n * 3); for (let i = 0; i < n; i++) sd[i] = i / n;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(ps, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sd, 1));
    smoke = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uTime: U.uTime, uA: { value: 0 }, uPx: { value: 1 }, uFogCol: U.uFogCol, uLight: U.uLight, uW: { value: new THREE.Vector2(WIND[0], WIND[1]) }, uStill: { value: RM ? 1 : 0 } }, transparent: true, depthWrite: false,
      vertexShader: `attribute float aS;uniform float uTime,uPx,uStill;uniform vec2 uW;varying float vA;void main(){float f=fract(aS+uTime*(uStill>.5?.02:.085));
        vec3 p=vec3(uW.x*f*f*4.2+sin(aS*40.+uTime*.6)*.12*f,.5+f*4.6,uW.y*f*f*4.2+cos(aS*31.+uTime*.5)*.12*f);vA=smoothstep(0.,.12,f)*(1.-f);
        vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uPx*(150.+420.*f)/max(-mv.z,1.);}`,
      fragmentShader: `uniform vec3 uFogCol,uLight;uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.1,d)*vA*uA;if(a<.01)discard;gl_FragColor=vec4(mix(uFogCol,uLight,.45)*1.05,a*.5);}` }));
    smoke.position.set(FX, y, FZ); smoke.frustumCulled = false; smoke.renderOrder = 6; outdoors.add(smoke); }
  A.fox = quad({ len: 0.62, tall: 0.2, girth: 0.1, neck: 0.13, col: shade2('#a84e22', '#d9742e', 0.18, 0.42), legc: vary('#33221e', 0.05), nose: vary('#f6ecd8', 0.03), ear: 0.1, earOut: 0.25, earc: vary('#33221e', 0.05),
    tail: b => { b.add(ball(1, 2), M(0, -0.04, -0.2, 0.3, 0, 0, 0.075, 0.075, 0.22), vary('#c8642a', 0.06), { round: true }); b.add(ball(1, 1), M(0, -0.09, -0.39, 0.3, 0, 0, 0.05, 0.05, 0.07), vary('#fbf4e2', 0.03), { round: true }); } });
  A.fox.visible = false; outdoors.add(A.fox); fox = A.fox;

  /* ---- down the ridge: an old round pen, a low shed with grass on its roof, goats, and someone leaning on the gate */
  { const y = Y(PEN.x, PEN.z), grey = shade2('#8f8a84', '#c2b8a6', y, y + 1.4), N = 16;
    for (let i = 0; i < N; i++) {
      const a = Math.PI + 0.19 + i / (N - 1) * (6.283 - 0.38), a2 = Math.PI + 0.19 + (i + 1) / (N - 1) * (6.283 - 0.38);
      const x = PEN.x + Math.cos(a) * PEN.r, z = PEN.z + Math.sin(a) * PEN.r, py = Y(x, z);
      S.add(box(0.15, 1.4, 0.15), M(x, py + 0.62, z, rr(-0.05, 0.05), rr(0, 0.6), rr(-0.05, 0.05)), grey, { round: true });
      if (i == N - 1) break;
      const x2 = PEN.x + Math.cos(a2) * PEN.r, z2 = PEN.z + Math.sin(a2) * PEN.r, L = Math.hypot(x2 - x, z2 - z), ry = -Math.atan2(z2 - z, x2 - x);
      for (const h of [0.42, 0.78, 1.14]) S.add(box(L + 0.1, 0.085, 0.045), M((x + x2) / 2, (py + Y(x2, z2)) / 2 + h, (z + z2) / 2, 0, ry, rr(-0.025, 0.025)), vary(h > 1 ? '#b3aca0' : '#a39a8c', 0.08), { round: true });
    }
    /* three walls, a roof, a dry floor */
    const sx = PEN.x + 2.0, sz = PEN.z - 0.2, wl = vary('#8a735a', 0.08);
    S.add(box(0.12, 1.25, 2.6), M(sx + 1.0, y + 0.62, sz), wl); S.add(box(2.0, 1.25, 0.12), M(sx, y + 0.62, sz - 1.3), wl); S.add(box(2.0, 1.25, 0.12), M(sx, y + 0.62, sz + 1.3), wl);
    S.add(box(2.5, 0.16, 3.1), M(sx - 0.05, y + 1.38, sz, 0, 0, 0.16), shade2('#4C6A33', '#86964a', y + 1.1, y + 1.7), { round: true });
    for (let i = 0; i < 14; i++) { const gx = sx + rr(-1.1, 1.0), gz = sz + rr(-1.4, 1.4); LEAF.add(new THREE.ConeGeometry(0.03, 0.34, 3), M(gx, y + 1.6 + (gx - sx) * 0.16, gz, 0, rnd() * 6, 0), vary('#9aa65a', 0.12), { sway: 0.4 }); }
    S.add(cyl(0.34, 0.26, 0.24, 9), M(PEN.x - 1.4, y + 0.12, PEN.z + 2.3), shade2('#6a5a4a', '#9a8a70', y, y + 0.3));                                 /* a water trough cut from a log */
    colliders.push([PEN.x, PEN.z, PEN.r + 0.32]);
    A.gate = add(b => { const w = vary('#a39a8c', 0.08); b.add(box(0.09, 1.1, 0.07), M(0.05, 0.68, 0), w, { round: true }); b.add(box(0.09, 1.1, 0.07), M(1.5, 0.68, 0), w, { round: true });
      [0.3, 0.62, 0.94, 1.2].forEach(h => b.add(box(1.5, 0.08, 0.045), M(0.78, h, 0.01), w, { round: true })); b.add(box(1.7, 0.07, 0.04), M(0.78, 0.74, -0.025, 0, 0, 0.56), w, { round: true }); }, GATE.x, 0, GATE.z);
    A.bell = add(b => { b.add(cyl(0.02, 0.055, 0.09, 7), M(0, -0.05, 0), vary('#b08a3a', 0.06)); b.add(ball(0.014, 1), M(0, -0.11, 0), vary('#5a4a3a', 0.04), { round: true }); b.add(box(0.012, 0.1, 0.012), M(0, 0.03, 0), vary('#5a4030', 0.04)); }, GATE.x - 0.02, 1.36, GATE.z + 1.62, INKTHIN, paintMat({ glow: 0.12 }));
    A.gmark = add(b => handMark(b, 0.8, vary('#e2d6bc', 0.03)), GATE.x - 0.1, 0.95, GATE.z + 1.6, null, paintMat({ glow: 0.12, side: THREE.DoubleSide })); A.gmark.rotation.y = -Math.PI / 2;
    const goat = (c, c2, s) => { const g = quad({ len: 0.95 * s, tall: 0.42 * s, girth: 0.2 * s, neck: 0.27 * s, col: v => new THREE.Color(Math.sin(v.x * 9 + v.z * 7 + s * 30) > 0.35 ? c2 : c), legc: vary(c2, 0.05), nose: vary('#e8dccb', 0.04), ear: 0.13 * s, earOut: 1.25, horn: 0.17 * s, beard: s > 0.9,
      tail: b => b.add(ball(1, 1), M(0, 0.05, -0.02, -0.6, 0, 0, 0.03, 0.06, 0.03), vary(c, 0.05), { round: true }) }); outdoors.add(g); return g; };
    A.goats = [[goat('#e9dfcc', '#8a6a4a', 1), -1.6, 0.6, 1.9], [goat('#6a5040', '#3a2c26', 0.92), 0.2, -1.9, -0.6], [goat('#f1e9da', '#c9b08a', 0.62), -0.7, 1.9, 2.6]];
    A.goats.forEach(([g, dx, dz, h]) => { g.position.set(PEN.x + dx, Y(PEN.x + dx, PEN.z + dz), PEN.z + dz); g.rotation.y = h; });
    /* the keeper of the goats: the first of the founders */
    A.keeper = api.founder('tamsin', { at: [KEEP.x, KEEP.z], when: f => !!f.dawn && !f.gone });
  }
  /* small marks to find on the way down: lichen on a trunk, and the warm trail */
  pine(LICHEN.x, LICHEN.z, 1.1);
  A.lichen = add(b => { for (let i = 0; i < 9; i++) b.add(ball(1, 1), M(rr(-0.12, 0.12), rr(-0.4, 0.4), rr(-0.02, 0.02), 0, 0, 0, rr(0.04, 0.08), rr(0.04, 0.09), 0.012), vary(i % 2 ? '#a9b48c' : '#c2c8a0', 0.08), { round: true }); }, LICHEN.x - 0.25, 1.2, LICHEN.z, null, paintMat({ glow: 0.08 }));
  A.lichen.rotation.y = -Math.PI / 2;

  /* far down, the stream is a thread of light in the fold of the valley: world/water.js draws it for every chapter */

  /* ---- what the hands can carry */
  api.heldModel('the small stone', stoneFill(0.36), { pos: [0, 0.05, -0.04] });
  const grassFill = b => { for (let i = 0; i < 11; i++) b.add(cyl(0.0035, 0.0035, rr(0.13, 0.2), 4), M(rr(-0.02, 0.02), 0.05, rr(-0.02, 0.02), rr(1.2, 1.9), rnd() * 6, 0), vary('#d8c48a', 0.12)); };
  api.heldModel('the dry grass', grassFill, { pos: [-0.01, 0.03, -0.04], ink: false });
  api.heldModel('the cattail fluff', b => { for (let i = 0; i < 4; i++) b.add(ball(rr(0.022, 0.034), 1), M(rr(-0.025, 0.025), 0.04 + rr(0, 0.02), rr(-0.025, 0.025)), vary('#efe8d8', 0.05), { round: true }); }, { pos: [0, 0.03, -0.04], ink: false });
  api.heldModel('the tinder nest', b => { b.add(ball(1, 2), M(0, 0.02, 0, 0, 0, 0, 0.07, 0.038, 0.065), vary('#eadfb8', 0.06), { round: true }); for (let i = 0; i < 9; i++) b.add(cyl(0.0035, 0.0035, rr(0.1, 0.16), 4), M(rr(-0.03, 0.03), 0.045, rr(-0.03, 0.03), rr(0.9, 2.2), rnd() * 6, 0), vary('#d8c48a', 0.12)); }, { pos: [-0.01, 0.035, -0.04], ink: false });
  api.heldModel('the twigs', b => { for (let i = 0; i < 8; i++) b.add(cyl(0.005, 0.007, rr(0.2, 0.3), 5), M(rr(-0.025, 0.025), 0.1, rr(-0.02, 0.02), rr(-0.35, 0.1), 0, rr(-0.3, 0.3)), vary('#8a6a48', 0.18)); }, { pos: [0, 0, -0.04] });
  api.heldModel('the dry wood', b => { b.add(cyl(0.03, 0.036, 0.34, 5), M(0, 0.03, 0, 0, 0, 1.25), shade2('#9a9084', '#c9c2b6', 0, 0.08)); b.add(cyl(0.022, 0.028, 0.3, 5), M(0.01, 0.055, 0.03, 0.2, 0, 1.1), vary('#b3aca0', 0.06)); }, { pos: [-0.03, 0.045, -0.04] });
  api.heldModel('the spindle', b => b.add(cyl(0.006, 0.008, 0.42, 6), M(0, 0.2, 0, -0.1, 0, 0.08), vary('#c9b48a', 0.06)), { pos: [0, 0.0, -0.05] });
  api.heldModel('the hearth board', b => { b.add(box(0.15, 0.018, 0.06), M(0, 0.012, 0, 0, 0.3, 0), vary('#b89a6a', 0.05), { round: true }); b.add(ball(0.011, 1), M(0.03, 0.022, 0.018), vary('#241a1c', 0.03), { round: true }); }, { pos: [0, 0.035, -0.04] });

  api.place('out', {
    outdoor: true, floor: hgt, step: 'grass', dirt: onDirt, colliders,
    surf: (x, z) => Math.hypot(x - ROCK.x, z - ROCK.z) < 1.7 ? 'stone' : woodsAt(x, z) > 0.5 ? 'leaf' : null,
    mood: f => f.dawn ? 'dawn' : f.night ? 'night' : f.lit ? 'ember' : f.pit ? 'dusk' : f.out ? 'ridge' : 'woods',
    light(t, flick) { U.uFirePos.value.set(FX, Y(FX, FZ) + 0.5, FZ); return (G.fireGrow || 0) * flick * 1.15; }
  });
  A.glow = [0, 1, 2, 3, 4, 5, 6].map(i => api.glowSlot(...(i == 1 || i == 2 ? [0.62, 1, 0.5] : i == 3 ? [0.86, 0.94, 1] : [1, 0.9, 0.62])));

  /* ---- things to look closer at. All still, all in the two shared meshes: no new draw calls. Made last, so nothing
     that was scattered before them moves */
  tree(MOSS.x, MOSS.z, 1.2, { fine: true, straight: true, tr: 0.3 }); mossOn(S, MOSS.x, Y(MOSS.x, MOSS.z) - 0.1, MOSS.z, 0.36, 0, -1, 16);
  /* a pine the wind has combed: it leans from the valley, and every bough it has kept is on the lee side */
  const flag = (x, z, sc) => { const y = Y(x, z), h = 3.3 * sc, [wx, wz] = WIND, tr = aim(wx * 0.13, 1, wz * 0.13);
    S.add(cyl(0.04 * sc, 0.12 * sc, h, 6), M(x + wx * 0.2 * sc, y + h / 2 - 0.1, z + wz * 0.2 * sc, tr[0], 0, tr[2]), shade2('#4a342a', '#8a6a4a', y, y + h));
    for (let i = 0; i < 3; i++) { const hy = 0.5 + i * 0.35, st = aim(-wx, 0.5, -wz); S.add(cyl(0.006, 0.014 * sc, 0.3 * sc, 4), M(x + wx * 0.07 * hy - wx * 0.1, y + hy * sc, z + wz * 0.07 * hy - wz * 0.1, st[0], 0, st[2]), vary('#8f8a84', 0.08)); }      /* stubs on the bare side */
    for (let i = 0; i < 7; i++) { const k = i / 6, hy = h * (0.3 + 0.66 * k), l = (1.55 - 1.05 * k) * sc, up = 0.12 + 0.5 * k, r = aim(wx, up, wz), off = 0.13 * hy + l * 0.46, n = Math.hypot(1, up);
      LEAF.add(new THREE.ConeGeometry(0.34 * sc * (1.05 - 0.55 * k), l, 5), M(x + wx * off / n, y + hy + up * l * 0.46 / n, z + wz * off / n, r[0], 0, r[2]), vary(i % 2 ? '#3f5c34' : '#4a6a3a', 0.12), { sway: 0.35 }); }
    colliders.push([x, z, 0.3]); };
  flag(FLAG.x, FLAG.z, 1); flag(FLAG2.x, FLAG2.z, 0.85);
  /* a sapling by the trail, rubbed bare in a strip */
  { const { x, z } = RUB, y = Y(x, z); S.add(cyl(0.03, 0.06, 2.5, 6), M(x, y + 1.2, z, 0.03, 0, -0.04), shade2('#4a342a', '#7a5a40', y, y + 2.5));
    S.add(cyl(0.056, 0.064, 0.52, 6), M(x + 0.003, y + 0.78, z, 0.03, 0, -0.04), vary('#ead9ae', 0.04));
    for (let i = 0; i < 6; i++) { const a = i * 1.05, top = i % 2; S.add(box(0.012, rr(0.08, 0.16), 0.004), M(x + Math.cos(a) * 0.068, y + (top ? 1.06 : 0.5), z + Math.sin(a) * 0.068, rr(-0.5, 0.5), -a, top ? 0.5 : -0.5), vary('#5a4030', 0.1)); }
    LEAF.add(ball(0.5, 1), M(x - 0.08, y + 2.6, z + 0.05, 0, 0, 0, 1, 0.8, 1), vary('#7a8f4a', 0.14), { round: true, sway: 0.5 }); LEAF.add(ball(0.32, 1), M(x + 0.3, y + 2.25, z - 0.15, 0, 0, 0, 1, 0.8, 1), vary('#86964a', 0.14), { round: true, sway: 0.5 }); }
  /* the band a goat's shoulder has polished on one post of the pen, and a few pale hairs */
  { const y = Y(POST.x, POST.z); S.add(box(0.185, 0.3, 0.185), M(POST.x, y + 0.6, POST.z, 0, 0.3, 0), vary('#4e4036', 0.05), { round: true });
    for (let i = 0; i < 4; i++) S.add(box(0.004, 0.09, 0.004), M(POST.x + Math.cos(POSTA) * 0.1 + rr(-0.04, 0.04), y + 0.56 + rr(0, 0.1), POST.z + Math.sin(POSTA) * 0.1 + rr(-0.04, 0.04), rr(-0.6, 0.6), 0, rr(-0.6, 0.6)), vary('#f1e9da', 0.03)); }
  /* brown needles under the pines, where the dew does not come */
  S.add(ball(1, 1), M(PINES.x + 0.9, Y(PINES.x + 0.9, PINES.z + 0.5) - 0.02, PINES.z + 0.5, 0, 0, 0, 2.9, 0.07, 2.7), vary('#8a6a46', 0.1), { round: true });
  A.wonder = api.glowSlot(0.9, 1, 0.82);
}

/* what the flags mean for what is seen */
function sync(f, api) {
  if (api.S.ch == 1) api.S.phase = f.dawn ? 'first' : f.night ? 'night' : f.pit ? 'dusk' : 'afternoon';          /* the clock is told what hour this chapter has reached */
  A.stone.visible = !f.stoneUp || !!f.cairnFixed;
  if (f.cairnFixed) { A.stone.position.set(KID.x, A.top, KID.z); A.stone.scale.setScalar(0.72); }
  A.nest.visible = !!f.laidT && !f.dawn; A.twigsL.visible = !!f.laidW && !f.dawn; A.woodL.visible = !!f.laidS && !f.dawn;
  A.kitSpot.visible = !!f.kit; if (!anim.flat) { A.flat.position.x = FLAT.x + (f.kit ? 0.5 : 0); A.flat.rotation.z = f.kit ? 0.5 : 0; }
  A.boots.visible = !!f.bootsOff && (!f.booted); P.bare = !!f.barefoot;
  if (!anim.gate) A.gate.rotation.y = -Math.PI / 2 - (f.latched ? 0 : 1.15);
  A.twig.visible = true; A.shafts.visible = !f.pit;
}

const QN = { before: 'What happened, before the woods?', hand: 'Who cut the open hand into the tree?', cairn: 'Who stacked the little cairn?', hands: 'Is this what hands are for?', hearth: 'Who sat round this fire?', her: 'Why does the morning come through her?',
  moss: 'Why does moss keep to one side of a trunk?', flag: 'What combs a tree to one side?', rub: 'What rubs the bark off a young tree, and why at that height?', dew: 'Why does the dew stop where the branches start?' };
const westP = c => [c.position.x - 160, c.position.y + 24, c.position.z - 36];
const foxTo = ph => { if (foxT) { foxT.ph = ph; foxT.t = 0; } };

region('a_woods', {
  chapter: 1, title: 'The woods and the ridge', zone: 'a', founders: ['tamsin'],
  canon: ['up', 'hand', 'out', 'stoneUp', 'cairnFixed', 'wet', 'nest', 'rock', 'twig', 'pit', 'laidT', 'laidW', 'laidS', 'kit', 'gust', 'lit', 'night', 'heart', 'banked', 'bootsOff', 'sleptFire', 'dawn', 'sharp', 'barefoot', 'bells', 'latched', 'gone'],
  start: { place: 'out', x: WAKE.x, z: WAKE.z, yaw: 1.25 },
  sounds: ['loop_wind_1', 'loop_crickets_1', 'loop_fire_1', 'loop_creek_1', 'step_grass_1', 'step_grass_2', 'step_grass_3', 'step_grass_4', 'step_dirt_1', 'step_dirt_2', 'step_dirt_3', 'step_dirt_4', 'step_dirt_5',
    'step_stone_1', 'step_stone_2', 'step_stone_3', 'fire_catch_1', 'cloth_1', 'arc_page', 'wood_knock_1', 'arc_stone_1', 'arc_stone_2', 'blow_1', 'mud_1', 'crumble_1', 'latch_1', 'creak_2',
    'bird_blackbird_1', 'bird_blackbird_2', 'bird_robin_1', 'bird_robin_2', 'bird_small_1', 'bird_small_2', 'bird_small_3', 'goat_1', 'goat_2', 'goat_3', 'goat_5'],
  glyphs: { rub: '<path d="M16 36V5h7v31"/><path d="M16 15h7M16 24h7"/><path d="M27 14c3 3 3 8 0 11M31 11c5 5 5 12 0 17"/>' },
  signs: {
    w_rub: { glyph: 'rub', note: 'wood worn smooth in a band: an animal rubs there. the height of the band is the height of the animal', at: () => [POST.x, Y(POST.x, POST.z) + 1.7, POST.z], when: f => f.dawn },
    w_tracks: { glyph: 'tracks', note: 'two toes, deepest at the tip: a deer, walking. it goes where the going is easy', at: () => [TRACKS.x, Y(TRACKS.x, TRACKS.z) + 0.55, TRACKS.z], when: f => f.nest },
    w_twig: { glyph: 'twig', note: 'a twig snapped, pale and wet at the break: something passed, not long ago', at: () => [TWIG.x - 0.4, Y(TWIG.x, TWIG.z) + 1.15, TWIG.z], when: f => f.rock },
    w_wind: { glyph: 'wind', note: 'grass leans away from the wind: kneel with your back to it', at: () => [TUFT.x, Y(TUFT.x, TUFT.z) + 1.5, TUFT.z], when: f => f.gust },
    w_dusk: { glyph: 'dusk', note: 'night rises out of the valleys: high ground holds the light longest', at: westP, far: true, when: f => f.lit },
    w_smoke: { glyph: 'smoke', note: 'smoke shows the wind: sit where it is not going', at: () => [FX + WIND[0] * 1.3, Y(FX, FZ) + 2.5, FZ + WIND[1] * 1.3], when: f => f.night && !f.dawn },
    w_still: { glyph: 'eye', note: 'sit still, and the woods stop treating you as a stranger' },
    w_water: { glyph: 'water', note: 'a hush under the birdsong: water running, downhill' },
    w_lichen: { glyph: 'lichen', note: 'lichen grows thickest on the side the weather comes from', at: () => [LICHEN.x - 0.3, Y(LICHEN.x, LICHEN.z) + 1.9, LICHEN.z], when: f => f.sharp },
    w_ground: { glyph: 'foot', note: 'packed earth keeps yesterday\'s sun: a trail is warm under bare feet', at: () => [WARM.x, Y(WARM.x, WARM.z) + 0.6, WARM.z], when: f => f.barefoot }
  },
  questions: QN,
  build, sync,
  things: {
    gap: { p: GAP, r: 2, quiet: 1 },
    carve: { p: [CARVE.x, 1.3, CARVE.z + 0.36], stand: [CARVE.x + 0.1, CARVE.z + 1.5], r: 0.7, puff: 'pale',
      look: f => f.hand ? { say: "The open hand. The cut is older than I can guess. Moss has started in the thumb." } : null },
    shroom: { p: [-5.2, 0.12, 42.6], stand: 1.1, r: 0.8, flat: 1, puff: 'pale', look: { say: "Pale mushrooms in the leaf litter, a ring of them, perfect. I do not know them. I leave them where they are." } },
    stone: { p: [STONE.x, 0.08, STONE.z], stand: 0.8, r: 0.6, show: f => !f.stoneUp },
    cairn: { p: [KID.x, 0.3, KID.z], stand: 1.0, r: 0.85, puff: 'pale',
      look: f => f.cairnFixed ? { sfx: [['arc_stone_2', 0.08, 1.4]], say: "Small stones, stacked by small hands. By its foot, one pebble painted orange, left like a gift." } : null },
    gtuft: { p: [GTUFT.x, 0.4, GTUFT.z], stand: 0.95, r: 0.9, puff: 'petal' },
    cattail: { p: [SEEP.x - 0.1, 0.9, SEEP.z], stand: [SEEP.x + 1.5, SEEP.z + 0.2], r: 1.2, puff: 'pale' },
    tracks: { p: [TRACKS.x, 0.05, TRACKS.z], stand: [TRACKS.x + 0.5, TRACKS.z + 1.1], r: 0.95, flat: 1 },
    rock: { p: [ROCK.x, 0.1, ROCK.z], r: 1.4, flat: 1, quiet: 1 },
    twig: { p: [TWIG.x - 0.4, 0.6, TWIG.z + 0.1], stand: [TWIG.x - 1.1, TWIG.z + 1.0], r: 0.8, puff: 'petal' },
    view: { far: 1, r: 3, p: westP, look: f => f.out && !f.lit ? { say: "The valley goes on and on. No roofs. No smoke. Only what was here before roofs, and is here after." } : null },
    ring: { p: [FX, 0.08, FZ], stand: 2.1, r: 2.2, flat: 1 },
    rmark: { p: [FX + Math.cos(RMARK.a) * 0.8, 0.24, FZ + Math.sin(RMARK.a) * 0.8], stand: [FX + Math.cos(RMARK.a) * 2.2, FZ + Math.sin(RMARK.a) * 2.2], r: 0.5, puff: 'spark',
      look: { sfx: [['wood_knock_1', 0.08, 0.5]], do: api => api.swell(0.05, 6), say: "One stone of the ring has the open hand scratched into it, worn nearly smooth by heat. The same hand as the tree." } },
    deadfall: { p: [DEADFALL.x, 0.2, DEADFALL.z], stand: 1.0, r: 1.0, puff: 'dust' },
    snag: { p: [SNAG.x, 1.3, SNAG.z], stand: 1.0, r: 1.0, puff: 'dust' },
    flat: { p: [FLAT.x, 0.1, FLAT.z], stand: [FLAT.x + 0.75, FLAT.z - 0.75], r: 0.75, flat: 1, show: f => f.laidS },
    tuft: { p: [TUFT.x, 0.6, TUFT.z], stand: [TUFT.x - 1.0, TUFT.z + 0.7], r: 1.1, puff: 'petal', way: 'grass', label: 'Feel which way the wind comes.',
      use: { set: 'a_windGrass', sfx: [['blow_1', 0.14, 0.8]], sign: 'w_wind', say: ["I wet a finger and hold it up. It goes cold on the valley side.", "The long grass by the ring says the same. Every blade leans away from the valley."] } },
    /* ---- to look closer at. None of these is ever asked for; each is one true thing and one question */
    a_moss: { p: [MOSS.x, 0.95, MOSS.z - 0.4], stand: [MOSS.x + 0.3, MOSS.z - 1.8], r: 0.8, puff: 'petal', show: f => !!f.up,
      look: { set: 'a_sawMoss', ask: 'moss', say: ["Moss on this trunk, thick as a sleeve, from the roots to above my head. But only on the one side.", "Round the back the bark is bare and dry. I walk round it twice to be sure."] } },
    a_flag: { p: [FLAG.x + 0.5, 1.9, FLAG.z + 0.4], stand: [FLAG.x - 1.5, FLAG.z + 2.0], r: 1.1, puff: 'petal', show: f => !!f.out,
      look: { set: 'a_sawFlag', ask: 'flag', say: ["A small pine alone on the shoulder of the ridge. Every branch it has is on one side, like a flag on a pole.", "The bare side faces the valley. Nothing has cut it. It grew this way."] } },
    a_flag2: { p: [FLAG2.x + 0.4, 1.7, FLAG2.z + 0.3], stand: [FLAG2.x + 1.5, FLAG2.z - 1.3], r: 1.1, puff: 'petal', way: 'tree', label: 'Look at the pine by the ring.', show: f => !!f.pit,
      use: { set: 'a_windTree', sfx: [['blow_1', 0.14, 0.8]], sign: 'w_wind', say: f => ["A pine by the ring with every branch on one side. Bare toward the valley, streaming away from it.",
        f.a_sawFlag ? "The one on the shoulder was combed the same way. One wind did this, for years, out of the valley. It is the wind that took my smoke." : "No tree grows like that by choice. One wind did this, for years, out of the valley. It is the wind that took my smoke.", "The long grass by the ring leans the same way."] },
      look: f => ({ say: f.gust ? "The combed pine. It is still pointing where the smoke goes." : "Another pine with all its branches on one side. The same side." }) },
    a_rub: { p: [RUB.x, 0.8, RUB.z], stand: [RUB.x - 1.0, RUB.z + 0.6], r: 0.7, puff: 'dust', show: f => !!f.out,
      look: { set: 'a_sawRub', ask: 'rub', sfx: [['wood_knock_1', 0.06, 1.6]], say: ["A sapling by the trail with its bark scraped off in a strip, from my knee to my hip. The wood under it is pale and polished.", "No knife did this. The bark hangs in shreds at the edges. Something leaned here and rubbed, more than once."] } },
    a_post: { p: [POST.x, 0.62, POST.z], stand: [PEN.x + Math.cos(POSTA) * (PEN.r + 1.5), PEN.z + Math.sin(POSTA) * (PEN.r + 1.5)], r: 0.55, puff: 'dust', show: f => !!f.dawn,
      look: { set: 'a_sawPost', sign: 'w_rub', sfx: [['wood_knock_1', 0.06, 0.8]], say: f => ["One post of the pen is dark and polished in a band, at the height of a goat's shoulder. Pale hairs are caught in the grain.", "Something leans here and scratches an itch, every day.",
        f.a_sawRub ? "The sapling on the ridge was rubbed the same way, higher up. A deer stands about that tall." : null] } },
    a_dew: { p: [DEW.x, 0.06, DEW.z], stand: 1.0, r: 1.1, flat: 1, puff: 'pale', show: f => !!f.dawn,
      look: { set: 'a_sawDew', ask: 'dew', say: ["Out in the open every blade is grey with dew. Under the pines the needles are dry.", "The line between wet and dry is as sharp as the edge of a roof."] } },
    west: { far: 1, r: 3, p: westP },
    smoke: { p: [FX + WIND[0] * 1.3, 2.3, FZ + WIND[1] * 1.3], stand: [SEAT.x - 0.9, SEAT.z + 1.4], r: 1.3 },
    seat: { p: [SEAT.x, 0.4, SEAT.z], stand: [SEAT.x - 0.6, SEAT.z - 0.45], r: 1.3, puff: 'petal' },
    lichen: { p: [LICHEN.x - 0.3, 1.2, LICHEN.z], stand: [LICHEN.x - 1.4, LICHEN.z + 0.3], r: 0.8, puff: 'pale', show: f => f.sharp,
      look: { sign: 'w_lichen', say: "Grey-green lichen, thick as a coat on the valley side of this trunk, and hardly any on the other. I never saw it yesterday. It was here yesterday." } },
    warm: { p: [WARM.x, 0.05, WARM.z], stand: 0.4, r: 0.9, flat: 1, show: f => f.barefoot,
      look: { sign: 'w_ground', say: "The grass is cold and wet. The bare earth of the trail is not. My feet found that out before I did." } },
    keeper: { p: [KEEP.x, 1.3, KEEP.z], stand: [pathX(-45.2) + 0.2, -45.2], r: 1.4, quiet: 1 },
    gate: { p: [GATE.x - 0.1, 0.75, GATE.z + 0.8], stand: [GATE.x - 2.3, GATE.z + 0.3], r: 1.0, wob: () => A.gate },
    bell: { p: [GATE.x - 0.02, 1.3, GATE.z + 1.62], stand: [GATE.x - 1.2, GATE.z + 2.0], r: 0.5, show: f => f.latched,
      look: { do: api => api.bell([GATE.x, Y(GATE.x, GATE.z) + 1.3, GATE.z + 1.6], 0.5, 1180), say: "A small bell on the gatepost, green with age. Below it, cut into the post, the open hand." } },
    stream: { far: 1, r: 3, p: () => STREAM }
  },
  spots: [
    { id: 'deer', at: [pathX(-5), -5], r: 2.2, when: f => f.twig, say: "Ahead on the trail a doe lifts her head, all ears. Then the place where she stood is only grass, moving." },
    { id: 'down', at: [pathX(-31), -31], r: 4, when: f => f.bells, say: "The trail tips downhill. The bells come up to meet me, and under them the low talk of goats." }
  ],
  steps: [
    /* ---- waking: look */
    { id: 'lying', auto: 2.5, wait: 1, need: ['find out where I am', 'I do not know these woods, or how I came to be lying in them'], ask: 'before',
      enter: api => { api.eyesShut(); setTimeout(() => api.wakeEyes(9), 500); api.memory(0.34, 5, 1.2); G.lying = true;
        api.write(["Leaves. Light coming down through them in pieces.", "I am on my back on the ground. The ground is cold, and my ears are ringing.", "Far off, something very large is finishing. I feel it more than hear it. Then I do not feel it."]); },
      do: api => { api.rise(); api.set('up'); G.levelT = 3; api.sfx('cloth_1', 0.2, 0.7); api.sfx('crumble_1', 0.12, 0.9, 0.2); },
      say: ["I sit up. Then I stand, slowly, holding on to nothing.", "Woods. No path. I am wearing boots I do not remember lacing."] },
    { id: 'look', resume: 'lying', t: 'gap', look: 0.42, label: '', teach: { touch: 'Drag to look around.', mouse: 'Move the mouse to look around.' },
      say: "There. Between the trunks, a brighter place, where the trees stop." },
    /* ---- walk, and touch */
    { id: 'walk', t: 'carve', near: 2.6, label: 'Go toward the light.', teach: { touch: 'Tap the ground to walk.', mouse: 'W A S D to walk, or click the ground.' }, why: 'there is a brighter place, where the trees stop',
      say: "Something is cut into the bark of this tree, at the height of my hand." },
    { id: 'carve', t: 'carve', label: 'Touch the mark.', teach: 'Tap the glowing mark.', sfx: [['wood_knock_1', 0.07, 0.6]], set: 'hand', ask: 'hand', do: api => api.swell(0.05, 6),
      say: ["An open hand, cut into the bark a long time ago. The tree has healed round it.", "I lay my palm on it. It fits, finger for finger."] },
    /* ---- the edge of the trees: pick up, and use a held thing */
    { id: 'edge', t: 'cairn', near: 5.5, label: 'Go on, to the edge of the trees.', set: 'out', mood: ['ridge', 7],
      say: "The trees stop, and the world is suddenly very large." },
    { id: 'far', t: 'west', look: 0.4, label: 'Look out, to the west.', wait: 1,
      say: ["I am on the back of a ridge. The land falls away into a valley, blue with distance, and keeps going.", "By my feet, a small stack of stones, knee high. Small stones. One has fallen off."] },
    { id: 'stone', t: 'stone', need: ['put the stone back', 'someone small stacked this, and cared about it'], label: 'Pick up the stone.', teach: 'Tap the fallen stone to pick it up.', sfx: [['arc_stone_1', 0.16, 1.3]], give: 'the small stone', set: 'stoneUp',
      say: "I pick it up. It is warm on one side from the sun." },
    { id: 'cairn', t: 'cairn', label: 'Set it back on the little cairn.', teach: 'Now tap the cairn.', sfx: [['arc_stone_2', 0.2, 1.1]], take: 'the small stone', set: 'cairnFixed', ask: 'cairn',
      say: ["I set it on top. It rocks once, and sits.", "Someone small built this, and there is no one here."] },
    /* ---- combine two held things */
    { id: 'grass', t: 'gtuft', need: ['gather what a fire will want', 'the sun is past the top of the sky, and nights are cold'], label: 'Pull a twist of dry grass.', sfx: [['cloth_1', 0.3]], give: 'the dry grass',
      say: "Last year's grass, dry, the colour of straw. It would take a spark, if I had one." },
    { id: 'fluff', t: 'cattail', label: 'Take the cattail fluff.', sfx: [['mud_1', 0.4], ['cloth_1', 0.24, 1.2, 0.5]], give: 'the cattail fluff', set: 'wet',
      say: ["Cattails, where the ground is wet. The brown heads have burst into fluff.", "The mud takes my boots to the ankle. Cold water comes in over the tops."] },
    { id: 'fold', hands: 1, label: 'Fold the fluff into the grass', teach: 'Tap your hands to put them together.', sfx: [['cloth_1', 0.3, 0.9]], take: ['the dry grass', 'the cattail fluff'], set: 'nest', ask: 'hands',
      say: ["I fold the fluff into the grass. A nest, with a soft heart.", "It looks like something a bird would make. I put it inside my shirt to keep it dry."] },
    /* ---- read a sign in the land */
    { id: 'tracks', t: 'tracks', label: 'Look at the marks in the mud.', teach: 'The land leaves signs. Tap one to read it.', sign: 'w_tracks', need: ['follow the deer trail', 'a deer goes where the going is easy'],
      say: ["In the mud at the edge of the seep, prints. Two toes, split like a heart, pressed deepest at the tip.", "A deer, walking, not running. The prints go north along the ridge, where the grass is worn thin."] },
    { id: 'trail1', t: 'rock', near: 2.6, label: 'Follow the tracks along the ridge.', set: 'rock',
      say: "The trail crosses bare rock, and the prints stop. Stone keeps no tracks. {note:which way did she go?}" },
    { id: 'twig', t: 'twig', why: 'stone keeps no tracks. something else might', label: 'Find where the deer went on.', sfx: [['wood_knock_1', 0.1, 2.2]], sign: 'w_twig', set: 'twig', do: () => { deerT = { ph: 'stand', t: 0 }; },
      say: ["Past the rock, a twig snapped at the height of a knee. The break is still pale, and wet inside.", "She went this way, and not long ago."] },
    /* ---- the old fire pit: gather, lay, find a way to light it, read the wind */
    { id: 'trail2', t: 'ring', near: 5.2, why: 'a deer goes where the going is easy', label: 'Follow the deer trail.', set: 'pit', mood: ['dusk', 16], ask: 'hearth', give: 'the tinder nest', need: [NEED_FIRE, 'the light is going, and my feet are wet'],
      say: ["The trail bends round a ring of blackened stones. An old fire pit, cold a long time.", "Logs are drawn up round it for sitting. Not one log. A whole circle of them.", "The sun is nearly on the far ridge. I take the nest out of my shirt. Still dry."] },
    { id: 'layT', t: 'ring', label: 'Lay the nest in the ring.', sfx: [['cloth_1', 0.2, 0.8]], take: 'the tinder nest', set: 'laidT', say: "I set the nest in the middle of the ring, soft heart up." },
    { id: 'twigs', t: 'deadfall', label: 'Gather a handful of twigs.', sfx: [['wood_knock_1', 0.12, 1.8], ['wood_knock_1', 0.08, 2.1, 0.2]], give: 'the twigs',
      say: "Under a fallen pine, twigs as thin as matches. I keep the ones that snap. The ones that bend are still green." },
    { id: 'layW', t: 'ring', label: 'Lean the twigs over the nest.', sfx: [['wood_knock_1', 0.1, 1.6]], take: 'the twigs', set: 'laidW', say: "I lean them over the nest like a small roof." },
    { id: 'wood', t: 'snag', label: 'Break dry wood off the dead tree.', sfx: [['wood_knock_1', 0.3], ['wood_knock_1', 0.22, 1.2, 0.35]], give: 'the dry wood',
      say: "A dead tree, still standing, grey and barkless. Wood that died on its feet stays dry. The branches crack off clean." },
    { id: 'layS', t: 'ring', label: 'Lay the wood on.', sfx: [['wood_knock_1', 0.3, 0.85]], take: 'the dry wood', set: 'laidS', need: ['find a way to light it', 'no matches. nothing in my pockets at all'],
      say: ["Thicker pieces over the twigs, with room between them for air.", "It is a good fire. It is not a fire yet. I have nothing to light it with."] },
    { id: 'flat', t: 'flat', label: 'Lift the flat stone by the ring.', clue: "{note:somebody sat here often. where did they keep what they lit it with?}", sfx: [['arc_stone_1', 0.2, 0.8], ['arc_page', 0.14, 0.8, 0.7]], give: ['the spindle', 'the hearth board'], set: 'kit', do: () => { anim.flat = 0.001; },
      say: ["One stone by the ring is too flat to be an accident. I lift it.", "Under it, dry, in a scrap of oiled cloth: a straight stalk as long as my forearm, and a small board with a black notch burned into it.", "Someone left these for whoever came next."] },
    { id: 'drill1', t: 'ring', need: ['spin an ember', 'a stalk, a notched board, and my two palms'], label: 'Spin the stalk on the board.', set: 'gust', do: api => { G.gustT = 4; api.sfx('blow_1', 0.28, 1, 1.6); api.sfx('cloth_1', 0.12, 2.2); api.sfx('cloth_1', 0.12, 2.3, 0.3); api.sfx('cloth_1', 0.12, 2.4, 0.6); api.puff(FX - 1.6, Y(FX, FZ) + 0.2, FZ - 1.2, 'pale', 5); },
      say: ["I kneel on the board to hold it and set the stalk in the notch. Palms flat, down the stalk, and up, and down. It is clumsy. Then it is less clumsy.", "Smoke, a thread of it. Then a breath of wind comes in under my arm and the thread is gone. {note:which way is the wind?}"] },
    /* a small puzzle, and two answers: the grass, or the combed pine (the one on the shoulder asked the question) */
    { id: 'wind', label: '', why: 'the wind took my smoke. something here must show which way it comes', solve: { grass: f => f.a_windGrass, tree: f => f.a_windTree },
      hint: { after: 6, a: 'tuft', b: 'a_flag2' }, clue: "{note:what does the wind lean on, all day, every day?}" },
    { id: 'drill2', t: 'ring', stand: UPWIND, why: 'grass leans away from the wind: kneel with your back to it', label: 'Spin it again, back to the wind.', sfx: [['cloth_1', 0.12, 2.2], ['cloth_1', 0.12, 2.3, 0.3], ['cloth_1', 0.12, 2.4, 0.6], ['blow_1', 0.2, 0.7, 1.4], ['fire_catch_1', 0.4, 1, 2.3]],
      take: ['the spindle', 'the hearth board'], set: 'lit', mood: ['ember', 9], do: () => { G.litAt = G.t + 2.2; },
      say: ["I kneel with my back to the valley, my body between the wind and the notch.", "Smoke. More smoke. Then a coal no bigger than a lentil, glowing in the black dust.", "I tip it into the nest and breathe on it, long and slow. The nest thinks about it. Then it is fire.", "The twigs take it from the grass, and the wood takes it from the twigs."] },
    /* ---- dusk and night: two more signs */
    { id: 'dusk', t: 'west', delay: 5, need: ['watch the night come', 'the sun is on the far ridge'], label: 'Watch the valley.', sign: 'w_dusk', set: 'night', mood: ['night', 22], wait: 1,
      say: ["I sit back on my heels. The sun goes behind the far ridge, and the valley fills with blue from the bottom, like water filling a bowl.", "Up here the light holds on a while longer. Then one star."],
      then: api => api.write("Night does not fall. It rises.") },
    { id: 'smoke', t: 'smoke', why: 'the smoke is in my eyes', label: 'Watch where the smoke goes.', sign: 'w_smoke',
      say: ["The smoke leans away from the valley and lies down along the ground toward the trees.", "One log is on the clean side of it. Its bark is worn smooth there, in the shape of someone sitting."] },
    /* ---- sit still, so things come to me */
    { id: 'sit', t: 'seat', need: ['stay still', 'something is moving, out past the edge of the light'], label: 'Sit on the worn log.', wait: 1,
      do: () => { sit(SEAT.x + WIND[0] * 0.1, SEAT.z + WIND[1] * 0.1, FX, FZ); G.warmHands = true; },
      say: ["I sit. The log is worn to a seat. My hands go out to the fire by themselves.", "The dark past the firelight is not empty. It ticks, and settles, and breathes."] },
    { id: 'still', resume: 'sit', still: 7, teach: 'Sit a while. When you are still, things come close.', wait: 1, sign: 'w_still', do: api => { foxT = { ph: 'eyes', t: 0 }; api.swell(0.06, 9, 3); },
      say: ["Two green sparks, low down, at the edge of the light. They go out. They come back closer.", "A fox. She steps into the last of the firelight as if she had an appointment here, and sits."] },
    { id: 'fox', resume: 'sit', why: 'she is watching me', page: { say: ["She looks at the fire. She looks at me. She is not afraid, and she is not tame."],
      choices: [
        ['Stay still', { set: 'foxStay', do: () => foxTo('lie'), say: ["I keep my hands where they are. She yawns, all teeth, and lies down with her chin on her paws.", "For a while there are two of us at this fire."] }],
        ['Hold out a hand', { set: 'foxHand', do: () => foxTo('sniff'), say: ["I hold out my hand, slowly, palm up. She stretches her neck and reads the air above it.", "Whatever she finds there, it does not trouble her."] }]] } },
    { id: 'foxGo', resume: 'sit', auto: 3.5, wait: 1, sfx: [['step_grass_1', 0.08, 1.5, 0.5], ['step_grass_3', 0.06, 1.6, 0.8]], do: () => foxTo('out'),
      say: ["Then she stands, shakes herself, and trots away north, down the ridge, without looking back.", "She goes the way the deer trail goes."] },
    /* ---- the fire's heart, and a place to sleep */
    { id: 'heart', resume: 'sit', enter: api => { api.set('heart'); G.lookAt = null; }, page: { say: ["The flames go down. What is left is a bed of coals, breathing red.", "My boots are still wet. I unlace them and stand them by the stones to dry."],
      choices: [
        ['Bank the coals under ash', { set: ['banked', 'bootsOff'], say: "I rake the coals together and pull the ash over them like a blanket. The light goes. The warmth stays." }],
        ['Let the fire go out', { set: ['out_', 'bootsOff'], say: "I add nothing. The coals dim from the edges in. The last one holds on a while, then lets go." }]] } },
    { id: 'bed', resume: 'sit', why: 'my eyes are closing', need: ['find a place to sleep', 'my eyes are closing'], page: { say: ["Where do I lie down?"],
      choices: [
        ['By the fire, under the open sky', { set: 'sleptFire', do: api => { G.napping = true; api.lie(); }, then: api => nightOver(api, BED.x, BED.z, 0.9), say: ["I lie down on the warm side of the ring, with the whole sky over me.", "The ground has kept some of the day. So have I."] }],
        ['Back under the pines', { set: 'sleptPines', do: api => { G.napping = true; api.lie(); }, then: api => nightOver(api, PINES.x, PINES.z, 1.9), say: ["I carry my boots to the edge of the trees and lie down on the needles, where the dew will not find me.", "The ground under the pines is soft, and it smells of resin, and of rain that fell a long time ago."] }]] } },
    /* ---- first light: a sense comes back, and the boots */
    { id: 'dawn', auto: 2.2, when: f => f.dawn, wait: 1, enter: api => { if (!api.f('dawn') && !G.napping) nightOver(api, api.f('sleptPines') ? PINES.x : BED.x, api.f('sleptPines') ? PINES.z : BED.z, 0.9); }, sign: 'w_water', set: 'sharp', sfx: [['bird_robin_1', 0.1], ['bird_blackbird_2', 0.08, 1, 0.7], ['bird_small_1', 0.08, 1, 1.5]],
      say: f => [f.sleptPines ? "{note:a dream} Roots, under me, every one holding on to the next. Over them someone walks from gate to gate. Latch, and latch again." : "{note:a dream} Hands held out to this fire. Many hands, all round the ring. One pair is small.",
        "{note:first light} Birds. More than I can count, all at once.", "The ringing in my ears is gone. I did not notice it go.", "And under the birds, now there is room for it, a hush I could not hear yesterday. Water, running, far down in the valley. It was there the whole time. {note:not rewarded, rewilded}"] },
    { id: 'boots', page: { say: ["My boots have dried stiff. The grass is grey with dew.", "I stand up in my bare feet. Cold, and then not cold. Every blade is a separate thing."],
      choices: [
        ['Leave the boots here', { set: 'barefoot', say: ["I leave them standing side by side, as if someone were still in them.", "The ground is not quiet any more."] }],
        ['Put the boots back on', { set: 'booted', sfx: [['cloth_1', 0.3, 0.7]], say: ["I lace them on again. They are stiff, and smaller than I remember.", "Not yet. Soon, maybe."] }]] } },
    /* ---- the first of them */
    { id: 'bells', t: 'keeper', near: 6.5, delay: 6, enter: api => { api.set('bells'); api.write(["Down the ridge, to the north, a bell. Then another, lower. Small bells, moving.", "Bells mean animals. Animals with bells mean hands."]); },
      need: ['find who rings the bells', 'small bells, down the ridge, the way the fox went'], label: 'Go down the ridge, toward the bells.',
      say: ["A round pen of old posts, grey as driftwood, and a low shed with grass growing on its roof.", "Goats. And leaning on the gate, a woman in a straw hat, watching me come the way she would watch weather."] },
    { id: 'meet', why: 'she is watching me come', page: { say: f => [{ say: "You came down the top way. Most things do." }, "Her voice is ordinary. It is the edges of her that are not. Where the morning comes round her, it comes a little way through.",
        f.barefoot ? { say: "Bare feet, already. The ground will like that." } : { say: "Still in the boots, I see. That is all right. They come off when they come off." }],
      choices: [
        ['Ask who she is', { say: ["\"Who are you?\"", { say: "Tamsin. I keep the goats. Or they keep me, we never settled it." }, { say: "You do not have to know anything yet. It comes through the hands first." }] }],
        ['Ask what happened', { say: ["\"What happened? Out there. Before the woods.\"", "She looks at the goats a while before she answers.", { say: "What happens to people who forget they are animals. It was loud, and it is over. Do not go looking for it." }] }],
        ['Say nothing', { set: 'shed_control', say: ["I say nothing. I find I do not need her to explain. She nods, as if that were the right answer.", { say: "Good. Most want it all written down." }] }]] } },
    { id: 'gate', t: 'gate', need: ['latch the gate', 'a goat goes through any gate that is not shut'], label: 'Latch the gate behind the goats.', delay: 5, wait: 1, set: 'latched', ask: 'her',
      enter: api => api.write([{ say: "The gate, if you would. Shut it behind you, every time, that is the whole of keeping goats." }, { say: "I cannot seem to get a grip on it, these days." }]),
      sfx: [['creak_2', 0.3, 0.9], ['latch_1', 0.4, 1, 0.9], ['latch_1', 0.3, 0.8, 1.7]], do: () => { anim.gate = 0.001; },
      say: ["I swing the gate shut and drop the latch. She tips her chin at a second latch, low down, near the ground. I drop that one too.", { say: "Twice. One latch is a puzzle to a goat. Two is a wall." }, "The gate holds. A goat leans on it, to make sure."] },
    { id: 'hook', need: ['go down to the water', 'the trail goes on, down into the valley'], page: { say: [{ say: "Go on down to the water. He is at the stream, where he always is. He will not say much." }, { say: "Do not let that fool you. And do not eat anything in these woods you cannot name." }, "She lifts her chin toward the valley."],
      choices: [['Look where she points', {}]] } },
    { id: 'see', t: 'stream', look: 0.3, label: '', set: 'gone', do: api => api.swell(0.07, 8, 2.5),
      say: "Far down, where the valley folds, a thread of light. The stream. The sound I woke to has a shape now." },
    { id: 'back', t: 'keeper', look: 0.34, label: 'Look back.', wait: 1, do: api => { api.bell([GATE.x, Y(GATE.x, GATE.z) + 1.3, GATE.z + 1.6], 0.6, 1180); G.bellSwing = 6; },
      say: f => ["When I turn back, the gate is latched and the goats are chewing, and no one is leaning on it.", "No footprints in the dew but mine. On the gatepost a small bell is still swinging, in no wind at all.",
        f.shed_control ? "I do not call after her. The questions I did not ask weigh less than I thought they would." : "I nearly call after her. I do not know what name I would use."] },
    { id: 'last', auto: 3, next: 1 }
  ],

  update(dt, t, api) {
    const f = api.S.f, cp = camera.position, live = G.started && !G.ended;
    /* before I wake I am on my back with my eyes shut */
    if (!G.started && !f.up) { G.lying = true; P.lie = 1; api.cam.lp = 0.8; if (!G.restored && !G.shut) { G.shut = 1; api.eyesShut(); } }
    if (G.started && f.up && G.lying && !G.napping) G.lying = false;
    if (G.levelT > 0) { G.levelT -= dt; api.cam.lp += (0.03 - api.cam.lp) * Math.min(1, dt * 1.5); }
    /* the fire: it grows when lit, sinks to coals, sleeps under ash or goes out */
    /* a path may hold the fire at its own level (G.fireWant, G.fireRate): the fire path feeds it woods that burn differently */
    const want = !f.lit || f.dawn ? 0 : G.fireWant != null ? G.fireWant : f.banked || f.out_ ? 0 : f.heart ? 0.25 : 1;
    if (f.lit && G.litAt && G.t > G.litAt && !G.fireSnd) { G.fireSnd = true; api.wash(); api.buzz([18, 60, 30]); api.puff(FX, Y(FX, FZ) + 0.5, FZ, 'spark', 12); }
    if (f.lit && !G.litAt && !G.fireSnd && want > 0) { G.fireSnd = true; G.fireGrow = want; }
    if (!G.litAt || G.t > G.litAt) G.fireGrow = (G.fireGrow || 0) + (want - (G.fireGrow || 0)) * Math.min(1, dt * (G.fireRate || (want > (G.fireGrow || 0) ? 0.45 : 0.3)));
    const flick = RM ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7 + 1.3) + 0.04 * Math.sin(t * 5.1), fg = G.fireGrow || 0;
    fire.userData.set(fg, flick, t, camera);
    smoke.visible = fg > 0.02 || (G.smokeX || 0) > 0.02 || (!!f.dawn && !!f.banked); smoke.material.uniforms.uA.value = f.dawn ? 0.35 : 0.3 + 0.5 * Math.min(fg, 1.2) + (G.smokeX || 0); smoke.material.uniforms.uPx.value = Q.px;
    U.uWarm.value += ((f.lit && !f.night ? 1 : f.lit && !f.dawn ? 0.5 : 0) - U.uWarm.value) * Math.min(1, dt * 0.16);
    air(api, f, t);
    wonderGlow(A.wonder, WONDER, f, P, G.place, t, live && !f.night || live && !!f.dawn);
    /* a breath of wind when the ember is nearly there, and the grass that tells of it */
    if (G.gustT > 0) G.gustT -= dt;
    const wind = RM ? 0.3 : G.gustT > 0 ? 2.1 : f.gust && !f.lit ? 1.35 : 1; U.uWind.value += (wind - U.uWind.value) * Math.min(1, dt * 1.5);
    A.shaftMat.uniforms.uA.value += ((f.pit ? 0 : 0.34) - A.shaftMat.uniforms.uA.value) * Math.min(1, dt);
    if (anim.flat) { anim.flat = Math.min(1, anim.flat + dt / 0.9); const a = sm(0, 1, anim.flat); A.flat.position.x = FLAT.x + 0.5 * a; A.flat.rotation.z = 0.5 * a; A.flat.position.y = Y(FLAT.x, FLAT.z) + 0.06 + Math.sin(a * Math.PI) * 0.16; if (anim.flat >= 1) anim.flat = 0; }
    if (anim.gate) { anim.gate = Math.min(1, anim.gate + dt / 1.3); const a = 1 - Math.pow(1 - anim.gate, 3); A.gate.rotation.y = -Math.PI / 2 - 1.15 * (1 - a); if (anim.gate >= 1) anim.gate = 0; }
    if (G.bellSwing > 0) G.bellSwing -= dt; A.bell.rotation.z = RM ? 0 : Math.sin(t * 7) * 0.5 * clamp((G.bellSwing || 0) / 6, 0, 1);
    /* lights: the gap where the trees stop, the mark on the tree, the fox's eyes, the stream far down */
    const g = A.glow, pulse = 0.75 + 0.25 * Math.sin(t * 1.3);
    g[0](GAP[0], Y(GAP[0], GAP[2]) + 2.2, GAP[2] - 3, live && !f.out ? 0.55 : 0, 900);
    g[4](CARVE.x, Y(CARVE.x, CARVE.z) + 1.3, CARVE.z + 0.4, live && !f.hand && f.up ? 0.4 * pulse * sm(14, 4, Math.hypot(P.x - CARVE.x, P.z - CARVE.z)) : 0, 90);
    g[3](STREAM[0], STREAM[1] + 1, STREAM[2], f.sharp ? 0.5 + 0.2 * Math.sin(t * 2.3) : 0, -9);
    g[5](A.twig.position.x, A.twig.position.y, A.twig.position.z, f.rock && !f.twig ? 0.3 * pulse : 0, 60);
    g[6](GATE.x, Y(GATE.x, GATE.z) + 1.3, GATE.z + 1.62, f.gone ? 0.3 * pulse : 0, 70);
    /* the fireflies gather in a ring for a moment when I stand still; and the place grows quieter */
    const q = RM ? 0 : sm(5, 13, G.still || 0); U.uQuiet.value += (q - U.uQuiet.value) * Math.min(1, dt * 1.5);
    const mu = motes.material.uniforms; G.gT = G.gT || 0; camera.getWorldDirection(tmp);
    if (!RM && G.still > 9 && G.gT <= 0 && t > (G.gNext || 0) && f.night && !f.dawn && !foxT) { G.gT = 7; G.gNext = t + 20; mu.uGC.value.set(cp.x + tmp.x * 5.5, cp.y + 0.5, cp.z + tmp.z * 5.5); mu.uGR.value.set(-tmp.z, 0, tmp.x).normalize(); }
    if (G.gT > 0) { G.gT -= dt; if (G.still < 0.2 && G.gT > 1.2) G.gT = 1.2; }
    mu.uGather.value = G.gT > 0 ? sm(7, 4.5, G.gT) * sm(0, 1.2, G.gT) : 0;
    /* the doe on the trail: she watches, then she is gone */
    if (deerT) { const d = deerT, D = A.deer; d.t += dt; D.visible = true;
      if (d.ph == 'stand') { D.position.set(DEER.x, Y(DEER.x, DEER.z), DEER.z); D.rotation.y = Math.atan2(P.x - DEER.x, P.z - DEER.z) + 0.5; D.userData.head.rotation.y = -0.5; D.userData.tail.rotation.x = RM ? 0 : Math.sin(t * 9) * 0.3 * (Math.sin(t * 0.9) > 0.6 ? 1 : 0);
        if (Math.hypot(P.x - DEER.x, P.z - DEER.z) < 7.6) { d.ph = 'go'; d.t = 0; api.sfxAt('step_grass_2', [DEER.x, 1, DEER.z], 0.5, 1.3, 0, { ref: 4 }); api.sfxAt('step_grass_4', [DEER.x + 2, 1, DEER.z - 3], 0.4, 1.4, 0.3, { ref: 4 }); } }
      else { const k = clamp(d.t / 2.6, 0, 1), x = DEER.x + 15 * k, z = DEER.z - 13 * k; D.position.set(x, Y(x, z) + (RM ? 0 : Math.abs(Math.sin(k * 5 * Math.PI)) * 0.7 * (1 - k * 0.3)), z); D.rotation.y = Math.atan2(15, -13); D.userData.head.rotation.y = 0; D.userData.tail.rotation.x = -1.2; if (k >= 1) { deerT = null; D.visible = false; } } }
    /* the fox: eyes first, then all of her; she sits, and when she is ready she goes */
    let ex = 0;
    if (foxT) { const c = foxT, u = fox.userData; c.t += dt; let x, z, h, bob = 0, sitk = 0, liek = 0;
      const mid = [F0.x * 0.4 + F1.x * 0.6, F0.z * 0.4 + F1.z * 0.6];
      if (c.ph == 'eyes') { x = mid[0]; z = mid[1]; h = Math.atan2(P.x - x, P.z - z); ex = c.t < 1.2 ? 1 : c.t < 1.9 ? 0 : 1; if (c.t > 3.4) foxTo('in'); }
      else if (c.ph == 'in') { const k = clamp(c.t / 3.6, 0, 1), e = k * k * (3 - 2 * k); x = mid[0] + (F1.x - mid[0]) * e; z = mid[1] + (F1.z - mid[1]) * e; h = Math.atan2(F1.x - mid[0], F1.z - mid[1]); bob = k < 1 ? 1 : 0; ex = 1; if (k >= 1) foxTo('sit'); }
      else if (c.ph == 'sit' || c.ph == 'lie' || c.ph == 'sniff') { x = F1.x; z = F1.z; h = Math.atan2(P.x - x, P.z - z); sitk = c.ph == 'sit' ? sm(0, 0.8, c.t) : c.ph == 'lie' ? 1 - sm(0, 1, c.t) : 1 - sm(0, 0.6, c.t); liek = c.ph == 'lie' ? sm(0.3, 1.5, c.t) : 0; ex = 1;
        if (c.ph == 'sniff') { const k = sm(0, 1.5, c.t); x += (P.x - x) * 0.14 * k; z += (P.z - z) * 0.14 * k; u.head.rotation.x = 0.25 * k; } }
      else { const k = clamp(c.t / 5.5, 0, 1), tx = pathX(-33), tz = -33; x = F1.x + (tx - F1.x) * k; z = F1.z + (tz - F1.z) * k + Math.sin(k * 3) * 1.2; h = Math.atan2(tx - F1.x, tz - F1.z); bob = 1; u.head.rotation.x = 0; if (k >= 1) { foxT = null; fox.visible = false; G.lookAt = null; } }
      if (foxT) {
        fox.visible = c.ph != 'eyes'; fox.position.set(x, Y(x, z) + (RM ? 0 : Math.abs(Math.sin(c.t * 9)) * 0.025 * bob) - liek * 0.13, z); fox.rotation.set(-0.52 * sitk, h, 0, 'YXZ');
        u.head.rotation.x = c.ph == 'sniff' ? u.head.rotation.x : 0.5 * sitk - liek * 0.2; u.tail.rotation.y = liek * 1.4 + (RM ? 0 : Math.sin(t * 2.1) * 0.25 * (1 - bob)); u.tail.rotation.x = -0.3 * sitk;
        const hy = Y(x, z) + 0.36 + 0.2 * sitk - liek * 0.2, hx = x + Math.sin(h) * 0.3, hz = z + Math.cos(h) * 0.3, px = Math.cos(h) * 0.035, pz = -Math.sin(h) * 0.035, ea = ex * (c.ph == 'out' ? 0 : 0.8);
        g[1](hx + px, hy, hz + pz, ea, 26); g[2](hx - px, hy, hz - pz, ea, 26);
        if (G.sitting && c.ph != 'out') G.lookAt = { p: [x, Y(x, z) + 0.3, z] }; else if (c.ph == 'out' && c.t > 2.5) G.lookAt = null;
      }
    }
    if (!foxT) { g[1](0, -99, 0, 0, 1); g[2](0, -99, 0, 0, 1); }
    /* the goats, and the one who keeps them: whole when I look straight at her, thinner at the edge of my eye */
    if (f.dawn) {
      A.goats.forEach(([gt, dx, dz, h], i) => { const u = gt.userData, graze = Math.sin(t * 0.31 + i * 2.2) > 0.1; u.head.rotation.x += ((graze ? 0.95 : 0.05) - u.head.rotation.x) * Math.min(1, dt * 1.6); u.head.rotation.y = graze ? 0 : Math.sin(t * 0.6 + i) * 0.5; u.tail.rotation.z = RM ? 0 : Math.sin(t * 11 + i) * 0.5 * (Math.sin(t * 0.8 + i * 3) > 0.7 ? 1 : 0); });
    }
  }
});
const tmp = new THREE.Vector3();

/* the long night passes behind my eyelids: the fire sleeps, the sky turns, and I wake where I lay down */
function nightOver(api, x, z, yaw) {
  G.napping = true;
  api.veil(() => {
    api.memory(0.12, 1.5, 1); api.set('dawn'); api.S.day = 2; api.rise(); G.napping = false; G.warmHands = false; P.x = x; P.z = z; api.cam.yaw = yaw; api.cam.lp = 0.05;
    A.boots.position.set(x + 0.7, Y(x + 0.7, z + 0.5), z + 0.5); api.setMood('dawn', 0.01); api.sync(); G.birdAt = 0;
  }, 2.4);
}

/* the air of the place. Every source stands somewhere: wind in the crowns, birds in the branches, the fire in its ring,
   crickets in the grass, an owl far off, the stream in the valley, bells and goats at the pen. The beds cross over as
   the light changes. Under it all, at first, the ringing in my own ears. */
const TREES = [[CARVE.x, 5, CARVE.z], [-4.6, 5, 46], [1.6, 5, 41.6], [pathX(9) - 6.5, 5, 9], [FX + 7, 5, FZ - 1], [pathX(-27) - 7, 5, -27], [pathX(-20) + 12, 5, -22], [pathX(8) + 12, 5, 10], [PEN.x + 9, 5, PEN.z - 3]];
function air(api, f, t) {
  const on = G.started ? (G.ended ? 0.4 : 1) : 0, dawn = !!f.dawn, night = !!f.night && !dawn, wd = woodsAt(P.x, P.z);
  api.ringing(!on || G.ended || dawn ? 0 : f.night ? 0.0016 : f.pit ? 0.003 : f.out ? 0.005 : f.hand ? 0.009 : f.up ? 0.016 : 0.03, dawn ? 9 : 6);
  api.loop('loop_wind_1', on * (dawn ? 0.05 : night ? 0.06 : 0.07 + 0.06 * (1 - wd)), 4);
  const tw = on * (dawn ? 0.34 : night ? 0.36 : 0.6) * (G.gustT > 0 ? 1.8 : 1);
  const near3 = TREES.map(p => [Math.hypot(p[0] - P.x, p[2] - P.z), p]).sort((a, b) => a[0] - b[0]);
  if (t > (G.windAt || 0)) { G.windAt = t + 2.5; G.windP = [near3[0][1], near3[1][1], near3[2][1]]; }
  if (G.windP) { api.emit('wind_a', 'loop_wind_1', G.windP[0], tw, 3, { ref: 5, rate: 1.14 }); api.emit('wind_b', 'loop_wind_1', G.windP[1], tw, 3, { ref: 5, rate: 0.9 }); api.emit('wind_c', 'loop_wind_1', G.windP[2], tw * 0.8, 3, { ref: 5, rate: 1.27 }); }
  const ck = on * (dawn ? 0 : night ? 0.5 : f.pit ? 0.22 : 0);
  api.emit('crk_a', 'loop_crickets_1', [FX + 5, 0.2, FZ + 8], ck, 5, { ref: 3.5 }); api.emit('crk_b', 'loop_crickets_1', [FX - 7, 0.2, FZ - 2], ck, 5, { ref: 3.5, rate: 1.07 }); api.emit('crk_c', 'loop_crickets_1', [FX + 2, 0.2, FZ - 10], ck, 5, { ref: 3.5, rate: 0.94 });
  const fg = G.fireGrow || 0; api.emit('fire', 'loop_fire_1', [FX, 0.4, FZ], on * (fg > 0.02 ? 0.25 + 0.75 * fg : 0), 2.5, { ref: 2.4 });
  /* the stream: there all along, heard only once the ringing has gone */
  api.emit('stream', 'loop_creek_1', [P.x - 38, -8, P.z - 22], on * (f.sharp ? 0.55 : 0), 7, { ref: 12, rate: 0.9 });
  if (!on || G.ended) return;
  /* birds: many in the woods by day, a few at dusk, none at night, a chorus at first light */
  if (t > (G.birdAt || 4)) { G.birdAt = t + (dawn ? 1.2 + Math.random() * 2.6 : f.pit ? 10 + Math.random() * 12 : 4 + Math.random() * 7);
    if (!night && f.up) { const tr = near3[Math.random() * 4 | 0][1], names = ['bird_blackbird_1', 'bird_robin_2', 'bird_small_2', 'bird_small_3', 'bird_robin_1', 'bird_blackbird_2', 'bird_small_1'];
      api.sfxAt(names[Math.random() * (dawn ? 7 : 4) | 0], [tr[0] + (Math.random() - 0.5) * 3, tr[1] + 1, tr[2] + (Math.random() - 0.5) * 3], dawn ? 0.9 : 0.6, 0.94 + Math.random() * 0.12, 0, { ref: 6 }); } }
  if (night && t > (G.owlAt || 0)) { const first = !G.owlAt; G.owlAt = t + 24 + Math.random() * 22; if (!first) api.owl([FX + 26 + Math.random() * 16, 10, FZ - 30]); }
  /* at first light, bells down the ridge, and the goats who wear them */
  if (f.bells && !f.gone && t > (G.bellAt || 0)) { G.bellAt = t + 0.9 + Math.random() * 2.6; const i = Math.random() * 3 | 0; api.bell([PEN.x - 1 + i, Y(PEN.x, PEN.z) + 0.6, PEN.z + i - 1], 0.85, [980, 760, 1320][i]); }
  if (f.bells && t > (G.goatAt || 0)) { G.goatAt = t + 7 + Math.random() * 8; api.sfxAt(['goat_1', 'goat_2', 'goat_3', 'goat_5'][Math.random() * 4 | 0], [PEN.x, Y(PEN.x, PEN.z) + 0.6, PEN.z], 0.8, 1, 0, { ref: 5 }); }
}
