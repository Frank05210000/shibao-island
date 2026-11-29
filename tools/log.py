#!/usr/bin/env python3
"""在 WORKLOG.md 加一筆紀錄（不用打開整份檔案）。

用法：
  python3 tools/log.py "儲蓄島加上連續答對的獎勵動畫"
  python3 tools/log.py --wip "音效還沒做完"        # 標成（進行中）
  python3 tools/log.py --user sh1kyu "…"          # 指定 GitHub 帳號

時間自動用台灣時間；帳號預設用 `gh api user` 查，查不到用 git 的 user.name。
"""
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

LOG = Path(__file__).resolve().parent.parent / "WORKLOG.md"
MARK = "\n---\n"   # 分隔線以下才是紀錄


def sh(*cmd):
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
        return r.stdout.strip() if r.returncode == 0 else ""
    except (OSError, subprocess.TimeoutExpired):
        return ""


def main(argv):
    wip, user, words = False, None, []
    it = iter(argv)
    for a in it:
        if a == "--wip":
            wip = True
        elif a == "--user":
            user = next(it, "")
        else:
            words.append(a)
    text = " ".join(words).strip()
    if not text:
        sys.exit(__doc__)
    user = (user or sh("gh", "api", "user", "-q", ".login") or sh("git", "config", "user.name")).lstrip("@")
    if not user:
        sys.exit("查不到 GitHub 帳號，請加上 --user 帳號")

    now = datetime.now(timezone(timedelta(hours=8)))
    day, line = f"## {now:%Y-%m-%d}", f"- {now:%H:%M} @{user} {text}" + ("（進行中）" if wip else "")

    s = LOG.read_text(encoding="utf-8")
    head, sep, body = s.partition(MARK)
    if not sep:
        sys.exit("WORKLOG.md 找不到分隔線 ---，格式被改壞了")
    body = body.lstrip("\n")
    if body.startswith(day + "\n"):
        body = body.replace(day + "\n\n", f"{day}\n\n{line}\n", 1)
    else:
        body = f"{day}\n\n{line}\n\n" + body
    LOG.write_text(head + sep + "\n" + body, encoding="utf-8")
    print(f"已記錄：{line}")
    try:   # 推送前一定會跑 log.py，順便確保 pre-push 檢查已啟用
        from start import ensure_hooks
        if ensure_hooks():
            print("已啟用 .githooks（推送前會檢查 WORKLOG）")
    except Exception:
        pass


if __name__ == "__main__":
    main(sys.argv[1:])
