/* 柴寶島 — 遊戲：人生保障燈塔 (保險燈塔)
 * Concepts: 'insurance-match', 'protection-first', 'premium-budget'
 */
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.g-insure {
  padding: 12px 14px 28px;
  color: var(--ink, #333);
  font-family: inherit;
}
.gi-intro {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  padding: 16px 8px;
}
.gi-intro-pup {
  width: 120px;
  height: 120px;
  object-fit: contain;
}
.gi-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  color: var(--ink, #333);
}
.gi-desc {
  font-size: 14px;
  line-height: 1.6;
  color: var(--ink-2, #666);
  margin: 0;
  max-width: 330px;
}
.gi-rule-box {
  background: var(--p-peach, #FDECE5);
  border: none;
  border-radius: var(--r-card, 20px);
  padding: 14px 16px;
  text-align: left;
  font-size: 13px;
  line-height: 1.55;
  width: 100%;
  max-width: 340px;
  box-shadow: none;
  color: var(--ink, #333);
}
.gi-rule-box b {
  color: var(--chb-red, #D9322B);
}

/* Lighthouse & Sea Scene */
.gi-scene-card {
  position: relative;
  background: linear-gradient(180deg, #1b263b 0%, #2b3a4a 45%, #1d4350 80%, #15303a 100%);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: var(--r-card, 20px);
  height: 160px;
  overflow: hidden;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  margin-bottom: 12px;
  transition: background 0.8s;
}
.gi-scene-card.sunny {
  background: linear-gradient(180deg, #62c6dd 0%, #b8e6f5 55%, #f6deb3 85%, #2a7b88 100%);
}
.gi-stars {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle, #fff 1px, transparent 1px);
  background-size: 24px 24px;
  opacity: 0.6;
  pointer-events: none;
}
.gi-tower {
  position: absolute;
  left: 12px;
  bottom: 12px;
  width: 48px;
  height: 96px;
  z-index: 4;
}
.gi-tower-body {
  position: absolute;
  bottom: 0;
  left: 6px;
  width: 36px;
  height: 68px;
  background: repeating-linear-gradient(180deg, #ffffff, #ffffff 12px, #f05a3c 12px, #f05a3c 24px);
  border: 1.5px solid rgba(0,0,0,0.15);
  clip-path: polygon(15% 0%, 85% 0%, 100% 100%, 0% 100%);
}
.gi-tower-top {
  position: absolute;
  top: 10px;
  left: 8px;
  width: 32px;
  height: 20px;
  background: #ffc23d;
  border: 1.5px solid rgba(0,0,0,0.15);
  border-radius: 6px 6px 0 0;
  box-shadow: 0 0 16px #ffc23d;
}
.gi-beam {
  position: absolute;
  top: 12px;
  left: 36px;
  width: 320px;
  height: 140px;
  background: radial-gradient(ellipse at left top, rgba(255, 235, 120, 0.75) 0%, rgba(255, 215, 0, 0.4) 35%, transparent 75%);
  clip-path: polygon(0% 10%, 100% 0%, 100% 100%, 0% 40%);
  pointer-events: none;
  z-index: 3;
  opacity: 0.45;
  transition: opacity 0.5s, transform 0.5s;
  transform-origin: left top;
}
.gi-beam.active {
  opacity: 0.9;
  transform: rotate(3deg);
}
.gi-clouds {
  position: absolute;
  right: 12px;
  top: 14px;
  display: flex;
  gap: 8px;
  z-index: 2;
  transition: opacity 0.6s;
}
.gi-cloud-item {
  font-size: 26px;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));
  animation: giFloat 3s ease-in-out infinite alternate;
}
@keyframes giFloat {
  from { transform: translateY(0); }
  to { transform: translateY(-6px); }
}
.gi-pup-keeper {
  position: absolute;
  bottom: 8px;
  left: 56px;
  width: 44px;
  height: 44px;
  z-index: 5;
}
.gi-pup-keeper img, .gi-pup-keeper span {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.gi-shield-meter {
  position: absolute;
  top: 8px;
  left: 10px;
  background: rgba(255,255,255,0.95);
  border: 1px solid var(--line, #EBEBEB);
  border-radius: 99px;
  padding: 4px 12px;
  font-size: 11px;
  font-weight: 700;
  color: var(--ink, #333);
  display: flex;
  align-items: center;
  gap: 5px;
  z-index: 6;
}

/* HUD */
.gi-hud {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}
.gi-hud-card {
  background: var(--card, #fff);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: 14px;
  padding: 8px 12px;
  box-shadow: none;
}
.gi-hud-title {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-2, #666);
  margin-bottom: 2px;
}
.gi-hud-val {
  font-family: var(--num);
  font-size: 15px;
  font-weight: 700;
  color: var(--ink, #333);
}

/* Card */
.gi-card {
  background: var(--card, #fff);
  border: none;
  border-radius: var(--r-card, 24px);
  padding: 16px;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  margin-bottom: 12px;
}
.gi-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: var(--p-peach, #FDECE5);
  border: none;
  border-radius: 99px;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: 600;
  color: var(--chb-red, #D9322B);
  margin-bottom: 8px;
}
.gi-event-box {
  background: var(--p-peach, #FDECE5);
  border: 1.5px solid rgba(217, 50, 43, 0.2);
  border-radius: 16px;
  padding: 12px 14px;
  margin-bottom: 12px;
  position: relative;
}
.gi-event-tag {
  position: absolute;
  top: -9px;
  right: 12px;
  background: var(--chb-red, #D9322B);
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 99px;
  border: none;
}
.gi-event-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink, #333);
  line-height: 1.4;
  margin-bottom: 3px;
}
.gi-event-desc {
  font-size: 12px;
  color: var(--ink-2, #666);
  line-height: 1.45;
}

/* Shield Selection Grid */
.gi-grid-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-2, #666);
  margin-bottom: 8px;
}
.gi-shield-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}
.gi-shield-btn {
  background: var(--pill, #ECECEC);
  border: 1.5px solid transparent;
  border-radius: 14px;
  padding: 10px 12px;
  text-align: left;
  font-size: 12px;
  font-weight: 500;
  box-shadow: none;
  cursor: pointer;
  transition: opacity 0.15s, background 0.15s, border-color 0.15s;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.gi-shield-btn:active {
  opacity: .85;
}
.gi-shield-btn.selected {
  background: var(--p-mint, #DCF1F0);
  border-color: #1F7A6F;
  color: #1F7A6F;
  box-shadow: none;
}
.gi-shield-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink, #333);
}
.gi-shield-btn.selected .gi-shield-name {
  color: #1F7A6F;
}
.gi-shield-role {
  font-size: 11px;
  color: var(--ink-2, #666);
  line-height: 1.25;
}
.gi-shield-btn.selected .gi-shield-role {
  color: #1F7A6F;
}

/* Budget Sandbox Styles */
.gi-budget-bar-wrap {
  margin-bottom: 12px;
}
.gi-budget-bar-head {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 6px;
  color: var(--ink, #333);
}
.gi-budget-bar {
  position: relative;
  height: 8px;
  background: var(--pill, #ECECEC);
  border-radius: 99px;
  border: none;
  overflow: hidden;
}
.gi-budget-fill {
  height: 100%;
  width: 0%;
  background: #3DA89A;
  border-radius: 99px;
  transition: width 0.3s ease, background 0.3s ease;
}
.gi-budget-fill.over {
  background: var(--chb-red, #D9322B);
}
.gi-pack-list {
  display: grid;
  gap: 8px;
  margin-bottom: 12px;
}
.gi-pack-item {
  background: var(--card, #fff);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: 14px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  box-shadow: none;
  transition: background 0.15s, border-color 0.15s;
}
.gi-pack-item.checked {
  background: var(--p-mint, #DCF1F0);
  border-color: #1F7A6F;
}
.gi-pack-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
}
.gi-pack-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink, #333);
}
.gi-pack-item.checked .gi-pack-title {
  color: #1F7A6F;
}
.gi-pack-desc {
  font-size: 11px;
  color: var(--ink-2, #666);
}
.gi-pack-item.checked .gi-pack-desc {
  color: #1F7A6F;
}
.gi-pack-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}
.gi-pack-cost {
  font-family: var(--num);
  font-size: 13px;
  font-weight: 700;
  color: var(--chb-red, #D9322B);
}
.gi-checkbox {
  width: 20px;
  height: 20px;
  border-radius: 6px;
  border: 1.5px solid var(--line, #EBEBEB);
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  color: #1F7A6F;
}
.gi-pack-item.checked .gi-checkbox {
  background: #1F7A6F;
  border-color: #1F7A6F;
  color: #fff;
}

/* Feedback & actions */
.gi-fb {
  background: var(--p-mint, #DCF1F0);
  border: none;
  border-radius: 14px;
  padding: 12px 14px;
  font-size: 13px;
  line-height: 1.5;
  margin-bottom: 12px;
  display: none;
  color: var(--ink, #333);
}
.gi-fb.show { display: block; }
.gi-fb b { color: var(--chb-red, #D9322B); }
.gi-actions { display: flex; gap: 8px; }

/* Borrowed options styles for round C */
.g-insure .gl-options { display: grid; gap: 8px; margin-bottom: 12px; }
.g-insure .gl-opt-btn {
  background: var(--pill, #ECECEC);
  border: 1.5px solid transparent;
  border-radius: 14px;
  padding: 12px 14px;
  text-align: left;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
  transition: opacity 0.15s, background 0.15s;
}
.g-insure .gl-opt-btn:active { opacity: .85; }
.g-insure .gl-opt-btn.selected {
  background: var(--p-mint, #DCF1F0);
  border-color: #1F7A6F;
  color: #1F7A6F;
}
.g-insure .gl-opt-title { font-size: 14px; font-weight: 700; color: var(--ink, #333); }
.g-insure .gl-opt-btn.selected .gl-opt-title { color: #1F7A6F; }
.g-insure .gl-opt-desc { font-size: 12px; color: var(--ink-2, #666); line-height: 1.35; }
.g-insure .gl-opt-btn.selected .gl-opt-desc { color: #1F7A6F; }
`;

  SB.registerGame({
    id: 'insure',
    island: 'insure',
    title: '人生保障燈塔',
    subtitle: '依人生階段規劃保險，點亮安全燈塔',
    minutes: 2,
    mount(root, ctx) {
      SB.css('g-insure', CSS);
      root.classList.add('g-insure');

      const diff = Math.max(1, Math.min(3, ctx.difficulty || 1));
      let currentRound = 0;
      let score = 0;
      const timers = [];
      const concepts = {
        'insurance-match': false,
        'protection-first': false,
        'premium-budget': false
      };

      function setTimer(fn, ms) {
        const t = setTimeout(fn, ms);
        timers.push(t);
        return t;
      }

      /* Insurance Shields Directory */
      const SHIELDS = [
        {
          id: 'medical',
          name: '🛡️ 實支實付醫療險',
          role: '自費手術與醫材實報實銷',
          desc: '補足健保不給付的昂貴自費項目 (達文西手術、標靶耗材)。'
        },
        {
          id: 'accident',
          name: '⚡ 意外傷害險',
          role: '突發外來非疾病意外傷殘',
          desc: '跌倒骨折、運動拉傷、意外失能，小保費享全面防護。'
        },
        {
          id: 'critical',
          name: '🎗️ 重大傷病/癌症險',
          role: '確診一次領取大筆抗病金',
          desc: '取得重大傷病卡或確診癌症即給付數百萬，安心休養治療。'
        },
        {
          id: 'term_life',
          name: '🕊️ 定期壽險',
          role: '家庭支柱責任期大額防護',
          desc: '家庭責任期（有房貸小孩）以親民保費換取千萬身故保障。'
        },
        {
          id: 'travel',
          name: '✈️ 旅平險+不便險',
          role: '海外突發疾病與班機延誤',
          desc: '出國旅遊必備，班機延誤、行李遺失、海外緊急醫療。'
        },
        {
          id: 'liability',
          name: '🚗 第三人責任+超額險',
          role: '賠償他人車輛財損與重傷',
          desc: '強制險只賠人身不賠車損！超額險防範撞到超跑天價求償。'
        }
      ];

      /* Game Rounds based on Difficulty */
      let roundDefs = [];

      if (diff === 1) {
        // Difficulty 1: Fundamental matching & concepts
        roundDefs = [
          {
            type: 'matching',
            stageName: '階段一：社會新鮮人起步',
            qDesc: '剛出社會的柴寶，面臨三種突發意外狀況，請幫柴寶點亮正確的保險盾牌！',
            events: [
              {
                id: 'ev_fracture',
                title: '🏀 週末運動不慎骨折',
                desc: '打籃球摔傷造成手腕骨折，急診打石膏與復健支出。',
                correctShield: 'accident',
                feedback: '答對了！跌倒、骨折等「突發、外來、非疾病」事故屬於意外險 (傷害醫療) 的保障範圍！'
              },
              {
                id: 'ev_surgery',
                title: '🏥 急性盲腸炎住院開刀',
                desc: '半夜劇痛緊急手術，使用自費止血醫材與單人病房自付差額。',
                correctShield: 'medical',
                feedback: '正解！實支實付醫療險在限額內憑收據實報實銷，是轉嫁高額自費手術的最佳利器！'
              },
              {
                id: 'ev_flight',
                title: '✈️ 日本旅遊班機延誤 8 小時',
                desc: '出國遭遇強烈颱風，班機取消滯留機場、行李遺失。',
                correctShield: 'travel',
                feedback: '太棒了！旅平險與旅遊不便險能補償海外班機延誤、食宿交通與行李損失！'
              }
            ]
          },
          {
            type: 'concept_choice',
            stageName: '階段二：保險黃金準則',
            title: '先保障、後儲蓄觀念考驗',
            q: '柴寶剛出社會月薪 3 萬元，業務員熱情推薦一年要繳 10 萬元的儲蓄險。依照「保險黃金原則」，柴寶該怎麼做？',
            options: [
              {
                id: 'opt1',
                title: '堅持「先保障、後儲蓄」，先用低保費買足意外與醫療險！',
                desc: '預算有限時，先保大再保小，避免高保費儲蓄險排擠基本保障。',
                correct: true,
                feedback: '完全正確！保險的核心是轉嫁承擔不起的風險。先用親民保費做好純保障，有多餘資金再去理財！'
              },
              {
                id: 'opt2',
                title: '咬牙把每個月大部分薪水拿去買儲蓄險，因為期滿可以領回本金',
                desc: '只要買了儲蓄險，生病住院就可以全部理賠。',
                correct: false,
                feedback: '小心陷阱！儲蓄險幾乎沒有醫療保障，萬一生病意外，不僅賠得很少，還可能因繳不出保費面臨解約損失！'
              }
            ]
          },
          {
            type: 'concept_choice',
            stageName: '階段三：車險常識檢驗',
            title: '撞壞別人車子，強制險會賠嗎？',
            q: '柴寶騎機車上班時，不小心擦撞到路邊昂貴名車，對方要求賠償維修費 30 萬元。柴寶只有投保政府規定的「強制險」，強制險會幫忙賠償這筆修車費嗎？',
            options: [
              {
                id: 'opt_no',
                title: '完全不賠！強制險只賠「他人體傷/身故」，一毛都不賠車損！',
                desc: '撞壞別人的車輛財物，必須額外加保「第三人責任險」才能理賠！',
                correct: true,
                feedback: '答對了！許多人誤以為強制險什麼都賠，其實強制險「完全不賠任何財物損失」！務必投保第三人責任險！'
              },
              {
                id: 'opt_yes',
                title: '會全額賠償，因為強制險是政府規定投保的萬能保險',
                desc: '只要有保強制險，雙方的車子維修費都會由保險公司支付。',
                correct: false,
                feedback: '觀念錯誤！強制險只保障「他人的人身受傷或身故」，財物與車輛損壞是一律不理賠的！'
              }
            ]
          }
        ];
      } else if (diff === 2) {
        // Difficulty 2: Family responsibilities & Double-Ten Budget
        roundDefs = [
          {
            type: 'matching',
            stageName: '階段一：家庭經濟支柱守護',
            qDesc: '柴寶成為家庭主要經濟支柱，身上有 800 萬房貸與兩個小孩，請幫柴寶配對關鍵防護！',
            events: [
              {
                id: 'ev_death',
                title: '🕊️ 家庭主要支柱不幸身故',
                desc: '家中唯一收入來源中斷，剩餘 800 萬房貸與子女 15 年教養費陷入危機。',
                correctShield: 'term_life',
                feedback: '答對了！定期壽險是在家庭責任高峰期（房貸、幼兒期），用低保費建構千萬高額身故保障的最佳解！'
              },
              {
                id: 'ev_cancer',
                title: '🎗️ 確診初期重度癌症',
                desc: '需要自費最新免疫標靶藥物，一年費用動輒 150 萬元且需休養無法上班。',
                correctShield: 'critical',
                feedback: '非常正確！重大傷病險/癌症險確診即一次撥付大筆理賠金，讓病患能立刻負擔新型自費用藥與生活開銷！'
              },
              {
                id: 'ev_supercar',
                title: '🚗 路上不慎擦撞千萬超跑',
                desc: '倒車擦碰藍寶堅尼，車門受損估價維修費高達 120 萬元。',
                correctShield: 'liability',
                feedback: '太棒了！第三人責任險搭配超額責任險，用幾百元的保費就能轉嫁撞到名車的高達上千萬賠償風險！'
              }
            ]
          },
          {
            type: 'budget_sandbox',
            stageName: '階段二：雙十原則保費沙盒',
            title: '在年薪 10% 預算內打造黃金防護網',
            salaryYear: 600000,
            targetBudget: 60000, // 10%
            q: '柴寶年收入 60 萬元。依據「雙十原則」，年保費建議控制在年收入 10% (約 6 萬元以內)。請挑選出「保障最完整且不超支」的配置：',
            packages: [
              {
                id: 'p_essential',
                title: '【純保障防護包】(定期壽險+實支醫療+意外+重大傷病)',
                desc: '壽險600萬+實支30萬+意外險+癌症一次金100萬',
                cost: 42000,
                score: 95,
                isRecommended: true
              },
              {
                id: 'p_car',
                title: '【完整車險包】(強制險+第三人責任+超額責任險)',
                desc: '保障他人人身與上千萬名車財損超額求償',
                cost: 5000,
                score: 90,
                isRecommended: true
              },
              {
                id: 'p_saving',
                title: '【昂貴終身儲蓄保單】(高額保費但醫療保障極低)',
                desc: '年繳 5 萬儲蓄，但身故僅保本，生病住院一天僅賠 500 元無大額自費',
                cost: 50000,
                score: 15,
                isRecommended: false
              }
            ]
          },
          {
            type: 'concept_choice',
            stageName: '階段三：定期 vs 終身迷思',
            title: '預算有限時的明智取捨',
            q: '30 歲的新手爸爸想規劃 1000 萬的壽險保障。業務員說：「買終身壽險保障一輩子最划算，每年保費只要 28 萬元。」面對這份建議，該如何評估？',
            options: [
              {
                id: 'opt1',
                title: '拒絕！改買「20年期定期壽險」，年保費只需約 2~3 萬元，省下大筆保費！',
                desc: '在責任最重的小孩成長期享最高保障，不讓保費拖垮家庭收支！',
                correct: true,
                feedback: '神準觀念！終身壽險保費極為昂貴，一般家庭容易繳不起而失效。用定期壽險守住責任期才是高 CP 值的做法！'
              },
              {
                id: 'opt2',
                title: '非常認同！即使每年不吃不喝借錢，也要買下終身壽險',
                desc: '保險一定要買終身才能回本。',
                correct: false,
                feedback: '極大誤區！保費超過負荷會嚴重破壞財務安全，甚至可能在最需要保障的中途繳不出保費而斷保！'
              }
            ]
          }
        ];
      } else {
        // Difficulty 3: Advanced traps, overlaps, and policy health-check
        roundDefs = [
          {
            type: 'matching',
            stageName: '階段一：自費醫療與超額防護深度辨析',
            qDesc: '健保制度變革與新型自費盛行，請幫柴寶精準選擇最符合現行醫療制度的險種！',
            events: [
              {
                id: 'ev_davinci',
                title: '🔬 達文西微創手術 (自費25萬、住院僅2天)',
                desc: '傳統「住院一天賠1000元」的定額險只賠2000元！該靠何種保險？',
                correctShield: 'medical',
                feedback: '一針見血！面對住院天數越來越短、自費醫材高昂的趨勢，「實支實付醫療險」才能真正依收據給付昂貴手術費用！'
              },
              {
                id: 'ev_rare',
                title: '🧬 需長期服用昂貴標靶藥物',
                desc: '自費標靶抗癌藥物一個月需15~20萬，健保未能給付，需要大筆現金周轉。',
                correctShield: 'critical',
                feedback: '答對了！重大傷病險/癌症險確診即一次理賠 100~200 萬元現金，讓病患自由彈性支應昂貴標靶或生活維持！'
              },
              {
                id: 'ev_million_car',
                title: '🏎️ 連環車禍波及兩輛進口豪華超跑',
                desc: '第三人責任險財損額度僅 50 萬遠遠不夠賠償，面臨破產危機。',
                correctShield: 'liability',
                feedback: '精準命中！附加投保「超額責任險」能以千元左右保費擴充至 1000~2000 萬責任額度，真正免除撞車破產夢魘！'
              }
            ]
          },
          {
            type: 'concept_choice',
            stageName: '階段二：保險陷阱大排雷',
            title: '儲蓄險能否取代醫療保障？',
            q: '小林聽信親戚建議，每年花費 8 萬元買了儲蓄險，自認「保險買很齊全」。三年後不幸發生嚴重車禍住院開刀自費 35 萬元。小林的這張儲蓄險能幫上什麼忙？',
            options: [
              {
                id: 't1',
                title: '幾乎幫不上忙！儲蓄險幾乎不具醫療自費實支實付功能，出現重大醫療缺口！',
                desc: '儲蓄與保障應分開看待，把保障寄託在儲蓄險是極為危險的迷思！',
                correct: true,
                feedback: '完全命中要害！儲蓄險本質偏向資金累積，缺乏醫療實支實付與失能防護。生大病時無法轉嫁高額自費！'
              },
              {
                id: 't2',
                title: '只要繳滿三年，儲蓄險就會自動升級變成全額理賠的醫療險',
                desc: '保險條款都會隨年限自動擴充保障範圍。',
                correct: false,
                feedback: '絕無此事！保單條款白紙黑字，儲蓄險就是儲蓄險，絕不會無故升級賠償醫療自費！'
              }
            ]
          },
          {
            type: 'concept_choice',
            stageName: '階段三：實支實付 vs 定額日額險實戰',
            title: '醫療科技日新月異下的投保策略',
            q: '早期長輩常買「住院一天給付 1,000 元」的日額型終身醫療險。但在現代健保 DRGs 制度下，平均住院天數大減、高價自費項目激增，下列哪項規劃觀念最正確？',
            options: [
              {
                id: 'm1',
                title: '優先以「實支實付型醫療險」拉高雜費額度，對抗昂貴自費醫材！',
                desc: '實支實付能直接針對收據上的自費病房、手術費、標靶耗材在限額內核銷。',
                correct: true,
                feedback: '專家級見解！現代醫療痛點是自費項目動輒數萬到數十萬。實支實付型才能對症下藥，解決真實財務危機！'
              },
              {
                id: 'm2',
                title: '只要買越多張只賠住院天數的定額險，生病就越能賺錢',
                desc: '醫院會因為買很多定額險而主動讓病患多住幾個月。',
                correct: false,
                feedback: '觀念錯誤！健保制度嚴格管制住院天數，光靠定額日額型根本無法彌補數十萬的高額自費醫材！'
              }
            ]
          }
        ];
      }

      function renderIntro() {
        root.innerHTML = '';
        const intro = SB.h('div', { class: 'gi-intro' },
          SB.img('shiba-cheer', '柴寶', 'gi-intro-pup'),
          SB.h('h2', { class: 'gi-title' }, '人生保障燈塔'),
          SB.h('p', { class: 'gi-desc' }, '人生之海充滿未知的風浪。幫柴寶挑選合適的保險防護盾，掌握「先保障後儲蓄」與「雙十原則」，點亮海面上的安全燈塔！'),
          SB.h('div', { class: 'gi-rule-box' },
            SB.h('div', null, '🗼 ', SB.h('b', null, '險種對應：'), '醫療、意外、癌症重大傷病、壽險各有防護使命。'),
            SB.h('div', { style: 'margin-top:6px' }, '🪙 ', SB.h('b', null, '雙十原則：'), '年保費控制在年收入 10% 內、保額約為年收入 10 倍。'),
            SB.h('div', { style: 'margin-top:6px' }, '🛡️ ', SB.h('b', null, '保大不保小：'), '優先轉嫁難以承受的高額巨大災難風險！')
          ),
          SB.h('button', {
            class: 'sb-btn mint block',
            style: 'margin-top:8px; max-width:320px;',
            onclick: () => startRound(0)
          }, '點亮燈塔 🗼')
        );
        root.append(intro);
      }

      function startRound(rIdx) {
        currentRound = rIdx;
        if (rIdx >= roundDefs.length) {
          finishGame();
          return;
        }
        renderRoundView(roundDefs[rIdx]);
      }

      function renderRoundView(rd) {
        root.innerHTML = '';

        // Lighthouse Visual Scene
        const scene = SB.h('div', { class: 'gi-scene-card', id: 'gi-scene' },
          SB.h('div', { class: 'gi-stars' }),
          SB.h('div', { class: 'gi-tower' },
            SB.h('div', { class: 'gi-tower-top' }),
            SB.h('div', { class: 'gi-tower-body' })
          ),
          SB.h('div', { class: 'gi-beam active', id: 'gi-beam' }),
          SB.h('div', { class: 'gi-clouds', id: 'gi-clouds' },
            SB.h('span', { class: 'gi-cloud-item' }, '⛈️'),
            SB.h('span', { class: 'gi-cloud-item' }, '🌊')
          ),
          SB.h('div', { class: 'gi-pup-keeper' }, SB.img('shiba-cheer', '柴寶')),
          SB.h('div', { class: 'gi-shield-meter', id: 'gi-meter' }, '🗼 防護率 0%')
        );

        // Progress HUD
        const hud = SB.h('div', { class: 'gi-hud' },
          SB.h('div', { class: 'gi-hud-card' },
            SB.h('div', { class: 'gi-hud-title' }, '當前關卡'),
            SB.h('div', { class: 'gi-hud-val', style: 'font-size:13px;' }, rd.stageName)
          ),
          SB.h('div', { class: 'gi-hud-card' },
            SB.h('div', { class: 'gi-hud-title' }, '累計得分'),
            SB.h('div', { class: 'gi-hud-val', id: 'gi-hud-score' }, score + ' 分')
          )
        );

        root.append(scene, hud);

        if (rd.type === 'matching') {
          renderMatchingRound(rd);
        } else if (rd.type === 'budget_sandbox') {
          renderBudgetSandbox(rd);
        } else {
          renderConceptChoice(rd);
        }
      }

      /* Round Type A: Event Matching */
      function renderMatchingRound(rd) {
        let evIndex = 0;
        const totalEvents = rd.events.length;

        const card = SB.h('div', { class: 'gi-card' });
        const badge = SB.h('div', { class: 'gi-badge' }, '事件配對考驗');
        const eventBox = SB.h('div', { class: 'gi-event-box' });
        const gridLabel = SB.h('div', { class: 'gi-grid-label' }, '👉 請點選最能轉嫁該風險的保險盾牌：');
        const shieldGrid = SB.h('div', { class: 'gi-shield-grid' });
        const fbBox = SB.h('div', { class: 'gi-fb' });
        const nextBtn = SB.h('button', {
          class: 'sb-btn block',
          style: 'display:none',
          onclick: () => {
            evIndex++;
            if (evIndex < totalEvents) {
              showEvent(evIndex);
            } else {
              startRound(currentRound + 1);
            }
          }
        }, '下一項風險挑戰 ➡️');

        card.append(badge, eventBox, gridLabel, shieldGrid, fbBox, nextBtn);
        root.append(card);

        // Build shield buttons
        SHIELDS.forEach((s) => {
          const btn = SB.h('button', {
            class: 'gi-shield-btn',
            onclick: () => handleShieldSelect(s.id)
          },
            SB.h('div', { class: 'gi-shield-name' }, s.name),
            SB.h('div', { class: 'gi-shield-role' }, s.role)
          );
          shieldGrid.append(btn);
        });

        showEvent(0);

        function showEvent(idx) {
          const ev = rd.events[idx];
          fbBox.classList.remove('show');
          nextBtn.style.display = 'none';
          SB.$$('.gi-shield-btn', shieldGrid).forEach(b => {
            b.classList.remove('selected');
            b.disabled = false;
          });

          eventBox.innerHTML = '';
          eventBox.append(
            SB.h('span', { class: 'gi-event-tag' }, `狀況 ${idx + 1}/${totalEvents}`),
            SB.h('div', { class: 'gi-event-title' }, ev.title),
            SB.h('div', { class: 'gi-event-desc' }, ev.desc)
          );

          // Update meter
          const pct = Math.round((idx / totalEvents) * 100);
          updateScene(pct);
        }

        function handleShieldSelect(shieldId) {
          const ev = rd.events[evIndex];
          const isCorrect = (shieldId === ev.correctShield);

          SB.$$('.gi-shield-btn', shieldGrid).forEach(b => b.disabled = true);

          if (isCorrect) {
            score += 35;
            concepts['insurance-match'] = true;
            ctx.say(ev.feedback, 'cheer');
            fbBox.innerHTML = '🎉 <b>配對成功！</b> ' + ev.feedback;
          } else {
            ctx.say(ev.feedback, 'oops');
            fbBox.innerHTML = '💡 <b>觀念提醒：</b> ' + ev.feedback;
          }
          fbBox.classList.add('show');

          // Beam effect
          const beam = SB.$('#gi-beam', root);
          if (beam) {
            beam.classList.add('active');
            setTimer(() => beam.classList.remove('active'), 600);
          }

          const scoreEl = SB.$('#gi-hud-score', root);
          if (scoreEl) scoreEl.textContent = score + ' 分';

          const pct = Math.round(((evIndex + 1) / totalEvents) * 100);
          updateScene(pct);

          nextBtn.style.display = 'block';
          nextBtn.textContent = (evIndex + 1 < totalEvents) ? '下一項風險挑戰 ➡️' : '下一關卡 🏁';
        }
      }

      /* Round Type B: Double-Ten Budget Sandbox */
      function renderBudgetSandbox(rd) {
        const card = SB.h('div', { class: 'gi-card' });
        card.append(
          SB.h('div', { class: 'gi-badge' }, '雙十原則預算沙盒'),
          SB.h('div', { style: 'font-size:13px;font-weight:600;margin-bottom:8px;color:var(--ink, #333);' }, rd.q)
        );

        let selected = new Set();
        let totalCost = 0;

        const budgetWrap = SB.h('div', { class: 'gi-budget-bar-wrap' },
          SB.h('div', { class: 'gi-budget-bar-head' },
            SB.h('span', null, '目前年保費：', SB.h('b', { id: 'gi-cur-cost', style: 'color:#1F7A6F;font-family:var(--num);' }, '$0')),
            SB.h('span', null, '10% 預算上限：', SB.h('b', { style: 'font-family:var(--num);' }, '$' + SB.fmt(rd.targetBudget)))
          ),
          SB.h('div', { class: 'gi-budget-bar' },
            SB.h('div', { class: 'gi-budget-fill', id: 'gi-b-fill' })
          )
        );
        card.append(budgetWrap);

        const packList = SB.h('div', { class: 'gi-pack-list' });

        rd.packages.forEach((pkg) => {
          const item = SB.h('div', {
            class: 'gi-pack-item',
            onclick: () => togglePack(pkg, item)
          },
            SB.h('div', { class: 'gi-pack-left' },
              SB.h('div', { class: 'gi-pack-title' }, pkg.title),
              SB.h('div', { class: 'gi-pack-desc' }, pkg.desc)
            ),
            SB.h('div', { class: 'gi-pack-right' },
              SB.h('div', { class: 'gi-pack-cost' }, '$' + SB.fmt(pkg.cost) + '/年'),
              SB.h('div', { class: 'gi-checkbox' })
            )
          );
          packList.append(item);
        });
        card.append(packList);

        const fbBox = SB.h('div', { class: 'gi-fb' });
        const submitBtn = SB.h('button', {
          class: 'sb-btn block',
          onclick: () => submitBudget()
        }, '確認防護組合 💼');

        card.append(fbBox, submitBtn);
        root.append(card);

        function togglePack(pkg, el) {
          if (selected.has(pkg.id)) {
            selected.delete(pkg.id);
            totalCost -= pkg.cost;
            el.classList.remove('checked');
            SB.$('.gi-checkbox', el).textContent = '';
          } else {
            selected.add(pkg.id);
            totalCost += pkg.cost;
            el.classList.add('checked');
            SB.$('.gi-checkbox', el).textContent = '✓';
          }
          updateBudgetDisplay();
        }

        function updateBudgetDisplay() {
          const costEl = SB.$('#gi-cur-cost', root);
          const fill = SB.$('#gi-b-fill', root);
          if (costEl) costEl.textContent = '$' + SB.fmt(totalCost);

          const pct = Math.min(100, Math.round((totalCost / rd.targetBudget) * 100));
          if (fill) {
            fill.style.width = pct + '%';
            if (totalCost > rd.targetBudget) {
              fill.classList.add('over');
              costEl.style.color = 'var(--chb-red, #D9322B)';
            } else {
              fill.classList.remove('over');
              costEl.style.color = '#1F7A6F';
            }
          }
        }

        function submitBudget() {
          const hasEssential = selected.has('p_essential');
          const hasCar = selected.has('p_car');
          const hasSaving = selected.has('p_saving');
          const underBudget = totalCost <= rd.targetBudget;

          if (underBudget && hasEssential && hasCar && !hasSaving) {
            score += 100;
            concepts['protection-first'] = true;
            concepts['premium-budget'] = true;
            ctx.say('太讚了！在 10% 預算內涵蓋了壽險、醫療、意外與第三人車險，堅守先保障後儲蓄！', 'cheer');
            fbBox.innerHTML = '🎉 <b>完美配置！</b> 成功運用「雙十原則」，用親民保費把大額災難風險全部鎖定，且未超支！';
            updateScene(100);
          } else if (hasSaving) {
            score += 20;
            ctx.say('儲蓄險保費太高，排擠了真正需要的意外與醫療自費保障！', 'oops');
            fbBox.innerHTML = '💡 <b>注意預算排擠：</b> 儲蓄險佔用了過多額度，卻幾乎沒有醫療實支實付功能，應先保障後儲蓄！';
          } else if (!underBudget) {
            score += 30;
            ctx.say('保費超過年收入 10% 警戒線，會對日常生活造成沉重負擔！', 'oops');
            fbBox.innerHTML = '⚠️ <b>保費超標：</b> 雙十原則建議年保費控制在 10% 以內，避免保費過高導致中途斷保！';
          } else {
            score += 40;
            fbBox.innerHTML = '💡 <b>保障未齊全：</b> 記得同時把家庭支柱定期壽險與高額車險責任納入考量！';
          }
          fbBox.classList.add('show');

          submitBtn.textContent = '進入下一關 🏁';
          submitBtn.onclick = () => {
            startRound(currentRound + 1);
          };
        }
      }

      /* Round Type C: Concept Choice */
      function renderConceptChoice(rd) {
        const card = SB.h('div', { class: 'gi-card' });
        card.append(
          SB.h('div', { class: 'gi-badge' }, rd.stageName),
          SB.h('div', { style: 'font-size:14px;font-weight:700;margin-bottom:6px;color:var(--ink, #333);' }, rd.title),
          SB.h('div', { style: 'font-size:13px;line-height:1.5;margin-bottom:10px;color:var(--ink-2, #666);' }, rd.q)
        );

        const optsWrap = SB.h('div', { class: 'gl-options' });
        let chosen = null;

        rd.options.forEach((opt) => {
          const btn = SB.h('button', {
            class: 'gl-opt-btn',
            onclick: () => {
              SB.$$('.gl-opt-btn', optsWrap).forEach(b => b.classList.remove('selected'));
              btn.classList.add('selected');
              chosen = opt;
              submitBtn.disabled = false;
            }
          },
            SB.h('div', { class: 'gl-opt-title' }, opt.title),
            SB.h('div', { class: 'gl-opt-desc' }, opt.desc)
          );
          optsWrap.append(btn);
        });
        card.append(optsWrap);

        const fbBox = SB.h('div', { class: 'gi-fb' });
        const submitBtn = SB.h('button', {
          class: 'sb-btn block',
          disabled: true,
          onclick: () => {
            if (!chosen) return;
            const isOk = !!chosen.correct;
            if (isOk) {
              score += 100;
              concepts['protection-first'] = true;
              ctx.say(chosen.feedback, 'cheer');
              fbBox.innerHTML = '🎉 <b>觀念透徹！</b> ' + chosen.feedback;
            } else {
              ctx.say(chosen.feedback, 'oops');
              fbBox.innerHTML = '💡 <b>觀念提醒：</b> ' + chosen.feedback;
            }
            fbBox.classList.add('show');
            updateScene(100);

            submitBtn.textContent = (currentRound + 1 < roundDefs.length) ? '下一關 ➡️' : '查看燈塔守護成果 🏆';
            submitBtn.onclick = () => {
              startRound(currentRound + 1);
            };
          }
        }, '確認答案 💡');

        card.append(fbBox, submitBtn);
        root.append(card);
      }

      function updateScene(percent) {
        const meter = SB.$('#gi-meter', root);
        const clouds = SB.$('#gi-clouds', root);
        const scene = SB.$('#gi-scene', root);

        if (meter) meter.textContent = `🗼 防護率 ${percent}%`;
        if (percent >= 100) {
          if (clouds) clouds.style.opacity = '0';
          if (scene) scene.classList.add('sunny');
        }
      }

      function finishGame() {
        const stars = score >= 240 ? 3 : score >= 150 ? 2 : score >= 80 ? 1 : 0;
        let summary = '恭喜照亮人生保障燈塔！深刻理解各險種使命，堅持「先保障後儲蓄」與「雙十原則」，成功打造固若金湯的家庭安全網！';
        if (diff === 3) {
          summary = '精準排查保險陷阱！看透儲蓄險非保障的迷思，掌握實支實付對抗自費趨勢，並以超額責任險免除天價求償風險！';
        }

        ctx.finish({
          stars,
          score,
          summary,
          concepts
        });
      }

      // Initial view
      renderIntro();

      return {
        destroy() {
          timers.forEach((t) => clearTimeout(t));
          timers.length = 0;
        }
      };
    }
  });
})();
