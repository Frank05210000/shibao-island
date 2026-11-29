"""Remove the flat white background from generated PNGs and export trimmed, web-sized PNGs.

usage: python3 cutout.py SRC_DIR DST_DIR [max_side=640] [names...]
Flood-fills near-white pixels connected to the image border (so white inside the
subject is kept), feathers the edge, trims, and downsizes.
"""
import sys, os, glob
from collections import deque
from PIL import Image, ImageFilter
import numpy as np


def cutout(path, out, max_side):
    im = Image.open(path).convert('RGB')
    a = np.asarray(im).astype(np.int16)
    h, w, _ = a.shape
    mx, mn = a.max(2), a.min(2)
    bgish = (mn >= 247) & ((mx - mn) <= 8)  # near-white, low saturation
    seen = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if bgish[y, x] and not seen[y, x]:
                seen[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if bgish[y, x] and not seen[y, x]:
                seen[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and not seen[ny, nx] and bgish[ny, nx]:
                seen[ny, nx] = True; q.append((ny, nx))
    alpha = Image.fromarray(np.where(seen, 0, 255).astype(np.uint8))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    rgba = im.convert('RGBA'); rgba.putalpha(alpha)
    bbox = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    rgba.thumbnail((max_side, max_side), Image.LANCZOS)
    rgba.save(out, optimize=True)
    return rgba.size, round(float(seen.mean()), 3)


if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    max_side = int(sys.argv[3]) if len(sys.argv) > 3 else 640
    names = sys.argv[4:]
    os.makedirs(dst, exist_ok=True)
    files = [os.path.join(src, n if n.endswith('.png') else n + '.png') for n in names] if names else sorted(glob.glob(os.path.join(src, '*.png')))
    for f in files:
        size, bg = cutout(f, os.path.join(dst, os.path.basename(f)), max_side)
        print(os.path.basename(f), size, 'bg', bg)
