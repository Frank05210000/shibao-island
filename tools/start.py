#!/usr/bin/env python3
"""開工前同步：一個指令做完 fetch、檢查狀態、安全地 pull、檢查 worktree，只印重點。

用法：
  python3 tools/start.py                  # 手動開工
  python3 tools/start.py --format agy     # 給 Antigravity hook（輸出 JSON）
Claude Code、Codex、Antigravity 的 SessionStart hook 都會自動跑這支（見 AGENTS.md）。
"""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_DAYS = 3


def git(*args, cwd=ROOT, timeout=20):
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0")   # hook 裡不能卡在輸入密碼
    try:
        r = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True, timeout=timeout, env=env)
    except subprocess.TimeoutExpired:
        return "", 124
    return r.stdout.rstrip(), r.returncode   # 不去掉開頭空白：status --porcelain 需要


def ensure_hooks():
    """git hooks（pre-push 檢查）放在 repo 的 .githooks/，每個 clone 都要指一次。
    start.py 和 log.py 都會呼叫，所以不用人手動設定。回傳是否剛啟用。"""
    hp, _ = git("config", "core.hooksPath")
    if hp != ".githooks" and (ROOT / ".githooks").is_dir():
        git("config", "core.hooksPath", ".githooks")
        return True
    return False


def main():
    out = []
    if ensure_hooks():
        out.append("已啟用 .githooks（推送前會檢查 WORKLOG）")
    _, rc = git("fetch", "--prune", "-q")
    if rc:
        out.append("⚠ git fetch 失敗（沒網路？），以下是本機狀態")

    branch, _ = git("rev-parse", "--abbrev-ref", "HEAD")
    dirty, _ = git("status", "--porcelain")
    counts, rc = git("rev-list", "--left-right", "--count", "HEAD...@{u}")
    ahead, behind = (map(int, counts.split()) if rc == 0 else (0, 0))

    if dirty:
        files = [l[3:] for l in dirty.splitlines()]
        out.append(f"⚠ 有 {len(files)} 個未提交的改動，先問使用者再處理：" + "、".join(files[:8])
                   + (" …" if len(files) > 8 else ""))
    if ahead and behind:
        out.append(f"⚠ 本機和遠端分岔（領先 {ahead}、落後 {behind}），回報使用者，不要自行 rebase 或 force push")
    elif behind and not dirty:
        _, rc = git("pull", "--ff-only", "-q")
        out.append(f"已拉下最新的 {behind} 個 commit" if rc == 0 else "⚠ git pull --ff-only 失敗，回報使用者")
    elif behind:
        out.append(f"⚠ 落後遠端 {behind} 個 commit，但有未提交改動，沒有自動 pull")
    if ahead and not behind:
        out.append(f"本機有 {ahead} 個 commit 還沒推")

    here, _ = git("rev-parse", "--show-toplevel")
    wts, _ = git("worktree", "list", "--porcelain")
    merged, _ = git("branch", "--merged", "origin/main", "--format=%(refname:short)")
    merged = set(merged.splitlines())
    for block in wts.split("\n\n"):
        info = dict(l.split(" ", 1) for l in block.splitlines() if " " in l)
        path = info.get("worktree")
        if not path or path == here:
            continue
        name = info.get("branch", "").replace("refs/heads/", "") or "(detached)"
        days = (time.time() - Path(path).stat().st_mtime) / 86400 if Path(path).exists() else 0
        why = [r for r, c in (("分支已合併", name in merged), (f"已 {days:.0f} 天", days > MAX_DAYS)) if c]
        if why:
            wd, _ = git("status", "--porcelain", cwd=path)
            out.append(f"⚠ worktree {path}（{name}）該清了：{'、'.join(why)}"
                       + ("；裡面有未提交改動，先回報" if wd else "；確認後可刪"))

    return f"[{branch}] " + ("一切最新，可以開工" if not out else "") + "".join("\n" + l for l in out)


if __name__ == "__main__":
    fmt = sys.argv[sys.argv.index("--format") + 1] if "--format" in sys.argv[:-1] else "text"
    try:
        text = "柴寶島開工檢查（tools/start.py）：\n" + main()
    except Exception as e:   # hook 不能讓對話開不起來
        text = f"⚠ tools/start.py 執行失敗：{e}；請手動跑 python3 tools/start.py"
    if fmt == "agy":
        print(json.dumps({"injectSteps": [{"systemMessage": {"systemMessage": text}}]}, ensure_ascii=False))
    else:
        print(text)
