# 柴寶島機器學習原型第 1 段報告（離線 Python 流程・第 1 段第三輪修正版）

- **執行日期**：2026-12-01 11:37:58
- **模型版本（Model Version）**：`2026-11-30-seed42-n20000-e55aa43c`
- **資料規模**：20,000 位使用者，90 天事件模擬（隨機種子：42）
- **環境規格**：Python 3.13、Scikit-Learn 1.7、XGBoost 3.4、SHAP 0.54

---

## 0. 核心限制與重要聲明（Limitations）

本報告之所有實驗與數據建立於離線研發環境，具備以下邊界與限制，**不得作過度商業推論**：
1. **合成資料（Synthetic Data）限制**：
   - 本研究僅使用基於行為經濟學與先驗設定之合成資料，旨在驗證**特徵管線、合規閘門、演算法收斂與前端交付格式之可行性**。
   - **完全不代表對彰化銀行真實客戶之預測準確度**，亦不可推論真實業務之營收增量。
2. **代理標籤（Proxy Label）限制**：
   - 預測標籤 `service_intent` 為使用者在原型介面中點擊「前往 e財寶」之行為，**並非實體銀行之真實申辦通過或開戶成功**。
3. **機率校準（Calibration）狀態**：
   - 本管線之 Logistic Regression 採用 **Bayes Prior-Odds Shift** 校準，XGBoost 若使用 `scale_pos_weight > 1` 亦同步進行事後勝算比校正。
   - 當前測試集平均 Brier Score 為 LR: 0.0130、XGBoost: 0.0103。仍須留意：**預測值反映的是合成環境中的代理標籤傾向，不可直接解讀為真實銀行的絕對核貸／開戶機率**。

---

## 1. 執行摘要

本報告由實際測試集輸出動態產生（無硬編碼歷史數據）：
1. **防洩漏與嚴格切分**：無監督分群僅於訓練集（每用戶最新一筆快照）擬合；展示用 80 筆樣本嚴格抽自 held-out 測試集；Bootstrap CI 採**用戶層級群集重抽樣**（200 次）。
2. **白話行為理由（Reason Codes）**：嚴格落實白名單，僅引用使用者實際發生之行為，理由不足 2 個時依規補充「依相似使用者的行為推估」。
3. **客群雙軌分群**：
   - **活躍度分群**（`k=8`）：區分重度探索者與新手。
   - **興趣結構分群**（`k=9`）：與潛在主要興趣之 ARI 為 **0.5916**。
4. **模型與規則公平比較**：規則基準與 ML 模型皆於相同未閘門之候選母體評估（上線決策時再一律經過硬性合規閘門）。

---

## 2. 客群無監督分群分析（Train-Only 防洩漏）

![雙軌分群評估圖](clustering_k_selection.png)

### 2.1 活躍度分群（Activity Clustering, k = 8）
- **指標評估**：選定 `k=8` 之 Silhouette: 0.2777，Stability: 0.8473，決策樹代理準確率: 67.38%。

### 2.2 興趣結構分群（Interest Structure Clustering, k = 9）
- **指標評估**：選定 `k=9` 之 Silhouette: 0.3133，Stability: 0.9259，與潛在主要興趣之 ARI: **0.5916**。

---

## 3. 各島模型預測成績比較表（附 95% 用戶層級 Bootstrap 信賴區間）

![PR-AUC 比較圖](pr_auc_comparison.png)

