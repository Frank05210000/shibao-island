/* 柴寶島 — 信用卡山：月底帳單大作戰 (credit.js)
 * 概念：revolving-interest, minimum-payment, credit-score, installment
 * 規則與台灣金融法規：循環信用利率上限 15%、違約金、聯徵中心信用評分 (200-800分)
 */
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.g-credit {
  max-width: 430px;
  margin: 0 auto;
  padding: 12px 14px 28px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: var(--ink, #333);
  font-family: var(--round);
}
.g-credit * { box-sizing: border-box; }

/* HUD Dashboard */
.g-credit-hud {
  background: var(--card, #fff);
  border: none;
  border-radius: var(--r-card, 24px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.g-credit-hud-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.g-credit-month-badge {
  font-weight: 600;
  font-size: 13px;
  background: var(--p-yellow, #FFF6DA);
  color: #8a5b00;
  padding: 4px 12px;
  border-radius: var(--r-pill, 999px);
  border: none;
}
.g-credit-diff-badge {
  font-size: 12px;
  font-weight: 500;
  color: var(--ink-2, #666);
}

/* Stat Grid */
.g-credit-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.g-credit-stat {
  background: var(--pill, #ECECEC);
  border: none;
  border-radius: 14px;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
}
.g-credit-stat .lbl {
  font-size: 11px;
  font-weight: 500;
  color: var(--ink-2, #666);
}
.g-credit-stat .val {
  font-family: var(--num);
  font-size: 16px;
  font-weight: 700;
  color: var(--ink, #333);
}
.g-credit-stat.danger .val { color: var(--chb-red, #D9322B); }
.g-credit-stat.warn .val { color: #d97706; }
.g-credit-stat.good .val { color: #1F7A6F; }

/* Credit Score Gauge */
.g-credit-gauge-box {
  background: var(--pill, #ECECEC);
  border: none;
  border-radius: 18px;
  padding: 10px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.g-credit-gauge-svg {
  width: 90px;
  height: 52px;
  flex-shrink: 0;
}
.g-credit-gauge-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.g-credit-gauge-title {
  font-size: 11px;
  font-weight: 500;
  color: var(--ink-2, #666);
  display: flex;
  justify-content: space-between;
}
.g-credit-gauge-val {
  font-family: var(--num);
  font-size: 20px;
  font-weight: 700;
  color: var(--ink, #333);
  line-height: 1.2;
}
.g-credit-gauge-desc {
  font-size: 11px;
  font-weight: 600;
}

/* Card sections */
.g-credit-panel {
  background: var(--card, #fff);
  border: none;
  border-radius: var(--r-card, 24px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  animation: gCreditSlideIn .25s ease-out;
}
@keyframes gCreditSlideIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.g-credit-title {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--ink, #333);
}
.g-credit-desc {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--ink-2, #666);
  font-weight: 400;
}

/* Temptation & Event item */
.g-credit-item-card {
  background: var(--pill, #ECECEC);
  border: none;
  border-radius: 16px;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.g-credit-item-icon {
  font-size: 32px;
  line-height: 1;
}
img.g-credit-item-icon {
  width: 52px;
  height: 52px;
  object-fit: contain;
  flex: none;
}
.g-credit-item-body {
  flex: 1;
}
.g-credit-item-name {
  font-weight: 600;
  font-size: 15px;
  color: var(--ink, #333);
}
.g-credit-item-sub {
  font-size: 12px;
  color: var(--ink-2, #666);
  margin-top: 2px;
  font-weight: 400;
}
.g-credit-item-price {
  font-family: var(--num);
  font-weight: 700;
  font-size: 16px;
  color: var(--chb-red, #D9322B);
  text-align: right;
  flex-shrink: 0;
}

/* Action choices */
.g-credit-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.g-credit-opt-btn {
  width: 100%;
  padding: 12px 14px;
  border-radius: 16px;
  border: 1.5px solid var(--line, #EBEBEB);
  box-shadow: none;
  background: var(--card, #fff);
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 3px;
  cursor: pointer;
  transition: opacity .15s;
}
.g-credit-opt-btn:active {
  opacity: .8;
}
.g-credit-opt-btn .opt-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink, #333);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.g-credit-opt-btn .opt-desc {
  font-size: 12px;
  color: var(--ink-2, #666);
  line-height: 1.4;
  font-weight: 400;
}
.g-credit-opt-btn.rec {
  border-color: #1F7A6F;
  background: var(--p-mint, #DCF1F0);
}
.g-credit-opt-btn.warn {
  border-color: var(--chb-yellow, #FFC72C);
  background: var(--p-yellow, #FFF6DA);
}
.g-credit-opt-btn.danger {
  border-color: var(--chb-red, #D9322B);
  background: var(--p-peach, #FDECE5);
}

/* Bill card style */
.g-credit-bill-box {
  background: var(--card, #fff);
  border: 1.5px dashed var(--line, #EBEBEB);
  border-radius: 18px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.g-credit-bill-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}
.g-credit-bill-row.total {
  border-top: 1px solid var(--line, #EBEBEB);
  padding-top: 8px;
  font-size: 15px;
  font-weight: 600;
}
.g-credit-bill-row.total .val {
  font-family: var(--num);
  color: var(--chb-red, #D9322B);
  font-size: 18px;
  font-weight: 700;
}

/* Month Summary Breakdown */
.g-credit-summary-list {
  background: var(--pill, #ECECEC);
  border: none;
  border-radius: 16px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
}
.g-credit-summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.g-credit-summary-row.plus { color: #1F7A6F; font-weight: 600; }
.g-credit-summary-row.minus { color: var(--chb-red, #D9322B); font-weight: 600; }

/* Intro screen */
.g-credit-intro {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 16px 8px;
}
.g-credit-intro-pup {
  width: 110px;
  height: 110px;
  object-fit: contain;
}
.g-credit-rules-card {
  text-align: left;
  background: var(--pill, #ECECEC);
  border: none;
  border-radius: 18px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  line-height: 1.55;
  color: var(--ink, #333);
}
.g-credit-rules-card b {
  color: var(--chb-red, #D9322B);
  font-weight: 600;
}
`;

  SB.registerGame({
    id: 'credit',
    island: 'credit',
    title: '月底帳單大作戰',
    subtitle: '模擬信用卡生活：掌控循環利息與信用分數！',
    minutes: 2.5,
    mount(root, ctx) {
      SB.css('g-credit', CSS);
      root.classList.add('g-credit');

      const difficulty = Math.max(1, Math.min(3, ctx.difficulty || 1));
      const totalMonths = difficulty === 1 ? 4 : 6;
      let activeTimers = [];
      const addTimer = (fn, ms) => {
        const id = setTimeout(fn, ms);
        activeTimers.push(id);
        return id;
      };

      // Game state
      const state = {
        month: 1,
        totalMonths,
        difficulty,
        bankBalance: difficulty === 1 ? 32000 : difficulty === 2 ? 28000 : 25000,
        monthlySalary: difficulty === 1 ? 36000 : difficulty === 2 ? 32000 : 30000,
        monthlyLivingCost: 16000,
        cardDebt: 0,           // unpaid rolled-over debt
        monthPurchases: 0,     // new purchases this month
        accruedInterest: 0,    // total interest paid
        accruedLateFees: 0,    // total late fees paid
        creditScore: 660,      // JCIC 200-800 scale
        installmentFee: 0,     // active installment fees
        delinquentMonths: 0,   // consecutive missed payments
        // Evaluation metrics
        understoodMinPay: true,
        avoidedRevolving: true,
        maintainedCredit: true,
        handledInstallment: true,
        goodDecisionsCount: 0,
      };

      // Scenarios per month
      const scenarios = [
        {
          month: 1,
          item: '聚餐慶生・頂級和牛火鍋',
          desc: '朋友升遷邀請慶祝，大家提議吃豪華和牛套餐。',
          cost: 2400,
          icon: '🍲',
          allowSkip: true,
          skipLabel: '理性婉拒，改吃平價簡餐（花費 $300）',
          skipCost: 300,
          explanation: '適度享受社交之餘，評估預算才是成熟理財的第一步！',
        },
        {
          month: 2,
          item: '限時特賣・潮牌運動鞋',
          desc: '百貨週年慶廣告狂炸，這雙鞋是今年限量款！',
          cost: 4500,
          icon: '👟',
          allowSkip: true,
          skipLabel: '鞋櫃還有好多雙，這次先忍耐跳過！',
          skipCost: 0,
          explanation: '分清「需要」還是「想要」，避免非必要刷卡消費！',
        },
        {
          month: 3,
          isSpecial: true,
          type: difficulty === 1 ? 'easy' : difficulty === 2 ? 'installment' : 'shock',
          icon: difficulty === 2 ? '💻' : difficulty === 3 ? '🛵' : '📚',
        },
        {
          month: 4,
          item: '降噪藍牙耳機',
          desc: '上班通勤搭捷運時想專心聽音樂與Podcast。',
          cost: 5200,
          icon: '🎧',
          allowSkip: true,
          skipLabel: '現有有線耳機還好好的，暫時不買',
          skipCost: 0,
          explanation: '延遲享樂能幫你守住更多緊急預備金。',
        },
        {
          month: 5,
          item: '週末快閃國內小旅行',
          desc: '難得連續假期，朋友約去花蓮兩天一夜放鬆充電。',
          cost: 6500,
          icon: '🏖️',
          allowSkip: true,
          skipLabel: '改安排台北近郊一日健行（花費 $600）',
          skipCost: 600,
          explanation: '休閒生活不需要花大錢，聰明規劃也能很精彩！',
        },
        {
          month: 6,
          item: '年底大掃除・智慧掃地機器人',
          desc: '年底電商大促銷，號稱解放雙手的必備家電！',
          cost: 7800,
          icon: '🤖',
          allowSkip: true,
          skipLabel: '自己動手掃拖當作運動，省下大筆開銷！',
          skipCost: 0,
          explanation: '年終理財做好預算控管，迎接新年不留卡債！',
        },
      ];

      // Gauge SVG generator
      function renderGauge(score) {
        // Clamp 200..800
        const cl = Math.max(200, Math.min(800, score));
        const pct = (cl - 200) / 600; // 0..1
        const angle = -180 + pct * 180; // -180 to 0 deg
        const rad = (angle * Math.PI) / 180;
        const cx = 45, cy = 46, r = 36;
        const nx = cx + r * Math.cos(rad);
        const ny = cy + r * Math.sin(rad);

        let color = '#f05a3c'; // red
        let status = '偏低 (需警惕)';
        if (score >= 700) {
          color = '#3a9e68'; // green
          status = '優良 (信用極佳)';
        } else if (score >= 600) {
          color = '#e09a10'; // sun
          status = '尚可 (正常繳款)';
        }

        return `
          <svg class="g-credit-gauge-svg" viewBox="0 0 90 52">
            <path d="M 9 46 A 36 36 0 0 1 81 46" fill="none" stroke="var(--line,#EBEBEB)" stroke-width="8" stroke-linecap="round"/>
            <path d="M 9 46 A 36 36 0 0 1 ${nx.toFixed(1)} ${ny.toFixed(1)}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"/>
            <circle cx="45" cy="46" r="4" fill="var(--ink,#333)"/>
            <line x1="45" y1="46" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="var(--ink,#333)" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
          <div class="g-credit-gauge-info">
            <div class="g-credit-gauge-title">
              <span>聯徵信用評分</span>
              <span style="color:${color}">${status}</span>
            </div>
            <div class="g-credit-gauge-val" style="color:${color}">${Math.round(score)} <span style="font-size:12px;color:var(--ink-2,#666)">/ 800</span></div>
            <div class="g-credit-gauge-desc" style="color:var(--ink-2,#666)">
              ${score >= 650 ? '準時全額繳款是加分關鍵' : '遲繳或只繳最低將衝擊信用！'}
            </div>
          </div>
        `;
      }

      function updateHUD() {
        const hudEl = root.querySelector('.g-credit-hud');
        if (!hudEl) return;
        const diffText = difficulty === 1 ? 'Lv.1 體驗入門' : difficulty === 2 ? 'Lv.2 實戰進階' : 'Lv.3 嚴峻挑戰';
        hudEl.innerHTML = `
          <div class="g-credit-hud-head">
            <span class="g-credit-month-badge">📅 第 ${state.month} / ${state.totalMonths} 個月</span>
            <span class="g-credit-diff-badge">${diffText}</span>
          </div>
          <div class="g-credit-stats">
            <div class="g-credit-stat ${state.bankBalance < 5000 ? 'danger' : 'good'}">
              <span class="lbl">💰 活存帳戶餘額</span>
              <span class="val">NT$ ${SB.fmt(state.bankBalance)}</span>
            </div>
            <div class="g-credit-stat ${state.cardDebt + state.monthPurchases > 0 ? 'warn' : ''}">
              <span class="lbl">💳 當期卡債餘額</span>
              <span class="val">NT$ ${SB.fmt(state.cardDebt + state.monthPurchases)}</span>
            </div>
            <div class="g-credit-stat ${state.accruedInterest > 0 ? 'danger' : ''}">
              <span class="lbl">📈 累計循環利息 (年息15%)</span>
              <span class="val">NT$ ${SB.fmt(state.accruedInterest)}</span>
            </div>
            <div class="g-credit-stat ${state.accruedLateFees > 0 ? 'danger' : ''}">
              <span class="lbl">⚠️ 累計違約金</span>
              <span class="val">NT$ ${SB.fmt(state.accruedLateFees)}</span>
            </div>
          </div>
          <div class="g-credit-gauge-box">
            ${renderGauge(state.creditScore)}
          </div>
        `;
      }

      // --- SCREEN 1: INTRO ---
      function showIntro() {
        root.innerHTML = '';
        const intro = SB.h('div', { class: 'g-credit-panel g-credit-intro' },
          SB.img('shiba-wave', '柴寶', 'g-credit-intro-pup'),
          SB.h('h3', { class: 'sb-h', style: 'margin:0;font-size:20px;' }, '月底帳單大作戰 💳'),
          SB.h('p', { class: 'sb-muted', style: 'font-size:14px;margin:0;' }, '年輕人的信用卡生活挑戰！你能順利生存不留卡債嗎？'),
          SB.h('div', { class: 'g-credit-rules-card' },
            SB.h('div', { html: '💡 <b>核心生存法則：</b>' }),
            SB.h('div', null, '1. 每月有固定收入與生活基本開銷，並面臨各種消費誘惑。'),
            SB.h('div', { html: '2. 月底收到帳單，決定繳款策略：<b>繳清全額</b>、<b>最低應繳</b>、<b>繳部分</b>或<b>忘記繳</b>。' }),
            SB.h('div', { html: '3. 未繳清款項將計收<b>循環信用利息（法定上限 15% 年利率）</b>！' }),
            SB.h('div', { html: '4. 遲繳會產生<b>違約金</b>並在聯徵中心留下不良信用紀錄！' }),
            SB.h('div', { style: 'margin-top:4px;color:var(--ink, #333);font-weight:600;' },
              difficulty === 1 ? '🌱 入門模式：4 個月體驗，附帶清楚提示。' :
              difficulty === 2 ? '⚡ 進階模式：6 個月考驗，小心分期「0利率」的手續費陷阱！' :
              '🔥 挑戰模式：6 個月考驗，遭遇突發財務衝擊與預借現金誘惑！')
          ),
          SB.h('button', {
            class: 'sb-btn block',
            style: 'margin-top:6px;',
            onclick: () => startMonth()
          }, '開始挑戰 🚀')
        );
        root.append(intro);
      }

      // --- SCREEN 2: START OF MONTH (SALARY & TEMPTATION) ---
      function startMonth() {
        root.innerHTML = '';
        // Add HUD
        const hud = SB.h('div', { class: 'g-credit-hud' });
        root.append(hud);

        // Salary income step
        let netSalary = state.monthlySalary - state.monthlyLivingCost;
        if (state.month === 3 && difficulty === 3) {
          // Income shock in difficulty 3: bonuses cut
          netSalary -= 6000;
        }
        state.bankBalance += netSalary;
        updateHUD();

        const scenario = scenarios[state.month - 1];

        if (scenario.isSpecial) {
          renderSpecialScenario(scenario);
        } else {
          renderRegularTemptation(scenario, netSalary);
        }
      }

      function renderRegularTemptation(sc, netSalary) {
        const panel = SB.h('div', { class: 'g-credit-panel' },
          SB.h('div', { style: 'display:flex;justify-content:space-between;align-items:center;' },
            SB.h('h3', { class: 'g-credit-title' }, `月初第一站：消費誘惑 ✨`),
            SB.h('span', { class: 'sb-chip' }, `薪資淨入帳 +$${SB.fmt(netSalary)}`)
          ),
          SB.h('p', { class: 'g-credit-desc' },
            `領薪水扣除生活固定支出後，你迎來了本月的消費選擇：`
          ),
          SB.h('div', { class: 'g-credit-item-card' },
            SB.img('icons/item-' + ({ '🍲': 'hotpot', '👟': 'sneakers', '💻': 'laptop', '🛵': 'scooter', '📚': 'books', '🎧': 'headphones', '🏖️': 'trip', '🤖': 'robot-vacuum' }[sc.icon] || 'x'), '', 'g-credit-item-icon', sc.icon),
            SB.h('div', { class: 'g-credit-item-body' },
              SB.h('div', { class: 'g-credit-item-name' }, sc.item),
              SB.h('div', { class: 'g-credit-item-sub' }, sc.desc)
            ),
            SB.h('div', { class: 'g-credit-item-price' }, `NT$ ${SB.fmt(sc.cost)}`)
          ),
          SB.h('div', { class: 'g-credit-actions' },
            SB.h('button', {
              class: 'g-credit-opt-btn',
              onclick: () => {
                state.monthPurchases += sc.cost;
                ctx.say('💳 刷卡成功！享受當下很開心，但月底記得看帳單喔！', 'think');
                goToBilling();
              }
            },
              SB.h('span', { class: 'opt-title' }, `💳 豪氣刷卡！買下去 (${sc.item})`),
              SB.h('span', { class: 'opt-desc' }, `計入本期信用卡消費 NT$ ${SB.fmt(sc.cost)}`)
            ),
            SB.h('button', {
              class: 'g-credit-opt-btn rec',
              onclick: () => {
                state.goodDecisionsCount++;
                if (sc.skipCost > 0) {
                  state.bankBalance -= sc.skipCost;
                  ctx.say('💡 理性選擇平價替代方案，荷包踏實許多！', 'cheer');
                } else {
                  ctx.say('🐾 成功克制衝動消費！把錢留給更重要的目標！', 'cheer');
                }
                goToBilling();
              }
            },
              SB.h('span', { class: 'opt-title' }, `🌿 ${sc.skipLabel}`),
              SB.h('span', { class: 'opt-desc' }, sc.skipCost > 0 ? `現付 NT$ ${SB.fmt(sc.skipCost)}，不增加信用卡負擔` : '忍耐不刷卡，花費 NT$ 0')
            )
          )
        );
        root.append(panel);
      }

      function renderSpecialScenario(sc) {
        if (sc.type === 'installment') {
          // Difficulty 2 Month 3: Laptop 0-interest vs fee trap
          const laptopCost = 24000;
          const feePerMonth = 150;
          const panel = SB.h('div', { class: 'g-credit-panel' },
            SB.h('h3', { class: 'g-credit-title' }, `💻 筆電故障！分期付款考驗`),
            SB.h('p', { class: 'g-credit-desc' },
              `工作兼修課用的筆記型電腦突然黑屏壞掉，必須立刻購置新電腦（原價 NT$ 24,000）：`
            ),
            SB.h('div', { class: 'g-credit-actions' },
              SB.h('button', {
                class: 'g-credit-opt-btn warn',
                onclick: () => {
                  state.handledInstallment = false;
                  // Trap chosen: 12 months fee 150 each
                  state.installmentFee = feePerMonth;
                  state.monthPurchases += 2000 + feePerMonth; // 1st month principal + fee
                  ctx.say('⚠️ 注意！商家號稱「0利率」，但每月收150元手續費，12期多付1800元，年化利率高達13.8%！', 'oops');
                  goToBilling();
                }
              },
                SB.h('span', { class: 'opt-title' }, `⚡ 選擇「12期 0 利率分期」`),
                SB.h('span', { class: 'opt-desc' }, `每期本金 $2,000 + 每期帳管手續費 $150（總手續費達 $1,800！）`)
              ),
              SB.h('button', {
                class: 'g-credit-opt-btn rec',
                onclick: () => {
                  state.handledInstallment = true;
                  state.goodDecisionsCount++;
                  if (state.bankBalance >= laptopCost) {
                    state.monthPurchases += laptopCost;
                    ctx.say('👏 帳戶有充足存款時一次刷卡付清，免除後續手續費與負擔！', 'cheer');
                  } else {
                    state.monthPurchases += 8000;
                    ctx.say('👍 懂得量入為出，選購性價比高的平價機種！', 'cheer');
                  }
                  goToBilling();
                }
              },
                SB.h('span', { class: 'opt-title' }, `🎯 理性權衡：評估一次付清或買平價二手`),
                SB.h('span', { class: 'opt-desc' }, `平價整備品只要 NT$ 8,000，一次付清不被收冤枉手續費`)
              )
            )
          );
          root.append(panel);
        } else if (sc.type === 'shock') {
          // Difficulty 3 Month 3: Emergency shock + Cash advance trap
          const repairCost = 12000;
          const panel = SB.h('div', { class: 'g-credit-panel' },
            SB.h('h3', { class: 'g-credit-title', style: 'color:var(--red);' }, `🚨 突發財務危機：機車縮缸大修！`),
            SB.h('p', { class: 'g-credit-desc' },
              `上班途中機車拋錨，引擎嚴重損壞需修繕費 NT$ 12,000！此時銀行發來簡訊：「急需資金？信用卡一鍵預借現金！」`
            ),
            SB.h('div', { class: 'g-credit-actions' },
              SB.h('button', {
                class: 'g-credit-opt-btn danger',
                onclick: () => {
                  state.avoidedRevolving = false;
                  state.bankBalance += 10000; // got cash
                  state.bankBalance -= repairCost;
                  // Cash advance fee: 3.5% + NT$100 = $450
                  state.cardDebt += 10450;
                  state.creditScore -= 50; // JCIC hits cash advance heavily!
                  ctx.say('💥 預借現金是大忌！不僅要收高額手續費與15%日息，聯徵中心還會立即大幅扣分！', 'oops');
                  goToBilling();
                }
              },
                SB.h('span', { class: 'opt-title', style: 'color:var(--red);' }, `💸 使用「信用卡預借現金」NT$ 10,000`),
                SB.h('span', { class: 'opt-desc' }, `手續費 3.5%+$100 ($450) + 當日起算 15% 循環利息 + 聯徵分數大扣！`)
              ),
              SB.h('button', {
                class: 'g-credit-opt-btn rec',
                onclick: () => {
                  state.goodDecisionsCount++;
                  state.bankBalance -= repairCost;
                  ctx.say('🛡️ 堅持不動用預借現金！動用備用金或平日累積存款化解危機！', 'cheer');
                  goToBilling();
                }
              },
                SB.h('span', { class: 'opt-title' }, `🛡️ 咬牙動用緊急預備金支出`),
                SB.h('span', { class: 'opt-desc' }, `直接由活存支付維修費 NT$ 12,000，絕不借高利卡債`)
              )
            )
          );
          root.append(panel);
        } else {
          // Easy mode fallback for month 3
          renderRegularTemptation({
            item: '專業證照進修課程',
            desc: '想提升職場競爭力，購買線上專業實戰班。',
            cost: 3200,
            icon: '📚',
            allowSkip: true,
            skipLabel: '先借閱圖書館專業書籍自修（花費 $0）',
            skipCost: 0,
          }, netSalary);
        }
      }

      // --- SCREEN 3: BILL ARRIVES & PAYMENT DECISION ---
      function goToBilling() {
        updateHUD();
        // Remove previous panel
        const prevPanel = root.querySelector('.g-credit-panel');
        if (prevPanel) prevPanel.remove();

        // Calculate bill amounts
        const totalDue = state.cardDebt + state.monthPurchases;
        // Taiwan minimum payment: 10% of new purchases + 100% of rolled over card debt / interest (or minimum NT$ 1,000)
        let minDue = 0;
        if (totalDue > 0) {
          minDue = Math.max(1000, Math.round(state.cardDebt + state.monthPurchases * 0.1));
          minDue = Math.min(totalDue, minDue);
        }

        const billPanel = SB.h('div', { class: 'g-credit-panel' },
          SB.h('h3', { class: 'g-credit-title' }, `📬 月底帳單送達！請選擇繳款方式`),
          SB.h('div', { class: 'g-credit-bill-box' },
            SB.h('div', { class: 'g-credit-bill-row' },
              SB.h('span', null, '📅 帳單週期'),
              SB.h('span', null, `第 ${state.month} 期信用卡帳單`)
            ),
            SB.h('div', { class: 'g-credit-bill-row' },
              SB.h('span', null, '🛍️ 本期新增消費'),
              SB.h('span', null, `NT$ ${SB.fmt(state.monthPurchases)}`)
            ),
            state.cardDebt > 0 ? SB.h('div', { class: 'g-credit-bill-row', style: 'color:var(--chb-red, #D9322B);' },
              SB.h('span', null, '⚠️ 上期未繳卡債滾入'),
              SB.h('span', null, `NT$ ${SB.fmt(state.cardDebt)}`)
            ) : null,
            SB.h('div', { class: 'g-credit-bill-row total' },
              SB.h('span', null, '本期應繳總金額'),
              SB.h('span', { class: 'val' }, `NT$ ${SB.fmt(totalDue)}`)
            ),
            totalDue > 0 ? SB.h('div', { class: 'g-credit-bill-row', style: 'color:var(--ink-2, #666);font-size:12px;' },
              SB.h('span', null, '📌 最低應繳金額'),
              SB.h('span', { style: 'font-weight:700;color:var(--ink, #333);' }, `NT$ ${SB.fmt(minDue)}`)
            ) : null
          ),
          totalDue === 0 ? SB.h('div', { style: 'text-align:center;padding:12px;' },
            SB.h('p', { style: 'font-weight:700;color:#1F7A6F;' }, '🎉 本期無須繳款（消費金額為 $0）！'),
            SB.h('button', {
              class: 'sb-btn block',
              onclick: () => settleMonth('zero', 0, 0, 0, 0)
            }, '進入月結明細 ➡️')
          ) : SB.h('div', { class: 'g-credit-actions' },
            // OPTION 1: PAY FULL
            SB.h('button', {
              class: 'g-credit-opt-btn rec',
              onclick: () => handlePayChoice('full', totalDue, minDue)
            },
              SB.h('span', { class: 'opt-title' }, `🟢 【繳清全額】NT$ ${SB.fmt(totalDue)}`),
              SB.h('span', { class: 'opt-desc' },
                difficulty === 1 ? '💡 柴寶推薦：完全免付循環利息，聯徵信用評分上升！' : '全額繳清享有免息期，不留任何卡債'
              )
            ),
            // OPTION 2: PAY MINIMUM
            SB.h('button', {
              class: 'g-credit-opt-btn warn',
              onclick: () => handlePayChoice('min', totalDue, minDue)
            },
              SB.h('span', { class: 'opt-title' }, `🟡 【繳最低應繳】NT$ ${SB.fmt(minDue)}`),
              SB.h('span', { class: 'opt-desc' },
                `只繳最低，剩餘款項計收 15% 循環信用年利率！`
              )
            ),
            // OPTION 3: PAY PARTIAL (50%)
            SB.h('button', {
              class: 'g-credit-opt-btn',
              onclick: () => handlePayChoice('partial', totalDue, minDue)
            },
              SB.h('span', { class: 'opt-title' }, `🟠 【繳部分金額】NT$ ${SB.fmt(Math.round(totalDue * 0.5))}`),
              SB.h('span', { class: 'opt-desc' },
                `繳納 50% 帳單，未清償部分下期仍依 15% 計算利息`
              )
            ),
            // OPTION 4: MISS PAYMENT / LATE
            SB.h('button', {
              class: 'g-credit-opt-btn danger',
              onclick: () => handlePayChoice('late', totalDue, minDue)
            },
              SB.h('span', { class: 'opt-title', style: 'color:var(--red);' }, `🔴 【忘記繳 / 遲繳】繳 NT$ 0`),
              SB.h('span', { class: 'opt-desc' },
                `違約金 + 15% 循環利息 + 聯徵中心留下信用污點！`
              )
            )
          )
        );
        root.append(billPanel);
      }

      function handlePayChoice(choice, totalDue, minDue) {
        let payment = 0;
        let interest = 0;
        let lateFee = 0;
        let scoreDelta = 0;

        if (choice === 'full') {
          if (state.bankBalance < totalDue) {
            SB.toast('活存帳戶餘額不足以全額繳清！請選擇其他繳款方式', '⚠️');
            return;
          }
          payment = totalDue;
          state.delinquentMonths = 0;
          scoreDelta = 18;
          ctx.say('🎉 全額繳清最聰明！享受免息期，聯徵信用分數穩健提升！', 'cheer');
        } else if (choice === 'min') {
          if (state.bankBalance < minDue) {
            SB.toast('活存帳戶餘額連最低應繳都付不出來！', '⚠️');
            return;
          }
          payment = minDue;
          state.understoodMinPay = false; // triggered the minimum trap
          state.avoidedRevolving = false;
          // In Taiwan, revolving interest cap is 15% annual (~1.25% monthly) on remaining debt
          const remainingDebt = totalDue - minDue;
          interest = Math.round(remainingDebt * (0.15 / 12));
          scoreDelta = -6;
          ctx.say('🐕 只繳最低，剩下的卡債會啟動年利率 15% 的循環利息，利滾利負擔沉重！', 'think');
        } else if (choice === 'partial') {
          const partAmt = Math.round(totalDue * 0.5);
          if (state.bankBalance < partAmt) {
            SB.toast('活存帳戶餘額不足以支付該部分金額！', '⚠️');
            return;
          }
          payment = partAmt;
          state.avoidedRevolving = false;
          const remainingDebt = totalDue - partAmt;
          interest = Math.round(remainingDebt * (0.15 / 12));
          scoreDelta = -2;
          ctx.say('💡 有比最低多繳一點，但未清償的部分下個月還是會被計收 15% 循環利息喔！', 'think');
        } else if (choice === 'late') {
          payment = 0;
          state.delinquentMonths++;
          state.maintainedCredit = false;
          // Late fee in Taiwan: 1st month 300, 2nd month 400, 3rd month 500
          lateFee = state.delinquentMonths === 1 ? 300 : state.delinquentMonths === 2 ? 400 : 500;
          // Full amount enters revolving interest
          interest = Math.round(totalDue * (0.15 / 12));
          scoreDelta = -65; // Severe penalty on JCIC score
          ctx.say('😱 糟了！信用卡遲繳除了被罰違約金與利息，更會在聯徵中心留下不良紀錄，嚴重影響未來買房房貸！', 'oops');
        }

        settleMonth(choice, payment, totalDue, interest, lateFee, scoreDelta);
      }

      function settleMonth(choice, payment, totalDue, interest, lateFee, scoreDelta = 0) {
        state.bankBalance -= payment;
        const newCardDebt = Math.max(0, totalDue - payment) + interest + lateFee;
        state.cardDebt = newCardDebt;
        state.accruedInterest += interest;
        state.accruedLateFees += lateFee;
        state.creditScore = Math.max(200, Math.min(800, state.creditScore + scoreDelta));
        state.monthPurchases = 0; // reset purchases for next month

        updateHUD();

        const prevPanel = root.querySelector('.g-credit-panel');
        if (prevPanel) prevPanel.remove();

        const summaryPanel = SB.h('div', { class: 'g-credit-panel' },
          SB.h('h3', { class: 'g-credit-title' }, `📊 第 ${state.month} 期帳單結算明細`),
          SB.h('div', { class: 'g-credit-summary-list' },
            SB.h('div', { class: 'g-credit-summary-row' },
              SB.h('span', null, '本期實際繳款'),
              SB.h('span', { class: 'minus' }, `- NT$ ${SB.fmt(payment)}`)
            ),
            interest > 0 ? SB.h('div', { class: 'g-credit-summary-row' },
              SB.h('span', null, '計收循環利息 (15% 年率)'),
              SB.h('span', { class: 'minus' }, `+ NT$ ${SB.fmt(interest)}`)
            ) : SB.h('div', { class: 'g-credit-summary-row' },
              SB.h('span', null, '循環利息'),
              SB.h('span', { class: 'plus' }, `NT$ 0 (免息)`)
            ),
            lateFee > 0 ? SB.h('div', { class: 'g-credit-summary-row' },
              SB.h('span', null, '遲繳違約金'),
              SB.h('span', { class: 'minus' }, `+ NT$ ${SB.fmt(lateFee)}`)
            ) : null,
            SB.h('div', { class: 'g-credit-summary-row' },
              SB.h('span', null, '未繳清卡債餘額'),
              SB.h('span', { style: `font-weight:700;color:${state.cardDebt > 0 ? 'var(--chb-red, #D9322B)' : '#1F7A6F'};` },
                `NT$ ${SB.fmt(state.cardDebt)}`
              )
            ),
            SB.h('div', { class: 'g-credit-summary-row' },
              SB.h('span', null, '聯徵信用分數變動'),
              SB.h('span', { class: scoreDelta >= 0 ? 'plus' : 'minus' },
                scoreDelta >= 0 ? `+${scoreDelta} 分` : `${scoreDelta} 分`
              )
            )
          ),
          SB.h('button', {
            class: 'sb-btn block',
            style: 'margin-top:6px;',
            onclick: () => {
              if (state.month >= state.totalMonths) {
                showFinalReport();
              } else {
                state.month++;
                startMonth();
              }
            }
          }, state.month >= state.totalMonths ? '查看最終理財成績單 🏆' : `進入第 ${state.month + 1} 個月 ➡️`)
        );
        root.append(summaryPanel);
      }

      // --- SCREEN 4: FINAL REPORT ---
      function showFinalReport() {
        root.innerHTML = '';
        const hud = SB.h('div', { class: 'g-credit-hud' });
        root.append(hud);
        updateHUD();

        let stars = 0;
        let score = 0;

        // Scoring evaluation
        if (state.creditScore >= 720 && state.accruedInterest === 0 && state.accruedLateFees === 0) {
          stars = 3;
          score = 98;
        } else if (state.creditScore >= 640 && state.accruedLateFees === 0) {
          stars = 2;
          score = 82;
        } else if (state.creditScore >= 520) {
          stars = 1;
          score = 65;
        } else {
          stars = 0;
          score = 40;
        }

        const concepts = {
          'revolving-interest': state.accruedInterest <= 50,
          'minimum-payment': state.understoodMinPay,
          'credit-score': state.creditScore >= 650,
          'installment': state.handledInstallment,
        };

        const summaryText = stars >= 2 ?
          '太棒了！你展現了優秀的信用管理能力：全額準時繳清、避免15%循環利息陷阱，累積了珍貴的聯徵優良紀錄！' :
          '要特別注意：信用卡最低應繳與遲繳會引發最高15%循環利息與聯徵信用污點，建立按時全額繳款習慣才能守護財務健康！';

        const reportPanel = SB.h('div', { class: 'g-credit-panel', style: 'text-align:center;' },
          SB.h('h3', { class: 'sb-h', style: 'margin:0;font-size:20px;' }, '🏆 6個月信用卡生存結算'),
          SB.h('p', { class: 'sb-muted', style: 'margin:0;font-size:13px;' },
            `最終活存 NT$ ${SB.fmt(state.bankBalance)} ｜ 聯徵評分 ${Math.round(state.creditScore)} 分`
          ),
          SB.h('div', { class: 'g-credit-summary-list', style: 'text-align:left;margin-top:6px;' },
            SB.h('div', { class: 'g-credit-summary-row' },
              SB.h('span', null, '💸 總共支付循環利息'),
              SB.h('span', { style: `font-weight:700;color:${state.accruedInterest > 0 ? 'var(--chb-red, #D9322B)' : '#1F7A6F'};` },
                `NT$ ${SB.fmt(state.accruedInterest)}`
              )
            ),
            SB.h('div', { class: 'g-credit-summary-row' },
              SB.h('span', null, '⚠️ 總共支付違約金'),
              SB.h('span', { style: `font-weight:700;color:${state.accruedLateFees > 0 ? 'var(--chb-red, #D9322B)' : '#1F7A6F'};` },
                `NT$ ${SB.fmt(state.accruedLateFees)}`
              )
            ),
            SB.h('div', { class: 'g-credit-summary-row' },
              SB.h('span', null, '🏛️ 最終聯徵信用評級'),
              SB.h('span', { style: 'font-weight:700;color:var(--ink, #333);' },
                state.creditScore >= 700 ? '優良等級 (房貸信貸綠燈)' : state.creditScore >= 600 ? '尚可普通' : '偏低警示 (可能遭銀行拒貸)'
              )
            )
          ),
          SB.h('button', {
            class: 'sb-btn block',
            style: 'margin-top:10px;',
            onclick: () => {
              ctx.finish({
                stars,
                score,
                summary: summaryText,
                concepts
              });
            }
          }, '完成挑戰並結算 🏁')
        );
        root.append(reportPanel);
      }

      // Initial kickoff
      showIntro();

      return {
        destroy() {
          activeTimers.forEach((t) => clearTimeout(t));
          activeTimers = [];
        }
      };
    }
  });
})();
