/* 柴寶島 S4 — 個人化金融主頁（Dashboard-first）＋ AI 柴寶學習夥伴（AI-first）＋ 3D 群島入口 */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const h = (...a) => SB.h(...a);

  const ISLAND_META = {
    savings: { name: '存款島', sub: '複利與緊急預備金', icon: '🌳', tone: 'var(--p-mint)' },
    payment: { name: '支付島', sub: '防詐雷達與安全轉帳', icon: '⚓', tone: 'var(--p-sky)' },
    credit:  { name: '卡片島', sub: '帳單全額與信用累積', icon: '⛰️', tone: 'var(--p-peach)' },
    invest:  { name: '投資島', sub: '定期定額與風險配置', icon: '🌲', tone: 'var(--p-mint)' },
    loan:    { name: '貸款島', sub: 'APR 試算與還款紀律', icon: '🌉', tone: 'var(--p-yellow)' },
    insure:  { name: '保險島', sub: '醫療意外與風險轉嫁', icon: '🗼', tone: 'var(--p-lav)' },
    fx:      { name: '外匯島', sub: '匯率價差與分批換匯', icon: '✈️', tone: 'var(--p-sky)' },
    trust:   { name: '信託島', sub: '安養防詐與教育信託', icon: '🏛️', tone: 'var(--p-lav)' },
  };

  const CONF_LABEL = {
    unmeasured: '尚未探索',
    low: '剛起步',
    medium: '持續累積',
    high: '資料充分',
  };

  function injectCSS() {
    SB.css('home-hub', `
      #hub-wrap {
        position: absolute; inset: 0; width: 100%; max-width: 100%;
        overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch;
        background: var(--surface-1, #F7F8FA);
        padding: 68px 14px 104px;
        z-index: 6;
        box-sizing: border-box;
      }
      #hub-wrap * { box-sizing: border-box; min-width: 0; }
      #hub-wrap[hidden] { display: none !important; }
      .hb-mode-bar {
        position: absolute; top: 58px; left: 50%; transform: translateX(-50%);
        z-index: 26; display: inline-flex; gap: 4px;
        background: rgba(255,255,255,.94); backdrop-filter: blur(10px);
        padding: 4px; border-radius: 999px;
        border: 1px solid rgba(15,23,42,.08);
        box-shadow: 0 4px 16px rgba(15,23,42,.10);
      }
      .hb-mode-btn {
        border: 0; background: transparent; color: var(--ink-2, #4B5565);
        font: 700 12.5px/1 var(--font-sans); padding: 8px 14px; border-radius: 999px;
        cursor: pointer; transition: all .16s ease; white-space: nowrap;
      }
      .hb-mode-btn.on {
        background: var(--chb-red, #C82B24); color: #fff;
        box-shadow: 0 2px 8px rgba(200,43,36,.28);
      }
      .hb-top {
        display: flex; align-items: center; justify-content: space-between;
        margin: 34px 0 14px; gap: 10px;
      }
      .hb-greet h2 { font-size: 20px; font-weight: 900; color: var(--ink-1); margin: 0; }
      .hb-greet p { font-size: 12.5px; color: var(--ink-3); margin: 2px 0 0; }
      .hb-coins {
        display: inline-flex; align-items: center; gap: 6px;
        background: var(--surface-0); border: 1px solid var(--border-1);
        padding: 7px 12px; border-radius: 999px; font-weight: 800; font-size: 13px;
        box-shadow: var(--shadow-sm); white-space: nowrap;
      }
      .hb-consent-pill {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 10px 14px; border-radius: 14px; margin-bottom: 14px;
        font-size: 12px; line-height: 1.45;
      }
      .hb-consent-pill.edu-only { background: var(--ok-soft); color: #0B5E44; border: 1px solid #BCE5D6; }
      .hb-consent-pill.mkt-on { background: var(--info-soft); color: #1E40AF; border: 1px solid #C7DBFE; }
      .hb-consent-pill button {
        border: 0; background: rgba(255,255,255,.85); color: inherit;
        font-weight: 800; font-size: 11.5px; padding: 6px 10px; border-radius: 999px;
        cursor: pointer; flex-shrink: 0;
      }
      .hb-ai-card {
        background: linear-gradient(135deg, #FFFFFF 0%, #FFFBF0 100%);
        border: 1px solid #F3DFB0; border-radius: 22px; padding: 16px;
        box-shadow: var(--shadow-sm); margin-bottom: 14px;
      }
      .hb-ai-head { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
      .hb-ai-head img { width: 48px; height: 48px; object-fit: contain; flex-shrink: 0; }
      .hb-ai-tag {
        display: inline-block; font-size: 10.5px; font-weight: 800;
        color: #9A5B00; background: var(--p-yellow); padding: 3px 8px; border-radius: 999px;
        margin-bottom: 3px;
      }
      .hb-ai-title { font-size: 15.5px; font-weight: 900; color: var(--ink-1); }
      .hb-ai-msg { font-size: 13px; color: var(--ink-2); line-height: 1.55; margin-bottom: 12px; }
      .hb-ai-reason {
        font-size: 11.5px; color: var(--ink-3); background: rgba(15,23,42,.03);
        padding: 8px 10px; border-radius: 10px; margin-bottom: 12px;
      }
      .hb-ai-actions { display: flex; gap: 8px; }
      .hb-btn {
        flex: 1; border: 0; border-radius: 12px; padding: 11px 12px;
        font: 800 13px/1 var(--font-sans); cursor: pointer; min-height: 42px;
      }
      .hb-btn.primary { background: var(--chb-red); color: #fff; }
      .hb-btn.ghost { background: var(--surface-2); color: var(--ink-1); }

      .hb-quick {
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 16px;
      }
      .hb-qbtn {
        border: 1px solid var(--border-1); background: var(--surface-0);
        border-radius: 16px; padding: 12px 8px; text-align: center; cursor: pointer;
        box-shadow: var(--shadow-sm);
      }
      .hb-qbtn span { display: block; font-size: 20px; margin-bottom: 4px; }
      .hb-qbtn b { display: block; font-size: 12px; color: var(--ink-1); }
      .hb-qbtn small { display: block; font-size: 10.5px; color: var(--ink-3); margin-top: 2px; }

      .hb-sec-head {
        display: flex; align-items: baseline; justify-content: space-between;
        margin: 4px 2px 10px;
      }
      .hb-sec-head h3 { font-size: 14.5px; font-weight: 900; color: var(--ink-1); margin: 0; }
      .hb-sec-head span { font-size: 11.5px; color: var(--ink-3); }

      .hb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
      .hb-isl {
        background: var(--surface-0); border: 1px solid var(--border-1);
        border-radius: 18px; padding: 12px; text-align: left; cursor: pointer;
        box-shadow: var(--shadow-sm); display: flex; flex-direction: column; gap: 6px;
      }
      .hb-isl-top { display: flex; align-items: center; justify-content: space-between; }
      .hb-isl-ic {
        width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center;
        font-size: 18px;
      }
      .hb-isl-lv {
        font-size: 10.5px; font-weight: 800; padding: 3px 7px; border-radius: 999px;
        background: var(--surface-2); color: var(--ink-2);
      }
      .hb-isl-lv.done { background: var(--ok-soft); color: var(--ok); }
      .hb-isl-name { font-size: 14px; font-weight: 900; color: var(--ink-1); }
      .hb-isl-sub { font-size: 11px; color: var(--ink-3); line-height: 1.35; }
      .hb-bar { height: 5px; background: var(--surface-2); border-radius: 999px; overflow: hidden; margin-top: 2px; }
      .hb-bar i { display: block; height: 100%; background: var(--ok); border-radius: 999px; }
      .hb-isl-foot { display: flex; justify-content: space-between; font-size: 10.5px; color: var(--ink-3); }

      .hb-world-cta {
        background: linear-gradient(135deg, #0E4A66 0%, #17789E 100%);
        color: #fff; border-radius: 20px; padding: 16px;
        display: flex; align-items: center; justify-content: space-between; gap: 12px;
        cursor: pointer; border: 0; width: 100%; text-align: left;
        box-shadow: 0 8px 20px rgba(14,74,102,.24);
      }
      .hb-world-cta b { display: block; font-size: 15px; margin-bottom: 3px; }
      .hb-world-cta span { font-size: 12px; opacity: .9; }
      .hb-world-cta .go {
        background: #fff; color: #0E4A66; font-weight: 900; font-size: 12.5px;
        padding: 9px 14px; border-radius: 999px; white-space: nowrap; flex-shrink: 0;
      }
    `);
  }

  function pickRecommendation(profiles) {
    const S = SB.state;
    const mkt = !!(S.consent && S.consent.marketing);
    const route = (S.route && S.route.length) ? S.route : SB.ISLAND_IDS;

    // 1. If not onboarded yet, offer gentle optional 30-sec setup + starter island
    if (!S.onboarded) {
      return {
        tag: 'AI 柴寶・新手輕鬆起步',
        title: '花 30 秒告訴柴寶你的理財目標，或直接開始探索',
        msg: '不用購買任何金融商品也能升到滿級。先從「存款島」1 分鐘複利圖解或小遊戲開始吧！',
        reason: '依據：首次造訪（證據狀態：尚未測量），採零門檻教育優先路徑。',
        primaryLabel: '🎯 30 秒設定目標',
        primaryAction: () => SB.learn && SB.learn.onboarding && SB.learn.onboarding(),
        secondaryLabel: '🌳 先玩存款島',
        secondaryAction: () => SB.panel && SB.panel.open('savings'),
      };
    }

    // 2. Find highest-priority knowledge gap along user's route
    const byId = Object.fromEntries(profiles.map((p) => [p.id, p]));
    const targetId = route.find((id) => byId[id] && byId[id].env < 2) || route[0] || 'savings';
    const p = byId[targetId] || profiles[0];
    const meta = ISLAND_META[targetId] || { name: targetId, sub: '' };

    if (targetId === 'loan') {
      return {
        tag: 'AI 柴寶・責任金融學習建議',
        title: `先認識「${meta.name}」的 APR 與負債比`,
        msg: '貸款前先看懂總費用年百分率與還款紀律，柴寶只提供教育與試算，絕不推銷借錢投資。',
        reason: `依據：${meta.name}目前等級 Lv${p.env}（${CONF_LABEL[p.confidence]}），依 D003/D009 原則優先教育。`,
        primaryLabel: `前往${meta.name}學習`,
        primaryAction: () => { SB.track('rec_click', targetId, 1, { source: 'recommendation' }); SB.panel && SB.panel.open(targetId); },
        secondaryLabel: '🏫 去財寶大學',
        secondaryAction: () => SB.learn && SB.learn.openUniversity && SB.learn.openUniversity(targetId),
      };
    }

    return {
      tag: mkt ? 'AI 柴寶・個人化下一步' : 'AI 柴寶・純金融教育模式',
      title: `今天推薦探索：${meta.icon} ${meta.name}`,
      msg: p.evidence === 0
        ? `你還沒逛過${meta.name}（${meta.sub}），讀完 4 張黏土圖解就能解鎖第一個知識里程碑！`
        : `${meta.name}目前 Lv${p.env}，再完成一次小遊戲或測驗就能讓島嶼建築繼續升級。`,
      reason: mkt
        ? `依據：你的目標航線＋${meta.name}知識缺口（${CONF_LABEL[p.confidence]}），符合公平待客規則。`
        : `依據：你已關閉個人化行銷，柴寶僅依學習進度推薦教育內容（U1），絕不推銷金融商品。`,
      primaryLabel: `開啟${meta.name}`,
      primaryAction: () => { SB.track('rec_click', targetId, 1, { source: 'recommendation' }); SB.panel && SB.panel.open(targetId); },
      secondaryLabel: '🏝️ 進 3D 世界看島',
      secondaryAction: () => SB.homeHub.setMode('world'),
    };
  }

  let mode = 'hub'; // 'hub' (Dashboard+AI) | 'world' (3D Map)
  let hubEl = null;
  let modeBar = null;

  function render() {
    if (!hubEl) return;
    const S = SB.state;
    const profiles = SB.getProfile8D();
    const totalLv = profiles.reduce((s, p) => s + p.env, 0);
    const credits = Object.values(S.uniCourses || {}).filter(Boolean).length;
    const mkt = !!(S.consent && S.consent.marketing);
    const rec = pickRecommendation(profiles);
    const name = (S.profile && S.profile.name) ? S.profile.name : '探索者';

    hubEl.innerHTML = '';

    // 1. Top Greeting
    hubEl.append(
      h('div', { class: 'hb-top' },
        h('div', { class: 'hb-greet' },
          h('h2', null, `嗨，${name}`),
          h('p', null, `八島總等級 ${totalLv} / 24・財寶大學 ${credits} / 16 學分`)),
        h('div', { class: 'hb-coins', 'aria-label': '柴寶幣' }, '🪙 ', h('span', { class: 'sb-coin-num' }, SB.fmt(S.coins))))
    );

    // 2. Privacy / Consent Autonomy Banner
    hubEl.append(
      h('div', { class: 'hb-consent-pill ' + (mkt ? 'mkt-on' : 'edu-only') },
        h('span', null, mkt
          ? '🔐 個人化行銷推薦：已開啟（僅推適合且可解釋之服務）'
          : '🛡️ 純金融教育模式：未開啟行銷推薦，所有課程與升級完全免費保留'),
        h('button', {
          type: 'button',
          onclick: () => {
            SB.setMarketingConsent(!mkt);
            SB.toast(!mkt ? '已開啟個人化推薦（可隨時關閉）' : '已切換為純金融教育模式', '🛡️');
            render();
          }
        }, mkt ? '改為純教育' : '開啟推薦'))
    );

    // 3. AI Shiba Companion Card
    hubEl.append(
      h('section', { class: 'hb-ai-card', 'aria-label': 'AI 柴寶學習夥伴' },
        h('div', { class: 'hb-ai-head' },
          SB.img('shiba-cheer', '柴寶'),
          h('div', null,
            h('span', { class: 'hb-ai-tag' }, rec.tag),
            h('div', { class: 'hb-ai-title' }, rec.title))),
        h('p', { class: 'hb-ai-msg' }, rec.msg),
        h('div', { class: 'hb-ai-reason' }, '💡 ', rec.reason),
        h('div', { class: 'hb-ai-actions' },
          h('button', { type: 'button', class: 'hb-btn primary', onclick: rec.primaryAction }, rec.primaryLabel),
          h('button', { type: 'button', class: 'hb-btn ghost', onclick: rec.secondaryAction }, rec.secondaryLabel)))
    );

    // 4. Quick Shortcuts
    hubEl.append(
      h('div', { class: 'hb-quick' },
        h('button', { type: 'button', class: 'hb-qbtn', onclick: () => SB.learn && SB.learn.openUniversity && SB.learn.openUniversity() },
          h('span', null, '🏛️'), h('b', null, '財寶大學'), h('small', null, `${credits}/16 學分`)),
        h('button', { type: 'button', class: 'hb-qbtn', onclick: () => SB.learn && SB.learn.openGrowth && SB.learn.openGrowth() },
          h('span', null, '📊'), h('b', null, '8 島護照'), h('small', null, '知識與隱私')),
        h('button', { type: 'button', class: 'hb-qbtn', onclick: () => { window.open('ai.html', '_blank', 'noopener'); } },
          h('span', null, '🏦'), h('b', null, '銀行 AI 視角'), h('small', null, '查看評分邏輯')))
    );

    // 5. 8-Island Accessible Grid
    hubEl.append(
      h('div', { class: 'hb-sec-head' },
        h('h3', null, '八大金融主題（全面不鎖島）'),
        h('span', null, '點選直接學／玩／試算')),
      h('div', { class: 'hb-grid' }, profiles.map((p) => {
        const m = ISLAND_META[p.id];
        return h('button', {
          type: 'button',
          class: 'hb-isl',
          onclick: () => {
            SB.track('visit', p.id, null, { source: 'organic' });
            SB.panel && SB.panel.open(p.id);
          }
        },
          h('div', { class: 'hb-isl-top' },
            h('span', { class: 'hb-isl-ic', style: { background: m.tone } }, m.icon),
            h('span', { class: 'hb-isl-lv' + (p.env >= 2 ? ' done' : '') }, p.env === 0 ? '探索中' : `Lv ${p.env}`)),
          h('div', { class: 'hb-isl-name' }, m.name),
          h('div', { class: 'hb-isl-sub' }, m.sub),
          h('div', { class: 'hb-bar' }, h('i', { style: { width: Math.max(4, p.knowPct) + '%' } })),
          h('div', { class: 'hb-isl-foot' },
            h('span', null, CONF_LABEL[p.confidence]),
            h('span', null, p.hold > 0 ? `質感★${p.hold}` : '零持有可學')));
      }))
    );

    // 6. Enter 3D Immersive World Banner
    hubEl.append(
      h('button', { type: 'button', class: 'hb-world-cta', onclick: () => SB.homeHub.setMode('world') },
        h('div', null,
          h('b', null, '🏝️ 進入 3D 柴寶群島世界'),
          h('span', null, '旋轉觀察你的黏土建築、植被成長與漫步小人')),
        h('span', { class: 'go' }, '立即登島 →'))
    );
  }

  function applyVisibility() {
    const mapWrap = SB.$('#map-wrap');
    const hud = SB.$('#hud');
    const dock = SB.$('#dock');
    const isIslandTab = SB.$('#tabbar button[data-tab="island"]')?.classList.contains('on');

    if (modeBar) modeBar.style.display = isIslandTab ? 'inline-flex' : 'none';
    if (!isIslandTab) {
      if (hubEl) hubEl.hidden = true;
      return;
    }

    if (mode === 'hub') {
      if (hubEl) hubEl.hidden = false;
      if (mapWrap) mapWrap.style.display = 'none';
      if (hud) hud.style.display = 'none';
      if (dock) dock.style.display = 'none';
      render();
    } else {
      if (hubEl) hubEl.hidden = true;
      if (mapWrap) mapWrap.style.display = '';
      if (hud) hud.style.display = '';
      if (dock) dock.style.display = '';
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event('resize'));
        if (SB.map && typeof SB.map.refresh === 'function') SB.map.refresh();
      });
      SB.emit('nav', { island: (SB.state && SB.state.current) || 'home' });
    }
    if (modeBar) {
      modeBar.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('on', b.dataset.mode === mode);
      });
    }
  }

  SB.homeHub = {
    init() {
      injectCSS();
      const stage = SB.$('#stage');
      if (!stage) return;

      hubEl = SB.$('#hub-wrap');
      if (!hubEl) {
        hubEl = h('main', { id: 'hub-wrap', 'aria-label': '我的柴寶個人化主頁' });
        stage.append(hubEl);
      }

      modeBar = h('div', { class: 'hb-mode-bar', role: 'tablist', 'aria-label': '柴寶島檢視模式' },
        h('button', { type: 'button', class: 'hb-mode-btn on', 'data-mode': 'hub', role: 'tab', onclick: () => SB.homeHub.setMode('hub') }, '🏠 我的主頁'),
        h('button', { type: 'button', class: 'hb-mode-btn', 'data-mode': 'world', role: 'tab', onclick: () => SB.homeHub.setMode('world') }, '🏝️ 3D 群島')
      );
      stage.append(modeBar);

      ['progress', 'holding', 'coins', 'profile', 'account', 'reset', 'consent'].forEach((ev) => {
        SB.on(ev, () => { if (mode === 'hub') render(); });
      });

      const q = new URLSearchParams(location.search);
      if (q.get('mode') === 'world') mode = 'world';
      applyVisibility();
    },
    setMode(next) {
      mode = (next === 'world') ? 'world' : 'hub';
      applyVisibility();
    },
    getMode: () => mode,
    syncVisibility: applyVisibility,
    render,
  };
})();