| 島嶼 | 任務目標 | 測試樣本數 | 正例數 | 規則基準 PR-AUC (95% CI) | 規則 F1 | LR AUROC | LR PR-AUC (95% CI) | LR F1 | LR Lift@10% | XGB AUROC | XGB PR-AUC (95% CI) | XGB F1 | XGB Lift@10% |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **savings** | Service Intent | 550 | 7 | `0.1977 (0.0451 - 0.5362)` | 0.1905 | 0.7982 | `0.1413 (0.0266 - 0.6667)` | 0.1600 | 5.71x | 0.8500 | `0.0841 (0.0257 - 0.3254)` | 0.1053 | 4.29x |
| **payment** | Service Intent | 1063 | 9 | `0.0346 (0.0154 - 0.0848)` | 0.0825 | 0.7911 | `0.0375 (0.0148 - 0.1346)` | 0.0870 | 3.34x | 0.8450 | `0.0567 (0.0201 - 0.1607)` | 0.0682 | 5.57x |
| **credit** | Service Intent | 1596 | 9 | `0.0444 (0.0121 - 0.1222)` | 0.0000 | 0.8562 | `0.0368 (0.0135 - 0.0884)` | 0.0513 | 6.69x | 0.8477 | `0.0499 (0.0081 - 0.2348)` | 0.0870 | 4.46x |
| **invest** | Service Intent | 2045 | 10 | `0.0698 (0.0279 - 0.1606)` | 0.0988 | 0.9650 | `0.1296 (0.0424 - 0.3850)` | 0.1860 | 10.02x | 0.9631 | `0.0970 (0.0375 - 0.2807)` | 0.1250 | 10.02x |
| **loan** | Education (Lv3/Quiz70) | 2516 | 116 | `0.2298 (0.1504 - 0.3381)` | 0.3358 | 0.8732 | `0.4053 (0.2953 - 0.5211)` | 0.4279 | 5.53x | 0.8871 | `0.4271 (0.3046 - 0.5428)` | 0.3858 | 5.96x |
| **insure** | Service Intent | 1896 | 12 | `0.0623 (0.0277 - 0.1475)` | 0.1074 | 0.9385 | `0.0585 (0.0276 - 0.1139)` | 0.0000 | 8.36x | 0.9515 | `0.0916 (0.0447 - 0.2191)` | 0.1500 | 8.36x |
| **fx** | Service Intent | 2224 | 15 | `0.0865 (0.0307 - 0.2171)` | 0.1122 | 0.8791 | `0.0747 (0.0248 - 0.1980)` | 0.1538 | 6.68x | 0.9359 | `0.0915 (0.0267 - 0.2390)` | 0.0800 | 8.68x |
| **trust** | Service Intent | 2409 | 11 | `0.0865 (0.0205 - 0.3021)` | 0.1509 | 0.9326 | `0.0727 (0.0285 - 0.1697)` | 0.0909 | 8.21x | 0.9597 | `0.0999 (0.0402 - 0.3281)` | 0.1429 | 8.21x |

### 3.1 動態統計比較摘要（依本輪實測結果）

- **savings**：LR vs XGBoost：區間重疊（無顯著差異）；LR 與規則基準區間重疊；XGBoost 與規則基準區間重疊。
- **payment**：LR vs XGBoost：區間重疊（無顯著差異）；LR 與規則基準區間重疊；XGBoost 與規則基準區間重疊。
- **credit**：LR vs XGBoost：區間重疊（無顯著差異）；LR 與規則基準區間重疊；XGBoost 與規則基準區間重疊。
- **invest**：LR vs XGBoost：區間重疊（無顯著差異）；LR 與規則基準區間重疊；XGBoost 與規則基準區間重疊。
- **loan**：LR vs XGBoost：區間重疊（無顯著差異）；LR 與規則基準區間重疊；XGBoost 與規則基準區間重疊。
- **insure**：LR vs XGBoost：區間重疊（無顯著差異）；LR 與規則基準區間重疊；XGBoost 與規則基準區間重疊。
- **fx**：LR vs XGBoost：區間重疊（無顯著差異）；LR 與規則基準區間重疊；XGBoost 與規則基準區間重疊。
- **trust**：LR vs XGBoost：區間重疊（無顯著差異）；LR 與規則基準區間重疊；XGBoost 與規則基準區間重疊。

---

## 4. 方法論與樣本規模說明

- 稀疏正例（如 `insure`、`trust`）在低樣本規模下會造成 PR-AUC 劇烈波動，因此所有比較皆須搭配 95% 用戶層級 Bootstrap 信賴區間與 Brier Score 共同判讀。
- 本管線預設以 `N_USERS=20000` 生成合成資料，確保各島測試集皆具備可判讀之正例與校準表現。

---

## 5. 白話行為 Reason Codes 與決策軌跡示範（Held-Out 測試集抽樣）

依據 M08 §7.1，所有對使用者展示之理由均嚴格遵循白名單，**只引用該用戶真實發生之行為（次數 > 0、布林為真），絕不出現英文欄位名或「為 0」等不合理字眼**。

### 客戶範例 1：`u_12304`（問卷身分: family / 業務分群: S03 (有錢不懂)）
- 模型版本：`2026-11-30-seed42-n20000-e55aa43c`
- 行銷同意：已同意 (U4 利用)
- 推薦決策與白話理由展示：
  - **貸款峽谷**（最終動作: `education`，規則閘門: 允許）
    - **繁體中文 Reason Codes**：
      - *入島問卷選擇「成家族」*
      - *依相似使用者的行為推估*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "loan", "score": 0.013, "model": "CalibratedLogisticRegression"}
      - `rule`: {"step": "rule", "allowed": true, "rule": "OK", "reason": "通過規則檢查（同意、客群禁止事項、D003、持有狀態）"}
      - `knowledge`: {"step": "knowledge", "level": 0, "enough": false}
      - `final`: {"step": "final", "action": "education"}
  - **信用卡山**（最終動作: `education`，規則閘門: 允許）
    - **繁體中文 Reason Codes**：
      - *依相似使用者的行為推估*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "credit", "score": 0.0001, "model": "CalibratedLogisticRegression"}
      - `rule`: {"step": "rule", "allowed": true, "rule": "OK", "reason": "通過規則檢查（同意、客群禁止事項、D003、持有狀態）"}
      - `knowledge`: {"step": "knowledge", "level": 0, "enough": false}
      - `final`: {"step": "final", "action": "education"}

