/**
 * js/ai/explain.js: Explainability and D020 coaching action helpers for
 * Financial Marathon Dropout Prediction.
 * Mirrors ml/explain.py. Strictly coaching-only (zero financial product terms).
 * UMD module: works in Node.js (via require) and browser (via window.AIExplain).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AIExplain = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FEATURE_LABELS = {
    log_days_m1: '第 1 月記帳天數',
    log_days_m2: '第 2 月記帳天數',
    hit_m1: '第 1 月是否達標',
    hit_m2: '第 2 月是否達標',
    save_ratio_m1: '第 1 月儲蓄達成率',
    save_ratio_m2: '第 2 月儲蓄達成率',
    save_slope: '儲蓄達成率變化斜率',
    days_since_last_log: '距最後一次記帳天數',
    main_modules_done: '主線學習模組完成數',
    quiz_avg: '學習測驗平均分數',
    has_budget: '是否設定消費預算',
    consent_service: '是否同意陪跑服務',
    target_months: '計畫目標月數',
    scenario: '理財馬拉松情境',
    scenario_wealth: '情境：存錢與財富累積',
    scenario_travel: '情境：出國旅遊',
    scenario_house: '情境：買房置產',
    scenario_car: '情境：買車計畫'
  };

  var SCENARIO_LABELS = {
    wealth: '存錢與財富累積',
    travel: '出國旅遊',
    house: '買房置產',
    car: '買車計畫'
  };

  var CLUSTER_LABELS = {
    stable: '穩定型',
    sprint_stall: '衝刺後停滯',
    catch_up: '落後追趕'
  };

  var TIER_META = {
    low: {
      tier: 'low',
      label: '低風險（穩定陪跑）',
      shortLabel: '低風險',
      cls: 'ok',
      range: '[0.00, 0.20)'
    },
    mid: {
      tier: 'mid',
      label: '中風險（提醒關懷）',
      shortLabel: '中風險',
      cls: 'warn',
      range: '[0.20, 0.50)'
    },
    high: {
      tier: 'high',
      label: '高風險（主動陪跑）',
      shortLabel: '高風險',
      cls: 'danger',
      range: '[0.50, 1.00]'
    }
  };

  var TIER_COACHING_ACTIONS = {
    low: [
      '發送柴寶週報鼓勵訊息，肯定穩定的記帳與儲蓄節奏',
      '推薦該情境下一站主線學習模組，持續累積知識徽章'
    ],
    mid: [
      '開啟每週記帳提醒與月目標進度回顧通知',
      '推薦該情境下一站學習模組，並引導檢視日常預算分類',
      '發送柴寶陪跑打氣訊息，協助找回記帳節奏'
    ],
    high: [
      '建議彈性調降每月儲蓄目標或拉長計畫月數，減輕中斷壓力',
      '啟動每週記帳提醒與三日未記帳關懷提示',
      '推薦該情境入門學習模組，搭配柴寶一對一陪跑訊息'
    ]
  };

  function getFeatureLabel(fname) {
    return Object.prototype.hasOwnProperty.call(FEATURE_LABELS, fname)
      ? FEATURE_LABELS[fname]
      : String(fname || '');
  }

  function formatFeatureValue(fname, val) {
    if (val === null || val === undefined || (typeof val === 'number' && isNaN(val))) {
      return '—';
    }
    if (fname === 'scenario') {
      return SCENARIO_LABELS[val] || String(val);
    }
    if (fname === 'hit_m1' || fname === 'hit_m2') {
      return Number(val) === 1 ? '達標' : '未達標';
    }
    if (fname === 'has_budget') {
      return Number(val) === 1 ? '已設定' : '未設定';
    }
    if (fname === 'consent_service') {
      return Number(val) === 1 ? '已同意' : '未開啟';
    }
    if (fname === 'log_days_m1' || fname === 'log_days_m2' || fname === 'days_since_last_log') {
      return Math.round(Number(val)) + ' 天';
    }
    if (fname === 'save_ratio_m1' || fname === 'save_ratio_m2') {
      return (Number(val) * 100).toFixed(0) + '%';
    }
    if (fname === 'save_slope') {
      var pctDiff = Number(val) * 100;
      return (pctDiff >= 0 ? '+' : '') + pctDiff.toFixed(0) + '%';
    }
    if (fname === 'main_modules_done') {
      return Math.round(Number(val)) + ' / 4 站';
    }
    if (fname === 'quiz_avg') {
      return Number(val).toFixed(1) + ' 分';
    }
    if (fname === 'target_months') {
      return Math.round(Number(val)) + ' 個月';
    }
    return String(val);
  }

  /**
   * Select top_k most influential features sorted by |contribution| descending,
   * matching ml/explain.py extract_top_reasons().
   */
  function extractTopReasons(contributions, topK) {
    topK = topK || 3;
    if (!Array.isArray(contributions)) return [];
    var valid = [];
    for (var i = 0; i < contributions.length; i++) {
      var c = contributions[i];
      if (!c) continue;
      var val = Number(c.contribution || 0);
      if (Math.abs(val) > 1e-6) {
        valid.push({
          feature: c.feature,
          label: getFeatureLabel(c.feature),
          value: c.value,
          contribution: Math.round(val * 10000) / 10000
        });
      }
    }
    valid.sort(function (a, b) {
      return Math.abs(b.contribution) - Math.abs(a.contribution);
    });
    return valid.slice(0, topK);
  }

  /**
   * Return D020 coaching-only actions tailored to runner tier and features,
   * matching ml/explain.py coaching_actions_for_profile().
   */
  function coachingActionsForProfile(tier, features) {
    features = features || {};
    var actions = [];
    var mainDone = parseInt(features.main_modules_done || 0, 10) || 0;
    var nextStation = mainDone + 1;

    if (tier === 'high') {
      if (Number(features.save_ratio_m2 !== undefined ? features.save_ratio_m2 : 1) < 0.8 ||
          Number(features.save_slope || 0) < -0.2) {
        actions.push('建議彈性調降每月儲蓄目標 15–25%，維持可持續的馬拉松節奏');
      }
      if (Number(features.days_since_last_log || 0) > 10 || Number(features.log_days_m2 || 0) < 8) {
        actions.push('啟動每週記帳提醒與三日未記帳關懷通知，幫助重啟記帳習慣');
      }
      if (mainDone < 4) {
        actions.push('推薦完成該情境第 ' + nextStation + ' 站主線學習模組，搭配柴寶陪跑訊息');
      }
      if (actions.length === 0) {
        actions = TIER_COACHING_ACTIONS.high.slice();
      }
    } else if (tier === 'mid') {
      actions.push('開啟每週記帳提醒與月底結餘回顧提示');
      if (parseInt(features.has_budget || 0, 10) === 0) {
        actions.push('引導建立餐飲與日常消費分類預算，降低月底超支風險');
      }
      if (mainDone < 4) {
        actions.push('推薦該情境第 ' + nextStation + ' 站學習模組並推送柴寶打氣訊息');
      } else {
        actions.push('發送柴寶陪跑鼓勵訊息，維持穩定儲蓄進度');
      }
    } else {
      actions.push('發送柴寶週報肯定訊息，記錄連續達標里程碑');
      if (mainDone < 4) {
        actions.push('推薦探索該情境第 ' + nextStation + ' 站學習模組，深化理財觀念');
      } else {
        actions.push('邀請自由探索支線學習模組，持續保持良好記帳習慣');
      }
    }

    return actions;
  }

  return {
    FEATURE_LABELS: FEATURE_LABELS,
    SCENARIO_LABELS: SCENARIO_LABELS,
    CLUSTER_LABELS: CLUSTER_LABELS,
    TIER_META: TIER_META,
    TIER_COACHING_ACTIONS: TIER_COACHING_ACTIONS,
    getFeatureLabel: getFeatureLabel,
    formatFeatureValue: formatFeatureValue,
    extractTopReasons: extractTopReasons,
    coachingActionsForProfile: coachingActionsForProfile
  };
}));
