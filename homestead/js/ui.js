/* Homestead Gate — drawing and input */

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* what you came to believe about the family, beside what everyone else believed */
function beliefsHtml(end) {
  const bs = G.S.beliefs || [];
  if (!bs.length) return '';
  const n = { trust: 0, doubt: 0, open: 0 }; bs.forEach((b) => { n[b.stance] = (n[b.stance] || 0) + 1; });
  const lean = n.trust > n.doubt + n.open ? 'You came to see them as good people, seen through other people\'s fears.'
    : n.doubt > n.trust + n.open ? 'You never quite trusted them. They would have told you to keep asking.'
    : 'You let them be more than one thing. That may be as close to the truth as anyone came.';
  const rows = bs.map((b) => `<li><b>${esc(b.who)}</b>${b.held ? `<em>${esc(b.held)}</em>` : ''}<span>You said: ${esc(b.you)}</span></li>`).join('');
  return `<h3>${end ? 'What you came to believe' : 'What you believe so far'}</h3><ul class="beliefs">${rows}</ul>${end ? `<p class="final-line" style="font-size:18px">${lean}</p><p class="dim">"Don't take my word, or anyone's, as the ultimate truth. Question everything." — Yoshua</p>` : ''}`;
}

/* the year's ripples: each thing a choice set moving, in order, grouped by season */
function ripplesHtml(title) {
  const rs = G.S.ripples || [];
  if (!rs.length) return '';
  let last = '', out = '';
  rs.forEach((r) => { if (r.phase !== last) { out += `<li class="rp-phase">${esc(r.phase)}</li>`; last = r.phase; } out += `<li>${r.text}</li>`; });
  return `<h3>${esc(title)}</h3><p class="dim">Nothing here is right or wrong. Each thing you did moved other things. Next year the land will roll differently.</p><ul class="ripples">${out}</ul>`;
}

/* Verbs arrive as you need them, the way the game teaches. */
function verbsNow() { return cfg().verbs.filter((v) => (!v.act || (G.S.act || 1) >= v.act) && test(v.if)); }
function newVerbs() {
  G.S.verbsKnown = G.S.verbsKnown || {};
  const fresh = verbsNow().filter((v) => !G.S.verbsKnown[v.id]);
  const first = Object.keys(G.S.verbsKnown).length === 0;
  fresh.forEach((v) => { G.S.verbsKnown[v.id] = true; });
  if (!first && fresh.length) {
    const v = fresh[fresh.length - 1];
    G.out.push(`<span class="newverb">New: <b>${esc(v.label)}</b>. ${v.learn || ''}</span>`);
    if (typeof toast === 'function') setTimeout(() => toast(`New: ${v.label}. ${v.learn || ''}`), 50);
    G.ui.verbFlash = v.id;
  }
}

/* ---------- pencil and ink ----------
   A place you haven't learned yet is drawn in pencil: color drained, paper showing
   through, light hatching. What you can touch right now stays in color. */
const INK = { url: null };
function inkIn(shapes, holes) {
  const zoom = $('#zoom'); if (!zoom) return;
  const svg = pencilWrap(paint(enrich(shapes).concat([{ brush: 'vignette' }]), 1536, 1024, 'wcs', ' width="1536" height="1024"'), holes || []);
  try { const prev = INK.url; if (prev) setTimeout(() => URL.revokeObjectURL(prev), 6000); INK.url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); } catch (e) { return; }
  zoom.querySelectorAll('.inkold').forEach((n) => n.remove());
  const old = document.createElement('img'); old.className = 'paint inkold'; old.alt = ''; old.src = INK.url;
  const life = $('#life'); zoom.insertBefore(old, life || null);
  setTimeout(() => old.remove(), 3400);
  if (typeof sfx === 'function') try { sfx('phase'); } catch (e) { /* sound off */ }
}

/* ---------- arrival card: the place's name and one line that sets the scene ---------- */
const CARD = { key: null, t: null };
function sceneCard(r, force) {
  const key = G.S.room + ':' + (G.S.seen[G.S.room] || 0);
  if (!force && CARD.key === key) return;
  CARD.key = key;
  let el = $('#card');
  if (!el) { el = document.createElement('div'); el.id = 'card'; el.setAttribute('aria-hidden', 'true'); el.addEventListener('pointerdown', (e) => { e.stopPropagation(); el.classList.remove('on'); }); $('#scene').appendChild(el); }
  const where = r.micro ? 'Inside, very small' : phaseName();
  el.innerHTML = `<small>${esc(where)}</small><b>${esc(r.name)}</b>${G.ui.hint ? `<p>${G.ui.hint}</p>` : ''}`;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
  clearTimeout(CARD.t);
  const ms = 2600 + Math.min(4200, (G.ui.hint || '').length * 45);
  CARD.t = setTimeout(() => el.classList.remove('on'), ms);
}

/* ---------- main render ---------- */
function render() {
  const S = G.S;
  const game = $('#game');
  if (!S || !S.started) { renderTitle(); return; }
  game.classList.remove('is-title');
  const r = room();
  const c = cfg();

  // scene
  const shapes = (r.art || []).slice();
  hotspots(r).forEach((h) => (h.art || []).forEach((a) => shapes.push(a)));
  const tint = (c.phaseTints || [])[phaseIndex()];
  if (tint && !r.micro) shapes.push({ rect: [0, 0, 1536, 1024], fill: tint, opacity: 0.1, r: 0, noEdge: true });
  const act = S.act || 1;
  if (!r.micro && act === 3) shapes.push({ rect: [0, 0, 1536, 1024], fill: '#ffd88a', opacity: 0.12, r: 0, noEdge: true });
  if (!r.micro && act >= 4) shapes.push({ brush: 'glow', x: 768, y: 360, r: 900, color: act >= 5 ? '#fff6e0' : '#f0e4ff', o: act >= 5 ? 0.45 : 0.3, id: 'actglow' + act });
  if (r.mood === 'mystery') shapes.push({ rect: [0, 0, 1536, 1024], fill: '#5a6488', opacity: 0.14, r: 0, noEdge: true });
  const asleep = !r.micro && !awake(r);
  let hs = '<svg viewBox="0 0 1536 1024" class="hot" preserveAspectRatio="xMidYMid slice">';
  hotspots(r).forEach((h) => {
    const [x, y, w, hh] = h.rect;
    hs += `<rect class="hs" data-id="${h.id}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="18" tabindex="0" role="button" aria-label="${esc(h.name)}"><title>${esc(h.name)}</title></rect>`;
  });
  hs += '</svg>';
  let img = $('#paintimg');
  if (!img) { $('#zoom').innerHTML = '<img id="paintimg" class="paint" alt=""><div id="life" aria-hidden="true"></div><div id="hotlayer"></div>'; img = $('#paintimg'); }
  // the first time a place is seen awake, its pencil drawing fills in with color
  G.S.inked = G.S.inked || {};
  const inkNow = !asleep && !r.micro && !G.S.inked[r.id];
  if (inkNow) { G.S.inked[r.id] = true; inkIn(shapes, r.wake ? (r.colorHoles || (r.early ? hotspots(r).filter((h) => r.early.includes(h.id)).map((h) => h.rect) : [])) : []); }
  const url = r.image ? r.image : sceneImage(shapes, asleep ? (r.colorHoles || hotspots(r).map((h) => h.rect)) : null);
  if (url) img.src = url;
  img.alt = r.name;
  const marks = MARKS.on ? hotspots(r).map((h) => { const [x, y, w, hh] = h.rect; return `<button class="hs mk" data-id="${h.id}" style="left:${((x + w / 2) / 15.36).toFixed(2)}%;top:${((y + hh / 2) / 10.24).toFixed(2)}%;--dl:${((x * 7 + y * 3) % 50) / 10}s" tabindex="-1" aria-hidden="true"><i></i><span>${esc(h.name)}</span></button>`; }).join('') : '';
  $('#hotlayer').innerHTML = hs + marks;
  lifeLayer(r);
  sceneCard(r);
  game.classList.toggle('micro', !!r.micro);
  game.classList.toggle('asleep', asleep);
  [1, 2, 3, 4, 5].forEach((n) => game.classList.toggle('act-' + n, (S.act || 1) === n));
  const bl = $('#being'); if (bl) bl.textContent = being();
  if (ZOOM.room !== G.S.room) { ZOOM.room = G.S.room; zoomReset(); litMarks(4500); }
  if (SND.started) { SND.room = G.S.room; setAmbience((r.ambient || defaultAmbience(r)).filter((a) => typeof a === 'string' || test(a.if)).map((a) => (typeof a === 'string' ? a : a.sound)).concat(!r.micro && (S.act || 1) >= 3 ? ['aura'] : []).concat(!r.micro && (S.act || 1) >= 4 ? ['bells'] : [])); }
  $('#room-name').textContent = r.name;
  const sb = $('#b-sound'); if (sb) { sb.textContent = !SND.music ? 'Music off' : (SND.ctx && SND.ctx.state !== 'running' ? 'Tap for music' : 'Music on'); sb.setAttribute('aria-pressed', SND.music); }
  $('#hover').textContent = '';

  // exits
  const kn = knownExits(r); const unknown = exits(r).length - kn.length;
  $('#exits').innerHTML = kn.map((e) => `<button class="exit${test(e.if) ? '' : ' locked'}" data-to="${e.to}">${esc(e.label)}</button>`).join('')
    + (unknown ? `<button class="exit unknown" data-hidden-hint="1" title="Look around: touching things reveals new places">${unknown === 1 ? 'One path not yet found' : unknown + ' paths not yet found'}</button>` : '');

  // verbs
  newVerbs();
  $('#verbs').innerHTML = verbsNow().map((v) => `<button class="verb${G.ui.verb === v.id ? ' on' : ''}${G.ui.verbFlash === v.id ? ' fresh' : ''}" data-verb="${v.id}" aria-pressed="${G.ui.verb === v.id}">${v.label}</button>`).join('');

  // inventory: config.inventorySlots, heavy items span two
  let used = 0;
  let inv = S.inv.map((id) => {
    const it = item(id); const size = it.size || 1; used += size;
    return `<button class="slot full${size > 1 ? ' wide' : ''}${G.ui.sel === id ? ' sel' : ''}" data-item="${id}" title="${esc(it.name)}">${glyph(it)}<span>${esc(it.name)}</span></button>`;
  }).join('');
  for (let i = used; i < c.inventorySlots; i++) inv += '<div class="slot empty" aria-hidden="true"></div>';
  $('#inv').innerHTML = inv;
  $('#inv-count').textContent = `${used}/${c.inventorySlots}`;
  $('#hint').textContent = G.ui.sel ? `What do you want to use the ${item(G.ui.sel).name.toLowerCase()} on?` : hintFor(G.ui.verb);
  $('#hint').classList.toggle('active', !!G.ui.sel);

  // friend
  $('#friend').hidden = !S.friend;
  if (S.friend) $('#friend').innerHTML = `${friendFace()}<span><b>${esc(S.friend)}</b><em>${S.flags.friendAway ? 'Away in town' : 'Your best friend'}</em></span>`;
  $('#friend').classList.toggle('away', !!S.flags.friendAway);

  // meters + season clock
  $('#meters').innerHTML = Object.entries(c.meters).map(([k, m]) => `<div class="meter" title="${esc(m.tip || '')}"><i class="m-${k}">${meterIcon(k)}</i><span>${k === 'spirit' && (S.act || 1) >= 3 ? 'Presence' : m.label}</span><b>${S.meters[k]}</b><div class="pips">${Array.from({ length: m.max }, (_, i) => `<em class="${i < S.meters[k] ? 'on m-' + k : ''}"></em>`).join('')}</div></div>`).join('');
  $('#clock').innerHTML = seasonClock();
  const hm = $('#hudmeters'); if (hm) hm.innerHTML = hudMeters();
  hudClasses();
  if (!HUD.full && !HUD.left) setTimeout(autoLandscape, 0);

  // text window
  let html = G.out.map((t) => `<p>${t}</p>`).join('');
  const ch = G.ui.choice;
  if (ch) {
    const opts = ch.options.filter((o) => test(o.if));
    html += `<p class="ask">${fill(ch.prompt)}</p><div class="choices">${opts.map((o, i) => `<button class="choice" data-choice="${i}">${fill(o.text)}</button>`).join('')}</div>`;
  }
  $('#text').innerHTML = html || '<p class="dim">…</p>';
  textFold(!!ch);
  game.classList.toggle('asking', !!ch);
  renderOverlay();
}
function defaultAmbience(r) { return (r.art && r.art[0] && r.art[0].rect && r.art[0].rect[3] === 1024 && r.id !== 'cellar') ? ['wind', 'birds'] : ['room']; }

