# The site's nature photos: full-size original in, the site's sizes out, all in one light.
# Warm parts become the site's gold, everything else its dark cyan green, and no photo is bright.
# The detail is the photo's own: nothing is redrawn, blurred or given grain.
#   python photos.py <folder of originals> <output folder>
import os, sys, glob
import numpy as np
from PIL import Image, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]
SMALL = 'agave daisy drops ridges greenwave frond yellowflower goldriver forestroad smallflower river dahlia darkleaves rose docsstart docsbuild docssite docsphone docswatch docscode docshelp'.split()
COOL = [(0, '04171b'), (.2, '0a2d33'), (.45, '17474d'), (.7, '3f7a7a'), (1, 'c9d3b4')]
GOLD = [(0, '04171b'), (.2, '2a2c18'), (.45, '98691d'), (.7, 'e0a63c'), (1, 'ffe3a0')]
MEAN = {'cloudline': .30, 'daisy': .30, 'yellowflower': .28, 'rose': .27}   # how light a photo is overall; .24 if not named
KEEP = .24                                                                 # how much of the photo's own colour stays
hexes = lambda s: [int(s[i:i+2], 16) / 255 for i in (0, 2, 4)]
def ramp(L, stops):
    x = [a for a, _ in stops]; c = np.array([hexes(b) for _, b in stops])
    return np.stack([np.interp(L, x, c[:, i]) for i in range(3)], -1).astype('float32')
def ease(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def tone(im, name):
    a = np.asarray(im, dtype='float32') / 255
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; top = a.max(-1) + .06
    L = a @ np.array([.3, .59, .11], dtype='float32')
    warm = ease((r - b) / top, .10, .42) * (1 - ease((g - r) / top, -.02, .10))
    warm = np.maximum(warm, ease(L, .66, .90))
    warm = np.asarray(Image.fromarray((warm * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(im.width / 900)), dtype='float32') / 255
    lo, hi = np.percentile(L[::4, ::4], [.5, 99.7]); L = np.clip((L - lo) / (hi - lo), 0, 1)
    gam = 1.0                                          # one curve per photo, so all sit at the same depth
    for _ in range(24):
        gam *= (np.mean(L[::8, ::8] ** gam) / MEAN.get(name, .24)) ** .5
    gam = float(np.clip(gam, .7, 2.6)); L = L ** gam
    t = ramp(L, COOL) * (1 - warm[..., None]) + ramp(L, GOLD) * warm[..., None]
    own = a / (a @ np.array([.3, .59, .11], dtype='float32') + .02)[..., None] * (t @ np.array([.3, .59, .11], dtype='float32'))[..., None]
    o = t * (1 - KEEP) + np.clip(own, 0, 1) * KEEP
    o += np.random.default_rng(1).uniform(-.5, .5, o.shape).astype('float32') / 255   # stops bands in smooth skies
    return Image.fromarray((np.clip(o, 0, 1) * 255 + .5).astype('uint8'))
for f in sorted(glob.glob(SRC + '/*.jpg')):
    name = os.path.basename(f)[:-4]; widths = [640, 1280] if name in SMALL else [960, 1920, 3200]
    im = Image.open(f).convert('RGB')
    big = tone(im.resize((widths[-1], round(widths[-1] * im.height / im.width)), Image.LANCZOS), name)
    for w in widths:
        big.resize((w, round(w * big.height / big.width)), Image.LANCZOS).save(f'{OUT}/{name}-{w}.webp', quality=84 if w < 3000 else 80, method=6)
    print(name, im.size, [os.path.getsize(f'{OUT}/{name}-{w}.webp') // 1024 for w in widths], flush=True)
