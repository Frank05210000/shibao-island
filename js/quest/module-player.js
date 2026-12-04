/* 柴寶島 — RPG 冒險「情境學習模組播放器」（SB.questPlayer）
   全螢幕 overlay 播放單一情境學習模組：故事 → 知識 → 任務（4 型）→ 模擬（6 型）→ 測驗 → 推薦 → 獎勵。
   不直接寫入 SB.state，所有進度透過 SB.setQuestScenario / SB.markQuestStep / SB.recordConcept。 */
(function () {
  'use strict';
  const SB = (window.SB = window.SB || {});
  const h = (...a) => SB.h(...a);

  const ALL_STEPS = [
    { id: 'story',     label: '故事', icon: '📖' },
    { id: 'knowledge', label: '知識', icon: '💡' },
    { id: 'task',      label: '任務', icon: '🧩' },
    { id: 'sim',       label: '模擬', icon: '🎛️' },
    { id: 'quiz',      label: '測驗', icon: '📝' },
    { id: 'recommend', label: '推薦', icon: '🏦' },
    { id: 'reward',    label: '獎勵', icon: '🏆' },
  ];

  const CSS = `
.qp{display:flex;flex-direction:column;min-height:100%;padding:12px 14px 28px;background:var(--bg,#F6F6F6);color:var(--ink,#18202C);font-family:var(--round);box-sizing:border-box}
.qp *,.qp *::before,.qp *::after{box-sizing:border-box}
.qp-reduced,.qp-reduced *{animation:none!important;transition:none!important}

/* Top scenario & step bar */
.qp-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px}
.qp-meta-sc{display:inline-flex;align-items:center;gap:6px;font:700 13px/1.3 var(--round);color:var(--ink,#18202C)}
.qp-meta-badges{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.qp-badge{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:var(--r-pill,999px);font:700 11.5px/1.2 var(--round);background:var(--pill,#EEF1F5);color:var(--ink-2,#4B5565);white-space:nowrap}
.qp-badge.main{background:var(--chb-red-soft,#FDECEB);color:var(--chb-red,#C82B24)}
.qp-badge.side{background:var(--p-sky,#E5F0FB);color:#1D4ED8}
.qp-badge.ok{background:var(--ok-soft,#E6F6F0);color:var(--ok,#12805C)}

.qp-steps{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-bottom:14px;background:var(--card,#fff);padding:6px;border-radius:16px;box-shadow:var(--shadow-sm,0 1px 3px rgba(15,23,42,.06))}
.qp-step{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:44px;padding:4px 2px;border-radius:12px;border:none;background:transparent;color:var(--ink-3,#7A8699);font:600 11px/1.1 var(--round);cursor:default;transition:background .15s,color .15s}
.qp-step-dot{width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font:700 10px var(--num);background:var(--pill,#EEF1F5);color:var(--ink-3,#7A8699)}
.qp-step.can{cursor:pointer;color:var(--ink-2,#4B5565)}
.qp-step.done .qp-step-dot{background:var(--ok-soft,#E6F6F0);color:var(--ok,#12805C)}
.qp-step.active{background:var(--chb-red-soft,#FDECEB);color:var(--chb-red,#C82B24);font-weight:700}
.qp-step.active .qp-step-dot{background:var(--chb-red,#C82B24);color:#fff}

/* Shared cards & typography */
.qp-card{background:var(--card,#fff);border-radius:22px;padding:16px;margin-bottom:12px;box-shadow:var(--shadow-sm,0 1px 3px rgba(15,23,42,.06))}
.qp-h{margin:0 0 8px;font:700 18px/1.35 var(--round);color:var(--ink,#18202C)}
.qp-sub{margin:0 0 12px;font:500 13.5px/1.6 var(--round);color:var(--ink-2,#4B5565)}
.qp-p{margin:0 0 10px;font:400 14.5px/1.7 var(--round);color:var(--ink,#18202C)}
.qp-p:last-child{margin-bottom:0}
.qp-kicker{display:inline-flex;align-items:center;gap:5px;padding:4px 10px;border-radius:999px;font:700 11.5px var(--round);background:var(--p-yellow,#FFF6DA);color:#8A5B00;margin-bottom:8px}

/* Buttons */
.qp-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:auto;padding-top:10px}
.qp-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:10px 14px;border-radius:var(--r-pill,999px);border:none;font:700 14.5px/1.25 var(--round);cursor:pointer;background:var(--chb-red,#C82B24);color:#fff;flex:1 1 130px;text-align:center;transition:opacity .15s}
.qp-btn:active{opacity:.85}
.qp-btn[disabled]{opacity:.42;pointer-events:none}
.qp-btn.alt{background:var(--pill,#EEF1F5);color:var(--ink,#18202C)}
.qp-btn.mint{background:#1F7A6F;color:#fff}
.qp-btn.sun{background:var(--chb-yellow,#FFC72C);color:var(--ink,#18202C)}

/* Story & NPC dialogue */
.qp-comic{display:block;width:100%;height:auto;aspect-ratio:3/4;object-fit:cover;border-radius:18px;margin:0 0 12px;background:var(--surface-warm,#FAF8F5)}
.qp-story-box{background:var(--surface-warm,#FAF8F5);border:1px solid var(--border-1,#E3E8EF);border-radius:18px;padding:14px;margin-bottom:14px}
.qp-chat{display:flex;flex-direction:column;gap:10px;margin:10px 0 12px}
.qp-line{display:flex;align-items:flex-end;gap:8px}
.qp-line.qp-new{animation:qpIn .22s ease-out both}
.qp-line.npc{flex-direction:row-reverse}
@keyframes qpIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.qp-av{width:40px;height:40px;border-radius:50%;flex:none;display:grid;place-items:center;font-size:21px;border:2px solid transparent}
.qp-line.captain .qp-av{background:var(--p-yellow,#FFF6DA);border-color:#F3C653}
.qp-line.npc .qp-av{background:var(--p-sky,#E5F0FB);border-color:#B6D4F4}
.qp-bub-wrap{max-width:80%;display:flex;flex-direction:column;gap:3px}
.qp-line.npc .qp-bub-wrap{align-items:flex-end}
.qp-who{font:700 11.5px var(--round);color:var(--ink-2,#4B5565);padding:0 4px}
.qp-bub{padding:10px 13px;border-radius:16px;font:500 14px/1.55 var(--round);color:var(--ink,#18202C);word-break:break-word}
.qp-line.captain .qp-bub{background:#FFF8E7;border:1px solid #F7DF9C;border-bottom-left-radius:4px}
.qp-line.npc .qp-bub{background:#EFF6FF;border:1px solid #CFE3FA;border-bottom-right-radius:4px}
.qp-tap-hint{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:46px;padding:10px 14px;border-radius:16px;border:1.5px dashed var(--border-2,#CDD5DF);background:var(--surface-1,#F7F8FA);color:var(--ink-2,#4B5565);font:700 14px var(--round);cursor:pointer;margin-top:6px}
.qp-tap-hint:active{opacity:.8}

/* Knowledge cards */
.qp-know-list{display:grid;gap:10px;margin-bottom:12px}
.qp-know{display:flex;align-items:flex-start;gap:12px;background:var(--card,#fff);border-radius:18px;padding:14px;box-shadow:var(--shadow-sm,0 1px 3px rgba(15,23,42,.06))}
.qp-know-ic{width:42px;height:42px;border-radius:14px;flex:none;display:grid;place-items:center;font-size:22px;background:var(--p-mint,#DFF3F1)}
.qp-know-b{flex:1;min-width:0}
.qp-know-b h4{margin:0 0 4px;font:700 15px/1.35 var(--round);color:var(--ink,#18202C)}
.qp-know-b p{margin:0;font:400 13.5px/1.6 var(--round);color:var(--ink-2,#4B5565)}

/* Task shared & choice / quiz options */
.qp-opts{display:grid;gap:8px;margin:10px 0}
.qp-opt{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:48px;padding:12px 14px;border-radius:16px;border:1.5px solid var(--border-1,#E3E8EF);background:var(--surface-1,#F7F8FA);color:var(--ink,#18202C);font:500 14px/1.45 var(--round);text-align:left;cursor:pointer;transition:background .15s,border-color .15s}
.qp-opt:active{opacity:.85}
.qp-opt-k{width:24px;height:24px;border-radius:50%;flex:none;display:grid;place-items:center;background:#fff;border:1px solid var(--border-2,#CDD5DF);font:700 12px var(--num);color:var(--ink-2,#4B5565);margin-top:1px}
.qp-opt.correct{background:var(--ok-soft,#E6F6F0);border-color:var(--ok,#12805C);color:#0E6247;font-weight:600}
.qp-opt.correct .qp-opt-k{background:var(--ok,#12805C);border-color:var(--ok,#12805C);color:#fff}
.qp-opt.wrong{background:var(--danger-soft,#FEE2E2);border-color:var(--danger,#C82B24);color:#9B1C1C;font-weight:600}
.qp-opt.wrong .qp-opt-k{background:var(--danger,#C82B24);border-color:var(--danger,#C82B24);color:#fff}
.qp-opt[disabled]{cursor:default}

.qp-explain{padding:12px 14px;border-radius:16px;font:500 13.5px/1.6 var(--round);margin-top:10px;background:var(--p-mint,#DFF3F1);color:#14594F}
.qp-explain.warn{background:var(--warn-soft,#FEF3C7);color:#8A4B08}
.qp-explain.bad{background:var(--danger-soft,#FEE2E2);color:#9B1C1C}

/* Task: order */
.qp-order-list{display:grid;gap:8px;margin:10px 0}
.qp-order-row{display:flex;align-items:center;gap:8px;padding:10px 10px 10px 12px;border-radius:16px;border:1.5px solid var(--border-1,#E3E8EF);background:var(--surface-1,#F7F8FA)}
.qp-order-row.ok{background:var(--ok-soft,#E6F6F0);border-color:var(--ok,#12805C)}
.qp-order-row.bad{background:var(--danger-soft,#FEE2E2);border-color:var(--danger,#C82B24)}
.qp-order-n{width:26px;height:26px;border-radius:50%;flex:none;display:grid;place-items:center;background:var(--ink,#18202C);color:#fff;font:700 12px var(--num)}
.qp-order-txt{flex:1;min-width:0;font:500 13.5px/1.45 var(--round);color:var(--ink,#18202C)}
.qp-order-btns{display:flex;gap:4px;flex:none}
.qp-mv{width:44px;height:44px;border-radius:12px;border:1px solid var(--border-2,#CDD5DF);background:#fff;color:var(--ink,#18202C);font:700 14px var(--round);display:grid;place-items:center;cursor:pointer}
.qp-mv[disabled]{opacity:.35;pointer-events:none}
.qp-correct-order{margin:10px 0 0;padding:12px 14px;border-radius:14px;background:var(--surface-1,#F7F8FA);border:1px solid var(--border-1,#E3E8EF);font:500 13px/1.6 var(--round);color:var(--ink,#18202C)}
.qp-correct-order ol{margin:6px 0 0;padding-left:20px}

/* Task: checklist */
.qp-chk-list{display:grid;gap:8px;margin:10px 0}
.qp-chk-item{border-radius:16px;border:1.5px solid var(--border-1,#E3E8EF);background:var(--surface-1,#F7F8FA);overflow:hidden}
.qp-chk-btn{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:48px;padding:12px;text-align:left;cursor:pointer;font:500 14px/1.45 var(--round);color:var(--ink,#18202C)}
.qp-chk-box{width:22px;height:22px;border-radius:6px;flex:none;margin-top:1px;border:2px solid var(--border-2,#CDD5DF);background:#fff;display:grid;place-items:center;font:700 13px var(--round);color:#fff}
.qp-chk-item.checked .qp-chk-box{background:var(--chb-red,#C82B24);border-color:var(--chb-red,#C82B24)}
.qp-chk-item.res-ok{border-color:var(--ok,#12805C);background:var(--ok-soft,#E6F6F0)}
.qp-chk-item.res-bad{border-color:var(--danger,#C82B24);background:var(--danger-soft,#FEE2E2)}
.qp-chk-exp{padding:0 12px 10px 44px;font:500 12.5px/1.5 var(--round);color:var(--ink-2,#4B5565)}

/* Task: allocate & Sim sliders */
.qp-ctrl{margin-bottom:12px}
.qp-ctrl-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:5px;font:600 13.5px var(--round);color:var(--ink,#18202C)}
.qp-ctrl-val{font:700 15px var(--num);color:var(--chb-red,#C82B24);white-space:nowrap}
.qp-range{width:100%;height:8px;border-radius:999px;background:var(--pill,#EEF1F5);outline:none;-webkit-appearance:none;appearance:none;cursor:pointer;margin:8px 0}
.qp-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:24px;height:24px;border-radius:50%;background:#fff;border:2.5px solid var(--chb-red,#C82B24);box-shadow:0 2px 6px rgba(0,0,0,.16);cursor:grab}
.qp-range::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#fff;border:2.5px solid var(--chb-red,#C82B24);box-shadow:0 2px 6px rgba(0,0,0,.16);cursor:grab}
.qp-num{width:100%;min-height:44px;padding:8px 12px;border-radius:12px;border:1.5px solid var(--border-2,#CDD5DF);background:#fff;font:700 15px var(--num);color:var(--ink,#18202C)}
.qp-sum-bar{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-radius:14px;font:700 14px var(--round);margin-bottom:12px;background:var(--warn-soft,#FEF3C7);color:#8A4B08}
.qp-sum-bar.ok{background:var(--ok-soft,#E6F6F0);color:var(--ok,#12805C)}
.qp-sum-bar.over{background:var(--danger-soft,#FEE2E2);color:var(--danger,#C82B24)}
.qp-bucket-hint{margin:4px 0 0;font:500 12.5px/1.5 var(--round);color:#14594F;background:var(--p-mint,#DFF3F1);padding:6px 10px;border-radius:10px}

/* Sim result widgets */
.qp-stat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}
.qp-stat-grid.cols3{grid-template-columns:repeat(3,minmax(0,1fr))}
.qp-stat{background:var(--surface-1,#F7F8FA);border-radius:14px;padding:10px 8px;text-align:center}
.qp-stat small{display:block;font:600 11px/1.3 var(--round);color:var(--ink-2,#4B5565);margin-bottom:3px}
.qp-stat b{display:block;font:700 15px/1.2 var(--num);color:var(--ink,#18202C);word-break:break-word}
.qp-stat b.accent{color:var(--chb-red,#C82B24)}
.qp-stat b.ok{color:var(--ok,#12805C)}

.qp-bar-track{height:10px;border-radius:999px;background:var(--pill,#EEF1F5);overflow:hidden;margin:6px 0}
.qp-bar-fill{height:100%;border-radius:999px;background:var(--chb-red,#C82B24);transition:width .2s ease}
.qp-bar-fill.ok{background:var(--ok,#12805C)}
.qp-bar-fill.warn{background:#D97706}
.qp-bar-fill.bad{background:var(--danger,#C82B24)}

.qp-compare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:10px 0}
.qp-comp-col{background:var(--surface-1,#F7F8FA);border:1.5px solid var(--border-1,#E3E8EF);border-radius:16px;padding:12px 10px}
.qp-comp-col.hl{background:#FFF8E7;border-color:#F3C653}
.qp-comp-col h5{margin:0 0 8px;font:700 13px var(--round);color:var(--ink,#18202C)}
.qp-comp-kv{display:flex;flex-direction:column;gap:2px;margin-bottom:6px;font:500 12px var(--round);color:var(--ink-2,#4B5565)}
.qp-comp-kv b{font:700 14.5px var(--num);color:var(--ink,#18202C)}

.qp-fx-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:10px}
.qp-chart-box{background:var(--surface-1,#F7F8FA);border-radius:16px;padding:10px;margin:10px 0}
.qp-chart-legend{display:flex;gap:12px;justify-content:center;font:600 11.5px var(--round);color:var(--ink-2,#4B5565);margin-top:6px}
.qp-chart-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:middle}

.qp-gap-item{background:var(--surface-1,#F7F8FA);border-radius:16px;padding:12px;margin-bottom:10px}
.qp-gap-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font:700 14px var(--round)}
.qp-gap-note{font:500 12.5px/1.5 var(--round);color:var(--ink-2,#4B5565);margin-top:6px}

.qp-takeaway{background:var(--p-yellow,#FFF6DA);border-left:4px solid var(--chb-gold,#E5A910);border-radius:14px;padding:12px 14px;font:600 13.5px/1.55 var(--round);color:#5C3D00;margin-top:10px}
.qp-disclaimer{font:500 11.5px/1.5 var(--round);color:var(--ink-3,#7A8699);text-align:center;margin:8px 0 4px}

/* Quiz result */
.qp-score-box{text-align:center;padding:18px 14px;background:var(--card,#fff);border-radius:22px;margin-bottom:12px;box-shadow:var(--shadow-sm,0 1px 3px rgba(15,23,42,.06))}
.qp-score-num{font:800 44px/1.1 var(--num);color:var(--chb-red,#C82B24);margin:6px 0}
.qp-score-num.ok{color:var(--ok,#12805C)}

/* Recommend (distinct deep brand card) */
.qp-rec-tag{display:inline-flex;align-items:center;gap:5px;padding:4px 12px;border-radius:999px;font:700 12px var(--round);background:var(--surface-2,#EEF1F5);color:var(--ink-2,#4B5565);margin-bottom:10px}
.qp-rec-card{background:linear-gradient(135deg,#991B1B 0%,var(--chb-red,#C82B24) 55%,#7F1D1D 100%);color:#fff;border-radius:22px;padding:18px 16px;margin-bottom:12px;box-shadow:0 10px 24px rgba(153,27,27,.22)}
.qp-rec-card h4{margin:0 0 6px;font:700 16.5px/1.35 var(--round);color:#fff}
.qp-rec-card p{margin:0;font:400 13.5px/1.6 var(--round);color:rgba(255,255,255,.92)}
.qp-rec-pill{display:inline-block;padding:3px 9px;border-radius:999px;font:700 11px var(--round);background:rgba(255,255,255,.18);color:#FFE49E;margin-bottom:8px}
.qp-rec-note{margin:8px 0 0;font:500 12.5px/1.55 var(--round);color:rgba(255,255,255,.84);padding-top:8px;border-top:1px solid rgba(255,255,255,.2)}
.qp-rec-locked{background:var(--card,#fff);border:1.5px dashed var(--border-2,#CDD5DF);border-radius:22px;padding:20px 16px;text-align:center;margin-bottom:12px}
.qp-rec-locked-ic{font-size:34px;margin-bottom:8px}
.qp-rec-locked p{margin:0 0 8px;font:600 14.5px/1.55 var(--round);color:var(--ink,#18202C)}
.qp-rec-locked small{display:block;font:400 12.5px/1.55 var(--round);color:var(--ink-2,#4B5565)}

/* Reward */
.qp-reward{display:flex;flex-direction:column;align-items:center;text-align:center;padding:22px 16px;background:var(--card,#fff);border-radius:24px;margin-bottom:12px;box-shadow:var(--shadow-sm,0 1px 3px rgba(15,23,42,.06))}
.qp-stamp{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;min-width:136px;min-height:136px;padding:16px;border-radius:50%;border:4px double var(--chb-red,#C82B24);background:radial-gradient(circle,#FFF9EB 0%,#FFEAB6 100%);color:var(--chb-red,#C82B24);margin:6px auto 14px;transform:rotate(-5deg);box-shadow:0 6px 18px rgba(200,43,36,.16)}
.qp-stamp-ic{font-size:34px;line-height:1;margin-bottom:4px}
.qp-stamp-txt{font:800 14px/1.25 var(--round);max-width:110px}
.qp-coins-pill{display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:999px;background:var(--p-yellow,#FFF6DA);color:#8A5B00;font:800 16px var(--num);margin:6px 0 12px}

/* Scenario Picker Modal */
.qp-pick-list{display:grid;gap:10px;max-height:56vh;overflow-y:auto;padding:2px;margin:4px 0 12px}
.qp-pick-card{display:flex;align-items:flex-start;gap:10px;width:100%;min-height:48px;padding:12px;border-radius:16px;border:1.5px solid var(--border-1,#E3E8EF);background:var(--surface-1,#F7F8FA);text-align:left;cursor:pointer;transition:border-color .15s,background .15s}
.qp-pick-card:active{opacity:.85}
.qp-pick-card.cur{border-color:var(--chb-red,#C82B24);background:var(--chb-red-soft,#FDECEB)}
.qp-pick-ic{width:clamp(64px,22vw,94px);aspect-ratio:16/9;object-fit:cover;border-radius:9px;background:#fff;display:block;flex:none;box-shadow:var(--shadow-sm,0 1px 3px rgba(15,23,42,.06))}
.qp-pick-ic.sb-emoji{display:grid;place-items:center;font-size:22px}
.qp-pick-b{flex:1;min-width:0}
.qp-pick-name{font:700 14.5px/1.3 var(--round);color:var(--ink,#18202C);margin-bottom:3px}
.qp-pick-desc{font:400 12.5px/1.45 var(--round);color:var(--ink-2,#4B5565);margin-bottom:6px}
.qp-pick-route{font:600 11.5px/1.4 var(--round);color:var(--chb-red,#C82B24)}
`;

  function fmt(n) {
    const v = Number(n);
    if (!Number.isFinite(v)) return '0';
    return SB.fmt ? SB.fmt(v) : Math.round(v).toLocaleString('zh-TW');
  }

  function fmtDec(n, digits) {
    const v = Number(n);
    if (!Number.isFinite(v)) return '0';
    return v.toLocaleString('zh-TW', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function islandName(id) {
    const d = SB.islandData && SB.islandData(id);
    return (d && d.name) || id;
  }

  function shuffleDiffer(arr) {
    const out = arr.map((text, idx) => ({ text, origIdx: idx }));
    if (out.length <= 1) return out;
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    if (out.every((x, i) => x.origIdx === i)) {
      [out[0], out[1]] = [out[1], out[0]];
    }
    return out;
  }

  function smartStep(total, buckets) {
    const candidates = [5000, 1000, 500, 100, 50, 10, 5, 1];
    const maxSpan = Math.max(1, ...buckets.map((b) => Math.max(1, (b.max || 0) - (b.min || 0))));
    for (const s of candidates) {
      if (s > maxSpan / 4 && s !== 1) continue;
      if (total % s !== 0) continue;
      if (buckets.every((b) => ((b.min || 0) % s === 0) && ((b.max || 0) % s === 0))) return s;
    }
    return 1;
  }

  function calcPMT(principal, monthlyRate, nMonths) {
    if (nMonths <= 0) return 0;
    if (monthlyRate <= 0) return principal / nMonths;
    const f = Math.pow(1 + monthlyRate, nMonths);
    return (principal * monthlyRate * f) / (f - 1);
  }

  /* ==================== 情境選擇器 ==================== */
  function pickScenario(then) {
    SB.css('qp', CSS);
    const list = (SB.quest && SB.quest.scenarios && SB.quest.scenarios()) || [];
    const curId = SB.quest && SB.quest.scenarioId && SB.quest.scenarioId();
    let closeModal = null;

    const wrap = h('div', null,
      h('p', { class: 'qp-sub', style: 'margin-bottom:8px;' }, '選擇一個人生目標情境，開啟這座島的專屬學習旅程：'),
      h('div', { class: 'qp-pick-list' }, list.map((sc) => {
        const routeNames = (sc.route || []).map((r) => islandName(r.island)).join(' → ');
        return h('button', {
          type: 'button',
          class: 'qp-pick-card' + (curId === sc.id ? ' cur' : ''),
          onclick: () => {
            if (closeModal) closeModal();
            if (SB.setQuestScenario) SB.setQuestScenario(sc.id, 'island-panel');
            if (typeof then === 'function') then(sc.id);
          }
        },
          SB.img(sc.img, '', 'qp-pick-ic', sc.icon || '🧭'),
          h('div', { class: 'qp-pick-b' },
            h('div', { class: 'qp-pick-name' }, sc.name),
            h('div', { class: 'qp-pick-desc' }, (sc.goal && sc.goal.desc) || ''),
            h('div', { class: 'qp-pick-route' }, '主線：', routeNames)));
      })));

    const buttons = [{ label: '取消', cls: 'alt' }];
    if (SB.marathon && typeof SB.marathon.open === 'function') {
      buttons.unshift({
        label: '看理財馬拉松',
        cls: 'sun',
        onClick: () => SB.marathon.open(),
      });
    }

    closeModal = SB.modal({
      title: '🧭 選擇理財馬拉松情境',
      content: wrap,
      buttons,
    });
  }

  /* ==================== 主播放器 ==================== */
  function open(islandId, sc) {
    SB.css('qp', CSS);
    const sid = sc || (SB.quest && SB.quest.scenarioId && SB.quest.scenarioId());
    if (!sid) {
      pickScenario((picked) => open(islandId, picked));
      return;
    }

    const mod = SB.quest && SB.quest.module && SB.quest.module(islandId, sid);
    if (!mod) {
      SB.toast && SB.toast('此島嶼的情境學習模組準備中 🚧', '🚧');
      return;
    }

    const scObj = (SB.quest.scenario && SB.quest.scenario(sid)) || { id: sid, name: sid, icon: '🧭', route: [], goal: { label: '目標達成' } };
    const role = SB.quest.roleOf ? SB.quest.roleOf(islandId, sid) : 'side';
    const stopNo = SB.quest.stopNo ? SB.quest.stopNo(islandId, sid) : 0;
    const islNm = islandName(islandId);

    const ov = SB.openOverlay({
      title: mod.title || islNm,
      theme: 'game',
    });

    const coreSteps = (SB.QUEST && SB.QUEST.STEPS) || ['story', 'knowledge', 'task', 'sim', 'quiz'];
    const quizPass = (SB.QUEST && SB.QUEST.QUIZ_PASS) || 60;

    function getProg() {
      return SB.quest.progress ? SB.quest.progress(islandId, sid) : { done: false, steps: 0, total: 5, pct: 0, raw: {} };
    }

    function isStepDone(stepId) {
      const prog = getProg();
      const raw = prog.raw || {};
      if (stepId === 'quiz') return (raw.quiz || 0) >= quizPass;
      if (stepId === 'recommend' || stepId === 'reward') return !!prog.done;
      return !!raw[stepId];
    }

    // 決定起始步驟：跳到第一個未完成的步驟；全部已完成時從 story 開始複習
    const firstPending = coreSteps.find((s) => !isStepDone(s));
    let curStep = firstPending || 'story';
    let rewardConfettiFired = false;

    const root = h('div', { class: 'qp' + (SB.REDUCED ? ' qp-reduced' : '') });
    const headerSlot = h('div');
    const bodySlot = h('div', { style: 'display:flex;flex-direction:column;flex:1;' });
    root.append(headerSlot, bodySlot);
    ov.root.append(root);

    function scrollTop() {
      if (ov.root) ov.root.scrollTop = 0;
    }

    function updateHeader() {
      headerSlot.innerHTML = '';
      headerSlot.append(...renderHeader());
    }

    function markStep(step, val) {
      const res = SB.markQuestStep(sid, islandId, step, val);
      updateHeader();
      return res;
    }

    function go(stepId) {
      curStep = stepId;
      render();
      scrollTop();
    }

    function canJumpTo(stepId) {
      if (stepId === curStep) return true;
      if (isStepDone(stepId)) return true;
      const prog = getProg();
      if (prog.done) return true;
      // 允許點第一個未完成步驟（回到目前進度）
      const nextTodo = coreSteps.find((s) => !isStepDone(s));
      if (stepId === nextTodo) return true;
      return false;
    }

    function renderHeader() {
      const roleText = role === 'main'
        ? `主線第 ${stopNo} 站`
        : '支線';
      const meta = h('div', { class: 'qp-meta' },
        h('div', { class: 'qp-meta-sc' },
          h('span', { 'aria-hidden': 'true' }, scObj.icon || '🧭'),
          h('span', null, scObj.name),
          h('span', { style: 'color:var(--ink-3,#7A8699);font-weight:500;' }, '· ' + islNm)),
        h('div', { class: 'qp-meta-badges' },
          h('span', { class: 'qp-badge ' + (role === 'main' ? 'main' : 'side') }, roleText)));

      const stepBar = h('nav', { class: 'qp-steps', 'aria-label': '學習步驟進度' },
        ALL_STEPS.map((st, idx) => {
          const done = isStepDone(st.id);
          const active = curStep === st.id;
          const clickable = canJumpTo(st.id);
          return h('button', {
            type: 'button',
            class: 'qp-step' + (active ? ' active' : '') + (done ? ' done' : '') + (clickable ? ' can' : ''),
            'aria-current': active ? 'step' : null,
            disabled: !clickable,
            onclick: clickable ? () => go(st.id) : null,
          },
            h('span', { class: 'qp-step-dot' }, done && !active ? '✓' : String(idx + 1)),
            h('span', null, st.label));
        }));

      return [meta, stepBar];
    }

    /* ---------- 1. 故事 ---------- */
    function renderStory() {
      const story = mod.story || { title: mod.title, body: [] };
      const npcLines = Array.isArray(mod.npc) ? mod.npc : [];
      const alreadyDone = isStepDone('story');
      let shown = alreadyDone ? npcLines.length : Math.min(1, npcLines.length);

      // 四格漫畫：assets/img/comics/<情境>/<島>.jpg；沒有圖就不顯示，故事文字照常
      const comic = h('img', {
        class: 'qp-comic', src: `assets/img/comics/${sid}/${islandId}.jpg?v=20261204`,
        alt: `${story.title || mod.title}（四格漫畫）`, loading: 'lazy', decoding: 'async', draggable: 'false',
      });
      comic.addEventListener('error', () => comic.remove(), { once: true });

      const box = h('div', { class: 'qp-card' },
        h('span', { class: 'qp-kicker' }, '📖 情境故事'),
        h('h3', { class: 'qp-h' }, story.title || mod.title),
        comic,
        h('div', { class: 'qp-story-box' },
          (story.body || []).map((p) => h('p', { class: 'qp-p' }, p))));

      const chatEl = h('div', { class: 'qp-chat', 'aria-live': 'polite' });
      const ctrlWrap = h('div');
      const actions = h('div', { class: 'qp-actions' });
      let renderedCount = 0;

      function appendLines() {
        for (let i = renderedCount; i < shown; i++) {
          const item = npcLines[i];
          const isCap = item.who === 'captain';
          const isNew = !alreadyDone && renderedCount > 0;
          chatEl.append(
            h('div', { class: 'qp-line ' + (isCap ? 'captain' : 'npc') + (isNew ? ' qp-new' : '') },
              h('div', { class: 'qp-av', 'aria-hidden': 'true' }, item.avatar || (isCap ? '🐕' : '🧑')),
              h('div', { class: 'qp-bub-wrap' },
                h('span', { class: 'qp-who' }, item.name || (isCap ? '柴犬船長' : '島民')),
                h('div', { class: 'qp-bub' }, item.line))));
        }
        renderedCount = shown;
      }

      function updateDialogue() {
        appendLines();
        ctrlWrap.innerHTML = '';
        actions.innerHTML = '';

        if (shown < npcLines.length) {
          const nextBtn = h('button', {
            type: 'button',
            class: 'qp-tap-hint',
            onclick: () => {
              shown++;
              updateDialogue();
            }
          }, `👆 點一下看下一句（${shown}／${npcLines.length}）`);
          ctrlWrap.append(nextBtn);
        } else {
          actions.append(h('button', {
            type: 'button',
            class: 'qp-btn',
            onclick: () => {
              markStep('story');
              go('knowledge');
            }
          }, '完成故事，看知識重點 ›'));
        }
      }

      // 點對話區也能前進下一句
      chatEl.addEventListener('click', () => {
        if (shown < npcLines.length) {
          shown++;
          updateDialogue();
        }
      });

      box.append(chatEl, ctrlWrap);
      updateDialogue();
      return [box, actions];
    }

    /* ---------- 2. 知識 ---------- */
    function renderKnowledge() {
      const items = Array.isArray(mod.knowledge) ? mod.knowledge : [];
      const head = h('div', { class: 'qp-card' },
        h('span', { class: 'qp-kicker' }, '💡 知識重點'),
        h('h3', { class: 'qp-h' }, '開始行動前，先掌握這 ' + items.length + ' 個重點'),
        h('p', { class: 'qp-sub', style: 'margin-bottom:0;' }, '花 30 秒看完卡片，接下來的任務與模擬會更順利。'));

      const list = h('div', { class: 'qp-know-list' },
        items.map((k, idx) => h('article', { class: 'qp-know' },
          h('div', { class: 'qp-know-ic', 'aria-hidden': 'true' }, k.icon || String(idx + 1)),
          h('div', { class: 'qp-know-b' },
            h('h4', null, k.title || ''),
            h('p', null, k.text || '')))));

      const actions = h('div', { class: 'qp-actions' },
        h('button', {
          type: 'button',
          class: 'qp-btn',
          onclick: () => {
            markStep('knowledge');
            go('task');
          }
        }, '我看懂了，前往任務 ›'));

      return [head, list, actions];
    }

    /* ---------- 3. 任務四型 ---------- */
    function renderTask() {
      const task = mod.task || {};
      if (task.type === 'choice') return renderTaskChoice(task);
      if (task.type === 'order') return renderTaskOrder(task);
      if (task.type === 'checklist') return renderTaskChecklist(task);
      if (task.type === 'allocate') return renderTaskAllocate(task);
      // fallback
      return [
        h('div', { class: 'qp-card' }, h('p', { class: 'qp-p' }, '任務內容準備中')),
        h('div', { class: 'qp-actions' },
          h('button', { type: 'button', class: 'qp-btn', onclick: () => { markStep('task'); go('sim'); } }, '前往模擬 ›'))
      ];
    }

    function renderTaskChoice(task) {
      const items = Array.isArray(task.items) ? task.items : [];
      let qIdx = 0;
      const body = h('div');
      const actions = h('div', { class: 'qp-actions' });

      function drawQ() {
        body.innerHTML = '';
        actions.innerHTML = '';
        const item = items[qIdx];
        if (!item) return;
        let answered = false;

        const card = h('div', { class: 'qp-card' },
          h('span', { class: 'qp-kicker' }, `🧩 情境判斷・第 ${qIdx + 1}／${items.length} 題`),
          h('h3', { class: 'qp-h' }, task.title || '情境任務'),
          qIdx === 0 && task.prompt ? h('p', { class: 'qp-sub' }, task.prompt) : null,
          h('p', { class: 'qp-p', style: 'font-weight:700;' }, item.q));

        const optWrap = h('div', { class: 'qp-opts' });
        const expWrap = h('div');
        const keys = ['A', 'B', 'C', 'D', 'E'];

        const btns = (item.options || []).map((opt, idx) => {
          const btn = h('button', {
            type: 'button',
            class: 'qp-opt',
            onclick: () => {
              if (answered) return;
              answered = true;
              const ok = idx === item.answer;
              btns.forEach((b, bi) => {
                b.disabled = true;
                if (bi === item.answer) b.classList.add('correct');
                else if (bi === idx && !ok) b.classList.add('wrong');
              });
              expWrap.append(h('div', { class: 'qp-explain' + (ok ? '' : ' warn') },
                (ok ? '✓ 答對了！' : '💡 正確觀念：') + (item.explain || '')));

              const isLast = qIdx >= items.length - 1;
              if (isLast) {
                markStep('task');
                actions.append(h('button', {
                  type: 'button',
                  class: 'qp-btn',
                  onclick: () => go('sim')
                }, '完成任務，前往模擬 ›'));
              } else {
                actions.append(h('button', {
                  type: 'button',
                  class: 'qp-btn',
                  onclick: () => { qIdx++; drawQ(); scrollTop(); }
                }, '下一題 ›'));
              }
            }
          }, h('span', { class: 'qp-opt-k' }, keys[idx] || String(idx + 1)), h('span', null, opt));
          return btn;
        });

        optWrap.append(...btns);
        card.append(optWrap, expWrap);
        body.append(card);
      }

      drawQ();
      return [body, actions];
    }

    function renderTaskOrder(task) {
      const correctItems = Array.isArray(task.items) ? task.items : [];
      let current = shuffleDiffer(correctItems);
      let attempts = 0;
      let checked = false;
      let lastAllOk = false;

      const body = h('div');
      const actions = h('div', { class: 'qp-actions' });

      function draw() {
        body.innerHTML = '';
        actions.innerHTML = '';

        const card = h('div', { class: 'qp-card' },
          h('span', { class: 'qp-kicker' }, '🧩 步驟排序任務'),
          h('h3', { class: 'qp-h' }, task.title || '排出正確順序'),
          h('p', { class: 'qp-sub' }, task.prompt || '請使用上下按鈕排出正確順序。'));

        const listEl = h('div', { class: 'qp-order-list' },
          current.map((item, idx) => {
            const rightPos = checked ? (item.origIdx === idx) : null;
            return h('div', { class: 'qp-order-row' + (rightPos === true ? ' ok' : rightPos === false ? ' bad' : '') },
              h('span', { class: 'qp-order-n' }, String(idx + 1)),
              h('span', { class: 'qp-order-txt' }, item.text),
              h('div', { class: 'qp-order-btns' },
                h('button', {
                  type: 'button',
                  class: 'qp-mv',
                  'aria-label': '上移',
                  disabled: checked || idx === 0,
                  onclick: () => {
                    [current[idx - 1], current[idx]] = [current[idx], current[idx - 1]];
                    draw();
                  }
                }, '▲'),
                h('button', {
                  type: 'button',
                  class: 'qp-mv',
                  'aria-label': '下移',
                  disabled: checked || idx === current.length - 1,
                  onclick: () => {
                    [current[idx + 1], current[idx]] = [current[idx], current[idx + 1]];
                    draw();
                  }
                }, '▼')));
          }));
        card.append(listEl);

        if (checked) {
          card.append(
            h('div', { class: 'qp-explain' + (lastAllOk ? '' : ' warn') },
              lastAllOk ? '✓ 全部排對了！' + (task.explain || '') : '💡 還沒完全排對，對照一下正確順序：' + (task.explain || '')),
            h('div', { class: 'qp-correct-order' },
              h('b', null, '正確順序：'),
              h('ol', null, correctItems.map((t) => h('li', null, t)))));

          const finished = lastAllOk || attempts >= 2;
          if (!finished) {
            actions.append(h('button', {
              type: 'button',
              class: 'qp-btn alt',
              onclick: () => { checked = false; draw(); }
            }, '再排一次 🔄'));
          } else {
            actions.append(
              !lastAllOk ? h('button', {
                type: 'button',
                class: 'qp-btn alt',
                onclick: () => { checked = false; current = shuffleDiffer(correctItems); draw(); }
              }, '再練一次') : null,
              h('button', {
                type: 'button',
                class: 'qp-btn',
                onclick: () => go('sim')
              }, '前往模擬 ›'));
          }
        } else {
          actions.append(h('button', {
            type: 'button',
            class: 'qp-btn',
            onclick: () => {
              attempts++;
              checked = true;
              lastAllOk = current.every((it, i) => it.origIdx === i);
              if (lastAllOk || attempts >= 2) {
                markStep('task');
              }
              draw();
            }
          }, '檢查順序'));
        }

        body.append(card);
      }

      draw();
      return [body, actions];
    }

    function renderTaskChecklist(task) {
      const items = Array.isArray(task.items) ? task.items : [];
      const selected = new Set();
      let submitted = false;

      const body = h('div');
      const actions = h('div', { class: 'qp-actions' });

      function draw() {
        body.innerHTML = '';
        actions.innerHTML = '';

        const card = h('div', { class: 'qp-card' },
          h('span', { class: 'qp-kicker' }, '🧩 正確做法檢核'),
          h('h3', { class: 'qp-h' }, task.title || '勾選正確做法'),
          h('p', { class: 'qp-sub' }, task.prompt || '請勾選出你認為正確的做法，再送出檢查。'));

        const listEl = h('div', { class: 'qp-chk-list' },
          items.map((item, idx) => {
            const isSel = selected.has(idx);
            let cls = 'qp-chk-item' + (isSel ? ' checked' : '');
            let badge = '';
            if (submitted) {
              const userOk = isSel === !!item.correct;
              cls += userOk ? ' res-ok' : ' res-bad';
              badge = item.correct
                ? (isSel ? '✓ 正確做法（答對）' : '⚠️ 這是正確做法（漏選）')
                : (isSel ? '✗ 不建議做法（誤選）' : '✓ 正確避開不建議做法');
            }
            return h('div', { class: cls },
              h('button', {
                type: 'button',
                class: 'qp-chk-btn',
                disabled: submitted,
                'aria-pressed': String(isSel),
                onclick: () => {
                  if (submitted) return;
                  if (selected.has(idx)) selected.delete(idx);
                  else selected.add(idx);
                  draw();
                }
              },
                h('span', { class: 'qp-chk-box', 'aria-hidden': 'true' }, isSel ? '✓' : ''),
                h('span', null, item.text)),
              submitted ? h('div', { class: 'qp-chk-exp' }, h('b', null, badge + '：'), item.explain || '') : null);
          }));

        card.append(listEl);

        if (submitted) {
          const rightCnt = items.filter((it, idx) => selected.has(idx) === !!it.correct).length;
          card.append(h('div', { class: 'qp-explain' }, `已完成檢核！共判斷正確 ${rightCnt}／${items.length} 項。`));
          actions.append(h('button', {
            type: 'button',
            class: 'qp-btn',
            onclick: () => go('sim')
          }, '前往模擬 ›'));
        } else {
          actions.append(h('button', {
            type: 'button',
            class: 'qp-btn',
            onclick: () => {
              submitted = true;
              markStep('task');
              draw();
            }
          }, '送出檢查'));
        }

        body.append(card);
      }

      draw();
      return [body, actions];
    }

    function renderTaskAllocate(task) {
      const buckets = Array.isArray(task.buckets) ? task.buckets : [];
      const total = Number(task.total) || 100;
      const unit = task.unit || '';
      const step = smartStep(total, buckets);
      const vals = buckets.map((b) => Number(b.min) || 0);
      let submitted = false;

      const card = h('div', { class: 'qp-card' },
        h('span', { class: 'qp-kicker' }, '🧩 資源分配任務'),
        h('h3', { class: 'qp-h' }, task.title || '分配練習'),
        h('p', { class: 'qp-sub' }, task.prompt || `請調整下方拉桿，使總和剛好等於 ${fmt(total)} ${unit}。`));

      const sumBar = h('div', { class: 'qp-sum-bar' });
      const slidersWrap = h('div');
      const resultWrap = h('div');
      const actions = h('div', { class: 'qp-actions' });

      const valEls = [];
      const inputEls = [];
      const hintWrapEls = [];

      buckets.forEach((b, idx) => {
        const min = Number(b.min) || 0;
        const max = Number(b.max) || total;
        const valEl = h('span', { class: 'qp-ctrl-val' }, `${fmt(vals[idx])} ${unit}`);
        const inp = h('input', {
          type: 'range',
          class: 'qp-range',
          min: String(min),
          max: String(max),
          step: String(step),
          value: String(vals[idx]),
          'aria-label': b.label,
          oninput: (e) => {
            if (submitted) return;
            vals[idx] = Number(e.target.value);
            valEl.textContent = `${fmt(vals[idx])} ${unit}`;
            syncSummary();
          }
        });
        const hintSlot = h('div');
        valEls.push(valEl);
        inputEls.push(inp);
        hintWrapEls.push(hintSlot);

        slidersWrap.append(
          h('div', { class: 'qp-ctrl' },
            h('div', { class: 'qp-ctrl-head' }, h('span', null, b.label), valEl),
            inp,
            h('div', { style: 'display:flex;justify-content:space-between;font:500 11px var(--num);color:var(--ink-3,#7A8699);' },
              h('span', null, `最小 ${fmt(min)} ${unit}`),
              h('span', null, `最大 ${fmt(max)} ${unit}`)),
            hintSlot));
      });

      const submitBtn = h('button', {
        type: 'button',
        class: 'qp-btn',
        disabled: true,
        onclick: () => {
          const sum = vals.reduce((a, x) => a + x, 0);
          if (sum !== total) return;
          submitted = true;
          inputEls.forEach((el) => { el.disabled = true; });
          buckets.forEach((b, i) => {
            if (b.hint) hintWrapEls[i].append(h('div', { class: 'qp-bucket-hint' }, '💡 ' + b.hint));
          });
          if (task.explain) {
            resultWrap.append(h('div', { class: 'qp-explain' }, '✓ 分配完成！' + task.explain));
          }
          markStep('task');
          actions.innerHTML = '';
          actions.append(h('button', {
            type: 'button',
            class: 'qp-btn',
            onclick: () => go('sim')
          }, '前往模擬 ›'));
        }
      }, '送出分配');

      function syncSummary() {
        const sum = vals.reduce((a, x) => a + x, 0);
        const diff = total - sum;
        sumBar.className = 'qp-sum-bar' + (diff === 0 ? ' ok' : diff < 0 ? ' over' : '');
        const statusText = diff === 0
          ? '✓ 剛好達標，可以送出！'
          : diff > 0
            ? `還差 ${fmt(diff)} ${unit}`
            : `超出 ${fmt(-diff)} ${unit}`;
        sumBar.innerHTML = '';
        sumBar.append(
          h('span', null, `目前總和：${fmt(sum)}／${fmt(total)} ${unit}`),
          h('span', null, statusText));
        if (!submitted) submitBtn.disabled = (diff !== 0);
      }

      card.append(sumBar, slidersWrap, resultWrap);
      actions.append(submitBtn);
      syncSummary();
      return [card, actions];
    }

    /* ---------- 4. 模擬六型 ---------- */
    function renderSim() {
      const sim = mod.sim || {};
      const p = sim.params || {};
      let interacted = isStepDone('sim');

      const statusBadge = h('span', { class: 'qp-badge' + (interacted ? ' ok' : '') }, interacted ? '✓ 已體驗模擬' : '動手調看看');

      function markInteracted() {
        if (!interacted) {
          interacted = true;
          statusBadge.className = 'qp-badge ok';
          statusBadge.textContent = '✓ 已體驗模擬';
          markStep('sim');
        }
      }

      const card = h('div', { class: 'qp-card' },
        h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;' },
          h('span', { class: 'qp-kicker', style: 'margin-bottom:0;' }, '🎛️ 互動試算模擬'),
          statusBadge),
        h('h3', { class: 'qp-h' }, sim.title || '情境試算'),
        sim.intro ? h('p', { class: 'qp-sub' }, sim.intro) : null);

      const simBody = h('div');
      if (sim.type === 'goalSaving') mountSimGoalSaving(simBody, p, markInteracted);
      else if (sim.type === 'compound') mountSimCompound(simBody, p, markInteracted);
      else if (sim.type === 'fxBatch') mountSimFxBatch(simBody, p, markInteracted);
      else if (sim.type === 'loanPayment') mountSimLoanPayment(simBody, p, markInteracted);
      else if (sim.type === 'coverageGap') mountSimCoverageGap(simBody, p, markInteracted);
      else if (sim.type === 'monthlyCost') mountSimMonthlyCost(simBody, p, markInteracted);
      else simBody.append(h('p', { class: 'qp-p' }, '模擬工具準備中'));

      card.append(simBody);
      if (sim.takeaway) card.append(h('div', { class: 'qp-takeaway' }, '📌 重點帶走：', sim.takeaway));
      card.append(h('p', { class: 'qp-disclaimer' }, '示範數字，實際依各銀行公告'));

      const actions = h('div', { class: 'qp-actions' },
        h('button', {
          type: 'button',
          class: 'qp-btn',
          onclick: () => {
            markStep('sim');
            go('quiz');
          }
        }, '我看懂了，前往測驗 ›'));

      return [card, actions];
    }

    function makeSlider(label, val, min, max, step, fmtVal, onChange) {
      const valEl = h('span', { class: 'qp-ctrl-val' }, fmtVal(val));
      const inp = h('input', {
        type: 'range',
        class: 'qp-range',
        min: String(min),
        max: String(max),
        step: String(step),
        value: String(val),
        'aria-label': label,
        oninput: (e) => {
          const v = Number(e.target.value);
          valEl.textContent = fmtVal(v);
          onChange(v);
        }
      });
      return {
        el: h('div', { class: 'qp-ctrl' },
          h('div', { class: 'qp-ctrl-head' }, h('span', null, label), valEl),
          inp),
        inp,
        valEl,
      };
    }

    // 4.1 goalSaving: 目標儲蓄（月複利年金公式，利率 0 退化為平均）
    function mountSimGoalSaving(container, params, onInteract) {
      let goal = Math.max(1000, Number(params.goal) || 100000);
      let months = Math.max(1, Number(params.months) || 12);
      let saved = Math.max(0, Number(params.saved) || 0);
      let rate = Math.max(0, Number(params.rate) || 0);

      const goalMax = Math.max(goal * 2, 200000);
      const goalStep = goal >= 100000 ? 10000 : 1000;
      const savedMax = Math.max(goalMax, saved * 2);

      const out = h('div');

      function update() {
        const r = rate / 100 / 12;
        const n = Math.max(1, months);
        const fvSaved = saved * Math.pow(1 + r, n);
        const gap = Math.max(0, goal - fvSaved);
        const monthly = gap <= 0 ? 0 : (r <= 0 ? gap / n : (gap * r) / (Math.pow(1 + r, n) - 1));
        const totalIn = saved + monthly * n;
        const estInterest = Math.max(0, (gap <= 0 ? fvSaved : goal) - totalIn);
        const savedPct = Math.min(100, Math.round((saved / Math.max(1, goal)) * 100));

        out.innerHTML = '';
        out.append(
          h('div', { class: 'qp-stat-grid cols3' },
            h('div', { class: 'qp-stat' }, h('small', null, '每月需存'), h('b', { class: 'accent' }, 'NT$ ' + fmt(monthly))),
            h('div', { class: 'qp-stat' }, h('small', null, '總投入本金'), h('b', null, 'NT$ ' + fmt(totalIn))),
            h('div', { class: 'qp-stat' }, h('small', null, '預估利息'), h('b', { class: 'ok' }, '+NT$ ' + fmt(estInterest)))),
          h('div', { style: 'margin:8px 0;' },
            h('div', { class: 'qp-ctrl-head', style: 'font-size:12.5px;' },
              h('span', null, `目前已存進度（${savedPct}%）`),
              h('span', { style: 'font-family:var(--num);' }, `NT$ ${fmt(saved)} ／ NT$ ${fmt(goal)}`)),
            h('div', { class: 'qp-bar-track' },
              h('div', { class: 'qp-bar-fill ok', style: { width: savedPct + '%' } }))));
      }

      container.append(
        makeSlider('儲蓄目標金額', goal, goalStep, goalMax, goalStep, (v) => 'NT$ ' + fmt(v), (v) => { goal = v; onInteract(); update(); }).el,
        makeSlider('存錢月數', months, 3, Math.max(60, months * 2), 1, (v) => v + ' 個月', (v) => { months = v; onInteract(); update(); }).el,
        makeSlider('目前已存金額', saved, 0, savedMax, goalStep, (v) => 'NT$ ' + fmt(v), (v) => { saved = v; onInteract(); update(); }).el,
        makeSlider('預估年利率', rate, 0, Math.max(8, rate * 2), 0.1, (v) => fmtDec(v, 1) + '%', (v) => { rate = v; onInteract(); update(); }).el,
        out);
      update();
    }

    // 4.2 compound: 複利滾存＋逐年長條 SVG
    function mountSimCompound(container, params, onInteract) {
      let monthly = Math.max(500, Number(params.monthly) || 3000);
      let years = Math.max(1, Number(params.years) || 10);
      let rate = Math.max(0, Number(params.rate) || 5);

      const maxMonthly = Math.max(monthly * 3, 30000);
      const maxYears = Math.max(years * 2, 30);
      const out = h('div');

      function fvMonths(mAmt, annRate, mCount) {
        const r = annRate / 100 / 12;
        if (r <= 0) return mAmt * mCount;
        return mAmt * ((Math.pow(1 + r, mCount) - 1) / r);
      }

      function update() {
        const totalMonths = years * 12;
        const fv = fvMonths(monthly, rate, totalMonths);
        const principal = monthly * totalMonths;
        const interest = Math.max(0, fv - principal);

        // 逐年資料
        const bars = [];
        for (let y = 1; y <= years; y++) {
          const p = monthly * y * 12;
          const t = fvMonths(monthly, rate, y * 12);
          bars.push({ y, p, i: Math.max(0, t - p), t });
        }
        const maxT = Math.max(1, bars[bars.length - 1].t);
        const W = 320, H = 130, padB = 20, padT = 8, chartH = H - padB - padT;
        const barW = Math.max(4, (W - 12) / years - 2);
        const stepX = (W - 12) / years;
        const labelEvery = years <= 8 ? 1 : years <= 16 ? 2 : 5;

        const svgBars = bars.map((b, idx) => {
          const x = 6 + idx * stepX;
          const totalH = (b.t / maxT) * chartH;
          const pH = (b.p / maxT) * chartH;
          const iH = Math.max(0, totalH - pH);
          const yBase = padT + chartH;
          const showLbl = b.y === 1 || b.y === years || b.y % labelEvery === 0;
          return `<rect x="${x.toFixed(1)}" y="${(yBase - pH).toFixed(1)}" width="${barW.toFixed(1)}" height="${pH.toFixed(1)}" rx="2" fill="#2FA59B"/>` +
            `<rect x="${x.toFixed(1)}" y="${(yBase - totalH).toFixed(1)}" width="${barW.toFixed(1)}" height="${iH.toFixed(1)}" rx="2" fill="#FFC72C"/>` +
            (showLbl ? `<text x="${(x + barW / 2).toFixed(1)}" y="${H - 4}" text-anchor="middle" font-size="9" fill="#666">${b.y}年</text>` : '');
        }).join('');

        out.innerHTML = '';
        out.append(
          h('div', { class: 'qp-stat-grid cols3' },
            h('div', { class: 'qp-stat' }, h('small', null, '期末總額'), h('b', { class: 'accent' }, 'NT$ ' + fmt(fv))),
            h('div', { class: 'qp-stat' }, h('small', null, '投入本金'), h('b', null, 'NT$ ' + fmt(principal))),
            h('div', { class: 'qp-stat' }, h('small', null, '複利利息'), h('b', { class: 'ok' }, '+NT$ ' + fmt(interest)))),
          h('div', { class: 'qp-chart-box' },
            h('div', { html: `<svg viewBox="0 0 ${W} ${H}" width="100%" height="130" role="img" aria-label="逐年本金與利息累積圖">${svgBars}</svg>` }),
            h('div', { class: 'qp-chart-legend' },
              h('span', null, h('i', { style: 'background:#2FA59B' }), '投入本金'),
              h('span', null, h('i', { style: 'background:#FFC72C' }), '複利利息'))));
      }

      container.append(
        makeSlider('每月投入金額', monthly, 500, maxMonthly, 500, (v) => 'NT$ ' + fmt(v), (v) => { monthly = v; onInteract(); update(); }).el,
        makeSlider('累積年數', years, 1, maxYears, 1, (v) => v + ' 年', (v) => { years = v; onInteract(); update(); }).el,
        makeSlider('預估年利率', rate, 0, Math.max(12, rate * 2), 0.5, (v) => fmtDec(v, 1) + '%', (v) => { rate = v; onInteract(); update(); }).el,
        out);
      update();
    }

    // 4.3 fxBatch: 分批換匯 vs 第一批一次換完＋匯差成本
    function mountSimFxBatch(container, params, onInteract) {
      let budget = Math.max(1000, Number(params.budget) || 50000);
      const currency = params.currency || 'JPY';
      const rates = Array.isArray(params.rates) && params.rates.length ? params.rates.map((x) => Number(x) || 1) : [0.22, 0.21, 0.205];
      // spread 與 rates 同單位（每 1 單位外幣多付的新臺幣），不是百分比
      let spread = Math.max(0, Number(params.spread) || (rates[0] < 1 ? 0.004 : 0.1));
      const spreadMax = rates[0] < 1 ? 0.02 : 1;
      const spreadStep = rates[0] < 1 ? 0.001 : 0.01;
      const spDigits = rates[0] < 1 ? 3 : 2;

      const maxBudget = Math.max(budget * 3, 200000);
      const rateStep = rates[0] < 1 ? 0.005 : 0.1;
      const fxDigits = rates[0] < 1 ? 0 : 2;
      const out = h('div');

      function update() {
        const r0 = Math.max(0.0001, rates[0]);
        const fxAllIn = budget / (r0 + spread);
        const perBatch = budget / rates.length;
        const fxBatch = rates.reduce((acc, r) => acc + perBatch / (Math.max(0.0001, r) + spread), 0);
        const diffFx = fxBatch - fxAllIn;
        // 價差成本：換得的外幣若以中間價計值，比預算少的新臺幣
        const spreadCostTwd = rates.reduce((acc, r) => acc + perBatch * spread / (Math.max(0.0001, r) + spread), 0);
        const avgEffRate = budget / Math.max(0.0001, fxBatch);

        out.innerHTML = '';
        out.append(
          h('div', { class: 'qp-compare' },
            h('div', { class: 'qp-comp-col' },
              h('h5', null, '第一批一次換完'),
              h('div', { class: 'qp-comp-kv' }, h('span', null, '成交匯率（含匯差）'), h('b', null, fmtDec(r0 + spread, rates[0] < 1 ? 4 : 2))),
              h('div', { class: 'qp-comp-kv' }, h('span', null, '可換得外幣'), h('b', null, `${currency} ${fmtDec(fxAllIn, fxDigits)}`))),
            h('div', { class: 'qp-comp-col hl' },
              h('h5', null, `分 ${rates.length} 批平均換`),
              h('div', { class: 'qp-comp-kv' }, h('span', null, '平均匯率（含匯差）'), h('b', null, fmtDec(avgEffRate, rates[0] < 1 ? 4 : 2))),
              h('div', { class: 'qp-comp-kv' }, h('span', null, '可換得外幣'), h('b', { style: 'color:var(--chb-red,#C82B24);' }, `${currency} ${fmtDec(fxBatch, fxDigits)}`)))),
          h('div', { class: 'qp-stat-grid' },
            h('div', { class: 'qp-stat' },
              h('small', null, '分批 vs 一次差異'),
              h('b', { class: diffFx >= 0 ? 'ok' : 'accent' }, `${diffFx >= 0 ? '+' : ''}${currency} ${fmtDec(diffFx, fxDigits)}`)),
            h('div', { class: 'qp-stat' },
              h('small', null, `買賣價差成本（每 1 ${currency} 多 ${fmtDec(spread, spDigits)} 元）`),
              h('b', { class: 'accent' }, 'NT$ ' + fmt(spreadCostTwd)))));
      }

      const ratesWrap = h('div', { class: 'qp-fx-grid' },
        rates.map((rv, i) => h('label', { style: 'display:flex;flex-direction:column;gap:4px;font:600 12.5px var(--round);color:var(--ink-2,#4B5565);' },
          `第 ${i + 1} 批匯率（TWD/${currency}）`,
          h('input', {
            type: 'number',
            class: 'qp-num',
            step: String(rateStep),
            min: String(rateStep),
            value: String(rv),
            oninput: (e) => {
              const v = parseFloat(e.target.value);
              if (Number.isFinite(v) && v > 0) {
                rates[i] = v;
                onInteract();
                update();
              }
            }
          }))));

      container.append(
        makeSlider('換匯總預算（新臺幣）', budget, 5000, maxBudget, 5000, (v) => 'NT$ ' + fmt(v), (v) => { budget = v; onInteract(); update(); }).el,
        ratesWrap,
        makeSlider(`銀行賣出價高於中間價（元／${currency}）`, spread, 0, spreadMax, spreadStep, (v) => fmtDec(v, spDigits) + ' 元', (v) => { spread = v; onInteract(); update(); }).el,
        out);
      update();
    }

    // 4.4 loanPayment: 房貸／信貸寬限期比較
    function mountSimLoanPayment(container, params, onInteract) {
      let principal = Math.max(50000, Number(params.principal) || 5000000);
      let rate = Math.max(0, Number(params.rate) || 2.2);
      let years = Math.max(2, Number(params.years) || 20);
      let graceYears = Math.max(0, Math.min(years - 1, Number(params.graceYears) || 0));

      const pStep = principal >= 1000000 ? 100000 : 10000;
      const pMax = Math.max(principal * 2, 1000000);
      const out = h('div');

      const graceSlider = makeSlider('寬限期年數', graceYears, 0, Math.min(5, years - 1), 1, (v) => v + ' 年', (v) => {
        graceYears = v;
        onInteract();
        update();
      });

      function update() {
        const maxG = Math.min(5, Math.max(0, years - 1));
        graceSlider.inp.max = String(maxG);
        if (graceYears > maxG) {
          graceYears = maxG;
          graceSlider.inp.value = String(graceYears);
          graceSlider.valEl.textContent = graceYears + ' 年';
        }

        const r = rate / 100 / 12;
        const totalN = years * 12;
        const graceN = graceYears * 12;
        const remN = Math.max(1, totalN - graceN);

        const gracePmt = graceYears > 0 ? principal * r : 0;
        const afterPmt = calcPMT(principal, r, remN);
        const totalWithGrace = gracePmt * graceN + afterPmt * remN;
        const intWithGrace = Math.max(0, totalWithGrace - principal);

        const noGracePmt = calcPMT(principal, r, totalN);
        const totalNoGrace = noGracePmt * totalN;
        const intNoGrace = Math.max(0, totalNoGrace - principal);

        const extraInt = Math.max(0, intWithGrace - intNoGrace);

        out.innerHTML = '';
        out.append(
          h('div', { class: 'qp-compare' },
            h('div', { class: 'qp-comp-col hl' },
              h('h5', null, graceYears > 0 ? `寬限期 ${graceYears} 年` : '目前方案（無寬限）'),
              h('div', { class: 'qp-comp-kv' }, h('span', null, '寬限期月付（只繳息）'), h('b', null, graceYears > 0 ? 'NT$ ' + fmt(gracePmt) : '無寬限期')),
              h('div', { class: 'qp-comp-kv' }, h('span', null, graceYears > 0 ? `第 ${graceYears + 1} 年起月付` : '每月月付'), h('b', { style: 'color:var(--chb-red,#C82B24);' }, 'NT$ ' + fmt(afterPmt))),
              h('div', { class: 'qp-comp-kv' }, h('span', null, '預估總利息'), h('b', null, 'NT$ ' + fmt(intWithGrace)))),
            h('div', { class: 'qp-comp-col' },
              h('h5', null, '無寬限期對照'),
              h('div', { class: 'qp-comp-kv' }, h('span', null, '全程每月月付'), h('b', null, 'NT$ ' + fmt(noGracePmt))),
              h('div', { class: 'qp-comp-kv' }, h('span', null, '寬限後月付差'), h('b', null, graceYears > 0 ? '+NT$ ' + fmt(afterPmt - noGracePmt) : 'NT$ 0')),
              h('div', { class: 'qp-comp-kv' }, h('span', null, '預估總利息'), h('b', null, 'NT$ ' + fmt(intNoGrace))))),
          graceYears > 0
            ? h('div', { class: 'qp-explain warn', style: 'margin-top:6px;' },
                `⚠️ 使用 ${graceYears} 年寬限期，總利息會多出約 NT$ ${fmt(extraInt)}，且寬限期滿後月付將跳升至 NT$ ${fmt(afterPmt)}。`)
            : null);
      }

      container.append(
        makeSlider('貸款本金', principal, pStep, pMax, pStep, (v) => 'NT$ ' + fmt(v), (v) => { principal = v; onInteract(); update(); }).el,
        makeSlider('貸款年利率', rate, 0.5, Math.max(10, rate * 2), 0.1, (v) => fmtDec(v, 1) + '%', (v) => { rate = v; onInteract(); update(); }).el,
        makeSlider('貸款年限', years, 2, Math.max(30, years), 1, (v) => v + ' 年', (v) => { years = v; onInteract(); update(); }).el,
        graceSlider.el,
        out);
      update();
    }

    // 4.5 coverageGap: 保障缺口調整
    function mountSimCoverageGap(container, params, onInteract) {
      const items = (Array.isArray(params.items) ? params.items : []).map((it) => ({
        label: it.label || '保障項目',
        need: Math.max(0, Number(it.need) || 0),
        has: Math.max(0, Number(it.has) || 0),
        note: it.note || '',
      }));

      const summaryEl = h('div', { class: 'qp-stat-grid cols3' });
      const listEl = h('div');
      const gapEls = [];

      function updateSummary() {
        const totNeed = items.reduce((a, x) => a + x.need, 0);
        const totHas = items.reduce((a, x) => a + x.has, 0);
        const totGap = items.reduce((a, x) => a + Math.max(0, x.need - x.has), 0);
        summaryEl.innerHTML = '';
        summaryEl.append(
          h('div', { class: 'qp-stat' }, h('small', null, '總需求額度'), h('b', null, 'NT$ ' + fmt(totNeed))),
          h('div', { class: 'qp-stat' }, h('small', null, '已有保障'), h('b', { class: 'ok' }, 'NT$ ' + fmt(totHas))),
          h('div', { class: 'qp-stat' }, h('small', null, '保障缺口'), h('b', { class: totGap > 0 ? 'accent' : 'ok' }, 'NT$ ' + fmt(totGap))));
      }

      items.forEach((it) => {
        const maxVal = Math.max(it.need * 2, it.has * 2, 100000);
        const step = maxVal >= 1000000 ? 50000 : maxVal >= 100000 ? 10000 : 1000;
        const badge = h('span', { class: 'qp-badge' });
        const barFill = h('div', { class: 'qp-bar-fill' });

        function syncItem() {
          const gap = Math.max(0, it.need - it.has);
          const pct = it.need > 0 ? Math.min(100, Math.round((it.has / it.need) * 100)) : 100;
          badge.className = 'qp-badge ' + (gap === 0 ? 'ok' : 'main');
          badge.textContent = gap === 0 ? '✓ 保障足夠' : '缺口 NT$ ' + fmt(gap);
          barFill.style.width = pct + '%';
          barFill.className = 'qp-bar-fill ' + (gap === 0 ? 'ok' : pct >= 60 ? 'warn' : 'bad');
          updateSummary();
        }

        const box = h('div', { class: 'qp-gap-item' },
          h('div', { class: 'qp-gap-head' }, h('span', null, it.label), badge),
          h('div', { class: 'qp-bar-track' }, barFill),
          makeSlider('預估需求', it.need, 0, maxVal, step, (v) => 'NT$ ' + fmt(v), (v) => { it.need = v; onInteract(); syncItem(); }).el,
          makeSlider('已有額度', it.has, 0, maxVal, step, (v) => 'NT$ ' + fmt(v), (v) => { it.has = v; onInteract(); syncItem(); }).el,
          it.note ? h('div', { class: 'qp-gap-note' }, '💡 ' + it.note) : null);

        gapEls.push(syncItem);
        listEl.append(box);
        syncItem();
      });

      container.append(summaryEl, listEl);
      updateSummary();
    }

    // 4.6 monthlyCost: 每月結餘與可存比例（≥20% 綠 / 10–20% 黃 / <10% 或入不敷出 紅）
    function mountSimMonthlyCost(container, params, onInteract) {
      let income = Math.max(1000, Number(params.income) || 40000);
      const items = (Array.isArray(params.items) ? params.items : []).map((it) => ({
        label: it.label || '支出項目',
        value: Number(it.value) || 0,
        min: Number(it.min) || 0,
        max: Number(it.max) || 20000,
        step: Number(it.step) || 500,
      }));

      const out = h('div');

      function update() {
        const total = items.reduce((a, x) => a + x.value, 0);
        const pct = income > 0 ? (total / income) * 100 : 0;
        const left = income - total;
        const savePct = income > 0 ? (left / income) * 100 : 0;
        let levelCls = 'ok', levelText = `🟢 每月還能存下收入的 ${fmtDec(savePct, 1)}%，儲蓄與預備金都有空間。`;
        if (left < 0) {
          levelCls = 'bad';
          levelText = '🔴 入不敷出：這些項目加起來已超過月收入，必須先刪減支出，不要用刷卡或借貸補洞。';
        } else if (savePct < 10) {
          levelCls = 'bad';
          levelText = `🔴 結餘只剩收入的 ${fmtDec(savePct, 1)}%，一有突發支出就會吃緊，建議先調降非必要項目。`;
        } else if (savePct < 20) {
          levelCls = 'warn';
          levelText = `🟡 結餘約為收入的 ${fmtDec(savePct, 1)}%，還能存錢但空間不大，可再檢視哪些項目能省。`;
        }

        out.innerHTML = '';
        out.append(
          h('div', { class: 'qp-stat-grid' },
            h('div', { class: 'qp-stat' }, h('small', null, `支出合計（占收入 ${fmtDec(pct, 1)}%）`), h('b', null, 'NT$ ' + fmt(total))),
            h('div', { class: 'qp-stat' }, h('small', null, '每月結餘'), h('b', { class: levelCls === 'ok' ? 'ok' : levelCls === 'bad' ? 'accent' : '' }, (left < 0 ? '−NT$ ' : 'NT$ ') + fmt(Math.abs(left))))),
          h('div', { class: 'qp-bar-track' },
            h('div', { class: 'qp-bar-fill ' + levelCls, style: { width: Math.max(0, Math.min(100, savePct)) + '%' } })),
          h('div', { class: 'qp-explain ' + (levelCls === 'ok' ? '' : levelCls) }, levelText));
      }

      const incomeCtrl = h('div', { class: 'qp-ctrl' },
        h('div', { class: 'qp-ctrl-head' }, h('span', null, '參考月收入（元）')),
        h('input', {
          type: 'number',
          class: 'qp-num',
          min: '1000',
          step: '1000',
          value: String(income),
          oninput: (e) => {
            const v = parseInt(e.target.value, 10);
            if (Number.isFinite(v) && v >= 1000) {
              income = v;
              onInteract();
              update();
            }
          }
        }));

      container.append(
        incomeCtrl,
        ...items.map((it) => makeSlider(it.label, it.value, it.min, it.max, it.step, (v) => 'NT$ ' + fmt(v), (v) => {
          it.value = v;
          onInteract();
          update();
        }).el),
        out);
      update();
    }

    /* ---------- 5. 測驗 ---------- */
    function renderQuiz() {
      const qs = Array.isArray(mod.quiz) ? mod.quiz : [];
      let qIdx = 0;
      let correctCnt = 0;

      const body = h('div');
      const actions = h('div', { class: 'qp-actions' });

      function drawQ() {
        body.innerHTML = '';
        actions.innerHTML = '';
        const q = qs[qIdx];
        if (!q) return drawResult();
        let answered = false;

        const card = h('div', { class: 'qp-card' },
          h('span', { class: 'qp-kicker' }, `📝 隨堂測驗・第 ${qIdx + 1}／${qs.length} 題`),
          h('h3', { class: 'qp-h', style: 'font-size:16.5px;' }, q.q));

        const optWrap = h('div', { class: 'qp-opts' });
        const expWrap = h('div');
        const keys = ['A', 'B', 'C', 'D'];

        const btns = (q.options || []).map((opt, idx) => {
          const btn = h('button', {
            type: 'button',
            class: 'qp-opt',
            onclick: () => {
              if (answered) return;
              answered = true;
              const ok = idx === q.answer;
              if (ok) correctCnt++;
              if (SB.recordConcept) SB.recordConcept(q.concept, ok, islandId);
              btns.forEach((b, bi) => {
                b.disabled = true;
                if (bi === q.answer) b.classList.add('correct');
                else if (bi === idx && !ok) b.classList.add('wrong');
              });
              expWrap.append(h('div', { class: 'qp-explain' + (ok ? '' : ' warn') },
                (ok ? '✓ 答對了！' : '💡 觀念補充：') + (q.explain || '')));

              const isLast = qIdx >= qs.length - 1;
              actions.append(h('button', {
                type: 'button',
                class: 'qp-btn',
                onclick: () => {
                  qIdx++;
                  if (isLast) drawResult();
                  else { drawQ(); scrollTop(); }
                }
              }, isLast ? '查看測驗成績 ›' : '下一題 ›'));
            }
          }, h('span', { class: 'qp-opt-k' }, keys[idx] || String(idx + 1)), h('span', null, opt));
          return btn;
        });

        optWrap.append(...btns);
        card.append(optWrap, expWrap);
        body.append(card);
      }

      function drawResult() {
        body.innerHTML = '';
        actions.innerHTML = '';
        const score = qs.length ? Math.round((correctCnt / qs.length) * 100) : 100;
        const passed = score >= quizPass;
        markStep('quiz', score);

        body.append(
          h('div', { class: 'qp-score-box' },
            h('span', { class: 'qp-kicker' }, passed ? '🎉 測驗過關' : '💪 再接再厲'),
            h('div', { class: 'qp-score-num' + (passed ? ' ok' : '') }, `${score} 分`),
            h('p', { class: 'qp-sub', style: 'margin-bottom:4px;' }, `答對 ${correctCnt}／${qs.length} 題（過關門檻 ${quizPass} 分）`),
            h('p', { class: 'qp-p', style: 'font-size:13.5px;color:var(--ink-2,#4B5565);' },
              passed ? '太棒了！你已掌握這座島的核心觀念。' : '未達 60 分，可以回看知識卡片或立即重新測驗。')));

        if (!passed) {
          actions.append(
            h('button', { type: 'button', class: 'qp-btn alt', onclick: () => go('knowledge') }, '回看知識'),
            h('button', {
              type: 'button',
              class: 'qp-btn',
              onclick: () => { qIdx = 0; correctCnt = 0; drawQ(); scrollTop(); }
            }, '重新測驗 🔄'));
        } else {
          actions.append(h('button', {
            type: 'button',
            class: 'qp-btn',
            onclick: () => go('recommend')
          }, '下一步：服務推薦 ›'));
        }
        scrollTop();
      }

      drawQ();
      return [body, actions];
    }

    /* ---------- 6. 推薦（獨立步驟，不影響完成條件） ---------- */
    function renderRecommend() {
      const consentOk = !!(SB.state && SB.state.consent && SB.state.consent.marketing);
      const wrap = h('div');

      wrap.append(
        h('div', { style: 'margin-bottom:10px;' },
          h('span', { class: 'qp-rec-tag' }, '🏦 服務推薦・非學習必要，可直接略過')));

      if (consentOk) {
        const gate = SB.recGate ? SB.recGate(islandId) : { allowed: true };
        const modServices = (gate.allowed && mod.recommend && Array.isArray(mod.recommend.services)) ? mod.recommend.services : [];
        const questRecs = (SB.quest && SB.quest.recommendations) ? SB.quest.recommendations(islandId, sid) : [];

        // 合併並依服務名稱去重
        const seen = new Set();
        const merged = [];
        modServices.forEach((s) => {
          const nm = s.name || s.service || '';
          if (nm && !seen.has(nm)) { seen.add(nm); merged.push({ name: nm, why: s.why || '' }); }
        });
        questRecs.forEach((r) => {
          const nm = r.service || r.name || '';
          if (nm && !seen.has(nm)) { seen.add(nm); merged.push({ name: nm, why: r.why || '' }); }
        });

        if (merged.length) {
          merged.forEach((item) => {
            wrap.append(
              h('div', { class: 'qp-rec-card' },
                h('span', { class: 'qp-rec-pill' }, '彰銀服務參考・選填非必要'),
                h('h4', null, item.name),
                h('p', null, item.why)));
          });
          if (mod.recommend && mod.recommend.note) {
            wrap.append(h('p', { class: 'qp-disclaimer', style: 'text-align:left;padding:0 4px;' }, '※ ' + mod.recommend.note));
          }
        } else {
          wrap.append(
            h('div', { class: 'qp-rec-card' },
              h('span', { class: 'qp-rec-pill' }, '彰銀服務參考'),
              h('h4', null, '目前無對應此島的額外推薦項目'),
              h('p', null, (mod.recommend && mod.recommend.note) || '你可以直接領取本次冒險獎勵並前往下一站。')));
        }
      } else {
        wrap.append(
          h('div', { class: 'qp-rec-locked' },
            h('div', { class: 'qp-rec-locked-ic', 'aria-hidden': 'true' }, '🛡️'),
            h('p', null, '開啟個人化分析與服務推薦後，才會依你的目標推薦服務'),
            h('small', null, '你目前未開啟行銷推薦同意，系統不會顯示任何金融商品推薦；所有學習任務、島嶼升級與獎勵完全不受影響。')));
      }

      const actions = h('div', { class: 'qp-actions' },
        h('button', {
          type: 'button',
          class: 'qp-btn',
          onclick: () => go('reward')
        }, consentOk ? '前往獎勵 ›' : '略過，前往獎勵 ›'));

      return [wrap, actions];
    }

    /* ---------- 7. 獎勵 ---------- */
    function renderReward() {
      const prog = getProg();
      const reward = mod.reward || { coins: 30, stamp: '冒險達人' };
      const nextTarget = SB.quest.next ? SB.quest.next(sid) : null;

      if (!prog.done) {
        const missing = coreSteps.find((s) => !isStepDone(s)) || 'story';
        const missingObj = ALL_STEPS.find((x) => x.id === missing);
        return [
          h('div', { class: 'qp-reward' },
            h('h3', { class: 'qp-h' }, '還差一步就能領取獎勵！'),
            h('p', { class: 'qp-sub' }, `尚有未完成步驟（${prog.steps}／${prog.total}），完成後即可點亮印章並獲得柴寶幣。`)),
          h('div', { class: 'qp-actions' },
            h('button', { type: 'button', class: 'qp-btn', onclick: () => go(missing) }, `前往「${missingObj ? missingObj.label : missing}」›`))
        ];
      }

      if (!rewardConfettiFired && !SB.REDUCED && SB.confetti) {
        rewardConfettiFired = true;
        SB.confetti();
      }

      const isGoal = nextTarget === 'goal';
      const nextLabel = isGoal
        ? `抵達終點：${(scObj.goal && scObj.goal.label) || '目標達成'}`
        : `前往下一站${nextTarget ? '（' + islandName(nextTarget) + '）' : ''}`;

      const card = h('div', { class: 'qp-reward' },
        h('span', { class: 'qp-kicker' }, '🏆 任務完成'),
        h('div', { class: 'qp-stamp', role: 'img', 'aria-label': '獲得印章：' + reward.stamp },
          h('span', { class: 'qp-stamp-ic', 'aria-hidden': 'true' }, scObj.icon || '🏅'),
          h('span', { class: 'qp-stamp-txt' }, reward.stamp || '任務完成')),
        h('h3', { class: 'qp-h' }, `已點亮「${mod.title || islNm}」`),
        h('div', { class: 'qp-coins-pill' }, `🪙 +${fmt(reward.coins || 30)} 柴寶幣`),
        h('p', { class: 'qp-sub', style: 'margin-bottom:0;' },
          isGoal
            ? `恭喜完成「${scObj.name}」所有主線站點，抵達終點「${(scObj.goal && scObj.goal.label) || ''}」！`
            : `太棒了！你在「${scObj.name}」又往前邁進了一大步。`));

      const actions = h('div', { class: 'qp-actions' },
        h('button', {
          type: 'button',
          class: 'qp-btn alt',
          onclick: () => SB.closeOverlay(ov)
        }, '回到島上'),
        h('button', {
          type: 'button',
          class: 'qp-btn',
          onclick: () => {
            const target = SB.quest.next ? SB.quest.next(sid) : null;
            SB.closeOverlay(ov);
            if (SB.closeSheet) SB.closeSheet();
            if (target && SB.map && typeof SB.map.focus === 'function') {
              SB.map.focus(target);
            }
          }
        }, nextLabel));

      return [card, actions];
    }

    function render() {
      updateHeader();
      bodySlot.innerHTML = '';
      let content = [];
      if (curStep === 'story') content = renderStory();
      else if (curStep === 'knowledge') content = renderKnowledge();
      else if (curStep === 'task') content = renderTask();
      else if (curStep === 'sim') content = renderSim();
      else if (curStep === 'quiz') content = renderQuiz();
      else if (curStep === 'recommend') content = renderRecommend();
      else if (curStep === 'reward') content = renderReward();
      bodySlot.append(...content);
    }

    render();
  }

  SB.questPlayer = {
    open,
    pickScenario,
  };
})();
