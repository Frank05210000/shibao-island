/* 柴寶島 — 發薪日保衛戰 (存錢果園)
   Concepts: compound, time-value, deposit-type, inflation
   玩法：左右移動柴寶，用「目標專戶」接住掉下來的好東西、閃開壞東西。45 秒。
   移植自 payday-game/index.html；結算交給平台 ctx.finish。
*/
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.gpd{position:absolute;inset:0;overflow:hidden;color:#3B2A20;font-family:inherit;-webkit-user-select:none;user-select:none;
  background:
   radial-gradient(circle at 88% 8%,#FFD9B8 0 16%,transparent 17%),
   radial-gradient(circle at 6% 46%,#FFE4E1 0 10%,transparent 11%),
   radial-gradient(circle at 94% 82%,#FFF0C4 0 9%,transparent 10%),
   radial-gradient(rgba(200,120,70,.10) 1.5px,transparent 1.6px) 0 0/22px 22px,
   #FFF6EA}
.gpd *{box-sizing:border-box}
.gpd button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.gpd-scr{position:absolute;inset:0;display:none;flex-direction:column;padding:16px 18px 20px}
.gpd-scr.on{display:flex}
.gpd-tag{display:inline-block;background:#D9322B;color:#fff;font-weight:700;font-size:15px;padding:4px 14px;border-radius:99px}
.gpd .gpd-big{display:flex;align-items:center;justify-content:center;width:100%;flex:none;background:#D9322B;color:#fff!important;font-weight:900;font-size:22px;
  padding:16px;border-radius:99px;box-shadow:0 6px 0 #A8221C,0 12px 22px rgba(217,50,43,.25);transition:transform .1s,box-shadow .1s}
.gpd .gpd-big:active{transform:translateY(5px);box-shadow:0 1px 0 #A8221C}
.gpd-bubble{position:absolute;background:#fff;border-radius:16px;padding:10px 13px;font-weight:700;font-size:16px;line-height:1.45;box-shadow:0 5px 16px rgba(120,70,30,.14);white-space:nowrap}
.gpd-bubble::after{content:"";position:absolute;width:14px;height:14px;background:#fff;transform:rotate(45deg)}
/* intro */
.gpd-intro{align-items:center;text-align:center}
.gpd-title{margin:18px 0 0;line-height:1.05;font-weight:900;font-size:clamp(44px,13vw,58px);letter-spacing:.02em}
.gpd-title em{font-style:normal;color:#D9322B}
.gpd-lede{font-size:18px;font-weight:700;color:#7A6252;margin:10px 0 0;line-height:1.5}
.gpd-lede b{color:#D9322B}
.gpd-stage{position:relative;flex:1;width:100%;min-height:150px}
.gpd-stage img,.gpd-stage .sb-emoji{position:absolute;left:50%;bottom:0;height:82%;max-height:240px;transform:translateX(-50%);filter:drop-shadow(0 10px 12px rgba(120,70,30,.2));animation:gpdBob 3s ease-in-out infinite;transform-origin:50% 100%}
@keyframes gpdBob{0%,100%{transform:translateX(-50%) rotate(-2deg)}50%{transform:translateX(-50%) rotate(2deg) translateY(-5px)}}
.gpd-stage .gpd-bubble{left:0;top:8%}
.gpd-stage .gpd-bubble::after{right:26px;bottom:-6px}
.gpd-chips{display:flex;justify-content:center;gap:8px;margin-top:12px;font-size:15px;font-weight:700;color:#B5531F}
/* rules */
.gpd-rules h2{font-size:30px;font-weight:900;text-align:center;margin:6px 0 14px}
.gpd-cards{display:grid;gap:12px;align-content:start;flex:1}
.gpd-card{background:#FFFDF9;border-radius:20px;padding:14px 16px;box-shadow:0 5px 0 #FFE6CC;border:1px solid rgba(120,80,50,.14)}
.gpd-card .e{font-size:32px;line-height:1.25;letter-spacing:4px}
.gpd-card p{margin:6px 0 0;font-weight:900;font-size:18px;line-height:1.4}
.gpd-card.ok p{color:#2F8F6B}.gpd-card.no p{color:#D9322B}
/* game */
.gpd-game{padding:0}
.gpd-cv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.gpd-hud{position:absolute;left:12px;right:12px;top:12px;display:flex;flex-direction:column;gap:8px;pointer-events:none}
.gpd-row{display:flex;justify-content:space-between;align-items:center}
.gpd-pill{background:#fff;border-radius:99px;padding:5px 13px;font-weight:900;font-size:18px;box-shadow:0 3px 10px rgba(120,70,30,.12)}
.gpd-pill.hurry{background:#D9322B;color:#fff;animation:gpdPulse .5s ease-in-out infinite alternate}
@keyframes gpdPulse{to{transform:scale(1.08)}}
.gpd-save{background:#fff;border-radius:16px;padding:8px 13px 10px;box-shadow:0 3px 10px rgba(120,70,30,.12)}
.gpd-save .l{display:flex;justify-content:space-between;align-items:baseline;font-weight:700;font-size:15px;color:#7A6252}
.gpd-save .l b{font-size:24px;color:#2F8F6B;font-weight:900}
.gpd-track{height:13px;border-radius:99px;background:#F1E6D8;margin-top:5px;position:relative;overflow:hidden}
.gpd-track i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#3CB07F,#2F8F6B);border-radius:99px;transition:width .25s}
.gpd-track u{position:absolute;top:0;bottom:0;width:2px;background:rgba(0,0,0,.15)}
.gpd-combo{position:absolute;right:12px;top:122px;font-weight:900;font-size:22px;color:#D9322B;opacity:0;transition:opacity .2s;text-shadow:0 2px 0 #fff;pointer-events:none}
.gpd-combo.on{opacity:1}
.gpd-tip{position:absolute;left:12px;right:12px;bottom:170px;display:flex;gap:8px;align-items:flex-end;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s}
.gpd-tip.on{opacity:1;transform:none}
.gpd-tip img,.gpd-tip .sb-emoji{width:54px;flex:none;font-size:40px}
.gpd-tip p{margin:0;background:#fff;border-radius:16px 16px 16px 3px;padding:10px 13px;font-weight:900;font-size:17px;line-height:1.45;box-shadow:0 5px 16px rgba(120,70,30,.18)}
.gpd-tip p em{font-style:normal;color:#D9322B}
.gpd-cd{position:absolute;inset:0;display:grid;place-items:center;font-size:110px;font-weight:900;color:#D9322B;text-shadow:0 6px 0 #fff;pointer-events:none}
.gpd-mute{position:absolute;right:12px;bottom:12px;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.85)!important;font-size:19px;box-shadow:0 3px 10px rgba(120,70,30,.12)}
@media (prefers-reduced-motion:reduce){.gpd *{animation:none!important;transition:none!important}}
`;

  const TARGET = 8400, DURATION = 45;

  /* 掉落物：good 接到加錢；bad 接到扣錢。tip 是第一次接到時柴寶說的一句話；c = 對應 concept；note = 結算筆記 */
  const KINDS = {
    coin:     { e: '💰', n: '薪水',     v: 300,   good: true,  w: 44, tip: '薪水入帳<em>先存 2 成</em>，剩下的再拿來花。', note: '薪水先存再花。' },
    interest: { e: '🌱', n: '利息',     v: 500,   good: true,  w: 9,  c: 'compound', tip: '利息再生利息！年利 2% 複利<em>約 36 年翻倍</em>。', note: '複利讓利息再生利息。' },
    td:       { e: '📜', n: '定存',     v: 800,   good: true,  w: 6,  c: 'deposit-type', tip: '定存利率較高，但<em>提前解約利息打八折</em>。', note: '定存提前解約利息打八折。' },
    auto:     { e: '🏦', n: '自動轉存', v: 1200,  good: true,  w: 5,  c: 'time-value', tip: '每月自動存 3,000，<em>10 年存下 36 萬</em>。', note: '自動轉存，越早開始越好。' },
    shield:   { e: '🛡️', n: '防詐盾',   v: 0,     good: true,  w: 3,  tip: '防詐盾啟動！<em>6 秒內</em>壞東西都擋掉。', note: '可疑訊息先撥 165 查證。' },
    boba:     { e: '🧋', n: '手搖飲',   v: -150,  good: false, w: 12, tip: '一天一杯 60 元，<em>一年就是 21,900 元</em>。', note: '小錢一年累積很驚人。' },
    sale:     { e: '🛍️', n: '限時下殺', v: -600,  good: false, w: 8,  tip: '先放購物車 <em>24 小時</em>，還想要再買。', note: '想買的東西先等 24 小時。' },
    infl:     { e: '🎈', n: '通膨',     v: -400,  good: false, w: 6,  c: 'inflation', tip: '通膨 2% 時，<em>100 元一年後約剩 98 元</em>。', note: '通膨會偷偷吃掉購買力。' },
    scam:     { e: '🎣', n: '詐騙簡訊', v: -1500, good: false, w: 4,  heart: true, tip: '可疑簡訊別點連結，先撥 <em>165</em> 查證。', note: '可疑訊息先撥 165 查證。' },
  };
  const ORDER = Object.keys(KINDS);
  const fmt = (n) => Math.round(n).toLocaleString('zh-TW');

  SB.registerGame({
    id: 'savings',
    island: 'savings',
    title: '發薪日保衛戰',
    subtitle: '薪水入帳，快把它守進專戶！',
    minutes: 1,
    mount(root, ctx) {
      SB.css('g-savings-payday', CSS);
      const diff = Math.max(1, Math.min(3, ctx.difficulty || 1));
      const SPEED = [1, 1, 1.12, 1.25][diff];
      const BADW = [1, 1, 1.15, 1.35][diff];

      const timers = new Set();
      const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
      let raf = 0, cdInt = 0, destroyed = false, finished = false;

      /* ---------- DOM ---------- */
      const wrap = SB.h('div', { class: 'gpd' });
      root.append(wrap);

      const btnRules = SB.h('button', { class: 'gpd-big' }, '開始保衛薪水 ▶');
      const intro = SB.h('section', { class: 'gpd-scr gpd-intro on' },
        SB.h('span', { class: 'gpd-tag' }, '💰 今天發薪日'),
        SB.h('h1', { class: 'gpd-title', html: '發薪日<br><em>保衛戰</em>' }),
        SB.h('p', { class: 'gpd-lede', html: '薪水 38,000 元入帳，<br>先把 <b>8,400 元</b>存進專戶！' }),
        SB.h('div', { class: 'gpd-stage' },
          SB.h('div', { class: 'gpd-bubble' }, '手搖飲和詐騙都在等我…'),
          SB.img('shiba-cheer', '柴寶開心舉手')),
        btnRules,
        SB.h('div', { class: 'gpd-chips' }, SB.h('span', null, '⏱ 45 秒'), SB.h('span', null, '👆 左右滑'), SB.h('span', null, '❤️ 3 顆心')));

      const emo = (good) => ORDER.filter((k) => KINDS[k].good === good).map((k) => KINDS[k].e).join('');
      const btnPlay = SB.h('button', { class: 'gpd-big' }, '我準備好了 ▶');
      const rules = SB.h('section', { class: 'gpd-scr gpd-rules' },
        SB.h('h2', null, '怎麼玩？'),
        SB.h('div', { class: 'gpd-cards' },
          SB.h('div', { class: 'gpd-card ok' }, SB.h('div', { class: 'e' }, emo(true)), SB.h('p', null, '左右滑動柴寶，接住好東西')),
          SB.h('div', { class: 'gpd-card no' }, SB.h('div', { class: 'e' }, emo(false)), SB.h('p', null, '閃開壞東西，詐騙會扣一顆心')),
          SB.h('div', { class: 'gpd-card' }, SB.h('div', { class: 'e' }, '🔥🔥🔥'), SB.h('p', null, '連續接住有連擊，最高 ×3'))),
        btnPlay);

      const cv = SB.h('canvas', { class: 'gpd-cv', 'aria-label': '遊戲畫面：左右滑動接住掉下來的東西' });
      const elHearts = SB.h('span', { class: 'gpd-pill' }, '❤️❤️❤️');
      const elTimer = SB.h('span', { class: 'gpd-pill' }, '⏱ 45');
      const elSaved = SB.h('b', null, '0');
      const elBar = SB.h('i');
      const elCombo = SB.h('div', { class: 'gpd-combo' });
      const elTipText = SB.h('p');
      const elTip = SB.h('div', { class: 'gpd-tip' }, SB.img('shiba-think', ''), elTipText);
      const elCd = SB.h('div', { class: 'gpd-cd' });
      const btnMute = SB.h('button', { class: 'gpd-mute', 'aria-label': '切換音效' }, '🔊');
      const game = SB.h('section', { class: 'gpd-scr gpd-game' },
        cv,
        SB.h('div', { class: 'gpd-hud' },
          SB.h('div', { class: 'gpd-row' }, elHearts, elTimer),
          SB.h('div', { class: 'gpd-save' },
            SB.h('div', { class: 'l' }, SB.h('span', null, '目標專戶'), SB.h('span', null, elSaved, ' / 8,400 元')),
            SB.h('div', { class: 'gpd-track' }, SB.h('u', { style: 'left:50%' }), SB.h('u', { style: 'left:75%' }), elBar))),
        elCombo, elTip, elCd, btnMute);

      wrap.append(intro, rules, game);
      const show = (el) => [intro, rules, game].forEach((s) => s.classList.toggle('on', s === el));

      /* ---------- 音效 ---------- */
      let actx = null, muted = false;
      function beep(f, t = 0.12, type = 'sine', vol = 0.08) {
        if (muted || destroyed) return;
        try {
          actx = actx || new (window.AudioContext || window.webkitAudioContext)();
          const o = actx.createOscillator(), g = actx.createGain();
          o.type = type; o.frequency.value = f; g.gain.value = vol;
          o.connect(g); g.connect(actx.destination);
          g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t);
          o.start(); o.stop(actx.currentTime + t);
        } catch (e) { /* 無音效也能玩 */ }
      }
      btnMute.onclick = () => { muted = !muted; btnMute.textContent = muted ? '🔇' : '🔊'; };

      /* ---------- 圖片 ---------- */
      const imgCheer = new Image(); imgCheer.src = 'assets/img/shiba-cheer.png';
      const imgOops = new Image(); imgOops.src = 'assets/img/shiba-oops.png';

      /* ---------- 畫布 ---------- */
      const g2 = cv.getContext('2d');
      let W = 0, H = 0, REM = 16;
      function resize() {
        const r = cv.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = r.width; H = r.height;
        cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr);
        g2.setTransform(dpr, 0, 0, dpr, 0, 0);
        REM = Math.max(13, Math.min(18, W / 25));
        if (S) { S.tx = clampX(S.tx); S.px = clampX(S.px); if (!S.running) draw(); }
      }
      window.addEventListener('resize', resize);

      /* ---------- 狀態 ---------- */
      let S = null;
      function reset() {
        S = { saved: 0, hearts: 3, time: DURATION, combo: 0, best: 0, items: [], floats: [], px: W / 2, tx: W / 2,
          spawnT: 0, shield: 0, hurt: 0, running: false, seen: {}, learned: [], tipT: 0, last: 0 };
        updateHud();
      }
      const mult = () => (S.combo >= 10 ? 3 : S.combo >= 5 ? 2 : 1);
      function updateHud() {
        elSaved.textContent = fmt(S.saved);
        elBar.style.width = Math.min(100, (S.saved / TARGET) * 100) + '%';
        elHearts.textContent = '❤️'.repeat(Math.max(0, S.hearts)) + '🤍'.repeat(3 - Math.max(0, S.hearts));
        const t = Math.ceil(S.time);
        elTimer.textContent = '⏱ ' + t;
        elTimer.classList.toggle('hurry', t <= 10);
        const m = mult();
        elCombo.textContent = '🔥 連擊 ×' + m;
        elCombo.classList.toggle('on', m > 1);
      }

      /* ---------- 輸入 ---------- */
      const clampX = (x) => Math.max(40, Math.min(W - 40, x));
      const setTarget = (clientX) => { if (!S) return; const r = cv.getBoundingClientRect(); S.tx = clampX(clientX - r.left); };
      cv.addEventListener('pointerdown', (e) => { setTarget(e.clientX); try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
      cv.addEventListener('pointermove', (e) => setTarget(e.clientX));
      const keys = {};
      const onKeyDown = (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = true; e.preventDefault(); } };
      const onKeyUp = (e) => { keys[e.key] = false; };
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      /* ---------- 遊戲邏輯 ---------- */
      function pick() {
        const p = 1 - S.time / DURATION;
        let tot = 0;
        const ws = ORDER.map((k) => { const d = KINDS[k]; const w = d.w * (d.good ? 1 : (1 + p * 0.9) * BADW); tot += w; return w; });
        let r = Math.random() * tot;
        for (let i = 0; i < ORDER.length; i++) { r -= ws[i]; if (r <= 0) return ORDER[i]; }
        return 'coin';
      }
      function spawn() {
        const k = pick(), R = 1.55 * REM;
        S.items.push({ k, x: R + Math.random() * (W - 2 * R), y: -R, r: R, rot: (Math.random() - 0.5) * 0.6,
          vy: (9 + Math.random() * 4 + (1 - S.time / DURATION) * 7) * REM * SPEED });
      }
      const floatText = (x, y, txt, c) => S.floats.push({ x, y, t: 0, txt, c });

      function showTip(k) {
        if (S.seen[k]) return;
        S.seen[k] = true;
        S.learned.push(k);
        elTipText.innerHTML = KINDS[k].e + ' ' + KINDS[k].tip;
        elTip.classList.add('on'); S.tipT = 1.8;
      }

      function catchItem(it) {
        const d = KINDS[it.k];
        if (it.k === 'shield') {
          S.shield = 6; S.combo++; floatText(it.x, it.y, '防詐盾！', '#2F8F6B'); beep(880, 0.25, 'triangle', 0.1); showTip(it.k);
        } else if (d.good) {
          S.combo++; const add = d.v * mult(); S.saved += add;
          floatText(it.x, it.y, '+' + fmt(add), '#2F8F6B'); beep(660 + S.combo * 20, 0.1, 'triangle', 0.08); showTip(it.k);
        } else if (S.shield > 0) {
          floatText(it.x, it.y, '擋下！', '#B5531F'); beep(300, 0.08, 'square', 0.05);
        } else {
          S.combo = 0; S.saved = Math.max(0, S.saved + d.v); S.hurt = 0.6;
          if (d.heart) S.hearts--;
          floatText(it.x, it.y, '−' + fmt(-d.v), '#D9322B'); beep(160, 0.25, 'sawtooth', 0.07); showTip(it.k);
          if (navigator.vibrate) { try { navigator.vibrate(60); } catch (_) {} }
        }
        S.best = Math.max(S.best, S.combo);
        updateHud();
      }

      const geo = () => ({ boxW: 6.2 * REM, boxH: 2 * REM, boxY: H - 9.2 * REM });

      function loop(ts) {
        raf = 0;
        if (!S || !S.running || destroyed) return;
        const dt = Math.min(0.05, (ts - (S.last || ts)) / 1000); S.last = ts;
        const prevSec = Math.ceil(S.time);
        S.time -= dt;
        if (S.time <= 0 || S.hearts <= 0) { S.time = Math.max(0, S.time); updateHud(); return end(); }

        S.spawnT -= dt;
        if (S.spawnT <= 0) { spawn(); const p = 1 - S.time / DURATION; S.spawnT = (0.62 - p * 0.27 + Math.random() * 0.15) / SPEED; }

        if (keys.ArrowLeft) S.tx -= 26 * REM * dt;
        if (keys.ArrowRight) S.tx += 26 * REM * dt;
        S.tx = clampX(S.tx);
        S.px += (S.tx - S.px) * Math.min(1, dt * 18);
        if (S.shield > 0) S.shield -= dt;
        if (S.hurt > 0) S.hurt -= dt;
        if (S.tipT > 0) { S.tipT -= dt; if (S.tipT <= 0) elTip.classList.remove('on'); }

        const { boxW, boxH, boxY } = geo();
        for (let i = S.items.length - 1; i >= 0; i--) {
          const it = S.items[i]; it.y += it.vy * dt;
          if (it.y + it.r * 0.6 >= boxY && it.y - it.r < boxY + boxH && Math.abs(it.x - S.px) < boxW / 2 + it.r * 0.4) {
            catchItem(it); S.items.splice(i, 1); continue;
          }
          if (it.y - it.r > H) {
            if (KINDS[it.k].good && it.k !== 'shield' && S.combo > 0) { S.combo = 0; updateHud(); }
            S.items.splice(i, 1);
          }
        }
        for (let j = S.floats.length - 1; j >= 0; j--) { S.floats[j].t += dt; if (S.floats[j].t > 0.9) S.floats.splice(j, 1); }

        draw();
        if (Math.ceil(S.time) !== prevSec) updateHud();
        raf = requestAnimationFrame(loop);
      }

      function rr(x, y, w, h, r) {
        g2.beginPath(); g2.moveTo(x + r, y); g2.arcTo(x + w, y, x + w, y + h, r); g2.arcTo(x + w, y + h, x, y + h, r);
        g2.arcTo(x, y + h, x, y, r); g2.arcTo(x, y, x + w, y, r); g2.closePath();
      }
      const FONT = getComputedStyle(wrap).fontFamily || 'sans-serif';
      function draw() {
        if (!S) return;
        const { boxW, boxH, boxY } = geo();
        g2.clearRect(0, 0, W, H);
        g2.fillStyle = '#FFE6CC'; rr(-20, H - 3.2 * REM, W + 40, 6 * REM, 2 * REM); g2.fill();

        g2.textAlign = 'center'; g2.textBaseline = 'middle';
        S.items.forEach((it) => {
          const d = KINDS[it.k];
          g2.save(); g2.translate(it.x, it.y);
          g2.fillStyle = d.good ? '#FFFFFF' : '#FDE3E1';
          g2.strokeStyle = d.good ? '#9ED9BD' : '#F4A9A3'; g2.lineWidth = 3;
          g2.beginPath(); g2.arc(0, 0, it.r, 0, Math.PI * 2); g2.fill(); g2.stroke();
          g2.rotate(it.rot * Math.sin(it.y / 60));
          g2.font = it.r * 1.15 + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
          g2.fillText(d.e, 0, it.r * 0.06);
          g2.restore();
          const fs = Math.max(15, 0.95 * REM);
          g2.font = '900 ' + fs + 'px ' + FONT;
          const tw = g2.measureText(d.n).width + fs * 0.9;
          g2.fillStyle = d.good ? '#2F8F6B' : '#D9322B';
          rr(it.x - tw / 2, it.y + it.r + 2, tw, fs * 1.45, fs * 0.72); g2.fill();
          g2.fillStyle = '#fff'; g2.fillText(d.n, it.x, it.y + it.r + 2 + fs * 0.75);
        });

        const img = S.hurt > 0 ? imgOops : imgCheer, ih = 7 * REM;
        const iw = ih * ((img.naturalWidth / img.naturalHeight) || 0.76);
        const bob = Math.sin(performance.now() / 180) * 0.15 * REM;
        if (img.complete && img.naturalWidth) g2.drawImage(img, S.px - iw / 2, boxY + boxH * 0.35 + bob, iw, ih);
        if (S.shield > 0) {
          g2.save(); g2.globalAlpha = 0.35 + 0.15 * Math.sin(performance.now() / 90);
          g2.fillStyle = '#FFC72C'; g2.beginPath(); g2.ellipse(S.px, boxY + boxH, boxW * 0.75, 3.4 * REM, 0, Math.PI, 0); g2.fill(); g2.restore();
        }
        g2.fillStyle = '#A8221C'; rr(S.px - boxW / 2, boxY + 0.3 * REM, boxW, boxH, 0.7 * REM); g2.fill();
        g2.fillStyle = '#D9322B'; rr(S.px - boxW / 2, boxY, boxW, boxH, 0.7 * REM); g2.fill();
        g2.fillStyle = '#FFC72C'; rr(S.px - 1.6 * REM, boxY + 0.3 * REM, 3.2 * REM, 0.3 * REM, 0.15 * REM); g2.fill();
        g2.fillStyle = '#fff'; g2.font = '900 ' + Math.max(15, 0.95 * REM) + 'px ' + FONT;
        g2.fillText('目標專戶', S.px, boxY + boxH * 0.62);

        S.floats.forEach((f) => {
          g2.globalAlpha = Math.max(0, 1 - f.t / 0.9);
          g2.font = '900 ' + 1.5 * REM + 'px ' + FONT;
          g2.lineWidth = 5; g2.strokeStyle = '#fff'; g2.strokeText(f.txt, f.x, f.y - f.t * 60);
          g2.fillStyle = f.c; g2.fillText(f.txt, f.x, f.y - f.t * 60);
          g2.globalAlpha = 1;
        });
      }

      function start() {
        if (destroyed) return;
        show(game); resize(); reset(); S.px = S.tx = W / 2;
        draw();
        let n = 3; elCd.textContent = n; beep(520);
        cdInt = setInterval(() => {
          if (destroyed) return;
          n--;
          if (n > 0) { elCd.textContent = n; beep(520); return; }
          clearInterval(cdInt); cdInt = 0;
          elCd.textContent = '衝！'; beep(880, 0.2);
          later(() => { elCd.textContent = ''; }, 450);
          S.running = true; S.last = 0; raf = requestAnimationFrame(loop);
        }, 650);
      }

      function end() {
        if (finished) return;
        finished = true;
        S.running = false;
        elTip.classList.remove('on');
        const rate = Math.round((S.saved / TARGET) * 100);
        const stars = rate >= 100 ? 3 : rate >= 75 ? 2 : rate >= 50 ? 1 : 0;
        if (stars >= 2) { beep(660, 0.15); later(() => beep(990, 0.3), 150); } else beep(stars ? 660 : 300, 0.25);
        elCd.textContent = S.hearts <= 0 ? '被騙了！' : '時間到！';
        elCd.style.fontSize = '56px';

        const concepts = { compound: !!S.seen.interest, 'time-value': !!S.seen.auto, 'deposit-type': !!S.seen.td, inflation: !!S.seen.infl };
        /* 筆記：概念題優先，再來是踩到的壞東西，最多 3 句 */
        const order = S.learned.filter((k) => KINDS[k].c)
          .concat(S.learned.filter((k) => !KINDS[k].c && !KINDS[k].good), S.learned.filter((k) => !KINDS[k].c && KINDS[k].good));
        const notes = [];
        order.forEach((k) => { const t = KINDS[k].note; if (notes.length < 3 && notes.indexOf(t) < 0) notes.push(t); });
        if (!notes.length) notes.push(KINDS.coin.note);
        const summary = `存進 ${fmt(S.saved)} 元（${rate}%）。` + notes.slice(0, 2).join('');

        later(() => ctx.finish({ stars, score: S.saved, summary, concepts }), 900);
      }

      const onVis = () => {
        if (!S || finished) return;
        if (document.hidden && S.running) { S.running = false; S.paused = true; if (raf) cancelAnimationFrame(raf); raf = 0; }
        else if (!document.hidden && S.paused) { S.paused = false; S.running = true; S.last = 0; raf = requestAnimationFrame(loop); }
      };
      document.addEventListener('visibilitychange', onVis);

      btnRules.onclick = () => show(rules);
      btnPlay.onclick = start;
      wrap._state = () => S; // 測試用

      return {
        destroy() {
          destroyed = true;
          if (S) S.running = false;
          if (raf) cancelAnimationFrame(raf);
          if (cdInt) clearInterval(cdInt);
          timers.forEach(clearTimeout); timers.clear();
          window.removeEventListener('resize', resize);
          window.removeEventListener('keydown', onKeyDown);
          window.removeEventListener('keyup', onKeyUp);
          document.removeEventListener('visibilitychange', onVis);
          if (actx && actx.close) { try { actx.close(); } catch (_) {} }
        },
      };
    },
  });
})();
