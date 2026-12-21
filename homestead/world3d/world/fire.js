/* fire: a flat layered flame in honey and clay, its glow, and a few sparks. One maker serves the ring outdoors and the
   small flame behind the stove door. The flame always turns to face the eye. */
import { THREE, RM, rnd, clamp } from '../core/base.js';
import { U, onResize } from '../core/gfx.js';
import { buzz, FB } from '../core/feedback.js';

export function makeFire(opt = {}) {
  const fire = new THREE.Group(), s = opt.scale || 1;
  const flame = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.7).translate(0, 1.35, 0), new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uGrow: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 vU;uniform float uT,uGrow;
float fl(vec2 uv,float s,float ph){
  float hh=s*uGrow*(.86+.14*sin(uT*3.1+ph*1.7));float y=uv.y/max(hh,.001);
  float x=uv.x+(sin(y*5.5-uT*4.4+ph)*.15+sin(y*11.-uT*7.1+ph*2.3)*.06)*y*s;
  float w=s*.52*sqrt(max(1.-y,0.))*sqrt(smoothstep(-.02,.2,y))*(.8+.2*uGrow);
  return smoothstep(0.,.018,w-abs(x))*step(0.,uv.y);}
void main(){
  vec2 uv=vec2((vU.x-.5)*2.,vU.y-.02);
  vec4 c=vec4(0.);
  float a;
  a=fl(uv,1.,0.);c=mix(c,vec4(.604,.294,.165,.96),a);
  a=fl(uv,.84,1.3);c=mix(c,vec4(.788,.541,.169,1.),a);
  a=fl(uv,.68,2.6);c=mix(c,vec4(.914,.635,.306,1.),a);
  a=fl(uv,.5,3.9);c=mix(c,vec4(1.,.835,.541,1.),a);
  a=fl(uv,.3,5.2);c=mix(c,vec4(.984,.957,.886,1.),a);
  for(int i=0;i<3;i++){float fi=float(i);float fy=fract(uT*.55+fi*.37);
    vec2 q=vec2(sin(fi*2.4+uT*1.3)*.2*(1.-fy),(.5+fy*.5)*uGrow);float r=.06*(1.-fy)*uGrow;
    vec2 d=uv-q;d.y*=.6;a=smoothstep(r,r-.015,length(d));c=mix(c,vec4(.914,.635,.306,1.),a*step(.3,uGrow));}
  if(c.a<.01)discard;gl_FragColor=c;
}`
}));
flame.renderOrder = 5; fire.add(flame);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.ShaderMaterial({
  uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec2 vU;void main(){vU=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 vU;uniform float uA;void main(){float d=length(vU)*2.;float a=pow(max(1.-d,0.),2.2);gl_FragColor=vec4(vec3(1.,.66,.3)*a*uA,1.);}`
}));
halo.position.y = 0.9; halo.renderOrder = 4; fire.add(halo);
  const sparks = (() => {
  const n = opt.sparks == null ? 42 : opt.sparks, s = new Float32Array(n), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) s[i] = rnd();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { uT: U.uTime, uGrow: { value: 0 }, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aS;uniform float uT,uGrow,uPx;varying float vA;void main(){
      float f=fract(uT*(.22+aS*.3)+aS*17.);vec3 p=vec3(sin(aS*40.+uT*1.7+f*5.)*.35*f+sin(aS*91.)*.2,.5+f*(2.2+aS*2.6),cos(aS*57.+uT*1.3+f*4.)*.35*f+cos(aS*33.)*.2);
      vA=(1.-f)*uGrow;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uPx*(26.+aS*30.)*(1.-f*.6)/-mv.z;}`,
    fragmentShader: `varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.72,.36)*vA*smoothstep(.5,.15,d),1.);}`
  }));
  m.frustumCulled = false; m.renderOrder = 6; fire.add(m); return m;
})();

  fire.scale.setScalar(s);
  onResize(q => { sparks.material.uniforms.uPx.value = q.px * 1.3 * s; });
  /* grow 0..1, flick about 1, t seconds, and where the eye is */
  const gs = { g: -1, v: 0, t: 0 };
  fire.userData.set = (grow, flick, t, cam) => {
    /* the fire never jumps: a flare swells and a dying fire sinks, on a soft spring (critically damped, about a third of
       a second), whatever the story asks of it in one step */
    { const dt = clamp(t - gs.t, 0, 0.1); gs.t = t;
      if (gs.g < 0 || RM) { gs.g = grow; gs.v = 0; }
      else { const w = grow > gs.g ? 9 : 6; for (let left = dt; left > 1e-5; left -= 0.02) { const h = Math.min(0.02, left); gs.v += (-(w * w) * (gs.g - grow) - 2 * w * gs.v) * h; gs.g += gs.v * h; } }
      grow = Math.max(0, gs.g); if (grow < 0.0015 && gs.v <= 0) grow = 0; }
    /* the moment it catches, the phone feels it (unless something else just buzzed for it) */
    if (grow > 0.12 && !gs.caught) { gs.caught = true; if (gs.t > 1 && !(FB.lastBuzzT > performance.now() - 2500)) buzz('catch'); } else if (grow < 0.02) gs.caught = false;
    flame.visible = halo.visible = grow > 0.001; sparks.visible = grow > 0.001 && sparks.geometry.attributes.position.count > 0;
    flame.material.uniforms.uT.value = RM ? t * 0.35 : t; flame.material.uniforms.uGrow.value = grow;
    flame.rotation.y = halo.rotation.y = Math.atan2(cam.position.x - fire.position.x, cam.position.z - fire.position.z) - fire.rotation.y;
    halo.material.uniforms.uA.value = grow * flick * (opt.halo == null ? 0.5 : opt.halo); sparks.material.uniforms.uGrow.value = grow;
  };
  return fire;
}
