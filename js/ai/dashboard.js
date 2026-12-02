/* 彰銀 薪轉留存營運台 Controller（S6 銀行端後台）
 * 頁面：經營總覽／發薪日預警名單／代發企業／補給站成效／跑者洞察／模型與治理
 * 資料：assets/ml/*.json（皆為合成資料）；案件狀態與稽核紀錄只存在本機 localStorage。
 */
(function () {
  'use strict';

  var LS_CASES = 'sb_bank_ops_cases_v1';
  var LS_AUDIT = 'sb_bank_ops_audit_v1';
  var LS_ROLE = 'sb_bank_ops_role_v1';
  var BATCH_DATE = new Date(2026, 11, 1, 6, 0);
  var PAGE_SIZE = 20;
  var TOTAL_STATIONS = 24;

  var ROLES = {
    mgr: { label: '數位金融處｜王經理', canApprove: true },
    rm: { label: '員林分行｜陳理專', assignee: '陳理專', canApprove: false }
  };
  // 代發企業 → 承辦理專（虛構）
  var CO_RM = { c01: '張理專', c02: '李理專', c03: '李理專', c04: '黃理專', c05: '陳理專', c06: '黃理專', c07: '李理專', c08: '張理專', c09: '陳理專', c10: '陳理專' };
  var RM_BRANCH = { '陳理專': '員林分行', '張理專': '彰化分行', '李理專': '台中分行', '黃理專': '鹿港分行' };

  var GAMES = {
    savings: '發薪日保衛戰', payment: '詐騙快滑', credit: '帳單打地鼠', invest: '定期定額澆水',
    loan: '還款橋梁疊疊樂', insure: '人生風浪守燈塔', fx: '日圓匯率衝浪', trust: '守護阿嬤的安養金'
  };
  var ROUTES = {
    wealth: ['savings', 'credit', 'invest', 'loan'],
    travel: ['savings', 'insure', 'fx', 'credit'],
    house: ['savings', 'loan', 'insure', 'trust'],
    car: ['savings', 'loan', 'insure', 'payment']
  };
  var GOAL_LABEL = { wealth: '第一桶金', travel: '出國旅遊', house: '買房頭期款', car: '買車' };
  var BASE_ID_TO_SCENARIO = {
    'student-first-pot': 'wealth', 'travel-japan': 'travel',
    'office-car-downpayment': 'car', 'engineer-home-downpayment': 'house'
  };
  var RUNNER_TYPE = {
    stable: { name: '穩定型', strategy: '到站送肯定、不打擾；每半年邀請一次調高配速。' },
    sprint_stall: { name: '衝刺後停滯', strategy: '第 2–3 站開始掉速就介入：先調低配速約 20%，發薪前一天提醒。' },
    catch_up: { name: '落後追趕', strategy: '維持配速，用補給站與階段里程碑鼓勵慢慢追上。' }
  };
  var TIER = {
    high: { label: '高', cls: 'red' },
    mid: { label: '中', cls: 'amber' },
    low: { label: '低', cls: 'green' }
  };
  var STATUS = {
    todo: { label: '待處理', cls: '' },
    review: { label: '待主管覆核', cls: 'amber' },
    sched: { label: '已排程', cls: 'blue' },
    done: { label: '已完成', cls: 'green' },
    declined: { label: '客戶婉拒', cls: 'gray' },
    na: { label: '未同意陪跑', cls: 'gray' }
  };
  // 首次參加「跑者檔案」問卷（前台 js/data.js runnerSurvey 的後台對照）
  var SV = {
    job: { office: '上班族', student: '學生', public: '軍公教', freelance: '自營・接案', other: '其他' },
    goal: { emergency: '緊急預備金', travel: '出國旅行', wealth: '第一桶金', big: '大筆支出', habit: '先養成習慣' },
    habit: { payfirst: '發薪就先存', leftover: '月底剩多少存多少', struggle: '想存但常存不下', none: '還沒開始存' },
    barrier: { impulse: '忍不住買東西', monthend: '月底就沒錢了', shock: '突然要花錢', persist: '很難持續', nogoal: '沒有明確目標' },
    conf: { low: '不太有把握', mid: '一半一半', high: '很有把握' },
    coach: { payday: '發薪日提醒', behind: '落後時再提醒', weekly: '每週一次小結', none: '不要提醒' }
  };
  var INIT_TYPE = { steady: '穩健儲蓄型', goal: '目標導向型', challenger: '高動機挑戰型', explorer: '理財探索型' };
  var BARRIER_GAME = { impulse: 'savings', monthend: 'credit', shock: 'insure', persist: 'invest', nogoal: 'savings' };
  var SURVEY_USE = [
    ['工作', 'Job_Type', '對應薪轉來源、發薪日提醒時間'],
    ['想存的目標', 'Goal_Type', '推薦馬拉松路線'],
    ['現在怎麼存錢', 'Saving_Habit', '初始跑者分群'],
    ['想先存幾成', 'Declared_Save_Ratio', '建議起跑配速；與實際比較算出「預期落差」'],
    ['存錢最大的敵人', 'Saving_Barrier', '推薦補給站小遊戲'],
    ['跑完的把握', 'Self_Efficacy', '初始分群、放棄風險預測（實驗中）'],
    ['希望怎麼陪', 'Coach_Pref', '推播時機；不等於行銷同意']
  ];
  function pick(r, arr) { var x = r(), acc = 0; for (var i = 0; i < arr.length; i++) { acc += arr[i][1]; if (x <= acc) return arr[i][0]; } return arr[arr.length - 1][0]; }
  /** 依跑者行為類型合成一份問卷作答（示範用；與前台 derive 規則一致） */
  function synthSurvey(p, r) {
    if (r() < 0.22) return null; // 約 22% 略過問卷
    var cl = p.cluster;
    var a = {
      job: pick(r, [['office', 0.58], ['student', 0.14], ['public', 0.12], ['freelance', 0.11], ['other', 0.05]]),
      goal: pick(r, cl === 'catch_up' ? [['habit', 0.35], ['emergency', 0.3], ['wealth', 0.2], ['travel', 0.15]]
        : [['emergency', 0.3], ['travel', 0.27], ['wealth', 0.22], ['big', 0.15], ['habit', 0.06]]),
      habit: pick(r, cl === 'stable' ? [['payfirst', 0.7], ['leftover', 0.25], ['struggle', 0.05]]
        : cl === 'sprint_stall' ? [['leftover', 0.45], ['struggle', 0.35], ['payfirst', 0.2]]
          : [['struggle', 0.45], ['none', 0.35], ['leftover', 0.2]]),
      pace: pick(r, cl === 'sprint_stall' ? [['20', 0.55], ['30', 0.3], ['10', 0.15]]
        : cl === 'stable' ? [['10', 0.55], ['20', 0.3], ['5', 0.15]] : [['5', 0.35], ['10', 0.4], ['20', 0.25]]),
      barrier: pick(r, [['impulse', 0.34], ['monthend', 0.26], ['shock', 0.18], ['persist', 0.14], ['nogoal', 0.08]]),
      conf: pick(r, cl === 'catch_up' ? [['low', 0.55], ['mid', 0.35], ['high', 0.1]] : cl === 'stable' ? [['high', 0.55], ['mid', 0.4], ['low', 0.05]] : [['high', 0.45], ['mid', 0.4], ['low', 0.15]]),
      coach: pick(r, [['payday', 0.48], ['behind', 0.24], ['weekly', 0.16], ['none', 0.12]])
    };
    var pace = Number(a.pace), lowConf = a.conf === 'low', shaky = a.habit === 'struggle' || a.habit === 'none';
    var t;
    if (a.habit === 'payfirst' && !lowConf) t = 'steady';
    else if (pace >= 20 && (shaky || a.habit === 'leftover' || lowConf)) t = 'challenger';
    else if (lowConf || a.goal === 'habit' || a.barrier === 'nogoal' || a.habit === 'none') t = 'explorer';
    else t = 'goal';
    a.type = t;
    return a;
  }
  var SURNAMES = '陳林黃張李王吳劉蔡楊許鄭謝郭洪曾邱廖賴周徐蘇葉莊呂江何蕭羅高'.split('');
  var ID_LETTERS = 'ABDEFHJKLMNNPQ'.split('');
  var WEEK = '日一二三四五六';

  var S = {
    ops: null, survey: null, metrics: null, clusters: null, model: null, profiles: [],
    cases: [], audit: [], role: 'mgr', page: 'overview',
    wl: { pay: 'all', tier: 'all', co: 'all', status: 'all', page: 1, selected: {} },
    coSel: 'c01', local: null, drawerUid: null
  };

  /* ================= helpers ================= */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }
  function int(v) { return Math.round(Number(v)).toLocaleString('zh-TW'); }
  function pct(v, d) { return (Number(v) * 100).toFixed(d == null ? 1 : d) + '%'; }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function md(d) { return (d.getMonth() + 1) + '/' + pad2(d.getDate()); }
  function mdw(d) { return md(d) + '（' + WEEK[d.getDay()] + '）'; }
  function ymd(d) { return d.getFullYear() + '/' + pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()); }
  function stamp(iso) {
    var d = new Date(iso);
    return ymd(d) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function daysBetween(a, b) {
    var ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    var ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((ub - ua) / 86400000);
  }
  function yi(v) { return (v / 1e8).toFixed(2); }
  function wan(v) { return int(v / 1e4); }
  function delta(cur, prev, mode) {
    // mode: 'pp' 百分點, 'pct' 成長率, 'n' 人數
    var diff = cur - prev;
    var up = diff >= 0;
    var txt;
    if (mode === 'pp') txt = Math.abs(diff * 100).toFixed(1) + ' 百分點';
    else if (mode === 'n') txt = int(Math.abs(diff));
    else txt = Math.abs((cur / prev - 1) * 100).toFixed(1) + '%';
    if (Math.abs(diff) < 1e-9) return '<span>較上月持平</span>';
    return '較上月 <span class="' + (up ? 'up' : 'down') + '">' + (up ? '▲' : '▼') + ' ' + txt + '</span>';
  }
  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function paydayDate(day, year, month) {
    var d = new Date(year, month, day);
    if (d.getDay() === 6) d.setDate(d.getDate() - 1);
    if (d.getDay() === 0) d.setDate(d.getDate() - 2);
    return d;
  }
  function nextPayday(day) {
    var d = paydayDate(day, BATCH_DATE.getFullYear(), BATCH_DATE.getMonth());
    if (daysBetween(BATCH_DATE, d) < 0) d = paydayDate(day, BATCH_DATE.getFullYear(), BATCH_DATE.getMonth() + 1);
    return d;
  }
  function readLS(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function writeLS(key, v) {
    try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* 私密模式等情況忽略 */ }
  }
  function role() { return ROLES[S.role] || ROLES.mgr; }
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.hidden = true; }, 2600);
  }
  function tag(text, cls) { return '<span class="tag ' + (cls || '') + '">' + esc(text) + '</span>'; }
  function riskTag(tier, score) {
    var t = TIER[tier] || TIER.low;
    return '<span class="risk">' + '<span class="tag ' + t.cls + '"><span class="dot"></span>' + t.label + '</span>' +
      (score == null ? '' : '<span class="sc">' + Math.round(score * 100) + '</span>') + '</span>';
  }
  function statusTag(c) { var s = STATUS[c.status] || STATUS.todo; return tag(s.label, s.cls); }

  /* ================= 風險原因：模型特徵 → 行員看得懂的話 ================= */
  function reasonText(feature, f, contribution) {
    var v = f ? f[feature] : null;
    var n = Math.round(Number(v || 0));
    var protective = contribution < 0;
    switch (feature) {
      case 'log_days_m2':
        if (protective) return '上月有 ' + n + ' 天使用 App';
        return n === 0 ? '上月完全沒打開 App' : '上月只有 ' + n + ' 天打開 App';
      case 'log_days_m1':
        return protective ? '首月使用 App ' + n + ' 天' : '首月衝太快（' + n + ' 天都在記帳）';
      case 'days_since_last_log':
        return protective ? '近期仍持續使用 App' : n + ' 天沒打開 App';
      case 'save_ratio_m2':
        if (protective) return '上站存到配速的 ' + Math.round(Number(v) * 100) + '%';
        return Number(v) <= 0 ? '上月沒分帳' : '上站只存到配速的 ' + Math.round(Number(v) * 100) + '%';
      case 'save_ratio_m1':
        return '首站存到配速的 ' + Math.round(Number(v) * 100) + '%';
      case 'save_slope':
        return protective ? '分帳金額持平或上升' : '分帳金額比前一站明顯下滑';
      case 'main_modules_done':
        if (protective) return '補給站已完成 ' + n + '/4';
        return n === 0 ? '還沒去過補給站' : '補給站只完成 ' + n + '/4';
      case 'quiz_avg':
        return n === 0 ? '尚未做補給站測驗' : '補給站測驗平均 ' + n + ' 分';
      case 'target_months':
        return '目標期長 ' + n + ' 個月';
      case 'consent_service':
        return protective ? '已開啟陪跑提醒' : '未開啟陪跑提醒';
      case 'has_budget':
        return protective ? '已設定消費預算' : '尚未設定消費預算';
      default:
        if (feature.indexOf('scenario_') === 0) return '目標類型：' + (GOAL_LABEL[feature.slice(9)] || '其他');
        return (window.AIExplain && window.AIExplain.getFeatureLabel(feature)) || feature;
    }
  }

  function supplyFor(scenario, modulesDone) {
    var route = ROUTES[scenario] || ROUTES.wealth;
    return GAMES[route[Math.min(Math.max(modulesDone, 0), 3)]];
  }
  function lowerPace(p) {
    var np = Math.round(p * 0.8 / 500) * 500;
    if (np >= p) np = p - 500;
    return Math.max(1000, np);
  }
  function actionsFor(c) {
    var a = [];
    if (c.tier === 'high') a.push({ k: 'pace', text: '調低配速至 ' + int(c.newPace) + ' 元/站' });
    if (c.tier !== 'low') a.push({ k: 'push', text: '發薪日前一天推播提醒' });
    if (c.tier === 'low') a.push({ k: 'praise', text: '到站後送完成肯定，不另打擾' });
    a.push({ k: 'supply', text: '補給站推薦：' + c.supply });
    return a;
  }
  function pushCopy(c) {
    var day = md(c.nextPay);
    if (c.tier === 'high') {
      return '【柴寶陪跑】' + day + ' 發薪日，這站先跑 ' + int(c.newPace) + ' 元就好。入帳後一鍵分帳，跑完這站再說。';
    }
    if (c.tier === 'mid') {
      return '【柴寶陪跑】' + day + ' 發薪日快到了，入帳後記得一鍵分帳 ' + int(c.pace) + ' 元，你已經跑到第 ' + c.stations + ' 站了。';
    }
    return '【柴寶陪跑】' + day + ' 發薪日，照原本的配速跑就很好，跑完送你一個補給站。';
  }

  /* ================= 名單產生（決定性） ================= */
  function buildCases() {
    var cos = S.ops.companies;
    var totalW = cos.reduce(function (s, c) { return s + c.payroll_accounts; }, 0);
    var clusterMonthly = {};
    (S.clusters.clusters || []).forEach(function (c) { clusterMonthly[c.key] = c.monthly.save_ratio; });
    var overrides = readLS(LS_CASES, {});

    S.cases = S.profiles.map(function (p) {
      var r = rng(hash(p.uid));
      var name = SURNAMES[Math.floor(r() * SURNAMES.length)] + '○○';
      var idm = ID_LETTERS[Math.floor(r() * ID_LETTERS.length)] + (r() < 0.5 ? '1' : '2') + Math.floor(r() * 10) +
        '****' + String(Math.floor(r() * 1000)).padStart(3, '0');
      var pick = r() * totalW, co = cos[0];
      for (var i = 0, acc = 0; i < cos.length; i++) { acc += cos[i].payroll_accounts; if (pick <= acc) { co = cos[i]; break; } }
      var salary = Math.round(co.avg_salary * (0.82 + r() * 0.4) / 100) * 100;
      var share = p.cluster === 'sprint_stall' ? 0.2 + r() * 0.12 : p.cluster === 'catch_up' ? 0.08 + r() * 0.06 : 0.1 + r() * 0.06;
      var pace = Math.max(1000, Math.round(salary * share / 500) * 500);
      var joined = p.cluster === 'stable' ? 7 + Math.floor(r() * 7) : p.cluster === 'sprint_stall' ? 4 + Math.floor(r() * 5) : 5 + Math.floor(r() * 6);
      var curve = clusterMonthly[p.cluster] || clusterMonthly.stable;
      var hist = [];
      for (var k = 0; k < joined; k++) {
        var ratio = curve[Math.min(k, curve.length - 1)] * (0.85 + r() * 0.3);
        if (p.tier === 'high' && k === joined - 1) ratio = 0;
        if (p.tier === 'low' && k >= joined - 2) ratio = Math.max(ratio, 1);
        var amount = ratio < 0.2 ? 0 : Math.round(pace * Math.min(ratio, 1.25) / 100) * 100;
        var dt = paydayDate(co.payday, BATCH_DATE.getFullYear(), BATCH_DATE.getMonth() - (joined - k));
        hist.push({ label: md(dt), amount: amount });
      }
      var stations = hist.filter(function (h) { return h.amount > 0; }).length;
      var f = p.features;
      var reasons = (p.top_reasons || []).map(function (t) {
        return { text: reasonText(t.feature, f, t.contribution), contribution: t.contribution };
      });
      var paceShare = pace / salary;
      var short = reasons.filter(function (x) { return x.contribution > 0; }).map(function (x) { return x.text; });
      if (paceShare >= 0.25 && p.tier !== 'low') short.unshift('每站金額占薪水 ' + Math.round(paceShare * 100) + '%');
      if (p.tier === 'low' || !short.length) short = ['近期分帳與使用都穩定'];

      var c = {
        uid: p.uid, name: name, idm: idm, co: co, assignee: CO_RM[co.id], nextPay: nextPayday(co.payday),
        salary: salary, pace: pace, newPace: lowerPace(pace), paceShare: paceShare, joined: joined, hist: hist, stations: stations,
        score: p.score, tier: p.tier, cluster: p.cluster, scenario: p.scenario, features: f,
        consent: Number(f.consent_service) === 1, reasons: reasons, short: short,
        supply: supplyFor(p.scenario, Number(f.main_modules_done || 0))
      };
      c.survey = synthSurvey(p, rng(hash(p.uid + ':survey')));
      var paid = hist.filter(function (x) { return x.amount > 0; });
      c.actualShare = hist.length ? hist.reduce(function (s2, x) { return s2 + x.amount; }, 0) / hist.length / salary : 0;
      c.gap = c.survey ? Math.round(Number(c.survey.pace) - c.actualShare * 100) : null;
      if (c.survey && c.gap >= 10 && p.tier !== 'low') short.push('自評想存 ' + c.survey.pace + '%，實際約 ' + Math.round(c.actualShare * 100) + '%');
      void paid;
      if (c.survey && BARRIER_GAME[c.survey.barrier]) c.supply = GAMES[BARRIER_GAME[c.survey.barrier]];
      c.actions = actionsFor(c);

      var rs = r();
      if (!c.consent) c.status = 'na';
      else if (p.tier === 'high') c.status = rs < 0.58 ? 'todo' : rs < 0.72 ? 'review' : rs < 0.84 ? 'sched' : rs < 0.92 ? 'done' : 'declined';
      else if (p.tier === 'mid') c.status = rs < 0.45 ? 'todo' : rs < 0.55 ? 'review' : rs < 0.75 ? 'sched' : rs < 0.92 ? 'done' : 'declined';
      else c.status = rs < 0.2 ? 'todo' : rs < 0.45 ? 'sched' : 'done';
      if (c.status === 'review') c.submittedBy = RM_BRANCH[c.assignee] + '｜' + c.assignee;

      var o = overrides[p.uid];
      if (o) { c.status = o.status; c.submittedBy = o.submittedBy; if (o.pace) c.pace = o.pace; c.pendingPace = o.pendingPace; }
      return c;
    });
  }

  function saveCase(c) {
    var o = readLS(LS_CASES, {});
    o[c.uid] = { status: c.status, submittedBy: c.submittedBy || null, pace: c.pace, pendingPace: c.pendingPace || null };
    writeLS(LS_CASES, o);
  }
  function audit(action, count) {
    var list = readLS(LS_AUDIT, []);
    list.unshift({ t: new Date().toISOString(), user: role().label, action: action, count: count, local: true });
    writeLS(LS_AUDIT, list.slice(0, 200));
  }
  function auditAll() {
    return readLS(LS_AUDIT, []).concat(S.ops.audit_seed || []);
  }
  function scopedCases() {
    var r = role();
    return r.assignee ? S.cases.filter(function (c) { return c.assignee === r.assignee; }) : S.cases;
  }

  /* ================= 本機示範跑者（瀏覽器端即時評分） ================= */
  function loadLatestMarathonPlan() {
    try {
      var parsed = JSON.parse(localStorage.getItem('sb_marathon_saved_plans_v1') || 'null');
      if (!parsed || typeof parsed !== 'object') return null;
      var list = Array.isArray(parsed) ? parsed : Object.keys(parsed).map(function (k) { return parsed[k]; });
      var valid = list.filter(function (p) { return p && typeof p === 'object' && Number(p.monthlySavingsTarget || 0) > 0; });
      if (!valid.length) return null;
      valid.sort(function (a, b) { return Number(b.updatedAt || 0) - Number(a.updatedAt || 0); });
      return valid[0];
    } catch (e) { return null; }
  }
  function evaluateLocalRunner() {
    if (!S.model || !window.AIFeatures || !window.AIScore) return { status: 'empty' };
    try {
      var saved = JSON.parse(localStorage.getItem('shibao-v1') || 'null');
      var plan = loadLatestMarathonPlan();
      var ledger = (saved && saved.ledger && typeof saved.ledger === 'object') ? saved.ledger : null;
      var entries = (ledger && Array.isArray(ledger.entries)) ? ledger.entries : [];
      if (!plan || !entries.length) return { status: 'empty', hasPlan: Boolean(plan), entryCount: entries.length };

      var quest = (saved && saved.quest && typeof saved.quest === 'object') ? saved.quest : {};
      var consent = Boolean(saved && saved.consent && saved.consent.data);
      var scenario = BASE_ID_TO_SCENARIO[plan.baseId] || (GOAL_LABEL[plan.scenario] ? plan.scenario : null) ||
        (GOAL_LABEL[quest.scenario] ? quest.scenario : 'wealth');
      var now = new Date();
      var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      var todayStr = today.getFullYear() + '-' + pad2(today.getMonth() + 1) + '-' + pad2(today.getDate());
      // 計畫超過 60 天時取最近 60 天為觀察窗，與訓練特徵口徑一致
      var start = String(plan.startDate || todayStr).slice(0, 10);
      var sp = start.split('-');
      if (sp.length === 3) {
        var elapsed = daysBetween(new Date(+sp[0], +sp[1] - 1, +sp[2]), today);
        if (elapsed > 59) {
          var ws = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 59);
          start = ws.getFullYear() + '-' + pad2(ws.getMonth() + 1) + '-' + pad2(ws.getDate());
        }
      }
      var features = window.AIFeatures.dropoutFeatures({
        ledger: ledger, quest: quest, consent: { service: consent },
        plan: { monthlySavingsTarget: Number(plan.monthlySavingsTarget), totalMonths: Number(plan.totalMonths || 12), startDate: start, scenario: scenario },
        now: todayStr
      });
      var scored = window.AIScore.dropoutScore(features, S.model);
      var top = window.AIExplain ? window.AIExplain.extractTopReasons(scored.contributions, 3) : [];
      return {
        status: 'ready', scenario: scenario, features: features, score: scored.score, tier: scored.tier,
        pace: Number(plan.monthlySavingsTarget), consent: consent, entryCount: entries.length,
        runner: (saved && saved.runner && saved.runner.answers) ? saved.runner : null,
        reasons: top.map(function (t) { return { text: reasonText(t.feature, features, t.contribution), contribution: t.contribution }; }),
        actions: window.AIExplain ? window.AIExplain.coachingActionsForProfile(scored.tier, features) : [],
        msg: window.AINarrate ? window.AINarrate.coachingMessage(scored.tier, scenario, features) : '',
        ruleScore: window.AIRules ? window.AIRules.ruleDropoutScore(features) : null
      };
    } catch (e) {
      console.warn('本機示範跑者評分失敗', e);
      return { status: 'empty' };
    }
  }

  /* ================= 經營總覽 ================= */
  function weekBatches() {
    var end = new Date(BATCH_DATE.getFullYear(), BATCH_DATE.getMonth(), BATCH_DATE.getDate() + 6);
    return S.ops.companies.map(function (co) { return { co: co, date: nextPayday(co.payday) }; })
      .filter(function (b) { return daysBetween(b.date, end) >= 0; })
      .sort(function (a, b) { return a.date - b.date; });
  }

  function renderOverview() {
    var k = S.ops.kpis;
    var r72 = k.retention_72h;
    var batches = weekBatches();
    var next = batches[0];
    var nextGroup = batches.filter(function (b) { return next && b.date.getTime() === next.date.getTime(); });
    var cases = scopedCases();
    var highTodo = cases.filter(function (c) { return c.tier === 'high' && c.status === 'todo'; });
    var weekEnd = new Date(BATCH_DATE.getFullYear(), BATCH_DATE.getMonth(), BATCH_DATE.getDate() + 6);
    var highTodoWeek = highTodo.filter(function (c) { return daysBetween(c.nextPay, weekEnd) >= 0; });
    var reviewN = cases.filter(function (c) { return c.status === 'review'; }).length;
    var mc = S.ops.model_card;
    var reval = new Date(mc.next_revalidation);

    var h = [];
    h.push(pageHead('經營總覽', '2026 年 11 月營運數字・薪轉戶與馬拉松參加者'));
    h.push('<div class="kpis">');
    h.push('<div class="kpi hero"><div class="kpi-l">72 小時薪轉留存率</div><div class="kpi-hero-row">' +
      '<div><div class="kpi-v num">' + pct(r72.participants) + '</div><div class="kpi-d" style="margin-top:0">參加馬拉松</div></div>' +
      '<div class="vs">vs <b>' + pct(r72.non_participants) + '</b><br>未參加</div></div>' +
      '<div class="kpi-d">全體 <b class="num">' + pct(r72.value) + '</b>・' + delta(r72.value, r72.prev, 'pp') + '</div></div>');
    h.push(kpi('薪轉戶數', int(k.payroll_accounts.value), '戶', delta(k.payroll_accounts.value, k.payroll_accounts.prev, 'n')));
    h.push(kpi('本月薪轉入帳總額', yi(k.payroll_inflow_ntd.value), '億元', delta(k.payroll_inflow_ntd.value, k.payroll_inflow_ntd.prev, 'pct')));
    h.push(kpi('目標專戶新增存款', wan(k.goal_account_new_balance_ntd.value), '萬元', delta(k.goal_account_new_balance_ntd.value, k.goal_account_new_balance_ntd.prev, 'pct')));
    h.push(kpi('馬拉松參加率', pct(k.participation.value), int(k.participation.participants) + ' 人', delta(k.participation.value, k.participation.prev, 'pp')));
    h.push(kpi('跑者檔案完成率', pct(S.survey.completion, 0), int(S.survey.participants * S.survey.completion) + ' 人', '首次參加時填寫・可略過'));
    h.push('</div>');

    var rc = window.BankCharts.retentionCurve(S.ops.retention_curve);
    h.push('<div class="grid g-3-2">');
    h.push('<div class="pnl"><div class="pnl-h"><h3>發薪日後 30 天資金留存曲線</h3>' +
      '<div class="legend"><span><i style="background:#C82B24"></i>參加馬拉松</span><span><i style="background:#8A94A3"></i>未參加</span></div></div>' +
      '<div class="pnl-b" id="rc-wrap">' + rc.svg + '<p class="note">縱軸：當期薪資仍留在彰銀（活存＋目標專戶）的比例。</p></div></div>');

    h.push('<div class="pnl"><div class="pnl-h"><h3>下一個發薪日</h3><a href="#companies" class="hint">代發企業 →</a></div>');
    if (next) {
      var n0 = nextGroup.reduce(function (s, b) { return s + b.co.payroll_accounts; }, 0);
      h.push('<div class="cd"><span class="cd-big">' + daysBetween(BATCH_DATE, next.date) + '</span><span class="cd-t">天後・' +
        mdw(next.date) + '<br>' + nextGroup.length + ' 家企業、' + int(n0) + ' 位薪轉戶入帳</span></div>');
    }
    h.push('<div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>代發企業</th><th>發薪日</th><th class="r">人數</th><th class="r">預估入帳</th></tr></thead><tbody>');
    batches.forEach(function (b) {
      h.push('<tr><td>' + esc(b.co.name) + '</td><td class="nowrap num">' + mdw(b.date) + '</td><td class="r">' + int(b.co.payroll_accounts) +
        '</td><td class="r nowrap">' + wan(b.co.payroll_accounts * b.co.avg_salary) + ' 萬</td></tr>');
    });
    h.push('</tbody></table></div></div>');
    h.push('</div>');

    h.push('<div class="grid g-1-1">');
    h.push('<div class="pnl"><div class="pnl-h"><h3>馬拉松轉換漏斗</h3><span class="hint">右欄：較上一階段</span></div><div class="pnl-b">');
    var fn = S.ops.funnel, top = fn[0].n;
    fn.forEach(function (s, i) {
      h.push('<div class="funnel-row"><div>' + esc(s.stage) + (s.hint ? '<span class="s">' + esc(s.hint) + '</span>' : '') + '</div>' +
        '<div class="fb"><i style="width:' + (s.n / top * 100).toFixed(1) + '%"></i></div>' +
        '<div class="n">' + int(s.n) + '</div><div class="c">' + (i ? pct(s.n / fn[i - 1].n, 0) : '—') + '</div></div>');
    });
    h.push('</div></div>');

    h.push('<div class="pnl"><div class="pnl-h"><h3>今日待辦</h3><span class="hint">' + esc(role().label) + '</span></div><div class="pnl-b flush"><table class="tbl"><tbody>');
    h.push(todoRow('高風險・待處理', highTodo.length + ' 位', '其中 ' + highTodoWeek.length + ' 位本週發薪', '#watchlist?tier=high&status=todo', '前往處理'));
    h.push(todoRow('陪跑推播待主管覆核', reviewN + ' 筆', role().canApprove ? '覆核後才會發送' : '已送出，等待數位金融處覆核', '#watchlist?status=review', role().canApprove ? '前往覆核' : '查看'));
    var gapN = cases.filter(function (c) { return c.gap >= 10 && c.status === 'todo'; }).length;
    h.push(todoRow('新跑者・自評與實際落差大', gapN + ' 位', '想存的比例比實際多 10 個百分點以上', '#insights', '跑者洞察'));
    h.push(todoRow('本週代發薪資批次', batches.length + ' 家', int(batches.reduce(function (s, b) { return s + b.co.payroll_accounts; }, 0)) + ' 位薪轉戶', '#companies', '查看企業'));
    h.push(todoRow('模型下次重新驗證', ymd(reval), '剩 ' + daysBetween(BATCH_DATE, reval) + ' 天・風險管理處', '#governance', '模型與治理'));
    h.push('</tbody></table></div></div>');
    h.push('</div>');

    $('#page-overview').innerHTML = h.join('');
    window.BankCharts.bindRetentionCurve($('#rc-wrap svg'), S.ops.retention_curve, rc.geom);
  }
  function kpi(label, value, unit, d) {
    return '<div class="kpi"><div class="kpi-l">' + esc(label) + '</div><div class="kpi-v num">' + value + '<small>' + esc(unit) + '</small></div><div class="kpi-d">' + d + '</div></div>';
  }
  function todoRow(t, v, sub, href, cta) {
    return '<tr><td><b>' + esc(t) + '</b><div class="sm">' + esc(sub) + '</div></td><td class="r nowrap" style="font-size:16px;font-weight:700">' + esc(v) +
      '</td><td class="r"><a class="btn sm" href="' + href + '">' + esc(cta) + '</a></td></tr>';
  }
  function pageHead(title, sub, right) {
    return '<div class="ops-page-h"><div><h2>' + esc(title) + '</h2>' + (sub ? '<p class="sub">' + esc(sub) + '</p>' : '') + '</div>' + (right || '') + '</div>';
  }

  /* ================= 發薪日預警名單 ================= */
  function selectable(c) {
    if (!c.consent) return false;
    if (c.status === 'todo') return true;
    return c.status === 'review' && role().canApprove && c.submittedBy !== role().label;
  }
  function filteredCases() {
    var w = S.wl;
    return scopedCases().filter(function (c) {
      if (w.pay !== 'all' && md(c.nextPay) !== w.pay) return false;
      if (w.tier !== 'all' && c.tier !== w.tier) return false;
      if (w.co !== 'all' && c.co.id !== w.co) return false;
      if (w.status !== 'all' && c.status !== w.status) return false;
      return true;
    }).sort(function (a, b) {
      return (a.nextPay - b.nextPay) || (b.score - a.score);
    });
  }
  function opt(v, label, cur) { return '<option value="' + esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + esc(label) + '</option>'; }

  function renderWatchlist() {
    var w = S.wl;
    var base = scopedCases();
    var list = filteredCases();
    var pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (w.page > pages) w.page = pages;
    var rows = list.slice((w.page - 1) * PAGE_SIZE, w.page * PAGE_SIZE);
    var sel = Object.keys(w.selected).filter(function (u) { return w.selected[u]; });
    var selCases = S.cases.filter(function (c) { return w.selected[c.uid]; });
    var todoN = selCases.filter(function (c) { return c.status === 'todo'; }).length;
    var reviewN = selCases.filter(function (c) { return c.status === 'review'; }).length;
    var r = role();

    var h = [];
    h.push(pageHead('發薪日預警名單', '配速員每日 06:00 更新・依下一個發薪日與跳站風險排序',
      '<span class="ops-crumb">' + (r.assignee ? '理專視角：只顯示您承辦的客戶' : '數位金融處視角：全行名單') + '</span>'));
    h.push('<div class="strip"><span class="light"><span class="dot"></span>用途閘門 正常</span>' +
      '<span><b>D020 用途限制：</b>風險分數僅用於陪跑，不得用於行銷或產品推薦。</span><span class="sp"></span>' +
      '<a href="#governance">治理說明</a></div>');

    var cnt = function (fn) { return base.filter(fn).length; };
    var counters = [
      { k: 'all', l: '本期名單', v: base.length, set: { tier: 'all', status: 'all' } },
      { k: 'high', l: '高風險', v: cnt(function (c) { return c.tier === 'high'; }), set: { tier: 'high', status: 'all' } },
      { k: 'todo', l: '待處理', v: cnt(function (c) { return c.status === 'todo'; }), set: { tier: 'all', status: 'todo' } },
      { k: 'review', l: '待主管覆核', v: cnt(function (c) { return c.status === 'review'; }), set: { tier: 'all', status: 'review' } },
      { k: 'sched', l: '已排程', v: cnt(function (c) { return c.status === 'sched'; }), set: { tier: 'all', status: 'sched' } },
      { k: 'na', l: '未同意陪跑', v: cnt(function (c) { return c.status === 'na'; }), set: { tier: 'all', status: 'na' } }
    ];
    h.push('<div class="pnl"><div class="counters" role="tablist">');
    counters.forEach(function (c) {
      var on = w.tier === c.set.tier && w.status === c.set.status;
      h.push('<button class="counter' + (on ? ' on' : '') + '" data-counter="' + c.k + '"><span class="l">' + c.l + '</span><span class="v">' + int(c.v) + '</span></button>');
    });
    h.push('</div>');

    var pays = {}, cos = {};
    base.forEach(function (c) { pays[md(c.nextPay)] = c.nextPay; cos[c.co.id] = c.co.name; });
    h.push('<div class="filters">');
    h.push('<label class="fld"><span>發薪日</span><select data-f="pay">' + opt('all', '全部', w.pay) +
      Object.keys(pays).sort(function (a, b) { return pays[a] - pays[b]; }).map(function (k) { return opt(k, mdw(pays[k]), w.pay); }).join('') + '</select></label>');
    h.push('<label class="fld"><span>風險等級</span><select data-f="tier">' + opt('all', '全部', w.tier) + opt('high', '高', w.tier) + opt('mid', '中', w.tier) + opt('low', '低', w.tier) + '</select></label>');
    h.push('<label class="fld"><span>代發企業</span><select data-f="co">' + opt('all', '全部', w.co) +
      Object.keys(cos).sort().map(function (k) { return opt(k, cos[k], w.co); }).join('') + '</select></label>');
    h.push('<label class="fld"><span>處理狀態</span><select data-f="status">' + opt('all', '全部', w.status) +
      Object.keys(STATUS).map(function (k) { return opt(k, STATUS[k].label, w.status); }).join('') + '</select></label>');
    h.push('<span class="grow"></span><button class="btn sm" data-act="reset-filter">清除篩選</button></div>');

    h.push('<div class="bulkbar"><span class="cnt">已勾選 <b>' + sel.length + '</b> 筆</span>' +
      '<button class="btn primary sm" data-act="bulk-push"' + (todoN ? '' : ' disabled') + '>排程陪跑推播' + (todoN ? '（' + todoN + '）' : '') + '</button>' +
      (r.canApprove ? '<button class="btn sm" data-act="bulk-approve"' + (reviewN ? '' : ' disabled') + '>覆核通過' + (reviewN ? '（' + reviewN + '）' : '') + '</button>' : '') +
      (sel.length ? '<button class="btn link" data-act="clear-sel">取消勾選</button>' : '') +
      '<span class="sp"></span><span class="sm" style="color:var(--ops-muted);font-size:12px">未同意陪跑者不可勾選・送出後需另一位主管覆核才發送</span></div>');

    h.push('<div class="tbl-wrap"><table class="tbl wl"><thead><tr>' +
      '<th class="c" style="width:36px"><span class="sr-only">勾選</span></th><th>客戶</th><th>代發企業</th><th>下次發薪日</th><th>已跑站數</th>' +
      '<th>跳站風險</th><th>主要原因</th><th>建議動作</th><th>處理狀態</th><th>承辦人</th></tr></thead><tbody>');
    if (w.page === 1) h.push(localRow());
    if (!rows.length) h.push('<tr><td colspan="10"><div class="empty">沒有符合條件的客戶</div></td></tr>');
    rows.forEach(function (c) {
      var can = selectable(c);
      var checked = !!w.selected[c.uid];
      var tipTxt = !c.consent ? '客戶未同意陪跑服務' : can ? '' : '此狀態不需處理';
      h.push('<tr class="clickable' + (checked ? ' sel' : '') + (S.drawerUid === c.uid ? ' on' : '') + '" data-uid="' + c.uid + '">' +
        '<td class="c"><input type="checkbox" data-chk="' + c.uid + '" aria-label="勾選 ' + esc(c.name) + '"' + (checked ? ' checked' : '') + (can ? '' : ' disabled title="' + tipTxt + '"') + '></td>' +
        '<td class="cust"><b>' + esc(c.name) + '</b><span class="id">' + esc(c.idm) + '</span>' +
          '<span class="sm" style="display:block">' + (c.survey ? esc(INIT_TYPE[c.survey.type]) : '未填跑者檔案') + '</span></td>' +
        '<td class="nowrap">' + esc(c.co.name.replace('（虛構）', '')) + '<div class="sm">' + esc(c.co.industry) + '</div></td>' +
        '<td class="nowrap num">' + mdw(c.nextPay) + '<div class="sm">' + daysBetween(BATCH_DATE, c.nextPay) + ' 天後</div></td>' +
        '<td class="stations">' + c.stations + '/' + TOTAL_STATIONS + '<span class="bar"><i style="width:' + (c.stations / TOTAL_STATIONS * 100) + '%"></i></span></td>' +
        '<td>' + riskTag(c.tier, c.score) + '</td>' +
        '<td class="reasons">' + c.short.slice(0, 2).map(function (t) { return '<div title="' + esc(t) + '">' + esc(t) + '</div>'; }).join('') + '</td>' +
        '<td class="act">' + c.actions.slice(0, 2).map(function (a) { return '<div title="' + esc(a.text) + '">' + esc(a.text) + '</div>'; }).join('') + '</td>' +
        '<td>' + statusTag(c) + (c.status === 'review' && c.submittedBy ? '<div class="sm">' + esc(c.submittedBy.split('｜')[1]) + ' 送件</div>' : '') + '</td>' +
        '<td class="nowrap">' + esc(c.assignee) + '<div class="sm">' + esc(RM_BRANCH[c.assignee]) + '</div></td></tr>');
    });
    h.push('</tbody></table></div>');
    h.push('<div class="pager"><span>共 ' + int(list.length) + ' 筆・第 ' + w.page + '/' + pages + ' 頁</span><div class="pg">');
    for (var i = 1; i <= pages; i++) h.push('<button data-pg="' + i + '"' + (i === w.page ? ' class="on"' : '') + '>' + i + '</button>');
    h.push('</div></div></div>');

    $('#page-watchlist').innerHTML = h.join('');
    updateBadge();
  }

  function localRow() {
    var L = S.local || { status: 'empty' };
    var head = '<td class="c"><span class="tag gray" title="本機示範列">示範</span></td><td class="cust"><b>本機使用者</b><span class="id">示範・不入名單</span></td>';
    if (L.status !== 'ready') {
      return '<tr class="demo">' + head + '<td colspan="8" class="muted">尚未偵測到本機的馬拉松計畫與記帳紀錄。到 <a href="app.html">使用者端 App</a> 建立計畫並記一筆帳後，這裡會即時評分。</td></tr>';
    }
    return '<tr class="demo clickable" data-uid="__local">' + head +
      '<td class="muted">—</td><td class="muted">—</td><td class="muted">' + L.entryCount + ' 筆記帳</td>' +
      '<td>' + riskTag(L.tier, L.score) + '</td>' +
      '<td class="reasons">' + L.reasons.filter(function (x) { return x.contribution > 0; }).slice(0, 2).map(function (x) { return '<div>' + esc(x.text) + '</div>'; }).join('') + '</td>' +
      '<td class="act"><div>' + (L.tier === 'high' ? '調低配速至 ' + int(lowerPace(L.pace)) + ' 元/站' : L.tier === 'mid' ? '發薪日前一天推播提醒' : '到站後送完成肯定') + '</div><div>瀏覽器端即時評分</div></td>' +
      '<td>' + tag('示範', 'blue') + '</td><td class="muted">—</td></tr>';
  }

  function updateBadge() {
    var n = scopedCases().filter(function (c) { return c.tier === 'high' && c.status === 'todo'; }).length;
    $('#nav-badge-watch').textContent = n ? String(n) : '';
  }

  function bindWatchlist() {
    var root = $('#page-watchlist');
    root.addEventListener('change', function (e) {
      var t = e.target;
      if (t.matches('select[data-f]')) {
        S.wl[t.getAttribute('data-f')] = t.value;
        S.wl.page = 1;
        renderWatchlist();
      } else if (t.matches('input[data-chk]')) {
        S.wl.selected[t.getAttribute('data-chk')] = t.checked;
        renderWatchlist();
      }
    });
    root.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('input[data-chk]') || t.closest('a')) return;
      var counter = t.closest('[data-counter]');
      if (counter) {
        var map = { all: ['all', 'all'], high: ['high', 'all'], todo: ['all', 'todo'], review: ['all', 'review'], sched: ['all', 'sched'], na: ['all', 'na'] };
        var m = map[counter.getAttribute('data-counter')];
        S.wl.tier = m[0]; S.wl.status = m[1]; S.wl.pay = 'all'; S.wl.co = 'all'; S.wl.page = 1;
        renderWatchlist();
        return;
      }
      var pg = t.closest('[data-pg]');
      if (pg) { S.wl.page = Number(pg.getAttribute('data-pg')); renderWatchlist(); return; }
      var act = t.closest('[data-act]');
      if (act) {
        var a = act.getAttribute('data-act');
        if (a === 'reset-filter') { S.wl.pay = S.wl.tier = S.wl.co = S.wl.status = 'all'; S.wl.page = 1; renderWatchlist(); }
        if (a === 'clear-sel') { S.wl.selected = {}; renderWatchlist(); }
        if (a === 'bulk-push') openPushModal(S.cases.filter(function (c) { return S.wl.selected[c.uid]; }));
        if (a === 'bulk-approve') openApproveModal(S.cases.filter(function (c) { return S.wl.selected[c.uid]; }));
        return;
      }
      var tr = t.closest('tr[data-uid]');
      if (tr) openDrawer(tr.getAttribute('data-uid'));
    });
  }

  /* ---------- 推播排程與覆核 ---------- */
  function sendTime(c) {
    var d = new Date(c.nextPay.getFullYear(), c.nextPay.getMonth(), c.nextPay.getDate() - 1);
    return md(d) + ' 19:00';
  }
  function openModal(html, onOk) {
    var m = $('#modal');
    m.innerHTML = '<div class="ops-modal" role="dialog" aria-modal="true">' + html + '</div>';
    m.hidden = false;
    var close = function () { m.hidden = true; m.innerHTML = ''; };
    m.onclick = function (e) {
      if (e.target === m || e.target.closest('[data-m="cancel"]')) close();
      if (e.target.closest('[data-m="ok"]') && !e.target.closest('[data-m="ok"]').disabled) { onOk(); close(); }
    };
    var ck = $('[data-m="ck"]', m), ok = $('[data-m="ok"]', m);
    if (ck) ck.addEventListener('change', function () { ok.disabled = !ck.checked; });
    if (ck) ck.focus(); else if (ok) ok.focus();
  }

  function openPushModal(list) {
    list = list.filter(function (c) { return c.consent && c.status === 'todo'; });
    if (!list.length) return;
    var rows = list.slice(0, 6).map(function (c) {
      return '<tr><td class="cust"><b>' + esc(c.name) + '</b></td><td class="nowrap">' + md(c.nextPay) + '</td><td class="nowrap num">' + sendTime(c) +
        '</td><td>' + riskTag(c.tier) + '</td></tr>';
    }).join('');
    var more = list.length > 6 ? '<p class="note">另有 ' + (list.length - 6) + ' 位，略。</p>' : '';
    openModal(
      '<div class="mh">排程陪跑推播</div><div class="mb">' +
      '<div>共 <b>' + list.length + '</b> 位客戶，於各自發薪日前一天 19:00 發送 App 推播。</div>' +
      '<table class="tbl"><thead><tr><th>客戶</th><th>發薪日</th><th>預計發送</th><th>風險</th></tr></thead><tbody>' + rows + '</tbody></table>' + more +
      '<div><div class="sm" style="color:var(--ops-muted);font-size:12px;margin-bottom:4px">推播文案預覽（' + esc(list[0].name) + '）</div>' +
      '<div class="msg-prev"><div class="from">柴寶島・陪跑提醒</div>' + esc(pushCopy(list[0])) + '</div>' +
      '<p class="note">金額依每位客戶的配速代入；文案不含任何產品或優惠內容。</p></div>' +
      '<label class="confirm"><input type="checkbox" data-m="ck"><span>我確認名單皆已同意陪跑服務，推播僅作陪跑提醒，不用於行銷或產品推薦（D020）。</span></label>' +
      '</div><div class="mf"><button class="btn" data-m="cancel">取消</button><button class="btn primary" data-m="ok" disabled>送出主管覆核</button></div>',
      function () {
        list.forEach(function (c) {
          c.status = 'review';
          c.submittedBy = role().label;
          delete S.wl.selected[c.uid];
          saveCase(c);
        });
        audit('排程陪跑推播（送主管覆核）', list.length);
        toast('已送出 ' + list.length + ' 筆，待主管覆核後發送');
        refreshAll();
      });
  }

  function openApproveModal(list) {
    list = list.filter(function (c) { return c.status === 'review' && c.submittedBy !== role().label; });
    if (!list.length || !role().canApprove) return;
    var by = {};
    list.forEach(function (c) { by[c.submittedBy] = (by[c.submittedBy] || 0) + 1; });
    openModal(
      '<div class="mh">覆核陪跑推播</div><div class="mb">' +
      '<div>覆核 <b>' + list.length + '</b> 筆；送件人：' + Object.keys(by).map(function (k) { return esc(k) + '（' + by[k] + '）'; }).join('、') + '</div>' +
      '<label class="confirm"><input type="checkbox" data-m="ck"><span>已檢視名單與文案，內容符合陪跑用途，同意發送。</span></label>' +
      '</div><div class="mf"><button class="btn" data-m="cancel">取消</button><button class="btn primary" data-m="ok" disabled>覆核通過</button></div>',
      function () {
        list.forEach(function (c) {
          c.status = 'sched';
          if (c.pendingPace) { c.pace = c.pendingPace; c.pendingPace = null; }
          delete S.wl.selected[c.uid];
          saveCase(c);
        });
        audit('覆核通過陪跑推播', list.length);
        toast('已覆核 ' + list.length + ' 筆，將於發薪日前一天發送');
        refreshAll();
      });
  }

  /* ---------- 客戶明細抽屜 ---------- */
  function openDrawer(uid) {
    S.drawerUid = uid;
    var d = $('#drawer');
    d.innerHTML = uid === '__local' ? localDrawer() : caseDrawer(S.cases.filter(function (c) { return c.uid === uid; })[0]);
    d.hidden = false;
    $('#drawer-mask').hidden = false;
    window.BankCharts.bindTips(d);
    $$('.tbl.wl tr[data-uid]').forEach(function (tr) { tr.classList.toggle('on', tr.getAttribute('data-uid') === uid); });
    var x = $('.dw-x', d);
    if (x) x.focus();
  }
  function closeDrawer() {
    S.drawerUid = null;
    $('#drawer').hidden = true;
    $('#drawer-mask').hidden = true;
    window.BankCharts.hideTip();
    $$('.tbl.wl tr.on').forEach(function (tr) { tr.classList.remove('on'); });
  }
  function reasonRows(reasons) {
    var max = Math.max.apply(null, reasons.map(function (x) { return Math.abs(x.contribution); }).concat([0.01]));
    return reasons.map(function (x, i) {
      var neg = x.contribution < 0;
      return '<div class="rsn"><span class="k">' + (i + 1) + '</span><span>' + esc(x.text) +
        '<span class="b" style="display:block;margin-top:4px"><i class="' + (neg ? 'neg' : '') + '" style="width:' + (Math.abs(x.contribution) / max * 100).toFixed(0) + '%"></i></span></span>' +
        '<span class="k" style="text-align:right">' + (neg ? '拉低風險' : '推高風險') + '</span></div>';
    }).join('');
  }
  function caseDrawer(c) {
    if (!c) return '';
    var canPace = c.consent && c.tier !== 'low' && c.status === 'todo';
    var canPush = c.consent && c.status === 'todo';
    var hist = c.hist.slice(-6);
    var h = [];
    h.push('<div class="dw-h"><div><h3>' + esc(c.name) + ' ' + riskTag(c.tier, c.score) + '</h3><div class="id">' + esc(c.idm) + '・' + esc(c.co.name) + '</div></div>' +
      '<button class="dw-x" data-dw="close" aria-label="關閉">×</button></div><div class="dw-b">');
    h.push('<div class="dw-sec"><dl class="dl">' +
      '<dt>下次發薪日</dt><dd>' + mdw(c.nextPay) + '・' + daysBetween(BATCH_DATE, c.nextPay) + ' 天後</dd>' +
      '<dt>月薪（薪轉入帳）</dt><dd>約 ' + int(c.salary) + ' 元</dd>' +
      '<dt>目前配速</dt><dd>' + int(c.pace) + ' 元/站・占薪水 ' + Math.round(c.pace / c.salary * 100) + '%' + (c.pendingPace ? '（待覆核：' + int(c.pendingPace) + ' 元）' : '') + '</dd>' +
      '<dt>已跑站數</dt><dd>' + c.stations + '/' + TOTAL_STATIONS + ' 站（參加 ' + c.joined + ' 次發薪）・目標：' + esc(GOAL_LABEL[c.scenario]) + '</dd>' +
      '<dt>跑者類型</dt><dd>' + esc(RUNNER_TYPE[c.cluster].name) + '</dd>' +
      '<dt>陪跑服務同意</dt><dd>' + (c.consent ? tag('已同意', 'green') : tag('未同意', 'gray')) + '</dd>' +
      '<dt>處理狀態</dt><dd>' + statusTag(c) + '　承辦：' + esc(RM_BRANCH[c.assignee]) + ' ' + esc(c.assignee) + '</dd></dl></div>');
    h.push('<div class="dw-sec"><h4>近 ' + hist.length + ' 次發薪分帳</h4>' + window.BankCharts.payHistory(hist, c.pace) +
      '<div class="legend" style="margin-top:4px"><span><i style="background:#18202C;height:0;border-top:1px dashed #18202C"></i>配速 ' + int(c.pace) + ' 元</span><span><i class="dotk" style="background:#5C6B80"></i>達配速</span><span><i class="dotk" style="background:#A9B4C2"></i>未達配速</span></div></div>');
    h.push('<div class="dw-sec"><h4>跳站風險原因（前 3 名）</h4>' + reasonRows(c.reasons) + '</div>');
    h.push(surveySec(c));
    h.push('<div class="dw-sec"><h4>建議動作</h4><ul class="acts">' + c.actions.map(function (a) { return '<li>' + esc(a.text) + '</li>'; }).join('') + '</ul>' +
      (c.consent ? '<div class="msg-prev" style="margin-top:10px"><div class="from">推播預覽</div>' + esc(pushCopy(c)) + '</div>'
        : '<p class="note">客戶未同意陪跑服務：只會在 App 內顯示提示，不主動推播、不調整配速。</p>') + '</div>');
    h.push('</div><div class="dw-f">' +
      '<button class="btn primary" data-dw="pace"' + (canPace ? '' : ' disabled') + '>套用調低配速至 ' + int(c.newPace) + ' 元/站</button>' +
      '<button class="btn" data-dw="push"' + (canPush ? '' : ' disabled') + '>排程陪跑推播</button>' +
      '<button class="btn" data-dw="close">關閉</button></div>');
    return h.join('');
  }
  function surveySec(c) {
    if (!c.survey) return '<div class="dw-sec"><h4>跑者檔案（首次參加問卷）</h4><p class="note">客戶略過問卷，只用行為資料判斷。</p></div>';
    var a = c.survey;
    var gap = c.gap;
    return '<div class="dw-sec"><h4>跑者檔案（首次參加問卷）</h4><dl class="dl">' +
      '<dt>初始類型</dt><dd>' + esc(INIT_TYPE[a.type]) + '　→ 目前：' + esc(RUNNER_TYPE[c.cluster].name) + '</dd>' +
      '<dt>想存的目標</dt><dd>' + esc(SV.goal[a.goal]) + '</dd>' +
      '<dt>自評 vs 實際</dt><dd>想存 ' + a.pace + '%・實際約 ' + Math.round(c.actualShare * 100) + '%' +
        (gap >= 10 ? ' ' + tag('落差 ' + gap + ' 個百分點', 'amber') : '') + '</dd>' +
      '<dt>存錢最大的敵人</dt><dd>' + esc(SV.barrier[a.barrier]) + '</dd>' +
      '<dt>希望怎麼陪</dt><dd>' + esc(SV.coach[a.coach]) + '</dd></dl>' +
      (gap >= 10 ? '<p class="note">落差也可能來自醫療等臨時支出，請先關心原因，不要直接認定客戶不夠自律。</p>' : '') + '</div>';
  }
  function localDrawer() {
    var L = S.local;
    if (!L || L.status !== 'ready') return '';
    var f = L.features;
    var h = [];
    h.push('<div class="dw-h"><div><h3>本機使用者 ' + riskTag(L.tier, L.score) + '</h3><div class="id">示範列・瀏覽器端即時評分，不寫入名單</div></div>' +
      '<button class="dw-x" data-dw="close" aria-label="關閉">×</button></div><div class="dw-b">');
    h.push('<div class="dw-sec"><dl class="dl">' +
      '<dt>目標</dt><dd>' + esc(GOAL_LABEL[L.scenario] || '—') + '</dd>' +
      '<dt>配速</dt><dd>' + int(L.pace) + ' 元/站</dd>' +
      '<dt>記帳筆數</dt><dd>' + L.entryCount + ' 筆</dd>' +
      '<dt>近 30 天使用天數</dt><dd>' + Math.round(f.log_days_m2 || 0) + ' 天</dd>' +
      '<dt>補給站完成</dt><dd>' + Math.round(f.main_modules_done || 0) + '/4</dd>' +
      '<dt>陪跑服務同意</dt><dd>' + (L.consent ? tag('已同意', 'green') : tag('未同意', 'gray')) + '</dd>' +
      (L.ruleScore != null ? '<dt>規則基準分數</dt><dd>' + Math.round(L.ruleScore * 100) + '（對照用）</dd>' : '') + '</dl></div>');
    h.push('<div class="dw-sec"><h4>跳站風險原因（前 3 名）</h4>' + reasonRows(L.reasons) + '</div>');
    if (L.runner) {
      var ra = L.runner.answers || {}, rd = L.runner.derived || {};
      var row = function (k, lab) { return ra[k] ? '<dt>' + lab + '</dt><dd>' + esc(SV[k][ra[k]] || ra[k]) + '</dd>' : ''; };
      h.push('<div class="dw-sec"><h4>跑者檔案（你在前台填的問卷）</h4><dl class="dl">' +
        (rd.type ? '<dt>初始類型</dt><dd>' + esc(INIT_TYPE[rd.type]) + '</dd>' : '') + row('job', '工作') + row('goal', '想存的目標') + row('habit', '現在怎麼存') +
        (ra.pace ? '<dt>想先存幾成</dt><dd>' + ra.pace + '%' + (rd.pace ? '（建議起跑 ' + rd.pace + '%）' : '') + '</dd>' : '') +
        row('barrier', '存錢的敵人') + row('conf', '跑完的把握') + row('coach', '希望怎麼陪') + '</dl></div>');
    }
    h.push('<div class="dw-sec"><h4>建議動作</h4><ul class="acts">' + L.actions.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' +
      (L.msg ? '<div class="msg-prev" style="margin-top:10px"><div class="from">柴寶陪跑訊息</div>' + esc(L.msg) + '</div>' : '') + '</div>');
    h.push('</div><div class="dw-f"><button class="btn" data-dw="refresh">重新評分</button><button class="btn" data-dw="close">關閉</button></div>');
    return h.join('');
  }
  function bindDrawer() {
    $('#drawer-mask').addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!$('#modal').hidden) { $('#modal').hidden = true; $('#modal').innerHTML = ''; } else if (!$('#drawer').hidden) closeDrawer();
    });
    $('#drawer').addEventListener('click', function (e) {
      var b = e.target.closest('[data-dw]');
      if (!b || b.disabled) return;
      var a = b.getAttribute('data-dw');
      var c = S.cases.filter(function (x) { return x.uid === S.drawerUid; })[0];
      if (a === 'close') closeDrawer();
      if (a === 'refresh') { S.local = evaluateLocalRunner(); openDrawer('__local'); renderWatchlist(); }
      if (a === 'push' && c) openPushModal([c]);
      if (a === 'pace' && c) {
        c.pendingPace = c.newPace;
        c.status = 'review';
        c.submittedBy = role().label;
        saveCase(c);
        audit('提交調低配速 ' + int(c.pace) + '→' + int(c.newPace) + ' 元/站（送主管覆核）', 1);
        toast('已送出調低配速，待主管覆核');
        refreshAll();
      }
    });
  }

  /* ================= 代發企業 ================= */
  function renderCompanies() {
    var cos = S.ops.companies.slice().sort(function (a, b) { return b.payroll_accounts - a.payroll_accounts; });
    var tot = cos.reduce(function (s, c) { s.emp += c.payroll_accounts; s.part += c.participants; s.inv += c.invitable; return s; }, { emp: 0, part: 0, inv: 0 });
    var h = [];
    h.push(pageHead('代發企業', '前 10 大代發薪資企業・占薪轉戶 ' + pct(S.ops.companies_share_of_payroll, 0)));
    h.push('<div class="strip" style="border-left-color:var(--info)"><b>用途：</b>給法金 RM 拜訪企業時談「員工福利儲蓄計畫」——可邀請人數多、留存提升明顯的企業優先拜訪。</div>');
    h.push('<div class="grid g-3-2" style="grid-template-columns:minmax(0,2.4fr) minmax(300px,1fr)"><div class="pnl"><div class="pnl-h"><h3>企業清單</h3><span class="hint">點選企業查看拜訪摘要</span></div><div class="tbl-wrap"><table class="tbl co"><thead><tr>' +
      '<th>企業</th><th class="r">員工薪轉戶</th><th class="r">馬拉松參加率</th><th class="r">72 小時留存</th><th class="r">較導入前</th><th class="r">平均每站存入</th><th class="r">可邀請未參加</th></tr></thead><tbody>');
    cos.forEach(function (c) {
      var diff = (c.retention_72h - c.retention_72h_before) * 100;
      h.push('<tr class="clickable' + (S.coSel === c.id ? ' on' : '') + '" data-co="' + c.id + '"><td><b>' + esc(c.name) + '</b><div class="sm">' + esc(c.industry) + '・每月 ' + c.payday + ' 日發薪</div></td>' +
        '<td class="r">' + int(c.payroll_accounts) + '</td><td class="r">' + pct(c.participation, 0) + '</td><td class="r">' + pct(c.retention_72h, 0) +
        '</td><td class="r up">▲ ' + diff.toFixed(0) + ' 百分點</td><td class="r">' + int(c.avg_per_station) + ' 元</td><td class="r"><b>' + int(c.invitable) + '</b></td></tr>');
    });
    h.push('<tr><td><b>合計</b></td><td class="r"><b>' + int(tot.emp) + '</b></td><td class="r">' + pct(tot.part / tot.emp, 0) + '</td><td></td><td></td><td></td><td class="r"><b>' + int(tot.inv) + '</b></td></tr>');
    h.push('</tbody></table></div></div>');
    h.push('<div class="pnl co-card" id="co-card">' + companyCard(S.ops.companies.filter(function (c) { return c.id === S.coSel; })[0]) + '</div></div>');
    $('#page-companies').innerHTML = h.join('');
  }
  function companyCard(c) {
    if (!c) return '';
    var rmName = CO_RM[c.id];
    var inflow = c.payroll_accounts * c.avg_salary;
    var bar = function (label, v, color) {
      return '<div class="row"><span>' + label + '</span><span class="bar"><i style="width:' + (v * 100) + '%;background:' + color + '"></i></span><span class="v">' + pct(v, 0) + '</span></div>';
    };
    return '<div class="pnl-h"><h3>拜訪摘要</h3><button class="btn sm" data-co-act="brief">產出拜訪摘要</button></div><div class="pnl-b">' +
      '<h4>' + esc(c.name) + '</h4><div class="meta">' + esc(c.industry) + '・每月 ' + c.payday + ' 日發薪・承辦 ' + esc(RM_BRANCH[rmName]) + ' ' + esc(rmName) + '</div>' +
      '<dl class="dl"><dt>員工薪轉戶</dt><dd>' + int(c.payroll_accounts) + ' 人</dd><dt>已參加馬拉松</dt><dd>' + int(c.participants) + ' 人（' + pct(c.participation, 0) + '）</dd>' +
      '<dt>每月薪轉入帳</dt><dd>約 ' + wan(inflow) + ' 萬元</dd><dt>平均每站存入</dt><dd>' + int(c.avg_per_station) + ' 元</dd></dl>' +
      '<div class="co-compare"><div class="sm" style="font-size:12px;color:var(--ops-muted)">員工 72 小時薪轉留存率</div>' +
      bar('導入前', c.retention_72h_before, '#A9B4C2') + bar('導入後', c.retention_72h, '#C82B24') + '</div>' +
      '<h4 style="font-size:13px;margin-bottom:6px">拜訪話題</h4><ul class="talk">' +
      '<li>已參加的員工平均每站存 ' + int(c.avg_per_station) + ' 元，跑完 24 站約可存 ' + (c.avg_per_station * 24 / 10000).toFixed(1) + ' 萬元。</li>' +
      '<li>還有 ' + int(c.invitable) + ' 位員工未參加，可請人資在薪資單附上報名連結。</li>' +
      '<li>可討論企業每站加碼（例如 100 元）作為員工福利。</li>' + coSurveyTalk(c) + '</ul></div>';
  }
  function coSurveyTalk(co) {
    var list = S.cases.filter(function (c) { return c.co.id === co.id && c.survey; });
    if (list.length < 3) return '';
    var top = function (key) {
      var m = {}; list.forEach(function (c) { m[c.survey[key]] = (m[c.survey[key]] || 0) + 1; });
      var k = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; })[0];
      return { k: k, p: m[k] / list.length };
    };
    var g = top('goal'), b = top('barrier');
    return '<li>員工最想存「' + esc(SV.goal[g.k]) + '」，最大的敵人是「' + esc(SV.barrier[b.k]) + '」，可據此設計福利儲蓄方案（名單樣本 ' + list.length + ' 人）。</li>';
  }
  function bindCompanies() {
    $('#page-companies').addEventListener('click', function (e) {
      var tr = e.target.closest('tr[data-co]');
      if (tr) { S.coSel = tr.getAttribute('data-co'); renderCompanies(); return; }
      if (e.target.closest('[data-co-act="brief"]')) {
        var c = S.ops.companies.filter(function (x) { return x.id === S.coSel; })[0];
        audit('產出企業拜訪摘要：' + c.name, 1);
        toast('已產出「' + c.name + '」拜訪摘要（示範）');
        renderGovernance();
      }
    });
  }

  /* ================= 補給站成效 ================= */
  function renderSupply() {
    var rows = S.ops.supply_stations.slice().sort(function (a, b) {
      return (b.next_station_played - b.next_station_not_played) - (a.next_station_played - a.next_station_not_played);
    });
    var players = rows.reduce(function (s, r) { return s + r.players; }, 0);
    var h = [];
    h.push(pageHead('補給站成效', '8 款小遊戲・2026 年 11 月・對象為馬拉松參加者'));
    h.push('<div class="pnl" style="margin-bottom:16px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>補給站</th><th>對應主題</th><th class="r">遊玩人數</th><th class="r">完成率</th>' +
      '<th class="r">平均星數</th><th class="r">下一站留存：玩過</th><th class="r">沒玩過</th><th class="r">差異</th></tr></thead><tbody>');
    rows.forEach(function (r) {
      h.push('<tr><td><b>' + esc(r.name) + '</b></td><td>' + esc(r.island) + '</td><td class="r">' + int(r.players) + '</td><td class="r">' + pct(r.completion, 0) +
        '</td><td class="r">' + r.avg_stars.toFixed(1) + ' / 3</td><td class="r">' + pct(r.next_station_played, 0) + '</td><td class="r">' + pct(r.next_station_not_played, 0) +
        '</td><td class="r up">+' + ((r.next_station_played - r.next_station_not_played) * 100).toFixed(0) + ' 百分點</td></tr>');
    });
    h.push('<tr><td><b>合計</b></td><td></td><td class="r"><b>' + int(players) + '</b></td><td colspan="5" class="sm">人次；同一人可玩多款</td></tr>');
    h.push('</tbody></table></div></div>');
    h.push('<div class="grid g-2-1"><div class="pnl"><div class="pnl-h"><h3>玩過 vs 沒玩過：下一站仍有分帳的比例</h3>' +
      '<div class="legend"><span><i class="dotk" style="background:#C82B24"></i>玩過</span><span><i class="dotk" style="background:#8A94A3"></i>沒玩過</span></div></div>' +
      '<div class="pnl-b" id="db-wrap">' + window.BankCharts.dumbbell(rows) + '</div></div>');
    var best = rows[0];
    h.push('<div class="pnl"><div class="pnl-h"><h3>怎麼解讀</h3></div><div class="pnl-b"><ul class="talk">' +
      '<li>差異最大：<b>' + esc(best.name) + '</b>（+' + ((best.next_station_played - best.next_station_not_played) * 100).toFixed(0) + ' 百分點），陪跑時優先推薦。</li>' +
      '<li>名單的「補給站推薦」依客戶目標與已完成站點自動帶入。</li>' +
      '<li>玩過的人本來就較積極，差異不等於因果；正式導入前需以 A/B 測試驗證。</li></ul></div></div></div>');
    var byKey = {}; S.ops.supply_stations.forEach(function (r) { byKey[r.name] = r; });
    h.push('<div class="pnl" style="margin-top:16px"><div class="pnl-h"><h3>依「存錢最大的敵人」推薦補給站</h3><span class="hint">來自首次參加問卷</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>存錢的敵人</th><th class="r">占填答者</th><th>優先推薦</th><th class="r">玩過的下一站留存</th></tr></thead><tbody>');
    S.survey.barriers.forEach(function (b) {
      var gname = GAMES[b.game], st = byKey[gname];
      h.push('<tr><td><b>' + esc(b.label) + '</b></td><td class="r">' + pct(b.share, 0) + '</td><td>' + esc(gname) + '</td><td class="r">' +
        (st ? pct(st.next_station_played, 0) + ' <span class="sm">（+' + ((st.next_station_played - st.next_station_not_played) * 100).toFixed(0) + '）</span>' : '—') + '</td></tr>');
    });
    h.push('</tbody></table></div></div>');
    $('#page-supply').innerHTML = h.join('');
    window.BankCharts.bindTips($('#db-wrap'));
  }

  /* ================= 跑者洞察（首次參加問卷 × 行為） ================= */
  function barList(items, color, sub) {
    var max = Math.max.apply(null, items.map(function (x) { return x.share; }));
    return items.map(function (x) {
      return '<div class="funnel-row ins-row"><div>' + esc(x.label) + '</div><div class="fb"><i style="width:' + (x.share / max * 100).toFixed(1) + '%;background:' + color + '"></i></div>' +
        '<div class="n">' + pct(x.share, 0) + '</div><div class="c">' + (sub ? sub(x) : '') + '</div></div>';
    }).join('');
  }
  function renderInsights() {
    var sv = S.survey, n = sv.participants * sv.completion;
    var h = [];
    h.push(pageHead('跑者洞察', '首次參加時的跑者檔案問卷・' + sv.period.replace('-', ' 年 ') + ' 月・填答 ' + int(n) + ' 人'));
    h.push('<div class="strip" style="border-left-color:var(--info)"><b>為什麼要問：</b>新跑者還沒有行為資料（冷啟動），先用 7 題問卷了解「為什麼存、為什麼存不下」，再由實際行為接手。</div>');

    h.push('<div class="kpis ins-kpis">');
    h.push(kpi('跑者檔案完成率', pct(sv.completion, 0), int(n) + ' 人', '另有 ' + pct(sv.skipped_any, 0) + ' 略過部分題目'));
    var topG = sv.goals.slice().sort(function (a, b) { return b.share - a.share; })[0];
    var topB = sv.barriers[0];
    h.push(kpi('最多人想存', topG.label, pct(topG.share, 0), '理財動機第一名'));
    h.push(kpi('最大的存錢敵人', topB.label, pct(topB.share, 0), '補給站優先強化'));
    var big = sv.gap_bands[sv.gap_bands.length - 1];
    h.push(kpi('自評落差 ≥10 個百分點', pct(big.share, 0), '的跑者', '6 個月放棄 ' + pct(big.dropout, 0)));
    h.push('</div>');

    h.push('<div class="grid g-1-1">');
    h.push('<div class="pnl"><div class="pnl-h"><h3>想存的目標</h3><span class="hint">右欄：72 小時留存</span></div><div class="pnl-b">' +
      barList(sv.goals, '#C82B24', function (x) { return pct(x.r72, 0); }) +
      '<p class="note">未填問卷者 72 小時留存 ' + pct(sv.no_survey.r72, 0) + '。「先養成習慣」的人最需要陪跑。</p></div></div>');
    h.push('<div class="pnl"><div class="pnl-h"><h3>存錢最大的敵人</h3><span class="hint">右欄：推薦補給站</span></div><div class="pnl-b">' +
      barList(sv.barriers, '#5C6B80', function (x) { return '<span class="sm">' + esc(GAMES[x.game]) + '</span>'; }) + '</div></div>');
    h.push('</div>');

    h.push('<div class="pnl" style="margin-bottom:16px"><div class="pnl-h"><h3>不同目標的資金留存</h3>' +
      '<div class="legend"><span><i class="dotk" style="background:#C82B24"></i>72 小時</span><span><i class="dotk" style="background:#A9B4C2"></i>30 天</span></div></div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>目標</th><th class="r">占填答者</th><th style="width:46%">留存率</th><th class="r">72 小時</th><th class="r">30 天</th></tr></thead><tbody>');
    sv.goals.concat([{ label: sv.no_survey.label, share: null, r72: sv.no_survey.r72, r30: sv.no_survey.r30 }]).forEach(function (g) {
      h.push('<tr><td><b>' + esc(g.label) + '</b></td><td class="r">' + (g.share == null ? '—' : pct(g.share, 0)) + '</td><td>' +
        '<div class="ins-dbar"><i style="width:' + (g.r72 * 100) + '%;background:#C82B24"></i></div><div class="ins-dbar"><i style="width:' + (g.r30 * 100) + '%;background:#A9B4C2"></i></div></td>' +
        '<td class="r">' + pct(g.r72, 0) + '</td><td class="r">' + pct(g.r30, 0) + '</td></tr>');
    });
    h.push('</tbody></table></div></div>');

    h.push('<div class="pnl" style="margin-bottom:16px"><div class="pnl-h"><h3>初始跑者類型 → 參加 3 個月後的實際類型</h3><span class="hint">問卷規則分群（尚未經機器學習驗證）</span></div>' +
      '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>初始類型（問卷）</th><th class="r">占填答者</th><th class="r">→ 穩定型</th><th class="r">→ 衝刺後停滯</th><th class="r">→ 落後追趕</th><th class="r">6 個月放棄</th><th>起跑策略</th></tr></thead><tbody>');
    sv.init_types.forEach(function (t) {
      var cell = function (v) { return '<td class="r"><span class="ins-heat" style="background:rgba(200,43,36,' + (v * 0.55).toFixed(2) + ')">' + pct(v, 0) + '</span></td>'; };
      h.push('<tr><td class="nowrap"><b>' + esc(t.label) + '</b></td><td class="r">' + pct(t.share, 0) + '</td>' + cell(t.to.stable) + cell(t.to.sprint_stall) + cell(t.to.catch_up) +
        '<td class="r">' + pct(t.dropout, 0) + '</td><td>' + esc(t.strategy) + '</td></tr>');
    });
    h.push('</tbody></table></div><div class="pnl-b"><p class="note" style="margin:0">問卷分群在「剛加入」時就能用；行為分群要累積幾站才準。兩者並存：前者決定起跑配速，後者接手陪跑。</p></div></div>');

    var gl = S.cases.filter(function (c) { return c.survey; }).sort(function (a, b) { return b.gap - a.gap; }).slice(0, 6);
    h.push('<div class="grid g-1-1"><div class="pnl"><div class="pnl-h"><h3>自評 vs 實際：預期落差</h3><span class="hint">落差 = 想存比例 − 實際比例</span></div><div class="pnl-b">' +
      barList(sv.gap_bands, '#B7791F', function (x) { return '放棄 ' + pct(x.dropout, 0); }) +
      '<p class="note">落差越大越容易放棄。建議先關心原因、調低配速，而不是要求追上原目標。</p></div></div>');
    h.push('<div class="pnl"><div class="pnl-h"><h3>落差最大的名單客戶</h3><a class="hint" href="#watchlist">預警名單 →</a></div><div class="tbl-wrap"><table class="tbl compact"><thead><tr><th>客戶</th><th class="r">想存</th><th class="r">實際</th><th class="r">落差</th><th>跳站風險</th></tr></thead><tbody>');
    gl.forEach(function (c) {
      h.push('<tr class="clickable" data-uid="' + c.uid + '"><td><b>' + esc(c.name) + '</b><div class="sm">' + esc(INIT_TYPE[c.survey.type]) + '</div></td><td class="r">' + c.survey.pace + '%</td><td class="r">' +
        Math.round(c.actualShare * 100) + '%</td><td class="r"><b>' + c.gap + '</b></td><td>' + riskTag(c.tier, c.score) + '</td></tr>');
    });
    h.push('</tbody></table></div></div></div>');

    $('#page-insights').innerHTML = h.join('');
  }
  function bindInsights() {
    $('#page-insights').addEventListener('click', function (e) {
      var tr = e.target.closest('tr[data-uid]');
      if (tr) openDrawer(tr.getAttribute('data-uid'));
    });
  }

  /* ================= 模型與治理 ================= */
  function renderGovernance() {
    var mc = S.ops.model_card;
    var m = S.metrics;
    var g30 = (m.gain || []).filter(function (g) { return Math.abs(g.pct_contacted - 0.3) < 1e-6; })[0] || { pct_captured: 0 };
    var nonConsent = S.cases.filter(function (c) { return !c.consent; }).length;
    var h = [];
    h.push(pageHead('模型與治理', '配速員模型卡、成效、治理檢核與稽核紀錄'));

    h.push('<div class="grid g-1-1"><div class="pnl"><div class="pnl-h"><h3>模型卡</h3>' + tag('上線中', 'green') + '</div><div class="pnl-b"><dl class="dl">' +
      '<dt>名稱</dt><dd>' + esc(mc.name) + '</dd>' +
      '<dt>用途</dt><dd>找出發薪日前可能跳站的參加者，安排陪跑（調低配速、提醒、補給站）</dd>' +
      '<dt>預測目標</dt><dd>未來 6 個月內放棄馬拉松的機率；名單依下一個發薪日排序作為跳站預警</dd>' +
      '<dt>資料</dt><dd>合成資料 ' + int(mc.training_rows) + ' 人；上線版只用 App 行為（分帳、使用天數、補給站），不用性別、年齡。跑者檔案問卷特徵仍在實驗（見下方）</dd>' +
      '<dt>使用模型</dt><dd>校準邏輯斯迴歸（可在前端逐項解釋原因）</dd>' +
      '<dt>版本／上線日</dt><dd>' + esc(mc.version) + '／' + esc(mc.launch_date.replace(/-/g, '/')) + '</dd>' +
      '<dt>負責單位</dt><dd>' + esc(mc.owner) + '</dd>' +
      '<dt>獨立驗證</dt><dd>' + esc(mc.validator) + '</dd>' +
      '<dt>下次重新驗證</dt><dd>' + esc(mc.next_revalidation.replace(/-/g, '/')) + '</dd></dl></div></div>');

    h.push('<div class="pnl"><div class="pnl-h"><h3>成效</h3><span class="hint">測試集 ' + int(m.n_test) + ' 人</span></div><div class="pnl-b"><div class="gain-line">' +
      '<div style="flex:1 1 200px" class="big">優先陪跑風險最高的 <b>30%</b> 名單，<br>可涵蓋 <b>' + pct(g30.pct_captured, 0) + '</b> 之後會放棄的人。' +
      '<p class="note">隨機挑 30% 只能涵蓋約 30%。</p></div>' +
      '<div style="flex:0 1 280px">' + window.BankCharts.gainCurve(m.gain, 0.3) + '<div class="legend" style="justify-content:center"><span>橫軸：陪跑名單比例・縱軸：涵蓋會放棄者</span></div></div></div></div>');
    h.push('</div></div>');
    h.push('<div class="pnl" style="margin-bottom:16px">' + techBlock() + '</div>');

    h.push('<div class="pnl" style="margin-bottom:16px"><div class="pnl-h"><h3>三種跑者與陪跑策略</h3><span class="hint">依前 12 站的分帳與使用行為分群</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>跑者類型</th><th class="r">占參加者</th><th class="r">6 個月內放棄比例</th><th>陪跑策略</th></tr></thead><tbody>');
    (S.clusters.clusters || []).forEach(function (c) {
      var t = RUNNER_TYPE[c.key] || { name: c.name, strategy: '' };
      h.push('<tr><td class="nowrap"><b>' + esc(t.name) + '</b></td><td class="r">' + pct(c.share, 0) + '</td><td class="r">' + pct(c.dropout_rate, 0) + '</td><td>' + esc(t.strategy) + '</td></tr>');
    });
    h.push('</tbody></table></div></div>');

    var bm = (m.models || []).filter(function (x) { return x.id === 'lr_cal'; })[0] || {};
    h.push('<div class="grid g-1-1"><div class="pnl"><div class="pnl-h"><h3>問卷有沒有幫上忙？（消融實驗）</h3>' + tag('實驗中', 'amber') + '</div><div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>模型版本</th><th>使用資料</th><th class="r">PR-AUC</th><th class="r">ROC-AUC</th><th class="r">涵蓋率@30%</th></tr></thead><tbody>' +
      '<tr><td><b>A</b></td><td>只用問卷</td><td class="r muted">待實測</td><td class="r muted">待實測</td><td class="r muted">待實測</td></tr>' +
      '<tr><td><b>B</b> ' + tag('上線', 'green') + '</td><td>只用行為</td><td class="r">' + (bm.pr_auc || 0).toFixed(3) + '</td><td class="r">' + (bm.roc_auc || 0).toFixed(3) + '</td><td class="r">' + pct(g30.pct_captured, 0) + '</td></tr>' +
      '<tr><td><b>C</b></td><td>問卷＋行為</td><td class="r muted">待實測</td><td class="r muted">待實測</td><td class="r muted">待實測</td></tr>' +
      '</tbody></table></div><div class="pnl-b"><p class="note" style="margin:0">三個版本用同一個預測時點、同一批測試對象比較；累積 3 個月問卷資料後實測。C 沒有明顯勝過 B，就不把問卷放進模型。</p></div></div>');
    h.push('<div class="pnl"><div class="pnl-h"><h3>跑者檔案：每一題的用途</h3><span class="hint">沒有用途的題目就不問</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>題目</th><th>資料欄位</th><th>用途</th></tr></thead><tbody>');
    SURVEY_USE.forEach(function (r) { h.push('<tr><td class="nowrap"><b>' + esc(r[0]) + '</b></td><td class="nowrap num">' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>'); });
    h.push('</tbody></table></div><div class="pnl-b"><p class="note" style="margin:0">刻意不問：年齡、性別、精確薪資、婚姻、資產與負債。</p></div></div></div>');

    var checks = [
      ['ok', '用途限制 D020', '風險分數只用於陪跑；名單頁與推播文案皆不得帶入產品或優惠', '已落實'],
      ['ok', '客戶同意陪跑', '只對同意「陪跑服務」者主動聯繫；本期 ' + nonConsent + ' 位未同意者僅於 App 內提示', '已落實'],
      ['ok', '個資去識別化與遮罩', '名單姓名、身分證字號遮罩顯示；匯出僅提供遮罩版', '已落實'],
      ['ok', '不使用敏感特徵（公平性）', '模型不含性別、年齡、居住地；每月檢視各類跑者的陪跑觸及率', '已落實'],
      ['ok', '問卷自願、不換點數', '300 Point 在參加時就發放；問卷每題可略過，未填者權益相同', '已落實'],
      ['ok', '人工覆核後才發送', '推播與配速調整須由送件人以外的主管覆核', '已落實'],
      ['warn', '模型監控：分數分布漂移', '本月 PSI ' + mc.drift_psi.toFixed(2) + '（門檻 ' + mc.drift_threshold.toFixed(2) + '），超過門檻即暫停名單並重新驗證', '監控中']
    ];
    h.push('<div class="grid g-1-1"><div class="pnl"><div class="pnl-h"><h3>治理檢核</h3></div><ul class="checklist">');
    checks.forEach(function (c) {
      h.push('<li><span class="ck' + (c[0] === 'warn' ? ' warn' : '') + '" aria-hidden="true">' + (c[0] === 'warn' ? '!' : '✓') + '</span><div><div class="t">' + esc(c[1]) + '</div><div class="d">' + esc(c[2]) +
        '</div></div>' + tag(c[3], c[0] === 'warn' ? 'amber' : 'green') + '</li>');
    });
    h.push('</ul></div>');

    var fsc = [
      ['治理與問責', '數位金融處負責模型，風險管理處獨立驗證；所有操作留稽核紀錄'],
      ['以人為本', '分數只決定「誰先被陪跑」，是否聯繫由行員判斷；客戶可隨時婉拒'],
      ['隱私保護', '只用客戶同意範圍內的 App 行為資料；名單遮罩、不外流'],
      ['系統穩健與安全', '版本控管、上線前回測、漂移監控與一鍵停用名單'],
      ['透明可解釋', '每位客戶列出前 3 名原因；邏輯斯迴歸權重可逐項檢視'],
      ['公平與包容', '不使用敏感特徵；各類跑者的觸及率與婉拒率每月檢視']
    ];
    h.push('<div class="pnl"><div class="pnl-h"><h3>金管會「金融業運用人工智慧(AI)指引」對照</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>原則</th><th>本系統做法</th></tr></thead><tbody>');
    fsc.forEach(function (r) { h.push('<tr><td class="nowrap"><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td></tr>'); });
    h.push('</tbody></table></div></div></div>');

    var logs = auditAll();
    h.push('<div class="pnl"><div class="pnl-h"><h3>稽核紀錄</h3><div style="display:flex;gap:8px;align-items:center"><span class="hint">共 ' + logs.length + ' 筆</span>' +
      '<button class="btn sm" data-gv="reset">重設示範資料</button></div></div><div class="tbl-wrap"><table class="tbl audit"><thead><tr><th>時間</th><th>操作人</th><th>動作</th><th class="r">對象筆數</th></tr></thead><tbody>');
    logs.slice(0, 30).forEach(function (l) {
      h.push('<tr><td class="nowrap num">' + stamp(l.t) + '</td><td class="nowrap">' + esc(l.user) + (l.local ? ' ' + tag('本機', 'blue') : '') + '</td><td>' + esc(l.action) + '</td><td class="r">' + int(l.count) + '</td></tr>');
    });
    h.push('</tbody></table></div></div>');

    $('#page-governance').innerHTML = h.join('');
  }
  function techBlock() {
    var m = S.metrics, cl = S.clusters;
    var h = ['<details class="tech"><summary>技術指標（模型驗證用）</summary><div class="tech-b">'];
    h.push('<div class="kv"><span>測試集</span><b>' + int(m.n_test) + ' 人</b><span>放棄基準率</span><b>' + pct(m.base_rate, 1) + '</b><span>分群 Silhouette</span><b>' + cl.silhouette.toFixed(2) +
      '</b><span>分群 ARI</span><b>' + cl.ari_vs_archetype.toFixed(2) + '</b></div>');
    h.push('<div><h5>三模型比較</h5><div class="tbl-wrap"><table class="tbl"><thead><tr><th>模型</th><th class="r">PR-AUC</th><th class="r">95% 信賴區間</th><th class="r">ROC-AUC</th><th class="r">Brier</th></tr></thead><tbody>');
    m.models.forEach(function (x) {
      h.push('<tr><td>' + esc(x.label) + (x.id === 'lr_cal' ? ' ' + tag('上線', 'green') : '') + '</td><td class="r">' + x.pr_auc.toFixed(3) + '</td><td class="r nowrap">' + x.ci_lo.toFixed(3) + '–' + x.ci_hi.toFixed(3) +
        '</td><td class="r">' + x.roc_auc.toFixed(3) + '</td><td class="r">' + x.brier.toFixed(3) + '</td></tr>');
    });
    h.push('</tbody></table></div><p class="note">XGBoost 僅離線對照；上線採可解釋的校準邏輯斯迴歸。</p></div>');
    h.push('<div><h5>校準（預測 vs 實際放棄率，10 組）</h5><div class="tbl-wrap"><table class="tbl"><tbody><tr><th>預測</th>' +
      m.calibration.map(function (b) { return '<td class="r">' + pct(b.pred, 0) + '</td>'; }).join('') + '</tr><tr><th>實際</th>' +
      m.calibration.map(function (b) { return '<td class="r">' + pct(b.obs, 0) + '</td>'; }).join('') + '</tr></tbody></table></div></div>');
    h.push('</div></details>');
    return h.join('');
  }
  function bindGovernance() {
    $('#page-governance').addEventListener('click', function (e) {
      if (!e.target.closest('[data-gv="reset"]')) return;
      openModal('<div class="mh">重設示範資料</div><div class="mb">清除本機的案件狀態與稽核紀錄，回到初始合成資料。</div>' +
        '<div class="mf"><button class="btn" data-m="cancel">取消</button><button class="btn primary" data-m="ok">重設</button></div>', function () {
        localStorage.removeItem(LS_CASES);
        localStorage.removeItem(LS_AUDIT);
        S.wl.selected = {};
        buildCases();
        refreshAll();
        toast('已重設示範資料');
      });
    });
  }

  /* ================= 路由與角色 ================= */
  function refreshAll() {
    renderOverview();
    renderWatchlist();
    renderGovernance();
    if (S.drawerUid && S.drawerUid !== '__local') openDrawer(S.drawerUid);
  }
  function route() {
    var raw = (location.hash || '#overview').slice(1);
    var parts = raw.split('?');
    var page = ['overview', 'watchlist', 'companies', 'supply', 'insights', 'governance'].indexOf(parts[0]) >= 0 ? parts[0] : 'overview';
    if (page === 'watchlist' && parts[1]) {
      S.wl.pay = 'all'; S.wl.tier = 'all'; S.wl.co = 'all'; S.wl.status = 'all'; S.wl.page = 1;
      parts[1].split('&').forEach(function (kv) {
        var p = kv.split('=');
        if (Object.prototype.hasOwnProperty.call(S.wl, p[0])) S.wl[p[0]] = decodeURIComponent(p[1] || 'all');
      });
      renderWatchlist();
    }
    S.page = page;
    $$('.ops-page').forEach(function (s) { s.hidden = s.id !== 'page-' + page; });
    $$('.ops-nav-i').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-page') === page); });
    document.title = $('#page-' + page).getAttribute('data-title') + '｜彰銀 薪轉留存營運台（概念原型）';
    closeDrawer();
    window.scrollTo(0, 0);
  }
  function bindRole() {
    var sel = $('#role-select');
    sel.value = S.role;
    sel.addEventListener('change', function () {
      S.role = sel.value;
      writeLS(LS_ROLE, S.role);
      S.wl.selected = {};
      S.wl.page = 1;
      refreshAll();
      toast('已切換為「' + role().label + '」視角');
    });
  }

  function load(name) {
    return fetch('assets/ml/' + name, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(name + ' ' + r.status);
      return r.json();
    });
  }

  function init() {
    S.role = ROLES[readLS(LS_ROLE, 'mgr')] ? readLS(LS_ROLE, 'mgr') : 'mgr';
    Promise.all([load('bank_ops.json'), load('metrics.json'), load('clusters.json'), load('model_lr.json'), load('sample_profiles.json'), load('runner_survey.json')])
      .then(function (res) {
        S.ops = res[0]; S.metrics = res[1]; S.clusters = res[2]; S.model = res[3]; S.profiles = res[4].profiles || []; S.survey = res[5];
        var bm = String(S.ops.data_batch || '').match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
        if (bm) $('#data-batch').textContent = bm[1] + '/' + bm[2] + '/' + bm[3] + ' ' + bm[4] + ':' + bm[5];
        buildCases();
        S.local = evaluateLocalRunner();
        renderOverview();
        renderWatchlist();
        renderCompanies();
        renderSupply();
        renderInsights();
        renderGovernance();
        bindWatchlist();
        bindDrawer();
        bindCompanies();
        bindInsights();
        bindGovernance();
        bindRole();
        window.addEventListener('hashchange', route);
        window.addEventListener('storage', function (e) {
          if (e.key === 'shibao-v1' || e.key === 'sb_marathon_saved_plans_v1') { S.local = evaluateLocalRunner(); renderWatchlist(); }
        });
        route();
      })
      .catch(function (err) {
        console.error(err);
        $('#ops-main').innerHTML = '<div class="pnl"><div class="empty">資料載入失敗，請以本機伺服器開啟（python3 -m http.server）。</div></div>';
      });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
