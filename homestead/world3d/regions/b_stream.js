/* b_stream: chapter two. It opens with the first person I meet (STORY.md 19): down the ridge, toward the bells and the
   smoke I saw at first light, a woman who keeps goats is leaning on the gate of the pen. Then I go down the west slope to the water. Willows, a ford, a fish weir, and a man who has been
   saying one thing to the stream for a long time. I learn to read water (broken is shallow, smooth is deep, fish hold on
   the line between), to cross it three ways, to mend a weir, and to leave the old fish. A heron, a night, and in the
   morning I can see the bed of the stream. See STORY.md and BUILD.md (chapter 2). The words are new, in VOICE.md's ear. */
import { THREE, RM, clamp, sm, rr, rnd } from '../core/base.js';
import { camera } from '../core/gfx.js';
import { region } from '../core/game.js';
import { G } from '../core/state.js';
import { P } from '../core/player.js';
import { MAP, hgt, streamX } from '../world/map.js';
import { M, box, cyl, ball, shade2, vary, paintMat, made, INKTHIN } from '../world/paint.js';
import { makeFire } from '../world/fire.js';
import { heron, fishFill, reeds, stone, wonderGlow } from './bc/forms.js';
import { woods } from './a_woods.js';
import { hidden, wave, stir } from '../world/magic.js';

/* ---- where things are. North is -z and the stream runs north; the far bank is the west one (-x) */
const sx = streamX, wy = z => hgt(sx(z), z) + 0.6, Y = hgt, D = 8;                  /* D: the ring waits this long for me to find my own way */
const over = (x, z, y = 0) => wy(z) - Y(x, z) + y;                                 /* a height above the ground that sits on the water */
const GATE = MAP.gate, BEND = [-28, -66], HOUSE = [MAP.house[0], Y(MAP.house[0], MAP.house[1]) + 2.2, MAP.house[1]];
const ZF = -85, ZL = -72, ZW = -110, ZP = -117, ZG = -80;                                     /* the ford, the narrows, the weir, the heron's pool */
const WIL = [sx(-82) + 6.2, -82], EDGE = [sx(-83) + 3.5, -83], RIF = [sx(ZF), ZF], FORD_E = [sx(ZF) + 3.9, ZF], FORD_W = [sx(ZF) - 5.0, ZF];
const STONES = [2.3, 0.75, -0.8, -2.35].map(d => [sx(ZF) + d, ZF + (d > 0 ? 0.25 : -0.2) * (Math.abs(d) < 1 ? -1 : 1)]);
const BANK = [sx(-79) + 4.7, -79], COT = [sx(ZL) + 8.6, -69.4], LIMB = [sx(ZL) + 5.2, -73.4], NARROW_E = [sx(ZL) + 3.9, ZL], NARROW_W = [sx(ZL) - 5.0, ZL];
const LOW_W = [sx(ZG) - 5.0, ZG];
const WEIR = [sx(ZW), ZW], POINT = [sx(ZW) + 0.1, ZW - 1.9], GAP = [sx(ZW) - 1.55, ZW - 0.95], WORK = [sx(ZW) - 4.1, ZW + 0.5];
const ORRIN = [sx(ZW) - 3.3, ZW - 2.0], ORRIN2 = [sx(ZW - 4) - 3.7, ZW - 4.6], WITHY = [sx(ZW + 5) - 6.4, ZW + 5], ROCKS = [sx(ZW + 2.6) - 4.6, ZW + 2.6];
const SEAM = [sx(ZW - 4) - 0.6, ZW - 4], SEAM_ST = [sx(ZW - 4) - 4.2, ZW - 3.6];
const SEAT = [sx(ZP) - 4.5, ZP + 0.4], POOL = [sx(ZP) + 0.6, ZP - 1.2], HERON = [sx(ZP - 1.5) + 1.9, ZP - 2.2];
const LEAN = MAP.leanto, LFIRE = [LEAN[0] + 2.0, LEAN[1] - 0.9], LSEAT = [LEAN[0] + 3.4, LEAN[1] + 0.5], LBED = [LEAN[0] - 0.2, LEAN[1] + 0.4], LORRIN = [LEAN[0] + 0.9, LEAN[1] - 2.3];
const WBED = [sx(ZP - 3) - 6.6, ZP - 3], LOOK = MAP.lookout;
/* the valley's own far pines have no trunks to walk into, and their lowest boughs are at eye height: I go round these */
const PINES = [[-76.8, -100.8, 2.3], [-78.7, -94.3, 1.3], [-77.5, -90.3, 1.3], [-80.9, -88.9, 1.3], [-81.5, -92.5, 1.3], [-85.3, -76.8, 1.6], [-85.8, -98.3, 1.3], [-87.3, -95.2, 1.3], [-104.5, -103.8, 2.2]];
/* things to look closer at (STORY.md 17): silt on the inside of the bend and a cut bank across from it, flood wrack in a
   willow, a stone with something living under it, a dark line on the rocks, and long-toed prints in the mud */
const ZS = -68.5, SILT = [sx(ZS) + 3.2, ZS], ZB = -117.7, BAR = [sx(ZB) - 4.2, ZB], DRIFT = [sx(-76) + 7.4, -77], SLACK = [sx(ZB) - 2.0, ZB], CASES = [sx(-97) - 2.5, -97], LINE = [sx(-118.4) - 5.5, -118.4], PRINTS = [sx(-115.6) - 5.5, -115.6];
const WONDER = [{ p: [SILT[0], wy(ZS) + 0.25, ZS], seen: 'b_sawBend', when: f => f.b_drank && !f.b_far }, { p: [BAR[0], Y(...BAR) + 0.25, BAR[1]], seen: 'b_sawBend', when: f => f.b_far }, { p: [DRIFT[0], Y(...DRIFT) + 0.7, DRIFT[1] + 0.4], seen: 'b_sawDrift', when: f => f.sleeves },
  { p: [CASES[0], wy(CASES[1]) + 0.3, CASES[1]], seen: 'b_sawCases', when: f => f.b_far }, { p: [LINE[0], Y(...LINE) + 0.5, LINE[1]], seen: 'b_sawLine', when: f => f.b_far }, { p: [PRINTS[0] + 0.8, Y(PRINTS[0] + 0.8, PRINTS[1]) + 0.2, PRINTS[1]], seen: 'b_sawPrints', when: f => f.b_far }];
const B = {}, an = { limb: 0, basket: 0 };
/* what stillness shows here (world/magic.js): a ring of small lights in the wet grass under the willow */
hidden({ id: 'b_willow', kind: 'ring', at: () => [WIL[0] - 1.2, Y(WIL[0] - 1.2, WIL[1] + 0.8), WIL[1] + 0.8], reach: 12 });
/* the one impossible thing at the water: the weir is whole, and for one breath the stream runs back up through it */
const uphill = api => () => { api.water('b').back(WEIR[0], WEIR[1] + 2, 10, 2.8); wave(WEIR[0], WEIR[1], 0.7, 3); stir(1.4); api.warmHum(0.045, 2); api.swell(0.04, 3, 1.5); };
const UPHILL = ["For one breath the water at the weir runs the other way. Back up, toward the hills.", "Then down again, the way it always goes."];
let her = null, herT = null, fire = null;

