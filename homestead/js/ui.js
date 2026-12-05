/* Homestead Gate — drawing and input */

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- evening, night, and tonight's real moon ----------
   The first evening darkens as you work: golden at the gate, starlit by the time you
   carry fire home. Visitors who come after dark bring the dark with them. The moon in
   any night sky is the moon as it really is tonight. */
function nightLevel(r) {
  if (!G.S || r.micro) return 0;
  const f = G.S.flags;
  if (f.echo_walt || f.echo_wren) return 0.75;
  if (!f.dawnDone && f.unlocked) return Math.min(0.82, 0.25 + (G.S.tick || 0) * 0.5 + (f.fireMade ? 0.25 : 0));
  if (!f.dawnDone) return 0.12; // the gate, at golden dusk
  return 0;
}
function moonSvg(cx, cy, R, ph) {
  // lit fraction from the real phase: draw the dark disc, then the lit part as two arcs
  const k = Math.cos(ph * 2 * Math.PI); // 1 new, -1 full
  const waxing = ph < 0.5, rx = Math.abs(k) * R;
  const lit = '#fbf6dc', dark = '#3a4058';
  const half = waxing ? `M${cx} ${cy - R} A${R} ${R} 0 0 1 ${cx} ${cy + R}` : `M${cx} ${cy - R} A${R} ${R} 0 0 0 ${cx} ${cy + R}`;
  const term = `A${rx.toFixed(1)} ${R} 0 0 ${(waxing ? k > 0 : k < 0) ? 0 : 1} ${cx} ${cy - R}`;
  return `<circle cx="${cx}" cy="${cy}" r="${R * 2.6}" fill="${lit}" opacity=".08"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="${dark}" opacity=".7"/><path d="${half} ${term} Z" fill="${lit}"/>`;
}
function nightShapes(r, lv) {
  const sky = (r.art || []).some((a) => a.brush === 'sky');
  const out = [];
  if (lv < 0.2) { out.push({ rect: [0, 0, 1536, 1024], fill: '#ffb060', opacity: 0.16, r: 0, noEdge: true }); return out; }
  out.push({ rect: [0, 0, 1536, 1024], fill: lv > 0.5 ? '#0c1834' : '#3a2a5a', opacity: Math.min(0.62, lv * 0.72), r: 0, noEdge: true });
  if (sky && lv > 0.4) {
    let st = ''; let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let i = 0; i < 90; i++) { const x = rnd() * 1536, y = rnd() * 330, z = rnd(); st += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(0.8 + z * 1.8).toFixed(1)}" fill="#fff8e8" opacity="${(0.35 + z * 0.6).toFixed(2)}"/>`; }
    out.push({ raw: `<g opacity="${Math.min(1, (lv - 0.35) * 2.4).toFixed(2)}">${st}${moonSvg(1240, 120, 34, moonPhase())}</g>` });
  }
  if (!sky) out.push({ brush: 'glow', x: 420, y: 520, r: 520, color: '#ffc070', o: 0.35, id: 'lamp' });
  // firelight cuts through the dark: the fire itself, and its warm pool on the ground
  const fire = (r.art || []).find((a) => a.brush === 'flame' && (!a.if || test(a.if)));
  if (fire) {
    const fx = fire.x + (fire.w || 100) / 2, fy = fire.y + (fire.h || 100) * 0.8;
    out.push({ brush: 'glow', x: fx, y: fy, r: 420, color: '#ff9a40', o: 0.42, id: 'firepool' });
    out.push({ brush: 'glow', x: fx, y: fy - 30, r: 150, color: '#ffd080', o: 0.55, id: 'firecore' });
    out.push(Object.assign({}, fire, { if: undefined }));
  }
  return out;
}

/* ---------- Amiya's drawing: the map that colors in as you learn ----------
   Places you've learned are crayon. Places you've seen are pencil. Places you've only
   heard about are faint dashes. You and your friend are drawn where you stand. Later in
   the year, crayon starts appearing on things that haven't happened yet. */
const MAP = {
  gate: [50, 92, 'gate', '#c8873a'], trailhead: [37, 97, 'road', '#b8a070'], street: [20, 97, 'town', '#8a8aa0'], apartment: [9, 93, 'town', '#8a8aa0'],
  land: [52, 79, 'field', '#9ab04a'], kitchen: [46, 62, 'house', '#d08a3a'], frontroom: [46, 54, 'seat', '#c87a4a'], amiya: [39, 48, 'bed', '#e05aa0'], bedroom: [53, 48, 'bed', '#8a6ab0'], pantry: [35, 56, 'jar', '#c89a4a'], herbs: [58, 56, 'leaf', '#6aa04a'],
  craft: [35, 65, 'spool', '#b06aa0'], icebox: [58, 65, 'box', '#8ab0c8'], cellar: [46, 72, 'door', '#8a6a4a'], calendar: [46, 44, 'sun', '#e0b040'],
  underhill: [37, 74, 'cave', '#c86a3a'], barn: [70, 60, 'barn', '#c0402a'], dairy: [80, 53, 'pail', '#e8e0d0'], butchery: [81, 64, 'knife', '#a05040'],
  garden: [28, 79, 'sprout', '#4a9a3a'], compost: [22, 68, 'pile', '#7a5a2a'], orchard: [72, 82, 'apple', '#d0402a'], fire: [17, 86, 'flame', '#f07a20'],
  river: [8, 92, 'wave', '#3a8ac8'], hills: [62, 22, 'peak', '#6a8a4a'], range: [88, 76, 'target', '#d04a3a'], build: [65, 42, 'wall', '#b08060'], circle: [50, 32, 'ring', '#e8c040'],
};
function mapIcon(kind, x, y, fill, ink) {
  const f = fill || 'none', st = `stroke="${ink}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"`;
  const I = {
    gate: `<path d="M${x - 7} ${y + 4} v-9 M${x + 7} ${y + 4} v-9 M${x - 7} ${y - 3} h14 M${x - 7} ${y} h14 M${x - 7} ${y - 3} l14 3" ${st} fill="none"/>`,
    road: `<path d="M${x - 8} ${y + 3} q8 -6 16 0" ${st} fill="none" stroke-dasharray="2 2"/>`,
    town: `<path d="M${x - 7} ${y + 4} v-7 l4 -4 l4 4 v7 z M${x + 1} ${y + 4} v-9 h6 v9 z" fill="${f}" ${st}/>`,
    field: `<path d="M${x - 9} ${y + 3} q9 -8 18 0" fill="${f}" ${st}/><path d="M${x - 4} ${y} v-3 M${x} ${y - 1} v-4 M${x + 4} ${y} v-3" ${st}/>`,
    house: `<path d="M${x - 7} ${y + 5} v-7 l7 -6 l7 6 v7 z" fill="${f}" ${st}/><path d="M${x - 2} ${y + 5} v-4 h4 v4" ${st} fill="none"/><path d="M${x + 4} ${y - 6} v-4" ${st}/>`,
    barn: `<path d="M${x - 8} ${y + 5} v-7 l3 -5 h10 l3 5 v7 z" fill="${f}" ${st}/><path d="M${x - 3} ${y + 5} v-6 h6 v6 M${x - 3} ${y - 1} l6 6 M${x + 3} ${y - 1} l-6 6" ${st} fill="none"/>`,
    jar: `<rect x="${x - 3}" y="${y - 4}" width="6" height="8" rx="1.5" fill="${f}" ${st}/>`, leaf: `<path d="M${x - 4} ${y + 4} q0 -9 8 -8 q1 8 -8 8 z" fill="${f}" ${st}/>`,
    spool: `<circle cx="${x}" cy="${y}" r="4" fill="${f}" ${st}/>`, box: `<rect x="${x - 4}" y="${y - 5}" width="8" height="10" rx="1" fill="${f}" ${st}/>`,
    door: `<path d="M${x - 4} ${y + 4} v-6 q4 -5 8 0 v6 z" fill="${f}" ${st}/>`, sun: `<circle cx="${x}" cy="${y}" r="3.5" fill="${f}" ${st}/><path d="M${x} ${y - 7} v2 M${x} ${y + 5} v2 M${x - 7} ${y} h2 M${x + 5} ${y} h2" ${st}/>`,
    seat: `<path d="M${x - 6} ${y + 4} v-5 h12 v5 M${x - 6} ${y - 1} v-5 h2 v5 M${x - 6} ${y - 2} h12" fill="${f}" ${st}/>`,
    bed: `<path d="M${x - 7} ${y + 4} v-8 M${x - 7} ${y} h14 v4 M${x - 7} ${y - 2} h5 v2" fill="${f}" ${st}/>`,
    cave: `<path d="M${x - 7} ${y + 4} q7 -14 14 0 z" fill="${f}" ${st}/>`, pail: `<path d="M${x - 4} ${y - 3} h8 l-1 7 h-6 z" fill="${f}" ${st}/><path d="M${x - 4} ${y - 3} q4 -5 8 0" ${st} fill="none"/>`,
    knife: `<path d="M${x - 5} ${y + 3} l8 -8 l2 2 l-8 8 z" fill="${f}" ${st}/>`, sprout: `<path d="M${x} ${y + 4} v-6 M${x} ${y - 1} q-5 -1 -5 -5 q5 0 5 5 q5 -1 5 -5 q-5 0 -5 5" fill="${f}" ${st}/>`,
    pile: `<path d="M${x - 7} ${y + 4} q7 -12 14 0 z" fill="${f}" ${st}/>`, apple: `<circle cx="${x - 3}" cy="${y}" r="3" fill="${f}" ${st}/><circle cx="${x + 3}" cy="${y + 1}" r="3" fill="${f}" ${st}/><path d="M${x} ${y - 6} v3" ${st}/>`,
    flame: `<path d="M${x} ${y + 5} q-6 -4 0 -12 q6 8 0 12 z" fill="${f}" ${st}/>`, wave: `<path d="M${x - 7} ${y} q3 -3 6 0 t6 0 M${x - 7} ${y + 4} q3 -3 6 0 t6 0" ${st} fill="none"/>`,
    peak: `<path d="M${x - 9} ${y + 4} l6 -9 l4 5 l3 -3 l5 7 z" fill="${f}" ${st}/>`, target: `<circle cx="${x}" cy="${y}" r="5" fill="${f}" ${st}/><circle cx="${x}" cy="${y}" r="2" fill="none" ${st}/>`,
    wall: `<path d="M${x - 7} ${y + 4} v-6 h14 v6 z" fill="${f}" ${st}/>`, ring: `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${fill || ink}" stroke-width="2.2"/>`,
  };
  return I[kind] || I.spool;
}
const OMENS = [
  { event: 'stag', room: 'range', at: [80, 88], after: 'High Summer', draw: (c, f) => `<path d="M-6 -3 h11 v6 h-11 z M-5 3 v5 M4 3 v5 M5 -3 l3 -6 M7 -7 l-2 -3 M7 -7 l3 -2" stroke="${c}" stroke-width="1.4" fill="${f || '#fffef6'}"/>` },
  { event: 'oldOne', room: 'river', at: [7, 76], after: 'High Summer', draw: (c) => `<path d="M-8 0 q8 -6 16 0 q-8 6 -16 0 z M8 0 l4 -3 v6 z" stroke="${c}" stroke-width="1.3" fill="#e8b070"/>` },
  { event: 'bearNight', room: 'orchard', at: [63, 92], after: 'Late Summer', draw: (c) => `<circle cx="0" cy="0" r="4.5" fill="#3a2a1a" stroke="${c}"/><circle cx="-3" cy="-4.5" r="1.6" fill="#3a2a1a"/><circle cx="3" cy="-4.5" r="1.6" fill="#3a2a1a"/>` },
  { event: 'hail', room: 'garden', at: [30, 88], after: 'Early Summer', draw: (c) => `<g fill="#fff" stroke="${c}" stroke-width=".8"><circle cx="-3" cy="-1" r="1.5"/><circle cx="2" cy="1" r="1.5"/><circle cx="0" cy="-4" r="1.5"/><circle cx="4" cy="-3" r="1.5"/></g>` },
  { flag: 'barnAwake', doneFlag: 'hotDone', room: 'compost', at: [16, 60], after: 'Late Spring', draw: (c) => `<path d="M-4 5 v-8 q4 -6 8 0 v8 z" stroke="${c}" stroke-width="1.4" fill="#f8e6a8"/><circle cx="2" cy="1" r=".8" fill="${c}"/>` },
  { flag: 'nightVigil', doneFlag: 'ascended', room: 'hills', at: [50, 30], after: 'Late Spring', draw: (c) => `<path d="M-5 6 v-10 q5 -7 10 0 v10 z" stroke="${c}" stroke-width="1.3" fill="#fffbe0"/><path d="M-9 -2 l-3 -1 M9 -2 l3 -1 M0 -11 v-3 M-7 -8 l-2 -2 M7 -8 l2 -2" stroke="#e8c040" stroke-width="1"/>` },
  { event: '_stranger', room: 'gate', at: [58, 97], after: 'Early Fall', draw: (c) => `<circle cx="0" cy="-6" r="2" fill="none" stroke="${c}" stroke-width="1.2"/><path d="M0 -4 v5 M-3 -2 h6 M0 1 l-2 4 M0 1 l2 4" stroke="${c}" stroke-width="1.2"/>` },
];
function omensNow() {
  if ((G.S.act || 1) < 3 && phaseIndex() < 2) return OMENS.filter((m) => m.flag && G.S.flags[m.flag]);
  return OMENS.filter((m) => (m.flag ? !!G.S.flags[m.flag] : phaseIndex() >= phaseIdx(m.after) - 1));
}
function amiyaMap() {
  const S = G.S, inked = S.inked || {}, found = S.found || {};
  const heard = new Set(Object.keys(found).map((k) => k.split('>')[1]));
  const known = (id) => !!(S.seen[id] || heard.has(id));
  const ink = '#4a4038';
  let o = `<svg viewBox="0 0 100 100" class="amiya-map" role="img" aria-label="Amiya's drawing of the homestead"><defs><filter id="crayon"><feTurbulence baseFrequency="0.9" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.2"/></filter></defs>`;
  o += `<rect width="100" height="100" fill="#fbf6e8"/>`;
  // the hills, the river, the pond and the road, always in pencil
  o += `<path d="M0 30 q12 -14 24 -6 q10 -12 22 -4 q12 -14 26 -2 q14 -10 28 0" stroke="${ink}" stroke-width=".5" fill="none" opacity=".55"/><path d="M0 36 q15 -8 30 -2 q18 -10 36 0 q16 -8 34 0" stroke="${ink}" stroke-width=".4" fill="none" opacity=".35"/>`;
  o += `<path d="M2 100 q6 -10 2 -18 q-4 -10 6 -14" stroke="#3a8ac8" stroke-width="${inked.river ? 1.6 : 0.6}" fill="none" opacity="${inked.river ? 0.9 : 0.4}" stroke-dasharray="${known('river') ? '' : '1.5 1.5'}"/>`;
  o += `<ellipse cx="35" cy="83" rx="6" ry="2.6" fill="${inked.land ? '#8ac0d8' : 'none'}" stroke="${ink}" stroke-width=".4" opacity=".7"/>`;
  o += `<path d="M50 100 q-2 -6 0 -10 q4 -6 2 -14" stroke="${ink}" stroke-width=".5" fill="none" stroke-dasharray="1.2 1" opacity=".6"/>`;
  // paths between places you know
  const drawn = new Set();
  Object.entries(MAP).forEach(([id]) => { const r = G.C.rooms[id]; if (!r || !known(id)) return; (r.exits || []).forEach((e) => { const k = [id, e.to].sort().join('-'); if (drawn.has(k) || !MAP[e.to] || !known(e.to)) return; drawn.add(k); const [x1, y1] = MAP[id], [x2, y2] = MAP[e.to]; o += `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + (y2 - y1) * 0.12} ${(y1 + y2) / 2 - (x2 - x1) * 0.12} ${x2} ${y2}" stroke="${ink}" stroke-width=".35" fill="none" stroke-dasharray="1 1.2" opacity=".5"/>`; }); });
  // places
  Object.entries(MAP).forEach(([id, [x, y, kind, col]]) => {
    if (!known(id)) return;
    const r = G.C.rooms[id]; const name = (r && r.name || id).replace(/^The /, '');
    const st = inked[id] ? 'crayon' : S.seen[id] ? 'pencil' : 'heard';
    o += `<g class="m-${st}"${st === 'crayon' ? ' filter="url(#crayon)"' : ''} opacity="${st === 'heard' ? 0.45 : 1}" transform="translate(${x} ${y}) scale(.72) translate(${-x} ${-y})">${mapIcon(kind, x, y, st === 'crayon' ? col : null, st === 'crayon' ? '#3a2a1a' : ink)}</g>`;
    o += `<text x="${x}" y="${y + 7.5}" text-anchor="middle" class="m-label${st === 'crayon' ? ' on' : ''}" opacity="${st === 'heard' ? 0.5 : 1}">${esc(st === 'heard' ? '?' : name.length > 16 ? name.split(' ')[0] : name)}</text>`;
  });
  // things that haven't happened yet, in crayon
  const fired = S.fired || {};
  omensNow().forEach((m) => { if (!MAP[m.room] || !known(m.room)) return; const done = m.doneFlag ? !!S.flags[m.doneFlag] : (m.event !== '_stranger' && fired[m.event]); o += `<g class="omen${done ? ' done' : ''}" filter="url(#crayon)" transform="translate(${m.at[0]} ${m.at[1]}) scale(.62)">${m.draw(done ? '#7a5a3a' : '#b080d8')}</g>`; });
  // you and your friend, where you stand
  const here = MAP[S.room];
  if (here) o += `<g class="m-you"><circle cx="${here[0] - 6}" cy="${here[1] - 9}" r="1.6" fill="#f0c890" stroke="#3a2a1a" stroke-width=".5"/><path d="M${here[0] - 6} ${here[1] - 7.4} v3.4 M${here[0] - 7.6} ${here[1] - 6} h3.2 M${here[0] - 6} ${here[1] - 4} l-1.4 2.6 M${here[0] - 6} ${here[1] - 4} l1.4 2.6" stroke="#2a6ac8" stroke-width=".8"/>${S.friend && !S.flags.friendAway ? `<circle cx="${here[0] - 2.4}" cy="${here[1] - 9}" r="1.6" fill="#e8b878" stroke="#3a2a1a" stroke-width=".5"/><path d="M${here[0] - 2.4} ${here[1] - 7.4} v3.4 M${here[0] - 4} ${here[1] - 6} h3.2 M${here[0] - 2.4} ${here[1] - 4} l-1.4 2.6 M${here[0] - 2.4} ${here[1] - 4} l1.4 2.6" stroke="#c84a6a" stroke-width=".8"/>` : ''}</g>`;
  o += `<text x="50" y="7" text-anchor="middle" class="m-title">OUR HOMSTED</text><text x="97" y="99" text-anchor="end" class="m-sig">by Amiya</text></svg>`;
  const omens = omensNow().filter((m) => known(m.room));
  return o + `<p class="dim">Crayon is what you've learned. Pencil is what you've only seen. A <b>?</b> is somewhere you've heard about. ${omens.length ? '<b>Some of the crayon is for things that haven\'t happened yet.</b>' : ''}</p>`;
}
/* the five hollows over the door under the hill, filled one per lesson */
function hollowsHtml() {
  if (!G.S.flags.stoveLit) return '';
  const K = [['goatAsked', '✋'], ['loopClosed', '◯'], ['nightVigil', '👁'], ['deepOpen', '🖐'], ['noticedFine', '⊙']];
  const got = K.filter(([f]) => G.S.flags[f]).length;
  return `<div class="hollows" aria-label="Five hollows, ${got} filled">${K.map(([f, g]) => `<span class="${G.S.flags[f] ? 'on' : ''}">${G.S.flags[f] ? g : ''}</span>`).join('')}</div><p class="dim">Five hollows, drawn along the bottom of the page in a row. ${got ? `${got} colored in.` : 'All empty.'} The Way quest has the riddles.</p>`;
}

