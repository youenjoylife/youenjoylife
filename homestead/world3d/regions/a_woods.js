/* a_woods: chapter one (STORY.md 19: alone for a long while; DESIGN.md, puzzle first). I wake in the dark under the
   roots of a fallen tree and have to find my own way out; every beat after is a small puzzle with two or three answers
   (the top stone of a child's cairn, something dry after rain, where the doe went, a gate latched twice, dry wood, the
   hidden drill, the wind, three woods), and the people who lived here are learned from what they left. I find the edge of the trees, follow a deer trail along the back of a ridge to a meadow and an
   old fire pit, make fire with what my hands already know, learn three woods, choose what the fire gets for the night,
   sit still until a fox comes, sleep, and at first light see loose goats far off and someone else's smoke. No people.
   The loud mind (core/mind.js) speaks when I am idle. Tamsin is met at the start of chapter two (regions/b_stream.js).
   The words are new, written for this telling: first person, present tense, a journal as it is written. */
import { THREE, RM, clamp, sm, rr, rnd, wrap, $, QS } from '../core/base.js';
import { U, camera, Q } from '../core/gfx.js';
import { region, sit, goStep } from '../core/game.js';
import { mindTick } from '../core/mind.js';
import { G, HOME, S } from '../core/state.js';
import { P } from '../core/player.js';
import { hgt, onDirt, pathX, woodsAt } from '../world/land.js';
import { MAP, FX, FZ, streamX } from '../world/map.js';
import { M, box, cyl, ball, shade2, vary, paintMat, made, INKTHIN, MAT2 } from '../world/paint.js';
import { SOLID, LEAF, colliders, stoneC, wood, woodD, tree, pine, cairn, quad, handMark } from '../world/props.js';
import { outdoors } from '../world/sky.js';
import { makeFire } from '../world/fire.js';
import { motes } from '../world/motes.js';
import { aim, mossOn, wonderGlow } from './bc/forms.js';
import { hidden, wave, stir } from '../world/magic.js';
import { feel, setRoom } from '../audio/audio.js';
import { here } from '../core/places.js';

/* how my body is, for the sound of it (audio/audio.js): the ground under my feet, bare or booted, sitting or lying,
   the loud mind just now, the dark, and the fearful part of the first night (the eyes past the light, the snapped stick) */
feel(() => {
  const pl = here(), f = S.f, ch1 = S.ch == 1 && !HOME, night1 = ch1 && !!f.night && !f.dawn, mind = G.t - (G.mind ? G.mind.at : -99);
  return { on: G.started && !G.ended && !G.vision, moving: !!P.moving, bare: !!P.bare, quiet: !!P.quiet,
    kind: (pl.surf && pl.surf(P.x, P.z)) || (pl.step == 'wood' ? 'wood' : pl.dirt && pl.dirt(P.x, P.z) ? 'dirt' : pl.step),
    sit: !!G.sitting, lie: !!(G.lying || G.napping), mind, dark: ch1 ? night1 : S.phase == 'night' || S.phase == 'dusk',
    fear: night1 && !G.napping && (S.step == 'still' || S.step == 'bed' || mind < 9) };
});

/* ---- where things are. North is -z; the valley is to the west (-x); the trail is pathX(z) */
const at = p => ({ x: p[0], z: p[1] });
const WAKE = at(MAP.wake), CARVE = { x: 1.15, z: 36.6 }, GAP = [pathX(26), 1.9, 26];
const KID = { x: pathX(23.5) + 1.7, z: 23.5 }, STONE = { x: pathX(23.5) + 0.95, z: 24.4 };
const SEEP = at(MAP.seep), GTUFT = { x: pathX(19.5) + 1.4, z: 19.6 }, TRACKS = { x: pathX(13.6) - 0.5, z: 13.6 };
const ROCK = at(MAP.rock), TWIG = { x: pathX(-2.5) + 1.0, z: -2.5 }, DEER = { x: pathX(-11.5) + 0.3, z: -11.5 };
export { FX, FZ };
/* what stillness shows here (world/magic.js): a ring of small lights round the pale mushrooms under the oldest trees */
hidden({ id: 'a_ring', kind: 'ring', at: () => [-5.2, hgt(-5.2, 42.6), 42.6], reach: 13, sign: 'w_still', when: f => !!(f.hand || f.out) });
const WIND = [0.8, 0.6];                                              /* the way the grass leans: away from the valley */
const SEAT = { x: FX - WIND[0] * 2.7, z: FZ - WIND[1] * 2.7 }, UPWIND = [FX - WIND[0] * 2.05, FZ - WIND[1] * 2.05];
const TUFT = { x: FX - 1.0, z: FZ + 3.0 }, DEADFALL = { x: FX + 3.6, z: FZ + 2.4 }, SNAG = { x: FX + 2.9, z: FZ - 3.6 }, FLAT = { x: FX + 1.25, z: FZ - 1.05 };
const RMARK = { a: 3.9 }, BED = { x: FX - 0.2, z: FZ + 2.3 }, PINES = { x: FX + 7.2, z: FZ - 0.6 }, NAP = { x: FX + 5.8, z: FZ - 1.0 };     /* under the pines' edge, clear of their boughs */
const F1 = { x: FX + 0.68, z: FZ + 3.26 }, F0 = { x: FX + 12, z: FZ + 6 };
const PEN = { x: MAP.pen[0], z: MAP.pen[1], r: 4.2 }, KEEP = { x: pathX(-52) + 0.55, z: -50.0 }, GATE = at(MAP.gate);
const LICHEN = { x: pathX(-30) + 2.2, z: -30 }, WARM = { x: pathX(-39), z: -39 };
/* the first puzzles. The hollow I wake in: the root plate of a fallen tree behind me, a dead branch where the light
   leaks in, a drift of leaves where a bird is heard (STORY.md 17: a hollow under roots stays dry) */
const ROOTP = { x: WAKE.x - 0.1, z: WAKE.z + 1.5 }, BOUGH = { x: WAKE.x + 0.3, z: WAKE.z - 1.25 }, DRIFT = { x: WAKE.x - 1.3, z: WAKE.z - 0.15 };
/* the cairn's other stones: a round one, and the painted pebble */
const ROUND = { x: KID.x - 0.7, z: KID.z + 0.55 }, PEB = { x: KID.x + 0.42, z: KID.z + 0.3 };
/* after the rain: dry grass in the lee of a pine, last year's nest in a bush (the long grass by the trail is wet) */
const PINE3 = { x: pathX(20) + 5.2, z: 20 }, DRYG = { x: pathX(20) + 5.2 + 0.8 * 0.95, z: 20 + 0.6 * 0.95 }, BUSH = { x: pathX(17.5) + 2.4, z: 17.5 };
/* past the rock: grass pressed down where she went on */
const BENT = { x: pathX(-4.5) - 0.3, z: -4.5 };
/* the hedge of dead brush at the edge of the meadow, and its gate, latched twice (the hinge post; the gate runs east) */
const MG = { x: pathX(-9) - 0.95, z: -9 }, MGW = 1.9, SAG = { x: pathX(-9) + 3.1, z: -9 };
const HEDGE = [[MG.x - 4.2, MG.x - 0.12], [MG.x + MGW + 0.12, MG.x + MGW + 4.6]], hedgeC = [], gateC = [], sagC = [];
/* round the ring: a path worn from one log to the flat stone, and old ash with a scrap of paper in it */
const ASH = { x: FX - 0.42, z: FZ + 0.35 };
const STREAM = [MAP.ford[0], hgt(MAP.ford[0], -85) + 0.6, -85];
/* things to look closer at (STORY.md 17), three and no more (DESIGN.md, chapter 1 in ten minutes): moss on one side
   of a trunk, two pines the wind has combed, a sapling rubbed bare. The pen post and the dry ground under the pines are
   still there to see, with nothing to say */
const MOSS = { x: -3.6, z: 39.4 }, FLAG = { x: pathX(6.6) - 3.4, z: 6.6 }, FLAG2 = { x: FX - 5.4, z: FZ + 2.4 }, RUB = { x: pathX(-7) + 1.7, z: -7 };
const POSTA = Math.PI + 0.19 + 11 / 15 * (6.283 - 0.38), POST = { x: PEN.x + Math.cos(POSTA) * PEN.r, z: PEN.z + Math.sin(POSTA) * PEN.r }, DEW = { x: PINES.x - 1.7, z: PINES.z + 0.5 };
const WONDER = [{ p: [MOSS.x, hgt(MOSS.x, MOSS.z) + 1.1, MOSS.z - 0.5], seen: 'a_sawMoss', when: f => f.up }, { p: [FLAG.x, hgt(FLAG.x, FLAG.z) + 2.2, FLAG.z], seen: 'a_sawFlag', when: f => f.out },
  { p: [RUB.x, hgt(RUB.x, RUB.z) + 0.9, RUB.z], seen: 'a_sawRub', when: f => f.out }];

const A = {}, anim = { gate: 0, flat: 0, bough: 0, drift: 0, mg: 0 };
/* the dead branch over the hollow: k 0 where it lay, 1 rolled away down the slope in front */
function placeBough(k) { const h = A.bough.userData.home; A.bough.position.set(h.x + 0.5 * k, h.y - 0.25 * k, h.z - 1.5 * k); A.bough.rotation.set(0, 0.15 + 0.9 * k, -0.9 * k); }
let fire, smoke, farSmoke, fox, foxT = null, deerT = null, burnT = null;
const WD = {}, WOOD = { punky: { x: FX - 1.15, z: FZ + 1.55 }, pine: { x: FX - 0.62, z: FZ + 1.78 }, apple: { x: FX - 0.08, z: FZ + 1.66 } };
const backOf = w => [FX + (w.x - FX) * 1.45, FZ + (w.z - FZ) * 1.45];
/* loose goats far down the ridge at first light, grazing outside the pen; in chapter two they go in */
const LOOSE = [[-2.6, 9.5], [1.9, 11.8], [-0.4, 13.4]];
/* a piece of wood on the fire answers in its own way: [how big the fire wants to be, how fast, how much smoke], k seconds on.
   The night kinds are the same woods given to the fire for the whole night */
