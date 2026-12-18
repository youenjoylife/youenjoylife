/* body: rewilding, the only progression. Regions only set flags; this file turns them into what is seen and heard:
   bare feet, bare forearms, the marks work leaves on the hands, the coat and the pack put down, senses that come back
   one tier at a time, and a need line that loses its words. Nothing is counted on the screen. */
import { U } from './gfx.js';
import { S, G, save } from './state.js';
import { P, dress } from './player.js';
import { here } from './places.js';
import { handMarks } from './hands.js';

/* the tier of my senses, 0 to 6: sharp, water, dark, life, many, night */
export function sense() { const f = S.f; return f.sense_night ? 6 : f.sense_many ? 5 : f.sense_life ? 4 : f.sense_dark ? 3 : f.sense_water ? 2 : f.sharp ? 1 : 0; }
/* true once animals no longer bolt from me */
export const calm = () => !!S.f.quiet_step;
export function syncBody(f) {
  P.bare = !!(f.barefoot || f.bare_all); P.quiet = !!f.quiet_step;
  dress({ coat: !f.coat_off, pack: !f.pack_off });
  handMarks({ sleeves: !!f.sleeves || !!f.coat_off, cracked: !!f.hands_cracked, ash: !!f.hands_ash, soil: !!f.hands_soil, clay: !!f.hands_clay, wet: !!f.hands_wet });
}
/* the need line shortens as coat, pack and name are put down: first the pencilled reason goes, then "I need to", then all of it */
export function needWords(need, f) {
  if (f.name_off) return null;
  const n = (f.bare_all ? 1 : 0) + (f.pack_off ? 1 : 0);
  return [need[0], n >= 1 ? '' : need[1], n >= 2];
}
let wetAt = 0;
export function updateBody(dt, t) {
  const f = S.f, pl = here(), night = pl.outdoor ? (S.phase == 'night' ? 1 : S.phase == 'dusk' ? 0.4 : 0) : (pl.dark ? 1 : 0);
  const lift = night * (f.sense_night ? 1 : f.sense_dark ? 0.5 : 0);
  U.uLift.value += (lift - U.uLift.value) * Math.min(1, dt * 0.6);
  U.uDeep.value += ((f.sense_life ? 1 : 0) - U.uDeep.value) * Math.min(1, dt * 0.25);
  if (f.hands_wet) { if (!wetAt) wetAt = t; if (t - wetAt > 120) { delete f.hands_wet; wetAt = 0; syncBody(f); save(); } } else wetAt = 0;
}
