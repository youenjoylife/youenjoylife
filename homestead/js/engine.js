/* Homestead Gate — engine.
   Everything the player sees and does is described in /content as JSON.
   This file only knows how to read rules, test conditions and apply effects. */

const G = {
  C: null,          // content (config, items, deaths, skills, rooms)
  S: null,          // live state (saved to localStorage)
  out: [],          // lines produced by the current action
  ui: { verb: 'look', sel: null, choice: null, overlay: null },
};

/* ---------------- content loading ---------------- */
async function loadContent() {
  if (window.__CONTENT) return window.__CONTENT;
  const get = (f) => fetch('content/' + f).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
  const index = await get('index.json');
  const C = {
    config: await get('config.json'),
    items: await get('items.json'),
    deaths: await get('deaths.json'),
    skills: await get('skills.json'),
    rooms: {},
  };
  for (const f of index.rooms) { const r = await get('rooms/' + f); C.rooms[r.id] = r; }
  return C;
}

/* ---------------- state ---------------- */
function newState() {
  const c = G.C.config;
  const meters = {};
  Object.entries(c.meters).forEach(([k, m]) => { meters[k] = m.start; });
  let cycle = 0;
  try { cycle = (JSON.parse(localStorage.getItem('homestead_cycle') || '{}').n) || 0; } catch (e) { /* storage blocked */ }
  const years = pastYears();
  cycle = Math.max(cycle, years.length);
  const past = years.length ? years[years.length - 1] : null;
  const flags = {}; // one year is the whole game: every playthrough is the first year
  return { room: c.start, inv: [], flags, counts: {}, marks: {}, meters, tick: 0, season: 0, friend: null, skills: [], seen: {}, log: [], ended: false, evo: 0, act: 1, cycle: 0, seed: Math.floor(Math.random() * 1e9), ripples: [], past: null };
}
const cfg = () => G.C.config;
/* ---------------- years ----------------
   When a year ends, what you did and believed is written down. Next year, it's waiting
   on the hill for you, in someone else's handwriting that turns out to be your own. */
function pastYears() { try { return JSON.parse(localStorage.getItem('homestead_years') || '[]'); } catch (e) { return []; } }
// how a store reads in words, against what winter needs (config.win.meters)
function storeWord(k) {
  const need = ((cfg().win || {}).meters || {})[k] || 5, v = (G.S.meters || {})[k] || 0;
  return v >= need ? 'enough for winter' : v >= need / 2 ? 'filling, not enough yet' : 'thin';
}
/* Late summer: the household counts what's put by, so the frost never comes as a surprise. */
function storesCheck() {
  const w = (cfg().win || {}).meters || {}, S = G.S;
  const short = Object.entries(w).filter(([k, need]) => (S.meters[k] || 0) < need).sort((a, b) => (S.meters[a[0]] - a[1]) - (S.meters[b[0]] - b[1]));
  const words = { food: 'The cellar shelves look thin for a long winter.', water: 'There isn\'t enough water put by. The cistern and the spring box, maybe.', warmth: 'The woodpile won\'t carry you to spring. Walls, wood, a winter fire.' };
  if (!short.length && S.flags.winterFireLaid) { say('{Friend} walks the place with you at dusk, counting quietly, and then just smiles. "We\'re going to make it."'); return; }
  const lines = short.map(([k]) => words[k]).filter(Boolean);
  if (!S.flags.winterFireLaid) lines.push('And there\'s no winter fire laid in the cookstove yet.');
  say(`<span class="warn">{Friend} stands in the cellar doorway at dusk, counting. "${lines.join(' ')}"</span> <span class="dim">(The frost will come when the house is ready for it.)</span>`);
}
function archiveYear(title, endingId) {
  if (!G.S || G.S.archived) return;
  G.S.archived = true;
  const years = pastYears();
  years.push({ n: years.length + 1, friend: G.S.friend, ending: title || '', endingId: endingId || '', ripples: (G.S.ripples || []).map((r) => ({ text: r.text, thread: r.thread, phase: r.phase })),
    beliefs: (G.S.beliefs || []).map((b) => ({ who: b.who, you: b.you, stance: b.stance })), being: typeof being === 'function' ? being() : '', date: new Date().toISOString().slice(0, 10) });
  try { localStorage.setItem('homestead_years', JSON.stringify(years.slice(-6))); } catch (e) { /* private mode */ }
}
/* "You left the apples" becomes "I left the apples": last year's ripples, in the first person */
function firstPerson(t) {
  const verb = /^(\w+ed|left|took|kept|let|fed|shot|put|drove|hunt|fished|stripped|lowered|dried|got|ran|sat|knew|found|gave|made|hit|cut|set|lost|sent)$/;
  return t.replace(/\b([Yy])ou (\w+)/g, (m, y, w) => (verb.test(w) ? 'I ' : (y === 'Y' ? 'Me ' : 'me ')) + w)
    .replace(/\byour\b/g, 'my').replace(/\bYour\b/g, 'My').replace(/\byou\b/g, 'me');
}
/* the moon, as it is tonight in the real sky: 0 new, 0.5 full */
function moonPhase(d = new Date()) {
  const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14);
  const p = ((d.getTime() - ref) / 86400000 / syn) % 1;
  return p < 0 ? p + 1 : p;
}
const phases = () => cfg().phases;
/* The season is where you are in the year's work, not a clock. Each season turns when what it
   asks of you is done (config.seasonGates), and the next season's work opens. */
function phaseIndex() {
  const S = G.S; if (!S) return 0;
  if (S.season === undefined) S.season = Math.min(phases().length - 1, Math.floor((S.tick || 0) / cfg().ticksPerPhase));
  return Math.min(phases().length - 1, S.season);
}
function phaseName() { return phases()[phaseIndex()]; }
function phaseIdx(name) { const i = phases().indexOf(name); if (i < 0) console.warn('Unknown phase', name); return i; }
function frostTick() { return (phases().length - 1) * cfg().ticksPerPhase; }

/* ---------------- inventory ---------------- */
function item(id) {
  const it = G.C.items.items[id]; if (!it) console.warn('Unknown item', id);
  // A mystery item goes by what it looks like until you learn what it does.
  if (it && it.mystery && G.S && !G.S.flags['known_' + id]) return Object.assign({}, it, { name: it.mystery.name, look: it.mystery.look, glyph: { shape: 'mystery', color: (it.glyph || {}).color }, mysteryUnknown: true });
  return it || { name: id, size: 1 };
}
function reveal(id) {
  const it = G.C.items.items[id]; if (!it || G.S.flags['known_' + id]) return;
  G.S.flags['known_' + id] = true;
  say(`<span class="found">✦ What it really is: ${it.name}.</span> ${it.mystery.reveal || ''}`);
  if (typeof sfx === 'function') sfx('skill');
}
/* ---------- discovery: places you haven't found yet stay off the map ---------- */
function exitKnown(e, r = room()) {
  const h = e.hidden; if (!h) return true;
  if (G.S.seen[e.to]) return true;
  if ((G.S.found || {})[r.id + '>' + e.to]) return true;
  return !!(h.if && test(h.if));
}
function knownExits(r = room()) { return exits(r).filter((e) => exitKnown(e, r)); }
function discover(hsId) {
  const r = room();
  (r.exits || []).forEach((e) => {
    if (!e.hidden || !(e.hidden.by || []).includes(hsId) || exitKnown(e, r) || !exits(r).includes(e)) return;
    G.S.found = G.S.found || {}; G.S.found[r.id + '>' + e.to] = true;
    say(`<span class="found">✦ New place: ${e.label}.</span> ${e.hidden.text || ''}`);
    if (typeof sfx === 'function') sfx('phase');
  });
}
function revealAllPlaces(rid) {
  const r = room(rid); let n = 0;
  exits(r).forEach((e) => { if (e.hidden && !exitKnown(e, r)) { G.S.found = G.S.found || {}; G.S.found[r.id + '>' + e.to] = true; n++; say(`<span class="found">✦ New place: ${e.label}.</span>`); } });
  return n;
}
// A hotspot can hold a secret: do the same thing to it enough times and something turns up.
function checkSecret(h) {
  const sc = h.secret; if (!sc) return;
  const key = G.S.room + ':' + h.id;
  if (G.S.flags['secret_' + key] || (sc.verb || 'look') !== G.ui.verb || (sc.if && !test(sc.if))) return;
  G.S.counts['sx_' + key] = (G.S.counts['sx_' + key] || 0) + 1;
  if (G.S.counts['sx_' + key] < (sc.times || 2)) return;
  if (sc.give && !has(sc.give) && slotsUsed() + (item(sc.give).size || 1) > cfg().inventorySlots) { say('<span class="dim">Something else is there, but your hands are full.</span>'); return; }
  G.S.flags['secret_' + key] = true;
  say(`<span class="found">✦</span> ${sc.text}`);
  if (sc.give) give(sc.give);
  if (sc.skill) learn(sc.skill);
  if (sc.evo) evolve(sc.evo);
}
function slotsUsed() { return G.S.inv.reduce((n, id) => n + (item(id).size || 1), 0); }
function has(id) { return G.S.inv.includes(id); }
function give(id, noPile) {
  if (has(id) && !item(id).stack) return true;
  const need = item(id).size || 1;
  if (slotsUsed() + need > cfg().inventorySlots) {
    if (typeof gripState === 'function' && gripState('take') === 'ghost' && !G.S.flags.r9_hoardTold) { G.S.flags.r9_hoardTold = true; gripGrasp('take'); } // r9: hoarding grips Take again, once
    // r15: full hands never destroy a thing: what you can't carry goes down on the pile here, and waits
    if (!noPile && G.C.items.items[id]) {
      const d = (G.S.dropped = G.S.dropped || {}); (d[G.S.room] = d[G.S.room] || []).push(id);
      say(`<span class="warn">Your arms are full (${cfg().inventorySlots} slots' worth, and big things take two), so ${ref(item(id).name)} goes down on the pile here, where it waits for you. ${putDownHow()}</span>`);
      return true;
    }
    say(`<span class="warn">Your arms are full. You'd need ${need} free slot${need > 1 ? 's' : ''} for the ${item(id).name.toLowerCase()}. ${putDownHow()}</span>`);
    return false;
  }
  G.S.inv.push(id);
  say(`<span class="got">+ ${item(id).name}</span>`);
  // r15: the slot limit is taught the first time your arms are nearly full, not the first time something won't fit
  if (!G.S.flags.r15_slotsTold && slotsUsed() >= cfg().inventorySlots - 2) { G.S.flags.r15_slotsTold = true; say(`<span class="dim">(Your arms are nearly full: you can carry ${cfg().inventorySlots} slots' worth, and a full bucket or an armload takes two. ${putDownHow()})</span>`); }
  if (typeof sfx === 'function') sfx('get');
  return true;
}
// r11: how to put something down, with the verbs you have now (told whenever your arms are full)
function putDownHow() {
  const gone = (v) => typeof gripState === 'function' && gripState(v) === 'gone';
  const have = (v) => typeof verbsNow === 'function' && verbsNow().some((x) => x.id === v);
  // r15: once Take has gone, Release is the plain way to set a thing down (it waits in the pile, it isn't thrown away)
  const how = !gone('take') ? 'choose Take, then tap something you carry' : have('release') ? 'choose Release, then tap something you carry' : `choose ${!gone('use') ? 'Use' : 'Ask'} and keep tapping something you carry until it's set down`;
  return `To set something down, ${how}: it waits in a pile here.${have('release') && !gone('take') ? ' Release sets it down the same way.' : ''}`;
}
function drop(id) {
  const i = G.S.inv.indexOf(id);
  if (i >= 0) G.S.inv.splice(i, 1);
  if (G.ui.sel === id) G.ui.sel = null;
}

/* ---------------- text ---------------- */
function lastYear(kind) {
  const p = G.S && G.S.past; if (!p) return '';
  if (kind === 'friend') return p.friend || 'a friend';
  if (kind === 'deed') {
    const rs = (p.ripples || []).filter((r) => /^You /.test(r.text));
    const r = rs.length ? rs[(G.S.seed || 0) % rs.length] : null;
    return r ? r.text.replace(/^You /, 'they ').replace(/\byour\b/g, 'their').replace(/\.$/, '') : 'they kept to themselves';
  }
  if (kind === 'belief') { const b = (p.beliefs || [])[0]; return b ? b.you : ''; }
  return '';
}
/* The walls under the hill: Amiya drew your year before you lived it. */
function wallYou() {
  const S = G.S, seen = new Set((S.ripples || []).map((r) => r.thread));
  const f = S.flags;
  const D = {
    hail: f.hailSit ? 'a person sitting in a garden of broken stems, just waiting' : 'a person kneeling in a garden after hail, replanting',
    digger: f.diggerWatched ? 'someone crouched in the dark, watching a striped animal dig' : 'a striped animal running from a garden',
    crows: f.crowsFed ? 'a person and a black bird sharing a fence post' : f.crowsShot ? 'a black bird hanging upside down on a fence' : 'a scarecrow with a crow on its hat',
    stag: f.stagTaken ? 'a white deer lying down, and a bow' : f.stagFollowed ? 'a white deer, and someone following it up a hill' : 'a white deer in a mist, and someone with a bow',
    river: f.oldOneFree ? 'a fish as big as a dog, swimming away' : 'a fish as big as a dog, and someone on the bank',
    goats: f.brambleGone ? 'one goat alone in the snow' : 'two goats in the snow',
    apples: f.bearCame ? 'a bear in an apple tree' : 'a tree with apples left at the very top',
  };
  const out = ['two people at a gate, one of them holding a rusty bucket'];
  Object.keys(D).forEach((k) => { if (seen.has(k)) out.push(D[k]); });
  return out.slice(0, 5).join('; ');
}
/* Before anyone has come to the homestead, lines about a companion fall away: "You and {friend}
   turn it" becomes "You turn it", and a sentence that only {Friend} is in is left out. */