const BURN = {
  punky: k => k < 1 ? [0.55, 0.6, 0] : k < 10 ? [0.2, 0.5, 0.95 * sm(1, 2.5, k)] : [0.42, 0.25, 0.95 * sm(16, 10, k)],
  pine: k => k < 4.5 ? [1.45, 1.8, 0.25] : [0.38, 0.35, 0.1 * sm(9, 5, k)],
  apple: k => k < 3.5 ? [0.45, 0.4, 0.15] : [0.95, 0.12, 0],
  nApple: () => [0.7, 0.2, 0], nPunky: k => [0.28, 0.5, 0.9 * sm(0, 3, k)], nPine: k => k < 22 ? [1.75, 0.9, 0.25] : [0.2, 0.12, 0.05]
};
function burn(kind, api) {
  burnT = { kind, t: 0 }; if (WD[kind]) WD[kind].userData.fly = 0.0001;
  if (/unky/.test(kind)) { api.sfx('blow_1', 0.18, 0.55, 0.9); api.sfx('crumble_1', 0.12, 0.7, 0.4); }
  if (/ine/.test(kind)) { api.sfx('fire_catch_1', 0.42, 1.1, 0.8); [1.3, 1.9, 2.4, 3.1].forEach(d => api.sfx('wood_knock_1', 0.08, 2.6, d)); api.buzz([10, 40, 14]); }
  if (/pple/.test(kind)) { api.sfx('wood_knock_1', 0.18, 0.62); api.sfx('wood_knock_1', 0.1, 0.62, 0.35); }
}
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
  /* one painted pebble, left like a gift; and a round stone that would roll off anything */
  A.peb = add(b => b.add(ball(1, 1), M(0, 0, 0, 0, 0, 0, 0.05, 0.03, 0.045), vary('#c9742e', 0.05), { round: true }), PEB.x, 0.035, PEB.z);
  S.add(ball(1, 1), M(ROUND.x, Y(ROUND.x, ROUND.z) + 0.06, ROUND.z, 0, 0, 0, 0.11, 0.1, 0.11), vary('#9a9284', 0.06), { round: true });
  for (let i = 0; i < 18; i++) { const x = GTUFT.x + rr(-0.5, 0.5), z = GTUFT.z + rr(-0.45, 0.45), h = rr(0.5, 0.85);
    LEAF.add(new THREE.ConeGeometry(0.03, h, 3), M(x + WIND[0] * h * 0.14, Y(x, z) + h * 0.48, z + WIND[1] * h * 0.14, WIND[1] * 0.3, rnd() * 6, -WIND[0] * 0.3), vary(i % 3 ? '#8f9f5c' : '#a7ab6e', 0.1), { sway: v => clamp((v.y - Y(x, z)) * 1.6, 0, 1.4) }); }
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
    smoke.position.set(FX, y, FZ); smoke.frustumCulled = false; smoke.renderOrder = 6; outdoors.add(smoke);
    /* someone else's smoke, far down the ridge by the pen: it stands straight up in the still air of the morning */
    const su = smoke.material.uniforms;
    farSmoke = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { uTime: su.uTime, uA: { value: 0 }, uPx: su.uPx, uFogCol: su.uFogCol, uLight: su.uLight, uW: { value: new THREE.Vector2(0.12, 0.06) }, uStill: su.uStill },
      transparent: true, depthWrite: false, vertexShader: smoke.material.vertexShader, fragmentShader: smoke.material.fragmentShader }));
    farSmoke.position.set(PEN.x + 3.4, Y(PEN.x + 3.4, PEN.z - 2.4), PEN.z - 2.4); farSmoke.scale.setScalar(1.7); farSmoke.frustumCulled = false; farSmoke.renderOrder = 6; farSmoke.visible = false; outdoors.add(farSmoke); }
  A.fox = quad({ len: 0.62, tall: 0.2, girth: 0.1, neck: 0.13, col: shade2('#a84e22', '#d9742e', 0.18, 0.42), legc: vary('#33221e', 0.05), nose: vary('#f6ecd8', 0.03), ear: 0.1, earOut: 0.25, earc: vary('#33221e', 0.05),
    tail: b => { b.add(ball(1, 2), M(0, -0.04, -0.2, 0.3, 0, 0, 0.075, 0.075, 0.22), vary('#c8642a', 0.06), { round: true }); b.add(ball(1, 1), M(0, -0.09, -0.39, 0.3, 0, 0, 0.05, 0.05, 0.07), vary('#fbf4e2', 0.03), { round: true }); } });
  A.fox.visible = false; outdoors.add(A.fox); fox = A.fox;
  /* three pieces of wood by the ring, each its own kind: rotten and punky, grey, soft as cork; pine split pale, with its
     pitch; an old apple round, dark and dense, its end grain pale (from regions/p_fire.js) */
  { const put = (fill, w, y, r) => { const m = add(fill, w.x, y, w.z); m.rotation.y = r; m.visible = false; m.userData.home = m.position.clone(); m.userData.rot = r; return m; };
    WD.punky = put(b => { b.add(cyl(0.075, 0.085, 0.42, 7), M(0, 0, 0, 0, 0, Math.PI / 2), shade2('#6c5f52', '#9a8c7a', -0.08, 0.08), { round: true });
      for (let i = 0; i < 5; i++) b.add(ball(0.022, 1), M(-0.15 + i * 0.075, 0.06 + (i % 2) * 0.012, 0.035 - (i % 3) * 0.03), vary('#3c322c', 0.06), { round: true });
      b.add(cyl(0.07, 0.07, 0.012, 7), M(0.215, 0, 0, 0, 0, Math.PI / 2), vary('#b59f84', 0.05)); }, WOOD.punky, 0.075, 0.5);
    WD.pine = put(b => { b.add(cyl(0.085, 0.085, 0.5, 3), M(0, 0, 0, 0, 0, Math.PI / 2), shade2('#d9b98a', '#f2dcae', -0.08, 0.08)); b.add(box(0.5, 0.02, 0.05), M(0, -0.035, 0.05, 0.5, 0, 0), vary('#8a4f2e', 0.06));
      b.add(ball(0.016, 1), M(0.06, 0.05, 0.02), vary('#f7c95a', 0.04), { round: true }); }, WOOD.pine, 0.06, 0.15);
    WD.apple = put(b => { b.add(cyl(0.07, 0.074, 0.4, 9), M(0, 0, 0, 0, 0, Math.PI / 2), shade2('#3e2a22', '#6a4a36', -0.08, 0.08), { round: true });
      for (const s of [-1, 1]) b.add(cyl(0.066, 0.066, 0.01, 9), M(s * 0.2, 0, 0, 0, 0, Math.PI / 2), vary('#c79a6a', 0.04)); }, WOOD.apple, 0.072, -0.3);
    /* what a night of pine leaves: the ring grey to the bottom */
    A.ash = add(b => b.add(cyl(0.6, 0.64, 0.03, 12), M(0, 0, 0), vary('#b8b2aa', 0.05)), FX, 0.05, FZ, null); A.ash.visible = false; }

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
    /* the keeper of the goats: the first of the founders. Never in chapter one (STORY.md 19): she is at the gate only
       once chapter two has begun (regions/b_stream.js) */
    A.keeper = api.founder('tamsin', { at: [KEEP.x, KEEP.z], when: f => !!f.ch1 && !f.gone && !f.b_seen });
  }
  /* small marks to find on the way down: lichen on a trunk, and the warm trail */
  pine(LICHEN.x, LICHEN.z, 1.1);
  A.lichen = add(b => { for (let i = 0; i < 9; i++) b.add(ball(1, 1), M(rr(-0.12, 0.12), rr(-0.4, 0.4), rr(-0.02, 0.02), 0, 0, 0, rr(0.04, 0.08), rr(0.04, 0.09), 0.012), vary(i % 2 ? '#a9b48c' : '#c2c8a0', 0.08), { round: true }); }, LICHEN.x - 0.25, 1.2, LICHEN.z, null, paintMat({ glow: 0.08 }));
  A.lichen.rotation.y = -Math.PI / 2;

  /* far down, the stream is a thread of light in the fold of the valley: world/water.js draws it for every chapter */

  /* ---- where I wake: under the roots of a fallen tree, half buried in its leaves. The root plate leans over me, roots
     and dead leaves make a low roof, a dead branch lies across the way the light leaks in, and a drift of leaves banks
     the side where a bird is heard. It all stays: later it is only a fallen tree */
  { const y = Y(WAKE.x, WAKE.z), earth = shade2('#2a1f17', '#4a3626', y, y + 2.6), root = vary('#5a4232', 0.12), leafD = vary('#6e5034', 0.14);
    S.add(cyl(1.75, 1.75, 0.45, 12), M(ROOTP.x, y + 1.3, ROOTP.z, Math.PI / 2 - 0.42, 0, 0), earth, { round: true });
    S.add(cyl(0.3, 0.38, 7.2, 8), M(ROOTP.x - 0.3, y + 0.42, ROOTP.z + 3.7, Math.PI / 2 - 0.05, 0, 0.04), shade2('#4a382c', '#7a6450', y, y + 0.7));
    colliders.push([ROOTP.x, ROOTP.z + 0.1, 1.1], [ROOTP.x - 0.3, ROOTP.z + 2.8, 0.5], [ROOTP.x - 0.4, ROOTP.z + 5.2, 0.5]);
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = rr(0.8, 1.7), l = rr(0.4, 1.1);
      S.add(cyl(0.012, 0.045, l, 4), M(ROOTP.x + Math.cos(a) * r, y + 1.3 + Math.sin(a) * r * 0.91, ROOTP.z - 0.25 - Math.sin(a) * r * 0.41 - l * 0.3, rr(-1.3, -0.6), rnd() * 6, rr(-0.5, 0.5)), root); }
    /* the roof: roots from the plate down to the ground in front, with the leaves caught on them */
    for (let i = 0; i < 9; i++) { if (i == 5 || i == 6) continue;
      const x = WAKE.x - 1.35 + i * 0.36 + rr(-0.06, 0.06), z0 = ROOTP.z - 0.55, y0 = y + 2.25 + rr(-0.15, 0.15), z1 = WAKE.z - 1.3 + rr(-0.15, 0.15), y1 = y - 0.05, dz = z1 - z0, dy = y1 - y0;
      S.add(cyl(0.02, 0.05, Math.hypot(dz, dy), 4), M(x, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(dz, dy), 0, 0), root);
      for (const k of [0.22, 0.42, 0.62]) S.add(ball(1, 1), M(x + rr(-0.1, 0.1), y0 + dy * k + 0.06, z0 + dz * k, rr(-0.3, 0.3), rnd() * 6, 0, rr(0.3, 0.42), 0.09, rr(0.28, 0.4)), leafD, { round: true }); }
    /* the bank on the east side, and the litter I lay in */
    S.add(ball(1, 1), M(WAKE.x + 1.35, y + 0.25, WAKE.z + 0.2, 0, 0.3, 0, 0.7, 0.75, 1.5), earth, { round: true });
    for (let i = 0; i < 9; i++) { const a = rnd() * 6.283, r = rr(0.3, 1.0); S.add(ball(1, 1), M(WAKE.x + Math.cos(a) * r, y - 0.01, WAKE.z + Math.sin(a) * r * 0.8, 0, rnd() * 6, 0, rr(0.2, 0.34), 0.05, rr(0.18, 0.3)), leafD, { round: true }); }
    A.bough = add(b => { b.add(cyl(0.035, 0.05, 2.1, 5), M(0, 0.5, 0, 0, 0.2, 1.1), vary('#5e4838', 0.08));
      for (let i = 0; i < 12; i++) { const k = i / 11; b.add(ball(rr(0.16, 0.28), 1), M(-0.85 + k * 1.7 + rr(-0.1, 0.1), 0.12 + k * 0.85 + rr(-0.12, 0.2), rr(-0.18, 0.18), 0, 0, 0, 1, 0.7, 1), vary(i % 2 ? '#8a6a44' : '#9c7a4a', 0.12), { round: true }); } },
      BOUGH.x, 0, BOUGH.z);
    A.bough.rotation.y = 0.15; A.bough.userData.home = A.bough.position.clone();
    A.drift = add(b => { [[0, 0.22, 0, 0.6, 0.38, 0.55], [0.3, 0.16, 0.35, 0.42, 0.28, 0.4], [-0.25, 0.14, -0.3, 0.45, 0.26, 0.42]].forEach(([x, y, z, a, h, c]) => b.add(ball(1, 1), M(x, y, z, 0, rnd() * 6, 0, a, h, c), vary('#7e5c38', 0.12), { round: true })); },
      DRIFT.x, 0, DRIFT.z);
  }
  /* the darkness inside the hollow: a shell round my eyes, open where the light leaks in and, a little, where the bird is */
  A.dark = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.ShaderMaterial({ uniforms: { uA: { value: 1 }, uH1: { value: new THREE.Vector3(0, 0, -1) }, uH2: { value: new THREE.Vector3(-1, 0, 0) }, uT: U.uTime },
    transparent: true, depthTest: false, depthWrite: false, side: THREE.BackSide,
    vertexShader: `varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 vD;uniform vec3 uH1,uH2;uniform float uA,uT;void main(){vec3 d=normalize(vD);float h1=smoothstep(.955,.997,dot(d,uH1))*(.85+.15*sin(uT*1.3)),h2=smoothstep(.975,.999,dot(d,uH2));
      float a=uA*(.97-.85*h1-.35*h2);gl_FragColor=vec4(.03,.024,.018,clamp(a,0.,1.));}` }));
  A.dark.renderOrder = 998; A.dark.frustumCulled = false; A.dark.scale.setScalar(0.5); outdoors.add(A.dark);
  A.leak = api.glowSlot(1, 0.92, 0.7);

  /* ---- after the rain: a pine on the open ridge, dry in its lee; a bush with last year's nest in its fork */
  pine(PINE3.x, PINE3.z, 1.05);
  for (let i = 0; i < 14; i++) { const x = DRYG.x + rr(-0.45, 0.45), z = DRYG.z + rr(-0.4, 0.4), h = rr(0.3, 0.5);
    LEAF.add(new THREE.ConeGeometry(0.025, h, 3), M(x, Y(x, z) + h * 0.48, z, rr(-0.3, 0.3), rnd() * 6, rr(-0.3, 0.3)), vary(i % 3 ? '#dccb92' : '#cdb488', 0.1), { sway: 0.2 }); }
  S.add(ball(1, 1), M(DRYG.x, Y(DRYG.x, DRYG.z) - 0.02, DRYG.z, 0, 0, 0, 1.1, 0.05, 1.0), vary('#8a6a46', 0.1), { round: true });
  { const y = Y(BUSH.x, BUSH.z);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, l = rr(0.9, 1.3); S.add(cyl(0.01, 0.02, l, 4), M(BUSH.x + Math.cos(a) * 0.12, y + l * 0.46, BUSH.z + Math.sin(a) * 0.12, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3), vary('#5a4434', 0.1));
      LEAF.add(ball(rr(0.22, 0.32), 1), M(BUSH.x + Math.cos(a) * 0.42, y + l * 0.92, BUSH.z + Math.sin(a) * 0.42, 0, 0, 0, 1, 0.75, 1), vary('#6f8a46', 0.14), { round: true, sway: 0.4 }); }
    A.bnest = add(b => { b.add(cyl(0.11, 0.07, 0.07, 9, true), M(0, 0, 0), vary('#9a8458', 0.1), { round: true }); b.add(cyl(0.085, 0.085, 0.01, 9), M(0, 0.02, 0), vary('#ece2cc', 0.05)); }, BUSH.x + 0.05, 0.95, BUSH.z - 0.05); }

  /* ---- the hedge of dead brush across the trail at the edge of the meadow, the gate in it, the twine on its post */
  { const brush = vary('#6a5442', 0.16), dead = vary('#7a6248', 0.14);
    for (const [x0, x1] of HEDGE) for (let x = x0; x < x1; x += 0.22) { const sag = Math.abs(x - SAG.x) < 0.7, h = sag ? rr(0.35, 0.5) : rr(0.75, 1.05), z = MG.z + rr(-0.25, 0.25), y = Y(x, z);
      S.add(cyl(0.012, 0.03, h * 1.5, 4), M(x, y + h * 0.45, z, rr(-0.9, 0.9), rnd() * 6, rr(-0.9, 0.9)), brush);
      if (rnd() < 0.5) S.add(ball(1, 1), M(x, y + h * rr(0.5, 0.85), z, 0, rnd() * 6, 0, rr(0.16, 0.26), rr(0.1, 0.16), rr(0.16, 0.24)), dead, { round: true }); }
    for (const [x0, x1] of HEDGE) for (let x = x0 + 0.3; x < x1; x += 0.6) { const c = [x, MG.z, 0.42]; colliders.push(c); hedgeC.push(c); if (Math.abs(x - SAG.x) < 0.75) sagC.push(c); }
    const post = vary('#7c6650', 0.08);
    for (const px of [MG.x - 0.06, MG.x + MGW + 0.06]) { S.add(box(0.12, 1.3, 0.12), M(px, Y(px, MG.z) + 0.6, MG.z), post, { round: true }); colliders.push([px, MG.z, 0.2]); }
    for (let x = MG.x + 0.4; x < MG.x + MGW; x += 0.55) { const c = [x, MG.z, 0.42]; colliders.push(c); gateC.push(c); }
    const w = vary('#a0907a', 0.08);
    A.mg = add(b => { b.add(box(0.07, 0.95, 0.06), M(0.05, 0.55, 0), w, { round: true }); b.add(box(0.07, 0.95, 0.06), M(MGW - 0.1, 0.55, 0), w, { round: true });
      [0.3, 0.6, 0.9].forEach(h => b.add(box(MGW - 0.08, 0.07, 0.04), M(MGW / 2 - 0.02, h, 0.01), w, { round: true })); b.add(box(MGW + 0.1, 0.06, 0.035), M(MGW / 2 - 0.02, 0.6, -0.02, 0, 0, 0.46), w, { round: true });
      b.add(box(0.22, 0.045, 0.05), M(MGW - 0.02, 0.72, 0.04), vary('#5a4434', 0.06), { round: true }); }, MG.x, 0, MG.z);
    A.twine = add(b => { b.add(new THREE.TorusGeometry(0.085, 0.009, 4, 12), M(0, 0, 0, Math.PI / 2, 0, 0), vary('#d8c9a2', 0.05)); for (let i = 0; i < 3; i++) b.add(box(0.004, 0.05, 0.004), M(0.06 + i * 0.012, -0.03, 0.04, 0.4, 0, 0.3), vary('#efe6d4', 0.03)); },
      MG.x + MGW + 0.06, 1.12, MG.z); }

  /* ---- round the ring: a short path worn from one log to the flat stone, and a scrap of paper in the old ash */
  S.add(box(1.0, 0.01, 0.32), M(FX + 1.85, Y(FX + 1.85, FZ - 1.05) + 0.015, FZ - 1.05, 0, 0.05, 0), vary('#8a7a58', 0.08));
  S.add(box(0.07, 0.004, 0.05), M(ASH.x, Y(ASH.x, ASH.z) + 0.05, ASH.z, 0, 0.6, 0.1), vary('#d9cfb8', 0.06));

  /* ---- what the hands can carry */
  api.heldModel('the small stone', stoneFill(0.36), { pos: [0, 0.05, -0.04] });
  const grassFill = b => { for (let i = 0; i < 11; i++) b.add(cyl(0.0035, 0.0035, rr(0.13, 0.2), 4), M(rr(-0.02, 0.02), 0.05, rr(-0.02, 0.02), rr(1.2, 1.9), rnd() * 6, 0), vary('#d8c48a', 0.12)); };
  api.heldModel('the dry grass', grassFill, { pos: [-0.01, 0.03, -0.04], ink: false });
  api.heldModel('the painted pebble', b => b.add(ball(1, 1), M(0, 0, 0, 0, 0, 0, 0.05, 0.03, 0.045), vary('#c9742e', 0.05), { round: true }), { pos: [0, 0.03, -0.04] });
  api.heldModel('the old nest', b => { b.add(cyl(0.075, 0.05, 0.05, 9, true), M(0, 0.03, 0), vary('#9a8458', 0.1), { round: true }); b.add(cyl(0.058, 0.058, 0.008, 9), M(0, 0.045, 0), vary('#ece2cc', 0.05)); }, { pos: [0, 0.03, -0.04], ink: false });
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
  /* the cairn's top: the flat stone, or the painted pebble, or (from a debug start) the stone */
  const flatTop = !!f.a_flatTop || (!!f.cairnFixed && !f.a_pebTop), pebTop = !!f.a_pebTop;
  A.stone.visible = flatTop || !f.stoneUp;
  if (flatTop) { A.stone.position.set(KID.x, A.top, KID.z); A.stone.scale.setScalar(0.72); } else { A.stone.position.set(STONE.x, Y(STONE.x, STONE.z) + 0.04, STONE.z); A.stone.scale.setScalar(1); }
  A.peb.visible = pebTop || !f.a_pebUp; if (pebTop) A.peb.position.set(KID.x, A.top + 0.02, KID.z); else A.peb.position.set(PEB.x, Y(PEB.x, PEB.z) + 0.035, PEB.z);
  /* the hollow: the branch rolled away, or the leaves dug through */
  if (!anim.bough) placeBough(f.a_bough ? 1 : 0);
  if (!anim.drift) A.drift.scale.set(f.a_dug ? 1.3 : 1, f.a_dug ? 0.35 : 1, f.a_dug ? 1.3 : 1);
  A.bnest.visible = !f.a_oldNest;
  /* the gate in the hedge: shut and tied, or open (it is passable from the meadow on, whatever a debug start says) */
  const gOpen = !!f.a_gateOpen || !!f.pit; if (!anim.mg) A.mg.rotation.y = gOpen ? 1.45 : 0;
  A.twine.visible = !f.a_twineOff && !gOpen; gateC.forEach(c => { c[2] = gOpen ? 0 : 0.42; }); sagC.forEach(c => { c[2] = f.a_over || gOpen ? 0 : 0.42; });
  A.nest.visible = !!f.laidT && !f.dawn; A.twigsL.visible = !!f.laidW && !f.dawn; A.woodL.visible = !!f.laidS && !f.dawn;
  A.kitSpot.visible = !!f.kit; if (!anim.flat) { A.flat.position.x = FLAT.x + (f.kit ? 0.5 : 0); A.flat.rotation.z = f.kit ? 0.5 : 0; }
  A.boots.visible = !!f.bootsOff && (!f.booted); P.bare = !!f.barefoot;
  if (!anim.gate) A.gate.rotation.y = -Math.PI / 2 - (f.latched ? 0 : 1.15);
  A.twig.visible = true; A.shafts.visible = !f.pit;
  A.ash.visible = !!f.dawn && !!f.out_;
  for (const k in WD) { const u = WD[k].userData; WD[k].visible = !!f.lit && !f.night && (!f['a_' + k] || !!u.fly); }
}

