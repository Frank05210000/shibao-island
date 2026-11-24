"""從知識庫各檔案的 frontmatter 自動產生 G07 知識庫地圖。
用法：在任何位置執行 python3 kb/graphs/build_g07.py
"""
import re, glob, os

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

nodes, edges = {}, []
for f in sorted(glob.glob('concepts/*.md') + glob.glob('islands/*.md')
                + glob.glob('marketing/*.md') + glob.glob('compliance/*.md')):
    fm = open(f, encoding='utf-8').read().split('---')[1]
    g = lambda k: re.search(rf'^{k}:\s*(.*)$', fm, re.M).group(1).strip()
    i, t, st = g('id'), g('title'), g('status').split()[0]
    nodes[i] = (t, st)
    for d in re.findall(r'[A-Z]\d\d', g('depends')):
        edges.append((d, i))

groups = {'C': '核心概念', 'I': '功能島', 'M': '行銷', 'L': '法遵'}
cls = {'定案': 'done', '提案': 'prop', '草案': 'draft', '暫緩': 'hold', '已取代': 'old'}
out = ['flowchart LR']
for p, name in groups.items():
    out.append(f'  subgraph {p}G["{name}"]')
    out += [f'    {i}["{i} {t}"]' for i, (t, st) in nodes.items() if i[0] == p]
    out.append('  end')
out += [f'  {a} --> {b}' for a, b in edges if a in nodes and b in nodes]
out += ['  classDef done fill:#e1f5ee,stroke:#1d9e75,color:#085041',
        '  classDef prop fill:#e6f1fb,stroke:#378add,color:#0c447c',
        '  classDef draft fill:#f1efe8,stroke:#888780,color:#444441',
        '  classDef hold fill:#faeeda,stroke:#ba7517,color:#633806',
        '  classDef old fill:#fcebeb,stroke:#a32d2d,color:#501313,stroke-dasharray:4 3']
for st, c in cls.items():
    ids = [i for i, v in nodes.items() if v[1] == st]
    if ids:
        out.append(f'  class {",".join(ids)} {c}')
body = '\n'.join(out)

open('graphs/G07-kb-map.md', 'w', encoding='utf-8').write(f'''---
id: G07
title: 知識庫地圖
status: 自動產生
depicts: [全部]
updated: 2026-11-24
---

# G07 知識庫地圖

箭頭方向：A → B 表示「B 依賴 A」（取自每個檔案的 `depends` 欄位）。顏色代表狀態。

> 這張圖由腳本從各檔案的 frontmatter 自動產生，**不要手動修改**。新增或修改概念後，執行 `python3 graphs/build_g07.py` 重新產生。

```mermaid
{body}
```

| 顏色 | 狀態 |
|---|---|
| 綠 | 定案 |
| 藍 | 提案 |
| 灰 | 草案 |
| 黃 | 暫緩 |
| 紅虛線 | 已取代 |
''')
print(f'G07：{len(nodes)} 個節點、{len(edges)} 條依賴')
