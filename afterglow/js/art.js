/* AFTERGLOW — art kit. Every scene is a 320x200 pixel-ish SVG painting,
   built from flat blocks the way an 8-bit artist would. */

const C = {
  ink: '#0b0a12', night: '#141428', navy: '#1d2b53', plum: '#3b2a4a', wine: '#7e2553',
  green: '#008751', moss: '#3e6b2f', leaf: '#5fa83a', lime: '#a8e05f',
  brown: '#ab5236', bark: '#6b3d24', wood: '#8f5a32', tan: '#c8a06a', sand: '#e0c890',
  grey: '#5f574f', stone: '#8a8580', light: '#c2c3c7', white: '#fff1e8',
  red: '#ff004d', orange: '#ffa300', yellow: '#ffec27', sky: '#29adff', blue: '#1e6fb8',
  pink: '#ff77a8', peach: '#ffccaa', teal: '#2bb5a0', aur1: '#38ff9c', aur2: '#ff4f8b',
  snow: '#eef4ff', frost: '#cfe3ff',
};

const R = (x, y, w, h, c, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${ex}/>`;
const PL = (pts, c, ex = '') => `<polygon points="${pts}" fill="${c}" ${ex}/>`;
const CI = (x, y, r, c, ex = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${ex}/>`;
const EL = (x, y, rx, ry, c, ex = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${ex}/>`;
const LN = (x1, y1, x2, y2, c, w = 1, ex = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${ex}/>`;
const TX = (x, y, s, c, sz = 6, ex = '') => `<text x="${x}" y="${y}" fill="${c}" font-size="${sz}" font-family="'Press Start 2P', monospace" ${ex}>${s}</text>`;

/* --- time & season aware sky --- */
function skyColors() {
  const h = hour();
  if (S.act === 3) return h < 7 || h >= 17 ? ['#0d1330', '#1b2350'] : ['#9aa6b8', '#cfd6e0'];
  if (h < 5.9 || h >= 20.3) return ['#0a0b20', '#1a1240'];
  if (h < 6.6) return ['#3b2a6a', '#ff8a5c'];
  if (h >= 19.3) return ['#2a1d5a', '#ff7a4a'];
  if (S.act === 2) return flag('smokeClear') ? ['#4a9ae8', '#c8e4f8'] : ['#c88a5a', '#ecc89a'];
  if (S.act === 4) return ['#5ec4ff', '#bfeaff'];
  return ['#3aa0ff', '#a8dcff'];
}
function aurora(x, y, w, h) {
  if (!(S.act === 1 && isNight()) && !(flag('auroraNight'))) return '';
  let s = `<g class="aurora">`;
  for (let i = 0; i < 5; i++) {
    const yy = y + 4 + i * (h / 7);
    const c = i % 2 ? C.aur2 : C.aur1;
    s += `<path d="M${x} ${yy + 6} Q${x + w * 0.25} ${yy - 6} ${x + w * 0.5} ${yy + 4} T${x + w} ${yy}" stroke="${c}" stroke-width="${3 + (i % 3)}" fill="none" opacity="${0.55 - i * 0.07}" class="aur a${i}"/>`;
  }
  return s + '</g>';
}
function stars(x, y, w, h, n = 14, seed = 3) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const sx = x + ((i * 37 * seed) % w), sy = y + ((i * 53 + seed * 7) % Math.max(1, h));
    s += R(sx, sy, 1, 1, C.white, `class="twinkle t${i % 4}"`);
  }
  return s;
}
function sky(x, y, w, h, id = 'sk') {
  const [a, b] = skyColors();
  let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
  s += R(x, y, w, h, `url(#${id})`);
  if (isNight()) s += stars(x, y, w, h * 0.7, Math.floor(w / 8));
  s += aurora(x, y, w, h * 0.8);
  if (S.act === 2 && !isNight() && !flag('smokeClear')) s += CI(x + w * 0.8, y + h * 0.25, Math.min(10, h / 4), '#ff6a3a', 'opacity=".85"');
  return s;
}
function snowfall(x = 0, y = 0, w = 320, h = 200, n = 40) {
  if (S.act !== 3) return '';
  let s = '<g class="snowfall">';
  for (let i = 0; i < n; i++) {
    const sx = x + ((i * 47) % w), sy = y + ((i * 29) % h);
    s += `<rect x="${sx}" y="${sy}" width="2" height="2" fill="${C.snow}" class="flake f${i % 5}"/>`;
  }
  return s + '</g>';
}
function heat() {
  if (S.act !== 2 || flag('smokeClear')) return '';
  return R(0, 0, 320, 200, '#c86a2a', 'opacity="0.10" class="heatwave"');
}

