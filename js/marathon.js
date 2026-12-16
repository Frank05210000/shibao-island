/* 柴寶島 — 彰銀理財馬拉松（活動入口、範例故事與路線規劃入口） */
(function () {
  'use strict';
  const SB = window.SB = window.SB || {};

  const CSS = `
#bk-marathon {
  position: absolute;
  inset: 0;
  z-index: 40;
  padding: 0;
  background: #EAF5FF;
  overflow: hidden;
}
#bk-marathon[hidden] { display: none !important; }
.mr-main {
  position: relative;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  scroll-behavior: smooth;
}

/* 9:16 Full-bleed Hero */
.mr-hero {
  position: relative;
  min-height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  background:
    linear-gradient(180deg, rgba(16, 78, 152, 0.34) 0%, rgba(16, 78, 152, 0.06) 28%, rgba(15, 36, 68, 0.04) 72%, rgba(12, 28, 54, 0.62) 100%),
    url(assets/img/marathon-hero-bg.jpg?v=nocar-20261204) center bottom / cover no-repeat,
    linear-gradient(180deg, #4EA9F8 0%, #8FD4FF 48%, #DCEEFF 100%);
  padding: calc(var(--status-h, 0px) + 14px) 20px 26px;
  color: #ffffff;
}

.mr-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: 2;
}
.mr-back-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 38px;
  padding: 0 14px 0 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.38);
  background: rgba(15, 38, 72, 0.34);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
}
.mr-back-btn:active { opacity: .82; }
.mr-tag {
  font-size: 12px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.9);
  color: #16529A;
  box-shadow: 0 4px 12px rgba(15, 52, 102, 0.14);
}

.mr-header {
  text-align: center;
  margin-top: 12px;
  z-index: 2;
}
.mr-title {
  font-size: 30px;
  font-weight: 900;
  letter-spacing: .03em;
  line-height: 1.18;
  text-shadow: 0 3px 16px rgba(13, 51, 102, 0.42);
  margin: 0 0 8px;
}
.mr-sub {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.96);
  text-shadow: 0 2px 10px rgba(13, 51, 102, 0.4);
  margin: 0 auto;
  max-width: 300px;
}

/* CTA 放在海報上半部的天空區，下半部留給人物 */
.mr-center-cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  margin: 16px 0 auto;
  padding: 0 0 24px;
  z-index: 3;
}
.mr-promo-card {
  width: 100%;
  max-width: 326px;
  padding: 12px 15px 11px;
  border-radius: 18px;
  background: rgba(12, 36, 74, 0.44);
  border: 1px solid rgba(255, 255, 255, 0.34);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 10px 26px rgba(10, 28, 58, 0.24);
  text-align: center;
}
.mr-promo-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: .02em;
  color: #7A3E00;
  background: linear-gradient(135deg, #FFF3B0 0%, #FFD666 100%);
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 7px;
  box-shadow: 0 2px 8px rgba(10, 28, 58, 0.18);
}
.mr-promo-main {
  margin: 0;
  font-size: 14.5px;
  font-weight: 800;
  line-height: 1.45;
  color: #ffffff;
  text-shadow: 0 1px 6px rgba(10, 24, 46, 0.35);
}
.mr-promo-hl {
  color: #FFE47A;
  font-weight: 900;
}
.mr-promo-more {
  margin-top: 6px;
  text-align: center;
}
.mr-promo-more > summary {
  display: inline-block;
  list-style: none;
  font-size: 11.5px;
  font-weight: 600;
  color: rgba(240, 248, 255, 0.9);
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}
.mr-promo-more > summary::-webkit-details-marker { display: none; }
.mr-promo-note {
  margin: 8px 0 0;
  padding-top: 7px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  font-size: 10.5px;
  font-weight: 500;
  line-height: 1.5;
  color: rgba(240, 248, 255, 0.88);
  text-align: left;
}
.mr-oval-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: 248px;
  height: 60px;
  padding: 0 clamp(18px, 7vw, 34px);
  border-radius: 999px;
  border: 2.5px solid rgba(255, 255, 255, 0.92);
  background: linear-gradient(135deg, #FF4D42 0%, #D9322B 100%);
  color: #ffffff;
  font-size: 18px;
  white-space: nowrap;
  font-weight: 800;
  letter-spacing: .05em;
  box-shadow:
    0 12px 28px rgba(217, 50, 43, 0.44),
    0 0 0 6px rgba(255, 255, 255, 0.24);
  cursor: pointer;
  transition: transform .15s ease, box-shadow .15s ease;
}
.mr-oval-btn:hover {
  transform: translateY(-2px);
  box-shadow:
    0 16px 34px rgba(217, 50, 43, 0.52),
    0 0 0 8px rgba(255, 255, 255, 0.3);
}
.mr-oval-btn:active { transform: scale(.97); }

/* Bottom Scroll Hint */
.mr-scroll-hint {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.96);
  font-size: 12.5px;
  font-weight: 600;
  text-shadow: 0 2px 8px rgba(10, 24, 46, 0.65);
  cursor: pointer;
  z-index: 2;
  padding: 6px 12px;
}
.mr-scroll-arrow {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(6px);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  animation: mrBounce 1.8s infinite;
}
@keyframes mrBounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(4px); }
}

/* Below-the-fold: Stories & How It Works */
.mr-stories {
  background: linear-gradient(180deg, #F3F8FF 0%, #FFFFFF 28%);
  padding: 28px 18px 44px;
  color: #1F2937;
}
.mr-sec-kicker {
  display: inline-block;
  font-size: 11.5px;
  font-weight: 800;
  color: #1D63B8;
  background: #E2EEFA;
  padding: 4px 10px;
  border-radius: 999px;
  margin-bottom: 8px;
}
.mr-sec-h {
  font-size: 21px;
  font-weight: 800;
  color: #142238;
  margin: 0 0 6px;
}
.mr-sec-p {
  font-size: 13.5px;
  color: #5A677A;
  line-height: 1.55;
  margin: 0 0 18px;
}

.mr-story-list {
  display: grid;
  gap: 14px;
  margin-bottom: 22px;
}
.mr-story-card {
  background: #ffffff;
  border: 1px solid #E5EEF8;
  border-radius: 22px;
  padding: 16px;
  box-shadow: 0 6px 20px rgba(24, 72, 136, 0.06);
}
.mr-story-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.mr-story-static-art {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 14px;
  margin-bottom: 12px;
  background: #EAF4FF;
}
.mr-story-name {
  font-size: 15px;
  font-weight: 800;
  color: #142238;
}
.mr-story-role {
  font-size: 12px;
  color: #6B788B;
}
.mr-reward-pill {
  font-size: 12px;
  font-weight: 800;
  color: #9A5B00;
  background: #FFF3CC;
  padding: 4px 10px;
  border-radius: 999px;
  white-space: nowrap;
}
.mr-story-goal {
  font-size: 13.5px;
  color: #324054;
  line-height: 1.5;
  margin: 0 0 10px;
}
.mr-route-steps {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.mr-step-chip {
  font-size: 11.5px;
  font-weight: 600;
  color: #1D569E;
  background: #EFF6FF;
  padding: 4px 9px;
  border-radius: 10px;
}

.mr-foot-cta {
  text-align: center;
  padding-top: 6px;
}
.mr-foot-cta .mr-oval-btn {
  width: 100%;
  height: 54px;
  font-size: 16px;
  box-shadow: 0 10px 22px rgba(217, 50, 43, 0.28);
}
.mr-disclaimer {
  text-align: center;
  font-size: 11px;
  color: #8C97A8;
  line-height: 1.5;
  margin: 14px 0 0;
}
.mr-auth { text-align: left; }
.mr-auth-rule { margin: 0 0 10px; font-size: 15px; line-height: 1.6; color: #142238; }
.mr-auth-rule b { color: #C8102E; }
.mr-auth-list { margin: 0 0 10px; padding-left: 18px; font-size: 13px; line-height: 1.7; color: #475569; }
.mr-auth-note { margin: 0; font-size: 11px; color: #8C97A8; line-height: 1.5; }

/* Featured 16:9 Story Card (Xiaoming) */
.mr-story-card--featured {
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  border: 1.5px solid #CFE3FA;
  box-shadow: 0 10px 26px rgba(24, 72, 136, 0.11);
  transition: transform .16s ease, box-shadow .16s ease;
}
.mr-story-card--featured:active {
  transform: scale(.985);
}
.mr-story-thumb {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #2266B8;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 12px 14px;
  color: #ffffff;
}
.mr-story-thumb-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 28%;
  transition: transform .4s ease;
}
.mr-story-card--featured:hover .mr-story-thumb-img {
  transform: scale(1.03);
}
.mr-story-thumb::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(14, 28, 52, 0.34) 0%, rgba(14, 28, 52, 0.04) 40%, rgba(12, 22, 40, 0.78) 100%);
  pointer-events: none;
}
.mr-thumb-top {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.mr-thumb-ep {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: .04em;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(15, 32, 60, 0.62);
  backdrop-filter: blur(6px);
  color: #ffffff;
}
.mr-thumb-bottom {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
}
.mr-thumb-title {
  font-size: 16.5px;
  font-weight: 900;
  line-height: 1.25;
  text-wrap: balance;
  text-shadow: 0 2px 10px rgba(10, 24, 46, 0.55);
}
.mr-thumb-sub {
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.92);
  margin-top: 2px;
}
.mr-story-body {
  padding: 14px 16px 16px;
}
.mr-story-cta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #EDF3FA;
}
.mr-story-read-btn {
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #1E6AD0 0%, #1553A6 100%);
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 800;
  cursor: pointer;
  box-shadow: 0 6px 14px rgba(21, 83, 166, 0.22);
}

/* =========================================================
   Webtoon × Scrollytelling Story Viewer Overlay
   ========================================================= */
.mrs-overlay {
  position: absolute;
  inset: 0;
  z-index: 60;
  background: #FFFBF4;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: mrsSlideUp .26s cubic-bezier(.22, 1, .36, 1);
}
.mrs-overlay[hidden] { display: none !important; }
@keyframes mrsSlideUp {
  from { opacity: 0; transform: translateY(24px); }
  to { opacity: 1; transform: translateY(0); }
}

.mrs-topbar {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: calc(var(--status-h, 0px) + 10px) 14px 10px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-bottom: 1px solid #E5EEF8;
  z-index: 10;
}
.mrs-back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 34px;
  padding: 0 12px 0 8px;
  border-radius: 999px;
  border: 1px solid #DCE7F5;
  background: #F4F8FE;
  color: #1A4E94;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
}
.mrs-top-title {
  font-size: 13.5px;
  font-weight: 800;
  color: #142238;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mrs-top-step {
  font-size: 11px;
  font-weight: 800;
  color: #1D63B8;
  background: #E7F1FD;
  padding: 4px 8px;
  border-radius: 999px;
  flex: none;
}
.mrs-progress-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 3px;
  background: #E6EFFA;
}
.mrs-progress-fill {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #2D8CFF 0%, #FF5A4E 100%);
  transition: width .12s ease-out;
}

.mrs-scroll {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  padding: 16px 16px 40px;
}

/* Chapter Block */
.mrs-ch {
  background: #ffffff;
  border: 1px solid #E6EFF9;
  border-radius: 22px;
  padding: 16px;
  margin-bottom: 18px;
  box-shadow: 0 8px 22px rgba(24, 72, 136, 0.06);
  opacity: 0;
  transform: translateY(18px);
  transition: opacity .5s ease, transform .5s ease;
}
.mrs-ch.is-visible {
  opacity: 1;
  transform: translateY(0);
}
.mrs-ch-kicker {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 800;
  color: #1D63B8;
  background: #EAF3FF;
  padding: 3px 9px;
  border-radius: 999px;
  margin-bottom: 8px;
}
.mrs-ch-h {
  font-size: 18px;
  font-weight: 900;
  color: #142238;
  line-height: 1.3;
  margin: 0 0 10px;
}
.mrs-narration {
  font-size: 13.5px;
  color: #465468;
  line-height: 1.65;
  margin: 0 0 12px;
}

/* Layer 01: Full-Color Japanese Manga Panel */
.mrs-panel {
  position: relative;
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 12px;
  border: 2px solid #3A2E25;
  box-shadow: 0 6px 16px rgba(58, 46, 37, 0.14);
  background: #F4EDE1;
}
.mrs-panel--16x9 { aspect-ratio: 16 / 9; }
.mrs-panel--4x3 { aspect-ratio: 4 / 3; }
.mrs-panel img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.mrs-avatar--xm img {
  object-position: 50% 24%;
  transform: scale(1.9);
}
.mrs-avatar--xy img {
  object-position: 51% 23%;
  transform: scale(2.05);
}
.mr-story-read-btn--office {
  background: linear-gradient(135deg, #0D9488 0%, #0F766E 100%);
  box-shadow: 0 6px 14px rgba(13, 148, 136, 0.24);
}
.mr-story-read-btn--engineer {
  background: linear-gradient(135deg, #EA580C 0%, #C2410C 100%);
  box-shadow: 0 6px 14px rgba(234, 88, 12, 0.24);
}

/* Layer 02: Comic Speech Bubbles */
.mrs-chat {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 10px 0 12px;
}
.mrs-bubble-row {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}
.mrs-bubble-row--me {
  flex-direction: row-reverse;
}
.mrs-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #EAF4FF;
  border: 1.5px solid #CFE3FA;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  flex: none;
  overflow: hidden;
}
.mrs-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.mrs-bubble {
  max-width: 80%;
  padding: 10px 13px;
  border-radius: 16px;
  font-size: 13px;
  line-height: 1.5;
  font-weight: 600;
}
.mrs-bubble--ai {
  background: #EFF6FF;
  color: #163B6B;
  border-bottom-left-radius: 4px;
}
.mrs-bubble--me {
  background: #FFF6E5;
  color: #5C3A08;
  border-bottom-right-radius: 4px;
}

/* Layer 03: Interactive Financial UI Cards */
.mrs-data-card {
  background: #F7FAFF;
  border: 1px solid #E2ECF8;
  border-radius: 16px;
  padding: 13px;
  margin-top: 8px;
}
.mrs-data-title {
  font-size: 12px;
  font-weight: 800;
  color: #466080;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.mrs-kv {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  padding: 5px 0;
  color: #334155;
}
.mrs-kv strong { font-weight: 800; }
.mrs-kv--divider {
  border-top: 1px dashed #D1DFEF;
  margin-top: 6px;
  padding-top: 8px;
}
.mrs-kv--alert strong { color: #D9322B; font-size: 15px; }
.mrs-kv--good strong { color: #16803C; font-size: 15px; }

/* Interactive 30-day Challenge */
.mrs-cal-grid {
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 4px;
  margin-bottom: 10px;
}
.mrs-cal-day {
  aspect-ratio: 1;
  border-radius: 6px;
  background: #E8F0FA;
  color: #6B7E96;
  font-size: 10px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background .15s ease, color .15s ease, transform .15s ease;
}
.mrs-cal-day.is-done {
  background: #228BE6;
  color: #ffffff;
}
.mrs-slider-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}
.mrs-slider {
  flex: 1;
  accent-color: #1E6AD0;
  cursor: pointer;
}
.mrs-cal-status {
  font-size: 12px;
  font-weight: 800;
  color: #1D569E;
  text-align: center;
  padding: 6px 10px;
  border-radius: 10px;
  background: #EAF3FF;
}
.mrs-cal-status.is-win {
  background: #FFF3CC;
  color: #9A5B00;
}

/* Spending Breakdown & Comparison Bars */
.mrs-bar-item { margin-bottom: 8px; }
.mrs-bar-head {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 700;
  color: #334155;
  margin-bottom: 4px;
}
.mrs-bar-track {
  height: 9px;
  border-radius: 999px;
  background: #E5EEF8;
  overflow: hidden;
}
.mrs-bar-fill {
  height: 100%;
  border-radius: 999px;
  transition: width .45s ease;
}
.mrs-toggle-row {
  display: flex;
  gap: 6px;
  margin: 10px 0 8px;
}
.mrs-toggle-btn {
  flex: 1;
  height: 34px;
  border-radius: 10px;
  border: 1px solid #D3E2F4;
  background: #ffffff;
  color: #465B75;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}
.mrs-toggle-btn.is-active {
  background: #1E6AD0;
  border-color: #1E6AD0;
  color: #ffffff;
}

/* Horizontal Financial Knowledge Cards */
.mrs-hscroll {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 6px;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
}
.mrs-kcard {
  flex: 0 0 78%;
  scroll-snap-align: start;
  background: linear-gradient(180deg, #FFFFFF 0%, #F4F8FF 100%);
  border: 1px solid #DCE8F7;
  border-radius: 16px;
  padding: 13px;
}
.mrs-kcard-ico { font-size: 22px; margin-bottom: 6px; }
.mrs-kcard-t { font-size: 14px; font-weight: 900; color: #142238; margin-bottom: 4px; }
.mrs-kcard-p { font-size: 12px; color: #526277; line-height: 1.5; margin: 0 0 8px; }
.mrs-kcard-tag {
  display: inline-block;
  font-size: 10.5px;
  font-weight: 800;
  color: #1D63B8;
  background: #E6F1FF;
  padding: 3px 8px;
  border-radius: 999px;
}

/* Finish Card & Bottom CTA */
.mrs-finish-card {
  text-align: center;
  background: linear-gradient(180deg, #FFFDF5 0%, #FFF5D6 100%);
  border: 1.5px solid #F6D87B;
  border-radius: 18px;
  padding: 16px 14px;
  margin-bottom: 14px;
}
.mrs-finish-shiba {
  width: 68px;
  height: 68px;
  object-fit: contain;
  margin-bottom: 4px;
}
.mrs-finish-amt {
  font-size: 26px;
  font-weight: 900;
  color: #142238;
  letter-spacing: .02em;
}
.mrs-finish-sub {
  font-size: 12px;
  font-weight: 700;
  color: #8A5300;
  margin-top: 2px;
}
.mrs-final-cta {
  width: 100%;
  height: 54px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #FF4D42 0%, #D9322B 100%);
  color: #ffffff;
  font-size: 16.5px;
  font-weight: 900;
  letter-spacing: .04em;
  box-shadow: 0 10px 24px rgba(217, 50, 43, 0.34);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.mrs-final-cta:active { transform: scale(.98); }

/* =========================================================
   Plan Reference Picker Overlay (立即規劃：3 職業參考 + AI 案例)
   ========================================================= */
.mrp-overlay {
  position: absolute;
  inset: 0;
  z-index: 55;
  background: linear-gradient(180deg, #EDF6FF 0%, #F8FBFF 36%, #FFFFFF 100%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: mrsSlideUp .26s cubic-bezier(.22, 1, .36, 1);
}
.mrp-overlay[hidden] { display: none !important; }
.mrp-scroll {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  padding: 18px 16px 38px;
}
.mrp-intro {
  margin-bottom: 16px;
}
.mrp-title {
  font-size: 22px;
  font-weight: 900;
  color: #142238;
  line-height: 1.28;
  margin: 0 0 6px;
}
.mrp-sub {
  font-size: 13px;
  color: #55657A;
  line-height: 1.55;
  margin: 0;
}

.mrp-cards {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* Occupational Reference Card */
.mrp-card {
  position: relative;
  background: #ffffff;
  border: 1.5px solid #E2EDF9;
  border-radius: 22px;
  padding: 16px;
  box-shadow: 0 8px 24px rgba(24, 72, 136, 0.07);
  transition: transform .16s ease, border-color .18s ease, box-shadow .18s ease;
}
.mrp-card.is-selected {
  border-color: #1E6AD0;
  box-shadow: 0 10px 28px rgba(30, 106, 208, 0.18);
}
.mrp-card-head {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 12px;
}
.mrp-avatar {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow: inset 0 0 0 1px rgba(20, 34, 56, 0.06);
}
.mrp-avatar--student {
  background: linear-gradient(135deg, #DBEAFE 0%, #FEF3C7 100%);
}
.mrp-avatar--office {
  background: linear-gradient(135deg, #E0F2FE 0%, #D1FAE5 100%);
}
.mrp-avatar--engineer {
  background: linear-gradient(135deg, #FEF3C7 0%, #FFEDD5 100%);
}
.mrp-avatar svg {
  width: 56px;
  height: 56px;
  display: block;
}
.mrp-head-meta {
  min-width: 0;
  flex: 1;
}
.mrp-role-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 4px;
}
.mrp-role-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
}
.mrp-role-badge--student { background: #E7F1FF; color: #1D5BB8; }
.mrp-role-badge--office { background: #E3F7F0; color: #0F766E; }
.mrp-role-badge--engineer { background: #FEF0D7; color: #B45309; }
.mrp-avatar--travel { background: linear-gradient(135deg, #FFE4E6 0%, #E0F2FE 100%); }
.mrp-role-badge--travel { background: #FFF1F2; color: #BE123C; }
.mrp-custom-card {
  background: linear-gradient(145deg, #F8FAFF 0%, #EEF2FF 100%);
  border: 2px dashed #818CF8;
  border-radius: 22px;
  padding: 18px 16px;
  box-shadow: 0 8px 22px rgba(67, 56, 202, 0.08);
}
.mrp-custom-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.mrp-custom-ico {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: linear-gradient(135deg, #4F46E5 0%, #6366F1 100%);
  color: #ffffff;
  font-size: 26px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  box-shadow: 0 6px 14px rgba(79, 70, 229, 0.25);
}
.mrp-custom-badge {
  display: inline-flex;
  align-items: center;
  font-size: 11px;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  background: #E0E7FF;
  color: #3730A3;
  margin-bottom: 4px;
}
.mrp-custom-title {
  margin: 0;
  font-size: 16px;
  font-weight: 900;
  color: #1E1B4B;
}
.mrp-custom-btn {
  width: 100%;
  height: 44px;
  border: none;
  border-radius: 14px;
  background: linear-gradient(135deg, #4338CA 0%, #6366F1 100%);
  color: #ffffff;
  font-size: 14px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(67, 56, 202, 0.24);
}
.mrp-custom-btn:active { transform: scale(.985); }
.mrp-my-card button { cursor: pointer; }
.mrp-term {
  font-size: 11px;
  font-weight: 700;
  color: #64748B;
  white-space: nowrap;
}
.mrp-card-title {
  font-size: 17px;
  font-weight: 900;
  color: #142238;
  line-height: 1.3;
  margin: 0;
}
.mrp-metrics {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 11px;
}
.mrp-metric {
  background: #F5F9FF;
  border: 1px solid #E6EFFA;
  border-radius: 12px;
  padding: 8px 10px;
}
.mrp-metric-k {
  font-size: 10.5px;
  font-weight: 700;
  color: #64748B;
  margin-bottom: 2px;
}
.mrp-metric-v {
  font-size: 13px;
  font-weight: 900;
  color: #142238;
}

.mrp-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 13px;
}
.mrp-chip {
  font-size: 11.5px;
  font-weight: 700;
  color: #1E549B;
  background: #EFF6FF;
  padding: 4px 9px;
  border-radius: 9px;
}
.mrp-card--office .mrp-chip {
  color: #0F766E;
  background: #ECFDF5;
}
.mrp-card--engineer .mrp-chip {
  color: #9A4A08;
  background: #FFF7ED;
}

.mrp-cta-btn {
  width: 100%;
  height: 44px;
  border-radius: 13px;
  border: none;
  background: linear-gradient(135deg, #1E6AD0 0%, #1553A6 100%);
  color: #ffffff;
  font-size: 14px;
  font-weight: 800;
  letter-spacing: .02em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(21, 83, 166, 0.22);
  transition: transform .14s ease, opacity .14s ease;
}
.mrp-cta-btn:active { transform: scale(.98); }
.mrp-card--office .mrp-cta-btn {
  background: linear-gradient(135deg, #0D9488 0%, #0F766E 100%);
  box-shadow: 0 6px 16px rgba(13, 148, 136, 0.24);
}
.mrp-card--engineer .mrp-cta-btn {
  background: linear-gradient(135deg, #EA580C 0%, #C2410C 100%);
  box-shadow: 0 6px 16px rgba(234, 88, 12, 0.24);
}

/* 4th Card: Ask AI Card */
.mrp-ai-card {
  position: relative;
  border-radius: 22px;
  padding: 18px 16px;
  color: #ffffff;
  background:
    radial-gradient(circle at 88% 14%, rgba(255, 224, 130, 0.26) 0%, transparent 45%),
    linear-gradient(135deg, #143A73 0%, #1D56A8 56%, #2670CC 100%);
  box-shadow: 0 12px 28px rgba(20, 58, 115, 0.26);
  overflow: hidden;
}
.mrp-ai-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.mrp-ai-avatar {
  width: 54px;
  height: 54px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.16);
  border: 1.5px solid rgba(255, 255, 255, 0.34);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  overflow: hidden;
}
.mrp-ai-avatar img {
  width: 48px;
  height: 48px;
  object-fit: contain;
}
.mrp-ai-badge {
  display: inline-block;
  font-size: 10.5px;
  font-weight: 800;
  color: #FFF3C4;
  background: rgba(255, 255, 255, 0.16);
  padding: 3px 9px;
  border-radius: 999px;
  margin-bottom: 4px;
}
.mrp-ai-title {
  font-size: 17px;
  font-weight: 900;
  line-height: 1.3;
  margin: 0;
}
.mrp-ai-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.55;
  margin: 0 0 14px;
}
.mrp-ai-btn {
  width: 100%;
  height: 44px;
  border-radius: 13px;
  border: none;
  background: #ffffff;
  color: #143A73;
  font-size: 14px;
  font-weight: 900;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  box-shadow: 0 8px 18px rgba(10, 26, 56, 0.22);
}
.mrp-ai-btn:active { transform: scale(.98); }

/* Expandable AI Quick-Ask Box inside Card 4 */
.mrp-ai-box {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}
.mrp-ai-box[hidden] { display: none !important; }
.mrp-ai-prompts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}
.mrp-ai-chip {
  border: 1px solid rgba(255, 255, 255, 0.34);
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 700;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
}
.mrp-ai-chip:active { background: rgba(255, 255, 255, 0.26); }
.mrp-ai-form {
  display: flex;
  gap: 8px;
}
.mrp-ai-input {
  flex: 1;
  height: 40px;
  border-radius: 11px;
  border: 1px solid rgba(255, 255, 255, 0.32);
  background: rgba(255, 255, 255, 0.96);
  color: #142238;
  font-size: 13px;
  padding: 0 12px;
  outline: none;
}
.mrp-ai-submit {
  height: 40px;
  padding: 0 14px;
  border-radius: 11px;
  border: none;
  background: #FACC15;
  color: #142238;
  font-size: 13px;
  font-weight: 900;
  cursor: pointer;
  white-space: nowrap;
}
.mrp-ai-result {
  margin-top: 12px;
  background: rgba(255, 255, 255, 0.96);
  color: #142238;
  border-radius: 15px;
  padding: 13px;
}
.mrp-ai-result[hidden] { display: none !important; }
.mrp-ai-res-k {
  font-size: 11px;
  font-weight: 800;
  color: #1D63B8;
  margin-bottom: 4px;
}
.mrp-ai-res-t {
  font-size: 15px;
  font-weight: 900;
  margin: 0 0 6px;
}
.mrp-ai-res-p {
  font-size: 12.5px;
  color: #475569;
  line-height: 1.5;
  margin: 0 0 10px;
}
.mrp-ai-use-btn {
  width: 100%;
  height: 38px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #FF4D42 0%, #D9322B 100%);
  color: #ffffff;
  font-size: 13px;
  font-weight: 800;
  cursor: pointer;
}

/* =========================================================
   Student Plan Detail Overlay (學生計畫：第 1 個月動態收支與積木工作流)
   ========================================================= */
.mrd-overlay {
  position: absolute;
  inset: 0;
  z-index: 65;
  background: linear-gradient(180deg, #EDF6FF 0%, #F7FAFF 36%, #FFFFFF 100%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: mrsSlideUp .26s cubic-bezier(.22, 1, .36, 1);
}
.mrd-overlay[hidden] { display: none !important; }
.mrd-scroll {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  padding: 16px 16px 40px;
}

.mrd-hero-banner {
  background: linear-gradient(135deg, #1E6AD0 0%, #3B82F6 100%);
  color: #ffffff;
  border-radius: 20px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 10px 24px rgba(30, 106, 208, 0.22);
}
.mrd-hero-banner--travel {
  background: linear-gradient(135deg, #BE123C 0%, #F43F5E 100%);
  box-shadow: 0 10px 24px rgba(190, 18, 60, 0.22);
}
.mrd-hero-banner--office {
  background: linear-gradient(135deg, #0F766E 0%, #14B8A6 100%);
  box-shadow: 0 10px 24px rgba(15, 118, 110, 0.22);
}
.mrd-hero-banner--engineer {
  background: linear-gradient(135deg, #B45309 0%, #F59E0B 100%);
  box-shadow: 0 10px 24px rgba(180, 83, 9, 0.22);
}
.mrd-hero-banner--custom {
  background: linear-gradient(135deg, #4338CA 0%, #6366F1 100%);
  box-shadow: 0 10px 24px rgba(67, 56, 202, 0.24);
}
.mrd-custom-meta {
  display: grid;
  gap: 8px;
  margin: 8px 0 12px;
  padding: 11px 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
}
.mrd-custom-name-input {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.42);
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.94);
  color: #142238;
  font-size: 14.5px;
  font-weight: 800;
  padding: 9px 11px;
}
.mrd-custom-meta-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.mrd-custom-mini {
  display: grid;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.92);
}
.mrd-custom-mini input {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid rgba(255, 255, 255, 0.42);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.94);
  color: #142238;
  font-size: 13.5px;
  font-weight: 800;
  padding: 7px 9px;
}
.mrd-check-list {
  display: grid;
  gap: 8px;
  margin-bottom: 10px;
}
.mrd-check-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 10px;
  border-radius: 12px;
  background: #F8FAFC;
  border: 1px solid #E2E8F0;
  font-size: 12.5px;
  color: #1E293B;
}
.mrd-check-item.is-done {
  background: #F0FDF4;
  border-color: #BBF7D0;
  color: #166534;
}
.mrd-check-item.is-done span {
  text-decoration: line-through;
  opacity: 0.75;
}
.mrd-check-item input[type="checkbox"] {
  width: 17px;
  height: 17px;
  accent-color: #16A34A;
  flex: none;
}
.mrd-check-item span { flex: 1; line-height: 1.45; }
.mrd-check-add {
  display: flex;
  gap: 8px;
}
.mrd-check-add input {
  flex: 1;
  min-width: 0;
  border: 1px solid #CBD5E1;
  border-radius: 11px;
  padding: 8px 10px;
  font-size: 12.5px;
  color: #142238;
  background: #ffffff;
}
.mrd-check-add button {
  flex: none;
  border: none;
  border-radius: 11px;
  padding: 0 13px;
  background: #1D63B8;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 800;
  cursor: pointer;
}
.mrd-split-bar {
  display: flex;
  width: 100%;
  height: 14px;
  border-radius: 999px;
  overflow: hidden;
  background: #E2E8F0;
  margin: 10px 0 12px;
}
.mrd-split-seg {
  height: 100%;
  transition: width .2s ease;
}
.mrd-split-grid {
  display: grid;
  gap: 8px;
}
.mrd-split-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 9px 11px;
  border-radius: 12px;
  background: #F8FAFC;
  border: 1px solid #E5EEF8;
  font-size: 12.5px;
}
.mrd-split-row strong {
  font-size: 13.5px;
  color: #142238;
}
.mrd-ad-section {
  margin: 14px 0 6px;
}
.mrd-ad-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
  padding: 0 2px;
}
.mrd-ad-head-t {
  font-size: 12px;
  font-weight: 900;
  color: #475569;
  letter-spacing: .02em;
}
.mrd-ad-head-tag {
  font-size: 10.5px;
  font-weight: 700;
  color: #64748B;
  background: #E2E8F0;
  padding: 2px 8px;
  border-radius: 999px;
}
.mrd-ad-list {
  display: grid;
  gap: 10px;
}
.mrd-ad-card {
  border-radius: 18px;
  padding: 13px 14px;
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.14);
}
.mrd-ad-card--fx { background: linear-gradient(135deg, #0369A1 0%, #0EA5E9 100%); }
.mrd-ad-card--insure { background: linear-gradient(135deg, #0F766E 0%, #14B8A6 100%); }
.mrd-ad-card--loan { background: linear-gradient(135deg, #9F1239 0%, #E11D48 100%); }
.mrd-ad-card--invest { background: linear-gradient(135deg, #4338CA 0%, #6366F1 100%); }
.mrd-ad-card--savings { background: linear-gradient(135deg, #166534 0%, #22C55E 100%); }
.mrd-ad-top {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}
.mrd-ad-ico {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex: none;
}
.mrd-ad-copy { flex: 1; min-width: 0; }
.mrd-ad-badge {
  display: inline-block;
  font-size: 10px;
  font-weight: 800;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
  margin-bottom: 4px;
}
.mrd-ad-title {
  margin: 0 0 3px;
  font-size: 14px;
  font-weight: 900;
  line-height: 1.3;
  color: #ffffff;
}
.mrd-ad-desc {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.92);
}
.mrd-ad-actions {
  display: flex;
  gap: 7px;
  margin-top: 10px;
}
.mrd-ad-btn {
  border: 0;
  border-radius: 999px;
  padding: 6px 12px;
  font-size: 11.5px;
  font-weight: 800;
  cursor: pointer;
}
.mrd-ad-btn--solid { background: #ffffff; color: #142238; }
.mrd-ad-btn--ghost { background: rgba(255, 255, 255, 0.22); color: #ffffff; }
.mrd-ad-note {
  margin: 7px 0 0;
  font-size: 10px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.84);
}
.mrd-hero-kicker {
  display: inline-block;
  font-size: 11px;
  font-weight: 800;
  background: rgba(255, 255, 255, 0.2);
  padding: 3px 10px;
  border-radius: 999px;
  margin-bottom: 6px;
}
.mrd-hero-title {
  font-size: 19px;
  font-weight: 900;
  margin: 0 0 4px;
  line-height: 1.3;
}
.mrd-hero-sub {
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.92);
  margin: 0 0 12px;
  line-height: 1.5;
}
.mrd-hero-board {
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border-radius: 14px;
  padding: 10px 12px;
}
.mrd-hero-board-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 8px;
}
.mrd-hb-cell {
  background: rgba(15, 38, 72, 0.22);
  border-radius: 10px;
  padding: 7px 10px;
}
.mrd-hb-k {
  font-size: 10.5px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 2px;
}
.mrd-hb-v {
  font-size: 16px;
  font-weight: 900;
  color: #ffffff;
  letter-spacing: .02em;
}
.mrd-hb-track {
  height: 6px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.24);
  overflow: hidden;
}
.mrd-hb-fill {
  height: 100%;
  width: 34%;
  border-radius: 999px;
  background: linear-gradient(90deg, #FDE047 0%, #FFFFFF 100%);
  transition: width .3s ease;
}
.mrd-hb-foot {
  display: flex;
  justify-content: space-between;
  font-size: 10.5px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.88);
  margin-top: 5px;
}

/* Collapsible Goal Card */
.mrd-card {
  background: #ffffff;
  border: 1.5px solid #DCE9F8;
  border-radius: 22px;
  box-shadow: 0 8px 24px rgba(24, 72, 136, 0.07);
  overflow: hidden;
  margin-bottom: 14px;
}
.mrd-card-toggle {
  width: 100%;
  border: none;
  background: #ffffff;
  padding: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  text-align: left;
  cursor: pointer;
}
.mrd-card-toggle:active { background: #F8FBFF; }
.mrd-card-head-l {
  min-width: 0;
  flex: 1;
}
.mrd-phase-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 800;
  color: #1D5BB8;
  background: #E7F1FF;
  padding: 3px 9px;
  border-radius: 999px;
  margin-bottom: 5px;
}
.mrd-card-h {
  font-size: 16.5px;
  font-weight: 900;
  color: #142238;
  margin: 0 0 2px;
}
.mrd-card-preview {
  font-size: 12px;
  color: #5A6B80;
  font-weight: 600;
}
.mrd-chevron {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #F1F6FD;
  color: #1D5BB8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 800;
  flex: none;
  transition: transform .22s ease;
}
.mrd-card.is-collapsed .mrd-chevron {
  transform: rotate(-90deg);
}
.mrd-card-body {
  padding: 0 16px 16px;
  border-top: 1px solid #EEF4FB;
}
.mrd-card.is-collapsed .mrd-card-body {
  display: none;
}

.mrd-sec {
  padding-top: 14px;
}
.mrd-sec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.mrd-sec-title {
  font-size: 14px;
  font-weight: 900;
  color: #142238;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.mrd-sec-sum {
  font-size: 12.5px;
  font-weight: 800;
  color: #1D5BB8;
}
.mrd-sec-sum--exp {
  color: #C2410C;
}

.mrd-rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 10px;
}
.mrd-row {
  display: flex;
  align-items: center;
  gap: 6px;
  background: #F7FAFF;
  border: 1px solid #E3EDF9;
  border-radius: 13px;
  padding: 6px 8px 6px 10px;
  transition: border-color .15s ease, background .15s ease;
}
.mrd-row:focus-within {
  border-color: #2563EB;
  background: #FFFFFF;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}
.mrd-item-name {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  font-size: 13.5px;
  font-weight: 700;
  color: #1E293B;
  outline: none;
  padding: 4px 2px;
}
.mrd-item-name::placeholder { color: #94A3B8; font-weight: 500; }
.mrd-amt-wrap {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  background: #FFFFFF;
  border: 1px solid #DCE7F5;
  border-radius: 9px;
  padding: 3px 7px;
  flex: none;
}
.mrd-nt {
  font-size: 12px;
  font-weight: 800;
  color: #64748B;
}
.mrd-item-amt {
  width: 72px;
  border: none;
  background: transparent;
  font-size: 13.5px;
  font-weight: 800;
  color: #142238;
  text-align: right;
  outline: none;
}
.mrd-item-amt::-webkit-inner-spin-button,
.mrd-item-amt::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.mrd-del-btn {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: #94A3B8;
  font-size: 16px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
}
.mrd-del-btn:hover {
  background: #FEE2E2;
  color: #DC2626;
}

.mrd-add-btn {
  width: 100%;
  height: 38px;
  border-radius: 12px;
  border: 1.5px dashed #BDD4F2;
  background: #F4F9FF;
  color: #1D5BB8;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  transition: background .14s ease, border-color .14s ease;
}
.mrd-add-btn:hover {
  background: #EAF3FF;
  border-color: #60A5FA;
}
.mrd-add-btn:active { transform: scale(.99); }
.mrd-quick-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}
.mrd-quick-chip {
  border: 1px solid #D8E6F7;
  background: #F4F9FF;
  color: #1D5BB8;
  font-size: 11.5px;
  font-weight: 700;
  padding: 4px 9px;
  border-radius: 999px;
  cursor: pointer;
  transition: background .14s ease, border-color .14s ease, transform .12s ease;
}
.mrd-quick-chip:hover {
  background: #E7F1FF;
  border-color: #93C5FD;
}
.mrd-quick-chip:active { transform: scale(.96); }

/* Mini Divider inside the same card */
.mrd-mini-divider {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 16px 0 4px;
}
.mrd-mini-divider::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 1px;
  background: repeating-linear-gradient(90deg, #D4E3F5 0 6px, transparent 6px 11px);
}
.mrd-mini-divider span {
  position: relative;
  background: #ffffff;
  padding: 0 10px;
  font-size: 11px;
  font-weight: 700;
  color: #7D90A8;
}

/* Live Summary Box at Card Bottom */
.mrd-summary {
  margin-top: 16px;
  background: linear-gradient(180deg, #F4F9FF 0%, #EAF3FF 100%);
  border: 1px solid #D3E4F8;
  border-radius: 15px;
  padding: 12px 13px;
}
.mrd-sum-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12.5px;
  color: #475569;
  padding: 3px 0;
}
.mrd-sum-row strong { font-weight: 800; color: #142238; }
.mrd-sum-row--net {
  margin-top: 6px;
  padding-top: 8px;
  border-top: 1px dashed #C2D7F2;
  font-size: 13.5px;
  font-weight: 800;
  color: #142238;
}
.mrd-sum-row--net strong {
  font-size: 16px;
  color: #16803C;
}
.mrd-sum-row--net.is-neg strong {
  color: #D9322B;
}

.mrd-edit-hint {
  font-size: 11.5px;
  color: #64748B;
  margin: 0 0 10px;
}

/* Month 1 Card 2: Interactive Savings vs Daily Budget Slider */
.mrd-snack-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: #FFF9EB;
  border: 1px solid #F7E1A6;
  border-radius: 14px;
  padding: 10px 12px;
  margin: 14px 0;
}
.mrd-snack-l {
  min-width: 0;
  flex: 1;
}
.mrd-snack-t {
  font-size: 13px;
  font-weight: 800;
  color: #78350F;
}
.mrd-snack-sub {
  font-size: 11px;
  color: #A16207;
  margin-top: 2px;
}
.mrd-dual-kpi {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 14px;
}
.mrd-kpi {
  border-radius: 16px;
  padding: 12px;
  text-align: center;
  border: 1px solid #E2ECF8;
  background: #F7FAFF;
}
.mrd-kpi--save {
  background: linear-gradient(180deg, #EFF6FF 0%, #E1EEFF 100%);
  border-color: #C4DCFA;
}
.mrd-kpi--daily {
  background: linear-gradient(180deg, #ECFDF5 0%, #DCFCE7 100%);
  border-color: #BBF7D0;
}
.mrd-kpi--daily.is-tight {
  background: linear-gradient(180deg, #FFF7ED 0%, #FFEDD5 100%);
  border-color: #FED7AA;
}
.mrd-kpi--daily.is-danger {
  background: linear-gradient(180deg, #FEF2F2 0%, #FEE2E2 100%);
  border-color: #FECACA;
}
.mrd-kpi-k {
  font-size: 11px;
  font-weight: 800;
  color: #475569;
  margin-bottom: 4px;
}
.mrd-kpi-v {
  font-size: 21px;
  font-weight: 900;
  color: #142238;
  letter-spacing: .01em;
}
.mrd-kpi--save .mrd-kpi-v { color: #1D5BB8; }
.mrd-kpi--daily .mrd-kpi-v { color: #15803D; }
.mrd-kpi--daily.is-tight .mrd-kpi-v { color: #C2410C; }
.mrd-kpi--daily.is-danger .mrd-kpi-v { color: #DC2626; }
.mrd-kpi-u {
  font-size: 11px;
  font-weight: 700;
  color: #64748B;
  margin-top: 2px;
}
.mrd-range-wrap {
  background: #F8FBFF;
  border: 1px solid #E4EEF9;
  border-radius: 15px;
  padding: 12px 13px;
}
.mrd-range-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  font-weight: 800;
  color: #334155;
  margin-bottom: 8px;
}
.mrd-range-input {
  width: 100%;
  height: 8px;
  accent-color: #1E6AD0;
  cursor: pointer;
}
.mrd-range-scale {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 700;
  color: #64748B;
  margin-top: 6px;
}
.mrd-pace-bar {
  margin-top: 10px;
  padding: 8px 11px;
  border-radius: 11px;
  background: #EAF3FF;
  color: #1A4E94;
  font-size: 12px;
  font-weight: 800;
  text-align: center;
}
.mrd-pace-bar.is-tight {
  background: #FFF3D6;
  color: #9A5B00;
}
.mrd-pace-bar.is-danger {
  background: #FEE2E2;
  color: #B91C1C;
}

/* Month 1 Card 3: Daily Bookkeeping Reminder & Reward Toggles */
.mrd-switch-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 14px;
}
.mrd-switch-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #F7FAFF;
  border: 1px solid #E3EDF9;
  border-radius: 15px;
  padding: 12px 13px;
}
.mrd-switch-item.is-on {
  background: #EFF6FF;
  border-color: #BFDBFE;
}
.mrd-switch-copy {
  min-width: 0;
  flex: 1;
}
.mrd-switch-t {
  font-size: 13.5px;
  font-weight: 800;
  color: #142238;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}
.mrd-switch-p {
  font-size: 11.5px;
  color: #5A6B80;
  line-height: 1.45;
  margin-top: 3px;
}
.mrd-coin-tag {
  font-size: 10.5px;
  font-weight: 800;
  color: #9A5B00;
  background: #FFF3CC;
  padding: 2px 7px;
  border-radius: 999px;
  white-space: nowrap;
}
.mrd-switch {
  position: relative;
  display: inline-block;
  width: 48px;
  height: 28px;
  flex: none;
  cursor: pointer;
}
.mrd-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}
.mrd-switch-track {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: #CBD5E1;
  transition: background .2s ease;
}
.mrd-switch-track::before {
  content: '';
  position: absolute;
  left: 3px;
  top: 3px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 2px 5px rgba(15, 23, 42, 0.2);
  transition: transform .2s ease;
}
.mrd-switch input:checked + .mrd-switch-track {
  background: #1E6AD0;
}
.mrd-switch input:checked + .mrd-switch-track::before {
  transform: translateX(20px);
}
.mrd-reward-banner {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 13px;
  background: #F1F5F9;
  color: #475569;
  font-size: 12px;
  font-weight: 800;
  line-height: 1.45;
  text-align: center;
}
.mrd-reward-banner.is-active {
  background: linear-gradient(135deg, #FFF7DB 0%, #FFEDC2 100%);
  color: #92400E;
  border: 1px solid #F6D87B;
}

/* Month 1 Card 4: AI Future Planning Handoff Card */
.mrd-ai-next {
  position: relative;
  border-radius: 22px;
  padding: 18px 16px;
  margin-bottom: 14px;
  color: #ffffff;
  background:
    radial-gradient(circle at 86% 18%, rgba(255, 224, 130, 0.24) 0%, transparent 46%),
    linear-gradient(135deg, #163E7A 0%, #1F5EB5 58%, #2E7BE0 100%);
  box-shadow: 0 12px 26px rgba(22, 62, 122, 0.24);
}
.mrd-ai-next-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}
.mrd-ai-next-ico {
  width: 50px;
  height: 50px;
  border-radius: 15px;
  background: rgba(255, 255, 255, 0.16);
  border: 1.5px solid rgba(255, 255, 255, 0.34);
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  overflow: hidden;
}
.mrd-ai-next-ico img {
  width: 44px;
  height: 44px;
  object-fit: contain;
}
.mrd-ai-next-badge {
  display: inline-block;
  font-size: 10.5px;
  font-weight: 800;
  color: #FFF3C4;
  background: rgba(255, 255, 255, 0.16);
  padding: 3px 9px;
  border-radius: 999px;
  margin-bottom: 4px;
}
.mrd-ai-next-h {
  font-size: 16.5px;
  font-weight: 900;
  margin: 0;
  line-height: 1.3;
}
.mrd-ai-next-p {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.92);
  line-height: 1.58;
  margin: 0 0 12px;
}
.mrd-ai-next-note {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px dashed rgba(255, 255, 255, 0.38);
  border-radius: 12px;
  padding: 9px 11px;
  font-size: 12px;
  font-weight: 700;
  color: #FFFBEB;
  margin-bottom: 14px;
}
.mrd-launch-btn {
  width: 100%;
  height: 48px;
  border-radius: 999px;
  border: none;
  background: linear-gradient(135deg, #FF4D42 0%, #D9322B 100%);
  color: #ffffff;
  font-size: 15px;
  font-weight: 900;
  letter-spacing: .03em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  box-shadow: 0 10px 22px rgba(217, 50, 43, 0.38);
}
.mrd-launch-btn:active { transform: scale(.98); }

/* Modular Block Connector & AI Review Date Picker */
.mrd-block-conn {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: -10px 0 4px;
  pointer-events: none;
}
.mrd-block-conn-line {
  width: 2.5px;
  height: 16px;
  background: linear-gradient(180deg, #BFD6F5 0%, #7CB0F0 100%);
  border-radius: 999px;
}
.mrd-block-conn-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #2563EB;
  border: 2px solid #EAF3FF;
  margin-top: -3px;
}
.mrd-review-box {
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 14px;
  padding: 12px;
  margin-bottom: 12px;
}
.mrd-review-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 10px;
}
.mrd-review-label {
  font-size: 13px;
  font-weight: 800;
  color: #ffffff;
}
.mrd-review-select {
  height: 36px;
  border-radius: 10px;
  border: 1.5px solid rgba(255, 255, 255, 0.6);
  background: #ffffff;
  color: #142238;
  font-size: 13.5px;
  font-weight: 900;
  padding: 0 12px;
  cursor: pointer;
  outline: none;
}
.mrd-review-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.mrd-review-chip {
  border: 1px solid rgba(255, 255, 255, 0.34);
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;
}
.mrd-review-chip.is-active {
  background: #FACC15;
  border-color: #FACC15;
  color: #142238;
  font-weight: 900;
}

/* Planner 2-Tab Bar (我的馬拉松 / 參考他人計畫) */
.mrp-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 8px 14px 10px;
  background: rgba(255, 255, 255, 0.94);
  border-bottom: 1px solid #E5EEF8;
  flex: none;
}
.mrp-tab {
  height: 38px;
  border-radius: 12px;
  border: 1px solid transparent;
  background: #F1F6FD;
  color: #4A5E78;
  font-size: 13.5px;
  font-weight: 800;
  cursor: pointer;
  transition: background .16s ease, color .16s ease, box-shadow .16s ease;
}
.mrp-tab.is-active {
  background: #1E6AD0;
  color: #ffffff;
  box-shadow: 0 5px 14px rgba(30, 106, 208, 0.24);
}
.mrp-panel[hidden] { display: none !important; }

/* My Active Marathon Plan Cards */
.mrp-my-list {
  display: flex;
  flex-direction: column;
  gap: 13px;
}
.mrp-my-card {
  width: 100%;
  text-align: left;
  background: #ffffff;
  border: 1.5px solid #D6E6FA;
  border-radius: 22px;
  padding: 16px;
  box-shadow: 0 8px 24px rgba(24, 72, 136, 0.08);
  cursor: pointer;
  transition: transform .15s ease, border-color .15s ease;
}
.mrp-my-card:active { transform: scale(.985); }
.mrp-my-card--ai {
  border-color: #B7D4FA;
  background: linear-gradient(180deg, #FFFFFF 0%, #F4F9FF 100%);
}
.mrp-my-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.mrp-my-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 800;
  color: #15803D;
  background: #DCFCE7;
  padding: 3px 9px;
  border-radius: 999px;
}
.mrp-my-status--ai {
  color: #1D5BB8;
  background: #E2EEFF;
}
.mrp-my-go {
  font-size: 12px;
  font-weight: 800;
  color: #1E6AD0;
}
.mrp-my-title {
  font-size: 17px;
  font-weight: 900;
  color: #142238;
  margin: 0 0 4px;
}
.mrp-my-sub {
  font-size: 12.5px;
  color: #55657A;
  line-height: 1.5;
  margin: 0 0 11px;
}
.mrp-my-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.mrp-my-tag {
  font-size: 11.5px;
  font-weight: 700;
  color: #1E549B;
  background: #EFF6FF;
  padding: 4px 9px;
  border-radius: 9px;
}
.mrp-my-actions {
  display: grid;
  grid-template-columns: 1fr 1.35fr;
  gap: 8px;
  margin-top: 13px;
  padding-top: 12px;
  border-top: 1px solid #EDF3FA;
}
.mrp-my-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 7px;
  margin: 0 0 11px;
}
.mrp-my-stat {
  background: #F5F9FF;
  border: 1px solid #E3EEF9;
  border-radius: 12px;
  padding: 8px 6px;
  text-align: center;
}
.mrp-my-stat-k {
  font-size: 10px;
  font-weight: 700;
  color: #64748B;
  margin-bottom: 2px;
  white-space: nowrap;
}
.mrp-my-stat-v {
  font-size: 14.5px;
  font-weight: 900;
  color: #142238;
}
.mrp-my-stat--ok .mrp-my-stat-v { color: #15803D; }
.mrp-my-stat--rem .mrp-my-stat-v { color: #1D5BB8; }
.mrp-my-btn {
  height: 40px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  transition: transform .13s ease, background .13s ease;
}
.mrp-my-btn:active { transform: scale(.97); }
.mrp-my-btn--view {
  border: 1.5px solid #C8DDF8;
  background: #F4F9FF;
  color: #1A529E;
}
.mrp-my-btn--edit {
  border: none;
  background: linear-gradient(135deg, #1E6AD0 0%, #1553A6 100%);
  color: #ffffff;
  box-shadow: 0 6px 14px rgba(21, 83, 166, 0.22);
}

/* Read-only Plan Overview Overlay (查看模式) */
.mrv-card {
  background: #ffffff;
  border: 1px solid #E3EDF9;
  border-radius: 20px;
  padding: 15px;
  margin-bottom: 13px;
  box-shadow: 0 6px 20px rgba(24, 72, 136, 0.06);
}
.mrv-h {
  font-size: 14.5px;
  font-weight: 900;
  color: #142238;
  margin: 0 0 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.mrv-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  color: #475569;
  padding: 6px 0;
  border-bottom: 1px dashed #E8F0FA;
}
.mrv-row:last-child { border-bottom: none; }
.mrv-row strong { font-weight: 800; color: #142238; }
.mrv-pill-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.mrv-pill {
  font-size: 12px;
  font-weight: 700;
  color: #1D5BB8;
  background: #EFF6FF;
  padding: 5px 10px;
  border-radius: 999px;
}
.mrv-matrix-legend {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  font-weight: 700;
  color: #64748B;
  margin-bottom: 10px;
}
.mrv-leg-box {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.mrv-leg-sq {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  display: inline-block;
}
.mrv-year-group + .mrv-year-group {
  margin-top: 10px;
}
.mrv-year-div {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 7px;
}
.mrv-year-div::after {
  content: '';
  flex: 1;
  height: 1px;
  background: repeating-linear-gradient(90deg, #CBDCF2 0 5px, transparent 5px 9px);
}
.mrv-year-tag {
  font-size: 11.5px;
  font-weight: 900;
  color: #164488;
  background: #E9F2FF;
  padding: 2px 9px;
  border-radius: 999px;
  white-space: nowrap;
}
.mrv-matrix-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 6px;
}
.mrv-mcell {
  aspect-ratio: 1;
  border-radius: 10px;
  border: none;
  font-size: 11px;
  font-weight: 800;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  cursor: pointer;
  transition: transform .12s ease, box-shadow .12s ease;
}
.mrv-mcell:active { transform: scale(.92); }
.mrv-mcell--done {
  background: #22C55E;
  color: #ffffff;
}
.mrv-mcell--curr {
  background: #DBEAFE;
  color: #1D4ED8;
  box-shadow: inset 0 0 0 1.5px #3B82F6;
}
.mrv-mcell--todo {
  background: #EDF3FA;
  color: #94A3B8;
}
.mrv-mcell.is-focus {
  box-shadow: 0 0 0 2.5px #1E6AD0;
}
.mrv-matrix-tip {
  margin-top: 10px;
  padding: 8px 10px;
  border-radius: 10px;
  background: #F4F9FF;
  color: #1A4E94;
  font-size: 12px;
  font-weight: 700;
  text-align: center;
}
.mrp-my-add-btn {
  width: 100%;
  min-height: 62px;
  border-radius: 20px;
  border: 2px dashed #9AC0EE;
  background: #F4F9FF;
  color: #1D5BB8;
  font-size: 14.5px;
  font-weight: 900;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background .15s ease, border-color .15s ease;
}
.mrp-my-add-btn:hover {
  background: #E8F2FF;
  border-color: #3B82F6;
}
.mrp-my-add-plus {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #1E6AD0;
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  line-height: 1;
}

/* Month 2~X AI Long-Term Plan Card inside Student Plan */
.mrd-mode-switch {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin-bottom: 14px;
  background: #E8F1FC;
  padding: 4px;
  border-radius: 13px;
}
.mrd-mode-btn {
  height: 34px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #465C78;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}
.mrd-mode-btn.is-active {
  background: #ffffff;
  color: #1553A6;
  box-shadow: 0 3px 8px rgba(21, 83, 166, 0.12);
}
.mrd-lt-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
}
.mrd-lt-item {
  background: #F7FAFF;
  border: 1px solid #E2ECF8;
  border-radius: 14px;
  padding: 11px 12px;
}
.mrd-lt-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}
.mrd-lt-step {
  font-size: 12px;
  font-weight: 900;
  color: #1D5BB8;
}
.mrd-lt-badge {
  font-size: 10.5px;
  font-weight: 800;
  color: #9A5B00;
  background: #FFF3CC;
  padding: 2px 8px;
  border-radius: 999px;
}
.mrd-lt-desc {
  font-size: 12.5px;
  color: #334155;
  line-height: 1.5;
  margin: 0;
}
.mrd-lt-routine {
  margin-top: 12px;
  background: linear-gradient(180deg, #EFF6FF 0%, #E4F0FF 100%);
  border: 1px solid #C8DDF8;
  border-radius: 14px;
  padding: 11px 12px;
}
.mrd-lt-routine-t {
  font-size: 12px;
  font-weight: 900;
  color: #164488;
  margin-bottom: 6px;
}
.mrd-lt-routine-ul {
  margin: 0;
  padding-left: 16px;
  font-size: 12.5px;
  color: #263B59;
  line-height: 1.65;
}

/* Custom Modular Tool Tray & 3 Interactive Blocks */
.mrd-tray {
  background: #F4F9FF;
  border: 1.5px dashed #A9C9F2;
  border-radius: 18px;
  padding: 12px 13px;
  margin: 4px 0 14px;
}
.mrd-tray-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.mrd-tray-title {
  font-size: 12.5px;
  font-weight: 900;
  color: #164488;
}
.mrd-tray-sub {
  font-size: 11px;
  font-weight: 700;
  color: #64748B;
}
.mrd-tray-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.mrd-tray-chip {
  border: 1px solid #C8DDF8;
  background: #ffffff;
  color: #1D5BB8;
  font-size: 11.5px;
  font-weight: 800;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
  transition: background .14s ease, color .14s ease, border-color .14s ease;
}
.mrd-tray-chip.is-on {
  background: #1E6AD0;
  border-color: #1E6AD0;
  color: #ffffff;
}
.mrd-mod-slot[hidden] { display: none !important; }

/* Segmented pills inside Emergency Fund & DCA */
.mrd-seg-row {
  display: flex;
  gap: 6px;
  margin: 10px 0 12px;
}
.mrd-seg-btn {
  flex: 1;
  height: 34px;
  border-radius: 10px;
  border: 1px solid #D5E4F6;
  background: #F7FAFF;
  color: #465B75;
  font-size: 12px;
  font-weight: 800;
  cursor: pointer;
}
.mrd-seg-btn.is-active {
  background: #1E6AD0;
  border-color: #1E6AD0;
  color: #ffffff;
}

/* Spending Ratio Donut Chart */
.mrd-donut-wrap {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 12px;
}
.mrd-donut {
  position: relative;
  width: 112px;
  height: 112px;
  border-radius: 50%;
  flex: none;
  background: conic-gradient(#2563EB 0% 36%, #F59E0B 36% 88%, #16A34A 88% 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 16px rgba(24, 72, 136, 0.12);
}
.mrd-donut-hole {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}
.mrd-donut-pct {
  font-size: 16px;
  font-weight: 900;
  color: #142238;
  line-height: 1.1;
}
.mrd-donut-lbl {
  font-size: 10px;
  font-weight: 700;
  color: #64748B;
}
.mrd-legend {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.mrd-leg-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  color: #334155;
}
.mrd-leg-l {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.mrd-leg-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex: none;
}

/* DCA Simulator Bars */
.mrd-dca-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 12px;
}
.mrd-dca-field {
  background: #F7FAFF;
  border: 1px solid #E2ECF8;
  border-radius: 12px;
  padding: 8px 10px;
}
.mrd-dca-field label {
  display: block;
  font-size: 11px;
  font-weight: 800;
  color: #64748B;
  margin-bottom: 4px;
}
.mrd-dca-field input {
  width: 100%;
  border: none;
  background: transparent;
  font-size: 15px;
  font-weight: 900;
  color: #142238;
  outline: none;
}
.mrd-dca-bars {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mrd-dca-bar-h {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 800;
  color: #334155;
  margin-bottom: 4px;
}
.mrd-dca-track {
  height: 10px;
  border-radius: 999px;
  background: #E5EEF8;
  overflow: hidden;
}
.mrd-dca-fill {
  height: 100%;
  border-radius: 999px;
  transition: width .3s ease;
}
.mrd-dca-note {
  margin-top: 8px;
  font-size: 11px;
  color: #64748B;
  line-height: 1.45;
}
`;

  const STORIES = [
    {
      id: 'xiaoming',
      featured: true,
      theme: 'student',
      ep: 'EP.01｜學生篇',
      name: '大三生・小明',
      title: '畢業前的第一桶金：小明的 2 年理財馬拉松',
      role: '目標：畢業前存到 $300,000（2 年路線）',
      reward: '🎓 2 年路線',
      thumbImg: 'assets/img/marathon/xiaoming/ch6-finish-line.jpg?v=2',
      thumbAlt: '大三生小明穿畢業袍衝過理財馬拉松終點線',
      ctaText: '🎧 聽聽小明的理財故事',
      goal: '從「月收兩萬五卻月光」出發，和 AI 柴寶一起靠 30 天記帳抓出隱形開銷，保留享樂預算也能穩穩達標。',
      steps: ['① 30 天記帳抓漏', '② 月儲蓄 $3,000 → $6,000', '③ 定期定額小額起跑']
    },
    {
      id: 'xiaomei',
      featured: true,
      theme: 'travel',
      ep: 'EP.02｜出國篇',
      name: '社會新鮮人・小美',
      title: '把收藏清單變成登機證：小美的半年日本旅行計畫',
      role: '目標：日本自由行旅費 $60,000（半年路線）',
      reward: '✈️ 半年目標',
      thumbImg: 'assets/img/marathon/xiaomei/japan-dream.png',
      thumbAlt: '小美帶著行李與護照，開心走進晨光中的京都街道',
      ctaText: '看看小美的出國故事',
      goal: '不再只把景點加入收藏。從已有的 $12,000 起步，每月存下 $8,000，連同換匯、支付與行前準備，一起把半年後的旅行排進生活。',
      steps: ['① 拆解 $60,000 旅費', '② 半年旅行專戶', '③ 換匯與行前檢查']
    },
    {
      id: 'xiaoya',
      featured: true,
      theme: 'office',
      ep: 'EP.03｜上班族篇',
      name: '上班族・小雅',
      title: '告別雨天擠公車：小雅的 2 年買車頭期款計畫',
      role: '目標：存到購車頭期款 $250,000（2 年路線）',
      reward: '🚗 2 年路線',
      thumbImg: 'assets/img/marathon/xiaoya/ch1-rainy-commute.jpg',
      thumbAlt: '雨天在公車站等車的白領上班族小雅望著車流萌生買車夢',
      ctaText: '🎧 聽聽小雅的買車故事',
      goal: '把月薪與年終獎金透過「薪轉自動分帳」切出購車專戶，同時預留保險與保養預算，2 年穩穩牽到人生第一台車。',
      steps: ['① 薪轉自動分帳', '② 每年獎金提撥 $25,000', '③ 養車與保險預先試算']
    },
    {
      id: 'ahao',
      featured: true,
      theme: 'engineer',
      ep: 'EP.04｜工程師篇',
      name: '工程師・阿豪',
      title: '從租屋到擁有自己的家：阿豪的 5 年買房長跑',
      role: '目標：存到買房頭期款 $1,500,000（5 年長跑）',
      reward: '🏠 5 年長跑',
      thumbImg: 'assets/img/marathon/ahao/ch1-city-lights.webp',
      thumbAlt: '工程師阿豪在租屋處的陽台捧著熱茶，望向夜裡的城市燈火',
      ctaText: '🎧 聽聽阿豪的買房故事',
      goal: '把每月結餘與工程獎金分層存入購屋專戶，先留 6 個月緊急預備金再算清裝潢與代書成本，踏實迎來新家鑰匙。',
      steps: ['① 購屋頭期專戶', '② 獎金分層累積', '③ 隱藏成本與房貸試算']
    }
  ];

  const PLAN_TEMPLATES = [
    {
      id: 'student-first-pot',
      theme: 'student',
      badge: '01｜學生族',
      term: '2 年路線',
      title: '畢業前存到第一桶金',
      targetLabel: '參考目標',
      targetValue: 'NT$300,000',
      paceLabel: '起步節奏',
      paceValue: '月存 $3,000 起',
      chips: ['① 30 天記帳抓漏', '② 先存再花分帳', '③ 小額定期定額認識'],
      avatarSvg: `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="32" cy="36" r="14" fill="#FDE1C8"/>
          <path d="M18 58c1.5-8.5 7.2-13 14-13s12.5 4.5 14 13" fill="#1E6AD0"/>
          <path d="M27 45l5 5 5-5" fill="#FFFFFF"/>
          <circle cx="27" cy="35" r="1.7" fill="#1E293B"/>
          <circle cx="37" cy="35" r="1.7" fill="#1E293B"/>
          <path d="M28.5 40.5c2 1.8 5 1.8 7 0" stroke="#9A5B3A" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M12 22l20-9 20 9-20 9-20-9z" fill="#1E3A8A"/>
          <path d="M21 26v6.5c0 2.6 4.9 4.5 11 4.5s11-1.9 11-4.5V26" fill="#1D4ED8"/>
          <path d="M48 24v10" stroke="#FACC15" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="48" cy="35" r="2.4" fill="#FACC15"/>
        </svg>`
    },
    {
      id: 'travel-japan',
      theme: 'travel',
      badge: '02｜出國旅行',
      term: '半年路線',
      title: '把想去日本，變成真的出發',
      targetLabel: '參考目標',
      targetValue: 'NT$60,000',
      paceLabel: '起步節奏',
      paceValue: '月存 $8,000 × 6 個月',
      chips: ['① 旅費明細拆解', '② 分批換匯提醒', '③ 行前檢核清單'],
      avatarSvg: `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="30" cy="30" r="12.5" fill="#FDE1C8"/>
          <path d="M17.5 28c1.2-8.2 6.2-12.5 12.5-12.5S41.3 19.8 42.5 28c-2.6-2.8-6.6-4.2-12.5-4.2S20.1 25.2 17.5 28z" fill="#7C2D12"/>
          <circle cx="25.8" cy="30.5" r="1.6" fill="#1E293B"/>
          <circle cx="34.2" cy="30.5" r="1.6" fill="#1E293B"/>
          <path d="M27 35.5c1.8 1.6 4.2 1.6 6 0" stroke="#9A5B3A" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M16 58c1.5-9 6.8-13.5 14-13.5S42.5 49 44 58" fill="#E11D48"/>
          <path d="M25 44.5l5 5.5 5-5.5" fill="#FFE4E6"/>
          <!-- Travel Hat -->
          <ellipse cx="30" cy="18.5" rx="16" ry="3.6" fill="#FDE68A"/>
          <path d="M21 18.5c0-4.8 4-8 9-8s9 3.2 9 8H21z" fill="#F59E0B"/>
          <!-- Luggage & Plane badge -->
          <g transform="translate(40 39)">
            <rect x="2" y="5" width="16" height="17" rx="3.5" fill="#0284C7"/>
            <rect x="6.5" y="1" width="7" height="4.5" rx="1.5" stroke="#0369A1" stroke-width="2"/>
            <path d="M6 12h8M6 16h8" stroke="#BAE6FD" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        </svg>`
    },
    {
      id: 'office-car-downpayment',
      theme: 'office',
      badge: '03｜上班族',
      term: '2 年路線',
      title: '存到買車的第一筆頭期款',
      targetLabel: '參考目標',
      targetValue: 'NT$250,000',
      paceLabel: '起步節奏',
      paceValue: '月存 $8,500＋年終提撥',
      chips: ['① 購車頭期專戶', '② 年終獎金加速存', '③ 養車與車貸試算'],
      avatarSvg: `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="30" cy="27" r="12.5" fill="#FDE1C8"/>
          <path d="M18 24c1-7 6-11 12-11s11 4 12 11c-3-2.2-7-3-12-3s-9 .8-12 3z" fill="#1E293B"/>
          <circle cx="25.8" cy="27" r="1.6" fill="#1E293B"/>
          <circle cx="34.2" cy="27" r="1.6" fill="#1E293B"/>
          <path d="M27 32c1.8 1.6 4.2 1.6 6 0" stroke="#9A5B3A" stroke-width="1.7" stroke-linecap="round"/>
          <path d="M16 56c1.5-9.5 6.8-14 14-14s12.5 4.5 14 14" fill="#0F766E"/>
          <path d="M25 42l5 8 5-8" fill="#FFFFFF"/>
          <path d="M30 44l-2 9h4l-2-9z" fill="#0EA5E9"/>
          <g transform="translate(36 39)">
            <rect x="2" y="9" width="22" height="9" rx="3.5" fill="#0EA5E9"/>
            <path d="M6 9l3-5h8l3 5" fill="#38BDF8"/>
            <circle cx="7.5" cy="18" r="2.6" fill="#1E293B"/>
            <circle cx="18.5" cy="18" r="2.6" fill="#1E293B"/>
          </g>
        </svg>`
    },
    {
      id: 'engineer-home-downpayment',
      theme: 'engineer',
      badge: '04｜現場工程師',
      term: '5 年長跑',
      title: '規劃買房頭期款・建立持續理財',
      targetLabel: '參考目標',
      targetValue: 'NT$1,500,000',
      paceLabel: '起步節奏',
      paceValue: '月存 $20,000＋年度獎金',
      chips: ['① 購屋頭期專戶', '② 工程獎金分層存', '③ 隱藏成本與房貸試算'],
      avatarSvg: `
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <circle cx="30" cy="33" r="12.5" fill="#FDE1C8"/>
          <circle cx="25.8" cy="33.5" r="1.6" fill="#1E293B"/>
          <circle cx="34.2" cy="33.5" r="1.6" fill="#1E293B"/>
          <path d="M27 38.5c1.8 1.6 4.2 1.6 6 0" stroke="#9A5B3A" stroke-width="1.7" stroke-linecap="round"/>
          <!-- Yellow Construction Hard Hat -->
          <path d="M16 27c0-8.5 6.3-14.5 14-14.5S44 18.5 44 27H16z" fill="#FACC15"/>
          <rect x="27.2" y="11.5" width="5.6" height="11" rx="2.5" fill="#EAB308"/>
          <rect x="13" y="25.5" width="34" height="4.2" rx="2.1" fill="#F59E0B"/>
          <!-- Safety Workwear -->
          <path d="M16 58c1.5-8.5 6.8-13 14-13s12.5 4.5 14 13" fill="#1E3A8A"/>
          <path d="M22 47l3 11M38 47l-3 11" stroke="#FACC15" stroke-width="2.6" stroke-linecap="round"/>
          <!-- House badge -->
          <g transform="translate(39 39)">
            <path d="M10 2L1 10h3v9h12v-9h3L10 2z" fill="#EA580C"/>
            <rect x="8" y="13" width="4" height="6" rx="1" fill="#FFF7ED"/>
          </g>
        </svg>`
    }
  ];

  function buildXiaomingStoryHTML() {
    const streak = SB.ledger ? SB.ledger.streak() : 0;
    const logDays = SB.ledger ? SB.ledger.month().logDays : 0;
    const doneDays = Math.min(30, streak);
    const pct = Math.round((doneDays / 30) * 100);
    const calCells = Array.from({ length: 30 }, (_, i) => {
      const day = i + 1;
      const done = day <= doneDays ? ' is-done' : '';
      return `<div class="mrs-cal-day${done}" data-day="${day}">${day}</div>`;
    }).join('');

    return `
      <div class="mrs-topbar">
        <button class="mrs-back" id="mrs-close-btn" type="button">
          <span>‹</span><span>返回活動</span>
        </button>
        <div class="mrs-top-title">EP.01 小明的理財故事</div>
        <span class="mrs-top-step" id="mrs-step-label">1 / 6</span>
        <div class="mrs-progress-track">
          <div class="mrs-progress-fill" id="mrs-progress-fill"></div>
        </div>
      </div>

      <div class="mrs-scroll" id="mrs-scroll">
        <!-- Chapter 1 -->
        <section class="mrs-ch is-visible" data-ch="1">
          <span class="mrs-ch-kicker">CHAPTER 01｜起點</span>
          <h2 class="mrs-ch-h">明明有收入，為什麼月底還是見底？</h2>
          <div class="mrs-panel mrs-panel--16x9">
            <img src="assets/img/marathon/xiaoming/ch1-dorm-night.jpg?v=2" alt="深夜宿舍裡，小明看著空空的錢包與手機苦惱">
          </div>
          <p class="mrs-narration">小明是一名普通大三生，夢想在畢業前存到人生第一桶金 30 萬元（目前已有過去打工存下的 10 萬元起點）。但最近每到月底，帳戶總是不知不覺見底。</p>
          <div class="mrs-chat">
            <div class="mrs-bubble-row mrs-bubble-row--me">
              <div class="mrs-avatar mrs-avatar--xm"><img src="assets/img/marathon/xiaoming/ch3-daily-tracking.jpg?v=2" alt="小明"></div>
              <div class="mrs-bubble mrs-bubble--me">「明明每個月都有兩萬五，錢到底跑去哪了？」</div>
            </div>
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title"><span>小明每月現金流現況</span><span>每月收支</span></div>
            <div class="mrs-kv"><span>父母生活費</span><strong>$10,000</strong></div>
            <div class="mrs-kv"><span>咖啡廳打工收入</span><strong>$15,000</strong></div>
            <div class="mrs-kv mrs-kv--divider"><span>每月總收入</span><strong>$25,000</strong></div>
            <div class="mrs-kv mrs-kv--alert"><span>月底實際儲蓄</span><strong>接近 $0</strong></div>
          </div>
        </section>

        <!-- Chapter 2 -->
        <section class="mrs-ch" data-ch="2">
          <span class="mrs-ch-kicker">CHAPTER 02｜遇見 AI 柴寶</span>
          <h2 class="mrs-ch-h">別急著衝 30 萬，先算出每天能花多少</h2>
          <p class="mrs-narration">某天小明在彰銀 App 發現「理財馬拉松」，決定和 AI 柴寶聊聊自己的收支與夢想，踏出理財的第一步。</p>
          <div class="mrs-chat">
            <div class="mrs-bubble-row mrs-bubble-row--me">
              <div class="mrs-avatar mrs-avatar--xm"><img src="assets/img/marathon/xiaoming/ch3-daily-tracking.jpg?v=2" alt="小明"></div>
              <div class="mrs-bubble mrs-bubble--me">「我想在畢業前存到 30 萬，你可以幫我嗎？」</div>
            </div>
            <div class="mrs-bubble-row">
              <div class="mrs-avatar"><img src="assets/img/shiba-head.png" alt="AI 柴寶"></div>
              <div class="mrs-bubble mrs-bubble--ai">「當然可以！先別給自己太大壓力，我們先把固定開銷扣掉，從每月先存 $3,000 開始。」</div>
            </div>
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title"><span>AI 柴寶的第一份預算草稿</span><span>每日上限 $400</span></div>
            <div class="mrs-kv"><span>每月總收入</span><strong>$25,000</strong></div>
            <div class="mrs-kv"><span>房租＋固定開銷</span><strong>−$10,000</strong></div>
            <div class="mrs-kv"><span>預先儲蓄（先存再花）</span><strong>−$3,000</strong></div>
            <div class="mrs-kv mrs-kv--divider mrs-kv--good"><span>每月可支配生活費</span><strong>$12,000</strong></div>
          </div>
        </section>

        <!-- Chapter 3 -->
        <section class="mrs-ch" data-ch="3">
          <span class="mrs-ch-kicker">CHAPTER 03｜建立習慣</span>
          <h2 class="mrs-ch-h">挑戰連續 30 天記帳</h2>
          <div class="mrs-panel mrs-panel--4x3">
            <img src="assets/img/marathon/xiaoming/ch3-daily-tracking.jpg?v=2" loading="lazy" alt="小明在陽光灑落的校園餐桌旁開心地用手機記帳">
          </div>
          <div class="mrs-chat">
            <div class="mrs-bubble-row">
              <div class="mrs-avatar"><img src="assets/img/shiba-head.png" alt="AI 柴寶"></div>
              <div class="mrs-bubble mrs-bubble--ai">「連續記帳 30 天就能解鎖第一段里程碑！」</div>
            </div>
            <div class="mrs-bubble-row mrs-bubble-row--me">
              <div class="mrs-avatar mrs-avatar--xm"><img src="assets/img/marathon/xiaoming/ch3-daily-tracking.jpg?v=2" alt="小明"></div>
              <div class="mrs-bubble mrs-bubble--me">「每天記一下而已，這個我可以！」</div>
            </div>
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title">
              <span>30 天記帳挑戰（即時紀錄）</span>
              <span id="mrs-cal-count">${doneDays} / 30 天</span>
            </div>
            <div class="mrs-cal-grid" id="mrs-cal-grid">${calCells}</div>
            <div class="mrs-bar-track" style="margin:10px 0 8px;"><div class="mrs-bar-fill" id="mrs-cal-bar" style="width:${pct}%;background:#0D9488;"></div></div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:12px;color:#475569;font-weight:700;">
              <span id="mrs-cal-month">本月已記帳 ${logDays} 天</span>
              <button class="mrp-my-btn mrp-my-btn--view" id="mrs-go-ledger" type="button" style="padding:6px 12px;font-size:12px;">去記帳</button>
            </div>
            <div class="mrs-cal-status${doneDays >= 30 ? ' is-win' : ''}" id="mrs-cal-status">${doneDays >= 30 ? '🎉 完成 30 天記帳挑戰！' : `已連續 ${streak} 天，再堅持 ${30 - doneDays} 天就能完成挑戰！`}</div>
          </div>
        </section>

        <!-- Chapter 4 -->
        <section class="mrs-ch" data-ch="4">
          <span class="mrs-ch-kicker">CHAPTER 04｜覺醒時刻</span>
          <h2 class="mrs-ch-h">原來「只是小錢」，一個月會堆成山</h2>
          <div class="mrs-panel mrs-panel--16x9">
            <img src="assets/img/marathon/xiaoming/ch4-spending-mountain.jpg?v=2" loading="lazy" alt="小明驚訝地看著身後飲料、甜點與購物袋堆成的小山">
          </div>
          <div class="mrs-chat">
            <div class="mrs-bubble-row mrs-bubble-row--me">
              <div class="mrs-avatar mrs-avatar--xm"><img src="assets/img/marathon/xiaoming/ch3-daily-tracking.jpg?v=2" alt="小明"></div>
              <div class="mrs-bubble mrs-bubble--me">「蛤？手搖飲加甜點竟然就花掉 $3,700！可是我不想過苦行僧生活耶…」</div>
            </div>
            <div class="mrs-bubble-row">
              <div class="mrs-avatar"><img src="assets/img/shiba-head.png" alt="AI 柴寶"></div>
              <div class="mrs-bubble mrs-bubble--ai">「不用完全戒掉！我們保留 $1,500 彈性享樂預算，剩下的轉成儲蓄，計畫才跑得久。」</div>
            </div>
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title"><span>30 天隱形開銷抓漏</span><strong style="color:#D9322B;">合計 $3,700</strong></div>
            <div class="mrs-bar-item">
              <div class="mrs-bar-head"><span>🧋 手搖飲料</span><span>$1,500</span></div>
              <div class="mrs-bar-track"><div class="mrs-bar-fill" style="width:78%;background:#F59E0B;"></div></div>
            </div>
            <div class="mrs-bar-item">
              <div class="mrs-bar-head"><span>🍰 甜點零食</span><span>$1,200</span></div>
              <div class="mrs-bar-track"><div class="mrs-bar-fill" style="width:62%;background:#FB7185;"></div></div>
            </div>
            <div class="mrs-bar-item">
              <div class="mrs-bar-head"><span>🛍️ 衝動小物</span><span>$1,000</span></div>
              <div class="mrs-bar-track"><div class="mrs-bar-fill" style="width:52%;background:#60A5FA;"></div></div>
            </div>

            <div class="mrs-toggle-row">
              <button class="mrs-toggle-btn" type="button" data-plan="before">調整前計畫</button>
              <button class="mrs-toggle-btn is-active" type="button" data-plan="after">調整後計畫 ✨</button>
            </div>
            <div class="mrs-kv mrs-kv--good" id="mrs-plan-summary">
              <span>每月儲蓄（另留 $1,500 享樂金）</span>
              <strong>$6,000 / 月</strong>
            </div>
          </div>
        </section>

        <!-- Chapter 5 -->
        <section class="mrs-ch" data-ch="5">
          <span class="mrs-ch-kicker">CHAPTER 05｜認識工具</span>
          <h2 class="mrs-ch-h">留好備用金，再認識三種理財工具</h2>
          <p class="mrs-narration">儲蓄步上軌道後，AI 柴寶先幫小明確認留有緊急預備金，再用三張卡片帶他認識不同工具的特色與風險（左右滑動卡片）：</p>
          <div class="mrs-hscroll">
            <article class="mrs-kcard">
              <div class="mrs-kcard-ico">🏦</div>
              <div class="mrs-kcard-t">01｜定期存款</div>
              <p class="mrs-kcard-p">約定期間存放並依約定利率領息，波動低，適合打底與緊急預備金。</p>
              <span class="mrs-kcard-tag">認識利息與流動性</span>
            </article>
            <article class="mrs-kcard">
              <div class="mrs-kcard-ico">📈</div>
              <div class="mrs-kcard-t">02｜股票</div>
              <p class="mrs-kcard-p">持有企業部分所有權，有機會獲得成長收益，但也須承擔價格波動與虧損風險。</p>
              <span class="mrs-kcard-tag">認識報酬與波動</span>
            </article>
            <article class="mrs-kcard">
              <div class="mrs-kcard-ico">🌱</div>
              <div class="mrs-kcard-t">03｜基金與 ETF</div>
              <p class="mrs-kcard-p">透過集合投資分散持有多種資產，適合新手以小額定期定額長期紀律累積。</p>
              <span class="mrs-kcard-tag">分散投資・定期定額</span>
            </article>
          </div>
          <p class="mr-disclaimer" style="text-align:left;margin-top:8px;">※ 小明透過「既有存款 $100,000 ＋ 兩年每月儲蓄 $6,000～$8,000 ＋ 寒暑假打工」穩步累積，並於了解風險後才以部分閒置資金嘗試小額定期定額；投資具波動風險，不保證獲利。</p>
        </section>

        <!-- Chapter 6 -->
        <section class="mrs-ch" data-ch="6">
          <span class="mrs-ch-kicker">CHAPTER 06｜衝過終點</span>
          <h2 class="mrs-ch-h">畢業前，迎來人生第一桶金！</h2>
          <div class="mrs-panel mrs-panel--16x9">
            <img src="assets/img/marathon/xiaoming/ch6-finish-line.jpg?v=2" loading="lazy" alt="小明穿著畢業袍高舉雙手衝過理財馬拉松終點線">
          </div>
          <p class="mrs-narration">兩年過去，每一次記帳、每一次取捨、每一筆自動儲蓄，都讓小明比昨天更接近夢想。下一個站上起跑線的故事，輪到你了。</p>
          <div class="mrs-finish-card">
            <img class="mrs-finish-shiba" src="assets/img/shiba-cheer.png" alt="柴寶祝賀">
            <div class="mrs-finish-amt">NT$300,000</div>
            <div class="mrs-finish-sub">人生第一桶金達標</div>
          </div>
          <button class="mrs-final-cta" id="mrs-use-plan-btn" type="button">
            <span>參考他的計畫</span>
            <span aria-hidden="true">→</span>
          </button>
          <p class="mr-disclaimer">點擊將以小明的「學生 2 年儲蓄＋小額定期定額」路線作為起點，並由 AI 柴寶依你的收支重新客製。</p>
        </section>
      </div>
    `;
  }

  function buildXiaomeiStoryHTML() {
    return `
      <div class="mrs-topbar">
        <button class="mrs-back" id="mrs-close-btn" type="button"><span>‹</span><span>返回活動</span></button>
        <div class="mrs-top-title">EP.02 小美的出國故事</div>
        <span class="mrs-top-step" id="mrs-step-label">1 / 6</span>
        <div class="mrs-progress-track"><div class="mrs-progress-fill" id="mrs-progress-fill"></div></div>
      </div>
      <div class="mrs-scroll" id="mrs-scroll">
        <section class="mrs-ch is-visible" data-ch="1">
          <span class="mrs-ch-kicker">CHAPTER 01｜想去的地方</span>
          <h2 class="mrs-ch-h">收藏了 99 個景點，還沒收藏一張登機證</h2>
          <div class="mrs-panel mrs-panel--16x9"><img src="assets/img/marathon/xiaomei/japan-dream.png" alt="小美想像自己帶著行李走進京都的夢想畫面"></div>
          <p class="mrs-narration">24 歲的小美剛工作一年。午休時，朋友傳來京都的旅行照片，她又默默按下收藏。「下次一定去」說了好多次，卻一直不知道要存多少、從哪裡開始。</p>
          <div class="mrs-chat"><div class="mrs-bubble-row mrs-bubble-row--me"><div class="mrs-avatar">✈️</div><div class="mrs-bubble mrs-bubble--me">「我不想靠刷卡分期才出得去，也不想旅行回來就吃土。」</div></div></div>
          <p class="mr-disclaimer">人物、收支與費用均為虛構情境示範，並非即時旅遊報價。</p>
        </section>
        <section class="mrs-ch" data-ch="2">
          <span class="mrs-ch-kicker">CHAPTER 02｜把夢想寫成數字</span>
          <h2 class="mrs-ch-h">機票之外，還有哪些錢要準備？</h2>
          <p class="mrs-narration">AI 柴寶陪她把「想去日本」縮成「半年後，7 天自由行」。先訂總預算，再決定住哪裡、玩多久。</p>
          <div class="mrs-data-card">
            <div class="mrs-data-title"><span>7 天旅行預算草稿</span><span>新臺幣・示範估算</span></div>
            <div class="mrs-kv"><span>來回機票</span><strong>$12,000</strong></div>
            <div class="mrs-kv"><span>住宿</span><strong>$15,000</strong></div>
            <div class="mrs-kv"><span>餐飲與當地交通</span><strong>$18,000</strong></div>
            <div class="mrs-kv"><span>景點門票</span><strong>$3,000</strong></div>
            <div class="mrs-kv"><span>保險與上網</span><strong>$2,000</strong></div>
            <div class="mrs-kv"><span>購物上限</span><strong>$4,000</strong></div>
            <div class="mrs-kv"><span>旅程緩衝金</span><strong>$6,000</strong></div>
            <div class="mrs-kv mrs-kv--divider mrs-kv--good"><span>合計</span><strong>$60,000</strong></div>
          </div>
        </section>
        <section class="mrs-ch" data-ch="3">
          <span class="mrs-ch-kicker">CHAPTER 03｜留住生活，也留住旅行</span>
          <h2 class="mrs-ch-h">每次發薪，都離出發更近一點</h2>
          <p class="mrs-narration">小美已有可用旅行存款 $12,000，另留生活緊急預備金。實領月薪 $40,000，固定支出 $20,000、日常與娛樂 $12,000，剩下 $8,000 放進旅行專戶。這份計畫先用儲蓄累積，不把投資報酬算成旅費。</p>
          <div class="mrs-data-card">
            <div class="mrs-data-title"><label for="mrs-xm-slider">試試每月能存多少</label><span id="mrs-xm-monthly">$8,000 / 月</span></div>
            <input class="mrs-slider" id="mrs-xm-slider" type="range" min="3000" max="10000" step="500" value="8000" aria-label="每月旅行儲蓄金額">
            <div class="mrs-kv"><span>已有 $12,000 ＋ 6 個月儲蓄</span><strong id="mrs-xm-total">$60,000</strong></div>
            <div class="mrs-cal-status is-win" id="mrs-xm-status" role="status">半年後剛好達標 $60,000！</div>
          </div>
          <p class="mrs-narration">如果一個月只能存 $5,000，也能改成晚一點出發、縮短天數或調整住宿。計畫要配合生活。</p>
        </section>
        <section class="mrs-ch" data-ch="4">
          <span class="mrs-ch-kicker">CHAPTER 04｜先付的錢也要排時間</span>
          <h2 class="mrs-ch-h">不是出發前一天存夠，就什麼都來得及</h2>
          <p class="mrs-narration">第 3 個月，小美累積到 $36,000。她用其中 $27,000 預訂機票與住宿，專戶還剩 $9,000；再存 3 個月 $24,000，出發時就有 $33,000 支應當地花費。已支付與待支付分開記，才不會重複計算。</p>
          <div class="mrs-data-card"><div class="mrs-data-title"><span>旅行付款時間線</span><span>示範排程</span></div>
            <div class="mrs-kv"><span>第 3 個月：累積</span><strong>$36,000</strong></div>
            <div class="mrs-kv"><span>預付機票與住宿</span><strong>−$27,000</strong></div>
            <div class="mrs-kv"><span>剩餘 3 個月繼續存</span><strong>＋$24,000</strong></div>
            <div class="mrs-kv mrs-kv--good"><span>出發時可用旅費</span><strong>$33,000</strong></div>
          </div>
        </section>
        <section class="mrs-ch" data-ch="5">
          <span class="mrs-ch-kicker">CHAPTER 05｜把不確定也放進行李</span>
          <h2 class="mrs-ch-h">換匯、支付、保障，一次想清楚</h2>
          <div class="mrs-data-card">
            <div class="mrs-kv"><span>💱 換匯</span><strong>按付款需求安排</strong></div><p class="mrs-narration">記錄要支付的幣別、金額與日期；換匯前確認實際匯率和費用，不把猜中最低點當作出發條件。</p>
            <div class="mrs-kv"><span>💳 海外支付</span><strong>現金與卡片各有準備</strong></div><p class="mrs-narration">確認海外支付設定、手續費、帳單結算方式與可用額度。把刷卡支出同步扣回旅費額度。</p>
            <div class="mrs-kv"><span>🧳 行前保障</span><strong>看懂承保與除外項目</strong></div><p class="mrs-narration">核對保險期間、保障內容、緊急聯絡方式與證件效期，並保留旅程緩衝金。</p>
          </div>
        </section>
        <section class="mrs-ch" data-ch="6">
          <span class="mrs-ch-kicker">CHAPTER 06｜這次，真的出發了</span>
          <h2 class="mrs-ch-h">走進照片裡的風景，也帶著安心回家</h2>
          <div class="mrs-panel mrs-panel--16x9"><img src="assets/img/marathon/xiaomei/ch6-airport.webp" loading="lazy" alt="半年後，小美在機場拉著行李，準備搭機前往日本"></div>
          <p class="mrs-narration">拉著行李走過京都街道，小美終於拍下自己的旅行照片。回國後，她把未使用的緩衝金留給下一次旅行，也保留了每月分帳的習慣。原來，夢想可以從下一次發薪開始。</p>
          <button class="mrs-final-cta" id="mrs-use-plan-btn" type="button">參考小美的半年旅行計畫 →</button>
          <p class="mr-disclaimer">可以依你的收支調整金額與日期。此為規劃示範，不會實際扣款、換匯或申辦金融服務。</p>
        </section>
      </div>`;
  }

  function buildXiaoyaStoryHTML() {
    return `
      <div class="mrs-topbar">
        <button class="mrs-back" id="mrs-close-btn" type="button">
          <span>‹</span><span>返回活動</span>
        </button>
        <div class="mrs-top-title">EP.03 小雅的買車故事</div>
        <span class="mrs-top-step" id="mrs-step-label">1 / 6</span>
        <div class="mrs-progress-track">
          <div class="mrs-progress-fill" id="mrs-progress-fill"></div>
        </div>
      </div>

      <div class="mrs-scroll" id="mrs-scroll">
        <!-- Chapter 1 -->
        <section class="mrs-ch is-visible" data-ch="1">
          <span class="mrs-ch-kicker">CHAPTER 01｜起點</span>
          <h2 class="mrs-ch-h">又是一個下雨的加班夜，好想有台自己的車</h2>
          <div class="mrs-panel mrs-panel--16x9">
            <img src="assets/img/marathon/xiaoya/ch1-rainy-commute.jpg" alt="雨天站在公車站等車的白領上班族小雅望著車流">
          </div>
          <p class="mrs-narration">27 歲的小雅在市區當上班族，月薪 $48,000 加上年終約 2 個月。每逢大雨通勤、提著大包小包轉車，她總想著：「好想靠自己存到買車頭期款！」但薪水全混在同一個帳戶裡，年底總是留不下多少。</p>
          <div class="mrs-chat">
            <div class="mrs-bubble-row mrs-bubble-row--me">
              <div class="mrs-avatar mrs-avatar--xy"><img src="assets/img/marathon/xiaoya/ch1-rainy-commute.jpg" alt="小雅"></div>
              <div class="mrs-bubble mrs-bubble--me">「薪水不算太低，為什麼存了兩年還是離買車好遠？」</div>
            </div>
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title"><span>小雅原本的現金流現況</span><span>單一帳戶混花</span></div>
            <div class="mrs-kv"><span>每月薪資（實領）</span><strong>$48,000</strong></div>
            <div class="mrs-kv"><span>房租、交通與孝親</span><strong>−$22,000</strong></div>
            <div class="mrs-kv"><span>餐費、聚餐與網購</span><strong>−$23,000</strong></div>
            <div class="mrs-kv mrs-kv--divider mrs-kv--alert"><span>月底剩餘存款</span><strong>不穩定（約 $3,000）</strong></div>
          </div>
        </section>

        <!-- Chapter 2 -->
        <section class="mrs-ch" data-ch="2">
          <span class="mrs-ch-kicker">CHAPTER 02｜遇見 AI 柴寶</span>
          <h2 class="mrs-ch-h">別靠意志力存錢，讓「薪轉自動分帳」幫你跑</h2>
          <p class="mrs-narration">小雅打開彰銀理財馬拉松，和 AI 柴寶設定「2 年存下 $250,000 購車頭期款」的目標。AI 柴寶沒有叫她縮衣節食，而是先幫她切出「三桶金」。</p>
          <div class="mrs-chat">
            <div class="mrs-bubble-row mrs-bubble-row--me">
              <div class="mrs-avatar mrs-avatar--xy"><img src="assets/img/marathon/xiaoya/ch1-rainy-commute.jpg" alt="小雅"></div>
              <div class="mrs-bubble mrs-bubble--me">「我平常工作很忙，常常忘記記帳，這樣也能跑完馬拉松嗎？」</div>
            </div>
            <div class="mrs-bubble-row">
              <div class="mrs-avatar"><img src="assets/img/shiba-head.png" alt="AI 柴寶"></div>
              <div class="mrs-bubble mrs-bubble--ai">「當然可以！發薪日當天就自動把 $8,500 轉進『購車頭期專戶』，剩下的再安心花，完全不用每天緊盯！」</div>
            </div>
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title"><span>AI 柴寶的薪轉三桶金配置</span><span>發薪日自動執行</span></div>
            <div class="mrs-kv"><span>🏠 生活與固定開銷</span><strong>$34,500</strong></div>
            <div class="mrs-kv"><span>🛡️ 緊急預備金帳戶</span><strong>$5,000</strong></div>
            <div class="mrs-kv mrs-kv--divider mrs-kv--good"><span>🚗 購車頭期專戶（自動轉入）</span><strong>$8,500 / 月</strong></div>
          </div>
        </section>

        <!-- Chapter 3 -->
        <section class="mrs-ch" data-ch="3">
          <span class="mrs-ch-kicker">CHAPTER 03｜自動累積</span>
          <h2 class="mrs-ch-h">發薪日自動分帳，讓買車進度自己長大</h2>
          <div class="mrs-panel mrs-panel--4x3">
            <img src="assets/img/marathon/xiaoya/ch3-auto-savings.webp" loading="lazy" alt="小雅在辦公室的休息區用手機設定發薪日自動分帳">
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title">
              <span>自動分帳試算（拖動每月提撥金額）</span>
              <span id="mrs-xy-monthly">$8,500 / 月</span>
            </div>
            <div class="mrs-slider-row">
              <span style="font-size:11px;font-weight:700;color:#64748B;">$6,000</span>
              <input class="mrs-slider" id="mrs-xy-slider" type="range" min="6000" max="14000" step="500" value="8500" aria-label="模擬每月購車提撥金額">
              <span style="font-size:11px;font-weight:700;color:#64748B;">$14,000</span>
            </div>
            <div class="mrs-kv"><span>24 個月自動提撥累積</span><strong id="mrs-xy-24m">$204,000</strong></div>
            <div class="mrs-kv"><span>加上 2 次年終各提撥 $25,000</span><strong>+$50,000</strong></div>
            <div class="mrs-cal-status is-win" id="mrs-xy-status">🎉 2 年合計 $254,000，順利達標 $25 萬購車頭期款！</div>
          </div>
        </section>

        <!-- Chapter 4 -->
        <section class="mrs-ch" data-ch="4">
          <span class="mrs-ch-kicker">CHAPTER 04｜年終抉擇</span>
          <h2 class="mrs-ch-h">年終獎金入帳！全拿去犒賞還是加速交車？</h2>
          <div class="mrs-panel mrs-panel--16x9">
            <img src="assets/img/marathon/xiaoya/ch4-bonus.webp" loading="lazy" alt="小雅分配年終獎金，留一部分旅行，也把一部分存進購車專戶">
          </div>
          <div class="mrs-chat">
            <div class="mrs-bubble-row">
              <div class="mrs-avatar"><img src="assets/img/shiba-head.png" alt="AI 柴寶"></div>
              <div class="mrs-bubble mrs-bubble--ai">「辛苦一整年，也留一點犒賞自己的預算。小雅這次選擇每年提撥 $25,000 給購車專戶，其餘依生活需要安排。」</div>
            </div>
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title"><span>兩年獎金投入比較</span><span>以月存 $8,500 示範</span></div>
            <div class="mrs-toggle-row">
              <button class="mrs-toggle-btn" type="button" data-xy-bonus="spend">不投入年終</button>
              <button class="mrs-toggle-btn is-active" type="button" data-xy-bonus="split">每年提撥 $25,000 ✨</button>
            </div>
            <div class="mrs-kv mrs-kv--good" id="mrs-xy-bonus-summary">
              <span>月存累積 $204,000＋兩次年終 $50,000</span>
              <strong>合計 $254,000</strong>
            </div>
          </div>
        </section>

        <!-- Chapter 5 -->
        <section class="mrs-ch" data-ch="5">
          <span class="mrs-ch-kicker">CHAPTER 05｜養車不踩雷</span>
          <h2 class="mrs-ch-h">除了頭期款，先把車險與保養也算清楚</h2>
          <p class="mrs-narration">2 年內要動用的購車資金以「穩健與流動性」為主，AI 柴寶也陪小雅把買車後的固定花費先列成三張提醒卡（左右滑動）：</p>
          <div class="mrs-hscroll">
            <article class="mrs-kcard">
              <div class="mrs-kcard-ico">🏦</div>
              <div class="mrs-kcard-t">01｜數位高利活存與定存</div>
              <p class="mrs-kcard-p">1～2 年內要動用的頭期款，首重本金安全與隨時可動用，避免短期市場劇烈波動影響交車。</p>
              <span class="mrs-kcard-tag">短期目標首選</span>
            </article>
            <article class="mrs-kcard">
              <div class="mrs-kcard-ico">🛡️</div>
              <div class="mrs-kcard-t">02｜車險與稅金預留</div>
              <p class="mrs-kcard-p">交車時須同步準備強制險、乙／丙式車體險、牌照燃料稅與領牌規費，建議額外預留 $4～6 萬。</p>
              <span class="mrs-kcard-tag">養車必備預算</span>
            </article>
            <article class="mrs-kcard">
              <div class="mrs-kcard-ico">📊</div>
              <div class="mrs-kcard-t">03｜車貸月付檢核</div>
              <p class="mrs-kcard-p">建議車貸月付金＋停車油錢控制在月薪 25% 以內，才不會買車後壓縮生活品質與後續理財。</p>
              <span class="mrs-kcard-tag">量力而為原則</span>
            </article>
          </div>
          <p class="mr-disclaimer" style="text-align:left;margin-top:8px;">※ 本範例為理財規劃試算參考，實際利率、保險費率與車貸條件仍須依銀行與保險公司正式核定為準。</p>
        </section>

        <!-- Chapter 6 -->
        <section class="mrs-ch" data-ch="6">
          <span class="mrs-ch-kicker">CHAPTER 06｜衝過終點</span>
          <h2 class="mrs-ch-h">晴空下的第一把車鑰匙，自己存出來的自由！</h2>
          <div class="mrs-panel mrs-panel--16x9">
            <img src="assets/img/marathon/xiaoya/ch6-car-keys.webp" loading="lazy" alt="晴天的小雅站在白色休旅車旁，舉起新車鑰匙">
          </div>
          <p class="mrs-narration">兩年後的週末，小雅開著自己的新車帶家人去海邊兜風。不用再怕突如其來的大雨，也因為養成了自動分帳習慣，她決定繼續跑下一段資產成長馬拉松。</p>
          <div class="mrs-finish-card">
            <img class="mrs-finish-shiba" src="assets/img/shiba-cheer.png" alt="柴寶祝賀">
            <div class="mrs-finish-amt">NT$250,000+</div>
            <div class="mrs-finish-sub">購車頭期款達標</div>
          </div>
          <button class="mrs-final-cta" id="mrs-use-plan-btn" type="button">
            <span>參考她的計畫</span>
            <span aria-hidden="true">→</span>
          </button>
          <p class="mr-disclaimer">點擊將以小雅的「上班族 2 年購車頭期款」路線作為起點，並由 AI 柴寶依你的薪資與目標客製。</p>
        </section>
      </div>
    `;
  }

  function buildAhaoStoryHTML() {
    return `
      <div class="mrs-topbar">
        <button class="mrs-back" id="mrs-close-btn" type="button">
          <span>‹</span><span>返回活動</span>
        </button>
        <div class="mrs-top-title">EP.04 阿豪的買房故事</div>
        <span class="mrs-top-step" id="mrs-step-label">1 / 6</span>
        <div class="mrs-progress-track">
          <div class="mrs-progress-fill" id="mrs-progress-fill"></div>
        </div>
      </div>

      <div class="mrs-scroll" id="mrs-scroll">
        <!-- Chapter 1 -->
        <section class="mrs-ch is-visible" data-ch="1">
          <span class="mrs-ch-kicker">CHAPTER 01｜起點</span>
          <h2 class="mrs-ch-h">看著窗外萬家燈火，哪一盞會是我的家？</h2>
          <div class="mrs-panel mrs-panel--16x9">
            <img src="assets/img/marathon/ahao/ch1-city-lights.webp" alt="阿豪在租屋處的陽台捧著熱茶，望向夜裡的城市燈火">
          </div>
          <p class="mrs-narration">30 歲的工程師阿豪工作穩定、月薪 $75,000 加上年終與專案獎金，每月雖有結餘卻一直擺在一般活存裡。看著每年上漲的房租，他決定給自己 5 年時間，系統化存出 $150 萬買房頭期款。</p>
          <div class="mrs-chat">
            <div class="mrs-bubble-row mrs-bubble-row--me">
              <div class="mrs-avatar">👷</div>
              <div class="mrs-bubble mrs-bubble--me">「買房頭期款動輒一百多萬，靠存錢真的跑得到終點嗎？」</div>
            </div>
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title"><span>阿豪起步財務盤點</span><span>5 年目標 $1,500,000</span></div>
            <div class="mrs-kv"><span>每月薪資（實領）</span><strong>$75,000</strong></div>
            <div class="mrs-kv"><span>房租與日常支出</span><strong>−$38,000</strong></div>
            <div class="mrs-kv"><span>既有活存起點（保留作預備金）</span><strong>$250,000</strong></div>
            <div class="mrs-kv mrs-kv--divider mrs-kv--good"><span>每月可規劃理財結餘</span><strong>$37,000</strong></div>
          </div>
        </section>

        <!-- Chapter 2 -->
        <section class="mrs-ch" data-ch="2">
          <span class="mrs-ch-kicker">CHAPTER 02｜遇見 AI 柴寶</span>
          <h2 class="mrs-ch-h">把 150 萬拆成 5 個年度補給站，一步步來</h2>
          <p class="mrs-narration">AI 柴寶沒有要阿豪把所有錢拿去冒險，而是先確認他已留妥 6 個月緊急預備金，再把 5 年買房長跑分成「穩健儲蓄專戶＋年度獎金加速」兩條軌道。</p>
          <div class="mrs-chat">
            <div class="mrs-bubble-row">
              <div class="mrs-avatar"><img src="assets/img/shiba-head.png" alt="AI 柴寶"></div>
              <div class="mrs-bubble mrs-bubble--ai">「150 萬聽起來很大，但拆成每月 $20,000 加上每年工程／年終獎金存 $60,000，每年就能穩穩前進 $30 萬喔！」</div>
            </div>
            <div class="mrs-bubble-row mrs-bubble-row--me">
              <div class="mrs-avatar">👷</div>
              <div class="mrs-bubble mrs-bubble--me">「這樣算下來，每年都看得到具體進度，心裡踏實多了！」</div>
            </div>
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title"><span>5 年買房頭期款配速表</span><span>每年累積 $300,000</span></div>
            <div class="mrs-kv"><span>每月購屋專戶提撥</span><strong>$20,000 × 12 ＝ $240,000</strong></div>
            <div class="mrs-kv"><span>年度獎金專款存入</span><strong>$60,000 / 年</strong></div>
            <div class="mrs-kv mrs-kv--divider mrs-kv--good"><span>5 年本金紀律累積</span><strong>$1,500,000</strong></div>
          </div>
        </section>

        <!-- Chapter 3 -->
        <section class="mrs-ch" data-ch="3">
          <span class="mrs-ch-kicker">CHAPTER 03｜五年配速</span>
          <h2 class="mrs-ch-h">一年解鎖一座里程碑，見證頭期款長大</h2>
          <div class="mrs-panel mrs-panel--4x3">
            <img src="assets/img/marathon/ahao/ch3-savings.webp" loading="lazy" alt="阿豪在咖啡廳核對購屋頭期款的儲蓄進度">
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title">
              <span>5 年買房頭期款進度（拖動年份）</span>
              <span id="mrs-ah-year">第 3 年 / 5 年</span>
            </div>
            <div class="mrs-slider-row">
              <span style="font-size:11px;font-weight:700;color:#64748B;">第 1 年</span>
              <input class="mrs-slider" id="mrs-ah-slider" type="range" min="1" max="5" step="1" value="3" aria-label="模擬買房存錢年份">
              <span style="font-size:11px;font-weight:700;color:#64748B;">第 5 年</span>
            </div>
            <div class="mrs-bar-item" style="margin-top:6px;">
              <div class="mrs-bar-head"><span>購屋專戶累計本金</span><strong id="mrs-ah-amt">$900,000</strong></div>
              <div class="mrs-bar-track"><div class="mrs-bar-fill" id="mrs-ah-bar" style="width:60%;background:#EA580C;"></div></div>
            </div>
            <div class="mrs-cal-status" id="mrs-ah-status">已完成 60%，達成中程里程碑！</div>
          </div>
        </section>

        <!-- Chapter 4 -->
        <section class="mrs-ch" data-ch="4">
          <span class="mrs-ch-kicker">CHAPTER 04｜看房做功課</span>
          <h2 class="mrs-ch-h">別只存頭期款！裝潢、代書與家電也先算進去</h2>
          <div class="mrs-panel mrs-panel--16x9">
            <img src="assets/img/marathon/ahao/ch4-viewing.webp" loading="lazy" alt="阿豪在樣品屋記錄格局與裝潢預算">
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title"><span>交屋前隱藏成本檢核</span><span>避免交屋變月光</span></div>
            <div class="mrs-toggle-row">
              <button class="mrs-toggle-btn" type="button" data-ah-cost="only">只存頭期款</button>
              <button class="mrs-toggle-btn is-active" type="button" data-ah-cost="full">另列交屋與裝潢成本</button>
            </div>
            <div class="mrs-kv mrs-kv--good" id="mrs-ah-cost-summary">
              <span>頭期 $150 萬＋示範額外成本 $25 萬，生活備用金另留</span>
              <strong>總目標 $175 萬・尚差 $25 萬</strong>
            </div>
          </div>
        </section>

        <!-- Chapter 5 -->
        <section class="mrs-ch" data-ch="5">
          <span class="mrs-ch-kicker">CHAPTER 05｜認識房貸與配置</span>
          <h2 class="mrs-ch-h">長期紀律配置，再認識房貸三堂必修課</h2>
          <p class="mrs-narration">進入第 4 年開始看房前，AI 柴寶帶阿豪透過三張卡片認識買房前必懂的財務觀念（左右滑動）：</p>
          <div class="mrs-hscroll">
            <article class="mrs-kcard">
              <div class="mrs-kcard-ico">🏦</div>
              <div class="mrs-kcard-t">01｜分層資金配置</div>
              <p class="mrs-kcard-p">近 1～2 年預計交屋的頭期款逐步轉回高流動性定存／活存，降低交屋前市場波動風險。</p>
              <span class="mrs-kcard-tag">交屋前降波動</span>
            </article>
            <article class="mrs-kcard">
              <div class="mrs-kcard-ico">🧮</div>
              <div class="mrs-kcard-t">02｜房貸收支比</div>
              <p class="mrs-kcard-p">每月房貸本息建議控制在家庭月收入 30%～35% 內，並以升息情境試算自身承受度。</p>
              <span class="mrs-kcard-tag">健康負債管理</span>
            </article>
            <article class="mrs-kcard">
              <div class="mrs-kcard-ico">🔑</div>
              <div class="mrs-kcard-t">03｜寬限期與信用紀錄</div>
              <p class="mrs-kcard-p">維持穩定薪轉與準時繳清信用卡帳單，建立良好信用紀錄，絕不以借款去進行高風險投資。</p>
              <span class="mrs-kcard-tag">信用與合規紀律</span>
            </article>
          </div>
          <p class="mr-disclaimer" style="text-align:left;margin-top:8px;">※ 本範例僅供購屋儲蓄與教育試算參考，不鼓勵借錢投資；實際房貸額度、成數與利率均須依銀行正式授信及 KYC 評估為準。</p>
        </section>

        <!-- Chapter 6 -->
        <section class="mrs-ch" data-ch="6">
          <span class="mrs-ch-kicker">CHAPTER 06｜衝過終點</span>
          <h2 class="mrs-ch-h">晨光灑進客廳，終於拿到屬於自己的家門鑰匙！</h2>
          <div class="mrs-panel mrs-panel--16x9">
            <img src="assets/img/marathon/ahao/ch6-home-keys.webp" loading="lazy" alt="阿豪在新家窗邊舉起自己的家門鑰匙">
          </div>
          <p class="mrs-narration">五年後，阿豪先完成 $150 萬頭期款。確認另有 $25 萬交屋與裝潢缺口後，他調整購屋日期、繼續儲蓄，等相關費用備妥才交屋。真正打開新家大門的那一刻，他知道這套理財節奏會陪他走得更遠。</p>
          <div class="mrs-finish-card">
            <img class="mrs-finish-shiba" src="assets/img/shiba-cheer.png" alt="柴寶祝賀">
            <div class="mrs-finish-amt">NT$1,500,000</div>
            <div class="mrs-finish-sub">買房頭期款達標</div>
          </div>
          <button class="mrs-final-cta" id="mrs-use-plan-btn" type="button">
            <span>參考他的計畫</span>
            <span aria-hidden="true">→</span>
          </button>
          <p class="mr-disclaimer">點擊將以阿豪的「工程師 5 年買房頭期款」路線作為起點，並由 AI 柴寶依你的收支重新客製。</p>
        </section>
      </div>
    `;
  }

  let initialized = false;
  let renderedJoined = null; // 活動頁上次渲染時的參加狀態，變了才重繪
  let storyObserver = null;
  let currentStoryId = null;

  function openStory(storyId) {
    const id = typeof storyId === 'string' && storyId ? storyId : 'xiaoming';
    const host = document.getElementById('bk-marathon');
    if (!host) return;
    let overlay = host.querySelector('#mr-story-viewer');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'mr-story-viewer';
      overlay.className = 'mrs-overlay';
      host.appendChild(overlay);
    }
    if (currentStoryId !== id) {
      currentStoryId = id;
      if (id === 'xiaomei') {
        overlay.innerHTML = buildXiaomeiStoryHTML();
      } else if (id === 'xiaoya') {
        overlay.innerHTML = buildXiaoyaStoryHTML();
      } else if (id === 'ahao') {
        overlay.innerHTML = buildAhaoStoryHTML();
      } else {
        overlay.innerHTML = buildXiaomingStoryHTML();
      }
      bindStoryEvents(overlay, id);
    }
    overlay.hidden = false;
    const scroller = overlay.querySelector('#mrs-scroll');
    if (scroller) scroller.scrollTop = 0;
  }

  function closeStory() {
    const host = document.getElementById('bk-marathon');
    if (!host) return;
    const overlay = host.querySelector('#mr-story-viewer');
    if (overlay) overlay.hidden = true;
  }

  function bindStoryEvents(overlay, storyId) {
    const closeBtn = overlay.querySelector('#mrs-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeStory);

    const scroller = overlay.querySelector('#mrs-scroll');
    const progFill = overlay.querySelector('#mrs-progress-fill');
    const stepLabel = overlay.querySelector('#mrs-step-label');
    const chapters = Array.from(overlay.querySelectorAll('.mrs-ch'));

    if (scroller && progFill) {
      scroller.addEventListener('scroll', () => {
        const max = scroller.scrollHeight - scroller.clientHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (scroller.scrollTop / max) * 100)) : 0;
        progFill.style.width = pct.toFixed(1) + '%';
      }, { passive: true });
    }

    if ('IntersectionObserver' in window && scroller) {
      if (storyObserver) storyObserver.disconnect();
      storyObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            const ch = entry.target.getAttribute('data-ch');
            if (ch && stepLabel) stepLabel.textContent = `${ch} / ${chapters.length}`;
          }
        });
      }, { root: scroller, threshold: 0.25 });
      chapters.forEach((c) => storyObserver.observe(c));
    } else {
      chapters.forEach((c) => c.classList.add('is-visible'));
    }

    // Xiaoming: Real 30-day ledger challenge progress
    const calCount = overlay.querySelector('#mrs-cal-count');
    const calBar = overlay.querySelector('#mrs-cal-bar');
    const calMonth = overlay.querySelector('#mrs-cal-month');
    const calStatus = overlay.querySelector('#mrs-cal-status');
    const calDays = Array.from(overlay.querySelectorAll('.mrs-cal-day'));
    const goLedgerBtn = overlay.querySelector('#mrs-go-ledger');
    const syncCalChallenge = () => {
      if (!SB.ledger) return;
      const st = SB.ledger.streak();
      const ld = SB.ledger.month().logDays;
      const done = Math.min(30, st);
      if (calCount) calCount.textContent = `${done} / 30 天`;
      if (calBar) calBar.style.width = `${Math.round((done / 30) * 100)}%`;
      if (calMonth) calMonth.textContent = `本月已記帳 ${ld} 天`;
      calDays.forEach((d) => {
        const day = Number(d.getAttribute('data-day'));
        d.classList.toggle('is-done', day <= done);
      });
      if (calStatus) {
        if (done >= 30) {
          calStatus.textContent = '🎉 完成 30 天記帳挑戰！';
          calStatus.classList.add('is-win');
        } else {
          calStatus.textContent = `已連續 ${st} 天，再堅持 ${30 - done} 天就能完成挑戰！`;
          calStatus.classList.remove('is-win');
        }
      }
    };
    if (goLedgerBtn) {
      goLedgerBtn.addEventListener('click', () => {
        if (SB.ledgerUI && typeof SB.ledgerUI.openAdd === 'function') SB.ledgerUI.openAdd();
      });
    }
    if (typeof SB.on === 'function') SB.on('ledger', syncCalChallenge);

    // Xiaoming: Before / After savings toggle
    const toggleBtns = Array.from(overlay.querySelectorAll('.mrs-toggle-btn[data-plan]'));
    const planSummary = overlay.querySelector('#mrs-plan-summary');
    toggleBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-plan');
        toggleBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        if (planSummary) {
          if (mode === 'before') {
            planSummary.className = 'mrs-kv';
            planSummary.innerHTML = '<span>每月儲蓄（尚未抓漏）</span><strong>$3,000 / 月</strong>';
          } else {
            planSummary.className = 'mrs-kv mrs-kv--good';
            planSummary.innerHTML = '<span>每月儲蓄（另留 $1,500 享樂金）</span><strong>$6,000 / 月</strong>';
          }
        }
      });
    });

    // Xiaoya: Auto-split monthly slider
    const xySlider = overlay.querySelector('#mrs-xy-slider');
    const xyMonthly = overlay.querySelector('#mrs-xy-monthly');
    const xy24m = overlay.querySelector('#mrs-xy-24m');
    const xyStatus = overlay.querySelector('#mrs-xy-status');
    if (xySlider) {
      xySlider.addEventListener('input', () => {
        const m = Number(xySlider.value);
        const sum24 = m * 24;
        const total = sum24 + 50000;
        if (xyMonthly) xyMonthly.textContent = `$${m.toLocaleString()} / 月`;
        if (xy24m) xy24m.textContent = `$${sum24.toLocaleString()}`;
        if (xyStatus) {
          if (total >= 250000) {
            xyStatus.textContent = `🎉 2 年合計 $${total.toLocaleString()}，順利達標 $25 萬購車頭期款！`;
            xyStatus.classList.add('is-win');
          } else {
            xyStatus.textContent = `2 年合計 $${total.toLocaleString()}（還差 $${(250000 - total).toLocaleString()}，可搭配年終加速）`;
            xyStatus.classList.remove('is-win');
          }
        }
      });
    }

    // Xiaoya: Year-end bonus toggle
    const xyBonusBtns = Array.from(overlay.querySelectorAll('.mrs-toggle-btn[data-xy-bonus]'));
    const xyBonusSummary = overlay.querySelector('#mrs-xy-bonus-summary');
    xyBonusBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-xy-bonus');
        xyBonusBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        if (xyBonusSummary) {
          if (mode === 'spend') {
            xyBonusSummary.className = 'mrs-kv mrs-kv--alert';
            xyBonusSummary.innerHTML = '<span>兩年月存 $204,000・未投入年終</span><strong>距離頭期款尚差 $46,000</strong>';
          } else {
            xyBonusSummary.className = 'mrs-kv mrs-kv--good';
            xyBonusSummary.innerHTML = '<span>月存累積 $204,000＋兩次年終 $50,000</span><strong>合計 $254,000</strong>';
          }
        }
      });
    });

    // Ahao: 5-year progress slider
    const ahSlider = overlay.querySelector('#mrs-ah-slider');
    const ahYear = overlay.querySelector('#mrs-ah-year');
    const ahAmt = overlay.querySelector('#mrs-ah-amt');
    const ahBar = overlay.querySelector('#mrs-ah-bar');
    const ahStatus = overlay.querySelector('#mrs-ah-status');
    if (ahSlider) {
      ahSlider.addEventListener('input', () => {
        const y = Number(ahSlider.value);
        const amt = y * 300000;
        const pct = y * 20;
        if (ahYear) ahYear.textContent = `第 ${y} 年 / 5 年`;
        if (ahAmt) ahAmt.textContent = `$${amt.toLocaleString()}`;
        if (ahBar) ahBar.style.width = `${pct}%`;
        if (ahStatus) {
          if (y >= 5) {
            ahStatus.textContent = '🎉 5 年累計 $1,500,000 達標！';
            ahStatus.classList.add('is-win');
          } else {
            ahStatus.textContent = `已完成 ${pct}%，已累積 ${y} 年進度`;
            ahStatus.classList.remove('is-win');
          }
        }
      });
    }

    // Ahao: Hidden home-buying cost toggle
    const ahCostBtns = Array.from(overlay.querySelectorAll('.mrs-toggle-btn[data-ah-cost]'));
    const ahCostSummary = overlay.querySelector('#mrs-ah-cost-summary');
    ahCostBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-ah-cost');
        ahCostBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        if (ahCostSummary) {
          if (mode === 'only') {
            ahCostSummary.className = 'mrs-kv mrs-kv--alert';
            ahCostSummary.innerHTML = '<span>忽略契稅、代書與基本裝潢家電</span><strong>交屋後恐面臨資金吃緊</strong>';
          } else {
            ahCostSummary.className = 'mrs-kv mrs-kv--good';
            ahCostSummary.innerHTML = '<span>頭期 $150 萬＋示範額外成本 $25 萬，生活備用金另留</span><strong>總目標 $175 萬・尚差 $25 萬</strong>';
          }
        }
      });
    });

    const xmSlider = overlay.querySelector('#mrs-xm-slider');
    if (xmSlider) {
      xmSlider.addEventListener('input', () => {
        const monthly = Number(xmSlider.value);
        const total = 12000 + monthly * 6;
        overlay.querySelector('#mrs-xm-monthly').textContent = formatGoalMoney(monthly) + ' / 月';
        overlay.querySelector('#mrs-xm-total').textContent = formatGoalMoney(total);
        const status = overlay.querySelector('#mrs-xm-status');
        status.classList.toggle('is-win', total >= 60000);
        status.textContent = total >= 60000
          ? `半年後達標！另有 ${formatGoalMoney(total - 60000)} 餘裕。`
          : `距離目標還差 ${formatGoalMoney(60000 - total)}，可以調整出發日或旅程預算。`;
      });
    }

    // Bottom CTA: 參考他／她的計畫
    const usePlanBtn = overlay.querySelector('#mrs-use-plan-btn');
    if (usePlanBtn) {
      usePlanBtn.addEventListener('click', () => {
        closeStory();
        const storyPlanMap = {
          xiaomei: 'travel-japan',
          xiaoya: 'office-car-downpayment',
          ahao: 'engineer-home-downpayment'
        };
        if (storyPlanMap[storyId]) {
          openPlanner(storyPlanMap[storyId]);
          return;
        }
        const labelMap = {
          xiaoming: '大三生・小明 2 年路線',
          xiaoya: '上班族・小雅 2 年購車路線',
          ahao: '工程師・阿豪 5 年買房路線'
        };
        if (typeof openPlanner === 'function') {
          openPlanner();
        }
        if (typeof SB.toast === 'function') {
          SB.toast(`已帶入「${labelMap[storyId] || labelMap.xiaoming}」範本，準備與 AI 柴寶客製你的計畫！`, '🏃');
        }
      });
    }
  }

  function render() {
    const el = document.getElementById('bk-marathon');
    if (!el) return;
    // 唯一的活動頁（優惠 › 發薪日儲蓄馬拉松）：未參加 → 參加流程；已參加 → 進入我的馬拉松
    const isIn = !!(SB.state && SB.state.campaign && SB.state.campaign.joined);
    renderedJoined = isIn;
    const ctaText = isIn ? '進入我的馬拉松' : '參加・先領 1,000 點';
    el.innerHTML = `
      <div class="mr-main" id="mr-main">
      <section class="mr-hero" aria-label="發薪日儲蓄馬拉松">
        <div class="mr-topbar">
          <button class="mr-back-btn" id="mr-back-btn" type="button" aria-label="返回探索優惠">
            <span>‹</span><span>返回</span>
          </button>
          <span class="mr-tag">${isIn ? '✅ 你已參加' : '彰銀薪轉戶專屬'}</span>
        </div>

        <header class="mr-header">
          <h1 class="mr-title">發薪日儲蓄馬拉松</h1>
          <p class="mr-sub">薪水入帳那天，先替未來的自己存一站。打工族、上班族都能跑</p>
        </header>

        <div class="mr-center-cta">
          <div class="mr-promo-card" role="note" aria-label="活動獎勵說明">
            <span class="mr-promo-badge">🎁 首次參加・限時加碼</span>
            <p class="mr-promo-main">最高獲得 <strong class="mr-promo-hl">5,000 點</strong>柴寶Point！</p>
            <details class="mr-promo-more">
              <summary>點數怎麼領？</summary>
              <p class="mr-promo-note">※ 參加當下入帳 1,000 點，與是否填寫跑者檔案無關。之後每次發薪、把錢存進目標專戶就算完成一站；連續完成 6 站（約半年）再入帳 4,000 點。</p>
            </details>
          </div>
          <button class="mr-oval-btn" id="mr-start-btn" type="button">
            <span>${ctaText}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <button class="mr-scroll-hint" id="mr-scroll-btn" type="button">
          <span>還沒決定好嗎？往下滑，看看別人怎麼使用這個服務</span>
          <span class="mr-scroll-arrow" aria-hidden="true">↓</span>
        </button>
      </section>

      <section class="mr-stories" id="mr-stories-sec" aria-label="情境故事範例">
        <span class="mr-sec-kicker">跑者故事範例</span>
        <h2 class="mr-sec-h">看看大家怎麼把發薪日變成一站</h2>
        <p class="mr-sec-p">目標不一樣、每站存的金額也不一樣，重點是薪水一入帳就先存。</p>

        <div class="mr-story-list">
          ${STORIES.map((st) => `
            <article class="mr-story-card mr-story-card--featured" data-story-id="${st.id}" role="button" tabindex="0" aria-label="${st.ctaText}">
              <div class="mr-story-thumb">
                <img class="mr-story-thumb-img" src="${st.thumbImg}" alt="${st.thumbAlt}" loading="lazy">
                <div class="mr-thumb-top">
                  <span class="mr-thumb-ep">${st.ep}</span>
                  <span class="mr-reward-pill">${st.reward}</span>
                </div>
                <div class="mr-thumb-bottom">
                  <div>
                    <div class="mr-thumb-title">${st.title}</div>
                    <div class="mr-thumb-sub">${st.name}・${st.role}</div>
                  </div>
                </div>
              </div>
              <div class="mr-story-body">
                <p class="mr-story-goal">${st.goal}</p>
                <div class="mr-route-steps">
                  ${st.steps.map((s) => `<span class="mr-step-chip">${s}</span>`).join('')}
                </div>
                <div class="mr-story-cta-row">
                  <button class="mr-story-read-btn${st.theme === 'office' ? ' mr-story-read-btn--office' : st.theme === 'engineer' ? ' mr-story-read-btn--engineer' : ''}" type="button">
                    <span>${st.ctaText}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>

        <div class="mr-foot-cta">
          <button class="mr-oval-btn" id="mr-start-btn-2" type="button">
            <span>${ctaText}</span>
            <span aria-hidden="true">→</span>
          </button>
          <p class="mr-disclaimer">※ 活動期間 2026/12/01 – 2027/05/31，對象為彰銀 e財寶 會員（以薪轉帳戶為主）。最高獲得 5,000 點柴寶Point：參加即送 1,000 點，連續完成 6 站再送 4,000 點，每人限領一次。跑者檔案只用來建議配速與陪跑提醒，不用於行銷，可隨時刪除。本頁為學生競賽概念原型，非彰化銀行官方活動。</p>
        </div>
      </section>
      </div>
    `;

    const backBtn = el.querySelector('#mr-back-btn');
    if (backBtn) backBtn.addEventListener('click', close);

    const scrollBtn = el.querySelector('#mr-scroll-btn');
    if (scrollBtn) {
      scrollBtn.addEventListener('click', () => {
        const sec = el.querySelector('#mr-stories-sec');
        if (sec) sec.scrollIntoView({ behavior: 'smooth' });
      });
    }

    const storyCards = Array.from(el.querySelectorAll('.mr-story-card--featured[data-story-id]'));
    storyCards.forEach((card) => {
      const id = card.getAttribute('data-story-id');
      card.addEventListener('click', () => openStory(id));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openStory(id);
        }
      });
    });

    const onStart = () => {
      if (isIn) {
        if (SB.app && typeof SB.app.goTab === 'function') SB.app.goTab('island');
        return;
      }
      if (SB.campaign && typeof SB.campaign.join === 'function') SB.campaign.join();
      else openPlanner();
    };
    const start1 = el.querySelector('#mr-start-btn');
    const start2 = el.querySelector('#mr-start-btn-2');
    if (start1) start1.addEventListener('click', onStart);
    if (start2) start2.addEventListener('click', onStart);
  }

  function buildPlannerHTML() {
    const cardsHtml = PLAN_TEMPLATES.map((p) => `
      <article class="mrp-card mrp-card--${p.theme}" data-plan-id="${p.id}">
        <div class="mrp-card-head">
          <div class="mrp-avatar mrp-avatar--${p.theme}">${p.avatarSvg}</div>
          <div class="mrp-head-meta">
            <div class="mrp-role-row">
              <span class="mrp-role-badge mrp-role-badge--${p.theme}">${p.badge}</span>
              <span class="mrp-term">${p.term}</span>
            </div>
            <h3 class="mrp-card-title">${p.title}</h3>
          </div>
        </div>
        <div class="mrp-metrics">
          <div class="mrp-metric">
            <div class="mrp-metric-k">${p.targetLabel}</div>
            <div class="mrp-metric-v">${p.targetValue}</div>
          </div>
          <div class="mrp-metric">
            <div class="mrp-metric-k">${p.paceLabel}</div>
            <div class="mrp-metric-v">${p.paceValue}</div>
          </div>
        </div>
        <div class="mrp-chips">
          ${p.chips.map((c) => `<span class="mrp-chip">${c}</span>`).join('')}
        </div>
        <button class="mrp-cta-btn" type="button" data-select-plan="${p.id}">
          <span>參考計劃</span>
          <span aria-hidden="true">→</span>
        </button>
      </article>
    `).join('');

    return `
      <div class="mrs-topbar">
        <button class="mrs-back" id="mrp-close-btn" type="button">
          <span>‹</span><span>返回活動</span>
        </button>
        <div class="mrs-top-title">我的理財馬拉松</div>
        <span class="mrs-top-step" id="mrp-top-badge">進行中</span>
      </div>

      <div class="mrp-tabs" role="tablist" aria-label="規劃頁面分頁">
        <button class="mrp-tab is-active" type="button" role="tab" aria-selected="true" data-mrp-tab="mine">我的馬拉松</button>
        <button class="mrp-tab" type="button" role="tab" aria-selected="false" data-mrp-tab="templates">參考他人計畫</button>
      </div>

      <div class="mrp-scroll" id="mrp-scroll">
        <!-- Tab 1: My Active Marathon Plans -->
        <div class="mrp-panel" id="mrp-panel-mine" role="tabpanel">
          <div class="mrp-intro">
            <span class="mr-sec-kicker">MY MARATHON｜進行中的計畫</span>
            <h2 class="mrp-title">點擊卡片，回到你的理財工作流</h2>
            <p class="mrp-sub">已參加的馬拉松計畫會顯示在這裡，點進去即可查看或微調積木；也能按下方「＋」新增另一個存錢計畫。</p>
          </div>

          <div class="mrp-my-list">
            <article class="mrp-my-card" id="mrp-card-my-month1">
              <div class="mrp-my-top">
                <span class="mrp-my-status">● 進行中｜第 1 個月起步</span>
                <span class="mrp-my-go">目標 $300,000</span>
              </div>
              <h3 class="mrp-my-title">🎓 畢業前存到第一桶金（第 1 個月）</h3>
              <p class="mrp-my-sub">已完成收支與儲蓄拉桿設定，每月或隨時都可回來動態調整數字，並於下個月指定日期由 AI 複盤。</p>
              <div class="mrp-my-stats" aria-label="計畫核心指標">
                <div class="mrp-my-stat">
                  <div class="mrp-my-stat-k">持續進行</div>
                  <div class="mrp-my-stat-v">18 天</div>
                </div>
                <div class="mrp-my-stat mrp-my-stat--ok">
                  <div class="mrp-my-stat-k">目標達標率</div>
                  <div class="mrp-my-stat-v">92%</div>
                </div>
                <div class="mrp-my-stat mrp-my-stat--rem">
                  <div class="mrp-my-stat-k">距離達成還剩</div>
                  <div class="mrp-my-stat-v">712 天</div>
                </div>
              </div>
              <div class="mrp-my-tags">
                <span class="mrp-my-tag" id="mrp-my-m1-save">月存 $3,000</span>
                <span class="mrp-my-tag" id="mrp-my-m1-review">下個月 1 號 AI 複盤</span>
                <span class="mrp-my-tag">📅 30 天記帳挑戰</span>
              </div>
              <div class="mrp-my-actions">
                <button class="mrp-my-btn mrp-my-btn--view" type="button" data-view-plan="month1">
                  <span>👁️</span><span>查看</span>
                </button>
                <button class="mrp-my-btn mrp-my-btn--edit" type="button" data-edit-plan="month1">
                  <span>✏️</span><span>編輯工作流</span>
                </button>
              </div>
            </article>

            <article class="mrp-my-card mrp-my-card--ai" id="mrp-card-my-longterm">
              <div class="mrp-my-top">
                <span class="mrp-my-status mrp-my-status--ai">✨ AI 已複盤｜第 2～24 個月</span>
                <span class="mrp-my-go">目標 $300,000</span>
              </div>
              <h3 class="mrp-my-title">🎓 畢業前第一桶金（AI 已生成遠期目標）</h3>
              <p class="mrp-my-sub">已完成第 1 個月複盤並與 AI 討論完畢，已自動展開第 2～24 個月每月的儲蓄與階段目標卡片。</p>
              <div class="mrp-my-stats" aria-label="計畫核心指標">
                <div class="mrp-my-stat">
                  <div class="mrp-my-stat-k">持續進行</div>
                  <div class="mrp-my-stat-v">45 天</div>
                </div>
                <div class="mrp-my-stat mrp-my-stat--ok">
                  <div class="mrp-my-stat-k">目標達標率</div>
                  <div class="mrp-my-stat-v">95%</div>
                </div>
                <div class="mrp-my-stat mrp-my-stat--rem">
                  <div class="mrp-my-stat-k">距離達成還剩</div>
                  <div class="mrp-my-stat-v">685 天</div>
                </div>
              </div>
              <div class="mrp-my-tags">
                <span class="mrp-my-tag">目標 NT$300,000</span>
                <span class="mrp-my-tag">月存 $6,000＋享樂金 $1,500</span>
                <span class="mrp-my-tag">3 大階段里程碑</span>
              </div>
              <div class="mrp-my-actions">
                <button class="mrp-my-btn mrp-my-btn--view" type="button" data-view-plan="longterm">
                  <span>👁️</span><span>查看</span>
                </button>
                <button class="mrp-my-btn mrp-my-btn--edit" type="button" data-edit-plan="longterm">
                  <span>✏️</span><span>編輯工作流</span>
                </button>
              </div>
            </article>

            <button class="mrp-my-add-btn" id="mrp-add-new-plan" type="button">
              <span class="mrp-my-add-plus" aria-hidden="true">＋</span>
              <span>新增另一個馬拉松存錢計畫</span>
            </button>
          </div>
          <div id="mrp-goal-slot" style="margin-bottom:12px;"></div>
        </div>

        <!-- Tab 2: Reference Other People's Plans (4 Cards) -->
        <div class="mrp-panel" id="mrp-panel-templates" role="tabpanel" hidden>
          <div class="mrp-intro">
            <span class="mr-sec-kicker">STEP 01｜理財示範案例</span>
            <h2 class="mrp-title">先挑一個最貼近你的理財案例</h2>
          </div>

          <div class="mrp-cards">
            ${cardsHtml}

            <!-- 4th Card: Ask AI -->
            <article class="mrp-ai-card" id="mrp-ai-card">
              <div class="mrp-ai-top">
                <div class="mrp-ai-avatar">
                  <img src="assets/img/shiba-head.png" alt="AI 柴寶">
                </div>
                <div>
                  <span class="mrp-ai-badge">✨ AI 柴寶客製案例</span>
                  <h3 class="mrp-ai-title">都沒有看到適合你的案例嗎？</h3>
                </div>
              </div>
              <p class="mrp-ai-desc">告訴柴寶你的目標，取得理財案例與起步建議。</p>
              <button class="mrp-ai-btn" id="mrp-ai-toggle" type="button">
                <span>問ＡＩ柴寶</span>
                <span aria-hidden="true">✨</span>
              </button>

              <div class="mrp-ai-box" id="mrp-ai-box" hidden>
                <div class="mrp-ai-prompts">
                  <button class="mrp-ai-chip" type="button" data-prompt="自由接案者，想先存 6 個月緊急預備金">自由接案・緊急預備金</button>
                  <button class="mrp-ai-chip" type="button" data-prompt="小資上班族，想在 2 年內存出國進修基金">上班族・出國進修金</button>
                  <button class="mrp-ai-chip" type="button" data-prompt="新手爸媽，想規劃孩子教育金與家庭儲蓄">新手爸媽・教育基金</button>
                </div>
                <form class="mrp-ai-form" id="mrp-ai-form">
                  <input class="mrp-ai-input" id="mrp-ai-input" type="text" placeholder="輸入你的職業與想達成的目標…" maxlength="60" aria-label="輸入你的職業與理財目標">
                  <button class="mrp-ai-submit" type="submit">問 AI</button>
                </form>
                <div class="mrp-ai-result" id="mrp-ai-result" hidden>
                  <div class="mrp-ai-res-k">AI 柴寶為你整理的參考案例（教育模擬）</div>
                  <h4 class="mrp-ai-res-t" id="mrp-ai-res-title"></h4>
                  <p class="mrp-ai-res-p" id="mrp-ai-res-desc"></p>
                  <button class="mrp-ai-use-btn" id="mrp-ai-use-btn" type="button">套用這個 AI 參考案例 →</button>
                </div>
              </div>
            </article>

            <!-- Bottom Card: Create Your Own Custom Plan -->
            <article class="mrp-custom-card" id="mrp-custom-plan-card">
              <div class="mrp-custom-top">
                <div class="mrp-custom-ico" aria-hidden="true">＋</div>
                <div>
                  <span class="mrp-custom-badge">🧩 從零打造｜自由組裝</span>
                  <h3 class="mrp-custom-title">新增自己的計畫</h3>
                </div>
              </div>
              <button class="mrp-custom-btn" id="mrp-create-custom-plan" type="button">
                <span>＋</span><span>新增自己的計畫</span><span aria-hidden="true">→</span>
              </button>
            </article>
          </div>
        </div>
      </div>
    `;
  }

  // Unified workflow configurations for all 4 reference plans + custom user plans.
  const PLAN_WORKFLOW_CONFIGS = {
    'student-first-pot': {
      id: 'student-first-pot',
      theme: 'student',
      icon: '🎓',
      topTitle: '學生計畫・畢業前第一桶金',
      kicker: '🎓 學生族理財馬拉松',
      title: '畢業前存到第一桶金',
      targetAmount: 300000,
      baseSaved: 100000,
      totalMonths: 24,
      stageLabelLT: '第 2～24 月',
      ltTabLabel: 'AI 複盤後（第 2～24 個月）',
      snackLabel: '🧋 每月零食／飲料預留金（先扣掉）',
      snackSub: '先留一筆固定享樂額度，計畫才跑得久',
      defaultSnack: 1500,
      defaultSave: 3000,
      incomes: [
        { name: '父母生活費', amount: 10000 },
        { name: '打工收入', amount: 15000 }
      ],
      expenses: [
        { name: '房租', amount: 8000 },
        { name: '手機網路費', amount: 599 },
        { name: '軟體訂閱費（Spotify / iCloud 等）', amount: 290 }
      ],
      quickExpenses: [
        ['通勤月票', 1200], ['學貸／分期', 2000], ['健身房', 988], ['水電瓦斯', 800], ['保險費', 1500]
      ],
      defaultModules: ['emergency', 'ratio', 'dca', 'autosplit'],
      efBase: 15000,
      efMonths: 3,
      dcaAmt: 3000,
      dcaYrs: 2,
      breakdownTitle: '畢業前目標費用拆解',
      breakdownItems: [
        { name: '緊急預備金（3 個月）', amount: 45000 },
        { name: '求職／租屋押金準備', amount: 55000 },
        { name: '長期投資與成長本金', amount: 200000 }
      ],
      bonusDefault: 20000,
      bonusPct: 50,
      loanDefault: { principal: 200000, rate: 2.2, term: 60, ongoing: 0, label: '學貸／分期參考' },
      checks: [
        '每月先留固定享樂額度，不靠極端節省硬撐',
        '完成 30 天記帳，抓出隱形小額訂閱與外送開銷',
        '先存滿 3 個月緊急預備金再嘗試小額投資'
      ],
      fxDefault: { currency: 'JPY', foreignAmt: 100000, rate: 0.215, batches: 3 },
      payday: 5,
      ltSummary: '月存 $6,000・享樂金 $1,500・目標 NT$300,000',
      ltRoutine: [
        '生活費／打工薪資入帳自動轉存 <strong>$6,000</strong> 至目標專戶',
        '固定保留 <strong>$1,500</strong> 零食與飲料享樂預算，維持零壓力',
        '每月指定日由 AI 柴寶自動檢視進度並提醒是否微調'
      ],
      ltStages: [
        { step: '階段 1｜第 2～6 個月（習慣穩固期）', desc: '先存滿 3 個月緊急預備金，維持每週記帳檢視，確認每月 $6,000 儲蓄節奏可長期負擔。' },
        { step: '階段 2｜第 7～18 個月（認識工具期）', desc: '完成風險屬性與工具認識後，以部分閒置資金嘗試小額定期定額累積（投資具波動風險，不保證獲利）。' },
        { step: '階段 3｜第 19～24 個月（畢業衝刺期）', badge: '🏁 目標 $300,000', desc: '搭配寒暑假打工與獎學金加成，檢視總進度並穩步衝過畢業前第一桶金終點線。' }
      ]
    },
    'travel-japan': {
      id: 'travel-japan',
      theme: 'travel',
      icon: '✈️',
      topTitle: '出國計畫・半年日本自由行',
      kicker: '✈️ 小美的出國旅行馬拉松',
      title: '把想去日本，變成真的出發',
      targetAmount: 60000,
      baseSaved: 12000,
      totalMonths: 6,
      stageLabelLT: '第 2～6 月',
      ltTabLabel: 'AI 複盤後（第 2～6 個月）',
      snackLabel: '☕ 每月日常享樂／聚餐預留金',
      snackSub: '出國前依然保有日常生活品質，不壓縮備用金',
      defaultSnack: 2000,
      defaultSave: 8000,
      incomes: [
        { name: '每月實領薪資', amount: 38000 }
      ],
      expenses: [
        { name: '房租與水電', amount: 11000 },
        { name: '通勤與電信費', amount: 2200 },
        { name: '緊急預備金另存', amount: 4000 }
      ],
      quickExpenses: [
        ['健身房', 1000], ['保險費', 2000], ['串流訂閱', 390], ['孝親費', 3000], ['交通月票', 1200]
      ],
      defaultModules: ['breakdown', 'fx', 'checklist', 'ratio'],
      efBase: 22000,
      efMonths: 3,
      dcaAmt: 3000,
      dcaYrs: 1,
      breakdownTitle: '日本自由行旅費拆解（小美示範）',
      breakdownItems: [
        { name: '機票', amount: 12000 },
        { name: '住宿', amount: 15000 },
        { name: '餐飲與交通', amount: 18000 },
        { name: '景點門票與上網保險', amount: 5000 },
        { name: '購物與旅程緩衝金', amount: 10000 }
      ],
      bonusDefault: 15000,
      bonusPct: 40,
      loanDefault: { principal: 0, rate: 0, term: 12, ongoing: 0, label: '旅行不建議借貸' },
      checks: [
        '旅行專戶與生活緊急預備金完全分開',
        '機票與住宿付款日期已排進月份行事曆',
        '護照效期、旅平險與海外支付設定已確認',
        '旅程緩衝金獨立留存，不提前挪作購物'
      ],
      fxDefault: { currency: 'JPY', foreignAmt: 200000, rate: 0.215, batches: 3 },
      payday: 5,
      ltSummary: '已有 $12,000・月存 $8,000・目標 NT$60,000',
      ltRoutine: [
        '發薪日自動轉存 <strong>$8,000</strong> 至獨立日本旅行專戶',
        '第 3 個月累積達標後先鎖定機票與住宿，避免匯率與票價波動',
        '依匯率提醒分 3 批換匯，保留 $6,000 旅程緩衝金'
      ],
      ltStages: [
        { step: '階段 1｜第 1～2 個月（拆解預算期）', desc: '確認目的地天數與 7 項旅費明細，並與生活緊急預備金分帳存放。' },
        { step: '階段 2｜第 3～4 個月（鎖定機酒期）', badge: '✈️ 預訂里程碑', desc: '累積約 $36,000，先支付機票與住宿並開始分批換匯日圓。' },
        { step: '階段 3｜第 5～6 個月（行前整備期）', badge: '🏁 目標 $60,000', desc: '完成旅平險、海外刷卡通知與行前清單，帶著安心出發。' }
      ]
    },
    'office-car-downpayment': {
      id: 'office-car-downpayment',
      theme: 'office',
      icon: '🚗',
      topTitle: '上班族計畫・2 年購車頭期款',
      kicker: '💼 小雅的上班族買車馬拉松',
      title: '存到買車的第一筆頭期款',
      targetAmount: 250000,
      baseSaved: 0,
      totalMonths: 24,
      stageLabelLT: '第 2～24 月',
      ltTabLabel: 'AI 複盤後（第 2～24 個月）',
      snackLabel: '🍽️ 每月聚餐／休閒享樂預留金',
      snackSub: '保留社交與放鬆額度，2 年存頭期款更穩健',
      defaultSnack: 3000,
      defaultSave: 8500,
      incomes: [
        { name: '月薪實領', amount: 48000 }
      ],
      expenses: [
        { name: '房租與水電', amount: 14000 },
        { name: '日常固定支出與保險', amount: 11500 },
        { name: '緊急預備金另存', amount: 5000 }
      ],
      quickExpenses: [
        ['停車費預估', 3500], ['通勤月票', 1200], ['孝親費', 5000], ['健身房', 1288], ['保險費', 2500]
      ],
      defaultModules: ['breakdown', 'bonus', 'loan', 'checklist', 'autosplit'],
      efBase: 30000,
      efMonths: 6,
      dcaAmt: 5000,
      dcaYrs: 2,
      breakdownTitle: '購車頭期與交車成本拆解',
      breakdownItems: [
        { name: '購車頭期款（車價 80 萬示範）', amount: 250000 },
        { name: '領牌稅費與首年車險', amount: 20000 },
        { name: '隔熱紙／行車紀錄器等必要配備', amount: 10000 }
      ],
      bonusDefault: 50000,
      bonusPct: 50,
      loanDefault: { principal: 550000, rate: 3.0, term: 60, ongoing: 6000, label: '示範車貸與養車壓力測試' },
      checks: [
        '頭期款與交車費用（領牌／保險／配備）分開估算',
        '比較車貸總還款金額（APR）與提前清償條款，不只看月付',
        '把油電、停車、牌照燃料稅與保養折算成每月預留費',
        '生活緊急預備金獨立保留，不拿來補頭期款'
      ],
      fxDefault: { currency: 'USD', foreignAmt: 3000, rate: 32.5, batches: 3 },
      payday: 5,
      ltSummary: '月存 $8,500＋年終提撥 $25,000・目標 NT$250,000',
      ltRoutine: [
        '發薪日自動分帳轉存 <strong>$8,500</strong> 至購車頭期專戶',
        '每年年終獎金固定提撥 <strong>$25,000</strong> 加速推進進度',
        '買車前先試跑 1 個月「車貸月付＋養車費」壓力測試'
      ],
      ltStages: [
        { step: '階段 1｜第 1～6 個月（分帳建置期）', desc: '建立薪轉自動分帳，穩定同時累積購車專戶與生活預備金。' },
        { step: '階段 2｜第 7～18 個月（獎金加速期）', badge: '🚗 達標 50%+', desc: '納入第一筆年終提撥，並提前試算車貸 APR 與每月養車持有成本。' },
        { step: '階段 3｜第 19～24 個月（交車檢核期）', badge: '🏁 目標 $250,000', desc: '確認頭期款與 $30,000 交車雜費到位，從容牽回人生第一台車。' }
      ]
    },
    'engineer-home-downpayment': {
      id: 'engineer-home-downpayment',
      theme: 'engineer',
      icon: '🏠',
      topTitle: '工程師計畫・5 年買房頭期款',
      kicker: '👷 阿豪的工程師買房長跑',
      title: '規劃買房頭期款・建立持續理財',
      targetAmount: 1500000,
      baseSaved: 0,
      totalMonths: 60,
      stageLabelLT: '第 2～60 月',
      ltTabLabel: 'AI 複盤後（第 2～60 個月）',
      snackLabel: '🍻 每月休閒／進修與聚餐預算',
      snackSub: '5 年長跑需要可持續的節奏，保留生活喘息空間',
      defaultSnack: 4000,
      defaultSave: 20000,
      incomes: [
        { name: '月薪實領', amount: 75000 }
      ],
      expenses: [
        { name: '房租與水電管理', amount: 18000 },
        { name: '生活固定支出與孝親', amount: 22000 },
        { name: '既有保險與通勤', amount: 6000 }
      ],
      quickExpenses: [
        ['停車／油資', 4500], ['進修證照費', 3000], ['健檢／保險', 3500], ['孝親費', 8000], ['儲蓄險', 5000]
      ],
      defaultModules: ['breakdown', 'bonus', 'loan', 'emergency', 'checklist'],
      efBase: 45000,
      efMonths: 6,
      dcaAmt: 10000,
      dcaYrs: 5,
      breakdownTitle: '購屋頭期與交屋隱藏成本拆解',
      breakdownItems: [
        { name: '購屋頭期款（總價 750 萬示範）', amount: 1500000 },
        { name: '契稅／代書／仲介與登記規費', amount: 100000 },
        { name: '基本裝潢、家電與搬家預備', amount: 150000 }
      ],
      bonusDefault: 120000,
      bonusPct: 50,
      loanDefault: { principal: 6000000, rate: 2.5, term: 360, ongoing: 3000, label: '示範房貸與管理費壓力測試' },
      checks: [
        '頭期款之外，契稅、代書、裝潢與搬家成本已逐項列計',
        '6 個月生活緊急預備金獨立保留，並依購屋後支出重估',
        '已盤點既有債務，並用升息情境測試房貸月付承受度',
        '實際核貸成數、利率與寬限期後月付已向銀行確認'
      ],
      fxDefault: { currency: 'USD', foreignAmt: 5000, rate: 32.5, batches: 6 },
      payday: 5,
      ltSummary: '月存 $20,000＋年度獎金 $60,000・目標 NT$1,500,000',
      ltRoutine: [
        '每月薪資自動轉存 <strong>$20,000</strong> 至購屋專戶，維持紀律長跑',
        '年度工程／績效獎金提撥 <strong>$60,000</strong>（50%）補強交屋與裝潢金',
        '每年檢視房貸利率情境與 6 個月緊急預備金水位'
      ],
      ltStages: [
        { step: '階段 1｜第 1 年（專戶奠基期）', desc: '建立購屋專戶與 6 個月生活備用金防線，首年累積 $300,000。' },
        { step: '階段 2｜第 2～3 年（中段檢視期）', badge: '🏠 累積 $900,000', desc: '重新檢視目標區域房價、貸款成數與寬限期後月付承受度。' },
        { step: '階段 3｜第 4～5 年（交屋衝刺期）', badge: '🏁 目標 $1,500,000', desc: '頭期款達標並補足裝潢與代書規費，穩健迎接新家鑰匙。' }
      ]
    },
    'custom': {
      id: 'custom',
      isCustom: true,
      theme: 'custom',
      icon: '🧩',
      topTitle: '自訂存錢計畫・自由組裝工作流',
      kicker: '✨ 專屬自訂理財馬拉松',
      title: '我的專屬存錢計畫',
      targetAmount: 100000,
      baseSaved: 0,
      totalMonths: 12,
      stageLabelLT: '第 2～12 月',
      ltTabLabel: 'AI 複盤後（遠期階段）',
      snackLabel: '🧋 每月享樂／彈性預留金（先扣掉）',
      snackSub: '先留一筆固定彈性額度，讓自訂計畫更容易堅持',
      defaultSnack: 2000,
      defaultSave: 6000,
      incomes: [
        { name: '每月主要收入', amount: 40000 }
      ],
      expenses: [
        { name: '房租／居住支出', amount: 12000 },
        { name: '電信與日常固定支出', amount: 3000 }
      ],
      quickExpenses: [
        ['通勤月票', 1200], ['保險費', 2000], ['健身房', 1000], ['水電瓦斯', 1200], ['訂閱服務', 390]
      ],
      defaultModules: ['emergency', 'ratio', 'autosplit'],
      efBase: 20000,
      efMonths: 3,
      dcaAmt: 3000,
      dcaYrs: 2,
      breakdownTitle: '自訂目標費用拆解',
      breakdownItems: [
        { name: '主要目標項目', amount: 80000 },
        { name: '預留緩衝金', amount: 20000 }
      ],
      bonusDefault: 30000,
      bonusPct: 50,
      loanDefault: { principal: 300000, rate: 2.8, term: 36, ongoing: 2000, label: '示範分期／貸款壓力測試' },
      checks: [
        '目標專戶與生活緊急預備金分開管理',
        '設定發薪日自動轉存，減少忘記存錢的風險',
        '每月定期檢視收支與達成進度'
      ],
      fxDefault: { currency: 'JPY', foreignAmt: 150000, rate: 0.215, batches: 3 },
      payday: 5,
      ltSummary: '依你的自訂目標與月存節奏動態調整',
      ltRoutine: [
        '每月固定發薪日自動轉存設定好的月儲蓄金額至專屬目標帳戶',
        '保留固定享樂額度，避免因過度緊縮而中斷計畫',
        '每月由 AI 柴寶自動複盤並依收支變化調整積木參數'
      ],
      ltStages: [
        { step: '階段 1｜第 1～3 個月（建立節奏期）', desc: '跑順收支盤點與自動分帳規則，確認每月儲蓄額度不會壓縮生活。' },
        { step: '階段 2｜中段累積期', badge: '📈 穩定推進', desc: '透過積木追蹤預備金、獎金提撥與檢核清單，保持進度可視化。' },
        { step: '階段 3｜達標衝刺期', badge: '🏁 完成目標', desc: '逐項完成檢核清單並驗收累積成果，開心兌現你的專屬夢想。' }
      ]
    }
  };

  const WORKFLOW_PLANS_KEY = 'sb_marathon_saved_plans_v1';
  const savedWorkflowPlans = {};

  function readWorkflowPlans() {
    const parsed = JSON.parse(localStorage.getItem(WORKFLOW_PLANS_KEY) || '{}');
    return parsed && typeof parsed === 'object' ? { ...parsed } : {};
  }

  try {
    Object.assign(savedWorkflowPlans, readWorkflowPlans());
  } catch (_) {}

  function saveWorkflowPlan(key, record, plans) {
    plans[key] = record;
    localStorage.setItem(WORKFLOW_PLANS_KEY, JSON.stringify(plans));
    Object.keys(savedWorkflowPlans).forEach((k) => { delete savedWorkflowPlans[k]; });
    Object.assign(savedWorkflowPlans, plans);
    if (record.baseId === 'student-first-pot') SB.marathon.studentPlanMonth1 = record;
    window.dispatchEvent(new CustomEvent('sb:marathon-updated', { detail: record }));
  }

  function updateMonthlySavingsTarget(key, amount) {
    if (!Number.isSafeInteger(amount) || amount < 0 || amount % 500 !== 0) return false;
    try {
      const plans = readWorkflowPlans();
      const existing = Object.hasOwn(plans, key) && plans[key];
      if (!existing || typeof existing !== 'object' || amount > monthlySavingsLimit(existing)) return false;
      saveWorkflowPlan(key, { ...existing, monthlySavingsTarget: amount, updatedAt: Date.now() }, plans);
      return true;
    } catch (_) {
      return false;
    }
  }

  function savingsLimit(income, expense, snack) {
    return Math.max(0, Math.floor((income - expense - snack) / 500) * 500);
  }

  function monthlySavingsLimit(plan) {
    const cfg = PLAN_WORKFLOW_CONFIGS[plan.baseId] || PLAN_WORKFLOW_CONFIGS.custom;
    const sum = (rows) => rows.reduce((total, row) => total + Math.max(0, Number(row.amount) || 0), 0);
    const income = sum(plan.incomes?.length ? plan.incomes : cfg.incomes);
    const expense = sum(plan.expenses?.length ? plan.expenses : cfg.expenses);
    const snack = typeof plan.snackBudget === 'number' ? Math.max(0, plan.snackBudget) : cfg.defaultSnack;
    return savingsLimit(income, expense, snack);
  }

  function formatGoalMoney(value) {
    return '$' + Math.round(Number(value) || 0).toLocaleString('en-US');
  }

  function closeGoalPlan() {
    closeStudentPlan();
  }

  function renderSavedGoalPlans(planner) {
    const list = planner.querySelector('.mrp-my-list');
    if (!list) return;
    list.querySelectorAll('[data-saved-goal]').forEach((card) => card.remove());
    Object.values(savedWorkflowPlans).forEach((saved) => {
      if (saved.baseId === 'student-first-pot') return;
      const cfg = PLAN_WORKFLOW_CONFIGS[saved.baseId] || PLAN_WORKFLOW_CONFIGS.custom;
      const card = document.createElement('article');
      card.className = 'mrp-my-card';
      card.dataset.savedGoal = saved.saveKey;
      const revText = saved.aiReviewEnabled ? `下個月 ${saved.aiReviewDayNextMonth} 號 AI 複盤` : '手動複盤';
      const activeCount = Array.isArray(saved.activeModules) ? saved.activeModules.length : 0;
      card.innerHTML = `
        <div class="mrp-my-top">
          <span class="mrp-my-status">● 進行中｜${saved.totalMonths} 個月路線</span>
          <span class="mrp-my-go">目標 ${formatGoalMoney(saved.targetAmount)}</span>
        </div>
        <h3 class="mrp-my-title">${cfg.icon} ${saved.title}</h3>
        <p class="mrp-my-sub">已完成模組化工作流設定，共啟用 ${activeCount} 塊理財積木，隨時可回來調整數字或增減積木。</p>
        <div class="mrp-my-tags">
          <span class="mrp-my-tag">月存 ${formatGoalMoney(saved.monthlySavingsTarget)}</span>
          <span class="mrp-my-tag">${revText}</span>
          <span class="mrp-my-tag">🧩 ${activeCount} 塊積木</span>
        </div>
        <div class="mrp-my-actions">
          <button class="mrp-my-btn mrp-my-btn--view" type="button" data-saved-view="${saved.saveKey}">
            <span>👁️</span><span>查看</span>
          </button>
          <button class="mrp-my-btn mrp-my-btn--edit" type="button" data-saved-edit="${saved.saveKey}">
            <span>✏️</span><span>編輯工作流</span>
          </button>
        </div>`;
      card.querySelector('[data-saved-view]').addEventListener('click', () => {
        openPlanOverview('month1', saved.saveKey);
      });
      card.querySelector('[data-saved-edit]').addEventListener('click', () => {
        openPlanWorkflow(saved.baseId, 'month1', { savedKey: saved.saveKey });
      });
      list.prepend(card);
    });
  }

  function renderGoalSlot() {
    const gslot = document.getElementById('mrp-goal-slot');
    if (!gslot || !SB.ledgerUI || typeof SB.ledgerUI.goalCard !== 'function') return;
    const plan = SB.ledgerUI.activePlan ? SB.ledgerUI.activePlan() : null;
    const card = plan ? SB.ledgerUI.goalCard(plan) : null;
    if (card) gslot.replaceChildren(card);
    else gslot.innerHTML = '';
  }

  if (typeof SB.on === 'function') SB.on('ledger', renderGoalSlot);
  window.addEventListener('sb:marathon-updated', () => {
    const overlay = document.getElementById('mr-planner-view');
    if (overlay) {
      renderSavedGoalPlans(overlay);
      renderStudentPlanTags(overlay);
    }
    renderGoalSlot();
  });

  function renderStudentPlanTags(overlay) {
    const m1 = SB.marathon.studentPlanMonth1 || Object.values(savedWorkflowPlans)
      .find((plan) => plan && plan.baseId === 'student-first-pot');
    if (!m1) return;
    const saveTag = overlay.querySelector('#mrp-my-m1-save');
    const revTag = overlay.querySelector('#mrp-my-m1-review');
    if (saveTag) saveTag.textContent = `月存 ${formatGoalMoney(m1.monthlySavingsTarget)}`;
    if (revTag) revTag.textContent = `下個月 ${m1.aiReviewDayNextMonth || 1} 號 AI 複盤`;
  }

  function openPlanner(referencePlanId) {
    const host = document.getElementById('bk-marathon');
    if (!host) return;
    closeStory();
    let overlay = host.querySelector('#mr-planner-view');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'mr-planner-view';
      overlay.className = 'mrp-overlay';
      overlay.innerHTML = buildPlannerHTML();
      host.appendChild(overlay);
      bindPlannerEvents(overlay);
    }
    overlay.hidden = false;
    renderSavedGoalPlans(overlay);
    renderGoalSlot();
    if (referencePlanId) {
      const tab = overlay.querySelector('[data-mrp-tab="templates"]');
      if (tab) tab.click();
      overlay.querySelectorAll('[data-plan-id]').forEach((card) => {
        const selected = card.getAttribute('data-plan-id') === referencePlanId;
        card.classList.toggle('is-selected', selected);
      });
      const selectedCard = overlay.querySelector('.mrp-card.is-selected');
      if (selectedCard) selectedCard.scrollIntoView({ block: 'nearest' });
    }
    renderStudentPlanTags(overlay);
    const scroller = overlay.querySelector('#mrp-scroll');
    if (scroller && !referencePlanId) scroller.scrollTop = 0;
  }

  function closePlanner() {
    closeGoalPlan();
    const host = document.getElementById('bk-marathon');
    if (!host) return;
    const overlay = host.querySelector('#mr-planner-view');
    if (overlay) overlay.hidden = true;
  }

  function bindPlannerEvents(overlay) {
    const closeBtn = overlay.querySelector('#mrp-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', closePlanner);

    const tabs = Array.from(overlay.querySelectorAll('[data-mrp-tab]'));
    const panelMine = overlay.querySelector('#mrp-panel-mine');
    const panelTemplates = overlay.querySelector('#mrp-panel-templates');
    const topBadge = overlay.querySelector('#mrp-top-badge');
    const scroller = overlay.querySelector('#mrp-scroll');

    function switchTab(name) {
      const isMine = name === 'mine';
      tabs.forEach((t) => {
        const active = t.getAttribute('data-mrp-tab') === name;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (panelMine) panelMine.hidden = !isMine;
      if (panelTemplates) panelTemplates.hidden = isMine;
      if (topBadge) topBadge.hidden = !isMine;
      if (scroller) scroller.scrollTop = 0;
    }

    tabs.forEach((t) => {
      t.addEventListener('click', () => switchTab(t.getAttribute('data-mrp-tab')));
    });

    const addNewBtn = overlay.querySelector('#mrp-add-new-plan');
    if (addNewBtn) {
      addNewBtn.addEventListener('click', () => switchTab('templates'));
    }

    overlay.querySelectorAll('[data-view-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openPlanOverview(btn.getAttribute('data-view-plan') || 'month1');
      });
    });
    overlay.querySelectorAll('[data-edit-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openPlanWorkflow('student-first-pot', btn.getAttribute('data-edit-plan') || 'month1');
      });
    });

    const cards = Array.from(overlay.querySelectorAll('.mrp-card'));
    overlay.querySelectorAll('[data-select-plan]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const planId = btn.getAttribute('data-select-plan');
        const plan = PLAN_TEMPLATES.find((p) => p.id === planId);
        if (!plan) return;
        cards.forEach((c) => c.classList.toggle('is-selected', c.getAttribute('data-plan-id') === planId));
        SB.marathon.selectedPlan = plan;
        openPlanWorkflow(planId, 'month1');
      });
    });

    const createCustomBtn = overlay.querySelector('#mrp-create-custom-plan');
    if (createCustomBtn) {
      createCustomBtn.addEventListener('click', () => {
        openPlanWorkflow('custom', 'month1');
      });
    }

    const aiToggle = overlay.querySelector('#mrp-ai-toggle');
    const aiBox = overlay.querySelector('#mrp-ai-box');
    const aiInput = overlay.querySelector('#mrp-ai-input');
    const aiForm = overlay.querySelector('#mrp-ai-form');
    const aiResult = overlay.querySelector('#mrp-ai-result');
    const aiResTitle = overlay.querySelector('#mrp-ai-res-title');
    const aiResDesc = overlay.querySelector('#mrp-ai-res-desc');
    const aiUseBtn = overlay.querySelector('#mrp-ai-use-btn');

    if (aiToggle && aiBox) {
      aiToggle.addEventListener('click', () => {
        const willOpen = aiBox.hidden;
        aiBox.hidden = !willOpen;
        aiToggle.querySelector('span').textContent = willOpen ? '收合 AI 案例詢問' : '問ＡＩ柴寶';
        if (willOpen && aiInput) {
          setTimeout(() => {
            aiBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 60);
        }
      });
    }

    function showAiSuggestion(query) {
      const clean = (query || '').trim();
      if (!clean) {
        if (typeof SB.toast === 'function') SB.toast('請先輸入你的職業或目標喔！', '💬');
        return;
      }
      if (aiResTitle) aiResTitle.textContent = `專屬參考案例：${clean}`;
      if (aiResDesc) {
        aiResDesc.textContent = '建議先盤點每月固定支出並設立獨立目標專戶，前 30 天建立記帳與自動轉存節奏，待備用金到位後再依個人風險屬性循序評估合適的理財工具。';
      }
      if (aiResult) aiResult.hidden = false;
      SB.marathon.selectedPlan = { id: 'ai-custom', title: clean };
    }

    overlay.querySelectorAll('.mrp-ai-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const q = chip.getAttribute('data-prompt') || chip.textContent;
        if (aiInput) aiInput.value = q;
        showAiSuggestion(q);
      });
    });

    if (aiForm) {
      aiForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showAiSuggestion(aiInput ? aiInput.value : '');
      });
    }

    if (aiUseBtn) {
      aiUseBtn.addEventListener('click', () => {
        const rawTitle = aiResTitle ? aiResTitle.textContent.replace(/^專屬參考案例：/, '').trim() : '';
        openPlanWorkflow('custom', 'month1', { customName: rawTitle || 'AI 客製存錢計畫' });
      });
    }
  }

  function createEditableRowHTML(name, amount, placeholder) {
    const safeName = String(name || '').replace(/"/g, '&quot;');
    const safeAmt = amount === '' || amount === null || amount === undefined ? '' : String(amount);
    return `
      <div class="mrd-row">
        <input class="mrd-item-name" type="text" value="${safeName}" placeholder="${placeholder}" aria-label="項目名稱">
        <div class="mrd-amt-wrap">
          <span class="mrd-nt">$</span>
          <input class="mrd-item-amt" type="number" inputmode="numeric" min="0" step="100" value="${safeAmt}" placeholder="0" aria-label="金額">
        </div>
        <button class="mrd-del-btn" type="button" aria-label="刪除此項目" title="刪除">×</button>
      </div>
    `;
  }

  const WORKFLOW_MODULE_META = [
    { key: 'emergency', label: '緊急預備金設定器' },
    { key: 'ratio', label: '收支佔比圓餅圖' },
    { key: 'dca', label: '定期定額試算積木' },
    { key: 'breakdown', label: '目標費用拆解積木' },
    { key: 'bonus', label: '獎金／額外收入提撥' },
    { key: 'loan', label: '貸款與持有成本測試' },
    { key: 'checklist', label: '行前／購前檢核清單' },
    { key: 'fx', label: '外幣分批換匯積木' },
    { key: 'autosplit', label: '發薪日自動分帳規則' }
  ];

  function buildContextAdsHTML(ctx) {
    const baseId = (ctx && ctx.baseId) || '';
    const title = (ctx && ctx.title) || '';
    const mods = new Set((ctx && Array.isArray(ctx.activeModules)) ? ctx.activeModules : []);
    const travelRe = /出國|日本|旅遊|旅行|留學|機票|歐洲|韓國|旅遊金/;
    const carRe = /買車|購車|車貸|頭期.*車/;
    const homeRe = /買房|購屋|房貸|裝潢|頭期.*房|家門/;
    const loanRe = /買車|購車|買房|購屋|頭期|貸款|學貸|房貸|車貸|分期|裝潢/;

    const isTravel = baseId === 'travel-japan' || travelRe.test(title) || mods.has('fx');
    const isCar = baseId === 'office-car-downpayment' || carRe.test(title);
    const isHome = baseId === 'engineer-home-downpayment' || homeRe.test(title);
    const isLoanGoal = isCar || isHome || loanRe.test(title) || mods.has('loan');

    const ads = [];
    if (isTravel) {
      ads.push({
        theme: 'fx',
        badge: '✈️ 依你的旅行規劃推薦・外匯島',
        ico: '💱',
        title: '出國前先看：外匯島分批換匯與即期匯差',
        desc: '設定匯率到價提醒、分批換匯分散波動，讓每一筆旅費花得更精準。',
        island: 'fx',
        college: 'fx',
        ctaIsland: '前往外匯島 →',
        ctaCourse: '上外匯課'
      });
      ads.push({
        theme: 'insure',
        badge: '✈️ 依你的旅行規劃推薦・保險島',
        ico: '🛡️',
        title: '海外行程安心守護：旅平險與突發醫療檢核',
        desc: '出發前先認識旅平險、班機延誤與海外醫療保障，玩得盡興無後顧之憂。',
        island: 'insure',
        college: 'insure',
        ctaIsland: '前往保險島 →',
        ctaCourse: '上保障課'
      });
    }
    if (isLoanGoal) {
      const loanTitle = isHome
        ? '買房頭期規劃必看：貸款島房貸 APR 與收支比試算'
        : isCar
          ? '買車頭期規劃必看：貸款島車貸 APR 與月付試算'
          : '大額資金規劃必看：貸款島 APR 與負債比試算';
      const loanDesc = isHome
        ? '提前試算房貸利率、總費用年百分率與收支比 35% 紅線，量力規劃理想新家。'
        : isCar
          ? '比較車貸總費用而非只看月付，搭配養車持有成本一起試算更安心。'
          : '先看懂總費用年百分率（APR）與還款壓力，再評估是否需要貸款服務。';
      ads.push({
        theme: 'loan',
        badge: isHome ? '🏠 依你的買房規劃推薦・貸款島' : isCar ? '🚗 依你的買車規劃推薦・貸款島' : '⚖️ 依你的資金規劃推薦・貸款島',
        ico: '⚖️',
        title: loanTitle,
        desc: loanDesc,
        island: 'loan',
        college: 'loan',
        ctaIsland: '前往貸款島試算 →',
        ctaCourse: '上貸款課',
        note: '※ 依責任金融原則提供透明試算與教育資訊，實際核貸條件須依銀行正式 KYC 與授信審核為準。'
      });
    }
    if (ads.length === 0) {
      if (mods.has('dca')) {
        ads.push({
          theme: 'invest',
          badge: '📈 依你的定期定額積木推薦・投資島',
          ico: '🌱',
          title: '定期定額入門：投資島微笑曲線與風險配置',
          desc: '先認識複利紀律與自身風險屬性，再循序了解投資服務（不保證獲利）。',
          island: 'invest',
          college: 'invest',
          ctaIsland: '前往投資島 →',
          ctaCourse: '上投資課'
        });
      }
      ads.push({
        theme: 'savings',
        badge: '🐷 依你的存錢計畫推薦・存款島',
        ico: '🏦',
        title: '專款專用存更快：存款島活存分帳與階梯定存',
        desc: '把夢想專戶與日常開銷分開存放，穩定累積你的目標基金。',
        island: 'savings',
        college: 'savings',
        ctaIsland: '前往存款島 →',
        ctaCourse: '上存錢課'
      });
    }

    return `
      <div class="mrd-ad-head">
        <span class="mrd-ad-head-t">📣 專屬情境推薦服務與課程</span>
        <span class="mrd-ad-head-tag">依計畫目標即時連動</span>
      </div>
      <div class="mrd-ad-list">
        ${ads.map((a) => `
          <article class="mrd-ad-card mrd-ad-card--${a.theme}">
            <div class="mrd-ad-top">
              <div class="mrd-ad-ico">${a.ico}</div>
              <div class="mrd-ad-copy">
                <span class="mrd-ad-badge">${a.badge}</span>
                <h4 class="mrd-ad-title">${a.title}</h4>
                <p class="mrd-ad-desc">${a.desc}</p>
                <div class="mrd-ad-actions">
                  <button class="mrd-ad-btn mrd-ad-btn--solid" type="button" data-ad-island="${a.island}">${a.ctaIsland}</button>
                  <button class="mrd-ad-btn mrd-ad-btn--ghost" type="button" data-ad-college="${a.college}">${a.ctaCourse}</button>
                </div>
                ${a.note ? `<p class="mrd-ad-note">${a.note}</p>` : ''}
              </div>
            </div>
          </article>
        `).join('')}
      </div>
    `;
  }

  function bindContextAdClicks(overlay) {
    if (!overlay || overlay._contextAdsBound) return;
    overlay._contextAdsBound = true;
    overlay.addEventListener('click', (e) => {
      const islBtn = e.target && e.target.closest ? e.target.closest('[data-ad-island]') : null;
      if (islBtn) {
        const island = islBtn.getAttribute('data-ad-island');
        close();
        if (SB.track) SB.track('visit', island, null, { source: 'marathon_context_ad' });
        if (SB.panel && typeof SB.panel.open === 'function') SB.panel.open(island);
        return;
      }
      const colBtn = e.target && e.target.closest ? e.target.closest('[data-ad-college]') : null;
      if (colBtn) {
        const college = colBtn.getAttribute('data-ad-college');
        close();
        if (SB.learn && typeof SB.learn.openUniversity === 'function') SB.learn.openUniversity(college);
      }
    });
  }

  function buildPlanWorkflowHTML(cfg, saved) {
    const titleVal = (saved && saved.title) || cfg.title;
    const targetAmt = (saved && saved.targetAmount) || cfg.targetAmount;
    const totalMonths = (saved && saved.totalMonths) || cfg.totalMonths;
    const incomes = (saved && saved.incomes && saved.incomes.length) ? saved.incomes : cfg.incomes;
    const expenses = (saved && saved.expenses && saved.expenses.length) ? saved.expenses : cfg.expenses;
    const snackVal = (saved && typeof saved.snackBudget === 'number') ? saved.snackBudget : cfg.defaultSnack;
    const saveVal = (saved && typeof saved.monthlySavingsTarget === 'number') ? saved.monthlySavingsTarget : cfg.defaultSave;
    const activeSet = new Set((saved && Array.isArray(saved.activeModules)) ? saved.activeModules : cfg.defaultModules);
    const breakdownItems = (saved && saved.breakdownItems && saved.breakdownItems.length) ? saved.breakdownItems : cfg.breakdownItems;
    const checks = (saved && saved.checks && saved.checks.length)
      ? saved.checks
      : cfg.checks.map((text) => ({ text, done: false }));

    const incomeRows = incomes
      .map((item) => createEditableRowHTML(item.name, item.amount, '例如：薪資、家教、副業'))
      .join('');
    const expenseRows = expenses
      .map((item) => createEditableRowHTML(item.name, item.amount, '例如：房租、通勤、保險'))
      .join('');
    const breakdownRows = breakdownItems
      .map((item) => createEditableRowHTML(item.name, item.amount, '例如：機票、押金、裝潢'))
      .join('');
    const quickChipsHtml = (cfg.quickExpenses || []).map(([name, amt]) =>
      `<button class="mrd-quick-chip" type="button" data-quick-exp="${name}" data-quick-amt="${amt}">＋ ${name}</button>`
    ).join('');
    const trayChipsHtml = WORKFLOW_MODULE_META.map((m) => {
      const on = activeSet.has(m.key);
      return `<button class="mrd-tray-chip${on ? ' is-on' : ''}" type="button" data-mod-toggle="${m.key}">${on ? '✓ ' : '＋ '}${m.label}</button>`;
    }).join('');
    const checkItemsHtml = checks.map((c) => `
      <label class="mrd-check-item${c.done ? ' is-done' : ''}">
        <input type="checkbox" data-wf-check ${c.done ? 'checked' : ''}>
        <span>${String(c.text || '').replace(/</g, '&lt;')}</span>
        <button class="mrd-del-btn" type="button" data-del-check aria-label="刪除此檢核項" title="刪除">×</button>
      </label>
    `).join('');

    const fx = cfg.fxDefault || { currency: 'JPY', foreignAmt: 150000, rate: 0.215, batches: 3 };
    const loan = cfg.loanDefault || { principal: 500000, rate: 3.0, term: 60, ongoing: 3000, label: '示範貸款壓力測試' };
    const heroThemeClass = cfg.theme && cfg.theme !== 'student' ? ` mrd-hero-banner--${cfg.theme}` : '';
    const customMetaHtml = cfg.isCustom ? `
      <div class="mrd-custom-meta">
        <input class="mrd-custom-name-input" id="mrd-custom-name" type="text" maxlength="40" value="${String(titleVal).replace(/"/g, '&quot;')}" placeholder="輸入計畫名稱，例如：歐洲蜜月、留學基金…" aria-label="自訂計畫名稱">
        <div class="mrd-custom-meta-row">
          <label class="mrd-custom-mini">目標金額（NT$）
            <input id="mrd-custom-target" type="number" inputmode="numeric" min="1000" step="1000" value="${targetAmt}">
          </label>
          <label class="mrd-custom-mini">規劃期數（月）
            <input id="mrd-custom-months" type="number" inputmode="numeric" min="1" max="360" step="1" value="${totalMonths}">
          </label>
        </div>
      </div>` : '';

    return `
      <div class="mrs-topbar">
        <button class="mrs-back" id="mrd-close-btn" type="button">
          <span>‹</span><span>返回列表</span>
        </button>
        <div class="mrs-top-title" id="mrd-top-title">${cfg.isCustom ? titleVal : cfg.topTitle}</div>
        <span class="mrs-top-step" id="mrd-top-stage">第 1 個月</span>
      </div>

      <div class="mrd-scroll" id="mrd-scroll">
        <div class="mrd-hero-banner${heroThemeClass}">
          <span class="mrd-hero-kicker">${cfg.kicker}</span>
          <h2 class="mrd-hero-title" id="mrd-hero-title">${titleVal}</h2>
          <p class="mrd-hero-sub" id="mrd-hero-sub">先從第 1 個月開始盤點每月收入與固定大額支出；卡片上所有數字與下方 9 種理財積木都能隨時動態調整。</p>
          ${customMetaHtml}
          <div class="mrd-hero-board" aria-label="計畫即時資訊板">
            <div class="mrd-hero-board-grid">
              <div class="mrd-hb-cell">
                <div class="mrd-hb-k">已進行天數</div>
                <div class="mrd-hb-v" id="mrd-hb-days">第 18 天</div>
              </div>
              <div class="mrd-hb-cell">
                <div class="mrd-hb-k">目標達成率</div>
                <div class="mrd-hb-v" id="mrd-hb-rate">0%</div>
              </div>
            </div>
            <div class="mrd-hb-track">
              <div class="mrd-hb-fill" id="mrd-hb-fill" style="width:0%;"></div>
            </div>
            <div class="mrd-hb-foot">
              <span id="mrd-hb-saved">目前累積約 $0</span>
              <span id="mrd-hb-target">目標 ${formatGoalMoney(targetAmt)}</span>
            </div>
          </div>
        </div>

        <div class="mrd-mode-switch" role="tablist" aria-label="計畫階段檢視">
          <button class="mrd-mode-btn is-active" type="button" data-mrd-mode="month1">第 1 個月（動態設定）</button>
          <button class="mrd-mode-btn" type="button" data-mrd-mode="longterm">${cfg.ltTabLabel}</button>
        </div>

        <!-- Month 1 Card 1: Dynamic Income & Expense Card -->
        <section class="mrd-card" id="mrd-obs-card">
          <button class="mrd-card-toggle" id="mrd-obs-toggle" type="button" aria-expanded="true">
            <div class="mrd-card-head-l">
              <span class="mrd-phase-pill">第 1 個月｜每月可動態調整</span>
              <h3 class="mrd-card-h">盤點每月收入與固定大額支出</h3>
              <div class="mrd-card-preview" id="mrd-obs-preview">點此收合或展開調整內容</div>
            </div>
            <span class="mrd-chevron" aria-hidden="true">⌄</span>
          </button>

          <div class="mrd-card-body">
            <div class="mrd-sec">
              <div class="mrd-sec-head">
                <span class="mrd-sec-title">💰 每月收入</span>
                <span class="mrd-sec-sum" id="mrd-inc-sum">$0</span>
              </div>
              <p class="mrd-edit-hint">可直接點文字修改名稱或金額，也可以刪除或新增一筆收入。</p>
              <div class="mrd-rows" id="mrd-income-list">${incomeRows}</div>
              <button class="mrd-add-btn" id="mrd-add-income" type="button">
                <span>＋</span><span>新增收入欄位</span>
              </button>
            </div>

            <div class="mrd-mini-divider" role="separator">
              <span>固定大額支出</span>
            </div>

            <div class="mrd-sec">
              <div class="mrd-sec-head">
                <span class="mrd-sec-title">📌 固定大額支出費用</span>
                <span class="mrd-sec-sum mrd-sec-sum--exp" id="mrd-exp-sum">$0</span>
              </div>
              <p class="mrd-edit-hint">已預先列出常見固定開銷，可直接改字、改金額、刪除或按「＋」新增。</p>
              <div class="mrd-rows" id="mrd-expense-list">${expenseRows}</div>
              <div class="mrd-quick-row" aria-label="常見固定支出快選">${quickChipsHtml}</div>
              <button class="mrd-add-btn" id="mrd-add-expense" type="button">
                <span>＋</span><span>新增固定支出</span>
              </button>
            </div>

            <div class="mrd-summary" id="mrd-summary">
              <div class="mrd-sum-row">
                <span>每月收入小計</span>
                <strong id="mrd-sum-inc">$0</strong>
              </div>
              <div class="mrd-sum-row">
                <span>固定大額支出小計</span>
                <strong id="mrd-sum-exp">−$0</strong>
              </div>
              <div class="mrd-sum-row mrd-sum-row--net" id="mrd-sum-net-row">
                <span>扣除固定支出後可動用金額</span>
                <strong id="mrd-sum-net">$0</strong>
              </div>
            </div>
          </div>
        </section>

        <div class="mrd-block-conn" aria-hidden="true">
          <span class="mrd-block-conn-line"></span>
          <span class="mrd-block-conn-dot"></span>
        </div>

        <!-- Month 1 Card 2: Interactive Savings vs Daily Living Budget Slider -->
        <section class="mrd-card" id="mrd-budget-card">
          <button class="mrd-card-toggle" id="mrd-budget-toggle" type="button" aria-expanded="true">
            <div class="mrd-card-head-l">
              <span class="mrd-phase-pill">第 1 個月｜互動調整工具</span>
              <h3 class="mrd-card-h">決定每月存多少 × 每天剩多少生活費</h3>
              <div class="mrd-card-preview" id="mrd-budget-preview">點此調整儲蓄節奏</div>
            </div>
            <span class="mrd-chevron" aria-hidden="true">⌄</span>
          </button>

          <div class="mrd-card-body">
            <div class="mrd-snack-box">
              <div class="mrd-snack-l">
                <div class="mrd-snack-t">${cfg.snackLabel}</div>
                <div class="mrd-snack-sub">${cfg.snackSub}</div>
              </div>
              <div class="mrd-amt-wrap">
                <span class="mrd-nt">$</span>
                <input class="mrd-item-amt" id="mrd-snack-input" type="number" inputmode="numeric" min="0" step="100" value="${snackVal}" aria-label="每月享樂預留金">
              </div>
            </div>

            <div class="mrd-dual-kpi">
              <div class="mrd-kpi mrd-kpi--save">
                <div class="mrd-kpi-k">每月預計儲蓄</div>
                <div class="mrd-kpi-v" id="mrd-save-val">${formatGoalMoney(saveVal)}</div>
                <div class="mrd-kpi-u">往右拉存更多</div>
              </div>
              <div class="mrd-kpi mrd-kpi--daily" id="mrd-daily-kpi">
                <div class="mrd-kpi-k">每天可用生活費</div>
                <div class="mrd-kpi-v" id="mrd-daily-val">$0</div>
                <div class="mrd-kpi-u">以每月 30 天試算</div>
              </div>
            </div>

            <div class="mrd-range-wrap">
              <div class="mrd-range-head">
                <span>往左：生活寬鬆</span>
                <span>往右：存錢加速</span>
              </div>
              <input class="mrd-range-input" id="mrd-save-slider" type="range" min="0" max="50000" step="500" value="${saveVal}" aria-label="調整每月儲蓄目標">
              <div class="mrd-range-scale">
                <span>$0</span>
                <span id="mrd-slider-mid">$10,000</span>
                <span id="mrd-slider-max">$20,000</span>
              </div>
              <div class="mrd-pace-bar" id="mrd-pace-bar">🏃 穩健起步中</div>
            </div>
          </div>
        </section>

        <div class="mrd-block-conn" aria-hidden="true">
          <span class="mrd-block-conn-line"></span>
          <span class="mrd-block-conn-dot"></span>
        </div>

        <!-- Month 1 Card 3: Daily Bookkeeping Reminder & Reward Toggles -->
        <section class="mrd-card" id="mrd-remind-card">
          <button class="mrd-card-toggle" id="mrd-remind-toggle" type="button" aria-expanded="true">
            <div class="mrd-card-head-l">
              <span class="mrd-phase-pill">第 1 個月｜每日記帳開關</span>
              <h3 class="mrd-card-h">開啟每日記帳提醒・挑戰連續 1 個月</h3>
              <div class="mrd-card-preview" id="mrd-remind-preview">已開啟每日提醒與 1 個月挑戰</div>
            </div>
            <span class="mrd-chevron" aria-hidden="true">⌄</span>
          </button>

          <div class="mrd-card-body">
            <div class="mrd-switch-list">
              <label class="mrd-switch-item is-on" id="mrd-sw-row-1">
                <div class="mrd-switch-copy">
                  <div class="mrd-switch-t">
                    <span>🔔 每日記帳提醒通知</span>
                    <span class="mrd-coin-tag">每天 21:00</span>
                  </div>
                  <div class="mrd-switch-p">每天發送提醒通知提醒你來記帳，花 30 秒紀錄今日花費</div>
                </div>
                <span class="mrd-switch">
                  <input type="checkbox" id="mrd-sw-remind" ${saved && saved.dailyReminder === false ? '' : 'checked'} aria-label="開啟每日記帳提醒通知">
                  <span class="mrd-switch-track"></span>
                </span>
              </label>

              <label class="mrd-switch-item is-on" id="mrd-sw-row-2">
                <div class="mrd-switch-copy">
                  <div class="mrd-switch-t">
                    <span>📅 連續記帳 1 個月挑戰</span>
                    <span class="mrd-coin-tag">30 天</span>
                  </div>
                  <div class="mrd-switch-p">打開後首頁會顯示連續記帳天數，陪你養成每天記一筆的習慣</div>
                </div>
                <span class="mrd-switch">
                  <input type="checkbox" id="mrd-sw-challenge" ${saved && saved.thirtyDayChallenge === false ? '' : 'checked'} aria-label="參加連續記帳 1 個月挑戰">
                  <span class="mrd-switch-track"></span>
                </span>
              </label>
            </div>

            <div class="mrd-reward-banner is-active" id="mrd-reward-banner">
              🎉 已開啟每日提醒並加入 1 個月挑戰！
            </div>
          </div>
        </section>

        <!-- Custom Modular Tool Tray (9 Blocks) -->
        <div class="mrd-tray" aria-label="自由組裝理財積木庫">
          <div class="mrd-tray-head">
            <span class="mrd-tray-title">🧩 自由組裝理財積木（9 種可選）</span>
            <span class="mrd-tray-sub">點選即可放入或移出工作流</span>
          </div>
          <div class="mrd-tray-chips">${trayChipsHtml}</div>
        </div>

        <!-- Modular Block 1: Emergency Fund Calculator -->
        <div class="mrd-mod-slot" data-mod-slot="emergency"${activeSet.has('emergency') ? '' : ' hidden'}>
          <div class="mrd-block-conn" aria-hidden="true"><span class="mrd-block-conn-line"></span><span class="mrd-block-conn-dot"></span></div>
          <section class="mrd-card" id="mrd-mod-ef-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-ef-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜緊急預備金設定器</span>
                <h3 class="mrd-card-h">鎖定 3～6 個月安全緩衝水位</h3>
                <div class="mrd-card-preview" id="mrd-ef-preview">安全水位計算中</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="mrd-card-body">
              <div class="mrd-snack-box" style="background:#F4F9FF;border-color:#D3E4F8;">
                <div class="mrd-snack-l">
                  <div class="mrd-snack-t" style="color:#164488;">🛡️ 每月必要開銷（房租＋基本生活）</div>
                  <div class="mrd-snack-sub" style="color:#5A6B80;">預設依固定支出估算，可自行調整</div>
                </div>
                <div class="mrd-amt-wrap">
                  <span class="mrd-nt">$</span>
                  <input class="mrd-item-amt" id="mrd-ef-base" type="number" inputmode="numeric" min="0" step="500" value="${cfg.efBase || 15000}" aria-label="每月必要開銷">
                </div>
              </div>
              <div class="mrd-seg-row" role="group" aria-label="選擇緩衝月數">
                ${[3, 4, 5, 6].map((m) => `<button class="mrd-seg-btn${(cfg.efMonths || 3) === m ? ' is-active' : ''}" type="button" data-ef-months="${m}">${m} 個月</button>`).join('')}
              </div>
              <div class="mrd-dual-kpi" style="margin-bottom:0;">
                <div class="mrd-kpi mrd-kpi--save">
                  <div class="mrd-kpi-k">目標安全緩衝水位</div>
                  <div class="mrd-kpi-v" id="mrd-ef-target">$45,000</div>
                  <div class="mrd-kpi-u" id="mrd-ef-months-lbl">3 個月備用金</div>
                </div>
                <div class="mrd-kpi mrd-kpi--daily">
                  <div class="mrd-kpi-k">依目前月存速度</div>
                  <div class="mrd-kpi-v" id="mrd-ef-eta">15 個月</div>
                  <div class="mrd-kpi-u">存滿緊急預備金</div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- Modular Block 2: Spending Ratio Pie Chart -->
        <div class="mrd-mod-slot" data-mod-slot="ratio"${activeSet.has('ratio') ? '' : ' hidden'}>
          <div class="mrd-block-conn" aria-hidden="true"><span class="mrd-block-conn-line"></span><span class="mrd-block-conn-dot"></span></div>
          <section class="mrd-card" id="mrd-mod-ratio-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-ratio-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜收支佔比圓餅圖</span>
                <h3 class="mrd-card-h">即時檢視固定支出・生活費・儲蓄比例</h3>
                <div class="mrd-card-preview" id="mrd-ratio-preview">計算中</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="mrd-card-body">
              <div class="mrd-donut-wrap">
                <div class="mrd-donut" id="mrd-donut">
                  <div class="mrd-donut-hole">
                    <div class="mrd-donut-pct" id="mrd-donut-save-pct">0%</div>
                    <div class="mrd-donut-lbl">儲蓄率</div>
                  </div>
                </div>
                <div class="mrd-legend">
                  <div class="mrd-leg-row"><span class="mrd-leg-l"><span class="mrd-leg-dot" style="background:#2563EB;"></span>固定大額支出</span><strong id="mrd-leg-fixed">0%</strong></div>
                  <div class="mrd-leg-row"><span class="mrd-leg-l"><span class="mrd-leg-dot" style="background:#F59E0B;"></span>生活＋享樂預算</span><strong id="mrd-leg-living">0%</strong></div>
                  <div class="mrd-leg-row"><span class="mrd-leg-l"><span class="mrd-leg-dot" style="background:#16A34A;"></span>每月預計儲蓄</span><strong id="mrd-leg-save">0%</strong></div>
                </div>
              </div>
              <div class="mrd-pace-bar" id="mrd-ratio-alert">✅ 收支比例分析中</div>
            </div>
          </section>
        </div>

        <!-- Modular Block 3: DCA Simulator -->
        <div class="mrd-mod-slot" data-mod-slot="dca"${activeSet.has('dca') ? '' : ' hidden'}>
          <div class="mrd-block-conn" aria-hidden="true"><span class="mrd-block-conn-line"></span><span class="mrd-block-conn-dot"></span></div>
          <section class="mrd-card" id="mrd-mod-dca-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-dca-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜定期定額試算積木</span>
                <h3 class="mrd-card-h">模擬長期紀律投入與複利情境</h3>
                <div class="mrd-card-preview" id="mrd-dca-preview">計算中</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="mrd-card-body">
              <div class="mrd-dca-grid">
                <div class="mrd-dca-field">
                  <label for="mrd-dca-amt">每月投入金額（NT$）</label>
                  <input id="mrd-dca-amt" type="number" inputmode="numeric" min="500" step="500" value="${cfg.dcaAmt || 3000}">
                </div>
                <div class="mrd-dca-field">
                  <label for="mrd-dca-yrs">投入年數（年）</label>
                  <input id="mrd-dca-yrs" type="number" inputmode="numeric" min="1" max="30" step="1" value="${cfg.dcaYrs || 2}">
                </div>
              </div>
              <div class="mrd-seg-row" role="group" aria-label="選擇情境年化假設">
                <button class="mrd-seg-btn" type="button" data-dca-rate="3">保守假設 3%</button>
                <button class="mrd-seg-btn is-active" type="button" data-dca-rate="5">穩健假設 5%</button>
                <button class="mrd-seg-btn" type="button" data-dca-rate="7">積極假設 7%</button>
              </div>
              <div class="mrd-dca-bars">
                <div>
                  <div class="mrd-dca-bar-h"><span>累計投入本金</span><strong id="mrd-dca-principal">$0</strong></div>
                  <div class="mrd-dca-track"><div class="mrd-dca-fill" id="mrd-dca-bar-p" style="width:95%;background:#93C5FD;"></div></div>
                </div>
                <div>
                  <div class="mrd-dca-bar-h"><span>情境試算總額（含複利假設）</span><strong style="color:#15803D;" id="mrd-dca-total">$0</strong></div>
                  <div class="mrd-dca-track"><div class="mrd-dca-fill" id="mrd-dca-bar-t" style="width:100%;background:#16A34A;"></div></div>
                </div>
              </div>
              <p class="mrd-dca-note">※ 以上為定期定額複利教學試算，假設年化報酬率僅供理解複利概念，實際市場具波動與虧損風險，不保證獲利。</p>
            </div>
          </section>
        </div>

        <!-- Modular Block 4: Goal Cost Breakdown -->
        <div class="mrd-mod-slot" data-mod-slot="breakdown"${activeSet.has('breakdown') ? '' : ' hidden'}>
          <div class="mrd-block-conn" aria-hidden="true"><span class="mrd-block-conn-line"></span><span class="mrd-block-conn-dot"></span></div>
          <section class="mrd-card" id="mrd-mod-bd-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-bd-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜目標費用拆解積木</span>
                <h3 class="mrd-card-h">${cfg.breakdownTitle || '目標費用明細拆解'}</h3>
                <div class="mrd-card-preview" id="mrd-bd-preview">明細加總計算中</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="mrd-card-body">
              <p class="mrd-edit-hint">把目標拆成具體細項（包含緩衝金與隱藏成本），可直接改金額或新增項目。</p>
              <div class="mrd-rows" id="mrd-bd-list">${breakdownRows}</div>
              <button class="mrd-add-btn" id="mrd-add-bd" type="button"><span>＋</span><span>新增費用細項</span></button>
              <div class="mrd-summary" style="margin-top:10px;">
                <div class="mrd-sum-row"><span>明細加總（含緩衝／額外成本）</span><strong id="mrd-bd-sum">$0</strong></div>
                <div class="mrd-sum-row mrd-sum-row--net"><span>依目前月存速度預估達成</span><strong id="mrd-bd-eta">計算中</strong></div>
              </div>
            </div>
          </section>
        </div>

        <!-- Modular Block 5: Bonus & Extra Income Booster -->
        <div class="mrd-mod-slot" data-mod-slot="bonus"${activeSet.has('bonus') ? '' : ' hidden'}>
          <div class="mrd-block-conn" aria-hidden="true"><span class="mrd-block-conn-line"></span><span class="mrd-block-conn-dot"></span></div>
          <section class="mrd-card" id="mrd-mod-bonus-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-bonus-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜獎金／額外收入提撥</span>
                <h3 class="mrd-card-h">年終與獎金按比例投入・加速達標</h3>
                <div class="mrd-card-preview" id="mrd-bonus-preview">計算中</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="mrd-card-body">
              <div class="mrd-snack-box" style="background:#FFFBEB;border-color:#FDE68A;">
                <div class="mrd-snack-l">
                  <div class="mrd-snack-t" style="color:#92400E;">🎁 每年預期獎金／額外收入</div>
                  <div class="mrd-snack-sub" style="color:#A16207;">年終、績效獎金、獎學金或兼職進帳</div>
                </div>
                <div class="mrd-amt-wrap">
                  <span class="mrd-nt">$</span>
                  <input class="mrd-item-amt" id="mrd-bonus-amt" type="number" inputmode="numeric" min="0" step="1000" value="${cfg.bonusDefault || 30000}" aria-label="每年獎金金額">
                </div>
              </div>
              <div class="mrd-range-wrap" style="margin-bottom:10px;">
                <div class="mrd-range-head">
                  <span>提撥至目標專戶比例</span>
                  <strong id="mrd-bonus-pct-lbl" style="color:#1D63B8;">${cfg.bonusPct || 50}%</strong>
                </div>
                <input class="mrd-range-input" id="mrd-bonus-pct" type="range" min="10" max="100" step="5" value="${cfg.bonusPct || 50}" aria-label="獎金提撥比例">
              </div>
              <div class="mrd-dual-kpi" style="margin-bottom:0;">
                <div class="mrd-kpi mrd-kpi--save">
                  <div class="mrd-kpi-k">每年額外存入</div>
                  <div class="mrd-kpi-v" id="mrd-bonus-yearly">$0</div>
                  <div class="mrd-kpi-u">保留其餘犒賞自己</div>
                </div>
                <div class="mrd-kpi mrd-kpi--daily">
                  <div class="mrd-kpi-k">預估可提早達標</div>
                  <div class="mrd-kpi-v" id="mrd-bonus-saved-months">0 個月</div>
                  <div class="mrd-kpi-u">依目標金額試算</div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- Modular Block 6: Loan & Holding Cost Stress Test -->
        <div class="mrd-mod-slot" data-mod-slot="loan"${activeSet.has('loan') ? '' : ' hidden'}>
          <div class="mrd-block-conn" aria-hidden="true"><span class="mrd-block-conn-line"></span><span class="mrd-block-conn-dot"></span></div>
          <section class="mrd-card" id="mrd-mod-loan-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-loan-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜貸款與持有成本壓力測試</span>
                <h3 class="mrd-card-h">${loan.label || '示範貸款與每月持有費試算'}</h3>
                <div class="mrd-card-preview" id="mrd-loan-preview">計算中</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="mrd-card-body">
              <div class="mrd-dca-grid">
                <div class="mrd-dca-field">
                  <label for="mrd-loan-principal">預計貸款本金（NT$）</label>
                  <input id="mrd-loan-principal" type="number" inputmode="numeric" min="0" step="10000" value="${loan.principal}">
                </div>
                <div class="mrd-dca-field">
                  <label for="mrd-loan-rate">假設年利率（%）</label>
                  <input id="mrd-loan-rate" type="number" inputmode="decimal" min="0" max="20" step="0.1" value="${loan.rate}">
                </div>
                <div class="mrd-dca-field">
                  <label for="mrd-loan-term">貸款期數（月）</label>
                  <input id="mrd-loan-term" type="number" inputmode="numeric" min="6" max="480" step="6" value="${loan.term}">
                </div>
                <div class="mrd-dca-field">
                  <label for="mrd-loan-ongoing">每月持有費（養車／管理）</label>
                  <input id="mrd-loan-ongoing" type="number" inputmode="numeric" min="0" step="500" value="${loan.ongoing}">
                </div>
              </div>
              <div class="mrd-dual-kpi" style="margin-top:10px;">
                <div class="mrd-kpi mrd-kpi--save">
                  <div class="mrd-kpi-k">每月本息＋持有費</div>
                  <div class="mrd-kpi-v" id="mrd-loan-total-mo">$0</div>
                  <div class="mrd-kpi-u" id="mrd-loan-pmt-sub">本息約 $0</div>
                </div>
                <div class="mrd-kpi mrd-kpi--daily" id="mrd-loan-ratio-kpi">
                  <div class="mrd-kpi-k">佔每月收入比例</div>
                  <div class="mrd-kpi-v" id="mrd-loan-ratio">0%</div>
                  <div class="mrd-kpi-u" id="mrd-loan-int-sub">總利息約 $0</div>
                </div>
              </div>
              <div class="mrd-pace-bar" id="mrd-loan-alert">試算中</div>
              <p class="mrd-dca-note">※ 依責任金融原則，本積木採固定利率本息平均攤還教學試算，利率為假設值，並非銀行報價或核貸承諾。</p>
            </div>
          </section>
        </div>

        <!-- Modular Block 7: Interactive Pre-Action Checklist -->
        <div class="mrd-mod-slot" data-mod-slot="checklist"${activeSet.has('checklist') ? '' : ' hidden'}>
          <div class="mrd-block-conn" aria-hidden="true"><span class="mrd-block-conn-line"></span><span class="mrd-block-conn-dot"></span></div>
          <section class="mrd-card" id="mrd-mod-check-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-check-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜行前／購前檢核清單</span>
                <h3 class="mrd-card-h">出發或做決定前，逐項打勾確認</h3>
                <div class="mrd-card-preview" id="mrd-check-preview">已完成 0 / ${checks.length} 項</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="mrd-card-body">
              <div class="mrd-check-list" id="mrd-check-list">${checkItemsHtml}</div>
              <div class="mrd-check-add">
                <input id="mrd-check-input" type="text" maxlength="60" placeholder="新增自訂檢核項目，例如：辦好旅平險…">
                <button id="mrd-check-add-btn" type="button">＋ 加入</button>
              </div>
            </div>
          </section>
        </div>

        <!-- Modular Block 8: FX Batch Conversion -->
        <div class="mrd-mod-slot" data-mod-slot="fx"${activeSet.has('fx') ? '' : ' hidden'}>
          <div class="mrd-block-conn" aria-hidden="true"><span class="mrd-block-conn-line"></span><span class="mrd-block-conn-dot"></span></div>
          <section class="mrd-card" id="mrd-mod-fx-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-fx-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜外幣分批換匯積木</span>
                <h3 class="mrd-card-h">分批換匯分散匯率波動風險</h3>
                <div class="mrd-card-preview" id="mrd-fx-preview">計算中</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="mrd-card-body">
              <div class="mrd-seg-row" role="group" aria-label="選擇目標外幣">
                <button class="mrd-seg-btn${fx.currency === 'JPY' ? ' is-active' : ''}" type="button" data-fx-ccy="JPY" data-fx-rate="0.215">JPY 日圓</button>
                <button class="mrd-seg-btn${fx.currency === 'USD' ? ' is-active' : ''}" type="button" data-fx-ccy="USD" data-fx-rate="32.5">USD 美元</button>
                <button class="mrd-seg-btn${fx.currency === 'EUR' ? ' is-active' : ''}" type="button" data-fx-ccy="EUR" data-fx-rate="35.0">EUR 歐元</button>
                <button class="mrd-seg-btn${fx.currency === 'KRW' ? ' is-active' : ''}" type="button" data-fx-ccy="KRW" data-fx-rate="0.024">KRW 韓元</button>
              </div>
              <div class="mrd-dca-grid">
                <div class="mrd-dca-field">
                  <label for="mrd-fx-amt">目標外幣金額（<span id="mrd-fx-ccy-lbl">${fx.currency}</span>）</label>
                  <input id="mrd-fx-amt" type="number" inputmode="numeric" min="0" step="1000" value="${fx.foreignAmt}">
                </div>
                <div class="mrd-dca-field">
                  <label for="mrd-fx-rate">參考匯率（台幣／外幣）</label>
                  <input id="mrd-fx-rate" type="number" inputmode="decimal" min="0.001" step="0.005" value="${fx.rate}">
                </div>
              </div>
              <div class="mrd-seg-row" role="group" aria-label="分批次數" style="margin-top:8px;">
                ${[2, 3, 6].map((b) => `<button class="mrd-seg-btn${(fx.batches || 3) === b ? ' is-active' : ''}" type="button" data-fx-batches="${b}">分 ${b} 批換匯</button>`).join('')}
              </div>
              <div class="mrd-dual-kpi" style="margin-bottom:0;">
                <div class="mrd-kpi mrd-kpi--save">
                  <div class="mrd-kpi-k">預估總台幣成本</div>
                  <div class="mrd-kpi-v" id="mrd-fx-twd">$0</div>
                  <div class="mrd-kpi-u">依參考匯率試算</div>
                </div>
                <div class="mrd-kpi mrd-kpi--daily">
                  <div class="mrd-kpi-k">每批換匯建議</div>
                  <div class="mrd-kpi-v" id="mrd-fx-batch">$0</div>
                  <div class="mrd-kpi-u" id="mrd-fx-batch-sub">分 ${fx.batches || 3} 批投入</div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <!-- Modular Block 9: Payday Auto-Split Rule -->
        <div class="mrd-mod-slot" data-mod-slot="autosplit"${activeSet.has('autosplit') ? '' : ' hidden'}>
          <div class="mrd-block-conn" aria-hidden="true"><span class="mrd-block-conn-line"></span><span class="mrd-block-conn-dot"></span></div>
          <section class="mrd-card" id="mrd-mod-split-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-split-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜發薪日自動分帳規則</span>
                <h3 class="mrd-card-h">發薪日「先存再花」三帳戶分流</h3>
                <div class="mrd-card-preview" id="mrd-split-preview">計算中</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="mrd-card-body">
              <div class="mrd-review-row" style="margin-bottom:8px;">
                <label class="mrd-review-label" for="mrd-payday-select" style="color:#142238;">📅 每月發薪／入帳日</label>
                <select class="mrd-review-select" id="mrd-payday-select" style="background:#F8FAFC;color:#142238;border:1px solid #CBD5E1;">
                  ${[1, 5, 10, 15, 25, 28].map((d) => `<option value="${d}"${(cfg.payday || 5) === d ? ' selected' : ''}>每月 ${d} 號自動分帳</option>`).join('')}
                </select>
              </div>
              <div class="mrd-split-bar" aria-hidden="true">
                <div class="mrd-split-seg" id="mrd-split-bar-fixed" style="width:40%;background:#2563EB;"></div>
                <div class="mrd-split-seg" id="mrd-split-bar-save" style="width:20%;background:#16A34A;"></div>
                <div class="mrd-split-seg" id="mrd-split-bar-live" style="width:40%;background:#F59E0B;"></div>
              </div>
              <div class="mrd-split-grid">
                <div class="mrd-split-row"><span>🔵 帳單固定帳戶（房租／水電）</span><strong id="mrd-split-fixed">$0</strong></div>
                <div class="mrd-split-row"><span>🟢 夢想目標專戶（自動先轉存）</span><strong id="mrd-split-save">$0</strong></div>
                <div class="mrd-split-row"><span>🟠 日常生活與享樂帳戶</span><strong id="mrd-split-live">$0</strong></div>
              </div>
            </div>
          </section>
        </div>

        <div class="mrd-block-conn" aria-hidden="true">
          <span class="mrd-block-conn-line"></span>
          <span class="mrd-block-conn-dot"></span>
        </div>

        <!-- Month 1 Card 4: Modular End Block — AI Next-Month Review Date -->
        <section class="mrd-ai-next" id="mrd-ai-review-block" aria-label="AI 下個月複盤積木">
          <div class="mrd-ai-next-top">
            <div class="mrd-ai-next-ico">
              <img src="assets/img/shiba-head.png" alt="AI 柴寶">
            </div>
            <div>
              <span class="mrd-ai-next-badge">🧩 終點積木｜AI 下月複盤</span>
              <h3 class="mrd-ai-next-h">設定 AI 下個月幾號來複盤計畫</h3>
            </div>
          </div>
          <p class="mrd-ai-next-p">
            把這塊積木放上後，第 1 個月的工作流就先停在這裡。等下個月指定日期由 AI 柴寶自動幫你複盤，再依實際進度接上下一階段積木。
          </p>

          <label class="mrd-switch-item" id="mrd-ai-sw-row" style="background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.3);margin-bottom:12px;">
            <div class="mrd-switch-copy">
              <div class="mrd-switch-t" style="color:#ffffff;">
                <span>🔔 開啟下個月 AI 複盤通知</span>
              </div>
              <div class="mrd-switch-p" style="color:rgba(255,255,255,0.86);">打開才會於指定日期通知並啟動 AI 複盤；關閉則不會自動複盤</div>
            </div>
            <span class="mrd-switch">
              <input type="checkbox" id="mrd-sw-ai-review" ${saved && saved.aiReviewEnabled === false ? '' : 'checked'} aria-label="開啟下個月 AI 複盤通知">
              <span class="mrd-switch-track"></span>
            </span>
          </label>

          <div class="mrd-review-box" id="mrd-review-box">
            <div class="mrd-review-row">
              <label class="mrd-review-label" for="mrd-review-day">📅 下個月複盤通知日期</label>
              <select class="mrd-review-select" id="mrd-review-day" aria-label="選擇下個月複盤日期">
                ${Array.from({ length: 28 }, (_, i) => {
                  const d = i + 1;
                  const sel = ((saved && saved.aiReviewDayNextMonth) || 1) === d;
                  return `<option value="${d}"${sel ? ' selected' : ''}>下個月 ${d} 號</option>`;
                }).join('')}
              </select>
            </div>
            <div class="mrd-review-chips" aria-label="常用複盤日期快選">
              <button class="mrd-review-chip is-active" type="button" data-review-day="1">1 號（月初）</button>
              <button class="mrd-review-chip" type="button" data-review-day="5">5 號（發薪日）</button>
              <button class="mrd-review-chip" type="button" data-review-day="15">15 號（月中）</button>
              <button class="mrd-review-chip" type="button" data-review-day="28">28 號（月底）</button>
            </div>
          </div>

          <div class="mrd-ai-next-note" id="mrd-review-summary" style="margin-bottom:0;">
            <span>⏹️</span>
            <span>工作流暫停於此：已開啟複盤通知，下個月 1 號由 AI 柴寶自動複盤</span>
          </div>
        </section>

        <!-- Long-Term AI Plan Block (shown in longterm mode) -->
        <div id="mrd-longterm-wrap" hidden>
          <div class="mrd-block-conn" aria-hidden="true">
            <span class="mrd-block-conn-line"></span>
            <span class="mrd-block-conn-dot"></span>
          </div>

          <section class="mrd-card" id="mrd-longterm-card">
            <button class="mrd-card-toggle" id="mrd-longterm-toggle" type="button" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">${cfg.stageLabelLT}｜AI 已生成遠期目標</span>
                <h3 class="mrd-card-h">每月執行節奏與 3 階段里程碑</h3>
                <div class="mrd-card-preview">${cfg.ltSummary}</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>

            <div class="mrd-card-body">
              <div class="mrd-lt-routine">
                <div class="mrd-lt-routine-t">🔁 每月固定執行節奏（依第 1 個月複盤結果調整）</div>
                <ul class="mrd-lt-routine-ul">
                  ${(cfg.ltRoutine || []).map((li) => `<li>${li}</li>`).join('')}
                </ul>
              </div>

              <div class="mrd-lt-list">
                ${(cfg.ltStages || []).map((st) => `
                  <div class="mrd-lt-item">
                    <div class="mrd-lt-top">
                      <span class="mrd-lt-step">${st.step}</span>
                      ${st.badge ? `<span class="mrd-lt-badge">${st.badge}</span>` : ''}
                    </div>
                    <p class="mrd-lt-desc">${st.desc}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>
        </div>

        <button class="mrd-launch-btn" id="mrd-save-all-btn" type="button" style="margin-top:4px;">
          <span>💾 儲存並加入我的馬拉松</span>
        </button>

        <section class="mrd-ad-section" id="mrd-context-ads" aria-label="專屬情境推薦服務">
          ${buildContextAdsHTML({ baseId: cfg.id, title: titleVal, activeModules: Array.from(activeSet) })}
        </section>

        <p class="mr-disclaimer">以上收支與積木試算僅供個人理財馬拉松規劃使用，資料保留於本機，不代表實際扣款或銀行核貸承諾。</p>
      </div>
    `;
  }

  // 儲存計畫後請使用者明確授權「發薪日自動轉存」：不同意就只記帳估算進度，不會自動轉帳。
  // 已授權同一個計畫、金額也沒變時不再詢問。
  function askAutoSave(opts) {
    if (typeof SB.setAutoSave !== 'function' || typeof SB.modal !== 'function' || !(opts.amount > 0)) return;
    const cur = SB.state.goal && SB.state.goal.auth;
    const same = cur && cur.planKey === opts.planKey;
    if (same && cur.amount === opts.amount && cur.day === opts.day) {
      SB.setAutoSave(opts); // 同步收支數字（不改授權內容）
      return;
    }
    const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    setTimeout(() => SB.modal({
      title: same ? '更新發薪日自動轉存？' : '發薪日先存，要授權嗎？',
      html: `<div class="mr-auth">
        <p class="mr-auth-rule">每月 <b>${opts.day} 號</b>薪水入帳後，從<b>薪轉戶</b>轉存 <b>${money(opts.amount)}</b> 到「${esc(opts.title)}」目標專戶。</p>
        <ul class="mr-auth-list">
          <li>錢在薪水被花掉前就先存好，這一站就算跑完</li>
          <li>隨時可以暫停或調整金額，專戶的錢隨時能轉回</li>
          <li>薪水不夠時不硬扣，只存得起的金額</li>
        </ul>
        <p class="mr-auth-note">概念原型：示範金額，不會真的扣款。專戶型態與規則待和彰化銀行確認。</p>
      </div>`,
      buttons: [
        { label: '先不要，我自己存', cls: 'alt' },
        { label: same ? '更新授權' : '授權自動轉存', cls: 'sun', onClick: () => {
          SB.setAutoSave(opts);
          SB.toast(`已授權：每月 ${opts.day} 號先存 ${money(opts.amount)}`, '🏦');
        } },
      ],
    }), 350);
  }

  // 儲存計畫後，依計畫或自訂目標文字切換 RPG 冒險情境；判斷不出來就請使用者自己選
  function bindQuestScenario(planId, title) {
    if (!SB.quest || typeof SB.setQuestScenario !== 'function') return;
    const sc = SB.quest.scenarioForPlan(planId) || SB.quest.classifyGoal(title);
    const announce = (id) => {
      const s = SB.quest.scenario(id);
      if (s && typeof SB.toast === 'function') {
        setTimeout(() => SB.toast(`已畫出「${s.short}」冒險航線，到地圖看看下一站吧`, '⛵'), 1200);
      }
    };
    if (sc) {
      SB.setQuestScenario(sc, 'marathon');
      announce(sc);
    } else if (SB.questPlayer && typeof SB.questPlayer.pickScenario === 'function') {
      setTimeout(() => SB.questPlayer.pickScenario(() => announce(SB.quest.scenarioId())), 900);
    }
  }

  function openPlanWorkflow(planId, mode, opts) {
    const host = document.getElementById('bk-marathon');
    if (!host) return;
    const baseCfg = PLAN_WORKFLOW_CONFIGS[planId] || PLAN_WORKFLOW_CONFIGS['student-first-pot'];
    const options = opts || {};
    const saveKey = options.savedKey || (baseCfg.isCustom ? `custom-${Date.now()}` : baseCfg.id);
    const existing = savedWorkflowPlans[saveKey] || null;
    const cfg = options.customName
      ? Object.assign({}, baseCfg, { title: options.customName })
      : baseCfg;

    let overlay = host.querySelector('#mr-student-plan');
    if (overlay) overlay.remove();
    overlay = document.createElement('div');
    overlay.id = 'mr-student-plan';
    overlay.className = 'mrd-overlay';
    overlay.innerHTML = buildPlanWorkflowHTML(cfg, existing);
    host.appendChild(overlay);
    bindStudentPlanEvents(overlay, cfg, saveKey);
    overlay.hidden = false;
    if (typeof overlay._setMode === 'function') {
      overlay._setMode(mode === 'longterm' ? 'longterm' : 'month1');
    }
    const scroller = overlay.querySelector('#mrd-scroll');
    if (scroller) scroller.scrollTop = 0;
  }

  function openStudentPlan(mode) {
    openPlanWorkflow('student-first-pot', mode);
  }

  function closeStudentPlan() {
    const host = document.getElementById('bk-marathon');
    if (!host) return;
    const overlay = host.querySelector('#mr-student-plan');
    if (overlay) overlay.hidden = true;
  }

  function buildYearGroupedMatrixHTML(startYear, startMonth, totalMonths, doneCount) {
    const groups = [];
    let curGroup = null;
    for (let idx = 0; idx < totalMonths; idx++) {
      const absMonth = (startMonth - 1) + idx;
      const year = startYear + Math.floor(absMonth / 12);
      const month = (absMonth % 12) + 1;
      if (!curGroup || curGroup.year !== year) {
        curGroup = { year, items: [] };
        groups.push(curGroup);
      }
      const state = idx < doneCount ? 'done' : (idx === doneCount ? 'curr' : 'todo');
      curGroup.items.push({ year, month, idx, state });
    }
    return groups.map((g) => `
      <div class="mrv-year-group">
        <div class="mrv-year-div">
          <span class="mrv-year-tag">${g.year} 年</span>
        </div>
        <div class="mrv-matrix-grid">
          ${g.items.map((it) => {
            const cls = it.state === 'done' ? 'mrv-mcell--done' : (it.state === 'curr' ? 'mrv-mcell--curr is-focus' : 'mrv-mcell--todo');
            return `<button class="mrv-mcell ${cls}" type="button" data-ym="${it.year}年${it.month}月" data-mstate="${it.state}"><span>${it.month}月</span></button>`;
          }).join('')}
        </div>
      </div>
    `).join('');
  }

  function openPlanOverview(mode, saveKey) {
    const host = document.getElementById('bk-marathon');
    if (!host) return;
    const isLT = mode === 'longterm';
    const saved = saveKey ? savedWorkflowPlans[saveKey] : null;
    const baseId = (saved && saved.baseId) || 'student-first-pot';
    const cfg = PLAN_WORKFLOW_CONFIGS[baseId] || PLAN_WORKFLOW_CONFIGS['student-first-pot'];
    const m1 = saved || SB.marathon.studentPlanMonth1 || {};
    const planTitle = (saved && saved.title) || cfg.title;
    const targetAmt = (saved && saved.targetAmount) || cfg.targetAmount || 300000;
    const totalMonths = (saved && saved.totalMonths) || cfg.totalMonths || 24;
    const saveAmt = saved
      ? (saved.monthlySavingsTarget ?? cfg.defaultSave)
      : (isLT ? 6000 : (m1.monthlySavingsTarget ?? 3000));
    const snackAmt = m1.snackBudget ?? cfg.defaultSnack ?? 1500;
    const reviewDay = m1.aiReviewDayNextMonth ?? 1;
    const activeMods = Array.isArray(m1.activeModules) ? m1.activeModules : (cfg.defaultModules || []);
    const days = isLT ? 45 : 18;
    const rate = isLT ? 95 : 92;
    const remainDays = Math.max(0, totalMonths * 30 - days);
    const fmtN = (n) => '$' + Math.round(n).toLocaleString('en-US');
    const heroThemeClass = cfg.theme && cfg.theme !== 'student' ? ` mrd-hero-banner--${cfg.theme}` : '';
    const modLabelMap = Object.fromEntries(WORKFLOW_MODULE_META.map((m) => [m.key, m.label]));

    let overlay = host.querySelector('#mr-plan-overview');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'mr-plan-overview';
      overlay.className = 'mrd-overlay';
      host.appendChild(overlay);
    }
    overlay.innerHTML = `
      <div class="mrs-topbar">
        <button class="mrs-back" id="mrv-close-btn" type="button">
          <span>‹</span><span>我的馬拉松</span>
        </button>
        <div class="mrs-top-title">查看計畫總覽</div>
        <span class="mrs-top-step">唯讀檢視</span>
      </div>

      <div class="mrd-scroll">
        <div class="mrd-hero-banner${heroThemeClass}">
          <span class="mrd-hero-kicker">${isLT ? `✨ AI 已複盤｜${cfg.stageLabelLT || '遠期階段'}` : `${cfg.icon} 第 1 個月起步`}</span>
          <h2 class="mrd-hero-title">${planTitle}</h2>
          <p class="mrd-hero-sub">目前為唯讀查看模式，讓你一眼掌握進行天數、目標達標率與距離達成剩餘天數。</p>
          <div class="mrd-hero-board">
            <div class="mrd-hero-board-grid" style="grid-template-columns:repeat(3,1fr);gap:6px;">
              <div class="mrd-hb-cell">
                <div class="mrd-hb-k">持續進行</div>
                <div class="mrd-hb-v">${days} 天</div>
              </div>
              <div class="mrd-hb-cell">
                <div class="mrd-hb-k">目標達標率</div>
                <div class="mrd-hb-v">${rate}%</div>
              </div>
              <div class="mrd-hb-cell">
                <div class="mrd-hb-k">距離達成還剩</div>
                <div class="mrd-hb-v">${remainDays} 天</div>
              </div>
            </div>
            <div class="mrd-hb-track">
              <div class="mrd-hb-fill" style="width:${rate}%;"></div>
            </div>
            <div class="mrd-hb-foot">
              <span>遵循計畫達標率 ${rate}%</span>
              <span>目標 ${fmtN(targetAmt)}</span>
            </div>
          </div>
        </div>

        <section class="mrv-card">
          <h3 class="mrv-h"><span>📊 目前設定摘要</span></h3>
          <div class="mrv-row"><span>每月預計儲蓄目標</span><strong>${fmtN(saveAmt)} / 月</strong></div>
          <div class="mrv-row"><span>每月零食／飲料預留金</span><strong>${fmtN(snackAmt)} / 月</strong></div>
          <div class="mrv-row"><span>每日記帳提醒與 30 天挑戰</span><strong>${m1.dailyReminder === false ? '未開啟' : '已開啟'}</strong></div>
          <div class="mrv-row"><span>AI 下個月自動複盤日</span><strong>下個月 ${reviewDay} 號</strong></div>
        </section>

        <section class="mrv-card" aria-label="每月達標矩陣">
          <h3 class="mrv-h">
            <span>🟩 每月目標達標矩陣（30 個月）</span>
            <span style="font-size:11.5px;color:#15803D;font-weight:800;">${isLT ? '已達成 1 個月' : '第 1 個月進行中'}</span>
          </h3>
          <div class="mrv-matrix-legend">
            <span class="mrv-leg-box"><span class="mrv-leg-sq" style="background:#22C55E;"></span>已達成</span>
            <span class="mrv-leg-box"><span class="mrv-leg-sq" style="background:#DBEAFE;border:1px solid #3B82F6;"></span>本月進行中</span>
            <span class="mrv-leg-box"><span class="mrv-leg-sq" style="background:#EDF3FA;"></span>尚未開始</span>
          </div>
          <div id="mrv-matrix-grid">
            ${buildYearGroupedMatrixHTML(2026, 12, 30, isLT ? 1 : 0)}
          </div>
          <div class="mrv-matrix-tip" id="mrv-matrix-tip">${isLT ? '2026年12月 ✅ 已達成目標（亮綠燈）｜點選各月份方塊查看收支圓餅圖' : '2026年12月 🔵 本月進行中｜點選各月份方塊查看即時收支圓餅圖'}</div>

          <!-- Per-Month Real-time Spending Ratio Pie Chart -->
          <div style="margin-top:12px;padding-top:12px;border-top:1px dashed #DCE7F5;" id="mrv-month-pie-wrap">
            <div class="mrd-sec-head" style="margin-bottom:4px;">
              <span class="mrd-sec-title" id="mrv-mp-title">🥧 ${isLT ? '2027年1月' : '2026年12月'} 收支即時監視圓餅圖</span>
              <span class="mrd-sec-sum" id="mrv-mp-status">${isLT ? '本月進行中' : '即時監視中'}</span>
            </div>
            <div class="mrd-donut-wrap">
              <div class="mrd-donut" id="mrv-mp-donut">
                <div class="mrd-donut-hole">
                  <div class="mrd-donut-pct" id="mrv-mp-center-pct">12%</div>
                  <div class="mrd-donut-lbl" id="mrv-mp-center-lbl">儲蓄率</div>
                </div>
              </div>
              <div class="mrd-legend">
                <div class="mrd-leg-row">
                  <span class="mrd-leg-l"><span class="mrd-leg-dot" style="background:#2563EB;"></span>固定支出</span>
                  <strong id="mrv-mp-fixed">36% ($8,889)</strong>
                </div>
                <div class="mrd-leg-row">
                  <span class="mrd-leg-l"><span class="mrd-leg-dot" style="background:#F59E0B;"></span>生活費（含零食）</span>
                  <strong id="mrv-mp-living">52% ($13,111)</strong>
                </div>
                <div class="mrd-leg-row">
                  <span class="mrd-leg-l"><span class="mrd-leg-dot" style="background:#16A34A;"></span>當月儲蓄</span>
                  <strong id="mrv-mp-save">12% ($3,000)</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="mrv-card">
          <h3 class="mrv-h"><span>🧩 已放入工作流的積木</span></h3>
          <div class="mrv-pill-list">
            <span class="mrv-pill">① 動態收支盤點</span>
            <span class="mrv-pill">② 儲蓄 × 日生活費拉桿</span>
            <span class="mrv-pill">③ 每日記帳提醒開關</span>
            ${activeMods.map((k) => `<span class="mrv-pill">🧩 ${modLabelMap[k] || k}</span>`).join('')}
            <span class="mrv-pill">⏹️ AI 下月 ${reviewDay} 號複盤積木</span>
          </div>
        </section>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
          <button class="mrd-launch-btn" id="mrv-chat-ai" type="button" style="height:46px;font-size:13.5px;background:linear-gradient(135deg,#163E7A 0%,#2670CC 100%);box-shadow:0 8px 18px rgba(22,62,122,0.24);">
            <span>💬 與 AI 柴寶對話</span>
          </button>
          <button class="mrp-cta-btn" id="mrv-go-edit" type="button" style="height:46px;border-radius:999px;font-size:13.5px;">
            <span>✏️ 編輯工作流</span>
          </button>
        </div>

        <div class="mrp-ai-card" id="mrv-ai-chat-box" hidden style="margin-bottom:12px;">
          <div class="mrp-ai-top" style="margin-bottom:8px;">
            <div class="mrp-ai-avatar" style="width:42px;height:42px;">
              <img src="assets/img/shiba-head.png" alt="AI 柴寶" style="width:36px;height:36px;">
            </div>
            <div>
              <span class="mrp-ai-badge">💬 AI 柴寶隨行顧問</span>
              <h4 class="mrp-ai-title" style="font-size:14.5px;">想討論目前進度或調整計畫嗎？</h4>
            </div>
          </div>
          <div class="mrp-ai-prompts">
            <button class="mrp-ai-chip" type="button" data-mrv-ask="幫我分析這個月的固定支出與生活費比例">分析本月收支比例</button>
            <button class="mrp-ai-chip" type="button" data-mrv-ask="如果下個月想多存 $1,000，每天生活費會變多少？">想多存 $1,000</button>
            <button class="mrp-ai-chip" type="button" data-mrv-ask="提早幫我做一次 AI 複盤建議">提前進行 AI 複盤</button>
          </div>
          <form class="mrp-ai-form" id="mrv-ai-form">
            <input class="mrp-ai-input" id="mrv-ai-input" type="text" placeholder="輸入你想問 AI 柴寶的問題…" maxlength="60" aria-label="詢問 AI 柴寶">
            <button class="mrp-ai-submit" type="submit">送出</button>
          </form>
          <div class="mrp-ai-result" id="mrv-ai-reply" hidden>
            <div class="mrp-ai-res-k">AI 柴寶回覆（理財規劃輔助）</div>
            <p class="mrp-ai-res-p" id="mrv-ai-reply-text" style="margin-bottom:0;"></p>
          </div>
        </div>

        <section class="mrd-ad-section" id="mrv-context-ads" aria-label="專屬情境推薦服務">
          ${buildContextAdsHTML({ baseId, title: planTitle, activeModules: activeMods })}
        </section>
      </div>
    `;
    overlay.hidden = false;
    bindContextAdClicks(overlay);
    const mTip = overlay.querySelector('#mrv-matrix-tip');
    const mCells = Array.from(overlay.querySelectorAll('.mrv-mcell'));
    const mpTitle = overlay.querySelector('#mrv-mp-title');
    const mpStatus = overlay.querySelector('#mrv-mp-status');
    const mpDonut = overlay.querySelector('#mrv-mp-donut');
    const mpCenterPct = overlay.querySelector('#mrv-mp-center-pct');
    const mpFixed = overlay.querySelector('#mrv-mp-fixed');
    const mpLiving = overlay.querySelector('#mrv-mp-living');
    const mpSave = overlay.querySelector('#mrv-mp-save');

    function renderMonthPie(ymLabel, state) {
      const inc = 25000;
      const fixedAmt = 8889;
      let monthSave = saveAmt;
      if (state === 'done') monthSave = Math.max(saveAmt, 6000);
      else if (state === 'todo') monthSave = isLT ? 6000 : saveAmt;
      const livingAmt = Math.max(0, inc - fixedAmt - monthSave);

      const pFixed = Math.min(100, Math.round((fixedAmt / inc) * 100));
      const pSave = Math.min(100 - pFixed, Math.round((monthSave / inc) * 100));
      const pLiving = Math.max(0, 100 - pFixed - pSave);

      if (mpTitle) mpTitle.textContent = `🥧 ${ymLabel} 收支即時監視圓餅圖`;
      if (mpStatus) {
        mpStatus.textContent = state === 'done' ? '✅ 已達標' : (state === 'curr' ? '🔵 即時監視中' : '🗓️ 預計配置');
      }
      if (mpDonut) {
        mpDonut.style.background = `conic-gradient(#2563EB 0% ${pFixed}%, #F59E0B ${pFixed}% ${pFixed + pLiving}%, #16A34A ${pFixed + pLiving}% 100%)`;
        mpDonut.style.opacity = state === 'todo' ? '0.72' : '1';
      }
      if (mpCenterPct) mpCenterPct.textContent = `${pSave}%`;
      if (mpFixed) mpFixed.textContent = `${pFixed}% (${fmtN(fixedAmt)})`;
      if (mpLiving) mpLiving.textContent = `${pLiving}% (${fmtN(livingAmt)})`;
      if (mpSave) mpSave.textContent = `${pSave}% (${fmtN(monthSave)})`;
    }

    const defaultYM = isLT ? '2027年1月' : '2026年12月';
    renderMonthPie(defaultYM, 'curr');

    mCells.forEach((cell) => {
      cell.addEventListener('click', () => {
        mCells.forEach((c) => c.classList.toggle('is-focus', c === cell));
        const ym = cell.getAttribute('data-ym') || '2026年12月';
        const st = cell.getAttribute('data-mstate');
        renderMonthPie(ym, st);
        if (!mTip) return;
        if (st === 'done') {
          mTip.textContent = `${ym}｜🟩 已達成當月儲蓄目標，成功點亮綠色方塊！`;
        } else if (st === 'curr') {
          mTip.textContent = `${ym}｜🔵 本月進行中（目前達標率 ${rate}%），月底達標即變綠色`;
        } else {
          mTip.textContent = `${ym}｜⬜ 尚未開始，目前顯示該月預計收支配置`;
        }
      });
    });
    const cBtn = overlay.querySelector('#mrv-close-btn');
    if (cBtn) cBtn.addEventListener('click', closePlanOverview);
    const eBtn = overlay.querySelector('#mrv-go-edit');
    if (eBtn) {
      eBtn.addEventListener('click', () => {
        closePlanOverview();
        openPlanWorkflow(baseId, isLT ? 'longterm' : 'month1', saveKey ? { savedKey: saveKey } : undefined);
      });
    }

    const chatBtn = overlay.querySelector('#mrv-chat-ai');
    const chatBox = overlay.querySelector('#mrv-ai-chat-box');
    const chatForm = overlay.querySelector('#mrv-ai-form');
    const chatInput = overlay.querySelector('#mrv-ai-input');
    const chatReply = overlay.querySelector('#mrv-ai-reply');
    const chatReplyText = overlay.querySelector('#mrv-ai-reply-text');

    if (chatBtn && chatBox) {
      chatBtn.addEventListener('click', () => {
        const willOpen = chatBox.hidden;
        chatBox.hidden = !willOpen;
        if (willOpen) {
          setTimeout(() => chatBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
        }
      });
    }
    function replyAiChat(q) {
      const clean = (q || '').trim();
      if (!clean) return;
      if (chatReplyText) {
        if (clean.includes('1,000') || clean.includes('1000') || clean.includes('多存')) {
          chatReplyText.textContent = `如果你下個月多存 $1,000（調整為 ${fmtN(saveAmt + 1000)}／月），平均每天生活費只會微降約 $33，仍在舒適區內！可以點「編輯工作流」直接拉動滑桿試算。`;
        } else if (clean.includes('複盤')) {
          chatReplyText.textContent = `目前你的目標達標率為 ${rate}%，固定支出控制得不錯！建議先維持現有節奏，下個月 ${reviewDay} 號我會依完整 30 天紀錄再幫你做詳細複盤。`;
        } else {
          chatReplyText.textContent = `關於「${clean}」：以你目前月存 ${fmtN(saveAmt)}、零食預算 ${fmtN(snackAmt)} 的配置來看，收支結構很穩健，隨時可點右側「編輯工作流」動態微調數字喔！`;
        }
      }
      if (chatReply) chatReply.hidden = false;
    }
    overlay.querySelectorAll('[data-mrv-ask]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const q = chip.getAttribute('data-mrv-ask') || chip.textContent;
        if (chatInput) chatInput.value = q;
        replyAiChat(q);
      });
    });
    if (chatForm) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        replyAiChat(chatInput ? chatInput.value : '');
      });
    }
  }

  function closePlanOverview() {
    const host = document.getElementById('bk-marathon');
    if (!host) return;
    const overlay = host.querySelector('#mr-plan-overview');
    if (overlay) overlay.hidden = true;
  }

  function bindStudentPlanEvents(overlay, cfgArg, saveKeyArg) {
    const cfg = cfgArg || PLAN_WORKFLOW_CONFIGS['student-first-pot'];
    const saveKey = saveKeyArg || cfg.id;
    const closeBtn = overlay.querySelector('#mrd-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeStudentPlan);

    const modeBtns = Array.from(overlay.querySelectorAll('[data-mrd-mode]'));
    const ltWrap = overlay.querySelector('#mrd-longterm-wrap');
    const ltCard = overlay.querySelector('#mrd-longterm-card');
    const ltToggle = overlay.querySelector('#mrd-longterm-toggle');
    const topTitleEl = overlay.querySelector('#mrd-top-title');
    const heroTitleEl = overlay.querySelector('#mrd-hero-title');
    const topStage = overlay.querySelector('#mrd-top-stage');
    const heroSub = overlay.querySelector('#mrd-hero-sub');
    const hbDaysEl = overlay.querySelector('#mrd-hb-days');
    const hbRateEl = overlay.querySelector('#mrd-hb-rate');
    const hbFillEl = overlay.querySelector('#mrd-hb-fill');
    const hbSavedEl = overlay.querySelector('#mrd-hb-saved');
    const hbTargetEl = overlay.querySelector('#mrd-hb-target');
    const customNameInput = overlay.querySelector('#mrd-custom-name');
    const customTargetInput = overlay.querySelector('#mrd-custom-target');
    const customMonthsInput = overlay.querySelector('#mrd-custom-months');
    let currentMode = 'month1';

    function getTargetAmount() {
      if (customTargetInput) {
        const v = Number(customTargetInput.value);
        if (Number.isFinite(v) && v >= 1000) return v;
      }
      return cfg.targetAmount || 100000;
    }

    function getTotalMonths() {
      if (customMonthsInput) {
        const v = Number(customMonthsInput.value);
        if (Number.isFinite(v) && v >= 1) return Math.min(360, Math.round(v));
      }
      return cfg.totalMonths || 12;
    }

    function syncHeroBoard(saveTarget) {
      const days = currentMode === 'longterm' ? 45 : 18;
      const baseSaved = cfg.baseSaved || 0;
      const targetAmt = getTargetAmount();
      const monthly = typeof saveTarget === 'number' ? saveTarget : (saveSlider ? Number(saveSlider.value) : (cfg.defaultSave || 3000));
      const accumulated = Math.round(baseSaved + (monthly * (days / 30)));
      const rate = Math.min(100, Math.max(0, Math.round((accumulated / Math.max(1, targetAmt)) * 100)));
      if (hbDaysEl) hbDaysEl.textContent = `第 ${days} 天`;
      if (hbRateEl) hbRateEl.textContent = `${rate}%`;
      if (hbFillEl) hbFillEl.style.width = `${rate}%`;
      if (hbSavedEl) hbSavedEl.textContent = `目前累積約 $${accumulated.toLocaleString('en-US')}`;
      if (hbTargetEl) hbTargetEl.textContent = `目標 $${Math.round(targetAmt).toLocaleString('en-US')}`;
    }

    if (customNameInput) {
      customNameInput.addEventListener('input', () => {
        const v = customNameInput.value.trim() || '我的專屬存錢計畫';
        if (heroTitleEl) heroTitleEl.textContent = v;
        if (topTitleEl) topTitleEl.textContent = v;
        syncContextAds();
      });
    }

    const contextAdsEl = overlay.querySelector('#mrd-context-ads');
    function syncContextAds() {
      if (!contextAdsEl) return;
      const curTitle = customNameInput ? (customNameInput.value.trim() || cfg.title) : cfg.title;
      const curMods = Array.from(overlay.querySelectorAll('[data-mod-slot]'))
        .filter((slot) => !slot.hidden)
        .map((slot) => slot.getAttribute('data-mod-slot'));
      contextAdsEl.innerHTML = buildContextAdsHTML({ baseId: cfg.id, title: curTitle, activeModules: curMods });
    }
    bindContextAdClicks(overlay);
    if (customTargetInput) customTargetInput.addEventListener('input', () => { syncHeroBoard(); syncModBlocks(); });
    if (customMonthsInput) customMonthsInput.addEventListener('input', () => { syncHeroBoard(); syncModBlocks(); });

    function setMode(mode) {
      currentMode = mode === 'longterm' ? 'longterm' : 'month1';
      const isLT = currentMode === 'longterm';
      modeBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-mrd-mode') === currentMode));
      if (ltWrap) ltWrap.hidden = !isLT;
      if (topStage) topStage.textContent = isLT ? (cfg.stageLabelLT || `第 2～${getTotalMonths()} 月`) : '第 1 個月';
      if (heroSub) {
        heroSub.textContent = isLT
          ? `已完成第 1 個月複盤！AI 柴寶已為你展開後續每月執行節奏與階段里程碑，所有數字仍可隨時動態調整。`
          : '先從第 1 個月開始盤點每月收入與固定大額支出；卡片上所有數字與下方 9 種理財積木都能隨時動態調整。';
      }
      syncHeroBoard();
      if (isLT && ltWrap) {
        setTimeout(() => ltWrap.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      }
    }
    overlay._setMode = setMode;
    modeBtns.forEach((b) => {
      b.addEventListener('click', () => setMode(b.getAttribute('data-mrd-mode')));
    });
    if (ltToggle && ltCard) {
      ltToggle.addEventListener('click', () => {
        const collapsed = ltCard.classList.toggle('is-collapsed');
        ltToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      });
    }

    const card = overlay.querySelector('#mrd-obs-card');
    const toggleBtn = overlay.querySelector('#mrd-obs-toggle');
    const previewEl = overlay.querySelector('#mrd-obs-preview');
    const incomeList = overlay.querySelector('#mrd-income-list');
    const expenseList = overlay.querySelector('#mrd-expense-list');
    const addIncomeBtn = overlay.querySelector('#mrd-add-income');
    const addExpenseBtn = overlay.querySelector('#mrd-add-expense');

    const incSumEl = overlay.querySelector('#mrd-inc-sum');
    const expSumEl = overlay.querySelector('#mrd-exp-sum');
    const sumIncEl = overlay.querySelector('#mrd-sum-inc');
    const sumExpEl = overlay.querySelector('#mrd-sum-exp');
    const sumNetEl = overlay.querySelector('#mrd-sum-net');
    const sumNetRow = overlay.querySelector('#mrd-sum-net-row');

    const budgetCard = overlay.querySelector('#mrd-budget-card');
    const budgetToggle = overlay.querySelector('#mrd-budget-toggle');
    const budgetPreview = overlay.querySelector('#mrd-budget-preview');
    const snackInput = overlay.querySelector('#mrd-snack-input');
    const saveSlider = overlay.querySelector('#mrd-save-slider');
    const saveValEl = overlay.querySelector('#mrd-save-val');
    const dailyValEl = overlay.querySelector('#mrd-daily-val');
    const dailyKpiEl = overlay.querySelector('#mrd-daily-kpi');
    const sliderMidEl = overlay.querySelector('#mrd-slider-mid');
    const sliderMaxEl = overlay.querySelector('#mrd-slider-max');
    const paceBarEl = overlay.querySelector('#mrd-pace-bar');

    const fmt = (n) => '$' + Math.abs(Math.round(n)).toLocaleString('en-US');

    function recalc() {
      const sumContainer = (container) => {
        if (!container) return 0;
        return Array.from(container.querySelectorAll('.mrd-item-amt')).reduce((acc, inp) => {
          const v = Number(inp.value);
          return acc + (Number.isFinite(v) && v > 0 ? v : 0);
        }, 0);
      };
      const inc = sumContainer(incomeList);
      const exp = sumContainer(expenseList);
      const net = inc - exp;

      if (incSumEl) incSumEl.textContent = fmt(inc);
      if (expSumEl) expSumEl.textContent = fmt(exp);
      if (sumIncEl) sumIncEl.textContent = fmt(inc);
      if (sumExpEl) sumExpEl.textContent = '−' + fmt(exp);
      if (sumNetEl) sumNetEl.textContent = (net < 0 ? '−' : '') + fmt(net);
      if (sumNetRow) sumNetRow.classList.toggle('is-neg', net < 0);
      if (previewEl) {
        previewEl.textContent = `月收 ${fmt(inc)}・固定支出 ${fmt(exp)}・可動用 ${(net < 0 ? '−' : '') + fmt(net)}`;
      }

      // Sync Card 2: Deduct snack budget first, then balance monthly savings vs daily living budget
      const snackRaw = snackInput ? Number(snackInput.value) : 0;
      const snack = Number.isFinite(snackRaw) && snackRaw > 0 ? snackRaw : 0;
      const afterSnack = net - snack;
      const maxSave = savingsLimit(inc, exp, snack);

      if (saveSlider) {
        saveSlider.max = String(maxSave);
        if (Number(saveSlider.value) > maxSave) {
          saveSlider.value = String(maxSave);
        }
      }
      const saveTarget = saveSlider ? Number(saveSlider.value) : 0;
      const livingMonthly = afterSnack - saveTarget;
      const daily = Math.floor(livingMonthly / 30);

      if (saveValEl) saveValEl.textContent = fmt(saveTarget);
      if (dailyValEl) dailyValEl.textContent = (daily < 0 ? '−' : '') + fmt(daily);
      if (sliderMidEl) sliderMidEl.textContent = fmt(Math.round(maxSave / 2));
      if (sliderMaxEl) sliderMaxEl.textContent = fmt(maxSave);
      if (budgetPreview) {
        budgetPreview.textContent = `零食金 ${fmt(snack)}・月存 ${fmt(saveTarget)}・每日生活費 ${(daily < 0 ? '−' : '') + fmt(daily)}`;
      }

      const isDanger = daily < 150;
      const isTight = !isDanger && daily < 300;
      if (dailyKpiEl) {
        dailyKpiEl.classList.toggle('is-danger', isDanger);
        dailyKpiEl.classList.toggle('is-tight', isTight);
      }
      if (paceBarEl) {
        paceBarEl.classList.toggle('is-danger', isDanger);
        paceBarEl.classList.toggle('is-tight', isTight);
        if (afterSnack <= 0) {
          paceBarEl.textContent = '⚠️ 扣除固定支出與零食金後已無餘額，建議先調整支出或零食預算';
        } else if (isDanger) {
          paceBarEl.textContent = `🔥 衝刺偏緊：每天只剩 ${fmt(daily)}，建議往左微調讓計畫更容易堅持`;
        } else if (isTight) {
          paceBarEl.textContent = `⚡ 積極存錢：先扣零食金 ${fmt(snack)}，每天還有 ${fmt(daily)} 生活費`;
        } else {
          paceBarEl.textContent = `🏃 穩健起步：先扣零食金 ${fmt(snack)}，每天還有 ${fmt(daily)} 生活費`;
        }
      }

      if (typeof syncModBlocks === 'function') {
        syncModBlocks(inc, exp, saveTarget);
      }
      if (typeof syncHeroBoard === 'function') {
        syncHeroBoard(saveTarget);
      }
    }

    // Custom Modular Blocks (9 Blocks)
    let efMonths = cfg.efMonths || 3;
    let dcaRate = 5;
    let fxCcy = (cfg.fxDefault && cfg.fxDefault.currency) || 'JPY';
    let fxBatches = (cfg.fxDefault && cfg.fxDefault.batches) || 3;
    let lastCashflow = { inc: 25000, exp: 8889, saveTarget: cfg.defaultSave || 3000 };

    const efBaseInput = overlay.querySelector('#mrd-ef-base');
    const efTargetEl = overlay.querySelector('#mrd-ef-target');
    const efMonthsLbl = overlay.querySelector('#mrd-ef-months-lbl');
    const efEtaEl = overlay.querySelector('#mrd-ef-eta');
    const efPreview = overlay.querySelector('#mrd-ef-preview');
    const efMonthBtns = Array.from(overlay.querySelectorAll('[data-ef-months]'));

    const donutEl = overlay.querySelector('#mrd-donut');
    const donutSavePct = overlay.querySelector('#mrd-donut-save-pct');
    const legFixed = overlay.querySelector('#mrd-leg-fixed');
    const legLiving = overlay.querySelector('#mrd-leg-living');
    const legSave = overlay.querySelector('#mrd-leg-save');
    const ratioAlert = overlay.querySelector('#mrd-ratio-alert');
    const ratioPreview = overlay.querySelector('#mrd-ratio-preview');

    const dcaAmtInput = overlay.querySelector('#mrd-dca-amt');
    const dcaYrsInput = overlay.querySelector('#mrd-dca-yrs');
    const dcaRateBtns = Array.from(overlay.querySelectorAll('[data-dca-rate]'));
    const dcaPrincipalEl = overlay.querySelector('#mrd-dca-principal');
    const dcaTotalEl = overlay.querySelector('#mrd-dca-total');
    const dcaBarP = overlay.querySelector('#mrd-dca-bar-p');
    const dcaBarT = overlay.querySelector('#mrd-dca-bar-t');
    const dcaPreview = overlay.querySelector('#mrd-dca-preview');

    // New Block 4: Cost Breakdown
    const bdList = overlay.querySelector('#mrd-bd-list');
    const addBdBtn = overlay.querySelector('#mrd-add-bd');
    const bdSumEl = overlay.querySelector('#mrd-bd-sum');
    const bdEtaEl = overlay.querySelector('#mrd-bd-eta');
    const bdPreview = overlay.querySelector('#mrd-bd-preview');

    // New Block 5: Bonus Booster
    const bonusAmtInput = overlay.querySelector('#mrd-bonus-amt');
    const bonusPctInput = overlay.querySelector('#mrd-bonus-pct');
    const bonusPctLbl = overlay.querySelector('#mrd-bonus-pct-lbl');
    const bonusYearlyEl = overlay.querySelector('#mrd-bonus-yearly');
    const bonusSavedMoEl = overlay.querySelector('#mrd-bonus-saved-months');
    const bonusPreview = overlay.querySelector('#mrd-bonus-preview');

    // New Block 6: Loan Stress Test
    const loanPrinInput = overlay.querySelector('#mrd-loan-principal');
    const loanRateInput = overlay.querySelector('#mrd-loan-rate');
    const loanTermInput = overlay.querySelector('#mrd-loan-term');
    const loanOngoingInput = overlay.querySelector('#mrd-loan-ongoing');
    const loanTotalMoEl = overlay.querySelector('#mrd-loan-total-mo');
    const loanPmtSubEl = overlay.querySelector('#mrd-loan-pmt-sub');
    const loanRatioEl = overlay.querySelector('#mrd-loan-ratio');
    const loanRatioKpi = overlay.querySelector('#mrd-loan-ratio-kpi');
    const loanIntSubEl = overlay.querySelector('#mrd-loan-int-sub');
    const loanAlertEl = overlay.querySelector('#mrd-loan-alert');
    const loanPreview = overlay.querySelector('#mrd-loan-preview');

    // New Block 7: Checklist
    const checkListEl = overlay.querySelector('#mrd-check-list');
    const checkInput = overlay.querySelector('#mrd-check-input');
    const checkAddBtn = overlay.querySelector('#mrd-check-add-btn');
    const checkPreview = overlay.querySelector('#mrd-check-preview');

    // New Block 8: FX Batch
    const fxAmtInput = overlay.querySelector('#mrd-fx-amt');
    const fxRateInput = overlay.querySelector('#mrd-fx-rate');
    const fxCcyLbl = overlay.querySelector('#mrd-fx-ccy-lbl');
    const fxTwdEl = overlay.querySelector('#mrd-fx-twd');
    const fxBatchEl = overlay.querySelector('#mrd-fx-batch');
    const fxBatchSubEl = overlay.querySelector('#mrd-fx-batch-sub');
    const fxPreview = overlay.querySelector('#mrd-fx-preview');
    const fxCcyBtns = Array.from(overlay.querySelectorAll('[data-fx-ccy]'));
    const fxBatchBtns = Array.from(overlay.querySelectorAll('[data-fx-batches]'));

    // New Block 9: Payday Auto-Split
    const paydaySelect = overlay.querySelector('#mrd-payday-select');
    const splitBarFixed = overlay.querySelector('#mrd-split-bar-fixed');
    const splitBarSave = overlay.querySelector('#mrd-split-bar-save');
    const splitBarLive = overlay.querySelector('#mrd-split-bar-live');
    const splitFixedEl = overlay.querySelector('#mrd-split-fixed');
    const splitSaveEl = overlay.querySelector('#mrd-split-save');
    const splitLiveEl = overlay.querySelector('#mrd-split-live');
    const splitPreview = overlay.querySelector('#mrd-split-preview');

    function syncChecklist() {
      if (!checkListEl) return;
      const items = Array.from(checkListEl.querySelectorAll('.mrd-check-item'));
      let done = 0;
      items.forEach((item) => {
        const cb = item.querySelector('input[type="checkbox"]');
        const checked = Boolean(cb && cb.checked);
        item.classList.toggle('is-done', checked);
        if (checked) done += 1;
      });
      if (checkPreview) checkPreview.textContent = `已完成 ${done} / ${items.length} 項`;
    }

    function syncModBlocks(inc, exp, saveTarget) {
      if (inc !== undefined) lastCashflow = { inc, exp, saveTarget };
      const c = lastCashflow;
      const targetAmt = getTargetAmount();

      // 1. Emergency Fund Calculator
      const efBase = efBaseInput ? Math.max(0, Number(efBaseInput.value) || 0) : 15000;
      const efTarget = efBase * efMonths;
      const efEta = c.saveTarget > 0 ? Math.ceil(efTarget / c.saveTarget) : null;
      if (efTargetEl) efTargetEl.textContent = fmt(efTarget);
      if (efMonthsLbl) efMonthsLbl.textContent = `${efMonths} 個月備用金`;
      if (efEtaEl) efEtaEl.textContent = efEta ? `${efEta} 個月` : '尚未設定月存';
      if (efPreview) efPreview.textContent = `安全水位 ${fmt(efTarget)}（${efMonths} 個月必要開銷）`;

      // 2. Spending Ratio Donut Chart
      const total = Math.max(1, c.inc);
      const pFixed = Math.min(100, Math.max(0, Math.round((c.exp / total) * 100)));
      const pSave = Math.min(100 - pFixed, Math.max(0, Math.round((c.saveTarget / total) * 100)));
      const pLiving = Math.max(0, 100 - pFixed - pSave);
      if (donutEl) {
        donutEl.style.background = `conic-gradient(#2563EB 0% ${pFixed}%, #F59E0B ${pFixed}% ${pFixed + pLiving}%, #16A34A ${pFixed + pLiving}% 100%)`;
      }
      if (donutSavePct) donutSavePct.textContent = `${pSave}%`;
      if (legFixed) legFixed.textContent = `${pFixed}%`;
      if (legLiving) legLiving.textContent = `${pLiving}%`;
      if (legSave) legSave.textContent = `${pSave}%`;
      if (ratioPreview) ratioPreview.textContent = `固定 ${pFixed}%・生活 ${pLiving}%・儲蓄 ${pSave}%`;
      if (ratioAlert) {
        const highFixed = pFixed >= 50;
        const lowSave = pSave < 10;
        ratioAlert.classList.toggle('is-danger', highFixed);
        ratioAlert.classList.toggle('is-tight', !highFixed && lowSave);
        if (highFixed) {
          ratioAlert.textContent = `⚠️ 固定支出已達 ${pFixed}%（超過 50% 警戒線），建議檢視房租或訂閱項目`;
        } else if (lowSave) {
          ratioAlert.textContent = `💡 目前儲蓄率 ${pSave}%，可試著把上方拉桿稍微往右移一點`;
        } else {
          ratioAlert.textContent = `✅ 儲蓄率 ${pSave}%・固定支出 ${pFixed}%，收支結構相當健康！`;
        }
      }

      // 3. DCA Simulator
      const pmt = dcaAmtInput ? Math.max(0, Number(dcaAmtInput.value) || 0) : 3000;
      const yrs = dcaYrsInput ? Math.min(30, Math.max(1, Number(dcaYrsInput.value) || 2)) : 2;
      const n = yrs * 12;
      const r = (dcaRate / 100) / 12;
      const principal = pmt * n;
      const fv = r > 0 ? pmt * ((Math.pow(1 + r, n) - 1) / r) : principal;
      if (dcaPrincipalEl) dcaPrincipalEl.textContent = fmt(principal);
      if (dcaTotalEl) dcaTotalEl.textContent = fmt(fv);
      if (dcaBarP && dcaBarT) {
        const pRatio = fv > 0 ? Math.min(100, Math.round((principal / fv) * 100)) : 100;
        dcaBarP.style.width = `${pRatio}%`;
        dcaBarT.style.width = '100%';
      }
      if (dcaPreview) dcaPreview.textContent = `月投 ${fmt(pmt)} × ${yrs} 年・情境試算 ${fmt(fv)}`;

      // 4. Cost Breakdown
      if (bdList) {
        const bdTotal = Array.from(bdList.querySelectorAll('.mrd-item-amt')).reduce((acc, inp) => {
          const v = Number(inp.value);
          return acc + (Number.isFinite(v) && v > 0 ? v : 0);
        }, 0);
        const needLeft = Math.max(0, bdTotal - (cfg.baseSaved || 0));
        const etaMo = c.saveTarget > 0 ? Math.ceil(needLeft / c.saveTarget) : null;
        if (bdSumEl) bdSumEl.textContent = fmt(bdTotal);
        if (bdEtaEl) bdEtaEl.textContent = etaMo !== null ? `約 ${etaMo} 個月` : '尚未設定月存';
        if (bdPreview) bdPreview.textContent = `明細總額 ${fmt(bdTotal)}・預估 ${etaMo !== null ? etaMo + ' 個月' : '待試算'}`;
      }

      // 5. Bonus Booster
      if (bonusAmtInput && bonusPctInput) {
        const bAmt = Math.max(0, Number(bonusAmtInput.value) || 0);
        const bPct = Math.min(100, Math.max(10, Number(bonusPctInput.value) || 50));
        const yearlyExtra = Math.round(bAmt * (bPct / 100));
        const baseMo = c.saveTarget > 0 ? Math.ceil(targetAmt / c.saveTarget) : 0;
        const boostedMonthly = c.saveTarget + (yearlyExtra / 12);
        const newMo = boostedMonthly > 0 ? Math.ceil(targetAmt / boostedMonthly) : 0;
        const savedMo = Math.max(0, baseMo - newMo);
        if (bonusPctLbl) bonusPctLbl.textContent = `${bPct}%`;
        if (bonusYearlyEl) bonusYearlyEl.textContent = fmt(yearlyExtra);
        if (bonusSavedMoEl) bonusSavedMoEl.textContent = `${savedMo} 個月`;
        if (bonusPreview) bonusPreview.textContent = `每年提撥 ${fmt(yearlyExtra)}（${bPct}%）・提早約 ${savedMo} 個月`;
      }

      // 6. Loan & Holding Cost Stress Test
      if (loanPrinInput && loanRateInput && loanTermInput && loanOngoingInput) {
        const lPrin = Math.max(0, Number(loanPrinInput.value) || 0);
        const lRate = Math.max(0, Number(loanRateInput.value) || 0);
        const lTerm = Math.max(1, Number(loanTermInput.value) || 60);
        const lOngoing = Math.max(0, Number(loanOngoingInput.value) || 0);
        const mr = lRate / 1200;
        const moPmt = lPrin > 0 ? (mr > 0 ? (lPrin * mr) / (1 - Math.pow(1 + mr, -lTerm)) : lPrin / lTerm) : 0;
        const totalInt = Math.max(0, moPmt * lTerm - lPrin);
        const totalMo = moPmt + lOngoing;
        const ratioPct = c.inc > 0 ? Math.round((totalMo / c.inc) * 100) : 0;
        if (loanTotalMoEl) loanTotalMoEl.textContent = fmt(totalMo);
        if (loanPmtSubEl) loanPmtSubEl.textContent = `本息約 ${fmt(moPmt)}＋持有費 ${fmt(lOngoing)}`;
        if (loanRatioEl) loanRatioEl.textContent = `${ratioPct}%`;
        if (loanIntSubEl) loanIntSubEl.textContent = `總利息約 ${fmt(totalInt)}`;
        const isHigh = ratioPct > 35;
        const isWarn = !isHigh && ratioPct > 25;
        if (loanRatioKpi) {
          loanRatioKpi.classList.toggle('is-danger', isHigh);
          loanRatioKpi.classList.toggle('is-tight', isWarn);
        }
        if (loanAlertEl) {
          loanAlertEl.classList.toggle('is-danger', isHigh);
          loanAlertEl.classList.toggle('is-tight', isWarn);
          if (lPrin === 0 && lOngoing === 0) {
            loanAlertEl.textContent = '✅ 目前未設定貸款本金，零負債最輕鬆';
          } else if (isHigh) {
            loanAlertEl.textContent = `⚠️ 每月負擔佔月收 ${ratioPct}%（超過 35% 警戒線），建議提高頭期款或降低總價`;
          } else if (isWarn) {
            loanAlertEl.textContent = `💡 每月負擔佔月收 ${ratioPct}%，建議先試跑 1 個月確認不影響生活備用金`;
          } else {
            loanAlertEl.textContent = `✅ 每月負擔佔月收 ${ratioPct}%，落在相對穩健的可負擔區間`;
          }
        }
        if (loanPreview) loanPreview.textContent = `月負擔 ${fmt(totalMo)}（佔月收 ${ratioPct}%）`;
      }

      // 7. Checklist
      syncChecklist();

      // 8. FX Batch Conversion
      if (fxAmtInput && fxRateInput) {
        const fAmt = Math.max(0, Number(fxAmtInput.value) || 0);
        const fRate = Math.max(0.001, Number(fxRateInput.value) || 0.215);
        const totalTwd = Math.round(fAmt * fRate);
        const perBatchTwd = Math.round(totalTwd / Math.max(1, fxBatches));
        const perBatchFx = Math.round(fAmt / Math.max(1, fxBatches));
        if (fxCcyLbl) fxCcyLbl.textContent = fxCcy;
        if (fxTwdEl) fxTwdEl.textContent = fmt(totalTwd);
        if (fxBatchEl) fxBatchEl.textContent = fmt(perBatchTwd);
        if (fxBatchSubEl) fxBatchSubEl.textContent = `每次換約 ${perBatchFx.toLocaleString('en-US')} ${fxCcy}（共 ${fxBatches} 批）`;
        if (fxPreview) fxPreview.textContent = `${fAmt.toLocaleString('en-US')} ${fxCcy} ≈ ${fmt(totalTwd)}・分 ${fxBatches} 批`;
      }

      // 9. Payday Auto-Split
      if (splitFixedEl && splitSaveEl && splitLiveEl) {
        const payday = paydaySelect ? paydaySelect.value : '5';
        const liveAmt = Math.max(0, c.inc - c.exp - c.saveTarget);
        if (splitBarFixed) splitBarFixed.style.width = `${pFixed}%`;
        if (splitBarSave) splitBarSave.style.width = `${pSave}%`;
        if (splitBarLive) splitBarLive.style.width = `${pLiving}%`;
        splitFixedEl.textContent = `${fmt(c.exp)}（${pFixed}%）`;
        splitSaveEl.textContent = `${fmt(c.saveTarget)}（${pSave}%）`;
        splitLiveEl.textContent = `${fmt(liveAmt)}（${pLiving}%）`;
        if (splitPreview) splitPreview.textContent = `每月 ${payday} 號自動分帳・目標專戶先存 ${fmt(c.saveTarget)}`;
      }
    }

    // Bind new modular block controls
    if (addBdBtn && bdList) {
      addBdBtn.addEventListener('click', () => appendRow(bdList, '輸入費用項目（如：保險、押金）'));
    }
    if (bonusAmtInput) bonusAmtInput.addEventListener('input', () => syncModBlocks());
    if (bonusPctInput) bonusPctInput.addEventListener('input', () => syncModBlocks());
    [loanPrinInput, loanRateInput, loanTermInput, loanOngoingInput].forEach((el) => {
      if (el) el.addEventListener('input', () => syncModBlocks());
    });
    if (checkListEl) {
      checkListEl.addEventListener('change', syncChecklist);
      checkListEl.addEventListener('click', (e) => {
        const del = e.target && e.target.closest ? e.target.closest('[data-del-check]') : null;
        if (del) {
          const item = del.closest('.mrd-check-item');
          if (item) { item.remove(); syncChecklist(); }
        }
      });
    }
    if (checkAddBtn && checkInput && checkListEl) {
      const addCheck = () => {
        const txt = checkInput.value.trim();
        if (!txt) return;
        const lbl = document.createElement('label');
        lbl.className = 'mrd-check-item';
        lbl.innerHTML = `<input type="checkbox" data-wf-check><span>${txt.replace(/</g, '&lt;')}</span><button class="mrd-del-btn" type="button" data-del-check aria-label="刪除此檢核項" title="刪除">×</button>`;
        checkListEl.appendChild(lbl);
        checkInput.value = '';
        syncChecklist();
      };
      checkAddBtn.addEventListener('click', addCheck);
      checkInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addCheck(); } });
    }
    fxCcyBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        fxCcy = btn.getAttribute('data-fx-ccy') || 'JPY';
        const defRate = btn.getAttribute('data-fx-rate');
        if (fxRateInput && defRate) fxRateInput.value = defRate;
        fxCcyBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        syncModBlocks();
      });
    });
    fxBatchBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        fxBatches = Number(btn.getAttribute('data-fx-batches')) || 3;
        fxBatchBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        syncModBlocks();
      });
    });
    if (fxAmtInput) fxAmtInput.addEventListener('input', () => syncModBlocks());
    if (fxRateInput) fxRateInput.addEventListener('input', () => syncModBlocks());
    if (paydaySelect) paydaySelect.addEventListener('change', () => syncModBlocks());

    // Tray toggle chips
    overlay.querySelectorAll('[data-mod-toggle]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.getAttribute('data-mod-toggle');
        const slot = overlay.querySelector(`[data-mod-slot="${key}"]`);
        if (!slot) return;
        const willShow = slot.hidden;
        slot.hidden = !willShow;
        chip.classList.toggle('is-on', willShow);
        const label = chip.textContent.replace(/^[✓＋]\s*/, '');
        chip.textContent = (willShow ? '✓ ' : '＋ ') + label;
        syncContextAds();
      });
    });

    // Generic collapse for modular cards
    overlay.querySelectorAll('[data-card-collapse]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetCard = overlay.querySelector('#' + btn.getAttribute('data-card-collapse'));
        if (!targetCard) return;
        const collapsed = targetCard.classList.toggle('is-collapsed');
        btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      });
    });

    efMonthBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        efMonths = Number(btn.getAttribute('data-ef-months')) || 3;
        efMonthBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        syncModBlocks();
      });
    });
    if (efBaseInput) efBaseInput.addEventListener('input', () => syncModBlocks());

    dcaRateBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        dcaRate = Number(btn.getAttribute('data-dca-rate')) || 5;
        dcaRateBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        syncModBlocks();
      });
    });
    if (dcaAmtInput) dcaAmtInput.addEventListener('input', () => syncModBlocks());
    if (dcaYrsInput) dcaYrsInput.addEventListener('input', () => syncModBlocks());

    if (toggleBtn && card) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = card.classList.toggle('is-collapsed');
        toggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      });
    }
    if (budgetToggle && budgetCard) {
      budgetToggle.addEventListener('click', () => {
        const collapsed = budgetCard.classList.toggle('is-collapsed');
        budgetToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      });
    }
    if (snackInput) snackInput.addEventListener('input', recalc);
    if (saveSlider) saveSlider.addEventListener('input', recalc);

    // Card 3: Daily reminder & bookkeeping challenge toggles
    const remindCard = overlay.querySelector('#mrd-remind-card');
    const remindToggle = overlay.querySelector('#mrd-remind-toggle');
    const remindPreview = overlay.querySelector('#mrd-remind-preview');
    const swRemind = overlay.querySelector('#mrd-sw-remind');
    const swChallenge = overlay.querySelector('#mrd-sw-challenge');
    const swRow1 = overlay.querySelector('#mrd-sw-row-1');
    const swRow2 = overlay.querySelector('#mrd-sw-row-2');
    const rewardBanner = overlay.querySelector('#mrd-reward-banner');

    function syncSwitches() {
      const rOn = Boolean(swRemind && swRemind.checked);
      const cOn = Boolean(swChallenge && swChallenge.checked);
      if (swRow1) swRow1.classList.toggle('is-on', rOn);
      if (swRow2) swRow2.classList.toggle('is-on', cOn);
      if (rewardBanner) {
        rewardBanner.classList.toggle('is-active', rOn && cOn);
        if (rOn && cOn) {
          rewardBanner.textContent = '🎉 已開啟每日提醒並加入 1 個月挑戰！';
        } else if (rOn && !cOn) {
          rewardBanner.textContent = '🔔 已開啟每日記帳提醒；也可以打開下方開關挑戰連續記帳 1 個月';
        } else if (!rOn && cOn) {
          rewardBanner.textContent = '📅 已加入 1 個月挑戰；同時開啟每日提醒，比較不會忘記記帳';
        } else {
          rewardBanner.textContent = '目前未開啟每日提醒與挑戰，隨時可以打開';
        }
      }
      if (remindPreview) {
        if (rOn && cOn) remindPreview.textContent = '已開啟每日提醒與 1 個月挑戰';
        else if (rOn) remindPreview.textContent = '已開啟每日提醒通知（未加入挑戰）';
        else if (cOn) remindPreview.textContent = '已加入 1 個月挑戰（未開啟每日提醒）';
        else remindPreview.textContent = '尚未開啟每日提醒與挑戰';
      }
    }

    if (remindToggle && remindCard) {
      remindToggle.addEventListener('click', () => {
        const collapsed = remindCard.classList.toggle('is-collapsed');
        remindToggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
      });
    }
    if (swRemind) swRemind.addEventListener('change', syncSwitches);
    if (swChallenge) swChallenge.addEventListener('change', syncSwitches);
    syncSwitches();

    const saveAllBtn = overlay.querySelector('#mrd-save-all-btn');
    const swAiReview = overlay.querySelector('#mrd-sw-ai-review');
    const reviewBox = overlay.querySelector('#mrd-review-box');
    const reviewSelect = overlay.querySelector('#mrd-review-day');
    const reviewChips = Array.from(overlay.querySelectorAll('.mrd-review-chip'));
    const reviewSummary = overlay.querySelector('#mrd-review-summary');

    function syncReviewState(day) {
      const on = Boolean(swAiReview && swAiReview.checked);
      const d = Math.min(28, Math.max(1, Number(day !== undefined ? day : (reviewSelect ? reviewSelect.value : 1)) || 1));
      if (reviewSelect) {
        reviewSelect.value = String(d);
        reviewSelect.disabled = !on;
      }
      if (reviewBox) {
        reviewBox.style.opacity = on ? '1' : '0.45';
        reviewBox.style.pointerEvents = on ? 'auto' : 'none';
      }
      reviewChips.forEach((chip) => {
        chip.classList.toggle('is-active', Number(chip.getAttribute('data-review-day')) === d);
      });
      if (reviewSummary) {
        reviewSummary.innerHTML = on
          ? `<span>⏹️</span><span>工作流暫停於此：已開啟複盤通知，下個月 ${d} 號由 AI 柴寶自動複盤</span>`
          : `<span>🔕</span><span>已關閉 AI 複盤通知：下個月將不會自動提醒複盤，隨時可再打開</span>`;
      }
    }

    if (swAiReview) {
      swAiReview.addEventListener('change', () => syncReviewState());
    }
    if (reviewSelect) {
      reviewSelect.addEventListener('change', () => syncReviewState(reviewSelect.value));
    }
    reviewChips.forEach((chip) => {
      chip.addEventListener('click', () => syncReviewState(chip.getAttribute('data-review-day')));
    });
    syncReviewState(1);

    function readRows(container) {
      if (!container) return [];
      return Array.from(container.querySelectorAll('.mrd-row')).map((row) => ({
        name: (row.querySelector('.mrd-item-name') && row.querySelector('.mrd-item-name').value.trim()) || '',
        amount: Number((row.querySelector('.mrd-item-amt') && row.querySelector('.mrd-item-amt').value) || 0) || 0
      })).filter((r) => r.name || r.amount > 0);
    }

    if (saveAllBtn) {
      saveAllBtn.addEventListener('click', () => {
        const saveTarget = saveSlider ? Number(saveSlider.value) : 0;
        const snack = snackInput ? Number(snackInput.value) || 0 : 0;
        const reviewEnabled = Boolean(swAiReview && swAiReview.checked);
        const reviewDay = reviewSelect ? Number(reviewSelect.value) || 1 : 1;
        const planTitle = customNameInput ? (customNameInput.value.trim() || '我的專屬存錢計畫') : cfg.title;
        const activeModules = Array.from(overlay.querySelectorAll('[data-mod-slot]'))
          .filter((slot) => !slot.hidden)
          .map((slot) => slot.getAttribute('data-mod-slot'));
        const checkStates = checkListEl
          ? Array.from(checkListEl.querySelectorAll('.mrd-check-item')).map((item) => ({
              text: (item.querySelector('span') && item.querySelector('span').textContent) || '',
              done: Boolean(item.querySelector('input[type="checkbox"]') && item.querySelector('input[type="checkbox"]').checked)
            }))
          : [];

        const prevRecord = savedWorkflowPlans[saveKey];
        const record = {
          saveKey,
          baseId: cfg.id,
          theme: cfg.theme,
          title: planTitle,
          targetAmount: getTargetAmount(),
          totalMonths: getTotalMonths(),
          snackBudget: snack,
          monthlySavingsTarget: saveTarget,
          dailyReminder: Boolean(swRemind && swRemind.checked),
          thirtyDayChallenge: Boolean(swChallenge && swChallenge.checked),
          aiReviewEnabled: reviewEnabled,
          aiReviewDayNextMonth: reviewDay,
          activeModules,
          incomes: readRows(incomeList),
          expenses: readRows(expenseList),
          breakdownItems: readRows(bdList),
          checks: checkStates,
          startDate: (prevRecord && prevRecord.startDate) ? prevRecord.startDate : (SB.ledger ? SB.ledger.today() : new Date().toISOString().slice(0, 10)),
          updatedAt: Date.now()
        };

        try {
          saveWorkflowPlan(saveKey, record, readWorkflowPlans());
        } catch (_) {
          SB.toast('計畫未能儲存，請確認瀏覽器允許儲存資料');
          return;
        }
        bindQuestScenario(cfg.id, planTitle);

        closeStudentPlan();
        openPlanner();
        const planner = document.querySelector('#mr-planner-view');
        if (planner) {
          renderSavedGoalPlans(planner);
          const tab = planner.querySelector('[data-mrp-tab="mine"]');
          if (tab) tab.click();
        }
        if (typeof SB.toast === 'function') {
          const revMsg = reviewEnabled ? `下個月 ${reviewDay} 號 AI 複盤` : '未開啟 AI 複盤';
          SB.toast(`已儲存「${planTitle}」（月存 ${fmt(saveTarget)}・${revMsg}）！`, '💾');
        }
        const sumRows = (rows) => rows.reduce((t, r) => t + Math.max(0, Number(r.amount) || 0), 0);
        // 專戶名稱：範本計畫的標題是口號，改用短名稱（例：半年日本自由行）；自訂計畫用使用者取的名字
        const accountTitle = customNameInput ? planTitle : (String(cfg.topTitle || '').split('・').pop() || planTitle);
        askAutoSave({
          planKey: saveKey,
          title: accountTitle,
          amount: saveTarget,
          day: Number(paydaySelect ? paydaySelect.value : cfg.payday) || 5,
          salary: sumRows(record.incomes),
          fixed: sumRows(record.expenses),
          snack,
        });
      });
    }

    function appendRow(container, placeholder, defaultName, defaultAmt) {
      if (!container) return;
      const tmp = document.createElement('div');
      tmp.innerHTML = createEditableRowHTML(defaultName || '', defaultAmt !== undefined ? defaultAmt : '', placeholder).trim();
      const row = tmp.firstElementChild;
      container.appendChild(row);
      const focusEl = defaultName ? row.querySelector('.mrd-item-amt') : row.querySelector('.mrd-item-name');
      if (focusEl) {
        focusEl.focus();
        if (defaultName && typeof focusEl.select === 'function') focusEl.select();
      }
      recalc();
    }

    if (addIncomeBtn) {
      addIncomeBtn.addEventListener('click', () => appendRow(incomeList, '輸入收入項目（如：家教、獎學金）'));
    }
    if (addExpenseBtn) {
      addExpenseBtn.addEventListener('click', () => appendRow(expenseList, '輸入固定支出（如：通勤月票、健身房）'));
    }

    overlay.addEventListener('input', (e) => {
      if (e.target && e.target.classList.contains('mrd-item-amt')) {
        recalc();
      }
    });

    overlay.addEventListener('click', (e) => {
      const quick = e.target && e.target.closest ? e.target.closest('.mrd-quick-chip') : null;
      if (quick) {
        const qName = quick.getAttribute('data-quick-exp') || '';
        const qAmt = quick.getAttribute('data-quick-amt') || '';
        appendRow(expenseList, '輸入固定支出', qName, qAmt);
        return;
      }
      const del = e.target && e.target.closest ? e.target.closest('.mrd-del-btn') : null;
      if (del) {
        const row = del.closest('.mrd-row');
        if (row) {
          row.remove();
          recalc();
        }
      }
    });

    recalc();
  }

  function init() {
    if (initialized) return;
    initialized = true;
    if (typeof SB.css === 'function') SB.css('marathon', CSS);
    render();
  }

  function open() {
    init();
    const el = document.getElementById('bk-marathon');
    if (el) {
      const isIn = !!(SB.state && SB.state.campaign && SB.state.campaign.joined);
      if (isIn !== renderedJoined) render();
      el.hidden = false;
      const main = el.querySelector('#mr-main');
      if (main) main.scrollTop = 0;
      closeStory();
      closeGoalPlan();
      closePlanner();
      closeStudentPlan();
      closePlanOverview();
    }
  }

  function close() {
    closeGoalPlan();
    closeStory();
    closePlanner();
    closeStudentPlan();
    closePlanOverview();
    const el = document.getElementById('bk-marathon');
    if (el) el.hidden = true;
    if (SB.homeHub && typeof SB.homeHub.render === 'function' && SB.homeHub.getMode && SB.homeHub.getMode() === 'hub') {
      SB.homeHub.render();
    }
  }

  SB.marathon = {
    init, open, close,
    openStory, closeStory,
    openPlanner, closePlanner,
    openPlanWorkflow,
    openGoalPlan: openPlanWorkflow,
    closeGoalPlan,
    openStudentPlan, closeStudentPlan,
    openPlanOverview, closePlanOverview,
    savedPlans: savedWorkflowPlans,
    monthlySavingsLimit,
    updateMonthlySavingsTarget,
    selectedPlan: null
  };
})();