/* ---------- the web of your year: every choice and what it set moving, drawn like threads in soil ---------- */
const THREADS = { hail: 'The hail', digger: 'The night-digger', crows: 'The crows', stag: 'The pale stag', river: 'The old one', goats: 'Winter hay', apples: 'The apples', coyote: 'The coyote', road: 'The deer by the road', friend: 'Your friend', fire: 'The chinook', orchard: 'The bear', year: 'Other things' };
function yearWeb(ripples) {
  const groups = {}; (ripples || []).forEach((r) => { (groups[r.thread || 'year'] = groups[r.thread || 'year'] || []).push(r); });
  const keys = Object.keys(groups);
  if (!keys.length) return '<p class="dim">Nothing yet. Every choice you make out there will grow a thread here, and every thread will branch.</p>';
  const cx = 50, cy = 50; let o = `<svg viewBox="0 0 100 100" class="year-web" role="img" aria-label="The web of your year">`;
  o += `<rect width="100" height="100" fill="#2a2018"/>`;
  keys.forEach((k, i) => {
    const a = (i / keys.length) * Math.PI * 2 - Math.PI / 2, list = groups[k];
    const tx = cx + Math.cos(a) * 26, ty = cy + Math.sin(a) * 26;
    o += `<path d="M${cx} ${cy} Q${cx + Math.cos(a + 0.5) * 14} ${cy + Math.sin(a + 0.5) * 14} ${tx.toFixed(1)} ${ty.toFixed(1)}" stroke="#e8d8a8" stroke-width=".6" fill="none" opacity=".8"/>`;
    list.forEach((r, j) => {
      const b = a + (j - (list.length - 1) / 2) * 0.32, d = 8 + j * 2.5;
      const x = tx + Math.cos(b) * d, y = ty + Math.sin(b) * d;
      o += `<path d="M${tx.toFixed(1)} ${ty.toFixed(1)} Q${(tx + Math.cos(b - 0.4) * d * 0.6).toFixed(1)} ${(ty + Math.sin(b - 0.4) * d * 0.6).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" stroke="#c8b888" stroke-width=".3" fill="none" opacity=".7"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${j === 0 ? 1.5 : 1.1}" fill="${j === 0 ? '#f0c040' : '#a8d0a0'}"><title>${esc(r.text)}</title></circle>`;
    });
    o += `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="1.8" fill="#f4e8c8"/><text x="${(cx + Math.cos(a) * 21).toFixed(1)}" y="${(cy + Math.sin(a) * 21 - 2.2).toFixed(1)}" text-anchor="middle" class="w-label">${esc(THREADS[k] || k)}</text>`;
  });
  o += `<circle cx="${cx}" cy="${cy}" r="3" fill="#f0c040"/><text x="${cx}" y="${cy + 6.5}" text-anchor="middle" class="w-label">you</text></svg>`;
  const lists = keys.map((k) => `<h4>${esc(THREADS[k] || k)}</h4><ol class="w-list">${groups[k].map((r, j) => `<li class="${j === 0 ? 'w-choice' : ''}">${r.text}</li>`).join('')}</ol>`).join('');
  return o + `<p class="dim">Gold is a choice you made. Green is what it set moving.</p>${lists}`;
}
function notebookView(v) {
  if (v === 'patterns') return patternsHtml();
  if (v === 'web') return `<div class="eyebrow">Your year</div><h3>The web of your year</h3>${yearWeb(G.S.ripples)}`;
  if (v === 'last' && G.S.past) {
    const p = G.S.past;
    const lines = (p.ripples || []).filter((r, i, a) => a.findIndex((x) => x.thread === r.thread) === i || r.thread === 'year').slice(0, 9).map((r) => `<li>${esc(firstPerson(r.text))}</li>`).join('');
    return `<div class="eyebrow">Found on the kitchen table</div><h3>A journal from last year</h3><p class="handwriting">The handwriting is almost familiar.</p><ul class="lastyear">${lines || '<li>Mostly blank. A few pressed flowers.</li>'}</ul>${p.friend ? `<p class="handwriting">And ${esc(p.friend)}, who did most of the heavy lifting.</p>` : ''}${p.beliefs && p.beliefs.length ? `<p class="dim">In the margin: "${esc(p.beliefs[p.beliefs.length - 1].you)}"</p>` : ''}`;
  }
  if (v === 'figured') return figuredHtml();
  if (v === 'field') return fieldHtml();
  const n = nbCount();
  return `<div class="eyebrow">Pinned inside the cover</div><h3>Amiya's drawing</h3>${amiyaMap()}${hollowsHtml()}<p>You've learned <b>${n.got}</b> of <b>${n.all}</b> skills${n.solved ? `, and figured out <b>${n.solved}</b> ${n.solved === 1 ? 'puzzle' : 'puzzles'}` : ''}.</p>`;
}

