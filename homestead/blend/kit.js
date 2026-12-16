/* kit.js: the art kit, dream kit, sound engine and creature figures, copied verbatim out of homestead/story/index.html (not edited there). The story engine itself is replaced by engine.js. */
/* ================= sound: a mix bus, four reverb spaces, layered beds per place that never quite repeat, recorded one-shots, synthesized foley ================= */
window.HS=(()=>{
const KEY='homestead_story_sound',LEVEL=1.12;
let muted=false;try{muted=localStorage.getItem(KEY)==='off'}catch(e){}
let ctx=null,master=null,bus=null,bedBus=null,wet=null,on=false,bed=null,bedKey='',lastK='',lastArt='',lastS=null,lastN=null;
const bufs={},pend={},NZ={},IRS={};
const R=(a,b)=>a+Math.random()*(b-a),P=a=>a[Math.floor(Math.random()*a.length)],now=()=>ctx.currentTime;
const BIRDS=['bird_blackbird_1','bird_blackbird_2','bird_blackbird_3','bird_blackbird_4','bird_robin_1','bird_robin_2','bird_robin_3','bird_robin_4','bird_robin_5','bird_small_1','bird_small_2','bird_small_3','bird_small_4'];
const STEPS={dirt:['step_dirt_1','step_dirt_2','step_dirt_3','step_dirt_4','step_dirt_5'],grass:['step_grass_1','step_grass_2','step_grass_3','step_grass_4'],stone:['step_stone_1','step_stone_2','step_stone_3'],
  wood:['step_wood_1','step_wood_2','step_wood_3','step_wood_4','step_wood_5'],snow:['step_snow_1','step_snow_2','step_snow_3','step_snow_4','step_snow_5'],soft:['step_soft_1','step_soft_2','step_soft_3']};
const GOATS=['goat_1','goat_2','goat_3','goat_5'];
const CREAKS=['creak_1','creak_2','creak_3','creak_4','creak_5'];
/* one pentatonic scale (D) for every tuned glint, bowl and swell, so random notes still agree with each other */
const PENTA=[146.83,164.81,185,220,246.94];
const note=(deg,oct=0)=>PENTA[((deg%5)+5)%5]*Math.pow(2,oct+Math.floor(deg/5));
/* registry extensions: beds by place key, one-shots by node id, zoom-in arts (see story/PLUGIN.md) */
const BEDX={},SFXN={},MICS=new Set(['mstarter','msoil','mbrine','mmilk','mcompost']);
/* level trims (dB) per bed key, measured in a headless browser (weighted RMS over the bus) so places sit together:
   against open air, water sits 1.5 dB over, a lit fire 3, a storm 4; barns 3 under, small worlds 3, rooms and cellars 4, the dark 10.
   A trim can be a function of state (a kitchen with the stove going). Beds go through bedBus (+4 dB) so trims stay small. A bed with no trim still works. */
const BEDBUS=1.58;
const TRIM={start:1.5,wait:-0.9,road:-3.4,gate:-2.1,water:4.5,ditch0:-3.5,ditch1:-6,creek:-4.9,inside00:7.5,inside01:7.5,inside10:-5.6,garden:-1.5,cellar:3.3,range0:-3.4,range1:-5.7,butch:6.3,end:-4.1,chapter:2,
  msoil:-2,mbrine:-0.8,mmilk:-3.6,mcompost:-1.6,hearth_wood:-1.9,hearth_ringcoal:-3.4,hearth_ring:-5,hearth_kitchen:S=>S.stove?-3:7.2,hearth_ringout:-3.5,hearth_mflame:-4,hearth_burn:-2.9,hearth_bench:5,hearth_kitchensup:-4,
  hearth_oven:1.5,hearth_table:6.9,hearth_ovenlit:-2.2,hearth_lamp:8,hearth_desk:6.9,hearth_bed:3.7,hearth_dream:1.3,animals_kid:-2.9,animals_pasture:1.7,animals_coop:8,animals_coopyard:1,animals_trail:1.4,
  animals_ridge:-2.2,animals_vstag:-2.1,animals_bx:5.9,animals_hide:-0.9,waters_woods:0.9,waters_forage:1.7,waters_mroot:-2.8,waters_ridge:-4.2,waters_mbody:1.3,waters_storm:-1.9,waters_rain:0.9,
  waters_spring:3.2,waters_low:5,waters_pool:-3,waters_msnow:0.9,waters_night:-0.9,garden_shed:8,garden_bays:2.9,garden_orchard:-2.8,garden_crocks:4.9,garden_mvinegar:-2,arc_wall:7.8,arc_orchard:3.2,
  arc_north:1.5,arc_dusk:-1,arc_card:1.7,arc_summer:-4,arc_grass:-3.7,arc_mroots:-2.3,arc_river:-0.9,arc_screen:-0.9,arc_still:4.5,arc_storm:-1.6,arc_fall:2.5,arc_apples:4,arc_kite:-6.8,arc_wood:5.1,
  arc_winter:4.5,arc_bins:2.2,arc_table:1.6,arc_msnow:1.4,arc_window:-3.3,arc_mvoid:2.8,inside11:-5.6,dark:4,arc_thawb:2.1,fire1:-6.7,yard:-3.1};

/* ---------- the bus: beds and one-shots -> master -> glue compressor -> limiter; sends -> two crossfading convolvers ---------- */
let rvA=null,rvB=null,cvA=null,cvB=null,rvCur='',useA=true;
function mk(){
  if(ctx)return true;
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();}catch(e){ctx=null;return false}
  try{
    master=ctx.createGain();master.gain.value=0;
    const warm=ctx.createBiquadFilter();warm.type='lowshelf';warm.frequency.value=140;warm.gain.value=1.5;
    const air=ctx.createBiquadFilter();air.type='highshelf';air.frequency.value=9000;air.gain.value=-2;
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-22;comp.knee.value=12;comp.ratio.value=2.2;comp.attack.value=.03;comp.release.value=.6;
    const lim=ctx.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.12;
    master.connect(warm);warm.connect(air);air.connect(comp);comp.connect(lim);lim.connect(ctx.destination);
    bus=ctx.createGain();bus.connect(master);bedBus=ctx.createGain();bedBus.gain.value=BEDBUS;bedBus.connect(bus);
  }catch(e){ctx=null;return false}
  try{
    wet=ctx.createGain();wet.gain.value=.5;
    const hp=filt('highpass',180,.6),lp=filt('lowpass',7500,.5);wet.connect(hp);hp.connect(lp);
    cvA=ctx.createConvolver();cvB=ctx.createConvolver();cvA.normalize=cvB.normalize=false;
    rvA=ctx.createGain();rvB=ctx.createGain();rvA.gain.value=rvB.gain.value=0;
    lp.connect(cvA);lp.connect(cvB);cvA.connect(rvA);cvB.connect(rvB);rvA.connect(master);rvB.connect(master);
    space('out',0);
  }catch(e){wet=null}
  return true;
}
/* synthesized impulse responses: decay time, how fast the highs die, early reflections, density */
const SPACE={
  room:{rt:.75,lp0:6500,lp1:1400,er:9,erMax:.035,pre:.004,sparse:0,ret:.95},
  barn:{rt:1.15,lp0:5200,lp1:1100,er:7,erMax:.06,pre:.008,sparse:0,ret:1},
  cellar:{rt:1.7,lp0:3800,lp1:700,er:12,erMax:.045,pre:.006,sparse:0,ret:1.1},
  out:{rt:1.9,lp0:5200,lp1:900,er:3,erMax:.18,pre:.02,sparse:.85,ret:.55},
  micro:{rt:5.5,lp0:9000,lp1:2600,er:0,erMax:0,pre:.03,sparse:0,ret:1.35}
};
function irMake(kind){
  if(IRS[kind])return IRS[kind];
  const p=SPACE[kind],sr=ctx.sampleRate,L=Math.floor(sr*Math.min(7,p.rt*1.25+p.pre+.1)),b=ctx.createBuffer(2,L,sr);
  let e=0;
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0;const pre=Math.floor(p.pre*sr);
    for(let i=pre;i<L;i++){const t=(i-pre)/sr,k=t/(L/sr);
      const fc=p.lp0*Math.pow(p.lp1/p.lp0,Math.min(1,t/p.rt)),a=1-Math.exp(-2*Math.PI*fc/sr);
      let w=Math.random()*2-1;if(p.sparse&&t<.25&&Math.random()<p.sparse*(1-t/.25))w=0;
      lp+=(w-lp)*a;d[i]=lp*Math.pow(10,-3*t/p.rt)*Math.min(1,t/.004)*(1-Math.pow(k,6))}
    for(let j=0;j<p.er;j++){const at=pre+Math.floor(R(.003,p.erMax)*sr),g=R(.25,.7)*(c?R(.6,1):1)*(1-j/(p.er+1));if(at<L)d[at]+=g*(Math.random()<.5?-1:1)}
    for(let i=0;i<L;i++)e+=d[i]*d[i]}
  const s=1/Math.sqrt(e/2);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<L;i++)d[i]*=s}
  return IRS[kind]=b;
}
/* the reverb follows you: equal-power crossfade between two convolvers */
function space(kind,dur=2.5){
  if(!wet||!kind||kind==rvCur)return;rvCur=kind;
  try{const cv=useA?cvB:cvA,g=useA?rvB:rvA,o=useA?rvA:rvB;useA=!useA;
    cv.buffer=irMake(kind);ramp(g.gain,SPACE[kind].ret,dur);ramp(o.gain,0,dur)}catch(e){}
}
/* equal-power ramp from wherever the param is now */
function hold(p){const t=now();try{if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);else{const v=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v,t)}}catch(e){}return t}
function ramp(p,to,dur){
  const from=p.value,t=hold(p);if(dur<=0){try{p.setValueAtTime(to,t)}catch(e){}return}
  const n=48,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1);c[i]=to>from?from+(to-from)*Math.sin(x*Math.PI/2):to+(from-to)*Math.cos(x*Math.PI/2)}
  try{p.setValueCurveAtTime(c,t+.005,dur)}catch(e){try{p.linearRampToValueAtTime(to,t+dur)}catch(_){}}
}
function noise(type){
  if(NZ[type])return NZ[type];
  const L=ctx.sampleRate*8,b=ctx.createBuffer(1,L,ctx.sampleRate),d=b.getChannelData(0);
  let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,last=0;
  for(let i=0;i<L;i++){const w=Math.random()*2-1;
    if(type=='white')d[i]=w*.5;
    else if(type=='pink'){b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+w*.5362)*.11}
    else{last=(last+.02*w)/1.02;d[i]=last*3.2}}
  const F=4000;for(let i=0;i<F;i++){const k=i/F;d[L-F+i]=d[L-F+i]*Math.cos(k*Math.PI/2)+d[i]*Math.sin(k*Math.PI/2)}
  return NZ[type]=b;
}
function out(pan=0,w=0,dest){
  const g=ctx.createGain();let n=g;
  if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);n=p;g.pan=p.pan}
  n.connect(dest||bus);
  if(w>0&&wet){const s=ctx.createGain();s.gain.value=w;n.connect(s);s.connect(wet)}
  return g;
}
function filt(type,f,q){const x=ctx.createBiquadFilter();x.type=type;x.frequency.value=f;if(q!=null)x.Q.value=q;return x}
function lfo(param,rate,depth,list){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=rate;g.gain.value=depth;o.connect(g);g.connect(param);o.start();if(list)list.push(o);return o}
/* slow random walk around a value: nothing in a bed ever moves on a fixed cycle */
function drift(b,param,base,depth,span=[6,16],lo=-1e9,hi=1e9,delay=0){
  const step=()=>{if(!b.alive)return;try{const s=R(span[0],span[1]);param.setTargetAtTime(Math.max(lo,Math.min(hi,base*(1+R(-depth,depth)))),now(),s/3);b.tm.push(setTimeout(step,s*1000))}catch(e){}};
  b.tm.push(setTimeout(step,delay*1000+R(0,span[0]*500)));
}
const driftPan=(b,g,base,depth=.18)=>{if(g.pan){const st=()=>{if(!b.alive)return;try{g.pan.setTargetAtTime(Math.max(-1,Math.min(1,base+R(-depth,depth))),now(),3)}catch(e){}b.tm.push(setTimeout(st,R(7,18)*1000))};b.tm.push(setTimeout(st,R(2,8)*1000))}};
function load(nm){
  if(bufs[nm])return Promise.resolve(bufs[nm]);
  if(pend[nm])return pend[nm];
  return pend[nm]=fetch('snd/'+nm+'.mp3').then(r=>{if(!r.ok)throw new Error('missing');return r.arrayBuffer()})
    .then(ab=>new Promise((res,rej)=>{try{const p=ctx.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)}catch(e){rej(e)}}))
    .then(b=>(bufs[nm]=b)).catch(()=>null);
}
/* one recorded sound: never exactly the same twice */
function play(nm,o={}){
  if(!on||!ctx)return;if(Array.isArray(nm))nm=P(nm);
  const asked=performance.now();
  load(nm).then(b=>{
    if(!b||!on)return;const late=(performance.now()-asked)/1000;if(late>1.5)return;
    try{const s=ctx.createBufferSource();s.buffer=b;const j=o.jit==null?.06:o.jit;s.playbackRate.value=(o.rate||1)*R(1-j,1+j);
      let n=s;if(o.lp){const f=filt('lowpass',o.lp);n.connect(f);n=f}if(o.hp){const f=filt('highpass',o.hp);n.connect(f);n=f}
      const g=out(o.pan||0,o.w||0,o.dest);g.gain.value=(o.v==null?.2:o.v)*R(.8,1.05);n.connect(g);
      s.start(now()+Math.max(0,(o.at||0)-late)+.01);
    }catch(e){}
  });
}
/* ---------- beds ---------- */
/* b.g is where layers go; it drifts slowly. b.x does the crossfade. */
function Bed(key){const x=ctx.createGain();x.gain.value=0;x.connect(bedBus);const g=ctx.createGain();g.connect(x);return{g,x,key,src:[],tm:[],alive:true}}
function endBed(b,fade){
  if(!b)return;b.alive=false;b.tm.forEach(clearTimeout);
  try{ramp(b.x.gain,0,fade)}catch(e){}
  setTimeout(()=>{b.src.forEach(s=>{try{s.stop()}catch(e){}});try{b.x.disconnect()}catch(e){}},fade*1000+300);
}
const WIN=(()=>{const n=256,c=new Float32Array(n);for(let i=0;i<n;i++)c[i]=Math.sin(Math.PI*i/(n-1));return c})();
/* peak to RMS of a loop file; very spiky loops (drips, the barn) get their tallest transients rounded off so a quiet cellar never jumps */
const CREST={};
function crest(nm,buf){if(CREST[nm])return CREST[nm];const d=buf.getChannelData(0);let pk=0,s=0,n=0;for(let i=0;i<d.length;i+=3){const a=Math.abs(d[i]);if(a>pk)pk=a;s+=d[i]*d[i];n++}const r=Math.sqrt(s/Math.max(1,n))||1e-4;return CREST[nm]=[20*Math.log10(pk/r),r]}
const SOFTC={};
function soft(T){T=Math.min(1,T);const k=T.toFixed(3);if(SOFTC[k])return SOFTC[k];const n=2048,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=T*Math.tanh(x/T)}return SOFTC[k]=c}
/* a recorded loop, played as overlapping windows from random places in the file (sin windows at half overlap keep the power flat),
   so a 3 second fire never sounds like 3 seconds going round */
function loopS(b,nm,v,o={}){
  load(nm).then(buf=>{
    if(!buf||!b.alive||!on)return;
    try{const g=out(o.pan||0,o.w||0,b.g);let head=g;
      if(o.hp){const f=filt('highpass',o.hp);f.connect(head);head=f}
      if(o.lp){const f=filt('lowpass',o.lp);f.connect(head);head=f;drift(b,f.frequency,o.lp,.18,[8,20],200,18000)}
      const [cr,rms]=crest(nm,buf);if(cr>24){const ws=ctx.createWaveShaper();ws.curve=soft(rms*8);ws.oversample='2x';ws.connect(head);head=ws}
      g.gain.setValueAtTime(0,now());g.gain.linearRampToValueAtTime(v,now()+2);
      drift(b,g.gain,v,o.lfo?.4:.25,[6,18],0,1,2.2);driftPan(b,g,o.pan||0,.12);
      const dur=buf.duration,G=Math.max(1.2,Math.min(5,dur*.45)),hop=G/2,rate=o.rate||1;let nx=now()+.03;
      const grain=t=>{const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=rate*R(.985,1.015);
        const e=ctx.createGain();e.gain.value=0;e.gain.setValueCurveAtTime(WIN,t,G);s.connect(e);e.connect(head);s.start(t,R(0,dur));s.stop(t+G+.05)};
      const pump=()=>{if(!b.alive||!on)return;const t=now();if(nx<t)nx=t+.03;try{while(nx<t+2.5){grain(nx);nx+=hop*R(.97,1.03)}}catch(e){}b.tm.push(setTimeout(pump,450))};pump();
    }catch(e){}
  });
}
function noiseL(b,type,o){
  try{const s=ctx.createBufferSource();s.buffer=noise(type);s.loop=true;s.playbackRate.value=R(.97,1.03);
    const f=filt(o.t||'lowpass',o.f||800,o.q);s.connect(f);
    const g=out(o.pan||0,o.w||0,b.g);g.gain.value=o.v;f.connect(g);
    if(o.lfo)drift(b,g.gain,o.v,Math.min(.8,o.lfo[1]),[Math.max(.8,.4/o.lfo[0]),Math.max(2,1.4/o.lfo[0])],0,1);else drift(b,g.gain,o.v,.2,[8,20],0,1);
    if(o.flfo)drift(b,f.frequency,o.f||800,Math.min(.8,o.flfo[1]/(o.f||800)),[Math.max(1,.4/o.flfo[0]),Math.max(3,1.4/o.flfo[0])],30,16000);
    s.start(now()+.02,R(0,7));b.src.push(s);
  }catch(e){}
}
function crk(b,f,rate,v,pan){
  try{const o=ctx.createOscillator();o.frequency.value=f;
    const am=ctx.createGain();am.gain.value=.5;const sq=ctx.createOscillator();sq.type='square';sq.frequency.value=R(24,34);const sg=ctx.createGain();sg.gain.value=.5;sq.connect(sg);sg.connect(am.gain);
    const ch=ctx.createGain();ch.gain.value=.5;const lf=ctx.createOscillator();lf.type='square';lf.frequency.value=rate;const lg=ctx.createGain();lg.gain.value=.5;lf.connect(lg);lg.connect(ch.gain);
    const bp=filt('bandpass',f,6);const g=out(pan,.25,b.g);g.gain.value=v;o.connect(am);am.connect(ch);ch.connect(bp);bp.connect(g);
    drift(b,g.gain,v,.6,[3,9],0,1);drift(b,lf.frequency,rate,.08,[4,10]);
    const t=now()+R(0,1);o.start(t);sq.start(t);lf.start(t);b.src.push(o,sq,lf);
  }catch(e){}
}
function every(b,span,fn,first){
  const go=()=>{if(!b.alive||!on)return;try{fn()}catch(e){}b.tm.push(setTimeout(go,R(span[0],span[1])*1000))};
  b.tm.push(setTimeout(go,(first!=null?first:R(span[0]*.3,span[1]*.8))*1000));
}
/* one ember pop: a bright snap, and for the big ones a woody body under it */
function pop(t,v,d,pan){
  const big=v>.05,s=ctx.createBufferSource();s.buffer=noise('white');
  const f=filt('bandpass',big?R(1800,3200):R(1400,5200),R(.8,2.2));const g=out(pan,big?.15:0,d);const dur=big?R(.012,.03):R(.004,.025);
  g.gain.setValueAtTime(v*(big?.7:1),t);g.gain.exponentialRampToValueAtTime(.0001,t+dur*3);s.connect(f);f.connect(g);s.start(t,R(0,7));s.stop(t+dur*3+.03);
  if(big){const s2=ctx.createBufferSource();s2.buffer=noise('white');const f2=filt('bandpass',R(350,800),R(2,4));const g2=out(pan,.15,d);
    g2.gain.setValueAtTime(v*.8,t);g2.gain.exponentialRampToValueAtTime(.0001,t+R(.05,.09));s2.connect(f2);f2.connect(g2);s2.start(t,R(0,7));s2.stop(t+.12)}
}
function crackle(b,rate,v,pan=0,lp=0){
  let d=b.g;if(lp){const f=filt('lowpass',lp);f.connect(b.g);d=f}
  const tick=()=>{if(!b.alive||!on)return;try{const t0=now(),k=Math.round(rate*.25*R(.2,1.8));for(let i=0;i<k;i++){const big=Math.random()<.07;pop(t0+R(.03,.28),big?v*R(1.6,2.6):v*R(.2,1),d,pan+R(-.25,.25))}}catch(e){}b.tm.push(setTimeout(tick,250))};tick();
}
/* ---------- synthesized voices ---------- */
function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
/* a frog: a buzzy pulse train through two throat formants, a soft click on each pulse */
function frog(v,pan,dest){const t=now()+.02,n=2+Math.floor(Math.random()*4),f0=R(85,150),sp=1/R(11,19),fa=R(450,800),fb=fa*R(1.9,2.4);
  const g=out(pan,.3,dest);g.gain.value=1;const b1=filt('bandpass',fa,3),b2=filt('bandpass',fb,4),m2=ctx.createGain();m2.gain.value=.45;b1.connect(g);b2.connect(m2);m2.connect(g);
  for(let i=0;i<n;i++){const ti=t+i*sp,o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f0*1.15,ti);o.frequency.linearRampToValueAtTime(f0,ti+.05);
    const e=ctx.createGain();env(e,ti,.008,v,.06);o.connect(e);e.connect(b1);e.connect(b2);o.start(ti);o.stop(ti+.12)}}
/* an owl: a breathy, slightly wavering hoot with a soft second partial */
function owl(v,pan,dest){const t=now()+.02;[[0,.5],[.95,.18],[1.2,.6]].forEach(([d,l])=>{const f=R(340,370),o=ctx.createOscillator(),o2=ctx.createOscillator();
  o.frequency.setValueAtTime(f*1.03,t+d);o.frequency.linearRampToValueAtTime(f*.94,t+d+l);o2.frequency.setValueAtTime(f*2.06,t+d);o2.frequency.linearRampToValueAtTime(f*1.88,t+d+l);
  const g=out(pan,.9,dest),m2=ctx.createGain();m2.gain.value=.08;g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(v,t+d+.07);g.gain.setValueAtTime(v,t+d+l*.6);g.gain.exponentialRampToValueAtTime(.0001,t+d+l+.12);
  const lp=filt('lowpass',1100);o.connect(lp);o2.connect(m2);m2.connect(lp);lp.connect(g);o.start(t+d);o.stop(t+d+l+.2);o2.start(t+d);o2.stop(t+d+l+.2);
  const s=ctx.createBufferSource();s.buffer=noise('pink');const bp=filt('bandpass',f,6);const ng=ctx.createGain();ng.gain.value=.5;s.connect(bp);bp.connect(ng);ng.connect(g);s.start(t+d,R(0,6));s.stop(t+d+l+.2)})}
/* the stag: a rising whistle with harmonics through a throat formant, breath under it, a grunt at the end */
function bugle(v,pan,dest){const t=now()+.05,o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(420,t);o.frequency.exponentialRampToValueAtTime(1250,t+.9);o.frequency.setValueAtTime(1250,t+1.6);o.frequency.exponentialRampToValueAtTime(700,t+2.3);
  lfo(o.frequency,6.5,14);const g=out(pan,1,dest);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.5);g.gain.setValueAtTime(v,t+1.7);g.gain.exponentialRampToValueAtTime(.0001,t+2.5);
  const lp=filt('lowpass',1700,.7),bp=filt('bandpass',1300,1.2),m=ctx.createGain();m.gain.value=.6;o.connect(lp);lp.connect(g);o.connect(bp);bp.connect(m);m.connect(g);o.start(t);o.stop(t+2.6);
  const a=ctx.createBufferSource();a.buffer=noise('pink');const ab=filt('bandpass',1800,1.5);const ag=out(pan,1,dest);env(ag,t,.4,v*.25,2);a.connect(ab);ab.connect(ag);a.start(t,R(0,6));a.stop(t+2.6);
  const s=ctx.createBufferSource();s.buffer=noise('pink');const bp2=filt('bandpass',300,1);const g2=out(pan,1,dest);env(g2,t+2.2,.15,v*.8,.9);s.connect(bp2);bp2.connect(g2);s.start(t+2.2,R(0,4));s.stop(t+3.4)}
/* a breath: warm low air with a little hiss of the lips over it */
function breath(v,pan,dest,at=0){const t=now()+.02+at;
  [[R(380,520),.8,1],[R(1600,2400),1.2,.3]].forEach(([fq,q,k])=>{const s=ctx.createBufferSource();s.buffer=noise('pink');const f=filt('bandpass',fq,q);f.frequency.setValueAtTime(fq,t);f.frequency.linearRampToValueAtTime(fq*.85,t+1.5);const g=out(pan,.3,dest);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*k,t+.3);g.gain.exponentialRampToValueAtTime(.0001,t+1.7);s.connect(f);f.connect(g);s.start(t,R(0,6));s.stop(t+1.9)})}
/* a heartbeat: a low thump with a soft felt of noise in it */
function pulse(v){const t=now()+.02;[0,.3].forEach((d,i)=>{const vv=v*(i?.6:1),o=ctx.createOscillator();o.frequency.setValueAtTime(62,t+d);o.frequency.exponentialRampToValueAtTime(38,t+d+.2);const g=out(0,.05);env(g,t+d,.015,vv,.24);o.connect(g);o.start(t+d);o.stop(t+d+.32);
  const s=ctx.createBufferSource();s.buffer=noise('brown');const f=filt('lowpass',160);const g2=out(0,0);env(g2,t+d,.01,vv*.7,.12);s.connect(f);f.connect(g2);s.start(t+d,R(0,6));s.stop(t+d+.2)})}
function friction(n,f0,f1,v,dies,gap){const t0=now()+.15;
  for(let i=0;i<n;i++){const k=n>1?i/(n-1):0,t=t0+i*(.48+gap),s=ctx.createBufferSource();s.buffer=noise('white');
    const f=filt('bandpass',f0+(f1-f0)*k,3.5);f.frequency.setValueAtTime(f0+(f1-f0)*k,t);f.frequency.linearRampToValueAtTime((f0+(f1-f0)*k)*1.25,t+.4);
    const vv=v*(dies&&k>.7?(1-k)*2.5+.15:.55+.45*k);const g=out(i%2?.08:-.08,.1);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vv,t+.1);g.gain.setValueAtTime(vv,t+.32);g.gain.linearRampToValueAtTime(.0001,t+.46);
    const am=ctx.createGain();am.gain.value=.7;lfo(am.gain,R(11,16),.3).stop(t+.6);s.connect(f);f.connect(am);am.connect(g);s.start(t,R(0,5));s.stop(t+.5)}}
function milk(){const t0=now()+.5;
  for(let i=0;i<18;i++){const k=i/17,t=t0+i*R(.36,.44)+(i%4==3?.15:0),pan=i%2?.12:-.12;
    const s=ctx.createBufferSource();s.buffer=noise('white');const f=filt('bandpass',3600-2500*k,7-6*k);const g=out(pan,.25);const v=.09+.05*k;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.2+.12*k);s.connect(f);f.connect(g);s.start(t,R(0,5));s.stop(t+.4);
    if(k<.55){const o=ctx.createOscillator();o.frequency.value=R(1700,2300)*(1-k*.35);const g2=out(pan,.35);env(g2,t+.01,.004,.035*(1-k*1.5),.5);o.connect(g2);o.start(t);o.stop(t+.6)}}}
function bow(hit,far){const t=now()+.05;
  const o=ctx.createOscillator();o.type='triangle';o.frequency.setValueAtTime(104,t);o.frequency.exponentialRampToValueAtTime(78,t+.3);const g=out(0,.2);env(g,t,.004,.16,.35);const lp=filt('lowpass',900);o.connect(lp);lp.connect(g);o.start(t);o.stop(t+.45);
  const s=ctx.createBufferSource();s.buffer=noise('white');const f=filt('lowpass',1400);const g2=out(0,0);env(g2,t,.002,.12,.04);s.connect(f);f.connect(g2);s.start(t,R(0,5));s.stop(t+.1);
  const w=ctx.createBufferSource();w.buffer=noise('white');const bp=filt('bandpass',2600,2);bp.frequency.setValueAtTime(2600,t+.03);bp.frequency.exponentialRampToValueAtTime(800,t+.45);const g3=out(.35,.2);if(g3.pan){g3.pan.setValueAtTime(-.1,t+.03);g3.pan.linearRampToValueAtTime(.6,t+.45)}env(g3,t+.03,.06,.05,.35);w.connect(bp);bp.connect(g3);w.start(t+.03,R(0,5));w.stop(t+.6);
  if(hit)play(hit,{v:far?.06:.14,rate:.75,at:far?.9:.55,pan:.4,w:far?.7:.3,lp:far?900:0})}
function surge(){const t=now()+.3,s=ctx.createBufferSource();s.buffer=noise('pink');const f=filt('lowpass',700);f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(1400,t+2.5);const g=out(-.2,.3);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16,t+2);g.gain.setValueAtTime(.16,t+4);g.gain.linearRampToValueAtTime(.0001,t+8);s.connect(f);f.connect(g);s.start(t,R(0,2));s.stop(t+8.2)}
/* a whoosh of air that crosses the room */
function whoosh(){const t=now()+.1,s=ctx.createBufferSource();s.buffer=noise('brown');const f=filt('lowpass',380);f.frequency.setValueAtTime(260,t);f.frequency.linearRampToValueAtTime(520,t+.8);f.frequency.linearRampToValueAtTime(240,t+3);
  const g=out(-.5,.3);if(g.pan){g.pan.setValueAtTime(-.5,t);g.pan.linearRampToValueAtTime(.4,t+3)}g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.3,t+.6);g.gain.exponentialRampToValueAtTime(.0001,t+3.2);s.connect(f);f.connect(g);s.start(t,R(0,2));s.stop(t+3.4)}
/* the small worlds: hush, hum, bubbles, glints */
const MA=a=>MICS.has(a||'');
function bub(v,pan,dest,at=0){const t=now()+.02+at,o=ctx.createOscillator(),f0=R(260,900);o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*R(1.6,2.4),t+R(.05,.12));const g=out(pan,.5,dest);env(g,t,.004,v,R(.06,.14));o.connect(g);o.start(t);o.stop(t+.3);
  const s=ctx.createBufferSource();s.buffer=noise('white');const f=filt('bandpass',f0*2,8);const g2=out(pan,.4,dest);env(g2,t,.001,v*.5,.02);s.connect(f);f.connect(g2);s.start(t,R(0,7));s.stop(t+.06)}
/* a glint: a tiny bell, tuned to the scale; partials of a struck bar, the high ones dying first */
function chime(v,pan,dest,lo){const t=now()+.02,f=note(Math.floor(R(0,10)),lo?1:2),d=R(.6,1.2);
  [[1,1,1],[2.756,.4,.55],[5.404,.18,.3],[8.933,.07,.18]].forEach(([m,a,k])=>{const fq=f*m;if(fq>ctx.sampleRate*.45)return;const o=ctx.createOscillator();o.frequency.value=fq*R(.998,1.002);const g=out(pan,.85,dest);env(g,t,.003,v*a,d*k);o.connect(g);o.start(t);o.stop(t+d*k+.1)})}
function hum(b,fq,v,pan=0){try{const g=out(pan,.6,b.g);g.gain.value=v;const lp=filt('lowpass',fq*5,.5);lp.connect(g);
  [[1,0,1],[1,R(.2,.5),.6],[1.5,R(-.3,.3),.35],[2,R(-.4,.4),.18]].forEach(([m,det,a])=>{const o=ctx.createOscillator();o.type=m==1&&det?'triangle':'sine';o.frequency.value=fq*m+det;const og=ctx.createGain();og.gain.value=a;o.connect(og);og.connect(lp);drift(b,og.gain,a,.5,[5,14],0,2);o.start();b.src.push(o)});
  drift(b,g.gain,v,.5,[6,16],0,1)}catch(e){}}
function hush(b,v,fq=380){noiseL(b,'brown',{f:fq,v,lfo:[R(.06,.1),.45],w:.3});noiseL(b,'pink',{t:'bandpass',f:fq*1.6,q:.7,v:v*.25,lfo:[R(.04,.08),.6],flfo:[R(.03,.06),fq*.5]})}
/* a slow chord that belongs to one small world: each voice two detuned oscillators, each fading in and out on its own */
function pad(b,root,v=.006){try{const lp=filt('lowpass',root*6,.4);const g=out(0,.9,b.g);g.gain.value=0;lp.connect(g);g.gain.setValueAtTime(0,now());g.gain.linearRampToValueAtTime(1,now()+6);drift(b,lp.frequency,root*6,.35,[8,20],150,6000);
  [1,1.5,2,2.25,3].forEach((m,i)=>{const vg=ctx.createGain();vg.gain.value=v*(i<3?1:.5);vg.connect(lp);drift(b,vg.gain,v*(i<3?1:.5),.85,[6,18],0,1);
    [-1,1].forEach(sg=>{const o=ctx.createOscillator();o.type=i?'sine':'triangle';o.frequency.value=root*m*(1+sg*.0025);const pn=ctx.createStereoPanner?ctx.createStereoPanner():null;
      if(pn){pn.pan.value=sg*R(.2,.6);o.connect(pn);pn.connect(vg)}else o.connect(vg);o.start(now()+R(0,2));b.src.push(o)})})}catch(e){}}