/* the loud mind of chapter one (core/mind.js): short, real, afraid. They come when I am idle, and they move with the
   day: loud in the woods, thinner while the hands work, nearly gone by the fire, back with the dark, light by morning */
const woke = f => !f.out, ridge = f => !!f.out && !f.pit, laying = f => !!f.pit && !f.lit, warm = f => !!f.lit && !f.night, dark = f => !!f.night && !f.dawn;
/* the long silences of the chapter: the deer trail into the dusk, and the valley filling with blue while the new fire
   burns. Nothing is written and the loud mind keeps still; the light, the wind and the fire carry it. (By the fire at
   night, before the fox, the mind may still speak: that is the fearful part, and the heart is heard under it.) */
const SILENT = ['trail2', 'dusk'], SOLVED = ['a_out', 'cairnFixed', 'nest', 'twig', 'a_gateOpen', 'laidS', 'kit', 'lit'];
const MIND = [
  { s: 'What if no one is left.', when: woke }, { s: 'Did I do something.', when: woke }, { s: 'My name is right there. I cannot reach it.', when: woke },
  { s: 'That sound, before I woke. What was it.', when: woke }, { s: 'This is not safe.', when: f => woke(f) && !f.a_out }, { s: 'Is anyone looking for me.', when: f => woke(f) || (ridge(f) && !f.cairnFixed) },
  { s: 'No roofs. No smoke. Where did everyone go.', when: f => ridge(f) && !f.cairnFixed }, { s: 'Someone lived here. Where did they go.', when: f => ridge(f) && !!f.cairnFixed && !f.twig },
  { s: 'If I stop walking, I will have to think.', when: f => ridge(f) && !f.nest }, { s: 'What if it comes back.', when: f => (ridge(f) && !f.twig) || dark(f) },
  { s: 'Latched twice. Against what.', when: f => ridge(f) && !!f.a_gateOpen },
  { s: 'Not dark yet. Not yet.', when: laying }, { s: 'What if my hands cannot do this.', when: f => laying(f) && !f.kit }, { s: 'One word on a jar, in two hands. One taught the other.', when: f => laying(f) && !!f.kit },
  { s: 'Warm.', when: warm },
  { s: 'What is out there, past the light.', when: dark }, { s: 'The dark is so big. The fire is so small.', when: dark },
  { s: 'If I sleep, will I still be here.', when: dark }, { s: 'What if the fire goes out, and my hands forget.', when: dark },
  { s: 'Still here.', when: f => !!f.dawn }, { s: 'The ringing has stopped. I did not notice when.', when: f => !!f.dawn },
  { s: 'Goats. Then somebody keeps them.', when: f => !!f.dawn && !!f.bells }
];
/* take it outside (the fire path's card, index.html): offered once at the quiet end, and put away with a tap */
function showCard() {
  const c = $('outside'); if (!c) return goStep(G.si + 1);
  c.style.display = 'flex'; void c.offsetWidth; c.classList.add('on'); G.card = true;
}
function hideCard() {
  const c = $('outside'); if (!G.card) return; G.card = false; c.classList.remove('on'); setTimeout(() => { c.style.display = 'none'; }, RM ? 200 : 900);
  G.doing = false; goStep(G.si + 1);
}
if (!HOME) { const c = $('outside'); if (c) { $('outback').textContent = 'Back to my fire'; $('outback').onclick = e => { e.stopPropagation(); hideCard(); }; c.onclick = e => { if (e.target === c) hideCard(); }; } }

const QN = { gate: 'Who latched it the first time?', before: 'What happened, before the woods?', hand: 'Who cut the open hand into the tree?', cairn: 'Who stacked the little cairn, and where are they now?', hands: 'Is this what hands are for?', hearth: 'Who sat round this fire, and when?', whose: 'Whose fire is that, down the ridge?',
  moss: 'Why does moss keep to one side of a trunk?', flag: 'What combs a tree to one side?', rub: 'What rubs the bark off a young tree, and why at that height?' };
const westP = c => [c.position.x - 160, c.position.y + 24, c.position.z - 36];
const foxTo = ph => { if (foxT) { foxT.ph = ph; foxT.t = 0; } };

