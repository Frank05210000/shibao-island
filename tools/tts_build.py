#!/usr/bin/env python3
"""把 AI 示範（js/autodemo.js）的提示字幕合成成配音檔。

字幕就是配音稿：抓出腳本裡每一句字幕，去掉 *重點* 記號，逐句合成 mp3，
存到 assets/narr/<聲音>/，並寫 manifest.json（字幕原文 → 檔名、毫秒）。
網頁播放時用字幕原文查表，沒有音檔的句子只顯示字幕。

需要 edge-tts（用的是微軟 Azure 同一組台灣神經語音，不用金鑰）：
    python3 -m venv /tmp/ttsenv && /tmp/ttsenv/bin/pip install edge-tts
    /tmp/ttsenv/bin/python tools/tts_build.py              # 正式用的曉臻
    /tmp/ttsenv/bin/python tools/tts_build.py hsiaoyu      # 試別的聲音（網址加 ?voice=hsiaoyu）
    /tmp/ttsenv/bin/python tools/tts_build.py --list       # 只列出字幕稿

字幕改了重跑即可，已經做過的句子不會重做。
"""
import asyncio
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'js' / 'autodemo.js'
OUT = ROOT / 'assets' / 'narr'

VOICES = {
    'hsiaochen': 'zh-TW-HsiaoChenNeural',  # 曉臻：溫暖穩重
    'hsiaoyu': 'zh-TW-HsiaoYuNeural',      # 曉雨：年輕活潑
    'yunjhe': 'zh-TW-YunJheNeural',        # 雲哲：男聲
}
DEFAULT = 'hsiaochen'  # 正式示範用曉臻（autodemo.js 預設也是它）
RATE = '+8%'  # 字幕很短，稍快一點比較不拖

# 唸法修正：畫面字 → 念的字
SAY = [
    ('・', '，'),
    ('本行', '本銀行'),  # 「本行」會被唸成ㄒㄧㄥˊ
    ('銀行端', '銀行後台'),  # 「銀行端」的行也會被唸成ㄒㄧㄥˊ
    ('補給站', '補己站'),  # 「補給」要唸ㄐㄧˇ，不是ㄍㄟˇ
]

STR = re.compile(r"'((?:[^'\\]|\\.)*)'")


def captions():
    """依出現順序抓出所有字幕（腳本各步驟的最後一個字串參數，加上 caption('…') 直接呼叫）。"""
    out = []
    for line in SRC.read_text(encoding='utf-8').splitlines():
        s = line.strip()
        if s.startswith('//') or s.startswith('*') or s.startswith('/*'):
            continue
        texts = []
        if re.search(r"S\.(?:tap|point|type|slide|say)\(", s):
            # 字幕是這一步最後一個中文字串；{ text: '…' } 是找按鈕用的，不算
            cand = [m.group(1) for m in STR.finditer(s)
                    if re.search(r'[\u4e00-\u9fff]', m.group(1))
                    and not re.search(r'text:\s*$', s[:m.start()])]
            if cand:
                texts.append(cand[-1])
        for m in re.finditer(r"caption\('((?:[^'\\]|\\.)*)'", s):
            texts.append(m.group(1))
        for t in texts:
            if t and t not in out:
                out.append(t)
    return out


def speech(text):
    t = text.replace('*', '')
    for a, b in SAY:
        t = t.replace(a, b)
    return t


async def build(key, voice, texts):
    import edge_tts  # noqa: 只在真的要合成時才需要
    d = OUT / key
    d.mkdir(parents=True, exist_ok=True)
    mf = d / 'manifest.json'
    old = json.loads(mf.read_text(encoding='utf-8')) if mf.exists() else {}
    new = {}
    for t in texts:
        say = speech(t)
        name = hashlib.sha1((voice + RATE + say).encode()).hexdigest()[:12] + '.mp3'
        f = d / name
        if not f.exists():
            try:
                await edge_tts.Communicate(say, voice, rate=RATE).save(str(f))
            except Exception:
                f.unlink(missing_ok=True)  # 失敗留下的空檔，下次才會重做
                raise
            print(f'  {key}  {say}')
        new[t] = {'f': name, 'ms': mp3_ms(f)}
    for name in {v['f'] for v in old.values()} - {v['f'] for v in new.values()}:
        (d / name).unlink(missing_ok=True)
    mf.write_text(json.dumps(new, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{key}: {len(new)} 句')


def mp3_ms(f):
    """edge-tts 輸出 24kHz 48kbps 單聲道 mp3：用檔案大小換算長度。"""
    return round(f.stat().st_size * 8 / 48)


def main():
    texts = captions()
    if '--list' in sys.argv:
        for i, t in enumerate(texts, 1):
            print(f'{i:2}. {t}')
        return
    keys = [a for a in sys.argv[1:] if a in VOICES] or [DEFAULT]
    for k in keys:
        asyncio.run(build(k, VOICES[k], texts))
    subprocess.run([sys.executable, str(ROOT / 'tools' / 'precache.py')], check=False)  # 背景程式的素材清單跟著更新


if __name__ == '__main__':
    main()
