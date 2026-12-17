/* a_opening: chapter one under the open sky. The dark room and its door, the road and its cairns, the chained gate, the
   fire circle, the white crow, the yard, and the barn door at first light. Every journal line is the 2D game's own
   (homestead/blend/regions/a_opening.js and the story files it reads). The kitchen is its own place: a_kitchen.js. */
import { THREE, RM, clamp, sm, rr, rnd, wrap } from '../core/base.js';
import { U, scene, camera } from '../core/gfx.js';
import { region, enter, sit, rise } from '../core/game.js';
import { G } from '../core/state.js';
import { P } from '../core/player.js';
import { flat, clearing, path, pathX, hgt, onDirt } from '../world/land.js';
import { Builder, M, box, cyl, ball, shade2, vary, painted, paintMat, made, INKTHIN, MAT2 } from '../world/paint.js';
import { SOLID, LEAF, colliders, blockers, stoneC, wood, woodD, tree, cairn } from '../world/props.js';
import { outdoors, setMood } from '../world/sky.js';
import { makeFire } from '../world/fire.js';
import { motes } from '../world/motes.js';
import { HOUSE, KIT } from './a_kitchen.js';

export const FX = 1.6, FZ = -13.5;                                   /* the fire circle */
const DZ = 27, RX = pathX(DZ + 2);                                    /* the door of the dark room */
const C0 = { x: pathX(15) + 1.7, z: 15 }, STONE = { x: pathX(15) + 0.75, z: 15.9 };
const SEAT = { x: FX + 0.15, z: FZ + 2.35 }, LEAN = { x: FX + 3.3, z: FZ - 1.2 }, MSTONE = { x: FX - 1.25, z: FZ + 1.75 };
const BASKET = { x: FX - 2.15, z: FZ + 0.35 }, TWIGS = { x: FX + 1.95, z: FZ + 1.05 };
const WIND = [0.8, 0.6];                                              /* the way the grass leans: away from the ridge */
const UPWIND = [FX - WIND[0] * 1.95, FZ - WIND[1] * 1.95], TUFT = { x: FX - 2.5, z: FZ - 2.3 };
const PRINTS = { x: FX + 1.75, z: FZ - 0.9 }, PERCH1 = [FX - 0.75, FZ - 0.63], PERCH2 = [FX + 0.1, FZ + 0.98];
const MARK = { x: FX + Math.cos(1.714) * 0.98, z: FZ + Math.sin(1.714) * 0.98 }, HILL = { ox: 121.5, oz: -272, y: 30 };
const BARN = { x: 14, z: -28 }, BDOOR = { x: 10.42, z: -28 };

const RAIN = "The keyhole faces the sky, rimmed with dried mud. Years of rain went in there, and the dust came after it, and dried.";
const NEED_GATE = 'get through the gate', NEED_FIRE = 'make a fire before dark';
const A = {}, anim = { gate: 0, bucket: 0, lock: 0, door: 0 };        /* meshes that move, and how far along they are */
let fire, crow, crowT = null;

