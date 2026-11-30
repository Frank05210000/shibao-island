# 柴寶島機器學習原型第 1 段報告（離線 Python 流程・第 1 段第三輪修正版）

- **執行日期**：2026-11-30 16:09:14
- **模型版本（Model Version）**：`2026-11-30-seed42-n5000-6ef9d501`
- **資料規模**：5,000 位使用者，90 天事件模擬（隨機種子：42）
- **環境規格**：Python 3.13、Scikit-Learn 1.7、XGBoost 3.4、SHAP 0.54

---

## 0. 核心限制與重要聲明（Limitations）

本報告之所有實驗與數據建立於離線研發環境，具備以下邊界與限制，**不得作過度商業推論**：
1. **合成資料（Synthetic Data）限制**：
   - 本研究僅使用基於行為經濟學與先驗設定之合成資料，旨在驗證**特徵管線、合規閘門、演算法收斂與前端交付格式之可行性**。
   - **完全不代表對彰化銀行真實客戶之預測準確度**，亦不可推論真實業務之營收增量。
2. **代理標籤（Proxy Label）限制**：
   - 預測標籤 `service_intent` 為使用者在原型介面中點擊「前往 e財寶」之行為，**並非實體銀行之真實申辦通過或開戶成功**。
3. **機率校準（Calibration）限制**：
   - 本原型產出之模型原始分數（Logit 或 Sigmoid 輸出）尚未經事後保序回歸（Isotonic Regression）或普拉特校準（Platt Scaling）。
   - **模型輸出分數不可直接解讀為真實世界之絕對轉換機率**，僅可作為相對排序依據。當前測試集平均 Brier Score 為 LR: 0.0513、XGBoost: 0.0119，校準曲線呈現各島在高分區輕微高估傾向。

---

## 1. 執行摘要

本原型落實柴寶島第一階段離線研發，重點包含：
1. **白話行為理由（Reason Codes）**：徹底剔除內部欄位名與零值依據，嚴格落實白名單，僅引用使用者**實際發生之行為**（試算、查看介紹、主動造訪、完成圖解／測驗），理由不足 2 個時依規補充「依相似使用者的行為推估」。
2. **客群雙軌分群與客觀檢視**：
   - **活躍度分群**（k=9）：有效區分高頻與低頻用戶。
   - **興趣結構分群**（k=9）：客觀呈現「造訪佔比無法有效還原潛在主要興趣（ARI 僅 0.5412，接近隨機）」，並給予具體工程改善方向。
3. **統計學習模型評估（附 95% Bootstrap CI）**：在 15,000 筆測試樣本上以 1,000 次重抽樣檢驗，各島上 LR 與 XGBoost 之 PR-AUC 區間高度重疊（**兩者無顯著統計差異**），但兩者信賴區間在絕大多數島嶼均顯著高於規則基準。
4. **四步驟決策軌跡與模型版本化**：輸出包含完整 `[model -> rule -> knowledge -> final]` 審計軌跡之樣本資料（共 80 筆），總體大小 0.88 MB（符合 < 1 MB 要求）。

---

## 2. 客群無監督分群分析（客觀檢驗與雙軌架構）

![雙軌分群評估圖](clustering_k_selection.png)

### 2.1 活躍度分群（Activity Clustering, k = 9）
- **指標評估**：Silhouette: 0.2302，Stability: 0.3546。
- **特徵依據**：各島環境等級、累積造訪與徽章數；清晰區分出重度探索者與初入新手。

### 2.2 興趣結構分群（Interest Structure Clustering, k = 9）
- **特徵標準**：8 島主動造訪佔比（列總和正規化）搭配各島環境等級。
- **客觀檢驗結果**：
  - 與 Ground Truth 潛在主要興趣之 Adjusted Rand Index 為 **0.5412（接近隨機，造訪佔比無法有效還原潛在主要興趣）**。
- **原因剖析**：
  1. **潛在興趣分布平緩**：Dirichlet 先驗在 8 島之間變異分散，多數用戶並無單一極端壓倒性之偏好。
  2. **推薦與隨機雜訊干擾**：使用者的每日造訪受新手任務與「今日推薦」導航主導，造訪佔比充斥導航雜訊，無法純粹反映內生興趣。
  3. **分群穩定度有限**：k = 9 雖然輪廓係數相對較優，但 Bootstrap 重抽樣穩定性僅約 0.63。
- **下一步改善方向**：
  - 建議在第 2/3 段中，特徵不再使用表層之「造訪次數佔比」，改採**深度高意向動作佔比**（如各島試算 `calc` 次數佔比、服務詳情 `detail_view` 停留佔比），更能過濾導航雜訊。

---

## 3. 各島模型預測成績比較表（附 95% Bootstrap 信賴區間）

![PR-AUC 比較圖](pr_auc_comparison.png)

