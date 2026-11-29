/* 柴寶島 — 換匯時機大挑戰 (外幣換匯島)
 * Concepts: 'fx-spread', 'fx-cash-spot', 'fx-timing', 'fx-risk'
 * 彰化銀行 e財寶 遊戲化金融學習原型
 */
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.g-fx {
  max-width: 430px;
  margin: 0 auto;
  padding: 12px 14px 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: var(--ink, #333);
  font-family: var(--round);
  box-sizing: border-box;
}
.g-fx * { box-sizing: border-box; }

/* Cards & containers */
.g-fx-card {
  background: var(--card, #fff);
  border: none;
  border-radius: var(--r-card, 24px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.g-fx-card-tint {
  background: var(--p-yellow, #FFF6DA);
  border: none;
  border-radius: 20px;
  padding: 14px 16px;
  font-size: 13.5px;
  line-height: 1.55;
  color: var(--ink, #333);
}
.g-fx-card-mint {
  background: var(--p-mint, #DCF1F0);
  border: none;
  border-radius: 20px;
  padding: 14px 16px;
}
.g-fx-card-peach {
  background: var(--p-peach, #FDECE5);
  border: none;
  border-radius: 20px;
  padding: 14px 16px;
}

/* Header & Intro */
.g-fx-intro {
  text-align: center;
  align-items: center;
}
.g-fx-pup {
  width: 100px;
  height: 100px;
  margin: 0 auto 6px;
  object-fit: contain;
}
.g-fx-title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--ink, #333);
}
.g-fx-subtitle {
  margin: 0;
  font-size: 13.5px;
  color: var(--ink-2, #666);
  line-height: 1.5;
}
.g-fx-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: var(--r-pill, 999px);
  background: var(--p-yellow, #FFF6DA);
  color: #8a5b00;
  width: fit-content;
}

/* Options & Quiz */
.g-fx-opt-card {
  background: var(--card, #fff);
  border: 2px solid var(--line, #EBEBEB);
  border-radius: 18px;
  padding: 12px 14px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;
  min-height: 52px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.g-fx-opt-card:active {
  transform: scale(0.99);
}
.g-fx-opt-card.selected {
  border-color: var(--chb-red, #D9322B);
  background: #FFF9F9;
}
.g-fx-opt-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.g-fx-opt-title {
  font-weight: 700;
  font-size: 14.5px;
  color: var(--ink, #333);
}
.g-fx-opt-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: var(--r-pill, 999px);
  background: var(--p-mint, #DCF1F0);
  color: #1F7A6F;
}
.g-fx-opt-desc {
  font-size: 12.5px;
  color: var(--ink-2, #666);
  line-height: 1.45;
}

/* Daily HUD */
.g-fx-hud {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  font-weight: 600;
}
.g-fx-progress-wrap {
  background: var(--pill, #ECECEC);
  border-radius: var(--r-pill, 999px);
  height: 8px;
  overflow: hidden;
  position: relative;
}
.g-fx-progress-bar {
  background: var(--chb-red, #D9322B);
  height: 100%;
  border-radius: var(--r-pill, 999px);
  transition: width 0.3s ease;
}
.g-fx-stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
}
.g-fx-stat-box {
  background: var(--pill, #ECECEC);
  border-radius: 14px;
  padding: 8px 10px;
  text-align: center;
}
.g-fx-stat-label {
  font-size: 11px;
  color: var(--ink-2, #666);
  margin-bottom: 2px;
}
.g-fx-stat-value {
  font-size: 13.5px;
  font-weight: 700;
  color: var(--ink, #333);
  font-family: var(--num);
}

/* Rate & Quotation */
.g-fx-quote-box {
  background: #FFF8F7;
  border: 1.5px solid #FAD7D5;
  border-radius: 16px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.g-fx-quote-main {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.g-fx-quote-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--chb-red, #D9322B);
}
.g-fx-quote-rate {
  font-size: 24px;
  font-weight: 700;
  color: var(--chb-red, #D9322B);
  font-family: var(--num);
}
.g-fx-quote-sub {
  display: flex;
  justify-content: space-between;
  font-size: 11.5px;
  color: var(--ink-2, #666);
  padding-top: 6px;
  border-top: 1px dashed #F5C6C3;
}

/* Chart */
.g-fx-chart-box {
  background: #FAFAFA;
  border-radius: 16px;
  padding: 10px 8px 4px;
  position: relative;
  overflow: hidden;
}
.g-fx-chart-svg {
  display: block;
  width: 100%;
  height: 135px;
}

/* News */
.g-fx-news {
  background: var(--p-peach, #FDECE5);
  border-left: 4px solid var(--chb-red, #D9322B);
  border-radius: 14px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  animation: gFxSlideIn 0.3s ease-out;
}
@keyframes gFxSlideIn {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}
.g-fx-news-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--chb-red, #D9322B);
  display: flex;
  align-items: center;
  gap: 6px;
}
.g-fx-news-text {
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--ink, #333);
  margin: 0;
}
.g-fx-news-tip {
  font-size: 12px;
  color: #7A3E2A;
  background: rgba(255,255,255,0.7);
  border-radius: 8px;
  padding: 6px 8px;
  margin-top: 4px;
}

/* Decision Action Grid */
.g-fx-decide-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.g-fx-decide-btn {
  background: var(--card, #fff);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: 16px;
  padding: 10px 8px;
  min-height: 52px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  transition: all 0.15s ease;
}
.g-fx-decide-btn:active {
  background: var(--pill, #ECECEC);
  transform: scale(0.98);
}
.g-fx-decide-btn.primary {
  background: var(--chb-red, #D9322B);
  border-color: var(--chb-red, #D9322B);
  color: #fff;
}
.g-fx-decide-btn.primary:active {
  opacity: 0.9;
}
.g-fx-decide-btn.primary .g-fx-btn-sub {
  color: rgba(255,255,255,0.85);
}
.g-fx-btn-main {
  font-size: 14.5px;
  font-weight: 700;
}
.g-fx-btn-sub {
  font-size: 11px;
  color: var(--ink-2, #666);
  font-family: var(--num);
}

/* Accessibility */
@media (prefers-reduced-motion: reduce) {
  .g-fx * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
`;

  SB.registerGame({
    id: 'fx',
    island: 'fx',
    title: '換匯時機大挑戰',
    subtitle: '掌握即期與現鈔牌價，善用分批換匯分散匯率風險！',
    minutes: 2.5,
    mount(root, ctx) {
      SB.css('g-fx', CSS);
      root.classList.add('g-fx');
      root.innerHTML = '';

      let activeTimers = [];
      const addTimer = (fn, ms) => {
        const id = setTimeout(fn, ms);
        activeTimers.push(id);
        return id;
      };

      // Scenario definitions by persona
      const SCENARIOS = {
        student: {
          title: '畢業旅行去日本（京都・大阪）',
          personaName: '學生',
          currency: 'JPY',
          symbol: '¥',
          unit: '日圓',
          target: 100000,
          baseRate: 0.2150,
          decimals: 4,
          cashDiff: 0.0035, // Spot is 0.0035 cheaper than Cash
          spread: 0.0010,
          icon: '🎒',
        },
        starter: {
          title: '首度個人東京自助探險之旅',
          personaName: '社會新鮮人',
          currency: 'JPY',
          symbol: '¥',
          unit: '日圓',
          target: 120000,
          baseRate: 0.2150,
          decimals: 4,
          cashDiff: 0.0035,
          spread: 0.0010,
          icon: '💼',
        },
        family: {
          title: '全家東京迪士尼暑期度假',
          personaName: '成家族',
          currency: 'JPY',
          symbol: '¥',
          unit: '日圓',
          target: 250000,
          baseRate: 0.2150,
          decimals: 4,
          cashDiff: 0.0035,
          spread: 0.0010,
          icon: '🏡',
        },
        senior: {
          title: '前往美國探親與國家公園巡禮',
          personaName: '樂齡族',
          currency: 'USD',
          symbol: '$',
          unit: '美元',
          target: 2000,
          baseRate: 32.20,
          decimals: 2,
          cashDiff: 0.18, // Spot is 0.18 cheaper than Cash
          spread: 0.06,
          icon: '🌿',
        },
      };

      const personaKey = (ctx.profile && ctx.profile.persona) || 'student';
      const scen = SCENARIOS[personaKey] || SCENARIOS.student;
      const isJPY = scen.currency === 'JPY';

      // Difficulty setup: 1=7 days, 2=10 days, 3=14 days
      const diff = Math.max(1, Math.min(3, ctx.difficulty || 1));
      const totalDays = diff === 1 ? 7 : diff === 2 ? 10 : 14;

      // Rate simulation patterns
      // Generates distinct dips, peaks, and volatility suitable for each difficulty
      const MULTIPLIERS = {
        1: [1.000, 0.994, 0.988, 1.002, 1.012, 0.996, 1.008], // 7 days: dip on D3, peak on D5
        2: [1.000, 0.992, 0.986, 0.998, 1.015, 1.022, 1.005, 0.984, 0.990, 1.012], // 10 days
        3: [1.000, 0.988, 0.982, 0.995, 1.018, 1.028, 1.012, 1.038, 0.992, 0.978, 0.985, 1.005, 1.020, 1.032], // 14 days: trap peak at D8, dip at D10
      };

      const multipliers = MULTIPLIERS[diff] || MULTIPLIERS[1];
      const dailyRates = multipliers.map((mult) => {
        const mid = scen.baseRate * mult;
        const spotSell = mid + scen.spread / 2;
        const spotBuy = mid - scen.spread / 2;
        const cashSell = spotSell + scen.cashDiff;
        const cashBuy = spotBuy - scen.cashDiff;
        return {
          mid,
          spotSell,
          spotBuy,
          cashSell,
          cashBuy,
        };
      });

      // News events config
      const NEWS_EVENTS = {};
      if (diff === 1) {
        NEWS_EVENTS[2] = { // Day 3
          isTrap: false,
          title: '💡 換匯小知識：匯率天天波動',
          content: '國際貿易與資金往來每天都在變動，匯率自然天天不同。',
          tip: '沒人能次次買在最低點，分批換匯是最好的避險良方！',
        };
      } else if (diff === 2) {
        NEWS_EVENTS[3] = { // Day 4
          isTrap: false,
          title: '📰 市場快訊：全球央行利率決策公布',
          content: '最新通膨數據符合市場預期，美元與日圓匯率呈現小幅整理震盪。',
          tip: '短線漲跌難以準確預測，維持紀律分批布局才能平均成本。',
        };
        NEWS_EVENTS[6] = { // Day 7
          isTrap: false,
          title: '📰 旅遊焦點：海外旺季臨櫃換匯人潮湧現',
          content: '暑期與連假旅遊潮將至，銀行臨櫃外幣現鈔換匯需求大增。',
          tip: '臨櫃換現鈔牌價較差且常需排隊，善用外幣數位帳戶換即期更聰明省時！',
        };
      } else if (diff === 3) {
        NEWS_EVENTS[3] = { // Day 4
          isTrap: false,
          title: '📰 名嘴觀點：聲稱外幣將雪崩重挫！',
          content: '知名理財網紅在直播中宣稱外幣即將大幅貶值，建議所有人立即暫停換匯！',
          tip: '市場雜音常有誤導，不要輕信短線預言而打亂原本的分批節奏。',
        };
        NEWS_EVENTS[7] = { // Day 8 (Trap day: Peak rate 1.038)
          isTrap: true,
          title: '🚨 網路瘋傳：熱錢狂湧！外幣恐創波段歷史天價！',
          content: '社群論壇恐慌洗版：『今天不搶明天就買不起了！』民眾恐慌性全押搶換！',
          tip: '注意！這是典型的市場情緒恐慌！此時若盲目「全部全押」，極易套在最高點！分批買進才能平攤風險。',
        };
        NEWS_EVENTS[10] = { // Day 11
          isTrap: false,
          title: '📰 專家分析：長期匯率終將回歸基本面',
          content: '經濟學者指出，短線情緒退去後，匯率將重回兩國貿易與利率實質面。',
          tip: '回歸理性！分散時間點分批換匯，把精力留給旅程規劃才是王道。',
        };
      }

      // Game state
      const state = {
        stage: 'intro', // 'intro' | 'prep' | 'daily'
        understoodSpread: false, // concept: 'fx-spread'
        channel: 'spot', // 'spot' | 'cash' -> concept: 'fx-cash-spot'
        currentDay: 0,
        totalExchanged: 0,
        totalTwdSpent: 0,
        exchangeCount: 0, // concept: 'fx-timing' (>=3)
        hitRiskTrap: false, // concept: 'fx-risk' (!hitRiskTrap)
        finished: false,
      };

      // ----------------- Screen 1: Intro -----------------
      function renderIntro() {
        root.innerHTML = '';

        const diffLabel = diff === 1 ? '入門・7天旅程' : diff === 2 ? '進階・10天旅程' : '挑戰・14天旅程';

        const card = SB.h('div', { class: 'g-fx-card g-fx-intro' },
          SB.img('shiba-wave', '柴寶', 'g-fx-pup'),
          SB.h('h2', { class: 'g-fx-title' }, '換匯時機大挑戰'),
          SB.h('div', { class: 'g-fx-badge' }, `難度：${diffLabel}`),
          SB.h('p', { class: 'g-fx-subtitle' }, '學習看懂銀行買賣價差與即期現鈔，掌握分批換匯技巧！')
        );

        const missionCard = SB.h('div', { class: 'g-fx-card-tint' },
          SB.h('div', { style: 'font-weight:700;font-size:15px;margin-bottom:6px;display:flex;align-items:center;gap:6px;' },
            `${scen.icon} 您的出國任務：${scen.title}`
          ),
          SB.h('div', { style: 'margin-bottom:4px;', html:
            `出國倒數：<b>${totalDays} 天後出發</b>` }
          ),
          SB.h('div', { style: 'margin-bottom:8px;', html:
            `目標需求：<b>${scen.target.toLocaleString()} ${scen.currency}</b>（${scen.unit}）` }
          ),
          SB.h('div', { style: 'font-size:12.5px;color:var(--ink-2, #666);line-height:1.45;' },
            '匯率每天都在波動，沒人能次次買在最低點。善用銀行牌價與分批策略，才能為旅程聰明省荷包！'
          )
        );

        const rulesCard = SB.h('div', { class: 'g-fx-card', style: 'padding:14px 16px;' },
          SB.h('div', { style: 'font-weight:700;font-size:14px;margin-bottom:6px;' }, '🐾 換匯三大關鍵心法'),
          SB.h('div', { style: 'font-size:13px;line-height:1.6;display:flex;flex-direction:column;gap:6px;' },
            SB.h('div', { html: '1. <b>看準賣出價</b>：客人向銀行買外幣，看銀行的「賣出價」。' }),
            SB.h('div', { html: '2. <b>善用即期牌價</b>：存入外幣帳戶免現鈔運送成本，賣出價格更划算！' }),
            SB.h('div', { html: '3. <b>分批換匯抗波動</b>：分散在不同天換匯，有效平均購買成本。' })
          )
        );

        const startBtn = SB.h('button', {
          class: 'sb-btn block',
          onclick: () => {
            state.stage = 'prep';
            renderPreparation();
          },
        }, '開始換匯行前準備 ›');

        root.append(card, missionCard, rulesCard, startBtn);
      }

      // ----------------- Screen 2: Preparation & Spread Quiz -----------------
      function renderPreparation() {
        root.innerHTML = '';

        const headerCard = SB.h('div', { class: 'g-fx-card', style: 'text-align:center;padding:14px;' },
          SB.h('h3', { class: 'sb-h', style: 'margin:0;font-size:17px;' }, '✈️ 出國行前準備（2 題小常識）'),
          SB.h('p', { class: 'sb-muted', style: 'margin:0;font-size:12.5px;' }, '選好正確觀念與換匯管道，讓外幣換得更聰明！')
        );

        // Quiz 1: fx-spread
        let selectedQ1 = null;
        const q1Wrap = SB.h('div', { class: 'g-fx-card' },
          SB.h('div', { style: 'font-weight:700;font-size:14.5px;' }, 'Q1. 看板常識：客人拿新台幣換出國外幣，看哪一個價格？'),
          SB.h('div', { style: 'display:flex;flex-direction:column;gap:8px;' },
            SB.h('div', {
              class: 'g-fx-opt-card',
              id: 'g-fx-q1-sell',
              onclick: () => selectQ1('sell'),
            },
              SB.h('div', { class: 'g-fx-opt-header' },
                SB.h('span', { class: 'g-fx-opt-title' }, '🏦 銀行賣出價'),
                SB.h('span', { class: 'g-fx-opt-tag' }, '正解觀念')
              ),
              SB.h('span', { class: 'g-fx-opt-desc' }, '站在銀行角度：銀行把外幣「賣給」客人，所以換外幣要看賣出價。')
            ),
            SB.h('div', {
              class: 'g-fx-opt-card',
              id: 'g-fx-q1-buy',
              onclick: () => selectQ1('buy'),
            },
              SB.h('div', { class: 'g-fx-opt-header' },
                SB.h('span', { class: 'g-fx-opt-title' }, '🙋‍♂️ 銀行買入價')
              ),
              SB.h('span', { class: 'g-fx-opt-desc' }, '這是出國回國後，客人把用剩的外幣「賣回給」銀行收購時的價格。')
            )
          ),
          SB.h('div', { id: 'g-fx-q1-feedback', style: 'display:none;' })
        );

        function selectQ1(val) {
          selectedQ1 = val;
          state.understoodSpread = val === 'sell';
          const sellCard = SB.$('#g-fx-q1-sell', q1Wrap);
          const buyCard = SB.$('#g-fx-q1-buy', q1Wrap);
          if (sellCard) sellCard.classList.toggle('selected', val === 'sell');
          if (buyCard) buyCard.classList.toggle('selected', val === 'buy');

          const fb = SB.$('#g-fx-q1-feedback', q1Wrap);
          if (fb) {
            fb.style.display = 'block';
            if (val === 'sell') {
              fb.className = 'g-fx-card-mint';
              fb.innerHTML = '<b>🎉 答對了！</b>銀行賣外幣給我們，所以看「賣出價」。買入與賣出的差額就是銀行的手續與營運價差（Spread）。';
              ctx.say('太棒了！換外幣出國看銀行「賣出價」，觀念非常正確！', 'cheer');
            } else {
              fb.className = 'g-fx-card-peach';
              fb.innerHTML = '<b>💡 差一點點！</b>「買入價」是銀行向您買回外幣的價格喔！我們向銀行換外幣看的是銀行的「賣出價」。';
              ctx.say('記得站在銀行角度：銀行把外幣賣給我們，看銀行的「賣出價」喔！', 'think');
            }
          }
        }

        // Question 2: Channel selection (fx-cash-spot)
        const q2Wrap = SB.h('div', { class: 'g-fx-card' },
          SB.h('div', { style: 'font-weight:700;font-size:14.5px;' }, 'Q2. 選擇換匯管道（現鈔 vs 即期）：'),
          SB.h('div', { style: 'display:flex;flex-direction:column;gap:8px;' },
            SB.h('div', {
              class: 'g-fx-opt-card selected',
              id: 'g-fx-q2-spot',
              onclick: () => selectQ2('spot'),
            },
              SB.h('div', { class: 'g-fx-opt-header' },
                SB.h('span', { class: 'g-fx-opt-title' }, '⚡ 即期換匯（存入彰銀外幣數位帳戶）'),
                SB.h('span', { class: 'g-fx-opt-tag' }, '推薦・更優惠')
              ),
              SB.h('span', { class: 'g-fx-opt-desc' },
                `牌價更划算（每 1 ${scen.unit} 約省 NT$ ${scen.cashDiff}）！出國可刷雙幣卡、簽帳卡或至外幣 ATM 提領現鈔。`
              )
            ),
            SB.h('div', {
              class: 'g-fx-opt-card',
              id: 'g-fx-q2-cash',
              onclick: () => selectQ2('cash'),
            },
              SB.h('div', { class: 'g-fx-opt-header' },
                SB.h('span', { class: 'g-fx-opt-title' }, '💵 現鈔換匯（臨櫃換實體紙鈔）')
              ),
              SB.h('span', { class: 'g-fx-opt-desc' },
                '直接拿到實體外幣紙鈔，但銀行因需負擔保管、防偽與運鈔成本，賣出價格較高（較貴）。'
              )
            )
          )
        );

        function selectQ2(val) {
          state.channel = val;
          const spotCard = SB.$('#g-fx-q2-spot', q2Wrap);
          const cashCard = SB.$('#g-fx-q2-cash', q2Wrap);
          if (spotCard) spotCard.classList.toggle('selected', val === 'spot');
          if (cashCard) cashCard.classList.toggle('selected', val === 'cash');

          if (val === 'spot') {
            ctx.say('聰明的選擇！即期換匯享有牌價優惠，換大額省下更多價差！', 'cheer');
          } else {
            ctx.say('現鈔拿在手上安心，但要負擔稍微高一點點的現鈔處理成本喔！', 'think');
          }
        }

        const startMarketBtn = SB.h('button', {
          class: 'sb-btn block',
          onclick: () => {
            if (selectedQ1 == null) {
              selectQ1('sell'); // default to sell if not clicked
            }
            state.stage = 'daily';
            renderDailyGame();
          },
        }, '進入外幣市場開始換匯 🚀');

        root.append(headerCard, q1Wrap, q2Wrap, startMarketBtn);
      }

      // ----------------- Screen 3: Daily Game & Line Chart -----------------
      function renderDailyGame() {
        root.innerHTML = '';

        const currentDay = state.currentDay;
        const remaining = Math.max(0, scen.target - state.totalExchanged);
        const progressPct = Math.min(100, Math.round((state.totalExchanged / scen.target) * 100));
        const todayData = dailyRates[currentDay] || dailyRates[dailyRates.length - 1];

        // Rates
        const applicableSell = state.channel === 'spot' ? todayData.spotSell : todayData.cashSell;
        const applicableBuy = state.channel === 'spot' ? todayData.spotBuy : todayData.cashBuy;
        const spread = applicableSell - applicableBuy;

        const sellFmt = isJPY ? applicableSell.toFixed(4) : applicableSell.toFixed(2);
        const buyFmt = isJPY ? applicableBuy.toFixed(4) : applicableBuy.toFixed(2);
        const spreadFmt = isJPY ? spread.toFixed(4) : spread.toFixed(2);
        const avgCostFmt = state.totalExchanged > 0
          ? (state.totalTwdSpent / state.totalExchanged).toFixed(isJPY ? 4 : 2)
          : '--';

        // 1. Top HUD Card
        const hudCard = SB.h('div', { class: 'g-fx-card', style: 'padding:12px 14px;gap:8px;' },
          SB.h('div', { class: 'g-fx-hud' },
            SB.h('span', null, `📅 第 ${currentDay + 1} / ${totalDays} 天`),
            SB.h('span', { style: 'color:var(--chb-red, #D9322B);' },
              currentDay >= totalDays - 1 ? '🚨 出國前最後 1 天！' : `出國倒數 ${totalDays - currentDay - 1} 天`
            )
          ),
          SB.h('div', { class: 'g-fx-progress-wrap' },
            SB.h('div', { class: 'g-fx-progress-bar', style: { width: `${progressPct}%` } })
          ),
          SB.h('div', { class: 'g-fx-stats-grid' },
            SB.h('div', { class: 'g-fx-stat-box' },
              SB.h('div', { class: 'g-fx-stat-label' }, `已換 (${progressPct}%)`),
              SB.h('div', { class: 'g-fx-stat-value' }, `${state.totalExchanged.toLocaleString()} ${scen.unit}`)
            ),
            SB.h('div', { class: 'g-fx-stat-box' },
              SB.h('div', { class: 'g-fx-stat-label' }, '剩餘需求'),
              SB.h('div', { class: 'g-fx-stat-value', style: 'color:var(--chb-red, #D9322B);' },
                `${remaining.toLocaleString()} ${scen.unit}`
              )
            ),
            SB.h('div', { class: 'g-fx-stat-box' },
              SB.h('div', { class: 'g-fx-stat-label' }, '目前平均成本'),
              SB.h('div', { class: 'g-fx-stat-value' }, avgCostFmt)
            )
          )
        );

        // 2. Chart Card
        const chartCard = SB.h('div', { class: 'g-fx-card', style: 'gap:10px;' },
          SB.h('div', { style: 'display:flex;justify-content:space-between;align-items:center;' },
            SB.h('div', { style: 'font-weight:700;font-size:14.5px;' }, `📈 模擬匯率走勢（${scen.currency}/TWD）`),
            SB.h('div', { style: 'font-size:11px;color:var(--ink-3, #9A9A9A);' }, '※ 模擬數值供教學參考')
          ),
          SB.h('div', { class: 'g-fx-quote-box' },
            SB.h('div', { class: 'g-fx-quote-main' },
              SB.h('div', null,
                SB.h('div', { class: 'g-fx-quote-label' }, '本日銀行賣出價（您換匯的價格）'),
                SB.h('div', { style: 'font-size:11px;margin-top:2px;' },
                  state.channel === 'spot'
                    ? `⚡ 已享即期優惠（比現鈔省 NT$ ${scen.cashDiff} / ${scen.unit}）`
                    : '💵 適用現鈔牌價（含紙鈔運儲成本）'
                )
              ),
              SB.h('div', { class: 'g-fx-quote-rate' }, `NT$ ${sellFmt}`)
            ),
            SB.h('div', { class: 'g-fx-quote-sub' },
              SB.h('span', null, `銀行買入價：NT$ ${buyFmt}`),
              SB.h('span', null, `買賣價差：NT$ ${spreadFmt}`)
            )
          ),
          SB.h('div', { class: 'g-fx-chart-box', html: buildChartSVG(dailyRates, currentDay, isJPY, state.channel) })
        );

        // 3. News Card (if any today)
        let newsCard = null;
        const todayNews = NEWS_EVENTS[currentDay];
        if (todayNews) {
          newsCard = SB.h('div', { class: 'g-fx-news' },
            SB.h('div', { class: 'g-fx-news-title' }, todayNews.title),
            SB.h('p', { class: 'g-fx-news-text' }, todayNews.content),
            SB.h('div', { class: 'g-fx-news-tip' }, `🐾 柴寶叮嚀：${todayNews.tip}`)
          );
        }

        // 4. Decision Actions
        const actionCard = SB.h('div', { class: 'g-fx-card', style: 'gap:10px;' });

        if (remaining <= 0) {
          // Completed early
          actionCard.append(
            SB.h('div', { style: 'text-align:center;padding:8px 4px;' },
              SB.h('div', { style: 'font-size:17px;font-weight:700;color:#1F7A6F;margin-bottom:4px;' }, '🎉 目標外幣已全數換齊！'),
              SB.h('div', { style: 'font-size:13px;color:var(--ink-2, #666);margin-bottom:12px;' },
                `您已成功備齊 ${scen.target.toLocaleString()} ${scen.currency}，平均成本為 NT$ ${avgCostFmt}！`
              ),
              SB.h('button', {
                class: 'sb-btn block',
                onclick: finishGame,
              }, '查看換匯挑戰成果 🏁')
            )
          );
        } else if (currentDay >= totalDays - 1) {
          // Last day forced exchange
          const costRemaining = Math.round(remaining * applicableSell);
          actionCard.append(
            SB.h('div', { class: 'g-fx-card-peach', style: 'padding:12px;' },
              SB.h('div', { style: 'font-weight:700;color:var(--chb-red, #D9322B);margin-bottom:4px;' },
                '🚨 出國在即！今天是出國前最後一天！'
              ),
              SB.h('div', { style: 'font-size:12.5px;color:var(--ink, #333);line-height:1.45;', html:
                `出發前必須換清所有外幣，剩餘 <b>${remaining.toLocaleString()} ${scen.unit}</b> 將自動以今日賣出價（NT$ ${sellFmt}）換清，約需 NT$ ${SB.fmt(costRemaining)} 元。` }
              )
            ),
            SB.h('button', {
              class: 'sb-btn block',
              onclick: () => {
                handleExchange(remaining, applicableSell, 'all');
                finishGame();
              },
            }, `以今日牌價換清剩餘外幣（NT$ ${SB.fmt(costRemaining)}）✈️`)
          );
        } else {
          // Normal daily decision
          const amt25 = Math.round(remaining * 0.25);
          const amt50 = Math.round(remaining * 0.50);
          const cost25 = Math.round(amt25 * applicableSell);
          const cost50 = Math.round(amt50 * applicableSell);
          const costAll = Math.round(remaining * applicableSell);

          actionCard.append(
            SB.h('div', { style: 'font-weight:700;font-size:14px;' },
              `今日換匯決策（剩餘需求：${remaining.toLocaleString()} ${scen.unit}）：`
            ),
            SB.h('div', { class: 'g-fx-decide-grid' },
              SB.h('button', {
                class: 'g-fx-decide-btn',
                onclick: () => onDecision(0, applicableSell, 'none'),
              },
                SB.h('span', { class: 'g-fx-btn-main' }, '今天不換 (0%)'),
                SB.h('span', { class: 'g-fx-btn-sub' }, '觀望後續走勢')
              ),
              SB.h('button', {
                class: 'g-fx-decide-btn',
                onclick: () => onDecision(amt25, applicableSell, 'quarter'),
              },
                SB.h('span', { class: 'g-fx-btn-main' }, '換 25%'),
                SB.h('span', { class: 'g-fx-btn-sub' }, `${amt25.toLocaleString()} ${scen.unit} ≈ NT$ ${SB.fmt(cost25)}`)
              ),
              SB.h('button', {
                class: 'g-fx-decide-btn',
                onclick: () => onDecision(amt50, applicableSell, 'half'),
              },
                SB.h('span', { class: 'g-fx-btn-main' }, '換 50%'),
                SB.h('span', { class: 'g-fx-btn-sub' }, `${amt50.toLocaleString()} ${scen.unit} ≈ NT$ ${SB.fmt(cost50)}`)
              ),
              SB.h('button', {
                class: 'g-fx-decide-btn primary',
                onclick: () => onDecision(remaining, applicableSell, 'all'),
              },
                SB.h('span', { class: 'g-fx-btn-main' }, '剩餘全部換完'),
                SB.h('span', { class: 'g-fx-btn-sub' }, `${remaining.toLocaleString()} ${scen.unit} ≈ NT$ ${SB.fmt(costAll)}`)
              )
            )
          );
        }

        root.append(hudCard, chartCard);
        if (newsCard) root.append(newsCard);
        root.append(actionCard);
      }

      // Handle exchange decision
      function onDecision(amt, rate, type) {
        const todayNews = NEWS_EVENTS[state.currentDay];
        if (todayNews && todayNews.isTrap && type === 'all') {
          state.hitRiskTrap = true;
        }

        const cost = Math.round(amt * rate);
        if (amt > 0) {
          state.totalExchanged += amt;
          state.totalTwdSpent += cost;
          state.exchangeCount++;
        }

        // Shibao turn feedback
        const periodAvg = dailyRates.reduce((a, b) => a + (state.channel === 'spot' ? b.spotSell : b.cashSell), 0) / totalDays;
        let fbText = '';
        let mood = 'think';

        if (type === 'none') {
          if (rate >= periodAvg) {
            fbText = '今天匯率偏高，保持耐心觀望不急著出手，非常明智！';
            mood = 'cheer';
          } else {
            fbText = '今天匯率其實相對划算呢～沒關係，繼續維持節奏觀察！';
            mood = 'think';
          }
        } else if (type === 'all') {
          if (todayNews && todayNews.isTrap) {
            fbText = '哎呀！受到網路恐慌謠言影響一次全押了，小心買在波段最高點！分批換匯才能抗風險。';
            mood = 'oops';
          } else if (rate <= periodAvg) {
            fbText = '一次把剩餘外幣全數換完！剛好掌握了相對划算的賣出價，運氣真不錯！';
            mood = 'cheer';
          } else {
            fbText = '今天匯率偏高卻一次全換了，若明天大跌就可惜了，分批換匯會更安全喔！';
            mood = 'oops';
          }
        } else {
          // 25% or 50%
          if (rate <= periodAvg) {
            fbText = '漂亮！抓到相對划算的賣出價分批買進，把平均成本拉低了！';
            mood = 'cheer';
          } else {
            fbText = '今天匯率稍微偏貴，幸好只換了一小部分，分批換匯有效分散了成本！';
            mood = 'think';
          }
        }

        ctx.say(fbText, mood);

        // Advance to next day or finish if done
        if (state.totalExchanged >= scen.target || state.currentDay >= totalDays - 1) {
          if (state.totalExchanged < scen.target) {
            // Force exchange remaining on final day
            const remain = scen.target - state.totalExchanged;
            const lastRate = state.channel === 'spot'
              ? dailyRates[totalDays - 1].spotSell
              : dailyRates[totalDays - 1].cashSell;
            state.totalExchanged += remain;
            state.totalTwdSpent += Math.round(remain * lastRate);
            state.exchangeCount++;
          }
          addTimer(() => finishGame(), 500);
        } else {
          state.currentDay++;
          renderDailyGame();
        }
      }

      function handleExchange(amt, rate, type) {
        const todayNews = NEWS_EVENTS[state.currentDay];
        if (todayNews && todayNews.isTrap && type === 'all') {
          state.hitRiskTrap = true;
        }
        const cost = Math.round(amt * rate);
        state.totalExchanged += amt;
        state.totalTwdSpent += cost;
        state.exchangeCount++;
      }

      // ----------------- SVG Line Chart Generator -----------------
      function buildChartSVG(rates, currentDay, isJPY, channel) {
        const total = rates.length;
        const W = 340, H = 135;
        const padL = 46, padR = 18, padT = 20, padB = 24;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;

        const allRates = rates.map((r) => (channel === 'spot' ? r.spotSell : r.cashSell));
        let minR = Math.min(...allRates);
        let maxR = Math.max(...allRates);
        const span = (maxR - minR) || (isJPY ? 0.0020 : 0.4);
        minR = minR - span * 0.15;
        maxR = maxR + span * 0.15;
        const range = maxR - minR;

        const getX = (d) => padL + (d / (total - 1)) * plotW;
        const getY = (val) => padT + (1 - (val - minR) / range) * plotH;
        const fmtRate = (v) => (isJPY ? v.toFixed(4) : v.toFixed(2));

        // Horizontal Grid lines
        const gridVals = [maxR - span * 0.15, (maxR + minR) / 2, minR + span * 0.15];
        let gridSvg = '';
        gridVals.forEach((v) => {
          const y = getY(v).toFixed(1);
          gridSvg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--line, #EBEBEB)" stroke-dasharray="3,3" stroke-width="1"/>
          <text x="${padL - 6}" y="${(parseFloat(y) + 3.5).toFixed(1)}" font-size="9" fill="var(--ink-3, #9A9A9A)" text-anchor="end" font-family="var(--num)">${fmtRate(v)}</text>`;
        });

        // X Axis labels
        let xLabelsSvg = '';
        for (let d = 0; d < total; d++) {
          const x = getX(d).toFixed(1);
          const showLabel = total <= 10 || (d === 0 || d === total - 1 || d % 2 === 0);
          if (showLabel) {
            const isCur = d === currentDay;
            xLabelsSvg += `<text x="${x}" y="${H - 6}" font-size="9" fill="${isCur ? 'var(--chb-red, #D9322B)' : 'var(--ink-3, #9A9A9A)'}" font-weight="${isCur ? '700' : '400'}" text-anchor="middle" font-family="var(--num)">D${d + 1}</text>`;
          }
        }

        // Visible points up to currentDay
        const pts = [];
        for (let d = 0; d <= currentDay; d++) {
          pts.push({ x: getX(d), y: getY(allRates[d]), rate: allRates[d], day: d });
        }

        const polyPoints = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        const firstX = pts[0].x.toFixed(1);
        const lastX = pts[pts.length - 1].x.toFixed(1);
        const bottomY = (padT + plotH).toFixed(1);
        const areaPoints = `${firstX},${bottomY} ${polyPoints} ${lastX},${bottomY}`;

        // Dots
        let dotsSvg = '';
        pts.forEach((p, idx) => {
          const px = p.x.toFixed(1);
          const py = p.y.toFixed(1);
          if (idx === currentDay) {
            dotsSvg += `<circle cx="${px}" cy="${py}" r="5.5" fill="var(--chb-red, #D9322B)" stroke="#fff" stroke-width="2"/>
            <circle cx="${px}" cy="${py}" r="9" fill="none" stroke="var(--chb-red, #D9322B)" stroke-width="1.2" opacity="0.4">
              <animate attributeName="r" values="7;11;7" dur="2s" repeatCount="indefinite"/>
              <animate attributeName="opacity" values="0.6;0.1;0.6" dur="2s" repeatCount="indefinite"/>
            </circle>`;
          } else {
            dotsSvg += `<circle cx="${px}" cy="${py}" r="3" fill="var(--chb-red, #D9322B)" opacity="0.8"/>`;
          }
        });

        // Future day gray placeholders
        let futureSvg = '';
        const midY = getY(gridVals[1]).toFixed(1);
        for (let d = currentDay + 1; d < total; d++) {
          const fx = getX(d).toFixed(1);
          futureSvg += `<circle cx="${fx}" cy="${midY}" r="2" fill="var(--line, #EBEBEB)"/>`;
        }

        return `
        <svg class="g-fx-chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="g-fx-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#D9322B" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#D9322B" stop-opacity="0.0"/>
            </linearGradient>
          </defs>
          ${gridSvg}
          ${futureSvg}
          <polygon points="${areaPoints}" fill="url(#g-fx-grad)" />
          <polyline points="${polyPoints}" fill="none" stroke="var(--chb-red, #D9322B)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          ${dotsSvg}
          ${xLabelsSvg}
        </svg>`;
      }

      // ----------------- Finish Game & Settlement -----------------
      function finishGame() {
        if (state.finished) return;
        state.finished = true;

        const playerAvgCost = state.totalTwdSpent / scen.target;
        const applicableRates = dailyRates.map((r) => (state.channel === 'spot' ? r.spotSell : r.cashSell));
        const periodAvgCost = applicableRates.reduce((a, b) => a + b, 0) / totalDays;
        const worstRate = Math.max(...applicableRates);
        const worstCostTwd = worstRate * scen.target;
        const savedVsWorst = Math.max(0, worstCostTwd - state.totalTwdSpent);

        // Star rating calculation:
        // 3 Stars:
        // - Selected spot (channel === 'spot')
        // - Split batches >= 3 (exchangeCount >= 3)
        // - Did not fall for risk trap (!hitRiskTrap)
        // - Average cost <= periodAvgCost * 1.008
        let stars = 1;
        if (state.channel === 'spot' && state.exchangeCount >= 3 && !state.hitRiskTrap && playerAvgCost <= periodAvgCost * 1.008) {
          stars = 3;
        } else if (state.exchangeCount >= 2 && savedVsWorst > 0 && playerAvgCost <= worstRate * 0.985) {
          stars = 2;
        } else if (state.exchangeCount === 1 && playerAvgCost >= worstRate * 0.995) {
          stars = 0;
        } else {
          stars = 1;
        }

        // Score
        let score = 100;
        if (stars === 3) score += 140;
        else if (stars === 2) score += 90;
        else if (stars === 1) score += 40;

        if (state.understoodSpread) score += 20;
        if (state.channel === 'spot') score += 20;
        if (!state.hitRiskTrap) score += 20;

        // Concepts mapping
        const concepts = {
          'fx-spread': !!state.understoodSpread,
          'fx-cash-spot': state.channel === 'spot',
          'fx-timing': state.exchangeCount >= 3,
          'fx-risk': !state.hitRiskTrap,
        };

        // Summary note
        let summary = '';
        if (stars === 3) {
          summary = `太厲害了！你善用「即期牌價」省下價差，並落實「分批換匯」化解高點風險，平均成本比最差那天省下 NT$ ${SB.fmt(savedVsWorst)} 元！`;
        } else if (stars === 2) {
          summary = `表現出色！透過分批換匯有效避免了單次全押的匯率風險，比最差那天省下 NT$ ${SB.fmt(savedVsWorst)} 元。出國善用外幣數位帳戶即期牌價，還能省更多！`;
        } else if (stars === 1) {
          summary = `成功備妥出國外幣！匯率天天在變動，記住看準「銀行賣出價」，提早規劃並落實「分批換匯」與「即期牌價」，才不會在出國前被迫買在最貴高點喔！`;
        } else {
          summary = `出國換匯初體驗！切記不要等到最後一天才一次全換，善用「分批換匯」與「即期牌價」，才能穩健控制出國預算喔！`;
        }

        ctx.finish({
          stars,
          score,
          summary,
          concepts,
        });
      }

      // Initial view
      renderIntro();

      return {
        destroy() {
          activeTimers.forEach((t) => clearTimeout(t));
          activeTimers = [];
        },
      };
    },
  });
})();