/* --- first-person room shell (Shadowgate-style perspective box) --- */
function room(o = {}) {
  const wall = o.wall || '#6b5a7a', side = o.side || '#55476a', floor = o.floor || '#6b4a30', ceil = o.ceil || '#3a3048';
  let s = '';
  s += PL('0,0 320,0 280,22 40,22', ceil);
  s += PL('0,0 40,22 40,152 0,200', side);
  s += PL('320,0 280,22 280,152 320,200', side);
  s += R(40, 22, 240, 130, wall);
  s += PL('0,200 40,152 280,152 320,200', floor);
  // floor boards / tiles
  if (o.tile) {
    for (let i = 1; i < 6; i++) { const y = 152 + i * i * 1.8; s += LN(40 - i * 7, y, 280 + i * 7, y, o.tile, 1); }
    for (let i = 0; i <= 8; i++) { const x = 40 + i * 30; s += LN(x, 152, 160 + (x - 160) * 1.33, 200, o.tile, 1); }
  } else {
    for (let i = 0; i <= 10; i++) { const x = 40 + i * 24; s += LN(x, 152, 160 + (x - 160) * 1.33, 200, 'rgba(0,0,0,.25)', 1); }
  }
  s += R(40, 148, 240, 4, o.trim || 'rgba(0,0,0,.25)');
  // ceiling edge
  s += R(40, 22, 240, 2, 'rgba(0,0,0,.2)');
  return s;
}
// door on the left or right side wall (perspective trapezoid)
function sideDoor(side, c = '#5a3a22', open = false) {
  const x1 = 8, x2 = 32;
  const top = (x) => 22 * (x / 40) + 40 - x * 0.25, bot = (x) => 200 - x * 1.2;
  let pts;
  if (side === 'left') pts = `${x1},${top(x1) + 10} ${x2},${top(x2) + 18} ${x2},${bot(x2)} ${x1},${bot(x1)}`;
  else pts = `${320 - x1},${top(x1) + 10} ${320 - x2},${top(x2) + 18} ${320 - x2},${bot(x2)} ${320 - x1},${bot(x1)}`;
  let s = PL(pts, open ? C.ink : c, 'stroke="rgba(0,0,0,.5)" stroke-width="1"');
  const kx = side === 'left' ? 27 : 293;
  if (!open) s += R(kx, 120, 2, 3, C.yellow);
  return s;
}
function backDoor(x, w = 34, c = '#5a3a22', label = '') {
  let s = R(x, 82, w, 70, C.ink) + R(x + 2, 84, w - 4, 68, c) + R(x + 5, 88, w - 10, 26, 'rgba(0,0,0,.18)') + R(x + 5, 120, w - 10, 26, 'rgba(0,0,0,.18)');
  s += R(x + w - 8, 118, 3, 3, C.yellow);
  if (label) s += TX(x + 3, 80, label, C.light, 4);
  return s;
}
function windowBack(x, y, w, h, o = {}) {
  let s = R(x - 3, y - 3, w + 6, h + 6, o.frame || '#d8c8b0');
  s += `<g clip-path="url(#wc_${x}_${y})"><defs><clipPath id="wc_${x}_${y}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs>`;
  s += sky(x, y, w, h, `skw_${x}_${y}`);
  // distant rooftops
  const hc = isNight() ? '#0a0a18' : (S.act === 3 ? '#6a7080' : '#3a3550');
  s += PL(`${x},${y + h} ${x},${y + h * 0.72} ${x + w * 0.2},${y + h * 0.6} ${x + w * 0.4},${y + h * 0.72} ${x + w * 0.4},${y + h} `, hc);
  s += PL(`${x + w * 0.5},${y + h} ${x + w * 0.5},${y + h * 0.78} ${x + w * 0.7},${y + h * 0.64} ${x + w * 0.9},${y + h * 0.78} ${x + w * 0.9},${y + h}`, hc);
  if (S.act === 3) s += R(x, y + h - 4, w, 4, C.snow);
  s += snowfall(x, y, w, h, 8);
  s += '</g>';
  s += R(x + w / 2 - 1, y, 2, h, o.frame || '#d8c8b0') + R(x, y + h / 2 - 1, w, 2, o.frame || '#d8c8b0');
  if (S.act === 3) s += R(x, y, w, h, C.frost, 'opacity=".25"');
  if (o.covered) s += R(x - 4, y - 4, w + 8, h + 8, '#6a3d5a') + R(x - 4, y - 4, w + 8, 3, '#4a2a40') + LN(x, y + 8, x + w, y + 8, '#8a5a7a', 1) + LN(x, y + h - 8, x + w, y + h - 8, '#8a5a7a', 1);
  return s;
}