/* what you came to believe about the family, beside what everyone else believed */
function beliefsHtml(end) {
  const bs = G.S.beliefs || [];
  if (!bs.length) return '';
  const n = { trust: 0, doubt: 0, open: 0 }; bs.forEach((b) => { n[b.stance] = (n[b.stance] || 0) + 1; });
  const lean = n.trust > n.doubt + n.open ? 'You came to see them as good people, seen through other people\'s fears.'
    : n.doubt > n.trust + n.open ? 'You never quite trusted them. They would have told you to keep asking.'
    : 'You let them be more than one thing. That may be as close to the truth as anyone came.';
  const before = (G.S.past && G.S.past.beliefs) || [];
  const rows = bs.map((b) => { const lb = before.find((x) => x.who === b.who); return `<li><b>${esc(b.who)}</b>${b.held ? `<em>${esc(b.held)}</em>` : ''}<span>You said: ${esc(b.you)}</span>${lb ? `<span class="lastsaid">Last year you said: ${esc(lb.you)}${lb.stance !== b.stance ? ' <b>You\'ve changed your mind.</b>' : ''}</span>` : ''}</li>`; }).join('');
  return `<h3>${end ? 'What you came to believe' : 'What you believe so far'}</h3><ul class="beliefs">${rows}</ul>${end ? `<p class="final-line" style="font-size:18px">${lean}</p><p class="dim">"Don't take my word, or anyone's, as the ultimate truth. Question everything." (Yoshua)</p>` : ''}`;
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
function verbsNow() {
  const f = fadedVerbs(); const grow = {}; (cfg().verbsGrow || []).forEach((g) => { grow[g.verb] = g; });
  return cfg().verbs.filter((v) => (grow[v.id] ? test(grow[v.id].when) : (!v.act || (G.S.act || 1) >= v.act) && test(v.if)) && !(f.gone && f.has(v.id)) && !(typeof gripState === 'function' && gripState(v.id) === 'gone') && !(typeof mergedInto === 'function' && mergedInto(v.id)));
}
// the label a verb wears now: Look becomes See once you stop looking at things
function verbLabel(v) { return v.id === 'look' && typeof gripState === 'function' && gripState('look') === 'ghost' ? 'See' : v.label; }
function verbClass(v) {
  if (typeof gripState !== 'function') return '';
  const g = gripState(v.id);
  if (g === 'ghost' && v.id !== 'look') return ' ghost';
  if (DOING.includes(v.id) && (cfg().grip || []).length && g === 'held') return doingHeld().length > 3 ? ' heavy' : ' held';
  return '';
}
/* In the last Act the verbs fade, one by one, the doing ones first. They still work as
   ghosts if you reach for them. At the circle, only the still verbs are left: Listen, Stay, Release, Ask, Be. */
const FADE_ORDER = ['make', 'eat', 'close', 'open', 'take', 'use', 'speak', 'soften', 'release', 'listen', 'look'];
function fadedVerbs() {
  const set = new Set();
  if (!G.S || (G.S.act || 1) < 5) return set;
  FADE_ORDER.slice(0, Math.floor((G.S.counts.stillness || 0) / 4)).forEach((v) => set.add(v));
  // the circle's own lock needs Listen (the ring) and Release (the light), so those two stay
  if (G.S.room === 'circle') { FADE_ORDER.forEach((v) => { if (v !== 'listen' && v !== 'release') set.add(v); else set.delete(v); }); set.gone = true; }
  return set;
}
function newVerbs() {
  const fv = fadedVerbs();
  if (fv.size && !G.S.flags.fadeTold) { G.S.flags.fadeTold = true; G.out.push('<span class="newverb">Your verbs are starting to fade. You don\'t reach for them the way you used to. They still work, if you need them.</span>'); }
  if (fv.gone && G.S.stillToldAt !== (G.S.counts.circleIn || 0)) { G.S.stillToldAt = G.S.counts.circleIn || 0; G.S.flags.stillTold = true; const left = verbsNow().filter((v) => v.id !== 'go').map((v) => verbLabel(v)); G.out.push(`<span class="newverb">Here at the circle your other verbs rest. There is nothing left to do. ${left.length ? 'Only ' + (left.length > 1 ? left.slice(0, -1).join(', ') + ' and ' + left[left.length - 1] : left[0]) + '.' : ''}</span>`); }
  // a new crayon mark in Amiya's drawing
  const om = omensNow().filter((m) => G.S.seen[m.room] || Object.keys(G.S.found || {}).some((k) => k.endsWith('>' + m.room))).length;
  if (om > (G.S.counts.omens || 0)) { G.S.counts.omens = om; G.out.push('<span class="found">✦ Something new has appeared in Amiya\'s drawing. (Notebook)</span>'); }
  G.S.verbsKnown = G.S.verbsKnown || {};
  const fresh = verbsNow().filter((v) => !G.S.verbsKnown[v.id]);
  const first = Object.keys(G.S.verbsKnown).length === 0;
  fresh.forEach((v) => { G.S.verbsKnown[v.id] = true; });
  if (!first && fresh.length) {
    const v = fresh[fresh.length - 1];
    if (fresh.length <= 2) fresh.forEach((f) => G.out.push(`<span class="newverb">New: <b>${esc(f.label)}</b>. ${f.learn || ''}</span>`));
    else G.out.push(`<span class="newverb">New: ${fresh.map((f) => `<b>${esc(f.label)}</b>`).join(', ')}.</span>`);
    // r11: each way of being has a mark; it comes clear on the Patterns page now
    fresh.forEach((f) => { const k = (cfg().glyphKey || []).find((x) => x.verb === f.id && !x.when); if (k && typeof GLYPH !== 'undefined') { const seenAt = (cfg().glyphSeen || {})[f.id]; const before = seenAt && G.S.flags[seenAt.flag] ? ` You've seen it before: ${fill(seenAt.where)}.` : ''; G.out.push(`<span class="pattern">Its mark, in the margin of your Notebook: <b>${GLYPH[k.glyph] || ''}</b> ${esc(k.name)}.${before} <span class="dim">(Patterns)</span></span>`); } }); // r14: a mark you met in the world before it was yours
    if (typeof toast === 'function') setTimeout(() => toast(`New: ${v.label}. ${v.learn || ''}`), 50);
    G.ui.verbFlash = v.id;
    if (typeof gripSfx === 'function') gripSfx('grow');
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
  if (!r.micro && act >= 4) { const inner = ['underhill', 'circle', 'cellar'].includes(r.id); shapes.push({ brush: 'glow', x: 768, y: 360, r: 900, color: act >= 5 ? '#fff6e0' : '#f0e4ff', o: (act >= 5 ? 0.45 : 0.3) * (inner ? 0.35 : 1), id: 'actglow' + act }); }
  if (r.mood === 'mystery') shapes.push({ rect: [0, 0, 1536, 1024], fill: '#5a6488', opacity: 0.14, r: 0, noEdge: true });
  const night = nightLevel(r);
  const over = night > 0 ? nightShapes(r, night) : null;
  const asleep = !r.micro && !awake(r);
  let hs = '<svg viewBox="0 0 1536 1024" class="hot" preserveAspectRatio="xMidYMid slice">';
  hotspots(r).forEach((h) => {
    const [x, y, w, hh] = h.rect;
    hs += `<rect class="hs" data-id="${h.id}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="18" tabindex="0" role="button" aria-label="${esc(fill(h.name))}"><title>${esc(fill(h.name))}</title></rect>`;
  });
  hs += '</svg>';
  let img = $('#paintimg');
  if (!img) { $('#zoom').innerHTML = '<img id="paintimg" class="paint" alt=""><div id="life" aria-hidden="true"></div><div id="hotlayer"></div>'; img = $('#paintimg'); }
  // the first time a place is seen awake, its pencil drawing fills in with color
  G.S.inked = G.S.inked || {};
  const inkNow = !asleep && !r.micro && !G.S.inked[r.id];
  if (inkNow) { G.S.inked[r.id] = true; inkIn(shapes, r.wake ? (r.colorHoles || (r.early ? hotspots(r).filter((h) => r.early.includes(h.id)).map((h) => h.rect) : [])) : []); }
  const url = r.image ? r.image : sceneImage(shapes, asleep ? (r.colorHoles || hotspots(r).map((h) => h.rect)) : null, over);
  if (url) img.src = url;
  img.alt = r.name;
  const marks = MARKS.on ? hotspots(r).map((h) => { const [x, y, w, hh] = h.rect; return `<button class="hs mk" data-id="${h.id}" style="left:${((x + w / 2) / 15.36).toFixed(2)}%;top:${((y + hh / 2) / 10.24).toFixed(2)}%;--dl:${((x * 7 + y * 3) % 50) / 10}s" tabindex="-1" aria-hidden="true"><i></i><span>${esc(fill(h.name))}</span></button>`; }).join('') : '';
  // just noticed: the spot glows for a moment, then keeps a small spark until you touch it
  const fr = ((G.S.fresh || {})[r.id]) || [];
  const glow = hotspots(r).filter((h) => fr.includes(h.id)).map((h) => { const [x, y, w, hh] = h.rect; const now = (G.ui.noticed || []).includes(h.id);
    return `<i class="nmark${now ? ' now' : ''}" aria-hidden="true" style="left:${(x / 15.36).toFixed(2)}%;top:${(y / 10.24).toFixed(2)}%;width:${(w / 15.36).toFixed(2)}%;height:${(hh / 10.24).toFixed(2)}%"></i>`; }).join('');
  $('#hotlayer').innerHTML = hs + marks + glow;
  lifeLayer(r);
  sceneCard(r);
  game.classList.toggle('micro', !!r.micro);
  game.classList.toggle('asleep', asleep);
  game.classList.toggle('night', night > 0.45);
  [1, 2, 3, 4, 5].forEach((n) => game.classList.toggle('act-' + n, (S.act || 1) === n));
  const bl = $('#being'); if (bl) bl.textContent = being();
  if (ZOOM.room !== G.S.room) { ZOOM.room = G.S.room; zoomReset(); litMarks(4500); }
  if (SND.started) { SND.room = G.S.room; setAmbience((r.ambient || defaultAmbience(r)).filter((a) => typeof a === 'string' || test(a.if)).map((a) => (typeof a === 'string' ? a : a.sound)).concat(!r.micro && (S.act || 1) >= 3 ? ['aura'] : []).concat(!r.micro && (S.act || 1) >= 4 ? ['bells'] : [])); }
  $('#room-name').textContent = r.name;
  const fpz = G.S.ended ? null : focusPuzzle(); const tnw = G.S.ended || !nextLineOn() ? null : threadNow(); const pl = !G.S.ended && typeof patternsLead === 'function' && patternsLead() ? patternLine() : ''; $('#hover').dataset.pattern = pl && typeof patternFresh === 'function' && patternFresh() ? pl : ''; $('#hover').dataset.mind = tnw ? 'Next: ' + fill(tnw.step.t).replace(/^"|"$/g, '') : pl ? pl : fpz ? 'On your mind: ' + fill(fpz.title) : '';
  const qb = $('#b-quest'); if (qb) qb.classList.toggle('fresh', !!G.ui.threadFresh);
  const ab = $('#b-amb'); if (ab) { ab.textContent = SND.amb ? 'Sounds on' : 'Sounds off'; ab.setAttribute('aria-pressed', !!SND.amb); }
  const sb = $('#b-sound'); if (sb) { sb.textContent = !SND.music ? 'Music off' : (SND.ctx && SND.ctx.state !== 'running' ? 'Tap for music' : 'Music on'); sb.setAttribute('aria-pressed', SND.music); }
  $('#hover').textContent = '';
  if (typeof gripRender === 'function') gripRender();
  if (typeof colourRender === 'function') colourRender(); // r8 story: Next line first (above), color level here

  // exits
  const kn = knownExits(r); const unknown = exits(r).length - kn.length;
  $('#exits').innerHTML = kn.map((e) => `<button class="exit${test(e.if) ? '' : ' locked'}" data-to="${e.to}">${esc(e.label)}</button>`).join('')
    + (unknown ? `<button class="exit unknown" data-hidden-hint="1" title="Look around: touching things reveals new places">${unknown === 1 ? 'One path not yet found' : unknown + ' paths not yet found'}</button>` : '');

  // verbs
  newVerbs();
  $('#verbs').innerHTML = verbsNow().map((v) => `<button class="verb${G.ui.verb === v.id ? ' on' : ''}${G.ui.verbFlash === v.id ? ' fresh' : ''}${fadedVerbs().has(v.id) ? ' ghost' : ''}${verbClass(v)}${typeof gripFxClass === 'function' ? gripFxClass(v.id) : ''}" data-verb="${v.id}" aria-pressed="${G.ui.verb === v.id}">${verbLabel(v)}</button>`).join('') + (typeof gripFxCrumble === 'function' ? gripFxCrumble() : '');

  // inventory: config.inventorySlots, heavy items span two
  let used = 0;
  let inv = S.inv.map((id) => {
    const it = item(id); const size = it.size || 1; used += size;
    return `<button class="slot full${size > 1 ? ' wide' : ''}${G.ui.sel === id ? ' sel' : ''}" data-item="${id}" title="${esc(it.name)}">${glyph(it)}<span>${esc(it.name)}</span></button>`;
  }).join('');
  for (let i = used; i < c.inventorySlots; i++) inv += '<div class="slot empty" aria-hidden="true"></div>';
  $('#inv').innerHTML = inv;
  $('#inv-count').textContent = `${used}/${c.inventorySlots}`;
  const ih = document.querySelector('#side .side-h span'); if (ih) ih.textContent = (S.act || 1) >= 5 ? 'Holding, for now' : 'Carrying';
  $('#hint').textContent = G.ui.sel ? `What do you want to use the ${item(G.ui.sel).name.toLowerCase()} on?` : hintFor(G.ui.verb);
  $('#hint').classList.toggle('active', !!G.ui.sel);

  // friend
  $('#friend').hidden = !S.friend;
  if (S.friend) $('#friend').innerHTML = `${friendFace()}<span><b>${esc(S.friend)}</b><em>${S.flags.friendAway ? 'Away in town' : 'Working beside you'}</em></span>`;
  $('#friend').classList.toggle('away', !!S.flags.friendAway);

  // meters + season clock
  $('#meters').innerHTML = Object.entries(c.meters).map(([k, m]) => `<div class="meter" title="${esc(m.tip || '')}"><i class="m-${k}">${meterIcon(k)}</i><span>${k === 'spirit' && (S.act || 1) >= 3 ? 'Presence' : m.label}</span><b>${S.meters[k]}</b><div class="pips">${Array.from({ length: m.max }, (_, i) => `<em class="${i < S.meters[k] ? 'on m-' + k : ''}"></em>`).join('')}</div></div>`).join('');
  $('#clock').innerHTML = seasonClock();
  const hm = $('#hudmeters'); if (hm) hm.innerHTML = hudMeters();
  hudClasses();
  if (!HUD.full && !HUD.left) setTimeout(autoLandscape, 0);
  fxApply(); fxCheck(); nbBadge();

  // text window
  let html = G.out.map((t) => `<p>${t}</p>`).join('');
  const ch = G.ui.choice;
  if (ch) {
    const opts = ch.options.filter((o) => test(o.if));
    html += `<p class="ask">${fill(ch.prompt)}</p><div class="choices">${opts.map((o, i) => `<button class="choice" data-choice="${i}">${fill(o.text)}</button>`).join(' ')}</div>`;
  }
  typeOut($('#text'), html || '<p class="dim">…</p>');
  textFold(!!ch);
  if (ch) setTimeout(() => { if (!TYPE.nodes) revealChoices(); }, 40);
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
    if (!awake(r) && !r.micro && !TAP.pencilTold) { TAP.pencilTold = true; toast('Nothing to reach there yet. The things in color are the ones you can touch now.'); }
  }
  const wasOpen = ringOpen();
  closeRing();
  TAP.t = now; TAP.x = e.clientX; TAP.y = e.clientY; TAP.id = hsId;
  if (hsId && !wasOpen) TAP.timer = setTimeout(() => { TAP.t = 0; actHotspot(hsId); }, DOUBLE_MS - 40);
  else if (!hsId && !wasOpen && ['listen', 'stay', 'be'].includes(G.ui.verb) && !G.ui.sel) TAP.timer = setTimeout(() => { TAP.t = 0; actPlace(G.ui.verb); }, DOUBLE_MS - 40); // the whole place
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
    petals = verbs.filter((v) => v.id !== 'use' || (typeof gripState === 'function' && gripState('make') === 'gone')).map((v) => `<button class="petal" data-ring="verb" data-ring-verb="${v.id}" data-ring-hs="${hsId}">${v.label}</button>`);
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
  if (!r.micro) html += perception(r, rnd);
  if (!r.micro) html += motion(r, rnd, sky, amb);
  el.innerHTML = html;
}
/* As you change, so does what you see: Amiya's crayon turns up in the scenes, and the
   world begins to shimmer at the edges. Cheap layers; lighter mode drops the shimmer. */
const CRAYON = [
  (c) => `<path d="M20 50 q0 -40 30 -40 q30 0 30 40 v30 h-60 z" fill="none" stroke="${c}" stroke-width="4"/><circle cx="66" cy="58" r="3" fill="${c}"/>`,
  (c) => `<path d="M50 50 m-4 0 a4 4 0 1 1 8 0 a8 8 0 1 1 -16 0 a12 12 0 1 1 24 0 a16 16 0 1 1 -32 0 a20 20 0 1 1 40 0" fill="none" stroke="${c}" stroke-width="3.5"/>`,
  (c) => `<circle cx="50" cy="50" r="16" fill="none" stroke="${c}" stroke-width="4"/>${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = i * Math.PI / 4; return `<path d="M${50 + Math.cos(a) * 24} ${50 + Math.sin(a) * 24} L${50 + Math.cos(a) * 36} ${50 + Math.sin(a) * 36}" stroke="${c}" stroke-width="3.5"/>`; }).join('')}`,
  (c) => `<path d="M20 50 q30 -30 60 0 q-30 30 -60 0 z" fill="none" stroke="${c}" stroke-width="3.5"/><circle cx="50" cy="50" r="8" fill="${c}"/>`,
  (c) => `<path d="M25 80 l10 -30 l10 30 M35 50 v-16 M27 40 h16 M35 28 m-6 0 a6 6 0 1 1 12 0 a6 6 0 1 1 -12 0 M58 80 l8 -24 l8 24 M66 56 v-12 M60 48 h12 M66 38 m-5 0 a5 5 0 1 1 10 0 a5 5 0 1 1 -10 0 M43 42 h17" fill="none" stroke="${c}" stroke-width="3"/>`,
  (c) => `<path d="M50 18 l8 22 h24 l-19 14 l7 23 l-20 -14 l-20 14 l7 -23 l-19 -14 h24 z" fill="none" stroke="${c}" stroke-width="3.5"/>`,
];
function perception(r, rnd) {
  const act = G.S.act || 1; let o = '';
  if (act >= 2) {
    const cols = ['#d94a3a', '#e8902a', '#8a4ac8', '#3a9a5a', '#3a6ad0', '#e05aa0'];
    const n = Math.min(4, act - 1);
    for (let i = 0; i < n; i++) {
      const x = 8 + rnd() * 80, y = 12 + rnd() * 62, sz = 5 + rnd() * 4, c = cols[Math.floor(rnd() * cols.length)], k = Math.floor(rnd() * CRAYON.length);
      o += `<i class="lf crayon" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${sz.toFixed(1)}%;--dl:-${(rnd() * 8).toFixed(1)}s"><svg viewBox="0 0 100 100" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${CRAYON[k](c)}</svg></i>`;
    }
  }
  if (act >= 3) o += `<i class="lf veil a${Math.min(act, 5)}"></i>`;
  return o;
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
    // each blade is its own small layer, swaying on the graphics chip (one big swaying SVG made slower machines stutter)
    for (let i = 0; i < 14; i++) { const x = rnd() * 1536, h = 28 + rnd() * 40, y = 1024 - rnd() * 30, bend = (rnd() * 16 - 8).toFixed(0);
      o += `<i class="lf blade" style="left:${(x / 15.36).toFixed(2)}%;top:${((y - h) / 10.24).toFixed(2)}%;height:${(h / 10.24).toFixed(2)}%;--d:${(2.6 + rnd() * 2).toFixed(1)}s;--dl:-${(rnd() * 4).toFixed(1)}s"><svg viewBox="-12 0 24 ${h.toFixed(0)}" preserveAspectRatio="none"><path d="M0 ${h.toFixed(0)} q${(rnd() * 10 - 5).toFixed(0)} ${(-h / 2).toFixed(0)} ${bend} ${(-h + 2).toFixed(0)}" stroke="${gc}" stroke-width="${(2.5 + rnd() * 2).toFixed(1)}" fill="none" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></i>`; }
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
  return { go: 'Go where? Tap a door, a gate or a path in the picture.', look: 'Look at something', take: 'Take what? Take something in your pack to set it down here.', use: 'Use: choose an item, or a thing in the scene', open: 'Open what?', close: 'Close what?', speak: 'Speak to whom?', eat: 'Eat what?', make: 'Make: choose materials or a place to work', listen: 'Listen to what? Everything here makes a sound.', stay: 'Stay with what? Time passes. Things arrive.', soften: 'Soften toward what? Stop pushing.', release: 'Let go of what? Tap an item in your pack to release it.' }[v] || '';
}

/* what the turning of the season is waiting on, in plain words (config.gateWords) */
function seasonWaits() {
  const g = (cfg().seasonGates || [])[phaseIndex()]; if (!g || G.S.ended) return '';
  const atoms = []; const walk = (c) => { if (!c) return; if (c.all) c.all.forEach(walk); else atoms.push(c); }; walk(g);
  const W = cfg().gateWords || {};
  const word = (c) => (c.flag ? W[c.flag] : c.meter ? W['meter:' + c.meter[0]] : c.elapsed ? W.elapsed : null);
  const left = atoms.filter((c) => !test(c)).map(word).filter(Boolean);
  return left.length ? `<p class="dim small">The season is waiting on: ${left.map(esc).join(', ')}.</p>` : '';
}
function seasonClock() {
  const p = phases(); const idx = phaseIndex(); const n = p.length - 1;
  const segs = p.slice(0, -1).map((name, i) => `<div class="seg${i < idx ? ' past' : i === idx ? ' now' : ''}" style="--c:${cfg().phaseTints[i]}"><span>${name}</span></div>`).join('');
  const day = Math.floor(G.S.tick || 0) + 1; // a tick is a day: four walks make a day, a wait is one, a night is half
  return `<div class="clock-head"><b>${idx === n ? 'First frost' : p[idx]}</b><span>${idx === n ? 'The year is done' : 'Day ' + day}</span></div>
    <div class="clock-bar">${segs}<div class="needle" style="left:${(Math.min(idx, n) / n * 100 + (idx < n ? 100 / n / 2 : 0)).toFixed(1)}%"></div></div>`;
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
  // page numbers come off whole ("p. 482 and PDF p. 490", "p. 249-250; PDF p. 248"), with the joins between them
  // the book's section titles name a state; the game doesn't, so that word comes off on screen
  return String(ref).replace(/\s+in Colorado\b/g, ' in the High Country').replace(/\bColorado\s+/g, '').replace(/\s*\("[^)]*"\)/g, '').replace(/(?:,\s*|\s+and\s+|\s+)?PDF pp?\.\s*[\d\-–]+(?:\s*(?:,|and)\s*[\d\-–]+)*/g, '').replace(/\s+pp?\.\s*[\d\-–]+(?:\s*(?:,|and)\s*[\d\-–]+)*/g, '').replace(/\.\s+(Book [12]:)/g, '; $1').replace(/\.\s+Neither book[^;]*/g, '')
    .split(';').map((x) => x.trim().replace(/^(?:and|,)\s*/, '').replace(/[,\s]+$/, '')).filter(Boolean).join('; ').replace(/^Book 1:\s*/, '').replace(/Book 2:\s*/g, '"Fermenting With Your Best Friend," ').replace(/^(Part [A-Za-z]+)/, '"Doing It With Your Best Friend," $1').replace(/;\s*Book 1:\s*/g, '; ');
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
    ov.innerHTML = `<div class="sheet"><div class="sheet-art">${paint(c.introArt || [], 1536, 640, 'wci')}</div><h2>${esc(c.title)}</h2><div class="intro-text">${c.intro.map((p) => `<p>${fill(p)}</p>`).join('')}<div class="row t-after"><button class="big" id="b-begin">Begin</button></div></div></div>`;
    // the opening types itself out, like everything else; tap to show it all
    const it = ov.querySelector('.intro-text'); if (it && !G.ui.introTyped) { G.ui.introTyped = true; typeOut(it, it.innerHTML, true); }
  } else if (o.kind === 'name') {
    ov.innerHTML = `<div class="sheet"><h2>${esc(c.friendPrompt.title)}</h2>${c.friendPrompt.text.map((p) => `<p>${p}</p>`).join('')}
      <form id="f-name" class="name-form"><label for="friend-name">Your best friend's name</label><input id="friend-name" maxlength="24" autocomplete="off" placeholder="${esc(c.friendDefaultName)}"><button class="big" type="submit">That's them</button></form></div>`;
    setTimeout(() => { const i = $('#friend-name'); if (i) i.focus(); }, 30);
  } else if (o.kind === 'death') {
    const d = G.C.deaths[o.id] || { title: 'The end', joke: 'Something went wrong.', lesson: '' };
    ov.innerHTML = `<div class="sheet death"><div class="sheet-art">${paint(d.art || [], 800, 420, 'wcd')}</div><h2>${esc(d.title)}</h2><p class="joke">${fill(d.joke)}</p><div class="lesson"><b>The land's lesson</b><p>${fill(d.lesson)}</p></div>${(G.S.act || 1) >= 3 && c.deathTeaching ? `<p class="teaching">${c.deathTeaching}</p>` : ''}<div class="row"><button class="big" id="b-retry">Go back a moment</button></div></div>`;
  } else if (o.kind === 'end') {
    const e = evaluateEnd();
    const end = (o.ending && (c.endingList || []).find((x) => x.id === o.ending)) || (c.endingList || []).find((x) => !x.id && test(x.if) && (x.won === undefined || x.won === e.won)) || (e.won ? c.endings.win : c.endings.lose);
    if (e.won && !G.S.flags.wonOnce) { G.S.flags.wonOnce = true; }
    archiveYear(end.title, o.ending || (e.won ? 'win' : 'lose'));
    if (end.white) {
      const lines = typeof expandSlots === 'function' ? expandSlots(end.text) : end.text.slice(); if (end.holo && G.S.flags.crossedOnce) lines.splice(1, 0, "You've stood at this edge once before. This time, nobody asks you to go back.");
      (end.more || []).filter((m) => test(m.if)).forEach((m) => lines.splice(Math.max(1, lines.length - 1), 0, m.text)); // what you tended comes with you
      { const yi = lines.findIndex((l) => /And one you know\. Yours\./.test(l)); const own = typeof ownLast === 'function' ? ownLast() : ''; if (yi >= 0 && own) lines.splice(yi + 1, 0, `<span class="pencil">“${ownEsc(own)}”</span>`); } // r11: one of the lines you wrote, in your own hand
      // white light, and no answers
      ov.innerHTML = `<div class="whiteout${end.holo ? ' holo' : ''}" role="dialog" aria-label="The end">${end.holo ? `<div class="holo-field" aria-hidden="true">${($('#paintimg') || {}).src ? `<img class="holo-a" src="${$('#paintimg').src}" alt=""><img class="holo-b" src="${$('#paintimg').src}" alt="">` : ''}<div class="holo-glow"></div></div>` : ''}${lines.map((p, i) => `<p style="--d:${2 + i * 4.2}s">${fill(p)}</p>`).join('')}<p class="w-end" style="--d:${3 + lines.length * 4.2 + 2}s">The end.</p><button class="w-again" id="b-new" style="--d:${3 + lines.length * 4.2 + 6}s">Start again at the gate</button></div>`;
      return;
    }
    ov.innerHTML = `<div class="sheet end"><div class="sheet-art">${paint(end.art || c.introArt || [], 1536, 640, 'wce')}</div><h2>${esc(end.title)}</h2>${(typeof expandSlots === 'function' ? expandSlots(end.text) : end.text).map((p) => `<p>${fill(p)}</p>`).join('')}
      ${end.final ? `<p class="final-line">${end.final}</p>` : ''}
      ${o.ending ? '' : '<h3>Winter stores</h3>'}<ul class="checks"${o.ending ? ' hidden' : ''}>${e.checks.map((x) => `<li class="${x.ok ? 'ok' : ''}">${x.ok ? '✓' : '○'} ${esc(x.label)}</li>`).join('')}</ul>
      ${(c.epilogue || []).filter((x) => test(x.if)).length ? `<h3>What became of everyone</h3>${c.epilogue.filter((x) => test(x.if)).map((x) => `<p>${fill(x.text)}</p>`).join('')}` : ''}
      ${beliefsHtml(true)}
      ${ripplesHtml('What you set moving')}
      ${openPuzzles().length ? `<h3>Left for next year</h3><p class="dim">${openPuzzles().map((p) => fill(p.title)).join(' · ')}</p>` : ''}
      <p class="dim">You were: ${esc(being())}. One of ${(c.endingList || []).length} endings. Your choices, and who you became, decided which.</p>
      ${e.bonus.length ? `<h3>Titles earned</h3><p>${e.bonus.map((b) => `<b>${esc(b.title)}</b>`).join(' · ')}</p>` : ''}
      <p class="dim">Skills learned: ${nbCount().got} of ${nbCount().all}</p>
      <div class="row"><button class="big" id="b-new">Start a new year</button></div></div>`;
  } else if (o.kind === 'notebook') {
    // one entry per real skill: the small pages merged into it are read together, under its lead
    const key0 = o.open ? nbKey(o.open) : null;
    let open = key0 && nbHas(key0) ? G.C.skills[key0] : null;
    // the family's small pages are read together, one journal per hand, not one entry per scrap
    const fold = open && nbFolded(nbPart(key0)) ? nbPart(key0) : null;
    const foldIds = fold ? G.S.skills.filter((id) => G.C.skills[id] && nbPart(id) === fold) : [];
    G.S.nbRead = G.S.nbRead || {};
    if (fold) { foldIds.forEach((id) => { G.S.nbRead[id] = true; }); setTimeout(nbBadge, 0); open = null; }
    if (open) { nbMembers(key0).forEach((id) => { if (G.S.skills.includes(id)) G.S.nbRead[id] = true; }); setTimeout(nbBadge, 0); }
    const parts = nbParts();
    // pages in the order the notebook lists them, so you can turn them back and forth
    const order = parts.flatMap(([p, ks]) => (nbFolded(p) ? [] : ks.filter(nbHas)));
    const at = open ? order.indexOf(key0) : -1;
    const pager = open ? `<div class="row nb-pager">${at > 0 ? `<button class="ghost" id="b-nb-prev" data-skill="${order[at - 1]}">← ${esc(nbTitle(order[at - 1]))}</button>` : ''}${at >= 0 && at < order.length - 1 ? `<button class="ghost" id="b-nb-next" data-skill="${order[at + 1]}">${esc(nbTitle(order[at + 1]))} →</button>` : ''}</div>` : '';
    const view = o.view || 'map';
    const vbtn = (v, label) => `<li><button class="nb-l${!o.open && view === v ? ' on' : ''}" data-nbview="${v}">${label}</button></li>`;
    const views = vbtn('map', "Amiya's drawing") + (fieldCards().length ? vbtn('field', 'Try it for real') : '') + (figuredList().length ? vbtn('figured', 'What you figured out') : '') + ((cfg().patterns || []).length ? vbtn('patterns', 'Patterns') : '') + vbtn('web', 'The web of your year') + (G.S.past ? vbtn('last', 'A journal from last year') : '');
    const nav = parts.map(([p, ks]) => {
      const got = ks.filter(nbHas); if (!got.length) return '';
      if (nbFolded(p)) { const ids = G.S.skills.filter((id) => G.C.skills[id] && nbPart(id) === p); return `<h3>${esc(p)}</h3><ul><li><button class="nb-l${fold === p ? ' on' : ''}${ids.some(nbIsUnread) ? ' unread' : ''}" data-skill="${ids[ids.length - 1]}">${esc(p)} <small class="pg">(${ids.length} ${ids.length === 1 ? 'page' : 'pages'})</small></button></li></ul>`; }
      return `<h3>${esc(p)}</h3><ul>${got.map((k) => { const s = G.C.skills[k]; return `<li><button class="nb-l${open && key0 === k ? ' on' : ''}${nbIsUnread(k) ? ' unread' : ''}" data-skill="${k}">${esc(nbTitle(k))}${s.source === 'story' ? ' <small class="pg">✎</small>' : ''}${s.source === 'voice' ? ' <small class="pg">❝</small>' : ''}</button></li>`; }).join('')}</ul>`;
    }).join('');
    let body;
    if (fold) body = `<div class="eyebrow">Read together</div><h3>${esc(fold)}</h3>${foldIds.slice().reverse().map((id) => { const s2 = G.C.skills[id]; return `<section class="nb-fold"><h4>${esc(s2.title)}</h4>${(s2.text || []).map((p2) => `<p>${fill(p2)}</p>`).join('')}${typeof replyBoxHtml === 'function' ? replyBoxHtml(id) : ''}${s2.hand ? `<p class="src">${esc(s2.hand)}</p>` : ''}</section>`; }).join('')}`;
    else if (open && open.nb) body = `<div class="eyebrow">${esc(nbPart(key0))}</div><h3>${esc(nbTitle(key0))}</h3>${open.nb.lead.map((p) => `<p class="nb-lead">${fill(p)}</p>`).join('')}${tryNote(key0)}${nbMore(key0)}${pager}`;
    else if (open) body = `<div class="eyebrow">${esc(open.part)}</div><h3>${esc(open.title)}</h3>${open.art ? `<div class="drawing">${paint(open.art, 800, 520, 'wcnb')}</div>` : ''}${open.text.map((p) => `<p>${fill(p)}</p>`).join('')}${typeof replyBoxHtml === 'function' ? replyBoxHtml(key0) : ''}${tryNote(key0)}${nbSrc(open)}${pager}`;
    else body = notebookView(view);
    ov.innerHTML = `<div class="sheet notebook"><h2>Notebook</h2><p class="nb-intro">What you learned, what you figured out, and the pages you found. Tap a title to read it. New ones have a dot.</p><p class="margin-title">${esc(((c.acts || [])[(G.S.act || 1) - 1] || {}).margin || '')} <span>${esc(being())}</span></p><div class="nb"><nav><ul class="nb-views">${views}</ul>${nav}</nav>
      <article>${body}</article></div>
      <div class="row"><button class="big" data-close>Close the notebook</button></div></div>`;
  } else if (o.kind === 'quest') {
    const qs = (c.quests || []).filter((q) => test(q.show));
    const thread = qs.find((q) => q.title === 'The Thread');
    const others = qs.filter((q) => q !== thread);
    const open = others.filter((q) => !test(q.done)), done = others.filter((q) => test(q.done));
    const ask = (c.seasonAsks || [])[phaseIndex()];
    let hero = ask ? `<section class="season-ask"><div class="eyebrow">${esc(phaseIndex() === phases().length - 1 ? 'First frost' : phaseName())} asks</div><p>${fill(ask)}</p></section>` : '';
    if (thread) {
      const steps = thread.steps.filter((st) => test(st.show));
      const tn = threadNow(); const cur = tn ? tn.step : steps[steps.length - 1];
      hero += `<section class="thread-card"><div class="eyebrow">Next</div><p class="thread-note">${fill(cur ? cur.t : thread.text)}</p>
        <p class="dim">${test(thread.done) ? fill(thread.doneText) : tn && tn.step.why ? fill(tn.step.why) : (threadWaiting() ? `You did what it asked. Something else is waiting, back in the ${esc(threadWaiting())}.` : 'The newest note they left. Where does it point?')}</p>
        <p class="dim small">${fill(thread.text)}</p>
        ${steps.length > 1 ? `<details class="thread-past"><summary>Their notes so far (${steps.length - 1})</summary><ul>${steps.filter((st) => st !== cur).map((st) => `<li>${test(st.done) ? '✓' : '○'} ${fill(st.t)}</li>`).join('')}</ul></details>` : ''}</section>`;
    } else {
      const first = open[0];
      hero += first ? `<section class="thread-card"><div class="eyebrow">Right now</div><p class="thread-note">${fill(first.title)}</p><p class="dim">${fill(first.text)}</p>${first.steps ? `<ul class="thread-steps">${first.steps.filter((st) => test(st.show)).map((st) => `<li class="${test(st.done) ? 'ok' : ''}">${test(st.done) ? '✓' : '○'} ${fill(st.t)}</li>`).join('')}</ul>` : ''}</section>` : '';
    }
    const rest = thread ? open : open.slice(1);
    G.ui.threadFresh = false;
    const pzOpen = openPuzzles(), fp = focusPuzzle(), solved = puzzleList().filter((p) => (G.S.pz || {})[p.id] === 'done');
    // r9 depth: only what you've already found out shows; the rest is one open circle, not a recipe
    const pzSteps = (p) => { if (!p.steps) return ''; const st = p.steps.filter((x) => test(x.show)); const dn = st.filter((x) => test(x.done)); return `<ul class="thread-steps">${dn.map((x) => `<li class="ok">✓ ${fill(x.t)}</li>`).join('')}${dn.length < st.length ? `<li>○ ${(() => { const nx = st.find((x) => !test(x.done)); return nx && nx.ahead ? fill(nx.ahead) : '…'; })()}</li>` : ''}</ul>`; };
    const mind = pzOpen.length || seasonWaits() ? `<section class="mind-card"><div class="eyebrow">For when you have a moment</div>${fp ? `<p class="thread-note">${fill(fp.title)}</p><p class="dim">${fill(fp.line || '')}</p>${pzSteps(fp)}<button class="ghost" data-focus="">Walk away from it for now</button>` : '<p class="dim">Nothing, for the moment. Pick one up when you\'re ready.</p>'}
      ${pzOpen.filter((p) => p !== fp).map((p) => `<div class="also"><b>${fill(p.title)}</b>${pzWaiting(p) ? ' <span class="dim">(waiting on the world)</span>' : ''} <button class="ghost" id="b-focus-${esc(p.id)}" data-focus="${esc(p.id)}">Turn to this</button></div>`).join('')}
      ${seasonWaits()}<p class="dim small">Only a few things call at once. Solve one and the land offers another.${solved.length ? ` Solved so far: ${solved.length}.` : ''}</p></section>` : '';
    const frost = G.S.ended || phaseIndex() >= phases().length - 1 || G.S.flags.frostCame;
    // r10: at the frost, nothing is "open" any more: what you didn't get to is left for next year
    const leftHtml = frost && pzOpen.length ? `<section class="mind-card"><div class="eyebrow">Left for next year</div><p class="dim">${pzOpen.map((p) => fill(p.title)).join(' · ')}</p></section>` : '';
    const head = frost ? 'First frost. The year has answered; what you chose is what you have.' : `${phaseName()}. Choices you make here echo all the way to First Frost.`;
    // calm: each open chapter shows only where it is now; finished chapters fold into one line
    const nowItem = (q) => { const st = (q.steps || []).filter((x) => test(x.show)); const nx = st.find((x) => !test(x.done)); const k = st.filter((x) => test(x.done)).length;
      return `<li><b>${fill(q.title)}</b><span>${nx ? `${fill(nx.t)}${st.length > 1 ? ` <small class="dim">(${k + 1} of ${st.length})</small>` : ''}` : fill(q.text)}</span></li>`; };
    const year = `${rest.length ? `<h3>${frost ? 'Left for next year' : 'Still open'}</h3><ol class="quest calm">${rest.map(nowItem).join('')}</ol>` : ''}${done.length ? `<details class="quest-done"><summary>Finished (${done.length})</summary><p class="dim">${done.map((q) => `✓ ${fill(q.title)}`).join('<br>')}</p></details>` : ''}`;
    const shown = G.S.ended ? leftHtml : frost ? leftHtml : mind;
    ov.innerHTML = `<div class="sheet"><h2>The Thread</h2><p class="dim">${esc(head)}</p>${hero}${shown}
      ${shown ? (year.trim() ? `<details class="quest-more"><summary>The whole year</summary>${year}</details>` : '') : year}
      <div class="row"><button class="big" data-close>Close</button></div></div>`;
  } else if (o.kind === 'log') {
    ov.innerHTML = `<div class="sheet"><h2>What's happened</h2>${beliefsHtml(false)}${ripplesHtml('Ripples so far')}<h3>Day by day</h3><div class="log">${G.S.log.slice().reverse().map((l) => `<p>${l}</p>`).join('')}</div><div class="row"><button class="big" data-close>Close</button></div></div>`;
  } else if (o.kind === 'menu') {
    ov.innerHTML = `<div class="sheet small"><h2>Menu</h2><div class="col">
      <button class="big" data-close>Back to the land</button>
      <button class="big" id="b-save">Save here</button>
      <button class="big" id="b-load">Load last save</button>
      <button class="big ghost" id="b-music">Music: ${SND.music ? 'on' : 'off'}</button>
      <button class="big ghost" id="b-amb">Sounds of the land: ${SND.amb ? 'on' : 'off'}</button>
      <label class="vol">Music volume <input type="range" id="vol-music" min="0" max="100" step="5" value="${Math.round(SND.vol.music * 100)}" aria-label="Music volume"></label>
      <label class="vol">Sounds volume <input type="range" id="vol-sounds" min="0" max="100" step="5" value="${Math.round(SND.vol.sounds * 100)}" aria-label="Sounds volume"></label>
      <button class="big" id="b-stop">Stop for now</button>
      <p class="care">If any of this stirs something heavy, you don't have to carry it alone. In the US, call or text <b>988</b> (Suicide &amp; Crisis Lifeline), any time. Elsewhere, findahelpline.com.</p>
      <button class="big ghost" id="b-outside">Go-outside prompts: ${outsideOn() ? 'on' : 'off'}</button>
      <button class="big ghost" id="b-hands">Skills: ${handsPref() ? 'hands-on' : 'just choose'}</button>
      <button class="big ghost" id="b-nextline">Next line: ${nextLineOn() ? 'on' : 'off'}</button>
      <button class="big ghost" id="b-typed">Text pace: ${PACE_NAMES[TYPE.pace] || 'gentle'}</button>
      <button class="big" id="b-help">How to play</button>
      ${o.confirm ? '<p class="warn">Start over in Late Spring? Your current year will be lost.</p><button class="big danger" id="b-new">Yes, start over</button>' : '<button class="big ghost" id="b-restart">New game</button>'}
      </div><p class="dim">${G.savedAt ? 'Saved ' + new Date(G.savedAt).toLocaleTimeString() + '. ' : ''}The game also saves every time you enter a new place.</p></div>`;
  } else if (o.kind === 'outside') {
    const t = o.id === 'break' ? (o.stopping ? c.outsideStop : c.outsideBreak) : (c.outside || []).find((x) => x.id === o.id);
    ov.innerHTML = `<div class="sheet small outside"><div class="eyebrow">${o.id === 'break' ? (o.stopping ? 'For now' : 'A break') : 'Try it for real'}</div><h2>${esc(t.title)}</h2><p>${fill(t.text)}</p>${(t.steps || []).length ? `<ol class="fc-steps">${t.steps.map((x) => `<li>${fill(x)}</li>`).join('')}</ol>` : ''}
      <div class="row"><button class="big" id="b-go-out" data-oid="${esc(o.id)}">${o.id === 'break' ? 'Go outside' : "I'll go try it"}</button>${o.stopping ? '<button class="big ghost" id="b-go-out" data-oid="break">Just stop for now</button>' : '<button class="big ghost" data-close>Not now</button>'}</div></div>`;
  } else if (o.kind === 'vision') {
    const V = (c.visions || {})[o.id] || { steps: [] }; const st = o.step || 0; const last = st >= V.steps.length - 1;
    ov.innerHTML = `<div class="vision-screen pal-${esc(V.palette || 'fold')}" role="dialog" aria-label="A vision"><div class="vz-field" aria-hidden="true"><i class="vz-a"></i><i class="vz-b"></i><i class="vz-c"></i></div>
      <div class="vz-body"><p class="vz-x" style="--k:${st}">${fill(V.steps[st] || '')}</p><button class="vz-btn" id="${last ? 'b-vision-end' : 'b-vision-next'}">${last ? esc(V.back || 'Come back') : '…'}</button></div></div>`;
  } else if (o.kind === 'portal') {
    const P = c.portal || []; const st = o.step || 0;
    let body = `<p class="pt-x">${fill(P[st] || '')}</p>`;
    if (st === 2) {
      const rip = (G.S.ripples || []).slice(-6).map((r) => `<li>${r.text}</li>`);
      const bel = (G.S.beliefs || []).slice(-3).map((b) => `<li>"${esc(b.you)}"</li>`);
      const n = G.S.skills.filter((k) => ['book', 'general', 'teaching'].includes((G.C.skills[k] || {}).source)).length;
      body += `<ul class="pt-review">${rip.concat(bel).join('') || '<li>The gate, the bucket, the first fire.</li>'}</ul><p class="pt-x dim">${n ? `${n} things learned. Every one of them still yours.` : 'Almost nothing learned yet. All of it still ahead.'}</p>`;
    }
    const btns = st === 3 ? `<button class="w-again" id="b-portal-back">Go back. There's more to learn.</button><button class="w-again" id="b-portal-next">Stay a little longer.</button>`
      : st >= 4 ? `<button class="w-again" id="b-portal-back">Go back.</button>` : `<button class="w-again" id="b-portal-next">Go on</button>`;
    ov.innerHTML = `<div class="portal-screen step-${st}" role="dialog" aria-label="Elsewhere"><div class="pt-light" aria-hidden="true"></div><div class="pt-body">${body}<div class="pt-row">${btns}</div></div></div>`;
  } else if (o.kind === 'pause') {
    const pz = (c.pauses || {})[o.id] || {};
    ov.innerHTML = `<div class="pause-screen" role="dialog" aria-label="${esc(pz.title || 'A pause')}"><div class="breath" aria-hidden="true"></div><p class="pz-t">${esc(pz.title || '')}</p><p class="pz-x">${fill(pz.text || '')}</p><button class="w-again" data-close>Open your eyes</button></div>`;
  } else if (o.kind === 'away') {
    ov.innerHTML = `<div class="away"><p class="away-1">Go on.</p><p class="away-2">The homestead will be right here.</p><button class="w-again" id="b-back" data-oid="${esc(o.id)}">I'm back</button></div>`;
  } else if (o.kind === 'help') {
    ov.innerHTML = `<div class="sheet small"><h2>How to play</h2>${c.help.map((p) => `<p>${p}</p>`).join('')}<div class="row"><button class="big" data-close>Got it</button></div></div>`;
  }
}

