# 柴寶島現行系統架構與產品規格（Single Source of Truth）

> 狀態：`Active`（現行權威規格）｜取代舊版 `SPEC.md`（已歸檔）
> 產品願景：[VISION.md](../../VISION.md)｜合規限制：[CONSTRAINTS.md](../../CONSTRAINTS.md)

---

## 1. 入口與產品形態

| 頁面 | 定位 | 主要受眾 |
|---|---|---|
| `index.html` | 產品總覽入口（Product Portal） | 評審、團隊、初次造訪者，一鍵進入使用者端或銀行端 |
| `app.html` | **消費端主應用（理財馬拉松主線）** | 馬拉松參賽者：個人化主頁、理財馬拉松、收付與記帳、AI 規劃卡片與複盤、情境航線群島、8 島小遊戲與 8 學院大學 |
| `ai.html` | **銀行端理財馬拉松營運與陪跑平台** | 銀行營運、風控與稽核人員：營運總覽、陪跑名單、學習成效、跑者分群、模型與評估 |
| `classic/index.html` | 舊版 2D 離線原型（歸檔參考） | 歷史對照 |

---

## 2. 邏輯分層架構

1. **Presentation Layer**：`index.html`, `app.html`, `ai.html`, `css/tokens.css`, `css/app.css`, `css/ai.css`, `js/home-hub.js`, `js/map3d.js`, `js/panel.js`, `js/ai/dashboard.js`
2. **Application Layer**：`js/app.js`, `js/learn.js`, `js/demo.js`（引導流程、任務編排、頁籤路由）
3. **Domain Layer**：`js/core.js`, `js/data.js`, `js/games/*.js`（八島模型、學習里程碑、記帳、獎勵、同意權管理、教育題庫與 8 款小遊戲）
4. **Intelligence Layer**：`ml/{features,rules,cluster,train,explain,export}.py` 與 `js/ai/{features,rules,score,explain,narrate}.js`（特徵工程、八島輪廓、規則閘門、監督式與分群模型、機率校準、可解釋原因碼、受護欄約束的 AI 對話層）
5. **Data Layer**：`ml/schema.json`、`localStorage` (`shibao-v1`, schema v2)、`assets/ml/*.json`（模型參數、測試集樣本、分析統計、評估報告）

---

## 3. 核心產品規則（現行有效）

### 3.1 八大功能島（不鎖島）
全部八島均完整實作教學卡片、題庫、模擬任務、柴寶金融學堂學院與專屬小遊戲：
`savings`（存款島／存錢果園）、`payment`（支付島／支付港口）、`credit`（卡片島／信用卡山）、`invest`（投資島／投資森林）、`loan`（貸款島／貸款峽谷）、`insure`（保險島／保險燈塔）、`fx`（外匯島）、`trust`（信託島）。

### 3.2 不分階級的島嶼外觀
- **地圖一律滿級**：八座功能島以完整建築、庭樹與鑲金呈現（`js/map3d.js` 的 `DISPLAY_MAX_LEVEL`），不隨學習或持有改變；柴寶金融學堂只上色、不鑲金。
- **介面不顯示等級或角色**：島嶼頁、成長護照、新手引導、展示面板都不出現環境／持有等級、「經營中」、角色類型或示範帳號切換。學到哪裡由 3.5 的點亮與「學習里程碑」表達。
- **資料層保留**：`SB.envLevel`、`SB.holdLevel` 與里程碑照舊存於 `SB.state`，只作為陪跑與分析資料，不換算成給使用者看的等級。
- **地圖介面**：不放文字廣告跑馬燈；提供可收合／無障礙的八島快速切換列。

### 3.3 四維使用者輪廓（Knowledge / Interest / Intent / Evidence）
> 現況：消費端 `SB.getProfile8D` 與規劃卡片的服務推薦閘門仍使用本節；銀行端模型已改用 3.6 的流失特徵。

取代早期五維雷達，消費端與銀行端統一採用八島概念：
- **Knowledge**：測驗最佳分、知識點掌握率、學習里程碑。
- **Interest**：近 30 天主動探索強度（`visit_organic`, `calc`, `detail_view`），採用有界飽和強度 `1 - exp(-raw / 3)` 與未持有島嶼相對佔比，避免被已持有島嶼壓縮。
- **Intent（Conversion Proxy）**：未來 30 天主動點擊了解服務（`service_intent`）之**校準後預測傾向**（貸款島為教育完課傾向 `quiz >= 70`）。明確區分代理指標與真實申辦。
- **Evidence / Confidence**：依有效互動事件數標示 `unmeasured` / `low` / `medium` / `high`，明確區分「未測量」與「低分」。

### 3.4 分層同意與推薦決策管線（L02）
1. 必要同意（`consent_data`）：維持學習進度與基礎服務。
2. 可選同意（`consent_marketing`）：預設 `false`；可隨時於消費端「成長護照／隱私設定」切換或清除本機資料。
3. 推薦流程為五步可追溯管線：
   `Step 1 特徵與輪廓 → Step 2 校準 ML 評分 → Step 3 硬性合規與適合度閘門（M06 / 責任金融與貸款限制 / Consent）→ Step 4 知識門檻檢查 → Step 5 受護欄約束的 AI 柴寶措辭（無 PII、無分數、5 項即時檢查）`。
   未同意行銷時，合規閘門自動降級為 `education`（僅推薦教育內容，絕不推銷商品）。