/* --- props --- */
const prop = {
  bed(x, y, c = '#3a5aa0') {
    return R(x, y, 90, 26, c) + R(x, y + 26, 90, 8, '#2a2a3a') + R(x - 4, y - 22, 8, 56, C.wood) + R(x + 2, y - 4, 26, 10, C.white) + R(x + 30, y - 2, 60, 6, '#4a6ab8');
  },
  nightstand(x, y) { return R(x, y, 26, 30, C.wood) + R(x + 2, y + 4, 22, 10, '#7a4a28') + R(x + 11, y + 8, 4, 2, C.yellow) + R(x, y + 30, 3, 4, C.bark) + R(x + 23, y + 30, 3, 4, C.bark); },
  clock(x, y, on) { return R(x, y, 18, 10, '#222') + (on ? TX(x + 2, y + 8, '6:00', C.red, 5) : R(x + 2, y + 2, 14, 6, '#111')); },
  lamp(x, y) { return PL(`${x},${y} ${x + 14},${y} ${x + 18},${y + 12} ${x - 4},${y + 12}`, '#e8d8a0') + R(x + 6, y + 12, 3, 10, '#aaa') + R(x + 1, y + 22, 13, 3, '#888'); },
  closet(x, y, open) {
    let s = R(x, y, 50, 98, '#7a5030');
    if (open) s += R(x + 3, y + 3, 44, 92, '#1a1410') + R(x + 6, y + 10, 38, 2, '#aaa') + R(x + 8, y + 12, 10, 30, '#3a6a8a') + R(x + 20, y + 12, 10, 34, '#8a3a3a') + R(x + 32, y + 12, 10, 26, '#5a5a3a');
    else s += R(x + 3, y + 3, 21, 92, '#8a6040') + R(x + 26, y + 3, 21, 92, '#8a6040') + R(x + 21, y + 46, 2, 6, C.yellow) + R(x + 27, y + 46, 2, 6, C.yellow);
    return s;
  },
  dog(x, y, sleeping) {
    let s = EL(x + 12, y + 8, 13, 7, '#c88a4a') + CI(x + 25, y + 3, 6, '#c88a4a') + R(x + 27, y - 3, 3, 5, '#8a5a2a') + R(x + 29, y + 2, 2, 2, sleeping ? '#8a5a2a' : C.ink) + R(x + 30, y + 5, 2, 2, C.ink);
    s += R(x - 2, y + 4, 4, 3, '#c88a4a');
    return `<g class="${sleeping ? '' : 'wag'}">${s}</g>`;
  },
  person(x, y, o = {}) {
    // simple chunky person: o.skin, o.hair, o.shirt, o.pants, o.h (height scale)
    const k = o.k || 1, sk = o.skin || '#e0a878', hr = o.hair || '#3a2414', sh = o.shirt || '#c84a4a', pa = o.pants || '#2a3a6a';
    let s = '';
    s += R(x, y, 14 * k, 14 * k, sk); // head
    s += R(x - 1 * k, y - 2 * k, 16 * k, 5 * k, hr); // hair
    if (o.long) s += R(x - 2 * k, y, 3 * k, 16 * k, hr) + R(x + 13 * k, y, 3 * k, 16 * k, hr);
    if (o.grey) s += R(x - 1 * k, y - 2 * k, 16 * k, 5 * k, '#c8c8d0');
    s += R(x + 3 * k, y + 6 * k, 2 * k, 2 * k, C.ink) + R(x + 9 * k, y + 6 * k, 2 * k, 2 * k, C.ink);
    if (o.glasses) s += R(x + 2 * k, y + 5 * k, 10 * k, 1, '#ddd');
    s += R(x + 5 * k, y + 11 * k, 4 * k, 1 * k, o.sad ? C.ink : '#a84a3a');
    s += R(x - 3 * k, y + 14 * k, 20 * k, 20 * k, sh); // torso
    s += R(x - 6 * k, y + 15 * k, 4 * k, 16 * k, sh) + R(x + 16 * k, y + 15 * k, 4 * k, 16 * k, sh); // arms
    if (!o.sitting) s += R(x - 1 * k, y + 34 * k, 7 * k, 18 * k, pa) + R(x + 8 * k, y + 34 * k, 7 * k, 18 * k, pa) + R(x - 2 * k, y + 52 * k, 9 * k, 3 * k, C.ink) + R(x + 7 * k, y + 52 * k, 9 * k, 3 * k, C.ink);
    else s += R(x - 3 * k, y + 34 * k, 22 * k, 7 * k, pa);
    if (o.shiver) return `<g class="shiver">${s}</g>`;
    return s;
  },
  shelf(x, y, w, rows = 3, fill = true) {
    let s = R(x, y, w, rows * 22 + 4, '#6a4a2a');
    for (let i = 0; i < rows; i++) {
      s += R(x + 3, y + 3 + i * 22, w - 6, 18, '#2a1a10');
      if (fill) for (let j = 0; j < w - 10; j += 9) s += R(x + 5 + j, y + 7 + i * 22 + ((j * 7) % 5), 7, 14 - ((j * 7) % 5), ['#c84a4a', '#3a8ac8', '#e8c83a', '#5aa85a', '#c8c8c8', '#a85ac8'][(j / 9 + i) % 6 | 0]);
      s += R(x + 3, y + 21 + i * 22, w - 6, 2, '#8a6a4a');
    }
    return s;
  },
  books(x, y, w) { let s = R(x, y, w, 50, '#5a3a20'); for (let r = 0; r < 2; r++) for (let j = 0; j < w - 6; j += 6) s += R(x + 3 + j, y + 4 + r * 24, 5, 18 - (j % 4), ['#8a2a2a', '#2a5a8a', '#2a7a4a', '#c8a03a', '#6a3a8a'][(j / 6 + r) % 5 | 0]); return s; },
  fridge(x, y, open) {
    let s = R(x, y, 40, 96, '#d8dce0') + R(x, y + 34, 40, 2, '#9aa0a8') + R(x + 34, y + 8, 3, 18, '#9aa0a8') + R(x + 34, y + 42, 3, 30, '#9aa0a8');
    s += R(x + 6, y + 44, 8, 6, C.yellow) + R(x + 16, y + 50, 7, 7, C.pink); // magnets
    if (open) s += R(x + 2, y + 38, 36, 56, '#eaf6ff') + R(x + 6, y + 50, 10, 8, C.red) + R(x + 20, y + 60, 12, 10, C.white);
    return s;
  },
  stove(x, y, gas) {
    let s = R(x, y, 44, 56, '#3a3a40') + R(x, y, 44, 10, '#22222a') + R(x + 4, y + 16, 36, 30, '#111');
    for (let i = 0; i < 4; i++) s += CI(x + 7 + i * 10, y + 5, 2.5, gas && i === 1 ? C.orange : '#888');
    s += R(x - 2, y - 6, 48, 6, '#2a2a30');
    s += EL(x + 10, y - 7, 7, 2, '#555') + EL(x + 32, y - 7, 7, 2, '#555');
    if (gas) s += `<g class="fumes">${CI(x + 12, y - 16, 3, '#b8e05a', 'opacity=".5"')}${CI(x + 18, y - 26, 4, '#b8e05a', 'opacity=".35"')}${CI(x + 10, y - 36, 5, '#b8e05a', 'opacity=".2"')}</g>`;
    return s;
  },
  counter(x, y, w) { return R(x, y, w, 6, '#c8b090') + R(x, y + 6, w, 40, '#8a6040') + R(x + 4, y + 10, w / 2 - 6, 32, '#7a5030') + R(x + w / 2 + 2, y + 10, w / 2 - 6, 32, '#7a5030'); },
  sink(x, y) { return R(x, y, 30, 5, '#a8b0b8') + R(x + 12, y - 12, 3, 12, '#c8ccd0') + R(x + 12, y - 12, 10, 3, '#c8ccd0'); },
  table(x, y, w) { return R(x, y, w, 6, '#9a6a3a') + R(x + 4, y + 6, 4, 26, '#7a4a2a') + R(x + w - 8, y + 6, 4, 26, '#7a4a2a'); },
  couch(x, y, c = '#7a3a4a') { return R(x, y + 10, 100, 26, c) + R(x - 6, y, 12, 40, c) + R(x + 94, y, 12, 40, c) + R(x + 2, y, 96, 14, c) + R(x + 2, y + 14, 46, 2, 'rgba(0,0,0,.3)') + R(x, y + 36, 6, 6, C.bark) + R(x + 94, y + 36, 6, 6, C.bark); },
  tv(x, y) { return R(x, y, 50, 32, '#111') + R(x + 3, y + 3, 44, 26, '#1a1a24') + R(x + 20, y + 32, 10, 6, '#333') + R(x + 12, y + 38, 26, 3, '#333'); },
  fireplace(x, y, fire, open) {
    let s = R(x, y, 70, 60, '#8a4a3a');
    for (let r = 0; r < 6; r++) for (let c2 = 0; c2 < 7; c2++) s += R(x + c2 * 10 + (r % 2) * 5, y + r * 10, 9, 9, ['#9a5a48', '#8a4838'][(r + c2) % 2]);
    s += R(x - 6, y - 6, 82, 7, '#5a3a2a') + R(x + 14, y + 22, 42, 38, C.ink);
    if (fire) s += `<g class="flame">${PL(`${x + 22},${y + 58} ${x + 30},${y + 36} ${x + 35},${y + 48} ${x + 40},${y + 30} ${x + 48},${y + 58}`, C.orange)}${PL(`${x + 28},${y + 58} ${x + 34},${y + 44} ${x + 40},${y + 58}`, C.yellow)}</g>` + R(x + 18, y + 56, 34, 4, C.bark);
    return s;
  },
  window(x, y, w, h, o) { return windowBack(x, y, w, h, o); },
  box(x, y, w, h, c = '#b08850', label = '') { return R(x, y, w, h, c) + R(x, y, w, 3, 'rgba(0,0,0,.2)') + LN(x + w / 2, y, x + w / 2, y + h, 'rgba(0,0,0,.25)') + (label ? TX(x + 2, y + h / 2 + 2, label, C.ink, 4) : ''); },
  jug(x, y, c = '#6ab0e8', full) { return R(x, y + 4, 12, 16, c, 'opacity=".85"') + R(x + 3, y, 6, 5, '#1d6fb8') + (full ? R(x + 1, y + 8, 10, 11, '#2a7ad8', 'opacity=".6"') : ''); },
  tree(x, y, s2 = 1, snowy) {
    let s = R(x - 4 * s2, y, 8 * s2, 40 * s2, C.bark);
    s += CI(x, y - 6 * s2, 22 * s2, snowy ? '#4a6a5a' : (S.act === 2 ? '#7a9a3a' : C.moss)) + CI(x - 14 * s2, y + 2 * s2, 14 * s2, snowy ? '#3a5a4a' : C.green) + CI(x + 14 * s2, y + 2 * s2, 14 * s2, snowy ? '#3a5a4a' : C.green);
    if (snowy) s += EL(x, y - 24 * s2, 16 * s2, 5 * s2, C.snow) + EL(x - 14 * s2, y - 10 * s2, 10 * s2, 3 * s2, C.snow) + EL(x + 14 * s2, y - 10 * s2, 10 * s2, 3 * s2, C.snow);
    return s;
  },
  pine(x, y, k = 1, snowy) {
    const g = snowy ? '#2a4a3a' : '#1f5a3a';
    let s = R(x - 3 * k, y + 30 * k, 6 * k, 12 * k, C.bark);
    s += PL(`${x},${y - 20 * k} ${x - 22 * k},${y + 32 * k} ${x + 22 * k},${y + 32 * k}`, g);
    s += PL(`${x},${y - 32 * k} ${x - 15 * k},${y + 6 * k} ${x + 15 * k},${y + 6 * k}`, g);
    if (snowy) s += PL(`${x},${y - 32 * k} ${x - 6 * k},${y - 18 * k} ${x + 6 * k},${y - 18 * k}`, C.snow) + R(x - 20 * k, y + 30 * k, 40 * k, 2 * k, C.snow);
    return s;
  },
  house(x, y, w, h, c, roof, o = {}) {
    let s = R(x, y, w, h, c) + PL(`${x - 6},${y} ${x + w / 2},${y - h * 0.55} ${x + w + 6},${y}`, roof);
    if (S.act === 3) s += PL(`${x - 6},${y} ${x + w / 2},${y - h * 0.55} ${x + w + 6},${y} ${x + w / 2},${y - h * 0.45}`, C.snow);
    s += R(x + w / 2 - 6, y + h - 22, 12, 22, o.door || '#5a3a22');
    const lit = o.lit;
    s += R(x + 6, y + 8, 12, 12, lit ? C.yellow : '#2a3048') + R(x + w - 18, y + 8, 12, 12, lit ? C.yellow : '#2a3048');
    return s;
  },
  ground(c1, c2, y = 130) {
    const g = S.act === 3 ? [C.snow, '#dfe8f5'] : [c1, c2];
    return R(0, y, 320, 200 - y, g[0]) + R(0, y, 320, 3, g[1]);
  },
  sun(x, y) { return CI(x, y, 10, '#fff2a0') + CI(x, y, 14, '#fff2a0', 'opacity=".3"'); },
  bucket(x, y, c = '#e86a2a') { return PL(`${x},${y} ${x + 16},${y} ${x + 14},${y + 18} ${x + 2},${y + 18}`, c) + R(x - 1, y, 18, 2, 'rgba(0,0,0,.3)'); },
  pot(x, y, w = 16, c = '#b85a3a') { return PL(`${x},${y} ${x + w},${y} ${x + w - 3},${y + w} ${x + 3},${y + w}`, c) + R(x - 1, y, w + 2, 3, '#8a3a2a'); },
  radio(x, y) { return R(x, y, 26, 16, '#c83a2a') + R(x + 2, y + 3, 10, 10, '#222') + R(x + 15, y + 4, 8, 3, C.yellow) + R(x + 22, y - 10, 1, 10, '#aaa') + CI(x + 19, y + 11, 2, '#444'); },
};

