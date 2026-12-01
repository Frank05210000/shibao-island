/**
 * js/ai/rules.js: Rule engine, segment classification, and constraint gating.
 * Parity implementation with ml/rules.py.
 * Can be run in Node.js (via require) and in browser (via window.AIRules).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AIRules = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ISLANDS = ['savings', 'payment', 'credit', 'invest', 'loan', 'insure', 'fx', 'trust'];

  function getM06Segment(user) {
    user = user || {};

    // S01: 高意向 - 近 30 天任一島試算 >= 3 次
    var maxCalc30d = 0;
    for (var i = 0; i < ISLANDS.length; i++) {
      var c = user[ISLANDS[i] + '_calc_30d'] || 0;
      if (c > maxCalc30d) maxCalc30d = c;
    }
    if (maxCalc30d >= 3) {
      return ['S01', '高意向'];
    }

    // Island knowledge levels
    var envLevels = [];
    var sumEnv = 0;
    for (var j = 0; j < ISLANDS.length; j++) {
      var lv = user[ISLANDS[j] + '_env_level'] || 0;
      envLevels.push(lv);
      sumEnv += lv;
    }
    var avgEnv = sumEnv / envLevels.length;
    var daysOnboard = user.days_since_onboard || 0;

    // S02: 新手起步 - 開戶 < 90 天 AND 各島知識 <= 1
    var allLvLe1 = true;
    for (var k = 0; k < envLevels.length; k++) {
      if (envLevels[k] > 1) {
        allLvLe1 = false;
        break;
      }
    }
    if (daysOnboard < 90 && allLvLe1) {
      return ['S02', '新手起步'];
    }

    // S03: 有錢不懂 - 資產區間高 (senior 或 family) AND 平均知識 <= 1
    var isHighAsset = (user.persona === 'senior' || user.persona === 'family');
    if (isHighAsset && avgEnv <= 1.0) {
      return ['S03', '有錢不懂'];
    }

    // S04: 潛力新星 - 平均知識 >= 2 AND 資產區間低 (student 或 starter)
    // Note: Python uses avg_env >= 1.8 and is_low_asset
    var isLowAsset = (user.persona === 'student' || user.persona === 'starter');
    if (avgEnv >= 1.8 && isLowAsset) {
      return ['S04', '潛力新星'];
    }

    // S05: 存多未投資 - 存款持有 (或 high savings visits) AND 投資知識 == 0
    var savingsHeld = ((user.initial_holding_savings || 0) > 0 || (user.holding_savings || 0) > 0);
    var investKnow = user.invest_env_level || 0;
    if (savingsHeld && investKnow === 0) {
      return ['S05', '存多未投資'];
    }

    // S06: 房貸家庭 - 貸款持有 AND 保險知識 <= 1
    var loanHeld = ((user.initial_holding_loan || 0) > 0 || (user.holding_loan || 0) > 0);
    var insureKnow = user.insure_env_level || 0;
    if (loanHeld && insureKnow <= 1) {
      return ['S06', '房貸家庭'];
    }

    // S07: 刷卡上班族 - 卡片持有 AND 存款知識 <= 1
    var creditHeld = ((user.initial_holding_credit || 0) > 0 || (user.holding_credit || 0) > 0);
    var savingsKnow = user.savings_env_level || 0;
    if (creditHeld && savingsKnow <= 1) {
      return ['S07', '刷卡上班族'];
    }

    // S08: 屆退規劃 - 年齡層 >= 55 (senior) AND 投資、保險知識 >= 2 AND 無信託
    var isSenior = (user.persona === 'senior');
    var trustHeld = ((user.initial_holding_trust || 0) > 0 || (user.holding_trust || 0) > 0);
    if (isSenior && investKnow >= 2 && insureKnow >= 2 && !trustHeld) {
      return ['S08', '屆退規劃'];
    }

    return ['S00', '一般客群'];
  }

  function allowed(user, island, action) {
    user = user || {};

    // 1. Base privacy consent checks
    var consentData = user.consent_data !== undefined ? Boolean(user.consent_data) : true;
    if (!consentData) {
      return {
        allowed: false,
        rule: 'CONSENT-DATA',
        reason: '未取得基礎資料利用同意，停止所有推薦'
      };
    }

    var commercialActions = [
      'product', 'service', 'intent', 'phone_marketing',
      'outbound', 'cash_advance', 'installment', 'high_risk_product'
    ];
    var isCommercial = commercialActions.indexOf(action) !== -1;
    var consentMarketing = Boolean(user.consent_marketing);
    if (isCommercial && !consentMarketing) {
      return {
        allowed: false,
        rule: 'CONSENT-MKT',
        reason: '未取得個人化行銷同意，禁止推薦金融商品'
      };
    }

    // 2. Holdings eligibility check: cannot push initial product if already held or already converted before T
    if (action === 'product' || action === 'service' || action === 'intent') {
      var alreadyHeld = ((user['initial_holding_' + island] || 0) > 0 || (user['holding_' + island] || 0) > 0);
      var intentBefore = Boolean(user[island + '_intent_before_T'] === 1);
      if (alreadyHeld || intentBefore) {
        return {
          allowed: false,
          rule: 'HELD',
          reason: '已持有或已申辦該項金融服務，不重複推廣首次申辦'
        };
      }
    }

    // 3. D003 貸款限制 (D003 Loan Restrictions: 不鼓勵多借)
    if (island === 'loan') {
      if (action === 'product' || action === 'service' || action === 'intent') {
        var loanQuiz = user.loan_quiz_best || 0;
        var loanKnow = user.loan_env_level || 0;
        if (loanQuiz < 70 || loanKnow < 2) {
          return {
            allowed: false,
            rule: 'D003-LOAN',
            reason: '貸款知識或測驗未達門檻，落實 D003 責任金融不主動推借貸'
          };
        }
      }
    }

    // 4. S07 刷卡上班族 禁止事項：卡片持有且存款知識 <= 1 禁止推預借現金、分期
    if (island === 'credit' && (action === 'cash_advance' || action === 'installment')) {
      var creditHeldS07 = ((user.initial_holding_credit || 0) > 0 || (user.holding_credit || 0) > 0);
      var savingsKnowS07 = user.savings_env_level || 0;
      if (creditHeldS07 && savingsKnowS07 <= 1) {
        return {
          allowed: false,
          rule: 'M06-S07',
          reason: '信用卡持有且儲蓄知識不足，禁止推廣預借現金與分期'
        };
      }
    }

    // 5. Segment Prohibitions (M06)
    var seg = getM06Segment(user);
    var segCode = seg[0];

    if (segCode === 'S01') {
      // S01 禁止：未經特別同意的電話行銷
      if (action === 'phone_marketing' || action === 'outbound') {
        return {
          allowed: false,
          rule: 'M06-S01',
          reason: '高意向客群未經特別同意前，禁止電話或外呼行銷'
        };
      }
    } else if (segCode === 'S02') {
      // S02 新手起步 禁止：推借貸或高難度投資
      if ((island === 'loan' || island === 'invest') && (action === 'product' || action === 'service' || action === 'intent' || action === 'high_risk_product')) {
        return {
          allowed: false,
          rule: 'M06-S02',
          reason: '新手起步客群，禁止推廣貸款或投資商品'
        };
      }
    } else if (segCode === 'S03') {
      // S03 有錢不懂 禁止：未測驗就推高風險商品
      if (action === 'high_risk_product' || ((island === 'invest' || island === 'fx') && (action === 'product' || action === 'service'))) {
        if ((user[island + '_env_level'] || 0) < 2) {
          return {
            allowed: false,
            rule: 'M06-S03',
            reason: '有錢不懂客群知識未達標前，禁止推廣高風險商品'
          };
        }
      }
    } else if (segCode === 'S04') {
      // S04 潛力新星 禁止：推借貸
      if (island === 'loan' && (action === 'product' || action === 'service' || action === 'intent')) {
        return {
          allowed: false,
          rule: 'M06-S04',
          reason: '潛力新星客群，禁止推廣借貸產品'
        };
      }
    } else if (segCode === 'S05') {
      // S05 存多未投資 禁止：跳過教育直接推商品
      if (island === 'invest' && (action === 'product' || action === 'service' || action === 'intent')) {
        if ((user.invest_env_level || 0) === 0) {
          return {
            allowed: false,
            rule: 'M06-S05',
            reason: '存多未投資客群，禁止跳過教育直接推廣投資商品'
          };
        }
      }
    } else if (segCode === 'S06') {
      // S06 房貸家庭 禁止：綁售保險
      if (action === 'bundled_insurance') {
        return {
          allowed: false,
          rule: 'M06-S06',
          reason: '房貸家庭客群，禁止搭售或綁售保險商品'
        };
      }
    } else if (segCode === 'S07') {
      if (island === 'credit' && (action === 'cash_advance' || action === 'installment')) {
        return {
          allowed: false,
          rule: 'M06-S07',
          reason: '刷卡上班族客群，禁止推廣預借現金或分期業務'
        };
      }
    }

    return {
      allowed: true,
      rule: 'OK',
      reason: '通過規則檢查（同意、客群禁止事項、D003、持有狀態）'
    };
  }

  function isKnowledgeEnough(user, island) {
    user = user || {};
    var knowLevel = parseInt(user[island + '_env_level'] || 0, 10);
    var quizBest = user[island + '_quiz_best'] || 0;
    return Boolean(knowLevel >= 2 || quizBest >= 70);
  }

  function rulePredictIntentScore(user, island, applyGate) {
    if (applyGate) {
      var gate = allowed(user, island, 'product');
      if (!gate.allowed) return 0.0;
    }

    var score = 0.05;
    var calcCnt = user[island + '_calc_30d'] || 0;
    score += Math.min(0.35, calcCnt * 0.12);

    var detailCnt = user[island + '_detail_view_30d'] || 0;
    score += Math.min(0.25, detailCnt * 0.08);

    var orgVisits = user[island + '_visit_organic_30d'] || 0;
    score += Math.min(0.20, orgVisits * 0.04);

    var quizScore = user[island + '_quiz_best'] || 0;
    if (quizScore >= 80) score += 0.10;

    var persona = user.persona;
    if (persona === 'starter' && (island === 'savings' || island === 'credit' || island === 'invest')) {
      score += 0.08;
    } else if (persona === 'family' && (island === 'insure' || island === 'loan' || island === 'trust')) {
      score += 0.08;
    } else if (persona === 'student' && (island === 'payment' || island === 'savings')) {
      score += 0.08;
    } else if (persona === 'senior' && (island === 'trust' || island === 'insure')) {
      score += 0.08;
    }

    return Math.max(0.0, Math.min(1.0, score));
  }

  function rulePredictEduScore(user, island) {
    if (!user.consent_data) return 0.0;

    var score = 0.10;
    var currQuiz = user[island + '_quiz_best'] || 0;
    if (currQuiz >= 60) {
      score += 0.40;
    } else if (user[island + '_quiz_attempted'] === 1) {
      score += 0.20;
    }

    var actDays = user.active_days_30d || 0;
    score += Math.min(0.30, actDays * 0.02);

    if (user[island + '_read'] === 1) {
      score += 0.15;
    }

    return Math.max(0.0, Math.min(1.0, score));
  }

  function dropoutUsageAllowed(purpose) {
    var p = (purpose !== null && purpose !== undefined) ? String(purpose).trim().toLowerCase() : '';
    if (p === 'coaching') {
      return {
        allowed: true,
        rule: 'D020-COACHING-ONLY',
        reason: '符合 D020 規範：流失風險分數僅用於理財馬拉松陪跑協助（提醒、調降月目標、推薦學習模組）'
      };
    }
    return {
      allowed: false,
      rule: 'D020-COACHING-ONLY',
      reason: '違反 D020 規範：流失風險分數僅限用於陪跑（coaching），禁止用於「' + (p || 'unknown') + '」等行銷、商品推薦或授信用途'
    };
  }

  function ruleDropoutScore(features) {
    features = features || {};
    var score = 0.10;

    var logDaysM2 = Number(features.log_days_m2 || 0);
    if (logDaysM2 < 3) {
      score += 0.30;
    } else if (logDaysM2 < 6) {
      score += 0.22;
    } else if (logDaysM2 < 10) {
      score += 0.10;
    }

    var daysSinceLast = (features.days_since_last_log !== null && features.days_since_last_log !== undefined)
      ? Number(features.days_since_last_log)
      : 60;
    if (daysSinceLast > 21) {
      score += 0.25;
    } else if (daysSinceLast > 14) {
      score += 0.18;
    } else if (daysSinceLast > 7) {
      score += 0.08;
    }

    var saveSlope = Number(features.save_slope || 0.0);
    if (saveSlope < -0.4) {
      score += 0.14;
    } else if (saveSlope < -0.15) {
      score += 0.07;
    }

    var hitM2 = parseInt(features.hit_m2 || 0, 10);
    var hitM1 = parseInt(features.hit_m1 || 0, 10);
    if (hitM2 === 0) score += 0.08;
    if (hitM1 === 0) score += 0.04;

    var mainDone = parseInt(features.main_modules_done || 0, 10);
    if (mainDone === 0) score += 0.06;

    var hasBudget = parseInt(features.has_budget || 0, 10);
    if (hasBudget === 0) score += 0.03;

    return Math.max(0.0, Math.min(1.0, score));
  }

  return {
    ISLANDS: ISLANDS,
    getM06Segment: getM06Segment,
    get_m06_segment: getM06Segment,
    allowed: allowed,
    isKnowledgeEnough: isKnowledgeEnough,
    rulePredictIntentScore: rulePredictIntentScore,
    rulePredictEduScore: rulePredictEduScore,
    dropoutUsageAllowed: dropoutUsageAllowed,
    dropout_usage_allowed: dropoutUsageAllowed,
    ruleDropoutScore: ruleDropoutScore,
    rule_dropout_score: ruleDropoutScore
  };
}));