/* ---------- pinch / wheel / button zoom on the scene ---------- */
const ZOOM = { z: 1, lz: 1, x: 0, y: 0, room: null, pts: new Map(), start: null, moved: 0, suppress: false, settle: null, pan: false };
const HUD = { full: false, pack: false, hide: false, realFs: false, side: false, left: false };
// Sideways mode: on a phone held upright (or with rotation locked) the whole game is drawn
// turned 90 degrees, so turning the phone gives a wide landscape farm. Pointer positions
// are mapped back into the game's own (rotated) coordinates.
function sideways() { return HUD.full && HUD.side && innerHeight > innerWidth; }
function toLocal(x, y) { return sideways() ? { x: y, y: innerWidth - x } : { x, y }; }
function viewDims() { return sideways() ? { w: innerHeight, h: innerWidth } : { w: innerWidth, h: innerHeight }; }
function isPhone() { return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600; }
// The picture is sized in pixels to cover the scene box (in the normal layout the box is
// already 3:2, so cover = fit). While pinching we scale with a cheap transform; once you
// stop, it's laid out again at the zoomed size so the browser repaints it crisp.
function zoomBase() {
  const box = sideways() ? { left: 0, top: 0, width: innerHeight, height: innerWidth } : $('#scene').getBoundingClientRect();
  const cover = Math.max(box.width / 1536, box.height / 1024) || 1;
  const contain = Math.min(box.width / 1536, box.height / 1024) || cover;
  return { box, w: 1536 * cover, h: 1024 * cover, zmin: HUD.full ? Math.min(1, contain / cover) : 1 };
}
function zoomApply() {
  const el = $('#zoom'); if (!el) return;
  const b = zoomBase();
  ZOOM.z = Math.max(b.zmin, Math.min(4, ZOOM.z));
  ZOOM.lz = Math.max(b.zmin, Math.min(4, ZOOM.lz));
  const cw = b.w * ZOOM.z, ch = b.h * ZOOM.z;
  ZOOM.x = cw <= b.box.width ? (b.box.width - cw) / 2 : Math.min(0, Math.max(b.box.width - cw, ZOOM.x));
  ZOOM.y = ch <= b.box.height ? (b.box.height - ch) / 2 : Math.min(0, Math.max(b.box.height - ch, ZOOM.y));
  ZOOM.pan = cw > b.box.width + 1 || ch > b.box.height + 1;
  el.style.width = `${b.w * ZOOM.lz}px`; el.style.height = `${b.h * ZOOM.lz}px`;
  el.style.transform = `translate(${ZOOM.x}px, ${ZOOM.y}px) scale(${ZOOM.z / ZOOM.lz})`;
  $('#scene').classList.toggle('zoomed', ZOOM.pan);
  $('#scene').classList.toggle('roomy', cw >= 760);
  const lvl = $('#zoom-level'); if (lvl) lvl.textContent = Math.abs(ZOOM.z - 1) > 0.01 ? `${ZOOM.z.toFixed(1)}×` : '';
  clearTimeout(ZOOM.settle);
  if (Math.abs(ZOOM.lz - ZOOM.z) > 0.01) ZOOM.settle = setTimeout(() => { ZOOM.lz = ZOOM.z; zoomApply(); }, 160);
}
function zoomAt(factor, cx, cy) {
  const b = zoomBase();
  const l = toLocal(cx, cy);
  const px = l.x - b.box.left, py = l.y - b.box.top;
  const nz = Math.max(b.zmin, Math.min(4, ZOOM.z * factor));
  const k = nz / ZOOM.z;
  ZOOM.x = px - (px - ZOOM.x) * k; ZOOM.y = py - (py - ZOOM.y) * k; ZOOM.z = nz;
  zoomApply();
}
function zoomReset() {
  const b = zoomBase();
  ZOOM.z = 1; ZOOM.lz = 1; ZOOM.x = (b.box.width - b.w) / 2; ZOOM.y = (b.box.height - b.h) / 2;
  zoomApply();
}
function wireZoom() {
  const sc = $('#scene');
  sc.addEventListener('pointerdown', (e) => {
    ZOOM.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ZOOM.pts.size === 1) { ZOOM.moved = 0; ZOOM.suppress = false; }
    if (ZOOM.pts.size === 2) { const [a, b] = [...ZOOM.pts.values()]; ZOOM.start = { d: Math.hypot(a.x - b.x, a.y - b.y), z: ZOOM.z }; }
  });
  sc.addEventListener('pointermove', (e) => {
    if (!ZOOM.pts.has(e.pointerId)) return;
    const prev = ZOOM.pts.get(e.pointerId);
    const cur = { x: e.clientX, y: e.clientY };
    ZOOM.pts.set(e.pointerId, cur);
    if (ZOOM.pts.size === 2 && ZOOM.start) {
      const [a, b] = [...ZOOM.pts.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const target = ZOOM.start.z * d / Math.max(1, ZOOM.start.d);
      zoomAt(target / ZOOM.z, (a.x + b.x) / 2, (a.y + b.y) / 2);
      ZOOM.moved += 10; ZOOM.suppress = true;
    } else if (ZOOM.pts.size === 1 && ZOOM.pan) {
      const lp = toLocal(prev.x, prev.y), lc = toLocal(cur.x, cur.y);
      const dx = lc.x - lp.x, dy = lc.y - lp.y;
      ZOOM.moved += Math.abs(dx) + Math.abs(dy);
      if (ZOOM.moved > 8) { ZOOM.suppress = true; ZOOM.x += dx; ZOOM.y += dy; zoomApply(); }
    }
  });
  const up = (e) => { ZOOM.pts.delete(e.pointerId); if (ZOOM.pts.size < 2) ZOOM.start = null; };
  sc.addEventListener('pointerup', up); sc.addEventListener('pointercancel', up); sc.addEventListener('pointerleave', up);
  sc.addEventListener('click', (e) => { if (ZOOM.suppress) { e.stopPropagation(); e.preventDefault(); ZOOM.suppress = false; } }, true);
  // taps on bare ground (hotspot taps are routed here from the main click handler)
  sc.addEventListener('click', (e) => { if (e.target.closest('.zoom-ctl, .hs, button')) return; sceneTap(e, nearHotspot(e.clientX, e.clientY)); });
  // press and hold opens the action wheel (the phone-friendly way)
  sc.addEventListener('pointerdown', (e) => {
    clearTimeout(HOLD.t);
    if (e.target.closest('.zoom-ctl') || ZOOM.pts.size > 1 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    HOLD.x = e.clientX; HOLD.y = e.clientY;
    const hit = e.target.closest('.hs');
    const id = hit ? hit.dataset.id : nearHotspot(e.clientX, e.clientY);
    HOLD.t = setTimeout(() => {
      if (ZOOM.pts.size !== 1 || ZOOM.moved > 8 || !G.S || !G.S.started || G.ui.overlay || G.ui.choice) return;
      ZOOM.suppress = true; clearTimeout(TAP.timer); TAP.t = 0;
      if (navigator.vibrate) try { navigator.vibrate(12); } catch (err) { /* no buzz */ }
      const l = toLocal(HOLD.x, HOLD.y); openRing(l.x, l.y, id);
    }, 480);
  });
  const cancelHold = (e) => { if (e.type !== 'pointermove' || Math.hypot(e.clientX - HOLD.x, e.clientY - HOLD.y) > 10) clearTimeout(HOLD.t); };
  sc.addEventListener('pointermove', cancelHold); sc.addEventListener('pointerup', cancelHold); sc.addEventListener('pointercancel', cancelHold);
  sc.addEventListener('contextmenu', (e) => { if (matchMedia('(pointer: coarse)').matches) e.preventDefault(); });
  sc.addEventListener('dblclick', (e) => e.preventDefault());
  sc.addEventListener('wheel', (e) => { if (!(e.ctrlKey || e.metaKey || ZOOM.pan || HUD.full)) return; e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
  window.addEventListener('resize', () => { hudClasses(); zoomApply(); closeRing(); setTimeout(autoLandscape, 50); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && HUD.realFs) { HUD.realFs = false; if (HUD.full) setFull(false); } });
  document.addEventListener('webkitfullscreenchange', () => { if (!document.webkitFullscreenElement && HUD.realFs) { HUD.realFs = false; if (HUD.full) setFull(false); } });
}

/* ---------- single tap acts, double tap opens the action wheel ---------- */
const TAP = { t: 0, x: 0, y: 0, id: null, timer: null };
const DOUBLE_MS = 300;
function sceneTap(e, hsId) {
  if (!G.S || !G.S.started || G.ui.overlay || G.ui.choice) return;
  const now = performance.now();
  const dbl = now - TAP.t < DOUBLE_MS && Math.hypot(e.clientX - TAP.x, e.clientY - TAP.y) < 40;
  clearTimeout(TAP.timer);
  if (dbl) { const id = hsId || TAP.id; TAP.t = 0; TAP.id = null; const l = toLocal(e.clientX, e.clientY); return openRing(l.x, l.y, id); }
  if (hsId && !ringOpen()) ripple(e.clientX, e.clientY, hsId);
  if (!hsId) {
    litMarks(3500);
    const r = room();
    if (!awake(r) && !r.micro && !TAP.pencilTold) { TAP.pencilTold = true; toast('This part is still pencil. The things in color are the ones you can learn about now. As you learn, the rest fills in.'); }
  }
  const wasOpen = ringOpen();
  closeRing();
  TAP.t = now; TAP.x = e.clientX; TAP.y = e.clientY; TAP.id = hsId;
  if (hsId && !wasOpen) TAP.timer = setTimeout(() => { TAP.t = 0; actHotspot(hsId); }, DOUBLE_MS - 40);
}
// Markers light up (with names) for a few seconds, then fade to faint rings.
let LIT_T = null;
function litMarks(ms) { const sc = $('#scene'); if (!sc) return; sc.classList.add('marks-lit'); clearTimeout(LIT_T); LIT_T = setTimeout(() => sc.classList.remove('marks-lit'), ms); }
function ringOpen() { const r = $('#ring'); return r && !r.hidden; }
function closeRing() { const r = $('#ring'); if (r && !r.hidden) { r.hidden = true; r.innerHTML = ''; } }
function openRing(cx, cy, hsId, sub) {
  const ring = $('#ring'); if (!ring) return;
  const S = G.S; const c = cfg();
  const h = hsId ? hotspots().find((x) => x.id === hsId) : null;
  const verbs = verbsNow();
  let petals = []; let title; let list = '';
  if (sub === 'items') {
    title = h ? `Use on ${h.name}` : 'Your pack';
    list = S.inv.length ? S.inv.map((id) => `<button class="ring-row" data-ring="item" data-ring-item="${id}" data-ring-hs="${hsId || ''}">${glyph(item(id))}<span>${esc(item(id).name)}</span></button>`).join('') : '<p class="dim">Your pack is empty.</p>';
  } else if (sub === 'things') {
    title = 'Things here';
    list = hotspots().map((x) => `<button class="ring-row" data-ring="pick" data-ring-hs="${x.id}"><span>${esc(x.name)}</span></button>`).join('') || '<p class="dim">Nothing here to touch.</p>';
  } else if (sub === 'go') {
    title = 'Go to';
    list = knownExits(room()).map((x) => `<button class="ring-row${test(x.if) ? '' : ' locked'}" data-ring="go" data-ring-to="${x.to}"><span>${esc(x.label)}</span></button>`).join('');
  } else if (h) {
    title = h.name;
    petals = verbs.filter((v) => v.id !== 'use').map((v) => `<button class="petal" data-ring="verb" data-ring-verb="${v.id}" data-ring-hs="${hsId}">${v.label}</button>`);
    petals.push(`<button class="petal alt" data-ring="sub" data-ring-sub="items" data-ring-hs="${hsId}">Use item…</button>`);
  } else {
    title = room().name;
    petals = verbs.map((v) => `<button class="petal${G.ui.verb === v.id ? ' on' : ''}" data-ring="setverb" data-ring-verb="${v.id}">${v.label}</button>`);
    petals.push('<button class="petal alt" data-ring="sub" data-ring-sub="things">Things here…</button>');
    petals.push('<button class="petal alt" data-ring="sub" data-ring-sub="go">Go to…</button>');
    petals.push(`<button class="petal alt" data-ring="marks">${MARKS.on ? 'Hide markers' : 'Show markers'}</button>`);
    petals.push('<button class="petal alt" data-ring="pack">Pack</button>');
    if (HUD.full) petals.push(`<button class="petal alt" data-ring="hide">${HUD.hide ? 'Show panels' : 'Hide panels'}</button>`);
    if (HUD.full && isPhone() && innerHeight > innerWidth) petals.push(`<button class="petal alt" data-ring="side">${HUD.side ? 'Upright' : 'Sideways'}</button>`);
    petals.push(`<button class="petal alt" data-ring="full">${HUD.full ? 'Leave full screen' : 'Full screen'}</button>`);
  }
  const { w: vw, h: vh } = viewDims();
  if (list) {
    ring.className = 'ring-list';
    ring.innerHTML = `<div class="ring-card"><b>${esc(title)}</b><div class="ring-rows">${list}</div><button class="ring-row back" data-ring="close">Cancel</button></div>`;
    ring.hidden = false;
    const card = ring.firstChild; const w = card.offsetWidth, hh = card.offsetHeight;
    card.style.left = `${Math.max(8, Math.min(vw - w - 8, cx - w / 2))}px`;
    card.style.top = `${Math.max(8, Math.min(vh - hh - 8, cy - hh / 2))}px`;
    return;
  }
  const n = petals.length;
  const R = Math.max(78, Math.min(vw, vh) < 500 ? n * 11 : n * 12);
  const x = Math.max(R + 44, Math.min(vw - R - 44, cx)), y = Math.max(R + 24, Math.min(vh - R - 24, cy));
  ring.className = 'ring-wheel';
  ring.innerHTML = `<div class="ring-hub" style="left:${x}px;top:${y}px"><button class="hub" data-ring="close" aria-label="Close">${esc(title)}</button>${petals.map((p, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return p.replace('class="petal', `style="--dx:${(Math.cos(a) * R).toFixed(1)}px;--dy:${(Math.sin(a) * R).toFixed(1)}px;--i:${i}" class="petal`);
  }).join('')}</div>`;
  ring.hidden = false;
  const tt = $('#toast'); if (tt) tt.hidden = true;
  if (typeof sfx === 'function') sfx('tick');
}
function ringAct(t) {
  const k = t.dataset.ring; const hs = t.dataset.ringHs;
  const r = t.getBoundingClientRect(); const lc = toLocal(r.left + r.width / 2, r.top + r.height / 2); const cx = lc.x, cy = lc.y;
  const hub = $('#ring .ring-hub'); const hx = hub ? parseFloat(hub.style.left) : cx, hy = hub ? parseFloat(hub.style.top) : cy;
  if (k === 'close') return closeRing();
  if (k === 'sub') return openRing(hx, hy, hs || null, t.dataset.ringSub);
  closeRing();
  if (k === 'verb') { G.ui.verb = t.dataset.ringVerb; G.ui.sel = null; return actHotspot(hs); }
  if (k === 'setverb') { G.ui.verb = t.dataset.ringVerb; G.ui.sel = null; return render(); }
  if (k === 'item') {
    if (hs) { G.ui.verb = 'use'; G.ui.sel = t.dataset.ringItem; return actHotspot(hs); }
    return actItem(t.dataset.ringItem);
  }
  if (k === 'go') return actExit(t.dataset.ringTo);
  if (k === 'pack') { HUD.pack = !HUD.pack || !HUD.full; if (!HUD.full) { $('#side').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } return hudClasses(); }
  if (k === 'hide') { HUD.hide = !HUD.hide; return hudClasses(); }
  if (k === 'full') return setFull(!HUD.full);
  if (k === 'side') return setSide(!HUD.side);
  if (k === 'pick') { const { w, h } = viewDims(); return openRing(w / 2, h / 2, hs); }
  if (k === 'marks') { MARKS.on = !MARKS.on; try { localStorage.setItem('hg_markers', MARKS.on ? '1' : '0'); } catch (err) { /* private mode */ } return render(); }
}

/* ---------- full screen with a heads-up display ---------- */
function hudClasses() {
  const g = $('#game');
  g.classList.toggle('immersive', HUD.full);
  g.classList.toggle('pack-open', HUD.full && HUD.pack);
  g.classList.toggle('hud-hidden', HUD.full && HUD.hide);
  document.documentElement.classList.toggle('immersive-on', HUD.full);
  const sw = sideways();
  g.classList.toggle('sideways', sw);
  g.style.width = sw ? `${innerHeight}px` : ''; g.style.height = sw ? `${innerWidth}px` : ''; g.style.left = sw ? `${innerWidth}px` : '';
  const sb = $('#b-side'); if (sb) { sb.hidden = !(HUD.full && isPhone() && innerHeight > innerWidth); sb.textContent = HUD.side ? 'Upright' : 'Sideways'; }
  const b = $('#b-full'); if (b) { b.textContent = HUD.full ? 'Exit full screen' : 'Full screen'; b.setAttribute('aria-pressed', HUD.full); }
  const p = $('#b-pack'); if (p) p.setAttribute('aria-pressed', HUD.pack);
}
function setSide(on) {
  HUD.side = on; closeRing(); hudClasses();
  requestAnimationFrame(() => { zoomReset(); setTimeout(zoomReset, 250); });
  if (on && sideways()) toast('Turn your phone sideways. Double-tap anything for actions.');
}
function setFull(on, auto) {
  HUD.full = on; HUD.pack = false; HUD.hide = false;
  if (!on && !auto) HUD.left = true;
  if (on) HUD.side = isPhone() && innerHeight > innerWidth;
  closeRing();
  const de = document.documentElement;
  if (on) {
    const req = de.requestFullscreen || de.webkitRequestFullscreen;
    window.scrollTo(0, 0);
    if (req && !auto && !document.fullscreenElement) {
      const lock = () => { try { const o = screen.orientation; if (o && o.lock) o.lock('landscape').then(() => setTimeout(() => { hudClasses(); zoomReset(); }, 300)).catch(() => {}); } catch (err) { /* no lock */ } };
      try { const pr = req.call(de); HUD.realFs = true; if (pr && pr.then) pr.then(lock, () => { HUD.realFs = false; }); } catch (err) { HUD.realFs = false; }
    }
  } else if (HUD.realFs) {
    HUD.realFs = false;
    const ex = document.exitFullscreen || document.webkitExitFullscreen;
    if (ex && (document.fullscreenElement || document.webkitFullscreenElement)) try { const pr = ex.call(document); if (pr && pr.catch) pr.catch(() => {}); } catch (err) { /* already out */ }
  }
  hudClasses();
  FOLD.sig = ''; if (G.S && G.S.started) textFold(!!G.ui.choice);
  requestAnimationFrame(() => { zoomReset(); setTimeout(zoomReset, 250); });
  if (on) toast(sideways() ? 'Turn your phone sideways. Drag to look around, double-tap anything for actions.' : (innerWidth < innerHeight ? 'Drag to look around. Double-tap for actions.' : 'Drag to look around, pinch to zoom. Double-tap anything for actions. Tap open ground to show what you can touch.'));
}
// A phone held sideways goes straight into the full-screen farm (unless you left it).
function autoLandscape() {
  if (!G.S || !G.S.started || HUD.full || HUD.left || G.ui.overlay) return;
  if (isPhone() && innerWidth > innerHeight && innerHeight < 520) setFull(true, true);
}
function toast(msg, tries = 0) {
  const t = $('#toast'); if (!t) return;
  // one voice at a time: wait for the arrival card to fade before speaking
  if (document.querySelector('#card.on') && tries < 20) { clearTimeout(toast.wait); toast.wait = setTimeout(() => toast(msg, tries + 1), 500); return; }
  t.textContent = msg; t.hidden = false; t.classList.remove('go'); void t.offsetWidth; t.classList.add('go');
  clearTimeout(toast.tm); toast.tm = setTimeout(() => { t.hidden = true; }, 4200);
}
function hudMeters() {
  const S = G.S; const c = cfg();
  return Object.entries(c.meters).map(([k, m]) => `<span class="hm" title="${esc(k === 'spirit' && (S.act || 1) >= 3 ? 'Presence' : m.label)}"><i class="m-${k}">${meterIcon(k)}</i><b>${S.meters[k]}</b></span>`).join('');
}

/* ---------- touch help: markers, near-miss taps, hold, tap ripple ---------- */
const HOLD = { t: null, x: 0, y: 0 };
const MARKS = { on: (() => { try { const v = localStorage.getItem('hg_markers'); if (v) return v === '1'; } catch (err) { /* private mode */ } return matchMedia('(pointer: coarse)').matches; })() };
// A tap that just misses something still counts: pick the closest thing within reach.
function nearHotspot(cx, cy) {
  const reach = matchMedia('(pointer: coarse)').matches ? 34 : 14;
  let best = null, bd = reach;
  document.querySelectorAll('#hotlayer rect.hs').forEach((el) => {
    const r = el.getBoundingClientRect();
    const dx = Math.max(r.left - cx, 0, cx - r.right), dy = Math.max(r.top - cy, 0, cy - r.bottom);
    const d = Math.hypot(dx, dy);
    if (d < bd) { bd = d; best = el.dataset.id; }
  });
  return best;
}
function ripple(cx, cy, id) {
  const h = hotspots().find((x) => x.id === id); if (!h) return;
  const host = HUD.full ? $('#game') : document.body;
  const l = HUD.full ? toLocal(cx, cy) : { x: cx, y: cy };
  const d = document.createElement('div'); d.className = 'tapfx';
  d.style.left = `${l.x}px`; d.style.top = `${l.y}px`;
  const v = cfg().verbs.find((x) => x.id === G.ui.verb);
  d.innerHTML = `<i></i><span>${esc(G.ui.sel ? 'Use ' + item(G.ui.sel).name + ' on ' + h.name : (v ? v.label + ' ' : '') + h.name)}</span>`;
  host.appendChild(d); setTimeout(() => d.remove(), 1100);
}

/* ---------- a living layer over the painting: clouds, pollen, dust, firelight ---------- */
function lifeLayer(r) {
  const el = $('#life'); if (!el) return;
  const key = r.id + ':' + (G.S.act || 1) + ':' + phaseIndex() + ':' + (G.S.flags.stoveLit ? 1 : 0) + (G.S.flags.fireMade ? 1 : 0);
  if (el.dataset.key === key) return;
  el.dataset.key = key;
  let seed = 0; for (const ch of r.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const amb = (r.ambient || []).map((a) => (typeof a === 'string' ? a : a.sound));
  const sky = (r.art || []).some((a) => a.brush === 'sky');
  const late = phaseIndex() >= 3;
  let html = '';
  if (r.micro) {
    for (let i = 0; i < 16; i++) html += `<i class="lf bub" style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 100).toFixed(1)}%;--s:${(6 + rnd() * 16).toFixed(0)}px;--d:${(10 + rnd() * 14).toFixed(1)}s;--dl:-${(rnd() * 20).toFixed(1)}s;--dx:${(rnd() * 60 - 30).toFixed(0)}px"></i>`;
  } else {
    if (sky) {
      for (let i = 0; i < 3; i++) html += `<i class="lf cloud" style="top:${(3 + rnd() * 16).toFixed(1)}%;--w:${(18 + rnd() * 16).toFixed(0)}%;--d:${(110 + rnd() * 90).toFixed(0)}s;--dl:-${(rnd() * 200).toFixed(0)}s"></i>`;
      const n = late ? 10 : 18;
      for (let i = 0; i < n; i++) html += `<i class="lf mote${late ? ' leaf' : ''}" style="left:${(rnd() * 100).toFixed(1)}%;top:${(35 + rnd() * 60).toFixed(1)}%;--s:${(3 + rnd() * 4).toFixed(1)}px;--d:${(7 + rnd() * 9).toFixed(1)}s;--dl:-${(rnd() * 16).toFixed(1)}s;--dx:${(rnd() * 80 - 20).toFixed(0)}px;--dy:${(-30 - rnd() * 60).toFixed(0)}px"></i>`;
      html += '<i class="lf sunwash"></i>';
    } else {
      html += '<i class="lf beam"></i>';
      for (let i = 0; i < 16; i++) html += `<i class="lf dust" style="left:${(15 + rnd() * 70).toFixed(1)}%;top:${(10 + rnd() * 70).toFixed(1)}%;--s:${(2 + rnd() * 2.5).toFixed(1)}px;--d:${(12 + rnd() * 14).toFixed(1)}s;--dl:-${(rnd() * 26).toFixed(1)}s;--dx:${(rnd() * 50 - 25).toFixed(0)}px;--dy:${(rnd() * 40 - 30).toFixed(0)}px"></i>`;
    }
    if (amb.includes('fire')) html += '<i class="lf fireglow"></i>';
    if (amb.includes('aura') || (G.S.act || 1) >= 4) for (let i = 0; i < 10; i++) html += `<i class="lf spark" style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 90).toFixed(1)}%;--d:${(3 + rnd() * 4).toFixed(1)}s;--dl:-${(rnd() * 7).toFixed(1)}s"></i>`;
  }
  if (!r.micro) html += motion(r, rnd, sky, amb);
  el.innerHTML = html;
}
// Simple movement over the painting: birds, butterflies, swaying grass, ripples, smoke, embers.
function motion(r, rnd, sky, amb) {
  const p = phaseIndex(); const F = G.S.flags; let o = '';
  const pct = (x, y) => `left:${(x / 15.36).toFixed(2)}%;top:${(y / 10.24).toFixed(2)}%`;
  if (sky) {
    const nb = p === 5 ? 1 : 3;
    for (let i = 0; i < nb; i++) o += `<i class="lf bird" style="top:${(6 + rnd() * 18).toFixed(1)}%;--d:${(26 + rnd() * 20).toFixed(0)}s;--dl:-${(rnd() * 40).toFixed(0)}s;--s:${(0.7 + rnd() * 0.6).toFixed(2)}"><svg viewBox="0 0 24 10"><path d="M1 6 Q6 0 12 6 Q18 0 23 6" /></svg></i>`;
    if (p >= 1 && p <= 3) for (let i = 0; i < 3; i++) o += `<i class="lf fly" style="left:${(10 + rnd() * 80).toFixed(1)}%;top:${(55 + rnd() * 30).toFixed(1)}%;--d:${(9 + rnd() * 8).toFixed(1)}s;--dl:-${(rnd() * 12).toFixed(1)}s"><svg viewBox="0 0 20 14"><g class="w"><path d="M10 7 Q2 -2 1 6 Q3 11 10 8Z" fill="${['#f0c040', '#f4f0e8', '#e88a3a'][i % 3]}"/><path d="M10 7 Q18 -2 19 6 Q17 11 10 8Z" fill="${['#e8b030', '#e8e4dc', '#d87a2a'][i % 3]}"/></g></svg></i>`;
    // swaying grass along the bottom edge
    const gc = ['#6a8a3a', '#7a8a3a', '#8a8a3a', '#9a8a42', '#9a7a42', '#9a9a8a'][p];
    let blades = '';
    for (let i = 0; i < 26; i++) { const x = rnd() * 1536, h = 28 + rnd() * 40, y = 1024 - rnd() * 30; blades += `<path class="sway" style="--d:${(2.6 + rnd() * 2).toFixed(1)}s;--dl:-${(rnd() * 4).toFixed(1)}s" d="M${x.toFixed(0)} ${y.toFixed(0)} q${(rnd() * 10 - 5).toFixed(0)} ${(-h / 2).toFixed(0)} ${(rnd() * 16 - 8).toFixed(0)} ${(-h).toFixed(0)}" stroke="${gc}" stroke-width="${(2.5 + rnd() * 2).toFixed(1)}" fill="none" stroke-linecap="round"/>`; }
    o += `<svg class="lf grassfg" viewBox="0 0 1536 1024" preserveAspectRatio="none">${blades}</svg>`;
  }
  (r.art || []).forEach((a) => {
    if (a.brush === 'water' && a.ellipse) { const [cx, cy, rx, ry] = a.ellipse; for (let i = 0; i < 2; i++) o += `<i class="lf ripple" style="${pct(cx + (rnd() - 0.5) * rx, cy + (rnd() - 0.3) * ry * 0.6)};--d:${(4 + rnd() * 3).toFixed(1)}s;--dl:-${(rnd() * 6).toFixed(1)}s"></i>`; }
    if (a.brush === 'river' && a.pts) {
      const P = a.pts;
      for (let i = 0; i < 14; i++) { const j = Math.floor(rnd() * (P.length - 1)); const off = (rnd() - 0.5) * (a.w || 120) * 0.7; const [x0, y0] = P[j], [x1, y1] = P[j + 1];
        o += `<i class="lf flow" style="--x0:${(x0 / 15.36).toFixed(2)}%;--y0:${((y0 + off) / 10.24).toFixed(2)}%;--x1:${(x1 / 15.36).toFixed(2)}%;--y1:${((y1 + off) / 10.24).toFixed(2)}%;--d:${(5 + rnd() * 4).toFixed(1)}s;--dl:-${(rnd() * 9).toFixed(1)}s"></i>`; }
      if (p >= 1 && p <= 3) for (let i = 0; i < 2; i++) o += `<i class="lf dragon" style="${pct(300 + rnd() * 900, (P[1] || P[0])[1] - 70)};--d:${(6 + rnd() * 5).toFixed(1)}s;--dl:-${(rnd() * 6).toFixed(1)}s"><svg viewBox="0 0 30 12"><path d="M2 6 H22" stroke="#2a6a8a" stroke-width="2.5" stroke-linecap="round"/><g class="w"><ellipse cx="14" cy="3" rx="8" ry="2.4" fill="#d8eef8" opacity=".8"/><ellipse cx="14" cy="9" rx="8" ry="2.4" fill="#d8eef8" opacity=".8"/></g></svg></i>`;
    }
    if (a.brush === 'building' && a.chimney && F.stoveLit) { const cx = a.x + a.w * 0.76, cy = a.y - a.h * 0.45 * 0.9; for (let i = 0; i < 4; i++) o += `<i class="lf puff" style="${pct(cx, cy)};--d:6s;--dl:-${(i * 1.5).toFixed(1)}s"></i>`; }
  });
  if (r.wildlife && p < 5) o += `<i class="lf deer" style="top:${r.wildlife.y}%;--d:70s;--dl:-${(rnd() * 70).toFixed(0)}s"><svg viewBox="0 0 60 50"><g fill="#7a5a3a"><ellipse cx="28" cy="22" rx="16" ry="8"/><rect x="16" y="26" width="3" height="18"/><rect x="22" y="26" width="3" height="18"/><rect x="34" y="26" width="3" height="18"/><rect x="39" y="26" width="3" height="18"/><path d="M40 18 L48 6 L52 8 L46 20 Z"/><ellipse cx="51" cy="7" rx="5" ry="3.5"/><path d="M47 5 q-8 -8 -13 -5 q5 6 13 7 Z"/><path d="M49 4 q-2 -9 -8 -12 q0 8 6 13 Z"/></g><ellipse cx="13" cy="21" rx="4" ry="6" fill="#f2ece0"/><path d="M10 15 q-2 4 0 8" stroke="#2a2018" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg></i>`;
  if (r.id === 'fire' && (F.fireMade || F.nightVigil)) for (let i = 0; i < 12; i++) o += `<i class="lf ember" style="${pct(700 + rnd() * 140, 700)};--d:${(2.5 + rnd() * 2.5).toFixed(1)}s;--dl:-${(rnd() * 5).toFixed(1)}s;--dx:${(rnd() * 60 - 30).toFixed(0)}px"></i>`;
  if (r.id === 'kitchen' && F.stoveLit) for (let i = 0; i < 4; i++) o += `<i class="lf ember" style="${pct(180 + rnd() * 50, 640)};--d:${(1.6 + rnd()).toFixed(1)}s;--dl:-${(rnd() * 3).toFixed(1)}s;--dx:${(rnd() * 16 - 8).toFixed(0)}px"></i>`;
  return o;
}

