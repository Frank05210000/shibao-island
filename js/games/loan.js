/* 柴寶島 — 遊戲：還款橋梁疊疊樂 (貸款峽谷)
 * Concepts: 'equal-payment', 'equal-principal', 'debt-ratio', 'grace-period'
 *
 * 玩法：每一塊「月付積木」在峽谷上方左右滑動，點一下放下去，疊穩就往上蓋，
 * 疊滿 10 塊橋就通車。開局選「本息平均」（積木一樣大）或「本金平均」（先大後小）。
 * 月付超過家庭月收入 1/3 的積木會變紅、搖晃，比較難放。
 * 例子：房貸 500 萬、20 年、年利率 2.2%，前 2 年寬限期只繳利息。
 */
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.lb-wrap{position:absolute;inset:0;overflow:hidden;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;color:#3B2A20;-webkit-user-select:none;user-select:none;
  background:radial-gradient(circle at 90% 6%,#FFD9B8 0 64px,transparent 65px),radial-gradient(circle at 4% 44%,#FFE4E1 0 38px,transparent 39px),radial-gradient(rgba(200,120,70,.10) 1.5px,transparent 1.6px) 0 0/22px 22px,#FFF6EA}
.lb-wrap *{box-sizing:border-box}
.lb-scr{position:absolute;inset:0;display:none;flex-direction:column;padding:16px 18px 18px}
.lb-scr.on{display:flex}
.lb-tag{align-self:center;background:#D9322B;color:#fff;font-weight:700;font-size:15px;padding:4px 14px;border-radius:99px;letter-spacing:.05em}
.lb-story{font-size:17px;font-weight:700;color:#7A6252;text-align:center;margin:12px 0 0;line-height:1.5}
.lb-story b{color:#D9322B}
.lb-title{font-size:46px;font-weight:900;text-align:center;line-height:1.08;margin:8px 0 0}
.lb-title em{font-style:normal;color:#D9322B;display:block}
.lb-stage{position:relative;flex:1;min-height:110px}
.lb-stage>img,.lb-stage>.sb-emoji{position:absolute;left:50%;bottom:0;height:92%;max-height:230px;transform:translateX(-50%);filter:drop-shadow(0 10px 12px rgba(120,70,30,.2));animation:lb-bob 3s ease-in-out infinite;transform-origin:50% 100%;font-size:110px;line-height:1}
@keyframes lb-bob{0%,100%{transform:translateX(-50%) rotate(-2deg)}50%{transform:translateX(-50%) rotate(2deg) translateY(-5px)}}
.lb-big{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;background:#D9322B;color:#fff;font-family:inherit;font-weight:900;font-size:22px;line-height:1.2;padding:15px;border:0;border-radius:99px;cursor:pointer;
  box-shadow:0 6px 0 #A8221C,0 12px 22px rgba(217,50,43,.25);transition:transform .1s,box-shadow .1s;margin-top:10px}
.lb-big:active{transform:translateY(5px);box-shadow:0 1px 0 #A8221C}
.lb-chips{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin-top:12px}
.lb-chip{font-size:15px;font-weight:700;padding:3px 11px;border-radius:99px;background:#FFF1E3;color:#B5531F;border:1px solid #FFD9B8}
.lb-h2{font-size:30px;font-weight:900;text-align:center;margin:auto 0 0}
.lb-cards{display:grid;gap:10px;margin-top:14px}
.lb-card{display:flex;align-items:center;gap:12px;background:#FFFDF9;border-radius:16px;padding:10px 14px;font-weight:700;font-size:17px;line-height:1.4;box-shadow:0 4px 0 #FFE6CC;border:1px solid rgba(120,80,50,.14)}
.lb-ico{flex:none;width:58px;height:42px;position:relative;display:flex;align-items:center;justify-content:center}
.lb-blk{display:block;height:14px;border-radius:4px;background:#2F8F6B;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.lb-blk.red{background:#D9322B;animation:lb-shake .25s linear infinite}
.lb-blk.gold{background:#FFC72C}
@keyframes lb-shake{0%,100%{transform:translateX(-2px) rotate(-2deg)}50%{transform:translateX(2px) rotate(2deg)}}
.lb-tap{position:absolute;right:2px;bottom:-4px;width:20px;height:20px;border-radius:50%;background:rgba(217,50,43,.25);border:3px solid #D9322B;animation:lb-ping 1s ease-out infinite}
@keyframes lb-ping{0%{transform:scale(.6);opacity:1}100%{transform:scale(1.3);opacity:.2}}
.lb-col{display:flex;flex-direction:column-reverse;align-items:center;gap:3px}
.lb-pick-t{font-weight:900;font-size:20px;text-align:center;margin:18px 0 10px}
.lb-picks{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:auto}
.lb-pick{background:#fff;border:3px solid #FFC72C;border-radius:18px;padding:12px 6px 14px;box-shadow:0 5px 0 #E0A800;cursor:pointer;font-family:inherit;color:#3B2A20;display:flex;flex-direction:column;align-items:center;gap:6px;transition:transform .1s,box-shadow .1s}
.lb-pick:active{transform:translateY(4px);box-shadow:0 1px 0 #E0A800}
.lb-pick b{font-size:20px;font-weight:900}
.lb-pick span{font-size:15px;color:#7A6252;font-weight:700}
.lb-pick .lb-col{height:62px;justify-content:flex-start}
.lb-pick .lb-blk{height:9px}
.lb-game{padding:0}
.lb-cv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:pointer;display:block}
.lb-hud{position:absolute;left:10px;right:10px;top:10px;display:flex;justify-content:space-between;align-items:center;gap:6px;pointer-events:none}
.lb-pill{background:#fff;border-radius:99px;padding:5px 12px;font-weight:900;font-size:17px;box-shadow:0 3px 10px rgba(120,70,30,.12);white-space:nowrap}
.lb-pill.hurry{background:#D9322B;color:#fff}
.lb-inc{position:absolute;left:50%;top:54px;transform:translateX(-50%);background:rgba(255,255,255,.92);border-radius:99px;padding:4px 12px;font-weight:700;font-size:15px;white-space:nowrap;pointer-events:none;box-shadow:0 3px 10px rgba(120,70,30,.1)}
.lb-inc b{color:#D9322B}
.lb-combo{position:absolute;right:12px;top:92px;font-weight:900;font-size:22px;color:#D9322B;opacity:0;transition:opacity .2s;text-shadow:0 2px 0 #fff;pointer-events:none}
.lb-combo.on{opacity:1}
.lb-tip{position:absolute;left:10px;right:10px;bottom:14px;display:flex;gap:8px;align-items:flex-end;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s}
.lb-tip.on{opacity:1;transform:none}
.lb-tip>img,.lb-tip>.sb-emoji{width:54px;flex:none;font-size:40px}
.lb-tip p{margin:0;background:#fff;border-radius:16px 16px 16px 4px;padding:10px 12px;font-weight:900;font-size:16px;line-height:1.45;box-shadow:0 4px 14px rgba(120,70,30,.2)}
.lb-tip p em{font-style:normal;color:#D9322B}
.lb-cd{position:absolute;inset:0;display:grid;place-items:center;font-size:92px;font-weight:900;color:#D9322B;text-shadow:0 6px 0 #fff;pointer-events:none}
/* 手機版平台底部有一條固定的說明膠囊（約距底 88~112px），按鈕與提示避開它 */
@media (max-width:899px),(max-height:699px){.lb-scr{padding-bottom:122px}.lb-game{padding:0}.lb-tip{bottom:124px}}
@media (prefers-reduced-motion:reduce){.lb-wrap *{animation:none!important;transition:none!important}}
`;

  /* ---- 金融數字（固定例子，畫面上的數字都從這裡算） ---- */
  const LOAN = 5000000, RATE = 0.022 / 12, YEARS = 20, GRACE = 2, INCOME = 90000;
  const LIMIT = Math.round(INCOME / 3); // 30,000
  const N_AFTER = (YEARS - GRACE) * 12; // 216 期
  const INTEREST_ONLY = Math.round(LOAN * RATE); // 9,167
  const EQ_PAY = Math.round(LOAN * RATE / (1 - Math.pow(1 + RATE, -N_AFTER))); // ≈ 28,055
  const PRIN = LOAN / N_AFTER; // 每月還本 ≈ 23,148
  const YEAR_LIST = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19];

  function buildBlocks(mode) {
    return YEAR_LIST.map((y) => {
      if (y <= GRACE) return { year: y, pay: INTEREST_ONLY, grace: true };
      if (mode === 'eq') return { year: y, pay: EQ_PAY };
      const m = (y - GRACE - 1) * 12;
      return { year: y, pay: Math.round(PRIN + (LOAN - PRIN * m) * RATE) };
    });
  }
  const fmt = (n) => Math.round(n).toLocaleString('zh-TW');

  SB.registerGame({
    id: 'loan',
    island: 'loan',
    title: '還款橋梁疊疊樂',
    subtitle: '一個月一塊，疊出回家的橋',
    minutes: 1,
    mount(root, ctx) {
      SB.css('gp-loan', CSS);
      const diff = Math.max(1, Math.min(3, ctx.difficulty || 1));
      const DURATION = 50;
      const timers = [];
      let raf = 0, alive = true;
      const later = (fn, ms) => { const t = setTimeout(() => { if (alive) fn(); }, ms); timers.push(t); return t; };

      /* ---------- 音效 ---------- */
      let actx = null;
      function beep(f, t = 0.12, type = 'sine', vol = 0.08) {
        try {
          actx = actx || new (window.AudioContext || window.webkitAudioContext)();
          const o = actx.createOscillator(), g = actx.createGain();
          o.type = type; o.frequency.value = f; g.gain.value = vol;
          o.connect(g); g.connect(actx.destination);
          g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t);
          o.start(); o.stop(actx.currentTime + t);
        } catch (e) { /* 沒有音效也能玩 */ }
      }

      /* ---------- DOM ---------- */
      const h = SB.h;
      const wrap = h('div', { class: 'lb-wrap' });
      root.append(wrap);

      const blk = (w, cls) => h('i', { class: 'lb-blk ' + (cls || ''), style: { width: w + 'px' } });

      const intro = h('section', { class: 'lb-scr on' },
        h('span', { class: 'lb-tag' }, '貸款峽谷'),
        h('p', { class: 'lb-story', html: `柴寶家買房，房貸 <b>500 萬</b>，<br>要一塊一塊疊成回家的橋！` }),
        h('h1', { class: 'lb-title' }, '還款橋梁', h('em', null, '疊疊樂')),
        h('div', { class: 'lb-stage' }, SB.img('shiba-wave', '柴寶揮手')),
        h('button', { class: 'lb-big', onclick: () => { beep(660); show(rules); } }, '開始搭橋 ▶'),
        h('div', { class: 'lb-chips' }, h('span', { class: 'lb-chip' }, '⏱ 50 秒'), h('span', { class: 'lb-chip' }, '👆 點一下放積木')));

      const rules = h('section', { class: 'lb-scr' },
        h('h2', { class: 'lb-h2' }, '怎麼玩？'),
        h('div', { class: 'lb-cards' },
          h('div', { class: 'lb-card' }, h('span', { class: 'lb-ico' }, blk(46), h('span', { class: 'lb-tap' })), '對準下面那塊，點一下放下'),
          h('div', { class: 'lb-card' }, h('span', { class: 'lb-ico' }, blk(50, 'red')), '月付超過收入 1/3，會變紅搖晃'),
          h('div', { class: 'lb-card' }, h('span', { class: 'lb-ico' }, blk(24, 'gold')), '寬限期很輕，之後會變重')),
        h('p', { class: 'lb-pick-t' }, '選一種還法開工'),
        h('div', { class: 'lb-picks' },
          h('button', { class: 'lb-pick', onclick: () => begin('eq') },
            h('span', { class: 'lb-col' }, blk(56), blk(56), blk(56), blk(56), blk(22, 'gold')),
            h('b', null, '本息平均'), h('span', null, '每月一樣多')),
          h('button', { class: 'lb-pick', onclick: () => begin('pr') },
            h('span', { class: 'lb-col' }, blk(44), blk(52), blk(60, 'red'), blk(66, 'red'), blk(22, 'gold')),
            h('b', null, '本金平均'), h('span', null, '先多後少'))));

      const cv = h('canvas', { class: 'lb-cv', 'aria-label': '遊戲畫面：點一下把月付積木放下去' });
      const elHearts = h('span', { class: 'lb-pill' }, '❤️❤️❤️');
      const elCount = h('span', { class: 'lb-pill' }, '0 / 10');
      const elTime = h('span', { class: 'lb-pill' }, '⏱ 50');
      const elCombo = h('div', { class: 'lb-combo' });
      const elTipTxt = h('p');
      const elTip = h('div', { class: 'lb-tip' }, SB.img('shiba-think', ''), elTipTxt);
      const elCd = h('div', { class: 'lb-cd' });
      const game = h('section', { class: 'lb-scr lb-game' }, cv,
        h('div', { class: 'lb-hud' }, elHearts, elCount, elTime),
        h('div', { class: 'lb-inc', html: `月收入 ${fmt(INCOME)}｜1/3 = <b>${fmt(LIMIT)}</b>` }),
        elCombo, elTip, elCd);
      wrap.append(intro, rules, game);

      function show(s) { [intro, rules, game].forEach((x) => x.classList.toggle('on', x === s)); }

      /* ---------- 圖 ---------- */
      const imgCheer = new Image(); imgCheer.src = 'assets/img/shiba-cheer.png';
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

      /* ---------- 狀態 ---------- */
      const BH = 34, BASE_H = 26;
      let S = null;
      wrap._state = () => S; // 測試用（不掛 window）

      function maxW() { return Math.min(W * 0.5, 220); }
      function wOf(pay) { return Math.max(100, pay / 32400 * maxW()); }
      function groundY() { return H - (window.innerWidth < 900 || window.innerHeight < 700 ? 128 : 46); }
      function sy(wy) { return groundY() - wy + S.cam; } // world→screen

      function begin(mode) {
        beep(880, 0.15, 'triangle');
        S = {
          mode, blocks: buildBlocks(mode), idx: 0, placed: [], hearts: 3, time: DURATION, score: 0,
          combo: 0, best: 0, cam: 0, state: 'wait', cur: null, falling: [], floats: [],
          seen: {}, tipT: 0, last: 0, hurt: 0, redFalls: 0, redTotal: 0, postGraceOk: null,
          endT: 0, walk: 0, t: 0, done: false,
        };
        show(game); resize();
        S.baseX = W / 2;
        updateHud(); spawn(); draw();
        let n = 3; elCd.textContent = n; beep(520);
        const iv = setInterval(() => {
          if (!alive) return clearInterval(iv);
          n--;
          if (n > 0) { elCd.textContent = n; beep(520); return; }
          clearInterval(iv); elCd.textContent = '開工！'; beep(880, 0.2);
          later(() => { elCd.textContent = ''; }, 500);
          S.state = 'slide'; S.last = 0; raf = requestAnimationFrame(loop);
        }, 600);
        timers.push(iv);
      }

      function topWorld() { return BASE_H + S.placed.length * BH; }
      function topX() { return S.placed.length ? S.placed[S.placed.length - 1].x : S.baseX; }
      function topW() { return S.placed.length ? S.placed[S.placed.length - 1].w : maxW() * 0.9; }

      function spawn() {
        const b = S.blocks[S.idx];
        const w = wOf(b.pay);
        const red = b.pay > LIMIT;
        const fromLeft = Math.random() < 0.5;
        S.cur = { ...b, w, red, x: fromLeft ? w / 2 + 8 : W - w / 2 - 8, dir: fromLeft ? 1 : -1, wy: 0, vy: 0, shake: 0 };
        if (red) S.redTotal++;
        // 第一次遇到某種積木，柴寶說一句
        if (b.grace) tip('grace', `寬限期只繳利息，月付才 <em>${fmt(INTEREST_ONLY)}</em> 元`);
        else if (S.idx === 1) tip('after', `寬限期結束要還本金，月付跳到 <em>${fmt(b.pay)}</em>！`);
        else if (red) tip('red', `月付超過收入 1/3（<em>${fmt(LIMIT)}</em>）太吃緊！`);
        else if (S.mode === 'pr') tip('pr', `本金平均：每月固定還本 <em>${fmt(PRIN)}</em>，利息越繳越少`);
        else tip('eq', `本息平均：每月都繳 <em>${fmt(b.pay)}</em>，好規劃`);
      }

      function tip(key, html) {
        if (S.seen[key]) return;
        S.seen[key] = true;
        elTipTxt.innerHTML = html;
        elTip.classList.add('on'); S.tipT = 1.9;
      }

      function updateHud() {
        elHearts.textContent = '❤️'.repeat(Math.max(0, S.hearts)) + '🤍'.repeat(3 - Math.max(0, S.hearts));
        elCount.textContent = `🧱 ${S.placed.length} / ${S.blocks.length}`;
        const t = Math.ceil(S.time);
        elTime.textContent = '⏱ ' + t;
        elTime.classList.toggle('hurry', t <= 10);
        elCombo.textContent = '✨ 完美 ×' + S.combo;
        elCombo.classList.toggle('on', S.combo >= 2);
      }

      function floatText(x, wy, txt, c) { S.floats.push({ x, wy, txt, c, t: 0 }); }

      function drop() {
        if (!S || S.state !== 'slide') return;
        S.state = 'drop';
        S.cur.vy = 0;
        beep(420, 0.06, 'square', 0.04);
      }

      function land() {
        const c = S.cur;
        const dx = c.x - topX();
        // 偏太多就放不穩：容許範圍＝較窄那塊寬度的一定比例（難度越高越嚴）
        const tol = Math.min(topW(), c.w) * [0, 0.34, 0.29, 0.24][diff];
        const perfectTol = [0, 9, 7, 6][diff];
        if (Math.abs(dx) > tol) {
          // 沒放穩：掉進峽谷
          S.falling.push({ ...c, rot: 0, vr: Math.sign(dx || 1) * 3, vx: Math.sign(dx || 1) * 90 });
          S.hearts--; S.combo = 0; S.hurt = 0.7;
          if (c.red) S.redFalls++;
          if (S.idx === 1) S.postGraceOk = false;
          floatText(c.x, c.wy + BH, '掉下去了！', '#D9322B');
          beep(160, 0.3, 'sawtooth', 0.07);
          if (navigator.vibrate) navigator.vibrate(60);
          tip('fall', '差一點！要<em>對準</em>下面那塊再點');
          updateHud();
          if (S.hearts <= 0) { S.state = 'over'; later(end, 700); return; }
          S.state = 'wait';
          later(() => { spawn(); S.state = 'slide'; }, 550);
          return;
        }
        let x = c.x, gain = Math.round(100 - 50 * Math.abs(dx) / tol), label = '+' + gain, col = '#2F8F6B';
        if (Math.abs(dx) <= perfectTol) {
          x = topX(); S.combo++; S.best = Math.max(S.best, S.combo);
          gain = 100 + 50 * Math.min(S.combo, 4); label = '完美！+' + gain; col = '#B5531F';
          beep(660 + S.combo * 60, 0.14, 'triangle', 0.09);
        } else {
          S.combo = 0;
          beep(520, 0.1, 'triangle', 0.07);
        }
        if (S.idx === 1 && S.postGraceOk === null) S.postGraceOk = true;
        S.score += gain;
        S.placed.push({ ...c, x, settle: c.red ? 1 : 0.3 });
        floatText(x, topWorld() + 10, label, col);
        S.idx++;
        updateHud();
        if (S.idx >= S.blocks.length) {
          S.state = 'bridge'; S.walk = 0;
          S.score += Math.ceil(S.time) * 10;
          beep(660, 0.15); later(() => beep(990, 0.3), 150);
          return;
        }
        S.state = 'wait';
        later(() => { spawn(); S.state = 'slide'; }, 220);
      }

      function loop(ts) {
        if (!alive || !S) return;
        const dt = Math.min(0.05, (ts - (S.last || ts)) / 1000); S.last = ts;
        S.t += dt;
        if (S.state === 'slide' || S.state === 'drop' || S.state === 'wait') {
          S.time -= dt;
          if (S.time <= 0) { S.time = 0; S.state = 'over'; updateHud(); later(end, 300); }
        }
        if (Math.ceil(S.time) !== Math.ceil(S.time + dt)) updateHud();
        if (S.tipT > 0) { S.tipT -= dt; if (S.tipT <= 0) elTip.classList.remove('on'); }
        if (S.hurt > 0) S.hurt -= dt;

        const c = S.cur;
        const sliderWorld = topWorld() + 96;
        if (c && S.state === 'slide') {
          const speed = (W * [0, 0.62, 0.78, 0.95][diff]) * (c.red ? 1.3 : 1) * (1 + S.idx * 0.025);
          c.x += c.dir * speed * dt;
          const lo = c.w / 2 + 6, hi = W - c.w / 2 - 6;
          if (c.x < lo) { c.x = lo; c.dir = 1; }
          if (c.x > hi) { c.x = hi; c.dir = -1; }
          c.wy = sliderWorld;
          c.shake = c.red ? Math.sin(S.t * 32) * (2 + diff) : 0;
        } else if (c && S.state === 'drop') {
          c.vy += 2800 * dt;
          c.wy -= c.vy * dt;
          if (c.wy <= topWorld()) { c.wy = topWorld(); S.state = 'landing'; land(); }
        }
        // 相機：讓滑動積木一直在 HUD 下方
        const want = Math.max(0, sliderWorld + BH - (groundY() - 120));
        S.cam += (want - S.cam) * Math.min(1, dt * 5);

        for (let i = S.falling.length - 1; i >= 0; i--) {
          const f = S.falling[i];
          f.vy += 1600 * dt; f.wy -= f.vy * dt; f.x += f.vx * dt; f.rot += f.vr * dt;
          if (sy(f.wy) > H + 120) S.falling.splice(i, 1);
        }
        S.placed.forEach((p) => { if (p.settle > 0) p.settle = Math.max(0, p.settle - dt * 0.8); });
        for (let i = S.floats.length - 1; i >= 0; i--) { S.floats[i].t += dt; if (S.floats[i].t > 0.9) S.floats.splice(i, 1); }

        if (S.state === 'bridge') {
          S.walk += dt / 1.8;
          if (S.walk >= 1 && !S.done) { S.done = true; later(end, 350); }
        }
        draw();
        raf = requestAnimationFrame(loop);
      }

      function rr(x, y, w, hh, r) {
        g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r);
        g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
      }

      function drawBlock(b, x, wy, shake, rot) {
        const y = sy(wy) - BH;
        const col = b.grace ? '#FFC72C' : b.red ? '#D9322B' : '#2F8F6B';
        const dark = b.grace ? '#D9A400' : b.red ? '#A8221C' : '#20664C';
        g.save();
        g.translate(x + (shake || 0), y + BH / 2);
        if (rot) g.rotate(rot);
        g.fillStyle = dark; rr(-b.w / 2, -BH / 2 + 4, b.w, BH - 2, 7); g.fill();
        g.fillStyle = col; rr(-b.w / 2, -BH / 2, b.w, BH - 4, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.22)'; rr(-b.w / 2 + 5, -BH / 2 + 3, b.w - 10, 5, 3); g.fill();
        g.fillStyle = b.grace ? '#3B2A20' : '#fff';
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = '900 15px "Noto Sans TC",sans-serif';
        const txt = b.grace ? `寬限 ${fmt(b.pay)}` : `第${b.year}年 ${fmt(b.pay)}`;
        g.fillText(txt, 0, -1);
        g.restore();
      }

      function draw() {
        if (!S || !W) return;
        g.clearRect(0, 0, W, H);
        const deckWorld = BASE_H + S.blocks.length * BH;
        const cliffW = Math.max(26, W * 0.1);
        // 遠山
        g.fillStyle = '#FBE3C8';
        g.beginPath(); g.moveTo(0, sy(deckWorld * 0.7)); g.lineTo(W * 0.3, sy(deckWorld + 60)); g.lineTo(W * 0.6, sy(deckWorld * 0.8));
        g.lineTo(W * 0.85, sy(deckWorld + 30)); g.lineTo(W, sy(deckWorld * 0.6)); g.lineTo(W, H); g.lineTo(0, H); g.fill();
        // 河
        g.fillStyle = '#9ED3E6'; g.fillRect(0, sy(0) - 4, W, H);
        g.fillStyle = 'rgba(255,255,255,.5)';
        for (let i = 0; i < 6; i++) { const wx = ((S.t * 30 + i * 80) % (W + 80)) - 40; g.fillRect(wx, sy(0) + 14 + (i % 2) * 12, 34, 3); }
        // 懸崖
        [[0, cliffW], [W - cliffW, cliffW]].forEach(([x, w]) => {
          g.fillStyle = '#C98B5B'; g.fillRect(x, sy(deckWorld), w, H);
          g.fillStyle = '#B47547';
          for (let k = 1; k < 6; k++) g.fillRect(x, sy(deckWorld - k * 60), w, 6);
          g.fillStyle = '#6DBB6F'; g.fillRect(x, sy(deckWorld) - 6, w, 10);
        });
        // 橋墩
        g.fillStyle = '#8C7B6B'; rr(S.baseX - maxW() * 0.45, sy(BASE_H), maxW() * 0.9, BASE_H + 8, 6); g.fill();
        g.fillStyle = '#A89685'; rr(S.baseX - maxW() * 0.45, sy(BASE_H), maxW() * 0.9, 8, 4); g.fill();
        // 已放好的積木
        S.placed.forEach((p, i) => {
          const wob = p.settle > 0 ? Math.sin(S.t * 26 + i) * p.settle * 0.06 : 0;
          drawBlock(p, p.x, BASE_H + i * BH, 0, wob);
        });
        // 掉落中的積木
        S.falling.forEach((f) => drawBlock(f, f.x, f.wy, 0, f.rot));
        // 目前的積木
        const c = S.cur;
        if (c && (S.state === 'slide' || S.state === 'drop')) {
          if (S.state === 'slide') {
            // 吊繩
            g.strokeStyle = 'rgba(59,42,32,.35)'; g.lineWidth = 2;
            g.beginPath(); g.moveTo(c.x, 0); g.lineTo(c.x, sy(c.wy) - BH); g.stroke();
            // 收入 1/3 虛線框
            const lw = wOf(LIMIT);
            g.setLineDash([6, 5]); g.strokeStyle = c.red ? '#D9322B' : 'rgba(47,143,107,.6)'; g.lineWidth = 2;
            rr(c.x - lw / 2, sy(c.wy) - BH - 5, lw, BH + 6, 9); g.stroke(); g.setLineDash([]);
            // 對準輔助線
            g.strokeStyle = 'rgba(59,42,32,.12)'; g.setLineDash([3, 6]);
            g.beginPath(); g.moveTo(c.x, sy(c.wy)); g.lineTo(c.x, sy(topWorld())); g.stroke(); g.setLineDash([]);
          }
          drawBlock(c, c.x, c.wy, c.shake, c.red ? Math.sin(S.t * 20) * 0.05 : 0);
        }
        // 柴寶在左邊懸崖上；完成時走過橋
        const img = S.hurt > 0 ? imgOops : imgCheer;
        const ih = 64, iw = ih * ((img.naturalWidth / img.naturalHeight) || 0.8);
        let px = cliffW * 0.5 + 10;
        if (S.state === 'bridge' || S.done) {
          // 橋面
          g.fillStyle = '#8B5A33'; g.fillRect(0, sy(deckWorld) - 8, W, 10);
          g.fillStyle = '#D9322B'; for (let x = 6; x < W; x += 26) g.fillRect(x, sy(deckWorld) - 26, 4, 18);
          g.fillRect(0, sy(deckWorld) - 28, W, 4);
          px = cliffW * 0.5 + 10 + (W - cliffW - 20) * Math.min(1, S.walk);
          g.font = '900 30px "Noto Sans TC",sans-serif'; g.textAlign = 'center';
          g.lineWidth = 6; g.strokeStyle = '#fff'; g.strokeText('橋梁通車！', W / 2, sy(deckWorld) - 96);
          g.fillStyle = '#D9322B'; g.fillText('橋梁通車！', W / 2, sy(deckWorld) - 96);
        }
        if (img.complete && img.naturalWidth) {
          const bob = Math.sin(S.t * 6) * 2;
          g.drawImage(img, Math.min(W - iw / 2, Math.max(iw / 2 - 10, px)) - iw / 2, sy(deckWorld) - ih - 4 + bob, iw, ih);
        }
        // 飄字
        g.textAlign = 'center'; g.textBaseline = 'middle';
        S.floats.forEach((f) => {
          g.globalAlpha = 1 - f.t / 0.9;
          g.font = '900 22px "Noto Sans TC",sans-serif';
          const y = sy(f.wy) - 20 - f.t * 50;
          g.lineWidth = 5; g.strokeStyle = '#fff'; g.strokeText(f.txt, f.x, y);
          g.fillStyle = f.c; g.fillText(f.txt, f.x, y);
          g.globalAlpha = 1;
        });
      }

      window.addEventListener('keydown', onKey);
      function onKey(e) {
        if (!game.classList.contains('on')) return;
        if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); drop(); }
      }
      cv.addEventListener('pointerdown', (e) => { e.preventDefault(); drop(); });

      function end() {
        if (!alive) return;
        const n = S.blocks.length, placed = S.placed.length, completed = placed === n;
        const stars = completed ? (S.hearts >= 2 ? 3 : 2) : placed >= 5 ? 1 : 0;
        const concepts = {};
        if (S.mode === 'eq') concepts['equal-payment'] = completed;
        else concepts['equal-principal'] = completed;
        concepts['debt-ratio'] = completed && S.redFalls <= 1;
        if (placed >= 1) concepts['grace-period'] = S.postGraceOk === true;
        const first = S.mode === 'eq'
          ? '本息平均每月一樣多，好規劃但總利息較多。'
          : '本金平均先多後少，總利息較少但前期較重。';
        const summary = first + '常見建議月付別超過收入 1/3。寬限期只繳利息，之後月付會變高。';
        ctx.finish({ stars, score: S.score, summary, concepts });
      }

      return {
        destroy() {
          alive = false;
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
