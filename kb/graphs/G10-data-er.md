---
id: G10
title: 資料 ER 圖
status: 提案
depicts: [M07, M08, C02, C03, C04, L02]
updated: 2026-11-30
---

# G10 資料 ER 圖

M07 資料字典的實體關係。分三層：

- **內容**：`js/data.js` 和柴寶金融學堂的靜態資料，全部使用者共用。
- **使用者狀態**：現在存在 `SB.state`（localStorage）裡的資料。
- **新增**：事件紀錄，以及離線訓練才會產生的快照、標籤、模型輸出。

每個欄位的說明寫著「已有」「要補」「衍生」，對應 M07 的實作狀態。

```mermaid
erDiagram
  %% ── 內容（靜態，全部使用者共用）──
  ISLAND {
    string island_id PK "savings…trust，8 座，已有"
    string name "存錢果園…信託島"
    string dim "save／pay／credit／invest／protect"
  }
  QUIZ_ITEM {
    int item_id PK "117 題，已有"
    string island_id FK
    string concept_id FK "全部都有標記"
    int level "1～3"
  }
  CONCEPT {
    string concept_id PK "例：revolving-interest"
    string island_id FK "對照表要補"
  }
  COLLEGE {
    string college_id PK "6 個學院，已有"
    string island_id FK "fx、trust 沒有學院"
  }
  COURSE {
    string course_id PK "12 門，例：credit_1"
    string college_id FK
  }

  %% ── 使用者狀態（SB.state，localStorage）──
  USER {
    string uid PK "隨機假名 ID，要補"
    string persona "入島問卷，已有"
    string goal "已有"
    int level "1～3，已有"
    datetime onboarded_at "要補"
  }
  CONSENT {
    string uid FK
    bool data "必要同意，已有"
    bool marketing "可選同意，已有（預設勾選要改）"
    datetime changed_at "要補"
  }
  ISLAND_STATE {
    string uid FK
    string island_id FK
    int visits "只有累計，已有"
    bool read "已有"
    int game_best "最佳星數 0～3"
    int quiz_best "最佳百分比，0 和沒考要分開"
    bool task_apply_setting_uni "已有"
    bool calc_alert "只有存錢果園會觸發"
  }
  HOLDING {
    string uid FK
    string island_id FK
    int level "0～3，Eligibility，不當特徵"
  }
  CONCEPT_STAT {
    string uid FK
    string concept_id FK
    int right "已有"
    int wrong "已有"
  }
  COURSE_DONE {
    string uid FK
    string course_id FK "uniCourses，已有"
  }

  %% ── 新增：事件與推薦 ──
  EVENT {
    string event_id PK "要補"
    string uid FK
    datetime t "毫秒時間戳記"
    string island_id FK "全域事件為 null"
    string type "visit、quiz、calc、detail_view…"
    float value "星數、百分比、開關"
    string source "organic／recommendation／mission／unknown"
    string ref FK "選填：推薦 ID"
  }
  RECOMMENDATION {
    string rec_id PK "要補"
    string uid FK
    datetime t
    string island_id FK
    string action "服務資訊或教育內容"
    string decided_by "rule／model／bandit"
    string reason_codes "只能引用實際特徵"
  }

  %% ── 離線訓練產生（衍生，不存在瀏覽器）──
  SNAPSHOT {
    string uid FK
    datetime T "觀察時間點"
    string features "只用 T 之前的事件"
  }
  LABEL {
    string uid FK
    datetime T
    string island_id FK
    string label_type "service_intent／完成 Lv3"
    bool y "T 後 30 天；未滿 30 天不收"
  }
  MODEL {
    string model_id PK "衍生"
    string algo "LR、XGBoost、K-means…"
    int seed
    string data_version
  }
  PREDICTION {
    string uid FK
    datetime T
    string island_id FK
    string model_id FK
    float score "轉換輪廓只能來自這裡"
  }
  SEGMENT {
    string uid FK
    datetime T
    string segment_id "S01…或 k-means 群號"
    string method "rule／kmeans"
  }

  ISLAND ||--o{ QUIZ_ITEM : "有題目"
  ISLAND ||--o{ CONCEPT : "涵蓋知識點"
  CONCEPT ||--o{ QUIZ_ITEM : "標記"
  ISLAND ||--o| COLLEGE : "對應學院"
  COLLEGE ||--|{ COURSE : "開課"

  USER ||--|| CONSENT : "同意設定"
  USER ||--|{ ISLAND_STATE : "每島一筆"
  ISLAND ||--o{ ISLAND_STATE : ""
  USER ||--|{ HOLDING : "每島一筆"
  USER ||--o{ CONCEPT_STAT : "答題紀錄"
  CONCEPT ||--o{ CONCEPT_STAT : ""
  USER ||--o{ COURSE_DONE : "修課"
  COURSE ||--o{ COURSE_DONE : ""

  USER ||--o{ EVENT : "產生"
  ISLAND |o--o{ EVENT : "發生在"
  USER ||--o{ RECOMMENDATION : "收到"
  RECOMMENDATION |o--o{ EVENT : "曝光、點擊、後續行為"

  USER ||--o{ SNAPSHOT : "每個 T 一筆"
  EVENT }o--o{ SNAPSHOT : "彙總成特徵"
  SNAPSHOT ||--o{ LABEL : "對應未來結果"
  SNAPSHOT ||--o{ PREDICTION : "輸入"
  MODEL ||--o{ PREDICTION : "產生"
  SNAPSHOT ||--o| SEGMENT : "分群"
  PREDICTION }o--o| RECOMMENDATION : "排序依據"
```

## 讀圖重點

- **`ISLAND_STATE` 是彙總，`EVENT` 是明細。** 現在只有彙總，沒有時間，所以要補 `EVENT`；補了之後，`ISLAND_STATE` 可以由 `EVENT` 重算出來，兩者不會打架。
- **`HOLDING` 只連到資格，不連到特徵。** 在首次申辦的預測裡，持有狀態是篩選條件，放進特徵就是標籤外洩。
- **`SNAPSHOT` 和 `LABEL` 以時間點 T 隔開。** 特徵只看 T 之前，標籤只看 T 之後 30 天。這條線是防外洩測試要檢查的地方。
- **`RECOMMENDATION` 和 `EVENT` 用 `ref` 串起來。** 這樣才分得出「被推薦後才去」和「自己去」，也才能做 uplift。
- **`CONCEPT` 到 `ISLAND` 的對照表還沒有。** 題目有知識點標記，但沒有正式表格說明每個知識點屬於哪座島；要算各島的知識點正確率，得先補這張表。

相關：[M07](../marketing/M07-data-dictionary.md)、[M08](../marketing/M08-ml-proposal.md)、[G09](G09-ai-pipeline.md)、[L02](../compliance/L02-privacy-consent.md)
