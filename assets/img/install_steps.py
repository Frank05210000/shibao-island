"""Center-crop generated step scenes to 16:9, resize to 640px wide, write to steps/ (classic falls back to these).

usage: python3 install_steps.py   (run from assets/img)
"""
import glob, os
from PIL import Image

os.makedirs('steps', exist_ok=True)
for f in sorted(glob.glob('clay-raw/steps/*.png')):
    im = Image.open(f).convert('RGB')
    w, h = im.size
    th = round(w * 9 / 16)
    if th < h:
        top = (h - th) // 2
        im = im.crop((0, top, w, top + th))
    im = im.resize((640, round(640 * im.height / im.width)), Image.LANCZOS)
    name = os.path.basename(f)
    im.save(os.path.join('steps', name), optimize=True)
    print(name, im.size, os.path.getsize(os.path.join('steps', name)) // 1024, 'KB')
