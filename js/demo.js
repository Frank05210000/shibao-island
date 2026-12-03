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
          { t: Date.now() - 86400000 * 1, type: 'uni', island: 'savings', text: '柴寶金融學堂學分' }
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

  function seededRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function buildDemoLedger(accId) {
    const pad = (n) => String(n).padStart(2, '0');
    const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    const now = new Date();
    const todayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const seedMap = { rookie: 101, star: 202, vip: 303 };
    const rng = seededRng(seedMap[accId] || 999);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    const randInt = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));

    const entries = [];
    let seq = 0;
    const pushEntry = (dateStr, type, amount, cat, pay, note) => {
      entries.push({
        id: 'demo-' + accId + '-' + (++seq),
        type,
        amount: Math.round(amount),
        cat,
        pay: pay || (type === 'income' ? 'other' : 'card'),
        date: dateStr,
        note: note || '',
        t: new Date(dateStr + 'T12:00:00').getTime() + seq,
      });
    };

    const EXP_CATS = ['food', 'transport', 'shopping', 'fun', 'housing', 'medical', 'study', 'other'];
    const NOTES = {
      food: ['午餐便當', '超商咖啡', '晚餐麵食', '早餐蛋餅', '聚餐'],
      transport: ['捷運儲值', '公車', '加油', '高鐵票'],
      shopping: ['日用品', '網購', '服飾'],
      fun: ['電影票', '串流訂閱', '咖啡廳'],
      housing: ['房租', '水電費', '網路費'],
      medical: ['診所掛號', '藥局'],
      study: ['買書', '線上課程'],
      other: ['雜支', '生活小物'],
    };

    for (let mOff = -5; mOff <= 0; mOff++) {
      const mStart = new Date(todayDate.getFullYear(), todayDate.getMonth() + mOff, 1);
      const daysInMonth = new Date(mStart.getFullYear(), mStart.getMonth() + 1, 0).getDate();
      const maxDay = (mOff === 0) ? todayDate.getDate() : daysInMonth;
      const ymStr = mStart.getFullYear() + '-' + pad(mStart.getMonth() + 1);

      if (accId === 'rookie') {
        pushEntry(ymStr + '-05', 'income', 10000, 'allowance', 'other', '每月生活費');
        if (maxDay >= 10) pushEntry(ymStr + '-10', 'income', 14500, 'salary', 'other', '打工薪資');
        pushEntry(ymStr + '-02', 'expense', 7500, 'housing', 'other', '學生租屋');
        const targetDays = mOff <= -4 ? randInt(6, 10) : mOff === -3 ? 14 : Math.min(maxDay, randInt(20, 24));
        const usedDays = new Set([2, 5]);
        while (usedDays.size < Math.min(maxDay, targetDays)) usedDays.add(randInt(1, maxDay));
        const extraExp = mOff <= -4 ? 14500 : mOff === -3 ? 11500 : 9000;
        const dayArr = Array.from(usedDays).sort((a, b) => a - b);
        const perDay = Math.round(extraExp / Math.max(1, dayArr.length));
        dayArr.forEach((d, idx) => {
          const cat = idx < EXP_CATS.length ? EXP_CATS[idx] : pick(['food', 'transport', 'fun', 'shopping', 'study']);
          if (cat === 'housing') return;
          const amt = Math.max(60, Math.round(perDay * (0.7 + rng() * 0.6)));
          pushEntry(ymStr + '-' + pad(d), 'expense', amt, cat, pick(['cash', 'card']), pick(NOTES[cat]));
        });
      } else if (accId === 'star') {
        pushEntry(ymStr + '-05', 'income', 46000, 'salary', 'other', '月薪入帳');
        if (mOff % 2 === 0 && maxDay >= 15) pushEntry(ymStr + '-15', 'income', 5000, 'bonus', 'other', '績效獎金');
        pushEntry(ymStr + '-01', 'expense', 14000, 'housing', 'other', '房租與管理費');
        const targetDays = Math.min(maxDay, randInt(22, 28));
        const usedDays = new Set([1, 5]);
        while (usedDays.size < targetDays) usedDays.add(randInt(1, maxDay));
        const dayArr = Array.from(usedDays).sort((a, b) => a - b);
        dayArr.forEach((d, idx) => {
          const cat = idx < EXP_CATS.length ? EXP_CATS[idx] : pick(['food', 'food', 'transport', 'fun', 'shopping']);
          if (cat === 'housing') return;
          let amt = cat === 'food' ? randInt(260, 480) : randInt(150, 750);
          if (cat === 'food' && (mOff === 0 || mOff === -2)) amt = randInt(520, 820);
          pushEntry(ymStr + '-' + pad(d), 'expense', amt, cat, pick(['card', 'cash']), pick(NOTES[cat]));
        });
      } else if (accId === 'vip') {
        pushEntry(ymStr + '-05', 'income', 115000, 'salary', 'other', '月薪入帳');
        if (mOff <= -3 && maxDay >= 18) pushEntry(ymStr + '-18', 'income', 20000, 'bonus', 'other', '專案分紅');
        pushEntry(ymStr + '-02', 'expense', 26000, 'housing', 'other', '住宅貸款與管理費');
        const targetDays = mOff <= -4 ? Math.min(maxDay, randInt(25, 28))
          : mOff <= -2 ? Math.min(maxDay, randInt(14, 18))
          : Math.min(maxDay, randInt(3, 6));
        const cutoffDay = (mOff === 0) ? Math.max(1, todayDate.getDate() - 12) : maxDay;
        const usedDays = new Set([2]);
        let guard = 0;
        while (usedDays.size < Math.min(cutoffDay, targetDays) && guard++ < 80) {
          usedDays.add(randInt(1, cutoffDay));
        }
        Array.from(usedDays).sort((a, b) => a - b).forEach((d, idx) => {
          const cat = idx < EXP_CATS.length ? EXP_CATS[idx] : pick(['food', 'shopping', 'fun', 'transport']);
          if (cat === 'housing') return;
          const amt = randInt(450, 2600);
          pushEntry(ymStr + '-' + pad(d), 'expense', amt, cat, 'card', pick(NOTES[cat]));
        });
      }
    }

    // 不留未來日期；王董（衝刺後停滯）最近 12 天完全沒記帳
    const cutoff = new Date(todayDate);
    if (accId === 'vip') cutoff.setDate(cutoff.getDate() - 12);
    const cutoffStr = ymd(cutoff);
    const kept = entries.filter((e) => e.date <= cutoffStr);
    entries.length = 0;
    kept.forEach((e) => entries.push(e));

    const budgets = accId === 'star'
      ? { food: 8000, transport: 3000, shopping: 5000, fun: 4000 }
      : accId === 'rookie'
        ? { food: 6000, fun: 2000 }
        : { food: 18000, shopping: 15000 };

    return { entries, budgets, lastRewardDay: null };
  }

  function ensureDemoMarathonPlan(accId) {
    const now = new Date();
    const sixMo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const pad = (n) => String(n).padStart(2, '0');
    const startDate = sixMo.getFullYear() + '-' + pad(sixMo.getMonth() + 1) + '-01';
    const specs = {
      rookie: {
        saveKey: 'demo-rookie-travel-japan',
        baseId: 'travel-japan',
        theme: 'travel',
        title: '東京自助 5 天旅費計畫',
        targetAmount: 60000,
        totalMonths: 10,
        monthlySavingsTarget: 5000,
        savedAmount: 12000,
      },
      star: {
        saveKey: 'demo-star-office-car-downpayment',
        baseId: 'office-car-downpayment',
        theme: 'car',
        title: '通勤代步車頭期款計畫',
        targetAmount: 250000,
        totalMonths: 24,
        monthlySavingsTarget: 10000,
        savedAmount: 50000,
      },
      vip: {
        saveKey: 'demo-vip-engineer-home-downpayment',
        baseId: 'engineer-home-downpayment',
        theme: 'home',
        title: '自住買房頭期款計畫',
        targetAmount: 1500000,
        totalMonths: 60,
        monthlySavingsTarget: 25000,
        savedAmount: 300000,
      },
    };
    const spec = specs[accId];
    if (!spec) return;
    try {
      const raw = localStorage.getItem('sb_marathon_saved_plans_v1');
      const all = (raw ? JSON.parse(raw) : {}) || {};
      const existing = all[spec.saveKey] || {};
      const record = Object.assign({
        snackBudget: 1500,
        dailyReminder: true,
        thirtyDayChallenge: true,
        aiReviewEnabled: true,
        aiReviewDayNextMonth: 1,
        activeModules: ['emergency', 'ratio', 'dca', 'autosplit'],
        incomes: [],
        expenses: [],
        breakdownItems: [],
        checks: [],
      }, existing, spec, {
        startDate: existing.startDate || startDate,
        updatedAt: Date.now(),
      });
      all[spec.saveKey] = record;
      localStorage.setItem('sb_marathon_saved_plans_v1', JSON.stringify(all));
      if (SB.marathon && SB.marathon.savedPlans) SB.marathon.savedPlans[spec.saveKey] = record;
      window.dispatchEvent(new CustomEvent('sb:marathon-updated', { detail: record }));
    } catch (_) {}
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
    clone.ledger = buildDemoLedger(accId);
    ensureDemoMarathonPlan(accId);
    if (!clone.campaign) clone.campaign = { joined: true, joinedAt: Date.now(), points: 100, rewarded: true };  // 參加送 100；滿 6 站時主頁會自動補發 200
    SB.replaceState(clone);
    SB.emit('account', { id: accId });
    SB.emit('campaign', SB.state.campaign);
    SB.emit('profile');
    SB.emit('progress', {});
    SB.emit('holding', {});
    SB.emit('coins', { total: SB.state.coins });
    SB.emit('ledger', { type: 'replace' });
    SB.toast(`已切換示範帳號為「${acc.name}」（含 6 個月記帳，可到銀行端陪跑平台看流失風險）`, '👤');
  }

  // 展示工具：模擬提醒通知（同一時間只顯示一則，不自動消失，再點一次同一顆就取消）
  function goHub() {
    if (SB.app && typeof SB.app.goTab === 'function') SB.app.goTab('island');
    if (SB.homeHub && typeof SB.homeHub.setMode === 'function') SB.homeHub.setMode('hub');
  }
  const REMINDERS = {
    ledger: () => ({
      title: '今天記帳了嗎？',
      body: '花 10 秒記一筆，月底才知道這一站跑得穩不穩。',
      onTap: () => { goHub(); SB.ledgerUI && SB.ledgerUI.openAdd(); }
    }),
    review: () => ({
      title: '本月消費檢核時間到了',
      body: '看看這個月錢花去哪，哪一類超出預算。',
      onTap: () => { goHub(); SB.ledgerUI && SB.ledgerUI.openBook(); }
    }),
    learn: () => {
      const hub = SB.homeHub || {};
      const topic = typeof hub.learningTopic === 'function' ? hub.learningTopic() : null;
      return {
        title: '來學習地圖補一點理財知識',
        body: topic ? `下一站：「${topic.title}」，30 秒就能開始。` : '學信用卡、學投資，挑一座島開始吧。',
        onTap: () => {
          if (SB.app && typeof SB.app.goTab === 'function') SB.app.goTab('island');
          if (typeof hub.openLearningMap === 'function') hub.openLearningMap(topic);
        }
      };
    }
  };
  let activeReminder = null;
  let closeReminder = null;
  function syncReminderBtns() {
    document.querySelectorAll('#pitch-notif-btns [data-notif]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.notif === activeReminder ? 'true' : 'false');
    });
  }
  function toggleReminder(kind) {
    if (activeReminder === kind) {
      if (closeReminder) closeReminder();
      return;
    }
    if (typeof SB.notify !== 'function' || !REMINDERS[kind]) return;
    const opts = REMINDERS[kind]();
    let dismiss = null;
    const onClose = () => {
      if (closeReminder !== dismiss) return;
      activeReminder = null;
      closeReminder = null;
      syncReminderBtns();
    };
    dismiss = SB.notify(Object.assign({}, opts, { duration: 0, onClose }));
    activeReminder = kind;
    closeReminder = dismiss;
    syncReminderBtns();
  }

  // Bind pitch buttons on desk
  function bindPitchButtons() {
    const resetBtn = document.getElementById('btn-demo-reset');
    if (resetBtn) resetBtn.addEventListener('click', confirmReset);
    const shotBtn = document.getElementById('btn-demo-shot');
    if (shotBtn) shotBtn.addEventListener('click', capturePhone);
    document.querySelectorAll('#pitch-notif-btns [data-notif]').forEach((b) => {
      b.addEventListener('click', () => toggleReminder(b.dataset.notif));
    });
  }

  // 將手機含外框繪製成圓角透明 PNG Blob
  async function renderPhoneBlob(phone) {
    let mapImg = null;
    let mapCanvas = null;
    let prevVisibility = '';

    try {
      await document.fonts.ready;

      // 若 3D 地圖可見，先擷取 WebGL 快照並以 <img> 暫代畫布
      const mapWrap = phone.querySelector('#map-wrap');
      if (mapWrap && getComputedStyle(mapWrap).display !== 'none') {
        const canvas = mapWrap.querySelector('canvas');
        if (canvas && SB.map && typeof SB.map.snapshot === 'function') {
          const url = SB.map.snapshot();
          if (url) {
            mapCanvas = canvas;
            prevVisibility = canvas.style.visibility;
            mapImg = document.createElement('img');
            mapImg.src = url;
            mapImg.style.cssText = canvas.style.cssText;
            mapImg.style.position = 'absolute';
            mapImg.style.left = canvas.offsetLeft + 'px';
            mapImg.style.top = canvas.offsetTop + 'px';
            mapImg.style.width = canvas.offsetWidth + 'px';
            mapImg.style.height = canvas.offsetHeight + 'px';
            mapImg.style.imageRendering = 'pixelated';
            mapImg.style.pointerEvents = 'none';
            canvas.after(mapImg);
            await mapImg.decode();
            canvas.style.visibility = 'hidden';
          }
        }
      }

      const scale = 2;
      const srcCanvas = await window.modernScreenshot.domToCanvas(phone, {
        scale,
        backgroundColor: null,
        filter: (node) => node.id !== 'sb-toasts',
        onCloneNode(clone) {
          // SVG 內的副本脫離原文件，補回語系以維持中文斷行。
          clone.lang = phone.closest('[lang]')?.lang || '';
          // 截圖元件會固定徽章的實測寬高。SVG 重新排版時些微的字寬差
          // 就會把最後一字推到第二行，讓它落在徽章的背景之外。
          clone.querySelectorAll('.bk-banner-badge, .ev-card-tag').forEach((badge) => {
            badge.style.whiteSpace = 'nowrap';
          });
        }
      });

      // 依手機外框圓角裁切透明四角
      const rect = phone.getBoundingClientRect();
      const br = parseFloat(getComputedStyle(phone).borderTopLeftRadius) || 0;
      const radius = rect.width > 0 ? br * (srcCanvas.width / rect.width) : br * scale;

      let outCanvas = srcCanvas;
      if (radius > 0) {
        outCanvas = document.createElement('canvas');
        outCanvas.width = srcCanvas.width;
        outCanvas.height = srcCanvas.height;
        const ctx = outCanvas.getContext('2d');
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
          ctx.roundRect(0, 0, outCanvas.width, outCanvas.height, radius);
        } else {
          ctx.moveTo(radius, 0);
          ctx.arcTo(outCanvas.width, 0, outCanvas.width, outCanvas.height, radius);
          ctx.arcTo(outCanvas.width, outCanvas.height, 0, outCanvas.height, radius);
          ctx.arcTo(0, outCanvas.height, 0, 0, radius);
          ctx.arcTo(0, 0, outCanvas.width, 0, radius);
          ctx.closePath();
        }
        ctx.clip();
        ctx.drawImage(srcCanvas, 0, 0);
      }

      return await new Promise((resolve) => outCanvas.toBlob(resolve, 'image/png'));
    } finally {
      if (mapImg) mapImg.remove();
      if (mapCanvas) mapCanvas.style.visibility = prevVisibility;
    }
  }

  function downloadPhoneBlob(blob) {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `柴寶島_手機畫面_${stamp}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // 截取右側手機原型並寫入剪貼簿（失敗則改下載 PNG）
  async function capturePhone() {
    if (!window.modernScreenshot || typeof window.modernScreenshot.domToCanvas !== 'function') {
      SB.toast('截圖元件沒有載入', '⚠️');
      return;
    }
    const phone = document.getElementById('phone');
    if (!phone) return;

    const btn = document.getElementById('btn-demo-shot');
    const origText = btn ? btn.textContent : '📸 截取手機畫面';
    if (btn) {
      btn.disabled = true;
      btn.textContent = '截圖中…';
    }

    try {
      // 同步建立 Promise 並立即呼叫 clipboard.write，保留使用者手勢
      let renderErr = null;
      const blobPromise = renderPhoneBlob(phone).catch((err) => {
        renderErr = err || new Error('render failed');
        throw renderErr;
      });

      let copied = false;
      const clipWrite = (navigator.clipboard && window.ClipboardItem)
        ? navigator.clipboard.write([new ClipboardItem({ 'image/png': blobPromise })])
            .then(() => { copied = true; })
            .catch(() => { copied = false; })
        : Promise.resolve();

      let blob = null;
      try {
        blob = await blobPromise;
      } catch (err) {
        console.warn('capturePhone failed:', renderErr || err);
        SB.toast('截圖失敗，請再試一次', '⚠️');
        return;
      }

      await clipWrite;
      if (!blob) {
        SB.toast('截圖失敗，請再試一次', '⚠️');
        return;
      }

      // 有些瀏覽器不接受 Promise 形式的 ClipboardItem，改用完成的圖再試一次
      if (!copied && navigator.clipboard && window.ClipboardItem) {
        try {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          copied = true;
        } catch (_) {}
      }

      if (copied) {
        SB.toast('已複製手機截圖到剪貼簿', '📸');
      } else {
        downloadPhoneBlob(blob);
        SB.toast('剪貼簿無法使用，已改為下載 PNG', '📸');
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = origText;
      }
    }
  }

  function confirmReset() {
        SB.modal({
          title: '🔄 重新開始（新用戶）',
          html: '將重設為剛開立 e財寶 的新客戶狀態，並打開「優惠 › 發薪日儲蓄馬拉松」活動頁。',
          buttons: [
            { label: '先不要', cls: 'alt' },
            { label: '確認重設', cls: 'sun', onClick: () => {
              SB.reset();
              setTimeout(() => {
                if (SB.campaign && SB.campaign.open) SB.campaign.open();
              }, 400);
            } }
          ]
        });
  }

  const SUPPLY_NOTIFS = {
    savings: { title: '發薪後 3 天最容易手滑', body: '玩 30 秒『發薪日保衛戰』，練習先存再花。' },
    payment: { title: '最近詐騙訊息變多了', body: '30 秒補給站：這則簡訊該不該點？' },
    credit: { title: '信用卡帳單快到期', body: '30 秒補給站：全額繳清和最低應繳差多少？' },
    invest: { title: '市場大跌，要不要停扣？', body: '30 秒補給站：定期定額遇到大跌怎麼辦。' },
    loan: { title: '每月還款壓力大嗎？', body: '30 秒補給站：月付多少才不會影響存錢。' },
    insure: { title: '突發支出打亂了配速？', body: '30 秒補給站：緊急預備金要存幾個月。' },
    fx: { title: '日圓匯率來到低點', body: '30 秒補給站：分批換匯怎麼抓時機。' },
    trust: { title: '家人的照顧費怎麼安排？', body: '30 秒補給站：安養信託怎麼防詐騙。' }
  };

  function pickSupplyIsland() {
    const derived = SB.state && SB.state.runner && SB.state.runner.derived && SB.state.runner.derived.game;
    if (derived && SUPPLY_NOTIFS[derived]) return derived;
    const qNext = SB.quest && typeof SB.quest.next === 'function' ? SB.quest.next() : null;
    if (qNext && qNext !== 'goal' && SUPPLY_NOTIFS[qNext]) return qNext;
    return 'savings';
  }

  function triggerPaydayNotif() {
    setTimeout(() => {
      if (typeof SB.notify !== 'function') return;
      const st = (SB.homeHub && typeof SB.homeHub.runStatus === 'function') ? SB.homeHub.runStatus() : null;
      const joined = !!(st && st.joined);
      const hasPlan = !!(joined && st.hasPlan);
      let body = '設定一個目標，以後每次發薪都自動先存一站。';
      if (hasPlan) {
        const nextSt = st.done + 1;
        body = st.perStation != null
          ? `第 ${nextSt} 站開跑：先把 NT$${typeof SB.fmt === 'function' ? SB.fmt(st.perStation) : st.perStation} 存進目標專戶？`
          : `第 ${nextSt} 站開跑：先存一站再花錢？`;
      }
      SB.notify({
        title: '薪水入帳了',
        body,
        onTap: () => {
          if (joined) {
            if (SB.app && typeof SB.app.goTab === 'function') SB.app.goTab('island');
          } else if (SB.campaign && typeof SB.campaign.open === 'function') {
            SB.campaign.open();
          }
        }
      });
    }, 600);
  }

  function triggerSupplyNotif() {
    setTimeout(() => {
      if (typeof SB.notify !== 'function') return;
      const islandId = pickSupplyIsland();
      const copy = SUPPLY_NOTIFS[islandId] || SUPPLY_NOTIFS.savings;
      SB.notify({
        title: copy.title,
        body: copy.body,
        onTap: () => {
          if (SB.app && typeof SB.app.goTab === 'function') SB.app.goTab('island');
          if (SB.homeHub && typeof SB.homeHub.setMode === 'function') SB.homeHub.setMode('world');
          setTimeout(() => {
            if (SB.panel && typeof SB.panel.open === 'function') SB.panel.open(islandId);
          }, 400);
        }
      });
    }, 600);
  }

  // 手機版入口：底部導覽列「更多」
  function openMenu() {
    const h = SB.h;
    const btn = (label, sub, on) => h('button', {
      class: 'sb-btn alt',
      style: 'display:flex;flex-direction:column;align-items:flex-start;width:100%;min-height:52px;margin:0 0 8px;text-align:left',
      onclick: () => { SB.closeSheet(true); on(); },
    }, h('b', null, label), sub ? h('span', { class: 'sb-muted', style: 'font-size:12px;font-weight:400' }, sub) : null);
    SB.openSheet(h('div', { style: 'padding:4px 2px 8px' },
      h('h3', { style: 'margin:0 0 12px' }, '⚙️ 更多'),
      h('p', { class: 'sb-muted', style: 'font-size:12px;font-weight:600;margin:0 0 6px' }, '模擬手機通知'),
      btn('💰 發薪日入帳通知', '薪水入帳那一刻，提醒先存一站', triggerPaydayNotif),
      btn('📚 補給站學習提醒', '在最需要的時候，推一則 30 秒的知識', triggerSupplyNotif),
      btn('📊 開啟銀行端理財馬拉松陪跑平台', '查看理財馬拉松陪跑指標與即時本機進度', () => { window.open('ai.html', '_blank', 'noopener'); }),
      btn('🔄 重新開始（新用戶）', '重設為新客戶狀態，從優惠活動頁重新參加', confirmReset),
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
    openMenu
  };
})();
