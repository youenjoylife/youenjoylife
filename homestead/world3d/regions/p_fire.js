/* p_fire: the fire path (VISION.md, "How we build it", step 1). Refitted from chapter one's fire: the same old ring of
   stones on the ridge, the same tinder, the same hand drill and the same reading of the wind, now in the six beats of a
   visit: wonder, meet someone, try it, learn why, ponder, take it outside. Then home, to the fire pit, where the land
   keeps a woodpile sorted by kind.
   The person is Cade, who kept the bread oven before (VOICE.md 6). The facts are the books' (skills.json fire_plough,
   firewood, winter_fire) or plain common knowledge. The one line of the owner's is verbatim from VOICE.md.
   Every step here runs only in the home way in (G.home); the old chapters (?story, ?ch=N) never see them. */
import { THREE, RM, clamp, sm } from '../core/base.js';
import { region } from '../core/game.js';
import { G } from '../core/state.js';
import { hgt } from '../world/land.js';
import { FX, FZ } from '../world/map.js';
import { M, box, cyl, ball, shade2, vary, made, INKTHIN } from '../world/paint.js';
import { outdoors } from '../world/sky.js';

const Y = hgt, WIND = [0.8, 0.6], UPWIND = [FX - WIND[0] * 2.05, FZ - WIND[1] * 2.05];
const A0 = Math.atan2(-WIND[1], -WIND[0]), LOG = k => [FX + Math.cos(A0 + k * 1.047) * 2.75, FZ + Math.sin(A0 + k * 1.047) * 2.75];
/* where a visit starts and ends: just off the ring, facing it, with the far ridge beyond */
/* where a visit starts and ends: a little way off the ring, on the side away from the valley, so that the woodpile, the
   ring and the far ridge line up as one picture, with the smoke leaning off to one side */
const polar = (a, r) => ({ x: FX + Math.cos(a) * r, z: FZ + Math.sin(a) * r });
export const HOME = polar(-0.35, 6.2), PILE = polar(-0.1, 3.7), CADE = LOG(2), SEAT = polar(A0 + 4 * 1.047, 2.3);
export const VIEW = [(PILE.x + FX) / 2, 0.35, (PILE.z + FZ) / 2];
export const look = p => ({ p: [p[0], Y(p[0], p[2]) + p[1], p[2]] });
const WOOD = { punky: { x: FX - 1.15, z: FZ + 1.55 }, soft: { x: FX - 0.62, z: FZ + 1.78 }, hard: { x: FX - 0.08, z: FZ + 1.66 } };
const on = () => !!G.home;
const back = w => [FX + (w.x - FX) * 1.45, FZ + (w.z - FZ) * 1.45];          /* stand inside the logs, the fire in front of me */
const P_ = {}, W = {};
export const pileShown = () => !!(P_.pile && P_.pile.visible);

/* a piece of wood goes onto the fire, and the fire answers in its own way. ks: seconds since it went on */
const BURN = {
  punky(k) { return k < 1 ? [0.55, 0.6, 0] : k < 10 ? [0.2, 0.5, 0.95 * sm(1, 2.5, k)] : [0.42, 0.25, 0.95 * sm(16, 10, k)]; },
  soft(k) { return k < 4.5 ? [1.45, 1.8, 0.25] : [0.38, 0.35, 0.1 * sm(9, 5, k)]; },
  hard(k) { return k < 3.5 ? [0.45, 0.4, 0.15] : [0.95, 0.12, 0]; }
};
function burn(kind, api) {
  G.fpBurn = { kind, t: 0 }; W[kind].userData.fly = 0.0001;
  if (kind == 'punky') { api.sfx('blow_1', 0.18, 0.55, 0.9); api.sfx('crumble_1', 0.12, 0.7, 0.4); }
  if (kind == 'soft') { api.sfx('fire_catch_1', 0.42, 1.1, 0.8); [1.3, 1.9, 2.4, 3.1].forEach(d => api.sfx('wood_knock_1', 0.08, 2.6, d)); api.buzz([10, 40, 14]); }
  if (kind == 'hard') { api.sfx('wood_knock_1', 0.18, 0.62); api.sfx('wood_knock_1', 0.1, 0.62, 0.35); }
}