function build(api) {
  const S = api.solid, L = api.leaf, add = (fill, x, y, z, ink = INKTHIN, mat) => { const m = made(fill, ink, mat); m.position.set(x, Y(x, z) + y, z); api.group.add(m); return m; };
  const wood = shade2('#5e4636', '#9a7a56', -21, -15), grey = vary('#a39a8c', 0.08), wet = vary('#6f6a62', 0.1);

  /* ---- the slope: a few thorn bushes and stones where the path bends, and long grass that says which way the wind goes */
  [[-12, -58.5], [-24, -62.5], [-33, -69], [-44, -72.5], [-58, -81.5], [-41, -78]].forEach(([x, z], i) => { stone(S, x, Y(x, z) + 0.1, z, rr(0.35, 0.7), 0.45);
    if (i % 2) for (let k = 0; k < 4; k++) L.add(ball(rr(0.3, 0.5), 1), M(x + rr(-0.7, 0.7), Y(x, z) + rr(0.4, 0.8), z + rr(-0.6, 0.6), 0, 0, 0, 1, 0.7, 1), vary('#7a8f4a', 0.14), { round: true, sway: 0.4 }); });

  /* ---- willows, on both banks. Willow means water near the top of the ground */
  [[WIL[0], WIL[1], 1.15], [sx(-90) + 6.5, -90.5, 1], [sx(-76) + 7.4, -77, 0.9], [sx(-96) + 7, -96, 1.05], [sx(-66) + 6, -64, 1],
    [WITHY[0] - 0.9, WITHY[1] - 0.4, 1.05], [WBED[0] - 1.9, WBED[1] - 1.3, 1.25], [sx(-121) + 6.5, -122, 1.1], [sx(-104) + 7, -105, 0.95]].forEach(([x, z, s]) => api.willow(x, z, s));
  B.wil = [[WIL[0], Y(...WIL) + 3, WIL[1]], [WITHY[0], Y(...WITHY) + 3, WITHY[1]], [WBED[0] - 1.9, Y(...WBED) + 3, WBED[1] - 1.3], [sx(-66) + 6, Y(sx(-66) + 6, -64) + 3, -64]];
  /* reeds and rushes along the wet edges */
  for (let z = -60; z > -122; z -= 3.4) { const e = rnd() < 0.5 ? 1 : -1, x = sx(z) + e * rr(3.5, 4.3); if (Math.abs(z - ZF) < 3.5 || Math.abs(z - ZL) < 2.5 || Math.abs(z - ZW) < 3 || (e < 0 && Math.abs(z - ZP) < 3)) continue; reeds(L, Y, x, z, 7, 0.7); }
  /* stones in the water and along it */
  for (let i = 0; i < 46; i++) { const z = rr(-124, -56), x = sx(z) + rr(-4.6, 4.6), r = rr(0.12, 0.42); if (Math.abs(z - ZF) < 2 && Math.abs(x - sx(z)) < 3.4) continue; stone(S, x, Math.min(Y(x, z), wy(z) - 0.02) + r * 0.2, z, r, 0.5, i % 3 ? wet : null); }

  /* ---- the ford: where the stream spreads and breaks. Four stones a stride apart, and the open hand on the last */
  STONES.forEach(([x, z], i) => stone(S, x, wy(z) - 0.1, z, 0.44 - (i == 2 ? 0.06 : 0), 0.4, vary(i == 3 ? '#b3a492' : '#9a9486', 0.06)));
  for (let i = 0; i < 16; i++) { const x = sx(ZF) + rr(-3.2, 3.2), z = ZF + rr(-2.2, 2.2); stone(S, x, wy(z) - 0.13, z, rr(0.1, 0.2), 0.5, wet); }
  B.hand = add(b => api.handMark(b, 1.5, vary('#e6dcc4', 0.03)), STONES[3][0], over(...STONES[3], 0.09), STONES[3][1], null, paintMat({ glow: 0.14, side: THREE.DoubleSide })); B.hand.rotation.set(-Math.PI / 2, 0, 0.5);
  /* the white of broken water at the ford: a few pale flecks that come and go (one small mesh) */
  B.foam = add(b => { for (let i = 0; i < 26; i++) b.add(box(rr(0.12, 0.34), 0.012, 0.05), M(rr(-3.1, 3.1), rr(0, 0.02), rr(-1.9, 1.9), 0, rr(-0.5, 0.5), 0), vary('#f4f1e4', 0.03)); }, RIF[0], over(...RIF, 0.03), RIF[1], null, paintMat({ glow: 0.25 }));
  /* a flat stone on the near bank, for someone who would rather wait */
  stone(S, BANK[0], Y(...BANK) + 0.16, BANK[1], 0.62, 0.36, vary('#b3a492', 0.05));

  /* ---- the narrows: a great cottonwood, one of its trunks down along the bank, and a limb I can lift */
  api.tree(COT[0], COT[1], 1.9, { tr: 0.55 }); api.tree(COT[0] + 4.5, COT[1] - 6, 1.5);
  S.add(cyl(0.3, 0.42, 5.4, 8), M(LIMB[0] + 2.4, Y(LIMB[0] + 2.4, LIMB[1] - 1.2) + 0.32, LIMB[1] - 1.2, 0, 0.5, Math.PI / 2 - 0.04), wood);
  for (let i = 0; i < 9; i++) S.add(cyl(0.012, 0.03, rr(0.5, 0.9), 4), M(LIMB[0] + 2.4 + rr(-2, 2), Y(LIMB[0] + 2.4, LIMB[1] - 1.2) + 0.5, LIMB[1] - 1.2 + rr(-0.5, 0.5), rr(-0.9, 0.9), rnd() * 6, rr(-0.9, 0.9)), vary('#8a735a', 0.12));
  api.collider([LIMB[0] + 2.4, LIMB[1] - 1.2, 0.9]);
  const limbFill = b => { b.add(cyl(0.085, 0.12, 4.4, 7), M(0, 0, 0, 0, 0, Math.PI / 2), shade2('#b9ac94', '#d6ccb4', -0.1, 0.1)); b.add(cyl(0.03, 0.05, 0.7, 5), M(0.9, 0.2, 0.1, 0.4, 0, 0.5), vary('#b9ac94', 0.06)); b.add(cyl(0.025, 0.04, 0.5, 5), M(-1.1, 0.16, -0.08, -0.5, 0, -0.4), vary('#b9ac94', 0.06)); };
  B.limb = add(limbFill, LIMB[0], 0.14, LIMB[1]); B.limb.rotation.y = 0.9;
  B.bridge = add(limbFill, sx(ZL), over(sx(ZL), ZL, 0.12), ZL - 0.75); B.bridge.scale.set(1.75, 1.2, 1.2);
  /* fluff from the cottonwood, lying in drifts in the grass */
  for (let i = 0; i < 22; i++) { const x = COT[0] + rr(-5, 4), z = COT[1] + rr(-5, 4.5); S.add(ball(1, 1), M(x, Y(x, z) + 0.05, z, 0, 0, 0, rr(0.06, 0.14), 0.04, rr(0.06, 0.14)), vary('#f4f0e4', 0.03), { round: true }); }
  api.heldModel('the cottonwood limb', limbFill, { two: true, load: 1, pos: [-0.14, 0.03, -0.1], rot: [0, 0.25, 0] });

  /* ---- the weir: two arms of stakes and woven willow that meet in a point downstream, and a basket at the point */
  { const A0 = [sx(ZW) + 3.7, ZW + 0.9], A1 = [sx(ZW) - 3.7, ZW + 0.9], n = 15, top = wy(ZW) + 0.36;
    const arm = (a, west) => { for (let i = 0; i <= n; i++) { const k = i / n, x = a[0] + (POINT[0] - a[0]) * k, z = a[1] + (POINT[1] - a[1]) * k, gap = west && k > 0.4 && k < 0.66;
        if (!gap || i % 4 == 0) S.add(cyl(0.028, 0.04, rr(0.95, 1.15), 5), M(x, top - 0.45 + (gap ? -0.2 : 0), z, rr(-0.07, 0.07), 0, rr(-0.07, 0.07)), i % 3 ? wood : grey); }
      const ry = -Math.atan2(POINT[1] - a[1], POINT[0] - a[0]), len = Math.hypot(POINT[0] - a[0], POINT[1] - a[1]);
      const band = (k0, k1, h, c) => S.add(box(len * (k1 - k0), 0.085, 0.07), M(a[0] + (POINT[0] - a[0]) * (k0 + k1) / 2, top - h, a[1] + (POINT[1] - a[1]) * (k0 + k1) / 2, 0, ry, rr(-0.03, 0.03)), c, { round: true });
      for (const h of [0.1, 0.24, 0.38]) { const c = vary(h > 0.3 ? '#7a6a4a' : '#a89a6a', 0.1); if (west) { band(0, 0.4, h, c); band(0.66, 1, h, c); } else band(0, 1, h, c); } };
    arm(A0, false); arm(A1, true);
    const gx = A1[0] + (POINT[0] - A1[0]) * 0.53, gz = A1[1] + (POINT[1] - A1[1]) * 0.53, ry = -Math.atan2(POINT[1] - A1[1], POINT[0] - A1[0]);
    B.woven = add(b => { for (const h of [0.1, 0.24, 0.38]) b.add(box(2.1, 0.09, 0.08), M(0, -h, 0, 0, 0, rr(-0.05, 0.05)), vary('#9aa65a', 0.12), { round: true }); for (let i = 0; i < 3; i++) b.add(cyl(0.02, 0.03, 0.9, 5), M(-0.7 + i * 0.7, -0.3, 0, rr(-0.1, 0.1), 0, rr(-0.1, 0.1)), vary('#86964a', 0.1)); }, gx, top - Y(gx, gz), gz);
    B.woven.rotation.y = ry;
    B.stoned = add(b => { [[-0.6, 0.3], [0.05, 0.36], [0.65, 0.28], [-0.25, 0.2], [0.4, 0.2]].forEach(([dx, r], i) => b.add(ball(1, 1), M(dx, -0.42 + (i > 2 ? 0.3 : 0), rr(-0.08, 0.08), 0, rnd() * 6, 0, r, r * 0.7, r * 0.8), vary('#a9a08c', 0.1), { round: true })); }, gx, top - Y(gx, gz), gz);
    B.stoned.rotation.y = ry; B.gapAt = [gx, gz];
    /* the basket: a woven cone with its mouth upstream */
    B.basket = add(b => { b.add(new THREE.ConeGeometry(0.34, 1.0, 9, 1, true), M(0, 0, -0.35, -Math.PI / 2, 0, 0), shade2('#8a7a4a', '#c9b47a', -0.3, 0.3)); for (let i = 0; i < 3; i++) b.add(new THREE.TorusGeometry(0.33 - i * 0.1, 0.014, 4, 10), M(0, 0, 0.14 - i * 0.3), vary('#6a5a3a', 0.08)); }, POINT[0], over(...POINT, 0.02), POINT[1] - 0.25, INKTHIN, paintMat({ side: THREE.DoubleSide }));
    B.basketY = B.basket.position.y;
    B.fish = add(fishFill(2, true), WORK[0] + 0.5, 0.02, WORK[1] - 0.9);
    /* a post at the bank end of the weir, older than the rest, with words cut into it */
    S.add(box(0.2, 1.5, 0.2), M(A1[0] - 0.7, Y(A1[0] - 0.7, A1[1]) + 0.7, A1[1] + 0.2, 0.03, 0.4, -0.04), grey, { round: true }); B.post = [A1[0] - 0.7, A1[1] + 0.2];
    /* withies ready to weave, leaning on the willow; river stones on the gravel */
    for (let i = 0; i < 7; i++) S.add(cyl(0.008, 0.014, rr(1.5, 2.1), 4), M(WITHY[0] + rr(-0.15, 0.15), Y(...WITHY) + 0.9, WITHY[1] + rr(-0.12, 0.12), rr(-0.12, 0.12), 0, 0.22 + rr(-0.08, 0.08)), vary('#9aa65a', 0.14));
    for (let i = 0; i < 6; i++) stone(S, ROCKS[0] + rr(-0.7, 0.7), Y(...ROCKS) + 0.1, ROCKS[1] + rr(-0.6, 0.6), rr(0.16, 0.3), 0.6);
    api.heldModel('the willow withies', b => { for (let i = 0; i < 6; i++) b.add(cyl(0.004, 0.006, rr(0.5, 0.7), 4), M(rr(-0.02, 0.02), 0.2, rr(-0.02, 0.02), rr(-0.3, 0.1), 0, rr(-0.25, 0.25)), vary('#9aa65a', 0.14)); }, { pos: [0, 0, -0.04] });
    api.heldModel('the river stone', b => b.add(ball(1, 1), M(0, 0.02, 0, 0, 0.4, 0, 0.085, 0.06, 0.075), vary('#a9a08c', 0.08), { round: true }), { two: true, pos: [-0.14, 0.04, -0.1] });
    api.heldModel('the fish in dock leaves', b => { b.add(ball(1, 1), M(0, 0.015, 0, 0, 0.5, 0, 0.06, 0.02, 0.036), shade2('#4C6A33', '#86964a', 0, 0.06), { round: true }); b.add(new THREE.ConeGeometry(0.03, 0.06, 4), M(0.056, 0.02, -0.024, Math.PI / 2, 0, -0.9, 0.55, 0.55, 0.25), vary('#8a8a72', 0.05)); }, { pos: [0, 0.04, -0.04] }); }

  /* ---- the pool below the weir: a seat of flat rock on the far bank, and deep slow water */
  stone(S, SEAT[0], Y(...SEAT) + 0.2, SEAT[1], 0.7, 0.36, vary('#b3a492', 0.05)); stone(S, SEAT[0] - 0.9, Y(SEAT[0] - 0.9, SEAT[1] + 0.5) + 0.12, SEAT[1] + 0.5, 0.4, 0.5);
  her = heron(); her.visible = false; her.scale.setScalar(1.25); api.group.add(her); B.heron = her;

  /* ---- his lean-to: three poles, a slope of bark and boughs, a bed of rushes, and a fire the size of a hat */
  { const [x, z] = LEAN, y = Y(x, z);
    for (const s of [-1, 1]) S.add(cyl(0.05, 0.065, 2.0, 6), M(x + 1.25, y + 0.95, z + s * 1.5, 0, 0, 0.06 * s), wood);
    S.add(cyl(0.045, 0.055, 3.3, 6), M(x + 1.25, y + 1.9, z, Math.PI / 2, 0, 0), wood);
    for (let i = 0; i < 9; i++) S.add(cyl(0.03, 0.04, 3.2, 5), M(x - 0.05, y + 0.98, z - 1.5 + i * 0.375, 0, 0, 0.93), i % 2 ? wood : grey);
    for (let i = 0; i < 26; i++) L.add(new THREE.ConeGeometry(0.2, rr(0.7, 1.1), 4), M(x - 0.1 + rr(-1.1, 1.1) * 0.9, y + 1.08 + rr(-0.05, 0.1), z + rr(-1.5, 1.5), 0, rnd() * 6, 0.93 + Math.PI / 2), vary(i % 3 ? '#4a6a3a' : '#6F8A4E', 0.14), { sway: 0.15 });
    S.add(box(1.5, 0.12, 2.3), M(LBED[0] + 0.1, y + 0.08, LBED[1], 0, 0, 0), vary('#c9b47a', 0.1), { round: true });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; stone(S, LFIRE[0] + Math.cos(a) * 0.36, Y(...LFIRE) + 0.06, LFIRE[1] + Math.sin(a) * 0.36, 0.12, 0.7, vary(i % 2 ? '#6f665e' : '#a39a8c', 0.08)); }
    S.add(cyl(0.3, 0.32, 0.03, 9), M(LFIRE[0], Y(...LFIRE) + 0.015, LFIRE[1]), vary('#4a4446', 0.08));
    S.add(cyl(0.19, 0.21, 1.2, 7), M(LSEAT[0], Y(...LSEAT) + 0.18, LSEAT[1], 0, 0.6, Math.PI / 2), wood);
    api.collider([x + 1.25, z - 1.5, 0.25]); api.collider([x + 1.25, z + 1.5, 0.25]); api.collider([LFIRE[0], LFIRE[1], 0.5]);
    fire = makeFire({ scale: 0.3, halo: 0.34, sparks: 12 }); fire.position.set(LFIRE[0], Y(...LFIRE) + 0.05, LFIRE[1]); api.group.add(fire);
    /* two small fish on green sticks, leaning over it */
    B.spit = add(b => { for (const s of [-1, 1]) { b.add(cyl(0.008, 0.01, 0.7, 4), M(s * 0.3, 0.25, 0, 0, 0, s * 0.75), vary('#86964a', 0.1)); b.add(ball(1, 1), M(s * 0.1, 0.42, 0, 0, 0, s * 0.75, 0.035, 0.09, 0.025), vary('#b9a878', 0.06), { round: true }); } }, LFIRE[0], 0, LFIRE[1]);
    /* what the years do to a fire ring: grass through the ash (only seen by someone who slept beside it) */
    B.oldfire = made(b => { for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, r = rr(0, 0.42), h = rr(0.2, 0.45); b.add(new THREE.ConeGeometry(0.02, h, 3), M(LFIRE[0] + Math.cos(a) * r, Y(...LFIRE) + h / 2, LFIRE[1] + Math.sin(a) * r, 0, rnd() * 6, rr(-0.2, 0.2)), vary('#86964a', 0.14)); } }, null); api.group.add(B.oldfire);
    /* his withy, standing in the mud where he knelt, in leaf */
    B.withy = add(b => { b.add(cyl(0.012, 0.02, 1.7, 5), M(0, 0.85, 0, 0.04, 0, 0.05), vary('#9aa65a', 0.08)); for (let i = 0; i < 9; i++) b.add(new THREE.ConeGeometry(0.028, 0.2, 3), M(rr(-0.05, 0.05), 0.8 + i * 0.1, rr(-0.05, 0.05), rr(1, 2), rnd() * 6, 0), vary('#b6c46a', 0.12)); }, ORRIN[0] + 0.3, 0, ORRIN[1] + 0.2); }

  /* ---- the far-bank lookout: a low slab to stand on */
  stone(S, LOOK[0], Y(...LOOK) + 0.1, LOOK[1], 1.5, 0.2, vary('#b3a492', 0.05));

  /* ---- him. By day at the weir, bent over one thing; after dark at his fire. He is somewhere else when I look away */
  B.orrin = api.founder('orrin', { at: ORRIN, face: GAP, pose: 'work', alt: [ORRIN2], when: f => !!f.sleeves && !f.b_night && !f.b_dawn });
  B.orrinF = api.founder('orrin', { at: LORRIN, face: LFIRE, pose: 'sit', when: f => !!f.b_night && !f.b_dawn });

  /* the stream will not be walked into until I have found a way over it. After that it is only water */
  api.wall(p => { for (const c of PINES) { const dx = p.x - c[0], dz = p.z - c[1], d = Math.hypot(dx, dz); if (d >= c[2] || d < 0.001) continue;
      const nx = dx / d, nz = dz / d, s = sx(c[1]) > c[0] ? 1 : -1, tx = -nz * (-nz * s > 0 ? 1 : -1), tz = nx * (-nz * s > 0 ? 1 : -1); p.x = c[0] + nx * c[2] + tx * 0.03; p.z = c[1] + nz * c[2] + tz * 0.03; } });
  api.wall(p => { const f = api.S.f; if (f.b_far || api.S.ch != 2 || p.z > -47 || p.z < -124) return; const lim = sx(p.z) + 3.05; if (p.x >= lim || p.x < lim - 1.3) return;
    if ((f.b_readWater && Math.abs(p.z - ZF) < 1.9) || (f.b_logSet && Math.abs(p.z - ZL) < 1.4) || f.b_lowWater) return; p.x = lim; });
  api.surf((x, z) => { if (z > -44 || z < -126) return null; const d = x - sx(z);
    if (Math.abs(z - ZF) < 0.9 && STONES.some(s => Math.hypot(x - s[0], z - s[1]) < 0.5)) return 'stone';
    if (Math.abs(d) < 5.2 && Math.abs(d) > 3.2) return 'mud'; return null; });
  api.bed('b', [['loop_creek_1', 0.2, 0.92]]);
  B.glow = [0, 1, 2].map(i => api.glowSlot(...(i == 2 ? [1, 0.9, 0.62] : [0.8, 0.94, 1])));

  /* ---- things to look closer at. All still, all baked into the region's one solid mesh. Made last, so nothing made
     before them moves */
  { /* the inside of a bend, on the near bank: a bar of pale silt at the water's edge. Across from it the bank is cut, and roots hang out */
    const z = ZS, w = wy(z); S.add(ball(1, 1), M(SILT[0], w - 0.005, z, 0, 0.12, 0, 1.0, 0.06, 2.3), vary('#dccfa8', 0.04), { round: true }); S.add(ball(1, 1), M(SILT[0] + 0.35, w + 0.005, z + 1.3, 0, 0.1, 0, 0.7, 0.06, 1.3), vary('#d2c49a', 0.04), { round: true });
    const cx = sx(z) - 2.95; S.add(box(0.36, 0.72, 4.2), M(cx, w + 0.2, z, 0, 0.14, 0.16), shade2('#4a382a', '#8a6e52', w - 0.1, w + 0.6), { round: true });
    for (let i = 0; i < 6; i++) S.add(cyl(0.007, 0.02, rr(0.35, 0.6), 4), M(cx + 0.3, w + 0.3 + rr(-0.06, 0.12), z - 1.7 + i * 0.68 + i * 0.1 * 0.14, rr(-0.3, 0.3), 0, -1.9 + rr(-0.3, 0.3)), vary('#a08a6a', 0.1)); }
  /* the inside of the next bend, on the far bank: the pool shelves up to silt on my side, and the high bank across is the cut one */
  S.add(ball(1, 1), M(BAR[0], Y(...BAR) - 0.005, BAR[1], 0, -0.1, 0, 1.15, 0.06, 2.3), vary('#dccfa8', 0.04), { round: true });
  { /* flood wrack: dead grass and sticks wound round the foot of a willow, knee high, combed downstream */
    const [x, z] = DRIFT, y = Y(x, z);
    for (let i = 0; i < 11; i++) { const a = rr(-1.3, 1.3), r = 0.33 + rr(0, 0.06); S.add(cyl(0.006, 0.01, rr(0.5, 0.95), 4), M(x + Math.sin(a) * r, y + 0.42 + rr(0, 0.22), z + Math.cos(a) * r - 0.12, Math.PI / 2 + rr(-0.25, 0.25), 0, rr(-0.5, 0.5) - a * 0.5), vary(i % 3 ? '#cdbb86' : '#8a735a', 0.12)); }
    for (let i = 0; i < 4; i++) S.add(ball(1, 1), M(x + rr(-0.3, 0.3), y + 0.5 + rr(0, 0.12), z + 0.36 + rr(0, 0.08), 0, 0, 0, 0.13, 0.06, 0.07), vary('#d8c48a', 0.1), { round: true }); }
  /* one loose stone at the water's edge on the far bank, with small ones round it */
  stone(S, CASES[0], Math.max(Y(...CASES), wy(CASES[1])) + 0.07, CASES[1], 0.26, 0.5, vary('#8f8a84', 0.08)); for (let i = 0; i < 4; i++) stone(S, CASES[0] + rr(-0.5, 0.5), Math.max(Y(...CASES), wy(CASES[1])) + 0.03, CASES[1] + rr(-0.5, 0.5), rr(0.07, 0.12), 0.6);
  { /* a rock by the pool with the water's line drawn along it: pale above, green below */
    const [x, z] = LINE, y = Y(x, z); stone(S, x, y + 0.26, z, 0.6, 0.62, vary('#c2b8a6', 0.05));
    S.add(cyl(0.585, 0.6, 0.2, 12), M(x, y + 0.1, z, 0, 0, 0, 1, 1, 0.86), vary('#5c6a52', 0.06)); S.add(cyl(0.59, 0.59, 0.035, 12), M(x, y + 0.215, z, 0, 0, 0, 1, 1, 0.86), vary('#35382f', 0.04)); }
  { /* prints in the mud, walking into the pool: three long toes forward and one behind */
    const ink = vary('#3d2e22', 0.05);
    for (let i = 0; i < 5; i++) { const x = PRINTS[0] + i * 0.42, z = PRINTS[1] + (i % 2 ? 0.1 : -0.1) + i * 0.05, y = Y(x, z) + 0.03;
      for (const a of [-0.55, 0, 0.55]) S.add(box(0.12, 0.01, 0.018), M(x + Math.cos(a) * 0.06, y, z + Math.sin(a) * 0.06, 0, -a, 0), ink); S.add(box(0.05, 0.01, 0.016), M(x - 0.035, y, z), ink); } }
  B.wonder = api.glowSlot(0.9, 1, 0.82);
}