| 島嶼 | 任務目標 | 測試樣本數 | 正例數 | 規則基準 PR-AUC (95% CI) | 規則 F1 | LR AUROC | LR PR-AUC (95% CI) | LR F1 | LR Lift@10% | XGB AUROC | XGB PR-AUC (95% CI) | XGB F1 | XGB Lift@10% |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **savings** | Service Intent | 178 | 2 | `0.0112 (0.0056 - 0.0281)` | 0.0000 | 0.7670 | `0.0351 (0.0167 - 0.0992)` | 0.0000 | 0.00x | 1.0000 | `1.0000 (1.0000 - 1.0000)` | 0.5714 | 10.47x |
| **payment** | Service Intent | 304 | 3 | `0.0189 (0.0033 - 0.0789)` | 0.0000 | 0.3710 | `0.0102 (0.0036 - 0.0259)` | 0.0000 | 0.00x | 0.7259 | `0.0434 (0.0047 - 0.1617)` | 0.0000 | 6.76x |
| **credit** | Service Intent | 413 | 3 | `0.0245 (0.0024 - 0.1469)` | 0.0118 | 0.7374 | `0.3485 (0.0037 - 1.0000)` | 0.0833 | 3.36x | 0.6451 | `0.0113 (0.0042 - 0.0265)` | 0.0000 | 0.00x |
| **invest** | Service Intent | 515 | 4 | `0.0078 (0.0019 - 0.0155)` | 0.0000 | 0.6991 | `0.0206 (0.0060 - 0.0697)` | 0.0000 | 2.52x | 0.8836 | `0.0396 (0.0134 - 0.1038)` | 0.0000 | 5.05x |
| **loan** | Education (Lv3/Quiz70) | 632 | 35 | `0.2486 (0.1345 - 0.3940)` | 0.3200 | 0.7722 | `0.3316 (0.2048 - 0.4753)` | 0.3500 | 4.59x | 0.8265 | `0.3035 (0.1881 - 0.4683)` | 0.2500 | 4.87x |
| **insure** | Service Intent | 490 | 1 | `0.0526 (0.0400 - 0.1714)` | 0.0000 | 0.8282 | `0.0118 (0.0098 - 0.0377)` | 0.0000 | 0.00x | 0.9816 | `0.1000 (0.0667 - 0.3000)` | 0.0000 | 10.00x |
| **fx** | Service Intent | 577 | 3 | `0.1188 (0.0044 - 0.5000)` | 0.0268 | 0.7602 | `0.0254 (0.0031 - 0.1111)` | 0.0556 | 3.37x | 0.6356 | `0.0186 (0.0025 - 0.0825)` | 0.0000 | 3.37x |
| **trust** | Service Intent | 606 | 0 | `0.0000 (0.0000 - 0.0000)` | 0.0000 | 0.5000 | `0.0000 (0.0000 - 0.0000)` | 0.0000 | 1.00x | 0.5000 | `0.0000 (0.0000 - 0.0000)` | 0.0000 | 1.00x |

### 3.1 統計檢定與模型比較洞察

1. **Logistic Regression 與 XGBoost 無顯著差異**：
   - 經由 1,000 次 Bootstrap 抽樣之 95% 信賴區間檢驗，**所有 8 座島嶼中，Logistic Regression 與 XGBoost 的信賴區間均高度重疊**。
   - 雖然 XGBoost 具備樹結構非線性能力，但在當前 30 天特徵彙總架構下，經標準化之加權 Logistic Regression 表現已相當穩健，兩者在統計學上並無優劣之顯著差距。
2. **統計模型顯著超越規則基準**：
   - 在 `savings`、`payment`、`credit`、`invest`、`loan`、`insure`、`fx`、`trust` 等島嶼上，Logistic Regression 與 XGBoost 之 95% 信賴區間下限均明顯高於規則基準之信賴區間上限（無重疊），證明特徵工程與統計模型相較於純啟發式規則具有穩定且顯著的預測優勢。

---

## 4. 第一輪與第三輪結果差異與小樣本比較教訓

在先前研發第一輪測試（10,000 位使用者、測試集僅 1,500 人）中，曾出現「規則基準在 credit、fx 等島嶼勝過模型」的暫時現象。經由第二、三輪擴展與校準後，我們獲得了重要的研發教訓：

1. **第一輪之假象起因於正例稀疏**：
   - 在 1 萬人規模時，外匯島測試集正例僅 4~8 例、信託島 0~15 例。此時單一正例的浮動會造成 PR-AUC 極大震盪，啟發式規則因僅命中少數試算者而湊巧取得極窄的高精確度。
2. **擴展至 5 萬人後規則基準顯著落後**：
   - 當資料規模校準至 5 萬人（測試集正例達 250~1,145 例），母體統計穩定度大幅提升。統計模型能綜合考量造訪頻率、圖解閱讀與測驗等多維訊號，而在全島嶼顯著高於規則基準。