region('a_woods', {
  chapter: 1, title: 'The woods and the ridge', zone: 'a', founders: [],
  canon: ['up', 'a_out', 'hand', 'out', 'stoneUp', 'a_flatTop', 'cairnFixed', 'a_dryGrass', 'wet', 'nest', 'rock', 'a_snap', 'twig', 'a_latchUp', 'a_twineOff', 'a_gateOpen', 'pit', 'laidT', 'laidW', 'laidS', 'kit', 'gust', 'lit', 'a_apple', 'night', 'banked', 'bread', 'heart', 'bootsOff', 'sleptFire', 'dawn', 'sharp', 'barefoot', 'bells', 'relit'],
  start: { place: 'out', x: WAKE.x, z: WAKE.z, yaw: Math.atan2(BOUGH.x - WAKE.x, BOUGH.z - WAKE.z) + Math.PI },
  sounds: ['loop_wind_1', 'loop_crickets_1', 'loop_fire_1', 'loop_creek_1', 'step_grass_1', 'step_grass_2', 'step_grass_3', 'step_grass_4', 'step_dirt_1', 'step_dirt_2', 'step_dirt_3', 'step_dirt_4', 'step_dirt_5',
    'step_stone_1', 'step_stone_2', 'step_stone_3', 'fire_catch_1', 'cloth_1', 'arc_page', 'wood_knock_1', 'arc_stone_1', 'arc_stone_2', 'blow_1', 'mud_1', 'crumble_1', 'latch_1', 'creak_2',
    'bird_blackbird_1', 'bird_blackbird_2', 'bird_robin_1', 'bird_robin_2', 'bird_small_1', 'bird_small_2', 'bird_small_3', 'goat_1', 'goat_2', 'goat_3', 'goat_5'],
  signs: {
    w_dry: { glyph: 'rain', note: 'rain comes in on the wind. under roots and low boughs, on the lee side, it stays dry' },
    w_tracks: { glyph: 'tracks', note: 'two toes, deepest at the tip: a deer, walking. it goes where the going is easy', at: () => [TRACKS.x, Y(TRACKS.x, TRACKS.z) + 0.55, TRACKS.z], when: f => f.nest },
    w_twig: { glyph: 'twig', note: 'a twig snapped, pale and wet at the break: something passed, not long ago', at: () => [TWIG.x - 0.4, Y(TWIG.x, TWIG.z) + 1.15, TWIG.z], when: f => f.rock },
    w_wind: { glyph: 'wind', note: 'grass leans away from the wind: kneel with your back to it', at: () => [TUFT.x, Y(TUFT.x, TUFT.z) + 1.5, TUFT.z], when: f => f.gust },
    w_dusk: { glyph: 'dusk', note: 'night rises out of the valleys: high ground holds the light longest', at: westP, far: true, when: f => f.lit },
    w_smoke: { glyph: 'smoke', note: 'smoke shows the wind: sit where it is not going', at: () => [FX + WIND[0] * 1.3, Y(FX, FZ) + 2.5, FZ + WIND[1] * 1.3], when: f => f.night && !f.dawn },
    w_woods: { glyph: 'smoke', note: 'rotten wood sulks and smokes, pine flares and is gone, dense dry wood holds. dry wood rings when it is knocked' },
    w_still: { glyph: 'eye', note: 'sit still, and the woods stop treating you as a stranger' },
    w_water: { glyph: 'water', note: 'a hush under the birdsong: water running, downhill' },
    w_lichen: { glyph: 'lichen', note: 'lichen grows thickest on the side the weather comes from', at: () => [LICHEN.x - 0.3, Y(LICHEN.x, LICHEN.z) + 1.9, LICHEN.z], when: f => f.sharp },
    w_ground: { glyph: 'foot', note: 'packed earth keeps yesterday\'s sun: a trail is warm under bare feet', at: () => [WARM.x, Y(WARM.x, WARM.z) + 0.6, WARM.z], when: f => f.barefoot }
  },
  questions: QN,
  build, sync,
  things: {
    gap: { p: GAP, r: 2, quiet: 1 },
    /* ---- the first puzzle, in the hollow: two ways out, and one way that is not */
    a_bough: { p: [BOUGH.x, 0.55, BOUGH.z], stand: [WAKE.x, WAKE.z], r: 0.7, puff: 'dust', mat: 'leaf', way: 'light', label: 'The light, through the dead leaves.', show: f => !f.a_out && !f.out, wob: () => A.bough,
      use: { set: 'a_bough', sfx: [['crumble_1', 0.2, 0.8], ['cloth_1', 0.2, 0.7, 0.2]], do: () => { anim.bough = 0.001; }, say: "I push at the dead branch. It is all dry leaves and no weight. It rolls away down the slope." } },
    a_drift: { p: [DRIFT.x, 0.35, DRIFT.z], stand: [WAKE.x, WAKE.z], r: 0.7, puff: 'dust', mat: 'leaf', way: 'sound', label: 'The bird, past the leaves.', show: f => !f.a_out && !f.out, wob: () => A.drift,
      use: { set: 'a_dug', sfx: [['crumble_1', 0.2, 1.1], ['crumble_1', 0.16, 0.9, 0.35]], do: () => { anim.drift = 0.001; }, say: "I dig toward the bird with both hands. The leaves are loose and dry. Then air on my fingers." } },
    a_roof: { p: [WAKE.x - 0.2, 1.25, WAKE.z + 0.35], stand: [WAKE.x, WAKE.z], r: 0.6, puff: 'dust', mat: 'clay', way: 'no', show: f => !f.a_out && !f.out,
      use: { sfx: [['crumble_1', 0.14, 0.7]], say: ["I push up. Cold earth sifts into my collar. Roots hold it.", "{note:not that way}"] } },
    /* ---- the cairn: the fallen flat stone, the painted pebble, a round stone */
    a_top: { p: [KID.x, 0.55, KID.z], stand: 1.0, r: 0.5, puff: 'pale', mat: 'stone', show: f => !!f.out && !f.cairnFixed, label: 'The top of the cairn.',
      use: (f, api) => api.has('the small stone') ? { take: 'the small stone', set: 'a_flatTop', sfx: [['arc_stone_2', 0.2, 1.1]] }
        : api.has('the painted pebble') ? { take: 'the painted pebble', set: 'a_pebTop', sfx: [['arc_stone_2', 0.16, 1.5]] }
        : { say: "Small stones, stacked by small hands, flat ones low and small ones high. The top one is missing." } },
    a_peb: { p: [PEB.x, 0.05, PEB.z], stand: 0.8, r: 0.35, puff: 'pale', mat: 'stone', way: 'pebble', label: 'The painted pebble.', show: f => !!f.out && !f.a_pebUp && !f.cairnFixed,
      use: { give: 'the painted pebble', set: 'a_pebUp', sfx: [['arc_stone_1', 0.12, 1.6]], say: "A pebble painted orange, by a small careful hand. Left like a gift." } },
    a_round: { p: [ROUND.x, 0.08, ROUND.z], stand: 0.8, r: 0.35, puff: 'pale', mat: 'stone', way: 'no', show: f => !!f.out && !f.cairnFixed,
      use: { sfx: [['arc_stone_1', 0.1, 1.2]], say: "Round as an egg. It would roll off anything." } },
    carve: { p: [CARVE.x, 1.3, CARVE.z + 0.36], stand: [CARVE.x + 0.1, CARVE.z + 1.5], r: 0.7, puff: 'pale',
      look: f => f.hand ? { say: "The open hand. The cut is older than I can guess. Moss has started in the thumb." } : null },
    shroom: { p: [-5.2, 0.12, 42.6], stand: 1.1, r: 0.8, flat: 1, puff: 'pale', look: { say: "Pale mushrooms in the leaf litter, a ring of them, perfect. I do not know them. I leave them where they are." } },
    stone: { p: [STONE.x, 0.08, STONE.z], stand: 0.8, r: 0.6, way: 'flat', label: 'The fallen stone.', show: f => !f.stoneUp && !f.cairnFixed,
      use: { give: 'the small stone', set: 'stoneUp', sfx: [['arc_stone_1', 0.16, 1.3]], say: "Flat, and warm on the side the sun had. Cold on the side the ground had." } },
    cairn: { p: [KID.x, 0.3, KID.z], stand: 1.0, r: 0.85, puff: 'pale', show: f => !f.out || !!f.cairnFixed,
      look: f => f.cairnFixed ? { sfx: [['arc_stone_2', 0.08, 1.4]], say: "Small stones, stacked by small hands. By its foot, one pebble painted orange, left like a gift." } : null },
    /* ---- something dry: the wet grass that is not, the pine's lee, last year's nest */
    gtuft: { p: [GTUFT.x, 0.4, GTUFT.z], stand: 0.95, r: 0.9, puff: 'petal', way: 'no', show: f => !!f.cairnFixed && !f.nest,
      use: { sfx: [['cloth_1', 0.2, 1.1]], say: ["Long grass by the trail, beaded with rain. It bends instead of snapping.", "{note:wet. it would only smoke}"] } },
    a_under: { p: [DRYG.x, 0.15, DRYG.z], stand: 1.0, r: 0.75, flat: 1, puff: 'petal', mat: 'leaf', way: 'dry', label: "Under the pine's low boughs.", show: f => !!f.cairnFixed && !f.nest && !f.a_dryGrass && !f.a_oldNest,
      use: { give: 'the dry grass', set: 'a_dryGrass', sfx: [['cloth_1', 0.3]], say: "In the lee of the pine the ground is dry, and so is last year's grass. It snaps instead of bending." } },
    a_bnest: { p: [BUSH.x + 0.05, 0.95, BUSH.z - 0.05], stand: 0.9, r: 0.4, puff: 'petal', mat: 'leaf', way: 'nest', label: 'The fork of the bush.', show: f => !!f.cairnFixed && !f.nest && !f.a_oldNest && !f.a_dryGrass,
      use: { give: 'the old nest', set: 'a_oldNest', sfx: [['cloth_1', 0.24, 1.2]], say: ["In the fork of the bush, last year's nest. Grass and moss and down, woven tight, dry as paper.", "{note:somebody already did the hardest part}"] } },
    cattail: { p: [SEEP.x - 0.1, 0.9, SEEP.z], stand: [SEEP.x + 1.5, SEEP.z + 0.2], r: 1.2, puff: 'pale' },
    tracks: { p: [TRACKS.x, 0.05, TRACKS.z], stand: [TRACKS.x + 0.5, TRACKS.z + 1.1], r: 0.95, flat: 1 },
    rock: { p: [ROCK.x, 0.1, ROCK.z], r: 1.4, flat: 1, quiet: 1 },
    a_rockT: { p: [ROCK.x - 0.3, 0.1, ROCK.z + 0.3], stand: 1.0, r: 0.9, flat: 1, mat: 'stone', way: 'no', show: f => !!f.rock && !f.twig, use: { say: "Bare rock. It keeps nothing." } },
    twig: { p: [TWIG.x - 0.4, 0.6, TWIG.z + 0.1], stand: [TWIG.x - 1.1, TWIG.z + 1.0], r: 0.8, puff: 'petal', way: 'twig', label: 'The bush past the rock.', show: f => !!f.rock && !f.twig && !f.a_snap,
      use: { set: 'a_snap', sign: 'w_twig', sfx: [['wood_knock_1', 0.1, 2.2]], say: "Past the rock, a twig snapped at the height of my knee. The break is pale, and still wet inside." } },
    a_bent: { p: [BENT.x, 0.08, BENT.z], stand: 1.0, r: 0.8, flat: 1, puff: 'petal', way: 'bent', label: 'The grass past the rock.', show: f => !!f.rock && !f.twig && !f.a_bent,
      use: { set: 'a_bent', say: "Past the rock the grass lies down in a line, all one way, and is still getting up." } },
    /* ---- the gate latched twice: the latch, the twine, the low place in the hedge; and the gate itself, which only gives */
    a_latch: { p: [MG.x + MGW - 0.05, 0.72, MG.z], stand: [MG.x + MGW - 0.4, MG.z + 1.1], r: 0.3, mat: 'wood', way: 'latch', label: 'The latch.', show: f => !!f.twig && !f.a_latchUp && !f.a_gateOpen && !f.pit,
      use: { set: 'a_latchUp', sfx: [['latch_1', 0.3, 1.1]], say: ["I lift the latch. The gate gives a finger's width, and stops.", "{note:something else holds it}"] } },
    a_twine: { p: [MG.x + MGW + 0.06, 1.12, MG.z], stand: [MG.x + MGW - 0.2, MG.z + 1.1], r: 0.25, mat: 'cloth', way: 'latch', label: 'The loop on the post.', show: f => !!f.twig && !f.a_twineOff && !f.a_gateOpen && !f.pit,
      use: { set: 'a_twineOff', sfx: [['cloth_1', 0.2, 1.3]], say: ["A loop of twine over the post, holding the gate to it. I lift it off.", "Pale hairs caught in the twist. Coarse. Not a deer's."] } },
    a_sag: { p: [SAG.x, 0.4, SAG.z], stand: [SAG.x, SAG.z + 0.9], r: 0.6, puff: 'dust', mat: 'wood', way: 'over', label: 'Where the hedge sags.', show: f => !!f.twig && !f.a_over && !f.a_gateOpen && !f.pit,
      use: { set: 'a_over', sfx: [['wood_knock_1', 0.14, 1.8], ['crumble_1', 0.14, 1, 0.3]], do: api => { sagC.forEach(c => { c[2] = 0; }); api.goTo(SAG.x, SAG.z - 1.2); }, say: "Where the hedge sags I climb over. It cracks under me, and holds." } },
    a_mg: { p: [MG.x + MGW * 0.45, 0.6, MG.z], stand: [MG.x + MGW * 0.45, MG.z + 1.1], r: 0.55, mat: 'wood', way: 'no', wob: () => A.mg, show: f => !!f.twig && !f.a_gateOpen && !f.pit,
      use: { sfx: [['wood_knock_1', 0.1, 0.9]], say: "I push the gate. It is shut, and it means it." } },
    ring: { p: [FX, 0.08, FZ], stand: 2.1, r: 2.2, flat: 1 },
    rmark: { p: [FX + Math.cos(RMARK.a) * 0.8, 0.24, FZ + Math.sin(RMARK.a) * 0.8], stand: [FX + Math.cos(RMARK.a) * 2.2, FZ + Math.sin(RMARK.a) * 2.2], r: 0.5, puff: 'spark', show: f => !!f.kit || !f.laidS,
      look: { sfx: [['wood_knock_1', 0.08, 0.5]], do: api => api.swell(0.05, 6), say: "One stone of the ring has the open hand scratched into it, worn nearly smooth by heat. The same hand as the tree." } },
    /* ---- dry wood after rain: the dead tree still standing, the dead low twigs under the pines; not the wood on the ground */
    deadfall: { p: [DEADFALL.x, 0.2, DEADFALL.z], stand: 1.0, r: 1.0, puff: 'dust', way: 'no', show: f => !!f.laidT && !f.laidS,
      use: { sfx: [['wood_knock_1', 0.12, 0.5]], say: ["Wood on the ground, dark with rain. It bends. Knocked, it thuds.", "{note:the ground keeps it wet}"] } },
    snag: { p: [SNAG.x, 1.3, SNAG.z], stand: 1.0, r: 1.0, puff: 'dust', way: 'snag', label: 'The dead tree, still standing.', show: f => !!f.laidT && !f.laidS && !f.a_snagW && !f.a_lowW,
      use: { give: 'the dry wood', set: 'a_snagW', sfx: [['wood_knock_1', 0.3], ['wood_knock_1', 0.22, 1.2, 0.35]], say: "A dead tree, still standing, grey and barkless. The rain ran off it. Its twigs snap with a crack." } },
    a_lows: { p: [PINES.x - 0.6, 0.9, PINES.z + 0.4], stand: [PINES.x - 1.6, PINES.z + 0.6], r: 0.7, puff: 'dust', mat: 'wood', way: 'low', label: 'The low twigs under the pines.', show: f => !!f.laidT && !f.laidS && !f.a_snagW && !f.a_lowW,
      use: { give: 'the dry wood', set: 'a_lowW', sfx: [['wood_knock_1', 0.24, 1.4], ['wood_knock_1', 0.2, 1.6, 0.3]], say: "Under the pines the lowest branches are dead and bare. They snap off clean, dry as bone." } },
    /* ---- the hidden drill: the hand on a ring stone points, the grass is worn from a log; the old ash holds only a scrap */
    a_rhand: { p: [FX + Math.cos(RMARK.a) * 0.8, 0.24, FZ + Math.sin(RMARK.a) * 0.8], stand: [FX + Math.cos(RMARK.a) * 2.2, FZ + Math.sin(RMARK.a) * 2.2], r: 0.5, puff: 'spark', mat: 'stone', way: 'hand', label: 'The ring stone with a mark.', show: f => !!f.laidS && !f.kit && !f.a_sawHand,
      use: { set: 'a_sawHand', sfx: [['wood_knock_1', 0.08, 0.5]], do: api => api.swell(0.05, 5), say: "One stone of the ring has the open hand scratched into it, worn nearly smooth by heat. Its fingers point out of the ring, at one flat stone." } },
    a_worn: { p: [FX + 1.9, 0.05, FZ - 1.05], stand: [FX + 2.0, FZ - 2.0], r: 0.55, flat: 1, puff: 'petal', way: 'path', label: 'The worn grass by the logs.', show: f => !!f.laidS && !f.kit && !f.a_sawPath,
      use: { set: 'a_sawPath', say: "From one log to one flat stone, the grass is worn thin. Somebody reached there often from their seat." } },
    flat: { p: [FLAT.x, 0.1, FLAT.z], stand: [FLAT.x + 0.75, FLAT.z - 0.75], r: 0.75, flat: 1, mat: 'stone', label: 'The flat stone.', show: f => !!f.laidS && !f.kit,
      use: { give: ['the spindle', 'the hearth board'], set: 'kit', sfx: [['arc_stone_1', 0.2, 0.8], ['arc_page', 0.14, 0.8, 0.7]], do: () => { anim.flat = 0.001; },
        say: ["Under it, dry, wrapped in oiled cloth: a straight stalk, a small board with a black notch burned into its edge, and a little jar.", "On the jar's lid one word, DRY, in a neat hand. Under it the same word again, bigger, in a child's letters.", "{note:left for whoever came next. that is me, now}"] } },
    a_ash: { p: [ASH.x, 0.06, ASH.z], stand: 1.6, r: 0.35, flat: 1, puff: 'ash', mat: 'cloth', way: 'no', show: f => !!f.laidS && !f.kit,
      use: f => f.a_note ? { say: "Only ash, packed by the rain." } : { set: 'a_note', sfx: [['arc_page', 0.12, 1.1]], say: ["In the old ash at the edge of the ring, a scrap of paper burnt to a curl. One line is left, in pencil:", { l: "Don't let the heat leave until it's given you everything it has." }] } },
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
    stream: { far: 1, r: 3, p: () => STREAM },
    goatsFar: { far: 1, r: 3, p: () => [PEN.x - 0.4, Y(PEN.x, PEN.z + 11) + 0.8, PEN.z + 11.5] },
    smokeFar: { far: 1, r: 3, p: () => [PEN.x + 3.4, Y(PEN.x + 3.4, PEN.z - 2.4) + 6, PEN.z - 2.4] },
    /* the three woods (regions/p_fire.js): each burns its own way */
    a_punky: { p: [WOOD.punky.x, 0.1, WOOD.punky.z], stand: backOf(WOOD.punky), r: 0.5, puff: 'dust', way: 'punky', label: 'The grey, crumbly piece.', show: f => !!f.lit && !f.night && !f.a_punky,
      use: { set: 'a_punky', do: api => burn('punky', api), say: ["It is light in my hand, and soft. My thumb sinks into it. Rotten through.",
        "On the fire it hisses and sulks. White smoke rolls up into my eyes, and the flames shrink down under it.", "{note:it was full of water. the fire spends itself drying it out}"] } },
    a_pine: { p: [WOOD.pine.x, 0.1, WOOD.pine.z], stand: backOf(WOOD.pine), r: 0.5, puff: 'petal', way: 'pine', label: 'The pale split pine.', show: f => !!f.lit && !f.night && !f.a_pine,
      use: { set: 'a_pine', do: api => burn('pine', api), say: ["Pale pine, split, sticky where the pitch beads out. It smells like a whole forest.",
        "It goes up all at once, bright and loud, spitting sparks. For a moment it is a big fire.", "Then it is a small one again. The pine is nearly gone already."] } },
    a_apple: { p: [WOOD.apple.x, 0.1, WOOD.apple.z], stand: backOf(WOOD.apple), r: 0.5, puff: 'dust', way: 'apple', label: 'The heavy dark round.', show: f => !!f.lit && !f.night && !f.a_apple,
      use: { set: 'a_apple', do: api => burn('apple', api), say: ["Old apple wood, heavy for its size. I knock it on a stone and it rings like a bell. Dry right through.",
        "It takes its time to catch. Then it just burns, low and steady, and keeps on burning."] } }
  },
  spots: [
    { id: 'birds', at: [pathX(9), 9], r: 3, when: f => f.nest && !f.pit, do: api => { for (let i = 0; i < 3; i++) api.sfxAt('bird_small_' + (1 + i), [pathX(9) + 4 + i, Y(pathX(9), 9) + 3, 7 - i * 2], 0.7, 1 + i * 0.1, i * 0.25, { ref: 6 }); } },
    { id: 'down', at: [pathX(-31), -31], r: 4, when: f => f.bells, say: "The trail tips downhill toward the bells. I stop. Not yet." }
  ],
  steps: [
    /* ---- waking: dark, close, muffled, under the roots of a fallen tree. Getting out is the first puzzle. Nothing says
       how: light leaks in at the front, a bird keeps calling past the leaves at the side, and the mind has one thought */
    { id: 'lying', auto: 2.5, wait: 1, need: ['find a way out', 'the air in here moves. it is coming from somewhere'], ask: 'before',
      enter: api => { api.eyesShut(); setTimeout(() => api.wakeEyes(9), 500); api.memory(0.34, 5, 1.2); G.lying = true;
        api.write(["Dark. Leaves on my face. A weight on me, light, and all over.", "Far off, something very large is finishing. I feel it in my teeth more than I hear it."]); },
      do: api => { api.rise(); if (!api.f('out')) api.sit(WAKE.x, WAKE.z, BOUGH.x, BOUGH.z, false); else G.levelT = 3; api.set('up'); api.sfx('cloth_1', 0.2, 0.7); api.sfx('crumble_1', 0.12, 0.9, 0.2); },
      say: ["I sit up into roots. Earth over me, close.", "I do not know what happened. I do not know my name."] },
    { id: 'wake', label: '', if: f => !f.out && !f.a_out, solve: { light: f => f.a_bough, sound: f => f.a_dug },
      hint: { after: 9, light: 'a_bough', sound: 'a_drift' }, clue: "{note:where does the light get in? where is the bird?}", answer: "The light, through the dead leaves in front. Or the bird, past the drift at my side.",
      done: f => ({ set: 'a_out', sign: 'w_dry', do: api => { G.birdAt = 0; G.levelT = 3; api.swell(0.05, 4, 1); for (let i = 0; i < 3; i++) api.sfxAt('bird_small_' + (1 + i), [WAKE.x - 2 + i * 2, Y(WAKE.x, WAKE.z) + 3, WAKE.z - 4], 0.7, 1 + i * 0.1, 0.3 + i * 0.25, { ref: 6 }); },
        say: ["The whole wood comes in at once: light, birds, wind in the tops.", "I slept under the roots of a fallen tree. It rained. They kept me dry."] }) },
    { id: 'look', t: 'gap', look: 0.42, label: '', need: ['find out where I am', 'I do not know these woods, or how I came to be in them'], teach: { touch: 'Drag to look around.', mouse: 'Move the mouse to look around.' },
      say: "There. Between the trunks, a brighter place, where the trees stop." },
    /* ---- walk, and touch. The one curiosity of this chapter: my palm fits the carved hand */
    { id: 'walk', t: 'carve', near: 2.6, label: 'Walk to where the trees thin.', teach: { touch: 'Tap the ground to walk.', mouse: 'W A S D to walk, or click the ground.' }, why: 'there is more sky that way' },
    { id: 'carve', t: 'carve', label: 'Touch the mark.', teach: 'Tap the glowing mark.', sfx: [['wood_knock_1', 0.07, 0.6]], set: 'hand', ask: 'hand', do: api => api.swell(0.05, 6),
      say: ["I lay my palm on it. It fits, finger for finger.", "{note:plenty of hands are this size} I take mine back."] },
    /* ---- the edge of the trees, and a child's cairn with its top stone fallen: which stone stays where it is put? */
    { id: 'edge', t: 'cairn', near: 5.5, label: 'Go on, to the edge of the trees.', set: 'out', mood: ['ridge', 7], wait: 1,
      say: ["No roofs. No smoke. No road. Everything shines with rain.", "On the wind, for one breath, something burnt. Not wood."] },
    { id: 'cairn', label: '', need: ['put the top stone back', 'someone small stacked this, and it mattered to them'], solve: { flat: f => f.a_flatTop, pebble: f => f.a_pebTop },
      hint: { after: 10, flat: 'stone', top: 'a_top' }, clue: "{note:which of these would stay where it is put?}", answer: "Flat ones low, small ones high.",
      done: f => ({ set: 'cairnFixed', ask: 'cairn', do: api => { [['the small stone', STONE, 'stoneUp'], ['the painted pebble', PEB, 'a_pebUp']].forEach(([n, p, k]) => { if (api.has(n)) { api.drop(n, { at: [p.x, Y(p.x, p.z) + 0.05, p.z], gone: true }); api.S.f[k] = 0; } }); api.sync(); },
        say: [f.a_pebTop ? "The orange pebble on top. It is not how stones go. It is how someone small would have it." : "It sits, and it does not rock.", "Someone small built this. There is nobody here to show it to."] }) },
    /* ---- after the rain, something dry: the long grass is wet. The dry is in the lee of a pine, or in last year's nest */
    { id: 'tinder', label: '', need: ['find something dry enough to catch', 'the sun is past the top of the sky. up here the night will be cold'], solve: { dry: f => f.a_dryGrass, nest: f => f.a_oldNest },
      hint: { after: 12, dry: 'a_under', nest: 'a_bnest' }, clue: "{note:where was I dry, when I woke?}", answer: "Under a pine's low boughs. Or somewhere a bird kept dry." },
    { id: 'fluff', t: 'cattail', why: 'it wants a soft heart, something that takes a spark', label: 'Take the cattail fluff.', sfx: [['mud_1', 0.4], ['cloth_1', 0.24, 1.2, 0.5]], give: 'the cattail fluff', set: 'wet',
      say: ["The mud takes my boots to the ankle. Cold water comes in over the tops. The fluff in the heads is dry."] },
    { id: 'fold', hands: 1, label: 'Put the two together.', teach: 'Tap your hands to put them together.', sfx: [['cloth_1', 0.3, 0.9]], take: ['the dry grass', 'the old nest', 'the cattail fluff'], set: 'nest', ask: 'hands',
      say: ["I put it inside my shirt, against my skin, where the wet cannot get it."] },
    /* ---- read a sign in the land, then a puzzle: where did she go on, where stone keeps no prints? */
    { id: 'tracks', t: 'tracks', label: 'Look at the marks in the mud.', teach: 'The land leaves signs. Tap one to read it.', sign: 'w_tracks', need: ['follow the deer trail', 'a deer goes where the going is easy'], set: 'rock',
      say: ["In the mud by the seep, prints. Two toes, split like a heart, pressed deepest at the tip.", "A deer, walking. The prints go north along the ridge, and stop where the trail crosses bare rock."] },
    { id: 'twig', label: '', why: 'stone keeps no tracks. something else might', solve: { twig: f => f.a_snap, bent: f => f.a_bent },
      hint: { after: 10, twig: 'twig', bent: 'a_bent' }, clue: "{note:she went on. what did she touch on the way?}", answer: "A snapped twig past the rock. Grass still getting up.",
      done: { set: 'twig', do: () => { deerT = { ph: 'stand', t: 0 }; }, say: "She went this way, and not long ago." } },
    /* ---- a gate in a hedge of dead brush, latched twice: a latch, and a loop of twine over the post */
    { id: 'mgate', label: '', need: ['get through the hedge', 'her trail goes on into a meadow'], solve: { latch: f => f.a_latchUp && f.a_twineOff, over: f => f.a_over, round: (f, a) => a.P.z < MG.z - 1.0 && Math.abs(a.P.x - MG.x) < 9 },
      hint: { after: 10, latch: 'a_latch', twine: 'a_twine', over: 'a_sag' }, clue: "{note:a latch is not the only way to hold a gate shut}", answer: "The latch, and the loop over the post. Or over the hedge, where it sags.",
      done: f => ({ set: 'a_gateOpen', ask: 'gate', sfx: [['creak_2', 0.2, 1.1, 0.2]], do: () => { anim.mg = 0.001; },
        say: f.a_latchUp && f.a_twineOff ? "Latched, and then tied. Somebody here was cleverer than one latch. Or something was." : "From this side the loop lifts off with one finger. I swing the gate open, and leave it open." }) },
    /* ---- the meadow and the old fire pit: I am drawn to it */
    { id: 'trail2', t: 'ring', near: 5.2, why: 'a deer goes where the going is easy', label: 'Follow the deer trail.', set: 'pit', mood: ['dusk', 16], ask: 'hearth', give: 'the tinder nest', need: [NEED_FIRE, 'the light is going, and my feet are wet'],
      say: ["I do not decide to go to it. My feet do. Round it, six logs to sit on. Nobody on any of them."] },
    { id: 'layT', t: 'ring', label: 'Lay the nest in the ring.', sfx: [['cloth_1', 0.2, 0.8]], take: 'the tinder nest', set: 'laidT' },
    /* ---- dry wood, after rain: what never lay on the wet ground */
    { id: 'wood', label: '', need: ['find dry wood', 'everything on the ground is dark with rain'], solve: { snag: f => f.a_snagW, low: f => f.a_lowW },
      hint: { after: 10, snag: 'snag', low: 'a_lows' }, clue: "{note:what wood never lay on the wet ground?}", answer: "Wood that died standing. The dead twigs low under a pine." },
    { id: 'layS', t: 'ring', label: 'Lay the wood on.', sfx: [['wood_knock_1', 0.1, 1.6], ['wood_knock_1', 0.3, 0.85, 0.4]], take: 'the dry wood', set: ['laidW', 'laidS'], need: ['find a way to light it', 'no matches. my pockets are empty, or nearly'],
      say: ["It is a good fire. It is not a fire yet. I have nothing to light it with."] },
    /* ---- the hidden drill: where would the people who sat here keep it? Their hand on a ring stone points; their feet wore a path */
    { id: 'flat', label: '', why: 'somebody sat here often', solve: { hand: f => f.kit && f.a_sawHand, path: f => f.kit && f.a_sawPath, stone: f => f.kit },
      hint: { after: 12, hand: 'a_rhand', path: 'a_worn' }, clue: "{note:somebody sat here often. where did they keep what they lit it with?}", answer: "Somewhere dry, close to hand. The flat stone by the ring." },
    { id: 'drill1', t: 'ring', need: ['spin an ember', 'a stalk, a notched board, and my two palms'], label: 'Spin the stalk on the board.', set: 'gust', do: api => { G.gustT = 4; api.sfx('blow_1', 0.28, 1, 1.6); api.sfx('cloth_1', 0.12, 2.2); api.sfx('cloth_1', 0.12, 2.3, 0.3); api.sfx('cloth_1', 0.12, 2.4, 0.6); api.puff(FX - 1.6, Y(FX, FZ) + 0.2, FZ - 1.2, 'pale', 5); },
      say: ["It is clumsy. Then it is less clumsy. My palms burn.", "Smoke, a thread of it. Then a breath of wind comes in under my arm, and the thread is gone. {note:which way is the wind?}"] },
    /* a small puzzle, and two answers: the grass, or the combed pine (the one on the shoulder asked the question) */
    { id: 'wind', label: '', why: 'the wind took my smoke. something here must show which way it comes', solve: { grass: f => f.a_windGrass, tree: f => f.a_windTree },
      hint: { after: 6, a: 'tuft', b: 'a_flag2' }, clue: "{note:what does the wind lean on, all day, every day?}" },
    { id: 'drill2', t: 'ring', stand: UPWIND, why: 'grass leans away from the wind: kneel with your back to it', label: 'Spin it again, back to the wind.', sfx: [['cloth_1', 0.12, 2.2], ['cloth_1', 0.12, 2.3, 0.3], ['cloth_1', 0.12, 2.4, 0.6], ['blow_1', 0.2, 0.7, 1.4], ['fire_catch_1', 0.4, 1, 2.3]],
      take: ['the spindle', 'the hearth board'], set: 'lit', mood: ['ember', 9], wait: 1, do: () => { G.litAt = G.t + 2.2; },
      say: ["Smoke. Then, in the black dust, a coal no bigger than a lentil. I tip it into the nest and breathe on it, long and slow.", "Then it is fire.", () => { G.breathAt = G.t; }, "It breathes back. Once. Warm, on my face."] },
    /* ---- three woods, three fires (from the fire path, regions/p_fire.js): find the one that holds */
    { id: 'woods', label: '', need: ['feed the fire', 'three pieces of wood by the ring. they do not look alike'], solve: { apple: f => f.a_apple },
      enter: api => { G.lookAt = { p: [FX, Y(FX, FZ) + 0.3, FZ] }; api.write(["The fire wants something to eat. By the ring, three pieces of wood: grey and crumbly, pale and split, dark and heavy.", "{note:weigh each one in my hand. knock it on a stone. listen}"]); },
      hint: { after: 14, a: 'a_apple' }, clue: "{note:which one will still be burning when it is dark?}", answer: "The heavy one that rings.",
      done: f => ({ sign: 'w_woods', do: () => { G.lookAt = null; }, say: f.a_punky && f.a_pine ? "Three pieces, three fires. One sulked, one shouted, one stays." : "The heavy one holds. {note:the other two are still by the ring. I could try them}" }) },
    /* ---- dusk */
    { id: 'dusk', t: 'west', delay: 5, need: ['watch the night come', 'the sun is on the far ridge'], label: 'Watch the valley.', sign: 'w_dusk', set: 'night', mood: ['night', 22], wait: 1 },
    /* ---- a choice I will see in the morning: what the fire gets for the night */
    { id: 'night', why: 'the dark is coming up out of the valley', need: ['keep the fire tonight', 'the deadfall has more of all three woods'], page: { say: ["The dark has come right up to the stones. The fire will want feeding all night.", "What do I give it?"],
      choices: [
        ['The apple wood, slow', { set: 'banked', do: api => burn('nApple', api), say: ["I lay the heavy apple rounds on, close together. They take their time, and then they just burn.", "{note:when it is coals I will pull the ash over them like a blanket}"] }],
        ['All the pine, high and bright', { set: ['out_', 'pineNight'], do: api => burn('nPine', api), say: ["I heap on every piece of pine. It roars up taller than I am, and the dark goes back a long way.", "{note:it feels like courage}"] }],
        ['The punky wood, for smoke', { set: 'smoky', do: api => burn('nPunky', api), say: ["I lay the rotten wood on. The flames sink under it, and a thick white smoke rolls out over the meadow.", "{note:nothing will come near this}"] }]] } },
    /* ---- sit still, so things come to me */
    { id: 'sit', t: 'seat', need: ['sit down', 'my legs have stopped holding me'], label: 'Sit where the smoke is not going.', sign: 'w_smoke', wait: 1, set: 'bread',
      do: () => { sit(SEAT.x + WIND[0] * 0.1, SEAT.z + WIND[1] * 0.1, FX, FZ); G.warmHands = true; },
      say: ["In my coat pocket, deeper than I looked, a heel of bread in a cloth. I do not remember it. I eat half, slowly.",
        "I have not thought anything for a while."] },
    { id: 'still', resume: 'sit', still: 7, teach: 'Sit a while. When you are still, things come close.', wait: 1, sign: 'w_still', need: ['stay still', 'something is moving, out past the edge of the light'],
      do: api => { G.foxFar = !!api.f('smoky'); foxT = { ph: 'eyes', t: 0 }; api.swell(0.06, 9, 3); },
      say: f => f.smoky ? ["Two green sparks, low down, out past the smoke. My heart goes hard against my ribs.", "A fox. She sneezes, offended, and sits out there in the dark. She will come no closer."]
        : ["Two green sparks, low down, at the edge of the light. My heart goes hard against my ribs.", "A fox. She walks into the last of the firelight as if she had an appointment here, and sits."] },
    { id: 'fox', if: f => !f.smoky, resume: 'sit', why: 'she is watching me', page: { say: ["She looks at the fire. She looks at me. She is not afraid, and she is not tame."],
      choices: [
        ['Stay still', { set: 'foxStay', do: () => foxTo('lie'), say: ["I keep my hands where they are. She yawns, all teeth, and lies down with her chin on her paws.", "For a while there are two of us at this fire."] }],
        ['Hold out a hand', { set: 'foxHand', do: () => foxTo('sniff'), say: ["I hold out my hand, slowly, palm up. She stretches her neck and reads the air above it.", "Whatever she finds there, it does not trouble her."] }],
        ['Share the bread', { set: 'foxFed', do: () => foxTo('eat'), say: ["I break off what is left of the bread and toss it, gently, short of her.", "She looks at it a long time. Then it is gone, and she is a little closer than she was.", "{note:I do not know if that was wise. I do not mind}"] }]] } },
    { id: 'foxGo', resume: 'sit', auto: 3.5, wait: 1, sfx: [['step_grass_1', 0.08, 1.5, 0.5], ['step_grass_3', 0.06, 1.6, 0.8]], do: () => foxTo('out'),
      say: f => f.foxFed ? ["She has not gone. She is only further away."]
        : ["She goes the way the deer trail goes."] },
    /* ---- where I sleep: what I see at first light */
    { id: 'bed', resume: 'sit', why: 'my eyes are closing', need: ['find a place to sleep', 'my eyes are closing'], enter: api => { api.set('heart'); api.set('bootsOff'); G.lookAt = null; },
      page: { say: ["I unlace my wet boots and stand them by the stones. Out past the light, something snaps a stick, and stops.", "Where do I lie down?"],
      choices: [
        ['By the fire, under the open sky', { set: 'sleptFire', do: api => { G.napping = true; api.lie(); }, then: api => nightOver(api, BED.x, BED.z, 0.9), say: ["The ground has kept some of the day. So have I."] }],
        ['Back under the pines', { set: 'sleptPines', do: api => { G.napping = true; api.lie(); }, then: api => nightOver(api, NAP.x, NAP.z, 1.9), say: ["I carry my boots to the edge of the trees and lie down on the needles, where the dew will not find me."] }]] } },
    /* ---- first light: the fire I chose, the place I chose, and a sense comes back */
    { id: 'dawn', auto: 2.2, when: f => f.dawn, wait: 1, need: ['see what the night left', 'first light'], enter: api => { if (!api.f('dawn') && !G.napping) nightOver(api, api.f('sleptPines') ? NAP.x : BED.x, api.f('sleptPines') ? NAP.z : BED.z, 0.9); },
      do: api => { if (api.f('sleptPines')) deerT = { ph: 'cross', t: 0 }; }, sign: 'w_water', set: 'sharp', sfx: [['bird_robin_1', 0.1], ['bird_blackbird_2', 0.08, 1, 0.7], ['bird_small_1', 0.08, 1, 1.5]],
      say: f => ["{note:a dream} A great noise, and then a great quiet. I am walking through it, calling a name I cannot hear.",
        f.sleptPines ? "I wake under the pines, dry. Out in the meadow every blade is grey with dew." : f.out_ ? "I wake shaking with cold. The ring is grey to the bottom. The pine gave me all its heat at once, and then none." : f.smoky ? "I wake with my eyes stinging. Smoke still crawls out of the ring, low along the ground." : "I wake on the warm side of the ring. The ash is grey, but under it the coals are still breathing.",
        f.sleptPines ? (f.out_ ? "The ring is cold. The pine is all gone." : f.smoky ? "The ring is still smoking." : "By the ring a thin smoke stands up out of the ash. The coals kept.") : null,
        f.foxFed ? "At the edge of the trees, a red shape curled nose to tail. One eye opens. She is still here." : null,
        "{note:You're not getting rewarded, you're getting rewilded.}"] },
    { id: 'boots', page: { say: f => [(f.out_ && f.sleptFire ? "My boots have dried stiff, and so have I." : "My boots have dried stiff.") + " I stand up in my bare feet. Every blade is a separate thing."],
      choices: [
        ['Leave the boots here', { set: 'barefoot', say: ["I leave them standing side by side in the grass, empty.", "The ground is not quiet any more."] }],
        ['Put the boots back on', { set: 'booted', sfx: [['cloth_1', 0.3, 0.7]], say: ["I lace them on again. They are stiff, and smaller than I remember.", "Not yet. Soon, maybe."] }]] } },
    /* ---- goats far off, and someone else's smoke. Nobody comes closer */
    { id: 'smokeFar', t: 'smokeFar', look: 0.3, label: 'Look north, down the ridge.', set: 'bells', ask: 'whose', wait: 1, need: ['listen', 'small bells, down the ridge to the north'], do: api => api.swell(0.06, 7, 2.5),
      say: f => ["Small pale shapes on the slope, far down. Goats, loose. Goats are kept. Somebody kept these.", f.foxFed ? "The fox has come out of the trees behind me. When I stop, she stops." : null,
        "Not mine. Someone else is awake.", "I wait for a figure. Nobody comes. The smoke just goes up."] },
    { id: 'quiet', auto: 2.5, wait: 1, need: ['stay a while', 'my own fire, first'], do: api => { if (api.f('banked') || api.f('smoky')) api.set('relit'); api.sfx('fire_catch_1', 0.2, 1.2, 0.6); },
      say: f => [f.out_ ? "My own ring is cold. I would have to start again from nothing. My hands know how now." : f.smoky ? "I pull the rotten wood off my ring. Under it, a few coals. I give them pine, and the fire comes back." : "I feed my coals a little apple wood. The fire comes back, as if it had only been resting.",
        "For a while the loud thoughts are quiet. I did not make them stop."] },
    /* ---- take it outside: the card from the fire path, and it can be put away */
    { id: 'card', auto: 1.2, enter: () => { G.doing = true; showCard(); } },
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
    /* chapter one feeds it three woods, then one kind for the night (burnT); at first light it is what that night left */
    if (burnT && (f.dawn || HOME)) { burnT = null; G.fireWant = null; G.fireRate = 0; G.smokeX = 0; }
    if (burnT) { burnT.t += dt; const [w, r, sx] = BURN[burnT.kind](burnT.t); G.fireWant = w; G.fireRate = r; G.smokeX = sx;
      if (/unky/.test(burnT.kind) && sx > 0.5 && t > (G.wPuff || 0)) { G.wPuff = t + (RM ? 1.6 : 0.5); api.puff(FX + WIND[0] * 0.2, Y(FX, FZ) + 0.45, FZ + WIND[1] * 0.2, 'pale', RM ? 3 : 5); } }
    for (const k in WD) { const m = WD[k], u = m.userData; if (!u.fly) continue;
      u.fly = Math.min(u.fly + dt / (RM ? 0.3 : 0.9), 9); const a = clamp(u.fly, 0, 1), e = a * a * (3 - 2 * a), h = u.home;
      m.position.set(h.x + (FX - h.x) * e, h.y + (Y(FX, FZ) + 0.16 - h.y) * e + (RM ? 0 : Math.sin(a * Math.PI) * 0.35), h.z + (FZ - h.z) * e); m.rotation.y = u.rot + e * 0.8;
      if (a >= 1) { const b = burnT && burnT.kind == k ? burnT.t : 99, sc = k == 'pine' ? 1 - sm(1.5, 8, b) : k == 'punky' ? 1 - 0.25 * sm(2, 14, b) : 1; m.scale.setScalar(Math.max(0.001, sc)); if (sc < 0.01) { m.visible = false; u.fly = 0; } } }
    const want = !f.lit ? 0 : f.dawn && !HOME ? (f.relit ? 0.6 : f.banked ? 0.1 : f.smoky ? 0.14 : 0) : f.dawn ? 0 : G.fireWant != null ? G.fireWant : f.banked || f.out_ ? 0 : f.heart ? 0.25 : 1;
    if (f.lit && G.litAt && G.t > G.litAt && !G.fireSnd) { G.fireSnd = true; api.wash(); api.buzz([18, 60, 30]); api.puff(FX, Y(FX, FZ) + 0.5, FZ, 'spark', 12); }
    if (f.lit && !G.litAt && !G.fireSnd && want > 0) { G.fireSnd = true; G.fireGrow = want; }
    if (!G.litAt || G.t > G.litAt) G.fireGrow = (G.fireGrow || 0) + (want - (G.fireGrow || 0)) * Math.min(1, dt * (G.fireRate || (want > (G.fireGrow || 0) ? 0.45 : 0.3)));
    const flick = RM ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7 + 1.3) + 0.04 * Math.sin(t * 5.1), fg = G.fireGrow || 0;
    /* the one impossible thing in these woods: the new fire breathes back at me, once. In, a little; then out, warm */
    let br = 1;
    if (G.breathAt && G.litAt) { const u = (G.t - Math.max(G.breathAt, G.litAt + 0.4)) / 2.6;
      if (u >= 0 && !G.breathed) { G.breathed = 1; const k = 0.55; wave(FX, FZ, 1, 4.5); stir(1.4); api.warmHum(0.055, 2.4); api.swell(0.035, 3, 1.5);
        for (const a of [0.3, 0.5, 0.7]) api.puff(FX + (P.x - FX) * a * k, Y(FX, FZ) + 0.7 + a * 0.5, FZ + (P.z - FZ) * a * k, 'spark', 4); }
      if (u >= 0 && u < 1) br = u < 0.3 ? 1 - 0.4 * Math.sin(u / 0.3 * Math.PI) : 1 + (RM ? 0.3 : 0.75) * Math.sin((u - 0.3) / 0.7 * Math.PI); }
    fire.userData.set(fg * br, flick * (0.6 + 0.4 * br), t, camera);
    smoke.visible = fg > 0.02 || (G.smokeX || 0) > 0.02 || (!!f.dawn && !!(f.banked || f.smoky || f.relit)); smoke.material.uniforms.uA.value = f.dawn ? (f.smoky && !f.relit ? 0.85 : 0.35) : 0.3 + 0.5 * Math.min(fg, 1.2) + (G.smokeX || 0); smoke.material.uniforms.uPx.value = Q.px;
    farSmoke.visible = !HOME && !!f.dawn && !f.gone && G.place == 'out'; farSmoke.material.uniforms.uA.value = 0.6;
    /* the doubts thin as the puzzles give way: each one solved leaves a longer quiet before the next thought */
    if (api.S.ch == 1 && !HOME) mindTick(MIND, f, { gap: f.dawn ? 30 : 13 + 3 * SOLVED.filter(k => f[k]).length, hush: () => SILENT.includes(api.S.step) });
    U.uWarm.value += ((f.lit && !f.night ? 1 : f.lit && !f.dawn ? 0.5 : 0) - U.uWarm.value) * Math.min(1, dt * 0.16);
    air(api, f, t);
    wonderGlow(A.wonder, WONDER, f, P, G.place, t, live && !f.night || live && !!f.dawn);
    /* a breath of wind when the ember is nearly there, and the grass that tells of it */
    if (G.gustT > 0) G.gustT -= dt;
    const wind = RM ? 0.3 : G.gustT > 0 ? 2.1 : f.gust && !f.lit ? 1.35 : 1; U.uWind.value += (wind - U.uWind.value) * Math.min(1, dt * 1.5);
    A.shaftMat.uniforms.uA.value += ((f.pit ? 0 : 0.34) - A.shaftMat.uniforms.uA.value) * Math.min(1, dt);
    /* the hollow: dark round my eyes but where the light leaks in and the bird is, the world muffled, until I am out */
    const hollow = api.S.ch == 1 && !HOME && !f.a_out && !f.out && (api.S.step == 'lying' || api.S.step == 'wake') && G.place == 'out';
    G.darkA = G.darkA == null ? (hollow ? 1 : 0) : G.darkA + ((hollow ? 1 : 0) - G.darkA) * Math.min(1, dt * (hollow ? 3 : RM ? 2 : 0.7));
    A.dark.visible = G.darkA > 0.01; A.dark.material.uniforms.uA.value = G.darkA; A.dark.position.copy(cp);
    if (A.dark.visible) { const hd = (u, x, y, z) => u.value.set(x - cp.x, y - cp.y, z - cp.z).normalize(), du = A.dark.material.uniforms;
      hd(du.uH1, BOUGH.x, Y(BOUGH.x, BOUGH.z) + 0.75, BOUGH.z - 0.4); hd(du.uH2, DRIFT.x - 0.4, Y(DRIFT.x, DRIFT.z) + 0.45, DRIFT.z); }
    if (hollow && t > (G.muffAt || 0)) { G.muffAt = t + 1; G.muffled = true; setRoom(1, 0.3); } else if (!hollow && G.muffled) { G.muffled = false; setRoom(0, 2.5); }
    A.leak(BOUGH.x + 0.1, Y(BOUGH.x, BOUGH.z) + 0.7, BOUGH.z - 0.55, hollow && G.started ? (0.5 + 0.2 * Math.sin(t * 1.3)) * G.darkA : 0, 160);
    if (hollow && G.started && f.up && t > (G.hBird || 0)) { G.hBird = t + 2.6 + Math.random() * 2.2; api.sfxAt(['bird_robin_1', 'bird_blackbird_1', 'bird_robin_2'][Math.random() * 3 | 0], [DRIFT.x - 1.8, Y(DRIFT.x, DRIFT.z) + 0.8, DRIFT.z + 0.2], 0.75, 1, 0, { ref: 5 }); }
    if (anim.bough) { anim.bough = Math.min(1, anim.bough + dt / (RM ? 0.3 : 1.1)); placeBough(1 - Math.pow(1 - anim.bough, 2)); if (anim.bough >= 1) anim.bough = 0; }
    if (anim.drift) { anim.drift = Math.min(1, anim.drift + dt / (RM ? 0.3 : 1.0)); A.drift.scale.set(1 + 0.3 * anim.drift, 1 - 0.65 * anim.drift, 1 + 0.3 * anim.drift); if (anim.drift >= 1) anim.drift = 0; }
    if (anim.mg) { anim.mg = Math.min(1, anim.mg + dt / 1.6); A.mg.rotation.y = 1.45 * (1 - Math.pow(1 - anim.mg, 3)); if (anim.mg >= 1) anim.mg = 0; }
    if (anim.flat) { anim.flat = Math.min(1, anim.flat + dt / 0.9); const a = sm(0, 1, anim.flat); A.flat.position.x = FLAT.x + 0.5 * a; A.flat.rotation.z = 0.5 * a; A.flat.position.y = Y(FLAT.x, FLAT.z) + 0.06 + Math.sin(a * Math.PI) * 0.16; if (anim.flat >= 1) anim.flat = 0; }
    if (anim.gate) { anim.gate = Math.min(1, anim.gate + dt / 1.3); const a = 1 - Math.pow(1 - anim.gate, 3); A.gate.rotation.y = -Math.PI / 2 - 1.15 * (1 - a); if (anim.gate >= 1) anim.gate = 0; }
    if (G.bellSwing > 0) G.bellSwing -= dt; A.bell.rotation.z = RM ? 0 : Math.sin(t * 7) * 0.5 * clamp((G.bellSwing || 0) / 6, 0, 1);
    /* lights: the gap where the trees stop, the mark on the tree, the fox's eyes, the stream far down */
    const g = A.glow, pulse = 0.75 + 0.25 * Math.sin(t * 1.3);
    g[0](GAP[0], Y(GAP[0], GAP[2]) + 2.2, GAP[2] - 3, live && !f.out ? 0.55 : 0, 900);
    g[4](CARVE.x, Y(CARVE.x, CARVE.z) + 1.3, CARVE.z + 0.4, live && !f.hand && f.up ? 0.4 * pulse * sm(14, 4, Math.hypot(P.x - CARVE.x, P.z - CARVE.z)) : 0, 90);
    g[3](STREAM[0], STREAM[1] + 1, STREAM[2], f.sharp ? 0.5 + 0.2 * Math.sin(t * 2.3) : 0, -9);
    g[5](A.twig.position.x, A.twig.position.y, A.twig.position.z, f.rock && !f.twig && !f.a_snap ? 0.3 * pulse : 0, 60);
    g[6](GATE.x, Y(GATE.x, GATE.z) + 1.3, GATE.z + 1.62, f.gone ? 0.3 * pulse : 0, 70);
    /* the fireflies gather in a ring for a moment when I stand still; and the place grows quieter */
    const q = RM ? 0 : sm(5, 13, G.still || 0); U.uQuiet.value += (q - U.uQuiet.value) * Math.min(1, dt * 1.5);
    const mu = motes.material.uniforms; G.gT = G.gT || 0; camera.getWorldDirection(tmp);
    if (!RM && G.still > 9 && G.gT <= 0 && t > (G.gNext || 0) && f.night && !f.dawn && !foxT) { G.gT = 7; G.gNext = t + 20; mu.uGC.value.set(cp.x + tmp.x * 5.5, cp.y + 0.5, cp.z + tmp.z * 5.5); mu.uGR.value.set(-tmp.z, 0, tmp.x).normalize(); }
    if (G.gT > 0) { G.gT -= dt; if (G.still < 0.2 && G.gT > 1.2) G.gT = 1.2; }
    mu.uGather.value = G.gT > 0 ? sm(7, 4.5, G.gT) * sm(0, 1.2, G.gT) : 0;
    /* the doe on the trail: she watches, then she is gone */
    if (deerT) { const d = deerT, D = A.deer; d.t += dt; D.visible = true;
      if (d.ph == 'cross') { const k = clamp(d.t / 10, 0, 1), x0 = FX + 13, z0 = FZ + 7, x1 = FX + 1.5, z1 = FZ - 11, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k;
        D.position.set(x, Y(x, z) + (RM ? 0 : Math.abs(Math.sin(d.t * 3.2)) * 0.025), z); D.rotation.y = Math.atan2(x1 - x0, z1 - z0); D.userData.head.rotation.y = Math.sin(d.t * 0.7) * 0.4;
        D.userData.tail.rotation.x = RM ? 0 : Math.sin(t * 9) * 0.3 * (Math.sin(t * 0.9) > 0.6 ? 1 : 0); if (k >= 1) { deerT = null; D.visible = false; } }
      else if (d.ph == 'stand') { D.position.set(DEER.x, Y(DEER.x, DEER.z), DEER.z); D.rotation.y = Math.atan2(P.x - DEER.x, P.z - DEER.z) + 0.5; D.userData.head.rotation.y = -0.5; D.userData.tail.rotation.x = RM ? 0 : Math.sin(t * 9) * 0.3 * (Math.sin(t * 0.9) > 0.6 ? 1 : 0);
        if (Math.hypot(P.x - DEER.x, P.z - DEER.z) < 7.6) { d.ph = 'go'; d.t = 0; api.sfxAt('step_grass_2', [DEER.x, 1, DEER.z], 0.5, 1.3, 0, { ref: 4 }); api.sfxAt('step_grass_4', [DEER.x + 2, 1, DEER.z - 3], 0.4, 1.4, 0.3, { ref: 4 }); } }
      else { const k = clamp(d.t / 2.6, 0, 1), x = DEER.x + 15 * k, z = DEER.z - 13 * k; D.position.set(x, Y(x, z) + (RM ? 0 : Math.abs(Math.sin(k * 5 * Math.PI)) * 0.7 * (1 - k * 0.3)), z); D.rotation.y = Math.atan2(15, -13); D.userData.head.rotation.y = 0; D.userData.tail.rotation.x = -1.2; if (k >= 1) { deerT = null; D.visible = false; } } }
    /* the fox: eyes first, then all of her; she sits, and when she is ready she goes */
    let ex = 0;
    if (foxT) { const c = foxT, u = fox.userData; c.t += dt; let x, z, h, bob = 0, sitk = 0, liek = 0;
      /* where she shows her eyes, and where she sits: out past the smoke if the fire smothers the meadow */
      const mid = [F0.x * 0.4 + F1.x * 0.6, F0.z * 0.4 + F1.z * 0.6], E = G.foxFar ? [F0.x, F0.z] : mid, T = G.foxFar ? mid : [F1.x, F1.z];
      if (c.ph == 'eyes') { x = E[0]; z = E[1]; h = Math.atan2(P.x - x, P.z - z); ex = c.t < 1.2 ? 1 : c.t < 1.9 ? 0 : 1; if (c.t > 3.4) foxTo('in'); }
      else if (c.ph == 'in') { const k = clamp(c.t / 3.6, 0, 1), e = k * k * (3 - 2 * k); x = E[0] + (T[0] - E[0]) * e; z = E[1] + (T[1] - E[1]) * e; h = Math.atan2(T[0] - E[0], T[1] - E[1]); bob = k < 1 ? 1 : 0; ex = 1; if (k >= 1) foxTo('sit'); }
      else if (c.ph == 'sit' || c.ph == 'lie' || c.ph == 'sniff' || c.ph == 'eat') { x = T[0]; z = T[1]; h = Math.atan2(P.x - x, P.z - z); sitk = c.ph == 'sit' ? sm(0, 0.8, c.t) : c.ph == 'lie' ? 1 - sm(0, 1, c.t) : 1 - sm(0, 0.6, c.t); liek = c.ph == 'lie' ? sm(0.3, 1.5, c.t) : 0; ex = 1;
        if (c.ph == 'sniff' || c.ph == 'eat') { const k = sm(0, 1.5, c.t), r = c.ph == 'eat' ? 0.3 : 0.14; x += (P.x - x) * r * k; z += (P.z - z) * r * k; u.head.rotation.x = (c.ph == 'eat' ? 0.25 + 0.5 * sm(1.5, 2.2, c.t) * (c.t < 4 ? 1 : 0) : 0.25) * k; } }
      else { const fed = api.f('foxFed'), sx0 = c.x0 != null ? c.x0 : (c.x0 = fox.position.x), sz0 = c.z0 != null ? c.z0 : (c.z0 = fox.position.z), k = clamp(c.t / (fed ? 3.5 : 5.5), 0, 1), tx = fed ? F0.x : pathX(-33), tz = fed ? F0.z : -33;
        x = sx0 + (tx - sx0) * k; z = sz0 + (tz - sz0) * k + (fed ? 0 : Math.sin(k * 3) * 1.2); h = Math.atan2(tx - sx0, tz - sz0); bob = 1; u.head.rotation.x = 0;
        if (k >= 1) { foxT = null; if (!fed) fox.visible = false; G.lookAt = null; if (fed) { G.trailP = { x: tx, z: tz, h }; } } }
      if (foxT) {
        fox.visible = c.ph != 'eyes'; fox.position.set(x, Y(x, z) + (RM ? 0 : Math.abs(Math.sin(c.t * 9)) * 0.025 * bob) - liek * 0.13, z); fox.rotation.set(-0.52 * sitk, h, 0, 'YXZ');
        u.head.rotation.x = c.ph == 'sniff' || c.ph == 'eat' ? u.head.rotation.x : 0.5 * sitk - liek * 0.2; u.tail.rotation.y = liek * 1.4 + (RM ? 0 : Math.sin(t * 2.1) * 0.25 * (1 - bob)); u.tail.rotation.x = -0.3 * sitk;
        const hy = Y(x, z) + 0.36 + 0.2 * sitk - liek * 0.2, hx = x + Math.sin(h) * 0.3, hz = z + Math.cos(h) * 0.3, px = Math.cos(h) * 0.035, pz = -Math.sin(h) * 0.035, ea = ex * (c.ph == 'out' ? 0 : 0.8);
        g[1](hx + px, hy, hz + pz, ea, 26); g[2](hx - px, hy, hz - pz, ea, 26);
        if (G.sitting && c.ph != 'out') G.lookAt = { p: [x, Y(x, z) + 0.3, z] }; else if (c.ph == 'out' && c.t > 2.5) G.lookAt = null;
      }
    }
    /* the fox I fed: she keeps her distance, and she keeps me in sight, into chapter two, until the stream stops her */
    const trail = !HOME && !foxT && api.f('foxFed') && G.place == 'out' && !G.ended && api.S.ch <= 2;
    if (trail) { const T = G.trailP || (G.trailP = { x: F0.x, z: F0.z, h: 0 }), u = fox.userData, hold = !f.dawn || (api.S.ch == 2 && f.b_far);
      let dx = P.x - T.x, dz = P.z - T.z, d = Math.hypot(dx, dz), mv = 0;
      if (!hold && d > 45) { T.x = P.x - Math.sin(P.h) * 16; T.z = P.z - Math.cos(P.h) * 16; dx = P.x - T.x; dz = P.z - T.z; d = Math.hypot(dx, dz); }
      if (!hold && d > 11) { const sp = Math.min(3.4, (d - 10) * 0.9) * dt; T.x += dx / d * sp; T.z += dz / d * sp; mv = 1; }
      if (!f.dawn) T.h = 2.2; else T.h += clamp(wrap(Math.atan2(dx, dz) - T.h), -dt * 3, dt * 3);
      const lie = f.dawn ? 0 : 1, sitk = mv || lie ? 0 : 1;
      fox.visible = d < 70; fox.position.set(T.x, Y(T.x, T.z) + (RM ? 0 : Math.abs(Math.sin(t * 9)) * 0.025 * mv) - lie * 0.13, T.z); fox.rotation.set(-0.52 * sitk, T.h, 0, 'YXZ');
      u.head.rotation.x = 0.5 * sitk - lie * 0.2; u.tail.rotation.y = lie * 1.4 + (RM ? 0 : Math.sin(t * 2.1) * 0.25 * (1 - mv)); u.tail.rotation.x = -0.3 * sitk;
      G.trail = { on: fox.visible, d: +d.toFixed(1), ch: api.S.ch };
    } else if (G.trail && G.trail.on) G.trail.on = false;
    if (!foxT) { g[1](0, -99, 0, 0, 1); g[2](0, -99, 0, 0, 1); }
    /* the goats, and the one who keeps them: whole when I look straight at her, thinner at the edge of my eye */
    /* loose on the slope until she brings them in (chapter two) */
    A.goats.forEach(([gt, dx, dz], i) => { const p = gt.position, tx = PEN.x + (f.goatsIn ? dx : LOOSE[i][0]), tz = PEN.z + (f.goatsIn ? dz : LOOSE[i][1]);
      if (!gt.userData.placed) { gt.userData.placed = 1; p.x = tx; p.z = tz; } else { const k = Math.min(1, dt * 0.7); p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; } p.y = Y(p.x, p.z); });
    if (f.dawn) {
      A.goats.forEach(([gt, dx, dz, h], i) => { const u = gt.userData, graze = Math.sin(t * 0.31 + i * 2.2) > 0.1; u.head.rotation.x += ((graze ? 0.95 : 0.05) - u.head.rotation.x) * Math.min(1, dt * 1.6); u.head.rotation.y = graze ? 0 : Math.sin(t * 0.6 + i) * 0.5; u.tail.rotation.z = RM ? 0 : Math.sin(t * 11 + i) * 0.5 * (Math.sin(t * 0.8 + i * 3) > 0.7 ? 1 : 0); });
    }
  }
});
const tmp = new THREE.Vector3();
/* for chapter two, which opens at this ridge's pen (regions/b_stream.js): the gate swings shut, the bell on its post */
export const woods = { latch() { anim.gate = 0.001; }, ring(api) { api.bell([GATE.x, Y(GATE.x, GATE.z) + 1.3, GATE.z + 1.6], 0.6, 1180); G.bellSwing = 6; } };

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
  { const sx = streamX(P.z); api.emit('stream', 'loop_creek_1', [sx, hgt(sx, P.z), P.z], on * (f.sharp ? 0.55 : 0), 7, { ref: 20, rate: 0.9 }); }          /* from where it really runs, down in the valley to the west */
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