/* going into a small world: a soft chord swells and opens, three glints climb, the air falls away. Coming back: the chord turns over and settles, and you breathe out */
function portal(into,art){
  try{const t=now()+.05,h=[...(art||'x')].reduce((a,c)=>a+c.charCodeAt(0),0),root=note(h%5,0);
    const chord=into?[1,1.5,2,3]:[2,1.5,1,.75];
    chord.forEach((m,i)=>{const at=t+(into?i*.18:0);[-1,1].forEach(sg=>{const o=ctx.createOscillator();o.type=i?'sine':'triangle';const f=root*m*(1+sg*.003);
      if(into){o.frequency.setValueAtTime(f*.985,at);o.frequency.linearRampToValueAtTime(f,at+1.2)}else{o.frequency.setValueAtTime(f*1.01,at);o.frequency.linearRampToValueAtTime(f*(i==3?1:.995),at+2.5)}
      const lp=filt('lowpass',into?500:2400,.7);lp.frequency.setValueAtTime(into?500:2400,at);lp.frequency.exponentialRampToValueAtTime(into?2600:420,at+2.6);
      const g=out(sg*.35*(i+1)/4,.9);const pk=(into?.022:.018)/(1+i*.5);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(pk,at+(into?1.4:.5));g.gain.exponentialRampToValueAtTime(.0001,at+(into?4.6:3.6));
      o.connect(lp);lp.connect(g);o.start(at);o.stop(at+4.8)})});
    if(into)[0,1,2].forEach(i=>{const at=t+.9+i*.42,f=root*4*[1,1.5,2][i];[[1,1],[2.756,.3]].forEach(([m,a])=>{const o=ctx.createOscillator();o.frequency.value=f*m;const g=out([-.5,.1,.55][i],1);env(g,at,.004,.012*a,1.6*(m>1?.4:1));o.connect(g);o.start(at);o.stop(at+1.8)})});
    const s=ctx.createBufferSource();s.buffer=noise('pink');const fl=filt('bandpass',into?1800:300,1.1);fl.frequency.setValueAtTime(into?1800:300,t);fl.frequency.exponentialRampToValueAtTime(into?240:1600,t+2.2);
    const g=out(0,.6);if(g.pan){g.pan.setValueAtTime(into?-.3:.3,t);g.pan.linearRampToValueAtTime(into?.3:-.3,t+2.2)}g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(into?.1:.08,t+.8);g.gain.exponentialRampToValueAtTime(.0001,t+2.6);s.connect(fl);fl.connect(g);s.start(t,R(0,4));s.stop(t+2.8);
    if(!into)breath(.025,0,null,1.6);
  }catch(e){}
}
const swoop=up=>portal(!up,lastArt);
/* put it down: a struck bowl, its partials beating slowly, ringing out into the quiet */
function bowl(v=.03,low){try{const t=now()+.15,f=low?PENTA[0]:PENTA[3];
  [[1,1,9],[2.71,.45,6],[5.15,.2,3.5],[8.4,.08,2]].forEach(([m,a,d])=>[-1,1].forEach(sg=>{const o=ctx.createOscillator();o.frequency.value=f*m*(1+sg*.0012*m);const g=out(sg*.25,.7);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*a*.5,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);o.start(t);o.stop(t+d+.1)}));
  const s=ctx.createBufferSource();s.buffer=noise('white');const bp=filt('bandpass',f*4,2);const g=out(0,.4);env(g,t,.002,v*.5,.05);s.connect(bp);bp.connect(g);s.start(t,R(0,7));s.stop(t+.1)}catch(e){}}
/* the tap of a choice: a soft wooden tok, barely there */
function tick(){if(!on)return;try{const t=now()+.005,o=ctx.createOscillator();o.frequency.setValueAtTime(R(620,720),t);o.frequency.exponentialRampToValueAtTime(480,t+.05);const g=out(0,.08);env(g,t,.002,.014,.06);o.connect(g);o.start(t);o.stop(t+.1);
  const s=ctx.createBufferSource();s.buffer=noise('white');const f=filt('bandpass',R(2200,2800),3);const g2=out(0,.05);env(g2,t,.001,.008,.012);s.connect(f);f.connect(g2);s.start(t,R(0,7));s.stop(t+.03)}catch(e){}}
function steps(kind,n,gap=.5,v=.14,o={}){const L=STEPS[kind]||STEPS.dirt;for(let i=0;i<n;i++)play(L,{v:v*R(.75,1.1)*(o.fade?1-i/(n+1):1),at:(o.at||.1)+i*gap*R(.9,1.1),pan:(o.pan||0)+(i%2?.07:-.07),w:o.w==null?.08:o.w,jit:.08,lp:o.lp||0})}

/* ---------- places ---------- */
const OUT=['road','gate','yard','fire','water','ditch','creek','house','garden','range','end'];
const SOFT=['water','ditch','creek','garden','range'];
/* the kind of space an art is: it picks the reverb, the generic layers and the footsteps */
const SPACES={inside:'room',hearth_kitchen:'room',hearth_bench:'room',hearth_table:'room',hearth_lamp:'room',hearth_desk:'room',hearth_bed:'room',arc_wall:'room',arc_window:'room',arc_table:'room',
  barn:'barn',animals_pen:'barn',animals_loft:'barn',animals_kid:'barn',animals_coop:'barn',butch:'barn',animals_bx:'barn',garden_shed:'barn',
  cellar:'cellar',garden_crocks:'cellar',arc_bins:'cellar',arc_under:'cellar',hearth_dream:'micro'};
const VOID=['black','chapter','arc_card','same'];
const spaceOf=a=>MA(a)?'micro':VOID.includes(a)?'':SPACES[a]||'out';
const SEASONS={arc_ch3:'summer',arc_ch4:'fall',arc_ch5:'winter'};
const seasonOf=S=>SEASONS[(S&&S.chap)||'']||'spring';
function placeKey(k,n,S){
  if(['pause','ideas','card','away'].includes(k))return'hush';
  if(n.bed&&(typeof n.bed=='string'||typeof n.bed=='function'))return typeof n.bed=='function'?n.bed(S,k):n.bed;
  if(n.art=='black')return BEDX[k]||['start','wait','door'].includes(k)?k:'dark';
  if(n.art=='fire')return'fire'+(S.lit?1:0);
  if(n.art=='inside')return'inside'+(S.stove?1:0)+(S.lamp?1:0);
  if(n.art=='range')return'range'+(n.stag?1:0);
  if(n.art=='ditch')return'ditch'+(k=='gateup'?1:0);
  return n.art;
}
/* what every place gets under its own bed: open air moves, houses settle, cellars breathe, small worlds have a chord */
function air(b,sp,S,n,key,K){
  if(K.noAir)return;const sea=seasonOf(S),nt=K.nt,wint=sea=='winter';
  const gust=(v,lp)=>every(b,[14,34],()=>{const t=now()+.05,d=R(5,9),s=ctx.createBufferSource();s.buffer=noise('pink');const f=filt('bandpass',R(250,400),.8);const fp=R(600,1100);
    f.frequency.setValueAtTime(f.frequency.value,t);f.frequency.linearRampToValueAtTime(fp,t+d*.45);f.frequency.linearRampToValueAtTime(R(250,400),t+d);let h=f;if(lp){h=filt('lowpass',lp);f.connect(h)}
    const p0=R(-.9,.9),g=out(p0,.15,b.g);if(g.pan){g.pan.setValueAtTime(p0,t);g.pan.linearRampToValueAtTime(-p0*.7,t+d)}const vv=v*R(.6,1.2);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vv,t+d*.45);g.gain.linearRampToValueAtTime(.0001,t+d);s.connect(f);h.connect(g);s.start(t,R(0,7));s.stop(t+d+.1)},R(4,12));
  const rustle=(v,lo,hi)=>every(b,[8,22],()=>{const t=now()+.05,d=R(.8,2.2),s=ctx.createBufferSource();s.buffer=noise('white');const hp=filt('highpass',lo*.8),bp=filt('bandpass',R(lo,hi),.7);
    const am=ctx.createGain();am.gain.value=.5;lfo(am.gain,R(9,19),.45).stop(t+d+.2);const g=out(R(-.9,.9),.25,b.g);env(g,t,d*.35,v*R(.5,1.1),d*.65);s.connect(hp);hp.connect(bp);bp.connect(am);am.connect(g);s.start(t,R(0,7));s.stop(t+d+.1)});
  if(sp=='out'){
    noiseL(b,'brown',{f:170,v:.014,lfo:[.05,.5],pan:R(-.2,.2)});
    if(!K.still)gust(.022*(1-.45*nt)*(wint?1.3:1));
    if(!wint)rustle(.007*(1-.4*nt),2600,6000);else rustle(.004,1400,3200);
  }else if(sp=='room'){
    noiseL(b,'pink',{f:260,v:.006,lfo:[.04,.6]});gust(.012,420);
    every(b,[25,70],()=>play(P(CREAKS),{v:R(.012,.026),rate:R(.42,.7),lp:1400,pan:R(-.8,.8),w:.5,dest:b.g}),R(8,25));
  }else if(sp=='barn'){
    gust(.014,700);
    every(b,[12,30],()=>play(STEPS.soft,{v:R(.012,.025),rate:R(.5,.7),lp:1800,pan:R(-.8,.8),w:.35,dest:b.g}));
    every(b,[30,80],()=>play(P(CREAKS),{v:R(.012,.022),rate:R(.45,.6),lp:1200,pan:R(-.8,.8),w:.5,dest:b.g}),R(10,30));
  }else if(sp=='cellar'){
    noiseL(b,'brown',{f:70,v:.02,lfo:[.04,.5]});
    every(b,[6,16],()=>{const t=now()+.02,f0=R(1100,2100),o=ctx.createOscillator();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*1.5,t+.04);const g=out(R(-.9,.9),.95,b.g);env(g,t,.002,R(.004,.009),.09);o.connect(g);o.start(t);o.stop(t+.15)});
  }else if(sp=='micro'){
    const h=[...(n.art||key)].reduce((a,c)=>a+c.charCodeAt(0),0);pad(b,note(h%5,0),.0045);
  }
}
function build(key,S,n){
  const b=Bed(key),nt=Math.min(1,(S.visits||0)/4),dusk=1-nt,sea=seasonOf(S),CR={summer:1.1,fall:.45,winter:0}[sea]??1,FR={fall:.3,winter:0}[sea]??1,BR={fall:.6,winter:.2}[sea]??1;
  const wind=(v,f=500)=>{noiseL(b,'pink',{t:'bandpass',f,q:.6,v,lfo:[R(.04,.09),.55],flfo:[R(.03,.07),f*.45],pan:R(-.3,.3)});noiseL(b,'brown',{f:260,v:v*.8,lfo:[R(.05,.11),.5],pan:R(-.4,.4)});loopS(b,'loop_wind_1',v*1.3,{rate:R(.88,1),lfo:.06,pan:R(-.2,.2)})};
  const crick=v=>{v*=CR*.7;if(v<=.005)return;loopS(b,'loop_crickets_1',v,{pan:-.45,lfo:.09});loopS(b,'loop_crickets_1',v*.75,{pan:.5,rate:.93});for(let i=0;i<3;i++)crk(b,R(3900,5200),R(1.3,2.6),v*.06,R(-.85,.85))};
  const birds=p=>{p*=BR;if(p>.05)every(b,[2.5,8],()=>{if(Math.random()<p)play(BIRDS,{v:R(.08,.22)*p+.04,pan:R(-.9,.9),w:.45,jit:.1,dest:b.g})})};
  const frogs=(v,pan=0,span=[1.2,6])=>{v*=FR;if(v<=.004)return;every(b,span,()=>{const pp=pan+R(-.5,.5);frog(v*R(.5,1),pp,b.g);if(Math.random()<.4)setTimeout(()=>{if(b.alive&&on)frog(v*R(.3,.7),pp+R(-.2,.2),b.g)},R(300,900))})};
  const owls=(v=.05)=>every(b,[16,38],()=>owl(v*R(.6,1),R(-.9,.9),b.g));
  const stagCall=()=>{if(!S.stag)every(b,[35,80],()=>bugle(.018,R(.5,.9),b.g),R(12,30))};
  const goatFar=(pan,v=.05)=>every(b,[18,45],()=>play(GOATS,{v,pan,lp:1400,w:.6,dest:b.g}));
  const K={b,S,n,nt,dusk,season:sea,R,P,now,ctx,BIRDS,GOATS,wind,crick,birds,frogs,owls,stagCall,goatFar,
      loop:(nm,v,o)=>loopS(b,nm,v,o),noise:(t,o)=>noiseL(b,t,o),crackle:(rate,v,pan,lp)=>crackle(b,rate,v,pan,lp),every:(span,fn,first)=>every(b,span,fn,first),
      hum:(fq,v,pan)=>hum(b,fq,v,pan),hush:(v,fq)=>hush(b,v,fq),crk:(fq,rate,v,pan)=>crk(b,fq,rate,v,pan),play:(nm,o={})=>play(nm,{...o,dest:b.g}),pad:(root,v)=>pad(b,root,v),
      bub:(v,pan)=>bub(v,pan,b.g),chime:(v,pan,lo)=>chime(v,pan,b.g,lo),frog:(v,pan)=>frog(v,pan,b.g),owl:(v,pan)=>owl(v,pan,b.g),bugle:(v,pan)=>bugle(v,pan,b.g),
      breath:(v,pan,at)=>breath(v,pan,b.g,at),pop:(v,pan)=>pop(now()+.02,v,b.g,pan),pulse,noAir:false,still:false};
  let fade=2.6;
  switch(key){
    case'start':every(b,[1.05,1.25],()=>pulse(.05),2.5);K.noAir=1;fade=1;break;
    case'dark':noiseL(b,'brown',{f:140,v:.025,lfo:[.05,.5]});every(b,[1.1,1.3],()=>pulse(.03),2);K.noAir=1;fade=3;break;
    case'wait':wind(.04,320);crackle(b,3,.006,.3,1200);fade=7;K.noAir=1;break;
    case'door':wind(.1,420);crick(.05);owls(.03);fade=3;break;
    case'road':wind(.13);crick(.12);owls(.04);stagCall();break;
    case'gate':wind(.11);birds(.85);crick(.05);every(b,[7,16],()=>play(['creak_1','hinge_1'],{v:.05,rate:R(.6,.8),pan:-.3,w:.6,dest:b.g}));break;
    case'yard':wind(.08);birds(dusk*.9);crick(.05+.14*nt);frogs(.035,-.5);goatFar(.6);if(S.lit)crackle(b,5,.012,.1,2500);if(nt>.4)owls(.04);if(nt>.4)stagCall();break;
    case'fire1':noiseL(b,'brown',{f:320,v:.11,lfo:[.27,.35]});noiseL(b,'pink',{f:900,v:.02,lfo:[.5,.5]});loopS(b,'loop_fire_1',.28,{pan:-.15});loopS(b,'loop_fire_1',.2,{pan:.2,rate:.9});crackle(b,16,.03,0);crick(.04+.1*nt);owls(.03);break;
    case'fire0':wind(.1);birds(dusk*.6);crick(.06+.15*nt);frogs(.02,-.7,[3,9]);break;
    case'barn':loopS(b,'loop_barn_1',.32,{lfo:.05});noiseL(b,'brown',{f:170,v:.05});noiseL(b,'pink',{t:'bandpass',f:240,q:2,v:.01});
      every(b,[12,30],()=>play(GOATS,{v:R(.08,.16),pan:R(-.4,0),w:.25,dest:b.g}),R(4,9));
      every(b,[5,13],()=>play(['wood_knock_1','wood_knock_2','soft_1'],{v:R(.04,.09),rate:R(.5,.7),lp:900,pan:R(-.5,-.1),w:.3,dest:b.g}));
      every(b,[25,60],()=>play('swallow_1',{v:.05,pan:R(.3,.8),w:.6,dest:b.g}));loopS(b,'loop_crickets_1',.04*CR,{lp:1800,pan:.7});break;
    case'water':loopS(b,'loop_trickle_1',.1,{lp:1500,pan:-.5,lfo:.07});noiseL(b,'pink',{t:'bandpass',f:700,q:1.2,v:.03,lfo:[.13,.6],flfo:[.09,200]});wind(.05);
      frogs(.05,-.2,[.8,4]);every(b,[7,18],()=>play(['plop_1','plop_2','plop_3'],{v:R(.05,.11),pan:R(-.7,.7),w:.5,rate:R(.7,1),dest:b.g}));
      every(b,[30,70],()=>play(['duck_1','heron_1'],{v:.05,pan:R(.4,.9),lp:2500,w:.7,dest:b.g}));crick(.06+.15*nt);birds(dusk*.35);if(nt>.4)owls(.035);break;
    case'ditch0':case'ditch1':loopS(b,'loop_trickle_1',key=='ditch1'?.3:.2,{lfo:.06});loopS(b,'loop_creek_1',key=='ditch1'?.18:.07,{pan:.3});wind(.05);frogs(.03,0,[2,8]);crick(.06+.1*nt);break;
    case'creek':loopS(b,'loop_river_1',.34,{pan:-.2,lfo:.05});loopS(b,'loop_creek_1',.2,{pan:.35});noiseL(b,'pink',{t:'highpass',f:1800,v:.03,lfo:[.2,.4]});wind(.05,700);owls(.03);
      every(b,[9,24],()=>play(['plop_1','plop_2'],{v:R(.02,.04),rate:R(.8,1.1),pan:R(-.8,.8),w:.5,dest:b.g}));break;
    case'house':wind(.09);crick(.05+.15*nt);birds(dusk*.6);if(S.stove)crackle(b,2,.006,-.3,900);if(nt>.4)owls(.035);break;
    case'inside00':case'inside01':case'inside10':case'inside11':{
      const st=key[6]=='1',lp=key[7]=='1';
      noiseL(b,'brown',{f:120,v:.05});noiseL(b,'pink',{t:'bandpass',f:420,q:.8,v:.012,lfo:[.05,.6]});loopS(b,'loop_crickets_1',.025*CR,{lp:1200,pan:.6});
      if(st){noiseL(b,'brown',{f:220,v:.06,lfo:[.2,.3],pan:-.5});loopS(b,'loop_fire_1',.12,{lp:900,pan:-.55});crackle(b,6,.012,-.5,1800);every(b,[3,9],()=>play('tick_1',{v:R(.02,.05),rate:R(.5,1.3),pan:-.5,lp:2500,dest:b.g}))}
      if(lp){const o=ctx.createOscillator();o.frequency.value=R(118,122);const g=out(.2,0,b.g);g.gain.value=.003;o.connect(g);o.start();b.src.push(o);
        const s=ctx.createBufferSource();s.buffer=noise('pink');const f=filt('bandpass',R(900,1300),1.2);const g2=out(.25,.1,b.g);g2.gain.value=.004;drift(b,g2.gain,.004,.7,[1,4],0,1);s.connect(f);f.connect(g2);s.loop=true;s.start(now(),R(0,7));b.src.push(s)}
      break}
    case'garden':wind(.09);crick(.1+.18*nt);birds(dusk*.25);owls(.04);break;
    case'cellar':loopS(b,'loop_drips_1',.25,{w:.5});noiseL(b,'brown',{f:90,v:.06});every(b,[4,11],()=>play(['plop_1','plop_2'],{v:.03,rate:R(1.2,1.7),pan:R(-.8,.8),w:.9,dest:b.g}));fade=3;break;
    case'range0':case'range1':wind(.17,560);noiseL(b,'pink',{t:'highpass',f:2400,v:.02,lfo:[.11,.8]});crick(.08+.12*nt);stagCall();
      if(key=='range1')every(b,[4.2,5.2],()=>breath(.035,.45,b.g),1);break;
    case'butch':noiseL(b,'brown',{f:140,v:.05});noiseL(b,'pink',{t:'bandpass',f:1100,q:.7,v:.02,lfo:[.07,.7],pan:.5});loopS(b,'loop_crickets_1',.05*CR,{lp:2400,pan:.5});
      every(b,[14,32],()=>play('chain_1',{v:.03,rate:R(.6,.8),lp:2000,w:.5,dest:b.g}));break;
    case'end':crick(.2);wind(.05);crackle(b,4,.012,.3,2000);owls(.04);every(b,[40,90],()=>bugle(.014,-.8,b.g),R(15,25));break;
    case'chapter':wind(.025,300);K.noAir=1;fade=4;break;
    case'hush':noiseL(b,'brown',{f:160,v:.012,lfo:[.05,.5]});K.noAir=1;fade=4.5;break;
    case'mstarter':hush(b,.06,420);hum(b,R(96,104),.012);crackle(b,10,.006,0,4000);every(b,[.6,2.2],()=>bub(R(.01,.03),R(-.7,.7),b.g));fade=3;break;
    case'msoil':hush(b,.07,200);hum(b,55,.012);crackle(b,4,.008,.2,6000);every(b,[3,8],()=>{const t0=now(),p=R(-.8,.8);for(let i=0;i<4;i++)pop(t0+i*R(.05,.13),R(.006,.014),b.g,p)});fade=3;break;
    case'mbrine':hush(b,.08,520);hum(b,R(130,140),.008);every(b,[1.5,4],()=>bub(R(.008,.018),R(-.7,.7),b.g));every(b,[3,8],()=>chime(R(.006,.014),R(-.8,.8),b.g));fade=3;break;
    case'mmilk':hush(b,.07,260);hum(b,R(70,74),.014);every(b,[4,10],()=>bub(R(.005,.011),R(-.6,.6),b.g));every(b,[9,20],()=>chime(.008,R(-.6,.6),b.g,1));fade=3;break;
    case'mcompost':hush(b,.06,300);noiseL(b,'brown',{f:120,v:.06,lfo:[.15,.4]});crackle(b,8,.01,0,3000);hum(b,62,.01);fade=3;break;
    default:if(BEDX[key]){try{const r=BEDX[key](K);if(typeof r=='number')fade=r}catch(e){console.warn('bed',key,e)}}
  }
  if(/storm|still/.test(key))K.still=1;
  try{const sp=VOID.includes(n.art)?'':spaceOf(n.art);if(sp&&key!='hush')air(b,sp,S,n,key,K)}catch(e){}
  /* the whole bed breathes a little, slower than any of its parts */
  drift(b,b.g.gain,1,.18,[12,30],.5,1.5,fade);
  return{b,fade};
}
function setPlace(key,S,n){
  if(key==bedKey&&bed&&bed.alive)return;
  const sp=spaceOf(n.art);if(sp)space(sp,MA(n.art)?3.5:2.5);
  const old=bed;const {b,fade}=build(key,S,n);
  endBed(old,Math.max(2.2,fade*.8));
  try{const tr=TRIM[key],lvl=key=='hush'?.6:Math.pow(10,((typeof tr=='function'?tr(S):tr)||0)/20);b.x.gain.setValueAtTime(0,now());ramp(b.x.gain,lvl,fade)}catch(e){}
  bed=b;bedKey=key;
}
/* ---------- what your hands do ---------- */
const ACT={
  door:()=>play('door_open_1',{v:.18,rate:.8,w:.35}),
  road:()=>steps('dirt',6,.55),
  gate:()=>steps('dirt',4,.55),
  gatewait:()=>play('hinge_1',{v:.1,rate:.7,w:.5,at:1.4,pan:-.2}),
  matches:()=>{play('match_1',{v:.3});play('fire_catch_1',{v:.26,at:1.2})},
  drill:()=>friction(4,700,1000,.07,true,.05),
  drillhard:()=>{friction(7,900,1600,.085,true,-.12);play('wood_light_1',{v:.16,at:2.4,pan:.35,w:.2})},
  drillslow:()=>{friction(7,600,1500,.075,false,.45);play('blow_1',{v:.16,at:7});play('fire_catch_2',{v:.28,at:8.2})},
  milktry:()=>{play('goat_2',{v:.25,pan:-.2,w:.2});play(['pail_1','tin_1'],{v:.26,at:.4,pan:.1,w:.35})},
  milkwatch:()=>play('swallow_1',{v:.12,at:2.5,pan:.6,w:.5}),
  milkask:()=>play('goat_5',{v:.14,at:1.6,pan:-.2,rate:.9}),
  milkfeel:()=>play('cloth_1',{v:.13,at:.6}),
  milkgood:()=>milk(),
  milkcool:()=>{play('loop_pour_1',{v:.15});play('jar_1',{v:.13,at:2.4});play('splash_2',{v:.08,at:3.2,rate:.8})},
  drink:()=>play('splash_1',{v:.15,rate:.8,w:.3}),
  gateup:()=>{play('creak_1',{v:.18,rate:.55});play('chain_1',{v:.06,at:.4});surge()},
  gateleave:()=>play('plop_1',{v:.1,at:1.2,w:.4}),
  stagpond:()=>play('splash_2',{v:.06,rate:.7,at:2,pan:.4,w:.7}),
  knock:()=>{[0,.34,.66].forEach(a=>play('wood_knock_1',{v:.22,at:a,rate:.8,w:.3}));play('creak_2',{v:.13,rate:.5,at:1.9,w:.7})},
  housein:()=>{play('door_open_1',{v:.18,rate:.72,w:.4});steps('wood',3,.5,.07,{at:1.1,lp:3000,w:.3})},
  stove:()=>play('iron_open_1',{v:.18,w:.2}),
  stovesmoke:()=>{whoosh();play('door_open_1',{v:.12,at:2.8,rate:.8})},
  stovelit:()=>{play('match_2',{v:.22});play('fire_catch_1',{v:.16,at:1,lp:1600});play('tick_1',{v:.05,at:4,rate:.7,pan:-.4});play('tick_1',{v:.04,at:6.3,rate:.9,pan:-.4})},
  lamp:()=>{play('match_2',{v:.22});play('glass_1',{v:.1,at:1.5})},
  letter:()=>play('paper_1',{v:.18}),
  letteropen:()=>{play('tear_1',{v:.15});play('page_1',{v:.13,at:.9})},
  houserest:()=>play('wood_light_1',{v:.1,rate:.6}),
  soil:()=>play('mud_1',{v:.18}),
  potatoes:()=>play('mud_2',{v:.16}),
  potatoes2:()=>{play('crumble_1',{v:.16});play('mud_1',{v:.13,at:1.1})},
  cellar:()=>{play('hinge_1',{v:.1,rate:.8,w:.5});steps('stone',4,.6,.12)},
  shoot1:()=>bow('soft_1'),shootfast:()=>bow(null),shootslow:()=>bow('soft_1'),
  stagdraw:()=>{play('creak_1',{v:.06,rate:1.7});breath(.03,.45)},
  stagtake:()=>bow('soft_1',true),
  stagstay:()=>breath(.03,.45,null,.6),
  butch:()=>play('chain_1',{v:.07,at:1,w:.5}),
  bwatch:()=>play('unsheath_1',{v:.1,at:.8}),
  bcool:()=>play('knife_1',{v:.1,at:.5}),
  lookdown:()=>play('cloth_1',{v:.1,rate:.8}),
  drillaway:()=>steps('grass',4,.6,.1),
  firefeed:()=>{play('wood_light_1',{v:.12});play('fire_catch_2',{v:.12,at:1.4})},
  milkfear:()=>breath(.03,-.2,null,.4),
  barnstay:()=>play('goat_5',{v:.08,at:3,rate:.9,pan:-.2}),
  drinksmell:()=>play('splash_1',{v:.1,rate:1.1,w:.3}),
  ditchread:()=>steps('grass',5,.6,.1),
  creekup:()=>steps('stone',5,.55,.12),
  housewalk:()=>steps('dirt',6,.55,.12),
  cure:()=>{play('crumble_1',{v:.12});play('cloth_1',{v:.1,at:1.2})},
  practice:()=>{bow('soft_1');setTimeout(()=>{if(on)bow('soft_1')},1600)},
  bcircle:()=>breath(.025,.3,null,.5),
  endmarks:()=>play('crumble_1',{v:.06,rate:.6,w:.5}),
  /* put it down: the bowl rings once; when you go, a lower one sends you off */
  pause:()=>bowl(.032),
  away:()=>bowl(.026,true)
};
/* footsteps and doors between places, chosen by the kind of space on each side */
function moved(k,n,prevArt,prevK,S){
  const ma=MA(n.art),pm=MA(prevArt);
  if(ma!=pm&&prevArt)portal(ma,ma?n.art:prevArt);
  if(ACT[k]&&!pm)ACT[k]();
  if(ma||pm||k=='pause'||k=='away')return;
  if(k=='yard'&&(prevK=='gate'||prevK=='gatewait')){play('latch_1',{v:.12,w:.3});play('creak_1',{v:.1,rate:.72,w:.4,at:.5})}
  if(!prevArt||n.art==prevArt||ACT[k]||['road','gate','cellar'].includes(k))return;
  let a=spaceOf(prevArt),z=spaceOf(n.art);if(!a||!z)return;
  /* open air counts for doors and steps only where a story file declared it outdoor: two arts of one place make no footsteps */
  if(a=='out'&&!OUT.includes(prevArt))a='near';if(z=='out'&&!OUT.includes(n.art))z='near';
  const snow=seasonOf(S)=='winter',outStep=(S&&typeof S.stepKind=='string'&&STEPS[S.stepKind])?S.stepKind:snow?'snow':SOFT.includes(n.art)?'grass':'dirt';
  if(a=='room'&&z=='out'){play(['door_close_1','door_close_5'],{v:.13,rate:R(.8,.9),w:.3});steps(outStep,4,.5,.095,{at:.8})}
  else if(a=='out'&&z=='room'){play('door_open_1',{v:.12,rate:.78,w:.35});steps('wood',3,.5,.07,{at:1,lp:3200,w:.3})}
  else if(a=='room'&&z=='room')steps('wood',3,.52,.06,{lp:3000,w:.3,fade:1});
  else if(z=='barn'&&a!='barn'){play(n.art=='barn'?'creak_2':['creak_2','creak_3'],{v:.1,rate:.8,w:.4});steps('soft',3,.5,.08,{at:.7,lp:2500,w:.3})}
  else if(a=='barn'&&z=='out')steps(outStep,4,.5,.095,{at:.4});
  else if(z=='cellar'&&a!='cellar'){play('hinge_1',{v:.08,rate:.8,w:.5});steps('stone',3,.6,.1,{at:.6})}
  else if(a=='cellar'&&z!='cellar')steps('stone',3,.5,.09);
  else if(a=='out'&&z=='out')steps(outStep,5,.5,.1);
}
function apply(k,n,S,fresh){
  if(!on||!ctx)return;
  try{setPlace(placeKey(k,n,S),S,n);if(fresh)moved(k,n,lastArt,lastK,S)}catch(e){}
}
function unlock(){try{const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,22050);s.connect(ctx.destination);s.start(0)}catch(e){}
  try{if(ctx.state!='running'&&ctx.resume)ctx.resume().catch(()=>{})}catch(e){}}
function begin(){
  if(muted)return;
  if(!mk())return;
  unlock();
  if(on)return;on=true;
  try{ramp(master.gain,LEVEL,3)}catch(e){}
  ['step_dirt_1','step_grass_1','step_wood_1','door_open_1','door_close_1','creak_3','loop_wind_1','loop_crickets_1'].forEach(load);
  bedKey='';if(lastN)apply(lastK,lastN,lastS,false);
}
function stop(){
  on=false;if(!ctx)return;
  try{ramp(master.gain,0,.6)}catch(e){}
  endBed(bed,.6);bed=null;bedKey='';
}
/* what one-shot functions receive: HS.register({oneshots:{nodeId:k=>k.play('jar_1',{v:.12})}}) */
const SFX={play,steps,breath,friction,bow,whoosh,surge,swoop,portal,bowl,milk,bub,chime,owl,frog,bugle,pulse,tick,R,P,now,pop:(v,pan)=>pop(now()+.02,v,null,pan)};
function ext(o){
  if(o.beds)Object.assign(BEDX,o.beds);
  if(o.oneshots)for(const[k,fn]of Object.entries(o.oneshots))ACT[k]=()=>{try{fn(SFX)}catch(e){console.warn('oneshot',k,e)}};
  if(o.sfx)Object.assign(SFXN,o.sfx);
  (o.micro||[]).forEach(a=>MICS.add(a));
  (o.outdoor||[]).forEach(a=>{if(!OUT.includes(a))OUT.push(a)});
  (o.soft||[]).forEach(a=>{if(!SOFT.includes(a))SOFT.push(a)});
}
document.addEventListener('visibilitychange',()=>{try{if(!ctx)return;if(document.hidden)ctx.suspend();else if(on)ctx.resume()}catch(e){}});
return{
  get started(){return on},get muted(){return muted},
  sfx(nm,o){if(!on||!ctx)return;try{const V={owl:()=>owl(.05,R(-.6,.6)),frog:()=>{frog(.06,R(-.5,.5));setTimeout(()=>{if(on)frog(.04,R(-.5,.5))},500)},breath:()=>breath(.035,.4),tick:()=>tick(),bugle:()=>bugle(.02,.7),bow:()=>bow('soft_1'),whoosh:()=>whoosh(),bub:()=>{bub(.04,R(-.5,.5));bub(.03,R(-.5,.5),null,.18)},chime:()=>chime(.03,R(-.5,.5)),click:()=>{const t0=now();for(let i=0;i<5;i++)pop(t0+i*R(.04,.12),.02,null,R(-.4,.4))},steps:()=>steps('grass',3,.5,.1)};if(SFXN[nm])SFXN[nm](SFX);else if(V[nm])V[nm]();else play(nm,o||{v:.14,w:.3})}catch(e){}},
  begin,ext,spaceOf,seasonOf,
  /* a pen on paper: a very quiet scratch of filtered noise, broken into little strokes. n is about the number of letters */
  scratch(n=4,v=1){if(!on||!ctx||muted)return;try{const t=now()+.01,d=Math.min(.42,.05+n*.03),s=ctx.createBufferSource();s.buffer=noise('white');
    const bp=filt('bandpass',R(3000,4800),1.2),hp=filt('highpass',1800,.7),g=out(R(-.12,.12),.04),L=14,c=new Float32Array(L);
    for(let i=0;i<L;i++)c[i]=i==0||i==L-1?.0001:.0038*v*R(.2,1);g.gain.value=.0001;g.gain.setValueCurveAtTime(c,t,d);
    s.connect(bp);bp.connect(hp);hp.connect(g);s.start(t,R(0,7));s.stop(t+d+.05)}catch(e){}},
  /* someone else speaking: a soft low swell on the scale, no pen. v is the level */
  voice(v=.014){if(!on||!ctx||muted)return;try{const t=now()+.03,f0=note(Math.floor(R(0,5)),0),g=out(R(-.25,.25),.8),lp=filt('lowpass',900,.4);lp.connect(g);
    [[1,1],[1.5,.32],[2,.18]].forEach(([m,a])=>{const o=ctx.createOscillator(),k=ctx.createGain();o.type='sine';o.frequency.value=f0*m;o.detune.value=R(-7,7);k.gain.value=a;o.connect(k);k.connect(lp);o.start(t);o.stop(t+4.2)});
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.9);g.gain.exponentialRampToValueAtTime(.0001,t+4)}catch(e){}},
  gesture(){if(!on&&!muted)begin();else{if(ctx&&ctx.state!='running')unlock();tick()}},
  node(k,n,S){const fresh=k!==lastK;if(fresh)apply(k,n,S,true);lastS=S;lastN=n;if(fresh){lastK=k;lastArt=n.art}},
  toggle(){muted=!muted;try{localStorage.setItem(KEY,muted?'off':'on')}catch(e){}if(muted)stop();else begin();return muted}
};
})();

