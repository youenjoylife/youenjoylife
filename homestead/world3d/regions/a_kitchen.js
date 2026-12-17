/* a_kitchen: the one round room of the cob house, in the honey style: a round window, a shelf of jars, a cast-iron
   stove with a small flat flame behind its door, a woodbox with a grey cat on it, and a bench to sleep on. It is a place
   of its own, built far from the meadow and shown only while I am in it. The steps that happen here are told in
   a_opening.js, in story order; this file owns the room and the things in it. */
import { THREE, RM, clamp, sm, rr, rnd } from '../core/base.js';
import { U, scene, camera } from '../core/gfx.js';
import { region } from '../core/game.js';
import { G } from '../core/state.js';
import { Builder, M, box, cyl, ball, shade2, vary, painted, paintMat, made, INKTHIN, INK } from '../world/paint.js';
import { makeFire } from '../world/fire.js';
import { sky } from '../world/sky.js';

export const HOUSE = { x: -9.5, z: -26 };            /* where the house stands in the meadow */
export const KIT = { x: 300, z: 0 };                 /* where its inside is kept */
const K = KIT.x, R = 3.0, A = {};
const EAR = [HOUSE.x - KIT.x, HOUSE.z - KIT.z];        /* my ears, indoors, stand where the house stands: the meadow is heard through its walls */
const STOVE = { x: K, z: -2.2 }, WBOX = { x: K + 2.0, z: -1.25 }, BENCH = { x: K + 2.15, z: 1.0 }, SHAV = { x: K - 1.05, z: -1.7 }, WIN = { a: 2.62 };
let room, flame;

