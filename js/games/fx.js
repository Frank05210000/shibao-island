/* 柴寶島 — 日圓匯率衝浪 (外幣換匯島)
 * Concepts: 'fx-spread', 'fx-cash-spot', 'fx-timing', 'fx-risk'
 * 玩法：匯率線即時跳動，玩家只有 3～5 次「換！」，分批把台幣換成日圓現鈔。
 * 彰化銀行 e財寶 遊戲化金融學習原型
 */
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.fxg{position:absolute;inset:0;overflow:hidden;color:#3B2A20;
  font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;
  -webkit-user-select:none;user-select:none;
  background:
   radial-gradient(circle at 88% 6%,#FFD9B8 0 70px,transparent 71px),
   radial-gradient(circle at 4% 52%,#FFE4E1 0 46px,transparent 47px),
   radial-gradient(rgba(200,120,70,.10) 1.5px,transparent 1.6px) 0 0/22px 22px,
   #FFF6EA}
.fxg *{box-sizing:border-box}
.fxg button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.fxg-scr{position:absolute;inset:0;display:none;flex-direction:column;padding:16px 18px 18px}
.fxg-scr.on{display:flex}
.fxg-tag{align-self:center;background:#D9322B;color:#fff;font-weight:700;font-size:15px;padding:4px 14px;border-radius:99px;letter-spacing:.05em}
.fxg .fxg-big{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;flex:none;background:#D9322B;color:#fff!important;font-weight:900;font-size:24px;
  padding:16px;border-radius:99px;box-shadow:0 6px 0 #A8221C,0 12px 22px rgba(217,50,43,.25);transition:transform .08s,box-shadow .08s}
.fxg .fxg-big:active,.fxg .fxg-big.hit{transform:translateY(5px);box-shadow:0 1px 0 #A8221C}
.fxg .fxg-big:disabled{background:#C9B8A8;box-shadow:0 6px 0 #A8988A}

/* intro */
.fxg-intro{align-items:center;text-align:center}
.fxg-title{margin:14px 0 0;line-height:1.08;font-weight:900}
.fxg-title small{display:block;font-size:22px;color:#7A6252;letter-spacing:.08em}
.fxg-title b{display:block;font-size:50px;letter-spacing:.02em}
.fxg-title em{font-style:normal;color:#D9322B}
.fxg-lede{font-size:19px;font-weight:700;color:#7A6252;margin:10px 0 0;line-height:1.5}
.fxg-lede strong{color:#D9322B}
.fxg-stage{position:relative;flex:1;width:100%;min-height:120px}
.fxg-stage img,.fxg-stage .sb-emoji{position:absolute;left:50%;bottom:0;height:86%;max-height:220px;transform:translateX(-50%);font-size:90px;
  filter:drop-shadow(0 10px 12px rgba(120,70,30,.2));animation:fxgBob 3s ease-in-out infinite;transform-origin:50% 100%}
@keyframes fxgBob{0%,100%{transform:translateX(-50%) rotate(-2deg)}50%{transform:translateX(-50%) rotate(2deg) translateY(-5px)}}
.fxg-bub{position:absolute;right:0;top:10%;background:#fff;border-radius:16px;padding:9px 13px;font-weight:700;font-size:16px;line-height:1.45;
  box-shadow:0 5px 16px rgba(120,70,30,.14);text-align:left;z-index:1}
.fxg-bub::after{content:"";position:absolute;left:22px;bottom:-6px;width:14px;height:14px;background:#fff;transform:rotate(45deg)}
.fxg-chips{display:flex;justify-content:center;gap:6px;margin-top:12px;flex:none}
.fxg-chips span{font-size:15px;font-weight:700;padding:3px 11px;border-radius:99px;background:#FFF1E3;color:#B5531F;border:1px solid #FFD9B8}

/* rules */
.fxg-rules h2{font-size:32px;font-weight:900;text-align:center;margin:6px 0 14px}
.fxg-cards{flex:1;display:flex;flex-direction:column;gap:12px;min-height:0}
.fxg-card{flex:1;max-height:150px;display:flex;align-items:center;gap:14px;background:#FFFDF9;border-radius:20px;padding:12px 16px;
  box-shadow:0 5px 0 #FFE6CC;border:1px solid rgba(120,80,50,.14)}
.fxg-card .pic{flex:none;width:92px;height:70px;display:grid;place-items:center;border-radius:14px;background:#FFF6EA;font-size:38px;line-height:1}
.fxg-card .pic svg{width:86px;height:62px}
.fxg-card p{margin:0;font-weight:900;font-size:19px;line-height:1.4}
.fxg-card p em{font-style:normal;color:#D9322B}
.fxg-card p i{font-style:normal;color:#2F8F6B}
.fxg-coins{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;width:86px}
.fxg-coins b{width:24px;height:24px;border-radius:50%;background:#FFC72C;border:2px solid #E0A800;display:grid;place-items:center;font-size:13px;font-weight:900;color:#8a5b00}
.fxg-rules .fxg-big{margin-top:16px}

/* game */
.fxg-game{padding:0}
.fxg-cv{position:absolute;left:0;right:0;top:0;bottom:0;width:100%;height:100%;touch-action:none}
.fxg-hud{position:absolute;left:12px;right:12px;top:12px;display:flex;flex-direction:column;gap:8px;pointer-events:none}
.fxg-row{display:flex;justify-content:space-between;align-items:center;gap:8px}
.fxg-pill{background:#fff;border-radius:99px;padding:5px 13px;font-weight:900;font-size:18px;box-shadow:0 3px 10px rgba(120,70,30,.12);white-space:nowrap}
.fxg-pill.hurry{background:#D9322B;color:#fff}
.fxg-shots{display:flex;gap:4px;align-items:center}
.fxg-shots b{width:22px;height:22px;border-radius:50%;background:#FFC72C;border:2px solid #E0A800;display:grid;place-items:center;font-size:12px;color:#8a5b00;font-weight:900}
.fxg-shots b.used{background:#EFE4D8;border-color:#DCCDBD;color:#BCA996}
.fxg-bar{background:#fff;border-radius:16px;padding:7px 13px 9px;box-shadow:0 3px 10px rgba(120,70,30,.12)}
.fxg-bar .l{display:flex;justify-content:space-between;align-items:baseline;font-weight:700;font-size:15px;color:#7A6252}
.fxg-bar .l b{font-size:22px;color:#2F8F6B;font-weight:900}
.fxg-track{height:11px;border-radius:99px;background:#F1E6D8;margin-top:4px;position:relative;overflow:hidden}
.fxg-track i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#3CB07F,#2F8F6B);border-radius:99px;transition:width .25s}
.fxg-rate{align-self:center;text-align:center;background:rgba(255,253,249,.92);border-radius:18px;padding:5px 18px 7px;box-shadow:0 3px 10px rgba(120,70,30,.10)}
.fxg-rate small{display:block;font-size:15px;font-weight:700;color:#7A6252}
.fxg-rate b{display:block;font-size:34px;font-weight:900;line-height:1.1;font-variant-numeric:tabular-nums;transition:color .2s}
.fxg-rate b.lo{color:#2F8F6B}.fxg-rate b.hi{color:#D9322B}
.fxg-news{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%) scale(.6);opacity:0;background:#3B2A20;color:#FFC72C;font-weight:900;font-size:19px;
  padding:9px 16px;border-radius:14px;white-space:nowrap;pointer-events:none;transition:opacity .2s,transform .25s cubic-bezier(.34,1.56,.64,1)}
.fxg-news.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
.fxg-tip{position:absolute;left:12px;right:12px;bottom:134px;display:flex;gap:8px;align-items:flex-end;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s}
.fxg-tip.on{opacity:1;transform:none}
.fxg-tip img,.fxg-tip .sb-emoji{width:56px;flex:none;font-size:40px}
.fxg-tip p{margin:0;background:#fff;border-radius:16px 16px 16px 4px;padding:9px 13px;font-weight:900;font-size:16px;line-height:1.45;box-shadow:0 5px 16px rgba(120,70,30,.18)}
.fxg-tip p em{font-style:normal;color:#D9322B}
.fxg-foot{position:absolute;left:16px;right:16px;bottom:16px}
.fxg .fxg-foot .fxg-big{font-size:30px;padding:14px}
.fxg .fxg-foot .fxg-big small{font-size:16px;font-weight:700;opacity:.9}
.fxg-cd{position:absolute;inset:0;display:grid;place-items:center;font-size:110px;font-weight:900;color:#D9322B;text-shadow:0 6px 0 #fff;pointer-events:none}
@media (prefers-reduced-motion:reduce){.fxg *{animation:none!important;transition:none!important}}
`;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (n) => Math.round(n).toLocaleString('zh-TW');
  const r4 = (n) => n.toFixed(4);

  SB.registerGame({
    id: 'fx',
    island: 'fx',
    title: '日圓匯率衝浪',
    subtitle: '下週飛東京，日圓分批換起來！',
    minutes: 1,
    mount(root, ctx) {
      SB.css('fxg', CSS);
      const diff = clamp(ctx.difficulty || 1, 1, 3);
      const SHOTS = diff === 1 ? 5 : diff === 2 ? 4 : 3;
      const DURATION = 36;
      const BUDGET = 21600;          // 台幣預算
      const GOAL = 100000;           // 目標日圓
      const PER = BUDGET / SHOTS;    // 每次換的台幣
      const CENTER = 0.2120;         // 現鈔賣出價中心（示意）
      const CASH_SPOT = 0.0033;      // 現鈔賣出比即期賣出貴（示意）
      const BUY_GAP = 0.0128;        // 現鈔買入（銀行買回）比賣出低（示意）
      const VIEW = 10;               // 圖上顯示秒數
      const YR = 0.0105;             // y 軸上下範圍

      /* ---------- 清理工具 ---------- */
      const timers = [];
      const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
      let raf = 0, alive = true;
      const winOn = [];
      const listen = (ev, fn, opt) => { window.addEventListener(ev, fn, opt); winOn.push([ev, fn, opt]); };

      /* ---------- 音效 ---------- */
      let actx = null;
      function beep(f, t, type, vol) {
        try {
          actx = actx || new (window.AudioContext || window.webkitAudioContext)();
          const o = actx.createOscillator(), g = actx.createGain();
          o.type = type || 'sine'; o.frequency.value = f; g.gain.value = vol || 0.07;
          o.connect(g); g.connect(actx.destination);
          g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + (t || 0.12));
          o.start(); o.stop(actx.currentTime + (t || 0.12));
        } catch (e) { /* 無音效也能玩 */ }
      }

      /* ---------- 畫面 ---------- */
      const h = SB.h;
      const app = h('div', { class: 'fxg' });
      root.append(app);

      const sparkSvg = '<svg viewBox="0 0 86 62"><polyline fill="none" stroke="#D9322B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" points="4,14 18,22 30,12 44,40 56,52 68,34 82,20"/><circle cx="56" cy="52" r="7" fill="#2F8F6B"/></svg>';

      const intro = h('section', { class: 'fxg-scr fxg-intro on', 'aria-label': '開場' },
        h('span', { class: 'fxg-tag' }, '外幣換匯島'),
        h('h1', { class: 'fxg-title' }, h('small', null, '下週飛東京'), h('b', { html: '日圓匯率<em>衝浪</em>' })),
        h('p', { class: 'fxg-lede', html: `手上 <strong>${fmt(BUDGET)} 元</strong>，<br>要換到 <strong>10 萬日圓</strong>！` }),
        h('div', { class: 'fxg-stage' },
          h('div', { class: 'fxg-bub', html: '浪低的時候換<br>最划算！' }),
          SB.img('shiba-wave', '柴寶揮手')),
        h('button', { class: 'fxg-big', 'data-act': 'rules' }, '出發衝浪 ▶'),
        h('div', { class: 'fxg-chips' }, h('span', null, `⏱ ${DURATION} 秒`), h('span', null, `👆 只能換 ${SHOTS} 次`)));

      const coinsHtml = Array.from({ length: SHOTS }, () => '<b>¥</b>').join('');
      const rules = h('section', { class: 'fxg-scr fxg-rules', 'aria-label': '規則' },
        h('h2', null, '怎麼玩？'),
        h('div', { class: 'fxg-cards' },
          h('div', { class: 'fxg-card' }, h('div', { class: 'pic', html: sparkSvg }), h('p', { html: '線越<i>低</i>＝日圓越<i>便宜</i><br>就按「換！」' })),
          h('div', { class: 'fxg-card' }, h('div', { class: 'pic' }, h('div', { class: 'fxg-coins', html: coinsHtml })), h('p', { html: `只有 <em>${SHOTS} 次</em>，要分批換` })),
          h('div', { class: 'fxg-card' }, h('div', { class: 'pic' }, '⏰'), h('p', { html: '時間到沒換完<br>只能照<em>當下價</em>換' }))),
        h('button', { class: 'fxg-big', 'data-act': 'play' }, '我準備好了 ▶'));

      const cv = h('canvas', { class: 'fxg-cv', 'aria-label': '日圓匯率走勢圖' });
      const shotsEl = h('span', { class: 'fxg-pill fxg-shots', 'aria-label': '剩餘換匯次數' });
      const timeEl = h('span', { class: 'fxg-pill' }, '⏱ ' + DURATION);
      const yenEl = h('b', null, '0');
      const barEl = h('i');
      const rateEl = h('b', null, r4(CENTER));
      const newsEl = h('div', { class: 'fxg-news' });
      const tipText = h('p');
      const tipEl = h('div', { class: 'fxg-tip', 'aria-live': 'polite' }, SB.img('shiba-think', ''), tipText);
      const btnSub = h('small');
      const btn = h('button', { class: 'fxg-big', 'aria-label': '換日圓' }, '換！', btnSub);
      const cdEl = h('div', { class: 'fxg-cd' });
      const game = h('section', { class: 'fxg-scr fxg-game', 'aria-label': '遊戲中' },
        cv,
        h('div', { class: 'fxg-hud' },
          h('div', { class: 'fxg-row' }, shotsEl, timeEl),
          h('div', { class: 'fxg-bar' },
            h('div', { class: 'l' }, h('span', null, '已換日圓'), h('span', null, yenEl, ' / 100,000 円')),
            h('div', { class: 'fxg-track' }, barEl)),
          h('div', { class: 'fxg-rate' }, h('small', null, '現鈔賣出・1 円＝'), rateEl)),
        newsEl, tipEl,
        h('div', { class: 'fxg-foot' }, btn),
        cdEl);

      app.append(intro, rules, game);
      const show = (el) => [intro, rules, game].forEach((s) => s.classList.toggle('on', s === el));

      /* ---------- 匯率模型（示意，非真實牌價） ---------- */
      const rnd = Math.random;
      const waves = [
        { a: 0.0036 + diff * 0.0004, w: 0.45 + rnd() * 0.2, p: rnd() * 6.28 },
        { a: 0.0016 + diff * 0.0004, w: 1.3 + rnd() * 0.5, p: rnd() * 6.28 },
      ];
      const NOISE = 0.0006 + diff * 0.0002;
      const news = [];
      const nNews = diff;
      for (let i = 0; i < nNews; i++) {
        const up = rnd() < 0.5;
        news.push({ t: 7 + i * (24 / nNews) + rnd() * 5, d: (up ? 1 : -1) * (0.0035 + rnd() * 0.002),
          txt: up ? '⚡ 快訊：日圓突然升值！' : '⚡ 快訊：日圓突然貶值！', done: false });
      }
      let jump = 0, ou = 0;
      function rateAt(t, dt) {
        ou += -ou * 1.2 * dt + NOISE * Math.sqrt(dt) * (rnd() * 2 - 1) * 1.7;
        jump *= Math.exp(-dt / 9);
        let b = CENTER;
        waves.forEach((w) => { b += w.a * Math.sin(t * w.w + w.p); });
        const lim = YR * 0.92;
        return CENTER + lim * Math.tanh((b + ou + jump - CENTER) / lim);   // 軟性邊界，不會撞平
      }

      /* ---------- 狀態 ---------- */
      let S = null;
      function reset() {
        ou = 0; jump = 0;
        S = { t: 0, rate: CENTER, hist: [], buys: [], yen: 0, spent: 0, shots: SHOTS, forced: 0,
          running: false, over: false, last: 0, seen: {}, tipQ: [], tipT: 0, tipGap: 0, floats: [], newsT: 0,
          min: Infinity, max: -Infinity, sum: 0, n: 0, sampleT: 0 };
        S.rate = rateAt(0, 0.01);
        S.hist.push({ t: 0, r: S.rate });
        hud();
      }
      function hud() {
        shotsEl.innerHTML = Array.from({ length: SHOTS }, (_, i) => `<b class="${i < SHOTS - S.shots ? 'used' : ''}">¥</b>`).join('');
        yenEl.textContent = fmt(S.yen);
        barEl.style.width = Math.min(100, (S.yen / GOAL) * 100) + '%';
        const tl = Math.ceil(Math.max(0, DURATION - S.t));
        timeEl.textContent = '⏱ ' + tl;
        timeEl.classList.toggle('hurry', tl <= 8);
        btnSub.textContent = S.shots > 0 ? `${fmt(PER)} 元` : '換完了';
        btn.disabled = S.shots <= 0;
      }

      /* ---------- 柴寶小提示（每種事件只說一次） ---------- */
      function tip(key, html) {
        if (S.seen[key]) return;
        S.seen[key] = true;
        if (S.tipT > 0 || S.tipQ.length) S.tipQ.push(html); else openTip(html);
      }
      function openTip(html) {
        tipText.innerHTML = html;
        tipEl.classList.add('on');
        S.tipT = 1.7;
      }

      /* ---------- 換！ ---------- */
      function exchange(forced) {
        if (!S || !S.running || S.shots <= 0) return;
        S.shots--;
        const r = S.rate, y = PER / r;
        S.yen += y; S.spent += PER;
        S.buys.push({ t: S.t, r, forced: !!forced });
        if (forced) S.forced++;
        S.floats.push({ t: S.t, r, txt: '+' + fmt(y) + ' 円', life: 0 });
        if (!forced) {
          btn.classList.add('hit'); later(() => btn.classList.remove('hit'), 90);
          beep(620 + (CENTER - r) * 60000, 0.14, 'triangle', 0.09);
          later(() => beep(990, 0.1, 'triangle', 0.06), 70);
          if (navigator.vibrate) navigator.vibrate(25);
          if (S.buys.length === 1) tip('spread', `銀行賣你 <em>${r4(r)}</em>，買回只給 <em>${r4(r - BUY_GAP)}</em>`);
          else if (S.buys.length === 2) tip('risk', `沒人猜得到最低點，分 <em>${SHOTS} 次</em>換風險小`);
        }
        hud();
        if (S.shots <= 0 && !forced) later(end, 900);
      }

      /* ---------- 主迴圈 ---------- */
      let W = 0, H = 0, DPR = 1;
      const g = cv.getContext('2d');
      const surfer = new Image(); surfer.src = 'assets/img/shiba-cheer.png';
      function fit() {
        const w = cv.clientWidth, hh = cv.clientHeight;
        if (w === W && hh === H) return;
        W = w; H = hh; DPR = Math.min(window.devicePixelRatio || 1, 2);
        cv.width = Math.max(1, W * DPR); cv.height = Math.max(1, H * DPR);
        g.setTransform(DPR, 0, 0, DPR, 0, 0);
      }

      function step(ts) {
        if (!alive || !S.running) return;
        const dt = Math.min(0.05, (ts - (S.last || ts)) / 1000); S.last = ts;
        S.t += dt;
        // 新聞跳動
        news.forEach((n) => {
          if (!n.done && S.t >= n.t) {
            n.done = true; jump += n.d;
            newsEl.textContent = n.txt; newsEl.classList.add('on'); S.newsT = 1.3;
            beep(n.d > 0 ? 260 : 520, 0.18, 'square', 0.05);
            if (n.d > 0) tip('jump', '匯率一則新聞就跳動，<em>1 次梭哈</em>最怕這種');
          }
        });
        S.rate = rateAt(S.t, dt);
        S.sampleT += dt;
        if (S.sampleT >= 0.05) { S.sampleT = 0; S.hist.push({ t: S.t, r: S.rate }); }
        while (S.hist.length && S.hist[0].t < S.t - VIEW - 1) S.hist.shift();
        S.min = Math.min(S.min, S.rate); S.max = Math.max(S.max, S.rate); S.sum += S.rate; S.n++;

        if (S.t > 2.2) tip('cashspot', `帶現鈔出國，牌價比即期貴 <em>${r4(CASH_SPOT)}</em> 元`);

        if (S.newsT > 0) { S.newsT -= dt; if (S.newsT <= 0) newsEl.classList.remove('on'); }
        if (S.tipT > 0) { S.tipT -= dt; if (S.tipT <= 0) { tipEl.classList.remove('on'); S.tipGap = 0.3; } }
        else if (S.tipQ.length) { S.tipGap -= dt; if (S.tipGap <= 0) openTip(S.tipQ.shift()); }
        S.floats.forEach((f) => { f.life += dt; });
        S.floats = S.floats.filter((f) => f.life < 1.1);

        // 匯率顯示
        rateEl.textContent = r4(S.rate);
        const avgSoFar = S.sum / S.n;
        rateEl.className = S.rate < avgSoFar - 0.0012 ? 'lo' : S.rate > avgSoFar + 0.0012 ? 'hi' : '';
        if (Math.ceil(DURATION - S.t) !== Math.ceil(DURATION - S.t + dt)) hud();

        draw();
        if (S.t >= DURATION) {
          S.t = DURATION; hud();
          if (S.shots > 0) {
            newsEl.textContent = '⏰ 時間到！剩下的照現價換'; newsEl.classList.add('on'); S.newsT = 99;
            beep(200, 0.3, 'sawtooth', 0.06);
            while (S.shots > 0) exchange(true);
            draw();
            later(end, 1300);
          } else end();
          S.running = false;
          return;
        }
        raf = requestAnimationFrame(step);
      }

      function rr(x, y, w, hh, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

      function draw() {
        fit();
        if (!W || !H) return;
        g.clearRect(0, 0, W, H);
        const top = 200, bot = H - 104;              // 圖表區（避開 HUD 與按鈕）
        if (bot - top < 60) return;
        const headX = W * 0.74;
        const xOf = (t) => headX - ((S.t - t) / VIEW) * (headX - 14);
        const yOf = (r) => top + (bot - top) * (0.5 - (r - CENTER) / (2 * YR));

        // 便宜區 / 貴區 底色
        const mid = (top + bot) / 2;
        let grd = g.createLinearGradient(0, top, 0, bot);
        grd.addColorStop(0, 'rgba(217,50,43,.10)'); grd.addColorStop(0.5, 'rgba(255,255,255,0)'); grd.addColorStop(1, 'rgba(47,143,107,.16)');
        g.fillStyle = grd; rr(8, top - 6, W - 16, bot - top + 12, 18); g.fill();
        g.font = '900 15px "Noto Sans TC",sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
        g.fillStyle = 'rgba(217,50,43,.55)'; g.fillText('貴', 18, top + 12);
        g.fillStyle = 'rgba(47,143,107,.75)'; g.fillText('便宜', 18, bot - 12);
        g.strokeStyle = 'rgba(120,80,50,.10)'; g.lineWidth = 1; g.beginPath(); g.moveTo(10, mid); g.lineTo(W - 10, mid); g.stroke();

        g.save(); rr(8, top - 6, W - 16, bot - top + 12, 18); g.clip();
        // 平均成本線
        if (S.buys.length) {
          const avg = S.spent / S.yen, y = yOf(avg);
          g.save(); g.setLineDash([7, 6]); g.strokeStyle = '#B5531F'; g.lineWidth = 2;
          g.beginPath(); g.moveTo(10, y); g.lineTo(W - 10, y); g.stroke(); g.restore();
          g.fillStyle = '#B5531F'; g.textAlign = 'right'; g.font = '900 15px "Noto Sans TC",sans-serif';
          g.fillText('我的平均 ' + r4(avg), W - 18, y + 16);
        }

        // 即期線（細、灰）
        g.lineJoin = 'round'; g.lineCap = 'round';
        g.strokeStyle = 'rgba(122,98,82,.45)'; g.lineWidth = 2; g.beginPath();
        S.hist.forEach((p, i) => { const x = xOf(p.t), y = yOf(p.r - CASH_SPOT); i ? g.lineTo(x, y) : g.moveTo(x, y); });
        g.stroke();
        // 現鈔賣出線（粗、紅）＋ 下方浪
        g.beginPath();
        S.hist.forEach((p, i) => { const x = xOf(p.t), y = yOf(p.r); i ? g.lineTo(x, y) : g.moveTo(x, y); });
        const lastX = xOf(S.t), lastY = yOf(S.rate);
        g.lineTo(lastX, lastY);
        g.save(); g.lineTo(lastX, bot + 6); g.lineTo(xOf(S.hist[0] ? S.hist[0].t : S.t), bot + 6); g.closePath();
        grd = g.createLinearGradient(0, top, 0, bot); grd.addColorStop(0, 'rgba(79,182,227,.35)'); grd.addColorStop(1, 'rgba(79,182,227,.05)');
        g.fillStyle = grd; g.fill(); g.restore();
        g.beginPath();
        S.hist.forEach((p, i) => { const x = xOf(p.t), y = yOf(p.r); i ? g.lineTo(x, y) : g.moveTo(x, y); });
        g.lineTo(lastX, lastY);
        g.strokeStyle = '#D9322B'; g.lineWidth = 4; g.stroke();
        g.font = '700 15px "Noto Sans TC",sans-serif'; g.textAlign = 'left';
        g.fillStyle = '#D9322B'; g.fillText('現鈔', Math.min(W - 44, lastX + 40), lastY - 4);
        g.fillStyle = 'rgba(122,98,82,.85)'; g.fillText('即期', Math.min(W - 44, lastX + 40), yOf(S.rate - CASH_SPOT) + 14);

        // 換匯點
        S.buys.forEach((b) => {
          const x = xOf(b.t); if (x < 0) return;
          const y = yOf(b.r);
          g.fillStyle = b.forced ? '#C9B8A8' : '#FFC72C'; g.strokeStyle = b.forced ? '#A8988A' : '#E0A800'; g.lineWidth = 3;
          g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.stroke();
          g.fillStyle = '#8a5b00'; g.font = '900 13px sans-serif'; g.textAlign = 'center'; g.fillText('¥', x, y + 1);
        });

        g.restore();
        // 衝浪柴寶
        const bob = Math.sin(performance.now() / 160) * 2;
        g.fillStyle = '#FFC72C'; g.strokeStyle = '#E0A800'; g.lineWidth = 2;
        g.beginPath(); g.ellipse(lastX, lastY - 3 + bob, 30, 7, -0.12, 0, 7); g.fill(); g.stroke();
        if (surfer.complete && surfer.naturalWidth) {
          const ih = 70, iw = ih * (surfer.naturalWidth / surfer.naturalHeight);
          g.drawImage(surfer, lastX - iw / 2, lastY - ih - 6 + bob, iw, ih);
        }

        // 飄字
        S.floats.forEach((f) => {
          const x = Math.max(70, xOf(f.t) - 100), y = yOf(f.r) - 30 - f.life * 50;
          g.globalAlpha = Math.max(0, 1 - f.life / 1.1);
          g.font = '900 22px "Noto Sans TC",sans-serif'; g.textAlign = 'center';
          g.lineWidth = 5; g.strokeStyle = '#fff'; g.strokeText(f.txt, x, y);
          g.fillStyle = '#2F8F6B'; g.fillText(f.txt, x, y);
          g.globalAlpha = 1;
        });
      }

      /* ---------- 流程 ---------- */
      function start() {
        show(game); reset(); fit();
        // 先讓線有一點歷史，畫面不空
        S.hist = [];
        for (let i = 200; i >= 0; i--) { const t = -i * 0.05; S.rate = rateAt(t, 0.05); S.hist.push({ t, r: S.rate }); }
        S.t = 0;
        rateEl.textContent = r4(S.rate);
        hud(); draw();
        let n = 3; cdEl.textContent = n; beep(520, 0.12);
        const tick = () => {
          if (!alive) return;
          n--;
          if (n > 0) { cdEl.textContent = n; beep(520, 0.12); later(tick, 650); }
          else {
            cdEl.textContent = '衝！'; beep(880, 0.2);
            later(() => { cdEl.textContent = ''; }, 450);
            S.running = true; S.last = 0; raf = requestAnimationFrame(step);
          }
        };
        later(tick, 650);
      }

      let finished = false;
      function end() {
        if (finished || !alive) return;
        finished = true;
        S.running = false;
        cancelAnimationFrame(raf);
        const avg = S.spent / S.yen;
        const span = Math.max(1e-6, S.max - S.min);
        const p = clamp((S.max - avg) / span, 0, 1);    // 1 = 全部換在最低點
        const manual = S.buys.filter((b) => !b.forced);
        const spread = manual.length >= 2 ? manual[manual.length - 1].t - manual[0].t : 0;
        const enough = S.yen >= GOAL;
        let stars = 1;
        if (enough || p >= 0.5) stars = 2;
        if (enough && p >= 0.55 && S.forced === 0) stars = 3;
        if (S.forced >= SHOTS) stars = 0;
        const summary = (S.forced >= SHOTS ? `時間到才一次換，成本 ${r4(avg)}，` : `你分批平均 ${r4(avg)}，`) + `一次梭哈最差 ${r4(S.max)}、最好 ${r4(S.min)}。` +
          '換日圓看賣出價，現鈔比即期貴。低點猜不準，分批換最穩。';
        ctx.finish({
          stars,
          score: Math.round(S.yen),
          summary,
          concepts: {
            'fx-spread': manual.length > 0 && enough,
            'fx-cash-spot': manual.length > 0,
            'fx-timing': p >= 0.5,
            'fx-risk': S.forced === 0 && spread >= 8,
          },
        });
      }

      /* ---------- 輸入 ---------- */
      app.addEventListener('click', (e) => {
        const b = e.target.closest('[data-act]');
        if (!b) return;
        beep(660, 0.08, 'triangle', 0.05);
        if (b.dataset.act === 'rules') show(rules);
        else if (b.dataset.act === 'play') start();
      });
      btn.addEventListener('pointerdown', (e) => { e.preventDefault(); exchange(false); });
      listen('keydown', (e) => {
        if (!S || !S.running) return;
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) exchange(false); }
      });
      listen('keyup', (e) => { if (S && (e.key === ' ' || e.key === 'Enter') && game.classList.contains('on')) e.preventDefault(); });

      // 給自動測試用
      app.__fx = () => S;

      return {
        destroy() {
          alive = false;
          cancelAnimationFrame(raf);
          timers.forEach(clearTimeout);
          winOn.forEach(([ev, fn, opt]) => window.removeEventListener(ev, fn, opt));
          if (actx) { try { actx.close(); } catch (e) { /* noop */ } }
        },
      };
    },
  });
})();
