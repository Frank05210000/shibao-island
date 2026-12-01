---
id: M07
title: 八島資料字典與特徵規格
status: 草案
depends: [M02, M06, L02, C03]
related: [M03, M08, L01, L03, C02, C04]
decisions: [D003, D012, D015]
updated: 2026-11-30
---

# M07 八島資料字典與特徵規格

## 一句話
**從程式實際會產生的行為出發，定義每個欄位是什麼、在模型裡扮演什麼角色、能用在哪裡、絕對不能用在哪裡。** 欄位設計直接以「能拿來訓練模型」為標準；要不要真的訓練，見 [M08](M08-ml-proposal.md) 的 D015 修訂提案。

> 本文件是草案。保存期限、各用途的合法依據一律標「待法遵」，不代表已確認合法。

---

## 1. 現況盤點（2026-11-30，依程式碼）

### 1.1 已經存在、可以直接用的資料

| 資料 | 存在哪裡 | 寫入位置 | 形式 |
|---|---|---|---|
| 8 座島的造訪次數 | `SB.state.islands[id].visits` | `js/core.js` `SB.visit`（由 `js/map3d.js` 點島時呼叫） | **只有累計次數**，沒有時間 |
| 9 種里程碑 | `SB.state.islands[id]` 的 `read` `game` `quiz` `task` `apply` `uni` `setting` `calc` `alert` | `SB.markMilestone`（`js/panel.js`、`js/learn.js`、遊戲結算） | 布林值，或**歷史最佳值**（遊戲星數、測驗百分比） |
| 知識點答對答錯 | `SB.state.concepts[concept] = {r, w}` | `SB.recordConcept`（測驗、遊戲、入島問卷） | 累計次數；117 題測驗**全部都有知識點標記** |
| 柴寶金融學堂學分 | `SB.state.uniCourses[courseId]` | `js/learn.js` 直接寫入 | 6 學院 12 門課，每門一個布林值 |
| 持有狀態 | `SB.state.holdings[id]`（0–3） | `SB.setHolding`：入島預設存款、島嶼頁按「前往 e財寶」 | 原型裡由使用者按鈕觸發 |
| 入島問卷 | `SB.state.profile`（persona、goal、level）、`prefs` | `js/learn.js` 入島流程 | 類別值 |
| 兩層同意 | `SB.state.consent = {data, marketing}` | `js/learn.js` `consentStep` | 布林值 |
| 活動紀錄 | `SB.state.log`（最多 200 筆） | `SB.log`、升級、徽章 | **只記升級、徽章與部分測驗／任務，不記造訪** |

全部資料只存在瀏覽器的 `localStorage`（key `shibao-v1`），**沒有後端、沒有使用者 ID、沒有上傳**。

### 1.2 八島的互動是對稱的

8 座島（`savings` 存錢果園、`payment` 支付港口、`credit` 信用卡山、`invest` 投資森林、`loan` 貸款峽谷、`insure` 保險燈塔、`fx` 外匯島、`trust` 信託島）在 `js/data.js` 都有同一組互動：圖解、遊戲、測驗（14–15 題）、e財寶 模擬任務、情境應用題、設定開關。

例外：
- `calc`（試算）和 `alert`（通知）目前只有存錢果園會觸發，入口在柴寶金融學堂裡。
- **貸款峽谷有試算流程，但沒有記錄任何事件**，只有最後按「前往 e財寶」會設定持有。
- 柴寶金融學堂只有 6 個學院，外匯島和信託島沒有對應課程。

### 1.3 缺的東西（要訓練模型一定要補）

