/* 柴寶島 — 信用卡山：帳單打地鼠 (credit.js)
 * 概念：revolving-interest, minimum-payment, credit-score, installment
 * 玩法：帳單一張張冒出，期限內點「全額繳清」；只繳最低或漏掉 → 循環利息雪球變大；分期誘惑別點。
 * 金融事實（台灣）：循環信用利率上限 15%（每月約 1.25%）；只繳最低應繳，其餘金額計循環利息；
 *   遲繳紀錄會在聯徵中心揭露 1 年；聯徵信用評分 200–800 分。
 */
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.gc{position:relative;height:100%;min-height:520px;overflow:hidden;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;color:#3B2A20;-webkit-user-select:none;user-select:none;
  background:radial-gradient(circle at 88% 8%,#FFD9B8 0 14%,transparent 15%),radial-gradient(circle at 6% 52%,#FFE4E1 0 9%,transparent 10%),radial-gradient(rgba(200,120,70,.10) 1.5px,transparent 1.6px) 0 0/22px 22px,#FFF6EA}
.gc *{box-sizing:border-box}
:where(.gc) button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.gc-scr{position:absolute;inset:0;display:none;flex-direction:column;padding:16px 18px 18px}
.gc-scr.on{display:flex}
.gc-tag{align-self:center;background:#D9322B;color:#fff;font-weight:700;font-size:15px;padding:4px 14px;border-radius:99px}
.gc-title{margin:14px 0 0;text-align:center;font-weight:900;line-height:1.08;font-size:46px}
.gc-title em{font-style:normal;color:#D9322B}
.gc-lede{text-align:center;font-weight:700;font-size:18px;color:#7A6252;line-height:1.5;margin:10px 0 0}
.gc-lede strong{color:#2F8F6B}
.gc-stage{position:relative;flex:1;min-height:120px}
.gc-stage img,.gc-stage .sb-emoji{position:absolute;left:50%;bottom:0;height:88%;max-height:220px;transform:translateX(-50%);filter:drop-shadow(0 8px 10px rgba(120,70,30,.2));animation:gcBob 3s ease-in-out infinite;transform-origin:50% 100%}
.gc-stage .sb-emoji{font-size:120px;line-height:1;height:auto}
@keyframes gcBob{0%,100%{transform:translateX(-50%) rotate(-2deg)}50%{transform:translateX(-50%) rotate(2deg) translateY(-5px)}}
.gc-big{display:flex;align-items:center;justify-content:center;width:100%;background:#D9322B;color:#fff!important;font-weight:900;font-size:23px;padding:16px;border-radius:99px;box-shadow:0 6px 0 #A8221C,0 12px 22px rgba(217,50,43,.25);transition:transform .1s,box-shadow .1s;flex:none}
.gc-big:active{transform:translateY(5px);box-shadow:0 1px 0 #A8221C}
.gc-chips{display:flex;justify-content:center;gap:8px;margin-top:12px}
.gc-chip{font-size:15px;font-weight:700;padding:3px 12px;border-radius:99px;background:#FFF1E3;color:#B5531F;border:1px solid #FFD9B8}
.gc-h2{text-align:center;font-size:32px;font-weight:900;margin:6px 0 14px}
.gc-cards{display:grid;gap:12px;flex:1;align-content:center}
.gc-card{display:flex;align-items:center;gap:14px;background:#FFFDF9;border-radius:20px;padding:14px 16px;box-shadow:0 5px 0 #FFE6CC;border:1px solid rgba(120,80,50,.14);font-weight:900;font-size:18px;line-height:1.4}
.gc-card i{font-style:normal;font-size:40px;flex:none;width:52px;text-align:center}
.gc-card em{font-style:normal;color:#2F8F6B}
.gc-card em.r{color:#D9322B}
/* play */
.gc-play{padding:12px 12px 14px}
.gc-hud{display:flex;justify-content:space-between;align-items:center;gap:8px}
.gc-pill{background:#fff;border-radius:99px;padding:5px 12px;font-weight:900;font-size:17px;box-shadow:0 3px 10px rgba(120,70,30,.12);white-space:nowrap}
.gc-pill.hurry{background:#D9322B;color:#fff}
.gc-score{margin-top:10px;background:#fff;border-radius:16px;padding:8px 12px 10px;box-shadow:0 3px 10px rgba(120,70,30,.12)}
.gc-score .l{display:flex;justify-content:space-between;align-items:baseline;font-weight:700;font-size:15px;color:#7A6252}
.gc-score .l b{font-size:22px;font-weight:900;color:#2F8F6B;transition:color .2s}
.gc-score .l b.down{color:#D9322B}
.gc-track{height:10px;border-radius:99px;background:#F1E6D8;margin-top:5px;overflow:hidden}
.gc-track i{display:block;height:100%;width:50%;background:linear-gradient(90deg,#FFC72C,#3CB07F 60%,#2F8F6B);border-radius:99px;transition:width .3s}
.gc-pill.hot{color:#D9322B}
.gc-grid{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr);gap:10px;margin-top:12px;min-height:0}
.gc-slot{position:relative;border-radius:18px;background:rgba(255,230,204,.55);border:2px dashed rgba(181,83,31,.18);overflow:hidden;min-height:88px}
.gc-slot::after{content:"📭";position:absolute;inset:0;display:grid;place-items:center;font-size:26px;opacity:.25;pointer-events:none}
.gc-bill{position:absolute;inset:4px;border-radius:14px;background:#fff;box-shadow:0 4px 0 #F1D2B6;display:flex;flex-direction:column;padding:7px 8px 8px;gap:5px;z-index:1;animation:gcPop .18s ease-out}
@keyframes gcPop{from{transform:translateY(60%) scale(.8);opacity:0}to{transform:none;opacity:1}}
.gc-bill .top{display:flex;justify-content:space-between;align-items:center;font-weight:900;font-size:15px}
.gc-bill .amt{font-size:17px;color:#3B2A20}
.gc-bill .bar{height:6px;border-radius:99px;background:#F1E6D8;overflow:hidden}
.gc-bill .bar i{display:block;height:100%;width:100%;background:#2F8F6B;border-radius:99px;transform-origin:left}
.gc-bill.late .bar i{background:#D9322B}
.gc-bill .btns{flex:1;display:flex;gap:5px;min-height:0}
.gc-full{flex:1;border-radius:12px!important;background:#2F8F6B!important;color:#fff!important;font-weight:900!important;font-size:17px!important;box-shadow:0 4px 0 #1F6B4F;line-height:1.15}
.gc-full:active{transform:translateY(3px);box-shadow:0 1px 0 #1F6B4F}
.gc-min{flex:none;width:44px;border-radius:12px!important;background:#EDE3D8!important;color:#7A6252!important;font-weight:700!important;font-size:15px!important;line-height:1.15}
.gc-bill.trap{background:linear-gradient(160deg,#FFF3C4,#FFE08A);box-shadow:0 4px 0 #E8B93A}
.gc-trap{flex:1;border-radius:12px!important;background:#fff!important;color:#B5531F!important;font-weight:900!important;font-size:16px!important;border:2px solid #F3C34B!important;line-height:1.2}
.gc-bill.out{animation:gcOut .25s ease-in forwards}
@keyframes gcOut{to{transform:translateY(-30%) scale(.7);opacity:0}}
.gc-float{position:absolute;left:50%;top:40%;transform:translateX(-50%);font-weight:900;font-size:22px;z-index:4;pointer-events:none;text-shadow:0 2px 0 #fff,0 -2px 0 #fff,2px 0 0 #fff,-2px 0 0 #fff;animation:gcFloat .8s ease-out forwards;white-space:nowrap}
@keyframes gcFloat{to{transform:translate(-50%,-44px);opacity:0}}
.gc-snow{flex:none;height:86px;margin-top:10px;position:relative;display:flex;align-items:flex-end;gap:10px;background:#fff;border-radius:18px;padding:8px 12px;box-shadow:0 3px 10px rgba(120,70,30,.12)}
.gc-ball{flex:none;width:70px;height:70px;display:grid;place-items:end center}
.gc-ball i{display:block;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#DCE9F5 55%,#A9C3DC);box-shadow:inset -3px -4px 0 rgba(90,120,160,.25),0 3px 6px rgba(60,80,110,.2);transition:width .35s,height .35s}
.gc-snow .t{flex:1;align-self:center;font-weight:700;font-size:15px;color:#7A6252;line-height:1.4}
.gc-snow .t b{display:block;font-size:22px;font-weight:900;color:#3B2A20}
.gc-snow .t b.hot{color:#D9322B}
.gc-snow.shake{animation:gcShake .35s}
@keyframes gcShake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.gc-tip{position:absolute;left:12px;right:12px;bottom:106px;display:flex;gap:8px;align-items:flex-end;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s;z-index:5}
.gc-tip.on{opacity:1;transform:none}
.gc-tip img,.gc-tip .sb-emoji{width:54px;flex:none;font-size:40px}
.gc-tip p{margin:0;background:#fff;border-radius:16px 16px 16px 4px;padding:10px 12px;font-weight:900;font-size:16px;line-height:1.45;box-shadow:0 5px 16px rgba(120,70,30,.22)}
.gc-tip p em{font-style:normal;color:#D9322B}
.gc-cd{position:absolute;inset:0;display:grid;place-items:center;font-size:96px;font-weight:900;color:#D9322B;text-shadow:0 6px 0 #fff;pointer-events:none;z-index:6}
.gc-cd:empty{display:none}
.gc-hurt{animation:gcHurt .4s}
@keyframes gcHurt{30%{background-color:rgba(217,50,43,.12)}}
@media (prefers-reduced-motion:reduce){.gc *{animation:none!important;transition:none!important}}
`;

  const DURATION = 45;
  const TIPS = {
    full: '全額繳清，循環利息 <em>0 元</em>，信用穩穩加分！',
    min: '只繳最低，其餘會計循環利息，年利率最高 <em>15%</em>！',
    miss: '遲繳紀錄會在聯徵留 <em>1 年</em>，借錢會變難！',
    snow: '循環利息每月約 <em>1.25%</em>，欠越久雪球越大！',
    trap: '分期常有手續費，<em>12 期</em>加起來可能更貴！',
    dodge: '先算分期<em>總費用</em>，不只看每月 1 千多元。',
    streak: '連續準時繳 <em>5 次</em>，信用分數往上爬！',
  };

  SB.registerGame({
    id: 'credit',
    island: 'credit',
    title: '帳單打地鼠',
    subtitle: '月底帳單狂冒出，快全額繳清！',
    minutes: 1,
    mount(root, ctx) {
      SB.css('game-credit-v2', CSS);
      const h = SB.h;
      const diff = Math.max(1, Math.min(3, ctx.difficulty || 1));
      const LIFE = [0, 2.9, 2.45, 2.05][diff];
      const GAP = [0, 0.95, 0.8, 0.68][diff];

      let raf = 0, alive = true;
      const timers = new Set();
      const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); return t; };

      /* 音效：第一次點擊後才建立 AudioContext */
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

      const wrap = h('div', { class: 'gc' });
      root.append(wrap);

      /* ---------- 1 開場 ---------- */
      const intro = h('section', { class: 'gc-scr on' },
        h('span', { class: 'gc-tag' }, '信用卡山・月底結帳日'),
        h('h1', { class: 'gc-title' }, '帳單', h('em', null, '打地鼠')),
        h('p', { class: 'gc-lede', html: '帳單一張張冒出來，<br>趕在期限前<strong>全額繳清</strong>！' }),
        h('div', { class: 'gc-stage' }, SB.img('shiba-wave', '柴寶揮手', '', '🐕')),
        h('button', { class: 'gc-big', onclick: () => { beep(660); show(rules); } }, '開始繳帳單 ▶'),
        h('div', { class: 'gc-chips' }, h('span', { class: 'gc-chip' }, '⏱ ' + DURATION + ' 秒'), h('span', { class: 'gc-chip' }, '👆 點帳單')));

      /* ---------- 2 規則卡 ---------- */
      const rules = h('section', { class: 'gc-scr' },
        h('h2', { class: 'gc-h2' }, '怎麼玩？'),
        h('div', { class: 'gc-cards' },
          h('div', { class: 'gc-card', html: '<i>🧾</i><span>帳單冒出來，點<em>「全額繳清」</em></span>' }),
          h('div', { class: 'gc-card', html: '<i>⛄</i><span>只繳最低或漏掉，<em class="r">利息雪球</em>變大</span>' }),
          h('div', { class: 'gc-card', html: '<i>🎁</i><span>黃色分期誘惑<em class="r">別點</em>，等它消失</span>' })),
        h('button', { class: 'gc-big', style: 'margin-top:16px', onclick: () => { beep(660); startPlay(); } }, '我準備好了 ▶'));

      /* ---------- 3 遊戲 ---------- */
      const elHearts = h('span', { class: 'gc-pill' });
      const elPts = h('span', { class: 'gc-pill' });
      const elTime = h('span', { class: 'gc-pill' });
      const elCs = h('b');
      const elCsBar = h('i');
      const slots = [0, 1, 2, 3, 4, 5].map(() => h('div', { class: 'gc-slot' }));
      const elBall = h('i');
      const elDebt = h('b', null, 'NT$ 0');
      const elSnow = h('div', { class: 'gc-snow' }, h('div', { class: 'gc-ball' }, elBall), h('div', { class: 't' }, '⛄ 循環利息雪球', elDebt));
      const elTipP = h('p');
      const elTip = h('div', { class: 'gc-tip' }, SB.img('shiba-think', '', '', '🐕'), elTipP);
      const elCd = h('div', { class: 'gc-cd' });
      const play = h('section', { class: 'gc-scr gc-play' },
        h('div', { class: 'gc-hud' }, elHearts, elPts, elTime),
        h('div', { class: 'gc-score' }, h('div', { class: 'l' }, h('span', null, '💳 信用分數'), h('span', null, elCs, ' / 800')), h('div', { class: 'gc-track' }, elCsBar)),
        h('div', { class: 'gc-grid' }, slots),
        elSnow, elTip, elCd);

      wrap.append(intro, rules, play);
      function show(s) { [intro, rules, play].forEach((x) => x.classList.toggle('on', x === s)); }

      /* ---------- 狀態 ---------- */
      const S = {
        running: false, time: DURATION, hearts: 3, pts: 0, cs: 620, combo: 0, best: 0, debt: 0, interest: 0,
        spawnT: 0.3, last: 0, bills: [], seen: {}, tipT: 0, n: 0,
        snowLvl: 0, full: 0, min: 0, miss: 0, trapTap: 0, trapDodge: 0, traps: 0, streak: 0,
      };

      function mult() { return S.combo >= 8 ? 3 : S.combo >= 4 ? 2 : 1; }
      function hud() {
        elHearts.textContent = '❤️'.repeat(Math.max(0, S.hearts)) + '🤍'.repeat(3 - Math.max(0, S.hearts));
        elPts.textContent = '⭐ ' + SB.fmt(S.pts) + (mult() > 1 ? '  🔥×' + mult() : '');
        elPts.classList.toggle('hot', mult() > 1);
        const t = Math.ceil(S.time);
        elTime.textContent = '⏱ ' + t;
        elTime.classList.toggle('hurry', t <= 10);
        elCs.textContent = Math.round(S.cs);
        elCsBar.style.width = ((S.cs - 200) / 600 * 100).toFixed(1) + '%';
        elDebt.textContent = 'NT$ ' + SB.fmt(S.debt);
        elDebt.classList.toggle('hot', S.debt > 0);
        const size = Math.min(70, 16 + Math.sqrt(S.debt) * 0.42);
        elBall.style.width = elBall.style.height = size + 'px';
      }
      function csDelta(d) {
        S.cs = Math.max(200, Math.min(800, S.cs + d));
        elCs.classList.toggle('down', d < 0);
      }
      function tip(key) {
        if (S.seen[key]) return;
        S.seen[key] = true;
        elTipP.innerHTML = TIPS[key];
        elTip.classList.add('on');
        S.tipT = 1.7;
      }
      function floatAt(slot, txt, color) {
        const f = h('div', { class: 'gc-float', style: { color } }, txt);
        slot.append(f);
        later(() => f.remove(), 820);
      }
      function hurt() {
        play.classList.remove('gc-hurt'); void play.offsetWidth; play.classList.add('gc-hurt');
        elSnow.classList.remove('shake'); void elSnow.offsetWidth; elSnow.classList.add('shake');
        if (navigator.vibrate) try { navigator.vibrate(50); } catch (e) { /* ignore */ }
      }

      function removeBill(b, cls) {
        b.done = true;
        S.bills.splice(S.bills.indexOf(b), 1);
        b.el.classList.add('out');
        later(() => b.el.remove(), 260);
        if (cls) b.el.classList.add(cls);
      }

      function spawn() {
        const free = slots.filter((s) => !S.bills.some((b) => b.slot === s));
        if (!free.length) return;
        const slot = free[Math.floor(Math.random() * free.length)];
        S.n++;
        const isTrap = S.n > 3 && Math.random() < 0.17;
        const life = LIFE * (1 - 0.18 * (1 - S.time / DURATION));
        const b = { slot, trap: isTrap, life, t: life, amt: (3 + Math.floor(Math.random() * 18)) * 1000, done: false };
        const barI = h('i');
        if (isTrap) {
          S.traps++;
          b.el = h('div', { class: 'gc-bill trap' },
            h('div', { class: 'top' }, h('span', null, '🎁 0 利率分期？'), h('span', null, '')),
            h('div', { class: 'bar' }, barI),
            h('div', { class: 'btns' }, h('button', { class: 'gc-trap', onclick: () => tapTrap(b) }, '每月只要 1,500！')));
        } else {
          b.el = h('div', { class: 'gc-bill' },
            h('div', { class: 'top' }, h('span', null, '🧾 帳單'), h('span', { class: 'amt' }, 'NT$ ' + SB.fmt(b.amt))),
            h('div', { class: 'bar' }, barI),
            h('div', { class: 'btns' },
              h('button', { class: 'gc-full', onclick: () => payFull(b) }, '全額繳清'),
              h('button', { class: 'gc-min', onclick: () => payMin(b) }, '只繳最低')));
        }
        b.bar = barI;
        slot.append(b.el);
        S.bills.push(b);
      }

      function payFull(b) {
        if (b.done || !S.running) return;
        removeBill(b);
        S.full++; S.combo++; S.streak++; S.best = Math.max(S.best, S.combo);
        const add = 100 * mult();
        S.pts += add;
        csDelta(6);
        floatAt(b.slot, '+' + add, '#2F8F6B');
        beep(620 + Math.min(S.combo, 12) * 30, 0.1, 'triangle');
        if (S.streak === 5) tip('streak'); else tip('full');
        hud();
      }
      function payMin(b) {
        if (b.done || !S.running) return;
        removeBill(b);
        S.min++; S.combo = 0; S.streak = 0;
        S.debt += Math.round(b.amt * 0.9);
        S.pts += 20;
        csDelta(-10);
        floatAt(b.slot, '雪球 +' + SB.fmt(b.amt * 0.9), '#D9322B');
        beep(240, 0.18, 'square', 0.05);
        hurt(); tip('min'); hud();
      }
      function tapTrap(b) {
        if (b.done || !S.running) return;
        removeBill(b);
        S.trapTap++; S.combo = 0;
        S.debt += 1800;
        csDelta(-8);
        floatAt(b.slot, '手續費 +1,800', '#D9322B');
        beep(200, 0.2, 'sawtooth', 0.05);
        hurt(); tip('trap'); hud();
      }
      function expire(b) {
        removeBill(b);
        if (b.trap) {
          S.trapDodge++; S.pts += 50;
          floatAt(b.slot, '忍住了 +50', '#2F8F6B');
          beep(880, 0.12, 'triangle');
          tip('dodge');
        } else {
          S.miss++; S.hearts--; S.combo = 0; S.streak = 0;
          S.debt += b.amt;
          csDelta(-40);
          floatAt(b.slot, '遲繳！', '#D9322B');
          beep(150, 0.3, 'sawtooth', 0.07);
          hurt(); tip('miss');
        }
        hud();
      }

      function loop(ts) {
        if (!alive || !S.running) return;
        const dt = Math.min(0.05, (ts - (S.last || ts)) / 1000); S.last = ts;
        S.time -= dt;
        if (S.time <= 0 || S.hearts <= 0) { S.time = Math.max(0, S.time); hud(); return end(); }

        /* 循環利息：每秒當一個月，月息約 15%/12 */
        if (S.debt > 0) {
          const inc = S.debt * (0.15 / 12) * dt;
          S.debt += inc; S.interest += inc;
          if (!S.seen.snow && S.debt > 8000) tip('snow');
        }
        /* 雪球每滾過 3 萬元就壓掉一顆心 */
        const lvl = Math.floor(S.debt / 30000);
        if (lvl > S.snowLvl) {
          S.snowLvl = lvl; S.hearts--;
          floatAt(elSnow, '雪球太大！−❤️', '#D9322B');
          beep(140, 0.35, 'sawtooth', 0.07);
          hurt(); hud();
        }

        S.spawnT -= dt;
        if (S.spawnT <= 0) {
          spawn();
          const p = 1 - S.time / DURATION;
          S.spawnT = GAP * (1 - 0.3 * p) + Math.random() * 0.25;
        }
        for (const b of S.bills.slice()) {
          b.t -= dt;
          b.bar.style.transform = 'scaleX(' + Math.max(0, b.t / b.life) + ')';
          if (!b.trap && b.t < b.life * 0.35) b.el.classList.add('late');
          if (b.t <= 0) expire(b);
        }
        if (S.tipT > 0) { S.tipT -= dt; if (S.tipT <= 0) elTip.classList.remove('on'); }
        if (Math.ceil(S.time) !== Math.ceil(S.time + dt)) hud();
        else { elDebt.textContent = 'NT$ ' + SB.fmt(S.debt); }
        raf = requestAnimationFrame(loop);
      }

      function startPlay() {
        show(play); hud();
        let n = 3;
        elCd.textContent = n; beep(520);
        const step = () => {
          n--;
          if (n > 0) { elCd.textContent = n; beep(520); later(step, 650); }
          else {
            elCd.textContent = '繳！'; beep(880, 0.2);
            later(() => { elCd.textContent = ''; }, 450);
            S.running = true; S.last = 0; raf = requestAnimationFrame(loop);
          }
        };
        later(step, 650);
      }

      function end() {
        S.running = false;
        cancelAnimationFrame(raf);
        elTip.classList.remove('on');
        S.bills.slice().forEach((b) => removeBill(b));
        elCd.textContent = S.hearts <= 0 ? '卡債爆了！' : '收工！';
        elCd.style.fontSize = '56px';
        beep(S.hearts > 0 ? 990 : 200, 0.3, 'triangle');
        const billsSeen = S.full + S.min + S.miss;
        const ratio = billsSeen ? S.full / billsSeen : 0;
        let stars = 0;
        if (S.hearts > 0 && ratio >= 0.85 && S.min <= 1 && S.trapTap === 0) stars = 3;
        else if (S.hearts > 0 && ratio >= 0.65) stars = 2;
        else if (ratio >= 0.4) stars = 1;
        const score = Math.max(0, Math.round(S.pts + (S.cs - 620) * 2 - S.interest / 10));
        const lines = [];
        if (S.min || S.miss) lines.push('只繳最低或遲繳，其餘會計最高 15% 循環利息。');
        else lines.push('全額繳清，循環利息就是 0 元。');
        lines.push(S.trapTap ? '分期先算總手續費再決定。' : '準時全額繳，信用分數一路往上。');
        lines.push('卡費當月繳清，才不會滾成雪球。');
        const concepts = {
          'revolving-interest': S.debt < 10000,
          'minimum-payment': S.min === 0,
          'credit-score': S.miss <= 1 && S.cs >= 620,
          installment: S.trapTap === 0,
        };
        later(() => ctx.finish({ stars, score, summary: lines.join(''), concepts }), 1100);
      }

      return {
        destroy() {
          alive = false; S.running = false;
          cancelAnimationFrame(raf);
          timers.forEach((t) => clearTimeout(t)); timers.clear();
          try { actx && actx.close(); } catch (e) { /* ignore */ }
        },
      };
    },
  });
})();
