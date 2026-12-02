---
id: G08
title: 子系統劃分
status: 提案
depicts: [D008, C01, C03, C05, M06]
updated: 2026-11-29
---

# G08 子系統劃分

原型拆成 8 個子系統，這裡寫每個子系統負責什麼、彼此怎麼溝通。內容是照 **2026-11-29 的程式碼**整理的，不是照 SPEC.md（兩邊有落差，見最後一節）。

讀法：先看圖一掌握全貌；要改某個檔案時，看圖二確認會影響到誰；還沒定案的規則看「預留介面」。

## 圖一：子系統總覽

箭頭是「直接呼叫函式」。各畫面子系統之間**不互相呼叫**，只透過平台核心的狀態和事件溝通（例外：島嶼頁會呼叫學習子系統和小遊戲，作為入口）。

```mermaid
flowchart TB
  subgraph UI["畫面層（使用者看得到的）"]
    direction LR
    S1["S1 群島地圖<br/><small>map.js・map3d.js・city-models.js・pixel-renderer.js・walkers.js</small>"]
    S2["S2 島嶼頁<br/><small>panel.js</small>"]
    S3["S3 學習與適性<br/><small>learn.js 第 1–3 段・RPG 冒險 js/quest/quest.js、js/quest/module-player.js</small>"]
    S4["S4 成長與獎勵（畫面）<br/><small>home-hub.js・rec-gate.js・js/ledger/ledger.js・ledger-ui.js・learn.js 第 4–6 段</small>"]
    S5["S5 小遊戲 ×6<br/><small>games/*.js</small>"]
    S6["S6 示範與銀行端<br/><small>demo.js、ai/*.js</small>"]
  end

  subgraph CORE["S0 平台核心 <small>core.js・app.js・bank.js・campaign.js・marathon.js・app.css</small>"]
    direction LR
    ST[("狀態<br/>SB.state")]
    RULE["規則<br/>升級・幣・徽章・難度"]
    EV(["事件匯流排<br/>SB.on / SB.emit"])
    SCR["畫面容器<br/>sheet・overlay・toast"]
    REG["遊戲註冊<br/>registerGame"]
  end

  S7[("S7 內容資料<br/><small>data.js：8 島、題庫、任務、問卷<br/>js/quest/registry.js、js/quest/scenarios.js：情境與航線<br/>js/quest/modules/wealth.js、travel.js、house.js、car.js：4 情境 × 8 島學習模組</small>")]
  LS[("瀏覽器儲存<br/>localStorage 'shibao-v1'")]

  S2 -->|startQuiz / startTask| S3
  S2 -->|startGame| REG
  REG --> S5
  UI -->|讀狀態、呼叫規則| RULE
  UI -->|開面板| SCR
  RULE --> ST
  RULE -->|發事件| EV
  EV -.->|通知重畫| S1
  EV -.->|通知重畫| S2
  ST <--> LS
  S2 & S3 & S4 & S5 -->|讀內容| S7
  S6 -->|整份換掉| ST

  classDef core fill:#fff4e6,stroke:#3b2a20,color:#3b2a20
  classDef data fill:#e6f4ea,stroke:#3a9e68,color:#1e4d33
  class ST,RULE,EV,SCR,REG core
  class S7,LS data
```

## 子系統一覽

| 編號 | 子系統 | 檔案 | 負責什麼 | 對外提供 |
|---|---|---|---|---|
| S0 | 平台核心 | `core.js` `app.js` `app.css` `app.html` | 狀態讀寫、升級與獎勵規則、事件、畫面容器、遊戲註冊、開機 | `SB.*` 全部共用 API |
| S1 | 群島地圖 | `map.js`（替身）、`map3d.js`、`city-models.js`（城區與植栽）、`pixel-renderer.js`（像素渲染）、`walkers.js`（居民）、`clay-models.js`（黏土模型） | 3D 六角地圖、HUD、鏡頭、持有建築與環境景觀 | `SB.map.init / focus / refresh / overview` |
| S2 | 島嶼頁 | `panel.js` | 單島圖解、里程碑入口、「前往服務」、外匯/信託預覽 | `SB.panel.open(id)` |
| S3 | 學習與適性 | `learn.js` 第 1–3 段 | 入島問卷、推薦航線、適性測驗、e財寶 模擬任務 | `SB.learn.onboarding / startQuiz / startTask / buildRoute` |
| S4 | 成長與主頁（畫面） | `home-hub.js`、`rec-gate.js`、`js/ledger/ledger.js`、`js/ledger/ledger-ui.js`、`learn.js` 第 4–6 段 | 個人化金融主頁（Dashboard + AI 柴寶夥伴）、8 學院柴寶金融學堂、新手任務、8 島成長護照 | `SB.homeHub.*`、`SB.learn.init / openGrowth / nextAction / openUniversity / showBeginnerTasks` |
| S5 | 小遊戲 | `games/*.js` | 8 個島各一個遊戲，只回報結果，不寫狀態 | `SB.registerGame({id, start(ctx)})`，結束呼叫 `ctx.finish` |
| S6 | 示範與銀行端 | `demo.js`；`ai/features.js` `ai/score.js` `ai/rules.js` `ai/explain.js` `ai/narrate.js` `ai/bank-charts.js` `ai/dashboard.js`（獨立頁 `ai.html`，只讀存檔與合成模型） | 3 個示範帳號切換、銀行端薪轉留存營運台、可解釋 AI 決策與護欄對話層 | `SB.demo.*`；`AIFeatures` / `AIScore` / `AIRules` / `AIExplain` / `AINarrate` / `BankCharts` |
| S7 | 內容資料 | `data.js` | 8 島文案、題庫、任務步驟、問卷題目 | `SB.DATA` |

