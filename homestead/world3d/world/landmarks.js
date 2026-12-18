/* landmarks: four far things that say where the land goes, drawn in a few hundred triangles with the ordinary paint
   (so they take the fog and the hour): the gathering place, a little more whole each chapter; the ring of poles on
   the bald crown; the lines of the terraces; and the dark notch of the cave. Each hides when its own region is drawn. */
import { THREE, RM } from '../core/base.js';
import { scene } from '../core/gfx.js';
import { S } from '../core/state.js';
import { Builder, M, box, cyl, shade2, vary, painted, MAT2 } from './paint.js';
import { hgt } from './land.js';
import { MAP } from './map.js';
import { outdoors } from './sky.js';
import { grow } from './gathering.js';

const L = { gather: null, key: '', poles: null, terraces: null, notch: null, smoke: null };
const mesh = b => { const m = painted(b.build(), null, MAT2); m.frustumCulled = false; outdoors.add(m); return m; };
/* the gathering place from far off: a round house (a third of its wall down until it is mended), and what has been added */
function gatherGeom() {
  const b = new Builder(), [hx, hz] = MAP.house, y = hgt(hx, hz), R = MAP.houseR, has = grow.has, cob = shade2('#8a6a4a', '#c9ae80', y, y + 2.6);
  const wall = has('wall'), n = 12;
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, down = !wall && i >= 2 && i <= 5, h = down ? 0.5 + (i % 2) * 0.5 : 2.4; b.add(box(2 * R * Math.tan(Math.PI / n) + 0.1, h, 0.4), M(hx + Math.sin(a) * R, y + h / 2, hz + Math.cos(a) * R, 0, a, 0), cob); }
  if (has('roof')) b.add(new THREE.ConeGeometry(R + 0.9, 2.6, 12, 1, true), M(hx, y + 3.7, hz), shade2('#4C6A33', '#9aa65a', y + 2.4, y + 5));
  else if (has('rows')) b.add(new THREE.ConeGeometry(R + 0.7, 2.2, 12, 1, true, 3.3, 3.6), M(hx, y + 3.5, hz), shade2('#6E5638', '#7a8a4c', y + 2.4, y + 4.6));
  else for (let i = 0; i < 5; i++) { const a = 3.3 + i * 0.8; b.add(cyl(0.07, 0.09, 4.6, 4), M(hx + Math.sin(a) * R * 0.5, y + 3.3, hz + Math.cos(a) * R * 0.5, Math.cos(a) * 0.75, 0, -Math.sin(a) * 0.75), vary('#6a5240', 0.08)); }
  const [gx, gz] = MAP.yardGate, gy = hgt(gx, gz);
  if (has('gate')) { b.add(box(0.18, 1.5, 0.18), M(gx - 1, gy + 0.75, gz), vary('#a39a8c', 0.06)); b.add(box(0.18, 1.5, 0.18), M(gx + 1, gy + 0.75, gz), vary('#a39a8c', 0.06)); b.add(box(1.9, 0.9, 0.08), M(gx, gy + 0.7, gz), vary('#b3aca0', 0.06)); }
  if (has('bench')) { b.add(box(2.2, 0.14, 0.5), M(hx + 1.5, y + 0.5, hz + R + 1.2), vary('#9a7850', 0.06)); b.add(box(0.1, 1.6, 0.1), M(hx - 3, y + 0.8, hz + R + 1.5), vary('#8a735a', 0.06)); b.add(box(0.1, 1.6, 0.1), M(hx - 5, y + 0.8, hz + R + 1.5), vary('#8a735a', 0.06)); b.add(box(2.1, 0.08, 0.08), M(hx - 4, y + 1.55, hz + R + 1.5), vary('#8a735a', 0.06)); }
  if (has('store')) { b.add(box(2.4, 0.1, 0.5), M(hx - R - 0.4, y + 1.1, hz + 2.5, 0, 1.1, 0), vary('#7c5e46', 0.06)); for (let i = 0; i < 4; i++) b.add(cyl(0.2, 0.17, 0.4, 6), M(hx - R - 0.8 + i * 0.3, y + 1.35, hz + 1.7 + i * 0.55), vary('#b9a88a', 0.08)); }
  if (has('rows')) for (let i = 0; i < 4; i++) b.add(box(7, 0.3, 0.7), M(hx + 3, y + 0.15, hz + R + 5 + i * 1.5), vary(i % 2 ? '#6F8A4E' : '#86964a', 0.08));
  if (has('hearth')) { const [ex, ez] = MAP.hearth, ey = hgt(ex, ez); b.add(cyl(1.1, 1.2, 0.4, 8), M(ex, ey + 0.2, ez), vary('#8f8a84', 0.08)); const [ox, oz] = MAP.oven, oy = hgt(ox, oz); b.add(new THREE.SphereGeometry(1.1, 8, 5, 0, 6.283, 0, 1.6), M(ox, oy + 0.6, oz), vary('#b98a62', 0.06)); b.add(box(1.8, 0.6, 1.8), M(ox, oy + 0.3, oz), vary('#8f8a84', 0.06)); }
  if (has('hides')) b.add(box(1.3, 2, 0.1), M(hx, y + 1, hz + R + 0.15), vary('#c9a878', 0.06));
  if (has('herbs')) for (let i = 0; i < 5; i++) b.add(box(0.25, 0.6, 0.25), M(hx - 4.8 + i * 0.4, y + 1.2, hz + R + 1.5), vary(i % 2 ? '#86964a' : '#b08a5a', 0.1));
  if (has('whole')) for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.8; b.add(box(0.5, 0.5, 0.12), M(hx + Math.sin(a) * (R + 0.22), y + 1.5, hz + Math.cos(a) * (R + 0.22), 0, a, 0), vary('#FFD58A', 0.02)); }
  { const [tx, tz] = MAP.table, ty = hgt(tx, tz); b.add(box(4.5, 0.12, 1.1), M(tx, ty + 0.8, tz, 0, 0.3, 0), vary('#8a735a', 0.06)); }
  return b.build();
}
export function buildLandmarks() {
  /* the pole ring on the crown */
  { const b = new Builder(), [px, pz] = MAP.poles; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = px + Math.sin(a) * MAP.polesR, z = pz + Math.cos(a) * MAP.polesR, h = 3 + (i % 3) * 0.7; b.add(cyl(0.07, 0.11, h, 4), M(x, hgt(x, z) + h / 2, z), vary('#b3aca0', 0.08)); } L.poles = mesh(b); }
  /* the terrace walls, four pale lines across the hill */
  { const b = new Builder(); MAP.beds.forEach(([x, z, y], i) => { b.add(box(40, 0.9, 0.5), M(x, y - 0.35, z - 3.4), vary('#b3a492', 0.06)); b.add(box(38, 0.18, 3.6), M(x, y + 0.06, z), vary(i % 2 ? '#7a8a4c' : '#8a7a4a', 0.08)); }); L.terraces = mesh(b); }
  /* the cave: a dark mouth in pale rock, facing west */
  { const b = new Builder(), [cx, cz] = MAP.cave, y = hgt(cx, cz); b.add(new THREE.SphereGeometry(4.2, 7, 5, 0, 6.283, 0, 1.6), M(cx + 2.6, y - 0.3, cz, 0, 0, 0, 1, 1.05, 1.5), shade2('#8f8a84', '#c2b8a6', y, y + 4)); b.add(new THREE.SphereGeometry(1, 8, 6), M(cx - 1.25, y + 0.9, cz, 0, 0, 0, 0.5, 2.2, 1.7), vary('#1c1a22', 0.02)); L.notch = mesh(b); }
  L.gather = painted(gatherGeom(), null, MAT2); L.gather.frustumCulled = false; outdoors.add(L.gather); L.key = grow.key();
  /* a thread of smoke from the shared hearth, seen from far */
  const [ex, ez] = MAP.hearth;
  L.smoke = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 14).translate(0, 7, 0), new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uCol: { value: new THREE.Color('#e9e2d6') }, uA: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `varying vec2 vU;uniform float uT;void main(){vU=uv;vec3 p=position;p.x*=.4+uv.y*1.6;p.x+=sin(uv.y*5.-uT*.5)*.4*uv.y+uv.y*uv.y*3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec2 vU;uniform vec3 uCol;uniform float uA;void main(){float a=smoothstep(.5,.1,abs(vU.x-.5))*smoothstep(0.,.1,vU.y)*smoothstep(1.,.4,vU.y)*uA;if(a<.01)discard;gl_FragColor=vec4(uCol,a*.34);}` }));
  L.smoke.position.set(ex, hgt(ex, ez) + 0.5, ez); L.smoke.renderOrder = 3; outdoors.add(L.smoke);
}
/* drawn(zone): is that zone's own region drawn just now */
export function updateLandmarks(dt, t, drawn, cam) {
  if (!L.gather) return; const far = S.ch >= 2;                /* the far view opens with the second chapter */
  const k = grow.key(); if (k != L.key) { L.key = k; L.gather.geometry.dispose(); L.gather.geometry = gatherGeom(); }
  const e = drawn('e'); L.gather.visible = far && !e; L.poles.visible = far && !drawn('f'); L.terraces.visible = far && !drawn('d'); L.notch.visible = far && !drawn('c');
  const sm_ = L.smoke.material.uniforms; L.smoke.visible = far && !e && grow.has('hearth'); sm_.uT.value = RM ? 0 : t; sm_.uA.value = 0.8; L.smoke.rotation.y = Math.atan2(cam.position.x - L.smoke.position.x, cam.position.z - L.smoke.position.z);
}
