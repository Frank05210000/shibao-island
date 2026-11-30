---
id: G11
title: AI 示範開發路線
status: 提案
depicts: [M07, M08, D015]
updated: 2026-11-30
---

# G11 AI 示範開發路線

依 [M08 §0](../marketing/M08-ml-proposal.md) 縮減後的範圍：概念＋最小可運作示範。綠色是已完成，黃色是進行中，灰色虛線是只寫進簡報的未來計畫。

```mermaid
flowchart LR
  subgraph S1["1 規劃"]
    P1["M07 資料字典<br/>M08 提案<br/>G09 流程、G10 ER"]
  end
  subgraph S2["2 資料"]
    E1["遊戲端事件紀錄<br/>SB.track（已上線）"]
    E2["ml/ 流程第一版<br/>特徵、規則、LR、理由"]
    E3["合成資料小修<br/>5,000 人、數字合理"]
  end
  subgraph S3["3 示範"]
    W1["ai.html 單一客戶<br/>決策解釋"]
    W2["ai.html 用我的<br/>遊戲資料"]
    T1["JS 與 Python<br/>特徵一致性測試"]
  end
  subgraph S4["4 交付"]
    D1["簡報：架構圖<br/>＋混合式決策"]
    D2["簡報：未來驗證計畫<br/>假設 H1–H7＋A/B 測試"]
    D3["團隊決定 D017"]
  end
  F1["進階模型<br/>序列、bandit、uplift"]
  F2["真實資料<br/>A/B 測試驗證"]

  P1 --> E1 & E2
  E2 --> E3
  E1 --> W2
  E3 --> W1 & W2
  W2 --> T1
  W1 & W2 --> D1
  P1 --> D2
  D1 & D2 --> D3
  D2 -.-> F1 -.-> F2

  classDef done fill:#DCF1F0,stroke:#5aa69f,color:#333
  classDef doing fill:#FFF6DA,stroke:#e0b43c,color:#333
  classDef future fill:#F6F6F6,stroke:#9A9A9A,stroke-dasharray:5 4,color:#666
  class P1,E1,E2 done
  class E3,W1,W2,T1 doing
  class D1,D2,D3 doing
  class F1,F2 future
```

## 讀圖重點
- 合成資料小修和 `ai.html` 平行進行；`ai.html` 依 `assets/ml/*.json` 的欄位開發，資料重產時介面不用改。
- 「用我的遊戲資料」需要遊戲端事件紀錄（已上線）和 JS 版特徵計算；一致性測試保證 JS 和 Python 算出一樣的特徵。
- 進階模型與真實資料驗證只放在簡報，不在這次實作。

相關：[M08](../marketing/M08-ml-proposal.md)、[G09](G09-ai-pipeline.md)、[G10](G10-data-er.md)
