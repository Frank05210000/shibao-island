---
id: C03
title: 功能島等級與三選二門檻
status: 提案
depends: [C01]
related: [I01, I02, I03, I04, I05, I06, I07, I08, L01]
decisions: [D002]
updated: 2026-11-24
---

# C03 功能島等級與三選二門檻

## 一句話
每座島分 Lv0–Lv3。每升一級有三個條件：**知識、行動、持有**，達到其中兩項就升級；**持有不是必要條件**。

## 內容

| 條件 | 例子 | 性質 |
|---|---|---|
| 知識 | 讀完入門、通過測驗 | 在島上或[財寶大學](C04-university.md)完成 |
| 行動 | 做試算、設定提醒、完成模擬操作 | 不涉及金錢 |
| 持有 | 實際擁有某項商品 | 可選，不是必要條件 |

- 只靠「知識＋行動」就能升級，避免誘導購買，見 [L01](../compliance/L01-fair-treatment.md)。
- 島的等級主要反映在**環境**上（[C01](C01-dual-axis-visual.md)）。
- 完整示範：[I07 保險島](../islands/I07-insure.md)。

## 和原型程式的差異
原型的 `SB.islandLevel(id)` 是 0..4，等於完成了幾個 read/game/quiz/task 里程碑，沒有「持有」的概念。要怎麼對齊見 [Q02](../open-questions.md#q02)。

## 未決
[Q02](../open-questions.md#q02) · [Q07](../open-questions.md#q07)
