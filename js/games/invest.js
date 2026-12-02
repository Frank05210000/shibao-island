/* 柴寶島 — 投資森林：定期定額澆水 (invest.js)
 * 概念：dca, risk-profile, diversification, volatility
 * 玩法：股價曲線即時起伏，每月扣款日點一個籃子放進 3,000 元；大跌時可「續扣」或「恐慌停扣」；
 *   同一籃子超過 60% 遇到單一事件會翻倒。畫面同時畫出「平均成本」虛線，呈現微笑曲線。
 * 核心精神：投資有風險、不保證獲利；行情每局隨機，結尾可能漲也可能跌；星星只看紀律與分散，不看賺多少。
 */
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.gi{position:relative;height:100%;min-height:540px;overflow:hidden;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;color:#3B2A20;-webkit-user-select:none;user-select:none;
  background:radial-gradient(circle at 90% 8%,#D8F0E2 0 14%,transparent 15%),radial-gradient(circle at 5% 55%,#FFF0C4 0 9%,transparent 10%),radial-gradient(rgba(47,143,107,.10) 1.5px,transparent 1.6px) 0 0/22px 22px,#FFF6EA}
.gi *{box-sizing:border-box}
:where(.gi) button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.gi-scr{position:absolute;inset:0;display:none;flex-direction:column;padding:16px 18px 18px}
.gi-scr.on{display:flex}
.gi-tag{align-self:center;background:#2F8F6B;color:#fff;font-weight:700;font-size:15px;padding:4px 14px;border-radius:99px}
.gi-title{margin:14px 0 0;text-align:center;font-weight:900;line-height:1.08;font-size:46px}
.gi-title em{font-style:normal;color:#D9322B}
.gi-lede{text-align:center;font-weight:700;font-size:18px;color:#7A6252;line-height:1.5;margin:10px 0 0}
.gi-lede strong{color:#D9322B}
.gi-stage{position:relative;flex:1;min-height:120px}
.gi-stage img,.gi-stage .sb-emoji{position:absolute;left:50%;bottom:0;height:88%;max-height:220px;transform:translateX(-50%);filter:drop-shadow(0 8px 10px rgba(120,70,30,.2));animation:giBob 3s ease-in-out infinite;transform-origin:50% 100%}
.gi-stage .sb-emoji{font-size:120px;line-height:1;height:auto}
@keyframes giBob{0%,100%{transform:translateX(-50%) rotate(-2deg)}50%{transform:translateX(-50%) rotate(2deg) translateY(-5px)}}
.gi-big{display:flex;align-items:center;justify-content:center;width:100%;background:#D9322B;color:#fff!important;font-weight:900;font-size:23px;padding:16px;border-radius:99px;box-shadow:0 6px 0 #A8221C,0 12px 22px rgba(217,50,43,.25);transition:transform .1s,box-shadow .1s;flex:none}
.gi-big:active{transform:translateY(5px);box-shadow:0 1px 0 #A8221C}
.gi-chips{display:flex;justify-content:center;gap:8px;margin-top:12px}
.gi-chip{font-size:15px;font-weight:700;padding:3px 12px;border-radius:99px;background:#E4F5EC;color:#1F6B4F;border:1px solid #BFE5D1}
.gi-h2{text-align:center;font-size:32px;font-weight:900;margin:6px 0 14px}
.gi-cards{display:grid;gap:12px;flex:1;align-content:center}
.gi-card{display:flex;align-items:center;gap:14px;background:#FFFDF9;border-radius:20px;padding:14px 16px;box-shadow:0 5px 0 #FFE6CC;border:1px solid rgba(120,80,50,.14);font-weight:900;font-size:18px;line-height:1.4}
.gi-card i{font-style:normal;font-size:40px;flex:none;width:52px;text-align:center}
.gi-card em{font-style:normal;color:#2F8F6B}
.gi-card em.r{color:#D9322B}
/* play */
.gi-play{padding:12px 12px 14px}
.gi-hud{display:flex;justify-content:space-between;align-items:center;gap:6px}
.gi-pill{background:#fff;border-radius:99px;padding:5px 11px;font-weight:900;font-size:16px;box-shadow:0 3px 10px rgba(120,70,30,.12);white-space:nowrap}
.gi-pill.up{color:#2F8F6B}.gi-pill.down{color:#D9322B}
.gi-chart{position:relative;flex:1;min-height:170px;margin-top:10px;background:#fff;border-radius:18px;box-shadow:0 3px 10px rgba(120,70,30,.12);overflow:hidden}
.gi-chart canvas{position:absolute;inset:0;width:100%;height:100%}
.gi-chart.crash{box-shadow:0 0 0 3px rgba(217,50,43,.45),0 3px 10px rgba(120,70,30,.12)}
.gi-ask{flex:none;margin-top:10px;display:flex;align-items:center;gap:10px;background:#fff;border-radius:16px;padding:8px 12px;box-shadow:0 3px 10px rgba(120,70,30,.12);font-weight:900;font-size:17px}
.gi-ask .drop{font-size:26px;animation:giDrop .9s ease-in-out infinite}
@keyframes giDrop{50%{transform:translateY(4px)}}
.gi-ask .msg{flex:1;line-height:1.3}
.gi-ask .msg small{display:block;font-size:15px;color:#7A6252;font-weight:700}
.gi-ask .bar{width:64px;height:8px;border-radius:99px;background:#F1E6D8;overflow:hidden;flex:none}
.gi-ask .bar i{display:block;height:100%;width:100%;background:#2F8F6B;transform-origin:left}
.gi-ask.done{opacity:.6}.gi-ask.done .drop{animation:none}
.gi-baskets{flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-top:10px}
.gi-bk{position:relative;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px 10px;border-radius:18px;background:#FFFDF9!important;border:2px solid #E7D8C6!important;box-shadow:0 5px 0 #E7D8C6;transition:transform .35s cubic-bezier(.3,1.6,.5,1),border-color .2s;overflow:hidden}
.gi-bk:active{box-shadow:0 1px 0 #E7D8C6;translate:0 4px}
.gi-bk .e{font-size:30px;line-height:1.1;position:relative;z-index:1}
.gi-bk .n{font-weight:900;font-size:16px;position:relative;z-index:1}
.gi-bk .p{font-weight:900;font-size:15px;color:#7A6252;position:relative;z-index:1}
.gi-bk .f{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(0deg,#BFE5D1,#E4F5EC);transition:height .3s}
.gi-bk.heavy{border-color:#F4A9A3!important;box-shadow:0 5px 0 #F4A9A3}
.gi-bk.heavy .f{background:linear-gradient(0deg,#F7C3BE,#FDE3E1)}
.gi-bk.heavy .p{color:#D9322B}
.gi-bk.sel{border-color:#2F8F6B!important}
.gi-bk.flip{animation:giFlip .9s ease-in-out}
@keyframes giFlip{30%{transform:rotate(-70deg) translateY(8px)}60%{transform:rotate(-70deg) translateY(8px)}}
.gi-panic{flex:none;margin-top:10px;width:100%;padding:11px;border-radius:99px;background:#fff!important;color:#D9322B!important;font-weight:900!important;font-size:18px!important;border:3px solid #D9322B!important;display:none;animation:giWobble .6s ease-in-out infinite}
.gi-panic.on{display:block}
@keyframes giWobble{25%{transform:rotate(-1.5deg)}75%{transform:rotate(1.5deg)}}
.gi-float{position:absolute;left:50%;top:10px;transform:translateX(-50%);font-weight:900;font-size:20px;z-index:4;pointer-events:none;text-shadow:0 2px 0 #fff,0 -2px 0 #fff,2px 0 0 #fff,-2px 0 0 #fff;animation:giFloat .9s ease-out forwards;white-space:nowrap}
@keyframes giFloat{to{transform:translate(-50%,-30px);opacity:0}}
.gi-news{position:absolute;left:50%;top:10px;transform:translateX(-50%);background:#D9322B;color:#fff;font-weight:900;font-size:16px;padding:5px 14px;border-radius:99px;white-space:nowrap;z-index:3;animation:giNews 1.6s ease-out forwards;pointer-events:none}
@keyframes giNews{0%{opacity:0;transform:translate(-50%,-8px)}12%{opacity:1;transform:translate(-50%,0)}80%{opacity:1}100%{opacity:0}}
.gi-tip{position:absolute;left:12px;right:12px;top:52px;display:flex;gap:8px;align-items:flex-end;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s;z-index:5}
.gi-tip.on{opacity:1;transform:none}
.gi-tip img,.gi-tip .sb-emoji{width:54px;flex:none;font-size:40px}
.gi-tip p{margin:0;background:#fff;border-radius:16px 16px 16px 4px;padding:10px 12px;font-weight:900;font-size:16px;line-height:1.45;box-shadow:0 5px 16px rgba(120,70,30,.22)}
.gi-tip p em{font-style:normal;color:#D9322B}
.gi-cd{position:absolute;inset:0;display:grid;place-items:center;font-size:96px;font-weight:900;color:#D9322B;text-shadow:0 6px 0 #fff;pointer-events:none;z-index:6;text-align:center;line-height:1.2}
.gi-cd:empty{display:none}
@media (prefers-reduced-motion:reduce){.gi *{animation:none!important;transition:none!important}}
`;

  const MONTHS = 24;
  const PAY = 3000;
  const HEAVY = 0.6;
  const BASKETS = [
    { id: 'tech', e: '🚀', n: '科技股' },
    { id: 'world', e: '🌍', n: '全球股' },
    { id: 'bond', e: '🛡️', n: '債券' },
  ];
  const TIPS = {
    buy: '每月固定扣 <em>3,000 元</em>，不用猜高低點。',
    crash: '股市短期跌 <em>20%</em> 以上也發生過，先別慌。',
    crashBuy: '低點同樣 <em>3,000 元</em>，能買到更多單位！',
    stop: '低點停扣，<em>3,000 元</em>就沒買到便宜單位。',
    heavy: '同一籃超過 <em>60%</em> 會搖晃，記得分散！',
    flip: '單押一籃遇重挫，一次少 <em>30%</em> 最痛！',
    bond: '債券波動通常較小，股債搭配如 <em>7:3</em> 較穩。',
  };

  const smooth = (x) => x * x * (3 - 2 * x);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;

  /* 每局隨機行情：先小漲、再大跌、之後回升；回升到哪裡不一定（可能還在起點下方） */
  function makeMarket(diff) {
    const bottomAt = 7 + Math.floor(Math.random() * 5);
    const low = [0, 74, 68, 62][diff] + Math.random() * 6;
    const end = 90 + Math.random() * 28;
    const M = [];
    for (let k = 0; k <= MONTHS; k++) {
      let v = k <= bottomAt
        ? 100 + (low - 100) * smooth(k / bottomAt)
        : low + (end - low) * smooth((k - bottomAt) / (MONTHS - bottomAt));
      v += 6 * Math.exp(-((k - 2) * (k - 2)) / 3);
      if (k > 0) v += gauss() * 2.6;
      M.push(k === 0 ? 100 : v);
    }
    const P = {
      tech: M.map((m, k) => (k ? 100 + 1.45 * (m - 100) + gauss() * 3.5 : 100)),
      world: M.slice(),
      bond: M.map((m, k) => (k ? 100 + 0.15 * (m - 100) + 0.25 * k + gauss() * 0.7 : 100)),
    };
    /* 單一籃子重挫事件（只打股票籃）：當月 -30%，之後慢慢回到 -10% */
    const shocks = [];
    const nShock = diff >= 2 ? 2 : 1;
    const used = new Set();
    while (shocks.length < nShock) {
      const at = 6 + Math.floor(Math.random() * 15);
      if (used.has(at) || used.has(at - 1) || used.has(at + 1)) continue;
      used.add(at);
      shocks.push({ at, b: Math.random() < 0.6 ? 'tech' : 'world' });
    }
    shocks.forEach((s) => {
      for (let k = s.at; k <= MONTHS; k++) P[s.b][k] *= 0.7 + 0.2 * (k - s.at) / (MONTHS - s.at);
    });
    return { M, P, shocks };
  }

  SB.registerGame({
    id: 'invest',
    island: 'invest',
    title: '定期定額澆水',
    subtitle: '每月澆一次水，大跌你敢續扣嗎？',
    minutes: 1,
    mount(root, ctx) {
      SB.css('game-invest-v2', CSS);
      const h = SB.h;
      const diff = Math.max(1, Math.min(3, ctx.difficulty || 1));
      const MONTH_S = [0, 1.95, 1.75, 1.55][diff];
      const mk = makeMarket(diff);

      let raf = 0, alive = true;
      const timers = new Set();
      const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); return t; };

      let actx = null;
      function beep(f, t = 0.12, type = 'sine', vol = 0.07) {
        try {
          actx = actx || new (window.AudioContext || window.webkitAudioContext)();
          const o = actx.createOscillator(), g = actx.createGain();
          o.type = type; o.frequency.value = f; g.gain.value = vol;
          o.connect(g); g.connect(actx.destination);
          g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t);
          o.start(); o.stop(actx.currentTime + t);
        } catch (e) { /* 靜音也能玩 */ }
      }

      const wrap = h('div', { class: 'gi' });
      root.append(wrap);

      /* ---------- 1 開場 ---------- */
      const intro = h('section', { class: 'gi-scr on' },
        h('span', { class: 'gi-tag' }, '投資森林・定期定額'),
        h('h1', { class: 'gi-title' }, '定期定額', h('em', null, '澆水')),
        h('p', { class: 'gi-lede', html: '每月扣款日幫小樹澆水，<br>大跌的時候，你還<strong>敢續扣</strong>嗎？' }),
        h('div', { class: 'gi-stage' }, SB.img('shiba-wave', '柴寶揮手', '', '🐕')),
        h('button', { class: 'gi-big', onclick: () => { beep(660); show(rules); } }, '開始澆水 ▶'),
        h('div', { class: 'gi-chips' }, h('span', { class: 'gi-chip' }, '⏱ 約 ' + Math.round(MONTHS * MONTH_S) + ' 秒'), h('span', { class: 'gi-chip' }, '👆 點籃子')));

      /* ---------- 2 規則卡 ---------- */
      const rules = h('section', { class: 'gi-scr' },
        h('h2', { class: 'gi-h2' }, '怎麼玩？'),
        h('div', { class: 'gi-cards' },
          h('div', { class: 'gi-card', html: '<i>💧</i><span>每月扣款日，點籃子放進 <em>3,000 元</em></span>' }),
          h('div', { class: 'gi-card', html: '<i>📉</i><span>大跌時要<em>續扣</em>還是<em class="r">恐慌停扣</em>？</span>' }),
          h('div', { class: 'gi-card', html: '<i>🧺</i><span>同一籃太滿會<em class="r">翻倒</em>，記得分散</span>' })),
        h('button', { class: 'gi-big', style: 'margin-top:16px', onclick: () => { beep(660); startPlay(); } }, '我準備好了 ▶'));

      /* ---------- 3 遊戲 ---------- */
      const elHearts = h('span', { class: 'gi-pill' });
      const elMonth = h('span', { class: 'gi-pill' });
      const elRet = h('span', { class: 'gi-pill' });
      const cv = h('canvas', { 'aria-label': '股價曲線' });
      const chart = h('div', { class: 'gi-chart' }, cv);
      const askBar = h('i');
      const askMsg = h('div', { class: 'msg' });
      const ask = h('div', { class: 'gi-ask' }, h('span', { class: 'drop' }, '💧'), askMsg, h('div', { class: 'bar' }, askBar));
      const bkEls = {};
      const baskets = h('div', { class: 'gi-baskets' }, BASKETS.map((b) => {
        const el = h('button', { class: 'gi-bk', 'aria-label': '投入' + b.n, onclick: () => choose(b.id) },
          h('div', { class: 'f' }), h('div', { class: 'e' }, b.e), h('div', { class: 'n' }, b.n), h('div', { class: 'p' }, '0%'));
        bkEls[b.id] = el;
        return el;
      }));
      const panic = h('button', { class: 'gi-panic', onclick: () => stopPay() }, '😱 恐慌停扣（這個月不買）');
      const elTipP = h('p');
      const elTip = h('div', { class: 'gi-tip' }, SB.img('shiba-think', '', '', '🐕'), elTipP);
      const elCd = h('div', { class: 'gi-cd' });
      const play = h('section', { class: 'gi-scr gi-play' },
        h('div', { class: 'gi-hud' }, elHearts, elMonth, elRet),
        chart, ask, baskets, panic, elTip, elCd);

      wrap.append(intro, rules, play);
      function show(s) { [intro, rules, play].forEach((x) => x.classList.toggle('on', x === s)); }

      /* ---------- 狀態 ---------- */
      const S = {
        running: false, hearts: 3, month: 0, mt: 0, last: 0, decided: false, lastPick: 'world',
        units: { tech: 0, world: 0, bond: 0 }, invested: 0, buys: [], skips: [],
        crashMonths: 0, crashBuys: 0, stops: 0, flips: 0, used: {}, seen: {}, tipT: 0, peak: 100,
      };

      const price = (b, k) => mk.P[b][Math.min(MONTHS, k)];
      function holdings(k) {
        const v = {}; let tot = 0;
        BASKETS.forEach((b) => { v[b.id] = S.units[b.id] * price(b.id, k); tot += v[b.id]; });
        return { v, tot };
      }
      const isCrash = (k) => mk.M[k] <= 0.88 * S.peak;

      function hud() {
        elHearts.textContent = '🧺'.repeat(Math.max(0, S.hearts)) + '▫️'.repeat(3 - Math.max(0, S.hearts));
        elMonth.textContent = '📅 ' + Math.min(MONTHS, S.month + 1) + ' / ' + MONTHS + ' 月';
        const { v, tot } = holdings(S.month);
        const r = S.invested ? (tot / S.invested - 1) * 100 : 0;
        elRet.textContent = '帳面 ' + (r >= 0 ? '+' : '') + r.toFixed(1) + '%';
        elRet.className = 'gi-pill ' + (r > 0.05 ? 'up' : r < -0.05 ? 'down' : '');
        BASKETS.forEach((b) => {
          const share = tot ? v[b.id] / tot : 0;
          const el = bkEls[b.id];
          el.querySelector('.p').textContent = Math.round(share * 100) + '%';
          el.querySelector('.f').style.height = Math.round(share * 100) + '%';
          el.classList.toggle('heavy', share > HEAVY && S.buys.length >= 3);
          el.style.transform = share > 0.45 && S.buys.length >= 3 ? 'rotate(' + (-(share - 0.45) * 30).toFixed(1) + 'deg)' : '';
        });
      }
      function tip(key) {
        if (S.seen[key]) return;
        S.seen[key] = true;
        elTipP.innerHTML = TIPS[key];
        elTip.classList.add('on');
        S.tipT = 1.7;
      }
      function floatOn(el, txt, color) {
        const f = h('div', { class: 'gi-float', style: { color } }, txt);
        el.append(f);
        later(() => f.remove(), 920);
      }
      function setAsk() {
        const crash = isCrash(S.month);
        chart.classList.toggle('crash', crash);
        panic.classList.toggle('on', crash && !S.decided);
        ask.classList.toggle('done', S.decided);
        askMsg.innerHTML = S.decided
          ? '本月已處理<small>等下一個扣款日…</small>'
          : '扣款日！3,000 元放哪？<small>' + (crash ? '大跌中…要續扣嗎？' : '不選就照上次的籃子') + '</small>';
      }

      function choose(id) {
        if (!S.running || S.decided) return;
        buy(id, true);
      }
      function buy(id, manual) {
        const k = S.month;
        S.decided = true;
        S.units[id] += PAY / price(id, k);
        S.invested += PAY;
        S.buys.push(k);
        S.used[id] = true;
        S.lastPick = id;
        const crash = isCrash(k);
        if (crash) S.crashBuys++;
        BASKETS.forEach((b) => bkEls[b.id].classList.toggle('sel', b.id === id));
        floatOn(bkEls[id], '+3,000', '#2F8F6B');
        beep(manual ? 700 : 560, 0.1, 'triangle');
        if (crash) tip('crashBuy');
        else if (id === 'bond') tip('bond');
        else tip('buy');
        const { v, tot } = holdings(k);
        if (S.buys.length >= 3 && v[id] / tot > HEAVY) tip('heavy');
        setAsk(); hud();
      }
      function stopPay() {
        if (!S.running || S.decided) return;
        S.decided = true;
        S.stops++;
        S.skips.push(S.month);
        BASKETS.forEach((b) => bkEls[b.id].classList.remove('sel'));
        floatOn(chart, '停扣了…', '#7A6252');
        beep(260, 0.18, 'square', 0.05);
        tip('stop');
        setAsk(); hud();
      }

      function enterMonth(k) {
        S.month = k;
        S.peak = Math.max(S.peak, mk.M[k]);
        S.decided = false;
        if (isCrash(k)) { S.crashMonths++; tip('crash'); }
        /* 單一籃子重挫 */
        mk.shocks.filter((s) => s.at === k).forEach((s) => {
          const b = BASKETS.find((x) => x.id === s.b);
          const news = h('div', { class: 'gi-news' }, '⚡ ' + b.n + '重挫 −30%！');
          chart.append(news); later(() => news.remove(), 1650);
          /* 重挫前的比重：超過 60% 就翻倒 */
          const before = {}; let tot = 0;
          BASKETS.forEach((x) => { before[x.id] = S.units[x.id] * price(x.id, k - 1); tot += before[x.id]; });
          const el = bkEls[s.b];
          if (tot > 0 && before[s.b] / tot > HEAVY) {
            S.hearts--; S.flips++;
            el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip');
            floatOn(el, '翻倒！', '#D9322B');
            beep(150, 0.35, 'sawtooth', 0.07);
            if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) { /* ignore */ }
            tip('flip');
          } else {
            floatOn(el, '−30%', '#D9322B');
            beep(300, 0.15, 'square', 0.04);
          }
        });
        setAsk(); hud();
      }

      /* ---------- 畫布 ---------- */
      const g = cv.getContext('2d');
      let W = 0, H = 0;
      function resize() {
        const r = cv.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = r.width; H = r.height;
        cv.width = Math.max(1, W * dpr); cv.height = Math.max(1, H * dpr);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      window.addEventListener('resize', resize);
      const lo = Math.min(...mk.M) - 8, hi = Math.max(...mk.M) + 8;
      const PADL = 12, PADR = 46, PADT = 40, PADB = 14;
      const X = (k) => PADL + (W - PADL - PADR) * (k / MONTHS);
      const Y = (v) => PADT + (H - PADT - PADB) * (1 - (v - lo) / (hi - lo));
      /* 月與月之間用平滑內插 + 小抖動，讓曲線「即時」起伏 */
      function mAt(t) {
        const k = Math.floor(t), f = t - k;
        if (k >= MONTHS) return mk.M[MONTHS];
        const a = mk.M[k], b = mk.M[k + 1];
        return a + (b - a) * smooth(f) + Math.sin(f * Math.PI) * Math.sin(t * 7.3) * 1.4;
      }
      function draw(t) {
        if (!W) return;
        g.clearRect(0, 0, W, H);
        /* 起點基準線 */
        g.setLineDash([4, 5]); g.strokeStyle = 'rgba(122,98,82,.35)'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(PADL, Y(100)); g.lineTo(W - PADR, Y(100)); g.stroke();
        g.setLineDash([]);
        g.font = '700 15px "Noto Sans TC",sans-serif'; g.fillStyle = '#7A6252'; g.textBaseline = 'middle'; g.textAlign = 'left';
        g.fillText('起點', W - PADR + 6, Y(100));
        /* 曲線 */
        const pts = [];
        for (let s = 0; s <= t + 1e-6; s += 0.1) pts.push([X(s), Y(mAt(s))]);
        pts.push([X(t), Y(mAt(t))]);
        const grad = g.createLinearGradient(0, PADT, 0, H);
        grad.addColorStop(0, 'rgba(47,143,107,.25)'); grad.addColorStop(1, 'rgba(47,143,107,0)');
        g.beginPath(); g.moveTo(pts[0][0], H);
        pts.forEach((p) => g.lineTo(p[0], p[1]));
        g.lineTo(pts[pts.length - 1][0], H); g.closePath(); g.fillStyle = grad; g.fill();
        g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
        g.strokeStyle = '#2F8F6B'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke();
        /* 扣款點 */
        S.buys.forEach((k) => {
          g.beginPath(); g.arc(X(k), Y(mk.M[k]), 5, 0, 7);
          g.fillStyle = '#FFC72C'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
        });
        S.skips.forEach((k) => {
          const x = X(k), y = Y(mk.M[k]);
          g.strokeStyle = '#D9322B'; g.lineWidth = 2.5;
          g.beginPath(); g.moveTo(x - 5, y - 5); g.lineTo(x + 5, y + 5); g.moveTo(x + 5, y - 5); g.lineTo(x - 5, y + 5); g.stroke();
        });
        /* 平均成本（以大盤計）＝ 投入總額 ÷ 累積單位數 */
        if (S.buys.length) {
          const avg = S.buys.length / S.buys.reduce((a, k) => a + 1 / mk.M[k], 0);
          g.setLineDash([8, 6]); g.strokeStyle = '#E0A400'; g.lineWidth = 2.5;
          g.beginPath(); g.moveTo(PADL, Y(avg)); g.lineTo(W - PADR, Y(avg)); g.stroke(); g.setLineDash([]);
          g.font = '900 15px "Noto Sans TC",sans-serif'; g.textAlign = 'left';
          const label = '平均成本';
          const lw = g.measureText(label).width + 12;
          g.fillStyle = '#FFC72C'; g.beginPath();
          if (g.roundRect) g.roundRect(PADL + 4, Y(avg) - 12, lw, 22, 11); else g.rect(PADL + 4, Y(avg) - 12, lw, 22);
          g.fill(); g.fillStyle = '#3B2A20'; g.fillText(label, PADL + 10, Y(avg));
        }
        /* 目前點 */
        const cx = X(t), cy = Y(mAt(t)), pulse = 7 + Math.sin(performance.now() / 160) * 2;
        g.beginPath(); g.arc(cx, cy, pulse, 0, 7); g.fillStyle = 'rgba(217,50,43,.2)'; g.fill();
        g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fillStyle = '#D9322B'; g.fill();
        g.textAlign = 'left'; g.font = '900 15px "Noto Sans TC",sans-serif'; g.fillStyle = '#3B2A20';
        g.fillText(Math.round(mAt(t)), Math.min(cx + 9, W - PADR + 6), cy);
        g.textAlign = 'left'; g.fillStyle = '#7A6252'; g.font = '700 15px "Noto Sans TC",sans-serif';
        g.fillText('📈 大盤即時走勢', PADL + 2, 18);
      }

      function loop(ts) {
        if (!alive || !S.running) return;
        const dt = Math.min(0.05, (ts - (S.last || ts)) / 1000); S.last = ts;
        S.mt += dt;
        const WINDOW = MONTH_S * 0.85;
        if (!S.decided) {
          askBar.style.transform = 'scaleX(' + Math.max(0, 1 - S.mt / WINDOW) + ')';
          if (S.mt >= WINDOW) buy(S.lastPick, false); /* 沒選就自動扣款（定期定額本來就會自動扣） */
        } else askBar.style.transform = 'scaleX(0)';
        if (S.mt >= MONTH_S) {
          S.mt -= MONTH_S;
          if (S.month + 1 >= MONTHS) { draw(MONTHS); return end(); }
          enterMonth(S.month + 1);
          if (S.hearts <= 0) { draw(S.month); return end(); }
        }
        if (S.tipT > 0) { S.tipT -= dt; if (S.tipT <= 0) elTip.classList.remove('on'); }
        draw(Math.min(MONTHS, S.month + S.mt / MONTH_S));
        raf = requestAnimationFrame(loop);
      }

      function startPlay() {
        show(play);
        resize();
        S.month = 0; setAsk(); hud(); draw(0);
        let n = 3;
        elCd.textContent = n; beep(520);
        const step = () => {
          n--;
          if (n > 0) { elCd.textContent = n; beep(520); later(step, 650); }
          else {
            elCd.textContent = '扣款開始！'; elCd.style.fontSize = '44px'; beep(880, 0.2);
            later(() => { elCd.textContent = ''; elCd.style.fontSize = ''; }, 500);
            S.running = true; S.last = 0; S.mt = 0; raf = requestAnimationFrame(loop);
          }
        };
        later(step, 650);
      }

      function end() {
        S.running = false;
        cancelAnimationFrame(raf);
        elTip.classList.remove('on');
        panic.classList.remove('on');
        const k = S.hearts > 0 ? MONTHS : S.month;
        const { v, tot } = holdings(k);
        const ret = S.invested ? (tot / S.invested - 1) * 100 : 0;
        const maxShare = tot ? Math.max(...BASKETS.map((b) => v[b.id] / tot)) : 1;
        elRet.textContent = '帳面 ' + (ret >= 0 ? '+' : '') + ret.toFixed(1) + '%';
        elCd.innerHTML = (S.hearts <= 0 ? '籃子翻光了！' : '兩年到！') + '<br><span style="font-size:18px;color:#7A6252">投資有風險，結果每局都不同</span>';
        elCd.style.fontSize = '44px';
        beep(S.hearts > 0 ? 990 : 200, 0.3, 'triangle');

        const disciplined = S.crashMonths === 0 || S.crashBuys / S.crashMonths >= 0.75;
        const diversified = S.flips === 0 && maxShare <= HEAVY;
        let stars = 0;
        if (S.buys.length >= 12) stars++;
        if (disciplined && S.buys.length >= 12) stars++;
        if (diversified && S.hearts > 0) stars++;
        const score = Math.max(0, S.buys.length * 50 + S.crashBuys * 50 + (diversified ? 300 : 0) - S.flips * 200);

        const s1 = S.stops > 0 && !disciplined
          ? '大跌停扣，會錯過低價單位，平均成本拉不低。'
          : '大跌續扣，同樣金額買到更多單位、拉低成本。';
        const s2 = diversified ? '資金分散到不同籃子，不怕單一翻倒。' : '同一籃太滿，遇到重挫最傷，要分散。';
        const s3 = '投資有風險，不保證獲利。';
        const concepts = {
          dca: S.buys.length >= 18,
          'risk-profile': S.flips === 0 && S.stops <= 1,
          diversification: diversified,
          volatility: disciplined,
        };
        later(() => ctx.finish({ stars, score, summary: s1 + s2 + s3, concepts }), 1600);
      }

      return {
        destroy() {
          alive = false; S.running = false;
          cancelAnimationFrame(raf);
          timers.forEach((t) => clearTimeout(t)); timers.clear();
          window.removeEventListener('resize', resize);
          try { actx && actx.close(); } catch (e) { /* ignore */ }
        },
      };
    },
  });
})();
