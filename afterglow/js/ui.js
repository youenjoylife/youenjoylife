/* AFTERGLOW — rendering & input */

const $ = (s) => document.querySelector(s);

function render() {
  const root = $('#game');
  if (!S || !S.started) { renderTitle(); return; }
  root.classList.remove('is-title');
  const sc = SCENES[S.scene];
  const a = ACTS[S.act];
  $('#act-name').textContent = `ACT ${['I', 'II', 'III', 'IV'][S.act - 1]} · ${a.title}`;
  $('#clock').textContent = `DAY ${S.day} · ${fmtTime(S.min)}`;

  // scene
  const dark = sceneDark(sc);
  const lit = lightOn();
  let svg = `<svg viewBox="0 0 320 200" class="scene-svg" shape-rendering="crispEdges" role="img" aria-label="${esc(resolve(sc.name))}">`;
  try { svg += sc.draw(); } catch (e) { console.error(e); svg += R(0, 0, 320, 200, '#300'); }
  svg += heat();
  if (sc.tint) svg += resolve(sc.tint) || '';
  if (dark) {
    if (lit) {
      svg += `<defs><radialGradient id="torch" cx="50%" cy="58%" r="55%"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".93"/></radialGradient></defs>`;
      svg += R(0, 0, 320, 200, 'url(#torch)', 'class="torch"');
    } else {
      svg += R(0, 0, 320, 200, '#000', 'opacity=".95"');
    }
  }
  // hotspots
  const objs = objectsOf(sc);
  for (const [id, ob] of objs) {
    const hidden = dark && !lit && !ob.glow && !ob.exit;
    if (hidden) continue;
    const [x, y, w, h] = resolve(ob.at);
    svg += `<rect class="hs${ob.exit ? ' hs-exit' : ''}" data-id="${id}" x="${x}" y="${y}" width="${w}" height="${h}" tabindex="0" role="button" aria-label="${esc(objName(ob))}"><title>${esc(objName(ob))}</title></rect>`;
    if (dark && !lit && (ob.glow || ob.exit)) svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${ob.exit ? '#5a5a8a' : '#38ff9c'}" stroke-dasharray="2 2" opacity=".6" pointer-events="none"/>`;
  }
  svg += '</svg>';
  $('#scene').innerHTML = svg;
  $('#scene-label').textContent = resolve(sc.name);
  $('#hover-label').textContent = '';

  // exits
  const ex = (resolve(sc.exits) || []).filter((e) => !e.show || e.show());
  $('#exits').innerHTML = ex.map((e) => `<button class="exit" data-to="${e.to}">${e.dir || '›'} ${esc(e.label || resolve(SCENES[e.to].name))}</button>`).join('');

  // verbs
  $('#verbs').innerHTML = VERBS.map((v) => `<button class="verb${S.verb === v.id ? ' on' : ''}" data-verb="${v.id}" aria-pressed="${S.verb === v.id}">${v.label}</button>`).join('');

  // inventory
  const invHTML = S.inv.map((id) => {
    const it = ITEMS[id];
    if (!it) return '';
    const lightCls = (S.light === id && lightOn()) ? ' lit' : '';
    const ch = (S.light === id && S.charge[id] !== undefined && S.charge[id] !== Infinity) ? `<span class="charge">${Math.max(0, S.charge[id])}</span>` : '';
    return `<button class="item${S.sel === id ? ' sel' : ''}${lightCls}" data-item="${id}" title="${esc(it.name)}">${icon(...(it.icon || ['box']))}<span>${esc(it.name)}</span>${ch}</button>`;
  }).join('');
  $('#inv').innerHTML = `<button class="item you" data-item="self" title="You">${icon('you', '#c84a4a')}<span>YOU</span></button>` + invHTML;
  $('#use-hint').textContent = S.sel ? `USE ${ITEMS[S.sel].name.toUpperCase()} ON…` : (S.verb === 'use' ? 'USE: pick an item, or tap a thing in the scene' : `${S.verb.toUpperCase()}: tap something`);
  $('#use-hint').classList.toggle('active', !!S.sel);

  // stats
  const st = S.stats;
  const need = a.waterNeed || 12;
  $('#stats').innerHTML = [
    meter('WATER', `${fmtN(st.water)} gal`, Math.min(1, st.water / need), '#29adff', `Stored water. Your family needs about 4 gallons a day.`),
    meter('FOOD', `${fmtN(st.food)} days`, Math.min(1, st.food / 14), '#ffa300', 'Days of food for the family.'),
    meter('HEALTH', `${Math.round(st.health)}`, st.health / 100, '#ff004d', 'How the family is holding up physically.'),
    meter('MORALE', `${Math.round(st.morale)}`, st.morale / 100, '#38ff9c', 'Hope, humor, and togetherness.'),
    `<div class="stat small"><b>GUIDE</b><span>${S.guide.length}/${Object.keys(GUIDE).length}</span></div>`,
  ].join('');

  // message box
  let msg = OUT.map((t) => `<p>${t}</p>`).join('');
  if (ASK) {
    msg += `<p class="ask-q">${ASK.prompt}</p><div class="choices">${ASK.options.map((o, i) => `<button class="choice" data-choice="${i}">${o.t}</button>`).join('')}</div>`;
  }
  $('#msg').innerHTML = msg || '<p class="dim">…</p>';
  $('#msg').scrollTop = 0;
  root.classList.toggle('asking', !!ASK);

  renderOverlay();
}