| 缺口 | 影響 |
|---|---|
| 事件沒有時間戳記 | 算不出最近一次造訪、7／30／90 天窗口，也切不出訓練時間點 T |
| 造訪沒有來源 | 分不出主動探索和被今日推薦帶過去，見 §5 |
| 只存最佳值，不存每次嘗試 | 看不到重試次數、進步軌跡 |
| 推薦沒有紀錄 | 今日推薦（`js/learn.js` `nextAction`）的曝光、點擊、略過都沒記，無法評估推薦，也無法做 uplift |
| 沒有服務詳情瀏覽事件 | 「主動查看服務」這個最強的意圖訊號目前不存在 |
| 沒有假名化 ID 與上傳機制 | 原型階段可以接受，訓練資料改用合成資料（[M08](M08-ml-proposal.md)） |

---

## 2. 資料角色

同一份原始資料，在模型裡可能扮演不同角色。**不是所有資料都直接丟進模型當特徵。**

| 角色 | 意思 | 例子 |
|---|---|---|
| Raw | 原始事件，只用來算出下面四種 | 「11/25 14:02 在信用卡山完成測驗，80 分」 |
| Feature | 模型輸入 | `credit_quiz_best`、`credit_visit_organic_30d` |
| Label | 模型要預測的結果，**只能取自時間點 T 之後** | T 後 30 天內是否按「前往 e財寶 信用卡」 |
| Eligibility | 決定這個人要不要進入預測或推薦，**不放進特徵** | `holdings.credit == 0`、`consent.marketing == true` |
| Constraint | 系統必須遵守的限制，模型不能覆蓋 | D003 貸款不鼓勵多借、M06 各群禁止事項 |

`has_credit_card` 這類持有狀態，在「首次申辦」的預測裡是 Eligibility，不是 Feature；放進特徵就是標籤外洩（label leakage）。

---

## 3. 用途層級

| 層級 | 用途 | 對應同意 | 狀態 |
|---|---|---|---|
| U1 | 遊戲與金融教育運作（島的等級、建築、推薦下一步學什麼） | `consent.data`（必要） | 已實作 |
| U2 | 產品改善、去識別化統計 | 待法遵 | 未實作 |
| U3 | 模型訓練 | 待法遵；競賽階段只用合成資料 | 未實作 |
| U4 | 個人化行銷（M06 分群、金融服務推薦、理專聯繫） | `consent.marketing`（可選） | 規則初版 |

原則：
- **U1 蒐集的資料不能因為已經存在，就直接用在 U4。**
- 撤回行銷同意後，立即停止 U4 利用；已訓練的模型如何處理（重新訓練時排除、或標記不得再用）列入資料治理，待法遵。
- 假名化 ID 仍是個資，不等於匿名。
- 競賽原型**不使用任何真實客戶資料**。

---

## 4. 不蒐集清單

| 資料 | 理由 |
|---|---|
| 真實姓名、身分證字號、完整帳號 | 模型不需要；只用假名化 ID |
| 真實存款金額、薪資、完整交易紀錄 | 超出遊戲必要範圍；資產區間只在銀行內部分群用（[C02](../concepts/C02-wealth-tier.md)），不進遊戲資料 |
| GPS、裝置指紋 | 與金融教育無關 |
| 每次點擊、停留秒數 | 雜訊大（掛機、切出 App），初期改用明確的里程碑事件 |

---

## 5. 事件規格（提議）

補一條統一的事件紀錄，取代只記升級的 `SB.state.log`。每筆事件：

```js
{ t: 1764482520000,        // 毫秒時間戳記
  island: 'credit',        // 8 島 id，或 null（全域事件）
  type: 'quiz',            // 見下表
  value: 80,               // 數值（星數、百分比、開或關）
  source: 'organic',       // organic | recommendation | mission | unknown
  ref: 'rec-20261130-1' }  // 選填：推薦或任務的識別碼，用來串起曝光與後續行為
```

`source` 的判定：從地圖自己點島是 `organic`；從今日推薦卡片進來是 `recommendation`；從新手任務或航線進來是 `mission`；舊資料或判斷不出來是 `unknown`。**島嶼頁開著期間的所有行為，沿用進島時的 source。**

