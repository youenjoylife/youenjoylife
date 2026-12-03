/* Homestead Gate: the watercolor painter.
   Scenes are lists of shapes in content JSON. Besides plain shapes (rect, ellipse,
   circle, poly, path, line, group) a shape can be a BRUSH, a procedural painter that
   lays down hundreds of strokes from a few numbers:

     {"brush": "sky"}                              season- and time-aware sky, sun, clouds
     {"brush": "range", "y": 330, "amp": 110, "color": "#8a96a8", "seed": 3, "snow": true}
     {"brush": "flatirons", "x": 1080, "y": 300, "s": 1}
     {"brush": "forest", "y": 420, "x0": 0, "x1": 1536, "n": 90, "s": 0.4}
     {"brush": "pine", "x": 200, "y": 300, "s": 1}
     {"brush": "tree", "x": 300, "y": 400, "s": 1, "kind": "cottonwood" | "apple" | "serviceberry"}
     {"brush": "grass", "area": [x, y, w, h], "n": 400}
     {"brush": "flowers", "area": [x, y, w, h], "n": 40}
     {"brush": "planks", "area": [x, y, w, h], "dir": "h" | "v", "w": 46, "color": "#8a6a48"}
     {"brush": "plaster", "area": [x, y, w, h], "color": "#d8c4a0"}
     {"brush": "stones", "area": [x, y, w, h], "n": 40, "color": "#8a8580"}
     {"brush": "water", "ellipse": [cx, cy, rx, ry]}
     {"brush": "rays", "x": 620, "y": 120, "w": 260, "len": 700}
     {"brush": "shadow", "ellipse": [cx, cy, rx, ry]}
     {"brush": "speckle", "area": [x, y, w, h], "n": 300, "colors": ["#..", "#.."]}
     {"brush": "hay", "area": [x, y, w, h]}
     {"brush": "cells" | "rods" | "yeast" | "hyphae" | "globules" | "bubbles" | "glow", ...}   (the small kingdom)

   Every filled shape gets a darker, translucent edge, the way pigment pools at the
   rim of a wash. A light pass (enrich) then adds form shading, contact shadows, haze,
   grass at the base of things, ground washes, indoor shadow and a sun/shade wash. The finished scene is painted once into a high-resolution image
   and cached, so zooming and clicking stay quick. */

