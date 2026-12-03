/* Homestead Gate: hands-on signature skills.
 *
 *   Minigame.play(kind, opts) -> Promise<{ ok, quality, approach, tries, skipped }>
 *
 * kinds: 'handdrill', 'milking', 'compost', 'sourdough'.
 * opts (all optional): { goat: 'Juniper', friend: 'Sam', reduced: bool, title, intro }
 *
 * Each skill opens with a few ways to go about it. A poor way plays out briefly,
 * says gently why it didn't work, and you choose again (each choice counts as a try).
 * The book's way leads to a short hands-on part (10-30 seconds). "Do it the quick way"
 * always resolves as a modest success, so nobody is ever blocked.
 * Keyboard: Space / arrows / A-D as shown on each screen. Esc = quick way.
 * prefers-reduced-motion (or opts.reduced) gives an untimed version.
 * Self-contained: injects its own CSS; no dependencies, no network.
 */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const now = () => performance.now();
  const snd = (k, v) => { try { if (typeof sfx === 'function') sfx(k, v); } catch (e) { /* quiet */ } }; // real sounds for what the hands do (audio.js)

  /* ------------------------------------------------------------------ styles */
  const CSS = `
.mg{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:10px;
  background:rgba(40,28,16,.55);font-family:var(--font-body,Georgia,serif);color:#33261a;touch-action:manipulation;
  -webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.mg-card{position:relative;width:min(560px,100%);max-height:calc(100% - 4px);overflow:auto;background:#f4ecdb;
  border:2px solid #33261a;border-radius:14px;box-shadow:0 2px 0 #33261a,0 18px 50px rgba(0,0,0,.35);
  padding:14px 16px 12px;display:flex;flex-direction:column;gap:8px;
  background-image:radial-gradient(rgba(185,131,47,.10) 1px,transparent 1.2px);background-size:7px 7px}
.mg h2{margin:0;font:600 1.3rem/1.15 var(--font-display,Georgia,serif);letter-spacing:.01em}
.mg-sub{margin:0;font-size:.95rem;line-height:1.4}
.mg-stage{position:relative;border:1.5px solid #33261a;border-radius:10px;background:#efe4cc;overflow:hidden;
  touch-action:none;aspect-ratio:16/10;max-height:44vh;width:100%;cursor:pointer;outline:none}
.mg-stage:focus-visible{box-shadow:0 0 0 3px #b9832f}
.mg-stage svg{display:block;width:100%;height:100%}
.mg-ways{display:flex;flex-direction:column;gap:7px}
.mg button{font:inherit;color:#33261a;background:#fbf5e8;border:1.5px solid #33261a;border-radius:9px;padding:9px 12px;
  text-align:left;cursor:pointer;line-height:1.3;min-height:44px}
.mg button:hover{background:#fff8ea}
.mg button:focus-visible{outline:3px solid #b9832f;outline-offset:1px}
.mg button.mg-main{background:#b9832f;color:#fffaf0;border-color:#5b3d12;text-align:center;font-weight:600}
.mg button.mg-tried{opacity:.6;text-decoration:line-through;text-decoration-color:rgba(51,38,26,.45)}
.mg-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.mg-row>button{flex:1 1 0;text-align:center}
.mg-say{min-height:1.4em;margin:0;font-size:.95rem;line-height:1.4;padding:7px 10px;border-radius:8px;background:rgba(185,131,47,.13);
  border-left:3px solid #b9832f}
.mg-say:empty{display:none}
.mg-say.mg-warm{background:rgba(120,150,80,.16);border-left-color:#6f8a3c}
.mg-meter{position:relative;height:14px;border:1.5px solid #33261a;border-radius:8px;background:#fbf5e8;overflow:hidden}
.mg-meter>i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#d9a24a,#b9832f);transition:width .12s linear}
.mg-meter>b{position:absolute;top:-2px;bottom:-2px;border-left:2px dashed #33261a;opacity:.55}
.mg-meter>u{position:absolute;top:0;bottom:0;background:rgba(111,138,60,.28);text-decoration:none}
.mg-meter>s{position:absolute;top:-3px;bottom:-3px;width:4px;margin-left:-2px;background:#33261a;border-radius:2px;transition:left .15s}
.mg-lbl{display:flex;justify-content:space-between;font-size:.8rem;opacity:.8;margin-top:-4px}
.mg-keys{font-size:.78rem;opacity:.7;margin:0}
.mg-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:.8rem}
.mg-foot button{min-height:36px;padding:6px 10px;font-size:.85rem;background:transparent;border-style:dashed}
.mg-tries{opacity:.7}
.mg input[type=range]{width:100%;accent-color:#b9832f;height:32px}
.mg-hide{display:none!important}
.mg-pulse{animation:mgpulse .9s ease-in-out infinite}
@keyframes mgpulse{50%{transform:scale(1.04)}}
.mg-wisp{animation:mgwisp 1.8s ease-out infinite;opacity:0}
@keyframes mgwisp{0%{opacity:0;transform:translateY(0)}30%{opacity:.7}100%{opacity:0;transform:translateY(-40px)}}
.mg-shake{animation:mgshake .35s}
@keyframes mgshake{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.mg-glow{animation:mgglow 1.2s ease-in-out infinite}
@keyframes mgglow{50%{opacity:.55}}
.mg-flick{animation:mgflick .4s}
@keyframes mgflick{50%{transform:rotate(-24deg)}}
@media (max-width:420px){.mg{padding:6px}.mg-card{padding:11px 11px 9px;gap:7px}.mg h2{font-size:1.15rem}.mg-stage{max-height:38vh}}
@media (max-height:520px){.mg-card{width:min(760px,100%)}.mg-stage{max-height:42vh;aspect-ratio:16/8}.mg-sub{font-size:.88rem}}
@media (prefers-reduced-motion:reduce){.mg *{animation:none!important;transition:none!important}}
`;
  function injectStyle() {
    if (document.getElementById('mg-style')) return;
    const s = document.createElement('style'); s.id = 'mg-style'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------------ helpers */
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function svg(markup, vb) {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', vb || '0 0 320 200');
    s.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    s.innerHTML = markup;
    return s;
  }
  function meter(opts) {
    const m = el('div', 'mg-meter'); const fill = el('i'); m.appendChild(fill);
    if (opts && opts.band) { const u = el('u'); u.style.left = opts.band[0] * 100 + '%'; u.style.width = (opts.band[1] - opts.band[0]) * 100 + '%'; m.prepend(u); }
    if (opts && opts.mark != null) { const b = el('b'); b.style.left = opts.mark * 100 + '%'; m.appendChild(b); }
    let pin = null;
    if (opts && opts.pin) { pin = el('s'); m.appendChild(pin); fill.style.display = 'none'; }
    m.set = v => { v = clamp(v, 0, 1); if (pin) pin.style.left = v * 100 + '%'; else fill.style.width = v * 100 + '%'; m.setAttribute('aria-valuenow', Math.round(v * 100)); };
    m.setAttribute('role', 'meter'); m.setAttribute('aria-valuemin', 0); m.setAttribute('aria-valuemax', 100);
    if (opts && opts.label) m.setAttribute('aria-label', opts.label);
    return m;
  }
  function labels(a, b, c) {
    const d = el('div', 'mg-lbl');
    [a, b, c].filter(x => x != null).forEach(t => d.appendChild(el('span', null, t)));
    return d;
  }

  /* ------------------------------------------------------------------ the session */
  let active = null;

  function play(kind, opts) {
    opts = opts || {};
    const K = KINDS[kind];
    if (!K) return Promise.resolve({ ok: false, quality: 0, approach: 'unknown', tries: 0, skipped: true });
    if (active) active.cancel();
    injectStyle();
    const reduced = opts.reduced != null ? !!opts.reduced
      : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const goat = opts.goat || 'Juniper';

    return new Promise(resolve => {
      const root = el('div', 'mg'); root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
      root.dataset.kind = kind;
      const card = el('div', 'mg-card'); root.appendChild(card);
      const h = el('h2', null, opts.title || K.title); card.appendChild(h);
      root.setAttribute('aria-label', h.textContent);
      const sub = el('p', 'mg-sub', opts.intro || K.intro); card.appendChild(sub);
      const stage = el('div', 'mg-stage'); stage.tabIndex = 0; card.appendChild(stage);
      const say = el('p', 'mg-say'); say.setAttribute('aria-live', 'polite'); card.appendChild(say);
      const body = el('div', 'mg-body'); card.appendChild(body);
      const foot = el('div', 'mg-foot');
      const triesEl = el('span', 'mg-tries', '');
      const quick = el('button', 'mg-quick', 'Do it the quick way'); quick.type = 'button';
      foot.append(triesEl, quick); card.appendChild(foot);
      document.body.appendChild(root);

      const st = { tries: 0, tried: new Set(), approach: null, done: false, timers: [], raf: 0, keys: null, keyup: null };
      const ctx = {
        kind, opts, goat, reduced, root, stage, say, body, sub, st,
        speak(t, warm) { say.textContent = t || ''; say.classList.toggle('mg-warm', !!warm); },
        later(fn, ms) { const id = setTimeout(() => { if (!st.done) fn(); }, ms); st.timers.push(id); return id; },
        loop(fn) {
          let last = now();
          const tick = () => { if (st.done) return; const t = now(); fn(Math.min(.1, (t - last) / 1000), t); last = t; st.raf = requestAnimationFrame(tick); };
          st.raf = requestAnimationFrame(tick);
        },
        stopLoop() { cancelAnimationFrame(st.raf); st.raf = 0; },
        onKey(down, up) { st.keys = down; st.keyup = up || null; },
        succeed(quality, text) { finishWith(true, quality, text); },
        chooseAgain() { showWays(); },
      };

      function cleanup() {
        st.done = true;
        st.timers.forEach(clearTimeout); cancelAnimationFrame(st.raf);
        document.removeEventListener('keydown', kd, true); document.removeEventListener('keyup', ku, true);
        root.remove(); if (active === session) active = null;
      }
      function out(r) { cleanup(); resolve(r); }
      const session = { cancel() { out({ ok: false, quality: 0, approach: st.approach || 'none', tries: st.tries, skipped: true }); } };
      active = session;

      function updTries() { triesEl.textContent = st.tries > 1 ? `Try ${st.tries}` : ''; }

      function resetStage() {
        stage.innerHTML = ''; stage.onpointerdown = stage.onpointerup = stage.onpointermove = stage.onpointercancel = null;
        stage.classList.remove('mg-shake'); body.innerHTML = '';
        ctx.stopLoop(); st.keys = st.keyup = null;
      }

      // the book's way isn't always first: shuffled once per attempt
      if (!st.order) { st.order = K.ways.slice(); for (let i = st.order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [st.order[i], st.order[j]] = [st.order[j], st.order[i]]; } }
      function showWays(firstTime) {
        resetStage();
        stage.appendChild(K.picture(ctx));
        const box = el('div', 'mg-ways');
        const head = el('p', 'mg-keys', firstTime ? 'How will you go about it?' : 'Choose a way to try next.');
        box.appendChild(head);
        const btns = [];
        st.order.forEach((w, i) => {
          const b = el('button', 'mg-way', `${i + 1}. ${w.label}`); b.type = 'button'; b.dataset.way = w.id;
          if (st.tried.has(w.id)) b.classList.add('mg-tried');
          b.onclick = () => pick(w);
          box.appendChild(b); btns.push(b);
        });
        body.appendChild(box);
        ctx.onKey(e => {
          const n = parseInt(e.key, 10);
          if (n >= 1 && n <= st.order.length) { pick(st.order[n - 1]); return true; }
          return false;
        });
        if (firstTime) setTimeout(() => { if (!st.done && btns[0]) btns[0].focus({ preventScroll: true }); }, 30);
      }

      function pick(w) {
        st.tries++; st.approach = w.id; st.tried.add(w.id); updTries();
        ctx.speak('');
        if (w.good) { resetStage(); K.handsOn(ctx); setTimeout(() => { if (!st.done) stage.focus({ preventScroll: true }); }, 30); return; }
        // a poor way plays out briefly, then explains, then lets you choose again
        resetStage();
        const pic = K.picture(ctx, w.id); stage.appendChild(pic);
        body.appendChild(el('p', 'mg-keys', 'Watching how it goes…'));
        const explain = () => {
          ctx.speak(w.why.replace(/\{goat\}/g, goat));
          body.innerHTML = '';
          const again = el('button', 'mg-main mg-again', 'Try another way'); again.type = 'button';
          again.onclick = () => showWays();
          body.appendChild(again);
          ctx.onKey(e => { if (e.key === 'Enter' || e.key === ' ') { showWays(); return true; } return false; });
          setTimeout(() => { if (!st.done) again.focus({ preventScroll: true }); }, 30);
        };
        if (K.playOut) K.playOut(ctx, w.id, pic);
        if (reduced) explain(); else ctx.later(explain, 1500);
      }

      function finishWith(ok, quality, text) {
        resetStage();
        stage.appendChild(K.picture(ctx, 'done'));
        ctx.speak(text, true);
        quick.classList.add('mg-hide');
        const go = el('button', 'mg-main mg-done', 'Carry on'); go.type = 'button';
        const r = { ok, quality: Math.round(clamp(quality, 0, 1) * 100) / 100, approach: st.approach, tries: st.tries, skipped: false };
        go.onclick = () => out(r);
        body.appendChild(go);
        ctx.onKey(e => { if (e.key === 'Enter' || e.key === ' ') { out(r); return true; } return false; });
        setTimeout(() => { if (!st.done) go.focus({ preventScroll: true }); }, 30);
      }

      quick.onclick = () => out({ ok: true, quality: 0.4, approach: 'quick', tries: st.tries, skipped: true });

      function kd(e) {
        if (st.done) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); quick.click(); return; }
        const tag = (e.target && e.target.tagName) || '';
        // let focused buttons handle their own Enter/Space unless a game screen claims it
        if (st.keys && st.keys(e)) { e.preventDefault(); e.stopPropagation(); return; }
        if (tag === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.stopPropagation(); return; }
        if (tag === 'INPUT') { e.stopPropagation(); return; }
        // keep the game underneath from reacting while the skill is open
        e.stopPropagation();
        if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
      }
      function ku(e) {
        if (st.done) return;
        if (st.keyup && st.keyup(e)) { e.preventDefault(); }
        e.stopPropagation();
      }
      document.addEventListener('keydown', kd, true);
      document.addEventListener('keyup', ku, true);

      showWays(true);
    });
  }

  /* ================================================================== HAND DRILL */
  const handdrill = {
    title: 'The hand drill',
    intro: 'A dry spindle, a hearth board with a notch, a nest of tinder waiting. Friction makes the heat; the notch gathers the hot dust into a coal.',
    ways: [
      { id: 'palms', good: true, label: 'Spin it between flat palms, pressing down, hands working down the shaft' },
      { id: 'light', label: 'Spin it fast and light',
        why: 'Plenty of spin, but nothing pressing the spindle into the board. You get pale dust and no coal. Speed makes the heat only when you lean your weight down into it.' },
      { id: 'pencil', label: 'Grip it like a pencil and twist',
        why: 'Your fingers can only turn it a little each way, and the grip rubs a blister. Flat palms give long, fast strokes and let you push down at the same time.' },
    ],
    picture(ctx, state) {
      const coal = state === 'done';
      return svg(`
        <defs><radialGradient id="mgcoal"><stop offset="0" stop-color="#ffe08a"/><stop offset=".5" stop-color="#e2632a"/><stop offset="1" stop-color="#7a2a10" stop-opacity="0"/></radialGradient></defs>
        <rect x="0" y="150" width="320" height="50" fill="#d9c7a1"/>
        <path d="M0 152 Q80 146 160 152 T320 150" fill="none" stroke="#33261a" stroke-width="1.2" opacity=".5"/>
        <g class="mg-board"><rect x="70" y="140" width="190" height="16" rx="3" fill="#b88a55" stroke="#33261a" stroke-width="1.5"/>
          <path d="M158 140 l8 0 l-2 16 l-4 0z" fill="#5c3b1e"/>
          <ellipse cx="162" cy="160" rx="16" ry="4" fill="#4a3220" opacity=".55"/></g>
        <g class="mg-tinder"><path d="M190 168 q20-14 40 0 q-20 8-40 0z" fill="#d8b56a" stroke="#33261a" stroke-width="1"/></g>
        <g class="mg-spin"><rect x="157" y="22" width="10" height="120" rx="4" fill="#cfa66a" stroke="#33261a" stroke-width="1.5"/>
          <path d="M160 30 l0 108 M164 26 l0 112" stroke="#8a6436" stroke-width=".8" opacity=".6"/></g>
        <g class="mg-hands" transform="translate(0,0)">
          <path d="M120 52 q20-8 36-2 l0 26 q-16 6-36-2 q-8-11 0-22z" fill="#e6b98f" stroke="#33261a" stroke-width="1.5"/>
          <path d="M204 52 q-20-8-36-2 l0 26 q16 6 36-2 q8-11 0-22z" fill="#e6b98f" stroke="#33261a" stroke-width="1.5"/>
          <path d="M128 58 l20 0 M128 64 l22 0 M128 70 l20 0 M196 58 l-20 0 M196 64 l-22 0 M196 70 l-20 0" stroke="#33261a" stroke-width=".8" opacity=".5"/></g>
        <g class="mg-dust" opacity="0"><circle cx="150" cy="150" r="2" fill="#a88b6a"/><circle cx="176" cy="148" r="1.6" fill="#a88b6a"/><circle cx="170" cy="153" r="1.4" fill="#a88b6a"/></g>
        <g class="mg-smoke" opacity="${coal ? 1 : 0}">
          <path class="mg-wisp" d="M160 138 q-8-14 2-26 q8-12-2-24" fill="none" stroke="#8d8577" stroke-width="3" stroke-linecap="round"/>
          <path class="mg-wisp" style="animation-delay:.6s" d="M166 138 q10-14 0-26 q-8-12 4-24" fill="none" stroke="#a49c8e" stroke-width="2.5" stroke-linecap="round"/>
          <path class="mg-wisp" style="animation-delay:1.2s" d="M156 138 q-4-10 4-18" fill="none" stroke="#9a9284" stroke-width="2" stroke-linecap="round"/></g>
        <g class="mg-coal" opacity="${coal ? 1 : 0}"><circle cx="162" cy="158" r="12" fill="url(#mgcoal)" class="mg-glow"/><circle cx="162" cy="158" r="3.5" fill="#ffcf6a"/></g>
      `);
    },
    playOut(ctx, id, pic) {
      if (ctx.reduced) { if (id === 'light') pic.querySelector('.mg-dust').setAttribute('opacity', 1); return; }
      const spin = pic.querySelector('.mg-spin'); const dust = pic.querySelector('.mg-dust');
      let t = 0;
      ctx.loop(dt => {
        t += dt;
        const w = id === 'light' ? Math.sin(t * 40) * 3 : Math.sin(t * 6) * 1;
        spin.setAttribute('transform', `translate(${w},0)`);
        if (id === 'light') dust.setAttribute('opacity', Math.min(1, t / 1.2));
      });
    },
    handsOn(ctx) {
      const R = ctx.reduced;
      const pic = handdrill.picture(ctx); ctx.stage.appendChild(pic);
      const hands = pic.querySelector('.mg-hands'), spin = pic.querySelector('.mg-spin');
      const smoke = pic.querySelector('.mg-smoke'), coal = pic.querySelector('.mg-coal'), dust = pic.querySelector('.mg-dust');
      const heatM = meter({ mark: .7, label: 'Heat' });
      ctx.body.append(heatM, labels('cold', 'smoke', 'coal'));
      const top = el('button', 'mg-main mg-top mg-hide', '↑ Back to the top of the spindle'); top.type = 'button';
      ctx.body.appendChild(top);
      ctx.body.appendChild(el('p', 'mg-keys', R
        ? 'Tap the left half, then the right half, in turn (or A / D, ← / →). Take your time. Space or ↑ brings your hands back up.'
        : 'Tap left, right, left, right on the picture, steady as a heartbeat (or A / D, ← / →). Space or ↑ brings your hands back up.'));
      ctx.speak('Palms flat, fingers together. Press down as you rub.');
      const S = { heat: 0, y: 0, last: null, lastT: 0, gaps: [], erratic: 0, start: now(), resets: 0, smokeSaid: false, ang: 0, done: false };
      const render = () => {
        heatM.set(S.heat);
        hands.setAttribute('transform', `translate(0,${S.y * 62})`);
        dust.setAttribute('opacity', clamp(S.heat * 2, 0, .9));
        smoke.setAttribute('opacity', S.heat >= .7 ? clamp((S.heat - .7) / .2, .3, 1) : 0);
        coal.setAttribute('opacity', S.heat >= .98 ? 1 : 0);
        top.classList.toggle('mg-hide', S.y < 1);
      };
      const stroke = side => {
        if (S.done) return;
        if (S.y >= 1) { ctx.speak('Your hands have reached the board. Bring them back to the top.'); top.classList.add('mg-pulse'); return; }
        const t = now(); const gap = t - S.lastT;
        if (side === S.last) {
          S.erratic++; if (!R) S.heat = Math.max(0, S.heat - .03);
          ctx.speak('Back and forth: one palm, then the other.');
        } else {
          let gain = R ? .085 : .05;
          if (!R && S.lastT) {
            if (gap > 900) gain *= .5;
            else if (gap < 90) { gain *= .4; S.erratic++; }
            else {
              const prev = S.gaps.length ? S.gaps[S.gaps.length - 1] : gap;
              const steady = Math.abs(gap - prev) / Math.max(prev, 1) < .45;
              gain *= steady ? 1.25 : .8;
              S.gaps.push(gap); if (S.gaps.length > 6) S.gaps.shift();
            }
          }
          S.heat = Math.min(1, S.heat + gain);
          S.y = Math.min(1, S.y + (R ? .1 : .075));
          S.ang += side === 'L' ? 1 : -1;
          spin.setAttribute('transform', `translate(${side === 'L' ? -1.5 : 1.5},0)`);
        }
        S.last = side; S.lastT = t; snd('drill', S.heat);
        if (S.heat >= .7 && !S.smokeSaid) { S.smokeSaid = true; ctx.speak('Smoke! Keep the same rhythm. Don\'t rush now.'); }
        if (S.heat >= 1) win();
        render();
      };
      const reset = () => {
        if (S.done || S.y <= 0) return;
        S.y = 0; S.resets++; top.classList.remove('mg-pulse');
        if (!R) S.heat = Math.max(0, S.heat - .06);
        S.last = null;
        ctx.speak(S.heat > .5 ? 'Quick hands back to the top. The heat holds if you\'re fast.' : 'Hands at the top again. Press and rub.');
        render();
      };
      const win = () => {
        S.done = true; render(); snd('ember');
        const secs = (now() - S.start) / 1000;
        const q = R ? clamp(1 - S.erratic * .04, .6, 1) : clamp(1.15 - secs / 40 - S.erratic * .02, .55, 1);
        ctx.later(() => ctx.succeed(q, 'A coal, glowing in the notch. You tip it into the tinder and breathe on it, slow and gentle, until it catches. Fire, from your own two hands.'), R ? 0 : 900);
      };
      top.onclick = reset;
      ctx.stage.onpointerdown = e => {
        e.preventDefault();
        const r = ctx.stage.getBoundingClientRect();
        stroke(e.clientX - r.left < r.width / 2 ? 'L' : 'R');
      };
      ctx.onKey(e => {
        if (e.repeat) return true;
        const k = e.key.toLowerCase();
        if (k === 'a' || k === 'arrowleft') { stroke('L'); return true; }
        if (k === 'd' || k === 'arrowright') { stroke('R'); return true; }
        if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'enter') { reset(); return true; }
        return false;
      });
      if (!R) ctx.loop(dt => {
        if (S.done) return;
        const idle = (now() - S.lastT) / 1000;
        const cool = idle > .7 ? .16 : .06;
        S.heat = Math.max(0, S.heat - cool * dt);
        render();
      });
      render();
    },
  };

  /* ================================================================== MILKING */
  const milking = {
    title: 'Milking',
    intro: 'The goat is on the stand with her grain, the pail beneath her. Milk is let down; your hands just help it out.',
    ways: [
      { id: 'squeeze', good: true, label: 'Close thumb and forefinger at the top of the teat, then squeeze down with the other fingers' },
      { id: 'pull', label: 'Pull down on the teat',
        why: '{goat} stamps and swings round to look at you. Pulling hurts and moves no milk. Close off the top with thumb and forefinger so the milk can\'t go back up, then squeeze it down and out. Squeeze, don\'t pull.' },
      { id: 'fist', label: 'Grab the whole teat in your fist and squeeze all at once',
        why: 'Only a dribble, and half of it goes back up into the udder. Without closing off the top first, the milk has nowhere to go but back. Close at the top, then roll the squeeze down.' },
    ],
    picture(ctx, state) {
      const full = state === 'done';
      return svg(`
        <rect x="0" y="160" width="320" height="40" fill="#d7c39b"/>
        <g class="mg-goat">
          <ellipse cx="150" cy="78" rx="96" ry="40" fill="#efe6d6" stroke="#33261a" stroke-width="1.6"/>
          <path d="M80 60 q-18-8-26-32 l20-8 q8 22 24 34z" fill="#efe6d6" stroke="#33261a" stroke-width="1.6"/>
          <path d="M50 22 q2-14 14-18 M58 22 q6-12 16-12" fill="none" stroke="#7a6a55" stroke-width="2.4" stroke-linecap="round"/>
          <ellipse cx="44" cy="34" rx="22" ry="12.5" transform="rotate(28 44 34)" fill="#efe6d6" stroke="#33261a" stroke-width="1.6"/>
          <path d="M28 46 q-3 10 3 16 q3-8 1-15z" fill="#d8ccb6" stroke="#33261a" stroke-width="1.1"/>
          <g class="mg-ear" style="transform-box:fill-box;transform-origin:0% 50%"><path d="M60 28 q14-6 24 0 q-10 8-23 5z" fill="#e6d9c4" stroke="#33261a" stroke-width="1.4"/></g>
          <circle cx="46" cy="29" r="2.2" fill="#33261a"/><path d="M28 40 l3 1" stroke="#33261a" stroke-width="1.2" stroke-linecap="round"/>
          <path d="M80 112 l0 48 M104 114 l0 46 M196 114 l0 46 M222 110 l0 50" stroke="#33261a" stroke-width="6" stroke-linecap="round"/>
          <path d="M240 64 q16-10 14 6" fill="none" stroke="#33261a" stroke-width="1.6"/>
          <path d="M150 112 q24 22 48 0z" fill="#f2c9b4" stroke="#33261a" stroke-width="1.4"/>
          <path class="mg-teat" d="M164 118 q-3 16 2 22 q5-6 2-22z" fill="#eab59c" stroke="#33261a" stroke-width="1.2"/>
          <path d="M182 118 q-3 16 2 22 q5-6 2-22z" fill="#eab59c" stroke="#33261a" stroke-width="1.2"/>
        </g>
        <g class="mg-hand" opacity=".95">
          <path d="M150 122 q12-6 26 0 l2 18 q-14 8-30 0z" fill="#e6b98f" stroke="#33261a" stroke-width="1.4"/>
          <path class="mg-thumb" d="M152 124 q8-4 14 0" fill="none" stroke="#33261a" stroke-width="1.6" stroke-linecap="round"/></g>
        <path class="mg-squirt" d="M166 142 l0 26" stroke="#fffdf6" stroke-width="3" stroke-linecap="round" opacity="0"/>
        <g><path d="M140 168 l52 0 l-6 30 l-40 0z" fill="#b9b2a4" stroke="#33261a" stroke-width="1.6"/>
          <clipPath id="mgpail"><path d="M141 169 l50 0 l-6 29 l-38 0z"/></clipPath>
          <rect class="mg-milk" clip-path="url(#mgpail)" x="138" y="${full ? 170 : 198}" width="60" height="30" fill="#fffdf6"/>
          <ellipse cx="166" cy="168" rx="26" ry="3" fill="none" stroke="#33261a" stroke-width="1.4"/></g>
      `);
    },
    playOut(ctx, id, pic) {
      const goat = pic.querySelector('.mg-goat'), ear = pic.querySelector('.mg-ear');
      if (ctx.reduced) return;
      ctx.later(() => { ctx.stage.classList.add('mg-shake'); ear.classList.add('mg-flick'); if (id === 'pull') goat.setAttribute('transform', 'translate(-8,0)'); }, 500);
    },
    handsOn(ctx) {
      const R = ctx.reduced;
      const pic = milking.picture(ctx); ctx.stage.appendChild(pic);
      const thumb = pic.querySelector('.mg-thumb'), hand = pic.querySelector('.mg-hand');
      const squirt = pic.querySelector('.mg-squirt'), milk = pic.querySelector('.mg-milk'), ear = pic.querySelector('.mg-ear');
      const pail = meter({ label: 'Milk in the pail' });
      ctx.body.append(pail, labels('empty', 'full pail'));
      ctx.body.appendChild(el('p', 'mg-keys', R
        ? 'Press and hold to close at the top; let go to squeeze down. (Space: hold, then release.) No hurry.'
        : 'Press and hold on the picture to close at the top, let go to squeeze. Find an easy, even rhythm. (Space: hold, then release.)'));
      ctx.speak(`${ctx.goat} munches her grain. Close, then squeeze.`);
      const S = { fill: 0, closed: false, closeT: 0, lastSq: 0, gaps: [], fidget: 0, start: now(), done: false };
      const render = () => {
        pail.set(S.fill);
        milk.setAttribute('y', 198 - S.fill * 28);
        thumb.setAttribute('d', S.closed ? 'M152 124 q8 2 14 0' : 'M152 124 q8-4 14 0');
        hand.setAttribute('transform', S.closed ? 'translate(0,1)' : '');
      };
      const twitch = msg => {
        S.fidget++;
        ear.classList.remove('mg-flick'); void ear.getBBox(); ear.classList.add('mg-flick');
        ctx.speak(msg);
      };
      const close = () => { if (S.done || S.closed) return; S.closed = true; S.closeT = now(); render(); };
      const squeeze = () => {
        if (S.done || !S.closed) return;
        S.closed = false;
        const t = now(); const held = t - S.closeT;
        let gain = R ? .1 : .055;
        if (!R) {
          if (held < 70) { gain = .015; twitch(`Close first, then squeeze. ${ctx.goat}'s ear twitches.`); }
          else if (held > 1600) { gain = .03; twitch(`Don't hold so long. ${ctx.goat} shifts and looks round.`); }
          else if (S.lastSq) {
            const gap = t - S.lastSq;
            const prev = S.gaps.length ? S.gaps[S.gaps.length - 1] : gap;
            const steady = gap < 2200 && Math.abs(gap - prev) / Math.max(prev, 1) < .4;
            if (steady) { gain *= 1.5; if (S.fill > .25 && S.fill < .35) ctx.speak('That\'s it. A good, even rhythm.', true); }
            else if (gap < 260) { gain *= .6; twitch(`Easy. Too quick and jerky. ${ctx.goat}'s ear flicks back.`); }
            S.gaps.push(gap); if (S.gaps.length > 5) S.gaps.shift();
          }
        }
        S.lastSq = t;
        S.fill = Math.min(1, S.fill + gain); snd('squirt', S.fill);
        squirt.setAttribute('opacity', 1);
        ctx.later(() => squirt.setAttribute('opacity', 0), 160);
        render();
        if (S.fill >= 1) {
          S.done = true;
          const secs = (now() - S.start) / 1000;
          const q = R ? clamp(1 - S.fidget * .05, .6, 1) : clamp(1.15 - secs / 45 - S.fidget * .05, .5, 1);
          ctx.later(() => ctx.succeed(q, `The pail is warm and frothy. ${ctx.goat} finishes her grain and steps down as if this were the most ordinary thing in the world. It is, now.`), R ? 0 : 500);
        }
      };
      ctx.stage.onpointerdown = e => { e.preventDefault(); try { ctx.stage.setPointerCapture(e.pointerId); } catch (_) {} close(); };
      ctx.stage.onpointerup = e => { e.preventDefault(); squeeze(); };
      ctx.stage.onpointercancel = () => { S.closed = false; render(); };
      ctx.onKey(e => {
        if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') { if (!e.repeat) close(); return true; }
        return false;
      }, e => {
        if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') { squeeze(); return true; }
        return false;
      });
      render();
    },
  };

  /* ================================================================== COMPOST */
  const compost = {
    title: 'Building the pile',
    intro: 'An empty bay. Dry leaves and straw on one side: the browns. Kitchen scraps and fresh manure on the other: the greens.',
    ways: [
      { id: 'mix', good: true, label: 'Layer browns and greens, about two or three forkfuls of brown for each green' },
      { id: 'greens', label: 'Pile in the scraps and manure. It\'s all food, after all',
        why: 'In a few days it slumps into a wet, grey mat and reeks of ammonia. Too much green, and nothing dry to hold air. The browns are the pile\'s lungs.' },
      { id: 'browns', label: 'Mostly dry leaves and straw. It stays tidy and doesn\'t smell',
        why: 'Tidy, and stone cold a week later. With too little green there\'s nothing for the pile to feed on, so it just sits. The greens are its fuel.' },
    ],
    picture(ctx, state) {
      const mark = state === 'greens' ? '#6f8a3c' : state === 'browns' ? '#b88a55' : null;
      let layers = '';
      if (state === 'done') for (let i = 0; i < 12; i++) layers += `<rect x="102" y="${170 - (i + 1) * 9}" width="116" height="9" fill="${i % 3 === 2 ? '#6f8a3c' : '#b88a55'}" opacity=".9"/>`;
      if (mark) for (let i = 0; i < 9; i++) layers += `<rect x="102" y="${170 - (i + 1) * 9}" width="116" height="9" fill="${i % 5 === 4 ? (mark === '#6f8a3c' ? '#b88a55' : '#6f8a3c') : mark}" opacity=".9"/>`;
      return svg(`
        <rect x="0" y="170" width="320" height="30" fill="#bfa679"/>
        <g class="mg-browns"><path d="M14 170 q30-46 66 0z" fill="#c8964f" stroke="#33261a" stroke-width="1.3"/>
          <path d="M24 160 l10-6 M44 150 l8 4 M58 160 l8-6 M36 166 l12-3" stroke="#7a5326" stroke-width="1.2"/>
          <text x="47" y="190" text-anchor="middle" font-size="11" fill="#33261a" font-family="serif">browns</text></g>
        <g class="mg-greens"><path d="M240 170 q30-40 66 0z" fill="#7d9a46" stroke="#33261a" stroke-width="1.3"/>
          <circle cx="258" cy="160" r="4" fill="#d35f3b"/><circle cx="280" cy="152" r="3.5" fill="#e3b33b"/><path d="M286 164 q6-6 10 0" stroke="#3d5320" fill="none" stroke-width="1.5"/>
          <text x="273" y="190" text-anchor="middle" font-size="11" fill="#33261a" font-family="serif">greens</text></g>
        <g class="mg-layers">${layers}</g>
        <path d="M98 60 l0 112 l124 0 l0-112" fill="none" stroke="#6b4a2a" stroke-width="5" stroke-linejoin="round"/>
        <path d="M98 80 l124 0 M98 120 l124 0" stroke="#6b4a2a" stroke-width="2" opacity=".4"/>
        ${state === 'greens' ? '<path class="mg-wisp" d="M150 70 q-6-12 4-22 M170 72 q8-12-2-22" stroke="#9aa86a" stroke-width="2.5" fill="none" stroke-linecap="round"/>' : ''}
        ${state === 'done' ? '<path class="mg-wisp" d="M140 60 q-6-12 4-22 M180 60 q8-12-2-22" stroke="#c7bba8" stroke-width="3" fill="none" stroke-linecap="round"/>' : ''}
      `);
    },
    handsOn(ctx) {
      const R = ctx.reduced;
      const pic = compost.picture(ctx); ctx.stage.appendChild(pic);
      const layersG = pic.querySelector('.mg-layers');
      const S = { list: [], phase: 'mix', mistakes: 0, start: now() };
      const gauge = meter({ pin: true, band: [2 / 5, 3 / 5], label: 'Browns to greens' });
      const gl = labels('all green', '2–3 : 1', 'all brown');
      const count = el('p', 'mg-keys', '');
      const row = el('div', 'mg-row');
      const bB = el('button', 'mg-addb', '+ Brown'); bB.type = 'button';
      const bG = el('button', 'mg-addg', '+ Green'); bG.type = 'button';
      const bU = el('button', 'mg-undo', 'Take one off'); bU.type = 'button';
      row.append(bB, bG, bU);
      const doneB = el('button', 'mg-main mg-mixed', 'That\'s the mix'); doneB.type = 'button';
      const keys = el('p', 'mg-keys', 'Tap or drag from either heap into the bay (or B / G, ← / →; Backspace takes one off).');
      ctx.body.append(gauge, gl, count, row, doneB, keys);
      ctx.speak('Fork it in. Watch the balance.');
      const ratio = () => { const b = S.list.filter(x => x === 'b').length, g = S.list.length - b; return { b, g }; };
      const render = () => {
        layersG.innerHTML = S.list.slice(-12).map((x, i) => `<rect x="102" y="${170 - (i + 1) * 9}" width="116" height="9" fill="${x === 'b' ? '#b88a55' : '#6f8a3c'}" opacity=".9" stroke="#33261a" stroke-width=".4"/>`).join('');
        const { b, g } = ratio();
        // map browns:greens onto 0..1 where 1:1 => .2, 2:1 => .4, 3:1 => .6, 4:1 => .8, all-brown => 1
        const v = !S.list.length ? .5 : g === 0 ? 1 : clamp((b / g) / 5, 0, 1);
        gauge.set(v);
        count.textContent = S.list.length ? `${b} brown, ${g} green${g ? ` (about ${(b / g).toFixed(1)} : 1)` : ''}` : 'The bay is empty.';
      };
      const add = x => { if (S.phase !== 'mix') return; if (S.list.length >= 30) return; S.list.push(x); render(); snd('forkful'); };
      const undo = () => { if (S.phase !== 'mix') return; S.list.pop(); render(); };
      bB.onclick = () => add('b'); bG.onclick = () => add('g'); bU.onclick = undo;
      const check = () => {
        const { b, g } = ratio();
        if (S.list.length < 8) { ctx.speak('A pile needs some size to heat up. Keep forking it in.'); return; }
        const r = g ? b / g : 99;
        if (r < 1.8) { S.mistakes++; ctx.speak('Too green. That much wet stuff will pack down and smell of ammonia. Work in more browns.'); ctx.stage.classList.remove('mg-shake'); void ctx.stage.offsetWidth; ctx.stage.classList.add('mg-shake'); return; }
        if (r > 3.4) { S.mistakes++; ctx.speak('Too brown. Dry and airy, but nothing to feed on, so it will sit cold. A few more greens.'); return; }
        moisture();
      };
      doneB.onclick = check;
      // dragging from a heap into the bay (tapping a heap works too)
      let drag = null;
      ctx.stage.onpointerdown = e => {
        if (S.phase !== 'mix') return;
        e.preventDefault();
        const r = ctx.stage.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width;
        drag = { x0: e.clientX, y0: e.clientY, kind: x < .3 ? 'b' : x > .7 ? 'g' : null, moved: false };
      };
      ctx.stage.onpointermove = e => { if (drag && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 12) drag.moved = true; };
      ctx.stage.onpointerup = e => {
        if (!drag) return; const d = drag; drag = null;
        if (!d.kind) return;
        const r = ctx.stage.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width;
        if (!d.moved || (x > .28 && x < .72)) add(d.kind);
      };
      const moisture = () => {
        S.phase = 'wet';
        ctx.body.innerHTML = '';
        ctx.speak('Good balance. Now the water. Grab a handful and squeeze: it should feel like a wrung-out sponge.', true);
        const lab = el('p', 'mg-keys', 'Water the pile (slider or ← / →), then squeeze a handful.');
        const sl = el('input'); sl.type = 'range'; sl.min = 0; sl.max = 100; sl.value = 15; sl.className = 'mg-wet'; sl.setAttribute('aria-label', 'Moisture');
        const desc = labels('dusty dry', 'damp', 'dripping');
        const sq = el('button', 'mg-main mg-squeeze', 'Squeeze a handful'); sq.type = 'button';
        ctx.body.append(lab, sl, desc, sq);
        const tint = () => { const v = +sl.value; pic.querySelector('.mg-layers').style.filter = `brightness(${1.1 - v / 220}) saturate(${.8 + v / 200})`; };
        sl.oninput = tint; tint();
        sq.onclick = () => {
          const v = +sl.value; snd('handful');
          if (v < 38) { S.mistakes++; ctx.speak('It crumbles to dust in your fist. Too dry, and the life in the pile can\'t work. Add water.'); return; }
          if (v > 68) { S.mistakes++; ctx.speak('Water runs down your wrist. Too wet: it will go airless and sour. Ease off, or add a forkful of brown.'); return; }
          S.phase = 'done';
          const q = clamp(1 - S.mistakes * .12, .5, 1);
          ctx.succeed(q, 'A drop or two, no more. Like a wrung-out sponge. In a few days you can push your hand in and feel the warmth. The pile is alive.');
        };
        ctx.onKey(e => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { sl.value = +sl.value - 5; tint(); return true; }
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { sl.value = +sl.value + 5; tint(); return true; }
          if (e.key === ' ' || e.key === 'Enter') { sq.click(); return true; }
          return false;
        });
      };
      ctx.onKey(e => {
        const k = e.key.toLowerCase();
        if (k === 'b' || k === 'arrowleft') { add('b'); return true; }
        if (k === 'g' || k === 'arrowright') { add('g'); return true; }
        if (k === 'backspace') { undo(); return true; }
        if (k === 'enter' || k === ' ') { check(); return true; }
        return false;
      });
      render();
      void R;
    },
  };

  /* ================================================================== SOURDOUGH */
  const SIDES = ['top', 'right', 'bottom', 'left'];
  const sourdough = {
    title: 'Stretch and fold',
    intro: 'The dough sits shaggy in the bowl. Instead of kneading, you build its strength gently: lift one side, stretch it up, fold it over, turn the bowl.',
    ways: [
      { id: 'fold', good: true, label: 'Wet your hand, lift one side slowly until it resists, fold it over, turn the bowl a quarter' },
      { id: 'yank', label: 'Grab it and yank it up hard and fast',
        why: 'It tears with a wet rip. Gluten stretches only as fast as it can line up. Slow and steady, stopping just as it resists.' },
      { id: 'once', label: 'One good fold and leave it be',
        why: 'An hour later it\'s spread out flat, slack as a puddle. One fold isn\'t enough to build strength. It takes a few rounds, all four sides each time.' },
    ],
    picture(ctx, state) {
      const torn = state === 'yank', slack = state === 'once', done = state === 'done';
      const rx = slack ? 98 : done ? 70 : 80, ry = slack ? 26 : done ? 46 : 40;
      return svg(`
        <ellipse cx="160" cy="112" rx="130" ry="76" fill="#d7c5a2" stroke="#33261a" stroke-width="2"/>
        <ellipse cx="160" cy="108" rx="112" ry="62" fill="#c4ad84" opacity=".55"/>
        <g class="mg-dough">
          <ellipse class="mg-blob" cx="160" cy="112" rx="${rx}" ry="${ry}" fill="#f1e2c2" stroke="#33261a" stroke-width="1.6"/>
          <path class="mg-lift" d="" fill="#f6ead0" stroke="#33261a" stroke-width="1.4"/>
          ${torn ? '<path d="M150 84 l6 10 l-4 8 l8 10" fill="none" stroke="#8a5a2a" stroke-width="2"/>' : ''}
          ${done ? '<ellipse cx="160" cy="104" rx="26" ry="14" fill="#fff8e6" opacity=".8"/><circle cx="148" cy="118" r="3" fill="none" stroke="#c9b48a"/><circle cx="174" cy="96" r="2.5" fill="none" stroke="#c9b48a"/>' : ''}
        </g>
        <g class="mg-arrow" opacity="0"><path d="M160 40 l0 -22 m-8 8 l8 -8 l8 8" stroke="#b9832f" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
      `);
    },
    playOut(ctx, id, pic) {
      if (ctx.reduced) return;
      const blob = pic.querySelector('.mg-blob');
      if (id === 'once') { blob.setAttribute('rx', 80); blob.setAttribute('ry', 40); ctx.later(() => { blob.style.transition = 'all 1s'; blob.setAttribute('rx', 98); blob.setAttribute('ry', 26); }, 300); }
      if (id === 'yank') ctx.later(() => ctx.stage.classList.add('mg-shake'), 500);
    },
    handsOn(ctx) {
      const R = ctx.reduced;
      const pic = sourdough.picture(ctx); ctx.stage.appendChild(pic);
      const dough = pic.querySelector('.mg-dough'), lift = pic.querySelector('.mg-lift'), arrow = pic.querySelector('.mg-arrow');
      const blob = pic.querySelector('.mg-blob');
      const win = meter({ mark: .75, label: 'Gluten strength' });
      ctx.body.append(win, labels('shaggy', 'windowpane'));
      const sideLbl = el('p', 'mg-keys', '');
      const rest = el('button', 'mg-rest', 'Let it rest now'); rest.type = 'button';
      ctx.body.append(sideLbl, rest, el('p', 'mg-keys', R
        ? 'Drag up on the dough (or hold ↑ and let go) to stretch and fold the side nearest you. Then the bowl turns.'
        : 'Drag up slowly on the dough, or hold ↑ for a moment and let go. Too fast tears it. Four sides, then again.'));
      ctx.speak('Wet hand. Start with the side nearest you.');
      const S = { g: 0, side: 0, folds: 0, tears: 0, rot: 0, pull: null, keyT: 0, start: now(), done: false };
      const render = () => {
        win.set(S.g);
        dough.setAttribute('transform', `rotate(${S.rot} 160 112)`);
        blob.setAttribute('rx', 80 - S.g * 10); blob.setAttribute('ry', 40 + S.g * 6);
        sideLbl.textContent = `Fold ${S.folds + 1}: the ${SIDES[S.side]} side. ${S.folds >= 4 ? 'Round two.' : ''}`;
        arrow.setAttribute('opacity', S.done ? 0 : .9);
      };
      const showLift = amt => {
        amt = clamp(amt, 0, 1);
        if (amt <= 0) { lift.setAttribute('d', ''); return; }
        const h = 20 + amt * 70;
        lift.setAttribute('d', `M120 ${112 + 30} q40 ${-h - 30} 80 0 q-40 10 -80 0z`);
      };
      const fold = ms => {
        if (S.done) return;
        if (!R && ms < 260) {
          S.tears++; S.g = Math.max(0, S.g - .08); snd('tear');
          ctx.speak('Rrrip. Too fast. Lift slowly, and stop when it pushes back.');
          ctx.stage.classList.remove('mg-shake'); void ctx.stage.offsetWidth; ctx.stage.classList.add('mg-shake');
          showLift(0); render(); return;
        }
        S.folds++; S.g = Math.min(1, S.g + (R ? .135 : .125)); snd('dough');
        S.side = (S.side + 1) % 4; S.rot += 90;
        showLift(0);
        ctx.speak(S.g >= .75 ? 'It holds its shape now, smooth and springy. Stretch a bit thin and light shows through.' : S.folds === 4 ? 'All four sides. It\'s already tighter. Again.' : 'Fold it over. Turn the bowl.', S.g >= .75);
        render();
      };
      const finish = () => {
        if (S.done) return;
        if (S.g < .75) {
          ctx.speak(S.folds < 4 ? 'Still slack. Stretch a piece and it tears before light shows through. Keep folding all four sides.' : 'Nearly. It\'s not quite strong enough to hold a windowpane yet. One more round.');
          S.restTries = (S.restTries || 0) + 1; return;
        }
        S.done = true; render();
        const secs = (now() - S.start) / 1000;
        const q = clamp(1.1 - S.tears * .1 - (S.restTries || 0) * .08 - (R ? 0 : Math.max(0, secs - 25) / 60), .5, 1);
        ctx.later(() => ctx.succeed(q, 'You stretch a corner between your fingers and it thins to a pale windowpane without tearing. Cover the bowl and let it rest; the starter does the rest of the work.'), R ? 0 : 500);
      };
      rest.onclick = finish;
      ctx.stage.onpointerdown = e => {
        e.preventDefault(); if (S.done) return;
        try { ctx.stage.setPointerCapture(e.pointerId); } catch (_) {}
        S.pull = { y0: e.clientY, t0: now(), max: 0, h: ctx.stage.getBoundingClientRect().height };
      };
      ctx.stage.onpointermove = e => {
        if (!S.pull) return;
        const d = (S.pull.y0 - e.clientY) / (S.pull.h * .35);
        S.pull.max = Math.max(S.pull.max, d);
        if (S.pull.reachedAt == null && d >= 1) S.pull.reachedAt = now();
        showLift(d);
      };
      ctx.stage.onpointerup = () => {
        const p = S.pull; S.pull = null; if (!p) return;
        if (p.max < .55) { showLift(0); if (p.max > .1) ctx.speak('Lift it higher, until it starts to resist.'); else ctx.speak('Drag upward on the dough to stretch it.'); return; }
        fold((p.reachedAt || now()) - p.t0);
      };
      ctx.stage.onpointercancel = () => { S.pull = null; showLift(0); };
      ctx.onKey(e => {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') {
          if (!e.repeat && !S.keyT) { S.keyT = now(); showLift(.5); }
          else if (S.keyT) showLift(clamp((now() - S.keyT) / 400, .3, 1));
          return true;
        }
        if (e.key === 'Enter' || e.key === 'r') { finish(); return true; }
        return false;
      }, e => {
        if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === ' ') && S.keyT) {
          const ms = now() - S.keyT; S.keyT = 0;
          // a key gives no drag speed; a held press stands in for a slow lift
          fold(R ? 999 : ms < 140 ? ms : Math.max(ms, 300));
          return true;
        }
        return false;
      });
      render();
    },
  };

  const KINDS = { handdrill, milking, compost, sourdough };
  window.Minigame = { play, kinds: Object.keys(KINDS), get open() { return !!active; } };
})();
