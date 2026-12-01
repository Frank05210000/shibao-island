/* 柴寶島 — RPG 冒險唯讀查詢（SB.quest）。狀態寫入只在 js/core.js（SB.setQuestScenario / SB.markQuestStep） */
(function () {
  'use strict';
  const SB = window.SB = window.SB || {};
  const Q = SB.QUEST = SB.QUEST || {};

  const st = () => (SB.state && SB.state.quest) || { scenario: null, modules: {} };
  const scenarioId = () => st().scenario || null;
  const scenario = (id) => (Q.SCENARIOS || {})[id === undefined ? scenarioId() : id] || null;
  const route = (id) => { const s = scenario(id); return s ? s.route.map((r) => r.island) : []; };

  function progress(islandId, sc) {
    const sid = sc || scenarioId();
    const m = (sid && st().modules[sid + ':' + islandId]) || {};
    const passed = Q.STEPS.filter((s) => (s === 'quiz' ? (m.quiz || 0) >= Q.QUIZ_PASS : !!m[s])).length;
    return { done: !!m.done, steps: passed, total: Q.STEPS.length, pct: Math.round((passed / Q.STEPS.length) * 100), raw: m };
  }

  SB.quest = {
    scenarioId,
    scenario,
    scenarios: () => (Q.SCENARIO_IDS || []).map((id) => Q.SCENARIOS[id]),
    route,
    /** main（主線）| side（支線）| null（尚未選情境） */
    roleOf(islandId, sc) {
      const sid = sc || scenarioId();
      if (!sid) return null;
      return route(sid).includes(islandId) ? 'main' : 'side';
    },
    /** 主線第幾站（1 起算），支線回傳 0 */
    stopNo: (islandId, sc) => route(sc).indexOf(islandId) + 1,
    module: (islandId, sc) => (Q.module ? Q.module(sc || scenarioId(), islandId) : null),
    progress,
    /** untouched | learning | done（尚未選情境時一律 untouched） */
    status(islandId, sc) {
      const sid = sc || scenarioId();
      if (!sid) return 'untouched';
      const p = progress(islandId, sid);
      return p.done ? 'done' : p.steps > 0 ? 'learning' : 'untouched';
    },
    /** 下一個推薦島：主線第一個未完成的島；全部完成回傳 'goal' */
    next(sc) {
      const sid = sc || scenarioId();
      if (!sid) return null;
      return route(sid).find((id) => !progress(id, sid).done) || 'goal';
    },
    /** 小船停靠位置：0 = 起點港，n = 已完成到主線第 n 站 */
    boatStop(sc) {
      const sid = sc || scenarioId();
      if (!sid) return 0;
      const r = route(sid);
      let n = 0;
      while (n < r.length && progress(r[n], sid).done) n++;
      return n;
    },
    /** 個人化服務推薦：只有開啟「個人化分析與服務推薦」才回傳 */
    recommendations(islandId, sc) {
      const sid = sc || scenarioId();
      const ok = !!(SB.state && SB.state.consent && SB.state.consent.marketing);
      if (!sid || !ok) return [];
      const rules = ((Q.RECOMMEND && Q.RECOMMEND[sid]) || [])
        .filter((r) => !islandId || r.island === islandId)
        // 與理財規劃頁共用合規閘門（js/planning-cards.js 的 SB.recGate → AIRules）
        .filter((r) => typeof SB.recGate !== 'function' || SB.recGate(r.island).allowed);
      return rules;
    },
    scenarioForPlan: (planId) => (Q.scenarioForPlan ? Q.scenarioForPlan(planId) : null),
    classifyGoal: (text) => (Q.classifyGoal ? Q.classifyGoal(text) : null),
  };
})();
