/* c_caves: chapter three. I carry the fish up from the stream, along the ridge and into the east woods, to a cold cave
   under the hill where a woman counts jars by a lamp that gives no heat. I learn what keeps food through a winter
   (cold, salt, a lid that fits, a store no mouse can enter) and the one rule for wild food. A child I never see has
   hidden things for me. Rain, a fire lit from what stayed dry, bats at dusk, and a ring of pale mushrooms I may leave,
   ask about, or (once, and only if I choose it) eat. In the morning the dark has shape.
   See STORY.md (sections 6 to 9) and BUILD.md (chapter 3). The words are new, in VOICE.md's ear. Nothing here is advice. */
import { THREE, RM, clamp, sm, rr, rnd } from '../core/base.js';
import { camera } from '../core/gfx.js';
import { region } from '../core/game.js';
import { G } from '../core/state.js';
import { P } from '../core/player.js';
import { MAP, hgt, streamX } from '../world/map.js';
import { M, box, cyl, ball, shade2, vary, paintMat, made, INKTHIN } from '../world/paint.js';
import { makeFire } from '../world/fire.js';
import { hidden, stir } from '../world/magic.js';
import { bats, stone, bluff, caveShell, daylight, paleRing, pebbleFill, mossOn, wonderGlow } from './bc/forms.js';

/* ---- where things are. Outdoors: the cave mouth faces west, at the end of the east woods path */
const Y = hgt, D = 8, [FX, FZ] = MAP.fire, GATE = MAP.gate, CV = MAP.cave, CY = Y(CV[0], CV[1]);
const PEB = [22.3, -9.0], SHORT = [48.6, 3.6], MOUTH = [62.3, CV[1]], INNER = [64.3, CV[1]];
const NICHE = [63.9, CV[1] - 2.3], FIREP = [61.0, CV[1] + 3.3], FSEAT = [59.2, CV[1] + 1.2], SNAG = MAP.snag;
const HC = [58.4, 0.6], DEN = MAP.den, HP = [57.2, 12.4], LOG = [36.8, 25.2], RING = [41, 4.6], LEDGE = [66.4, -3.9], MBED = [61.6, CV[1] - 2.6];
/* indoors: a room built far away. It is an egg of rock lying east and west; the mouth is its west end */
const RX = 302.6, EAR = MAP.caveEar, E = (x, y, z) => [x + EAR[0], y, z + EAR[1]];
const DOOR = [294.6, 0], SHELF = -4.5, ILSE = [302.6, -3.1], ILSE2 = [303.6, 2.6], LAMP = [300.9, 0.98, -4.4], JAR = [304.5, 0.5, -4.35], SLATE = [306.1, 1.35, -4.2];
const BOX = [297.9, 3.2], SALT = [300.6, 3.5], CROCK = [301.9, 3.3], ROW = [304.6, 3.9], STORE = [309.3, 0], GNAW = [309.2, 0.75], SACK = [308.3, 1.5], OPEN = [308.2, -1.5], HOOK = [307.6, 1.3];
const WEDGE = [298.9, 2.2], LID = [306.5, 3.3], BASK = [306.9, -3.7], WALL = [309.4, -2.55], SBED = [306.6, 0.9];
const WHO = ['tamsin', 'orrin', 'ilse', 'fenn', 'marta', 'cade', 'sable', 'oona'];
/* things to look closer at (STORY.md 17): moss on the same side of every trunk, an ant hill before the rain, the dry floor
   under an old fir, the breath of the cave at first light, and what one drip has built on the cave floor */
const MOSS = [36.5, -2.4], ANTS = [27.2, -6.9], FIR = [58.8, -4.2], BREATH = [60.4, CV[1] - 1.6], KNOB = [299.8, 1.6];
const WONDER = [{ p: [MOSS[0], Y(...MOSS) + 1.1, MOSS[1] - 0.5], seen: 'c_sawMoss' }, { p: [ANTS[0], Y(...ANTS) + 0.45, ANTS[1]], seen: 'c_sawAnts', when: f => !f.c_rain }, { p: [FIR[0] - 0.5, Y(...FIR) + 1.0, FIR[1] + 0.5], seen: 'c_sawFir', when: f => !f.c_rain },
  { p: [BREATH[0], Y(...BREATH) + 0.4, BREATH[1]], seen: 'c_sawBreath', when: f => f.c_dawn }, { p: [KNOB[0], 0.22, KNOB[1]], seen: 'c_sawKnob', place: 'cave', when: f => f.c_met }];
const C = { ringOn: false, vs: -1, vt: 0, batT: -1, warm: 0 }, an = { pack: 0 };
/* what stillness shows here (world/magic.js): the pale ring, ringed again in small lights, and a low hum in it */
hidden({ id: 'c_ring', kind: 'ring', at: () => [RING[0], Y(...RING), RING[1]], reach: 12, hum: true });
let fire = null, vfire = null, lamp = null, day = null, bat = null;

