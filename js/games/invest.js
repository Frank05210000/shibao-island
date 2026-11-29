/* 柴寶島 — 投資森林：定期定額森林 (invest.js)
 * 概念：dca, risk-profile, diversification, volatility
 * 核心精神：投資有風險、不保證獲利、分散風險、定期定額微笑曲線
 */
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.g-invest {
  max-width: 430px;
  margin: 0 auto;
  padding: 12px 14px 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: var(--ink, #333);
  font-family: inherit;
}
.g-invest * { box-sizing: border-box; }

/* Panels */
.g-invest-panel {
  background: var(--card, #fff);
  border: none;
  border-radius: var(--r-card, 24px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  padding: 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  animation: gInvestIn .25s ease-out;
}
@keyframes gInvestIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.g-invest-title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--ink, #333);
}
.g-invest-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--ink-2, #666);
}

/* Intro */
.g-invest-intro {
  text-align: center;
  align-items: center;
}
.g-invest-pup {
  width: 100px;
  height: 100px;
  object-fit: contain;
}

/* Quiz & KYC cards */
.g-invest-qbox {
  background: var(--card, #fff);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: var(--r-card, 20px);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.g-invest-q-title {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.45;
  color: var(--ink, #333);
}
.g-invest-opt-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.g-invest-opt-item {
  width: 100%;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1.5px solid transparent;
  background: var(--pill, #ECECEC);
  color: var(--ink, #333);
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  box-shadow: none;
  transition: opacity .15s, background .15s;
  display: flex;
  align-items: center;
  gap: 8px;
  line-height: 1.4;
}
.g-invest-opt-item:active {
  opacity: .85;
}
.g-invest-opt-item.selected {
  background: var(--p-mint, #DCF1F0);
  border-color: #1F7A6F;
  color: #1F7A6F;
}

/* Chart Canvas / SVG wrapper */
.g-invest-chart-card {
  background: var(--card, #fff);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: var(--r-card, 20px);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.g-invest-chart-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink, #333);
}
.g-invest-chart-svg {
  width: 100%;
  height: 160px;
  overflow: visible;
}

/* Simulation Comparison Table */
.g-invest-compare-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.g-invest-strat-card {
  background: var(--pill, #ECECEC);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: 14px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.g-invest-strat-card.dca {
  border-color: rgba(31, 122, 111, 0.35);
  background: var(--p-mint, #DCF1F0);
}
.g-invest-strat-card .strat-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--ink, #333);
  display: flex;
  align-items: center;
  gap: 4px;
}
.g-invest-strat-card .strat-val {
  font-family: var(--num);
  font-size: 16px;
  font-weight: 700;
  color: var(--ink, #333);
}
.g-invest-strat-card .strat-sub {
  font-size: 11px;
  color: var(--ink-2, #666);
}
.g-invest-strat-card .strat-ret {
  font-family: var(--num);
  font-size: 13px;
  font-weight: 700;
}
.g-invest-strat-card .strat-ret.plus { color: var(--chb-red, #D9322B); }
.g-invest-strat-card .strat-ret.minus { color: #1F7A6F; }

/* Playback bar */
.g-invest-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: space-between;
}
.g-invest-progress-bar {
  flex: 1;
  height: 8px;
  background: var(--pill, #ECECEC);
  border: none;
  border-radius: 99px;
  overflow: hidden;
}
.g-invest-progress-fill {
  height: 100%;
  background: var(--chb-yellow, #FFC72C);
  width: 0%;
  border-radius: 99px;
  transition: width .15s ease-out;
}

/* Crash alert banner */
.g-invest-crash-alert {
  background: var(--p-peach, #FDECE5);
  border: 1.5px solid var(--chb-red, #D9322B);
  border-radius: var(--r-card, 20px);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  animation: gInvestShake .35s ease-in-out;
}
@keyframes gInvestShake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

/* Badge card */
.g-invest-badge-card {
  background: var(--card, #fff);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: var(--r-card, 20px);
  padding: 14px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}
.g-invest-badge-icon {
  font-size: 38px;
  line-height: 1;
}
img.g-invest-badge-icon {
  width: 88px;
  height: 88px;
  object-fit: contain;
}
`;

  SB.registerGame({
    id: 'invest',
    island: 'invest',
    title: '定期定額森林',
    subtitle: '掌握定期定額與微笑曲線，化解市場波動！',
    minutes: 2.5,
    mount(root, ctx) {
      SB.css('g-invest', CSS);
      root.classList.add('g-invest');

      const difficulty = Math.max(1, Math.min(3, ctx.difficulty || 1));
      let activeTimers = [];
      const addTimer = (fn, ms) => {
        const id = setTimeout(fn, ms);
        activeTimers.push(id);
        return id;
      };

      // State tracking
      const state = {
        difficulty,
        kycStep: 0,
        kycScores: { conservative: 0, balanced: 0, aggressive: 0 },
        riskProfile: 'balanced', // conservative | balanced | aggressive
        portfolioType: 'diversified', // single | diversified (diff 3)
        // 24-Month simulation state
        currentMonth: 0,
        simRunning: false,
        crashHandled: false,
        crashDecision: 'keep', // 'sell' | 'pause' | 'keep'
        // DCA tracking
        dcaMonthly: 5000,
        dcaInvested: 0,
        dcaUnits: 0,
        dcaAvgCost: 10,
        dcaValue: 0,
        // Lump sum tracking (Month 0: NT$120,000)
        lumpInvested: 120000,
        lumpUnits: 12000,
        lumpValue: 120000,
        // Fee factor
        feeRate: difficulty === 3 ? 0.015 : 0, // 1.5% lump sum transaction fee on diff 3
        // Quiz tracking
        quizStep: 0,
        quizScore: 0,
        // Evaluation metrics
        understoodDCA: true,
        understoodProfile: true,
        understoodDiversification: true,
        understoodVolatility: true,
      };

      // Market NAV curve generation (Months 0..24)
      // Month 0 starting NAV = 10.0
      function generateNavSeries() {
        const series = [10.0];
        if (difficulty === 1) {
          // Gentle cycle: 10 -> 11.2 -> 8.5 -> 11.8
          const curve = [
            10.2, 10.5, 10.8, 11.2, 11.0, 10.5, 9.8, 9.2, 8.8, 8.5, 8.4,
            8.6, 9.0, 9.5, 9.9, 10.3, 10.7, 11.0, 11.3, 11.5, 11.6, 11.7, 11.8, 12.0
          ];
          return series.concat(curve);
        } else if (difficulty === 2) {
          // Moderate crash: 10 -> 11.5 -> 6.2 -> 12.2
          const curve = [
            10.4, 10.9, 11.3, 11.5, 10.8, 9.5, 8.2, 7.4, 6.8, 6.4, 6.2,
            6.7, 7.5, 8.4, 9.3, 10.1, 10.8, 11.2, 11.6, 11.8, 12.0, 12.1, 12.2, 12.5
          ];
          return series.concat(curve);
        } else {
          // Difficulty 3: Single volatile fund vs 3-fund diversified
          if (state.portfolioType === 'single') {
            // Highly volatile tech fund: 10 -> 12.5 -> 5.2 -> 13.0
            const curve = [
              10.8, 11.5, 12.2, 12.5, 11.2, 9.0, 7.5, 6.5, 5.8, 5.4, 5.2,
              5.8, 7.0, 8.2, 9.5, 10.8, 11.6, 12.0, 12.4, 12.6, 12.8, 12.9, 13.0, 13.2
            ];
            return series.concat(curve);
          } else {
            // 3-Fund diversified portfolio: smoother drops and steady growth
            const curve = [
              10.3, 10.6, 11.0, 11.2, 10.7, 10.0, 9.2, 8.5, 8.0, 7.8, 7.6,
              8.0, 8.6, 9.2, 9.8, 10.4, 10.9, 11.3, 11.6, 11.9, 12.1, 12.3, 12.4, 12.6
            ];
            return series.concat(curve);
          }
        }
      }

      let navSeries = generateNavSeries();

      // ==========================================
      // SCREEN 1: INTRO
      // ==========================================
      function showIntro() {
        root.innerHTML = '';
        const intro = SB.h('div', { class: 'g-invest-panel g-invest-intro' },
          SB.img('shiba-wave', '柴寶', 'g-invest-pup'),
          SB.h('h3', { class: 'sb-h', style: 'margin:0;font-size:20px;' }, '定期定額森林 🌲'),
          SB.h('p', { class: 'sb-muted', style: 'font-size:14px;margin:0;' }, '認識自我風險屬性，親身體驗定期定額「微笑曲線」的致勝魔力！'),
          SB.h('div', { style: 'background:var(--p-mint, #DCF1F0);border-radius:var(--r-card, 18px);padding:14px;text-align:left;font-size:13px;line-height:1.6;' },
            SB.h('div', { html: '🌟 <b>遊戲特色與流程：</b>' }),
            SB.h('div', { html: '1. <b>Part A 風險測驗：</b>探索你的投資性格（保守／穩健／積極）。' }),
            SB.h('div', { html: '2. <b>Part B 市場模擬：</b>經歷 24 個月行情波動，在黑天鵝暴跌時做出關鍵抉擇！' }),
            SB.h('div', { html: '3. <b>Part C 觀念問答：</b>掌握平均成本法與分散風險的真實威力。' }),
            SB.h('div', { style: 'margin-top:6px;font-weight:600;color:var(--chb-red, #D9322B);' },
              '⚠️ 重要叮嚀：投資一定有風險、不保證獲利！用閒錢投資並做好資產配置才是長久之道。'
            )
          ),
          SB.h('button', {
            class: 'sb-btn block',
            style: 'margin-top:6px;',
            onclick: () => startKYC()
          }, '開始探索森林 🚀')
        );
        root.append(intro);
      }

      // ==========================================
      // SCREEN 2: PART A - KYC RISK PROFILE (3 QUESTIONS)
      // ==========================================
      const kycQuestions = [
        {
          q: '第 1 題：如果買進基金後，遇到市場短期大跌 15%，你的第一反應是？',
          options: [
            { text: '😱 寢食難安，想立刻全數贖回保本', type: 'conservative' },
            { text: '🤔 雖感忐忑，但清楚市場起伏是常態，先觀察情勢', type: 'balanced' },
            { text: '🤩 難得打折！這是逢低累積更多單位的好時機', type: 'aggressive' },
          ]
        },
        {
          q: '第 2 題：這筆資金在你的整體財務規劃中，扮演什麼角色與目標？',
          options: [
            { text: '🛡️ 本金安全第一，報酬略高於活儲定存就好', type: 'conservative' },
            { text: '⚖️ 對抗通膨，追求長期年化 5%~8% 的穩健資產增長', type: 'balanced' },
            { text: '🚀 追求高資本利得，願意承擔 15% 以上劇烈波動', type: 'aggressive' },
          ]
        },
        {
          q: '第 3 題：你預計這筆投資資金可以放置多久不用動用？',
          options: [
            { text: '⏳ 1 年以內，可能隨時需要提領支出', type: 'conservative' },
            { text: '📅 3 至 5 年的中長期累積理財規劃', type: 'balanced' },
            { text: '🏔️ 5 至 10 年以上的退休儲蓄或長期閒置資金', type: 'aggressive' },
          ]
        }
      ];

      function startKYC() {
        state.kycStep = 0;
        state.kycScores = { conservative: 0, balanced: 0, aggressive: 0 };
        renderKYCQuestion();
      }

      function renderKYCQuestion() {
        root.innerHTML = '';
        const item = kycQuestions[state.kycStep];

        const panel = SB.h('div', { class: 'g-invest-panel' },
          SB.h('div', { style: 'display:flex;justify-content:space-between;align-items:center;' },
            SB.h('h3', { class: 'g-invest-title' }, `🧭 風險屬性探索`),
            SB.h('span', { class: 'sb-chip' }, `進度 ${state.kycStep + 1} / 3`)
          ),
          SB.h('div', { class: 'g-invest-qbox' },
            SB.h('div', { class: 'g-invest-q-title' }, item.q),
            SB.h('div', { class: 'g-invest-opt-list' },
              item.options.map((opt) => SB.h('button', {
                class: 'g-invest-opt-item',
                onclick: () => selectKYCOption(opt.type)
              }, opt.text))
            )
          )
        );
        root.append(panel);
      }

      function selectKYCOption(type) {
        state.kycScores[type]++;
        if (state.kycStep < 2) {
          state.kycStep++;
          renderKYCQuestion();
        } else {
          finishKYC();
        }
      }

      function finishKYC() {
        const { conservative, balanced, aggressive } = state.kycScores;
        if (aggressive >= 2) state.riskProfile = 'aggressive';
        else if (conservative >= 2) state.riskProfile = 'conservative';
        else state.riskProfile = 'balanced';

        const profileData = {
          conservative: {
            title: '保守型投資人 🛡️',
            desc: '重視資本保全與低波動，適合貨幣型基金、高評等債券基金。',
            advice: '定期定額能幫你平滑進場成本，不用提心吊膽猜測高低點！',
            icon: '🦌'
          },
          balanced: {
            title: '穩健型投資人 ⚖️',
            desc: '追求長期資產穩健增長，適合全球股債平衡型基金與大盤指數型ETF。',
            advice: '定期定額的微笑曲線能大幅降低景氣循環衝擊，最契合你的需求！',
            icon: '🐕'
          },
          aggressive: {
            title: '積極型投資人 🚀',
            desc: '願意承受市場劇烈震盪以追求較高報酬，適合全球股票型與科技成長基金。',
            advice: '在市場大跌時維持紀律扣款，能發揮最大的微笑曲線逢低攤平效果！',
            icon: '🦅'
          }
        }[state.riskProfile];

        ctx.say(`探索完成！你是「${profileData.title}」，明白自己的心臟大小才能走得長遠！`, 'cheer');

        root.innerHTML = '';
        const panel = SB.h('div', { class: 'g-invest-panel' },
          SB.h('h3', { class: 'g-invest-title' }, `✨ 你的專屬風險屬性`),
          SB.h('div', { class: 'g-invest-badge-card' },
            SB.img({ '🦌': 'icons/investor-deer', '🐕': 'shiba-cheer', '🦅': 'icons/investor-eagle' }[profileData.icon] || 'x', '', 'g-invest-badge-icon', profileData.icon),
            SB.h('h4', { class: 'sb-h', style: 'margin:0;font-size:18px;color:var(--ink, #333);' }, profileData.title),
            SB.h('p', { style: 'margin:0;font-size:13px;line-height:1.5;' }, profileData.desc),
            SB.h('div', { style: 'background:var(--pill, #ECECEC);border-radius:12px;padding:8px 12px;font-size:12px;color:var(--ink-2, #666);margin-top:4px;' },
              `💡 柴寶建議：${profileData.advice}`
            )
          ),
          SB.h('div', { style: 'font-size:12px;color:var(--ink-3, #999);text-align:center;' },
            '🔔 法定提醒：本測驗為體驗示意，投資一定有風險，基金投資不保證保本及獲利。'
          ),
          SB.h('button', {
            class: 'sb-btn block',
            onclick: () => {
              if (difficulty === 3) {
                showPortfolioSetup();
              } else {
                startSimulation();
              }
            }
          }, difficulty === 3 ? '進入投資組合與手續費設定 ➡️' : '開始 24 個月市場模擬 📈')
        );
        root.append(panel);
      }

      // ==========================================
      // SCREEN 2.5: DIFFICULTY 3 PORTFOLIO SETUP
      // ==========================================
      function showPortfolioSetup() {
        root.innerHTML = '';
        const panel = SB.h('div', { class: 'g-invest-panel' },
          SB.h('h3', { class: 'g-invest-title' }, `🎯 高階配置：分散投資與手續費選擇`),
          SB.h('p', { class: 'g-invest-desc' },
            '高難度挑戰！在進場模擬前，請選擇你的投資組合配置方式：'
          ),
          SB.h('div', { class: 'g-invest-opt-list' },
            SB.h('button', {
              class: 'g-invest-opt-item',
              onclick: () => {
                state.portfolioType = 'single';
                state.understoodDiversification = false;
                navSeries = generateNavSeries();
                ctx.say('⚠️ 單一科技基金波動非常劇烈，暴跌時考驗心臟強度！', 'think');
                startSimulation();
              }
            },
              SB.h('div', null,
                SB.h('div', { style: 'font-weight:600;' }, '⚡ 單壓單一科技產業基金（高波動）'),
                SB.h('div', { style: 'font-size:12px;color:var(--ink-2, #666);margin-top:2px;' }, '未進行資產分散，遭遇黑天鵝時淨值跌幅最深')
              )
            ),
            SB.h('button', {
              class: 'g-invest-opt-item selected',
              onclick: () => {
                state.portfolioType = 'diversified';
                state.understoodDiversification = true;
                navSeries = generateNavSeries();
                ctx.say('👍 優秀的資產配置！股債多元分散能有效抗震平滑波動！', 'cheer');
                startSimulation();
              }
            },
              SB.h('div', null,
                SB.h('div', { style: 'font-weight:600;color:#1F7A6F;' }, '🛡️ 3 檔基金多元分散組合（全球股+債+高股息）'),
                SB.h('div', { style: 'font-size:12px;color:var(--ink-2, #666);margin-top:2px;' }, '跨市場分散風險，單一市場下跌時衝擊較小（手續費依通路與優惠而定，示意）')
              )
            )
          )
        );
        root.append(panel);
      }

      // ==========================================
      // SCREEN 3: PART B - 24-MONTH MARKET SIMULATION
      // ==========================================
      function startSimulation() {
        state.currentMonth = 0;
        state.dcaInvested = 0;
        state.dcaUnits = 0;
        state.dcaAvgCost = 10;
        state.dcaValue = 0;
        state.lumpInvested = 120000;
        state.lumpUnits = 12000; // Month 0 NAV = 10 -> 12,000 units
        state.lumpValue = 120000;
        state.crashHandled = false;
        state.simRunning = false;

        renderSimulationScreen();
      }

      function renderSimulationScreen() {
        root.innerHTML = '';

        const nav = navSeries[state.currentMonth] || 10;
        const progressPct = Math.round((state.currentMonth / 24) * 100);

        // Calculate values
        const currentLumpValue = state.lumpUnits * nav * (1 - state.feeRate);
        const lumpReturnPct = ((currentLumpValue - state.lumpInvested) / state.lumpInvested) * 100;

        const currentDcaValue = state.dcaUnits * nav;
        const dcaReturnPct = state.dcaInvested > 0 ? ((currentDcaValue - state.dcaInvested) / state.dcaInvested) * 100 : 0;

        const panel = SB.h('div', { class: 'g-invest-panel' },
          SB.h('div', { style: 'display:flex;justify-content:space-between;align-items:center;' },
            SB.h('h3', { class: 'g-invest-title' }, `🌲 24 個月市場模擬`),
            SB.h('span', { class: 'sb-chip' }, `第 ${state.currentMonth} / 24 個月`)
          ),
          // Chart
          SB.h('div', { class: 'g-invest-chart-card' },
            SB.h('div', { class: 'g-invest-chart-head' },
              SB.h('span', null, `基金淨值 NAV：NT$ ${nav.toFixed(2)}`),
              SB.h('span', { style: 'color:var(--ink-2, #666);' }, `每月定期定額：NT$ ${SB.fmt(state.dcaMonthly)}`)
            ),
            SB.h('div', { html: generateSvgChart(state.currentMonth) })
          ),
          // Comparison Grid
          SB.h('div', { class: 'g-invest-compare-grid' },
            // DCA card
            SB.h('div', { class: 'g-invest-strat-card dca' },
              SB.h('span', { class: 'strat-title' }, '🌱 定期定額 (DCA)'),
              SB.h('span', { class: 'strat-val' }, `NT$ ${SB.fmt(currentDcaValue)}`),
              SB.h('span', { class: `strat-ret ${dcaReturnPct >= 0 ? 'plus' : 'minus'}` },
                `${dcaReturnPct >= 0 ? '+' : ''}${dcaReturnPct.toFixed(1)}%`
              ),
              SB.h('span', { class: 'strat-sub' }, `累積單位：${SB.fmt(state.dcaUnits)}`),
              SB.h('span', { class: 'strat-sub' }, `平均成本：$${state.dcaAvgCost.toFixed(2)}`)
            ),
            // Lump sum card
            SB.h('div', { class: 'g-invest-strat-card' },
              SB.h('span', { class: 'strat-title' }, '📦 單筆投入 ($12萬)'),
              SB.h('span', { class: 'strat-val' }, `NT$ ${SB.fmt(currentLumpValue)}`),
              SB.h('span', { class: `strat-ret ${lumpReturnPct >= 0 ? 'plus' : 'minus'}` },
                `${lumpReturnPct >= 0 ? '+' : ''}${lumpReturnPct.toFixed(1)}%`
              ),
              SB.h('span', { class: 'strat-sub' }, `固定單位：${SB.fmt(state.lumpUnits)}`),
              SB.h('span', { class: 'strat-sub' }, `買進成本：$10.00`)
            )
          ),
          // Progress & Playback
          SB.h('div', { class: 'g-invest-controls' },
            SB.h('div', { class: 'g-invest-progress-bar' },
              SB.h('div', { class: 'g-invest-progress-fill', style: `width:${progressPct}%` })
            ),
            SB.h('button', {
              class: 'sb-btn alt',
              style: 'min-height:40px;padding:6px 14px;font-size:13px;',
              disabled: state.simRunning || state.currentMonth >= 24,
              onclick: () => stepSimulation()
            }, '下一步 ⏩'),
            SB.h('button', {
              class: 'sb-btn mint',
              style: 'min-height:40px;padding:6px 14px;font-size:13px;',
              disabled: state.simRunning || state.currentMonth >= 24,
              onclick: () => playSimulation()
            }, '自動播放 ▶')
          )
        );

        root.append(panel);

        // Crash event check at month 11
        if (state.currentMonth === 11 && !state.crashHandled) {
          showCrashEvent();
        } else if (state.currentMonth >= 24) {
          showSimulationResult();
        }
      }

      function stepSimulation() {
        if (state.currentMonth >= 24) return;
        state.currentMonth++;
        const nav = navSeries[state.currentMonth];

        // Apply DCA purchase if not sold
        if (state.crashDecision !== 'sell') {
          if (state.crashDecision === 'pause' && state.currentMonth >= 11 && state.currentMonth <= 16) {
            // Paused during crash months
          } else {
            state.dcaInvested += state.dcaMonthly;
            const newUnits = state.dcaMonthly / nav;
            state.dcaUnits += newUnits;
            state.dcaAvgCost = state.dcaInvested / state.dcaUnits;
          }
        }

        renderSimulationScreen();
      }

      function playSimulation() {
        state.simRunning = true;
        renderSimulationScreen();

        const tick = () => {
          if (!state.simRunning) return;
          if (state.currentMonth === 11 && !state.crashHandled) {
            state.simRunning = false;
            showCrashEvent();
            return;
          }
          if (state.currentMonth < 24) {
            stepSimulation();
            addTimer(tick, 320);
          } else {
            state.simRunning = false;
            renderSimulationScreen();
          }
        };
        addTimer(tick, 300);
      }

      // Generate SVG Line Chart
      function generateSvgChart(curMonth) {
        const width = 360, height = 150;
        const padX = 24, padY = 20;
        const minNav = 4.0, maxNav = 14.0;

        const getX = (m) => padX + (m / 24) * (width - padX * 2);
        const getY = (v) => height - padY - ((v - minNav) / (maxNav - minNav)) * (height - padY * 2);

        // Grid lines (6, 8, 10, 12)
        const gridVals = [6, 8, 10, 12];
        const gridSvg = gridVals.map((v) => {
          const y = getY(v);
          return `<line x1="${padX}" y1="${y}" x2="${width - padX}" y2="${y}" stroke="var(--line, #EBEBEB)" stroke-width="1" stroke-dasharray="3,3"/>
                  <text x="${padX - 4}" y="${y + 3}" font-size="9" fill="var(--ink-2, #666)" text-anchor="end">${v}</text>`;
        }).join('');

        // Full line curve
        const fullPoints = navSeries.map((v, i) => `${getX(i).toFixed(1)},${getY(v).toFixed(1)}`).join(' ');

        // Progress line curve
        const progPoints = navSeries.slice(0, curMonth + 1).map((v, i) => `${getX(i).toFixed(1)},${getY(v).toFixed(1)}`).join(' ');

        // Smile curve area fill (below 10.0 line between month 6 and 18)
        const smilePoints = navSeries.slice(0, curMonth + 1).map((v, i) => `${getX(i).toFixed(1)},${getY(v).toFixed(1)}`);
        const areaSvg = curMonth > 0 ? `
          <polyline points="${progPoints} ${getX(curMonth)},${getY(minNav)} ${getX(0)},${getY(minNav)}" fill="rgba(31,122,111,0.12)"/>
        ` : '';

        const curX = getX(curMonth);
        const curY = getY(navSeries[curMonth]);

        return `
          <svg class="g-invest-chart-svg" viewBox="0 0 ${width} ${height}">
            ${gridSvg}
            <!-- baseline 10 -->
            <line x1="${padX}" y1="${getY(10)}" x2="${width - padX}" y2="${getY(10)}" stroke="var(--line, #EBEBEB)" stroke-width="1.5"/>
            <!-- background dashed trajectory -->
            <polyline points="${fullPoints}" fill="none" stroke="var(--pill, #ECECEC)" stroke-width="2" stroke-dasharray="4,4"/>
            <!-- active trajectory -->
            ${areaSvg}
            <polyline points="${progPoints}" fill="none" stroke="#1F7A6F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- crash callout marker at mo 11 -->
            ${curMonth >= 11 ? `
              <circle cx="${getX(11)}" cy="${getY(navSeries[11])}" r="6" fill="var(--chb-red, #D9322B)"/>
              <text x="${getX(11)}" y="${getY(navSeries[11]) - 10}" font-size="10" font-weight="700" fill="var(--chb-red, #D9322B)" text-anchor="middle">黑天鵝低點</text>
            ` : ''}
            <!-- current point -->
            <circle cx="${curX}" cy="${curY}" r="7" fill="var(--chb-yellow, #FFC72C)" stroke="#fff" stroke-width="2"/>
          </svg>
        `;
      }

      // ==========================================
      // CRASH EVENT MODAL / DECISION (AT MONTH 11)
      // ==========================================
      function showCrashEvent() {
        state.simRunning = false;
        state.crashHandled = true;

        const crashPanel = SB.h('div', { class: 'g-invest-panel g-invest-crash-alert' },
          SB.h('h3', { class: 'sb-h', style: 'color:var(--chb-red, #D9322B);margin:0;font-size:17px;' },
            '💥 突發黑天鵝！市場連續重挫，恐慌指數飆升！'
          ),
          SB.h('p', { style: 'margin:0;font-size:13px;line-height:1.5;' },
            `新聞鋪天蓋地都是利空消息，基金淨值已重挫至 NT$ ${navSeries[11].toFixed(2)}！面對帳面大幅虧損，你的下一步決定？`
          ),
          SB.h('div', { class: 'g-invest-opt-list' },
            SB.h('button', {
              class: 'g-invest-opt-item',
              onclick: () => resolveCrashChoice('sell')
            },
              SB.h('div', null,
                SB.h('div', { style: 'font-weight:700;color:var(--chb-red, #D9322B);' }, '😱【恐慌停損】立刻全數贖回賣光'),
                SB.h('div', { style: 'font-size:11px;color:var(--ink-2, #666);' }, '砍在阿斗底，將帳面浮動虧損變成實質永久虧損')
              )
            ),
            SB.h('button', {
              class: 'g-invest-opt-item',
              onclick: () => resolveCrashChoice('pause')
            },
              SB.h('div', null,
                SB.h('div', { style: 'font-weight:700;color:#d97706;' }, '⏸️【暫停扣款】害怕繼續跌，先停扣觀望'),
                SB.h('div', { style: 'font-size:11px;color:var(--ink-2, #666);' }, '暫停扣款，但錯過了在低淨值累積便宜單位的絕佳良機')
              )
            ),
            SB.h('button', {
              class: 'g-invest-opt-item selected',
              onclick: () => resolveCrashChoice('keep')
            },
              SB.h('div', null,
                SB.h('div', { style: 'font-weight:700;color:#1F7A6F;' }, '🧘【維持紀律扣款】照常每月定期定額'),
                SB.h('div', { style: 'font-size:11px;color:var(--ink-2, #666);' }, '發揮微笑曲線精髓：同樣的錢買到更多單位數！')
              )
            )
          )
        );

        root.append(crashPanel);
      }

      function resolveCrashChoice(choice) {
        state.crashDecision = choice;
        if (choice === 'sell') {
          state.understoodDCA = false;
          state.understoodVolatility = false;
          // Sold at low
          state.dcaValue = state.dcaUnits * navSeries[11];
          state.dcaUnits = 0;
          ctx.say('😱 在市場谷底恐慌賣出，直接把帳面波動變成了真實虧損，而且完全錯過了日後反彈！', 'oops');
        } else if (choice === 'pause') {
          state.understoodDCA = false;
          ctx.say('🐕 停扣雖然減輕了當下焦慮，但在低點沒買到便宜單位，平均買進成本就無法有效拉低囉！', 'think');
        } else {
          state.understoodDCA = true;
          state.understoodVolatility = true;
          ctx.say('🎉 太棒的投資紀律！低點正是累積大量單位數的黃金期，這就是定期定額微笑曲線的致勝真諦！', 'cheer');
        }

        renderSimulationScreen();
      }

      // ==========================================
      // SIMULATION RESULT BREAKDOWN
      // ==========================================
      function showSimulationResult() {
        const finalNav = navSeries[24];
        const lumpVal = state.lumpUnits * finalNav * (1 - state.feeRate);
        const lumpRet = ((lumpVal - state.lumpInvested) / state.lumpInvested) * 100;

        let dcaVal = state.dcaUnits * finalNav;
        let dcaRet = state.dcaInvested > 0 ? ((dcaVal - state.dcaInvested) / state.dcaInvested) * 100 : 0;

        const panel = SB.h('div', { class: 'g-invest-panel' },
          SB.h('h3', { class: 'sb-h', style: 'margin:0;font-size:19px;color:var(--ink, #333);' }, '🌈 24個月市場模擬結束：微笑曲線達成！'),
          SB.h('p', { class: 'sb-muted', style: 'margin:0;font-size:13px;' },
            '市場經歷了「上漲 ➜ 暴跌 ➜ 谷底盤整 ➜ 強勁反彈」的完整經濟循環。'
          ),
          SB.h('div', { class: 'g-invest-compare-grid', style: 'margin-top:6px;' },
            SB.h('div', { class: 'g-invest-strat-card dca' },
              SB.h('span', { class: 'strat-title' }, '🌱 定期定額最終成果'),
              SB.h('span', { class: 'strat-val' }, `NT$ ${SB.fmt(dcaVal)}`),
              SB.h('span', { class: 'strat-ret plus' }, `+${dcaRet.toFixed(1)}%`),
              SB.h('span', { class: 'strat-sub' }, `總扣款：$${SB.fmt(state.dcaInvested)}`),
              SB.h('span', { class: 'strat-sub' }, `平均成本：$${state.dcaAvgCost.toFixed(2)}`)
            ),
            SB.h('div', { class: 'g-invest-strat-card' },
              SB.h('span', { class: 'strat-title' }, '📦 單筆投資最終成果'),
              SB.h('span', { class: 'strat-val' }, `NT$ ${SB.fmt(lumpVal)}`),
              SB.h('span', { class: 'strat-ret plus' }, `+${lumpRet.toFixed(1)}%`),
              SB.h('span', { class: 'strat-sub' }, `總投入：$${SB.fmt(state.lumpInvested)}`),
              SB.h('span', { class: 'strat-sub' }, `買進成本：$10.00`)
            )
          ),
          SB.h('div', { style: 'background:var(--p-mint, #DCF1F0);border-radius:var(--r-card, 16px);padding:12px;font-size:12px;line-height:1.6;' },
            SB.h('div', { style: 'font-weight:700;color:#1F7A6F;' }, '🐾 柴寶投資筆記：'),
            SB.h('div', { html: '• <b>微笑曲線威力：</b>行情暴跌時不停扣，讓你的平均成本降至低檔，行情回溫便能快速轉虧為盈！' }),
            SB.h('div', { html: '• <b>克服人性弱點：</b>定期定額免去猜測進出場點的煩惱，不因恐慌而追高殺低。' })
          ),
          SB.h('button', {
            class: 'sb-btn block',
            style: 'margin-top:6px;',
            onclick: () => startQuiz()
          }, '進入觀念複習小測驗 📝')
        );
        root.append(panel);
      }

      // ==========================================
      // SCREEN 4: PART C - POST SIMULATION QUIZ (2-3 QUESTIONS)
      // ==========================================
      const quizQuestions = [
        {
          q: '定期定額的「微笑曲線」是如何發揮降低風險與提升勝率的效果？',
          options: [
            { text: 'A. 每天盯盤，精準預測明天是漲還是跌', correct: false },
            { text: 'B. 市場下跌時維持紀律扣款，逢低累積更多單位數、拉低平均成本，待反彈時迅速獲利', correct: true },
            { text: 'C. 只要跌破成本就永遠不要賣，放著不管自然會解套', correct: false }
          ],
          explain: '微笑曲線核心正是：下跌時不停扣，用同樣金額買進更多便宜單位，有效拉低平均成本！'
        },
        {
          q: '面對金融市場難以預測的劇烈波動，哪一種心態最為成熟健康？',
          options: [
            { text: 'A. 理解「投資一定有風險、不保證獲利」，以長期閒錢、紀律投資分散風險', correct: true },
            { text: 'B. 借信用貸款單壓熱門飆股，才能一夕致富翻身', correct: false },
            { text: 'C. 只要市場一有風吹草動就全額殺出，等漲了再追高', correct: false }
          ],
          explain: '投資沒有保證獲利！用承受得起的閒錢長期紀律配置，才能安度市場週期！'
        },
        {
          q: '關於「分散投資（資產配置）」與「手續費成本」，下列敘述何者正確？',
          options: [
            { text: 'A. 單壓一檔熱門產業基金風險最低，不用多花時間管理', correct: false },
            { text: 'B. 股債多元配置能平滑單一市場下跌衝擊，而且長期下來手續費等成本也會影響報酬，要記得比較', correct: true },
            { text: 'C. 手續費只要低於 5% 都不會影響長期投資複利效果', correct: false }
          ],
          explain: '分散投資不把雞蛋放同一個籃子；手續費看起來小，長期累積也很可觀，申購前記得比較費用！'
        }
      ];

      function startQuiz() {
        state.quizStep = 0;
        state.quizScore = 0;
        renderQuiz();
      }

      function renderQuiz() {
        root.innerHTML = '';
        const curQ = quizQuestions[state.quizStep];
        const totalQ = difficulty === 1 ? 2 : 3;

        const panel = SB.h('div', { class: 'g-invest-panel' },
          SB.h('div', { style: 'display:flex;justify-content:space-between;align-items:center;' },
            SB.h('h3', { class: 'g-invest-title' }, `📝 金融觀念測驗`),
            SB.h('span', { class: 'sb-chip' }, `題號 ${state.quizStep + 1} / ${totalQ}`)
          ),
          SB.h('div', { class: 'g-invest-qbox' },
            SB.h('div', { class: 'g-invest-q-title' }, curQ.q),
            SB.h('div', { class: 'g-invest-opt-list' },
              curQ.options.map((opt) => SB.h('button', {
                class: 'g-invest-opt-item',
                onclick: () => answerQuiz(opt.correct, curQ.explain)
              }, opt.text))
            )
          )
        );
        root.append(panel);
      }

      function answerQuiz(isCorrect, explain) {
        if (isCorrect) {
          state.quizScore += 30;
          ctx.say(`答對了！${explain}`, 'cheer');
        } else {
          ctx.say(`差一點點！${explain}`, 'think');
        }

        const totalQ = difficulty === 1 ? 2 : 3;
        if (state.quizStep + 1 < totalQ) {
          state.quizStep++;
          renderQuiz();
        } else {
          showFinalGameSummary();
        }
      }

      // ==========================================
      // SCREEN 5: FINAL FINISH & CONCEPTS
      // ==========================================
      function showFinalGameSummary() {
        root.innerHTML = '';

        let totalScore = state.quizScore + (state.crashDecision === 'keep' ? 40 : state.crashDecision === 'pause' ? 20 : 0);
        let stars = 0;
        if (totalScore >= 80 && state.crashDecision === 'keep') {
          stars = 3;
        } else if (totalScore >= 60) {
          stars = 2;
        } else if (totalScore >= 35) {
          stars = 1;
        }

        const concepts = {
          'dca': state.understoodDCA,
          'risk-profile': state.understoodProfile,
          'diversification': state.understoodDiversification,
          'volatility': state.understoodVolatility,
        };

        const summaryText = stars >= 2 ?
          '太棒了！你完美掌握了定期定額微笑曲線的精髓：在市場恐慌大跌時堅持扣款累積便宜單位，並理解投資有風險、做好資產配置是致勝之鑰！' :
          '記得：投資一定有風險、不保證獲利！定期定額利用微笑曲線攤平買進成本，在低點不停扣才能迎來豐厚收穫！';

        const panel = SB.h('div', { class: 'g-invest-panel', style: 'text-align:center;' },
          SB.h('h3', { class: 'sb-h', style: 'margin:0;font-size:20px;' }, '🏆 定期定額森林通關結算'),
          SB.h('p', { class: 'sb-muted', style: 'margin:0;font-size:13px;' },
            `你的風險屬性：${state.riskProfile === 'conservative' ? '保守型' : state.riskProfile === 'aggressive' ? '積極型' : '穩健型'}`
          ),
          SB.h('div', { style: 'background:var(--pill, #ECECEC);border-radius:var(--r-card, 16px);padding:14px;text-align:left;font-size:13px;line-height:1.6;margin-top:6px;' },
            SB.h('div', null, `🌲 <b>黑天鵝暴跌決策：</b>${state.crashDecision === 'keep' ? '堅持紀律扣款（滿分）🌟' : state.crashDecision === 'pause' ? '暫停扣款觀望' : '恐慌贖回賣光'}`),
            SB.h('div', null, `📊 <b>觀念小測驗得分：</b>${state.quizScore} 分`),
            SB.h('div', null, `🛡️ <b>分散投資認知：</b>${state.portfolioType === 'diversified' ? '建立多元配置平滑波動' : '單一標的承擔高波動'}`)
          ),
          SB.h('button', {
            class: 'sb-btn block',
            style: 'margin-top:10px;',
            onclick: () => {
              ctx.finish({
                stars,
                score: totalScore,
                summary: summaryText,
                concepts
              });
            }
          }, '完成學習並領取結算 🏁')
        );
        root.append(panel);
      }

      // Start the game
      showIntro();

      return {
        destroy() {
          activeTimers.forEach((t) => clearTimeout(t));
          activeTimers = [];
          state.simRunning = false;
        }
      };
    }
  });
})();
