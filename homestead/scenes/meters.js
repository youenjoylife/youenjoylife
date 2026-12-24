/* meters: how I see, kept hidden (SCRIPT.md section 2). Four meters and the flags live in the save (S.f), so a saved walk
   carries them: trust and fear (t, 0 to 10, from 2), the feet (feet 'boots' or 'bare', sole and blis 0 to 3), shared and
   kept (sh, -5 to +5), open and closed to food (ta, 0 to 6). Every move is one step, never more. The band (fear, wary,
   open) is what the world reads: the colour, the sound, the lines, the hints, how near the animals and the echoes come.
   Nothing here is ever counted on screen. No DOM and no three.js, so a plain node test can load it. */
const RANGE = { t: [0, 10], sole: [0, 3], blis: [0, 3], sh: [-5, 5], ta: [0, 6] };
const START = { t: 2, sole: 0, blis: 0, sh: 0, ta: 0 };
let F = () => ({});
/* the engine hands over the flags of the walk in hand (they change object on a fresh start) */
export function attach(getFlags) { F = getFlags; init(); }
export function init() { const f = F(); if (!f.m) f.m = Object.assign({}, START); for (const k in START) if (f.m[k] == null) f.m[k] = START[k]; if (!f.feet) f.feet = 'boots'; return f.m; }
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
/* add d to meter k: one step at most, held to its range */
export function m(k, d) { const M = init(), r = RANGE[k]; if (!r || !d) return M[k]; M[k] = clamp(M[k] + clamp(Math.round(d), -1, 1), r[0], r[1]); seen(); return M[k]; }
/* an action's m: { t: 1, sh: -1 } */
export function apply(o) { if (!o) return; for (const k in o) m(k, o[k]); }
export const get = k => init()[k];
export function bandOf(t) { return t <= 3 ? 'fear' : t <= 6 ? 'wary' : 'open'; }
export const band = () => bandOf(get('t'));
/* once per chapter from 2 on, whatever I did: a step toward trust. The chapter in which I first see openly is kept */
export function drift(ch) { const f = F(); if (f['drift' + ch]) return false; f['drift' + ch] = 1; if (ch >= 2) m('t', 1); seen(ch); return true; }
function seen(ch) { const f = F(); if (band() == 'open' && !f.openAt) f.openAt = ch || f.ch || 1; }
/* the line for the band: the fear line, the open one, or the fear line struck and the open one written after it */
export function two(fear, open) { const b = band(); return b == 'fear' ? fear : b == 'open' ? open : `~~${fear}~~ ${open}`; }
/* the same, for three different lines */
export const three = (fear, wary, open) => ({ fear, wary, open })[band()];
/* how the feet carry me: the glide between places is this much longer */
export function feetK() { const f = F(); if (f.feet != 'bare') return 0.85; const s = get('sole'); return s <= 0 ? 1.25 : s == 1 ? 1.1 : 1.0; }
export function setFeet(bare) { const f = F(); f.feet = bare ? 'bare' : 'boots'; init(); }
/* for the echoes: edge (1: only at the very edge of the eye), hold (seconds they stay once looked at), near (how firm
   they come, and how close to the eye's middle), warm (how much their light leans to ember) */
export function presence() { const b = band(); return b == 'fear' ? { edge: 1, hold: 0, near: 0.75, warm: 0 } : b == 'open' ? { edge: 0.2, hold: 0.6, near: 1.2, warm: 0.6 } : { edge: 0.55, hold: 0.15, near: 1, warm: 0.2 }; }
/* how far off an animal keeps: twice as far in fear, half in the open */
export const animalK = () => ({ fear: 2, wary: 1, open: 0.5 })[band()];
/* the step-two hint, by the band */
export const hintNote = () => ({ fear: '{note:careful. look before I touch}', wary: null, open: '{note:it is not hiding. look again}' })[band()];
/* the debug address: ?t=8, ?feet=bare, ?sh=3, ?ta=4, ?sole=2, ?blis=1 */
export function fromAddress(qs) { const M = init(); for (const k in RANGE) if (qs.has(k)) M[k] = clamp(+qs.get(k) || 0, ...RANGE[k]); if (qs.has('feet')) setFeet(qs.get('feet') == 'bare'); }
export const snapshot = () => Object.assign({ band: band(), feet: F().feet, openAt: F().openAt || 0 }, init());