function build(api) {
  const S = api.solid, L = api.leaf, add = (fill, x, y, z, ink = INKTHIN, mat) => { const m = made(fill, ink, mat); m.position.set(x, Y(x, z) + y, z); api.group.add(m); return m; };
  const wood = shade2('#5e4636', '#9a7a56', 0, 6), grey = vary('#a39a8c', 0.08);

  /* ---- the east woods: a painted pebble on a stump, and a cairn one stone short */
  S.add(cyl(0.3, 0.36, 0.5, 8), M(PEB[0], Y(...PEB) + 0.22, PEB[1]), wood);
  add(pebbleFill('#3f7fb0', 1.3), PEB[0], 0.5, PEB[1]);
  C.short = api.cairn(SHORT[0], SHORT[1], 0.66, 4)[4];
  C.top = add(b => b.add(ball(1, 1), M(0, 0, 0, 0, 0.6, 0, 0.062, 0.052, 0.058), vary('#b3a492', 0.06), { round: true }), SHORT[0] + 0.5, 0.04, SHORT[1] + 0.35);
  C.topAt = [SHORT[0] + 0.5, Y(SHORT[0] + 0.5, SHORT[1] + 0.35) + 0.04, SHORT[1] + 0.35];

  /* ---- the hill of pale rock, and the door in it */
  bluff(S, [[68.6, CY + 1.2, CV[1], 4.3, 3.7, 5.2], [67.2, CY + 0.6, CV[1] - 5.4, 2.8, 2.5, 3.0], [67.4, CY + 0.7, CV[1] + 5.6, 2.9, 2.7, 3.1], [70.6, CY + 2.9, CV[1] + 0.6, 4.4, 2.6, 5.6],
    [65.4, CY + 2.9, CV[1], 1.35, 0.5, 2.6], [64.9, CY + 0.5, CV[1] - 2.55, 0.9, 1.9, 0.8], [64.9, CY + 0.5, CV[1] + 2.55, 0.9, 2.0, 0.85], [72.5, CY + 1.4, CV[1] - 6, 3.6, 2.6, 3.4], [72.6, CY + 1.2, CV[1] + 7, 3.8, 2.4, 3.6]], CY, CY + 5.5);
  S.add(ball(1, 2), M(64.75, CY + 0.95, CV[1], 0, 0, 0, 0.5, 1.85, 1.75), vary('#17151d', 0.01), { round: true });
  [[68.6, CV[1], 4.2], [67.2, CV[1] - 5.4, 2.6], [67.4, CV[1] + 5.6, 2.7], [64.9, CV[1] - 2.6, 0.9], [64.9, CV[1] + 2.6, 0.9], [72.5, CV[1] - 6, 3.2], [72.6, CV[1] + 7, 3.3]].forEach(c => api.collider(c));
  C.hand = add(b => api.handMark(b, 1.7, vary('#e6dcc4', 0.03)), 63.97, 1.5, CV[1] + 2.5, null, paintMat({ glow: 0.14, side: THREE.DoubleSide })); C.hand.rotation.y = -Math.PI / 2;
  for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, r = rr(1.5, 5.5); stone(S, 62 + Math.cos(a) * r * 0.7, Y(62 + Math.cos(a) * r * 0.7, CV[1] + Math.sin(a) * r) + 0.05, CV[1] + Math.sin(a) * r, rr(0.1, 0.28), 0.6); }
  /* ferns in the cold that falls out of the mouth: they all lean away from it */
  for (let i = 0; i < 22; i++) { const x = rr(58.5, 63.4), z = CV[1] + rr(-3.4, 3.4) * (1 - (x - 58.5) / 9), y = Y(x, z); L.add(new THREE.ConeGeometry(0.1, rr(0.4, 0.7), 4), M(x, y + 0.22, z, 0, rnd() * 6, 0.5 + rr(-0.15, 0.15)), vary(i % 3 ? '#4a6a3a' : '#6F8A4E', 0.14), { sway: 0.5 }); }
  /* a niche in the mouth wall where the rain has never been, with bark and shavings */
  S.add(box(0.5, 0.36, 0.34), M(NICHE[0] + 0.35, CY + 1.15, NICHE[1] + 0.1, 0, 0.3, 0), vary('#211e28', 0.02));
  for (let i = 0; i < 5; i++) S.add(box(0.2, 0.012, 0.05), M(NICHE[0] + 0.2 + rr(-0.08, 0.08), CY + 1.02 + i * 0.012, NICHE[1] + 0.06 + rr(-0.05, 0.05), 0, rnd() * 3, rr(-0.2, 0.2)), vary(i % 2 ? '#e6dcc4' : '#c9b47a', 0.06));
  /* where a fire goes when it rains: under the lip of the rock, with a flat stone to sit on */
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; stone(S, FIREP[0] + Math.cos(a) * 0.34, Y(...FIREP) + 0.05, FIREP[1] + Math.sin(a) * 0.34, 0.11, 0.7, vary(i % 2 ? '#6f665e' : '#a39a8c', 0.08)); }
  stone(S, FSEAT[0], Y(...FSEAT) + 0.16, FSEAT[1], 0.5, 0.38, vary('#b3a492', 0.05));
  fire = makeFire({ scale: 0.34, halo: 0.36, sparks: 12 }); fire.position.set(FIREP[0], Y(...FIREP) + 0.05, FIREP[1]); api.group.add(fire);
  api.collider([FIREP[0], FIREP[1], 0.45]);
  /* the snag: a dead tree still standing, silver, with a long split down it */
  { const [x, z] = SNAG, y = Y(x, z); S.add(cyl(0.16, 0.3, 4.6, 7), M(x, y + 2.2, z, 0.03, 0, -0.04), shade2('#8f8a84', '#d6d0c4', y, y + 4.6));
    S.add(cyl(0.05, 0.09, 1.5, 5), M(x + 0.5, y + 3.3, z + 0.1, 0, 0, -0.9), grey); S.add(cyl(0.04, 0.07, 1.1, 5), M(x - 0.4, y + 2.6, z - 0.1, 0.2, 0, 0.8), grey);
    S.add(box(0.05, 1.5, 0.03), M(x - 0.02, y + 1.3, z + 0.27, 0, 0, 0.02), vary('#c9a46a', 0.05)); api.collider([x, z, 0.5]); }
  /* ---- the child's signs: a cairn that points, a line of pebbles, a den under roots, a hollow log */
  api.cairn(HC[0], HC[1], 0.5, -1);
  S.add(ball(1, 1), M(HC[0] - 0.26, Y(...HC) + 0.03, HC[1] - 0.2, 0, 0, 0, 0.05, 0.03, 0.045), vary('#b3a492', 0.05), { round: true }); S.add(ball(1, 1), M(HC[0] - 0.5, Y(...HC) + 0.03, HC[1] - 0.42, 0, 0, 0, 0.04, 0.025, 0.04), vary('#a39a8c', 0.05), { round: true });
  ['#c9742e', '#d6b84a', '#b84a3a', '#3f7fb0', '#d6b84a'].forEach((c, i) => { const k = i / 4, x = HP[0] + (LOG[0] + 6 - HP[0]) * k * 0.4, z = HP[1] + (LOG[1] - HP[1]) * k * 0.4; S.add(ball(1, 1), M(x, Y(x, z) + 0.03, z, 0, rnd() * 6, 0, 0.055, 0.03, 0.045), vary(c, 0.04), { round: true }); });
  { const [x, z] = DEN, y = Y(x, z); for (let i = 0; i < 6; i++) { const a = -0.6 + i * 0.45; S.add(cyl(0.05, 0.11, 1.9, 5), M(x + Math.cos(a) * 0.7, y + 0.5, z + Math.sin(a) * 0.7, Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9), wood); }
    S.add(ball(1, 1), M(x, y + 0.2, z, 0, 0, 0, 0.6, 0.4, 0.6), vary('#1f1c22', 0.02), { round: true }); api.collider([x, z, 0.8]); }
  { const [x, z] = LOG, y = Y(x, z); S.add(new THREE.CylinderGeometry(0.42, 0.46, 3.4, 9, 1, true), M(x, y + 0.36, z, 0, 0.5, Math.PI / 2), wood); S.add(cyl(0.34, 0.34, 3.3, 8), M(x, y + 0.36, z, 0, 0.5, Math.PI / 2), vary('#1f1c22', 0.02)); api.collider([x, z, 0.9]); }
  C.tin = add(b => { b.add(box(0.2, 0.09, 0.14), M(0, 0.045, 0), vary('#8f9aa4', 0.05), { round: true }); b.add(box(0.21, 0.02, 0.15), M(0, 0.1, 0, 0, 0, 0.12), vary('#b0bcc6', 0.05)); }, DEN[0] + 0.9, 0.02, DEN[1] + 0.7);
  C.gift = add(pebbleFill('#c9742e', 1.2), LEDGE[0] + 0.5, 0.04, LEDGE[1] + 0.2);
  /* the ledge above: a shelf of rock in the open */
  stone(S, LEDGE[0], Y(...LEDGE) + 0.05, LEDGE[1], 1.5, 0.14, vary('#b3a492', 0.05));
  /* ---- the ring of pale mushrooms, there again */
  paleRing(S, Y, RING[0], RING[1], 0.62, 11);
  /* ---- what is seen with my eyes too far open: a fire in the ring of logs, and everyone round it */
  vfire = makeFire({ scale: 0.7, halo: 0.6, sparks: 16 }); vfire.position.set(FX, Y(FX, FZ) + 0.05, FZ); api.group.add(vfire);
  WHO.forEach((id, i) => { const a = (i + 1) / 9 * 6.283; api.founder(id, { at: [FX + Math.sin(a) * 2.7, FZ + Math.cos(a) * 2.7], pose: 'sit', solid: 1, when: () => C.ringOn }); });
  bat = bats(13); api.group.add(bat);
  /* her. Always at the shelves or the crocks, and never seen to cross between them */
  C.ilse = api.founder('ilse', { at: ILSE, face: [ILSE[0] + 0.3, SHELF], pose: 'stand', place: 'cave', alt: [ILSE2] });

  /* ---- inside. One mesh of rock, one of everything that never moves, and a few small things that do */
  const room = api.room(), radd = (fill, x, y, z, ink = INKTHIN, mat) => { const m = made(fill, ink, mat); m.position.set(x, y, z); room.add(m); return m; };
  room.add(caveShell(RX, 1.0, 0, 9.6, 4.0, 5.7));
  day = daylight(293.75, 0, 0, 2.5, 2.6); room.add(day.mesh); room.add(day.spill);
  const plank = shade2('#5a4636', '#8a6e52', 0, 2), jarC = ['#b98a4a', '#8a3a4a', '#6a8a3a', '#c9a23a', '#7a4a6a', '#a85a2a', '#d6c48a'];
  room.add(made(b => {
    b.add(cyl(1, 1, 0.12, 26), M(RX, -0.06, 0, 0, 0, 0, 9.5, 1, 5.7), q => new THREE.Color('#5d5a60').multiplyScalar(0.9 + 0.12 * Math.sin(q.x * 2.1) * Math.cos(q.z * 1.7)));
    /* her shelves, and what stands on them */
    for (const h of [0.45, 0.95, 1.45]) b.add(box(6.4, 0.05, 0.46), M(RX, h, SHELF), plank);
    for (const x of [-3.15, -1.05, 1.05, 3.15]) b.add(box(0.07, 1.6, 0.4), M(RX + x, 0.8, SHELF), plank);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 17; i++) { const x = RX - 3.0 + i * 0.37, h = 0.475 + r * 0.5; if ((r == 1 && Math.abs(x - LAMP[0]) < 0.3) || (r == 0 && Math.abs(x - JAR[0]) < 0.34) || (i * 7 + r * 3) % 11 == 0) continue;
      api.jar(null, { into: b, at: M(x + rr(-0.03, 0.03), h, SHELF + 0.06 + rr(-0.04, 0.04), 0, rnd() * 6, 0), fill: jarC[(i * 3 + r * 5) % jarC.length], s: rr(0.95, 1.15) }); }
    /* the slate on its nail */
    b.add(box(0.03, 0.34, 0.46), M(SLATE[0] + 0.1, SLATE[1], SLATE[2] + 0.1, 0, -0.55, 0), vary('#34363e', 0.03)); for (let i = 0; i < 3; i++) b.add(box(0.008, 0.02, 0.3 - i * 0.05), M(SLATE[0] + 0.075, SLATE[1] + 0.09 - i * 0.08, SLATE[2] + 0.115, 0, -0.55, 0), vary('#e9e4d8', 0.02));
    /* the spring box: stone on three sides, a board half over it, and the line the water has drawn down the wall */
    for (const [dx, dz, w, d] of [[0, -0.5, 1.3, 0.16], [0, 0.5, 1.3, 0.16], [-0.6, 0, 0.16, 1.0], [0.6, 0, 0.16, 1.0]]) b.add(box(w, 0.46, d), M(BOX[0] + dx, 0.23, BOX[1] + dz), grey, { round: true });
    b.add(box(0.7, 0.04, 1.1), M(BOX[0] + 0.32, 0.49, BOX[1], 0, 0.05, 0), plank);
    b.add(box(0.16, 2.6, 0.02), M(BOX[0] - 0.3, 1.8, BOX[1] + 1.05, 0.5, 0, 0.03), vary('#2c3a48', 0.04)); b.add(box(0.05, 2.2, 0.02), M(BOX[0] - 0.12, 1.7, BOX[1] + 1.0, 0.5, 0, -0.04), vary('#8fa4a8', 0.05));
    /* the salt slab, and the row of crocks */
    b.add(box(1.1, 0.5, 0.7), M(SALT[0], 0.25, SALT[1] + 0.3), grey, { round: true }); b.add(cyl(0.2, 0.14, 0.1, 9), M(SALT[0] - 0.2, 0.55, SALT[1] + 0.25), vary('#8a735a', 0.05)); b.add(new THREE.ConeGeometry(0.17, 0.14, 8), M(SALT[0] - 0.2, 0.66, SALT[1] + 0.25), vary('#f1efe8', 0.02));
    api.crock({ into: b, at: M(CROCK[0], 0, CROCK[1] + 0.45), s: 1.25 });
    for (let i = 0; i < 6; i++) api.crock({ into: b, at: M(ROW[0] - 1.3 + i * 0.5, 0, ROW[1] + (i % 2) * 0.22, 0, rnd() * 6, 0), s: rr(1.0, 1.3), col: i % 2 ? '#a89a7a' : '#b9a88a' });
    for (let i = 0; i < 12; i++) b.add(ball(1, 1), M(ROW[0] - 1.3 + rr(-0.12, 0.12), 0.2 + rr(0, 0.22), ROW[1] - 0.2, 0, 0, 0, 0.02, 0.012, 0.006), vary('#f1efe8', 0.02));        /* the white bloom on the first crock */
    /* the store: a plank door in the east end, gnawed at one corner; a sack, an open crock, a hook in the roof */
    b.add(box(0.12, 1.9, 1.7), M(STORE[0] + 0.45, 0.95, 0), plank, { round: true }); for (const z of [-0.42, 0, 0.42]) b.add(box(0.03, 1.85, 0.02), M(STORE[0] + 0.38, 0.95, z), vary('#3a2c26', 0.03));
    b.add(box(0.05, 0.08, 1.5), M(STORE[0] + 0.37, 1.3, 0), vary('#4a3a30', 0.04)); b.add(box(0.05, 0.08, 1.5), M(STORE[0] + 0.37, 0.5, 0), vary('#4a3a30', 0.04));
    b.add(ball(1, 1), M(STORE[0] + 0.4, 0.02, GNAW[1] + 0.05, 0, 0, 0, 0.1, 0.11, 0.14), vary('#17151d', 0.01), { round: true });
    for (const s of [-1, 1]) b.add(box(0.5, 2.1, 0.3), M(STORE[0] + 0.5, 1.05, s * 1.05), grey, { round: true });
    api.crock({ into: b, at: M(OPEN[0], 0, OPEN[1]), s: 1.3, col: '#a89a7a' });
    b.add(cyl(0.012, 0.012, 0.5, 4), M(HOOK[0], 2.75, HOOK[1]), vary('#3a3438', 0.03)); b.add(new THREE.TorusGeometry(0.06, 0.012, 4, 8, 4), M(HOOK[0], 2.46, HOOK[1], 0, 0.5, 2.3), vary('#3a3438', 0.03));
    /* a bed of sacking against the store wall, for someone who does not sleep */
    b.add(box(1.7, 0.1, 0.7), M(SBED[0] + 0.4, 0.05, SBED[1] + 1.6, 0, 0.2, 0), vary('#b9a88a', 0.08), { round: true });
    /* a peg by the door, and a coat on it; and beside the store one smooth face of rock */
    b.add(cyl(0.015, 0.02, 0.14, 5), M(STORE[0] + 0.2, 1.72, 1.15, 0, 0, Math.PI / 2), plank); b.add(box(0.1, 0.8, 0.4), M(STORE[0] + 0.14, 1.3, 1.15, 0, 0, 0.04), shade2('#3f4a5a', '#6a7a8a', 0.9, 1.7), { round: true });
    b.add(box(0.3, 2.6, 2.9), M(WALL[0] + 0.2, 1.3, WALL[1], 0, 0.16, 0), shade2('#77706a', '#a89c8c', 0, 2.6), { round: true });
    /* what one slow drip has built on the floor: a pale knuckle of stone in a dark wet ring */
    b.add(cyl(0.3, 0.32, 0.012, 12), M(KNOB[0], 0.006, KNOB[1], 0, 0, 0, 1, 1, 0.85), vary('#3c3e48', 0.03)); b.add(ball(1, 1), M(KNOB[0], 0.03, KNOB[1], 0, 0, 0, 0.12, 0.07, 0.11), vary('#d6d0c2', 0.03), { round: true }); b.add(ball(1, 1), M(KNOB[0] + 0.01, 0.09, KNOB[1], 0, 0, 0, 0.055, 0.07, 0.05), vary('#e6e0d2', 0.03), { round: true });
  }));
  C.water = radd(b => b.add(box(1.05, 0.02, 0.85), M(0, 0, 0), vary('#3a5a6a', 0.04)), BOX[0], 0.36, BOX[1], null, paintMat({ glow: 0.2 }));
  C.fishIn = radd(b => { b.add(ball(1, 1), M(0, 0, 0, 0, 0.5, 0, 0.14, 0.04, 0.09), shade2('#4C6A33', '#86964a', -0.03, 0.04), { round: true }); }, BOX[0] - 0.2, 0.39, BOX[1] + 0.05);
  C.weight = radd(b => { b.add(cyl(0.2, 0.2, 0.03, 10), M(0, 0, 0), vary('#e6dcc4', 0.03)); b.add(ball(1, 1), M(0, 0.08, 0, 0, 0.4, 0, 0.11, 0.07, 0.1), vary('#8f8a84', 0.06), { round: true }); b.add(new THREE.TorusGeometry(0.21, 0.012, 4, 12), M(0, -0.02, 0, Math.PI / 2, 0, 0), vary('#c9b47a', 0.05)); }, CROCK[0], 0.5, CROCK[1] + 0.45);
  lamp = api.lamp(LAMP[0], LAMP[1], LAMP[2]); room.add(lamp);
  C.jar = api.jar('PLUMS', { s: 1.3, fill: '#6a2a4a' }); C.jar.position.set(JAR[0], JAR[1] - 0.02, JAR[2] + 0.1); room.add(C.jar);
  /* the three things that could keep a mouse out, each where it waits and where it ends */
  C.wedge = radd(b => b.add(ball(1, 1), M(0, 0, 0, 0, 0.3, 0, 0.2, 0.07, 0.16), vary('#a39a8c', 0.06), { round: true }), WEDGE[0], 0.07, WEDGE[1]);
  C.lid = radd(b => { b.add(cyl(0.25, 0.25, 0.04, 11), M(0, 0, 0), vary('#7c6650', 0.05)); b.add(cyl(0.05, 0.06, 0.05, 6), M(0, 0.04, 0), vary('#6a5244', 0.05)); }, LID[0], 0.3, LID[1] + 0.5);
  C.bask = radd(b => { b.add(new THREE.CylinderGeometry(0.3, 0.22, 0.34, 10, 1, true), M(0, 0, 0), shade2('#8a7a4a', '#c9b47a', -0.2, 0.2)); b.add(cyl(0.22, 0.22, 0.02, 10), M(0, -0.17, 0), vary('#8a7a4a', 0.06)); b.add(new THREE.TorusGeometry(0.28, 0.012, 4, 10, Math.PI), M(0, 0.17, 0), vary('#6a5a3a', 0.06)); }, BASK[0], 1.2, BASK[1], INKTHIN, paintMat({ side: THREE.DoubleSide }));
  C.sack = radd(b => { b.add(ball(1, 1), M(0, 0.26, 0, 0, 0, 0, 0.26, 0.3, 0.24), shade2('#a8946a', '#d6c8a0', 0, 0.55), { round: true }); b.add(cyl(0.05, 0.09, 0.14, 6), M(0, 0.58, 0), vary('#c9b88a', 0.05)); }, SACK[0], 0, SACK[1]);
  /* the far wall, which the dark keeps to itself until my eyes have learned it: hands, pressed in ochre, at every height */
  C.marks = radd(b => { for (let i = 0; i < 15; i++) { const m = M(0, 0.45 + ((i * 7) % 5) * 0.4 + rr(0, 0.25), -1.25 + i * 0.178 + rr(-0.04, 0.04), 0, -Math.PI / 2, rr(-0.5, 0.5));
      const s = i == 8 ? 1.7 : i == 3 ? 0.7 : rr(1.1, 1.6), col = vary(i % 4 == 0 ? '#e6dcc4' : i % 3 ? '#c9742e' : '#a85a3a', 0.06), q = { add: (g, mm, c, o) => b.add(g, new THREE.Matrix4().multiplyMatrices(m, mm), c, o) }; api.handMark(q, s, col); } }, WALL[0] + 0.03, 0, WALL[1], null, paintMat({ glow: 0.2, side: THREE.DoubleSide })); C.marks.rotation.y = 0.16;

  api.place('cave', { groups: [room], room: 'cave', dark: 1, fp: true, step: 'stone', ear: EAR, mood: 'cave', floor: () => 0, bounds: { x0: 295.0, x1: 308.7, z0: -4.3, z1: 4.3 },
    colliders: [[BOX[0], BOX[1], 0.95], [SALT[0], SALT[1] + 0.3, 0.75], [CROCK[0], CROCK[1] + 0.45, 0.4], [OPEN[0], OPEN[1], 0.4], [ROW[0] - 1, ROW[1], 0.5], [ROW[0], ROW[1], 0.5], [ROW[0] + 1, ROW[1], 0.5]],
    walls: [p => { const dx = (p.x - RX) / 7.9, dz = p.z / 4.25, d = Math.hypot(dx, dz); if (d > 1) { p.x = RX + dx / d * 7.9; p.z = dz / d * 4.25; } if (p.z < SHELF + 0.75 && Math.abs(p.x - RX) < 3.5) p.z = SHELF + 0.75; }] });
  api.bed('c', [['loop_wind_1', 0.16, 0.8]]); api.bed('cave', [['c_drips_1', 0.1, 0.7]]);
  api.heldModel('the dry tinder', b => { for (let i = 0; i < 5; i++) b.add(box(0.09, 0.006, 0.02), M(rr(-0.02, 0.02), 0.03 + i * 0.008, rr(-0.02, 0.02), 0, rnd() * 3, rr(-0.3, 0.3)), vary(i % 2 ? '#e6dcc4' : '#c9b47a', 0.06)); }, { pos: [0, 0.03, -0.04] });
  api.heldModel('the flat stone', b => b.add(ball(1, 1), M(0, 0.02, 0, 0, 0.4, 0, 0.09, 0.03, 0.075), vary('#a39a8c', 0.08), { round: true }), { two: true, pos: [-0.14, 0.04, -0.1] });
  C.glow = [0, 1].map(i => api.glowSlot(...(i ? [1, 0.86, 0.6] : [0.9, 0.9, 0.82]))); C.warmGlow = api.glowSlot(1, 0.66, 0.36);

  /* ---- things to look closer at, outdoors. All still, all baked into the region's two meshes. Made last, so nothing
     made before them moves */
  api.tree(MOSS[0], MOSS[1], 1.25, { fine: true, straight: true, tr: 0.3 }); mossOn(S, MOSS[0], Y(...MOSS) - 0.1, MOSS[1], 0.36, 0, -1, 16);
  { /* an ant hill thatched with needles, and a line of ants going in */
    const [x, z] = ANTS, y = Y(x, z); S.add(new THREE.ConeGeometry(0.62, 0.5, 9), M(x, y + 0.22, z, 0.04, 0, -0.05), shade2('#6a4e36', '#a8875a', y, y + 0.5));
    for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, k = rr(0.15, 0.95); S.add(box(0.07, 0.006, 0.008), M(x + Math.cos(a) * 0.6 * k, y + 0.47 * (1 - k) + 0.03, z + Math.sin(a) * 0.6 * k, 0, -a, -0.65), vary(i % 3 ? '#8a6a46' : '#c2a878', 0.12)); }
    for (let i = 0; i < 9; i++) { const k = i / 8; S.add(ball(1, 0), M(x - 0.3 - k * 1.5, Y(x - 0.3 - k * 1.5, z + 0.3 + Math.sin(k * 5) * 0.12) + 0.02 + (k < 0.15 ? 0.12 : 0), z + 0.3 + Math.sin(k * 5) * 0.12, 0, 0, 0, 0.016, 0.01, 0.01), vary(i % 3 == 1 ? '#efe6d2' : '#2a2022', 0.04)); } }
  { /* an old fir: a brown dry floor under it, and dead twigs low on the trunk that its own boughs keep out of the rain */
    const [x, z] = FIR, y = Y(x, z); api.pine(x, z, 1.5);
    S.add(ball(1, 1), M(x, y - 0.03, z, 0, 0, 0, 2.2, 0.09, 2.1), vary('#8a6a46', 0.1), { round: true });
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.3, l = rr(0.45, 0.85), h = 0.7 + i * 0.13; S.add(cyl(0.005, 0.012, l, 4), M(x + Math.cos(a) * (0.2 + l * 0.42), y + h, z + Math.sin(a) * (0.2 + l * 0.42), Math.sin(a) * 1.35, 0, -Math.cos(a) * 1.35), vary('#a39a8c', 0.08)); } }
  C.wonder = api.glowSlot(0.9, 1, 0.82);
}

