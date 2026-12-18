/* founders: the people of the land. Each is one painted figure in ghost paint: whole in the middle, thin at the edges,
   firm while I look straight at them and thinner at the edge of my eye. They leave no prints and cast no shadow.
   Only one is seen at a time until my senses allow more (sense_many); the engine sees to that.
   The roster (build, colours, what they carry, the pitch of their voice) follows STORY.md section 5. */
import { THREE, RM, clamp, sm, wrap, lerp } from './base.js';
import { camera, scene } from './gfx.js';
import { S, G } from './state.js';
import { P } from './player.js';
import { PLACES } from './places.js';
import { M, box, cyl, ball, shade2, vary, paintMat, made } from '../world/paint.js';

const lathe = (b, prof, col, sz = 0.8, n = 12) => b.add(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), n), M(0, 0, 0, 0, 0, 0, 1, 1, sz), col);
/* a standing figure from a few forms, facing +z. k: robe [low, high], skin, hair, hairStyle, hat, shawl, wide, h, beard, prop(b) */
function figure(b, k) {
  const w = k.wide || 1, robe = shade2(k.robe[0], k.robe[1], 0.1, 1.3), skin = vary(k.skin || '#d2a67c', 0.03), hair = vary(k.hair || '#5a4636', 0.05);
  lathe(b, [[0, 0.02], [0.34 * w, 0.02], [0.32 * w, 0.4], [0.24 * w, 0.98], [0.21 * w, 1.26], [0.24 * w, 1.39], [0.19 * w, 1.46], [0.08, 1.51], [0, 1.51]], robe);
  if (k.shawl) b.add(new THREE.TorusGeometry(0.17 * w, 0.08, 6, 12), M(0, 1.4, 0, Math.PI / 2 + 0.12, 0, 0), vary(k.shawl, 0.06));
  if (k.belt) b.add(box(0.46 * w, 0.06, 0.38 * w), M(0, 1.02, 0, 0, 0, 0, 0.84, 1, 0.86), vary(k.belt, 0.04), { round: true });
  b.add(ball(0.14, 2), M(0, 1.66, 0.01), skin, { round: true });
  for (const sx of [-1, 1]) b.add(ball(0.017, 1), M(sx * 0.05, 1.672, 0.134), vary('#3a2a2a', 0.02), { round: true });
  const hs = k.hairStyle || 'short';
  if (hs != 'bald') b.add(ball(0.146, 2), M(0, 1.69, -0.035, 0, 0, 0, 1, 0.95, 1), hair, { round: true });
  if (hs == 'plait') b.add(cyl(0.035, 0.05, 0.5, 6), M(0.02, 1.3, -0.17, 0.12, 0, 0), hair);
  if (hs == 'long') b.add(ball(1, 2), M(0, 1.42, -0.1, 0.1, 0, 0, 0.17, 0.34, 0.1), hair, { round: true });
  if (hs == 'bun') b.add(ball(0.07, 1), M(0, 1.8, -0.1), hair, { round: true });
  if (k.beard) b.add(new THREE.ConeGeometry(0.1, 0.26, 6), M(0, 1.5, 0.1, Math.PI + 0.25, 0, 0), vary(k.beard, 0.05));
  if (k.hat == 'straw') { const c = vary('#d9c48a', 0.06); b.add(cyl(0.4, 0.42, 0.025, 14), M(0, 1.78, 0, 0.1, 0, 0.04), c); b.add(cyl(0.13, 0.16, 0.13, 10), M(0, 1.85, 0, 0.1, 0, 0.04), c); }
  if (k.hat == 'cap') b.add(ball(1, 1), M(0, 1.76, 0, 0, 0, 0, 0.16, 0.08, 0.17), vary(k.hatc || '#4a5560', 0.05), { round: true });
  if (k.hat == 'scarf') b.add(ball(1, 2), M(0, 1.71, -0.02, 0, 0, 0, 0.158, 0.15, 0.16), vary(k.hatc || '#9A4B2A', 0.05), { round: true });
  if (k.hat == 'band') b.add(cyl(0.15, 0.15, 0.03, 12), M(0, 1.74, 0, 0.12, 0, 0), vary(k.hatc || '#E3B44A', 0.04));
  b.add(cyl(0.05, 0.06, 0.52, 6), M(0.27 * w, 1.14, 0.06, -0.35, 0, 0.12), robe); b.add(ball(0.055, 1), M(0.3 * w, 0.9, 0.16), skin, { round: true });
  b.add(cyl(0.05, 0.06, 0.52, 6), M(-0.27 * w, 1.14, 0.02, -0.1, 0, -0.1), robe); b.add(ball(0.055, 1), M(-0.3 * w, 0.88, 0.05), skin, { round: true });
  if (k.prop) k.prop(b, w);
}
const stick = (b, x, len, col = '#7c5e46') => b.add(cyl(0.016, 0.02, len, 5), M(x, len / 2, 0.1, 0.05, 0, 0.03), vary(col, 0.06));
export const ROSTER = {
  /* the keeper of the goats, exactly as she was first drawn */
  tamsin: { pitch: 220, fill(b) {
    const dress = shade2('#5f7058', '#9aa67a', 0.1, 1.3), skin = vary('#d2a67c', 0.03), shawl = vary('#b5683a', 0.06), straw = vary('#d9c48a', 0.06);
    const prof = [[0.0, 0.02], [0.37, 0.02], [0.35, 0.4], [0.25, 0.98], [0.215, 1.26], [0.24, 1.39], [0.19, 1.46], [0.08, 1.51], [0.0, 1.51]].map(p => new THREE.Vector2(p[0], p[1]));
    b.add(new THREE.LatheGeometry(prof, 12), M(0, 0, 0, 0, 0, 0, 1, 1, 0.8), dress);
    b.add(new THREE.TorusGeometry(0.17, 0.085, 6, 12), M(0, 1.4, 0, Math.PI / 2 + 0.12, 0, 0), shawl);
    b.add(ball(0.14, 2), M(0, 1.66, 0.01), skin, { round: true }); b.add(ball(0.146, 2), M(0, 1.69, -0.035, 0, 0, 0, 1, 0.95, 1), vary('#8a8078', 0.05), { round: true });
    b.add(cyl(0.035, 0.05, 0.5, 6), M(0.02, 1.3, -0.17, 0.12, 0, 0), vary('#8a8078', 0.05));
    for (const sx of [-1, 1]) b.add(ball(0.017, 1), M(sx * 0.05, 1.672, 0.134), vary('#3a2a2a', 0.02), { round: true });
    b.add(cyl(0.4, 0.42, 0.025, 14), M(0, 1.78, 0, 0.1, 0, 0.04), straw); b.add(cyl(0.13, 0.16, 0.13, 10), M(0, 1.85, 0, 0.1, 0, 0.04), straw);
    b.add(cyl(0.05, 0.06, 0.52, 6), M(0.27, 1.14, 0.06, -0.35, 0, 0.12), dress); b.add(ball(0.055, 1), M(0.3, 0.9, 0.16), skin, { round: true });
    b.add(cyl(0.05, 0.06, 0.52, 6), M(-0.27, 1.14, 0.02, -0.1, 0, -0.1), dress); b.add(ball(0.055, 1), M(-0.3, 0.88, 0.05), skin, { round: true });
    b.add(cyl(0.016, 0.02, 1.7, 5), M(-0.34, 0.86, 0.1, 0.05, 0, 0.03), vary('#7c5e46', 0.06));
  } },
  /* by the stream: lean, grey as the water, a cap, a withy in his hand */
  orrin: { pitch: 110, h: 1.04, k: { robe: ['#4f5a62', '#8796a0'], hair: '#8a8a86', hat: 'cap', hatc: '#3f4a52', beard: '#9a9a94', belt: '#3A2817', wide: 0.92, prop: b => stick(b, -0.32, 2.1, '#9aa65a') } },
  /* of the cold cave: narrow, plum and cream, her hair pinned up, a lamp that gives no heat */
  ilse: { pitch: 247, h: 0.96, k: { robe: ['#4a3550', '#8a6a8a'], hair: '#3a2c30', hairStyle: 'bun', shawl: '#eadfc8', wide: 0.88,
    prop: b => { b.add(cyl(0.05, 0.06, 0.13, 7), M(0.32, 0.8, 0.2), vary('#f4e2a8', 0.04)); b.add(cyl(0.065, 0.065, 0.02, 7), M(0.32, 0.87, 0.2), vary('#5a4a3a', 0.04)); b.add(cyl(0.065, 0.065, 0.02, 7), M(0.32, 0.73, 0.2), vary('#5a4a3a', 0.04)); } } },
  /* on the terraces: green on green, hair loose, a flat basket on her arm */
  fenn: { pitch: 294, k: { robe: ['#4C6A33', '#9aa65a'], hair: '#C98A2B', hairStyle: 'long', hat: 'band', hatc: '#F4D35E', shawl: '#86964a',
    prop: b => b.add(cyl(0.2, 0.15, 0.09, 9), M(-0.36, 0.9, 0.14, 0, 0, 0.2), vary('#C9AE80', 0.08)) } },
  /* the builder: broad, clay to the knee, a scarf over her hair, a wooden float in her hand */
  marta: { pitch: 196, h: 0.98, k: { robe: ['#7a4a30', '#b98a62'], hair: '#4a3628', hat: 'scarf', hatc: '#9A4B2A', belt: '#5a4030', wide: 1.12,
    prop: b => { b.add(box(0.22, 0.03, 0.11), M(0.32, 0.86, 0.2, 0.2, 0.3, 0), vary('#b89a6a', 0.06), { round: true }); b.add(cyl(0.015, 0.015, 0.1, 5), M(0.32, 0.9, 0.2, 0, 0, 1.57), vary('#7c5e46', 0.06)); } } },
  /* at the hearth: a long honey robe, no hair, a white beard, a staff taller than he is */
  cade: { pitch: 131, h: 1.02, k: { robe: ['#9a6a2a', '#E3B44A'], hairStyle: 'bald', beard: '#f1e9da', shawl: '#C98A2B', prop: b => stick(b, -0.34, 2.0) } },
  /* on the high meadow: tall, umber, close-cropped, a bow unstrung in his hand */
  sable: { pitch: 98, h: 1.08, k: { robe: ['#3a2e28', '#6E5638'], hair: '#241a1c', skin: '#b08a66', belt: '#241a1c', wide: 0.95,
    prop: b => b.add(new THREE.TorusGeometry(0.72, 0.014, 4, 14, 1.9), M(-0.34, 0.95, 0.1, 0, Math.PI / 2, -0.95), vary('#8A4E1E', 0.06)) } },
  /* of the sky poles: pale blue and violet, hair gone white and long, a gold band, a thin pole */
  oona: { pitch: 330, h: 0.97, k: { robe: ['#6a6494', '#b9c2e0'], hair: '#efe8e0', hairStyle: 'long', hat: 'band', shawl: '#d9cfe6', wide: 0.9, prop: b => stick(b, -0.33, 2.5, '#b3aca0') } },
  /* the child: small, an orange smock the colour of her pebbles */
  pim: { pitch: 523, h: 0.6, k: { robe: ['#b85a22', '#e08a3a'], hair: '#6a4326', skin: '#dcb48c', wide: 1.05 } }
};
/* my own outline: the long coat and the hat, for the breath in which every face at the fire is mine */
function meFill(b) {
  lathe(b, [[0.0, 0.36], [0.33, 0.36], [0.36, 0.42], [0.3, 0.75], [0.2, 1.06], [0.215, 1.28], [0.25, 1.4], [0.2, 1.47], [0.085, 1.52], [0.0, 1.52]], shade2('#6b3a24', '#a05a30', 0.3, 1.5), 0.82, 14);
  b.add(ball(0.145, 2), M(0, 1.68, 0.01), vary('#d9b48a', 0.03), { round: true }); b.add(cyl(0.34, 0.36, 0.03, 14), M(0, 1.79, 0, 0.07, 0, 0), vary('#6E5638', 0.04)); b.add(cyl(0.135, 0.16, 0.17, 12), M(0, 1.88, 0, 0.07, 0, 0), vary('#6E5638', 0.04));
  for (const s of [-1, 1]) b.add(cyl(0.075, 0.065, 0.48, 7), M(s * 0.11, 0.32, 0), vary('#5a301e', 0.04));
}
const POSE = { stand: [0, 0], sit: [-0.46, -0.07], kneel: [-0.58, 0.16], work: [-0.1, 0.34] };       /* how far down, how far leaned */

