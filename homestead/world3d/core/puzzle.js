/* puzzle: a step that several things can finish. solve names the ways, each a test of the flags; the first that is
   true sets <id>_<way>. No ring shows until I have been stuck a while; then one ring, on the nearest way. */
import { S } from './state.js';
import { P } from './player.js';

export const PUZ = {};                                   /* step id -> the step (filled as regions are taken in) */
export const ZT = {};                                    /* zone tests asked for so far: id -> { at, r } (the tests read this) */
/* which way finished a puzzle, or null */
export function solved(id) { const s = PUZ[id]; if (!s) return null; for (const w in s.solve) if (S.f[id + '_' + w]) return w; return null; }
export function checkSolve(s, api) {
  const done = solved(s.id); if (done) return done;
  for (const w in s.solve) if (s.solve[w](S.f, api)) { S.f[s.id + '_' + w] = 1; return w; }
  return null;
}
/* true while I stand within r of a spot */
export function zoneTest(id, at, r = 2) { ZT[id] = { at, r }; return Math.hypot(P.x - at[0], P.z - at[1]) < r; }
/* the thing to ring when I am stuck: of the things the hint names, the nearest that can be seen */
export function hintThing(s, THINGS, shown, P) {
  let best = null, bd = 1e9;
  for (const w in s.hint) { if (w == 'after') continue; const t = THINGS[s.hint[w]]; if (!t || !shown(t) || t.far) continue; const p = typeof t.p == 'function' ? t.p() : t.p, d = Math.hypot(p[0] - P.x, p[2] - P.z); if (d < bd) { bd = d; best = t; } }
  return best;
}
