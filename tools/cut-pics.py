"""Режет лист 3x3 с рисунками на прозрачные картинки: python3 tools/cut-pics.py модель.onnx лист.jpg имя1 ... имя9
Модель — BiRefNet_lite (MIT), onnx-community/BiRefNet_lite-ONNX. Имя «-» пропускает клетку, «имя*» — вырезать и просветы (кольца, спицы).
Результат: app/img/pic/<имя>.webp, поле 480x360 (как 120x90 у рисунков в art.js). Нужны numpy, scipy, pillow, onnxruntime."""
import sys, os
import numpy as np
import onnxruntime as ort
from PIL import Image
from scipy import ndimage as nd
model, src, names = sys.argv[1], sys.argv[2], sys.argv[3:]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'img', 'pic'); os.makedirs(out, exist_ok=True)
so = ort.SessionOptions(); so.intra_op_num_threads = 4; net = ort.InferenceSession(model, so)
full = Image.open(src).convert('RGB'); W, H = full.size; cw, ch = W // 3, H // 3
for i, name in enumerate(names):
    if name == '-': continue
    holes = name.endswith('*'); name = name.rstrip('*'); r, c = divmod(i, 3)
    cell = full.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)); im = np.asarray(cell).astype(float)
    x = np.asarray(cell.resize((1024, 1024), Image.LANCZOS)).astype('float32') / 255
    x = ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype('float32')
    y = net.run(None, {'input_image': x})[0][0, 0]
    if y.min() < -.01 or y.max() > 1.01: y = 1 / (1 + np.exp(-y))
    a = np.asarray(Image.fromarray((y * 255).astype('uint8')).resize((cw, ch), Image.LANCZOS)).astype(float) / 255
    bg = np.median(np.concatenate([im[:20].reshape(-1, 3), im[-20:].reshape(-1, 3), im[:, :20].reshape(-1, 3), im[:, -20:].reshape(-1, 3)]), 0)
    k = np.clip((im @ bg) / (bg @ bg), 0, 1.05); d = np.linalg.norm(im - k[..., None] * bg, axis=2)
    tint = nd.binary_opening(d > 13, iterations=2) & (nd.distance_transform_edt(a < .5) < 160)          # заметно другой цвет, чем у фона, — точно предмет
    a = np.maximum(a, nd.gaussian_filter(nd.binary_erosion(tint).astype(float), .8))
    if holes:                                                    # фон, видимый сквозь предмет
        h = nd.binary_opening((d < 7) & (k > .8), iterations=2); lab, n = nd.label(h)
        big = np.isin(lab, 1 + np.flatnonzero(nd.sum(h, lab, range(1, n + 1)) > 60)); a = np.minimum(a, 1 - nd.gaussian_filter(nd.binary_dilation(big, iterations=1).astype(float), .8))
    else: a = np.maximum(a, nd.gaussian_filter(nd.binary_erosion(nd.binary_fill_holes(a > .5), iterations=2).astype(float), .7))   # середина предмета сплошная
    a = np.clip((a - .12) / .8, 0, 1)
    core = np.clip(a, 1e-2, 1)[..., None]; col = np.clip((im - (1 - core) * np.minimum(k, 1)[..., None] * bg) / core, 0, 255); col[a > .97] = im[a > .97]
    edge = a < .97; idx = nd.distance_transform_edt(edge, return_distances=False, return_indices=True); col[edge] = .4 * col[edge] + .6 * im[idx[0], idx[1]][edge]
    far = nd.distance_transform_edt(a < .5); sh = np.clip((1 - nd.gaussian_filter(k, 2) - .012) * 1.4, 0, .4) * (1 - a) * np.clip((33 - far) / 27, 0, 1)   # тень тает раньше края картинки
    A = a + sh; rgb = (col * a[..., None] + np.array([30, 44, 92]) * sh[..., None]) / np.maximum(A, 1e-3)[..., None]
    res = np.dstack([rgb, A * 255]).round().clip(0, 255).astype('uint8'); ys, xs = np.where(a > .5)
    y0, y1, x0, x1 = max(ys.min() - 6, 0), min(ys.max() + 34, ch), max(xs.min() - 6, 0), min(xs.max() + 34, cw)
    t = Image.fromarray(res[y0:y1, x0:x1], 'RGBA'); f = min(456 / t.width, 344 / t.height); t = t.resize((round(t.width * f), round(t.height * f)), Image.LANCZOS)
    o = Image.new('RGBA', (480, 360)); o.paste(t, ((480 - t.width) // 2, (360 - t.height) // 2)); o.save(f'{out}/{name}.webp', quality=84, method=6)
print('готово', src[-16:])
