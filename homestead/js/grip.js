/* ---------- The Grip ----------
   Your verb bar is your mind. Each doing verb (take, use, open, make, close, and the clock)
   has a grip. When the land teaches you that you don't need it (config.grip[].loosen), the verb
   turns ghost: drawn as an outline, still usable. After the next puzzle you solve (or three
   actions) it is gone. Being verbs grow in the gaps (config.verbsGrow). Look becomes See, and
   is gone only in the last Act. Gone is for good, unless content restores it with {"grip": verb}.
   Content interface: README "The Grip".
   r9: a grip with `earn` loosens through acts of letting go the player chooses, and grasping
   tightens it again (gripOf, lgPoints below). */
const DOING = ['take', 'use', 'open', 'make', 'close'];
const GLYPH = { hand: '✋', circle: '◯', eye: '👁', palm: '🖐', ring: '⊙', fist: '✊', bare: '◌' };
function gripList() { return cfg().grip || []; }
function gripState(v) { const g = G.S && G.S.grip; return (g && g[v]) || 'held'; }
// doing verbs still in your hands: unlocked, and not gone
function doingLeft() { return typeof verbsNow === 'function' ? verbsNow().filter((v) => DOING.includes(v.id)).map((v) => v.id) : []; }
function doingHeld() { return doingLeft().filter((v) => gripState(v) === 'held'); }
function gripSet(v, st) {
  const S = G.S; S.grip = S.grip || {}; S.gripAt = S.gripAt || {};
  S.grip[v] = st; S.gripAt[v] = { steps: S.counts.steps || 0, solved: S.counts.solved || 0 };
}
const GHOST_USE = ['Your hand remembers how.', 'You reach for it out of habit. It still works.', 'Old habit. It still works, lightly.'];
// called when the player uses a verb: a ghost verb still works, with a soft line
function gripUse(v) {
  if (!G.S || gripState(v) !== 'ghost' || v === 'look') return;
  const S = G.S; S.counts.ghostUse = (S.counts.ghostUse || 0) + 1;
  if (S.counts.ghostUse % 3 === 1) say(`<span class="dim ghostuse">${GHOST_USE[Math.floor(S.counts.ghostUse / 3) % GHOST_USE.length]}</span>`);
}
// effect {"tighten": verb}: forcing grips a ghost verb again, and the color steps back this turn
function gripTighten(v) {
  if (!G.S) return;
  G.ui.colorRecede = (G.ui.colorRecede || 0) + 1;
  if (gripState(v) === 'ghost') { gripSet(v, 'held'); (G.S.gripTight = G.S.gripTight || {})[v] = G.S.counts.steps || 0; }
}
// effect {"grip": verb}: the verb comes back to your hands
function gripRestore(v) { if (G.S) { gripSet(v, 'held'); (G.S.gripKept = G.S.gripKept || {})[v] = true; } } // kept: it won't loosen again on its own
/* r9: letting go is earned by how you play, not by a clock. A grip with `earn: [ghost, gone]`
   counts points: each of its `letgo` conditions that holds, plus each distinct {"letgo": verb} act
   (keyed, once each), minus the times you grasped ({"grasp": verb}, at most 3). Grasping while the
   verb is a ghost can grip it again. `fallback` (late in the year) only cleans up; nothing waits on it. */
function gripOf(v) { return gripList().find((g) => g.verb === v) || null; }
function lgPoints(v) {
  const g = gripOf(v); const S = G.S; if (!g || !S) return 0;
  const keys = Object.keys(((S.lg || {})[v]) || {}).length;
  return (g.letgo || []).filter((c) => test(c)).length + keys - Math.min(3, (S.counts || {})['gr_' + v] || 0);
}
function gripLetgo(v, key) {
  const S = G.S; if (!S) return;
  const lg = (S.lg = S.lg || {}); const m = (lg[v] = lg[v] || {});
  m[key || ('n' + Object.keys(m).length)] = S.counts.steps || 0;
}
function gripGrasp(v) {
  const S = G.S; if (!S) return;
  S.counts['gr_' + v] = (S.counts['gr_' + v] || 0) + 1;
  G.ui.colorRecede = (G.ui.colorRecede || 0) + 1;
  const g = gripOf(v);
  if (g && g.earn && gripState(v) === 'ghost' && lgPoints(v) < g.earn[0] && !(g.fallback && test(g.fallback))) {
    gripSet(v, 'held'); gripFx(v, 'loosen');
    say(`<span class="newverb grip tighten">${fill(g.tightenText || `${v.toUpperCase()} darkens on your list again. Your hand closed before you decided to.`)}</span>`);
  }
}
// a ghost verb crumbles: its heir glows, and its work passes on
/* r13 flow: each loss is its own moment. A verb leaves at most once a day and ten steps after the last one went,
   with its own small scene first (config.grip[].ritualText); the rest wait, faint, for the next real letting go. */