/* ---------- seeded randomness and color ---------- */
function rng(seed) {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbHex(r, g, b) { return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function shade(h, k) { if (!h || h[0] !== '#') return h; const [r, g, b] = hexRgb(h); return k < 0 ? rgbHex(r * (1 + k), g * (1 + k), b * (1 + k)) : rgbHex(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k); }
function mix(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
function jitterColor(h, r, amt = 0.08) { return shade(h, (r() - 0.5) * 2 * amt); }
const f1 = (n) => Math.round(n * 10) / 10;

/* ---------- one hand: the shared ink, light and shadow every scene is drawn with ----------
   PEN_INK is the warm-dark line all solid things are outlined in (tinted toward each fill so it
   reads as the same pen, not black wire). PEN_FORM is the cool shadow on the far side of things;
   PEN_CAST is the warm-dark of shadows on the ground. PEN_LIGHTX is where the scene's key light sits
   (the sun outdoors, the window indoors), set by the light pass before painting. */
const PEN_INK = '#2b1a10', PEN_FORM = '#1a1426', PEN_CAST = '#1e1208';
let PEN_ON = true, PEN_LIGHTX = 1100, PEN_INDOOR = false;
function inkOf(fill) { return mix(shade(fill, -0.55), PEN_INK, 0.55); }
// Outline a hand-built figure (people, animals) in the shared ink: an ink silhouette drawn
// just under it, so only the outer edge shows and the joins between its parts stay clean.
function inkify(svg, w) {
  const under = svg.replace(/<defs>[\s\S]*?<\/defs>/g, '').replace(/<(path|ellipse|circle|rect|polygon|line)\b([^>]*?)\/>/g, (m, tag, at) => {
    const f = /fill="(#[0-9a-fA-F]{3,6})"/.exec(at); if (!f || tag === 'line') return '';
    const op = /\bopacity="([\d.]+)"/.exec(at); if (op && +op[1] < 0.7) return '';
    const c = hexRgb(f[1]); if (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 < 60) return '';
    if (tag === 'circle') { const rr = /\br="([\d.]+)"/.exec(at); if (rr && +rr[1] < 3) return ''; }
    if (tag === 'ellipse') { const a = /rx="([\d.]+)"[^>]*ry="([\d.]+)"/.exec(at); if (a && Math.min(+a[1], +a[2]) < 2.5) return ''; }
    if (tag === 'rect') { const a = /width="([\d.]+)"[^>]*height="([\d.]+)"/.exec(at); if (a && Math.min(+a[1], +a[2]) < 3) return ''; }
    const bare = at.replace(/\s(stroke|stroke-opacity|stroke-width|stroke-linecap|stroke-linejoin|stroke-dasharray|opacity)="[^"]*"/g, '');
    return `<${tag}${bare} stroke="${inkOf(f[1])}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"/>`;
  });
  return `<g opacity=".7">${under}</g>` + svg;
}
const PEN_BRUSHES = { person: 1, goat: 1, hen: 1, pig: 1, cat: 1, muledeer: 1, duck: 1, heron: 1, crow: 1, digger: 1 };
/* The grade: one gentle color matrix over the finished painting, so every room shares a
   palette. Saturation is evened out, lights lean warm and shadows lean cool, a little more
   amber as the year turns and a little cooler and quieter in the snow. */
function gradeMatrix(p, indoor) {
  let sat = [0.93, 0.93, 0.91, 0.9, 0.9, 0.86][p] || 0.92, a = [0.04, 0.045, 0.055, 0.065, 0.07, 0.03][p] || 0.05, c = [0.04, 0.035, 0.03, 0.035, 0.04, 0.06][p] || 0.04;
  // indoors everything is lit by the same lamp-and-window warmth, so grey rooms and golden rooms meet
  if (indoor) { a += 0.05; c *= 0.6; sat = Math.min(0.96, sat + 0.03); }
  const L = [0.3, 0.59, 0.11], hw = [a, a * 0.45, -a * 0.6], sc = [-c * 0.5, 0, c];
  const rows = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (1 - sat) * L[j] + (i === j ? sat : 0) + (hw[i] - sc[i]) * L[j]).concat([0, sc[i]]));
  return rows.map((row) => row.map((v) => Math.round(v * 1000) / 1000).join(' ')).join('  ') + '  0 0 0 1 0';
}

/* ---------- season palettes ---------- */
function ph() { return (typeof G !== 'undefined' && G.S && G.S.started) ? phaseIndex() : 0; }
const SEASON = {
  grass: ['#8fae5a', '#a8b45a', '#c4a95a', '#c89a50', '#b98a4a', '#b8b0a0'],
  grassDark: ['#5f8a3e', '#7a8a3a', '#9a8240', '#9a743a', '#8a6236', '#8a8478'],
  leaf: ['#6f9a48', '#5f8a3e', '#6a8a3a', '#8a9a3a', '#d8a030', '#9a7a50'],
  leaf2: ['#8ab05a', '#7aa04a', '#7a9a44', '#a8a842', '#e8b840', '#b08a5a'],
  sky: [['#bcd8e6', '#eef0e2'], ['#a8cfe4', '#f2ecd6'], ['#9cc8e2', '#f4e6c4'], ['#a8c8dc', '#f0dcc0'], ['#b8c8d4', '#eed8bc'], ['#c8d0d8', '#e8e6e2']],
  snow: [0.35, 0.15, 0.05, 0.1, 0.45, 0.8],
};

/* ---------- shapes ---------- */
function attrs(s, fill) {
  const st = s.stroke ? ` stroke="${s.stroke}" stroke-width="${s.width || 4}" stroke-linecap="round" stroke-linejoin="round"` : '';
  const op = s.opacity !== undefined ? ` opacity="${s.opacity}"` : '';
  const cls = s.class ? ` class="${s.class}"` : '';
  return `fill="${fill}"${st}${op}${cls}`;
}
function edge(s, fill) {
  if (s.noEdge || !fill || fill === 'none' || fill[0] !== '#' || s.stroke) return '';
  const solid = PEN_ON && !(s.opacity !== undefined && s.opacity < 0.6);
  const b = solid ? bbox(s) : null;
  // a solid object: the shared ink line, heavier on bigger things
  if (b && Math.min(b.w, b.h) >= 8 && b.w < 1200 && b.h < 650) {
    const w = s.edge || Math.max(1.2, Math.min(3.4, 0.7 + Math.sqrt(Math.min(b.w, b.h)) * 0.16));
    return ` stroke="${inkOf(fill)}" stroke-opacity=".62" stroke-width="${f1(w)}" stroke-linejoin="round"`;
  }
  // free-drawn paths: the same pen, lighter
  if (solid && s.path) return ` stroke="${inkOf(fill)}" stroke-opacity=".45" stroke-width="${s.edge || 2}" stroke-linejoin="round"`;
  // washes, grounds and walls: pigment pooling at the rim
  const w = s.edge || 3;
  return ` stroke="${shade(fill, -0.32)}" stroke-opacity=".42" stroke-width="${w}" stroke-linejoin="round"`;
}
function shape(s) {
  if (!s || (s.if && !test(s.if))) return '';
  if (s.raw) return s.raw;
  if (s.brush) return brush(s);
  const fill = s.fill || 'none';
  const a = attrs(s, fill) + edge(s, fill);
  if (s.rect) { const [x, y, w, h] = s.rect; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${s.r !== undefined ? s.r : 6}" ${a}/>`; }
  if (s.ellipse) { const [cx, cy, rx, ry] = s.ellipse; return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${a}/>`; }
  if (s.circle) { const [cx, cy, r] = s.circle; return `<circle cx="${cx}" cy="${cy}" r="${r}" ${a}/>`; }
  if (s.poly) return `<polygon points="${s.poly}" ${a}/>`;
  if (s.path) return `<path d="${s.path}" ${a}/>`;
  if (s.line) { const [x1, y1, x2, y2] = s.line; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${s.stroke || fill}" stroke-width="${s.width || 4}" stroke-linecap="round"${s.opacity !== undefined ? ` opacity="${s.opacity}"` : ''}/>`; }
  if (s.group) return `<g${s.opacity !== undefined ? ` opacity="${s.opacity}"` : ''}${s.dx || s.dy ? ` transform="translate(${s.dx || 0} ${s.dy || 0})"` : ''}>${s.group.map(shape).join('')}</g>`;
  return '';
}

/* ---------- brushes ---------- */
const BR = {};
function brush(s) {
  const f = BR[s.brush]; if (!f) { console.warn('Unknown brush', s.brush); return ''; }
  const o = brushRaw(f, s);
  return (PEN_ON && PEN_BRUSHES[s.brush]) ? inkify(o, f1(Math.max(0.9, Math.min(2.6, 1.6 * (s.s || 1))))) : o;
}
function brushRaw(f, s) { return f(s, rng(s.seed || Math.round((s.x || 0) * 7 + (s.y || 0) * 13 + ((s.area || [])[0] || 0) * 3 + ((s.area || [])[1] || 0) * 5 + 11))); }

BR.sky = (s) => {
  const p = ph(); const [top, bot] = SEASON.sky[p];
  const h = s.h || 520; const id = 'sky' + p;
  let o = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(top, -0.16)}"/><stop offset=".45" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>
    <radialGradient id="${id}sun"><stop offset="0" stop-color="#fff6d8" stop-opacity=".95"/><stop offset=".25" stop-color="#ffe8b0" stop-opacity=".5"/><stop offset="1" stop-color="#ffe8b0" stop-opacity="0"/></radialGradient></defs>`;
  o += `<rect x="0" y="0" width="1536" height="${h}" fill="url(#${id})"/>`;
  o += `<defs><linearGradient id="${id}hz" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#fff3d8" stop-opacity="0"/><stop offset="1" stop-color="#fff3d8" stop-opacity=".45"/></linearGradient></defs><rect x="0" y="0" width="1536" height="${h}" fill="url(#${id}hz)"/>`;
  if (s.sun !== false) {
    const sx0 = s.sunX || 1240, sy0 = s.sunY || 120;
    o += `<circle cx="${sx0}" cy="${sy0}" r="320" fill="url(#${id}sun)" opacity=".35"/><circle cx="${sx0}" cy="${sy0}" r="170" fill="url(#${id}sun)"/><circle cx="${sx0}" cy="${sy0}" r="30" fill="#fff8e4" opacity=".9"/>`;
    // a few soft rays fanning down from the sun
    const rr = rng(91 + p); let rays = '';
    for (let i = 0; i < 6; i++) { const a = Math.PI * (0.25 + rr() * 0.5) + (sx0 > 768 ? 0.25 : -0.25), L = h * (0.9 + rr() * 0.6), wd = 0.025 + rr() * 0.035; rays += `<polygon points="${sx0},${sy0} ${f1(sx0 + Math.cos(a - wd) * L)},${f1(sy0 + Math.sin(a - wd) * L)} ${f1(sx0 + Math.cos(a + wd) * L)},${f1(sy0 + Math.sin(a + wd) * L)}" fill="#fff6dc" opacity="${f1(0.05 + rr() * 0.05)}"/>`; }
    o += rays;
  }
  // horizon glow and high thin cirrus
  o += `<defs><linearGradient id="${id}hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9c4" stop-opacity="0"/><stop offset="1" stop-color="#ffe9c4" stop-opacity=".35"/></linearGradient></defs><rect x="0" y="${f1(h * 0.55)}" width="1536" height="${f1(h * 0.45)}" fill="url(#${id}hg)"/>`;
  const rc = rng(57 + p);
  for (let i = 0; i < 7; i++) { const cx = rc() * 1536, cy = 30 + rc() * h * 0.28, L = 120 + rc() * 260; o += `<path d="M${f1(cx)} ${f1(cy)} q${f1(L * 0.5)} ${f1(-8 - rc() * 10)} ${f1(L)} ${f1(-2 + rc() * 6)}" stroke="#ffffff" stroke-width="${f1(2 + rc() * 4)}" fill="none" opacity="${f1(0.18 + rc() * 0.2)}" stroke-linecap="round"/>`; }
  const r = rng(7 + p);
  const nC = p === 2 ? 7 : 4;
  for (let i = 0; i < nC; i++) {
    const cx = r() * 1536, cy = 50 + r() * (h * 0.35), w = 120 + r() * 220;
    const tall = p === 2 && i < 2;
    const puffs = [];
    for (let j = 0; j < 9; j++) puffs.push([cx + (r() - 0.5) * w, cy + (r() - 0.6) * (tall ? 90 : 26), 30 + r() * 60, (tall ? 30 : 14) + r() * (tall ? 50 : 18)]);
    const sx = (s.sunX || 1240) > cx ? 1 : -1;
    const shadeC = mix(top, '#6a7088', 0.35);
    puffs.forEach(([ex, ey, rx, ry]) => { o += `<ellipse cx="${f1(ex - sx * rx * 0.08)}" cy="${f1(ey + ry * 0.35)}" rx="${f1(rx * 1.02)}" ry="${f1(ry * 0.9)}" fill="${shadeC}" opacity=".2"/>`; });
    puffs.forEach(([ex, ey, rx, ry]) => { o += `<ellipse cx="${f1(ex)}" cy="${f1(ey)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#ffffff" opacity="${f1(0.45 + r() * 0.3)}"/>`; });
    puffs.forEach(([ex, ey, rx, ry]) => { o += `<ellipse cx="${f1(ex + sx * rx * 0.18)}" cy="${f1(ey - ry * 0.3)}" rx="${f1(rx * 0.6)}" ry="${f1(ry * 0.5)}" fill="#fffaf0" opacity=".55"/>`; });
    o += `<ellipse cx="${f1(cx)}" cy="${f1(cy + (tall ? 50 : 14))}" rx="${f1(w * 0.5)}" ry="8" fill="${shade(top, -0.08)}" opacity=".25"/>`;
  }
  if (p === 5) for (let i = 0; i < 90; i++) o += `<circle cx="${f1(r() * 1536)}" cy="${f1(r() * 1024)}" r="${f1(1.5 + r() * 3)}" fill="#fff" opacity="${f1(0.5 + r() * 0.5)}"/>`;
  return o;
};
function ridge(r, x0, x1, y, amp, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n;
    const big = Math.sin(i / n * Math.PI * (2 + r() * 0.5) + r()) * 0.5 + 0.5;
    pts.push([x, y - amp * (0.25 + 0.75 * big) * (0.6 + r() * 0.4) + (r() - 0.5) * amp * 0.25]);
  }
  return pts;
}
BR.range = (s, r) => {
  const p = ph(); const col = s.color || '#8a96a8'; const y = s.y || 330; const amp = s.amp || 110;
  const pts = ridge(r, -20, 1556, y, amp, s.n || 26);
  const polyPts = `${pts.map((q) => q.map(f1).join(',')).join(' ')} 1556,${y + (s.depth || 260)} -20,${y + (s.depth || 260)}`;
  let o = `<polygon points="${polyPts}" fill="${col}" opacity="${s.opacity || 0.9}"/>`;
  // texture: soft diagonal slope bands and scattered scrub darker than the rock
  for (let i = 0; i < Math.round((s.n || 26) * 1.2); i++) { const bx = r() * 1536, by = y - amp * 0.2 + r() * (s.depth || 260) * 0.55; o += `<ellipse cx="${f1(bx)}" cy="${f1(by)}" rx="${f1(30 + r() * 70)}" ry="${f1(6 + r() * 10)}" fill="${shade(col, r() < 0.5 ? -0.12 : 0.1)}" opacity=".28" transform="rotate(${f1(-12 + r() * 24)} ${f1(bx)} ${f1(by)})"/>`; }
  // sunlit ridge line
  o += `<polyline points="${pts.map((q) => `${f1(q[0])},${f1(q[1] + 1.5)}`).join(' ')}" fill="none" stroke="${shade(col, 0.35)}" stroke-width="2.2" opacity=".45" stroke-linejoin="round"/>`;
  // shadowed faces: from each peak down to the right-hand valley
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    if (py < pts[i - 1][1] && py < pts[i + 1][1]) {
      const [vx, vy] = pts[i + 1];
      const my = Math.max(vy, py) + (vy - py) * 0.6 + 30;
      o += `<polygon points="${f1(px)},${f1(py)} ${f1(vx)},${f1(vy)} ${f1((px + vx) / 2 + 8)},${f1(my)}" fill="${shade(col, -0.16)}" opacity=".5"/>`;
      o += `<path d="M${f1(px)} ${f1(py)} l${f1((r() - 0.3) * 30)} ${f1(30 + r() * 40)} M${f1(px + (vx - px) * 0.3)} ${f1(py + (vy - py) * 0.3)} l${f1((r() - 0.5) * 20)} ${f1(20 + r() * 30)}" stroke="${shade(col, -0.25)}" stroke-width="1.6" fill="none" opacity=".4"/>`;
      const sn = s.snow ? SEASON.snow[p] : 0;
      if (sn > 0.05 && py < y - amp * 0.45) {
        const d = (y - py) * sn * 0.7;
        o += `<polygon points="${f1(px)},${f1(py)} ${f1(px - d * 0.8)},${f1(py + d)} ${f1(px - d * 0.3)},${f1(py + d * 0.75)} ${f1(px)},${f1(py + d * 1.05)} ${f1(px + d * 0.4)},${f1(py + d * 0.8)} ${f1(px + d * 0.7)},${f1(py + d)}" fill="#f8f8f6" opacity=".92"/>`;
      }
    }
  }
  for (let i = 0; i < (s.strata || 0); i++) {
    const yy = y + 10 + r() * 80, xx = r() * 1536;
    o += `<path d="M${f1(xx)} ${f1(yy)} q60 -12 140 -4" stroke="${shade(col, -0.25)}" stroke-width="2" fill="none" opacity=".35"/>`;
  }
  // aerial perspective: the base of every range sinks into the sky's haze
  const hid = 'rh' + Math.round(y) + '_' + Math.round(amp);
  const hz = SEASON.sky[p][1];
  o += `<defs><linearGradient id="${hid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hz}" stop-opacity="0"/><stop offset=".55" stop-color="${hz}" stop-opacity="${y < 340 ? 0.35 : 0.22}"/><stop offset="1" stop-color="${hz}" stop-opacity="${y < 340 ? 0.55 : 0.32}"/></linearGradient></defs><polygon points="${polyPts}" fill="url(#${hid})"/>`;
  return o;
};
BR.flatirons = (s, r) => {
  const x = s.x || 1080, y = s.y || 300, k = s.s || 1; let o = '';
  const cols = ['#b0674a', '#9c5a40', '#b97a58', '#a86244'];
  for (let i = 0; i < 4; i++) {
    const bx = x + i * 68 * k, top = y - (30 - i * 14) * k, w = 100 * k, base = y + 170 * k;
    const c = cols[i];
    o += `<polygon points="${f1(bx)},${f1(base)} ${f1(bx + w * 0.42)},${f1(top)} ${f1(bx + w * 0.5)},${f1(top + 8)} ${f1(bx + w)},${f1(base)}" fill="${c}"/>`;
    o += `<polygon points="${f1(bx + w * 0.42)},${f1(top)} ${f1(bx + w * 0.5)},${f1(top + 8)} ${f1(bx + w)},${f1(base)} ${f1(bx + w * 0.7)},${f1(base)}" fill="${shade(c, -0.2)}" opacity=".7"/>`;
    for (let j = 0; j < 9; j++) { const t = 0.15 + j * 0.09; o += `<line x1="${f1(bx + w * 0.42 * (1 - t) + 4)}" y1="${f1(top + (base - top) * t)}" x2="${f1(bx + w * 0.42 + (w * 0.58) * t)}" y2="${f1(top + (base - top) * t + 6)}" stroke="${shade(c, -0.28)}" stroke-width="1.6" opacity=".5"/>`; }
    if (ph() === 5 || ph() === 0) o += `<polygon points="${f1(bx + w * 0.4)},${f1(top + 4)} ${f1(bx + w * 0.3)},${f1(top + 40 * k)} ${f1(bx + w * 0.55)},${f1(top + 30 * k)}" fill="#f4f4f0" opacity=".8"/>`;
  }
  o += BR.forest({ y: y + 170 * k, x0: x - 30, x1: x + 330 * k, n: 30, s: 0.32 * k }, r);
  return o;
};
BR.forest = (s, r) => {
  let o = ''; const n = s.n || 80;
  for (let i = 0; i < n; i++) {
    const x = s.x0 + r() * (s.x1 - s.x0), y = s.y + (r() - 0.5) * 18, k = (s.s || 0.4) * (0.7 + r() * 0.6);
    const c = jitterColor('#3f5a3a', r, 0.12), hgt = 70 * k * (0.8 + r() * 0.4);
    o += `<polygon points="${f1(x)},${f1(y - hgt)} ${f1(x - 22 * k)},${f1(y)} ${f1(x + 22 * k)},${f1(y)}" fill="${c}" opacity="${s.opacity || 0.85}"/>`;
    if (k > 0.25) o += `<polygon points="${f1(x)},${f1(y - hgt)} ${f1(x + 22 * k)},${f1(y)} ${f1(x + 6 * k)},${f1(y)}" fill="#9ac07a" opacity=".18"/>`;
  }
  o += `<rect x="${f1(s.x0)}" y="${f1(s.y - 4)}" width="${f1(s.x1 - s.x0)}" height="12" fill="#2c3e2a" opacity=".22" rx="6"/>`;
  return o;
};
BR.pine = (s, r) => {
  const x = s.x, y = s.y, k = s.s || 1; let o = '';
  o += `<ellipse cx="${f1(x + 20 * k)}" cy="${f1(y + 210 * k)}" rx="${f1(80 * k)}" ry="${f1(14 * k)}" fill="#3a2a1a" opacity=".22"/>`;
  o += `<rect x="${f1(x - 9 * k)}" y="${f1(y + 120 * k)}" width="${f1(18 * k)}" height="${f1(92 * k)}" fill="#5a3d28" rx="3"/>`;
  for (let i = 0; i < 6; i++) o += `<line x1="${f1(x - 6 * k + i * 2.4 * k)}" y1="${f1(y + 130 * k)}" x2="${f1(x - 6 * k + i * 2.4 * k)}" y2="${f1(y + 208 * k)}" stroke="#3a2818" stroke-width="1.2" opacity=".5"/>`;
  const tiers = 7;
  for (let t = 0; t < tiers; t++) {
    const ty = y - 40 * k + t * 26 * k, half = (18 + t * 11) * k, h = 52 * k;
    const c = jitterColor(t % 2 ? '#3f5a3a' : '#46643f', r, 0.06);
    let pts = `${f1(x)},${f1(ty - 6 * k)} `;
    for (let j = 0; j <= 8; j++) { const sx = x + half * (j / 8); pts += `${f1(sx)},${f1(ty + h * (j / 8) + (j % 2 ? -6 : 4) * k)} `; }
    for (let j = 8; j >= 0; j--) { const sx = x - half * (j / 8); pts += `${f1(sx)},${f1(ty + h * (j / 8) + (j % 2 ? -6 : 4) * k)} `; }
    o += `<polygon points="${pts}" fill="${c}"/>`;
    o += `<polygon points="${f1(x)},${f1(ty - 6 * k)} ${f1(x - half)},${f1(ty + h)} ${f1(x - half * 0.4)},${f1(ty + h * 0.8)}" fill="#8ab06a" opacity=".22"/>`;
    o += `<polygon points="${f1(x)},${f1(ty)} ${f1(x + half)},${f1(ty + h)} ${f1(x + half * 0.2)},${f1(ty + h)}" fill="#1f3a26" opacity=".25"/>`;
    let nd = ''; for (let j = 0; j < 5 + t; j++) { const nx = x + (r() - 0.5) * half * 1.7, ny = ty + h * (0.35 + r() * 0.6); nd += `M${f1(nx)} ${f1(ny)} l${f1((nx > x ? 1 : -1) * 7 * k)} ${f1(4 * k)} `; }
    o += `<path d="${nd}" stroke="#2a4428" stroke-width="${f1(1.4 * k)}" opacity=".5" fill="none"/>`;
    o += `<path d="M${f1(x - half * 0.95)} ${f1(ty + h)} q${f1(half * 0.3)} ${f1(-h * 0.25)} ${f1(half * 0.6)} ${f1(-h * 0.55)}" stroke="#b8d890" stroke-width="${f1(2 * k)}" opacity=".22" fill="none"/>`;
    if (ph() === 5) o += `<path d="M${f1(x - half * 0.9)} ${f1(ty + h - 2)} q${f1(half * 0.9)} -10 ${f1(half * 1.8)} 0" stroke="#f8f8f4" stroke-width="${f1(3 * k)}" fill="none" opacity=".85"/>`;
  }
  return o;
};
BR.tree = (s, r) => {
  const x = s.x, y = s.y, k = s.s || 1, p = ph(); let o = '';
  const kind = s.kind || 'cottonwood';
  const bare = p === 5 && kind !== 'pine';
  o += `<ellipse cx="${f1(x + 30 * k)}" cy="${f1(y + 222 * k)}" rx="${f1(130 * k)}" ry="${f1(20 * k)}" fill="#3a2a1a" opacity=".2"/>`;
  const trunk = kind === 'apple' ? '#6a4a30' : '#7a6650';
  o += `<path d="M${f1(x - 16 * k)} ${f1(y + 220 * k)} C${f1(x - 10 * k)} ${f1(y + 120 * k)} ${f1(x - 18 * k)} ${f1(y + 60 * k)} ${f1(x - 6 * k)} ${f1(y)} L${f1(x + 8 * k)} ${f1(y)} C${f1(x + 16 * k)} ${f1(y + 70 * k)} ${f1(x + 12 * k)} ${f1(y + 130 * k)} ${f1(x + 18 * k)} ${f1(y + 220 * k)} Z" fill="${trunk}"/>`;
  for (let i = 0; i < 7; i++) o += `<path d="M${f1(x - 10 * k + i * 3 * k)} ${f1(y + 200 * k)} q${f1((r() - 0.5) * 6)} -60 ${f1((r() - 0.5) * 8)} -150" stroke="${shade(trunk, -0.3)}" stroke-width="1.4" fill="none" opacity=".45"/>`;
  for (let b = 0; b < 6; b++) { const a = -Math.PI / 2 + (b - 2.5) * 0.45; const len = (70 + r() * 50) * k; o += `<path d="M${f1(x)} ${f1(y + 20 * k)} q${f1(Math.cos(a) * len * 0.5)} ${f1(Math.sin(a) * len * 0.3)} ${f1(Math.cos(a) * len)} ${f1(Math.sin(a) * len)}" stroke="${trunk}" stroke-width="${f1(7 * k)}" fill="none" stroke-linecap="round"/>`; }
  if (bare) return o;
  const R = (kind === 'cottonwood' ? 150 : kind === 'apple' ? 110 : 70) * k;
  const cy = y - R * 0.25;
  // the shadowed heart of the crown, so leaves sit in depth rather than on a flat disc
  o += `<ellipse cx="${f1(x + R * 0.08)}" cy="${f1(cy + R * 0.1)}" rx="${f1(R * 0.95)}" ry="${f1(R * 0.62)}" fill="${shade(SEASON.leaf[p], -0.35)}" opacity=".55"/>`;
  const n = Math.round((kind === 'cottonwood' ? 110 : 80) * (p === 4 ? 0.8 : 1));
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R;
    const lx = x + Math.cos(a) * d * 1.15, ly = cy + Math.sin(a) * d * 0.75;
    const light = (x - lx) / R * 0.12 + (cy - ly) / R * 0.18;
    const c = shade(mix(SEASON.leaf[p], SEASON.leaf2[p], r()), light);
    o += `<ellipse cx="${f1(lx)}" cy="${f1(ly)}" rx="${f1((14 + r() * 18) * k)}" ry="${f1((10 + r() * 12) * k)}" fill="${c}" opacity=".9" transform="rotate(${f1(r() * 180)} ${f1(lx)} ${f1(ly)})"/>`;
  }
  // sunlit clusters on the crown's upper side
  for (let i = 0; i < Math.round(n * 0.18); i++) { const a = Math.PI * (1.05 + r() * 0.9), d = (0.45 + r() * 0.5) * R; const lx = x + Math.cos(a) * d * 1.05, ly = cy + Math.sin(a) * d * 0.7; o += `<ellipse cx="${f1(lx)}" cy="${f1(ly)}" rx="${f1((8 + r() * 10) * k)}" ry="${f1((5 + r() * 6) * k)}" fill="${shade(SEASON.leaf2[p], 0.22)}" opacity=".75" transform="rotate(${f1(r() * 180)} ${f1(lx)} ${f1(ly)})"/>`; }
  if (s.fruit) for (let i = 0; i < s.fruit; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R * 0.9; o += `<circle cx="${f1(x + Math.cos(a) * d)}" cy="${f1(cy + Math.sin(a) * d * 0.7)}" r="${f1(7 * k)}" fill="${s.fruitColor || '#b8402a'}"/><circle cx="${f1(x + Math.cos(a) * d - 2)}" cy="${f1(cy + Math.sin(a) * d * 0.7 - 2)}" r="${f1(2 * k)}" fill="#fff" opacity=".5"/>`; }
  return o;
};
BR.grass = (s, r) => {
  const [x, y, w, h] = s.area; const p = ph(); let o = '';
  const n = s.n || Math.round(w * h / 900);
  const base = s.color || SEASON.grass[p], dark = SEASON.grassDark[p];
  for (let i = 0; i < Math.round(n / 14); i++) { const cx = x + r() * w, cy = y + Math.pow(r(), 0.8) * h, d = (cy - y) / h, rx = (18 + r() * 40) * (0.5 + d); o += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(rx * 0.22)}" fill="${r() < 0.6 ? dark : shade(base, 0.12)}" opacity="${f1(0.12 + d * 0.12)}"/>`; }
  for (let i = 0; i < n; i++) {
    const gx = x + r() * w, gy = y + Math.pow(r(), 0.8) * h; const depth = (gy - y) / h;
    const len = (6 + r() * 16) * (0.5 + depth) * (s.k || 1); const lean = (r() - 0.5) * len * 0.8;
    const c = mix(dark, base, r() * 0.8 + 0.1);
    o += `<path d="M${f1(gx)} ${f1(gy)} q${f1(lean * 0.3)} ${f1(-len * 0.6)} ${f1(lean)} ${f1(-len)}" stroke="${c}" stroke-width="${f1(1 + depth * 1.6)}" fill="none" opacity="${f1(0.55 + depth * 0.4)}" stroke-linecap="round"/>`;
    if (depth > 0.6 && i % 9 === 0) o += `<path d="M${f1(gx + lean * 0.6)} ${f1(gy - len * 0.85)} l${f1(lean * 0.25)} ${f1(-len * 0.12)}" stroke="${shade(base, 0.35)}" stroke-width="${f1(depth * 1.4)}" stroke-linecap="round" opacity=".7"/>`;
    if (p >= 2 && p <= 4 && i % 23 === 0) o += `<ellipse cx="${f1(gx + lean)}" cy="${f1(gy - len - 3)}" rx="1.6" ry="4" fill="${shade(base, 0.2)}" opacity=".8" transform="rotate(${f1(lean * 3)} ${f1(gx + lean)} ${f1(gy - len - 3)})"/>`;
  }
  if (p === 5) for (let i = 0; i < n / 6; i++) o += `<circle cx="${f1(x + r() * w)}" cy="${f1(y + r() * h)}" r="${f1(1 + r() * 2)}" fill="#ffffff" opacity=".6"/>`;
  return o;
};
BR.flowers = (s, r) => {
  const p = ph(); if (p >= 4) return '';
  const [x, y, w, h] = s.area; let o = '';
  const cols = p === 0 ? ['#e8d84a', '#f4f0e8', '#b88ad8'] : p === 1 ? ['#e86a4a', '#f4d84a', '#7a8ad8'] : ['#e8b84a', '#c86a3a', '#f4e8c8'];
  for (let i = 0; i < (s.n || 30); i++) { const fx = x + r() * w, fy = y + r() * h; const c = cols[Math.floor(r() * cols.length)]; o += `<line x1="${f1(fx)}" y1="${f1(fy)}" x2="${f1(fx)}" y2="${f1(fy + 12)}" stroke="#5a7a3a" stroke-width="1.5"/><circle cx="${f1(fx)}" cy="${f1(fy)}" r="${f1(3 + r() * 3)}" fill="${c}"/>`; }
  return o;
};
BR.planks = (s, r) => {
  const [x, y, w, h] = s.area; const vert = s.dir === 'v'; const pw = s.w || 46; const col = s.color || '#8a6a48'; let o = '';
  const n = Math.ceil((vert ? w : h) / pw);
  for (let i = 0; i < n; i++) {
    const c = jitterColor(col, r, 0.14);
    const rx = vert ? x + i * pw : x, ry = vert ? y : y + i * pw, rw = vert ? Math.min(pw, x + w - rx) : w, rh = vert ? h : Math.min(pw, y + h - ry);
    o += `<rect x="${f1(rx)}" y="${f1(ry)}" width="${f1(rw)}" height="${f1(rh)}" fill="${c}"/>`;
    o += vert ? `<line x1="${f1(rx + 2)}" y1="${y}" x2="${f1(rx + 2)}" y2="${y + h}" stroke="${shade(c, 0.22)}" stroke-width="1.4" opacity=".45"/>` : `<line x1="${x}" y1="${f1(ry + 2)}" x2="${x + w}" y2="${f1(ry + 2)}" stroke="${shade(c, 0.22)}" stroke-width="1.4" opacity=".45"/>`;
    o += vert ? `<line x1="${f1(rx)}" y1="${y}" x2="${f1(rx)}" y2="${y + h}" stroke="${shade(col, -0.55)}" stroke-width="2.6" opacity=".7"/>` : `<line x1="${x}" y1="${f1(ry)}" x2="${x + w}" y2="${f1(ry)}" stroke="${shade(col, -0.55)}" stroke-width="2.6" opacity=".7"/>`;
    for (let g = 0; g < 4; g++) {
      const off = r() * (vert ? rw : rh);
      if (vert) o += `<path d="M${f1(rx + off)} ${y} q${f1((r() - 0.5) * 12)} ${f1(h / 2)} 0 ${h}" stroke="${shade(c, -0.2)}" stroke-width="1" fill="none" opacity=".45"/>`;
      else o += `<path d="M${x} ${f1(ry + off)} q${f1(w / 2)} ${f1((r() - 0.5) * 10)} ${w} 0" stroke="${shade(c, -0.2)}" stroke-width="1" fill="none" opacity=".45"/>`;
    }
    if (r() < 0.5) { const kx = vert ? rx + rw * r() : x + r() * w, ky = vert ? y + r() * h : ry + rh * r(); o += `<ellipse cx="${f1(kx)}" cy="${f1(ky)}" rx="${vert ? 4 : 8}" ry="${vert ? 8 : 4}" fill="${shade(c, -0.35)}" opacity=".6"/>`; }
    if (!vert) for (let nl = 0; nl < 3; nl++) o += `<circle cx="${f1(x + (nl + 0.5) * w / 3)}" cy="${f1(ry + rh / 2)}" r="2" fill="#3a2a1a" opacity=".5"/>`;
  }
  const pid = 'pk' + Math.round(x) + '_' + Math.round(y);
  o += `<defs><linearGradient id="${pid}" x1="0" y1="0" x2="${vert ? 1 : 0}" y2="${vert ? 0 : 1}"><stop offset="0" stop-color="#fff4dc" stop-opacity=".1"/><stop offset=".5" stop-color="#fff4dc" stop-opacity="0"/><stop offset="1" stop-color="#1e1208" stop-opacity=".16"/></linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${pid})"/>`;
  return o;
};
BR.plaster = (s, r) => {
  const [x, y, w, h] = s.area; const col = s.color || '#d8c4a0'; let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>`;
  for (let i = 0; i < Math.round(w * h / 6500); i++) o += `<ellipse cx="${f1(x + r() * w)}" cy="${f1(y + r() * h)}" rx="${f1(20 + r() * 80)}" ry="${f1(12 + r() * 46)}" fill="${shade(col, (r() - 0.5) * 0.26)}" opacity=".45"/>`;
  for (let i = 0; i < Math.round(w / 220); i++) { let px = x + r() * w, py = y + r() * h * 0.8; let d = `M${f1(px)} ${f1(py)}`; for (let j = 0; j < 4; j++) { px += (r() - 0.5) * 30; py += 10 + r() * 20; d += ` L${f1(px)} ${f1(py)}`; } o += `<path d="${d}" stroke="${shade(col, -0.3)}" stroke-width="1.2" fill="none" opacity=".5"/>`; }
  for (let i = 0; i < Math.round(w * h / 5000); i++) o += `<circle cx="${f1(x + r() * w)}" cy="${f1(y + r() * h)}" r="${f1(0.8 + r() * 1.6)}" fill="${shade(col, r() < 0.5 ? -0.25 : 0.2)}" opacity=".5"/>`;
  const qid = 'pl' + Math.round(x) + '_' + Math.round(y);
  o += `<defs><linearGradient id="${qid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6e0" stop-opacity=".14"/><stop offset=".6" stop-color="#fff6e0" stop-opacity="0"/><stop offset="1" stop-color="#2a1c10" stop-opacity=".14"/></linearGradient></defs><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${qid})"/>`;
  return o;
};
BR.stones = (s, r) => {
  const [x, y, w, h] = s.area; const col = s.color || '#8a8580'; let o = '';
  for (let i = 0; i < (s.n || 30); i++) {
    const cx = x + r() * w, cy = y + r() * h, rad = (s.size || 14) * (0.5 + r()); let pts = '';
    for (let a = 0; a < 7; a++) { const ang = a / 7 * Math.PI * 2; const rr = rad * (0.7 + r() * 0.4); pts += `${f1(cx + Math.cos(ang) * rr)},${f1(cy + Math.sin(ang) * rr * 0.7)} `; }
    const c = jitterColor(col, r, 0.12);
    o += `<ellipse cx="${f1(cx + rad * 0.15)}" cy="${f1(cy + rad * 0.5)}" rx="${f1(rad * 1.05)}" ry="${f1(rad * 0.3)}" fill="#1e1208" opacity=".22"/><polygon points="${pts}" fill="${c}" stroke="${shade(c, -0.3)}" stroke-width="1" stroke-opacity=".5"/><ellipse cx="${f1(cx - rad * 0.25)}" cy="${f1(cy - rad * 0.25)}" rx="${f1(rad * 0.35)}" ry="${f1(rad * 0.2)}" fill="#fff" opacity=".22"/>`;
    if (r() < 0.25) o += `<ellipse cx="${f1(cx - rad * 0.2)}" cy="${f1(cy - rad * 0.35)}" rx="${f1(rad * 0.4)}" ry="${f1(rad * 0.16)}" fill="#7a9a4a" opacity=".45"/>`;
  }
  return o;
};
BR.water = (s, r) => {
  const [cx, cy, rx, ry] = s.ellipse; const p = ph(); const id = 'wtr' + Math.round(cx);
  const top = p === 5 ? '#c8d8e4' : '#7aa0b8', bot = p === 5 ? '#e8f0f4' : '#5a7a90';
  let o = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bot}"/><stop offset="1" stop-color="${top}"/></linearGradient></defs>`;
  o += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/><ellipse cx="${cx}" cy="${f1(cy + ry * 0.1)}" rx="${f1(rx * 0.62)}" ry="${f1(ry * 0.5)}" fill="#24485a" opacity=".22"/>`;
  for (let i = 0; i < 18; i++) { const wx = cx + (r() - 0.5) * rx * 1.4, wy = cy + (r() - 0.5) * ry * 1.2; o += `<path d="M${f1(wx - 20)} ${f1(wy)} q20 -5 40 0" stroke="#e8f4f8" stroke-width="2" fill="none" opacity="${f1(0.3 + r() * 0.4)}"/>`; }
  const sk = SEASON.sky[p];
  o += `<defs><linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk[1]}" stop-opacity=".7"/><stop offset=".45" stop-color="${sk[0]}" stop-opacity=".25"/><stop offset="1" stop-color="${sk[0]}" stop-opacity="0"/></linearGradient><clipPath id="${id}c"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath></defs>`;
  o += `<g clip-path="url(#${id}c)"><rect x="${cx - rx}" y="${cy - ry}" width="${rx * 2}" height="${ry * 2}" fill="url(#${id}r)"/>`;
  for (let i = 0; i < 3; i++) { const gx = cx + (r() - 0.5) * rx, gy = cy + (r() - 0.2) * ry * 0.6; for (let q = 1; q <= 3; q++) o += `<ellipse cx="${f1(gx)}" cy="${f1(gy)}" rx="${f1(q * 12)}" ry="${f1(q * 3.5)}" fill="none" stroke="#f4fbff" stroke-width="1.2" opacity="${f1(0.5 - q * 0.12)}"/>`; }
  for (let i = 0; i < 14; i++) o += `<ellipse cx="${f1(cx + (r() - 0.5) * rx * 1.5)}" cy="${f1(cy + (r() - 0.6) * ry)}" rx="${f1(4 + r() * 10)}" ry="1.4" fill="#ffffff" opacity="${f1(0.4 + r() * 0.4)}"/>`;
  o += `<ellipse cx="${cx}" cy="${f1(cy - ry * 0.98)}" rx="${f1(rx * 0.95)}" ry="${f1(ry * 0.18)}" fill="#3a4a30" opacity=".25"/></g>`;
  if (p >= 1 && p <= 3) for (let i = 0; i < 7; i++) { const a = r() * Math.PI * 2, d = 0.35 + r() * 0.5; const lx = cx + Math.cos(a) * rx * d, ly = cy + Math.sin(a) * ry * d, R = 9 + r() * 8; o += `<path d="M${f1(lx)} ${f1(ly)} L${f1(lx + R)} ${f1(ly - 2)} A${f1(R)} ${f1(R * 0.45)} 0 1 1 ${f1(lx + R * 0.9)} ${f1(ly + 3)} Z" fill="${jitterColor('#5a8a3a', r, 0.12)}"/>`; if (r() < 0.35) o += `<circle cx="${f1(lx - 2)}" cy="${f1(ly - 3)}" r="4.5" fill="${r() < 0.5 ? '#f4e8f0' : '#e8a0c0'}"/><circle cx="${f1(lx - 2)}" cy="${f1(ly - 3)}" r="1.6" fill="#f0d040"/>`; }
  o += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#4a3a24" stroke-width="7" opacity=".3"/><ellipse cx="${cx}" cy="${f1(cy + 2)}" rx="${f1(rx + 6)}" ry="${f1(ry + 5)}" fill="none" stroke="#6a5a3a" stroke-width="4" opacity=".25"/>`;
  if (s.reeds) for (let i = 0; i < s.reeds; i++) { const a = Math.PI + r() * Math.PI; const rxp = cx + Math.cos(a) * rx * (0.9 + r() * 0.15), ryp = cy + Math.sin(a) * ry * 0.95 + 4; const hh = 30 + r() * 50; o += `<path d="M${f1(rxp)} ${f1(ryp)} q${f1((r() - 0.5) * 10)} ${f1(-hh / 2)} ${f1((r() - 0.5) * 14)} ${f1(-hh)}" stroke="${SEASON.grassDark[p]}" stroke-width="2.5" fill="none"/>`; if (r() < 0.4) o += `<ellipse cx="${f1(rxp)}" cy="${f1(ryp - hh * 0.75)}" rx="3.5" ry="11" fill="#6a4a2a"/>`; }
  return o;
};
BR.rays = (s) => {
  const id = 'ray' + s.x;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${s.dx || 0.3}" y2="1"><stop offset="0" stop-color="#fff4d0" stop-opacity="${s.o || 0.35}"/><stop offset="1" stop-color="#fff4d0" stop-opacity="0"/></linearGradient></defs>
    <polygon points="${s.x},${s.y} ${s.x + s.w},${s.y} ${s.x + s.w + (s.len || 600) * (s.dx || 0.3)},${s.y + (s.len || 600)} ${s.x + (s.len || 600) * (s.dx || 0.3) - 80},${s.y + (s.len || 600)}" fill="url(#${id})"/>`;
};
BR.motes = (s, r) => { let o = ''; for (let i = 0; i < (s.n || 30); i++) o += `<circle cx="${f1(s.x + r() * s.w)}" cy="${f1(s.y + r() * s.h)}" r="${f1(1 + r() * 2)}" fill="#fff8e0" opacity="${f1(0.3 + r() * 0.5)}"/>`; return o; };
BR.shadow = (s) => { const [cx, cy, rx, ry] = s.ellipse; return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${PEN_CAST}" opacity="${s.o || 0.22}"/>`; };
BR.speckle = (s, r) => { const [x, y, w, h] = s.area; const cols = s.colors || ['#6a5038', '#9a8058']; let o = ''; for (let i = 0; i < (s.n || 200); i++) o += `<circle cx="${f1(x + r() * w)}" cy="${f1(y + r() * h)}" r="${f1(0.8 + r() * (s.size || 2.4))}" fill="${cols[Math.floor(r() * cols.length)]}" opacity="${f1(0.3 + r() * 0.5)}"/>`; return o; };
BR.hay = (s, r) => { const [x, y, w, h] = s.area; let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${s.color || '#d8b860'}"/>`; for (let i = 0; i < w * h / 120; i++) { const hx = x + r() * w, hy = y + r() * h; const a = (r() - 0.5) * 1.2; o += `<line x1="${f1(hx)}" y1="${f1(hy)}" x2="${f1(hx + Math.cos(a) * 18)}" y2="${f1(hy + Math.sin(a) * 18)}" stroke="${r() < 0.5 ? '#b89840' : '#f0d880'}" stroke-width="1.3" opacity=".7"/>`; } o += `<line x1="${x}" y1="${f1(y + h * 0.33)}" x2="${x + w}" y2="${f1(y + h * 0.33)}" stroke="#8a6a3a" stroke-width="3"/><line x1="${x}" y1="${f1(y + h * 0.66)}" x2="${x + w}" y2="${f1(y + h * 0.66)}" stroke="#8a6a3a" stroke-width="3"/>`; return o; };
BR.soil = (s, r) => { const [x, y, w, h] = s.area; let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${s.color || '#4a3424'}"/>`; for (let i = 1; i < Math.max(2, Math.round(h / 16)); i++) { const yy = y + i * h / Math.max(2, Math.round(h / 16)); o += `<path d="M${x + 6} ${f1(yy)} q${f1(w / 2)} ${f1((r() - 0.5) * 4)} ${w - 12} 0" stroke="#2a1c12" stroke-width="2" opacity=".35" fill="none"/><path d="M${x + 6} ${f1(yy - 3)} q${f1(w / 2)} ${f1((r() - 0.5) * 4)} ${w - 12} 0" stroke="#8a6a48" stroke-width="1.2" opacity=".3" fill="none"/>`; } o += BR.speckle({ area: s.area, n: w * h / 60, colors: ['#2a1c12', '#6a5038', '#8a6a48'], size: 2 }, r); return o; };
BR.vignette = () => `<defs><radialGradient id="vig" cx=".5" cy=".5" r=".78"><stop offset=".55" stop-color="#2a1c10" stop-opacity="0"/><stop offset=".85" stop-color="#2a1c10" stop-opacity=".18"/><stop offset="1" stop-color="#1e1208" stop-opacity=".42"/></radialGradient><linearGradient id="vigB" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="#2a1c10" stop-opacity="0"/><stop offset="1" stop-color="#2a1c10" stop-opacity=".16"/></linearGradient></defs><rect width="1536" height="1024" fill="url(#vig)"/><rect width="1536" height="1024" fill="url(#vigB)"/>`;

/* ---------- buildings, fences, rocks, plants ---------- */
BR.building = (s, r) => {
  const { x, y, w, h } = s; const kind = s.kind || 'barn'; const p = ph(); let o = '';
  o += `<ellipse cx="${f1(x + w / 2 + 20)}" cy="${f1(y + h + 6)}" rx="${f1(w * 0.62)}" ry="${f1(h * 0.08 + 6)}" fill="${PEN_CAST}" opacity=".22"/>`;
  const roofH = h * (kind === 'cob' ? 0.45 : 0.6);
  if (kind === 'cob') {
    o += BR.plaster({ area: [x, y, w, h], color: s.color || '#c8925a' }, r);
    o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${f1(w * 0.06)}" fill="none" stroke="${inkOf(s.color || '#c8925a')}" stroke-width="3" opacity=".6"/>`;
    for (let i = 0; i < w * h / 60; i++) { const sx = x + r() * w, sy = y + r() * h, a = (r() - 0.5) * 3; o += `<line x1="${f1(sx)}" y1="${f1(sy)}" x2="${f1(sx + Math.cos(a) * 5)}" y2="${f1(sy + Math.sin(a) * 5)}" stroke="${r() < 0.6 ? '#e8c880' : shade(s.color || '#c8925a', -0.25)}" stroke-width="1" opacity=".55"/>`; }
    o += BR.stones({ area: [x, y + h * 0.86, w, h * 0.12], n: Math.round(w / 9), size: h * 0.07, color: '#8a8478' }, r);
    // living roof: rounded sod with grasses
    o += `<path d="M${f1(x - w * 0.08)} ${f1(y + 6)} Q${f1(x + w / 2)} ${f1(y - roofH)} ${f1(x + w * 1.08)} ${f1(y + 6)} Z" fill="${['#6a8a4a', '#6a9a48', '#8a9a48', '#a89a50', '#a88a4a', '#b8b8a8'][p]}"/>`;
    o += BR.grass({ area: [x - w * 0.05, y - roofH * 0.55, w * 1.1, roofH * 0.55], n: Math.round(w * 1.2), k: 0.8 }, r);
    o += BR.flowers({ area: [x, y - roofH * 0.4, w, roofH * 0.3], n: 8 }, r);
    o += `<rect x="${f1(x - w * 0.06)}" y="${f1(y + 2)}" width="${f1(w * 1.12)}" height="8" fill="#5a3d28"/>`;
  } else {
    const wall = s.color || (kind === 'barn' ? '#8a3a28' : kind === 'coop' ? '#c8a060' : '#8a6a48');
    o += BR.planks({ area: [x, y, w, h], dir: 'v', w: kind === 'barn' ? 22 : 18, color: wall }, r);
    for (let i = 0; i <= w; i += kind === 'barn' ? 44 : 36) o += `<rect x="${f1(x + i - 2)}" y="${y}" width="4" height="${h}" fill="${shade(wall, -0.3)}" opacity=".7"/>`;
    const rc = p === 5 ? '#e8ecf0' : (s.roof || '#5a5048');
    o += `<polygon points="${f1(x - w * 0.08)},${f1(y + 4)} ${f1(x + w / 2)},${f1(y - roofH)} ${f1(x + w * 1.08)},${f1(y + 4)}" fill="${rc}"/>`;
    const cid = 'roof' + Math.round(x) + '_' + Math.round(y);
    o += `<defs><clipPath id="${cid}"><polygon points="${f1(x - w * 0.08)},${f1(y + 4)} ${f1(x + w / 2)},${f1(y - roofH)} ${f1(x + w * 1.08)},${f1(y + 4)}"/></clipPath></defs><g clip-path="url(#${cid})">`;
    const rows = Math.max(5, Math.round(roofH / 9)), tab = Math.max(7, w / 14);
    for (let k = 0; k < rows; k++) {
      const yy = y - roofH + (roofH + 4) * (k / rows), rh = (roofH + 4) / rows;
      for (let sx = x - w * 0.1 - (k % 2) * tab / 2; sx < x + w * 1.1; sx += tab) {
        const c2 = jitterColor(rc, r, 0.1);
        o += `<path d="M${f1(sx)} ${f1(yy)} h${f1(tab - 1)} v${f1(rh * 0.7)} q${f1(-(tab - 1) / 2)} ${f1(rh * 0.6)} ${f1(-(tab - 1))} 0 Z" fill="${c2}" stroke="${shade(rc, -0.35)}" stroke-width=".9" stroke-opacity=".6"/>`;
      }
    }
    o += `</g><path d="M${f1(x - w * 0.08)} ${f1(y + 4)} L${f1(x + w / 2)} ${f1(y - roofH)} L${f1(x + w * 1.08)} ${f1(y + 4)} Z" stroke="${inkOf(rc)}" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
    o += `<path d="M${x} ${f1(y + 4)} V${y + h} H${x + w} V${f1(y + 4)}" stroke="${inkOf(wall)}" stroke-opacity=".62" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
    o += `<rect x="${f1(x)}" y="${f1(y + 3)}" width="${f1(w)}" height="${f1(h * 0.08)}" fill="#1e1208" opacity=".25"/>`;
    if (kind === 'barn') o += `<path d="M${x} ${y + 2} V${y + h} M${x + w} ${y + 2} V${y + h}" stroke="#efe4d0" stroke-width="5" opacity=".85"/>`;
    o += `<polygon points="${f1(x + w / 2)},${f1(y - roofH)} ${f1(x + w * 1.08)},${f1(y + 4)} ${f1(x + w * 0.75)},${f1(y + 4)}" fill="#2a1c10" opacity=".15"/>`;
    o += `<path d="M${f1(x - w * 0.08)} ${f1(y + 2)} L${f1(x + w / 2)} ${f1(y - roofH + 1)}" stroke="#fff6e0" stroke-width="2" opacity=".35"/>`;
    const bid = 'bw' + Math.round(x) + '_' + Math.round(y);
    o += `<defs><linearGradient id="${bid}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff2d8" stop-opacity=".12"/><stop offset=".5" stop-color="#fff2d8" stop-opacity="0"/><stop offset="1" stop-color="#1e1208" stop-opacity=".18"/></linearGradient></defs><rect x="${x}" y="${f1(y + 4)}" width="${w}" height="${f1(h - 4)}" fill="url(#${bid})"/>`;
    o += `<path d="M${f1(x - w * 0.06)} ${f1(y + h + 8)} h${f1(w * 1.12)}" stroke="#3a2a18" stroke-width="3" opacity=".18" stroke-dasharray="6 9"/>`;
  }
  // door and windows
  const dw = w * (kind === 'barn' ? 0.36 : 0.2), dh = h * (kind === 'barn' ? 0.66 : 0.6), dx = x + w / 2 - dw / 2, dy = y + h - dh;
  o += `<rect x="${f1(dx)}" y="${f1(dy)}" width="${f1(dw)}" height="${f1(dh)}" rx="${kind === 'cob' ? f1(dw / 2) : 2}" fill="#3a2414"/>`;
  if (kind === 'barn') o += `<path d="M${f1(dx)} ${f1(dy)} L${f1(dx + dw)} ${f1(dy + dh)} M${f1(dx + dw)} ${f1(dy)} L${f1(dx)} ${f1(dy + dh)}" stroke="#e8d8c8" stroke-width="4"/><rect x="${f1(dx)}" y="${f1(dy)}" width="${f1(dw)}" height="${f1(dh)}" fill="none" stroke="#e8d8c8" stroke-width="4"/><rect x="${f1(x + w / 2 - w * 0.1)}" y="${f1(y - roofH * 0.45)}" width="${f1(w * 0.2)}" height="${f1(roofH * 0.3)}" fill="#2a1a10"/>`;
  else o += `<circle cx="${f1(dx + dw * 0.8)}" cy="${f1(dy + dh * 0.55)}" r="2.5" fill="#c8a040"/>`;
  if (kind !== 'barn' && w > 90) for (const wx of [x + w * 0.12, x + w * 0.88 - w * 0.16]) { const lit = s.lit; o += `<rect x="${f1(wx)}" y="${f1(y + h * 0.25)}" width="${f1(w * 0.16)}" height="${f1(h * 0.28)}" rx="${kind === 'cob' ? 8 : 2}" fill="${lit ? '#f4c45a' : '#3a4a58'}" stroke="#4a3020" stroke-width="3"/><line x1="${f1(wx + w * 0.08)}" y1="${f1(y + h * 0.25)}" x2="${f1(wx + w * 0.08)}" y2="${f1(y + h * 0.53)}" stroke="#4a3020" stroke-width="2"/><line x1="${f1(wx + 3)}" y1="${f1(y + h * 0.28)}" x2="${f1(wx + w * 0.06)}" y2="${f1(y + h * 0.36)}" stroke="#fff" stroke-width="2" opacity=".4"/>`; }
  if (s.chimney) o += `<rect x="${f1(x + w * 0.72)}" y="${f1(y - roofH * 0.85)}" width="${f1(w * 0.08)}" height="${f1(roofH * 0.7)}" fill="#8a8580"/>${s.smoke ? `<path d="M${f1(x + w * 0.76)} ${f1(y - roofH * 0.9)} q-20 -40 10 -80 t-10 -80" stroke="#e8e8ec" stroke-width="14" fill="none" opacity=".45" stroke-linecap="round"/>` : ''}`;
  if (kind === 'coop') o += `<path d="M${f1(dx + dw / 2)} ${f1(y + h)} l40 30" stroke="#8a6a40" stroke-width="6"/>${[0, 1, 2, 3].map((q) => `<line x1="${f1(dx + dw / 2 + q * 10)}" y1="${f1(y + h + q * 7.5)}" x2="${f1(dx + dw / 2 + q * 10 + 6)}" y2="${f1(y + h + q * 7.5 - 4)}" stroke="#6a4a30" stroke-width="2"/>`).join('')}`;
  return o;
};
BR.fence = (s, r) => {
  const { x0, x1, y } = s; const y1 = s.y1 !== undefined ? s.y1 : y; let o = ''; const n = Math.max(2, Math.round(Math.abs(x1 - x0) / (s.gap || 110)));
  for (let rail = 0; rail < 2; rail++) o += `<path d="M${x0} ${y - 40 + rail * 26} L${x1} ${y1 - 40 + rail * 26}" stroke="#7a5a3a" stroke-width="7" stroke-linecap="round"/><path d="M${x0} ${y - 42 + rail * 26} L${x1} ${y1 - 42 + rail * 26}" stroke="#a88a62" stroke-width="2" opacity=".6"/>`;
  o = `<path d="M${x0 + 30} ${y + 12} L${x1 + 30} ${y1 + 12}" stroke="#2a1c10" stroke-width="10" opacity=".1" stroke-linecap="round"/>` + o;
  for (let i = 0; i <= n; i++) { const t = i / n; const px = x0 + (x1 - x0) * t, py = y + (y1 - y) * t; const pc = jitterColor('#6a4a30', r, 0.1); o += `<ellipse cx="${f1(px + 10)}" cy="${f1(py + 9)}" rx="16" ry="4" fill="#2a1c10" opacity=".18"/><rect x="${f1(px - 6)}" y="${f1(py - 60)}" width="12" height="70" fill="${pc}" rx="2"/><rect x="${f1(px - 6)}" y="${f1(py - 60)}" width="4" height="70" fill="${shade(pc, 0.25)}" opacity=".5" rx="2"/><line x1="${f1(px - 2)}" y1="${f1(py - 56)}" x2="${f1(px - 2)}" y2="${f1(py + 6)}" stroke="#4a3020" stroke-width="1" opacity=".6"/><ellipse cx="${f1(px)}" cy="${f1(py - 60)}" rx="6" ry="2.4" fill="${shade(pc, 0.3)}" opacity=".7"/>`; }
  return o;
};
BR.path = (s, r) => {
  let o = `<path d="${s.d}" fill="${s.color || '#d4bc88'}"/>`;
  o += `<path d="${s.d}" fill="none" stroke="#a88a5a" stroke-width="3" opacity=".4"/>`;
  if (s.area) o += BR.speckle({ area: s.area, n: s.n || 120, colors: ['#a88a5a', '#8a7048', '#e8d8b0'], size: 3 }, r);
  return o;
};
BR.rocks = (s, r) => {
  const [x, y, w, h] = s.area; let o = '';
  for (let i = 0; i < (s.n || 6); i++) {
    const cx = x + r() * w, cy = y + r() * h, R = (s.size || 30) * (0.5 + r() * 0.9);
    let pts = ''; for (let a = 0; a < 9; a++) { const ang = Math.PI + a / 8 * Math.PI; const rr = R * (0.75 + r() * 0.35); pts += `${f1(cx + Math.cos(ang) * rr * 1.3)},${f1(cy + Math.sin(ang) * rr)} `; }
    const c = jitterColor(s.color || '#9a948a', r, 0.1);
    o += `<ellipse cx="${f1(cx + 6)}" cy="${f1(cy + 4)}" rx="${f1(R * 1.4)}" ry="${f1(R * 0.25)}" fill="#2a1c10" opacity=".2"/><polygon points="${pts}" fill="${c}"/>`;
    o += `<polygon points="${f1(cx)},${f1(cy - R * 0.9)} ${f1(cx + R * 1.2)},${f1(cy)} ${f1(cx + R * 0.3)},${f1(cy)}" fill="#2a1c10" opacity=".15"/>`;
    o += `<path d="M${f1(cx - R * 0.8)} ${f1(cy - R * 0.4)} q${f1(R * 0.4)} ${f1(-R * 0.4)} ${f1(R * 0.9)} ${f1(-R * 0.5)}" stroke="#fff" stroke-width="2" fill="none" opacity=".3"/>`;
    for (let l = 0; l < 3; l++) o += `<circle cx="${f1(cx + (r() - 0.5) * R)}" cy="${f1(cy - r() * R * 0.6)}" r="${f1(2 + r() * 4)}" fill="${r() < 0.5 ? '#c8c060' : '#8a9a6a'}" opacity=".6"/>`;
  }
  return o;
};
BR.bush = (s, r) => {
  const { x, y } = s; const R = s.r || 60; const p = ph(); let o = `<ellipse cx="${f1(x + 10)}" cy="${f1(y + R * 0.5)}" rx="${f1(R * 1.1)}" ry="${f1(R * 0.18)}" fill="#2a1c10" opacity=".2"/>`;
  const base = s.kind === 'sage' ? ['#8a9a7a', '#a8b098'] : s.kind === 'rabbitbrush' ? ['#8a9a6a', '#a8a878'] : [SEASON.leaf[p], SEASON.leaf2[p]];
  o += `<ellipse cx="${f1(x + R * 0.1)}" cy="${f1(y - R * 0.25)}" rx="${f1(R * 1.05)}" ry="${f1(R * 0.55)}" fill="${shade(base[0], -0.35)}" opacity=".5"/>`;
  for (let i = 0; i < (s.n || 40); i++) { const a = r() * Math.PI, d = r() * R; const lx = x + Math.cos(a + Math.PI) * d * 1.2, ly = y - Math.sin(a) * d * 0.8; o += `<ellipse cx="${f1(lx)}" cy="${f1(ly)}" rx="${f1(8 + r() * 12)}" ry="${f1(6 + r() * 8)}" fill="${shade(mix(base[0], base[1], r()), (y - ly) / R * 0.12)}" opacity=".92"/>`; }
  for (let i = 0; i < Math.round((s.n || 40) * 0.2); i++) { const lx = x + (r() - 0.6) * R * 1.4, ly = y - R * (0.45 + r() * 0.4); o += `<ellipse cx="${f1(lx)}" cy="${f1(ly)}" rx="${f1(5 + r() * 6)}" ry="${f1(3 + r() * 4)}" fill="${shade(base[1], 0.25)}" opacity=".7"/>`; }
  if (s.kind === 'rabbitbrush' && p >= 3 && p < 5) for (let i = 0; i < 26; i++) o += `<circle cx="${f1(x + (r() - 0.5) * R * 2)}" cy="${f1(y - r() * R * 0.8)}" r="${f1(3 + r() * 3)}" fill="#e8c030"/>`;
  if (s.berries && p >= 1 && p <= 2) for (let i = 0; i < s.berries; i++) o += `<circle cx="${f1(x + (r() - 0.5) * R * 2)}" cy="${f1(y - r() * R * 0.8)}" r="${f1(4 + r() * 2)}" fill="#4a2a5a"/>`;
  return o;
};
BR.yucca = (s, r) => { const { x, y } = s; const k = s.s || 1; let o = `<ellipse cx="${x}" cy="${y + 4}" rx="${f1(40 * k)}" ry="${f1(7 * k)}" fill="#2a1c10" opacity=".2"/>`; for (let i = 0; i < 22; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.6; const L = (40 + r() * 40) * k; o += `<path d="M${x} ${y} q${f1(Math.cos(a) * L * 0.4)} ${f1(Math.sin(a) * L * 0.6)} ${f1(Math.cos(a) * L)} ${f1(Math.sin(a) * L)}" stroke="${jitterColor('#6a8a62', r, 0.12)}" stroke-width="${f1(3.5 * k)}" fill="none" stroke-linecap="round"/>`; } if (ph() >= 1 && ph() <= 2) { o += `<line x1="${x}" y1="${y}" x2="${x + 4}" y2="${f1(y - 130 * k)}" stroke="#8a7a4a" stroke-width="${f1(4 * k)}"/>`; for (let i = 0; i < 9; i++) o += `<ellipse cx="${f1(x + 4 + (i % 2 ? 9 : -7) * k)}" cy="${f1(y - 70 * k - i * 7 * k)}" rx="${f1(6 * k)}" ry="${f1(8 * k)}" fill="#f4eed8"/>`; } return o; };
BR.cactus = (s, r) => { const { x, y } = s; let o = ''; const pads = [[0, 0, 22], [18, -26, 18], [-16, -24, 16], [4, -50, 14]]; for (const [dx, dy, R] of pads) { o += `<ellipse cx="${x + dx}" cy="${y + dy}" rx="${R * 0.8}" ry="${R}" fill="${jitterColor('#6a9a5a', r, 0.1)}"/>`; for (let i = 0; i < 5; i++) o += `<circle cx="${f1(x + dx + (r() - 0.5) * R)}" cy="${f1(y + dy + (r() - 0.5) * R * 1.5)}" r="1.4" fill="#f4f0d8"/>`; } if (ph() === 1) o += `<circle cx="${x + 4}" cy="${y - 66}" r="7" fill="#e8c040"/>`; if (ph() >= 3) o += `<ellipse cx="${x + 18}" cy="${y - 46}" rx="4" ry="6" fill="#a8304a"/>`; return o; };
BR.birds = (s, r) => { let o = ''; for (let i = 0; i < (s.n || 5); i++) { const bx = s.x + r() * (s.w || 300), by = s.y + r() * (s.h || 80), k = 6 + r() * 6; o += `<path d="M${f1(bx - k)} ${f1(by)} q${f1(k / 2)} ${f1(-k / 2)} ${f1(k)} 0 q${f1(k / 2)} ${f1(-k / 2)} ${f1(k)} 0" stroke="#3a3a40" stroke-width="1.8" fill="none" opacity=".7"/>`; } return o; };

/* the small kingdom: microbes and molecules */
BR.glow = (s) => { const id = 'glow' + (s.id || Math.round(s.x)); return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${s.color || '#fff4b0'}" stop-opacity="${s.o || 0.8}"/><stop offset="1" stop-color="${s.color || '#fff4b0'}" stop-opacity="0"/></radialGradient></defs><circle cx="${s.x}" cy="${s.y}" r="${s.r || 300}" fill="url(#${id})"/>`; };
BR.bg = (s) => { const id = 'bg' + (s.id || 0); return `<defs><radialGradient id="${id}" cx=".5" cy=".5" r=".8"><stop offset="0" stop-color="${s.c1}"/><stop offset=".6" stop-color="${s.c2}"/><stop offset="1" stop-color="${s.c3 || s.c2}"/></radialGradient></defs><rect width="1536" height="1024" fill="url(#${id})"/>`; };
BR.rods = (s, r) => { const [x, y, w, h] = s.area; let o = ''; for (let i = 0; i < (s.n || 30); i++) { const cx = x + r() * w, cy = y + r() * h, L = (s.len || 40) * (0.7 + r() * 0.6), a = r() * 180; const c = jitterColor(s.color || '#e8c86a', r, 0.15); o += `<g transform="rotate(${f1(a)} ${f1(cx)} ${f1(cy)})"><rect x="${f1(cx - L / 2)}" y="${f1(cy - 7)}" width="${f1(L)}" height="14" rx="7" fill="${c}" opacity=".9"/><rect x="${f1(cx - L / 2 + 4)}" y="${f1(cy - 4)}" width="${f1(L * 0.5)}" height="3" rx="2" fill="#fff" opacity=".4"/>${r() < 0.3 ? `<path d="M${f1(cx + L / 2)} ${f1(cy)} q10 -8 20 0 t20 0" stroke="${c}" stroke-width="1.5" fill="none" opacity=".7"/>` : ''}</g>`; } return o; };
BR.cocci = (s, r) => { const [x, y, w, h] = s.area; let o = ''; for (let i = 0; i < (s.n || 20); i++) { const cx = x + r() * w, cy = y + r() * h, k = 6 + r() * 4; const c = jitterColor(s.color || '#c8e0a0', r, 0.15); const chain = 2 + Math.floor(r() * 4); const a = r() * Math.PI; for (let j = 0; j < chain; j++) o += `<circle cx="${f1(cx + Math.cos(a) * j * k * 1.9)}" cy="${f1(cy + Math.sin(a) * j * k * 1.9)}" r="${f1(k)}" fill="${c}" opacity=".9"/>`; } return o; };
BR.yeast = (s, r) => { const [x, y, w, h] = s.area; let o = ''; for (let i = 0; i < (s.n || 14); i++) { const cx = x + r() * w, cy = y + r() * h, R = (s.size || 30) * (0.7 + r() * 0.5); const c = jitterColor(s.color || '#f0e0b0', r, 0.1); o += `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(R)}" ry="${f1(R * 0.8)}" fill="${c}" opacity=".92"/><ellipse cx="${f1(cx - R * 0.2)}" cy="${f1(cy - R * 0.1)}" rx="${f1(R * 0.35)}" ry="${f1(R * 0.3)}" fill="${shade(c, -0.18)}" opacity=".6"/>`; if (r() < 0.6) { const a = r() * Math.PI * 2; o += `<circle cx="${f1(cx + Math.cos(a) * R * 1.05)}" cy="${f1(cy + Math.sin(a) * R * 0.85)}" r="${f1(R * 0.38)}" fill="${c}" opacity=".9"/>`; } } return o; };
BR.hyphae = (s, r) => { const [x, y, w, h] = s.area; let o = ''; for (let i = 0; i < (s.n || 12); i++) { let px = x + r() * w, py = y + r() * h; let d = `M${f1(px)} ${f1(py)}`; for (let j = 0; j < 8; j++) { const nx = px + (r() - 0.5) * 160, ny = py + (r() - 0.3) * 120; d += ` Q${f1((px + nx) / 2 + (r() - 0.5) * 60)} ${f1((py + ny) / 2)} ${f1(nx)} ${f1(ny)}`; px = nx; py = ny; } o += `<path d="${d}" stroke="${s.color || '#f4f0e0'}" stroke-width="${f1(2 + r() * 3)}" fill="none" opacity=".8" stroke-linecap="round"/>`; } return o; };
BR.globules = (s, r) => { const [x, y, w, h] = s.area; let o = ''; for (let i = 0; i < (s.n || 30); i++) { const cx = x + r() * w, cy = y + r() * h, R = (s.size || 22) * (0.4 + r() * 0.8); o += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R)}" fill="${s.color || '#fff6d8'}" opacity=".85"/><circle cx="${f1(cx - R * 0.3)}" cy="${f1(cy - R * 0.3)}" r="${f1(R * 0.3)}" fill="#fff" opacity=".7"/>`; } return o; };
BR.bubbles = (s, r) => { const [x, y, w, h] = s.area; let o = ''; for (let i = 0; i < (s.n || 20); i++) { const cx = x + r() * w, cy = y + r() * h, R = (s.size || 30) * (0.3 + r()); o += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R)}" fill="none" stroke="${s.color || '#ffffff'}" stroke-width="2.5" opacity=".7"/><path d="M${f1(cx - R * 0.5)} ${f1(cy - R * 0.2)} a${f1(R * 0.6)} ${f1(R * 0.6)} 0 0 1 ${f1(R * 0.4)} ${f1(-R * 0.45)}" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`; } return o; };
BR.crystals = (s, r) => { const [x, y, w, h] = s.area; let o = ''; for (let i = 0; i < (s.n || 16); i++) { const cx = x + r() * w, cy = y + r() * h, k = (s.size || 18) * (0.6 + r() * 0.8); o += `<rect x="${f1(cx - k / 2)}" y="${f1(cy - k / 2)}" width="${f1(k)}" height="${f1(k)}" fill="${s.color || '#f8f8ff'}" opacity=".85" transform="rotate(${f1(r() * 90)} ${f1(cx)} ${f1(cy)})"/>`; } return o; };
BR.micelles = (s, r) => { const [x, y, w, h] = s.area; let o = ''; for (let i = 0; i < (s.n || 18); i++) { const cx = x + r() * w, cy = y + r() * h, R = (s.size || 26) * (0.6 + r() * 0.6); o += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(R)}" fill="${s.color || '#f4eedc'}" opacity=".7"/>`; for (let j = 0; j < 10; j++) { const a = j / 10 * Math.PI * 2; o += `<line x1="${f1(cx + Math.cos(a) * R)}" y1="${f1(cy + Math.sin(a) * R)}" x2="${f1(cx + Math.cos(a) * (R + 8))}" y2="${f1(cy + Math.sin(a) * (R + 8))}" stroke="${s.hair || '#c8b8ff'}" stroke-width="2" opacity=".8"/>`; } } return o; };

// a large, friendly microbe you can talk to
BR.critter = (s, r) => {
  const { x, y } = s; const k = s.s || 1; const c = s.color || '#f0c060'; const kind = s.kind || 'rod'; let o = '';
  o += `<circle cx="${x}" cy="${y}" r="${f1(150 * k)}" fill="${shade(c, 0.5)}" opacity=".25"/>`;
  const eyes = (ex, ey, sp = 22) => `<ellipse cx="${f1(ex - sp * k)}" cy="${f1(ey)}" rx="${f1(9 * k)}" ry="${f1(12 * k)}" fill="#2a1a2a"/><ellipse cx="${f1(ex + sp * k)}" cy="${f1(ey)}" rx="${f1(9 * k)}" ry="${f1(12 * k)}" fill="#2a1a2a"/><circle cx="${f1(ex - sp * k + 3 * k)}" cy="${f1(ey - 4 * k)}" r="${f1(3.5 * k)}" fill="#fff"/><circle cx="${f1(ex + sp * k + 3 * k)}" cy="${f1(ey - 4 * k)}" r="${f1(3.5 * k)}" fill="#fff"/><path d="M${f1(ex - 14 * k)} ${f1(ey + 22 * k)} q${f1(14 * k)} ${f1(14 * k)} ${f1(28 * k)} 0" stroke="#2a1a2a" stroke-width="${f1(3.5 * k)}" fill="none" stroke-linecap="round"/><ellipse cx="${f1(ex - 40 * k)}" cy="${f1(ey + 14 * k)}" rx="${f1(10 * k)}" ry="${f1(6 * k)}" fill="#ff8a9a" opacity=".45"/><ellipse cx="${f1(ex + 40 * k)}" cy="${f1(ey + 14 * k)}" rx="${f1(10 * k)}" ry="${f1(6 * k)}" fill="#ff8a9a" opacity=".45"/>`;
  if (kind === 'rod') {
    o += `<rect x="${f1(x - 150 * k)}" y="${f1(y - 50 * k)}" width="${f1(300 * k)}" height="${f1(100 * k)}" rx="${f1(50 * k)}" fill="${c}"/><rect x="${f1(x - 130 * k)}" y="${f1(y - 38 * k)}" width="${f1(160 * k)}" height="${f1(16 * k)}" rx="${f1(8 * k)}" fill="#fff" opacity=".45"/>`;
    for (let i = 0; i < 6; i++) o += `<path d="M${f1(x - 150 * k + i * 55 * k)} ${f1(y + 46 * k)} q${f1(-10 * k)} ${f1(30 * k)} ${f1(10 * k)} ${f1(55 * k)}" stroke="${shade(c, -0.2)}" stroke-width="${f1(4 * k)}" fill="none" stroke-linecap="round"/>`;
    o += eyes(x + 40 * k, y - 6 * k);
  } else if (kind === 'coccus') {
    for (let i = 0; i < 3; i++) o += `<circle cx="${f1(x - 120 * k + i * 95 * k)}" cy="${f1(y + (i % 2) * 20 * k)}" r="${f1(52 * k)}" fill="${c}"/><circle cx="${f1(x - 135 * k + i * 95 * k)}" cy="${f1(y - 18 * k + (i % 2) * 20 * k)}" r="${f1(14 * k)}" fill="#fff" opacity=".45"/>`;
    o += eyes(x + 70 * k, y + 14 * k, 18);
  } else if (kind === 'yeast') {
    o += `<ellipse cx="${x}" cy="${y}" rx="${f1(110 * k)}" ry="${f1(92 * k)}" fill="${c}"/><circle cx="${f1(x + 105 * k)}" cy="${f1(y - 70 * k)}" r="${f1(42 * k)}" fill="${c}"/><ellipse cx="${f1(x - 30 * k)}" cy="${f1(y + 30 * k)}" rx="${f1(30 * k)}" ry="${f1(24 * k)}" fill="${shade(c, -0.15)}" opacity=".6"/><circle cx="${f1(x - 50 * k)}" cy="${f1(y - 50 * k)}" r="${f1(18 * k)}" fill="#fff" opacity=".45"/>`;
    o += eyes(x, y - 10 * k);
  } else if (kind === 'thread') {
    o += `<path d="M${f1(x - 220 * k)} ${f1(y + 60 * k)} C${f1(x - 100 * k)} ${f1(y - 80 * k)} ${f1(x + 60 * k)} ${f1(y + 90 * k)} ${f1(x + 220 * k)} ${f1(y - 40 * k)}" stroke="${c}" stroke-width="${f1(46 * k)}" fill="none" stroke-linecap="round"/>`;
    for (let i = 0; i < 5; i++) o += `<path d="M${f1(x - 160 * k + i * 80 * k)} ${f1(y)} q${f1(20 * k)} ${f1(-60 * k)} ${f1(-10 * k)} ${f1(-120 * k)}" stroke="${c}" stroke-width="${f1(12 * k)}" fill="none" stroke-linecap="round"/>`;
    o += eyes(x + 10 * k, y + 6 * k, 16);
  } else if (kind === 'globule') {
    o += `<circle cx="${x}" cy="${y}" r="${f1(100 * k)}" fill="${c}"/><circle cx="${f1(x - 36 * k)}" cy="${f1(y - 40 * k)}" r="${f1(30 * k)}" fill="#fff" opacity=".6"/>`;
    o += eyes(x, y + 6 * k);
  } else if (kind === 'micelle') {
    o += `<circle cx="${x}" cy="${y}" r="${f1(95 * k)}" fill="${c}"/>`;
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; o += `<line x1="${f1(x + Math.cos(a) * 95 * k)}" y1="${f1(y + Math.sin(a) * 95 * k)}" x2="${f1(x + Math.cos(a) * 125 * k)}" y2="${f1(y + Math.sin(a) * 125 * k)}" stroke="${s.hair || '#b8a8e8'}" stroke-width="${f1(6 * k)}" stroke-linecap="round"/>`; }
    o += eyes(x, y);
  } else if (kind === 'crystal') {
    o += `<polygon points="${f1(x)},${f1(y - 110 * k)} ${f1(x + 95 * k)},${f1(y - 30 * k)} ${f1(x + 60 * k)},${f1(y + 90 * k)} ${f1(x - 60 * k)},${f1(y + 90 * k)} ${f1(x - 95 * k)},${f1(y - 30 * k)}" fill="${c}"/><polygon points="${f1(x)},${f1(y - 110 * k)} ${f1(x - 95 * k)},${f1(y - 30 * k)} ${f1(x)},${f1(y)}" fill="#fff" opacity=".5"/>`;
    o += eyes(x, y + 20 * k, 20);
  }
  return o;
};

/* ---------- painting ---------- */
function filterDefs(id) {
  // A gentle hand-drawn wobble, no blur: edges stay crisp at any zoom.
  return `<filter id="${id}" x="-2%" y="-2%" width="104%" height="104%">
      <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/>${id === 'wcs' || id === 'wtl' ? `
      <feColorMatrix type="matrix" color-interpolation-filters="sRGB" values="${gradeMatrix(ph(), id === 'wcs' && PEN_INDOOR)}"/>` : ''}
    </filter>
    <filter id="${id}p"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .36  0 0 0 0 .24  0 0 0 .07 0"/></filter>
    <filter id="${id}g"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .38  0 0 0 0 .22  0 0 0 .05 0"/></filter>
    <filter id="${id}k"><feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="3" seed="5"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .22  0 0 0 0 .14  0 0 -1.4 0 .62"/></filter>
    <filter id="${id}b"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves="3" seed="19"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .42  0 0 0 0 .28  0 0 0 -1.6 .5"/></filter>`;
}
function paint(shapes, w = 1536, h = 1024, id = 'wc', extra = '') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="paint" preserveAspectRatio="xMidYMid slice"${extra}>
    <defs>${filterDefs(id)}</defs>
    <g filter="url(#${id})">${shapes.map(shape).join('')}</g>
    <rect width="${w}" height="${h}" filter="url(#${id}g)"/>

    <rect width="${w}" height="${h}" filter="url(#${id}p)"/>
  </svg>`;
}
/* ---------- the light pass: form, contact shadows, haze, grass at the base, sunlight ----------
   Runs over every finished scene. It reads the plain shapes (rects, ellipses, polygons) as
   objects in a lit world: each gets soft volume shading from the light's side, a contact
   shadow where it meets the ground, and outdoors a few blades of grass around its foot.
   Distant ridges sink into haze, and a broad wash of warm sun and cool shade sits on top. */
function bbox(s) {
  if (s.rect) { const [x, y, w, h] = s.rect; return { x, y, w, h }; }
  if (s.ellipse) { const [cx, cy, rx, ry] = s.ellipse; return { x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2 }; }
  if (s.circle) { const [cx, cy, r] = s.circle; return { x: cx - r, y: cy - r, w: r * 2, h: r * 2 }; }
  if (s.poly) {
    const n = String(s.poly).split(/[\s,]+/).filter(Boolean).map(Number);
    if (n.length < 6 || n.some(isNaN)) return null;
    const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1);
    const x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  }
  return null;
}
function solidObject(s) {
  if (!s || s.brush || s.noEdge || s.stroke || s.line || s.group || s.path) return false;
  if (!s.fill || s.fill[0] !== '#') return false;
  if (s.opacity !== undefined && s.opacity < 0.6) return false;
  return true;
}
function enrich(shapes) {
  const live = shapes.filter((s) => s && !(s.if && typeof test === 'function' && !test(s.if)));
  // the micro rooms are abstract: no outlines, no light pass
  PEN_INDOOR = false;
  PEN_ON = !live.some((s) => s.brush && ['rods', 'cocci', 'yeast', 'hyphae', 'globules', 'micelles', 'critter', 'cells'].includes(s.brush));
  if (!PEN_ON) return shapes;
  const skyS = live.find((s) => s.brush === 'sky');
  const outdoor = !!skyS;
  const raysS = live.find((s) => s.brush === 'rays');
  const lightX = outdoor ? (skyS.sunX || 1240) : (raysS ? raysS.x + (raysS.w || 0) / 2 : 1100);
  PEN_LIGHTX = lightX; PEN_INDOOR = !outdoor;
  const p = ph();
  const out = [];
  const objs = [];      // bboxes of solid things seen so far
  const tufts = [];
  let hazeAfter = -1;
  live.forEach((s, i) => { if (s.brush && ['range', 'flatirons', 'forest'].includes(s.brush)) hazeAfter = i; });
  const defs = `<defs>
    <linearGradient id="volR" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0d0" stop-opacity=".26"/><stop offset=".38" stop-color="#fff0d0" stop-opacity="0"/><stop offset=".6" stop-color="${PEN_FORM}" stop-opacity="0"/><stop offset="1" stop-color="${PEN_FORM}" stop-opacity=".3"/></linearGradient>
    <linearGradient id="volL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0d0" stop-opacity=".26"/><stop offset=".38" stop-color="#fff0d0" stop-opacity="0"/><stop offset=".6" stop-color="${PEN_FORM}" stop-opacity="0"/><stop offset="1" stop-color="${PEN_FORM}" stop-opacity=".3"/></linearGradient>
    <radialGradient id="volOR" cx=".64" cy=".3" r=".78"><stop offset="0" stop-color="#fff0d0" stop-opacity=".3"/><stop offset=".45" stop-color="#fff0d0" stop-opacity="0"/><stop offset=".78" stop-color="${PEN_FORM}" stop-opacity=".06"/><stop offset="1" stop-color="${PEN_FORM}" stop-opacity=".3"/></radialGradient>
    <radialGradient id="volOL" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff0d0" stop-opacity=".3"/><stop offset=".45" stop-color="#fff0d0" stop-opacity="0"/><stop offset=".78" stop-color="${PEN_FORM}" stop-opacity=".06"/><stop offset="1" stop-color="${PEN_FORM}" stop-opacity=".3"/></radialGradient>
    <radialGradient id="cshad"><stop offset="0" stop-color="${PEN_CAST}" stop-opacity=".4"/><stop offset=".55" stop-color="${PEN_CAST}" stop-opacity=".18"/><stop offset="1" stop-color="${PEN_CAST}" stop-opacity="0"/></radialGradient>
    <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${outdoor ? SEASON.sky[p][1] : '#fff'}" stop-opacity="0"/><stop offset=".7" stop-color="${outdoor ? SEASON.sky[p][1] : '#fff'}" stop-opacity=".2"/><stop offset="1" stop-color="${outdoor ? SEASON.sky[p][1] : '#fff'}" stop-opacity="0"/></linearGradient>
  </defs>`;
  out.push({ raw: defs });
  const grassC = shade(SEASON.grass[p], -0.25);
  // outdoors: sun-dappled washes over the ground, right after the wide grass layer
  let washAfter = -1;
  live.forEach((s, i) => { if (s.brush === 'grass' && s.area && s.area[2] >= 1000) washAfter = i; });
  const washes = () => {
    const r = rng(41 + p); let o = '<defs><radialGradient id="wl"><stop offset="0" stop-color="#fff2c8" stop-opacity=".22"/><stop offset="1" stop-color="#fff2c8" stop-opacity="0"/></radialGradient><radialGradient id="wd"><stop offset="0" stop-color="#26341a" stop-opacity=".16"/><stop offset="1" stop-color="#26341a" stop-opacity="0"/></radialGradient></defs>';
    for (let k = 0; k < 20; k++) { const y = 480 + r() * 520, rx = (120 + r() * 300) * (0.6 + (y - 480) / 900); o += `<ellipse cx="${f1(r() * 1536)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(rx * (0.16 + r() * 0.14))}" fill="url(#${k % 3 === 0 ? 'wd' : 'wl'})"/>`; }
    return o;
  };
  // indoors: shadow gathers where the walls meet the floor and under the ceiling
  let floorY = null;
  if (!outdoor) live.forEach((s) => { if (s.brush === 'planks' && s.area && s.area[2] >= 1000 && s.area[1] >= 500) floorY = s.area[1]; });
  live.forEach((s, i) => {
    const b = solidObject(s) ? bbox(s) : null;
    const isObj = b && b.w >= 22 && b.h >= 18 && b.w < 1300 && b.h < 720 && !(b.h < b.w * 0.4 && b.w > 100) && !(floorY !== null && b.y >= floorY - 4);
    let inside = false;
    if (isObj) inside = objs.some((o) => b.x >= o.x - 4 && b.y >= o.y - 4 && b.x + b.w <= o.x + o.w + 4 && b.y + b.h <= o.y + o.h + 4);
    const bottom = isObj ? b.y + b.h : 0;
    const grounded = isObj && !inside && bottom > (outdoor ? 400 : 520) && b.h >= 26;
    if (grounded) {
      const dir = (b.x + b.w / 2) < lightX ? -1 : 1; // shadow falls away from the light
      const rx = b.w * 0.62 + 6, ry = Math.max(6, Math.min(26, b.w * 0.09));
      out.push({ raw: `<ellipse cx="${f1(b.x + b.w / 2 - dir * b.w * 0.14)}" cy="${f1(bottom - ry * 0.25)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#cshad)"/>` });
      if (outdoor && bottom > 430 && bottom < 1000 && (s.rect || s.poly) && b.h >= 30) {
        const r = rng(Math.round(b.x * 3 + bottom));
        const n = Math.min(16, 5 + Math.round(b.w / 22));
        for (let k = 0; k < n; k++) {
          const x = b.x - 6 + r() * (b.w + 12), hgt = 6 + r() * 14, lean = (r() - 0.5) * 10;
          tufts.push(`<path d="M${f1(x)} ${f1(bottom + 2)} q${f1(lean * 0.4)} ${f1(-hgt * 0.6)} ${f1(lean)} ${f1(-hgt)}" stroke="${jitterColor(grassC, r, 0.12)}" stroke-width="${f1(1.6 + r() * 1.6)}" fill="none" stroke-linecap="round" opacity=".9"/>`);
        }
      }
    }
    out.push(s);
    if (isObj && !inside) {
      const g = (b.x + b.w / 2) < lightX ? 'R' : 'L';
      if (s.rect) {
        const [x, y, w, h] = s.rect; const rr = s.r !== undefined ? s.r : 6;
        const ex = g === 'R' ? x + w - 1.5 : x + 1.5;
        const ci = Math.min(rr, w / 3, h / 3), ey = y + 1.5;
        const rim = g === 'R' ? `M${x + ci} ${ey} H${f1(ex - ci * 0.4)} Q${ex} ${ey} ${ex} ${f1(y + ci)} V${f1(y + h - ci)}` : `M${x + w - ci} ${ey} H${f1(ex + ci * 0.4)} Q${ex} ${ey} ${ex} ${f1(y + ci)} V${f1(y + h - ci)}`;
        out.push({ raw: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}" fill="url(#vol${g})"/><path d="${rim}" stroke="#fff4d8" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="${outdoor ? 0.32 : 0.2}"/>` });
      } else if (s.ellipse || s.circle) {
        const [cx, cy, rx, ry] = s.ellipse || [s.circle[0], s.circle[1], s.circle[2], s.circle[2]];
        out.push({ raw: `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#volO${g})"/>` });
      } else if (s.poly) {
        out.push({ raw: `<polygon points="${s.poly}" fill="url(#vol${g})"/>` });
      }
    }
    if (isObj && !inside && b.w * b.h > 900) objs.push(b);
    if (i === washAfter && outdoor) out.push({ raw: washes() });
    if (i === hazeAfter && outdoor) out.push({ raw: `<rect x="0" y="140" width="1536" height="350" fill="url(#haze)"/>` });
  });
  if (tufts.length) out.push({ raw: tufts.join('') });
  if (outdoor && washAfter >= 0) {
    const r = rng(77 + p); let fg = '';
    const dk = shade(SEASON.grassDark[p], -0.25), lt = SEASON.grass[p];
    for (let k = 0; k < 150; k++) {
      const x = r() * 1556 - 10, hgt = 28 + r() * 70, lean = (r() - 0.5) * 34, w = 2.2 + r() * 2.8;
      fg += `<path d="M${f1(x)} 1030 q${f1(lean * 0.4)} ${f1(-hgt * 0.6)} ${f1(lean)} ${f1(-hgt)}" stroke="${mix(dk, lt, r() * 0.45)}" stroke-width="${f1(w)}" fill="none" stroke-linecap="round" opacity="${f1(0.55 + r() * 0.35)}"/>`;
      if (k % 11 === 0 && p >= 1 && p <= 4) fg += `<ellipse cx="${f1(x + lean)}" cy="${f1(1030 - hgt - 5)}" rx="2.4" ry="6.5" fill="${shade(lt, 0.15)}" opacity=".85" transform="rotate(${f1(lean * 1.5)} ${f1(x + lean)} ${f1(1030 - hgt - 5)})"/>`;
    }
    out.push({ raw: `<g>${fg}</g>` });
  }
  if (!outdoor) {
    let ao = '<defs><linearGradient id="aoTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1208" stop-opacity=".3"/><stop offset="1" stop-color="#1e1208" stop-opacity="0"/></linearGradient><linearGradient id="aoF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1208" stop-opacity="0"/><stop offset=".5" stop-color="#1e1208" stop-opacity=".22"/><stop offset="1" stop-color="#1e1208" stop-opacity="0"/></linearGradient><linearGradient id="aoS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1e1208" stop-opacity=".32"/><stop offset=".14" stop-color="#1e1208" stop-opacity="0"/><stop offset=".86" stop-color="#1e1208" stop-opacity="0"/><stop offset="1" stop-color="#1e1208" stop-opacity=".32"/></linearGradient><radialGradient id="pool"><stop offset="0" stop-color="#ffe6b0" stop-opacity=".3"/><stop offset="1" stop-color="#ffe6b0" stop-opacity="0"/></radialGradient></defs>';
    ao += '<rect width="1536" height="160" fill="url(#aoTop)"/><rect width="1536" height="1024" fill="url(#aoS)"/>';
    if (floorY !== null) ao += `<rect x="0" y="${floorY - 50}" width="1536" height="100" fill="url(#aoF)"/>`;
    if (floorY !== null) ao += `<ellipse cx="${f1(Math.min(1300, Math.max(240, lightX + 160)))}" cy="${f1(floorY + (1024 - floorY) * 0.55)}" rx="360" ry="${f1((1024 - floorY) * 0.42)}" fill="url(#pool)"/>`;
    out.push({ raw: ao });
  }
  // broad light: warm toward the sun or window, cool on the far side
  const warm = ['#ffe2a8', '#ffe0a0', '#ffd890', '#ffcc80', '#ffbe70', '#e8e0d0'][p];
  const lx = Math.max(0.05, Math.min(0.95, lightX / 1536));
  out.push({ raw: `<defs><radialGradient id="sunlight" cx="${f1(lx)}" cy="${outdoor ? 0.08 : 0.3}" r="${outdoor ? 0.9 : 0.75}"><stop offset="0" stop-color="${warm}" stop-opacity="${outdoor ? 0.22 : 0.16}"/><stop offset=".55" stop-color="${warm}" stop-opacity=".04"/><stop offset="1" stop-color="#2a3460" stop-opacity="${outdoor ? 0.05 : 0.08}"/></radialGradient></defs><rect width="1536" height="1024" fill="url(#sunlight)"/>` });
  return out;
}

