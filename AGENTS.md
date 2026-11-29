# AGENTS.md

給 AI 代理（Claude Code、Codex、agy…）和協作者的工作規則。專案說明見 [README.md](README.md)，開發規格與視覺風格見 [SPEC.md](SPEC.md)。

## 1. 每次對話開始：先同步

動手之前一律先做，確認在最新狀態上開發：

```bash
git fetch --prune
git status -sb
git worktree list
```

- 工作區乾淨且落後遠端 → `git pull --ff-only`。
- 有未提交的改動 → 先停下來，向使用者說明有哪些檔案，不要自行丟棄或 stash。
- 本地與遠端分岔（ahead 且 behind）→ 回報，不要自行 rebase 或 force push。
- 順便檢查 worktree（見第 3 節），有該清的就清。

## 2. 有修改就推上 GitHub

- 每完成一個可運作的段落就 commit，並立刻 `git push`，不要讓改動只留在本機。
- 依 README 的協作規則：功能開分支（`feat/…`、`fix/…`、`docs/…`），推分支後開 Pull Request 合併到 `main`，不直接推 `main`。
- 推到 `main`（合併 PR）後 Vercel 約 1 分鐘自動部署到 https://shibao-island.vercel.app ；PR 會有獨立預覽網址。
- 不要 commit：`assets/img/raw/`、`.vercel`、金鑰或帳密、`.agy-staff/` 暫存。
- 推送前確認沒有把別人負責的檔案改壞；動到共用檔（`js/core.js`、`css/app.css`、`index.html`）要在 PR 說明。
- commit 訊息用繁體中文，一句話說明改了什麼。

## 3. Worktree：短命、用完即刪

### 什麼時候需要

大部分時候**不需要**，直接在主目錄開分支就好。只有這些情況才開：

- 同時有兩個以上的 AI session／代理在改不同功能，避免互相覆蓋檔案。
- 手上的功能做到一半，需要臨時修一個緊急 bug，又不想 stash。
- 想並排比較兩個版本（例如舊版 classic 與新版）。

### 規則

- 一個 worktree 只做一件事，對應一個分支、一個 PR。
- 放在 repo 外的同層資料夾，命名 `../shibao-island-wt-<分支短名>`（或由 Claude 桌面版自動管理的位置）。
- **PR 合併或放棄後當下就刪**：
  ```bash
  git worktree remove ../shibao-island-wt-<名稱>
  git branch -d <分支>          # 已合併
  git worktree prune
  ```
- 存活上限 **3 天**。每次對話開始看到 `git worktree list` 有超過 3 天、或分支已合併／遠端已刪除的 worktree，就提醒使用者並在確認沒有未提交改動後刪除。
- 刪除前一定先在該 worktree 跑 `git status`，有未提交或未推送的改動就先回報，不要直接刪。

## 4. 本機執行

```bash
python3 serve.py 8791
```

開啟 http://localhost:8791 。