export const LIST = [];
const dir = new THREE.Vector3(), tq = new THREE.Vector3();
const facing = (x, y, z) => { camera.getWorldDirection(dir); tq.set(x - camera.position.x, y - camera.position.y, z - camera.position.z).normalize(); return Math.acos(clamp(tq.dot(dir), -1, 1)); };
/* o: at [x, z], face [x, z] (else they face me), pose, place, when(f), alt [[x, z], ...], solid (1 pins them firm) */
export function founder(id, o = {}) {
  const R = ROSTER[id]; if (!R) throw new Error('no such founder: ' + id);
  const mat = paintMat({ ghost: true, side: THREE.DoubleSide, glow: 0.06 }); mat.uniforms.uSolid.value = 0;
  const mesh = made(b => R.fill ? R.fill(b) : figure(b, R.k), null, mat), group = new THREE.Group(); group.add(mesh); mesh.scale.setScalar(R.h || 1);
  group.visible = false; scene.add(group);
  const fo = { id, mat, mesh, group, place: o.place || 'out', when: o.when || null, face: o.face || null, alt: o.alt || null, pin: o.solid == null ? null : o.solid,
    x: o.at[0], z: o.at[1], y: 0, home: [o.at[0], o.at[1]], ai: 0, want: 1, pres: 1, sec: 3, poseK: POSE[o.pose] ? o.pose : 'stand', lean: 0, drop: 0, seenT: 0, away: 0, talking: false, solidNow: 0, mv: null, me: null };
  const h = {
    id, group, get at() { return [fo.x, fo.z]; }, get y() { return fo.y; }, get seen() { return fo.seenT; }, get solid() { return fo.solidNow; }, get visible() { return group.visible; },
    get talking() { return fo.talking; }, set talking(v) { fo.talking = v; }, get place() { return fo.place; },
    appear(sec = 3) { fo.want = 1; fo.sec = Math.max(0.05, sec); fo.claim = true; return h; }, fade(sec = 4) { fo.want = 0; fo.sec = Math.max(0.05, sec); return h; },
    to(p, sec = 4) { fo.mv = { x0: fo.x, z0: fo.z, x1: p[0], z1: p[1], t: 0, sec: Math.max(0.05, sec) }; fo.home = [p[0], p[1]]; return h; },
    pose(p) { if (POSE[p]) fo.poseK = p; return h; }, hide() { fo.want = 0; fo.pres = 0; return h; },
    remove() { const i = LIST.indexOf(fo); if (i >= 0) LIST.splice(i, 1); scene.remove(group); mesh.geometry.dispose(); if (fo.me) fo.me.geometry.dispose(); }
  };
  fo.h = h; LIST.push(fo); return h;
}
/* the nearest of a founder's figures in this place (for a talk) */
export function founderNear(id, pl, x, z) { let best = null, bd = 1e9; for (const fo of LIST) { if (fo.id != id || fo.place != pl) continue; const d = Math.hypot(fo.x - x, fo.z - z); if (d < bd) { bd = d; best = fo.h; } } return best; }
/* for a breath, everyone I can see wears my own outline */
let faceT = 0;
export function faces(on) { faceT = on ? (RM ? 2.5 : 4.5) : 0; }
let chosen = null;
export function updateFounders(dt, t) {
  const f = S.f, many = !!f.sense_many; if (faceT > 0) faceT -= dt;
  /* who may be seen at all */
  const cand = [];
  for (const fo of LIST) {
    fo.pres = fo.want > fo.pres ? Math.min(fo.want, fo.pres + dt / fo.sec) : Math.max(fo.want, fo.pres - dt / fo.sec);
    fo.ok = fo.place == G.place && fo.pres > 0 && (!fo.when || fo.when(f)) && (fo.id != 'pim' || S.ch >= 8) && G.started;
    if (fo.ok) { fo.d = Math.hypot(fo.x - P.x, fo.z - P.z); cand.push(fo); }
  }
  if (!many) { const talk = cand.find(c => c.talking) || cand.find(c => c.claim); if (talk) { chosen = talk; talk.claim = false; } else if (!chosen || !chosen.ok) { chosen = null; for (const c of cand) if (c.pin == null && (!chosen || c.d < chosen.d)) chosen = c; } }
  for (const fo of LIST) {
    const u = fo.mat.uniforms.uSolid, fl = (PLACES[fo.place] || PLACES.out || { floor: () => 0 }).floor;
    if (fo.mv) { const m = fo.mv; m.t += dt; const k = clamp(m.t / m.sec, 0, 1), e = k * k * (3 - 2 * k); fo.x = lerp(m.x0, m.x1, e); fo.z = lerp(m.z0, m.z1, e); if (k >= 1) fo.mv = null; }
    fo.y = fl(fo.x, fo.z);
    let want = 0;
    if (fo.ok && (many || fo.pin != null || fo === chosen)) {
      const a = facing(fo.x, fo.y + 1.2, fo.z), look = sm(1.2, 0.5, a), near = sm(26, 12, fo.d);
      if (a < 0.5 && u.value > 0.3) fo.seenT += dt;
      const thin = !RM && look < 0.92 && Math.sin(t * 23 + fo.x) * Math.sin(t * 7.3) > 0.5 ? 0.5 : 1;
      want = fo.pin != null ? fo.pin : fo.talking ? 1 : (0.3 + 0.7 * look) * thin * (0.35 + 0.65 * near);
      want *= fo.pres;
      /* not looked at for three seconds: when I turn back they are somewhere else */
      if (fo.alt && !fo.talking && !fo.mv && fo.pin == null) { fo.away = a > 1.2 ? fo.away + dt : 0; if (fo.away > 3 && fo.d > 3) { fo.away = 0; const spots = [fo.home, ...fo.alt]; fo.ai = (fo.ai + 1) % spots.length; fo.x = spots[fo.ai][0]; fo.z = spots[fo.ai][1]; } }
    }
    u.value += (want - u.value) * Math.min(1, dt * (want < u.value ? 5 : 8)); fo.solidNow = u.value;
    const vis = u.value > 0.02; fo.group.visible = vis; if (!vis) continue;
    const ps = POSE[fo.poseK]; fo.drop += (ps[0] - fo.drop) * Math.min(1, dt * 3); fo.lean += (ps[1] - fo.lean) * Math.min(1, dt * 3);
    const work = fo.poseK == 'work' && !RM ? Math.sin(t * 1.9 + fo.x) * 0.09 : 0;
    fo.group.position.set(fo.x, fo.y + fo.drop + (RM ? 0 : Math.sin(t * 1.1 + fo.z) * 0.006), fo.z);
    const tx = fo.talking || !fo.face ? P.x : fo.face[0], tz = fo.talking || !fo.face ? P.z : fo.face[1];
    const ry = Math.atan2(tx - fo.x, tz - fo.z) * (fo.talking || fo.face ? 1 : 0.88) - (fo.talking || fo.face ? 0 : 0.12);
    fo.group.rotation.y += wrap(ry - fo.group.rotation.y) * Math.min(1, dt * 4); fo.mesh.rotation.x = fo.lean + work;
    /* my own outline, for a breath */
    const mine = faceT > 0;
    if (mine && !fo.me) { fo.me = made(meFill, null, fo.mat); fo.group.add(fo.me); }
    if (fo.me) fo.me.visible = mine; fo.mesh.visible = !mine;
  }
}
/* for the tests: who is here, how firm, and whether they can be seen */
export const founderList = () => LIST.map(fo => ({ id: fo.id, solid: +fo.solidNow.toFixed(3), visible: fo.group.visible, x: fo.x, z: fo.z, place: fo.place, seen: fo.seenT, pose: fo.poseK }));