function sync(f, api) {
  if (!C.top) return;
  if (f.c_cairnSet) { C.top.position.set(SHORT[0], C.short, SHORT[1]); C.top.scale.setScalar(0.9); } else { C.top.position.set(...C.topAt); C.top.scale.setScalar(1); }
  C.tin.position.set(...(f.c_hid_log ? [LOG[0] + 1.5, Y(LOG[0] + 1.5, LOG[1] + 0.9) + 0.02, LOG[1] + 0.9] : [DEN[0] + 0.9, Y(DEN[0] + 0.9, DEN[1] + 0.7) + 0.02, DEN[1] + 0.7])); C.tin.visible = !!f.c_found;
  C.gift.visible = !!f.sleptLedge;
  C.fishIn.visible = !!f.c_boxed && !f.c_packed; C.weight.visible = !!f.c_packed; C.marks.visible = !!f.sense_dark;
  C.wedge.position.set(...(f.c_st_stone ? [STORE[0] + 0.22, 0.09, GNAW[1]] : [WEDGE[0], 0.07, WEDGE[1]])); C.wedge.rotation.z = f.c_st_stone ? 1.2 : 0; C.wedge.visible = !f.c_has_stone || !!f.c_st_stone;
  C.lid.position.set(...(f.c_st_lid ? [OPEN[0], 0.46, OPEN[1]] : [LID[0], 0.3, LID[1] + 0.5])); C.lid.rotation.x = f.c_st_lid ? 0 : 1.1; C.lid.visible = !f.c_has_lid || !!f.c_st_lid;
  C.bask.position.set(...(f.c_st_basket ? [HOOK[0], 2.0, HOOK[1]] : [BASK[0], 1.2, BASK[1]])); C.bask.visible = !f.c_has_basket || !!f.c_st_basket;
  C.sack.visible = !f.c_st_lid; C.sack.position.set(...(f.c_st_basket ? [HOOK[0], 1.84, HOOK[1]] : [SACK[0], 0, SACK[1]])); C.sack.scale.setScalar(f.c_st_basket ? 0.8 : 1);
  lamp.visible = !f.lampTaken || !!f.c_dawn;
  if (api.S.ch == 3) api.rain(!!f.c_rain && !f.c_dry, 0.75);
}

/* ---- what is seen if I eat one. Night first, then the three things STORY.md section 8 names, then first light.
   I may look but not walk; I am carried. With reduced motion nothing drifts. */
function eat(api) {
  C.vs = 0; C.vt = performance.now(); api.rain(false); api.phase('night', 0.01); api.setMood('night', 5);
  api.vision('mushroom', { sec: 78, say: ["Night comes down early, like a lid.", "The trees lean in. They are one tree. I had been counting it as many.",
    "The trail is a pencil line, and someone is drawing it just ahead of my feet.", "I cannot see the hand that draws. It does not seem to need watching.",
    "The ring of logs is full. Firelight on every face.", "They turn to look at me, and every face is my own. Then they are themselves again, and nobody mentions it."],
    scene(api, k) {
      const now = performance.now(), dt = Math.min(0.1, (now - C.vt) / 1000); C.vt = now; const st = k < 0.33 ? 0 : k < 0.6 ? 1 : 2;
      if (st != C.vs) { C.vs = st;
        if (st == 1) { api.enter('out', { x: api.pathX(24), z: 24, yaw: 0, veil: false }); api.setMood('night', 0.01); api.drawnTrail(true); }
        if (st == 2) { api.drawnTrail(false); C.ringOn = true; api.enter('out', { x: FX + 0.1, z: FZ + 5.9, yaw: 0, veil: false }); api.setMood('night', 0.01); } }
      if (st == 1 && !RM) { P.z -= dt * 0.7; P.x = api.pathX(P.z); }
      if (st == 2 && k > 0.76 && !C.faced) { C.faced = 1; api.faces(true); api.swell(0.07, 8, 2); }
    },
    then(api) {
      C.ringOn = false; C.faced = 0; C.vs = -1; api.S.day = (api.S.day || 1) + 1; api.phase('first', 0.01);
      ['c_dawn', 'c_dry', 'sense_dark', 'clue_12'].forEach(k => api.set(k));
      api.enter('out', { x: RING[0] + 1.3, z: RING[1] + 0.9, yaw: -1.2, veil: false }); api.sync(); api.save && api.save();
      api.write(["{note:first light} I am lying in the leaves beside the ring, with a mouth like a dry creek bed.", "Whatever that was, it was not wisdom. A door was left open, and there was a draught.",
        "One thing stays. The ring of logs, full, and one log nobody was sitting on.", "The woods have edges this morning that they did not have. Even the shade under the trees is made of something."]);
    } });
}

const QN = { ilse: 'What is she getting ready for?', plums: 'Who wrote PLUMS on a jar, if not her?', pim: 'Who is the child waiting for?',
  ants: 'Where are the ants all going, with the sky still blue?', fir: 'Why is the ground under this tree as dry as a floor?', breath: 'Did the cave warm in the night, or did the morning go cold?', knob: 'How many drops does it take to build a thumb of stone?' };
