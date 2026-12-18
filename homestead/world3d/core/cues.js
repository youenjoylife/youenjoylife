/* cues: how the world says "there is something here to read" without saying it. A small ink glyph hangs over an unread
   sign and shimmers, more clearly as I come near; and one soft ring marks the next thing to touch or the spot I tapped. */
import { THREE, RM, clamp } from './base.js';
import { U, scene, camera } from './gfx.js';
import { GLYPHS, glyphPaths } from '../ui/glyphs.js';

const NAMES = [], CELL = 64, COLS = 4, pool = [];
let tex = null;
function atlas() {
  const names = Object.keys(GLYPHS); NAMES.length = 0; NAMES.push(...names);
  const rows = Math.ceil(names.length / COLS), c = document.createElement('canvas'); c.width = COLS * CELL; c.height = rows * CELL;
  const x = c.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 2.6;
  names.forEach((n, i) => { x.save(); x.translate((i % COLS) * CELL + 4, Math.floor(i / COLS) * CELL + 4); x.scale((CELL - 8) / 40, (CELL - 8) / 40); glyphPaths(n).forEach(d => x.stroke(new Path2D(d))); x.restore(); });
  if (tex) { tex.image = c; tex.userData.rows = rows; tex.needsUpdate = true; pool.forEach(m => m.material.uniforms.uScale.value.set(1 / COLS, 1 / rows)); return tex; }
  tex = new THREE.CanvasTexture(c); tex.flipY = false; tex.userData = { rows }; return tex;
}
export function refreshGlyphs() { if (tex) atlas(); }
export function buildCues(n = 3) {
  atlas();
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      uniforms: { uMap: { value: tex }, uOff: { value: new THREE.Vector2() }, uScale: { value: new THREE.Vector2(1 / COLS, 1 / tex.userData.rows) }, uA: { value: 0 }, uTime: U.uTime, uK: { value: i * 2.1 }, uStill: { value: RM ? 1 : 0 } },
      transparent: true, depthWrite: false, depthTest: false,
      vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 vU;uniform sampler2D uMap;uniform vec2 uOff,uScale;uniform float uA,uTime,uK,uStill;
        void main(){vec2 q=vU-.5;float d=length(q)*2.;
          float ink=texture2D(uMap,(vec2(vU.x,1.-vU.y)+uOff)*uScale).a;
          float sh=uStill>.5?.8:.62+.38*sin(uTime*2.3+uK+vU.x*5.+vU.y*3.);
          float halo=smoothstep(1.,.2,d)*.34;
          vec3 c=mix(vec3(1.,.84,.54),vec3(1.,.97,.88),ink);
          float a=(ink*sh+halo*(.6+.4*sh))*uA;if(a<.01)discard;gl_FragColor=vec4(c,a);}`
    }));
    m.renderOrder = 18; m.frustumCulled = false; m.visible = false; scene.add(m); pool.push(m);
  }
}
/* list: [{p:[x,y,z], glyph, a}], nearest first. Called every frame. */
export function showCues(list, t) {
  pool.forEach((m, i) => {
    const c = list[i], u = m.material.uniforms; const want = c ? c.a : 0;
    u.uA.value += (want - u.uA.value) * 0.12; m.visible = u.uA.value > 0.02; if (!c) return;
    const gi = Math.max(0, NAMES.indexOf(c.glyph)); u.uOff.value.set(gi % COLS, Math.floor(gi / COLS));
    const d = camera.position.distanceTo(m.position.set(c.p[0], c.p[1] + (RM ? 0 : Math.sin(t * 1.3 + i) * 0.04), c.p[2]));
    m.scale.setScalar(clamp(d * 0.075, 0.34, c.far ? 60 : 1.1)); m.quaternion.copy(camera.quaternion);
  });
}
/* the guide ring (round a thing, facing the eye, or flat on the ground) and the mark where I tapped */
const ringMat = new THREE.ShaderMaterial({
  uniforms: { uTime: U.uTime, uA: { value: 0 }, uStill: { value: RM ? 1 : 0 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vU;void main(){vU=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 vU;uniform float uTime,uA,uStill;void main(){float d=length(vU)*2.;float p=uStill>.5?.5:.5+.5*sin(uTime*2.2);
    float r=.74+.06*p;float a=smoothstep(.12,0.,abs(d-r))*.9+smoothstep(.5,0.,abs(d-r))*.25+smoothstep(.9,0.,d)*.12;
    gl_FragColor=vec4(vec3(1.,.84,.5)*a*uA*(.7+.3*p),1.);}`
});
export const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ringMat); ring.renderOrder = 20; ring.frustumCulled = false; scene.add(ring);
export const mark = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), ringMat.clone()); mark.material.uniforms.uTime = U.uTime; mark.renderOrder = 19; mark.visible = false; scene.add(mark);
export function showMark(x, y, z) { mark.visible = true; mark.position.set(x, y + 0.06, z); mark.userData.t = 0; }
export function stepMark(dt) { if (!mark.visible) return; mark.userData.t += dt; const a = 1 - mark.userData.t / 0.9; if (a <= 0) mark.visible = false; else { mark.material.uniforms.uA.value = a * 0.8; mark.scale.setScalar(0.5 + mark.userData.t * 0.9); } }
