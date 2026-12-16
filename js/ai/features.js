/**
 * js/ai/features.js: Marathon dropout feature extraction from ledger, quest, consent, and plan.
 * Parity implementation with ml/features.py (dropout_features).
 * UMD module: works in Node.js (via require) and browser (via window.AIFeatures).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AIFeatures = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ONE_DAY_MS = 86400000;

  var SCENARIOS = ['wealth', 'travel', 'house', 'car'];

  var SCENARIO_ROUTES = {
    wealth: ['savings', 'credit', 'invest', 'loan'],
    travel: ['savings', 'insure', 'fx', 'credit'],
    house: ['savings', 'loan', 'insure', 'trust'],
    car: ['savings', 'loan', 'insure', 'payment']
  };

  function parseUtcDay(val) {
    if (val === null || val === undefined) return null;
    if (typeof val === 'number') {
      if (isNaN(val) || !isFinite(val)) return null;
      return Math.floor(val / ONE_DAY_MS);
    }
    if (val instanceof Date) {
      var ms = val.getTime();
      return isNaN(ms) ? null : Math.floor(ms / ONE_DAY_MS);
    }
    var s = String(val).trim();
    if (!s) return null;
    var datePart = s.slice(0, 10);
    var parts = datePart.split('-');
    if (parts.length === 3) {
      var y = parseInt(parts[0], 10);
      var m = parseInt(parts[1], 10);
      var d = parseInt(parts[2], 10);
      if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
        return Math.floor(Date.UTC(y, m - 1, d) / ONE_DAY_MS);
      }
    }
    return null;
  }

  function clip(val, lo, hi) {
    return Math.max(lo, Math.min(hi, val));
  }

  function round6(val) {
    return Math.round(val * 1e6) / 1e6;
  }

  /**
   * Compute the 14 marathon dropout features matching ml/features.py dropout_features().
   * @param {Object} input
   * @param {Object} input.ledger  { entries: [...], budgets: { cat: amount } }
   * @param {Object} input.quest   { scenario, modules: { 'scenario:island': { done, quiz, t } } }
   * @param {Object} input.consent { service: boolean }
   * @param {Object} input.plan    { monthlySavingsTarget, totalMonths, scenario, startDate }
   * @param {string|number|Date} [input.now]
   * @returns {Object}
   */
  function dropoutFeatures(input) {
    input = input || {};
    var ledger = input.ledger || {};
    var quest = input.quest || {};
    var consent = input.consent || {};
    var plan = input.plan || {};

    var scenario = plan.scenario || quest.scenario || 'wealth';
    if (!SCENARIO_ROUTES[scenario]) {
      scenario = 'wealth';
    }

    var monthlyTarget = Number(plan.monthlySavingsTarget || 0);
    if (isNaN(monthlyTarget)) monthlyTarget = 0;

    var totalMonths = (plan.totalMonths !== null && plan.totalMonths !== undefined)
      ? parseInt(plan.totalMonths, 10)
      : 12;
    if (isNaN(totalMonths)) totalMonths = 12;

    var startDay = parseUtcDay(plan.startDate);
    if (startDay === null) startDay = 0;

    var nowDay = parseUtcDay(input.now);
    if (nowDay === null) nowDay = startDay + 60;

    var snapDay = Math.min(nowDay, startDay + 60);
    if (snapDay < startDay) snapDay = startDay;

    var entries = Array.isArray(ledger.entries) ? ledger.entries : [];
    var m1Days = {};
    var m2Days = {};
    var m1Income = 0.0;
    var m1Expense = 0.0;
    var m2Income = 0.0;
    var m2Expense = 0.0;
    var lastEntryDay = null;

    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i];
      if (!entry || typeof entry !== 'object') continue;

      var entryDay = parseUtcDay(entry.date);
      if (entryDay === null) entryDay = parseUtcDay(entry.t);
      if (entryDay === null) continue;

      var offset = entryDay - startDay;
      if (offset < 0 || offset >= 60 || entryDay > snapDay) continue;

      if (lastEntryDay === null || entryDay > lastEntryDay) {
        lastEntryDay = entryDay;
      }

      var amt = Number(entry.amount || 0);
      if (isNaN(amt)) amt = 0;
      var etype = entry.type;

      if (offset < 30) {
        m1Days[entryDay] = true;
        if (etype === 'income') m1Income += amt;
        else if (etype === 'expense') m1Expense += amt;
      } else {
        m2Days[entryDay] = true;
        if (etype === 'income') m2Income += amt;
        else if (etype === 'expense') m2Expense += amt;
      }
    }

    var logDaysM1 = Object.keys(m1Days).length;
    var logDaysM2 = Object.keys(m2Days).length;
    var balM1 = m1Income - m1Expense;
    var balM2 = m2Income - m2Expense;

    // 有發薪日自動轉存紀錄時，每段的存款改看實際轉進目標專戶的金額（與 ml/features.py 一致）
    if (Array.isArray(input.deposits)) {
      balM1 = 0.0;
      balM2 = 0.0;
      for (var di = 0; di < input.deposits.length; di++) {
        var dep = input.deposits[di];
        if (!dep || typeof dep !== 'object') continue;
        var depDay = parseUtcDay(dep.date);
        if (depDay === null) continue;
        var depOff = depDay - startDay;
        if (depOff < 0 || depOff >= 60 || depDay > snapDay) continue;
        var depAmt = Number(dep.amount || 0);
        if (isNaN(depAmt)) depAmt = 0;
        if (depOff < 30) balM1 += depAmt;
        else balM2 += depAmt;
      }
    }

    var hitM1 = (monthlyTarget > 0 && balM1 >= monthlyTarget) ? 1 : 0;
    var hitM2 = (monthlyTarget > 0 && balM2 >= monthlyTarget) ? 1 : 0;

    var saveRatioM1 = monthlyTarget > 0 ? clip(balM1 / monthlyTarget, -1.0, 3.0) : 0.0;
    var saveRatioM2 = monthlyTarget > 0 ? clip(balM2 / monthlyTarget, -1.0, 3.0) : 0.0;
    var saveSlope = saveRatioM2 - saveRatioM1;

    var daysSinceLastLog = (lastEntryDay === null)
      ? 60
      : Math.floor(clip(snapDay - lastEntryDay, 0, 60));

    var budgets = ledger.budgets;
    var hasBudget = 0;
    if (budgets && typeof budgets === 'object') {
      var bKeys = Object.keys(budgets);
      for (var b = 0; b < bKeys.length; b++) {
        var bVal = budgets[bKeys[b]];
        if (typeof bVal === 'number' && !isNaN(bVal) && bVal > 0) {
          hasBudget = 1;
          break;
        }
      }
    }

    var route = SCENARIO_ROUTES[scenario];
    var mainKeySet = {};
    for (var r = 0; r < route.length; r++) {
      mainKeySet[scenario + ':' + route[r]] = true;
    }

    var cutoffMs = (nowDay >= startDay + 60)
      ? (snapDay * ONE_DAY_MS)
      : ((snapDay + 1) * ONE_DAY_MS);

    var modules = quest.modules;
    var mainModulesDone = 0;
    var quizSum = 0.0;
    var quizCount = 0;

    if (modules && typeof modules === 'object') {
      var mKeys = Object.keys(modules);
      for (var k = 0; k < mKeys.length; k++) {
        var key = mKeys[k];
        var mod = modules[key];
        if (!mod || typeof mod !== 'object') continue;

        if (typeof mod.t === 'number' && !isNaN(mod.t) && isFinite(mod.t)) {
          if (mod.t >= cutoffMs) continue;
        }

        if (mainKeySet[key] && Boolean(mod.done)) {
          mainModulesDone++;
        }

        if (typeof mod.quiz === 'number' && !isNaN(mod.quiz) && isFinite(mod.quiz)) {
          quizSum += mod.quiz;
          quizCount++;
        }
      }
    }

    var quizAvg = quizCount > 0 ? (quizSum / quizCount) : 0.0;
    var consentService = Boolean(consent.service) ? 1 : 0;

    return {
      log_days_m1: logDaysM1,
      log_days_m2: logDaysM2,
      hit_m1: hitM1,
      hit_m2: hitM2,
      save_ratio_m1: round6(saveRatioM1),
      save_ratio_m2: round6(saveRatioM2),
      save_slope: round6(saveSlope),
      days_since_last_log: daysSinceLastLog,
      main_modules_done: mainModulesDone,
      quiz_avg: round6(quizAvg),
      has_budget: hasBudget,
      consent_service: consentService,
      target_months: totalMonths,
      scenario: scenario
    };
  }

  return {
    ONE_DAY_MS: ONE_DAY_MS,
    SCENARIOS: SCENARIOS,
    SCENARIO_ROUTES: SCENARIO_ROUTES,
    dropoutFeatures: dropoutFeatures,
    dropout_features: dropoutFeatures
  };
}));
