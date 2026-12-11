/* for every place in several states: is every thing (esp. exits) actually tappable on screen by a real finger? */
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.text())});
 await pg.goto('http://localhost:8800/blend/');await pg.evaluate(()=>__blend.ready);
 const states=[{chap:'ch1',season:null,ticks:3},{chap:'arc_ch3',season:'summer',ticks:14},{chap:'arc_ch5',season:'fall',ticks:14}];
 for(const st of states){
 const r=await pg.evaluate(async st=>{const B=__blend;B.instant=true;B.reset();if(B.page)B.choose(0);B.finish();const S=B.S;Object.assign(S,{lit:1,a_gateOpen:1,c_backOpen:1,b_hide:1,c_littleOpen:1},st);if(st.season)S.season=st.season;
  const out=[];
  for(const p of Object.keys(B.PLACES)){if(B.PLACES[p].world||/^bl_/.test(p))continue;
   try{B.go(p);B.finish();while(B.page){B.choose(B.page&&document.querySelectorAll('#choices button').length>1?1:0);B.finish();if(S.place!=p)break}}catch(e){out.push(p+' THROW '+e.message);continue}
   if(S.place!=p)continue;
   await new Promise(r=>setTimeout(r,50));
   const sheet=document.querySelector('#sheet,#journal');
   for(const id of B.things()){B.centerOn(B.THINGS[id].at[0]);await new Promise(r=>setTimeout(r,0));const g=document.querySelector(`.th[data-t="${CSS.escape(id)}"]`);if(!g){out.push(p+' '+id+' NOELEM');continue}
    const el=g.querySelector('.hg,ellipse');const rc=el.getBoundingClientRect();
    // try a few points within the ellipse
    let hit=false;const pts=[[.5,.5],[.3,.5],[.7,.5],[.5,.3],[.5,.7]];
    for(const [fx,fy] of pts){const x=rc.x+rc.width*fx,y=rc.y+rc.height*fy;if(x<2||x>398||y<2||y>858)continue;const e=document.elementFromPoint(x,y);if(e&&e.closest&&e.closest('.th')===g){hit=true;break}}
    const isGo=B.petals(id).includes('go');
    let who='';{const e=document.elementFromPoint(Math.min(398,Math.max(2,rc.x+rc.width/2)),Math.min(858,rc.y+rc.height/2));const tt=e&&e.closest&&e.closest('.th');who=tt?(tt.dataset.t||tt.dataset.i):(e?(e.id||e.className.baseVal||e.className||e.tagName):'none')}if(!hit)out.push(p+' '+id+(isGo?' [EXIT]':'')+' covered by '+who+' '+[rc.x,rc.y,rc.width,rc.height].map(Math.round).join(','))}}
  return out},st);
 console.log('STATE',JSON.stringify(st),r.length);console.log(r.join('\n'))}
 console.log('ERRS',errs.slice(0,10).join('\n'));await b.close()})();
