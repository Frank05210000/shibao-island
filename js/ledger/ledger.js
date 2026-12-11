/* 柴寶島 — 記帳唯讀查詢（SB.ledger）。狀態寫入只在 js/core.js（SB.addLedgerEntry / SB.removeLedgerEntry / SB.setLedgerBudget） */
(function () {
  'use strict';
  const SB = window.SB = window.SB || {};

  const EXPENSE_CATS = [
    { id: 'food', label: '餐飲', icon: '🍱' },
    { id: 'transport', label: '交通', icon: '🚌' },
    { id: 'shopping', label: '購物', icon: '🛍️' },
    { id: 'fun', label: '娛樂', icon: '🎮' },
    { id: 'housing', label: '居住', icon: '🏠' },
    { id: 'medical', label: '醫療', icon: '💊' },
    { id: 'study', label: '學習', icon: '📚' },
    { id: 'other', label: '其他', icon: '🧩' },
  ];
  const INCOME_CATS = [
    { id: 'salary', label: '薪資', icon: '💼' },
    { id: 'bonus', label: '獎金', icon: '🎁' },
    { id: 'allowance', label: '零用', icon: '🪙' },
    { id: 'other_in', label: '其他', icon: '🧩' },
  ];
  const PAYS = [{ id: 'cash', label: '現金' }, { id: 'card', label: '信用卡' }, { id: 'other', label: '其他' }];
  const CAT = {};
  EXPENSE_CATS.concat(INCOME_CATS).forEach((c) => { CAT[c.id] = c; });

  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = (now) => ymd(now ? new Date(now) : new Date());
  const ymOf = (date) => String(date).slice(0, 7);
  const thisYm = (now) => ymOf(today(now));
  /** 'YYYY-MM' 加減月份 */
  function shiftYm(ym, k) {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1 + k, 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  }
  /** 一個月至少記帳這麼多天，結餘才算數；記太少的月份，支出沒記到會讓結餘虛高 */
  const MIN_LOG_DAYS = 10;
  const dayNum = (date) => Math.round(new Date(date + 'T00:00:00').getTime() / 86400000);

  const st = () => (SB.state && SB.state.ledger) || { entries: [], budgets: {} };
  const entries = () => st().entries || [];

  function month(ym, now) {
    ym = ym || thisYm(now);
    let income = 0, expense = 0;
    const days = new Set();
    entries().forEach((e) => {
      if (ymOf(e.date) !== ym) return;
      if (e.type === 'income') income += e.amount; else expense += e.amount;
      days.add(e.date);
    });
    return { ym, income, expense, balance: income - expense, logDays: days.size, count: entries().filter((e) => ymOf(e.date) === ym).length };
  }

  function byCategory(ym, type, now) {
    ym = ym || thisYm(now);
    type = type || 'expense';
    const sum = {};
    entries().forEach((e) => {
      if (ymOf(e.date) !== ym || e.type !== type) return;
      sum[e.cat] = (sum[e.cat] || 0) + e.amount;
    });
    const total = Object.values(sum).reduce((a, b) => a + b, 0);
    return Object.keys(sum)
      .map((id) => ({ id, label: (CAT[id] || CAT.other).label, icon: (CAT[id] || CAT.other).icon, amount: sum[id], pct: total ? sum[id] / total : 0 }))
      .sort((a, b) => b.amount - a.amount);
  }

  function trend(n, now) {
    n = n || 6;
    const end = thisYm(now);
    const out = [];
    for (let i = n - 1; i >= 0; i--) out.push(month(shiftYm(end, -i)));
    return out;
  }

  const recent = (n) => entries().slice().sort((a, b) => (b.date === a.date ? (b.t || 0) - (a.t || 0) : b.date < a.date ? -1 : 1)).slice(0, n || 10);

  function budgetStatus(ym, now) {
    const b = st().budgets || {};
    const spent = {};
    byCategory(ym, 'expense', now).forEach((c) => { spent[c.id] = c.amount; });
    return Object.keys(b).filter((id) => b[id] > 0).map((id) => ({
      id, label: (CAT[id] || CAT.other).label, icon: (CAT[id] || CAT.other).icon,
      budget: b[id], spent: spent[id] || 0, pct: (spent[id] || 0) / b[id], over: (spent[id] || 0) > b[id],
    }));
  }

  /** 連續記帳天數：今天或昨天有記才算延續 */
  function streak(now) {
    const set = new Set(entries().map((e) => e.date));
    let d = dayNum(today(now));
    if (!set.has(today(now))) d -= 1;
    let n = 0;
    for (;;) {
      const dt = new Date(d * 86400000);
      const key = dt.getUTCFullYear() + '-' + pad(dt.getUTCMonth() + 1) + '-' + pad(dt.getUTCDate());
      if (!set.has(key)) break;
      n++; d--;
    }
    return n;
  }

  /**
   * 計畫進度：從計畫開始月（plan.startDate 或第一筆記帳的月份）起，逐月結餘累積。
   * plan: { targetAmount, monthlySavingsTarget, totalMonths, startDate?, savedAmount? }
   */
  function planProgress(plan, now) {
    plan = plan || {};
    const target = Number(plan.targetAmount) || 0;
    const monthly = Number(plan.monthlySavingsTarget) || 0;
    const base = Number(plan.savedAmount) || 0;
    const first = entries().reduce((m, e) => (!m || e.date < m ? e.date : m), null);
    const startYm = plan.startDate ? ymOf(plan.startDate) : first ? ymOf(first) : thisYm(now);
    const endYm = thisYm(now);
    const months = [];
    for (let ym = startYm; ym <= endYm && months.length < 120; ym = shiftYm(ym, 1)) {
      const m = month(ym);
      const enough = m.logDays >= MIN_LOG_DAYS;
      const hit = enough && monthly > 0 && m.balance >= monthly;
      months.push({ ym, balance: m.balance, logDays: m.logDays, hit, status: !enough ? 'insufficient' : hit ? 'hit' : 'miss', current: ym === endYm });
    }
    const saved = base + months.reduce((a, m) => a + Math.max(0, m.balance), 0);
    const done = months.filter((m) => !m.current);
    let consecutiveHitMonths = 0;
    for (let i = done.length - 1; i >= 0 && done[i].hit; i--) consecutiveHitMonths++;
    const last3 = (done.length ? done : months).slice(-3);
    const avg = last3.length ? last3.reduce((a, m) => a + m.balance, 0) / last3.length : 0;
    const remain = Math.max(0, target - saved);
    const etaMonths = remain === 0 ? 0 : avg > 0 ? Math.ceil(remain / avg) : null;
    const planEta = remain === 0 ? 0 : monthly > 0 ? Math.ceil(remain / monthly) : null;
    return {
      target, monthly, saved, remain, pct: target ? Math.min(1, saved / target) : 0,
      months, hitMonths: done.filter((m) => m.hit).length, consecutiveHitMonths, closedMonths: done.length,
      insufficientMonths: done.filter((m) => m.status === 'insufficient').length,
      avgBalance: Math.round(avg), etaMonths, planEta, startYm,
    };
  }

  /** 每月多存 extra 元，預計月數 */
  function etaWith(plan, monthlyAmount, now) {
    const p = planProgress(plan, now);
    if (p.remain === 0) return 0;
    return monthlyAmount > 0 ? Math.ceil(p.remain / monthlyAmount) : null;
  }

  /** 本機快速輸入解析：「午餐 120」「薪水 35000」「計程車280」。不呼叫任何 LLM。 */
  const KEYWORDS = [
    ['salary', 'income', /薪水|薪資|月薪|工資|打工/],
    ['bonus', 'income', /獎金|年終|分紅|紅包/],
    ['allowance', 'income', /零用|生活費/],
    ['food', 'expense', /早餐|午餐|晚餐|宵夜|飲料|咖啡|便當|餐|吃|奶茶|超商/],
    ['transport', 'expense', /捷運|公車|計程車|高鐵|火車|油錢|加油|停車|uber|交通|機票/i],
    ['shopping', 'expense', /衣服|鞋|網購|購物|日用|蝦皮|買/],
    ['fun', 'expense', /電影|遊戲|ktv|唱歌|演唱會|旅遊|娛樂|追劇|訂閱/i],
    ['housing', 'expense', /房租|租金|水費|電費|瓦斯|網路|管理費|房貸/],
    ['medical', 'expense', /看病|醫|藥|掛號|牙/],
    ['study', 'expense', /書|課程|學費|補習|文具/],
  ];
  function parseQuick(text) {
    const s = String(text || '').trim();
    const m = s.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(萬|千|k)?/i);
    if (!m) return null;
    let amount = parseFloat(m[1]);
    if (m[2] === '萬') amount *= 10000; else if (m[2] && /千|k/i.test(m[2])) amount *= 1000;
    amount = Math.round(amount);
    if (!(amount > 0)) return null;
    let cat = 'other', type = 'expense';
    for (const [c, t, re] of KEYWORDS) if (re.test(s)) { cat = c; type = t; break; }
    if (/收入|入帳|收到/.test(s) && type === 'expense' && cat === 'other') { type = 'income'; cat = 'other_in'; }
    const note = s.replace(m[0], '').replace(/元|塊|NT\$?|\$/gi, '').trim();
    return { type, cat, amount, note };
  }

  SB.ledger = {
    EXPENSE_CATS, INCOME_CATS, PAYS, MIN_LOG_DAYS, cat: (id) => CAT[id] || CAT.other,
    today, thisYm, shiftYm,
    entries, month, byCategory, trend, recent, budgetStatus, budgets: () => st().budgets || {},
    streak, planProgress, etaWith, parseQuick,
  };
})();