/* ================= art kit: seeded strokes, layered light ================= */
const W=1600,H=900;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hx=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const f=n=>Math.round(n*10)/10;
const PAL={
 dusk:{sky:['#1b1638','#5a3168','#e67a50'],sun:'#ffaa5c',far:'#634873',mid:'#3c2f50',hill:'#26223a',ground:'#18201a',grass:'#2d4128',lite:'#ffa96c'},
 late:{sky:['#0f0c2b','#2f2258','#8f4466'],sun:'#e07a5a',far:'#41356c',mid:'#2c2647',hill:'#1c1a2e',ground:'#121813',grass:'#203024',lite:'#e88f6c'},
 night:{sky:['#04051a','#0c1238','#1e2558'],sun:'#5460b0',far:'#1f2648',mid:'#161b36',hill:'#10131f',ground:'#0a0e0c',grass:'#152419',lite:'#98aaea'}
};
let DL=0; /* the dream level of the scene being painted (0..3), readable by painters as HS.art.DL */
let CUR=PAL.dusk; /* the palette being painted: defs() sets it so ridges, land and trees catch the same light */
const defs=(p,extra='')=>{CUR=p;return `<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[0]}"/><stop offset=".58" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${p.sky[2]}"/></linearGradient>
<linearGradient id="wat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky[2]}"/><stop offset=".45" stop-color="${p.sky[1]}"/><stop offset="1" stop-color="${mix(p.sky[0],'#000000',.4)}"/></linearGradient>
<radialGradient id="sun"><stop offset="0" stop-color="${p.sun}" stop-opacity=".75"/><stop offset="1" stop-color="${p.sun}" stop-opacity="0"/></radialGradient>
<radialGradient id="warm"><stop offset="0" stop-color="#ffd590" stop-opacity=".9"/><stop offset=".3" stop-color="#f19a4c" stop-opacity=".4"/><stop offset="1" stop-color="#e0683a" stop-opacity="0"/></radialGradient>
<radialGradient id="cool"><stop offset="0" stop-color="#cfe0f0" stop-opacity=".55"/><stop offset="1" stop-color="#9fb6d6" stop-opacity="0"/></radialGradient>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>
<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
<radialGradient id="hzg"><stop offset="0" stop-color="${p.lite}" stop-opacity=".55"/><stop offset=".45" stop-color="${p.sun}" stop-opacity=".16"/><stop offset="1" stop-color="${p.sun}" stop-opacity="0"/></radialGradient>
<radialGradient id="cldb"><stop offset="0" stop-color="${mix(p.sky[1],p.far,.45)}" stop-opacity=".7"/><stop offset=".6" stop-color="${mix(p.sky[1],p.far,.45)}" stop-opacity=".35"/><stop offset="1" stop-color="${p.sky[1]}" stop-opacity="0"/></radialGradient>
<radialGradient id="cldl"><stop offset="0" stop-color="${p.lite}" stop-opacity=".5"/><stop offset="1" stop-color="${p.lite}" stop-opacity="0"/></radialGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#fff4dc" stop-opacity=".6"/><stop offset=".35" stop-color="#ffe2b0" stop-opacity=".18"/><stop offset="1" stop-color="#ffe2b0" stop-opacity="0"/></radialGradient>
<radialGradient id="mhalo"><stop offset="0" stop-color="#eef0ff" stop-opacity=".5"/><stop offset=".3" stop-color="#c8d0f0" stop-opacity=".14"/><stop offset="1" stop-color="#c8d0f0" stop-opacity="0"/></radialGradient>
<radialGradient id="stm"><stop offset="0" stop-color="#e8e4ee" stop-opacity=".5"/><stop offset="1" stop-color="#e8e4ee" stop-opacity="0"/></radialGradient>
<linearGradient id="gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(p.ground,p.lite,.2)}"/><stop offset=".18" stop-color="${p.ground}"/><stop offset="1" stop-color="${mix(p.ground,'#000000',.4)}"/></linearGradient>
<linearGradient id="rayg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.lite}" stop-opacity=".3"/><stop offset="1" stop-color="${p.lite}" stop-opacity="0"/></linearGradient>
<linearGradient id="flo" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#c8501f" stop-opacity=".95"/><stop offset=".55" stop-color="#e06a2c" stop-opacity=".8"/><stop offset="1" stop-color="#b8431f" stop-opacity="0"/></linearGradient>
<linearGradient id="flm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb050"/><stop offset=".55" stop-color="#ee7f34" stop-opacity=".85"/><stop offset="1" stop-color="#e06a2c" stop-opacity="0"/></linearGradient>
<linearGradient id="fli" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6d0"/><stop offset=".5" stop-color="#ffd27a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb050" stop-opacity="0"/></linearGradient>
${extra}</defs>`};
const skyL=(p,sx=800,sy=600)=>`<rect width="${W}" height="${H}" fill="url(#sky)"/><g class="pxs"><ellipse cx="${sx}" cy="${sy}" rx="820" ry="280" fill="url(#sun)" class="lbr"/><ellipse cx="${sx}" cy="${sy-10}" rx="1150" ry="80" fill="url(#hzg)" opacity="${p===PAL.night?.3:.6}"/>`+clouds(p,sx,sy)+'</g>';
/* thin evening cloud: soft bodies with light caught underneath. Gradients, not filters, so phones stay smooth */
function clouds(p,sx,sy,n=4){const r=rng(Math.round(sx*7+sy*3)),nt=p===PAL.night;let o=`<g class="cld" opacity="${nt?.4:.85}">`;
 for(let i=0;i<n;i++){const y=sy-130-r()*250,x=sx+(r()-.5)*1500,w=220+r()*360,h=10+r()*14;
  for(let k=0;k<3;k++)o+=`<ellipse cx="${f(x+(k-1)*w*.45+(r()-.5)*60)}" cy="${f(y+(r()-.5)*h)}" rx="${f(w*(.45+r()*.3))}" ry="${f(h*(1+r()))}" fill="url(#cldb)"/>`;
  o+=`<ellipse cx="${f(x)}" cy="${f(y+h*1.3)}" rx="${f(w*.8)}" ry="${f(h*.7)}" fill="url(#cldl)" opacity="${f(.3+.45*(1-Math.min(1,Math.abs(x-sx)/900)))}"/>`}
 return o+'</g>'}
/* blend: phase groups. Many twinkles share 3 to 5 animations instead of one each. Contiguous runs keep the paint order,
   so the picture at rest is unchanged; the first class stays tw, shim, sway or tsw so the engine's caps still see them */
const PH=(cls,parts,k,seed,dur,spread)=>{if(!parts.length)return '';k=Math.max(1,Math.min(k,parts.length));const r=rng(seed*31+7),per=Math.ceil(parts.length/k);let o='';
  for(let g=0;g<k;g++){const sl=parts.slice(g*per,(g+1)*per);if(!sl.length)break;o+=`<g class="${cls}" style="animation-delay:-${f((g+r())*spread/k)}s;animation-duration:${f(dur*(.85+r()*.3))}s">${sl.join('')}</g>`}return o};
/* blend: particle caps. A phone (coarse pointer) gets fewer moving specks; a wide screen keeps what the scene asked for, up to a ceiling */
const COARSE=(()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})();
const PCAP=(n,desk,phone)=>Math.max(0,Math.min(n|0,COARSE?phone:desk));
function stars(n,seed,maxY=520,op=1){const r=rng(seed);let o='<g class="pxs" data-layer="sky">';const T=[[],[],[],[]];for(let i=0;i<n;i++){const x=f(r()*W),y=f(Math.pow(r(),1.5)*maxY),rad=f(.5+r()*r()*1.9),a=f((.25+r()*.75)*op),tw=r()<.22;if(rad>1.8&&a>.55)o+=`<circle cx="${x}" cy="${y}" r="${f(rad*6)}" fill="url(#mhalo)" opacity="${a}"/>`;if(tw)T[Math.floor(r()*4)].push(`<circle cx="${x}" cy="${y}" r="${rad}" fill="#efe6d2" opacity="${f(Math.max(a,.7))}"/>`);else o+=`<circle cx="${x}" cy="${y}" r="${rad}" fill="#efe6d2" opacity="${a}"/>`}
 o+=T.map((L,b)=>L.length?`<g class="tw" style="animation-delay:-${f(b*.85)}s;animation-duration:${f(3+b*.45)}s">${L.join('')}</g>`:'').join('');return o+'</g>'}
function milky(seed){const r=rng(seed);let o=`<g class="pxs"><g transform="rotate(-18 800 300)"><ellipse cx="800" cy="260" rx="900" ry="70" fill="#a8a6d8" opacity=".13" filter="url(#blur)"/><ellipse cx="760" cy="270" rx="600" ry="28" fill="#d6d2f0" opacity=".1" filter="url(#blur)"/>`;for(let i=0;i<260;i++){o+=`<circle cx="${f(r()*1800-100)}" cy="${f(260+(r()+r()+r()-1.5)*70)}" r="${f(.3+r()*.8)}" fill="#fff" opacity="${f(.2+r()*.6)}"/>`}return o+'</g></g>'}
/* a ridge: valley haze pooling at the foot of the far layers, a hairline of light along the crest */
function ridge(seed,base,amp,col,step=14){const r=rng(seed),p=[r()*6.3,r()*6.3,r()*6.3],q=[.0025+r()*.002,.009+r()*.005,.03+r()*.02];let d=`M0 ${H} L`,c='';for(let x=0;x<=W;x+=step){const y=base-amp*(Math.sin(x*q[0]+p[0])*.6+Math.sin(x*q[1]+p[1])*.3+Math.sin(x*q[2]+p[2])*.1)-r()*amp*.05;d+=`${x} ${f(y)} L`;c+=(c?'L':'M')+`${x} ${f(y)}`}
 const hex=/^#[0-9a-f]{6}$/i.test(col),far=hex&&base<660,id=`rdg${seed}_${base}`;
 return (far?`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f(base-amp)}" x2="0" y2="${f(base+amp*.8+50)}"><stop offset="0" stop-color="${col}"/><stop offset=".5" stop-color="${col}"/><stop offset="1" stop-color="${mix(col,CUR.sky[2],.3)}"/></linearGradient><path d="${d}${W} ${H}Z" fill="url(#${id})"/>`:`<path d="${d}${W} ${H}Z" fill="${col}"/>`)+
  (hex?`<path d="${c}" stroke="${CUR.lite}" stroke-opacity="${far?.2:.1}" stroke-width="1.6" fill="none"/>`:'')}
const mist=(y,op,seed,col='#c9c2d8')=>{const r=rng(seed);let o=`<g class="drift" style="animation-delay:-${f(r()*30)}s">`;for(let i=0;i<4;i++)o+=`<ellipse cx="${f(r()*W)}" cy="${f(y+(r()-.5)*40)}" rx="${f(300+r()*300)}" ry="${f(20+r()*22)}" fill="${col}" opacity="${op}" filter="url(#blur)"/>`;return o+'</g>'};
function grass(seed,y0,y1,n,col,h0,h1,w=1.3){const r=rng(seed);let d='';for(let i=0;i<n;i++){const x=r()*W,t=r(),y=y0+(y1-y0)*t,h=(h0+(h1-h0)*r())*(.35+t),l=(r()-.5)*h*.7;d+=`M${f(x)} ${f(y)}q${f(l*.2)} ${f(-h*.6)} ${f(l)} ${f(-h)}`}return `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`}
function cattails(seed,x0,x1,yb,n,col='#1a1814',head='#3a2a1c',sc=1){const r=rng(seed);const L=[];for(let i=0;i<n;i++){const x=x0+(x1-x0)*r(),h=(110+r()*170)*sc,b=(r()-.5)*40*sc,y=yb+r()*30*sc;r();r();L.push(`<path d="M${f(x)} ${f(y)}q${f(b*.3)} ${f(-h*.5)} ${f(b)} ${f(-h)}" stroke="${col}" stroke-width="${f(2.2*sc)}" fill="none"/><path d="M${f(x)} ${f(y)}q${f(-b*.8-10)} ${f(-h*.4)} ${f(-b-26*sc)} ${f(-h*.75)}" stroke="${col}" stroke-width="${f(3*sc)}" fill="none" opacity=".8"/>${r()<.75?`<rect x="${f(x+b-5*sc)}" y="${f(y-h+14*sc)}" width="${f(10*sc)}" height="${f(34*sc)}" rx="${f(5*sc)}" fill="${head}"/>`:''}`)}return PH('sway',L,4,seed,6.5,6)}
/* broadleaf trees: same placement as ever (first rng), plus limbs, a ragged leafy edge and light caught on top (second rng) */
function trees(seed,x0,x1,yb,n,col,sz=1){const r=rng(seed),r2=rng(seed+7919),hex=/^#[0-9a-f]{6}$/i.test(col),lit=hex?mix(col,CUR.lite,.2):col;let o='';const L=[];for(let i=0;i<n;i++){const x=x0+(x1-x0)*r(),s=sz*(.7+r()*.6),h=170*s;o=`<g><path d="M${f(x-5*s)} ${yb} q${f(4*s)} ${f(-h*.4)} ${f(-2*s)} ${f(-h*.6)} h${f(12*s)} q${f(-4*s)} ${f(h*.2)} ${f(2*s)} ${f(h*.6)}Z" fill="${col}"/><path d="M${f(x)} ${f(yb-h*.42)}q${f(-22*s)} ${f(-24*s)} ${f(-50*s)} ${f(-36*s)}M${f(x+3*s)} ${f(yb-h*.5)}q${f(20*s)} ${f(-22*s)} ${f(46*s)} ${f(-34*s)}" stroke="${col}" stroke-width="${f(4.5*s)}" fill="none" stroke-linecap="round"/>`;let hl='';
 for(let k=0;k<9;k++){const cx=x+(r()-.5)*110*s,cy=yb-h*.6-r()*h*.55,rx=(30+r()*34)*s,ry=(24+r()*24)*s;o+=`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${col}"/>`;if(hex&&r2()<.45)hl+=`<ellipse cx="${f(cx-rx*.15)}" cy="${f(cy-ry*.55)}" rx="${f(rx*.55)}" ry="${f(ry*.28)}" fill="${lit}"/>`}
 for(let k=0;k<8;k++){const a=r2()*6.28,cx=x+Math.cos(a)*(62+r2()*16)*s,cy=yb-h*.88+Math.sin(a)*(44+r2()*12)*s;o+=`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f((9+r2()*12)*s)}" ry="${f((7+r2()*8)*s)}" fill="${col}"/>`}
 if(hl)o+=`<g opacity=".55">${hl}</g>`;L.push(o+'</g>')}return PH('tsw',L,4,seed,9,8)}
/* spruces: tiered, drooping boughs instead of plain triangles, same footprint and placement */
function spruces(seed,x0,x1,yb,n,col,sz=1){const r=rng(seed),r2=rng(seed+4241);let o='';const L=[];for(let i=0;i<n;i++){const x=x0+(x1-x0)*r(),h=(60+r()*90)*sz,y=yb+r()*40*sz,w=h*.24,top=y-h,T=5+Math.floor(r2()*3);
  const side=sg=>{let d='';for(let t=1;t<=T;t++){const ty=top+h*.94*t/T,re=w*(.22+.78*t/T)*(.85+r2()*.3);d+=`L${f(x+sg*re)} ${f(ty+h*.02)}L${f(x+sg*re*.42)} ${f(ty-h*.03)}`}return d};
  const R=side(1),Lf=side(-1).split('L').filter(Boolean).reverse().map(q=>'L'+q).join('');
  L.push(`<path d="M${f(x)} ${f(top-h*.03)}${R}L${f(x+w*.07)} ${f(y-h*.02)}L${f(x+w*.07)} ${f(y)}L${f(x-w*.07)} ${f(y)}L${f(x-w*.07)} ${f(y-h*.02)}${Lf}Z" fill="${col}"/>`)}return o+PH('tsw',L,4,seed,10,9)}
const cairn=(x,y,s,col,rim)=>`<g transform="translate(${x} ${y}) scale(${s})">${[[0,0,34,13],[-2,-21,27,11],[3,-38,21,9],[-1,-52,15,7],[1,-63,9,6]].map(([a,b,c,d])=>`<ellipse cx="${a}" cy="${b}" rx="${c}" ry="${d}" fill="${col}"/><path d="M${a-c*.8} ${b-d*.4} q${c*.8} ${-d*1.1} ${c*1.6} 0" stroke="${rim}" stroke-width="1.6" fill="none" opacity=".6"/>`).join('')}</g>`;
const glyph=(x,y,k=1,o=.5,col='#d9c7a4')=>`<g transform="translate(${x} ${y}) scale(${k})" opacity="${o}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round"><path d="M-9 0q9 -5 18 0q-9 5 -18 0M-6 -7q6 -4 12 0q-6 4 -12 0M-3.5 -13q3.5 -3 7 0q-3.5 3 -7 0"/></g>`;
function shimmer(seed,x0,x1,y0,y1,n,col){const r=rng(seed);const L=[];for(let i=0;i<n;i++){const y=y0+(y1-y0)*r(),w=10+r()*70*(.4+(y-y0)/(y1-y0+1));L.push(`<path d="M${f(x0+(x1-x0)*r())} ${f(y)}h${f(w)}" stroke="${col}" stroke-width="${f(1+r()*1.5)}" stroke-linecap="round"/>`);r();r()}return `<g data-layer="sky">${PH('shim',L,4,seed,6,5)}</g>`}
const STAG='M60 105C70 88 110 84 150 86C175 87 192 82 205 70C218 56 228 36 240 22L246 14C252 12 258 16 262 20L286 38C290 42 286 48 280 47L262 44C252 50 244 62 236 78C228 96 226 112 222 124L224 170L230 228L222 230L214 176L208 136L202 180L206 228L198 230L190 182L186 140C160 146 130 146 108 140L100 180L96 228L88 230L86 184L80 150L72 186L76 228L68 230L62 186C56 160 54 140 56 128C50 124 46 116 50 108C52 104 56 104 60 105Z';
const ANTL='M247 16C238 -8 226 -30 214 -60M240 -2L252 -28M231 -22L244 -50M221 -42L226 -72M253 14C252 -12 249 -34 243 -64M252 -8L266 -30M249 -30L260 -56M244 20L226 12L240 30';
const stag=(x,y,s,o=1,col='#ece6d8',flip=0)=>`<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s}) translate(-160 -230)" opacity="${o}"><ellipse cx="170" cy="110" rx="230" ry="170" fill="url(#cool)" opacity=".55"/><g class="brth" style="animation-delay:-${f(x%47/10)}s;animation-duration:5.6s"><path d="${STAG}" fill="${col}"/><path d="${ANTL}" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/></g></g>`;
const GOAT='M40 92C58 72 140 66 186 72C194 58 200 44 206 32C210 22 220 16 230 18L262 40C266 46 262 52 254 50L236 46C232 60 224 78 214 92C212 110 206 124 200 130L204 190L196 192L190 140L184 192L176 192L176 136C150 140 110 140 84 134L84 192L76 192L72 140L66 192L58 192L58 134C46 128 36 116 36 104C30 100 28 92 32 88C34 86 38 88 40 92Z';
const goat=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s}) translate(-150 -192)"><ellipse cx="150" cy="194" rx="120" ry="10" fill="#000" opacity=".35"/><g class="brth" style="animation-delay:-${f(x%43/10)}s"><path d="${GOAT}" fill="url(#goatg)"/><path d="M220 20C214 4 200 -6 188 -4M252 50L248 66" stroke="#a88a62" stroke-width="5" fill="none" stroke-linecap="round"/><path class="etw" style="transform-origin:226px 28px;animation-delay:-${f(x%71/10)}s" d="M226 26L208 38L224 36" stroke="#a88a62" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="146" cy="138" rx="15" ry="10" fill="#7a5a44"/><path d="M186 72C200 60 214 36 226 24" stroke="#f0c88a" stroke-width="3" fill="none" opacity=".7"/><path d="M60 92C100 74 150 70 186 74" stroke="#f0c88a" stroke-width="3" fill="none" opacity=".55"/></g></g>`;
/* blend: smoke is a soft warm-grey gradient, no blur filter, no lilac cast */
const SMKD='<defs><radialGradient id="bksmk"><stop offset="0" stop-color="#8a8078"/><stop offset=".5" stop-color="#8a8078" stop-opacity=".55"/><stop offset="1" stop-color="#8a8078" stop-opacity="0"/></radialGradient></defs>';
function fire(x,y,s,lit,seed=3){const r=rng(seed);let back='',front='';for(let i=0;i<12;i++){const a=i/12*Math.PI*2,sx=Math.cos(a)*120,sy=Math.sin(a)*34,st=`<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(24+r()*8)}" ry="${f(14+r()*5)}" fill="#26232a"/><path d="M${f(sx-18)} ${f(sy-6)} q18 -12 36 0" stroke="${lit?'#f0a35e':'#6c6678'}" stroke-width="2.5" fill="none" opacity="${lit?f(.4+.5*Math.max(0,-Math.sin(a))+.2):.35}"/>`;if(Math.sin(a)<0)back+=st;else front+=st}
 let o=`<g transform="translate(${x} ${y}) scale(${s})">`;
 if(lit)o+=`<ellipse cx="0" cy="-70" rx="520" ry="360" fill="url(#warm)" class="pulse"/><ellipse cx="0" cy="12" rx="300" ry="70" fill="#f0964a" opacity=".22"/>`;
 o+=back+`<path d="M-70 6L60 -14M-50 -16L74 8" stroke="#1b1513" stroke-width="16" stroke-linecap="round"/>`;
 if(lit){o+=`<path d="M-60 -2L50 -18M-44 -14L62 4" stroke="#ff9a4a" stroke-width="3" opacity=".7" stroke-linecap="round"/><ellipse cx="0" cy="-70" rx="110" ry="150" fill="url(#warm)" opacity=".5" class="flick"/>`;
  /* flames: the flat honey and clay tongues of the round-door scene, each with its own flicker and wiggle */
  o+=flatFlame(0,0,210,200,{seed:seed*13+1});
  for(let i=0;i<12;i++)o+=`<circle cx="${f((r()-.5)*70)}" cy="${f(-40-r()*30)}" r="${f(1.4+r()*1.8)}" fill="#ffd38a" class="emb" style="animation-delay:-${f(r()*4.5)}s;animation-duration:${f(3+r()*3)}s"/>`}
 else o+=`<ellipse cx="0" cy="-2" rx="60" ry="14" fill="#4a4448"/>`;
 o+=SMKD;for(let i=0;i<3;i++)o+=`<g opacity=".36"><ellipse cx="${f((r()-.5)*30)}" cy="${lit?-200:-30}" rx="48" ry="36" fill="url(#bksmk)" class="smk" style="animation-delay:-${f(i*3.3)}s"/></g>`;
 return o+front+'</g>'}
/* a flat flame, as the round-door scene paints its hearth: seven tongues side by side (honey and clay, no gradients),
   the middle ones tallest, each breathing in height (flicker) and leaning at the tip (wiggle) on its own clock, a soft
   light behind that swells and settles (glimmer), a hot honey root. Transforms and opacity only; still under reduced
   motion (blend.css). x,y: the middle of the base; w,h: the whole flame. o {n,seed,glow,op,core} */
const HFLG=`<defs><radialGradient id="hflg"><stop offset="0" stop-color="#FFD58A" stop-opacity=".5"/><stop offset=".45" stop-color="#E9A24E" stop-opacity=".2"/><stop offset="1" stop-color="#E9A24E" stop-opacity="0"/></radialGradient></defs>`;
function flatFlame(x,y,w,h,o={}){const n=o.n||7,u=w/(n+1),r=rng(o.seed||Math.round(x*7+y*3)),gl=o.glow==null?1:o.glow,mid=(n-1)/2;
 let g=HFLG+`<g transform="translate(${f(x)} ${f(y)})"${o.op!=null?` opacity="${o.op}"`:''}>`;
 if(gl)g+=`<ellipse class="hfg" cx="0" cy="${f(-h*.4)}" rx="${f(w*1.15*gl)}" ry="${f(h*.95*gl)}" fill="url(#hflg)" style="animation-delay:-${f(r()*2.6)}s"/>`;
 const tg=(i,col,k,op)=>{const c=i-mid,fx=c*u,hh=h*k*(1-Math.abs(c)/Math.max(1,mid)*.38),lean=(r()-.5)*u*1.1,fw=u*(k<1?1.1:1.55);
  return `<g class="hfw" style="--w:${f(2.2+r()*1.6)}s;animation-delay:-${f(r()*3)}s"><path class="hft" style="--d:${f(.46+r()*.5)}s;animation-delay:-${f(r()*1.2)}s" d="M${f(fx-fw)} 0C${f(fx-fw*1.1)} ${f(-hh*.34)} ${f(fx-fw*.4)} ${f(-hh*.6)} ${f(fx+lean)} ${f(-hh)}C${f(fx+fw*.4)} ${f(-hh*.6)} ${f(fx+fw*1.1)} ${f(-hh*.34)} ${f(fx+fw)} 0Z" fill="${col}" opacity="${op}"/></g>`};
 for(let i=0;i<n;i+=2)g+=tg(i,'#F06E28',1,.88);
 for(let i=1;i<n;i+=2)g+=tg(i,'#FFC450',1,.92);
 if(o.core!==false&&n>=5)for(let i=Math.floor(mid)-1;i<=Math.ceil(mid)+1;i++)g+=tg(i,i==Math.round(mid)?'#FBF4E2':'#FFD58A',.48,.9);
 return g+`<ellipse class="hfc" cx="0" cy="${f(-h*.02)}" rx="${f(w*.4)}" ry="${f(Math.max(3,h*.06))}" fill="#FFD58A" opacity=".75"/></g>`}
/* a candle's flame, the same way: one honey drop that flickers, a small light round it */
function candleFlame(x,y,s=1){return HFLG+`<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><circle class="hfg" cx="0" cy="-10" r="34" fill="url(#hflg)"/><g class="hfw" style="--w:2.4s"><path class="hft" style="--d:.42s" d="M-6 0Q-6 -10 0 -24Q6 -10 6 0Q6 4 0 4Q-6 4 -6 0Z" fill="#FFC450"/><path d="M-2.6 0Q-2.6 -5 0 -11Q2.6 -5 2.6 0Z" fill="#FBF4E2" opacity=".9"/></g></g>`}
function house(x,y,s,lit,smoke,seed=5){let o=`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="200" cy="204" rx="240" ry="16" fill="#000" opacity=".35"/>`;
 if(lit)o+=`<ellipse cx="110" cy="140" rx="260" ry="160" fill="url(#warm)" class="pulse"/>`;
 o+=`<path d="M0 204C-2 140 6 92 30 66L372 66C394 92 402 140 400 204Z" fill="url(#cob)"/><path d="M-26 74C40 -6 360 -6 426 74C380 62 20 62 -26 74Z" fill="#2c3626"/>`+grass(seed,22,70,160,'#4a5a3a',8,26,1.6).replace('<path','<path transform="translate(-26 0) scale(.28 1)"');
 o+=`<path d="M70 162V124Q70 96 104 96Q138 96 138 124V162Z" fill="${lit?'#ffcd7c':'#15141e'}"/><path d="M104 96V162M70 128H138" stroke="#3a2a1c" stroke-width="4"/>`;
 o+=`<path d="M244 204V136Q244 104 276 104Q308 104 308 136V204Z" fill="#2a1a10"/><circle cx="296" cy="160" r="4" fill="#a98a5a"/><rect x="318" y="6" width="26" height="50" fill="#3c2f28"/>`;
 if(smoke){o+=SMKD;for(let i=0;i<3;i++)o+=`<g opacity=".36"><ellipse cx="331" cy="-6" rx="27" ry="20" fill="url(#bksmk)" class="smk" style="animation-delay:-${i*3.3}s"/></g>`}
 return o+'</g>'}
function barn(x,y,s,glow){let o=`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="170" cy="262" rx="210" ry="14" fill="#000" opacity=".35"/><path d="M0 260V110L48 42L170 0L292 42L340 110V260Z" fill="#3b2121"/>`;for(let i=1;i<17;i++)o+=`<path d="M${i*20} ${i<3||i>14?100:40} V260" stroke="#2a1616" stroke-width="2"/>`;
 o+=`<path d="M120 260V150H220V260Z" fill="#241212"/><path d="M120 150L220 260M220 150L120 260" stroke="#4e2f28" stroke-width="5"/><path d="M48 42L170 0L292 42" stroke="#5a3a30" stroke-width="4" fill="none"/>`;
 if(glow)o+=`<ellipse cx="170" cy="210" rx="90" ry="70" fill="url(#warm)" class="pulse"/><rect x="168" y="152" width="4" height="106" fill="#ffcf80"/>`;
 return o+'</g>'}
const cob=`<linearGradient id="cob" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a5c44"/><stop offset=".7" stop-color="#4e3a2c"/><stop offset="1" stop-color="#2e231c"/></linearGradient>`;
const land=(p,y,seed)=>`<path d="M0 ${y} Q400 ${y-30} 800 ${y-10} T${W} ${y-20} V${H} H0Z" fill="${p===CUR?'url(#gnd)':p.ground}"/><path d="M0 ${y} Q400 ${y-30} 800 ${y-10} T${W} ${y-20}" stroke="${p.lite}" stroke-opacity=".14" stroke-width="2" fill="none"/>`;
/* ---- atmosphere kit: light, weather and small living things ---- */
const halo=(x,y,r,o=.6,g='halo')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${g})" opacity="${o}"/>`;
const moon=(x,y,R=30,o=.95)=>'<g class="pxs">'+halo(x,y,R*7,.6,'mhalo')+`<circle cx="${x}" cy="${y}" r="${R}" fill="#efe6d2" opacity="${o}"/><circle cx="${f(x-R*.3)}" cy="${f(y-R*.12)}" r="${f(R*.28)}" fill="#cfc8ba" opacity=".45"/><circle cx="${f(x+R*.28)}" cy="${f(y+R*.32)}" r="${f(R*.18)}" fill="#cfc8ba" opacity=".4"/><circle cx="${f(x+R*.36)}" cy="${f(y-R*.36)}" r="${f(R*.11)}" fill="#cfc8ba" opacity=".35"/></g>`;
/* shafts of light from (x,y), fanning around dir degrees (90 is straight down) */
function rays(x,y,n,len,spread,dir=90,seed=1,op=1){const r=rng(seed);let o=`<g opacity="${op}">`;for(let i=0;i<n;i++){const a=(dir+(n>1?i/(n-1)-.5:0)*spread+(r()-.5)*6)*Math.PI/180,w=.02+r()*.035,L=len*(.7+r()*.4);
  o+=`<path d="M${x} ${y}L${f(x+Math.cos(a-w)*L)} ${f(y+Math.sin(a-w)*L)}L${f(x+Math.cos(a+w)*L)} ${f(y+Math.sin(a+w)*L)}Z" fill="url(#rayg)" class="ray" style="animation-delay:-${f(r()*12)}s;animation-duration:${f(9+r()*8)}s"/>`}return o+'</g>'}
