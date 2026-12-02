/* 柴寶島 learn — 入島問卷、適性測驗、e財寶 模擬操作、我的成長、今日推薦. See SPEC.md */
(function () {
  'use strict';
  const SB = window.SB;
  if (!SB) return;
  const h = SB.h;

  /* ================= fallbacks (used only when js/data.js lacks a field) ================= */
  const ISL_FB = {
    savings: { name: '存錢果園', service: '活存・定存', dim: 'save', emoji: '🌳', color: '#5cc58a' },
    payment: { name: '支付港口', service: '轉帳・行動支付', dim: 'pay', emoji: '⚓', color: '#4fb6e3' },
    credit: { name: '信用卡山', service: '信用卡', dim: 'credit', emoji: '⛰️', color: '#f05a3c' },
    invest: { name: '投資森林', service: '基金・定期定額', dim: 'invest', emoji: '🌲', color: '#3a9e68' },
    loan: { name: '貸款峽谷', service: '信貸・房貸', dim: 'credit', emoji: '🌉', color: '#e8954a' },
    insure: { name: '保險燈塔', service: '保險', dim: 'protect', emoji: '🗼', color: '#ffc23d' },
    fx: { name: '外匯島', service: '外幣・匯率', dim: 'invest', emoji: '💱', color: '#8da4c4' },
    trust: { name: '信託島', service: '安養・教育信託', dim: 'protect', emoji: '📜', color: '#a3907c' },
  };
  const PERSONA_FB = {
    student: { label: '學生', emoji: '🎒', desc: '管理零用錢與打工收入', route: ['savings', 'payment', 'credit', 'invest', 'insure', 'loan'] },
    starter: { label: '社會新鮮人', emoji: '💼', desc: '領到第一份薪水，想開始理財', route: ['savings', 'credit', 'payment', 'invest', 'insure', 'loan'] },
    family: { label: '小家庭', emoji: '🏡', desc: '顧好家計、保障與房貸', route: ['savings', 'insure', 'loan', 'invest', 'payment', 'credit'] },
    senior: { label: '樂齡族', emoji: '🍵', desc: '安心理財、遠離詐騙', route: ['payment', 'savings', 'insure', 'invest', 'credit', 'loan'] },
  };
  const GOAL_FB = {
    id: 'goal', q: '你現在最想完成的理財目標是？',
    options: [
      { label: '存下第一桶金', value: 'save', emoji: '💰' },
      { label: '開始學投資', value: 'invest', emoji: '📈' },
      { label: '保障自己和家人', value: 'protect', emoji: '🛡️' },
      { label: '搞懂信用卡與貸款', value: 'debt', emoji: '💳' },
      { label: '先從基礎認識金融', value: 'basic', emoji: '🧭' },
    ],
  };
  const KNOW_FB = [
    { id: 'q1', concept: 'deposit-insurance', q: '在台灣，存款保險對每位存款人在同一家銀行的最高保障是多少？',
      options: [{ label: '新臺幣 100 萬元' }, { label: '新臺幣 300 萬元' }, { label: '沒有上限' }, { label: '新臺幣 50 萬元' }], answer: 1,
      explain: '存款保險每人在同一家要保機構最高保障新臺幣 300 萬元，本金加利息一起算喔！' },
    { id: 'q2', concept: 'revolving-interest', q: '信用卡帳單如果只繳「最低應繳金額」，會怎麼樣？',
      options: [{ label: '剩下的就不用還了' }, { label: '沒繳清的部分會開始計算循環利息' }, { label: '銀行會自動幫你免息分期' }, { label: '信用分數會立刻加分' }], answer: 1,
      explain: '最低應繳只是不算逾期，沒繳清的金額會被計算循環利息，利息可不便宜！' },
    { id: 'q3', concept: 'phishing-sms', q: '收到簡訊「包裹地址有誤，請點連結更新並輸入信用卡號」，最好怎麼做？',
      options: [{ label: '馬上點連結更新' }, { label: '回覆簡訊詢問' }, { label: '不點連結，改用官方 App 或撥 165 查證' }, { label: '轉傳給朋友問問看' }], answer: 2,
      explain: '來路不明的連結千萬別點！到官方 App 查詢，或撥 165 反詐騙專線確認最安全。' },
  ];
  const CONCEPT_FB = {
    'fx-spread': '匯率價差', 'fx-cash-spot': '現鈔與即期匯率', 'fx-timing': '分批換匯', 'fx-risk': '匯率風險', 'fx-deposit': '外幣存款保障', 'fx-limit': '外匯申報',
    'trust-roles': '信託三方角色', 'trust-earmark': '專款專用', 'trust-fraud': '信託防詐', 'trust-elder': '安養信託', 'trust-supervisor': '信託監察人', 'trust-protect': '信託財產獨立性', 'trust-cost': '信託費用與稅務',
    'compound': '複利', 'time-value': '時間價值', 'deposit-insurance': '存款保險', 'time-deposit': '定期存款', 'demand-deposit': '活期存款',
    'interest-rate': '利率', 'emergency-fund': '緊急預備金', 'budget': '預算規劃', 'saving-habit': '儲蓄習慣', 'pay-yourself-first': '先存再花',
    'phishing-sms': '釣魚簡訊', 'fraud': '詐騙識別', 'anti-fraud': '防詐騙', 'otp': '簡訊驗證碼', 'mobile-payment': '行動支付', 'transfer': '轉帳',
    'agreed-account': '約定帳戶', 'atm-scam': 'ATM 解除分期詐騙', 'qr-payment': 'QR Code 支付',
    'revolving-interest': '循環利息', 'minimum-payment': '最低應繳', 'credit-score': '信用評分', 'credit-record': '信用紀錄', 'annual-fee': '年費',
    'cash-advance': '預借現金', 'installment': '分期付款', 'cashback': '現金回饋', 'billing-cycle': '結帳日與繳款日',
    'dca': '定期定額', 'risk-profile': '風險屬性', 'diversification': '分散風險', 'fund': '基金', 'etf': 'ETF', 'fees': '手續費與管理費',
    'risk-return': '風險與報酬', 'kyc': '認識客戶（KYC）',
    'equal-payment': '本息平均攤還', 'equal-principal': '本金平均攤還', 'apr': '總費用年百分率', 'debt-ratio': '負債比', 'grace-period': '寬限期',
    'interest': '利息', 'principal': '本金', 'mortgage': '房貸', 'personal-loan': '信用貸款',
    'insurance-match': '保險配對', 'premium': '保費', 'deductible': '自負額', 'coverage': '保障額度', 'medical-insurance': '醫療險',
    'accident-insurance': '意外險', 'life-insurance': '壽險', 'insurance-first': '先保障再儲蓄',
    'deposit-type': '存款種類', 'inflation': '通貨膨脹', 'safe-transfer': '安全轉帳', 'fake-investment': '假投資詐騙',
    'volatility': '價格波動', 'protection-first': '先保障再儲蓄', 'premium-budget': '保費預算',
  };
  const LV = { 1: '入門', 2: '進階', 3: '挑戰' };
  const DIMS = [['save', '存款'], ['pay', '支付'], ['credit', '信用'], ['invest', '投資'], ['protect', '保障']];
  const TIPS = [
    '存款保險每人在同一家銀行最高保障新臺幣 300 萬元。',
    '銀行不會用簡訊或電話要你點連結、輸入密碼或驗證碼。',
    '信用卡只繳最低應繳，沒繳清的部分會被計算循環利息。',
    '緊急預備金建議先存 3～6 個月的生活費。',
    '定期定額把買進時間分散，不必煩惱何時進場。',
    '接到可疑電話先掛斷，撥 165 反詐騙專線查證。',
    '比較貸款時，看「總費用年百分率」比只看利率更準。',
    '投資前先做風險屬性評估，選適合自己的商品。',
    '買保險先求保障足夠，再考慮儲蓄功能。',
    '薪水一入帳先存一筆，剩下的再花，存錢更輕鬆。',
    '按時繳款能累積良好的信用紀錄，未來申貸更順利。',
  ];

  /* ================= helpers ================= */
  const IDS = () => SB.ISLAND_IDS || Object.keys(ISL_FB);
  function isl(id) {
    const f = ISL_FB[id] || { name: id, dim: 'save', emoji: '🏝️', color: '#62c6dd' };
    const d = SB.islandData ? SB.islandData(id) : null;
    return Object.assign({ id, img: 'island-' + id }, f, d || {});
  }
  const DATA = () => SB.DATA || {};
  function personas() {
    const p = DATA().personas;
    if (!p || !Object.keys(p).length) return PERSONA_FB;
    const out = {};
    for (const [k, v] of Object.entries(p)) out[k] = Object.assign({}, PERSONA_FB[k] || {}, v);
    return out;
  }
  function conceptName(c) {
    const m = DATA().concepts;
    if (m && m[c]) return typeof m[c] === 'string' ? m[c] : m[c].name || m[c].label || c;
    return CONCEPT_FB[c] || String(c || '綜合').replace(/-/g, ' ');
  }
  const normOpts = (opts) => (opts || []).map((o, i) => (o && typeof o === 'object' ? o : { label: String(o), value: i }));
  function answerIndex(item, opts) {
    const a = item.answer;
    if (a == null) return -1;
    const byVal = opts.findIndex((o) => o.value !== undefined && o.value === a);
    if (byVal >= 0) return byVal;
    return typeof a === 'number' ? a : opts.findIndex((o) => o.label === a);
  }
  const stars = (n) => h('span', { class: 'ln-stars', 'aria-label': `${n} 顆星` }, [1, 2, 3].map((i) => h('i', { class: i <= n ? 'on' : '' }, '★')));
  const lvBadge = (lv) => h('span', { class: 'ln-lv ln-lv' + lv }, (lv === 3 ? '🔥 ' : lv === 2 ? '⭐ ' : '🌱 ') + LV[lv]);
  function spend(n, reason) {
    if (SB.state.coins < n) return false;
    SB.state.coins -= n; SB.save();
    SB.toast(`-${n} 柴寶幣・${reason}`, '🪙');
    SB.emit('coins', { total: SB.state.coins });
    return true;
  }
  function relTime(t) {
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return '剛剛';
    if (s < 3600) return Math.floor(s / 60) + ' 分鐘前';
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    if (t >= d0.getTime()) return Math.floor(s / 3600) + ' 小時前';
    if (t >= d0.getTime() - 864e5) return '昨天';
    const days = Math.ceil((d0.getTime() - t) / 864e5);
    if (days < 7) return days + ' 天前';
    const d = new Date(t);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  }
  const alive = (ov) => !!(ov && ov.el && ov.el.isConnected && !ov.lnClosed);
  function openOv(opts) {
    const ov = SB.openOverlay(Object.assign({}, opts, { onClose: () => { ov.lnClosed = true; ov.lnCleanup && ov.lnCleanup(); opts.onClose && opts.onClose(); } }));
    return ov;
  }
  function swap(box, el) {
    box.innerHTML = '';
    el.classList.add('ln-in');
    box.append(el);
    const ovBody = box.closest('.sb-ov-body');
    if (ovBody) ovBody.scrollTop = 0;
  }

  /* ================= CSS ================= */
  SB.css('learn', `
.ln-in{animation:lnIn .38s cubic-bezier(.2,.9,.3,1.15) both}
@keyframes lnIn{from{opacity:0;transform:translateX(26px)}}
@keyframes lnPop{0%{transform:scale(.6);opacity:0}70%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}
@keyframes lnShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
@keyframes lnHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes lnPulse{0%{box-shadow:0 0 0 0 rgba(255,194,61,.85)}70%{box-shadow:0 0 0 12px rgba(255,194,61,0)}100%{box-shadow:0 0 0 0 rgba(255,194,61,0)}}
@keyframes lnPoint{0%,100%{transform:translate(0,0)}50%{transform:translate(-3px,-7px)}}
.ln-shake{animation:lnShake .42s}
.ln-wrap{padding:16px 16px 28px;display:flex;flex-direction:column;gap:14px;min-height:100%}
.ln-center{text-align:center;align-items:center}
.ln-title{font-size:22px;font-weight:700;margin:0;line-height:1.3;color:var(--ink,#333)}
.ln-sub{margin:0;color:var(--ink-2,#666);font-weight:400;line-height:1.6;font-size:15px}
.ln-chips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.ln-pup{width:150px;height:150px;object-fit:contain;animation:lnHop 1.8s ease-in-out infinite}
.ln-pup.sb-emoji{font-size:96px}
.ln-lv{display:inline-flex;align-items:center;gap:2px;padding:3px 10px;border-radius:var(--r-pill,999px);font-size:12px;font-weight:700;border:none;white-space:nowrap}
.ln-lv1{background:var(--p-mint,#DCF1F0);color:#1F7A6F}.ln-lv2{background:var(--p-yellow,#FFF6DA);color:#8a5b00}.ln-lv3{background:var(--p-peach,#FDECE5);color:var(--chb-red,#D9322B)}
.ln-stars{font-size:18px;letter-spacing:1px;color:var(--line,#EBEBEB);-webkit-text-stroke:0}
.ln-stars i{font-style:normal}.ln-stars .on{color:var(--chb-yellow,#FFC72C)}
.ln-bar{height:8px;border-radius:var(--r-pill,999px);background:var(--pill,#ECECEC);border:none;overflow:hidden}
.ln-bar>i{display:block;height:100%;background:var(--chb-red,#D9322B);border-radius:var(--r-pill,999px);transition:width .5s cubic-bezier(.2,.9,.3,1)}
.ln-btns{align-self:stretch;display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:auto;padding-top:6px}
.ln-btns .sb-btn{flex:1 1 130px}
.ln-link{align-self:center;font-size:14px;font-weight:600;color:var(--ink-2,#666);text-decoration:underline;text-underline-offset:3px;min-height:44px;padding:0 10px}
.ln-sec{font-size:16px;font-weight:600;margin:4px 0 0;display:flex;align-items:center;gap:6px;color:var(--ink,#333)}
.ln-empty{color:var(--ink-3,#9A9A9A);font-size:14px;line-height:1.6;margin:0;text-align:center;padding:6px}

/* ---------- option cards ---------- */
.ln-opts{display:grid;gap:10px}
.ln-opt{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;padding:12px 16px;text-align:left;background:var(--pill,#ECECEC);border:none;
  border-radius:var(--r-card,20px);box-shadow:none;font-weight:500;font-size:15.5px;line-height:1.45;color:var(--ink,#333);transition:background .2s,opacity .15s}
.ln-opt:active{opacity:.8}
.ln-opt .k{flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--card,#fff);border:none;font:700 14px var(--num);color:var(--ink,#333)}
.ln-opt .em{flex:none;font-size:26px;line-height:1}
.ln-opt .tx{flex:1}
.ln-opt .tx small{display:block;font-size:12.5px;font-weight:400;color:var(--ink-2,#666)}
.ln-opt.sel{background:var(--p-yellow,#FFF6DA);color:var(--ink,#333)}
.ln-opt.ok{background:var(--p-mint,#DCF1F0);color:#1F7A6F}.ln-opt.ok .k{background:#1F7A6F;color:#fff}
.ln-opt.no{background:var(--p-peach,#FDECE5);color:var(--chb-red,#D9322B)}.ln-opt.no .k{background:var(--chb-red,#D9322B);color:#fff}
.ln-opt.dim{opacity:.45}
.ln-opt.gone{opacity:.25;pointer-events:none;text-decoration:line-through}
.ln-opts.lock .ln-opt{pointer-events:none}
.ln-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ln-pcard{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:16px 10px;min-height:132px;background:var(--card,#fff);border:1.5px solid var(--line,#EBEBEB);
  border-radius:var(--r-card,24px);box-shadow:none;text-align:center;transition:background .2s,opacity .15s}
.ln-pcard:active{opacity:.8}
.ln-pcard .em{font-size:40px;line-height:1.1}.ln-pcard img.em{width:72px;height:72px;object-fit:contain}.ln-opt img.em{width:44px;height:44px;object-fit:contain}
.ln-pcard b{font-size:15.5px;font-weight:600;color:var(--ink,#333)}
.ln-pcard small{font-size:12px;color:var(--ink-2,#666);font-weight:400;line-height:1.4;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ln-say{display:flex;align-items:center;gap:8px}
.ln-say .face{flex:none;width:44px;height:44px;border-radius:50%;background:var(--chb-yellow,#FFC72C);border:none;overflow:hidden;display:flex;align-items:center;justify-content:center}
.ln-say .face img{width:100%;height:100%;object-fit:cover}.ln-say .face .sb-emoji{font-size:26px}
.ln-say .bub{flex:1;background:var(--card,#fff);border:none;border-radius:18px 18px 18px 4px;padding:10px 14px;font-size:14px;font-weight:500;color:var(--ink,#333);line-height:1.5;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08))}
.ln-pcard.sel{background:var(--p-mint,#DCF1F0);border-color:#1F7A6F}

/* ---------- feedback (柴寶 explains) ---------- */
.ln-fb{display:flex;gap:10px;align-items:flex-end;animation:lnPop .4s cubic-bezier(.34,1.56,.64,1) both}
.ln-fb .face{flex:none;width:72px;height:72px}
.ln-fb .face img,.ln-fb .face span{width:100%;height:100%;object-fit:contain;font-size:52px}
.ln-fb .bub{flex:1;position:relative;background:var(--card,#fff);border:none;border-radius:20px 20px 20px 4px;padding:12px 14px;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));font-size:14.5px;line-height:1.6;font-weight:400;color:var(--ink,#333)}
.ln-fb .bub b{display:block;font-size:16px;font-weight:600;margin-bottom:2px}
.ln-fb.good .bub b{color:#1F7A6F}.ln-fb.bad .bub b{color:var(--chb-red,#D9322B)}
.ln-fb .bub em{display:block;font-style:normal;font-size:12.5px;color:var(--ink-2,#666);margin-top:4px}

/* ---------- onboarding ---------- */
.sb-ov.ln-ob .sb-ov-x{visibility:hidden;pointer-events:none}
.sb-ov.ln-ob .sb-ov-body{background:var(--bg,#F6F6F6)}
.ln-prog{display:flex;align-items:center;gap:10px;font:700 13px var(--num);color:var(--ink-2,#666)}
.ln-prog .ln-bar{flex:1}
.ln-prog .ln-bar>i{background:var(--chb-red,#D9322B)}
.ln-q{font-size:20px;font-weight:600;line-height:1.45;margin:2px 0 0;color:var(--ink,#333)}
.ln-name{display:flex;flex-direction:column;gap:6px;width:100%;text-align:left;font-weight:600;font-size:14px;color:var(--ink,#333)}
.ln-name input{font:500 16px var(--round);color:var(--ink,#333);padding:12px 14px;border-radius:14px;border:1.5px solid var(--line,#EBEBEB);background:var(--card,#fff);min-height:50px;width:100%}
.ln-name input::placeholder{color:var(--ink-3,#9A9A9A)}
.ln-welcome-bg{position:relative;width:200px;height:170px;display:flex;align-items:flex-end;justify-content:center}
.ln-welcome-bg::before{content:"";position:absolute;left:10px;right:10px;bottom:0;height:46px;border-radius:50%;background:var(--p-sky,#E2EEFA);border:none;opacity:.9}
.ln-welcome-bg .ln-pup{position:relative;margin-bottom:12px}
.ln-hello{font-size:26px;font-weight:700;letter-spacing:.02em;color:var(--ink,#333)}
.ln-hello span{color:var(--chb-red,#D9322B);text-shadow:none}
.ln-route{position:relative;display:flex;flex-direction:column;gap:0;padding:4px 2px}
.ln-stop{position:relative;display:flex;align-items:center;gap:10px;width:82%;padding:10px 14px 10px 10px;background:var(--card,#fff);border:none;border-radius:20px;
  box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));animation:lnPop .45s cubic-bezier(.34,1.56,.64,1) both}
.ln-stop.alt{align-self:flex-end;flex-direction:row-reverse;text-align:right;padding:10px 10px 10px 14px}
.ln-stop .num{flex:none;width:30px;height:30px;border-radius:50%;background:var(--chb-red,#D9322B);color:#fff;border:none;display:flex;align-items:center;justify-content:center;font:700 14px var(--num)}
.ln-stop.first{background:var(--p-yellow,#FFF6DA)}
.ln-stop.first .num{background:var(--chb-yellow,#FFC72C);color:var(--ink,#333)}
.ln-stop .im{flex:none;width:46px;height:46px;object-fit:contain}
.ln-stop .im.sb-emoji{font-size:32px}
.ln-stop b{display:block;font-size:15px;font-weight:600;color:var(--ink,#333)}
.ln-stop small{display:block;font-size:12px;color:var(--ink-2,#666);font-weight:400}
.ln-stop .tag{font-size:11px;font-weight:700;color:var(--chb-red,#D9322B)}
.ln-paw{align-self:center;height:22px;font-size:14px;letter-spacing:6px;opacity:.55;line-height:22px}
.ln-res-head{display:flex;align-items:center;gap:12px}
.ln-res-head .em{font-size:44px;line-height:1}.ln-res-head img.em{width:64px;height:64px;object-fit:contain;flex:none}
.ln-res-head b{font-size:18px;font-weight:600;display:block;color:var(--ink,#333)}

/* ---------- quiz ---------- */
.ln-qtop{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ln-qtop .cnt{font:700 14px var(--num);color:var(--ink-2,#666)}
.ln-qtop .sp{flex:1}
.ln-qcard{font-size:17px;font-weight:600;line-height:1.55;padding:18px;background:var(--card,#fff);border-radius:var(--r-card,24px);box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));color:var(--ink,#333)}
.ln-qcard .cc{display:inline-block;font-size:12px;font-weight:500;color:var(--ink-2,#666);background:var(--pill,#ECECEC);border-radius:var(--r-pill,999px);padding:3px 10px;margin-bottom:8px}
.ln-hint{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 14px;border-radius:var(--r-pill,999px);border:1.5px dashed var(--line,#EBEBEB);
  font-weight:500;font-size:13.5px;color:var(--ink-2,#666);background:var(--card,#fff)}
.ln-hint[disabled]{opacity:.45;pointer-events:none}
.ln-ring{position:relative;width:150px;height:150px}
.ln-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
.ln-ring .v{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 36px var(--num);color:var(--chb-red,#D9322B)}
.ln-ring .v small{font:500 13px var(--round);color:var(--ink-2,#666)}
.ln-ring circle.fg{transition:stroke-dashoffset 1.1s cubic-bezier(.2,.9,.3,1)}
.ln-big-stars{font-size:38px}
.ln-note{font-size:14px;font-weight:500;padding:10px 14px;border-radius:16px;background:var(--p-yellow,#FFF6DA);border:none;text-align:center;line-height:1.5;color:var(--ink,#333)}
.ln-note.ok{background:var(--p-mint,#DCF1F0);color:#1F7A6F}
.ln-crow{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line,#EBEBEB)}
.ln-crow:last-child{border-bottom:0}
.ln-crow .nm{flex:1;min-width:0;font-weight:600;font-size:14.5px;color:var(--ink,#333)}
.ln-crow .nm small{display:block;font-size:12px;color:var(--ink-2,#666);font-weight:400}
.ln-crow .ln-bar{width:72px;flex:none;height:8px}
.ln-crow .pc{font:700 13px var(--num);width:40px;text-align:right;color:var(--ink,#333)}
.ln-crow .mk{display:flex;flex-direction:column;align-items:flex-end;gap:2px;white-space:nowrap}
.ln-crow .mk b{font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:var(--r-pill,999px)}
.ln-crow .mk .r{background:var(--p-mint,#DCF1F0);color:#1F7A6F}.ln-crow .mk .w{background:var(--p-peach,#FDECE5);color:var(--chb-red,#D9322B)}
.ln-wrong{border:1.5px solid var(--line,#EBEBEB);border-radius:16px;background:var(--card,#fff);overflow:hidden}
.ln-wrong+.ln-wrong{margin-top:8px}
.ln-wrong summary{list-style:none;cursor:pointer;padding:10px 14px;font-weight:600;font-size:14.5px;line-height:1.5;display:flex;gap:8px;color:var(--ink,#333)}
.ln-wrong summary::-webkit-details-marker{display:none}
.ln-wrong summary::after{content:"▾";margin-left:auto;color:var(--ink-3,#9A9A9A)}
.ln-wrong[open] summary::after{content:"▴"}
.ln-wrong .bd{padding:0 14px 14px;font-size:14px;line-height:1.6}
.ln-wrong .ans{display:block;padding:6px 12px;border-radius:10px;margin:4px 0;font-weight:600}
.ln-wrong .ans.no{background:var(--p-peach,#FDECE5);color:var(--chb-red,#D9322B)}.ln-wrong .ans.ok{background:var(--p-mint,#DCF1F0);color:#1F7A6F}
.ln-wrong .ex{color:var(--ink-2,#666);margin:6px 0 0}

/* ---------- e財寶 task simulator ---------- */
.sb-ov.ln-task .sb-ov-body{background:var(--bg,#F6F6F6)}
.ln-tk{padding:12px 14px 18px;display:flex;flex-direction:column;gap:10px;min-height:100%}
.ln-tk-top{display:flex;align-items:center;gap:8px}
.ln-tk-top b{flex:1;font-size:15px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ink,#333)}
.ln-dots{display:flex;gap:5px}
.ln-dots i{width:8px;height:8px;border-radius:50%;background:var(--line,#EBEBEB);border:none}
.ln-dots i.on{background:var(--cbc,#0a6e5c)}
.ln-dots i.cur{width:20px;border-radius:var(--r-pill,999px);background:var(--chb-red,#D9322B);border:none}
.ln-phone{position:relative;align-self:center;width:100%;max-width:340px;flex:1;min-height:360px;max-height:540px;display:flex;flex-direction:column;background:#f3f5f4;
  border:2px solid #23302c;border-radius:32px;overflow:hidden;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));font-family:"PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif}
.ln-ph-status{display:flex;justify-content:space-between;align-items:center;padding:6px 16px 2px;background:#0a6e5c;color:#fff;font:700 11px var(--num)}
.ln-ph-head{display:flex;align-items:center;gap:6px;height:46px;padding:0 10px;background:#0a6e5c;color:#fff}
.ln-ph-head .bk{width:28px;font-size:24px;line-height:1;opacity:.85}
.ln-ph-head h4{flex:1;margin:0;text-align:center;font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ln-ph-head .br{width:28px;font-size:11px;font-weight:600;opacity:.85;text-align:right}
.ln-ph-body{flex:1;overflow-y:auto;padding:12px 12px 16px;display:flex;flex-direction:column;gap:10px;color:#222}
.ln-ph-card{background:#fff;border-radius:14px;box-shadow:0 1px 3px rgba(0,0,0,.06);overflow:hidden}
.ln-ph-row{position:relative;display:flex;align-items:center;gap:8px;width:100%;min-height:50px;padding:10px 14px;text-align:left;background:#fff;border-bottom:1px solid #eef0ef;font-size:15px;color:#222}
.ln-ph-row:last-child{border-bottom:0}
.ln-ph-row .l{flex:1;font-weight:500}
.ln-ph-row .v{color:#5f6b67;font-size:14px;text-align:right}
.ln-ph-row .chev{color:#b7c0bd;font-size:18px}
.ln-ph-info{background:#e8f4f1;border-radius:14px;padding:12px 14px;font-size:13.5px;line-height:1.55;color:#24433c}
.ln-ph-info b{display:block;font-size:14px;font-weight:600;color:#0a6e5c}
.ln-ph-field{position:relative;background:#fff;border-radius:14px;padding:10px 14px;box-shadow:0 1px 3px rgba(0,0,0,.06);text-align:left;width:100%;color:#222}
.ln-ph-field .l{display:block;font-size:12.5px;color:#6b7774;font-weight:500;margin-bottom:4px}
.ln-ph-field .box{display:flex;align-items:center;min-height:30px;border-bottom:2px solid #d8dedc;font-size:17px;font-weight:600;padding-bottom:2px}
.ln-ph-field .box .ph{color:#b3bcb9;font-weight:400}
.ln-ph-field.amt .box{font:700 24px var(--num);color:#0a6e5c}
.ln-ph-field.amt .box .cur{font-size:14px;color:#6b7774;margin-right:6px}
.ln-ph-field.typing .box{border-color:#0a6e5c}
.ln-ph-field.typing .box::after{content:"";width:2px;height:20px;background:#0a6e5c;margin-left:2px;animation:lnBlink .8s steps(1) infinite}
@keyframes lnBlink{50%{opacity:0}}
.ln-ph-choice{background:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 1px 3px rgba(0,0,0,.06)}
.ln-ph-choice .l{display:block;font-size:12.5px;color:#6b7774;font-weight:500;margin-bottom:8px}
.ln-ph-choice .opts{display:flex;flex-wrap:wrap;gap:8px}
.ln-ph-choice .opts button{position:relative;min-height:40px;padding:6px 14px;border-radius:var(--r-pill,999px);border:1.5px solid #cfd8d5;background:#fff;font-size:14px;font-weight:600;color:#33403c}
.ln-ph-choice .opts button.sel{background:#0a6e5c;border-color:#0a6e5c;color:#fff}
.ln-ph-btn{position:relative;width:100%;min-height:50px;border-radius:var(--r-pill,999px);background:#0a6e5c;color:#fff;font-size:16px;font-weight:600;margin-top:4px;box-shadow:none;transition:opacity .15s}
.ln-ph-btn:active{opacity:.85}
.ln-ph-btn.sec{background:#fff;color:#0a6e5c;border:1.5px solid #0a6e5c;box-shadow:none}
.ln-target{outline:3px solid var(--chb-yellow,#FFC72C);outline-offset:2px;animation:lnPulse 1.4s infinite;z-index:1}
.ln-ptr{position:absolute;right:10px;bottom:-14px;font-size:28px;line-height:1;pointer-events:none;animation:lnPoint 1s ease-in-out infinite;z-index:3}
.ln-ph-done{transition:background .3s}
.ln-ph-done.ln-ph-row,.ln-ph-done.ln-ph-field{background:#f1faf7}
.ln-tk-hint{display:flex;gap:8px;align-items:flex-end}
.ln-tk-hint .face{flex:none;width:58px;height:58px}
.ln-tk-hint .face img,.ln-tk-hint .face span{width:100%;height:100%;object-fit:contain;font-size:42px}
.ln-tk-hint .bub{flex:1;background:var(--card,#fff);border:none;border-radius:18px 18px 18px 4px;padding:10px 14px;font-size:14px;line-height:1.5;font-weight:500;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));color:var(--ink,#333)}
.ln-tk-hint .bub small{display:block;font-size:11.5px;color:var(--ink-2,#666);font-weight:400}
.ln-ok-ani{width:120px;height:120px}
.ln-ok-ani circle{fill:#0a6e5c;transform-origin:50% 50%;animation:lnPop .5s cubic-bezier(.34,1.56,.64,1) both}
.ln-ok-ani path{fill:none;stroke:#fff;stroke-width:9;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:80;stroke-dashoffset:80;animation:lnDraw .5s .35s ease-out forwards}
@keyframes lnDraw{to{stroke-dashoffset:0}}
.ln-receipt{width:100%;background:#fff;border-radius:18px;padding:14px 16px;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));text-align:left;font-size:14px}
.ln-receipt div{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px dashed #e2e6e5}
.ln-receipt div:last-child{border-bottom:0}
.ln-receipt span{color:#6b7774}
.ln-receipt b{text-align:right}
.ln-practice{display:flex;gap:10px;align-items:flex-start;text-align:left;font-size:14px;line-height:1.6;font-weight:400}
.ln-practice .em{font-size:26px;line-height:1}
.ln-tk-intro .ph-ic{width:84px;height:84px;border-radius:24px;background:var(--cbc,#0a6e5c);color:#fff;display:flex;align-items:center;justify-content:center;font-size:42px;border:none;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08))}

/* ---------- dock ---------- */
.ln-dock{position:relative;margin:0 10px 10px;display:flex;justify-content:flex-start;pointer-events:none}
.ln-dock>*{pointer-events:auto}
.ln-dcard{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:64px;padding:8px 12px;background:var(--card,#fff);border:none;border-radius:var(--r-card,24px);
  box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));text-align:left;animation:lnPop .4s cubic-bezier(.34,1.56,.64,1) both;max-width:420px;margin:0 auto}
.ln-dcard .im{flex:none;width:46px;height:46px;object-fit:contain}
.ln-dcard .im.sb-emoji{font-size:30px}
.ln-dcard .tx{flex:1;min-width:0}
.ln-dcard .k{display:flex;align-items:center;gap:2px;font-size:11.5px;font-weight:600;color:var(--chb-red,#D9322B);white-space:nowrap;overflow:hidden}
.ln-dcard .k .sb-muted{font-weight:500}
.ln-dcard .a{display:block;font-size:15px;font-weight:600;color:var(--ink,#333);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ln-dcard .t{display:block;font-size:12px;font-weight:400;color:var(--ink-2,#666);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ln-dcard .go{flex:none;width:34px;height:34px;border-radius:50%;background:var(--chb-red,#D9322B);color:#fff;border:none;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:18px}
.ln-dmin{position:absolute;top:-22px;right:-4px;width:44px;height:44px;display:flex;align-items:center;justify-content:center}
.ln-dmin i{width:26px;height:26px;border-radius:50%;background:var(--chb-yellow,#FFC72C);border:none;font-style:normal;font-weight:700;font-size:13px;line-height:26px;text-align:center;box-shadow:none;color:var(--ink,#333)}
.ln-dpill{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:6px 16px;background:var(--card,#fff);border:none;border-radius:var(--r-pill,999px);
  box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));font-weight:600;font-size:14px;color:var(--ink,#333);animation:lnPop .35s cubic-bezier(.34,1.56,.64,1) both}
.ln-dpill .dot{width:8px;height:8px;border-radius:50%;background:var(--chb-red,#D9322B);border:none}

/* ---------- growth ---------- */
.ln-gh{display:flex;align-items:center;gap:12px}
.ln-gh .av{flex:none;width:64px;height:64px;border-radius:50%;background:var(--p-yellow,#FFF6DA);border:none;overflow:hidden;display:flex;align-items:center;justify-content:center}
.ln-gh .av img{width:100%;height:100%;object-fit:cover}
.ln-gh .av .sb-emoji{font-size:36px}
.ln-gh .nm{flex:1;min-width:0}
.ln-gh .nm b{display:block;font-size:19px;font-weight:700;color:var(--ink,#333);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ln-gh .nm .ln-chips{justify-content:flex-start;margin-top:4px}
.ln-gstats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.ln-gstats div{background:var(--pill,#ECECEC);border:none;border-radius:16px;padding:8px 4px;text-align:center}
.ln-gstats b{display:block;font:700 20px var(--num);color:var(--ink,#333)}
.ln-gstats small{font-size:11.5px;font-weight:500;color:var(--ink-2,#666);white-space:nowrap}
.ln-radar{display:block;width:100%;max-width:300px;margin:0 auto}
.ln-radar .poly{transform-origin:150px 132px;animation:lnRadar 1s cubic-bezier(.34,1.4,.64,1) both}
@keyframes lnRadar{from{transform:scale(0);opacity:0}}
.ln-radar text{font-family:var(--round);font-weight:600;fill:var(--ink,#333)}
.ln-radar .val{font-family:var(--num);font-weight:700;fill:var(--chb-red,#D9322B)}
.ln-radar-note{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;font-size:13px;font-weight:500;color:var(--ink-2,#666)}
.ln-island-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ln-irow{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;aspect-ratio:1;width:100%;padding:5px;min-width:0;line-height:1.2;text-align:center}
.ln-irow .im{width:clamp(54px,15vw,76px);height:clamp(54px,15vw,76px);object-fit:contain}
.ln-irow .mid{width:100%;display:grid;justify-items:center;gap:2px}
.ln-irow .mid b{font-size:15px}
.ln-irow small{font-size:12px;color:var(--brown-2)}
.ln-segs{display:flex;width:72%;max-width:96px;gap:3px}
.ln-segs i{flex:1;height:7px;border-radius:5px;background:var(--cream-2);border:1px solid var(--brown-3)}
.ln-segs i.on{background:var(--mint);border-color:var(--mint-d)}
.ln-irow .rt{display:flex;align-items:center;justify-content:center;gap:5px;flex-wrap:wrap}
.ln-irow .ln-stars{font-size:13px}
.ln-badges{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));justify-items:center;gap:12px}
.ln-badge{--rim:#a36b25;--metal:#ffda76;--face:#fff1c6;position:relative;isolation:isolate;display:grid;place-items:center;width:min(100%,84px);aspect-ratio:1;border:0;border-radius:50%;background:none}
.ln-badge::before{content:"";position:absolute;inset:0;z-index:-2;background:var(--rim);clip-path:polygon(50.0% 0.0%,57.6% 6.7%,67.1% 3.0%,72.0% 11.9%,82.1% 11.7%,83.7% 21.7%,93.3% 25.0%,91.3% 35.0%,99.2% 41.3%,94.0% 50.0%,99.2% 58.7%,91.3% 65.0%,93.3% 75.0%,83.7% 78.3%,82.1% 88.3%,72.0% 88.1%,67.1% 97.0%,57.6% 93.3%,50.0% 100.0%,42.4% 93.3%,32.9% 97.0%,28.0% 88.1%,17.9% 88.3%,16.3% 78.3%,6.7% 75.0%,8.7% 65.0%,0.8% 58.7%,6.0% 50.0%,0.8% 41.3%,8.7% 35.0%,6.7% 25.0%,16.3% 21.7%,17.9% 11.7%,28.0% 11.9%,32.9% 3.0%,42.4% 6.7%)}
.ln-badge::after{content:"";position:absolute;inset:12%;z-index:-1;border-radius:50%;border:3px solid var(--metal);background:var(--face);box-shadow:0 0 0 2px var(--rim),inset 0 0 0 1px var(--rim)}
.ln-badge .ic{font-size:28px;line-height:1}.ln-badge img.ic{width:58%;height:58%;object-fit:contain}
.ln-badge.off{--rim:#9b9285;--metal:#d2cabd;--face:#e9e4dc}
.ln-badge.off .ic{filter:grayscale(1);opacity:.65}
.ln-dialog{width:min(360px,calc(100% - 32px));max-height:85dvh;padding:18px;color:var(--brown);margin:auto}
.ln-dialog[open]{display:flex;flex-direction:column;gap:12px}
.ln-dialog::backdrop{background:rgba(59,42,32,.48)}
.ln-dialog-body{min-height:0;overflow:auto;overscroll-behavior:contain;line-height:1.6;font-size:14px}
.ln-dialog-body p,.ln-dialog-body ul,.ln-dialog-body ol{margin:4px 0 10px}
.ln-dialog-body ul,.ln-dialog-body ol{padding-left:1.5em}
.ln-dialog-body summary{cursor:pointer;padding:10px 0;font-weight:800}
.ln-dialog-body details{border-top:1px solid var(--line)}
.ln-dialog-body h4{margin:12px 0 2px}
.ln-dialog .sb-btn{align-self:flex-end;flex:none}
.ln-tl{position:relative;list-style:none;margin:0;padding:0 0 0 36px}
.ln-tl::before{content:"";position:absolute;left:12px;top:6px;bottom:6px;border-left:2px dashed var(--line,#EBEBEB)}
.ln-tl li{position:relative;padding:6px 0 10px}
.ln-tl li .ic{position:absolute;left:-36px;top:4px;width:24px;height:24px;border-radius:50%;background:var(--card,#fff);border:1.5px solid var(--line,#EBEBEB);display:flex;align-items:center;justify-content:center;font-size:11px}
.ln-tl li b{display:block;font-size:14px;font-weight:600;line-height:1.45;color:var(--ink,#333)}
.ln-tl li small{font-size:12px;color:var(--ink-2,#666);font-weight:400}
.ln-gfoot{display:flex;flex-direction:column;gap:10px;margin-top:4px}
/* ---------- consent ---------- */
.ln-consent-card{background:var(--card,#fff);border:none;border-radius:var(--r-card,24px);padding:16px;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));text-align:left;display:flex;flex-direction:column;gap:10px}
.ln-consent-row{display:flex;align-items:flex-start;gap:10px;cursor:pointer}
.ln-consent-row input[type="checkbox"]{width:22px;height:22px;accent-color:var(--cbc,#0a6e5c);margin-top:2px;flex:none;cursor:pointer}
.ln-consent-txt b{display:block;font-size:14.5px;font-weight:600;color:var(--ink,#333)}
.ln-consent-txt small{display:block;font-size:12.5px;color:var(--ink-2,#666);font-weight:400;line-height:1.45;margin-top:2px}
.ln-consent-card .req{color:var(--chb-red,#D9322B);font-weight:600}
.ln-consent-card .opt{color:var(--cbc,#0a6e5c);font-weight:600}

/* ---------- beginner tasks ---------- */
.ln-btask-list{display:flex;flex-direction:column;gap:10px;margin:10px 0}
.ln-btask-item{display:flex;align-items:center;gap:10px;background:var(--card,#fff);border:1.5px solid var(--line,#EBEBEB);border-radius:18px;padding:12px 14px;box-shadow:none}
.ln-btask-item.done{background:var(--p-mint,#DCF1F0);border-color:transparent;color:#1F7A6F}
.ln-btask-ic{width:40px;height:40px;border-radius:12px;background:var(--pill,#ECECEC);border:none;display:grid;place-items:center;font-size:22px;flex:none}
.ln-btask-txt{flex:1;min-width:0;font-size:14px;font-weight:600;color:var(--ink,#333)}
.ln-btask-btn{flex:none;width:44px;min-height:44px;padding:0;font-size:20px;border-radius:50%}

/* ---------- ticker ---------- */
#sb-ticker{position:relative;margin:0 10px 6px;height:32px;border-radius:var(--r-pill,999px);background:rgba(255,255,255,.94);border:none;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));
  display:flex;align-items:center;overflow:hidden;padding:0 10px;font:500 12px/1 var(--round);color:var(--ink,#333);pointer-events:auto;cursor:pointer}
#sb-ticker .badge{flex:none;display:inline-flex;align-items:center;gap:3px;background:var(--chb-yellow,#FFC72C);border:none;border-radius:var(--r-pill,999px);padding:2px 8px;font-size:11px;font-weight:600;color:var(--ink,#333);margin-right:6px}
#sb-ticker .track{display:flex;white-space:nowrap;animation:sbTicker 24s linear infinite}
#sb-ticker:hover .track{animation-play-state:paused}
#sb-ticker .t-item{display:inline-block;padding:0 24px}
#sb-ticker .t-static{display:inline-block;padding-left:4px}
@keyframes sbTicker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}

/* ---------- university ---------- */
.ln-uni-head{background:var(--card,#fff);padding:16px;border-bottom:1px solid var(--line,#EBEBEB);text-align:center}
.ln-uni-degree{display:flex;align-items:center;justify-content:center;gap:8px;font:600 16px var(--round);color:var(--ink,#333);margin-bottom:8px}
.ln-uni-degree .deg-badge{display:inline-flex;align-items:center;gap:4px;padding:4px 12px;background:var(--chb-yellow,#FFC72C);border:none;border-radius:var(--r-pill,999px);box-shadow:none;font-weight:600;color:var(--ink,#333)}
.ln-uni-colleges{display:grid;gap:12px;padding:14px 12px 28px}
.ln-college{background:var(--card,#fff);border:none;border-radius:var(--r-card,24px);padding:16px;box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08))}
.ln-college-art{display:block;width:100%;height:clamp(88px,25vw,120px);object-fit:contain;padding:5px;border-radius:14px;background:var(--ln-college-bg,#eff6fb);margin-bottom:10px}
.ln-college-art.sb-emoji{display:grid;place-items:center;font-size:40px}
.ln-college-h{display:flex;align-items:center;gap:8px;font:600 16px var(--round);margin-bottom:10px}
.ln-college-courses{display:grid;gap:8px}
.ln-course-btn{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:var(--pill,#ECECEC);border:none;border-radius:14px;padding:10px 12px;font:500 13px var(--round);color:var(--ink,#333);transition:opacity .15s}
.ln-course-btn:active{opacity:.8}
.ln-course-btn.done{background:var(--p-mint,#DCF1F0);border-color:transparent;color:#1F7A6F}
.ln-scn{margin-top:12px;padding-top:10px;border-top:1px dashed var(--line,#EBEBEB)}
.ln-scn-h{display:flex;align-items:center;gap:6px;font:600 13px var(--round);color:var(--ink-2,#666);margin-bottom:8px}
.ln-scn-list{display:grid;gap:8px}
.ln-scn-btn{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:var(--card,#fff);border:1.5px solid var(--line,#EBEBEB);border-radius:14px;padding:9px 12px;font:500 13px var(--round);color:var(--ink,#333);cursor:pointer}
.ln-scn-btn.cur{border-color:var(--chb-yellow,#FFC72C);background:#FFF8E1}
.ln-scn-btn.done{background:var(--p-mint,#DCF1F0);border-color:transparent;color:#1F7A6F}
.ln-scn-btn .scn-ic{font-size:18px}
.ln-scn-btn .scn-t{flex:1;display:flex;flex-direction:column;gap:2px}
.ln-scn-btn .scn-t small{font-size:11px;color:var(--ink-2,#666);font-weight:500}
.ln-scn-btn .scn-st{font-size:11px;font-weight:600;white-space:nowrap}
.ln-scn-more summary{cursor:pointer;font:600 12px var(--round);color:var(--ink-2,#666);padding:4px 2px;list-style:none}
.ln-scn-more summary::-webkit-details-marker{display:none}
.ln-scn-more[open] summary{margin-bottom:8px}
.ln-course-btn .cr-badge{flex:none;margin-left:auto;font:600 11px var(--round);padding:2px 8px;border-radius:var(--r-pill,999px);background:var(--card,#fff);border:none;color:var(--ink-2,#666)}

@media (max-width:350px){
  .ln-title{font-size:20px}.ln-q{font-size:18px}.ln-qcard{font-size:16px}
  .ln-pcard{min-height:118px;padding:10px 6px}.ln-pcard .em{font-size:34px}
  .ln-stop{width:86%}
}
@media (prefers-reduced-motion:reduce){.ln-pup,.ln-ptr,.ln-target{animation:none!important}#sb-ticker .track{animation:none!important}}
`);

  /* ================= 1. onboarding ================= */
  let obActive = false;
  function onboarding() {
    const D = DATA();
    const items = Array.isArray(D.onboarding) ? D.onboarding : [];
    const P = personas();
    const prev = SB.state.profile || {};
    const pItem = items.find((i) => i.id === 'persona');
    const gItem = items.find((i) => i.id === 'goal') || GOAL_FB;
    let know = items.filter((i) => i.answer != null);
    if (!know.length) know = KNOW_FB;
    const extra = items.filter((i) => i.id !== 'persona' && i.id !== 'goal' && i.answer == null && i.options && i.options.length);
    const personaOpts = pItem && pItem.options && pItem.options.length
      ? normOpts(pItem.options).map((o) => Object.assign({}, P[o.value] || {}, o))
      : Object.entries(P).map(([k, v]) => ({ value: k, label: v.label, emoji: v.emoji, desc: v.desc }));

    const ob = { name: prev.name || '', persona: 'starter', goal: null, prefs: {}, answers: [] };
    const steps = ['consent', 'welcome', 'goal', ...extra.map((_, i) => 'x' + i), ...know.map((_, i) => 'k' + i), 'result'];
    const total = steps.length - 2;
    let done = false;
    obActive = true; renderDock();

    const box = h('div', { class: 'ln-obox' });
    const ov = openOv({ title: '入島問卷', theme: 'ln-ob', content: box, onClose: () => {
      obActive = false;
      if (!done && !SB.state.onboarded) applyProfile(true);
      renderDock();
    } });

    const progress = (i) => h('div', { class: 'ln-prog', 'aria-label': `第 ${i} 步，共 ${total} 步` },
      h('div', { class: 'ln-bar' }, h('i', { style: { width: (i / total) * 100 + '%' } })), h('span', null, `${i} / ${total}`));

    function go(i) {
      const s = steps[i];
      if (s === 'consent') return swap(box, consentStep());
      if (s === 'welcome') return swap(box, welcome());
      if (s === 'goal') return swap(box, cardStep(i, gItem.q, normOpts(gItem.options), 'list', (v) => { ob.goal = v; }, ob.goal, gItem.say));
      if (s[0] === 'x') { const it = extra[+s.slice(1)]; return swap(box, cardStep(i, it.q, normOpts(it.options), 'list', (v) => { ob.prefs[it.id] = v; }, ob.prefs[it.id], it.say)); }
      if (s[0] === 'k') return swap(box, knowStep(i, know[+s.slice(1)], +s.slice(1)));
      return swap(box, result());
    }

    function consentStep() {
      const reqCb = h('input', { type: 'checkbox', id: 'ob-c-req', checked: true });
      const mktCb = h('input', { type: 'checkbox', id: 'ob-c-mkt', checked: SB.state.consent ? !!SB.state.consent.marketing : false });
      const errTxt = h('p', { class: 'sb-muted', style: 'color:var(--chb-red,#D9322B);font-weight:600;display:none;margin:4px 0 0;' }, '⚠️ 請先勾選必要同意以開啟柴寶島');

      const onConfirm = () => {
        if (!reqCb.checked) {
          errTxt.style.display = 'block';
          return;
        }
        SB.setConsent({ data: true, marketing: !!mktCb.checked });
        go(1);
      };

      return h('div', { class: 'ln-wrap ln-center' },
        h('div', { class: 'ln-welcome-bg' }, SB.img('shiba-cheer', '柴寶歡呼', 'ln-pup')),
        h('h2', { class: 'ln-title' }, '服務授權與同意'),
        h('p', { class: 'ln-sub' }, '在進入柴寶島前，請確認兩層資料授權：'),
        h('div', { class: 'ln-consent-card' },
          h('label', { class: 'ln-consent-row' },
            reqCb,
            h('div', { class: 'ln-consent-txt' },
              h('b', null, h('span', { class: 'req' }, '【必要】'), '使用帳戶與交易資料讓小島運作'),
              h('small', null, '讓柴寶島即時同步你的帳戶與服務狀態，提供更貼近你的學習內容。'))),
          h('hr', { style: 'border:0;border-top:1.5px dashed var(--line,#EBEBEB);margin:4px 0;' }),
          h('label', { class: 'ln-consent-row' },
            mktCb,
            h('div', { class: 'ln-consent-txt' },
              h('b', null, h('span', { class: 'opt' }, '【可選】'), '開啟個人化專屬權益推薦'),
              h('small', null, '開啟後柴寶會依你的島推薦專屬權益與活動優惠；不開啟亦不影響島嶼學習與遊戲功能。')))),
        errTxt,
        h('div', { class: 'ln-btns' }, h('button', { class: 'sb-btn block', onclick: onConfirm }, '同意並開始 ⛵')));
    }

    function welcome() {
      const inp = h('input', { type: 'text', maxlength: '12', placeholder: '例如：小明', value: ob.name, autocomplete: 'nickname', enterkeyhint: 'go',
        oninput: (e) => { ob.name = e.target.value.trim(); }, onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); go(2); } } });
      return h('div', { class: 'ln-wrap ln-center' },
        h('div', { class: 'ln-welcome-bg' }, SB.img('shiba-wave', '柴寶揮手', 'ln-pup')),
        h('h2', { class: 'ln-title ln-hello' }, '歡迎來到', h('span', null, '柴寶島')),
        h('p', { class: 'ln-sub' }, '我是柴寶！回答幾個小問題，', h('br'), '我幫你規劃專屬的學習航線 🧭'),
        h('label', { class: 'ln-name' }, '怎麼稱呼你？（可以不填）', inp),
        h('div', { class: 'ln-btns' }, h('button', { class: 'sb-btn block', onclick: () => go(2) }, '開始冒險 ⛵')),
        h('button', { class: 'ln-link', onclick: () => { ob.name = inp.value.trim(); skip(); } }, '先略過，直接逛逛'));
    }

    function cardStep(i, q, opts, layout, set, cur, say) {
      let lock = false;
      const pick = (o, el) => {
        if (lock) return; lock = true;
        set(o.value);
        SB.$$('.sel', wrap).forEach((x) => x.classList.remove('sel'));
        el.classList.add('sel');
        setTimeout(() => alive(ov) && go(i + 1), 360);
      };
      const list = layout === 'grid'
        ? h('div', { class: 'ln-grid2' }, opts.map((o) => {
          const el = h('button', { class: 'ln-pcard' + (cur === o.value ? ' sel' : ''), onclick: () => pick(o, el) },
            o.img ? SB.img(o.img, '', 'em', o.emoji) : h('span', { class: 'em' }, o.emoji || '🙂'), h('b', null, o.label), o.desc ? h('small', null, o.desc) : null);
          return el;
        }))
        : h('div', { class: 'ln-opts' }, opts.map((o) => {
          const el = h('button', { class: 'ln-opt' + (cur === o.value ? ' sel' : ''), onclick: () => pick(o, el) },
            o.img ? SB.img(o.img, '', 'em', o.emoji) : h('span', { class: 'em' }, o.emoji || '✨'), h('span', { class: 'tx' }, o.label, o.desc ? h('small', null, o.desc) : null));
          return el;
        }));
      const wrap = h('div', { class: 'ln-wrap' }, progress(i), sayRow(say), h('h2', { class: 'ln-q' }, q), list,
        h('button', { class: 'ln-link', onclick: () => go(i - 1) }, '‹ 上一步'));
      return wrap;
    }

    function knowStep(i, item, k) {
      const opts = normOpts(item.options);
      const ans = answerIndex(item, opts);
      const fbBox = h('div');
      const optEls = opts.map((o, j) => h('button', { class: 'ln-opt', onclick: () => choose(j) },
        o.emoji ? h('span', { class: 'em' }, o.emoji) : h('span', { class: 'k' }, 'ABCDEF'[j]), h('span', { class: 'tx' }, o.label)));
      const list = h('div', { class: 'ln-opts' }, optEls);
      function choose(j) {
        if (list.classList.contains('lock')) return;
        list.classList.add('lock');
        const ok = j === ans;
        ob.answers[k] = { concept: item.concept, ok };
        optEls.forEach((el, x) => { if (x === ans) el.classList.add('ok'); else if (x === j) el.classList.add('no', 'ln-shake'); else el.classList.add('dim'); });
        const last = i + 1 === steps.length - 1;
        fbBox.append(feedback(ok, item.explain || (ok ? '你已經有不錯的觀念囉！' : `正確答案是「${opts[ans] ? opts[ans].label : ''}」，等等到島上我再仔細說給你聽！`)),
          h('div', { class: 'ln-btns' }, h('button', { class: 'sb-btn block', onclick: () => go(i + 1) }, last ? '看我的專屬航線 🧭' : '下一題')));
        setTimeout(() => fbBox.scrollIntoView({ behavior: SB.REDUCED ? 'auto' : 'smooth', block: 'nearest' }), 80);
      }
      return h('div', { class: 'ln-wrap' }, progress(i), sayRow(item.say),
        h('div', { class: 'ln-chips', style: 'justify-content:flex-start' }, h('span', { class: 'sb-chip' }, `🧠 小小知識檢查 ${k + 1}/${know.length}`)),
        h('h2', { class: 'ln-q' }, item.q), list, fbBox);
    }

    function calc() {
      const score = ob.answers.filter((a) => a && a.ok).length;
      const level = Math.max(1, Math.min(3, Math.round((score * 3) / know.length)));
      const persona = 'starter';
      const goal = ob.goal || 'basic';
      return { score, level, persona, goal, route: buildRoute(P, persona, goal) };
    }

    function result() {
      const r = calc();
      const route = h('div', { class: 'ln-route' });
      r.route.forEach((id, n) => {
        const d = isl(id);
        if (n) route.append(h('div', { class: 'ln-paw', 'aria-hidden': 'true' }, '🐾🐾'));
        route.append(h('div', { class: 'ln-stop' + (n === 0 ? ' first' : '') + (n % 2 ? ' alt' : ''), style: { animationDelay: n * 0.09 + 's' } },
          h('span', { class: 'num' }, n + 1), SB.img(d.img, '', 'im'),
          h('div', null, n === 0 ? h('span', { class: 'tag' }, '第一站') : null, h('b', null, d.name), h('small', null, d.service || ''))));
      });
      return h('div', { class: 'ln-wrap' },
        h('div', { class: 'ln-center', style: 'display:flex;flex-direction:column;gap:4px' },
          SB.img('shiba-cheer', '柴寶歡呼', 'ln-pup'), h('h2', { class: 'ln-title' }, '你的專屬航線'),
          h('p', { class: 'ln-sub' }, `知識檢查答對 ${r.score} / ${know.length} 題`)),
        h('div', { class: 'sb-card ln-res-head' }, SB.img('shiba-head', '柴寶', 'em', '🐾'),
          h('div', { style: 'flex:1' }, h('b', null, (ob.name ? ob.name + '，' : '') + '一起展開理財馬拉松吧！'),
            h('div', { class: 'ln-chips', style: 'justify-content:flex-start;margin-top:4px' }, h('span', { class: 'sb-chip' }, '🎯 ' + goalLabel(r.goal))))),
        route,
        h('div', { class: 'ln-btns' },
          h('button', { class: 'sb-btn block', onclick: () => { finish(); if (SB.marathon && typeof SB.marathon.open === 'function') setTimeout(() => SB.marathon.open(), 420); } }, '🏃 選擇理財馬拉松'),
          h('button', { class: 'sb-btn alt block', onclick: finish }, '出發！登上第一座島 ⛵')),
        h('button', { class: 'ln-link', onclick: () => go(0) }, '重新填寫'));
    }

    function goalLabel(v) { const o = normOpts(gItem.options).find((x) => x.value === v); return o ? o.label : '認識金融'; }

    function applyProfile(skipped) {
      const r = skipped
        ? { level: prev.level || 1, persona: 'starter', goal: ob.goal || prev.goal || 'basic' }
        : calc();
      if (!r.route) r.route = buildRoute(P, r.persona, r.goal);
      SB.setProfile(Object.assign({ name: ob.name, persona: r.persona, goal: r.goal, level: r.level },
        Object.keys(ob.prefs).length ? { prefs: ob.prefs } : null));
      SB.setRoute(r.route);
      SB.setOnboarded(true);
      return r;
    }

    function finish() {
      if (done) return; done = true;
      const firstTime = !SB.state.badges.includes('first-step');
      const r = applyProfile(false);
      ob.answers.forEach((a) => a && SB.recordConcept(a.concept, a.ok));
      SB.giveBadge('first-step');
      SB.emit('profile');
      if (firstTime) SB.addCoins(50, '入島禮');
      SB.track('onboard', null);
      SB.confetti();
      ov.close();
      afterOnboard(r.route[0]);
    }
    function skip() {
      if (done) return; done = true;
      const r = applyProfile(true);
      SB.emit('profile');
      ov.close();
      afterOnboard(r.route[0]);
    }
    function afterOnboard(first) {
      obActive = false;
      renderDock();
      setTimeout(() => {
        const n = SB.state.profile.name;
        SB.say(`${n ? n + '，' : ''}專屬理財學習航線準備好了！跟著航線一起完成八座島的挑戰吧 🌿`, 'cheer', 5000);
        SB.emit('nav', { island: first || 'savings' });
      }, 360);
    }
    go(0);
  }

  function buildRoute(P, persona, goal) {
    const ids = IDS();
    let r = (((P || personas())[persona] || {}).route || ids).filter((id) => ids.includes(id));
    ids.forEach((id) => { if (!r.includes(id)) r.push(id); });
    r = [...new Set(r)];
    const front = { save: ['savings'], invest: ['invest'], protect: ['insure'], debt: ['credit', 'loan'] }[goal] || [];
    return [...front.filter((x) => ids.includes(x)), ...r.filter((x) => !front.includes(x))];
  }

  function sayRow(text) {
    if (!text) return null;
    return h('div', { class: 'ln-say' }, h('div', { class: 'face' }, SB.img('shiba-head', '柴寶')), h('div', { class: 'bub' }, text));
  }
  function feedback(ok, text, extraLine) {
    const face = h('div', { class: 'face' }, SB.img(ok ? 'shiba-cheer' : 'shiba-oops', '柴寶'));
    return h('div', { class: 'ln-fb ' + (ok ? 'good' : 'bad'), role: 'status' }, face,
      h('div', { class: 'bub' }, h('b', null, ok ? '答對了！🎉' : '差一點點！'), text, extraLine ? h('em', null, extraLine) : null));
  }

  /* ================= 2. adaptive quiz ================= */
  function startQuiz(id) {
    const d = isl(id);
    const pool = (d.quiz || []).map((q, i) => {
      const opts = normOpts(q.options);
      return { _i: i, level: Math.max(1, Math.min(3, q.level | 0 || 1)), concept: q.concept || 'general', q: q.q, opts, ans: answerIndex(q, opts), explain: q.explain || '' };
    }).filter((q) => q.opts.length >= 2 && q.ans >= 0 && q.ans < q.opts.length);
    if (!pool.length) {
      SB.modal({ title: '題庫建造中 🚧', html: `「${d.name}」的小測驗還在準備，先去讀圖解或玩遊戲吧！` });
      return;
    }
    const N = Math.min(5, pool.length);
    const box = h('div');
    const ov = openOv({ title: `${d.name}・小測驗`, theme: 'ln-quiz', content: box });
    let st;

    function reset() {
      st = { level: SB.difficulty(id), used: new Set(), asked: [], queue: [], hintUsed: false, startLv: 0 };
      st.startLv = st.level;
    }
    reset();

    function intro() {
      swap(box, h('div', { class: 'ln-wrap ln-center' },
        SB.img('shiba-think', '柴寶思考', 'ln-pup'),
        h('h2', { class: 'ln-title' }, '適性小測驗'),
        h('p', { class: 'ln-sub' }, `共 ${N} 題。答對題目會升級、答錯會降級，`, h('br'), '柴寶會依你的表現調整難度！'),
        h('div', { class: 'ln-chips' }, h('span', { class: 'sb-chip' }, '📝 ' + N + ' 題'), h('span', { class: 'sb-chip' }, '起始難度'), lvBadge(st.level),
          h('span', { class: 'sb-chip' }, '💡 柴寶提示 ×1')),
        h('p', { class: 'ln-note' }, '答對 70% 以上，島嶼建設 +1 🏗️'),
        h('div', { class: 'ln-btns' }, h('button', { class: 'sb-btn block', onclick: next }, '開始作答'))));
    }

    function pick() {
      const cand = pool.filter((q) => !st.used.has(q._i));
      if (!cand.length) return null;
      const n = st.asked.length;
      const lastOne = n === N - 1;
      // requeued concept (asked wrong earlier)
      for (let k = 0; k < st.queue.length; k++) {
        const it = st.queue[k];
        if (n < it.after && !lastOne) continue;
        const qs = cand.filter((q) => q.concept === it.c);
        st.queue.splice(k, 1); k--;
        if (qs.length) return qs.sort((a, b) => Math.abs(a.level - st.level) - Math.abs(b.level - st.level))[0];
      }
      const seen = ((SB.state.lnSeen || {})[id]) || [];
      const askedC = new Set(st.asked.map((a) => a.q.concept));
      const score = (q) => {
        const acc = SB.conceptAccuracy(q.concept);
        return Math.abs(q.level - st.level) * 10 + (acc == null ? -2 : acc * 6) + (seen.includes(q._i) ? 3 : 0) + (askedC.has(q.concept) ? 4 : 0) + Math.random() * 2;
      };
      return cand.map((q) => [score(q), q]).sort((a, b) => a[0] - b[0])[0][1];
    }

    function next() {
      if (!alive(ov)) return;
      if (st.asked.length >= N) return end();
      const q = pick();
      if (!q) return end();
      st.used.add(q._i);
      showQ(q);
    }

    function showQ(q) {
      const n = st.asked.length + 1;
      const fbBox = h('div', { style: 'display:flex;flex-direction:column;gap:12px' });
      const optEls = q.opts.map((o, j) => h('button', { class: 'ln-opt', onclick: () => choose(j) },
        h('span', { class: 'k' }, 'ABCDEF'[j]), h('span', { class: 'tx' }, o.label)));
      const list = h('div', { class: 'ln-opts' }, optEls);
      const canHint = () => !st.hintUsed && q.opts.length > 2 && SB.state.coins >= 5;
      const hintBtn = h('button', { class: 'ln-hint', disabled: !canHint(), onclick: hint },
        '💡 柴寶提示（50/50）', h('span', { class: 'sb-chip' }, '🪙 5'));
      if (!st.hintUsed && SB.state.coins < 5) hintBtn.title = '柴寶幣不足';
      function hint() {
        if (!canHint() || list.classList.contains('lock')) return;
        if (!spend(5, '柴寶提示')) return;
        st.hintUsed = true; hintBtn.disabled = true;
        const wrong = q.opts.map((_, j) => j).filter((j) => j !== q.ans).sort(() => Math.random() - 0.5).slice(0, q.opts.length >= 4 ? 2 : 1);
        wrong.forEach((j) => { optEls[j].classList.add('gone'); optEls[j].setAttribute('aria-disabled', 'true'); });
        hintBtn.textContent = '💡 柴寶幫你刪掉了不可能的選項，加油！';
      }
      function choose(j) {
        if (list.classList.contains('lock')) return;
        list.classList.add('lock'); hintBtn.disabled = true;
        const ok = j === q.ans;
        const fromLv = st.level;
        st.asked.push({ q, ok, pick: j, lv: fromLv });
        SB.recordConcept(q.concept, ok, id);
        const seen = (SB.state.lnSeen = SB.state.lnSeen || {});
        const arr = (seen[id] = seen[id] || []);
        if (!arr.includes(q._i)) arr.push(q._i);
        SB.save();
        optEls.forEach((el, x) => { if (x === q.ans) el.classList.add('ok'); else if (x === j) el.classList.add('no', 'ln-shake'); else el.classList.add('dim'); });
        let extraLine = '';
        if (ok) {
          st.level = Math.min(3, st.level + 1);
          if (st.level > fromLv) extraLine = `下一題升級到「${LV[st.level]}」⬆️`;
        } else {
          st.level = Math.max(1, st.level - 1);
          const more = pool.some((x) => x.concept === q.concept && !st.used.has(x._i));
          if (more && !st.queue.some((x) => x.c === q.concept)) { st.queue.push({ c: q.concept, after: st.asked.length + 1 }); extraLine = `等等再出一題「${conceptName(q.concept)}」給你複習 💪`; }
          else if (st.level < fromLv) extraLine = `下一題先降到「${LV[st.level]}」，穩穩來！`;
        }
        const last = st.asked.length >= N;
        fbBox.append(feedback(ok, q.explain || (ok ? '觀念很清楚！' : `正確答案是「${q.opts[q.ans].label}」。`), extraLine),
          h('button', { class: 'sb-btn block', onclick: next }, last ? '看結果 🏁' : '下一題 →'));
        setTimeout(() => fbBox.scrollIntoView({ behavior: SB.REDUCED ? 'auto' : 'smooth', block: 'nearest' }), 80);
      }
      swap(box, h('div', { class: 'ln-wrap' },
        h('div', { class: 'ln-qtop' }, h('span', { class: 'cnt' }, `第 ${n} / ${N} 題`), h('span', { class: 'sp' }), lvBadge(q.level)),
        h('div', { class: 'ln-bar', style: 'height:8px' }, h('i', { style: { width: ((n - 1) / N) * 100 + '%', background: 'var(--chb-red,#D9322B)' } })),
        h('div', { class: 'sb-card ln-qcard' }, h('span', { class: 'cc' }, '# ' + conceptName(q.concept)), h('div', null, q.q)),
        list, hintBtn, fbBox));
    }

    function end() {
      const correct = st.asked.filter((a) => a.ok).length;
      const n = st.asked.length || 1;
      const pct = Math.round((correct / n) * 100);
      const nStars = pct === 100 ? 3 : pct >= 80 ? 2 : pct >= 60 ? 1 : 0;
      const before = SB.islandLevel(id);
      SB.addSkill(d.dim, correct * 3);
      SB.markMilestone(id, 'quiz', pct);
      if (SB.islandLevel(id) === before) SB.log('quiz', id, `${d.name}・小測驗 ${pct}%`);
      if (pct === 100) { SB.giveBadge('quiz-ace'); SB.confetti(); }
      setTimeout(() => SB.addCoins(correct * 4, '小測驗'), 450);

      // per-concept
      const byC = {};
      st.asked.forEach((a) => { const c = (byC[a.q.concept] = byC[a.q.concept] || { r: 0, w: 0 }); a.ok ? c.r++ : c.w++; });
      const cRows = Object.entries(byC).map(([c, v]) => {
        const acc = SB.conceptAccuracy(c); const ap = acc == null ? 0 : Math.round(acc * 100);
        return h('div', { class: 'ln-crow' },
          h('div', { class: 'nm' }, conceptName(c), h('small', null, `累積正確率 ${ap}%`)),
          h('span', { class: 'mk' }, v.r ? h('b', { class: 'r' }, '答對 ' + v.r) : null, v.w ? h('b', { class: 'w' }, '答錯 ' + v.w) : null),
          h('div', { class: 'ln-bar' }, h('i', { style: { width: ap + '%', background: ap < 60 ? 'var(--chb-red,#D9322B)' : '#1F7A6F' } })));
      });
      const wrongs = st.asked.filter((a) => !a.ok);
      const R = 62, C = 2 * Math.PI * R;
      const ringFg = h('div', { html: `<svg viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="${R}" fill="none" stroke="var(--line,#EBEBEB)" stroke-width="14"/><circle class="fg" cx="75" cy="75" r="${R}" fill="none" stroke="${pct >= 70 ? '#1F7A6F' : 'var(--chb-red,#D9322B)'}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg>` }).firstChild;
      const ring = h('div', { class: 'ln-ring', role: 'img', 'aria-label': `正確率 ${pct}%` }, ringFg, h('div', { class: 'v' }, pct + '%', h('small', null, `答對 ${correct}/${n}`)));
      requestAnimationFrame(() => requestAnimationFrame(() => { const fg = SB.$('circle.fg', ring); if (fg) fg.style.strokeDashoffset = C * (1 - pct / 100); }));
      const msg = pct === 100 ? '全對！你是金融小天才！' : pct >= 80 ? '超棒的！觀念很紮實' : pct >= 60 ? '不錯喔，再複習一下就更穩了' : '沒關係，柴寶陪你再練一次！';
      swap(box, h('div', { class: 'ln-wrap' },
        h('div', { class: 'ln-center', style: 'display:flex;flex-direction:column;gap:8px;align-items:center' },
          ring, h('div', { class: 'ln-big-stars' }, stars(nStars)),
          h('h2', { class: 'ln-title' }, msg),
          h('div', { class: 'ln-chips' }, h('span', { class: 'sb-chip' }, `🪙 +${correct * 4}`), h('span', { class: 'sb-chip' }, `🎚️ 難度 ${LV[st.startLv]} → ${LV[st.level]}`))),
        h('p', { class: 'ln-note' + (pct >= 70 ? ' ok' : '') }, pct >= 70 ? `🏗️ ${d.name}「測驗過關」建設完成！` : '答對 70% 以上，就能完成這一步建設喔'),
        h('h3', { class: 'ln-sec' }, '🧩 概念回顧'),
        h('div', { class: 'sb-card', style: 'padding:10px 16px;border-radius:var(--r-card,24px);box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));border:none;' }, cRows),
        h('h3', { class: 'ln-sec' }, '📒 錯題回顧'),
        wrongs.length ? h('div', null, wrongs.map((a, k) => h('details', { class: 'ln-wrong', open: k === 0 },
          h('summary', null, h('span', null, '❌'), h('span', null, a.q.q)),
          h('div', { class: 'bd' },
            h('span', { class: 'ans no' }, '你的答案：' + a.q.opts[a.pick].label),
            h('span', { class: 'ans ok' }, '正確答案：' + a.q.opts[a.q.ans].label),
            a.q.explain ? h('p', { class: 'ex' }, '🐾 ' + a.q.explain) : null))))
          : h('p', { class: 'ln-empty' }, '這次沒有錯題，太厲害了！🎉'),
        h('div', { class: 'ln-btns' },
          h('button', { class: 'sb-btn alt', onclick: () => { reset(); intro(); } }, '再測一次'),
          h('button', { class: 'sb-btn', onclick: () => SB.closeOverlay(ov) }, '回到島上'))));
      ov.setTitle(`${d.name}・測驗結果`);
    }
    intro();
  }

  /* ================= 3. e財寶 task simulator ================= */
  function startTask(id) {
    const d = isl(id);
    const t = d.task;
    if (!t || !Array.isArray(t.screens) || !t.screens.length) { SB.toast('這個 e財寶 任務還在建造中 🚧', '🚧'); return; }
    const box = h('div');
    const ov = openOv({ title: 'e財寶 模擬操作', theme: 'ln-task', content: box });
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(() => alive(ov) && fn(), ms));
    const log = [];

    function intro() {
      swap(box, h('div', { class: 'ln-wrap ln-center ln-tk-intro' },
        h('div', { class: 'ph-ic', 'aria-hidden': 'true' }, '📱'),
        h('h2', { class: 'ln-title' }, t.title || 'e財寶 任務'),
        h('p', { class: 'ln-sub' }, t.desc || '跟著柴寶的提示，一步步完成操作。'),
        h('div', { class: 'ln-chips' }, h('span', { class: 'sb-chip' }, `👣 共 ${t.screens.length} 步`), h('span', { class: 'sb-chip' }, '🛟 模擬練習・不會真的交易')),
        h('div', { class: 'ln-tk-hint', style: 'width:100%' }, h('div', { class: 'face' }, SB.img('shiba-wave', '柴寶')),
          h('div', { class: 'bub', style: 'text-align:left' }, '看到 👆 閃閃發光的地方就點下去，輸入框我會幫你自動填好！')),
        h('div', { class: 'ln-btns' }, h('button', { class: 'sb-btn block', style: 'background:var(--cbc)', onclick: () => screen(0) }, '開始練習'))));
    }

    function screen(si) {
      const sc = t.screens[si];
      const ui = (sc.ui || []).slice();
      let targets = [];
      const bubTxt = h('span', null, sc.hint || '點一下發光的地方繼續');
      const hintFace = h('div', { class: 'face' }, SB.img('shiba-think', '柴寶'));
      const hint = h('div', { class: 'ln-tk-hint', role: 'status' }, hintFace, h('div', { class: 'bub' }, h('small', null, `步驟 ${si + 1}／${t.screens.length}`), bubTxt));
      const body = h('div', { class: 'ln-ph-body' });
      const phone = h('div', { class: 'ln-phone', role: 'group', 'aria-label': '模擬 e財寶 畫面' },
        h('div', { class: 'ln-ph-status', 'aria-hidden': 'true' }, h('span', null, '9:41'), h('span', null, '彰化銀行 e財寶'), h('span', null, '▮▮▮ 🔋')),
        h('div', { class: 'ln-ph-head' }, h('span', { class: 'bk', 'aria-hidden': 'true' }, '‹'), h('h4', null, sc.title || t.title || 'e財寶'), h('span', { class: 'br' }, '≡')),
        body);
      let ti = 0;

      const nudge = (el, msg) => {
        el.classList.remove('ln-shake'); void el.offsetWidth; el.classList.add('ln-shake');
        bubTxt.textContent = msg || sc.hint || '點一下發光的地方喔';
        const b = SB.$('.bub', hint); b.classList.remove('ln-shake'); void b.offsetWidth; b.classList.add('ln-shake');
        hintFace.innerHTML = ''; hintFace.append(SB.img('shiba-oops', '柴寶'));
        later(() => { hintFace.innerHTML = ''; hintFace.append(SB.img('shiba-think', '柴寶')); }, 1400);
      };
      const isCur = (el) => targets[ti] && targets[ti].el === el;
      const tap = (el, onOk) => () => {
        if (el.dataset.done) return;
        if (isCur(el)) onOk(); else nudge(el, targets.some((x) => x.el === el) ? '先完成上面發光的步驟喔！' : null);
      };
      const advance = () => {
        const cur = targets[ti]; if (!cur) return;
        cur.el.dataset.done = '1'; cur.el.classList.add('ln-ph-done'); cur.el.classList.remove('ln-target');
        const p = SB.$('.ln-ptr', cur.el); if (p) p.remove();
        log.push(cur.item);
        ti++;
        if (ti < targets.length) return mark();
        later(() => (si + 1 < t.screens.length ? screen(si + 1) : success()), 420);
      };
      const mark = () => {
        const cur = targets[ti]; if (!cur) return;
        cur.el.classList.add('ln-target');
        cur.el.append(h('span', { class: 'ln-ptr', 'aria-hidden': 'true' }, '👆'));
        if (cur.item.type !== 'choice' && cur.item.hint) bubTxt.textContent = cur.item.hint;
        later(() => cur.el.scrollIntoView({ behavior: SB.REDUCED ? 'auto' : 'smooth', block: 'nearest' }), 120);
      };
      const typeInto = (el, boxEl, text, amt) => {
        el.classList.add('typing');
        boxEl.innerHTML = '';
        if (amt) boxEl.append(h('span', { class: 'cur' }, 'NT$'));
        const out = h('span'); boxEl.append(out);
        const s = String(text == null ? '' : text).replace(/^NT\$\s*/, '');
        let k = 0;
        const step = () => {
          out.textContent = s.slice(0, ++k);
          if (k < s.length) later(step, SB.REDUCED ? 0 : 55);
          else later(() => { el.classList.remove('typing'); advance(); }, 300);
        };
        if (!s.length) { el.classList.remove('typing'); advance(); } else later(step, 80);
      };

      let card = null; // group consecutive rows into one card
      ui.forEach((it) => {
        const type = it.type || 'row';
        if (type !== 'row') card = null;
        let el;
        if (type === 'row') {
          el = h('button', { class: 'ln-ph-row', type: 'button' }, h('span', { class: 'l' }, it.label || ''), it.value != null ? h('span', { class: 'v' }, String(it.value)) : null, h('span', { class: 'chev', 'aria-hidden': 'true' }, '›'));
          el.addEventListener('click', tap(el, advance));
          if (!card) { card = h('div', { class: 'ln-ph-card' }); body.append(card); }
          card.append(el);
        } else if (type === 'info') {
          el = h('div', { class: 'ln-ph-info' }, it.label ? h('b', null, it.label) : null, it.value != null ? String(it.value) : null);
          body.append(el);
        } else if (type === 'input' || type === 'amount') {
          const amt = type === 'amount';
          const bx = h('span', { class: 'box' });
          if (it.target) bx.append(h('span', { class: 'ph' }, amt ? 'NT$ 請輸入金額' : '點一下輸入'));
          else { if (amt) bx.append(h('span', { class: 'cur' }, 'NT$')); bx.append(h('span', null, String(it.value == null ? '' : it.value).replace(/^NT\$\s*/, ''))); }
          el = h('button', { class: 'ln-ph-field' + (amt ? ' amt' : ''), type: 'button' }, h('span', { class: 'l' }, it.label || (amt ? '金額' : '')), bx);
          el.addEventListener('click', tap(el, () => typeInto(el, bx, it.value, amt)));
          body.append(el);
        } else if (type === 'choice') {
          const opts = (it.options || []).map(String);
          let right = it.value != null && opts.includes(String(it.value)) ? String(it.value) : typeof it.answer === 'number' ? opts[it.answer] : opts[0];
          el = h('div', { class: 'ln-ph-choice' }, h('span', { class: 'l' }, it.label || '請選擇'));
          const row = h('div', { class: 'opts' });
          opts.forEach((o) => {
            const b = h('button', { type: 'button', class: !it.target && o === right ? 'sel' : '' }, o);
            b.addEventListener('click', () => {
              if (el.dataset.done || !it.target) return;
              if (!isCur(el)) return nudge(el, '先完成上面發光的步驟喔！');
              if (o === right) { SB.$$('button', row).forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); advance(); }
              else nudge(b, it.hint || sc.hint || `試試看「${right}」`);
            });
            row.append(b);
          });
          el.append(row);
          body.append(el);
        } else { // button
          el = h('button', { class: 'ln-ph-btn' + (it.target ? '' : ' sec'), type: 'button' }, it.label || '下一步');
          el.addEventListener('click', tap(el, advance));
          body.append(el);
        }
        if (it.target) targets.push({ el, item: it });
      });
      if (!targets.length) {
        const el = h('button', { class: 'ln-ph-btn', type: 'button' }, si + 1 < t.screens.length ? '下一步' : '確認');
        el.addEventListener('click', tap(el, advance));
        body.append(el);
        targets = [{ el, item: { type: 'button', label: el.textContent } }];
      }
      const dots = h('div', { class: 'ln-dots', 'aria-hidden': 'true' }, t.screens.map((_, k) => h('i', { class: k < si ? 'on' : k === si ? 'cur' : '' })));
      swap(box, h('div', { class: 'ln-tk' }, h('div', { class: 'ln-tk-top' }, h('b', null, '📱 ' + (t.title || '')), dots), phone, hint));
      mark();
    }

    function success() {
      const before = SB.islandLevel(id);
      SB.markMilestone(id, 'task');
      SB.addSkill(d.dim, 6);
      if (SB.islandLevel(id) === before) SB.log('task', id, `${d.name}・再次練習 e財寶 任務`);
      SB.confetti();
      const now = new Date();
      const pad = (x) => String(x).padStart(2, '0');
      const filled = log.filter((x) => (x.type === 'amount' || x.type === 'input' || x.type === 'choice') && x.value != null).slice(0, 3);
      swap(box, h('div', { class: 'ln-wrap ln-center' },
        h('div', { html: '<svg class="ln-ok-ani" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><path d="M36 62 l16 16 l32 -34"/></svg>' }),
        h('h2', { class: 'ln-title', style: 'color:var(--cbc)' }, '交易完成（模擬）'),
        h('p', { class: 'ln-sub' }, t.title || ''),
        h('div', { class: 'ln-receipt' },
          filled.map((x) => h('div', null, h('span', null, x.label || '項目'), h('b', null, (x.type === 'amount' && !/NT\$/.test(String(x.value)) ? 'NT$ ' : '') + x.value))),
          h('div', null, h('span', null, '完成時間'), h('b', null, `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`)),
          h('div', null, h('span', null, '狀態'), h('b', { style: 'color:var(--cbc)' }, '✔ 模擬成功'))),
        h('div', { class: 'sb-card ln-practice' }, h('span', { class: 'em' }, '🛟'),
          h('div', null, '這是練習用的模擬畫面，不會真的扣款或交易。真正的 e財寶 App 操作流程一樣，下次你就能自己完成囉！')),
        h('div', { class: 'ln-btns' },
          h('button', { class: 'sb-btn alt', onclick: () => { log.length = 0; screen(0); } }, '再練一次'),
          h('button', { class: 'sb-btn', onclick: () => SB.closeOverlay(ov) }, '回到島上'))));
      ov.setTitle('e財寶 模擬・完成');
    }
    ov.lnCleanup = () => timers.forEach(clearTimeout);
    intro();
  }

  /* ================= 4. 柴寶金融學堂 & 跑馬燈 & 新手任務 ================= */
  function getDegree(credits) {
    if (credits >= 12) return { title: '博士', icon: '🎓', next: null };
    if (credits >= 8) return { title: '碩士', icon: '📜', next: `離博士還差 ${12 - credits} 學分` };
    if (credits >= 4) return { title: '學士', icon: '🏛️', next: `離碩士還差 ${8 - credits} 學分` };
    return { title: '新生', icon: '🌱', next: `離學士還差 ${4 - credits} 學分` };
  }

  const UNI_COLLEGES = [
    {
      id: 'savings', name: '存錢學院', emoji: '🌳', color: '#5cc58a',
      courses: [
        {
          id: 'savings_1', title: '存款保險保障什麼', icon: '🛡️',
          text: '在台灣，存款保險由中央存款保險公司承保。同一要保機構、同一存款人最高保障新臺幣 300 萬元（本金加利息合併計算）。活存、定存都受保障，超過 300 萬的資金建議分散到不同銀行存放更安心！'
        },
        {
          id: 'savings_2', title: '複利與定期存款', icon: '🌱',
          text: '「複利」就是利息再生出利息。時間是複利最好的朋友，越早開始、持續儲蓄，累積效果越驚人。定存則是約定一段時間不動用，換取較高固定利率，適合存放預計近期要用的目標款項。'
        }
      ]
    },
    {
      id: 'payment', name: '支付學院', emoji: '⚓', color: '#4fb6e3',
      courses: [
        {
          id: 'payment_1', title: '防詐三不與 165', icon: '🚨',
          text: '防詐三不原則：不點陌生連結、不透露 OTP 簡訊碼、不聽指示操作 ATM「解除分期」。接獲自稱檢察官、客服要你匯款或操作帳戶，先掛斷電話，直接撥打 165 反詐騙專線！'
        },
        {
          id: 'payment_2', title: '安全轉帳與約定帳戶', icon: '🔒',
          text: '常用的親友或房東帳戶可先到銀行臨櫃設為「約定帳戶」，享有較高轉帳額度。非約定轉帳限額較嚴格，轉帳前務必多次核對戶名與帳號，並開啟手機即時推播通知。'
        }
      ]
    },
    {
      id: 'credit', name: '信用學院', emoji: '⛰️', color: '#f05a3c',
      courses: [
        {
          id: 'credit_1', title: '看懂信用卡帳單', icon: '🧾',
          text: '信用卡是「先消費後付款」。帳單上有兩個關鍵日期：「結帳日」（結算當期消費）與「繳款截止日」（付款期限）。在截止日前全額繳清帳單，完全不需要付循環利息！'
        },
        {
          id: 'credit_2', title: '循環利息與個人信用', icon: '💳',
          text: '如果只繳「最低應繳金額」，剩餘款項將計算高達 15% 的循環信用利息，越滾越多。每月準時全額繳款，聯徵中心就會持續記錄你的優良信用，未來買房申貸更順利！'
        }
      ]
    },
    {
      id: 'invest', name: '投資學院', emoji: '🌲', color: '#3a9e68',
      courses: [
        {
          id: 'invest_1', title: '定期定額微笑曲線', icon: '📈',
          text: '「定期定額」是每月固定日期買入固定金額的基金或 ETF。市場下跌時能買進較多單位，平均分攤成本；待市場回升就能畫出微笑曲線，不用每天盯盤猜高低點！'
        },
        {
          id: 'invest_2', title: 'KYC 風險與資產配置', icon: '🧺',
          text: '投資前必須完成「認識你的客戶 (KYC)」風險屬性評估，明白自己是保守、穩健還是積極型。牢記「不把所有雞蛋放在同一個籃子」，依風險屬性分散配置股債部位。'
        }
      ]
    },
    {
      id: 'loan', name: '貸款學院', emoji: '🌉', color: '#e8954a',
      courses: [
        {
          id: 'loan_1', title: '總費用年百分率 (APR)', icon: '🧮',
          text: '借貸時不能只看表面宣傳的低利率！「總費用年百分率 (APR)」將開辦費、手續費等所有借款費用全部合併年化計算，是比較各家銀行方案真實成本的最客觀標準。'
        },
        {
          id: 'loan_2', title: '負債收入比與還款試算', icon: '⚖️',
          text: '每月應繳的各項貸款本息，建議控制在月收入的 30%～40% 以內（負債收入比 DSR）。本息平均攤還每期金額相同好規劃；切記「謹慎理財，信用至上，絕不借錢投資」。'
        }
      ]
    },
    {
      id: 'insure', name: '保障學院', emoji: '🗼', color: '#ffc23d',
      courses: [
        {
          id: 'insure_1', title: '先保障再求儲蓄', icon: '🗼',
          text: '買保險最核心的初衷是「轉嫁自己與家庭無法承受的巨大經濟風險」。「先保大再保小、先保經濟支柱再保小孩」，預算有限時應先買齊醫療與意外純保障，有餘裕再考慮儲蓄型。'
        },
        {
          id: 'insure_2', title: '人生三大基礎險種', icon: '🛡️',
          text: '三大基本防護網：實支實付醫療險（彌補健保不給付的自費醫材與雜費）、意外傷害險（防範外來突發事故）、定期壽險（萬一經濟支柱缺席，守護家庭房貸與生活費）。'
        }
      ]
    },
    {
      id: 'fx', name: '外匯學院', emoji: '✈️', color: '#3b82f6',
      courses: [
        {
          id: 'fx_1', title: '即期與現金匯率價差', icon: '💱',
          text: '銀行牌告有「現金匯率」與「即期匯率」：臨櫃領現鈔成本高、價差大；透過網路銀行線上換匯（即期匯率）成本通常較低，出國旅遊前可先看懂買入／賣出價。'
        },
        {
          id: 'fx_2', title: '分批換匯與匯率風險', icon: '🌊',
          text: '匯率每天波動難以精準猜底。透過設定到價通知與「分批換匯」，能有效分散單次換在高點的風險；外幣定存高利率同時也伴隨匯差風險，切勿只看利率忽略匯率。'
        }
      ]
    },
    {
      id: 'trust', name: '信託學院', emoji: '🏛️', color: '#8b5cf6',
      courses: [
        {
          id: 'trust_1', title: '安養信託與高齡防詐', icon: '🤝',
          text: '安養信託可將退休金交由受託銀行專款專用，按月支付生活費與醫療安養費，並設定信託監察人，能有效降低長輩遭遇詐騙或資產遭不當挪用的風險。'
        },
        {
          id: 'trust_2', title: '子女教育與預開型信託', icon: '🎓',
          text: '信託不是高資產族的專利！透過定期定額累積或「預開型安養信託」，一般家庭也能提早規劃子女教育金或未來照護金，確保資金照自己意願使用。'
        }
      ]
    }
  ];

  function openUniversity(focusId) {
    const S = SB.state;
    S.uniCourses = S.uniCourses || {};
    const content = h('div');
    const ov = openOv({ title: '柴寶金融學堂（8 學院・48 單元）', theme: 'ln-uni', content });
    // 情境模組進度改變（在播放器裡學完一步）時，學堂頁跟著更新
    const offQuest = SB.on('quest', () => { if (content.isConnected) renderUni(); else offQuest(); });

    function renderUni() {
      content.innerHTML = '';
      const credits = Object.values(S.uniCourses || {}).filter(Boolean).length;
      const deg = getDegree(credits);

      // Top banner
      const head = h('div', { class: 'ln-uni-head' },
        h('div', { class: 'ln-uni-degree' },
          h('span', null, '目前學位：'),
          h('span', { class: 'deg-badge' }, `${deg.icon} ${deg.title}`)),
        h('div', { class: 'ln-prog', style: 'max-width:280px;margin:0 auto;' },
          h('div', { class: 'ln-bar' }, h('i', { style: { width: (credits / 16) * 100 + '%' } })),
          h('span', null, `${credits} / 16 學分`)),
        scnTotal() ? h('div', { class: 'sb-muted', style: 'font-size:12.5px;font-weight:600;margin:6px 0 2px;color:var(--ink-2,#666);' },
          `⛵ 情境應用模組已完成 ${scnDone()} / ${scnTotal()}`) : null,
        deg.next ? h('small', { class: 'sb-muted', style: 'font-weight:500;color:var(--ink-2,#666);' }, deg.next) : h('small', { style: 'color:#1F7A6F;font-weight:600;' }, '🎉 恭喜達成柴寶金融學堂博士學位！'));

      // Colleges
      const collegesWrap = h('div', { class: 'ln-uni-colleges' });
      UNI_COLLEGES.forEach((col) => {
        const isFocus = focusId === col.id;
        const art = SB.img(isl(col.id).img, '', 'ln-college-art', col.emoji);
        art.loading = 'lazy';
        art.style.setProperty('--ln-college-bg', `${col.color}22`);
        const colCard = h('div', { class: 'ln-college', style: isFocus ? 'border:1.5px solid var(--chb-red,#D9322B);box-shadow:0 0 0 2px var(--chb-yellow,#FFC72C);' : '' },
          art,
          h('div', { class: 'ln-college-h', style: `color:${col.color}` },
            h('b', { style: 'color:var(--ink,#333)' }, col.name),
            h('span', { class: 'sb-chip', style: 'margin-left:auto;font-size:11px;' }, scnTotal() ? '2 堂課＋4 情境' : '2 堂課')),
          h('div', { class: 'ln-college-courses' }, col.courses.map((c) => {
            const done = !!S.uniCourses[c.id];
            return h('button', {
              class: 'ln-course-btn' + (done ? ' done' : ''),
              onclick: () => openCourseModal(col, c, () => renderUni())
            },
            h('span', { style: 'font-size:20px;' }, c.icon),
            h('span', { style: 'flex:1;text-align:left;' }, c.title),
            h('span', { class: 'cr-badge' }, done ? '✓ 1 學分' : '+1 學分'));
          })),
          scenarioSection(col));
        collegesWrap.append(colCard);
      });

      content.append(head, collegesWrap);
    }

    /* ---- D018 情境應用：32 個冒險模組依學院（島）歸類，和地圖共用同一份進度 ---- */
    function scnIds() { return (SB.QUEST && SB.QUEST.SCENARIO_IDS) || []; }
    function scnTotal() {
      if (!SB.quest) return 0;
      let n = 0;
      scnIds().forEach((sc) => UNI_COLLEGES.forEach((col) => { if (SB.quest.module(col.id, sc)) n++; }));
      return n;
    }
    function scnDone() {
      if (!SB.quest) return 0;
      let n = 0;
      scnIds().forEach((sc) => UNI_COLLEGES.forEach((col) => {
        if (SB.quest.module(col.id, sc) && SB.quest.progress(col.id, sc).done) n++;
      }));
      return n;
    }
    function scenarioButton(col, sc, isCur) {
      const meta = SB.quest.scenario(sc) || {};
      const mod = SB.quest.module(col.id, sc);
      const p = SB.quest.progress(col.id, sc);
      const role = SB.quest.roleOf(col.id, sc) === 'main' ? '主線第 ' + SB.quest.stopNo(col.id, sc) + ' 站' : '支線';
      const stat = p.done ? '✓ 已點亮' : p.steps > 0 ? `學習中 ${p.pct}%` : '開始 →';
      return h('button', {
        type: 'button',
        class: 'ln-scn-btn' + (p.done ? ' done' : '') + (isCur ? ' cur' : ''),
        onclick: () => SB.questPlayer && SB.questPlayer.open(col.id, sc)
      },
      h('span', { class: 'scn-ic' }, meta.icon || '🧭'),
      h('span', { class: 'scn-t' },
        h('span', null, mod.title || meta.name),
        h('small', null, `${meta.short || meta.name || ''}・${role}${isCur ? '・本航線' : ''}`)),
      h('span', { class: 'scn-st' }, stat));
    }
    function scenarioSection(col) {
      if (!SB.quest || !SB.questPlayer) return null;
      const cur = SB.quest.scenarioId();
      const ids = scnIds().filter((sc) => SB.quest.module(col.id, sc));
      if (!ids.length) return null;
      const first = ids.includes(cur) ? [cur] : ids.slice(0, 1);
      const rest = ids.filter((sc) => !first.includes(sc));
      return h('div', { class: 'ln-scn' },
        h('div', { class: 'ln-scn-h' }, '⛵ 情境應用', h('span', { style: 'margin-left:auto;font-weight:500;font-size:11px;' }, '和冒險地圖同步點亮')),
        h('div', { class: 'ln-scn-list' }, first.map((sc) => scenarioButton(col, sc, sc === cur))),
        rest.length ? h('details', { class: 'ln-scn-more', open: focusId === col.id ? '' : null },
          h('summary', null, `▸ 其他 ${rest.length} 個人生情境`),
          h('div', { class: 'ln-scn-list' }, rest.map((sc) => scenarioButton(col, sc, false)))) : null);
    }

    function openCourseModal(col, course, onDone) {
      const done = !!S.uniCourses[course.id];
      SB.modal({
        title: `${col.emoji} ${course.title}`,
        html: `<div style="line-height:1.65;font-weight:600;font-size:14.5px;">${course.text}</div>`,
        buttons: done
          ? [{ label: '已修畢此課程 ✓', cls: 'alt' }]
          : [{ label: '我學會了！取得學分 🎓', cls: 'mint', onClick: () => {
              SB.completeCourse(course.id, col.id);
              SB.addCoins(10, '學堂學分');
              SB.toast(`獲得 1 學分・修畢「${course.title}」`, '🎓');
              SB.confetti && SB.confetti();
              onDone && onDone();
              renderDock();
            } }]
      });
    }

    renderUni();
    return ov;
  }

  function showSavingsGoalModal() {
    let monthly = 5000, months = 12;
    const update = (box) => {
      const tot = monthly * months;
      const resEl = box.querySelector('#sb-goal-tot');
      if (resEl) resEl.textContent = 'NT$ ' + SB.fmt(tot);
    };

    const box = h('div', { style: 'display:flex;flex-direction:column;gap:12px;text-align:left;' },
      h('p', { class: 'sb-muted', style: 'margin:0;font-size:13.5px;font-weight:400;color:var(--ink-2,#666);' }, '設定每月的儲蓄紀律，試算一段時間後能累積多少夢想基金：'),
      h('label', { style: 'font-weight:600;font-size:13px;color:var(--ink,#333);display:flex;flex-direction:column;gap:4px;' },
        '每月預計存入金額（元）',
        h('input', { type: 'number', min: '500', step: '500', value: '5000', style: 'padding:8px 12px;border:1.5px solid var(--line,#EBEBEB);border-radius:12px;font:600 15px var(--num);background:var(--card,#fff);color:var(--ink,#333);', oninput: (e) => { monthly = Math.max(0, parseInt(e.target.value, 10) || 0); update(box); } })),
      h('label', { style: 'font-weight:600;font-size:13px;color:var(--ink,#333);display:flex;flex-direction:column;gap:4px;' },
        '預計儲蓄期數（月）',
        h('input', { type: 'number', min: '1', max: '120', value: '12', style: 'padding:8px 12px;border:1.5px solid var(--line,#EBEBEB);border-radius:12px;font:600 15px var(--num);background:var(--card,#fff);color:var(--ink,#333);', oninput: (e) => { months = Math.max(1, parseInt(e.target.value, 10) || 1); update(box); } })),
      h('div', { class: 'sb-card', style: 'background:var(--pill,#ECECEC);border-radius:18px;border:none;padding:12px;text-align:center;' },
        h('div', { style: 'font-size:12px;font-weight:500;color:var(--ink-2,#666);' }, '預計累積儲蓄總額'),
        h('div', { id: 'sb-goal-tot', style: 'font:700 24px var(--num);color:var(--cbc,#0a6e5c);margin:4px 0;' }, 'NT$ 60,000'),
        h('small', { class: 'sb-muted', style: 'font-size:11.5px;color:var(--ink-2,#666);' }, '早點開始，利息還會滾出複利喔！🌱')));

    SB.modal({
      title: '🎯 設定儲蓄目標',
      content: box,
      buttons: [
        { label: '取消', cls: 'alt' },
        { label: '確認設定目標 🎯', cls: 'mint', onClick: () => {
          SB.markMilestone('savings', 'calc');
          SB.addCoins(10, '設定儲蓄目標');
          SB.toast(`儲蓄目標已設定！預計存下 NT$ ${SB.fmt(monthly * months)}`, '🎯');
          renderDock();
        } }
      ]
    });
  }

  function showBeginnerTasks() {
    const sSav = SB.island('savings');
    const t1 = !!sSav.uni, t2 = !!sSav.calc, t3 = !!sSav.alert;

    function taskButton(label, onclick) {
      return h('button', { type: 'button', class: 'sb-btn sun ln-btask-btn', 'aria-label': label, onclick }, '→');
    }

    const list = h('div', { class: 'ln-btask-list' },
      // task 1
      h('div', { class: 'ln-btask-item' + (t1 ? ' done' : '') },
        h('div', { class: 'ln-btask-ic' }, '🎓'),
        h('b', { class: 'ln-btask-txt' }, '① 柴寶金融學堂第一堂課'),
        t1 ? h('span', { class: 'sb-chip', style: 'background:var(--p-mint,#DCF1F0);color:#1F7A6F;border:none;' }, '✓ 已完成')
           : taskButton('前往柴寶金融學堂第一堂課', () => { close(); openUniversity('savings'); })),
      // task 2
      h('div', { class: 'ln-btask-item' + (t2 ? ' done' : '') },
        h('div', { class: 'ln-btask-ic' }, '🎯'),
        h('b', { class: 'ln-btask-txt' }, '② 設定儲蓄目標'),
        t2 ? h('span', { class: 'sb-chip', style: 'background:var(--p-mint,#DCF1F0);color:#1F7A6F;border:none;' }, '✓ 已設定')
           : taskButton('設定儲蓄目標', () => { close(); showSavingsGoalModal(); })),
      // task 3
      h('div', { class: 'ln-btask-item' + (t3 ? ' done' : '') },
        h('div', { class: 'ln-btask-ic' }, '🔔'),
        h('b', { class: 'ln-btask-txt' }, '③ 開啟防詐通知'),
        t3 ? h('span', { class: 'sb-chip', style: 'background:var(--p-mint,#DCF1F0);color:#1F7A6F;border:none;' }, '✓ 已開啟')
           : taskButton('開啟防詐通知', () => {
              SB.markMilestone('savings', 'alert');
              SB.addCoins(10, '開啟防詐通知');
              SB.toast('已開啟防詐即時推播通知！🛡️', '🔔');
              close();
              renderDock();
            })));

    const content = list;

    const close = SB.modal({
      title: '🐾 新手任務',
      content,
      buttons: [{ label: '關閉', cls: 'alt' }]
    });
  }

  let tickerTimer = null;
  function createTickerEl() {
    const items = [
      '接到自稱檢警的電話？先掛斷，撥 165 查證',
      '柴寶金融學堂新課程上線：存款保險保障每人最高 300 萬元',
      '銀行絕不會以簡訊要求點連結輸入帳密或提供 OTP',
      '陌生投資群組宣稱「保證獲利」？切勿匯款，慎防假投資',
      '柴寶金融學堂人人平等，只比學分，不看財富',
    ];
    const el = h('div', { id: 'sb-ticker', role: 'marquee', 'aria-label': '防詐與課程提醒', onclick: () => {
      SB.say('接到陌生可疑電話先掛斷，撥 165 反詐騙專線查證最安心！', 'think', 3500);
    } });
    const badge = h('span', { class: 'badge' }, '📢 提醒');
    el.append(badge);

    if (SB.REDUCED) {
      let curIdx = 0;
      const txt = h('span', { class: 't-static' }, items[0]);
      el.append(txt);
      clearInterval(tickerTimer);
      tickerTimer = setInterval(() => {
        curIdx = (curIdx + 1) % items.length;
        txt.textContent = items[curIdx];
      }, 5000);
    } else {
      const track = h('div', { class: 'track' });
      [...items, ...items].forEach((item) => {
        track.append(h('span', { class: 't-item' }, item));
      });
      el.append(track);
    }
    return el;
  }

  /* ================= 5. dock: 今日推薦與新手任務 ================= */
  let dockEl = null;
  const DOCK_KEY = 'shibao-learn-dock-min';
  const getMin = () => { try { return localStorage.getItem(DOCK_KEY) !== '0'; } catch (e) { return true; } };
  const setMin = (v) => { try { localStorage.setItem(DOCK_KEY, v ? '1' : '0'); } catch (e) { /* ignore */ } };
  function nextAction() {
    const route = SB.state.route && SB.state.route.length ? SB.state.route : IDS();
    for (let n = 0; n < route.length; n++) {
      const id = route[n];
      if (SB.envLevel(id) >= 3) continue;
      const s = SB.island(id);
      const key = !s.read ? 'read' : !(s.game > 0) ? 'game' : !(s.quiz >= 70) ? 'quiz' : 'task';
      return { id, key, n };
    }
    return null;
  }
  function actionText(a) {
    const d = isl(a.id);
    const g = d.game && SB.games && SB.games[d.game];
    return {
      read: `去${d.name}讀圖解`,
      game: g ? `去${d.name}玩「${g.title}」` : `去${d.name}玩遊戲`,
      quiz: `到${d.name}挑戰小測驗`,
      task: `在${d.name}練習 e財寶 操作`,
    }[a.key];
  }
  function todayTip() {
    const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
    return TIPS[day % TIPS.length];
  }

  function renderDock() {
    if (!dockEl) return;
    dockEl.innerHTML = '';
    if (obActive || !SB.state.onboarded) return;

    // 跑馬燈已移除：使用者要求地圖上不放文字廣告（D016）

    const sSav = SB.island('savings');
    const t1Done = !!sSav.uni, t2Done = !!sSav.calc, t3Done = !!sSav.alert;
    const bDoneCount = (t1Done ? 1 : 0) + (t2Done ? 1 : 0) + (t3Done ? 1 : 0);
    const isBeginnerPhase = bDoneCount < 3;

    const wrap = h('div', { class: 'ln-dock' });

    if (isBeginnerPhase) {
      if (getMin()) {
        wrap.append(h('button', { class: 'ln-dpill', 'aria-label': '展開新手任務', onclick: () => { setMin(false); renderDock(); } },
          h('span', { class: 'dot' }), `🐾 新手任務 (${bDoneCount}/3)`));
      } else {
        const nextTitle = !t1Done ? '① 柴寶金融學堂：認識存款保險' : !t2Done ? '② 設定儲蓄目標' : '③ 開啟防詐通知';
        const card = h('button', {
          class: 'ln-dcard',
          'aria-label': '新手任務：' + nextTitle,
          onclick: () => {
            SB.visit('savings', { source: 'mission' });
            showBeginnerTasks();
          },
        },
        SB.img('island-savings', '存款島', 'im'),
        h('span', { class: 'tx' },
          h('span', { class: 'k' }, '🐾 新手任務', h('span', { class: 'sb-muted' }, `・${bDoneCount} / 3 完成`)),
          h('span', { class: 'a' }, nextTitle)),
        h('span', { class: 'go', 'aria-hidden': 'true' }, '›'));
        const min = h('button', { class: 'ln-dmin', 'aria-label': '收合新手任務', onclick: (e) => { e.stopPropagation(); setMin(true); renderDock(); } }, h('i', null, '▾'));
        wrap.append(card, min);
      }
    } else {
      // Normal dock
      const a = nextAction();
      if (getMin()) {
        wrap.append(h('button', { class: 'ln-dpill', 'aria-label': '展開今日推薦', onclick: () => { setMin(false); renderDock(); } }, h('span', { class: 'dot' }), '🧭 今日推薦'));
      } else {
        let rec_id = null;
        if (a) {
          rec_id = 'rec-' + Date.now();
          const isSameDay = (t1, t2) => {
            const d1 = new Date(t1), d2 = new Date(t2);
            return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
          };
          const now = Date.now();
          const prevImp = (SB.state.events || []).find((ev) =>
            ev.type === 'rec_impression' &&
            ev.island === a.id &&
            ev.meta && ev.meta.key === a.key &&
            isSameDay(ev.t, now)
          );
          if (prevImp) {
            rec_id = prevImp.ref || rec_id;
          } else {
            SB.track('rec_impression', a.id, null, { ref: rec_id, meta: { key: a.key } });
          }
        }

        const d = a ? isl(a.id) : null;
        const card = h('button', {
          class: 'ln-dcard', 'aria-label': '今日推薦：' + (a ? actionText(a) : '查看我的成長'),
          onclick: () => {
            if (!a) return openGrowth();
            SB.track('rec_click', a.id, null, { ref: rec_id });
            SB.visit(a.id, { source: 'recommendation', ref: rec_id });
            SB.emit('nav', { island: a.id });
            setTimeout(() => { if (!SB.sheetBody() && SB.panel && typeof SB.panel.open === 'function') SB.panel.open(a.id); }, 450);
          },
        },
        a ? SB.img(d.img, d.name, 'im') : SB.img('shiba-cheer', '柴寶', 'im'),
        h('span', { class: 'tx' },
          h('span', { class: 'k' }, '🧭 今日推薦', a ? h('span', { class: 'sb-muted' }, `・航線第 ${a.n + 1} 站`) : null),
          h('span', { class: 'a' }, a ? actionText(a) : '所有島嶼全部建設完成！🎉'),
          h('span', { class: 't' }, '💡 ' + todayTip())),
        h('span', { class: 'go', 'aria-hidden': 'true' }, '›'));
        const min = h('button', { class: 'ln-dmin', 'aria-label': '收合今日推薦', onclick: (e) => {
          e.stopPropagation();
          if (a) SB.track('rec_dismiss', a.id, null, { ref: rec_id });
          setMin(true);
          renderDock();
        } }, h('i', null, '▾'));
        wrap.append(card, min);
      }
    }

    dockEl.append(wrap);
  }
  function init(el) {
    dockEl = el;
    ['progress', 'profile', 'reset', 'holding', 'account'].forEach((e) => SB.on(e, () => renderDock()));
    renderDock();
  }

  /* ================= 6. 我的成長 ================= */
  function radarSVG() {
    const cx = 150, cy = 132, R = 92, NS = 'http://www.w3.org/2000/svg';
    const pt = (i, r) => { const a = (-90 + i * 72) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    const poly = (r) => DIMS.map((_, i) => pt(i, r).map((v) => v.toFixed(1)).join(',')).join(' ');
    const vals = DIMS.map(([k]) => Math.max(0, Math.min(100, SB.state.skill[k] || 0)));
    let s = `<svg class="ln-radar" viewBox="0 0 300 270" xmlns="${NS}" role="img" aria-label="金融素養雷達圖：${DIMS.map(([, l], i) => l + ' ' + vals[i]).join('、')}">`;
    [1, 0.75, 0.5, 0.25].forEach((f, k) => { s += `<polygon points="${poly(R * f)}" fill="${k % 2 ? '#fffdf9' : '#fff4e6'}" stroke="#e3c9ad" stroke-width="1.5"/>`; });
    DIMS.forEach((_, i) => { const [x, y] = pt(i, R); s += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#e3c9ad" stroke-width="1.5"/>`; });
    const dp = vals.map((v, i) => pt(i, R * Math.max(0.05, v / 100)));
    s += `<g class="poly"><polygon points="${dp.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="rgba(240,90,60,.28)" stroke="#f05a3c" stroke-width="3" stroke-linejoin="round"/>`;
    dp.forEach(([x, y]) => { s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#ffc23d" stroke="#3b2a20" stroke-width="2"/>`; });
    s += '</g>';
    DIMS.forEach(([, label], i) => {
      const [x, y] = pt(i, R + 24);
      const anchor = Math.abs(x - cx) < 8 ? 'middle' : x > cx ? 'start' : 'end';
      const dy = i === 0 ? -4 : y > cy ? 10 : 4;
      s += `<text x="${x.toFixed(1)}" y="${(y + dy).toFixed(1)}" text-anchor="${anchor}" font-size="14">${label}</text>`;
      s += `<text class="val" x="${x.toFixed(1)}" y="${(y + dy + 15).toFixed(1)}" text-anchor="${anchor}" font-size="12">${vals[i]}</text>`;
    });
    return s + '</svg>';
  }

  function showDialog(title, content) {
    const dialog = h('dialog', { class: 'ln-dialog sb-card', 'aria-label': title },
      h('h3', { class: 'sb-h' }, title),
      h('div', { class: 'ln-dialog-body' }, content),
      h('button', { class: 'sb-btn alt', type: 'button', onclick: () => dialog.close() }, '關閉'));
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    SB.stage().append(dialog);
    dialog.showModal();
  }

  function openGuide({ classic = false } = {}) {
    const paragraph = (text) => h('p', null, text);
    const section = (name, ...items) => h('details', null, h('summary', null, name), ...items);
    const guide = h('div', null,
      paragraph('每座島代表一種金融服務。讀懂一個觀念，再做一次模擬，看空地上長出第一片綠意。'),
      h('h4', null, '第一次登島'),
      h('ol', null,
        h('li', null, '完成入島問卷，跟著新手任務到柴寶金融學堂上第一堂課。'),
        h('li', null, '設定儲蓄目標或開啟防詐通知，就能完成存錢果園的行動里程碑。'),
        h('li', null, '跟著今日推薦繼續，或點選想探索的島嶼。還沒使用過銀行服務也能先來學習。')),
      section('地圖怎麼操作？', paragraph(classic ? '拖曳地圖瀏覽群島，點一下島嶼即可登島。點指南針可回到全景。' : '用單指或滑鼠左鍵拖曳來平移，點右下箭頭切換六個方位，用滑鼠滾輪可放大或縮小。點一下島嶼即可登島。')),
      section('學習里程碑怎麼累積？',
        paragraph('每座島各自累計不同的知識與行動項目。同一項重做不會多算一次。'),
        paragraph('知識包含讀完圖解、測驗達 70%、完成情境應用，或修完該島的學堂課程。行動包含小遊戲獲得至少一星、完成模擬任務、試算或開啟提醒。')),
      section('柴寶金融學堂與我的成長', paragraph('從「我的成長」選擇「進入學堂」。進入學院、讀完短課後點「我學會了」領取學分。每門課可領 1 學分，累積 4、8、12 學分，分別獲得學士、碩士、博士。'),
        paragraph('完成任務可獲得柴寶幣。打開「我的成長」可查看學分、能力、各島最佳成績與學習歷程；點徽章可看取得條件。')),
      h('h4', null, '各島玩法與冒險筆記'));
    for (const d of SB.DATA.islands) {
      const game = SB.games[d.game];
      guide.append(section(d.name + (d.preview ? '（預覽）' : ''),
        paragraph(d.tagline),
        game && paragraph(['情境遊戲：' + game.title, game.subtitle,
          game.minutes ? '約 ' + game.minutes + ' 分鐘' : ''].filter(Boolean).join('・')),
        d.task && paragraph('模擬任務：' + d.task.title),
        d.setting && paragraph([d.setting.title, d.setting.desc].filter(Boolean).join('・')),
        d.facts && h('ul', null, d.facts.map(fact => h('li', null, fact))),
        d.good && paragraph('適合誰：' + d.good), d.care && paragraph('要注意：' + d.care)));
    }
    showDialog('柴寶島遊玩指南', guide);
  }

  function openGrowth() {
    const S = SB.state, pf = S.profile || {};
    const P = personas(), p = P[pf.persona] || {};
    const ids = IDS();
    const totalEnv = ids.reduce((a, id) => a + SB.envLevel(id), 0);
    const credits = Object.values(S.uniCourses || {}).filter(Boolean).length;
    const deg = getDegree(credits);
    const content = h('div', { class: 'ln-wrap' });
    const ov = openOv({ title: '我的成長', theme: 'ln-growth', content });

    // header
    content.append(h('div', { class: 'sb-card' },
      h('div', { class: 'ln-gh' }, h('div', { class: 'av' }, SB.img('shiba-head', '頭像')),
        h('div', { class: 'nm' }, h('b', null, pf.name || '柴寶島民'))),
      h('div', { class: 'ln-gstats' },
        h('div', null, h('b', { class: 'sb-coin-num' }, SB.fmt(S.coins)), h('small', null, '🪙 柴寶幣')),
        h('div', null, h('b', null, `${S.badges.length}`), h('small', null, '🏅 徽章')),
        h('div', null, h('b', null, `${Math.round((totalEnv / (ids.length * 3)) * 100)}%`), h('small', null, '📚 學習進度')))));

    // university degree card
    content.append(h('h3', { class: 'ln-sec' }, '🏛️ 柴寶金融學堂學歷'),
      h('div', { class: 'sb-card', style: 'display:flex;align-items:center;justify-content:space-between;gap:10px;border-radius:var(--r-card,24px);box-shadow:var(--shadow-float,0 4px 20px rgba(0,0,0,.08));border:none;padding:16px;' },
        h('div', null,
          h('div', { style: 'font-weight:600;font-size:16px;color:var(--ink,#333);' }, `${deg.icon} ${deg.title}（${credits}/16 學分）`),
          h('small', { class: 'sb-muted', style: 'font-size:12px;color:var(--ink-2,#666);' }, deg.next || '全校最高學位已取得！')),
        h('button', { class: 'sb-btn sun', style: 'min-height:38px;padding:6px 14px;font-size:13px;', onclick: () => { SB.closeOverlay(ov); setTimeout(() => openUniversity(), 300); } }, '進入學堂 ›')));

    // radar
    const vals = DIMS.map(([k, l]) => [l, S.skill[k] || 0]);
    const sorted = vals.slice().sort((a, b) => b[1] - a[1]);
    const anySkill = sorted[0][1] > 0;
    content.append(h('h3', { class: 'ln-sec' }, '📊 金融素養雷達圖'),
      h('div', { class: 'sb-card' }, h('div', { html: radarSVG() }),
        h('div', { class: 'ln-radar-note' }, anySkill
          ? [h('span', { class: 'sb-chip', style: 'background:var(--p-mint,#DCF1F0);color:#1F7A6F;border:none;' }, '💪 最強：' + sorted[0][0]), h('span', { class: 'sb-chip', style: 'background:var(--p-peach,#FDECE5);color:var(--chb-red,#D9322B);border:none;' }, '🌱 可以加強：' + sorted[4][0])]
          : h('span', { class: 'sb-muted' }, '去島上讀圖解、玩遊戲，雷達圖就會長大喔！'))));

    // islands
    content.append(h('h3', { class: 'ln-sec' }, '🏝️ 島嶼學習進度'),
      h('div', { class: 'ln-island-grid' }, ids.map((id) => {
        const d = isl(id), s = SB.island(id);
        const doneCount = (s.read ? 1 : 0) + (s.quiz >= 70 ? 1 : 0) + (s.apply ? 1 : 0) + (s.uni ? 1 : 0)
          + (s.game > 0 ? 1 : 0) + (s.task ? 1 : 0) + (s.setting ? 1 : 0) + (s.calc ? 1 : 0) + (s.alert ? 1 : 0);
        return h('button', { class: 'ln-irow sb-card', onclick: () => { SB.closeOverlay(ov); setTimeout(() => SB.emit('nav', { island: id }), 320); } },
          SB.img(d.img, '', 'im'),
          h('div', { class: 'mid' },
            h('b', null, d.name),
            h('small', null, doneCount ? `已完成 ${doneCount} 項` : '尚未開始')),
          h('div', { class: 'rt' }, stars(s.game || 0), h('small', null, s.quiz ? `測驗 ${s.quiz}%` : '測驗 —')));
      })));

    // badges
    content.append(h('h3', { class: 'ln-sec' }, `🏅 徽章（${S.badges.length}/${Object.keys(SB.BADGES).length}）`),
      h('div', { class: 'ln-badges' }, Object.entries(SB.BADGES).map(([k, b]) => {
        const on = S.badges.includes(k);
        const status = on ? '已獲得' : '尚未獲得';
        return h('button', { type: 'button', class: 'ln-badge' + (on ? '' : ' off'),
          'aria-label': b.name + '，' + status,
          onclick: () => showDialog(b.name, h('div', null, h('b', null, status), h('p', null, b.desc))) },
          k === 'first-step' ? SB.img('icons/badge-first-step', '', 'ic', b.icon) : h('span', { class: 'ic', 'aria-hidden': 'true' }, b.icon));
      })));

    // timeline
    const ICON = { read: '📖', game: '🎮', quiz: '📝', task: '📱', badge: '🏅', uni: '🎓', calc: '🎯', alert: '🔔' };
    const logs = (S.log || []).slice().reverse().slice(0, 40);
    content.append(h('h3', { class: 'ln-sec' }, '🗓️ 學習歷程'),
      h('div', { class: 'sb-card' }, logs.length
        ? h('ul', { class: 'ln-tl' }, logs.map((e) => h('li', null, h('span', { class: 'ic', 'aria-hidden': 'true' }, ICON[e.type] || '✨'),
          h('b', null, e.type === 'badge' ? `獲得徽章「${e.text}」` : e.text), h('small', null, relTime(e.t)))))
        : h('p', { class: 'ln-empty' }, '還沒有紀錄，快去第一座島探險吧！⛵')));

    // footer
    content.append(h('div', { class: 'ln-gfoot' },
      h('button', { class: 'sb-btn block', onclick: () => SB.modal({
        title: '要清除所有進度嗎？',
        html: '柴寶幣、徽章、島嶼建設和學習歷程都會歸零，而且<b>無法復原</b>喔。',
        buttons: [{ label: '先不要', cls: 'alt' }, { label: '確定清除', cls: '', onClick: () => { SB.closeOverlay(ov); SB.reset(); setTimeout(() => { if (SB.campaign) SB.campaign.open(); }, 420); } }],
      }) }, '🗑️ 清除進度')));
  }

  SB.learn = {
    init,
    onboarding,
    startQuiz,
    startTask,
    openGrowth,
    openGuide,
    nextAction,
    openUniversity,
    showBeginnerTasks,
    getDegree,
    buildRoute: (persona, goal) => buildRoute(null, persona, goal)
  };
})();
