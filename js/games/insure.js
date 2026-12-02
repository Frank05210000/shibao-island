/* 柴寶島 — 遊戲：人生風浪守燈塔 (保險燈塔)
 * Concepts: 'insurance-match', 'protection-first', 'premium-budget'
 *
 * 玩法：人生事件像浪一樣從四面八方打向燈塔，玩家點下方對應的保障盾牌，
 * 擋住「最靠近燈塔」的那一波（有黃圈標示）。每點一次盾牌都要付保費，
 * 預算條爆表會扣心；偶爾漂來的「加買儲蓄險」禮物船點了也會吃掉預算。
 */
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.lh-wrap{position:absolute;inset:0;overflow:hidden;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;color:#3B2A20;-webkit-user-select:none;user-select:none;
  background:radial-gradient(circle at 90% 6%,#FFD9B8 0 64px,transparent 65px),radial-gradient(circle at 4% 44%,#FFE4E1 0 38px,transparent 39px),radial-gradient(rgba(200,120,70,.10) 1.5px,transparent 1.6px) 0 0/22px 22px,#FFF6EA}
.lh-wrap *{box-sizing:border-box}
.lh-scr{position:absolute;inset:0;display:none;flex-direction:column;padding:16px 18px 18px}
.lh-scr.on{display:flex}
.lh-tag{align-self:center;background:#D9322B;color:#fff;font-weight:700;font-size:15px;padding:4px 14px;border-radius:99px;letter-spacing:.05em}
.lh-story{font-size:17px;font-weight:700;color:#7A6252;text-align:center;margin:12px 0 0;line-height:1.5}
.lh-story b{color:#D9322B}
.lh-title{font-size:46px;font-weight:900;text-align:center;line-height:1.08;margin:8px 0 0}
.lh-title em{font-style:normal;color:#D9322B;display:block}
.lh-stage{position:relative;flex:1;min-height:110px}
.lh-stage>img,.lh-stage>.sb-emoji{position:absolute;left:50%;bottom:0;height:92%;max-height:230px;transform:translateX(-50%);filter:drop-shadow(0 10px 12px rgba(120,70,30,.2));animation:lh-bob 3s ease-in-out infinite;transform-origin:50% 100%;font-size:110px;line-height:1}
@keyframes lh-bob{0%,100%{transform:translateX(-50%) rotate(-2deg)}50%{transform:translateX(-50%) rotate(2deg) translateY(-5px)}}
.lh-big{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;background:#D9322B;color:#fff;font-family:inherit;font-weight:900;font-size:22px;line-height:1.2;padding:15px;border:0;border-radius:99px;cursor:pointer;
  box-shadow:0 6px 0 #A8221C,0 12px 22px rgba(217,50,43,.25);transition:transform .1s,box-shadow .1s;margin-top:10px}
.lh-big:active{transform:translateY(5px);box-shadow:0 1px 0 #A8221C}
.lh-chips{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin-top:12px}
.lh-chip{font-size:15px;font-weight:700;padding:3px 11px;border-radius:99px;background:#FFF1E3;color:#B5531F;border:1px solid #FFD9B8}
.lh-h2{font-size:30px;font-weight:900;text-align:center;margin:auto 0 0}
.lh-cards{display:grid;gap:12px;margin:16px 0 14px}
.lh-rules .lh-big{margin-bottom:auto}
.lh-card{display:flex;align-items:center;gap:12px;background:#FFFDF9;border-radius:16px;padding:12px 14px;font-weight:700;font-size:17px;line-height:1.4;box-shadow:0 4px 0 #FFE6CC;border:1px solid rgba(120,80,50,.14)}
.lh-ico{flex:none;width:112px;height:46px;display:flex;align-items:center;justify-content:center;gap:4px;font-size:15px;font-weight:900}
.lh-mwave{background:#fff;border:2px solid #8CC8E0;border-radius:10px;padding:2px 6px;white-space:nowrap}
.lh-mshield{padding:0 7px;height:38px;white-space:nowrap;border-radius:10px 10px 17px 17px;background:#2F8F6B;color:#fff;display:grid;place-items:center;box-shadow:0 3px 0 #20664C}
.lh-mbar{width:84px;height:16px;border-radius:99px;background:#F1E6D8;overflow:hidden;position:relative}
.lh-mbar i{position:absolute;left:0;top:0;bottom:0;width:100%;background:linear-gradient(90deg,#FFC72C,#D9322B);animation:lh-fill 1.6s ease-in infinite}
@keyframes lh-fill{0%{width:20%}100%{width:100%}}
.lh-mgift{background:#FFC72C;border-radius:10px;padding:4px 8px;position:relative}
.lh-mgift::after{content:"";position:absolute;left:-4px;right:-4px;top:50%;height:3px;background:#D9322B;transform:rotate(-18deg)}
.lh-game{padding:0}
.lh-cv{position:absolute;left:0;top:0;width:100%;bottom:86px;height:calc(100% - 86px);touch-action:none;display:block}
.lh-hud{position:absolute;left:10px;right:10px;top:10px;display:flex;flex-direction:column;gap:6px;pointer-events:none}
.lh-row{display:flex;justify-content:space-between;align-items:center;gap:6px}
.lh-pill{background:#fff;border-radius:99px;padding:5px 12px;font-weight:900;font-size:17px;box-shadow:0 3px 10px rgba(120,70,30,.12);white-space:nowrap}
.lh-pill.hurry{background:#D9322B;color:#fff}
.lh-budget{background:#fff;border-radius:14px;padding:5px 12px 7px;box-shadow:0 3px 10px rgba(120,70,30,.12)}
.lh-budget .l{display:flex;justify-content:space-between;font-weight:900;font-size:15px}
.lh-budget .l span:last-child{color:#7A6252}
.lh-track{height:11px;border-radius:99px;background:#F1E6D8;margin-top:3px;overflow:hidden}
.lh-track i{display:block;height:100%;width:0;border-radius:99px;background:#2F8F6B;transition:width .1s}
.lh-track i.warn{background:#FFC72C}
.lh-track i.hot{background:#D9322B}
.lh-budget.boom{animation:lh-shake .35s linear 2}
@keyframes lh-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.lh-shields{position:absolute;left:0;right:0;bottom:0;height:86px;display:grid;grid-template-columns:repeat(4,1fr);gap:7px;padding:8px 8px 10px;background:#FFF6EA;border-top:2px solid #FFE6CC}
.lh-sh{border:0;border-radius:16px 16px 24px 24px;color:#fff;font-family:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:4px 2px;transition:transform .08s,box-shadow .08s;touch-action:manipulation}
.lh-sh .e{font-size:24px;line-height:1.1}
.lh-sh .n{font-size:15px;font-weight:900;white-space:nowrap}
.lh-sh:active,.lh-sh.hit{transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.25)!important}
.lh-tip{position:absolute;left:10px;right:10px;bottom:122px;display:flex;gap:8px;align-items:flex-end;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s}
.lh-tip.on{opacity:1;transform:none}
.lh-tip>img,.lh-tip>.sb-emoji{width:54px;flex:none;font-size:40px}
.lh-tip p{margin:0;background:#fff;border-radius:16px 16px 16px 4px;padding:10px 12px;font-weight:900;font-size:16px;line-height:1.45;box-shadow:0 4px 14px rgba(120,70,30,.2)}
.lh-tip p em{font-style:normal;color:#D9322B}
.lh-cd{position:absolute;inset:0;display:grid;place-items:center;font-size:92px;font-weight:900;color:#D9322B;text-shadow:0 6px 0 #fff;pointer-events:none}
/* 手機版平台底部有一條固定的說明膠囊（約距底 88~112px），按鈕與提示避開它 */
@media (max-width:899px),(max-height:699px){.lh-scr{padding-bottom:122px}.lh-game{padding:0}}
@media (prefers-reduced-motion:reduce){.lh-wrap *{animation:none!important;transition:none!important}}
`;

  /* 四種保障盾牌；cost = 每點一次吃掉的預算 % */
  const SHIELDS = {
    medical:  { e: '🏥', n: '醫療',     c: '#2F8F6B', d: '#20664C', cost: 12, tip: '健保住院也要自付 <em>10%</em> 起，醫療險補缺口' },
    accident: { e: '🩹', n: '意外',     c: '#E8832A', d: '#B8611A', cost: 9,  tip: '意外險保費看職業，台灣分 <em>1～6</em> 類' },
    critical: { e: '🎗️', n: '重大傷病', c: '#7B5EA7', d: '#5A4180', cost: 14, tip: '重大傷病險多是確診後 <em>1 次</em>給付一筆錢' },
    life:     { e: '🏠', n: '壽險',     c: '#2F7FC1', d: '#215C8D', cost: 12, tip: '常見建議：壽險保額約年收入 <em>10 倍</em>' },
  };
  const ORDER = ['medical', 'accident', 'critical', 'life'];
  const EVENTS = {
    medical:  [['🤒', '肺炎住院'], ['🏥', '急診開刀'], ['🤢', '腸胃炎住院']],
    accident: [['🛵', '騎車摔車'], ['🦴', '運動骨折'], ['🪜', '跌倒受傷']],
    critical: [['🎗️', '確診癌症'], ['🧠', '突發中風'], ['💧', '需要洗腎']],
    life:     [['👶', '孩子還小'], ['🏠', '房貸未還完'], ['👴', '要養爸媽']],
  };
  const TIP_BUDGET = '常見建議：保費約占年收入 <em>10%</em> 以內';
  const TIP_SAVE = '先保障再理財！先補齊 <em>4</em> 種保障再說';
  const TIP_WRONG = '盾牌點錯，這 <em>1 次</em>保費就白花了';

  SB.registerGame({
    id: 'insure',
    island: 'insure',
    title: '人生風浪守燈塔',
    subtitle: '風浪說來就來，守住家的燈塔',
    minutes: 1,
    mount(root, ctx) {
      SB.css('gp-insure', CSS);
      const diff = Math.max(1, Math.min(3, ctx.difficulty || 1));
      const DURATION = 45;
      const SPAWN = [0, 1.75, 1.4, 1.15][diff];
      const TRAVEL = [0, 4.8, 4.0, 3.3][diff];
      const DRAIN = [0, 8.5, 10, 12][diff]; // 每秒回補的預算 %
      const timers = [];
      let raf = 0, alive = true;
      const later = (fn, ms) => { const t = setTimeout(() => { if (alive) fn(); }, ms); timers.push(t); return t; };

      let actx = null;
      function beep(f, t = 0.12, type = 'sine', vol = 0.08) {
        try {
          actx = actx || new (window.AudioContext || window.webkitAudioContext)();
          const o = actx.createOscillator(), gn = actx.createGain();
          o.type = type; o.frequency.value = f; gn.gain.value = vol;
          o.connect(gn); gn.connect(actx.destination);
          gn.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t);
          o.start(); o.stop(actx.currentTime + t);
        } catch (e) { /* 沒有音效也能玩 */ }
      }

      /* ---------- DOM ---------- */
      const h = SB.h;
      const wrap = h('div', { class: 'lh-wrap' });
      root.append(wrap);

      const intro = h('section', { class: 'lh-scr on' },
        h('span', { class: 'lh-tag' }, '保險燈塔'),
        h('p', { class: 'lh-story', html: '人生風浪說來就來，<br>柴寶要守住<b>家裡的燈塔</b>！' }),
        h('h1', { class: 'lh-title' }, '人生風浪', h('em', null, '守燈塔')),
        h('div', { class: 'lh-stage' }, SB.img('shiba-wave', '柴寶揮手')),
        h('button', { class: 'lh-big', onclick: () => { beep(660); show(rules); } }, '開始守塔 ▶'),
        h('div', { class: 'lh-chips' }, h('span', { class: 'lh-chip' }, '⏱ 45 秒'), h('span', { class: 'lh-chip' }, '👆 點對盾牌')));

      const rules = h('section', { class: 'lh-scr lh-rules' },
        h('h2', { class: 'lh-h2' }, '怎麼玩？'),
        h('div', { class: 'lh-cards' },
          h('div', { class: 'lh-card' }, h('span', { class: 'lh-ico' }, h('span', { class: 'lh-mwave' }, '骨折'), '→', h('span', { class: 'lh-mshield', style: { background: SHIELDS.accident.c, boxShadow: '0 3px 0 ' + SHIELDS.accident.d } }, '意外')), '浪打來，點對的盾牌擋住'),
          h('div', { class: 'lh-card' }, h('span', { class: 'lh-ico' }, h('span', { class: 'lh-mbar' }, h('i'))), '每點一次花保費，爆表扣心'),
          h('div', { class: 'lh-card' }, h('span', { class: 'lh-ico' }, h('span', { class: 'lh-mgift' }, '儲蓄險')), '禮物船先別點，保障優先')),
        h('button', { class: 'lh-big', onclick: begin }, '點亮燈塔 ▶'));

      const cv = h('canvas', { class: 'lh-cv', 'aria-label': '遊戲畫面：風浪從四面打向燈塔' });
      const elHearts = h('span', { class: 'lh-pill' }, '❤️❤️❤️');
      const elScore = h('span', { class: 'lh-pill' }, '0');
      const elTime = h('span', { class: 'lh-pill' }, '⏱ 45');
      const elBar = h('i');
      const elPct = h('span', null, '0%');
      const elBudget = h('div', { class: 'lh-budget' }, h('div', { class: 'l' }, h('span', null, '💰 保費預算'), elPct), h('div', { class: 'lh-track' }, elBar));
      const elTipTxt = h('p');
      const elTip = h('div', { class: 'lh-tip' }, SB.img('shiba-think', ''), elTipTxt);
      const elCd = h('div', { class: 'lh-cd' });
      const btns = {};
      const shieldBar = h('div', { class: 'lh-shields' }, ORDER.map((k) => {
        const s = SHIELDS[k];
        const b = h('button', { class: 'lh-sh', 'aria-label': s.n + '盾牌', style: { background: s.c, boxShadow: '0 5px 0 ' + s.d } },
          h('span', { class: 'e' }, s.e), h('span', { class: 'n' }, s.n));
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); useShield(k); });
        btns[k] = b;
        return b;
      }));
      const game = h('section', { class: 'lh-scr lh-game' }, cv,
        h('div', { class: 'lh-hud' }, h('div', { class: 'lh-row' }, elHearts, elScore, elTime), elBudget),
        elTip, shieldBar, elCd);
      wrap.append(intro, rules, game);
      function show(s) { [intro, rules, game].forEach((x) => x.classList.toggle('on', x === s)); }

      const imgThink = new Image(); imgThink.src = 'assets/img/shiba-cheer.png';
      const imgOops = new Image(); imgOops.src = 'assets/img/shiba-oops.png';

      /* ---------- 畫布 ---------- */
      const g = cv.getContext('2d');
      let W = 0, H = 0;
      function resize() {
        const r = cv.getBoundingClientRect();
        if (!r.width) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = r.width; H = r.height;
        cv.width = W * dpr; cv.height = H * dpr;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      window.addEventListener('resize', resize);

      let S = null;
      wrap._state = () => S; // 測試用（不掛 window）
      const center = () => ({ x: W / 2, y: Math.max(150, H * 0.58) });

      function begin() {
        beep(880, 0.15, 'triangle');
        S = {
          hearts: 3, time: DURATION, score: 0, combo: 0, best: 0, budget: 0, waves: [], fx: [], floats: [],
          spawnT: 0.4, boat: null, boatT: 9 + Math.random() * 3, seen: {}, tipT: 0, last: 0, hurt: 0, t: 0,
          blocked: 0, missed: 0, right: 0, wrong: 0, overflow: 0, bought: 0, boatSeen: 0, running: false, ended: false,
        };
        show(game); resize(); updateHud(); draw();
        let n = 3; elCd.textContent = n; beep(520);
        const iv = setInterval(() => {
          if (!alive) return clearInterval(iv);
          n--;
          if (n > 0) { elCd.textContent = n; beep(520); return; }
          clearInterval(iv); elCd.textContent = '守住！'; beep(880, 0.2);
          later(() => { elCd.textContent = ''; }, 500);
          S.running = true; S.last = 0; raf = requestAnimationFrame(loop);
        }, 600);
        timers.push(iv);
      }

      function tip(key, html) {
        if (S.seen[key]) return;
        S.seen[key] = true;
        elTipTxt.innerHTML = html;
        elTip.classList.add('on'); S.tipT = 1.9;
      }

      function updateHud() {
        elHearts.textContent = '❤️'.repeat(Math.max(0, S.hearts)) + '🤍'.repeat(3 - Math.max(0, S.hearts));
        elScore.textContent = '⭐ ' + S.score + (S.combo >= 3 ? '  🔥×' + S.combo : '');
        const t = Math.ceil(S.time);
        elTime.textContent = '⏱ ' + t; elTime.classList.toggle('hurry', t <= 10);
        const b = Math.min(100, S.budget);
        elBar.style.width = b + '%';
        elBar.className = b >= 80 ? 'hot' : b >= 55 ? 'warn' : '';
        elPct.textContent = Math.round(b) + '%';
      }

      function spawnWave() {
        const type = ORDER[(Math.random() * 4) | 0];
        const ev = EVENTS[type][(Math.random() * 3) | 0];
        const c = center();
        // 方向：左、右、左上、右上、正上、左下、右下
        const angs = [Math.PI, 0, -Math.PI * 0.78, -Math.PI * 0.22, -Math.PI / 2, Math.PI * 0.8, Math.PI * 0.2];
        const a = angs[(Math.random() * angs.length) | 0] + (Math.random() - 0.5) * 0.25;
        const R = Math.hypot(W, H) * 0.55;
        let x = c.x + Math.cos(a) * R, y = c.y + Math.sin(a) * R;
        x = Math.max(62, Math.min(W - 62, x)); y = Math.max(190, Math.min(H - 170, y));
        const dist = Math.hypot(c.x - x, c.y - y);
        const speed = dist / (TRAVEL * (1 - Math.min(0.25, (DURATION - S.time) / DURATION * 0.25)));
        S.waves.push({ type, e: ev[0], n: ev[1], x, y, vx: (c.x - x) / dist * speed, vy: (c.y - y) / dist * speed, t: 0 });
      }

      function target() {
        const c = center();
        let best = null, bd = 1e9;
        S.waves.forEach((w) => { const d = Math.hypot(w.x - c.x, w.y - c.y); if (d < bd) { bd = d; best = w; } });
        return best;
      }

      function floatText(x, y, txt, c) { S.floats.push({ x, y, txt, c, t: 0 }); }

      function spend(p) {
        S.budget += p;
        if (S.budget >= 100) {
          S.overflow++; S.hearts--; S.hurt = 0.7; S.budget = 55; S.combo = 0;
          elBudget.classList.remove('boom'); void elBudget.offsetWidth; elBudget.classList.add('boom');
          floatText(W / 2, 150, '保費爆表！', '#D9322B');
          beep(140, 0.35, 'sawtooth', 0.08);
          if (S.seen.budget) { S.seen.budget2 = true; }
          tip('budget', TIP_BUDGET);
        } else if (S.budget >= 75) tip('budget', TIP_BUDGET);
      }

      function useShield(k) {
        if (!S || !S.running) return;
        const b = btns[k]; b.classList.add('hit'); later(() => b.classList.remove('hit'), 90);
        const w = target();
        if (!w) return; // 海面平靜時不收保費
        spend(SHIELDS[k].cost);
        if (w.type === k) {
          S.right++; S.blocked++; S.combo++; S.best = Math.max(S.best, S.combo);
          const gain = 100 + Math.min(S.combo, 10) * 10;
          S.score += gain;
          S.waves.splice(S.waves.indexOf(w), 1);
          S.fx.push({ x: w.x, y: w.y, c: SHIELDS[k].c, t: 0 });
          floatText(w.x, w.y - 30, '+' + gain, SHIELDS[k].c);
          beep(620 + Math.min(S.combo, 10) * 40, 0.12, 'triangle', 0.09);
          tip(k, SHIELDS[k].e + ' ' + SHIELDS[k].tip);
        } else {
          S.wrong++; S.combo = 0;
          floatText(w.x, w.y - 30, '保錯了！', '#D9322B');
          beep(200, 0.15, 'square', 0.06);
          tip('wrong', TIP_WRONG);
        }
        if (S.hearts <= 0) return stop();
        updateHud();
      }

      function hitBoat(px, py) {
        const bt = S.boat;
        if (!bt) return false;
        if (Math.abs(px - bt.x) < 70 && Math.abs(py - bt.y) < 34) {
          S.boat = null; S.bought++;
          floatText(px, py - 20, '保障還沒齊！', '#D9322B');
          beep(240, 0.25, 'sawtooth', 0.06);
          tip('save', TIP_SAVE);
          spend(40);
          if (S.hearts <= 0) stop(); else updateHud();
          return true;
        }
        return false;
      }
      cv.addEventListener('pointerdown', (e) => {
        if (!S || !S.running) return;
        const r = cv.getBoundingClientRect();
        hitBoat(e.clientX - r.left, e.clientY - r.top);
      });

      function onKey(e) {
        if (!game.classList.contains('on')) return;
        const i = ['1', '2', '3', '4'].indexOf(e.key);
        if (i >= 0) useShield(ORDER[i]);
      }
      window.addEventListener('keydown', onKey);

      function loop(ts) {
        if (!alive || !S || !S.running) return;
        const dt = Math.min(0.05, (ts - (S.last || ts)) / 1000); S.last = ts;
        S.t += dt; S.time -= dt;
        if (S.time <= 0) { S.time = 0; updateHud(); return stop(); }
        if (S.tipT > 0) { S.tipT -= dt; if (S.tipT <= 0) elTip.classList.remove('on'); }
        if (S.hurt > 0) S.hurt -= dt;
        S.budget = Math.max(0, S.budget - DRAIN * dt);

        S.spawnT -= dt;
        if (S.spawnT <= 0) {
          spawnWave();
          const p = 1 - S.time / DURATION;
          S.spawnT = SPAWN * (1 - p * 0.3) * (0.85 + Math.random() * 0.3);
        }
        // 禮物船
        S.boatT -= dt;
        if (S.boatT <= 0 && !S.boat) {
          const fromL = Math.random() < 0.5;
          S.boat = { x: fromL ? -70 : W + 70, y: Math.max(130, H * 0.28), vx: (fromL ? 1 : -1) * (W + 140) / 5.5 };
          S.boatT = 13 + Math.random() * 4; S.boatSeen++;
        }
        if (S.boat) { S.boat.x += S.boat.vx * dt; if (S.boat.x < -90 || S.boat.x > W + 90) S.boat = null; }

        const c = center();
        for (let i = S.waves.length - 1; i >= 0; i--) {
          const w = S.waves[i];
          w.t += dt; w.x += w.vx * dt; w.y += w.vy * dt;
          if (Math.hypot(w.x - c.x, w.y - c.y) < 44) {
            S.waves.splice(i, 1);
            S.missed++; S.hearts--; S.combo = 0; S.hurt = 0.8;
            floatText(c.x, c.y - 90, w.n + '！', '#D9322B');
            beep(150, 0.3, 'sawtooth', 0.08);
            if (navigator.vibrate) navigator.vibrate(80);
            tip(w.type, SHIELDS[w.type].e + ' ' + SHIELDS[w.type].tip);
            updateHud();
            if (S.hearts <= 0) return stop();
          }
        }
        for (let i = S.fx.length - 1; i >= 0; i--) { S.fx[i].t += dt; if (S.fx[i].t > 0.5) S.fx.splice(i, 1); }
        for (let i = S.floats.length - 1; i >= 0; i--) { S.floats[i].t += dt; if (S.floats[i].t > 0.9) S.floats.splice(i, 1); }
        if (Math.ceil(S.time) !== Math.ceil(S.time + dt) || S.t % 0.2 < dt) updateHud();
        draw();
        raf = requestAnimationFrame(loop);
      }

      function rr(x, y, w, hh, r) {
        g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r);
        g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
      }

      function draw() {
        if (!S || !W) return;
        const c = center();
        // 海
        const grd = g.createLinearGradient(0, 0, 0, H);
        grd.addColorStop(0, '#CFEAF3'); grd.addColorStop(1, '#8CC8E0');
        g.fillStyle = grd; g.fillRect(0, 0, W, H);
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3;
        for (let r = 0; r < 7; r++) {
          const y = 120 + r * 70, off = (S.t * 18 + r * 40) % 60;
          g.beginPath();
          for (let x = -60 + off; x < W + 60; x += 60) { g.moveTo(x, y); g.quadraticCurveTo(x + 15, y - 8, x + 30, y); }
          g.stroke();
        }
        // 燈光
        g.save(); g.translate(c.x, c.y - 92);
        g.rotate(S.t * 1.2);
        g.fillStyle = 'rgba(255,215,90,.28)';
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, Math.max(W, H), -0.18, 0.18); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, Math.max(W, H), Math.PI - 0.18, Math.PI + 0.18); g.closePath(); g.fill();
        g.restore();
        // 小島 + 燈塔
        g.fillStyle = '#C9A47E'; g.beginPath(); g.ellipse(c.x, c.y + 20, 74, 24, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#7FBF6E'; g.beginPath(); g.ellipse(c.x, c.y + 12, 62, 16, 0, 0, Math.PI * 2); g.fill();
        const tw = 34, th = 88, tx = c.x - tw / 2, ty = c.y + 10 - th;
        g.fillStyle = '#fff'; g.beginPath(); g.moveTo(tx, c.y + 10); g.lineTo(tx + 5, ty); g.lineTo(tx + tw - 5, ty); g.lineTo(tx + tw, c.y + 10); g.fill();
        g.fillStyle = '#D9322B';
        for (let k = 0; k < 3; k++) { const yy = ty + 10 + k * 26; g.fillRect(tx + 3, yy, tw - 6, 11); }
        g.fillStyle = '#3B2A20'; rr(c.x - 22, ty - 6, 44, 8, 3); g.fill();
        g.fillStyle = '#FFC72C'; rr(c.x - 14, ty - 24, 28, 18, 5); g.fill();
        g.fillStyle = '#D9322B'; g.beginPath(); g.moveTo(c.x - 18, ty - 24); g.lineTo(c.x, ty - 38); g.lineTo(c.x + 18, ty - 24); g.fill();
        if (S.hurt > 0) { g.fillStyle = `rgba(217,50,43,${S.hurt * 0.25})`; g.fillRect(0, 0, W, H); }
        // 柴寶
        const img = S.hurt > 0 ? imgOops : imgThink;
        if (img.complete && img.naturalWidth) {
          const ih = 58, iw = ih * img.naturalWidth / img.naturalHeight;
          g.drawImage(img, c.x + 22, c.y - ih + 18 + Math.sin(S.t * 5) * 2, iw, ih);
        }
        // 禮物船
        if (S.boat) {
          const b = S.boat;
          g.fillStyle = '#8B5A33'; g.beginPath(); g.moveTo(b.x - 60, b.y + 4); g.lineTo(b.x + 60, b.y + 4); g.lineTo(b.x + 44, b.y + 24); g.lineTo(b.x - 44, b.y + 24); g.fill();
          g.fillStyle = '#FFC72C'; rr(b.x - 62, b.y - 30, 124, 34, 10); g.fill();
          g.strokeStyle = '#D9A400'; g.lineWidth = 2; rr(b.x - 62, b.y - 30, 124, 34, 10); g.stroke();
          g.fillStyle = '#3B2A20'; g.font = '900 15px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText('🎁 加買儲蓄險？', b.x, b.y - 13);
        }
        // 浪
        const tg = target();
        g.textAlign = 'center'; g.textBaseline = 'middle';
        S.waves.forEach((w) => {
          // 浪花
          g.fillStyle = 'rgba(47,127,193,.55)';
          g.beginPath(); g.ellipse(w.x, w.y + 18, 54, 14, 0, Math.PI, 0); g.fill();
          g.fillStyle = 'rgba(255,255,255,.9)';
          for (let k = -2; k <= 2; k++) { g.beginPath(); g.arc(w.x + k * 20, w.y + 8 + Math.sin(S.t * 8 + k) * 2, 6, 0, Math.PI * 2); g.fill(); }
          // 事件卡
          g.font = '900 15px "Noto Sans TC",sans-serif';
          const tw2 = Math.max(84, g.measureText(w.n).width + 22);
          if (w === tg) {
            g.strokeStyle = '#FFC72C'; g.lineWidth = 5;
            rr(w.x - tw2 / 2 - 5, w.y - 47, tw2 + 10, 58, 14); g.stroke();
          }
          g.fillStyle = '#fff'; rr(w.x - tw2 / 2, w.y - 42, tw2, 48, 12); g.fill();
          g.font = '20px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
          g.fillStyle = '#3B2A20'; g.fillText(w.e, w.x, w.y - 28);
          g.font = '900 15px "Noto Sans TC",sans-serif'; g.fillText(w.n, w.x, w.y - 8);
        });
        // 擋下特效
        S.fx.forEach((f) => {
          const p = f.t / 0.5;
          g.globalAlpha = 1 - p; g.strokeStyle = f.c; g.lineWidth = 8 * (1 - p) + 2;
          g.beginPath(); g.arc(f.x, f.y - 18, 30 + p * 40, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1;
        });
        S.floats.forEach((f) => {
          g.globalAlpha = 1 - f.t / 0.9;
          g.font = '900 22px "Noto Sans TC",sans-serif';
          const y = f.y - f.t * 50;
          g.lineWidth = 5; g.strokeStyle = '#fff'; g.strokeText(f.txt, f.x, y);
          g.fillStyle = f.c; g.fillText(f.txt, f.x, y);
          g.globalAlpha = 1;
        });
      }

      function stop() {
        if (S.ended) return;
        S.ended = true; S.running = false;
        updateHud(); draw();
        later(end, 600);
      }

      function end() {
        const total = S.blocked + S.missed;
        const ratio = total ? S.blocked / total : 0;
        const taps = S.right + S.wrong;
        const acc = taps ? S.right / taps : 0;
        let stars;
        if (S.hearts <= 0) stars = ratio >= 0.5 && S.blocked >= 8 ? 1 : 0;
        else if (ratio >= 0.85 && acc >= 0.85 && S.overflow === 0 && S.bought === 0) stars = 3;
        else if (ratio >= 0.65) stars = 2;
        else stars = 1;
        const concepts = {
          'insurance-match': taps >= 4 && acc >= 0.75 && ratio >= 0.6,
          'premium-budget': S.overflow === 0 && taps >= 4,
        };
        if (S.boatSeen) concepts['protection-first'] = S.bought === 0;
        const first = S.bought ? '先保障再理財，儲蓄險等保障齊了再說。' : '先保障再理財：醫療、意外、重大傷病、壽險先補齊。';
        const summary = first + '常見建議保費約年收入一成內。對的風險要配對的保單。';
        ctx.finish({ stars, score: S.score, summary, concepts });
      }

      return {
        destroy() {
          alive = false;
          if (S) S.running = false;
          cancelAnimationFrame(raf);
          timers.forEach((t) => { clearTimeout(t); clearInterval(t); });
          timers.length = 0;
          window.removeEventListener('resize', resize);
          window.removeEventListener('keydown', onKey);
        },
      };
    },
  });
})();
