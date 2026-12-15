/* T4: the art kit additions. Every new helper is callable and returns SVG, smoke has no filter, twinkles come in phase groups,
   material worlds and the tiny homestead render without errors, and nothing scrolls sideways at 400px.
   run: (cd homestead && python3 -m http.server 8830) then PORT=8830 node t4_kit.js */
const {chromium}=require('playwright');const PORT=process.env.PORT||8800;
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:400,height:860},deviceScaleFactor:1});
 const errs=[];pg.on('pageerror',e=>errs.push('PE '+e.message));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')errs.push(m.type()+' '+m.text())});
 await pg.goto(`http://localhost:${PORT}/blend/`);await pg.evaluate(()=>localStorage.clear());await pg.reload();await pg.evaluate(()=>__blend.ready);
 let fails=0;const ok=(n,c,i)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n+(c?'':' :: '+JSON.stringify(i).slice(0,400)))};
 const r=await pg.evaluate(()=>{const A=HS.art,o={};
  o.steps=typeof HS.steps=='function';try{HS.steps('grass',3);o.stepsRun=true}catch(e){o.stepsRun=String(e)}
  const svg=[A.lamp(800,500,120,.7),A.windowWash(400,400,60,80,{}),A.flame(800,700,1,{}),A.smokeWisp(800,600,1,{}),
   ...['milk','ink','seed','apple','vinegar','egg'].map(k=>A.mw[k](5,{})),A.nightLife(3,{}),A.leafFall(4,5),A.breathMist(500,500,1),A.dust(500,300,200,300,10)];
  o.allSvg=svg.every(x=>typeof x=='string'&&x.startsWith('<'));
  o.smokeFilter=/filter=/.test(A.fire(0,0,1,true)+A.fire(0,0,1,false)+A.house(0,0,1,true,true)+A.smokeWisp(0,0));
  const st=A.stars(200,5,500);o.starGroups=(st.match(/class="tw"/g)||[]).length;
  const sh=A.shimmer(7,0,1600,580,860,70,'#fff');o.shimGroups=(sh.match(/class="shim"/g)||[]).length;
  o.sway=(A.cattails(17,0,420,900,22).match(/class="sway"/g)||[]).length;
  o.firstClass=!/class="(?!tw|shim|sway|tsw)[^"]*\b(tw|shim|sway|tsw)\b/.test(st+sh);
  o.hotIn=BL.hotIn?BL.hotIn('water','sky',800).at:null;
  /* the mystery's art: four drawings, each with the white bird; feather, crayon stub, ash lines, icons, outlines, glyphs */
  const ms=[1,2,3,4].map(k=>A.drawing(k,800,400,600)).concat([A.whiteBird(0,0,1),A.feather(0,0,1),A.crayonStub(0,0,1),A.ashLines(0,0,1),A.mIcon.feather(),A.mIcon.crayon(),A.mIcon.drawing()]);
  o.mSvg=ms.every(x=>typeof x=='string'&&x.startsWith('<'));o.mBird=[1,2,3,4].every(k=>/class="mwbird"/.test(A.drawing(k)));o.mStill=!/class="(tw|shim|sway|mote|ffly)/.test(ms.join(''));
  o.mOut=['page','drawing','mark'].every(k=>{const t=A.tornOutline(k);return t&&/^0 0 /.test(t.vb)&&/stroke-dasharray/.test(t.svg)});
  o.mGly=['hand','ring','circle','eye','feather','crayon','q','qstruck'].every(k=>typeof A.mGlyphs[k]=='string');
  o.qv=[BL.hasNode('arc_eve2'),BL.hasNode('nope_x'),typeof BL.qv('arc_eve2',2),BL.qv('nope_x',0),BL.qv('arc_eve2',99)];
  o.mats=['feather','wax'].every(m=>BL.MATS.includes(m));return o});
 ok('HS.steps callable',r.steps&&r.stepsRun===true,r);ok('helpers return svg',r.allSvg,r);ok('smoke has no filter',!r.smokeFilter,r);
 ok('stars in <=5 phase groups',r.starGroups>=1&&r.starGroups<=5,r.starGroups);ok('shimmer in <=5 groups',r.shimGroups<=5,r.shimGroups);ok('cattails in <=5 groups',r.sway<=5,r.sway);
 ok('twinkle class first',r.firstClass);
 ok('mystery art returns svg',r.mSvg,r);ok('a white bird in every drawing',r.mBird);ok('mystery art is still (no twinkles)',r.mStill);ok('torn outlines',r.mOut);ok('mystery glyphs',r.mGly);
 ok('BL.hasNode and BL.qv quiet',JSON.stringify(r.qv)==JSON.stringify([true,false,'object',null,null]),r.qv);ok('feather and wax worlds',r.mats);ok('BL.hotIn clamps into view',Array.isArray(r.hotIn)&&r.hotIn[0]>=420&&r.hotIn[0]<=1180,r.hotIn);
 const cnt=await pg.evaluate(()=>{const B=__blend,o={};B.instant=true;for(const p of ['c_pond','c_creek']){B.reset();if(B.page)B.choose(0);B.finish();B.go(p);B.finish();
   const s=document.querySelector('#scene .kb svg');o[p]=s.querySelectorAll('.tw,.shim,.sway,.tsw').length}return o});
 ok('c_pond twinkle/shimmer/sway <=40',cnt.c_pond<=40,cnt);ok('c_creek <=60',cnt.c_creek<=60,cnt);
 for(const m of await pg.evaluate(()=>BL.MATS))for(const d of [1,2,3]){const e=await pg.evaluate(([m,d])=>{const B=__blend;B.S.mwv={mat:m,depth:d,from:B.S.place};try{BL.paint();return document.querySelector('#scene svg')?'':'nosvg'}catch(e){return String(e)}},[m,d]);if(e)ok('world '+m+d,false,e)}
 const sw=await pg.evaluate(()=>document.documentElement.scrollWidth);ok('no h-scroll',sw<=400,sw);
 ok('no console errors',!errs.length,errs);console.log(fails?'T4 FAIL '+fails:'T4 ok');await b.close();process.exit(fails?1:0)})();
