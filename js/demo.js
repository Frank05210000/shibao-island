/* 柴寶島 demo — 3 個示範帳號切換、銀行端客群分群（M06）overlay */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const h = (...a) => SB.h(...a);

  const DEMO_ACCOUNTS = {
    rookie: {
      id: 'rookie',
      name: '新手小柴',
      desc: '只持有存款島=1（剛開戶），環境皆為 0，剛開戶 3 天的小白用戶',
      assetTier: '低',
      age: 22,
      accountDays: 3,
      calcCount: 0,
      state: {
        v: 1, onboarded: true,
        account: 'rookie',
        profile: { name: '小柴', persona: 'starter', goal: 'save', level: 1 },
        coins: 50, badges: ['first-step'],
        skill: { save: 10, pay: 0, credit: 0, invest: 0, protect: 0 },
        concepts: {},
        islands: {
          savings: { read: false, game: 0, quiz: 0, task: false, visits: 1, apply: false, uni: false, setting: false, calc: false, alert: false },
          payment: { read: false, game: 0, quiz: 0, task: false, visits: 0, apply: false, uni: false, setting: false, calc: false, alert: false },
          credit: { read: false, game: 0, quiz: 0, task: false, visits: 0, apply: false, uni: false, setting: false, calc: false, alert: false },
          invest: { read: false, game: 0, quiz: 0, task: false, visits: 0, apply: false, uni: false, setting: false, calc: false, alert: false },
          loan: { read: false, game: 0, quiz: 0, task: false, visits: 0, apply: false, uni: false, setting: false, calc: false, alert: false },
          insure: { read: false, game: 0, quiz: 0, task: false, visits: 0, apply: false, uni: false, setting: false, calc: false, alert: false },
        },
        log: [{ t: Date.now() - 3600000 * 2, type: 'badge', island: null, text: '登島第一步' }],
        route: ['savings', 'payment', 'credit', 'invest', 'insure', 'loan'],
        current: 'savings',
        holdings: { savings: 1, payment: 0, credit: 0, invest: 0, loan: 0, insure: 0, fx: 0, trust: 0 },
        consent: { data: true, marketing: true },
        uniCourses: {}
      }
    },
    star: {
      id: 'star',
      name: '潛力新星阿明',
      desc: '持有 savings1/payment1/invest1，多數功能島環境 2–3，大學碩士學位',
      assetTier: '低',
      age: 26,
      accountDays: 240,
      calcCount: 1,
      state: {
        v: 1, onboarded: true,
        account: 'star',
        profile: { name: '阿明', persona: 'starter', goal: 'invest', level: 3 },
        coins: 380, badges: ['first-step', 'reader', 'gamer', 'quiz-ace', 'ecaibao'],
        skill: { save: 85, pay: 80, credit: 75, invest: 85, protect: 70 },
        concepts: { 'compound': { r: 5, w: 0 }, 'dca': { r: 6, w: 1 }, 'revolving-interest': { r: 4, w: 0 }, 'deposit-insurance': { r: 5, w: 0 } },
        islands: {
          savings: { read: true, game: 3, quiz: 95, task: true, visits: 12, apply: true, uni: true, setting: true, calc: true, alert: true },
          payment: { read: true, game: 2, quiz: 85, task: true, visits: 8, apply: true, uni: true, setting: true, calc: false, alert: true },
          credit: { read: true, game: 2, quiz: 90, task: true, visits: 6, apply: true, uni: true, setting: true, calc: false, alert: false },
          invest: { read: true, game: 3, quiz: 90, task: true, visits: 15, apply: true, uni: true, setting: true, calc: true, alert: false },
          loan: { read: true, game: 1, quiz: 75, task: true, visits: 4, apply: true, uni: true, setting: false, calc: false, alert: false },
          insure: { read: true, game: 2, quiz: 80, task: true, visits: 5, apply: true, uni: true, setting: true, calc: false, alert: false },
        },
        log: [
          { t: Date.now() - 86400000 * 5, type: 'read', island: 'savings', text: '存錢果園・讀完圖解' },
          { t: Date.now() - 86400000 * 3, type: 'game', island: 'invest', text: '定期定額種樹・3 星' },
          { t: Date.now() - 86400000 * 1, type: 'uni', island: 'savings', text: '財寶大學學分' }
        ],
        route: ['savings', 'invest', 'payment', 'credit', 'insure', 'loan'],
        current: 'invest',
        holdings: { savings: 1, payment: 1, credit: 0, invest: 1, loan: 0, insure: 0, fx: 0, trust: 0 },
        consent: { data: true, marketing: true },
        uniCourses: {
          'savings_1': true, 'savings_2': true,
          'payment_1': true, 'payment_2': true,
          'credit_1': true, 'credit_2': true,
          'invest_1': true, 'invest_2': true,
          'insure_1': true
        } // 9 學分 -> 碩士
      }
    },
    vip: {
      id: 'vip',
      name: '有錢不懂王董',
      desc: '持有 savings3/invest3/insure2/credit2/loan1，環境大多 0–1，高資產低知識',
      assetTier: '高',
      age: 52,
      accountDays: 1450,
      calcCount: 0,
      state: {
        v: 1, onboarded: true,
        account: 'vip',
        profile: { name: '王董', persona: 'family', goal: 'basic', level: 1 },
        coins: 120, badges: ['first-step'],
        skill: { save: 30, pay: 15, credit: 20, invest: 25, protect: 20 },
        concepts: { 'deposit-type': { r: 2, w: 2 } },
        islands: {
          savings: { read: true, game: 1, quiz: 50, task: false, visits: 3, apply: false, uni: true, setting: false, calc: false, alert: false },
          payment: { read: false, game: 0, quiz: 0, task: false, visits: 1, apply: false, uni: false, setting: false, calc: false, alert: false },
          credit: { read: false, game: 1, quiz: 40, task: false, visits: 2, apply: false, uni: false, setting: false, calc: false, alert: false },
          invest: { read: true, game: 0, quiz: 30, task: false, visits: 2, apply: false, uni: false, setting: false, calc: false, alert: false },
          loan: { read: false, game: 0, quiz: 0, task: true, visits: 1, apply: false, uni: false, setting: false, calc: false, alert: false },
          insure: { read: true, game: 0, quiz: 60, task: true, visits: 2, apply: false, uni: false, setting: false, calc: false, alert: false },
        },
        log: [{ t: Date.now() - 86400000 * 20, type: 'badge', island: null, text: '登島第一步' }],
        route: ['savings', 'invest', 'loan', 'insure', 'credit', 'payment'],
        current: 'invest',
        holdings: { savings: 3, payment: 0, credit: 2, invest: 3, loan: 1, insure: 2, fx: 0, trust: 0 },
        consent: { data: true, marketing: true },
        uniCourses: { 'savings_1': true } // 1 學分 -> 新生
      }
    }
  };

  /* ---------------- M06 客群定義表 ---------------- */
  const SEGMENT_RULES = [
    {
      code: 'S01', name: '高意向',
      desc: '近 30 天同一種試算 ≥ 3 次',
      goal: '把握時機',
      action: '經同意後由理專主動聯繫協助規劃',
      prohibit: '未經同意的電話行銷（避免電話騷擾與不當推銷）',
      match: (ctx) => ctx.calcCount >= 3
    },
    {
      code: 'S02', name: '新手起步',
      desc: '開戶 < 90 天 AND 各島知識 ≤ 1',
      goal: '建立使用習慣',
      action: '新手任務引導、財寶大學入門基礎課、日常轉帳通知設定',
      prohibit: '推貸款或高風險投資商品（避免小白客戶承擔不當財務槓桿）',
      match: (ctx) => ctx.accountDays < 90 && ctx.maxKnow <= 1
    },
    {
      code: 'S03', name: '有錢不懂',
      desc: '資產區間高 AND 平均知識 ≤ 1',
      goal: '避免錯配與風險防護',
      action: '風險教育內容、客觀市場週報、保障與資產安全守護說明',
      prohibit: '推複雜衍生性金融商品或高風險商品（落實適合度與公平待客）',
      match: (ctx) => ctx.assetTier === '高' && ctx.avgKnow <= 1
    },
    {
      code: 'S04', name: '潛力新星',
      desc: '平均知識 ≥ 2 AND 資產區間低',
      goal: '長期經營與陪伴成長',
      action: '薪轉帳戶優惠、小額定期定額專案、微笑曲線長線投資講座',
      prohibit: '推高利借貸或過度信用擴張（維護青年客戶財務健康）',
      match: (ctx) => ctx.avgKnow >= 2 && ctx.assetTier === '低'
    },
    {
      code: 'S05', name: '存多未投資',
      desc: '存款持有深 AND 投資知識 = 0',
      goal: '先學後買、抗通膨教育',
      action: '投資島入門圖解與大學通識課、通膨與複利教育',
      prohibit: '跳過教育直接推銷投資商品（防範不當銷售）',
      match: (ctx) => (ctx.holdings.savings >= 2) && (ctx.envLevels.invest === 0)
    },
    {
      code: 'S06', name: '房貸家庭',
      desc: '貸款持有 AND 保險知識 ≤ 1',
      goal: '補足家庭重大風險保障',
      action: '家庭保障缺口檢視與試算、定期壽險與意外防護介紹',
      prohibit: '綁售保險（貸款與保險不得強制綑綁銷售）',
      match: (ctx) => (ctx.holdings.loan >= 1) && (ctx.envLevels.insure <= 1)
    },
    {
      code: 'S07', name: '刷卡上班族',
      desc: '卡片持有 AND 存款知識 ≤ 1',
      goal: '養成儲蓄防守習慣',
      action: '發薪日自動存入提醒、儲蓄目標試算任務',
      prohibit: '主動推銷預借現金、高利分期（防範循環利息累積）',
      match: (ctx) => (ctx.holdings.credit >= 1) && (ctx.envLevels.savings <= 1)
    },
    {
      code: 'S08', name: '屆退規劃',
      desc: '年齡層 ≥ 55 AND 投資、保險知識 ≥ 2 AND 無信託',
      goal: '退休金保全與安養安排',
      action: '安養信託與專款專用說明、高齡防詐資產守護方案',
      prohibit: '—（無特殊禁止，維持公平待客與充分告知）',
      match: (ctx) => ctx.age >= 55 && ctx.envLevels.invest >= 2 && ctx.envLevels.insure >= 2 && !ctx.holdings.trust
    }
  ];

  function evaluateSegmentation() {
    const S = SB.state;
    const curAccId = S.account || 'rookie';
    const accMeta = DEMO_ACCOUNTS[curAccId] || {
      assetTier: '低', age: 24, accountDays: 30, calcCount: 0
    };

    const consentMkt = S.consent ? !!S.consent.marketing : false;

    // 8 島 id
    const IDS8 = ['savings', 'credit', 'payment', 'fx', 'loan', 'invest', 'insure', 'trust'];
    const envLevels = {};
    const holdings = {};

    IDS8.forEach((id) => {
      envLevels[id] = SB.envLevel(id);
      holdings[id] = SB.holdLevel(id);
    });

    const funcIds = ['savings', 'payment', 'credit', 'invest', 'loan', 'insure'];
    const knowVals = funcIds.map((id) => envLevels[id]);
    const avgKnow = knowVals.reduce((a, b) => a + b, 0) / knowVals.length;
    const maxKnow = Math.max(...knowVals);

    const ctx = {
      assetTier: accMeta.assetTier,
      age: accMeta.age,
      accountDays: accMeta.accountDays,
      calcCount: accMeta.calcCount,
      envLevels,
      holdings,
      avgKnow,
      maxKnow
    };

    let hit = null;
    for (const rule of SEGMENT_RULES) {
      if (rule.match(ctx)) {
        hit = rule;
        break;
      }
    }
    if (!hit) {
      hit = {
        code: 'GENERAL', name: '一般探索客群',
        desc: '未落入特定客群特徵',
        goal: '提升基礎素養',
        action: '通用金融通識推播、群島探索任務',
        prohibit: '—'
      };
    }

    return {
      consentMkt,
      accMeta,
      ctx,
      hit,
      IDS8
    };
  }

  function mkDemoEvents(spec) {
    const now = Date.now();
    const D = 86400000;
    return spec.map(([daysAgo, type, island, value, source]) => ({
      t: now - daysAgo * D,
      type,
      island: island || null,
      value: value !== undefined ? value : null,
      source: source || 'organic',
      ref: null,
      meta: null
    }));
  }

  function switchAccount(accId) {
    const acc = DEMO_ACCOUNTS[accId];
    if (!acc) return;
    const clone = JSON.parse(JSON.stringify(acc.state));
    clone.uid = 'demo-' + accId;
    clone.v = 2;
    ['fx', 'trust'].forEach((id) => {
      if (!clone.islands[id]) clone.islands[id] = { read: false, game: 0, quiz: 0, task: false, visits: 0, apply: false, uni: false, setting: false, calc: false, alert: false };
    });
    if (accId === 'rookie') {
      clone.events = mkDemoEvents([
        [3, 'onboard', null, null, 'organic'],
        [2, 'visit', 'savings', null, 'organic'],
        [1, 'read', 'savings', 1, 'organic']
      ]);
    } else if (accId === 'star') {
      clone.events = mkDemoEvents([
        [25, 'onboard', null, null, 'organic'],
        [18, 'visit', 'invest', null, 'organic'],
        [15, 'read', 'invest', 1, 'organic'],
        [14, 'calc', 'invest', 1, 'organic'],
        [12, 'quiz', 'invest', 90, 'organic'],
        [10, 'visit', 'fx', null, 'organic'],
        [8, 'calc', 'fx', 1, 'organic'],
        [6, 'detail_view', 'fx', 1, 'organic'],
        [5, 'visit', 'insure', null, 'organic'],
        [4, 'quiz', 'insure', 80, 'organic'],
        [2, 'visit', 'credit', null, 'organic'],
        [1, 'detail_view', 'credit', 1, 'organic']
      ]);
    } else if (accId === 'vip') {
      clone.events = mkDemoEvents([
        [28, 'onboard', null, null, 'organic'],
        [14, 'visit', 'trust', null, 'organic'],
        [12, 'detail_view', 'trust', 1, 'organic'],
        [10, 'visit', 'fx', null, 'organic'],
        [7, 'visit', 'invest', null, 'organic'],
        [5, 'quiz', 'invest', 30, 'organic'],
        [3, 'visit', 'savings', null, 'organic']
      ]);
    }
    SB.replaceState(clone);
    SB.emit('account', { id: accId });
    SB.emit('profile');
    SB.emit('progress', {});
    SB.emit('holding', {});
    SB.emit('coins', { total: SB.state.coins });
    SB.toast(`已切換示範帳號為「${acc.name}」（含 8 島事件，可至銀行端 AI 平台即時評分）`, '👤');
  }

  function openSegmentationOverlay() {
    const res = evaluateSegmentation();
    const S = SB.state;
    const credits = Object.values(S.uniCourses || {}).filter(Boolean).length;
    const deg = SB.learn && SB.learn.getDegree ? SB.learn.getDegree(credits) : { title: '新生', icon: '🌱' };

    const ISLAND_NAMES = {
      savings: { name: '存錢果園', short: '存' },
      credit: { name: '信用卡山', short: '卡' },
      payment: { name: '支付港口', short: '付' },
      fx: { name: '外匯島', short: '匯' },
      loan: { name: '貸款峽谷', short: '貸' },
      invest: { name: '投資森林', short: '投' },
      insure: { name: '保險燈塔', short: '保' },
      trust: { name: '信託島', short: '信' },
    };

    const content = h('div', { class: 'ln-wrap', style: 'padding:14px 16px 28px;' });
    const ov = SB.openOverlay({ title: '銀行端客群分群檢視', theme: 'ln-seg', content });

    // Internal notice badge
    content.append(
      h('div', { style: 'background:#3b2a20;color:#ffc23d;border-radius:12px;padding:8px 12px;text-align:center;font-weight:900;font-size:13px;display:flex;align-items:center;justify-content:center;gap:6px;' },
        '🔒 銀行內部視角・用戶完全看不到任何分群或資產標籤'));

    // Marketing consent check
    if (!res.consentMkt) {
      content.append(
        h('div', { class: 'sb-card', style: 'background:#ffebeb;border:2.5px solid #a32d2d;color:#501313;margin-top:10px;' },
          h('b', { style: 'display:block;font-size:15px;margin-bottom:4px;' }, '🛑 未同意個人化行銷（L02 個資法遵規範）'),
          h('p', { style: 'margin:0;font-size:13px;line-height:1.55;' },
            '客戶在登島同意書中選擇關閉「個人化權益推薦」。依主管機關個資與精準行銷規範，本帳號不進入任何分群規則，不得對其進行主動推銷或演算法推薦。')));
      return;
    }

    // 1. Account header & Vector Table
    const vectorCells = res.IDS8.map((id) => {
      const info = ISLAND_NAMES[id] || { short: id };
      const elv = res.ctx.envLevels[id];
      const hlv = res.ctx.holdings[id];
      return h('div', { style: 'background:#fff;border:1.5px solid var(--brown);border-radius:10px;padding:6px 2px;text-align:center;' },
        h('div', { style: 'font-weight:900;font-size:12px;color:var(--brown);' }, info.short),
        h('div', { style: 'font-size:10.5px;color:var(--shiba);font-weight:800;margin-top:2px;' }, `🏠${hlv}`),
        h('div', { style: 'font-size:10.5px;color:var(--mint-d);font-weight:800;' }, `🌿${elv}`));
    });

    content.append(
      h('h3', { class: 'ln-sec', style: 'margin-top:10px;' }, '📊 8 島特徵向量表'),
      h('p', { class: 'sb-muted', style: 'font-size:12px;margin:0 0 6px;' }, '格式：[存, 卡, 付, 匯, 貸, 投, 保, 信] × 🏠 持有等級 (0..3) / 🌿 環境等級 (0..3)'),
      h('div', { style: 'display:grid;grid-template-columns:repeat(8, 1fr);gap:4px;margin-bottom:8px;' }, vectorCells),
      h('div', { class: 'sb-card', style: 'background:#fff;padding:10px 12px;font-size:12.5px;line-height:1.6;' },
        h('div', null, h('b', null, '🎓 大學學歷：'), `${deg.icon} ${deg.title}（${credits}/16 學分）`),
        h('div', null, h('b', null, '💰 資產區間（內部）：'), `${res.accMeta.assetTier}・開戶 ${res.accMeta.accountDays} 天・年齡 ${res.accMeta.age} 歲`),
        h('div', null, h('b', null, '🧠 知識等級平均：'), `${res.ctx.avgKnow.toFixed(1)} / 3.0`)));

    // 2. Hit Rule & Segment Info
    const hit = res.hit;
    content.append(
      h('h3', { class: 'ln-sec', style: 'margin-top:12px;' }, `🎯 命中分群：${hit.code} ${hit.name}`),
      h('div', { class: 'sb-card', style: 'background:#fff;border:3px solid var(--brown);padding:14px;box-shadow:0 4px 0 var(--brown);' },
        h('div', { style: 'display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;' },
          h('b', { style: 'font-size:16px;color:var(--cbc);' }, `${hit.code} ${hit.name}`),
          h('span', { class: 'sb-chip', style: 'font-size:11px;' }, `代號順序優先`)),
        h('p', { class: 'sb-muted', style: 'font-size:12.5px;margin:0 0 10px;font-weight:700;' }, `觸發規則條件：${hit.desc}`),
        h('hr', { style: 'border:0;border-top:1.5px dashed var(--line);margin:8px 0;' }),
        h('div', { style: 'display:grid;gap:6px;font-size:13.5px;line-height:1.5;' },
          h('div', null, h('b', { style: 'color:var(--brown-2);' }, '📌 客群經營目標：'), hit.goal),
          h('div', null, h('b', { style: 'color:var(--cbc);' }, '🎯 建議行銷動作：'), hit.action),
          h('div', { style: 'background:#fff0f0;border-left:4px solid var(--red-d);padding:6px 10px;border-radius:4px;margin-top:4px;' },
            h('b', { style: 'color:var(--red-d);display:block;font-size:13.5px;' }, '🛑 必要禁止事項（嚴禁違規觸犯）：'),
            h('span', { style: 'color:#801515;font-weight:800;' }, hit.prohibit)))),
      h('p', { class: 'sb-muted', style: 'font-size:11.5px;margin:12px 0 0;line-height:1.5;' },
        '※ 依 M06 與 G06 決策樹，一位客戶同時符合多群時，依代號順序（S01～S08）取第一個符合之規則。禁止事項欄位受法遵監督不可留空。'));
  }

  // Bind pitch buttons on desk
  function bindPitchButtons() {
    document.querySelectorAll('[data-demo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.demo;
        switchAccount(id);
      });
    });

    const segBtn = document.getElementById('btn-open-segment');
    if (segBtn) {
      segBtn.addEventListener('click', () => {
        openSegmentationOverlay();
      });
    }

    const resetBtn = document.getElementById('btn-demo-reset');
    if (resetBtn) resetBtn.addEventListener('click', confirmReset);
    const lvBtn = document.getElementById('btn-demo-levels');
    if (lvBtn) lvBtn.addEventListener('click', openLevels);
  }

  function confirmReset() {
        SB.modal({
          title: '🔄 重新開始（新用戶）',
          html: '將重設為剛開立 e財寶 的新客戶狀態，並重新啟動兩層同意書與入島問卷。',
          buttons: [
            { label: '先不要', cls: 'alt' },
            { label: '確認重設', cls: 'sun', onClick: () => {
              SB.reset();
              setTimeout(() => {
                if (SB.learn && SB.learn.onboarding) SB.learn.onboarding();
              }, 400);
            } }
          ]
        });
  }

  // ---------- 示範用等級調整條（D016 兩軸） ----------
  const LV_ISLANDS = ['savings', 'payment', 'credit', 'invest', 'loan', 'insure', 'fx', 'trust'];
  // 直接寫入里程碑讓 SB.envLevel 算出指定等級（D008：Lv1、Lv2 知識＋行動各一，Lv3 再加一項知識）
  function setEnvDemo(id, lv) {
    const s = SB.island(id);
    Object.assign(s, { read: lv >= 1, quiz: lv >= 2 ? 100 : 0, apply: lv >= 3, uni: false,
      game: lv >= 1 ? 3 : 0, task: lv >= 2, setting: false, calc: false, alert: false });
    SB.save();
    SB.emit('progress', { island: id, key: 'demo', level: SB.envLevel(id) });
  }
  const ENV_TXT = ['素地', '綠地', '庭樹', '花園'];
  const HOLD_TXT = ['空地', '小屋', '街區', '地標'];
  function openLevels() {
    const h = SB.h;
    const name = (id) => { const d = SB.islandData(id); return d ? d.name : id; };
    let cur = 'all';
    const envOf = () => (cur === 'all' ? Math.min(...LV_ISLANDS.map(SB.envLevel)) : SB.envLevel(cur));
    const holdOf = () => (cur === 'all' ? Math.min(...LV_ISLANDS.map(SB.holdLevel)) : SB.holdLevel(cur));
    const targets = () => (cur === 'all' ? LV_ISLANDS : [cur]);
    const mk = (label, txt, get, set) => {
      const out = h('span', { class: 'lv-out' });
      const r = h('input', { type: 'range', min: 0, max: 3, step: 1, class: 'lv-range', 'aria-label': label });
      r.addEventListener('input', () => { out.textContent = txt[+r.value]; targets().forEach((id) => set(id, +r.value)); });
      const sync = () => { r.value = get(); out.textContent = txt[get()]; };
      return { el: h('label', { class: 'lv-line' }, h('span', { class: 'lv-k' }, label), r, out), sync };
    };
    const env = mk('🌱 環境', ENV_TXT, envOf, setEnvDemo);
    const hold = mk('🏠 持有', HOLD_TXT, holdOf, (id, v) => SB.setHolding(id, v));
    const chips = h('div', { class: 'lv-chips' });
    const drawChips = () => {
      chips.innerHTML = '';
      ['all', ...LV_ISLANDS].forEach((id) => chips.append(h('button', {
        class: 'lv-chip' + (id === cur ? ' on' : ''),
        onclick: () => { cur = id; drawChips(); env.sync(); hold.sync(); if (SB.map) { if (id !== 'all') SB.map.focus(id); else if (SB.map.overview) SB.map.overview(); } },
      }, id === 'all' ? '全部' : name(id))));
    };
    drawChips(); env.sync(); hold.sync();
    SB.openSheet(h('div', { class: 'lv-sheet' },
      h('div', { class: 'lv-head' }, h('b', null, '🎚️ 等級調整'), h('span', { class: 'sb-muted' }, '環境培育植栽・持有發展建築')),
      chips, env.el, hold.el));
    // 不要暗色遮罩，邊調邊看得到地圖
    const back = document.querySelector('.sb-sheet-back'); if (back) back.style.background = 'transparent';
  }
  SB.css('lv', `
.lv-sheet .lv-head{display:flex;gap:8px;align-items:baseline;margin:0 0 6px;font-size:15px;font-weight:600;color:var(--ink,#333)}
.lv-sheet .lv-head .sb-muted{font-size:11.5px;color:var(--ink-2,#666)}
.lv-sheet .lv-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}
.lv-sheet .lv-chip{flex:none;min-height:36px;padding:4px 14px;border:none;border-radius:var(--r-pill,999px);background:var(--pill,#ECECEC);font:inherit;font-size:13px;font-weight:600;color:var(--ink,#333);cursor:pointer;transition:opacity .15s}
.lv-sheet .lv-chip.on{background:var(--chb-red,#D9322B);color:#fff}
.lv-sheet .lv-line{display:flex;align-items:center;gap:8px;min-height:40px}
.lv-sheet .lv-k{flex:none;font-size:13px;width:58px;color:var(--ink-2,#666);font-weight:500}
.lv-sheet .lv-range{flex:1;min-width:0;accent-color:var(--chb-red,#D9322B);height:32px}
.lv-sheet .lv-out{flex:none;width:62px;text-align:right;font-size:13px;font-weight:700;color:var(--ink,#333)}
`);

  // 手機版入口：底部導覽列「更多」→ 示範操作（桌機左側介紹區的同一組功能）
  const MENU_SUB = {
    rookie: '剛開戶 3 天，只有存款帳戶',
    star: '學得很多、帳戶不多的年輕人',
    vip: '帳戶多、資產高，但還沒開始學',
  };
  function openMenu() {
    const h = SB.h;
    const cur = SB.state.account;
    const btn = (label, sub, on, active) => h('button', {
      class: 'sb-btn' + (active ? ' sun' : ' alt'),
      style: 'display:flex;flex-direction:column;align-items:flex-start;width:100%;min-height:52px;margin:0 0 8px;text-align:left',
      onclick: () => { SB.closeSheet(true); on(); },
    }, h('b', null, label), sub ? h('span', { class: 'sb-muted', style: 'font-size:12px;font-weight:400' }, sub) : null);
    SB.openSheet(h('div', { style: 'padding:4px 2px 8px' },
      h('h3', { style: 'margin:0 0 4px' }, '🎮 示範操作'),
      h('p', { class: 'sb-muted', style: 'margin:0 0 12px;font-size:12.5px' }, '切換示範帳號，看不同客戶的島長什麼樣子'),
      ...Object.keys(DEMO_ACCOUNTS).map((id) => btn(
        (cur === id ? '✓ ' : '') + DEMO_ACCOUNTS[id].name, MENU_SUB[id], () => switchAccount(id), cur === id)),
      h('div', { style: 'height:6px' }),
      btn('🎚️ 等級調整', '拉桿調整每座島的持有與環境等級', openLevels),
      btn('📊 銀行端 AI 情報平台', '開啟完整 Marketing Intelligence 平台（即時評分本機進度）', () => { window.open('ai.html', '_blank', 'noopener'); }),
      btn('🏦 銀行端 M06 分群', '銀行內部規則分群預覽', openSegmentationOverlay),
      btn('🗑️ 清除所有本機資料', '落實資料刪除權並重置為全新用戶', () => SB.deleteAllData())));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindPitchButtons);
  } else {
    bindPitchButtons();
  }

  SB.demo = {
    ACCOUNTS: DEMO_ACCOUNTS,
    switchAccount,
    openMenu,
    openLevels,
    evaluateSegmentation,
    openSegmentationOverlay
  };
})();