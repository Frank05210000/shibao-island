/* 柴寶島 S4 實驗模組 — AI 財務規劃工具卡 × 合規閘門 × 高辨識度服務推薦卡 */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const h = (...a) => SB.h(...a);

  const GOALS = [
    { id: 'abroad', icon: '✈️', label: '出國旅遊／留學' },
    { id: 'housing', icon: '🏠', label: '購屋／資金規劃' },
    { id: 'emergency', icon: '🛡️', label: '緊急預備金' },
  ];

  // 候選服務卡片定義（遵守 D009：定期定額嚴格僅觸發投資島，絕不掛載貸款）
  const REC_CATALOG = {
    'goal-abroad-fx': {
      recId: 'goal-abroad-fx',
      island: 'fx',
      triggerLabel: '目標「出國旅遊／留學」',
      serviceTitle: '準備出國？先看外匯島分批換匯工具',
      serviceDesc: '了解即期與現鈔匯差、設定到價提醒，出國前分批換匯分散匯率波動風險。',
      eduTitle: '出國換匯必修：外匯島 1 分鐘圖解',
      eduDesc: '先掌握買賣價差與換匯時機概念，再評估是否需要外幣服務。',
      ctaService: '前往外匯島了解 →',
      ctaEdu: '先去外匯島學習 →',
    },
    'goal-abroad-insure': {
      recId: 'goal-abroad-insure',
      island: 'insure',
      triggerLabel: '目標「出國旅遊／留學」',
      serviceTitle: '海外行程保障：保險島旅平險與醫療檢核',
      serviceDesc: '出發前確認海外突發疾病與班機延誤保障缺口，降低旅程意外衝擊。',
      eduTitle: '出國前必讀：保險島風險轉嫁入門',
      eduDesc: '先認識旅平險與醫療險的核心差異，建立清楚的保障觀念。',
      ctaService: '前往保險島了解 →',
      ctaEdu: '先去保險島學習 →',
    },
    'card-bookkeeping-credit': {
      recId: 'card-bookkeeping-credit',
      island: 'credit',
      triggerLabel: '放入「本月記帳」卡片',
      serviceTitle: '整理本月開銷？順便了解信用卡帳單管理與回饋',
      serviceDesc: '透過數位帳單集中追蹤日常消費，搭配全額繳清習慣累積信用分數與回饋。',
      eduTitle: '記帳好幫手：卡片島信用與帳單全額觀念',
      eduDesc: '先看懂循環利率陷阱與全額繳清原則，再決定是否申辦信用卡。',
      ctaService: '前往卡片島了解 →',
      ctaEdu: '先去卡片島學習 →',
    },
    'card-dca-invest': {
      recId: 'card-dca-invest',
      island: 'invest',
      triggerLabel: '放入「投資定期定額」卡片',
      serviceTitle: '開啟定期定額？探索柴寶島「投資島」服務與工具',
      serviceDesc: '認識定期定額微笑曲線、費用率與風險屬性配置，一步步建立長期紀律投資。',
      eduTitle: '投資前先練功：投資島風險與複利入門課',
      eduDesc: '依公平待客與知識門檻原則，建議先完成投資島基礎圖解與測驗，再了解相關服務。',
      ctaService: '前往投資島了解 →',
      ctaEdu: '先去投資島學習 →',
    },
    'goal-housing-loan': {
      recId: 'goal-housing-loan',
      island: 'loan',
      triggerLabel: '目標「購屋／資金規劃」',
      serviceTitle: '購屋與資金規劃：貸款島 APR 試算與還款紀律',
      serviceDesc: '使用總費用年百分率（APR）與收支比試算，先算清楚每月負擔再評估方案。',
      eduTitle: '責任金融先修：貸款島 APR 與負債比試算',
      eduDesc: '依 D003 責任金融規則，貸款知識達標前僅提供透明試算與還款觀念，不主動推銷借貸。',
      ctaService: '前往貸款島試算 →',
      ctaEdu: '先去貸款島學習 →',
    },
    'goal-emergency-savings': {
      recId: 'goal-emergency-savings',
      island: 'savings',
      triggerLabel: '目標「緊急預備金」',
      serviceTitle: '打造 6 個月緊急預備金：存款島活存與階梯定存',
      serviceDesc: '把備用金與日常開銷分帳存放，兼顧隨時動用彈性與利息累積。',
      eduTitle: '預備金第一步：存款島複利與分帳圖解',
      eduDesc: '透過 1 分鐘情境互動，算出屬於自己的安全預備金水位。',
      ctaService: '前往存款島了解 →',
      ctaEdu: '先去存款島學習 →',
    },
  };

  // RPG 冒險情境觸發的服務卡（與上方目標卡共用同一個同意開關與合規閘門）
  const SCN = (recId, island, scName, serviceTitle, serviceDesc, eduTitle, eduDesc, islandName) => ({
    recId, island, triggerLabel: `冒險航線「${scName}」`, serviceTitle, serviceDesc, eduTitle, eduDesc,
    ctaService: `前往${islandName}了解 →`, ctaEdu: `先去${islandName}學習 →`,
  });
  Object.assign(REC_CATALOG, {
    'scn-wealth-invest': SCN('scn-wealth-invest', 'invest', '存錢與財富累積',
      '預備金到位後：認識基金定期定額', '完成風險屬性評估後，了解長期分散、定期投入的方式；投資有風險，不保證獲利。',
      '投資前先練功：投資森林風險與複利入門', '先完成投資森林的情境任務與測驗，再評估是否需要投資服務。', '投資森林'),
    'scn-travel-credit': SCN('scn-travel-credit', 'credit', '出國旅遊',
      '海外刷卡：比較回饋與國外交易手續費', '出國前確認海外消費回饋、國外交易手續費與帳單全額繳清的習慣。',
      '海外刷卡必修：信用卡山手續費與循環利息', '先看懂國外交易手續費與循環利息，再決定付款方式。', '信用卡山'),
    'scn-house-insure': SCN('scn-house-insure', 'insure', '買房置產',
      '交屋前：住宅火險與地震基本保險', '房屋是大筆資產，確認住宅火險與地震基本保險的保障範圍與額度。',
      '買房保障先修：保險燈塔住宅保險圖解', '先認識住宅火險與地震基本保險的差別，再評估保障缺口。', '保險燈塔'),
    'scn-car-loan': SCN('scn-car-loan', 'loan', '買車計畫',
      '買車付款方式：車貸與分期總成本試算', '比較現金、車貸與分期的利息總成本與每月負擔，確認收支比健康再決定。',
      '責任金融先修：貸款峽谷車貸成本試算', '先用透明試算比較總成本，不以借款金額作為任何獎勵條件。', '貸款峽谷'),
    'scn-car-insure': SCN('scn-car-insure', 'insure', '買車計畫',
      '新車上路：強制險以外的車險規劃', '依用車習慣補足第三人責任險與車體損失保障。',
      '行車保障先修：保險燈塔車險圖解', '先認識強制汽車責任保險的保障範圍，再看任意險缺口。', '保險燈塔'),
  });
  const SCENARIO_RECS = {
    wealth: ['goal-emergency-savings', 'scn-wealth-invest'],
    travel: ['goal-abroad-fx', 'goal-abroad-insure', 'scn-travel-credit'],
    house: ['goal-housing-loan', 'scn-house-insure'],
    car: ['scn-car-loan', 'scn-car-insure'],
  };

  const seenImpressions = new Set();

  function injectCSS() {
    SB.css('planning-cards', `
      .pc-wrap {
        background: var(--surface-0, #FFFFFF);
        border: 1px solid var(--border-1, #E5E9F0);
        border-radius: 22px;
        padding: 15px;
        margin-bottom: 16px;
        box-shadow: var(--shadow-sm);
      }
      .pc-head {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 10px;
        margin-bottom: 12px;
      }
      .pc-head h3 {
        margin: 0; font-size: 15px; font-weight: 900; color: var(--ink-1, #111827);
      }
      .pc-head p {
        margin: 3px 0 0; font-size: 11.5px; color: var(--ink-3, #64748B); line-height: 1.45;
      }

      /* Outermost Opt-in Switch Box */
      .pc-optin {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 11px 12px; border-radius: 14px; margin-bottom: 14px;
        border: 1px solid #D7E3F4; background: #F4F8FE;
        transition: background .18s ease, border-color .18s ease;
      }
      .pc-optin.is-on {
        background: #EEF4FF; border-color: #93B4F5;
      }
      .pc-optin-copy { flex: 1; }
      .pc-optin-copy b {
        display: block; font-size: 12.5px; color: #162447; margin-bottom: 2px;
      }
      .pc-optin-copy span {
        display: block; font-size: 11px; color: #475569; line-height: 1.4;
      }
      .pc-switch {
        position: relative; width: 46px; height: 26px; flex-shrink: 0;
        border: 0; border-radius: 999px; cursor: pointer; padding: 0;
        background: #CBD5E1; transition: background .18s ease;
      }
      .pc-switch[aria-checked="true"] { background: #1D4ED8; }
      .pc-switch::after {
        content: ''; position: absolute; top: 3px; left: 3px;
        width: 20px; height: 20px; border-radius: 50%; background: #fff;
        box-shadow: 0 1px 4px rgba(15,23,42,.25);
        transition: transform .18s ease;
      }
      .pc-switch[aria-checked="true"]::after { transform: translateX(20px); }

      /* Goals Row */
      .pc-label {
        font-size: 11.5px; font-weight: 800; color: var(--ink-2, #475569);
        margin: 0 0 8px; display: flex; align-items: center; justify-content: space-between;
      }
      .pc-goals {
        display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 12px;
      }
      .pc-chip {
        border: 1px solid var(--border-1, #DCE3EC); background: #F8FAFC;
        color: var(--ink-2, #334155); border-radius: 999px;
        padding: 7px 11px; font: 700 12px/1 var(--font-sans); cursor: pointer;
        transition: all .15s ease;
      }
      .pc-chip.on {
        background: #1E293B; color: #FFFFFF; border-color: #1E293B;
        box-shadow: 0 2px 8px rgba(30,41,59,.2);
      }

      /* Tool Card Launchers */
      .pc-add-row {
        display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 12px;
      }
      .pc-add-btn {
        border: 1.5px dashed #CBD5E1; background: #FAFBFD; color: #334155;
        border-radius: 14px; padding: 10px 8px; cursor: pointer;
        font: 800 12px/1.25 var(--font-sans); text-align: center;
        transition: all .15s ease;
      }
      .pc-add-btn.on {
        border-style: solid; border-color: #2563EB; background: #EFF6FF; color: #1D4ED8;
      }

      /* Light User Tool Card */
      .pc-tool-block { margin-bottom: 12px; }
      .pc-tool-card {
        background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px;
        padding: 12px; box-shadow: 0 2px 8px rgba(15,23,42,.04);
      }
      .pc-tool-top {
        display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;
      }
      .pc-tool-top b { font-size: 13.5px; color: #0F172A; }
      .pc-tool-close {
        border: 0; background: #F1F5F9; color: #64748B; font-size: 11px; font-weight: 700;
        padding: 4px 8px; border-radius: 999px; cursor: pointer;
      }
      .pc-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px; }
      .pc-field label {
        display: block; font-size: 10.5px; font-weight: 700; color: #64748B; margin-bottom: 3px;
      }
      .pc-field input, .pc-field select {
        width: 100%; border: 1px solid #CBD5E1; border-radius: 10px; padding: 7px 9px;
        font: 700 12.5px/1.2 var(--font-sans); color: #0F172A; background: #F8FAFC;
      }
      .pc-tool-summary {
        font-size: 11.5px; color: #334155; background: #F8FAFC;
        padding: 7px 10px; border-radius: 10px; display: flex; justify-content: space-between;
      }
      .pc-presets { display: flex; gap: 6px; margin-bottom: 8px; }
      .pc-preset {
        flex: 1; border: 1px solid #CBD5E1; background: #fff; color: #334155;
        border-radius: 8px; padding: 5px 0; font: 700 11px/1 var(--font-sans); cursor: pointer;
      }
      .pc-preset.on { background: #0F172A; color: #fff; border-color: #0F172A; }

      /* Distinct Dark Recommended Service Card */
      @keyframes pcSlideIn {
        from { opacity: 0; transform: translateY(-6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .pc-rec-stack { display: flex; flex-direction: column; gap: 10px; margin-top: 8px; }
      .pc-rec-card {
        position: relative;
        background: linear-gradient(135deg, #111D35 0%, #1D335B 100%);
        color: #F8FAFC;
        border-radius: 16px;
        border: 1px solid rgba(245, 183, 0, .42);
        border-left: 4px solid #F5B700;
        padding: 13px 13px 12px;
        box-shadow: 0 8px 20px rgba(17, 29, 53, .24);
        animation: pcSlideIn .22s ease-out;
      }
      .pc-rec-card.mode-edu {
        background: linear-gradient(135deg, #102B30 0%, #17464F 100%);
        border-color: rgba(94, 234, 212, .42);
        border-left-color: #2DD4BF;
      }
      .pc-rec-top {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        margin-bottom: 6px;
      }
      .pc-rec-badge {
        display: inline-flex; align-items: center; gap: 4px;
        font-size: 10.5px; font-weight: 900; letter-spacing: .02em;
        padding: 3px 8px; border-radius: 999px;
        background: rgba(245, 183, 0, .2); color: #FDE047;
        border: 1px solid rgba(245, 183, 0, .45);
      }
      .pc-rec-card.mode-edu .pc-rec-badge {
        background: rgba(45, 212, 191, .18); color: #99F6E4;
        border-color: rgba(45, 212, 191, .45);
      }
      .pc-rec-dismiss {
        border: 0; background: rgba(255,255,255,.12); color: #CBD5E1;
        width: 22px; height: 22px; border-radius: 999px; cursor: pointer;
        font-size: 12px; line-height: 1; display: grid; place-items: center;
      }
      .pc-rec-title {
        font-size: 14px; font-weight: 900; color: #FFFFFF; margin: 0 0 5px; line-height: 1.35;
      }
      .pc-rec-desc {
        font-size: 12px; color: #CBD5E1; margin: 0 0 8px; line-height: 1.5;
      }
      .pc-rec-meta {
        font-size: 10.5px; color: #94A3B8; background: rgba(255,255,255,.07);
        padding: 6px 8px; border-radius: 8px; margin-bottom: 10px; line-height: 1.45;
      }
      .pc-rec-cta {
        width: 100%; border: 0; border-radius: 11px; padding: 10px 12px;
        background: #F5B700; color: #111D35;
        font: 900 12.5px/1 var(--font-sans); cursor: pointer;
        box-shadow: 0 3px 10px rgba(245, 183, 0, .28);
      }
      .pc-rec-card.mode-edu .pc-rec-cta {
        background: #2DD4BF; color: #0F2A2E;
        box-shadow: 0 3px 10px rgba(45, 212, 191, .25);
      }
      .pc-rec-legal {
        margin-top: 6px; font-size: 10px; color: #94A3B8; text-align: center;
      }
      .pc-restore {
        border: 0; background: transparent; color: #2563EB; font-size: 11px; font-weight: 700;
        cursor: pointer; padding: 0; text-decoration: underline;
      }
    `);
  }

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

  function evaluateRec(recId, S) {
    const spec = REC_CATALOG[recId];
    if (!spec) return null;
    const pl = S.planner || {};
    if (pl.dismissed && pl.dismissed[recId]) return null;

    // 1. Outermost Opt-in hard gate
    const mkt = Boolean(S.consent && S.consent.marketing);
    if (!mkt) return null;

    // 2. Deterministic AIRules compliance gate (shared with bank-side ai.html & ml/rules.py)
    const vec = buildUserVecFromState(S);
    let gate = { allowed: true, rule: 'OK', reason: '通過合規檢查' };
    if (window.AIRules && typeof window.AIRules.allowed === 'function') {
      gate = window.AIRules.allowed(vec, spec.island, 'service');
    }

    // If user already holds this product, do not nag with first-time promo
    if (!gate.allowed && gate.rule === 'HELD') return null;
    // If consent itself failed, hide commercial card
    if (!gate.allowed && (gate.rule === 'CONSENT-MKT' || gate.rule === 'CONSENT-DATA')) return null;

    // Downgrade to education-first card when blocked by D003 / M06 suitability rules
    const isEduDowngrade = !gate.allowed;
    return {
      spec,
      mode: isEduDowngrade ? 'edu' : 'service',
      gate,
    };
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

  function renderRecCard(evaluated) {
    if (!evaluated) return null;
    const { spec, mode, gate } = evaluated;
    const isEdu = (mode === 'edu');

    if (!seenImpressions.has(spec.recId)) {
      seenImpressions.add(spec.recId);
      if (typeof SB.track === 'function') {
        SB.track('rec_impression', spec.island, 1, { source: 'planner_card', ref: spec.recId });
      }
    }

    const badgeText = isEdu ? '📘 柴寶島先修引導（合規降級）' : '✨ AI 延伸服務推薦';
    const title = isEdu ? spec.eduTitle : spec.serviceTitle;
    const desc = isEdu ? spec.eduDesc : spec.serviceDesc;
    const cta = isEdu ? spec.ctaEdu : spec.ctaService;
    const reasonText = isEdu
      ? `觸發：${spec.triggerLabel} · 合規閘門 [${gate.rule}]：${gate.reason}`
      : `依據：已開啟個人化分析 · ${spec.triggerLabel} · 合規閘門：通過`;

    return h('div', {
      class: 'pc-rec-card' + (isEdu ? ' mode-edu' : ''),
      'data-rec-id': spec.recId,
      'data-rec-mode': mode,
    },
      h('div', { class: 'pc-rec-top' },
        h('span', { class: 'pc-rec-badge' }, badgeText),
        h('button', {
          type: 'button',
          class: 'pc-rec-dismiss',
          'aria-label': '略過此推薦',
          onclick: () => SB.dismissPlannerRec(spec.recId, spec.island),
        }, '×')),
      h('div', { class: 'pc-rec-title' }, title),
      h('p', { class: 'pc-rec-desc' }, desc),
      h('div', { class: 'pc-rec-meta' }, '🛡️ ', reasonText),
      h('button', {
        type: 'button',
        class: 'pc-rec-cta',
        onclick: () => {
          if (typeof SB.track === 'function') {
            SB.track('rec_click', spec.island, 1, { source: 'planner_card', ref: spec.recId });
            if (!isEdu) SB.track('service_intent', spec.island, 1, { source: 'planner_card', ref: spec.recId });
          }
          if (SB.panel && typeof SB.panel.open === 'function') SB.panel.open(spec.island);
        },
      }, cta),
      h('div', { class: 'pc-rec-legal' }, '本卡片為情境引導，正式申辦仍須經銀行完整 KYC 與適合度審查')
    );
  }

  function renderBookkeepingBlock(S, pl) {
    const bk = pl.bookkeeping || { income: '', expense: '', note: '' };
    const summaryEl = h('div', { class: 'pc-tool-summary' });

    const updateSummary = () => {
      const inc = Number(bk.income) || 0;
      const exp = Number(bk.expense) || 0;
      const diff = inc - exp;
      summaryEl.innerHTML = '';
      summaryEl.append(
        h('span', null, '本月收支結餘（僅存於本機）'),
        h('b', { style: { color: diff >= 0 ? '#0B5E44' : '#B91C1C' } },
          (inc || exp) ? `NT$ ${SB.fmt(diff)}` : '尚未輸入')
      );
    };
    updateSummary();

    const recEl = renderRecCard(evaluateRec('card-bookkeeping-credit', S));

    return h('div', { class: 'pc-tool-block', 'data-tool': 'bookkeeping' },
      h('div', { class: 'pc-tool-card' },
        h('div', { class: 'pc-tool-top' },
          h('b', null, '📒 本月記帳卡片'),
          h('button', {
            type: 'button',
            class: 'pc-tool-close',
            onclick: () => SB.togglePlannerCard('bookkeeping', false),
          }, '收合')),
        h('div', { class: 'pc-fields' },
          h('div', { class: 'pc-field' },
            h('label', null, '本月收入（元）'),
            h('input', {
              type: 'number', inputmode: 'numeric', placeholder: '例如 42000',
              value: bk.income,
              oninput: (e) => {
                bk.income = e.target.value;
                SB.updatePlannerData('bookkeeping', { income: bk.income });
                updateSummary();
              },
            })),
          h('div', { class: 'pc-field' },
            h('label', null, '本月支出（元）'),
            h('input', {
              type: 'number', inputmode: 'numeric', placeholder: '例如 26000',
              value: bk.expense,
              oninput: (e) => {
                bk.expense = e.target.value;
                SB.updatePlannerData('bookkeeping', { expense: bk.expense });
                updateSummary();
              },
            }))),
        summaryEl),
      recEl ? h('div', { class: 'pc-rec-stack' }, recEl) : null
    );
  }

  function renderDcaBlock(S, pl) {
    const dca = pl.dca || { amount: 3000, horizon: '3y' };
    const yearsMap = { '1y': 1, '3y': 3, '5y': 5 };
    const summaryEl = h('div', { class: 'pc-tool-summary' });

    const updateSummary = () => {
      const amt = Math.max(0, Number(dca.amount) || 0);
      const yrs = yearsMap[dca.horizon] || 3;
      const total = amt * 12 * yrs;
      summaryEl.innerHTML = '';
      summaryEl.append(
        h('span', null, `${yrs} 年累積投入本金試算`),
        h('b', { style: { color: '#1E3A8A' } }, `NT$ ${SB.fmt(total)}`)
      );
    };
    updateSummary();

    const recEl = renderRecCard(evaluateRec('card-dca-invest', S));

    return h('div', { class: 'pc-tool-block', 'data-tool': 'dca' },
      h('div', { class: 'pc-tool-card' },
        h('div', { class: 'pc-tool-top' },
          h('b', null, '📈 投資定期定額卡片'),
          h('button', {
            type: 'button',
            class: 'pc-tool-close',
            onclick: () => SB.togglePlannerCard('dca', false),
          }, '收合')),
        h('div', { class: 'pc-presets' },
          [3000, 5000, 10000].map((v) => h('button', {
            type: 'button',
            class: 'pc-preset' + (Number(dca.amount) === v ? ' on' : ''),
            onclick: () => {
              dca.amount = v;
              SB.updatePlannerData('dca', { amount: v });
              SB.emit('planner', pl);
            },
          }, `NT$${SB.fmt(v)}/月`))),
        h('div', { class: 'pc-fields' },
          h('div', { class: 'pc-field' },
            h('label', null, '每月投入（元）'),
            h('input', {
              type: 'number', inputmode: 'numeric', min: 1000, step: 500,
              value: dca.amount,
              oninput: (e) => {
                dca.amount = Number(e.target.value) || 0;
                SB.updatePlannerData('dca', { amount: dca.amount });
                updateSummary();
              },
            })),
          h('div', { class: 'pc-field' },
            h('label', null, '預計年期'),
            h('select', {
              onchange: (e) => {
                dca.horizon = e.target.value;
                SB.updatePlannerData('dca', { horizon: dca.horizon });
                updateSummary();
              },
            },
              h('option', { value: '1y', selected: dca.horizon === '1y' }, '1 年（短期練功）'),
              h('option', { value: '3y', selected: dca.horizon === '3y' }, '3 年（中期目標）'),
              h('option', { value: '5y', selected: dca.horizon === '5y' }, '5 年（長期累積）')))),
        summaryEl),
      recEl ? h('div', { class: 'pc-rec-stack' }, recEl) : null
    );
  }

  function render() {
    injectCSS();
    const S = SB.state || {};
    const pl = S.planner || { goals: [], cards: {}, dismissed: {} };
    const mkt = Boolean(S.consent && S.consent.marketing);
    const dismissedCount = Object.keys(pl.dismissed || {}).length;

    // Goal-driven recommended cards
    const goalRecIds = [];
    if (pl.goals.includes('abroad')) goalRecIds.push('goal-abroad-fx', 'goal-abroad-insure');
    if (pl.goals.includes('housing')) goalRecIds.push('goal-housing-loan');
    if (pl.goals.includes('emergency')) goalRecIds.push('goal-emergency-savings');
    const questSc = S.quest && S.quest.scenario;
    (SCENARIO_RECS[questSc] || []).forEach((id) => { if (!goalRecIds.includes(id)) goalRecIds.push(id); });

    const goalRecCards = goalRecIds
      .map((id) => renderRecCard(evaluateRec(id, S)))
      .filter(Boolean);

    return h('section', { class: 'pc-wrap', 'aria-label': 'AI 財務規劃與服務卡片' },
      h('div', { class: 'pc-head' },
        h('div', null,
          h('h3', null, '🧭 AI 財務規劃工作台'),
          h('p', null, '設定目標或放入理財工具卡，自由決定是否啟用個人化服務推薦'))),

      // 1. Outermost Opt-in Personalization Switch
      h('div', { class: 'pc-optin' + (mkt ? ' is-on' : '') },
        h('div', { class: 'pc-optin-copy' },
          h('b', null, mkt ? '🔓 個人化分析與服務推薦：已開啟' : '🔒 個人化分析與服務推薦：未開啟（預設）'),
          h('span', null, mkt
            ? '將依你的目標與工具卡，經合規閘門顯示深色延伸服務卡片。'
            : '所有目標與記帳／定期定額工具皆可安心使用，不會跳出商業推薦卡。')),
        h('button', {
          type: 'button',
          class: 'pc-switch',
          role: 'switch',
          'aria-checked': String(mkt),
          'aria-label': '個人化分析與服務推薦開關',
          onclick: () => {
            SB.setMarketingConsent(!mkt);
            SB.toast(!mkt ? '已開啟個人化分析，將依你的規劃推薦適合服務' : '已關閉個人化分析，切換為純工具模式', '🛡️');
          },
        })),

      // 2. Financial Goal Chips
      h('div', { class: 'pc-label' },
        h('span', null, '步驟 1｜選擇你目前的財務目標'),
        dismissedCount > 0
          ? h('button', { type: 'button', class: 'pc-restore', onclick: () => SB.resetPlannerDismissed() }, '恢復略過卡片')
          : null),
      h('div', { class: 'pc-goals' },
        GOALS.map((g) => {
          const on = pl.goals.includes(g.id);
          return h('button', {
            type: 'button',
            class: 'pc-chip' + (on ? ' on' : ''),
            'aria-pressed': String(on),
            onclick: () => SB.togglePlannerGoal(g.id),
          }, `${g.icon} ${g.label}`);
        })),

      // Goal-triggered dark service cards
      goalRecCards.length ? h('div', { class: 'pc-rec-stack', style: { marginBottom: '12px' } }, goalRecCards) : null,

      // 3. Tool Card Launchers (Bookkeeping & DCA)
      h('div', { class: 'pc-label' }, h('span', null, '步驟 2｜放入你的理財工具卡片')),
      h('div', { class: 'pc-add-row' },
        h('button', {
          type: 'button',
          class: 'pc-add-btn' + (pl.cards.bookkeeping ? ' on' : ''),
          onclick: () => SB.togglePlannerCard('bookkeeping'),
        }, pl.cards.bookkeeping ? '✓ 本月記帳卡（使用中）' : '＋ 放入本月記帳卡'),
        h('button', {
          type: 'button',
          class: 'pc-add-btn' + (pl.cards.dca ? ' on' : ''),
          onclick: () => SB.togglePlannerCard('dca'),
        }, pl.cards.dca ? '✓ 投資定期定額卡（使用中）' : '＋ 放入定期定額卡')),

      // Active tool cards (each embeds its contextual dark recommendation card directly underneath)
      pl.cards.bookkeeping ? renderBookkeepingBlock(S, pl) : null,
      pl.cards.dca ? renderDcaBlock(S, pl) : null
    );
  }

  SB.planningCards = {
    render,
    evaluateRec,
    buildUserVecFromState,
  };
})();
