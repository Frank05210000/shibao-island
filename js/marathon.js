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
    url(assets/img/marathon-hero-bg.png) center / cover no-repeat,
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

/* Central Horizontal Oval CTA */
.mr-center-cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin: auto 0;
  padding: 0 0 118px;
  z-index: 3;
}
.mr-oval-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: 248px;
  height: 60px;
  padding: 0 34px;
  border-radius: 999px;
  border: 2.5px solid rgba(255, 255, 255, 0.92);
  background: linear-gradient(135deg, #FF4D42 0%, #D9322B 100%);
  color: #ffffff;
  font-size: 18px;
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
.mrp-card-desc {
  font-size: 13px;
  color: #475569;
  line-height: 1.55;
  margin: 0 0 11px;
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
      ep: 'EP.01｜學生篇',
      name: '大三生・小明',
      title: '畢業前的第一桶金：小明的 2 年理財馬拉松',
      role: '目標：畢業前存到 $300,000（2 年路線）',
      reward: '🪙 最高 70 點',
      goal: '從「月收兩萬五卻月光」出發，和 AI 柴寶一起靠 30 天記帳抓出隱形開銷，保留享樂預算也能穩穩達標。',
      steps: ['① 30 天記帳抓漏', '② 月儲蓄 $3,000 → $6,000', '③ 定期定額小額起跑']
    },
    {
      id: 'xiaoya',
      img: 'assets/img/marathon/xiaoya/ch3-auto-savings.webp',
      imgAlt: '小雅在窗邊用手機設定發薪日自動分帳',
      name: '上班族・小雅',
      role: '目標：3 年資產成長計畫（3 年長跑）',
      reward: '🪙 最高 100 點',
      goal: '把年終獎金與每月薪水拆成三桶金，層層完成儲蓄與穩健投資里程碑，領取長跑完賽大獎。',
      steps: ['① 薪轉自動分帳', '② 數位活存打底', '③ 基金＋股票穩健配置']
    },
    {
      id: 'ahao',
      img: 'assets/img/marathon/ahao/ch1-city-lights.webp',
      imgAlt: '阿豪捧著熱茶，望向夜晚的城市燈火',
      name: '工程師・阿豪',
      role: '目標：3 個月無痛儲蓄挑戰（短期衝刺）',
      reward: '🪙 完賽 10 點',
      goal: '先從低門檻的 90 天短期路線開始，建立儲蓄習慣，確認節奏後再挑戰一年期進階路線。',
      steps: ['① 每週小額存錢', '② 減少衝動消費', '③ 完成 90 天打卡']
    }
  ];

  const PLAN_TEMPLATES = [
    {
      id: 'student-first-pot',
      theme: 'student',
      badge: '方向 01｜學生族',
      term: '2 年路線',
      title: '畢業前存到第一桶金',
      desc: '適合大學生與打工族，從 30 天記帳抓出隱形開銷開始，一步步把生活費與打工收入變成畢業後的第一桶啟動金。',
      targetLabel: '參考目標',
      targetValue: 'NT$300,000',
      paceLabel: '起步節奏',
      paceValue: '月存 $3,000 起',
      chips: ['① 30 天記帳抓漏', '② 先存再花分帳', '③ 小額定期定額認識'],
      cta: '參考這個計畫',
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
      id: 'office-car-downpayment',
      theme: 'office',
      badge: '方向 02｜上班族',
      term: '1.5～2 年路線',
      title: '存到買車的第一筆頭期款',
      desc: '適合想擁有第一台車的上班族，透過薪轉自動分帳專款專用，穩穩存下購車頭期款，同時預先試算保險、稅金與養車預算。',
      targetLabel: '參考目標',
      targetValue: '購車頭期款 $25 萬',
      paceLabel: '起步節奏',
      paceValue: '薪轉自動分帳',
      chips: ['① 購車頭期專戶', '② 年終獎金加速存', '③ 養車與保險試算'],
      cta: '參考這個計畫',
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
      badge: '方向 03｜現場工程師',
      term: '3～5 年長跑',
      title: '規劃買房頭期款・建立持續理財',
      desc: '適合戴著工程帽打拚的現場工程師與技術夥伴，把每月薪資與工程獎金有紀律地分層累積，存下買房第一筆頭期款並建立長期持續的理財計畫。',
      targetLabel: '參考目標',
      targetValue: '買房第一筆頭期款',
      paceLabel: '核心策略',
      paceValue: '儲蓄＋長期紀律配置',
      chips: ['① 購屋頭期專戶', '② 工程獎金分層存', '③ 建立持續理財計畫'],
      cta: '參考這個案例',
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
    const calCells = Array.from({ length: 30 }, (_, i) => {
      const day = i + 1;
      const done = day <= 18 ? ' is-done' : '';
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
          <h2 class="mrs-ch-h">為了 20 點柴寶幣，挑戰 30 天記帳</h2>
          <div class="mrs-panel mrs-panel--4x3">
            <img src="assets/img/marathon/xiaoming/ch3-daily-tracking.jpg?v=2" loading="lazy" alt="小明在陽光灑落的校園餐桌旁開心地用手機記帳">
          </div>
          <div class="mrs-chat">
            <div class="mrs-bubble-row">
              <div class="mrs-avatar"><img src="assets/img/shiba-head.png" alt="AI 柴寶"></div>
              <div class="mrs-bubble mrs-bubble--ai">「連續記帳 30 天就能解鎖第一段里程碑，拿到 20 點柴寶幣喔！」</div>
            </div>
            <div class="mrs-bubble-row mrs-bubble-row--me">
              <div class="mrs-avatar mrs-avatar--xm"><img src="assets/img/marathon/xiaoming/ch3-daily-tracking.jpg?v=2" alt="小明"></div>
              <div class="mrs-bubble mrs-bubble--me">「每天記一下而已，這個我可以！」</div>
            </div>
          </div>
          <div class="mrs-data-card">
            <div class="mrs-data-title">
              <span>30 天記帳挑戰（拖動進度體驗）</span>
              <span id="mrs-cal-count">18 / 30 天</span>
            </div>
            <div class="mrs-cal-grid" id="mrs-cal-grid">${calCells}</div>
            <div class="mrs-slider-row">
              <span style="font-size:11px;font-weight:700;color:#64748B;">Day 1</span>
              <input class="mrs-slider" id="mrs-cal-slider" type="range" min="1" max="30" value="18" aria-label="模擬記帳天數">
              <span style="font-size:11px;font-weight:700;color:#64748B;">Day 30</span>
            </div>
            <div class="mrs-cal-status" id="mrs-cal-status">再堅持 12 天就能領取 +20 柴寶幣！</div>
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
            <div class="mrs-finish-sub">人生第一桶金達標・累計獲得 +70 柴寶幣</div>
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

  let initialized = false;
  let storyObserver = null;

  function openStory() {
    const host = document.getElementById('bk-marathon');
    if (!host) return;
    let overlay = host.querySelector('#mr-story-viewer');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'mr-story-viewer';
      overlay.className = 'mrs-overlay';
      overlay.innerHTML = buildXiaomingStoryHTML();
      host.appendChild(overlay);
      bindStoryEvents(overlay);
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

  function bindStoryEvents(overlay) {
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

    // Interactive 30-day calendar slider
    const slider = overlay.querySelector('#mrs-cal-slider');
    const calCount = overlay.querySelector('#mrs-cal-count');
    const calStatus = overlay.querySelector('#mrs-cal-status');
    const calDays = Array.from(overlay.querySelectorAll('.mrs-cal-day'));
    if (slider) {
      slider.addEventListener('input', () => {
        const val = Number(slider.value);
        if (calCount) calCount.textContent = `${val} / 30 天`;
        calDays.forEach((d) => {
          const day = Number(d.getAttribute('data-day'));
          d.classList.toggle('is-done', day <= val);
        });
        if (calStatus) {
          if (val >= 30) {
            calStatus.textContent = '🎉 完成 30 天記帳挑戰！解鎖 +20 柴寶幣';
            calStatus.classList.add('is-win');
          } else {
            calStatus.textContent = `再堅持 ${30 - val} 天就能領取 +20 柴寶幣！`;
            calStatus.classList.remove('is-win');
          }
        }
      });
    }

    // Before / After savings toggle
    const toggleBtns = Array.from(overlay.querySelectorAll('.mrs-toggle-btn'));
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

    // Bottom CTA: 參考他的計畫
    const usePlanBtn = overlay.querySelector('#mrs-use-plan-btn');
    if (usePlanBtn) {
      usePlanBtn.addEventListener('click', () => {
        closeStory();
        if (typeof SB.toast === 'function') {
          SB.toast('已帶入「大三生・小明 2 年路線」範本，準備與 AI 柴寶客製你的計畫！', '🏃');
        }
      });
    }
  }

  function render() {
    const el = document.getElementById('bk-marathon');
    if (!el) return;
    el.innerHTML = `
      <div class="mr-main" id="mr-main">
      <section class="mr-hero" aria-label="彰銀理財馬拉松">
        <div class="mr-topbar">
          <button class="mr-back-btn" id="mr-back-btn" type="button" aria-label="返回探索優惠">
            <span>‹</span><span>返回</span>
          </button>
          <span class="mr-tag">彰銀青年理財計畫</span>
        </div>

        <header class="mr-header">
          <h1 class="mr-title">彰銀理財馬拉松</h1>
          <p class="mr-sub">無論你是學生、上班族或現場夥伴，和 AI 一起跑出屬於你的開源節流路線</p>
        </header>

        <div class="mr-center-cta">
          <button class="mr-oval-btn" id="mr-start-btn" type="button">
            <span>立即開始規劃</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <button class="mr-scroll-hint" id="mr-scroll-btn" type="button">
          <span>還沒決定好嗎？往下滑，看看別人怎麼使用這個服務</span>
          <span class="mr-scroll-arrow" aria-hidden="true">↓</span>
        </button>
      </section>

      <section class="mr-stories" id="mr-stories-sec" aria-label="真實使用範例">
        <span class="mr-sec-kicker">跑者故事範例</span>
        <h2 class="mr-sec-h">看看大家怎麼規劃自己的理財路線</h2>
        <p class="mr-sec-p">路線越長、層層達標，終點能領到的柴寶幣越豐厚；也可以先從短期 10 點路線輕鬆試跑。</p>

        <div class="mr-story-list">
          ${STORIES.map((st) => st.featured ? `
            <article class="mr-story-card mr-story-card--featured" id="mr-open-xiaoming" role="button" tabindex="0" aria-label="聽聽小明的理財故事">
              <div class="mr-story-thumb">
                <img class="mr-story-thumb-img" src="assets/img/marathon/xiaoming/ch6-finish-line.jpg?v=2" alt="大三生小明穿畢業袍衝過理財馬拉松終點線">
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
                  <button class="mr-story-read-btn" type="button">
                    <span>🎧 聽聽小明的理財故事</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </article>
          ` : `
            <article class="mr-story-card">
              <img class="mr-story-static-art" src="${st.img}" alt="${st.imgAlt}" loading="lazy">
              <div class="mr-story-top">
                <div>
                  <div class="mr-story-name">${st.name}</div>
                  <div class="mr-story-role">${st.role}</div>
                </div>
                <span class="mr-reward-pill">${st.reward}</span>
              </div>
              <p class="mr-story-goal">${st.goal}</p>
              <div class="mr-route-steps">
                ${st.steps.map((s) => `<span class="mr-step-chip">${s}</span>`).join('')}
              </div>
            </article>
          `).join('')}
        </div>

        <div class="mr-foot-cta">
          <button class="mr-oval-btn" id="mr-start-btn-2" type="button">
            <span>立即開始規劃我的路線</span>
            <span aria-hidden="true">→</span>
          </button>
          <p class="mr-disclaimer">本活動為理財規劃與互動體驗，投資路線僅供試算與教育引導，不保證獲利，正式申辦仍須依銀行 KYC 與商品適合度評估辦理。</p>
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

    const xiaomingCard = el.querySelector('#mr-open-xiaoming');
    if (xiaomingCard) {
      xiaomingCard.addEventListener('click', openStory);
      xiaomingCard.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openStory();
        }
      });
    }

    const onStart = () => {
      openPlanner();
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
        <p class="mrp-card-desc">${p.desc}</p>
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
          <span>${p.cta}</span>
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
                <span class="mrp-my-tag">🪙 30 天挑戰 +20 點</span>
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
        </div>

        <!-- Tab 2: Reference Other People's Plans (4 Cards) -->
        <div class="mrp-panel" id="mrp-panel-templates" role="tabpanel" hidden>
          <div class="mrp-intro">
            <span class="mr-sec-kicker">STEP 01｜參考他人計畫</span>
            <h2 class="mrp-title">先挑一個最貼近你的理財案例</h2>
            <p class="mrp-sub">看看不同職業與人生階段怎麼起步，點選即可套用範本再依你的收支調整；沒有符合的也能直接問 AI 柴寶。</p>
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
              <p class="mrp-ai-desc">無論你是自由接案、剛結婚、準備出國進修，或是有其他專屬夢想，都可以問 AI 柴寶，立刻為你提供參考案例與起步路線！</p>
              <button class="mrp-ai-btn" id="mrp-ai-toggle" type="button">
                <span>問 AI 柴寶提供案例</span>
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
          </div>
        </div>

        <p class="mr-disclaimer">以上案例與目標金額皆為理財規劃教學示範，實際方案將依你的收支狀況調整，不保證投資獲利；正式申辦仍須依銀行 KYC 與商品適合度評估辦理。</p>
      </div>
    `;
  }

  function openPlanner() {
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
    const m1 = SB.marathon.studentPlanMonth1;
    if (m1) {
      const saveTag = overlay.querySelector('#mrp-my-m1-save');
      const revTag = overlay.querySelector('#mrp-my-m1-review');
      if (saveTag) saveTag.textContent = `月存 $${Math.round(m1.monthlySavingsTarget).toLocaleString('en-US')}`;
      if (revTag) revTag.textContent = `下個月 ${m1.aiReviewDayNextMonth || 1} 號 AI 複盤`;
    }
    const scroller = overlay.querySelector('#mrp-scroll');
    if (scroller) scroller.scrollTop = 0;
  }

  function closePlanner() {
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
      if (topBadge) topBadge.textContent = isMine ? '進行中' : '4 種起點';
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
        openStudentPlan(btn.getAttribute('data-edit-plan') || 'month1');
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
        if (planId === 'student-first-pot') {
          openStudentPlan('month1');
          return;
        }
        if (typeof SB.toast === 'function') {
          SB.toast(`已帶入「${plan.badge.split('｜')[1] || plan.badge}・${plan.title}」參考方向！`, '🏃');
        }
      });
    });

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
        aiToggle.querySelector('span').textContent = willOpen ? '收合 AI 案例詢問' : '問 AI 柴寶提供案例';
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
        const title = aiResTitle ? aiResTitle.textContent : 'AI 客製案例';
        if (typeof SB.toast === 'function') {
          SB.toast(`已套用「${title}」，準備進入收支客製步驟！`, '✨');
        }
      });
    }
  }

  const STUDENT_DEFAULT_INCOMES = [
    { name: '父母生活費', amount: 10000 },
    { name: '打工收入', amount: 15000 }
  ];

  const STUDENT_DEFAULT_EXPENSES = [
    { name: '房租', amount: 8000 },
    { name: '手機網路費', amount: 599 },
    { name: '軟體訂閱費（Spotify / iCloud 等）', amount: 290 }
  ];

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

  function buildStudentPlanHTML() {
    const incomeRows = STUDENT_DEFAULT_INCOMES
      .map((item) => createEditableRowHTML(item.name, item.amount, '例如：家教、獎學金'))
      .join('');
    const expenseRows = STUDENT_DEFAULT_EXPENSES
      .map((item) => createEditableRowHTML(item.name, item.amount, '例如：通勤月票、健身房'))
      .join('');

    return `
      <div class="mrs-topbar">
        <button class="mrs-back" id="mrd-close-btn" type="button">
          <span>‹</span><span>返回列表</span>
        </button>
        <div class="mrs-top-title">學生計畫・畢業前第一桶金</div>
        <span class="mrs-top-step" id="mrd-top-stage">第 1 個月</span>
      </div>

      <div class="mrd-scroll" id="mrd-scroll">
        <div class="mrd-hero-banner">
          <span class="mrd-hero-kicker">🎓 學生族理財馬拉松</span>
          <h2 class="mrd-hero-title">畢業前存到第一桶金</h2>
          <p class="mrd-hero-sub" id="mrd-hero-sub">先從第 1 個月開始盤點每月收入與固定大額支出；卡片上所有數字都能隨時或每月回來動態修改，即時重新試算。</p>
          <div class="mrd-hero-board" aria-label="計畫即時資訊板">
            <div class="mrd-hero-board-grid">
              <div class="mrd-hb-cell">
                <div class="mrd-hb-k">已進行天數</div>
                <div class="mrd-hb-v" id="mrd-hb-days">第 18 天</div>
              </div>
              <div class="mrd-hb-cell">
                <div class="mrd-hb-k">目標達成率</div>
                <div class="mrd-hb-v" id="mrd-hb-rate">34%</div>
              </div>
            </div>
            <div class="mrd-hb-track">
              <div class="mrd-hb-fill" id="mrd-hb-fill" style="width:34%;"></div>
            </div>
            <div class="mrd-hb-foot">
              <span id="mrd-hb-saved">目前累積約 $101,800</span>
              <span>目標 $300,000</span>
            </div>
          </div>
        </div>

        <div class="mrd-mode-switch" role="tablist" aria-label="計畫階段檢視">
          <button class="mrd-mode-btn is-active" type="button" data-mrd-mode="month1">第 1 個月（動態設定）</button>
          <button class="mrd-mode-btn" type="button" data-mrd-mode="longterm">AI 複盤後（第 2～24 個月）</button>
        </div>

        <!-- Month 1: Dynamic Income & Expense Card -->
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
            <!-- Section 1: Income -->
            <div class="mrd-sec">
              <div class="mrd-sec-head">
                <span class="mrd-sec-title">💰 每月收入</span>
                <span class="mrd-sec-sum" id="mrd-inc-sum">$25,000</span>
              </div>
              <p class="mrd-edit-hint">可直接點文字修改名稱或金額，也可以刪除或新增一筆收入。</p>
              <div class="mrd-rows" id="mrd-income-list">${incomeRows}</div>
              <button class="mrd-add-btn" id="mrd-add-income" type="button">
                <span>＋</span><span>新增收入欄位</span>
              </button>
            </div>

            <!-- Mini Divider inside the same card -->
            <div class="mrd-mini-divider" role="separator">
              <span>固定大額支出</span>
            </div>

            <!-- Section 2: Fixed Large Expenses -->
            <div class="mrd-sec">
              <div class="mrd-sec-head">
                <span class="mrd-sec-title">📌 固定大額支出費用</span>
                <span class="mrd-sec-sum mrd-sec-sum--exp" id="mrd-exp-sum">$8,889</span>
              </div>
              <p class="mrd-edit-hint">已預先列出學生常見固定開銷，可直接改字、改金額、刪除或按「＋」新增。</p>
              <div class="mrd-rows" id="mrd-expense-list">${expenseRows}</div>
              <div class="mrd-quick-row" aria-label="常見固定支出快選">
                <button class="mrd-quick-chip" type="button" data-quick-exp="通勤月票" data-quick-amt="1200">＋ 通勤月票</button>
                <button class="mrd-quick-chip" type="button" data-quick-exp="學貸／分期" data-quick-amt="2000">＋ 學貸／分期</button>
                <button class="mrd-quick-chip" type="button" data-quick-exp="健身房" data-quick-amt="988">＋ 健身房</button>
                <button class="mrd-quick-chip" type="button" data-quick-exp="水電瓦斯" data-quick-amt="800">＋ 水電瓦斯</button>
                <button class="mrd-quick-chip" type="button" data-quick-exp="保險費" data-quick-amt="1500">＋ 保險費</button>
              </div>
              <button class="mrd-add-btn" id="mrd-add-expense" type="button">
                <span>＋</span><span>新增固定支出</span>
              </button>
            </div>

            <!-- Live Summary -->
            <div class="mrd-summary" id="mrd-summary">
              <div class="mrd-sum-row">
                <span>每月收入小計</span>
                <strong id="mrd-sum-inc">$25,000</strong>
              </div>
              <div class="mrd-sum-row">
                <span>固定大額支出小計</span>
                <strong id="mrd-sum-exp">−$8,889</strong>
              </div>
              <div class="mrd-sum-row mrd-sum-row--net" id="mrd-sum-net-row">
                <span>扣除固定支出後可動用金額</span>
                <strong id="mrd-sum-net">$16,111</strong>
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
              <div class="mrd-card-preview" id="mrd-budget-preview">月存 $3,000・每日生活費 $387</div>
            </div>
            <span class="mrd-chevron" aria-hidden="true">⌄</span>
          </button>

          <div class="mrd-card-body">
            <!-- Pre-filled Snack / Fun Budget Input -->
            <div class="mrd-snack-box">
              <div class="mrd-snack-l">
                <div class="mrd-snack-t">🧋 每月零食／飲料預留金（先扣掉）</div>
                <div class="mrd-snack-sub">先留一筆固定享樂額度，計畫才跑得久</div>
              </div>
              <div class="mrd-amt-wrap">
                <span class="mrd-nt">$</span>
                <input class="mrd-item-amt" id="mrd-snack-input" type="number" inputmode="numeric" min="0" step="100" value="1500" aria-label="每月零食預留金">
              </div>
            </div>

            <!-- Dual Live KPI Cards -->
            <div class="mrd-dual-kpi">
              <div class="mrd-kpi mrd-kpi--save">
                <div class="mrd-kpi-k">每月預計儲蓄</div>
                <div class="mrd-kpi-v" id="mrd-save-val">$3,000</div>
                <div class="mrd-kpi-u">往右拉存更多</div>
              </div>
              <div class="mrd-kpi mrd-kpi--daily" id="mrd-daily-kpi">
                <div class="mrd-kpi-k">每天可用生活費</div>
                <div class="mrd-kpi-v" id="mrd-daily-val">$387</div>
                <div class="mrd-kpi-u">以每月 30 天試算</div>
              </div>
            </div>

            <!-- Horizontal Slider -->
            <div class="mrd-range-wrap">
              <div class="mrd-range-head">
                <span>往左：生活寬鬆</span>
                <span>往右：存錢加速</span>
              </div>
              <input class="mrd-range-input" id="mrd-save-slider" type="range" min="0" max="12000" step="500" value="3000" aria-label="調整每月儲蓄目標">
              <div class="mrd-range-scale">
                <span>$0</span>
                <span id="mrd-slider-mid">$6,000</span>
                <span id="mrd-slider-max">$12,000</span>
              </div>
              <div class="mrd-pace-bar" id="mrd-pace-bar">
                🏃 穩健起步：保留零食金 $1,500，每天還有 $387 生活費
              </div>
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
              <h3 class="mrd-card-h">開啟每日提醒・持續 1 個月領 20 柴寶幣</h3>
              <div class="mrd-card-preview" id="mrd-remind-preview">已開啟每日提醒與 30 天挑戰（達標 +20 柴寶幣）</div>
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
                  <input type="checkbox" id="mrd-sw-remind" checked aria-label="開啟每日記帳提醒通知">
                  <span class="mrd-switch-track"></span>
                </span>
              </label>

              <label class="mrd-switch-item is-on" id="mrd-sw-row-2">
                <div class="mrd-switch-copy">
                  <div class="mrd-switch-t">
                    <span>🪙 連續記帳 1 個月挑戰</span>
                    <span class="mrd-coin-tag">達標 +20 柴寶幣</span>
                  </div>
                  <div class="mrd-switch-p">打開並持續記帳滿 1 個月，即可獲得 20 元柴寶幣獎勵</div>
                </div>
                <span class="mrd-switch">
                  <input type="checkbox" id="mrd-sw-challenge" checked aria-label="參加連續記帳 1 個月領 20 柴寶幣挑戰">
                  <span class="mrd-switch-track"></span>
                </span>
              </label>
            </div>

            <div class="mrd-reward-banner is-active" id="mrd-reward-banner">
              🎉 已開啟每日提醒並加入 1 個月挑戰！持續達標即可領取 +20 柴寶幣
            </div>
          </div>
        </section>

        <!-- Custom Modular Tool Tray -->
        <div class="mrd-tray" aria-label="自由組裝理財積木庫">
          <div class="mrd-tray-head">
            <span class="mrd-tray-title">🧩 自由組裝理財積木</span>
            <span class="mrd-tray-sub">點選即可放入或移出工作流</span>
          </div>
          <div class="mrd-tray-chips">
            <button class="mrd-tray-chip is-on" type="button" data-mod-toggle="emergency">✓ 緊急預備金設定器</button>
            <button class="mrd-tray-chip is-on" type="button" data-mod-toggle="ratio">✓ 收支佔比圓餅圖</button>
            <button class="mrd-tray-chip is-on" type="button" data-mod-toggle="dca">✓ 定期定額試算積木</button>
          </div>
        </div>

        <!-- Modular Block A: Emergency Fund Calculator -->
        <div class="mrd-mod-slot" data-mod-slot="emergency">
          <div class="mrd-block-conn" aria-hidden="true">
            <span class="mrd-block-conn-line"></span>
            <span class="mrd-block-conn-dot"></span>
          </div>
          <section class="mrd-card" id="mrd-mod-ef-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-ef-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜緊急預備金設定器</span>
                <h3 class="mrd-card-h">鎖定 3～6 個月安全緩衝水位</h3>
                <div class="mrd-card-preview" id="mrd-ef-preview">安全水位 $45,000（3 個月必要開銷）</div>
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
                  <input class="mrd-item-amt" id="mrd-ef-base" type="number" inputmode="numeric" min="0" step="500" value="15000" aria-label="每月必要開銷">
                </div>
              </div>
              <div class="mrd-seg-row" role="group" aria-label="選擇緩衝月數">
                <button class="mrd-seg-btn is-active" type="button" data-ef-months="3">3 個月</button>
                <button class="mrd-seg-btn" type="button" data-ef-months="4">4 個月</button>
                <button class="mrd-seg-btn" type="button" data-ef-months="5">5 個月</button>
                <button class="mrd-seg-btn" type="button" data-ef-months="6">6 個月</button>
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

        <!-- Modular Block B: Spending Ratio Pie Chart & Alert Ring -->
        <div class="mrd-mod-slot" data-mod-slot="ratio">
          <div class="mrd-block-conn" aria-hidden="true">
            <span class="mrd-block-conn-line"></span>
            <span class="mrd-block-conn-dot"></span>
          </div>
          <section class="mrd-card" id="mrd-mod-ratio-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-ratio-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜收支佔比圓餅圖</span>
                <h3 class="mrd-card-h">即時檢視固定支出・生活費・儲蓄比例</h3>
                <div class="mrd-card-preview" id="mrd-ratio-preview">固定 36%・生活 52%・儲蓄 12%</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="mrd-card-body">
              <div class="mrd-donut-wrap">
                <div class="mrd-donut" id="mrd-donut">
                  <div class="mrd-donut-hole">
                    <div class="mrd-donut-pct" id="mrd-donut-save-pct">12%</div>
                    <div class="mrd-donut-lbl">儲蓄率</div>
                  </div>
                </div>
                <div class="mrd-legend">
                  <div class="mrd-leg-row">
                    <span class="mrd-leg-l"><span class="mrd-leg-dot" style="background:#2563EB;"></span>固定大額支出</span>
                    <strong id="mrd-leg-fixed">36%</strong>
                  </div>
                  <div class="mrd-leg-row">
                    <span class="mrd-leg-l"><span class="mrd-leg-dot" style="background:#F59E0B;"></span>生活＋零食預算</span>
                    <strong id="mrd-leg-living">52%</strong>
                  </div>
                  <div class="mrd-leg-row">
                    <span class="mrd-leg-l"><span class="mrd-leg-dot" style="background:#16A34A;"></span>每月預計儲蓄</span>
                    <strong id="mrd-leg-save">12%</strong>
                  </div>
                </div>
              </div>
              <div class="mrd-pace-bar" id="mrd-ratio-alert">✅ 固定支出低於 50%，收支比例健康！</div>
            </div>
          </section>
        </div>

        <!-- Modular Block C: DCA Simulator (Education Mode) -->
        <div class="mrd-mod-slot" data-mod-slot="dca">
          <div class="mrd-block-conn" aria-hidden="true">
            <span class="mrd-block-conn-line"></span>
            <span class="mrd-block-conn-dot"></span>
          </div>
          <section class="mrd-card" id="mrd-mod-dca-card">
            <button class="mrd-card-toggle" type="button" data-card-collapse="mrd-mod-dca-card" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">🧩 自訂積木｜定期定額試算積木</span>
                <h3 class="mrd-card-h">模擬長期紀律投入與複利情境</h3>
                <div class="mrd-card-preview" id="mrd-dca-preview">月投 $3,000 × 2 年・情境試算 $75,558</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>
            <div class="mrd-card-body">
              <div class="mrd-dca-grid">
                <div class="mrd-dca-field">
                  <label for="mrd-dca-amt">每月投入金額（NT$）</label>
                  <input id="mrd-dca-amt" type="number" inputmode="numeric" min="500" step="500" value="3000">
                </div>
                <div class="mrd-dca-field">
                  <label for="mrd-dca-yrs">投入年數（年）</label>
                  <input id="mrd-dca-yrs" type="number" inputmode="numeric" min="1" max="30" step="1" value="2">
                </div>
              </div>
              <div class="mrd-seg-row" role="group" aria-label="選擇情境年化假設">
                <button class="mrd-seg-btn" type="button" data-dca-rate="3">保守假設 3%</button>
                <button class="mrd-seg-btn is-active" type="button" data-dca-rate="5">穩健假設 5%</button>
                <button class="mrd-seg-btn" type="button" data-dca-rate="7">積極假設 7%</button>
              </div>
              <div class="mrd-dca-bars">
                <div>
                  <div class="mrd-dca-bar-h">
                    <span>累計投入本金</span>
                    <strong id="mrd-dca-principal">$72,000</strong>
                  </div>
                  <div class="mrd-dca-track"><div class="mrd-dca-fill" id="mrd-dca-bar-p" style="width:95%;background:#93C5FD;"></div></div>
                </div>
                <div>
                  <div class="mrd-dca-bar-h">
                    <span>情境試算總額（含複利假設）</span>
                    <strong style="color:#15803D;" id="mrd-dca-total">$75,558</strong>
                  </div>
                  <div class="mrd-dca-track"><div class="mrd-dca-fill" id="mrd-dca-bar-t" style="width:100%;background:#16A34A;"></div></div>
                </div>
              </div>
              <p class="mrd-dca-note">※ 以上為定期定額複利教學試算，假設年化報酬率僅供理解複利概念，實際市場具波動與虧損風險，不保證獲利。</p>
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
            把這塊積木放上後，第 1 個月的工作流就先停在這裡。後面的遠期目標暫不展開，等下個月指定日期由 AI 柴寶自動幫你複盤，再接上下一階段的積木。
          </p>

          <label class="mrd-switch-item" id="mrd-ai-sw-row" style="background:rgba(255,255,255,0.14);border-color:rgba(255,255,255,0.3);margin-bottom:12px;">
            <div class="mrd-switch-copy">
              <div class="mrd-switch-t" style="color:#ffffff;">
                <span>🔔 開啟下個月 AI 複盤通知</span>
              </div>
              <div class="mrd-switch-p" style="color:rgba(255,255,255,0.86);">打開才會於指定日期通知並啟動 AI 複盤；關閉則不會自動複盤</div>
            </div>
            <span class="mrd-switch">
              <input type="checkbox" id="mrd-sw-ai-review" checked aria-label="開啟下個月 AI 複盤通知">
              <span class="mrd-switch-track"></span>
            </span>
          </label>

          <div class="mrd-review-box" id="mrd-review-box">
            <div class="mrd-review-row">
              <label class="mrd-review-label" for="mrd-review-day">📅 下個月複盤通知日期</label>
              <select class="mrd-review-select" id="mrd-review-day" aria-label="選擇下個月複盤日期">
                ${Array.from({ length: 28 }, (_, i) => {
                  const d = i + 1;
                  return `<option value="${d}"${d === 1 ? ' selected' : ''}>下個月 ${d} 號</option>`;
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

        <!-- Month 2~24 AI Long-Term Plan Block (shown in longterm mode) -->
        <div id="mrd-longterm-wrap" hidden>
          <div class="mrd-block-conn" aria-hidden="true">
            <span class="mrd-block-conn-line"></span>
            <span class="mrd-block-conn-dot"></span>
          </div>

          <section class="mrd-card" id="mrd-longterm-card">
            <button class="mrd-card-toggle" id="mrd-longterm-toggle" type="button" aria-expanded="true">
              <div class="mrd-card-head-l">
                <span class="mrd-phase-pill">第 2～24 個月｜AI 已生成遠期目標</span>
                <h3 class="mrd-card-h">每月執行節奏與 3 階段里程碑</h3>
                <div class="mrd-card-preview">月存 $6,000・享樂金 $1,500・目標 NT$300,000</div>
              </div>
              <span class="mrd-chevron" aria-hidden="true">⌄</span>
            </button>

            <div class="mrd-card-body">
              <div class="mrd-lt-routine">
                <div class="mrd-lt-routine-t">🔁 每月固定執行節奏（依第 1 個月複盤結果調整）</div>
                <ul class="mrd-lt-routine-ul">
                  <li>生活費／打工薪資入帳自動轉存 <strong>$6,000</strong> 至目標專戶</li>
                  <li>固定保留 <strong>$1,500</strong> 零食與飲料享樂預算，維持零壓力</li>
                  <li>每月指定日由 AI 柴寶自動檢視進度並提醒是否微調</li>
                </ul>
              </div>

              <div class="mrd-lt-list">
                <div class="mrd-lt-item">
                  <div class="mrd-lt-top">
                    <span class="mrd-lt-step">階段 1｜第 2～6 個月（習慣穩固期）</span>
                    <span class="mrd-lt-badge">🪙 +20 柴寶幣</span>
                  </div>
                  <p class="mrd-lt-desc">先存滿 3 個月緊急預備金，維持每週記帳檢視，確認每月 $6,000 儲蓄節奏可長期負擔。</p>
                </div>
                <div class="mrd-lt-item">
                  <div class="mrd-lt-top">
                    <span class="mrd-lt-step">階段 2｜第 7～18 個月（認識工具期）</span>
                    <span class="mrd-lt-badge">🪙 +30 柴寶幣</span>
                  </div>
                  <p class="mrd-lt-desc">完成風險屬性與工具認識後，以部分閒置資金嘗試小額定期定額累積（投資具波動風險，不保證獲利）。</p>
                </div>
                <div class="mrd-lt-item">
                  <div class="mrd-lt-top">
                    <span class="mrd-lt-step">階段 3｜第 19～24 個月（畢業衝刺期）</span>
                    <span class="mrd-lt-badge">🏁 目標 $300,000</span>
                  </div>
                  <p class="mrd-lt-desc">搭配寒暑假打工與獎學金加成，檢視總進度並穩步衝過畢業前第一桶金終點線。</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <button class="mrd-launch-btn" id="mrd-save-all-btn" type="button" style="margin-top:4px;">
          <span>💾 儲存設定</span>
        </button>

        <p class="mr-disclaimer">以上收支欄位僅供個人理財馬拉松試算與規劃使用，資料保留於本機，不會取代正式銀行審核。</p>
      </div>
    `;
  }

  function openStudentPlan(mode) {
    const host = document.getElementById('bk-marathon');
    if (!host) return;
    let overlay = host.querySelector('#mr-student-plan');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'mr-student-plan';
      overlay.className = 'mrd-overlay';
      overlay.innerHTML = buildStudentPlanHTML();
      host.appendChild(overlay);
      bindStudentPlanEvents(overlay);
    }
    overlay.hidden = false;
    if (typeof overlay._setMode === 'function') {
      overlay._setMode(mode === 'longterm' ? 'longterm' : 'month1');
    }
    const scroller = overlay.querySelector('#mrd-scroll');
    if (scroller) scroller.scrollTop = 0;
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

  function openPlanOverview(mode) {
    const host = document.getElementById('bk-marathon');
    if (!host) return;
    const isLT = mode === 'longterm';
    const m1 = SB.marathon.studentPlanMonth1 || {};
    const saveAmt = isLT ? 6000 : (m1.monthlySavingsTarget ?? 3000);
    const snackAmt = m1.snackBudget ?? 1500;
    const reviewDay = m1.aiReviewDayNextMonth ?? 1;
    const days = isLT ? 45 : 18;
    const rate = isLT ? 95 : 92;
    const remainDays = 730 - days;
    const fmtN = (n) => '$' + Math.round(n).toLocaleString('en-US');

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
        <div class="mrd-hero-banner">
          <span class="mrd-hero-kicker">${isLT ? '✨ AI 已複盤｜第 2～24 個月' : '🎓 第 1 個月起步'}</span>
          <h2 class="mrd-hero-title">畢業前存到第一桶金</h2>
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
              <span>目標 $300,000</span>
            </div>
          </div>
        </div>

        <section class="mrv-card">
          <h3 class="mrv-h"><span>📊 目前設定摘要</span></h3>
          <div class="mrv-row"><span>每月預計儲蓄目標</span><strong>${fmtN(saveAmt)} / 月</strong></div>
          <div class="mrv-row"><span>每月零食／飲料預留金</span><strong>${fmtN(snackAmt)} / 月</strong></div>
          <div class="mrv-row"><span>每日記帳提醒與 30 天挑戰</span><strong>${m1.dailyReminder === false ? '未開啟' : '已開啟（+20 柴寶幣）'}</strong></div>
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
            <span class="mrv-pill">④ 緊急預備金設定器</span>
            <span class="mrv-pill">⑤ 收支佔比圓餅圖</span>
            <span class="mrv-pill">⑥ 定期定額試算積木</span>
            <span class="mrv-pill">⑦ AI 下月 ${reviewDay} 號複盤積木</span>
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
      </div>
    `;
    overlay.hidden = false;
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
        openStudentPlan(isLT ? 'longterm' : 'month1');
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

  function bindStudentPlanEvents(overlay) {
    const closeBtn = overlay.querySelector('#mrd-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeStudentPlan);

    const modeBtns = Array.from(overlay.querySelectorAll('[data-mrd-mode]'));
    const ltWrap = overlay.querySelector('#mrd-longterm-wrap');
    const ltCard = overlay.querySelector('#mrd-longterm-card');
    const ltToggle = overlay.querySelector('#mrd-longterm-toggle');
    const topStage = overlay.querySelector('#mrd-top-stage');
    const heroSub = overlay.querySelector('#mrd-hero-sub');
    const hbDaysEl = overlay.querySelector('#mrd-hb-days');
    const hbRateEl = overlay.querySelector('#mrd-hb-rate');
    const hbFillEl = overlay.querySelector('#mrd-hb-fill');
    const hbSavedEl = overlay.querySelector('#mrd-hb-saved');
    let currentMode = 'month1';

    function syncHeroBoard(saveTarget) {
      const days = currentMode === 'longterm' ? 45 : 18;
      const baseSaved = 100000;
      const monthly = typeof saveTarget === 'number' ? saveTarget : (saveSlider ? Number(saveSlider.value) : 3000);
      const accumulated = Math.round(baseSaved + (monthly * (days / 30)));
      const rate = Math.min(100, Math.max(0, Math.round((accumulated / 300000) * 100)));
      if (hbDaysEl) hbDaysEl.textContent = `第 ${days} 天`;
      if (hbRateEl) hbRateEl.textContent = `${rate}%`;
      if (hbFillEl) hbFillEl.style.width = `${rate}%`;
      if (hbSavedEl) hbSavedEl.textContent = `目前累積約 $${accumulated.toLocaleString('en-US')}`;
    }

    function setMode(mode) {
      currentMode = mode === 'longterm' ? 'longterm' : 'month1';
      const isLT = currentMode === 'longterm';
      modeBtns.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-mrd-mode') === currentMode));
      if (ltWrap) ltWrap.hidden = !isLT;
      if (topStage) topStage.textContent = isLT ? '第 2～24 月' : '第 1 個月';
      if (heroSub) {
        heroSub.textContent = isLT
          ? '已完成第 1 個月複盤！AI 柴寶已為你展開第 2～24 個月每月執行節奏與階段里程碑，所有數字仍可隨時動態調整。'
          : '先從第 1 個月開始盤點每月收入與固定大額支出；卡片上所有數字都能隨時或每月回來動態修改，即時重新試算。';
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
      const maxSave = Math.max(0, Math.floor(Math.max(0, afterSnack) / 500) * 500);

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

    // Custom Modular Blocks: Tray + Emergency Fund + Spending Ratio Donut + DCA Simulator
    let efMonths = 3;
    let dcaRate = 5;
    let lastCashflow = { inc: 25000, exp: 8889, saveTarget: 3000 };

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

    function syncModBlocks(inc, exp, saveTarget) {
      if (inc !== undefined) lastCashflow = { inc, exp, saveTarget };
      const c = lastCashflow;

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

      // 3. DCA Simulator (Compound Monthly Future Value)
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
    }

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

    // Card 3: Daily reminder & 20-coin challenge toggles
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
          rewardBanner.textContent = '🎉 已開啟每日提醒並加入 1 個月挑戰！持續達標即可領取 +20 柴寶幣';
        } else if (rOn && !cOn) {
          rewardBanner.textContent = '🔔 已開啟每日記帳提醒；打開下方挑戰開關即可累計滿 1 個月領 +20 柴寶幣';
        } else if (!rOn && cOn) {
          rewardBanner.textContent = '🪙 已加入 1 個月挑戰；建議同時開啟每日提醒，更容易穩穩拿到 +20 柴寶幣';
        } else {
          rewardBanner.textContent = '目前未開啟每日提醒與挑戰，隨時可打開開始累計 +20 柴寶幣';
        }
      }
      if (remindPreview) {
        if (rOn && cOn) remindPreview.textContent = '已開啟每日提醒與 1 個月挑戰（達標 +20 柴寶幣）';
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

    if (saveAllBtn) {
      saveAllBtn.addEventListener('click', () => {
        const saveTarget = saveSlider ? Number(saveSlider.value) : 0;
        const snack = snackInput ? Number(snackInput.value) || 0 : 0;
        const reviewEnabled = Boolean(swAiReview && swAiReview.checked);
        const reviewDay = reviewSelect ? Number(reviewSelect.value) || 1 : 1;
        SB.marathon.studentPlanMonth1 = {
          snackBudget: snack,
          monthlySavingsTarget: saveTarget,
          dailyReminder: Boolean(swRemind && swRemind.checked),
          thirtyDayChallenge: Boolean(swChallenge && swChallenge.checked),
          aiReviewEnabled: reviewEnabled,
          aiReviewDayNextMonth: reviewDay
        };
        if (typeof SB.toast === 'function') {
          const revMsg = reviewEnabled ? `下個月 ${reviewDay} 號開啟 AI 複盤通知` : '未開啟 AI 複盤通知';
          SB.toast(`已儲存計畫設定（月存 ${fmt(saveTarget)}・${revMsg}）！`, '💾');
        }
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
      el.hidden = false;
      const main = el.querySelector('#mr-main');
      if (main) main.scrollTop = 0;
      closeStory();
      closePlanner();
      closeStudentPlan();
      closePlanOverview();
    }
  }

  function close() {
    closeStory();
    closePlanner();
    closeStudentPlan();
    closePlanOverview();
    const el = document.getElementById('bk-marathon');
    if (el) el.hidden = true;
  }

  SB.marathon = {
    init, open, close,
    openStory, closeStory,
    openPlanner, closePlanner,
    openStudentPlan, closeStudentPlan,
    openPlanOverview, closePlanOverview,
    selectedPlan: null
  };
})();