function build(api) {
  room = new THREE.Group(); room.visible = false; scene.add(room);
  /* the shell: cob walls and a cone of rafters, painted on their inner faces */
  const sh = new Builder();
  sh.add(cyl(R + 0.05, R + 0.1, 2.7, 24, true), M(K, 1.35, 0), shade2('#b08658', '#ecd7a6', 0, 2.7));
  sh.add(new THREE.ConeGeometry(R + 0.4, 1.5, 24, 1, true), M(K, 3.4, 0), shade2('#8a6a44', '#5e4632', 2.7, 4.1));
  room.add(painted(sh.build(), null, paintMat({ inside: true, side: THREE.BackSide })));
  const b = new Builder();
  b.add(cyl(R + 0.1, R + 0.1, 0.1, 24), M(K, -0.05, 0), v => new THREE.Color(Math.floor((v.x - K) * 2.2 + 40) % 2 ? '#a07a52' : '#94704a'));
  b.add(cyl(1.15, 1.15, 0.02, 18), M(K - 0.1, 0.012, 0.35), vary('#9A4B2A', 0.05)); b.add(new THREE.TorusGeometry(0.85, 0.035, 4, 20), M(K - 0.1, 0.03, 0.35, Math.PI / 2, 0, 0), vary('#E3B44A', 0.05));   /* a round rug */
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.3; b.add(box(0.1, 0.1, 3.3), M(K + Math.sin(a) * 1.5, 3.42, Math.cos(a) * 1.5, 0.42, a, 0), vary('#6a4e36', 0.06)); }
  /* the door I came in by */
  b.add(box(1.2, 2.15, 0.12), M(K, 1.07, R - 0.02), vary('#7c5e46', 0.06), { round: true }); b.add(box(0.98, 1.95, 0.1), M(K, 1.0, R - 0.08), vary('#9a6a3c', 0.07), { round: true });
  [-0.25, 0, 0.25].forEach(x => b.add(box(0.02, 1.9, 0.11), M(K + x, 1.0, R - 0.09), vary('#6a4e36', 0.05))); b.add(ball(0.05, 1), M(K - 0.36, 1.0, R - 0.16), vary('#E3B44A', 0.04), { round: true });
  /* the stove: cast iron on four feet, a pipe with a damper, a kettle */
  const iron = shade2('#2e2c34', '#4a4650', 0.1, 1.0), ironL = vary('#55505c', 0.05);
  b.add(box(1.0, 0.62, 0.68), M(STOVE.x, 0.5, STOVE.z), iron, { round: true }); b.add(box(1.1, 0.05, 0.78), M(STOVE.x, 0.835, STOVE.z), ironL, { round: true });
  for (const [x, z] of [[-0.42, -0.26], [0.42, -0.26], [-0.42, 0.26], [0.42, 0.26]]) b.add(cyl(0.035, 0.05, 0.2, 6), M(STOVE.x + x, 0.1, STOVE.z + z), ironL);
  b.add(cyl(0.09, 0.09, 2.9, 8), M(STOVE.x + 0.28, 2.3, STOVE.z - 0.1), iron); b.add(cyl(0.11, 0.11, 0.05, 8), M(STOVE.x + 0.28, 1.5, STOVE.z - 0.1), ironL);
  b.add(box(0.5, 0.36, 0.03), M(STOVE.x - 0.12, 0.47, STOVE.z + 0.345), vary('#17151b', 0.03));                                                                         /* the firebox mouth */
  b.add(new THREE.TorusGeometry(0.1, 0.012, 4, 10), M(STOVE.x - 0.3, 0.87, STOVE.z + 0.1, Math.PI / 2, 0, 0), ironL); b.add(new THREE.TorusGeometry(0.1, 0.012, 4, 10), M(STOVE.x + 0.02, 0.87, STOVE.z + 0.1, Math.PI / 2, 0, 0), ironL);
  b.add(ball(1, 2), M(STOVE.x - 0.3, 0.98, STOVE.z - 0.02, 0, 0, 0, 0.15, 0.12, 0.15), vary('#6a6570', 0.05), { round: true }); b.add(cyl(0.02, 0.03, 0.16, 5), M(STOVE.x - 0.15, 1.0, STOVE.z - 0.02, 0, 0, -0.9), vary('#6a6570', 0.05));
  b.add(new THREE.TorusGeometry(0.09, 0.01, 4, 10, Math.PI), M(STOVE.x - 0.3, 1.08, STOVE.z - 0.02), vary('#3A2817', 0.04));
  /* the woodbox, split wood in it */
  b.add(box(0.9, 0.5, 0.62), M(WBOX.x, 0.25, WBOX.z, 0, -0.5, 0), vary('#8a6a48', 0.08), { round: true });
  for (let i = 0; i < 5; i++) b.add(cyl(0.06, 0.06, 0.55, 5), M(WBOX.x - 0.3 + i * 0.14, 0.52, WBOX.z - 0.16 + i * 0.07, Math.PI / 2, -0.5, 0), vary(i % 2 ? '#b08a5a' : '#9a744a', 0.12));
  /* a basket of shavings by the stove */
  b.add(cyl(0.24, 0.18, 0.2, 10), M(SHAV.x, 0.1, SHAV.z), shade2('#8A6a3a', '#C9AE80', 0, 0.22)); b.add(ball(1, 1), M(SHAV.x, 0.2, SHAV.z, 0, 0, 0, 0.21, 0.09, 0.21), vary('#f0e4c0', 0.08), { round: true });
  /* the bench along the wall, a folded blanket, a pillow */
  b.add(box(0.62, 0.1, 1.9), M(BENCH.x, 0.42, BENCH.z, 0, 0.36, 0), vary('#9a7850', 0.07), { round: true });
  for (const d of [-0.8, 0.8]) b.add(box(0.5, 0.42, 0.08), M(BENCH.x - Math.sin(0.36) * d, 0.21, BENCH.z + Math.cos(0.36) * d, 0, 0.36, 0), vary('#7c5e46', 0.06));
  b.add(box(0.56, 0.07, 1.1), M(BENCH.x + 0.08, 0.5, BENCH.z - 0.25, 0, 0.36, 0), shade2('#9A4B2A', '#b8623a', 0.46, 0.54), { round: true });
  b.add(ball(1, 1), M(BENCH.x - 0.26, 0.54, BENCH.z + 0.68, 0, 0.36, 0, 0.22, 0.08, 0.17), vary('#FBF4E2', 0.04), { round: true });
  /* a table with a wooden bowl worn pale inside; a sack of flour */
  b.add(cyl(0.5, 0.5, 0.06, 12), M(K - 1.95, 0.74, -0.55), vary('#9a7850', 0.06)); b.add(cyl(0.06, 0.09, 0.72, 6), M(K - 1.95, 0.36, -0.55), vary('#7c5e46', 0.06));
  b.add(new THREE.CylinderGeometry(0.2, 0.11, 0.11, 12, 1, true), M(K - 1.95, 0.83, -0.55), shade2('#8a6a44', '#b08a5a', 0.77, 0.9)); b.add(cyl(0.19, 0.11, 0.02, 12), M(K - 1.95, 0.8, -0.55), vary('#e6d6b0', 0.04));
  b.add(ball(1, 2), M(K - 1.9, 0.3, 1.45, 0, 0, 0.08, 0.3, 0.34, 0.26), vary('#e8dcc0', 0.05), { round: true }); b.add(cyl(0.05, 0.1, 0.1, 6), M(K - 1.88, 0.66, 1.45), vary('#d8caa8', 0.05));
  /* a shelf of jars along the west wall */
  for (const [y, n] of [[1.2, 5], [1.72, 4]]) {
    b.add(box(0.26, 0.04, 1.7), M(K - 2.72, y, 0.45, 0, -0.14, 0), vary('#8a6a48', 0.06), { round: true });
    for (let i = 0; i < n; i++) { const z = 0.45 - 0.66 + i * (1.32 / (n - 1)), x = K - 2.72 - (z - 0.45) * 0.14, h = rr(0.16, 0.26), col = ['#C98A2B', '#9A4B2A', '#6F8A4E', '#E3B44A', '#d9cfe6', '#8A4E1E'][(i + (y > 1.5 ? 3 : 0)) % 6];
      b.add(cyl(0.07, 0.075, h, 8), M(x, y + 0.02 + h / 2, z), vary(col, 0.06)); b.add(cyl(0.06, 0.06, 0.03, 8), M(x, y + 0.035 + h, z), vary('#6a4e36', 0.05)); }
  }
  room.add(painted(b.build(), INK));
  /* the round window: glass that takes the colour of the sky outside, and the sun somebody once drew on it */
  { const wx = K + Math.cos(WIN.a) * (R - 0.02), wz = -Math.sin(WIN.a) * (R - 0.02), ry = Math.atan2(K - wx, -wz);
    A.winG = new THREE.Group(); A.winG.position.set(wx, 1.62, wz); A.winG.rotation.y = ry; room.add(A.winG);
    A.glass = new THREE.Mesh(new THREE.CircleGeometry(0.46, 20), new THREE.MeshBasicMaterial({ color: '#1e2450' })); A.winG.add(A.glass);
    const fr = made(bb => { bb.add(new THREE.TorusGeometry(0.47, 0.055, 6, 20), M(0, 0, 0.02), vary('#7c5e46', 0.05)); bb.add(box(0.03, 0.92, 0.03), M(0, 0, 0.02), vary('#7c5e46', 0.05)); bb.add(box(0.92, 0.03, 0.03), M(0, 0, 0.02), vary('#7c5e46', 0.05)); }); A.winG.add(fr);
    A.sun = new THREE.Group(); A.sun.position.set(0.17, 0.17, 0.012); A.winG.add(A.sun);
    const sm_ = new THREE.MeshBasicMaterial({ color: '#fff3cf', transparent: true, opacity: 0.8 });
    A.sun.add(new THREE.Mesh(new THREE.RingGeometry(0.07, 0.085, 14), sm_)); for (let i = 0; i < 8; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.012, 0.06), sm_); r.position.set(Math.sin(i * 0.785) * 0.14, Math.cos(i * 0.785) * 0.14, 0); r.rotation.z = -i * 0.785; A.sun.add(r); }
    A.winP = [wx, 1.62, wz]; }
  /* the damper handle, the things laid in the firebox, the flame, the cat */
  A.damper = made(bb => { bb.add(box(0.26, 0.03, 0.03), M(0.1, 0, 0), vary('#6a6570', 0.05)); bb.add(ball(0.03, 1), M(0.24, 0, 0), vary('#3A2817', 0.04), { round: true }); }); A.damper.position.set(STOVE.x + 0.28, 1.5, STOVE.z + 0.02); A.damper.rotation.y = -Math.PI / 2; room.add(A.damper);
  const inbox = (fill) => { const m = made(fill, null); m.position.set(STOVE.x - 0.12, 0.33, STOVE.z + 0.37); m.visible = false; room.add(m); return m; };
  A.kShav = inbox(bb => bb.add(ball(1, 1), M(0, 0.03, 0, 0, 0, 0, 0.16, 0.04, 0.05), vary('#f0e4c0', 0.08), { round: true }));
  A.kKind = inbox(bb => { for (let i = 0; i < 5; i++) bb.add(cyl(0.012, 0.012, 0.3, 4), M(rr(-0.08, 0.08), 0.09 + i * 0.01, 0, 0, 0, Math.PI / 2 + rr(-0.5, 0.5)), vary('#b08a5a', 0.12)); });
  A.kSplit = inbox(bb => bb.add(cyl(0.045, 0.05, 0.36, 5), M(0, 0.17, 0, 0, 0, Math.PI / 2 - 0.12), vary('#9a744a', 0.1)));
  flame = makeFire({ scale: 0.13, sparks: 0, halo: 0.3 }); flame.position.set(STOVE.x - 0.12, 0.33, STOVE.z + 0.4); room.add(flame);
  A.cat = made(bb => { const g = shade2('#77737c', '#a29da6', 0, 0.3); bb.add(ball(1, 2), M(0, 0.1, 0, 0, 0, 0, 0.24, 0.11, 0.16), g, { round: true }); bb.add(ball(0.09, 2), M(0.2, 0.14, 0.06), g, { round: true });
    bb.add(new THREE.ConeGeometry(0.03, 0.06, 4), M(0.17, 0.235, 0.03), vary('#77737c', 0.04)); bb.add(new THREE.ConeGeometry(0.03, 0.06, 4), M(0.24, 0.235, 0.09), vary('#77737c', 0.04));
    bb.add(new THREE.TorusGeometry(0.17, 0.028, 5, 12, 2.4), M(-0.02, 0.05, 0.06, Math.PI / 2, 0, 2.2), vary('#6a6670', 0.04)); });
  A.cat.position.set(WBOX.x + 0.02, 0.56, WBOX.z + 0.12); A.cat.rotation.y = 2.5; room.add(A.cat);
  A.eye = new THREE.Mesh(new THREE.CircleGeometry(0.016, 8), new THREE.MeshBasicMaterial({ color: '#E3B44A' })); A.eye.position.set(0.27, 0.16, 0.1); A.eye.rotation.y = 1.1; A.cat.add(A.eye);

  const split = bb => bb.add(cyl(0.045, 0.05, 0.34, 5), M(0, 0.03, 0, 0, 0, 1.25), shade2('#9a744a', '#c9a070', 0, 0.08));
  api.heldModel('the shavings', bb => { for (let i = 0; i < 6; i++) bb.add(new THREE.TorusGeometry(rr(0.014, 0.022), 0.004, 3, 8, 4.5), M(rr(-0.03, 0.03), 0.04 + rr(0, 0.02), rr(-0.03, 0.03), rnd() * 3, rnd() * 3, 0), vary('#f0e4c0', 0.08)); }, { pos: [0, 0.03, -0.04], ink: false });
  api.heldModel('the kindling', bb => { for (let i = 0; i < 5; i++) bb.add(box(0.012, 0.24, 0.012), M(rr(-0.02, 0.02), 0.1, rr(-0.015, 0.015), rr(-0.3, 0.05), 0, rr(-0.25, 0.25)), vary('#b08a5a', 0.14), { round: true }); }, { pos: [0, 0, -0.04] });

  const glow = api.glowSlot(1, 0.72, 0.36);
  api.place('kitchen', {
    fp: true, floor: () => 0, step: 'wood', ear: EAR, groups: [room], bounds: { cx: K, cz: 0, r: R - 0.55 },
    colliders: [[STOVE.x, STOVE.z - 0.2, 1.0], [WBOX.x + 0.2, WBOX.z - 0.1, 0.72], [BENCH.x + 0.3, BENCH.z, 0.62], [K - 2.0, -0.55, 0.62], [K - 2.0, 1.5, 0.5]],
    mood: f => f.dawn ? 'roomDawn' : f.stove ? 'roomWarm' : 'room',
    light(t, flick) { U.uFirePos.value.set(STOVE.x - 0.12, 0.6, STOVE.z + 0.75); const f = api.S.f, lit = f.stove && !f.dawn; A.lit += ((lit ? 1 : 0) - A.lit) * 0.02;
      glow(STOVE.x - 0.12, 0.5, STOVE.z + 0.42, A.lit * 0.5 * flick + (api.has('the ember pot') ? 0.0 : 0), 300); return A.lit * 0.42 * flick + (api.has('the ember pot') ? 0.12 : 0.02); },
    leave() { glow(0, -99, 0, 0, 1); api.emit('stove', 'loop_fire_1', null, 0, 1); }
  });
  A.lit = 0;
}
function sync(f) {
  A.kShav.visible = !!f.kShav && !f.dawn; A.kKind.visible = !!f.kKind && !f.dawn; A.kSplit.visible = !!f.kSplit && !f.dawn;
  A.damper.rotation.z = f.damper ? Math.PI / 2 : 0; A.sun.visible = !!f.stove && !f.dawn;
}
region('a_kitchen', {
  lazy: { kitchen: ['iron_open_1', 'hearth_iron_close', 'tick_1', 'arc_purr'] },
  build, sync,
  things: {
    damper: { place: 'kitchen', p: [STOVE.x + 0.28, 1.5, STOVE.z + 0.1], stand: [K + 0.25, -0.95], r: 0.5 },
    shavings: { place: 'kitchen', p: [SHAV.x, 0.24, SHAV.z], stand: [K - 0.75, -0.8], r: 0.7, puff: 'petal' },
    firebox: { place: 'kitchen', p: [STOVE.x - 0.12, 0.47, STOVE.z + 0.36], stand: [K - 0.1, -0.75], r: 0.7, puff: 'ash' },
    woodbox: { place: 'kitchen', p: [WBOX.x - 0.1, 0.5, WBOX.z], stand: [K + 1.05, -0.7], r: 0.9 },
    cat: { place: 'kitchen', p: [WBOX.x + 0.05, 0.72, WBOX.z + 0.12], stand: [K + 1.05, -0.6], r: 0.45, puff: 'pale', look: { do: api => { A.blink = 3; api.sfxAt('arc_purr', [WBOX.x + EAR[0], 0.7, WBOX.z + EAR[1]], 0.9, 1, 0, { ref: 1, near: true }); } } },
    bench: { place: 'kitchen', p: [BENCH.x, 0.5, BENCH.z], stand: [K + 1.4, 0.95], r: 1.1 },
    window: { place: 'kitchen', p: () => A.winP, stand: [K - 1.3, -0.7], r: 0.6, show: f => f.stove && !f.dawn, look: { say: "The glass has fogged with the stove's warmth. The sun somebody once drew on it with a finger is back." } },
    stovetop: { place: 'kitchen', p: [STOVE.x + 0.3, 0.9, STOVE.z + 0.1], stand: [K + 0.2, -0.8], r: 0.4, show: f => f.dawn, look: { sfx: [['tick_1', 0.2]], say: "The stove went cold in the night. The iron ticks once when I put my hand on it, as if it remembers." } },
    kdoor: { place: 'kitchen', p: [K, 1.05, R - 0.12], stand: [K, 1.7], r: 1.0 }
  },
  update(dt, t, api) {
    if (G.place != 'kitchen') return;
    const f = api.S.f, flick = RM ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7 + 1.3);
    flame.userData.set(A.lit * 0.9, flick, t, camera);
    A.glass.material.color.copy(sky.cur.skyMid).lerp(sky.cur.skyLow, 0.35);
    if (A.blink > 0) A.blink -= dt; A.eye.visible = A.blink > 0 || (!RM && Math.sin(t * 0.37) > 0.93);
    /* the stove crackles up close, and its iron ticks as it warms */
    api.emit('stove', 'loop_fire_1', [STOVE.x - 0.12 + EAR[0], 0.5, STOVE.z + 0.4 + EAR[1]], A.lit * 0.6, 2, { ref: 1.1, rate: 1.18, near: true });
    if (f.stove && !f.dawn && t > (A.tickAt || 0)) { A.tickAt = t + 5 + Math.random() * 6; api.sfxAt('tick_1', [STOVE.x + EAR[0], 0.8, STOVE.z + EAR[1]], 0.3, 0.9 + Math.random() * 0.2, 0, { ref: 1.2, near: true }); }
  }
});