S4 的「規則」（學習里程碑、記帳、幣、徽章）在 S0 的 `core.js` 裡；S4 只負責「畫出來」。這樣規則只有一份，地圖和成長頁看到的數字一定一致。

## 圖二：事件流（誰發、誰聽）

改到某個事件的資料格式時，右邊所有聽眾都要一起檢查。

這張圖由程式碼自動產生，不要手改：`python3 tools/graph.py build`。查單一事件用 `python3 tools/graph.py event progress`。

<!-- auto:events start -->
```mermaid
flowchart LR
  subgraph EMIT["發出者"]
    direction TB
    e_app["S0 app.js"]
    e_core["S0 core.js"]
    e_demo["S6 demo.js"]
    e_home_hub["S4 home-hub.js"]
    e_learn["S3/S4 learn.js"]
    e_panel["S2 panel.js"]
  end
  subgraph EVT["事件"]
    direction TB
    ev_account(["account<br/>切示範帳號"])
    ev_badge(["badge"])
    ev_campaign(["campaign"])
    ev_coins(["coins<br/>幣變動"])
    ev_consent(["consent"])
    ev_holding(["holding<br/>持有變動"])
    ev_ledger(["ledger<br/>記帳變動"])
    ev_nav(["nav<br/>移到某島"])
    ev_planner(["planner<br/>規劃卡片變動"])
    ev_profile(["profile<br/>問卷完成"])
    ev_progress(["progress<br/>里程碑變動"])
    ev_quest(["quest<br/>冒險情境或模組進度變動"])
    ev_reset(["reset<br/>清空進度"])
    ev_track(["track"])
  end
  subgraph LISTEN["聽眾"]
    direction TB
    l_bank["S0 bank.js"]
    l_campaign["S0 campaign.js"]
    l_core["S0 core.js"]
    l_learn["S3/S4 learn.js"]
    l_ledger_ui["S4 ledger-ui.js"]
    l_map3d["S1 map3d.js"]
    l_marathon["S0 marathon.js"]
    l_panel["S2 panel.js"]
  end
  e_app --> ev_nav
  e_core --> ev_badge & ev_campaign & ev_coins & ev_consent & ev_holding & ev_ledger & ev_planner & ev_profile & ev_progress & ev_quest & ev_reset & ev_track
  e_demo --> ev_account & ev_campaign & ev_coins & ev_holding & ev_ledger & ev_profile & ev_progress
  e_home_hub --> ev_nav
  e_learn --> ev_coins & ev_nav & ev_profile
  e_panel --> ev_nav
  ev_account --> l_map3d & l_panel
  ev_badge -.-> none_badge["（沒人聽）"]
  style none_badge fill:none,stroke:none
  ev_campaign --> l_bank & l_campaign
  ev_coins --> l_bank & l_core & l_map3d
  ev_consent -.-> none_consent["（沒人聽）"]
  style none_consent fill:none,stroke:none
  ev_holding --> l_map3d & l_panel
  ev_ledger --> l_ledger_ui & l_marathon
  ev_nav --> l_map3d
  ev_planner -.-> none_planner["（沒人聽）"]
  style none_planner fill:none,stroke:none
  ev_profile --> l_map3d
  ev_progress --> l_bank & l_map3d & l_panel
  ev_quest --> l_learn & l_map3d & l_panel
  ev_reset --> l_bank & l_campaign & l_map3d & l_panel
  ev_track -.-> none_track["（沒人聽）"]
  style none_track fill:none,stroke:none
```
<!-- auto:events end -->
## 圖三：一次學習行動怎麼跑完

以「在存錢果園做測驗並過關」為例，可以看到各子系統的分工。

```mermaid
sequenceDiagram
  actor U as 使用者
  participant P as S2 島嶼頁
  participant L as S3 學習與適性
  participant D as S7 內容資料
  participant C as S0 平台核心
  participant M as S1 群島地圖

  U->>P: 點「測驗」
  P->>L: SB.learn.startQuiz('savings')
  L->>C: SB.difficulty('savings')
  L->>D: 依難度取題
  U->>L: 作答
  L->>C: recordConcept（每題）
  L->>C: markMilestone('savings', 'quiz', 80)
  C->>C: 重算 envLevel → 升級就加幣、發徽章、存檔
  C-->>M: emit progress
  C-->>P: emit progress
  C-->>M: emit coins
  M->>M: 島上長出新環境、HUD 更新
  P->>P: 里程碑打勾
```

