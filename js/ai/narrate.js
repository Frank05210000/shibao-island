/**
 * js/ai/narrate.js: D020 coaching-only Shibao encouragement message helper.
 * Produces warm, plain-Chinese marathon coaching lines based solely on
 * dropout risk tier and non-PII pace signals. Zero financial product wording.
 * UMD module: works in Node.js (via require) and browser (via window.AINarrate).
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.AINarrate = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var SCENARIO_LABELS = {
    wealth: '存錢與財富累積',
    travel: '出國旅遊',
    house: '買房置產',
    car: '買車計畫'
  };

  /**
   * Generate a concise D020-compliant coaching note from Shibao.
   * @param {string} tier     'low' | 'mid' | 'high'
   * @param {string} scenario 'wealth' | 'travel' | 'house' | 'car'
   * @param {Object} features Extracted marathon features
   * @returns {string}
   */
  function coachingMessage(tier, scenario, features) {
    features = features || {};
    var scName = SCENARIO_LABELS[scenario] || '理財馬拉松';
    var daysSilent = Math.round(Number(features.days_since_last_log || 0));
    var logM2 = Math.round(Number(features.log_days_m2 || 0));

    if (tier === 'high') {
      if (daysSilent >= 10) {
        return '柴寶陪跑提醒：已經 ' + daysSilent + ' 天沒看到「' + scName + '」的記帳紀錄了！先隨手記一筆小開銷，或把月目標稍微調鬆，讓步調更持久喔。';
      }
      return '柴寶陪跑提醒：「' + scName + '」近期節奏偏吃力，建議先調降一點每月儲蓄目標，搭配每週記帳提醒，慢慢找回輕鬆的步調！';
    }

    if (tier === 'mid') {
      if (logM2 < 10) {
        return '柴寶打氣：近一個月記了 ' + logM2 + ' 天帳，開個每週提醒、順便看看下一站學習模組，就能把「' + scName + '」的節奏穩住！';
      }
      return '柴寶打氣：「' + scName + '」持續前進中！月底前一起回顧一下預算分類與結餘進度，小步調整就很棒。';
    }

    return '柴寶週報鼓勵：「' + scName + '」的記帳與儲蓄步調很穩健！繼續保持現在的節奏，有空也可以解鎖下一站主線學習模組。';
  }

  return {
    coachingMessage: coachingMessage
  };
}));