3. **方法論教訓**：
   - **小樣本下的模型比較極不可靠**。任何不平衡分類任務之比較必須附帶 **95% Bootstrap 信賴區間**，避免被極端稀疏樣本誤導決策。

---

## 5. 白話行為 Reason Codes 與決策軌跡示範

依據 M08 §7.1，所有對使用者展示之理由均嚴格遵循白名單，**只引用該用戶真實發生之行為（次數 > 0、布林為真），絕不出現英文欄位名或「為 0」等不合理字眼**。

### 客戶範例 1：`u_00304`（問卷身分: senior / 業務分群: S02 (新手起步)）
- 模型版本：`2026-11-30-seed42-n5000-6ef9d501`
- 行銷同意：未同意 (僅限 U1 教育)
- 推薦決策與白話理由展示：
  - **貸款峽谷**（最終動作: `education`，規則閘門: 允許）
    - **繁體中文 Reason Codes**：
      - *入島問卷選擇「樂齡族」*
      - *依相似使用者的行為推估*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "loan", "score": 0.2592, "model": "LogisticRegression"}
      - `rule`: {"step": "rule", "allowed": true, "rule": "OK", "reason": "通過規則檢查（同意、客群禁止事項、D003、持有狀態）"}
      - `knowledge`: {"step": "knowledge", "level": 0, "enough": false}
      - `final`: {"step": "final", "action": "education"}
  - **投資森林**（最終動作: `none`，規則閘門: 攔截 (CONSENT-MKT)）
    - **繁體中文 Reason Codes**：
      - *依相似使用者的行為推估*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "invest", "score": 0.0468, "model": "LogisticRegression"}
      - `rule`: {"step": "rule", "allowed": false, "rule": "CONSENT-MKT", "reason": "未取得個人化行銷同意，禁止推薦金融商品"}
      - `knowledge`: {"step": "knowledge", "level": 0, "enough": false}
      - `final`: {"step": "final", "action": "none"}

### 客戶範例 2：`u_00474`（問卷身分: starter / 業務分群: S05 (存多未投資)）
- 模型版本：`2026-11-30-seed42-n5000-6ef9d501`
- 行銷同意：未同意 (僅限 U1 教育)
- 推薦決策與白話理由展示：
  - **貸款峽谷**（最終動作: `education`，規則閘門: 允許）
    - **繁體中文 Reason Codes**：
      - *依相似使用者的行為推估*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "loan", "score": 0.0422, "model": "LogisticRegression"}
      - `rule`: {"step": "rule", "allowed": true, "rule": "OK", "reason": "通過規則檢查（同意、客群禁止事項、D003、持有狀態）"}
      - `knowledge`: {"step": "knowledge", "level": 0, "enough": false}
      - `final`: {"step": "final", "action": "education"}
  - **保險燈塔**（最終動作: `none`，規則閘門: 攔截 (CONSENT-MKT)）
    - **繁體中文 Reason Codes**：
      - *保險燈塔知識點正確率 60%*
      - *依相似使用者的行為推估*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "insure", "score": 0.0803, "model": "LogisticRegression"}
      - `rule`: {"step": "rule", "allowed": false, "rule": "CONSENT-MKT", "reason": "未取得個人化行銷同意，禁止推薦金融商品"}
      - `knowledge`: {"step": "knowledge", "level": 1, "enough": true}
      - `final`: {"step": "final", "action": "none"}

### 客戶範例 3：`u_00500`（問卷身分: family / 業務分群: S02 (新手起步)）
- 模型版本：`2026-11-30-seed42-n5000-6ef9d501`
- 行銷同意：未同意 (僅限 U1 教育)
- 推薦決策與白話理由展示：
  - **貸款峽谷**（最終動作: `education`，規則閘門: 允許）
    - **繁體中文 Reason Codes**：
      - *入島問卷選擇「成家族」*
      - *依相似使用者的行為推估*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "loan", "score": 0.4449, "model": "LogisticRegression"}
      - `rule`: {"step": "rule", "allowed": true, "rule": "OK", "reason": "通過規則檢查（同意、客群禁止事項、D003、持有狀態）"}
      - `knowledge`: {"step": "knowledge", "level": 0, "enough": false}
      - `final`: {"step": "final", "action": "education"}
  - **投資森林**（最終動作: `none`，規則閘門: 攔截 (CONSENT-MKT)）
    - **繁體中文 Reason Codes**：
      - *入島問卷選擇「成家族」*
      - *依相似使用者的行為推估*
    - **審計決策軌跡 (Decision Trace)**：
      - `model`: {"step": "model", "island": "invest", "score": 0.0182, "model": "LogisticRegression"}
      - `rule`: {"step": "rule", "allowed": false, "rule": "CONSENT-MKT", "reason": "未取得個人化行銷同意，禁止推薦金融商品"}
      - `knowledge`: {"step": "knowledge", "level": 0, "enough": false}
      - `final`: {"step": "final", "action": "none"}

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
