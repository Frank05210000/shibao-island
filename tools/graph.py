#!/usr/bin/env python3
"""查詢與檢查 kb/graphs 規則圖，只印重點（不用讀整份 .md）。

用法：
  python3 tools/graph.py                  # 列出所有規則圖，一張一行
  python3 tools/graph.py who js/panel.js  # 這個檔案屬於哪個子系統、發／聽哪些事件
  python3 tools/graph.py event progress   # 這個事件誰發、誰聽
  python3 tools/graph.py show G08 2       # 只印 G08 的第 2 張圖（Mermaid 原文）
  python3 tools/graph.py build            # 從程式碼重產 G08 圖二（事件流）
  python3 tools/graph.py check            # 檢查所有規則圖；有問題回傳 1

檔案之間的依賴（改了會波及誰）用 tools/impact.py，這支只管子系統和事件。
"""
import re
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KB = ROOT / "kb"
GRAPHS = KB / "graphs"
G08 = GRAPHS / "G08-subsystems.md"

# 檔案 → 子系統（新增 JS 檔要加在這裡，check 會提醒）
SUBSYS = {
    "js/core.js": ("S0", "平台核心"), "js/app.js": ("S0", "平台核心"), "js/bank.js": ("S0", "平台核心"), "js/campaign.js": ("S0", "平台核心"), "js/marathon.js": ("S0", "平台核心"), "css/tokens.css": ("S0", "平台核心"), "css/app.css": ("S0", "平台核心"),
    "js/map.js": ("S1", "群島地圖"), "js/map3d.js": ("S1", "群島地圖"), "js/clay-models.js": ("S1", "群島地圖"), "js/walkers.js": ("S1", "群島地圖"),
    "js/city-models.js": ("S1", "群島地圖"), "js/pixel-renderer.js": ("S1", "群島地圖"),
    "js/panel.js": ("S2", "島嶼頁"),
    "js/learn.js": ("S3/S4", "學習與適性（1–3 段）／成長畫面（4–6 段）"),
    "js/home-hub.js": ("S4", "個人化金融主頁與 AI 柴寶夥伴"),
    "js/rec-gate.js": ("S4", "個人化金融主頁與 AI 柴寶夥伴"),
    "js/payday.js": ("S4", "個人化金融主頁與 AI 柴寶夥伴（發薪日與目標專戶）"),
    "js/ledger/": ("S4", "個人化金融主頁與 AI 柴寶夥伴（記帳）"),
    "js/games/": ("S5", "小遊戲"),
    "js/demo.js": ("S6", "示範與銀行端"), "js/autodemo.js": ("S6", "示範與銀行端"), "js/sw-register.js": ("S6", "示範與銀行端"), "js/ai/": ("S6", "示範與銀行端"),
    "js/data.js": ("S7", "內容資料"),
    "js/quest/modules/": ("S7", "內容資料"), "js/quest/scenarios.js": ("S7", "內容資料"), "js/quest/registry.js": ("S7", "內容資料"),
    "js/quest/": ("S3", "學習與適性（RPG 冒險航線與情境模組）"),
}
EVENT_DESC = {
    "progress": "里程碑變動", "holding": "持有變動", "profile": "問卷完成", "ledger": "記帳變動",
    "account": "切示範帳號", "reset": "清空進度", "nav": "移到某島", "planner": "規劃卡片變動", "quest": "冒險情境或模組進度變動",
}
EV_RE = re.compile(r"""\bSB\.(emit|on)\(\s*['"]([\w-]+)['"]""")
MERMAID_RE = re.compile(r"```mermaid\n(.*?)```", re.S)
AUTO_START, AUTO_END = "<!-- auto:events start -->", "<!-- auto:events end -->"


def subsys(f):
    for k, v in SUBSYS.items():
        if f == k or (k.endswith("/") and f.startswith(k)):
            return v
    return None


def js_files():
    return sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / "js").rglob("*.js"))


def scan_events():
    """回傳 {事件: {'emit': [檔案], 'on': [檔案]}}"""
    ev = defaultdict(lambda: {"emit": [], "on": []})
    for f in js_files():
        for kind, name in EV_RE.findall((ROOT / f).read_text(encoding="utf-8", errors="ignore")):
            if f not in ev[name][kind]:
                ev[name][kind].append(f)
    return dict(sorted(ev.items()))