/* a soft horizontal band of air: mist lying in a valley, haze over a field */
const haze=(y,h,col,op=.3)=>{const id=`hz${Math.round(y)}_${Math.round(h)}`;return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset=".5" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient><rect x="0" y="${f(y-h/2)}" width="${W}" height="${h}" fill="url(#${id})"/>`};
function snow(seed,n,x0=0,x1=W,col='#f2f0f8',k=1){const r=rng(seed);n=PCAP(n,80,30);let o='';for(let i=0;i<n;i++){const z=r();o+=`<g opacity="${f(.35+z*.6)}"><circle cx="${f(x0+r()*(x1-x0))}" cy="${f(r()*100-40)}" r="${f((.9+z*2.6)*k)}" fill="${col}" class="snow" style="animation-delay:-${f(r()*20)}s;animation-duration:${f(11+(1-z)*14)}s"/></g>`}return o}
function steam(x,y,n=4,w=40,seed=1){const r=rng(seed);n=PCAP(n,8,4);let o='';for(let i=0;i<n;i++)o+=`<ellipse cx="${f(x+(r()-.5)*w*.5)}" cy="${y}" rx="${f(w*(.8+r()*.5))}" ry="${f(w*(.6+r()*.4))}" fill="url(#stm)" class="steam" style="transform-origin:${x}px ${y}px;animation-delay:-${f(i*7/n+r())}s;animation-duration:${f(6+r()*3)}s"/>`;return o}
function sparks(seed,x,y,w,n,col='#ffd38a'){const r=rng(seed);n=PCAP(n,16,8);let o='';for(let i=0;i<n;i++)o+=`<circle cx="${f(x+(r()-.5)*w)}" cy="${f(y-r()*20)}" r="${f(1+r()*1.8)}" fill="${col}" class="spark" style="animation-delay:-${f(r()*5)}s;animation-duration:${f(2.6+r()*2.8)}s"/>`;return o}
function leaves(seed,n,x0,x1,y0,cols){const r=rng(seed);n=PCAP(n,14,6);let o='';for(let i=0;i<n;i++)o+=`<ellipse cx="${f(x0+r()*(x1-x0))}" cy="${f(y0+r()*60)}" rx="${f(5+r()*4)}" ry="${f(2.5+r()*2)}" fill="${cols[i%cols.length]}" class="leaf" style="animation-delay:-${f(r()*14)}s;animation-duration:${f(11+r()*9)}s"/>`;return o}
const pk=s=>s.visits>=4?'night':s.visits>=2?'late':'dusk';
/* ================= dream layer: nature that turns quietly strange =================
 A library of slow, glowing, living patterns. Each helper returns SVG markup in the 1600 by 900 viewBox and is safe
 to call from any painter (the engine puts DDEFS in every scene). Motion is transform and opacity (one stroke-dashoffset
 for flowing light), capped counts, all off under reduced motion. The engine also lays A.dream(level) over a scene when its
 dream level is above 0 (n.dream, register({dream:{art:level}}), small worlds 2, or HS.lift). See PLUGIN.md. */
const DCOL=['#6ff7d8','#9dff9a','#b48cff','#ff8ad8','#ffd27a','#7ac8ff'];
const DNIGHT=['#6ff7d8','#7ac8ff','#b48cff'],DWARM=['#ffd27a','#ff8ad8','#9dff9a'];
const okc=c=>/^#[0-9a-f]{6}$/i.test(c)?c.toLowerCase():DCOL[0];
const gid=c=>'dg'+okc(c).slice(1);
const dgr=c=>{c=okc(c);return `<radialGradient id="${gid(c)}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".28" stop-color="${c}" stop-opacity=".32"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`};
const DDEFS=`<defs>${DCOL.map(dgr).join('')}</defs>`;
/* a gradient for any colour: built-in for DCOL, else carried with the markup */
const dfill=c=>{c=okc(c);return[`url(#${gid(c)})`,DCOL.includes(c)?'':`<defs>${dgr(c)}</defs>`]};
const dlv=(L)=>Math.max(0,Math.min(3,+L||0));
/* soft bloom of light that swells and settles */
function bloom(x,y,r,col='#ffd27a',o=.5){const[u,d]=dfill(col);return `${d}<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${r}" fill="${u}" class="dbl" style="animation-delay:-${f(((x*7+y)%11))}s"/></g>`}
/* bioluminescent specks: a bright core in a coloured glow, rising and fading (max 40) */
function biolum(seed,n,x0=0,x1=W,y0=300,y1=H,cols=DCOL.slice(0,3),size=1){const r=rng(seed);n=PCAP(Math.min(40,n|0),40,20);let o='',d='';cols.forEach(c=>{d+=dfill(c)[1]});
 for(let i=0;i<n;i++){const x=f(x0+r()*(x1-x0)),y=f(y0+r()*(y1-y0)),R=f((1.1+r()*2.3)*size),c=cols[i%cols.length];
  o+=`<g class="dbio" style="animation-delay:-${f(r()*14)}s;animation-duration:${f(9+r()*9)}s"><circle cx="${x}" cy="${y}" r="${f(R*7)}" fill="${dfill(c)[0]}"/><circle cx="${x}" cy="${y}" r="${R}" fill="#f6fff9"/></g>`}
 return d+o}
/* aurora: curtains of light that lean and breathe across the sky */
function aurora(seed,y=170,op=.5,cols=DNIGHT){const r=rng(seed);let o=`<g opacity="${op}">`;
 cols.slice(0,3).forEach((c,i)=>{c=okc(c);const id=`dau${seed|0}_${i}`,p=[r()*6.3,r()*6.3,r()*6.3],k=[.002+r()*.002,.006+r()*.004,.004+r()*.003],yb=y+i*38+r()*30;
  let top='',bot='';const pts=[];for(let x=-120;x<=W+120;x+=40){const b=yb+Math.sin(x*k[0]+p[0])*60+Math.sin(x*k[1]+p[1])*18,h=120+Math.sin(x*k[2]+p[2])*70+i*20;pts.push([x,b,h])}
  bot=pts.map(([x,b],j)=>`${j?'L':'M'}${f(x)} ${f(b)}`).join('');top=pts.reverse().map(([x,b,h])=>`L${f(x)} ${f(b-h)}`).join('');
  o+=`<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c}" stop-opacity="0"/><stop offset=".1" stop-color="${c}" stop-opacity=".8"/><stop offset=".45" stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`+
   `<g class="daur" style="animation-delay:-${f(r()*30)}s;animation-duration:${f(26+r()*14)}s"><path d="${bot}${top}Z" fill="url(#${id})"/></g>`});
 return o+'</g>'}
/* flowing light lines: threads of light that travel along a slow curve (max 6) */
function lightLines(seed,n=3,y0=320,y1=820,cols=DCOL,op=.6,w=2){const r=rng(seed);n=Math.min(6,n|0);let o=`<g opacity="${op}" fill="none" stroke-linecap="round">`;
 for(let i=0;i<n;i++){const c=okc(cols[i%cols.length]);let y=y0+r()*(y1-y0),d=`M-120 ${f(y)}Q${f(-20)} ${f(y+(r()-.5)*160)} ${f(100)} ${f(y)}`;
  for(let x=320;x<=W+240;x+=220){y=Math.max(y0-60,Math.min(y1+60,y+(r()-.5)*170));d+=`T${x} ${f(y)}`}
  const st=`animation-delay:-${f(r()*14)}s;animation-duration:${f(11+r()*9)}s`;
  o+=`<path d="${d}" stroke="${c}" stroke-width="${f(w*7)}" stroke-opacity=".1" stroke-dasharray="260 1440" class="dflow" style="${st}"/><path d="${d}" stroke="${c}" stroke-width="${w}" stroke-dasharray="170 1530" class="dflow" style="${st}"/>`}
 return o+'</g>'}
/* repeat any markup around a centre: n copies, every other one mirrored (no ids inside the markup) */
function kaleido(markup,n,cx=800,cy=450,mirror=true){n=Math.max(2,Math.min(24,n|0));let o='<g>';
 for(let i=0;i<n;i++)o+=`<g transform="translate(${cx} ${cy}) rotate(${f(i*360/n)})${mirror&&i%2?' scale(-1 1)':''} translate(${-cx} ${-cy})">${markup}</g>`;return o+'</g>'}
/* a mandala made of nature: petals, seeds and veins in rings, turning very slowly and breathing */
function mandala(cx,cy,R,n=12,cols=DCOL,seed=1,op=.4){const r=rng(seed);n=Math.max(4,Math.min(24,n|0));let w='';const L=3+Math.floor(r()*3);
 for(let k=0;k<L;k++){const rr=R*(.25+.75*(k+1)/L),c=okc(cols[k%cols.length]),t=r();
  if(t<.38)w+=`<ellipse cx="0" cy="${f(-rr*.68)}" rx="${f(rr*.09+3)}" ry="${f(rr*.27)}" fill="none" stroke="${c}" stroke-width="1.6"/>`;
  else if(t<.72)w+=`<path d="M0 ${f(-rr*.42)}Q${f(rr*.19)} ${f(-rr*.74)} 0 ${f(-rr)}Q${f(-rr*.19)} ${f(-rr*.74)} 0 ${f(-rr*.42)}Z" fill="${c}" fill-opacity=".13" stroke="${c}" stroke-width="1.2"/><path d="M0 ${f(-rr*.45)}L0 ${f(-rr*.95)}" stroke="${c}" stroke-width=".8" opacity=".6"/>`;
  else w+=`<circle cx="0" cy="${f(-rr)}" r="${f(2.4+rr*.025)}" fill="${c}"/><path d="M0 ${f(-rr*.3)}Q${f(rr*.08)} ${f(-rr*.62)} 0 ${f(-rr*.9)}" stroke="${c}" stroke-width="1" fill="none" opacity=".55"/>`}
 let o=`<g opacity="${op}" transform="translate(${cx} ${cy})"><g class="${r()<.5?'dspin':'dspinr'}"><g class="dbrm" style="animation-delay:-${f(r()*9)}s">`;
 for(let i=0;i<n;i++)o+=`<g transform="rotate(${f(i*360/n)})">${w}</g>`;
 o+=`<circle r="${f(R*.2)}" fill="none" stroke="${okc(cols[0])}" stroke-width="1" opacity=".5"/><circle r="${f(R*.06)}" fill="${dfill(cols[1]||cols[0])[0]}"/>`;
 return dfill(cols[1]||cols[0])[1]+o+'</g></g></g>'}
/* a seed head: dots on the golden angle, like a sunflower's face, turning and breathing (max 260) */
function phyllo(cx,cy,R,n=140,cols=DCOL,op=.35){n=Math.min(260,n|0);let o=`<g opacity="${op}" transform="translate(${cx} ${cy})"><g class="dspin"><g class="dbrm">`;
 for(let i=1;i<=n;i++){const a=i*2.39996,rr=R*Math.sqrt(i/n);o+=`<circle cx="${f(Math.cos(a)*rr)}" cy="${f(Math.sin(a)*rr)}" r="${f(1+2.6*i/n)}" fill="${okc(cols[i%cols.length])}"/>`}
 return o+'</g></g></g>'}
/* fractal branching: a tree, a root, a vein of frost or lightning in the leaf. Thick to thin, breathing (max 360 strokes) */
function fractal(seed,x,y,len,ang=-90,depth=6,col='#9dff9a',w=2,op=.5,spread=26){const r=rng(seed),P=Array.from({length:depth+1},()=>'');let cnt=0;
 const br=(x,y,l,a,d)=>{if(d>depth||l<2||cnt>360)return;cnt++;const rad=a*Math.PI/180,x2=x+Math.cos(rad)*l,y2=y+Math.sin(rad)*l;
  P[d]+=`M${f(x)} ${f(y)}Q${f((x+x2)/2+(r()-.5)*l*.22)} ${f((y+y2)/2+(r()-.5)*l*.22)} ${f(x2)} ${f(y2)}`;
  const k=r()<.28?3:2;for(let i=0;i<k;i++)br(x2,y2,l*(.64+r()*.14),a+(i-(k-1)/2)*spread*(.6+r()*.8)+(r()-.5)*10,d+1)};
 br(x,y,len,ang,0);col=okc(col);
 return `<g opacity="${op}" fill="none" stroke="${col}" stroke-linecap="round" class="dfr" style="animation-delay:-${f(r()*8)}s">`+P.map((d,i)=>d?`<path d="${d}" stroke-width="${f(w*(1-i/(depth+1))+.3)}"/>`:'').join('')+(P[0]?`<path d="${P[0]}${P[1]}" stroke-width="${f(w*6)}" stroke-opacity=".12"/>`:'')+'</g>'}
/* breathing rings: slow circles that open outward like a breath let go */
function breathe(cx,cy,r,col='#b48cff',n=3,op=.5){col=okc(col);let o=`<g opacity="${op}" fill="none" stroke="${col}">`;
 for(let i=0;i<n;i++)o+=`<circle cx="${cx}" cy="${cy}" r="${r}" stroke-width="${f(2.4-i*.5)}" class="dring" style="transform-origin:${cx}px ${cy}px;animation-delay:-${f(i*12/n)}s"/>`;return o+'</g>'}
/* the whole layer at a level: 1 a glow and a few specks, 2 aurora or a seed head and threads of light, 3 a slow mandala and branching light.
   o: {seed, space:'out'|'room'|'micro'|..., night, sx, sy (where the light is), cols} */
function dream(L,o={}){L=dlv(L);if(!L)return '';
 const seed=(o.seed|0)||7,r=rng(seed*31+L),sp=o.space||'out',out=sp=='out',mic=sp=='micro',night=!!o.night,cols=o.cols||(night||mic?DNIGHT:DWARM);
 const sx=o.sx!=null?+o.sx:800,sy=o.sy!=null?+o.sy:(out?520:450);
 let s='<g class="dream" pointer-events="none">';
 s+=bloom(sx,sy,240+L*70,cols[0],.1+L*.07);
 if(L>=2&&out&&!mic)s+=aurora(seed,110+r()*70,.16+L*.1,night?DNIGHT:['#ff8ad8','#ffd27a','#9dff9a']);
 if(L>=2&&mic)s+=phyllo(800,450,380,150,cols,.12+L*.03);
 if(L>=3)s+=mandala(800,out?250:450,out?270:400,12,cols,seed,.2);
 s+=lightLines(seed+3,L+(mic?1:0),mic?160:out?420:260,H-70,cols,.22+L*.12);
 if(L>=2)s+=breathe(sx,sy,200,cols[2]||cols[0],3,.14+.06*L);
 if(L>=3)s+=fractal(seed,-30,H+10,140,-58,6,cols[1],2.2,.32)+fractal(seed+1,W+30,H+10,140,-122,6,cols[0],2.2,.32);
 s+=biolum(seed+5,[0,10,20,32][L],0,W,mic?60:out?400:180,H-30,cols);
 return s+'</g>'}

/* ================= scenes ================= */
const ART={
 black:(s,n)=>`<rect width="${W}" height="${H}" fill="#000"/>`+(n.k=='wait'?`${SMKD}<g opacity=".3"><ellipse cx="800" cy="520" rx="72" ry="48" fill="url(#bksmk)" class="smk"/><ellipse cx="820" cy="520" rx="60" ry="44" fill="url(#bksmk)" class="smk" style="animation-delay:-5s"/></g>`:'')+(n.k=='door'?`<rect x="740" y="250" width="120" height="420" fill="#0e1026"/>${stars(30,21,0)}`.replace(/cy="0"/g,'cy="300"'):''),
 road:()=>{const p=PAL.night;let o=defs(p)+skyL(p,800,640)+milky(4)+stars(260,7,560)+ridge(11,560,90,p.far)+mist(560,.16,2)+haze(610,110,'#9aa0d0',.16)+ridge(12,640,50,p.mid)+halo(1240,600,26,.8)+`<rect x="1236" y="594" width="7" height="6" fill="#ffd690" opacity=".8"/>`+`<path d="M640 ${H} C700 760 760 660 792 600 L808 600 C842 660 900 760 960 ${H}Z" fill="#1d1c2a"/><path d="M700 ${H} C740 780 780 680 798 600" stroke="#2a2938" stroke-width="3" fill="none"/>`;
  [[880,860,1.4],[840,740,.95],[822,680,.66],[812,640,.46],[806,616,.32]].forEach(([x,y,k])=>o+=cairn(x,y,k*1.6,'#3c3a48','#9aa0c8'));
  o+=glyph(884,742,1.4,.45,'#b8bfe0');
  return o+grass(3,620,900,700,'#1a2019',10,40,1.4)+grass(4,760,900,300,'#121611',30,70,2.2)},
 gate:()=>{const p=PAL.dusk;return defs(p,cob)+skyL(p,700,560)+stars(40,3,300,.7)+ridge(21,470,120,p.far)+mist(500,.12,5)+ridge(22,560,40,p.mid)+trees(8,1080,1500,560,5,'#221f2a',.8)+house(560,430,.52,false,false)+barn(900,402,.48,false)+land(p,600)+grass(6,590,900,800,p.grass,8,36,1.3)+
  `<rect x="300" y="420" width="34" height="480" fill="#2a1f18"/><rect x="1266" y="420" width="34" height="480" fill="#2a1f18"/><rect x="270" y="396" width="1060" height="44" rx="6" fill="#3a2b20"/><path d="M280 400h1040" stroke="${p.lite}" stroke-width="2" opacity=".5"/><text x="800" y="427" text-anchor="middle" font-family="Alegreya,serif" font-style="italic" font-size="26" fill="#cfae84" opacity=".85">Let go, and go in.</text>`+
  [0,1,2,3,4].map(i=>`<rect x="334" y="${560+i*64}" width="932" height="16" fill="#3a2c22"/><path d="M334 ${561+i*64}h932" stroke="${p.lite}" stroke-width="1.5" opacity=".35"/>`).join('')+`<path d="M340 870L1260 570" stroke="#3a2c22" stroke-width="16"/>`+grass(7,800,900,260,'#151a14',30,80,2.2)},
 yard:(s)=>{const p=PAL[pk(s)];let o=defs(p,cob)+skyL(p,820,560)+stars(s.visits>=4?240:s.visits>=2?120:30,11,480)+(s.visits>=4?milky(9):'')+ridge(31,440,130,p.far)+mist(470,.12,7)+ridge(32,520,60,p.mid)+trees(14,960,1560,540,7,mix(p.mid,'#000000',.3),.9)+barn(1060,300,.95,true)+house(110,360,1.05,s.lamp||s.house,s.stove);
  o+=land(p,560)+grass(8,560,900,900,p.grass,6,30,1.2);
  if(s.visits>=1&&!s.stag)o+=stag(1480,560,.32,.6);
  o+=`<ellipse cx="430" cy="790" rx="300" ry="62" fill="url(#wat)"/>`+shimmer(5,180,640,750,840,14,p.lite)+cattails(9,140,340,800,14,'#141512','#2e2419',.8)+fire(860,700,.7,s.lit)+grass(10,780,900,320,'#0f120e',30,70,2)+cattails(13,1380,1600,900,8,'#0d0e0c','#221a12',1.2);
  return o},
 fire:(s)=>{const p=PAL[s.lit?'night':pk(s)];return defs(p)+skyL(p,800,620)+stars(220,5,500)+ridge(41,520,110,p.far)+mist(530,.12,8)+ridge(42,600,40,p.mid)+trees(15,0,520,620,4,'#0e0f15',1.2)+land(p,640)+grass(11,630,900,600,p.grass,6,26,1.2)+(s.lit?'':`<g transform="translate(330 760)"><path d="M0 0h200l-20-40h-160Z" fill="#3a2a1e"/><path d="M10 -40h180M20 -20h170" stroke="#5a4430" stroke-width="10"/><ellipse cx="260" cy="-6" rx="50" ry="18" fill="#8a7a52"/><path d="M232 -10q28 -14 56 0" stroke="#d8c890" stroke-width="2" fill="none" opacity=".5"/><g transform="translate(300 22) rotate(-4)"><rect x="-60" y="-8" width="120" height="16" rx="3" fill="#5e4a36"/><path d="M-58 -6h116" stroke="#a08664" stroke-width="1.5" opacity=".6"/><path d="M20 -8l8 8l-8 8" fill="#1c1410"/><path d="M-30 -14L70 -150" stroke="#8c7550" stroke-width="7" stroke-linecap="round"/><path d="M-28 -18L70 -150" stroke="#d8c49a" stroke-width="1.5" opacity=".5"/></g><g transform="translate(0 -70)"><rect x="-10" y="-6" width="220" height="12" rx="3" fill="#4a3828"/><path d="M10 0h40M60 0h30M100 0h50M160 0h24" stroke="#a88e6c" stroke-width="1.4" opacity=".55"/></g></g>`)+fire(800,770,2,s.lit,4)+glyph(1006,800,2.2,.38)+grass(12,820,900,240,'#0e110d',30,80,2.2)},
 barn:(s)=>{const g=`<linearGradient id="goatg" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#d9b88a"/><stop offset=".5" stop-color="#8a6a4c"/><stop offset="1" stop-color="#2e2219"/></linearGradient>`;let o=defs(PAL.dusk,g)+`<rect width="${W}" height="${H}" fill="#140e0a"/>`;const r=rng(17);
  for(let x=0;x<W;x+=46)o+=`<rect x="${x}" y="0" width="44" height="640" fill="${mix('#2a1d14','#3a2818',r())}"/><path d="M${x+10+r()*20} ${r()*200}v${200+r()*300}" stroke="#1a120c" stroke-width="2" opacity=".6"/>`;
  o+=`<rect y="0" width="${W}" height="70" fill="#0c0806"/><rect x="0" y="600" width="${W}" height="300" fill="#2a1e12"/><g class="lsway"><ellipse cx="1180" cy="300" rx="800" ry="560" fill="url(#warm)" class="pulse" opacity=".85"/></g>`;
  o+=`<g class="lsway"><path d="M1180 70V214" stroke="#0c0806" stroke-width="4"/><g class="flk" style="animation-duration:2.4s"><rect x="1158" y="214" width="44" height="64" rx="10" fill="#ffd690" opacity=".9"/><ellipse cx="1180" cy="250" rx="8" ry="16" fill="#fff4d0"/></g><path d="M1150 214h60M1150 280h60" stroke="#1a120c" stroke-width="7"/></g>`;
  o+=`<path d="M1040 70L760 640H900L1120 70Z" fill="#ffd690" opacity=".05"/><path d="M1250 70L1380 640H1480L1290 70Z" fill="#ffd690" opacity=".04"/><g transform="translate(330 70)"><path d="M-34 0q34 52 68 0Z" fill="#4a3622"/><path d="M-30 4q30 40 60 0" stroke="#7a5a3a" stroke-width="2" fill="none"/><path d="M-20 0q-4 -10 6 -10M14 0q4 -12 -4 -12" stroke="#2a1d14" stroke-width="3" fill="none"/></g>`+glyph(560,40,1.8,.42,'#c8a878');
  o+=grass(19,620,900,700,'#7a5a30',8,30,1.3)+grass(20,640,900,240,'#a07a40',8,24,1.1)+`<path d="M1300 640C1320 470 1580 460 ${W} 500V640Z" fill="#5a4426"/>`+grass(21,520,650,260,'#c09858',20,50,1.3).replace('<path','<path transform="translate(560 0) scale(.65 1)"');
  for(let i=0;i<26;i++)o+=`<circle cx="${f(900+r()*560)}" cy="${f(120+r()*420)}" r="${f(1+r()*1.6)}" fill="#ffe0a0" class="mote" style="animation-delay:-${f(r()*18)}s;animation-duration:${f(11+r()*9)}s"/>`;
  o+=goat(700,780,1.75)+`<g transform="translate(860 700)"><path d="M0 0h70l-8 90h-54Z" fill="#7a7a80"/><ellipse cx="35" cy="0" rx="35" ry="8" fill="${s.milk?'#f2ebdc':'#2a2a30'}"/><path d="M2 4l66 0" stroke="#cfcfd6" stroke-width="2" opacity=".6"/></g><g transform="translate(420 760)"><rect x="0" y="0" width="90" height="16" rx="4" fill="#3a2818"/><path d="M10 16l-8 70M80 16l8 70M45 16v70" stroke="#2a1c10" stroke-width="7"/></g>`;
  return o},
 water:(s,n)=>{const p=PAL[pk(s)];let o=defs(p)+skyL(p,800,520)+stars(s.visits>=2?160:40,9,430)+(s.visits>=2?moon(1180,140,18,.85):'')+ridge(51,450,140,p.far)+mist(470,.14,3)+ridge(52,520,50,p.mid)+trees(16,0,1600,560,14,mix(p.mid,'#000000',.35),.75);
  o+=`<path d="M0 560Q800 540 ${W} 566V${H}H0Z" fill="url(#wat)"/><ellipse cx="800" cy="600" rx="700" ry="40" fill="url(#sun)" opacity=".6"/>`;
  if(n.stag)o+=stag(1120,574,.55,.95)+`<g transform="translate(0 1148) scale(1 -1)" opacity=".22">${stag(1120,574,.55,1)}</g>`;
  o+=shimmer(7,0,1600,580,860,70,p.lite)+mist(600,.1,11,'#d8d0e4')+cattails(17,0,420,900,22,'#0e0f0d','#231a12',1.5)+cattails(18,1250,1600,900,18,'#0e0f0d','#231a12',1.4)+grass(22,860,900,200,'#0b0d0a',30,70,2);
  return o},
 ditch:(s,n)=>{const p=PAL[pk(s)>'d'?pk(s):'late'];const up=n.k=='gateup';let o=defs(p)+skyL(p,800,520)+stars(120,23,440)+ridge(61,460,150,p.far)+mist(480,.14,6)+ridge(62,540,60,p.mid)+trees(24,0,560,600,6,'#14141b',1)+trees(25,1040,1600,600,6,'#14141b',1)+land(p,600)+grass(26,590,900,700,p.grass,8,34,1.3);
  o+=`<path d="M560 ${H}C660 780 760 660 790 600H810C840 660 940 780 1040 ${H}Z" fill="url(#wat)"/>`+shimmer(9,640,960,640,890,30,p.lite);
  o+=`<g transform="translate(800 640)"><rect x="-120" y="-90" width="18" height="140" fill="#2a2018"/><rect x="102" y="-90" width="18" height="140" fill="#2a2018"/><rect x="-130" y="-104" width="260" height="20" fill="#3a2c20"/><rect x="-102" y="${up?-80:-40}" width="204" height="70" fill="#4a3826"/><path d="M-102 ${up?-60:-20}h204M-102 ${up?-40:0}h204" stroke="#2a2018" stroke-width="3"/><path d="M0 -104V-150" stroke="#2a2018" stroke-width="6"/><circle cx="0" cy="-160" r="26" fill="none" stroke="#3a2c20" stroke-width="6"/><path d="M-26 -160h52M0 -186v52" stroke="#3a2c20" stroke-width="4"/><path d="M-110 -100h220" stroke="${p.lite}" stroke-width="2" opacity=".4"/>${up?`<path d="M-100 -8q50 20 100 0t100 0" stroke="#e8e0f0" stroke-width="3" fill="none" class="shim"/>`:''}</g>`;
  return o+cattails(27,380,620,900,10,'#0d0e0c','#221a12',1.2)+cattails(28,1000,1240,900,10,'#0d0e0c','#221a12',1.2)+grass(29,840,900,220,'#0b0d0a',30,70,2)},
 creek:(s)=>{const p=PAL.late;let o=defs(p)+skyL(p,800,480)+stars(200,31,420)+ridge(71,380,200,p.far)+mist(420,.16,9)+ridge(72,500,110,p.mid)+spruces(32,0,1600,560,60,'#14151d',1.2)+land(p,600)+grass(33,600,900,500,p.grass,8,30,1.3);
  o+=`<path d="M720 560C700 640 520 700 460 ${H}H1100C1000 760 860 660 820 560Z" fill="url(#wat)"/>`;const r=rng(35);
  for(let i=0;i<14;i++){const x=520+r()*560,y=620+r()*260,k=.5+(y-600)/300;o+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(30*k+r()*20)}" ry="${f(14*k)}" fill="#1c1b22"/><path d="M${f(x-24*k)} ${f(y-6*k)}q${f(24*k)} ${f(-12*k)} ${f(48*k)} 0" stroke="${p.lite}" stroke-width="2" fill="none" opacity=".45"/><path d="M${f(x-40*k)} ${f(y+8*k)}q${f(40*k)} ${f(8*k)} ${f(80*k)} 0" stroke="#f0ecf6" stroke-width="2.5" fill="none" class="shim" style="animation-duration:${f(1.5+r())}s;animation-delay:-${f(r()*2)}s"/>`}
  o+=`<ellipse cx="1020" cy="826" rx="88" ry="30" fill="#24222a"/><path d="M950 818q70 -26 140 0" stroke="${p.lite}" stroke-width="2.5" fill="none" opacity=".55"/>`+glyph(1022,818,1.6,.42,'#c8c0dc');
  return o+shimmer(36,520,1080,600,890,40,'#e8e2f0')+spruces(37,0,300,900,4,'#0a0b0f',3)+spruces(38,1320,1600,900,4,'#0a0b0f',3)},
 house:(s)=>{const p=PAL[pk(s)];return defs(p,cob)+skyL(p,700,560)+stars(s.visits>=2?140:30,41,380)+ridge(81,420,100,p.far)+mist(430,.12,4)+trees(42,1180,1600,520,4,'#141319',1.2)+land(p,520)+house(300,160,2.5,s.lamp||s.doorOpen,s.stove,43)+(s.doorOpen?`<path d="M990 670V500Q990 420 1070 420Q1150 420 1150 500V670" fill="#ffcc78" opacity=".9"/><ellipse cx="1070" cy="560" rx="400" ry="260" fill="url(#warm)" class="pulse"/>`:'')+grass(44,640,900,700,p.grass,10,40,1.4)+grass(45,800,900,240,'#0d100c',30,80,2.2)},
 inside:(s)=>{const dark=!s.lamp&&!s.stove;let o=defs(PAL.night,`<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a1e"/><stop offset="1" stop-color="#5c4532"/></linearGradient>`)+`<rect width="${W}" height="${H}" fill="url(#wall)"/><path d="M0 0Q800 90 ${W} 0V60Q800 140 0 60Z" fill="#241910"/>`;const r=rng(51);
  for(let i=0;i<40;i++)o+=`<path d="M${f(r()*W)} ${f(100+r()*560)}q${f(20+r()*40)} ${f(-6+r()*12)} ${f(60+r()*80)} 0" stroke="#6a5038" stroke-width="2" fill="none" opacity=".35"/>`;
  o+=`<path d="M960 520V300Q960 210 1100 210Q1240 210 1240 300V520Z" fill="#0d1027"/>${stars(30,52,600)}`.replace(/<circle cx="(\d+\.?\d*)" cy="(\d+\.?\d*)"/g,(m,a,b)=>`<circle cx="${f(970+a/W*260)}" cy="${f(220+b/600*290)}"`)+`<path d="M1100 210V520M960 360H1240" stroke="#2a1d12" stroke-width="8"/><path d="M950 524H1250" stroke="#2a1d12" stroke-width="14"/>`;
  o+=`<rect y="700" width="${W}" height="200" fill="#20160e"/>`;for(let i=0;i<9;i++)o+=`<path d="M0 ${700+i*24}H${W}" stroke="#2c2016" stroke-width="2"/>`;
  o+=`<g transform="translate(150 360)"><rect x="40" y="-360" width="34" height="380" fill="#121010"/><rect x="0" y="40" width="240" height="240" rx="10" fill="#151213"/><rect x="0" y="20" width="240" height="30" rx="6" fill="#1e1a1a"/><path d="M20 280v60M220 280v60" stroke="#121010" stroke-width="14"/><rect x="40" y="110" width="160" height="90" rx="8" fill="#0a0808"/>${s.stove?`<ellipse cx="120" cy="160" rx="420" ry="300" fill="url(#warm)" class="pulse"/><rect x="56" y="140" width="128" height="10" rx="5" fill="#ffae55" class="pulse"/><rect x="56" y="164" width="128" height="10" rx="5" fill="#f07a35" class="pulse"/>`:''}<path d="M4 24H236" stroke="${s.stove?'#f0a060':'#3a3436'}" stroke-width="3" opacity=".6"/></g>`;
  o+=`<g transform="translate(420 620)"><rect width="130" height="90" rx="4" fill="#2a1c12"/><path d="M0 4h130" stroke="#6a5038" stroke-width="2" opacity=".6"/>${[0,1,2,3].map(i=>`<ellipse cx="${22+i*29}" cy="-4" rx="15" ry="11" fill="#5a4838"/><ellipse cx="${22+i*29}" cy="-4" rx="7" ry="5" fill="#8a7258"/>`).join('')}</g>`;
  o+=`<path d="M420 640H1160L1200 668H380Z" fill="#4e3624"/><rect x="380" y="668" width="820" height="20" fill="#3a2818"/><path d="M420 688v160M1160 688v160M500 688v130M1080 688v130" stroke="#2a1c10" stroke-width="18"/><path d="M420 642H1160" stroke="#a07850" stroke-width="2" opacity="${dark?.2:.6}"/>`;
  o+=s.letterOpen?`<g transform="translate(600 628) rotate(-4)"><rect x="0" y="0" width="120" height="16" fill="#e8dcc0"/><rect x="10" y="-6" width="110" height="10" fill="#d8ccb0"/></g>`:`<g transform="translate(610 620) rotate(-6)"><rect width="110" height="26" fill="#e9ddc2"/><path d="M0 0L55 16L110 0" stroke="#b8a888" stroke-width="2" fill="none"/></g>`;
  o+=`<g transform="translate(860 520)"><ellipse cx="0" cy="118" rx="36" ry="10" fill="#2a2018"/><path d="M-26 118Q-30 80 0 70Q30 80 26 118Z" fill="#6a4a2a"/><path d="M-16 70Q-28 30 -10 -8H10Q28 30 16 70Z" fill="${s.lamp?'#fff0c8':'#8a8890'}" opacity="${s.lamp?.55:.35}"/>${s.lamp?`<ellipse cx="0" cy="40" rx="560" ry="400" fill="url(#warm)" class="pulse"/><ellipse class="flk" cx="0" cy="40" rx="7" ry="18" fill="#ffd27a"/>`:''}</g>`;
  o+=`<g transform="translate(1060 642)"><ellipse cx="0" cy="0" rx="40" ry="7" fill="#1a120a" opacity=".6"/><path d="M-30 0V-62Q-30 -74 -20 -76H20Q30 -74 30 -62V0Z" fill="#d8c8a0" opacity=".2"/><path d="M-28 -2V-40Q0 -46 28 -40V-2Z" fill="#e8d4a8" opacity=".75"/><path d="M-28 -40Q0 -50 28 -40" stroke="#fff0d0" stroke-width="2" fill="none" opacity=".6"/>${[[-14,-20,4],[6,-28,3],[14,-12,5],[-4,-10,2.5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#a08860" stroke-width="1.2" opacity=".7"/>`).join('')}<path d="M-32 -76Q0 -88 32 -76L28 -64Q0 -70 -28 -64Z" fill="#8a6a4a"/><path d="M-30 -66H30" stroke="#5a4028" stroke-width="3"/><path d="M-30 -60V-4" stroke="#fff" stroke-width="2" opacity=".18"/></g>`;
  if(dark)o+=`<rect width="${W}" height="${H}" fill="#05060e" opacity=".55"/><ellipse cx="1100" cy="560" rx="420" ry="300" fill="url(#cool)" opacity=".5"/>`;
  return o},
 garden:(s,n)=>{const p=PAL[pk(s)=='dusk'?'late':pk(s)];let o=defs(p)+skyL(p,700,520)+stars(160,61,400)+`<circle cx="1300" cy="170" r="34" fill="#efe8d6" opacity=".9"/><circle cx="1300" cy="170" r="140" fill="url(#cool)"/>`+ridge(91,450,120,p.far)+mist(470,.14,12)+`<path d="M900 ${H}V560C1000 440 1400 400 ${W} 470V${H}Z" fill="${p.hill}"/>`+grass(62,440,700,300,p.grass,8,26,1.2).replace('<path','<path clip-path="url(#hc)"');
  o=o.replace('</defs>',`<clipPath id="hc"><path d="M900 ${H}V560C1000 440 1400 400 ${W} 470V${H}Z"/></clipPath></defs>`);
  o+=`<g transform="translate(1200 520)"><path d="M-110 120V10Q-110 -90 0 -90Q110 -90 110 10V120Z" fill="#2a2830"/><path d="M-80 120V20Q-80 -60 0 -60Q80 -60 80 20V120Z" fill="${n.k=='cellarfelt'||s.cellar?'#3a2818':'#2e2016'}"/><path d="M-80 30H80M-80 70H80M0 -60V120" stroke="#1a120c" stroke-width="4"/><circle cx="50" cy="60" r="5" fill="#8a7a5a"/><path d="M-104 0Q-104 -84 0 -84Q104 -84 104 0" stroke="${p.lite}" stroke-width="2" fill="none" opacity=".4"/></g>`;
  o+=`<path d="M0 560Q500 540 900 570V${H}H0Z" fill="${p.ground}"/>`;
  for(let i=0;i<7;i++){const x0=40+i*120,x1=-300+i*260;o+=`<path d="M${x0} 570Q${(x0+x1)/2-40} 740 ${x1} ${H}" stroke="#2a2018" stroke-width="${10+i*6}" fill="none" opacity=".7"/>`}
  const r=rng(63);for(let i=0;i<14;i++){const x=80+r()*760,y=620+r()*260,k=.5+(y-600)/300;o+=`<path d="M${f(x)} ${f(y)}q${f(30*k)} ${f(-30*k)} ${f(70*k)} ${f(-10*k)}t${f(60*k)} ${f(10*k)}" stroke="#2c2a1e" stroke-width="${f(3*k)}" fill="none"/>`+(r()<.5?`<ellipse cx="${f(x+40*k)}" cy="${f(y)}" rx="${f(26*k)}" ry="${f(18*k)}" fill="#8a5a30"/><path d="M${f(x+20*k)} ${f(y-8*k)}q${f(20*k)} ${f(-10*k)} ${f(40*k)} 0" stroke="${p.lite}" stroke-width="2" fill="none" opacity=".5"/>`:'')}
  o+=`<g fill="none" stroke="#1c1a16" stroke-width="5"><path d="M180 600L240 420L300 600M240 420L230 600"/><path d="M560 590L610 440L660 590"/></g>`;
  o+=`<g transform="translate(720 610) rotate(14)"><path d="M0 0V180" stroke="#5a4630" stroke-width="8" stroke-linecap="round"/><path d="M-18 180h36M-18 180v50M-6 180v54M6 180v54M18 180v50" stroke="#8a8e96" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M-14 -6h28" stroke="#5a4630" stroke-width="8" stroke-linecap="round"/></g>`+motes(65,80,860,640,880,10,'#e8e4f4').replace(/class="mote"/g,'class="tw"');
  o+=`<g transform="translate(1010 800)"><ellipse cx="0" cy="40" rx="150" ry="22" fill="#000" opacity=".3"/><path d="M-140 40Q-110 -40 -20 -56Q70 -60 130 -10Q150 20 140 40Z" fill="#3a2a1c"/>${[...Array(16)].map((_,i)=>`<path d="M${-120+i*15} ${f(20-Math.sin(i/15*3.1)*60)}l${(i%3-1)*14} -12" stroke="${i%2?'#8a7040':'#5a6a3a'}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`).join('')}<path d="M-100 -20Q-20 -66 90 -30" stroke="${p.lite}" stroke-width="2" fill="none" opacity=".35"/><g opacity=".5"><ellipse class="smk" cx="-20" cy="-60" rx="18" ry="12" fill="#c8c0d8"/><ellipse class="smk" style="animation-delay:-4s" cx="30" cy="-56" rx="14" ry="10" fill="#c8c0d8"/><ellipse class="smk" style="animation-delay:-7s" cx="0" cy="-64" rx="16" ry="11" fill="#c8c0d8"/></g></g>`;
  if(n.k=='potatoes2')for(let i=0;i<7;i++)o+=`<ellipse cx="${f(380+r()*180)}" cy="${f(800+r()*50)}" rx="${f(16+r()*8)}" ry="${f(12+r()*4)}" fill="#a08460"/>`;
  return o+grass(64,820,900,260,'#0c0e0b',30,70,2)},
 cellar:()=>{let o=defs(PAL.late)+`<rect width="${W}" height="${H}" fill="#0d0b09"/>`;const r=rng(71);
  for(let y=0;y<H;y+=46)for(let x=(y/46%2)*40-40;x<W;x+=84)o+=`<rect x="${f(x+r()*6)}" y="${f(y+r()*4)}" width="${f(74+r()*6)}" height="40" rx="10" fill="${mix('#1c1712','#2a221a',r())}"/>`;
  o+=`<path d="M640 0H960L1060 ${H}H540Z" fill="#8a7a9a" opacity=".1" filter="url(#soft)"/><rect x="700" y="0" width="200" height="120" fill="#4c3e5e"/><rect x="680" y="120" width="240" height="34" rx="6" fill="#2a241e"/><path d="M684 122h232" stroke="#9a8ab0" stroke-width="2" opacity=".5"/>`+glyph(800,146,1.5,.5,'#c8bedc')+`<ellipse cx="800" cy="300" rx="420" ry="360" fill="url(#cool)" opacity=".5"/>`;
  for(let i=0;i<5;i++)o+=`<rect x="${640-i*40}" y="${180+i*90}" width="${320+i*80}" height="20" fill="#2e2620"/><path d="M${640-i*40} ${180+i*90}h${320+i*80}" stroke="#9a8ab0" stroke-width="2" opacity="${.5-i*.08}"/>`;
  [[60,200],[60,420],[1180,200],[1180,420]].forEach(([x,y])=>{o+=`<rect x="${x}" y="${y+120}" width="360" height="14" fill="#2e2216"/>`;for(let j=0;j<6;j++){const h=70+r()*40,c=['#7a4a2a','#a8783a','#5a6a3a','#8a3a2a'][j%4];o+=`<rect x="${x+10+j*58}" y="${f(y+120-h)}" width="44" height="${f(h)}" rx="8" fill="${c}" opacity=".55"/><path d="M${x+22+j*58} ${f(y+126-h)}v${f(h-20)}" stroke="#d8d0e8" stroke-width="3" opacity="${x>600?.35:.2}"/>`}});
  o+=`<g transform="translate(120 700)"><rect width="300" height="150" fill="#2a2016"/><path d="M0 50h300M0 100h300" stroke="#1a140e" stroke-width="4"/><ellipse cx="150" cy="0" rx="150" ry="16" fill="#6a5a40"/></g><g transform="translate(1040 790)"><ellipse cx="0" cy="66" rx="80" ry="14" fill="#000" opacity=".4"/><path d="M-62 -40Q-74 20 -54 66H54Q74 20 62 -40Z" fill="#6a5a48"/><path d="M-62 -40Q-74 20 -54 66" stroke="#b8a888" stroke-width="2" fill="none" opacity=".35"/><ellipse cx="0" cy="-40" rx="62" ry="13" fill="#3a3028"/><ellipse cx="0" cy="-42" rx="50" ry="9" fill="#5a7a58" opacity=".6"/><ellipse cx="6" cy="-52" rx="26" ry="12" fill="#5a5450"/><path d="M-60 -10Q0 0 60 -10" stroke="#3a3028" stroke-width="4" fill="none"/><path d="M-30 -32V50" stroke="#d8d0e8" stroke-width="3" opacity=".2"/></g><g transform="translate(1200 760)">${[0,1,2].map(i=>`<ellipse cx="${60+i*90}" cy="40" rx="48" ry="38" fill="#8a5a2c"/><path d="M${30+i*90} 20q30 -18 60 0" stroke="#d8b080" stroke-width="2" fill="none" opacity=".5"/>`).join('')}</g>`;
  return o},
 range:(s,n)=>{const p=PAL[pk(s)=='dusk'?'late':pk(s)];let o=defs(p)+skyL(p,900,540)+stars(140,81,420)+moon(1340,170,20,.9)+ridge(101,440,110,p.far)+mist(470,.14,13)+haze(520,90,p.lite,.14)+ridge(102,520,40,p.mid)+trees(82,0,1600,560,12,'#121219',.8)+land(p,560)+grass(83,560,900,1000,p.grass,6,30,1.2);
  const bale=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="-90" y="-110" width="180" height="120" rx="12" fill="#6a5a36"/>${grass(84,-100,10,90,'#8a7848',6,18,1.2).replace('<path','<path transform="translate(-90 0) scale(.11 1)"')}<circle cx="0" cy="-50" r="44" fill="none" stroke="#c8b898" stroke-width="5" opacity=".6"/><circle cx="0" cy="-50" r="24" fill="none" stroke="#9a4a3a" stroke-width="6" opacity=".7"/><circle cx="0" cy="-50" r="7" fill="#c8b898" opacity=".7"/></g>`;
  o+=bale(1000,600,.6)+bale(560,660,1);
  if(n.stag)o+=stag(1220,590,.62,.95);
  if(s.stag=='taken'&&n.k=='stagtake')o+=mist(590,.25,14,'#dcd6e6');
  o+=`<ellipse cx="800" cy="860" rx="260" ry="40" fill="#3a3a30" opacity=".5"/>`;
  if(n.held)o+=`<g transform="translate(260 0)"><path d="M120 120C20 300 20 600 140 900" stroke="#3a2618" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M120 120C20 300 20 600 140 900" stroke="#8a6a44" stroke-width="3" fill="none" opacity=".6"/><path d="M120 120L${n.k=='stagdraw'?320:150} 520L140 900" stroke="#d8d0c0" stroke-width="2" fill="none"/>${n.k=='stagdraw'?`<path d="M320 520L${1220-260} 520" stroke="#c8b890" stroke-width="4"/><path d="M${1220-262} 512l24 8l-24 8Z" fill="#9a9aa2"/>`:''}</g>`;
  else if(!s.bow)o+=`<g transform="translate(1330 470)"><rect x="-8" y="0" width="16" height="430" fill="#2a2018"/><path d="M-30 40C-80 120 -80 260 -30 340" stroke="#4a3220" stroke-width="10" fill="none"/><path d="M-30 40V340" stroke="#d8d0c0" stroke-width="1.5"/><rect x="10" y="60" width="30" height="140" rx="10" fill="#3a2a1c"/><path d="M18 60l-6 -40M26 60l0 -44M34 60l6 -40" stroke="#c8b890" stroke-width="2"/></g>`;
  return o+grass(85,820,900,300,'#0c0e0b',30,80,2.2)},
 butch:(s)=>{let o=defs(PAL.night,`<pattern id="mesh" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0H10M0 0V10" stroke="#8aa0b8" stroke-width=".7" opacity=".35"/></pattern>`)+`<rect width="${W}" height="${H}" fill="#0e1318"/>`;const r=rng(91);
  for(let x=0;x<W;x+=60)o+=`<rect x="${x}" y="0" width="58" height="700" fill="${mix('#151c22','#1d252c',r())}"/>`;
  o+=`<rect x="980" y="160" width="460" height="360" fill="#1e2c3c"/><rect x="980" y="160" width="460" height="360" fill="url(#mesh)"/><path d="M1210 160V520M980 340H1440" stroke="#10161c" stroke-width="10"/><ellipse cx="1210" cy="420" rx="700" ry="460" fill="url(#cool)" opacity=".55"/>`;
  o+=`<rect y="0" width="${W}" height="80" fill="#0a0d10"/><rect x="0" y="80" width="${W}" height="36" fill="#241c16"/><circle cx="600" cy="140" r="22" fill="none" stroke="#5a5a62" stroke-width="6"/><path d="M600 162V340" stroke="#8a7a62" stroke-width="4"/><path d="M500 340H700M520 340l-20 40M680 340l20 40" stroke="#6a6e78" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M500 336H700" stroke="#c8d4e0" stroke-width="2" opacity=".5"/>`;
  if(s.stag=='taken')o+=`<path d="M540 380C520 480 540 620 600 680C660 620 680 480 660 380Z" fill="#cfd2d8" opacity=".55"/><path d="M560 400C550 500 560 600 600 650" stroke="#e8ecf0" stroke-width="2" fill="none" opacity=".5"/>`;
  o+=`<rect x="140" y="230" width="320" height="10" fill="#2a2018"/>`;[[170,'M0 0h10v40c20 10 30 40 20 80l-30 -20Z'],[240,'M0 0h10v40c14 30 14 70 0 100l-10 -30Z'],[310,'M0 0h10v40l40 50l-50 10Z'],[400,'M0 0h10v40h40v80h-50Z']].forEach(([x,d])=>o+=`<g transform="translate(${x} 240)"><rect x="-2" y="0" width="14" height="40" fill="#2a1c12"/><path d="${d}" fill="#7a8692"/><path d="${d}" stroke="#d0dce8" stroke-width="1.5" fill="none" opacity=".5"/></g>`);
  o+=`<rect y="700" width="${W}" height="200" fill="#12171c"/><path d="M200 640H1100L1140 668H160Z" fill="#9aa2a8"/><rect x="160" y="668" width="980" height="22" fill="#5a6066"/><path d="M220 690v170M1080 690v170" stroke="#2a3036" stroke-width="20"/><g transform="translate(1280 640)"><rect width="150" height="200" rx="18" fill="#2a2420"/><path d="M0 50h150M0 150h150" stroke="#4a3c30" stroke-width="6"/><ellipse cx="75" cy="0" rx="75" ry="14" fill="#e8e6e0"/></g>`;
  o+=`<rect x="30" y="120" width="70" height="580" fill="#2a1f18"/><path d="M100 120V700" stroke="#0a0d10" stroke-width="4"/>`;for(let i=0;i<9;i++)o+=`<path d="M${50+(i%2)*6} ${170+i*56}v${f(28+r()*14)}" stroke="#0c0806" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M${49+(i%2)*6} ${170+i*56}v${f(20+r()*8)}" stroke="#c87a3a" stroke-width="1" opacity=".35"/>`;
  return o+mist(600,.08,15,'#c8d8e8')},
 end:(s)=>{const p=PAL.night;return defs(p,cob)+skyL(p,800,560)+milky(19)+stars(320,13,560)+ridge(111,460,140,p.far)+mist(480,.14,16)+ridge(112,540,60,p.mid)+trees(17,1000,1600,560,6,'#0c0d14',.9)+stag(1440,560,.32,.7)+land(p,580)+house(240,380,.95,true,true)+fire(1000,720,.6,true,6)+grass(18,580,900,900,p.grass,6,30,1.2)+grass(19,820,900,280,'#080a08',30,80,2.2)},
 same:(s)=>{const n=view(s.resume||'yard');return ART[n.art](s,n)+`<rect width="${W}" height="${H}" fill="#05060c" opacity=".35"/>`},
 chapter:()=>{const p=PAL.night;return defs(p)+`<rect width="${W}" height="${H}" fill="#05060c"/>`+haze(760,260,'#3a3f78',.4)+milky(23)+stars(400,29,900)+ridge(121,760,60,'#07080d')+halo(1180,742,40,.7)}
};


