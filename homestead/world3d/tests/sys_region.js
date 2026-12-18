/* A small made-up chapter for tests/sys.js, and a worked example of every shared system in BUILD.md section 2.
   It is never part of the story: it loads only with ?ch=9&mod=tests/sys_region.js.
   Two regions: z_sys (a talk, a puzzle with two ways, a vision, a sleep, and the end of a chapter) by the stream,
   and z_far (a stone and a small cave room) in the east woods, which is let go when I am far from it. */
import { region } from '../core/game.js';
import { THREE } from '../core/base.js';
import { M, box, cyl, vary, made, paintMat } from '../world/paint.js';

const AT = [-70, -80], ROCK = [-74, -82], LOG = [-71, -87], BED1 = [-67, -85], BED2 = [-64, -76];
const Z = {};

region('z_sys', {
  chapter: 9, title: 'A walk for the tests', zone: 'b', start: { place: 'out', x: AT[0], z: AT[1], yaw: 0.6, phase: 'afternoon' },
  canon: ['z_done'], founders: ['orrin', 'ilse'],
  glyphs: { ztest: '<path d="M8 30 L20 10 L32 30"/><path d="M14 22 H26"/>' },
  signs: {
    z_water: { glyph: 'ztest', note: 'still water shows what is under it, once the eye has slowed', tier: 2, at: () => [ROCK[0], 0, ROCK[1]].map((v, i) => i == 1 ? Z.y(ROCK[0], ROCK[1]) + 1.2 : v) }
  },
  things: {
    z_rock: { p: [ROCK[0], 0.4, ROCK[1]], r: 1.1, way: 'rock', label: 'Try the flat stone.', use: { set: 'z_rock', sfx: [['arc_stone_1', 0.2]], say: "The stone holds." } },
    z_log: { p: [LOG[0], 0.4, LOG[1]], r: 1.1, way: 'log', label: 'Try the log.', use: { set: 'z_log', sfx: [['wood_knock_1', 0.2]], say: "The log holds." } }
  },
  steps: [
    { id: 'z_talk', need: ['answer him', 'he is waiting, and in no hurry'], talk: { who: 'orrin', mood: 'ask',
        say: f => [{ say: "You came by the slope. You always do." }, "He does not look up from his hands."],
        answers: [["Say that I did", { set: 'z_yes', say: "\"I did.\"" }], ["Ask how he knows", { set: 'z_ask', say: "\"How do you know?\"" }]],
        quiet: [36, { set: 'z_quiet', say: "I let the water do the talking." }] } },
    { id: 'z_cross', need: ['find a way over', 'two ways, and either will do'],
      solve: { rock: f => f.z_rock, log: f => f.z_log }, hint: { after: 6, rock: 'z_rock', log: 'z_log' },
      done: { set: 'sense_water', say: "I am across. The water is clear now, all the way down." } },
    { id: 'z_vis', auto: 14, do: api => api.vision('mushroom', { sec: 60, say: ["The colours lean toward honey.", "Everything is breathing, and so am I."], scene: (api, k) => { Z.k = k; }, then: api => { api.set('z_seen'); api.sync(); } }) },
    { id: 'z_after', auto: 0.4, when: f => f.z_seen, say: "It passes, as weather passes." },
    { id: 'z_sleep', need: ['lie down', 'the light is going'], sleep: { say: ["Where do I lie down?"], places: [
      { id: 'ZBank', words: "On the bank", at: BED1, dream: ["{note:a dream} Water over stones, and my own hands in it."], wake: { yaw: 0.4 }, notice: { set: 'z_woke', say: "{note:first light} Dew on everything." } },
      { id: 'ZSlope', words: "Up the slope", at: BED2, dream: ["{note:a dream} The hill, turning over in its sleep."], wake: { yaw: 0.4 }, notice: { set: 'z_woke', say: "{note:first light} The valley is full of mist." } }] } },
    { id: 'z_end', auto: 1, next: 1, set: 'z_done' }
  ],
  build(api) {
    Z.y = api.hgt; Z.api = api;
    api.solid.add(box(1.6, 0.3, 1.2), M(ROCK[0], api.hgt(ROCK[0], ROCK[1]) + 0.15, ROCK[1]), vary('#b3a492', 0.08));
    api.solid.add(cyl(0.25, 0.3, 3, 7), M(LOG[0], api.hgt(LOG[0], LOG[1]) + 0.3, LOG[1], 0, 0, Math.PI / 2), vary('#7c5e46', 0.08));
    api.willow(AT[0] - 9, AT[1] + 4, 1); api.cairn(AT[0] + 3, AT[1] - 3, 0.6, 4);
    api.solid.add(box(0.3, 1.2, 0.3), M(AT[0] + 4, api.hgt(AT[0] + 4, AT[1]) + 0.6, AT[1]), vary('#8a735a', 0.06));
    Z.mark = made(b => api.handMark(b, 1.2), null, paintMat({ glow: 0.2, side: THREE.DoubleSide })); Z.mark.position.set(AT[0] + 4, api.hgt(AT[0] + 4, AT[1]) + 0.9, AT[1] + 0.17); api.group.add(Z.mark);
    Z.jar = api.jar('salt'); Z.jar.position.set(AT[0] + 2, api.hgt(AT[0] + 2, AT[1] + 2), AT[1] + 2); api.group.add(Z.jar);
    Z.crock = api.crock(); Z.crock.position.set(AT[0] + 2.6, api.hgt(AT[0] + 2.6, AT[1] + 2), AT[1] + 2); api.group.add(Z.crock);
    Z.lamp = api.lamp(AT[0] + 2.3, api.hgt(AT[0] + 2.3, AT[1] + 2.6) + 0.02, AT[1] + 2.6); api.group.add(Z.lamp);
    Z.hen = api.quad({ len: 0.5, tall: 0.2, girth: 0.12, neck: 0.12, col: vary('#b08a5a', 0.06), ear: 0.05, earOut: 0.3, tail: b => b.add(box(0.03, 0.1, 0.03), M(0, 0.05, 0), vary('#8a6a46', 0.05)) });
    Z.hen.position.set(AT[0] - 3, api.hgt(AT[0] - 3, AT[1] + 3), AT[1] + 3); api.group.add(Z.hen);
    Z.orrin = api.founder('orrin', { at: [AT[0] - 2, AT[1] - 6], pose: 'kneel', alt: [[AT[0] - 6, AT[1] - 9]], when: f => !f.z_done });
    Z.ilse = api.founder('ilse', { at: [AT[0] + 5, AT[1] - 7], pose: 'stand' });
    Z.lift = on => api.carry(on ? 'the long log' : null, b => b.add(cyl(0.05, 0.06, 0.5, 6), M(0, 0.05, 0, 0, 0, Math.PI / 2), vary('#7c5e46', 0.08)));
    api.bed('b', [['loop_creek_1', 0.3]]);
    api.G.sys = Z;
  },
  sync(f, api) { if (Z.jar) Z.jar.visible = !f.z_done; },
  update(dt, t, api) { if (Z.lamp) { Z.lamp.userData.set(0.8, t); api.light(Z.lamp.userData.p, 0.5); } Z.here = api.zoneTest('z_here', AT, 3); }
});

region('z_far', {
  chapter: 3, zone: 'c',
  build(api) {
    const [x, z] = api.MAP.cave; api.solid.add(box(2, 2, 2), M(x + 4, api.hgt(x + 4, z) + 1, z), vary('#8f8a84', 0.08));
    const room = api.room(); room.add(made(b => { b.add(box(8, 0.2, 8), M(300, -0.1, 0), vary('#6a6460', 0.06)); b.add(box(8, 3, 0.3), M(300, 1.5, -4), vary('#77706a', 0.06)); }));
    api.place('z_cave', { groups: [room], room: 'cave', dark: 1, step: 'stone', ear: api.MAP.caveEar, bounds: { x0: 297, x1: 303, z0: -3, z1: 3 }, mood: 'cave' });
    api.bed('z_cave', [['waters_drip_1', 0.2]]);
  }
});
