/* 柴寶島 S4 — 發薪日儲蓄馬拉松主頁（問候 × 主卡 × 本站補給 × 記帳 × 賽道全景） */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const h = (...a) => SB.h(...a);

  const PLAN_BUNDLES = {
    'student-first-pot': {
      tag: '學生第一桶金路線',
      actions: [
        { icon: '📝', title: '30 天記帳與月存目標', sub: '檢視本月儲蓄進度與享樂預算', island: 'savings', kind: 'marathon-student', course: 'savings_2' },
        { icon: '💳', title: '帳單全額繳清檢核', sub: '避免循環利率吃掉你的第一桶金', island: 'credit', course: 'credit_1' },
        { icon: '📈', title: '小額定期定額試算', sub: '認識複利與微笑曲線（教育試算）', island: 'invest', course: 'invest_1' },
      ],
    },
    'travel-japan': {
      tag: '半年日本旅行路線',
      actions: [
        { icon: '🐷', title: '旅行專戶儲蓄試算', sub: '把目標拆成每月自動轉存金額', island: 'savings', course: 'savings_2' },
        { icon: '💱', title: '外匯分批換匯練習', sub: '看懂即期與現金匯差、設定換匯節奏', island: 'fx', course: 'fx_2' },
        { icon: '🛡️', title: '海外旅平險保障檢核', sub: '確認班機延誤與突發醫療防護', island: 'insure', course: 'insure_2' },
      ],
    },
    'office-car-downpayment': {
      tag: '2 年買車頭期款路線',
      actions: [
        { icon: '🏦', title: '薪轉分帳與複利試算', sub: '切出購車專戶，專款專用不挪用', island: 'savings', course: 'savings_2' },
        { icon: '🛡️', title: '行車與醫療保障檢視', sub: '先保大再保小，守住家庭現金流', island: 'insure', course: 'insure_1' },
        { icon: '🧮', title: 'APR 與月付負擔試算', sub: '僅供透明試算，確認收支比健康', island: 'loan', course: 'loan_1' },
      ],
    },
    'engineer-home-downpayment': {
      tag: '5 年買房長跑路線',
      actions: [
        { icon: '🧺', title: 'KYC 風險與長期配置', sub: '平衡成長與波動，穩健累積頭期款', island: 'invest', course: 'invest_2' },
        { icon: '⚖️', title: '房貸收支比 (DSR) 試算', sub: '評估每月合理還款水位（責任金融）', island: 'loan', course: 'loan_2' },
        { icon: '🏛️', title: '長期專款與信託認識', sub: '了解資產保全與家庭中長期規劃', island: 'trust', course: 'trust_2' },
      ],
    },
    default: {
      tag: '理財馬拉松新手起跑',
      actions: [
        { icon: '🌳', title: '緊急預備金與複利試算', sub: '1 分鐘算出自己的安全預備金水位', island: 'savings', course: 'savings_2' },
        { icon: '⚓', title: '防詐雷達與安全轉帳', sub: '守住理財第一步，遠離投資詐騙', island: 'payment', course: 'payment_1' },
        { icon: '📈', title: '定期定額微笑曲線', sub: '零持有也能先學懂長期紀律投資', island: 'invest', course: 'invest_1' },
      ],
    },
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
      .hb-back { display: inline-flex; align-items: center; height: 36px; margin: 0 0 6px; padding: 0 14px 0 10px; border: 0; border-radius: 999px; background: #fff; box-shadow: 0 2px 10px rgba(0,0,0,.06); font-size: 15px; font-weight: 700; color: var(--ink, #333); cursor: pointer; }
      #hub-wrap[hidden] { display: none !important; }

      /* 1. Compact Header */
      .hb-top {
        display: flex; align-items: center; justify-content: space-between;
        margin: 12px 2px 18px; gap: 8px;
      }
      .hb-greet h2 { font-size: 24px; font-weight: 900; color: var(--ink-1); margin: 0; line-height: 1.2; }
      .hb-greet p { font-size: 15px; font-weight: 700; color: var(--ink-2); margin: 4px 0 0; }
      .hb-top-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
      .hb-privacy-chip {
        border: 1px solid #BCE5D6; background: var(--ok-soft, #E6F7F0); color: #0B5E44;
        font: 800 13px/1 var(--font-sans); padding: 8px 11px; border-radius: 999px;
        cursor: pointer; white-space: nowrap;
      }
      .hb-privacy-chip.mkt-on {
        border-color: #C7DBFE; background: var(--info-soft, #EAF2FF); color: #1E40AF;
      }

      /* 優惠頁・理財活動輪播（由 SB.homeHub.promoCarousel 產生，放在柴好鑽會員區） */
      .hb-marquee, .hb-marquee * { box-sizing: border-box; }
      .hb-marquee {
        margin: 0 0 12px;
        border: 1px solid #E5E8EC;
        border-radius: 20px;
        background: #fff;
        box-shadow: 0 7px 20px rgba(34, 44, 56, .09);
        overflow: hidden;
      }
      .hb-mq-visual {
        position: relative;
        aspect-ratio: 12 / 5;
        overflow: hidden;
        background: #F1ECE5;
      }
      .hb-mq-poster {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .hb-mq-top {
        position: absolute;
        inset: 8px 9px auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .hb-mq-trigger,
      .hb-mq-nav {
        border: 1px solid rgba(255, 255, 255, .65);
        border-radius: 999px;
        color: #293442;
        background: rgba(255, 255, 255, .94);
        box-shadow: 0 2px 9px rgba(35, 42, 47, .12);
      }
      .hb-mq-trigger {
        min-width: 0;
        padding: 5px 9px;
        font-size: 11px;
        font-weight: 800;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .hb-mq-nav { display: flex; align-items: center; flex: none; padding: 0 2px 0 4px; }
      .hb-mq-dot,
      .hb-mq-arrow {
        border: 0;
        padding: 0;
        background: transparent;
        color: #293442;
        cursor: pointer;
      }
      .hb-mq-dot { display: grid; place-items: center; width: 20px; height: 32px; }
      .hb-mq-dot::before { content: ''; width: 6px; height: 6px; border-radius: 10px; background: #7D8996; }
      .hb-mq-dot.is-on::before { width: 12px; background: #A22B2B; }
      .hb-mq-arrow {
        width: 28px;
        height: 32px;
        border-radius: 50%;
        font-size: 20px;
        line-height: 1;
      }
      .hb-mq-body { padding: 12px 14px 14px; }
      .hb-mq-title {
        margin: 0 0 4px;
        color: #1D2836;
        font-size: clamp(15px, 4vw, 18px);
        line-height: 1.3;
        font-weight: 850;
        text-wrap: balance;
      }
      .hb-mq-desc {
        margin: 0;
        color: #4B5665;
        font-size: 12px;
        line-height: 1.45;
      }
      .hb-mq-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 7px;
        margin-top: 10px;
      }
      .hb-mq-btn {
        min-height: 36px;
        border: 1px solid transparent;
        border-radius: 999px;
        padding: 5px 12px;
        font: 800 11.5px/1.2 var(--font-sans);
        cursor: pointer;
        white-space: nowrap;
      }
      .hb-mq-btn--solid { background: #A22B2B; color: #fff; }
      .hb-mq-btn--ghost { background: #fff; border-color: #D5DAE0; color: #354254; }
      .hb-marquee button:focus-visible { outline: 2px solid #2367A2; outline-offset: 2px; }

      /* ── 發薪日儲蓄馬拉松主頁：大字、留白、一頁一個主角 ── */
      .hb-card {
        background: var(--surface-0); border: 1px solid var(--border-1);
        border-radius: var(--r-card, 24px); box-shadow: var(--shadow-sm);
        margin-bottom: 14px;
      }
      .hb-eyebrow { font-size: 13px; font-weight: 800; letter-spacing: .08em; color: var(--chb-red); margin: 0 0 6px; }

      .hb-run { overflow: hidden; border: 1.5px solid #F2D48C; box-shadow: 0 10px 26px rgba(180,120,20,.12); }
      .hb-run-art { display: block; width: 100%; height: 132px; object-fit: cover; object-position: center 42%; background: var(--chb-yellow-soft); cursor: pointer; }
      .hb-run-body { padding: 18px 20px 20px; }
      .hb-run-title { font-size: 24px; line-height: 1.35; font-weight: 900; color: var(--ink-1); margin: 0 0 18px; letter-spacing: -.01em; text-wrap: balance; }
      .hb-run-progress { margin-bottom: 16px; }
      .hb-run-amount { display: grid; gap: 4px; margin-bottom: 12px; }
      .hb-run-amount b { font: 900 34px/1.15 var(--font-num); color: var(--ink-1); letter-spacing: -.02em; overflow-wrap: anywhere; }
      .hb-run-progress span, .hb-run-months dt { font-size: 13px; font-weight: 700; color: var(--ink-2); }
      .hb-run-percent { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 6px; }
      .hb-run-bar { height: 10px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
      .hb-run-bar i { display: block; height: 100%; background: var(--ok); border-radius: 999px; }
      .hb-run-months { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 14px 0 0; }
      .hb-run-months div { background: var(--surface-2); border-radius: 12px; padding: 9px 10px; }
      .hb-run-months dd { font-size: 17px; font-weight: 800; margin: 3px 0 0; color: var(--ink-1); }
      .hb-run-pace { font-size: 15px; font-weight: 700; color: var(--ink-2); margin: 0 0 18px; }
      .hb-run-pace b { color: var(--ink-1); font-family: var(--font-num); }

      .hb-btn {
        display: flex; align-items: center; justify-content: center; width: 100%;
        border: 0; border-radius: 16px; padding: 14px 16px; min-height: 54px;
        font: 800 17px/1.2 var(--font-sans); cursor: pointer;
      }
      .hb-btn.primary { background: var(--chb-red); color: #fff; box-shadow: 0 6px 16px rgba(200,43,36,.24); }
      .hb-btn.primary:hover { background: var(--chb-red-hover); }
      .hb-btn.ghost { background: var(--surface-1); color: var(--ink-1); border: 1px solid var(--border-2); }
      .hb-station { display: grid; gap: 12px; }
      .hb-station h3 { margin: 0; }

      .hb-tile {
        display: flex; align-items: center; gap: 14px; width: 100%;
        padding: 18px 18px; text-align: left; cursor: pointer; font: inherit; color: inherit;
      }
      .hb-tile-ic { width: 52px; height: 52px; border-radius: 16px; display: grid; place-items: center; font-size: 26px; flex-shrink: 0; background: var(--chb-yellow-soft); }
      .hb-tile-copy { flex: 1; min-width: 0; }
      .hb-tile-copy .hb-eyebrow { margin-bottom: 4px; }
      .hb-tile-copy b { display: block; font-size: 18px; line-height: 1.35; font-weight: 800; color: var(--ink-1); }
      .hb-tile-arr { font-size: 24px; font-weight: 700; color: var(--ink-3); flex-shrink: 0; }

      .hb-ledger { padding: 18px 18px; }
      .hb-ledger-num { font: 900 30px/1.1 var(--font-num); color: var(--ink-1); margin: 2px 0 14px; }
      .hb-ledger-num.is-neg { color: var(--danger); }
      .hb-ledger-btns { display: grid; grid-template-columns: 1.4fr 1fr; gap: 10px; }
      .hb-ledger-btns .hb-btn { min-height: 50px; font-size: 16px; }
    `);
  }

  function getActivePlan() {
    const plan = SB.marathon && SB.marathon.selectedPlan;
    const m1 = SB.marathon && SB.marathon.studentPlanMonth1;
    const planId = plan && plan.id ? plan.id : null;
    const bundle = (planId && PLAN_BUNDLES[planId]) || PLAN_BUNDLES.default;
    return { plan, planId, m1, bundle };
  }

  function openPlanDetail(planId) {
    if (!SB.marathon || typeof SB.marathon.open !== 'function') return;
    SB.marathon.open();
    if (planId === 'student-first-pot' && typeof SB.marathon.openPlanOverview === 'function') {
      SB.marathon.openPlanOverview();
    } else if (planId && planId !== 'ai-custom' && typeof SB.marathon.openGoalPlan === 'function') {
      SB.marathon.openGoalPlan(planId);
    } else if (typeof SB.marathon.openPlanner === 'function') {
      SB.marathon.openPlanner();
    }
  }

  let mode = 'hub'; // 'hub' (Marathon Finance Hub) | 'world' (3D Map)
  let hubEl = null;
  let marqueeTimer = null;
  let marqueeIdx = 0;

  const MARQUEE_POSTERS = {
    fx: 'travel',
    insure: 'travel',
    credit: 'credit',
    invest: 'invest',
    savings: 'invest',
    loan: 'loan',
  };

  function buildMarqueeItems() {
    const savedMap = (SB.marathon && SB.marathon.savedPlans) || {};
    const plans = Object.values(savedMap);
    const sel = SB.marathon && SB.marathon.selectedPlan;
    const m1 = SB.marathon && SB.marathon.studentPlanMonth1;

    const allModules = new Set();
    let hasTravel = false;
    let hasBookkeeping = false;
    let hasDca = false;
    let hasLoan = false;
    let hasEmergency = false;

    const travelRe = /出國|日本|旅遊|旅行|留學|機票|歐洲|韓國|旅遊金/;
    const loanRe = /買車|購車|買房|購屋|頭期|貸款|學貸|房貸|車貸|分期|裝潢/;
    if (sel && (sel.id === 'travel-japan' || travelRe.test(sel.title || ''))) hasTravel = true;
    if (sel && (sel.id === 'office-car-downpayment' || sel.id === 'engineer-home-downpayment' || loanRe.test(sel.title || ''))) hasLoan = true;

    if (m1) {
      if (m1.dailyReminder || m1.thirtyDayChallenge) hasBookkeeping = true;
      if (Array.isArray(m1.activeModules)) m1.activeModules.forEach((k) => allModules.add(k));
    }

    plans.forEach((p) => {
      if (!p) return;
      if (p.baseId === 'travel-japan' || travelRe.test(p.title || '')) hasTravel = true;
      if (p.baseId === 'office-car-downpayment' || p.baseId === 'engineer-home-downpayment' || loanRe.test(p.title || '')) hasLoan = true;
      if (p.dailyReminder || p.thirtyDayChallenge) hasBookkeeping = true;
      if (Array.isArray(p.activeModules)) p.activeModules.forEach((k) => allModules.add(k));
    });

    if (allModules.has('fx')) hasTravel = true;
    if (allModules.has('dca')) hasDca = true;
    if (allModules.has('loan')) hasLoan = true;
    if (allModules.has('emergency')) hasEmergency = true;

    const items = [{
      theme: 'marathon',
      poster: 'assets/img/banner-marathon.png',
      trigger: '🔥 青年理財計畫',
      title: '彰銀理財馬拉松開跑',
      desc: '跟 AI 規劃專屬開源節流路線，逐步達成理財目標。',
      actionKind: 'marathon-event',
      ctaCourse: '立即規劃我的路線 →',
      ctaIsland: '看活動總覽'
    }];
    if (hasTravel) {
      items.push({
        theme: 'fx',
        trigger: '出國旅行',
        title: '準備出國？來外匯島上「分批換匯」課程',
        desc: '看懂即期與現金匯差、設定匯率提醒，出國前分批換匯更省心。',
        island: 'fx',
        college: 'fx',
        ctaCourse: '去外匯學院上課 →',
        ctaIsland: '逛外匯島'
      });
      items.push({
        theme: 'insure',
        trigger: '出國旅行',
        title: '海外行程守護：來保險島看旅平險與保障課',
        desc: '出發前先認識海外突發疾病、班機延誤與基礎險種觀念。',
        island: 'insure',
        college: 'insure',
        ctaCourse: '去保障學院上課 →',
        ctaIsland: '逛保險島'
      });
    }
    if (hasBookkeeping) {
      items.push({
        theme: 'credit',
        trigger: '每日記帳',
        title: '從記帳開始，看懂信用卡帳單與回饋',
        desc: '對照日常消費和信用卡帳單，掌握繳款日、全額繳清和回饋條件。',
        island: 'credit',
        college: 'credit',
        ctaCourse: '去信用學院上課 →',
        ctaIsland: '逛卡片島'
      });
    }
    if (hasDca) {
      items.push({
        theme: 'invest',
        trigger: '長期理財',
        title: '開啟定期定額模組！來投資島學微笑曲線與配置',
        desc: '零門檻先學懂長期紀律投入與風險屬性（教育資訊，不保證獲利）。',
        island: 'invest',
        college: 'invest',
        ctaCourse: '去投資學院上課 →',
        ctaIsland: '逛投資島'
      });
    }
    if (hasLoan) {
      items.push({
        theme: 'loan',
        trigger: '購車與購屋',
        title: '規劃大額目標？來貸款島學 APR 與負債比',
        desc: '先算清楚總費用年百分率與收支比 35% 紅線（純責任金融試算）。',
        island: 'loan',
        college: 'loan',
        ctaCourse: '去貸款學院上課 →',
        ctaIsland: '逛貸款島'
      });
    }
    if (hasEmergency) {
      items.push({
        theme: 'savings',
        trigger: '緊急預備金',
        title: '打造安全緩衝金：來存款島學分帳與階梯定存',
        desc: '把預備金與日常開銷分開存放，兼顧緊急動用彈性與複利累積。',
        island: 'savings',
        college: 'savings',
        ctaCourse: '去存錢學院上課 →',
        ctaIsland: '逛存款島'
      });
    }

    if (items.length === 1) {
      items.push(
        {
          theme: 'fx',
          trigger: '存錢計畫',
          title: '想去的地方，從一個存錢計畫開始',
          desc: '選定你的目標，探索相關的理財課程與練習。',
          actionKind: 'marathon',
          ctaCourse: '去設定存錢計畫 →',
          ctaIsland: '逛柴寶金融學堂'
        },
        {
          theme: 'credit',
          trigger: '帳單與記帳',
          title: '記帳新手必修：看懂信用卡帳單與全額繳清',
          desc: '遠離循環利率陷阱，把日常消費變成累積信用的起點。',
          island: 'credit',
          college: 'credit',
          ctaCourse: '去信用學院上課 →',
          ctaIsland: '逛卡片島'
        },
        {
          theme: 'invest',
          trigger: '長期理財',
          title: '定期定額微笑曲線：3 分鐘懂紀律投資',
          desc: '不用猜高低點，先搞懂複利與風險分散再出發。',
          island: 'invest',
          college: 'invest',
          ctaCourse: '去投資學院上課 →',
          ctaIsland: '逛投資島'
        },
        {
          theme: 'loan',
          trigger: '購車與購屋',
          title: '買車買房先修：看懂貸款 APR 與收支比試算',
          desc: '不被低月付誤導，先算清總費用年百分率與合理還款水位。',
          island: 'loan',
          college: 'loan',
          ctaCourse: '去貸款學院上課 →',
          ctaIsland: '逛貸款島'
        }
      );
    }
    return items;
  }

  let promoEl = null;

  function createPromoCarousel() {
    injectCSS();
    if (marqueeTimer) { clearInterval(marqueeTimer); marqueeTimer = null; }
    const items = buildMarqueeItems();
    if (marqueeIdx >= items.length) marqueeIdx = 0;

    const wrap = h('section', { class: 'hb-marquee', 'aria-label': '理財活動推薦' });
    const poster = h('img', { class: 'hb-mq-poster', alt: '', decoding: 'async', width: 1200, height: 500 });
    const trigger = h('span', { class: 'hb-mq-trigger' });
    const body = h('div', { class: 'hb-mq-body' });
    const dots = items.map((_, idx) => h('button', {
      type: 'button',
      class: 'hb-mq-dot',
      'aria-label': `切換至第 ${idx + 1} 則推薦`,
      onclick: () => { marqueeIdx = idx; paint(); }
    }));
    const nav = items.length > 1 ? h('div', { class: 'hb-mq-nav', role: 'group', 'aria-label': '切換推薦' },
      dots,
      h('button', {
        type: 'button',
        class: 'hb-mq-arrow',
        'aria-label': '下一則推薦',
        onclick: () => { marqueeIdx = (marqueeIdx + 1) % items.length; paint(); }
      }, '›')) : null;
    let paused = false;

    wrap.append(h('div', { class: 'hb-mq-visual' }, poster,
      h('div', { class: 'hb-mq-top' }, trigger, nav)), body);

    function paint() {
      const item = items[marqueeIdx];
      poster.src = item.poster || `assets/img/home-posters/${MARQUEE_POSTERS[item.theme]}.webp`;
      trigger.textContent = item.trigger;
      dots.forEach((dot, idx) => {
        dot.classList.toggle('is-on', idx === marqueeIdx);
        dot.setAttribute('aria-pressed', String(idx === marqueeIdx));
      });
      body.replaceChildren(
        h('h3', { class: 'hb-mq-title' }, item.title),
        h('p', { class: 'hb-mq-desc' }, item.desc),
        h('div', { class: 'hb-mq-actions' },
          h('button', {
            type: 'button',
            class: 'hb-mq-btn hb-mq-btn--solid',
            onclick: () => {
              if ((item.actionKind === 'marathon' || item.actionKind === 'marathon-event') && SB.marathon && SB.marathon.open) {
                SB.marathon.open();
                if (typeof SB.marathon.openPlanner === 'function') SB.marathon.openPlanner();
                return;
              }
              if (item.college && SB.learn && SB.learn.openUniversity) {
                SB.learn.openUniversity(item.college);
              }
            }
          }, item.ctaCourse),
          h('button', {
            type: 'button',
            class: 'hb-mq-btn hb-mq-btn--ghost',
            onclick: () => {
              if (item.actionKind === 'marathon-event') {
                if (SB.marathon && SB.marathon.open) SB.marathon.open();
                return;
              }
              if (item.actionKind === 'marathon') {
                if (SB.learn && SB.learn.openUniversity) SB.learn.openUniversity();
                return;
              }
              if (item.island) {
                SB.track('visit', item.island, null, { source: 'offers_marquee' });
                SB.panel && SB.panel.open(item.island);
              }
            }
          }, item.ctaIsland))
      );
    }

    wrap.addEventListener('mouseenter', () => { paused = true; });
    wrap.addEventListener('mouseleave', () => { paused = false; });
    paint();

    if (items.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      marqueeTimer = setInterval(() => {
        if (!paused && !wrap.contains(document.activeElement) && document.body.contains(wrap) && wrap.offsetParent !== null) {
          marqueeIdx = (marqueeIdx + 1) % items.length;
          paint();
        }
      }, 4200);
    }
    promoEl = wrap;
    return wrap;
  }


  // 發薪日：原型固定每月 5 日（與提案一致）
  const PAYDAY = 5;
  function daysToPayday(now, day) {
    now = now || new Date();
    day = day || PAYDAY;
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let next = new Date(now.getFullYear(), now.getMonth(), day);
    if (next < today) next = new Date(now.getFullYear(), now.getMonth() + 1, day);
    return Math.round((next - today) / 86400000);
  }

  // 學習地圖：有這次的學習主題（目前航線的下一站課程）就顯示主題，點了先進地圖、飛到那座島，再開課；
  // 沒有主題就寫「理財知識補給站」，點了只進地圖
  function learningTopic() {
    const QS = SB.quest;
    const sc = QS && QS.scenario && QS.scenario();
    const next = sc && QS.next ? QS.next() : null;
    if (!next || next === 'goal') return null;
    const d = SB.islandData(next);
    const mod = QS.module(next);
    const title = (mod && mod.title) || (d && d.name);
    if (!title) return null;
    return { island: next, title, icon: (d && d.icon) || '🗺️', hasModule: !!mod };
  }

  function openLearningMap(topic) {
    SB.homeHub.setMode('world');
    if (!topic) return;
    setTimeout(() => SB.map && SB.map.focus && SB.map.focus(topic.island), 250);
    if (topic.hasModule && SB.questPlayer) setTimeout(() => SB.questPlayer.open(topic.island), 1100);
  }

  function savingsProgress(prog) {
    const hasTarget = prog.target > 0;
    const pct = Math.max(0, prog.pct * 100);
    const pctText = `${Math.floor(pct * 10) / 10}%`;
    const remaining = hasTarget && prog.planEta != null ? `${prog.planEta} 個月` : '待設定';
    return h('div', { class: 'hb-run-progress' },
      h('div', { class: 'hb-run-amount' },
        h('span', null, prog.source === 'goal' ? '目標專戶餘額' : '已存金額（依記帳估算）'),
        h('b', null, `NT$${SB.fmt(prog.saved)}`),
        hasTarget ? h('span', null, `目標 NT$${SB.fmt(prog.target)}`) : null),
      h('div', { class: 'hb-run-percent' },
        h('span', null, '存錢目標完成率'), h('b', null, hasTarget ? pctText : '待設定')),
      hasTarget ? h('div', { class: 'hb-run-bar', 'aria-hidden': 'true' },
        h('i', { style: { width: `${pct}%` } })) : null,
      h('dl', { class: 'hb-run-months' },
        h('div', null, h('dt', null, prog.source === 'goal' ? '連續到站' : '連續達標'),
          h('dd', null, `${prog.consecutiveHitMonths} ${prog.source === 'goal' ? '站' : '個月'}`)),
        h('div', null, h('dt', null, '預計還需'), h('dd', null, remaining))));
  }

  function runStatus() {
    const S = SB.state || {};
    const joined = !!(S.campaign && S.campaign.joined);
    let plan = null;
    try {
      ({ plan } = getActivePlan());
    } catch (e) {}
    const saved = (SB.ledgerUI && typeof SB.ledgerUI.activePlan === 'function')
      ? SB.ledgerUI.activePlan() : null;
    // 授權了發薪日自動轉存：進度看目標專戶的實際轉存；沒授權才用記帳估算
    const g = (saved && typeof SB.goalStatus === 'function') ? SB.goalStatus() : null;
    const auto = !!(g && g.auth && g.auth.planKey === saved.saveKey);
    const prog = auto ? goalProgress(saved, g)
      : (saved && SB.ledger && typeof SB.ledger.planProgress === 'function') ? SB.ledger.planProgress(saved) : null;
    const hasPlan = !!(saved || plan);
    const title = (saved && saved.title) || (plan && plan.title) || '';
    const total = saved ? Math.max(1, saved.totalMonths || 12) : 0;
    const done = prog ? Math.min(total, prog.hitMonths) : 0;
    const perStation = auto ? g.auth.amount
      : (saved && saved.monthlySavingsTarget) ? saved.monthlySavingsTarget : null;
    const daysToPay = daysToPayday(null, auto ? g.auth.day : PAYDAY);
    // 模擬過發薪日後，示範時間已經走到那天：改寫「下次發薪 M/D」，不再用今天倒數
    const nextPay = (auto && g.last && g.nextDate) ? g.nextDate.slice(5).split('-').map(Number).join('/') : null;
    return { joined, hasPlan, title, done, total, perStation, daysToPay, nextPay, progress: prog, auto, goal: auto ? g : null };
  }

  // 目標專戶的進度，欄位和 SB.ledger.planProgress 一致，畫面可以共用
  function goalProgress(saved, g) {
    const target = Number(saved.targetAmount) || 0;
    const monthly = g.auth.amount;
    const savedAmt = g.balance;
    const remain = Math.max(0, target - savedAmt);
    return {
      source: 'goal', target, monthly, saved: savedAmt, remain,
      pct: target ? Math.min(1, savedAmt / target) : 0,
      hitMonths: g.stations, consecutiveHitMonths: g.consecutive, closedMonths: g.paydays.length,
      planEta: remain === 0 ? 0 : monthly > 0 ? Math.ceil(remain / monthly) : null,
    };
  }

  function render() {
    if (!hubEl) return;
    const S = SB.state;
    const mkt = !!(S.consent && S.consent.marketing);
    const name = (S.profile && S.profile.name) ? S.profile.name : '跑者';
    const { plan, planId } = getActivePlan();
    const saved = SB.ledgerUI && SB.ledgerUI.activePlan ? SB.ledgerUI.activePlan() : null;
    const st = runStatus();
    // 連續完成 6 站：補發 4,000 點（只發一次）
    if (st.joined && st.done >= (SB.CAMPAIGN_BONUS_STATIONS || 6) && typeof SB.grantCampaignBonus === 'function' && SB.grantCampaignBonus()) {
      setTimeout(() => SB.toast('連續 6 站達標，4,000 點已入帳！', '🎉'), 400);
    }
    const hasPlan = st.hasPlan;
    const dl = st.daysToPay;

    hubEl.innerHTML = '';

    // 0. 這裡是「優惠」裡的活動，提供返回
    hubEl.append(h('button', { type: 'button', class: 'hb-back', onclick: () => SB.app.goTab('offers') }, '‹ 優惠'));

    // 1. 問候
    hubEl.append(
      h('div', { class: 'hb-top' },
        h('div', { class: 'hb-greet' },
          h('h2', null, `嗨，${name}`),
          h('p', null, st.nextPay ? `下次發薪 ${st.nextPay}` : dl === 0 ? '今天發薪，起跑吧！' : `再 ${dl} 天發薪`)),
        h('button', {
          type: 'button',
          class: 'hb-privacy-chip' + (mkt ? ' mkt-on' : ''),
          title: mkt ? '已開啟個人化推薦，點擊可改回純教育模式' : '純教育模式，點擊可開啟個人化推薦',
          onclick: () => {
            SB.setMarketingConsent(!mkt);
            SB.toast(!mkt ? '已開啟個人化推薦（可隨時關閉）' : '已切換為純金融教育模式', '🛡️');
            render();
          }
        }, mkt ? '🔐 個人化' : '🛡️ 純教育'))
    );

    // 2. 發薪日儲蓄馬拉松進度
    const startRun = () => {
      if (st.auto && SB.paydayUI) return SB.paydayUI.openAccount();
      if (saved) {
        SB.openSheet(h('div', { class: 'hb-station' },
          h('h3', null, '存錢進度'),
          SB.ledgerUI.goalCard(saved),
          h('button', { type: 'button', class: 'hb-btn ghost', onclick: () => SB.ledgerUI.openAdd() }, '記一筆收支')));
        return;
      }
      if (hasPlan) return openPlanDetail(planId);
      if (SB.marathon && SB.marathon.open) {
        SB.marathon.open();
        if (typeof SB.marathon.openPlanner === 'function') SB.marathon.openPlanner();
      }
    };
    hubEl.append(
      h('section', { class: 'hb-card hb-run', 'aria-label': '發薪日儲蓄馬拉松' },
        h('img', {
          class: 'hb-run-art', src: 'assets/img/banner-marathon.png', alt: '', onclick: startRun,
          onerror: function () { this.style.display = 'none'; }
        }),
        h('div', { class: 'hb-run-body' },
          h('p', { class: 'hb-eyebrow' }, '發薪日儲蓄馬拉松'),
          h('h3', { class: 'hb-run-title' }, hasPlan
            ? (saved ? saved.title : plan.title)
            : ['薪水入帳那天，', h('br'), '先替未來的自己跑一段']),
          st.progress ? savingsProgress(st.progress) : null,
          h('p', { class: 'hb-run-pace' }, st.auto
            ? [`每月 ${st.goal.auth.day} 號先存 `, h('b', null, `NT$${SB.fmt(st.goal.auth.amount)}`), st.goal.auth.ended ? '（授權已終止）' : st.goal.auth.paused ? '（已暫停）' : '']
            : saved && saved.monthlySavingsTarget
              ? ['每月存款目標 ', h('b', null, `NT$${SB.fmt(saved.monthlySavingsTarget)}`)]
              : '設定目標金額與每月存款'),
          h('button', { type: 'button', class: 'hb-btn primary', onclick: startRun },
            st.auto ? '查看目標專戶 →' : saved ? '查看存錢進度 →' : hasPlan ? '繼續設定計畫 →' : '設定我的馬拉松 →')))
    );

    // 3. 這一站跑得穩不穩：記帳
    if (SB.ledger) {
      const m = SB.ledger.month();
      hubEl.append(
        h('section', { class: 'hb-card hb-ledger', 'aria-label': '本月結餘' },
          h('p', { class: 'hb-eyebrow' }, '本月結餘'),
          h('div', { class: 'hb-ledger-num' + (m.balance < 0 ? ' is-neg' : '') },
            `${m.balance < 0 ? '-' : ''}NT$${SB.fmt(Math.abs(m.balance))}`),
          h('div', { class: 'hb-ledger-btns' },
            h('button', { type: 'button', class: 'hb-btn ghost', onclick: () => SB.ledgerUI && SB.ledgerUI.openAdd() }, '記一筆'),
            h('button', { type: 'button', class: 'hb-btn ghost', onclick: () => SB.ledgerUI && SB.ledgerUI.openBook() }, '帳本')))
      );
    }

    // 4. 學習地圖（主題卡：先進地圖，再進課程）
    const topic = learningTopic();
    hubEl.append(
      h('button', { type: 'button', class: 'hb-card hb-tile', onclick: () => openLearningMap(topic) },
        h('span', { class: 'hb-tile-ic', style: { background: 'var(--p-sky)' } }, '🗺️'),
        h('div', { class: 'hb-tile-copy' },
          h('p', { class: 'hb-eyebrow' }, '學習地圖'),
          h('b', null, topic ? topic.title : '理財知識補給站')),
        h('span', { class: 'hb-tile-arr' }, '›'))
    );
  }

  function applyVisibility() {
    const mapWrap = SB.$('#map-wrap');
    const hud = SB.$('#hud');
    const dock = SB.$('#dock');
    const isIslandTab = SB.app && typeof SB.app.currentTab === 'function' && SB.app.currentTab() === 'island';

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
  }

  SB.homeHub = {
    runStatus,
    learningTopic,
    openLearningMap,
    promoCarousel: createPromoCarousel,
    init() {
      injectCSS();
      const stage = SB.$('#stage');
      if (!stage) return;

      hubEl = SB.$('#hub-wrap');
      if (!hubEl) {
        hubEl = h('main', { id: 'hub-wrap', 'aria-label': '發薪日儲蓄馬拉松主頁' });
        stage.append(hubEl);
      }

      // 桌面版左側介紹：收斂成一句話（長條列以 CSS 收合）
      const lead = SB.$('#pitch .pitch-lead');
      if (lead) lead.textContent = '薪水進彰銀的那一天，先替未來的自己跑一段。';
      const foot = SB.$('#pitch .pitch-foot');
      if (foot) foot.textContent = '右邊是可操作的手機原型 →';


      ['progress', 'holding', 'profile', 'account', 'reset', 'consent', 'planner', 'quest', 'ledger', 'goal'].forEach((ev) => {
        SB.on(ev, () => { if (mode === 'hub') render(); });
      });
      window.addEventListener('sb:marathon-updated', () => {
        marqueeIdx = 0;
        if (promoEl && document.body.contains(promoEl)) promoEl.replaceWith(createPromoCarousel());
        if (mode === 'hub') render();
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
