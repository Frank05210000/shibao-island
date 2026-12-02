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

/* 目標專戶列：這是客戶持有的帳戶，不是活動入口，因此沿用帳戶卡視覺而非活動橫幅 */
.bk-goal-card {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  background: var(--card, #FFFFFF);
  border-radius: var(--r-card, 28px);
  padding: 16px 18px;
  margin: -8px 0 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
  border-left: 4px solid var(--chb-red, #D9322B);
  cursor: pointer;
  font-family: inherit;
  transition: opacity .15s;
}
.bk-goal-card:active { opacity: .88; }
.bk-goal-main { min-width: 0; flex: 1; }
.bk-goal-kicker {
  font-size: 12px;
  font-weight: 600;
  color: var(--chb-red, #D9322B);
  margin-bottom: 4px;
}
.bk-goal-title {
  font: 700 20px/1.25 var(--num, ui-rounded, sans-serif);
  color: var(--ink, #333333);
}
.bk-goal-sub {
  font-size: 12px;
  color: var(--ink-3, #9A9A9A);
  margin-top: 4px;
}
.bk-goal-arr {
  font-size: 20px;
  font-weight: 700;
  color: var(--ink-3, #9A9A9A);
  flex: none;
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
  height: 172px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  padding: 0;
  overflow: hidden;
}
.bk-banner-art img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.bk-banner-art img.contain {
  width: auto;
  height: 126px;
  object-fit: contain;
  filter: drop-shadow(0 6px 12px rgba(0,0,0,.08));
}
.bk-banner-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  background: rgba(217, 50, 43, 0.92);
  color: #ffffff;
  font-size: 11px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: var(--r-pill, 999px);
  letter-spacing: .03em;
  box-shadow: 0 3px 10px rgba(217, 50, 43, .25);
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

/* Pay (收付) view */
#bk-pay {
  padding: 0;
  background: linear-gradient(180deg, #FFFCE8 0%, #FFF6CE 42%, #FFD84D 42%, #FFE268 100%);
  display: flex;
  flex-direction: column;
}
.bk-pay-shell {
  position: relative;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  padding-top: calc(var(--status-h, 0px) + 18px);
  padding-bottom: calc(var(--tab-h, 88px) + 18px);
}
.bk-pay-acct {
  position: relative;
  z-index: 2;
  margin: 0 16px;
  background: #ffffff;
  border-radius: 28px;
  padding: 20px 20px 18px;
  box-shadow: 0 10px 28px rgba(173, 134, 18, 0.12);
}
.bk-pay-acct-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
}
.bk-pay-acct-num {
  font-size: 16.5px;
  font-weight: 700;
  color: var(--ink, #222222);
  letter-spacing: .01em;
}
.bk-pay-acct-chev {
  color: var(--ink-2, #666666);
  font-size: 16px;
  line-height: 1;
}
.bk-pay-acct-branch {
  font-size: 14px;
  color: var(--ink-2, #555555);
  margin: 6px 0 14px;
}
.bk-pay-acct-btns {
  display: flex;
  align-items: center;
  gap: 12px;
}
.bk-pay-cbtn {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: none;
  background: #FFC72C;
  color: #222222;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform .12s, opacity .15s;
}
.bk-pay-cbtn:active { transform: scale(.94); opacity: .88; }

.bk-pay-scene {
  position: relative;
  height: 106px;
  overflow: visible;
  pointer-events: none;
}
.bk-pay-coins-left {
  position: absolute;
  left: -6px;
  bottom: -6px;
  display: flex;
  align-items: flex-end;
  gap: 4px;
  z-index: 1;
}
.bk-pay-stack {
  width: 54px;
  border-radius: 10px 10px 4px 4px;
  background: repeating-linear-gradient(
    180deg,
    #FFE57F 0px,
    #FFE57F 7px,
    #E6AD1E 7px,
    #E6AD1E 10px
  );
  border-top: 6px solid #FFF2AE;
  box-shadow: 0 4px 10px rgba(173, 120, 0, .18);
}
.bk-pay-stack.tall { height: 64px; }
.bk-pay-stack.short { height: 42px; width: 48px; }
.bk-pay-shiba {
  position: absolute;
  right: 12px;
  bottom: -14px;
  width: 124px;
  height: 124px;
  object-fit: contain;
  z-index: 2;
  filter: drop-shadow(0 6px 12px rgba(155, 108, 0, .18));
}

.bk-pay-hill {
  position: relative;
  z-index: 3;
  flex: 1;
  background: linear-gradient(180deg, #FFD43B 0%, #FFE066 100%);
  border-radius: 50% 50% 0 0 / 28px 28px 0 0;
  margin-top: -14px;
  padding: 26px 16px 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.bk-pay-sec-title {
  font-size: 16px;
  font-weight: 600;
  color: #3A3214;
  margin: 0 0 14px;
}
.bk-pay-recents {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
}
.bk-pay-recent {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  color: #3A3214;
}
.bk-pay-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #ffffff;
  border: 2px solid rgba(255, 255, 255, .9);
  box-shadow: 0 4px 12px rgba(163, 122, 0, .14);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #CFCFCF;
}
.bk-pay-recent span {
  font: 600 13px var(--num, ui-rounded, sans-serif);
  color: #3A3214;
}

.bk-pay-tiles {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  margin-top: auto;
  padding-bottom: 8px;
}
.bk-pay-tile {
  background: #ffffff;
  border: none;
  border-radius: 20px 6px 20px 20px;
  padding: 16px 6px 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 6px 16px rgba(168, 125, 0, .14);
  color: #222222;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: transform .12s, opacity .15s;
}
.bk-pay-tile:active { transform: translateY(1px); opacity: .9; }
.bk-pay-tile.pink {
  background: linear-gradient(145deg, #F755A8 0%, #EB3E98 100%);
  color: #ffffff;
  box-shadow: 0 8px 18px rgba(235, 62, 152, .32);
}
.bk-pay-tile svg {
  width: 24px;
  height: 24px;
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
    copy: `<svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
    share: `<svg viewBox="0 0 24 24" width="19" height="19" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>`,
    swap: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 2 21 6 17 10"></polyline><line x1="3" y1="6" x2="21" y2="6"></line><polyline points="7 22 3 18 7 14"></polyline><line x1="21" y1="18" x2="3" y2="18"></line></svg>`,
    phone: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>`,
    scanPay: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"></path><path d="M17 3h2a2 2 0 0 1 2 2v2"></path><path d="M21 17v2a2 2 0 0 1-2 2h-2"></path><path d="M7 21H5a2 2 0 0 1-2-2v-2"></path><line x1="7" y1="12" x2="17" y2="12"></line></svg>`,
    wallet: `<svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path><path d="M18 12a2 2 0 0 0 0 4h4v-4z"></path></svg>`,
    paw: `<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><circle cx="7.5" cy="9.5" r="2.1"/><circle cx="12" cy="7.5" r="2.1"/><circle cx="16.5" cy="9.5" r="2.1"/><circle cx="18.8" cy="13.8" r="1.8"/><path d="M12 12.2c-2.9 0-5.2 2.1-5.2 4.6 0 1.4 1.1 2.2 2.4 2.2 1 0 1.8-.4 2.8-.4s1.8.4 2.8.4c1.3 0 2.4-.8 2.4-2.2 0-2.5-2.3-4.6-5.2-4.6z"/></svg>`,
    bankPillars: `<svg viewBox="0 0 100 100" class="bk-watermark-bank" aria-hidden="true"><polygon points="50,15 10,40 90,40" fill="currentColor"/><rect x="18" y="44" width="10" height="40" fill="currentColor"/><rect x="36" y="44" width="10" height="40" fill="currentColor"/><rect x="54" y="44" width="10" height="40" fill="currentColor"/><rect x="72" y="44" width="10" height="40" fill="currentColor"/><rect x="10" y="86" width="80" height="8" fill="currentColor"/></svg>`
  };

  const getImgPath = (name) => {
    const base = window.SB_SHARED_IMG || 'assets/img/';
    return `${base}${name}.png`;
  };

  // 首頁各模塊對應銀行各部門，不在首頁加活動入口；馬拉松一律從「優惠」進入
  function toIsland() {
    if (SB.campaign && typeof SB.campaign.open === 'function') SB.campaign.open();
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
    const st = (SB.homeHub && typeof SB.homeHub.runStatus === 'function') ? SB.homeHub.runStatus() : null;
    let goalCardHtml = '';
    if (st && st.joined) {
      const mainText = st.hasPlan ? `第 ${st.done}／${st.total} 站` : '還沒設定目標';
      const payText = st.daysToPay === 0 ? '今天發薪，先存這一站' : `再 ${st.daysToPay} 天發薪`;
      const perText = st.perStation != null
        ? `・每站 NT$${typeof SB.fmt === 'function' ? SB.fmt(st.perStation) : st.perStation}`
        : '';
      // 這是客戶持有的「目標專戶」，不是活動入口，因此放在帳戶卡片下方作為帳戶列
      goalCardHtml = `
      <button type="button" class="sb-card bk-goal-card" id="bk-goal-card">
        <div class="bk-goal-main">
          <div class="bk-goal-kicker">目標專戶・發薪日儲蓄馬拉松</div>
          <div class="bk-goal-title">${mainText}</div>
          <div class="bk-goal-sub">${payText}${perText}</div>
        </div>
        <span class="bk-goal-arr" aria-hidden="true">›</span>
      </button>`;
    }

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

      ${goalCardHtml}

      <p class="bk-note">非官方概念原型 · 畫面為整合情境示意</p>
    `;

    // Bind event handlers
    const taskBtn = container.querySelector('#bk-task-btn');
    if (taskBtn) taskBtn.addEventListener('click', () => mockToast('查看任務'));

    const goalBtn = container.querySelector('#bk-goal-card');
    if (goalBtn) goalBtn.addEventListener('click', () => {
      if (SB.app && typeof SB.app.goTab === 'function') SB.app.goTab('island');
    });


    container.querySelectorAll('[data-act]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        mockToast(el.dataset.act || '功能');
      });
    });
  }

  /* Render Offers View */
  let offersTimer = null;
  let offersSlideIdx = 0;

  const OFFER_SLIDES = [
    {
      id: 'marathon',
      badge: '🏃 送 300 Point',
      img: 'shiba-cheer',
      imgMode: 'contain',
      bg: 'linear-gradient(145deg, #FFF3D6 0%, #FFE1A1 100%)',
      title: '發薪日儲蓄馬拉松',
      desc: '薪水入帳那天，先替未來的自己存一筆。',
      event: true
    },
    {
      id: 'twqr',
      badge: '💳 掃碼回饋',
      img: 'shiba-wave',
      imgMode: 'contain',
      bg: 'linear-gradient(145deg, #E2F4F3 0%, #C6E8E6 100%)',
      title: '台灣Pay × TWQR 日常回饋',
      desc: '生活消費掃碼付款，筆筆累積柴寶幣與會員等級！',
      action: '台灣Pay × TWQR 日常回饋'
    },
    {
      id: 'diamond',
      badge: '⭐ 會員專屬',
      img: 'shiba-head',
      imgMode: 'contain',
      bg: 'linear-gradient(145deg, #ECEEFF 0%, #DADEF3 100%)',
      title: '柴好鑽會員月月升等',
      desc: '完成數位交易累積筆數，解鎖更多跨行轉帳免手續費！',
      action: '柴好鑽會員月月升等'
    }
  ];

  function renderOffers(container) {
    if (!container) return;
    const s = OFFER_SLIDES[offersSlideIdx % OFFER_SLIDES.length];
    container.innerHTML = `
      <h2 class="bk-head-title">探索優惠</h2>

      <div class="bk-banner-card" id="bk-banner-carousel" style="background:${s.bg};" role="button" tabindex="0" aria-label="${s.title}">
        <div class="bk-banner-art">
          <span class="bk-banner-badge" id="bk-b-badge">${s.badge}</span>
          <img id="bk-b-img" class="${s.imgMode === 'contain' ? 'contain' : ''}" src="${getImgPath(s.img)}" alt="${s.title}" onerror="this.style.display='none'">
        </div>
        <div class="bk-banner-pill-card">
          <div class="bk-banner-dots" id="bk-b-dots">
            ${OFFER_SLIDES.map((_, i) => `<i data-slide="${i}" class="${i === offersSlideIdx ? 'on' : ''}"></i>`).join('')}
          </div>
          <div class="bk-banner-t" id="bk-b-title">${s.title}</div>
          <div class="bk-banner-d" id="bk-b-desc">${s.desc}</div>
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

      <div class="bk-member-title">精選活動</div>
      <div id="bk-promo-slot"></div>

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

    function applySlide(idx) {
      offersSlideIdx = (idx + OFFER_SLIDES.length) % OFFER_SLIDES.length;
      const cur = OFFER_SLIDES[offersSlideIdx];
      const card = container.querySelector('#bk-banner-carousel');
      const badge = container.querySelector('#bk-b-badge');
      const img = container.querySelector('#bk-b-img');
      const title = container.querySelector('#bk-b-title');
      const desc = container.querySelector('#bk-b-desc');
      if (card) {
        card.style.background = cur.bg;
        card.setAttribute('aria-label', cur.title);
      }
      if (badge) badge.textContent = cur.badge;
      if (img) {
        img.style.display = '';
        img.className = cur.imgMode === 'contain' ? 'contain' : '';
        img.src = getImgPath(cur.img);
        img.alt = cur.title;
      }
      if (title) title.textContent = cur.title;
      if (desc) desc.textContent = cur.desc;
      container.querySelectorAll('#bk-b-dots i').forEach((dot, i) => {
        dot.classList.toggle('on', i === offersSlideIdx);
      });
    }

    const banner = container.querySelector('#bk-banner-carousel');
    if (banner) {
      banner.addEventListener('click', (e) => {
        const dot = e.target.closest('#bk-b-dots i');
        if (dot) {
          e.stopPropagation();
          applySlide(Number(dot.dataset.slide) || 0);
          return;
        }
        const cur = OFFER_SLIDES[offersSlideIdx];
        if (cur.event) { toIsland(); return; }
        mockToast(cur.action);
      });
    }

    const promoSlot = container.querySelector('#bk-promo-slot');
    if (promoSlot && SB.campaign && typeof SB.campaign.offerCard === 'function') {
      promoSlot.replaceWith(SB.campaign.offerCard());
    }

    if (offersTimer) clearInterval(offersTimer);
    offersTimer = setInterval(() => {
      if (!container.hidden) applySlide(offersSlideIdx + 1);
    }, 4500);

    container.querySelectorAll('[data-act]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        mockToast(el.dataset.act || '優惠');
      });
    });
  }

  /* Render Pay (收付) View */
  function renderPay(container) {
    if (!container) return;
    container.innerHTML = `
      <div class="bk-pay-shell">
        <div class="bk-pay-acct">
          <div class="bk-pay-acct-row" data-act="切換帳戶" role="button" tabindex="0">
            <span class="bk-pay-acct-num">數位帳戶 5185-86-****00-00</span>
            <span class="bk-pay-acct-chev">⌄</span>
          </div>
          <div class="bk-pay-acct-branch">009 彰化銀行｜彰銀和平分行</div>
          <div class="bk-pay-acct-btns">
            <button class="bk-pay-cbtn" data-act="複製帳號" aria-label="複製帳號">${SVG.copy}</button>
            <button class="bk-pay-cbtn" data-act="分享帳號" aria-label="分享帳號">${SVG.share}</button>
          </div>
        </div>

        <div class="bk-pay-scene" aria-hidden="true">
          <div class="bk-pay-coins-left">
            <div class="bk-pay-stack tall"></div>
            <div class="bk-pay-stack short"></div>
          </div>
          <img class="bk-pay-shiba" src="${getImgPath('shiba-wave')}" alt="" onerror="this.style.display='none'">
        </div>

        <div class="bk-pay-hill">
          <div>
            <h3 class="bk-pay-sec-title">最近轉帳對象</h3>
            <div class="bk-pay-recents">
              <button class="bk-pay-recent" data-act="轉帳給 **25172">
                <span class="bk-pay-avatar">${SVG.paw}</span>
                <span>**25172</span>
              </button>
            </div>
          </div>

          <div class="bk-pay-tiles">
            <button class="bk-pay-tile" data-act="轉帳">
              ${SVG.swap}
              <span>轉帳</span>
            </button>
            <button class="bk-pay-tile" data-act="手機轉帳">
              ${SVG.phone}
              <span>手機轉帳</span>
            </button>
            <button class="bk-pay-tile" data-act="掃碼轉帳">
              ${SVG.scanPay}
              <span>掃碼轉帳</span>
            </button>
            <button class="bk-pay-tile pink" data-act="彰銀錢包">
              ${SVG.wallet}
              <span>彰銀錢包</span>
            </button>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-act]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        mockToast(el.dataset.act || '收付');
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
        <p class="bk-finance-p">示範版只開放「優惠」裡的發薪日儲蓄馬拉松。</p>
        <button class="sb-btn" id="bk-go-island-btn">看馬拉松活動</button>
      </div>

      <p class="bk-note">非官方概念原型</p>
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
    const payEl = document.getElementById('bk-pay');
    const financeEl = document.getElementById('bk-finance');

    if (homeEl) renderHome(homeEl);
    if (offersEl) renderOffers(offersEl);
    if (payEl) renderPay(payEl);
    if (financeEl) renderFinance(financeEl);

    if (typeof SB.on === 'function') {
      SB.on('coins', updateStats);
      SB.on('reset', updateStats);
      SB.on('progress', updateStats);
      const refreshOffers = () => { const el = document.getElementById('bk-offers'); if (el) renderOffers(el); };
      SB.on('campaign', refreshOffers);
      SB.on('reset', refreshOffers);
      const refreshHome = () => { const el = document.getElementById('bk-home'); if (el) renderHome(el); };
      SB.on('campaign', refreshHome);
      SB.on('reset', refreshHome);
      SB.on('ledger', refreshHome);
      SB.on('planner', refreshHome);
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
    } else if (tab === 'pay') {
      const el = document.getElementById('bk-pay');
      if (el && !el.children.length) renderPay(el);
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
