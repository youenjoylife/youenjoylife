const {chromium}=require('playwright');const fs=require('fs');
const R='/home/user/youenjoylife/homestead/';
const sk=fs.readFileSync(R+'content/skills.json','utf8');const skAll=[];JSON.parse(sk,(k,v)=>{if(typeof v=='string')skAll.push(v);return v});
let cfg='';try{cfg=fs.readFileSync(R+'content/config.json','utf8')}catch(e){}
const story=fs.readdirSync(R+'blend/story').map(f=>fs.readFileSync(R+'blend/story/'+f,'utf8')).join('\n');
const items=fs.readFileSync(R+'content/items.json','utf8')+fs.readdirSync(R+'content/rooms').map(f=>fs.readFileSync(R+'content/rooms/'+f,'utf8')).join('\n');
const states=['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming','America','American','Canada','Mexico','England','France','Germany','China','Japan','India','Russia','Africa','Europe','Boulder','Denver','United States','USA','Ireland','Scotland','Italy','Spain','Brazil','Australia'];
const words=['quantum','manifest','psychedelic','drug','psilocybin','mushroom trip','\\bLSD\\b','ayahuasca','\\bDMT\\b','cannabis','marijuana','\\bweed\\b','\\bhigh on\\b','\\btrip\\b','peyote','mescaline','molly','ecstasy','permit','license','\\blaw\\b','best friend','guardian dog','step into the light','\\bClaude\\b','\\bGPT','\\bOpus\\b','\\bSonnet\\b','\\bHaiku\\b','Anthropic','OpenAI','Gemini','\\bLLM\\b','\\bAI\\b','chatbot'];
(async()=>{const b=await chromium.launch();const pg=await b.newPage();const warns=[];pg.on('console',m=>{if(m.type()=='warning'&&/goal|question|\.m_ names|\[guide\] verb/.test(m.text()))warns.push(m.text())});
 await pg.goto('http://localhost:8800/blend/');await pg.evaluate(()=>__blend.ready);
 /* the reason system: goals carry done(s); need, why and questions carry no dashes; .m_ things only in region m */
 const rs=await pg.evaluate(()=>{const out=[];const D=/[\u2013\u2014]/;const S=__blend.S;const v=(f)=>{try{return typeof f=='function'?f(S):f}catch(e){return null}};
  for(const [id,m] of Object.entries(__blend.REGIONS)){
   for(const g of (m.goals||[]).concat(...Object.values(m.season||{}).map(L=>[].concat(L||[]).filter(x=>x&&x.need)))){
    if(typeof g.done!='function')out.push('GOAL no done: '+g.id);
    for(const k of ['need','why','dawn']){const t=v(g[k]);if(typeof t=='string'&&D.test(t))out.push('GOAL DASH '+g.id+' '+k+': '+t)}
    const n=v(g.need);if(typeof n=='string'&&(/^[A-Z]/.test(n)&&!/^(Juniper|Bramble|Speckle)/.test(n)||/\.$/.test(n)))out.push('GOAL need starts lower case, no full stop: '+g.id+': '+n)}
   for(const [k,q] of Object.entries(m.questions||{})){const t=v(q.q);if(typeof t=='string'&&D.test(t))out.push('QUESTION DASH '+k)}
   if(id!='m')for(const k of Object.keys(m.things||{}))if(/\.m_/.test(k))out.push('.m_ thing outside region m: '+k)}
  return out});
 const T=await pg.evaluate(()=>__blend.allText().map(x=>typeof x=='string'?x:JSON.stringify(x)));
 /* also the static strings in region files (functions not reached by allText) */
 const src=fs.readdirSync(R+'blend/regions').map(f=>fs.readFileSync(R+'blend/regions/'+f,'utf8')).join('\n')+fs.readFileSync(R+'blend/engine.js','utf8')+fs.readFileSync(R+'blend/worlds.js','utf8')+fs.readFileSync(R+'blend/index.html','utf8');
 const strs=[...src.matchAll(/"((?:[^"\\\n]|\\.){12,})"/g)].map(m=>m[1]).filter(s=>/ [a-z]+ /.test(s));
 const bad=[];
 const check=(t,where)=>{if(/[–—]/.test(t))bad.push(where+' DASH: '+t.slice(0,120));
  for(const w of words)if(new RegExp(w,'i').test(t))bad.push(where+' WORD '+w+': '+t.slice(0,140));
  for(const s of states)if(new RegExp('\\b'+s+'\\b').test(t))bad.push(where+' PLACE '+s+': '+t.slice(0,140))};
 T.forEach(t=>check(t,'rt'));strs.forEach(t=>check(t,'src'));
 /* essentials slips verbatim */
 const E=[...src.matchAll(/(?:essentials:|\{e:)"((?:[^"\\]|\\.)*)"/g)].map(m=>JSON.parse('"'+m[1]+'"'));
 const rtE=T.filter(t=>t.startsWith('{"e":')).map(t=>JSON.parse(t).e);
 for(const e of new Set([...E,...rtE]))if(!skAll.some(x=>x.includes(e)))bad.push('E not verbatim: '+e.slice(0,140));
 const Ls=[...src.matchAll(/\{l:"((?:[^"\\]|\\.)*)"\}/g)].map(m=>JSON.parse('"'+m[1]+'"')).concat(T.filter(t=>t.startsWith('{"l":')).map(t=>JSON.parse(t).l));
 for(const l of new Set(Ls))if(!(sk.includes(l)||cfg.includes(l)||story.includes(l)||"There is no me, there is no you, what are we to do, but see right through?".includes(l)))bad.push('L not found'+(items.includes(l)?' (old game items only)':'')+': '+l.slice(0,140));
 rs.forEach(x=>bad.push(x));warns.forEach(x=>bad.push('WARN '+x));
 const Q=[...new Set(bad)];console.log('runtime strings',T.length,'src strings',strs.length,'E',E.length,'L',Ls.length);console.log(Q.join('\n')||'lint ok');await b.close()})();