const R = {
  wedge: { set: ['c_st_stone', 'c_stored'], sfx: [['c_stone_1', 0.3, 0.9], ['arc_stone_2', 0.2, 0.8, 0.3]], do: a => a.carry(null), say: ["I turn the stone on its edge and heel it into the gnawed corner until it will not rock.", "A mouse can chew a plank. I have never heard of one chewing a stone."] },
  lid: { set: ['c_st_lid', 'c_stored'], sfx: [['cloth_1', 0.3, 0.7], ['c_lid_1', 0.34, 0.9, 0.6]], say: ["I tip the grain out of the sack into the empty crock, a hiss like rain, and set the lid on. It turns a little and drops home.", "A sack is only a tablecloth to a mouse. A lid that fits is a locked door."] },
  hang: { set: ['c_st_basket', 'c_stored'], sfx: [['cloth_1', 0.3, 0.8], ['creak_2', 0.2, 1.1, 0.5]], say: ["The sack goes into the basket and the basket onto the hook. It turns once, slowly, a hand below the roof and a stride from any wall.", "Nothing that small can cross that much air."] }
};
const stored = (f, api) => { const way = api.solved('c_store');
  return { set: 'hands_ash', say: [way == 'stone' ? { say: "Stone. Good. Stone is certain. I will check it tonight. And in the morning." } : way == 'lid' ? { say: "A lid that fits. Yes. I should have a spare. I should have two spares." } : { say: "Hung. Oh, that is clever. Unless the hook goes. Does a hook go? I will look at the hook." },
    "She is pleased for the length of one breath. I watch the next worry arrive and sit down in her face."] }; };
const lit = (f, api) => ({ set: ['c_lit', 'hands_ash'], take: 'the dry tinder', sfx: [['cloth_1', 0.12, 2.2], ['cloth_1', 0.12, 2.3, 0.3], ['blow_1', 0.2, 0.7, 1.2], ['fire_catch_1', 0.4, 1, 2.1]], do: a => a.swell(0.05, 7, 2),
  say: ["Under the lip of the rock the ground is dry in a shape like a held breath. I kneel with my back to the rain and my coat open like a wing.",
    f.c_tin_fir ? "Dead twigs from under the fir, grey and thin as wire. They take the ember with a small dry crackle, as if they had never heard of rain." : f.c_tin_snag ? "Slivers from the heart of the dead tree, thin as a fingernail. They take the ember as if they had been waiting all year to be asked." : "Bark and shavings from the niche. They take the ember at once. Whoever stocked that shelf has been rained on before.",
    "A small fire, and the whole wet evening arranged round it. My hands are grey with ash to the wrist."] });
const found = (f, api) => ({ set: ['c_found', 'clue_10', api.solved('c_hide') == 'pebble' ? 'c_hid_log' : 'c_hid_den'], sfx: [['c_tin_1', 0.3, 1], ['c_tin_1', 0.2, 1.2, 0.5]], ask: 'pim', do: a => { C.pim = a.pim([P.x - 7, Y(P.x - 7, P.z + 5) + 0.8, P.z + 5], 'laugh'); },
  say: [f.c_hid_log ? "Inside the hollow log, as far in as a small arm reaches, a tin." : "Under the roots, where a fox would sleep, a tin.",
    "A blue feather. A snail shell. A bent spoon, polished.", "And a flat pebble with a figure painted on it, very tall. She has given it very large feet.", "The paint is not dry. She has been watching me all day, and she paints fast.",
    { say: "You walked right past it. It was a good hiding place, then." }, "A child's voice, pleased, from nowhere I can point to. I put everything back the way it was. The lid goes on with a small tin cough."] });
const wakeUp = extra => ({ set: ['c_dawn', 'c_dry', 'sense_dark'].concat(extra.set || []), say: extra.say });