/* ================= going inside: the small worlds =================
 dusk violet, ember gold and sage, shifted toward bioluminescence. Translucent membranes, glowing threads,
 slow drifting particles. n.d: 0 arriving, 1 learning, 2 becoming. */
const MIC=new Set(['mstarter','msoil','mbrine','mmilk','mcompost']);
const IRIS=`<g class="iris"><circle cx="800" cy="450" r="2000" fill="none" stroke="#05040a" stroke-width="2800"/><circle cx="800" cy="450" r="602" fill="none" stroke="#f0d8a8" stroke-width="3" opacity=".45"/></g>`;
let MG='#ffd88a'; /* the glow colour of the small world being painted */
const mdefs=(bg,glow,extra='')=>(MG=glow,`<defs><radialGradient id="mbg" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="${bg[0]}"/><stop offset=".55" stop-color="${bg[1]}"/><stop offset="1" stop-color="${bg[2]}"/></radialGradient>
<radialGradient id="mgl"><stop offset="0" stop-color="${glow}" stop-opacity=".9"/><stop offset=".4" stop-color="${glow}" stop-opacity=".22"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
<radialGradient id="mcell" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".6" stop-color="${glow}" stop-opacity=".1"/><stop offset=".9" stop-color="${glow}" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity=".42"/></radialGradient>
<radialGradient id="mlens" gradientUnits="userSpaceOnUse" cx="800" cy="450" r="830"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".64" stop-color="#000" stop-opacity="0"/><stop offset=".86" stop-color="#05040a" stop-opacity=".6"/><stop offset="1" stop-color="#05040a" stop-opacity=".95"/></radialGradient>
<filter id="mbl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="msf" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>${extra}</defs>`);
/* the ground of a small world: deep, slow, out-of-focus lights far behind, and a web of light like sun through water */
const mbase=bl=>{const r=rng(Math.round(bl[0][0]*3+bl[0][1]+bl.length*7));let o=`<rect width="${W}" height="${H}" fill="url(#mbg)"/>`+bl.map(([x,y,r,o])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#mgl)" opacity="${o}"/>`).join('');
 for(let i=0;i<8;i++)o+=`<circle cx="${f(r()*W)}" cy="${f(r()*H)}" r="${f(30+r()*80)}" fill="url(#mgl)" opacity="${f(.12+r()*.22)}" class="mdr" style="${anim(r,14,12)}"/>`;
 for(let g=0;g<2;g++){let d='';for(let i=0;i<7;i++){let x=r()*W,y=r()*H;d+=`M${f(x)} ${f(y)}`;for(let k=0;k<3;k++){const nx=x+(r()-.5)*520,ny=y+(r()-.5)*320;d+=`Q${f((x+nx)/2+(r()-.5)*220)} ${f((y+ny)/2+(r()-.5)*220)} ${f(nx)} ${f(ny)}`;x=nx;y=ny}}
  o+=`<path d="${d}" stroke="${MG}" stroke-width="${g?1.2:2.4}" fill="none" stroke-opacity="${g?.16:.08}" stroke-linecap="round" class="caus" style="animation-delay:-${g*5}s;animation-duration:${11+g*4}s"/>`}
 for(let i=0;i<16;i++){const x=f(r()*W),y=f(r()*H);o+=`<g class="mpulse" style="${anim(r,8,4)}"><circle cx="${x}" cy="${y}" r="${f(10+r()*12)}" fill="url(#mgl)" opacity=".7"/><circle cx="${x}" cy="${y}" r="${f(1.2+r()*1.6)}" fill="#fffaf0"/></g>`}
 return o};
/* the lens: dark rim, soft foreground bokeh drifting near the edge, a faint split of colour at the glass, one glint */
const mlens=`<rect width="${W}" height="${H}" fill="url(#mlens)"/><g class="bokeh"><circle cx="330" cy="150" r="110" fill="url(#mgl)" opacity=".2"/><circle cx="1290" cy="770" r="140" fill="url(#mgl)" opacity=".16"/></g><g class="bokeh" style="animation-delay:-11s;animation-duration:29s"><circle cx="1330" cy="180" r="70" fill="url(#mgl)" opacity=".2"/><circle cx="260" cy="700" r="90" fill="url(#mgl)" opacity=".18"/></g><circle cx="796" cy="450" r="697" fill="none" stroke="#ff8ac8" stroke-opacity=".08" stroke-width="5"/><circle cx="804" cy="450" r="697" fill="none" stroke="#8afff0" stroke-opacity=".08" stroke-width="5"/><circle cx="800" cy="450" r="700" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="2"/><path d="M262 180A610 610 0 0 1 520 -8" stroke="#fff" stroke-opacity=".16" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const anim=(r,a,b)=>`animation-delay:-${f(r()*a)}s;animation-duration:${f(b+r()*b)}s`;
function cells(seed,n,a,r0,r1,col,o={}){const r=rng(seed);let s='';for(let i=0;i<n;i++){const x=f(a[0]+r()*(a[2]-a[0])),y=f(a[1]+r()*(a[3]-a[1])),R=r0+r()*(r1-r0),sx=o.ov?1.2+r()*.2:1;let bud='';
  if(o.bud&&r()<.55){const an=r()*6.28;bud=`<circle cx="${f(Math.cos(an)*R*sx*.98)}" cy="${f(Math.sin(an)*R*.9)}" r="${f(R*.42)}" fill="url(#mcell)" stroke="${col}" stroke-opacity=".55" stroke-width="1.5"/>`}
  s+=`<g transform="translate(${x} ${y})"><g class="${o.cls||'mbob'}" style="${anim(r,12,8)}"><ellipse rx="${f(R*sx)}" ry="${f(R)}" fill="url(#mcell)" stroke="${col}" stroke-opacity=".6" stroke-width="${f(1+R/40)}"/>${o.nuc===0?'':`<ellipse cx="${f(R*.15)}" cy="${f(-R*.1)}" rx="${f(R*.3)}" ry="${f(R*.22)}" fill="${col}" opacity=".26"/>`}${bud}<ellipse cx="${f(-R*.35*sx)}" cy="${f(-R*.45)}" rx="${f(R*.22)}" ry="${f(R*.09)}" fill="#fff" opacity=".18"/></g></g>`}return s}
function bubs(seed,n,a,r0,r1,col,cls='mrise'){const r=rng(seed);n=PCAP(n,60,24);let s='';for(let i=0;i<n;i++){const x=a[0]+r()*(a[2]-a[0]),y=a[1]+r()*(a[3]-a[1]),R=r0+r()*(r1-r0);s+=`<g class="${cls}" style="${anim(r,24,14)}"><circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="url(#mcell)" stroke="${col}" stroke-opacity=".5"/><ellipse cx="${f(x-R*.35)}" cy="${f(y-R*.4)}" rx="${f(R*.26)}" ry="${f(R*.12)}" fill="#fff" opacity=".26"/></g>`}return s}
function rods(seed,n,a,col,len,o={}){const r=rng(seed);let s='';for(let i=0;i<n;i++){const x=a[0]+r()*(a[2]-a[0]),y=a[1]+r()*(a[3]-a[1]),an=r()*6.28,l=len*(.6+r()*.7),dx=Math.cos(an)*l/2,dy=Math.sin(an)*l/2;
  if(o.chain){let c='';const k=4+Math.floor(r()*5),rr=len*.22;for(let j=0;j<k;j++)c+=`<circle cx="${f(x+Math.cos(an)*j*rr*2+Math.sin(j*.9)*rr*.6)}" cy="${f(y+Math.sin(an)*j*rr*2)}" r="${f(rr)}" fill="${col}" fill-opacity=".25" stroke="${col}" stroke-opacity=".8" stroke-width="1.5"/>`;s+=`<g class="mdr" style="${anim(r,14,9)}">${c}</g>`}
  else s+=`<path class="mdr" style="${anim(r,14,9)}" d="M${f(x-dx)} ${f(y-dy)}L${f(x+dx)} ${f(y+dy)}" stroke="${col}" stroke-width="${f(len*.28)}" stroke-linecap="round" opacity="${f(.45+r()*.45)}"/>`}return s}
function hyph(seed,n,a,col,w=2,lit=1,lc='#fff6dc'){const r=rng(seed);let base='',glow='';for(let i=0;i<n;i++){let x=a[0]+r()*(a[2]-a[0]),y=a[1]+r()*(a[3]-a[1]),an=r()*6.28,d=`M${f(x)} ${f(y)}`;
  for(let k=0;k<5;k++){an+=(r()-.5)*1.4;const L=40+r()*90,cx=x+Math.cos(an)*L*.5+(r()-.5)*30,cy=y+Math.sin(an)*L*.5+(r()-.5)*30;x+=Math.cos(an)*L;y+=Math.sin(an)*L;d+=`Q${f(cx)} ${f(cy)} ${f(x)} ${f(y)}`}
  base+=`<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" opacity=".4" stroke-linecap="round"/>`;if(lit)glow+=`<path d="${d}" stroke="${lc}" stroke-width="${f(w*.7)}" fill="none" class="mpulse" style="${anim(r,6,3)}" stroke-linecap="round"/>`}
  return `<g filter="url(#msf)" opacity=".7">${base}</g>${base}${glow}`}
