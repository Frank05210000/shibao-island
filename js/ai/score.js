/**
 * js/ai/score.js: Logistic regression scoring with standard scaler & imputation.
 * Uses assets/ml/model_lr.json parameters.
 * Can be run in Node.js (via require) and in browser (via window.AIScore).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AIScore = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ISLANDS = ['savings', 'payment', 'credit', 'invest', 'loan', 'insure', 'fx', 'trust'];

  function scoreIsland(user, island, modelData) {
    user = user || {};
    if (!modelData) {
      throw new Error('modelData is required for scoring');
    }
    var islModel = modelData.islands ? modelData.islands[island] : modelData;
    if (!islModel || !islModel.features || !islModel.coefs) {
      return {
        score: 0.05,
        prob: 0.05,
        z: -2.944,
        contributions: [],
        features: []
      };
    }

    var numLen = islModel.scaler_means ? islModel.scaler_means.length : 0;
    var totalFeats = islModel.features.length;
    var scaled = new Array(totalFeats);
    var contributions = new Array(totalFeats);

    // 1. Numerical features: imputer median -> standard scaler
    for (var i = 0; i < numLen; i++) {
      var fname = islModel.features[i];
      var rawVal = user[fname];
      if (rawVal === null || rawVal === undefined || (typeof rawVal === 'number' && isNaN(rawVal))) {
        rawVal = islModel.imputer_medians[i];
      } else {
        rawVal = Number(rawVal);
      }
      var mean = islModel.scaler_means[i];
      var scale = islModel.scaler_scales[i] || 1.0;
      scaled[i] = (rawVal - mean) / scale;
    }

    // 2. Categorical one-hot features (with most_frequent fallback matching Python SimpleImputer)
    var catDefaults = islModel.cat_defaults || {};
    var effPersona = (user.persona !== null && user.persona !== undefined && user.persona !== '') ? user.persona : catDefaults.persona;
    var effGoal = (user.goal !== null && user.goal !== undefined && user.goal !== '') ? user.goal : catDefaults.goal;
    for (var c = numLen; c < totalFeats; c++) {
      var cfname = islModel.features[c];
      if (cfname.indexOf('persona_') === 0) {
        var pKey = cfname.substring(8);
        scaled[c] = (effPersona === pKey) ? 1.0 : 0.0;
      } else if (cfname.indexOf('goal_') === 0) {
        var gKey = cfname.substring(5);
        scaled[c] = (effGoal === gKey) ? 1.0 : 0.0;
      } else {
        scaled[c] = user[cfname] ? 1.0 : 0.0;
      }
    }

    // 3. Dot product with linear coefficients + intercept
    var z = islModel.intercept;
    for (var j = 0; j < totalFeats; j++) {
      var contrib = scaled[j] * islModel.coefs[j];
      contributions[j] = contrib;
      z += contrib;
    }

    // 4. Logistic sigmoid
    var prob = 1.0 / (1.0 + Math.exp(-z));

    return {
      island: island,
      island_name: islModel.island_name || island,
      score: prob,
      prob: prob,
      z: z,
      scaled: scaled,
      contributions: contributions,
      features: islModel.features,
      threshold: islModel.threshold || 0.5,
      is_education_label: Boolean(islModel.is_education_label)
    };
  }

  function scoreAllIslands(user, modelData) {
    var results = {};
    for (var i = 0; i < ISLANDS.length; i++) {
      var isl = ISLANDS[i];
      results[isl] = scoreIsland(user, isl, modelData);
    }
    return results;
  }

  return {
    ISLANDS: ISLANDS,
    scoreIsland: scoreIsland,
    scoreAllIslands: scoreAllIslands
  };
}));