region('c_caves', {
  chapter: 3, title: 'Caves and secret places', zone: 'c', founders: ['ilse'],
  start: { place: 'out', x: streamX(-85) + 5.2, z: -85, yaw: -1.4, phase: 'afternoon' },
  canon: ['c_up', 'c_ridge', 'c_pebSeen', 'c_cairnSet', 'c_seen', 'c_coldFelt', 'c_inside', 'c_met', 'c_warm', 'c_boxed', 'c_salted', 'c_packed', 'clue_4', 'clue_6', 'c_mouseSeen', 'c_has_stone', 'c_st_stone', 'c_stored', 'clue_8', 'c_asked', 'shed_fear', 'lampLeft',
    'c_rain', 'c_tinder', 'c_tin_shelf', 'c_lit', 'hands_ash', 'c_dry', 'batStay', 'c_trailC', 'c_found', 'c_hid_den', 'clue_10', 'c_ring', 'mushroomLeft', 'c_night', 'sleptMouth', 'c_dawn', 'sense_dark', 'c_shape', 'grow_store', 'c_gone'],
  glyphs: {
    cold: '<path d="M6 8h18c5 0 8 3 8 7s-3 6-7 6"/><path d="M6 16h10"/><path d="M12 24v10M8 30l4 4 4-4M24 26v8M21 31l3 3 3-3"/>',
    drip: '<path d="M20 4v14"/><path d="M20 22c-4 5-5 7-5 9a5 5 0 0 0 10 0c0-2-1-4-5-9z"/><path d="M8 36h24"/>',
    mouse: '<path d="M6 8h28v24H6z"/><path d="M6 32c0-6 3-9 8-9"/><path d="M14 23c2 2 2 6 0 9"/><path d="M24 30a4 3 0 1 1 8 0M32 30l3 2"/>',
    salt: '<path d="M11 12h18l-2 22H13z"/><path d="M9 12h22"/><path d="M15 18l2 2M22 17l2 2M18 24l2 2M24 26l1 1M15 28l1 1"/><path d="M20 3v5"/>',
    bat: '<path d="M4 16c4-4 8-3 10 1l2-3 2 2h4l2-2 2 3c2-4 6-5 10-1c-4 0-5 3-6 6c-2-2-4-2-6 0l-2 4-2-4c-2-2-4-2-6 0c-1-3-2-6-6-6z"/><path d="M12 32h16"/>',
    moss: '<path d="M17 4v32M27 4v32"/><path d="M13 9c-3 2-3 5 0 7M12 19c-4 2-4 6 0 8M14 30c-2 1-2 3 0 4"/>',
    same: '<path d="M5 35c0-13 6-20 15-20s15 7 15 20"/><path d="M13 28h14"/><path d="M20 3v5M9 6l3 4M31 6l-3 4"/>',
    shape: '<path d="M5 34c0-18 6-28 15-28s15 10 15 28"/><path d="M14 30v-5M17 30v-7M20 30v-8M23 30v-7M14 30c0 3 9 3 9 0"/>'
  },
  sounds: ['c_drips_1', 'c_drip_2', 'c_jar_1', 'c_lid_1', 'c_stone_1', 'c_thunder_1', 'c_tin_1', 'c_glass_1', 'loop_wind_1', 'loop_fire_1', 'loop_crickets_1', 'waters_rain_1', 'waters_drip_1', 'arc_stone_1', 'arc_stone_2', 'arc_page', 'cloth_1', 'creak_2', 'blow_1', 'fire_catch_1', 'wood_knock_1', 'splash_1', 'crumble_1',
    'bird_blackbird_1', 'bird_robin_2', 'bird_small_2', 'bird_small_3'],
  signs: {
    c_cold: { glyph: 'cold', note: 'cold air is heavy: it falls out of a cave mouth and lies along the ground. a hole that breathes cold will keep food', at: () => [MOUTH[0] + 0.6, CY + 1.2, MOUTH[1]], when: f => f.c_seen },
    c_drip: { glyph: 'drip', note: 'a dark line down the stone is water that never stops. where it runs the year round, it runs cold', tier: 1, place: 'cave', at: () => [BOX[0], 1.1, BOX[1] + 0.6], when: f => f.c_met },
    c_mouse: { glyph: 'mouse', note: 'a gnawed edge, pale and fresh: a mouse has a door here. a sack will not stop it', tier: 1, place: 'cave', at: () => [STORE[0], 0.5, GNAW[1]], when: f => f.c_packed },
    c_salt: { glyph: 'salt', note: 'a white bloom on a crock is the salt showing. the brine is doing its work under the weight', tier: 2, place: 'cave', at: () => [ROW[0] - 1.3, 0.8, ROW[1] - 0.3], when: f => f.c_packed },
    c_moss: { glyph: 'moss', note: 'moss has no roots to drink with. it keeps to the side of a trunk that stays damp longest, the side the sun does not reach', at: () => [MOSS[0], Y(...MOSS) + 2.2, MOSS[1] - 0.5], when: f => f.c_pebSeen },
    c_same: { glyph: 'same', note: 'a cave keeps one cold the whole year. on a hot day its breath is cold, and on a cold morning it is warm' },
    c_bat: { glyph: 'bat', note: 'bats leave a cave at dusk, all at once. where they pour out, the dark behind goes deep' },
    c_shape: { glyph: 'shape', note: 'the dark is not empty. wait, and it gives up its walls, and what is on them', tier: 3, place: 'cave', at: () => [WALL[0], 1.5, WALL[1]], when: f => f.sense_dark }
  },
  questions: QN,
  build, sync,
  things: {
    c_gate: { p: [GATE[0] - 1.2, 1.0, GATE[1]], r: 1.6, quiet: 1 },
    c_pit: { p: [FX, 0.2, FZ + 3.4], r: 2, flat: 1, quiet: 1 },
    c_peb: { p: [PEB[0], 0.6, PEB[1]], stand: [PEB[0] - 0.9, PEB[1] + 0.6], r: 0.7, puff: 'pale' },
    c_cairn: { p: [SHORT[0], 0.35, SHORT[1]], stand: [SHORT[0] - 0.8, SHORT[1] + 0.8], r: 0.8, puff: 'pale',
      look: f => f.c_cairnSet ? { sfx: [['arc_stone_2', 0.08, 1.4]], say: "It was one stone short when I came. It looks pleased with itself." } : null },
    c_mouthT: { p: [INNER[0], 1.2, INNER[1]], stand: MOUTH, r: 1.6, puff: 'pale' },
    c_handT: { p: [63.9, 1.5, CV[1] + 2.5], stand: [62.5, CV[1] + 2.2], r: 0.7, puff: 'pale', show: f => !!f.c_coldFelt,
      look: { sfx: [['arc_stone_2', 0.08, 1.2]], do: api => api.swell(0.04, 5), say: "The open hand again, cut into the rock beside the door. The stone is colder than the day." } },
    c_niche: { p: [NICHE[0] + 0.1, 1.1, NICHE[1] + 0.1], stand: [NICHE[0] - 1.0, NICHE[1] + 0.2], r: 0.8, puff: 'dust', way: 'shelf', label: 'Reach into the niche in the rock.', show: f => !!f.c_rain && !f.c_tinder,
      use: { set: ['c_tinder', 'c_tin_shelf'], give: 'the dry tinder', sfx: [['arc_page', 0.2, 0.9], ['cloth_1', 0.14, 1.4, 0.3]], say: "A niche in the mouth wall, a hand deep, where rain has never been. Curls of bark, shavings, a twist of dry grass. {note:what the cave keeps dry}" } },
    c_snag: { p: [SNAG[0], 1.3, SNAG[1] + 0.3], stand: [SNAG[0] + 0.3, SNAG[1] + 1.3], r: 1.1, puff: 'dust', way: 'snag', label: 'Split the standing dead tree.', show: f => !!f.c_rain && !f.c_tinder,
      use: { set: ['c_tinder', 'c_tin_snag'], give: 'the dry tinder', sfx: [['wood_knock_1', 0.3, 0.7], ['crumble_1', 0.3, 0.9, 0.4], ['wood_knock_1', 0.24, 0.9, 0.9]], say: ["A dead tree, still standing, silver and streaming. Wood on the ground drinks the rain. Wood that stands sheds it.", "I work my fingers into the long split and pull. The outside is soaked. A thumb in, it is as dry as bread. {note:what the snag keeps dry}"] } },
    c_hearthA: { p: [FIREP[0], 0.2, FIREP[1]], stand: [FIREP[0] - 0.9, FIREP[1] + 0.5], r: 1.0, flat: 1, puff: 'ash', way: 'shelf', label: 'Lay the fire under the lip of the rock.', show: f => !!f.c_tin_shelf && !f.c_lit, use: lit },
    c_hearthB: { p: [FIREP[0], 0.2, FIREP[1]], stand: [FIREP[0] - 0.9, FIREP[1] + 0.5], r: 1.0, flat: 1, puff: 'ash', way: 'snag', label: 'Lay the fire under the lip of the rock.', show: f => !!f.c_tin_snag && !f.c_lit, use: lit },
    c_seat: { p: [FSEAT[0], 0.4, FSEAT[1]], stand: [FSEAT[0] - 0.5, FSEAT[1] + 0.5], r: 0.9, puff: 'dust' },
    /* a third way to a fire in the rain, only there for someone who looked under the fir before the rain came */
    c_firU: { p: [FIR[0] - 0.3, 1.0, FIR[1] + 0.3], stand: [FIR[0] - 1.0, FIR[1] + 1.1], r: 1.1, puff: 'dust', way: 'fir', label: 'Break dead twigs from under the fir.', show: f => !!f.c_rain && !f.c_tinder && !!f.c_sawFir,
      use: { set: ['c_tinder', 'c_tin_fir'], give: 'the dry tinder', sfx: [['wood_knock_1', 0.2, 1.8], ['wood_knock_1', 0.16, 2.1, 0.25], ['wood_knock_1', 0.14, 1.9, 0.5]], say: ["Out in the open the rain is coming down in ropes. Under the fir it is only a mist, and the floor of needles is still brown.", "I snap a fistful of the dead low twigs off the trunk. Dry all the way through. The tree has held its own roof over them for years. {note:what the fir keeps dry}"] } },
    c_hearthC: { p: [FIREP[0], 0.2, FIREP[1]], stand: [FIREP[0] - 0.9, FIREP[1] + 0.5], r: 1.0, flat: 1, puff: 'ash', way: 'fir', label: 'Lay the fire under the lip of the rock.', show: f => !!f.c_tin_fir && !f.c_lit, use: lit },
    /* ---- to look closer at. None of these is ever asked for */
    c_mossT: { p: [MOSS[0], 0.95, MOSS[1] - 0.4], stand: [MOSS[0] - 0.2, MOSS[1] - 1.8], r: 0.8, puff: 'petal',
      look: { set: 'c_sawMoss', sign: 'c_moss', say: f => [f.a_sawMoss ? "Moss again, on the same side of this trunk as on the tree in the first woods. And on the next trunk. And the one after." : "Moss, thick as a sleeve, on one side of this trunk and bare bark on the other. The next trunk is the same. And the one after. Always the same side.",
        "It is the side the sun does not get round to. Moss has no roots to drink with. It lives where the wet stays longest."] } },
    c_antsT: { p: [ANTS[0], 0.3, ANTS[1]], stand: 1.1, r: 0.8, puff: 'dust',
      look: f => !f.c_rain ? { set: 'c_sawAnts', ask: 'ants', say: ["An ant hill as high as my knee, thatched with needles. A line of ants is going in, and every one of them is carrying something pale. None are coming out.", "The sky through the branches is as blue as it was."] }
        : { set: 'c_sawAnts', say: ["The ant hill has shed the rain like a thatched roof. Every needle on it lies pointing down and out.", f.c_sawAnts ? "They were all indoors before the first drop. Maybe they felt it coming. Maybe it was only evening. {note:I do not know}" : "Nothing is moving on it. Everyone is indoors."] } },
    c_firL: { p: [FIR[0] - 0.3, 1.0, FIR[1] + 0.3], stand: [FIR[0] - 1.0, FIR[1] + 1.1], r: 1.1, puff: 'dust', show: f => !f.c_rain || !!f.c_lit,
      look: f => f.c_rain ? { set: 'c_sawFir', say: "Under the fir the needles are still brown. The rain went round it, like a stream round a stone." }
        : { set: 'c_sawFir', ask: 'fir', sfx: [['wood_knock_1', 0.08, 2.2]], say: ["Under this old fir the ground is bare and brown in a circle, soft with needles. Everywhere else is moss and fern.", "Low on the trunk there are dead twigs, grey and thin as wire. I bend one. It snaps clean."] } },
    c_breathT: { p: [BREATH[0], 0.3, BREATH[1]], stand: [BREATH[0] - 0.8, BREATH[1] + 0.5], r: 0.9, flat: 1, puff: 'pale', show: f => !!f.c_dawn,
      look: f => ({ set: 'c_sawBreath', ask: f.c_sawSame ? null : 'breath', sfx: [['blow_1', 0.1, 0.6]], say: ["The ferns lean away from the mouth, as they did. But the air coming out over my feet is warm this morning.", f.c_sawSame ? "The same cold as ever, she said. It is the morning that is colder than the cave." : "Yesterday it was as cold as a stream."] }) },
    c_knobT: { place: 'cave', p: [KNOB[0], 0.14, KNOB[1]], stand: [KNOB[0] + 0.8, KNOB[1] - 0.7], r: 0.5, flat: 1, puff: 'pale', show: f => !!f.c_met,
      look: { set: 'c_sawKnob', ask: 'knob', sfx: [['c_drip_2', 0.3, 1.1]], say: ["Under the slowest drip the floor has grown a pale knuckle of stone, smooth and wet, no taller than my thumb.", "Each drop leaves a little of the hill behind when it goes."] } },
    /* her hiding places: two trails, and either will do */
    c_hc: { p: [HC[0], 0.3, HC[1]], stand: [HC[0] + 0.9, HC[1] + 0.7], r: 0.8, puff: 'pale', way: 'cairn', label: 'Look at the small cairn.', show: f => !!f.c_bats && !f.c_trailC && !f.c_trailP && !f.c_found,
      use: { set: 'c_trailC', sfx: [['arc_stone_2', 0.12, 1.3]], do: a => { C.pim = a.pim([DEN[0] + 2, Y(...DEN) + 0.8, DEN[1] + 1], 'steps'); }, say: ["A small cairn, with all its stones. Beside it, more stones on the ground, in a line, each a little further on.", "It is not a cairn. It is an arrow. It points down through the trees to where an old root has lifted. {note:somebody small has thought this through}"] } },
    c_den: { p: [DEN[0] + 0.4, 0.35, DEN[1] + 0.3], stand: [DEN[0] + 1.5, DEN[1] + 1.1], r: 1.0, puff: 'dust', way: 'cairn', label: 'Reach in under the roots.', show: f => !!f.c_trailC && !f.c_found, use: {} },
    c_hp: { p: [HP[0], 0.1, HP[1]], stand: [HP[0] + 1.0, HP[1] - 0.4], r: 0.9, flat: 1, puff: 'pale', way: 'pebble', label: 'Look at the painted pebble.', show: f => !!f.c_bats && !f.c_trailP && !f.c_trailC && !f.c_found,
      use: { set: 'c_trailP', sfx: [['arc_stone_2', 0.1, 1.5]], do: a => { C.pim = a.pim([LOG[0] + 2, Y(...LOG) + 0.8, LOG[1] - 1], 'steps'); }, say: ["A pebble painted orange, wet and bright as a yolk. A stride on, a yellow one. Then red. Then blue.", "Nobody drops painted pebbles in a line. They go off between the trees toward a fallen log. {note:she wants to be followed. slowly}"] } },
    c_log: { p: [LOG[0] + 1.4, 0.4, LOG[1] + 0.8], stand: [LOG[0] + 2.4, LOG[1] + 1.5], r: 1.0, puff: 'dust', way: 'pebble', label: 'Reach into the hollow log.', show: f => !!f.c_trailP && !f.c_found, use: {} },
    c_ringT: { p: [RING[0], 0.12, RING[1]], stand: [RING[0] + 1.2, RING[1] + 0.8], r: 0.9, flat: 1, puff: 'pale',
      look: f => f.c_ring ? { say: f.mushroom ? "The ring, in daylight. Pale caps in wet leaves. They do not look like anything at all." : "The ring of pale mushrooms. I still do not know them. They are in no hurry to be known." } : null },
    c_ledgeT: { p: [LEDGE[0], 0.3, LEDGE[1]], r: 1.4, flat: 1, quiet: 1 },
    /* ---- inside */
    c_door: { place: 'cave', p: [DOOR[0] - 0.4, 1.2, DOOR[1]], stand: [DOOR[0] + 0.9, DOOR[1]], r: 1.4, puff: 'pale' },
    c_ilse: { place: 'cave', p: [ILSE[0], 1.2, ILSE[1]], stand: [ILSE[0] - 0.4, ILSE[1] + 1.9], r: 1.2, quiet: 1 },
    c_lampT: { place: 'cave', p: [LAMP[0], LAMP[1] + 0.1, LAMP[2]], stand: [LAMP[0] + 0.1, SHELF + 1.0], r: 0.5, puff: 'spark', show: f => !f.lampTaken || !!f.c_dawn },
    c_boxT: { place: 'cave', p: [BOX[0], 0.5, BOX[1]], stand: [BOX[0] + 0.4, BOX[1] - 1.3], r: 0.9, puff: 'pale',
      look: f => f.c_dawn ? { set: 'c_sawSame', sign: 'c_same', sfx: [['splash_1', 0.1, 1.3]], do: api => api.voice('ilse', 'low', E(ILSE[0], 1.4, ILSE[1])),
        say: ["I put my hand in the spring box. As cold as yesterday, to the hair.", { say: "Same cold, summer and winter. It is the days that move about. The cave stays where it is." }, f.c_sawBreath ? "So nothing in here warmed in the night. The morning outside went colder than the cave, and the cave felt warm." : null] }
        : f.c_boxed ? { say: "The water in the spring box is cold enough to hurt. It was this cold before I came." } : null },
    c_saltT: { place: 'cave', p: [SALT[0] - 0.2, 0.7, SALT[1] + 0.25], stand: [SALT[0] - 0.1, SALT[1] - 0.9], r: 0.6, puff: 'pale' },
    c_crockT: { place: 'cave', p: [CROCK[0], 0.55, CROCK[1] + 0.45], stand: [CROCK[0], CROCK[1] - 0.6], r: 0.6, puff: 'pale', wob: () => C.weight },
    c_rowT: { place: 'cave', p: [ROW[0] - 0.4, 0.6, ROW[1]], stand: [ROW[0] - 0.5, ROW[1] - 1.3], r: 0.9, puff: 'pale', show: f => !!f.c_packed,
      look: { sign: 'c_salt', sfx: [['c_lid_1', 0.1, 1.2]], say: ["A row of crocks, each with its stone on its lid. On the shoulder of the first, a white bloom like frost.", "Chalked on the wall above them, in her small square hand:", { l: "The brine itself is the protection." }] } },
    c_slateT: { place: 'cave', p: [SLATE[0], SLATE[1], SLATE[2]], stand: [SLATE[0] - 0.9, SHELF + 1.2], r: 0.5, puff: 'pale', show: f => !!f.c_met,
      look: { sfx: [['arc_page', 0.1, 0.8]], say: ["A slate on a nail, at the end of the shelf where the gathered things are put down.", { l: "Not pretty sure. Not it looks like. Certain." }, "Under it someone has drawn a line, hard enough to score the slate."] } },
    c_gnaw: { place: 'cave', p: [STORE[0] + 0.2, 0.25, GNAW[1]], stand: [STORE[0] - 1.1, GNAW[1] + 0.1], r: 0.6, puff: 'dust' },
    c_wedgeT: { place: 'cave', p: [WEDGE[0], 0.2, WEDGE[1]], stand: [WEDGE[0] + 0.9, WEDGE[1] - 0.6], r: 0.6, flat: 1, puff: 'dust', way: 'stone', label: 'Lift the flat stone by the spring.', show: f => !!f.c_mouseSeen && !f.c_has_stone && !f.c_has_lid && !f.c_has_basket && !f.c_stored,
      use: { set: 'c_has_stone', sfx: [['arc_stone_1', 0.24, 0.8]], do: a => a.carry('the flat stone'), say: "A flat stone by the spring box, the size of a loaf and twice the weight." } },
    c_gapT: { place: 'cave', p: [STORE[0] + 0.2, 0.25, GNAW[1]], stand: [STORE[0] - 1.1, GNAW[1] + 0.1], r: 0.7, puff: 'dust', way: 'stone', label: 'Wedge the gnawed corner shut.', show: f => !!f.c_has_stone && !f.c_stored, use: () => R.wedge },
    c_lidT: { place: 'cave', p: [LID[0], 0.4, LID[1] + 0.4], stand: [LID[0] - 0.2, LID[1] - 0.8], r: 0.6, puff: 'dust', way: 'lid', label: 'Take the spare lid.', show: f => !!f.c_mouseSeen && !f.c_has_stone && !f.c_has_lid && !f.c_has_basket && !f.c_stored,
      use: { set: 'c_has_lid', sfx: [['c_lid_1', 0.3, 1.1]], say: "A stoneware lid, leaning against the last crock. It has a lip on the underside, ground to fit." } },
    c_openT: { place: 'cave', p: [OPEN[0], 0.55, OPEN[1]], stand: [OPEN[0] - 1.0, OPEN[1] + 0.3], r: 0.7, puff: 'pale', way: 'lid', label: 'Tip the grain into the empty crock.', show: f => !!f.c_has_lid && !f.c_stored, use: () => R.lid },
    c_baskT: { place: 'cave', p: [BASK[0], 1.2, BASK[1]], stand: [BASK[0] - 0.3, BASK[1] + 1.0], r: 0.6, puff: 'dust', way: 'basket', label: 'Take down the basket.', show: f => !!f.c_mouseSeen && !f.c_has_stone && !f.c_has_lid && !f.c_has_basket && !f.c_stored,
      use: { set: 'c_has_basket', sfx: [['cloth_1', 0.3, 0.9]], say: "A basket with a hoop handle, hung on the wall. In the roof by the store, an iron hook that has nothing on it." } },
    c_hookT: { place: 'cave', p: [HOOK[0], 2.0, HOOK[1]], stand: [HOOK[0] - 0.9, HOOK[1] - 0.3], r: 0.7, puff: 'dust', way: 'basket', label: 'Hang the sack from the hook.', show: f => !!f.c_has_basket && !f.c_stored, use: () => R.hang },
    c_jarT: { place: 'cave', p: [JAR[0], JAR[1] + 0.12, JAR[2] + 0.1], stand: [JAR[0], SHELF + 1.0], r: 0.45, puff: 'pale', wob: () => C.jar },
    c_wallT: { place: 'cave', p: [WALL[0], 1.4, WALL[1]], stand: [WALL[0] - 2.2, WALL[1] + 0.7], r: 1.4, puff: 'pale' },
    c_coat: { place: 'cave', p: [STORE[0] + 0.1, 1.3, 1.15], stand: [STORE[0] - 1.1, 0.5], r: 0.5, puff: 'dust', show: f => !!f.sleptStore,
      look: { sfx: [['cloth_1', 0.2, 0.8]], say: "A coat on a peg by the store. Grey blue, long, worn pale at the cuffs. Whoever it belongs to is not cold tonight." } }
  },
  spots: [
    { id: 'c_logs', at: [FX, FZ + 2], r: 5, when: f => !f.c_inside, say: "The ring of logs. Six of them. The dew has found every one." },
    { id: 'c_hush', at: [40, -3], r: 5, when: f => !f.c_inside, do: api => { C.pim = api.pim([46, Y(46, 4) + 0.8, 4], 'hum'); }, say: "The east woods are older than the first woods, and closer together. Someone small is humming, off to the right. When I turn, it is off to the left." },
    { id: 'c_ringSee', at: RING, r: 4.5, when: f => !f.c_bats, say: ["Pale caps in the leaf litter, in a ring as round as a plate. The ring from the first woods. It cannot be the same ring.", "I do not know them. I leave them where they are."] }
  ],
  steps: [
    /* ---- the climb back, the ridge, the east woods */
    { id: 'c_wake', auto: 2.2, wait: 1, need: ['take the fish to Ilse', 'under the east hill, he said, where it is cold'],
      say: ["The fish are cold against my ribs, wrapped in their dock leaves. Fish do not keep. That is the whole trouble with fish.", "East, then. Back up the slope, along the ridge, and into the trees on the other side."] },
    { id: 'c_climb', t: 'c_gate', near: 6, via: 'slope', delay: D, label: 'Climb back to the gate.', set: 'c_up',
      say: "The slope is longer going up. At the gate both latches are down, and nobody is leaning on it." },
    { id: 'c_ridge', t: 'c_pit', near: 6, via: 'trail', delay: D, label: 'Go along the ridge, to the old fire.', set: 'c_ridge',
      say: ["My fire from the other night is a grey flower in the ring. Somebody has banked it properly since. A path I did not see before leaves the ring to the east."] },
    { id: 'c_east', t: 'c_peb', near: 4.5, via: 'eastwoods', delay: D, label: 'Take the east path, into the trees.', set: 'c_pebSeen',
      say: "On a stump beside the path, where nobody could miss it, one pebble painted blue." },
    { id: 'c_pebble', t: 'c_peb', delay: D, label: 'Pick up the blue pebble.', sfx: [['arc_stone_2', 0.14, 1.5]], do: api => { C.pim = api.pim([PEB[0] + 8, Y(PEB[0] + 8, PEB[1] + 4) + 0.8, PEB[1] + 4], 'laugh'); },
      say: ["Still tacky on one side. There is a blue thumbprint on it the size of a bean.", "Ahead, in the trees, a laugh, quickly swallowed. I put the pebble back exactly where it was."] },
    { id: 'c_short', t: 'c_cairn', near: 4.5, via: 'eastwoods', delay: D, label: 'Go on, deeper in.',
      say: "Where the path forks, a small cairn, one stone short. The last stone is lying in the moss beside it." },
    { id: 'c_set', t: 'c_cairn', delay: D, label: 'Set the last stone on.', set: 'c_cairnSet', sfx: [['arc_stone_2', 0.2, 1.1]], do: api => api.after(1.6, () => api.voice('pim', 'laugh', [SHORT[0] + 6, Y(SHORT[0] + 6, SHORT[1] - 5) + 0.8, SHORT[1] - 5])),
      say: ["I set it on top. It sits, a little crooked.", { say: "You put it on the wrong way. It is fine. It likes it." }, "A small voice, from behind a tree or from behind several. By the time I look there is only the tree."] },
    /* ---- the mouth */
    { id: 'c_mouth', t: 'c_mouthT', near: 9, via: 'eastwoods', delay: D, label: 'Follow the path to the hill.', set: 'c_seen', need: ['find the cold cave', 'pale rock through the trees'], do: api => { api.swell(0.05, 7, 2.5); G.lookAt = { p: [INNER[0], CY + 1.6, INNER[1]] }; api.after(5, () => { if (G.lookAt && !G.sitting) G.lookAt = null; }); },
      say: ["The trees stop at a hill of pale rock. In the rock, a door with no door in it. Only dark, the shape of an egg stood on end."] },
    { id: 'c_cold', t: 'c_mouthT', delay: D, label: 'Stand in the mouth.', sign: 'c_cold', set: 'c_coldFelt', sfx: [['blow_1', 0.16, 0.6]], why: 'the ferns in front of it all lean one way',
      say: ["Cold comes out of it along the ground and over my bare feet like water. The ferns have grown leaning away from it.", "Up at my face the air is warm. The cold is lying down. It is heavy, and it runs downhill like anything heavy."] },
    { id: 'c_enter', t: 'c_mouthT', delay: D, label: 'Go in.', set: 'c_inside', wait: 1, do: api => api.enter('cave', { x: DOOR[0] + 1.3, z: DOOR[1], yaw: -Math.PI / 2 }),
      say: ["Dark, and then not quite dark. One small lamp on a shelf, and a woman with her back to me, touching jars.", { say: "Pears. Plums. Beans, beans, beans. No. Did I count the pears?" }, "Somewhere water is dripping into water, and the whole cave is listening to it."] },
    { id: 'c_meet', t: 'c_ilse', near: 3.4, delay: D, label: 'Go to her.', set: 'c_met', need: ['give her the fish', 'one lamp, and a woman counting jars'] },
    { id: 'c_first', talk: { who: 'ilse', mood: 'ask', say: f => [
        { say: "Oh. You came by the ridge. Everyone says the other way is quicker, and everyone comes by the ridge." },
        { say: f.fishKept ? "Is that fish? Give it here, quick, before it turns. Oh, the big one. He let you keep the big one? Well. She will salt. She will see us into the cold." : "Is that fish? Give it here, quick, before it turns. Only the small ones. Good. He is right about the big one, do not tell him I said." },
        "She has not stopped moving. Her hands go from jar to jar as she talks, checking each lid is still a lid.",
        { say: "Cold first. Then salt. Just in case, both. The box is by the wall, where the water comes down." }] },
      enter: api => api.set('clue_6') },
    { id: 'c_warm', t: 'c_lampT', delay: D, label: 'Warm my hands at her lamp.', set: 'c_warm', ask: 'ilse', why: 'my hands are stiff with the cold',
      say: ["I hold my palms to her lamp. The flame is the colour of honey and stands up without a flicker.", "There is no heat in it. None. My fingers come away as cold as they went. {note:she has not noticed. I do not say}"] },
    /* ---- cold, salt, a weight, a lid */
    { id: 'c_spring', t: 'c_boxT', delay: D, label: 'Put the fish in the spring box.', sign: 'c_drip', set: 'c_boxed', take: 'the fish in dock leaves', sfx: [['splash_1', 0.16, 1.2], ['c_drip_2', 0.3, 1, 0.5]], need: ['keep the fish', 'cold first, she says. then salt'],
      say: ["A dark line runs down the rock where water has come the same way for longer than the hill has had a name. At its foot, a box of stone with a board over it.", "The water in it is cold enough to hurt. I lay the fish in, leaves and all. Cold does not keep a thing. It only makes the spoiling walk instead of run."] },
    { id: 'c_salt', t: 'c_saltT', delay: D, label: 'Take a handful of salt.', set: ['c_salted', 'hands_ash'], sfx: [['crumble_1', 0.26, 1.3], ['cloth_1', 0.14, 1.6, 0.4]],
      enter: api => api.write({ say: "Now the salt. A layer of salt, a layer of fish. Do not be mean with it. I am never mean with it." }),
      say: ["Grey salt, coarse as gravel, in a wooden bowl. It finds every crack in my knuckles at once.", "Salt pulls the water out of a thing, and nothing that rots can live without water. That is all the trick there is."] },
    { id: 'c_pack', t: 'c_crockT', delay: D, label: 'Pack the crock, and weight it.', set: ['c_packed', 'clue_4'], wait: 1, sfx: [['crumble_1', 0.2, 1.1], ['c_lid_1', 0.34, 0.9, 0.7], ['c_stone_1', 0.3, 1, 1.2]], do: () => { an.pack = 0.001; },
      say: ["Salt, fish, salt, fish. The brine is rising by the time I reach the top. A plate on that, and a clean stone on the plate, so that everything stays under.", "I tie a cloth over the mouth and pull the knot down hard.",
        { say: "Salt, cold, a lid that fits. That is all it is. That, and not sleeping." }] },
    { id: 'c_mouse', t: 'c_gnaw', delay: D, label: 'Look at the store door.', sign: 'c_mouse', set: 'c_mouseSeen', need: ['keep the mice out of the grain', 'a pale gnawed corner, low on the store door'],
      enter: api => api.write({ say: "And the store. Something has been at the store. I heard it. I have been hearing it for nights." }),
      say: ["The bottom corner of the plank door has been chewed into a hole the size of a thumb. The edge is pale and new.", "Behind the door, a sack of grain sitting on the floor. An empty crock beside it. A bare hook in the roof."] },
    { id: 'c_store', label: '', solve: { stone: f => f.c_st_stone, lid: f => f.c_st_lid, basket: f => f.c_st_basket }, clue: "{note:a mouse chews wood and cloth. not stone, not fired clay, not a stride of empty air}",
      enter: api => api.write("A stone, a lid, a hook. Three ways to tell a mouse no. {note:any one of them. she would do all three}"),
      hint: { after: 40, a: 'c_wedgeT', b: 'c_gapT', c: 'c_lidT', d: 'c_openT', e: 'c_baskT', g: 'c_hookT' }, done: stored },
    { id: 'c_jar', t: 'c_jarT', delay: D, label: 'Look at the jar on the low shelf.', need: ['look along her shelves', 'one of the labels is not in her hand'], set: 'clue_8', ask: 'plums', wait: 1, sfx: [['c_jar_1', 0.3, 1], ['c_glass_1', 0.2, 1.1, 0.5]], do: api => api.swell(0.06, 7, 2),
      say: ["Every label on these shelves is hers, small and square. One is not.", "PLUMS, in tall leaning letters, the tail of the S too long. Somebody put up fruit here before she had the shelves to herself.", "I turn the jar so the label faces out, like the others. My thumb runs along the tail of the S.", "{note:who else was getting ready for winter}"] },
    /* ---- the talk */
    { id: 'c_ask', talk: { who: 'ilse', mood: 'ask', say: [
        { say: "Three winters. Well. Two and a bit. I count again when I cannot sleep." }, { say: "I worked nights, before. You count things at night. Breaths, mostly." },
        { say: "It will not be enough. It is never. Tell me it will be enough." },
        "She has stopped. Both hands flat on a shelf, as if the shelf might leave. She wants one word from me and she wants it to be yes."],
      answers: [
        ["Promise there will be enough", { set: 'c_promised', say: ["\"There will be enough.\"", { say: "Yes. Yes, there will. Thank you." }, "Her shoulders come down. Then her eyes go along the top shelf, and her lips move. Pears. Plums. Beans.",
          "I said it so easily. It cost me nothing, and it bought her one breath."] }],
        ["Ask what enough is", { set: ['shed_fear', 'c_asked'], say: ["\"What is enough?\"", "She opens her mouth to give the number. I watch her look for it.", { say: "It is. Well, it is more than. Nobody has asked me that. I ask it all night, and I never once stop to answer." },
          "Something that has been braced in my chest since the woods stands down. I did not know I was holding a door shut. It was never locked from the other side."] }]],
      quiet: [15, { set: 'c_quiet', say: ["I say nothing. The drip counts for both of us.", "It has never once been wrong about how many drops there are."] }] } },
    { id: 'c_lamp', why: 'the light at the mouth has gone grey', page: { say: [{ say: "It is going to rain. Take the lamp if you are going out in it. I know this cave in the dark. I know it better in the dark." }, "The lamp that gives no heat. She holds it out without looking at it."],
      choices: [
        ['Leave it with her', { set: 'lampLeft', say: ["\"Keep it. You are the one who counts.\"", "She puts it back on the shelf, a finger's width to the left of where it was, then a finger's width back."] }],
        ['Take the lamp', { set: 'lampTaken', sfx: [['c_glass_1', 0.2, 1.3]], say: ["I take it. It weighs nothing. The flame does not lean when I walk.", "Behind me the cave goes dark, and her voice goes on counting in it without a stumble."] }]] } },
    /* ---- rain, and a fire from what stayed dry */
    { id: 'c_out', t: 'c_door', delay: D, label: 'Go out to the mouth.', set: 'c_rain', wait: 1, phase: ['dusk', 30], sfx: [['c_thunder_1', 0.5, 1]], need: ['light a fire in the rain', 'everything out here is wet. nearly everything'],
      do: api => { api.enter('out', { x: MOUTH[0], z: MOUTH[1], yaw: Math.PI / 2 }); api.rain(true, 0.75); },
      say: ["Thunder walks along the hill and the rain comes down all at once, like a sack split open.", "The woods go dark and loud. Every stick on the ground is drinking. I want a fire, and I want it more than is sensible."] },
    { id: 'c_fire', label: '', solve: { shelf: f => f.c_lit && f.c_tin_shelf, snag: f => f.c_lit && f.c_tin_snag, fir: f => f.c_lit && f.c_tin_fir }, clue: "{note:rain falls straight down. whatever has had a roof over it is still dry}",
      enter: api => api.write("What stays dry in a rain like this? Whatever is under a roof. Whatever is standing up. {note:look at the rock. look at the trees}"),
      hint: { after: 45, a: 'c_niche', b: 'c_hearthA', c: 'c_snag', d: 'c_hearthB', e: 'c_firU', g: 'c_hearthC' },
      done: () => ({ set: 'c_dry', do: api => api.rain(false), say: ["The rain eases to a drip from every leaf. The fire does not care either way now."] }) },
    { id: 'c_sit', t: 'c_seat', delay: D, label: 'Sit by the fire.', wait: 1, phase: ['dusk', 12], do: api => api.sit(FSEAT[0], FSEAT[1], INNER[0], INNER[1] - 0.5), need: ['sit, and watch the dark come', 'the cave mouth is the last thing still dark blue'],
      say: "I sit with my back to the wet woods and my face to the cave. Steam comes off my sleeves. The mouth of the cave is a darker dark than the evening." },
    { id: 'c_still', resume: 'c_sit', still: 7, wait: 1, sign: 'c_bat', set: 'c_bats', do: api => { C.batT = 0; api.swell(0.05, 8, 3); },
      say: ["One fleck comes out of the mouth, quick as a thrown glove. Then three. Then the cave breathes out all of them at once.", "Bats. They do not make a sound I can hear, and the air is full of the sound they are not making."] },
    { id: 'c_bat', resume: 'c_sit', why: 'they are all round me', page: { say: ["They pour past on both sides, close enough to stir my hair."],
      choices: [
        ['Stay still', { set: 'batStay', say: ["I stay as I am. They part round me like a stream round a stone, and not one touches.", "They can see me perfectly. They are doing it with their ears. I shut my eyes, to be polite, and find I still know where the cave is."] }],
        ['Duck', { set: 'c_ducked', do: api => api.rise(), say: ["I duck, with both arms over my head. Nothing hits me. Nothing was ever going to.", "They have been missing things in the dark since before there was anybody to duck. {note:next time, sit}"] }]] } },
    /* ---- the child's hiding place */
    { id: 'c_hide', label: '', need: ['find what the child has hidden', 'she laughed from two places at once'],
      enter: api => { api.rise(); C.pim = api.pim([HC[0] - 2, Y(...HC) + 0.8, HC[1] - 3], 'laugh'); api.write(["A laugh, from down among the trees. Then small feet, running, in two directions.", "She has hidden something, and she has left me a way to it. I think she has left me two. {note:stones. and colours}"]); },
      clue: "{note:stones that point. colours in a row. a child hides things where a child would look}",
      solve: { cairn: f => f.c_trailC && f.c_at_den, pebble: f => f.c_trailP && f.c_at_log }, hint: { after: 45, a: 'c_hc', b: 'c_den', c: 'c_hp', d: 'c_log' }, done: found },
    /* ---- the ring, there again */
    { id: 'c_ringGo', t: 'c_ringT', near: 3.4, delay: D, label: 'Go back through the trees.', set: 'c_ring', phase: ['dusk', 6], need: ['go back to the cave', 'it is nearly dark'],
      say: ["Going back I walk straight into it. The ring. Pale caps, glowing a little in the last light, or seeming to.", "I do not know them. I did not know them in the first woods either."] },
    { id: 'c_ringQ', why: 'a ring of pale mushrooms. I cannot name them', page: { say: ["They are very still. Everything else in the woods is dripping.", "{note:do not eat anything in these woods you cannot name}"],
      choices: [
        ['Leave them where they are', { set: 'mushroomLeft', say: ["I leave them where they are. It is not fear. I just do not know their name, and they have not offered it.", "I step round the ring, not over it."] }],
        ['Ask Ilse', { set: ['mushroomAsked', 'mushroomLeft'], say: ["I go back and ask her. She does not even turn round.", { say: "Is it certain? Not nearly. Certain. Then it stays in the ground." },
          { say: "Put it back if you cannot name it. I do not care how pretty. Especially if pretty." }, { say: "Do not eat anything in these woods you cannot name. I have seen the argument against that." },
          "It is the one thing she says without a just in case folded into it. I believe her. The ring stays a ring."] }],
        ['Eat one', { set: 'mushroom', say: ["I know better. I have been told, plainly. I do it anyway, the way a tongue goes to a sore tooth.", "It tastes of nothing, and of the floor of the woods."], then: api => eat(api) }]] } },
    { id: 'c_vis', if: f => !!f.mushroom, auto: 1, when: f => !!f.c_dawn },
    /* ---- night */
    { id: 'c_back', if: f => !f.mushroom, t: 'c_mouthT', near: 7, delay: D, label: 'Go back to the cave.', set: 'c_night', phase: ['night', 20],
      say: f => [f.lampTaken ? "Her lamp lights a small room of woods round me as I go, and warms nothing in it." : "It is full dark under the trees. My feet find the path. They are getting good at that.", "The fire under the rock has burned down to an orange eye."] },
    { id: 'c_sleep', if: f => !f.mushroom, why: 'the rain has stopped, and so have I', need: ['find a place to sleep', 'three places, and none of them a bed'], sleep: { say: ["Where do I lie down?"], places: [
      { id: 'Mouth', words: "In the cave mouth, by the fire", at: MBED, dream: ["{note:a dream} Shelves, going back into the hill further than the hill goes. A jar for everything.", "{note:a dream} Every jar has a name on it. Not what is in them. Names. One of them I cannot read."], wake: { yaw: 1.2 },
        notice: wakeUp({ say: ["{note:first light} I wake with one side warm and one side cold, on the line where the cave's breath meets the morning.", "I look into the mouth, and for the first time the dark looks back as a place. There is a floor in it. There are walls."] }) },
      { id: 'Store', words: "Inside, on the sacking by the store", at: SBED, place: 'cave', dream: ["{note:a dream} Somebody counting, very quietly, so as not to wake me.", "{note:a dream} The number never comes out the same. Nobody minds. The counting is the lullaby."], wake: { yaw: 1.4, place: 'cave' },
        notice: wakeUp({ say: ["{note:first light} I wake in the dark and it is not dark. A grey light from the mouth has walked all the way in while I slept.", "She is at the shelves. I do not think she lay down. The lamp has not burned any lower."] }) },
      { id: 'Ledge', words: "Up on the ledge, in the open", at: LEDGE, dream: ["{note:a dream} Small feet running on rock, round and round me, and a breath held so as not to laugh.", "{note:a dream} A weight the size of a plum is set down by my hand, very carefully."], wake: { yaw: 1.5 },
        notice: wakeUp({ say: ["{note:first light} I wake on cold rock under a clean sky. By my hand, where there was nothing, an orange pebble. Still tacky.", "Below me the cave mouth is not a hole this morning. I can see a little way in. The dark has a floor."] }) }] } },
    /* ---- first light: the dark has shape */
    { id: 'c_in2', if: () => G.place != 'cave', t: 'c_mouthT', delay: D, label: 'Go into the cave.', wait: 1, need: ['look into the dark', 'I can see further in than I could'], do: api => api.enter('cave', { x: DOOR[0] + 1.3, z: DOOR[1], yaw: -Math.PI / 2 }),
      say: "I go in. I do not stop in the mouth to let my eyes catch up. They are already there." },
    { id: 'c_shapeS', t: 'c_wallT', delay: D, label: 'Look at the far wall.', sign: 'c_shape', set: 'c_shape', wait: 1, need: ['look into the dark', 'I can see further in than I could'], do: api => api.swell(0.07, 8, 2.5),
      say: ["The dark is not empty. It is just not showing off.", "On the far wall, beside the store, hands. Pressed in ochre and in ash, dozens, at every height. Large ones. One no bigger than a leaf.", "I do not put my hand on any of them. They are not asking.", () => { C.warmAt = G.t; stir(1.5); },
        "I hold my palm near the small one, not touching. The ochre is warm. The rock round it is cold.", "When I take my hand away it is only paint. {note:the dark kept this the whole time. I only had to stop asking it for light}"] },
    { id: 'c_bye', talk: { who: 'ilse', mood: 'low', say: f => [
        f.shed_fear ? { say: "Enough. I turned the word over all night. I did not count. Not once. I do not know what I did with the time." } : { say: "The pears were there all along. Behind the beans. I will sleep tonight. Well. I will lie down." },
        f.mushroom ? { say: "You have leaves in your hair, and your mouth is dry. I can hear it. I am not going to ask. Drink from the box." } : f.mushroomAsked ? { say: "You asked. Most do not ask. They are certain right up until they are not." } : { say: "The scraps go to Fenn. Fish heads, the outer leaves. She has a heap for it, and a great many feelings about it." },
        { say: "Down the hill foot, where the beds are. She will say the hail was a blessing. Let her. Take the long way. It is the one with things in it." },
        "When I look back from the mouth the lamp is burning and nobody is standing in its light. On the shelf by it there is a jar that was not there. The label is turned to the wall."] },
      enter: api => api.set('grow_store') },
    { id: 'c_leave', t: 'c_door', delay: D, label: 'Go out, into the morning.', set: 'c_gone', wait: 1, do: api => api.enter('out', { x: MOUTH[0], z: MOUTH[1], yaw: Math.PI / 2 }), need: ['go down the hill foot', 'south, where the hill has been cut into steps'],
      say: ["Outside, the woods are washed and loud with birds. I stand in the mouth with the cold on my heels and the sun on my face.", "South, below the hill, the land has been cut into steps. Somebody is moving on them, slowly, not stepping on anything."] },
    { id: 'c_last', auto: 3, next: 1 }
  ],

  update(dt, t, api) {
    const f = api.S.f, on = G.started && !G.ended ? 1 : 0, here = api.S.ch == 3, inside = G.place == 'cave', ph = api.S.phase, night = ph == 'night', dusk = ph == 'dusk';
    const flick = RM ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7 + 1.3);
    /* arriving at a hiding place is finding it */
    if (here && !inside && api.S.step == 'c_hide' && !G.busy && !P.moving) {
      if (f.c_trailC && !f.c_at_den && Math.hypot(P.x - DEN[0] - 1.5, P.z - DEN[1] - 1.1) < 1.4) { api.set('c_at_den'); G.solveCheck = true; }
      if (f.c_trailP && !f.c_at_log && Math.hypot(P.x - LOG[0] - 2.4, P.z - LOG[1] - 1.5) < 1.4) { api.set('c_at_log'); G.solveCheck = true; }
    }
    /* the fire under the rock, and the one in the ring that is only seen */
    const fw = here && f.c_lit && !f.c_dawn ? (f.c_night ? 0.45 : 1) : 0; C.fg = (C.fg || 0) + (fw - (C.fg || 0)) * Math.min(1, dt * 0.6);
    fire.userData.set(C.fg, flick, t, camera); if (C.fg > 0.02 && !inside && !C.ringOn) api.light([FIREP[0], Y(...FIREP) + 0.4, FIREP[1]], 0.7 * C.fg);
    C.vg = (C.vg || 0) + ((C.ringOn ? 1 : 0) - (C.vg || 0)) * Math.min(1, dt * 0.8); vfire.userData.set(C.vg, flick, t, camera); if (C.vg > 0.02) api.light([FX, Y(FX, FZ) + 0.5, FZ], 0.9 * C.vg);
    /* her lamp: light, and no heat. On its shelf, or in my hand */
    const carried = here && f.lampTaken && !f.c_dawn;
    if (inside) { const lv = lamp.visible ? 0.62 : 0.0; lamp.userData.set(lv, t); if (lv) api.light(lamp.userData.p, lv); else api.light([P.x, 1.2, P.z], 0.16);
      const rainy = f.c_rain && !f.c_dry; day.set(f.c_dawn ? '#f6e2b0' : night ? '#3a3f6a' : dusk || rainy ? '#8f9cb0' : '#f6e8b8', f.c_dawn ? 0.75 : night ? 0.12 : dusk || rainy ? 0.3 : 0.55);
      if (an.pack) { an.pack = Math.min(1, an.pack + dt / 1.4); C.weight.position.y = 0.5 + (1 - an.pack) * 0.5; if (an.pack >= 1) an.pack = 0; }
      if (!RM) C.water.position.y = 0.36 + Math.sin(t * 2.1) * 0.004; }
    else { lamp.userData.set(0, t); if (carried && (night || dusk) && !G.vision) api.light([P.x, Y(P.x, P.z) + 1.1, P.z], 0.42); }
    /* small lights: the hand over the door, the ring at dusk */
    const pulse = 0.75 + 0.25 * Math.sin(t * 1.3);
    C.glow[0](63.9, CY + 1.5, CV[1] + 2.5, on && here && !inside && f.c_coldFelt ? 0.2 * pulse * sm(14, 4, Math.hypot(P.x - 63, P.z - CV[1])) : 0, 80);
    C.glow[1](RING[0], Y(...RING) + 0.15, RING[1], on && here && !inside && (dusk || night) && !f.c_dawn ? 0.3 * pulse * sm(26, 6, Math.hypot(P.x - RING[0], P.z - RING[1])) : 0, 220);
    /* the bats: out of the mouth, round me, and away west over the trees */
    if (C.batT >= 0) { C.batT += dt; const L = bat.userData.list; let any = false;
      const going = !f.batStay && !f.c_ducked && api.S.step != 'c_hide';
      L.forEach((m, i) => { const tt = C.batT - i * 0.42 - (i ? 1.2 : 0); let u = tt / 6; if (going && u > 1) u = u % 1; if (u < 0 || u > 1) { m.visible = false; return; } any = true; m.visible = true;
        const s = i % 2 ? 1 : -1, x = 64.4 - u * 46, z = CV[1] + s * (0.4 + Math.sin(u * 3.1) * (2.2 + i * 0.35)) + Math.sin(u * 17 + i) * 0.5, y = CY + 1.3 + u * u * 13 + Math.sin(u * 23 + i * 2) * 0.5;
        m.position.set(x, y, z); m.rotation.set(0, -Math.PI / 2 + Math.sin(u * 17 + i) * 0.5, RM ? 0 : Math.sin(t * 34 + i) * 0.6); m.scale.setScalar(2.6); });
      if (C.batT > 1 && any && t > (C.flapAt || 0)) { C.flapAt = t + 0.3; api.sfxAt('cloth_1', [60 + Math.random() * 3, CY + 2, CV[1] + (Math.random() - 0.5) * 4], 0.16, 2.2 + Math.random() * 0.6, 0, { ref: 3 }); }
      if (!any && C.batT > 3) C.batT = -1; }
    wonderGlow(C.wonder, WONDER, f, P, G.place, t, on && here && !night && !(f.c_rain && !f.c_dry));
    /* the one impossible thing in the cave: the ochre hands warm, and glow, while my palm is near them */
    { const wd = Math.hypot(P.x - WALL[0], P.z - WALL[1]), near = inside && !!f.c_shape && wd < 3.2 && api.facing([WALL[0], 1.3, WALL[1]]) < 0.7;
      const k = C.warmAt && G.t - C.warmAt < 12 && wd < 4.5 ? 1 : near ? 0.55 : 0;
      if (C.warmAt && !C.hummed) { C.hummed = 1; api.warmHum(0.05, 3); api.swell(0.04, 5, 2); }
      C.warm += (k - C.warm) * Math.min(1, dt * (k > C.warm ? 0.9 : 0.5));
      C.marks.material.uniforms.uGlowAdd.value = 0.2 + 0.3 * C.warm * (RM ? 1 : 0.88 + 0.12 * Math.sin(t * 1.2));
      C.warmGlow(WALL[0] - 0.25, 1.15, WALL[1] - 0.2, inside ? 0.32 * C.warm * (RM ? 1 : 0.85 + 0.15 * Math.sin(t * 1.2)) : 0, 520); }
    air(api, f, t, on, here, inside, night, dusk);
  }
});