| type | 來源 | 狀態 |
|---|---|---|
| `visit` | `SB.visit` | 有計數，需加時間與 source |
| `read` `game` `quiz` `task` `apply` `setting` `calc` `alert` `uni` | `SB.markMilestone` | 有狀態，需改成每次都記一筆（含分數） |
| `quiz_item` | `SB.recordConcept` | 有計數，需加時間與知識點 |
| `calc` | 貸款峽谷試算 | **要補**：目前沒記 |
| `detail_view` | 打開服務介紹、APR 揭露、適合／注意 | **要補** |
| `service_intent` | 按「前往 e財寶」（`SB.setHolding` 的觸發點） | 有狀態，需加時間；原型裡當作申辦的代理標籤 |
| `rec_impression` `rec_click` `rec_dismiss` | 今日推薦卡片 | **要補** |
| `consent_change` | 同意設定 | **要補**：用來排除撤回後的資料 |

事件紀錄要有上限與保存期限（待法遵），原型可先保留最近 90 天。

---

## 6. 資料字典

以下欄位 8 座島都適用（`{isl}` 代入島嶼 id），例外寫在備註。保存期限一律**待法遵**，不逐列重複。

### 6.1 每座島的欄位

| 欄位 | 角色 | 型態 | 來源 | 用途 | 現行規則用途 | ML 用途 | 禁止用途 | 狀態 |
|---|---|---|---|---|---|---|---|---|
| `{isl}_held` | Eligibility | int 0–3 | `holdings` | U1、U4 | C02 建築；M06 持有 | 篩選首次申辦預測的對象 | 當作預測該島首次申辦的特徵 | 已有 |
| `{isl}_env_level` | Feature | int 0–3 | `SB.envLevel` | U1、U4 | M02 向量、M06 知識 | 分群、知識輪廓 | 對外顯示財富等級 | 已有 |
| `{isl}_read` | Feature | bool | `read` | U1、U3 | 升級條件 | 知識輪廓 | — | 已有 |
| `{isl}_game_best` | Feature | int 0–3 | `game` | U1、U3 | 升級條件 | 知識、投入程度 | — | 已有 |
| `{isl}_quiz_best` | Feature | int 0–100 或缺值 | `quiz` | U1、U3 | 升級條件（≥70） | 知識輪廓 | 當作 KYC 或適合度 | 已有（0 和沒考混在一起，需修） |
| `{isl}_quiz_attempted` | Feature | bool | 事件紀錄 | U1、U3 | — | 區分「沒考」與「考很差」 | — | 要補 |
| `{isl}_task` | Feature | bool | `task` | U1、U3 | 升級條件 | 操作熟悉度 | — | 已有 |
| `{isl}_apply` | Feature | bool | `apply` | U1、U3 | 升級條件 | 知識輪廓 | — | 已有 |
| `{isl}_setting` | Feature | bool | `setting` | U1、U3 | 升級條件 | 服務使用習慣 | — | 已有 |
| `{isl}_uni_credits` | Feature | int 0–2 | `uniCourses` | U1、U3 | 升級條件 | 學習意願 | — | 已有（fx、trust 無課程，記為「不適用」） |
| `{isl}_visit_total` | Feature | int | `visits` | U1、U3 | — | 興趣 | — | 已有 |
| `{isl}_visit_organic_{w}d` | Feature | int | 事件 `visit` + source | U3、U4 | — | **興趣輪廓主要訊號** | 單憑此值推貸款（D003） | 要補 |
| `{isl}_visit_guided_{w}d` | Feature | int | 事件 `visit`（recommendation + mission） | U3 | — | 修正推薦造成的偏差 | 當作興趣 | 要補 |
| `{isl}_days_since_organic` | Feature | int 或缺值 | 事件 `visit` | U3、U4 | — | 近期性 | — | 要補 |
| `{isl}_calc_{w}d` | Feature | int | 事件 `calc` | U3、U4 | M06 S01 高意向 | 意圖訊號 | 貸款試算直接觸發貸款行銷 | 部分（只有存錢果園；貸款要補） |
| `{isl}_detail_view_{w}d` | Feature | int | 事件 `detail_view` | U3、U4 | — | 最強的意圖訊號 | — | 要補 |
| `{isl}_concept_acc` | Feature | float 0–1 或缺值 | `concepts` 依島彙總 | U1、U3 | 遊戲難度 | 知識輪廓、找出知識缺口 | — | 已有（需建知識點與島的對照表） |
| `{isl}_intent_after_T_30d` | **Label** | bool | 事件 `service_intent` | U3 | — | 轉換預測 | 未滿 30 天的樣本直接標成 0 | 要補 |

