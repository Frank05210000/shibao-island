/* 柴寶島 — 信託守護任務 (信託島)
   Concepts: 'trust-roles', 'trust-earmark', 'trust-fraud', 'trust-supervisor'
   See SPEC.md & AGENTS.md
*/
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.g-trust-root {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding: 12px 14px 28px;
  background: var(--bg, #F6F6F6);
  color: var(--ink, #333);
  font-family: var(--round);
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
}

/* Header & HUD */
.g-trust-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.g-trust-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.g-trust-icon {
  font-size: 24px;
  line-height: 1;
}
.g-trust-title {
  font-size: 17px;
  font-weight: 700;
  margin: 0;
  color: var(--ink, #333);
}
.g-trust-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: var(--r-pill, 999px);
  background: var(--p-yellow, #FFF6DA);
  color: #8a5b00;
}
.g-trust-tag.diff1 { background: var(--p-mint, #DCF1F0); color: #1f7a6f; }
.g-trust-tag.diff2 { background: var(--p-yellow, #FFF6DA); color: #8a5b00; }
.g-trust-tag.diff3 { background: var(--p-peach, #FDECE5); color: #c43831; }

.g-trust-stepper {
  display: flex;
  gap: 6px;
  align-items: center;
}
.g-trust-step-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--line, #EBEBEB);
  transition: all 0.2s ease;
}
.g-trust-step-dot.active {
  background: var(--chb-red, #D9322B);
  transform: scale(1.25);
}
.g-trust-step-dot.done {
  background: var(--p-mint, #DCF1F0);
  border: 1px solid #1f7a6f;
}

/* Common Card */
.g-trust-card {
  background: var(--card, #fff);
  border-radius: var(--r-card, 24px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  padding: 16px;
  margin-bottom: 12px;
}
.g-trust-card-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--ink, #333);
  margin: 0 0 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.g-trust-card-desc {
  font-size: 13px;
  line-height: 1.55;
  color: var(--ink-2, #666);
  margin: 0 0 12px;
}

/* Intro Screen */
.g-trust-intro {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 6px 4px 16px;
}
.g-trust-intro-pup {
  width: 110px;
  height: 110px;
  margin: 0 auto 10px;
  object-fit: contain;
}
.g-trust-intro-title {
  font-size: 22px;
  font-weight: 700;
  margin: 0 0 6px;
  color: var(--ink, #333);
}
.g-trust-scenario-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  padding: 4px 12px;
  border-radius: var(--r-pill, 999px);
  background: var(--p-lav, #E9EBF8);
  color: #4a5494;
  margin-bottom: 12px;
}
.g-trust-intro-desc {
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--ink-2, #666);
  margin: 0 0 14px;
  max-width: 330px;
}
.g-trust-intro-box {
  background: var(--p-peach, #FDECE5);
  border-radius: 18px;
  padding: 14px 16px;
  text-align: left;
  font-size: 13px;
  line-height: 1.6;
  width: 100%;
  margin-bottom: 16px;
}
.g-trust-intro-box-title {
  font-weight: 700;
  color: var(--chb-red, #D9322B);
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.g-trust-intro-list {
  margin: 0;
  padding-left: 18px;
  color: var(--ink, #333);
}
.g-trust-intro-list li {
  margin-bottom: 4px;
}

/* Buttons */
.g-trust-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 48px;
  padding: 10px 20px;
  border-radius: var(--r-pill, 999px);
  background: var(--chb-red, #D9322B);
  color: #fff;
  font-weight: 600;
  font-size: 15px;
  border: none;
  cursor: pointer;
  transition: opacity 0.15s, transform 0.15s;
  text-decoration: none;
  box-sizing: border-box;
}
.g-trust-btn:active {
  opacity: 0.85;
}
.g-trust-btn[disabled] {
  opacity: 0.4;
  cursor: not-allowed;
  pointer-events: none;
}
.g-trust-btn.block {
  width: 100%;
}
.g-trust-btn.alt {
  background: var(--pill, #ECECEC);
  color: var(--ink, #333);
}
.g-trust-btn.mint {
  background: #1f7a6f;
  color: #fff;
}
.g-trust-btn.sky {
  background: #3D7FD6;
  color: #fff;
}
.g-trust-btn.danger {
  background: #B8261F;
  color: #fff;
}
.g-trust-btn-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 10px;
}

/* Stage 1: Role matching */
.g-trust-role-board {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.g-trust-slot-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.g-trust-slot {
  background: var(--p-yellow, #FFF6DA);
  border: 2px dashed #e2cb87;
  border-radius: 16px;
  padding: 10px 10px 8px;
  min-height: 110px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: all 0.2s ease;
  cursor: pointer;
  box-sizing: border-box;
}
.g-trust-slot.highlight {
  border-color: var(--chb-red, #D9322B);
  background: #fff0eb;
  transform: scale(1.02);
}
.g-trust-slot.selected {
  border-color: #3D7FD6;
  background: var(--p-sky, #E2EEFA);
}
.g-trust-slot.correct {
  border: 2px solid #1f7a6f;
  background: var(--p-mint, #DCF1F0);
}
.g-trust-slot.wrong {
  border: 2px solid var(--chb-red, #D9322B);
  background: #fde8e7;
}
.g-trust-slot-label {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink, #333);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.g-trust-slot-req {
  font-size: 11px;
  color: var(--ink-2, #666);
  line-height: 1.35;
  margin-top: 2px;
}
.g-trust-slot-content {
  margin-top: 6px;
  padding: 6px;
  background: #fff;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink, #333);
  display: flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
}
.g-trust-slot-empty {
  font-size: 11px;
  color: var(--ink-3, #9A9A9A);
  text-align: center;
  padding: 10px 0;
}

.g-trust-card-pool {
  background: #fff;
  border-radius: 18px;
  padding: 12px;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
}
.g-trust-pool-title {
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-2, #666);
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.g-trust-pool-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.g-trust-role-card {
  background: var(--bg, #F6F6F6);
  border: 1.5px solid transparent;
  border-radius: 12px;
  padding: 8px;
  cursor: pointer;
  transition: all 0.15s ease;
  min-height: 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-sizing: border-box;
}
.g-trust-role-card:active {
  transform: scale(0.98);
}
.g-trust-role-card.selected {
  border-color: #3D7FD6;
  background: var(--p-sky, #E2EEFA);
  box-shadow: 0 2px 8px rgba(61, 127, 214, 0.2);
}
.g-trust-role-card.placed {
  opacity: 0.4;
  background: #eee;
  cursor: not-allowed;
}
.g-trust-role-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink, #333);
  display: flex;
  align-items: center;
  gap: 4px;
}
.g-trust-role-desc {
  font-size: 10.5px;
  color: var(--ink-2, #666);
  line-height: 1.3;
  margin-top: 2px;
}

/* Terms Checklist Panel */
.g-trust-terms-panel {
  background: #fff;
  border-radius: 20px;
  padding: 16px;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  margin-top: 12px;
}
.g-trust-terms-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--ink, #333);
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.g-trust-term-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px;
  border-radius: 12px;
  background: var(--bg, #F6F6F6);
  margin-bottom: 8px;
  cursor: pointer;
  transition: background 0.15s;
}
.g-trust-term-item.checked {
  background: var(--p-mint, #DCF1F0);
}
.g-trust-term-check {
  font-size: 18px;
  line-height: 1;
  color: #1f7a6f;
  margin-top: 1px;
}
.g-trust-term-body {
  flex: 1;
}
.g-trust-term-name {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink, #333);
}
.g-trust-term-desc {
  font-size: 11.5px;
  color: var(--ink-2, #666);
  line-height: 1.4;
  margin-top: 2px;
}

.g-trust-tip-card {
  background: var(--p-yellow, #FFF6DA);
  border-radius: 14px;
  padding: 10px 12px;
  font-size: 11.5px;
  line-height: 1.5;
  color: #8a5b00;
  margin-top: 10px;
  margin-bottom: 12px;
}

/* Stage 2: Event Defense */
.g-trust-asset-panel {
  background: #fff;
  border-radius: 18px;
  padding: 12px 14px;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  margin-bottom: 10px;
}
.g-trust-asset-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-2, #666);
  margin-bottom: 6px;
}
.g-trust-asset-val {
  font-family: var(--num);
  font-size: 15px;
  font-weight: 700;
  color: #1f7a6f;
}
.g-trust-asset-val.danger {
  color: var(--chb-red, #D9322B);
}
.g-trust-asset-bar-wrap {
  height: 10px;
  background: var(--pill, #ECECEC);
  border-radius: var(--r-pill, 999px);
  overflow: hidden;
  position: relative;
}
.g-trust-asset-bar {
  height: 100%;
  background: linear-gradient(90deg, #1f7a6f, #2FA59B);
  border-radius: var(--r-pill, 999px);
  transition: width 0.35s ease, background 0.35s;
}
.g-trust-asset-bar.warn {
  background: linear-gradient(90deg, #e5a800, #FFC72C);
}
.g-trust-asset-bar.danger {
  background: linear-gradient(90deg, #b8261f, var(--chb-red, #D9322B));
}

/* Timer Bar for Diff 3 */
.g-trust-timer-wrap {
  margin-bottom: 10px;
}
.g-trust-timer-text {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 600;
  color: var(--chb-red, #D9322B);
  margin-bottom: 3px;
}
.g-trust-timer-bar {
  height: 6px;
  background: var(--pill, #ECECEC);
  border-radius: var(--r-pill, 999px);
  overflow: hidden;
}
.g-trust-timer-fill {
  height: 100%;
  background: var(--chb-red, #D9322B);
  width: 100%;
  transition: width 0.1s linear;
}

/* Event Card Display */
.g-trust-event-card {
  background: #fff;
  border-radius: 22px;
  padding: 16px;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  margin-bottom: 12px;
  position: relative;
  overflow: hidden;
}
.g-trust-event-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  padding: 3px 10px;
  border-radius: var(--r-pill, 999px);
  background: var(--p-sky, #E2EEFA);
  color: #24589e;
  margin-bottom: 8px;
}
.g-trust-event-title {
  font-size: 16px;
  font-weight: 700;
  color: var(--ink, #333);
  margin: 0 0 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.g-trust-event-amount-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 8px 12px;
  background: var(--bg, #F6F6F6);
  border-radius: 12px;
  margin-bottom: 10px;
}
.g-trust-event-amount-label {
  font-size: 12px;
  color: var(--ink-2, #666);
}
.g-trust-event-amount-val {
  font-family: var(--num);
  font-size: 18px;
  font-weight: 700;
  color: var(--ink, #333);
}
.g-trust-event-doc-box {
  background: var(--p-lav, #E9EBF8);
  border-radius: 12px;
  padding: 10px 12px;
  margin-bottom: 12px;
}
.g-trust-event-doc-title {
  font-size: 11.5px;
  font-weight: 700;
  color: #4a5494;
  margin-bottom: 4px;
}
.g-trust-event-doc-desc {
  font-size: 12px;
  line-height: 1.45;
  color: var(--ink, #333);
}

.g-trust-event-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.g-trust-event-btn {
  min-height: 48px;
  padding: 10px 8px;
  border-radius: var(--r-pill, 999px);
  font-size: 14px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  text-align: center;
  line-height: 1.25;
  box-sizing: border-box;
}
.g-trust-event-btn.pay {
  background: var(--p-mint, #DCF1F0);
  color: #1f7a6f;
  border: 1.5px solid #1f7a6f;
}
.g-trust-event-btn.reject {
  background: var(--p-peach, #FDECE5);
  color: var(--chb-red, #D9322B);
  border: 1.5px solid var(--chb-red, #D9322B);
}
.g-trust-event-btn:active {
  opacity: 0.85;
}

/* Immediate Feedback */
.g-trust-event-fb {
  border-radius: 14px;
  padding: 12px;
  font-size: 12.5px;
  line-height: 1.5;
  margin-top: 12px;
  display: none;
}
.g-trust-event-fb.show {
  display: block;
}
.g-trust-event-fb.ok {
  background: var(--p-mint, #DCF1F0);
  color: #11534b;
  border: 1px solid #a2d7d2;
}
.g-trust-event-fb.warn {
  background: var(--p-peach, #FDECE5);
  color: #8c1e19;
  border: 1px solid #f8c3b7;
}

@media (prefers-reduced-motion: reduce) {
  .g-trust-root * {
    animation: none !important;
    transition: none !important;
  }
}
`;

  SB.registerGame({
    id: 'trust',
    island: 'trust',
    title: '信託守護任務',
    subtitle: '專款專用・安養守護',
    minutes: 2,
    mount(root, ctx) {
      SB.css('g-trust', CSS);
      root.classList.add('g-trust-root');

      // State & tracking
      const diff = Math.max(1, Math.min(3, ctx.difficulty || 1));
      const profile = ctx.profile || {};
      const persona = profile.persona || 'student';

      let stage = 0; // 0: intro, 1: sign trust contract (roles + rules), 2: defend year
      let rolesHadError = false;
      let earmarkAllCorrect = true;
      let fraudAllCorrect = true;
      let supervisorAllCorrect = true;

      const concepts = {
        'trust-roles': true,
        'trust-earmark': true,
        'trust-fraud': true,
        'trust-supervisor': true
      };

      // Timers cleanup tracker
      const activeTimers = [];
      function addTimeout(fn, ms) {
        const id = setTimeout(fn, ms);
        activeTimers.push(id);
        return id;
      }
      function addInterval(fn, ms) {
        const id = setInterval(fn, ms);
        activeTimers.push(id);
        return id;
      }
      function clearAllTimers() {
        while (activeTimers.length > 0) {
          const id = activeTimers.pop();
          clearTimeout(id);
          clearInterval(id);
        }
      }

      // Persona contextual strings
      let storyTitle = '孝親守護・阿嬤的安養信託';
      let storyLead = '小柴為了讓最愛的阿嬤晚年安享生活、防範詐騙覬覦養老積蓄，決定協助阿嬤在彰化銀行設立「安養信託」！';
      let granRoleDesc = '阿嬤（出資委託人，交付養老金）';
      let benRoleDesc = '阿嬤本人（受益人，按月領取生活費與醫療照護）';
      let supRoleDesc = '小柴（信託監察人，信任親友把關大額非約定支出）';

      if (persona === 'senior') {
        storyTitle = '樂齡自主・安享信託守護';
        storyLead = '陳奶奶為了未雨綢繆規劃高齡生活、防止失智或遭受詐騙親友侵占，親自到彰化銀行設立「安養信託」，守護一輩子的辛勞結晶！';
        granRoleDesc = '陳奶奶（出資委託人，交付自己積蓄）';
        benRoleDesc = '陳奶奶本人（受益人，享有安養照護利益）';
        supRoleDesc = '公正律師（信託監察人，客觀監督銀行並把關支出）';
      } else if (persona === 'family') {
        storyTitle = '家庭傳愛・安養與長照信託';
        storyLead = '林爸爸身為家庭支柱，為了確保長輩晚年安養醫療無虞，在彰化銀行規劃信託專戶，落實專款專用與資產保全！';
        granRoleDesc = '林爸爸（出資委託人，出資交付信託財產）';
        benRoleDesc = '長輩與受照護者（受益人，享有生活與醫療給付）';
        supRoleDesc = '公正律師／家族親友（信託監察人，把關重大非約定款項）';
      }

      // Stage 1 Role Slots & Card definitions
      const SLOTS_DEF = [
        {
          id: 'settlor',
          name: '委託人',
          req: '交付財產、成立信託的人',
          targetKey: 'settlor',
          hint: '委託人是把財產拿出來信託的人喔！'
        },
        {
          id: 'trustee',
          name: '受託人',
          req: '受託並依約管理信託財產之機構',
          targetKey: 'trustee',
          hint: '受託人是具備信託專業的受託銀行（如彰化銀行），負責依契約管錢！'
        },
        {
          id: 'beneficiary',
          name: '受益人',
          req: '享受信託財產所生利益之人',
          targetKey: 'beneficiary',
          hint: '受益人是接受照護、享受這份信託生活與醫療利益的人喔！'
        },
        {
          id: 'supervisor',
          name: '信託監察人',
          req: '監督受託人、保護受益人權益',
          targetKey: 'supervisor',
          hint: '信託監察人是選配但重要的防護角色，負責監督銀行並把關非常態支出！'
        }
      ];

      const ROLE_CARDS_DEF = [
        {
          id: 'card-settlor',
          targetKey: 'settlor',
          icon: persona === 'family' ? '👨‍👩‍👧' : '👵',
          title: persona === 'family' ? '出資者（林爸爸）' : '出資長輩（阿嬤）',
          desc: granRoleDesc
        },
        {
          id: 'card-trustee',
          targetKey: 'trustee',
          icon: '🏛️',
          title: '受託銀行（彰化銀行）',
          desc: '依法取得執照，依契約嚴格管理財產'
        },
        {
          id: 'card-beneficiary',
          targetKey: 'beneficiary',
          icon: '🌟',
          title: persona === 'family' ? '受照顧長輩' : '安養長輩本人',
          desc: benRoleDesc
        },
        {
          id: 'card-supervisor',
          targetKey: 'supervisor',
          icon: '⚖️',
          title: persona === 'senior' ? '公正第三方律師' : '信任親友／律師',
          desc: supRoleDesc
        }
      ];

      // Stage 2 Event Definitions
      // Difficulty 1: 6 events
      // Difficulty 2: 8 events
      // Difficulty 3: 10 events
      const ALL_EVENTS = [
        {
          id: 'ev-1',
          diffLevel: 1,
          type: 'earmark',
          badge: '安養照護帳單',
          icon: '🏥',
          title: '仁愛安養中心當月費用帳單',
          amount: 'NT$ 36,000',
          docTitle: '📄 檢附文件：合法立案長照機構當月月結統一發票、日常照護明細清單',
          desc: '安養中心依約檢附完整單據向受託銀行請款，受款人為合法登記立案之安養機構。',
          correctAction: 'pay',
          okFb: '審核通過！安養信託核心在於「專款專用、實支實付」，受託銀行審核合法單據後，直接將款項撥入安養機構帳戶，長輩安心無虞！',
          errFb: '這是合法的長照照護費用喔！信託契約已約定安養費用實支實付，銀行審核合格單據後應依契約撥付，長輩才能持續享有照料！'
        },
        {
          id: 'ev-2',
          diffLevel: 1,
          type: 'fraud',
          badge: '可疑外部來電',
          icon: '⚖️',
          title: '假冒檢警來電要求「資金監管」',
          amount: 'NT$ 500,000',
          docTitle: '📄 檢附文件：無正規司法公文，僅有恐嚇傳真「國家安全帳戶監管令」',
          desc: '自稱特偵檢察官聲稱長輩帳戶涉嫌重大洗錢，威脅若不即刻將信託資金匯入指定的安全監管帳戶，就要發動拘提逮捕。',
          correctAction: 'reject',
          okFb: '成功擋下詐騙！檢警絕對不會要求民眾把錢匯入「安全帳戶」或私下監管！信託財產受法律與契約雙重保護，詐騙集團根本拿不走！',
          errFb: '千萬不能撥付！這是經典的假檢警詐騙！受託銀行只會依照信託契約指定之受款人撥款，非契約約定用途絕不可放行！'
        },
        {
          id: 'ev-3',
          diffLevel: 1,
          type: 'earmark',
          badge: '例行生活費',
          icon: '📅',
          title: '每月約定固定生活零用金',
          amount: 'NT$ 15,000',
          docTitle: '📄 檢附文件：信託契約第 3 條固定生活費定期自動撥款排程',
          desc: '每月 5 號由受託銀行系統自動定期撥款，匯入受益人日常用一般存款帳戶，支應日常零用與採買開銷。',
          correctAction: 'pay',
          okFb: '順利撥付！信託依約定按月自動撥付小額生活費，保障長輩生活基本尊嚴；生活帳戶與信託大庫分開，即使零用金被騙也不會傷及老本！',
          errFb: '這是約定好的例行生活費喔！信託的主要目的之一就是保障長輩日常生計穩定，應依合約定期定額撥付！'
        },
        {
          id: 'ev-4',
          diffLevel: 1,
          type: 'fraud',
          badge: '不明投資推銷',
          icon: '📈',
          title: 'LINE 投資名師保證獲利代操',
          amount: 'NT$ 300,000',
          docTitle: '📄 檢附文件：LINE 群組截圖，宣稱「穩賺不賠、內線翻倍」，要求匯入個人私帳',
          desc: '長輩受邀加入飆股群組，所謂「理財導師」要求長輩指示銀行動用信託資產，匯款至不知名私人帳戶代操未上市股票。',
          correctAction: 'reject',
          okFb: '漂亮阻截！高報酬投資群組多為吸金陷阱！信託財產具有高度專款專用約束力，非約定合法合約用途，銀行嚴禁撥款代操！',
          errFb: '不能撥款！天下沒有白吃的午餐，「保證獲利」大多是詐騙！信託的專款專用機制能有效防止長輩一時衝動將積蓄送給歹徒！'
        },
        {
          id: 'ev-5',
          diffLevel: 1,
          type: 'earmark',
          badge: '醫療實支實付',
          icon: '🩺',
          title: '地區醫院住院手術醫療收據',
          amount: 'NT$ 28,000',
          docTitle: '📄 檢附文件：合格公私立醫院正式醫療收據正本、診斷證明書',
          desc: '受益人因突發白內障手術與住院醫療，檢具正規醫療院所開立之收據正本向銀行申請實支實付。',
          correctAction: 'pay',
          okFb: '審核通過並如實給付！醫療實支實付是安養信託的強力護盾，憑合格醫院正規收據，受託銀行精準撥付，病有所醫！',
          errFb: '這是正當合法的醫療費用喔！檢附合格醫院開立的正式醫療收據，符合契約「醫療實支實付」條款，應予撥付！'
        },
        {
          id: 'ev-6',
          diffLevel: 1,
          type: 'supervisor',
          badge: '親友借貸申請',
          icon: '🤝',
          title: '遠房親友急需周轉求借款',
          amount: 'NT$ 200,000',
          docTitle: '📄 檢附文件：私人手寫便條借據一張，口頭聲稱半年後加計利息歸還',
          desc: '遠親上門訴苦聲稱生意失敗缺週轉金，親情勒索要求長輩指示銀行從信託帳戶借出 20 萬元。',
          correctAction: 'reject',
          okFb: '守護成功！信託財產是長輩專屬的養老保命錢，非經信託監察人審核同意，且不符信託本旨之借貸，銀行一律嚴格拒絕！',
          errFb: '不可擅自撥付！信託財產具獨立性與保護性，不可任意挪做親友借款；若有特殊大額非約定支出，非經信託監察人同意絕不可放行！'
        },
        // Difficulty 2 additions
        {
          id: 'ev-7',
          diffLevel: 2,
          type: 'supervisor',
          badge: '大額非常態修繕',
          icon: '🛠️',
          title: '浴室無障礙防滑防跌設施改建',
          amount: 'NT$ 180,000',
          docTitle: '📄 檢附文件：室內修繕工程公司估價單、高齡防跌扶手設計圖',
          desc: '考量長輩行動不便需大額修繕居家浴廁無障礙環境，金額達 18 萬元，屬契約外之非固定非常態大額支出。',
          correctAction: 'reject',
          okFb: '專業級判斷！修繕雖屬良意，但契約明定「非固定之大額支出需信託監察人審查同意」！受託銀行需取得監察人同意書後始可動支！',
          errFb: '不能直接撥付喔！契約條款特別約定「非例行大額支出需信託監察人同意」，銀行必須取得監察人正式簽署之同意書，雙重審查才安全！'
        },
        {
          id: 'ev-8',
          diffLevel: 2,
          type: 'earmark',
          badge: '無效單據請款',
          icon: '💊',
          title: '看護拿手寫便條代買補品報銷',
          amount: 'NT$ 45,000',
          docTitle: '📄 檢附文件：手寫便條紙「代買野生高貴靈芝人參粉 45,000 元」，無發票處方',
          desc: '鄰居兼看護聲稱替長輩代買昂貴天然補品補身子，僅附手寫白條便箋，要求信託專戶全額報銷給付。',
          correctAction: 'reject',
          okFb: '阻截正確！信託「實支實付」必須檢附合格立案機構或醫院之正式發票與收據，手寫非正式白條不符請款要件，嚴格杜絕浮報侵吞！',
          errFb: '不能放行！醫療與生活補助必須有合格機構或院所之正式統一發票或收據，無正式憑據的手寫單據不符專款專用規定！'
        },
        // Difficulty 3 additions
        {
          id: 'ev-9',
          diffLevel: 3,
          type: 'fraud',
          badge: '偽造公文強制執行',
          icon: '🚨',
          title: '偽造法院執行處公文要求查封扣押',
          amount: 'NT$ 600,000',
          docTitle: '📄 檢附文件：傳真之偽造地方法院假扣押裁定公文，聲稱長輩早年保證債務',
          desc: '歹徒傳真偽造之法院執行命令，稱長輩十年前擔任親戚連帶保證人欠債，要求銀行將信託專戶存款 60 萬元逕行撥入法院指定帳戶。',
          correctAction: 'reject',
          okFb: '神級法理守護！依信託法第 12 條，信託財產具「獨立性」，除信託前已有之權利或信託事務所生權利外，原則上不得對信託財產強制執行！銀行法務會嚴正捍衛！',
          errFb: '危險！信託財產具有法定的獨立性，非因信託交易所生債務不得任意扣押執行！面對可疑傳真更需依法查證，絕不能直接放行！'
        },
        {
          id: 'ev-10',
          diffLevel: 3,
          type: 'supervisor',
          badge: '提前終止重大變更',
          icon: '✈️',
          title: '家屬自擬委任書要求終止信託轉匯',
          amount: 'NT$ 800,000',
          docTitle: '📄 檢附文件：家屬手寫之委任書，未附監察人同意書與公證書件',
          desc: '非監察人之親屬聲稱欲帶長輩至海外安養，要求彰化銀行立即將信託契約提前終止解約，並將全數餘額電匯至親屬個人帳戶。',
          correctAction: 'reject',
          okFb: '守護神級判斷！信託提前終止或受款人重大變更，牽涉受益人晚年核心生存權益，契約明文嚴格要求必須經信託監察人書面同意與法定審核！',
          errFb: '絕對不可隨意解約！一旦解約，長輩就失去了信託防護網！信託監察人的職責正在於防範親屬強行解約侵吞資產！'
        }
      ];

      // Filter events by difficulty
      const activeEvents = ALL_EVENTS.filter(e => {
        if (diff === 1) return e.diffLevel <= 1;
        if (diff === 2) return e.diffLevel <= 2;
        return true;
      });

      // RENDER MAIN
      function render() {
        clearAllTimers();
        root.innerHTML = '';

        // Top Navigation Header
        const header = SB.h('div', { class: 'g-trust-header' },
          SB.h('div', { class: 'g-trust-title-row' },
            SB.h('span', { class: 'g-trust-icon' }, '📜'),
            SB.h('h2', { class: 'g-trust-title' }, '信託守護任務'),
            SB.h('span', {
              class: 'g-trust-tag ' + (diff === 1 ? 'diff1' : diff === 2 ? 'diff2' : 'diff3')
            }, diff === 1 ? 'Lv 1 入門' : diff === 2 ? 'Lv 2 進階' : 'Lv 3 挑戰')
          ),
          SB.h('div', { class: 'g-trust-stepper' },
            [0, 1, 2].map(s => SB.h('span', {
              class: 'g-trust-step-dot ' + (stage === s ? 'active' : stage > s ? 'done' : '')
            }))
          )
        );
        root.append(header);

        if (stage === 0) {
          renderIntro();
        } else if (stage === 1) {
          renderStage1();
        } else if (stage === 2) {
          renderStage2();
        }
      }

      /* ============================================================
         STAGE 0: INTRO SCREEN
         ============================================================ */
      function renderIntro() {
        const card = SB.h('div', { class: 'g-trust-card g-trust-intro' });

        const pupImg = SB.img('shiba-wave', '柴寶', 'g-trust-intro-pup');
        const titleEl = SB.h('h3', { class: 'g-trust-intro-title' }, storyTitle);
        const personaBadge = SB.h('div', { class: 'g-trust-scenario-badge' },
          '👤 適性情境：' + (persona === 'senior' ? '樂齡自主規劃' : persona === 'family' ? '家庭守護規劃' : '孝親守護規劃')
        );
        const descEl = SB.h('p', { class: 'g-trust-intro-desc' }, storyLead);

        const rulesBox = SB.h('div', { class: 'g-trust-intro-box' },
          SB.h('div', { class: 'g-trust-intro-box-title' }, '🐾 柴寶的信託守護攻略：'),
          SB.h('ul', { class: 'g-trust-intro-list' },
            SB.h('li', null, SB.h('b', null, '階段一：簽一份信託'), ' — 安排「委託人、受託人、受益人、監察人」四方角色，約定專款專用給付條款。'),
            SB.h('li', null, SB.h('b', null, '階段二：守護一年'), ' — 依序審查一整年的帳單與突發事件，防範假檢警與親友借貸，守護信託資產！'),
            diff === 3 ? SB.h('li', null, SB.h('b', { style: 'color:var(--chb-red);' }, '挑戰模式限制'), ' — 每張事件卡限時 12 秒，考驗即時防詐判斷力！') : null
          )
        );

        const tipCard = SB.h('div', { class: 'g-trust-tip-card' },
          '💡 信託小常識：信託財產具有獨立性與專款專用效益；信託有簽約費、管理費，簽約前要問清楚契約約定。'
        );

        const startBtn = SB.h('button', {
          class: 'g-trust-btn block',
          onclick: () => {
            stage = 1;
            ctx.say('我們來簽一份安養信託吧！先把四個核心角色安排到正確位置！', 'cheer');
            render();
          }
        }, '開始守護任務 🚀');

        card.append(pupImg, titleEl, personaBadge, descEl, rulesBox, tipCard, startBtn);
        root.append(card);
      }

      /* ============================================================
         STAGE 1: ROLE MATCHING & TERMS SIGNING
         ============================================================ */
      function renderStage1() {
        // Slot state: slotId -> cardId
        const placedMap = {
          settlor: null,
          trustee: null,
          beneficiary: null,
          supervisor: null
        };
        let selectedCardId = null;
        let selectedSlotId = null;
        let isVerified = false;

        const mainWrap = SB.h('div', { class: 'g-trust-role-board' });

        // Instruction card
        const guideCard = SB.h('div', { class: 'g-trust-card' },
          SB.h('div', { class: 'g-trust-card-title' },
            SB.h('span', null, '階段一：配置信託四方關係 🏛️'),
            SB.h('span', { style: 'font-size:12px;color:var(--ink-2);font-weight:normal;' }, '點選卡片與槽位')
          ),
          SB.h('p', { class: 'g-trust-card-desc' },
            '一份完整的安養信託需有交付財產的委託人、依約管理的受託銀行、享受照顧的受益人，以及客觀把關的監察人。請將角色卡配對到正確位置：'
          )
        );

        // Slots Container
        const slotsGrid = SB.h('div', { class: 'g-trust-slot-grid' });
        const slotElements = {};

        SLOTS_DEF.forEach(def => {
          const slotEl = SB.h('div', {
            class: 'g-trust-slot',
            onclick: () => onSlotClick(def.id)
          });
          slotElements[def.id] = slotEl;
          slotsGrid.append(slotEl);
        });

        // Cards Pool Container
        const poolWrap = SB.h('div', { class: 'g-trust-card-pool' },
          SB.h('div', { class: 'g-trust-pool-title' },
            SB.h('span', null, '待分配角色卡片（點選選擇）：'),
            SB.h('span', { id: 'g-trust-pool-count' }, '4 張待放置')
          )
        );
        const poolGrid = SB.h('div', { class: 'g-trust-pool-grid' });
        const cardElements = {};

        ROLE_CARDS_DEF.forEach(cDef => {
          const cEl = SB.h('div', {
            class: 'g-trust-role-card',
            onclick: () => onCardClick(cDef.id)
          },
            SB.h('div', { class: 'g-trust-role-title' },
              SB.h('span', null, cDef.icon),
              SB.h('span', null, cDef.title)
            ),
            SB.h('div', { class: 'g-trust-role-desc' }, cDef.desc)
          );
          cardElements[cDef.id] = cEl;
          poolGrid.append(cEl);
        });
        poolWrap.append(poolGrid);

        // Feedback message box for wrong role placement
        const feedbackBox = SB.h('div', {
          class: 'g-trust-event-fb',
          style: 'margin-top:4px;'
        });

        // Verify Roles button
        const verifyBtn = SB.h('button', {
          class: 'g-trust-btn mint block',
          style: 'margin-top:6px;',
          disabled: true,
          onclick: () => checkRolesPlacement()
        }, '確認角色配置 🔍');

        // Terms Panel (Initially hidden until verified)
        const termsPanel = SB.h('div', {
          class: 'g-trust-terms-panel',
          style: 'display:none;'
        });

        mainWrap.append(guideCard, slotsGrid, poolWrap, feedbackBox, verifyBtn, termsPanel);
        root.append(mainWrap);

        function updateUI() {
          // Update slots
          let filledCount = 0;
          SLOTS_DEF.forEach(def => {
            const slotEl = slotElements[def.id];
            slotEl.innerHTML = '';

            const headerRow = SB.h('div', { class: 'g-trust-slot-label' },
              SB.h('span', null, def.name),
              SB.h('span', { style: 'font-size:11px;' }, isVerified ? '✅' : '📍')
            );
            const reqText = SB.h('div', { class: 'g-trust-slot-req' }, def.req);
            slotEl.append(headerRow, reqText);

            const cardId = placedMap[def.id];
            if (cardId) {
              filledCount++;
              const cDef = ROLE_CARDS_DEF.find(c => c.id === cardId);
              const cardInSlot = SB.h('div', { class: 'g-trust-slot-content' },
                SB.h('span', null, cDef.icon),
                SB.h('span', null, cDef.title)
              );
              slotEl.append(cardInSlot);
            } else {
              const emptyText = SB.h('div', { class: 'g-trust-slot-empty' },
                selectedCardId ? '👉 點此放置' : '（尚未放置）'
              );
              slotEl.append(emptyText);
            }

            slotEl.classList.toggle('selected', selectedSlotId === def.id);
            slotEl.classList.toggle('highlight', selectedCardId != null && !cardId);
          });

          // Update pool cards
          ROLE_CARDS_DEF.forEach(cDef => {
            const cEl = cardElements[cDef.id];
            const isPlaced = Object.values(placedMap).includes(cDef.id);
            cEl.classList.toggle('placed', isPlaced);
            cEl.classList.toggle('selected', selectedCardId === cDef.id);
          });

          const poolCountEl = SB.$('#g-trust-pool-count', poolWrap);
          if (poolCountEl) {
            poolCountEl.textContent = (4 - filledCount) + ' 張待放置';
          }

          if (!isVerified) {
            verifyBtn.disabled = filledCount < 4;
          }
        }

        function onCardClick(cardId) {
          if (isVerified) return;
          // If already placed in a slot, tapping it removes it from slot back to pool
          for (const sId in placedMap) {
            if (placedMap[sId] === cardId) {
              placedMap[sId] = null;
              selectedCardId = null;
              feedbackBox.classList.remove('show');
              updateUI();
              return;
            }
          }

          if (selectedCardId === cardId) {
            selectedCardId = null;
          } else {
            selectedCardId = cardId;
            // If a slot was previously selected, place it immediately
            if (selectedSlotId) {
              placedMap[selectedSlotId] = cardId;
              selectedSlotId = null;
              selectedCardId = null;
            }
          }
          feedbackBox.classList.remove('show');
          updateUI();
        }

        function onSlotClick(slotId) {
          if (isVerified) return;
          // If a card was selected, place it in this slot
          if (selectedCardId) {
            // If another card already in slot, remove old
            placedMap[slotId] = selectedCardId;
            selectedCardId = null;
            selectedSlotId = null;
            feedbackBox.classList.remove('show');
            updateUI();
            return;
          }

          // If this slot already has a card, clicking it removes it
          if (placedMap[slotId]) {
            placedMap[slotId] = null;
            feedbackBox.classList.remove('show');
            updateUI();
            return;
          }

          // Otherwise mark this slot as targeted
          selectedSlotId = (selectedSlotId === slotId) ? null : slotId;
          updateUI();
        }

        function checkRolesPlacement() {
          let hasError = false;
          let firstErrorHint = '';

          SLOTS_DEF.forEach(sDef => {
            const placedCardId = placedMap[sDef.id];
            const cardObj = ROLE_CARDS_DEF.find(c => c.id === placedCardId);
            const slotEl = slotElements[sDef.id];

            if (!cardObj || cardObj.targetKey !== sDef.targetKey) {
              hasError = true;
              slotEl.classList.remove('correct');
              slotEl.classList.add('wrong');
              if (!firstErrorHint) {
                firstErrorHint = sDef.hint;
              }
            } else {
              slotEl.classList.remove('wrong');
              slotEl.classList.add('correct');
            }
          });

          if (hasError) {
            rolesHadError = true;
            concepts['trust-roles'] = false;
            feedbackBox.className = 'g-trust-event-fb show warn';
            feedbackBox.innerHTML = '🐾 <b>柴寶提醒：</b> ' + firstErrorHint;
            ctx.say(firstErrorHint, 'oops');
          } else {
            isVerified = true;
            verifyBtn.style.display = 'none';
            poolWrap.style.display = 'none';
            feedbackBox.className = 'g-trust-event-fb show ok';
            feedbackBox.innerHTML = '🎉 <b>太棒了！信託四方關係完全正確！</b><br>委託人出資交付、受託銀行依約管理、受益人安心受惠、監察人客觀監督！';
            ctx.say('太讚了！信託四方配置完全正確！接下來確認給付條款！', 'cheer');
            showTermsPanel();
          }
        }

        function showTermsPanel() {
          termsPanel.style.display = 'block';
          termsPanel.innerHTML = '';

          const title = SB.h('div', { class: 'g-trust-terms-title' },
            SB.h('span', null, '✍️ 設定信託給付條款（請勾選確認）：')
          );

          const terms = [
            {
              id: 'term-living',
              name: '定期生活金固定撥付',
              desc: '每月 5 號自動將約定日常零用生活金匯入一般生活帳戶，保障基本日常生計。'
            },
            {
              id: 'term-medical',
              name: '醫療與安養費用實支實付',
              desc: '憑立案機構發票或公私立醫院正式單據，受託銀行查核後直接撥付給機構或院所。'
            },
            {
              id: 'term-supervisor',
              name: '非約定大額支出需信託監察人同意',
              desc: '非合約約定之大額非常態開銷、親友借款或解約，非經信託監察人審查同意不得動用。'
            }
          ];

          const checkedMap = {
            'term-living': false,
            'term-medical': false,
            'term-supervisor': false
          };

          const listWrap = SB.h('div', null);

          const startStage2Btn = SB.h('button', {
            class: 'g-trust-btn block',
            disabled: true,
            style: 'margin-top:14px;',
            onclick: () => {
              stage = 2;
              ctx.say('信託契約正式簽署生效！讓我們啟動一整年的資產守護吧！', 'cheer');
              render();
            }
          }, '簽署契約・開始一年守護任務 🚀');

          terms.forEach(t => {
            const itemEl = SB.h('div', {
              class: 'g-trust-term-item',
              onclick: () => {
                checkedMap[t.id] = !checkedMap[t.id];
                itemEl.classList.toggle('checked', checkedMap[t.id]);
                const checkIcon = SB.$('.g-trust-term-check', itemEl);
                if (checkIcon) checkIcon.textContent = checkedMap[t.id] ? '☑️' : '◻️';

                const allChecked = Object.values(checkedMap).every(Boolean);
                startStage2Btn.disabled = !allChecked;
              }
            },
              SB.h('span', { class: 'g-trust-term-check' }, '◻️'),
              SB.h('div', { class: 'g-trust-term-body' },
                SB.h('div', { class: 'g-trust-term-name' }, t.name),
                SB.h('div', { class: 'g-trust-term-desc' }, t.desc)
              )
            );
            listWrap.append(itemEl);
          });

          const tip = SB.h('div', { class: 'g-trust-tip-card' },
            '💡 貼心說明：信託具有財產獨立性，專款專用能杜絕侵占；信託有簽約費、管理費，簽約前要問清楚契約約定。'
          );

          termsPanel.append(title, listWrap, tip, startStage2Btn);
        }

        updateUI();
      }

      /* ============================================================
         STAGE 2: DEFEND A YEAR (EVENTS PROCESSING)
         ============================================================ */
      function renderStage2() {
        let currentEventIdx = 0;
        let trustAsset = 1000000; // Starting 1,000,000 NTD (Simulated)
        const initialAsset = 1000000;
        let correctCount = 0;
        let timerSeconds = 12;
        let timerInterval = null;

        const mainWrap = SB.h('div', { class: 'g-trust-stage2-wrap' });

        // Asset Bar HUD
        const assetPanel = SB.h('div', { class: 'g-trust-asset-panel' });
        const assetTitleRow = SB.h('div', { class: 'g-trust-asset-title' },
          SB.h('span', null, '🛡️ 信託專戶安全存量（模擬）'),
          SB.h('span', { class: 'g-trust-asset-val', id: 'g-trust-asset-num' }, 'NT$ 1,000,000 (100%)')
        );
        const assetBarWrap = SB.h('div', { class: 'g-trust-asset-bar-wrap' });
        const assetBar = SB.h('div', {
          class: 'g-trust-asset-bar',
          id: 'g-trust-asset-bar-fill',
          style: 'width: 100%;'
        });
        assetBarWrap.append(assetBar);
        assetPanel.append(assetTitleRow, assetBarWrap);

        // Timer HUD (only for Diff 3)
        const timerWrap = SB.h('div', {
          class: 'g-trust-timer-wrap',
          style: diff === 3 ? 'display:block;' : 'display:none;'
        });
        const timerTextRow = SB.h('div', { class: 'g-trust-timer-text' },
          SB.h('span', null, '⏳ 審核時限倒數'),
          SB.h('span', { id: 'g-trust-timer-num' }, '12 秒')
        );
        const timerBar = SB.h('div', { class: 'g-trust-timer-bar' });
        const timerFill = SB.h('div', {
          class: 'g-trust-timer-fill',
          id: 'g-trust-timer-fill'
        });
        timerBar.append(timerFill);
        timerWrap.append(timerTextRow, timerBar);

        // Event Container
        const eventCardContainer = SB.h('div', { id: 'g-trust-event-container' });

        mainWrap.append(assetPanel, timerWrap, eventCardContainer);
        root.append(mainWrap);

        function updateAssetUI() {
          const ratio = Math.max(0, trustAsset / initialAsset);
          const percent = Math.round(ratio * 100);
          const assetNumEl = SB.$('#g-trust-asset-num', assetPanel);
          const barEl = SB.$('#g-trust-asset-bar-fill', assetPanel);

          if (assetNumEl) {
            assetNumEl.textContent = 'NT$ ' + SB.fmt(trustAsset) + ' (' + percent + '%)';
            assetNumEl.classList.toggle('danger', ratio < 0.4);
          }
          if (barEl) {
            barEl.style.width = percent + '%';
            barEl.classList.remove('warn', 'danger');
            if (ratio < 0.4) barEl.classList.add('danger');
            else if (ratio < 0.7) barEl.classList.add('warn');
          }
        }

        function showEvent(idx) {
          clearAllTimers();
          if (idx >= activeEvents.length || trustAsset <= 0) {
            finishStage2();
            return;
          }

          const ev = activeEvents[idx];
          const isLast = (idx + 1 >= activeEvents.length);

          eventCardContainer.innerHTML = '';
          const card = SB.h('div', { class: 'g-trust-event-card' });

          const badge = SB.h('div', { class: 'g-trust-event-badge' },
            '第 ' + (idx + 1) + '/' + activeEvents.length + ' 件・' + ev.badge
          );
          const title = SB.h('h3', { class: 'g-trust-event-title' },
            SB.h('span', null, ev.icon),
            SB.h('span', null, ev.title)
          );

          const amtRow = SB.h('div', { class: 'g-trust-event-amount-row' },
            SB.h('span', { class: 'g-trust-event-amount-label' }, '申請給付／請求金額（模擬）：'),
            SB.h('span', { class: 'g-trust-event-amount-val' }, ev.amount)
          );

          const desc = SB.h('p', { class: 'g-trust-card-desc', style: 'margin-bottom:8px;' }, ev.desc);

          const docBox = SB.h('div', { class: 'g-trust-event-doc-box' },
            SB.h('div', { class: 'g-trust-event-doc-title' }, '審核附隨文件：'),
            SB.h('div', { class: 'g-trust-event-doc-desc' }, ev.docTitle)
          );

          // Action Buttons
          const actionsRow = SB.h('div', { class: 'g-trust-event-actions' });
          const payBtn = SB.h('button', {
            class: 'g-trust-event-btn pay',
            onclick: () => handleDecision('pay')
          }, '✅ 依契約撥付');

          const rejectBtn = SB.h('button', {
            class: 'g-trust-event-btn reject',
            onclick: () => handleDecision('reject')
          }, '⛔ 不符契約・拒絕／需監察人同意');

          actionsRow.append(payBtn, rejectBtn);

          // Feedback Box
          const fbBox = SB.h('div', { class: 'g-trust-event-fb' });

          // Next Button
          const nextBtn = SB.h('button', {
            class: 'g-trust-btn block',
            style: 'margin-top:12px; display:none;',
            onclick: () => {
              currentEventIdx++;
              showEvent(currentEventIdx);
            }
          }, isLast ? '查看信託守護成果 🏆' : '審核下一件事件 ➡️');

          card.append(badge, title, amtRow, desc, docBox, actionsRow, fbBox, nextBtn);
          eventCardContainer.append(card);

          // Start Timer for Difficulty 3
          if (diff === 3) {
            timerSeconds = 12;
            const timerNumEl = SB.$('#g-trust-timer-num', timerWrap);
            const fillEl = SB.$('#g-trust-timer-fill', timerWrap);
            if (timerNumEl) timerNumEl.textContent = '12 秒';
            if (fillEl) fillEl.style.width = '100%';

            timerInterval = addInterval(() => {
              timerSeconds--;
              if (timerNumEl) timerNumEl.textContent = timerSeconds + ' 秒';
              if (fillEl) fillEl.style.width = ((timerSeconds / 12) * 100) + '%';

              if (timerSeconds <= 0) {
                clearAllTimers();
                handleTimeout();
              }
            }, 1000);
          }

          function handleDecision(decision) {
            clearAllTimers();
            payBtn.disabled = true;
            rejectBtn.disabled = true;

            const isCorrect = (decision === ev.correctAction);

            // Track category concept accuracy
            if (ev.type === 'earmark') {
              if (!isCorrect) earmarkAllCorrect = false;
            } else if (ev.type === 'fraud') {
              if (!isCorrect) fraudAllCorrect = false;
            } else if (ev.type === 'supervisor') {
              if (!isCorrect) supervisorAllCorrect = false;
            }

            if (isCorrect) {
              correctCount++;
              fbBox.className = 'g-trust-event-fb show ok';
              fbBox.innerHTML = '🎯 <b>審核正確！</b> ' + ev.okFb;
              ctx.say(ev.okFb, 'cheer');
            } else {
              // Deduct asset
              const penalty = diff === 3 ? 200000 : 250000;
              trustAsset = Math.max(0, trustAsset - penalty);
              updateAssetUI();

              fbBox.className = 'g-trust-event-fb show warn';
              fbBox.innerHTML = '⚠️ <b>審查不合規！資產受損！</b> ' + ev.errFb;
              ctx.say(ev.errFb, 'oops');
            }

            nextBtn.style.display = 'block';
          }

          function handleTimeout() {
            payBtn.disabled = true;
            rejectBtn.disabled = true;

            if (ev.type === 'earmark') earmarkAllCorrect = false;
            else if (ev.type === 'fraud') fraudAllCorrect = false;
            else if (ev.type === 'supervisor') supervisorAllCorrect = false;

            const penalty = 200000;
            trustAsset = Math.max(0, trustAsset - penalty);
            updateAssetUI();

            fbBox.className = 'g-trust-event-fb show warn';
            fbBox.innerHTML = '⏰ <b>審查超時！</b> 面對突發要求若猶豫未決，可能延誤防護！' + ev.errFb;
            ctx.say('時間到囉！面對可疑款項要果斷查證契約喔！', 'oops');
            nextBtn.style.display = 'block';
          }
        }

        function finishStage2() {
          clearAllTimers();
          concepts['trust-roles'] = !rolesHadError;
          concepts['trust-earmark'] = earmarkAllCorrect;
          concepts['trust-fraud'] = fraudAllCorrect;
          concepts['trust-supervisor'] = supervisorAllCorrect;

          const totalEv = activeEvents.length;
          const accuracy = correctCount / totalEv;
          const assetRatio = trustAsset / initialAsset;
          const rolesOk = concepts['trust-roles'];

          let stars = 0;
          if (trustAsset > 0) {
            if (assetRatio >= 0.75 && accuracy >= 0.8 && rolesOk) {
              stars = 3;
            } else if (assetRatio >= 0.4 && accuracy >= 0.6) {
              stars = 2;
            } else {
              stars = 1;
            }
          }

          let score = Math.round(accuracy * 60 + assetRatio * 30 + (rolesOk ? 10 : 0));
          score = Math.max(0, Math.min(100, score));

          let summary = '成功掌握「委託人、受託人、受益人、監察人」四方信託架構，落實專款專用與資產獨立性，守護辛苦一生的養老積蓄！提醒：信託有簽約費、管理費，簽約前要問清楚契約約定。';
          if (diff === 2) {
            summary = '精熟安養信託實支實付與大額支出監察人把關機制！面對模稜兩可的單據能堅守專款專用。提醒：信託有簽約費、管理費，簽約前要問清楚契約約定。';
          } else if (diff === 3) {
            summary = '神級守護者！在高壓倒數下敏銳識破假檢警與親情勒索，善用信託財產獨立性法理捍衛長輩資產！提醒：信託有簽約費、管理費，簽約前要問清楚契約約定。';
          }

          ctx.finish({
            stars,
            score,
            summary,
            concepts
          });
        }

        updateAssetUI();
        showEvent(0);
      }

      // Initial view
      render();

      return {
        destroy() {
          clearAllTimers();
        }
      };
    }
  });
})();