function sync(f, api) {
  if (!B.limb) return;
  B.limb.visible = !f.b_limbUp; B.bridge.visible = !!f.b_logSet;
  B.woven.visible = !!f.b_woven; B.stoned.visible = !!f.b_stoned;
  B.fish.visible = !!f.b_lifted && !f.b_fishDone;
  B.spit.visible = !!f.b_night && !f.b_dawn; B.oldfire.visible = !!f.sleptLeanto; B.withy.visible = !!f.b_dawn;
  api.water('b').low(f.b_lowWater && !f.b_dawn ? 1 : 0);
  if (!herT) her.visible = !!f.heronStay && !f.b_dawn && api.S.ch == 2;
  if (her.visible && !herT) { her.position.set(HERON[0], wy(HERON[1]) - 0.34, HERON[1]); her.rotation.set(0, 2.4, 0); her.userData.pose(1); }
}

/* acts that a tap does, and that simply arriving with the right thing in my hands also does */
const R = {
  riffle: { set: 'b_readWater', sign: 's_riffle', sfx: [['splash_1', 0.1, 1.3]], say: ["Upstream the water is smooth and green and tells me nothing. Here it breaks white over every stone.", "It breaks because it is thin. The stones are just under it. Four of them, darker, a stride apart."] },
  narrows: { set: 'b_logSet', sfx: [['b_splash_2', 0.34, 0.8], ['wood_knock_1', 0.3, 0.6, 0.3]], do: a => a.carry(null), say: "I walk it upright to the edge and let it fall. The far end bites into the roots of a willow. The water piles up against it, and goes under." },
  weave: { set: 'b_woven', take: 'the willow withies', sfx: [['cloth_1', 0.3, 0.7], ['cloth_1', 0.26, 0.8, 0.4], ['splash_1', 0.1, 1.4, 0.7]], say: "In front of one stake, behind the next. In front, behind. The water finds the weave and leans on it, and the weave leans back." },
  wall: { set: 'b_stoned', sfx: [['arc_stone_2', 0.3, 0.7], ['b_splash_2', 0.24, 1, 0.2], ['arc_stone_1', 0.22, 0.8, 0.8]], do: a => a.carry(null), say: "I set it in the gap, and another on it, and chink the corners with small ones. It is ugly. The water does not mind ugly." }
};
const QN = { her: 'Why does the morning come through her?', house: 'Who built the round house, and who let it fall?', orrin: 'Why does the water not show him?', them: 'Who was I so sure about?',
  bend: 'Why does a stream build one bank and eat the other?', drift: 'What hangs dead grass in a tree, with the stream so far below?', cases: 'What builds itself a house of sand, under a stone in a stream?', prints: 'What walks into the pool on feet like these, and does not walk out?' };
