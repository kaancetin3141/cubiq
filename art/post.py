"""Render sonrası: kırp, ortala, kontrast/doygunluk, küçült. post.py <girdi> <çıktı> <boyut> [doluluk]"""
import sys
import numpy as np
from PIL import Image, ImageEnhance
def post(src, dst, size=256, fill=.96, sat=1.14, con=1.12, crop=True, gamma=1.06):
    im = Image.open(src).convert('RGBA'); a = np.asarray(im)[..., 3]
    if crop:
        ys, xs = np.where(a > 12); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        s = max(x1 - x0, y1 - y0) / fill; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        im = im.crop((round(cx - s / 2), round(cy - s / 2), round(cx + s / 2), round(cy + s / 2)))
    al = im.getchannel('A'); rgb = im.convert('RGB')
    rgb = Image.fromarray((255 * (np.asarray(rgb) / 255.) ** gamma).astype('uint8'))
    rgb = ImageEnhance.Color(ImageEnhance.Contrast(rgb).enhance(1)).enhance(sat)
    n = np.asarray(rgb) / 255.; n = np.clip((n - .5) * con + .5, 0, 1)
    out = Image.fromarray((n * 255).astype('uint8')); out.putalpha(al)
    p = np.asarray(out).astype(float); p[..., :3] *= p[..., 3:] / 255       # ön çarpımlı küçültme: kenar halesi olmaz
    ch = [Image.fromarray(p[..., i].astype('float32')).resize((size, size), Image.LANCZOS) for i in range(4)]
    q = np.stack([np.asarray(c) for c in ch], -1); al = np.clip(q[..., 3:], 0, 255)
    q[..., :3] = np.where(al > 1, q[..., :3] / np.maximum(al, 1) * 255, 0); q[..., 3:] = al
    Image.fromarray(np.clip(q, 0, 255).astype('uint8')).save(dst, optimize=True)
if __name__ == '__main__': post(sys.argv[1], sys.argv[2], int(sys.argv[3]), *(float(x) for x in sys.argv[4:5]))