/* ---------- title ---------- */
/* ---------- the title: the gate at dusk, inking itself into color ---------- */
const TITLE = { pencil: null, color: null };
function titleArt() {
  if (TITLE.color) return TITLE;
  const keep = G.S; if (!G.S) G.S = newState();
  try {
    const r = G.C.rooms.gate;
    const shapes = (r.art || []).filter((a) => !a.if || test(a.if));
    (r.hotspots || []).forEach((h) => { if (!h.if || test(h.if)) (h.art || []).filter((a) => !a.if || test(a.if)).forEach((a) => shapes.push(a)); });
    const dusk = nightShapes(r, 0.3);
    const mk = (holes) => { const svg = pencilWrap(paint(enrich(shapes).concat([{ brush: 'vignette' }]), 1536, 1024, 'wtl', ' width="1536" height="1024"'), holes, overlayMarkup(dusk)); return URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); };
    TITLE.pencil = mk([]);
    TITLE.color = mk(r.colorHoles || []);
  } catch (e) { /* title art is decoration */ }
  G.S = keep;
  return TITLE;
}
function renderTitle() {
  const c = cfg();
  $('#game').classList.add('is-title');
  const saved = loadSave();
  const years = (typeof pastYears === 'function' ? pastYears() : []).length;
  const art = titleArt();
  const flies = Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${45 + ((i * 53) % 50)}%;--d:${6 + (i % 7)}s;--dl:${-(i % 9)}s;--dx:${((i * 29) % 60) - 30}px;--dy:${-20 - (i % 5) * 12}px"></i>`).join('');
  const lines = years ? ['A year has gone around.', 'The town is still quiet.', 'Someone has added stones to the cairns.'] : String(c.subtitle).split(/(?<=\.)\s+/);
  $('#title').innerHTML = `<div class="t-bg" aria-hidden="true">${art.pencil ? `<img src="${art.pencil}" alt="" decoding="async"><img class="t-ink" src="${art.color}" alt="" decoding="async">` : ''}</div>
    <div class="t-sun" aria-hidden="true"></div><div class="t-flies" aria-hidden="true">${flies}</div><div class="t-shade" aria-hidden="true"></div>
    <div class="t-top"><p class="t-kicker">A story in one year</p><h1>${esc(c.title)}</h1>
      <p class="t-lines">${lines.map((l, i) => `<span style="--i:${i}">${esc(l)}</span>`).join(' ')}</p></div>
    <div class="t-bottom">
      ${window.HG_MIDSAVE ? `<button class="big t-go" id="b-continue">Play from ${esc(phases()[Math.min(phases().length - 1, saved && saved.season !== undefined ? saved.season : 3)]).toLowerCase()}</button>` : `<button class="big t-go" id="b-start">${saved && saved.started ? 'Start again at the gate' : 'Walk up to the gate'}</button>`}
      <div class="t-row">${window.HG_MIDSAVE ? '<button class="t-link" id="b-start">Start at the gate instead</button>' : ''}${saved && saved.started && !window.HG_MIDSAVE ? `<button class="t-link" id="b-continue">Continue · ${esc(phases()[Math.min(phases().length - 1, saved.season !== undefined ? saved.season : Math.floor(saved.tick / cfg().ticksPerPhase))])}</button>` : ''}<button class="t-link" id="b-help">How to play</button></div>
      <p class="t-fine">${esc(c.credit)}</p>
    </div>`;
  if (!TITLE.wired) {
    TITLE.wired = true;
    // the first touch anywhere on the title starts the music
    $('#title').addEventListener('pointerdown', () => { if (typeof sndStart === 'function') try { sndStart(); } catch (e) { /* no audio */ } }, { once: true });
  }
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
    if (id === 'b-amb') { sndStart(); SND.amb = !SND.amb; sndSavePrefs(); if (SND.ambBus) SND.ambBus.gain.value = SND.amb ? 0.7 * sv() : 0; render(); return; }
    if (id === 'b-music' || id === 'b-sound') { sndStart(); SND.music = !SND.music; sndSavePrefs(); if (SND.musicBus) SND.musicBus.gain.value = SND.music ? 0.9 * mv() : 0; render(); return; }
    if (id === 'b-amb') { sndStart(); SND.amb = !SND.amb; sndSavePrefs(); if (SND.ambBus) SND.ambBus.gain.value = SND.amb ? 0.7 * sv() : 0; return renderOverlay(); }
    if (id === 'z-in') { const b = $('#scene').getBoundingClientRect(); return zoomAt(1.4, b.left + b.width / 2, b.top + b.height / 2); }
    if (id === 'z-out') { const b = $('#scene').getBoundingClientRect(); return zoomAt(1 / 1.4, b.left + b.width / 2, b.top + b.height / 2); }
    if (id === 'z-reset') return zoomReset();
    if (id === 'b-full') return setFull(!HUD.full);
    if (id === 'b-vision-next') { G.ui.overlay.step = (G.ui.overlay.step || 0) + 1; return renderOverlay(); }
    if (id === 'b-vision-end') { G.ui.overlay = null; return render(); }
    if (id === 'b-portal-next') { G.ui.overlay.step = (G.ui.overlay.step || 0) + 1; return renderOverlay(); }
    if (id === 'b-portal-back') {
      const dz = G.C.deaths[G.ui.overlay.id] || {};
      let undo = G.ui.overlay.undo || G.undo; try { undo = undo || localStorage.getItem('homestead_undo'); localStorage.removeItem('homestead_undo'); } catch (err) { /* storage blocked */ }
      const did = G.ui.overlay.id;
      if (undo) G.S = JSON.parse(undo);
      G.undo = null; G.ui = { verb: G.ui.verb || 'look', sel: null, choice: null, overlay: null };
      begin();
      say('<i>You come back all at once, gasping, a moment before it happened. The light is ordinary light again. Your hands are shaking, and they are yours.</i>');
      if (dz.skill) learn(dz.skill);
      if (dz.lesson) say(`<span class="dim"><b>The land's lesson:</b> ${fill(dz.lesson)}</span>`);
      const again = G.S.flags['died_' + did]; G.S.flags['died_' + did] = true; // the body remembers: the same death teaches once
      G.S.flags.crossedOnce = true; G.S.counts.crossings = (G.S.counts.crossings || 0) + 1; if (!again) evolve(3);
      save(); return finish();
    }
    if (id === 'b-stop') { save(); G.ui.overlay = null; offerOutside(true); return renderOverlay(); }
    if (id === 'b-go-out') { G.S.outside = G.S.outside || {}; if (t.dataset.oid !== 'break') G.S.outside[t.dataset.oid] = 'going'; save(); G.ui.overlay = { kind: 'away', id: t.dataset.oid }; return renderOverlay(); }
    if (id === 'b-back') { G.S.outside = G.S.outside || {}; if (t.dataset.oid !== 'break') G.S.outside[t.dataset.oid] = new Date().toISOString().slice(0, 10); G.lastOutside = Date.now(); G.ui.overlay = null; begin(); say('<i>Welcome back. How was it out there?</i>'); save(); return finish(); }
    if (id === 'b-outside') { try { localStorage.setItem('hg_outside', outsideOn() ? '0' : '1'); } catch (err) { /* private mode */ } return renderOverlay(); }
    if (id === 'b-nextline') { try { localStorage.setItem('hg_next', nextLineOn() ? '0' : '1'); } catch (err) { /* private mode */ } return renderOverlay(); }
    if (id === 'b-hands') { try { localStorage.setItem('hg_hands', handsPref() ? '0' : '1'); } catch (err) { /* private mode */ } return renderOverlay(); }
    if (id === 'b-typed') { const order = ['gentle', 'slow', 'quick', 'off']; TYPE.pace = order[(order.indexOf(TYPE.pace) + 1) % order.length]; try { localStorage.setItem('hg_pace', TYPE.pace); } catch (err) { /* private mode */ } typeFinish(); return renderOverlay(); }
    if (id === 'b-side') return setSide(!HUD.side);
    if (id === 'b-pack') { HUD.pack = !HUD.pack; return hudClasses(); }
    if (id === 'b-start' || id === 'b-new') return startNew();
    let undo = G.undo; try { undo = undo || localStorage.getItem('homestead_undo'); } catch (err) { /* storage blocked */ }
    if (id === 'b-retry' && undo) {
      // a death is a lesson, not a reset: back to the moment before
      const did = G.ui.overlay && G.ui.overlay.id;
      G.S = JSON.parse(undo); if (did) G.S.flags['died_' + did] = true; G.undo = null; try { localStorage.removeItem('homestead_undo'); } catch (err) { /* storage blocked */ } G.ui = { verb: G.ui.verb || 'look', sel: null, choice: null, overlay: null };
      G.out = ['<i>A moment earlier. The lesson stays with you.</i>'];
      return render();
    }
    if (id === 'b-continue' || id === 'b-load' || id === 'b-retry') {
      const s = loadSave();
      if (!s) { G.ui.overlay = null; return startNew(); }
      G.S = s; G.ui = { verb: G.ui.verb || 'look', sel: null, choice: null, overlay: null };
      const ask = (cfg().seasonAsks || [])[phaseIndex()];
      const fpz = focusPuzzle();
      G.out = [`<i>You pick up where you left off. ${esc(phaseName())}, ${esc(plainName(room().name))}.</i>`].concat(fpz ? [`<span class="calling">On your mind: <b>${fill(fpz.title)}</b>. ${fill(fpz.line || '')}</span>`] : ask && !G.S.ended ? [`<span class="dim">${fill(ask)}</span>`] : []);
      return render();
    }
    if (id === 'b-begin') { G.ui.overlay = null; begin(); enter(cfg().start); return finish(); }
    if (id === 'b-help') { G.ui.overlay = { kind: 'help' }; return renderOverlay(); }
    if (id === 'b-save') { save(); G.ui.overlay = { kind: 'menu' }; return renderOverlay(); }
    if (id === 'b-restart') { G.ui.overlay = { kind: 'menu', confirm: true }; return renderOverlay(); }
    if (id === 'b-menu') { G.ui.overlay = { kind: 'menu' }; return renderOverlay(); }
    if (id === 'b-notebook') { const un = nbUnread(); G.ui.overlay = { kind: 'notebook', open: un.length ? un[un.length - 1] : null }; return renderOverlay(); }
    if (id === 'b-wait') { if (!G.S || !G.S.started || G.ui.choice) return; G.ui.overlay = null; return waitAWhile(); }
    if (id === 'b-quest') { G.ui.overlay = { kind: 'quest' }; return renderOverlay(); }
    if (id === 'b-print-cards') return printCards();
    if (id === 'b-log') { G.ui.overlay = { kind: 'log' }; return renderOverlay(); }
    if (t.dataset.reply !== undefined && G.ui.overlay && G.ui.overlay.kind === 'notebook') { const [pg, n] = t.dataset.reply.split('|'); const ta = [...document.querySelectorAll('#overlay textarea.reply-own')].find((x) => x.dataset.page === pg); nbReply(pg, +n, ta ? ta.value : ''); return renderOverlay(); } // r10: write back (r11: in your own words too)
    if (t.dataset.skill && G.ui.overlay && G.ui.overlay.kind === 'notebook') { G.ui.overlay.open = t.dataset.skill; return renderOverlay(); }
    if (t.dataset.nbview && G.ui.overlay && G.ui.overlay.kind === 'notebook') { G.ui.overlay.open = null; G.ui.overlay.view = t.dataset.nbview; return renderOverlay(); }
    if (t.dataset.focus !== undefined && G.ui.overlay && G.ui.overlay.kind === 'quest') { G.S.focus = t.dataset.focus || null; if (t.dataset.focus) G.S.counts['pznudge_' + t.dataset.focus] = 0; return renderOverlay(); }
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
    if (t.dataset.hiddenHint) { begin(); say(`<span class="dim">${esc(pathClue())}</span>`); return finish(); }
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

function threadWaiting() {
  const ev = (cfg().events || []).find((e) => /^th\d+$/.test(e.id) && !(G.S.fired || {})[e.id] && e.room && test(e.if));
  return ev ? plainName(room(ev.room).name).replace(/^The /, '').toLowerCase() : '';
}
// the field card for a notebook entry (any skill merged into it), with its tick box
function tryNote(key) {
  const ms = nbMembers(key);
  const t = (cfg().outside || []).find((x) => x.skill && ms.includes(x.skill)); if (!t) return '';
  return `<div class="try"><b>Try it for real</b>${fieldCardBody(t)}</div>`;
}

/* ---------- "Try it for real": field cards ----------
   After each real skill, a small card: something to try outside, in a few plain steps, with
   only the game's own methods and numbers. A tick box ("we did it outside") is kept in this
   browser, and the cards print cleanly. */
function fieldDone() { try { return JSON.parse(localStorage.getItem('hg_field') || '{}') || {}; } catch (e) { return {}; } }
function setFieldDone(id, on) {
  const d = fieldDone();
  if (on) d[id] = new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }); else delete d[id];
  try { localStorage.setItem('hg_field', JSON.stringify(d)); } catch (e) { /* storage blocked: the tick lasts this visit */ }
  return d[id] || '';
}
function fieldCards() {
  const S = G.S; if (!S) return [];
  return (cfg().outside || []).filter((o) => (o.skill && S.skills.includes(o.skill)) || (o.flag && S.flags[o.flag]) || (o.act && (S.act || 1) >= o.act));
}
function fieldCardBody(t) {
  const done = fieldDone()[t.id];
  return `${t.text ? `<p>${fill(t.text)}</p>` : ''}${(t.steps || []).length ? `<ol class="fc-steps">${t.steps.map((s) => `<li>${fill(s)}</li>`).join('')}</ol>` : ''}<label class="fc-tick"><input type="checkbox" data-field="${esc(t.id)}"${done ? ' checked' : ''}> We did it outside <span class="dim fc-when">${done ? esc(done) : ''}</span></label>`;
}
function fieldHtml() {
  const cards = fieldCards(); const more = (cfg().outside || []).length - cards.length;
  return `<div class="eyebrow">For outside</div><h3>Try it for real</h3><p class="dim">Small things to try in the real world, from what you learned here. Tick one when you've done it.</p>
    ${cards.map((t) => `<section class="fcard"><h4>${esc(t.title)}</h4>${fieldCardBody(t)}</section>`).join('')}
    ${more > 0 ? `<p class="dim small">${more} more will appear as you learn.</p>` : ''}
    <div class="row"><button class="ghost" id="b-print-cards">Print these cards</button></div>`;
}
function printCards() {
  const done = fieldDone();
  let el = document.getElementById('print-cards');
  if (!el) { el = document.createElement('div'); el.id = 'print-cards'; document.body.appendChild(el); }
  el.innerHTML = `<h1>Try it for real</h1><p class="pc-sub">From the Gateless Homestead Gate. Stay safe: knives, water and anything hot, always with an adult.</p>${fieldCards().map((t) => `<section class="pc-card"><h2>${esc(t.title)}</h2>${t.text ? `<p class="pc-why">${fill(t.text)}</p>` : ''}<ol>${(t.steps || []).map((s) => `<li>${fill(s)}</li>`).join('')}</ol><p class="pc-tick">${done[t.id] ? '☑' : '☐'} We did it outside. When: ${done[t.id] ? esc(done[t.id]) : '________________'}</p></section>`).join('')}`;
  document.body.classList.add('printing-cards');
  const off = () => { document.body.classList.remove('printing-cards'); window.removeEventListener('afterprint', off); };
  window.addEventListener('afterprint', off);
  try { window.print(); } catch (e) { /* no printer */ }
  setTimeout(off, 1000);
}
document.addEventListener('change', (e) => {
  const t = e.target; if (!t || !t.dataset || t.dataset.field === undefined) return;
  const when = setFieldDone(t.dataset.field, t.checked);
  // every copy of this card on screen agrees, without redrawing the page you're reading
  document.querySelectorAll(`input[data-field="${t.dataset.field}"]`).forEach((x) => { x.checked = t.checked; const w = x.parentNode.querySelector('.fc-when'); if (w) w.textContent = when; });
});
// what you figured out: one or two sentences for each puzzle you solved
function figuredList() {
  const txt = cfg().nbPuzzles || {};
  return (typeof puzzleList === 'function' ? puzzleList() : []).filter((p) => (G.S.pz || {})[p.id] === 'done' && (txt[p.id] || p.doneText));
}
function figuredHtml() {
  const txt = cfg().nbPuzzles || {};
  return `<div class="eyebrow">Puzzles</div><h3>What you figured out</h3>${figuredList().map((p) => `<section class="nb-fold"><h4>${fill(p.title)}</h4><p>${fill(txt[p.id] || p.doneText)}</p></section>`).join('')}`;
}
function handsPref() { try { return localStorage.getItem('hg_hands') !== '0'; } catch (e) { return true; } }
/* family pages are drafts awaiting the family's own words: the note stays in the source, not on screen */
function undraft(C) {
  const cut = (t) => typeof t === 'string' ? t.replace(/\s*\(Draft fragment[^)]*\)/g, '').replace(/\s*A draft,? awaiting the family's own words\.?/g, '').trim() : t;
  Object.values(C.skills || {}).forEach((sk) => { sk.hand = cut(sk.hand); if (Array.isArray(sk.text)) sk.text = sk.text.map(cut); });
}
/* the "paths not yet found" chip: a soft nudge toward one thing that would show the way */
function pathClue() {
  const r = room(); const hs = hotspots(r);
  const e = exits(r).find((x) => !exitKnown(x, r) && x.hidden && (x.hidden.by || []).some((id) => hs.some((h) => h.id === id)));
  if (!e) return 'Somewhere here, a way you haven\'t noticed yet. Look closely at things. Some places only show themselves to people who pay attention.';
  const h = hs.find((x) => e.hidden.by.includes(x.id));
  return `Somewhere here, a way you haven't noticed yet. Your eye keeps going back to the ${h.name.toLowerCase()}.`;
}
async function boot() {
  wire();
  try { G.C = await loadContent(); undraft(G.C); }
  catch (err) {
    $('#title').innerHTML = '<h1>The Gateless Homestead Gate</h1><p class="sub">The content folder couldn\'t be loaded.</p><p class="fine">Browsers block reading JSON files straight from disk. From the game folder, run <code>python3 -m http.server</code> and open http://localhost:8000, or open the bundled single-file build.</p>';
    return;
  }
  document.title = G.C.config.title;
  render();
}
window.addEventListener('DOMContentLoaded', boot);
window.HG = G;

