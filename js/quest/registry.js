/* 柴寶島 — 情境式學習模組（Learning Module）登錄處與資料格式
   每個情境一個檔案（js/quest/modules/<scenario>.js），呼叫 SB.QUEST.registerModules(scenarioId, { <islandId>: module, ... })。
   主線／支線不寫在模組裡，由情境的 route 決定；同一份格式兩者都適用。

   module = {
     title: '旅費存錢計畫',                 // 模組名稱（島名之外的副標）
     story: { title, body: ['段落', ...] }, // 情境故事，2～4 段
     npc: [{ who: 'captain' | 'npc', name, avatar: '🐕', line }], // 4～6 句對話，captain = 柴犬船長
     knowledge: [{ icon, title, text }],    // 4～5 個知識重點
     task: 互動任務，四選一：
       { type: 'choice',    title, prompt, items: [{ q, options: [...], answer: 索引, explain }] }   // 情境判斷 2～3 題
       { type: 'order',     title, prompt, items: ['正確順序第 1 步', ...], explain }                  // 播放器會打亂
       { type: 'checklist', title, prompt, items: [{ text, correct: true|false, explain }] }         // 勾出正確做法
       { type: 'allocate',  title, prompt, total, unit, buckets: [{ label, min, max, hint }], explain } // 拉桿分配，總和 = total
     sim: 模擬操作，六選一（金額單位：新臺幣元，利率單位：年利率 %）：
       { type: 'goalSaving',  title, intro, params: { goal, months, saved, rate }, takeaway }
       { type: 'compound',    title, intro, params: { monthly, years, rate }, takeaway }
       { type: 'fxBatch',     title, intro, params: { budget, currency, rates: [每批匯率...], spread }, takeaway }
         // rates = 1 單位外幣等於多少新臺幣；spread = 銀行賣出價高於中間價的差額，單位與 rates 相同（不是百分比）
       { type: 'loanPayment', title, intro, params: { principal, rate, years, graceYears }, takeaway }
       { type: 'coverageGap', title, intro, params: { items: [{ label, need, has, note }] }, takeaway }
       { type: 'monthlyCost', title, intro, params: { income, items: [{ label, value, min, max, step }] }, takeaway }
     quiz: [SB.QUEST.q(level 1~3, concept, 題目, [4 個選項], 正解索引, 解說) × 5],
     recommend: { services: [{ name, why }], note },  // 只在同意個人化推薦後顯示，不是完成條件
     reward: { coins: 30, stamp: '印章文字' },
     review: 'draft',                                 // 組員核對完改成 'checked'
     sources: ['依據的法規或公開資料名稱'],
   }
*/
(function () {
  'use strict';
  const SB = window.SB = window.SB || {};
  const Q = SB.QUEST = SB.QUEST || {};

  Q.MODULES = Q.MODULES || {};
  Q.STEPS = ['story', 'knowledge', 'task', 'sim', 'quiz'];
  Q.QUIZ_PASS = 60;

  Q.registerModules = function (scenarioId, map) {
    Object.entries(map || {}).forEach(([islandId, mod]) => {
      Q.MODULES[scenarioId + ':' + islandId] = Object.assign({ scenario: scenarioId, island: islandId }, mod);
    });
  };
  Q.module = (scenarioId, islandId) => Q.MODULES[scenarioId + ':' + islandId] || null;

  // 與 js/data.js 的 Q() 相同：依固定樣式把正解換到不同位置，避免答案總在同一格
  const POS = [2, 0, 3, 1, 1, 3, 0, 2, 3, 1, 2, 0, 0, 2, 1, 3];
  let qn = 0;
  Q.q = (level, concept, q, options, answer, explain) => {
    const opts = options.slice(), t = POS[qn++ % POS.length] % opts.length;
    [opts[answer], opts[t]] = [opts[t], opts[answer]];
    return { level, concept, q, options: opts, answer: t, explain };
  };
})();
