#!/usr/bin/env python3
"""開工前同步：一個指令做完 fetch、檢查狀態、安全地 pull、檢查 worktree，只印重點。

用法：python3 tools/start.py
"""
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_DAYS = 3


def git(*args, cwd=ROOT):
    r = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True)
    return r.stdout.rstrip(), r.returncode   # 不去掉開頭空白：status --porcelain 需要


def main():
    out = []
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

    print(f"[{branch}] " + ("一切最新，可以開工" if not out else ""))
    for line in out:
        print(line)


if __name__ == "__main__":
    sys.exit(main())
