---
id: G04
title: 島的狀態
status: 定案
depicts: [D014, D005, C05, C07]
updated: 2026-11-24
---

# G04 島的狀態

每座島在任何時候都處於下列其中一種狀態。「已持有」和「學習中」是兩件獨立的事：已持有決定有沒有建築，學習程度決定環境。

```mermaid
stateDiagram-v2
  state "灰色<br/>未持有、未學習<br/>可預覽使用後的樣子" as Grey
  state "學習中<br/>未持有，環境開始長" as Learning
  state "已持有<br/>有建築，環境照學習程度" as Owned
  state "荒廢<br/>長期沒互動，長雜草" as Wilted
  state "燈暗<br/>持有減少，建築保留" as Dim

  [*] --> Grey
  Grey --> Learning: 完成第一個知識或行動
  Grey --> Owned: 開始使用服務
  Learning --> Owned: 開始使用服務
  Learning --> Wilted: 長期沒互動
  Owned --> Wilted: 長期沒互動
  Wilted --> Learning: 複習一題（未持有）
  Wilted --> Owned: 複習一題（已持有）
  Owned --> Dim: 持有減少
  Dim --> Owned: 恢復使用
```

規則：建築不會被拆，只會燈暗；環境會荒廢，但一定可以修復。

相關：[D014](../decisions.md#d014)、[D005](../decisions.md#d005)、[C05](../concepts/C05-decay.md)、[C07](../concepts/C07-island-unlock.md)