/* small 16x16 inventory icons by shape key */
function icon(shape, c = '#ccc', c2 = '#666') {
  const g = {
    phone: R(5, 1, 7, 14, '#222') + R(6, 3, 5, 9, c),
    light: R(3, 6, 9, 5, c) + PL('12,4 15,2 15,14 12,12', c2) + R(1, 7, 2, 3, C.yellow),
    battery: R(3, 4, 9, 9, c) + R(12, 7, 2, 3, c2) + R(5, 6, 3, 1, '#fff') + R(6, 5, 1, 3, '#fff'),
    stick: R(6, 1, 4, 14, c, 'opacity=".9"') + R(7, 2, 2, 12, '#fff', 'opacity=".5"'),
    bag: R(2, 5, 12, 10, c) + R(5, 2, 6, 4, 'none', `stroke="${c2}" stroke-width="2"`) + R(4, 9, 8, 2, c2),
    shoe: R(2, 9, 12, 5, c) + R(2, 5, 6, 5, c) + R(2, 13, 13, 2, c2),
    radio: R(2, 5, 12, 9, c) + R(3, 7, 5, 5, '#222') + R(9, 7, 4, 2, C.yellow) + R(12, 1, 1, 4, '#aaa'),
    can: R(4, 3, 8, 11, c) + R(4, 5, 8, 4, c2) + R(4, 3, 8, 1, '#ddd'),
    tool: R(2, 11, 10, 3, c2) + R(10, 3, 3, 10, c) + R(8, 2, 7, 3, c),
    match: R(3, 4, 10, 8, c) + R(4, 5, 4, 6, c2) + R(9, 3, 1, 4, '#ddd') + R(9, 2, 1, 1, C.red),
    bottle: R(5, 5, 6, 10, c, 'opacity=".85"') + R(6, 1, 4, 4, c2),
    jug: R(3, 5, 10, 10, c, 'opacity=".85"') + R(6, 2, 4, 3, c2) + R(11, 6, 3, 4, 'none', `stroke="${c}" stroke-width="1"`),
    pot: PL('2,6 14,6 12,14 4,14', c) + R(1, 5, 14, 2, c2),
    paper: R(3, 2, 10, 13, c) + R(5, 5, 6, 1, c2) + R(5, 8, 6, 1, c2) + R(5, 11, 4, 1, c2),
    book: R(3, 2, 10, 13, c) + R(3, 2, 2, 13, c2) + R(7, 5, 4, 2, '#fff'),
    cloth: PL('2,4 14,3 13,13 3,14', c) + LN(3, 8, 13, 7, c2, 1),
    key: CI(5, 8, 3, 'none', `stroke="${c}" stroke-width="2"`) + R(8, 7, 7, 2, c) + R(12, 9, 2, 3, c),
    jar: R(3, 4, 10, 10, c) + R(3, 2, 10, 3, c2),
    pile: PL('1,14 8,4 15,14', c) + R(4, 11, 2, 2, c2) + R(9, 9, 2, 2, c2),
    plant: R(7, 6, 2, 9, '#3a8a3a') + EL(5, 6, 3, 2, c) + EL(11, 5, 3, 2, c) + CI(8, 3, 2, c2),
    candle: R(6, 5, 4, 10, c) + PL('8,0 10,4 6,4', C.orange),
    whistle: R(2, 6, 10, 5, c) + CI(11, 9, 3, c) + R(1, 7, 2, 3, c2),
    blanket: R(1, 3, 14, 11, c) + R(1, 6, 14, 2, c2) + R(1, 10, 14, 2, c2),
    cord: `<path d="M2 12 C 5 2, 10 14, 14 4" stroke="${c}" stroke-width="2" fill="none"/>` + R(12, 2, 3, 4, c2),
    panel: R(1, 4, 14, 9, '#1a3a7a') + LN(5, 4, 5, 13, '#8ab', 1) + LN(10, 4, 10, 13, '#8ab', 1) + LN(1, 8, 15, 8, '#8ab', 1),
    soap: EL(8, 9, 6, 4, c) + CI(5, 4, 1.5, '#fff') + CI(9, 3, 1, '#fff'),
    heart: PL('8,14 2,7 4,3 8,5 12,3 14,7', c),
    wagon: R(1, 6, 13, 5, c) + CI(4, 13, 2, '#222') + CI(11, 13, 2, '#222') + R(13, 3, 1, 4, '#888'),
    thermos: R(5, 2, 6, 13, c) + R(4, 2, 8, 3, c2),
    glass: CI(6, 6, 4, 'none', `stroke="${c}" stroke-width="2"`) + R(9, 9, 2, 6, c2),
    pills: R(4, 4, 8, 10, c) + R(4, 3, 8, 3, c2) + R(6, 8, 4, 2, '#fff'),
    star: PL('8,1 10,6 15,6 11,9 13,15 8,11 3,15 5,9 1,6 6,6', c),
    you: CI(8, 5, 3, '#ffccaa') + R(4, 9, 8, 6, c),
    food: R(2, 9, 12, 5, '#e8e0d0') + CI(5, 8, 3, c) + CI(10, 7, 3, c2) + R(7, 5, 2, 3, '#3a8a3a'),
  }[shape] || R(3, 3, 10, 10, c);
  return `<svg viewBox="0 0 16 16" width="100%" height="100%" shape-rendering="crispEdges">${g}</svg>`;
}