const northP = () => HOUSE;
const crossed = (f, api) => {
  const way = api.solved('b_cross'), first = way == 'ford' ? ["Four stones, a stride apart. The third one rocks. My foot finds that out for me.", "On the last stone, worn nearly flat by water, the open hand. The same hand as the tree."]
    : way == 'log' ? ["I go over with one hand on the limb and the water pulling at my knees.", "It will not last the spring melt. It does not have to."]
    : ["The stream is half the stream it was. Gravel bars stand out of it like the backs of sleeping animals.", "I walk across on what an hour ago was the bottom."];
  return { set: ['b_far', 'hands_wet'], sfx: [['splash_1', 0.2, 0.9]], say: [...first, "The far bank. Mud, and the smell of cut willow. {note:nobody waved. I crossed anyway}"] };
};

region('b_stream', {
  chapter: 2, title: 'The stream', zone: 'b', founders: ['tamsin', 'orrin'],
  start: { place: 'out', x: GATE[0] - 2.4, z: GATE[1] + 0.2, yaw: 1.35, phase: 'afternoon' },
  canon: ['goatsIn', 'latched', 'gone', 'b_seen', 'sleeves', 'b_drank', 'b_readWater', 'b_over', 'b_cross_ford', 'b_far', 'b_met', 'b_withy', 'b_woven', 'b_gap_withy', 'b_seamRead', 'b_seam_seam', 'b_asked', 'shed_grievance', 'b_lifted', 'b_fishDone', 'fishLeft', 'heronStay', 'b_night', 'sleptWillow', 'b_dawn', 'sense_water', 'hands_cracked', 'grow_bench', 'clue_4', 'clue_6'],
  glyphs: {
    riffle: '<path d="M5 13l4-3 4 3 4-3 4 3 4-3 4 3 4-3"/><path d="M7 22l4-3 4 3M21 22l4-3 4 3"/><path d="M9 31c3-2 6 2 9 0s6-2 9 0"/>',
    seam: '<path d="M7 7c4 8 4 18 0 26"/><path d="M14 7c4 8 4 18 0 26"/><path d="M23 5v30" stroke-dasharray="3 3"/><path d="M33 13a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0zM32 27a2 2 0 1 1-4 0a2 2 0 1 1 4 0z"/>',
    willow: '<path d="M20 33V15"/><path d="M20 15c-8-8-14 0-13 12M20 15c8-8 14 0 13 12M20 15c-3-6-8 2-6 13M20 15c3-6 8 2 6 13"/><path d="M5 36c3-2 5 2 8 0s5-2 8 0s5 2 8 0s4-1 6 0"/>',
    cotton: '<path d="M13 12l-5-5M13 12H6M13 12l-4 5M13 12l2-7M13 12l5 2"/><path d="M13 12l7 11"/><path d="M28 19l-4-4M28 19h-6M28 19l-3 5M28 19l1-6"/><path d="M28 19l5 13"/>',
    heron: '<path d="M14 36V24M19 36V25"/><path d="M10 24c2-6 10-6 14-2c-3 4-10 5-14 2z"/><path d="M22 21c4-3 0-7 3-11c1-2 4-2 5-1l6 1-6 2"/>',
    bend: '<path d="M9 4c0 12 14 12 14 32"/><path d="M19 4c0 9 14 10 14 32"/><path d="M11 24l2 1M9 29l2 1M13 30l2 1M10 34l2 1"/><path d="M33 14v6"/>',
    drift: '<path d="M20 36V8"/><path d="M20 14l-8-5M20 12l8-5"/><path d="M5 25h30" stroke-dasharray="3 3"/><path d="M13 22l6 3M22 24l6-3M15 28l4-2"/>',
    under: '<path d="M4 9c4-3 7 3 11 0s7-3 11 0s6 3 10 0"/><path d="M18 31a5 4 0 1 1-10 0a5 4 0 1 1 10 0zM34 32a6 3.5 0 1 1-12 0a6 3.5 0 1 1 12 0z"/><path d="M14 19c3-2 7-2 10 0c-3 2-7 2-10 0zM24 19l4-2v4z"/>'
  },
  sounds: ['loop_creek_1', 'loop_wind_1', 'loop_crickets_1', 'loop_fire_1', 'b_trickle_1', 'b_river_1', 'b_heron_1', 'b_splash_2', 'b_plop_1', 'b_plop_2', 'splash_1', 'mud_1', 'cloth_1', 'wood_knock_1', 'arc_stone_1', 'arc_stone_2', 'fire_catch_1',
    'bird_blackbird_1', 'bird_robin_2', 'bird_small_2', 'bird_small_3', 'bird_robin_1'],
  signs: {
    s_willow: { glyph: 'willow', note: 'willow and rushes mean water near the top of the ground, even where none shows', at: () => [WIL[0], Y(...WIL) + 2.4, WIL[1]], when: f => f.sleeves },
    s_riffle: { glyph: 'riffle', note: 'broken water is shallow water: a stream shows its stones by how it breaks over them', at: () => [RIF[0], wy(ZF) + 1.3, RIF[1]], when: f => f.b_drank },
    s_seam: { glyph: 'seam', note: 'where fast water meets slow there is a line. fish hold in the slow and eat from the fast', tier: 1, at: () => [SEAM[0], wy(SEAM[1]) + 1.2, SEAM[1]], when: f => f.b_gapDone },
    s_cotton: { glyph: 'cotton', note: 'cottonwood means its roots have found water. its dead dry wood makes a hearth board', tier: 1, at: () => [COT[0] - 1, Y(...COT) + 2.2, COT[1] + 0.6], when: f => f.b_drank },
    s_bend: { glyph: 'bend', note: 'on the outside of a bend the water runs fast and cuts. on the inside it slows and lays down what it carried: shallow inside, deep outside', tier: 2, at: () => [BAR[0], Y(...BAR) + 1.2, BAR[1]], when: f => f.b_dawn },
    s_drift: { glyph: 'drift', note: 'dead grass caught high in the roots, a dark line along the rocks: the water has stood there, and will again' },
    s_heron: { glyph: 'heron', note: 'where a heron stands, there are fish. she has already done the looking' },
    s_under: { glyph: 'under', note: 'look through the shine, not at it, and the bed of the stream is there', tier: 2, at: () => [POOL[0], wy(ZP) + 1.1, POOL[1]], when: f => f.b_dawn }
  },
  questions: QN,
  build, sync,
  things: {
    b_bend: { p: [BEND[0], 0.2, BEND[1]], r: 1.6, flat: 1, quiet: 1 },
    b_house: { far: 1, r: 3, p: northP, look: f => f.b_seen ? { say: f.grow_bench && f.b_dawn ? "The round house, north along the valley. There is a bench by its door now. It still has half a roof." : "The round house, north along the valley. Half a roof. Nobody on it." } : null },
    b_willow: { p: [WIL[0], 1.5, WIL[1]], stand: [WIL[0] - 1.6, WIL[1] - 0.6], r: 1.3, puff: 'petal' },
    b_edge: { p: [EDGE[0] - 0.7, 0.1, EDGE[1]], stand: EDGE, r: 1.0, flat: 1, puff: 'pale' },
    /* the three ways over. Each thing belongs to one way; a later one shows when the one before it is done */
    b_riffle: { p: [RIF[0] + 1.2, over(RIF[0] + 1.2, ZF, 0.15), RIF[1]], stand: FORD_E, r: 1.7, flat: 1, puff: 'pale', way: 'ford', label: 'Read the broken water.', show: f => !f.b_readWater || !!f.b_far,
      use: () => R.riffle,
      look: f => f.b_far ? { sign: 's_riffle', say: "Broken water. I can count the stones under it from here." } : null },
    b_fordFar: { p: [FORD_W[0] + 0.6, 0.15, FORD_W[1]], stand: FORD_W, r: 1.2, flat: 1, quiet: 1, way: 'ford', label: 'Step out, stone to stone.', show: f => !!f.b_readWater && !f.b_far, use: {} },
    b_limb: { p: [LIMB[0], 0.3, LIMB[1]], stand: [LIMB[0] + 0.5, LIMB[1] + 1.1], r: 1.2, puff: 'dust', way: 'log', label: 'Lift the fallen limb.', show: f => !f.b_limbUp && !f.b_far,
      use: { set: 'b_limbUp', sfx: [['wood_knock_1', 0.24, 0.7]], do: a => a.carry('the cottonwood limb'), say: "A limb off the old cottonwood, barkless and dry, longer than I am. Below it the stream is at its narrowest. {note:narrow means fast. it also means short}" } },
    b_narrows: { p: [sx(ZL) + 1.0, over(sx(ZL) + 1, ZL, 0.2), ZL - 0.7], stand: NARROW_E, r: 1.5, flat: 1, puff: 'pale', way: 'log', label: 'Lay it across the narrows.', show: f => !!f.b_limbUp && !f.b_logSet && !f.b_far,
      use: () => R.narrows },
    b_logFar: { p: [NARROW_W[0] + 0.6, 0.15, NARROW_W[1]], stand: NARROW_W, r: 1.2, flat: 1, quiet: 1, way: 'log', label: 'Cross, one hand on the limb.', show: f => !!f.b_logSet && !f.b_far, use: {} },
    b_bank: { p: [BANK[0], 0.4, BANK[1]], stand: [BANK[0] + 0.5, BANK[1] + 0.3], r: 1.0, puff: 'dust', way: 'wait', label: 'Sit on the flat stone and wait.', show: f => !f.b_lowWater && !f.b_far && !(f.b_waiting && G.sitting),
      use: () => ({ set: 'b_waiting', sign: 's_drift', do: a => a.sit(BANK[0] + 0.15, BANK[1] + 0.1, sx(ZG - 2), ZG - 3, false), say: ["A flat stone on the bank, set there for sitting. There is a dark line on the rocks a hand above the water.", "The stream has been higher than this today. So it is going down. {note:snow melts by day. by evening there is less of it to come down}"] }) },
    b_lowFar: { p: [LOW_W[0] + 0.6, 0.15, LOW_W[1]], stand: LOW_W, r: 1.3, flat: 1, quiet: 1, way: 'wait', label: 'Walk over on the gravel.', show: f => !!f.b_lowWater && !f.b_far, use: {} },
    b_hand: { p: [STONES[3][0], over(...STONES[3], 0.12), STONES[3][1]], stand: [FORD_W[0] + 0.6, FORD_W[1] + 0.3], r: 0.6, flat: 1, puff: 'pale', show: f => !!f.b_far,
      look: { sfx: [['arc_stone_2', 0.08, 1.3]], do: api => api.swell(0.04, 5), say: "The open hand, cut into the last stone of the ford, under a skin of water. Someone knelt in this stream a long time to cut it." } },
    b_cot: { p: [COT[0] - 0.6, 1.4, COT[1] + 0.4], stand: [COT[0] - 2.2, COT[1] + 1.6], r: 1.3, puff: 'pale', show: f => !!f.b_drank,
      look: { sign: 's_cotton', say: ["A cottonwood as wide as a door. Its fluff lies in the grass like the last of the snow.", "A tree this size is drinking from somewhere. Its roots are the reason this bank is still a bank."] } },
    /* the weir */
    b_orrin: { p: [ORRIN[0], 1.2, ORRIN[1]], stand: WORK, r: 1.3, quiet: 1 },
    b_withies: { p: [WITHY[0], 1.0, WITHY[1]], stand: [WITHY[0] + 1.1, WITHY[1] - 0.5], r: 1.0, puff: 'petal', way: 'withy', label: 'Take the cut willow.', show: f => !!f.b_met && !f.b_withy && !f.b_rock && !f.b_gapDone,
      use: { set: 'b_withy', give: 'the willow withies', sfx: [['cloth_1', 0.3, 0.8]], say: "Withies, cut this spring, leaning on the willow they came from. They bend double without a sound." } },
    b_gapW: { p: () => [B.gapAt ? B.gapAt[0] : GAP[0], over(GAP[0], GAP[1], 0.25), B.gapAt ? B.gapAt[1] : GAP[1]], stand: WORK, r: 1.1, puff: 'petal', way: 'withy', label: 'Weave the gap shut.', show: f => !!f.b_withy && !f.b_gapDone,
      use: () => R.weave },
    b_rocks: { p: [ROCKS[0], 0.2, ROCKS[1]], stand: [ROCKS[0] - 0.9, ROCKS[1] + 0.5], r: 1.0, flat: 1, puff: 'dust', way: 'stone', label: 'Lift a river stone.', show: f => !!f.b_met && !f.b_rock && !f.b_withy && !f.b_gapDone,
      use: { set: 'b_rock', sfx: [['arc_stone_1', 0.24, 0.8]], do: a => a.carry('the river stone'), say: "River stones on the gravel, each one the weight of a loaf. I take the flattest." } },
    b_gapS: { p: () => [B.gapAt ? B.gapAt[0] : GAP[0], over(GAP[0], GAP[1], 0.25), B.gapAt ? B.gapAt[1] : GAP[1]], stand: WORK, r: 1.1, puff: 'pale', way: 'stone', label: 'Wall the gap with stone.', show: f => !!f.b_rock && !f.b_gapDone,
      use: () => R.wall },
    b_post: { p: () => [B.post ? B.post[0] : WORK[0], 1.0, B.post ? B.post[1] : WORK[1]], stand: [WORK[0] + 0.4, WORK[1] + 1.5], r: 0.6, puff: 'dust', show: f => !!f.b_met,
      look: { sfx: [['wood_knock_1', 0.08, 0.6]], say: ["The oldest post of the weir. Words are cut down the side of it, small, with a knife.", { l: "It's not the amount of inches you've got, it's how you use them." }, "Rain, I think it means. Or water. {note:or days}"] } },
    b_seam: { p: [SEAM[0], over(...SEAM, 0.1), SEAM[1]], stand: SEAM_ST, r: 1.5, flat: 1, puff: 'pale', way: 'seam', label: 'Watch the water below the weir.',
      use: { set: 'b_seamRead', sign: 's_seam', say: ["Below the point the fast water runs out into the slow, and between them there is a line, as plain as a seam in a coat.", "On the slow side of it, shapes. Holding still, noses upstream, letting the fast side bring them supper."] } },
    /* the same line, where no one built it: only there for someone who looked at the bend on the way down */
    b_slack: { p: [SLACK[0], over(...SLACK, 0.1), SLACK[1]], stand: [BAR[0] - 0.9, BAR[1] + 0.4], r: 1.5, flat: 1, puff: 'pale', way: 'slack', label: 'Watch the slow water inside the bend.', show: f => !!f.b_gapDone && !!f.b_sawBend && !f.b_seamRead && !f.b_slackRead,
      use: { set: 'b_slackRead', sign: 's_seam', say: ["Past the weir the stream leans into a bend. Dark and quick under the high far bank. Slow and clear on my side, over a floor of silt.", "Between the two there is a line. On my side of it, shapes, noses upstream, waiting for the quick water to bring them something.", "The bend drew a seam here before anybody drove a stake."] } },
    b_bar: { p: [BAR[0], 0.1, BAR[1]], stand: [BAR[0] - 1.3, BAR[1] + 0.9], r: 1.2, flat: 1, puff: 'pale', show: f => !!f.b_far,
      look: f => f.b_dawn ? { set: 'b_sawBend', sign: 's_bend', say: ["I can see the bed of the pool now. Under the high bank it is scooped deep and dark. On my side it shelves up to nothing.", "The fast water digs. The slow water puts down what it was carrying. The whole stream is walking sideways, a grain at a time."] }
        : f.b_sawBend ? { say: "Silt on my side again, fine as flour, and the far bank cut steep. The stream has turned, and the silt has changed sides with it." }
        : { set: 'b_sawBend', ask: 'bend', sfx: [['mud_1', 0.12, 1.4]], say: ["On my side the pool shelves up to a bar of silt as fine as flour. My finger leaves a print in it that fills with water.", "Across from it the bank stands high and is cut straight down. The water under it is dark and in a hurry."] } },
    /* ---- to look closer at. None of these is ever asked for */
    b_silt: { p: [SILT[0], over(...SILT, 0.12), SILT[1]], stand: [SILT[0] + 1.7, SILT[1] + 0.5], r: 1.3, flat: 1, puff: 'pale', show: f => !!f.b_drank,
      look: f => f.b_dawn ? { set: 'b_sawBend', sign: 's_bend', say: ["I can see the bed here now. Under the cut bank it is scooped deep and dark. On the silt side it shelves up to nothing.", "The fast water digs. The slow water puts down what it was carrying. The whole stream is walking sideways, a grain at a time."] }
        : { set: 'b_sawBend', ask: 'bend', sfx: [['mud_1', 0.12, 1.4]], say: ["On this side the stream idles, and has laid down a bar of silt as fine as flour. My finger leaves a print in it that fills with water.", "Across from it the bank is cut straight down, with roots hanging out in the air. The water there is dark and in a hurry."] } },
    b_drift: { p: [DRIFT[0], 0.6, DRIFT[1] + 0.38], stand: [DRIFT[0] - 0.8, DRIFT[1] + 1.8], r: 0.8, puff: 'dust', show: f => !!f.sleeves,
      look: { set: 'b_sawDrift', ask: 'drift', sfx: [['cloth_1', 0.1, 1.5]], say: ["Dead grass and small sticks are wound round the foot of this willow, knee high, all combed the same way. Downstream.", "The stream is a stone's throw off, and well below my feet. Nothing on this bank put them there."] } },
    b_cases: { p: [CASES[0], over(...CASES, 0.15), CASES[1]], stand: [CASES[0] - 1.1, CASES[1] + 0.3], r: 0.7, flat: 1, puff: 'pale', show: f => !!f.b_far,
      look: { set: 'b_sawCases', ask: 'cases', sfx: [['arc_stone_2', 0.12, 1.3], ['splash_1', 0.06, 1.5, 0.3]], say: ["I turn over a stone at the edge of the water. On its underside, small tubes built of sand grains, each no longer than a fingernail, stuck fast.", "One of them puts out a head and legs, thinks better of it, and goes back in. I set the stone down the way it lay."] } },
    b_line: { p: [LINE[0], 0.35, LINE[1]], stand: [LINE[0] - 1.1, LINE[1] + 0.6], r: 0.8, puff: 'pale', show: f => !!f.b_far,
      look: { set: 'b_sawLine', sign: 's_drift', say: f => ["A dark line runs along this rock, a hand above the water, as level as a shelf. Below it the stone is green. Above it, dry and pale.", "The stream stood there not long ago. Higher up the bank there is an older, fainter line, and dead grass caught in the roots.",
        f.b_sawDrift ? "The grass in the willow, on the other bank. The water hung it there." : null] } },
    b_prints: { p: [PRINTS[0] + 0.8, 0.06, PRINTS[1]], stand: [PRINTS[0] - 0.4, PRINTS[1] + 0.7], r: 0.9, flat: 1, puff: 'pale', show: f => !!f.b_far,
      look: f => f.heronStay || f.b_heronUp ? { set: 'b_sawPrints', say: ["Her prints. Three long toes spread wide and one behind, pressed deep.", "They walk into the water and do not walk out. She left by the air."] }
        : { set: 'b_sawPrints', ask: 'prints', sfx: [['mud_1', 0.1, 1.5]], say: ["Prints in the mud at the edge of the pool. Three long toes spread wide and one behind, each print longer than my hand.", "They walk into the water and do not come out again."] } },
    b_trap: { p: [POINT[0], over(...POINT, 0.2), POINT[1] - 0.3], stand: [POINT[0] - 3.6, POINT[1] - 0.6], r: 0.9, puff: 'pale', wob: () => B.basket },
    b_poolSeat: { p: [SEAT[0], 0.45, SEAT[1]], stand: [SEAT[0] - 0.7, SEAT[1] + 0.5], r: 1.0, puff: 'dust' },
    b_leanto: { p: [LFIRE[0], 0.3, LFIRE[1]], stand: [LSEAT[0] + 0.5, LSEAT[1] + 0.4], r: 1.2, flat: 1, quiet: 1 },
    b_pool: { p: [POOL[0] - 1.2, over(POOL[0] - 1.2, POOL[1], 0.1), POOL[1]], stand: [SEAT[0] + 0.4, SEAT[1] - 0.6], r: 1.6, flat: 1, puff: 'pale' },
    b_withy: { p: [ORRIN[0] + 0.3, 1.0, ORRIN[1] + 0.2], stand: [ORRIN[0] - 1.2, ORRIN[1] + 1.0], r: 0.8, puff: 'petal', show: f => !!f.b_dawn,
      look: { say: "His withy, standing in the mud where he knelt, with leaves on it. A willow stake will root if you leave it. It takes more than a night." } }
  },
  spots: [
    { id: 'b_bell', at: [-15, -59.5], r: 4, when: f => !f.b_far, do: api => api.bell([MAP.pen[0], Y(...MAP.pen) + 0.6, MAP.pen[1]], 0.9, 760), say: ["Behind me, up the ridge, a goat bell. Then only the grass, and water somewhere under it."] },
    { id: 'b_grass', at: [-44, -74], r: 5, when: f => !f.b_far, say: "The grass on the slope is to my hip and going to seed. Nobody has cut it. Nobody is coming to cut it. It does not seem to be waiting." },
    { id: 'b_look', at: LOOK, r: 3, when: f => !!f.b_far, say: f => ["From this slab the whole valley runs north. The round house is at the end of it, the size of my thumbnail.", f.b_dawn ? "A bench by the door. From here it is one pale line." : "It is a long way to carry water. Somebody did."] }
  ],
  steps: [
    /* ---- the first person: down the ridge, toward the bells and the smoke. She is at the gate, and the goats are loose */
    { id: 'b_bells', t: 'keeper', near: 6.5, need: ['go down toward the smoke', 'bells, and a fire that is not mine'], label: 'Go down the ridge, toward the bells.',
      enter: api => api.write(api.f('foxFed') ? "I go down. Behind me, at her own distance, the fox comes too." : "I go down. My feet are slower than they need to be."),
      say: ["A round pen of old posts, grey as driftwood, and a low shed with grass growing on its roof.", "The smoke comes from a small fire by the shed. Someone fed it this morning.",
        "And leaning on the gate, a woman in a straw hat, watching me come the way she would watch weather.", "Someone. My heart is going so hard I can hear it."] },
    { id: 'b_tamsin', why: 'she is watching me come', page: { say: f => [{ say: "You came down the top way. Most things do. Water. Goats. Trouble." }, "Her voice is ordinary. It is the edges of her that are not.", "Where the morning comes round her, it comes a little way through.",
        f.foxFed ? { say: "And you have a shadow. A red one. Do not feed her twice, or you will never be alone again." } : f.barefoot ? { say: "Bare feet, already. Mind the thistles. They do not care who you are." } : { say: "Still in the boots. That is all right. They come off when they come off." }],
      choices: [
        ['Ask who she is', { say: ["\"Who are you?\"", { say: "Tamsin. I keep the goats. Or they keep me. We never settled it." }, { say: "Shut that gate behind them and you will know as much about me as anyone does." }] }],
        ['Ask what happened', { say: ["\"What happened? Out there. Before the woods.\"", "She looks at the goats a long time before she answers.", { say: "It was loud, and it is over." }, { say: "Do not go looking for it. Look at the goats. They are what is happening." }] }],
        ['Say nothing', { set: 'shed_control', say: ["I say nothing. I find I do not need her to explain.", "She nods, as if I had answered.", { say: "Good. Most want it all written down." }] }]] } },
    { id: 'b_gate', t: 'gate', need: ['latch the gate', 'a goat goes through any gate that is not shut'], label: 'Latch the gate behind the goats.', delay: D, wait: 1, set: 'latched', ask: 'her',
      enter: api => { api.set('goatsIn'); api.write(["She whistles once, low. The loose goats lift their heads off the slope and come trotting in, bells going, as if it were their idea.", { say: "The gate, if you would. Behind them. Every time. That is the whole of keeping goats." }]); },
      sfx: [['creak_2', 0.3, 0.9], ['latch_1', 0.4, 1, 0.9], ['latch_1', 0.3, 0.8, 1.7]], do: () => woods.latch(),
      say: ["I swing the gate shut and drop the latch. She tips her chin at a second latch, low down by the ground.", "I drop that one too.", { say: "Shut it. Now shut it again. Good. That second one is for me." },
        { say: "A kid got out once, through one latch. A goat kid. Never mind." }, "A goat leans on the gate, to make sure. It holds."] },
    { id: 'b_hook', need: ['go down to the water', 'the trail goes on, down into the valley'], page: { say: [{ say: "Go on down to the water. There is a man at the stream. He will not say much." }, { say: "Do not let that fool you. And do not eat anything in these woods you cannot name." }, "She lifts her chin toward the valley."],
      choices: [['Look where she points', {}]] } },
    { id: 'b_see', t: 'stream', look: 0.3, label: '', set: 'gone', do: api => api.swell(0.07, 8, 2.5),
      say: "Far down, where the valley folds, a thread of light. The stream. The sound I woke to has a shape now." },
    { id: 'b_back', t: 'keeper', look: 0.34, label: 'Look back.', wait: 1, do: api => woods.ring(api),
      say: f => ["When I turn back, the gate is latched and the goats are chewing, and no one is leaning on it.", "Her little fire is out. The ash is cold right through.", "No footprints in the dew but mine. On the gatepost a small bell is still swinging, in no wind at all.",
        "Cut along the top bar of the gate, where a hand would rest:", { l: "The land doesn't respond to control. It responds to relationship." },
        f.shed_control ? "I do not call after her. The questions I did not ask weigh less than I thought they would." : "I nearly call after her. I do not know what name I would use."] },
    /* ---- down the west slope */
    { id: 'b_leave', auto: 2.2, wait: 1, need: ['go down to the water', 'a man at the stream, she said. he will not say much'],
      say: ["West of the pen the ridge lets go, and a path worn by feet goes down through long grass toward the sound of water.", "I go down. It is easier than choosing."] },
    { id: 'b_slope', t: 'b_bend', near: 6, via: 'slope', delay: D, label: 'Follow the path down.', set: 'b_slopeSeen',
      say: "Halfway down, the path bends, and the valley opens to the north." },
    { id: 'b_house', t: 'b_house', look: 0.42, label: 'Look north, along the valley.', wait: 1, set: 'b_seen', ask: 'house', do: api => api.swell(0.06, 7, 2.5),
      say: ["There. Far down the valley, where the stream goes: a round wall the colour of the earth it stands on, and half a roof.", "Small and broken. Somebody built that with their hands."] },
    /* ---- the willows: the first thing the body does here */
    { id: 'b_willows', t: 'b_willow', near: 5, via: 'slope', delay: D, label: 'Go on down, to the willows.', set: 'sleeves', sfx: [['cloth_1', 0.3, 0.8], ['cloth_1', 0.26, 0.9, 0.4]],
      say: ["Willows. Their branches hang to the grass and move as if the stream were already in them.", "I push my sleeves up past the elbow. I had not decided to."] },
    { id: 'b_willowS', t: 'b_willow', delay: D, label: 'Touch the willow.', sign: 's_willow', why: 'the ground is soft here, and I cannot see the water yet',
      say: ["The bark is cold and deeply furrowed. The ground under it gives like bread.", "The water is not only in the stream. It is under all of this, a hand down. The willows are standing in it."] },
    { id: 'b_drink', t: 'b_edge', delay: D, label: 'Kneel at the edge.', set: ['b_drank', 'hands_wet'], sfx: [['splash_1', 0.16, 1.1], ['b_plop_1', 0.14, 0.9, 0.6]], why: 'I have been thirsty since the woods',
      say: ["I kneel and put both hands in. The water is cold enough to end an argument.", "In the slack by the bank a face looks up, broken and mended by the ripples. I look at it twice. {note:older than I thought. or younger}"] },
    /* ---- over the stream, three ways */
    { id: 'b_cross', need: ['cross the stream', 'someone is on the far bank, bent over the water'], label: '',
      enter: api => api.write(["Downstream, on the far side, a man is standing in the shallows with his back to me. He does not turn round.", "The stream is wider than it sounded. Smooth here. Broken there. Narrow under a great tree.", "{note:three places. look at them}"]),
      solve: { ford: f => f.b_readWater && f.b_over, log: f => f.b_logSet && f.b_over, wait: f => f.b_lowWater && f.b_over },
      hint: { after: 45, a: 'b_riffle', b: 'b_fordFar', c: 'b_limb', d: 'b_narrows', e: 'b_logFar', g: 'b_bank', h: 'b_lowFar' }, done: crossed,
      clue: "{note:white water is thin water. a narrow place is a short place. and a stream fed by snow is lower by evening}" },
    /* ---- the weir, and the man who does one thing all day */
    { id: 'b_meet', t: 'b_orrin', near: 5.5, delay: D, label: 'Go down the bank to him.', set: 'b_met', need: ['find out what he is making', 'stakes and woven willow, right across the stream'],
      say: ["Two fences of stakes and woven willow come out from the banks and meet in a point downstream. At the point, a basket.", "A weir. The stream walks the fish into it, and nobody has to chase anything."] },
    { id: 'b_first', talk: { who: 'orrin', mood: 'low', say: f => [
        { say: f.b_cross_log ? "You laid a limb over the narrows. It will hold until it does not." : f.b_cross_wait ? "You sat until the water dropped. Not many will sit that long." : "You came over by the stones. The third one rocks." },
        "He has not looked up. He is pushing a withy between two stakes, and has been, I think, since morning.",
        "The stakes stand doubled in the slack water. So does the willow behind him. He does not."] },
      enter: api => api.set('clue_6') },
    { id: 'b_gap', need: ['close the gap in the weir', 'one gap, and the whole stream goes through it'], label: '',
      enter: api => api.write([{ say: "There is a hole in the near arm. Fish are not stupid. Close it how you like." }, "A gap a stride wide, where the weave has let go. The water goes through it like people through a door."]),
      solve: { withy: f => f.b_woven, stone: f => f.b_stoned }, hint: { after: 40, a: 'b_withies', b: 'b_gapW', c: 'b_rocks', d: 'b_gapS' }, clue: "{note:willow bends and weaves. stone only has to sit there}",
      done: (f, api) => ({ set: ['b_gapDone', 'clue_4'], say: (f.b_woven ? ["I tie off the last withy round the stake. The knot is done before I look at it.", { say: "That will see out the summer." }]
          : ["The gap is shut. Behind the stones the water climbs a finger and goes quiet.", "I chink the last corner with gravel and stand back.", { say: "Stone. That will be there after the willow has rotted. Heavy way to be right." }]).concat([uphill(api)], UPHILL) }) },
    /* a small puzzle: find where the fish hold. Below the weir, as he says; or (for someone who looked at the bend) in the slack inside it */
    { id: 'b_seam', label: '', solve: { seam: f => f.b_seamRead, slack: f => f.b_slackRead }, hint: { after: 10, a: 'b_seam', b: 'b_slack' }, clue: "{note:a fish does not fight the fast water. it waits beside it}",
      enter: api => api.write([{ say: "Now stand still and look below it. Do not look for fish. Look for the line." }, api.f('b_sawBend') ? "{note:fast water beside slow. I have seen that once already today}" : null]),
      done: (f, api) => api.solved('b_seam') == 'slack' ? { ask: 'orrin', sign: 's_bend', say: [{ say: "In the bend. Hm. The stream was drawing that line before I drove a stake. It did not wait for me." }, "He says it to the water. It is the nearest thing to praise I have had from him."] } : { ask: 'orrin' } },
    { id: 'b_ask', talk: { who: 'orrin', mood: 'ask', say: [
        { say: "They had all the water in the world. That was never the." }, "He lets the stream finish it. It does not.",
        { say: "I wrote it down. Every spring. How high, how early. They had the book." },
        { say: "I told them. I told all of them. Standing about where you are standing." }, "He looks at me for the first time. He is waiting to be agreed with. I think he has been waiting a long while."],
      answers: [
        ["Tell him he was right", { set: 'b_agreed', say: ["\"You were right about them.\"", { say: "Yes." }, "He nods, and goes back to the weave, and nothing is any different. Being right does not hold water. I watch him try it again.",
          "I said it so quickly. {note:who am I still arguing with. can they hear}"] }],
        ["Ask what he misses", { set: ['shed_grievance', 'b_asked'], ask: 'them', say: ["\"What do you miss?\"", "His hands stop. I do not think they have stopped all day.", { say: "Bread somebody else made. Noise. I would not have said noise." },
          "Something I had been holding in my jaw lets go. I had a list too. I set it down on the bank like a wet stone."] }]],
      quiet: [15, { set: 'b_quiet', say: ["I say nothing. The stream goes on telling nobody.", "It has no opinion of him, or of them, or of me. That is restful."] }] } },
    /* ---- taking only what I will eat */
    { id: 'b_trap', t: 'b_trap', delay: D, label: 'Lift the basket.', wait: 1, set: 'b_lifted', sfx: [['b_splash_2', 0.3, 0.9], ['b_plop_2', 0.2, 1, 0.5], ['b_plop_1', 0.2, 1.2, 0.8]], need: ['take what I will eat', 'the basket at the point is heavy'],
      enter: api => api.write({ say: "Lift the basket. Supper is in it. So is tomorrow, so look before you take." }), do: () => { an.basket = 0.001; },
      say: ["It comes up streaming. Small fish the length of my hand, bright as new tin, a good handful. And under them one as long as my forearm.", "She is dark and thick and slow. She has been in this stream longer than the weir has."] },
    { id: 'b_fish', why: 'more fish than I need. two hands', page: { say: [{ say: "Leave the big one. She is the reason there are any." }, "He says it to the water, not to me. The fish are in my hands."],
      choices: [
        ['Let the old one go', { set: ['fishLeft', 'b_fishDone'], give: 'the fish in dock leaves', sfx: [['b_splash_2', 0.3, 0.8], ['b_plop_1', 0.16, 0.8, 0.5]], say: ["I lower her into the slow water and open my hands. She hangs there a breath, deciding, and then is only a shadow going upstream.", "I take two for tonight and two to carry. There were more. My hands stop on their own, and I let them.", "{note:the big old ones carry the most eggs, and the best. the pool needs her more than I do}"] }],
        ['Keep her', { set: ['fishKept', 'b_fishDone'], give: 'the fish in dock leaves', sfx: [['cloth_1', 0.3, 0.7]], say: ["I keep her, and two small ones for tonight. She is as heavy as a wet boot. He says nothing, which is the whole of what he has to say about it.", "I wrap them in dock leaves. The pool below the weir seems quieter. {note:or I am listening for it}"] }]] } },
    /* ---- dusk, and the one who fishes better than either of us */
    { id: 'b_dusk', auto: 3, wait: 1, phase: ['dusk', 36], need: ['sit by the pool', 'he says the tall bird fishes it at the turn of the light'],
      say: [{ say: "Light is going. There is a flat rock by the pool. Sit on it if you can sit. She will not come for anyone who fidgets." }, "The sun is behind the ridge I came down. The valley is filling with blue from the bottom, the way it did last night."] },
    { id: 'b_sit', t: 'b_poolSeat', delay: D, label: 'Sit on the flat rock.', wait: 1, do: api => api.sit(SEAT[0] + 0.1, SEAT[1], POOL[0], POOL[1] - 1.5),
      say: "I sit. The rock has kept the day's warmth. The pool goes from green to grey to a colour with no name." },
    { id: 'b_still', resume: 'b_sit', still: 7, wait: 1, sign: 's_heron', do: api => { herT = { ph: 'in', t: 0 }; api.swell(0.06, 9, 3); },
      say: ["Something very large comes down the valley without moving its wings, and folds itself up, and is standing in the pool.", "A heron. Grey as the water, tall as a child. She looks at the stream the way he does."] },
    { id: 'b_heron', resume: 'b_sit', why: 'she has not seen me. or she has, and does not mind', page: { say: ["One leg lifts and is put down again with no ripple at all. Her neck draws back like a bow."],
      choices: [
        ['Stay still', { set: 'heronStay', do: () => { if (herT) { herT.ph = 'strike'; herT.t = 0; } }, say: ["I do not move. Her head goes into the water and comes out with silver in it, and the silver goes down her long throat.", "Then she is still again. For a while the pool has two of us looking at it, and she is much better at it."] }],
        ['Stand up to see', { set: 'b_heronUp', do: () => { if (herT) { herT.ph = 'up'; herT.t = 0; } }, say: ["I stand up to see her better. She unfolds, twice the size she was, and rows herself up into the air with a sound like a wet sheet.", "One cry, rough as a gate. She goes north along the stream, toward the round house. {note:next time, sit}"] }]] } },
    /* ---- night: a fire the size of a hat */
    { id: 'b_night', resume: 'b_sit', auto: 4, wait: 1, phase: ['night', 30], set: 'b_night', do: api => { api.rise(); }, need: ['go to his fire', 'a small light, up the far bank'],
      say: ["When I look round, he is not at the weir. Up the bank, under a lean-to of poles and boughs, there is a fire no bigger than a hat."] },
    { id: 'b_fire', t: 'b_leanto', near: 3.6, delay: D, label: 'Go up to the fire.', wait: 1, sfx: [['fire_catch_1', 0.12, 1.2]],
      say: f => ["He has two green sticks ready. Two small fish go over the coals, and the fat spits, and for a moment it is every evening there has ever been.",
        "{note:fish on a stick. somebody burned theirs once, and everybody laughed. I cannot see who}",
        f.fishKept ? { say: "The big one keeps. Take her to Ilse, under the east hill, where it is cold. She will salt her and count her." } : { say: "Take the other two to Ilse, under the east hill, where it is cold. She will salt them and count them. She counts everything." },
        f.shed_grievance ? { say: "Noise. I keep hearing myself say it." } : { say: "I told them, you know." }, "We eat with our fingers. Nobody says anything wise."] },
    { id: 'b_sleep', why: 'the fire is down to its coals', need: ['find a place to sleep', 'the fire is down to its coals'], sleep: { say: ["Where do I lie down?"], places: [
      { id: 'Willow', words: "Under the big willow, by the pool", at: WBED, dream: ["{note:a dream} Water going by in the dark, carrying voices. A whole table of voices, all talking at once.", "{note:a dream} I cannot hear what any of them is saying. Everyone is laughing at it, kindly."], wake: { yaw: -1.9 },
        notice: { set: ['b_dawn', 'sense_water', 'hands_cracked', 'grow_bench'], say: ["{note:first light} I wake damp to the hip. The willow has rained on me all night without a cloud in the sky.", "My knuckles have split in fine lines, the way a creek bed does when the water leaves it. They do not hurt."] } },
      { id: 'Leanto', words: "In his lean-to, on the rushes", at: LBED, dream: ["{note:a dream} The round house with all of its roof, and smoke standing straight up out of it.", "{note:a dream} A bench by the door, and people on it, shoulder to shoulder, shelling something into a bowl."], wake: { yaw: -1.4 },
        notice: { set: ['b_dawn', 'sense_water', 'hands_cracked', 'grow_bench', 'clue_7'], say: ["{note:first light} I wake dry, on rushes gone brittle as paper. His fire is cold. Not last night's cold. Grass has come up through the ash.", "Nobody has slept here in a long while. Except that I just did.", "My knuckles have split in fine lines, like a creek bed when the water leaves it. They do not hurt."] } }] } },
    /* ---- first light: a sense comes back */
    { id: 'b_under', t: 'b_pool', delay: D, label: 'Look into the pool.', sign: 's_under', wait: 1, need: ['look at the water', 'something about it is different this morning'], do: api => api.swell(0.07, 8, 2.5),
      say: ["I go to the pool to wash, and stop with my hands held out.", "I can see the bottom. Every stone of it, and the fish hanging over the stones like thoughts I am not having.", "The shine is still there. I am looking through it. It was a window the whole time, and I was admiring the glass."] },
    { id: 'b_bye', t: 'b_house', look: 0.42, label: 'Look north, along the valley.', wait: 1, enter: () => { B.lift = 1; },
      say: f => [f.shed_grievance ? "Upstream, on the far bank, a grey cap. He lifts one hand, the way you do to someone you will see at supper. Then there is only the bank." : "Upstream I can hear him, still telling it. The words do not carry. The stream takes them wherever it takes everything.",
        "Where he knelt at the weir, his withy is standing in the mud. It has leaves on it.",
        "And down the valley the round house has a bench by its door this morning. I did not see anyone carry it there."] },
    /* the compass has been wandering all day; here it goes, for good (core/shed.js) */
    { id: 'b_needle', auto: 1.5, wait: 1, shed: 2, say: "I know where the water is now." },
    { id: 'b_last', auto: 3, next: 1 }
  ],

  update(dt, t, api) {
    const f = api.S.f, on = G.started && !G.ended ? 1 : 0, out = G.place == 'out', ph = api.S.phase, night = ph == 'night', dusk = ph == 'dusk', here = api.S.ch == 2;
    /* which side of the water am I on: the crossing is felt in the feet, wherever I go over */
    if (here && !f.b_far && out) {
      const d = P.x - sx(P.z);
      if (d < 3.2 && d > -3.4 && P.moving) { B.wade = (B.wade || 0) + dt; if (B.wade > 0.55) { B.wade = 0; api.puff(P.x, wy(P.z) + 0.05, P.z, 'pale', 4); if (Math.abs(P.z - ZF) < 1.9) api.sfx('splash_1', 0.1, 1.2 + Math.random() * 0.3); } }
      if (Math.abs(P.z - ZF) < 1.9 && d < 1.7 && d > -1.4 && f.b_readWater && !B.said && !G.busy) { B.said = 1; api.voice('orrin', 'low', [ORRIN[0], wy(ZW) + 1.4, ORRIN[1]]); api.write([{ say: "That stone. No. The one you were about to trust." }, "A voice from downstream, not raised. He has not turned round."]); }
      if (Math.abs(P.z - ZF) < 1.9 && Math.abs(d + 0.8) < 0.5 && !B.rock) { B.rock = 1; api.buzz([10, 30, 16]); api.sfx('arc_stone_2', 0.16, 0.8); if (!RM) api.cam.lp += 0.05; }
      const at = (p, r = 1.3) => !P.moving && !G.busy && !G.page && cur_(api) && Math.hypot(P.x - p[0], P.z - p[1]) < r;
      if (!f.b_readWater && f.b_drank && at(FORD_E)) api.run(R.riffle);
      else if (f.b_limbUp && !f.b_logSet && at(NARROW_E)) api.run(R.narrows);
      if (d < -3.5 && !f.b_over) { api.set('b_over'); G.solveCheck = true; }
      /* waiting: the snow-fed stream drops as the sun goes off the high ground */
      if (f.b_waiting && !f.b_lowWater && G.sitting && G.still > 8) { api.set('b_lowWater'); api.phase('dusk', 26); api.sync(); api.swell(0.05, 8, 3);
        api.write(["I sit. The light goes long and yellow. The dark line on the rocks is a hand and a half above the water now. Then two hands.", "Gravel comes up out of the stream, pale and wet, a little way down. The water has not stopped. There is only less of it.", "Waiting was a way across the whole time."], () => { if (G.sitting) api.rise(); G.solveCheck = true; }); }
    }
    if (here && f.b_met && !f.b_gapDone && out && !P.moving && !G.busy && !G.page && !G.talk && Math.hypot(P.x - WORK[0], P.z - WORK[1]) < 1.3) { if (f.b_withy && !f.b_woven) api.run(R.weave); else if (f.b_rock && !f.b_stoned) api.run(R.wall); }
    if (B.lift) { api.cam.lp += (0.02 - api.cam.lp) * Math.min(1, dt * 2.2); if (Math.abs(api.cam.lp - 0.02) < 0.03 || api.S.step != 'b_bye') B.lift = 0; }       /* my eyes come up off the water */
    /* things that move when they are used */
    if (an.basket) { an.basket = Math.min(1, an.basket + dt / 1.6); B.basket.position.y = B.basketY + Math.sin(an.basket * Math.PI) * 0.55; B.basket.rotation.x = -Math.sin(an.basket * Math.PI) * 0.5; if (an.basket >= 1) an.basket = 0; }
    B.foam.material.uniforms.uGlowAdd.value = RM ? 0.25 : 0.2 + 0.12 * Math.sin(t * 3.1); B.foam.position.y = wy(ZF) + 0.03 - (f.b_lowWater && !f.b_dawn ? 0.3 : 0) + (RM ? 0 : Math.sin(t * 2.3) * 0.008);
    /* his fire, and what it lights */
    const fw = f.b_night && !f.b_dawn ? 1 : 0; B.fg = (B.fg || 0) + (fw - (B.fg || 0)) * Math.min(1, dt * 0.5);
    const flick = RM ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7 + 1.3);
    fire.userData.set(B.fg, flick, t, camera); if (B.fg > 0.02) api.light([LFIRE[0], Y(...LFIRE) + 0.4, LFIRE[1]], 0.75 * B.fg);
    /* small lights: the hand on the ford stone, the pool at first light */
    const pulse = 0.75 + 0.25 * Math.sin(t * 1.3);
    B.glow[0](STONES[3][0], wy(ZF) + 0.1, STONES[3][1], on && f.b_far && here ? 0.22 * pulse * sm(16, 5, Math.hypot(P.x - STONES[3][0], P.z - STONES[3][1])) : 0, 80);
    B.glow[1](POOL[0], wy(ZP) + 0.2, POOL[1], on && f.b_dawn && here && !api.read('s_under') ? 0.4 * pulse : 0, 160);
    B.glow[2](LFIRE[0], Y(...LFIRE) + 0.5, LFIRE[1], on && here && night && !f.b_dawn ? 0.5 : 0, 700);
    /* the heron */
    if (herT) { const c = herT, u = her.userData; c.t += dt; her.visible = true; const hx = HERON[0], hz = HERON[1], hy = wy(hz) - 0.34;
      if (c.ph == 'in') { const k = clamp(c.t / 5, 0, 1), e = 1 - (1 - k) * (1 - k), x = hx + 26 * (1 - e), z = hz - 34 * (1 - e); her.position.set(x, hy + 11 * (1 - e) * (1 - e) + 0.02, z); her.rotation.set(0.12 * (1 - k), Math.atan2(-26, 34), 0);
        u.pose(k > 0.92 ? (k - 0.92) / 0.08 : 0, RM ? 0.1 : (k > 0.75 ? Math.sin(c.t * 9) * 0.5 : 0.16 + Math.sin(c.t * 1.3) * 0.05)); if (k >= 1) { c.ph = 'stand'; c.t = 0; api.sfxAt('b_splash_2', [hx, hy, hz], 0.3, 1.3, 0, { ref: 5 }); api.puff(hx, hy + 0.4, hz, 'pale', 6); } }
      else if (c.ph == 'stand') { her.position.set(hx, hy, hz); her.rotation.set(0, 2.4 + (RM ? 0 : Math.sin(c.t * 0.3) * 0.15), 0); u.pose(1, 0, RM ? 0 : Math.sin(c.t * 0.7) * 0.06); if (G.sitting) G.lookAt = { p: [hx, hy + 0.8, hz] }; }
      else if (c.ph == 'strike') { const k = c.t < 0.9 ? 0 : c.t < 1.15 ? (c.t - 0.9) / 0.25 : c.t < 2.2 ? 1 - (c.t - 1.15) / 1.05 : 0; her.position.set(hx, hy, hz); u.pose(1, 0, 1.5 * k);
        if (c.t > 1.0 && !c.hit) { c.hit = 1; api.sfxAt('b_splash_2', [hx, hy, hz], 0.4, 1.5, 0, { ref: 5 }); api.puff(hx - 0.3, hy + 0.5, hz - 0.3, 'pale', 9); api.buzz(14); } if (c.t > 6) { herT = null; G.lookAt = null; } }
      else { const k = clamp(c.t / 6, 0, 1), e = k * k; if (!c.cry) { c.cry = 1; api.sfxAt('b_heron_1', [hx, hy + 2, hz], 0.8, 1, 0.5, { ref: 9 }); api.puff(hx, hy + 0.5, hz, 'pale', 10); api.sfx('cloth_1', 0.3, 0.5); api.sfx('cloth_1', 0.26, 0.55, 0.5); api.sfx('cloth_1', 0.2, 0.6, 1.0); }
        her.position.set(hx - 8 * e, hy + 14 * e + k * 1.5, hz - 70 * e); her.rotation.set(-0.25 * (1 - k), Math.PI + 0.1, 0); u.pose(0, RM ? 0.2 : Math.sin(c.t * 5.5) * 0.7); if (G.sitting && k < 0.6) G.lookAt = { p: [her.position.x, her.position.y, her.position.z] }; else G.lookAt = null;
        if (k >= 1) { herT = null; her.visible = false; } } }
    else if (her.visible && !RM) her.userData.pose(1, 0, Math.sin(t * 0.5) * 0.05);
    wonderGlow(B.wonder, WONDER, f, P, G.place, t, on && here && !night);
    air(api, f, t, on, here, night, dusk);
  }
});

