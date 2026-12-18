/* clock: the day. Four phases (afternoon, dusk, night, first light) and a count of days. From chapter two the light
   outdoors comes from the phase and the zone I am standing in; chapter one keeps its own moods and only tells the
   clock what time it is. Night is never black. */
import { S, G } from './state.js';
import { P } from './player.js';
import { here } from './places.js';
import { setMood } from '../world/sky.js';
import { zoneAt, streamX } from '../world/map.js';
import { woodsAt } from '../world/land.js';

export const PHASES = ['afternoon', 'dusk', 'night', 'first'];
export const clock = {
  get phase() { return S.phase; }, get day() { return S.day; }, applied: '', secs: 8, force: false,
  /* say what time it is without touching the light (chapter one) */
  set(name) { if (PHASES.includes(name)) S.phase = name; },
  is(name) { return S.phase == name; }
};
/* move the day on: the light eases over sec seconds */
export function phase(name, sec = 30) { if (!PHASES.includes(name)) return; S.phase = name; clock.secs = sec; clock.force = true; }
const DAY = { b: 'slope', c: 'woods', d: 'terraces', e: 'yard', f: 'meadow' };
export function moodNow() {
  if (S.phase == 'night') return 'night'; if (S.phase == 'dusk') return 'dusk'; if (S.phase == 'first') return 'dawn';
  const z = zoneAt(P.x, P.z);
  if (z == 'b') return Math.abs(P.x - streamX(P.z)) < 26 ? 'stream' : 'slope';
  if (z && DAY[z]) return DAY[z];
  return woodsAt(P.x, P.z) > 0.5 ? 'woods' : P.x < -20 ? 'slope' : 'ridge';
}
export function updateClock() {
  if (S.ch < 2 || G.ended || !G.started || !here().outdoor || G.vision) return;
  const m = moodNow();
  if (m != clock.applied || clock.force) { setMood(m, clock.force ? clock.secs : clock.applied ? 9 : 0.01); clock.applied = m; clock.force = false; }
}