`{w}` 為時間窗口：先只做 30 天，資料夠多再加 7 天與 90 天。

### 6.2 全域欄位

| 欄位 | 角色 | 型態 | 來源 | 用途 | 禁止用途 | 狀態 |
|---|---|---|---|---|---|---|
| `persona`、`goal`、`level` | Feature | 類別 | 入島問卷 | U1、U3 | 當作風險屬性或適合度 | 已有 |
| `consent_data` | Eligibility | bool | `consent` | 全部 | — | 已有 |
| `consent_marketing` | Eligibility | bool | `consent` | U4 | — | 已有（**預設勾選，見 §9**） |
| `days_since_onboard` | Feature | int | 事件紀錄 | U3 | — | 要補 |
| `active_days_30d` | Feature | int | 事件紀錄 | U3 | — | 要補 |
| `badges_count`、`coins` | Feature | int | `badges`、`coins` | U1、U3 | — | 已有（需檢查是否只是其他欄位的加總） |
| `rec_ctr_30d`、`rec_dismiss_30d` | Feature | float、int | 推薦事件 | U3 | 把「沒點」當成「沒興趣」 | 要補 |
| 銀行內部屬性（資產區間、KYC 風險屬性、年齡層） | Eligibility 與 Constraint | 類別 | 銀行既有資料 | 只在 U4 內部 | 進入遊戲資料或畫面 | 不在原型範圍 |

---

## 7. 特徵工程

### 7.1 規模

每座島約 15 個候選特徵 × 8 島 ≈ 120 個，加上全域約 10 個。這是候選上限，經過 §7.3 篩選後預期留下 30–50 個。

### 7.2 前處理

| 問題 | 做法 |
|---|---|
| 沒考試不是 0 分 | 用缺值加 `_attempted` 指示欄位，不用 0 填補 |
| 沒造訪不等於沒興趣 | 保留 0，但同時提供 `active_days_30d` 讓模型區分「整體不活躍」和「只是不來這座島」 |
| 次數是長尾分布 | 取 `log1p`，或截斷在第 99 百分位 |
| 重複事件 | 同一島同一類型 10 秒內重複的事件合併成一筆 |
| 正規化 | 只對 Logistic Regression、K-means、神經網路做；樹模型不需要 |
| 類別欄位 | One-hot（persona、goal） |
| 資料外洩 | 所有轉換器只用訓練集擬合，再套到驗證集與測試集；依使用者與時間切分 |

### 7.3 特徵篩選

依序做：拿掉變異數接近 0 的欄位 → 相關係數 > 0.9 的成對欄位留一個（例如 `env_level` 和它的組成項）→ 用 L1 正則化的 Logistic Regression 或樹模型的重要度排名 → 消融實驗確認拿掉後表現不會下降。

---

## 8. 三個八維輪廓

三個輪廓都用 8 座島當維度，但**輸入不同、性質不同，不能互相換算**。