/* ===================== HOMESTEAD ART KIT ===================== */
const SEASON = () => ['summer', 'summer', 'fall', 'winter', 'spring'][S.act] || 'summer';
const GRASS = () => ({ summer: ['#c8a85a', '#b8984a'], fall: ['#b88a4a', '#a8783a'], winter: [C.snow, '#dfe8f5'], spring: ['#6aa84a', '#5a983a'] })[SEASON()];
function mountains(y = 70, far = true) {
  // the Front Range, with the tilted red-rock Flatirons slabs
  let s = '';
  if (far) s += PL(`0,${y} 30,${y - 30} 60,${y - 18} 100,${y - 44} 140,${y - 22} 180,${y - 40} 230,${y - 16} 270,${y - 38} 320,${y - 20} 320,${y + 20} 0,${y + 20}`, SEASON() === 'winter' ? '#9aa8c0' : '#6a7898', 'opacity=".9"');
  if (far && SEASON() !== 'summer') s += PL(`92,${y - 36} 100,${y - 44} 108,${y - 36}`, C.snow) + PL(`172,${y - 33} 180,${y - 40} 188,${y - 33}`, C.snow) + PL(`262,${y - 31} 270,${y - 38} 278,${y - 31}`, C.snow);
  for (let i = 0; i < 5; i++) {
    const x = 20 + i * 22;
    s += PL(`${x},${y + 20} ${x + 14},${y - 18 + i * 3} ${x + 24},${y + 20}`, ['#a85a3a', '#984a32', '#b8684a', '#a05238', '#8a4430'][i]);
    if (SEASON() === 'winter') s += PL(`${x + 10},${y - 8 + i * 3} ${x + 14},${y - 18 + i * 3} ${x + 17},${y - 6 + i * 3}`, C.snow);
  }
  return s;
}
function plains(y, lit) {
  let s = R(0, y, 320, 14, '#5a5a6a', 'opacity=".6"');
  if (lit) for (let i = 0; i < 40; i++) s += R((i * 53) % 320, y + 3 + (i * 7) % 9, 1, 1, '#ffe08a');
  return s;
}
function grassland(y = 130) {
  const [a, b] = GRASS();
  let s = R(0, y, 320, 200 - y, a) + R(0, y, 320, 2, b);
  if (SEASON() !== 'winter') for (let i = 0; i < 40; i++) s += R((i * 37) % 320, y + 6 + (i * 13) % (196 - y), 1, 3, b);
  return s;
}
Object.assign(prop, {
  cabin(x, y, lit) {
    let s = R(x, y, 110, 56, '#7a5034');
    for (let i = 0; i < 7; i++) s += R(x, y + 4 + i * 8, 110, 2, '#5a3a24');
    s += PL(`${x - 10},${y} ${x + 55},${y - 34} ${x + 120},${y}`, SEASON() === 'winter' ? C.snow : '#4a4a52') + R(x + 80, y - 40, 10, 26, '#8a8580');
    s += R(x + 46, y + 22, 18, 34, '#4a2a18') + R(x + 10, y + 16, 22, 16, lit ? C.yellow : '#2a3048') + R(x + 78, y + 16, 22, 16, lit ? C.yellow : '#2a3048');
    s += R(x - 10, y + 54, 130, 4, '#6a4a30');
    return s;
  },
  barn(x, y) {
    let s = R(x, y, 74, 54, '#8a3a2a') + PL(`${x - 6},${y} ${x + 37},${y - 26} ${x + 80},${y}`, SEASON() === 'winter' ? C.snow : '#5a5a5a');
    s += R(x + 22, y + 18, 30, 36, '#6a2a1a') + LN(x + 22, y + 18, x + 52, y + 54, '#e8d8c8', 2) + LN(x + 52, y + 18, x + 22, y + 54, '#e8d8c8', 2) + R(x + 30, y + 4, 14, 10, '#2a1a10');
    return s;
  },
  coop(x, y) {
    return R(x, y, 40, 26, '#c8a060') + PL(`${x - 4},${y} ${x + 20},${y - 14} ${x + 44},${y}`, '#7a3a2a') + R(x + 4, y + 26, 3, 10, C.bark) + R(x + 33, y + 26, 3, 10, C.bark) + R(x + 16, y + 10, 8, 12, '#3a2a1a') + LN(x + 20, y + 36, x + 30, y + 22, '#8a6a40', 2);
  },
  hen(x, y, c = '#c86a2a') { return EL(x + 5, y + 4, 5, 4, c) + CI(x + 10, y, 2.5, c) + R(x + 9, y - 3, 2, 2, C.red) + R(x + 12, y, 2, 1, C.orange) + R(x + 3, y + 7, 1, 3, C.orange) + R(x + 7, y + 7, 1, 3, C.orange); },
  goat(x, y, c = '#e8e0d0') {
    return R(x, y, 24, 12, c) + R(x + 20, y - 8, 9, 9, c) + R(x + 26, y - 4, 4, 4, c) + R(x + 18, y - 9, 3, 5, '#6a5a4a') + R(x + 22, y - 12, 2, 4, '#8a7a6a') + R(x + 26, y - 6, 1, 1, C.ink) + R(x + 2, y + 12, 3, 9, c) + R(x + 18, y + 12, 3, 9, c) + R(x - 2, y + 1, 3, 3, c);
  },
  wellhouse(x, y) { return R(x, y, 34, 30, '#8a7a6a') + PL(`${x - 4},${y} ${x + 17},${y - 14} ${x + 38},${y}`, '#5a4a3a') + R(x + 11, y + 10, 12, 20, '#4a3a2a'); },
  woodpile(x, y, w = 50) { let s = R(x, y + 18, w, 4, C.bark); for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < w / 10; c2++) s += CI(x + 5 + c2 * 10, y + 4 + r * 6, 3.5, '#8f5a32') + CI(x + 5 + c2 * 10, y + 4 + r * 6, 1.5, '#c8905a'); return s; },
  bed(x, y, w, plants = 'veg') {
    let s = R(x, y, w, 12, '#7a5030') + R(x + 2, y + 2, w - 4, 4, '#3a2a1a');
    if (plants) for (let i = 4; i < w - 4; i += 8) s += plants === 'veg' ? R(x + i, y - 8, 2, 10, '#3a8a3a') + CI(x + i + 1, y - 9, 3, SEASON() === 'fall' ? '#c8501a' : '#4aa83a') : R(x + i, y - 3, 2, 4, '#6ac84a');
    return s;
  },
  greenhouse(x, y, done) { return PL(`${x},${y + 30} ${x},${y + 8} ${x + 30},${y - 8} ${x + 60},${y + 8} ${x + 60},${y + 30}`, done ? '#cfe8f0' : 'none', `stroke="#d8d8d8" stroke-width="1.5" ${done ? 'opacity=".75"' : ''}`) + LN(x + 30, y - 8, x + 30, y + 30, '#d8d8d8', 1); },
  panels(x, y, n = 3, done) { let s = ''; for (let i = 0; i < n; i++) s += PL(`${x + i * 22},${y + 14} ${x + 6 + i * 22},${y} ${x + 26 + i * 22},${y} ${x + 20 + i * 22},${y + 14}`, '#1a3a7a', 'stroke="#8ab" stroke-width=".5"') + (done ? R(x + 10 + i * 22, y + 14, 2, 8, '#888') : ''); return s; },
  juniper(x, y) { return EL(x, y, 12, 9, '#3a5a3a') + EL(x - 5, y - 4, 7, 6, '#4a6a4a') + CI(x + 4, y - 2, 1.5, '#7a8ac8') + CI(x - 3, y + 2, 1.5, '#7a8ac8'); },
  yucca(x, y) { let s = ''; for (let i = -3; i <= 3; i++) s += LN(x, y, x + i * 4, y - 14 + Math.abs(i) * 2, '#6a8a5a', 1.5); return s; },
  cactus(x, y) { return EL(x, y, 6, 4, '#5a8a4a') + EL(x + 6, y - 5, 5, 4, '#6a9a5a') + CI(x + 9, y - 9, 1.5, '#c83a6a'); },
  bear(x, y) { return EL(x + 18, y + 10, 18, 11, '#2a1a12') + CI(x + 36, y + 4, 8, '#2a1a12') + CI(x + 34, y - 3, 3, '#2a1a12') + R(x + 40, y + 4, 5, 4, '#6a4a3a') + R(x + 38, y + 1, 2, 2, '#fff') + R(x + 4, y + 18, 6, 8, '#2a1a12') + R(x + 26, y + 18, 6, 8, '#2a1a12'); },
  snake(x, y) { return `<path d="M${x} ${y} q6 -6 12 0 t12 0 t12 0" stroke="#a8905a" stroke-width="4" fill="none"/>` + R(x + 34, y - 3, 6, 5, '#a8905a') + R(x - 4, y - 1, 4, 3, '#e8d8a8'); },
  truck(x, y) { return R(x, y + 10, 70, 18, '#3a6a8a') + R(x + 40, y - 4, 26, 16, '#3a6a8a') + R(x + 44, y, 18, 9, '#a8d8ff') + CI(x + 14, y + 30, 7, '#111') + CI(x + 56, y + 30, 7, '#111') + CI(x + 14, y + 30, 3, '#888') + CI(x + 56, y + 30, 3, '#888'); },
  woodstove(x, y, fire) { let s = R(x, y, 40, 34, '#2a2a2e') + R(x + 4, y + 6, 32, 20, '#111') + R(x + 16, y - 50, 8, 50, '#3a3a3e') + R(x + 2, y + 34, 4, 6, '#222') + R(x + 34, y + 34, 4, 6, '#222'); if (fire) s += `<g class="flame">${PL(`${x + 8},${y + 26} ${x + 14},${y + 12} ${x + 20},${y + 20} ${x + 26},${y + 10} ${x + 32},${y + 26}`, C.orange)}${PL(`${x + 14},${y + 26} ${x + 20},${y + 16} ${x + 26},${y + 26}`, C.yellow)}</g>`; return s; },
  appletree(x, y, fruit) { let s = R(x - 4, y, 8, 30, C.bark) + CI(x, y - 10, 22, SEASON() === 'winter' ? 'none' : (SEASON() === 'fall' ? '#7a8a3a' : '#4a8a3a')); if (fruit) for (let i = 0; i < 8; i++) s += CI(x - 14 + (i * 9) % 28, y - 20 + (i * 7) % 20, 2.5, C.red); return s; },
});
