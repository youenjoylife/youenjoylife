/* AFTERGLOW — engine
   A verb-driven, first-person adventure engine in the spirit of the old
   NES "MacVenture" games: pick a verb, then pick a thing.            */

const VERBS = [
  { id: 'look', label: 'LOOK' },
  { id: 'take', label: 'TAKE' },
  { id: 'open', label: 'OPEN' },
  { id: 'use',  label: 'USE'  },
  { id: 'talk', label: 'TALK' },
  { id: 'hit',  label: 'HIT'  },
  { id: 'go',   label: 'GO'   },
];

const SCENES = {};   // id -> scene
const ITEMS = {};    // id -> item
const GUIDE = {};    // id -> field guide page
const COMBOS = {};   // 'a+b' (sorted) -> fn
const DEATHS = {};   // id -> {title, text, lesson, guide}
const ACTS = {};     // n -> act config
const EVENTS = [];   // {id, act, when(S), fn()}

let S = null;          // live game state
let PREV = null;       // snapshot before the last action (for REWIND)
let OUT = [];          // messages produced by the current action
let ASK = null;        // active choice prompt
let UIX = { overlay: null, hover: null };

const SAVE_KEY = 'afterglow_save_v1';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function newState() {
  return {
    act: 1, day: 1, min: 5 * 60 + 12,
    scene: 'bedroom',
    inv: ['phone'],
    flags: {},
    stats: { water: 0, food: 6, health: 100, morale: 55 },
    community: 0,
    light: null, charge: {},
    guide: [], seen: {}, moves: 0, fired: [],
    verb: 'look', sel: null,
    log: [],
    started: false,
  };
}

/* ---------- content helpers (used by act files) ---------- */
function say(...t) { t.forEach((x) => { if (x) OUT.push(x); }); }
function flag(k) { return S.flags[k]; }
function set(k, v = true) { S.flags[k] = v; }
function inc(k, n = 1) { S.flags[k] = (S.flags[k] || 0) + n; return S.flags[k]; }
function has(i) { return S.inv.includes(i); }
function give(i, quiet) {
  if (!ITEMS[i]) { console.warn('no item', i); return; }
  if (!has(i)) {
    S.inv.push(i);
    if (!quiet) OUT.push(`<span class="got">+ ${ITEMS[i].name}</span>`);
    sfx('get');
  }
}
function lose(i) {
  S.inv = S.inv.filter((x) => x !== i);
  if (S.light === i) S.light = null;
  if (S.sel === i) S.sel = null;
}
function stat(k, d, quiet) {
  const before = S.stats[k];
  const max = (k === 'health' || k === 'morale') ? 100 : 999;
  S.stats[k] = clamp(Math.round((before + d) * 10) / 10, 0, max);
  const real = Math.round((S.stats[k] - before) * 10) / 10;
  if (!quiet && real !== 0) {
    const names = { water: 'gal water', food: 'days food', health: 'health', morale: 'morale' };
    OUT.push(`<span class="${real > 0 ? 'up' : 'down'}">${real > 0 ? '+' : ''}${real} ${names[k]}</span>`);
  }
  if (k === 'health' && S.stats.health <= 0) die('worn');
}
function community(n) {
  S.community += n;
  if (n > 0) OUT.push(`<span class="up">+${n} community</span>`);
  else if (n < 0) OUT.push(`<span class="down">${n} community</span>`);
}
function learn(id) {
  if (!GUIDE[id]) { console.warn('no guide', id); return; }
  if (!S.guide.includes(id)) {
    S.guide.push(id);
    OUT.push(`<span class="guide-note" data-guide="${id}">FIELD GUIDE +1: ${GUIDE[id].title}</span>`);
    sfx('learn');
  }
}
function tick(mins) {
  S.min += mins;
  while (S.min >= 24 * 60) { S.min -= 24 * 60; S.day += 1; }
}
function setTime(day, h, m = 0) { S.day = day; S.min = h * 60 + m; }
function hour() { return S.min / 60; }
function isNight() { const h = hour(); return h < 6.5 || h >= 19.75; }
function lightOn() {
  return !!(S.light && has(S.light) && (S.charge[S.light] === undefined || S.charge[S.light] > 0 || S.charge[S.light] === Infinity));
}
function setLight(id, charge) {
  S.light = id;
  if (charge !== undefined) S.charge[id] = charge;
}
function go(id, quiet) {
  const sc = SCENES[id];
  if (!sc) { console.warn('no scene', id); return; }
  S.scene = id;
  S.seen[id] = (S.seen[id] || 0) + 1;
  if (quiet) return;
  const dark = sceneDark(sc);
  OUT.push(`<b class="scene-title">${resolve(sc.name)}</b>`);
  if (dark && !lightOn()) {
    OUT.push(resolve(sc.darkDesc) || 'It is pitch black. You can hear your own heartbeat. You will need a light, or the sun.');
  } else {
    const d = (S.seen[id] === 1 && sc.first) ? resolve(sc.first) : resolve(sc.desc);
    if (d) OUT.push(d);
  }
  if (sc.enter) sc.enter();
}
function sceneDark(sc) { return typeof sc.dark === 'function' ? sc.dark() : !!sc.dark; }
function resolve(v, ...a) { return typeof v === 'function' ? v(...a) : v; }