/* the air of the place. Outdoors: wind high in the old trees, the fire, rain (the weather's own), crickets after it,
   a child who is never where the sound was. Indoors: drips that stand in three places, the spring, rain heard through
   the mouth, and her counting */
function air(api, f, t, on, here, inside, night, dusk) {
  const v = on, rainy = f.c_rain && !f.c_dry && here;
  const em = (id, n, p, vol, fade, o) => api.emit(id, n, p, Math.hypot(P.x - p[0], P.z - p[2]) < 62 ? vol : 0, fade, o);                 /* nothing of mine is left sounding when I am far off */
  em('c_fire', 'loop_fire_1', [FIREP[0], Y(...FIREP) + 0.3, FIREP[1]], v * (inside ? 0 : 0.5 * (C.fg || 0)), 2.5, { ref: 2 });
  em('c_vfire', 'loop_fire_1', [FX, Y(FX, FZ) + 0.3, FZ], v * 0.6 * (C.vg || 0), 2, { ref: 3, rate: 0.9 });
  em('c_wind', 'loop_wind_1', [70, CY + 7, CV[1]], v * (inside ? 0 : 0.34), 4, { ref: 7, rate: 0.7 });
  em('c_breath', 'loop_wind_1', [64.4, CY + 0.6, CV[1]], v * (inside ? 0 : 0.3), 3, { ref: 2.2, rate: 0.5 });
  const ck = v * (!inside && here && f.c_dry && !f.c_dawn && (night || dusk) ? 0.34 : 0);
  em('c_crk', 'loop_crickets_1', [54, Y(54, 12) + 0.2, 12], ck, 5, { ref: 4 }); em('c_crk2', 'loop_crickets_1', [56, Y(56, -3) + 0.2, -3], ck, 5, { ref: 4, rate: 1.07 });
  api.emit('c_spring', 'c_drips_1', E(BOX[0], 0.4, BOX[1]), v * (inside ? 0.5 : 0), 2, { ref: 2, near: true });
  api.emit('c_deep', 'c_drips_1', E(RX + 6, 1.5, -3), v * (inside ? 0.22 : 0), 2, { ref: 3, rate: 0.62, near: true });
  api.emit('c_rainIn', 'waters_rain_1', E(DOOR[0] - 1, 1.2, 0), v * (inside && rainy ? 0.5 : 0), 2, { ref: 3, near: true });
  if (!on || !here) return;
  if (inside) {
    if (t > (C.dripAt || 0)) { C.dripAt = t + 2.5 + Math.random() * 5; const p = [[RX - 3, 0.1, 1.5], [RX + 4, 0.1, -1.2], [RX + 1, 0.1, 3.2]][Math.random() * 3 | 0]; api.sfxAt(Math.random() < 0.5 ? 'c_drip_2' : 'waters_drip_1', E(...p), 0.5, 0.8 + Math.random() * 0.5, 0, { ref: 3, near: true }); }
    if (f.c_met && !G.talk && !G.busy && t > (C.countAt || t + 4)) { C.countAt = t + 7 + Math.random() * 6; api.voice('ilse', 'low', E(ILSE[0], 1.4, ILSE[1])); } else if (!C.countAt) C.countAt = t + 5;
    return;
  }
  const day = !night && !dusk;
  if ((day || f.c_dawn) && !rainy && t > (C.birdAt || 3)) { C.birdAt = t + (f.c_dawn ? 1.5 + Math.random() * 3 : 6 + Math.random() * 9); const n = ['bird_blackbird_1', 'bird_robin_2', 'bird_small_2', 'bird_small_3'];
    api.sfxAt(n[Math.random() * n.length | 0], [P.x + (Math.random() - 0.5) * 24, Y(P.x, P.z) + 5, P.z + (Math.random() - 0.5) * 24], f.c_dawn ? 0.8 : 0.5, 0.94 + Math.random() * 0.12, 0, { ref: 6 }); }
  if (rainy && t > (C.thAt || t + 9)) { C.thAt = t + 16 + Math.random() * 14; api.sfxAt('c_thunder_1', [P.x + 40, Y(P.x, P.z) + 30, P.z - 30], 0.6, 0.8 + Math.random() * 0.3, 0, { ref: 30 }); } else if (rainy && !C.thAt) C.thAt = t + 9;
  if (f.c_rain && f.c_dry && !f.c_dawn && t > (C.dropAt || 0)) { C.dropAt = t + 1.5 + Math.random() * 3; api.sfxAt('waters_drip_1', [P.x + (Math.random() - 0.5) * 8, Y(P.x, P.z) + 0.2, P.z + (Math.random() - 0.5) * 8], 0.4, 0.9 + Math.random() * 0.5, 0, { ref: 2.5 }); }
  /* the child, while I am looking for what she hid: steps or a hum, never where I am looking */
  if (api.S.step == 'c_hide' && !G.busy && t > (C.pimAt || t + 10)) { C.pimAt = t + 12 + Math.random() * 8; const a = Math.random() * 6.28; C.pim = api.pim([P.x + Math.cos(a) * 11, Y(P.x, P.z) + 0.8, P.z + Math.sin(a) * 11], Math.random() < 0.5 ? 'hum' : 'steps'); } else if (!C.pimAt) C.pimAt = t + 10;
  if (night && !f.c_dawn && t > (C.owlAt || 0)) { const first = !C.owlAt; C.owlAt = t + 28 + Math.random() * 20; if (!first) api.owl([72, CY + 9, CV[1] - 8]); }
}
