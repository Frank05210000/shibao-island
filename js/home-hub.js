/* 柴寶島 S4 — 個人化理財主頁（以彰銀理財馬拉松為主軸 × 柴寶金融學堂推薦課程 × 3D 群島入口） */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const h = (...a) => SB.h(...a);

  const STORIES_PREVIEW = [
    {
      id: 'xiaoming',
      badge: '學生篇',
      name: '小明・2年存 30 萬',
      sub: '30 天記帳抓漏起跑',
      img: 'assets/img/marathon/xiaoming/ch6-finish-line.jpg?v=2',
    },
    {
      id: 'xiaomei',
      badge: '出國篇',
      name: '小美・半年存 6 萬',
      sub: '日本自由行專戶',
      img: 'assets/img/marathon/xiaomei/japan-dream.png',
    },
    {
      id: 'xiaoya',
      badge: '上班族',
      name: '小雅・2年買車夢',
      sub: '薪轉分帳＋養車試算',
      img: 'assets/img/marathon/xiaoya/ch1-rainy-commute.jpg',
    },
    {
      id: 'ahao',
      badge: '工程師篇',
      name: '阿豪・5年買房計畫',
      sub: '購屋專戶＋房貸試算',
      img: 'assets/img/marathon/ahao/ch1-city-lights.webp',
    },
  ];

  const COURSE_CATALOG = {
    savings_1: { id: 'savings_1', college: 'savings', collegeName: '存錢學院', icon: '🛡️', title: '存款保險保障什麼', desc: '了解 300 萬存保上限與分帳存放原則' },
    savings_2: { id: 'savings_2', college: 'savings', collegeName: '存錢學院', icon: '🌱', title: '複利與定期存款', desc: '用時間放大儲蓄成果，幫目標設專款' },
    payment_1: { id: 'payment_1', college: 'payment', collegeName: '支付學院', icon: '🚨', title: '防詐三不與 165', desc: '守住辛苦存下的每一塊理財基金' },
    credit_1:  { id: 'credit_1',  college: 'credit',  collegeName: '信用學院', icon: '🧾', title: '看懂信用卡帳單', desc: '掌握結帳日與全額繳清，拒絕循環息' },
    invest_1:  { id: 'invest_1',  college: 'invest',  collegeName: '投資學院', icon: '📈', title: '定期定額微笑曲線', desc: '小額紀律投入，分散進場時點風險' },
    invest_2:  { id: 'invest_2',  college: 'invest',  collegeName: '投資學院', icon: '🧺', title: 'KYC 風險與資產配置', desc: '先認識風險屬性，再規劃長期配置' },
    loan_1:    { id: 'loan_1',    college: 'loan',    collegeName: '貸款學院', icon: '🧮', title: '總費用年百分率 (APR)', desc: '看懂真實借款成本，不被低利率誤導' },
    loan_2:    { id: 'loan_2',    college: 'loan',    collegeName: '貸款學院', icon: '⚖️', title: '負債收入比與還款試算', desc: '月付不超收支比 35%，穩健還款紀律' },
    insure_1:  { id: 'insure_1',  college: 'insure',  collegeName: '保障學院', icon: '🗼', title: '先保障再求儲蓄', desc: '轉嫁突發大額風險，避免計畫被迫中斷' },
    insure_2:  { id: 'insure_2',  college: 'insure',  collegeName: '保障學院', icon: '🛡️', title: '人生三大基礎險種', desc: '建立醫療、意外與責任防護網' },
    fx_1:      { id: 'fx_1',      college: 'fx',      collegeName: '外匯學院', icon: '💱', title: '即期與現金匯率價差', desc: '出國前看懂網銀即期換匯省匯差' },
    fx_2:      { id: 'fx_2',      college: 'fx',      collegeName: '外匯學院', icon: '🌊', title: '分批換匯與匯率風險', desc: '設定到價提醒、分批換匯不猜高低點' },
    trust_2:   { id: 'trust_2',   college: 'trust',   collegeName: '信託學院', icon: '🎓', title: '子女教育與預開型信託', desc: '提早規劃長期專款專用與資產守護' },
  };

  const PLAN_BUNDLES = {
    'student-first-pot': {
      tag: '學生第一桶金路線',
      summary: '先抓出日常隱形開銷、養成每月固定儲蓄，再循序建立投資觀念。',
      reward: '最高領 70 柴寶幣',
      actions: [
        { icon: '📝', title: '30 天記帳與月存目標', sub: '檢視本月儲蓄進度與享樂預算', island: 'savings', kind: 'marathon-student', course: 'savings_2' },
        { icon: '💳', title: '帳單全額繳清檢核', sub: '避免循環利率吃掉你的第一桶金', island: 'credit', course: 'credit_1' },
        { icon: '📈', title: '小額定期定額試算', sub: '認識複利與微笑曲線（教育試算）', island: 'invest', course: 'invest_1' },
      ],
      courseReason: '針對「第一桶金」路線精選：先存錢、管好帳單，再學定期定額',
    },
    'travel-japan': {
      tag: '半年日本旅行路線',
      summary: '拆解旅費專戶、分批換匯分散波動，出發前順手檢查海外保障。',
      reward: '半年達標獎勵',
      actions: [
        { icon: '🐷', title: '旅行專戶儲蓄試算', sub: '把目標拆成每月自動轉存金額', island: 'savings', course: 'savings_2' },
        { icon: '💱', title: '外匯分批換匯練習', sub: '看懂即期與現金匯差、設定換匯節奏', island: 'fx', course: 'fx_2' },
        { icon: '🛡️', title: '海外旅平險保障檢核', sub: '確認班機延誤與突發醫療防護', island: 'insure', course: 'insure_2' },
      ],
      courseReason: '針對「日本自由行」路線精選：旅費專款、分批換匯與基礎保障',
    },
    'office-car-downpayment': {
      tag: '2 年買車頭期款路線',
      summary: '用薪轉自動分帳累積頭期款，提早試算養車、保險與合理分期負擔。',
      reward: '最高領 100 柴寶幣',
      actions: [
        { icon: '🏦', title: '薪轉分帳與複利試算', sub: '切出購車專戶，專款專用不挪用', island: 'savings', course: 'savings_2' },
        { icon: '🛡️', title: '行車與醫療保障檢視', sub: '先保大再保小，守住家庭現金流', island: 'insure', course: 'insure_1' },
        { icon: '🧮', title: 'APR 與月付負擔試算', sub: '僅供透明試算，確認收支比健康', island: 'loan', course: 'loan_1' },
      ],
      courseReason: '針對「購車頭期款」路線精選：專款儲蓄、保障觀念與 APR 試算',
    },
    'engineer-home-downpayment': {
      tag: '5 年買房長跑路線',
      summary: '長期紀律累積自備款、做好資產風險配置，並提前搞懂房貸收支比。',
      reward: '5 年長跑里程碑',
      actions: [
        { icon: '🧺', title: 'KYC 風險與長期配置', sub: '平衡成長與波動，穩健累積頭期款', island: 'invest', course: 'invest_2' },
        { icon: '⚖️', title: '房貸收支比 (DSR) 試算', sub: '評估每月合理還款水位（責任金融）', island: 'loan', course: 'loan_2' },
        { icon: '🏛️', title: '長期專款與信託認識', sub: '了解資產保全與家庭中長期規劃', island: 'trust', course: 'trust_2' },
      ],
      courseReason: '針對「買房長跑」路線精選：資產配置、負債比與長期專款守護',
    },
    default: {
      tag: '理財馬拉松新手起跑',
      summary: '還沒選定路線沒關係，先從緊急預備金、防詐與小額紀律投資開始暖身。',
      reward: '最高領 100 柴寶幣',
      actions: [
        { icon: '🌳', title: '緊急預備金與複利試算', sub: '1 分鐘算出自己的安全預備金水位', island: 'savings', course: 'savings_2' },
        { icon: '⚓', title: '防詐雷達與安全轉帳', sub: '守住理財第一步，遠離投資詐騙', island: 'payment', course: 'payment_1' },
        { icon: '📈', title: '定期定額微笑曲線', sub: '零持有也能先學懂長期紀律投資', island: 'invest', course: 'invest_1' },
      ],
      courseReason: '新手起跑必備 3 堂課：複利儲蓄、防詐保護與定期定額入門',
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
      #hub-wrap[hidden] { display: none !important; }

      /* 1. Compact Header */
      .hb-top {
        display: flex; align-items: center; justify-content: space-between;
        margin: 34px 0 10px; gap: 8px;
      }
      .hb-greet h2 { font-size: 19px; font-weight: 900; color: var(--ink-1); margin: 0; line-height: 1.2; }
      .hb-greet p { font-size: 11.5px; color: var(--ink-3); margin: 3px 0 0; }
      .hb-top-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
      .hb-coins {
        display: inline-flex; align-items: center; gap: 5px;
        background: var(--surface-0); border: 1px solid var(--border-1);
        padding: 6px 10px; border-radius: 999px; font-weight: 800; font-size: 12.5px;
        box-shadow: var(--shadow-sm); white-space: nowrap;
      }
      .hb-privacy-chip {
        border: 1px solid #BCE5D6; background: var(--ok-soft, #E6F7F0); color: #0B5E44;
        font: 800 11px/1 var(--font-sans); padding: 7px 9px; border-radius: 999px;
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

      /* 2. Marathon Main Stage */
      .hb-mr-hero {
        background: #FFFDF8; border: 1.5px solid #F2D48C;
        border-radius: 22px; overflow: hidden;
        box-shadow: 0 10px 26px rgba(180, 120, 20, .14);
        margin-bottom: 16px;
      }
      .hb-mr-banner {
        position: relative; width: 100%; height: 146px;
        background: linear-gradient(145deg, #FFF4D4 0%, #FFE399 100%);
        overflow: hidden; cursor: pointer;
      }
      .hb-mr-banner img {
        width: 100%; height: 100%; object-fit: cover; object-position: center 42%;
        display: block;
      }
      .hb-mr-badges {
        position: absolute; top: 10px; left: 10px; right: 10px;
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
      }
      .hb-mr-badge {
        font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px;
        background: rgba(255,255,255,.94); color: #9A4E00;
        box-shadow: 0 2px 8px rgba(15,23,42,.12);
      }
      .hb-mr-reward {
        font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px;
        background: linear-gradient(135deg, #FF5146 0%, #D9322B 100%); color: #fff;
        box-shadow: 0 2px 8px rgba(217,50,43,.28);
      }
      .hb-mr-content { padding: 14px 15px 15px; }
      .hb-mr-title { font-size: 17px; font-weight: 900; color: var(--ink-1); margin: 0 0 4px; line-height: 1.25; }
      .hb-mr-desc { font-size: 12.5px; color: var(--ink-2); margin: 0 0 12px; line-height: 1.5; }
      .hb-mr-prog-box {
        background: #FFF7E4; border: 1px solid #F6E0AD; border-radius: 14px;
        padding: 10px 12px; margin-bottom: 12px;
      }
      .hb-mr-prog-head {
        display: flex; justify-content: space-between; align-items: center;
        font-size: 11.5px; font-weight: 800; color: #8A4A00; margin-bottom: 6px;
      }
      .hb-mr-bar { height: 7px; background: rgba(180,120,20,.16); border-radius: 999px; overflow: hidden; }
      .hb-mr-bar i { display: block; height: 100%; background: linear-gradient(90deg, #FF9F1C, #D9322B); border-radius: 999px; }
      .hb-mr-meta {
        margin-top: 6px; font-size: 11px; color: #7C5220;
        display: flex; flex-wrap: wrap; gap: 6px;
      }
      .hb-mr-actions { display: flex; gap: 8px; }
      .hb-btn {
        flex: 1; border: 0; border-radius: 13px; padding: 11px 12px;
        font: 800 13px/1 var(--font-sans); cursor: pointer; min-height: 42px;
      }
      .hb-btn.primary {
        background: linear-gradient(135deg, #E23B32 0%, #C82B24 100%); color: #fff;
        box-shadow: 0 4px 12px rgba(200,43,36,.24);
      }
      .hb-btn.ghost { background: #F2ECE0; color: #5A3A12; }

      /* Runner Stories Horizontal Strip inside Marathon section */
      .hb-stories-label {
        font-size: 11.5px; font-weight: 800; color: var(--ink-3);
        margin: 12px 0 8px; display: flex; justify-content: space-between; align-items: center;
      }
      .hb-stories-row {
        display: flex; gap: 8px; overflow-x: auto; padding-bottom: 2px;
        scrollbar-width: none;
      }
      .hb-stories-row::-webkit-scrollbar { display: none; }
      .hb-story-chip {
        flex: 0 0 156px; display: flex; align-items: center; gap: 8px;
        padding: 7px 8px; border-radius: 14px;
        border: 1px solid #EFE2C4; background: #fff; cursor: pointer; text-align: left;
      }
      .hb-story-chip img {
        width: 38px; height: 38px; border-radius: 10px; object-fit: cover; flex-shrink: 0;
        background: #FFF4D4;
      }
      .hb-story-chip b { display: block; font-size: 11.5px; color: var(--ink-1); line-height: 1.25; }
      .hb-story-chip small { display: block; font-size: 10px; color: var(--ink-3); margin-top: 2px; }

      /* Section Header */
      .hb-sec-head {
        display: flex; align-items: baseline; justify-content: space-between;
        margin: 4px 2px 9px; gap: 8px;
      }
      .hb-sec-head h3 { font-size: 14.5px; font-weight: 900; color: var(--ink-1); margin: 0; }
      .hb-sec-link {
        border: 0; background: transparent; padding: 0;
        font: 800 12px/1 var(--font-sans); color: var(--chb-red, #C82B24); cursor: pointer;
      }
      .hb-sec-sub { font-size: 11.5px; color: var(--ink-3); margin: -4px 2px 10px; line-height: 1.4; }

      /* 3. 理財行動 × 配對課程 */
      .hb-action-list { display: flex; flex-direction: column; gap: 8px; }
      .hb-action-row {
        border: 1px solid var(--border-1); border-radius: 16px; overflow: hidden;
        background: var(--surface-0);
      }
      .hb-action-row.done { border-color: #C7EBD9; }
      .hb-action-card {
        display: flex; align-items: center; gap: 11px; width: 100%;
        background: transparent; border: 0;
        padding: 11px 12px; text-align: left; cursor: pointer;
      }
      .hb-action-row .hb-course-item {
        border: 0; border-top: 1px dashed var(--border-1); border-radius: 0;
        padding: 7px 12px 8px 61px; gap: 8px;
      }
      .hb-action-row .hb-course-ic { font-size: 14px; }
      .hb-action-row .hb-course-copy b { font-size: 12px; font-weight: 700; }
      .hb-action-row .hb-course-copy small { margin-top: 1px; }
      .hb-action-ic {
        width: 38px; height: 38px; border-radius: 12px; background: #FFF5DE;
        display: grid; place-items: center; font-size: 19px; flex-shrink: 0;
      }
      .hb-action-copy { flex: 1; min-width: 0; }
      .hb-action-copy b { display: block; font-size: 13.5px; color: var(--ink-1); margin-bottom: 2px; }
      .hb-action-copy span { display: block; font-size: 11.5px; color: var(--ink-3); line-height: 1.35; }
      .hb-action-arr { font-size: 16px; color: var(--ink-3); font-weight: 800; flex-shrink: 0; }

      /* 4. Courses (柴寶金融學堂) */
      .hb-uni-box {
        background: var(--surface-0); border: 1px solid var(--border-1);
        border-radius: 20px; padding: 14px; box-shadow: var(--shadow-sm);
        margin-bottom: 16px;
      }
      .hb-uni-top {
        display: flex; align-items: center; justify-content: space-between;
        margin-bottom: 8px; gap: 8px;
      }
      .hb-uni-credit {
        display: inline-flex; align-items: center; gap: 5px;
        font-size: 11.5px; font-weight: 800; color: #16529A;
        background: #E8F3FF; padding: 4px 10px; border-radius: 999px;
      }
      .hb-uni-reason {
        font-size: 11.5px; color: var(--ink-2); background: #F5F7FA;
        padding: 8px 10px; border-radius: 10px; margin-bottom: 10px; line-height: 1.4;
      }
      .hb-course-item {
        display: flex; align-items: center; gap: 10px; width: 100%;
        padding: 10px 11px; border-radius: 14px;
        border: 1px solid var(--border-1); background: #FCFDFF;
        text-align: left; cursor: pointer;
      }
      .hb-course-item.done { background: #F2FBF7; border-color: #C7EBD9; }
      .hb-course-ic { font-size: 20px; flex-shrink: 0; }
      .hb-course-copy { flex: 1; min-width: 0; }
      .hb-course-copy b { display: block; font-size: 13px; color: var(--ink-1); }
      .hb-course-copy small { display: block; font-size: 11px; color: var(--ink-3); margin-top: 2px; line-height: 1.35; }
      .hb-course-pill {
        font-size: 10.5px; font-weight: 800; padding: 4px 8px; border-radius: 999px;
        background: #FFF3D6; color: #9A5B00; white-space: nowrap; flex-shrink: 0;
      }
      .hb-course-item.done .hb-course-pill { background: #D9F5E8; color: #0E6B4B; }

      /* 5. Bottom Compact World & Passport Bar */
      .hb-foot-grid { display: grid; grid-template-columns: 1.35fr 1fr; gap: 8px; }
      .hb-world-cta {
        background: linear-gradient(135deg, #0E4A66 0%, #17789E 100%);
        color: #fff; border-radius: 18px; padding: 13px 14px;
        display: flex; flex-direction: column; justify-content: space-between; gap: 6px;
        cursor: pointer; border: 0; text-align: left;
        box-shadow: 0 6px 16px rgba(14,74,102,.20);
      }
      .hb-world-cta b { font-size: 13.5px; }
      .hb-world-cta span { font-size: 11px; opacity: .9; line-height: 1.35; }
      .hb-pass-cta {
        background: var(--surface-0); border: 1px solid var(--border-1);
        color: var(--ink-1); border-radius: 18px; padding: 13px 12px;
        display: flex; flex-direction: column; justify-content: space-between; gap: 6px;
        cursor: pointer; text-align: left; box-shadow: var(--shadow-sm);
      }
      .hb-ledger { margin: 14px 0 4px; padding: 14px; border-radius: 18px; background: var(--surface-0); border: 1px solid var(--border-1); box-shadow: var(--shadow-sm); }
      .hb-ledger-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
      .hb-ledger-head b { font-size: 14.5px; font-weight: 900; color: var(--ink-1); }
      .hb-ledger-head span { font-size: 11.5px; color: var(--ink-3); font-weight: 700; }
      .hb-ledger-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px; }
      .hb-ledger-cell { background: var(--surface-1); border-radius: 12px; padding: 8px 6px; text-align: center; }
      .hb-ledger-cell small { display: block; font-size: 11px; color: var(--ink-3); font-weight: 700; margin-bottom: 2px; }
      .hb-ledger-cell b { font-family: var(--font-num); font-size: 14px; font-weight: 900; color: var(--ink-1); }
      .hb-ledger-cell b.is-pos { color: #0F766E; }
      .hb-ledger-cell b.is-neg { color: var(--danger); }
      .hb-ledger-goal { margin-bottom: 10px; }
      .hb-ledger-goal-txt { display: flex; justify-content: space-between; font-size: 11.5px; font-weight: 700; color: var(--ink-2); margin-bottom: 4px; }
      .hb-ledger-goal-bar { height: 6px; border-radius: 999px; background: #CCFBF1; overflow: hidden; }
      .hb-ledger-goal-bar > i { display: block; height: 100%; border-radius: 999px; background: #0D9488; }
      .hb-ledger-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
      .hb-ledger-btn { min-height: 44px; border-radius: 13px; border: 1.5px solid #99F6E4; background: #F0FDFA; color: #0F766E; font: inherit; font-size: 13.5px; font-weight: 900; cursor: pointer; }
      .hb-ledger-btn.primary { border-color: #0D9488; background: #0D9488; color: #fff; }
      .hb-quest { margin: 14px 0 4px; padding: 14px; border-radius: 18px; background: linear-gradient(160deg, #EAF4FF 0%, #FFFFFF 70%); border: 1px solid #D7E7F8; }
      .hb-quest-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
      .hb-quest-head b { font-size: 14.5px; font-weight: 900; color: var(--ink-1); }
      .hb-quest-head > span { font-size: 11.5px; color: var(--ink-3); }
      .hb-quest-pick-head { flex-direction: column; align-items: flex-start; gap: 3px; }
      .hb-quest-pick { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
      .hb-quest-chip { display: grid; grid-template-rows: auto 1fr; min-width: 0; padding: 0; overflow: hidden; border-radius: 14px; border: 1px solid #D7E7F8; background: #fff; font-size: 13.5px; cursor: pointer; text-align: left; }
      .hb-quest-chip b { padding: 7px 10px; }
      .hb-quest-art { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; background: #edf5fa; }
      .hb-quest-art.sb-emoji { display: grid; place-items: center; font-size: 27px; }
      .hb-quest-active-art { width: 72px; flex: none; border-radius: 8px; }
      .hb-quest-active-art + b { flex: 1; min-width: 0; }
      .hb-quest-head .hb-sec-link { flex: none; }
      .hb-quest-route { list-style: none; margin: 0 0 12px; padding: 0; display: flex; align-items: flex-start; gap: 0; }
      .hb-quest-stop { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; position: relative; font-size: 11px; color: var(--ink-3); text-align: center; }
      .hb-quest-stop + .hb-quest-stop::before { content: ''; position: absolute; top: 13px; right: 50%; width: 100%; border-top: 2px dashed #B9D4F0; z-index: 0; }
      .hb-quest-stop i { position: relative; z-index: 1; width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; font-style: normal; font-weight: 800; font-size: 12px; background: #E3E8EF; color: #7A8597; }
      .hb-quest-stop.is-learning i { background: #CFE4FB; color: #1D63B8; }
      .hb-quest-stop.is-done i { background: #1D63B8; color: #fff; }
      .hb-quest-stop.is-next i { box-shadow: 0 0 0 3px #FFC72C; }
      .hb-quest-stop.is-next span { color: var(--ink-1); font-weight: 800; }
      .hb-quest-stop.is-goal i { background: #FFF3CC; }
      .hb-quest-next { display: flex; flex-direction: column; gap: 10px; padding: 12px; border-radius: 14px; background: #fff; border: 1px solid #E5EEF8; }
      .hb-quest-next small { display: block; font-size: 11px; font-weight: 700; color: #1D63B8; }
      .hb-quest-next b { display: block; font-size: 14.5px; margin: 2px 0; color: var(--ink-1); }
      .hb-quest-next span { display: block; font-size: 12px; color: var(--ink-3); line-height: 1.45; }
      .hb-quest-btns { display: flex; gap: 8px; flex-wrap: wrap; }
      .hb-pass-cta b { font-size: 13px; }
      .hb-pass-cta span { font-size: 11px; color: var(--ink-3); line-height: 1.35; }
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
      desc: '跟 AI 規劃專屬開源節流路線，層層達標最高領 100 點柴寶幣！',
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


  function goToIsland(id) {
    SB.homeHub.setMode('world');
    setTimeout(() => SB.map && SB.map.focus && SB.map.focus(id), 250);
  }

  function questSection() {
    const QS = SB.quest;
    if (!QS) return null;
    const sc = QS.scenario();
    const islandName = (id) => { const d = SB.islandData(id); return d ? d.name : id; };
    if (!sc) {
      return h('section', { class: 'hb-quest', 'aria-label': '理財冒險航線' },
        h('div', { class: 'hb-quest-head hb-quest-pick-head' },
          h('b', null, '⛵ 選一條理財冒險航線'),
          h('span', null, '柴犬船長會依你的目標排出島嶼順序')),
        h('div', { class: 'hb-quest-pick' }, QS.scenarios().map((s) =>
          h('button', { type: 'button', class: 'hb-quest-chip', onclick: () => SB.setQuestScenario(s.id, 'home') },
            SB.img(s.img, '', 'hb-quest-art', s.icon), h('b', null, s.short)))));
    }
    const route = QS.route();
    const next = QS.next();
    const stops = route.map((id, i) => {
      const st = QS.status(id);
      return h('li', { class: `hb-quest-stop is-${st}` + (id === next ? ' is-next' : '') },
        h('i', null, st === 'done' ? '✓' : String(i + 1)),
        h('span', null, islandName(id)));
    });
    stops.push(h('li', { class: 'hb-quest-stop is-goal' + (next === 'goal' ? ' is-next' : '') },
      h('i', null, '🏁'), h('span', null, sc.goal.label)));
    const mod = next !== 'goal' ? QS.module(next) : null;
    const p = next !== 'goal' ? QS.progress(next) : null;
    return h('section', { class: 'hb-quest', 'aria-label': '理財冒險航線' },
      h('div', { class: 'hb-quest-head' },
        SB.img(sc.img, '', 'hb-quest-art hb-quest-active-art', sc.icon),
        h('b', null, `我的冒險航線：${sc.name}`),
        h('button', { type: 'button', class: 'hb-sec-link', onclick: () => SB.questPlayer && SB.questPlayer.pickScenario() }, '換航線')),
      h('ol', { class: 'hb-quest-route' }, stops),
      next === 'goal'
        ? h('div', { class: 'hb-quest-next' },
          h('div', null, h('small', null, '已抵達終點'), h('b', null, `🎉 ${sc.goal.label}`), h('span', null, '主線全部點亮！支線島還可以繼續探索')),
          h('button', { type: 'button', class: 'hb-btn primary', onclick: () => SB.homeHub.setMode('world') }, '看我的航線'))
        : h('div', { class: 'hb-quest-next' },
          h('div', null,
            h('small', null, `下一站・主線第 ${QS.stopNo(next)}／${route.length} 站`),
            h('b', null, `${islandName(next)}${mod && mod.title ? '・' + mod.title : ''}`),
            h('span', null, p && p.steps ? `已完成 ${p.steps}／${p.total} 步` : (sc.route.find((r) => r.island === next) || {}).why || '')),
          h('div', { class: 'hb-quest-btns' },
            h('button', { type: 'button', class: 'hb-btn primary', onclick: () => goToIsland(next) }, '前往下一站 ⛵'),
            mod && SB.questPlayer ? h('button', { type: 'button', class: 'hb-btn ghost', onclick: () => SB.questPlayer.open(next) }, '直接開始任務') : null)));
  }

  function render() {
    if (!hubEl) return;
    const S = SB.state;
    const credits = Object.values(S.uniCourses || {}).filter(Boolean).length;
    const mkt = !!(S.consent && S.consent.marketing);
    const name = (S.profile && S.profile.name) ? S.profile.name : '探索者';
    const { plan, planId, m1, bundle } = getActivePlan();

    const matchedCourses = bundle.actions.map((act) => COURSE_CATALOG[act.course]).filter(Boolean);
    const doneMatched = matchedCourses.filter((c) => !!(S.uniCourses && S.uniCourses[c.id])).length;
    const progressPct = plan
      ? Math.min(100, Math.round(((1 + doneMatched + (m1 ? 1 : 0)) / (2 + matchedCourses.length)) * 100))
      : 0;

    hubEl.innerHTML = '';

    // 1. Compact Header + Privacy Switch
    hubEl.append(
      h('div', { class: 'hb-top' },
        h('div', { class: 'hb-greet' },
          h('h2', null, `嗨，${name}`),
          h('p', null, plan ? `理財馬拉松進行中・${credits}/16 學分` : `理財馬拉松主頁・${credits}/16 學分`)),
        h('div', { class: 'hb-top-right' },
          h('button', {
            type: 'button',
            class: 'hb-privacy-chip' + (mkt ? ' mkt-on' : ''),
            title: mkt ? '已開啟個人化推薦，點擊可改回純教育模式' : '純教育模式，點擊可開啟個人化推薦',
            onclick: () => {
              SB.setMarketingConsent(!mkt);
              SB.toast(!mkt ? '已開啟個人化推薦（可隨時關閉）' : '已切換為純金融教育模式', '🛡️');
              render();
            }
          }, mkt ? '🔐 個人化' : '🛡️ 純教育'),
          h('div', { class: 'hb-coins', 'aria-label': '柴寶幣' }, '🪙 ', h('span', { class: 'sb-coin-num' }, SB.fmt(S.coins)))))
    );

    // 2. Main Stage: Marathon Finance Hub (Not Started vs Active)
    const heroCard = h('section', { class: 'hb-mr-hero', 'aria-label': '彰銀理財馬拉松' },
      h('div', {
        class: 'hb-mr-banner',
        role: 'button',
        tabindex: '0',
        onclick: () => plan ? openPlanDetail(planId) : (SB.marathon && SB.marathon.open && SB.marathon.open())
      },
        h('img', {
          src: 'assets/img/banner-marathon.png',
          alt: '彰銀理財馬拉松',
          onerror: function () { this.style.display = 'none'; }
        }),
        h('div', { class: 'hb-mr-badges' },
          h('span', { class: 'hb-mr-badge' }, plan ? `🏃 ${bundle.tag}` : '🔥 彰銀青年理財計畫'),
          h('span', { class: 'hb-mr-reward' }, bundle.reward))),
      h('div', { class: 'hb-mr-content' },
        h('h3', { class: 'hb-mr-title' }, plan ? `我的計畫：${plan.title}` : '彰銀理財馬拉松開跑'),
        h('p', { class: 'hb-mr-desc' }, plan ? bundle.summary : '先定一個想達成的理財目標，讓 AI 陪你拆成每個月做得到的開源節流路線，層層達標領柴寶幣！'),
        plan ? h('div', { class: 'hb-mr-prog-box' },
          h('div', { class: 'hb-mr-prog-head' },
            h('span', null, '目前路線暖身進度'),
            h('span', null, `${progressPct}%`)),
          h('div', { class: 'hb-mr-bar' }, h('i', { style: { width: Math.max(18, progressPct) + '%' } })),
          h('div', { class: 'hb-mr-meta' },
            h('span', null, `🎓 配對課程 ${doneMatched}/${matchedCourses.length} 堂`),
            m1 && m1.monthlySavingsTarget ? h('span', null, `・💰 月存目標 $${SB.fmt(m1.monthlySavingsTarget)}`) : h('span', null, '・點下方查看完整月計畫'))) : null,
        h('div', { class: 'hb-mr-actions' },
          h('button', {
            type: 'button',
            class: 'hb-btn primary',
            onclick: () => {
              if (plan) openPlanDetail(planId);
              else if (SB.marathon && SB.marathon.open) {
                SB.marathon.open();
                if (typeof SB.marathon.openPlanner === 'function') SB.marathon.openPlanner();
              }
            }
          }, plan ? '查看我的路線 →' : '立即規劃我的路線 →'),
          h('button', {
            type: 'button',
            class: 'hb-btn ghost',
            onclick: () => {
              if (SB.marathon && SB.marathon.open) {
                SB.marathon.open();
                if (plan && typeof SB.marathon.openPlanner === 'function') SB.marathon.openPlanner();
              }
            }
          }, plan ? '切換目標' : '看活動總覽')),
        h('div', { class: 'hb-stories-label' },
          h('span', null, '🏃 看看別人的理財馬拉松故事'),
          h('span', null, '左右滑動')),
        h('div', { class: 'hb-stories-row' }, STORIES_PREVIEW.map((st) =>
          h('button', {
            type: 'button',
            class: 'hb-story-chip',
            onclick: () => {
              if (SB.marathon && typeof SB.marathon.open === 'function') {
                SB.marathon.open();
                if (typeof SB.marathon.openStory === 'function') SB.marathon.openStory(st.id);
              }
            }
          },
            h('img', {
              src: st.img,
              alt: '',
              loading: 'lazy',
              onerror: function () { this.style.display = 'none'; }
            }),
            h('div', null,
              h('b', null, st.name),
              h('small', null, st.sub))))))
    );
    hubEl.append(heroCard);

    // 2.3 本月收支記帳卡
    if (SB.ledger) {
      const m = SB.ledger.month();
      const ap = SB.ledgerUI && SB.ledgerUI.activePlan ? SB.ledgerUI.activePlan() : null;
      const prog = ap ? SB.ledger.planProgress(ap) : null;
      hubEl.append(
        h('section', { class: 'hb-ledger', 'aria-label': '本月收支' },
          h('div', { class: 'hb-ledger-head' },
            h('b', null, '📒 本月收支'),
            h('span', null, m.logDays ? `已記 ${m.logDays} 天` : '尚未記帳')),
          h('div', { class: 'hb-ledger-grid' },
            h('div', { class: 'hb-ledger-cell' }, h('small', null, '本月收入'), h('b', { class: 'is-pos' }, `NT$${SB.fmt(m.income)}`)),
            h('div', { class: 'hb-ledger-cell' }, h('small', null, '本月支出'), h('b', null, `NT$${SB.fmt(m.expense)}`)),
            h('div', { class: 'hb-ledger-cell' }, h('small', null, '本月結餘'),
              h('b', { class: m.balance < 0 ? 'is-neg' : 'is-pos' },
                `${m.balance < 0 ? '-' : ''}NT$${SB.fmt(Math.abs(m.balance))}`))),
          prog ? h('div', { class: 'hb-ledger-goal' },
            h('div', { class: 'hb-ledger-goal-txt' },
              h('span', null, `理財目標進度 NT$${SB.fmt(prog.saved)} / NT$${SB.fmt(prog.target)}`),
              h('span', null, `${Math.round(prog.pct * 100)}%`)),
            h('div', { class: 'hb-ledger-goal-bar' }, h('i', { style: { width: Math.max(4, Math.round(prog.pct * 100)) + '%' } }))) : null,
          h('div', { class: 'hb-ledger-btns' },
            h('button', { type: 'button', class: 'hb-ledger-btn primary', onclick: () => SB.ledgerUI && SB.ledgerUI.openAdd() }, '✏️ 記一筆'),
            h('button', { type: 'button', class: 'hb-ledger-btn', onclick: () => SB.ledgerUI && SB.ledgerUI.openBook() }, '📒 我的帳本')))
      );
    }

    // 2.5 RPG 冒險航線：路線進度與下一站
    const questSec = questSection();
    if (questSec) hubEl.append(questSec);

    // 3. 理財行動 × 柴寶金融學堂配對課程（同一主題的試算與課程放在同一列）
    hubEl.append(
      h('section', { class: 'hb-uni-box', 'aria-label': plan ? '本月理財行動與配對課程' : '柴寶金融學堂行動與推薦課程' },
        h('div', { class: 'hb-uni-top' },
          h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 } },
            h('h3', { style: { margin: 0, fontSize: '14.5px', fontWeight: 900, color: 'var(--ink-1)' } }, plan ? '本月理財行動清單' : '柴寶金融學堂'),
            h('span', { class: 'hb-uni-credit' }, `🏛️ ${credits} / 16 學分`)),
          h('button', {
            type: 'button',
            class: 'hb-sec-link',
            onclick: () => SB.learn && SB.learn.openUniversity && SB.learn.openUniversity()
          }, '全部課程 →')),
        h('div', { class: 'hb-uni-reason' }, `💡 ${bundle.courseReason}・試算零持有皆可免費使用`),
        h('div', { class: 'hb-action-list' }, bundle.actions.map((act) => {
          const c = COURSE_CATALOG[act.course];
          const done = !!(c && S.uniCourses && S.uniCourses[c.id]);
          return h('div', { class: 'hb-action-row' + (done ? ' done' : '') },
            h('button', {
              type: 'button',
              class: 'hb-action-card',
              onclick: () => {
                if (act.kind === 'marathon-student' && SB.marathon && typeof SB.marathon.openStudentPlan === 'function') {
                  SB.marathon.open();
                  SB.marathon.openStudentPlan('month1');
                  return;
                }
                if (act.island) {
                  SB.track('visit', act.island, null, { source: 'marathon_hub' });
                  SB.panel && SB.panel.open(act.island);
                }
              }
            },
              h('span', { class: 'hb-action-ic' }, act.icon),
              h('div', { class: 'hb-action-copy' },
                h('b', null, act.title),
                h('span', null, act.sub)),
              h('span', { class: 'hb-action-arr' }, '›')),
            c ? h('button', {
              type: 'button',
              class: 'hb-course-item' + (done ? ' done' : ''),
              onclick: () => SB.learn && SB.learn.openUniversity && SB.learn.openUniversity(c.college)
            },
              h('span', { class: 'hb-course-ic' }, '🎓'),
              h('div', { class: 'hb-course-copy' },
                h('b', null, `配對課程：${c.title}`),
                h('small', null, c.collegeName)),
              h('span', { class: 'hb-course-pill' }, done ? '✓ 已修畢' : '+1 學分')) : null);
        })))
    );

    // 5. Compact Footer: 3D World + 8-Island Passport
    hubEl.append(
      h('div', { class: 'hb-foot-grid' },
        h('button', { type: 'button', class: 'hb-world-cta', onclick: () => SB.homeHub.setMode('world') },
          h('b', null, '🏝️ 進入冒險地圖'),
          h('span', null, '跟著柴犬船長逐島點亮航線 →')),
        h('button', { type: 'button', class: 'hb-pass-cta', onclick: () => SB.learn && SB.learn.openGrowth && SB.learn.openGrowth() },
          h('b', null, '📊 8 島護照'),
          h('span', null, '檢視知識進度與隱私管理')))
    );
  }

  function applyVisibility() {
    const mapWrap = SB.$('#map-wrap');
    const hud = SB.$('#hud');
    const dock = SB.$('#dock');
    const isIslandTab = SB.$('#tabbar button[data-tab="island"]')?.classList.contains('on');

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
    promoCarousel: createPromoCarousel,
    init() {
      injectCSS();
      const stage = SB.$('#stage');
      if (!stage) return;

      hubEl = SB.$('#hub-wrap');
      if (!hubEl) {
        hubEl = h('main', { id: 'hub-wrap', 'aria-label': '我的柴寶個人化理財主頁' });
        stage.append(hubEl);
      }


      ['progress', 'holding', 'coins', 'profile', 'account', 'reset', 'consent', 'planner', 'quest', 'ledger'].forEach((ev) => {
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
