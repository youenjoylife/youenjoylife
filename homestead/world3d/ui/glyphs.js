/* glyphs: the small pencil marks the land's signs are kept as. Most paths are the 2D game's own (40 x 40 box, stroke only); the
   deer's print, the broken twig, the water and the bare foot are drawn for the woods.
   A region may add its own. */
export const GLYPHS = {
  draft: '<path d="M5 12c5-4 9 4 14 0s9-4 14 0M5 21c5-4 9 4 14 0s9-4 14 0M5 30c5-4 9 4 14 0"/><path d="M33 27l3 3-3 3"/>',
  wind: '<path d="M4 15h20c5 0 5-7 0-7s-4 5-2 5"/><path d="M4 22h28c6 0 6 8 0 8s-5-5-2-5"/><path d="M4 29h12"/>',
  lichen: '<path d="M5 31c0-9 7-15 15-15s15 6 15 15z"/><path d="M11 20c2-2 4-1 5 0M19 17c2-1 4 0 5 1M27 20c1-1 3 0 3 2"/><path d="M5 31h30" stroke-dasharray="2 3"/>',
  rust: '<path d="M9 9L13 33H27L31 9"/><path d="M8 9h24"/><path d="M11 18c4 2 14 2 18 0" stroke-dasharray="3 2"/><path d="M15 24l1 2M22 26l1 1M25 22l1 2"/>',
  rain: '<path d="M20 6c4 7 8 11 8 16a8 8 0 0 1-16 0c0-5 4-9 8-16z"/><path d="M17 23v4M20 20v9M23 23v4"/>',
  tracks: '<path d="M12 34c-3-4-3-9 0-13c2 4 2 9 0 13zM17 34c3-4 3-9 0-13c-2 4-2 9 0 13z"/><path d="M25 19c-3-4-3-9 0-13c2 4 2 9 0 13zM30 19c3-4 3-9 0-13c-2 4-2 9 0 13z"/>',
  twig: '<path d="M5 33L19 21"/><path d="M19 21l5-9M19 21l3 1"/><path d="M26 12l9-6M30 9l1-5M28 11l6 1"/><path d="M12 27l-1-6"/>',
  water: '<path d="M4 14c4-4 7 4 11 0s7-4 11 0s6 3 10 0"/><path d="M4 23c4-4 7 4 11 0s7-4 11 0s6 3 10 0"/><path d="M9 32c3-3 6 3 9 0s6-3 9 0"/>',
  foot: '<path d="M16 35c-5-1-6-7-4-13c1-4 4-7 8-6c4 1 5 5 4 10c-1 6-3 10-8 9z"/><path d="M13 12v-2M17 10V7M21 9V7M25 11v-2M28 14v-2"/>',
  dusk: '<path d="M4 28h32"/><path d="M11 28a9 9 0 0 1 18 0"/><path d="M30 9l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/><path d="M8 34c2 1 4 1 6 0M22 34c2 1 4 1 6 0"/>',
  smoke: '<path d="M20 34c-5-4 5-7 0-11s5-7 0-11"/><path d="M14 36h12"/>',
  eye: '<path d="M4 20c5-7 10-10 16-10s11 3 16 10c-5 7-10 10-16 10S9 27 4 20z"/><path d="M24 20a4 4 0 1 1-8 0a4 4 0 1 1 8 0z"/>',
  hand: '<path d="M12 33c-3-3-5-8-5-12l1-3c1-1 3 0 3 2v3V9c0-2 3-2 3 0v10V6c0-2 3-2 3 0v13V8c0-2 3-2 3 0v12-7c0-2 3-2 3 0v11c0 5-3 9-7 9h-4z"/>',
  moon: '<path d="M24 6a14 14 0 1 0 10 22A11 11 0 0 1 24 6z"/>',
  circle: '<path d="M33 20a13 13 0 1 1-26 0a13 13 0 1 1 26 0z"/><path d="M20 7v-3M20 36v-3"/>',
  feather: '<path d="M31 6C21 8 12 16 10 30l-3 5"/><path d="M31 6c1 10-5 20-17 23M26 9l-9 3M28 15l-11 4M25 22l-10 3"/>'
};
export const glyphSvg = (g, cls) => `<svg class="${cls || 'gly'}" viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${GLYPHS[g] || GLYPHS.eye}</g></svg>`;
/* the same marks drawn on a canvas, for the shimmer that hangs over an unread sign in the world */
export function glyphPaths(g) { const out = []; (GLYPHS[g] || GLYPHS.eye).replace(/ d="([^"]+)"/g, (m, d) => { out.push(d); return m; }); return out; }
