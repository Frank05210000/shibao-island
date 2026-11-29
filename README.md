# 柴寶島 shibao-island

彰化銀行 e財寶 App「柴寶島」分頁的前端原型（比賽展示用）：個人化、遊戲式的金融學習介面。純 HTML/CSS/JS，不需建置工具。

## 本機執行

```bash
python3 serve.py 8791
```

開啟 http://localhost:8791 。也可以直接雙擊 `index.html`（必須支援 file://）。

## 協作規則

- 開發規格、硬性規則與視覺風格請先讀 [SPEC.md](SPEC.md)。
- 改好就直接推 `main`，不用發 PR；改到共用核心（`js/core.js`、`css/app.css`、`index.html`、`app.html`）時，推之前先在本機測過、推完到正式網站確認。開工前可以跑 `python3 tools/impact.py <要改的檔案>` 看影響度。網站壞了的退回方法、比賽前的凍結規則，詳見 [AGENTS.md](AGENTS.md)。
- 每次推送都要在 [WORKLOG.md](WORKLOG.md) 記一筆：時間、GitHub 帳號、用中文寫做了什麼。
- 只改自己負責的檔案；需要動共用的 `js/core.js`、`css/app.css`、`index.html` 時先在群組說明。
- 原始大圖（`assets/img/raw/`）不進版控。

## 線上預覽（自動部署）

- 正式網址：https://shibao-island.vercel.app —— 每次推到 `main`，Vercel 會在約 1 分鐘內自動更新。
- 網站壞了：Vercel 後台 → Deployments → 上一個正常版本 `⋯` → Promote to Production，幾秒內恢復（詳見 AGENTS.md）。
