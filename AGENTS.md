# AGENTS.md

柴寶島（Shibao Island）的 AI 代理與協作者核心指南。保持精簡；完整架構見 [docs/current/ARCHITECTURE.md](docs/current/ARCHITECTURE.md)，協作細節見 [docs/協作細節.md](docs/協作細節.md)。

---

## 1. 決策優先順序（由高至低）

衝突時依此層級裁決，**不要默認較早寫下的文件或既有程式碼正確**：

1. **法規、安全、隱私與必要限制**：[CONSTRAINTS.md](CONSTRAINTS.md)
2. **使用者當前明確需求與授權**
3. **產品願景與三方價值**：[VISION.md](VISION.md)
4. **現行有效規格**：[docs/current/ARCHITECTURE.md](docs/current/ARCHITECTURE.md)
5. **技術架構與實作選擇**
6. **現有程式碼**
7. **歸檔文件**：`SPEC.md`（已歸檔）

涉及團隊共同確認的重大決策，保留原始紀錄並標註目前狀態（`Proposed` / `Experimental` / `Active`），不要虛構團隊已同意。

---

## 2. 兩種工作模式

### Exploration Mode（探索與重構模式）
適用於產品設計、UI/UX 重構、資料架構、ML/AI 研究與大型系統演進：
- 以 **Product-first**（First Principles）思考，不將既有 Layout、元件或歷史文件視為不可挑戰的限制。
- 允許提出具實質差異的替代方案，並建立可逆、隔離良好的實驗原型。
- 主動揭露文件、程式與產品需求之間的矛盾。

### Execution Mode（執行與維護模式）
適用於方向已確認後的日常開發與修復：
- 遵循現行規格（`docs/current/ARCHITECTURE.md`）與狀態邊界（S0 管理 `SB.state`，S5 小遊戲只呼叫 `ctx.finish`）。
- 避免無關重構，保護協作者未提交的改動，重視自動化測試與資料相容性。
- 只更新真正受影響的權威文件，不製造重複或冗長的 Markdown。

---

## 3. 開工前與推送規範

- **開工檢查**：上下文若無「柴寶島開工檢查」，先執行 `python3 tools/start.py` 同步狀態；若有未提交改動或分岔，先確認來源，**絕不**擅自丟棄、stash、rebase 或 force push。
- **影響評估**：修改共用檔案前可用 `python3 tools/impact.py <檔案>` 評估影響範圍。
- **推送流程**：直接推 `main`（不發 PR），推前先 `git pull --ff-only`；確保線上版本（https://shibao-island.vercel.app ）可正常運作。
- **工作紀錄**：每次推送前執行 `python3 tools/log.py "用中文說明做了什麼與為什麼"`（未完成加 `--wip`），與改動放同一個 commit。不要為了閱讀而打開 `WORKLOG.md`（僅衝突時處理）。
- **素材清單**：新增、改動網頁用到的檔案（圖片、js、css、配音）後，推送前跑 `python3 tools/precache.py` 更新 `precache.json`，背景程式 `sw.js` 才會把新版存到展示電腦（網路卡住時用）。
- **禁止提交**：`.agy-staff/`、`.agy-briefs/`、`assets/img/raw/`、`assets/img/clay-raw/`、`ml/.venv/`、`.vercel`、任何金鑰。

---

## 4. 系統架構與子系統（詳見 `docs/current/ARCHITECTURE.md` 與 `kb/graphs/G08`）

| 子系統 | 主要檔案 | 職責邊界 |
|---|---|---|
| **S0 平台核心** | `js/core.js`, `js/app.js`, `js/bank.js`, `css/tokens.css`, `css/app.css` | 唯一寫入 `SB.state` 的邊界；事件追蹤、升級與同意規則、共用 UI |
| **S1 3D 群島地圖** | `js/map.js`, `js/map3d.js`, `js/clay-models.js`, `js/walkers.js` | Three.js 2.5D/3D 群島渲染與互動（本地化 vendor） |
| **S2 島嶼詳情** | `js/panel.js` | 單島學習、模擬、申辦導流與 30 秒服務說明 |
| **S3 學習與大學** | `js/learn.js` | 適性測驗、e財寶操作任務、8 學院 16 課柴寶金融學堂、新手引導 |
| **S4 主頁與成長** | `js/home-hub.js`, `js/learn.js`（成長護照） | 個人化金融主頁（Dashboard + AI 柴寶夥伴）、8 島知識／興趣／證據護照 |
| **S5 小遊戲** | `js/games/*.js`（8 島） | 純沙盒互動，僅透過 `ctx.finish` 回報結果，不直接寫狀態 |
| **S6 示範與銀行平台** | `js/demo.js`, `ai.html`, `css/ai.css`, `js/ai/*.js` | 示範帳號切換、銀行端 Marketing Intelligence Platform、可解釋 AI 管線 |
| **S7 內容與離線 ML** | `js/data.js`, `ml/*.py`, `assets/ml/*.json` | 8 島金融教育內容、合成資料／特徵／分群／監督式 ML／校準／評估 |

修改子系統檔案或事件後，執行 `python3 tools/graph.py check` 確認架構圖一致；修改 `ml/` 或 `js/ai/` 後，執行 `ml/.venv/bin/python -m pytest ml/tests` 驗證 Python/JS 一致性與防洩漏測試。