### 3.5 RPG 情境式理財冒險航線（已併入理財馬拉松主線）

- **以人生目標為主軸**：使用者在理財馬拉松選定情境（`wealth` 存錢與財富累積、`travel` 出國旅遊、`house` 買房置產、`car` 買車計畫），3D 地圖依情境排成航線：柴寶金融學堂為起點港 → 4 座主線島（Main Quest）→ 終點目標島；其餘 4 島為支線（Side Quest），仍可自由點選與完整學習（不鎖島）。推薦路線是學習建議，不是關卡限制。
- **資料分層**（`js/quest/`）：Island（沿用 `data.js`）、Scenario 與 Recommended Route（`scenarios.js`）、Learning Module（`modules/<scenario>.js`，4 × 8 = 32 個，以 `scenarioId:islandId` 載入，格式見 `registry.js`）、User Progress（`SB.state.quest`）、Recommendation（`scenarios.js` 的 `RECOMMEND`）。新增人生目標只需加情境設定與 8 個模組。
- **進度與狀態寫入**：只透過 `SB.setQuestScenario` / `SB.markQuestStep`（`core.js`）。模組五步：故事 → 知識 → 任務 → 模擬 → 測驗（≥ 60 分）；完成時點亮印章並標記島嶼里程碑 `apply`（情境應用）。學習完成狀態（點亮）與環境／持有資料分開保存；介面只呈現點亮。`SB.quest`（`quest.js`）提供唯讀查詢：角色、狀態、下一站、小船停靠站。
- **點亮視覺**：未學習低飽和半灰、學習中依進度恢復色彩、完成全彩、下一站光圈與旗幟；柴犬船長小船依進度沿航線前進。
- **推薦**：情境服務推薦只在開啟「個人化分析與服務推薦」後顯示，並與理財規劃頁共用合規閘門（`SB.recGate` → `AIRules`）；推薦卡使用深色品牌色，申辦任何商品都不是完成學習的條件。


### 3.6 記帳與流失陪跑
- **記帳**：`SB.state.ledger`（`entries`、`budgets`），寫入只透過 `SB.addLedgerEntry` / `SB.removeLedgerEntry` / `SB.setLedgerBudget`（`core.js`）；`SB.ledger`（`js/ledger/ledger.js`）唯讀查詢，`SB.ledgerUI`（`ledger-ui.js`）提供記一筆、我的帳本與目標連動卡。馬拉松的 30 天挑戰與規劃卡片讀真實記帳。
- **發薪日自動轉存（目標專戶）**：`SB.state.goal`（`auth` 授權規則、`balance`、`txns`、`paydays`），寫入只透過 `SB.setAutoSave` / `SB.pauseAutoSave` / `SB.endAutoSave` / `SB.runPayday` / `SB.topUpGoal` / `SB.withdrawGoal`（`core.js`），變動時發 `goal` 事件。儲存計畫時走約定流程（看約定內容並勾選同意 → 本人驗證示意 → 授權編號憑證），`payday.js` 提供約定流程、發薪日分帳畫面與專戶明細。原型規則：以薪資實際入帳觸發（約定日遇週末提前到週五）；薪轉戶保留固定支出＋零用＋每天 200 元，不夠只轉部分、可補存差額仍算到站；轉回隨時可做、已到的站不收回；終止後餘額留著；推播不顯示金額。主頁存錢進度與銀行端本機跑者在有授權時改讀專戶轉存，不靠記帳估算。概念原型為示範金額，專戶型態與規則待和彰化銀行確認。
- **流失預測**：`ml/schema.json`（`model_type: marathon_dropout`）是唯一特徵規格；標籤為計畫開始後 180 天內連續 30 天沒記帳或中止（不含提前完賽）。前端 `AIFeatures.dropoutFeatures` → `AIScore.dropoutScore`（校準 LR），離線另有 XGBoost 對照與跑者分群。
- **用途閘門**：`AIRules.dropoutUsageAllowed(purpose)` / `ml/rules.py` 僅允許 `coaching`，其餘一律回傳 `COACHING-ONLY` 拒絕。
- **銀行端 `ai.html`**：營運總覽、陪跑名單（含本機跑者即時評分）、學習成效、跑者分群、模型五個分頁；不出現商品推薦、申辦或行銷名單。
---

## 4. 技術與運行規格

- **無建置零依賴前端 + 本地化 Three.js**：前端使用標準 HTML/CSS/JS（含 ES Modules for Three.js），Three.js 本地化於 `assets/vendor/three/`，不依賴外部 CDN 單點故障。
- **本地開發**：`python3 serve.py 8791`（支援 `cleanUrls`）。
- **離線 ML 管線**：Python 3.12（`ml/.venv`）執行 `bash ml/run_all.sh`，產出 `assets/ml/*.json` 與 `ml/reports/report.md`，並透過 `pytest ml/tests` 驗證防洩漏、機率校準與 Python↔JS 推理完全一致。
- **狀態遷移**：`localStorage['shibao-v1']` 支援 `v: 1 → 2` 無痛遷移，不清除既有使用者的進度與事件。