function lossOk(v, ritual) {
  const S = G.S, m = S && S.gripLoss; if (v === 'look' || v === 'clock') return true; // the clock isn't a way of doing; it goes with the vigil
  // config.lossReserve: a place where a loss is kept for its own ritual (the low door takes Take): nothing else goes there first
  if (!ritual && (cfg().lossReserve || []).some((r) => r.room === S.room && test(r.if))) return false;
  if (!m) return true;
  if (G.lossStep) return false;
  return Math.floor(S.tick || 0) > m.day && (S.counts.steps || 0) - m.step >= 10;
}
function lossMark(v) { const S = G.S; if (v === 'look' || v === 'clock') return; G.lossStep = true; S.gripLoss = { day: Math.floor(S.tick || 0), step: S.counts.steps || 0, v }; (S.lossLog = S.lossLog || []).push(S.gripLoss); }
function gripGoNow(g) {
  const v = g.verb;
  if (g.ritualText) say(`<span class="ritual">${fill(g.ritualText)}</span>`);
  lossMark(v);
  gripSet(v, 'gone'); gripFx(v, 'crumble');
  const heir = g.heir && verbsNow().some((x) => x.id === g.heir) ? g.heir : null;
  if (heir) G.ui.verbFlash = heir;
  if (G.ui.verb === v) G.ui.verb = heir || 'look';
  if (v === 'look' && G.ui.verb === 'look') G.ui.verb = 'stay';
  say(`<span class="newverb grip gone">${fill(g.goneText || (v === 'clock' ? 'The days stop needing to be counted.' : `${cap1(v)} is gone from your hands. You don't miss it.`))}</span>`);
  // r10: the heir named is the one really carrying it: once it has gone too, Ask carries the verb
  if (g.heirText && (heir || !g.heir)) say(`<span class="newverb grip heir">${fill(g.heirText)}</span>`);
  else if (g.heirText) say(`<span class="newverb grip heir">Your hands still know the work. Ask, and it gets done. (Ask carries ${cap1(v)} now.)</span>`);
}
// effect {"gripGo": verb}: a verb you have already loosened lets go now (the low door finishes it)
function gripGo(v) { const g = gripOf(v); if (g && G.S && gripState(v) === 'ghost' && lossOk(v, true)) gripGoNow(g); } // r13: not on the heels of another loss; it waits, faint, for its own day
function gripLoosenNow(g) {
  const v = g.verb;
  gripSet(v, 'ghost'); gripFx(v, 'loosen');
  say(`<span class="newverb grip">${fill(g.ghostText || (v === 'look' ? 'You stop looking at things and start seeing them.' : v === 'clock' ? 'You stop counting the days.' : `You reach for ${cap1(v)} less than you used to.`))}</span>`);
  if (v === 'take' && !G.S.flags.takeFadeTold) { G.S.flags.takeFadeTold = true; say('<span class="crayon">YOU DONT NEED THAT ONE ANYMORE.</span>'); }
  // r10: you see it coming. A faint verb still works, every time; it only leaves on a real act of letting go
  if (v === 'look') say('<span class="dim ghostwarn">(See does everything Look did, and it stays with you.)</span>');
  else say(`<span class="dim ghostwarn">(${v === 'clock' ? 'The clock' : cap1(v)} still works while it's faint. The next time you truly let something go, it will leave your hands.)</span>`);
}
function gripTick() {
  const S = G.S; if (!S || !S.started) return;
  S.grip = S.grip || {}; S.gripAt = S.gripAt || {};
  const now = S.counts.steps || 0;
  // r10: See never leaves (it is what Look became); a save where it had gone gets it back
  if (S.grip.look === 'gone') S.grip.look = 'ghost';
  S.lgLast = S.lgLast || {};
  for (const g of gripList()) {
    const v = g.verb, st = gripState(v), at = S.gripAt[v] || { steps: 0, solved: 0 };
    const tight = (S.gripTight || {})[v];
    if (g.earn) { // r9: earned, not timed
      if ((S.gripKept || {})[v]) continue;
      const pts = lgPoints(v), fb = !!(g.fallback && test(g.fallback));
      const last = S.lgLast[v]; S.lgLast[v] = pts;
      const gained = last !== undefined && pts > last; // a letting go that happened on this very step
      // `fallbackLoose` / `fallback`: a late, gentle loosening so a door on the main thread never locks (ghost only)
      if (st === 'held' && !G.loosenStep && (pts >= g.earn[0] || fb || (g.fallbackLoose && test(g.fallbackLoose)))) { G.loosenStep = true; gripLoosenNow(g); }
      // r10: gone only on a step where you really let something go, never on a stray action afterwards
      else if (st === 'ghost' && pts >= g.earn[1] && (gained || G.letgoStep) && now > at.steps && lossOk(v)) gripGoNow(g);
      continue;
    }
    if (st === 'held' && !(S.gripKept || {})[v] && test(g.loosen) && (tight === undefined || now - tight >= 5) && (v === 'look' || !G.loosenStep)) {
      if (v !== 'look') G.loosenStep = true;
      gripLoosenNow(g);
    } else if (st === 'ghost' && v !== 'look' && G.letgoStep && now - at.steps >= 3 && lossOk(v)) {
      gripGoNow(g); // r10: a faint verb leaves on an act of letting go, not on a count of steps
    }
  }
  G.loosenStep = false; G.lossStep = false;
  hiddenToTick(); patternTick(); loopTick();
}
/* r9: Ask, carrying Take, never reads as taking: "You take the crock" becomes "You ask, and are given the crock". */
function askWords(t) {
  return String(t).replace(/\bYou take down\b/g, 'You ask, and lift down').replace(/\bYou take\b/g, 'You ask, and are given')
    .replace(/\byou take\b/g, 'you are given').replace(/\bYou pocket\b/g, 'You ask, and pocket').replace(/\bYou grab\b/g, 'You ask');
}
/* r9: the loop made mechanical. A reply you write in the margin of one of Yoshua's pages
   (effect {"reply": [page, option]}) shows on the page before it, in the family's hand, once the
   season has turned. config.replies[page] = {on: earlier page, options: [{text, past}]}. */
function replyVisible(page) {
  const r = ((G.S && G.S.replies) || {})[page];
  if (!r) return false;
  // r14: an answer comes the next morning (a day let go), or with the season, whichever is first
  if (r.day !== undefined && Math.floor(G.S.tick || 0) > r.day) return true;
  return !!(typeof phaseIndex === 'function' && phaseIndex() > r.ph);
}
/* r14: what you wrote, said back. {yours} is the last line you put in a margin (your own words, or the line you
   chose), {yoursFirst} the first. Your own words are always escaped. */
function yourLines() {
  const S = G.S; const R = cfg().replies || {}; const out = [];
  Object.keys((S && S.replies) || {}).forEach((page) => {
    const r = S.replies[page]; const c = R[page] || {};
    if (r.own) out.push(ownEsc(r.own));
    else if (r.i >= 0 && (c.options || [])[r.i]) out.push(String(c.options[r.i].text).replace(/^"|"$/g, ''));
  });
  return out;
}
/* r11: your own words in the margin. Plain text only, at most 140 characters, kept in the save and
   always escaped on the way out (braces too, so no {token} in it is ever filled). */
const OWN_MAX = 140;
function ownClean(t) { return String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, OWN_MAX); }
function ownEsc(t) { return String(t).replace(/[&<>"'{}\\]/g, (c) => '&#' + c.charCodeAt(0) + ';'); }
function ownLast() { const L = (G.S && G.S.ownLines) || []; return L.length ? L[L.length - 1].text : ''; }
// his answer, without the old "(under your line)" stage directions: the layout says it now
function replyAnswer(past) {
  return String(past || '').replace(/^<b>You:<\/b>[^<]*<br>/, '')
    .replace(/\s*\((under your line(, rounder)?|under someone's line about the list|under a question in pencil|under a line in pencil|in blue crayon|in crayon)\)\s*/g, ' ');
}
function replyHand(ans) { return /^<b>Amiya:/.test(ans) ? 'in blue crayon' : /^<b>Aja:/.test(ans) ? "in Aja's rounder hand" : 'in his hand'; }
function replyHtml(page) {
  const r = ((G.S && G.S.replies) || {})[page]; const c = ((cfg().replies || {})[page]) || null;
  if (!r || !c || !replyVisible(page)) return '';
  const o = r.i >= 0 ? (c.options || [])[r.i] : null;
  const past = o ? o.past : c.typed; if (!past) return '';
  const ans = replyAnswer(past);
  // r11: your own line first, on its own line (typed text escaped), then the answer under it
  const mine = (o ? `<span class="myline"><b>You:</b> <span class="pencil">${String(o.text).replace(/^"|"$/g, '')}</span></span>` : '') +
    (r.own ? `${o ? '<br>' : ''}<span class="myline">${o ? '' : '<b>You:</b> '}<span class="pencil">“${ownEsc(r.own)}”</span> <small class="dim">(in pencil, in your hand)</small></span>` : '');
  // r15: later in the year, a second line comes under the answer (config.replyLater[page]: text), once it has arrived
  const lt = (cfg().replyLater || {})[page], later = lt && G.S.flags['r15_later_' + page] ? `<br><span class="dim under">Lower down, later, ${replyHand(lt)}:</span><br>${fill(lt)}` : '';
  return `<span class="pastreply">\n${mine}<br><span class="dim under">Under your line, ${replyHand(ans)}:</span><br>${ans}${later}</span>`;
}
function writeReply(page, i, own) {
  const S = G.S; S.replies = S.replies || {};
  if (S.replies[page]) return;
  const t = ownClean(own);
  S.replies[page] = { i, ph: typeof phaseIndex === 'function' ? phaseIndex() : 0, day: Math.floor(S.tick || 0) };
  if (t) { S.replies[page].own = t; (S.ownLines = S.ownLines || []).push({ page, text: t }); S.flags.r11_ownLine = true; }
  S.flags['wrote_' + page] = true; S.flags.r9_wrote = true;
  S.counts.r9_replies = (S.counts.r9_replies || 0) + 1;
}
function loopTick() {
  const S = G.S; const R = cfg().replies || {};
  S.replyTold = S.replyTold || {};
  // r14: the first page that wants an answer comes with a pencil, and says so, in the step you find it
  if (!S.flags.r14_invited && !S.flags.r9_wrote) {
    const pg = S.skills.slice().reverse().find((id) => replyWaiting(id));
    if (pg) {
      S.flags.r14_invited = true;
      say(`<span class="skill page" data-skill="${pg}">✎ Tucked into the fold of the page, a stub of pencil on a bit of string. Under the last line there's room, as if somebody had left it for an answer. <span class="dim">(Tap here, or the page in your Notebook, to write back.)</span></span>`);
    }
  }
  // r15: answers answered again, later in the year: one a day, from Early Fall, on a page whose first answer you've had (config.replyLater)
  const LT = cfg().replyLater || {}, day = Math.floor(S.tick || 0);
  if (typeof phaseIndex === 'function' && phaseIndex() >= (cfg().replyLaterFrom ?? 4) && S.replyLaterDay !== day) {
    const pg = Object.keys(S.replies || {}).find((page) => LT[page] && S.replyTold[page] && !S.flags['r15_later_' + page] && S.replies[page].ph < phaseIndex() && (R[page] || {}).on && S.skills.includes(R[page].on));
    if (pg) { S.flags['r15_later_' + pg] = true; S.replyLaterDay = day; const on = R[pg].on; if (S.nbRead) delete S.nbRead[on];
      say(`<span class="skill page" data-skill="${on}">✎ ${fill(cfg().replyLaterText || 'A page you wrote on in the spring has another line under the answer now, lower down, as if somebody came back to it.')}</span>`); }
  }
  Object.keys(S.replies || {}).forEach((page) => {
    if (S.replyTold[page] || !replyVisible(page)) return;
    S.replyTold[page] = true; S.flags['shown_' + page] = true;
    const c = R[page]; const on = c && c.on;
    if (!on) return;
    if (S.skills.includes(on)) {
      if (S.nbRead) delete S.nbRead[on];
      // r14: each answer arrives in its own way (config.replyBack[page]); the old line is the fallback
      const back = (cfg().replyBack || {})[page];
      say(`<span class="skill page" data-skill="${on}">✎ ${back ? fill(back) : "An older page in Yoshua's journal has a line on it you don't remember writing. Not your handwriting. Your words."}</span>`);
    }
  });
}
// text tokens: {when flag,flag}...{/when}, {unless flag}...{/unless}, {reply:page}, {leftNote}
/* r12 arc: text slots. config.textSlots[name] = [{if, text, tag?}]. A line that is exactly "{slot:name}" in an
   ending's text becomes one paragraph per entry whose `if` holds (none: the line goes); "{slot:name}" inside any
   other text becomes those entries joined by a space. Other builders add their own tagged entries to a slot. */
function slotLines(name) { return ((cfg().textSlots || {})[name] || []).filter((x) => x && x.text && test(x.if)).map((x) => x.text); }
function expandSlots(lines) {
  const out = [];
  (lines || []).forEach((l) => { const m = /^\s*\{slot:(\w+)\}\s*$/.exec(String(l)); if (m) slotLines(m[1]).forEach((x) => out.push(x)); else out.push(l); });
  return out;
}
/* r12 arc: what you wrote and what you let go, said back to you. Your own lines are always escaped. */
const VERB_WORD = { take: 'TAKE', use: 'USE', open: 'OPEN', make: 'MAKE', close: 'CLOSE', look: 'LOOK' };
function goneWords() {
  const g = (G.S && G.S.grip) || {}; const w = Object.keys(VERB_WORD).filter((v) => g[v] === 'gone' || (g[v] === 'ghost' && v !== 'look')).map((v) => VERB_WORD[v]);
  return w.length < 2 ? (w[0] || '') : w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1];
}
function ownAll(n = 3) {
  const L = ((G.S && G.S.ownLines) || []).map((x) => x.text).filter(Boolean); const seen = {};
  const pick = L.filter((x) => (seen[x] ? false : (seen[x] = true))).slice(-n);
  return pick.map((x) => `<span class="pencil">“${ownEsc(x)}”</span>`).join(' ');
}
function loopWords(t) {
  if (!G.S || String(t).indexOf('{') < 0) return t;
  return String(t)
    .replace(/\{slot:(\w+)\}/g, (m, n) => slotLines(n).join(' '))
    .replace(/\{own\}/g, () => ownEsc(ownLast()))
    .replace(/\{ownAll\}/g, () => ownAll())
    .replace(/\{yours\}/g, () => { const L = yourLines(); return L.length ? L[L.length - 1] : ''; })
    .replace(/\{yoursFirst\}/g, () => yourLines()[0] || '')
    .replace(/\{goneWords\}/g, () => goneWords())
    .replace(/\{when ([\w,]+)\}([\s\S]*?)\{\/when\}/g, (m, f, x) => (f.split(',').every((k) => G.S.flags[k]) ? x : ''))
    .replace(/\{unless ([\w,]+)\}([\s\S]*?)\{\/unless\}/g, (m, f, x) => (f.split(',').some((k) => G.S.flags[k]) ? '' : x))
    .replace(/\{reply:(\w+)\}/g, (m, p) => replyHtml(p))
    .replace(/\{leftNote\}/g, () => { if (G.S.leftNote === 'own') return ownEsc(G.S.leftNoteText || ownLast()); const n = (cfg().leaveNotes || [])[G.S.leftNote]; return n ? n.text : ''; });
}
/* Visible letting go: a verb that loosens shivers into an outline on the bar; a verb that goes
   crumbles there for a moment before it leaves, and the verb that carries its work now glows.
   Sound cues: 'loosen', 'crumble', 'grow' (played as named cues when audio.js has them, else as
   the nearest built-in sound). */
const GRIP_SFX_FALLBACK = { loosen: 'tick', crumble: 'crumble', grow: 'bloom' };
function gripSfx(kind) {
  if (typeof sfx !== 'function') return;
  try { sfx(typeof CUES === 'object' && CUES && CUES[kind] ? kind : (GRIP_SFX_FALLBACK[kind] || kind)); } catch (e) { /* sound off */ }
}
function gripFx(v, kind) {
  const ms = kind === 'crumble' ? 2600 : 1800;
  G.ui.gripFx = { v, kind, until: Date.now() + ms };
  gripSfx(kind);
  if (typeof render === 'function') setTimeout(() => { if (G.ui.gripFx && Date.now() >= G.ui.gripFx.until) { G.ui.gripFx = null; render(); } }, ms + 60);
}
// the bar's extra classes for a verb that is loosening right now, and the crumbling ghost of one just gone
function gripFxClass(id) { const f = G.ui.gripFx; return f && f.v === id && f.kind === 'loosen' && Date.now() < f.until ? ' loosening' : ''; }
function gripFxCrumble() {
  const f = G.ui.gripFx; if (!f || f.kind !== 'crumble' || Date.now() >= f.until) return '';
  const v = (cfg().verbs || []).find((x) => x.id === f.v); if (!v) return '';
  return `<button class="verb crumble" disabled aria-hidden="true">${[...v.label].map((ch, i) => `<span style="--i:${i}">${esc(ch)}</span>`).join('')}</button>`;
}
/* Verbs that live inside another one (config.verbMerge, e.g. speak -> ask, eat -> use, close -> open)
   never take a place on the bar; the host carries their rules. A verb that has let go hands its work
   to its heir (config.grip[].heir): Ask carries Take, Use carries Make. */
function mergedInto(v) { return (cfg().verbMerge || {})[v] || null; }
function carriedBy(verb) {
  const out = [];
  Object.entries(cfg().verbMerge || {}).forEach(([m, host]) => { if (host === verb && m !== 'close') out.push(m); });
  gripList().forEach((g) => { if (g.heir === verb && G.S && gripState(g.verb) === 'gone') out.push(g.verb); });
  // r9 depth: a doing verb whose heir has gone too (Make, once Use has gone; Use itself) is carried by Ask, so no puzzle is left unsolvable
  if (verb === 'ask' && G.S) gripList().forEach((g) => { if (DOING.includes(g.verb) && gripState(g.verb) === 'gone' && g.heir !== 'ask' && (!g.heir || gripState(g.heir) === 'gone') && !out.includes(g.verb)) out.push(g.verb); });
  return out;
}
// the first rule in a list that would fire now (no item in hand)
function firstRule(rules) {
  if (!rules) return null;
  const list = (typeof rules === 'string' ? [{ text: rules }] : arr(rules)).map((r) => (typeof r === 'string' ? { text: r } : r));
  return list.find((r) => !r.with && test(r.if)) || null;
}
const ALREADY = /\b(already|it's open|it's shut)\b/i;
// Open toggles: on something already open, it closes (Close lives inside Open now)
function openToggles(acts) {
  if (!acts.close || !mergedInto('close')) return false;
  const o = firstRule(acts.open), c = firstRule(acts.close);
  if (!c || ALREADY.test(c.text || '')) return false;
  return !o || (ALREADY.test(o.text || '') && !(o.do && arr(o.do).length));
}
// a verb's own rules, then the ones it carries; true if anything fired
function fireCarried(verb, acts) {
  const ms = carriedBy(verb).filter((m) => acts[m] && firstRule(acts[m]));
  const does = (m) => { const r = m === 'open' && openToggles(acts) ? firstRule(acts.close) : firstRule(acts[m]); return !!(r && r.do && arr(r.do).length); };
  // something that changes the world first (a gift, a door), then a plain answer
  // (a verb that let go comes before one merged in: Ask on the fogged lantern opens it, it doesn't just breathe on it)
  const gripped = (m) => gripList().some((g) => g.verb === m && g.heir === verb);
  const order = ms.filter((m) => does(m) && gripped(m)).concat(ms.filter((m) => does(m) && !gripped(m)), ms.filter((m) => !does(m)));
  for (const m of order) {
    const lead = (cfg().heirLead || {})['from_' + m];
    const r = firstRule(acts[m]); const gives = r && JSON.stringify(r.do || []).includes('"give"');
    if (lead && gripState(m) === 'gone' && (m !== 'take' || gives) && !(m === 'open' && openToggles(acts)) && does(m) && (G.S.counts['heir_' + m] = (G.S.counts['heir_' + m] || 0) + 1) <= 3) say(`<span class="dim">${fill(lead)}</span>`);
    if (m === 'open' && openToggles(acts) && fire(acts.close)) return true;
    const n0 = G.out.length;
    if (fire(acts[m])) { if (m === 'take' && verb === 'ask') for (let i = n0; i < G.out.length; i++) G.out[i] = askWords(G.out[i]); return true; }
  }
  return false;
}
// instructions in the world name the verb that carries the work now
function gripWords(t) {
  if (!G.S || !G.S.grip || t.indexOf('<') === 0 && t.indexOf('newverb') > 0) return t;
  const g = G.S.grip;
  if (g.make === 'gone') t = t.replace(/\bUse Make\b/g, 'Use, empty-handed,').replace(/\bTry Make\b/g, 'Try Use, empty-handed');
  if (g.take === 'gone') t = t.replace(/\bTake it first\./g, 'Ask for it first.').replace(/\bTry Take\./g, 'Try Ask.').replace(/\bTake it\.(?= That's how they know)/g, 'Ask, and it comes to you.').replace(/\bYour hands will do\. Take it\./g, 'Your hands will do. Ask for it.').replace(/\bchoose Take and tap it in your pack twice\b/g, 'choose Use and tap it in your pack twice');
  if (g.open === 'gone') t = t.replace(/\(Open it\)/g, '(Ask it)');
  // r14: once Use has gone, an instruction never says "use X on Y": you hold the thing out and Ask
  if (g.use === 'gone') t = t.replace(/\b([Uu])se (the|your) ([a-z][a-z -]*?) on (the |your )?([a-z][a-z ]*?)(?=[.,;:!?)]|$)/g, (m, u, a1, x, a2, y) => (u === 'U' ? 'Hold ' : 'hold ') + a1 + ' ' + x + ' out with Ask, then Ask ' + (a2 || 'the ') + y)
    .replace(/\(Use it on itself, or Open it, to tip it out\.\)/g, '(Release it to tip it out.)').replace(/\buse it on itself\b/g, 'release it');
  return t;
}
// hotspots that only exist once a verb has let go
function hiddenOk(h) { return !h.hiddenTo || gripState(h.hiddenTo) === 'gone'; }
function hiddenToTick() {
  const S = G.S, r = room(); if (!r || r.micro) return;
  const seen = (S.hidSeen = S.hidSeen || {});
  const fresh = (r.hotspots || []).filter((h) => h.hiddenTo && hiddenOk(h) && test(h.if) && earlyOk(r.early, h.id, r) && !seen[r.id + ':' + h.id]); // r13: never point at a thing the place isn't showing yet
  if (!fresh.length) return;
  const vis = hotspots(r).filter((h) => h.id !== PILE_ID && !fresh.includes(h));
  fresh.forEach((h) => { seen[r.id + ':' + h.id] = true; });
  const h = fresh[0]; const w = typeof whereIs === 'function' ? whereIs(h, vis, r) : '';
  say(`<span class="notice hidden-to">Now that you aren't reaching for anything, you notice ${ref(h.name)}${w ? ', ' + w.replace(/,$/, '').replace(/^./, (c) => c.toLowerCase()) : ''}.</span>`);
  G.ui.noticed = fresh.map((x) => x.id);
  const fr = (S.fresh = S.fresh || {}); fr[r.id] = (fr[r.id] || []).concat(fresh.map((x) => x.id));
}
// the Patterns page: each pattern you live out gets stamped, with its glyph
function patternTick() {
  const S = G.S; S.pat = S.pat || {};
  for (const p of cfg().patterns || []) {
    if (S.pat[p.id] !== undefined || !test(p.when)) continue;
    S.pat[p.id] = S.counts.steps || 0; S.patLast = p.id;
    say(`<span class="pattern">${GLYPH[p.glyph] || '◯'} <b>${fill(p.title)}</b> <span class="dim">(Patterns, in your Notebook)</span></span>`);
  }
}
function patternNewest() { const S = G.S; const p = S && S.patLast && (cfg().patterns || []).find((x) => x.id === S.patLast); return p || null; }
function patternLine() { const p = patternNewest(); return p ? `${GLYPH[p.glyph] || '◯'} ${fill(p.title)}` : ''; }
// from Act 3 the patterns guide you, not the Next line
function patternsLead() { return !!(G.S && (G.S.act || 1) >= 3 && (cfg().patterns || []).length); }
function patternsHtml() {
  const S = G.S; const got = (cfg().patterns || []).filter((p) => (S.pat || {})[p.id] !== undefined).sort((a, b) => S.pat[a.id] - S.pat[b.id]);
  const by = {}; got.forEach((p) => { by[p.glyph] = (by[p.glyph] || 0) + 1; });
  return `<div class="eyebrow">What keeps happening</div><h3>Patterns</h3>
    <p class="dim">Each time the land answers the same way, it leaves its mark here.</p>
    ${got.length ? `<p class="glyphs">${Object.entries(by).map(([g, n]) => `<span title="${esc(g)}">${GLYPH[g] || '◯'}${n > 1 ? `<small>×${n}</small>` : ''}</span>`).join(' ')}</p><ul class="patterns">${got.map((p) => `<li><b>${GLYPH[p.glyph] || '◯'}</b> ${fill(p.title)}</li>`).join('')}</ul>` : '<p>Nothing yet. Keep watching.</p>'}` + glyphKeyHtml();
}
/* r11: the marks. Each way of being has a mark (config.glyphKey: verb, glyph, name, when?, heir?). A mark
   comes clear on the Patterns page once the verb is yours (and its `when`, if any): the key is learned,
   one mark at a time, as the verbs are. config.glyphSigns: the inscriptions you've found in the world
   ({text, when, done?, sentence?}); the bare hollows show the sentence you wrote in them. */
function glyphKnown(k) { const S = G.S; return !!(S && (S.verbsKnown || {})[k.verb] && (!k.when || test(k.when))); }
function grammarSentence() {
  const S = G.S; if (!S) return ''; const key = cfg().glyphKey || []; const out = [];
  for (let i = 1; i <= 5; i++) { const k = key.find((x) => S.flags['r11_p' + i + '_' + x.verb]); if (k) out.push(`${GLYPH[k.glyph] || '◯'} ${cap1(k.verb)}`); }
  if (S.flags.r11_bareDone) out.push(`${GLYPH.bare} Be`);
  return out.join(', ');
}
function glyphKeyHtml() {
  const key = cfg().glyphKey || []; if (!key.length || !G.S) return '';
  const known = key.filter(glyphKnown); const left = key.length - known.length;
  const li = known.map((k) => { const gone = typeof gripState === 'function' && gripState(k.verb) === 'gone'; const heir = k.heir && key.find((x) => x.verb === k.heir);
    return `<li><b class="glyphmark">${GLYPH[k.glyph] || '◯'}</b> ${esc(cap1(k.verb))} <span class="dim">(${esc(k.name)}${gone && heir ? `. Gone from your hands: where you see it, ${esc(heir.name)} ${GLYPH[heir.glyph] || ''} carries it now` : ''})</span></li>`; }).join('');
  const signs = (cfg().glyphSigns || []).filter((g) => test(g.when));
  return `<div class="eyebrow">The marks</div><p class="dim">${fill(cfg().glyphKeyText || '')}</p>
    <ul class="patterns glyphkey">${li || '<li class="dim">None yet.</li>'}${left ? `<li class="dim">${'◦ '.repeat(left).trim()} <small>(${left} not yet clear to you)</small></li>` : ''}</ul>
    ${signs.length ? `<div class="eyebrow">Marks you've found</div><ul class="patterns glyphsigns">${signs.map((g) => `<li>${fill(g.text)}${g.sentence && grammarSentence() ? ` <span class="pencil">Yours: ${grammarSentence()}</span>` : ''}${g.done && test(g.done) ? ' <span class="dim">✓</span>' : ''}</li>`).join('')}</ul>` : ''}`;
}
// how much pencil creeps in from the corners: more doing verbs held, more edge
function gripEdgeLevel() {
  if (!G.S || !gripList().length) return 0;
  const n = doingHeld().length;
  const lvl = n === 0 ? 0 : n <= 2 ? 1 : n === 3 ? 2 : 3;
  return Math.min(4, lvl + (G.ui.colorRecede || 0));
}
function gripRender() {
  const game = document.getElementById('game'); if (!game || !G.S) return;
  const lvl = gripEdgeLevel();
  [0, 1, 2, 3, 4].forEach((n) => game.classList.toggle('grip-' + n, lvl === n));
  game.classList.toggle('noclock', gripState('clock') === 'gone');
  game.classList.toggle('clockghost', gripState('clock') === 'ghost');
  G.ui.colorRecede = 0;
}
/* r10: write back in the journal. Every page with config.replies has a "You:" line in the Notebook:
   tap a reply (or leave the margin blank). It's kept in state (writeReply); next season it shows on
   the earlier page, in the family's hand. The writing desk opens the page that's waiting. */
function replyWaiting(page) { const S = G.S; return !!(S && (cfg().replies || {})[page] && S.skills.includes(page) && !S.flags['wrote_' + page]); }
function replyBoxHtml(page) {
  const S = G.S; const c = (cfg().replies || {})[page]; if (!S || !c) return '';
  const r = (S.replies || {})[page];
  if (r) {
    if (c.on === page && replyVisible(page)) return ''; // the answer under it is on this page now, with your line above it
    const o = r.i >= 0 ? (c.options || [])[r.i] : null;
    const a = o ? `<b>You:</b> <span class="pencil">${fill(String(o.text).replace(/^"|"$/g, ''))}</span>` : '';
    const b = r.own ? `${o ? '<br>' : '<b>You:</b> '}<span class="pencil">“${ownEsc(r.own)}”</span>` : '';
    return a || b ? `<p class="myreply">${a}${b} <small class="dim">(in pencil, in your hand)</small></p>` : '';
  }
  if (!replyWaiting(page)) return '';
  return `<div class="nb-reply"><p class="dim">${fill(cfg().replyPrompt || 'There is room under the last line. What do you say back?')}</p>` +
    `<label class="reply-own-l"><span class="dim">In your own words, in pencil (up to ${OWN_MAX} letters):</span><textarea class="reply-own" data-page="${page}" maxlength="${OWN_MAX}" rows="2" autocomplete="off"></textarea></label>` +
    `<p class="dim reply-or">Then a line to go with it, or only yours:</p><p><b>You:</b></p>` +
    `${(c.options || []).map((o, i) => `<button class="ghost reply-opt" data-reply="${page}|${i}">${fill(o.text)}</button>`).join(' ')} <button class="ghost reply-opt reply-mine" data-reply="${page}|-2">Write only my own words</button> <button class="ghost reply-opt dim" data-reply="${page}|-1">Leave the margin blank</button></div>`;
}
function nbReply(page, i, own) {
  if (!replyWaiting(page)) return;
  const t = ownClean(own);
  begin();
  if (i === -2 && !t) { say('<span class="dim">The line is still empty. Write something on it first, or tap one of the lines.</span>'); finish(); return; }
  if (i < 0 && i !== -2) { G.S.flags['wrote_' + page] = true; say('You leave it. Some pages are for reading.'); }
  else {
    writeReply(page, i, t); run([{ evo: 1 }]);
    // r14: each page takes your pencil in its own way (config.replyWritten[page]); a page with none gets one of a few plain lines, in turn
    const w = (cfg().replyWritten || {})[page];
    const n = (G.S.counts.r9_replies || 1) - 1;
    const W = ['Your handwriting looks strange next to his.', 'The pencil is blunt. You turn it to find a sharper edge and finish the line.', 'It sits under his words as if it had always been going to.', 'You blow the eraser crumbs off the page, though you erased nothing.', 'Your letters lean the way his do now. You notice, and leave them leaning.'];
    say(w ? fill(w) + (t ? ' <span class="dim">Your own words, in your own hand.</span>' : '') : (t ? 'You write it small, under the last line, in pencil, in your own words. ' : 'You write it small, under the last line, in pencil. ') + W[n % W.length]);
  }
  finish();
}
function writeBackOpen() {
  const S = G.S; const page = S.skills.slice().reverse().find((id) => replyWaiting(id));
  if (!page) { say('<span class="dim">Every page that wanted an answer has one, or a blank margin you chose. The pencil waits on its string.</span>'); return; }
  G.ui.overlay = { kind: 'notebook', open: page };
}
