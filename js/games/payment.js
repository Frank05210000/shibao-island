/* 柴寶島 — 防詐雷達 (支付港口)
   Concepts: phishing-sms, otp, fake-investment, atm-scam, safe-transfer
   See SPEC.md
*/
(function () {
  'use strict';
  const SB = window.SB;

  const CSS = `
.g-payment {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding: 12px 14px 24px;
  background: var(--bg, #F6F6F6);
  color: var(--ink, #333);
  font-family: var(--round);
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
}

/* Header & HUD */
.gp-hud {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}
.gp-title-wrap {
  display: flex;
  align-items: center;
  gap: 6px;
}
.gp-icon {
  font-size: 24px;
  line-height: 1;
}
.gp-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
  color: var(--ink, #333);
}
.gp-diff-tag {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: var(--r-pill, 999px);
  border: none;
  background: var(--p-yellow, #FFF6DA);
  color: #8a5b00;
}
.gp-stats {
  display: flex;
  align-items: center;
  gap: 10px;
}
.gp-score-badge {
  font-family: var(--num);
  font-size: 14px;
  font-weight: 700;
  background: var(--card, #fff);
  border: none;
  border-radius: var(--r-pill, 999px);
  padding: 3px 10px;
  color: var(--chb-red, #D9322B);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
}
.gp-hearts {
  font-size: 16px;
  letter-spacing: 2px;
}

/* Timer bar */
.gp-timer-wrap {
  margin-bottom: 12px;
}
.gp-timer-meta {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 500;
  margin-bottom: 3px;
  color: var(--ink-2, #666);
}
.gp-timer-track {
  height: 8px;
  background: var(--pill, #ECECEC);
  border-radius: var(--r-pill, 999px);
  border: none;
  overflow: hidden;
}
.gp-timer-fill {
  height: 100%;
  background: var(--chb-yellow, #FFC72C);
  transition: width 0.1s linear;
  border-radius: var(--r-pill, 999px);
}
.gp-timer-fill.urgent {
  background: var(--chb-red, #D9322B);
  animation: gpPulse 0.5s infinite alternate;
}
@keyframes gpPulse {
  from { opacity: 0.7; }
  to { opacity: 1; }
}

/* Card stage area */
.gp-arena {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 320px;
  margin-bottom: 12px;
  perspective: 1000px;
}

/* Swipeable / Touchable Card */
.gp-card {
  position: relative;
  width: 100%;
  max-width: 360px;
  background: var(--card, #fff);
  border: none;
  border-radius: var(--r-card, 24px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  padding: 18px;
  box-sizing: border-box;
  touch-action: pan-y;
  cursor: grab;
  transition: transform 0.1s ease, box-shadow 0.1s ease;
}
.gp-card.dragging {
  cursor: grabbing;
  box-shadow: 0 12px 30px rgba(0,0,0,0.15);
}

/* Card Header */
.gp-card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--line, #EBEBEB);
}
.gp-app-icon {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  border: none;
  flex: none;
}
.gp-app-icon.sms { background: #5cc58a; color: #fff; }
.gp-app-icon.line { background: #06c755; color: #fff; }
.gp-app-icon.push { background: var(--chb-yellow, #FFC72C); color: var(--ink, #333); }
.gp-app-icon.gov { background: #4fb6e3; color: #fff; }

.gp-card-meta {
  flex: 1;
  min-width: 0;
}
.gp-card-sender {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink, #333);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.gp-card-time {
  font-size: 11px;
  color: var(--ink-3, #9A9A9A);
  font-weight: 400;
}

/* Card Content Bubble */
.gp-card-body {
  font-size: 14px;
  line-height: 1.6;
  font-weight: 400;
  color: var(--ink, #333);
  word-break: break-all;
}
.gp-card-url {
  display: inline-block;
  color: #1e70bf;
  text-decoration: underline;
  margin-top: 4px;
  font-family: var(--num);
  font-size: 13px;
}

/* Swipe Stamp Indicators */
.gp-stamp {
  position: absolute;
  top: 14px;
  padding: 4px 12px;
  border-radius: 8px;
  font-size: 18px;
  font-weight: 700;
  border: 2px solid;
  opacity: 0;
  transform: rotate(-12deg) scale(0.8);
  pointer-events: none;
  transition: opacity 0.1s ease;
  z-index: 10;
}
.gp-stamp.scam {
  right: 14px;
  color: var(--chb-red, #D9322B);
  border-color: var(--chb-red, #D9322B);
  transform: rotate(14deg) scale(0.9);
}
.gp-stamp.safe {
  left: 14px;
  color: #1F7A6F;
  border-color: #1F7A6F;
  transform: rotate(-14deg) scale(0.9);
}

/* Buttons for Tapping */
.gp-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 4px;
}
.gp-btn-scam {
  background: var(--p-peach, #FDECE5);
  color: var(--chb-red, #D9322B);
  border: none;
  border-radius: var(--r-pill, 999px);
  min-height: 52px;
  font-size: 15px;
  font-weight: 600;
  box-shadow: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: opacity 0.15s;
}
.gp-btn-scam:active {
  opacity: .8;
}
.gp-btn-safe {
  background: var(--p-mint, #DCF1F0);
  color: #1F7A6F;
  border: none;
  border-radius: var(--r-pill, 999px);
  min-height: 52px;
  font-size: 15px;
  font-weight: 600;
  box-shadow: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: opacity 0.15s;
}
.gp-btn-safe:active {
  opacity: .8;
}

/* Explanation Modal / Popup */
.gp-feedback-modal {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.4);
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 16px;
  z-index: 50;
  animation: gpFadeIn 0.2s ease;
}
@keyframes gpFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
.gp-fb-card {
  width: 100%;
  background: var(--card, #fff);
  border: none;
  border-radius: var(--r-card, 24px);
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  padding: 18px;
  text-align: left;
  animation: gpPop 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes gpPop {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
.gp-fb-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.gp-fb-title.correct { color: #1F7A6F; }
.gp-fb-title.wrong { color: var(--chb-red, #D9322B); }

.gp-fb-clue {
  background: var(--p-yellow, #FFF6DA);
  border: none;
  border-radius: 14px;
  padding: 10px 12px;
  font-size: 13px;
  line-height: 1.5;
  font-weight: 500;
  color: var(--ink, #333);
  margin-bottom: 10px;
}
.gp-fb-callout {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--cbc, #0a6e5c);
  margin-bottom: 12px;
}
.gp-fb-next-btn {
  width: 100%;
}

/* Intro & Outro */
.gp-intro-box {
  background: var(--card, #fff);
  border: none;
  border-radius: var(--r-card, 24px);
  padding: 18px;
  box-shadow: var(--shadow-float, 0 4px 20px rgba(0,0,0,.08));
  text-align: center;
  margin-bottom: 16px;
}
.gp-intro-pup {
  width: 110px;
  height: 110px;
  margin: 0 auto 10px;
  object-fit: contain;
}
.gp-intro-desc {
  font-size: 13px;
  line-height: 1.6;
  color: var(--ink-2, #666);
  font-weight: 400;
  margin-bottom: 14px;
}
.gp-tips-list {
  text-align: left;
  background: var(--pill, #ECECEC);
  border: none;
  border-radius: 16px;
  padding: 12px 16px;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ink, #333);
  margin-bottom: 14px;
}
.gp-tips-list b {
  color: var(--chb-red, #D9322B);
  font-weight: 600;
}

/* Shaking animation when heart lost */
@keyframes gpShake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-8px); }
  40%, 80% { transform: translateX(8px); }
}
.gp-shake {
  animation: gpShake 0.4s ease;
}
`;

  // 16 curated realistic cards for Taiwanese banking & social scenarios
  const ALL_CARDS = [
    {
      id: 'sms-bank-1',
      app: 'sms',
      icon: '💬',
      sender: '【彰化銀行】',
      time: '14:28',
      text: '親愛的客戶您好，您的網銀帳戶偵測到異常IP嘗試登入，請立即於24小時內點擊驗證身分，逾期將暫停網銀轉帳功能：',
      url: 'https://chb-bank.top/login',
      isScam: true,
      diffMin: 1,
      concept: 'phishing-sms',
      clue: '假冒銀行緊急停權威脅！網域結尾是 .top，不是銀行官方網址。銀行絕不會透過簡訊要你點連結輸入帳號密碼！'
    },
    {
      id: 'push-bank-safe',
      app: 'push',
      icon: '彰',
      sender: '【彰化銀行 e財寶】App 推播',
      time: '12:05',
      text: '入帳通知：您的活儲帳戶 (末五碼 56789) 於 11/21 12:04 跨行轉入新臺幣 1,500 元。轉出人：王*明。如需明細請至 e財寶 App 查詢。',
      url: '',
      isScam: false,
      diffMin: 1,
      concept: 'safe-transfer',
      clue: '官方 App 正規推播！純入帳訊息告知，完全沒有附帶外部超連結，也沒有索取任何帳密或個資。'
    },
    {
      id: 'atm-scam-1',
      app: 'sms',
      icon: '💬',
      sender: '博客來客服中心',
      time: '19:42',
      text: '因新進實習生操作錯誤，將您的購書訂單誤設為「批發經銷商連續12期重複扣款」，今晚12點將自動扣款。請即刻前往就近 ATM 依客服指示操作「解除自動分期設定」。',
      url: '',
      isScam: true,
      diffMin: 1,
      concept: 'atm-scam',
      clue: '經典解除分期詐騙！ATM 只有「提款」與「轉帳」功能，絕對「無法解除分期扣款或身分設定」！聽到「解除設定」請直接掛斷並撥打 165。'
    },
    {
      id: 'fake-invest-1',
      app: 'line',
      icon: '🟢',
      sender: 'LINE 群組：台股內部籌碼飆股特快車',
      time: '09:15',
      text: '張老師親自帶盤！主力內線飆股，保證每週穩賺 25%、100% 保本無風險！名額僅剩最後 3 位，立刻加助教私訊領取今日明牌翻倍！',
      url: '',
      isScam: true,
      diffMin: 1,
      concept: 'fake-investment',
      clue: '假投資群組！任何宣稱「保證獲利」、「穩賺不賠」、「高額暴利」的投資絕對是詐騙！合法投資必定有風險。'
    },
    {
      id: 'otp-scam-1',
      app: 'sms',
      icon: '💬',
      sender: '全聯好康福利中心',
      time: '16:30',
      text: '恭喜您幸運抽中最新 iPhone 16 Pro！請將您手機稍後收到的 6 位數簡訊認證碼截圖提供給線上客服，我們將立即為您安排獎品寄送登記。',
      url: '',
      isScam: true,
      diffMin: 1,
      concept: 'otp',
      clue: '騙取 OTP 驗證碼！驗證碼等同於你的交易密碼或電子簽章，任何人索取 OTP（即使自稱客服或熟人）都絕對不能提供！'
    },
    {
      id: 'phishing-bank-subtle',
      app: 'sms',
      icon: '💬',
      sender: '【彰化銀行】',
      time: '10:18',
      text: '您的數位帳戶安全性安控憑證即將到期，為避免影響跨行轉帳與網路交易權限，請點擊綁定最新安控憑證：',
      url: 'https://www.chb-bank.co/verify',
      isScam: true,
      diffMin: 2,
      concept: 'phishing-sms',
      clue: '高仿網址陷阱！網址看似有 chb-bank，但網域結尾是 .co 而非台灣官方的 .com.tw。偽冒網頁會側錄你的身分證字號與網銀密碼！'
    },
    {
      id: 'otp-scam-apple',
      app: 'sms',
      icon: '💬',
      sender: 'Apple 官方支援中心',
      time: '11:45',
      text: '【Apple Support】系統偵測到您的 Apple ID 有一筆 NT$ 4,890 異常扣款。若非本人操作，請點擊連結並輸入收到的「取消交易授權碼」以撤銷款項：',
      url: 'https://apple-cancel-tw.com/auth',
      isScam: true,
      diffMin: 2,
      concept: 'otp',
      clue: '偽冒官方撤銷交易騙取 OTP！取消刷卡根本不需要提供授權碼。在假網站輸入的「授權碼」實際上會直接讓歹徒盜刷授權成功！'
    },
    {
      id: 'water-safe',
      app: 'sms',
      icon: '💬',
      sender: '【台灣自來水公司】',
      time: '15:10',
      text: '台水通知：您 11 月份水費新台幣 460 元已由您指定之彰化銀行帳戶自動轉帳代繳成功，感謝您的繳納。本簡訊僅供備查，無須任何操作。',
      url: '',
      isScam: false,
      diffMin: 2,
      concept: 'safe-transfer',
      clue: '正常的公共事業定期自動扣繳通知！內容明確僅供查照備查，沒有任何外部不明超連結，也無要求輸入個資。'
    },
    {
      id: 'atm-prosecutor',
      app: 'sms',
      icon: '🏛️',
      sender: '高等檢察署 監管科',
      time: '13:50',
      text: '【法務部地檢署傳票公文】台端名下金融帳戶涉嫌重大洗錢刑案，請於今日 16:00 前攜帶提款卡至金融機構操作，將資金匯入「國家指定安全監管公證帳戶」清查，未到案者將依法拘提。',
      url: '',
      isScam: true,
      diffMin: 2,
      concept: 'atm-scam',
      clue: '假檢警公文詐騙！檢察官、法官、警察絕不會用簡訊傳票通知，更絕對沒有所謂「安全監管帳戶」！公家機關絕不接受將款項轉入私人帳號。'
    },
    {
      id: 'etc-scam',
      app: 'sms',
      icon: '💬',
      sender: '【遠通電收 ETC】',
      time: '08:40',
      text: '通行費欠費通知：您的車輛有一筆國道通行費 NT$ 65 元即將逾期，逾期將加徵 300 元罰鍰。請點擊線上補繳：',
      url: 'https://etc-fetc.vip/pay',
      isScam: true,
      diffMin: 2,
      concept: 'phishing-sms',
      clue: 'ETC 釣魚簡訊！遠通電收官方網址為 fetc.net，而非 .vip 等可疑海外網域名稱。詐騙利用低額欠費誘騙你輸入信用卡號進行海外盜刷！'
    },
    {
      id: 'bank-login-safe',
      app: 'sms',
      icon: '💬',
      sender: '【彰化銀行】',
      time: '17:02',
      text: '彰銀提醒：您於 11/21 17:00 登入 e財寶 網路銀行。如非您本人操作，請速電洽本行客服專線（請查官網或卡片背面號碼）。本行絕不會以簡訊要求登入帳密。',
      url: '',
      isScam: false,
      diffMin: 2,
      concept: 'safe-transfer',
      clue: '銀行官方安全登入提醒！純通知性質，主動提醒「不會以簡訊要求登入帳密」，並提供真實的市話客服專線。'
    },
    {
      id: 'bank-otp-safe',
      app: 'sms',
      icon: '💬',
      sender: '【彰化銀行】',
      time: '14:55',
      text: '您正在進行線上約定轉帳交易，動態認證密碼(OTP)為【739104】，有效時間3分鐘。請確認轉出金額。提醒：行員絕不會向您索取此代碼！',
      url: '',
      isScam: false,
      diffMin: 3,
      concept: 'otp',
      clue: '真實且合法的銀行交易 OTP！這是你在轉帳時由銀行系統發出的單向保護碼，簡訊中明確標註防詐提醒「行員絕不會向您索取代碼」。'
    },
    {
      id: 'tcat-scam-tricky',
      app: 'sms',
      icon: '📦',
      sender: '【黑貓宅急便】',
      time: '11:15',
      text: '您的國際包裹因寄件地址填寫不完整導致派送失敗，請於24小時內點擊補正地址並補繳 15 元改派工本費：',
      url: 'https://t-cat-delivery.com.tw.track-post.cc/update',
      isScam: true,
      diffMin: 3,
      concept: 'phishing-sms',
      clue: '子網域障眼法！網址前段故意加上 t-cat-delivery.com.tw，但真正的主網域是尾部的 track-post.cc！黑貓等物流業者絕不會用簡訊要求線上補繳運費。'
    },
    {
      id: 'friend-pig-kill',
      app: 'line',
      icon: '🟢',
      sender: 'LINE 好友私訊：高中死黨小志',
      time: '21:10',
      text: '嗨兄弟！我最近在做一家新加坡合規加密貨幣量化跟單平台，每月固定派發 12% 利息，我已經出金好幾次了！現在內部名額優惠，你要不要放個 5 萬試試看？',
      url: '',
      isScam: true,
      diffMin: 3,
      concept: 'fake-investment',
      clue: '猜猜我是誰 / 好友帳號遭盜用的殺豬盤陷阱！即使是認識的親友帳號，只要突然提及借錢、高利投資或虛擬幣跟單，務必親自電話回撥求證！'
    },
    {
      id: 'gov-fuel-safe',
      app: 'sms',
      icon: '🏛️',
      sender: '【交通部公路局】',
      time: '10:00',
      text: '【監理服務通知】您有一筆汽機車燃料使用費繳納通知書已寄發，請於期限內繳納。如欲線上查繳，請至交通部監理服務網官方網站 (https://www.mvdis.gov.tw) 辦理。',
      url: 'https://www.mvdis.gov.tw',
      isScam: false,
      diffMin: 3,
      concept: 'safe-transfer',
      clue: '真正的政府官方通知！政府機關網域名稱必定為「.gov.tw」，且未要求提供信用卡或金融卡號密碼。'
    },
    {
      id: 'telecom-points-scam',
      app: 'sms',
      icon: '💬',
      sender: '【中華電信】',
      time: '16:20',
      text: '親愛的會員您好，您的電信會員積分 15,800 點將於今晚 24:00 到期清空！請立即點擊專屬兌換商城換取 Dyson 吹風機或禮券：',
      url: 'https://cht-points-vip.com/redeem',
      isScam: true,
      diffMin: 3,
      concept: 'phishing-sms',
      clue: '偽冒電信積分兌換詐騙！中華電信官方網域為 cht.com.tw，絕非 .com 等外部個人網址。點進去會誘騙你刷卡輸入卡號或外洩個資！'
    }
  ];

  SB.registerGame({
    id: 'payment',
    island: 'payment',
    title: '防詐雷達',
    subtitle: '判斷生活訊息是安全還是詐騙，練就火眼金睛！',
    minutes: 2,
    mount(root, ctx) {
      SB.css('g-payment', CSS);
      root.classList.add('g-payment');

      const difficulty = ctx.difficulty || 1;
      let state = 'intro'; // 'intro' | 'play' | 'feedback' | 'ended'
      let score = 0;
      let hearts = 3;
      let currentIdx = 0;

      // Tracking concepts
      const concepts = {
        'phishing-sms': false,
        'otp': false,
        'fake-investment': false,
        'atm-scam': false,
        'safe-transfer': false
      };
      const conceptStats = {
        'phishing-sms': { total: 0, ok: 0 },
        'otp': { total: 0, ok: 0 },
        'fake-investment': { total: 0, ok: 0 },
        'atm-scam': { total: 0, ok: 0 },
        'safe-transfer': { total: 0, ok: 0 }
      };

      // Difficulty tuning
      // Diff 1: 8 cards, 16 seconds timer
      // Diff 2: 10 cards, 10 seconds timer
      // Diff 3: 12 cards, 6 seconds timer
      const cardCount = difficulty === 1 ? 8 : difficulty === 2 ? 10 : 12;
      const turnTimeLimit = difficulty === 1 ? 16 : difficulty === 2 ? 10 : 6;

      // Filter cards pool according to difficulty
      let pool = ALL_CARDS.filter((c) => c.diffMin <= difficulty);
      // Shuffle cards
      pool.sort(() => Math.random() - 0.5);
      const cards = pool.slice(0, cardCount);

      let timerId = null;
      let timeLeft = turnTimeLimit;

      function stopTimer() {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
      }

      function startTimer() {
        stopTimer();
        timeLeft = turnTimeLimit;
        updateTimerUI();
        timerId = setInterval(() => {
          timeLeft -= 0.1;
          if (timeLeft <= 0) {
            timeLeft = 0;
            stopTimer();
            onTimeout();
          }
          updateTimerUI();
        }, 100);
      }

      function updateTimerUI() {
        const fill = SB.$('.gp-timer-fill', root);
        const text = SB.$('.gp-timer-sec', root);
        if (!fill || !text) return;
        const pct = Math.max(0, Math.min(100, (timeLeft / turnTimeLimit) * 100));
        fill.style.width = pct + '%';
        text.textContent = Math.ceil(timeLeft) + 's';
        if (timeLeft <= 3) fill.classList.add('urgent');
        else fill.classList.remove('urgent');
      }

      function render() {
        root.innerHTML = '';
        if (state === 'intro') {
          renderIntro();
        } else if (state === 'play' || state === 'feedback') {
          renderArena();
        }
      }

      // ==========================================
      // Intro Screen
      // ==========================================
      function renderIntro() {
        const diffText = difficulty === 1 ? 'Lv1 入門雷達' : difficulty === 2 ? 'Lv2 進階防詐' : 'Lv3 極限雷達';
        const timerText = `${turnTimeLimit} 秒/題`;

        const box = SB.h('div', { class: 'gp-intro-box' },
          SB.img('shiba-wave', '柴寶', 'gp-intro-pup'),
          SB.h('h3', { class: 'sb-h' }, '防詐雷達啟動！'),
          SB.h('p', { class: 'gp-intro-desc' },
            '每天我們都會收到許多簡訊、LINE 訊息與推播，裡面可能藏著險惡的釣魚陷阱！你有信心守護你的資產嗎？'),
          SB.h('div', { class: 'gp-tips-list' },
            SB.h('b', null, '🛡️ 防詐三大守則：'),
            SB.h('div', { html: '1. <b>不點不明連結</b>：認明銀行官方網址 (.com.tw) 與政府網址 (.gov.tw)。' }),
            SB.h('div', { html: '2. <b>不給任何 OTP</b>：動態密碼就是付款密碼，任何人要都不能給！' }),
            SB.h('div', { html: '3. <b>不聽信解除分期</b>：ATM 只有提款與轉帳，無解除設定功能。' }),
            SB.h('div', null, '4. 共有 3 顆愛心 ❤️，每題限時 ', SB.h('b', null, timerText), '！遇可疑速撥 ', SB.h('b', null, '165'), '！')));

        const actions = SB.h('div', { style: 'margin-top:auto;' },
          SB.h('button', {
            class: 'sb-btn mint block',
            onclick: () => {
              state = 'play';
              ctx.say('雷達偵測中！注意看訊息內容與網址細節喔！', 'think');
              render();
              startTimer();
            }
          }, `開始防詐檢驗 (${diffText}) ➔`));

        root.append(box, actions);
      }

      // ==========================================
      // Arena & Gameplay Screen
      // ==========================================
      function renderArena() {
        const cardData = cards[currentIdx];
        const diffText = difficulty === 1 ? 'Lv1' : difficulty === 2 ? 'Lv2' : 'Lv3';

        // HUD
        const heartsStr = '❤️'.repeat(Math.max(0, hearts)) + '🖤'.repeat(Math.max(0, 3 - hearts));
        const hud = SB.h('div', { class: 'gp-hud' },
          SB.h('div', { class: 'gp-title-wrap' },
            SB.h('span', { class: 'gp-icon' }, '⚓'),
            SB.h('h2', { class: 'gp-title' }, '防詐雷達'),
            SB.h('span', { class: 'gp-diff-tag' }, diffText)),
          SB.h('div', { class: 'gp-stats' },
            SB.h('span', { class: 'gp-score-badge' }, `${score} 分`),
            SB.h('span', { class: 'gp-hearts' }, heartsStr)));

        // Timer bar
        const timerWrap = SB.h('div', { class: 'gp-timer-wrap' },
          SB.h('div', { class: 'gp-timer-meta' },
            SB.h('span', null, `第 ${currentIdx + 1} / ${cards.length} 則通知`),
            SB.h('span', { class: 'gp-timer-sec' }, `${Math.ceil(timeLeft)}s`)),
          SB.h('div', { class: 'gp-timer-track' },
            SB.h('div', { class: 'gp-timer-fill', style: { width: '100%' } })));

        // Arena center
        const arena = SB.h('div', { class: 'gp-arena' });

        // Card Element
        const cardEl = SB.h('div', { class: 'gp-card', id: 'active-card' },
          SB.h('div', { class: 'gp-stamp scam' }, '🚨 詐騙'),
          SB.h('div', { class: 'gp-stamp safe' }, '✅ 安全'),
          SB.h('div', { class: 'gp-card-header' },
            SB.h('div', { class: 'gp-app-icon ' + cardData.app }, cardData.icon),
            SB.h('div', { class: 'gp-card-meta' },
              SB.h('div', { class: 'gp-card-sender' }, cardData.sender),
              SB.h('div', { class: 'gp-card-time' }, cardData.time))),
          SB.h('div', { class: 'gp-card-body' },
            cardData.text,
            cardData.url ? SB.h('div', { class: 'gp-card-url' }, cardData.url) : null));

        // Setup Drag / Swipe interaction
        setupCardSwipe(cardEl);

        arena.append(cardEl);

        // Buttons for Action
        const actions = SB.h('div', { class: 'gp-actions' },
          SB.h('button', {
            class: 'gp-btn-scam',
            onclick: () => handleJudge(true)
          }, '🚨 這是詐騙'),
          SB.h('button', {
            class: 'gp-btn-safe',
            onclick: () => handleJudge(false)
          }, '✅ 安全無虞'));

        root.append(hud, timerWrap, arena, actions);
        updateTimerUI();
      }

      function setupCardSwipe(cardEl) {
        let isDown = false;
        let startX = 0;
        let startY = 0;
        let curX = 0;

        const scamStamp = SB.$('.gp-stamp.scam', cardEl);
        const safeStamp = SB.$('.gp-stamp.safe', cardEl);

        function onPointerDown(e) {
          if (state !== 'play') return;
          isDown = true;
          startX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
          startY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
          cardEl.classList.add('dragging');
        }

        function onPointerMove(e) {
          if (!isDown || state !== 'play') return;
          const x = e.clientX || (e.touches && e.touches[0].clientX) || 0;
          const dx = x - startX;
          curX = dx;
          const rot = dx * 0.08;
          cardEl.style.transform = `translateX(${dx}px) rotate(${rot}deg)`;

          // Show stamps
          if (dx < -30) {
            scamStamp.style.opacity = Math.min(1, (-dx - 30) / 60);
            safeStamp.style.opacity = 0;
          } else if (dx > 30) {
            safeStamp.style.opacity = Math.min(1, (dx - 30) / 60);
            scamStamp.style.opacity = 0;
          } else {
            scamStamp.style.opacity = 0;
            safeStamp.style.opacity = 0;
          }
        }

        function onPointerUp() {
          if (!isDown) return;
          isDown = false;
          cardEl.classList.remove('dragging');
          cardEl.style.transform = '';
          scamStamp.style.opacity = 0;
          safeStamp.style.opacity = 0;

          if (curX < -70) {
            handleJudge(true); // Judged as SCAM
          } else if (curX > 70) {
            handleJudge(false); // Judged as SAFE
          }
          curX = 0;
        }

        cardEl.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);

        // Store unbinders on element
        cardEl._cleanupSwipe = () => {
          cardEl.removeEventListener('pointerdown', onPointerDown);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', onPointerUp);
        };
      }

      function onTimeout() {
        if (state !== 'play') return;
        hearts--;
        const cardData = cards[currentIdx];
        conceptStats[cardData.concept].total++;

        ctx.say('時間到！遇到訊息要冷靜快辨，有疑慮立刻撥 165 查證！', 'oops');
        showFeedback(false, true);
      }

      function handleJudge(playerSaidScam) {
        if (state !== 'play') return;
        stopTimer();

        const cardData = cards[currentIdx];
        const isCorrect = (playerSaidScam === cardData.isScam);

        conceptStats[cardData.concept].total++;
        if (isCorrect) {
          conceptStats[cardData.concept].ok++;
          // Base 100 + speed bonus up to 50
          const timeBonus = Math.round((timeLeft / turnTimeLimit) * 50);
          score += (100 + timeBonus);
          ctx.say('判斷太精準了！識詐達人就是你！', 'cheer');
        } else {
          hearts--;
          ctx.say('哎呀！落入詐騙陷阱了，快看關鍵解析！', 'oops');
        }

        showFeedback(isCorrect, false);
      }

      function showFeedback(isCorrect, isTimeout) {
        state = 'feedback';
        const cardData = cards[currentIdx];
        const arena = SB.$('.gp-arena', root);
        if (!arena) return;

        // Shake arena if wrong
        if (!isCorrect || isTimeout) {
          root.classList.add('gp-shake');
          setTimeout(() => root.classList.remove('gp-shake'), 450);
        }

        // Create feedback overlay inside arena
        const modal = SB.h('div', { class: 'gp-feedback-modal' },
          SB.h('div', { class: 'gp-fb-card' },
            SB.h('h4', { class: 'gp-fb-title ' + (isCorrect ? 'correct' : 'wrong') },
              isCorrect ? '🎉 判斷正確！' : isTimeout ? '⏰ 時間截止！' : '⚠️ 判斷失誤！',
              SB.h('span', { style: 'font-size:12px;color:var(--ink-2,#666);font-weight:400;margin-left:auto;' },
                `真相：${cardData.isScam ? '【🚨 詐騙訊息】' : '【✅ 安全通知】'}`)),
            SB.h('div', { class: 'gp-fb-clue' },
              SB.h('b', null, '🔍 關鍵破綻與說明：'),
              SB.h('div', { style: 'margin-top:4px;' }, cardData.clue)),
            SB.h('div', { class: 'gp-fb-callout' },
              '☎️ 提醒：遇到可疑簡訊或電話，立即撥打 165 反詐騙專線求證！'),
            SB.h('button', {
              class: 'sb-btn gp-fb-next-btn',
              onclick: () => nextCard()
            }, (currentIdx + 1 >= cards.length || hearts <= 0) ? '查看防詐成績 ➔' : '下一則訊息 ➔')));

        arena.append(modal);
      }

      function nextCard() {
        const activeCard = SB.$('#active-card', root);
        if (activeCard && activeCard._cleanupSwipe) {
          activeCard._cleanupSwipe();
        }

        currentIdx++;
        if (hearts <= 0 || currentIdx >= cards.length) {
          finishGame();
        } else {
          state = 'play';
          render();
          startTimer();
        }
      }

      function finishGame() {
        stopTimer();
        state = 'ended';

        // Evaluate concepts
        Object.keys(concepts).forEach((k) => {
          const s = conceptStats[k];
          concepts[k] = s.total > 0 ? (s.ok / s.total >= 0.5) : true;
        });

        // Add heart bonus
        score += Math.max(0, hearts) * 80;

        // Calculate stars
        const totalCards = cards.length;
        const correctCount = Object.values(conceptStats).reduce((acc, c) => acc + c.ok, 0);
        const accuracy = totalCards > 0 ? correctCount / totalCards : 0;

        let stars = 0;
        if (hearts > 0) {
          if (accuracy >= 0.8) stars = 3;
          else if (accuracy >= 0.6) stars = 2;
          else stars = 1;
        } else {
          stars = accuracy >= 0.5 ? 1 : 0;
        }

        let summary = '精準識破釣魚簡訊與高仿網址，守住 OTP 密碼，牢記 165 反詐諮詢專線！';
        if (stars === 3) {
          summary = '防詐火眼金睛！完美識破各種高仿網址、假檢警與解除分期陷阱，不洩漏任何 OTP，是名副其實的防詐守護神！';
        } else if (stars === 0) {
          summary = '小心！生活中的假投資、假解除分期與釣魚網址花樣百出，多留意網域結尾與官方管道，有疑慮速撥 165！';
        }

        ctx.finish({
          stars,
          score,
          summary,
          concepts
        });
      }

      // Initial render
      render();

      return {
        destroy() {
          stopTimer();
          const activeCard = SB.$('#active-card', root);
          if (activeCard && activeCard._cleanupSwipe) {
            activeCard._cleanupSwipe();
          }
        }
      };
    }
  });
})();
