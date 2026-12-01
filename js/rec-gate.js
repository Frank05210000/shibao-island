/* 柴寶島 S4 — 個人化服務推薦的合規閘門（SB.recGate），供 RPG 冒險推薦與模組播放器共用 */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});

  function buildUserVecFromState(S) {
    const islands = SB.ISLAND_IDS || ['savings', 'payment', 'credit', 'invest', 'loan', 'insure', 'fx', 'trust'];
    const evs = Array.isArray(S.events) ? S.events : [];
    const cutoff = Date.now() - 30 * 86400000;
    const vec = {
      persona: (S.profile && S.profile.persona) || 'starter',
      consent_data: Boolean(S.consent && (S.consent.data || S.consent.marketing)),
      consent_marketing: Boolean(S.consent && S.consent.marketing),
      days_since_onboard: S.onboarded ? 120 : 10,
    };
    islands.forEach((id) => {
      const isl = SB.island ? SB.island(id) : ((S.islands && S.islands[id]) || {});
      vec[id + '_env_level'] = SB.envLevel ? SB.envLevel(id) : 0;
      vec[id + '_quiz_best'] = isl.quiz || 0;
      vec['holding_' + id] = (S.holdings && S.holdings[id]) || 0;
      vec['initial_holding_' + id] = (S.holdings && S.holdings[id]) || 0;
      vec[id + '_calc_30d'] = evs.filter((e) => e.island === id && e.type === 'calc' && e.t >= cutoff).length;
    });
    return vec;
  }

  /** 給 RPG 冒險推薦共用的合規閘門：回傳 { allowed, rule, reason } */
  SB.recGate = function (island) {
    const S = SB.state || {};
    if (!(S.consent && S.consent.marketing)) return { allowed: false, rule: 'CONSENT-MKT', reason: '未開啟個人化推薦' };
    if (window.AIRules && typeof window.AIRules.allowed === 'function') {
      return window.AIRules.allowed(buildUserVecFromState(S), island, 'service');
    }
    return { allowed: true, rule: 'OK', reason: '通過合規檢查' };
  };
})();
