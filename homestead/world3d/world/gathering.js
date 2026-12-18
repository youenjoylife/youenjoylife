/* gathering: how whole the gathering place is. One flag a part (BUILD.md 2.9); the far landmark and the near build both
   read them here, so the place is the same from the ridge as from its own yard. The gate is there once chapter one is done. */
import { S } from '../core/state.js';

export const PARTS = ['gate', 'bench', 'store', 'rows', 'wall', 'roof', 'hearth', 'hides', 'herbs', 'whole'];
export const grow = {
  PARTS,
  has(part) { const f = S.f; return part == 'gate' ? !!(f.grow_gate || f.ch1) : !!(f['grow_' + part] || (part != 'whole' && f.grow_whole)); },
  count() { let n = 0; for (const p of PARTS) if (grow.has(p)) n++; return n; },
  key() { let k = ''; for (const p of PARTS) k += grow.has(p) ? '1' : '0'; return k; }
};
