"""Режет лист 3x3 с рисунками на отдельные прозрачные картинки: python3 tools/cut-pics.py лист.jpg имя1 ... имя9
Имя «-» пропускает клетку. Результат: app/img/pic/<имя>.webp, поле 480x360 (как 120x90 у рисунков в art.js)."""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
src, names = sys.argv[1], sys.argv[2:]
out = os.path.join(os.path.dirname(__file__), '..', 'app', 'img', 'pic'); os.makedirs(out, exist_ok=True)
im = np.asarray(Image.open(src).convert('RGB')).astype(float); H, W, _ = im.shape
bg = np.median(np.concatenate([im[:40].reshape(-1, 3), im[-40:].reshape(-1, 3), im[:, :40].reshape(-1, 3), im[:, -40:].reshape(-1, 3)]), 0)
k = np.clip((im @ bg) / (bg @ bg), 0, 1.05)                       # насколько пиксель похож на затенённый фон
d = np.linalg.norm(im - k[..., None] * bg, axis=2)
a = np.clip((d - 9) / 18, 0, 1); a[k < .5] = 1
solid = a > .5; lab, n = nd.label(nd.binary_closing(solid, iterations=2)); size = nd.sum(solid, lab, range(1, n + 1))
keep = np.isin(lab, 1 + np.flatnonzero(size > 1500)); a = a * nd.binary_dilation(keep, iterations=2)
# замкнутая область внутри предмета — настоящая дырка, только если её цвет точно фоновый (окна трамвая, блики — это предмет)
holes, m = nd.label(d < 26); edge = set(np.unique(np.concatenate([holes[0], holes[-1], holes[:, 0], holes[:, -1]])))
for i, sl in enumerate(nd.find_objects(holes), 1):
    q = holes[sl] == i
    if i in edge: continue
    if q.sum() < 150 or np.median(d[sl][q]) > 5 or np.median(k[sl][q]) < .72: a[sl][nd.binary_dilation(q, iterations=2)] = 1
a = np.clip((nd.gaussian_filter(nd.minimum_filter(a, 3), .7)) * 1.05, 0, 1)          # на пиксель внутрь: без светлой каймы
core = np.clip(a, 1e-3, 1)[..., None]; col = np.clip((im - (1 - core) * np.minimum(k, 1)[..., None] * bg) / core, 0, 255); col[a >= .98] = im[a >= .98]
far = nd.distance_transform_edt(a < .5)
sh = np.clip((1 - nd.gaussian_filter(k, 1.5) - .012) * 1.5, 0, .5) * (1 - a) * np.clip((58 - far) / 40, 0, 1)   # мягкая тень
A = a + sh; rgb = (col * a[..., None] + np.array([30, 44, 92]) * sh[..., None]) / np.maximum(A, 1e-3)[..., None]
res = np.dstack([rgb, A * 255]).round().clip(0, 255).astype('uint8')
L, n = nd.label(nd.binary_dilation(a > .5, iterations=14)); boxes = nd.find_objects(np.where(a > .5, L, 0))
for i, name in enumerate(names):
    if name == '-': continue
    r, c = divmod(i, 3); bs = [b for b in boxes if b and int((b[0].start + b[0].stop) / 2 * 3 / H) == r and int((b[1].start + b[1].stop) / 2 * 3 / W) == c]
    y0, y1 = min(b[0].start for b in bs), max(b[0].stop for b in bs); x0, x1 = min(b[1].start for b in bs), max(b[1].stop for b in bs)
    p = 40; y0, y1, x0, x1 = max(y0 - 6, 0), min(y1 + p, H), max(x0 - 6, 0), min(x1 + p, W)
    t = Image.fromarray(res[y0:y1, x0:x1], 'RGBA'); f = min(456 / t.width, 344 / t.height); t = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS)
    o = Image.new('RGBA', (480, 360)); o.paste(t, ((480 - t.width) // 2, (360 - t.height) // 2)); o.save(f'{out}/{name}.webp', quality=86, method=6); print(name, os.path.getsize(f'{out}/{name}.webp'))
