#!/usr/bin/env python3
"""柴寶島 影響度分析：改這些檔案會波及誰？要不要開 worktree？推之前要多確認什麼？

用法：
  python3 tools/impact.py                     # 分析目前分支相對 origin/main 的改動 + 未提交改動
  python3 tools/impact.py js/core.js          # 分析「打算要改」的檔案
  python3 tools/impact.py --graph             # 輸出整個依賴圖（Mermaid，可貼到 GitHub/Markdown）
  python3 tools/impact.py --graph js/core.js  # 只畫這些檔案的影響範圍

原理（不需安裝套件）：
  - 頁面：HTML 用 <script src> / <link href> 載入哪些 JS、CSS。
  - JS 之間：全部透過共用命名空間 window.SB 溝通。
    檔案寫了 `SB.xxx = ...` 就是「定義」xxx；其他檔案讀 `SB.xxx` 就是「依賴」它。
  - CSS：被哪些頁面載入，就影響那些頁面上的所有 JS 畫面。
  影響範圍 = 直接改的檔案 + 直接依賴它的檔案。
"""
import json
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", "node_modules", ".vercel", ".agy-staff", "__pycache__", "raw"}
# 共用核心：改了一定是高影響（README 協作規則裡要先說明的檔案）
CORE = {"js/core.js", "css/app.css", "intro.html", "app.html",
        "classic/js/core.js", "classic/css/app.css", "classic/index.html"}

DEF_RE = re.compile(r"(?:window\.)?\bSB\.([A-Za-z_$][\w$]*)\s*=(?!=)")
USE_RE = re.compile(r"\bSB\.([A-Za-z_$][\w$]*)")
ASSET_RE = re.compile(r"""<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+\.(?:js|css))["']""", re.I)


def git(*args, cwd=ROOT):
    r = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True)
    return r.stdout.strip() if r.returncode == 0 else ""


def walk(exts):
    for p in ROOT.rglob("*"):
        if p.is_file() and p.suffix in exts and not (set(p.relative_to(ROOT).parts) & SKIP_DIRS):
            yield p.relative_to(ROOT).as_posix()


def build_graph():
    """回傳 deps: {檔案: {它依賴的檔案}}，以及 pages: {html: [載入的檔案]}"""
    pages = {}
    for html in walk({".html"}):
        base = (ROOT / html).parent
        loaded = []
        for ref in ASSET_RE.findall((ROOT / html).read_text(encoding="utf-8", errors="ignore")):
            if ref.startswith(("http:", "https:", "//")):
                continue
            p = (ROOT / ref.lstrip("/")) if ref.startswith("/") else (base / ref)
            try:
                rel = p.resolve().relative_to(ROOT).as_posix()
            except ValueError:
                continue
            if (ROOT / rel).exists():
                loaded.append(rel)
        pages[html] = loaded

    # 同一頁面裡的 JS 才看得到彼此的 SB.xxx（classic/ 與新版各自獨立）
    # 同一個名稱被多個檔案定義時（例如 demo.js 覆寫 SB.state），
    # 依載入順序算「第一個定義的檔案」擁有它，後面覆寫的檔案視為依賴者。
    deps = defaultdict(set)
    labels = defaultdict(set)          # (依賴者, 被依賴者) -> 用到的名稱
    for html, loaded in pages.items():
        js = [f for f in loaded if f.endswith(".js")]
        css = [f for f in loaded if f.endswith(".css")]
        owner, uses = {}, {}
        for f in js:
            src = (ROOT / f).read_text(encoding="utf-8", errors="ignore")
            for name in DEF_RE.findall(src):
                owner.setdefault(name, f)
            uses[f] = set(USE_RE.findall(src))
        for f in js:
            for name in uses[f]:
                g = owner.get(name)
                if g and g != f:
                    deps[f].add(g)
                    labels[(f, g)].add("SB." + name)
            deps[f].update(css)          # 畫面樣式依賴 CSS
            deps[f].add(html)            # DOM 結構依賴頁面
        for f in loaded:
            deps[f]  # 確保節點存在
        deps[html]
    return deps, pages, labels


def reverse(deps):
    rdeps = defaultdict(set)
    for f, ds in deps.items():
        for d in ds:
            rdeps[d].add(f)
    return rdeps


def impact_of(files, rdeps):
    """直接依賴者：用到這些檔案所定義的 SB.xxx、樣式或頁面的檔案。
    不做遞迴：每個檔案都會用到 core.js，遞迴下去永遠是「全部」，就失去判斷意義。"""
    out = set(files)
    for f in files:
        out |= rdeps.get(f, set())
    return out


def code_files(files):
    return {f for f in files if f.endswith((".js", ".css", ".html"))}


def my_changes():
    base = "origin/main" if git("rev-parse", "--verify", "-q", "origin/main") else "main"
    files = set(git("diff", "--name-only", f"{base}...HEAD").splitlines())
    files |= set(git("diff", "--name-only", "HEAD").splitlines())
    files |= set(git("ls-files", "--others", "--exclude-standard").splitlines())
    return {f for f in files if f}