// On touch screens in full screen, the story text folds to a slim strip after a moment.
const FOLD = { t: null, sig: '' };
function textFold(asking) {
  const tb = $('#textbox'); const tx = $('#text'); if (!tb || !tx) return;
  const sig = G.out.join('|') + (asking ? '?' : '');
  const fresh = sig !== FOLD.sig; FOLD.sig = sig;
  const touch = HUD.full && matchMedia('(pointer: coarse)').matches;
  $('#game').classList.toggle('touch', touch);
  if (!touch || asking) { tb.classList.remove('folded'); clearTimeout(FOLD.t); return; }
  if (fresh) { tb.classList.remove('folded'); clearTimeout(FOLD.t); FOLD.t = setTimeout(() => { tb.classList.add('folded'); tx.scrollTop = tx.scrollHeight; }, 6500); }
}

function hintFor(v) {
  return { look: 'Look at something', take: 'Take what? Take something in your pack to set it down here.', use: 'Use: choose an item, or a thing in the scene', open: 'Open what?', close: 'Close what?', speak: 'Speak to whom?', eat: 'Eat what?', make: 'Make: choose materials or a place to work', listen: 'Listen to what? Everything here makes a sound.', stay: 'Stay with what? Time passes. Things arrive.', soften: 'Soften toward what? Stop pushing.', release: 'Let go of what? Tap an item in your pack to release it.' }[v] || '';
}