function meter(label, val, frac, color, tip) {
  return `<div class="stat" title="${esc(tip)}"><b>${label}</b><span>${val}</span><i><em style="width:${Math.round(clamp(frac, 0, 1) * 100)}%;background:${color}"></em></i></div>`;
}
function fmtTime(m) {
  let h = Math.floor(m / 60), mm = Math.floor(m % 60);
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(mm).padStart(2, '0')} ${ap}`;
}
function fmtN(n) { return Number.isInteger(n) ? n : n.toFixed(1); }
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/* ---------- overlays ---------- */
function renderOverlay() {
  const ov = $('#overlay');
  const o = UIX.overlay;
  if (!o) { ov.hidden = true; ov.innerHTML = ''; return; }
  ov.hidden = false;
  if (o.kind === 'death') {
    const d = o.d;
    ov.innerHTML = `<div class="panel death">
      <div class="skull">${deathArt()}</div>
      <h2>${d.title}</h2>
      <p>${d.text}</p>
      <div class="lesson"><b>WHAT REALLY HAPPENS</b><p>${d.lesson}</p></div>
      <p class="dim">It's a sad thing that your adventure has ended here. Luckily, this is a game, and time is negotiable.</p>
      <div class="row"><button class="big" id="btn-rewind">REWIND ONE MOMENT</button></div>
    </div>`;
    if (d.guide) { d.guide.forEach((g) => { if (!S.guide.includes(g)) S.guide.push(g); }); }
  } else if (o.kind === 'card') {
    ov.innerHTML = `<div class="panel card">
      ${o.eyebrow ? `<div class="eyebrow">${o.eyebrow}</div>` : ''}
      <h2>${o.title}</h2>
      ${o.art ? `<div class="card-art">${o.art}</div>` : ''}
      <div class="card-body">${o.body}</div>
      <div class="row"><button class="big" id="btn-card">${o.button || 'CONTINUE'}</button></div>
    </div>`;
  } else if (o.kind === 'guide') {
    ov.innerHTML = guideHTML(o.open);
  } else if (o.kind === 'goals') {
    const gs = goalsOf().filter((g) => !g.show || g.show());
    ov.innerHTML = `<div class="panel goals"><h2>${ACTS[S.act].title}</h2><p class="dim">${ACTS[S.act].tagline || ''}</p><ul>${gs.map((g) => `<li class="${g.done() ? 'done' : ''}${g.optional ? ' opt' : ''}"><span>${g.done() ? '■' : '□'}</span>${g.t}${g.optional ? ' <em>(optional)</em>' : ''}</li>`).join('')}</ul>
      ${ACTS[S.act].hint ? `<div class="lesson"><b>GRANDMA ROSA SAYS</b><p>${resolve(ACTS[S.act].hint)}</p></div>` : ''}
      <div class="row"><button class="big" data-close>BACK TO IT</button></div></div>`;
  } else if (o.kind === 'log') {
    ov.innerHTML = `<div class="panel log"><h2>Journal</h2><div class="log-list">${S.log.slice().reverse().map((l) => `<p>${l}</p>`).join('')}</div><div class="row"><button class="big" data-close>CLOSE</button></div></div>`;
  } else if (o.kind === 'menu') {
    ov.innerHTML = `<div class="panel menu"><h2>Menu</h2>
      <p class="dim">Your game saves itself after every move, in this browser only.</p>
      <div class="col">
        <button class="big" data-close>RESUME</button>
        <button class="big" id="btn-sound">${MUTED ? 'SOUND: OFF' : 'SOUND: ON'}</button>
        <button class="big" id="btn-howto">HOW TO PLAY</button>
        ${o.confirm ? `<p class="warn">Start over from the very beginning? Field Guide pages are kept.</p><button class="big danger" id="btn-restart-yes">YES, START OVER</button>` : `<button class="big" id="btn-restart">NEW GAME</button>`}
      </div></div>`;
  } else if (o.kind === 'howto') {
    ov.innerHTML = `<div class="panel howto"><h2>How to play</h2>${HOWTO}<div class="row"><button class="big" data-close>GOT IT</button></div></div>`;
  }
}

function guideHTML(open) {
  const cats = {};
  Object.entries(GUIDE).forEach(([id, g]) => { (cats[g.cat] = cats[g.cat] || []).push([id, g]); });
  const sel = open && GUIDE[open] && S.guide.includes(open) ? GUIDE[open] : null;
  let list = '';
  for (const [cat, arr] of Object.entries(cats)) {
    const got = arr.filter(([id]) => S.guide.includes(id)).length;
    list += `<h3>${cat} <span>${got}/${arr.length}</span></h3><ul>`;
    list += arr.map(([id, g]) => S.guide.includes(id)
      ? `<li><button class="gl${open === id ? ' on' : ''}" data-g="${id}">${g.title}</button></li>`
      : `<li class="locked">??? <em>${g.hint || 'Not yet discovered'}</em></li>`).join('');
    list += '</ul>';
  }
  const page = sel ? `<article><div class="eyebrow">${sel.cat}</div><h2>${sel.title}</h2>${sel.text}${sel.fact ? `<div class="fact"><b>DID YOU KNOW?</b> ${sel.fact}</div>` : ''}${sel.src ? `<p class="src">Source: ${sel.src}</p>` : ''}</article>`
    : `<article class="empty"><h2>The Family Field Guide</h2><p>Every page here is real-world knowledge. You earn pages by exploring, asking, experimenting, and sometimes by failing spectacularly.</p><p>You have found <b>${S.guide.length}</b> of <b>${Object.keys(GUIDE).length}</b> pages. Pick one on the left to read it.</p></article>`;
  return `<div class="panel guide"><div class="guide-wrap"><nav>${list}</nav>${page}</div><div class="row"><button class="big" data-close>CLOSE BOOK</button></div></div>`;
}

function deathArt() {
  return `<svg viewBox="0 0 32 32" width="96" height="96" shape-rendering="crispEdges">${R(8, 4, 16, 14, C.white)}${R(6, 8, 20, 8, C.white)}${R(10, 9, 4, 4, C.ink)}${R(18, 9, 4, 4, C.ink)}${R(15, 14, 2, 2, C.ink)}${R(10, 18, 12, 5, C.white)}${R(12, 19, 1, 4, C.ink)}${R(15, 19, 1, 4, C.ink)}${R(18, 19, 1, 4, C.ink)}${R(4, 26, 24, 2, C.wine)}</svg>`;
}

/* ---------- title ---------- */
function renderTitle() {
  const root = $('#game');
  root.classList.add('is-title');
  const saved = loadSave();
  $('#overlay').hidden = true;
  $('#title').innerHTML = `
    <div class="title-art">${titleArt()}</div>
    <h1>AFTER<span>GLOW</span></h1>
    <p class="sub">A family survival adventure</p>
    <div class="col">
      ${saved && saved.started ? `<button class="big" id="btn-continue">CONTINUE · DAY ${saved.day}</button>` : ''}
      <button class="big" id="btn-new">${saved && saved.started ? 'NEW GAME' : 'BEGIN'}</button>
      <button class="big ghost" id="btn-howto-t">HOW TO PLAY</button>
    </div>
    <p class="fine">Every survival fact in this game is real. Every death is a lesson. Every lesson is a page in your Field Guide.</p>`;
}
function titleArt() {
  const sv = S; S = S || newState();
  const old = { act: S.act, min: S.min }; S.act = 1; S.min = 4 * 60;
  const g = `<svg viewBox="0 0 320 120" shape-rendering="crispEdges">${sky(0, 0, 320, 120, 'tsk')}${R(0, 96, 320, 24, '#0a0a14')}${prop.house(120, 70, 80, 30, '#1a1830', '#0e0d1a', { lit: false })}${prop.pine(40, 66, 0.9)}${prop.pine(270, 62, 1.1)}${R(0, 100, 320, 20, '#07060c')}</svg>`;
  S.act = old.act; S.min = old.min; S = sv;
  return g;
}

const HOWTO = `
<ol class="howto-list">
  <li><b>Pick a verb</b> (LOOK, TAKE, OPEN, USE, TALK, HIT, GO), then <b>tap something</b> in the picture or your pack.</li>
  <li><b>USE</b> an item, then tap a target: a thing in the scene, another item (to combine), or <b>YOU</b> (to eat, drink, or wear it). Tap the same item twice to just use it.</li>
  <li>Walk with the <b>exit buttons</b> under the picture, or GO on a doorway.</li>
  <li>Dark rooms hide everything. Find a light. Lights run down.</li>
  <li><b>TALK</b> to your family often. They know things, and they need you.</li>
  <li>Check <b>GOALS</b> when you're stuck. Read the <b>GUIDE</b> to learn the real science behind everything.</li>
  <li>You can die. Quite a lot, actually. Each death teaches the real reason, and you can rewind.</li>
