/* 柴寶島 — 理財馬拉松情境（Scenario）、推薦航線（Recommended Route）與服務推薦規則（Recommendation）
   新增人生目標：在 SCENARIOS 加一筆設定，並在 js/quest/modules/ 新增對應的 8 個學習模組。 */
(function () {
  'use strict';
  const SB = window.SB = window.SB || {};
  const Q = SB.QUEST = SB.QUEST || {};

  /** 情境：route 是主線島（依學習順序），其餘島自動成為支線 */
  Q.SCENARIOS = {
    wealth: {
      id: 'wealth',
      name: '存錢與財富累積',
      short: '財富累積',
      icon: '💰',
      img: 'routes/wealth',
      goal: { label: '第一桶金', landmark: 'chest', desc: '把存款、消費與投資習慣，累積成屬於自己的第一桶金' },
      planIds: ['student-first-pot'],
      keywords: ['存錢', '儲蓄', '第一桶金', '存款', '財富', '累積', '投資', '理財', '退休', '預備金', '畢業'],
      route: [
        { island: 'savings', why: '先建立儲蓄習慣與預算管理，把每月要存的錢先留下來。' },
        { island: 'credit', why: '學會合理消費與善用信用卡回饋，同時避開循環利息。' },
        { island: 'invest', why: '有了緊急預備金，再認識長期投資如何幫財富累積。' },
        { island: 'loan', why: '認識借貸成本與信用紀錄，避免過度負債拖垮存下來的錢。' },
      ],
    },
    travel: {
      id: 'travel',
      name: '出國旅遊',
      short: '出國旅遊',
      icon: '✈️',
      img: 'routes/travel',
      goal: { label: '出發去旅行', landmark: 'plane', desc: '存好旅費、買好保險、換好外幣，安心出國' },
      planIds: ['travel-japan'],
      keywords: ['旅遊', '旅行', '出國', '日本', '機票', '度假', '海外', '畢旅', '蜜月', '換匯', '韓國', '歐洲'],
      route: [
        { island: 'savings', why: '先拆解旅費、訂出每月要存多少，開一個旅行專戶。' },
        { island: 'insure', why: '認識旅遊平安險與旅遊不便險，評估旅途中的風險。' },
        { island: 'fx', why: '學會看匯率、分批換匯，算清楚外幣交易成本。' },
        { island: 'credit', why: '了解海外刷卡回饋、國外交易手續費與付款方式。' },
      ],
    },
    house: {
      id: 'house',
      name: '買房置產',
      short: '買房置產',
      icon: '🏠',
      img: 'routes/house',
      goal: { label: '住進自己的家', landmark: 'house', desc: '備好頭期款、算清房貸負擔，再把家和家人保護好' },
      planIds: ['engineer-home-downpayment'],
      keywords: ['買房', '房子', '購屋', '頭期款', '房貸', '置產', '成家', '新家', '不動產'],
      route: [
        { island: 'savings', why: '先算出購屋頭期款與交屋相關費用，訂出存錢進度。' },
        { island: 'loan', why: '認識房貸利率、貸款成數、寬限期與每月還款負擔。' },
        { island: 'insure', why: '認識住宅火險、地震基本保險等房屋相關保障。' },
        { island: 'trust', why: '了解不動產信託、家庭資產管理與財產保障的概念。' },
      ],
    },
    car: {
      id: 'car',
      name: '買車計畫',
      short: '買車計畫',
      icon: '🚗',
      img: 'routes/car',
      goal: { label: '開上自己的車', landmark: 'car', desc: '算清買車與養車成本，選對付款方式和車險' },
      planIds: ['office-car-downpayment'],
      keywords: ['買車', '汽車', '機車', '車子', '購車', '車貸', '通勤', '開車', '電動車'],
      route: [
        { island: 'savings', why: '先算出購車預算，以及每月的養車成本。' },
        { island: 'loan', why: '比較現金購車、汽車貸款與分期付款的總成本。' },
        { island: 'insure', why: '認識強制汽車責任保險與其他車險保障。' },
        { island: 'payment', why: '管理停車費、油費、充電費等日常交通支出。' },
      ],
    },
  };
  Q.SCENARIO_IDS = Object.keys(Q.SCENARIOS);

  /** 個人化服務推薦規則：只在使用者開啟「個人化分析與服務推薦」後顯示，且不是學習任務的必要條件 */
  Q.RECOMMEND = {
    wealth: [
      { island: 'savings', service: '數位存款帳戶與零存整付定存', why: '把每月要存的錢自動轉進專戶，先存再花。' },
      { island: 'invest', service: '基金定期定額（需先完成風險屬性評估）', why: '有了緊急預備金後，可進一步了解長期分散投資。' },
    ],
    travel: [
      { island: 'fx', service: '外幣帳戶與線上換匯', why: '依匯率分批換匯，出發前把外幣準備好。' },
      { island: 'insure', service: '旅遊平安險與旅遊不便險', why: '出國前確認醫療、班機延誤與行李延誤的保障。' },
      { island: 'credit', service: '海外消費回饋信用卡', why: '比較海外刷卡回饋與國外交易手續費。' },
    ],
    house: [
      { island: 'loan', service: '房屋貸款試算與諮詢', why: '先試算每月還款與收支比，再決定貸款成數。' },
      { island: 'insure', service: '住宅火災及地震基本保險', why: '房屋是大筆資產，交屋前確認保障是否足夠。' },
    ],
    car: [
      { island: 'loan', service: '汽車貸款試算', why: '比較現金、車貸與分期的總成本後再決定。' },
      { island: 'insure', service: '汽車保險（強制險以外的任意險）', why: '依用車習慣補足第三人責任與車體損失保障。' },
    ],
  };

  /** 從馬拉松計畫 id 找情境 */
  Q.scenarioForPlan = function (planId) {
    if (!planId) return null;
    return Q.SCENARIO_IDS.find((id) => Q.SCENARIOS[id].planIds.includes(planId)) || null;
  };

  /** 從自訂目標文字判斷情境；分數相同或都沒命中就回傳 null，交給使用者選 */
  Q.classifyGoal = function (text) {
    const t = String(text || '');
    if (!t.trim()) return null;
    const scored = Q.SCENARIO_IDS
      .map((id) => ({ id, n: Q.SCENARIOS[id].keywords.filter((k) => t.includes(k)).length }))
      .sort((a, b) => b.n - a.n);
    if (!scored[0].n || (scored[1] && scored[1].n === scored[0].n)) return null;
    return scored[0].id;
  };
})();
