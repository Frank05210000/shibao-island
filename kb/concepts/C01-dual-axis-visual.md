---
id: C01
title: 雙軸視覺模型
status: 已取代（D019）
depends: []
related: [C02, C03, C04, C05, M01, L04]
decisions: [D001, D016]
updated: 2026-11-24
---

# C01 雙軸視覺模型

## 一句話
**知識＋行動軸決定環境茂盛度與建築大小等級；真實帳戶持有軸決定建築的上色、細節與鑲金質感**（依 [D016](../decisions.md#d016)，部分取代 [D001](../decisions.md#d001)）。

## 內容

| 軸 | 畫面元素 | 由什麼決定 | 詳見 |
|---|---|---|---|
| 知識＋行動（`envLevel` 0–3） | 環境（植被、天氣）＋ 建築大小與等級 | 學習、測驗、小遊戲、站內模擬行動 | [C03](C03-island-level.md) |
| 真實持有（`holdLevel` 0–3） | 建築質感（0 奶油白模 → 1 上色 → 2 路燈旗幟 → 3 鑲金） | 銀行真實往來與持有狀態（僅本人可見） | [C02](C02-wealth-tier.md) |

- 知識＋行動占畫面的主要成長感：零持有使用者也能升到 Lv3 並長出完整建築，不設課金門檻。
- 兩軸交叉仍可於內部進行客群分群，見 [M01](../marketing/M01-quadrants.md) 與 [M06](../marketing/M06-segment-table.md)。

## 和其他概念的關係
- 取代了 [C08 主大陸材質＝財富](C08-continent-material.md)。
- 建築質感僅本人可見：[L04](../compliance/L04-wealth-visibility.md)。
- 對應到現行架構：[docs/current/ARCHITECTURE.md](../../docs/current/ARCHITECTURE.md)。

## 未決
[Q01](../open-questions.md#q01) · [Q02](../open-questions.md#q02) · [Q03](../open-questions.md#q03)
