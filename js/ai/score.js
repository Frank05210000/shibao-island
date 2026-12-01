/**
 * js/ai/score.js: Calibrated Logistic Regression scoring for Financial Marathon
 * Dropout Prediction. Uses assets/ml/model_lr.json parameters.
 * Exact parity with ml/train.py score_dropout().
 * UMD module: works in Node.js (via require) and browser (via window.AIScore).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AIScore = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULT_TIERS = [
    { tier: 'low', lo: 0.0, hi: 0.20 },
    { tier: 'mid', lo: 0.20, hi: 0.50 },
    { tier: 'high', lo: 0.50, hi: 1.0 }
  ];

  function sigmoid(x) {
    var clamped = Math.max(-30.0, Math.min(30.0, x));
    return 1.0 / (1.0 + Math.exp(-clamped));
  }

  /**
   * Score marathon dropout risk using exported calibrated LR model.
   * @param {Object} features Output of AIFeatures.dropoutFeatures(...)
   * @param {Object} model    Parsed assets/ml/model_lr.json
   * @returns {{ score: number, tier: string, contributions: Array<{feature: string, value: number, contribution: number}> }}
   */
  function dropoutScore(features, model) {
    features = features || {};
    if (!model || typeof model !== 'object') {
      throw new Error('model is required for dropoutScore');
    }

    var numericCfg = model.numeric || {};
    var coefMap = model.coef || {};
    var featList = Array.isArray(model.features) ? model.features : [];

    var z = Number(model.intercept || 0.0);
    var contributions = [];

    for (var i = 0; i < featList.length; i++) {
      var fname = featList[i];
      var w = Number(coefMap[fname] || 0.0);
      var val;
      var contrib;

      if (Object.prototype.hasOwnProperty.call(numericCfg, fname)) {
        var cfg = numericCfg[fname];
        var mean = Number(cfg.mean || 0.0);
        var std = Number(cfg.std || 1.0) || 1.0;
        var raw = features[fname];
        if (raw === null || raw === undefined || (typeof raw === 'number' && isNaN(raw))) {
          val = mean;
        } else {
          val = Number(raw);
          if (isNaN(val)) val = mean;
        }
        var scaled = (val - mean) / std;
        contrib = scaled * w;
        z += contrib;
        contributions.push({
          feature: fname,
          value: val,
          contribution: contrib
        });
      } else if (fname.indexOf('scenario_') === 0) {
        var scVal = fname.slice('scenario_'.length);
        var ind = (String(features.scenario || '') === scVal) ? 1.0 : 0.0;
        contrib = ind * w;
        z += contrib;
        contributions.push({
          feature: fname,
          value: ind,
          contribution: contrib
        });
      } else {
        val = Number(features[fname] || 0.0);
        if (isNaN(val)) val = 0.0;
        contrib = val * w;
        z += contrib;
        contributions.push({
          feature: fname,
          value: val,
          contribution: contrib
        });
      }
    }

    var cal = model.calibration || {};
    var score;
    if (cal.method === 'platt') {
      var zCal = Number(cal.a !== undefined ? cal.a : 1.0) * z + Number(cal.b || 0.0);
      score = sigmoid(zCal);
    } else {
      score = sigmoid(z);
    }

    var tiers = (Array.isArray(model.tiers) && model.tiers.length > 0) ? model.tiers : DEFAULT_TIERS;
    var assignedTier = tiers[tiers.length - 1].tier;
    for (var tIdx = 0; tIdx < tiers.length; tIdx++) {
      var t = tiers[tIdx];
      var lo = Number(t.lo);
      var hi = Number(t.hi);
      if (tIdx === tiers.length - 1) {
        if (score >= lo) {
          assignedTier = t.tier;
          break;
        }
      } else {
        if (score >= lo && score < hi) {
          assignedTier = t.tier;
          break;
        }
      }
    }
    if (score < Number(tiers[0].lo)) {
      assignedTier = tiers[0].tier;
    }

    return {
      score: score,
      tier: assignedTier,
      contributions: contributions
    };
  }

  return {
    dropoutScore: dropoutScore,
    dropout_score: dropoutScore
  };
}));