</ol>`;

/* ---------- input wiring ---------- */
function wire() {
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, .hs');
    if (!t) return;
    if (t.id === 'btn-new') { const keep = (loadSave() || {}).guide || []; S = newState(); S.guide = keep.slice(); S.started = true; startAct(1); sfx('act'); return render(); }
    if (t.id === 'btn-continue') { S = loadSave(); PREV = loadPrev(); OUT = ['<i>You pick up where you left off.</i>']; if (S.dead && DEATHS[S.dead]) { UIX.overlay = { kind: 'death', id: S.dead, d: DEATHS[S.dead] }; } return render(); }
    if (t.id === 'btn-howto-t' || t.id === 'btn-howto') { UIX.overlay = { kind: 'howto' }; if (!S) S = newState(); if (!S.started) { $('#overlay').hidden = false; } return renderOverlayOnly(); }
    if (t.id === 'btn-rewind') return rewind();
    if (t.id === 'btn-card') { const o = UIX.overlay; UIX.overlay = null; OUT = []; if (o.next) { o.next(); logOut(); autosave(); } return render(); }
    if (t.id === 'btn-sound') { MUTED = !MUTED; try { localStorage.setItem('afterglow_mute', MUTED ? '1' : '0'); } catch (er) { /* ignore */ } return renderOverlay(); }
    if (t.id === 'btn-restart') { UIX.overlay = { kind: 'menu', confirm: true }; return renderOverlay(); }
    if (t.id === 'btn-restart-yes') { const keep = S.guide.slice(); S = newState(); S.guide = keep; S.started = true; UIX.overlay = null; startAct(1); return render(); }
    if (t.hasAttribute('data-close')) { UIX.overlay = null; return S && S.started ? render() : renderOverlayOnly(); }
    if (t.dataset.g) { UIX.overlay = { kind: 'guide', open: t.dataset.g }; return renderOverlay(); }
    if (t.id === 'btn-guide') { UIX.overlay = { kind: 'guide', open: S.guide[S.guide.length - 1] }; return renderOverlay(); }
    if (t.id === 'btn-goals') { UIX.overlay = { kind: 'goals' }; return renderOverlay(); }
    if (t.id === 'btn-log') { UIX.overlay = { kind: 'log' }; return renderOverlay(); }
    if (t.id === 'btn-menu') { UIX.overlay = { kind: 'menu' }; return renderOverlay(); }
    if (!S || !S.started || UIX.overlay) return;
    if (t.dataset.choice !== undefined) return choose(+t.dataset.choice);
    if (ASK) return; // must answer first
    if (t.dataset.verb) { S.verb = t.dataset.verb; S.sel = null; sfx('click'); return render(); }
    if (t.dataset.item) return doItem(t.dataset.item);
    if (t.dataset.to) return doExit(t.dataset.to);
    if (t.classList.contains('hs')) {
      const id = t.dataset.id;
      if (S.sel) { const it = S.sel; S.sel = null; return doVerb('use', id, it); }
      return doVerb(S.verb, id);
    }
  });
  document.addEventListener('dblclick', (e) => {
    const t = e.target.closest('.hs-exit');
    if (t && S && S.started && !ASK && !UIX.overlay) doVerb('go', t.dataset.id);
  });
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest('.hs');
    const hl = $('#hover-label');
    if (!hl) return;
    if (t) {
      const ob = sceneObjects(SCENES[S.scene])[t.dataset.id];
      hl.textContent = ob ? `${S.sel ? 'USE ' + ITEMS[S.sel].name.toUpperCase() + ' ON ' : S.verb.toUpperCase() + ' '}${objName(ob).toUpperCase()}` : '';
    } else if (!e.target.closest('#scene')) hl.textContent = '';
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && UIX.overlay && !['death', 'card'].includes(UIX.overlay.kind)) { UIX.overlay = null; render(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('hs')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    if (!S || !S.started || UIX.overlay || ASK || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    const i = '1234567'.indexOf(e.key);
    if (i >= 0) { S.verb = VERBS[i].id; S.sel = null; render(); }
  });
}
function renderOverlayOnly() { renderOverlay(); }

function boot() {
  wire();
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) { try { hot.snapshot(() => ({ s: S })); } catch (e) { /* ignore */ } }
  const start = (data) => {
    S = (data && data.s && data.s.started) ? data.s : newState();
    render();
  };
  if (hot && hot.ready) hot.ready(start); else start(hot && hot.data ? hot.data : {});
}
window.addEventListener('DOMContentLoaded', boot);
window.GAME = { get S() { return S; }, doVerb, doItem, doExit, choose, startAct, render, SCENES, ITEMS, GUIDE, ACTS };