function ask(prompt, options) {
  ASK = { prompt, options: options.filter((o) => !o.show || o.show()) };
}
function die(id) {
  const d = DEATHS[id] || DEATHS.worn;
  S.dead = id;
  UIX.overlay = { kind: 'death', id, d };
  sfx('death');
}
function card(cfg) { UIX.overlay = { kind: 'card', ...cfg }; }

/* ---------- action dispatch ---------- */
const DEFAULTS = {
  look: (n) => `It's ${an(n)}. Nothing unusual. Well, nothing more unusual than the end of the world.`,
  take: (n) => pick([`You can't take the ${n}. It's staying right here.`, `The ${n} is not coming with you.`, `You tug at the ${n}. Nope.`]),
  open: (n) => pick([`The ${n} doesn't open.`, `You look for a way to open the ${n}. There isn't one.`]),
  use: (n) => pick([`You can't think of a way to use the ${n} right now.`, `Using the ${n} doesn't seem to do anything.`]),
  talk: (n) => pick([`The ${n} has nothing to say. You worry a little that you asked.`, `You say hello to the ${n}. Silence.`, `"Hey there, ${n}." No reply. Rude.`]),
  hit: (n) => pick([`You smack the ${n}. Your hand hurts. The ${n} is fine.`, `Violence is rarely a survival strategy. Especially against a ${n}.`, `You give the ${n} a good whack. Nothing happens, but you feel slightly better.`]),
  go: (n) => `You can't walk into the ${n}.`,
};
function an(n) { return (/^[aeiou]/i.test(n) ? 'an ' : 'a ') + n; }

function snapshot() { return JSON.stringify(S); }

function beginAction() {
  PREV = snapshot();
  OUT = [];
}
function endAction(mins = 4) {
  tick(mins);
  S.moves += 1;
  const sc = SCENES[S.scene];
  // light drain in dark places
  if (sc && sceneDark(sc) && lightOn() && S.charge[S.light] !== Infinity && S.charge[S.light] !== undefined) {
    S.charge[S.light] -= 1;
    if (S.charge[S.light] === 5) OUT.push(`<span class="down">Your ${ITEMS[S.light].name.toLowerCase()} is getting dim.</span>`);
    if (S.charge[S.light] <= 0) {
      OUT.push(`<span class="down">Your ${ITEMS[S.light].name.toLowerCase()} fades out. Darkness rushes back in.</span>`);
      if (ITEMS[S.light].onEmpty) ITEMS[S.light].onEmpty();
      S.light = null;
    }
  }
  for (const ev of EVENTS) {
    if (ev.act !== S.act || S.fired.includes(ev.id)) continue;
    try { if (ev.when()) { S.fired.push(ev.id); ev.fn(); } } catch (e) { console.error(e); }
  }
  logOut();
  autosave();
}
function logOut() {
  if (OUT.length) {
    S.log.push(OUT.join(' '));
    if (S.log.length > 80) S.log.splice(0, S.log.length - 80);
  }
}

