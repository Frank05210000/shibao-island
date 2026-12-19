#!/usr/bin/env python3
"""產生 precache.json：背景程式（sw.js）開站時要先存到電腦上的素材清單。

每個檔案記一個內容雜湊；背景程式只重抓雜湊變了的檔案，所以改了素材重跑這支就好：
    python3 tools/precache.py
tools/tts_build.py 重配語音後也會自動跑。

清單＝網頁、js/、css/、assets/vendor、assets/ml、正式配音、程式會用到的圖片。
只收 git 追蹤的檔案；原始圖、舊版圖這些網站沒用到的不收。
"""
import hashlib
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'precache.json'

PAGES = ['app.html', 'ai.html', 'intro.html']
PREFIX = ('js/', 'css/', 'assets/vendor/', 'assets/ml/', 'assets/narr/hsiaochen/')
# 程式用 `assets/img/${名稱}` 組路徑，整個資料夾都可能用到
IMG_DIRS = ('marathon', 'comics', 'home-posters', 'icons', 'routes', 'games')
IMG_EXT = ('.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif')


def tracked():
    out = subprocess.run(['git', 'ls-files'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return [p for p in out.splitlines() if (ROOT / p).is_file()]


def code_text():
    files = [ROOT / p for p in PAGES] + list((ROOT / 'js').rglob('*.js')) + list((ROOT / 'css').glob('*.css'))
    return '\n'.join(f.read_text(encoding='utf-8', errors='ignore') for f in files)


def wanted(path, code):
    if path in PAGES or path.startswith(PREFIX):
        return not path.endswith(('.md', '.py'))
    m = re.match(r'assets/img/([^/]+)$', path)
    if m:  # 最上層的圖：程式裡有提到檔名才收
        stem = Path(m.group(1)).stem
        return path.endswith(IMG_EXT) and re.search(r'\b' + re.escape(stem) + r'\b', code) is not None
    m = re.match(r'assets/img/([^/]+)/', path)
    return bool(m) and m.group(1) in IMG_DIRS and path.endswith(IMG_EXT)


def main():
    code = code_text()
    files = {}
    for p in sorted(tracked()):
        if wanted(p, code):
            files[p] = hashlib.sha1((ROOT / p).read_bytes()).hexdigest()[:10]
    ver = hashlib.sha1(json.dumps(files, sort_keys=True).encode()).hexdigest()[:10]
    OUT.write_text(json.dumps({'v': ver, 'files': files}, indent=0) + '\n', encoding='utf-8')
    size = sum((ROOT / p).stat().st_size for p in files)
    print(f'precache.json：{len(files)} 個檔案，{size / 1048576:.1f} MB（版本 {ver}）')


if __name__ == '__main__':
    main()
