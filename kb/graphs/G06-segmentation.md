---
id: G06
title: 從島嶼等級到精準行銷
status: 提案
depicts: [M02, M06, L02, D015]
updated: 2026-11-24
---

# G06 從島嶼等級到精準行銷

規則版，不用機器學習（D015）。

```mermaid
flowchart LR
  G{"已同意<br/>個人化行銷？"} -->|否| X["不進入分群"]
  G -->|是| IN

  subgraph IN["輸入"]
    I1["8 座島的環境等級"]
    I2["8 座島的持有狀況"]
    I3["柴寶金融學堂學位"]
    I4["近 30 天行動訊號"]
    I5["內部屬性<br/>資產區間、年齡層、KYC"]
  end

  IN --> R["真值表規則<br/>MR-01 ～ MR-04"]
  R --> S["分群 S01 ～ S08<br/>依代號順序取第一個符合的"]
  S --> C{"檢查該群的<br/>禁止事項"}
  C --> A["行銷動作<br/>例：投資入門課、保障缺口試算"]
  A --> K["追蹤：群的人數、<br/>知識等級提升率"]
```

相關：[M02](../marketing/M02-rule-table.md)、[M06](../marketing/M06-segment-table.md)、[L02](../compliance/L02-privacy-consent.md)、[D015](../decisions.md#d015)
