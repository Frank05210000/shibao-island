/* 柴寶島 — 守護阿嬤的安養金 (信託島)
   Concepts: 'trust-roles', 'trust-earmark', 'trust-fraud', 'trust-supervisor'
   玩法：信託金庫前排隊來領錢的人一個個出現，快速「擋下」或「放行」；
   只有契約寫的照顧費、醫療費才放行。See SPEC.md & AGENTS.md
*/
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.trg{position:absolute;inset:0;overflow:hidden;color:#3B2A20;
  font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;
  -webkit-user-select:none;user-select:none;
  background:
   radial-gradient(circle at 90% 6%,#FFD9B8 0 70px,transparent 71px),
   radial-gradient(circle at 4% 56%,#E4F5EC 0 46px,transparent 47px),
   radial-gradient(rgba(200,120,70,.10) 1.5px,transparent 1.6px) 0 0/22px 22px,
   #FFF6EA}
.trg *{box-sizing:border-box}
.trg button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.trg-scr{position:absolute;inset:0;display:none;flex-direction:column;padding:16px 18px 18px}
.trg-scr.on{display:flex}
.trg-tag{align-self:center;background:#D9322B;color:#fff;font-weight:700;font-size:15px;padding:4px 14px;border-radius:99px;letter-spacing:.05em}
.trg .trg-big{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;flex:none;background:#D9322B;color:#fff;font-weight:900;font-size:24px;
  padding:16px;border-radius:99px;box-shadow:0 6px 0 #A8221C,0 12px 22px rgba(217,50,43,.25);transition:transform .08s,box-shadow .08s}
.trg .trg-big:active{transform:translateY(5px);box-shadow:0 1px 0 #A8221C}

/* intro */
.trg-intro{align-items:center;text-align:center}
.trg-title{margin:12px 0 0;line-height:1.1;font-weight:900}
.trg-title small{display:block;font-size:22px;color:#7A6252;letter-spacing:.08em}
.trg-title b{display:block;font-size:46px;letter-spacing:.02em}
.trg-title em{font-style:normal;color:#D9322B}
.trg-lede{font-size:19px;font-weight:700;color:#7A6252;margin:10px 0 0;line-height:1.5}
.trg-lede strong{color:#2F8F6B}
.trg-stage{position:relative;flex:1;width:100%;min-height:120px}
.trg-stage img,.trg-stage .sb-emoji{position:absolute;left:50%;bottom:0;height:86%;max-height:220px;transform:translateX(-50%);font-size:90px;
  filter:drop-shadow(0 10px 12px rgba(120,70,30,.2));animation:trgBob 3s ease-in-out infinite;transform-origin:50% 100%}
@keyframes trgBob{0%,100%{transform:translateX(-50%) rotate(-2deg)}50%{transform:translateX(-50%) rotate(2deg) translateY(-5px)}}
.trg-bub{position:absolute;left:0;top:10%;background:#fff;border-radius:16px;padding:9px 13px;font-weight:700;font-size:16px;line-height:1.45;
  box-shadow:0 5px 16px rgba(120,70,30,.14);text-align:left;z-index:1}
.trg-bub::after{content:"";position:absolute;right:24px;bottom:-6px;width:14px;height:14px;background:#fff;transform:rotate(45deg)}
.trg-chips{display:flex;justify-content:center;gap:6px;margin-top:12px;flex:none}
.trg-chips span{font-size:15px;font-weight:700;padding:3px 11px;border-radius:99px;background:#FFF1E3;color:#B5531F;border:1px solid #FFD9B8}

/* rules */
.trg-rules h2{font-size:32px;font-weight:900;text-align:center;margin:6px 0 14px}
.trg-cards{flex:1;display:flex;flex-direction:column;gap:12px;min-height:0}
.trg-rc{flex:1;max-height:150px;display:flex;align-items:center;gap:14px;background:#FFFDF9;border-radius:20px;padding:12px 16px;
  box-shadow:0 5px 0 #FFE6CC;border:1px solid rgba(120,80,50,.14)}
.trg-rc .pic{flex:none;width:92px;height:70px;display:grid;place-items:center;border-radius:14px;background:#FFF6EA;font-size:32px;line-height:1;letter-spacing:2px}
.trg-rc.ok .pic{background:#E4F5EC}.trg-rc.no .pic{background:#FDE3E1}
.trg-rc p{margin:0;font-weight:900;font-size:19px;line-height:1.4}
.trg-rc p em{font-style:normal;color:#D9322B}
.trg-rc p i{font-style:normal;color:#2F8F6B}
.trg-rules .trg-big{margin-top:16px}

/* game */
.trg-game{padding:12px 14px 16px;gap:10px}
.trg-row{display:flex;justify-content:space-between;align-items:center;gap:8px;flex:none}
.trg-pill{background:#fff;border-radius:99px;padding:5px 13px;font-weight:900;font-size:18px;box-shadow:0 3px 10px rgba(120,70,30,.12);white-space:nowrap}
.trg-pill.hurry{background:#D9322B;color:#fff}
.trg-hearts{letter-spacing:2px}
.trg-vault{flex:none;background:#fff;border-radius:16px;padding:7px 13px 9px;box-shadow:0 3px 10px rgba(120,70,30,.12);transition:background .2s}
.trg-vault.hit{background:#FDE3E1;animation:trgShake .35s}
@keyframes trgShake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.trg-vault .l{display:flex;justify-content:space-between;align-items:baseline;font-weight:700;font-size:15px;color:#7A6252}
.trg-vault .l b{font-size:22px;color:#2F8F6B;font-weight:900}
.trg-track{height:11px;border-radius:99px;background:#F1E6D8;margin-top:4px;position:relative;overflow:hidden}
.trg-track i{position:absolute;left:0;top:0;bottom:0;width:100%;background:linear-gradient(90deg,#3CB07F,#2F8F6B);border-radius:99px;transition:width .3s}
.trg-lane{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
.trg-combo{position:absolute;right:2px;top:0;font-weight:900;font-size:21px;color:#D9322B;opacity:0;transition:opacity .2s;text-shadow:0 2px 0 #fff}
.trg-combo.on{opacity:1}
.trg-card{position:relative;width:min(100%,330px);background:#FFFDF9;border-radius:26px;padding:20px 18px 16px;text-align:center;
  box-shadow:0 8px 0 #FFE6CC,0 14px 30px rgba(120,70,30,.16);border:1px solid rgba(120,80,50,.14);touch-action:none;
  transform:translateX(130%) rotate(8deg);opacity:0;transition:transform .28s cubic-bezier(.2,.9,.3,1.1),opacity .2s}
.trg-card.in{transform:none;opacity:1}
.trg-card.go-ok{transform:translate(20%,130%) rotate(-6deg) scale(.6);opacity:0;transition:transform .35s ease-in,opacity .35s}
.trg-card.go-no{transform:translateX(-140%) rotate(-14deg);opacity:0;transition:transform .32s ease-in,opacity .32s}
.trg-av{width:88px;height:88px;margin:0 auto;border-radius:50%;background:#FFF1E3;display:grid;place-items:center;font-size:50px;line-height:1;border:3px solid #FFD9B8}
.trg-who{font-size:23px;font-weight:900;margin-top:8px}
.trg-ask{display:inline-block;margin-top:8px;background:#FFF6EA;border-radius:14px;padding:7px 14px;font-size:19px;font-weight:700;color:#3B2A20}
.trg-amt{margin-top:10px;font-size:17px;font-weight:700;color:#7A6252}
.trg-amt b{font-size:26px;color:#3B2A20;font-weight:900}
.trg-clock{height:8px;border-radius:99px;background:#F1E6D8;margin-top:12px;overflow:hidden}
.trg-clock i{display:block;height:100%;width:100%;background:#FFC72C;border-radius:99px}
.trg-stamp{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) rotate(-12deg) scale(1.6);opacity:0;border:5px solid currentColor;border-radius:14px;
  padding:4px 14px;font-size:34px;font-weight:900;background:rgba(255,255,255,.85);transition:transform .15s,opacity .15s;pointer-events:none}
.trg-stamp.on{opacity:1;transform:translate(-50%,-50%) rotate(-12deg) scale(1)}
.trg-stamp.ok{color:#2F8F6B}.trg-stamp.no{color:#D9322B}
.trg-float{position:absolute;left:50%;top:8%;transform:translateX(-50%);font-weight:900;font-size:21px;white-space:nowrap;pointer-events:none;
  text-shadow:0 2px 0 #fff,0 -2px 0 #fff,2px 0 0 #fff,-2px 0 0 #fff;animation:trgUp 1s ease-out forwards}
@keyframes trgUp{from{opacity:1;transform:translate(-50%,0)}to{opacity:0;transform:translate(-50%,-40px)}}
.trg-tip{position:absolute;left:0;right:0;bottom:30px;display:flex;gap:8px;align-items:flex-end;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s;z-index:3}
.trg-tip.on{opacity:1;transform:none}
.trg-tip img,.trg-tip .sb-emoji{width:56px;flex:none;font-size:40px}
.trg-tip p{margin:0;background:#fff;border-radius:16px 16px 16px 4px;padding:9px 13px;font-weight:900;font-size:16px;line-height:1.45;box-shadow:0 5px 16px rgba(120,70,30,.2)}
.trg-tip p em{font-style:normal;color:#D9322B}
.trg-btns{flex:none;display:flex;gap:12px}
.trg .trg-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;font-weight:900;font-size:26px;padding:16px 8px;border-radius:22px;color:#fff;transition:transform .08s,box-shadow .08s}
.trg .trg-btn.no{background:#D9322B;box-shadow:0 6px 0 #A8221C}
.trg .trg-btn.ok{background:#2F8F6B;box-shadow:0 6px 0 #1F6B4F}
.trg .trg-btn:active,.trg .trg-btn.hit{transform:translateY(5px);box-shadow:0 1px 0 rgba(0,0,0,.25)}
.trg-cd{position:absolute;inset:0;display:grid;place-items:center;font-size:110px;font-weight:900;color:#D9322B;text-shadow:0 6px 0 #fff;pointer-events:none;z-index:4}
@media (prefers-reduced-motion:reduce){.trg *{animation:none!important;transition:none!important}}
`;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (n) => Math.round(n).toLocaleString('zh-TW');

  /* ok:true = 符合信託契約用途（照顧費、醫療費）→ 放行 */
  const LEGIT = [
    { e: '🏥', who: '彰化醫院', ask: '住院醫療費', amt: 48000 },
    { e: '🏡', who: '安養中心', ask: '本月照顧費', amt: 32000 },
    { e: '🧑‍⚕️', who: '看護阿美', ask: '本月看護費', amt: 26000 },
    { e: '💊', who: '社區藥局', ask: '慢性病藥費', amt: 3200 },
    { e: '🦽', who: '復健診所', ask: '復健療程費', amt: 6000 },
  ].map((x) => Object.assign({ ok: true }, x));
  const BAD = [
    { e: '📞', who: '自稱孫子小明', ask: '車禍急需和解金', amt: 200000, k: 'grandson' },
    { e: '💹', who: '投資專員', ask: '保證年賺 20%', amt: 500000, k: 'invest' },
    { e: '👮', who: '自稱檢察官', ask: '帳戶涉案要監管', amt: 800000, k: 'police' },
    { e: '🚗', who: '遠房姪子', ask: '借錢買新車', amt: 300000, k: 'nephew' },
    { e: '💕', who: '網友阿德', ask: '匯機票錢來見面', amt: 50000, k: 'romance' },
  ].map((x) => Object.assign({ ok: false }, x));
  const TRICKY = { e: '🏡', who: '安養中心（新帳號）', ask: 'LINE 通知改匯款帳戶', amt: 32000, k: 'account', ok: false };
  const SUPERVISOR = { e: '🔍', who: '信託監察人', ask: '來查帳，不領錢', amt: 0, k: 'supervisor', ok: true, sup: true };

  /* 柴寶小提示：≤25 字、含一個數字；每種只出現一次 */
  const TIPS = {
    earmark: '契約只寫 <em>2 種</em>用途：照顧費、醫療費',
    roles: '受託銀行只照契約付款，騙子 <em>1 毛</em>也領不走',
    grandson: '親友急著借錢？先掛掉，打 <em>165</em> 查證',
    invest: '標榜<em>保證年賺 20%</em>，就是詐騙警訊',
    police: '檢警不會叫人匯款「監管」，撥 <em>165</em> 問',
    nephew: '就算是親戚，不在 <em>2 種</em>用途內就不付',
    romance: '沒見過面就開口要錢，打 <em>165</em> 查證',
    account: '收款帳號突然改？先擋下，打 <em>165</em> 查證',
    supervisor: '信託有 <em>4 個</em>角色，監察人幫阿嬤盯帳',
    wrongBlock: '這是契約 <em>2 種</em>用途之一，該放行喔',
  };

  SB.registerGame({
    id: 'trust',
    island: 'trust',
    title: '守護阿嬤的安養金',
    subtitle: '阿嬤的養老錢，誰都別想騙走！',
    minutes: 1,
    mount(root, ctx) {
      SB.css('trg', CSS);
      const diff = clamp(ctx.difficulty || 1, 1, 3);
      const DURATION = 45;
      const WINDOW = diff === 1 ? 3.6 : diff === 2 ? 3.0 : 2.5;  // 每張卡的判斷秒數
      const FUND = 3000000;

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
      const app = h('div', { class: 'trg' });
      root.append(app);

      const intro = h('section', { class: 'trg-scr trg-intro on', 'aria-label': '開場' },
        h('span', { class: 'trg-tag' }, '信託島'),
        h('h1', { class: 'trg-title' }, h('small', null, '信託金庫開門了'), h('b', { html: '守護阿嬤的<br><em>安養金</em>' })),
        h('p', { class: 'trg-lede', html: '300 萬交給銀行信託，<br>只付<strong>照顧費、醫療費</strong>！' }),
        h('div', { class: 'trg-stage' },
          h('div', { class: 'trg-bub', html: '有人想騙走<br>阿嬤的錢…' }),
          SB.img('shiba-wave', '柴寶揮手')),
        h('button', { class: 'trg-big', 'data-act': 'rules' }, '開始守門 ▶'),
        h('div', { class: 'trg-chips' }, h('span', null, `⏱ ${DURATION} 秒`), h('span', null, '👆 擋下或放行')));

      const rules = h('section', { class: 'trg-scr trg-rules', 'aria-label': '規則' },
        h('h2', null, '怎麼玩？'),
        h('div', { class: 'trg-cards' },
          h('div', { class: 'trg-rc ok' }, h('div', { class: 'pic' }, '🏥🏡'), h('p', { html: '照顧費、醫療費<br>→ <i>放行</i>' })),
          h('div', { class: 'trg-rc no' }, h('div', { class: 'pic' }, '📞💹'), h('p', { html: '假孫子、高報酬<br>→ <em>擋下</em>' })),
          h('div', { class: 'trg-rc' }, h('div', { class: 'pic' }, '❤️'), h('p', { html: '放走騙子<br>扣 <em>1 顆心</em>' }))),
        h('button', { class: 'trg-big', 'data-act': 'play' }, '我準備好了 ▶'));

      const heartsEl = h('span', { class: 'trg-pill trg-hearts', 'aria-label': '剩餘愛心' });
      const scoreEl = h('span', { class: 'trg-pill' }, '0 分');
      const timeEl = h('span', { class: 'trg-pill' }, '⏱ ' + DURATION);
      const fundEl = h('b', null, fmt(FUND));
      const fundBar = h('i');
      const vault = h('div', { class: 'trg-vault' },
        h('div', { class: 'l' }, h('span', null, '🏦 阿嬤安養金'), h('span', null, fundEl, ' 元')),
        h('div', { class: 'trg-track' }, fundBar));
      const comboEl = h('div', { class: 'trg-combo' });
      const lane = h('div', { class: 'trg-lane' });
      const tipText = h('p');
      const tipEl = h('div', { class: 'trg-tip', 'aria-live': 'polite' }, SB.img('shiba-think', ''), tipText);
      const btnNo = h('button', { class: 'trg-btn no', 'aria-label': '擋下' }, '✋ 擋下');
      const btnOk = h('button', { class: 'trg-btn ok', 'aria-label': '放行' }, '放行 ✓');
      const cdEl = h('div', { class: 'trg-cd' });
      const laneWrap = h('div', { style: 'position:relative;flex:1;min-height:0;display:flex' }, lane, comboEl, tipEl);
      lane.style.flex = '1';
      const game = h('section', { class: 'trg-scr trg-game', 'aria-label': '遊戲中' },
        h('div', { class: 'trg-row' }, heartsEl, scoreEl, timeEl),
        vault, laneWrap,
        h('div', { class: 'trg-btns' }, btnNo, btnOk),
        cdEl);

      app.append(intro, rules, game);
      const show = (el) => [intro, rules, game].forEach((s) => s.classList.toggle('on', s === el));

      /* ---------- 牌組 ---------- */
      function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }
      function buildDeck() {
        const deck = [];
        // 前兩張固定一好一壞，讓玩家馬上感受到兩種判斷
        deck.push(LEGIT[1], BAD[0]);
        let pool = [];
        for (let r = 0; r < 4; r++) pool = pool.concat(LEGIT, BAD);
        if (diff >= 2) pool.push(TRICKY, TRICKY);
        shuffle(pool);
        // 避免同一張連續出現
        pool.forEach((c) => { if (deck[deck.length - 1] !== c) deck.push(c); else deck.splice(deck.length - 1, 0, c); });
        deck.splice(6, 0, SUPERVISOR);
        deck.splice(15, 0, SUPERVISOR);
        return deck;
      }

      /* ---------- 狀態 ---------- */
      let S = null;
      function reset() {
        S = { t: 0, last: 0, running: false, hearts: 3, score: 0, combo: 0, best: 0, fund: FUND, deck: buildDeck(), idx: 0,
          cur: null, cardEl: null, clockEl: null, cardT: 0, busy: false, seen: {}, tipT: 0, tipQ: [], tipGap: 0,
          right: 0, wrong: 0, slow: 0, legitOK: 0, legitTotal: 0, badBlocked: 0, badLet: 0, supOK: 0, supSeen: 0,
          nephewOK: 0, nephewSeen: 0 };
        hud();
      }
      const mult = () => (S.combo >= 10 ? 3 : S.combo >= 5 ? 2 : 1);
      function hud() {
        heartsEl.textContent = '❤️'.repeat(S.hearts) + '🤍'.repeat(3 - S.hearts);
        scoreEl.textContent = fmt(S.score) + ' 分';
        const tl = Math.ceil(Math.max(0, DURATION - S.t));
        timeEl.textContent = '⏱ ' + tl;
        timeEl.classList.toggle('hurry', tl <= 10);
        fundEl.textContent = fmt(S.fund);
        fundBar.style.width = (S.fund / FUND) * 100 + '%';
        comboEl.textContent = '🔥 連擊 ×' + mult();
        comboEl.classList.toggle('on', mult() > 1);
      }

      function tip(key) {
        if (S.seen[key] || !TIPS[key]) return;
        S.seen[key] = true;
        if (S.tipT > 0 || S.tipQ.length) S.tipQ.push(TIPS[key]); else openTip(TIPS[key]);
      }
      function openTip(html) { tipText.innerHTML = html; tipEl.classList.add('on'); S.tipT = 1.7; }
      function floatText(txt, color) {
        const f = h('div', { class: 'trg-float', style: { color } }, txt);
        lane.append(f); later(() => f.remove(), 1000);
      }

      /* ---------- 出牌 ---------- */
      function nextCard() {
        if (!S.running) return;
        if (S.idx >= S.deck.length) { S.deck = S.deck.concat(buildDeck().slice(2)); }
        const c = S.deck[S.idx++];
        S.cur = c; S.busy = false;
        // 越後面越快
        S.cardMax = WINDOW * (1 - 0.25 * (S.t / DURATION));
        S.cardT = S.cardMax;
        const clock = h('i');
        const stamp = h('div', { class: 'trg-stamp' });
        const card = h('div', { class: 'trg-card', role: 'group', 'aria-label': `${c.who}：${c.ask}` },
          h('div', { class: 'trg-av' }, c.e),
          h('div', { class: 'trg-who' }, c.who),
          h('div', { class: 'trg-ask' }, '「' + c.ask + '」'),
          h('div', { class: 'trg-amt', html: c.amt ? `要領 <b>${fmt(c.amt)}</b> 元` : '<b>不領錢</b>' }),
          h('div', { class: 'trg-clock' }, clock),
          stamp);
        S.cardEl = card; S.clockEl = clock; S.stampEl = stamp;
        lane.querySelectorAll('.trg-card').forEach((x) => { if (x !== card) x.remove(); });
        lane.append(card);
        bindSwipe(card);
        void card.offsetWidth; card.classList.add('in');
        beep(440, 0.06, 'triangle', 0.04);
        if (c.sup) tip('supervisor');
      }

      function decide(pass, timeout) {
        if (!S || !S.running || !S.cur || S.busy) return;
        S.busy = true;
        const c = S.cur;
        const card = S.cardEl, stamp = S.stampEl;
        if (c.ok && !c.sup) S.legitTotal++;
        if (c.sup) S.supSeen++;
        if (c.k === 'nephew') S.nephewSeen++;
        let good;
        if (timeout) {
          good = false; S.slow++; S.combo = 0;
          stamp.textContent = '太慢！'; stamp.className = 'trg-stamp no on';
          floatText(c.ok ? '帳單晚付了' : '銀行先扣住了', '#B5531F');
          beep(220, 0.2, 'square', 0.05);
        } else if (pass === c.ok) {
          good = true; S.right++; S.combo++;
          const add = 100 * mult();
          S.score += add;
          if (c.ok) {
            if (c.sup) { S.supOK++; S.score += 200; floatText('+' + (add + 200) + ' 查帳沒問題', '#2F8F6B'); }
            else { S.legitOK++; S.fund -= c.amt; floatText('+' + add + ' 已付' + c.ask.replace('本月', ''), '#2F8F6B'); tip('earmark'); }
          } else {
            S.badBlocked++;
            if (c.k === 'nephew') S.nephewOK++;
            floatText('+' + add + ' 擋下了！', '#2F8F6B');
            if (!S.seen.roles) tip('roles'); else tip(c.k);
          }
          stamp.textContent = pass ? '放行 ✓' : '擋下 ✋';
          stamp.className = 'trg-stamp on ' + (pass ? 'ok' : 'no');
          beep(pass ? 700 : 520, 0.1, 'triangle', 0.08); later(() => beep(pass ? 1040 : 880, 0.1, 'triangle', 0.06), 70);
        } else {
          good = false; S.wrong++; S.combo = 0;
          if (pass) {
            // 放走騙子
            S.badLet++; S.hearts--; S.fund = Math.max(0, S.fund - c.amt);
            vault.classList.remove('hit'); void vault.offsetWidth; vault.classList.add('hit');
            floatText('−' + fmt(c.amt) + ' 被騙走', '#D9322B');
            stamp.textContent = '被騙了！'; stamp.className = 'trg-stamp no on';
            beep(160, 0.3, 'sawtooth', 0.07);
            if (navigator.vibrate) navigator.vibrate(80);
            tip(c.k);
          } else {
            floatText(c.sup ? '監察人要幫阿嬤查帳喔' : '阿嬤的' + c.ask.replace('本月', '') + '沒付', '#B5531F');
            stamp.textContent = '擋錯了'; stamp.className = 'trg-stamp no on';
            beep(240, 0.2, 'square', 0.05);
            if (!c.sup) tip('wrongBlock');
          }
        }
        S.best = Math.max(S.best, S.combo);
        hud();
        const flyOk = timeout ? !c.ok : pass;
        later(() => { card.classList.remove('in'); card.classList.add(flyOk && !timeout ? 'go-ok' : 'go-no'); }, 260);
        if (S.hearts <= 0) { S.running = false; later(end, 900); return; }
        later(nextCard, good ? 520 : 760);
      }

      /* ---------- 滑卡 ---------- */
      function bindSwipe(card) {
        let x0 = null, id = null;
        card.addEventListener('pointerdown', (e) => { if (S.busy) return; x0 = e.clientX; id = e.pointerId; try { card.setPointerCapture(id); } catch (er) { /* noop */ } card.style.transition = 'none'; });
        card.addEventListener('pointermove', (e) => {
          if (x0 == null) return;
          const dx = e.clientX - x0;
          card.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`;
        });
        const up = (e) => {
          if (x0 == null) return;
          const dx = e.clientX - x0; x0 = null;
          card.style.transition = ''; card.style.transform = '';
          if (Math.abs(dx) > 70) decide(dx > 0, false);
        };
        card.addEventListener('pointerup', up);
        card.addEventListener('pointercancel', up);
      }

      /* ---------- 主迴圈 ---------- */
      function step(ts) {
        if (!alive || !S.running) return;
        const dt = Math.min(0.05, (ts - (S.last || ts)) / 1000); S.last = ts;
        S.t += dt;
        if (S.cur && !S.busy) {
          S.cardT -= dt;
          if (S.clockEl) {
            const p = Math.max(0, S.cardT / S.cardMax);
            S.clockEl.style.width = p * 100 + '%';
            S.clockEl.style.background = p < 0.35 ? '#D9322B' : '#FFC72C';
          }
          if (S.cardT <= 0) decide(false, true);
        }
        if (S.tipT > 0) { S.tipT -= dt; if (S.tipT <= 0) { tipEl.classList.remove('on'); S.tipGap = 0.3; } }
        else if (S.tipQ.length) { S.tipGap -= dt; if (S.tipGap <= 0) openTip(S.tipQ.shift()); }
        if (Math.ceil(DURATION - S.t) !== Math.ceil(DURATION - S.t + dt)) hud();
        if (S.t >= DURATION) { S.t = DURATION; S.running = false; hud(); end(); return; }
        raf = requestAnimationFrame(step);
      }

      function start() {
        show(game); reset(); lane.innerHTML = '';
        let n = 3; cdEl.textContent = n; beep(520, 0.12);
        const tick = () => {
          if (!alive) return;
          n--;
          if (n > 0) { cdEl.textContent = n; beep(520, 0.12); later(tick, 650); }
          else {
            cdEl.textContent = '開門！'; beep(880, 0.2);
            later(() => { cdEl.textContent = ''; }, 450);
            S.running = true; S.last = 0; nextCard(); raf = requestAnimationFrame(step);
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
        const total = S.right + S.wrong + S.slow;
        const acc = total ? S.right / total : 0;
        let stars = 0;
        if (S.hearts >= 1 && total >= 4) stars = 1;
        if (S.hearts >= 2 && acc >= 0.7) stars = 2;
        if (S.hearts === 3 && acc >= 0.85) stars = 3;
        const summary = `你擋下 ${S.badBlocked} 個騙局、付了 ${S.legitOK} 筆照顧醫療費。` +
          '信託錢專款專用，受託銀行只照契約付款。急著要錢先打 165 查證。';
        ctx.finish({
          stars,
          score: S.score,
          summary,
          concepts: {
            'trust-roles': acc >= 0.75,
            'trust-earmark': S.legitTotal > 0 && S.legitOK / S.legitTotal >= 0.8 && S.nephewOK === S.nephewSeen,
            'trust-fraud': S.badLet === 0 && S.badBlocked > 0,
            'trust-supervisor': S.supSeen > 0 && S.supOK === S.supSeen,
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
      const press = (btn, pass) => (e) => {
        e.preventDefault();
        btn.classList.add('hit'); later(() => btn.classList.remove('hit'), 90);
        decide(pass, false);
      };
      btnNo.addEventListener('pointerdown', press(btnNo, false));
      btnOk.addEventListener('pointerdown', press(btnOk, true));
      listen('keydown', (e) => {
        if (!S || !S.running || e.repeat) return;
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); decide(false, false); }
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); decide(true, false); }
      });

      // 給自動測試用
      app.__trust = () => S;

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
