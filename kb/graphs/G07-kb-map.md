---
id: G07
title: 知識庫地圖
status: 自動產生
depicts: [全部]
updated: 2026-11-24
---

# G07 知識庫地圖

箭頭方向：A → B 表示「B 依賴 A」（取自每個檔案的 `depends` 欄位）。顏色代表狀態。

> 這張圖由腳本從各檔案的 frontmatter 自動產生，**不要手動修改**。新增或修改概念後，執行 `python3 graphs/build_g07.py` 重新產生。

```mermaid
flowchart LR
  subgraph CG["核心概念"]
    C01["C01 雙軸視覺模型"]
    C02["C02 財富（建築）"]
    C03["C03 功能島等級（知識＋行動）"]
    C04["C04 柴寶金融學堂"]
    C05["C05 衰退與降級"]
    C06["C06 新開戶冷啟動"]
    C07["C07 島嶼顯示規則（不鎖島）"]
    C08["C08 主大陸材質＝財富"]
    C09["C09 權益系統"]
    C10["C10 業務導流"]
  end
  subgraph IG["功能島"]
    I01["I01 存款島"]
    I02["I02 卡片島"]
    I03["I03 支付島"]
    I04["I04 外匯島"]
    I05["I05 貸款島"]
    I06["I06 投資島"]
    I07["I07 保險島"]
    I08["I08 信託島"]
  end
  subgraph MG["行銷"]
    M01["M01 財富 × 知識四象限"]
    M02["M02 規則式真值表"]
    M03["M03 機器學習與 uplift"]
    M04["M04 聯邦學習"]
    M05["M05 資料應用三階段"]
    M06["M06 內部分群定義表"]
    M07["M07 八島資料字典與特徵規格"]
    M08["M08 D015 修訂提案：混合式推薦與機器學習原型"]
  end
  subgraph LG["法遵"]
    L01["L01 公平待客與適合度"]
    L02["L02 個資與行銷同意"]
    L03["L03 AI 可解釋與公平"]
    L04["L04 財富可見性"]
  end
  C03 --> L01
  M03 --> L03
  C01 --> L04
  C02 --> L04
  C01 --> C02
  C01 --> C03
  C01 --> C04
  C03 --> C04
  C01 --> C05
  C02 --> C05
  C01 --> C06
  C02 --> C06
  C03 --> C06
  C01 --> C07
  C02 --> C07
  C03 --> C07
  C01 --> C09
  C02 --> C09
  C01 --> C10
  C03 --> C10
  C01 --> I01
  C03 --> I01
  C01 --> I02
  C03 --> I02
  C01 --> I03
  C03 --> I03
  C01 --> I04
  C03 --> I04
  C01 --> I05
  C02 --> I05
  C03 --> I05
  C01 --> I06
  C03 --> I06
  C01 --> I07
  C03 --> I07
  C01 --> I08
  C03 --> I08
  C01 --> M01
  C02 --> M01
  C04 --> M01
  C03 --> M02
  C04 --> M02
  M02 --> M03
  M03 --> M04
  M02 --> M05
  M03 --> M05
  M04 --> M05
  M02 --> M06
  M03 --> M06
  C02 --> M06
  M02 --> M07
  M06 --> M07
  L02 --> M07
  C03 --> M07
  M07 --> M08
  M02 --> M08
  M06 --> M08
  classDef done fill:#e1f5ee,stroke:#1d9e75,color:#085041
  classDef prop fill:#e6f1fb,stroke:#378add,color:#0c447c
  classDef draft fill:#f1efe8,stroke:#888780,color:#444441
  classDef hold fill:#faeeda,stroke:#ba7517,color:#633806
  classDef old fill:#fcebeb,stroke:#a32d2d,color:#501313,stroke-dasharray:4 3
  class L02,C01,C03,C06,C07 done
  class L01,L03,L04,C02,C04,C05,C09,C10,I05,I07,M01,M02,M06,M08 prop
  class I01,I02,I03,I04,I06,I08,M07 draft
  class M03,M04,M05 hold
  class C08 old
```

| 顏色 | 狀態 |
|---|---|
| 綠 | 定案 |
| 藍 | 提案 |
| 灰 | 草案 |
| 黃 | 暫緩 |
| 紅虛線 | 已取代 |
