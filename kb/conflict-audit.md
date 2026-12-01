# 知識庫衝突審查與編號對照表（Conflict Audit）

> 產生日期：2026-12-01（Project Renaissance Phase 0–1）
> 權威文件：[VISION.md](../VISION.md)｜[CONSTRAINTS.md](../CONSTRAINTS.md)｜[docs/current/ARCHITECTURE.md](../docs/current/ARCHITECTURE.md)

## 1. 衝突清單與處置狀態

| 編號 | 衝突項目 | 原有矛盾 | 現行處置與權威來源 |
|---|---|---|---|
| CA-01 | `SPEC.md` 離線／禁 ESM 規則 vs `app.html` / `ai.html` | `SPEC.md` 禁止 ES Modules、fetch、CDN；但 `app.html` 用 Three.js ESM、`ai.html` fetch JSON | `SPEC.md` 標記為 `Superseded / Archived`；Three.js 本地化至 `assets/vendor/three/`；權威規格移至 `docs/current/ARCHITECTURE.md` |
| CA-02 | `D001` vs `D016` 雙軸建築規則 | `D001`、`C01`、`glossary.md`、`app.html` 文案仍寫建築大小＝財富，與 `D016` 矛盾 | `D001` 標為 `部分取代 → D016`；統一以 `D016` 為準（建築大小＝知識＋行動，材質上色／鑲金＝持有） |
| CA-03 | `D010` 跑馬燈 vs `D016` 禁止跑馬燈 | `C10` / `G05` / `G08` 仍描述跑馬燈，但程式碼已依 `D016` 移除 | 以 `D016` 為準，停用跑馬燈，改以個人化主頁「今日柴寶建議」提供不干擾之引導 |
| CA-04 | `D015` 不做 ML vs `M08` / `ml/` / `ai.html` | `D015` 仍為定案，但 ML 管線與 `ai.html` 已實作，且 `M08` 內部 §0 與 §4–§9 範圍矛盾 | 新增 `D017`（`提案中・原型已驗證`，未虛構團隊定案），同時推進 Phase 1 規則閘門與 Phase 2 分群／校準 ML／銀行平台 |
| CA-05 | 6 島 vs 8 島不一致（`Q10`、`I04`、`I08`、`learn.js`、`demo.js`、`panel.js`） | 資料與小遊戲已有 8 島，但大學僅 6 學院、`demo.js` 僅 6 島、`panel.js` 仍有外匯／信託預覽舊文案 | 全面補齊 8 島（8 學院 16 課、8 島示範帳號與事件、移除過時預覽文案），關閉 `Q10` |
| CA-06 | 五維雷達 vs 八島輪廓（`Q19`） | 消費端用 5 維雷達壓縮 8 島，銀行端用 8 島輪廓 | 消費端與銀行端統一採用 **8 島 Knowledge / Interest / Evidence 概念**（銀行端另含校準 Intent） |
| CA-07 | `I04` 鎖島 vs `D014` 不鎖島 | `I04-fx.md` 仍寫需等存款島 Lv1 才開放 | 以 `D014` 為準（全面不鎖島） |
| CA-08 | `GEMINI.md` 絕對路徑與 `tools/graph.py` 57 項誤報 | `GEMINI.md` 寫死本機絕對路徑；`graph.py` 誤將 `erDiagram` 的 `{`/`}` 當作括號不成對 | `GEMINI.md` 改為 `@AGENTS.md`；修正 `tools/graph.py` 支援 `erDiagram` 並更新 `G08` |

## 2. 原有編號可追溯性對照

- **決策（`kb/decisions.md`）**：`D001`–`D016`（完整保留）＋ 新增 `D017`（提案中）
- **概念（`kb/concepts/`）**：`C01`–`C10`（`C08` 已取代；其餘依 `D016` 同步）
- **島嶼（`kb/islands/`）**：`I01`–`I08`（對應 `savings`, `credit`, `payment`, `fx`, `loan`, `invest`, `insure`, `trust`）
- **行銷與 AI（`kb/marketing/`）**：`M01`–`M08`（含 `MR-01`–`MR-04`、`S01`–`S08`、`U1`–`U4`）
- **合規（`kb/compliance/`）**：`L01`–`L04`（整合入 `CONSTRAINTS.md` 分級治理）
- **系統圖（`kb/graphs/`）**：`G01`–`G11`
- **待決問題（`kb/open-questions.md`）**：`Q01`–`Q22`