### 客戶範例 2：`u_14471`（問卷身分: student / 業務分群: S02 (新手起步)）
- 模型版本：`2026-11-30-seed42-n20000-e55aa43c`
- 行銷同意：已同意 (U4 利用)
- 推薦決策與白話理由展示：
  - **貸款峽谷**（最終動作: `education`，規則閘門: 允許）
    - **繁體中文 Reason Codes**：
      - *依相似使用者的行為推估*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "loan", "score": 0.0083, "model": "CalibratedLogisticRegression"}
      - `rule`: {"step": "rule", "allowed": true, "rule": "OK", "reason": "通過規則檢查（同意、客群禁止事項、D003、持有狀態）"}
      - `knowledge`: {"step": "knowledge", "level": 0, "enough": false}
      - `final`: {"step": "final", "action": "education"}
  - **外匯島**（最終動作: `education`，規則閘門: 允許）
    - **繁體中文 Reason Codes**：
      - *外匯島測驗最佳 51 分*
      - *讀完外匯島圖解*
      - *近 30 天在外匯島試算 1 次*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "fx", "score": 0.0032, "model": "CalibratedLogisticRegression"}
      - `rule`: {"step": "rule", "allowed": true, "rule": "OK", "reason": "通過規則檢查（同意、客群禁止事項、D003、持有狀態）"}
      - `knowledge`: {"step": "knowledge", "level": 1, "enough": false}
      - `final`: {"step": "final", "action": "education"}

### 客戶範例 3：`u_14373`（問卷身分: student / 業務分群: S02 (新手起步)）
- 模型版本：`2026-11-30-seed42-n20000-e55aa43c`
- 行銷同意：已同意 (U4 利用)
- 推薦決策與白話理由展示：
  - **貸款峽谷**（最終動作: `education`，規則閘門: 允許）
    - **繁體中文 Reason Codes**：
      - *依相似使用者的行為推估*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "loan", "score": 0.0028, "model": "CalibratedLogisticRegression"}
      - `rule`: {"step": "rule", "allowed": true, "rule": "OK", "reason": "通過規則檢查（同意、客群禁止事項、D003、持有狀態）"}
      - `knowledge`: {"step": "knowledge", "level": 0, "enough": false}
      - `final`: {"step": "final", "action": "education"}
  - **支付港口**（最終動作: `education`，規則閘門: 允許）
    - **繁體中文 Reason Codes**：
      - *入島問卷選擇「學生」*
      - *支付港口知識點正確率 60%*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "payment", "score": 0.0012, "model": "CalibratedLogisticRegression"}
      - `rule`: {"step": "rule", "allowed": true, "rule": "OK", "reason": "通過規則檢查（同意、客群禁止事項、D003、持有狀態）"}
      - `knowledge`: {"step": "knowledge", "level": 0, "enough": false}
      - `final`: {"step": "final", "action": "education"}

---

## 6. 合規性與法遵閘門（D003 / M06）自動化驗證結果

Pytest 套件（`ml/tests/test_pipeline.py`）保證以下底線：
- **`CONSENT-DATA`**：未取得基本同意者，所有推薦動作皆為 `none`。
- **`CONSENT-MKT`**：未取得行銷同意者，禁止任何商品推薦（僅允許知識教育內容）。
- **`D003-LOAN`**：負債管理知識未達標（quiz < 70 或 env_level < 2）者，嚴禁推薦借貸產品。
- **`M06-S02`**：新手開戶 90 天內，嚴禁推薦投資與貸款。
- **`M06-S05`**：存多未投資者，必須完成入門教育後方可推薦商品。
- **`M06-S07`**：刷卡族且儲蓄知識不足者，禁止推廣預借現金與循環分期。
- **`HELD`**：已持有人員不推廣首次申辦。

---

## 7. 匯出產物規格

所有前端 JSON 產物均已寫入 `assets/ml/`，總大小控制在 1 MB 內：
- `assets/ml/model_lr.json`：每島 LR 權重、截距與標準化參數（含 `model_version`）。
- `assets/ml/clusters.json`：雙軌分群（`activity` 與 `interest`）之中心、決策樹與分布。
- `assets/ml/metrics.json`：完整模型與基準比較指標（含 95% Bootstrap PR-AUC 信賴區間與 XGBoost 調參結果）。
- `assets/ml/sample_profiles.json`：80 位合成使用者之三八維輪廓、4 步驟決策軌跡與白話行為 Reason Codes。