function shrinkFlash() { const d = document.createElement('div'); d.className = 'shrink-flash'; document.body.appendChild(d); setTimeout(() => d.remove(), 1500); if (typeof sfx === 'function') sfx('shrink'); }
// Tap the place name under the scene to see its card again.
document.addEventListener('click', (e) => {
  if (e.target.closest('#room-name') && G.S && G.S.started) sceneCard(room(), true);
  // tap a "Learned:" line to read that page in the Notebook
  const sk = e.target.closest('span.skill[data-skill]');
  if (sk && G.S && G.S.started && G.S.skills.includes(sk.dataset.skill)) { G.ui.overlay = { kind: 'notebook', open: sk.dataset.skill }; renderOverlay(); }
});

/* ---------- things move: doors swing, lids lift, what you take flies to your pack ----------
   The moving piece is cut from the painting itself (the scene image as a background,
   sized and offset to the hotspot), so it's the real painted door that opens. */
const ACT_RAW = actHotspot;
actHotspot = function (id) {
  if (G.S && (G.S.act || 1) >= 5) G.S.counts.stillness = (G.S.counts.stillness || 0) + 1;
  const pre = actSnap(id);
  ACT_RAW(id);
  try { if (pre) actAnimate(pre); } catch (e) { /* animation is decoration only */ }
};
function actSnap(id) {
  if (!G.S || !G.S.started || HUD.side) return null;
  const h = hotspots().find((x) => x.id === id); const img = $('#paintimg');
  if (!h || !img || !img.src) return null;
  return { id, h, verb: G.ui.verb, room: G.S.room, src: img.src, inv: G.S.inv.slice(),
    state: JSON.stringify([G.S.flags, G.S.found || {}, G.S.inv]) }; // not counts: they tick on every tap, which made a locked gate look like it swung open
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
  const changed = moved || JSON.stringify([G.S.flags, G.S.found || {}, G.S.inv]) !== pre.state;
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

/* ---------- a lighter mode for slower machines ----------
   A few seconds into play, count frames. If they come slowly, quiet the decorative motion
   (clouds, swaying grass, half the motes) and remember the choice on this device. */
const FX = { checked: false };
try { if (localStorage.getItem('hg_lowfx') === '1') document.documentElement.classList.add('lowfx-pref'); } catch (e) { /* private mode */ }
function fxApply() { const g = $('#game'); if (g && document.documentElement.classList.contains('lowfx-pref')) g.classList.add('lowfx'); }
function fxCheck() {
  if (FX.checked || !G.S || !G.S.started) return;
  FX.checked = true;
  if (document.documentElement.classList.contains('lowfx-pref')) return fxApply();
  setTimeout(() => {
    let n = 0, slow = 0, last = performance.now();
    const f = () => { const now = performance.now(); if (now - last > 30) slow++; last = now; if (++n < 90) requestAnimationFrame(f); else if (slow > 30) { document.documentElement.classList.add('lowfx-pref'); fxApply(); try { localStorage.setItem('hg_lowfx', '1'); } catch (e) { /* private mode */ } } };
    requestAnimationFrame(f);
  }, 2500);
}

/* ---------- the Notebook, made findable ----------
   An unread count on the Notebook button, and the first time you learn anything, a plain
   explanation of where it went. */
// one entry per real skill: a skill with "into" is read as part of that entry (content: r8notebook.py)
function nbKey(id) { const s = G.C.skills[id]; return s && s.into && G.C.skills[s.into] ? s.into : id; }
function nbGroups() {
  if (G.nbG && G.nbG.C === G.C) return G.nbG;
  const g = { C: G.C, members: {} };
  Object.keys(G.C.skills).forEach((id) => { (g.members[nbKey(id)] = g.members[nbKey(id)] || []).push(id); });
  Object.values(g.members).forEach((ms) => ms.sort((a, b) => (nbKey(a) === a ? -1 : 0) - (nbKey(b) === b ? -1 : 0)));
  return (G.nbG = g);
}
function nbMembers(key) { return nbGroups().members[key] || [key]; }
function nbHas(key) { return nbMembers(key).some((id) => G.S.skills.includes(id)); }
function nbTitle(key) { const s = G.C.skills[key] || {}; return (s.nb && s.nb.title) || s.title || ''; }
function nbPart(key) { const s = G.C.skills[key] || {}; return (s.nb && s.nb.part) || s.part || ''; }
// headings in the notebook's own order (config.nbParts), then the rest as the content lists them
function nbParts() {
  const by = {};
  Object.keys(nbGroups().members).forEach((k) => { (by[nbPart(k)] = by[nbPart(k)] || []).push(k); });
  const first = (cfg().nbParts || []).filter((p) => by[p]);
  return first.concat(Object.keys(by).filter((p) => !first.includes(p))).map((p) => [p, by[p]]);
}
// skills (not pages) you know, of all there are, counted as notebook entries
function nbCount() {
  const keys = Object.keys(nbGroups().members).filter((k) => ['book', 'general'].includes((G.C.skills[k] || {}).source));
  return { got: keys.filter(nbHas).length, all: keys.length, solved: figuredList().length };
}
// the small pages merged into an entry, under the lead, for anyone who wants the numbers
function nbMore(key) {
  const ms = nbMembers(key).filter((id) => G.S.skills.includes(id));
  const strip = (t) => String(t).replace(/<span class="ess">[^<]*<\/span>/g, '').trim();
  const secs = ms.map((id) => { const s = G.C.skills[id]; const lines = (s.text || []).map(strip).filter(Boolean); return lines.length ? `<section class="nb-fold"><h4>${esc(s.title)}</h4>${lines.map((p) => `<p>${fill(p)}</p>`).join('')}</section>` : ''; }).join('');
  return secs ? `<details class="nb-more"><summary>The details${ms.length > 1 ? ` (${ms.length} pages)` : ''}</summary>${secs}${nbSrc(G.C.skills[ms[0]])}</details>` : '';
}
function nbSrc(s) {
  if (s.source === 'story' || s.source === 'voice') return `<p class="src">${esc(s.hand || 'From the family\'s journals.')}</p>`;
  if (s.source === 'teaching') return '<p class="src">Carved, painted or written somewhere on the homestead. From Part One of the book.</p>';
  if (s.source === 'general') return '<p class="src general">General homesteading practice.</p>';
  return `<p class="src">From ${esc(bookRef(s.ref || ('Part: ' + s.part)))}</p>`;
}
function nbRaw(id) { return !((G.S.nbRead || {})[id]); }
// an entry is new if any page in it you've learned is unread
function nbIsUnread(id) { return nbMembers(nbKey(id)).some((m) => G.S.skills.includes(m) && nbRaw(m)); }
// the family's small pages fold into one journal per hand; a journal with anything new counts once
const NB_FOLD = ["Yoshua's Journal", "Aja's Notes", 'How It Began', 'Their Mistakes', 'Teachings', 'Voices', 'The Thread', 'A Fourth Hand'];
function nbFolded(part) { return NB_FOLD.includes(part); }
function nbUnread() {
  if (!(G.S && G.S.started)) return [];
  const seen = {}; const out = [];
  G.S.skills.forEach((id) => {
    if (!G.C.skills[id] || !nbRaw(id)) return;
    const k = nbKey(id); const p = nbPart(k); const tag = nbFolded(p) ? 'part:' + p : k;
    if (seen[tag]) return; seen[tag] = true; out.push(nbFolded(p) ? id : k);
  });
  return out;
}
function nbBadge() {
  const b = $('#b-notebook'); if (!b || !G.S) return;
  // the Notebook is something you find (in the mailbox, or on the kitchen table)
  const has = G.S.flags.hasNotebook || G.S.skills.length > 4;
  b.hidden = !has;
  if (!has) return;
  const n = nbUnread().length;
  b.innerHTML = 'Notebook' + (n ? ` <span class="nb-badge" aria-label="${n} unread">${n}</span>` : '');
  b.classList.toggle('has-new', n > 0);
}

/* ---------- text that writes itself out, the way Shadowgate's does ----------
   New story text types out letter by letter at a reading pace, pausing a beat at full
   stops. Tap the text (or do anything) to show it all at once. Choices appear when the
   text is done. Long passages type faster. Off for reduced motion, and in the Menu. */
/* text types out at a reading pace, Shadowgate-style: letters per second, with a breath at each stop */
const PACES = { slow: 14, gentle: 19, quick: 32 };
const TYPE = { pace: (() => { try { const v = localStorage.getItem('hg_pace'); if (v) return v; if (localStorage.getItem('hg_typed') === '0') return 'off'; } catch (e) { /* private mode */ } return matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'gentle'; })(), last: null, raf: null, nodes: null, el: null,
  get on() { return this.pace !== 'off'; } };
const PACE_NAMES = { gentle: 'gentle (the default)', slow: 'slow', quick: 'quick', off: 'all at once' };
/* a question shouldn't sit below the fold: bring the choices into view once they're written */
function revealChoices() {
  const c = document.querySelector('#text .choices'); if (!c) return;
  try { c.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } catch (e) { c.scrollIntoView(false); }
}
function typeFinish() {
  if (TYPE.raf) cancelAnimationFrame(TYPE.raf);
  TYPE.raf = null;
  if (TYPE.nodes) TYPE.nodes.forEach((n) => { n.node.textContent = n.full; });
  if (TYPE.el) { TYPE.el.classList.remove('typing'); TYPE.el.querySelectorAll('.t-wait, .t-cur').forEach((x) => x.classList.remove('t-wait', 't-cur')); }
  TYPE.nodes = null;
  if (G.ui && G.ui.choice) revealChoices();
}
function typeOut(el, html, force) {
  const same = !force && html === TYPE.last;
  typeFinish();
  el.innerHTML = html;
  TYPE.last = html;
  if (same || !TYPE.on || navigator.webdriver || !G.S || (!G.S.started && !force)) return;
  // walk the story paragraphs (not the choice buttons) and empty their text, keeping the markup
  const nodes = [];
  el.querySelectorAll(':scope > p').forEach((p) => {
    p.classList.add('t-wait');
    const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
    let n; while ((n = w.nextNode())) { if (n.textContent.length) { nodes.push({ node: n, full: n.textContent, p }); n.textContent = ''; } }
  });
  el.querySelectorAll('.choices, .t-after').forEach((c) => c.classList.add('t-wait'));
  if (!nodes.length) return typeFinish();
  const cps = PACES[TYPE.pace] || PACES.gentle;
  TYPE.nodes = nodes; TYPE.el = el; el.classList.add('typing');
  let i = 0, pos = 0, budget = 0, last = performance.now(), holdUntil = 0;
  const step = (now) => {
    if (now < holdUntil) { last = now; TYPE.raf = requestAnimationFrame(step); return; }
    budget += Math.min(0.1, (now - last) / 1000) * cps; last = now;
    while (budget >= 1 && i < nodes.length) {
      const cur = nodes[i]; if (cur.p.classList.contains('t-wait')) { el.querySelectorAll('.t-cur').forEach((x) => x.classList.remove('t-cur')); cur.p.classList.remove('t-wait'); cur.p.classList.add('t-cur'); }
      const c = cur.full[pos++]; cur.node.textContent = cur.full.slice(0, pos); budget -= 1;
      if (pos >= cur.full.length) { i++; pos = 0; if (i < nodes.length && nodes[i].p !== cur.p) { holdUntil = now + 750; budget = 0; break; } }
      const next = cur.full[pos] || ' ';
      if ((c === '.' || c === '!' || c === '?') && next === ' ') { holdUntil = now + 600; budget = 0; break; }
      if ((c === ',' || c === ';' || c === ':') && next === ' ') { holdUntil = now + 260; budget = 0; break; }
    }
    const cp = (nodes[i] || nodes[nodes.length - 1]).p;
    if (el.scrollHeight > el.clientHeight) { const d = cp.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom; if (d > 0) el.scrollTop += d; }
    if (i < nodes.length) TYPE.raf = requestAnimationFrame(step); else typeFinish();
  };
  TYPE.raf = requestAnimationFrame(step);
}
// tap the story text to show it all at once
document.addEventListener('pointerdown', (e) => { if (TYPE.nodes && e.target.closest('#textbox, .intro-text') && !e.target.closest('button')) typeFinish(); });
document.addEventListener('keydown', () => { if (TYPE.nodes) typeFinish(); });

/* ---------- r8 story: color as the game ----------
   One number, G.S.colour (engine colourNow), sets how much color the world has: the scene image
   gets a CSS saturate() (cheap: one filter on one image, GPU-composited), and until Amiya's blue
   comes back, a little sepia warms the blues out. When it rises, color spills in like ink. */
function patternFresh() { const S = G.S; const p = S && S.patLast && (S.pat || {})[S.patLast]; return p !== undefined && (S.counts.steps || 0) - p <= 12; }
function colourRender() {
  const game = document.getElementById('game'); if (!game || !G.S) return;
  const c = typeof colourCfg === 'function' ? colourCfg() : null;
  const v = c && G.S.colour !== undefined ? G.S.colour : 1;
  const sep = c && c.blue && !G.S.colourBlue ? 0.28 * (1 - v * 0.6) : 0;
  game.style.setProperty('--sat', String(v));
  game.style.setProperty('--sep', sep.toFixed(3));
  game.classList.toggle('greyed', v < 0.995 || sep > 0.001);
  if (G.ui.colourFlood) {
    const big = G.ui.colourFlood >= 0.08; G.ui.colourFlood = 0;
    const sc = document.getElementById('scene'); if (!sc) return;
    sc.querySelectorAll('.inkspill').forEach((n) => n.remove());
    const d = document.createElement('div'); d.className = 'inkspill' + (big ? ' big' : ''); d.setAttribute('aria-hidden', 'true');
    sc.appendChild(d); setTimeout(() => d.remove(), 3600);
    if (big && typeof sfx === 'function') { try { sfx('bloom'); } catch (e) { /* sound off */ } }
  }
}

/* volume sliders in the Menu */
document.addEventListener('input', (e) => {
  const id = e.target && e.target.id;
  if (id === 'vol-music' || id === 'vol-sounds') { if (typeof sndStart === 'function' && !SND.ctx) sndStart(); sndVolume(id === 'vol-music' ? 'music' : 'sounds', (+e.target.value || 0) / 100); }
});