def other_work():
    """其他進行中的工作：其他 worktree（含未提交改動）+ 未合併的遠端分支"""
    out, here = {}, git("rev-parse", "--show-toplevel")
    cur = git("rev-parse", "--abbrev-ref", "HEAD")
    base = "origin/main" if git("rev-parse", "--verify", "-q", "origin/main") else "main"
    seen_branches = {cur, "main", "master", "HEAD"}
    wt, entries = {}, []
    for line in git("worktree", "list", "--porcelain").splitlines() + [""]:
        if line:
            k, _, v = line.partition(" ")
            wt[k] = v
        elif wt:
            entries.append(wt)
            wt = {}
    for e in entries:
        path = e.get("worktree", "")
        branch = e.get("branch", "").replace("refs/heads/", "")
        if path == here:
            continue
        files = set(git("diff", "--name-only", f"{base}...HEAD", cwd=path).splitlines())
        files |= set(git("diff", "--name-only", "HEAD", cwd=path).splitlines())
        out[f"worktree {branch or path}"] = {f for f in files if f}
        seen_branches.add(branch)
    for ref in git("branch", "-r", "--no-merged", base, "--format=%(refname:short)").splitlines():
        name = ref.split("/", 1)[-1]
        if ref.endswith("/HEAD") or name in seen_branches:
            continue
        files = set(git("diff", "--name-only", f"{base}...{ref}").splitlines())
        if files:
            out[f"branch {ref}"] = files
    return out


def level(changed, affected):
    if changed & CORE or len(affected - changed) >= 6:
        return "高", "共用核心或波及 6 個以上檔案"
    if affected - changed:
        return "中", "會波及其他檔案"
    return "低", "只影響自己"


def mermaid(deps, focus=None):
    nodes = set(deps) | {d for ds in deps.values() for d in ds}
    if focus:
        nodes = focus
    ids = {n: f"n{i}" for i, n in enumerate(sorted(nodes))}
    lines = ["graph LR"]
    for n in sorted(nodes):
        lines.append(f'  {ids[n]}["{n}"]')
    for f in sorted(nodes):
        for d in sorted(deps.get(f, ())):
            if d in nodes and not d.endswith(".html"):   # 省略「依賴頁面」的邊，圖才看得懂
                lines.append(f"  {ids[d]} --> {ids[f]}")
    return "\n".join(lines)


def main(argv):
    show_graph = "--graph" in argv
    as_json = "--json" in argv
    args = [a.lstrip("./") for a in argv if not a.startswith("--")]
    deps, pages, labels = build_graph()
    rdeps = reverse(deps)

    if show_graph:
        focus = impact_of(set(args), rdeps) if args else None
        print("```mermaid\n" + mermaid(deps, focus) + "\n```")
        print("\n箭頭 A --> B：改 A 會影響 B。")
        return

    planned = set(args) if args else my_changes()
    changed = code_files(planned)
    affected = impact_of(changed, rdeps)
    lv, why = level(changed, affected)

    others = other_work()
    conflicts = {}
    for name, files in others.items():
        theirs = impact_of(code_files(files), rdeps)
        hit = (affected & code_files(files)) | (changed & theirs)
        if hit:
            conflicts[name] = sorted(hit)

    if conflicts:
        wt = "不要並行：跟其他進行中的工作碰到同一批檔案，先排隊（做完一個合併後再開始下一個），或先跟對方協調"
    elif others:
        wt = "開 worktree：有其他工作在進行，但沒有交集，可以安全並行"
    else:
        wt = "不用 worktree：沒有其他進行中的工作，直接在主目錄做"
    core_hit = sorted(changed & CORE)
    if core_hit:
        ship = f"直接推 main，但改到共用核心（{'、'.join(core_hit)}）：推之前先用 serve.py 在本機點過每座島和遊戲，推完到正式網站確認，並在群組說一聲"
    elif conflicts:
        ship = "直接推 main，但先等對方推完、git pull 之後再推"
    else:
        ship = "直接推 main（推完約 1 分鐘上線）"

    if as_json:
        print(json.dumps({"changed": sorted(planned), "affected": sorted(affected), "level": lv,
                          "others": {k: sorted(v) for k, v in others.items()},
                          "conflicts": conflicts, "worktree": wt, "ship": ship},
                         ensure_ascii=False, indent=2))
        return

    print(f"改動檔案（{len(planned)}）：" + ("、".join(sorted(planned)) or "無"))
    if not changed:
        print("沒有改到 JS / CSS / HTML，不影響網站畫面。")
    hit = sorted(affected - changed)
    print(f"影響範圍（{len(hit)}）：" + ("只有自己" if not hit else ""))
    for f in hit:
        why_f = sorted({n for c in changed for n in labels.get((f, c), ())})
        src = "、".join(c for c in sorted(changed) if c in deps.get(f, ()))
        print(f"  - {f}（" + ("用到 " + "、".join(why_f[:6]) + (f" 等 {len(why_f)} 個" if len(why_f) > 6 else "") if why_f else "載入 " + src) + "）")
    print(f"影響度：{lv}（{why}）")
    print(f"其他進行中的工作：{len(others)} 個" + ("".join(f"\n  - {k}" for k in others)))
    for k, v in conflicts.items():
        print(f"  ⚠ 與 {k} 交集：{'、'.join(v)}")
    print(f"→ Worktree：{wt}")
    print(f"→ 上線方式：{ship}")


if __name__ == "__main__":
    main(sys.argv[1:])