function build(api) {
  /* the lie of the land: level by the gate, the ring and the yard; worn earth where feet go */
  flat(0, 0, 2.5, 8); flat(FX, FZ, 2.5, 7); flat(2, -26, 15, 23); flat(RX, DZ + 2, 2.5, 6);
  clearing(FX, FZ, 2.7); clearing(2.5, -25, 6.2); clearing(BDOOR.x - 1.2, BDOOR.z, 2.2);
  path(FX - 0.6, FZ - 2.4, 1.5, -20, 0.8); path(0.5, -24.5, HOUSE.x + 4.4, HOUSE.z, 0.85); path(3.5, -26, BDOOR.x - 1, BDOOR.z, 0.9); path(0, -1, FX - 0.3, FZ + 2.6, 0.8);

  [[-6.5, 15, 1.05], [7.5, 18, 0.95], [-10.5, 4.5, 1.2], [9, 6, 1.1], [-6.5, -7.5, 1], [8.5, -8, 1.15], [-15, -16.5, 1.25], [19.5, -17, 1.1], [22, -36, 1.3], [-17, 24, 1.2], [15, 29, 1.1], [-7, 33.5, 1], [19, 9, 1.2], [-21, -4, 1.3], [-18, -33, 1.2], [3, -40, 1.25]]
    .forEach(t => tree(t[0], t[1], t[2]));
  for (let i = 0; i < 26; i++) { const a = rr(0, 6.283), r = rr(48, 120), x = Math.sin(a) * r, z = 4 - Math.cos(a) * r; if (Math.abs(x) < 9 && z < 0) continue; tree(x, z, rr(1.3, 2.3), true); }

  /* the fence, with a gap for the gate; the gateposts and the beam over them */
  const S = SOLID;
  for (let x = -44.2; x <= 44.3; x += 2.6) {
    if (Math.abs(x) < 1.6) continue;
    const y = hgt(x, 0);
    S.add(box(0.16, 1.35, 0.16), M(x, y + 0.6, rr(-0.04, 0.04), rr(-0.06, 0.06), rr(0, 0.5), rr(-0.06, 0.06)), woodD, { round: true });
    const xn = x + 2.6; if (xn > 44.3 || Math.abs(x + 1.3) < 1.6) continue;
    const yn = hgt(xn, 0), sl = Math.atan2(yn - y, 2.6);
    S.add(box(2.7, 0.09, 0.05), M(x + 1.3, (y + yn) / 2 + 1.0, 0.07, 0, 0, sl + rr(-0.02, 0.02)), wood, { round: true });
    S.add(box(2.7, 0.09, 0.05), M(x + 1.3, (y + yn) / 2 + 0.55, 0.07, 0, 0, sl + rr(-0.03, 0.03)), wood, { round: true });
  }
  S.add(box(0.26, 3.1, 0.26), M(-1.47, 1.5, 0, 0, 0.05, 0.012), woodD, { round: true });
  S.add(box(0.26, 3.1, 0.26), M(1.47, 1.5, 0, 0, -0.04, -0.01), woodD, { round: true });
  S.add(box(3.7, 0.24, 0.3), M(0, 3.02, 0, 0, 0, 0.008), wood, { round: true });
  S.add(box(0.5, 0.1, 0.34), M(-1.47, 2.86, 0), woodD, { round: true }); S.add(box(0.5, 0.1, 0.34), M(1.47, 2.86, 0), woodD, { round: true });
  colliders.push([-1.47, 0, 0.34], [1.47, 0, 0.34]);
  /* cairns up the road: the first has lost a stone from its second course */
  A.gap = cairn(C0.x, C0.z, 1, 1)[1]; cairn(-2.6, 1.6, 1.15); cairn(pathX(8) - 1.9, 8, 0.9);
  /* the ring of stones, a log to sit on, the lean-to with split wood under it, a flat stone for the matches */
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, r = 0.98 + rr(-0.05, 0.05), s = rr(0.2, 0.3); S.add(ball(1, 1), M(FX + Math.cos(a) * r, 0.1, FZ + Math.sin(a) * r, 0, rnd() * 6, 0, s, s * 0.68, s * rr(0.8, 1.1)), stoneC, { round: true }); }
  S.add(cyl(0.24, 0.26, 1.7, 9), M(SEAT.x, 0.24, SEAT.z, 0, 0.08, Math.PI / 2), shade2('#5e4432', '#8A6a4a', 0.05, 0.45));
  S.add(box(0.12, 1.5, 0.12), M(LEAN.x - 0.8, 0.75, LEAN.z + 0.5), woodD, { round: true }); S.add(box(0.12, 1.5, 0.12), M(LEAN.x + 0.8, 0.75, LEAN.z + 0.5), woodD, { round: true });
  S.add(box(0.12, 1.05, 0.12), M(LEAN.x - 0.8, 0.52, LEAN.z - 0.5), woodD, { round: true }); S.add(box(0.12, 1.05, 0.12), M(LEAN.x + 0.8, 0.52, LEAN.z - 0.5), woodD, { round: true });
  for (let i = 0; i < 5; i++) S.add(box(0.4, 0.05, 1.55), M(LEAN.x - 0.84 + i * 0.42, 1.34 + (i % 2) * 0.015, LEAN.z, 0.42, 0, rr(-0.02, 0.02)), vary(i % 2 ? '#a8845a' : '#8c6c4a', 0.08), { round: true });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) S.add(cyl(0.11, 0.11, 0.62, 5), M(LEAN.x - 0.55 + i * 0.22 + r * 0.11, 0.11 + r * 0.19, LEAN.z + 0.05, Math.PI / 2, 0, 0), vary(r % 2 ? '#b08a5a' : '#9a744a', 0.12));
  colliders.push([LEAN.x, LEAN.z, 1.25]);
  S.add(ball(1, 1), M(MSTONE.x, 0.07, MSTONE.z, 0, 0.4, 0, 0.3, 0.09, 0.24), stoneC, { round: true });
  S.add(cyl(0.3, 0.22, 0.26, 10), M(BASKET.x, 0.13, BASKET.z), shade2('#8A6a3a', '#C9AE80', 0, 0.28));
  S.add(ball(1, 1), M(BASKET.x, 0.27, BASKET.z, 0, 0, 0, 0.27, 0.12, 0.27), vary('#e8dcb4', 0.08), { round: true });
  for (let i = 0; i < 12; i++) S.add(cyl(0.012, 0.016, rr(0.4, 0.6), 4), M(TWIGS.x + rr(-0.12, 0.12), 0.05 + i * 0.012, TWIGS.z + rr(-0.1, 0.1), Math.PI / 2, rr(-0.5, 0.5), rr(-0.15, 0.15)), vary('#7a5a3e', 0.2));
  /* a stand of long grass on the ridge side of the ring: it leans with the wind, every blade the same way */
  for (let i = 0; i < 16; i++) { const x = TUFT.x + rr(-0.45, 0.45), z = TUFT.z + rr(-0.4, 0.4), h = rr(0.75, 1.15);
    LEAF.add(new THREE.ConeGeometry(0.035, h, 3), M(x + WIND[0] * h * 0.16, h * 0.48, z + WIND[1] * h * 0.16, WIND[1] * 0.34, rnd() * 6, -WIND[0] * 0.34), vary(i % 3 ? '#9aa65a' : '#c2b870', 0.1), { sway: v => clamp(v.y * 1.6, 0, 1.6) }); }

  /* the cob house with grass on its roof, seen from outside; its door faces the yard */
  {
    const y = hgt(HOUSE.x, HOUSE.z);
    S.add(cyl(3.1, 3.4, 2.5, 16), M(HOUSE.x, y + 1.2, HOUSE.z), shade2('#b89468', '#e3cfa2', y, y + 2.6));
    S.add(new THREE.ConeGeometry(4.1, 2.3, 16), M(HOUSE.x, y + 3.55, HOUSE.z), shade2('#4C6A33', '#86964a', y + 2.5, y + 4.6), { sway: 0.05 });
    S.add(cyl(0.2, 0.22, 1.5, 6), M(HOUSE.x - 0.6, y + 4.3, HOUSE.z - 1.5), vary('#3b3840', 0.06));
    S.add(box(0.14, 2.15, 1.25), M(HOUSE.x + 3.24, y + 1.05, HOUSE.z), vary('#7c5e46', 0.06), { round: true });                     /* the door frame */
    S.add(box(0.1, 1.95, 1.0), M(HOUSE.x + 3.31, y + 1.0, HOUSE.z), vary('#9a6a3c', 0.07), { round: true });
    S.add(ball(0.05, 1), M(HOUSE.x + 3.4, y + 1.0, HOUSE.z + 0.36), vary('#E3B44A', 0.04), { round: true });
    S.add(box(0.5, 0.12, 1.3), M(HOUSE.x + 3.6, y + 0.05, HOUSE.z), stoneC, { round: true });                                        /* the step */
    S.add(new THREE.TorusGeometry(0.46, 0.07, 6, 14), M(HOUSE.x + 2.3, y + 1.55, HOUSE.z + 2.32, 0, 0.78, 0), vary('#7c5e46', 0.06));
    colliders.push([HOUSE.x, HOUSE.z, 3.75]); blockers.push([HOUSE.x, y + 2, HOUSE.z, 5]);
    A.win = new THREE.Mesh(new THREE.CircleGeometry(0.44, 14), new THREE.MeshBasicMaterial({ color: '#2a2c48' }));
    A.win.position.set(HOUSE.x + 2.26, y + 1.55, HOUSE.z + 2.28); A.win.rotation.y = 0.78; outdoors.add(A.win);
  }
  /* the barn across the yard: board walls, a wide roof, a door in the west end with a line of light under it */
  {
    const y = hgt(BARN.x, BARN.z), red = shade2('#7a3f2c', '#a85a3a', y, y + 4), roof = vary('#5a4a44', 0.08);
    S.add(box(7, 3.6, 9), M(BARN.x, y + 1.8, BARN.z), red);
    for (let i = -4; i <= 4; i++) S.add(box(0.07, 3.6, 0.06), M(BARN.x - 3.52, y + 1.8, BARN.z + i * 1.0 + 0.5), vary('#6a3424', 0.06));
    for (const s of [-1, 1]) S.add(box(4.75, 0.16, 9.8), M(BARN.x + s * 1.85, y + 4.84, BARN.z, 0, 0, -s * 0.588), roof);
    S.add(new THREE.CylinderGeometry(0.01, 4.05, 2.35, 4, 1), M(BARN.x, y + 4.75, BARN.z - 4.5, 0, 0, 0, 0.87, 1, 0.02), red);
    S.add(new THREE.CylinderGeometry(0.01, 4.05, 2.35, 4, 1), M(BARN.x, y + 4.75, BARN.z + 4.5, 0, 0, 0, 0.87, 1, 0.02), red);
    S.add(box(0.14, 2.7, 2.5), M(BDOOR.x + 0.06, y + 1.36, BDOOR.z), vary('#5a2f22', 0.06), { round: true });                      /* the doors, shut */
    S.add(box(0.1, 2.5, 0.1), M(BDOOR.x - 0.03, y + 1.3, BDOOR.z), vary('#3A2817', 0.05)); S.add(box(0.1, 0.1, 2.4), M(BDOOR.x - 0.03, y + 1.3, BDOOR.z, 0.7, 0, 0), vary('#8a5a3a', 0.05));
    for (const dz of [-3, 0, 3]) colliders.push([BARN.x, BARN.z + dz, 3.95]); blockers.push([BARN.x, y + 2.5, BARN.z, 6.5]);
    A.lamp = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.07), new THREE.MeshBasicMaterial({ color: '#ffc870' })); A.lamp.position.set(BDOOR.x - 0.03, y + 0.045, BDOOR.z); A.lamp.rotation.y = -Math.PI / 2; outdoors.add(A.lamp);
  }

  const add = (fill, x, y, z, ink = INKTHIN, mat) => { const m = made(fill, ink, mat); m.position.set(x, y, z); outdoors.add(m); return m; };
  /* the gate, the chain, the padlock, the note, the bucket and what fell out of it */
  A.gate = add(b => { const w = vary('#9a7a56', 0.1); b.add(box(0.1, 1.3, 0.08), M(0.06, 0.8, 0), w, { round: true }); b.add(box(0.1, 1.3, 0.08), M(2.52, 0.8, 0), w, { round: true });
    [0.28, 0.52, 0.78, 1.06, 1.36].forEach(y => b.add(box(2.5, 0.09, 0.05), M(1.29, y, 0.02, 0, 0, -0.012), w, { round: true })); b.add(box(2.66, 0.08, 0.04), M(1.29, 0.82, -0.03, 0, 0, 0.42), w, { round: true }); }, -1.3, 0.02, 0);
  A.chain = add(b => { const iron = vary('#5a5560', 0.1); for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(0.2, 0.022, 5, 12), M(0.08, 0.06 - i * 0.055, 0, Math.PI / 2 + rr(-0.12, 0.12), 0, rr(-0.1, 0.1)), iron); }, 1.34, 1.0, 0, null);
  A.padlock = add(b => { b.add(box(0.15, 0.14, 0.06), M(0, 0, 0), vary('#8a7a5a', 0.06), { round: true }); b.add(new THREE.TorusGeometry(0.05, 0.016, 5, 10, Math.PI), M(0, 0.07, 0), vary('#6a6570', 0.06)); }, 1.12, 0.9, 0.1);
  A.note = add(b => b.add(box(0.24, 0.3, 0.012), M(0, 0, 0, 0, 0, -0.07), vary('#F3E7CC', 0.03), { round: true }), -1.47, 1.42, 0.14, INKTHIN, paintMat({ glow: 0.12 }));
  A.bucket = add(b => { b.add(new THREE.CylinderGeometry(0.12, 0.17, 0.27, 10, 1, true), M(0, 0, 0), shade2('#7a3a22', '#b0603a', -0.14, 0.14)); b.add(new THREE.CircleGeometry(0.12, 10), M(0, 0.135, 0, -Math.PI / 2, 0, 0), vary('#8a4226', 0.05)); }, 1.47, 1.36, 0.27, INKTHIN, MAT2);
  A.silt = add(b => { for (let i = 0; i < 5; i++) b.add(ball(1, 1), M(rr(-0.16, 0.16), 0.03, rr(-0.12, 0.12), 0, rnd() * 6, 0, rr(0.05, 0.1), 0.035, rr(0.05, 0.09)), vary('#a8906a', 0.1), { round: true }); }, 1.5, 0.02, 0.62, null);
  A.feather = add(b => { b.add(box(0.012, 0.3, 0.006), M(0, 0.14, 0), vary('#e8e0d0', 0.02)); b.add(ball(1, 1), M(0, 0.17, 0, 0, 0, 0, 0.05, 0.13, 0.008), shade2('#b9b2b0', '#FBF4E2', 0, 0.1), { round: true }); }, -1.47, 1.9, 0.14, INKTHIN, paintMat({ glow: 0.16, side: THREE.DoubleSide }));
  A.feather.rotation.set(0.25, 0.5, -0.5);
  /* the stone that fell from the first cairn: lichen on the face that saw the sky */
  const stoneFill = s => b => b.add(ball(1, 1), M(0, 0, 0, 0, 0.4, 0, 0.25 * s, 0.085 * s, 0.2 * s), v => new THREE.Color(v.y > 0.01 * s ? '#8f9a78' : '#d8d2c4'), { round: true });
  A.stone = add(stoneFill(1), STONE.x, hgt(STONE.x, STONE.z) + 0.06, STONE.z);
  /* what is laid in the ring, the matchbox on its stone, the prints in the dust, the crow's feather, the ash drawing */
  A.nest = add(b => b.add(ball(1, 1), M(0, 0.1, 0, 0, 0, 0, 0.22, 0.1, 0.22), vary('#e8dcb4', 0.08), { round: true }), FX, 0, FZ, null);
  A.twigs = add(b => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; b.add(cyl(0.012, 0.016, 0.5, 4), M(Math.cos(a) * 0.14, 0.24, Math.sin(a) * 0.14, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6), vary('#7a5a3e', 0.2)); } }, FX, 0, FZ, null);
  A.wood = add(b => { for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.4; b.add(cyl(0.07, 0.08, 0.78, 5), M(Math.cos(a) * 0.2, 0.34, Math.sin(a) * 0.2, Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55), vary(i % 2 ? '#b08a5a' : '#8a6a44', 0.1)); } }, FX, 0, FZ);
  A.ash = add(b => { b.add(cyl(0.72, 0.76, 0.05, 12), M(0, 0.03, 0), vary('#b8b4b0', 0.06)); const ink = vary('#4a4648', 0.04), ln = (x, z, l, r) => b.add(box(l, 0.012, 0.022), M(x, 0.061, z, 0, r, 0), ink);
    ln(-0.36, 0.1, 0.02, 0); ln(-0.42, 0.1, 0.26, Math.PI / 2); ln(-0.28, 0.1, 0.26, Math.PI / 2); ln(-0.35, 0.04, 0.14, 0); ln(-0.35, 0.16, 0.14, 0);               /* a gate */
    ln(0.14, -0.12, 0.26, 0); ln(0.03, -0.02, 0.2, Math.PI / 2); ln(0.25, -0.02, 0.2, Math.PI / 2); ln(0.08, -0.2, 0.16, 0.6); ln(0.2, -0.2, 0.16, -0.6); ln(0.2, -0.36, 0.14, 1.2); /* a house, and its smoke */
    ln(-0.36, 0.34, 0.12, Math.PI / 2); ln(-0.36, 0.3, 0.09, 0); }, FX, 0, FZ, null);                                                                         /* a small figure */
  A.matchbox = add(b => b.add(box(0.13, 0.045, 0.085), M(0, 0, 0, 0, 0.5, 0), vary('#c9742e', 0.04), { round: true }), MSTONE.x, 0.185, MSTONE.z, INKTHIN, paintMat({ glow: 0.1 }));
  A.prints = add(b => { const ink = vary('#3a2c28', 0.04); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.24, z = (i % 2 ? 0.07 : -0.07) + i * 0.05, toe = (r, l) => b.add(box(l, 0.008, 0.016), M(x + Math.cos(r) * l / 2, 0.012, z - Math.sin(r) * l / 2, 0, r, 0), ink); toe(0, 0.09); toe(0.5, 0.08); toe(-0.5, 0.08); toe(Math.PI, 0.05); } }, PRINTS.x, 0, PRINTS.z, null);
  A.prints.rotation.y = 0.5;
  A.cfeather = add(b => { b.add(box(0.01, 0.26, 0.005), M(0, 0.12, 0), vary('#e8e0d0', 0.02)); b.add(ball(1, 1), M(0, 0.15, 0, 0, 0, 0, 0.045, 0.11, 0.008), shade2('#FBF4E2', '#b9b2b0', 0.1, 0.26), { round: true }); }, PERCH2[0], 0.3, PERCH2[1], INKTHIN, paintMat({ glow: 0.2, side: THREE.DoubleSide }));
  A.cfeather.rotation.set(1.35, 0.4, 0.2);
  fire = makeFire(); fire.position.set(FX, 0.06, FZ); outdoors.add(fire);

  /* the door of the dark room. Its frame stays standing in the grass once I am through it. */
  const y0 = hgt(RX, DZ);
  A.doorG = new THREE.Group(); A.doorG.position.set(RX, y0, DZ); scene.add(A.doorG);
  A.doorG.add(made(b => { const w = vary('#5e4636', 0.08); b.add(box(0.14, 2.3, 0.16), M(-0.62, 1.15, 0), w, { round: true }); b.add(box(0.14, 2.3, 0.16), M(0.62, 1.15, 0), w, { round: true }); b.add(box(1.5, 0.14, 0.18), M(0, 2.33, 0), w, { round: true }); b.add(box(1.2, 0.05, 0.3), M(0, 0.025, 0), stoneC); }));
  A.leaf = new THREE.Group(); A.leaf.position.set(-0.54, 0, 0); A.doorG.add(A.leaf);
  A.leaf.add(made(b => { const w = vary('#8a6a48', 0.08); b.add(box(1.06, 2.14, 0.06), M(0.54, 1.12, 0), w, { round: true }); [0.28, 0.54, 0.8].forEach(x => b.add(box(0.02, 2.1, 0.07), M(x, 1.12, 0), vary('#6a4e36', 0.05))); b.add(ball(0.045, 1), M(0.95, 1.05, 0.06), vary('#E3B44A', 0.04), { round: true }); }, INKTHIN, paintMat({ glow: 0.05 })));
  A.crack = new THREE.Group(); A.doorG.add(A.crack);
  { const mat = new THREE.MeshBasicMaterial({ color: '#c3ccf4' }), strip = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, 0.09); A.crack.add(m); };
    strip(1.08, 0.04, 0, 0.07); strip(0.016, 2.14, -0.545, 1.13); strip(0.016, 2.14, 0.545, 1.13); strip(1.08, 0.014, 0, 2.21);
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.6).rotateX(-Math.PI / 2).translate(0, 0.02, 1.4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec2 vU;void main(){float a=pow(vU.y,2.2)*smoothstep(0.,.5,vU.x)*smoothstep(1.,.5,vU.x);gl_FragColor=vec4(vec3(.42,.47,.72)*a*.55,1.);}` }));
    A.crack.add(spill); }

  /* the white crow */
  crow = new THREE.Group(); crow.visible = false; outdoors.add(crow);
  { const wc = shade2('#c9c2c0', '#FBF4E2', -0.05, 0.1), cm = paintMat({ glow: 0.22, side: THREE.DoubleSide });
    crow.add(made(b => { b.add(ball(1, 2), M(0, 0.2, 0, 0.25, 0, 0, 0.1, 0.105, 0.17), wc, { round: true }); b.add(ball(0.07, 2), M(0, 0.33, 0.13), vary('#FBF4E2', 0.02), { round: true });
      b.add(new THREE.ConeGeometry(0.026, 0.1, 5), M(0, 0.32, 0.23, Math.PI / 2, 0, 0), vary('#8f8a8c', 0.04)); b.add(box(0.1, 0.015, 0.2), M(0, 0.17, -0.22, 0.35, 0, 0), shade2('#9a9496', '#FBF4E2', 0.1, 0.2), { round: true });
      b.add(ball(0.011, 1), M(0.05, 0.345, 0.17), vary('#2a2024', 0.02), { round: true }); b.add(ball(0.011, 1), M(-0.05, 0.345, 0.17), vary('#2a2024', 0.02), { round: true });
      b.add(cyl(0.008, 0.008, 0.12, 4), M(0.035, 0.06, 0), vary('#8f8a8c', 0.04)); b.add(cyl(0.008, 0.008, 0.12, 4), M(-0.035, 0.06, 0), vary('#8f8a8c', 0.04)); }, INKTHIN, cm));
    A.wing = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.07, 0.24, 0); g.add(made(b => b.add(ball(1, 1), M(s * 0.17, 0, -0.02, 0, 0, 0, 0.2, 0.012, 0.11), shade2('#FBF4E2', '#aaa4a6', -0.1, 0.1), { round: true }), INKTHIN, cm)); crow.add(g); return g; });
    crow.scale.setScalar(0.95); }

  /* what the hands can carry */
  api.heldModel('the loose stone', stoneFill(0.42), { pos: [0, 0.05, -0.04] });
  api.heldModel('the old key', b => { const iron = vary('#c2b49a', 0.05); b.add(new THREE.TorusGeometry(0.024, 0.007, 6, 14), M(0, 0.03, 0), iron); b.add(box(0.011, 0.085, 0.011), M(0, 0.094, 0), iron, { round: true }); b.add(box(0.028, 0.01, 0.01), M(0.014, 0.13, 0), iron, { round: true }); b.add(box(0.022, 0.01, 0.01), M(0.011, 0.108, 0), iron, { round: true }); }, { pos: [0, 0.03, -0.05], rot: [-0.3, 0.3, -0.25] });
  const grassFill = b => { for (let i = 0; i < 11; i++) b.add(cyl(0.0035, 0.0035, rr(0.13, 0.2), 4), M(rr(-0.02, 0.02), 0.05, rr(-0.02, 0.02), rr(1.2, 1.9), rnd() * 6, 0), vary('#c9ae80', 0.12)); };
  api.heldModel('the dry grass', grassFill, { pos: [-0.01, 0.03, -0.04], ink: false });
  api.heldModel('the cattail fluff', b => { for (let i = 0; i < 4; i++) b.add(ball(rr(0.022, 0.034), 1), M(rr(-0.025, 0.025), 0.04 + rr(0, 0.02), rr(-0.025, 0.025)), vary('#efe8d8', 0.05), { round: true }); }, { pos: [0, 0.03, -0.04], ink: false });
  api.heldModel('the tinder nest', b => { b.add(ball(1, 2), M(0, 0.02, 0, 0, 0, 0, 0.07, 0.038, 0.065), vary('#eadfb8', 0.06), { round: true }); for (let i = 0; i < 9; i++) b.add(cyl(0.0035, 0.0035, rr(0.1, 0.16), 4), M(rr(-0.03, 0.03), 0.045, rr(-0.03, 0.03), rr(0.9, 2.2), rnd() * 6, 0), vary('#c9ae80', 0.12)); }, { pos: [-0.01, 0.035, -0.04], ink: false });
  api.heldModel('the twigs', b => { for (let i = 0; i < 8; i++) b.add(cyl(0.005, 0.007, rr(0.2, 0.3), 5), M(rr(-0.025, 0.025), 0.1, rr(-0.02, 0.02), rr(-0.35, 0.1), 0, rr(-0.3, 0.3)), vary('#8a6a48', 0.18)); }, { pos: [0, 0, -0.04] });
  api.heldModel('the split wood', b => b.add(cyl(0.045, 0.05, 0.34, 5), M(0, 0.03, 0, 0, 0, 1.25), shade2('#9a744a', '#c9a070', 0, 0.08)), { pos: [-0.03, 0.045, -0.04] });
  api.heldModel('the box of matches', b => { b.add(box(0.085, 0.03, 0.055), M(0, 0.015, 0, 0, 0.3, 0), vary('#d27a30', 0.03), { round: true }); b.add(box(0.087, 0.012, 0.057), M(0, 0.015, 0, 0, 0.3, 0), vary('#6b3f1c', 0.03), { round: true }); }, { pos: [0, 0.035, -0.04] });
  api.heldModel('the ember pot', b => { b.add(cyl(0.05, 0.04, 0.075, 9), M(0, 0.04, 0), shade2('#7a3f26', '#b0603a', 0, 0.08)); b.add(cyl(0.03, 0.052, 0.022, 9), M(0, 0.088, 0), vary('#6a3520', 0.05)); for (let i = 0; i < 5; i++) b.add(ball(0.006, 1), M(Math.cos(i * 1.26) * 0.026, 0.1, Math.sin(i * 1.26) * 0.026), vary('#ffb050', 0.03)); }, { pos: [0, 0.03, -0.04], two: true });

  /* the two places this region owns */
  api.place('dark', { fp: true, floor: hgt, step: 'wood', mood: 'dark', groups: [A.doorG], bounds: { x0: RX - 1.6, x1: RX + 1.6, z0: DZ + 0.7, z1: DZ + 4.6 } });
  api.place('out', {
    outdoor: true, floor: hgt, step: 'grass', dirt: onDirt, colliders, surf: (x, z) => Math.hypot(x - HOUSE.x - 3.7, z - HOUSE.z) < 0.8 || Math.hypot(x - RX, z - DZ) < 0.7 ? 'stone' : null, groups: [A.doorG], bounds: { x0: -38, x1: 38, z0: -44, z1: 36 },
    mood: f => f.dawn ? 'dawn' : f.night ? 'night' : f.lit ? 'ember' : 'dusk',
    walls: [p => {            /* the fence lets me through only at the open gate; the door frame only through its opening */
      const open = api.f('gateOpen') && Math.abs(p.x) < 1.2;
      if (!open) { if (p.pz > 0.4 && p.z < 0.4) p.z = 0.4; else if (p.pz < -0.4 && p.z > -0.4) p.z = -0.4; else if (Math.abs(p.z) < 0.4) p.z = p.pz >= 0 ? 0.4 : -0.4; }
    }],
    route(x0, z0, x1, z1) { if ((z0 > 0) == (z1 > 0)) return null; if (!api.f('gateOpen')) return [[x1, z0 > 0 ? Math.max(0.8, Math.abs(x1) < 1.5 ? 0.95 : 0.8) : -0.8]]; const s = z0 > 0 ? 1 : -1; return [[0, s], [0, -s], [x1, z1]]; },
    light(t, flick) { U.uFirePos.value.set(FX, 0.5, FZ); return (G.fireGrow || 0) * flick * 1.15; }
  });
  A.glow = [0, 1, 2, 3, 4, 5, 6, 7].map(i => api.glowSlot(...(i == 5 ? [0.78, 0.82, 1] : i == 7 ? [1, 0.75, 0.4] : [1, 0.86, 0.55])));
}

/* what the flags mean for what is seen */
function sync(f) {
  const open = !!f.gateOpen;
  A.chain.visible = A.padlock.visible = !open; if (!anim.gate) A.gate.rotation.y = open ? 1.78 : 0;
  A.silt.visible = !!f.key; if (!anim.bucket) A.bucket.rotation.x = f.key ? Math.PI : 0;
  A.stone.visible = !f.stoneUp || !!f.cairnFixed;
  if (f.cairnFixed) { A.stone.position.set(C0.x, A.gap, C0.z); A.stone.scale.setScalar(1.08); }
  A.nest.visible = !!f.laidT; A.twigs.visible = !!f.laidW; A.wood.visible = !!f.laidS && !f.dawn; if (f.dawn) A.nest.visible = A.twigs.visible = false;
  A.matchbox.visible = !f.matches; A.prints.visible = !!f.night && !f.dawn; A.cfeather.visible = !!f.feather; A.ash.visible = !!f.dawn;
  A.crack.visible = !f.doorOpen; if (!anim.door) A.leaf.rotation.y = f.doorOpen ? -1.9 : 0;
  A.lamp.visible = !!f.dawn; A.win.material.color.set(f.stove && !f.dawn ? '#ffc870' : f.dawn ? '#6a6a78' : '#2a2c48');
}

const QN = { gate: 'Who locked this gate from inside?', fire: 'Who laid this fire out for me?', crow: 'What does the white crow know?', light: 'What is the light on the hill?', marks: 'Who scratches the little cairns?' };
const hillP = c => { const x = c.position.x + HILL.ox, z = c.position.z + HILL.oz; return [x, HILL.y, z]; };
const ridgeP = c => [c.position.x - 150, c.position.y + 62, c.position.z - 112];
const crowStart = api => { crowT = { ph: 'in', t: 0 }; api.swell(0.07, 9, 3); }, crowTo = ph => { if (crowT) { crowT.ph = ph; crowT.t = 0; } };

region('a_opening', {
  start: { place: 'dark', x: RX, z: DZ + 3.9, yaw: 2.45 },
  sounds: ['loop_wind_1', 'loop_crickets_1', 'loop_fire_1', 'step_grass_1', 'step_grass_2', 'step_grass_3', 'step_grass_4', 'step_dirt_1', 'step_dirt_2', 'step_dirt_3', 'step_dirt_4', 'step_dirt_5', 'step_wood_1', 'step_wood_2', 'step_wood_3',
    'match_1', 'fire_catch_1', 'latch_1', 'creak_1', 'creak_2', 'cloth_1', 'arc_page', 'tin_1', 'wood_knock_1', 'hinge_1', 'chain_1', 'bird_blackbird_1', 'bird_robin_2', 'bird_small_2',
    'arc_stone_1', 'arc_stone_2', 'arc_crow', 'blow_1', 'door_open_1', 'step_stone_1', 'step_stone_2', 'step_stone_3'],
  lazy: { kitchen: ['door_close_1', 'goat_1', 'goat_3', 'bird_robin_1', 'bird_blackbird_2', 'bird_small_1'] },      /* what the morning needs is fetched as I go in for the night */
  signs: {
    a_draft: { glyph: 'draft', note: 'a draft under the door: there is an outside', place: 'dark', at: () => [RX, hgt(RX, DZ) + 0.5, DZ + 0.2], when: f => f.atDoor },
    a_lichen: { glyph: 'lichen', note: 'lichen grows on the side that faced the sky', at: () => [C0.x, hgt(C0.x, C0.z) + 1.15, C0.z], when: f => f.rocks },
    a_rust: { glyph: 'rust', note: 'a rust line: water stood here once', at: [1.47, 1.86, 0.3], when: f => f.note },
    a_rain: { glyph: 'rain', note: 'rain goes in where it can, and leaves its silt', at: [1.12, 1.36, 0.12], when: f => f.tried },
    a_wind: { glyph: 'wind', note: 'wind down off the ridge: strike with your back to it', at: [TUFT.x, 1.5, TUFT.z], when: f => f.gust },
    a_dusk: { glyph: 'dusk', note: 'dew, and the first star: night is near', at: ridgeP, far: true, when: f => f.lit },
    a_tracks: { glyph: 'tracks', note: 'three toes forward, one back: something walks here', at: [PRINTS.x, 0.6, PRINTS.z], when: f => f.night }
  },
  questions: QN,
  build, sync,
  things: {
    door: { place: 'dark', p: [RX, 1.05, DZ + 0.1], stand: [RX, DZ + 1.75], r: 1.15 },
    stone: { p: [STONE.x, 0.1, STONE.z], stand: 0.8, r: 0.7, show: f => !f.stoneUp, puff: 'dust' },
    cairn0: { p: [C0.x, 0.5, C0.z], stand: 1.15, r: 1.1, puff: 'pale',
      look: f => f.cairnFixed ? { sfx: [['wood_knock_1', 0.1, 0.6]], set: 'sawCairn', say: f.sawCairn ? ["Five stones and one more, smallest on top.", { l: "There is no me," }] : ["I crouch by the nearest cairn. Five stones, smallest on top, balanced so well they have outlasted whoever stacked them.", "On the top stone, scratched very small, a tiny drawing of a cairn. And beside it, words:", { l: "There is no me," }, "That's all. As if the rest were somewhere else."], ask: 'marks' } : null },
    hill: { far: 1, r: 3, p: hillP, look: f => ({ set: 'sawHill', say: f.sawHill ? "Still there. It doesn't flicker once." : "Far off, past where the cairns go, a light on a hill. Small and steady, the colour of a lamp turned low. No road goes that way that I can see.", ask: 'light' }) },
    cairn: { p: [-2.6, 0.5, 1.6], stand: [-1.2, 3.4], r: 1.5, flat: 1, quiet: 1 },
    note: { p: [-1.47, 1.42, 0.16], stand: [-1.2, 1.9], r: 0.62, puff: 'pale', wob: () => A.note },
    bucket: { p: [1.47, 1.36, 0.3], stand: [1.55, 2.0], r: 0.62, wob: () => A.bucket },
    lock: { p: [1.12, 0.9, 0.1], stand: [0.75, 1.85], r: 0.55, show: f => !f.gateOpen, wob: () => A.padlock,
      look: { say: "Weathered pine, five bars, an old sag. The chain is wound round the latch post and padlocked on the yard side." } },
    feather: { p: [-1.47, 2.02, 0.16], stand: [-1.2, 2.1], r: 0.6, puff: 'pale', wob: () => A.feather,
      look: { sfx: [['arc_page', 0.12, 1.3]], say: ["Rubbed pale at hand height, where someone leaned, morning after morning, looking at the same view. I lean there too. It fits.", "A white feather, grey at the tip. Light as nothing, and it doesn't feel like nothing."] } },
    ring: { p: [FX, 0.08, FZ], stand: 1.75, r: 3.1, flat: 1 },
    mark: { p: [MARK.x, 0.22, MARK.z], stand: [FX + Math.cos(1.714) * 2.3, FZ + Math.sin(1.714) * 2.3], r: 0.6, puff: 'spark',
      look: { sfx: [['wood_knock_1', 0.08, 0.5]], do: api => api.swell(0.06, 7), say: ["One stone in the ring has words scratched into it, worn almost smooth by the heat of a thousand fires:", { l: "It is in being with the seasons, the cycles, the changes, that we find out who we actually are (which ironically is no one)." }] } },
    basket: { p: [BASKET.x, 0.25, BASKET.z], stand: 0.95, r: 1.0, puff: 'petal' },
    twigs: { p: [TWIGS.x, 0.12, TWIGS.z], stand: 0.9, r: 0.95, puff: 'petal' },
    wood: { p: [LEAN.x - 0.1, 0.4, LEAN.z + 0.3], stand: [LEAN.x - 0.9, LEAN.z + 1.55], r: 1.2 },
    matches: { p: [MSTONE.x, 0.2, MSTONE.z], stand: 0.85, r: 0.7, show: f => !f.matches },
    tuft: { p: [TUFT.x, 0.6, TUFT.z], stand: [TUFT.x + 1.0, TUFT.z + 0.8], r: 1.1, puff: 'petal' },
    ridge: { far: 1, r: 3, p: ridgeP },
    prints: { p: [PRINTS.x, 0.05, PRINTS.z], stand: [PRINTS.x + 0.6, PRINTS.z + 1.0], r: 1.0, flat: 1, show: f => f.night && !f.dawn },
    seat: { p: [SEAT.x, 0.4, SEAT.z], stand: [SEAT.x, SEAT.z + 0.75], r: 1.5, puff: 'petal' },
    hdoor: { p: [HOUSE.x + 3.4, 1.05, HOUSE.z], stand: [HOUSE.x + 4.6, HOUSE.z], r: 1.15 },
    barn: { p: [BDOOR.x, 1.3, BDOOR.z], stand: [BDOOR.x - 2.2, BDOOR.z], r: 2.2 }
  },
  spots: [
    { id: 'dusk1', at: [0, -3.2], r: 2.2, when: f => f.gateOpen && !f.night, say: '{note:Dusk, the first day.}' },
    { id: 'yard', at: [2.5, -24.5], r: 4.5, say: ["Packed earth, and a path worn pale between the buildings. A smell of hay, and cold water, and somewhere a fire long out.", "Nothing moves, but I feel watched, not unkindly."] }
  ],
  steps: [
    /* ---- the dark room: look, walk, touch */
    { id: 'dark', t: 'door', look: 0.42, label: '', teach: { touch: 'Drag to look around.', mouse: 'Move the mouse to look around.' }, need: ['find where this air comes from', 'a thin line of light, and cold air on my ankles'],
      enter: api => api.write(["The lights went out.", "No hum, no screens. Only a thin line of moonlight round the edge of a door."]) },
    { id: 'toDoor', t: 'door', near: 2.2, label: 'Go to the door.', teach: { touch: 'Tap the ground to walk.', mouse: 'W A S D to walk, or click the ground.' }, set: 'atDoor' },
    { id: 'draft', t: 'door', label: 'Feel the air at the door.', teach: 'Tap the glowing door.', sign: 'a_draft',
      say: "I kneel and hold my palm to the crack under the door. Cold air, moving. It smells of grass, and far off, woodsmoke." },
    { id: 'open', t: 'door', why: 'it smells of grass, and woodsmoke', label: 'Open the door.', sfx: [['door_open_1', 0.4], ['creak_1', 0.25, 0.8, 0.3]], set: 'doorOpen',
      do: api => { anim.door = 0.001; api.enter('out', { veil: false, mood: 4 }); api.after(7, () => api.owl([P.x - 30, 9, P.z - 46])); G.owlAt = G.t + 40; },
      say: ["My hand finds the door. It is cool, and it opens onto night air, not a hallway.", "Somewhere far off an owl asks one soft question, and waits, as if the answer might be me."] },
    /* ---- the road: hold and carry, use a held thing on something, read a sign */
    { id: 'road', t: 'cairn0', near: 5.5, label: 'Walk up the road.', need: ['follow the cairns', 'somebody keeps them, and there is a light'],
      say: ["Gravel under my shoes. A road under more stars than I have ever seen. The smoke smell, stronger now.", "Every hundred steps or so, a careful stack of stones: flat ones low, small ones high, leading upward."] },
    { id: 'stone', t: 'stone', need: ['put the stone back', 'the next cairn is hard to see in the dark'], label: 'Pick up the stone.', teach: 'A stone has fallen off the cairn. Tap it.', sfx: [['arc_stone_1', 0.2]], give: 'the loose stone', set: 'stoneUp',
      say: "I pick it up. Cold, and heavier than it looks." },
    { id: 'stoneTry', t: 'cairn0', why: 'There is a gap low in the cairn.', label: 'Set the stone back in the cairn.', teach: 'Now tap the cairn.', sfx: [['arc_stone_2', 0.2], ['arc_stone_2', 0.12, 1.2, 0.5]], set: 'rocks',
      say: ["I set it in the gap low in the cairn.", "It rocks. {note:which way did it lie?}"] },
    { id: 'stoneTurn', hands: 1, why: 'It rocks. Which face saw the weather?', label: 'Turn the stone over in your hand.', teach: 'Tap the stone in your hand to turn it over.', sfx: [['arc_stone_1', 0.08, 1.3]], sign: 'a_lichen',
      say: "I turn it over in my palm. One face is crusted grey-green with lichen. The other is pale and smooth and cold, like the underside of a plate. It lay a long time with that side down." },
    { id: 'stoneSet', t: 'cairn0', why: 'Lichen up, the way it lay.', label: 'Set the stone back on the cairn.', sfx: [['arc_stone_2', 0.26, 0.8]], take: 'the loose stone', set: 'cairnFixed', ask: 'marks',
      say: ["Lichen to the sky, the pale face down, in the gap on the second course.", "It settles with a small grinding sound, and doesn't rock.", "On the pale face of the top stone, scratched small, a tiny cairn. The next cairn up the road shows a little higher against the sky."] },
    { id: 'light', t: 'hill', why: 'somebody keeps them, and there is a light', label: 'Look at the far light.', set: 'sawHill', ask: 'light', do: api => api.swell(0.06, 6),
      say: "Far off, past where the cairns go, a light on a hill. Small and steady, the colour of a lamp turned low. No road goes that way that I can see." },
    { id: 'gateRoad', t: 'cairn', near: 7.5, label: 'Follow the cairns to the light.', need: ['follow the cairns', 'somebody keeps them, and there is a light'],
      say: "The last cairn stands at a five-bar gate, chained and padlocked. A note is nailed to one post. A rusty bucket hangs on the other." },
    /* ---- the gate: two signs, read one after the other */
    { id: 'note', t: 'note', need: [NEED_GATE, 'it is chained, and the padlock hangs on the yard side'], label: 'Read the note.', teach: 'A note is nailed to the post. Tap it to read.', sfx: [['arc_page', 0.25]], set: 'note', ask: 'gate',
      say: ["A note nailed to the post, soft from weather:", { l: "If you're reading this, the lights went out for you too. The land will feed you if you feed it first. Start at the end. The beginning never was. The key is where the rain once went." }, "The padlock hangs on the far side of the chain. The yard side."] },
    { id: 'rust', t: 'bucket', why: 'the key is where the rain once went', label: 'Read the rust on the bucket.', sfx: [['tin_1', 0.12, 0.7]], sign: 'a_rust',
      say: ["Rust has eaten a line round it a hand below the rim, the same line inside and out. It stood the right way up for years, full of rain, and the water sat at that line.", "Then somebody hung it upside down, with whatever the rain had left in it."] },
    { id: 'knock', t: 'bucket', label: 'Knock the bucket out.', sfx: [['tin_1', 0.4], ['tin_1', 0.3, 0.9, 0.28]], give: 'the old key', set: 'key', do: () => { anim.bucket = 0.001; },
      say: ["I lift it off the nail and knock it hard on the post.", "A cake of old silt drops out and breaks on the ground. In it, something hard: a key.", "I hang the bucket back on its nail, the right way up, to catch the rain."] },
    { id: 'try', t: 'lock', label: 'Try the key in the padlock.', sfx: [['tin_1', 0.2, 1.4]], set: 'tried', do: () => { anim.lock = 0.001; },
      say: "I fit the key to the padlock. It goes in a finger's width and grates to a stop. Grit. I stop before anything snaps. {note:where did the rain go?}" },
    { id: 'keyhole', t: 'lock', need: ['clear the lock', 'the rain went in there too'], label: 'Look at the keyhole.', sfx: [['chain_1', 0.14]], sign: 'a_rain', do: () => { anim.lock = 0.001; },
      say: ["I lift the padlock and look at it properly.", RAIN] },
    { id: 'clear', t: 'lock', label: 'Knock the lock clear.', sfx: [['wood_knock_1', 0.3], ['wood_knock_1', 0.3, 1, 0.3], ['wood_knock_1', 0.3, 1.05, 0.6]], do: () => { anim.lock = 0.001; },
      say: "I turn the keyhole to the ground and knock the padlock on the post, once, twice, three times. Dry silt runs out in a thin stream, like an hourglass." },
    { id: 'unlock', t: 'lock', need: [NEED_GATE, 'the keyhole is clear'], label: 'Now the key.', sfx: [['latch_1', 0.5], ['chain_1', 0.2, 1, 0.5], ['hinge_1', 0.4, 1, 1.5], ['creak_2', 0.22, 0.7, 2.2]], take: 'the old key', set: 'gateOpen', do: () => { anim.gate = 0.001; },
      say: ["The key slides all the way in, turns stiffly, then all at once, and the shackle springs.", "I unwind the chain from the yard side, three turns. Whoever locked this gate locked it from inside.", "The gate swings wide with a long, dry creak.", "Carved into the beam over the gate, worn smooth by hands:", { v: "Let go, and go in." }] },
    /* ---- the fire circle: combine two held things; then a sign that decides where I kneel */
    { id: 'goin', t: 'ring', near: 5, need: [NEED_FIRE, 'the cold is coming up out of the ground'], label: 'Go to the fire circle.', ask: 'fire',
      say: ["A ring of stones, swept clean.", "Beside it, things laid out on the ground as if someone knew I was coming."] },
    { id: 'grass', t: 'basket', why: 'everything I need is laid out. by whom?', label: 'Take some tinder from the basket.', sfx: [['cloth_1', 0.3]], give: 'the dry grass', say: "A twist of dry grass." },
    { id: 'fluff', t: 'basket', label: 'Take the cattail fluff.', sfx: [['cloth_1', 0.24, 1.2]], give: 'the cattail fluff', say: "Cattail fluff, pale as smoke. It catches on my fingers." },
    { id: 'fold', hands: 1, label: 'Fold the fluff into the grass', teach: 'Tap your hands, to put them together.', sfx: [['cloth_1', 0.3, 0.9]], take: ['the dry grass', 'the cattail fluff'], give: 'the tinder nest',
      say: "I fold the fluff into the grass, a nest with a soft heart." },
    { id: 'layT', t: 'ring', label: 'Put it in the ring.', sfx: [['cloth_1', 0.2, 0.8]], take: 'the tinder nest', set: 'laidT', say: "I set the nest in the ring, soft heart up." },
    { id: 'twigs', t: 'twigs', label: 'Take a handful of twigs.', sfx: [['wood_knock_1', 0.12, 1.8]], give: 'the twigs', say: "A handful of twigs. They snap clean." },
    { id: 'layW', t: 'ring', label: 'Lay the twigs in the ring.', sfx: [['wood_knock_1', 0.1, 1.6]], take: 'the twigs', set: 'laidW', say: "Twigs, no thicker than a match, leaned over it like a small roof." },
    { id: 'wood', t: 'wood', label: 'Take a piece of split wood.', sfx: [['wood_knock_1', 0.25]], give: 'the split wood', say: "I take a piece of split wood. It's lighter than I expect, dry all the way through." },
    { id: 'layS', t: 'ring', label: 'Lay the split wood on.', sfx: [['wood_knock_1', 0.3, 0.85]], take: 'the split wood', set: 'laidS', say: "A split piece on top, across the twigs." },
    { id: 'matches', t: 'matches', need: ['strike a match', 'three in the box. only three'], label: 'Take the matches.', sfx: [['wood_knock_1', 0.08, 2.2]], give: 'the box of matches', set: 'matches', say: "I pick up the box. It rattles thin." },
    { id: 'strike1', t: 'ring', label: 'Strike a match at the ring.', sfx: [['blow_1', 0.3]], set: 'gust', do: api => { G.gustT = 4; api.puff(FX, 0.3, FZ, 'petal', 6); },
      say: "I cup a match to strike it, and a breath of wind gets in under my hand and across the nest. I stop before I waste it. {note:which way is the wind?}" },
    { id: 'wind', t: 'tuft', why: 'The grass by the ring is leaning. A match is a match lost in the wind.', label: 'Feel which way the wind comes.', sfx: [['blow_1', 0.14, 0.8]], sign: 'a_wind',
      say: ["I wet a finger and hold it up. It goes cold on one side, the ridge side.", "The long grass by the ring leans away from the ridge, every blade the same way."] },
    { id: 'strike2', t: 'ring', stand: UPWIND, why: 'wind down off the ridge: strike with your back to it', label: 'Strike a match at the ring.', sfx: [['match_1', 0.5], ['fire_catch_1', 0.4, 1, 1.1]], take: 'the box of matches', set: 'lit', mood: ['ember', 9],
      do: api => { api.strike(3.4); G.litAt = G.t + 0.9; },
      say: ["I kneel with my back to the ridge, so the wind comes over my shoulder and into the nest.", "I strike one. A hiss, a bloom of sulphur, a small flame shaking in my cupped hands.", "I hold it under the grass. The grass takes it and hands it up to the twigs, and the twigs to the sticks, the way the pile seemed to ask.", "{note:only a few left}"] },
    /* ---- dusk and night: two more signs, the second left by whoever walked here */
    { id: 'dusk', t: 'ridge', delay: 5, need: ['watch the night come', 'the light is going over the ridge'], label: 'Watch the sky over the ridge.', sign: 'a_dusk', set: 'night', mood: ['night', 22], wait: 1,
      say: ["I sit back on my heels and watch it. The ridge goes from violet to grey. One star, then three.", "On the far side of the log bench, away from the fire, the dew is already coming."],
      then: api => api.write("Night comes up out of the ground, the way it always has.") },
    { id: 'tracks', t: 'prints', why: 'something walked here before me', label: 'Look at the prints by the ring.', sign: 'a_tracks',
      say: ["In the dust at the edge of the ring, lit sideways by the fire, prints I didn't see in the dusk.", "Three toes forward, one back. A line of them, walking, not hopping, right up to the warm stones and away."] },
    /* ---- sit, and be still, and something comes */
    { id: 'sit', t: 'seat', need: ['stay still', 'whatever walked here might come back'], label: 'Sit by the fire.', wait: 1,
      do: () => { sit(SEAT.x, SEAT.z + 0.12, FX, FZ); G.warmHands = true; },
      say: ["The fire is going. It doesn't need me right now, and that feels like a kind of welcome.", "I sit by the stones. After a while I realize the quiet isn't empty. It's full of small things: a cricket, the grass settling, my own breath."] },
    { id: 'still', resume: 'sit', still: 7, teach: 'Sit a while. When you are still, things come close.', wait: 1, sfx: [['cloth_1', 0.2, 0.7], ['cloth_1', 0.2, 0.8, 0.25], ['cloth_1', 0.16, 0.9, 0.5]], do: api => crowStart(api),
      say: ["Wings, close over my head. Something pale comes down out of the dark and lands on a stone of the ring.", "A crow. A crow as white as ash, every feather of her. She folds herself small and looks at me with one eye."] },
    { id: 'crowIn', resume: 'sit', why: 'she is looking at me with one eye', page: { say: [], choices: [['Stay still and let her look', { do: () => crowTo('walk') }]] } },
    { id: 'crow0', resume: 'sit', page: { say: ["I don't move. She walks the rim of the ring, stone to stone, and stops on the one nearest my knee.", "Up close she isn't pure white. There is grey at the tips, like the edge of a coal.", { say: "You stayed." }, "Her voice isn't in my ears, exactly. It is more like remembering something someone once said to me."],
      choices: [['Stay still', {}], ['Ask what she wants', { set: 'crowAsk' }]] } },
    { id: 'crow2', resume: 'sit', if: f => f.crowAsk, page: { say: ["\"What do you want?\" It comes out too loud. She doesn't flinch.", { say: "Want. Hm." }, "She looks at the ash, then at the dark past the woodpile, then back at me.", { say: "Grubs. Warm stones. To know who sits at this fire." }],
      choices: [['Hold still and let her look', {}]] } },
    { id: 'crow1', resume: 'sit', page: { say: ["She tips her head and looks at me with one eye. Then she turns and looks with the other, slowly, the way you read both pages of an open book.", { say: "Turn a little. The other side." }, "I turn my face to the fire. I can feel her looking at my ear, my jaw, the soot on my hands.", { say: "There. Now I have you." }, "She reads me the way I read the rust, and the grass, and the prints in the dust. Slowly. Both sides."],
      choices: [['Ask what she will do with it', { set: 'crowFace' }], ['Let her be', {}]] } },
    { id: 'crow3', resume: 'sit', if: f => f.crowFace, page: { say: ["\"What will you do with it? My face.\"", { say: "Keep it. Tell it." }, "She shakes out every feather at once, the way you shake out a blanket, and settles again.", { say: "The others will know you. Next spring. The spring after. Their young ones, who were never here." }, { say: "Come and see how far a face goes." }],
      choices: [['Stay by the fire', {}]] } },
    { id: 'crowGo', resume: 'sit', auto: 0.4, wait: 1, sfx: [['cloth_1', 0.2, 0.8], ['cloth_1', 0.16, 0.9, 0.22]], set: 'feather', ask: 'crow', do: api => { crowTo('out'); api.sfxAt('arc_crow', [PERCH2[0] + 6, 5, PERCH2[1] - 9], 0.5, 1, 1.6, { ref: 5 }); },
      say: ["She lifts off without a sound, crosses the firelight once, low, and is gone into the dark.", "On the stone where she stood, one white feather. I lay it in this book, here, between these pages."] },
    /* ---- the first choice: three ways to keep a fire */
    { id: 'heart', enter: api => { api.set('heart'); G.lookAt = null; }, page: { say: ["The flames go down. What's left is the heart of it: a bed of coals, red and orange and a deep throbbing rose, every one of them breathing.", "No smoke now, and almost no sound. Just heat, coming off in waves I can see bending the stars.", { v: "Will you keep it till morning?" }],
      choices: [
        ['Bank it under its ash', { set: ['embers', 'banked'], say: ["With a stick I rake the coals together into one heap, close, so they keep each other warm. Then I draw the ash up over them, all the way, the way I'd pull a blanket over someone asleep.", "The light goes out of the circle. The heat doesn't. I can feel it through the grey, steady as a body.", "The fire isn't gone. It is only resting, the way I will be soon."] }],
        ['Carry some of it inside', { set: ['embers', 'pot'], give: 'the ember pot', say: ["By the bench sits a clay pot with a lid full of small holes, black inside from use. I put a handful of ash in the bottom, lift three good coals in with two sticks, and settle the lid.", "The holes glow. The pot is warm in my hands and getting warmer. I am carrying fire."] }],
        ['Let it go out', { set: ['embers', 'out'], say: ["I let it go. I don't add anything. I only watch.", "The coals dim one by one, from the edges in. Red, then less red, then a grey that still glows if I breathe on it. I don't breathe on it.", "The last coal holds on longer than the others. Then it doesn't.", { v: "Letting it end is part of keeping it." }] }]] } },
    /* ---- the house */
    { id: 'toHouse', t: 'hdoor', enter: () => rise(), need: ['light the stove', 'cold all through. the house has never had my smoke'], label: 'Go to the kitchen.', sfx: [['door_open_1', 0.35]],
      do: api => api.enter('kitchen', { x: KIT.x + 0.3, z: 2.05, yaw: 0.42, then: () => { api.sfx('door_close_1', 0.3); api.write("The kitchen. Cast iron, cold as a stone in a creek. A shelf of jars, a sack of flour, a wooden bowl worn pale inside, a woodbox. A grey cat on the woodbox opens one eye at me and closes it."); } }) },
    { id: 'damper', back: { place: 'kitchen', pos: [KIT.x, 2.05, 0] }, t: 'damper', delay: 4.5, label: 'Open the damper.', sfx: [['iron_open_1', 0.3]], set: 'damper', say: "I reach up and turn the handle along the pipe. Open. The draft pulls at my fingers, faintly." },
    { id: 'shav', t: 'shavings', label: 'Take a handful of shavings.', sfx: [['cloth_1', 0.2, 1.3]], give: 'the shavings', say: "A handful of shavings, light as nothing." },
    { id: 'shavIn', t: 'firebox', label: 'Put the shavings in the firebox.', sfx: [['cloth_1', 0.2, 0.8]], take: 'the shavings', set: 'kShav', say: "Shavings on the grate, loose, a nest with air in it." },
    { id: 'kind', t: 'woodbox', label: 'Take kindling from the woodbox.', sfx: [['wood_knock_1', 0.12, 1.8]], give: 'the kindling', say: "Kindling, split thin as fingers." },
    { id: 'kindIn', t: 'firebox', label: 'Put the kindling in.', sfx: [['wood_knock_1', 0.1, 1.6]], take: 'the kindling', set: 'kKind', say: "Kindling crossed over it." },
    { id: 'split', t: 'woodbox', label: 'Take a split piece.', sfx: [['wood_knock_1', 0.25]], give: 'the split wood', say: "A small split piece." },
    { id: 'splitIn', t: 'firebox', label: 'Put the split wood in.', sfx: [['wood_knock_1', 0.3, 0.85]], take: 'the split wood', set: 'kSplit', say: "Dry split wood across the kindling, not packed: air has to get between." },
    { id: 'stove', t: 'firebox', label: 'Light the stove.', set: 'stove', mood: ['roomWarm', 8], wait: 1,
      do: api => { if (api.has('the ember pot')) { api.sfx('tin_1', 0.1, 0.6); } else { api.strike(3.2); api.sfx('match_1', 0.45); } api.drop('the ember pot'); api.sfx('fire_catch_1', 0.3, 1, 1.0); api.sfx('hearth_iron_close', 0.25, 1, 2.6); api.after(1.2, () => api.wash()); },
      say: f => [f.pot ? "I tip a coal out of the pot." : "I strike a match.", "Small fire, long heat. The iron ticks as it warms. The house has been cold a long time, and it warms slowly, the way a person wakes.", "I hold my hands out to it like someone saying hello."] },
    /* ---- night, and the first morning */
    { id: 'bed', t: 'bench', need: ['lie down for the night', 'my eyes are closing. whatever comes, comes tomorrow'], label: 'Night. Lie down here.', wait: 1, sfx: [['cloth_1', 0.3, 0.7]],
      do: api => { P.x = KIT.x + 1.45; P.z = 0.95; api.lie(); },
      say: ["I lie down along the bench. The warmth comes up into my back from below, steady as a held note.", "My eyes close before I decide they should."] },
    { id: 'nightfall', resume: 'bed', page: { say: ["The day comes to its end on the page.", "A fire, lit with a match from a thin box.", "The pen gets heavy. The last word trails off the line."],
      choices: [['Sleep', { do: api => api.veil(() => { api.set('dawn'); api.S.day = 2; api.rise(); P.x = KIT.x + 1.2; P.z = 0.9; api.cam.yaw = 1.2; api.cam.lp = 0; api.setMood('roomDawn', 0.01); api.sync(); }, 1.6) }]] } },
    { id: 'wake', auto: 1.2, need: ['see what is calling in the barn', 'a lantern is lit in there. who lit it?'], sfx: [['bird_robin_1', 0.1], ['bird_blackbird_2', 0.08, 1, 0.7], ['bird_small_1', 0.08, 1, 1.5]],
      say: ["{note:the first morning} I wake to a sound I have never heard from inside a house: birds, hundreds of them, all talking at once.", "Grey light at the window. The blanket smells of wool and smoke. For a moment I don't know where I am, and it doesn't frighten me.", { v: "Good morning. You stayed." }] },
    { id: 'outside', t: 'kdoor', label: 'Go out to the yard.', sfx: [['door_open_1', 0.35]],
      do: api => api.enter('out', { x: HOUSE.x + 4.4, z: HOUSE.z, yaw: -Math.PI / 2, then: () => { api.sfx('door_close_1', 0.25); G.goatAt = G.t + 2; } }) },
    { id: 'ashGo', back: { place: 'out', pos: [HOUSE.x + 4.4, HOUSE.z, -Math.PI / 2] }, t: 'ring', near: 4.2, label: 'Go back to the fire circle.', say: "In the ash, lines that weren't there last night." },
    { id: 'ash', t: 'ring', label: 'Look at the ash in the ring.', wait: 1, do: api => api.swell(0.06, 6),
      say: f => ["In the ash, scratched with a stick: a gate, a house with smoke going up, and a small figure at the gate, seen from behind.", f.banked ? "Someone drew this in the night, while the fire kept." : "Someone drew this in the night, while I slept.", "The barn, across the yard. Something in there is calling."] },
    { id: 'barn', t: 'barn', near: 3.3, label: 'Go to the barn.', wait: 1,
      do: api => { const p = [BARN.x - 1.5, 1, BARN.z]; api.sfxAt('goat_1', p, 0.9, 1, 0.2, { ref: 3, dull: 2600 }); api.sfxAt('creak_2', p, 0.5, 0.8, 1.8, { ref: 3, dull: 2000 }); api.sfxAt('goat_3', p, 0.8, 1, 3.6, { ref: 3, dull: 2600 }); api.swell(0.08, 8, 3); },
      say: ["A line of lantern light under the barn door. Inside, something shifts its weight and sighs.", "A soft bleat, and the creak of a board taking weight."] },
    { id: 'last', auto: 2.6 }
  ],

  update(dt, t, api) {
    const f = api.S.f, out = G.place == 'out', cp = camera.position;
    /* the fire: it grows when lit, sinks to coals, sleeps under ash or goes out */
    const want = !f.lit || f.dawn ? 0 : f.banked || f.out ? 0 : f.heart ? 0.2 : 1;
    if (f.lit && G.litAt && G.t > G.litAt && !G.fireSnd) { G.fireSnd = true; api.wash(); api.buzz([18, 60, 30]); api.puff(FX, 0.6, FZ, 'spark', 12); }
    if (f.lit && !G.litAt && !G.fireSnd && out && want > 0) { G.fireSnd = true; G.fireGrow = want; }
    if (!G.litAt || G.t > G.litAt) G.fireGrow = (G.fireGrow || 0) + (want - (G.fireGrow || 0)) * Math.min(1, dt * (want > (G.fireGrow || 0) ? 0.45 : 0.3));
    air(api, f, t, out);
    const flick = RM ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7 + 1.3) + 0.04 * Math.sin(t * 5.1);
    fire.userData.set(G.fireGrow || 0, flick, t, camera);
    U.uWarm.value += ((f.lit && !f.night ? 1 : f.lit ? 0.5 : 0) - U.uWarm.value) * Math.min(1, dt * 0.16);
    /* a breath of wind when the match is cupped, and the grass that tells of it */
    if (G.gustT > 0) G.gustT -= dt;
    const wind = RM ? 0.3 : G.gustT > 0 ? 2.1 : f.gust && !f.lit ? 1.35 : 1; U.uWind.value += (wind - U.uWind.value) * Math.min(1, dt * 1.5);
    /* small movements: the door, the gate, the bucket, the padlock, the note, the feather */
    if (anim.door) { anim.door = Math.min(1, anim.door + dt / 2.2); const a = 1 - Math.pow(1 - anim.door, 3); A.leaf.rotation.y = -1.9 * a; if (anim.door >= 1) anim.door = 0; }
    if (anim.gate) { anim.gate = Math.min(1, anim.gate + dt / 5.6); const g = clamp((anim.gate - 0.22) / 0.78, 0, 1), a = 1 - Math.pow(1 - g, 3);
      A.gate.rotation.y = 1.78 * a + (RM ? 0 : Math.sin(g * 14) * 0.05 * (1 - g) * sm(0.5, 0.8, g)); U.uBow.value = RM ? 0 : Math.sin(g * Math.PI) * sm(0, 0.15, g); if (anim.gate >= 1) { anim.gate = 0; U.uBow.value = 0; } }
    if (anim.bucket) { anim.bucket = Math.min(1, anim.bucket + dt / 1.4); const a = anim.bucket; A.bucket.rotation.x = Math.PI * sm(0.35, 1, a); A.bucket.position.y = 1.36 + Math.sin(sm(0, 0.5, a) * Math.PI) * 0.12; A.bucket.position.z = 0.27 + Math.sin(a * Math.PI) * 0.12; if (a >= 1) anim.bucket = 0; }
    if (anim.lock) { anim.lock += dt / 0.9; const a = Math.min(1, anim.lock); A.padlock.rotation.z = Math.sin(a * Math.PI) * 0.8; A.padlock.position.y = 0.9 + Math.sin(a * Math.PI) * 0.06; if (a >= 1) anim.lock = 0; }
    A.note.rotation.z = Math.sin(t * 1.4) * 0.03 * U.uWind.value; A.feather.rotation.x = 0.25 + Math.sin(t * 1.9) * 0.07 * U.uWind.value;
    /* lights: the cairns glow and hum as I pass; the light on the hill, and what answers it; the crack of the door */
    const g = A.glow, pulse = 0.75 + 0.25 * Math.sin(t * 1.3), live = G.started && !G.ended && out;
    const c0 = live ? sm(6, 1.6, Math.hypot(P.x - C0.x, P.z - C0.z)) * (f.cairnFixed ? 1 : 0.35) : 0, c1 = live ? Math.max(sm(6, 1.6, Math.hypot(P.x + 2.6, P.z - 1.6)), f.cairnFixed && !f.gateOpen ? 0.55 : 0) : 0;
    g[0](C0.x, hgt(C0.x, C0.z) + 0.62, C0.z, c0 * pulse * 0.8, 170); g[1](-2.6, hgt(-2.6, 1.6) + 0.72, 1.6, c1 * pulse * 0.8, 180);
    api.humTo(Math.max(c0, c1) * 0.07, c0 > c1 ? [C0.x, 0.6, C0.z] : [-2.6, 0.7, 1.6]);
    const hx = cp.x + HILL.ox, hz = cp.z + HILL.oz, night = out && !f.dawn;
    g[3](hx, HILL.y, hz, night ? (G.started ? 0.85 : 0.5) : 0, -9);
    g[4](hx + 9, HILL.y - 0.6, hz + 2, night && f.lit && !f.embers ? sm(7, 12, G.t - (G.litAt || 0)) * (RM ? 0.8 : 0.6 + 0.25 * Math.sin(t * 9) + 0.15 * Math.sin(t * 23)) : 0, -7);
    g[2](-1.42, 2.08, 0.16, out ? 0.25 + 0.2 * Math.sin(t * 2.1) : 0, 36);
    g[5](RX, hgt(RX, DZ) + 0.12, DZ + 0.16, G.place == 'dark' && G.started ? 0.5 + 0.12 * Math.sin(t * 1.7) : 0, 260);
    g[6](PERCH2[0], 0.36, PERCH2[1], f.feather && out && !f.dawn ? 0.35 + 0.15 * Math.sin(t * 2.3) : 0, 60);
    g[7](BDOOR.x - 0.3, 0.15, BDOOR.z, f.dawn && out ? 0.55 + (RM ? 0 : 0.12 * Math.sin(t * 7) * Math.sin(t * 3.1)) : 0, 420);
    /* the fireflies gather in a ring for a moment when I stand still; and the place grows quieter */
    const q = RM ? 0 : sm(5, 13, G.still || 0); U.uQuiet.value += (q - U.uQuiet.value) * Math.min(1, dt * 1.5);
    const mu = motes.material.uniforms; G.gT = G.gT || 0; camera.getWorldDirection(tmp);
    if (!RM && out && G.still > 9 && G.gT <= 0 && t > (G.gNext || 0) && !f.dawn) { G.gT = 7; G.gNext = t + 20; mu.uGC.value.set(cp.x + tmp.x * 5.5, cp.y + 0.5, cp.z + tmp.z * 5.5); mu.uGR.value.set(-tmp.z, 0, tmp.x).normalize(); }
    if (G.gT > 0) { G.gT -= dt; if (G.still < 0.2 && G.gT > 1.2) G.gT = 1.2; }
    mu.uGather.value = G.gT > 0 ? sm(7, 4.5, G.gT) * sm(0, 1.2, G.gT) : 0; motes.visible = !f.dawn;
    /* a bird now and then; at first light, many, and something calling from the barn */
    /* the white crow: down out of the dark, along the rim, and away */
    if (crowT) {
      const c = crowT; c.t += dt; let flap = 0, x, y, z, h = 0;
      if (c.ph == 'in') { const k = clamp(c.t / 3.4, 0, 1), e = 1 - Math.pow(1 - k, 2.2); x = PERCH1[0] - 7 * (1 - e); z = PERCH1[1] - 9 * (1 - e); y = 0.3 + 6.5 * (1 - e) * (1 - e) + Math.sin(k * Math.PI) * 0.5; flap = 1 - sm(0.85, 1, k); h = Math.atan2(7, 9); if (k >= 1) crowTo('perch'); }
      else if (c.ph == 'perch') { x = PERCH1[0]; z = PERCH1[1]; y = 0.3; h = Math.atan2(P.x - x, P.z - z); }
      else if (c.ph == 'walk') { const k = clamp(c.t / 3.2, 0, 1), a0 = Math.atan2(PERCH1[1] - FZ, PERCH1[0] - FX), da = wrap(Math.atan2(PERCH2[1] - FZ, PERCH2[0] - FX) - a0), a = a0 + da * k;
        x = FX + Math.cos(a) * 0.98; z = FZ + Math.sin(a) * 0.98; y = 0.3 + (RM || k >= 1 ? 0 : Math.abs(Math.sin(k * 5 * Math.PI)) * 0.09);
        h = k < 1 ? Math.atan2(-Math.sin(a) * Math.sign(da), Math.cos(a) * Math.sign(da)) : Math.atan2(P.x - x, P.z - z); flap = k < 1 ? 0.12 : 0; }
      else if (c.ph == 'out') { const k = clamp(c.t / 3.6, 0, 1), e = k * k; x = PERCH2[0] + 9 * e + Math.sin(k * 3) * 0.6; z = PERCH2[1] - 13 * e; y = 0.3 + 7 * e + Math.sin(k * Math.PI) * 0.7; flap = 1; h = Math.atan2(9, -13); if (k >= 1) { crowT = null; crow.visible = false; G.lookAt = null; } }
      if (crowT) {
        crow.visible = out; crow.position.set(x, y, z); crow.rotation.y = h + (c.ph == 'perch' || (c.ph == 'walk' && c.t > 3.2) ? 0.5 : 0); crow.rotation.z = c.ph == 'perch' || c.ph == 'walk' ? (RM ? 0.1 : Math.sin(t * 0.7) > 0.3 ? 0.22 : -0.05) * 0.6 : 0;
        const w = flap ? Math.sin(t * 15) * 0.95 * flap + 0.15 : -1.42; A.wing[0].rotation.z = -w; A.wing[1].rotation.z = w; A.wing.forEach(g => { g.rotation.x = flap ? 0 : 0.35; g.scale.set(flap ? 1 : 0.62, 1, flap ? 1 : 1.25); g.position.y = flap ? 0.24 : 0.27; });
        if (G.sitting) G.lookAt = { p: [x, y + 0.25, z] };
      }
    }
  }
});
const tmp = new THREE.Vector3();

/* the air of the place. Every source stands somewhere: the fire in its ring, wind in three trees, crickets in three
   patches of grass, birds in the branches, an owl far off, the draft at the door, whatever is in the barn. The beds
   cross over as the light changes: dusk wind, night crickets and the owl, a chorus at first light. */
const TREES = [[-6.5, 4.5, -7.5], [8.5, 4.5, 6], [8.5, 5, -8], [-10.5, 5, 4.5], [-6.5, 4.5, 15], [19.5, 5, -17], [-15, 5, -16.5]];
function air(api, f, t, out) {
  const on = G.started ? (G.ended ? 0.4 : 1) : 0, dawn = !!f.dawn, night = !!f.night && !dawn, dark = G.place == 'dark';
  api.loop('loop_wind_1', on * (dawn ? 0.05 : night ? 0.07 : 0.11), 4);
  const tw = on * (dawn ? 0.3 : night ? 0.36 : 0.55) * (G.gustT > 0 ? 1.8 : 1);
  api.emit('wind_a', 'loop_wind_1', TREES[0], tw, 3, { ref: 5, rate: 1.14 }); api.emit('wind_b', 'loop_wind_1', TREES[1], tw, 3, { ref: 5, rate: 0.9 }); api.emit('wind_c', 'loop_wind_1', TREES[2], tw * 0.8, 3, { ref: 5, rate: 1.27 });
  const ck = on * (dawn ? 0 : night ? 0.5 : 0.2);
  api.emit('crk_a', 'loop_crickets_1', [6.5, 0.2, -5], ck, 5, { ref: 3.5 }); api.emit('crk_b', 'loop_crickets_1', [-6, 0.2, -17], ck, 5, { ref: 3.5, rate: 1.07 }); api.emit('crk_c', 'loop_crickets_1', [-4.5, 0.2, 11], ck, 5, { ref: 3.5, rate: 0.94 });
  api.emit('draft', 'loop_wind_1', [RX, 0.25, DZ], on && dark ? 0.2 : 0, 1.5, { ref: 1.4, rate: 1.5, near: true });
  const fg = G.fireGrow || 0; api.emit('fire', 'loop_fire_1', [FX, 0.4, FZ], on * (fg > 0.02 ? 0.25 + 0.75 * fg : 0), 2.5, { ref: 2.4 });
  if (!on || G.ended) return;
  /* birds: a few at dusk, none at night, many at first light, each from a tree */
  if (t > (G.birdAt || 5)) { G.birdAt = t + (dawn ? 1.2 + Math.random() * 2.6 : 12 + Math.random() * 14);
    if (!night && !dark) { const tr = TREES[Math.random() * TREES.length | 0], names = dawn ? ['bird_blackbird_1', 'bird_robin_2', 'bird_small_2', 'bird_robin_1', 'bird_blackbird_2', 'bird_small_1'] : ['bird_blackbird_1', 'bird_robin_2', 'bird_small_2'];
      api.sfxAt(names[Math.random() * names.length | 0], [tr[0] + (Math.random() - 0.5) * 3, tr[1] + 1, tr[2] + (Math.random() - 0.5) * 3], dawn ? 0.9 : 0.6, 0.94 + Math.random() * 0.12, 0, { ref: 6 }); } }
  /* the owl, at night, from the dark beyond the ridge side */
  if (night && t > (G.owlAt || 0)) { const first = !G.owlAt; G.owlAt = t + 26 + Math.random() * 24; if (!first) api.owl([FX - 34 + Math.random() * 20, 10, FZ - 44]); }
  /* at first light something in the barn calls, behind its door */
  if (dawn && t > (G.goatAt || 0)) { G.goatAt = t + 8 + Math.random() * 7; api.sfxAt(Math.random() < 0.5 ? 'goat_1' : 'goat_3', [BARN.x - 1.5, 1, BARN.z], 0.75, 1, 0, { ref: 3.5, dull: 2200 }); }
}