def frontmatter(p):
    s = p.read_text(encoding="utf-8")
    m = re.match(r"---\n(.*?)\n---\n", s, re.S)
    return dict(re.findall(r"^(\w+):\s*(.*)$", m.group(1), re.M)) if m else {}


def graph_files():
    return sorted(GRAPHS.glob("G[0-9][0-9]-*.md"))


# ---------------- 查詢 ----------------

def cmd_list():
    for p in graph_files():
        fm = frontmatter(p)
        n = len(MERMAID_RE.findall(p.read_text(encoding="utf-8")))
        print(f"{fm.get('id', '?')}  {fm.get('title', p.stem)}（{fm.get('status', '?')}，{n} 張圖）  kb/graphs/{p.name}")


def cmd_who(f):
    f = f.lstrip("./")
    s = subsys(f)
    if not s:
        sys.exit(f"{f} 不屬於任何子系統（若是新檔案，請加進 tools/graph.py 的 SUBSYS 和 G08）")
    print(f"{f} → {s[0]} {s[1]}")
    ev = scan_events()
    emits = [e for e, v in ev.items() if f in v["emit"]]
    listens = [e for e, v in ev.items() if f in v["on"]]
    if emits:
        print("  發出：" + "、".join(f"{e}（聽眾：{'、'.join(ev[e]['on']) or '無'}）" for e in emits))
    if listens:
        print("  聽：" + "、".join(f"{e}（來自：{'、'.join(ev[e]['emit']) or '無'}）" for e in listens))
    if not emits and not listens:
        print("  不發也不聽事件")
    print("  檔案依賴範圍：python3 tools/impact.py " + f)


def cmd_event(name):
    ev = scan_events()
    if name not in ev:
        sys.exit(f"沒有 {name} 事件。現有：{'、'.join(ev)}")
    v = ev[name]
    print(f"{name}（{EVENT_DESC.get(name, '未寫說明')}）")
    print("  發出：" + ("、".join(v["emit"]) or "無"))
    print("  聽眾：" + ("、".join(v["on"]) or "無（改格式不會影響任何人）"))


def cmd_show(gid, n="1"):
    ps = [p for p in graph_files() if p.name.upper().startswith(gid.upper())]
    if not ps:
        sys.exit(f"找不到 {gid}")
    blocks = MERMAID_RE.findall(ps[0].read_text(encoding="utf-8"))
    i = int(n) - 1
    if not 0 <= i < len(blocks):
        sys.exit(f"{gid} 只有 {len(blocks)} 張圖")
    print(blocks[i].rstrip())


# ---------------- 產生 G08 圖二 ----------------

def events_mermaid():
    ev = scan_events()
    node = lambda f: re.sub(r"\W", "_", Path(f).stem)
    label = lambda f: f"{(subsys(f) or ('?',))[0]} {Path(f).name}"
    emitters = sorted({f for v in ev.values() for f in v["emit"]})
    listeners = sorted({f for v in ev.values() for f in v["on"]})
    L = ["flowchart LR", '  subgraph EMIT["發出者"]', "    direction TB"]
    L += [f'    e_{node(f)}["{label(f)}"]' for f in emitters]
    L += ["  end", '  subgraph EVT["事件"]', "    direction TB"]
    L += [f'    ev_{node(e)}(["{e}' + (f"<br/>{EVENT_DESC[e]}" if e in EVENT_DESC else "") + '"])' for e in ev]
    L += ["  end", '  subgraph LISTEN["聽眾"]', "    direction TB"]
    L += [f'    l_{node(f)}["{label(f)}"]' for f in listeners]
    L += ["  end"]
    for f in emitters:
        L.append(f"  e_{node(f)} --> " + " & ".join(f"ev_{node(e)}" for e, v in ev.items() if f in v["emit"]))
    for e, v in ev.items():
        if v["on"]:
            L.append(f"  ev_{node(e)} --> " + " & ".join(f"l_{node(f)}" for f in v["on"]))
        else:
            L.append(f'  ev_{node(e)} -.-> none_{node(e)}["（沒人聽）"]')
            L.append(f"  style none_{node(e)} fill:none,stroke:none")
    return "```mermaid\n" + "\n".join(L) + "\n```"


def g08_with_events(s):
    a, b = s.find(AUTO_START), s.find(AUTO_END)
    if a < 0 or b < 0:
        return None
    return s[:a + len(AUTO_START)] + "\n" + events_mermaid() + "\n" + s[b:]


