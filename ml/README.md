# 柴寶島機器學習模組（ML Prototype Stage 1）

本目錄包含柴寶島機器學習原型第 1 段（離線 Python 研發與驗證流程）。
所有程式與輸出均與競賽前端解耦，產出輕量 JSON 檔案置於 `assets/ml/` 供前端網頁直接讀取。

---

## 1. 安裝與環境要求

- **Python**：3.10+（本機使用 3.13）
- **Node.js**：v18+（本機使用 v22）

```bash
# 安裝所需套件（已鎖定版本）
python3 -m pip install -r ml/requirements.txt
```

套件清單（`ml/requirements.txt`）：
- `numpy==2.4.3`
- `pandas==3.0.1`
- `scikit-learn==1.7.2`
- `xgboost==3.4.1`
- `shap==0.54.1`
- `matplotlib==3.10.6`
- `pyarrow==21.0.0`
- `pytest==8.4.2`

> **注意**：第 1 段不依賴 PyTorch（第 4 段展示級序列模型才需要）。

---

## 2. 快速執行

一行腳本從頭跑完所有流程（自內容萃取、合成資料、特徵計算、分群、訓練、解釋到匯出與產出報告）：

```bash
bash ml/run_all.sh
```

預計執行時間：約 1～3 分鐘（遠低於 10 分鐘驗收標準）。

---

## 3. 檔案架構與用途

| 檔案 | 語言 | 用途說明 |
|---|---|---|
| `ml/schema.json` | JSON | **事件格式唯一定義**（嚴禁任意修改，與前端 `SB.track` 保持單一事實來源）。 |
| `ml/export_content.mjs` | Node.js | 自 `js/data.js` 與 `js/learn.js` 萃取 8 島、38 個知識點、117 題測驗與 12 門財寶大學課程，輸出至 `ml/data/content.json`。 |
| `ml/generate.py` | Python | 合成資料生成器（`--n 10000 --days 90 --seed 42`），產生 `users.parquet`、`events.parquet` 與 `truth.json`。 |
| `ml/features.py` | Python | 特徵快照（`build_snapshots`）與標籤建構（`build_labels`）；依使用者切分 train/valid/test；以純函式實作與 JS 算法對齊。 |
| `ml/rules.py` | Python | M02、M06 規則引擎與 D003 貸款限制；實作閘門函式 `allowed(user, island, action) -> bool`。 |
| `ml/cluster.py` | Python | K-means（k=2..10 自動選 k）與 GMM 對照；以決策樹萃取可讀白箱規則；計算與 Persona（ARI）及 M06 分群之交叉表。 |
| `ml/train.py` | Python | 八島模型訓練（貸款專注於教育標籤，其餘預測首度申辦）；評估 AUROC、PR-AUC、Top-10% Lift、Brier 並比對規則基準。 |
| `ml/explain.py` | Python | 整合 SHAP（樹模型）與線性權重（LR），以純中文模板產生 2–3 個真實存在的 Reason Codes。 |
| `ml/export.py` | Python | 匯出輕量 JSON 至 `assets/ml/`（`model_lr.json`、`clusters.json`、`metrics.json`、`sample_profiles.json`，總計 < 1MB）。 |
| `ml/generate_report.py`| Python | 繪製評估圖檔並輸出詳細成果報告至 `ml/reports/report.md`。 |
| `ml/run_all.sh` | Bash | 整合執行腳本。 |
| `ml/tests/` | Python | Pytest 單元與整合測試套件（防資料外洩、規則阻擋、可重現性）。 |

---

## 4. 生成器假設（Generator Assumptions）

合成資料生成器（`ml/generate.py`）建立於以下行為經濟學與金融教育領域假設：

1. **不可見潛在變數（Latent Variables）**：
   - 每位使用者具有 8 個島嶼的興趣傾向（Dirichlet 分布，以 Persona 先驗為基礎加上獨立擾動）。
   - 整體金融素養（Financial Literacy，Beta 分布）：影響測驗作答準確度。
   - 學習意願（Learning Willingness，Beta 分布）：影響閱讀、玩遊戲、進行任務之機率。
   - 活躍程度（Activity Level，對數常態 Log-Normal 長尾分布）：模擬少數高頻探索者與多數長尾偶訪者。
   - Persona（學生、社會新鮮人、成家族、樂齡族）**僅影響先驗機率，不能直接決定標籤**。
