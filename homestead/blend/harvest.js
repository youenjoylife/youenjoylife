/* harvest.js: the ten story files have already run against the real kit registry (HS.register), read-only.
   This file exposes what they registered so places can reuse their art, moving layers, sound beds, one-shots,
   hotspot positions and lines, visitor figures and node text by key. Nothing here edits a story file. */
(()=>{
const BL=window.BL=window.BL||{};
const L=window.BL_FILES||[];
const story={N:HS.N,ART:HS.ART,LIVE:HS.LIVE,HOT:HS.HOT,VIS:HS.VISM,DREAM:HS.DREAM,CHAPTERS:HS.CHAPTERS,REG:HS.REG,
  files:L.filter(f=>f.startsWith('story/'))};
BL.story=story;
/* the text array of a story node, called with the blend state when it is a function */
const tOf=(id,s)=>{const n=HS.N[id];if(!n){console.warn('BL.q: no story node',id);return []}
  let t=n.t;try{t=typeof t=='function'?t(s||BL.S||{been:[],ways:{},marks:[],found:{}}):t}catch(e){console.warn('BL.q',id,e);t=[]}return t||[]};
/* line i of a story node (string, or {v},{l},{e},{say} as written there). With no i, all of them. */
BL.quote=BL.q=(id,i,s)=>{const t=tOf(id,s);if(i==null)return t.slice();const x=t[i];if(x==null)console.warn('BL.q: no line',id,i);return x};
/* the first sentence or sentences of a story line (builders may trim, never rewrite) */
BL.qs=(id,i,n=1,s)=>{let x=BL.q(id,i,s);if(typeof x!='string')return x;const m=x.match(/[^.!?]+[.!?]+["']?\s*/g)||[x];return m.slice(0,n).join('').trim()};
/* a story hotspot: {at,t,t2,label}; reuse its position and its lines */
BL.hot=(art,id)=>{const h=(HS.HOT[art]||[]).find(x=>x.id==id);if(!h)console.warn('BL.hot: no hotspot',art,id);return h||{at:[800,600,60,60],t:''}};
/* the story's text for a hotspot, called with the blend state */
BL.hotT=(art,id,second)=>{const h=BL.hot(art,id);let t=second&&h.t2?h.t2:h.t;try{t=typeof t=='function'?t(BL.S,{art,k:art}):t}catch(e){t=''}return t};
})();
