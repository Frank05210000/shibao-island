/* 柴寶島 — 遊戲：還款橋梁 (貸款峽谷)
 * Concepts: 'equal-payment', 'equal-principal', 'debt-ratio', 'grace-period'
 */
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.g-loan {
  padding: 12px 14px 28px;
  color: var(--ink, #333);
  font-family: inherit;
}
.gl-intro {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 12px;
  padding: 16px 8px;
}
.gl-intro-pup {
  width: 120px;
  height: 120px;
  object-fit: contain;
}
.gl-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0;
  color: var(--ink, #333);
}
.gl-desc {
  font-size: 14px;
  line-height: 1.6;
  color: var(--ink-2, #666);
  margin: 0;
  max-width: 330px;
}
.gl-rule-box {
  background: var(--p-lav, #E8E7F5);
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
.gl-rule-box b {
  color: var(--chb-red, #D9322B);
}
.gl-canyon-card {
  position: relative;
  background: linear-gradient(180deg, #b8e6f5 0%, #d8f1fb 50%, #f6deb3 82%, #856144 100%);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: var(--r-card, 20px);
  height: 160px;
  overflow: hidden;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  margin-bottom: 12px;
}
.gl-cliff-left {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 68px;
  height: 90px;
  background: #6e4e37;
  border-top-right-radius: 16px;
  border: none;
  z-index: 2;
}
.gl-cliff-left::before {
  content: '🚩起點';
  position: absolute;
  top: 6px;
  left: 8px;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: rgba(0,0,0,0.5);
  padding: 2px 6px;
  border-radius: 6px;
}
.gl-cliff-right {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 68px;
  height: 90px;
  background: #6e4e37;
  border-top-left-radius: 16px;
  border: none;
  z-index: 2;
}
.gl-cliff-right::before {
  content: '🏆還清';
  position: absolute;
  top: 6px;
  right: 8px;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: #1F7A6F;
  padding: 2px 6px;
  border-radius: 6px;
}
.gl-canyon-depth {
  position: absolute;
  bottom: 6px;
  left: 70px;
  right: 70px;
  text-align: center;
  font-size: 11px;
  font-weight: 600;
  color: #7a5435;
  opacity: 0.9;
}
.gl-bridge-track {
  position: absolute;
  top: 68px;
  left: 64px;
  right: 64px;
  height: 24px;
  display: flex;
  align-items: flex-end;
  gap: 3px;
  border-bottom: 2px dashed rgba(59,42,32,0.35);
  z-index: 3;
}
.gl-plank {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  height: 100%;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid var(--line, #EBEBEB);
  background: #fff;
  box-shadow: none;
  transition: transform 0.25s, height 0.25s;
}
.gl-plank-p {
  background: #3DA89A;
  width: 100%;
  transition: height 0.3s;
}
.gl-plank-i {
  background: var(--chb-yellow, #FFC72C);
  width: 100%;
  transition: height 0.3s;
}
.gl-plank.active {
  transform: scaleY(1.08);
  border-color: var(--chb-red, #D9322B);
}
.gl-shiba-walker {
  position: absolute;
  top: 24px;
  left: 56px;
  width: 40px;
  height: 40px;
  z-index: 5;
  transition: left 0.5s cubic-bezier(0.34, 1.3, 0.64, 1);
}
.gl-shiba-walker img, .gl-shiba-walker span {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.gl-legend {
  position: absolute;
  top: 6px;
  left: 8px;
  display: flex;
  gap: 8px;
  z-index: 4;
}
.gl-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  background: rgba(255,255,255,0.95);
  border: 1px solid var(--line, #EBEBEB);
  border-radius: 99px;
  padding: 2px 8px;
  color: var(--ink, #333);
}
.gl-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}
.gl-dot.p { background: #3DA89A; }
.gl-dot.i { background: var(--chb-yellow, #FFC72C); }

.gl-hud {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}
.gl-hud-cell {
  background: var(--card, #fff);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: 14px;
  padding: 8px 6px;
  text-align: center;
  box-shadow: none;
}
.gl-hud-lbl {
  font-size: 11px;
  font-weight: 600;
  color: var(--ink-2, #666);
  margin-bottom: 2px;
}
.gl-hud-val {
  font-family: var(--num);
  font-size: 15px;
  font-weight: 700;
  color: var(--ink, #333);
  white-space: nowrap;
}
.gl-hud-val.danger { color: var(--chb-red, #D9322B); }
.gl-hud-val.safe { color: #1F7A6F; }

.gl-dti-wrap {
  background: var(--card, #fff);
  border: 1.5px solid var(--line, #EBEBEB);
  border-radius: 16px;
  padding: 10px 14px;
  margin-bottom: 12px;
  box-shadow: none;
}
.gl-dti-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 6px;
  color: var(--ink, #333);
}
.gl-dti-meter {
  position: relative;
  height: 8px;
  background: var(--pill, #ECECEC);
  border-radius: 99px;
  border: none;
  overflow: hidden;
}
.gl-dti-fill {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, #3DA89A 0%, var(--chb-yellow, #FFC72C) 40%, var(--chb-red, #D9322B) 75%);
  transition: width 0.35s ease;
  border-radius: 99px;
}
.gl-dti-safe-mark {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 33.33%;
  width: 2px;
  background: var(--ink-3, #999);
  z-index: 2;
}
.gl-dti-sub {
  font-size: 11px;
  color: var(--ink-2, #666);
  margin-top: 4px;
  display: flex;
  justify-content: space-between;
}

.gl-card {
  background: var(--card, #fff);
  border: none;
  border-radius: var(--r-card, 24px);
  padding: 16px;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  margin-bottom: 12px;
}
.gl-stage-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 8px;
  color: var(--ink, #333);
}
.gl-stage-title .tag {
  background: var(--p-lav, #E8E7F5);
  border: none;
  border-radius: 99px;
  padding: 2px 10px;
  font-size: 11px;
  font-weight: 600;
  color: #5544AA;
}
.gl-question {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
  margin-bottom: 12px;
  color: var(--ink, #333);
}
.gl-options {
  display: grid;
  gap: 8px;
  margin-bottom: 10px;
}
.gl-opt-btn {
  background: var(--pill, #ECECEC);
  border: 1.5px solid transparent;
  border-radius: 14px;
  padding: 12px 14px;
  text-align: left;
  font-size: 13px;
  font-weight: 500;
  box-shadow: none;
  transition: opacity 0.15s, background 0.15s, border-color 0.15s;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.gl-opt-btn:active {
  opacity: .85;
}
.gl-opt-btn.selected {
  background: var(--p-mint, #DCF1F0);
  border-color: #1F7A6F;
  color: #1F7A6F;
  box-shadow: none;
}
.gl-opt-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink, #333);
}
.gl-opt-btn.selected .gl-opt-title {
  color: #1F7A6F;
}
.gl-opt-desc {
  font-size: 12px;
  color: var(--ink-2, #666);
  line-height: 1.35;
}
.gl-opt-btn.selected .gl-opt-desc {
  color: #1F7A6F;
}

.gl-toggle-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-bottom: 12px;
}
.gl-toggle-btn {
  background: var(--pill, #ECECEC);
  border: 1.5px solid transparent;
  border-radius: 12px;
  padding: 10px 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink, #333);
  text-align: center;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}
.gl-toggle-btn.on {
  background: var(--p-mint, #DCF1F0);
  border-color: #1F7A6F;
  color: #1F7A6F;
  box-shadow: none;
}

.gl-feedback {
  background: var(--p-mint, #DCF1F0);
  border: none;
  border-radius: 14px;
  padding: 12px 14px;
  font-size: 13px;
  line-height: 1.5;
  margin-bottom: 10px;
  display: none;
  color: var(--ink, #333);
}
.gl-feedback.show {
  display: block;
}
.gl-feedback b {
  color: var(--chb-red, #D9322B);
}
.gl-actions {
  display: flex;
  gap: 8px;
}
`;

  /* Amortization math helpers */
  function calcPMT(principal, annualRate, months) {
    if (months <= 0) return 0;
    const i = annualRate / 12;
    if (i === 0) return Math.round(principal / months);
    const p = Math.pow(1 + i, months);
    return Math.round(principal * (i * p) / (p - 1));
  }

  function calcEqualPaymentPlan(principal, annualRate, months) {
    const pmt = calcPMT(principal, annualRate, months);
    const totalPay = pmt * months;
    const totalInterest = Math.max(0, totalPay - principal);
    return { monthly: pmt, firstMonth: pmt, lastMonth: pmt, totalInterest };
  }

  function calcEqualPrincipalPlan(principal, annualRate, months) {
    if (months <= 0) return { monthly: 0, firstMonth: 0, lastMonth: 0, totalInterest: 0 };
    const i = annualRate / 12;
    const pMonth = principal / months;
    const firstMonth = Math.round(pMonth + principal * i);
    const lastMonth = Math.round(pMonth + (principal / months) * i);
    const totalInterest = Math.round(principal * i * (months + 1) / 2);
    return { monthly: Math.round((firstMonth + lastMonth) / 2), firstMonth, lastMonth, totalInterest };
  }

  function calcGracePeriodPlan(principal, annualRate, totalMonths, graceMonths) {
    const i = annualRate / 12;
    const graceMonthly = Math.round(principal * i);
    const remainMonths = totalMonths - graceMonths;
    const pmtAfter = calcPMT(principal, annualRate, remainMonths);
    const totalInterest = Math.round((graceMonthly * graceMonths) + (pmtAfter * remainMonths) - principal);
    return { graceMonthly, pmtAfter, totalInterest };
  }

  SB.registerGame({
    id: 'loan',
    island: 'loan',
    title: '還款橋梁',
    subtitle: '計算月付與利息，跨越貸款峽谷',
    minutes: 2,
    mount(root, ctx) {
      SB.css('g-loan', CSS);
      root.classList.add('g-loan');

      const diff = Math.max(1, Math.min(3, ctx.difficulty || 1));
      let currentStage = 0;
      let score = 0;
      const timers = [];
      const concepts = {
        'equal-payment': false,
        'equal-principal': false,
        'debt-ratio': false,
        'grace-period': false
      };

      function setTimer(fn, ms) {
        const t = setTimeout(fn, ms);
        timers.push(t);
        return t;
      }

      /* Game state definition based on difficulty */
      let stages = [];

      if (diff === 1) {
        // Difficulty 1: Guided fundamental choices
        stages = [
          {
            type: 'method_compare',
            title: '關卡 1/3：還款積木大對決',
            subtitle: '本息平均攤還 vs 本金平均攤還',
            principal: 3000000,
            rate: 0.022,
            years: 20,
            salary: 45000,
            q: '柴寶想借房屋貸款 300 萬元 (20年期、年利率 2.2% 示意)。希望「總利息支出最少」，該挑選哪一種還款方式？',
            options: [
              {
                id: 'equal_principal',
                title: '本金平均攤還 (每月本金固定)',
                desc: '前期付款較多，但本金快速減少，整體總利息最省！',
                correct: true,
                feedback: '答對了！本金平均攤還因為每個月都償還固定本金，剩餘本金降得快，總利息比本息攤還省下數萬元！'
              },
              {
                id: 'equal_payment',
                title: '本息平均攤還 (每月還款固定)',
                desc: '每期繳納相同金額，好記好規劃，但總利息支出較多。',
                correct: false,
                feedback: '本息平均攤還雖然每期繳一樣多很好規劃，但因為前期本金還得慢，總利息支出其實比本金攤還多喔！'
              }
            ]
          },
          {
            type: 'dti_choice',
            title: '關卡 2/3：安全負債比試煉',
            subtitle: '月付金不宜超過月薪 1/3',
            principal: 300000,
            rate: 0.05,
            salary: 40000,
            q: '柴寶月薪 4 萬元，申辦信用貸款 30 萬元 (年利率 5% 示意)。專家建議「月付金不超過收入 1/3 (約 13,333 元)」，該選幾年期最安全？',
            options: [
              {
                id: 'y1',
                title: '1 年期 (12 期)',
                desc: '月付金約 25,682 元 (佔月薪 64.2% 嚴重超載！)',
                correct: false,
                feedback: '選 1 年期月付金高達 2.5 萬，負債比超過 64%，生活費被嚴重壓縮，橋樑承受不了負擔！'
              },
              {
                id: 'y3',
                title: '3 年期 (36 期)',
                desc: '月付金約 8,991 元 (佔月薪 22.5% 安全健康！)',
                correct: true,
                feedback: '太棒了！3 年期月付金約 9,000 元，遠低於 1/3 (13,333元) 的警戒線，負擔輕鬆且利息適中！'
              },
              {
                id: 'y7',
                title: '7 年期 (84 期)',
                desc: '月付金約 4,240 元 (佔月薪 10.6%，但總利息多繳一倍多)',
                correct: false,
                feedback: '7 年期雖然月付低，但對於 30 萬信貸來說拉太長，總利息支出足足比 3 年期多了 1.5 倍以上喔！'
              }
            ]
          },
          {
            type: 'prepay_concept',
            title: '關卡 3/3：提前還款魔法',
            subtitle: '年終獎金的省利息妙招',
            principal: 3000000,
            rate: 0.022,
            years: 20,
            salary: 45000,
            q: '工作滿兩年，柴寶領到年終獎金 20 萬元。如果拿來「提前償還貸款本金」，橋樑會發生什麼變化？',
            options: [
              {
                id: 'p1',
                title: '直接抵扣本金，省下後續大筆利息！',
                desc: '計息基礎立刻縮小，後續每月利息減少，大幅降低總利息！',
                correct: true,
                feedback: '正確！提前償還本金能直接削減計息母數，就像縮減了橋樑上的利息負重，幫自己省下大筆利息！'
              },
              {
                id: 'p2',
                title: '只是預先支付未來利息，總利息一樣多',
                desc: '利息一開始就固定算好了，提早還不會省錢。',
                correct: false,
                feedback: '不對喔！銀行利息是依據「剩餘本金」逐月計息的。只要提早還本金，後面的利息就會立刻變少！'
              }
            ]
          }
        ];
      } else if (diff === 2) {
        // Difficulty 2: Budget constraints & mortgage duration decision
        stages = [
          {
            type: 'method_compare',
            title: '關卡 1/3：房貸攤還試算',
            subtitle: '800 萬房貸的大額利息震撼',
            principal: 8000000,
            rate: 0.022,
            years: 30,
            salary: 60000,
            q: '貸款 800 萬元 (30年、利率 2.2% 示意)。若選擇「本金平均攤還」，首月繳款與總利息會如何？',
            options: [
              {
                id: 'opt_principal',
                title: '首月繳款高達 36,889 元，但總利息少近 30 萬元！',
                desc: '前期負擔沉重 (首月 3.68 萬)，但總利息約 265 萬 vs 本息攤還約 294 萬。',
                correct: true,
                feedback: '答對了！本金平均攤還能省近 30 萬利息，但首月負擔超過 3.6 萬，必須評估初期現金流是否充足！'
              },
              {
                id: 'opt_payment',
                title: '首月月付金跟本息攤還一樣，且利息完全沒差別',
                desc: '兩種方法只是名稱不同，每期付款和利息都相同。',
                correct: false,
                feedback: '兩者差異很大！本金平均攤還初期還款壓力大，但總利息能省下可觀金額！'
              }
            ]
          },
          {
            type: 'dti_choice',
            title: '關卡 2/3：購屋年期與負債比抉擇',
            subtitle: '20 年 vs 30 年 vs 40 年房貸',
            principal: 8000000,
            rate: 0.022,
            salary: 60000,
            q: '柴寶月薪 6 萬元，貸款 800 萬 (2.2%)。依據「月負債比 ≤ 1/3 (約 20,000 元) ~ 50% (30,000 元)」的安全防線，該如何評估？',
            options: [
              {
                id: 'y20',
                title: '選 20 年期 (月付約 41,200 元)',
                desc: '月負債比高達 68.7% 嚴重超出單人薪資負擔，風險過高！',
                correct: false,
                feedback: '20 年期月付突破 4 萬元，佔了月薪將近七成，稍微有意外開銷就可能斷頭違約！'
              },
              {
                id: 'y30',
                title: '選 30 年期 (月付約 30,400 元) 並做好收支控管',
                desc: '月負債比約 50.7%，若有伴侶雙薪或預備金，為較均衡的期數選擇。',
                correct: true,
                feedback: '正解！30 年期將月付壓在約 3 萬元，兼顧生活開銷，再搭配日後獎金提前還本，是目前最常見的做法！'
              },
              {
                id: 'y40',
                title: '選 40 年期 (月付約 25,000 元)，把錢全拿去吃喝玩樂',
                desc: '雖然月付降到 2.5 萬，但總利息高達 400 萬以上，幾乎是借一棟賠半棟！',
                correct: false,
                feedback: '40 年期雖然每個月最少，但總利息高達 400 多萬元！不能只看月付低就揮霍，利息成本極為驚人！'
              }
            ]
          },
          {
            type: 'prepay_concept',
            title: '關卡 3/3：提早還本 50 萬的威力',
            subtitle: '加速擺脫長年房貸枷鎖',
            principal: 8000000,
            rate: 0.022,
            years: 30,
            salary: 60000,
            q: '在 30 年房貸的第 3 年，柴寶將投資獲利的 50 萬元整筆提前償還房貸本金，會產生什麼效益？',
            options: [
              {
                id: 'p1',
                title: '縮減剩餘 27 年的本金，省下約 15~20 萬元的利息支出！',
                desc: '提早還款讓後續每期利息直接打折，累積省下可觀資金。',
                correct: true,
                feedback: '太聰明了！提前償還 50 萬本金，能直接讓後面 27 年的利息滾動大幅減少，省下一大筆利息！'
              },
              {
                id: 'p2',
                title: '利息完全不會少，反而需要繳交鉅額違約罰款',
                desc: '只要超過綁約期（通常1~3年），銀行都會禁止任何還本。',
                correct: false,
                feedback: '多數銀行在綁約期（通常 2~3 年）過後，都允許免違約金部分或全額提前償還本金，能大幅省息！'
              }
            ]
          }
        ];
      } else {
        // Difficulty 3: Grace period trap + rate hike shock
        stages = [
          {
            type: 'method_compare',
            title: '關卡 1/3：本金與本息的長程博弈',
            subtitle: '1000 萬大額房貸的精算',
            principal: 10000000,
            rate: 0.022,
            years: 30,
            salary: 70000,
            q: '柴寶貸款 1000 萬 (30年、2.2%)。本息攤還總利息約 368 萬，本金攤還約 331 萬。面對利息相差 37 萬元的抉擇：',
            options: [
              {
                id: 'opt1',
                title: '若初期收入充裕，選本金平均攤還可實打實省下 37 萬利息！',
                desc: '首月需繳約 46,111 元，考驗初期現金流實力。',
                correct: true,
                feedback: '答對了！若個人或家庭初期現金流充足，本金平均攤還是最高效節省利息的武器！'
              },
              {
                id: 'opt2',
                title: '選本金平均攤還後，中途不能隨時變更，一定會破產',
                desc: '本金平均攤還是違法的高利貸公式。',
                correct: false,
                feedback: '本金平均攤還是各大銀行正規合法且利息最省的攤還方式，只要衡量好初期還款能力即可！'
              }
            ]
          },
          {
            type: 'grace_trap',
            title: '關卡 2/3：寬限期的糖衣毒藥',
            subtitle: '前 3 年只還利息，第 4 年風暴來襲',
            principal: 10000000,
            rate: 0.022,
            years: 30,
            graceYears: 3,
            salary: 70000,
            q: '建商強力推薦「3 年寬限期，每月只要繳約 18,333 元利息超輕鬆！」。柴寶月薪 7 萬元。寬限期結束後（第 4 年開始）會發生什麼事？',
            options: [
              {
                id: 'gt1',
                title: '本金在寬限期一毛都沒少！第 4 年起月付金暴增至 41,050 元！',
                desc: '剩餘本金被壓縮在剩下的 27 年內攤還，月付金額直接飆漲 2.2 倍！',
                correct: true,
                feedback: '精闢透徹！寬限期只是「延後還本金」，前三年本金完全沒降，第四年開始每個月要付超過 4.1 萬元，壓力暴增！'
              },
              {
                id: 'gt2',
                title: '前三年繳的 1.8 萬都是本金，第 4 年月付金會變得更便宜',
                desc: '寬限期是政府補助的免息優惠。',
                correct: false,
                feedback: '觀念錯誤！寬限期繳的「全部都是純利息」，本金完全沒還到！寬限期結束還款金額會立刻大幅暴增！'
              }
            ]
          },
          {
            type: 'rate_hike',
            title: '關卡 3/3：升息雙重重擊',
            subtitle: '寬限期結束又遇央行升息 2 碼 (0.5%)',
            principal: 10000000,
            rate: 0.027,
            years: 30,
            salary: 70000,
            q: '承上題，第 4 年寬限期結束時，若央行升息 0.5% (利率由 2.2% 升為 2.7%)，月付金再飆破 43,800 元 (佔月薪 62.5%)！該如何應對？',
            options: [
              {
                id: 'rh1',
                title: '嚴禁把寬限期省下的錢花光，需備妥緊急預備金，或盡量縮短寬限期！',
                desc: '不盲目使用寬限期，維持健康月負債比，避免資金鏈斷裂違約。',
                correct: true,
                feedback: '太優秀了！面對升息與寬限期結束的雙重衝擊，最穩健的做法就是不輕易用滿寬限期，並保有充足的流動資金！'
              },
              {
                id: 'rh2',
                title: '只要辦理無限次轉貸換銀行，就可以一輩子只繳利息不用還本金',
                desc: '轉貸完全沒有成本與審核門檻。',
                correct: false,
                feedback: '不可行！轉貸有高額規費與手續費，且銀行會嚴格審核年齡、收入與負債比，絕不可能無限期只繳利息！'
              }
            ]
          }
        ];
      }

      function renderIntro() {
        root.innerHTML = '';
        const intro = SB.h('div', { class: 'gl-intro' },
          SB.img('shiba-wave', '柴寶', 'gl-intro-pup'),
          SB.h('h2', { class: 'gl-title' }, '還款橋梁'),
          SB.h('p', { class: 'gl-desc' }, '每個月的貸款還款就像一片片積木。選對還款方式、守住安全月負債比，幫助柴寶安全跨越貸款峽谷！'),
          SB.h('div', { class: 'gl-rule-box' },
            SB.h('div', null, '🪵 ', SB.h('b', null, '本金與利息：'), '還款包含真正累積資產的本金，與付給銀行的利息。'),
            SB.h('div', { style: 'margin-top:6px' }, '⚖️ ', SB.h('b', null, '1/3 安全防線：'), '每月總還款額不宜超過月收入 33% (1/3)。'),
            diff === 3 ? SB.h('div', { style: 'margin-top:6px' }, '⚠️ ', SB.h('b', null, '挑戰警訊：'), '小心寬限期結束與升息雙重壓力！') : null
          ),
          SB.h('button', {
            class: 'sb-btn mint block',
            style: 'margin-top:8px; max-width:320px;',
            onclick: () => startStage(0)
          }, '開始搭建橋樑 🌉')
        );
        root.append(intro);
      }

      function startStage(stageIdx) {
        currentStage = stageIdx;
        if (stageIdx >= stages.length) {
          finishGame();
          return;
        }
        renderStageView(stages[stageIdx]);
      }

      function renderStageView(st) {
        root.innerHTML = '';

        // Calculate values based on stage definition
        let pmtEq = calcEqualPaymentPlan(st.principal, st.rate, (st.years || 20) * 12);
        let pmtPrin = calcEqualPrincipalPlan(st.principal, st.rate, (st.years || 20) * 12);
        let curMode = 'equal_payment'; // 'equal_payment' or 'equal_principal'

        // Canyon Visual Container
        const canyon = SB.h('div', { class: 'gl-canyon-card' },
          SB.h('div', { class: 'gl-legend' },
            SB.h('div', { class: 'gl-legend-item' }, SB.h('span', { class: 'gl-dot p' }), '本金'),
            SB.h('div', { class: 'gl-legend-item' }, SB.h('span', { class: 'gl-dot i' }), '利息')
          ),
          SB.h('div', { class: 'gl-cliff-left' }),
          SB.h('div', { class: 'gl-cliff-right' }),
          SB.h('div', { class: 'gl-canyon-depth' }, '深邃貸款峽谷'),
          SB.h('div', { class: 'gl-bridge-track', id: 'gl-plank-track' }),
          SB.h('div', { class: 'gl-shiba-walker', id: 'gl-walker' }, SB.img('shiba-cheer', '柴寶'))
        );

        // HUD summary
        const hud = SB.h('div', { class: 'gl-hud' },
          SB.h('div', { class: 'gl-hud-cell' },
            SB.h('div', { class: 'gl-hud-lbl' }, '每月還款'),
            SB.h('div', { class: 'gl-hud-val', id: 'gl-hud-pmt' }, '$' + SB.fmt(pmtEq.monthly))
          ),
          SB.h('div', { class: 'gl-hud-cell' },
            SB.h('div', { class: 'gl-hud-lbl' }, '總利息支出'),
            SB.h('div', { class: 'gl-hud-val', id: 'gl-hud-interest' }, '$' + Math.round(pmtEq.totalInterest / 10000) + '萬')
          ),
          SB.h('div', { class: 'gl-hud-cell' },
            SB.h('div', { class: 'gl-hud-lbl' }, '月負債比 (DTI)'),
            SB.h('div', { class: 'gl-hud-val', id: 'gl-hud-dti' }, Math.round((pmtEq.monthly / st.salary) * 100) + '%')
          )
        );

        // DTI Gauge
        const dtiWrap = SB.h('div', { class: 'gl-dti-wrap' },
          SB.h('div', { class: 'gl-dti-head' },
            SB.h('span', null, '月薪 $' + SB.fmt(st.salary) + ' 收支負擔檢測'),
            SB.h('span', { id: 'gl-dti-status', style: 'color:#1F7A6F;font-weight:700;' }, '健康安全')
          ),
          SB.h('div', { class: 'gl-dti-meter' },
            SB.h('div', { class: 'gl-dti-safe-mark' }),
            SB.h('div', { class: 'gl-dti-fill', id: 'gl-dti-fill' })
          ),
          SB.h('div', { class: 'gl-dti-sub' },
            SB.h('span', null, '0%'),
            SB.h('span', { style: 'color:var(--ink, #333);font-weight:600;' }, '▲ 1/3 安全上限 (33%)'),
            SB.h('span', null, '100%')
          )
        );

        // Interactive stage question card
        const card = SB.h('div', { class: 'gl-card' });
        card.append(
          SB.h('div', { class: 'gl-stage-title' },
            SB.h('span', { class: 'tag' }, st.title),
            SB.h('span', { style: 'font-size:12px;color:var(--ink-2, #666);' }, st.subtitle)
          ),
          SB.h('div', { class: 'gl-question' }, st.q)
        );

        // If stage allows interactive toggling of repayment mode
        if (st.type === 'method_compare') {
          const toggleWrap = SB.h('div', { class: 'gl-toggle-group' },
            SB.h('button', {
              class: 'gl-toggle-btn on',
              id: 'btn-mode-eq',
              onclick: () => switchMode('equal_payment')
            }, '本息平均攤還\n(每期固定)'),
            SB.h('button', {
              class: 'gl-toggle-btn',
              id: 'btn-mode-prin',
              onclick: () => switchMode('equal_principal')
            }, '本金平均攤還\n(總利息較省)')
          );
          card.append(toggleWrap);
        }

        // Render options
        const optsContainer = SB.h('div', { class: 'gl-options' });
        let selectedOpt = null;

        st.options.forEach((opt) => {
          const btn = SB.h('button', {
            class: 'gl-opt-btn',
            onclick: () => {
              SB.$$('.gl-opt-btn', optsContainer).forEach(b => b.classList.remove('selected'));
              btn.classList.add('selected');
              selectedOpt = opt;
              if (opt.id === 'equal_principal' && st.type === 'method_compare') {
                switchMode('equal_principal');
              } else if (opt.id === 'equal_payment' && st.type === 'method_compare') {
                switchMode('equal_payment');
              }
              submitBtn.disabled = false;
            }
          },
            SB.h('div', { class: 'gl-opt-title' }, opt.title),
            SB.h('div', { class: 'gl-opt-desc' }, opt.desc)
          );
          optsContainer.append(btn);
        });
        card.append(optsContainer);

        // Feedback box
        const feedbackBox = SB.h('div', { class: 'gl-feedback', id: 'gl-fb' });
        card.append(feedbackBox);

        // Action button
        const submitBtn = SB.h('button', {
          class: 'sb-btn block',
          disabled: true,
          onclick: () => handleSubmit()
        }, '確認決策 🔨');

        card.append(SB.h('div', { class: 'gl-actions' }, submitBtn));

        root.append(canyon, hud, dtiWrap, card);

        // Initialize Planks & Walker position
        updatePlanks(curMode);
        updateDtiGauge(pmtEq.monthly, st.salary);
        updateWalker(currentStage);

        function switchMode(mode) {
          curMode = mode;
          const eqBtn = SB.$('#btn-mode-eq', root);
          const prinBtn = SB.$('#btn-mode-prin', root);
          if (eqBtn && prinBtn) {
            eqBtn.classList.toggle('on', mode === 'equal_payment');
            prinBtn.classList.toggle('on', mode === 'equal_principal');
          }

          const currentPlan = mode === 'equal_payment' ? pmtEq : pmtPrin;
          const pmtEl = SB.$('#gl-hud-pmt', root);
          const intEl = SB.$('#gl-hud-interest', root);
          const dtiEl = SB.$('#gl-hud-dti', root);

          if (pmtEl) {
            if (mode === 'equal_payment') {
              pmtEl.textContent = '$' + SB.fmt(currentPlan.monthly);
            } else {
              pmtEl.textContent = '首月 $' + SB.fmt(currentPlan.firstMonth);
            }
          }
          if (intEl) intEl.textContent = '$' + Math.round(currentPlan.totalInterest / 10000) + '萬';
          if (dtiEl) dtiEl.textContent = Math.round((currentPlan.firstMonth / st.salary) * 100) + '%';

          updateDtiGauge(currentPlan.firstMonth, st.salary);
          updatePlanks(mode);
        }

        function updatePlanks(mode) {
          const track = SB.$('#gl-plank-track', root);
          if (!track) return;
          track.innerHTML = '';
          const count = 12; // 12 sample planks across time
          for (let i = 0; i < count; i++) {
            const plank = SB.h('div', { class: 'gl-plank' });
            let pRatio = 0.5;
            let iRatio = 0.5;

            if (mode === 'equal_payment') {
              // Principal portion increases over time, interest decreases
              pRatio = 0.2 + (i / count) * 0.7;
              iRatio = 1 - pRatio;
            } else {
              // Equal principal: principal is constant, interest decreases
              pRatio = 0.6;
              iRatio = Math.max(0.1, 0.4 - (i / count) * 0.35);
            }

            const pBar = SB.h('div', { class: 'gl-plank-p', style: { height: Math.round(pRatio * 100) + '%' } });
            const iBar = SB.h('div', { class: 'gl-plank-i', style: { height: Math.round(iRatio * 100) + '%' } });
            plank.append(iBar, pBar);
            track.append(plank);
          }
        }

        function updateDtiGauge(monthlyPayment, salary) {
          const ratio = Math.min(100, Math.round((monthlyPayment / salary) * 100));
          const fill = SB.$('#gl-dti-fill', root);
          const status = SB.$('#gl-dti-status', root);
          if (fill) fill.style.width = ratio + '%';
          if (status) {
            if (ratio <= 33) {
              status.textContent = '健康安全 (≤ 1/3)';
              status.style.color = '#1F7A6F';
            } else if (ratio <= 50) {
              status.textContent = '收支警戒 (33%~50%)';
              status.style.color = '#B8860B';
            } else {
              status.textContent = '負擔超載 (> 50%)！';
              status.style.color = 'var(--chb-red, #D9322B)';
            }
          }
        }

        function updateWalker(stage) {
          const walker = SB.$('#gl-walker', root);
          if (!walker) return;
          const pct = Math.min(85, 15 + stage * 32);
          walker.style.left = pct + '%';
        }

        let answered = false;
        function handleSubmit() {
          if (!selectedOpt || answered) return;
          answered = true;

          const isOk = !!selectedOpt.correct;
          if (isOk) {
            score += 100;
            if (st.type === 'method_compare') {
              concepts['equal-principal'] = true;
              concepts['equal-payment'] = true;
            } else if (st.type === 'dti_choice') {
              concepts['debt-ratio'] = true;
            } else if (st.type === 'grace_trap' || st.type === 'rate_hike') {
              concepts['grace-period'] = true;
            }
            ctx.say(selectedOpt.feedback, 'cheer');
          } else {
            ctx.say(selectedOpt.feedback, 'oops');
          }

          feedbackBox.innerHTML = (isOk ? '🎉 <b>判斷正確！</b> ' : '💡 <b>觀念提醒：</b> ') + selectedOpt.feedback;
          feedbackBox.classList.add('show');

          submitBtn.textContent = currentStage + 1 < stages.length ? '下一關 ➡️' : '查看搭建成果 🏁';
          submitBtn.classList.add(isOk ? 'mint' : 'alt');
          submitBtn.onclick = () => {
            startStage(currentStage + 1);
          };
        }
      }

      function finishGame() {
        const stars = score >= 300 ? 3 : score >= 200 ? 2 : score >= 100 ? 1 : 0;
        let summary = '恭喜完成還款橋梁！學會區分本息與本金攤還，牢記月付金不超過月薪 1/3 的安全線，才能走得長遠穩健！';
        if (diff === 3) {
          summary = '成功跨越貸款峽谷！看透寬限期「只繳利息、延後還本」的本質，並防範未來升息風險，是真正的理財高手！';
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
