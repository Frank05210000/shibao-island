/* 柴寶島 — 彰銀 e財寶 首頁 / 優惠 / 理財 靜態示意模組 */
(function () {
  'use strict';
  const SB = window.SB = window.SB || {};

  const CSS = `
.bk-view {
  position: absolute;
  inset: 0;
  bottom: 0;
  padding: calc(var(--status-h, 0px) + 12px) 16px calc(var(--tab-h, 88px) + 24px);
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  background: var(--bg, #F6F6F6);
  color: var(--ink, #333333);
  z-index: 25;
}
.bk-view[hidden] {
  display: none !important;
}

/* Top bar */
.bk-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.bk-ibtn-group {
  display: flex;
  align-items: center;
  gap: 8px;
}
.bk-task-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 4px 14px 4px 6px;
  border-radius: var(--r-pill, 999px);
  background: #ffffff;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  font-size: 13px;
  font-weight: 600;
  color: var(--ink, #333333);
  cursor: pointer;
  border: none;
  transition: opacity .15s;
}
.bk-task-pill:active { opacity: .85; }
.bk-task-pup {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--chb-yellow, #FFC72C);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
}
.bk-task-pup img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Balance block */
.bk-balance-sec {
  margin-bottom: 18px;
}
.bk-balance-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--ink-2, #666666);
  display: flex;
  align-items: center;
  gap: 8px;
}
.bk-eye-btn {
  display: inline-flex;
  align-items: center;
  cursor: pointer;
  border: none;
  background: none;
  padding: 0;
  color: var(--ink-2, #666666);
}
.bk-balance-amount {
  font: 700 36px/1.2 var(--num, ui-rounded, sans-serif);
  color: var(--ink, #333333);
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}
.bk-info-btn {
  font-size: 16px;
  color: var(--ink-3, #9A9A9A);
  cursor: pointer;
  border: none;
  background: none;
  line-height: 1;
}

/* Quick actions row */
.bk-actions-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  overflow-x: auto;
  scrollbar-width: none;
  padding-bottom: 2px;
}
.bk-actions-row::-webkit-scrollbar { display: none; }
.bk-pill-adjust {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--pill, #ECECEC);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  cursor: pointer;
  border: none;
  color: var(--ink, #333333);
  transition: opacity .15s;
}
.bk-pill-adjust:active { opacity: .85; }

/* 柴寶島 Entrance Card */
.bk-island-entry {
  background: var(--p-sky, #E2EEFA);
  border-radius: var(--r-card, 28px);
  padding: 18px 20px;
  position: relative;
  margin-bottom: 18px;
  cursor: pointer;
  overflow: hidden;
  transition: opacity .15s;
}
.bk-island-entry:active { opacity: .88; }
.bk-tab-corner {
  position: absolute;
  top: 0;
  right: 0;
  width: 72px;
  height: 72px;
  border-radius: 0 0 0 36px;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 12px 14px 0 0;
  font-size: 22px;
  font-weight: 600;
  line-height: 1;
  color: var(--ink-2, #666666);
  pointer-events: none;
}
.bk-island-entry .bk-tab-corner {
  background: var(--p-sky-c, #CFE2F6);
}
.bk-entry-head {
  display: flex;
  align-items: center;
  gap: 6px;
}
.bk-entry-title {
  font-size: 19px;
  font-weight: 700;
  color: var(--ink, #333333);
  margin: 6px 0 4px;
}
.bk-entry-sub {
  font-size: 13px;
  color: var(--ink-2, #666666);
  line-height: 1.45;
  margin-bottom: 12px;
  max-width: 78%;
}
.bk-entry-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.bk-entry-badges {
  display: flex;
  gap: 8px;
  align-items: center;
}
.bk-entry-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: rgba(255, 255, 255, 0.85);
  padding: 4px 10px;
  border-radius: var(--r-pill, 999px);
  font-size: 12px;
  font-weight: 600;
  color: var(--ink, #333333);
}
.bk-entry-pup {
  width: 52px;
  height: 52px;
  flex: none;
}
.bk-entry-pup img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* 2x2 Grid */
.bk-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}
.bk-card {
  border-radius: var(--r-card, 28px);
  padding: 16px 14px 16px;
  position: relative;
  overflow: hidden;
  min-height: 140px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  cursor: pointer;
  transition: opacity .15s;
}
.bk-card:active { opacity: .88; }
.bk-card-yellow { background: var(--p-yellow, #FFF6DA); }
.bk-card-yellow .bk-tab-corner { background: var(--p-yellow-c, #FDEBB5); }
.bk-card-mint { background: var(--p-mint, #DCF1F0); }
.bk-card-mint .bk-tab-corner { background: var(--p-mint-c, #C6E8E6); }
.bk-card-peach { background: var(--p-peach, #FDECE5); }
.bk-card-peach .bk-tab-corner { background: var(--p-peach-c, #FADBCF); }
.bk-card-lav { background: var(--p-lav, #E9EBF8); }
.bk-card-lav .bk-tab-corner { background: var(--p-lav-c, #DADEF3); }

.bk-card-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--ink-2, #666666);
  margin: 0 0 6px;
}
.bk-card-num {
  font: 700 26px/1.2 var(--num, ui-rounded, sans-serif);
  color: var(--ink, #333333);
  margin: 0;
}
.bk-card-sub {
  font-size: 12px;
  color: var(--ink-3, #9A9A9A);
  margin-top: 4px;
}
.bk-card-rate {
  font: 700 13px var(--num, ui-rounded, sans-serif);
  color: var(--chb-red, #D9322B);
  margin-top: 2px;
}
.bk-divider {
  border: none;
  border-top: 1px solid rgba(0, 0, 0, 0.08);
  margin: 8px 0;
}
.bk-card-rec-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink, #333333);
  margin-bottom: 4px;
}
.bk-card-rec-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  color: #4355B9;
}
.bk-card-mini-card {
  width: 24px;
  height: 15px;
  border-radius: 3px;
  background: linear-gradient(135deg, #16533A 0%, #2E8561 100%);
  flex: none;
}
.bk-watermark-bank {
  position: absolute;
  right: 6px;
  bottom: -4px;
  opacity: 0.12;
  pointer-events: none;
  width: 60px;
  height: 60px;
}

/* Offers view */
.bk-head-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--ink, #333333);
  margin: 4px 0 16px;
  letter-spacing: .02em;
}
.bk-banner-card {
  border-radius: var(--r-card, 28px);
  overflow: hidden;
  background: linear-gradient(145deg, #FFF3D6 0%, #FFE399 100%);
  position: relative;
  margin-bottom: 18px;
  cursor: pointer;
  transition: opacity .15s;
}
.bk-banner-card:active { opacity: .9; }
.bk-banner-art {
  height: 150px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 10px;
}
.bk-banner-art img {
  height: 120px;
  width: auto;
  object-fit: contain;
  filter: drop-shadow(0 6px 12px rgba(0,0,0,.08));
}
.bk-banner-pill-card {
  background: #ffffff;
  border-radius: 20px;
  padding: 14px 16px;
  margin: 0 10px 10px;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  position: relative;
}
.bk-banner-dots {
  position: absolute;
  top: 14px;
  right: 14px;
  display: flex;
  gap: 5px;
}
.bk-banner-dots i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #D9D9D9;
  display: inline-block;
}
.bk-banner-dots i.on {
  background: var(--chb-red, #D9322B);
}
.bk-banner-t {
  font-size: 16px;
  font-weight: 700;
  color: var(--ink, #333333);
  margin: 0 0 4px;
}
.bk-banner-d {
  font-size: 13px;
  color: var(--ink-2, #666666);
  margin: 0;
}

.bk-scroll-pills {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  scrollbar-width: none;
  padding-bottom: 6px;
  margin-bottom: 22px;
}
.bk-scroll-pills::-webkit-scrollbar { display: none; }

.bk-member-title {
  font-size: 19px;
  font-weight: 700;
  color: var(--ink, #333333);
  margin: 0 0 12px;
}
.bk-member-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 20px;
}
.bk-member-badge {
  font-size: 12px;
  color: var(--ink-2, #666666);
  margin-bottom: 4px;
}
.bk-member-status {
  font-size: 20px;
  font-weight: 700;
  color: #B37400;
  margin-bottom: 6px;
}
.bk-member-grid .bk-tab-corner { width: 56px; height: 56px; border-radius: 0 0 0 28px; padding: 10px 12px 0 0; font-size: 18px; }
.bk-member-grid .bk-member-badge { min-height: 44px; }
.bk-member-exp {
  font-size: 11px;
  color: var(--ink-3, #9A9A9A);
}
.bk-progress-circle {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--chb-yellow, #FFC72C);
  display: flex;
  align-items: center;
  justify-content: center;
  font: 700 15px var(--num, sans-serif);
  color: #000;
  margin-bottom: 12px;
}
.bk-progress-track {
  background: rgba(0, 0, 0, 0.08);
  height: 6px;
  border-radius: 99px;
  overflow: hidden;
  margin-bottom: 10px;
}
.bk-progress-fill {
  background: var(--chb-yellow, #FFC72C);
  width: 30%;
  height: 100%;
}
.bk-member-trades {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink, #333333);
}
.bk-member-sub {
  font-size: 11px;
  color: var(--ink-2, #666666);
  margin-top: 2px;
}

/* Finance view */
.bk-finance-placeholder {
  background: #ffffff;
  border-radius: var(--r-card, 28px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  padding: 44px 24px;
  text-align: center;
  margin-top: 10px;
}
.bk-finance-ic {
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: var(--p-yellow, #FFF6DA);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}
.bk-finance-ic svg {
  width: 34px;
  height: 34px;
  fill: var(--chb-yellow, #FFC72C);
}
.bk-finance-h {
  font-size: 20px;
  font-weight: 700;
  color: var(--ink, #333333);
  margin: 0 0 8px;
}
.bk-finance-p {
  font-size: 14px;
  line-height: 1.6;
  color: var(--ink-2, #666666);
  margin: 0 0 24px;
}

.bk-note {
  text-align: center;
  font-size: 11px;
  color: var(--ink-3, #9A9A9A);
  margin: 16px 0 8px;
  line-height: 1.5;
}
`;

  // Inline SVG icons
  const SVG = {
    bell: `<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,
    scan: `<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"></path><path d="M17 3h2a2 2 0 0 1 2 2v2"></path><path d="M21 17v2a2 2 0 0 1-2 2h-2"></path><path d="M7 21H5a2 2 0 0 1-2-2v-2"></path></svg>`,
    support: `<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"></path><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path></svg>`,
    exit: `<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>`,
    eye: `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
    adjust: `<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>`,
    qr: `<svg viewBox="0 0 24 24" width="22" height="22" stroke="#000" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="3" height="3"></rect><line x1="21" y1="14" x2="21" y2="14.01"></line><line x1="21" y1="21" x2="21" y2="17"></line><line x1="17" y1="21" x2="21" y2="21"></line></svg>`,
    fx: `<svg viewBox="0 0 24 24" width="22" height="22" stroke="#000" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,
    heart: `<svg viewBox="0 0 24 24" width="22" height="22" stroke="#000" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
    card: `<svg viewBox="0 0 24 24" width="22" height="22" stroke="#000" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>`,
    dollar: `<svg viewBox="0 0 24 24" width="28" height="28"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm1 3.5v1.2c1.4.3 2.5 1.4 2.6 2.8h-2c-.1-.7-.6-1.2-1.6-1.2-1 0-1.6.5-1.6 1.2 0 .6.4 1 1.5 1.3l1.1.3c1.8.4 3 1.4 3 3 0 1.6-1.2 2.8-2.9 3.1v1.1h-1.8v-1.1c-1.5-.3-2.7-1.4-2.8-3h2c.1.8.7 1.3 1.7 1.3 1.1 0 1.7-.5 1.7-1.3 0-.7-.5-1.1-1.6-1.4l-1.1-.3c-1.8-.4-2.9-1.4-2.9-2.9 0-1.6 1.2-2.8 2.8-3.1V5.5H13z"/></svg>`,
    bankPillars: `<svg viewBox="0 0 100 100" class="bk-watermark-bank" aria-hidden="true"><polygon points="50,15 10,40 90,40" fill="currentColor"/><rect x="18" y="44" width="10" height="40" fill="currentColor"/><rect x="36" y="44" width="10" height="40" fill="currentColor"/><rect x="54" y="44" width="10" height="40" fill="currentColor"/><rect x="72" y="44" width="10" height="40" fill="currentColor"/><rect x="10" y="86" width="80" height="8" fill="currentColor"/></svg>`
  };

  const getImgPath = (name) => {
    const base = window.SB_SHARED_IMG || 'assets/img/';
    return `${base}${name}.png`;
  };

  function toIsland() {
    if (SB.app && typeof SB.app.goTab === 'function') {
      SB.app.goTab('island');
    } else if (typeof SB.emit === 'function') {
      SB.emit('nav', { island: (SB.state && SB.state.current) || 'home' });
    }
  }

  function mockToast(text) {
    if (typeof SB.toast === 'function') {
      SB.toast(`「${text}」為 e財寶 示意功能`, '📱');
    }
  }

  /* Render Home View */
  function renderHome(container) {
    if (!container) return;
    const coins = (SB.state && SB.state.coins) != null ? SB.state.coins : 0;
    const lvl = (SB.state && SB.state.profile && SB.state.profile.level) || 1;
    const formattedCoins = typeof SB.fmt === 'function' ? SB.fmt(coins) : coins;

    container.innerHTML = `
      <div class="bk-topbar">
        <div class="bk-ibtn-group">
          <button class="sb-ibtn" data-act="通知" aria-label="通知">${SVG.bell}<span class="sb-ibtn-dot"></span></button>
          <button class="sb-ibtn" data-act="掃描" aria-label="掃描">${SVG.scan}</button>
          <button class="sb-ibtn" data-act="客服" aria-label="客服">${SVG.support}</button>
          <button class="sb-ibtn" data-act="登出" aria-label="登出">${SVG.exit}</button>
        </div>
        <button class="bk-task-pill" id="bk-task-btn" aria-label="查看任務">
          <span class="bk-task-pup">
            <img src="${getImgPath('shiba-head')}" alt="柴寶" onerror="this.parentElement.textContent='🐶'">
          </span>
          <span>查看任務 ›</span>
        </button>
      </div>

      <div class="bk-balance-sec">
        <div class="bk-balance-label">
          <span>存款可用餘額</span>
          <button class="bk-eye-btn" data-act="餘額隱藏" aria-label="隱藏餘額">${SVG.eye}</button>
        </div>
        <div class="bk-balance-amount">
          <span>$0</span>
          <button class="bk-info-btn" data-act="可用餘額說明" aria-label="可用餘額說明">ⓘ</button>
        </div>
      </div>

      <div class="bk-actions-row">
        <button class="bk-pill-adjust" data-act="調整快捷項目" aria-label="調整">${SVG.adjust}</button>
        <button class="sb-pill" data-act="掃碼付款">
          <span class="sb-pill-ic">${SVG.qr}</span>
          <span>掃碼付款</span>
        </button>
        <button class="sb-pill" data-act="買／賣外幣">
          <span class="sb-pill-ic">${SVG.fx}</span>
          <span>買 / 賣外幣</span>
        </button>
      </div>

      <div class="sb-card tab bk-island-entry" id="bk-entry-card" role="button" tabindex="0" aria-label="進入柴寶島">
        <div class="bk-tab-corner">›</div>
        <div class="bk-entry-head">
          <span class="sb-chip">🏝️ 柴寶島專區</span>
        </div>
        <div class="bk-entry-title">柴寶島金融探險</div>
        <div class="bk-entry-sub">今天的任務：探索「存款島」學習定存活存與賺取金幣！</div>
        <div class="bk-entry-foot">
          <div class="bk-entry-badges">
            <span class="bk-entry-badge">Lv. <b id="bk-stat-lvl">${lvl}</b></span>
            <span class="bk-entry-badge">🪙 <b id="bk-stat-coin">${formattedCoins}</b> 柴寶幣</span>
          </div>
          <div class="bk-entry-pup">
            <img src="${getImgPath('shiba-wave')}" alt="柴寶" onerror="this.parentElement.textContent='🐕'">
          </div>
        </div>
      </div>

      <div class="bk-grid">
        <div class="sb-card tab bk-card-yellow" data-act="臺幣總額" role="button" tabindex="0">
          <div class="bk-tab-corner">›</div>
          <div>
            <div class="bk-card-title">臺幣總額</div>
            <div class="bk-card-num">$0</div>
          </div>
          ${SVG.bankPillars}
        </div>

        <div class="sb-card tab bk-card-mint" data-act="外幣總額" role="button" tabindex="0">
          <div class="bk-tab-corner">›</div>
          <div>
            <div class="bk-card-title">外幣總額</div>
            <div class="bk-card-num">$0</div>
          </div>
          <div class="bk-card-sub">金額約當臺幣</div>
        </div>

        <div class="sb-card tab bk-card-peach" data-act="投資參考現值" role="button" tabindex="0">
          <div class="bk-tab-corner">›</div>
          <div>
            <div class="bk-card-title">投資參考現值</div>
            <div class="bk-card-num">$0</div>
          </div>
          <div>
            <div class="bk-card-sub">參考含息報酬率</div>
            <div class="bk-card-rate">+0.00%</div>
          </div>
        </div>

        <div class="sb-card tab bk-card-lav" data-act="貸款" role="button" tabindex="0">
          <div class="bk-tab-corner">›</div>
          <div>
            <div class="bk-card-title">貸款</div>
            <div class="bk-card-sub" style="color:var(--ink-2);margin:2px 0 6px;">利率最低2.0%起！</div>
          </div>
          <div>
            <hr class="bk-divider">
            <div class="bk-card-rec-title">信用卡推薦</div>
            <div class="bk-card-rec-item">
              <span class="bk-card-mini-card"></span>
              <span>馬偕鈦金商務卡</span>
            </div>
          </div>
        </div>
      </div>

      <p class="bk-note">非官方概念原型 · 畫面為整合情境示意</p>
    `;

    // Bind event handlers
    const taskBtn = container.querySelector('#bk-task-btn');
    if (taskBtn) taskBtn.addEventListener('click', toIsland);

    const entryCard = container.querySelector('#bk-entry-card');
    if (entryCard) entryCard.addEventListener('click', toIsland);

    container.querySelectorAll('[data-act]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        mockToast(el.dataset.act || '功能');
      });
    });
  }

  /* Render Offers View */
  function renderOffers(container) {
    if (!container) return;
    container.innerHTML = `
      <h2 class="bk-head-title">探索優惠</h2>

      <div class="bk-banner-card" id="bk-banner-island" role="button" tabindex="0" aria-label="柴寶島開島探索計劃">
        <div class="bk-banner-art">
          <img src="${getImgPath('island-home')}" alt="柴寶島" onerror="this.parentElement.textContent='🏝️'">
        </div>
        <div class="bk-banner-pill-card">
          <div class="bk-banner-dots">
            <i class="on"></i><i></i><i></i><i></i><i></i>
          </div>
          <div class="bk-banner-t">柴寶島開島探索計劃</div>
          <div class="bk-banner-d">登島探索 6 大金融主題，挑戰賺柴寶幣！</div>
        </div>
      </div>

      <div class="bk-scroll-pills">
        <button class="sb-pill" data-act="台灣Pay x TWQR">
          <span class="sb-pill-ic">${SVG.qr}</span>
          <span>台灣Pay x TWQR</span>
        </button>
        <button class="sb-pill" data-act="公益專區">
          <span class="sb-pill-ic">${SVG.heart}</span>
          <span>公益專區</span>
        </button>
        <button class="sb-pill" data-act="卡友專屬優惠">
          <span class="sb-pill-ic">${SVG.card}</span>
          <span>信用卡優惠</span>
        </button>
        <button class="sb-pill" data-act="外幣好康專區">
          <span class="sb-pill-ic">${SVG.fx}</span>
          <span>外匯換匯減分</span>
        </button>
      </div>

      <div class="bk-member-title">柴好鑽會員</div>
      <div class="bk-member-grid">
        <div class="sb-card tab bk-card-yellow" data-act="柴好鑽等級" role="button" tabindex="0">
          <div class="bk-tab-corner">›</div>
          <div>
            <div class="bk-member-badge">目前等級</div>
            <div class="bk-member-status">黃金會員</div>
          </div>
          <div class="bk-member-exp">有效至 2026/11/30</div>
        </div>

        <div class="sb-card bk-card-lav" data-act="累積交易筆數" role="button" tabindex="0" style="justify-content:flex-start;">
          <div class="bk-progress-circle">0</div>
          <div class="bk-progress-track">
            <div class="bk-progress-fill"></div>
          </div>
          <div class="bk-member-trades">累積交易筆數</div>
          <div class="bk-member-sub">再 20 筆，次月可升等</div>
        </div>
      </div>

      <p class="bk-note">非官方概念原型 · 優惠內容為學生競賽示意</p>
    `;

    const banner = container.querySelector('#bk-banner-island');
    if (banner) banner.addEventListener('click', toIsland);

    container.querySelectorAll('[data-act]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        mockToast(el.dataset.act || '優惠');
      });
    });
  }

  /* Render Finance View */
  function renderFinance(container) {
    if (!container) return;
    container.innerHTML = `
      <h2 class="bk-head-title">理財</h2>

      <div class="bk-finance-placeholder">
        <div class="bk-finance-ic">
          ${SVG.dollar}
        </div>
        <h3 class="bk-finance-h">理財專區</h3>
        <p class="bk-finance-p">示範版僅開放「首頁」、「優惠」與「柴寶島」。<br>如需體驗金融素養遊戲與建設島嶼，請點選下方按鈕前往「柴寶島」。</p>
        <button class="sb-btn" id="bk-go-island-btn">前往柴寶島探索</button>
      </div>

      <p class="bk-note">非官方概念原型 · 示範版僅開放首頁、優惠與柴寶島</p>
    `;

    const goBtn = container.querySelector('#bk-go-island-btn');
    if (goBtn) goBtn.addEventListener('click', toIsland);
  }

  /* Update dynamic values */
  function updateStats() {
    const lvlEl = document.getElementById('bk-stat-lvl');
    const coinEl = document.getElementById('bk-stat-coin');
    const coins = (SB.state && SB.state.coins) != null ? SB.state.coins : 0;
    const lvl = (SB.state && SB.state.profile && SB.state.profile.level) || 1;
    if (lvlEl) lvlEl.textContent = String(lvl);
    if (coinEl) coinEl.textContent = typeof SB.fmt === 'function' ? SB.fmt(coins) : String(coins);
  }

  let initialized = false;
  function init() {
    if (initialized) return;
    initialized = true;
    if (typeof SB.css === 'function') {
      SB.css('bk', CSS);
    }

    const homeEl = document.getElementById('bk-home');
    const offersEl = document.getElementById('bk-offers');
    const financeEl = document.getElementById('bk-finance');

    if (homeEl) renderHome(homeEl);
    if (offersEl) renderOffers(offersEl);
    if (financeEl) renderFinance(financeEl);

    if (typeof SB.on === 'function') {
      SB.on('coins', updateStats);
      SB.on('reset', updateStats);
      SB.on('progress', updateStats);
    }
  }

  function render(tab) {
    if (!initialized) init();
    if (tab === 'home') {
      const el = document.getElementById('bk-home');
      if (el && !el.children.length) renderHome(el);
      else updateStats();
    } else if (tab === 'offers') {
      const el = document.getElementById('bk-offers');
      if (el && !el.children.length) renderOffers(el);
    } else if (tab === 'finance') {
      const el = document.getElementById('bk-finance');
      if (el && !el.children.length) renderFinance(el);
    }
  }

  SB.bank = {
    init,
    render,
    update: updateStats
  };
})();
