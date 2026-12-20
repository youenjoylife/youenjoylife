/* shed: the game lets go as I do (DESIGN.md, "the game lets go as I do"). One number that only grows. Each level takes
   one more thing of the interface away, quietly, with a fade and never a pop, and nothing on screen says so.
     0  everything: the compass, the hint that glows by itself on a puzzle, the need line, the ring's words, the loud mind
     1  the compass needle drifts, a little more as the chapter goes on                          (chapter 2)
     2  no compass: it fades out at the end of chapter 2 ("I know where the water is now.")      (from the end of chapter 2)
     3  hints on request only: a puzzle's hint no longer glows by itself (the need line tap, H)   (chapter 3)
   The level is read from the chapter and its flags (so a save, or a debug start ?ch=N, has the right one) and kept in
   the save as S.shed. A later chapter only sets it: a step or rule with `shed: n`, or api.shed(n). */
import { S, G } from './state.js';
import { RM, clamp } from './base.js';

export const SHED = { DRIFT: 1, NO_COMPASS: 2, ASK_HINTS: 3 };
/* the level the chapter and its flags imply, never less than what was already let go */
export function shedLevel() {
  const f = S.f, ch = S.ch || 1;
  return Math.max(S.shed || 0, ch >= 2 ? 1 : 0, f.ch2 ? 2 : 0, ch >= 3 ? 3 : 0);
}
export function shed(n) { if (n > (S.shed || 0)) S.shed = n; }
/* what the interface shows this moment: the compass (0..1) and how far its needle has wandered (0..1) */
export const SH = { compass: 1, drift: 0, wander: 0, autoHints: {} };
/* every frame: progress is how far through its chapter the current step is (0..1) */
export function shedTick(dt, progress) {
  const L = shedLevel(); if (L != S.shed) S.shed = L;
  SH.compass = L >= SHED.NO_COMPASS ? 0 : 1;
  const want = L >= SHED.NO_COMPASS ? 1 : L >= SHED.DRIFT ? clamp((progress - 0.12) / 0.8, 0, 1) : 0;
  SH.drift += (want - SH.drift) * Math.min(1, dt * 0.25);
  /* the needle wanders, slowly, a few degrees and then more; with reduced motion it only sits a little off true */
  const t = G.t;
  SH.wander = SH.drift * (RM ? 14 : 26 * Math.sin(t * 0.23) + 13 * Math.sin(t * 0.61 + 1.7) + 4 * Math.sin(t * 1.9));
}
/* a puzzle's hint may glow by itself only before chapter 3; the play tests count any that do */
export function autoHintAllowed() { return shedLevel() < SHED.ASK_HINTS; }
export function autoHintShown() { const c = S.ch || 1; SH.autoHints[c] = (SH.autoHints[c] || 0) + 1; }