function sceneObjects(sc) {
  const base = resolve(sc.objects) || {};
  const more = sc.more ? (resolve(sc.more) || {}) : {};
  const o = Object.assign({}, base, more);
  Object.keys(o).forEach((k) => { if (o[k] === null) delete o[k]; });
  return o;
}
function objectsOf(sc) {
  const o = sceneObjects(sc);
  return Object.entries(o).filter(([, ob]) => !ob.show || ob.show());
}
function objName(ob) { return resolve(ob.name); }

function doVerb(verb, id, item) {
  const sc = SCENES[S.scene];
  const ob = sceneObjects(sc)[id];
  if (!ob) return;
  const n = objName(ob).toLowerCase();
  beginAction();
  sfx('click');
  let mins = 4;
  const dark = sceneDark(sc) && !lightOn();
  if (dark && !ob.glow && !ob.exit) {
    if (Math.random() < 0.25) {
      say(pick([
        'You shuffle forward in the dark and stub your toe on something hard. OW.',
        'Your foot finds a LEGO. Of course it does. Somewhere, a family legend begins.',
        'You bonk your knee on something. Darkness is a terrible roommate.',
      ]));
      stat('health', -2);
    } else {
      say(pick([
        'It is too dark to see. Your hands find only shapes.',
        'You can\'t make anything out. You need light before you poke around.',
        'Pitch black. You could be touching a toaster or a tiger.',
      ]));
    }
    endAction(2); return render();
  }
  let h;
  if (verb === 'use' && item) {
    h = ob.with && (ob.with[item] || ob.with['*']);
    if (!h) {
      const it = ITEMS[item];
      h = (it && it.on && it.on[id]) || null;
    }
    if (!h) h = () => pick([
      `Using the ${ITEMS[item].name.toLowerCase()} on the ${n} doesn't do anything useful.`,
      `You try the ${ITEMS[item].name.toLowerCase()} on the ${n}. Nope. Think about what each one actually does.`,
      `That's creative, but the ${ITEMS[item].name.toLowerCase()} and the ${n} don't go together.`,
    ]);
  } else if (verb === 'go') {
    if (ob.exit) { h = () => tryExit(resolve(ob.exit)); mins = 3; }
    else h = ob.go || (() => DEFAULTS.go(n));
  } else {
    h = ob[verb];
  }
  if (h === undefined) h = () => DEFAULTS[verb](n);
  const r = typeof h === 'function' ? h(item) : h;
  if (typeof r === 'string') say(r);
  if (typeof r === 'number') mins = r;
  endAction(mins);
  render();
}

function tryExit(to) {
  const sc = SCENES[S.scene];
  const ex = (resolve(sc.exits) || []).find((e) => e.to === to);
  if (ex && ex.gate) {
    const msg = ex.gate();
    if (msg) { say(msg); return; }
  }
  go(to);
}

function doExit(to) {
  beginAction();
  sfx('step');
  tryExit(to);
  endAction(3);
  render();
}

function doItem(id) {
  const it = ITEMS[id];
  if (!it) return;
  beginAction();
  sfx('click');
  let r;
  if (S.sel) {
    const a = S.sel; S.sel = null;
    if (a === id) {
      r = it.use ? it.use() : `You fiddle with the ${it.name.toLowerCase()}. Try using it ON something.`;
    } else if (id === 'self') {
      const ia = ITEMS[a];
      r = ia.self ? ia.self() : (ia.use ? ia.use() : `You can't use the ${ia.name.toLowerCase()} on yourself.`);
    } else {
      const key = [a, id].sort().join('+');
      const c = COMBOS[key];
      r = c ? c(a, id) : pick([
        `You try combining the ${ITEMS[a].name.toLowerCase()} and the ${it.name.toLowerCase()}. Nothing clicks.`,
        `The ${ITEMS[a].name.toLowerCase()} and the ${it.name.toLowerCase()} don't go together.`,
      ]);
    }
  } else if (id === 'self') {
    r = S.verb === 'look' ? selfLook() : (S.verb === 'hit' ? 'You slap yourself on the cheek. Okay. You are definitely awake. This is really happening.' :
      S.verb === 'talk' ? pick(['"Breathe. One thing at a time," you tell yourself. It helps a little.', '"You can do this," you whisper. Pepper agrees.']) :
        'Select USE, then an item, then tap YOU to use it on yourself.');
  } else {
    const v = S.verb;
    if (v === 'look') r = resolve(it.look) || it.name;
    else if (v === 'use') {
      S.sel = id;
      r = `Use the ${it.name.toLowerCase()} on what? Tap a target, tap YOU, or tap the ${it.name.toLowerCase()} again to just use it.`;
    } else if (v === 'take') r = `The ${it.name.toLowerCase()} is already in your pack.`;
    else if (v === 'open') r = it.open ? it.open() : `You can't open the ${it.name.toLowerCase()}.`;
    else if (v === 'talk') r = it.talk ? resolve(it.talk) : `You talk to the ${it.name.toLowerCase()}. Grandma Rosa watches you, worried.`;
    else if (v === 'hit') r = it.hit ? resolve(it.hit) : `You whack the ${it.name.toLowerCase()} against your palm. That helped no one.`;
    else if (v === 'go') r = 'You can\'t walk into something in your pack.';
  }
  if (typeof r === 'string') say(r);
  if (!S.sel) endAction(r === undefined ? 4 : 3); else logOut();
  render();
}

