/* 柴寶島 — 複利種樹 (存錢果園)
   Concepts: compound, time-value, deposit-type, inflation
   See SPEC.md
*/
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.g-savings {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding: 12px 14px 28px;
  background: var(--bg, #F6F6F6);
  color: var(--ink, #333);
  font-family: var(--round);
  box-sizing: border-box;
}

/* Header & Progress */
.gs-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.gs-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}
.gs-icon {
  font-size: 26px;
  line-height: 1;
}
.gs-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: var(--ink, #333);
}
.gs-diff-badge {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: var(--r-pill, 999px);
  border: none;
  background: var(--p-yellow, #FFF6DA);
  color: #8a5b00;
}
.gs-steps {
  display: flex;
  gap: 6px;
}
.gs-step-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--line, #EBEBEB);
  border: none;
  transition: all 0.2s ease;
}
.gs-step-dot.active {
  background: var(--chb-red, #D9322B);
  transform: scale(1.2);
}
.gs-step-dot.done {
  background: var(--p-mint, #DCF1F0);
}

/* Card shared */
.gs-card {
  background: var(--card, #fff);
  border: none;
  border-radius: var(--r-card, 24px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  padding: 16px;
  margin-bottom: 12px;
}
.gs-card-title {
  font-weight: 600;
  font-size: 15px;
  margin: 0 0 8px;
  color: var(--ink, #333);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* Stage 0: Intro */
.gs-intro-body {
  text-align: center;
  padding: 8px 4px;
}
.gs-intro-pup {
  width: 120px;
  height: 120px;
  margin: 0 auto 12px;
  object-fit: contain;
}
.gs-intro-text {
  font-size: 14px;
  line-height: 1.6;
  color: var(--ink-2, #666);
  margin-bottom: 16px;
  font-weight: 400;
}
.gs-intro-rules {
  text-align: left;
  background: var(--pill, #ECECEC);
  border: none;
  border-radius: 16px;
  padding: 14px;
  margin-bottom: 18px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--ink, #333);
}
.gs-intro-rules b {
  color: var(--cbc, #0a6e5c);
  font-weight: 600;
}

/* Stage 1: Orchard Simulator */
.gs-mission-banner {
  background: var(--p-mint, #DCF1F0);
  border: none;
  border-radius: 16px;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.gs-mission-goal {
  font-size: 13px;
  font-weight: 600;
  color: #1F7A6F;
}
.gs-mission-target {
  font-size: 16px;
  font-weight: 700;
  color: var(--chb-red, #D9322B);
  font-family: var(--num);
}

/* Tree Canvas / Visualizer */
.gs-tree-box {
  position: relative;
  width: 100%;
  height: 175px;
  background: linear-gradient(180deg, #dcf2ff 0%, #eefbf3 70%, #d5eecf 100%);
  border: none;
  border-radius: 20px;
  overflow: hidden;
  margin-bottom: 12px;
}
.gs-tree-svg {
  width: 100%;
  height: 100%;
  display: block;
}
.gs-tree-legend {
  position: absolute;
  top: 8px;
  left: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: rgba(255,255,255,0.92);
  border: 1px solid var(--line, #EBEBEB);
  border-radius: 8px;
  padding: 4px 8px;
  font-size: 11px;
  font-weight: 600;
  pointer-events: none;
}
.gs-legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
}
.gs-dot-p {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #2FA59B;
  border: none;
}
.gs-dot-i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--chb-yellow, #FFC72C);
  border: none;
}

/* Slider & Controls */
.gs-control-row {
  margin-bottom: 10px;
}
.gs-label-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink, #333);
  margin-bottom: 4px;
}
.gs-val-highlight {
  color: var(--chb-red, #D9322B);
  font-family: var(--num);
  font-size: 16px;
  font-weight: 700;
}
.gs-slider {
  width: 100%;
  height: 8px;
  border-radius: var(--r-pill, 999px);
  background: var(--pill, #ECECEC);
  outline: none;
  border: none;
  -webkit-appearance: none;
  cursor: pointer;
}
.gs-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #fff;
  border: 2px solid var(--chb-red, #D9322B);
  box-shadow: 0 2px 6px rgba(0,0,0,.15);
  cursor: grab;
}

/* Deposit Type Picker */
.gs-type-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}
.gs-type-btn {
  padding: 10px 12px;
  border-radius: 14px;
  border: 1.5px solid var(--line, #EBEBEB);
  background: var(--card, #fff);
  text-align: left;
  cursor: pointer;
  box-shadow: none;
  transition: background 0.15s, opacity 0.15s;
}
.gs-type-btn.selected {
  background: var(--p-mint, #DCF1F0);
  border-color: #1F7A6F;
  box-shadow: none;
  transform: none;
}
.gs-type-name {
  font-size: 13px;
  font-weight: 600;
  display: block;
  color: var(--ink, #333);
}
.gs-type-rate {
  font-size: 11px;
  font-weight: 600;
  color: var(--chb-red, #D9322B);
  margin-top: 2px;
  display: block;
}

/* Results preview */
.gs-res-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 6px;
  background: var(--pill, #ECECEC);
  border: none;
  border-radius: 14px;
  padding: 10px 8px;
  margin-bottom: 12px;
  text-align: center;
}
.gs-res-cell b {
  display: block;
  font-size: 11px;
  color: var(--ink-2, #666);
  margin-bottom: 2px;
  font-weight: 500;
}
.gs-res-cell span {
  font-size: 14px;
  font-weight: 700;
  font-family: var(--num);
  color: var(--ink, #333);
}
.gs-res-cell .gs-interest {
  color: var(--chb-red, #D9322B);
}

/* Progress toward goal */
.gs-goal-bar-wrap {
  margin-bottom: 12px;
}
.gs-goal-label {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-2, #666);
  margin-bottom: 4px;
}
.gs-goal-bar {
  height: 8px;
  background: var(--pill, #ECECEC);
  border: none;
  border-radius: var(--r-pill, 999px);
  overflow: hidden;
  position: relative;
}
.gs-goal-fill {
  height: 100%;
  background: var(--chb-red, #D9322B);
  transition: width 0.3s ease;
  border-radius: var(--r-pill, 999px);
}

/* Prediction Question */
.gs-quiz-q {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  margin-bottom: 12px;
  background: var(--p-yellow, #FFF6DA);
  color: var(--ink, #333);
  padding: 12px 14px;
  border-radius: 14px;
  border-left: 4px solid var(--chb-yellow, #FFC72C);
}
.gs-options-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 12px;
}
.gs-opt-btn {
  padding: 12px 14px;
  border-radius: 14px;
  border: 1.5px solid var(--line, #EBEBEB);
  background: var(--pill, #ECECEC);
  font-size: 13.5px;
  font-weight: 500;
  color: var(--ink, #333);
  text-align: left;
  line-height: 1.4;
  box-shadow: none;
  cursor: pointer;
  transition: opacity 0.15s;
}
.gs-opt-btn:active {
  opacity: .8;
  transform: none;
  box-shadow: none;
}
.gs-opt-btn.correct {
  background: var(--p-mint, #DCF1F0);
  border-color: #1F7A6F;
  color: #1F7A6F;
  font-weight: 600;
}
.gs-opt-btn.wrong {
  background: var(--p-peach, #FDECE5);
  border-color: var(--chb-red, #D9322B);
  color: var(--chb-red, #D9322B);
  font-weight: 600;
}

/* Comparison Bar Chart (Quiz explain) */
.gs-chart-box {
  background: var(--card, #fff);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: 16px;
  padding: 12px;
  margin: 10px 0;
}
.gs-bar-group {
  margin-bottom: 8px;
}
.gs-bar-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink, #333);
  margin-bottom: 3px;
}
.gs-bar-track {
  height: 12px;
  background: var(--pill, #ECECEC);
  border-radius: var(--r-pill, 999px);
  border: none;
  overflow: hidden;
  display: flex;
}
.gs-sub-p {
  background: #2FA59B;
  height: 100%;
}
.gs-sub-i {
  background: var(--chb-yellow, #FFC72C);
  height: 100%;
}

/* Tip / Feedback bubble */
.gs-explain-box {
  background: var(--p-mint, #DCF1F0);
  border: none;
  border-radius: 16px;
  padding: 12px 14px;
  font-size: 13px;
  line-height: 1.5;
  font-weight: 500;
  color: #1F7A6F;
  margin-top: 10px;
  animation: gsPop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes gsPop {
  from { opacity: 0; transform: scale(0.96); }
  to { opacity: 1; transform: scale(1); }
}

/* Footer Action Buttons */
.gs-actions {
  margin-top: auto;
  display: flex;
  gap: 10px;
  padding-top: 10px;
}
.gs-actions .sb-btn {
  flex: 1;
}
`;

  SB.registerGame({
    id: 'savings',
    island: 'savings',
    title: '複利種樹',
    subtitle: '種下定期定額種子，體驗時間複利的倍增魔力！',
    minutes: 2,
    mount(root, ctx) {
      SB.css('g-savings', CSS);
      root.classList.add('g-savings');

      const difficulty = ctx.difficulty || 1;
      let stage = 0; // 0: intro, 1: target challenge, 2: time prediction, 3: scenario choice
      let score = 0;
      const concepts = {
        'compound': false,
        'time-value': false,
        'deposit-type': false,
        'inflation': false,
      };

      // Configuration per difficulty
      // Diff 1: Simple target (NT$ 60,000 in 3 years)
      // Diff 2: Adds early termination penalty scenario (NT$ 100,000 in 4 years)
      // Diff 3: Adds inflation erosion scenario (NT$ 150,000 in 5 years, inflation 2.2%)
      const targetConfig = difficulty === 1
        ? { goalName: '畢業旅行基金', target: 60000, years: 3, minM: 1000, maxM: 4000, defM: 1500, inflation: 0 }
        : difficulty === 2
          ? { goalName: '緊急備用金與筆電', target: 100000, years: 4, minM: 1500, maxM: 5000, defM: 2000, inflation: 0 }
          : { goalName: '抗通膨首筆投資金', target: 160000, years: 5, minM: 2000, maxM: 6000, defM: 2500, inflation: 0.022 };

      // State for Stage 1
      let currentMonthly = targetConfig.defM;
      let currentType = 'time'; // 'demand' (活存) vs 'time' (定存)
      const DEMAND_RATE = 0.0065; // 0.65% 活儲示意
      const TIME_RATE = 0.0170;   // 1.70% 定儲示意

      // Calculate future value of regular monthly deposits
      function calcSavings(monthly, rateAnnual, years, inflationRate = 0) {
        const r = rateAnnual / 12;
        const n = years * 12;
        // FV = P * (1+r) * ((1+r)^n - 1) / r
        const fv = monthly * (1 + r) * (Math.pow(1 + r, n) - 1) / r;
        const principal = monthly * n;
        const interest = Math.max(0, fv - principal);
        // Real value if inflation applies
        const realFv = inflationRate > 0 ? fv / Math.pow(1 + inflationRate, years) : fv;
        return {
          principal: Math.round(principal),
          interest: Math.round(interest),
          total: Math.round(fv),
          realTotal: Math.round(realFv),
        };
      }

      // Generate SVG Tree based on growth progress (0 to 1+)
      function renderTreeSVG(progressRatio, isTimeDeposit) {
        const p = Math.min(1.4, Math.max(0.3, progressRatio));
        const trunkH = Math.round(35 + p * 30);
        const foliageR = Math.round(30 + p * 25);
        const fruitCount = Math.min(12, Math.max(3, Math.round(p * 8)));
        const interestFruits = isTimeDeposit ? Math.round(fruitCount * 0.45) : Math.round(fruitCount * 0.2);
        const principalFruits = fruitCount - interestFruits;

        let fruitsSvg = '';
        // Fruit positions scattered around canopy
        const coords = [
          { x: 140, y: 55 }, { x: 175, y: 40 }, { x: 210, y: 50 },
          { x: 125, y: 80 }, { x: 160, y: 75 }, { x: 190, y: 70 }, { x: 225, y: 85 },
          { x: 145, y: 105 }, { x: 175, y: 100 }, { x: 205, y: 105 },
          { x: 160, y: 45 }, { x: 190, y: 95 }
        ];

        let idx = 0;
        for (let i = 0; i < principalFruits && idx < coords.length; i++, idx++) {
          const c = coords[idx];
          fruitsSvg += `<circle cx="${c.x}" cy="${c.y}" r="6.5" fill="#5cc58a" stroke="#3b2a20" stroke-width="1.8"/>
            <text x="${c.x}" y="${c.y + 3}" font-size="7" font-weight="900" fill="#fff" text-anchor="middle">$</text>`;
        }
        for (let i = 0; i < interestFruits && idx < coords.length; i++, idx++) {
          const c = coords[idx];
          fruitsSvg += `<circle cx="${c.x}" cy="${c.y}" r="8" fill="#ffc23d" stroke="#3b2a20" stroke-width="2">
              <animate attributeName="r" values="7.5;8.8;7.5" dur="1.8s" repeatCount="indefinite" />
            </circle>
            <text x="${c.x}" y="${c.y + 3.5}" font-size="8.5" font-weight="900" fill="#3b2a20" text-anchor="middle">★</text>`;
        }

        return `
        <svg class="gs-tree-svg" viewBox="0 0 350 175" preserveAspectRatio="xMidYMid meet">
          <!-- Sky & clouds -->
          <ellipse cx="60" cy="35" rx="28" ry="12" fill="rgba(255,255,255,0.7)"/>
          <ellipse cx="300" cy="45" rx="35" ry="14" fill="rgba(255,255,255,0.7)"/>
          
          <!-- Ground -->
          <ellipse cx="175" cy="180" rx="160" ry="32" fill="#88cf86" stroke="#3b2a20" stroke-width="2.5"/>
          <ellipse cx="175" cy="178" rx="130" ry="20" fill="#a4dfa2"/>

          <!-- Trunk -->
          <path d="M 165 170 Q 168 ${170 - trunkH/2} 162 ${170 - trunkH} L 188 ${170 - trunkH} Q 182 ${170 - trunkH/2} 185 170 Z" fill="#7a5a45" stroke="#3b2a20" stroke-width="2.5"/>
          <path d="M 166 ${170 - trunkH*0.7} Q 145 ${160 - trunkH*0.8} 135 ${165 - trunkH*0.9}" stroke="#7a5a45" stroke-width="5" stroke-linecap="round" fill="none"/>
          <path d="M 184 ${170 - trunkH*0.6} Q 205 ${160 - trunkH*0.7} 215 ${165 - trunkH*0.8}" stroke="#7a5a45" stroke-width="5" stroke-linecap="round" fill="none"/>

          <!-- Foliage clusters -->
          <g fill="#4fad6e" stroke="#3b2a20" stroke-width="2.5">
            <circle cx="130" cy="${155 - trunkH}" r="${foliageR * 0.75}"/>
            <circle cx="220" cy="${155 - trunkH}" r="${foliageR * 0.75}"/>
            <circle cx="175" cy="${160 - trunkH * 1.15}" r="${foliageR * 0.9}"/>
            <circle cx="150" cy="${140 - trunkH}" r="${foliageR * 0.85}"/>
            <circle cx="200" cy="${140 - trunkH}" r="${foliageR * 0.85}"/>
          </g>
          <!-- Highlights -->
          <circle cx="175" cy="${152 - trunkH * 1.15}" r="${foliageR * 0.75}" fill="#6cd38e"/>

          <!-- Fruit coins -->
          ${fruitsSvg}
        </svg>
        `;
      }

      function render() {
        root.innerHTML = '';

        // Top Header
        const diffText = difficulty === 1 ? 'Lv1 入門' : difficulty === 2 ? 'Lv2 進階' : 'Lv3 挑戰';
        const header = SB.h('div', { class: 'gs-header' },
          SB.h('div', { class: 'gs-title-wrap' },
            SB.h('span', { class: 'gs-icon' }, '🌳'),
            SB.h('h2', { class: 'gs-title' }, '複利種樹'),
            SB.h('span', { class: 'gs-diff-badge' }, diffText)),
          SB.h('div', { class: 'gs-steps' }, [1, 2, 3].map((s) =>
            SB.h('span', { class: 'gs-step-dot ' + (stage === s ? 'active' : stage > s ? 'done' : '') }))));
        root.append(header);

        if (stage === 0) renderIntro();
        else if (stage === 1) renderStage1();
        else if (stage === 2) renderStage2();
        else if (stage === 3) renderStage3();
      }

      // ==========================================
      // Stage 0: Intro
      // ==========================================
      function renderIntro() {
        const body = SB.h('div', { class: 'gs-card' },
          SB.h('div', { class: 'gs-intro-body' },
            SB.img('shiba-wave', '柴寶', 'gs-intro-pup'),
            SB.h('h3', { class: 'sb-h' }, '歡迎來到存錢果園！'),
            SB.h('p', { class: 'gs-intro-text' },
              '你知道嗎？定期把錢存進銀行，不僅本金安全，時間還能施展「複利」魔法，結出源源不絕的利息果實！'),
            SB.h('div', { class: 'gs-intro-rules' },
              SB.h('b', null, '🎯 任務目標：'),
              SB.h('div', null, `1. 調整每月儲蓄與存款類型，達成「${targetConfig.goalName}」目標！`),
              SB.h('div', null, '2. 破解時間複利與單利的成長奧秘。'),
              difficulty === 1
                ? SB.h('div', null, '3. 學會活存與定存的最佳分流搭配。')
                : difficulty === 2
                  ? SB.h('div', null, '3. 面對定存「中途解約利息打八折」與緊急備用金重要性。')
                  : SB.h('div', null, '3. 挑戰「通膨怪獸」！守護實質購買力不被侵蝕。'))));

        const actions = SB.h('div', { class: 'gs-actions' },
          SB.h('button', {
            class: 'sb-btn mint block',
            onclick: () => {
              stage = 1;
              ctx.say('出發！讓我們種下第一棵複利搖錢樹吧！', 'cheer');
              render();
            }
          }, '開始種樹 🌱'));

        root.append(body, actions);
      }

      // ==========================================
      // Stage 1: Orchard Simulator
      // ==========================================
      function renderStage1() {
        const rate = currentType === 'time' ? TIME_RATE : DEMAND_RATE;
        const res = calcSavings(currentMonthly, rate, targetConfig.years, targetConfig.inflation);
        const targetVal = targetConfig.target;
        const evalVal = targetConfig.inflation > 0 ? res.realTotal : res.total;
        const ratio = evalVal / targetVal;
        const pct = Math.min(100, Math.round(ratio * 100));

        const missionEl = SB.h('div', { class: 'gs-mission-banner' },
          SB.h('span', { class: 'gs-mission-goal' }, `🎯 目標：${targetConfig.years} 年存下 ${targetConfig.goalName}`),
          SB.h('span', { class: 'gs-mission-target' }, `NT$ ${SB.fmt(targetVal)}`));

        // Visual Tree Box
        const treeBox = SB.h('div', { class: 'gs-tree-box', html: renderTreeSVG(ratio, currentType === 'time') });
        const legend = SB.h('div', { class: 'gs-tree-legend' },
          SB.h('div', { class: 'gs-legend-item' }, SB.h('span', { class: 'gs-dot-p' }), '本金投入'),
          SB.h('div', { class: 'gs-legend-item' }, SB.h('span', { class: 'gs-dot-i' }), '複利利息'));
        treeBox.append(legend);

        // Card with interactive controls
        const card = SB.h('div', { class: 'gs-card' },
          SB.h('div', { class: 'gs-card-title' },
            SB.h('span', null, '🌱 儲蓄方案調整'),
            SB.h('span', { class: 'sb-chip' }, `${targetConfig.years} 年期`)),

          // Monthly slider
          SB.h('div', { class: 'gs-control-row' },
            SB.h('div', { class: 'gs-label-row' },
              SB.h('span', null, '每月定期存款金額'),
              SB.h('span', { class: 'gs-val-highlight' }, `NT$ ${SB.fmt(currentMonthly)}`)),
            SB.h('input', {
              type: 'range',
              class: 'gs-slider',
              min: targetConfig.minM,
              max: targetConfig.maxM,
              step: 500,
              value: currentMonthly,
              oninput: (e) => {
                currentMonthly = parseInt(e.target.value, 10);
                renderStage1();
              }
            })),

          // Deposit Type Buttons
          SB.h('div', { class: 'gs-type-grid' },
            SB.h('button', {
              class: 'gs-type-btn ' + (currentType === 'demand' ? 'selected' : ''),
              onclick: () => { currentType = 'demand'; renderStage1(); }
            },
              SB.h('span', { class: 'gs-type-name' }, '💧 活期儲蓄存款'),
              SB.h('span', { class: 'gs-type-rate' }, '年息 0.65% (示意)')),
            SB.h('button', {
              class: 'gs-type-btn ' + (currentType === 'time' ? 'selected' : ''),
              onclick: () => { currentType = 'time'; renderStage1(); }
            },
              SB.h('span', { class: 'gs-type-name' }, '🌾 定期儲蓄存款'),
              SB.h('span', { class: 'gs-type-rate' }, '年息 1.70% (示意)'))),

          // Result grid
          SB.h('div', { class: 'gs-res-grid' },
            SB.h('div', { class: 'gs-res-cell' },
              SB.h('b', null, '總累積本金'),
              SB.h('span', null, `NT$ ${SB.fmt(res.principal)}`)),
            SB.h('div', { class: 'gs-res-cell' },
              SB.h('b', null, '複利果實(息)'),
              SB.h('span', { class: 'gs-interest' }, `+NT$ ${SB.fmt(res.interest)}`)),
            SB.h('div', { class: 'gs-res-cell' },
              SB.h('b', null, targetConfig.inflation > 0 ? '實質購買力' : '預估總財富'),
              SB.h('span', null, `NT$ ${SB.fmt(evalVal)}`))),

          // Goal Progress Bar
          SB.h('div', { class: 'gs-goal-bar-wrap' },
            SB.h('div', { class: 'gs-goal-label' },
              SB.h('span', null, `目標達成率 (${pct}%)`),
              SB.h('span', null, evalVal >= targetVal ? '🎉 已達標！' : `還差 NT$ ${SB.fmt(targetVal - evalVal)}`)),
            SB.h('div', { class: 'gs-goal-bar' },
              SB.h('div', { class: 'gs-goal-fill', style: { width: pct + '%' } }))));

        const actions = SB.h('div', { class: 'gs-actions' });
        if (evalVal >= targetVal) {
          actions.append(SB.h('button', {
            class: 'sb-btn mint block',
            onclick: () => {
              score += 35;
              concepts['compound'] = true;
              if (currentType === 'time') score += 10;
              ctx.say('太讚了！善用定存讓時間為你賺利息，果樹結實纍纍！', 'cheer');
              stage = 2;
              render();
            }
          }, '達成目標！前往時間魔法 ➔'));
        } else {
          actions.append(SB.h('button', {
            class: 'sb-btn alt',
            onclick: () => {
              // Auto tune to recommended
              currentType = 'time';
              currentMonthly = Math.min(targetConfig.maxM, Math.ceil(targetVal / (targetConfig.years * 12) / 500) * 500);
              renderStage1();
              ctx.say('柴寶幫你微調每月金額並選用定存，果樹立刻茁壯了！', 'think');
            }
          }, '💡 柴寶小幫手'),
          SB.h('button', {
            class: 'sb-btn',
            disabled: pct < 85,
            onclick: () => {
              score += 20;
              concepts['compound'] = true;
              stage = 2;
              render();
            }
          }, pct >= 85 ? '接受目前成果 ➔' : '儲蓄金額還不夠喔'));
        }

        root.append(missionEl, treeBox, card, actions);
      }

      // ==========================================
      // Stage 2: Time Value Prediction Puzzle
      // ==========================================
      function renderStage2() {
        let questionData;
        if (difficulty === 1) {
          questionData = {
            title: '⏰ 小明與小華的儲蓄大對決',
            desc: '小明 20 歲開始每月存 3,000 元定存，存了 10 年（到 30 歲投入本金 36 萬）便停止投入，留在定存複利滾存到 60 歲。\n小華 30 歲才開始每月存 3,000 元，持續存到 60 歲（存了 30 年本金 108 萬，是小明的 3 倍！）。\n請問 60 歲時誰的資產比較多？',
            options: [
              { label: '小明多（提早 10 年開始，享受 40 年複利雪球）', correct: true },
              { label: '小華多（存的本金多 3 倍，總共投入 108 萬）', correct: false },
              { label: '兩個人最後累積的金額差不多', correct: false },
            ],
            bars: [
              { name: '小明 (20歲存10年)', p: '36萬', i: '複利滾存40年', pW: 25, iW: 75, win: true },
              { name: '小華 (30歲存30年)', p: '108萬', i: '複利滾存30年', pW: 65, iW: 30, win: false },
            ],
            explain: '答對了！這就是時間的魔力！小明雖然只存 10 年，但本金在複利雪球中滾了整整 40 年；小華多投入 3 倍本金，依然難以追趕時間複利的威力！越早開始越輕鬆！',
          };
        } else if (difficulty === 2) {
          questionData = {
            title: '❄️ 單利 vs 複利的滾雪球差距',
            desc: '若有 100 萬元存放在年利率 2% 的帳戶存放 30 年：\n方案 A（單利）：每年把 2 萬元利息領出來花掉，本金永遠是 100 萬。\n方案 B（複利）：每年利息不提領，全數滾入本金繼續生息。\n30 年後兩者累積總資產差距有多大？',
            options: [
              { label: '方案 B 複利大勝（利息再生利息，總資產高達約 181 萬）', correct: true },
              { label: '方案 A 單利較多（提早把錢花掉享受才是賺）', correct: false },
              { label: '30 年利率相同，兩者利息加總幾乎沒有差別', correct: false },
            ],
            bars: [
              { name: '方案 B (複利滾存)', p: '本金 100萬', i: '利息 81萬 (總額181萬)', pW: 55, iW: 45, win: true },
              { name: '方案 A (單利領出)', p: '本金 100萬', i: '利息 60萬 (總額160萬)', pW: 62, iW: 38, win: false },
            ],
            explain: '完全正確！單利是線性成長，而複利是指數型成長！愛因斯坦稱複利為世界第八大奇蹟，讓利息滾入本金「錢滾錢」，長期成果差距驚人！',
          };
        } else {
          questionData = {
            title: '⚡ 金融神秘的「72 法則」',
            desc: '在理財學中，「72 法則」能秒算資產翻倍所需的時間（72 ÷ 年報酬率 = 翻倍年數）。\n若小柴在彰銀存了一筆定存，年利率約為 2.0%，請問這筆資金大約需要幾年資產才會翻倍（從 10 萬變 20 萬）？',
            options: [
              { label: '大約 36 年（72 ÷ 2 = 36 年）', correct: true },
              { label: '大約 20 年（100 ÷ 5 = 20 年）', correct: false },
              { label: '大約 72 年（72 ÷ 1 = 72 年）', correct: false },
            ],
            bars: [
              { name: '利率 2.0% (定存)', p: '10萬 (起點)', i: '36年後翻倍至20萬', pW: 50, iW: 50, win: true },
              { name: '利率 6.0% (穩健配置)', p: '10萬 (起點)', i: '12年後迅速翻倍至20萬', pW: 50, iW: 50, win: false },
            ],
            explain: '太厲害了！72 法則是每位理財達人必備的心算秘技！72 ÷ 利率 = 翻倍所需年數。若想加快翻倍速度，除了穩定存款，中長期也可適度搭配穩健投資！',
          };
        }

        let answered = false;
        let selectedIdx = -1;

        const card = SB.h('div', { class: 'gs-card' },
          SB.h('div', { class: 'gs-card-title' },
            SB.h('span', null, questionData.title),
            SB.h('span', { class: 'sb-chip' }, '第 2 關')),
          SB.h('div', { class: 'gs-quiz-q', style: { whiteSpace: 'pre-line' } }, questionData.desc));

        const optList = SB.h('div', { class: 'gs-options-list' });
        const feedbackContainer = SB.h('div');
        const actions = SB.h('div', { class: 'gs-actions' });

        questionData.options.forEach((opt, idx) => {
          const btn = SB.h('button', {
            class: 'gs-opt-btn',
            onclick: () => {
              if (answered) return;
              answered = true;
              selectedIdx = idx;
              btn.classList.add(opt.correct ? 'correct' : 'wrong');

              if (opt.correct) {
                score += 35;
                concepts['time-value'] = true;
                ctx.say('答得太棒了！精準掌握時間複利的秘密！', 'cheer');
              } else {
                score += 10;
                ctx.say('沒關係！看看柴寶的圖解，時間真的是最厲害的魔法師！', 'think');
                // Highlight correct one
                const correctBtn = optList.children[questionData.options.findIndex((o) => o.correct)];
                if (correctBtn) correctBtn.classList.add('correct');
              }

              // Render chart comparison
              const chart = SB.h('div', { class: 'gs-chart-box' },
                SB.h('b', { style: 'font-size:12px;display:block;margin-bottom:6px;' }, '📊 成長對照圖：'),
                questionData.bars.map((b) => SB.h('div', { class: 'gs-bar-group' },
                  SB.h('div', { class: 'gs-bar-meta' },
                    SB.h('span', null, b.name),
                    SB.h('span', { style: b.win ? 'color:#1F7A6F;font-weight:700;' : '' }, `${b.p} + ${b.i}`)),
                  SB.h('div', { class: 'gs-bar-track' },
                    SB.h('div', { class: 'gs-sub-p', style: { width: b.pW + '%' } }),
                    SB.h('div', { class: 'gs-sub-i', style: { width: b.iW + '%' } })))));

              const explainBox = SB.h('div', { class: 'gs-explain-box' },
                SB.h('b', null, '💡 柴寶講堂：'),
                SB.h('p', { style: 'margin:4px 0 0;' }, questionData.explain));

              feedbackContainer.append(chart, explainBox);

              actions.append(SB.h('button', {
                class: 'sb-btn mint block',
                onclick: () => {
                  stage = 3;
                  render();
                }
              }, '進入第 3 關：實戰理財抉擇 ➔'));
            }
          }, opt.label);
          optList.append(btn);
        });

        card.append(optList, feedbackContainer);
        root.append(card, actions);
      }

      // ==========================================
      // Stage 3: Scenario & Liquidity / Penalty / Inflation Challenge
      // ==========================================
      function renderStage3() {
        let scenarioData;
        if (difficulty === 1) {
          // Concept: deposit-type (活存 vs 定存配對)
          scenarioData = {
            title: '🧺 智慧儲蓄配置：三筆資金放哪裡？',
            q: '小柴剛領到薪水與年終，手上有三筆不同用途的資金：\n1. 下週要繳的水電費與信用卡費 ($8,000)\n2. 預計三年後留學遊學的儲蓄 ($150,000)\n3. 隨時防生病意外的緊急預備金 ($50,000)\n請問哪一筆「最適合放定存（定期儲蓄存款）」？',
            options: [
              { label: '3 年後的留學儲蓄（鎖定較高利率，中長期不受日常干擾）', correct: true },
              { label: '下週要繳的各項帳單（放定存賺幾天利息再領出來）', correct: false },
              { label: '隨時防意外的緊急預備金（全鎖在 3 年定存裡）', correct: false },
            ],
            explain: '答得太精準了！定存利息高但有期限約定；日常支出與緊急預備金需要「高流動性」，放活存才能隨時提領或扣款。留學儲蓄年期明確，放定存最能享受複利成果！',
            conceptKey: 'deposit-type',
          };
        } else if (difficulty === 2) {
          // Concept: deposit-type & penalty (定存中途解約利息打八折)
          scenarioData = {
            title: '⚠️ 定存中途解約危機！利息怎麼算？',
            q: '小柴開立了 3 年期定存 10 萬元（年息 1.7%）。存滿 1 年時，因為機車突然拋錨急需用錢，必須提前中途解約！\n依據台灣銀行業法規與存款常識，銀行會如何結算？',
            options: [
              { label: '本金 100% 絕對保障不減損，利息改依實存期間牌告利率「打八折」計息', correct: true },
              { label: '本金會被扣除 20% 當作違約罰金，只能拿回 8 萬元', correct: false },
              { label: '因為提早解約，銀行有權完全不發放任何一毛利息', correct: false },
            ],
            explain: '觀念非常正確！在台灣，定期存款中途解約「本金絕對不打折，利息打八折」！本金受到中央存款保險最高 300 萬保障。但為了避免打八折的利息損失，平時務必備妥 3~6 個月生活費的「活存緊急預備金」！',
            conceptKey: 'deposit-type',
          };
        } else {
          // Concept: inflation (通膨怪獸與實質購買力)
          scenarioData = {
            title: '👾 通膨怪獸來襲！名目 vs 實質購買力',
            q: '假設台灣年通膨率為 2.5%，而一般活存年利率僅 0.65%。\n小柴若把 100 萬元全部丟在活存帳戶 10 年完全不動：\n雖然 10 年後帳面金額增加到 106.7 萬元，但因為物價上漲了 28%，請問小柴的「實質購買力」發生了什麼事？',
            options: [
              { label: '實質購買力大幅縮水！（實質報酬率為負，等於被通膨怪獸吃掉荷包）', correct: true },
              { label: '實質購買力增加了，因為帳戶金額從 100 萬變成 106.7 萬', correct: false },
              { label: '購買力完全沒有變化，只要數字有增加就是賺錢', correct: false },
            ],
            explain: '完全正確！「實質利率 = 名目利率 - 通膨率」。當存款利率低於通膨率時，看似賺了利息，實際上能買的東西卻變少了！這就是為什麼除了活存緊急備用金，資產要適度配置於定存、定期定額等工具抗通膨！',
            conceptKey: 'inflation',
          };
        }

        let answered = false;

        const card = SB.h('div', { class: 'gs-card' },
          SB.h('div', { class: 'gs-card-title' },
            SB.h('span', null, scenarioData.title),
            SB.h('span', { class: 'sb-chip' }, '第 3 關')),
          SB.h('div', { class: 'gs-quiz-q', style: { whiteSpace: 'pre-line' } }, scenarioData.q));

        const optList = SB.h('div', { class: 'gs-options-list' });
        const feedbackContainer = SB.h('div');
        const actions = SB.h('div', { class: 'gs-actions' });

        scenarioData.options.forEach((opt) => {
          const btn = SB.h('button', {
            class: 'gs-opt-btn',
            onclick: () => {
              if (answered) return;
              answered = true;
              btn.classList.add(opt.correct ? 'correct' : 'wrong');

              if (opt.correct) {
                score += 30;
                concepts[scenarioData.conceptKey] = true;
                if (difficulty === 3) concepts['deposit-type'] = true;
                ctx.say('太優秀了！財務智慧滿分，真正通關存錢果園！', 'cheer');
              } else {
                score += 10;
                ctx.say('這個觀念很常被忽略喔，快看看柴寶的重要提醒！', 'think');
                const correctBtn = optList.children[scenarioData.options.findIndex((o) => o.correct)];
                if (correctBtn) correctBtn.classList.add('correct');
              }

              const explainBox = SB.h('div', { class: 'gs-explain-box' },
                SB.h('b', null, '🐾 柴寶結語：'),
                SB.h('p', { style: 'margin:4px 0 0;' }, scenarioData.explain));
              feedbackContainer.append(explainBox);

              // Finish button
              actions.append(SB.h('button', {
                class: 'sb-btn mint block',
                onclick: () => {
                  finishGame();
                }
              }, '領取成果結算 🏆'));
            }
          }, opt.label);
          optList.append(btn);
        });

        card.append(optList, feedbackContainer);
        root.append(card, actions);
      }

      function finishGame() {
        const totalScore = Math.min(100, Math.max(20, score));
        const stars = totalScore >= 80 ? 3 : totalScore >= 60 ? 2 : totalScore >= 40 ? 1 : 0;

        let summary = '學會利用定期儲蓄存款與時間複利，讓本金源源不絕結出利息果實！';
        if (difficulty === 2) {
          summary = '掌握了定存中途解約利息打八折的法規，以及先備妥 3-6 個月活存緊急備用金的資產配置重要性！';
        } else if (difficulty === 3) {
          summary = '精通實質利率與通膨影響，學會以 72 法則心算翻倍，並善用穩健存款對抗通膨侵蝕！';
        }

        ctx.finish({
          stars,
          score: totalScore,
          summary,
          concepts,
        });
      }

      // Initial render
      render();

      return {
        destroy() {
          // Clean up any remaining listeners or DOM timers
        }
      };
    }
  });
})();