const ring=(n,R,inner,cls='mspin')=>{let s=`<g class="${cls}">`;for(let i=0;i<n;i++)s+=`<g transform="rotate(${f(i*360/n)} 800 450) translate(800 ${450-R})">${inner}</g>`;return s+'</g>'};
const glowAt=(x,y,r,o=.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#mgl)" opacity="${o}"/>`;
Object.assign(ART,{
 mstarter:(s,n)=>{const d=n.d||0;let o=mdefs(['#5c3e2c','#2c1a2c','#110b18'],'#ffd88a')+mbase([[800,380,720,.5],[300,700,380,.3],[1300,240,320,.25]]);
  o+=`<g opacity=".55">${hyph(201,12,[0,60,1600,820],'#f8e2b0',3,0)}</g>`;
  const g='M0 230C400 150 600 280 800 200S1300 120 1600 210';o+=`<path d="${g}" stroke="#ffe9c0" stroke-width="14" fill="none" opacity=".18" filter="url(#msf)"/><path d="${g}" stroke="#ffe9c0" stroke-width="5" fill="none" opacity=".35"/><path d="${g}" stroke="#fff6e0" stroke-width="2.5" fill="none" class="mpulse" style="animation-duration:6s"/>`;
  o+=`<path d="M0 820Q800 786 1600 826V900H0Z" fill="#3a2c3e" opacity=".85"/><path d="M0 820Q800 786 1600 826" stroke="#d0b8e8" stroke-width="2" opacity=".45"/>`+rods(209,16,[0,830,1600,890],'#9a88b0',16);
  o+=cells(203,d==2?13:9,[150,140,1450,700],24,44,'#ffe3a0',{bud:1,ov:1});
  o+=rods(205,46,[0,90,1600,800],'#e8a050',22)+rods(204,34,[990,270,1260,500],'#f6b468',30);
  o+=glowAt(560,420,240,.55)+`<g transform="translate(560 420)"><g class="mbreathe"><ellipse rx="122" ry="98" fill="url(#mcell)" stroke="#fff0c8" stroke-opacity=".75" stroke-width="3"/><ellipse cx="18" cy="-8" rx="38" ry="28" fill="#ffd88a" opacity=".3"/><circle cx="-34" cy="30" r="14" fill="#ffe8b0" opacity=".25"/><circle cx="118" cy="-64" r="46" fill="url(#mcell)" stroke="#fff0c8" stroke-opacity=".7" stroke-width="2.5"/><ellipse cx="-50" cy="-52" rx="30" ry="11" fill="#fff" opacity=".35"/></g></g>`;
  o+=glowAt(1010,610,150,.4)+`<g transform="translate(1010 610)"><g class="mbreathe" style="animation-duration:7s"><circle r="74" fill="url(#mcell)" stroke="#fff2d0" stroke-opacity=".6" stroke-width="2"/><ellipse cx="-26" cy="-30" rx="20" ry="9" fill="#fff" opacity=".55"/></g></g>`;
  o+=bubs(206,d==2?28:16,[0,260,1600,1000],10,52,'#fff2d0');
  if(d==2)o+=ring(12,330,`<ellipse rx="26" ry="20" fill="url(#mcell)" stroke="#ffe3a0" stroke-opacity=".7" stroke-width="2"/>`)+ring(18,250,`<circle r="5" fill="#fff0c8" opacity=".7"/>`,'mspinr')+glowAt(800,450,260,.35);
  return o+motes(207,0,1600,100,850,26,'#fff0c8')+mlens},
 msoil:(s,n)=>{const d=n.d||0;let o=mdefs(['#2c2440','#16121f','#08070c'],'#9fe8c0')+mbase([[740,420,600,.3],[1250,520,380,.25],[380,640,260,.3]]);const r=rng(211);
  for(let i=0;i<26;i++){const x=r()*W,y=r()*H,R=30+r()*90;o+=`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R)}" ry="${f(R*.7)}" fill="${mix('#2a2026','#3c2e2c',r())}" opacity=".85"/><path d="M${f(x-R*.7)} ${f(y-R*.3)}q${f(R*.7)} ${f(-R*.5)} ${f(R*1.3)} 0" stroke="#7a6a58" stroke-width="2" fill="none" opacity=".35"/>`}
  o+=hyph(212,d==2?16:10,[760,180,1520,820],'#ffd27a',2.4,1,'#fff2c0');
  const rx=t=>800-110*t+55*Math.sin(t*6.5);let rt='M'+f(rx(0))+' -20';for(let i=1;i<=40;i++){const t=i/40;rt+=`L${f(rx(t))} ${f(t*940-20)}`}let hairs='';for(let i=0;i<70;i++){const t=i/70,y=t*940-20,x=rx(t),sd=i%2?1:-1,L=20+r()*40;hairs+=`<path d="M${f(x+sd*34)} ${f(y)}q${f(sd*L*.5)} ${f(-6+r()*12)} ${f(sd*L)} ${f(-10+r()*20)}" stroke="#e8dcc0" stroke-width="1.6" fill="none" opacity=".5"/>`}
  o+=`<path d="${rt}" stroke="#c9b48c" stroke-width="84" fill="none" opacity=".25" filter="url(#mbl)"/><path d="${rt}" stroke="#bfa880" stroke-width="72" fill="none" stroke-linejoin="round" opacity=".8"/><path d="${rt}" stroke="#ead8b4" stroke-width="22" fill="none" stroke-linejoin="round" opacity=".35" transform="translate(-14 0)"/><path d="${rt}" stroke="#fff2c0" stroke-width="3" fill="none" class="mpulse" style="animation-duration:7s" transform="translate(-30 0)"/>${hairs}`;
  o+=hyph(213,8,[640,0,880,900],'#ffd27a',2,1,'#fff6d0');
  o+=glowAt(380,620,200,.5)+`<ellipse cx="380" cy="620" rx="120" ry="84" fill="#4a3a30"/><path d="M290 590q90 -50 180 0" stroke="#9a8460" stroke-width="3" fill="none" opacity=".5"/>`+rods(214,40,[270,550,490,690],'#8ff0d0',14);
  o+=`<g transform="translate(1250 250) rotate(-18)"><g class="mbob" style="animation-duration:9s">${glowAt(0,0,110,.45)}<ellipse rx="56" ry="24" fill="#b8a8e8" opacity=".55" stroke="#e0d8ff" stroke-opacity=".7" stroke-width="2"/><path d="M-30 -22v44M-6 -24v48M18 -22v44" stroke="#e0d8ff" stroke-width="1.5" opacity=".4"/><circle cx="58" cy="-4" r="14" fill="#c8b8f0" opacity=".7"/><path d="M68 -12q30 -30 50 -24M68 0q36 -10 52 6" stroke="#e0d8ff" stroke-width="2.5" fill="none"/><path d="M-20 20l-12 22M0 22l-6 24M20 20l4 24" stroke="#e0d8ff" stroke-width="2.5"/><path d="M-50 12q-30 20 -10 30" stroke="#e0d8ff" stroke-width="3" fill="none" opacity=".7"/></g></g>`;
  if(n.pest&&!n.gone){const gc=n.glow?'#d06a4a':'#efe4cc';o+=(n.glow?glowAt(1050,760,230,.9).replace('url(#mgl)','url(#mred)'):'')+`<g transform="translate(1050 760)"><g class="mbreathe" style="animation-duration:4s"><path d="M-60 -10C-70 -70 10 -90 50 -50C80 -20 60 40 10 46" stroke="${gc}" stroke-width="46" fill="none" stroke-linecap="round" opacity=".92"/>${[0,1,2,3,4,5].map(i=>`<path d="M${-56+i*22} ${-60+Math.abs(i-2.5)*10}l${-4+i*2} 22" stroke="#a89878" stroke-width="2" opacity=".6"/>`).join('')}<circle cx="16" cy="46" r="22" fill="#a0603a"/><path d="M0 60l-6 18M10 64l0 18M22 62l6 16" stroke="#7a4a2a" stroke-width="3"/></g></g>`;
   if(n.nem)o+=rods(216,14,[930,640,1180,860],'#e8f4ff',26).replace(/stroke-linecap/g,'stroke-dasharray="4 3" stroke-linecap')}
  if(n.gone)o+=`<ellipse cx="1050" cy="760" rx="80" ry="50" fill="#0c0a10" opacity=".7"/>`;
  if(d==2)o+=ring(10,360,`<path d="M0 -30q14 30 0 60q-14 -30 0 -60Z" fill="#ffd27a" opacity=".5"/>`)+ring(24,300,`<circle r="4" fill="#9fe8c0" class="mpulse"/>`,'mspinr');
  return o+motes(217,0,1600,0,900,22,'#bff0d8')+mlens},
 mbrine:(s,n)=>{const d=n.d||0;let o=mdefs(['#2c5c52','#163240','#091318'],'#a8f0d0')+mbase([[800,420,640,.35],[200,450,340,.35],[1150,300,260,.35]]);
  o+=`<path d="M0 90Q800 70 1600 96" stroke="#e0fff4" stroke-width="3" opacity=".55"/><rect width="${W}" height="88" fill="#0a1a20" opacity=".55"/>`;
  const cl=(x,flip)=>{let s=`<g transform="translate(${x} 0) scale(${flip} 1)"><path d="M0 100C160 160 260 300 230 460S300 760 200 900H0Z" fill="#7ab888" opacity=".28"/><path d="M0 100C160 160 260 300 230 460S300 760 200 900" stroke="#c8f8d0" stroke-width="3" fill="none" opacity=".5"/>`;for(let i=0;i<7;i++)s+=`<path d="M0 ${150+i*110}q${100+i*6} 20 ${160+i*4} ${70}" stroke="#d8ffe0" stroke-width="2" fill="none" opacity=".3"/>`;return s+'</g>'};
  o+=cl(0,1)+cl(1600,-.7);
  const r=rng(221);for(let i=0;i<9;i++){const x=1060+r()*200,y=220+r()*170,S=16+r()*26,a=r()*90;o+=`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><rect x="${f(-S)}" y="${f(-S)}" width="${f(S*2)}" height="${f(S*2)}" fill="#e8fffa" fill-opacity=".18" stroke="#f4fffc" stroke-opacity=".8" stroke-width="2"/><path d="M${f(-S)} ${f(-S)}L${f(S)} ${f(S)}" stroke="#fff" stroke-width="1" opacity=".35"/><circle cx="${f(S*.5)}" cy="${f(-S*.6)}" r="3" fill="#fff" class="tw" style="animation-delay:-${f(r()*3)}s"/></g>`}
  o+=glowAt(1150,300,180,.5)+glowAt(600,350,200,.4)+rods(222,16,[460,250,760,460],'#d8ffe8',36,{chain:1})+rods(223,40,[760,500,1060,700],'#b8f0c0',30)+rods(224,40,[200,120,1500,860],'#a8e8c0',20);
  o+=bubs(225,d==2?26:16,[250,300,1450,1000],5,22,'#f0fffa');
  if(n.mold)o+=`<g transform="translate(1200 76)"><path d="M-120 20C-60 -20 60 -24 120 14C60 30 -60 34 -120 20Z" fill="#8ab890" opacity=".7"/>${[...Array(26)].map((_,i)=>`<path d="M${-100+i*8} ${-4-Math.sin(i)*6}l${f(Math.sin(i*1.7)*4)} -${14+(i*7)%12}" stroke="#d8d8cc" stroke-width="2" opacity=".75"/>`).join('')}</g>`;
  if(d==2)o+=ring(8,340,`<g>${[0,1,2,3].map(j=>`<circle cy="${j*16}" r="7" fill="#d8ffe8" fill-opacity=".3" stroke="#d8ffe8" stroke-width="1.5"/>`).join('')}</g>`)+ring(16,250,`<rect x="-6" y="-6" width="12" height="12" fill="none" stroke="#f4fffc" stroke-width="1.5" transform="rotate(45)"/>`,'mspinr');
  return o+motes(226,0,1600,100,880,20,'#dffff2')+mlens},
 mmilk:(s,n)=>{const d=n.d||0;let o=mdefs(['#3c3c5e','#1c1c36','#0a0a16'],'#e4e8ff',`<radialGradient id="mmoon" cx="36%" cy="32%" r="70%"><stop offset="0" stop-color="#fffdf2"/><stop offset=".55" stop-color="#e6e0d2"/><stop offset=".9" stop-color="#9a98ba"/><stop offset="1" stop-color="#cfd4ff"/></radialGradient>`)+mbase([[800,450,640,.3],[520,330,320,.45],[1420,300,260,.35]]);
  o+=`<path d="M1400 0Q1340 450 1420 900H1600V0Z" fill="#a8c8f0" opacity=".14"/><path d="M1400 0Q1340 450 1420 900" stroke="#d8ecff" stroke-width="3" fill="none" opacity=".4"/>`;
  const moon=(x,y,R,cls='mbob')=>`<g transform="translate(${x} ${y})"><g class="${cls}" style="animation-duration:16s"><circle r="${R*1.6}" fill="url(#mgl)" opacity=".35"/><circle r="${R}" fill="url(#mmoon)" opacity=".92"/><circle r="${R}" fill="none" stroke="#f4f0ff" stroke-width="2" opacity=".6"/><path d="M${f(-R*.5)} ${f(-R*.7)}a${R} ${R} 0 0 0 0 ${f(R*1.4)}" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/></g></g>`;
  const r=rng(231);for(let i=0;i<10;i++)o+=`<g class="mrise" style="${anim(r,40,30)}">${moon(f(100+r()*1300),f(300+r()*600),f(10+r()*26),'')}</g>`;
  o+=moon(520,330,110)+moon(330,560,46)+moon(760,210,36);
  for(let i=0;i<14;i++){const x=980+r()*260,y=420+r()*220,R=12+r()*10;let fz='';for(let k=0;k<14;k++){const a=k/14*6.28;fz+=`<path d="M${f(Math.cos(a)*R)} ${f(Math.sin(a)*R)}l${f(Math.cos(a)*8)} ${f(Math.sin(a)*8)}" stroke="#d8d4f0" stroke-width="1.4" opacity=".6"/>`}o+=`<g transform="translate(${f(x)} ${f(y)})"><g class="mbob" style="${anim(r,12,8)}"><circle r="${f(R)}" fill="#cfcbe8" opacity=".55"/>${fz}</g></g>`}
  o+=glowAt(800,720,160,.35)+rods(232,12,[680,660,920,780],'#f0d8a8',30)+rods(233,30,[100,120,1500,860],'#c8c4e8',14);
  if(n.warm)o+=`<circle cx="1500" cy="450" r="400" fill="url(#mgl)" opacity=".5"/><circle cx="1500" cy="450" r="300" fill="#f0b458" opacity=".12" filter="url(#mbl)"/>`;
  if(d==2)o+=ring(9,330,`<circle r="22" fill="url(#mmoon)" opacity=".8"/>`)+ring(9,330,`<circle r="5" fill="#fff" opacity=".6"/>`,'mspinr')+glowAt(800,450,240,.4);
  return o+motes(234,0,1600,80,880,20,'#eef0ff')+mlens},
 mcompost:(s,n)=>{const d=n.d||0;let o=mdefs(['#5c2c20','#2c1422','#100810'],'#ffb060')+mbase([[800,450,660,.35],[500,350,300,.45],[1200,600,320,.3]]);
  const sl='M80 830C500 700 1000 520 1520 300';let fib='';for(let i=0;i<6;i++)fib+=`<path d="${sl}" transform="translate(0 ${-24+i*10})" stroke="#f0d090" stroke-width="1.5" fill="none" opacity=".35"/>`;
  o+=`<path d="${sl}" stroke="#ffb060" stroke-width="90" fill="none" opacity=".2" filter="url(#mbl)" stroke-linecap="round"/><path d="${sl}" stroke="#a87838" stroke-width="66" fill="none" stroke-linecap="round"/>${fib}`;
  o+=hyph(241,d==2?14:9,[1000,140,1450,480],'#fff4e8',2,1,'#ffffff');
  o+=glowAt(300,700,170,.3)+`<ellipse cx="300" cy="700" rx="${n.air?150:100}" ry="${n.air?100:66}" fill="#a8c8ec" opacity=".14" stroke="#d8ecff" stroke-opacity=".45" stroke-width="2"/>`+bubs(242,8,[200,640,400,780],4,12,'#e8f4ff');
  if(!n.air)o+=rods(243,16,[160,620,440,790],'#7a8a6a',16);
  o+=glowAt(500,350,220,.55)+rods(244,d==2?90:70,[320,220,700,500],'#ffd080',18)+rods(245,60,[0,100,1600,860],'#f0a060',16);
  if(n.cool){o+=`<g transform="translate(1200 760)"><g class="mbob" style="animation-duration:10s"><path d="M-160 20C-100 -40 -40 50 20 0S120 -30 160 10" stroke="#c88070" stroke-width="30" fill="none" stroke-linecap="round" opacity=".9"/><path d="M-160 20C-100 -40 -40 50 20 0S120 -30 160 10" stroke="#f0b0a0" stroke-width="2" fill="none" stroke-dasharray="3 9" opacity=".7"/><path d="M-40 6h40" stroke="#e8a090" stroke-width="34" stroke-linecap="round" opacity=".6"/></g></g>`}
  if(d==2)o+=ring(14,340,`<circle r="9" fill="#ffd080" opacity=".6"/>`)+ring(20,270,`<path d="M0 -12v24" stroke="#fff4e8" stroke-width="3" stroke-linecap="round"/>`,'mspinr')+glowAt(800,450,260,.4);
  return o+`<g>${[...Array(18)].map((_,i)=>{const r2=rng(250+i);return `<circle cx="${f(r2()*W)}" cy="${f(600+r2()*300)}" r="${f(1.5+r2()*2)}" fill="#ffc070" class="emb" style="animation-delay:-${f(r2()*5)}s;animation-duration:${f(5+r2()*5)}s"/>`}).join('')}</g>`+mlens}
});
ART.msoil=(f0=>(s,n)=>f0(s,n).replace('</defs>','<radialGradient id="mred"><stop offset="0" stop-color="#ff9a70" stop-opacity=".7"/><stop offset="1" stop-color="#ff7050" stop-opacity="0"/></radialGradient></defs>'))(ART.msoil);

/* ================= living light: one focal motion per scene ================= */
/* a shooting star: crosses in under a second, then the sky is still for a long while */
const meteor=(x,y,delay=0,dur=17)=>`<g class="shoot" style="animation-delay:-${delay}s;animation-duration:${dur}s"><path d="M${x} ${y}l-150 -94" stroke="url(#metg)" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="2.2" fill="#fffaf0"/></g><linearGradient id="metg" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fffaf0" stop-opacity=".9"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></linearGradient>`;
const LDEF=`<defs><radialGradient id="lw"><stop offset="0" stop-color="#ffe3b0" stop-opacity=".95"/><stop offset=".25" stop-color="#f6a85a" stop-opacity=".35"/><stop offset="1" stop-color="#f19a4c" stop-opacity="0"/></radialGradient><radialGradient id="lm"><stop offset="0" stop-color="#e4e0ec" stop-opacity=".7"/><stop offset="1" stop-color="#e4e0ec" stop-opacity="0"/></radialGradient><radialGradient id="lc"><stop offset="0" stop-color="#d6e4f4" stop-opacity=".5"/><stop offset="1" stop-color="#9fb6d6" stop-opacity="0"/></radialGradient></defs>`;
function ffly(seed,x0,x1,y0,y1,n){const r=rng(seed);n=PCAP(n,16,8);let o='';for(let i=0;i<n;i++){const x=f(x0+r()*(x1-x0)),y=f(y0+r()*(y1-y0));o+=`<g class="ffly" style="animation-delay:-${f(r()*12)}s;animation-duration:${f(7+r()*7)}s"><circle cx="${x}" cy="${y}" r="14" fill="url(#lw)" opacity=".5"/><circle cx="${x}" cy="${y}" r="2.6" fill="#f7eab0"/></g>`}return o}
function motes(seed,x0,x1,y0,y1,n,col='#ffe6b8'){const r=rng(seed);n=PCAP(n,30,12);let o='';for(let i=0;i<n;i++)o+=`<circle cx="${f(x0+r()*(x1-x0))}" cy="${f(y0+r()*(y1-y0))}" r="${f(1+r()*1.8)}" fill="${col}" class="mote" style="animation-delay:-${f(r()*18)}s;animation-duration:${f(12+r()*10)}s"/>`;return o}
function rips(seed,pts,col='#e8e2f0'){const r=rng(seed);return pts.map(([x,y,w])=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${f(w*.16)}" fill="none" stroke="${col}" stroke-width="2.5" class="rip" style="transform-origin:${x}px ${y}px;animation-delay:-${f(r()*6)}s;animation-duration:${f(5+r()*3)}s"/>`).join('')}
const breathAt=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="34" ry="16" fill="url(#lm)" class="breath" style="transform-origin:${x}px ${y}px"/><ellipse cx="${x}" cy="${y}" rx="30" ry="14" fill="url(#lm)" class="breath" style="transform-origin:${x}px ${y}px;animation-delay:-2.35s"/>`;
const point=(x,y,k)=>`<g class="grow" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${f(220*k)}" fill="url(#lw)" opacity=".55"/><circle cx="${x}" cy="${y}" r="${f(3*k+1)}" fill="#fff1d4"/></g>`;
const LIVE={
 black:(s,n)=>LDEF+(n.k=='start'?point(800,470,.35):n.k=='wait'?point(800,520,.8):point(800,560,.25)),
 road:()=>LDEF+`<g class="flick"><circle cx="806" cy="596" r="60" fill="url(#lw)" opacity=".7"/><circle cx="806" cy="596" r="2.4" fill="#ffe3b0"/></g>`+meteor(380,90,0,19)+meteor(1060,170,9,23),
 gate:()=>LDEF+ffly(71,340,1260,600,860,8)+motes(84,300,1300,380,640,10,'#ffe6b8'),
 fire:(s)=>LDEF+(s.lit?sparks(85,800,470,120,12)+glow(800,700,420,120,.2,'pulse'):ffly(88,100,1500,640,860,6)),
 yard:(s)=>LDEF+(s.visits>=4?'':ffly(72,140,760,700,860,s.visits>=2?6:10)),
 barn:()=>'',
 water:(s,n)=>LDEF+rips(73,[[300,640,90],[620,720,130],[1000,690,110],[1340,780,150],[860,600,70]])+shimmer(74,740,860,575,880,26,'#ece6f4')+(n.stag?breathAt(1196,470):''),
 ditch:()=>LDEF+rips(75,[[800,700,60],[740,800,80],[880,860,90]])+ffly(89,300,1300,560,820,7),
 creek:()=>LDEF+rips(76,[[640,700,70],[900,780,90],[760,860,110],[980,640,50]],'#f0ecf6')+steam(700,640,3,90,90)+steam(900,760,3,120,91),
 house:(s)=>LDEF+(s.lamp||s.doorOpen?`<ellipse cx="560" cy="480" rx="240" ry="200" fill="url(#lw)" class="flick" opacity=".5"/>`:`<ellipse cx="560" cy="482" rx="110" ry="110" fill="url(#lc)" class="pulse slow"/>`)+ffly(77,100,1500,700,880,6),
 inside:(s)=>LDEF+(s.lamp?`<ellipse cx="860" cy="590" rx="380" ry="300" fill="url(#lw)" class="flick" opacity=".45"/>`:'')+(s.stove?`<ellipse cx="270" cy="580" rx="300" ry="190" fill="url(#lw)" class="flick" style="animation-delay:-1.3s" opacity=".4"/>`:'')+(s.lamp||s.stove?motes(78,500,1200,260,640,16):motes(79,980,1240,260,700,14,'#dfe6f4')+rays(1100,380,4,640,26,122,96,.3)),
 garden:()=>LDEF+`<circle cx="1300" cy="170" r="230" fill="url(#lc)" class="pulse slow"/>`+ffly(80,60,860,620,840,6),
 cellar:()=>LDEF+rays(800,110,7,820,34,90,92,.9)+motes(81,620,1000,140,820,22,'#c8bedc')+rips(97,[[900,850,50]],'#c8bedc'),
 range:(s,n)=>LDEF+ffly(93,200,1500,600,800,6)+`<g class="wind">${grass(86,700,900,260,'#141812',24,70,1.8)}</g><g class="wind" style="animation-delay:-2.6s;animation-duration:6.4s">${grass(87,780,900,200,'#0a0c09',34,90,2.3)}</g>`+(n.stag?breathAt(1306,476):''),
 butch:()=>LDEF+`<ellipse cx="1210" cy="340" rx="300" ry="240" fill="url(#lc)" class="pulse slow"/>`+rays(1210,250,5,760,26,118,94,.8)+motes(82,980,1440,180,700,14,'#dfe6f4'),
 end:()=>LDEF+ffly(83,200,1500,640,860,7)+sparks(95,1000,620,40,6)+meteor(300,120,4,21),
 chapter:()=>`<g class="drift" style="animation-duration:90s">${stars(70,33,900,.55)}</g>`+meteor(420,140,2,15)+meteor(1000,80,10,22)
};

/* ================= air: quiet moving layers every scene gets, chosen by the kind of place =================
 Outside: far birds now and then (not at night, not in snow or rain), wind running over the grass as soft light, the low sun slowly
 swelling and settling. Inside: firelight alive on the walls where something burns, shadows that lean as the flame moves.
 Everywhere but the small worlds: a near layer of out-of-focus motes that moves with the camera more than the scene does. */
const lum=h=>{try{const [r,g,b]=hx(h);return (.2126*r+.7152*g+.0722*b)/255}catch(e){return .3}};
const hash=t=>{let h=2166136261;for(const c of String(t))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
function flock(r,y,col,rev){let g='';const k=2+Math.floor(r()*3);for(let i=0;i<k;i++){const s=.8+r()*.5;g+=`<g transform="translate(${f(i*30+r()*14)} ${f((r()-.5)*30+(i%2)*10)}) scale(${f(s)})"><path class="aflap" style="animation-delay:-${f(r())}s;animation-duration:${f(.42+r()*.2)}s" d="M-11 -1Q-6 -7 0 0Q6 -7 11 -1" stroke="${col}" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>`}
 const b=`<g class="abird" style="animation-delay:-${f(r()*56)}s;animation-duration:${f(50+r()*16)}s"><g transform="translate(-140 ${f(y)})">${g}</g></g>`;return rev?`<g transform="translate(${W} 0) scale(-1 1)">${b}</g>`:b}
function air(a,m,s,n){
  if(a=='same'){const v=N[s.resume||'yard'];if(v)a=v.art}
  let sp='';try{sp=HS.spaceOf(a)}catch(e){}
  if(!sp||sp=='micro'||MIC.has(a))return '';
  const r=rng(hash(a)+(s.visits|0)),p=CUR,night=lum(p.sky[2])<.2,k=(n&&n.k)||'';
  let season='';try{season=HS.seasonOf(s)}catch(e){}
  const wet=/storm|rain|snow|winter|msnow/.test(a+' '+k)||season=='winter'||m.includes('class="snow"');
  const mc=night?'#dfe6f4':'#ffe6b8';
  let o=`<defs><radialGradient id="abk"><stop offset="0" stop-color="${mc}" stop-opacity=".55"/><stop offset=".45" stop-color="${mc}" stop-opacity=".15"/><stop offset="1" stop-color="${mc}" stop-opacity="0"/></radialGradient><radialGradient id="ashg" cx=".5" cy=".5" r=".62"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient></defs>`;
  if(sp=='out'){
    const sm=m.match(/<ellipse cx="(-?[\d.]+)" cy="(-?[\d.]+)" rx="820" ry="280" fill="url\(#sun\)"/);
    if(sm)o+=`<g class="pxs"><ellipse cx="${sm[1]}" cy="${sm[2]}" rx="760" ry="330" fill="url(#sun)" class="aswell" style="animation-delay:-${f(r()*26)}s"/></g>`;
    if(m.includes('id="hzg"'))for(let i=0;i<2;i++)o+=`<g opacity="${night?.35:.3}"><ellipse cx="0" cy="${f(690+r()*170)}" rx="${f(240+r()*160)}" ry="${f(16+r()*14)}" fill="url(#hzg)" class="agust" style="animation-delay:-${f(i*11+r()*5)}s;animation-duration:${f(19+r()*7)}s"/></g>`;
    if(sm&&!night&&!wet)o+=flock(r,130+r()*160,mix(p.sky[0],'#000000',.3),r()<.4);
  }else{
    if(/url\(#(warm|lw)\)/.test(m))o+=`<rect width="${W}" height="${H}" fill="#ff9a48" class="aflk" style="animation-delay:-${f(r()*4)}s"/>`;
    o+=`<rect x="-120" y="-90" width="${W+240}" height="${H+180}" fill="url(#ashg)" class="ashd" style="animation-delay:-${f(r()*9)}s"/>`;
  }
  let nb='';for(let i=0;i<4;i++){const x=f(r()*W),y=f(sp=='out'?520+r()*340:160+r()*680),R=f(12+r()*18);nb+=`<circle cx="${x}" cy="${y}" r="${R}" fill="url(#abk)" class="bokeh" style="animation-delay:-${f(r()*22)}s;animation-duration:${f(18+r()*10)}s"/>`}
  return o+`<g class="pxn" opacity="${night?.45:.6}">${nb}</g>`;
}

/* ================= creatures: figures for visitors (and for any painter) =================
 Each returns a <g> standing with its feet at x,y (things that swim or fly: their middle), facing right, about the right size
 for a middle-distance figure at s=1. o: {flip, op, col, rim, pose, white, seed}. Bodies are soft silhouettes that sit in the
 scene's light (CUR), with a rim of light from above; idle motion is transform and opacity only, off under reduced motion. */
const CREATURES=(()=>{
const cdim=(c,k=.3)=>{try{return mix(c,mix(CUR.sky[0],'#000000',.55),k)}catch(e){return c}};
const crimc=o=>okc(o.rim||(CUR&&CUR.lite)||'#ffd9a0');
const crim=c=>`<defs><linearGradient id="crg${c.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".45" stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>`;
const crp=(d,fill,rim,w=1.8,extra='')=>`<path d="${d}" fill="${fill}"${extra}/><path d="${d}" fill="none" stroke="url(#crg${rim.slice(1)})" stroke-width="${w}" stroke-linejoin="round"/>`;
const cwrap=(x,y,s,o,inner)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${f(o.flip?-s:s)} ${f(s)})"${o.op!=null?` opacity="${o.op}"`:''}>${inner}</g>`;
const cshadow=(rx,o=.32)=>`<ellipse cx="0" cy="1" rx="${rx}" ry="${f(rx*.16)}" fill="#000" opacity="${o}"/>`;
const csty=(org='50% 100%',dur,delay)=>` style="transform-box:fill-box;transform-origin:${org}${dur?`;animation-duration:${dur}s`:''}${delay?`;animation-delay:-${delay}s`:''}"`;
/* a crow; white-feathered unless o.white===false. o.pose:'fly' gives a bird on the wing (centred) */
function crow(x=0,y=0,s=1,o={}){
  const w=o.white!==false,body=o.col||(w?'#e8e6ef':cdim('#1b1822',.2)),shade=w?'#9aa1c2':'#000000',bk=w?'#3b3644':'#0c0a10',rim=crimc(w?{rim:o.rim||'#ffffff'}:o);
  if(o.pose=='fly')return cwrap(x,y,s,o,crim(rim)+`<g class="aflap" style="animation-duration:.62s">${crp('M-4 -2Q-30 -36 -66 -24Q-42 -16 -10 5ZM4 -2Q30 -36 66 -24Q42 -16 10 5Z',body,rim,1.6)}</g>`
    +crp('M-34 2L-22 -4C-8 -9 10 -9 20 -6C26 -10 32 -9 34 -5L44 -2L34 1C28 5 14 6 2 5L-22 5Z',body,rim,1.4)+`<path d="M-34 2L-46 -3L-44 3L-46 9Z" fill="${body}"/><path d="M34 -5L44 -2L34 1Z" fill="${bk}"/>`);
  return cwrap(x,y,s,o,crim(rim)+cshadow(28)+`<path d="M-2 -15L-4 0M6 -15L8 0M-9 0H1M4 0H13" stroke="${bk}" stroke-width="2.2" stroke-linecap="round"/>`
    +`<g class="brth">${crp('M-42 -20L-22 -30C-12 -42 4 -46 16 -46C22 -40 21 -32 18 -27C12 -18 2 -14 -10 -14L-24 -15L-42 -15Z',body,rim)}`
    +`<path d="M-30 -24C-16 -36 4 -40 14 -36C8 -28 -6 -22 -22 -20Z" fill="${shade}" opacity="${w?.28:.4}"/><path d="M-40 -18L-22 -22M-38 -16L-20 -19" stroke="${shade}" stroke-width="1.2" opacity=".45"/></g>`
    +`<g class="vtilt"${csty('15% 90%',o.slow?14:9,(o.seed||0)%9)}>${crp('M12 -44C13 -57 28 -61 34 -55L46 -50.5L34 -47C31 -42 21 -40 13 -41Z',body,rim,1.5)}<path d="M34 -55L46 -50.5L34 -47Z" fill="${bk}"/><circle cx="28" cy="-52" r="1.9" fill="#15121c"/><circle cx="28.6" cy="-52.6" r=".6" fill="#fff" opacity=".8"/></g>`);
}
/* a hare, sitting up, ears high */
function hare(x=0,y=0,s=1,o={}){
  const b=o.col||cdim('#7a6450'),rim=crimc(o);
  return cwrap(x,y,s,o,crim(rim)+cshadow(34)+`<g class="brth">${crp('M-32 0C-38 -16 -32 -36 -12 -40C0 -42 12 -36 16 -28C20 -20 22 -10 20 0Z',b,rim)}<circle cx="-31" cy="-12" r="5.5" fill="${mix(b,'#f0e8dc',.55)}"/><path d="M12 -6L16 0H24L20 -9Z" fill="${cdim(b,.25)}"/></g>`
    +`<g class="etw"${csty('50% 100%',8.5,(o.seed||0)%7)}>${crp('M19 -45C14 -62 13 -77 18 -84C23 -79 25 -62 25 -47Z',b,rim,1.2)}${crp('M26 -46C26 -64 30 -77 35 -81C37 -74 33 -60 31 -45Z',cdim(b,.15),rim,1.2)}</g>`
    +crp('M9 -30C7 -43 18 -51 28 -49C36 -47 41 -41 39 -34C37 -28 27 -26 18 -26Z',b,rim,1.4)+`<circle cx="30" cy="-41" r="2.2" fill="#140f0b"/><circle cx="30.7" cy="-41.7" r=".7" fill="#fff" opacity=".7"/>`);
}
/* a fox, standing, brush low */
function fox(x=0,y=0,s=1,o={}){
  const b=o.col||cdim('#94512c'),d=cdim('#2b1b12',.1),rim=crimc(o);
  return cwrap(x,y,s,o,crim(rim)+cshadow(52)+`<g class="tsw"${csty('100% 30%',7)}>${crp('M-30 -26C-48 -30 -66 -20 -74 -5C-62 -11 -46 -13 -28 -18Z',b,rim)}<path d="M-74 -5C-70 -12 -64 -15 -59 -15C-63 -10 -66 -7 -74 -5Z" fill="#ece2d2"/></g>`
    +`<path d="M-26 -18L-28 0M-20 -16L-19 0M20 -18L22 0M26 -20L29 0" stroke="${d}" stroke-width="5" stroke-linecap="round"/>`
    +`<g class="brth">${crp('M-32 -28C-20 -40 10 -40 26 -34C32 -32 34 -26 32 -20C20 -14 -10 -13 -26 -16C-32 -19 -34 -24 -32 -28Z',b,rim)}<path d="M8 -18C16 -16 24 -18 30 -22" stroke="#efe4d4" stroke-width="3" opacity=".5" fill="none"/></g>`
    +`<g class="etw"${csty('30% 100%',9,(o.seed||0)%5)}>${crp('M26 -34L31 -50L36 -40L41 -51L44 -36C52 -34 58 -30 60 -27L47 -22C40 -21 32 -22 26 -26Z',b,rim,1.4)}<path d="M50 -24L60 -27L52 -21Z" fill="#efe4d4" opacity=".7"/><circle cx="44" cy="-31" r="1.7" fill="#120b07"/></g>`);
}
/* an owl, perched, eyes that blink */
function owl(x=0,y=0,s=1,o={}){
  const b=o.col||cdim('#6d5947'),fc=mix(b,'#e8dcc4',.35),rim=crimc(o);
  return cwrap(x,y,s,o,crim(rim)+cshadow(20,.25)+`<path d="M-8 0V-6M8 0V-6" stroke="#2a2018" stroke-width="3" stroke-linecap="round"/><g class="brth">${crp('M0 -64C14 -64 23 -52 23 -36C23 -15 14 -3 0 -3C-14 -3 -23 -15 -23 -36C-23 -52 -14 -64 0 -64Z',b,rim)}`
    +`<path d="M-15 -57L-19 -70L-8 -61ZM15 -57L19 -70L8 -61Z" fill="${b}"/><path d="M-12 -30C-8 -20 8 -20 12 -30M-10 -22C-6 -14 6 -14 10 -22" stroke="${fc}" stroke-width="1.4" fill="none" opacity=".5"/>`
    +`<circle cx="-8" cy="-47" r="9.5" fill="${fc}" opacity=".55"/><circle cx="8" cy="-47" r="9.5" fill="${fc}" opacity=".55"/>`
    +`<g class="vblink"${csty('50% 50%',6.8,(o.seed||0)%6)}><circle cx="-8" cy="-47" r="4.6" fill="#ffcc55"/><circle cx="8" cy="-47" r="4.6" fill="#ffcc55"/><circle cx="-8" cy="-47" r="2.3" fill="#120d08"/><circle cx="8" cy="-47" r="2.3" fill="#120d08"/></g><path d="M0 -44L-2.4 -39L0 -36L2.4 -39Z" fill="#3a2e22"/></g>`);
}
/* a heron, standing in the shallows, neck folded */
function heron(x=0,y=0,s=1,o={}){
  const b=o.col||cdim('#8d97a8'),d=cdim('#2c2f38',.1),rim=crimc(o);
  return cwrap(x,y,s,o,crim(rim)+cshadow(30,.28)+`<path d="M-2 0L0 -64M7 0L5 -64M-8 0H4M2 0H14" stroke="${d}" stroke-width="2.6" stroke-linecap="round"/>`
    +`<g class="brth">${crp('M-34 -70C-22 -94 10 -98 22 -86C27 -79 20 -66 6 -62C-8 -58 -26 -60 -34 -70Z',b,rim)}<path d="M-34 -70L-46 -64L-32 -66Z" fill="${b}"/><path d="M-20 -80C-8 -88 6 -88 14 -82" stroke="${d}" stroke-width="2" opacity=".35" fill="none"/></g>`
    +`<path d="M16 -86C30 -100 12 -112 22 -126C26 -133 33 -134 37 -131" stroke="${b}" stroke-width="7" fill="none" stroke-linecap="round"/>`
    +`<g class="vtilt"${csty('10% 80%',17,(o.seed||0)%9)}>${crp('M33 -134C39 -139 46 -136 45 -129L70 -128L45 -125C40 -123 33 -126 33 -134Z',b,rim,1.3)}<path d="M45 -129L70 -128L45 -125Z" fill="#c8a24a" opacity=".85"/><path d="M36 -136L20 -132" stroke="${d}" stroke-width="1.6"/><circle cx="41" cy="-131" r="1.4" fill="#f2e2a0"/></g>`);
}
/* a bee, hovering (centred). Draw it near the camera, s about 3 */
function bee(x=0,y=0,s=1,o={}){
  return cwrap(x,y,s,o,`<g class="vhov"${csty('50% 50%',2.6,(o.seed||0)%3)}><circle r="16" fill="#ffd27a" opacity=".1"/><g class="vwing"><ellipse cx="-2" cy="-7" rx="6" ry="9" fill="#eef4ff" opacity=".55" transform="rotate(-24 -2 -7)"/><ellipse cx="4" cy="-7" rx="5" ry="8" fill="#eef4ff" opacity=".45" transform="rotate(18 4 -7)"/></g>`
    +`<ellipse rx="8" ry="5" fill="${o.col||'#e3a52e'}"/><path d="M-3 -4.6V4.6M1.6 -5V5M-6.6 -3V3" stroke="#2a1c0a" stroke-width="2"/><circle cx="8.6" cy="-.6" r="3.4" fill="#2a1c0a"/><path d="M10 -3Q13 -8 15 -8M9 -3Q11 -8 12 -9" stroke="#2a1c0a" stroke-width=".8" fill="none"/></g>`);
}
/* a trout holding in the current (centred), seen from the side through the water */
function trout(x=0,y=0,s=1,o={}){
  const id='ctr'+((o.seed||1)%97),bk=o.col||'#4d5c3a';
  return cwrap(x,y,s,o,`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bk}"/><stop offset=".45" stop-color="${mix(bk,'#c9b48a',.5)}"/><stop offset=".55" stop-color="#d98a96"/><stop offset="1" stop-color="#e2d6b6"/></linearGradient></defs>`
    +`<g class="vswim"${csty('50% 50%',6+(o.seed||0)%3)}><g class="vtail"><path d="M-40 0L-62 -15C-60 -6 -59 6 -62 15Z" fill="${bk}"/></g>`
    +`<path d="M-44 0C-30 -14 10 -18 34 -9C41 -6 46 -2 47 0C46 2 41 6 34 9C10 18 -30 14 -44 0Z" fill="url(#${id})"/>`
    +`<path d="M-6 -14L4 -24L12 -15ZM-4 12L4 19L8 12Z" fill="${bk}" opacity=".85"/><circle cx="34" cy="-2" r="2.4" fill="#120e08"/><circle cx="34.6" cy="-2.6" r=".8" fill="#fff" opacity=".7"/>`
    +[[-20,-6],[-8,-9],[4,-8],[16,-7],[-14,2],[8,1],[22,-3],[-28,-2]].map(([a,c])=>`<circle cx="${a}" cy="${c}" r="1.3" fill="#1d2414" opacity=".7"/>`).join('')+`</g>`);
}
/* a deer (a doe), standing, ears turning */
function deer(x=0,y=0,s=1,o={}){
  const b=o.col||cdim('#82614a'),l=mix(b,'#e6d8c2',.4),d=cdim('#2c2018',.1),rim=crimc(o);
  return cwrap(x,y,s,o,crim(rim)+cshadow(50)+`<path d="M-30 -42L-33 0M-22 -40L-20 0M18 -40L20 0M26 -42L29 0" stroke="${d}" stroke-width="5.5" stroke-linecap="round"/>`
    +`<g class="brth">${crp('M-42 -62C-32 -74 18 -74 32 -64C38 -60 39 -52 36 -46C30 -38 18 -36 4 -36C-12 -36 -28 -37 -36 -42C-44 -46 -46 -56 -42 -62Z',b,rim)}<path d="M-30 -42C-14 -38 14 -38 30 -44" stroke="${l}" stroke-width="4" opacity=".4" fill="none"/><path d="M-42 -62C-46 -58 -47 -52 -44 -48C-42 -54 -42 -58 -42 -62Z" fill="#efe6d6"/></g>`
    +crp('M24 -60C28 -78 33 -90 40 -98C46 -102 54 -100 58 -94L64 -88C62 -84 56 -84 52 -86C47 -80 40 -66 37 -54Z',b,rim,1.5)
    +`<g class="etw"${csty('30% 100%',8,(o.seed||0)%8)}><path d="M43 -99C39 -108 34 -113 32 -114C36 -108 39 -103 41 -97ZM49 -100C51 -109 55 -113 58 -114C56 -108 53 -103 51 -98Z" fill="${b}"/></g><circle cx="51" cy="-93" r="2" fill="#120c08"/><circle cx="63" cy="-88" r="1.6" fill="#120c08"/>`);
}
/* a moth (centred), wings opening and closing now and then */
function moth(x=0,y=0,s=1,o={}){
  const w=o.col||'#ddd3c2',e=mix(w,'#5a4a3a',.5);
  return cwrap(x,y,s,o,`<g class="vhov"${csty('50% 50%',4.4,(o.seed||0)%4)}><circle r="30" fill="#f4ecd8" opacity=".08"/><g class="vmoth"><path d="M0 0C-8 -14 -26 -20 -24 -5C-26 6 -13 13 0 2ZM0 0C8 -14 26 -20 24 -5C26 6 13 13 0 2Z" fill="${w}" opacity=".92"/>`
    +`<circle cx="-13" cy="-6" r="3.6" fill="${e}" opacity=".5"/><circle cx="13" cy="-6" r="3.6" fill="${e}" opacity=".5"/><path d="M-4 -2C-10 -6 -16 -8 -20 -6M4 -2C10 -6 16 -8 20 -6" stroke="${e}" stroke-width=".8" fill="none" opacity=".5"/></g>`
    +`<ellipse cy="1" rx="2.6" ry="8" fill="${e}"/><path d="M-1 -7Q-5 -15 -9 -17M1 -7Q5 -15 9 -17" stroke="${e}" stroke-width="1" fill="none"/></g>`);
}
/* a toad, sitting, throat going */
function toad(x=0,y=0,s=1,o={}){
  const b=o.col||cdim('#615737'),l=mix(b,'#c8b888',.35),rim=crimc(o);
  return cwrap(x,y,s,o,crim(rim)+cshadow(26)+`<ellipse class="vthroat" cx="14" cy="-9" rx="8" ry="5" fill="${l}"/><g class="brth">${crp('M-25 0C-29 -10 -23 -22 -7 -26C5 -30 17 -27 22 -19C26 -13 26 -5 24 0Z',b,rim,1.5)}`
    +`<path d="M12 -26C14 -31 21 -31 22 -25Z" fill="${b}"/><circle cx="17" cy="-26" r="2.6" fill="#d9a838"/><path d="M15.2 -26H18.8" stroke="#120e06" stroke-width="1.4"/>`
    +[[-14,-16],[-6,-20],[2,-22],[-18,-8],[-8,-12],[6,-16]].map(([a,c])=>`<circle cx="${a}" cy="${c}" r="1.5" fill="${l}" opacity=".5"/>`).join('')+`<path d="M18 -2L26 0M-20 -2L-26 1" stroke="${b}" stroke-width="3.5" stroke-linecap="round"/></g>`);
}
/* someone of the land: a nameless human shape, soft, light at the edges, going to mist at the feet. No face, never a costume.
   About two metres tall at s=1. o.rim the edge light, o.col the body, o.seed varies the specks of light inside */
function landFigure(x=0,y=0,s=1,o={}){
  const sd=(o.seed||7)%997,r=rng(sd),rim=okc(o.rim||'#ffe2b0'),col=okc(o.col||'#1d1826'),id='clf'+sd;
  const d='M2 -186C-9 -186 -15 -178 -15 -168C-15 -158 -11 -151 -6 -148L-7 -142C-22 -139 -33 -133 -37 -121C-41 -104 -40 -80 -42 -58C-44 -36 -48 -14 -52 4L50 4C46 -14 43 -38 42 -60C41 -84 41 -106 39 -121C35 -133 23 -139 9 -142L8 -148C13 -151 17 -158 17 -168C17 -178 12 -186 2 -186Z';
  let sp='';for(let i=0;i<7;i++)sp+=`<circle cx="${f((r()-.5)*44)}" cy="${f(-30-r()*120)}" r="${f(1+r()*1.6)}" fill="${rim}" class="dbio" style="animation-delay:-${f(r()*12)}s;animation-duration:${f(10+r()*6)}s"/>`;
  let gr='';for(let i=0;i<16;i++){const gx=(r()-.5)*130,h=14+r()*26;gr+=`M${f(gx)} 6q${f((r()-.5)*8)} ${f(-h*.6)} ${f((r()-.5)*10)} ${f(-h)}`}
  return cwrap(x,y,s,o,`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".94"/><stop offset=".62" stop-color="${col}" stop-opacity=".78"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`
    +`<linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${rim}" stop-opacity=".95"/><stop offset=".55" stop-color="${rim}" stop-opacity=".35"/><stop offset="1" stop-color="${rim}" stop-opacity="0"/></linearGradient>`
    +`<filter id="${id}b" x="-40%" y="-20%" width="180%" height="140%"><feGaussianBlur stdDeviation="4"/></filter><radialGradient id="${id}m"><stop offset="0" stop-color="${rim}" stop-opacity=".22"/><stop offset="1" stop-color="${rim}" stop-opacity="0"/></radialGradient></defs>`
    +`<ellipse cx="0" cy="-2" rx="110" ry="22" fill="url(#${id}m)"/><g class="vsw"><g transform="rotate(-2 0 -160)">`
    +`<path d="${d}" fill="none" stroke="${rim}" stroke-width="7" opacity=".5" filter="url(#${id}b)" class="vrimp"/><path d="${d}" fill="url(#${id})"/><path d="${d}" fill="none" stroke="url(#${id}r)" stroke-width="1.4"/>`
    +`<path d="M-33 -118C-36 -92 -34 -70 -29 -52M34 -116C37 -92 36 -72 31 -54" stroke="url(#${id}r)" stroke-width="1" fill="none" opacity=".5"/>`
    +`<circle cx="0" cy="-118" r="26" fill="url(#${id}m)" class="dbl"/>${sp}</g></g>`
    +`<path d="${gr}" stroke="${cdim(col,.1)}" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/>`);
}
return{crow,hare,fox,owl,heron,bee,trout,deer,moth,toad,landFigure,person:landFigure};
})();
/* ================= story kit: shared by every chapter ================= */
const N={},HOT={},QUIET=[],PLACES=[],SKILLED=[];
const HOOKS={yard:[],yardText:[],nightfall:[],still:[],choices:{}},CHAPTERS=[],REG={};
/* visitors: who may come to sit with you when you stay a while (see "Stillness and visitors" in PLUGIN.md) */
const VIS=[],VISM={};
function visitor(d){
  if(!d||!d.id){console.warn('HS.visitor needs an id');return d}
  if(VISM[d.id]){console.warn(`visitor "${d.id}" already exists; overriding`);VIS.splice(VIS.indexOf(VISM[d.id]),1)}
  if(typeof d.figure!='function')console.warn(`visitor "${d.id}" has no figure(s,o) painter`);
  VIS.push(d);VISM[d.id]=d;return d}
/* dream levels: by art (register({dream:{art:level}})), by node (n.dream: number or s=>number), small worlds 2 by default,
   and a short lift that a choice or hotspot can give (HS.lift(level,nodes)) which fades one step per node */
const DREAM={chapter:2};
const outAt=a=>{try{return HS.spaceOf(a)=='out'}catch(e){return false}};
const dreamOf=(n,s)=>{let l=n.dream!=null?(typeof n.dream=='function'?n.dream(s):n.dream):DREAM[n.art]!=null?(typeof DREAM[n.art]=='function'?DREAM[n.art](s,n):DREAM[n.art])
    :MIC.has(n.art)?(n.d>=2?3:2):s&&pk(s)=='night'&&outAt(n.art)?1:0;
  if(s&&s.dl&&s.dl.n>0)l=Math.max(+l||0,s.dl.l);
  /* a journey with a visitor: the first page is level 2, every page after it 3 (a node may ask for more, never less) */
  if(s&&s.jr&&s.jr.step>0)l=Math.max(+l||0,s.jr.step<=1?2:3);return dlv(l)};
const lift=(l=2,count=3)=>s=>{s.dl={l:dlv(l),n:count|0||1}};
/* The registry. Every story file calls HS.register({...}) once (or a few times). See story/PLUGIN.md. */
function register(m){
  const id=m.id||'anon';REG[id]=REG[id]||{nodes:[]};
  if(m.nodes)for(const[k,v]of Object.entries(m.nodes)){if(N[k]&&!m.replace)console.warn(`[${id}] node "${k}" already exists; overriding`);N[k]=v;REG[id].nodes.push(k)}
  if(m.art)Object.assign(ART,m.art);
  if(m.live)Object.assign(LIVE,m.live);
  if(m.dream)Object.assign(DREAM,m.dream);
  if(m.hotspots)for(const[a,list]of Object.entries(m.hotspots))HOT[a]=(HOT[a]||[]).concat(list);
  (m.micro||[]).forEach(a=>MIC.add(a));
  (m.quiet||[]).forEach(k=>{if(!QUIET.includes(k))QUIET.push(k)});
  (m.skilled||[]).forEach(k=>{if(!SKILLED.includes(k))SKILLED.push(k)});
  (m.places||[]).forEach(p=>PLACES.push(Array.isArray(p)?p:[p.label,p.node,p.when]));
  const h=m.hooks||{};
  ['yard','yardText','nightfall','still'].forEach(k=>{if(h[k])HOOKS[k].push(h[k])});
  [].concat(m.visitors||[]).forEach(visitor);
  if(h.choices)for(const[k,fn]of Object.entries(h.choices))(HOOKS.choices[k]=HOOKS.choices[k]||[]).push(fn);
  [].concat(m.chapter||[],m.chapters||[]).forEach(c=>{CHAPTERS.push(c);CHAPTERS.sort((a,b)=>(a.order||0)-(b.order||0))});
  try{HS.ext({beds:m.beds,oneshots:m.oneshots,sfx:m.sfx,micro:m.micro,outdoor:m.outdoor,soft:m.soft})}catch(e){}
  return m;
}
const hookLines=(k,s)=>HOOKS[k].flatMap(fn=>{try{const r=fn(s);return r?[].concat(r):[]}catch(e){console.warn(k,e);return[]}});
/* yard hub: at most one hook choice per visit, rotating, so places still get their slots */
const yardExtra=s=>{const o=HOOKS.yard.flatMap(fn=>{try{const r=fn(s);return !r||!r.length?[]:typeof r[0]=='string'?[r]:r}catch(e){console.warn('yard',e);return[]}});return o.length?[o[(s.visits||0)%o.length]]:[]};
/* nightfall: at most two lines from the story files, taking turns by visit, so the night summary never piles up */
const nightLines=s=>{const L=hookLines('nightfall',s);if(L.length<=2)return L;const i=(s.visits||0)%L.length;return [L[i],L[(i+1)%L.length]]};
const chapterOf=s=>s.chap||(CHAPTERS[0]&&CHAPTERS[0].id)||'';
const nextChapter=id=>{const i=CHAPTERS.findIndex(c=>c.id==id);return i>=0?CHAPTERS[i+1]||null:null};
const enterChapter=id=>s=>{const c=CHAPTERS.find(x=>x.id==id);s.chap=id;if(c&&c.enter)c.enter(s)};
const glow=(x,y,rx,ry=rx,o=.6,cls='flick')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#lw)" class="${cls}" opacity="${o}"/>`;
const way=w=>s=>{s.ways[w]=(s.ways[w]||0)+1};
const both=(...a)=>s=>a.forEach(g=>g&&g(s));
const back=(label="Go back to the yard",g)=>[label,"yard",both(g,s=>s.visits++)];
const WAYS={watch:"You keep looking before you touch. The land seems to like being looked at.",try:"Your hands have failed at something already today. They seem none the worse for it.",ask:"You keep asking. Strange, how often something answers.",sit:"You keep sitting down. Things come closer when you do.",feel:"You keep feeling your way. Your hands know more than you thought."};
const topWay=s=>{let b='',m=0;for(const k in s.ways)if(s.ways[k]>m){m=s.ways[k];b=k}return b};
Object.assign(window.HS,{register,N,HOT,ART,LIVE,QUIET,PLACES,CHAPTERS,REG,way,both,back,topWay,WAYS,visitor,VIS,VISM,
  chapterOf,nextChapter,enterChapter,nightLines,yardExtra,hookLines,DREAM,dreamOf,lift,
  art:{W,H,PAL,pk,rng,mix,f,defs,skyL,land,cob,stars,milky,ridge,mist,grass,trees,spruces,cattails,shimmer,cairn,glyph,stag,goat,fire,house,barn,flatFlame,candleFlame,
   LDEF,glow,ffly,motes,rips,breathAt,point,IRIS,mdefs,mbase,mlens,anim,cells,bubs,rods,hyph,ring,glowAt,
   clouds,halo,moon,rays,haze,snow,steam,sparks,leaves,meteor,get CUR(){return CUR},
   DCOL,DNIGHT,DWARM,DDEFS,dream,bloom,biolum,aurora,lightLines,kaleido,mandala,phyllo,fractal,breathe,get DL(){return DL},
   ...CREATURES}});

/* ===== blend additions ===== */
/* Everything below is new for homestead/blend (track T4). The art kit above is the storybook's, with only these surgical edits:
   phase groups for twinkles, shimmer, cattails and tree sway (PH), particle caps (PCAP), smoke as a warm-grey gradient with
   no filter (SMKD), moon and star whites clamped to #efe6d2, stars and shimmer marked data-layer="sky", softer gloss on small-world
   cells and bubbles.
   New here, all optional and safe to call guarded (HS.art.lamp?HS.art.lamp(...):''):
     HS.steps(kind,n,o)                     footsteps: kind dirt|grass|stone|wood|snow|soft, o {gap,v,pan,at,fade}
     HS.art.lamp(x,y,r,warmth)              a pool of lamplight (warmth 0 cool to 1 ember)
     HS.art.windowWash(x,y,w,h,o)           light spilling from a window or door onto the ground, o {warmth,op,dir}
     HS.art.flame(x,y,s,o)                  layered tongues, flicker by opacity and scale from the bottom, o {seed,op}
     HS.art.flatFlame(x,y,w,h,o)            the round-door scene's flat honey and clay tongues (flicker, wiggle, glimmer), o {n,seed,glow,op}
     HS.art.candleFlame(x,y,s)              one flat honey drop; HS.art.roundWindow, jarShelf, fireMouth: the honey rooms (HS.honey)
     HS.art.smokeWisp(x,y,s,o)              two or three warm-grey wisps rising, o {n,op,lean}
     HS.art.mw.{milk,ink,seed,apple,vinegar,egg}(seed,o)   signature motions for small worlds (inside mdefs)
     HS.art.nightLife(seed,o)               fall night: moths round a light and cricket glints in the grass (instead of fireflies)
     HS.art.leafFall(seed,n,o) HS.art.breathMist(x,y,s) HS.art.dust(x,y,w,h,n,o)   ambient life, low counts
   Sound audit (C8): every sound name used by engine.js, worlds.js and the four regions (sfx, snd, sound, play) exists in snd/
   or is synthesized or registered (c_bare is c_water's own). Close-match aliases are registered below for names an engine
   default may ask for (by verb: take, open, use, put, pour, cut, knock; by material: wood, stone, water, earth, metal, fibre,
   seed, ash, alive, glass; and door, page, latch, splash, drip, match). A region's own sfx of the same name wins. */
(()=>{
const A=HS.art,f=A.f,rng=A.rng;
const RM=(()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}})();
const CO=(()=>{try{return matchMedia('(pointer:coarse)').matches}catch(e){return false}})();
const cap=(n,desk,phone)=>Math.max(0,Math.min(n|0,CO?phone:desk));
/* the motions, injected once: transforms and opacity only; reduced motion shows a still frame; a hidden page pauses */
try{if(!document.getElementById('bk-css')){const st=document.createElement('style');st.id='bk-css';st.textContent=`
.bkfl{transform-box:fill-box;transform-origin:50% 100%;animation:bkfl 1.6s ease-in-out infinite alternate}
@keyframes bkfl{0%{transform:scale(1,1);opacity:.92}45%{transform:scale(.94,1.07);opacity:1}100%{transform:scale(1.04,.93);opacity:.85}}
.bklamp{animation:bklamp 3.2s ease-in-out infinite alternate}
@keyframes bklamp{from{opacity:.82}to{opacity:1}}
.bkwisp{transform-box:fill-box;transform-origin:50% 100%;animation:bkwisp 9s linear infinite;opacity:0}
@keyframes bkwisp{0%{transform:translate(0,0) scale(.6);opacity:0}18%{opacity:1}100%{transform:translate(var(--lean,40px),-260px) scale(1.9);opacity:0}}
.bkglob{animation:bkglob 16s ease-in-out infinite alternate}
@keyframes bkglob{from{transform:translate(-14px,8px)}to{transform:translate(16px,-12px)}}
.bkset{animation:bkset 13s linear infinite;opacity:0}
@keyframes bkset{0%{transform:translate(0,-40px);opacity:0}15%{opacity:.9}80%{opacity:.7}100%{transform:translate(8px,150px);opacity:0}}
.bkunc{transform-box:fill-box;transform-origin:20% 80%;animation:bkunc 18s ease-in-out infinite alternate}
@keyframes bkunc{from{transform:rotate(-22deg) scale(.9)}to{transform:rotate(6deg) scale(1.04)}}
.bkwall{animation:bkwall 7s ease-in-out infinite alternate}
@keyframes bkwall{from{opacity:.35}to{opacity:.85}}
.bkthr{transform-box:fill-box;transform-origin:50% 0%;animation:bkthr 11s ease-in-out infinite alternate}
@keyframes bkthr{from{transform:skewX(-6deg) translateY(-4px)}to{transform:skewX(5deg) translateY(6px)}}
.bkmem{transform-box:fill-box;transform-origin:50% 50%;animation:bkmem 6.5s ease-in-out infinite alternate}
@keyframes bkmem{from{transform:scale(.985)}to{transform:scale(1.02)}}
.bkmoth{animation:bkmoth 7s ease-in-out infinite}
@keyframes bkmoth{0%{transform:translate(0,0)}25%{transform:translate(26px,-18px)}50%{transform:translate(4px,-34px)}75%{transform:translate(-24px,-12px)}100%{transform:translate(0,0)}}
.bkwing{transform-box:fill-box;transform-origin:50% 50%;animation:bkwing .32s ease-in-out infinite alternate}
@keyframes bkwing{from{transform:scaleX(1)}to{transform:scaleX(.35)}}
.bkleaf{animation:bkleaf 18s linear infinite;opacity:0}
@keyframes bkleaf{0%{transform:translate(0,-30px) rotate(0);opacity:0}10%{opacity:.85}50%{transform:translate(-90px,260px) rotate(160deg)}90%{opacity:.7}100%{transform:translate(-40px,560px) rotate(330deg);opacity:0}}
.bkmist{transform-box:fill-box;transform-origin:0% 50%;animation:bkmist 4.6s ease-out infinite;opacity:0}
@keyframes bkmist{0%{transform:translate(0,0) scale(.4);opacity:0}25%{opacity:.5}100%{transform:translate(40px,-14px) scale(1.6);opacity:0}}
.bkdust{animation:bkdust 20s ease-in-out infinite alternate}
@keyframes bkdust{0%{transform:translate(0,0);opacity:.15}50%{opacity:.8}100%{transform:translate(18px,-46px);opacity:.25}}
.bkspin{transform-box:fill-box;transform-origin:50% 50%;animation:bkspin 30s linear infinite}
@keyframes bkspin{to{transform:rotate(360deg)}}
.bkrow{animation:bkrow 9s ease-in-out infinite alternate}
@keyframes bkrow{from{transform:translate(-30px,6px)}to{transform:translate(30px,-6px)}}
.bkember{transform-box:fill-box;transform-origin:50% 50%;animation:bkember 5s ease-in-out infinite alternate}
@keyframes bkember{from{opacity:.45;transform:scale(.9)}to{opacity:1;transform:scale(1.08)}}
html.bk-hidden .scene *{animation-play-state:paused!important}
@media(prefers-reduced-motion:reduce){.bkfl,.bklamp,.bkglob,.bkunc,.bkwall,.bkthr,.bkmem,.bkmoth,.bkwing,.bkdust,.bkspin,.bkrow,.bkember{animation:none}
 .bkwisp,.bkset,.bkleaf,.bkmist{animation:none;opacity:.35}}`;document.head.appendChild(st)}}catch(e){}
try{document.addEventListener('visibilitychange',()=>{try{document.documentElement.classList.toggle('bk-hidden',!!document.hidden)}catch(e){}})}catch(e){}

/* ---------- sound: footsteps from outside the sound engine, and close-match aliases ---------- */
let STEP=null;
const AL={take:['cloth_1','soft_1'],open:['hinge_1','latch_1'],use:['wood_knock_1','soft_1'],put:['soft_1'],pour:['splash_1','plop_1'],cut:['knife_1'],knock:['wood_knock_1','wood_knock_2'],
 wood:['wood_knock_1','wood_knock_2','wood_light_1'],stone:['arc_stone_1','arc_stone_2','waters_stone_1'],water:['plop_1','plop_2','plop_3'],earth:['mud_1','mud_2','crumble_1'],
 metal:['tin_1','chain_1','iron_open_1'],fibre:['cloth_1','tear_1'],seed:['garden_rattle_1'],ash:['crumble_1','hearth_sweep'],alive:['soft_1','cloth_1'],glass:['glass_1','jar_1'],
 door:['door_open_1'],page:['page_1','paper_1','arc_page'],latch:['latch_1'],splash:['splash_1','splash_2'],drip:['waters_drip_1','waters_drip_2'],match:['match_1','match_2']};
const sfx={__bkSteps:k=>{const a=STEP;if(a)k.steps(a.kind,a.n,a.gap,a.v,a.o)}};
for(const[nm,L]of Object.entries(AL))sfx[nm]=k=>k.play(L,{v:.14,w:.25});
try{HS.ext({sfx})}catch(e){}
HS.steps=(kind='dirt',n=3,o={})=>{STEP={kind,n:Math.max(1,Math.min(8,n|0)),gap:o.gap||.5,v:o.v||.14,o};try{HS.sfx('__bkSteps')}catch(e){}STEP=null};
HS.soundAliases=Object.keys(AL);

/* ---------- light ---------- */
const warmC=w=>{w=Math.max(0,Math.min(1,w==null?.7:w));return[A.mix('#d8dcea','#ffe2ae',w),A.mix('#a9b4d0','#f2a65a',w)]};
const gid=(p,c)=>p+c[0].slice(1)+c[1].slice(1);
function lamp(x,y,r=120,warmth=.7){const c=warmC(warmth),id=gid('bkl',c);
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${c[0]}" stop-opacity=".85"/><stop offset=".22" stop-color="${c[1]}" stop-opacity=".32"/><stop offset="1" stop-color="${c[1]}" stop-opacity="0"/></radialGradient></defs>`+
   `<g class="bklamp"><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${id})"/></g><circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(2,r*.03))}" fill="${c[0]}" opacity=".9"/>`}
function windowWash(x,y,w=60,h=80,o={}){const c=warmC(o.warmth),id=gid('bkw',c),op=o.op==null?.5:o.op,dir=o.dir||1,L=h*2.2;
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}" stop-opacity=".55"/><stop offset="1" stop-color="${c[1]}" stop-opacity="0"/></linearGradient></defs>`+
   `<g opacity="${op}" class="bklamp"><rect x="${f(x-w/2)}" y="${f(y-h/2)}" width="${f(w)}" height="${f(h)}" rx="${f(w*.12)}" fill="${c[0]}" opacity=".75"/>`+
   `<path d="M${f(x-w/2)} ${f(y+h/2)}L${f(x+w/2)} ${f(y+h/2)}L${f(x+w*.9+dir*w*.6)} ${f(y+h/2+L)}L${f(x-w*.9+dir*w*.6)} ${f(y+h/2+L)}Z" fill="url(#${id})"/></g>`}
const FLG=`<defs><radialGradient id="bkfo" cx="50%" cy="85%" r="70%"><stop offset="0" stop-color="#ffd27a"/><stop offset=".55" stop-color="#f08a3c" stop-opacity=".85"/><stop offset="1" stop-color="#b8442a" stop-opacity="0"/></radialGradient><radialGradient id="bkfi" cx="50%" cy="85%" r="60%"><stop offset="0" stop-color="#fff4d8"/><stop offset=".6" stop-color="#ffd27a" stop-opacity=".8"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient></defs>`;
function flame(x,y,s=1,o={}){const r=rng(o.seed||7);let g=FLG+`<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})" opacity="${o.op==null?1:o.op}"><ellipse cx="0" cy="-6" rx="46" ry="16" fill="#ffb060" opacity=".25"/>`;
  [[0,'bkfo',1,1.7],[-12,'bkfo',.66,1.4],[13,'bkfo',.7,1.9],[0,'bkfi',.6,1.2],[4,'bkfi',.36,1]].forEach(([dx,c,k,du])=>{const lean=(r()-.5)*18;
   g+=`<path class="bkfl" style="animation-duration:${f(du*(.9+r()*.2))}s;animation-delay:-${f(r()*2)}s" d="M${f(dx-16*k)} 0C${f(dx-30*k)} ${f(-24*k)} ${f(dx-16*k)} ${f(-56*k)} ${f(dx-4*k)} ${f(-82*k)}C${f(dx+lean*k*.2)} ${f(-98*k)} ${f(dx+lean*k*.7)} ${f(-108*k)} ${f(dx+lean*k)} ${f(-120*k)}C${f(dx+6*k)} ${f(-92*k)} ${f(dx+18*k)} ${f(-70*k)} ${f(dx+24*k)} ${f(-36*k)}C${f(dx+28*k)} ${f(-16*k)} ${f(dx+22*k)} ${f(-4*k)} ${f(dx+16*k)} 0Z" fill="url(#${c})"/>`});
  return g+'</g>'}
function smokeWisp(x,y,s=1,o={}){const n=cap(o.n||3,3,2),r=rng(o.seed||Math.round(x+y));let g=`<defs><radialGradient id="bkwg"><stop offset="0" stop-color="#8a8078"/><stop offset=".55" stop-color="#8a8078" stop-opacity=".5"/><stop offset="1" stop-color="#8a8078" stop-opacity="0"/></radialGradient></defs><g opacity="${o.op==null?.18:o.op}">`;
  for(let i=0;i<n;i++)g+=`<ellipse cx="${f(x+(r()-.5)*10*s)}" cy="${f(y)}" rx="${f(22*s)}" ry="${f(18*s)}" fill="url(#bkwg)" class="bkwisp" style="--lean:${f((o.lean==null?40:o.lean)*s)}px;animation-delay:-${f(i*9/n+r())}s;animation-duration:${f(8+r()*3)}s"/>`;
  return g+'</g>'}

/* ---------- small worlds: signature motions (paint inside A.mdefs, which sets the glow colour) ---------- */
const box=o=>o.box||[200,180,1400,800];
const mw={
 /* fat globules drifting: soft cream discs, matte, a little brighter at the rim */
 milk(seed,o={}){const r=rng(seed),b=box(o),n=cap(o.n||22,30,16),col=o.col||'#f4ead2';let g=`<g opacity="${o.op||.8}">`;
  for(let i=0;i<n;i++){const x=b[0]+r()*(b[2]-b[0]),y=b[1]+r()*(b[3]-b[1]),R=6+Math.pow(r(),2)*34;g+=`<g class="bkglob" style="animation-delay:-${f(r()*16)}s;animation-duration:${f(13+r()*9)}s"><circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="${col}" opacity=".16"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(R)}" fill="none" stroke="${col}" stroke-opacity=".45" stroke-width="${f(1+R/22)}"/></g>`}
  return g+'</g>'},
 /* grains settling: specks that sink slowly through dark water and fade on the way down */
 ink(seed,o={}){const r=rng(seed),b=box(o),n=cap(o.n||30,36,18),col=o.col||'#c9b48a';let g='<g>';
  for(let i=0;i<n;i++)g+=`<circle cx="${f(b[0]+r()*(b[2]-b[0]))}" cy="${f(b[1]+r()*(b[3]-b[1])*.7)}" r="${f(1.2+r()*2.6)}" fill="${col}" class="bkset" style="animation-delay:-${f(r()*13)}s;animation-duration:${f(11+r()*8)}s"/>`;
  return g+'</g>'},
 /* a slow uncurl: a folded shoot opening a little and closing again, with its two seed leaves */
 seed(seed,o={}){const x=o.x||800,y=o.y||560,s=o.s||1,col=o.col||'#cfd8a0';
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="40" rx="150" ry="90" fill="${col}" opacity=".07"/><g class="bkunc"><path d="M-60 60C-70 0 -30 -70 30 -80C80 -86 104 -40 80 -10C62 12 30 4 34 -18C37 -34 56 -36 60 -24" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round" opacity=".75"/>`+
   `<path d="M30 -80C10 -120 -40 -126 -60 -104C-30 -96 0 -90 30 -80Z" fill="${col}" opacity=".45"/><path d="M30 -80C60 -122 110 -118 124 -92C94 -88 60 -84 30 -80Z" fill="${col}" opacity=".38"/></g></g>`},
 /* cell walls: a loose honeycomb whose walls brighten and dim, a few at a time */
 apple(seed,o={}){const r=rng(seed),b=box(o),col=o.col||'#e8c890',S=o.size||70;let g=`<g fill="none" stroke="${col}" stroke-linejoin="round">`;const groups=['','','',''];let k=0;
  for(let y=b[1];y<b[3];y+=S*1.5)for(let x=b[0]+((Math.round((y-b[1])/(S*1.5))%2)?S*.87:0);x<b[2];x+=S*1.74){let d='';for(let j=0;j<6;j++){const a=Math.PI/3*j+Math.PI/6,rr=S*(.92+r()*.14);d+=(j?'L':'M')+f(x+Math.cos(a)*rr)+' '+f(y+Math.sin(a)*rr)}
   groups[(k++)%4]+=`<path d="${d}Z" stroke-width="${f(2+r()*2)}"/>`+(r()<.4?`<circle cx="${f(x+(r()-.5)*S*.6)}" cy="${f(y+(r()-.5)*S*.6)}" r="${f(3+r()*5)}" fill="${col}" fill-opacity=".25" stroke="none"/>`:'')}
  return g+groups.map((x,i)=>x?`<g class="bkwall" style="animation-delay:-${f(i*1.8)}s">${x}</g>`:'').join('')+'</g>'},
 /* threads of mother: pale ribbons hanging in the liquid, swaying very slowly */
 vinegar(seed,o={}){const r=rng(seed),b=box(o),n=cap(o.n||7,9,5),col=o.col||'#e6dcb8';let g='<g fill="none" stroke-linecap="round">';
  for(let i=0;i<n;i++){const x=b[0]+r()*(b[2]-b[0]),y=b[1]+r()*120,L=220+r()*360;let d=`M${f(x)} ${f(y)}`;for(let j=1;j<=4;j++)d+=`Q${f(x+(r()-.5)*120)} ${f(y+L*(j-.5)/4)} ${f(x+(r()-.5)*50)} ${f(y+L*j/4)}`;
   g+=`<g class="bkthr" style="animation-delay:-${f(r()*11)}s;animation-duration:${f(9+r()*6)}s"><path d="${d}" stroke="${col}" stroke-width="${f(10+r()*16)}" opacity=".08"/><path d="${d}" stroke="${col}" stroke-width="${f(1.5+r()*1.5)}" opacity=".4"/></g>`}
  return g+'</g>'},
 /* a yolk membrane: one great curved skin, breathing, with light running round its rim */
 egg(seed,o={}){const x=o.x||800,y=o.y||470,R=o.r||300,col=o.col||'#f0c870';
  return `<g class="bkmem"><circle cx="${x}" cy="${y}" r="${R}" fill="${col}" opacity=".1"/><circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="${col}" stroke-opacity=".5" stroke-width="3"/><circle cx="${x}" cy="${y}" r="${f(R*.97)}" fill="none" stroke="#fff4d8" stroke-opacity=".14" stroke-width="10"/>`+
   `<path d="M${f(x-R*.7)} ${f(y-R*.55)}A${R} ${R} 0 0 1 ${f(x+R*.2)} ${f(y-R*.97)}" stroke="#fff4d8" stroke-opacity=".3" stroke-width="4" fill="none" stroke-linecap="round"/></g>`}
};

/* ---------- ambient life ---------- */
/* fall night: a few moths circling a light, and crickets: tiny glints low in the grass that come and go */
function nightLife(seed,o={}){const r=rng(seed),lx=o.x||800,ly=o.y||560,n=cap(o.moths==null?3:o.moths,4,2),c=cap(o.crickets==null?8:o.crickets,10,5),y0=o.y0||760,y1=o.y1||880;let g='<g>';
  for(let i=0;i<n;i++){const a=r()*6.28,d=30+r()*50,x=lx+Math.cos(a)*d,y=ly+Math.sin(a)*d*.6;g+=`<g class="bkmoth" style="animation-delay:-${f(r()*7)}s;animation-duration:${f(5+r()*4)}s"><g class="bkwing" style="animation-delay:-${f(r())}s"><path d="M${f(x)} ${f(y)}l-7 -4l1 7zM${f(x)} ${f(y)}l7 -4l-1 7z" fill="#e6dccb" opacity=".75"/></g></g>`}
  const L=[];for(let i=0;i<c;i++)L.push(`<circle cx="${f((o.x0||100)+r()*((o.x1||1500)-(o.x0||100)))}" cy="${f(y0+r()*(y1-y0))}" r="${f(.9+r()*.8)}" fill="#e8f0d8"/>`);
  for(let b=0;b<4;b++){const sl=L.filter((_,i)=>i%4==b);if(sl.length)g+=`<g class="tw" style="animation-delay:-${f(b*.6)}s;animation-duration:${f(.9+b*.25)}s">${sl.join('')}</g>`}
  return g+'</g>'}
function leafFall(seed,n=5,o={}){const r=rng(seed),k=cap(n,8,4),cols=o.cols||['#a8642c','#8a5a2a','#b88a3a','#7a4a26'],x0=o.x0==null?200:o.x0,x1=o.x1==null?1400:o.x1,y0=o.y0==null?120:o.y0;let g='<g>';
  for(let i=0;i<k;i++)g+=`<g class="bkleaf" style="animation-delay:-${f(r()*18)}s;animation-duration:${f(15+r()*8)}s"><path transform="translate(${f(x0+r()*(x1-x0))} ${f(y0+r()*60)}) rotate(${f(r()*360)})" d="M-7 0Q0 -6 7 0Q0 6 -7 0Z" fill="${cols[i%cols.length]}" opacity=".85"/></g>`;
  return g+'</g>'}
function breathMist(x,y,s=1){return `<defs><radialGradient id="bkbm"><stop offset="0" stop-color="#e8e6ee" stop-opacity=".7"/><stop offset="1" stop-color="#e8e6ee" stop-opacity="0"/></radialGradient></defs>`+
  [0,2.3].map(d=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(26*s)}" ry="${f(12*s)}" fill="url(#bkbm)" class="bkmist" style="animation-delay:-${d}s"/>`).join('')}
function dust(x,y,w,h,n=10,o={}){const r=rng(o.seed||Math.round(x*3+y)),k=cap(n,16,8),col=o.col||'#ffe6b8';let g='<g>';
  for(let i=0;i<k;i++){const t=r();g+=`<circle cx="${f(x+(r()-.5)*w*(.4+t*.6))}" cy="${f(y+t*h)}" r="${f(.9+r()*1.4)}" fill="${col}" class="bkdust" style="animation-delay:-${f(r()*20)}s;animation-duration:${f(16+r()*10)}s"/>`}
  return g+'</g>'}

Object.assign(HS.art,{lamp,windowWash,flame,smokeWisp,mw,nightLife,leafFall,breathMist,dust,cap,PH:(cls,parts,k=4,seed=1,dur=6,spread=5)=>{k=Math.max(1,Math.min(k,parts.length||1));const per=Math.ceil(parts.length/k);let o='';for(let g=0;g<k;g++){const sl=parts.slice(g*per,(g+1)*per);if(sl.length)o+=`<g class="${cls}" style="animation-delay:-${f(g*spread/k)}s;animation-duration:${f(dur*(.9+g*.07))}s">${sl.join('')}</g>`}return o},reducedMotion:RM,coarse:CO});
})();
/* ================= blend (T4): the mystery's small art =================
   Crayon on paper (muted, waxy, never glossy): the four drawings slid under the door, each with a small bird in white
   crayon hidden in its corner; a white feather; a white crayon stub worn to a thumb; lines scratched in ash; a struck
   question glyph; and a torn outline for what is not found yet. Scene pieces are in art units (1600 x 900), icons in a
   -50..50 box, glyphs are stroke paths in a 40 x 40 box. No filters, nothing animated: these are still things. */
(()=>{const A=HS.art,f=A.f||(n=>Math.round(n*10)/10),rng=A.rng;
const INK={pink:'#d29aa6',green:'#7d9c6c',yellow:'#d6b45a',blue:'#7f98c4',brown:'#86684c',red:'#b45c4c',orange:'#d48848',grey:'#5e5866',sky:'#9fb4cc',white:'#fbf8ef'};
/* a crayon line: the same path laid three times, a little off, waxy and uneven */
const cray=(d,col,w=7,seed=1,op=.9)=>{const r=rng(seed);let o='';for(let i=0;i<3;i++)o+=`<path d="${d}" transform="translate(${f((r()-.5)*w*.5)} ${f((r()-.5)*w*.5)})" fill="none" stroke="${col}" stroke-width="${f(w*(.5+r()*.4))}" stroke-linecap="round" stroke-linejoin="round" opacity="${f(op*(.45+r()*.3))}"/>`;return o};
/* a crayon fill: a zigzag back and forth across an ellipse, the way a child colours in */
const scrib=(cx,cy,rx,ry,col,seed=3,w=6,n)=>{const r=rng(seed);n=n||Math.max(4,Math.round(ry/4));let d='';
  for(let i=0;i<=n;i++){const y=cy-ry+i/n*2*ry,k=Math.sqrt(Math.max(0,1-Math.pow((y-cy)/ry,2))),x0=cx-rx*k+(r()-.5)*5,x1=cx+rx*k+(r()-.5)*5;d+=(i?'L':'M')+f(i%2?x1:x0)+' '+f(y)}
  return cray(d,col,w,seed,.72)};
/* the four margin glyphs of the drawings (the story's grammar: an open hand, a dot in a ring, a circle, an eye), and three
   of the mystery's own: a feather, a crayon, a question struck through */
const MG={hand:'<path d="M12 30C9 24 8 19 9 15M9 15C9 12 13 12 13 15L14 22M14 22L14 9C14 6 18 6 18 9L18 21M18 21L18 7C18 4 22 4 22 7L22 21M22 21L22 9C22 6 26 6 26 9L26 24M26 24L28 18C29 15 33 16 32 19L28 31C26 35 22 36 18 36C15 36 13 34 12 30"/>',
 ring:'<circle cx="20" cy="20" r="12"/><circle cx="20" cy="20" r="2.2" fill="currentColor"/>',circle:'<circle cx="20" cy="20" r="13"/>',
 eye:'<path d="M5 20Q20 7 35 20Q20 33 5 20Z"/><circle cx="20" cy="20" r="4"/>',
 feather:'<path d="M10 34Q20 22 31 6"/><path d="M14 29Q8 22 13 14Q20 6 31 6Q30 17 24 24Q19 29 14 29Z"/><path d="M17 25l-5 -3M21 20l-6 -4M25 15l-6 -4"/>',
 crayon:'<path d="M9 29L25 13L31 19L15 35Z"/><path d="M25 13L29 7L33 11L31 19"/><path d="M13 31L19 25"/>',
 q:'<path d="M14 14Q14 7 20 7Q27 7 27 14Q27 19 21 22L20 27"/><path d="M20 32.5v.5"/>',
 qstruck:'<path d="M14 14Q14 7 20 7Q27 7 27 14Q27 19 21 22L20 27"/><path d="M20 32.5v.5"/><path d="M6 23L34 16"/>'};
const glyphAt=(g,x,y,s=1,col=INK.grey)=>`<g transform="translate(${f(x-20*s)} ${f(y-20*s)}) scale(${f(s)})" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity=".75">${MG[g]||MG.circle}</g>`;
/* a small bird in white crayon, sitting, facing left. White on cream paper: easy to miss, there once you look */
function whiteBird(x,y,s=1,o={}){const c=o.col||INK.white,rim=o.rim||'#8e8a96',r=rng(7);
  const body='M20 2Q12 -9 -2 -8Q-6 -16 -14 -14Q-20 -13 -22 -9L-31 -7L-22 -4Q-20 2 -10 5Q4 9 20 2ZM18 1L34 3L30 -3Z';
  let h='';for(let i=0;i<7;i++){const yy=-10+i*2.4;h+=`<path d="M${f(-16+r()*4)} ${f(yy)}L${f(14-r()*6)} ${f(yy+1+r()*2)}" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".55"/>`}
  return `<g class="mwbird" transform="translate(${f(x)} ${f(y)}) scale(${f(o.flip?-s:s)} ${f(s)})"><path d="${body}" fill="${c}" opacity=".92"/>${h}`
   +`<path d="${body}" fill="none" stroke="${rim}" stroke-width="1.4" stroke-opacity=".5" stroke-linejoin="round"/><path d="M-2 -4Q8 -7 16 -1" stroke="${rim}" stroke-width="1.1" fill="none" opacity=".4"/>`
   +`<circle cx="-15" cy="-10" r="1.4" fill="#3a3640"/><path d="M-4 5l-2 7M3 5l1 7" stroke="${rim}" stroke-width="1.4" stroke-linecap="round" opacity=".6"/></g>`}
/* stick people the way a small child draws them: a round head, a body, arms where they are needed */
const head=(x,y,r,seed,hair)=>cray(`M${x+r} ${y}A${r} ${r} 0 1 0 ${x-r} ${y}A${r} ${r} 0 1 0 ${x+r} ${y}`,INK.grey,4,seed,.85)+(hair?scrib(x,y-r*.55,r*.9,r*.45,hair,seed+1,4,3):'');
const CARD={
 /* spring: a girl holding her hand out flat to a goat, nothing in it; blossoms on the tree behind; an open hand in the corner */
 1:()=>cray('M16 344Q160 330 300 342T586 336','#7d9c6c',8,11)+[60,120,190,260,350,430,500,560].map((x,i)=>cray(`M${x} 343l-4 -14M${x+8} 342l3 -12`,INK.green,4,20+i,.6)).join('')
  +cray('M92 342L98 210M97 252L70 226M98 228L126 204',INK.brown,9,12)+[[92,186],[64,206],[126,190],[108,160],[76,170],[136,214]].map(([x,y],i)=>scrib(x,y,17,13,INK.pink,30+i,5)).join('')
  +head(248,214,17,40,INK.yellow)+scrib(248,268,22,34,INK.blue,41,6)+cray('M248 232L248 300M236 300L232 334M260 300L264 334M250 250L246 288M252 250L318 252M318 252L340 250',INK.grey,4,42)
  +cray('M332 244L350 238',INK.grey,3,43)+scrib(432,276,56,28,'#efe9dc',50,6)+cray('M376 276Q380 246 430 248Q488 248 490 278Q486 304 432 304Q380 304 376 276Z',INK.grey,4,51)
  +cray('M378 262Q360 252 352 258Q346 266 358 272Q370 276 380 270M364 256L340 236M372 254L362 228M398 304L396 340M414 304L416 340M456 304L454 340M474 302L478 338M490 270L504 258',INK.grey,4,52)
  +`<circle cx="360" cy="260" r="2.4" fill="#3a3640"/>`,
 /* summer: a girl lying in tall grass with her ear on the ground, a small deer far off; a dot in a ring in the corner */
 2:()=>{let g=scrib(300,300,290,58,INK.yellow,60,8,18);for(let i=0;i<26;i++){const x=24+i*21;g+=cray(`M${x} 350Q${x+4} 300 ${x-6} ${246+(i*37)%40}`,i%3?INK.yellow:'#c8a040',5,70+i,.75)}
  g+=head(176,318,16,80,INK.yellow)+cray('M192 322L300 330M232 326L238 312M240 328L282 344M300 330L344 326M300 332L340 342',INK.grey,4,81)+scrib(250,326,40,9,INK.blue,82,5,4);
  g+=cray('M466 212Q480 204 496 210M466 212L462 232M472 214L470 234M490 212L490 232M496 210L500 230M496 210L504 198L510 200',INK.brown,4,83)+scrib(480,210,16,6,INK.brown,84,4,3)+cray('M20 120Q300 96 580 124',INK.sky,5,85,.35);return g},
 /* fall: a girl on a hill letting go of a kite string, the string going up in a loop; apples red on the tree; a circle */
 3:()=>scrib(300,360,300,52,'#a08a52',90,7,12)+cray('M0 338Q300 214 600 338',INK.green,8,91)+head(276,212,15,92,INK.yellow)+scrib(276,258,18,28,INK.red,93,5)
  +cray('M276 228L276 288M266 288L260 320M286 288L292 320M276 240L300 208M276 244L254 262',INK.grey,4,94)
  +cray('M300 206Q340 150 320 110Q300 80 340 76Q380 74 372 108Q366 132 408 110Q440 92 446 70',INK.grey,2.6,95,.7)
  +scrib(462,56,22,30,INK.red,96,5)+cray('M462 26L484 56L462 86L440 56Z',INK.red,4,97)+cray('M462 86Q452 110 470 126Q486 140 474 160',INK.orange,3,98)
  +cray('M500 344L506 230',INK.brown,9,99)+scrib(506,196,58,46,INK.green,100,6)+[[484,182],[520,174],[530,210],[494,214],[510,198]].map(([x,y],i)=>scrib(x,y,8,8,INK.red,110+i,4,3)).join(''),
 /* winter: a girl in the window seat, knees up, very still; big blue dots of snow outside; the stove in orange; an eye */
 4:()=>{let g=cray('M70 52H340V300H70Z',INK.brown,7,120)+cray('M205 52V300M70 176H340',INK.brown,5,121);const r=rng(122);
  for(let i=0;i<22;i++)g+=`<circle cx="${f(84+r()*244)}" cy="${f(64+r()*222)}" r="${f(5+r()*4)}" fill="${INK.blue}" opacity="${f(.5+r()*.3)}"/>`;
  g+=cray('M56 304H354',INK.brown,10,123)+head(150,232,15,124,INK.yellow)+cray('M150 248L176 292M176 292L214 290M176 292L196 262L214 290M160 262L196 262',INK.grey,4,125)+scrib(170,276,22,16,INK.pink,126,5,4);
  g+=cray('M420 340V214H520V340M432 214V182H508V214M452 182V120',INK.grey,6,127)+scrib(470,286,40,34,INK.orange,128,6)+cray('M448 300Q458 266 470 290Q480 254 494 296',INK.red,4,129);return g}};
const CAP={1:'JUNIPER SAYS YES IF YOU ASK.',2:'I CAN HEAR THEM COMING.',3:'LET IT GO ALL THE WAY ROUND.',4:'STAYING IN. WATCHING THE SNOW.'};
const GLY={1:'hand',2:'ring',3:'circle',4:'eye'};
/* one drawing on its paper, centred at x,y, w wide (the paper is 600 x 420 inside). o.caption:false leaves the words off;
   o.bird:false leaves the white bird out (never, in the game: she is in every one) */
function drawing(k,x=800,y=330,w=640,o={}){const s=w/600,rot=o.rot!=null?o.rot:[0,-2.2,1.6,-1.2,2][k]||0,inner=(CARD[k]||CARD[1])();
  const paper=o.paper||'#e6dcc4';
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${f(s)}) translate(-300 -210)">`
   +`<rect x="6" y="10" width="600" height="420" rx="6" fill="#000" opacity=".28"/><rect width="600" height="420" rx="5" fill="${paper}"/>`
   +`<path d="M0 210H600M300 0V420" stroke="#b8ab92" stroke-width="2" opacity=".5"/><path d="M0 212H600" stroke="#fff8e8" stroke-width="1.5" opacity=".35"/>`
   +inner+glyphAt(GLY[k]||'circle',548,366,1.3)
   +(o.caption===false?'':`<text x="300" y="404" text-anchor="middle" font-family="Caveat,cursive" font-weight="700" font-size="27" letter-spacing="1" fill="#5a4c6a" opacity=".82">${CAP[k]||''}</text>`)
   +(o.bird===false?'':whiteBird(546,46,1.15))
   +`<rect width="600" height="420" rx="5" fill="#3a2a40" opacity="${o.dim!=null?o.dim:.06}"/></g>`}
/* a white feather, quill down at x,y, leaning by rot degrees */
function feather(x,y,s=1,rot=-30,o={}){const c=o.col||'#efedf2',sh=o.shade||'#a8a6b8';let b='';
  for(let i=0;i<14;i++){const t=i/13,yy=-10-t*92,L=(1-Math.pow(t-.45,2)*2.6)*22;b+=`<path d="M0 ${f(yy)}Q${f(-L*.6)} ${f(yy-4)} ${f(-L)} ${f(yy-12)}M0 ${f(yy)}Q${f(L*.5)} ${f(yy-4)} ${f(L*.85)} ${f(yy-12)}" stroke="${sh}" stroke-width=".9" fill="none" opacity=".55"/>`}
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${f(s)})"><path d="M0 -10C-22 -26 -24 -70 -4 -108Q2 -112 6 -106C24 -70 20 -28 0 -10Z" fill="${c}" opacity=".92"/>${b}`
   +`<path d="M-6 -60l-10 -4M8 -44l9 -2" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M0 14L0 -106" stroke="${sh}" stroke-width="2" stroke-linecap="round"/></g>`}
/* a stub of white crayon, worn to the length of a thumb, the paper torn back */
function crayonStub(x,y,s=1,rot=-18){return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${f(s)})"><ellipse cx="2" cy="16" rx="30" ry="5" fill="#000" opacity=".22"/>`
  +`<path d="M-26 -9H14L26 -3Q30 0 26 3L14 9H-26Q-30 0 -26 -9Z" fill="#f4f1ea"/><path d="M14 -9L26 -3Q30 0 26 3L14 9" fill="#e4e0d6"/><path d="M-26 5H14" stroke="#c8c4bc" stroke-width="2"/>`
  +`<path d="M-26 -9H0L3 -5L-1 -1L4 3L0 9H-26Z" fill="#b9b4c4" opacity=".8"/><path d="M-20 -3h12M-20 2h9" stroke="#8a8496" stroke-width="1.3" opacity=".6"/><ellipse cx="-26" cy="0" rx="3" ry="9" fill="#dedad0"/></g>`}
/* lines scratched in banked ash with a stick: a gate, a house with smoke, and a figure at the gate drawn from behind */
function ashLines(x,y,s=1){const L='#3a3632',H='#b8b2aa',d=['M-90 10H-30M-90 -6H-30M-90 -22H-30M-90 26V-30M-30 26V-30','M10 26V-6L40 -26L70 -6V26ZM30 26V8H44V26','M60 -16Q66 -32 58 -44Q52 -56 62 -66','M-60 30Q-60 18 -58 6M-58 6Q-66 -2 -58 -8Q-50 -2 -58 6M-64 30L-60 18L-54 30'];
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})" fill="none" stroke-linecap="round">${d.map(p=>`<path d="${p}" stroke="${H}" stroke-width="5" opacity=".35"/><path d="${p}" stroke="${L}" stroke-width="2.2" opacity=".8"/>`).join('')}</g>`}
/* icons for the dock (-50..50) */
const icon={feather:()=>feather(4,40,.72,-28),crayon:()=>crayonStub(0,0,1.25,-28),
 drawing:()=>`<g transform="rotate(-6)"><rect x="-38" y="-28" width="76" height="56" rx="3" fill="#e6dcc4"/><path d="M-38 0H38M0 -28V28" stroke="#b8ab92" stroke-width="1.2"/>`
  +`<circle cx="-14" cy="-6" r="6" fill="none" stroke="${INK.grey}" stroke-width="2"/><path d="M-14 0V14M-22 6H-6" stroke="${INK.grey}" stroke-width="2" stroke-linecap="round"/><path d="M-34 22Q0 16 34 22" stroke="${INK.green}" stroke-width="3" opacity=".7" fill="none"/>`
  +whiteBird(26,-18,.42)+'</g>'};
/* what is not found yet: a torn, dashed outline, page (tall), drawing (wide) or mark (a little stone) */
function tornOutline(kind,o={}){const col=o.col||'currentColor',op=o.op||.55,dash='4 4';
  const P={page:'M8 10L18 6L24 10L34 5L44 9L52 6V74H8Z',drawing:'M4 12L16 8L24 13L40 7L52 12L66 8L76 12V60H4Z',mark:'M12 62Q8 44 20 36Q30 30 42 34Q54 40 50 56Q46 66 30 66Q16 66 12 62Z'};
  const vb=kind=='drawing'?'0 0 80 70':'0 0 60 80';
  return {vb,svg:`<path d="${P[kind]||P.page}" fill="none" stroke="${col}" stroke-width="1.6" stroke-dasharray="${dash}" stroke-linejoin="round" opacity="${op}"/>`}}
Object.assign(A,{crayon:{cray,scrib,INK},drawing,whiteBird,feather,crayonStub,ashLines,mGlyphs:MG,mIcon:icon,tornOutline,glyphAt});
})();
/* ================= blend: the honey rooms =================
   The round-door scene's warm flat look, blended into the storybook's rooms (the engine adds HS.honey(...) over the
   picture of every place, blend.css gives rooms their honey light and paper grain). Flat shapes in honey and clay, no
   gloss: a round window, a shelf of ferments, a flat flame wherever something burns. Art units (1600 x 900); placed per
   picture where the wall is clear, never over a thing's ring. Nothing here catches a tap (the layer is aria-hidden). */
(()=>{const A=HS.art,f=A.f,rng=A.rng;
const C={paper:'#F3E7CC',edge:'#C9AE80',ink:'#3A2817',soft:'#6E5638',grass:'#6F8A4E',moss:'#4C6A33',honey:'#C98A2B',rust:'#9A4B2A',field:'#FBF4E2',glow:'#FFD58A',amber:'#E9A24E',clay:'#8A4E1E',brass:'#E3B44A',sun:'#F4D35E',wood:'#5E4128',shelf:'#5E3E24'};
const JARS=['#E2A93B','#C9503A','#B9C46A','#D99A3E','#EFE8D8','#6E8A3A','#C98A2B','#7E4A6E'];
/* a round window: a thick wooden ring, the evening in it (or the night), a far ridge, a cross of mullions */
function roundWindow(x,y,r,o={}){const id='hrw'+Math.round(x)+'_'+Math.round(y),nt=!!o.night;
 const top=nt?'#141a38':'#4E5E86',bot=nt?'#3a3458':'#E7A07C',ridge=nt?'#1c2a22':'#3D5A35',far=nt?'#2a3040':'#6E8A4E';
 let g=`<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient><clipPath id="${id}c"><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/></clipPath></defs>`;
 g+=`<circle cx="${f(x)}" cy="${f(y+r*.06)}" r="${f(r*1.24)}" fill="${C.ink}" opacity=".22"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r*1.2)}" fill="${C.wood}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r*1.2)}" fill="none" stroke="${C.honey}" stroke-width="${f(r*.04)}" opacity=".55"/>`;
 g+=`<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#${id}g)"/><g clip-path="url(#${id}c)">`
  +`<path d="M${f(x-r)} ${f(y+r*.32)}Q${f(x-r*.5)} ${f(y+r*.05)} ${f(x-r*.05)} ${f(y+r*.26)}T${f(x+r)} ${f(y+r*.18)}V${f(y+r)}H${f(x-r)}Z" fill="${far}"/>`
  +`<path d="M${f(x-r)} ${f(y+r*.55)}Q${f(x-r*.3)} ${f(y+r*.36)} ${f(x+r*.25)} ${f(y+r*.52)}T${f(x+r)} ${f(y+r*.48)}V${f(y+r)}H${f(x-r)}Z" fill="${ridge}"/>`
  +(nt?[[-.45,-.4],[.3,-.55],[.5,-.1],[-.15,-.62]].map(([a,b])=>`<circle cx="${f(x+a*r)}" cy="${f(y+b*r)}" r="${f(Math.max(1.4,r*.025))}" fill="#FFE2A0" opacity=".85"/>`).join('')
     :`<circle cx="${f(x-r*.38)}" cy="${f(y-r*.22)}" r="${f(r*.13)}" fill="${C.sun}" opacity=".9"/>`)+`</g>`;
 g+=`<path d="M${f(x-r)} ${f(y)}H${f(x+r)}M${f(x)} ${f(y-r)}V${f(y+r)}" stroke="${C.wood}" stroke-width="${f(r*.08)}"/>`;
 g+=`<path d="M${f(x-r*.7)} ${f(y-r*.62)}A${f(r*.92)} ${f(r*.92)} 0 0 1 ${f(x+r*.2)} ${f(y-r*.9)}" stroke="#FFF1C2" stroke-width="${f(r*.035)}" fill="none" opacity=".35" stroke-linecap="round"/>`;
 return g+`<rect x="${f(x-r*1.3)}" y="${f(y+r*1.16)}" width="${f(r*2.6)}" height="${f(r*.14)}" rx="${f(r*.05)}" fill="${C.shelf}"/>`}
/* a shelf of ferments: a dark plank, jars of glass with their colours inside, cream lids tied on */
function jarShelf(x,y,w,o={}){const n=o.n||5,r=rng(o.seed||Math.round(x+y)),jw=w/(n*1.3),gap=(w-n*jw)/(n+1),hh=o.h||[1.15,1.7];
 let g=o.plank===false?'':`<rect x="${f(x-6)}" y="${f(y)}" width="${f(w+12)}" height="9" rx="2" fill="${C.shelf}"/><rect x="${f(x-6)}" y="${f(y+9)}" width="${f(w+12)}" height="6" fill="#000" opacity=".18"/>`
  +(o.plank===false?'':`<path d="M${f(x+w*.1)} ${f(y+9)}l14 22M${f(x+w*.9)} ${f(y+9)}l-14 22" stroke="${C.shelf}" stroke-width="6" stroke-linecap="round"/>`);
 for(let i=0;i<n;i++){const jx=x+gap+i*(jw+gap),h=jw*(hh[0]+r()*(hh[1]-hh[0])),col=JARS[Math.floor(r()*JARS.length)],fill=.55+r()*.3;
  g+=`<rect x="${f(jx)}" y="${f(y-h)}" width="${f(jw)}" height="${f(h)}" rx="${f(jw*.16)}" fill="#EBF5F0" opacity=".3"/>`
   +`<rect x="${f(jx+2)}" y="${f(y-h*fill)}" width="${f(jw-4)}" height="${f(h*fill-1.5)}" rx="${f(jw*.12)}" fill="${col}" opacity=".88"/>`
   +`<rect x="${f(jx-2)}" y="${f(y-h-5)}" width="${f(jw+4)}" height="7" rx="2" fill="#E8DCC0"/><path d="M${f(jx-2)} ${f(y-h+1)}H${f(jx+jw+2)}" stroke="#8A6A3A" stroke-width="1.4"/>`
   +`<rect x="${f(jx+jw*.18)}" y="${f(y-h+5)}" width="${f(Math.max(2,jw*.09))}" height="${f(h-12)}" rx="1" fill="#fff" opacity=".35"/>`}
 return g}
/* a firebox door open on a flat fire: a dark mouth, the tongues kept inside it, iron bars across */
function fireMouth(x0,y0,x1,y1,o={}){const id='hfm'+Math.round(x0)+'_'+Math.round(y0),w=x1-x0,h=y1-y0;
 return `<defs><clipPath id="${id}"><rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}" rx="${f(Math.min(w,h)*.14)}"/></clipPath></defs>`
  +`<rect x="${f(x0-6)}" y="${f(y0-6)}" width="${f(w+12)}" height="${f(h+12)}" rx="${f(Math.min(w,h)*.18)}" fill="#3B342E"/><rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}" rx="${f(Math.min(w,h)*.14)}" fill="#2A1A10"/>`
  +`<g clip-path="url(#${id})">${A.flatFlame((x0+x1)/2,y1-h*.08,w*.86,h*(o.k||1.05),{seed:Math.round(x0),glow:.7})}<rect x="${f(x0)}" y="${f(y1-h*.12)}" width="${f(w)}" height="${f(h*.12)}" fill="${C.clay}"/></g>`
  +(o.bars||[]).map(b=>`<rect x="${f(x0-2)}" y="${f(b-3.5)}" width="${f(w+4)}" height="7" rx="2" fill="#3B342E"/><path d="M${f(x0)} ${f(b-3)}H${f(x1)}" stroke="${C.honey}" stroke-width="1.5" opacity=".55"/>`).join('')}
/* an arched oven mouth on a flat fire */
function archFire(cx,base,w,h){const id='hoa'+Math.round(cx),x0=cx-w/2;
 return `<defs><clipPath id="${id}"><path d="M${f(x0)} ${f(base)}V${f(base-h+w/2)}A${f(w/2)} ${f(w/2)} 0 0 1 ${f(x0+w)} ${f(base-h+w/2)}V${f(base)}Z"/></clipPath></defs>`
  +`<g clip-path="url(#${id})"><rect x="${f(x0)}" y="${f(base-h)}" width="${f(w)}" height="${f(h)}" fill="#2A1A10" opacity=".55"/>${A.flatFlame(cx,base-4,w*.92,h*.82,{seed:Math.round(cx),glow:.8})}</g>`}
const night=()=>{try{return A.CUR&&lum(A.CUR.sky[2])<.2}catch(e){return false}};
const lum=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return (.2126*v[0]+.7152*v[1]+.0722*v[2])/255};
/* per picture: what the room wears. s is the state, o {night} */
const DECOR={
 a_kitchen:(s,o)=>roundWindow(690,192,66,o)+jarShelf(1436,318,150,{n:3,seed:11})+(s.stove?fireMouth(278,462,432,540,{bars:[480,502,524]}):''),
 hearth_bench:(s,o)=>roundWindow(420,250,72,o)+jarShelf(990,330,300,{n:6,seed:5})+A.candleFlame(760,389,1.05),
 inside:(s,o)=>jarShelf(450,318,300,{n:6,seed:7})+(s.stove?fireMouth(224,548,316,604,{}):''),
 b_barn:(s,o)=>roundWindow(560,232,64,o)+A.candleFlame(1183,262,1.2),
 cellar:(s,o)=>jarShelf(1004,318,170,{n:3,seed:25})+(window.BL&&BL.has&&BL.has('c_lantern')&&BL.st('c_lantern')=='lit'?A.candleFlame(800,690,1.1):'')+jarShelf(62,320,356,{n:6,seed:21,plank:false,h:[1.7,2.05]})+jarShelf(62,542,356,{n:6,seed:22,plank:false,h:[1.6,2.05]})
  +jarShelf(1182,320,356,{n:6,seed:23,plank:false,h:[1.6,2.05]})+jarShelf(1182,542,356,{n:6,seed:24,plank:false,h:[1.5,2.05]}),
 d_crk:(s,o)=>A.candleFlame(479,474,1.1),
 arc_table:(s,o)=>roundWindow(1130,222,70,o)+jarShelf(420,330,240,{n:5,seed:9}),
 a_oven:s=>['burning','white'].includes(s.a_ov)?archFire(920,712,118,116):''
};
/* the layer: decor for the picture; o {kind,night} */
HS.honey=(art,s,o={})=>{const d=DECOR[art];if(!d)return '';try{return `<g class="honey">${d(s||{},{night:o.night!=null?o.night:night()})}</g>`}catch(e){console.warn('honey',art,e);return ''}};
/* how alive the homestead is, 0 to 1: the fires lit and the chapters walked. The outdoors warms toward honey with it */
HS.warmth=s=>{if(!s)return 0;const ch=+String(s.chap||'').replace(/\D/g,'')||1;
 const w=(s.lit||s.a_firstFire?.22:0)+(s.stove?.2:0)+(s.a_baked||s.a_ov=='burning'||s.a_ov=='white'?.1:0)+Math.min(.48,(ch-1)*.12+Math.min(4,(s.day||1)-1)*.02);return Math.max(0,Math.min(1,w))};
Object.assign(A,{roundWindow,jarShelf,fireMouth,honeyC:C});
})();
