/**
 * js/ai/explain.js: Model explainability and reason code generator.
 * Parity implementation with ml/explain.py.
 * Can be run in Node.js (via require) and in browser (via window.AIExplain).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    var AIRules = require('./rules.js');
    var AIScore = require('./score.js');
    module.exports = factory(AIRules, AIScore);
  } else {
    root.AIExplain = factory(root.AIRules, root.AIScore);
  }
}(typeof self !== 'undefined' ? self : this, function (AIRules, AIScore) {
  'use strict';

  var ISLAND_NAMES = {
    savings: '存錢果園',
    payment: '支付港口',
    credit: '信用卡山',
    invest: '投資森林',
    loan: '貸款峽谷',
    insure: '保險燈塔',
    fx: '外匯島',
    trust: '信託島'
  };

  var PERSONA_LABELS = {
    student: '學生',
    starter: '社會新鮮人',
    family: '成家族',
    senior: '樂齡族'
  };

  function formatWhitelistedReason(fname, rawVal, targetIsl) {
    var islName = ISLAND_NAMES[targetIsl] || targetIsl;

    if (rawVal === null || rawVal === undefined || (typeof rawVal === 'number' && isNaN(rawVal))) {
      return null;
    }

    if (fname === targetIsl + '_calc_30d') {
      if (rawVal > 0) return '近 30 天在' + islName + '試算 ' + Math.round(rawVal) + ' 次';
    } else if (fname === targetIsl + '_detail_view_30d') {
      if (rawVal > 0) return '近 30 天查看' + islName + '服務介紹 ' + Math.round(rawVal) + ' 次';
    } else if (fname === targetIsl + '_visit_organic_30d') {
      if (rawVal > 0) return '近 30 天主動逛了' + islName + ' ' + Math.round(rawVal) + ' 次';
    } else if (fname === targetIsl + '_read') {
      if (Math.round(rawVal) === 1) return '讀完' + islName + '圖解';
    } else if (fname === targetIsl + '_quiz_best') {
      if (rawVal > 0) return islName + '測驗最佳 ' + Math.round(rawVal) + ' 分';
    } else if (fname === targetIsl + '_uni_credits') {
      if (rawVal > 0) return '修畢財寶大學' + islName + '相關課程 ' + Math.round(rawVal) + ' 門';
    } else if (fname === targetIsl + '_task') {
      if (Math.round(rawVal) === 1) return '完成' + islName + '任務演練';
    } else if (fname === targetIsl + '_apply') {
      if (Math.round(rawVal) === 1) return '完成' + islName + '情境應用題';
    } else if (fname === targetIsl + '_concept_acc') {
      if (rawVal >= 0.6) return islName + '知識點正確率 ' + Math.round(rawVal * 100) + '%';
    } else if (fname.indexOf('persona_') === 0) {
      var pKey = fname.substring(8);
      if (Math.round(rawVal) === 1) {
        var label = PERSONA_LABELS[pKey] || pKey;
        return '入島問卷選擇「' + label + '」';
      }
    }

    return null;
  }

  function extractUserReasons(contributions, featureNames, rawRecord, targetIsl, topK) {
    topK = topK || 3;
    rawRecord = rawRecord || {};
    contributions = contributions || [];
    featureNames = featureNames || [];

    var indices = [];
    for (var i = 0; i < contributions.length; i++) {
      indices.push(i);
    }
    indices.sort(function (a, b) {
      return contributions[b] - contributions[a];
    });

    var reasons = [];
    for (var j = 0; j < indices.length; j++) {
      var idx = indices[j];
      if (contributions[idx] <= 0) break;
      if (reasons.length >= topK) break;

      var fname = featureNames[idx];
      var rawVal = rawRecord[fname];
      if (rawVal === undefined && fname.indexOf('persona_') === 0) {
        var pKey = fname.substring(8);
        rawVal = (rawRecord.persona === pKey) ? 1 : 0;
      }

      var code = formatWhitelistedReason(fname, rawVal, targetIsl);
      if (code && reasons.indexOf(code) === -1) {
        reasons.push(code);
      }
    }

    if (reasons.length < 2) {
      var fallback = '依相似使用者的行為推估';
      if (reasons.indexOf(fallback) === -1) {
        reasons.push(fallback);
      }
    }

    return reasons;
  }

  function buildRecommendation(user, island, scoreObj, modelVersion) {
    var rules = AIRules || (typeof window !== 'undefined' ? window.AIRules : null);
    var isLoan = (island === 'loan');
    var reqAction = isLoan ? 'education' : 'product';
    var gate = rules ? rules.allowed(user, island, reqAction) : { allowed: true, rule: 'OK', reason: '通過規則檢查（同意、客群禁止事項、D003、持有狀態）' };

    var prob = scoreObj ? scoreObj.score : 0.05;
    var reasons = [];
    if (scoreObj && scoreObj.contributions && scoreObj.features) {
      reasons = extractUserReasons(scoreObj.contributions, scoreObj.features, user, island, 3);
    } else {
      reasons = ['依相似使用者的行為推估'];
    }

    var knowLevel = parseInt(user[island + '_env_level'] || 0, 10);
    var knowEnough = Boolean(knowLevel >= 2 || (user[island + '_quiz_best'] || 0) >= 70);

    var finalAction = 'none';
    if (!user.consent_data) {
      finalAction = 'none';
    } else if (!gate.allowed) {
      if (['CONSENT-MKT', 'M06-S02', 'M06-S03', 'M06-S04', 'M06-S05', 'D003-LOAN'].indexOf(gate.rule) !== -1) {
        finalAction = 'education';
      } else {
        finalAction = 'none';
      }
    } else {
      if (isLoan) {
        finalAction = 'education';
      } else if (knowEnough) {
        finalAction = 'service_info';
      } else {
        finalAction = 'education';
      }
    }

    var trace = [
      {
        step: 'model',
        island: island,
        score: Math.round(prob * 10000) / 10000,
        model: 'LogisticRegression'
      },
      {
        step: 'rule',
        allowed: gate.allowed,
        rule: gate.rule,
        reason: gate.reason
      },
      {
        step: 'knowledge',
        level: knowLevel,
        quiz_best: (user[island + '_quiz_best'] == null || isNaN(user[island + '_quiz_best'])) ? null : Number(user[island + '_quiz_best']),
        enough: knowEnough
      },
      {
        step: 'final',
        action: finalAction
      }
    ];

    return {
      island: island,
      island_name: ISLAND_NAMES[island] || island,
      model_version: modelVersion || '2026-11-30-demo',
      score: Math.round(prob * 10000) / 10000,
      allowed: gate.allowed,
      rule: gate.rule,
      reason: gate.reason,
      action: finalAction,
      reason_codes: reasons,
      trace: trace
    };
  }

  return {
    ISLAND_NAMES: ISLAND_NAMES,
    PERSONA_LABELS: PERSONA_LABELS,
    formatWhitelistedReason: formatWhitelistedReason,
    extractUserReasons: extractUserReasons,
    buildRecommendation: buildRecommendation
  };
}));
