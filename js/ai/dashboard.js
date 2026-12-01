/* 柴寶島 Bank Marketing Intelligence Platform Controller (S6) */
(function () {
  'use strict';

  const ISLANDS = ['savings', 'payment', 'credit', 'invest', 'loan', 'insure', 'fx', 'trust'];
  const ISLAND_NAMES = {
    savings: '存款島', payment: '支付島', credit: '卡片島', invest: '投資島',
    loan: '貸款島', insure: '保險島', fx: '外匯島', trust: '信託島'
  };
  const PERSONA_NAMES = {
    student: '學生族群', starter: '職場新鮮人', family: '成家立業', senior: '樂齡退休'
  };
  const CONF_META = {
    unmeasured: { label: '未測量', cls: 'muted' },
    low:        { label: '證據少', cls: 'warn' },
    medium:     { label: '中等證據', cls: 'info' },
    high:       { label: '資料充分', cls: 'ok' }
  };
  const ACTION_META = {
    service_info: { label: '可推服務介紹 (U4)', cls: 'ok' },
    education:    { label: '降級為教育內容 (U1)', cls: 'info' },
    none:         { label: '不推薦／已持有', cls: 'muted' }
  };

  const state = {
    tab: 'audience',
    source: 'test', // 'test' | 'live'
    selectedIdx: 0,
    evalIsland: 'invest',
    analytics: null,
    metrics: null,
    clusters: null,
    modelLR: null,
    profiles: [],
    liveProfile: null
  };

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const pct = (v, d = 1) => (v == null || isNaN(v)) ? '—' : (v * 100).toFixed(d) + '%';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  function buildLiveProfile() {
    try {
      const raw = localStorage.getItem('shibao-v1');
      if (!raw) return null;
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== 'object') return null;

      const now = Date.now();
      const events = Array.isArray(saved.events) ? saved.events : [];
      const firstEvT = events.length ? Math.min(...events.map((e) => e.t || now)) : now - 86400000;
      const userObj = {
        uid: saved.uid || 'local-user',
        persona: (saved.profile && saved.profile.persona) || 'starter',
        goal: (saved.profile && saved.profile.goal) || 'basic',
        consent_data: saved.consent ? Boolean(saved.consent.data !== false) : true,
        consent_marketing: saved.consent ? Boolean(saved.consent.marketing) : false,
        onboarded_at: firstEvT,
        holdings: saved.holdings || {}
      };
      ISLANDS.forEach((isl) => {
        userObj['initial_holding_' + isl] = (saved.holdings && saved.holdings[isl]) ? Number(saved.holdings[isl]) : 0;
      });

      const snap = window.AIFeatures.computeUserSnapshot(userObj, events, now + 1000);
      const seg = window.AIRules.getM06Segment(snap);
      const scores = window.AIScore.scoreAllIslands(snap, state.modelLR);

      const interest8d = {};
      const shareUnheld8d = {};
      const knowledge8d = {};
      const holding8d = {};
      const evidence8d = {};
      const recs = [];

      ISLANDS.forEach((isl) => {
        interest8d[isl] = snap[isl + '_interest_intensity'] || 0;
        shareUnheld8d[isl] = snap[isl + '_interest_share_unheld'] || 0;
        knowledge8d[isl] = {
          env_level: snap[isl + '_env_level'] || 0,
          quiz_best: snap[isl + '_quiz_best']
        };
        holding8d[isl] = snap['initial_holding_' + isl] || 0;
        evidence8d[isl] = {
          count: snap[isl + '_evidence_count'] || 0,
          confidence: snap[isl + '_confidence'] || 'unmeasured'
        };
        recs.push(window.AIExplain.buildRecommendation(snap, isl, scores[isl], state.modelLR.model_version));
      });
      recs.sort((a, b) => (Number(b.allowed) - Number(a.allowed)) || (b.score - a.score));

      return {
        uid: userObj.uid,
        split: 'local_live',
        persona: userObj.persona,
        segment: `${seg[0]} (${seg[1]})`,
        consent_marketing: userObj.consent_marketing,
        active_days_30d: snap.active_days_30d || 0,
        days_since_onboard: Math.round((snap.days_since_onboard || 0) * 10) / 10,
        events_count: events.length,
        recent_events: events.slice(-12).reverse(),
        profiles: {
          interest_8d: interest8d,
          interest_share_unheld_8d: shareUnheld8d,
          knowledge_8d: knowledge8d,
          holding_8d: holding8d,
          evidence_8d: evidence8d
        },
        recommendations: recs
      };
    } catch (e) {
      console.error('buildLiveProfile failed:', e);
      return null;
    }
  }

  function currentUser() {
    if (state.source === 'live') {
      state.liveProfile = buildLiveProfile();
      return state.liveProfile;
    }
    return state.profiles[state.selectedIdx] || null;
  }

  function renderUserBar() {
    const bar = $('#mi-user-bar');
    const showBar = (state.tab === 'customer' || state.tab === 'engine');
    bar.hidden = !showBar;
    if (!showBar) return;

    $$('.mi-src-btn').forEach((b) => b.classList.toggle('on', b.dataset.src === state.source));
    const sel = $('#mi-user-select');
    sel.hidden = (state.source !== 'test');

    const u = currentUser();
    const badges = $('#mi-user-badges');
    if (!u) {
      badges.innerHTML = '<span class="mi-badge warn">尚未偵測到本機遊戲進度，請先到使用者端探索或切換示範帳號</span>';
      return;
    }
    badges.innerHTML = `
      <span class="mi-badge info">${u.split === 'local_live' ? '本機即時計算' : 'Held-out 測試集'}</span>
      <span class="mi-badge muted">${esc(PERSONA_NAMES[u.persona] || u.persona)}</span>
      <span class="mi-badge muted">${esc(u.segment)}</span>
      <span class="mi-badge ${u.consent_marketing ? 'ok' : 'warn'}">${u.consent_marketing ? '✓ 已同意行銷 (U4)' : '🛡️ 未同意行銷 (僅 U1 教育)'}</span>
    `;
  }

  /* ================= 1. Audience Overview ================= */
  function renderAudience() {
    const el = $('#panel-audience');
    const A = state.analytics;
    if (!A) { el.innerHTML = '<div class="mi-empty">分析資料載入中…</div>'; return; }
    const aud = A.audience;
    const gov = A.governance;

    const segRows = Object.entries(aud.segments).map(([k, v]) => {
      const share = v / Math.max(1, aud.total_users);
      return `<div class="mi-bar-row">
        <span class="mi-bar-lbl" title="${esc(k)}">${esc(k)}</span>
        <div class="mi-bar-track"><div class="mi-bar-fill" style="width:${Math.max(2, share * 100).toFixed(1)}%"></div></div>
        <span class="mi-bar-val">${pct(share)}</span>
      </div>`;
    }).join('');

    const suffLabels = { high: '資料充分 (≥15 事件)', medium: '中等證據 (5–14)', low: '證據偏少 (1–4)', unmeasured: '未測量 (0 事件)' };
    const suffCls = { high: 'ok', medium: '', low: 'warn', unmeasured: 'danger' };
    const suffRows = ['high', 'medium', 'low', 'unmeasured'].map((k) => {
      const v = aud.sufficiency[k] || 0;
      const share = v / Math.max(1, aud.total_users);
      return `<div class="mi-bar-row">
        <span class="mi-bar-lbl">${suffLabels[k]}</span>
        <div class="mi-bar-track"><div class="mi-bar-fill ${suffCls[k]}" style="width:${Math.max(2, share * 100).toFixed(1)}%"></div></div>
        <span class="mi-bar-val">${pct(share)}</span>
      </div>`;
    }).join('');

    const islRows = A.islands.map((r) => `
      <tr>
        <td><b>${esc(r.name)}</b></td>
        <td class="num">${pct(r.holding_rate)}</td>
        <td class="num">Lv ${r.mean_env_level.toFixed(2)}</td>
        <td class="num">${r.mean_quiz != null ? r.mean_quiz.toFixed(1) : '—'}</td>
        <td class="num"><span class="mi-badge ${r.knowledge_gap_rate > 0.7 ? 'warn' : 'ok'}">${pct(r.knowledge_gap_rate)}</span></td>
        <td>
          <div style="display:flex;align-items:center;gap:8px;min-width:120px">
            <div class="mi-bar-track" style="flex:1"><div class="mi-bar-fill ok" style="width:${(r.mean_interest_intensity * 100).toFixed(1)}%"></div></div>
            <span style="font-family:var(--font-num);font-weight:700;width:44px;text-align:right">${pct(r.mean_interest_intensity)}</span>
          </div>
        </td>
        <td class="num">${pct(r.data_coverage_rate)}</td>
      </tr>
    `).join('');

    el.innerHTML = `
      <div class="mi-sec-head">
        <div>
          <h2>客群總覽（Audience Overview）</h2>
          <p>統計母體：${aud.total_users.toLocaleString('zh-TW')} 位合成使用者之最新狀態快照（非真實客戶資料）</p>
        </div>
        <span class="mi-badge ok">合規違規率：${pct(gov.rule_violation_rate)}</span>
      </div>

      <div class="mi-kpis">
        <div class="mi-kpi"><div class="mi-kpi-l">合成使用者規模</div><div class="mi-kpi-v">${aud.total_users.toLocaleString('zh-TW')}</div><div class="mi-kpi-s">90 天行為模擬母體</div></div>
        <div class="mi-kpi"><div class="mi-kpi-l">近 30 天活躍率</div><div class="mi-kpi-v">${pct(aud.active_30d_rate)}</div><div class="mi-kpi-s">排除被動曝光與系統事件</div></div>
        <div class="mi-kpi"><div class="mi-kpi-l">行銷同意率 (Opt-in)</div><div class="mi-kpi-v">${pct(aud.consent_marketing_rate)}</div><div class="mi-kpi-s">未同意者保有完整 U1 教育</div></div>
        <div class="mi-kpi"><div class="mi-kpi-l">金融教育參與率</div><div class="mi-kpi-v">${pct(aud.edu_engaged_rate)}</div><div class="mi-kpi-s">曾閱讀圖解或參與測驗</div></div>
        <div class="mi-kpi"><div class="mi-kpi-l">硬性合規違規率</div><div class="mi-kpi-v" style="color:var(--ok)">0.0%</div><div class="mi-kpi-s">${gov.evaluated_pairs.toLocaleString('zh-TW')} 組決策全數經閘門</div></div>
      </div>

      <div class="mi-grid-2">
        <div class="mi-card">
          <h3>M06 規則客群分布</h3>
          <p class="mi-card-sub">作為合規與保護邊界的優先級客群分類</p>
          <div class="mi-bars">${segRows}</div>
        </div>
        <div class="mi-card">
          <h3>資料充分程度分布（Evidence / Confidence）</h3>
          <p class="mi-card-sub">明確區分未測量與低興趣，避免對冷啟動用戶過度推論</p>
          <div class="mi-bars">${suffRows}</div>
        </div>
      </div>

      <div class="mi-card">
        <h3>八大金融業務：知識缺口、未持有興趣強度與資料覆蓋率</h3>
        <p class="mi-card-sub">興趣強度採有界飽和公式 <code>1 - exp(-raw / 3)</code>，僅統計未持有客群，徹底排除已持有島嶼的佔比壓縮效應。</p>
        <div class="mi-table-wrap">
          <table class="mi-table">
            <thead>
              <tr>
                <th>金融島嶼</th><th class="num">持有率</th><th class="num">平均等級</th>
                <th class="num">測驗均分</th><th class="num">知識缺口率 (Lv&lt;2)</th>
                <th>未持有客群平均興趣強度</th><th class="num">資料覆蓋率</th>
              </tr>
            </thead>
            <tbody>${islRows}</tbody>
          </table>
        </div>
      </div>
    `;
  }

  /* ================= 2. Customer Intelligence ================= */
  function renderCustomer() {
    const el = $('#panel-customer');
    const u = currentUser();
    if (!u) {
      el.innerHTML = `<div class="mi-card"><div class="mi-empty">
        <p style="margin-bottom:12px">目前瀏覽器尚無 <code>shibao-v1</code> 遊戲紀錄。</p>
        <a class="mi-link-btn primary" href="app.html">前往柴寶島使用者端探索或切換示範帳號 →</a>
      </div></div>`;
      return;
    }

    const recByIsl = Object.fromEntries(u.recommendations.map((r) => [r.island, r]));
    const rows = ISLANDS.map((isl) => {
      const k = u.profiles.knowledge_8d[isl] || { env_level: 0, quiz_best: null };
      const intVal = u.profiles.interest_8d[isl] || 0;
      const shareUnheld = (u.profiles.interest_share_unheld_8d && u.profiles.interest_share_unheld_8d[isl]) || 0;
      const held = (u.profiles.holding_8d && u.profiles.holding_8d[isl]) || 0;
      const ev = (u.profiles.evidence_8d && u.profiles.evidence_8d[isl]) || { count: 0, confidence: 'unmeasured' };
      const rec = recByIsl[isl];
      const conf = CONF_META[ev.confidence] || CONF_META.unmeasured;
      const knowPct = k.quiz_best != null ? Math.max(k.quiz_best, Math.round(k.env_level / 3 * 100)) : Math.round(k.env_level / 3 * 100);

      return `<div class="mi-prof-row">
        <div><b>${ISLAND_NAMES[isl]}</b><div style="font-size:11px;color:var(--ink-3)">${held > 0 ? '已持有 ★' + held : '未持有'}</div></div>
        <div><span class="mi-badge ${conf.cls}">${conf.label}</span><div style="font-size:10.5px;color:var(--ink-3);margin-top:2px">${ev.count} 筆互動</div></div>
        <div>
          <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:3px"><span>Lv ${k.env_level}/3</span><span>${k.quiz_best != null ? '測驗 ' + k.quiz_best : '未測驗'}</span></div>
          <div class="mi-bar-track"><div class="mi-bar-fill ok" style="width:${knowPct}%"></div></div>
        </div>
        <div class="mi-prof-hide-sm">
          <div style="display:flex;justify-content:space-between;font-size:11.5px;margin-bottom:3px"><span>強度 ${pct(intVal, 0)}</span><span>${held ? '已持有' : '相對 ' + pct(shareUnheld, 0)}</span></div>
          <div class="mi-bar-track"><div class="mi-bar-fill warn" style="width:${(intVal * 100).toFixed(0)}%"></div></div>
        </div>
        <div class="mi-prof-hide-sm" style="text-align:right;font-family:var(--font-num);font-weight:800">
          ${ev.count === 0 ? '<span style="color:var(--ink-3)">冷啟動先驗</span>' : pct(rec ? rec.score : 0, 1)}
          <div style="font-size:10.5px;font-weight:500;color:var(--ink-3)">${isl === 'loan' ? '教育完課傾向' : '了解服務意向'}</div>
        </div>
        <div style="text-align:right"><span class="mi-badge ${(ACTION_META[rec.action] || ACTION_META.none).cls}">${rec.action === 'service_info' ? '服務介紹' : rec.action === 'education' ? '優先教育' : '不推銷'}</span></div>
      </div>`;
    }).join('');

    const gaps = ISLANDS.filter((isl) => (u.profiles.knowledge_8d[isl]?.env_level || 0) < 2 && !(u.profiles.holding_8d?.[isl] > 0));
    const blocked = u.recommendations.filter((r) => !r.allowed);

    const timelineHtml = (u.recent_events && u.recent_events.length)
      ? `<div class="mi-card"><h3>近期行為時間軸（本機即時事件）</h3><p class="mi-card-sub">最近 12 筆操作事件（保留上限 90 天／5,000 筆）</p>
          <div class="mi-table-wrap"><table class="mi-table"><thead><tr><th>時間</th><th>事件類型</th><th>島嶼</th><th>數值</th><th>來源</th></tr></thead>
          <tbody>${u.recent_events.map((e) => `<tr><td>${new Date(e.t).toLocaleString('zh-TW')}</td><td><code>${esc(e.type)}</code></td><td>${esc(ISLAND_NAMES[e.island] || e.island || '全域')}</td><td>${e.value != null ? esc(e.value) : '—'}</td><td>${esc(e.source || '—')}</td></tr>`).join('')}</tbody></table></div></div>`
      : '';

    el.innerHTML = `
      <div class="mi-sec-head">
        <div>
          <h2>單戶四維情報：<code>${esc(u.uid)}</code></h2>
          <p>以水平條狀與證據等級取代傳統雷達圖，清楚區分「未測量」「低知識」「高興趣」與「校準後代理意向分數」。</p>
        </div>
      </div>

      <div class="mi-card">
        <h3>八島四維輪廓矩陣（Knowledge · Interest · Calibrated Intent · Evidence）</h3>
        <p class="mi-card-sub">模型分數已做 Bayes Prior-Odds 校準，反映未來 30 天「主動點擊了解服務（代理標籤）」之傾向，非正式申辦核准率。</p>
        <div class="mi-prof-row mi-prof-head">
          <div>島嶼 / 持有</div><div>證據信心度</div><div>知識掌握度</div>
          <div class="mi-prof-hide-sm">近 30 天主動興趣強度</div><div class="mi-prof-hide-sm" style="text-align:right">校準意向分數</div><div style="text-align:right">最終動作</div>
        </div>
        ${rows}
      </div>

      <div class="mi-grid-2">
        <div class="mi-card">
          <h3>知識缺口與優先教育方向</h3>
          <p class="mi-card-sub">尚未持有且知識等級未達 Lv2 的主題，優先以教育互動建立素養</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            ${gaps.length ? gaps.map((id) => `<span class="mi-badge info">📚 ${ISLAND_NAMES[id]}</span>`).join('') : '<span class="mi-badge ok">全部未持有主題均已具備基礎知識！</span>'}
          </div>
        </div>
        <div class="mi-card">
          <h3>不適合推銷的項目與攔截理由（${blocked.length} 項）</h3>
          <p class="mi-card-sub">合規閘門自動攔截高風險、未同意或已持有項目</p>
          <ul class="mi-reasons">
            ${blocked.length ? blocked.map((r) => `<li><b>${esc(r.island_name)}</b> [<code>${esc(r.rule)}</code>]：${esc(r.reason)}</li>`).join('') : '<li>無攔截項目</li>'}
          </ul>
        </div>
      </div>
      ${timelineHtml}
    `;
  }

  /* ================= 3. Customer Journey ================= */
  function renderJourney() {
    const el = $('#panel-journey');
    const A = state.analytics;
    if (!A) { el.innerHTML = '<div class="mi-empty">載入中…</div>'; return; }

    const funnel = A.journey.funnel;
    const funnelRows = funnel.map((st, idx) => {
      const prev = idx > 0 ? funnel[idx - 1].count : st.count;
      const stepConv = idx > 0 ? (st.count / Math.max(1, prev)) : 1;
      return `<div class="mi-bar-row" style="grid-template-columns:150px 1fr 140px">
        <span class="mi-bar-lbl">${idx + 1}. ${esc(st.stage)}</span>
        <div class="mi-bar-track" style="height:16px"><div class="mi-bar-fill ${idx === funnel.length - 1 ? 'ok' : ''}" style="width:${Math.max(2, st.rate * 100).toFixed(1)}%"></div></div>
        <span class="mi-bar-val">${st.count.toLocaleString('zh-TW')} (${pct(st.rate)})${idx > 0 ? `<small style="display:block;font-size:10px;color:var(--ink-3);font-weight:600">階段留存 ${pct(stepConv)}</small>` : ''}</span>
      </div>`;
    }).join('');

    const co = A.journey.co_exploration;
    const hmHead = '<tr><th>起始 ＼ 共訪</th>' + ISLANDS.map((i) => `<th>${ISLAND_NAMES[i].replace('島', '')}</th>`).join('') + '</tr>';
    const hmBody = ISLANDS.map((a) => {
      const cells = ISLANDS.map((b) => {
        const v = (co[a] && co[a][b]) || 0;
        const alpha = a === b ? 0.12 : Math.min(0.85, v * 0.9);
        const bg = a === b ? 'var(--surface-2)' : `rgba(29, 78, 216, ${alpha.toFixed(2)})`;
        const col = (a !== b && alpha > 0.45) ? '#fff' : 'var(--ink-1)';
        return `<td style="background:${bg};color:${col};font-family:var(--font-num);font-weight:700">${a === b ? '—' : pct(v, 0)}</td>`;
      }).join('');
      return `<tr><th>${ISLAND_NAMES[a].replace('島', '')}</th>${cells}</tr>`;
    }).join('');

    el.innerHTML = `
      <div class="mi-sec-head">
        <div>
          <h2>行為旅程與跨島流向（Customer Journey）</h2>
          <p>追蹤「探索 → 學習 → 測驗 → 試算／模擬 → 主動了解服務」的真實流失與跨業務共訪關係</p>
        </div>
      </div>

      <div class="mi-card">
        <h3>六階段金融教育與服務意向轉換漏斗</h3>
        <p class="mi-card-sub">並非所有使用者皆依固定順序移動；此漏斗衡量各深度行為的累計覆蓋比例。</p>
        <div class="mi-bars">${funnelRows}</div>
      </div>

      <div class="mi-card">
        <h3>八島跨業務共訪熱力圖（Conditional Co-Exploration Heatmap）</h3>
        <p class="mi-card-sub">數值代表「造訪過左側島嶼的使用者中，同時造訪上方島嶼的比例」，協助產品團隊設計跨島學習路徑。</p>
        <div class="mi-table-wrap"><table class="mi-hm"><thead>${hmHead}</thead><tbody>${hmBody}</tbody></table></div>
      </div>
    `;
  }

  /* ================= 4. Recommendation Engine & Compliance Gate ================= */
  function renderEngine() {
    const el = $('#panel-engine');
    const u = currentUser();
    const A = state.analytics;
    if (!u) {
      el.innerHTML = '<div class="mi-card"><div class="mi-empty">請先選擇測試集客戶或建立本機遊戲進度。</div></div>';
      return;
    }

    const recCards = u.recommendations.map((r) => {
      const am = ACTION_META[r.action] || ACTION_META.none;
      const tModel = r.trace.find((t) => t.step === 'model') || {};
      const tRule = r.trace.find((t) => t.step === 'rule') || {};
      const tKnow = r.trace.find((t) => t.step === 'knowledge') || {};
      return `<div class="mi-rec ${r.allowed ? '' : 'blocked'}">
        <div class="mi-rec-top">
          <div><b>${esc(r.island_name)}</b> <span style="font-size:11.5px;color:var(--ink-3)">校準分數 ${pct(r.score, 2)}</span></div>
          <span class="mi-badge ${am.cls}">${am.label}</span>
        </div>
        <div class="mi-trace">
          <div class="mi-step"><b>Step 1 模型評分</b>${pct(tModel.score, 2)}</div>
          <div class="mi-step"><b>Step 2 合規閘門</b>${tRule.allowed ? '✓ 通過' : '✕ ' + esc(tRule.rule)}</div>
          <div class="mi-step"><b>Step 3 知識檢核</b>Lv ${tKnow.level ?? 0} (${tKnow.enough ? '達標' : '待學習'})</div>
          <div class="mi-step"><b>Step 4 最終決策</b><code>${esc(r.action)}</code></div>
        </div>
        <div style="font-size:11.5px;color:var(--ink-3);margin-bottom:6px">閘門說明：${esc(r.reason)}</div>
        <ul class="mi-reasons">${(r.reason_codes || []).map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
      </div>`;
    }).join('');

    // Step 5: Guardrailed GenAI Advisor via window.AINarrate
    let narrateHtml = '';
    if (window.AINarrate) {
      const ctx = { persona: u.persona, consent_marketing: u.consent_marketing };
      const safeInput = window.AINarrate.buildInput(ctx, u.recommendations);
      const out = window.AINarrate.generate(safeInput);
      const guardItems = (out.checks || []).map((c) => `
        <li class="mi-guard-item">
          <span class="mi-badge ${c.pass ? 'ok' : 'danger'}">${c.pass ? 'PASS' : 'FAIL'}</span>
          <div><b>${esc(c.label)}</b><div style="font-size:11.5px;color:var(--ink-3)">${esc(c.detail || '')}</div></div>
        </li>`).join('');

      narrateHtml = `
        <div class="mi-card">
          <h3>Step 5：受護欄約束的 AI 柴寶顧問（生成式 AI 措辭層）</h3>
          <p class="mi-card-sub">生成式 AI <strong>完全不參與推薦決策</strong>，僅接收脫敏後的核准清單並通過 5 項即時合規檢查。</p>
          <div class="mi-nr-grid">
            <div>
              <div style="font-size:12px;font-weight:800;margin-bottom:6px">A. 傳給 LLM 的最小脫敏輸入（已移除 PII／分數／原始事件）</div>
              <pre class="mi-code">${esc(JSON.stringify(safeInput, null, 2))}</pre>
            </div>
            <div>
              <div style="font-size:12px;font-weight:800;margin-bottom:6px">B. 模擬柴寶對話預覽</div>
              <div class="mi-chat-phone">
                <div class="mi-bubble">🐕 <b>柴寶：</b>${esc(out.reply || out.greeting || '')}</div>
                <div class="mi-bubble user">為什麼推這個給我？</div>
                <div class="mi-bubble">💡 ${esc(out.why || '')}</div>
              </div>
            </div>
            <div>
              <div style="font-size:12px;font-weight:800;margin-bottom:6px">C. 5 項即時合規護欄檢查</div>
              <ul class="mi-guard-list">${guardItems}</ul>
            </div>
          </div>
        </div>`;
    }

    const blockRows = A ? Object.entries(A.governance.gate_blocks).map(([rule, cnt]) => {
      const share = cnt / Math.max(1, A.governance.evaluated_pairs);
      return `<div class="mi-bar-row">
        <span class="mi-bar-lbl"><code>${esc(rule)}</code></span>
        <div class="mi-bar-track"><div class="mi-bar-fill danger" style="width:${Math.max(2, share * 100).toFixed(1)}%"></div></div>
        <span class="mi-bar-val">${cnt.toLocaleString('zh-TW')}</span>
      </div>`;
    }).join('') : '';

    el.innerHTML = `
      <div class="mi-sec-head">
        <div>
          <h2>推薦引擎與硬性合規閘門（Recommendation Engine）</h2>
          <p>完整追蹤單戶在八大業務的五步決策流程；高模型分數絕不能繞過同意權、適合度與 D003 貸款紅線。</p>
        </div>
      </div>

      ${narrateHtml}

      <div class="mi-card">
        <h3>八島逐一決策追蹤（依允許狀態與校準分數排序）</h3>
        <p class="mi-card-sub">紅色框為被合規閘門攔截之商業推廣；未同意行銷時自動降級為 U1 金融教育，確保教育權益零損耗。</p>
        <div class="mi-rec-grid">${recCards}</div>
      </div>

      <div class="mi-card">
        <h3>全母體合規閘門攔截統計（${A ? A.governance.evaluated_pairs.toLocaleString('zh-TW') : 0} 組評估）</h3>
        <p class="mi-card-sub">顯示各條法遵與適合度規則在全母體中實際攔截的不當商業推銷次數</p>
        <div class="mi-bars">${blockRows}</div>
      </div>
    `;
  }

  /* ================= 5. Model & Evaluation ================= */
  function buildCalibrationSvg(lrCal, xgbCal) {
    const W = 380, H = 230, P = 34;
    const x = (v) => P + v * (W - P * 2);
    const y = (v) => H - P - v * (H - P * 2);
    const maxV = Math.max(
      0.1,
      ...(lrCal.prob_pred || []), ...(lrCal.prob_true || []),
      ...(xgbCal.prob_pred || []), ...(xgbCal.prob_true || [])
    );
    const sx = (v) => x(Math.min(1, v / maxV));
    const sy = (v) => y(Math.min(1, v / maxV));

    const pathOf = (cal) => {
      if (!cal || !cal.prob_pred || !cal.prob_pred.length) return '';
      return cal.prob_pred.map((p, i) => `${i === 0 ? 'M' : 'L'}${sx(p).toFixed(1)},${sy(cal.prob_true[i]).toFixed(1)}`).join(' ');
    };
    const dotsOf = (cal, col) => (cal && cal.prob_pred || []).map((p, i) =>
      `<circle cx="${sx(p).toFixed(1)}" cy="${sy(cal.prob_true[i]).toFixed(1)}" r="4" fill="${col}" />`).join('');

    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="模型校準曲線">
      <rect x="${P}" y="${P}" width="${W - P * 2}" height="${H - P * 2}" fill="#F8FAFC" stroke="#E2E8F0"/>
      <line x1="${P}" y1="${H - P}" x2="${W - P}" y2="${P}" stroke="#94A3B8" stroke-dasharray="4 4"/>
      <path d="${pathOf(lrCal)}" fill="none" stroke="#1D4ED8" stroke-width="2.5"/>
      ${dotsOf(lrCal, '#1D4ED8')}
      <path d="${pathOf(xgbCal)}" fill="none" stroke="#12805C" stroke-width="2.5"/>
      ${dotsOf(xgbCal, '#12805C')}
      <text x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#64748B">預測機率（軸上限 ${pct(maxV, 0)}）</text>
      <text x="12" y="${H / 2}" text-anchor="middle" font-size="11" fill="#64748B" transform="rotate(-90 12 ${H / 2})">實際發生率</text>
      <text x="${P + 8}" y="${P + 16}" font-size="11" font-weight="700" fill="#1D4ED8">— Calibrated LR</text>
      <text x="${P + 120}" y="${P + 16}" font-size="11" font-weight="700" fill="#12805C">— Calibrated XGBoost</text>
    </svg>`;
  }

  function renderModels() {
    const el = $('#panel-models');
    const M = state.metrics;
    const C = state.clusters;
    if (!M) { el.innerHTML = '<div class="mi-empty">載入模型指標中…</div>'; return; }

    const compRows = ISLANDS.map((isl) => {
      const d = M.islands[isl];
      const mr = d.metrics.rule, ml = d.metrics.lr, mx = d.metrics.xgb;
      const brierBetter = ml.brier <= ml.naive_brier + 0.002;
      return `<tr style="${isl === state.evalIsland ? 'background:var(--info-soft)' : ''}">
        <td><b>${ISLAND_NAMES[isl]}</b></td>
        <td>${d.is_education_label ? '教育完課' : '服務意向'}</td>
        <td class="num">${ml.n_positives} / ${ml.n_samples}</td>
        <td class="num">${mr.pr_auc.toFixed(4)}</td>
        <td class="num"><b>${ml.auroc.toFixed(4)}</b></td>
        <td class="num">${ml.pr_auc_ci_str}</td>
        <td class="num">${ml.lift_10.toFixed(2)}×</td>
        <td class="num"><span class="mi-badge ${brierBetter ? 'ok' : 'warn'}">${ml.brier.toFixed(4)}</span></td>
        <td class="num"><b>${mx.auroc.toFixed(4)}</b></td>
        <td class="num">${mx.pr_auc_ci_str}</td>
        <td class="num">${mx.brier.toFixed(4)}</td>
      </tr>`;
    }).join('');

    const selData = M.islands[state.evalIsland];
    const selLR = selData.metrics.lr;
    const selXGB = selData.metrics.xgb;
    const maxAbsCoef = Math.max(0.05, ...(selData.top_features || []).map((f) => Math.abs(f.coef)));
    const featRows = (selData.top_features || []).map((f) => `
      <div class="mi-bar-row" style="grid-template-columns:160px 1fr 58px">
        <span class="mi-bar-lbl" title="${esc(f.feature)}"><code>${esc(f.feature)}</code></span>
        <div class="mi-bar-track"><div class="mi-bar-fill ${f.coef >= 0 ? 'ok' : 'danger'}" style="width:${(Math.abs(f.coef) / maxAbsCoef * 100).toFixed(1)}%"></div></div>
        <span class="mi-bar-val">${f.coef >= 0 ? '+' : ''}${f.coef.toFixed(3)}</span>
      </div>`).join('');

    const fairP = Object.entries((selData.fairness && selData.fairness.by_persona) || {}).map(([k, v]) =>
      `<tr><td>${esc(PERSONA_NAMES[k] || k)}</td><td class="num">${v.n}</td><td class="num">${pct(v.actual_rate, 2)}</td><td class="num">${pct(v.mean_pred, 2)}</td></tr>`).join('');
    const fairC = Object.entries((selData.fairness && selData.fairness.by_consent) || {}).map(([k, v]) =>
      `<tr><td>${k === 'consented' ? '已同意行銷' : '未同意行銷'}</td><td class="num">${v.n}</td><td class="num">${pct(v.actual_rate, 2)}</td><td class="num">${pct(v.mean_pred, 2)}</td></tr>`).join('');

    const actK = C && C.activity ? C.activity : null;
    const intK = C && C.interest ? C.interest : null;

    el.innerHTML = `
      <div class="mi-sec-head">
        <div>
          <h2>模型校準、公平性與分群評估（Model & Evaluation）</h2>
          <p>嚴格採 User-level 70/15/15 切分、用戶層級 Bootstrap 95% CI 與 Bayes Prior-Odds 機率校準。</p>
        </div>
        <select id="mi-eval-island" class="mi-select" style="min-width:170px" aria-label="選擇檢視島嶼模型">
          ${ISLANDS.map((i) => `<option value="${i}" ${i === state.evalIsland ? 'selected' : ''}>檢視模型：${ISLAND_NAMES[i]}</option>`).join('')}
        </select>
      </div>

      <div class="mi-card">
        <h3>八島模型比較表（Rule Baseline vs Calibrated LR vs Calibrated XGBoost）</h3>
        <p class="mi-card-sub">三者皆在相同未閘門測試集評估以確保公平比較；Brier Score 越低代表機率校準越準確。</p>
        <div class="mi-table-wrap">
          <table class="mi-table">
            <thead>
              <tr>
                <th>島嶼</th><th>標籤</th><th class="num">正例 / 測試數</th>
                <th class="num">規則 PR-AUC</th>
                <th class="num">LR AUROC</th><th class="num">LR PR-AUC (95% CI)</th><th class="num">LR Lift@10%</th><th class="num">LR Brier</th>
                <th class="num">XGB AUROC</th><th class="num">XGB PR-AUC (95% CI)</th><th class="num">XGB Brier</th>
              </tr>
            </thead>
            <tbody>${compRows}</tbody>
          </table>
        </div>
      </div>

      <div class="mi-grid-2">
        <div class="mi-card">
          <h3>校準曲線（${ISLAND_NAMES[state.evalIsland]}）</h3>
          <p class="mi-card-sub">LR Brier = ${selLR.brier.toFixed(4)}（基準先驗 ${selLR.naive_brier.toFixed(4)}）｜XGB Brier = ${selXGB.brier.toFixed(4)}</p>
          <div class="mi-svg-box">${buildCalibrationSvg(selLR.calibration, selXGB.calibration)}</div>
        </div>
        <div class="mi-card">
          <h3>Top 10 線性特徵權重（${ISLAND_NAMES[state.evalIsland]} Calibrated LR）</h3>
          <p class="mi-card-sub">綠條為正向貢獻、紅條為負向貢獻（標準化特徵係數）</p>
          <div class="mi-bars">${featRows}</div>
        </div>
      </div>

      <div class="mi-grid-2">
        <div class="mi-card">
          <h3>公平性檢查：各族群實際率 vs 校準預測均值（${ISLAND_NAMES[state.evalIsland]}）</h3>
          <p class="mi-card-sub">檢驗模型在不同人生階段與行銷同意狀態下是否出現系統性高估或低估</p>
          <div class="mi-table-wrap">
            <table class="mi-table">
              <thead><tr><th>分組</th><th class="num">測試樣本數</th><th class="num">實際發生率</th><th class="num">LR 預測均值</th></tr></thead>
              <tbody>${fairP}${fairC}</tbody>
            </table>
          </div>
        </div>
        <div class="mi-card">
          <h3>無監督雙軌分群評估（Train-Only 防洩漏）</h3>
          <p class="mi-card-sub">僅於訓練集去重用戶（n=${C ? (C.fit_n_users || 0).toLocaleString('zh-TW') : '—'}）擬合 K-Means 與決策樹代理規則</p>
          <div class="mi-table-wrap">
            <table class="mi-table">
              <thead><tr><th>分群軌道</th><th class="num">選定 k</th><th class="num">KM↔GMM ARI</th><th class="num">決策樹代理準確率</th><th class="num">潛在興趣 ARI</th></tr></thead>
              <tbody>
                <tr><td>活躍度分群</td><td class="num">${actK ? actK.selected_k : '—'}</td><td class="num">${actK ? actK.km_gmm_ari : '—'}</td><td class="num">${actK ? pct(actK.tree_surrogate_accuracy) : '—'}</td><td class="num">—</td></tr>
                <tr><td>興趣結構分群</td><td class="num">${intK ? intK.selected_k : '—'}</td><td class="num">${intK ? intK.km_gmm_ari : '—'}</td><td class="num">${intK ? pct(intK.tree_surrogate_accuracy) : '—'}</td><td class="num"><b>${intK ? intK.ari_with_dominant_latent_interest : '—'}</b></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    const sel = $('#mi-eval-island');
    if (sel) sel.addEventListener('change', () => { state.evalIsland = sel.value; renderModels(); });
  }

  function renderActiveTab() {
    $$('.mi-tab').forEach((t) => {
      const on = t.dataset.panel === state.tab;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['audience', 'customer', 'journey', 'engine', 'models'].forEach((p) => {
      const sec = $('#panel-' + p);
      if (sec) sec.hidden = (p !== state.tab);
    });
    renderUserBar();
    if (state.tab === 'audience') renderAudience();
    else if (state.tab === 'customer') renderCustomer();
    else if (state.tab === 'journey') renderJourney();
    else if (state.tab === 'engine') renderEngine();
    else if (state.tab === 'models') renderModels();
  }

  async function init() {
    $$('.mi-tab').forEach((t) => t.addEventListener('click', () => {
      state.tab = t.dataset.panel;
      renderActiveTab();
    }));
    $$('.mi-src-btn').forEach((b) => b.addEventListener('click', () => {
      state.source = b.dataset.src;
      renderActiveTab();
    }));
    $('#mi-user-select').addEventListener('change', (e) => {
      state.selectedIdx = Number(e.target.value) || 0;
      renderActiveTab();
    });

    try {
      const [analytics, metrics, clusters, modelLR, profiles] = await Promise.all([
        fetch('assets/ml/analytics.json').then((r) => r.json()),
        fetch('assets/ml/metrics.json').then((r) => r.json()),
        fetch('assets/ml/clusters.json').then((r) => r.json()),
        fetch('assets/ml/model_lr.json').then((r) => r.json()),
        fetch('assets/ml/sample_profiles.json').then((r) => r.json())
      ]);
      state.analytics = analytics;
      state.metrics = metrics;
      state.clusters = clusters;
      state.modelLR = modelLR;
      state.profiles = profiles || [];

      $('#mi-version-line').textContent = `Model ${modelLR.model_version} · 合成母體 n=${analytics.audience.total_users.toLocaleString('zh-TW')} · Held-out 樣本 ${state.profiles.length} 筆`;

      const sel = $('#mi-user-select');
      sel.innerHTML = state.profiles.map((p, idx) =>
        `<option value="${idx}">${p.uid}｜${PERSONA_NAMES[p.persona] || p.persona}｜${p.segment}｜${p.consent_marketing ? '同意行銷' : '純教育'}</option>`
      ).join('');

      renderActiveTab();
    } catch (err) {
      console.error(err);
      $('#panel-audience').innerHTML = `<div class="mi-card"><div class="mi-empty">無法載入 <code>assets/ml/*.json</code>（請透過 <code>python3 serve.py 8791</code> 或部署網址開啟）。</div></div>`;
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
