# 柴寶島 shibao-island

彰化銀行 e財寶 App「柴寶島」分頁的前端原型（比賽展示用）：個人化、遊戲式的金融學習介面。純 HTML/CSS/JS，不需建置工具。

## 本機執行

```bash
python3 serve.py 8791
```

開啟 http://localhost:8791 。新版 2.5D 地圖使用 Three.js，需透過本機伺服器並連上網路；直接雙擊 `index.html` 時會提供可離線體驗的舊版入口。

## 協作規則

- 開發規格、硬性規則與視覺風格請先讀 [SPEC.md](SPEC.md)。
- 每個功能開一個分支（例如 `feat/savings-game`），完成後發 Pull Request 合併到 `main`，不要直接推 `main`。
- 只改自己負責的檔案；需要動共用的 `js/core.js`、`css/app.css`、`index.html` 時先在 PR 或群組說明。
- 原始大圖（`assets/img/raw/`）不進版控。

## 線上預覽（自動部署）

- 正式網址：https://shibao-island.vercel.app —— 每次推到 `main`，Vercel 會在約 1 分鐘內自動更新。
- 每個 Pull Request 會自動產生獨立的預覽網址（Vercel 會留言在 PR 裡），合併前就能看到改動效果。