| 輪廓 | 回答 | 輸入 | 算法 | 誰看得到 |
|---|---|---|---|---|
| Knowledge | 懂多少 | `read` `quiz_best` `apply` `uni_credits` `concept_acc` | 規則加權，0–100 | 使用者（成長雷達）、銀行端 |
| Interest | 對什麼有興趣 | `visit_organic` `days_since_organic` `calc` `detail_view` | 規則加權；只計主動行為 | 銀行端；使用者端只用來排學習內容，不顯示分數 |
| Conversion | 可能使用什麼服務 | §6 的全部特徵 | **只能是模型輸出的機率** | 只有銀行端，且只對同意行銷者 |

規則：
- 未訓練的規則分數**不能叫轉換機率**。
- 每個維度有三種狀態：有分數、**未測量**（沒資料）、**不適用**（已持有，或該島無此項目）。雷達圖用灰色虛線畫未測量，不補假分數。
- 知識、興趣都不等於商品適合度；適合度只能來自正式 KYC。
- 現在的成長雷達是 5 維（`skill` 的 save、pay、credit、invest、protect），改成 8 維 Knowledge 輪廓可以順便解決 [open-questions](../open-questions.md) 裡雷達與島數不一致的問題。

---

## 9. Label 設計

以信用卡山為例：

1. 選一個觀察時間點 T。
2. **Eligibility**：T 時 `credit_held == 0`，且 `consent_marketing == true`（U4 模型）或 `consent_data == true`（U1 教育推薦模型）。
3. **Feature**：只用 T 之前的事件。
4. **Label**：T 之後 30 天內是否發生 `service_intent`（credit）。
5. T 之後還不滿 30 天的人不放進訓練集，不能標成 0。
6. 同一個人可以有多個 T，但切分訓練、驗證、測試時同一個人只能在其中一組。

貸款峽谷特別處理（[D003](../decisions.md#d003)、[M06](M06-segment-table.md)）：
- 不做「會不會申辦貸款」的行銷模型；改預測「會不會完成負債管理相關學習」。
- 貸款的轉換分數即使算出來，也只給 Constraint 層檢查用，不進推薦排序。

除了申辦，也可以預測教育目標：30 天內完成某島的 Lv3、完成某門大學課程。這類標籤不需要行銷同意，也比較符合「AI 不只為了賣商品」的定位。

---

## 10. 和現有設計衝突或需要修正的地方

| 發現 | 位置 | 建議 |
|---|---|---|
| **行銷同意預設勾選** | `js/learn.js` `consentStep`（`checked: ... : true`） | 和 [L02](../compliance/L02-privacy-consent.md)「可選同意」的精神不符，建議改成預設不勾選，用誘因鼓勵開啟 |
| 成長雷達 5 維、島嶼 8 座 | `SB.state.skill` | 改用 8 維 Knowledge 輪廓 |
| `uniCourses` 由 `learn.js` 直接寫入 | `js/learn.js` | 違反「只有 S0 能寫 `SB.state`」；補事件時一併收進 `core.js` |
| 貸款試算沒有記錄 | `js/panel.js` | 補 `calc` 事件，但標記為 Constraint 敏感 |
| `service_intent` 不是真的申辦 | `js/panel.js` | 原型可當代理標籤，簡報要說清楚 |

## 和其他概念的關係
- 欄位來源：[C03](../concepts/C03-island-level.md) 島嶼等級、[C04](../concepts/C04-university.md) 柴寶金融學堂、[C02](../concepts/C02-wealth-tier.md) 持有。
- 規則式使用：[M02](M02-rule-table.md)、[M06](M06-segment-table.md)。
- 模型使用與開發計畫：[M08](M08-ml-proposal.md)、[M03](M03-ml-uplift.md)。
- 同意與可解釋：[L02](../compliance/L02-privacy-consent.md)、[L03](../compliance/L03-ai-explainability.md)。

## 未決
- 保存期限、U2／U3 的合法依據：待法遵。
- 是否採用 [M08](M08-ml-proposal.md) 的 D015 修訂提案：待團隊決定。
