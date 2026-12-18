/* chapters: the eight region files, in order, and when each is fetched. Chapter one and the second visits load with
   the page. A later chapter's file is fetched when the one before it reaches its sleep step, or at boot for a save or
   a debug start (?ch=N). regions/built.js says which files exist, so nothing is asked for that is not there. */
import { BUILT } from '../regions/built.js';

export const FILES = [null, 'a_woods', 'b_stream', 'c_caves', 'd_terraces', 'e_gathering', 'f_meadow', 'g_shedding', 'h_end'];
export const TITLES = [null, 'The woods and the ridge', 'The stream', 'Caves and secret places', 'The terraces', 'The gathering place', 'The high meadow', 'Shedding', 'The last letting go'];
export const WORDS = [null, 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
const got = { 1: Promise.resolve(true) };
/* fetch chapter n's file (once). force: fetch it even if built.js does not list it (the debug start) */
export function loadChapter(n, force) {
  if (got[n]) return got[n];
  if (n < 1 || n > 8 || (!BUILT[FILES[n]] && !force)) return Promise.resolve(false);
  return got[n] = import('../regions/' + FILES[n] + '.js').then(() => true, e => { console.warn('chapter ' + n + ' did not load', e); return false; });
}
/* chapters 2..n, one after another, so their steps keep their order */
export async function loadUpTo(n, force) { for (let k = 2; k <= n; k++) await loadChapter(k, k == n && force); if (BUILT.visits) await import('../regions/visits.js').catch(() => {}); }
/* the last chapter finished, from the flags ch1..ch8 (1 if none) */
export function chapterOf(f) { let n = 1; for (let k = 1; k <= 8; k++) if (f['ch' + k]) n = k; return n; }
export const have = n => !!BUILT[FILES[n]];