region('p_fire', {
  chapter: 0, title: 'Fire and wood', sounds: ['c_lid_1', 'b_plop_1', 'latch_1'],
  start: { place: 'out', x: HOME.x, z: HOME.z, yaw: Math.atan2(FX - HOME.x, FZ - HOME.z) - Math.PI },
  build(api) {
    const add = (fill, x, y, z) => { const m = made(fill, INKTHIN); m.position.set(x, Y(x, z) + y, z); m.visible = false; outdoors.add(m); return m; };
    /* three pieces of wood, laid out by the ring. Rotten and punky, grey, soft as cork; pine split pale, with its pitch;
       an old fruit-wood round, dark and dense, its end grain pale */
    W.punky = add(b => {
      b.add(cyl(0.075, 0.085, 0.42, 7), M(0, 0, 0, 0, 0, Math.PI / 2), shade2('#6c5f52', '#9a8c7a', -0.08, 0.08), { round: true });
      for (let i = 0; i < 5; i++) b.add(ball(0.022, 1), M(-0.15 + i * 0.075, 0.06 + (i % 2) * 0.012, 0.035 - (i % 3) * 0.03), vary('#3c322c', 0.06), { round: true });
      b.add(cyl(0.07, 0.07, 0.012, 7), M(0.215, 0, 0, 0, 0, Math.PI / 2), vary('#b59f84', 0.05));
      b.add(ball(0.05, 1), M(-0.22, -0.01, 0.01, 0, 0, 0, 0.6, 1, 1), vary('#8a7a66', 0.08), { round: true });
    }, WOOD.punky.x, 0.075, WOOD.punky.z);
    W.soft = add(b => {
      b.add(cyl(0.085, 0.085, 0.5, 3), M(0, 0, 0, 0, 0, Math.PI / 2), shade2('#d9b98a', '#f2dcae', -0.08, 0.08));
      b.add(box(0.5, 0.02, 0.05), M(0, -0.035, 0.05, 0.5, 0, 0), vary('#8a4f2e', 0.06));
      b.add(ball(0.016, 1), M(0.06, 0.05, 0.02), vary('#f7c95a', 0.04), { round: true }); b.add(ball(0.012, 1), M(-0.1, 0.048, -0.01), vary('#f7c95a', 0.04), { round: true });
    }, WOOD.soft.x, 0.06, WOOD.soft.z);
    W.hard = add(b => {
      b.add(cyl(0.07, 0.074, 0.4, 9), M(0, 0, 0, 0, 0, Math.PI / 2), shade2('#3e2a22', '#6a4a36', -0.08, 0.08), { round: true });
      for (const s of [-1, 1]) { b.add(cyl(0.066, 0.066, 0.01, 9), M(s * 0.2, 0, 0, 0, 0, Math.PI / 2), vary('#c79a6a', 0.04)); b.add(cyl(0.02, 0.02, 0.012, 6), M(s * 0.202, 0, 0, 0, 0, Math.PI / 2), vary('#8a5a3a', 0.05)); }
    }, WOOD.hard.x, 0.072, WOOD.hard.z);
    W.punky.rotation.y = 0.5; W.soft.rotation.y = 0.15; W.hard.rotation.y = -0.3;
    for (const k in W) { W[k].userData.home = W[k].position.clone(); W[k].userData.rot = W[k].rotation.y; }
    /* the woodpile the land keeps: dense rounds at the bottom, pine split for starting above, a bundle of kindling on top,
       and the punky piece set apart, for the beetles */
    P_.pile = add(b => {
      for (const s of [-1, 1]) { b.add(box(0.07, 0.78, 0.07), M(s * 0.62, 0.38, -0.2, 0, 0, s * 0.03), vary('#5a4434', 0.05), { round: true }); b.add(box(0.07, 0.78, 0.07), M(s * 0.62, 0.38, 0.2, 0, 0, s * 0.03), vary('#5a4434', 0.05), { round: true }); }
      for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = -0.48 + i * 0.19 + (r ? 0.09 : 0); if (x > 0.52) continue;
        b.add(cyl(0.085, 0.09, 0.46, 9), M(x, 0.09 + r * 0.16, 0, Math.PI / 2, 0, 0), shade2('#3e2a22', '#6a4a36', 0, 0.3), { round: true });
        b.add(cyl(0.08, 0.08, 0.01, 9), M(x, 0.09 + r * 0.16, 0.232, Math.PI / 2, 0, 0), vary(i % 2 ? '#c79a6a' : '#b88a5c', 0.05)); }
      for (let i = 0; i < 7; i++) { const x = -0.5 + i * 0.165; b.add(cyl(0.075, 0.075, 0.44, 3), M(x, 0.47, 0, Math.PI / 2, (i % 2) * 0.3, 0), shade2('#d9b98a', '#f2dcae', 0.4, 0.55)); }
      for (let i = 0; i < 12; i++) b.add(cyl(0.008, 0.011, 0.5, 4), M(-0.18 + (i % 6) * 0.07, 0.58 + (i > 5 ? 0.025 : 0), -0.03 + (i % 3) * 0.02, Math.PI / 2, 0, 0.05 * (i % 3 - 1)), vary('#8a6a48', 0.15));
      b.add(cyl(0.12, 0.12, 0.02, 8), M(-0.12, 0.6, 0, 0, 0, Math.PI / 2), vary('#b5683a', 0.06));                 /* the twine round the kindling */
      b.add(cyl(0.075, 0.085, 0.4, 7), M(1.05, 0.08, 0.15, 0, 0.6, Math.PI / 2), shade2('#6c5f52', '#9a8c7a', 0, 0.16), { round: true });
      b.add(ball(0.05, 1), M(1.0, 0.13, 0.08, 0, 0, 0, 1, 0.5, 1), vary('#7a8f4a', 0.12), { round: true });            /* moss already on it */
    }, PILE.x, 0, PILE.z);
    P_.pile.rotation.y = Math.atan2(HOME.x - PILE.x, HOME.z - PILE.z) + 0.35;
    P_.cade = api.founder('cade', { at: CADE, face: [FX, FZ], pose: 'sit', when: f => on() && !!f.fp_cade });
  },
  sync(f) {
    if (!P_.pile) return;
    P_.pile.visible = on() && !!f.woodpile;
    for (const k in W) { const u = W[k].userData; W[k].visible = on() && !!G.fpOn && (!f['fp_' + k] || !!u.fly); }
  },
  update(dt, t, api) {
    if (!on() || !W.hard) return;
    const f = api.S.f;
    /* a piece flies in a short arc from the ground into the ring, and then burns the way it burns */
    for (const k in W) { const m = W[k], u = m.userData; if (!u.fly) continue;
      u.fly = Math.min(u.fly + dt / (RM ? 0.3 : 0.9), 9); const a = clamp(u.fly, 0, 1), e = a * a * (3 - 2 * a), h = u.home;
      m.position.set(h.x + (FX - h.x) * e, h.y + (Y(FX, FZ) + 0.16 - h.y) * e + (RM ? 0 : Math.sin(a * Math.PI) * 0.35), h.z + (FZ - h.z) * e); m.rotation.y = u.rot + e * 0.8;
      if (a >= 1) { const b = G.fpBurn && G.fpBurn.kind == k ? G.fpBurn.t : 99, s = k == 'soft' ? 1 - sm(1.5, 8, b) : k == 'punky' ? 1 - 0.25 * sm(2, 14, b) : 1;
        m.scale.setScalar(Math.max(0.001, s)); if (s < 0.01) { m.visible = false; u.fly = 0; } }
    }
    if (G.fpBurn) { const b = G.fpBurn; b.t += dt; const [want, rate, smoke] = BURN[b.kind](b.t); G.fireWant = want; G.fireRate = rate; G.smokeX = smoke;
      if (b.kind == 'punky' && smoke > 0.5 && t > (G.fpPuff || 0)) { G.fpPuff = t + (RM ? 1.6 : 0.45); api.puff(FX + WIND[0] * 0.2, Y(FX, FZ) + 0.45, FZ + WIND[1] * 0.2, 'pale', RM ? 3 : 6); } }
    else if (f.lit && G.fpOn) { G.fireWant = 0.55; G.fireRate = 0; G.smokeX = 0; }
  },
  things: {
    cade: { p: [CADE[0], 1.0, CADE[1]], stand: 1.5, r: 0.9, puff: 'pale', show: f => on() && !!f.fp_cade },
    fp_punky: { p: [WOOD.punky.x, 0.1, WOOD.punky.z], stand: back(WOOD.punky), r: 0.5, puff: 'dust', way: 'punky', label: 'The grey, crumbly piece.', show: f => on() && !!f.lit && !f.fp_punky,
      use: { set: 'fp_punky', do: api => burn('punky', api), say: ["It is light in my hand, and soft. My thumb sinks into it. Rotten through.",
        "On the fire it hisses and sulks. White smoke rolls up into my eyes, and the flames shrink down under it.", "{note:it was full of water. the fire spends itself drying it out}"] } },
    fp_soft: { p: [WOOD.soft.x, 0.1, WOOD.soft.z], stand: back(WOOD.soft), r: 0.5, puff: 'petal', way: 'soft', label: 'The pale split pine.', show: f => on() && !!f.lit && !f.fp_soft,
      use: { set: 'fp_soft', do: api => burn('soft', api), say: ["Pale pine, split, sticky where the pitch beads out. It smells like a whole forest.",
        "It goes up all at once, bright and loud, spitting sparks. For a moment it is a big fire.", "Then it is a small one again. The pine is nearly gone already. {note:quick, smoky, and it pops}"] } },
    fp_hard: { p: [WOOD.hard.x, 0.1, WOOD.hard.z], stand: back(WOOD.hard), r: 0.5, puff: 'dust', way: 'hard', label: 'The heavy dark round.', show: f => on() && !!f.lit && !f.fp_hard,
      use: { set: 'fp_hard', do: api => burn('hard', api), say: ["Old apple wood, heavy for its size. I knock it on a stone and it rings like a bell. Dry right through.",
        "It takes its time to catch. Then it just burns, low and steady, and keeps on burning."] } }
  },
  steps: [
    /* ---- wonder first */
    { id: 'f_wonder', if: on, t: 'snag', need: ['make a small fire', 'with my own hands, the old way'], label: 'Lay a hand on the dead tree.', teach: 'Tap a glowing thing to go to it.',
      enter: () => { G.lookAt = null; }, sfx: [['wood_knock_1', 0.12, 0.7]], wait: 1,
      say: ["A dead tree stands by the ring, grey and bare. I put my palm flat on it. It is warm on the sun side.",
        "Almost all of this wood came out of the air. The tree breathed it in through its leaves, a little at a time, and built itself with sunlight.",
        "So when wood burns, the light that comes out is old sunlight, let go."] },
    /* ---- meet someone: Cade, who kept the bread oven, and knew everything, and still says so, and laughs first */
    { id: 'f_meet', if: on, enter: api => { api.set('fp_cade'); if (P_.cade) P_.cade.hide().appear(RM ? 0.3 : 2.5); },
      talk: { who: 'cade', say: ["Someone is sitting on the far log, as if he has been there a while. A big man, bald, a beard white as ash, sleeves rolled to the elbow.",
        { say: "Cold ring. Good. A cold ring is the best kind. You get to start it." },
        { say: "I baked bread before all this. Three hundred loaves before light, and I knew everything. Ask anyone. They will tell you I knew everything." },
        "He laughs first, at himself. Then he waits."],
        answers: [["Show me how it starts.", { say: [{ say: "I will show you less than that. Then your hands do it." }] }],
          ["I would rather watch a while.", { say: [{ say: "Watching is the first half. The second half is your hands. Go on." }] }]] } },
    /* ---- try it: tinder, kindling, the hand drill, the wind, and then three woods */
    { id: 'f_grass', if: on, t: 'tuft', need: ['make a nest for a spark', 'a coal is tiny. it needs something fine and dry to catch'], label: 'Pull a twist of dry grass.', sfx: [['cloth_1', 0.3]], give: 'the dry grass',
      say: "Dry grass, pale as straw. It crackles when I twist it. The green blades I leave." },
    { id: 'f_fluff', if: on, t: 'cade', label: 'Take what he holds out.', sfx: [['cloth_1', 0.22, 1.2]], give: 'the cattail fluff',
      say: [{ say: "Cattail fluff, from the seep below the ridge. Keep it dry and it will catch a spark you can hardly see." }] },
    { id: 'f_fold', if: on, hands: 1, label: 'Fold the fluff into the grass', teach: 'Tap your hands to put them together.', sfx: [['cloth_1', 0.3, 0.9]], take: ['the dry grass', 'the cattail fluff'], give: 'the tinder nest',
      say: "I fold the fluff into the grass and shape it like a bird's nest, soft heart in the middle." },
    { id: 'f_layT', if: on, t: 'ring', label: 'Lay the nest in the ring.', sfx: [['cloth_1', 0.2, 0.8]], take: 'the tinder nest', set: 'laidT', say: "I set the nest in the middle of the ring, soft heart up." },
    { id: 'f_twigs', if: on, t: 'deadfall', label: 'Gather a handful of twigs.', sfx: [['wood_knock_1', 0.12, 1.8], ['wood_knock_1', 0.08, 2.1, 0.2]], give: 'the twigs',
      say: "Under a fallen pine, twigs as thin as matches. I keep the ones that snap. The ones that bend are still green." },
    { id: 'f_layW', if: on, t: 'ring', label: 'Lean the twigs over the nest.', sfx: [['wood_knock_1', 0.1, 1.6]], take: 'the twigs', set: 'laidW', say: "I lean them over the nest like a small roof, with room between them for air." },
    { id: 'f_kit', if: on, t: 'cade', need: ['spin an ember', 'a stalk, a notched board, and my two palms'], label: 'Take the stalk and the board.', sfx: [['arc_page', 0.14, 0.8]], give: ['the spindle', 'the hearth board'],
      say: [{ say: "A stalk and a board. The stalk is mullein. The board is cottonwood, soft enough to dent with a thumbnail." }, { say: "Not pine for this. Pine glazes with pitch, and you spin all night for nothing." }] },
    { id: 'f_drill1', if: on, t: 'ring', label: 'Spin the stalk on the board.', set: 'gust',
      do: api => { G.gustT = 4; api.sfx('blow_1', 0.28, 1, 1.6); api.sfx('cloth_1', 0.12, 2.2); api.sfx('cloth_1', 0.12, 2.3, 0.3); api.sfx('cloth_1', 0.12, 2.4, 0.6); api.puff(FX - 1.6, Y(FX, FZ) + 0.2, FZ - 1.2, 'pale', 5); },
      say: ["I kneel on the board to hold it and set the stalk in the notch. Palms flat, down the stalk, and up, and down. It is clumsy. Then it is less clumsy.",
        "Smoke, a thread of it. Then a breath of wind comes in under my arm and the thread is gone. {note:which way is the wind?}"] },
    { id: 'f_wind', if: on, label: '', why: 'the wind took my smoke. something here must show which way it comes', solve: { grass: f => f.a_windGrass, tree: f => f.a_windTree },
      hint: { after: 6, a: 'tuft', b: 'a_flag2' }, clue: "{note:what does the wind lean on, all day, every day?}" },
    { id: 'f_drill2', if: on, t: 'ring', stand: UPWIND, why: 'grass leans away from the wind: kneel with your back to it', label: 'Spin it again, back to the wind.',
      sfx: [['cloth_1', 0.12, 2.2], ['cloth_1', 0.12, 2.3, 0.3], ['cloth_1', 0.12, 2.4, 0.6], ['blow_1', 0.2, 0.7, 1.4], ['fire_catch_1', 0.4, 1, 2.3]],
      take: ['the spindle', 'the hearth board'], set: 'lit', do: () => { G.litAt = G.t + 2.2; },
      say: ["I kneel with my back to the wind, my body between it and the notch.", "Smoke. More smoke. Then a coal no bigger than a lentil, glowing in the black dust.",
        "I tip it into the nest and breathe on it, long and slow. The nest thinks about it. Then it is fire.", "The twigs take it from the grass. Now it wants something to eat."] },
    { id: 'f_woods', if: on, label: '', need: ['feed the fire', 'three pieces of wood. they will not burn the same'], solve: { hard: f => f.fp_hard },
      enter: api => { G.lookAt = look([FX, 0.3, FZ]); api.write([{ say: "Three pieces. Do not let me tell you which. I will tell you anyway, and I will be wrong about something. Try them." }]); },
      hint: { after: 14, a: 'fp_hard' }, clue: "{note:weigh each one in my hand. knock it on a stone. listen}", answer: "The heavy one that rings.",
      done: f => ({ say: [f.fp_punky && f.fp_soft ? "Three pieces, three fires. One sulked, one shouted, one stays." : "I did not try them all. He puts the others in my hands anyway: one light as cork and damp inside, one pale and quick with pitch.",
        { say: "That one will still be warm when the others are only a story." }] }) },
    /* ---- learn why */
    { id: 'f_why', if: on, auto: 1.2, wait: 1, enter: api => { G.lookAt = null; api.goTo(SEAT.x, SEAT.z, () => api.sit(SEAT.x, SEAT.z, FX, FZ)); }, need: ['understand what the fire wants', 'the order of things'],
      say: ["So this is what a fire wants, in order.", "Fluff and dry grass first, because a coal is tiny, and only something fine and dry can catch it.",
        "Then twigs as thin as matches, then wood no thicker than my wrist. Each one lights the next.",
        "And dry wood only. Wood that is wet or rotten spends its fire boiling out water, and gives back smoke. Dry wood rings when it is knocked. Green wood thuds.",
        { say: "Small fire, long heat. Small dry wood, burned hot. A big fire is mostly showing off. I would know." },
        { say: "The stalk and the board took me a month of evenings before they came easy. Use a match. The hands will catch up." }] },
    /* ---- ponder: one line of the owner's, verbatim (VOICE.md, from skills.json winter_fire) */
    { id: 'f_ponder', if: on, auto: 1.5, wait: 1, need: ['sit with it', 'the fire is low and red'],
      say: ["He feeds it nothing now. We just watch it.", { v: "\u201cDon't let the heat leave until it's given you everything it has.\u201d" }, "I hold my hands to it, and keep them there."] },
    /* ---- take it outside: the card, and then home (core/home.js) */
    { id: 'f_card', if: on, auto: 0.6, enter: () => { G.doing = true; G.homeCard && G.homeCard(); } }
  ]
});
