"""Ham renderlar → img/. build.py <blok klasörü> <ikon klasörü>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from post import post
blk, ico = sys.argv[1:3]; N = 192; K = ['candy', 'gem', 'wood', 'marble', 'well']; img = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
at = Image.new('RGBA', (N * 5, N * 2))
for i, k in enumerate(K):
    for j, p in enumerate('ds'):
        a = np.asarray(Image.open(f'{blk}/{k}_{p}.png').convert('RGBA')).astype(float) / 255; v = a[..., :3].mean(-1)
        if p == 'd': v = np.clip(v * 1.24, 0, 1) ** (1.9 if k == 'gem' else 1.15)
        else: v = v * (.42 if k == 'wood' else .55 if k == 'well' else .85)
        at.paste(Image.fromarray((np.dstack([v, v, v, a[..., 3]]) * 255).astype('uint8')).resize((N, N), Image.LANCZOS), (i * N, j * N))
at.save(f'{img}/blocks.webp', 'WEBP', quality=93, method=6)
for k in 'brick volcano comet shooting brain broom coin flame boom hammer crown star sparkle target calendar gem trophy'.split() + ['sp_b']:
    post(f'{ico}/{k}.png', '/tmp/_c.png', 128); Image.open('/tmp/_c.png').save(f'{img}/{"bomb" if k == "sp_b" else k}.webp', 'WEBP', quality=90, method=6)