## 狀態欄位歸屬

`SB.state` 只有 S0 的函式能寫入；表格的「誰會改」是指「誰呼叫了那個函式」。

| 欄位 | 意思 | 寫入函式 | 誰會改 |
|---|---|---|---|
| `profile` `route` `onboarded` | 個人設定與推薦航線 | 直接設定後 `SB.save()` | S3 |
| `islands[id].read / game / quiz / task / apply / uni / setting / calc / alert` | 各島里程碑（知識＋行動） | `SB.markMilestone` | S2、S3、S4、S5（經 S2） |
| `islands[id].visits`、`current` | 造訪 | `SB.visit` | S1、S2 |
| `holdings[id]` | 持有等級 0–3（建築，C01 財富軸） | `SB.setHolding` | S6（原型用模擬資料） |
| `coins` | 柴寶幣 | `SB.addCoins` | S0 規則、S4（花費） |
| `badges` | 徽章 | `SB.giveBadge` | S0 規則 |
| `skill` | 五力雷達 | `SB.addSkill` | S3、S5 |
| `concepts` | 概念答對/錯（適性用） | `SB.recordConcept` | S3 |
| `log` | 學習歷程 | `SB.log`（markMilestone 內部） | S0 |
| `account` | 目前示範帳號 | 整份換掉 | S6 |

## 預留介面（規則還沒定的部分）

這些規則還在 open-questions，先把**介面**定下來、規則先寫最簡單的版本。之後定案只要改 S0 的一個函式，畫面子系統不用動。

| 待決問題 | 預留在哪 | 建議介面 | 目前暫行做法 |
|---|---|---|---|
| [Q04](../open-questions.md#q04) 衰退時間與階數（[C05](../concepts/C05-decay.md)） | S0 | `SB.decayLevel(id)` → 0..n；新增事件 `decay` {island}；修復走既有 `markMilestone` | 一律回傳 0（不衰退） |
| [Q07](../open-questions.md#q07) 其餘 7 島的升級條件表 | S7＋S0 | 每島在 `data.js` 加 `milestones: {know:[…], act:[…]}`，`SB.envLevel` 讀表計算 | 全島共用目前的 9 種里程碑 |
| [Q03](../open-questions.md#q03) 建築/環境階段名稱與美術 | S7＋S1 | 每島在 `data.js` 加 `stages: {env:[…], build:[…]}`，地圖只照表放模型 | 地圖內寫死 |

## 建議先做的拆分

`learn.js`（1529 行）同時裝了 S3 和 S4 兩個子系統，是最容易兩個人同時改到的檔案。照現有的 6 段直接切，**對外的 `SB.learn` 不變**，其他檔案不用改：

```mermaid
flowchart LR
  OLD["learn.js<br/>1529 行"] --> A["learn/onboarding.js<br/>第 1 段：問卷、航線"]
  OLD --> B["learn/quiz.js<br/>第 2 段：適性測驗"]
  OLD --> C["learn/task.js<br/>第 3 段：e財寶 模擬"]
  OLD --> D["learn/university.js<br/>第 4 段：大學、跑馬燈、新手任務"]
  OLD --> E["learn/dock.js<br/>第 5 段：今日推薦"]
  OLD --> F["learn/growth.js<br/>第 6 段：我的成長"]
  OLD --> G["learn/shared.js<br/>備援資料、helpers、CSS"]
  A & B & C & D & E & F --> API(["合併成 SB.learn<br/>（介面不變）"])
```

`map3d.js`（2262 行）也很大，但目前只有一個人在改，先不拆。

## 和 SPEC.md 的落差

SPEC 是早期寫給 subagent 的規格，下面幾點已經和程式不同。要不要更新 SPEC，由團隊決定。

1. **島的數量**：SPEC 寫 6 島；`data.js` 有 8 島（多了外匯 `fx`、信託 `trust`，目前只有預覽頁）。
2. **升級規則**：SPEC 寫 4 個里程碑 → 等級 0–4；程式已改成 D008 的雙軸（環境 `envLevel` 0–3＋持有 `holdLevel` 0–3），里程碑也從 4 種變 9 種。
3. **事件**：SPEC 只列 5 個；程式多了 `holding`、`account`、`reset`。`badge` 事件目前沒有聽眾。
4. **硬性規則衝突**：SPEC 規定不可用 ES modules、不可用外部 CDN；`map3d.js` 用 `type="module"`，並從 unpkg 載入 three.js。展場若沒網路，3D 地圖可能載不出來（待確認離線導覽是否已處理）。
5. **檔案表**：SPEC 沒列 `demo.js`、`map3d.js`。

相關：[C01](../concepts/C01-dual-axis-visual.md)、[C03](../concepts/C03-island-level.md)、[C05](../concepts/C05-decay.md)、[D008](../decisions.md#d008)、[G02](G02-island-upgrade.md)