function selfLook() {
  const h = S.stats.health, m = S.stats.morale;
  const hp = h > 80 ? 'You feel strong.' : h > 50 ? 'You\'re sore and tired.' : h > 25 ? 'You feel awful. Your body is sending urgent memos.' : 'You are in bad shape. Be careful.';
  const mp = m > 70 ? 'The family is in good spirits.' : m > 40 ? 'Everyone is holding it together.' : 'Spirits are low. People need hope as much as water.';
  const worn = [flag('shoes') && 'sturdy shoes', flag('layers') && 'warm wool layers'].filter(Boolean);
  return `That's you. ${hp} ${mp}${worn.length ? ' You\'re wearing ' + worn.join(' and ') + '.' : ''}`;
}

function choose(i) {
  if (!ASK) return;
  const o = ASK.options[i];
  beginAction();
  sfx('click');
  ASK = null;
  const r = o.fn ? o.fn() : undefined;
  if (typeof r === 'string') say(r);
  endAction(2);
  render();
}

/* ---------- save / load ---------- */
function autosave() {
  try { localStorage.setItem(SAVE_KEY, snapshot()); if (PREV) localStorage.setItem(SAVE_KEY + '_prev', PREV); } catch (e) { /* storage may be blocked */ }
}
function loadPrev() {
  try { return localStorage.getItem(SAVE_KEY + '_prev'); } catch (e) { return null; }
}
function loadSave() {
  try { const t = localStorage.getItem(SAVE_KEY); return t ? JSON.parse(t) : null; } catch (e) { return null; }
}
function rewind() {
  if (!PREV) return;
  const keep = S.guide.slice();
  S = JSON.parse(PREV);
  keep.forEach((g) => { if (!S.guide.includes(g)) S.guide.push(g); });
  UIX.overlay = null; ASK = null; OUT = ['<i>Time folds back on itself. You blink. You are standing right where you were, a moment before. Let\'s not do that again.</i>'];
  autosave();
  render();
}

/* ---------- acts ---------- */
function startAct(n) {
  S.act = n;
  S.sel = null;
  const a = ACTS[n];
  OUT = [];
  a.start();
  logOut();
  autosave();
}
function goalsOf(n = S.act) { return (ACTS[n] && ACTS[n].goals) || []; }

/* ---------- sound (tiny square-wave blips) ---------- */
let AC = null, MUTED = false;
try { MUTED = localStorage.getItem('afterglow_mute') === '1'; } catch (e) { /* ignore */ }
function sfx(kind) {
  if (MUTED) return;
  try {
    if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)();
    const seq = {
      click: [[660, 0.03]], step: [[220, 0.04], [180, 0.04]], get: [[523, 0.06], [784, 0.08]],
      learn: [[523, 0.07], [659, 0.07], [784, 0.07], [1046, 0.12]], death: [[330, 0.18], [262, 0.18], [196, 0.18], [131, 0.4]],
      act: [[392, 0.12], [523, 0.12], [659, 0.12], [784, 0.3]],
    }[kind] || [[440, 0.05]];
    let t = AC.currentTime;
    seq.forEach(([f, d]) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'square'; o.frequency.value = f;
      g.gain.setValueAtTime(0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02);
      t += d;
    });
  } catch (e) { /* audio unavailable */ }
}
