> **[ARCHIVED / SUPERSEDED]** 本文件為早期離線前端原型（6 島、禁 ES Modules、禁 fetch）的歷史規格，已由 [docs/current/ARCHITECTURE.md](docs/current/ARCHITECTURE.md)、[VISION.md](VISION.md) 與 [CONSTRAINTS.md](CONSTRAINTS.md) 取代。保留僅供歷史參考，請勿再將本文件的舊限制套用至現行開發。

# 柴寶島 — 開發規格（歷史歸檔）

彰化銀行 e財寶 App 中的新分頁「柴寶島」：個人化、遊戲式的金融學習介面。
這是比賽展示用的**前端原型**，純 HTML/CSS/JS，不用建置工具，**必須能直接雙擊 `index.html`（file://）開啟**。

## 硬性規則
- **不可用 ES modules / import / fetch 本地檔案**（file:// 會失敗）。所有程式用一般 `<script>`，掛在全域 `window.SB` 底下。
- 不可用外部 CDN 或網路資源（展場可能沒網路）。字型用系統字（見 tokens）。
- 介面語言：**繁體中文（台灣用語）**。金額用新台幣「元」。
- **手機直式優先**：設計基準 390×844。桌機會被包進手機外框（由 core 處理），所以你的畫面只要處理 320–430px 寬。
- 觸控與滑鼠都要能操作；按鈕最小 44px；尊重 `prefers-reduced-motion`。
- **只改你被指派的檔案**。需要 core 加功能時，在回報中說明，不要自己改 core.js / app.css / index.html。
- 所有 CSS 加上你的命名前綴（例如 `.g-savings-…`、`.mp-…`），避免互相污染。遊戲的 CSS 用 `SB.css(id, cssText)` 注入。
- 教學內容須正確（台灣金融制度）。不確定的數字寧可寫概念，不要編造。

## 視覺風格（彰化銀行 e財寶 風格，詳見 [docs/CHB-UI規格.md](docs/CHB-UI規格.md)）
乾淨、扁平、大圓角、粉彩色塊。沒有粗外框、無硬陰影。CSS 變數已在 `css/app.css` 的 `:root`：

```
--bg:#F6F6F6  --ink:#333333  --ink-2:#666666  --ink-3:#9A9A9A
--chb-red:#D9322B  --chb-yellow:#FFC72C  --pill:#ECECEC  --line:#EBEBEB
--p-yellow:#FFF6DA  --p-yellow-c:#FDEBB5  (粉彩底 / 角標)
--p-mint:#DCF1F0    --p-mint-c:#C6E8E6
--p-peach:#FDECE5   --p-peach-c:#FADBCF
--p-lav:#E9EBF8     --p-lav-c:#DADEF3
--p-sky:#E2EEFA     --p-sky-c:#CFE2F6
--r-card:28px  --r-pill:999px  --shadow-float:0 4px 20px rgba(0,0,0,.08)
--round: "PingFang TC","Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif
--num: ui-rounded,"SF Pro Rounded","PingFang TC",system-ui,sans-serif
```
共用元件 class（app.css 提供）：`.sb-card`（白卡或粉彩卡大圓角無框）、`.sb-card.tab` + `.sb-tab-corner`（右上角角標含 `›`）、`.sb-btn`（主按鈕，彰銀紅膠囊無框）、`.sb-btn.alt`（淺灰底）、`.sb-btn.sun`、`.sb-pill`（e財寶動作膠囊，左側黃圓黑色線條圖示）、`.sb-chip`、`.sb-h`（標題字重 600）、`.sb-muted`。介面框架不用 emoji，改用線條 SVG。

## 圖片素材（去背 PNG，可能尚未產生 → 一律要有 onerror 備援）
- 柴寶：`assets/img/shiba-wave.png` `shiba-cheer.png` `shiba-think.png` `shiba-boat.png` `shiba-head.png` `shiba-oops.png`
- 島：`assets/img/island-{savings,payment,credit,invest,loan,insure,home}.png`
- 用 `SB.img(name, alt, cls)` 產生 `<img>`，失敗時自動換成 emoji 備援。

## 檔案與負責人
| 檔案 | 內容 | 負責 |
|---|---|---|
| `index.html` `css/app.css` `js/core.js` `js/app.js` | 外框、共用樣式、狀態、事件、畫面管理、遊戲註冊、開機 | host (Claude 主控) |
| `js/data.js` | 6 島內容、題庫、e財寶 模擬任務、入島問卷 | subagent: content |
| `js/map.js` `js/panel.js` | 島嶼地圖、HUD、島嶼頁（圖解面板） | subagent: map |
| `js/learn.js` | 入島問卷流程、適性測驗、e財寶 模擬操作、我的成長頁（雷達圖、徽章）、今日推薦 | subagent: learn |
| `js/games/savings.js` `payment.js` | 複利種樹、防詐雷達 | agy |
| `js/games/credit.js` `invest.js` | 帳單抉擇、定期定額模擬 | agy |
| `js/games/loan.js` `insure.js` | 還款模擬、人生事件配對 | agy |

