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
- 順便檢查 worktree（見第 4 節），有該清的就清。

## 2. 開工前：先看影響度

```bash
python3 tools/impact.py js/要改的檔案.js   # 打算改的檔案
python3 tools/impact.py                    # 或：分析目前已經改了的東西
python3 tools/impact.py --graph            # 看整張依賴圖（Mermaid）
```

它會列出：會波及哪些檔案（以及用到了哪些 `SB.xxx`）、影響度高／中／低、跟其他進行中的分支或 worktree 有沒有交集，最後給出兩個建議：**要不要開 worktree**、**推之前要多做哪些確認**。照建議做；建議和使用者指示不同時，以使用者為準。

影響度怎麼算：
- **高**：改到共用核心（`js/core.js`、`css/app.css`、`index.html`、`app.html`），或波及 6 個以上檔案。
- **中**：有其他檔案用到你改的東西（例如改 `js/panel.js`，`learn.js`、`map3d.js` 會受影響）。
- **低**：只影響自己（例如單一遊戲 `js/games/*.js`、文件）。

## 3. 有修改就推上 GitHub

每完成一個可運作的段落就 commit 並立刻 push，不要讓改動只留在本機。

**一律直接推 `main`，不用發 PR。** 約 1 分鐘後 https://shibao-island.vercel.app 就會更新。

改到共用核心（`js/core.js`、`css/app.css`、`index.html`、`app.html`，以及 `classic/` 裡同名的檔案）一樣直接推，但要多做兩件事：推之前先用 `python3 serve.py 8791` 在本機把每座島、每個遊戲點過一遍；推完後到正式網站再確認一次，並在群組說一聲。

- 推之前先 `git pull --ff-only`，推不上去就先拉再推，**絕不 force push**。
- 跟別人的工作有交集時，要先跟對方說一聲，等對方推完、拉下來再推。
- 不要 commit：`assets/img/raw/`、`.vercel`、金鑰或帳密、`.agy-staff/` 暫存。
- commit 訊息用繁體中文，一句話說明改了什麼。

### 強制：每次推送都要寫工作紀錄

**沒有寫 [WORKLOG.md](WORKLOG.md) 就不准推。** 人和 AI 代理都一樣。

- 在 WORKLOG.md 最上面（當天日期標題底下）加一行：`- HH:MM @GitHub帳號 做了什麼`。
  - 台灣時間、24 小時制；帳號是 GitHub 帳號，用 `gh api user -q .login` 查。
  - 用中文寫給組員看：做了什麼、為什麼。不要只貼檔名或照抄 commit 訊息。
  - 還沒做完就標 `（進行中）`，做完再補一筆。
- 紀錄要和改動放在**同一個 commit** 一起推。
- AI 代理：推送前檢查這次 commit 有沒有包含 WORKLOG.md；沒有就先補上再推。替使用者推送時，帳號寫使用者的 GitHub 帳號。
- 推不上去、拉下來時 WORKLOG.md 衝突：兩邊的紀錄都保留，依時間排好，不要刪掉別人的。

### 網站壞了怎麼辦：先退回，再修

1. 到 Vercel 後台 → 專案 shibao-island → **Deployments**。
2. 找到上一個正常的版本，按右邊的 `⋯` → **Promote to Production**，幾秒內網站就恢復。
3. 網站恢復後，再慢慢找出問題、修好、推一次新的版本。

每個組員都應該知道這個按鈕在哪裡。

### 比賽前：鎖住 `main`

初賽、決賽前 3 天開始凍結，這段期間網站穩定比更新速度重要：

- 到 GitHub repo → **Settings → Branches → Add branch ruleset**（或 branch protection rule），對 `main` 勾選 **Require a pull request before merging**。
- 凍結期間所有改動都發 PR，用預覽網址確認後才合併。
- 比賽結束後取消這條規則，回到直接推 `main`。

## 4. Worktree：短命、用完即刪

### 什麼時候需要

由 `tools/impact.py` 決定：

- **沒有其他進行中的工作** → 不用，直接在主目錄做。
- **有其他工作，但沒有交集** → 開 worktree 並行。
- **有交集** → 不要並行，排隊做完一個再做下一個（worktree 只是分開資料夾，改到同一批檔案合併時一樣會衝突）。

其他常見情況：功能做到一半要臨時修緊急 bug、想並排比較兩個版本。

### 規則

- 一個 worktree 只做一件事，對應一個分支。
- 放在 repo 外的同層資料夾，命名 `../shibao-island-wt-<分支短名>`（或由 Claude 桌面版自動管理的位置）。
- **合併或放棄後當下就刪**：
  ```bash
  git worktree remove ../shibao-island-wt-<名稱>
  git branch -d <分支>          # 已合併
  git worktree prune
  ```
- 存活上限 **3 天**。每次對話開始看到 `git worktree list` 有超過 3 天、或分支已合併／遠端已刪除的 worktree，就提醒使用者並在確認沒有未提交改動後刪除。
- 刪除前一定先在該 worktree 跑 `git status`，有未提交或未推送的改動就先回報，不要直接刪。

## 5. 本機執行

```bash
python3 serve.py 8791
```

開啟 http://localhost:8791 。