function seasonClock() {
  const p = phases();
  const t = G.S.tick, tpp = cfg().ticksPerPhase;
  const total = (p.length - 1) * tpp;
  const frac = Math.min(1, t / total);
  const idx = phaseIndex();
  const days = Math.max(0, Math.round((total - t) * (cfg().daysPerTick || 1)));
  const segs = p.slice(0, -1).map((name, i) => `<div class="seg${i < idx ? ' past' : i === idx ? ' now' : ''}" style="--c:${cfg().phaseTints[i]}"><span>${name}</span></div>`).join('');
  return `<div class="clock-head"><b>${p[idx]}</b><span>${idx === p.length - 1 ? 'Frost is here' : `about ${days} days to first frost`}</span></div>
    <div class="clock-bar">${segs}<div class="needle" style="left:${(frac * 100).toFixed(1)}%"></div></div>`;
}

/* ---------- small hand-drawn glyphs ---------- */
function glyph(it) {
  const g = it.glyph || {};
  const c = g.color || '#8a6a3a', c2 = g.color2 || '#5a4026';
  const body = {
    bucket: `<path d="M8 12 L40 12 L36 42 L12 42 Z" fill="${c}"/><path d="M8 12 Q24 0 40 12" stroke="${c2}" stroke-width="2" fill="none"/>${g.fill ? `<rect x="11" y="14" width="26" height="8" fill="${g.fill}"/>` : ''}`,
    key: `<circle cx="14" cy="24" r="8" stroke="${c}" stroke-width="4" fill="none"/><path d="M22 24 H42 M36 24 V31 M41 24 V29" stroke="${c}" stroke-width="4"/>`,
    paper: `<rect x="12" y="6" width="24" height="36" fill="${c}"/><path d="M16 14 H32 M16 20 H32 M16 26 H28" stroke="${c2}" stroke-width="2"/>`,
    leaves: `<ellipse cx="18" cy="26" rx="10" ry="6" fill="${c}" transform="rotate(-30 18 26)"/><ellipse cx="30" cy="22" rx="10" ry="6" fill="${c2}" transform="rotate(25 30 22)"/><ellipse cx="24" cy="32" rx="9" ry="5" fill="${c}"/>`,
    straw: `<path d="M10 40 L22 8 M16 40 L26 8 M22 40 L30 8 M28 40 L36 10 M34 40 L40 12" stroke="${c}" stroke-width="3"/>`,
    scraps: `<path d="M8 22 L40 22 L36 40 L12 40 Z" fill="${c2}"/><circle cx="18" cy="18" r="5" fill="${c}"/><circle cx="28" cy="16" r="5" fill="#9ac25a"/><circle cx="24" cy="22" r="4" fill="#e8d8b0"/>`,
    fork: `<path d="M24 44 V16 M16 16 V4 M24 16 V4 M32 16 V4 M16 16 H32" stroke="${c}" stroke-width="3" fill="none"/>`,
    mystery: `<circle cx="24" cy="24" r="15" fill="#3a2e4a"/><circle cx="24" cy="24" r="15" fill="none" stroke="#c8b0f0" stroke-width="2" stroke-dasharray="3 4"/><text x="24" y="31" text-anchor="middle" font-size="20" font-family="Georgia, serif" fill="#efe4ff">?</text>`,
    thermo: `<rect x="21" y="4" width="6" height="32" rx="3" fill="${c}"/><circle cx="24" cy="38" r="7" fill="${c2}"/>`,
    seedling: `<path d="M24 42 V20" stroke="#4a7a3a" stroke-width="3"/><ellipse cx="17" cy="20" rx="8" ry="4" fill="${c}"/><ellipse cx="31" cy="18" rx="8" ry="4" fill="${c}"/><rect x="12" y="38" width="24" height="8" fill="${c2}"/>`,
    pots: `<path d="M10 20 L22 20 L20 40 L12 40 Z M26 20 L38 20 L36 40 L28 40 Z" fill="${c}"/>`,
    bulb: `<path d="M24 8 Q36 26 30 40 Q24 44 18 40 Q12 26 24 8 Z" fill="${c}"/><path d="M24 8 V2" stroke="${c2}" stroke-width="2"/>`,
    potato: `<ellipse cx="18" cy="28" rx="11" ry="8" fill="${c}"/><ellipse cx="32" cy="22" rx="9" ry="7" fill="${c2}"/>`,
    squash: `<ellipse cx="24" cy="28" rx="16" ry="12" fill="${c}"/><path d="M24 16 V8" stroke="#4a7a3a" stroke-width="3"/>`,
    onion: `<ellipse cx="24" cy="30" rx="12" ry="11" fill="${c}"/><path d="M24 19 L20 4 M24 19 L28 4" stroke="#6a9a4a" stroke-width="2"/>`,
    tomato: `<circle cx="24" cy="28" r="13" fill="${c}"/><path d="M18 16 L24 20 L30 16 L24 14 Z" fill="#4a7a3a"/>`,
    water: `<path d="M24 6 Q38 26 34 34 Q24 46 14 34 Q10 26 24 6 Z" fill="${c}"/>`,
  }[g.shape] || `<circle cx="24" cy="24" r="14" fill="${c}"/>`;
  return `<svg viewBox="0 0 48 48" class="glyph">${body}</svg>`;
}
function bookRef(ref) {
  // "Part Three: ..." is Book 1; "Book 2: ..." is the fermenting book.
  return String(ref).replace(/^Book 1:\s*/, '').replace(/Book 2:\s*/g, '"Fermenting With Your Best Friend," ').replace(/^(Part [A-Za-z]+)/, '"Doing It With Your Best Friend," $1').replace(/;\s*Book 1:\s*/g, '; ');
}
function meterIcon(k) {
  return { food: '<svg viewBox="0 0 24 24"><path d="M5 9h14l-2 11H7z" fill="currentColor"/><path d="M8 9c0-3 8-3 8 0" stroke="currentColor" fill="none" stroke-width="2"/></svg>',
    water: '<svg viewBox="0 0 24 24"><path d="M12 3c5 7 7 10 5 14a5 5 0 0 1-10 0c-2-4 0-7 5-14z" fill="currentColor"/></svg>',
    warmth: '<svg viewBox="0 0 24 24"><path d="M12 3c2 5 7 7 5 13a5 5 0 0 1-10 0c-1-4 2-5 2-8 2 1 3 3 3 5 1-3 0-7 0-10z" fill="currentColor"/></svg>',
    spirit: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" fill="currentColor"/></svg>' }[k] || '';
}
function friendFace() {
  return '<svg viewBox="0 0 48 48" class="face"><circle cx="24" cy="24" r="22" fill="#e8c9a0"/><path d="M6 20 Q24 -4 42 20 Q34 10 24 12 Q14 10 6 20" fill="#6a4a2e"/><circle cx="17" cy="25" r="2.5" fill="#3a2a1a"/><circle cx="31" cy="25" r="2.5" fill="#3a2a1a"/><path d="M16 33 Q24 39 32 33" stroke="#7a3a2a" stroke-width="2.5" fill="none"/></svg>';
}

/* ---------- overlays ---------- */
function renderOverlay() {
  const ov = $('#overlay');
  const o = G.ui.overlay;
  if (!o) { ov.hidden = true; ov.innerHTML = ''; return; }
  ov.hidden = false;
  const c = cfg();
  if (o.kind === 'intro') {
    ov.innerHTML = `<div class="sheet"><div class="sheet-art">${paint(c.introArt || [], 1536, 640, 'wci')}</div><h2>${esc(c.title)}</h2>${c.intro.map((p) => `<p>${fill(p)}</p>`).join('')}<div class="row"><button class="big" id="b-begin">Begin</button></div></div>`;
  } else if (o.kind === 'name') {
    ov.innerHTML = `<div class="sheet"><h2>${esc(c.friendPrompt.title)}</h2>${c.friendPrompt.text.map((p) => `<p>${p}</p>`).join('')}
      <form id="f-name" class="name-form"><label for="friend-name">Your best friend's name</label><input id="friend-name" maxlength="24" autocomplete="off" placeholder="${esc(c.friendDefaultName)}"><button class="big" type="submit">That's them</button></form></div>`;
    setTimeout(() => { const i = $('#friend-name'); if (i) i.focus(); }, 30);
  } else if (o.kind === 'death') {
    const d = G.C.deaths[o.id] || { title: 'The end', joke: 'Something went wrong.', lesson: '' };
    ov.innerHTML = `<div class="sheet death"><div class="sheet-art">${paint(d.art || [], 800, 420, 'wcd')}</div><h2>${esc(d.title)}</h2><p class="joke">${fill(d.joke)}</p><div class="lesson"><b>The land's lesson</b><p>${fill(d.lesson)}</p></div>${(G.S.act || 1) >= 3 && c.deathTeaching ? `<p class="teaching">${c.deathTeaching}</p>` : ''}<div class="row"><button class="big" id="b-retry">Try again from your last save</button></div></div>`;
  } else if (o.kind === 'end') {
    const e = evaluateEnd();
    const end = (o.ending && (c.endingList || []).find((x) => x.id === o.ending)) || (c.endingList || []).find((x) => !x.id && test(x.if) && (x.won === undefined || x.won === e.won)) || (e.won ? c.endings.win : c.endings.lose);
    if (e.won && !G.S.flags.wonOnce) { G.S.flags.wonOnce = true; }
    ov.innerHTML = `<div class="sheet end"><div class="sheet-art">${paint(end.art || c.introArt || [], 1536, 640, 'wce')}</div><h2>${esc(end.title)}</h2>${end.text.map((p) => `<p>${fill(p)}</p>`).join('')}
      ${end.final ? `<p class="final-line">${end.final}</p>` : ''}
      ${o.ending ? '' : '<h3>Winter stores</h3>'}<ul class="checks"${o.ending ? ' hidden' : ''}>${e.checks.map((x) => `<li class="${x.ok ? 'ok' : ''}">${x.ok ? '✓' : '○'} ${esc(x.label)}</li>`).join('')}</ul>
      ${(c.epilogue || []).filter((x) => test(x.if)).length ? `<h3>What became of everyone</h3>${c.epilogue.filter((x) => test(x.if)).map((x) => `<p>${fill(x.text)}</p>`).join('')}` : ''}
      ${beliefsHtml(true)}
      ${ripplesHtml('What you set moving')}
      <p class="dim">You were: ${esc(being())}. One of ${(c.endingList || []).length} endings. Your choices, and who you became, decided which.</p>
      ${e.bonus.length ? `<h3>Titles earned</h3><p>${e.bonus.map((b) => `<b>${esc(b.title)}</b>`).join(' · ')}</p>` : ''}
      <p class="dim">Skills learned: ${G.S.skills.length} of ${Object.keys(G.C.skills).length}</p>
      <div class="row"><button class="big" id="b-new">Start a new year</button></div></div>`;
  } else if (o.kind === 'notebook') {
    const parts = {};
    Object.entries(G.C.skills).forEach(([id, s]) => { (parts[s.part] = parts[s.part] || []).push([id, s]); });
    const open = o.open && G.S.skills.includes(o.open) ? G.C.skills[o.open] : null;
    ov.innerHTML = `<div class="sheet notebook"><h2>Notebook</h2><p class="margin-title">${esc(((c.acts || [])[(G.S.act || 1) - 1] || {}).margin || '')} <span>${esc(being())}</span></p><div class="nb"><nav>${Object.entries(parts).map(([p, list]) => `<h3>${esc(p)}</h3><ul>${list.map(([id, s]) => G.S.skills.includes(id) ? `<li><button class="nb-l${o.open === id ? ' on' : ''}" data-skill="${id}">${esc(s.title)}${s.source === 'general' ? ' <small>·</small>' : ''}${s.source === 'story' ? ' <small class="pg">✎</small>' : ''}${s.source === 'voice' ? ' <small class="pg">❝</small>' : ''}</button></li>` : (s.source === 'story' ? '<li class="locked">A page not yet found</li>' : s.source === 'voice' ? '<li class="locked">A voice not yet heard</li>' : '<li class="locked">Not learned yet</li>')).join('')}</ul>`).join('')}</nav>
      <article>${open ? `<div class="eyebrow">${esc(open.part)}</div><h3>${esc(open.title)}</h3>${open.art ? `<div class="drawing">${paint(open.art, 800, 520, 'wcnb')}</div>` : ''}${open.text.map((p) => `<p>${fill(p)}</p>`).join('')}${open.source === 'story' || open.source === 'voice' ? `<p class="src">${esc(open.hand || 'From the family\'s journals.')}</p>` : open.source === 'teaching' ? '<p class="src">Carved, painted or written somewhere on the homestead. From Part One of the book.</p>' : open.source === 'general' ? `<p class="src general">The books don't cover this part; general homesteading practice.${open.ref ? ' Checked against ' + esc(bookRef(open.ref)) + '.' : ''}</p>` : `<p class="src">From ${esc(bookRef(open.ref || ('Part: ' + open.part)))}</p>`}` : `<p>Every skill you learn by doing gets written here, in the book's own method.</p><p>You've learned <b>${G.S.skills.length}</b> of <b>${Object.keys(G.C.skills).length}</b>.</p>`}</article></div>
      <div class="row"><button class="big" data-close>Close the notebook</button></div></div>`;
  } else if (o.kind === 'quest') {
    const qs = (c.quests || []).filter((q) => test(q.show));
    const chap = qs.filter((q) => !test(q.done));
    ov.innerHTML = `<div class="sheet"><h2>The Quest</h2><p class="dim">${esc(phaseName())}. Choices you make here echo all the way to First Frost.</p>
      <ol class="quest">${qs.map((q) => { const d = test(q.done); return `<li class="${d ? 'done' : ''}"><b>${fill(q.title)}</b><span>${fill(d && q.doneText ? q.doneText : q.text)}</span>${q.steps ? `<ul>${q.steps.filter((st) => test(st.show)).map((st) => `<li class="${test(st.done) ? 'ok' : ''}">${test(st.done) ? '✓' : '○'} ${fill(st.t)}</li>`).join('')}</ul>` : ''}</li>`; }).join('')}</ol>
      <div class="row"><button class="big" data-close>Back to the land</button></div></div>`;
  } else if (o.kind === 'log') {
    ov.innerHTML = `<div class="sheet"><h2>What's happened</h2>${beliefsHtml(false)}${ripplesHtml('Ripples so far')}<h3>Day by day</h3><div class="log">${G.S.log.slice().reverse().map((l) => `<p>${l}</p>`).join('')}</div><div class="row"><button class="big" data-close>Close</button></div></div>`;
  } else if (o.kind === 'menu') {
    ov.innerHTML = `<div class="sheet small"><h2>Menu</h2><div class="col">
      <button class="big" data-close>Back to the land</button>
      <button class="big" id="b-save">Save here</button>
      <button class="big" id="b-load">Load last save</button>
      <button class="big ghost" id="b-music">Music: ${SND.music ? 'on' : 'off'}</button>
      <button class="big ghost" id="b-amb">Sounds of the land: ${SND.amb ? 'on' : 'off'}</button>
      <button class="big" id="b-help">How to play</button>
      ${o.confirm ? '<p class="warn">Start over in Late Spring? Your current year will be lost.</p><button class="big danger" id="b-new">Yes, start over</button>' : '<button class="big ghost" id="b-restart">New game</button>'}
      </div><p class="dim">${G.savedAt ? 'Saved ' + new Date(G.savedAt).toLocaleTimeString() + '. ' : ''}The game also saves every time you enter a new place.</p></div>`;
  } else if (o.kind === 'help') {
    ov.innerHTML = `<div class="sheet small"><h2>How to play</h2>${c.help.map((p) => `<p>${p}</p>`).join('')}<div class="row"><button class="big" data-close>Got it</button></div></div>`;
  }
}

/* ---------- title ---------- */
function renderTitle() {
  const c = cfg();
  $('#game').classList.add('is-title');
  const saved = loadSave();
  $('#title').innerHTML = `<div class="title-art">${paint(c.introArt || [], 1536, 640, 'wct')}</div>
    <h1>${esc(c.title)}</h1><p class="sub">${esc(c.subtitle)}</p>
    <div class="col">${saved && saved.started ? `<button class="big" id="b-continue">Continue · ${esc(phaseNameOf(saved.tick))}</button>` : ''}
    <button class="big${saved && saved.started ? ' ghost' : ''}" id="b-start">${saved && saved.started ? 'New game' : 'Walk up to the gate'}</button>
    <button class="big ghost" id="b-help">How to play</button></div>
    <p class="fine">${esc(c.credit)}</p>`;
  renderOverlay();
}
function phaseNameOf(t) { return phases()[Math.min(phases().length - 1, Math.floor(t / cfg().ticksPerPhase))]; }

/* ---------- input ---------- */
function startNew() {
  G.S = newState(); G.S.started = true;
  G.ui = { verb: 'look', sel: null, choice: null, overlay: { kind: 'intro' } };
  G.out = [];
  render();
}
function wire() {
  wireZoom();
  $('#ring').addEventListener('click', (e) => { if (e.target.id === 'ring') closeRing(); });
  $('#textbox').addEventListener('click', (e) => {
    if (e.target.closest('button') || !HUD.full) return;
    const tb = $('#textbox'); clearTimeout(FOLD.t);
    tb.classList.toggle('folded');
    const tx = $('#text'); tx.scrollTop = tx.scrollHeight;
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, .hs');
    if (!t) return;
    const id = t.id;
    if (t.classList.contains('mk')) { if (!G.S || !G.S.started || G.ui.overlay || G.ui.choice) return; return sceneTap(e, t.dataset.id); }
    if (['b-start', 'b-new', 'b-continue', 'b-begin', 'b-retry', 'b-load'].includes(id)) sndStart();
    if (id === 'b-sound' && SND.music && SND.ctx && SND.ctx.state !== 'running') { sndStart(); setTimeout(render, 300); return; }
    if (id === 'b-music' || id === 'b-sound') { sndStart(); SND.music = !SND.music; sndSavePrefs(); if (SND.musicBus) SND.musicBus.gain.value = SND.music ? 0.9 : 0; render(); return; }
    if (id === 'b-amb') { sndStart(); SND.amb = !SND.amb; sndSavePrefs(); if (SND.ambBus) SND.ambBus.gain.value = SND.amb ? 0.7 : 0; return renderOverlay(); }
    if (id === 'z-in') { const b = $('#scene').getBoundingClientRect(); return zoomAt(1.4, b.left + b.width / 2, b.top + b.height / 2); }
    if (id === 'z-out') { const b = $('#scene').getBoundingClientRect(); return zoomAt(1 / 1.4, b.left + b.width / 2, b.top + b.height / 2); }
    if (id === 'z-reset') return zoomReset();
    if (id === 'b-full') return setFull(!HUD.full);
    if (id === 'b-side') return setSide(!HUD.side);
    if (id === 'b-pack') { HUD.pack = !HUD.pack; return hudClasses(); }
    if (id === 'b-start' || id === 'b-new') return startNew();
    if (id === 'b-continue' || id === 'b-load' || id === 'b-retry') {
      const s = loadSave();
      if (!s) { G.ui.overlay = null; return startNew(); }
      G.S = s; G.ui = { verb: G.ui.verb || 'look', sel: null, choice: null, overlay: null };
      G.out = ['<i>You pick up where you last saved.</i>'];
      return render();
    }
    if (id === 'b-begin') { G.ui.overlay = null; begin(); enter(cfg().start); return finish(); }
    if (id === 'b-help') { G.ui.overlay = { kind: 'help' }; return renderOverlay(); }
    if (id === 'b-save') { save(); G.ui.overlay = { kind: 'menu' }; return renderOverlay(); }
    if (id === 'b-restart') { G.ui.overlay = { kind: 'menu', confirm: true }; return renderOverlay(); }
    if (id === 'b-menu') { G.ui.overlay = { kind: 'menu' }; return renderOverlay(); }
    if (id === 'b-notebook') { G.ui.overlay = { kind: 'notebook', open: G.S.skills[G.S.skills.length - 1] }; return renderOverlay(); }
    if (id === 'b-quest') { G.ui.overlay = { kind: 'quest' }; return renderOverlay(); }
    if (id === 'b-log') { G.ui.overlay = { kind: 'log' }; return renderOverlay(); }
    if (t.dataset.skill && G.ui.overlay && G.ui.overlay.kind === 'notebook') { G.ui.overlay.open = t.dataset.skill; return renderOverlay(); }
    if (t.hasAttribute('data-close')) { G.ui.overlay = null; return G.S && G.S.started ? render() : renderOverlay(); }
    if (!G.S || !G.S.started || G.ui.overlay) return;
    if (t.dataset.choice !== undefined) return choose(+t.dataset.choice);
    if (t.dataset.ring) return ringAct(t);
    if (G.ui.choice) return;
    if (t.dataset.verb) {
      const g = $('#game');
      if (g.classList.contains('touch') && HUD.full && t.dataset.verb === G.ui.verb && !g.classList.contains('verbs-open')) { g.classList.add('verbs-open'); return; }
      g.classList.remove('verbs-open');
      G.ui.verb = t.dataset.verb; G.ui.sel = null; return render();
    }
    if (t.dataset.item) return actItem(t.dataset.item);
    if (t.dataset.hiddenHint) { begin(); say('<span class="dim">Somewhere here, a way you haven\'t noticed yet. Look closely at things. Touch them. Some places only show themselves to people who pay attention.</span>'); return finish(); }
    if (t.dataset.to) return actExit(t.dataset.to);
    if (id === 'friend') return actFriend();
    if (t.classList.contains('hs')) return sceneTap(e, t.dataset.id);
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id === 'f-name') { e.preventDefault(); setFriendName($('#friend-name').value); }
  });
  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest('.hs');
    if (!t || !G.S || !G.S.started) return;
    const h = hotspots().find((x) => x.id === t.dataset.id);
    const v = cfg().verbs.find((x) => x.id === G.ui.verb);
    $('#hover').textContent = h ? (G.ui.sel ? `Use ${item(G.ui.sel).name} on ${h.name}` : `${v.label} ${h.name}`) : '';
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ringOpen()) { closeRing(); return; }
    if (e.key === 'Escape' && HUD.full && !G.ui.overlay) { setFull(false); return; }
    if (e.key === 'Escape' && G.ui.overlay && !['death', 'end', 'name', 'intro'].includes(G.ui.overlay.kind)) { G.ui.overlay = null; render(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('hs')) { e.preventDefault(); actHotspot(e.target.dataset.id); }
  });
}

