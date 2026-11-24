---
id: C01
title: 雙軸視覺模型
status: 定案
depends: []
related: [C02, C03, C04, C05, M01, L04]
decisions: [D001]
updated: 2026-11-24
---

# C01 雙軸視覺模型

## 一句話
**建築的豪華程度代表財富，環境的茂盛程度代表知識。** 兩軸疊在同一個畫面上，互不干擾。

## 內容

| 軸 | 畫面元素 | 由什麼決定 | 詳見 |
|---|---|---|---|
| 財富 | 建築：材質、樓層、裝飾 | 資產、往來深度 | [C02](C02-wealth-tier.md) |
| 知識 | 環境：植被、天氣、季節、動物 | 學習、測驗、行動 | [C03](C03-island-level.md) |

- 環境占畫面的大部分面積：知識是用戶**能自己掌握**的軸，所以讓它最顯眼。
- 財富低的人可以住小屋，但小屋周圍可以是一片森林，挫折感較低。
- 兩軸交叉分出四個客群，見 [M01](../marketing/M01-quadrants.md)。

### 環境階段（草案）
荒地 → 草地 → 花園 → 森林（可再加天氣：陰 → 晴 → 彩虹）

### 建築風格（草案）
木屋 → 磚房 → 洋樓 → 城堡（實際命名待美術定稿）

## 和其他概念的關係
- 取代了 [C08 主大陸材質＝財富](C08-continent-material.md)。
- 建築只有本人看得到：[L04](../compliance/L04-wealth-visibility.md)。
- 對應到程式：`SB.islandLevel`（read/game/quiz/task 里程碑）→ 環境；財富需要新增欄位，見 [Q02](../open-questions.md#q02)。

## 未決
[Q01](../open-questions.md#q01) · [Q02](../open-questions.md#q02) · [Q03](../open-questions.md#q03)
