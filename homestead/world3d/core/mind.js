/* mind: the loud mind of the first days (STORY.md 19). Short thoughts of fear and concern that come when I am idle (no
   tap for a while, or sitting) and go quiet while my hands are busy. They are not the journal's words: a dimmer, smaller,
   unsteady line in the same place, one at a time, never over a line being written, never the same one twice in a row.
   A chapter hands mindTick() its own list: [{ s: 'words', when(f) }]. G.mind.n counts what has been thought. */
import { G } from './state.js';
import { P } from './player.js';
import { think, journalBusy } from '../ui/journal.js';

const M = G.mind = { n: 0, last: -1, at: -99, tap: 0, hush: 0, seen: {} };
const touched = () => { M.tap = G.t; };
addEventListener('pointerdown', touched, true); addEventListener('keydown', touched, true);
/* o.gap: the least time between two thoughts (on the world's clock); o.idle: how long without a tap before one comes;
   o.hush(f): true through a stretch the chapter keeps silent (no words at all: the world is doing the talking) */
export function mindTick(list, f, o = {}) {
  if (!G.started || G.ended) return;
  if (o.hush && o.hush(f)) { M.hush = G.t + 8; return; }
  if (journalBusy() || G.page || G.talk || G.vision || G.book || G.napping || G.lying) { M.hush = G.t + 4; return; }
  if (P.moving || (G.doing && !G.sitting)) { M.tap = Math.max(M.tap, G.t - 4); return; }          /* hands and feet busy: the mind waits */
  const idle = G.t - M.tap;
  if (G.t < M.at + (o.gap || 16) || G.t < M.hush || idle < (M.n == 0 ? 3 : G.sitting ? 5 : o.idle || 11)) return;   /* the first thought comes early: the mind is loudest on waking */
  let ok = list.map((m, i) => i).filter(i => i != M.last && (!list[i].when || list[i].when(f)));
  const fresh = ok.filter(i => !M.seen[i]); if (fresh.length) ok = fresh;
  if (!ok.length) return;
  const i = ok[Math.random() * ok.length | 0];
  if (think(list[i].s)) { M.n++; M.last = i; M.at = G.t; M.seen[i] = 1; }
}
