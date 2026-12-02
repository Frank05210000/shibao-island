/* 柴寶島 — 詐騙快滑 (支付港口・原「防詐雷達」)
   Concepts: phishing-sms, otp, fake-investment, atm-scam, safe-transfer
   玩法：手機訊息／來電卡一張張跳出來，左滑＝詐騙封鎖、右滑＝安全放行（也可點下方兩顆大按鈕）。
   45 秒倒數、每張卡有限時、連擊加分、判錯扣心並跳一句提示。結算交給平台 ctx.finish。
*/
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.gfr{position:absolute;inset:0;overflow:hidden;color:#3B2A20;font-family:inherit;-webkit-user-select:none;user-select:none;
  background:
   radial-gradient(circle at 90% 6%,#FFD9B8 0 15%,transparent 16%),
   radial-gradient(circle at 4% 52%,#FFE4E1 0 10%,transparent 11%),
   radial-gradient(rgba(200,120,70,.10) 1.5px,transparent 1.6px) 0 0/22px 22px,
   #FFF6EA}
.gfr *{box-sizing:border-box}
.gfr button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.gfr-scr{position:absolute;inset:0;display:none;flex-direction:column;padding:16px 18px 20px}
.gfr-scr.on{display:flex}
.gfr-tag{display:inline-block;background:#D9322B;color:#fff;font-weight:700;font-size:15px;padding:4px 14px;border-radius:99px}
.gfr .gfr-big{display:flex;align-items:center;justify-content:center;width:100%;flex:none;background:#D9322B;color:#fff!important;font-weight:900;font-size:22px;
  padding:16px;border-radius:99px;box-shadow:0 6px 0 #A8221C,0 12px 22px rgba(217,50,43,.25);transition:transform .1s,box-shadow .1s}
.gfr .gfr-big:active{transform:translateY(5px);box-shadow:0 1px 0 #A8221C}
/* intro */
.gfr-intro{align-items:center;text-align:center}
.gfr-title{margin:18px 0 0;line-height:1.05;font-weight:900;font-size:clamp(44px,13vw,58px)}
.gfr-title em{font-style:normal;color:#D9322B}
.gfr-lede{font-size:18px;font-weight:700;color:#7A6252;margin:10px 0 0;line-height:1.5}
.gfr-stage{position:relative;flex:1;width:100%;min-height:150px}
.gfr-stage img,.gfr-stage .sb-emoji{position:absolute;left:50%;bottom:0;height:80%;max-height:230px;transform:translateX(-50%);filter:drop-shadow(0 10px 12px rgba(120,70,30,.2));animation:gfrBob 3s ease-in-out infinite;transform-origin:50% 100%}
@keyframes gfrBob{0%,100%{transform:translateX(-50%) rotate(-2deg)}50%{transform:translateX(-50%) rotate(2deg) translateY(-5px)}}
.gfr-ping{position:absolute;background:#fff;border-radius:14px;padding:8px 12px;font-weight:700;font-size:15px;box-shadow:0 5px 16px rgba(120,70,30,.14);white-space:nowrap;animation:gfrPing 2.4s ease-in-out infinite}
.gfr-ping.a{left:0;top:6%}.gfr-ping.b{right:0;top:30%;animation-delay:.8s}
@keyframes gfrPing{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.gfr-chips{display:flex;justify-content:center;gap:10px;margin-top:12px;font-size:15px;font-weight:700;color:#B5531F}
/* rules */
.gfr-rules h2{font-size:30px;font-weight:900;text-align:center;margin:6px 0 14px}
.gfr-cards{display:grid;gap:12px;align-content:start;flex:1}
.gfr-rc{display:flex;align-items:center;gap:14px;background:#FFFDF9;border-radius:20px;padding:14px 16px;box-shadow:0 5px 0 #FFE6CC;border:1px solid rgba(120,80,50,.14)}
.gfr-rc .e{font-size:36px;flex:none;width:48px;text-align:center}
.gfr-rc p{margin:0;font-weight:900;font-size:19px;line-height:1.4}
.gfr-rc.no p{color:#D9322B}.gfr-rc.ok p{color:#2F8F6B}
/* game */
.gfr-game{padding:12px 14px 16px;gap:10px}
.gfr-hud{display:flex;justify-content:space-between;align-items:center;gap:8px;flex:none}
.gfr-pill{background:#fff;border-radius:99px;padding:5px 13px;font-weight:900;font-size:18px;box-shadow:0 3px 10px rgba(120,70,30,.12);white-space:nowrap}
.gfr-pill.hurry{background:#D9322B;color:#fff;animation:gfrPulse .5s ease-in-out infinite alternate}
@keyframes gfrPulse{to{transform:scale(1.08)}}
.gfr-score b{color:#2F8F6B}
.gfr-combo{height:28px;text-align:center;font-weight:900;font-size:22px;color:#D9322B;opacity:0;transition:opacity .2s;flex:none}
.gfr-combo.on{opacity:1}
.gfr-deck{position:relative;flex:1;min-height:220px;touch-action:none}
.gfr-back{position:absolute;left:4%;right:4%;top:0;bottom:6%;margin:auto;max-height:280px;border-radius:26px;background:#FFE6CC;transform:rotate(-4deg) translateY(10px)}
.gfr-card{position:absolute;left:0;right:0;top:0;margin:auto;bottom:6%;max-height:280px;background:#fff;border-radius:26px;padding:18px 18px 16px;display:flex;flex-direction:column;
  box-shadow:0 8px 0 #FFE6CC,0 16px 30px rgba(120,70,30,.16);border:3px solid transparent;touch-action:none;cursor:grab;will-change:transform}
.gfr-card.in{animation:gfrIn .22s ease-out}
@keyframes gfrIn{from{transform:translateY(-40px) scale(.92);opacity:0}}
.gfr-card.fly{transition:transform .25s ease-in,opacity .25s ease-in;opacity:0}
.gfr-card.ok{border-color:#2F8F6B}.gfr-card.bad{border-color:#D9322B}
.gfr-from{display:flex;align-items:center;gap:10px;font-weight:900;font-size:17px}
.gfr-from .ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:24px;flex:none}
.gfr-from small{display:block;font-weight:700;font-size:15px;color:#7A6252}
.gfr-msg{flex:1;display:flex;align-items:center;font-weight:900;font-size:22px;line-height:1.5;margin:12px 0}
.gfr-tbar{height:10px;border-radius:99px;background:#F1E6D8;overflow:hidden;flex:none}
.gfr-tbar i{display:block;height:100%;width:100%;background:#FFC72C;border-radius:99px}
.gfr-tbar i.low{background:#D9322B}
.gfr-stamp{position:absolute;top:18px;padding:4px 12px;border:4px solid;border-radius:12px;font-weight:900;font-size:24px;opacity:0;pointer-events:none;background:rgba(255,255,255,.9)}
.gfr-stamp.no{right:16px;color:#D9322B;transform:rotate(12deg)}
.gfr-stamp.ok{left:16px;color:#2F8F6B;transform:rotate(-12deg)}
.gfr-float{position:absolute;left:50%;top:40%;transform:translate(-50%,0);font-weight:900;font-size:30px;pointer-events:none;text-shadow:0 3px 0 #fff;animation:gfrUp .8s ease-out forwards}
@keyframes gfrUp{to{transform:translate(-50%,-60px);opacity:0}}
.gfr-btns{display:flex;gap:12px;flex:none}
.gfr-btns button{flex:1;padding:16px 8px;border-radius:22px;font-weight:900;font-size:21px;color:#fff!important;transition:transform .1s,box-shadow .1s}
.gfr-no{background:#D9322B!important;box-shadow:0 6px 0 #A8221C}
.gfr-ok{background:#2F8F6B!important;box-shadow:0 6px 0 #1F6A4E}
.gfr-btns button:active{transform:translateY(5px);box-shadow:none}
.gfr-tip{position:absolute;left:12px;right:12px;bottom:96px;display:flex;gap:8px;align-items:flex-end;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .2s,transform .2s;z-index:3}
.gfr-tip.on{opacity:1;transform:none}
.gfr-tip img,.gfr-tip .sb-emoji{width:58px;flex:none;font-size:40px}
.gfr-tip p{margin:0;background:#fff;border:3px solid #D9322B;border-radius:16px 16px 16px 3px;padding:10px 13px;font-weight:900;font-size:17px;line-height:1.45;box-shadow:0 5px 16px rgba(120,70,30,.18)}
.gfr-cd{position:absolute;inset:0;display:grid;place-items:center;font-size:110px;font-weight:900;color:#D9322B;text-shadow:0 6px 0 #fff;pointer-events:none;z-index:4}
.gfr-cd:empty{display:none}
@media (prefers-reduced-motion:reduce){.gfr *{animation:none!important;transition:none!important}}
`;

  const DURATION = 45;
  const SRC = {
    sms:  { ic: '💬', bg: '#E7F0FF', label: '簡訊' },
    call: { ic: '📞', bg: '#FDE3E1', label: '來電' },
    line: { ic: '🟢', bg: '#E4F5EC', label: 'LINE' },
    app:  { ic: '🏦', bg: '#FFF1D6', label: 'App 通知' },
  };
  /* scam:true = 應該左滑封鎖。msg ≤ 30 字；hint = 判錯時柴寶說的一句（≤ 25 字）；lv = 從哪個難度開始出現 */
  const CARDS = [
    { src: 'sms', from: '陌生號碼', scam: true, c: 'phishing-sms', lv: 1, msg: '【銀行通知】您的帳戶異常，請點連結重新驗證資料', hint: '彰銀不會用簡訊叫你點連結改資料，撥 165 查證' },
    { src: 'sms', from: '陌生號碼', scam: true, c: 'phishing-sms', lv: 1, msg: '包裹地址不完整，請點連結補付運費 25 元', hint: '物流不會傳連結叫你補運費，可疑就撥 165' },
    { src: 'sms', from: '陌生號碼', scam: true, c: 'phishing-sms', lv: 2, msg: '您有交通罰單逾期未繳，點此連結立即繳費', hint: '罰單不會用簡訊連結繳費，撥 165 問清楚' },
    { src: 'sms', from: '陌生號碼', scam: true, c: 'phishing-sms', lv: 3, msg: '恭喜抽中 iPhone！先付 99 元手續費就寄出', hint: '中獎還要先付錢就是詐騙，撥 165 查證' },
    { src: 'call', from: '自稱銀行客服', scam: true, c: 'otp', lv: 1, msg: '請唸出剛收到的簡訊驗證碼，幫你取消扣款', hint: '驗證碼誰問都不能給！可疑來電撥 165' },
    { src: 'line', from: '好友「阿明」', scam: true, c: 'otp', lv: 2, msg: '我手機壞了，把你收到的驗證碼傳給我', hint: '帳號可能被盜！驗證碼別給，撥 165 查證' },
    { src: 'line', from: '投資老師', scam: true, c: 'fake-investment', lv: 1, msg: '跟老師買飆股，保證每月獲利 30%', hint: '保證月賺 30%？正規投資不會保證獲利' },
    { src: 'line', from: '投資群組', scam: true, c: 'fake-investment', lv: 2, msg: '下載這個投資 App，穩賺不賠、出金超快', hint: '來路不明的投資 App 別下載，撥 165 查證' },
    { src: 'call', from: '網購客服', scam: true, c: 'atm-scam', lv: 1, msg: '系統誤設成 12 期分期，請到 ATM 解除', hint: 'ATM 不能解除分期付款！撥 165 查證' },
    { src: 'call', from: '自稱檢察官', scam: true, c: 'atm-scam', lv: 2, msg: '你的帳戶涉及洗錢，請轉帳到監管帳戶', hint: '檢警不會叫你轉帳監管，掛掉撥 165' },
    { src: 'app', from: '彰銀 App', scam: false, c: 'safe-transfer', lv: 1, msg: '轉帳成功：1,200 元已轉給「媽媽」', hint: '自己在官方 App 轉帳的通知是正常的' },
    { src: 'app', from: '彰銀 App', scam: false, c: 'safe-transfer', lv: 1, msg: '12 月薪資 38,000 元已入帳', hint: '入帳通知沒叫你做任何事，是安全的' },
    { src: 'sms', from: '彰化銀行', scam: false, c: 'safe-transfer', lv: 1, msg: '您的信用卡 12/5 消費 350 元，有疑問請洽客服', hint: '只通知、沒附連結的交易簡訊是正常的' },
    { src: 'line', from: '同學小美', scam: false, c: 'safe-transfer', lv: 1, msg: '上次聚餐的 300 元，我轉給你囉！', hint: '朋友只是告知轉帳、沒要你操作，安全' },
    { src: 'sms', from: '彰化銀行', scam: false, c: 'otp', lv: 2, msg: '您的登入驗證碼 482913，請勿告知他人', hint: '自己登入時收到的驗證碼是正常的，別給人' },
    { src: 'sms', from: '台灣電力公司', scam: false, c: 'safe-transfer', lv: 3, msg: '本月電費 860 元已自動扣繳成功', hint: '沒附連結、只是通知的簡訊是安全的' },
  ];
  const NOTES = {
    'phishing-sms': '銀行不會傳簡訊連結叫你改資料。',
    otp: '驗證碼誰問都不能給。',
    'fake-investment': '保證獲利的投資就是詐騙。',
    'atm-scam': 'ATM 不能解除分期，可疑就撥 165。',
    'safe-transfer': '沒連結、沒要你操作的通知才安全。',
  };
  const CKEYS = Object.keys(NOTES);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  SB.registerGame({
    id: 'payment',
    island: 'payment',
    title: '詐騙快滑',
    subtitle: '手機一直響，哪則是詐騙？',
    minutes: 1,
    mount(root, ctx) {
      SB.css('g-payment-swipe', CSS);
      const diff = Math.max(1, Math.min(3, ctx.difficulty || 1));
      const CARD_TIME = [0, 6, 5, 4][diff];
      const POOL = CARDS.filter((c) => c.lv <= diff);

      const timers = new Set();
      const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
      let raf = 0, cdInt = 0, destroyed = false, finished = false;

      /* ---------- DOM ---------- */
      const wrap = SB.h('div', { class: 'gfr' });
      root.append(wrap);

      const btnRules = SB.h('button', { class: 'gfr-big' }, '打開防詐雷達 ▶');
      const intro = SB.h('section', { class: 'gfr-scr gfr-intro on' },
        SB.h('span', { class: 'gfr-tag' }, '📱 叮咚！新訊息'),
        SB.h('h1', { class: 'gfr-title', html: '詐騙<em>快滑</em>' }),
        SB.h('p', { class: 'gfr-lede', html: '手機一直響，<br>幫柴寶把詐騙通通滑掉！' }),
        SB.h('div', { class: 'gfr-stage' },
          SB.h('div', { class: 'gfr-ping a' }, '💬 點連結領獎金'),
          SB.h('div', { class: 'gfr-ping b' }, '📞 我是檢察官'),
          SB.img('shiba-think', '柴寶盯著手機')),
        btnRules,
        SB.h('div', { class: 'gfr-chips' }, SB.h('span', null, '⏱ 45 秒'), SB.h('span', null, '👈 👉 滑卡'), SB.h('span', null, '❤️ 3 顆心')));

      const btnPlay = SB.h('button', { class: 'gfr-big' }, '我準備好了 ▶');
      const rules = SB.h('section', { class: 'gfr-scr gfr-rules' },
        SB.h('h2', null, '怎麼玩？'),
        SB.h('div', { class: 'gfr-cards' },
          SB.h('div', { class: 'gfr-rc no' }, SB.h('span', { class: 'e' }, '👈'), SB.h('p', null, '左滑：詐騙，封鎖！')),
          SB.h('div', { class: 'gfr-rc ok' }, SB.h('span', { class: 'e' }, '👉'), SB.h('p', null, '右滑：安全，放行')),
          SB.h('div', { class: 'gfr-rc' }, SB.h('span', { class: 'e' }, '🔥'), SB.h('p', null, '越快越準連擊越高，判錯扣心'))),
        btnPlay);

      const elHearts = SB.h('span', { class: 'gfr-pill' }, '❤️❤️❤️');
      const elScoreN = SB.h('b', null, '0');
      const elScore = SB.h('span', { class: 'gfr-pill gfr-score' }, '⭐ ', elScoreN);
      const elTimer = SB.h('span', { class: 'gfr-pill' }, '⏱ 45');
      const elCombo = SB.h('div', { class: 'gfr-combo' });
      const deck = SB.h('div', { class: 'gfr-deck' }, SB.h('div', { class: 'gfr-back' }));
      const btnNo = SB.h('button', { class: 'gfr-no', 'aria-label': '詐騙，封鎖' }, '🚫 詐騙');
      const btnOk = SB.h('button', { class: 'gfr-ok', 'aria-label': '安全，放行' }, '安全 ✅');
      const elTipText = SB.h('p');
      const elTip = SB.h('div', { class: 'gfr-tip' }, SB.img('shiba-oops', ''), elTipText);
      const elCd = SB.h('div', { class: 'gfr-cd' });
      const game = SB.h('section', { class: 'gfr-scr gfr-game' },
        SB.h('div', { class: 'gfr-hud' }, elHearts, elScore, elTimer),
        elCombo, deck, SB.h('div', { class: 'gfr-btns' }, btnNo, btnOk), elTip, elCd);

      wrap.append(intro, rules, game);
      const show = (el) => [intro, rules, game].forEach((s) => s.classList.toggle('on', s === el));

      /* ---------- 音效 ---------- */
      let actx = null;
      function beep(f, t = 0.12, type = 'sine', vol = 0.08) {
        if (destroyed) return;
        try {
          actx = actx || new (window.AudioContext || window.webkitAudioContext)();
          const o = actx.createOscillator(), g = actx.createGain();
          o.type = type; o.frequency.value = f; g.gain.value = vol;
          o.connect(g); g.connect(actx.destination);
          g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + t);
          o.start(); o.stop(actx.currentTime + t);
        } catch (e) { /* 無音效也能玩 */ }
      }

      /* ---------- 狀態 ---------- */
      let S = null;
      let queue = [];
      function nextData() {
        if (!queue.length) {
          if (!S.dealt) {
            /* 第一輪：每個概念先各出一張，確保 5 個概念都碰得到 */
            const first = shuffle(CKEYS.map((k) => shuffle(POOL.filter((c) => c.c === k && (k !== 'otp' || c.scam)))[0]).filter(Boolean));
            const rest = shuffle(POOL.filter((c) => first.indexOf(c) < 0));
            queue = first.concat(rest);
            S.dealt = true;
          } else {
            queue = shuffle(POOL.slice());
            if (queue[0] === S.cur) queue.push(queue.shift());
          }
        }
        return queue.shift();
      }
      const mult = () => (S.combo >= 6 ? 3 : S.combo >= 3 ? 2 : 1);
      function updateHud() {
        elHearts.textContent = '❤️'.repeat(Math.max(0, S.hearts)) + '🤍'.repeat(3 - Math.max(0, S.hearts));
        elScoreN.textContent = SB.fmt(S.score);
        const t = Math.ceil(S.time);
        elTimer.textContent = '⏱ ' + t;
        elTimer.classList.toggle('hurry', t <= 10);
        const m = mult();
        elCombo.textContent = '🔥 連擊 ' + S.combo + '　×' + m;
        elCombo.classList.toggle('on', S.combo >= 2);
      }

      /* ---------- 卡片 ---------- */
      let cardEl = null, barEl = null, stampNo = null, stampOk = null, drag = null;
      function dealCard() {
        if (!S || finished || destroyed) return;
        if (!S.running) { later(dealCard, 200); return; }
        const d = nextData();
        S.cur = d; S.cardLeft = CARD_TIME; S.locked = false;
        const src = SRC[d.src];
        barEl = SB.h('i');
        stampNo = SB.h('div', { class: 'gfr-stamp no' }, '封鎖');
        stampOk = SB.h('div', { class: 'gfr-stamp ok' }, '安全');
        cardEl = SB.h('div', { class: 'gfr-card in', role: 'group', 'aria-label': src.label + '：' + d.msg },
          SB.h('div', { class: 'gfr-from' },
            SB.h('span', { class: 'ic', style: 'background:' + src.bg }, src.ic),
            SB.h('div', null, d.from, SB.h('small', null, src.label))),
          SB.h('div', { class: 'gfr-msg' }, d.msg),
          SB.h('div', { class: 'gfr-tbar' }, barEl),
          stampNo, stampOk);
        cardEl._scam = d.scam; // 測試用（不寫進 DOM 屬性）
        cardEl.addEventListener('pointerdown', onDown);
        deck.append(cardEl);
      }
      function setDrag(dx) {
        if (!cardEl) return;
        cardEl.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
        stampNo.style.opacity = Math.max(0, Math.min(1, -dx / 80));
        stampOk.style.opacity = Math.max(0, Math.min(1, dx / 80));
      }
      function onDown(e) {
        if (!S || !S.running || S.locked) return;
        drag = { id: e.pointerId, x: e.clientX, dx: 0 };
        cardEl.style.transition = 'none';
        try { cardEl.setPointerCapture(e.pointerId); } catch (_) {}
        cardEl.addEventListener('pointermove', onMove);
        cardEl.addEventListener('pointerup', onUp);
        cardEl.addEventListener('pointercancel', onUp);
      }
      function onMove(e) { if (!drag || e.pointerId !== drag.id) return; drag.dx = e.clientX - drag.x; setDrag(drag.dx); }
      function onUp(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = drag.dx; drag = null;
        if (Math.abs(dx) > 70) judge(dx > 0 ? 'safe' : 'scam');
        else if (cardEl) { cardEl.style.transition = 'transform .18s'; setDrag(0); }
      }

      function floatText(txt, color) {
        const f = SB.h('div', { class: 'gfr-float', style: 'color:' + color }, txt);
        deck.append(f); later(() => f.remove(), 800);
      }
      function showTip(text) {
        elTipText.textContent = text;
        elTip.classList.add('on'); S.tipT = 1.7;
      }

      /* choice: 'scam' | 'safe' | 'timeout' */
      function judge(choice) {
        if (!S || !S.running || S.locked || !cardEl) return;
        S.locked = true;
        const d = S.cur, el = cardEl;
        const right = choice !== 'timeout' && (choice === 'scam') === d.scam;
        const st = S.stat[d.c]; st.seen++;
        S.judged++;
        if (right) {
          st.ok++; S.correct++; S.combo++; S.best = Math.max(S.best, S.combo);
          const add = 100 * mult() + Math.round((S.cardLeft / CARD_TIME) * 50);
          S.score += add;
          floatText('+' + add, '#2F8F6B');
          beep(620 + Math.min(S.combo, 10) * 40, 0.1, 'triangle', 0.09);
        } else {
          S.combo = 0; S.hearts--; st.wrong++;
          if (S.missed.indexOf(d.c) < 0) S.missed.push(d.c);
          floatText(choice === 'timeout' ? '太慢了！' : '判錯了！', '#D9322B');
          beep(160, 0.25, 'sawtooth', 0.07);
          showTip(d.hint);
          if (navigator.vibrate) { try { navigator.vibrate(60); } catch (_) {} }
        }
        el.classList.add(right ? 'ok' : 'bad');
        const dir = choice === 'safe' ? 1 : choice === 'scam' ? -1 : (d.scam ? -1 : 1);
        el.style.transition = '';
        el.classList.add('fly');
        el.style.transform = `translateX(${dir * 140}%) rotate(${dir * 18}deg)`;
        cardEl = null;
        later(() => el.remove(), 300);
        updateHud();
        if (S.hearts <= 0) return end();
        later(dealCard, right ? 160 : 380);
      }
      btnNo.onclick = () => judge('scam');
      btnOk.onclick = () => judge('safe');
      const onKey = (e) => {
        if (!S || !S.running) return;
        if (e.key === 'ArrowLeft') { e.preventDefault(); judge('scam'); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); judge('safe'); }
      };
      window.addEventListener('keydown', onKey);

      /* ---------- 迴圈 ---------- */
      function loop(ts) {
        raf = 0;
        if (!S || !S.running || destroyed) return;
        const dt = Math.min(0.05, (ts - (S.last || ts)) / 1000); S.last = ts;
        const prevSec = Math.ceil(S.time);
        S.time -= dt;
        if (S.time <= 0) { S.time = 0; updateHud(); return end(); }
        if (cardEl && !S.locked) {
          S.cardLeft -= dt;
          const p = Math.max(0, S.cardLeft / CARD_TIME);
          barEl.style.width = p * 100 + '%';
          barEl.classList.toggle('low', p < 0.35);
          if (S.cardLeft <= 0) judge('timeout');
        }
        if (S.tipT > 0) { S.tipT -= dt; if (S.tipT <= 0) elTip.classList.remove('on'); }
        if (Math.ceil(S.time) !== prevSec) updateHud();
        if (S.running) raf = requestAnimationFrame(loop);
      }

      function start() {
        if (destroyed) return;
        show(game);
        const stat = {}; CKEYS.forEach((k) => (stat[k] = { seen: 0, ok: 0, wrong: 0 }));
        S = { time: DURATION, hearts: 3, score: 0, combo: 0, best: 0, correct: 0, judged: 0, stat, missed: [],
          running: false, locked: true, cardLeft: CARD_TIME, tipT: 0, last: 0, dealt: false, cur: null };
        queue = [];
        updateHud();
        let n = 3; elCd.textContent = n; beep(520);
        cdInt = setInterval(() => {
          if (destroyed) return;
          n--;
          if (n > 0) { elCd.textContent = n; beep(520); return; }
          clearInterval(cdInt); cdInt = 0;
          elCd.textContent = '開滑！'; beep(880, 0.2);
          later(() => { elCd.textContent = ''; }, 450);
          S.running = true; S.last = 0;
          dealCard();
          raf = requestAnimationFrame(loop);
        }, 650);
      }

      function end() {
        if (finished) return;
        finished = true;
        S.running = false;
        if (raf) cancelAnimationFrame(raf); raf = 0;
        btnNo.disabled = btnOk.disabled = true;
        const out = S.hearts <= 0;
        let stars = S.correct >= 15 && S.hearts >= 2 ? 3 : S.correct >= 10 ? 2 : S.correct >= 5 ? 1 : 0;
        if (out) stars = Math.min(stars, 1);
        later(() => { elTip.classList.remove('on'); elCd.style.fontSize = '56px'; elCd.textContent = out ? '心用完了！' : '時間到！'; }, out ? 1200 : 0);
        beep(stars >= 2 ? 990 : 300, 0.3);

        const concepts = {};
        CKEYS.forEach((k) => { const s = S.stat[k]; concepts[k] = s.seen > 0 && s.ok / s.seen >= 0.5; });
        /* 筆記：判錯的概念優先，其次是有碰到的，最多 2 句 */
        const seenKeys = CKEYS.filter((k) => S.stat[k].seen > 0 && S.missed.indexOf(k) < 0);
        const picks = S.missed.concat(seenKeys).slice(0, 2);
        if (!picks.length) picks.push('phishing-sms');
        const summary = `判對 ${S.correct} 則、最高連擊 ${S.best}。` + picks.map((k) => NOTES[k]).join('');

        later(() => ctx.finish({ stars, score: S.score, summary, concepts }), out ? 2200 : 1000);
      }

      const onVis = () => {
        if (!S || finished) return;
        if (document.hidden && S.running) { S.running = false; S.paused = true; if (raf) cancelAnimationFrame(raf); raf = 0; }
        else if (!document.hidden && S.paused) { S.paused = false; S.running = true; S.last = 0; raf = requestAnimationFrame(loop); }
      };
      document.addEventListener('visibilitychange', onVis);

      btnRules.onclick = () => { beep(660, 0.08); show(rules); };
      btnPlay.onclick = start;
      wrap._state = () => S; // 測試用

      return {
        destroy() {
          destroyed = true;
          if (S) S.running = false;
          if (raf) cancelAnimationFrame(raf);
          if (cdInt) clearInterval(cdInt);
          timers.forEach(clearTimeout); timers.clear();
          window.removeEventListener('keydown', onKey);
          document.removeEventListener('visibilitychange', onVis);
          if (actx && actx.close) { try { actx.close(); } catch (_) {} }
        },
      };
    },
  });
})();