async function boot() {
  wire();
  try { G.C = await loadContent(); }
  catch (err) {
    $('#title').innerHTML = '<h1>Homestead Gate</h1><p class="sub">The content folder couldn\'t be loaded.</p><p class="fine">Browsers block reading JSON files straight from disk. From the game folder, run <code>python3 -m http.server</code> and open http://localhost:8000, or open the bundled single-file build.</p>';
    return;
  }
  document.title = G.C.config.title;
  render();
}
window.addEventListener('DOMContentLoaded', boot);
window.HG = G;

function shrinkFlash() { const d = document.createElement('div'); d.className = 'shrink-flash'; document.body.appendChild(d); setTimeout(() => d.remove(), 1500); if (typeof sfx === 'function') sfx('shrink'); }
// Tap the place name under the scene to see its card again.
document.addEventListener('click', (e) => { if (e.target.closest('#room-name') && G.S && G.S.started) sceneCard(room(), true); });

/* ---------- things move: doors swing, lids lift, what you take flies to your pack ----------
   The moving piece is cut from the painting itself (the scene image as a background,
   sized and offset to the hotspot), so it's the real painted door that opens. */
const ACT_RAW = actHotspot;
actHotspot = function (id) {
  const pre = actSnap(id);
  ACT_RAW(id);
  try { if (pre) actAnimate(pre); } catch (e) { /* animation is decoration only */ }
};
function actSnap(id) {
  if (!G.S || !G.S.started || HUD.side) return null;
  const h = hotspots().find((x) => x.id === id); const img = $('#paintimg');
  if (!h || !img || !img.src) return null;
  return { id, h, verb: G.ui.verb, room: G.S.room, src: img.src, inv: G.S.inv.slice(),
    state: JSON.stringify([G.S.flags, G.S.found || {}, G.S.inv, G.S.counts]) };
}
function cutout(src, [x, y, w, h], cls) {
  const d = document.createElement('div');
  d.className = cls;
  d.style.cssText = `left:${(x / 15.36).toFixed(3)}%;top:${(y / 10.24).toFixed(3)}%;width:${(w / 15.36).toFixed(3)}%;height:${(h / 10.24).toFixed(3)}%;`
    + `background-image:url("${src}");background-size:${(153600 / w).toFixed(2)}% ${(102400 / h).toFixed(2)}%;`
    + `background-position:${w >= 1536 ? 0 : (x / (1536 - w) * 100).toFixed(3)}% ${h >= 1024 ? 0 : (y / (1024 - h) * 100).toFixed(3)}%;`;
  return d;
}
function actAnimate(pre) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const zoom = $('#zoom'); if (!zoom) return;
  const a = pre.h.anim;
  const moved = G.S.room !== pre.room;
  if (moved && !(a && ['open', 'use'].includes(pre.verb))) return;
  const changed = moved || JSON.stringify([G.S.flags, G.S.found || {}, G.S.inv, G.S.counts]) !== pre.state;
  // opening and closing
  if (a && ['open', 'close', 'use'].includes(pre.verb) && (pre.verb !== 'use' || changed)) {
    const box = document.createElement('div'); box.className = `act-anim act-${a.type} hinge-${a.hinge || 'left'}`;
    const inside = cutout(pre.src, pre.h.rect, `act-inside in-${a.inside || 'dark'}`); inside.style.backgroundImage = 'none';
    const leaf = cutout(pre.src, pre.h.rect, 'act-leaf');
    const mode = !changed ? 'rattle' : pre.verb === 'close' ? 'shut' : 'swing';
    box.classList.add('m-' + mode);
    // opening into another place: hold the old scene while the door opens, then fade through
    if (moved) { box.classList.add('trans'); box.appendChild(cutout(pre.src, [0, 0, 1536, 1024], 'act-old')); }
    if (mode !== 'rattle') box.appendChild(inside);
    box.appendChild(leaf);
    zoom.insertBefore(box, $('#hotlayer'));
    const hold = mode === 'rattle' ? 450 : moved ? 1500 : 3200;
    setTimeout(() => box.classList.add('done'), hold);
    setTimeout(() => box.remove(), hold + 1000);
    if (typeof sfx === 'function') try { sfx(mode === 'rattle' ? 'tick' : 'phase'); } catch (e) { /* quiet */ }
    return;
  }
  // taking: the thing lifts out of the scene and flies to where you carry things
  const gained = G.S.inv.filter((i) => !pre.inv.includes(i));
  if (pre.verb === 'take' && gained.length) {
    const zr = zoom.getBoundingClientRect(); const [x, y, w, h] = pre.h.rect;
    const piece = cutout(pre.src, pre.h.rect, 'act-fly');
    const left = zr.left + zr.width * x / 1536, top = zr.top + zr.height * y / 1024, pw = zr.width * w / 1536, ph = zr.height * h / 1024;
    piece.style.left = left + 'px'; piece.style.top = top + 'px'; piece.style.width = pw + 'px'; piece.style.height = ph + 'px';
    const slot = document.querySelector(`#inv .slot[data-item="${gained[gained.length - 1]}"]`);
    const target = (slot && slot.offsetParent && !HUD.full) ? slot : ($('#b-pack') && $('#b-pack').offsetParent ? $('#b-pack') : slot);
    if (!target) return;
    const tr = target.getBoundingClientRect();
    const k = Math.min(1, 56 / Math.max(pw, ph));
    piece.style.setProperty('--dx', (tr.left + tr.width / 2 - (left + pw / 2)) + 'px');
    piece.style.setProperty('--dy', (tr.top + tr.height / 2 - (top + ph / 2)) + 'px');
    piece.style.setProperty('--k', k.toFixed(3));
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 1100);
    if (slot) { slot.classList.add('caught'); setTimeout(() => slot.classList.remove('caught'), 900); }
  }
}
