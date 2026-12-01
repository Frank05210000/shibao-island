# 柴寶島 Shibao Island

彰化銀行 e財寶 App 內的**遊戲化金融教育、個人化金融服務與可解釋 AI 智慧推薦平台**概念原型。

- 線上網站：https://shibao-island.vercel.app
- 產品願景：[VISION.md](VISION.md)
- 合規與資料治理限制：[CONSTRAINTS.md](CONSTRAINTS.md)
- 現行系統架構與規格：[docs/current/ARCHITECTURE.md](docs/current/ARCHITECTURE.md)
- AI 代理與協作規則：[AGENTS.md](AGENTS.md)（細節見 [docs/協作細節.md](docs/協作細節.md)）
- 知識庫與衝突審查：[kb/README.md](kb/README.md)｜[kb/conflict-audit.md](kb/conflict-audit.md)

## 主要入口

| 路徑 | 說明 |
|---|---|
| `index.html` | 產品總覽入口（一鍵切換使用者端與銀行端平台） |
| `app.html` | **使用者端**：個人化金融主頁（Dashboard）＋ AI 柴寶夥伴 ＋ 3D 柴寶群島 ＋ 8 島互動學習、8 學院大學與 8 款小遊戲 |
| `ai.html` | **銀行端 Marketing Intelligence Platform**：客群總覽、單戶情報、行為旅程、推薦引擎與合規閘門、模型與評估 |
| `classic/index.html` | 舊版 2D SVG 原型（歸檔參考） |

## 本機執行

```bash
python3 serve.py 8791
# 開啟 http://localhost:8791/
```

## 離線 ML 管線與自動化測試

```bash
# 建立虛擬環境（首次）
uv venv --python 3.12 ml/.venv
uv pip install --python ml/.venv/bin/python -r ml/requirements.txt

# 執行完整 ML 管線（合成資料 → 特徵 → 分群 → 訓練與校準 → 匯出 → 報告 → pytest）
bash ml/run_all.sh

# 驗證知識庫與架構圖一致性
python3 tools/graph.py check
```