function alone(t) {
  if (!/\{friend\}/i.test(t) || (G.S && G.S.friend)) return t;
  t = t.replace(/\bYou and \{friend\}/g, 'You').replace(/\byou and \{friend\}/g, 'you').replace(/\{Friend\} and you\b/g, 'You').replace(/ with \{friend\}/g, '').replace(/,? \{friend\} on the harmony/g, '');
  if (!/\{friend\}/i.test(t)) return t;
  const parts = t.split(/(?<=[.!?]["”]?)\s+/);
  const kept = parts.filter((p) => !/\{friend\}/i.test(p));
  return kept.join(' ');
}
function fill(t) {
  if (!t) return t;
  return (typeof gripWords === 'function' ? gripWords(loopWords(alone(String(t)))) : alone(String(t)))
    .replace(/\{wallYou\}/g, () => wallYou())
    .replace(/\{lastFriend\}/g, () => lastYear('friend'))
    .replace(/\{lastDeed\}/g, () => lastYear('deed'))
    .replace(/\{friend\}/g, G.S.friend || 'your friend')
    .replace(/\{Friend\}/g, G.S.friend || 'Your friend')
    .replace(/\{phase\}/g, phaseName())
    .replace(/\{sentence\}/g, () => (typeof grammarSentence === 'function' ? grammarSentence() : '')) // r11: the marks you cut under the hill
    .replace(/\{(food|water|warmth|spirit)\}/g, (m, k) => G.S.meters[k])
    .replace(/\{(food|water|warmth)word\}/g, (m, k) => storeWord(k))
    .replace(/([.!?])([”"](?:<\/span>)?)\.(?=\s|$|<)/g, '$1$2'); // r15: a quoted line that ends itself takes no second period
}
function say(t) { if (t) G.out.push(fill(t)); }

/* ---------------- fate ----------------
   Each year (playthrough) has its own seed, so a "roll" comes out the same every time
   you ask it in one game, and differently in the next. */
function roll(key) {
  if (G.S.seed === undefined) G.S.seed = Math.floor(Math.random() * 1e9);
  let h = (G.S.seed ^ 0x9e3779b9) >>> 0;
  for (const ch of String(key)) { h = Math.imul(h ^ ch.charCodeAt(0), 0x85ebca6b) >>> 0; h ^= h >>> 13; }
  h = Math.imul(h ^ (h >>> 16), 0xc2b2ae35) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) % 100;
}
/* Ripples: one line per thing that a choice set moving, kept for the year's ending. */
function addRipple(t) {
  G.S.ripples = G.S.ripples || [];
  const text = fill(typeof t === 'string' ? t : t.text);
  G.S.ripples.push({ phase: phaseName(), room: G.S.room, text, thread: (t && t.thread) || 'year' });
  say(`<span class="rip-line">〰 ${text}</span>`);
}

/* ---------------- conditions ---------------- */
const OPS = { '>=': (a, b) => a >= b, '<=': (a, b) => a <= b, '>': (a, b) => a > b, '<': (a, b) => a < b, '==': (a, b) => a === b, '!=': (a, b) => a !== b };
const arr = (v) => (Array.isArray(v) ? v : [v]);
function test(c) {
  if (!c) return true;
  if (Array.isArray(c)) return c.every(test);
  const S = G.S;
  for (const [k, v] of Object.entries(c)) {
    let ok = true;
    switch (k) {
      case 'flag': ok = arr(v).every((f) => !!S.flags[f]); break;
      case 'notFlag': ok = arr(v).every((f) => !S.flags[f]); break;
      case 'has': ok = arr(v).every(has); break;
      case 'hasAny': ok = arr(v).some(has); break;
      case 'notHas': ok = arr(v).every((i) => !has(i)); break;
      case 'lost': ok = arr(v).every((i) => !has(i) && !Object.values(S.dropped || {}).some((p) => (p || []).includes(i))); break; // r14: not carried, and not set down anywhere
      case 'friend': ok = ((!!S.friend && !S.flags.friendAway) || !!S.flags.helpers) === !!v; break;
      case 'phase': ok = phaseIndex() >= phaseIdx(v); break;
      case 'before': ok = phaseIndex() < phaseIdx(v); break;
      case 'landSkills': ok = G.S.skills.filter((k) => ['book', 'general', 'teaching'].includes((G.C.skills[k] || {}).source)).length >= v; break;
      case 'phaseIs': ok = arr(v).some((p) => phaseIndex() === phaseIdx(p)); break;
      case 'count': ok = OPS[v[1]](S.counts[v[0]] || 0, v[2]); break;
      case 'meter': ok = OPS[v[1]](S.meters[v[0]] || 0, v[2]); break;
      case 'elapsed': ok = S.marks[v[0]] !== undefined && S.tick - S.marks[v[0]] >= v[1]; break;
      case 'notElapsed': ok = S.marks[v[0]] !== undefined && S.tick - S.marks[v[0]] < v[1]; break;
      case 'marked': ok = arr(v).every((m) => S.marks[m] !== undefined); break;
      case 'skill': ok = arr(v).every((s) => S.skills.includes(s)); break;
      case 'seen': ok = !!S.seen[v]; break;
      case 'room': ok = arr(v).includes(S.room); break;
      case 'roll': ok = roll(v[0]) < v[1]; break;
      case 'pastEnding': ok = !!(S.past && arr(v).includes(S.past.endingId)); break;
      case 'unfound': ok = arr(v).some((to) => exits().some((e) => e.to === to && (e.hidden ? !exitKnown(e) : !S.seen[to]))); break;
      case 'secretLeft': ok = arr(v).some((h) => !S.flags['secret_' + S.room + ':' + h]); break;
      case 'act': ok = (S.act || 1) >= v; break;
      case 'actIs': ok = arr(v).includes(S.act || 1); break;
      case 'evo': ok = (S.evo || 0) >= v; break;
      case 'cycle': ok = (S.cycle || 0) >= v; break;
      case 'handsEmpty': ok = (S.inv.length === 0) === !!v; break;
      case 'pz': ok = arr(v).every((p) => (S.pz || {})[p] === 'open'); break;
      case 'pzDone': ok = arr(v).every((p) => (S.pz || {})[p] === 'done'); break;
      case 'focus': ok = S.focus === v; break;
      case 'gripGone': ok = arr(v).every((x) => gripState(x) === 'gone'); break;
      case 'gripGhost': ok = arr(v).every((x) => gripState(x) === 'ghost'); break;
      case 'gripHeld': ok = arr(v).every((x) => gripState(x) === 'held'); break;
      case 'verbsLeft': ok = OPS[v[0]](doingLeft().length, v[1]); break;
      case 'gripLoose': ok = arr(v).every((x) => gripState(x) !== 'held'); break; // r9: ghost or gone
      case 'letgo': ok = lgPoints(v[0]) >= v[1]; break;
      case 'stepsSince': ok = (S.stepMarks || {})[v[0]] !== undefined && OPS[v[1]]((S.counts.steps || 0) - S.stepMarks[v[0]], v[2]); break;
      case 'replied': ok = replyVisible(v); break;
      case 'patGlyph': ok = arr(v).every((g) => (cfg().patterns || []).some((p) => p.glyph === g && (S.pat || {})[p.id] !== undefined)); break; // r10: you've lived a pattern with this mark
      case 'verb': ok = arr(v).every((x) => typeof verbsNow === 'function' && verbsNow().some((y) => y.id === x)); break; // r13: that way is on your bar now
      case 'notVerb': ok = arr(v).every((x) => !(typeof verbsNow === 'function' && verbsNow().some((y) => y.id === x))); break;
      case 'not': ok = !test(v); break;
      case 'any': ok = v.some(test); break;
      case 'all': ok = v.every(test); break;
      default: console.warn('Unknown condition', k);
    }
    if (!ok) return false;
  }
  return true;
}

/* ---------------- effects ---------------- */
function run(effects) {
  for (const e of arr(effects || [])) {
    if (!e) continue;
    if (typeof e === 'string') { say(e); continue; }
    for (const [k, v] of Object.entries(e)) apply(k, v);
  }
}
function apply(k, v) {
  const S = G.S;
  switch (k) {
    case 'text': say(v); break;
    case 'tag': break; // r14 merge: a chain tag on an effect (Kit bookkeeping), not an effect
    case 'give': arr(v).forEach(give); break;
    case 'take': arr(v).forEach(drop); break;
    case 'swap': { drop(v[0]); give(v[1]); const VS = cfg().vessels || {}; if (v[0] !== v[1] && VS[v[0]] !== undefined && VS[v[1]] !== undefined) say(`<span class="dim">(${VS[v[1]] ? 'Your rusty bucket holds ' + VS[v[1]] + ' now.' : 'Your rusty bucket is empty again.'})</span>`); break; } // r13: the bucket never changes silently
    case 'swapIf': if (has(v[0])) { drop(v[0]); give(v[1]); } break;
    case 'set': arr(v).forEach((f) => { const was = S.flags[f]; S.flags[f] = true; if (!was) (S.recentSet = S.recentSet || {})[f] = S.counts.steps || 0; if (!was && FIRST_SET[f]) Object.entries(FIRST_SET[f]).forEach(([m, d]) => meter(m, d)); }); break;
    case 'unset': arr(v).forEach((f) => { delete S.flags[f]; }); break;
    case 'inc': arr(v).forEach((n) => { S.counts[n] = (S.counts[n] || 0) + 1; }); break;
    case 'reset': arr(v).forEach((n) => { S.counts[n] = 0; }); break;
    case 'mark': arr(v).forEach((m) => { S.marks[m] = S.tick; }); break;
    case 'unmark': arr(v).forEach((m) => { delete S.marks[m]; }); break;
    case 'clock': advance(v); break;
    case 'meter': Object.entries(v).forEach(([m, d]) => meter(m, d)); break;
    case 'skill': arr(v).forEach(learn); break;
    case 'die': {
      const dd = G.C.deaths[v] || {};
      if (dd.setback) { // an everyday mistake: a setback and the land's lesson, never a loss
        say(`<span class="down">${fill(dd.setback.text)}</span>`); run(dd.setback.do);
        if (dd.skill) learn(dd.skill);
        say(`<span class="dim"><b>The land's lesson:</b> ${fill(dd.lesson)}</span>`); break;
      }
      // a real death: the portal, and the choice to come back
      try { if (G.undo) localStorage.setItem('homestead_undo', G.undo); } catch (e) { /* storage blocked */ }
      G.ui.overlay = { kind: 'portal', id: v, step: 0, undo: G.undo }; if (typeof sfx === 'function') sfx('death'); break;
    }
    case 'shrink': G.S.returnRoom = G.S.room; if (typeof shrinkFlash === 'function') shrinkFlash(); enter(v); break;
    case 'sound': if (v === 'fiddle' && typeof playFiddle === 'function') playFiddle(); else if (typeof sfx === 'function') sfx(v); break;
    case 'go': if (v === 'circle' && !circleOpen()) break; enter(v); break; // the Circle waits for the frost
    case 'choice': {
      if (v.hands && handsOn()) { G.ui.hands = { kind: v.hands, choice: v }; break; }
      const avail = (v.options || []).filter((o) => test(o.if));
      if (avail.length === 1 && !v.always) { // a question with one answer isn't a question: it just happens
        const o = avail[0];
        if (o.text && o.echo !== false && o.text.length <= 70) say(`<i>${fill(o.text)}</i>`);
        fire(o.then); break;
      }
      G.ui.choice = v; if (G.ui.overlay && ['vision', 'pause'].includes(G.ui.overlay.kind)) G.ui.overlay = null; // never both at once: the question wins
      break;
    }
    case 'hands': if (handsOn()) G.ui.hands = { kind: v }; break;
    case 'ripple': addRipple(v); break;
    case 'unripple': G.S.ripples = (G.S.ripples || []).filter((r) => r.text !== v); break; // r15: a thing set right later is no longer told as if it never was
    case 'rules': fire(v); break;
    case 'storesCheck': storesCheck(); break;
    case 'believe': (G.S.beliefs = G.S.beliefs || []).push(Object.assign({ phase: phaseName() }, v)); if (!G.out.some((t) => t.replace(/<[^>]+>/g, '').replace(/[.…\s]/g, ''))) say(`<span class="dim">You keep that answer. It goes in with the others.</span>`); break; // an answer is never met with only silence
    case 'dayOne': G.S.tick = 0; say('<span class="phase">Day one.</span> <span class="dim">The season starts now. The frost comes when it comes.</span>'); break; // the season clock starts at the first dawn
    case 'vision': if (!G.ui.choice && (!navigator.webdriver || window.HG_VISIONS) && (cfg().visions || {})[v]) { (G.S.visions = G.S.visions || {})[v] = true; G.ui.overlay = { kind: 'vision', id: v, step: 0 }; } break;
    case 'pause': if (!G.ui.choice && !G.S.flags['pause_' + v] && (!navigator.webdriver || window.HG_VISIONS)) { G.S.flags['pause_' + v] = true; G.ui.overlay = { kind: 'pause', id: v }; } break;
    case 'focus': if ((G.S.pz || {})[v] === 'open' && !G.S.focus) G.S.focus = v; break; // your mind doesn't jump while it's on something
    case 'companion': if (!G.S.friend) G.S.friend = v; break;
    case 'nameFriend': if (G.S.friend) fire(cfg().friendJoins); else { G.S.flags.askName = true; G.ui.overlay = { kind: 'name' }; } break;
    case 'pickup': pickUp(v); break;
    case 'reveal': arr(v).forEach(reveal); break;
    case 'revealPlaces': { const n = revealAllPlaces(v); if (!n) say('<span class="dim">Nothing new answers. You know every path from here.</span>'); break; }
    case 'evo': evolve(v); break;
    case 'act': setAct(v); break;
    case 'ending': G.S.ended = true; G.S.endingId = v; G.ui.overlay = { kind: 'end', ending: v }; if (v === 'stay') rememberCycle(); break;
    case 'end': G.ui.overlay = { kind: 'end' }; break;
    case 'grip': arr(v).forEach(gripRestore); break;
    case 'tighten': arr(v).forEach(gripTighten); break;
    case 'letgo': { const [verb, key] = arr(v); gripLetgo(verb, key); G.letgoStep = true; break; } // r9: an act of letting go, counted once per key
    case 'grasp': arr(v).forEach(gripGrasp); break; // r9: grasping tightens
    case 'gripGo': G.letgoStep = true; arr(v).forEach(gripGo); break; // r9: a loosened verb lets go now
    case 'markStep': arr(v).forEach((m) => { (S.stepMarks = S.stepMarks || {})[m] = S.counts.steps || 0; }); break; // r9: windows measured in actions
    case 'reply': writeReply(v[0], v[1]); break; // r9: a reply in the margin
    case 'writeBack': if (typeof writeBackOpen === 'function') writeBackOpen(); break; // r10: the desk opens the page waiting for an answer
    case 'leaveNote': S.leftNote = v; if (v === 'own' && typeof ownLast === 'function') S.leftNoteText = ownLast(); S.flags.r9_noteLeft = true; break; // r9: a letter for whoever comes next
    case 'unread': arr(v).forEach((id) => { if (S.nbRead) delete S.nbRead[id]; }); break;
    default: console.warn('Unknown effect', k);
  }
}
// the first time some things happen, the house knows it (a lit stove is warmth, not only a skill)
const FIRST_SET = { stoveLit: { warmth: 1 } };
function circleOpen() { return phaseIndex() >= phases().length - 1 || !!(G.S && G.S.flags.frostCame); }
function meter(m, d) {
  const def = cfg().meters[m];
  if (!def) return console.warn('Unknown meter', m);
  const before = G.S.meters[m];
  G.S.meters[m] = Math.max(0, Math.min(def.max, before + d));
  // no "+1 Food" lines: the meters are kept quietly (they still gate First Frost); the world says how you're doing
}
function learn(id) {
  if (G.S.skills.includes(id)) return;
  const sk = G.C.skills[id];
  if (!sk) return console.warn('Unknown skill', id);
  G.S.skills.push(id);
  if (typeof sfx === 'function') sfx('skill');
  evolve(sk.source === 'story' || sk.source === 'teaching' ? 2 : 1, true);
  // pages say what they are and where they went; skills say what you learned
  const whose = { "Yoshua's Journal": "a page from Yoshua's journal", "Aja's Notes": "a page of Aja's notes", "Amiya's Drawings": "one of Amiya's drawings", 'How It Began': "a page about how it all began", 'Their Mistakes': "a page about the family's mistakes", 'Voices': "someone's account of the family" }[sk.part];
  // one page per step is announced; more pages in the same step are counted, and told once at the end
  if (['story', 'voice', 'teaching'].includes(sk.source)) { if (G.quietPages || G.pageStep) { G.morePages = (G.morePages || 0) + 1; return; } G.pageStep = true; }
  // the first few say where things go; after that, just the thing itself
  // a skill merged into a notebook entry is told once, by the entry's name; later pages of it go in quietly
  const key = sk.into && G.C.skills[sk.into] ? sk.into : id;
  const kin = Object.keys(G.C.skills).filter((k) => k !== id && (k === key || G.C.skills[k].into === key) && G.S.skills.includes(k));
  const quiet = !['story', 'voice', 'teaching'].includes(sk.source) && kin.length > 0;
  const tip = !quiet && (G.S.counts.nbTips = (G.S.counts.nbTips || 0) + 1) <= 2;
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  if (sk.source === 'story' || sk.source === 'voice') say(`<span class="skill page" data-skill="${id}">✎ ${tip ? `You found ${whose || 'a page'}. It's in your Notebook now. Tap here to read it.` : cap(whose || 'a page') + '.'}</span>`);
  else if (sk.source === 'teaching') say(`<span class="skill page" data-skill="${id}">✎ ${tip ? `A teaching, copied into your Notebook: “${sk.title}”. Tap here to read it.` : `“${sk.title}”`}</span>`);
  else if (!quiet) say(`<span class="skill" data-skill="${key}">✎ ${(G.C.skills[key].nb || {}).title || sk.title}${tip ? ' <small>(in your Notebook)</small>' : ''}</span>`);
  if ((cfg().replies || {})[id] && cfg().replyTip) { // r10: you can write back (r15: every page with room says so, in its own few words)
    const n = (G.S.counts.replyTip = (G.S.counts.replyTip || 0) + 1), more = cfg().replyTips || [];
    if (n <= 2) say(`<span class="dim reply-tip">${fill(cfg().replyTip)}</span>`);
    else if (more.length) say(`<span class="skill page reply-tip" data-skill="${id}">✎ ${fill(more[(n - 3) % more.length])}</span>`);
  }
  // a glimmer, now and then, as you learn: the self loosening, slowly
  if (['book', 'general', 'teaching'].includes(sk.source)) {
    const n = (G.S.counts.glim = (G.S.counts.glim || 0) + 1);
    const pool = ((cfg().glimmers || {})[String(Math.min(5, G.S.act || 1))] || []).filter((l) => !(G.S.glimSeen || []).includes(l));
    if (pool.length && n % (cfg().glimmerEvery || 3) === 0) { (G.S.glimSeen = G.S.glimSeen || []).push(pool[0]); say(`<span class="glimmer">${pool[0]}</span>`); }
  }
}
function advance(n) {
  const S = G.S;
  S.tick = (S.tick || 0) + n; // days pass for things that take time: a pile heating, seedlings hardening
  // r14: a harvest, a sickbed, a long job also take days, but only a day let go on purpose (Wait) turns a season (waitAWhile)
  // Presence falls from hoarding: carrying too much as the days go by.
  if ((S.act || 1) >= 3 && n >= 1 && slotsUsed() >= cfg().inventorySlots - 2) { say('<span class="down">You\'re carrying a lot, and your mind is carrying more.</span>'); meter('spirit', -1); }
}
/* r9 time: whether the season would turn now (dt: or that many days on). A season turns at most once a
   day, never on a day you were warned it would hold, and only after it has lasted its few days
   (config.seasonMinDays). Turning never completes or skips a step of the Thread: those are deeds. */
function seasonReady(dt = 0) {
  const S = G.S, idx = phaseIndex(), gates = cfg().seasonGates || [];
  if (!S || S.ended || idx >= phases().length - 1 || !gates[idx]) return false;
  const t0 = S.tick || 0; S.tick = t0 + dt;
  let ok = false;
  try {
    const day = Math.floor(S.tick), at = S.marks['season' + idx];
    const min = (cfg().seasonMinDays || [])[idx] || 0;
    ok = test(gates[idx]) && (at === undefined || S.tick - at >= min)
      && !(S.lastTurnDay !== undefined && day <= S.lastTurnDay) && !(S.seasonHold !== undefined && day <= S.seasonHold);
  } finally { S.tick = t0; }
  return ok;
}
/* r11: a day let go on purpose since the warning (on a day after `afterDay`), and less than a day ago */
function deliberateDay(afterDay) {
  const S = G.S, at = S.dayPassedAt;
  if (at === undefined) return false;
  return Math.floor(at) > (afterDay === undefined ? -1 : afterDay) && (S.tick || 0) - at < 1;
}
/* r14: what holds the season a day: someone waiting on you, an animal in trouble (config.seasonWaitFor [{if, text}]) */
function seasonHeld() { return (cfg().seasonWaitFor || []).find((h) => test(h.if)) || null; }
/* r14: what the season's turning still waits on, in plain words (config.gateWords) */
function gateLeft() {
  const g = (cfg().seasonGates || [])[phaseIndex()]; if (!g || !G.S || G.S.ended || test(g)) return [];
  const W = cfg().gateWords || {};
  const word = (c) => (c.flag ? W[c.flag] : c.meter ? W['meter:' + c.meter[0]] : null);
  // what is still missing: every unmet part of an "all"; of an "any", the branch with the fewest named things left
  // (a branch that only waits on days counts as nothing to do: it comes by waiting)
  // r15: a branch that comes by days alone makes the rest optional, and the line says so ("or just a few more days")
  let orDays = false;
  const left = (c) => {
    if (!c || test(c)) return [];
    if (c.all) return c.all.flatMap(left);
    if (c.any) { const all = c.any.map(left); if (all.some((b) => !b.length)) orDays = true; const bs = all.filter((b) => b.length); return bs.length ? bs.sort((a, b) => a.length - b.length)[0] : []; }
    const w = word(c); return w ? [w] : [];
  };
  const out = [...new Set(left(g))].map((w) => fill(w)).filter(Boolean); // r15: a word can name the next step ({slot:...})
  if (out.length && orDays && W.orDays) out.push(W.orDays);
  return out.length ? out : W.elapsed ? [W.elapsed] : [];
}
/* r14: before the frost, what is still out in the weather (config.frostOut [{if, text}]) */
function frostOutLine() { const l = (cfg().frostOut || []).filter((x) => test(x.if)).map((x) => fill(x.text)); return l.length ? ' ' + l.join(' ') : ''; }
function frostWarnText() { return '<span class="phase">The air smells of frost tonight.</span> <span class="dim">The first cold night is close, and with it the end of the year. Whatever you still want to bring in or tend, do it now.' + frostOutLine() + ' When you\'re ready, let a day go by (Wait).</span>'; }
function checkSeason() {
  const S = G.S; const idx = phaseIndex();
  if (!seasonReady()) return;
  // r14: the step that finishes a season's work keeps its own moment; the season's notice comes on the next one
  if (S.gateSeen !== idx) { S.gateSeen = idx; if (!G.timeStep) return; }
  // r10: the season turns at a day's turning, never in the middle of a walk or a choice: the day its work
  // is done you're told, and it turns once a new day has come (by waiting, or by days passing)
  if (idx < phases().length - 2) {
    const day = Math.floor(S.tick || 0), due = (S.seasonDue || {})[idx];
    if (due === undefined && S.waitWarned === idx) { /* told on an earlier day, while waiting: let it turn */ }
    else if (due === undefined) { (S.seasonDue = S.seasonDue || {})[idx] = day; { S.waitWarned = idx; S.waitWarnStep = S.counts.steps || 0; say(`<span class="dim">The light has a different slant today. ${phaseName()}'s work is done. When you let a day go by (the Wait button), the season turns. ${fill(((cfg().seasonDoneText || [])[idx]) || 'Anything you meant to do in it, do it now.')}</span>`); } return; }
    else if (day <= due) return;
    // r11: and only when you let a day go on purpose (Wait, a night's vigil, days of sitting): never while you just walk about
    if (!deliberateDay(due)) return;
  }
  // the year never ends by accident: the first frost is told a day ahead, and comes when you let a day go (or two days on)
  if (idx === phases().length - 2) {
    if (S.marks.frostWarn === undefined) { S.marks.frostWarn = S.tick || 0; S.frostWarnStep = S.counts.steps || 0; say(frostWarnText()); return; }
    if (!deliberateDay(Math.floor(S.marks.frostWarn))) return; // r11: the frost comes when you let a day go, never on a walk
  }
  // r14: never in the middle of a scene: someone at the gate, a goat down, a choice left open. The day goes; the season waits a day.
  const held = seasonHeld();
  if (held) { const d = Math.floor(S.tick || 0); delete S.dayPassedAt; /* once the scene is over, it takes a fresh Wait */ if (S.heldSaid !== d) { S.heldSaid = d; say(`<span class="dim">The season would turn today, but not like this: ${fill(held.text)} It can wait a day.</span>`); } return; }
  S.season = idx + 1; S.marks['season' + S.season] = S.tick; S.lastTurnDay = Math.floor(S.tick || 0); delete S.seasonHold;
  const t = (cfg().phaseText || [])[S.season];
  say(`<span class="phase">${S.season === phases().length - 1 ? 'The first frost.' : 'The season turns: ' + phases()[S.season] + '.'}</span>${t ? ' ' + t : ''}`);
  if (typeof sfx === 'function') sfx('phase');
  // r15: the pages still waiting for a line from you, counted at the turn of the season
  if (typeof replyWaiting === 'function' && cfg().replyWaitingText) { const w = (S.skills || []).filter((id) => replyWaiting(id)).length; if (w) say(`<span class="dim reply-tip">✎ ${fill(cfg().replyWaitingText).replace(/\{n\}/, w === 1 ? 'One page' : w + ' pages')}</span>`); }
  // the people who came keep the place running while you learn
  const help = (cfg().community || []).filter((h) => test(h.if));
  if (help.length && S.season < phases().length - 1) {
    say(`<span class="dim">While you were learning, the others kept the place running.</span> ${help.map((h) => h.text).join(' ')}`);
    help.forEach((h) => Object.entries(h.meters || {}).forEach(([m, d]) => meter(m, d)));
  }
}

/* ---------------- evolution: the five Acts ---------------- */
function evolve(n, quiet) {
  const S = G.S;
  S.evo = Math.max(0, Math.min(100, Math.round(((S.evo || 0) + n) * 10) / 10));
}
function being(act = G.S.act || 1) { return ((cfg().acts || [])[act - 1] || {}).title || ''; }
function setAct(n) {
  const S = G.S;
  if ((S.act || 1) >= n) return;
  S.act = n;
  const a = (cfg().acts || [])[n - 1] || {};
  if (a.margin) say(`<span class="margin">In the margin of your journal, in a hand that isn't yours: <i>${a.margin}</i></span>`);
  if (a.title) say(`<span class="being">${a.title}</span>`);
  if (a.verbs) say(`<span class="newverbs">New ways of being: ${a.verbs.join(', ')}.</span>`);
  if (typeof sfx === 'function') sfx('phase');
}
function rememberCycle() {
  try { const c = JSON.parse(localStorage.getItem('homestead_cycle') || '{}'); localStorage.setItem('homestead_cycle', JSON.stringify({ n: (c.n || 0) + 1, friend: G.S.friend })); } catch (e) { /* ignore */ }
}
// what a place sounds like, for a plain Listen: two of its own sounds, the same two for the same thing
function hashKey(k) { let h = 7; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return h; }
function placeSounds(key) {
  const r = room(); const amb = (r.ambient || (typeof defaultAmbience === 'function' ? defaultAmbience(r) : [])).map((a) => (typeof a === 'string' ? a : (test(a.if) ? a.sound : ''))).filter(Boolean);
  const BY = { fire: ['The stove ticks', 'a log settles in the firebox'], wood: ['The floorboards creak once', 'the house settles around you'], room: ['Somewhere a board ticks', 'a fly circles once and settles'], wind: ['Wind moves through the dry grass', 'a fence wire hums'], birds: ['A meadowlark calls from the pasture', 'swallows chatter overhead'], creek: ['Water runs over stones', 'a frog plops into the shallows'], river: ['The river talks to itself over the gravel', 'a fish jumps'], bees: ['Bees work the blossoms', 'a hummingbird buzzes past'], hens: ['The hens mutter', 'a goat sighs in the straw'], drip: ['Water drips somewhere in the dark', 'the stone ticks as it cools'], micro: ['A hum under everything, a hundred small voices far away at once', 'something vast and tiny turns over'], aura: ['A low hum, like a held note', 'the air rings, very faintly'], bells: ['Bells, very far off, or very small', 'a held note that never quite ends'], crickets: ['Crickets in the grass', 'a long creak from the benches'], goats: ['A goat complains somewhere', 'a bell clanks once and stops'] };
  const pool = []; amb.forEach((a) => (BY[a] || []).forEach((x) => pool.push(x)));
  if (G.S.room === 'barn') pool.push('A goat chews, slow and steady', 'straw rustles under a hoof');
  if (pool.length < 2) pool.push('Your own breath', INDOOR.includes(G.S.room) || /^micro_/.test(G.S.room) ? 'the quiet under it' : 'the far-off wind');
  const i = hashKey(key) % pool.length; let j = (i + 1 + (hashKey(key + 'b') % (pool.length - 1))) % pool.length; if (j === i) j = (i + 1) % pool.length;
  const second = pool[j].charAt(0).toLowerCase() + pool[j].slice(1);
  return [cap1(pool[i]), second];
}
// Defaults for the inner verbs, so every thing in the world answers them: each place has its own
// lines (config.beingLines[room][verb], {the} is the thing), the same line for the same thing.
function beingLine(verb, h, key) {
  const L = cfg().beingLines || {}; const pool = ((L[G.S.room] || {})[verb]) || ((L['*'] || {})[verb]) || [];
  if (!pool.length) return '';
  // r10: at the first frost, no summer sounds: birdsong, bees and crickets are gone
  if (phaseIndex() >= phases().length - 1 && /\b(birds?|bees?|meadowlarks?|crickets?|swallows?|wrens?|robins?|grasshoppers?|swifts?|ladybugs?|flies|fly)\b/i.test(pool[hashKey(key) % pool.length])) return verb === 'listen' ? `The cold air around ${ref(h.name)} is very still. Frost ticks as it melts.` : '';
  const pl = /[^s]s$/i.test(plainName(fill(h.name)).split(/ (?:in|of|on|by|under|at|from) /i)[0].split(/\s+/).pop()); // the head noun: "Footprints in the Dew" are
  const agree = { "is": 'are', "isn't": "aren't", "doesn't": "don't", "was": 'were', "has": 'have' };
  return pool[hashKey(key) % pool.length].replace(/\{([Tt])he\} (is|isn't|doesn't|was|has)\b/g, (m, T, v) => `{${T}he} ${pl ? agree[v] : v}`).replace(/\{the\}/g, ref(h.name)).replace(/\{The\}/g, cap1(ref(h.name)));
}
function innerVerb(verb, h) {
  const S = G.S; const key = `${verb}_${S.room}_${h.id}`;
  const first = !S.flags[key]; S.flags[key] = true;
  const the = ref(h.name);
  const own = beingLine(verb, h, key);
  if (verb === 'listen') {
    if (own) say(cap1(own));
    else { const snd = placeSounds(key); say(`You listen to ${the}. ${snd[0]}, then ${snd[1]}.`); }
    if (first) evolve(0.5);
  } else if (verb === 'stay') {
    const UNDER = ['cellar', 'underhill', 'icebox'].includes(S.room) || /^micro_/.test(S.room);
    const SMALL = UNDER ? ['The dark settles around you like water', 'A drop falls somewhere, and you wait for the next one', 'Your breathing slows down to the speed of the place', 'The cool comes up through your feet'] : INDOOR.includes(S.room) ? ['The light moves an inch along the wall', 'A fly lands, considers, and leaves', 'Your breathing slows down to the speed of the place', 'Somewhere a board ticks as it settles', 'Dust turns over slowly in the light'] : ['A beetle crosses the ground in front of you and takes its time about it', 'The light moves an inch', 'A fly lands, considers, and leaves', 'The wind drops, then comes back from somewhere else', 'Your breathing slows down to the speed of the place', 'A bird you can\'t see starts and stops'];
    say(own ? cap1(own) : `You stay with ${the} a while, and just watch. ${SMALL[hashKey(key) % SMALL.length]}.`);
    advance(0.5); if (first) { evolve(1); meter('spirit', 1); }
  } else if (verb === 'soften') {
    say(own ? cap1(own) : `You stop holding ${the} to what it should be. It looks different at once: older, and more itself.`);
    if (first) evolve(0.5);
  } else if (verb === 'release') {
    say(own ? cap1(own) : `You let go of whatever you wanted from ${the}. What's left is just ${the}, and it's enough.`);
    if (first) evolve(0.5);
  } else if (verb === 'ask') {
    const pl = /[^s]s$/i.test(plainName(h.name).split(/\s+/).pop()); // the ducks, the berries: they
    const ANS = pl ? ['The answer is how they already are', 'They answer by going on doing what they do', 'You wait. The answer is in the waiting', 'They show you, if you keep watching'] : ['The answer is how it already is', 'It answers by going on doing what it does', 'You wait. The answer is in the waiting', 'It shows you, if you keep watching'];
    say(own ? cap1(own) : `You ask ${the}, without words, what ${pl ? 'they need' : 'it needs'}. ${ANS[hashKey(key) % ANS.length]}.`);
    if (first) evolve(0.5);
  } else if (verb === 'be') {
    say(own ? cap1(own) : `You stop doing anything at all to ${the}. There is ${the}, and there is this, and they are not two things.`);
    if (first) evolve(1);
  }
}
// the inner verbs on something you carry
/* r11: asked where it wants to go, a thing you carry answers warmer or colder: heavier here, if something in
   this place would take it; leaning toward a known path, if the next place would; light and cool otherwise. */
function itemPull(id) {
  const it = item(id); const on = it.on || {};
  const live = (rules, w) => arr(rules || []).some((u) => u && typeof u === 'object' && (!w || u.with === w) && u.do && arr(u.do).length && test(u.if));
  const wants = (rid) => { const r = G.C.rooms[rid]; return !!r && (r.hotspots || []).some((h) => test(h.if) && (live(on[h.id]) || live((h.actions || {}).use, id))); };
  if (wants(G.S.room)) return 'here';
  const e = knownExits().find((x) => G.C.rooms[x.to] && wants(x.to));
  return e ? plainName(G.C.rooms[e.to].name).replace(/^The /, '').toLowerCase() : '';
}
function itemBeing(verb, it, id0) {
  const n = ref(it.name); const k = hashKey(verb + it.name);
  const id = id0 || Object.keys(G.C.items.items).find((x) => G.C.items.items[x] === it);
  const pull = verb === 'ask' && id ? itemPull(id) : null;
  if (pull !== null) {
    say(pull === 'here' ? `You hold ${n} out and ask it where it wants to go. It grows heavier in your hand, almost warm. Here. Something in this place wants it.`
      : pull ? `You hold ${n} out and ask it where it wants to go. It leans, just slightly, toward the ${pull}. Warmer that way.`
        : `You hold ${n} out and ask it where it wants to go. It lies light and cool in your palm. Wherever it belongs, it isn't near here.`);
    return;
  }
  const L = {
    ask: [`You ask ${n} what it's for. Something on this land, it seems. Not the bottom of a pack.`],
    stay: [`You hold ${n} in your open hand a while. You notice its weight, its warmth, the way it was made.`, `You sit with ${n} in your lap. It was made by somebody's hands, for somebody's hands.`],
    listen: [`You hold ${n} to your ear. Your own pulse, and under it, faintly, the place it came from.`],
    soften: [`You loosen your fingers around ${n}. It doesn't fall. It was never going to.`],
    be: [`${cap1(n)}, and your hand, and nothing between them that needs doing.`],
  }[verb] || [`${cap1(n)}.`];
  say(L[k % L.length]);
}
const PLACE_SOUND = { wind: 'wind moving through the grass', birds: 'birds somewhere close', creek: 'water running below', room: 'the house ticking as it settles', wood: 'a board easing in the floor', fire: 'the stove ticking', bees: 'bees working', brook: 'the river talking to itself', drip: 'water dripping somewhere in the dark', micro: 'a hum under everything, a hundred small voices far away at once', aura: 'a low hum, like a held note', bells: 'bells, very far off, or very small', crickets: 'crickets in the grass', goats: 'a goat complaining somewhere', hens: 'hens muttering' };
function actPlace(verb) {
  if (!['listen', 'stay', 'be'].includes(verb) || !G.S) return;
  G.paceTick = true; begin();
  const r = room(); const name0 = plainName(r.name).replace(/^The /, '').toLowerCase(); const name = /^(aja|amiya)\b/.test(name0) ? plainName(r.name) : name0; const inThe = /^(your|aja|amiya)\b/.test(name0) ? 'in ' : 'in the ';
  if (verb === 'be') { if (!(r.be && fire(r.be))) say(`You stop. There is nothing to do ${inThe}${name}, and nobody doing it.`); return finish(); }
  if (!(r[verb] && fire(r[verb]))) {
    const amb = (r.ambient || (typeof defaultAmbience === 'function' ? defaultAmbience(r) : ['room'])).filter((a) => typeof a === 'string' || test(a.if)).map((a) => (typeof a === 'string' ? a : a.sound));
    const frost = phaseIndex() >= phases().length - 1;
    const heard = amb.map((a) => (frost && ['birds', 'bees', 'crickets'].includes(a) ? (a === 'birds' ? 'one crow, far off, in the cold' : '') : a === 'fire' && !(G.S.room === 'kitchen' && G.S.flags.stoveLit) ? 'old ash settling' : PLACE_SOUND[a])).filter(Boolean);
    const night = phaseIndex() <= 3 && (G.S.tick % 1) > 0.6;
    if (verb === 'listen') say(`You stand still ${inThe}${name} and listen. ${heard.length ? cap1(heard.slice(0, 3).join(', ')) + '.' : 'Quiet.'}${night && !frost && !INDOOR.includes(r.id) && !/^micro_/.test(r.id) ? ' Crickets, once the light goes.' : ''}`);
    else {
      const things = hotspots(r).filter((h) => h.id !== PILE_ID && !(cfg().people || []).includes(h.id));
      const h = things.length ? things[Math.floor(G.S.tick * 7) % things.length] : null;
      say(`You stay a while ${inThe}${name} and let it be what it is.${h ? ` Your eye settles on ${ref(h.name)}.` : ''} Small things move. Your breath slows.`);
      advance(0.25);
    }
  }
  finish();
}
function cap1(t) { return t ? t[0].toUpperCase() + t.slice(1) : t; }
function releaseItem(id) {
  const it = item(id);
  if (it.keep) { // r15: a tool that still has work here isn't let go of for good, but it can always be set down
    drop(id); const d = (G.S.dropped = G.S.dropped || {}); (d[G.S.room] = d[G.S.room] || []).push(id);
    say(`You open your hand around ${ref(it.name)}. It isn't done with this place yet, so it doesn't go far: you set it down here, in the pile, where it waits for you.`);
    return;
  }
  // r14: letting go never destroys a thing. A full bucket is tipped out (outdoors) and the bucket kept; anything else
  // is set down here, in the pile, and waits. Storing is a different act: hold it out with Ask, then Ask the place.
  if (!pour(id)) {
    drop(id);
    const d = (G.S.dropped = G.S.dropped || {}); (d[G.S.room] = d[G.S.room] || []).push(id);
    say(`You open your hand and let ${ref(it.name)} go. You set it down here, with the things you've let go, and it waits: letting go isn't throwing away. One less thing to carry.${typeof useGone === 'function' && useGone() ? ' <span class="dim">(To put it where it belongs instead, hold it out with Ask, then Ask the place: the shelf, the bin, the bed.)</span>' : ''}`);
  }
  if (typeof gripLetgo === 'function' && Object.keys(((G.S.lg || {}).take) || {}).filter((k) => /^rel_/.test(k)).length < 2) gripLetgo('take', 'rel_' + id); // r9: letting go of what you carry loosens Take (twice at most)
  meter('spirit', 1); evolve(1);
}

/* ---------------- rules ---------------- */
// A rule list: the first rule whose `if` passes (and whose `with` matches) fires.
function fire(rules, withItem) {
  if (!rules) return false;
  const list = (typeof rules === 'string' ? [{ text: rules }] : arr(rules)).map((r) => (typeof r === 'string' ? { text: r } : r));
  for (const r of list) {
    if (withItem ? r.with !== withItem && r.with !== '*' : r.with) continue;
    if (!test(r.if)) continue;
    if (!roomFor(r.do)) return true;
    if (r.text) say(r.text);
    run(r.do);
    return true;
  }
  return false;
}
/* A rule that would hand you more than you can carry doesn't happen at all, so nothing is
   half-done: no "you take it" followed by "your arms are full", no flag set for a thing left behind. */
function roomFor(effects) {
  let need = 0; const sz = (id) => (G.C.items.items[id] ? item(id).size || 1 : 0);
  for (const e of arr(effects || [])) {
    if (!e || typeof e !== 'object') continue;
    if (e.give) arr(e.give).forEach((id) => { if (!has(id) || item(id).stack) need += sz(id); });
    if (e.take) arr(e.take).forEach((id) => { if (has(id)) need -= sz(id); });
    if (e.swap && has(e.swap[0])) need += sz(e.swap[1]) - sz(e.swap[0]);
  }
  if (need <= 0 || slotsUsed() + need <= cfg().inventorySlots) return true;
  if (typeof gripState === 'function' && gripState('take') === 'ghost' && !G.S.flags.r9_hoardTold) { G.S.flags.r9_hoardTold = true; gripGrasp('take'); } // r9: hoarding grips Take again, once
  say(`<span class="warn">Your arms are full. You'd need ${need} more free slot${need > 1 ? 's' : ''}. ${putDownHow()}</span>`);
  return false;
}
function runAll(rules) {
  for (const r of arr(rules || [])) if (test(r.if)) { if (r.text) say(r.text); run(r.do); }
}

/* ---------------- rooms ---------------- */
function room(id = G.S.room) { return G.C.rooms[id]; }
const PILE_ID = '_pile';
function pileItems(id = G.S.room) { return ((G.S.dropped || {})[id] || []); }
/* A place is "asleep" (drawn in pencil) until you've learned what it first asks of you.
   Asleep, it offers only its early hotspots and exits. Rooms without `wake` are always awake. */
function awake(r = room()) {
  if (!r.wake) return true;
  const w = G.S.woke = G.S.woke || {};
  if (w[r.id]) return true;            // once learned, a place stays learned
  if (G.S.inked && G.S.inked[r.id] && r.id !== 'gate') return (w[r.id] = true);
  if (test(r.wake)) return (w[r.id] = true);
  return false;
}
function earlyOk(list, id, r) { return awake(r) || !list || list.includes(id); }
/* A place shows itself a little at a time: a few things at first, then one or two more with each
   thing you do there. Things that appear because of the story (they have their own condition) show at once. */
const PACE_START = 4;
function paceOn() { return !navigator.webdriver || window.HG_PACE; }
function paced(r, list) {
  if (!paceOn() || r.micro || !G.S) return list;
  const rev = (G.S.rev = G.S.rev || {});
  if (!rev[r.id]) {
    rev[r.id] = paceOrder(r, list.filter((h) => !h.if && !h.hiddenTo)).slice(0, PACE_START).map((h) => h.id);
  }
  // r15: what the room's own words name on arrival (r.shownFirst: the matchbox on the shelf) is always there to tap
  return list.filter((h) => h.if || h.hiddenTo || rev[r.id].includes(h.id) || (r.shownFirst || []).includes(h.id) || (neededNow(h) && revealNeeded(rev[r.id], r.id, h)));
}
// A hotspot is needed now when one of its rules, true right now, either belongs to an open puzzle,
// sets a flag an open puzzle or the Thread is waiting on, or answers something that just happened
// (a flag set in the last few actions: a failed try that points at the stake). Then it shows, glowing.
function wantedFlags() {
  const S = G.S; const key = (S.counts.steps || 0) + ':' + Object.keys(S.flags).length;
  if (G._wf && G._wf.key === key) return G._wf.set;
  const set = new Set(); const grab = (c) => JSON.stringify(c || {}).replace(/"flag":\s*"(\w+)"/g, (m, f) => { set.add(f); return m; });
  openPuzzles().forEach((p) => (p.steps || []).filter((st) => !test(st.done)).forEach((st) => grab(st.done)));
  const tn = typeof threadNow === 'function' ? threadNow() : null; if (tn) grab(tn.step.done);
  G._wf = { key, set }; return set;
}
function neededNow(h) {
  const S = G.S; const want = wantedFlags(); const now = S.counts.steps || 0; const recent = S.recentSet || {};
  for (const rules of Object.values(h.actions || {})) {
    for (const ru of arr(rules)) {
      if (!ru || typeof ru !== 'object' || !ru.if || !ru.do) continue;
      if (ru.with && ru.with !== '*' && !has(ru.with)) continue;
      const ifs = JSON.stringify(ru.if), dos = JSON.stringify(ru.do);
      const sets = []; dos.replace(/"set":\s*(\[[^\]]*\]|"\w+")/g, (m, v) => { sets.push(...JSON.parse(v.startsWith('[') ? v : '[' + v + ']')); return m; });
      const forPuzzle = /"(pz|focus)":\s*"(\w+)"/.test(ifs) && openPuzzles().some((p) => ifs.includes('"' + p.id + '"'));
      const forStep = sets.some((f) => want.has(f));
      const answers = Object.entries(recent).some(([f, at]) => now - at <= 3 && ifs.includes('"flag":"' + f + '"'));
      if ((forPuzzle || forStep || answers) && test(ru.if)) return true;
    }
  }
  return false;
}
function revealNeeded(rev, rid, h) {
  if (!rev.includes(h.id)) { rev.push(h.id); const fr = (G.S.fresh = G.S.fresh || {}); fr[rid] = (fr[rid] || []).concat([h.id]); }
  return true;
}
// what's useful first: the place's own first things, then what you can take or work with, then scenery
function paceOrder(r, list) {
  const score = (h) => ((r.early || []).includes(h.id) ? 0 : 4) + (['take', 'make', 'use', 'open'].some((v) => h.actions && h.actions[v]) ? 0 : 2);
  return list.map((h, i) => [h, i]).sort((a, b) => score(a[0]) - score(b[0]) || a[1] - b[1]).map((x) => x[0]);
}
function noticeMore() {
  if (!paceOn() || !G.S || !G.S.started) return;
  const r = room(); if (r.micro) return;
  const all = (r.hotspots || []).filter((h) => !h.if && !h.hiddenTo && test(h.if) && earlyOk(r.early, h.id, r));
  const rev = (G.S.rev = G.S.rev || {}); if (!rev[r.id]) return;
  const next = paceOrder(r, all.filter((h) => !rev[r.id].includes(h.id))).slice(0, 1);
  if (!next.length) return;
  const seenNow = hotspots(r).filter((h) => h.id !== PILE_ID);
  next.forEach((h) => rev[r.id].push(h.id));
  const h = next[0];
  say(`<span class="notice">${whereIs(h, seenNow, r)} you notice ${ref(h.name)}.</span>`);
  G.ui.noticed = next.map((x) => x.id);
  const fr = (G.S.fresh = G.S.fresh || {}); fr[r.id] = (fr[r.id] || []).filter((id) => id !== h.id).concat([h.id]);
}
/* Where a newly noticed thing is, said the way you'd point it out: next to something you can
   already see, or, if nothing is near, by where it sits in the scene. */
const INDOOR = ['kitchen', 'frontroom', 'amiya', 'bedroom', 'pantry', 'cellar', 'dairy', 'craft', 'herbs', 'calendar', 'apartment', 'barn', 'butchery', 'icebox', 'underhill'];
const NOT_LANDMARK = ['wendall', 'berry', 'jeda', 'oli', 'trevor', 'emma', 'cat', 'goats', 'heron', 'ducks', 'crows', 'deer', 'hens', 'bigu'];
function whereIs(h, visible, r = room()) {
  const [x, y, w, hh] = h.rect; const cx = x + w / 2, cy = y + hh / 2;
  let best = null, bd = Infinity;
  visible.forEach((o) => {
    if (o.id === h.id || !o.rect || (cfg().people || []).includes(o.id) || NOT_LANDMARK.includes(o.id)) return;
    const [ox, oy, ow, oh] = o.rect;
    if (ow * oh > 1536 * 1024 * 0.3) return; // a whole sky or field is no landmark
    const dx = Math.max(ox - (x + w), x - (ox + ow), 0), dy = Math.max(oy - (y + hh), y - (oy + oh), 0);
    const d = Math.hypot(dx, dy) + Math.hypot(cx - (ox + ow / 2), cy - (oy + oh / 2)) * 0.15;
    if (d < bd) { bd = d; best = o; }
  });
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  if (best && bd < 360) {
    const [ox, oy, ow, oh] = best.rect; const n = ref(best.name);
    const xOver = Math.min(x + w, ox + ow) - Math.max(x, ox), yOver = Math.min(y + hh, oy + oh) - Math.max(y, oy);
    if (xOver > 0 && yOver > 0) return cap(cy < oy + oh * 0.35 ? `on top of ${n},` : `by ${n},`);
    if (xOver > Math.min(w, ow) * 0.3) return cap(cy < oy ? `above ${n},` : `below ${n},`);
    if (yOver > 0 || Math.abs(cy - (oy + oh / 2)) < 160) return cap(bd < 90 ? `right beside ${n},` : `${cx < ox ? 'to the left of' : 'to the right of'} ${n},`);
    return cap(`${cy < oy ? 'up' : 'down'} and ${cx < ox ? 'to the left of' : 'to the right of'} ${n},`);
  }
  const inside = INDOOR.includes(r.id);
  const side = cx < 512 ? 'on the left' : cx > 1024 ? 'on the right' : 'in the middle';
  const lvl = cy < 340 ? (inside ? 'High up' : 'Up') : cy > 760 ? (inside ? 'Down on the floor' : 'Down low') : (inside ? 'Over' : 'Off');
  return `${lvl} ${side},`;
}
// a hotspot that is itself the thing you take (the ember pot) isn't still in the scene while you carry it
function carriedAway(h) {
  if (h.if) return false;
  if (h._gives === undefined) {
    const t = (h.actions || {}).take; const rules = Array.isArray(t) ? t : t && typeof t === 'object' ? [t] : [];
    const g = []; rules.forEach((ru) => arr((ru && ru.do) || []).forEach((d) => { if (d && d.give) arr(d.give).forEach((x) => g.push(x)); }));
    h._gives = g.find((x) => G.C.items.items[x] && item(x).name.toLowerCase() === String(h.name).toLowerCase()) || null;
  }
  return !!h._gives && has(h._gives);
}
function hotspots(r = room()) {
  const list = paced(r, (r.hotspots || []).filter((h) => test(h.if) && hiddenOk(h) && earlyOk(r.early, h.id, r) && !carriedAway(h)))
    .map((h) => (/\{/.test(h.name) ? Object.assign({}, h, { name: fill(h.name) }) : h));
  if (r.id === G.S.room && pileItems(r.id).length) {
    list.push({ id: PILE_ID, name: 'Things you set down', rect: [1250, 880, 270, 130],
      art: [{ ellipse: [1385, 960, 120, 34], fill: '#8a6a48', opacity: 0.85 }, { ellipse: [1340, 935, 46, 30], fill: '#a8885a' }, { ellipse: [1420, 930, 40, 32], fill: '#7a5a3a' }] });
  }
  return list;
}
function setDown(id) {
  drop(id);
  const d = (G.S.dropped = G.S.dropped || {});
  (d[G.S.room] = d[G.S.room] || []).push(id);
  say(`You set ${ref(item(id).name)} down here. It'll be waiting in the pile.`);
}
function pickUp(id) {
  const list = pileItems();
  const i = list.indexOf(id);
  if (i < 0) return;
  const before = G.S.inv.length;
  give(id, true);
  if (G.S.inv.length > before || has(id)) list.splice(i, 1);
}
function pileAction(verb) {
  const items = pileItems();
  if (['take', 'open', 'ask'].includes(verb) || (verb === 'use' && typeof gripState === 'function' && gripState('take') === 'gone')) {
    G.ui.choice = { prompt: 'Pick up what?', options: items.map((id) => ({ text: item(id).name, echo: false, then: [{ do: [{ pickup: id }] }] })).concat([{ text: 'Leave it all here.', echo: false, then: [{ text: 'You leave the pile where it is.' }] }]) };
  } else say(`Your things, set down here: ${items.map((id) => item(id).name.toLowerCase()).join(', ')}.`);
}
function exits(r = room()) { return (r.exits || []).filter((e) => test(e.show) && earlyOk(r.earlyExits, e.to, r)); }
function enter(id) {
  const r = room(id);
  if (!r) return console.warn('Unknown room', id);
  if (id === 'circle' && !circleOpen()) return;
  G.S.room = id; if (id === 'circle') G.S.counts.circleIn = (G.S.counts.circleIn || 0) + 1;
  const first = !G.S.seen[id];
  G.S.seen[id] = (G.S.seen[id] || 0) + 1;
  say(`<b class="room-title">${r.name}</b>`);
  G.ui.hint = sceneHint(r);
  if (G.ui.hint) say(`<span class="scene-hint">${G.ui.hint}</span>`);
  if (first && r.first) say(r.first);
  else fire(r.desc);
  runAll(r.onEnter);
  G.pendingAutosave = true;
}

/* A one-line arrival hint. Clues (things still hidden here) come first, and alternate
   with the room's ordinary lines on later visits so it never nags. */
function pzHint(p, rid) {
  const h = p && p.hints && p.hints[rid]; if (!h) return '';
  if (typeof h === 'string') return h;
  const hit = arr(h).find((x) => test(x.if)); return hit ? hit.text : '';
}
function sceneHint(r = room()) {
  const all = (r.hint || []).map((h) => (typeof h === 'string' ? { text: h } : h)).filter((h) => test(h.if));
  const fp0 = focusPuzzle(); if (!all.length && pzHint(fp0, r.id)) return fill(pzHint(fp0, r.id));
  if (!all.length) return '';
  const n = G.S.seen[r.id] || 1;
  const urgent = all.find((h) => h.urgent);
  if (urgent) return fill(urgent.text);
  const fp = focusPuzzle(); const fh = pzHint(fp, r.id);
  if (fh && n % 2 === 1) return fill(fh);
  const clues = all.filter((h) => h.clue), plain = all.filter((h) => !h.clue);
  const seasonal = plain.filter((h) => h.if), general = plain.filter((h) => !h.if);
  const quiet = seasonal.length ? seasonal.concat(general) : general;
  const both = clues.length && quiet.length;
  const pool = clues.length && (n % 2 === 1 || !quiet.length) ? clues : quiet.length ? quiet : clues;
  return fill(pool[(both ? Math.floor((n - 1) / 2) : n - 1) % pool.length].text);
}

/* ---------------- defaults ---------------- */
/* "the bucket", but "Yoshua's letter", "the Keeper's notes" not "the the keeper's notes" */
function plainName(n) { return String(n).replace(/\s*\([^)]*\)/g, '').trim(); }
function ref(n) {
  n = plainName(typeof fill === 'function' ? fill(n) : n);
  if (G.S && G.S.friend && n.startsWith(G.S.friend)) return n;
  if (/^(Every|Your|My|Our|Their|His|Her)\b/.test(n)) return n.toLowerCase();
  if (/^The /.test(n)) return 'the ' + n.slice(4);
  if (/^(Inside|Juniper|Bramble|Bigu|Delia|Hal|Yoshua|Aja|Amiya|Wendall|Berry|Jeda|Oli|Trevor|Emma|Walt|Lena|Ruth|Mara)\b/.test(n) || /^[A-Z][a-z]+'s /.test(n)) return n;
  return 'the ' + n.toLowerCase();
}
function refIn(t, key, n) {
  return t.replace(new RegExp('(T|t)he \\{' + key + '\\}', 'g'), (m, T) => { const r = ref(n); return T === 'T' ? r[0].toUpperCase() + r.slice(1) : r; })
    .replace(new RegExp('\\{' + key + '\\}', 'g'), plainName(n).toLowerCase());
}
function dflt(verb, name) {
  const d = (cfg().defaults || {})[verb] || ['Nothing happens.'];
  return refIn(d[Math.floor(Math.random() * d.length)], 'name', name);
}

/* ---------------- actions ---------------- */
/* Put the phone down: after a signature skill, or a long stretch of play, the game suggests
   trying something real outside (config.outside, config.outsideBreak). Never twice for the same thing. */
/* r10: the Next line (the Thread's current observation, under the scene and when a step changes) can be
   switched off in the Menu. On by default; remembered in this browser. */
function nextLineOn() { try { return localStorage.getItem('hg_next') !== '0'; } catch (e) { return true; } }
function outsideOn() {
  try { if (localStorage.getItem('hg_outside') === '0') return false; } catch (e) { /* storage blocked */ }
  return !navigator.webdriver || window.HG_OUTSIDE;
}
function outsidePending() {
  const S = G.S; const seen = S.outside || {};
  return (cfg().outside || []).filter((o) => !seen[o.id] && ((o.skill && S.skills.includes(o.skill)) || (o.flag && S.flags[o.flag]) || (o.act && (S.act || 1) >= o.act)));
}
// only after a good long stretch of play (or when you stop for now): the newest thing you learned, to try for real
function offerOutside(stopping) {
  if (!outsideOn() && !stopping) return;
  const br = cfg().outsideBreak; if (!br) return;
  G.sessionStart = G.sessionStart || Date.now();
  const since = Date.now() - Math.max(G.sessionStart, G.lastOutside || 0);
  if (!stopping && since < br.minutes * 60000) return;
  G.lastOutside = Date.now();
  const due = outsidePending().pop();
  if (due) { (G.S.outside = G.S.outside || {})[due.id] = 'offered'; G.ui.overlay = { kind: 'outside', id: due.id, stopping: !!stopping }; }
  else G.ui.overlay = { kind: 'outside', id: 'break', stopping: !!stopping };
}
function begin() { G.letgoStep = false; G.timeStep = false; G.pageEvStep = false; G.arrival = false; G.out = []; G.ui.noticed = null; G.pageStep = false; G.morePages = 0; G.foundStep = false; if (G.S && !G.ui.overlay) { try { G.undo = JSON.stringify(G.S); } catch (e) { G.undo = null; } } }
// a full bucket used on something that doesn't want it: tip it out (its Open action)
function pour(id) {
  if (INDOOR.includes(G.S.room)) return false; // never indoors
  const o = (item(id).actions || {}).open; const rule = o && (Array.isArray(o) ? o[0] : o);
  if (!rule || !['water_bucket', 'spring_water', 'manure_bucket', 'compost_bucket', 'pig_manure'].includes(id) || !JSON.stringify(rule.do || '').includes('"bucket"')) return false;
  fire(o); return true;
}
/* signature skills done with your hands (js/minigame.js); tests and the Menu toggle keep the plain choice */
function handsOn() {
  try { if (localStorage.getItem('hg_hands') === '0') return false; } catch (e) { /* storage blocked */ }
  return typeof Minigame !== 'undefined' && !navigator.webdriver;
}
async function runHands() {
  const h = G.ui.hands; if (!h || Minigame.open) return;
  let res;
  try { res = await Minigame.play(h.kind, { goat: 'Juniper' }); } catch (e) { res = { ok: true, quality: 0.5, tries: 1, skipped: true }; }
  G.ui.hands = null; begin();
  const rec = (G.S.hands = G.S.hands || {})[h.kind] = Object.assign({ times: 0, best: 0 }, (G.S.hands || {})[h.kind]);
  rec.times++; const better = res.quality > rec.best + 0.05 && rec.times > 1; rec.best = Math.max(rec.best, res.quality || 0);
  if (h.choice) { const opt = h.choice.options[h.choice.good || 0]; if (opt) fire(opt.then); }
  if (!res.skipped) {
    if (res.tries > 1 && rec.times === 1) say('<span class="dim">The ways that didn\'t work are part of it. Your hands will remember them.</span>');
    else if (better) say('<span class="dim">Better than last time. It\'s starting to live in your hands.</span>');
    else if (res.quality >= 0.85 && rec.times > 1) say('<span class="dim">You hardly have to think about it now.</span>');
    if (res.quality >= 0.85) G.S.flags['handsGood_' + h.kind] = true;
  }
  finish();
}
// a big moment: a question, a vision, a pause, someone arriving, a change in who you are, or a long passage
function bigEvent(ev) { const s = JSON.stringify(ev.do || ''); return /"(choice|vision|pause|act|companion|nameFriend|go)"/.test(s) || (ev.text || '').length >= 160; }
const OPINION = /make of it|would you call it|who were they/i;
// a vision belongs to its moment: it shows in the step its moment happens, or on the next visit
// to its place within a day. Never later, as a catch-up (an old save's past moments are let go).
function visionEvent(ev) { return /"(vision|pause)"/.test(JSON.stringify(ev.do || '')); }
function visionStale(ev) {
  const S = G.S;
  if (S.vReady[ev.id] === undefined) S.vReady[ev.id] = S.tick || 0;
  return (S.tick || 0) - S.vReady[ev.id] > 1;
}
// a page found with nothing else to it: after the first in a step, it goes quietly into the Notebook
function quietFind(ev) { return ev.room && ev.tag !== 'thread' && /class=\"found\"|class="found"/.test(ev.text || '') && !/"(choice|vision|pause|go|companion)"/.test(JSON.stringify(ev.do || '')) && /"skill"/.test(JSON.stringify(ev.do || '')); }
function pageGiving(ev) {
  const ids = []; const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (o.skill) arr(o.skill).forEach((x) => ids.push(x)); Object.values(o).forEach(walk); } };
  walk(ev.do || []);
  return ids.some((id) => !G.S.skills.includes(id) && ['story', 'voice', 'teaching'].includes((G.C.skills[id] || {}).source));
}
function checkEvents() {
  const S = G.S; const step = S.counts.steps || 0;
  if (!S.vReady) { S.vReady = {}; (cfg().events || []).forEach((e) => { if (visionEvent(e) && !(S.fired || {})[e.id] && test(e.if)) (S.fired = S.fired || {})[e.id] = true; }); } // an old save: moments already past stay past
  for (const ev of cfg().events || []) {
    if (visionEvent(ev) && !(S.fired || {})[ev.id] && test(ev.if) && visionStale(ev)) { (S.fired = S.fired || {})[ev.id] = true; continue; }
    if (G.ui.choice || G.ui.overlay || G.ui.hands) break; // one question at a time; the rest wait for the next step
    G.S.fired = G.S.fired || {};
    if (G.S.fired[ev.id]) continue;
    if (ev.room && ev.room !== G.S.room) continue;
    if (ev.deed && G.arrival) continue; // r9 time: found by doing something here, not by walking in
    if (G.S.flags.friendAway && /\{friend\}/i.test(ev.text || '') && !JSON.stringify(ev.if || '').includes('friendAway')) continue; // they're in town; it waits
    if (!test(ev.if)) continue;
    // things found in a place show at once (you might not come back soon); letters, visitors and questions wait their turn
    const big = !ev.room && bigEvent(ev);
    if (!ev.room && G.seasonTurned) continue; // the season turning is enough for one step; the rest comes next
    if (big && G.bigThisStep) continue; // something big already happened this step; this one waits
    if (ev.strange && typeof strangeWaits === 'function' && strangeWaits()) continue; // r8 story: one strange thing per trip or day; the rest wait
    const cued = ev.crisis && ev.cue && S.flags[ev.cue]; // its cue already was the day's trouble: the thing itself follows it
    if (ev.crisis && !cued && crisisWaits()) continue; // r13: one new trouble a day, a few steps apart; the rest wait their turn
    if (ev.scene && (G.bigThisStep || G.sceneStep)) continue; // r13: someone arriving is a scene of its own, never buried
    const ask = JSON.stringify(ev.do || '').match(/"prompt":\s*"((?:[^"\\]|\\.)*)"/);
    if (ask) {
      if (step - (S.counts.lastAsk !== undefined ? S.counts.lastAsk : -99) < 4) continue; // questions don't come back to back: four steps apart
      const lastOp = S.marks.lastOpinion !== undefined ? S.marks.lastOpinion : -99;
      if (OPINION.test(ask[1]) && (step - (S.counts.lastOpinion !== undefined ? S.counts.lastOpinion : -99) < 8 || (S.tick || 0) - lastOp < 2)) continue; // and opinions are asked rarely
    }
    // r10: journal pages found in a place come one to a step; the next waits for your next step here
    const pageEv = ev.room && ev.tag !== 'thread' && pageGiving(ev);
    if (pageEv && G.pageEvStep) continue;
    if (pageEv) G.pageEvStep = true;
    G.S.fired[ev.id] = true;
    if (ev.strange && typeof strangeMark === 'function') strangeMark(); // r8 story
    if (ev.crisis && !cued) crisisMark();
    if (quietFind(ev) && G.foundStep) { G.quietPages = true; run(ev.do); G.quietPages = false; continue; } // one find per step is told; the rest go quietly into the Notebook
    if (quietFind(ev)) G.foundStep = true;
    if (ev.text) say(ev.text);
    run(ev.do);
    if (ask && G.ui.choice) { S.counts.lastAsk = step; if (OPINION.test(ask[1])) { S.counts.lastOpinion = step; S.marks.lastOpinion = S.tick || 0; } }
    if (big) G.bigThisStep = true;
    if (ev.scene) { G.sceneStep = true; G.bigThisStep = true; break; } // r13: an arrival is its own scene: nothing else piles on this step
    if (ev.text && !ev.room && !ev.quiet) break; // letters and visitors come one at a time; things found in a place show at once
  }
}
/* Puzzles: only a few are open at once, and one is on your mind. Solve one and the land
   offers another. Walk away from one you're stuck on and turn to another; it waits for you.
   A puzzle the year has moved past fades without blame. */
function puzzleList() { return (cfg().puzzles || []).slice().sort((a, b) => (a.order || 50) - (b.order || 50)); }
function openPuzzles() { const pz = G.S.pz || {}; return puzzleList().filter((p) => pz[p.id] === 'open'); }
// waiting: on time (its own waiting test), or every step done and only the world left to answer
function pzWaiting(p) { if (p.waiting && test(p.waiting)) return true; const st = (p.steps || []).filter((x) => x.done); return st.length > 0 && st.every((x) => test(x.done)) && !test(p.done); }
function reachable(rid) {
  if (!rid || G.S.seen[rid]) return true;
  return Object.keys(G.S.seen).some((id) => { const r = G.C.rooms[id]; return r && (r.exits || []).some((e) => e.to === rid && test(e.show) && exitKnown(e, r)); });
}
function puzzleTick() {
  const S = G.S; S.pz = S.pz || {}; const ticks = (S.pzTicks = S.pzTicks || {});
  S.counts.pzGap = (S.counts.pzGap || 0) + 1;
  for (const p of openPuzzles()) {
    // each step you finish gets a quiet tick; anything you were waiting on says when it's ready
    (p.steps || []).forEach((st, i) => { const k = p.id + ':' + i; if (!ticks[k] && test(st.done)) { ticks[k] = 1; if (!test(p.done)) say(`<span class="dim">✓ ${fill(st.t)}</span>`); } });
    (p.cues || []).forEach((c, i) => { const k = p.id + ':cue' + i; if (!ticks[k] && test(c.if)) { ticks[k] = 1; say(`<span class="calling">${fill(c.text)}</span>`); } });
    if (test(p.done)) {
      S.pz[p.id] = 'done'; if (S.focus === p.id) S.focus = null;
      S.counts.solved = (S.counts.solved || 0) + 1;
      say(`<span class="solved">✦ ${fill(p.title)}</span>${p.doneText ? ' <span class="dim">' + fill(p.doneText) + '</span>' : ''}`);
      evolve(1, true); if (typeof sfx === 'function') sfx('skill');
    } else if (p.fades && test(p.fades) && (S.tick || 0) - ((S.pzOpenedAt || {})[p.id] ?? -99) >= 10) { // at least ten days to try
      S.pz[p.id] = 'faded'; if (S.focus === p.id) S.focus = null;
      say(`<span class="dim">${fill(p.fadeText || 'The year has moved on from ' + p.title.toLowerCase() + '. It goes back to being the land.')}</span>`);
    }
  }
  for (const p of puzzleList()) if (!S.pz[p.id] && p.opens && test(p.done) && test(p.opens)) S.pz[p.id] = 'done'; // already solved along the way
  // a steady few: one opens at a time, a little apart, and only where you can get to; never more than the cap at once
  const busy = openPuzzles().length;
  // r15: once a season's work is done (and you've been told), the land stops handing you new side mysteries in it: they keep for the next season
  const ix = phaseIndex(), quiet = ix >= (cfg().pzQuietFrom ?? 99) && ((S.seasonDue || {})[ix] !== undefined || S.waitWarned === ix || (ix === phases().length - 2 && S.marks.frostWarn !== undefined));
  // (a trouble that's happening, or the season's own work, still opens: config.pzLoud)
  const loud = cfg().pzLoud || [];
  if (S.flags.stoveLit && busy < (cfg().puzzleCap || 3) && (busy < 2 || S.counts.pzGap >= 3)) { // the first night is for fire; side mysteries wait
    const next = puzzleList().find((p) => !S.pz[p.id] && !(quiet && !loud.includes(p.id)) && test(p.opens) && !(p.fades && test(p.fades)) && reachable(p.where));
    // (a puzzle whose season has already passed never opens; one that opens gets at least ten days before it can fade)
    if (next) {
      S.pz[next.id] = 'open'; S.counts.pzGap = 0; G.ui.threadFresh = true;
      (S.pzOpenedAt = S.pzOpenedAt || {})[next.id] = S.tick || 0;
      (next.steps || []).forEach((st, i) => { if (test(st.done)) ticks[next.id + ':' + i] = 1; }); // already done before it opened: no stray tick later
      if (!S.focus) { S.focus = next.id; say(`<span class="calling">${threadNow() ? 'For when you have a moment' : 'On your mind now'}: <b>${fill(next.title)}</b>. ${fill(next.line || '')}</span>`); }
      else say(`<span class="calling dim">For when you have a moment: <b>${fill(next.title)}</b>.</span>`); // r8 story: quiet
    }
  }
  if (S.focus && (S.pz[S.focus] !== 'open' || !focusPuzzle())) S.focus = null; // a puzzle that left the game (old saves) lets go too
  // when the one on your mind is only waiting now, your mind is free for another (once, as it starts waiting)
  const fp = focusPuzzle();
  if (fp && pzWaiting(fp) && !ticks[fp.id + ':waitfree']) {
    ticks[fp.id + ':waitfree'] = 1;
    const other = openPuzzles().find((p) => p !== fp && !pzWaiting(p));
    if (other) { S.focus = other.id; say(`<span class="calling">${fill(fp.title)} is in the world's hands now. Your mind turns to <b>${fill(other.title)}</b>.</span>`); }
  }
  if (fp && !pzWaiting(fp)) delete ticks[fp.id + ':waitfree'];
  if (!S.focus && openPuzzles().length) { const f = openPuzzles().find((p) => !pzWaiting(p)) || openPuzzles()[0]; S.focus = f.id; say(`<span class="calling">Your mind turns to <b>${fill(f.title)}</b>.</span>`); }
}
// the Thread: the family's trail, one step at a time, with why it matters
function threadNow() {
  const q = G.S && (cfg().quests || []).find((x) => x.tag === 'thread'); if (!q || test(q.done)) return null;
  const open = (st) => test(st.show) && !test(st.done);
  const ready = (st) => !st.ready || test(st.ready); // r14: a step the year hasn't reached yet never leads the Next line
  // r9 time: a step marked lead (the winter fire, the cellar, the floor, the frost, the light) goes first once it shows;
  // earlier steps you haven't done yet stay open in the Thread, to do when you like. Nothing is ticked for you.
  let i = (q.steps || []).findIndex((st) => st.lead && open(st) && ready(st)); if (i < 0) i = (q.steps || []).findIndex((st) => open(st) && ready(st));
  if (i >= 0) return { i, step: q.steps[i] };
  const j = (q.steps || []).findIndex(open); if (j < 0) return null;
  // r14: only steps that can't be done yet: say so, and point at what the season is waiting on, and at Wait
  const st = q.steps[j], left = gateLeft();
  return { i: j + 0.5, step: { t: st.waitText || 'Not yet: ' + st.t, why: (st.waitWhy ? st.waitWhy + ' ' : '') + (left.length ? 'Meanwhile the season is waiting on ' + left.join(', ') + '. ' : '') + 'When the day has nothing more for you, Wait lets it go by.', done: st.done, waiting: true } };
}
function threadTick() {
  const S = G.S, tn = threadNow(), at = tn ? tn.i : -1;
  // r13: a thread step done is closed out loud, before the next one shows
  const q = (cfg().quests || []).find((x) => x.tag === 'thread'), was = q && S.threadAt !== undefined && S.threadAt >= 0 ? q.steps[S.threadAt] : null;
  if (was && at !== S.threadAt && test(was.done) && nextLineOn()) say(`<span class="solved threaddone">✓ ${fill(was.t).replace(/<[^>]+>/g, '')}</span>`);
  if (S.threadAt !== undefined && at !== S.threadAt && tn && nextLineOn()) { // r8 story: the plain Next line leads all game long; patterns show apart (r10: unless switched off)
    say(`<span class="calling next">Next: <b>${fill(tn.step.t)}</b>${tn.step.why ? ' <span class="dim">' + fill(tn.step.why) + '</span>' : ''}</span>`);
    G.ui.threadFresh = true; S.threadWhy = fill(tn.step.why || '');
  } else if (tn && at === S.threadAt && at % 1 && nextLineOn()) {
    // r15: a "not yet" Next names what the season still waits on; when that changes, say the new one, so it is never stale
    const sig = fill(tn.step.why || '');
    if (S.threadWhy !== undefined && S.threadWhy !== sig) say(`<span class="calling next">Next: <b>${fill(tn.step.t)}</b> <span class="dim">${sig}</span></span>`);
    S.threadWhy = sig;
  }
  if (S.threadAt !== at || !S.threadSince) S.threadSince = { tick: S.tick || 0, steps: S.counts.steps || 0, n: 0 };
  else if (tn) stallTick(tn);
  S.threadAt = at;
}
/* r9 time: a step of the Thread is only ever done by doing it. If you stall on one, the world nudges:
   an animal, a sound, a note, pointing at the thing (step.stall, or a line made from step.where). */
const STALL = ['Bigu trots past you with her tail up and sets off toward the {place}. At the edge of sight she stops and looks back, as if you were slow.',
  'A crow drops onto the fence post by the path to the {place} and calls three times, until you look that way.',
  'From the direction of the {place}, on the wind: a small sound, like something set down on purpose.'];
function stallTick(tn) {
  const S = G.S, ts = S.threadSince; if (G.ui.choice || G.ui.overlay) return;
  const days = (S.tick || 0) - ts.tick, steps = (S.counts.steps || 0) - ts.steps, k = ts.n + 1;
  const gap = Math.min(k, 3); // the first nudge after three days (or forty steps), then wider apart: never a nag
  if (days < 3 * gap && steps < 40 * gap) return;
  ts.n = k; ts.tick = S.tick || 0; ts.steps = S.counts.steps || 0;
  const st = tn.step; let t = '';
  if (st.where === S.room) t = st.stallHere && arr(st.stallHere).length ? arr(st.stallHere)[(k - 1) % arr(st.stallHere).length] : 'Something here is waiting on you. You feel it the way you feel someone looking.'; // r11: here, the nudge points at the thing
  else if (st.stall && arr(st.stall).length) t = arr(st.stall)[(k - 1) % arr(st.stall).length];
  else if (st.where && G.C.rooms[st.where]) {
    const place = plainName(G.C.rooms[st.where].name).replace(/^The /, '').toLowerCase();
    t = st.where === S.room ? 'Something here is waiting on you. You feel it the way you feel someone looking.' : STALL[(k - 1) % STALL.length].replace(/\{place\}/g, place);
  }
  if (t) say(`<span class="nudge">${fill(t)}</span>`);
}
function spoilTick() {
  (cfg().spoil || []).forEach((sp) => { if (has(sp.item) && test(sp.if)) { if (sp.text) say(sp.text); run(sp.do); } });
}
// what the puzzle on your mind is waiting on next, in a few words
function nextStep(p = focusPuzzle()) { const st = p && (p.steps || []).find((x) => test(x.show) && !test(x.done)); return st ? fill(st.t) : ''; }
/* Let time pass: for things that take days (a drying pot, a curing squash, bees at dusk). */
function waitAWhile() {
  begin();
  const S = G.S, idx = phaseIndex(), gate = (cfg().seasonGates || [])[idx];
  if (S.marks.frostWarn !== undefined) S.flags.frostWait = true;
  // r13: a wait never turns the season unless you were told so just now (the warning comes again if it was long ago: fifteen actions or more)
  const steps = S.counts.steps || 0, ready = gate && idx < phases().length - 2 && seasonReady(0);
  if (gate && idx < phases().length - 2 && (ready || seasonReady(1)) && !seasonHeld() && (S.waitWarnStep === undefined || steps - S.waitWarnStep > 15)) {
    S.waitWarned = idx; S.waitWarnStep = steps; if (!ready) S.seasonHold = Math.floor(S.tick || 0);
    const tn = threadNow();
    say(`<span class="dim">The light has a different slant today. If you let another day go by, ${phaseName()} is over. ${fill(((cfg().seasonDoneText || [])[idx]) || 'Anything you meant to do in it, do it now.')}${tn && !tn.step.waiting ? ' (Still open: ' + fill(tn.step.t) + ')' : ''} Or wait again, right away, and let it turn.</span>`);
    return finish();
  }
  // r14: the frost is told the night before, and told again if that was long ago, with what is still out in the weather
  if (gate && idx === phases().length - 2 && (ready || seasonReady(1)) && !seasonHeld() && (S.marks.frostWarn === undefined || (S.frostWarnStep !== undefined && steps - S.frostWarnStep > 15))) {
    if (S.marks.frostWarn === undefined) { S.marks.frostWarn = S.tick || 0; if (!ready) S.seasonHold = Math.floor(S.tick || 0); }
    S.frostWarnStep = steps; say(frostWarnText()); say('<span class="dim">Wait again, right away, and let it come.</span>');
    return finish();
  }
  advance(1); G.timeStep = true; S.dayPassedAt = S.tick; // r14: only this, a day let go on purpose, turns a season
  const inside = INDOOR.includes(G.S.room);
  say(`<span class="dim">You let the day go by, doing small things. ${inside ? 'Light moves across the floor.' : 'Shadows move across the ground.'}</span>`);
  finish();
}
function focusPuzzle() { return G.S && G.S.focus ? puzzleList().find((p) => p.id === G.S.focus) : null; }
function finish() {
  if (G.S && G.S.ended && !G.ui.overlay) G.ui.overlay = { kind: 'end', ending: G.S.endingId }; // the end stays the end
  if (G.S && G.S.flags.askName && !G.S.friend && !G.ui.overlay) G.ui.overlay = { kind: 'name' }; // someone is still at the gate, waiting to be named
  if (G.S && !G.ui.overlay && !G.ui.choice && G.paceTick) noticeMore();
  G.paceTick = false;
  if (G.S && G.out.length) G.S.counts.steps = (G.S.counts.steps || 0) + 1;
  if (G.ui.overlay || G.ui.choice) G.bigThisStep = true; // the step itself brought a big moment
  const season0 = G.S ? G.S.season : 0;
  if (G.S && G.S.started && !G.ui.overlay && !G.ui.choice) checkSeason();
  G.seasonTurned = !!(G.S && G.S.season !== season0);
  if (G.S && G.ui.choice) G.S.counts.lastAsk = G.S.counts.steps || 0; // a question from the step itself counts toward the spacing too
  if (G.S && G.S.started && !G.ui.overlay) spoilTick();
  if (G.S && !G.ui.overlay) checkEvents();
  if (G.S && G.morePages) { say(`<span class="skill page">✎ ${G.morePages === 1 ? 'Another page' : G.morePages + ' more pages'} added to your Notebook.</span>`); G.morePages = 0; }
  if (G.S && G.S.started && !G.ui.overlay && !G.ui.choice && !G.ui.hands && !G.sceneStep) puzzleTick(); // r13: not on a step someone arrived
  if (G.S && G.S.started && !G.ui.overlay && !G.ui.choice && !G.ui.hands) threadTick();
  if (G.S && G.S.started && !G.ui.overlay && !G.ui.choice && !G.ui.hands && typeof gripTick === 'function') gripTick();
  if (G.S && G.S.started && !G.ui.overlay && !G.ui.choice && !G.ui.hands) offerOutside();
  if (G.S && G.S.started && typeof colourTick === 'function') colourTick(); // r8 story: color returns as you understand
  if (G.out.length) { G.S.log.push(G.out.join(' ')); if (G.S.log.length > 120) G.S.log.shift(); }
  if (G.pendingAutosave && !G.ui.overlay) { save(); G.pendingAutosave = false; }
  G.bigThisStep = false; G.seasonTurned = false; G.crisisStep = false; G.sceneStep = false;
  render();
  if (G.ui.hands && typeof runHands === 'function') runHands();
}

function actHotspot(id) {
  G.paceTick = ['look', 'listen', 'stay'].includes(G.ui.verb) && !G.ui.sel; // looking around shows you more; taking and using don't
  const h = hotspots().find((x) => x.id === id);
  if (!h) return;
  const fr = G.S.fresh && G.S.fresh[G.S.room]; if (fr && fr.includes(id)) fr.splice(fr.indexOf(id), 1);
  if (G.ui.verb === 'go') return goVia(h);
  begin();
  if (id === PILE_ID) {
    if (G.ui.verb === 'use' && G.ui.sel) { const it = G.ui.sel; G.ui.sel = null; setDown(it); } else pileAction(G.ui.verb);
    return finish();
  }
  const sel = G.ui.sel;
  const verb = sel && (['take', 'open', 'close'].includes(G.ui.verb) || (G.ui.verb === 'ask' && useGone())) ? 'use' : G.ui.verb; // an item in hand is used on what you tap (once Use has gone, Ask holds it out)
  G.ui.sel = null; G.ui.confirmDrop = null;
  const acts = h.actions || {};
  let done;
  if (typeof gripUse === 'function') gripUse(verb);
  if (notYet(h, verb, sel)) { discover(id); return finish(); } // r13: a puzzle you can't solve yet says so, in words that change (r15: an entry with `items` holds things held out too)
  if (verb === 'use' && sel) {
    const uses = arr(acts.use || []);
    done = fire(uses.filter((u) => u.with !== '*'), sel) || fire((item(sel).on || {})[id]) || pour(sel) || fire(uses.filter((u) => u.with === '*'), sel);
    if (!done && item(sel).anyUse) done = fire((item(sel).actions || {}).use); // a whistle is blown wherever you are, whatever you point it at
    if (!done) say(refIn(dflt('useOn', h.name), 'item', item(sel).name));
  } else {
    // Open on something already open closes it; then the verb's own rules, then the ones it carries
    // (Ask carries Speak, and Take once Take lets go; Use carries Eat, and Make once Make lets go)
    const nf0 = Object.keys(G.S.flags).length;
    if (verb === 'open' && typeof openToggles === 'function' && openToggles(acts)) done = fire(acts.close);
    else done = fire(acts[verb]);
    // r10: a being verb that changes something (soften, release, stay, be) is a real act of letting go
    if (done && ['soften', 'release', 'stay', 'be'].includes(verb) && Object.keys(G.S.flags).length > nf0) G.letgoStep = true;
    if (!done && typeof fireCarried === 'function') done = fireCarried(verb, acts);
    if (['speak', 'ask'].includes(verb) && (cfg().people || []).includes(id) && (G.S.counts.pzAsk = (G.S.counts.pzAsk || 0) + 1) % 2 === 1) { const pn = puzzleNudge(); if (pn) say(`<b>${fill(plainName(h.name))}</b> ${PZ_VOICE[id] || 'thinks about it.'} ${fill(pn)}`); }
    if (!done && verb === 'ask' && (cfg().people || []).includes(id) && acts.speak) done = fire(acts.speak); // asking a person is speaking with them
    if (!done && ['listen', 'stay', 'soften', 'release', 'ask', 'be'].includes(verb)) { innerVerb(verb, h); done = true; }
    if (!done) say(dflt(verb, h.name));
  }
  checkSecret(h);
  discover(id);
  finish();
}

/* r13 flow: config.notYet = [{room, hs, verbs, ready, if?, lines, tail, do?}]. While `ready` is false, those verbs on
   that thing say honestly that something in you isn't ready yet, a little further each time, never the same line twice
   running: `lines` escalate once each, then `tail` turns over. `do` runs each time (a flag that you've met it). */
function notYet(h, verb, sel) {
  const S = G.S; const e = (cfg().notYet || []).find((n) => n.room === S.room && n.hs === h.id && (n.verbs || []).includes(verb) && (!sel || n.items) && test(n.if) && !test(n.ready));
  if (!e) return false;
  const k = 'ny_' + e.hs, n = S.counts[k] || 0, L = e.lines || [], T = e.tail || [];
  const t = n < L.length ? L[n] : T.length ? T[(n - L.length) % T.length] : L[L.length - 1];
  S.counts[k] = n + 1;
  // r15: an entry may say its own "not yet" (a season the year hasn't reached, rather than something in you)
  say(`${fill(t)}${n >= 1 ? ' <span class="dim notyet">(' + (e.why ? fill(e.why) : 'Not yet. Something in you isn\'t ready for this. It will wait.') + ')</span>' : ''}`);
  run(e.do);
  return true;
}
/* Go: tap a door, a gate or a path to walk through it. */
function goVia(h) {
  const r = room();
  const e = exits(r).find((x) => (x.via || []).includes(h.id) || (x.hidden && (x.hidden.by || []).length === 1 && x.hidden.by[0] === h.id));
  if (e) {
    if (!exitKnown(e, r)) { G.S.found = G.S.found || {}; G.S.found[r.id + '>' + e.to] = true; }
    return actExit(e.to);
  }
  // a thing named for a way you already know (the gatepost for "The gate") walks you there
  const named = knownExits(r).find((x) => {
    if ((x.via || []).length) return false;
    const w = plainName(x.label).replace(/^(down to the|down to|the)\s+/i, '').toLowerCase();
    return w && new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(fill(h.name));
  });
  if (named) return actExit(named.to);
  begin();
  if (h.actions && h.actions.goto && fire(h.actions.goto)) { discover(h.id); return finish(); } // r13: a thing you could walk to (the smoke behind the hill) answers Go
  const ways = knownExits(r).map((x) => x.label.toLowerCase());
  say(`You can't go through ${ref(h.name)}. ${ways.length ? `<span class="dim">From here: ${ways.join(', ')}.</span>` : ''}`);
  finish();
}
function actItem(id) {
  begin(); G.paceTick = false;
  if (typeof gripUse === 'function') gripUse(G.ui.verb);
  if (G.ui.verb !== 'take' || (G.ui.confirmDrop && G.ui.confirmDrop !== id)) G.ui.confirmDrop = null;
  const verb = G.ui.verb;
  const it = item(id);
  const acts = it.actions || {};
  if (!(verb === 'use' && G.ui.sel === id) && !(verb === 'ask' && G.ui.confirmSet === id)) G.ui.confirmSet = null;
  if (verb === 'use' && G.ui.sel && G.ui.sel !== id) {
    const a = G.ui.sel;
    G.ui.sel = null;
    if (!combine(a, id)) say(refIn(dflt('combine', it.name), 'item', item(a).name));
  } else if (verb === 'use' && G.ui.sel === id) {
    G.ui.sel = null;
    // Eat lives inside Use: a second tap on food eats it; once Take has let go, a second tap sets a thing down
    if (!fire(acts.use) && !(acts.eat && fire(acts.eat)) && !makeCarried(id, acts)) {
      if (typeof gripState === 'function' && gripState('take') === 'gone') {
        if (G.ui.confirmSet === id) { G.ui.confirmSet = null; setDown(id); }
        else { G.ui.confirmSet = id; say(`The ${it.name.toLowerCase()} doesn't do anything on its own. <span class="dim">(Use it on something, or Use it on itself once more to set it down here.)</span>`); }
      }
      else say(`You turn the ${it.name.toLowerCase()} over in your hands. Try using it on something.`);
    }
  } else if (verb === 'use') {
    G.ui.sel = id;
    const again = acts.eat && !acts.use && mergedInto('eat') ? 'again to eat it' : typeof gripState === 'function' && gripState('take') === 'gone' ? 'again to set it down here' : 'again';
    say(`Use the ${it.name.toLowerCase()} on what?${(G.S.counts.useTips = (G.S.counts.useTips || 0) + 1) <= 3 || again === 'again to eat it' ? ` <span class="dim">Tap something in the scene, another thing you carry, or the ${it.name.toLowerCase()} ${again}.</span>` : ''}`);
  } else if (verb === 'look') {
    if (it.mysteryUnknown || !fire(acts.look)) say(it.look || it.name);
  } else if (verb === 'make') {
    if (!fire(acts.make) && !make(id)) say(dflt('make', it.name));
  } else if (verb === 'take') {
    // Tapping something you carry picks it up in your hand, ready to use on what you tap next;
    // a second tap on it sets it down. Nothing vanishes by accident (the gate key!).
    if (G.ui.confirmDrop === id) { G.ui.confirmDrop = null; G.ui.sel = null; setDown(id); }
    else { G.ui.confirmDrop = id; G.ui.sel = id; say(`The ${it.name.toLowerCase()} in your hand. Tap what to use it on. <span class="dim">(Tap it again to set it down here.)</span>`); }
  } else if (verb === 'ask' && useGone() && !acts.ask) {
    // r9 depth: once Use has gone, Ask holds a thing out, and it goes where it's needed (puzzles stay solvable)
    if (G.ui.sel && G.ui.sel !== id) { const a = G.ui.sel; G.ui.sel = null; if (!combine(a, id)) say(refIn(dflt('combine', it.name), 'item', item(a).name)); }
    else if (G.ui.sel === id || G.ui.confirmSet === id) {
      G.ui.sel = null;
      if (!fire(acts.use) && !(acts.open && fire(acts.open)) && !makeCarried(id, acts)) {
        // r11: with Take and Use both gone, Ask is how a thing gets set down: one more ask and it waits in a pile here
        if (gripState('take') === 'gone' && G.ui.confirmSet === id) { G.ui.confirmSet = null; setDown(id); }
        else { itemBeing(verb, it, id); if (gripState('take') === 'gone') { G.ui.confirmSet = id; say('<span class="dim">(Ask it once more to set it down here.)</span>'); } }
      }
    }
    else { G.ui.sel = id; say(`You hold the ${it.name.toLowerCase()} out, open-handed. <span class="dim">Ask something, and it goes where it's needed.</span>`); }
  } else if (verb === 'release') {
    if (!fire(acts.release)) releaseItem(id);
  } else if (!fire(acts[verb])) {
    if (verb === 'ask' && typeof gripState === 'function' && gripState('open') === 'gone' && fire(acts.open)) { /* Ask carries Open */ }
    else if (['ask', 'stay', 'listen', 'soften', 'be'].includes(verb)) itemBeing(verb, it, id);
    else say(dflt(verb, it.name));
  }
  finish();
}
// r11: once Make has gone, the work it did on a thing you carry (a recipe, its own make) is still done: by Use on itself, or Ask
function makeCarried(id, acts) {
  if (typeof gripState !== 'function' || gripState('make') !== 'gone') return false;
  if (acts.make && fire(acts.make)) return true;
  if (!(G.C.items.recipes || []).some((r) => r.needs.includes(id))) return false;
  return make(id);
}
function useGone() { return typeof gripState === 'function' && gripState('use') === 'gone'; }
function combine(a, b) {
  for (const c of G.C.items.combos || []) {
    const [x, y] = c.items;
    if (((x === a && y === b) || (x === b && y === a)) && test(c.if)) { if (c.text) say(c.text); run(c.do); return true; }
  }
  return false;
}
function make(id) {
  const recipes = (G.C.items.recipes || []).filter((r) => r.needs.includes(id));
  if (!recipes.length) return false;
  for (const r of recipes) {
    const missing = r.needs.filter((n) => !has(n));
    if (missing.length) { say(`To make ${r.name.toLowerCase()} you also need: ${missing.map((m) => item(m).name.toLowerCase()).join(', ')}.`); continue; }
    if (r.friend && !G.S.friend) { say(r.needFriend || 'This is a two-person job.'); return true; }
    if (!test(r.if)) { say(r.notYet || 'Not yet.'); return true; }
    if (r.text) say(r.text);
    run(r.do);
    return true;
  }
  return true;
}

/* what your friend would say is next: the newest Thread note, or the first open step, in their voice */
/* About the puzzle on your mind: the riddle first, then only where to look, then (asked again) the plainer answer. */
function puzzleNudge() {
  const fp = focusPuzzle(); if (!fp || !fp.nudge || !fp.nudge.length || test(fp.done)) return null;
  const steps = (fp.steps || []).filter((x) => x.done && test(x.show));
  const begun = steps.some((x) => test(x.done)); const cur = steps.find((x) => !test(x.done));
  const tiers = [];
  if (!begun) tiers.push(fp.nudge[0]); // the riddle is for the start; once you're in it, talk about where you are
  // r11: "where" is said in their own words, never as the scene's own description, and not once you're already in it
  if (fp.where && fp.where !== G.S.room && G.C.rooms[fp.where] && !(begun && cur && cur.nudge)) { const rn = plainName(G.C.rooms[fp.where].name).replace(/^The /, '').toLowerCase(); tiers.push('"Whatever it is, it\'s waiting at the ' + rn + '."'); }
  if (cur && cur.nudge) tiers.push(cur.nudge); else if (!begun && fp.nudge[1]) tiers.push(fp.nudge[1]);
  const said = ((G.S.pzSaid = G.S.pzSaid || {})[fp.id] = G.S.pzSaid[fp.id] || []);
  const next = tiers.find((t) => !said.includes(t));
  if (!next) return null;
  said.push(next); return next;
}
// how each person comes at a puzzle: the same thought never arrives in the same voice twice
const PZ_VOICE = { wendall: 'turns it over like a board with a knot in it.', jeda: 'wipes her hands before she answers.', oli: 'hops from foot to foot. "I know. I know!" Then, slower:', berry: 'hums a bar, then stops.', trevor: 'tips his hat back and squints at it.', john: 'sets the steel down.', emma: 'doesn\'t look up from the ring.' };
function friendNudge() {
  if (G.S.flags.frostCame) return '"The circle. It\'s time."';
  const pzn = puzzleNudge(); if (pzn) { G.nudgeFresh = true; return pzn; }
  const qs = cfg().quests || [];
  for (const t of cfg().nudgeOrder || []) {
    const q = qs.find((x) => x.title === t);
    if (!q || !test(q.show) || (q.done && test(q.done) && t !== 'The Thread')) continue;
    const steps = (q.steps || []).filter((st) => test(st.show) && !test(st.done) && st.nudge);
    if (t === 'The Thread') {
      const waiting = (cfg().events || []).find((ev) => /^th\d+$/.test(ev.id) && !(G.S.fired || {})[ev.id] && ev.room && ev.room !== G.S.room && test(ev.if));
      if (waiting) return `"They always left a note where you'd just been working. Back in the ${plainName(room(waiting.room).name).replace(/^The /, '').toLowerCase()}, maybe?"`;
    }
    const st = t === 'The Thread' ? steps.pop() : steps[0];
    if (st && G.S.counts.talk_all % 6 === 5 && (cfg().seasonAsks || [])[phaseIndex()]) return '"' + cfg().seasonAsks[phaseIndex()] + '"';
    if (st) {
      if (st.where && st.where === G.S.room) return '"It\'s here. Somewhere right here. Look closely."';
      if (!Array.isArray(st.nudge)) return st.nudge;
      const key = 'nudge_' + t + ':' + st.t; const n = G.S.counts[key] || 0; G.S.counts[key] = n + 1;
      G.nudgeFresh = n < 2; // the riddle, then the plainer answer, before any small talk
      return st.nudge[Math.min(n, st.nudge.length - 1)];
    }
  }
  const ask = (cfg().seasonAsks || [])[phaseIndex()];
  return ask ? '"' + ask + '"' : null;
}
function actFriend() {
  begin();
  const verb = G.ui.verb;
  const r = room();
  const sel = G.ui.sel;
  G.ui.sel = null;
  if (G.S.flags.friendAway) { say(fill(cfg().friendAwayText || '{Friend} is away in town.')); return finish(); }
  if (verb === 'speak' || verb === 'ask') {
    const lines = (r.friend || []).filter((l) => test(l.if));
    G.nudgeFresh = false;
    const nudge = friendNudge(); const tn = G.S.counts.talk_all || 0; G.S.counts.talk_all = tn + 1;
    if (nudge && (G.nudgeFresh || tn % 2 === 0 || !lines.length)) {
      say(`<b>${G.S.friend}</b> thinks about it. ${fill(nudge)}`);
    } else if (lines.length) {
      const key = `talk_${r.id}`;
      const n = G.S.counts[key] || 0;
      const l = lines[n % lines.length];
      G.S.counts[key] = n + 1;
      say(`<b>${G.S.friend}:</b> ${l.text}`);
      run(l.do);
      const sp = `spirit_${r.id}_${phaseIndex()}`;
      if (!G.S.flags[sp]) { G.S.flags[sp] = true; meter('spirit', 1); }
    } else say(`${G.S.friend} smiles and keeps working beside you.`);
  } else if (verb === 'use' && sel) {
    if (!fire(((cfg().friendUse || {})[sel]))) say(`You offer ${G.S.friend} the ${item(sel).name.toLowerCase()}. "Hang on to it," they say. "You'll know where it goes."`);
  } else {
    say(fill((cfg().friendVerbs || {})[verb] || `${G.S.friend} raises an eyebrow.`));
  }
  finish();
}

function actExit(to) {
  begin(); G.paceTick = false;
  const e = exits().find((x) => x.to === to);
  if (!e) return finish();
  if (to === '_return') to = G.S.returnRoom || cfg().start;
  if (!test(e.if)) { say(e.blocked || 'You can\'t go that way yet.'); return finish(); }
  runAll(room().onLeave);
  if (G.ui.overlay && G.ui.overlay.kind === 'death') return finish();
  if (e.text) say(e.text);
  run(e.do);
  G.arrival = true; G.timeStep = true;
  enter(to);
  G.paceTick = (G.S.seen[to] || 0) > 1; // coming back to a place, you see a little more of it
  advance(e.time !== undefined ? e.time : (room().micro || (G.C.rooms[to] && G.C.rooms[to].micro) ? 0 : cfg().travelTime));
  finish();
}

function choose(i) {
  const ch = G.ui.choice;
  if (!ch) return;
  const o = ch.options.filter((x) => test(x.if))[i];
  G.ui.choice = null;
  begin();
  if (o.text && o.echo !== false && o.text.length <= 70) say(`<i>${fill(o.text)}</i>`); // long answers aren't read twice
  fire(o.then);
  finish();
}

function setFriendName(name) {
  const n = (name || '').trim().slice(0, 24) || cfg().friendDefaultName;
  G.S.friend = n;
  G.ui.overlay = null;
  begin();
  fire(cfg().friendJoins);
  finish();
}

/* ---------------- end of season ---------------- */
function evaluateEnd() {
  const w = cfg().win;
  const S = G.S;
  const STORE = { food: 'The cellar', water: 'Water put by', warmth: 'Wood and walls' };
  const checks = Object.entries(w.meters).map(([m, n]) => ({ label: `${STORE[m] || cfg().meters[m].label}: ${storeWord(m)}`, ok: S.meters[m] >= n }));
  (w.flags || []).forEach((f) => checks.push({ label: (w.flagLabels || {})[f] || f, ok: !!S.flags[f] }));
  if (w.friend) checks.push({ label: 'Your best friend beside you', ok: !!S.friend });
  const won = checks.every((c) => c.ok);
  const bonus = (cfg().bonusEndings || []).filter((b) => b.skills.every((s) => S.skills.includes(s)));
  return { checks, won, bonus };
}

/* ---------------- save / load ---------------- */
function save() {
  try { localStorage.setItem(saveKeyName(), JSON.stringify(G.S)); G.savedAt = Date.now(); } catch (e) { /* storage blocked */ }
}
// the midway copy keeps its own save, apart from the full game's
function saveKeyName() { return cfg().saveKey + (typeof window !== 'undefined' && window.HG_MIDSAVE ? '_midway' : ''); }
function loadSave() {
  try { const t = localStorage.getItem(saveKeyName()); if (t) return JSON.parse(t); } catch (e) { /* storage blocked */ }
  return midwaySave();
}
// A build can carry a prepared mid-year save (window.HG_MIDSAVE), for playing from the middle of the year.
function midwaySave() {
  if (typeof window === 'undefined' || !window.HG_MIDSAVE) return null;
  const S = JSON.parse(JSON.stringify(window.HG_MIDSAVE));
  S.rev = {}; // places you've been show everything they had
  Object.keys(S.seen || {}).forEach((rid) => { const r = G.C.rooms[rid]; if (r) S.rev[rid] = (r.hotspots || []).map((h) => h.id); });
  return S;
}

/* ---------------- r8 story: pacing the strange, and color as the game ----------------
   Self-contained. Content marks an event {"strange": true}; at most one strange thing happens
   per trip or per day: after one fires, the next waits until a new day AND you've walked
   somewhere (or eight steps have gone by). The others stay queued (their conditions still hold).
   Color: config.colour = {base, adds: [{when, add, text?}], perPattern, perGone, full, blue}.
   The world starts mostly pencil; each understanding adds color. S.colour only ever rises;
   when it rises the scene floods (ui.js colourRender) and a stop's text, if any, is said. */
/* r13 flow: troubles (an event marked crisis: a swarm, a sick goat, a stranger at the gate) come one a day: the next
   waits for a new day and at least six steps. Each has its own cue. */
function crisisWaits() {
  const S = G.S, m = S.crisis; if (G.crisisStep) return true;
  if (!m) return false;
  const gap = cfg().crisisGap || [1, 6]; // r14: [days, steps] between one new trouble and the next
  return !(Math.floor(S.tick || 0) >= m.day + gap[0] && (S.counts.steps || 0) - m.step >= gap[1]);
}
function crisisMark() { const S = G.S; G.crisisStep = true; S.crisis = { day: Math.floor(S.tick || 0), step: S.counts.steps || 0 }; (S.crisisLog = S.crisisLog || []).push(S.crisis); if (S.crisisLog.length > 40) S.crisisLog.shift(); }
function strangeDay() { return Math.floor((G.S.tick || 0) * (cfg().daysPerTick || 3)); }
function strangeWaits() {
  const S = G.S, m = S.strange; if (G.strangeStep) return true;
  if (!m) return false;
  const steps = (S.counts.steps || 0) - m.step;
  return !((strangeDay() > m.day && (S.strangeMoves || 0) > 0) || steps >= 8);
}
function strangeMark() { const S = G.S; G.strangeStep = true; S.strange = { day: strangeDay(), step: S.counts.steps || 0 }; S.strangeMoves = 0; }
function colourCfg() { return cfg().colour || null; }
function colourNow() {
  const c = colourCfg(), S = G.S; if (!c || !S) return 1;
  if (c.full && test(c.full)) return 1;
  let v = c.base || 0.3;
  (c.adds || []).forEach((a) => { if (test(a.when)) v += a.add || 0; });
  v += (c.perPattern || 0) * Object.keys(S.pat || {}).length;
  v += (c.perGone || 0) * Object.values(S.grip || {}).filter((x) => x === 'gone').length;
  return Math.max(0, Math.min(1, Math.round(v * 100) / 100));
}
function colourTick() {
  const S = G.S, c = colourCfg(); G.strangeStep = false;
  if (S.strangeRoom !== S.room) { S.strangeMoves = (S.strangeMoves || 0) + 1; S.strangeRoom = S.room; }
  if (!c) return;
  const told = (S.colourTold = S.colourTold || {});
  (c.adds || []).forEach((a, i) => { const k = a.id || String(i); if (!told[k] && test(a.when)) { told[k] = 1; if (a.text && S.colour !== undefined) say(`<span class="inkline">${fill(a.text)}</span>`); } });
  const v = colourNow();
  if (S.colour === undefined) { S.colour = v; return; }
  if (v > S.colour + 0.001) { G.ui.colourFlood = v - S.colour; S.colour = v; }
  const blue = !c.blue || test(c.blue);
  if (blue && !S.colourBlue) { S.colourBlue = true; if (S.colourBlueAt === undefined) { S.colourBlueAt = S.counts.steps || 0; G.ui.colourFlood = 0.3; } }
}
