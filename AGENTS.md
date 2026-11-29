# AGENTS.md

AI 代理與協作者的核心規則。這份每次對話都會載入，**保持精簡**；細節放 [docs/協作細節.md](docs/協作細節.md)，需要時才讀。

## 1. 開工前

- `python3 tools/start.py`：同步、檢查狀態、清 worktree 提醒，一次完成。照它印的 ⚠ 處理；有未提交改動或分岔時先問使用者，不要丟棄、stash、rebase、force push。
- `python3 tools/impact.py <要改的檔案>`：看影響範圍，以及要不要開 worktree。

## 2. 改完就推

- **一律直接推 `main`，不發 PR。** 約 1 分鐘後 https://shibao-island.vercel.app 更新。
- 推之前 `git pull --ff-only`；**絕不 force push**。
- 改到共用核心（`js/core.js`、`css/app.css`、`index.html`、`app.html`）：推之前用 `python3 serve.py 8791` 本機測過，推完到正式網站確認，並在群組說一聲。
- **強制寫工作紀錄**：每次推送前跑 `python3 tools/log.py "用中文寫做了什麼、為什麼"`（未完成加 `--wip`），和改動放同一個 commit。
- commit 訊息用繁體中文；不要 commit `assets/img/raw/`、`.vercel`、金鑰、`.agy-staff/`。
- 網站壞了：Vercel → Deployments → 上一個正常版本 → Promote to Production。

## 3. 省上下文

- **不要讀 WORKLOG.md**（只用 `tools/log.py` 寫入）；只有 WORKLOG.md 衝突時才打開，兩邊紀錄都保留、依時間排好。
- SPEC.md 很長：只讀跟這次任務有關的章節（先 `grep -n '^#' SPEC.md` 找標題）。
- 優先用 `tools/` 裡的腳本，它們只印重點；不要為了確認而重複讀大檔案。

## 4. Worktree

只有 `tools/impact.py` 建議時才開。一個 worktree 只做一件事，合併或放棄後立刻刪，最多留 3 天。步驟見 [docs/協作細節.md](docs/協作細節.md)。