// The main scene is painted into an image once per visible state, then reused.
const PAINT = { key: null, url: null };
/* shapes painted on top of everything, pencil included (night, for one) */
function overlayMarkup(list) {
  if (!list || !list.length) return '';
  const svg = paint(list, 1536, 1024, 'wco');
  return svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>'));
}
/* Pencil: a place you haven't learned yet. The whole painting is drawn again on top in
   graphite (color drained, lightened, hatched), with soft holes where things are still in
   color. `holes` is a list of [x, y, w, h]; null means no pencil. */
function pencilWrap(svg, holes, over) {
  if (!holes) return over ? svg.slice(0, svg.lastIndexOf('</svg>')) + over + '</svg>' : svg;
  const open = svg.indexOf('>', svg.indexOf('<svg')) + 1, close = svg.lastIndexOf('</svg>');
  const h = holes.map(([x, y, w, hh]) => `<ellipse cx="${x + w / 2}" cy="${y + hh / 2}" rx="${w / 2 + 34}" ry="${hh / 2 + 34}" fill="#000"/>`).join('');
  const veil = `<defs><filter id="pcg" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.30 0.55 0.15 0 0.10  0.29 0.54 0.14 0 0.09  0.26 0.50 0.13 0 0.07  0 0 0 1 0"/><feComponentTransfer><feFuncR type="gamma" exponent="0.8"/><feFuncG type="gamma" exponent="0.8"/><feFuncB type="gamma" exponent="0.82"/></feComponentTransfer></filter>`
    + `<filter id="pcb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="24"/></filter>`
    + `<mask id="pcm" maskUnits="userSpaceOnUse" x="0" y="0" width="1536" height="1024"><rect width="1536" height="1024" fill="#fff"/><g filter="url(#pcb)">${h}</g></mask>`
    + `<pattern id="pch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="7" stroke="#3a342e" stroke-width=".8" opacity=".2"/></pattern></defs>`
    + `<g mask="url(#pcm)"><use href="#pcscene" filter="url(#pcg)"/><rect width="1536" height="1024" fill="#f4eee0" opacity=".16"/><rect width="1536" height="1024" fill="url(#pch)"/></g>`;
  return svg.slice(0, open) + '<g id="pcscene">' + svg.slice(open, close) + '</g>' + veil + (over || '') + svg.slice(close);
}
function sceneImage(shapes, holes, overShapes) {
  // nothing in the picture changed: skip repainting it (painting a scene is the costliest step of a click)
  // (conditional art is decided while painting, so the state it reads is part of the signature)
  const st = (typeof G !== 'undefined' && G.S) ? [G.S.flags, G.S.inv, G.S.counts, G.S.marks, G.S.tick, G.S.act, G.S.friend, G.S.skills.length] : null;
  const sig = JSON.stringify([shapes, holes, overShapes, st]);
  if (sig === PAINT.sig && PAINT.url) return null;
  PAINT.sig = sig;
  // Intrinsic size is the design size; the browser rasterizes the vector image at whatever
  // size it's laid out, so the zoom code lays it out bigger when you zoom in (sharp, not stretched).
  const svg = pencilWrap(paint(enrich(shapes).concat([{ brush: 'vignette' }]), 1536, 1024, 'wcs', ' width="1536" height="1024"'), holes, overlayMarkup(overShapes));
  if (svg === PAINT.key) return null; // unchanged
  PAINT.key = svg;
  try {
    if (PAINT.url) { const old = PAINT.url; setTimeout(() => URL.revokeObjectURL(old), 8000); } // animations may still be cutting from it
    PAINT.url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  } catch (e) { PAINT.url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
  return PAINT.url;
}

/* ---------- characters and details (hand-built) ---------- */
// The goat: facing right unless flip. x,y is the middle of the body; s scales it.
BR.goat = (s, r) => {
  const k = s.s || 1, x = s.x, y = s.y; const c = s.color || '#efe6d8'; const dk = shade(c, -0.22), dd = shade(c, -0.4), lt = shade(c, 0.35);
  const hx = x + 58 * k, hy = y - 36 * k;
  let o = `<ellipse cx="${f1(x + 4 * k)}" cy="${f1(y + 52 * k)}" rx="${f1(58 * k)}" ry="${f1(8 * k)}" fill="#1e1208" opacity=".22"/>`;
  const leg = (lx, col, bend) => `<path d="M${f1(lx - 4 * k)} ${f1(y + 12 * k)} L${f1(lx - 4.5 * k + bend)} ${f1(y + 32 * k)} L${f1(lx - 3.5 * k)} ${f1(y + 48 * k)} L${f1(lx + 3.5 * k)} ${f1(y + 48 * k)} L${f1(lx + 4 * k + bend)} ${f1(y + 32 * k)} L${f1(lx + 5 * k)} ${f1(y + 12 * k)} Z" fill="${col}"/><ellipse cx="${f1(lx + bend * 0.5)}" cy="${f1(y + 32 * k)}" rx="${f1(4.6 * k)}" ry="${f1(3.4 * k)}" fill="${col}"/><path d="M${f1(lx - 4 * k)} ${f1(y + 46 * k)} h${f1(8 * k)} l${f1(1 * k)} ${f1(5 * k)} h${f1(-10 * k)} Z" fill="#3a2a1a"/><line x1="${f1(lx)}" y1="${f1(y + 46.5 * k)}" x2="${f1(lx)}" y2="${f1(y + 51 * k)}" stroke="#7a6a5a" stroke-width="${f1(0.8 * k)}"/>`;
  o += leg(x - 30 * k, dk, -1.5 * k) + leg(x + 22 * k, dk, 1.5 * k);
  // tail
  o += `<path d="M${f1(x - 42 * k)} ${f1(y - 12 * k)} q${f1(-10 * k)} ${f1(-6 * k)} ${f1(-6 * k)} ${f1(-18 * k)} q${f1(6 * k)} ${f1(6 * k)} ${f1(10 * k)} ${f1(14 * k)} Z" fill="${c}"/>`;
  // body
  o += `<path d="M${f1(x - 46 * k)} ${f1(y - 6 * k)} C${f1(x - 46 * k)} ${f1(y - 26 * k)} ${f1(x + 30 * k)} ${f1(y - 30 * k)} ${f1(x + 40 * k)} ${f1(y - 14 * k)} C${f1(x + 50 * k)} ${f1(y + 2 * k)} ${f1(x + 40 * k)} ${f1(y + 22 * k)} ${f1(x + 22 * k)} ${f1(y + 22 * k)} C${f1(x)} ${f1(y + 26 * k)} ${f1(x - 30 * k)} ${f1(y + 24 * k)} ${f1(x - 40 * k)} ${f1(y + 14 * k)} C${f1(x - 48 * k)} ${f1(y + 6 * k)} ${f1(x - 47 * k)} ${f1(y)} ${f1(x - 46 * k)} ${f1(y - 6 * k)} Z" fill="${c}" stroke="${dd}" stroke-opacity=".35" stroke-width="${f1(1.4 * k)}"/>`;
  o += `<path d="M${f1(x - 34 * k)} ${f1(y + 14 * k)} Q${f1(x)} ${f1(y + 26 * k)} ${f1(x + 32 * k)} ${f1(y + 14 * k)} Q${f1(x)} ${f1(y + 8 * k)} ${f1(x - 34 * k)} ${f1(y + 14 * k)} Z" fill="${dk}" opacity=".5"/>`;
  o += `<path d="M${f1(x - 36 * k)} ${f1(y - 16 * k)} Q${f1(x)} ${f1(y - 28 * k)} ${f1(x + 32 * k)} ${f1(y - 18 * k)}" stroke="${lt}" stroke-width="${f1(3 * k)}" fill="none" opacity=".55" stroke-linecap="round"/>`;
  if (s.patch) o += `<path d="M${f1(x - 10 * k)} ${f1(y - 22 * k)} q${f1(18 * k)} ${f1(-4 * k)} ${f1(26 * k)} ${f1(6 * k)} q${f1(-4 * k)} ${f1(14 * k)} ${f1(-20 * k)} ${f1(12 * k)} q${f1(-12 * k)} ${f1(-6 * k)} ${f1(-6 * k)} ${f1(-18 * k)} Z" fill="${s.patch}" opacity=".85"/>`;
  for (let i = 0; i < 22; i++) { const fx = x + (r() - 0.5) * 80 * k, fy = y + (r() - 0.45) * 34 * k; o += `<path d="M${f1(fx)} ${f1(fy)} q${f1(3 * k)} ${f1(3 * k)} ${f1(1 * k)} ${f1(7 * k)}" stroke="${dk}" stroke-width="${f1(1 * k)}" fill="none" opacity=".55"/>`; }
  if (s.udder) o += `<ellipse cx="${f1(x - 8 * k)}" cy="${f1(y + 23 * k)}" rx="${f1(9 * k)}" ry="${f1(6 * k)}" fill="#e8b8a8"/><line x1="${f1(x - 12 * k)}" y1="${f1(y + 27 * k)}" x2="${f1(x - 12 * k)}" y2="${f1(y + 31 * k)}" stroke="#d89888" stroke-width="${f1(2 * k)}" stroke-linecap="round"/><line x1="${f1(x - 4 * k)}" y1="${f1(y + 27 * k)}" x2="${f1(x - 4 * k)}" y2="${f1(y + 31 * k)}" stroke="#d89888" stroke-width="${f1(2 * k)}" stroke-linecap="round"/>`;
  o += leg(x - 20 * k, c, -1 * k) + leg(x + 30 * k, c, 1 * k);
  // neck and head, the head turned a little on the neck (each goat its own way)
  const o0 = o; o = '';
  // neck and head
  o += `<path d="M${f1(x + 26 * k)} ${f1(y - 16 * k)} Q${f1(x + 42 * k)} ${f1(y - 34 * k)} ${f1(hx - 6 * k)} ${f1(hy - 4 * k)} L${f1(hx + 4 * k)} ${f1(hy + 10 * k)} Q${f1(x + 48 * k)} ${f1(y - 6 * k)} ${f1(x + 40 * k)} ${f1(y + 6 * k)} Z" fill="${c}"/>`;
  o += `<path d="M${f1(hx - 12 * k)} ${f1(hy - 6 * k)} q${f1(10 * k)} ${f1(-12 * k)} ${f1(22 * k)} ${f1(-4 * k)} l${f1(12 * k)} ${f1(14 * k)} q${f1(4 * k)} ${f1(8 * k)} ${f1(-4 * k)} ${f1(12 * k)} q${f1(-14 * k)} ${f1(4 * k)} ${f1(-24 * k)} ${f1(-4 * k)} Z" fill="${c}" stroke="${dd}" stroke-opacity=".35" stroke-width="${f1(1.2 * k)}"/>`;
  o += `<ellipse cx="${f1(hx + 18 * k)}" cy="${f1(hy + 11 * k)}" rx="${f1(6 * k)}" ry="${f1(4.5 * k)}" fill="${mix(c, '#d8a8a0', 0.5)}"/><circle cx="${f1(hx + 21 * k)}" cy="${f1(hy + 9 * k)}" r="${f1(1.2 * k)}" fill="#3a2a1a"/><path d="M${f1(hx + 14 * k)} ${f1(hy + 15 * k)} q${f1(4 * k)} ${f1(2 * k)} ${f1(8 * k)} ${f1(-1 * k)}" stroke="#5a3a2a" stroke-width="${f1(1 * k)}" fill="none"/>`;
  o += `<path d="M${f1(hx + 10 * k)} ${f1(hy + 16 * k)} q${f1(-1 * k)} ${f1(9 * k)} ${f1(-4 * k)} ${f1(14 * k)} q${f1(4 * k)} ${f1(-2 * k)} ${f1(7 * k)} ${f1(-12 * k)} Z" fill="${dk}"/>`;
  // horns and ears
  if (!s.polled) o += `<path d="M${f1(hx - 2 * k)} ${f1(hy - 8 * k)} q${f1(-6 * k)} ${f1(-18 * k)} ${f1(-22 * k)} ${f1(-22 * k)}" stroke="#7a6a58" stroke-width="${f1(4 * k)}" fill="none" stroke-linecap="round"/><path d="M${f1(hx + 3 * k)} ${f1(hy - 9 * k)} q${f1(-4 * k)} ${f1(-17 * k)} ${f1(-18 * k)} ${f1(-23 * k)}" stroke="#9a8a74" stroke-width="${f1(3.2 * k)}" fill="none" stroke-linecap="round"/><path d="M${f1(hx - 1 * k)} ${f1(hy - 12 * k)} q${f1(-5 * k)} ${f1(-12 * k)} ${f1(-14 * k)} ${f1(-17 * k)}" stroke="#c8bca8" stroke-width="${f1(0.9 * k)}" fill="none" opacity=".7"/>`;
  // Nubian: a Roman nose and long ears hanging below the jaw
  o += `<path d="M${f1(hx + 2 * k)} ${f1(hy - 7 * k)} Q${f1(hx + 18 * k)} ${f1(hy - 6 * k)} ${f1(hx + 23 * k)} ${f1(hy + 8 * k)}" stroke="${dd}" stroke-width="${f1(1.4 * k)}" fill="none" opacity=".45"/>`;
  o += `<path d="M${f1(hx - 4 * k)} ${f1(hy - 9 * k)} C${f1(hx - 17 * k)} ${f1(hy - 5 * k)} ${f1(hx - 15 * k)} ${f1(hy + 18 * k)} ${f1(hx - 3 * k)} ${f1(hy + 27 * k)} C${f1(hx + 4 * k)} ${f1(hy + 20 * k)} ${f1(hx + 2 * k)} ${f1(hy + 2 * k)} ${f1(hx - 4 * k)} ${f1(hy - 9 * k)} Z" fill="${s.earColor || dk}" stroke="${dd}" stroke-opacity=".4" stroke-width="${f1(1 * k)}"/><path d="M${f1(hx - 6 * k)} ${f1(hy - 4 * k)} C${f1(hx - 12 * k)} ${f1(hy + 4 * k)} ${f1(hx - 10 * k)} ${f1(hy + 16 * k)} ${f1(hx - 4 * k)} ${f1(hy + 22 * k)}" stroke="${shade(s.earColor || dk, 0.2)}" stroke-width="${f1(1.4 * k)}" fill="none" opacity=".6"/>`;
  // eye: amber with the sideways pupil
  o += `<ellipse cx="${f1(hx + 6 * k)}" cy="${f1(hy + 1 * k)}" rx="${f1(3.6 * k)}" ry="${f1(2.8 * k)}" fill="#d8a838"/><rect x="${f1(hx + 3.6 * k)}" y="${f1(hy + 0.4 * k)}" width="${f1(4.8 * k)}" height="${f1(1.3 * k)}" rx="${f1(0.6 * k)}" fill="#1a1008"/><circle cx="${f1(hx + 7.2 * k)}" cy="${f1(hy - 0.6 * k)}" r="${f1(0.8 * k)}" fill="#fff"/><path d="M${f1(hx + 2 * k)} ${f1(hy - 2 * k)} q${f1(4 * k)} ${f1(-2.5 * k)} ${f1(8 * k)} 0" stroke="${dd}" stroke-width="${f1(0.9 * k)}" fill="none"/>`;
  o = o0 + `<g transform="rotate(${f1((r() - 0.5) * 12)} ${f1(x + 32 * k)} ${f1(y - 12 * k)})">${o}</g>`;
  return s.flip ? `<g transform="translate(${f1(2 * x)} 0) scale(-1 1)">${o}</g>` : o;
};
// The hen: facing right unless flip.
BR.hen = (s, r) => {
  const k = s.s || 1, x = s.x, y = s.y; const c = s.color || '#a85a2a'; const dk = shade(c, -0.25), lt = shade(c, 0.3);
  let o = `<ellipse cx="${f1(x + 2 * k)}" cy="${f1(y + 30 * k)}" rx="${f1(30 * k)}" ry="${f1(5 * k)}" fill="#1e1208" opacity=".24"/>`;
  for (const lx of [x - 6 * k, x + 8 * k]) o += `<path d="M${f1(lx)} ${f1(y + 16 * k)} l${f1(-1 * k)} ${f1(12 * k)} M${f1(lx - 1 * k)} ${f1(y + 28 * k)} l${f1(-6 * k)} ${f1(2 * k)} M${f1(lx - 1 * k)} ${f1(y + 28 * k)} l${f1(6 * k)} ${f1(2 * k)} M${f1(lx - 1 * k)} ${f1(y + 28 * k)} l${f1(1 * k)} ${f1(3 * k)}" stroke="#d8a030" stroke-width="${f1(2.2 * k)}" stroke-linecap="round" fill="none"/>`;
  [[-34, -30, -0.9], [-30, -36, -0.6], [-24, -38, -0.35], [-38, -22, -1.2]].forEach(([dx, dy, a], i) => { o += `<ellipse cx="${f1(x + dx * k)}" cy="${f1(y + dy * k)}" rx="${f1(5 * k)}" ry="${f1(16 * k)}" transform="rotate(${f1(a * 57)} ${f1(x + dx * k)} ${f1(y + dy * k)})" fill="${i % 2 ? dk : shade(c, -0.4)}"/>`; });
  o += `<path d="M${f1(x - 30 * k)} ${f1(y - 8 * k)} C${f1(x - 30 * k)} ${f1(y - 28 * k)} ${f1(x + 10 * k)} ${f1(y - 26 * k)} ${f1(x + 20 * k)} ${f1(y - 14 * k)} C${f1(x + 30 * k)} ${f1(y - 2 * k)} ${f1(x + 22 * k)} ${f1(y + 20 * k)} ${f1(x)} ${f1(y + 20 * k)} C${f1(x - 22 * k)} ${f1(y + 20 * k)} ${f1(x - 32 * k)} ${f1(y + 6 * k)} ${f1(x - 30 * k)} ${f1(y - 8 * k)} Z" fill="${c}"/>`;
  if (s.barred) for (let i = 0; i < 9; i++) o += `<path d="M${f1(x - 28 * k + i * 6 * k)} ${f1(y - 20 * k + (i % 3) * 2 * k)} q${f1(3 * k)} ${f1(18 * k)} ${f1(1 * k)} ${f1(38 * k)}" stroke="#2a2a30" stroke-width="${f1(2.6 * k)}" fill="none" opacity=".7"/>`;
  for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++) { const sx = x - 22 * k + i * 8 * k + row * 4 * k, sy = y + 2 * k + row * 6 * k; o += `<path d="M${f1(sx - 4 * k)} ${f1(sy)} q${f1(4 * k)} ${f1(5 * k)} ${f1(8 * k)} 0" stroke="${dk}" stroke-width="${f1(1.2 * k)}" fill="none" opacity=".7"/>`; }
  o += `<path d="M${f1(x - 18 * k)} ${f1(y - 6 * k)} q${f1(16 * k)} ${f1(-8 * k)} ${f1(26 * k)} ${f1(4 * k)} q${f1(-10 * k)} ${f1(14 * k)} ${f1(-26 * k)} ${f1(8 * k)} Z" fill="${dk}" opacity=".8"/>`;
  for (let i = 0; i < 3; i++) o += `<path d="M${f1(x - 14 * k + i * 6 * k)} ${f1(y - 2 * k)} l${f1(4 * k)} ${f1(9 * k)}" stroke="${shade(c, -0.45)}" stroke-width="${f1(1 * k)}" opacity=".6"/>`;
  o += `<path d="M${f1(x - 24 * k)} ${f1(y - 14 * k)} Q${f1(x - 4 * k)} ${f1(y - 26 * k)} ${f1(x + 12 * k)} ${f1(y - 18 * k)}" stroke="${lt}" stroke-width="${f1(2.4 * k)}" fill="none" opacity=".6" stroke-linecap="round"/>`;
  const hx = x + 22 * k, hy = y - 22 * k;
  o += `<path d="M${f1(x + 12 * k)} ${f1(y - 10 * k)} Q${f1(x + 14 * k)} ${f1(hy)} ${f1(hx - 2 * k)} ${f1(hy - 6 * k)} L${f1(hx + 8 * k)} ${f1(hy + 4 * k)} Q${f1(hx + 6 * k)} ${f1(y - 6 * k)} ${f1(x + 22 * k)} ${f1(y - 2 * k)} Z" fill="${c}"/>`;
  o += `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="${f1(9.5 * k)}" fill="${c}"/>`;
  o += `<path d="M${f1(hx - 8 * k)} ${f1(hy - 7 * k)} q${f1(1 * k)} ${f1(-9 * k)} ${f1(5 * k)} ${f1(-4 * k)} q${f1(2 * k)} ${f1(-8 * k)} ${f1(5 * k)} ${f1(-2 * k)} q${f1(3 * k)} ${f1(-7 * k)} ${f1(5 * k)} ${f1(0)} q${f1(3 * k)} ${f1(-4 * k)} ${f1(3 * k)} ${f1(3 * k)} Z" fill="#c8302a"/>`;
  o += `<path d="M${f1(hx + 8 * k)} ${f1(hy - 1 * k)} l${f1(9 * k)} ${f1(3 * k)} l${f1(-9 * k)} ${f1(3 * k)} Z" fill="#d8a030"/><path d="M${f1(hx + 7 * k)} ${f1(hy + 5 * k)} q${f1(3 * k)} ${f1(10 * k)} ${f1(-2 * k)} ${f1(10 * k)} q${f1(-3 * k)} ${f1(-4 * k)} ${f1(0)} ${f1(-10 * k)} Z" fill="#c8302a"/>`;
  o += `<circle cx="${f1(hx + 2 * k)}" cy="${f1(hy - 1 * k)}" r="${f1(2.3 * k)}" fill="#d8a030"/><circle cx="${f1(hx + 2.3 * k)}" cy="${f1(hy - 1 * k)}" r="${f1(1.4 * k)}" fill="#1a1008"/><circle cx="${f1(hx + 2.8 * k)}" cy="${f1(hy - 1.6 * k)}" r="${f1(0.5 * k)}" fill="#fff"/>`;
  return s.flip ? `<g transform="translate(${f1(2 * x)} 0) scale(-1 1)">${o}</g>` : o;
};
// Flames in a firebox: tongues of color over a bed of embers.
BR.flame = (s, r) => {
  const { x, y, w, h } = s; let o = `<rect x="${x}" y="${f1(y + h * 0.78)}" width="${w}" height="${f1(h * 0.22)}" rx="4" fill="#5a1a0a"/>`;
  for (let i = 0; i < Math.round(w / 6); i++) o += `<circle cx="${f1(x + r() * w)}" cy="${f1(y + h * (0.82 + r() * 0.14))}" r="${f1(2 + r() * 3)}" fill="${['#ff7a20', '#ffb030', '#c83a10'][Math.floor(r() * 3)]}" opacity="${f1(0.6 + r() * 0.4)}"/>`;
  const layers = [['#c8401a', 1, 0.95], ['#f07a20', 0.8, 0.95], ['#ffb43a', 0.6, 0.95], ['#ffe9a0', 0.35, 0.9]];
  layers.forEach(([col, sc, op]) => {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const bx = x + w * (0.12 + 0.76 * (i + 0.5) / n) + (r() - 0.5) * 6, bw = (w / n) * (0.9 + r() * 0.6) * (0.6 + sc * 0.5), th = h * (0.45 + r() * 0.4) * sc, base = y + h * 0.85;
      const lean = (r() - 0.5) * bw * 0.8;
      o += `<path d="M${f1(bx - bw / 2)} ${f1(base)} C${f1(bx - bw / 2)} ${f1(base - th * 0.5)} ${f1(bx + lean - bw * 0.15)} ${f1(base - th * 0.7)} ${f1(bx + lean)} ${f1(base - th)} C${f1(bx + lean + bw * 0.1)} ${f1(base - th * 0.6)} ${f1(bx + bw / 2)} ${f1(base - th * 0.45)} ${f1(bx + bw / 2)} ${f1(base)} Z" fill="${col}" opacity="${op}"/>`;
    }
  });
  return o;
};
BR.herbs = (s, r) => {
  const { x, y, w } = s; const n = s.n || 5; let o = `<path d="M${x} ${y} q${f1(w / 2)} 14 ${w} 0" stroke="#8a6a48" stroke-width="2.5" fill="none"/>`;
  const cols = [['#6a8a4a', '#8aa860'], ['#7a8a6a', '#a8b090'], ['#5a7a3a', '#7a9a50'], ['#8a7a9a', '#a898b8'], ['#a8983a', '#c8b860']];
  for (let i = 0; i < n; i++) {
    const bx = x + w * (i + 0.5) / n, by = y + 6 + Math.sin((i + 0.5) / n * Math.PI) * 6; const [a, b] = cols[i % cols.length]; const L = 40 + r() * 26;
    o += `<line x1="${f1(bx)}" y1="${f1(by - 6)}" x2="${f1(bx)}" y2="${f1(by + 6)}" stroke="#8a6a48" stroke-width="1.5"/><rect x="${f1(bx - 5)}" y="${f1(by + 4)}" width="10" height="7" fill="#c8a060"/>`;
    for (let j = 0; j < 9; j++) { const a2 = (r() - 0.5) * 0.7; o += `<path d="M${f1(bx)} ${f1(by + 10)} q${f1(Math.sin(a2) * L * 0.5)} ${f1(L * 0.5)} ${f1(Math.sin(a2) * L)} ${f1(L * (0.8 + r() * 0.2))}" stroke="${r() < 0.5 ? a : b}" stroke-width="${f1(2 + r() * 2)}" fill="none" stroke-linecap="round"/>`; }
    if (i % cols.length === 3) for (let j = 0; j < 8; j++) o += `<circle cx="${f1(bx + (r() - 0.5) * 18)}" cy="${f1(by + L * (0.7 + r() * 0.3))}" r="2" fill="#b89ad8"/>`;
  }
  return o;
};
BR.ristra = (s, r) => {
  const { x, y } = s; const L = s.len || 160; let o = `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + L}" stroke="#a88a5a" stroke-width="2"/>`;
  for (let i = 0; i < L / 9; i++) { const cy = y + 8 + i * 9; for (const side of [-1, 1]) { const a = side * (20 + r() * 30); o += `<path d="M${x} ${f1(cy)} q${f1(side * 6)} 4 ${f1(side * 4 + Math.sin(a / 57) * 10)} ${f1(20 + r() * 6)}" stroke="${jitterColor('#a8281a', r, 0.12)}" stroke-width="${f1(5 + r() * 2)}" stroke-linecap="round" fill="none"/>`; } }
  o += `<path d="M${x - 4} ${y + 2} q4 -8 8 0" stroke="#6a8a3a" stroke-width="3" fill="none"/>`;
  return o;
};
BR.pots = (s, r) => {
  const { x, y } = s; const n = s.n || 3; let o = `<rect x="${x - 10}" y="${y - 4}" width="${n * 58 + 20}" height="6" rx="3" fill="#4a4a4e"/>`;
  for (let i = 0; i < n; i++) {
    const px = x + i * 58 + 26, R = 18 + (i % 2) * 6, py = y + 30 + R;
    o += `<path d="M${px} ${y} v${f1(py - y - R - 8)}" stroke="#4a4a4e" stroke-width="2"/><path d="M${px - 4} ${f1(py - R - 10)} q4 -6 8 0" stroke="#4a4a4e" stroke-width="2" fill="none"/>`;
    o += `<ellipse cx="${px}" cy="${f1(py)}" rx="${R}" ry="${f1(R * 0.9)}" fill="#b8683a"/><ellipse cx="${f1(px - R * 0.35)}" cy="${f1(py - R * 0.3)}" rx="${f1(R * 0.3)}" ry="${f1(R * 0.45)}" fill="#f0b080" opacity=".6"/><path d="M${f1(px + R * 0.2)} ${f1(py + R * 0.75)} q${f1(R * 0.5)} ${f1(-R * 0.3)} ${f1(R * 0.7)} ${f1(-R)}" stroke="#7a3a1a" stroke-width="3" fill="none" opacity=".5"/>`;
    o += `<rect x="${f1(px - 3)}" y="${f1(py - R - 10)}" width="6" height="12" rx="2" fill="#8a4a2a"/>`;
  }
  return o;
};
BR.tools = (s, r) => {
  const { x, y } = s; const k = s.s || 1; let o = '';
  // pitchfork and rake leaning on the wall, a coil of rope on a peg
  o += `<line x1="${x}" y1="${y}" x2="${f1(x + 26 * k)}" y2="${f1(y + 250 * k)}" stroke="#a88050" stroke-width="${f1(7 * k)}" stroke-linecap="round"/><line x1="${f1(x + 1)}" y1="${f1(y + 4)}" x2="${f1(x + 24 * k)}" y2="${f1(y + 240 * k)}" stroke="#d8b080" stroke-width="${f1(1.5 * k)}" opacity=".5"/>`;
  o += `<path d="M${f1(x - 16 * k)} ${f1(y - 50 * k)} v${f1(34 * k)} q0 ${f1(16 * k)} ${f1(16 * k)} ${f1(16 * k)} q${f1(16 * k)} 0 ${f1(16 * k)} ${f1(-16 * k)} v${f1(-34 * k)} M${f1(x)} ${f1(y - 54 * k)} v${f1(54 * k)}" stroke="#6a6a70" stroke-width="${f1(3.5 * k)}" fill="none" stroke-linecap="round"/>`;
  const rx = x + 50 * k;
  o += `<line x1="${f1(rx)}" y1="${f1(y - 40 * k)}" x2="${f1(rx + 20 * k)}" y2="${f1(y + 250 * k)}" stroke="#9a7048" stroke-width="${f1(6 * k)}" stroke-linecap="round"/><rect x="${f1(rx - 26 * k)}" y="${f1(y - 48 * k)}" width="${f1(52 * k)}" height="${f1(7 * k)}" rx="2" fill="#6a6a70"/>`;
  for (let i = 0; i < 8; i++) o += `<line x1="${f1(rx - 23 * k + i * 6.6 * k)}" y1="${f1(y - 42 * k)}" x2="${f1(rx - 23 * k + i * 6.6 * k)}" y2="${f1(y - 30 * k)}" stroke="#6a6a70" stroke-width="${f1(2 * k)}"/>`;
  const cx = x + 120 * k, cy = y + 10 * k;
  o += `<circle cx="${f1(cx)}" cy="${f1(cy - 30 * k)}" r="${f1(4 * k)}" fill="#5a3a22"/>`;
  for (let i = 0; i < 6; i++) o += `<ellipse cx="${f1(cx)}" cy="${f1(cy + i * 1.5 * k)}" rx="${f1((26 - i * 1.6) * k)}" ry="${f1((30 - i * 1.8) * k)}" fill="none" stroke="${i % 2 ? '#c8a870' : '#a88a58'}" stroke-width="${f1(4 * k)}"/>`;
  o += `<path d="M${f1(cx + 10 * k)} ${f1(cy + 28 * k)} q${f1(6 * k)} ${f1(20 * k)} ${f1(-4 * k)} ${f1(36 * k)}" stroke="#b89a68" stroke-width="${f1(4 * k)}" fill="none"/>`;
  return o;
};
BR.cobweb = (s) => {
  const { x, y } = s; const R = s.r || 70; const dir = s.dir || 1; let o = '';
  const spokes = [0, 0.3, 0.6, 0.9, 1.2, 1.5].map((a) => [Math.cos(a) * dir, Math.sin(a)]);
  spokes.forEach(([dx, dy]) => { o += `<line x1="${x}" y1="${y}" x2="${f1(x + dx * R)}" y2="${f1(y + dy * R)}" stroke="#f4f0e8" stroke-width="1" opacity=".45"/>`; });
  for (let ring = 1; ring <= 4; ring++) { const rr = R * ring / 4.4; let d = ''; spokes.forEach(([dx, dy], i) => { d += `${i ? 'Q' + f1(x + (dx + spokes[i - 1][0]) / 2 * rr * 0.86) + ' ' + f1(y + (dy + spokes[i - 1][1]) / 2 * rr * 0.86) + ' ' : 'M'}${f1(x + dx * rr)} ${f1(y + dy * rr)} `; }); o += `<path d="${d}" stroke="#f4f0e8" stroke-width=".9" fill="none" opacity=".4"/>`; }
  return o;
};
BR.straw = (s, r) => { const [x, y, w, h] = s.area; let o = ''; for (let i = 0; i < (s.n || 200); i++) { const hx = x + r() * w, hy = y + r() * h, a = (r() - 0.5) * 2.4, L = 8 + r() * 16; o += `<line x1="${f1(hx)}" y1="${f1(hy)}" x2="${f1(hx + Math.cos(a) * L)}" y2="${f1(hy + Math.sin(a) * L * 0.4)}" stroke="${r() < 0.5 ? '#c8a858' : '#e8d088'}" stroke-width="1.4" opacity="${f1(0.45 + r() * 0.4)}" stroke-linecap="round"/>`; } return o; };
BR.sunflowers = (s, r) => {
  const { x, y } = s; const n = s.n || 3; const p = ph(); let o = '';
  for (let i = 0; i < n; i++) {
    const fx = x + i * 16 + (r() - 0.5) * 6, H = 70 + r() * 50, top = y - H;
    o += `<path d="M${f1(fx)} ${y} q${f1((r() - 0.5) * 10)} ${f1(-H / 2)} 0 ${f1(-H)}" stroke="#5a7a3a" stroke-width="3" fill="none"/>`;
    for (let l = 0; l < 3; l++) { const ly = y - H * (0.25 + l * 0.22), side = l % 2 ? 1 : -1; o += `<path d="M${f1(fx)} ${f1(ly)} q${f1(side * 12)} -10 ${f1(side * 20)} 0 q${f1(-side * 10)} 8 ${f1(-side * 20)} 0 Z" fill="#6a8a3a"/>`; }
    if (p >= 1 && p <= 3) { for (let q = 0; q < 12; q++) { const a = q / 12 * Math.PI * 2; o += `<ellipse cx="${f1(fx + Math.cos(a) * 10)}" cy="${f1(top + Math.sin(a) * 10)}" rx="6" ry="2.6" transform="rotate(${f1(a * 57)} ${f1(fx + Math.cos(a) * 10)} ${f1(top + Math.sin(a) * 10)})" fill="${q % 2 ? '#f0c030' : '#e8a820'}"/>`; } o += `<circle cx="${f1(fx)}" cy="${f1(top)}" r="7" fill="#5a3a1a"/>`; }
    else if (p >= 4) o += `<circle cx="${f1(fx)}" cy="${f1(top + 4)}" r="7" fill="#4a3018"/>`;
  }
  return o;
};
// A person, front-facing. x is the middle, y is where the feet are; s scales (1 = about 300 tall).
BR.person = (s, r) => {
  const k = s.s || 1, x = s.x, y = s.y; const skin = s.skin || '#e0b090', coat = s.coat || '#6a5a48', pants = s.pants || '#4a4038', hair = s.hair || '#5a3a22';
  const H = 300 * k, hy = y - H + 30 * k, hr = 25 * k, sy = hy + 30 * k, wy = y - 130 * k;
  // a little life: the weight on one leg, the shoulders swayed over it, the head tipped
  const wt = r() < 0.5 ? -1 : 1, sway = wt * (1.5 + r() * 2.5) * k, tilt = (r() - 0.5) * 10, elb = [r(), r()];
  const fx = s.flip ? -1 : 1, away = (x < PEN_LIGHTX ? -1 : 1) * fx; // the side turned from the light, in drawing space
  const gid = 'psh' + (away > 0 ? 'R' : 'L');
  let o = `<defs><linearGradient id="${gid}" x1="${away > 0 ? 0 : 1}" y1="0" x2="${away > 0 ? 1 : 0}" y2=".35"><stop offset="0" stop-color="#fff0d0" stop-opacity=".16"/><stop offset=".45" stop-color="#fff0d0" stop-opacity="0"/><stop offset=".6" stop-color="${PEN_FORM}" stop-opacity="0"/><stop offset="1" stop-color="${PEN_FORM}" stop-opacity=".34"/></linearGradient></defs>`;
  o += `<ellipse cx="${f1(x - away * 8 * k)}" cy="${f1(y + 3 * k)}" rx="${f1(50 * k)}" ry="${f1(9 * k)}" fill="${PEN_CAST}" opacity=".25"/>`;
  if (s.prop === 'bow') o += `<path d="M${f1(x + 34 * k)} ${f1(sy - 20 * k)} Q${f1(x - 30 * k)} ${f1(wy - 40 * k)} ${f1(x + 30 * k)} ${f1(wy + 50 * k)}" stroke="#7a5030" stroke-width="${f1(5 * k)}" fill="none"/><line x1="${f1(x + 34 * k)}" y1="${f1(sy - 20 * k)}" x2="${f1(x + 30 * k)}" y2="${f1(wy + 50 * k)}" stroke="#e8e0d0" stroke-width="${f1(1.2 * k)}"/>`;
  if (s.hairStyle === 'long' || s.hairStyle === 'wild') o += `<path d="M${f1(x - hr * 1.1)} ${f1(hy)} Q${f1(x - hr * 1.5)} ${f1(sy + 40 * k)} ${f1(x - hr * 0.9)} ${f1(sy + 70 * k)} L${f1(x + hr * 0.9)} ${f1(sy + 70 * k)} Q${f1(x + hr * 1.5)} ${f1(sy + 40 * k)} ${f1(x + hr * 1.1)} ${f1(hy)} Z" fill="${hair}"/>`;
  // legs: the standing leg straight, the other eased out with a soft knee
  const ky = (wy + y) / 2;
  for (const side of [-1, 1]) {
    const free = side !== wt, out = free ? side * 5 * k : 0, bend = free ? side * 3 * k : 0;
    o += `<path d="M${f1(x + side * 3 * k)} ${f1(wy)} L${f1(x + side * 23 * k)} ${f1(wy)} L${f1(x + side * 20 * k + bend)} ${f1(ky)} L${f1(x + side * 19 * k + out)} ${f1(y - 8 * k)} L${f1(x + side * 7 * k + out)} ${f1(y - 8 * k)} L${f1(x + side * 7.5 * k + bend)} ${f1(ky)} Z" fill="${side === away ? shade(pants, -0.12) : pants}"/>`;
    o += s.barefoot ? `<ellipse cx="${f1(x + side * 14 * k + out)}" cy="${f1(y - 4 * k)}" rx="${f1(11 * k)}" ry="${f1(5 * k)}" fill="${skin}"/>` : `<path d="M${f1(x + side * 5 * k + out)} ${f1(y - 14 * k)} h${f1(side * 17 * k)} q${f1(side * 7 * k)} ${f1(9 * k)} ${f1(side * 3 * k)} ${f1(14 * k)} h${f1(-side * 22 * k)} Z" fill="#3a2a1c"/>`;
  }
  // body: rounded shoulders, a waist, the hem flaring a little
  const tx = x + sway;
  const torso = `M${f1(tx - 29 * k)} ${f1(sy + 8 * k)} Q${f1(tx)} ${f1(sy - 5 * k)} ${f1(tx + 29 * k)} ${f1(sy + 8 * k)} Q${f1(tx + 33 * k)} ${f1((sy + wy) / 2)} ${f1(x + 27 * k + sway * 0.4)} ${f1(wy - 8 * k)} L${f1(x + 34 * k)} ${f1(wy + 14 * k)} L${f1(x - 34 * k)} ${f1(wy + 14 * k)} L${f1(x - 27 * k + sway * 0.4)} ${f1(wy - 8 * k)} Q${f1(tx - 33 * k)} ${f1((sy + wy) / 2)} ${f1(tx - 29 * k)} ${f1(sy + 8 * k)} Z`;
  o += `<path d="${torso}" fill="${coat}" stroke="${shade(coat, -0.35)}" stroke-width="${f1(1.5 * k)}"/>`;
  if (s.plaid) for (let i = 1; i < 5; i++) o += `<line x1="${f1(x - 30 * k)}" y1="${f1(sy + i * 22 * k)}" x2="${f1(x + 30 * k)}" y2="${f1(sy + i * 22 * k)}" stroke="${s.plaid}" stroke-width="${f1(3 * k)}" opacity=".6"/><line x1="${f1(x - 24 * k + i * 10 * k)}" y1="${f1(sy + 4 * k)}" x2="${f1(x - 24 * k + i * 10 * k)}" y2="${f1(wy + 12 * k)}" stroke="${s.plaid}" stroke-width="${f1(2 * k)}" opacity=".45"/>`;
  if (s.apron) o += `<path d="M${f1(tx - 18 * k)} ${f1(sy + 24 * k)} h${f1(36 * k)} l${f1(8 * k - sway)} ${f1(wy - sy + 40 * k)} h${f1(-52 * k)} Z" fill="${s.apron}" opacity=".95"/><path d="M${f1(tx - 18 * k)} ${f1(sy + 24 * k)} q${f1(18 * k)} ${f1(-26 * k)} ${f1(36 * k)} 0" stroke="${s.apron}" stroke-width="${f1(3 * k)}" fill="none"/>`;
  if (s.vest) o += `<path d="M${f1(tx - 29 * k)} ${f1(sy + 8 * k)} L${f1(tx - 8 * k)} ${f1(sy + 10 * k)} L${f1(x - 12 * k)} ${f1(wy + 12 * k)} L${f1(x - 34 * k)} ${f1(wy + 12 * k)} Z M${f1(tx + 29 * k)} ${f1(sy + 8 * k)} L${f1(tx + 8 * k)} ${f1(sy + 10 * k)} L${f1(x + 12 * k)} ${f1(wy + 12 * k)} L${f1(x + 34 * k)} ${f1(wy + 12 * k)} Z" fill="${s.vest}"/><path d="M${f1(x - 34 * k)} ${f1(wy + 12 * k)} h${f1(22 * k)} M${f1(x + 12 * k)} ${f1(wy + 12 * k)} h${f1(22 * k)}" stroke="#d8c8a8" stroke-width="${f1(5 * k)}" stroke-dasharray="${f1(3 * k)} ${f1(2 * k)}"/>`;
  o += `<path d="${torso}" fill="url(#${gid})"/>`;
  // arms: an elbow in each, hands where they always were (props hang from them)
  for (const side of [-1, 1]) {
    const e = elb[side < 0 ? 0 : 1], ex = x + side * (40 + e * 9) * k + sway * 0.5, ey = sy + (52 + e * 14) * k;
    const arm = `M${f1(tx + side * 27 * k)} ${f1(sy + 10 * k)} Q${f1(ex)} ${f1(ey)} ${f1(x + side * 40 * k)} ${f1(wy)}`;
    o += `<path d="${arm}" stroke="${inkOf(coat)}" stroke-opacity=".6" stroke-width="${f1(15 * k + 2.4)}" fill="none" stroke-linecap="round"/><path d="${arm}" stroke="${side === away ? shade(coat, -0.14) : coat}" stroke-width="${f1(15 * k)}" fill="none" stroke-linecap="round"/>`;
    o += `<path d="M${f1(x + side * 33.5 * k)} ${f1(wy - 3 * k)} l${f1(13 * k)} ${f1(1.5 * k)}" stroke="${shade(coat, -0.3)}" stroke-width="${f1(2.2 * k)}" stroke-linecap="round" opacity=".7"/>`;
    o += `<ellipse cx="${f1(x + side * 40 * k)}" cy="${f1(wy + 8.5 * k)}" rx="${f1(6.8 * k)}" ry="${f1(8.6 * k)}" fill="${skin}" transform="rotate(${f1(side * -8)} ${f1(x + side * 40 * k)} ${f1(wy + 8.5 * k)})"/>`;
  }
  if (s.prop === 'knife') o += `<path d="M${f1(x + 40 * k)} ${f1(wy + 4 * k)} l${f1(4 * k)} ${f1(40 * k)} l${f1(5 * k)} ${f1(-2 * k)} Z" fill="#c8ccd0"/><rect x="${f1(x + 36 * k)}" y="${f1(wy - 8 * k)}" width="${f1(8 * k)}" height="${f1(14 * k)}" fill="#3a2a1a"/><line x1="${f1(x - 40 * k)}" y1="${f1(wy + 2 * k)}" x2="${f1(x - 44 * k)}" y2="${f1(wy + 50 * k)}" stroke="#8a8a90" stroke-width="${f1(4 * k)}"/>`;
  if (s.prop === 'bucket') o += `<path d="M${f1(x + 26 * k)} ${f1(wy + 20 * k)} h${f1(30 * k)} l${f1(-4 * k)} ${f1(34 * k)} h${f1(-22 * k)} Z" fill="#a8acb0"/><path d="M${f1(x + 26 * k)} ${f1(wy + 20 * k)} q${f1(15 * k)} ${f1(-22 * k)} ${f1(30 * k)} 0" stroke="#6a6a70" stroke-width="${f1(2 * k)}" fill="none"/><ellipse cx="${f1(x + 41 * k)}" cy="${f1(wy + 21 * k)}" rx="${f1(14 * k)}" ry="${f1(3 * k)}" fill="#f4f0e4"/>`;
  if (s.prop === 'herbs') o += `<path d="M${f1(x - 40 * k)} ${f1(wy + 4 * k)} l${f1(-8 * k)} ${f1(-36 * k)} M${f1(x - 40 * k)} ${f1(wy + 4 * k)} l${f1(2 * k)} ${f1(-40 * k)} M${f1(x - 40 * k)} ${f1(wy + 4 * k)} l${f1(10 * k)} ${f1(-34 * k)}" stroke="#6a8a4a" stroke-width="${f1(4 * k)}" stroke-linecap="round"/><circle cx="${f1(x - 38 * k)}" cy="${f1(wy - 34 * k)}" r="${f1(4 * k)}" fill="#b89ad8"/>`;
  // neck, then the head, tipped a little on it
  const nx = tx * 0.6 + x * 0.4;
  o += `<path d="M${f1(nx - 7 * k)} ${f1(hy + hr - 4 * k)} h${f1(14 * k)} l${f1(1 * k)} ${f1(12 * k)} h${f1(-16 * k)} Z" fill="${shade(skin, -0.12)}"/>`;
  const hx = nx; let hd = '';
  for (const side of [-1, 1]) hd += `<ellipse cx="${f1(hx + side * hr * 0.88)}" cy="${f1(hy + 2 * k)}" rx="${f1(4.2 * k)}" ry="${f1(6.4 * k)}" fill="${shade(skin, -0.06)}"/>`;
  hd += `<path d="M${f1(hx - hr * 0.9)} ${f1(hy - hr * 0.1)} Q${f1(hx - hr * 0.92)} ${f1(hy - hr)} ${f1(hx)} ${f1(hy - hr)} Q${f1(hx + hr * 0.92)} ${f1(hy - hr)} ${f1(hx + hr * 0.9)} ${f1(hy - hr * 0.1)} Q${f1(hx + hr * 0.86)} ${f1(hy + hr * 0.78)} ${f1(hx)} ${f1(hy + hr * 1.02)} Q${f1(hx - hr * 0.86)} ${f1(hy + hr * 0.78)} ${f1(hx - hr * 0.9)} ${f1(hy - hr * 0.1)} Z" fill="${skin}"/>`;
  if (s.beard) hd += `<path d="M${f1(hx - hr * 0.85)} ${f1(hy)} Q${f1(hx - hr * 0.8)} ${f1(hy + hr * 1.5)} ${f1(hx)} ${f1(hy + hr * 1.55)} Q${f1(hx + hr * 0.8)} ${f1(hy + hr * 1.5)} ${f1(hx + hr * 0.85)} ${f1(hy)} Q${f1(hx)} ${f1(hy + hr * 0.6)} ${f1(hx - hr * 0.85)} ${f1(hy)} Z" fill="${s.beard}"/>`;
  hd += `<ellipse cx="${f1(hx - hr * 0.34)}" cy="${f1(hy - hr * 0.04)}" rx="${f1(2.4 * k)}" ry="${f1(3 * k)}" fill="#2a1a10"/><ellipse cx="${f1(hx + hr * 0.34)}" cy="${f1(hy - hr * 0.04)}" rx="${f1(2.4 * k)}" ry="${f1(3 * k)}" fill="#2a1a10"/>`;
  hd += `<path d="M${f1(hx - hr * 0.5)} ${f1(hy - hr * 0.3)} q${f1(hr * 0.16)} ${f1(-hr * 0.1)} ${f1(hr * 0.32)} ${f1(-hr * 0.02)} M${f1(hx + hr * 0.18)} ${f1(hy - hr * 0.32)} q${f1(hr * 0.16)} ${f1(-hr * 0.08)} ${f1(hr * 0.32)} ${f1(hr * 0.02)}" stroke="${shade(hair, -0.1)}" stroke-width="${f1(1.8 * k)}" fill="none" stroke-linecap="round" opacity=".8"/>`;
  hd += `<path d="M${f1(hx + away * -1 * k)} ${f1(hy + hr * 0.02)} q${f1(-away * 3 * k)} ${f1(hr * 0.28)} ${f1(away * 1.5 * k)} ${f1(hr * 0.34)}" stroke="${shade(skin, -0.32)}" stroke-width="${f1(1.5 * k)}" fill="none" stroke-linecap="round"/>`;
  hd += `<path d="M${f1(hx - hr * 0.28)} ${f1(hy + hr * 0.5)} q${f1(hr * 0.28)} ${f1(hr * 0.18)} ${f1(hr * 0.56)} ${f1(-hr * 0.02)}" stroke="#7a3a2a" stroke-width="${f1(1.8 * k)}" fill="none" stroke-linecap="round"/><circle cx="${f1(hx - hr * 0.55)}" cy="${f1(hy + hr * 0.3)}" r="${f1(4 * k)}" fill="#e88a7a" opacity=".3"/><circle cx="${f1(hx + hr * 0.55)}" cy="${f1(hy + hr * 0.3)}" r="${f1(4 * k)}" fill="#e88a7a" opacity=".3"/>`;
  hd += `<ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(hr * 0.9)}" ry="${f1(hr)}" fill="url(#${gid})"/>`;
  const st = s.hairStyle || 'short';
  if (st === 'short' || st === 'long') hd += `<path d="M${f1(hx - hr * 0.96)} ${f1(hy + hr * 0.05)} Q${f1(hx - hr * 1.02)} ${f1(hy - hr * 1.22)} ${f1(hx + hr * 0.1)} ${f1(hy - hr * 1.08)} Q${f1(hx + hr * 1.02)} ${f1(hy - hr * 1.16)} ${f1(hx + hr * 0.96)} ${f1(hy + hr * 0.05)} Q${f1(hx + hr * 0.62)} ${f1(hy - hr * 0.62)} ${f1(hx + hr * 0.1)} ${f1(hy - hr * 0.6)} Q${f1(hx - hr * 0.3)} ${f1(hy - hr * 0.52)} ${f1(hx - hr * 0.6)} ${f1(hy - hr * 0.34)} Q${f1(hx - hr * 0.8)} ${f1(hy - hr * 0.2)} ${f1(hx - hr * 0.96)} ${f1(hy + hr * 0.05)} Z" fill="${hair}"/><path d="M${f1(hx - hr * 0.5)} ${f1(hy - hr * 0.9)} q${f1(hr * 0.4)} ${f1(-hr * 0.15)} ${f1(hr * 0.8)} ${f1(hr * 0.05)}" stroke="${shade(hair, 0.25)}" stroke-width="${f1(2 * k)}" fill="none" opacity=".5" stroke-linecap="round"/>`;
  if (st === 'wild') { for (let i = 0; i < 14; i++) { const a = Math.PI + (i / 13) * Math.PI; hd += `<path d="M${f1(hx + Math.cos(a) * hr * 0.6)} ${f1(hy + Math.sin(a) * hr * 0.6)} q${f1(Math.cos(a) * hr * 0.5 + (r() - 0.5) * 8 * k)} ${f1(Math.sin(a) * hr * 0.4)} ${f1(Math.cos(a) * hr * 0.9)} ${f1(Math.sin(a) * hr * 0.9 + (r() - 0.3) * 10 * k)}" stroke="${hair}" stroke-width="${f1(7 * k)}" stroke-linecap="round" fill="none"/>`; } hd += `<circle cx="${f1(hx + hr * 0.7)}" cy="${f1(hy - hr * 0.9)}" r="${f1(4 * k)}" fill="#c8a040"/><path d="M${f1(hx + hr * 0.8)} ${f1(hy - hr * 0.8)} l${f1(10 * k)} ${f1(-18 * k)}" stroke="#8a6a8a" stroke-width="${f1(2.5 * k)}"/>`; }
  if (s.hat === 'cap') hd += `<path d="M${f1(hx - hr * 0.95)} ${f1(hy - hr * 0.2)} Q${f1(hx)} ${f1(hy - hr * 1.5)} ${f1(hx + hr * 0.95)} ${f1(hy - hr * 0.2)} Z" fill="${s.hatColor || '#3a5a3a'}"/><path d="M${f1(hx - hr * 0.2)} ${f1(hy - hr * 0.25)} q${f1(hr * 0.8)} ${f1(-hr * 0.1)} ${f1(hr * 1.3)} ${f1(hr * 0.15)}" stroke="${s.hatColor || '#3a5a3a'}" stroke-width="${f1(6 * k)}" fill="none" stroke-linecap="round"/>`;
  if (s.hat === 'brim') hd += `<ellipse cx="${f1(hx)}" cy="${f1(hy - hr * 0.55)}" rx="${f1(hr * 1.9)}" ry="${f1(hr * 0.3)}" fill="${s.hatColor || '#a88a58'}"/><path d="M${f1(hx - hr * 0.8)} ${f1(hy - hr * 0.55)} Q${f1(hx)} ${f1(hy - hr * 1.7)} ${f1(hx + hr * 0.8)} ${f1(hy - hr * 0.55)} Z" fill="${s.hatColor || '#a88a58'}"/><rect x="${f1(hx - hr * 0.8)}" y="${f1(hy - hr * 0.8)}" width="${f1(hr * 1.6)}" height="${f1(hr * 0.18)}" fill="${shade(s.hatColor || '#a88a58', -0.4)}"/>`;
  o += `<g transform="rotate(${f1(tilt)} ${f1(hx)} ${f1(hy + hr)})">${hd}</g>`;
  return s.flip ? `<g transform="translate(${f1(2 * x)} 0) scale(-1 1)">${o}</g>` : o;
};
// A river: a band of water along a centerline [[x,y],...] of width w, with muddy banks, stones and glints.
function smoothPath(pts) { let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += ` Q${x0 + (x1 - x0) / 2} ${y0} ${(x0 + x1) / 2} ${(y0 + y1) / 2} T${x1} ${y1}`; } return d; }
BR.river = (s, r) => {
  const pts = s.pts, w = s.w || 120, p = ph(); const up = pts.map(([x, y]) => [x, y - w / 2]), dn = pts.map(([x, y]) => [x, y + w / 2]);
  const sk = SEASON.sky[p];
  const band = (a, b) => `${smoothPath(a)} L${b[b.length - 1][0]} ${b[b.length - 1][1]} ${smoothPath(b.slice().reverse()).replace(/^M/, 'L')} Z`;
  let o = `<defs><linearGradient id="rvr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(sk[1], '#7aa0b0', 0.5)}"/><stop offset=".5" stop-color="#5a8298"/><stop offset="1" stop-color="#3e6276"/></linearGradient></defs>`;
  o += `<path d="${band(up.map(([x, y]) => [x, y - 14]), dn.map(([x, y]) => [x, y + 16]))}" fill="#7a6648"/>`;
  o += `<path d="${band(up, dn)}" fill="url(#rvr)"/>`;
  o += `<path d="${band(up.map(([x, y]) => [x, y + 2]), up.map(([x, y]) => [x, y + w * 0.22]))}" fill="${sk[1]}" opacity=".35"/>`;
  for (let i = 0; i < 40; i++) { const t = r() * (pts.length - 1), j = Math.floor(t), f = t - j; const [ax, ay] = pts[j], [bx, by] = pts[Math.min(j + 1, pts.length - 1)]; const x = ax + (bx - ax) * f, y = ay + (by - ay) * f + (r() - 0.5) * w * 0.8; o += `<path d="M${f1(x - 14)} ${f1(y)} q14 -3 28 0" stroke="#e8f4f8" stroke-width="${f1(1 + r() * 1.5)}" fill="none" opacity="${f1(0.25 + r() * 0.45)}"/>`; }
  o += BR.stones({ area: [pts[0][0], pts[0][1] + w / 2 - 6, pts[pts.length - 1][0] - pts[0][0], 22], n: 40, size: 9, color: '#8a8478' }, r);
  o += BR.stones({ area: [pts[0][0], pts[0][1] - w / 2 - 14, pts[pts.length - 1][0] - pts[0][0], 16], n: 30, size: 7, color: '#9a9488' }, r);
  return o;
};
BR.willow = (s, r) => {
  const { x, y } = s; const w = s.w || 220, p = ph(); let o = `<ellipse cx="${x}" cy="${y + 4}" rx="${f1(w * 0.55)}" ry="12" fill="#1e1208" opacity=".2"/>`;
  const leaf = p === 5 ? '#b8a878' : p >= 4 ? '#c8b050' : ['#8aa858', '#7a9a4a', '#7a9a4a', '#8a9a48'][p];
  for (let i = 0; i < 46; i++) { const bx = x + (r() - 0.5) * w * 0.6, top = y - 120 - r() * 90, lean = (r() - 0.5) * w * 0.9; o += `<path d="M${f1(bx)} ${y} Q${f1(bx + lean * 0.3)} ${f1(top)} ${f1(bx + lean)} ${f1(top + 40 + r() * 60)}" stroke="${i % 3 ? '#8a5a3a' : '#a8683a'}" stroke-width="${f1(1.5 + r() * 2)}" fill="none"/>`;
    for (let q = 0; q < 6; q++) { const t = 0.3 + q * 0.12; const lx = bx + lean * t * t + lean * 0.3 * (1 - t) * t * 2, ly = y + (top - y) * (2 * t * (1 - t)) + (top + 70 - y) * t * t; if (p < 5) o += `<path d="M${f1(lx)} ${f1(ly)} q${f1(4 + r() * 4)} ${f1(6 + r() * 6)} ${f1(2)} ${f1(14 + r() * 8)}" stroke="${jitterColor(leaf, r, 0.12)}" stroke-width="3" fill="none" stroke-linecap="round"/>`; } }
  return o;
};
BR.nettle = (s, r) => {
  const { x, y } = s; const w = s.w || 160; let o = '';
  for (let i = 0; i < 22; i++) { const sx = x + (r() - 0.5) * w, H = 60 + r() * 70; o += `<line x1="${f1(sx)}" y1="${y}" x2="${f1(sx + (r() - 0.5) * 8)}" y2="${f1(y - H)}" stroke="#4a6a2a" stroke-width="2.2"/>`;
    for (let l = 0; l < 4; l++) { const ly = y - H * (0.3 + l * 0.18), side = l % 2 ? 1 : -1, L = 12 - l * 1.5; o += `<path d="M${f1(sx)} ${f1(ly)} l${f1(side * L)} ${f1(-L * 0.4)} l${f1(-side * 2)} ${f1(L * 0.35)} l${f1(side * 2)} ${f1(L * 0.3)} Z" fill="${jitterColor('#5a8a3a', r, 0.1)}"/>`; }
    if (ph() >= 2) o += `<path d="M${f1(sx)} ${f1(y - H * 0.6)} q6 4 4 12" stroke="#a8b878" stroke-width="2" fill="none"/>`; }
  return o;
};
BR.heron = (s) => {
  const { x, y } = s; const k = s.s || 1; const c = '#8a96a4', dk = '#5a6470';
  return `<ellipse cx="${x}" cy="${y + 2}" rx="${f1(26 * k)}" ry="${f1(4 * k)}" fill="#e8f4f8" opacity=".35"/>
  <line x1="${f1(x - 4 * k)}" y1="${y}" x2="${f1(x - 2 * k)}" y2="${f1(y - 62 * k)}" stroke="#4a4a40" stroke-width="${f1(2.4 * k)}"/><line x1="${f1(x + 6 * k)}" y1="${y}" x2="${f1(x + 4 * k)}" y2="${f1(y - 62 * k)}" stroke="#4a4a40" stroke-width="${f1(2.4 * k)}"/>
  <path d="M${f1(x - 26 * k)} ${f1(y - 80 * k)} Q${f1(x - 6 * k)} ${f1(y - 112 * k)} ${f1(x + 22 * k)} ${f1(y - 96 * k)} Q${f1(x + 18 * k)} ${f1(y - 66 * k)} ${f1(x - 4 * k)} ${f1(y - 60 * k)} Q${f1(x - 30 * k)} ${f1(y - 62 * k)} ${f1(x - 26 * k)} ${f1(y - 80 * k)} Z" fill="${c}"/>
  <path d="M${f1(x - 30 * k)} ${f1(y - 74 * k)} l${f1(-14 * k)} ${f1(10 * k)}" stroke="${dk}" stroke-width="${f1(3 * k)}"/>
  <path d="M${f1(x + 16 * k)} ${f1(y - 96 * k)} C${f1(x + 34 * k)} ${f1(y - 120 * k)} ${f1(x + 4 * k)} ${f1(y - 138 * k)} ${f1(x + 20 * k)} ${f1(y - 158 * k)}" stroke="${c}" stroke-width="${f1(7 * k)}" fill="none" stroke-linecap="round"/>
  <ellipse cx="${f1(x + 22 * k)}" cy="${f1(y - 160 * k)}" rx="${f1(8 * k)}" ry="${f1(6 * k)}" fill="#c8d0d8"/><path d="M${f1(x + 28 * k)} ${f1(y - 161 * k)} l${f1(24 * k)} ${f1(4 * k)} l${f1(-24 * k)} ${f1(2 * k)} Z" fill="#d8a838"/>
  <path d="M${f1(x + 16 * k)} ${f1(y - 164 * k)} l${f1(-16 * k)} ${f1(-4 * k)}" stroke="#2a2a30" stroke-width="${f1(2 * k)}" stroke-linecap="round"/><circle cx="${f1(x + 24 * k)}" cy="${f1(y - 162 * k)}" r="${f1(1.4 * k)}" fill="#1a1a10"/>`;
};
BR.tracks = (s, r) => {
  const [x, y, w, h] = s.area; let o = `<ellipse cx="${f1(x + w / 2)}" cy="${f1(y + h / 2)}" rx="${f1(w / 2)}" ry="${f1(h / 2)}" fill="#6a5438" opacity=".55"/>`;
  for (let i = 0; i < 7; i++) { const tx = x + 20 + i * (w - 40) / 6, ty = y + h / 2 + (i % 2 ? -10 : 10); o += `<path d="M${f1(tx - 4)} ${f1(ty)} q-3 -9 1 -13 q2 6 3 13 Z M${f1(tx + 4)} ${f1(ty)} q3 -9 -1 -13 q-2 6 -3 13 Z" fill="#3a2a18" opacity=".8"/>`; }
  for (let i = 0; i < 4; i++) { const tx = x + 30 + i * 40, ty = y + h * 0.8; o += `<circle cx="${f1(tx)}" cy="${f1(ty)}" r="4" fill="#3a2a18" opacity=".7"/>${[-1, -0.4, 0.4, 1, 1.4].map((a) => `<circle cx="${f1(tx + a * 6)}" cy="${f1(ty - 7)}" r="1.6" fill="#3a2a18" opacity=".7"/>`).join('')}`; }
  return o;
};
BR.beaversign = (s, r) => {
  const { x, y } = s; let o = '';
  o += `<path d="M${x - 14} ${y} l2 -36 l6 8 l6 -12 l4 10 l6 -4 l-2 34 Z" fill="#c8a878"/><path d="M${x - 12} ${y - 30} q12 10 22 -4" stroke="#8a6a48" stroke-width="2" fill="none"/>`;
  for (let i = 0; i < 9; i++) { const a = (r() - 0.5) * 0.6; o += `<line x1="${f1(x + 20 + r() * 40)}" y1="${f1(y - 4 - r() * 20)}" x2="${f1(x + 90 + r() * 40)}" y2="${f1(y - 4 - r() * 20 + a * 40)}" stroke="${r() < 0.5 ? '#c8a878' : '#8a6a48'}" stroke-width="${f1(4 + r() * 3)}" stroke-linecap="round"/>`; }
  for (let i = 0; i < 12; i++) o += `<circle cx="${f1(x - 30 + r() * 60)}" cy="${f1(y + 2 + r() * 8)}" r="${f1(1.5 + r() * 2)}" fill="#e8d0a0"/>`;
  return o;
};
// A pig, standing, facing right unless flip. x,y = middle of the body; s scales.
BR.pig = (s, r) => {
  const k = s.s || 1, x = s.x, y = s.y; const c = s.color || '#e8a8a0'; const dk = shade(c, -0.22), lt = shade(c, 0.25);
  let o = `<ellipse cx="${f1(x)}" cy="${f1(y + 30 * k)}" rx="${f1(56 * k)}" ry="${f1(7 * k)}" fill="#1e1208" opacity=".25"/>`;
  const leg = (lx, col) => `<path d="M${f1(lx - 6 * k)} ${f1(y + 10 * k)} l${f1(1 * k)} ${f1(18 * k)} h${f1(10 * k)} l${f1(1 * k)} ${f1(-18 * k)} Z" fill="${col}"/><path d="M${f1(lx - 5 * k)} ${f1(y + 27 * k)} h${f1(4 * k)} l${f1(-1 * k)} ${f1(4 * k)} Z M${f1(lx + 1 * k)} ${f1(y + 27 * k)} h${f1(4 * k)} l${f1(1 * k)} ${f1(4 * k)} Z" fill="#3a2a22"/>`;
  o += leg(x - 30 * k, dk) + leg(x + 24 * k, dk);
  o += `<path d="M${f1(x - 54 * k)} ${f1(y - 14 * k)} q${f1(-12 * k)} ${f1(-6 * k)} ${f1(-8 * k)} ${f1(-14 * k)} q${f1(6 * k)} ${f1(-2 * k)} ${f1(4 * k)} ${f1(6 * k)} q${f1(-3 * k)} ${f1(4 * k)} ${f1(-6 * k)} 0" stroke="${dk}" stroke-width="${f1(2.4 * k)}" fill="none" stroke-linecap="round"/>`;
  o += `<path d="M${f1(x - 54 * k)} ${f1(y)} C${f1(x - 56 * k)} ${f1(y - 34 * k)} ${f1(x + 30 * k)} ${f1(y - 38 * k)} ${f1(x + 44 * k)} ${f1(y - 14 * k)} C${f1(x + 52 * k)} ${f1(y + 4 * k)} ${f1(x + 40 * k)} ${f1(y + 22 * k)} ${f1(x + 14 * k)} ${f1(y + 22 * k)} L${f1(x - 30 * k)} ${f1(y + 22 * k)} C${f1(x - 50 * k)} ${f1(y + 22 * k)} ${f1(x - 54 * k)} ${f1(y + 12 * k)} ${f1(x - 54 * k)} ${f1(y)} Z" fill="${c}" stroke="${shade(c, -0.4)}" stroke-opacity=".35" stroke-width="${f1(1.4 * k)}"/>`;
  if (s.spots) for (let i = 0; i < 5; i++) o += `<ellipse cx="${f1(x - 30 * k + r() * 60 * k)}" cy="${f1(y - 14 * k + r() * 22 * k)}" rx="${f1((7 + r() * 8) * k)}" ry="${f1((5 + r() * 5) * k)}" fill="${s.spots}" opacity=".85"/>`;
  if (s.belt) o += `<path d="M${f1(x - 6 * k)} ${f1(y - 30 * k)} q${f1(4 * k)} ${f1(26 * k)} 0 ${f1(52 * k)} h${f1(18 * k)} q${f1(-4 * k)} ${f1(-26 * k)} 0 ${f1(-52 * k)} Z" fill="${s.belt}" opacity=".9"/>`;
  o += `<path d="M${f1(x - 40 * k)} ${f1(y - 20 * k)} Q${f1(x)} ${f1(y - 34 * k)} ${f1(x + 34 * k)} ${f1(y - 20 * k)}" stroke="${lt}" stroke-width="${f1(3 * k)}" fill="none" opacity=".5" stroke-linecap="round"/>`;
  for (let i = 0; i < 10; i++) { const bx = x - 40 * k + r() * 80 * k, by = y - 24 * k + r() * 34 * k; o += `<line x1="${f1(bx)}" y1="${f1(by)}" x2="${f1(bx + 2 * k)}" y2="${f1(by + 4 * k)}" stroke="${dk}" stroke-width="${f1(0.8 * k)}" opacity=".5"/>`; }
  o += leg(x - 20 * k, c) + leg(x + 32 * k, c);
  if (s.points) for (const lx of [x - 30 * k, x + 24 * k, x - 20 * k, x + 32 * k]) o += `<rect x="${f1(lx - 5.5 * k)}" y="${f1(y + 18 * k)}" width="${f1(11 * k)}" height="${f1(9 * k)}" fill="${s.points}"/>`;
  // head: heavy jowl, flat snout disc, floppy ear
  const hx = x + 50 * k, hy = y - 6 * k;
  o += `<path d="M${f1(hx - 14 * k)} ${f1(hy - 18 * k)} Q${f1(hx + 10 * k)} ${f1(hy - 20 * k)} ${f1(hx + 22 * k)} ${f1(hy - 2 * k)} L${f1(hx + 22 * k)} ${f1(hy + 12 * k)} Q${f1(hx)} ${f1(hy + 22 * k)} ${f1(hx - 16 * k)} ${f1(hy + 14 * k)} Z" fill="${c}"/>`;
  o += `<ellipse cx="${f1(hx + 24 * k)}" cy="${f1(hy + 5 * k)}" rx="${f1(5 * k)}" ry="${f1(9 * k)}" fill="${s.points ? s.points : mix(c, '#d88a8a', 0.5)}" stroke="${shade(c, -0.35)}" stroke-width="${f1(1 * k)}"/>${s.points ? `<path d="M${f1(hx + 10 * k)} ${f1(hy - 2 * k)} q${f1(8 * k)} ${f1(-2 * k)} ${f1(12 * k)} ${f1(4 * k)} l${f1(-2 * k)} ${f1(10 * k)} q${f1(-6 * k)} ${f1(2 * k)} ${f1(-10 * k)} ${f1(-2 * k)} Z" fill="${s.points}" opacity=".9"/>` : ''}<ellipse cx="${f1(hx + 25 * k)}" cy="${f1(hy + 2 * k)}" rx="${f1(1.3 * k)}" ry="${f1(2 * k)}" fill="#3a2020"/><ellipse cx="${f1(hx + 25 * k)}" cy="${f1(hy + 8 * k)}" rx="${f1(1.3 * k)}" ry="${f1(2 * k)}" fill="#3a2020"/>`;
  o += `<path d="M${f1(hx + 6 * k)} ${f1(hy + 13 * k)} q${f1(6 * k)} ${f1(3 * k)} ${f1(12 * k)} ${f1(-1 * k)}" stroke="${shade(c, -0.45)}" stroke-width="${f1(1.2 * k)}" fill="none"/><circle cx="${f1(hx + 8 * k)}" cy="${f1(hy - 6 * k)}" r="${f1(2.2 * k)}" fill="#1a1008"/><circle cx="${f1(hx + 8.6 * k)}" cy="${f1(hy - 6.6 * k)}" r="${f1(0.7 * k)}" fill="#fff"/>`;
  o += `<path d="M${f1(hx - 6 * k)} ${f1(hy - 16 * k)} q${f1(10 * k)} ${f1(-14 * k)} ${f1(20 * k)} ${f1(-6 * k)} q${f1(-2 * k)} ${f1(12 * k)} ${f1(-8 * k)} ${f1(16 * k)} Z" fill="${dk}"/>`;
  return s.flip ? `<g transform="translate(${f1(2 * x)} 0) scale(-1 1)">${o}</g>` : o;
};
// A cat curled asleep, tail wrapped round, one ear turned toward you.
BR.cat = (s, r) => {
  const k = s.s || 1, x = s.x, y = s.y; const c = s.color || '#8a8a90'; const dk = shade(c, -0.3), lt = shade(c, 0.3);
  let o = `<ellipse cx="${f1(x)}" cy="${f1(y + 18 * k)}" rx="${f1(52 * k)}" ry="${f1(6 * k)}" fill="#1e1208" opacity=".22"/>`;
  o += `<path d="M${f1(x - 46 * k)} ${f1(y + 16 * k)} C${f1(x - 54 * k)} ${f1(y - 20 * k)} ${f1(x + 10 * k)} ${f1(y - 34 * k)} ${f1(x + 34 * k)} ${f1(y - 8 * k)} C${f1(x + 44 * k)} ${f1(y + 4 * k)} ${f1(x + 40 * k)} ${f1(y + 18 * k)} ${f1(x + 30 * k)} ${f1(y + 18 * k)} Z" fill="${c}"/>`;
  for (let i = 0; i < 6; i++) { const a = -2.7 + i * 0.4; o += `<path d="M${f1(x - 6 * k + Math.cos(a) * 30 * k)} ${f1(y + 6 * k + Math.sin(a) * 20 * k)} q${f1(-Math.cos(a) * 4 * k)} ${f1(-Math.sin(a) * 3 * k)} ${f1(-Math.cos(a) * 9 * k)} ${f1(-Math.sin(a) * 8 * k)}" stroke="${dk}" stroke-width="${f1(3 * k)}" fill="none" stroke-linecap="round" opacity=".55"/>`; }
  o += `<path d="M${f1(x - 44 * k)} ${f1(y + 14 * k)} Q${f1(x - 10 * k)} ${f1(y + 28 * k)} ${f1(x + 26 * k)} ${f1(y + 16 * k)}" stroke="${c}" stroke-width="${f1(9 * k)}" fill="none" stroke-linecap="round"/><path d="M${f1(x + 14 * k)} ${f1(y + 18 * k)} q${f1(8 * k)} ${f1(-1 * k)} ${f1(12 * k)} ${f1(-2 * k)}" stroke="${dk}" stroke-width="${f1(9 * k)}" stroke-linecap="round"/>`;
  const hx = x + 30 * k, hy = y + 2 * k;
  o += `<ellipse cx="${f1(hx)}" cy="${f1(hy)}" rx="${f1(16 * k)}" ry="${f1(13 * k)}" fill="${c}"/>`;
  o += `<path d="M${f1(hx - 13 * k)} ${f1(hy - 6 * k)} l${f1(2 * k)} ${f1(-16 * k)} l${f1(9 * k)} ${f1(10 * k)} Z" fill="${c}"/><path d="M${f1(hx + 4 * k)} ${f1(hy - 11 * k)} l${f1(10 * k)} ${f1(-12 * k)} l${f1(3 * k)} ${f1(16 * k)} Z" fill="${c}"/><path d="M${f1(hx - 10 * k)} ${f1(hy - 8 * k)} l${f1(1.5 * k)} ${f1(-9 * k)} l${f1(4 * k)} ${f1(5 * k)} Z" fill="#d8a0a0"/>`;
  o += `<path d="M${f1(hx - 9 * k)} ${f1(hy - 1 * k)} q${f1(4 * k)} ${f1(3 * k)} ${f1(7 * k)} 0 M${f1(hx + 2 * k)} ${f1(hy - 1 * k)} q${f1(4 * k)} ${f1(3 * k)} ${f1(7 * k)} 0" stroke="#2a2a2a" stroke-width="${f1(1.4 * k)}" fill="none"/>`;
  o += `<path d="M${f1(hx - 1 * k)} ${f1(hy + 4 * k)} l${f1(2 * k)} ${f1(2 * k)} l${f1(2 * k)} ${f1(-2 * k)} Z" fill="#c88a8a"/>`;
  for (const d of [-1, 1]) o += `<path d="M${f1(hx + d * 5 * k)} ${f1(hy + 6 * k)} l${f1(d * 16 * k)} ${f1(-2 * k)} M${f1(hx + d * 5 * k)} ${f1(hy + 7 * k)} l${f1(d * 15 * k)} ${f1(3 * k)}" stroke="${lt}" stroke-width="${f1(0.8 * k)}" opacity=".8"/>`;
  for (let i = 0; i < 3; i++) o += `<path d="M${f1(hx - 6 * k + i * 4 * k)} ${f1(hy - 12 * k)} l${f1(1 * k)} ${f1(5 * k)}" stroke="${dk}" stroke-width="${f1(1.6 * k)}"/>`;
  return o;
};
// A mule deer: big ears, white rump, black-tipped tail; a forked-antler buck if antlers.
// The night-digger: a low moss-backed creature with a frost-white stripe and lit eyes.
BR.digger = (s) => {
  const k = s.s || 1, x = s.x, y = s.y; const P = (dx, dy) => `${f1(x + dx * k)} ${f1(y + dy * k)}`;
  let o = `<ellipse cx="${P(0, 22).split(' ')[0]}" cy="${f1(y + 22 * k)}" rx="${f1(46 * k)}" ry="${f1(6 * k)}" fill="#1e1208" opacity=".25"/>`;
  // tail, a plume
  o += `<path d="M${P(-34, 0)} C${P(-60, -10)} ${P(-70, -46)} ${P(-48, -58)} C${P(-36, -40)} ${P(-30, -20)} ${P(-24, -6)} Z" fill="#2e3428"/><path d="M${P(-40, -6)} C${P(-58, -20)} ${P(-60, -40)} ${P(-50, -52)}" stroke="#e8f0f2" stroke-width="${f1(5 * k)}" fill="none" stroke-linecap="round" opacity=".85"/>`;
  // body
  o += `<path d="M${P(-38, 10)} C${P(-44, -20)} ${P(10, -30)} ${P(30, -14)} C${P(40, -6)} ${P(44, 6)} ${P(36, 16)} C${P(10, 22)} ${P(-20, 22)} ${P(-38, 10)} Z" fill="#3a4232"/>`;
  for (let i = 0; i < 9; i++) o += `<circle cx="${f1(x + (-30 + i * 7) * k)}" cy="${f1(y + (-16 + Math.sin(i) * 3) * k)}" r="${f1((3 + (i % 3)) * k)}" fill="#5a6e3a" opacity=".85"/>`;
  o += `<path d="M${P(-34, -6)} C${P(-20, -24)} ${P(14, -26)} ${P(30, -12)}" stroke="#eef6f8" stroke-width="${f1(5 * k)}" fill="none" stroke-linecap="round"/>`;
  // legs and claws
  [-24, -12, 14, 26].forEach((lx) => { o += `<path d="M${P(lx - 3, 12)} l0 ${f1(9 * k)} l${f1(8 * k)} 0 l0 ${f1(-9 * k)} Z" fill="#262a20"/><path d="M${P(lx + 4, 21)} l${f1(4 * k)} ${f1(1 * k)} M${P(lx + 4, 19)} l${f1(4 * k)} 0" stroke="#d8d0b8" stroke-width="${f1(1 * k)}"/>`; });
  // head and long snout, nose down
  o += `<path d="M${P(26, -12)} C${P(40, -18)} ${P(52, -6)} ${P(62, 8)} L${P(58, 12)} C${P(46, 8)} ${P(34, 10)} ${P(28, 8)} Z" fill="#30382a"/><circle cx="${P(61, 11).split(' ')[0]}" cy="${f1(y + 11 * k)}" r="${f1(2.6 * k)}" fill="#141410"/>`;
  o += `<path d="M${P(30, -12)} q${f1(4 * k)} ${f1(-8 * k)} ${f1(8 * k)} ${f1(-2 * k)}" fill="#30382a"/>`;
  // lit eyes
  o += `<circle cx="${P(44, -6).split(' ')[0]}" cy="${f1(y - 6 * k)}" r="${f1(6 * k)}" fill="#ffd870" opacity=".25"/><circle cx="${P(44, -6).split(' ')[0]}" cy="${f1(y - 6 * k)}" r="${f1(2.4 * k)}" fill="#ffe8a0"/>`;
  return s.flip ? `<g transform="translate(${f1(2 * x)} 0) scale(-1 1)">${o}</g>` : o;
};
// A crow, perched. white: one white flight feather.
BR.crow = (s) => {
  const k = s.s || 1, x = s.x, y = s.y; const P = (dx, dy) => `${f1(x + dx * k)} ${f1(y + dy * k)}`;
  let o = `<path d="M${P(-16, 4)} L${P(-34, 14)} L${P(-30, 6)} L${P(-36, 4)} Z" fill="#14161c"/>`;
  o += `<path d="M${P(-18, 4)} C${P(-16, -12)} ${P(4, -16)} ${P(14, -8)} C${P(18, 2)} ${P(10, 14)} ${P(-4, 14)} C${P(-12, 14)} ${P(-18, 10)} ${P(-18, 4)} Z" fill="#1a1c24"/>`;
  o += `<path d="M${P(-14, 0)} C${P(-6, -8)} ${P(6, -8)} ${P(10, -2)} L${P(-20, 10)} Z" fill="#262a36"/>`;
  if (s.white) o += `<path d="M${P(-12, 4)} L${P(-30, 10)}" stroke="#f4f4f0" stroke-width="${f1(2.4 * k)}" stroke-linecap="round"/>`;
  o += `<circle cx="${P(14, -10).split(' ')[0]}" cy="${f1(y - 10 * k)}" r="${f1(7 * k)}" fill="#1a1c24"/><path d="M${P(20, -12)} L${P(30, -9)} L${P(20, -7)} Z" fill="#2a2a30"/><circle cx="${P(16, -12).split(' ')[0]}" cy="${f1(y - 12 * k)}" r="${f1(1.3 * k)}" fill="#c8d0e0"/>`;
  o += `<path d="M${P(0, 14)} l${f1(-2 * k)} ${f1(8 * k)} M${P(4, 14)} l${f1(2 * k)} ${f1(8 * k)}" stroke="#14161c" stroke-width="${f1(1.6 * k)}"/>`;
  return s.flip ? `<g transform="translate(${f1(2 * x)} 0) scale(-1 1)">${o}</g>` : o;
};
// A brown trout seen through water: spots, and a few red ones.
BR.trout = (s) => {
  const k = s.s || 1, x = s.x, y = s.y, op = s.o || 0.75; const P = (dx, dy) => `${f1(x + dx * k)} ${f1(y + dy * k)}`;
  let o = `<g opacity="${op}"><path d="M${P(-60, 0)} C${P(-40, -16)} ${P(30, -18)} ${P(56, -2)} C${P(30, 14)} ${P(-40, 14)} ${P(-60, 0)} Z" fill="#8a6a3a"/>`;
  o += `<path d="M${P(-58, 0)} L${P(-82, -14)} L${P(-78, 0)} L${P(-82, 14)} Z" fill="#6a5230"/><path d="M${P(-40, 6)} C${P(-10, 12)} ${P(30, 10)} ${P(54, 0)}" stroke="#e8d8a8" stroke-width="${f1(5 * k)}" fill="none" opacity=".6"/>`;
  for (let i = 0; i < 16; i++) { const dx = -44 + (i * 37) % 92, dy = -8 + (i * 13) % 12; o += `<circle cx="${P(dx, dy).split(' ')[0]}" cy="${f1(y + dy * k)}" r="${f1(1.8 * k)}" fill="${i % 4 === 0 ? '#c8402a' : '#2a1c10'}"/>`; }
  o += `<circle cx="${P(44, -4).split(' ')[0]}" cy="${f1(y - 4 * k)}" r="${f1(2.6 * k)}" fill="#1a1008"/><path d="M${P(56, -2)} q${f1(4 * k)} ${f1(4 * k)} ${f1(-2 * k)} ${f1(6 * k)}" stroke="#4a3418" stroke-width="${f1(2 * k)}" fill="none"/></g>`;
  return o;
};
BR.muledeer = (s) => {
  const k = s.s || 1, x = s.x, y = s.y; const c = s.color || '#8a7660'; const dk = shade(c, -0.3), belly = '#e8e0d0';
  let o = `<ellipse cx="${f1(x)}" cy="${f1(y + 72 * k)}" rx="${f1(50 * k)}" ry="${f1(6 * k)}" fill="#1e1208" opacity=".2"/>`;
  const leg = (lx, col, bend) => `<path d="M${f1(lx - 4 * k)} ${f1(y + 10 * k)} L${f1(lx - 3 * k + bend)} ${f1(y + 40 * k)} L${f1(lx - 2 * k)} ${f1(y + 70 * k)} L${f1(lx + 2 * k)} ${f1(y + 70 * k)} L${f1(lx + 3 * k + bend)} ${f1(y + 40 * k)} L${f1(lx + 5 * k)} ${f1(y + 10 * k)} Z" fill="${col}"/><path d="M${f1(lx - 3 * k)} ${f1(y + 68 * k)} h${f1(6 * k)} l${f1(1 * k)} ${f1(4 * k)} h${f1(-8 * k)} Z" fill="#2a2018"/>`;
  o += leg(x - 30 * k, dk, -2 * k) + leg(x + 24 * k, dk, 2 * k);
  o += `<path d="M${f1(x - 44 * k)} ${f1(y)} C${f1(x - 46 * k)} ${f1(y - 22 * k)} ${f1(x + 30 * k)} ${f1(y - 26 * k)} ${f1(x + 40 * k)} ${f1(y - 10 * k)} C${f1(x + 46 * k)} ${f1(y + 4 * k)} ${f1(x + 36 * k)} ${f1(y + 16 * k)} ${f1(x + 20 * k)} ${f1(y + 16 * k)} L${f1(x - 30 * k)} ${f1(y + 16 * k)} C${f1(x - 44 * k)} ${f1(y + 14 * k)} ${f1(x - 45 * k)} ${f1(y + 8 * k)} ${f1(x - 44 * k)} ${f1(y)} Z" fill="${c}"/>`;
  o += `<path d="M${f1(x - 26 * k)} ${f1(y + 14 * k)} Q${f1(x)} ${f1(y + 20 * k)} ${f1(x + 26 * k)} ${f1(y + 12 * k)} Q${f1(x)} ${f1(y + 8 * k)} ${f1(x - 26 * k)} ${f1(y + 14 * k)} Z" fill="${belly}" opacity=".7"/>`;
  o += `<ellipse cx="${f1(x - 40 * k)}" cy="${f1(y - 2 * k)}" rx="${f1(9 * k)}" ry="${f1(12 * k)}" fill="#f2ece0"/><path d="M${f1(x - 46 * k)} ${f1(y - 10 * k)} q${f1(-4 * k)} ${f1(8 * k)} ${f1(-1 * k)} ${f1(16 * k)}" stroke="#2a2018" stroke-width="${f1(4 * k)}" stroke-linecap="round" fill="none"/><path d="M${f1(x - 46 * k)} ${f1(y - 10 * k)} q${f1(-3 * k)} ${f1(6 * k)} ${f1(-1.5 * k)} ${f1(9 * k)}" stroke="#f2ece0" stroke-width="${f1(3.5 * k)}" stroke-linecap="round" fill="none"/>`;
  o += leg(x - 20 * k, c, -1 * k) + leg(x + 32 * k, c, 1 * k);
  const hx = x + 50 * k, hy = y - 40 * k;
  o += `<path d="M${f1(x + 24 * k)} ${f1(y - 14 * k)} Q${f1(x + 36 * k)} ${f1(y - 40 * k)} ${f1(hx - 6 * k)} ${f1(hy - 2 * k)} L${f1(hx + 4 * k)} ${f1(hy + 10 * k)} Q${f1(x + 46 * k)} ${f1(y - 6 * k)} ${f1(x + 38 * k)} ${f1(y + 4 * k)} Z" fill="${c}"/>`;
  o += `<path d="M${f1(hx - 8 * k)} ${f1(hy - 4 * k)} q${f1(12 * k)} ${f1(-8 * k)} ${f1(20 * k)} ${f1(2 * k)} l${f1(8 * k)} ${f1(10 * k)} q${f1(-2 * k)} ${f1(5 * k)} ${f1(-8 * k)} ${f1(5 * k)} q${f1(-12 * k)} ${f1(-2 * k)} ${f1(-20 * k)} ${f1(-6 * k)} Z" fill="${c}"/>`;
  o += `<circle cx="${f1(hx + 19 * k)}" cy="${f1(hy + 9 * k)}" r="${f1(2.6 * k)}" fill="#1a1008"/><path d="M${f1(hx + 8 * k)} ${f1(hy + 8 * k)} q${f1(6 * k)} ${f1(6 * k)} ${f1(12 * k)} ${f1(3 * k)}" stroke="#f2ece0" stroke-width="${f1(2.5 * k)}" fill="none"/><circle cx="${f1(hx + 4 * k)}" cy="${f1(hy - 2 * k)}" r="${f1(1.8 * k)}" fill="#1a1008"/>`;
  // the big mule ears
  o += `<path d="M${f1(hx - 6 * k)} ${f1(hy - 6 * k)} q${f1(-14 * k)} ${f1(-12 * k)} ${f1(-26 * k)} ${f1(-8 * k)} q${f1(10 * k)} ${f1(10 * k)} ${f1(24 * k)} ${f1(12 * k)} Z" fill="${c}"/><path d="M${f1(hx - 4 * k)} ${f1(hy - 8 * k)} q${f1(-2 * k)} ${f1(-18 * k)} ${f1(-12 * k)} ${f1(-26 * k)} q${f1(-2 * k)} ${f1(14 * k)} ${f1(10 * k)} ${f1(24 * k)} Z" fill="${shade(c, 0.1)}"/><path d="M${f1(hx - 8 * k)} ${f1(hy - 12 * k)} q${f1(-1 * k)} ${f1(-10 * k)} ${f1(-6 * k)} ${f1(-16 * k)}" stroke="#e8d8c8" stroke-width="${f1(2 * k)}" fill="none"/>`;
  if (s.antlers) { const a = (dx, dy) => `${f1(hx + dx * k)} ${f1(hy + dy * k)}`; o += `<path d="M${a(-2, -10)} Q${a(-12, -30)} ${a(-4, -44)} M${a(-6, -28)} Q${a(-20, -36)} ${a(-24, -50)} M${a(-4, -44)} l${f1(-6 * k)} ${f1(-10 * k)} M${a(-4, -44)} l${f1(6 * k)} ${f1(-10 * k)} M${a(-24, -50)} l${f1(-4 * k)} ${f1(-10 * k)} M${a(-24, -50)} l${f1(6 * k)} ${f1(-8 * k)}" stroke="#c8b898" stroke-width="${f1(3 * k)}" fill="none" stroke-linecap="round"/>`; }
  return s.flip ? `<g transform="translate(${f1(2 * x)} 0) scale(-1 1)">${o}</g>` : o;
};
// A Khaki Campbell duck swimming (or standing if s.stand). Drakes have a dark bronze-green head.
BR.duck = (s) => {
  const k = s.s || 1, x = s.x, y = s.y; const c = s.color || '#b89a6a'; const dk = shade(c, -0.25); const head = s.drake ? '#3a4a3a' : shade(c, -0.1);
  let o = s.stand ? `<ellipse cx="${x}" cy="${f1(y + 16 * k)}" rx="${f1(18 * k)}" ry="${f1(3 * k)}" fill="#1e1208" opacity=".22"/><path d="M${f1(x - 4 * k)} ${f1(y + 6 * k)} v${f1(9 * k)} l${f1(5 * k)} ${f1(1 * k)} M${f1(x + 4 * k)} ${f1(y + 6 * k)} v${f1(9 * k)} l${f1(5 * k)} ${f1(1 * k)}" stroke="#d8902a" stroke-width="${f1(2.2 * k)}" fill="none"/>`
    : `<ellipse cx="${x}" cy="${f1(y + 6 * k)}" rx="${f1(26 * k)}" ry="${f1(4 * k)}" fill="#e8f4f8" opacity=".35"/>`;
  o += `<path d="M${f1(x - 22 * k)} ${f1(y - 6 * k)} q${f1(-6 * k)} ${f1(-6 * k)} ${f1(-2 * k)} ${f1(-10 * k)} q${f1(10 * k)} ${f1(-4 * k)} ${f1(30 * k)} ${f1(-2 * k)} q${f1(14 * k)} ${f1(4 * k)} ${f1(12 * k)} ${f1(14 * k)} q${f1(-2 * k)} ${f1(10 * k)} ${f1(-18 * k)} ${f1(10 * k)} q${f1(-18 * k)} 0 ${f1(-22 * k)} ${f1(-12 * k)} Z" fill="${c}"/>`;
  o += `<path d="M${f1(x - 10 * k)} ${f1(y - 10 * k)} q${f1(12 * k)} ${f1(-2 * k)} ${f1(20 * k)} ${f1(6 * k)} q${f1(-10 * k)} ${f1(6 * k)} ${f1(-22 * k)} ${f1(2 * k)} Z" fill="${dk}"/>`;
  o += `<path d="M${f1(x + 14 * k)} ${f1(y - 6 * k)} q${f1(2 * k)} ${f1(-12 * k)} ${f1(4 * k)} ${f1(-18 * k)}" stroke="${head}" stroke-width="${f1(7 * k)}" stroke-linecap="round" fill="none"/>`;
  o += `<ellipse cx="${f1(x + 19 * k)}" cy="${f1(y - 26 * k)}" rx="${f1(7 * k)}" ry="${f1(6 * k)}" fill="${head}"/><path d="M${f1(x + 25 * k)} ${f1(y - 27 * k)} q${f1(8 * k)} ${f1(1 * k)} ${f1(10 * k)} ${f1(4 * k)} q${f1(-6 * k)} ${f1(2 * k)} ${f1(-10 * k)} 0 Z" fill="${s.drake ? '#6a8a4a' : '#3a3a30'}"/><circle cx="${f1(x + 21 * k)}" cy="${f1(y - 28 * k)}" r="${f1(1.3 * k)}" fill="#1a1008"/>`;
  return s.flip ? `<g transform="translate(${f1(2 * x)} 0) scale(-1 1)">${o}</g>` : o;
};