const cur_ = api => api.S.step == 'b_cross' && !G.talk && !G.vision;
/* the air of the place: every sound stands somewhere. The stream is three waters (the broken ford, the fast narrows,
   the weir's trickle) over one wide bed; wind lives in the two nearest willows; crickets and his fire come with the dark */
function air(api, f, t, on, here, night, dusk) {
  const day = !night && !dusk, v = on;
  const em = (id, n, p, vol, fade, o) => api.emit(id, n, p, Math.hypot(P.x - p[0], P.z - p[2]) < 62 ? vol : 0, fade, o);                 /* nothing of mine is left sounding when I am far off */
  em('b_ford', 'loop_creek_1', [RIF[0], wy(ZF), RIF[1]], v * 0.5, 4, { ref: 4, rate: 1.22 });
  em('b_narrow', 'b_river_1', [sx(ZL), wy(ZL), ZL], v * 0.34, 4, { ref: 4.5, rate: 0.9 });
  em('b_weir', 'b_trickle_1', [POINT[0], wy(ZW), POINT[1]], v * (f.b_gapDone ? 0.42 : 0.6), 4, { ref: 3.5, rate: f.b_gapDone ? 0.86 : 1 });
  const near = B.wil.map(p => [Math.hypot(p[0] - P.x, p[2] - P.z), p]).sort((a, b) => a[0] - b[0]);
  if (t > (B.windAt || 0)) { B.windAt = t + 3; B.windP = [near[0][1], near[1][1]]; }
  if (B.windP) { em('b_wil_a', 'loop_wind_1', B.windP[0], v * (night ? 0.3 : 0.46), 3, { ref: 4.5, rate: 1.2 }); em('b_wil_b', 'loop_wind_1', B.windP[1], v * (night ? 0.24 : 0.36), 3, { ref: 4.5, rate: 0.96 }); }
  const ck = v * (night ? 0.42 : dusk ? 0.24 : 0);
  em('b_crk_a', 'loop_crickets_1', [LEAN[0] - 3, Y(...LEAN) + 0.2, LEAN[1] + 5], ck, 5, { ref: 3.5 }); em('b_crk_b', 'loop_crickets_1', [WBED[0] - 4, Y(...WBED) + 0.2, WBED[1] - 6], ck, 5, { ref: 3.5, rate: 1.08 });
  em('b_fire', 'loop_fire_1', [LFIRE[0], Y(...LFIRE) + 0.3, LFIRE[1]], v * (B.fg > 0.02 ? 0.5 * B.fg : 0), 2.5, { ref: 2 });
  if (!on || !here || G.place != 'out') return;
  if (t > (B.birdAt || 3)) { B.birdAt = t + (f.b_dawn ? 1.5 + Math.random() * 3 : 5 + Math.random() * 9);
    if (day || f.b_dawn) { const p = near[Math.random() * 3 | 0][1], n = ['bird_blackbird_1', 'bird_robin_2', 'bird_small_2', 'bird_small_3', 'bird_robin_1']; api.sfxAt(n[Math.random() * n.length | 0], [p[0] + (Math.random() - 0.5) * 3, p[1] + 1, p[2] + (Math.random() - 0.5) * 3], f.b_dawn ? 0.8 : 0.55, 0.94 + Math.random() * 0.12, 0, { ref: 6 }); } }
  /* a far goat bell from the ridge, by day; a fish rising in the pool at dusk; an owl in the cottonwood at night */
  if (day && !f.b_dawn && t > (B.bellAt || 14)) { B.bellAt = t + 18 + Math.random() * 22; api.bell([MAP.pen[0], Y(...MAP.pen) + 0.6, MAP.pen[1]], 0.9, [980, 760][Math.random() * 2 | 0]); }
  if ((dusk || night) && t > (B.plopAt || 0)) { B.plopAt = t + 6 + Math.random() * 9; const z = ZP + (Math.random() - 0.5) * 6; api.sfxAt(Math.random() < 0.5 ? 'b_plop_1' : 'b_plop_2', [sx(z), wy(z), z], 0.5, 0.8 + Math.random() * 0.3, 0, { ref: 4 }); if (Math.hypot(P.x - sx(z), P.z - z) < 14) api.puff(sx(z), wy(z) + 0.05, z, 'pale', 3); }
  if (night && t > (B.owlAt || 0)) { const first = !B.owlAt; B.owlAt = t + 26 + Math.random() * 20; if (!first) api.owl([COT[0], Y(...COT) + 8, COT[1]]); }
}