2. **行為由潛在變數＋雜訊驅動**：
   - 主動造訪率（Organic Visit）正比於「興趣 × 活躍度」。
   - 測驗表現正比於「素養 ＋ 該島累積學習次數 ＋ 雜訊」。
   - 試算（`calc`）與服務介紹瀏覽（`detail_view`）與該島興趣高度正相關。
3. **模擬「今日推薦」介入與真實效果（Ground Truth for Uplift）**：
   - 每日根據 Persona 路線推薦下一座未滿級島嶼（產生 `rec_impression`、`rec_click`、`rec_dismiss`）。
   - 被推薦吸引之造訪帶有 `source='recommendation'` 與對應 `ref`。
   - 推薦會真實提升學習機率（+35%）與申辦意向（+45%），真實參數記錄於 `truth.json`。
4. **時序訊號（Temporal Signal for Service Intent）**：
   - 使用者在 3 天內依序完成 `read` → `calc` → `quiz`，表示深度理解與強烈動機，其 `service_intent` 機率將獲得顯著倍增（約 4.5 倍）；零散分布之事件則不具備倍增效果。
5. **貸款峽谷（Loan Canyon Risk Dynamics）**：
   - 模擬「高興趣但低素養」之脆弱客群，其申辦意圖偏高；此設計專門用於檢驗規則防護閘門（`allowed()`）與 D003 限制是否能確實阻擋不當推廣。
6. **同意偏差與缺失值**：
   - 同意個人化行銷者，其在投資與信用相關島嶼之興趣先驗偏高（模擬實際同意偏差）。
   - 未參與測驗之島嶼，測驗分數一律保留為 NaN，並以 `_attempted` 欄位區分「未考」與「考差」。
7. **持有狀態約束**：
   - 初始已持有的島嶼（如開戶預設持有的活期存款），以及模擬期間已發生過 `service_intent` 的島嶼，後續不再產生首次申辦標籤。

---

## 5. 測試套件（Tests）

執行自動化檢驗：

```bash
python3 -m pytest ml/tests -q
```

測試涵蓋：
1. **防外洩測試（No Leakage）**：
   - 驗證快照特徵完全取自 `t < T` 之事件，在 T 之後加入任何未來事件，T 之快照值保證 100% 不變。
   - 驗證觀察期未滿 30 天之樣本（`T + 30d > max_t`）強制由訓練集排除。
   - 驗證初始已持有該島服務者，強制排除於該島首度申辦標籤之外。
2. **規則與合規性測試（Rules & D003）**：
   - 驗證 D003：貸款素養不足（quiz < 70 或 env_level < 2）者，禁止推廣貸款商業商品，但允許教育內容。
   - 驗證 M06 S02（新手起步）：開戶 90 天內禁止推廣貸款與投資商品。
   - 驗證 M06 S04（潛力新星）：禁止推廣借貸產品。
   - 驗證 M06 S05（存多未投資）：禁止跳過教育直接推廣投資商品。
   - 驗證 M06 S07（刷卡族且儲蓄不足）：禁止推廣預借現金與分期。
   - 驗證未同意行銷者（`consent_marketing is False`）全面攔截商業推廣。
3. **可重現性測試（Reproducibility）**：
   - 驗證同 random seed 下，生成之用戶表與事件流完全二進位相等。

---

## 6. 已知限制與重要宣告

> [!IMPORTANT]
> - **合成資料之目的**：合成資料旨在驗證**端到端機器學習架構、特徵工程、規則閘門、可解釋性轉譯與前端匯出格式之可行性**。
> - **模型指標之真實意義**：本報告列出之 AUROC、PR-AUC 與 Lift 倍率，係反映模型找回合成資料潛在規律之能力；**絕不代表模型能準確預測彰化銀行真實客戶，亦不能宣稱已達成真實營收增量**。
> - **合規原則**：所有競賽開發嚴格遵守法令規範，不使用、不嘗試爬取任何真實客戶個資；正式環境需在合法授權與法遵評估通過後方得佈署。