def cmd_build():
    s = G08.read_text(encoding="utf-8")
    new = g08_with_events(s)
    if new is None:
        sys.exit(f"G08 找不到 {AUTO_START} / {AUTO_END} 標記")
    if new == s:
        print("G08 圖二已是最新")
    else:
        G08.write_text(new, encoding="utf-8")
        print("已從程式碼更新 G08 圖二（事件流）")


# ---------------- 檢查 ----------------

def check_mermaid(src):
    """不裝套件的粗略語法檢查：圖類型、括號與引號成對。完整驗證請貼到 mermaid.live。"""
    errs = []
    first = src.strip().splitlines()[0].split()[0] if src.strip() else ""
    if first not in {"flowchart", "graph", "sequenceDiagram", "stateDiagram-v2", "stateDiagram",
                     "classDiagram", "erDiagram", "journey", "gantt", "pie", "mindmap", "quadrantChart"}:
        errs.append(f"第一行不是有效的圖類型：{first or '（空）'}")
    for i, line in enumerate(src.splitlines(), 1):
        t = re.sub(r'"[^"]*"', '""', line)            # 引號內的文字不算括號
        if line.count('"') % 2:
            errs.append(f"第 {i} 行引號不成對")
        else:
            # erDiagram 的關聯符號（如 ||--o{、}o--o{）與區塊開關（ENTITY { / }）不適用單行 {} 成對檢查
            pairs = ("[]", "()") if first == "erDiagram" else ("[]", "()", "{}")
            if any(t.count(o) != t.count(c) for o, c in pairs):
                errs.append(f"第 {i} 行括號不成對")
    return errs


def cmd_check(quiet=False):
    probs = []
    readme = (KB / "README.md").read_text(encoding="utf-8")
    ids = []
    for p in graph_files():
        rel, fm = f"kb/graphs/{p.name}", frontmatter(p)
        s = p.read_text(encoding="utf-8")
        for k in ("id", "title", "status"):
            if k not in fm:
                probs.append(f"{rel}：frontmatter 缺 {k}")
        if fm.get("id") and not p.name.startswith(fm["id"] + "-"):
            probs.append(f"{rel}：id {fm['id']} 和檔名不一致")
        ids.append(fm.get("id", p.name[:3]))
        if f"graphs/{p.name}" not in readme:
            probs.append(f"{rel}：kb/README.md 索引沒有列出")
        for n, b in enumerate(MERMAID_RE.findall(s), 1):
            probs += [f"{rel} 圖{n}：{e}" for e in check_mermaid(b)]
        for link in re.findall(r"\]\(([^)#\s]+)(?:#[^)]*)?\)", s):
            if not link.startswith(("http:", "https:")) and not (p.parent / link).exists():
                probs.append(f"{rel}：連結不存在 {link}")
    m = re.search(r"G(\d\d)", readme.split("下一個可用編號")[-1])
    nums = [int(i[1:]) for i in ids if re.fullmatch(r"G\d\d", i)]
    if m and nums and int(m.group(1)) <= max(nums):
        probs.append(f"kb/README.md：下一個可用編號 G{m.group(1)} 已被用掉")

    if G08.exists():
        s = G08.read_text(encoding="utf-8")
        for f in js_files():
            if not subsys(f):
                probs.append(f"{f}：不屬於任何子系統（加進 tools/graph.py SUBSYS 和 G08）")
            elif not f.startswith("js/games/") and Path(f).name not in s:
                probs.append(f"G08 沒提到 {f}")
        new = g08_with_events(s)
        if new is None:
            probs.append("G08：找不到事件流自動區塊標記")
        elif new != s:
            probs.append("G08 圖二（事件流）和程式碼不一致 → 跑 python3 tools/graph.py build")

    if probs:
        print(f"✗ 規則圖有 {len(probs)} 個問題：")
        for x in probs:
            print("  - " + x)
        return 1
    if not quiet:
        print(f"✓ {len(graph_files())} 張規則圖檢查通過")
    return 0


def main(argv):
    a = [x for x in argv if not x.startswith("--")]
    if not a:
        return cmd_list()
    cmds = {"who": cmd_who, "event": cmd_event, "show": cmd_show, "build": cmd_build}
    if a[0] == "check":
        return cmd_check("--quiet" in argv)
    if a[0] in cmds:
        try:
            return cmds[a[0]](*a[1:])
        except TypeError:
            pass
    sys.exit(__doc__)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]) or 0)
