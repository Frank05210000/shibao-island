---
id: G01
title: 雙軸模型
status: 定案
depicts: [D001, D016, C01, C02, C04, L04]
updated: 2026-11-24
---

# G01 雙軸模型

用戶做的事分成三類：**持有**長出建築；**知識＋行動**讓環境變茂盛。柴寶金融學堂的學分算在知識裡。

```mermaid
flowchart LR
  subgraph DO["用戶做了什麼"]
    H["持有<br/>開戶、買保單、辦卡"]
    K["知識<br/>讀懂、通過測驗"]
    A["行動<br/>試算、模擬、設定"]
  end
  U["柴寶金融學堂學分"] --> K

  H --> B["建築<br/>出現、變多、變大"]
  K --> E["環境<br/>荒地 → 草地 → 花園 → 森林"]
  A --> E

  B --> B1["只有本人看得到"]
  E --> E1["訪客也看得到"]
  E --> L["島的等級"]

  classDef wealth fill:#ffe9d2,stroke:#e8954a,color:#3b2a20
  classDef know fill:#e1f5ee,stroke:#1d9e75,color:#085041
  class H,B,B1 wealth
  class K,A,E,E1,L,U know
```

| 顏色 | 意思 |
|---|---|
| 橘 | 財富軸（建築） |
| 綠 | 知識軸（環境） |

> 依 [D016](../decisions.md#d016) 更新：建築大小看知識＋行動，持有只決定上色、細節、鑲金。

相關：[D001](../decisions.md#d001)、[D016](../decisions.md#d016)、[C01](../concepts/C01-dual-axis-visual.md)、[C02](../concepts/C02-wealth-tier.md)、[C04](../concepts/C04-university.md)、[L04](../compliance/L04-wealth-visibility.md)