載入順序（index.html）：core.js → data.js → map.js → panel.js → learn.js → games/*.js → app.js

## 核心 API（`js/core.js`，已實作，請直接使用）

```js
SB.$(sel, root?) / SB.$$(sel, root?)
SB.h(tag, attrs?, ...children)        // 建 DOM：attrs 支援 class、style(物件或字串)、on<Event>、html
SB.css(id, cssText)                   // 注入一次性 <style id="css-<id>">
SB.img(name, alt, cls)                // name 例 'shiba-wave'、'island-savings'；回傳 <img>，載入失敗換 emoji
SB.on(evt, fn) / SB.emit(evt, data)   // 事件匯流排
SB.fmt(n)                             // 12,345
SB.sleep(ms)

// ---- 狀態（localStorage 'shibao-v1'，自動儲存）----
SB.state                              // 見下方結構，讀取 OK；寫入請用下列函式
SB.save()
SB.reset()                            // 清空進度（重新開始）
SB.island(id)                         // 取得 SB.state.islands[id]（不存在會建立）
SB.addCoins(n, reason)                // 加柴寶幣 + toast + emit('coins')
SB.giveBadge(id)                      // 徽章 id 見 SB.BADGES；已有則忽略；會 toast
SB.markMilestone(islandId, key, value?) // key: 'read'|'game'|'quiz'|'task'；會更新建設等級、加幣、emit('progress')
SB.islandLevel(id)                    // 0..4 = 已完成里程碑數（read/game/quiz/task）
SB.addSkill(dim, delta)               // dim: 'save'|'pay'|'credit'|'invest'|'protect'（0..100）
SB.recordConcept(conceptId, correct)  // 適性學習用：記錄某概念答對/錯
SB.conceptAccuracy(conceptId)         // 0..1 或 null
SB.difficulty(islandId)               // 1..3，依 profile.level 與該島表現自動計算

// ---- 畫面 ----
SB.toast(text, icon?)
SB.say(text, mood?, ms?)              // 柴寶對話泡泡（mood: 'wave'|'cheer'|'think'|'oops'）
SB.openSheet(contentEl, {onClose})    // 底部彈出面板（島嶼頁用）；回傳 close()
SB.closeSheet()
SB.openOverlay({title, content, onClose, theme})  // 全螢幕層（遊戲、測驗、模擬、成長頁）；回傳 {root, close}
SB.closeOverlay()
SB.modal({title, html|content, buttons:[{label, cls, onClick}]})  // 小對話框
SB.confetti()

// ---- 遊戲 ----
SB.registerGame(def)                  // 見下方
SB.startGame(gameId)                  // 由 panel 呼叫，core 開 overlay 並處理結算
SB.games                              // 已註冊的遊戲 map
```

### `SB.state` 結構
```js
{
  v: 1,
  onboarded: false,
  profile: { name:'', persona:'student'|'starter'|'family'|'senior', goal:'save'|'invest'|'protect'|'debt'|'basic', level:1|2|3 },
  coins: 0,
  badges: [],                         // badge id
  skill: { save:0, pay:0, credit:0, invest:0, protect:0 },
  concepts: { [conceptId]: { r:0, w:0 } },
  islands: { [islandId]: { read:false, game:0 /*最佳星數0-3*/, quiz:0 /*最佳正確率0-100*/, task:false, visits:0 } },
  log: [ { t: timestamp, type:'read'|'game'|'quiz'|'task'|'badge', island, text } ],  // 學習歷程（最新在後，最多 200 筆）
  route: [islandId...],               // 個人化推薦航線（onboarding 產生）
  current: 'home'                     // 柴寶船目前所在島
}
```
里程碑完成規則（core 判斷，呼叫 markMilestone 即可）：read=讀完圖解、game=遊戲 ≥1 星、quiz=測驗 ≥70%、task=完成 e財寶 模擬任務。每座島 4 個里程碑 → 建設等級 0~4（4 = 完全建設，島上建築長滿）。

## 遊戲介面（agy 請嚴格遵守）
每個遊戲一個檔案 `js/games/<id>.js`，**自執行**並呼叫：

```js
(function(){
  const CSS = `.g-savings{...}`;
  SB.registerGame({
    id: 'savings',            // 與島 id 相同
    island: 'savings',
    title: '複利種樹',
    subtitle: '一句話說明玩法',
    minutes: 2,               // 約幾分鐘
    mount(root, ctx){
      SB.css('g-savings', CSS);
      root.classList.add('g-savings');
      // ... 建立畫面，root 是 overlay 內容區（寬=手機寬，高=可視高度扣掉標題列，約 390×760）
      // 結束時：
      // ctx.finish({ stars: 0..3, score: 數字, summary: '一兩句學到什麼', concepts: { 'compound': true, 'time-value': false } })
      return { destroy(){ /* 清除 timer / requestAnimationFrame / 全域監聽 */ } };
    }
  });
})();
```

`ctx` 內容：
```js
ctx.difficulty     // 1|2|3（1=入門 2=進階 3=挑戰），請讓難度真的影響玩法（數值、時間、干擾項）
ctx.profile        // SB.state.profile（可依 persona 調整情境文字，例如學生 vs 家庭）
ctx.say(text, mood)  // 柴寶說話（等同 SB.say）
ctx.finish(result) // 只呼叫一次；core 會顯示結算畫面（星數、柴寶幣、學到的事），並記錄里程碑/概念/技能
ctx.exit()         // 中途離開（不結算）
```
遊戲本身**不要**自己做結算畫面、不要寫 SB.state；只要呼叫 `ctx.finish`。
遊戲內要有：① 開場 1 畫面說明（柴寶圖 + 規則 + 開始按鈕）② 遊戲本體 ③ 回合中即時回饋（對/錯時柴寶解說一句）。
概念 id 用 kebab-case 英文（例如 `compound`、`deposit-insurance`、`phishing-sms`、`revolving-interest`、`dca`、`risk-profile`、`equal-payment`、`insurance-match`），與 data.js 題庫的 `concept` 共用以利適性推薦。

## 島嶼資料格式（`js/data.js`，content subagent 實作）
```js
SB.DATA = {
  islands: [
    {
      id: 'savings', name: '存錢果園', service: '活存・定存', dim: 'save',
      color: '#5cc58a', emoji: '🌳', img: 'island-savings',
      map: { x: 0, y: 0 },          // 地圖座標（map subagent 會決定實際值，可先給 0）
      tagline: '一句話：這座島教什麼',
      intro: '柴寶開場白（口語、親切，2 句內）',
      steps: [ { icon:'💰', title:'4~8字', text:'40~70字的圖解說明' } ×4 ],
      facts: [ '冒險筆記：重點事實 3~5 條（例：存款保險每家銀行每人最高保障新臺幣300萬元）' ],
      good: '適合誰', care: '要注意什麼',
      game: 'savings',
      quiz: [ { level:1|2|3, concept:'compound', q:'題目', options:['A','B','C','D'], answer:0, explain:'柴寶解說' } ×至少12 (各級至少4) ],
      task: {                     // e財寶 模擬任務（learn.js 的模擬器會照步驟演示）
        title: '模擬開立定存', desc: '在 e財寶 用 1 分鐘完成…',
        screens: [ { title:'畫面標題', hint:'柴寶提示：點哪裡', ui:[ {type:'row'|'button'|'input'|'choice'|'info'|'amount', label:'…', value:'…', target:true /*這一步要點的*/ , options:[…]} ] } ×3~5 ]
      }
    }, ...
  ],
  home: { id:'home', name:'柴寶小屋', img:'island-home' },
  onboarding: [ { id:'persona'|'goal'|'q1'..., q:'…', options:[{label, value, emoji}], ... } ],
  personas: { student:{label,route:[...]}, ... }
};
```
6 島 id：`savings`(存錢果園/dim save) `payment`(支付港口/pay) `credit`(信用卡山/credit) `invest`(投資森林/invest) `loan`(貸款峽谷/credit) `insure`(保險燈塔/protect)

## 模組介面（app.js 會呼叫）
- `SB.map.init(mapWrapEl, hudEl)`：在 `#map-wrap` 畫地圖、在 `#hud` 畫上方 HUD（標題「柴寶島」、柴寶幣、建設進度、「我的成長」按鈕 → `SB.learn.openGrowth()`）。監聽 `progress` / `coins` / `nav` / `reset` / `profile` 更新。點島 → `SB.visit(id)`、船移過去、`SB.panel.open(id)`。點柴寶小屋 → `SB.learn.openGrowth()`。
- `SB.map.focus(id)`：鏡頭移到該島。
- `SB.panel.open(id)`：用 `SB.openSheet` 開島嶼頁。島嶼頁內容：島圖＋名稱＋服務＋建設等級(0–4 進度)；柴寶開場白；「圖解 4 步驟」（讀到最後一步或按「我看懂了」→ `SB.markMilestone(id,'read')`、`SB.addSkill(dim,5)`）；冒險筆記 facts；適合/注意；三個行動卡：🎮 玩遊戲 → `SB.startGame(game)`、📝 小測驗 → `SB.learn.startQuiz(id)`、📱 e財寶 任務 → `SB.learn.startTask(id)`，各顯示完成狀態。
- `SB.learn.init(dockEl)`：在 `#dock` 放「今日推薦」小卡（依 route 與進度推薦下一個行動，點了 `SB.emit('nav',{island})` 並開島嶼頁）。
- `SB.learn.onboarding()`：首次進入的入島問卷（全螢幕 overlay），完成後設定 `SB.state.profile`、`route`、`onboarded=true`、`SB.giveBadge('first-step')`、`SB.emit('profile')`。
- `SB.learn.startQuiz(islandId)` / `SB.learn.startTask(islandId)` / `SB.learn.openGrowth()`。

## 事件
- `progress` {island, key}：里程碑更新 → 地圖重畫建設
- `coins` {total}
- `badge` {id}
- `profile`：onboarding 完成或改資料
- `nav` {island}：要求地圖移到某島（例如今日推薦點擊）
