# 柴寶島機器學習模組（理財馬拉松流失預測）

本目錄包含柴寶島「理財馬拉松流失預測」離線 Python 訓練、分群、驗證與匯出管線。
產出之輕量 JSON 置於 `assets/ml/`，並與前端 UMD 推論模組（`js/ai/features.js`、`js/ai/score.js`、`js/ai/rules.js`）透過自動化一致性測試確保數值誤差 ≤ `1e-6`。

> [!IMPORTANT]
> **用途治理（D020）**：流失風險分數**僅限用於陪跑（`coaching`）**——例如每週記帳提醒、建議彈性調降月目標、推薦該情境下一個學習模組、柴寶陪跑訊息。**嚴禁用於行銷、金融商品推薦或授信評估**，所有用途均須通過 `dropout_usage_allowed(purpose)`／`AIRules.dropoutUsageAllowed(purpose)` 閘門檢查。

---

## 1. 安裝與環境要求

- **Python**：3.10+（優先使用 `ml/.venv/bin/python`）
- **Node.js**：v18+（用於 `export_content.mjs` 與前後端一致性測試）

```bash
python3 -m pip install -r ml/requirements.txt
```

---

## 2. 快速執行

一行指令完成全部流程（內容規格、20,000 名合成跑者、第 60 天特徵快照、規則驗證、軌跡分群、單一流失模型訓練與校準、JSON 匯出、評估報告、pytest 測試）：

```bash
bash ml/run_all.sh
```

預計執行時間：約 15–30 秒（遠低於 5 分鐘上限）。

---

## 3. 檔案架構與用途

| 檔案 | 語言 | 用途說明 |
|---|---|---|
| `ml/schema.json` | JSON | 理財馬拉松流失預測資料、情境主線與 14 項特徵的唯一定義。 |
| `ml/export_content.mjs` | Node.js | 自 `js/data.js` 與 `js/learn.js` 匯出 8 島、測驗與課程規格至 `ml/data/content.json`。 |
| `ml/generate.py` | Python | 合成 20,000 位跑者（`--n 20000 --months 12 --seed 42 --out ml/data/`），涵蓋 4 情境（`wealth`/`travel`/`house`/`car`）、3 型態（`stable`/`sprint_stall`/`catch_up`）、8 大支出分類與主線學習進度，輸出 `runners.parquet`、`monthly.parquet`、`truth.json`。 |
| `ml/features.py` | Python | 第 60 天快照特徵與 `dropout_6m` 標籤建構（依 `uid` 70/15/15 切分）；並提供與 `js/ai/features.js` 1:1 對齊的 `dropout_features(...)` 純函式。 |
| `ml/rules.py` | Python | 保留既有 M06／D003／同意規則，新增 D020 陪跑用途閘門 `dropout_usage_allowed(purpose)` 與流失規則基準 `rule_dropout_score(features)`。 |
| `ml/cluster.py` | Python | 依逐月記帳天數與儲蓄達成率時間形狀做 KMeans（k ∈ [2, 6] 依 silhouette 自動選取），不讀 `archetype` 自動命名為穩定型／衝刺後停滯／落後追趕，並以淺決策樹萃取中文規則及計算 ARI。 |
| `ml/train.py` | Python | 單一流失模型比較：規則基準 vs 校準邏輯斯迴歸（Platt 校準於 valid，供瀏覽器計算）vs XGBoost（離線對照）；計算 PR-AUC（含依 `uid` 95% Bootstrap CI）、ROC-AUC、Brier、10-bin 校準與增益曲線。 |
| `ml/explain.py` | Python | 特徵中文標籤、個人化貢獻排序（Top Reasons）與 D020 陪跑專用行動模板（內建金融商品關鍵字防護）。 |
| `ml/export.py` | Python | 匯出 6 份帶 `model_version` 與 `synthetic: true` 的 JSON 至 `assets/ml/`：`model_lr.json`、`metrics.json`、`clusters.json`、`analytics.json`、`sample_profiles.json`、`feature_spec.json`。 |
| `ml/generate_report.py` | Python | 產出模型比較、校準／增益與分群軌跡圖檔，並撰寫 `ml/reports/report.md`。 |
| `ml/run_all.sh` | Bash | 端到端執行與 pytest 驗收腳本。 |
| `ml/tests/` | Python | `test_js_parity.py`（Python vs Node.js 特徵／分數／規則一致性 ≤ 1e-6）與 `test_pipeline.py`（防外洩、schema、PR-AUC 區間、D020 無金融商品字詞、隱私無個資）。 |

---

## 4. 快照、特徵與標籤規格

- **快照點**：計畫開始後第 60 天（第 2 個月底），記帳分窗 `m1 = [0, 30)`、`m2 = [30, 60)` 天；若前端呼叫時 `now < startDate + 60`，快照日為 `min(now, startDate + 60)`，未到月份記 0。
- **標籤 `dropout_6m`**：計畫開始第 180 天前出現連續 30 天未記帳或計畫中止（不含原訂月數內已達標完賽者）。
- **14 項特徵**（13 數值＋1 類別，前端可由 `SB.state.ledger`、`SB.state.quest`、`SB.state.consent` 與計畫設定直接計算）：
  - `log_days_m1`、`log_days_m2`、`hit_m1`、`hit_m2`、`save_ratio_m1`、`save_ratio_m2`、`save_slope`、`days_since_last_log`、`has_budget`（來源：`ledger`）
  - `main_modules_done`、`quiz_avg`（來源：`quest`）
  - `consent_service`（來源：`consent`）
  - `target_months`、`scenario`（來源：`plan`）
- `archetype` 僅用於合成資料生成與分群診斷（ARI），**嚴禁**作為模型特徵或分群命名依據。

---

## 5. 測試與誠實聲明

```bash
ml/.venv/bin/python -m pytest ml/tests -q
```

- 本管線所有資料與評估指標皆基於**合成資料（`synthetic: true`）**，僅用於驗證架構、校準流程、前後端一致推論與合規閘門，不代表真實銀行客戶行為或成效。
- 嚴格遵守 `CONSTRAINTS.md`：不使用真實個資，所有輸出不含 PII 欄位。
