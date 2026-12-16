/* 柴寶島 core — state, events, screens, game registry. See SPEC.md */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});

  /* ---------------- DOM helpers ---------------- */
  SB.$ = (s, r = document) => r.querySelector(s);
  SB.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  SB.h = function (tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
    return e;
  };
  SB.css = function (id, text) {
    if (document.getElementById('css-' + id)) return;
    document.head.append(SB.h('style', { id: 'css-' + id }, text));
  };
  const FALLBACK = {
    'shiba-wave': '🐕', 'shiba-cheer': '🐕', 'shiba-think': '🐕', 'shiba-boat': '🚣', 'shiba-head': '🐶', 'shiba-oops': '🐕',
    'island-savings': '🌳', 'island-payment': '⚓', 'island-credit': '⛰️', 'island-invest': '🌲', 'island-loan': '🌉',
    'island-insure': '🗼', 'island-home': '🏠',
  };
  SB.img = function (name, alt = '', cls = '', fallback) {
    const i = SB.h('img', { src: `assets/img/${name}.png`, alt, class: cls, draggable: 'false', decoding: 'async' });
    // 舊版 classic/ 先找自己的 assets，找不到再用外層共用的，最後才換成 emoji
    // （用相對路徑，GitHub Pages 子路徑和 file:// 離線都能用）
    let triedShared = false;
    i.addEventListener('error', function onErr() {
      if (!triedShared && window.SB_SHARED_IMG) { triedShared = true; i.src = `${window.SB_SHARED_IMG}${name}.png`; return; }
      i.removeEventListener('error', onErr);
      const s = SB.h('span', { class: (cls ? cls + ' ' : '') + 'sb-emoji', role: 'img', 'aria-label': alt }, fallback || FALLBACK[name] || '✨');
      i.replaceWith(s);
    });
    return i;
  };
  SB.fmt = (n) => Math.round(n).toLocaleString('zh-TW');
  SB.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  SB.REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- events ---------------- */
  const subs = {};
  SB.on = (e, f) => ((subs[e] = subs[e] || []).push(f), () => (subs[e] = subs[e].filter((x) => x !== f)));
  SB.emit = (e, d) => (subs[e] || []).slice().forEach((f) => { try { f(d); } catch (err) { console.error(err); } });

  /* ---------------- state ---------------- */
  // 舊版 classic/ 也共用這份 core.js，用 window.SB_STORE_KEY 讓兩版進度分開存
  const KEY = window.SB_STORE_KEY || 'shibao-v1';
  const ISLAND_IDS = ['savings', 'payment', 'credit', 'invest', 'loan', 'insure', 'fx', 'trust'];
  SB.ISLAND_IDS = ISLAND_IDS;
  SB.KNOW_KEYS = ['read', 'quiz', 'apply', 'uni'];
  SB.ACT_KEYS  = ['game', 'task', 'setting', 'calc', 'alert'];

  function genUid() {
    const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
    let s = '';
    for (let i = 0; i < 12; i++) s += chars[(Math.random() * chars.length) | 0];
    return 'u-' + s;
  }

  const defaultPlanner = () => ({
    goals: [],
    cards: { bookkeeping: false, dca: false },
    bookkeeping: { income: '', expense: '', note: '' },
    dca: { amount: 3000, horizon: '3y' },
    dismissed: {},
  });

  // RPG 冒險：目前情境與各「情境:島」學習模組進度（與島嶼環境等級分開保存）
  // 展示用：還沒選理財馬拉松的人，先假裝選了「財富累積」航線（source:'default'），
  // 之後在馬拉松或主頁選別的情境就會覆蓋。
  const DEFAULT_QUEST_SCENARIO = 'wealth';
  const defaultQuest = () => ({ scenario: DEFAULT_QUEST_SCENARIO, source: 'default', since: null, modules: {} });

  // 記帳：entries 為逐筆收支，budgets 為各支出分類的月預算（唯一寫入者為下方 SB.addLedgerEntry 等）
  const defaultLedger = () => ({ entries: [], budgets: {}, seeded: false });
  /* 展示用：新用戶的帳本先放最近 7 天（到昨天）的示範紀錄，打開就有東西可看。
     只放一次（seeded）；刪光也不會再長回來。任何一個月都不到 10 天，不會讓人直接到站；今天留空，保留「記今天一筆」的示範。 */
  const SAMPLE_LEDGER = [
    [7, 'income', 32000, 'salary', 'other', '薪資入帳'], [7, 'expense', 8500, 'housing', 'other', '房租'],
    [6, 'expense', 85, 'food', 'cash', '早餐蛋餅'], [6, 'expense', 1280, 'transport', 'card', '捷運月票'],
    [5, 'expense', 120, 'food', 'cash', '午餐便當'], [5, 'expense', 390, 'fun', 'card', '串流訂閱'],
    [4, 'expense', 65, 'food', 'cash', '超商咖啡'], [4, 'expense', 459, 'shopping', 'card', '日用品'],
    [3, 'expense', 150, 'food', 'cash', '午餐'], [3, 'expense', 320, 'food', 'card', '朋友聚餐'],
    [2, 'expense', 45, 'transport', 'cash', '公車'], [2, 'expense', 380, 'study', 'card', '買書'],
    [1, 'expense', 95, 'food', 'cash', '早餐'], [1, 'expense', 280, 'fun', 'card', '電影票'],
  ];
  function seedSampleLedger(L) {
    if (!L || L.seeded) return L;
    L.seeded = true;
    if (L.entries.length) return L;
    const now = new Date();
    // 薪資和房租（7 天前那兩筆）不早於本月 1 號，讓「本月」一定看得到收入與結餘
    const monthAgo = now.getDate() - 1;
    L.entries = SAMPLE_LEDGER.map(([ago, type, amount, cat, pay, note], i) => {
      if (ago === 7) ago = Math.min(7, monthAgo);
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ago, 12, i);
      const date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      return { id: 'sample-' + (i + 1), type, amount, cat, pay, date, note, t: d.getTime() };
    });
    return L;
  }

  const fresh = () => ({
    v: 2,
    uid: genUid(),
    onboarded: false,
    profile: { name: '', persona: 'starter', goal: 'basic', level: 1 },
    badges: [],
    skill: { save: 0, pay: 0, credit: 0, invest: 0, protect: 0 },
    concepts: {}, islands: {}, log: [], route: ISLAND_IDS.slice(), current: 'home',
    holdings: { savings: 0, payment: 0, credit: 0, invest: 0, loan: 0, insure: 0, fx: 0, trust: 0 },
    consent: { data: false, marketing: false },
    account: null,
    uniCourses: {},
    planner: defaultPlanner(),
    quest: defaultQuest(),
    ledger: seedSampleLedger(defaultLedger()),
    events: [],
    session: { source: 'unknown', ref: null },
    // 優惠活動「發薪日儲蓄馬拉松」：參加送 1,000 點、連續 6 站再送 4,000 點（最高 5,000 點柴寶Point）（與問卷是否填寫無關）
    campaign: { joined: false, joinedAt: null, points: 0, rewarded: false },
    // 首次參加時的跑者檔案問卷（每題皆可略過；null 表示整份略過）
    runner: null,
    // 目標專戶：使用者授權的發薪日自動轉存、專戶餘額與明細、每次發薪紀錄（唯一寫入者為下方 SB.setAutoSave／SB.runPayday）
    goal: defaultGoal(),
  });
  function defaultGoal() { return { auth: null, balance: 0, txns: [], paydays: [] }; }
  function migrate(s) {
    const res = Object.assign(fresh(), s);
    res.v = 2;
    delete res.coins;
    res.uid = s.uid || res.uid || genUid();
    res.events = Array.isArray(s.events) ? s.events : [];
    res.session = Object.assign({ source: 'unknown', ref: null }, s.session || {});
    res.holdings = Object.assign({ savings: 0, payment: 0, credit: 0, invest: 0, loan: 0, insure: 0, fx: 0, trust: 0 }, s.holdings || {});
    res.consent = Object.assign({ data: false, marketing: false }, s.consent || {});
    res.account = s.account !== undefined ? s.account : null;
    res.uniCourses = s.uniCourses || {};
    // 舊版已完成入島問卷（或示範帳號）視為已參加活動
    res.campaign = Object.assign({ joined: false, joinedAt: null, points: 0, rewarded: false },
      s.campaign || (s.onboarded ? { joined: true, rewarded: true, points: 100 } : {}));
    res.runner = (s.runner && typeof s.runner === 'object') ? s.runner : null;
    const sg = (s && s.goal && typeof s.goal === 'object') ? s.goal : {};
    res.goal = {
      auth: (sg.auth && typeof sg.auth === 'object') ? Object.assign({}, sg.auth) : null,
      balance: Number(sg.balance) || 0,
      txns: Array.isArray(sg.txns) ? sg.txns.slice() : [],
      paydays: Array.isArray(sg.paydays) ? sg.paydays.slice() : [],
    };
    const dp = defaultPlanner();
    const sp = (s && s.planner && typeof s.planner === 'object') ? s.planner : {};
    res.planner = {
      goals: Array.isArray(sp.goals) ? sp.goals.slice() : dp.goals,
      cards: Object.assign({}, dp.cards, sp.cards || {}),
      bookkeeping: Object.assign({}, dp.bookkeeping, sp.bookkeeping || {}),
      dca: Object.assign({}, dp.dca, sp.dca || {}),
      dismissed: Object.assign({}, sp.dismissed || {}),
    };
    const sq = (s && s.quest && typeof s.quest === 'object') ? s.quest : {};
    res.quest = Object.assign(defaultQuest(), sq, {
      modules: (sq.modules && typeof sq.modules === 'object') ? Object.assign({}, sq.modules) : {},
    });
    if (!res.quest.scenario) { res.quest.scenario = DEFAULT_QUEST_SCENARIO; res.quest.source = 'default'; }
    const sl = (s && s.ledger && typeof s.ledger === 'object') ? s.ledger : {};
    res.ledger = Object.assign(defaultLedger(), sl, {
      entries: Array.isArray(sl.entries) ? sl.entries.slice() : [],
      budgets: Object.assign({}, sl.budgets || {}),
    });
    delete res.ledger.lastRewardDay;
    // 舊版規劃卡只存一組收入／支出：轉成本月各一筆，之後由帳本接手
    const bk = res.planner.bookkeeping || {};
    if (!s.ledger && (Number(bk.income) > 0 || Number(bk.expense) > 0)) {
      const d = new Date();
      const day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-01';
      if (Number(bk.income) > 0) res.ledger.entries.push({ id: 'mig-in', type: 'income', amount: Math.round(Number(bk.income)), cat: 'salary', pay: 'other', date: day, note: '舊版記帳卡轉入', t: Date.now() });
      if (Number(bk.expense) > 0) res.ledger.entries.push({ id: 'mig-out', type: 'expense', amount: Math.round(Number(bk.expense)), cat: 'other', pay: 'other', date: day, note: bk.note || '舊版記帳卡轉入', t: Date.now() });
    }
    seedSampleLedger(res.ledger);
    res.route = Array.isArray(s.route) && s.route.length ? [...new Set([...s.route, ...ISLAND_IDS])] : ISLAND_IDS.slice();
    return res;
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && (s.v === 1 || s.v === 2)) return migrate(s);
    } catch (e) { /* storage blocked */ }
    return fresh();
  }
  SB.state = load();
  SB.save = () => { try { localStorage.setItem(KEY, JSON.stringify(SB.state)); } catch (e) { /* ignore */ } };
  SB.reset = () => { SB.state = fresh(); SB.save(); SB.emit('reset'); SB.emit('progress', {}); };

  /* Formal S0 state mutation APIs (so other subsystems do not write SB.state directly) */
  SB.setProfile = (patch) => {
    SB.state.profile = Object.assign({}, SB.state.profile, patch || {});
    SB.save();
    SB.emit('profile', SB.state.profile);
  };
  SB.setRoute = (route) => {
    SB.state.route = Array.isArray(route) && route.length ? [...new Set([...route, ...ISLAND_IDS])] : ISLAND_IDS.slice();
    SB.save();
  };
  /* 優惠活動：參加馬拉松（首次參加入帳 1,000 點，只發一次；連續 6 站再入帳 4,000 點，也只發一次） */
  SB.CAMPAIGN_POINTS = 1000;
  SB.CAMPAIGN_BONUS = 4000;
  SB.CAMPAIGN_BONUS_STATIONS = 6;
  SB.grantCampaignBonus = () => {
    const c = SB.state.campaign;
    if (!c || !c.joined || c.bonus) return false;
    c.bonus = true;
    c.points = (c.points || 0) + SB.CAMPAIGN_BONUS;
    SB.save();
    SB.track('onboard', null, SB.CAMPAIGN_BONUS, { meta: { via: 'campaign-6-stations' } });
    SB.emit('campaign', c);
    return true;
  };
  SB.joinCampaign = () => {
    const c = SB.state.campaign = Object.assign({ joined: false, joinedAt: null, points: 0, rewarded: false }, SB.state.campaign || {});
    const first = !c.rewarded;
    c.joined = true;
    if (!c.joinedAt) c.joinedAt = Date.now();
    if (first) { c.rewarded = true; c.points = (c.points || 0) + SB.CAMPAIGN_POINTS; }
    SB.state.onboarded = true;
    SB.save();
    SB.track('onboard', null, first ? SB.CAMPAIGN_POINTS : 0, { meta: { via: 'offers-campaign' } });
    SB.emit('campaign', c);
    return first;
  };
  /* 目標專戶與發薪日自動轉存
     - 使用者在存計畫時明確授權（SB.setAutoSave），才會在發薪日轉存；可隨時暫停（SB.pauseAutoSave）。
     - 原型沒有真的薪轉資料：SB.runPayday 模擬「下一個發薪日」入帳，金額為示範金額。
     - 到站以「當次實際轉存 ≥ 約定金額」判定，連續 6 站補發 4,000 點。
     - 觸發時機是薪資代發實際入帳，不是固定日期扣款：約定日遇週末，入帳日提前到前一個週五。
     - 保住生活費：薪水扣掉保留金額（固定支出＋零用＋每天 200 元）後才轉存，不夠就只轉得起的部分；之後可補存差額，這站仍算到。
     - 轉回薪轉戶隨時可做，已到的站不收回；終止授權後不再轉存，專戶餘額照舊留著。
     - 以上是原型規則，子帳戶型態、計息與費用待和銀行確認。 */
  const pad2 = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  function parseYmd(s) {
    const [y, m, d] = String(s || '').slice(0, 10).split('-').map(Number);
    return (y && m && d) ? new Date(y, m - 1, d) : new Date();
  }
  // dateStr 之後（inclusive 時含當天）的第一個發薪日
  function paydayFrom(dateStr, day, inclusive) {
    const d = parseYmd(dateStr);
    let p = new Date(d.getFullYear(), d.getMonth(), day);
    if (p < d || (!inclusive && p.getTime() === d.getTime())) p = new Date(d.getFullYear(), d.getMonth() + 1, day);
    return ymd(p);
  }
  // 約定發薪日遇週末，薪資代發通常提前到前一個營業日（國定假日依實際入帳日，原型不另列）
  function creditDate(dueStr) {
    const d = parseYmd(dueStr);
    const wd = d.getDay();
    if (wd === 6) d.setDate(d.getDate() - 1);
    if (wd === 0) d.setDate(d.getDate() - 2);
    return ymd(d);
  }
  // 示意帳號末四碼：同一個計畫固定同一組
  function acctTail(seed) {
    let x = 7;
    for (const ch of String(seed)) x = (x * 31 + ch.charCodeAt(0)) % 9973;
    return String(1000 + (x % 9000));
  }
  // 保留生活費：固定支出＋零用，再加每天至少 200 元（示意門檻），轉存不會吃掉這一塊
  SB.GOAL_DAILY_FLOOR = 200;
  SB.goalReserve = (o) => ['fixed', 'snack'].reduce((n, k) => n + Math.max(0, Math.round(Number(o && o[k]) || 0)), 0) + 30 * SB.GOAL_DAILY_FLOOR;
  SB.goalAccounts = (planKey) => ({ fromAcct: '****' + acctTail('salary'), toAcct: '****' + acctTail(planKey) });
  function goalState() {
    if (!SB.state.goal || typeof SB.state.goal !== 'object') SB.state.goal = defaultGoal();
    return SB.state.goal;
  }
  SB.goalStatus = () => {
    const g = goalState();
    const a = g.auth;
    let consecutive = 0;
    for (let i = g.paydays.length - 1; i >= 0 && g.paydays[i].hit; i--) consecutive++;
    const last = g.paydays.length ? g.paydays[g.paydays.length - 1] : null;
    const nextDue = a ? (last ? paydayFrom(last.due || last.date, a.day, false) : paydayFrom(a.at, a.day, true)) : null;
    // 最近一次發薪沒存滿、沒暫停、授權還在：可以補存差額
    const topUp = a && !a.ended && last && !last.hit && !last.paused && last.target > last.saved ? last.target - last.saved : 0;
    return {
      auth: a, balance: g.balance, txns: g.txns.slice(), paydays: g.paydays.slice(),
      stations: g.paydays.filter((p) => p.hit).length, consecutive, last,
      nextDue, nextDate: nextDue ? creditDate(nextDue) : null, topUp,
      withdrawn: g.txns.filter((t) => t.type === 'out').reduce((n, t) => n + t.amount, 0),
    };
  };
  // opts: { planKey, title, amount, day, salary, fixed, snack }；傳 null 代表取消授權
  SB.setAutoSave = (opts) => {
    const g = goalState();
    if (!opts) {
      g.auth = null;
      SB.save();
      SB.emit('goal', { type: 'auth' });
      return null;
    }
    const prev = g.auth;
    // 換成另一個計畫：專戶跟著新計畫重新開始（舊計畫的轉存規則不再執行）
    if (prev && prev.planKey !== opts.planKey) Object.assign(g, defaultGoal());
    const keep = prev && prev.planKey === opts.planKey && !prev.ended;
    const num = (v) => Math.max(0, Math.round(Number(v) || 0));
    const today = ymd(new Date());
    g.auth = {
      planKey: String(opts.planKey || ''),
      title: String(opts.title || '我的目標'),
      amount: num(opts.amount),
      day: Math.min(28, Math.max(1, Number(opts.day) || 5)),
      salary: num(opts.salary),
      fixed: num(opts.fixed),
      snack: num(opts.snack),
      reserve: SB.goalReserve(opts),
      from: '薪轉戶',
      fromAcct: SB.goalAccounts(opts.planKey).fromAcct,
      toAcct: SB.goalAccounts(opts.planKey).toAcct,
      id: keep && prev.id ? prev.id : 'GA-' + today.replace(/-/g, '') + '-' + acctTail(opts.planKey + Date.now()),
      terms: 'v1.0',
      method: String(opts.method || '裝置生物辨識'),
      at: keep && prev.at ? prev.at : today,
      changedAt: keep ? today : null,
      paused: false,
      ended: null,
    };
    SB.save();
    SB.track('setting', 'savings', g.auth.amount, { meta: { via: 'goal-auto-save' } });
    SB.emit('goal', { type: 'auth' });
    return g.auth;
  };
  SB.pauseAutoSave = (paused) => {
    const g = goalState();
    if (!g.auth || g.auth.ended) return false;
    g.auth.paused = !!paused;
    SB.save();
    SB.emit('goal', { type: 'auth' });
    return true;
  };
  // 終止授權：之後發薪不再轉存，專戶餘額與明細留著
  SB.endAutoSave = () => {
    const g = goalState();
    if (!g.auth || g.auth.ended) return false;
    const lastPay = g.paydays.length ? g.paydays[g.paydays.length - 1].date : '';
    const today = ymd(new Date());
    g.auth.ended = lastPay > today ? lastPay : today;
    g.auth.paused = false;
    SB.save();
    SB.track('setting', 'savings', 0, { meta: { via: 'goal-auto-save-end' } });
    SB.emit('goal', { type: 'auth' });
    return true;
  };
  // 轉回薪轉戶：隨時可做，已到的站不收回
  SB.withdrawGoal = (amount) => {
    const g = goalState();
    const n = Math.min(g.balance, Math.max(0, Math.round(Number(amount) || 0)));
    if (!n) return 0;
    g.balance -= n;
    // 示範時間可能已快轉到模擬的發薪日：日期取「今天」和最後一次發薪較晚的那天，明細才不會倒序
    const lastPay = g.paydays.length ? g.paydays[g.paydays.length - 1].date : '';
    const today = ymd(new Date());
    g.txns.push({ id: 'tx-out-' + g.txns.length, date: lastPay > today ? lastPay : today, type: 'out', amount: n, note: '轉回薪轉戶', t: Date.now() });
    SB.save();
    SB.emit('goal', { type: 'withdraw', amount: n });
    return n;
  };
  // 補存差額：最近一次發薪沒存滿時，補足約定金額，這站仍算到
  SB.topUpGoal = () => {
    const g = goalState();
    const st = SB.goalStatus();
    if (!st.topUp) return null;
    const rec = g.paydays[g.paydays.length - 1];
    const n = st.topUp;
    g.balance += n;
    g.txns.push({ id: 'tx-top-' + g.txns.length, date: rec.date, type: 'in', amount: n, note: '手動補存差額', t: Date.now() });
    rec.saved += n;
    rec.hit = true;
    rec.toppedUp = n;
    rec.station = g.paydays.filter((p) => p.hit).length;
    SB.save();
    const after = SB.goalStatus();
    const bonus = after.consecutive >= SB.CAMPAIGN_BONUS_STATIONS ? SB.grantCampaignBonus() : false;
    SB.emit('goal', Object.assign({ type: 'topup', bonus }, rec));
    return Object.assign({ bonus, balance: g.balance, stations: after.stations, consecutive: after.consecutive }, rec);
  };
  // 模擬下一個發薪日：薪水入帳，依授權先轉存到目標專戶（最多轉薪水那麼多）
  SB.runPayday = (opts = {}) => {
    const g = goalState();
    const a = g.auth;
    if (!a || a.ended) return null;
    const now = SB.goalStatus();
    const due = opts.date || now.nextDue;
    const date = opts.date || now.nextDate;
    const salary = Math.max(0, Math.round(Number(opts.salary) || a.salary || 0));
    const want = a.paused ? 0 : a.amount;
    const room = Math.max(0, salary - (a.reserve || 0));
    const saved = Math.min(want, room);
    const hit = a.amount > 0 && saved >= a.amount;
    g.balance += saved;
    if (saved > 0) {
      g.txns.push({ id: 'tx-' + date + '-' + g.txns.length, date, type: 'in', amount: saved, note: '薪轉自動分帳', t: Date.now() });
    }
    const rec = {
      date, due, salary, target: a.amount, saved, hit, paused: !!a.paused, reserve: a.reserve || 0,
      short: !a.paused && saved < a.amount,
      station: hit ? g.paydays.filter((p) => p.hit).length + 1 : null,
      left: salary - saved, t: Date.now(),
    };
    g.paydays.push(rec);
    SB.save();
    const st = SB.goalStatus();
    const bonus = hit && st.consecutive >= SB.CAMPAIGN_BONUS_STATIONS ? SB.grantCampaignBonus() : false;
    SB.emit('goal', Object.assign({ type: 'payday', bonus }, rec));
    return Object.assign({ bonus, balance: g.balance, stations: st.stations, consecutive: st.consecutive }, rec);
  };

  /* 跑者檔案：answers 為 { 題目id: 選項value }，未答的題目不存 */
  SB.setRunnerProfile = (answers, derived) => {
    SB.state.runner = answers ? { answers: Object.assign({}, answers), derived: derived || null, at: Date.now() } : null;
    SB.save();
    SB.emit('profile', SB.state.profile);
  };
  SB.setOnboarded = (val = true) => {
    SB.state.onboarded = !!val;
    SB.save();
  };
  SB.setMarketingConsent = (allowed) => {
    const nextMkt = !!allowed;
    SB.state.consent = Object.assign(
      { data: false, marketing: false },
      SB.state.consent,
      nextMkt ? { data: true, marketing: true } : { marketing: false }
    );
    SB.track('consent_change', null, nextMkt ? 1 : 0, { meta: { layer: 'marketing' } });
    SB.save();
    SB.emit('consent', SB.state.consent);
  };
  function ensurePlanner() {
    if (!SB.state.planner || typeof SB.state.planner !== 'object') {
      SB.state.planner = defaultPlanner();
    }
    return SB.state.planner;
  }
  SB.togglePlannerGoal = (goalId) => {
    const pl = ensurePlanner();
    const idx = pl.goals.indexOf(goalId);
    if (idx === -1) pl.goals.push(goalId);
    else pl.goals.splice(idx, 1);
    SB.save();
    SB.emit('planner', pl);
    return pl.goals.includes(goalId);
  };
  SB.togglePlannerCard = (cardId, enabled) => {
    const pl = ensurePlanner();
    const next = (enabled !== undefined) ? !!enabled : !pl.cards[cardId];
    pl.cards[cardId] = next;
    SB.save();
    SB.emit('planner', pl);
    return next;
  };
  SB.updatePlannerData = (cardId, patch) => {
    const pl = ensurePlanner();
    if (!pl[cardId] || typeof pl[cardId] !== 'object') pl[cardId] = {};
    Object.assign(pl[cardId], patch || {});
    SB.save();
  };
  SB.dismissPlannerRec = (recId, island) => {
    const pl = ensurePlanner();
    pl.dismissed[recId] = Date.now();
    if (island) SB.track('rec_dismiss', island, 1, { source: 'planner_card', ref: recId });
    SB.save();
    SB.emit('planner', pl);
  };
  SB.resetPlannerDismissed = () => {
    const pl = ensurePlanner();
    pl.dismissed = {};
    SB.save();
    SB.emit('planner', pl);
  };
  SB.deleteAllData = () => {
    try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    SB.reset();
    SB.toast('已清除本機所有學習與行為紀錄', '🗑️');
  };
  SB.replaceState = (next) => {
    const prevUid = SB.state.uid;
    SB.state = migrate(next || {});
    if (!next || !next.uid) SB.state.uid = prevUid || genUid();
    SB.save();
  };
  SB.getProfile8D = () => {
    const evs = Array.isArray(SB.state.events) ? SB.state.events : [];
    const cutoff = Date.now() - 30 * 86400000;
    return ISLAND_IDS.map((id) => {
      const isl = SB.island(id);
      const env = SB.envLevel ? SB.envLevel(id) : 0;
      const hold = (SB.state.holdings && SB.state.holdings[id]) || 0;
      const islEvs = evs.filter((e) => e.island === id);
      const winEvs = islEvs.filter((e) => e.t >= cutoff);
      const orgVisits = winEvs.filter((e) => e.type === 'visit' && e.source === 'organic').length;
      const calcs = winEvs.filter((e) => e.type === 'calc').length;
      const views = winEvs.filter((e) => e.type === 'detail_view').length;
      const rawInt = orgVisits * 1.0 + calcs * 2.0 + views * 1.5;
      const interest = rawInt > 0 ? Math.round((1 - Math.exp(-rawInt / 3.0)) * 100) : 0;
      const evidence = islEvs.length + (isl.read ? 1 : 0) + (isl.game > 0 ? 1 : 0) + (isl.quiz > 0 ? 1 : 0) + (isl.task ? 1 : 0);
      const confidence = evidence === 0 ? 'unmeasured' : evidence <= 2 ? 'low' : evidence <= 6 ? 'medium' : 'high';
      const knowPct = isl.quiz > 0 ? Math.max(isl.quiz, Math.round(env / 3 * 100)) : Math.round(env / 3 * 100);
      return { id, env, hold, quiz: isl.quiz || 0, knowPct, interest, evidence, confidence };
    });
  };

  const EVENT_TYPES = [
    'onboard', 'consent_change', 'visit', 'read', 'game', 'quiz', 'quiz_item',
    'task', 'apply', 'setting', 'uni', 'calc', 'alert', 'detail_view',
    'service_intent', 'rec_impression', 'rec_click', 'rec_dismiss'
  ];

  SB.track = function (type, island, value = null, opts = {}) {
    if (!EVENT_TYPES.includes(type)) {
      console.warn(`[SB.track] Unknown event type: ${type}`);
      return null;
    }
    const now = Date.now();
    const isGlobal = (type === 'onboard' || type === 'consent_change');
    const evIsland = isGlobal ? null : ((island && ISLAND_IDS.includes(island)) ? island : null);
    const evValue = value !== undefined ? value : null;
    const sess = SB.state.session || { source: 'unknown', ref: null };
    const source = opts.source || sess.source || 'unknown';
    const ref = (opts.ref !== undefined) ? opts.ref : (sess.ref || null);
    const concept = opts.concept || null;

    // 去重：同 type＋island＋value 在 1 秒內重複只記一筆
    SB.state.events = SB.state.events || [];
    const len = SB.state.events.length;
    for (let i = len - 1; i >= 0; i--) {
      const prev = SB.state.events[i];
      if (now - prev.t > 1000) break;
      if (prev.type === type && prev.island === evIsland && prev.value === evValue && (!concept || prev.concept === concept)) {
        return null;
      }
    }

    const ev = {
      t: now,
      island: evIsland,
      type,
      value: evValue,
      source,
      ref,
      concept
    };
    if (opts.meta !== undefined) {
      ev.meta = opts.meta;
    }

    SB.state.events.push(ev);

    // 超過 90 天或超過 5000 筆時從最舊的刪
    const cutoff = now - 90 * 24 * 60 * 60 * 1000;
    let expireIdx = 0;
    while (expireIdx < SB.state.events.length && SB.state.events[expireIdx].t < cutoff) {
      expireIdx++;
    }
    if (expireIdx > 0) {
      SB.state.events.splice(0, expireIdx);
    }
    if (SB.state.events.length > 5000) {
      SB.state.events.splice(0, SB.state.events.length - 5000);
    }

    SB.save();
    SB.emit('track', ev);
    return ev;
  };

  SB.island = (id) => (SB.state.islands[id] = SB.state.islands[id] || {
    read: false, game: 0, quiz: 0, task: false, visits: 0,
    apply: false, uni: false, setting: false, calc: false, alert: false
  });
  SB.islandData = (id) => (SB.DATA && SB.DATA.islands.find((i) => i.id === id)) || null;
  const log = (type, island, text) => {
    SB.state.log.push({ t: Date.now(), type, island, text });
    if (SB.state.log.length > 200) SB.state.log.splice(0, SB.state.log.length - 200);
  };
  SB.log = (type, island, text) => { log(type, island, text); SB.save(); };

  SB.BADGES = {
    'first-step': { name: '登島第一步', icon: '👣', desc: '完成入島問卷' },
    'reader': { name: '求知柴', icon: '📖', desc: '讀完 3 座島的圖解' },
    'gamer': { name: '遊戲高手', icon: '🎮', desc: '任一遊戲拿到 3 星' },
    'quiz-ace': { name: '測驗滿分', icon: '💯', desc: '任一測驗全部答對' },
    'ecaibao': { name: 'e財寶 上手', icon: '📱', desc: '完成 3 個 e財寶 模擬任務' },
    'fraud-buster': { name: '識詐達人', icon: '🛡️', desc: '支付港口環境達到 Lv3' },
    'builder': { name: '建島師', icon: '🏗️', desc: '第一座島環境達到 Lv3' },
    'explorer': { name: '群島探險家', icon: '🧭', desc: '8 座島都登陸過' },
    'master': { name: '金融素養大師', icon: '👑', desc: '8 座島全部達到 Lv3' },
  };
  SB.giveBadge = function (id) {
    if (!SB.BADGES[id] || SB.state.badges.includes(id)) return false;
    SB.state.badges.push(id); log('badge', null, SB.BADGES[id].name); SB.save();
    setTimeout(() => SB.toast(`獲得徽章「${SB.BADGES[id].name}」`, SB.BADGES[id].icon), 900);
    SB.emit('badge', { id });
    return true;
  };

  const MS_TEXT = {
    read: '讀完圖解', game: '通關遊戲', quiz: '測驗過關', task: '完成 e財寶 任務',
    apply: '情境應用', uni: '學堂學分', setting: '完成設定', calc: '完成試算', alert: '開啟通知'
  };
  SB.envLevel = function (id) {
    const s = SB.island(id);
    const know = (s.read ? 1 : 0) + (s.quiz >= 70 ? 1 : 0) + (s.apply ? 1 : 0) + (s.uni ? 1 : 0);
    const act = (s.game > 0 ? 1 : 0) + (s.task ? 1 : 0) + (s.setting ? 1 : 0) + (s.calc ? 1 : 0) + (s.alert ? 1 : 0);
    // Lv1、Lv2 知識和行動各需一項；Lv3 只需再多一項知識（應用層）
    if (know >= 3 && act >= 2) return 3;
    return Math.min(know, act, 2);
  };
  SB.holdLevel = (id) => (SB.state.holdings && SB.state.holdings[id]) || 0;
  SB.isHeld = (id) => SB.holdLevel(id) > 0;
  SB.setHolding = function (id, lv) {
    SB.state.holdings = SB.state.holdings || {};
    SB.state.holdings[id] = Math.max(0, Math.min(3, lv | 0));
    SB.save();
    SB.emit('holding', { island: id });
  };
  SB.islandLevel = (id) => SB.envLevel(id);

  /** key: read | game(stars) | quiz(percent) | task | apply | uni | setting | calc | alert */
  SB.markMilestone = function (id, key, value) {
    const s = SB.island(id), before = SB.envLevel(id);
    if (key === 'read') s.read = true;
    else if (key === 'task') s.task = true;
    else if (key === 'game') s.game = Math.max(s.game || 0, value | 0);
    else if (key === 'quiz') s.quiz = Math.max(s.quiz || 0, value | 0);
    else if (['apply', 'uni', 'setting', 'calc', 'alert'].includes(key)) {
      s[key] = value === undefined ? true : !!value;
    }
    let trackVal = null;
    if (key === 'game' || key === 'quiz') trackVal = value | 0;
    else if (key === 'setting' || key === 'alert') trackVal = (value === undefined || value) ? 1 : 0;
    SB.track(key, id, trackVal);

    const after = SB.envLevel(id), d = SB.islandData(id);
    const nm = d ? d.name : id;
    if (after > before) {
      log(key, id, `${nm}・${MS_TEXT[key] || key}`);
      SB.save();
      if (after === 3) { SB.giveBadge('builder'); if (id === 'payment') SB.giveBadge('fraud-buster'); }
    } else SB.save();
    // badges by totals
    const all = ISLAND_IDS.map((i) => SB.island(i));
    if (all.filter((x) => x.read).length >= 3) SB.giveBadge('reader');
    if (all.filter((x) => x.task).length >= 3) SB.giveBadge('ecaibao');
    if (ISLAND_IDS.every((i) => SB.envLevel(i) === 3)) SB.giveBadge('master');
    SB.emit('progress', { island: id, key, level: after, leveledUp: after > before });
  };
  SB.visit = function (id, opts = {}) {
    SB.state.session = { source: opts.source || 'organic', ref: opts.ref || null };
    SB.track('visit', id);
    const s = SB.island(id); s.visits++; SB.state.current = id; SB.save();
    if (ISLAND_IDS.every((i) => SB.island(i).visits > 0)) SB.giveBadge('explorer');
  };
  SB.addSkill = function (dim, delta) {
    if (!(dim in SB.state.skill)) return;
    SB.state.skill[dim] = Math.max(0, Math.min(100, SB.state.skill[dim] + delta)); SB.save();
  };
  SB.recordConcept = function (c, ok, island) {
    if (!c) return;
    const r = (SB.state.concepts[c] = SB.state.concepts[c] || { r: 0, w: 0 });
    ok ? r.r++ : r.w++; SB.save();
    if (island) {
      SB.track('quiz_item', island, ok ? 1 : 0, { concept: c });
    }
  };
  SB.completeCourse = function (courseId, islandId) {
    SB.state.uniCourses = SB.state.uniCourses || {};
    SB.state.uniCourses[courseId] = true;
    SB.track('uni', islandId, null, { meta: { course: courseId } });
    SB.markMilestone(islandId, 'uni');
  };
  /* ---------------- RPG 冒險進度（唯一寫入 SB.state.quest 的地方） ---------------- */
  SB.setQuestScenario = function (id, source) {
    const QD = SB.QUEST || {};
    if (id && !(QD.SCENARIOS && QD.SCENARIOS[id])) return false;
    const q = SB.state.quest;
    if (q.scenario === (id || null)) return true;
    q.scenario = id || null;
    q.source = source || null;
    q.since = Date.now();
    SB.save();
    SB.emit('quest', { type: 'scenario', scenario: q.scenario });
    return true;
  };
  /** step: story | knowledge | task | sim | quiz(分數 0~100)。全部完成時發獎勵並標記島嶼「情境應用」 */
  SB.markQuestStep = function (scenarioId, islandId, step, value) {
    const QD = SB.QUEST;
    const mod = QD && QD.module && QD.module(scenarioId, islandId);
    if (!mod || !QD.STEPS.includes(step)) return null;
    const key = scenarioId + ':' + islandId;
    const m = SB.state.quest.modules[key] = SB.state.quest.modules[key] || {};
    const wasDone = !!m.done;
    if (step === 'quiz') m.quiz = Math.max(m.quiz || 0, value | 0);
    else m[step] = true;
    m.t = Date.now();
    const complete = QD.STEPS.every((s) => (s === 'quiz' ? (m.quiz || 0) >= QD.QUIZ_PASS : !!m[s]));
    const justDone = complete && !wasDone;
    if (justDone) m.done = true;
    SB.save();
    if (justDone) {
      const d = SB.islandData(islandId);
      log('quest', islandId, `${d ? d.name : islandId}・${mod.title || '情境任務'}`);
      SB.save();
      SB.markMilestone(islandId, 'apply');
    }
    SB.emit('quest', { type: 'step', scenario: scenarioId, island: islandId, step, done: !!m.done, justDone });
    return m;
  };

  /* ---------------- 記帳（唯一寫入 SB.state.ledger 的地方；查詢用 js/ledger/ledger.js 的 SB.ledger） ---------------- */
  const LEDGER_MAX = 5000;
  const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d || ''));
  const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function ensureLedger() {
    if (!SB.state.ledger || typeof SB.state.ledger !== 'object') SB.state.ledger = defaultLedger();
    return SB.state.ledger;
  }
  /** e: { type:'expense'|'income', amount, cat, pay, date:'YYYY-MM-DD', note }。opts.silent：示範資料批次寫入，略過儲存與通知 */
  SB.addLedgerEntry = function (e, opts) {
    opts = opts || {};
    const amount = Math.round(Number(e && e.amount));
    if (!(amount > 0) || amount > 100000000) return null;
    const L = ensureLedger();
    const entry = {
      id: e.id || ('l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
      type: e.type === 'income' ? 'income' : 'expense',
      amount,
      cat: String(e.cat || (e.type === 'income' ? 'other_in' : 'other')),
      pay: ['cash', 'card', 'other'].includes(e.pay) ? e.pay : 'cash',
      date: isDate(e.date) ? e.date : todayStr(),
      note: String(e.note || '').slice(0, 60),
      t: e.t || Date.now(),
    };
    const first = L.entries.length === 0;
    L.entries.push(entry);
    if (L.entries.length > LEDGER_MAX) L.entries.splice(0, L.entries.length - LEDGER_MAX);
    if (!opts.silent) {
      if (first) log('ledger', 'savings', '記下第一筆帳');
      SB.save();
      SB.emit('ledger', { type: 'add', entry });
    }
    return entry;
  };
  /** 批次寫入（示範帳號用），只存一次、發一次事件 */
  SB.replaceLedger = function (entries, budgets) {
    const L = ensureLedger();
    L.entries = [];
    L.budgets = Object.assign({}, budgets || {});
    (entries || []).forEach((e) => SB.addLedgerEntry(e, { silent: true }));
    SB.save();
    SB.emit('ledger', { type: 'replace' });
  };
  SB.removeLedgerEntry = function (id) {
    const L = ensureLedger();
    const i = L.entries.findIndex((e) => e.id === id);
    if (i < 0) return false;
    const [entry] = L.entries.splice(i, 1);
    SB.save();
    SB.emit('ledger', { type: 'remove', entry });
    return true;
  };
  SB.setLedgerBudget = function (cat, amount) {
    const L = ensureLedger();
    const n = Math.round(Number(amount));
    if (n > 0) L.budgets[cat] = n; else delete L.budgets[cat];
    SB.save();
    SB.emit('ledger', { type: 'budget', cat, amount: n > 0 ? n : 0 });
  };

  SB.setConsent = function ({ data, marketing } = {}) {
    SB.state.consent = {
      data: !!data,
      marketing: !!marketing
    };
    SB.save();
    SB.track('consent_change', null, null, { meta: { data: SB.state.consent.data, marketing: SB.state.consent.marketing } });
  };
  SB.exportEvents = function () {
    return {
      schema: 1,
      uid: SB.state.uid,
      exported_at: Date.now(),
      events: (SB.state.events || []).slice()
    };
  };
  SB.conceptAccuracy = (c) => { const r = SB.state.concepts[c]; return r && r.r + r.w ? r.r / (r.r + r.w) : null; };
  /** 1..3 based on profile level + island performance */
  SB.difficulty = function (id) {
    const base = SB.state.profile.level || 1, s = SB.island(id);
    let d = base;
    if (s.quiz >= 90 || s.game >= 3) d++;
    const dim = (SB.islandData(id) || {}).dim;
    if (dim && SB.state.skill[dim] >= 60) d++;
    if (s.quiz && s.quiz < 50) d--;
    return Math.max(1, Math.min(3, d));
  };

  /* ---------------- screens ---------------- */
  let stage; // #stage = phone screen
  SB.stage = () => stage || (stage = document.getElementById('stage'));

  SB.toast = function (text, icon = '✨') {
    let box = SB.$('#sb-toasts');
    if (!box) { box = SB.h('div', { id: 'sb-toasts', 'aria-live': 'polite' }); SB.stage().append(box); }
    const t = SB.h('div', { class: 'sb-toast' }, SB.h('span', { class: 'ic' }, icon), SB.h('span', null, text));
    box.append(t);
    setTimeout(() => t.classList.add('out'), 2300);
    setTimeout(() => t.remove(), 2700);
  };

  let notifDismiss = null;
  SB.notify = function (opts = {}) {
    if (notifDismiss) notifDismiss(true);
    const {
      title = '',
      body = '',
      app = '彰銀 e財寶',
      icon = 'shiba-head',
      onTap,
      onClose,
      duration = 7000
    } = opts;
    const stageEl = SB.stage();
    if (!stageEl) return () => {};
    let wrap = SB.$('#sb-notif-wrap');
    if (!wrap) {
      wrap = SB.h('div', { id: 'sb-notif-wrap', role: 'status', 'aria-live': 'polite' });
      stageEl.append(wrap);
    }

    let timer = null;
    let closed = false;
    let swiped = false;
    let startY = 0;
    let dragging = false;

    const closeBtn = SB.h('button', {
      type: 'button',
      class: 'sb-notif-x',
      'aria-label': '關閉通知',
      onclick: (e) => { e.stopPropagation(); dismiss(); },
      onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); e.preventDefault(); dismiss(); } }
    }, '×');

    const card = SB.h('div', {
      class: 'sb-notif',
      role: 'button',
      tabindex: '0',
      'aria-label': `${app}：${title} ${body}`.trim()
    },
      SB.h('div', { class: 'sb-notif-head' },
        SB.h('span', { class: 'sb-notif-ic' }, SB.img(icon, '柴寶')),
        SB.h('span', { class: 'sb-notif-app' }, app),
        SB.h('span', { class: 'sb-notif-time' }, '現在'),
        closeBtn),
      title ? SB.h('div', { class: 'sb-notif-title' }, title) : null,
      body ? SB.h('div', { class: 'sb-notif-body' }, body) : null);

    function dismiss(instant) {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      if (notifDismiss === dismiss) notifDismiss = null;
      if (typeof onClose === 'function') onClose();
      if (instant) {
        card.remove();
        return;
      }
      card.style.transform = '';
      card.classList.remove('on');
      card.classList.add('out');
      setTimeout(() => card.remove(), 300);
    }

    function triggerTap() {
      if (closed) return;
      dismiss();
      if (typeof onTap === 'function') onTap();
    }

    card.addEventListener('click', (e) => {
      if (swiped) { swiped = false; return; }
      if (e.target === closeBtn || closeBtn.contains(e.target)) return;
      triggerTap();
    });
    card.addEventListener('keydown', (e) => {
      if (e.target === closeBtn) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerTap();
      }
    });
    card.addEventListener('pointerdown', (e) => {
      if (e.target === closeBtn || closeBtn.contains(e.target)) return;
      startY = e.clientY;
      dragging = true;
      swiped = false;
    });
    card.addEventListener('pointermove', (e) => {
      if (!dragging || closed) return;
      const dy = e.clientY - startY;
      if (dy < -30) {
        dragging = false;
        swiped = true;
        dismiss();
      } else if (dy < 0) {
        card.style.transform = `translateY(${dy}px)`;
      }
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      if (!closed) card.style.transform = '';
    };
    card.addEventListener('pointerup', endDrag);
    card.addEventListener('pointercancel', endDrag);

    wrap.append(card);
    requestAnimationFrame(() => card.classList.add('on'));
    if (duration > 0) timer = setTimeout(() => dismiss(), duration);
    notifDismiss = dismiss;
    return dismiss;
  };

  let sayT;
  SB.say = function (text, mood = 'wave', ms = 3800) {
    let b = SB.$('#sb-say');
    if (!b) {
      b = SB.h('div', { id: 'sb-say', role: 'status', onclick: () => b.classList.remove('on') },
        SB.h('div', { class: 'face' }), SB.h('div', { class: 'bubble' }));
      SB.stage().append(b);
    }
    const face = SB.$('.face', b); face.innerHTML = '';
    face.append(SB.img(mood === 'cheer' ? 'shiba-cheer' : mood === 'think' ? 'shiba-think' : mood === 'oops' ? 'shiba-oops' : 'shiba-head', '柴寶'));
    SB.$('.bubble', b).textContent = text;
    b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
    clearTimeout(sayT); if (ms) sayT = setTimeout(() => b.classList.remove('on'), ms);
  };

  let sheet = null;
  SB.openSheet = function (content, opts = {}) {
    SB.closeSheet(true);
    const back = SB.h('div', { class: 'sb-sheet-back', onclick: () => SB.closeSheet() });
    const body = SB.h('div', { class: 'sb-sheet-body' }, content);
    const el = SB.h('section', { class: 'sb-sheet', role: 'dialog', 'aria-modal': 'true' },
      SB.h('button', { class: 'sb-sheet-grab', 'aria-label': '關閉', onclick: () => SB.closeSheet() }, SB.h('i')),
      body);
    SB.stage().append(back, el);
    requestAnimationFrame(() => { back.classList.add('on'); el.classList.add('on'); });
    sheet = { el, back, opts, body };
    return () => SB.closeSheet();
  };
  SB.closeSheet = function (instant) {
    if (!sheet) return;
    const s = sheet; sheet = null;
    s.el.classList.remove('on'); s.back.classList.remove('on');
    setTimeout(() => { s.el.remove(); s.back.remove(); }, instant ? 0 : 320);
    s.opts.onClose && s.opts.onClose();
  };
  SB.sheetBody = () => sheet && sheet.body;

  const overlays = [];
  SB.openOverlay = function ({ title = '', content, onClose, theme = '' } = {}) {
    const root = SB.h('div', { class: 'sb-ov-body' });
    const close = () => SB.closeOverlay(ov);
    const el = SB.h('section', { class: 'sb-ov ' + theme, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
      SB.h('header', { class: 'sb-ov-head' },
        SB.h('button', { class: 'sb-ov-x', 'aria-label': '返回', onclick: close }, '‹'),
        SB.h('h2', null, title)),
      root);
    if (content) root.append(content);
    SB.stage().append(el);
    requestAnimationFrame(() => el.classList.add('on'));
    const ov = { el, root, onClose, close, setTitle: (t) => (SB.$('h2', el).textContent = t) };
    overlays.push(ov);
    return ov;
  };
  SB.closeOverlay = function (ov) {
    ov = ov || overlays[overlays.length - 1];
    if (!ov) return;
    const i = overlays.indexOf(ov); if (i < 0) return;
    overlays.splice(i, 1);
    ov.el.classList.remove('on');
    setTimeout(() => ov.el.remove(), 300);
    ov.onClose && ov.onClose();
  };

  /* Global Escape key accessibility handler for dialogs */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const modalBack = SB.$('.sb-modal-back.on');
    if (modalBack) { modalBack.remove(); return; }
    if (overlays.length) { SB.closeOverlay(); return; }
    if (sheet) { SB.closeSheet(); }
  });

  SB.modal = function ({ title = '', html, content, buttons = [{ label: '好', cls: '' }] } = {}) {
    const back = SB.h('div', { class: 'sb-modal-back' });
    const close = () => { back.classList.remove('on'); setTimeout(() => back.remove(), 250); };
    const box = SB.h('div', { class: 'sb-modal sb-card', role: 'alertdialog' },
      title ? SB.h('h3', { class: 'sb-h' }, title) : null,
      html ? SB.h('div', { class: 'sb-modal-txt', html }) : null,
      content || null,
      SB.h('div', { class: 'sb-modal-btns' }, buttons.map((b) =>
        SB.h('button', { class: 'sb-btn ' + (b.cls || ''), onclick: () => { close(); b.onClick && b.onClick(); } }, b.label))));
    back.append(box); SB.stage().append(back);
    requestAnimationFrame(() => back.classList.add('on'));
    return close;
  };

  SB.confetti = function () {
    if (SB.REDUCED) return;
    const c = SB.h('div', { class: 'sb-confetti' });
    const cols = ['#f05a3c', '#ffc23d', '#5cc58a', '#4fb6e3', '#e8954a'];
    for (let i = 0; i < 46; i++) {
      c.append(SB.h('i', { style: {
        left: Math.random() * 100 + '%', background: cols[i % cols.length],
        animationDelay: Math.random() * 0.5 + 's', animationDuration: 1.6 + Math.random() * 1.2 + 's',
        transform: `rotate(${Math.random() * 360}deg)`,
      } }));
    }
    SB.stage().append(c); setTimeout(() => c.remove(), 3400);
  };

  /* ---------------- games ---------------- */
  SB.games = {};
  SB.registerGame = function (def) {
    if (!def || !def.id || typeof def.mount !== 'function') return console.error('bad game def', def);
    SB.games[def.id] = def;
  };
  SB.startGame = function (id) {
    const g = SB.games[id];
    if (!g) return SB.toast('這個遊戲還在建造中 🚧', '🚧');
    const islandId = g.island || id;
    let inst = null, done = false;
    const ov = SB.openOverlay({ title: g.title, theme: 'game', onClose: () => { try { inst && inst.destroy && inst.destroy(); } catch (e) { console.error(e); } } });
    const ctx = {
      difficulty: SB.difficulty(islandId),
      profile: SB.state.profile,
      say: (t, m) => SB.say(t, m),
      exit: () => SB.closeOverlay(ov),
      finish: (res = {}) => {
        if (done) return; done = true;
        try { inst && inst.destroy && inst.destroy(); } catch (e) { console.error(e); }
        inst = null;
        showResult(ov, g, islandId, res);
      },
    };
    try { inst = g.mount(ov.root, ctx); } catch (e) { console.error(e); ov.root.append(SB.h('p', { class: 'sb-muted', style: 'padding:24px' }, '遊戲載入失敗：' + e.message)); }
  };
  function showResult(ov, g, islandId, res) {
    const stars = Math.max(0, Math.min(3, res.stars | 0));
    const d = SB.islandData(islandId);
    Object.entries(res.concepts || {}).forEach(([c, ok]) => SB.recordConcept(c, !!ok, islandId));
    if (d) SB.addSkill(d.dim, stars * 6 + 2);
    log('game', islandId, `${g.title}・${stars} 星`);
    SB.markMilestone(islandId, 'game', stars);
    if (stars === 3) SB.giveBadge('gamer');
    ov.root.innerHTML = '';
    ov.root.append(SB.h('div', { class: 'sb-result' },
      SB.img(stars >= 2 ? 'shiba-cheer' : stars === 1 ? 'shiba-wave' : 'shiba-oops', '柴寶', 'sb-result-pup'),
      SB.h('div', { class: 'sb-stars', 'aria-label': `${stars} 顆星` }, [1, 2, 3].map((i) => SB.h('span', { class: i <= stars ? 'on' : '' }, '★'))),
      SB.h('h3', { class: 'sb-h' }, stars === 3 ? '太厲害了！' : stars === 2 ? '做得很好！' : stars === 1 ? '過關囉！' : '再試一次吧！'),
      res.score != null ? SB.h('p', { class: 'sb-result-score' }, '得分 ', SB.h('b', null, SB.fmt(res.score))) : null,
      res.summary ? SB.h('div', { class: 'sb-card sb-result-learn' }, SB.h('b', null, '🐾 柴寶筆記'), SB.h('p', null, res.summary)) : null,
      SB.h('div', { class: 'sb-result-btns' },
        SB.h('button', { class: 'sb-btn alt', onclick: () => { SB.closeOverlay(ov); setTimeout(() => SB.startGame(g.id), 320); } }, '再玩一次'),
        SB.h('button', { class: 'sb-btn', onclick: () => SB.closeOverlay(ov) }, '回到島上'))));
    if (stars >= 2) SB.confetti();
    ov.setTitle(g.title + '・結算');
  }
})();
