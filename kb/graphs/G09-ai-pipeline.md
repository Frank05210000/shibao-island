---
id: G09
title: AI 原型資料流程
status: 提案
depicts: [M07, M08, M02, M06, L02, D003]
updated: 2026-11-30
---

# G09 AI 原型資料流程

M08 實作計畫的全貌。實線框是**已經存在**的東西，虛線框是**要新增**的東西；紅色菱形是規則關卡，模型不能繞過。

```mermaid
flowchart TB
  subgraph GAME["遊戲端（瀏覽器，app.html）"]
    direction LR
    U["玩家在 8 座島的行為<br/>造訪、圖解、遊戲、測驗、任務、<br/>應用題、設定、大學、試算"]
    ST[("SB.state<br/>localStorage")]
    TR["SB.track 事件紀錄<br/>時間、島、類型、值、source、ref"]
    U --> ST
    U -.-> TR
    TR -.-> ST
  end

  subgraph PY["離線訓練（ml/，Python，不上線）"]
    direction TB
    GEN["generate.py<br/>合成資料：潛在變數 → 90 天事件流"]
    CON{"同意與用途篩選<br/>U1～U4（L02）"}
    FE["features.py<br/>以時間點 T 切分；<br/>T 前 = 特徵，T 後 30 天 = 標籤"]
    RB["rules.py<br/>M02、M06 規則基準"]
    CL["cluster.py<br/>K-means／GMM → 決策樹翻成規則"]
    TRN["train.py<br/>Logistic Regression／XGBoost"]
    ADV["展示級<br/>序列模型、bandit、uplift"]
    EV["評估報告<br/>PR-AUC、Top-K、校準、<br/>不適當推薦率"]
    EXP["export.py<br/>權重與報表 JSON"]
    GEN --> CON --> FE
    FE --> RB & CL & TRN & ADV
    RB & CL & TRN & ADV --> EV
    TRN & CL --> EXP
  end

  subgraph WEB["銀行端分析頁（ai.html）"]
    direction TB
    J[("assets/ml/*.json")]
    FJ["features.js<br/>和 features.py 算法一致"]
    PR["三個八維輪廓<br/>知識／興趣／轉換"]
    J --> PR
    FJ --> PR
  end

  subgraph HY["混合式推薦"]
    direction TB
    RK["模型排序候選"]
    GATE{"規則關卡<br/>同意、M06 禁止事項、<br/>D003 貸款、適合度"}
    KN{"該島知識<br/>是否足夠？"}
    OUT1["推金融服務資訊<br/>附 reason codes"]
    OUT2["改推該島教育內容"]
    DROP["不推薦"]
    RK --> GATE
    GATE -->|違反| DROP
    GATE -->|通過| KN
    KN -->|足夠| OUT1
    KN -->|不足| OUT2
  end

  ST -. "用我的遊戲資料<br/>（只在本機計算）" .-> FJ
  EXP -.-> J
  PR -.-> RK
  OUT1 & OUT2 -. "曝光、點擊、略過、<br/>學習完成、service_intent" .-> TR
  EV -. "人工審核後才更新模型" .-> EXP

  classDef new stroke-dasharray:5 4
  classDef gate fill:#fde8e6,stroke:#D9322B,color:#333
  class TR,GEN,FE,RB,CL,TRN,ADV,EV,EXP,J,FJ,PR,RK,OUT1,OUT2,DROP new
  class CON,GATE,KN gate
```

## 讀圖重點

- **兩條資料來源，同一套特徵算法。** 訓練用合成資料（`generate.py`），展示時用玩家自己的存檔（`features.js`）。兩邊必須算出一樣的特徵，靠一致性測試保證。
- **規則關卡在模型之後。** 模型只負責排序；違反同意、M06 禁止事項、D003 的推薦一律丟掉。
- **知識不足就先教。** 模型認為有興趣、但該島知識不夠時，推教育內容，不推服務。
- **回饋迴圈要人工把關。** 推薦結果會回到事件紀錄，但重新訓練是離線做、審核後才更新，不做即時自我學習。

相關：[M07](../marketing/M07-data-dictionary.md)、[M08](../marketing/M08-ml-proposal.md)、[G10](G10-data-er.md)、[G06](G06-segmentation.md)、[L02](../compliance/L02-privacy-consent.md)、[D003](../decisions.md#d003)
