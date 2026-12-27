"""Все значки приложения и картинки установщика из одной картинки: python3 tools/build-brand.py (numpy, pillow).
tools/brand/icon.jpg — исходный рисунок: плитка на светлом фоне. X0..Y1 — границы плитки на нём."""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); p = lambda *a: os.path.join(R, *a)
src = Image.open(p('tools/brand/icon.jpg')).convert('RGB'); X0, Y0, X1, Y1 = 315, 303, 1685, 1696
im = np.asarray(src).astype(float); H, W, _ = im.shape; yy, xx = np.mgrid[0:H, 0:W].astype(float); cx, cy = (X0 + X1) / 2, (Y0 + Y1) / 2
sq = lambda half, n=4.6: ((np.abs(xx - cx) / half[0]) ** n + (np.abs(yy - cy) / half[1]) ** n) ** (1 / n)      # 1 на краю плитки
inner = sq(((X1 - X0) / 2, (Y1 - Y0) / 2))
# плитка с прозрачными углами
a = np.clip((.988 - inner) * 170 + .5, 0, 1); tile = Image.fromarray(np.dstack([im, a * 255]).round().astype('uint8'), 'RGBA').crop((X0, Y0, X1, Y1)).resize((1024, 1024), Image.LANCZOS)
# полное поле для «адаптивного» значка Android: фон плитки продолжен наружу гладким переходом
ring = (inner < .93) & (inner > .74) & ~((yy > 1400) & (yy < 1640) & (xx > 620) & (xx < 1380))
u, v = (xx - cx) / 700, (yy - cy) / 700; F = lambda u, v: np.stack([np.ones_like(u), u, v, u * v], -1)
co = np.linalg.lstsq(F(u[ring], v[ring]), im[ring], rcond=None)[0]; half = 1090; g = np.mgrid[-half:half, -half:half].astype(float)
U, V = np.tanh(g[1] / 850) * .95, np.tanh(g[0] / 850) * .95; big = (F(U, V) @ co).clip(0, 255)
oy, ox = int(half - cy), int(half - cx); w = np.clip((.94 - inner) / .16, 0, 1); box = np.maximum(np.abs(xx - cx) - 370, np.abs(yy - 1530) - 95); w = np.maximum(w, np.clip(1 - box / 45, 0, 1))[..., None]; w = w * w * (3 - 2 * w)
ys, xs = slice(max(oy, 0), min(oy + H, 2 * half)), slice(max(ox, 0), min(ox + W, 2 * half)); sy, sx = slice(ys.start - oy, ys.stop - oy), slice(xs.start - ox, xs.stop - ox)
big[ys, xs] = big[ys, xs] * (1 - w[sy, sx]) + im[sy, sx] * w[sy, sx]; field = Image.fromarray(big.round().astype('uint8'))
# для самых мелких размеров — только пара и сердце, без надписи
small = Image.fromarray(big[half - 540:half + 230, half - 385:half + 385].round().astype('uint8')).resize((512, 512), Image.LANCZOS).convert('RGBA')
m = Image.new('L', (1024, 1024)); ImageDraw.Draw(m).rounded_rectangle((0, 0, 1023, 1023), 240, 255); small.putalpha(m.resize((512, 512), Image.LANCZOS))
tile.resize((512, 512), Image.LANCZOS).save(p('app/img/icon.webp'), quality=88); small.resize((192, 192), Image.LANCZOS).save(p('app/img/icon-small.webp'), quality=88)
tile.resize((192, 192), Image.LANCZOS).save(p('app/img/icon-192.png')); tile.resize((512, 512), Image.LANCZOS).save(p('windows/icon.png'))
for d, s in dict(mdpi=48, hdpi=72, xhdpi=96, xxhdpi=144, xxxhdpi=192).items():
    f = f'android/app/src/main/res/mipmap-{d}/'; tile.resize((s, s), Image.LANCZOS).save(p(f + 'ic_launcher.png')); n = s * 108 // 48
    field.resize((n, n), Image.LANCZOS).save(p(f + 'ic_launcher_bg.webp'), quality=92)
logo = Image.open(p('tools/brand/logo.webp')).convert('RGBA')                 # логотип с надписью, фон прозрачный
trim = lambda i: i.crop(i.getchannel('A').point(lambda v: 255 * (v > 9)).getbbox())       # обрезать по видимой части
fit = lambda i, w: i.resize((w, round(w * i.height / i.width)), Image.LANCZOS)
fit(trim(logo), 480).save(p('app/img/logo.webp'), quality=88); fit(trim(logo.crop((0, 0, 1024, 826))), 224).save(p('app/img/mark.webp'), quality=90)
sizes = [16, 24, 32, 48, 64, 128, 256]; L = [(small if s <= 32 else tile).resize((s, s), Image.LANCZOS) for s in sizes]
L[-1].save(p('windows/icon.ico'), sizes=[(s, s) for s in sizes], append_images=L[:-1])
# установщик: боковая картинка 164x314 и шапка 150x57
def font(n, wg):
    f = ImageFont.truetype(p('tools/brand/Commissioner.ttf'), n); f.set_variation_by_axes([wg] + [0] * (len(f.get_variation_axes()) - 1)); return f
def text(im, xy, t, n, wg, an='ma'): ImageDraw.Draw(im).text(xy, t, font=font(n, wg), fill='#22315c', anchor=an, align='center')
side = Image.new('RGB', (164 * 4, 314 * 4), '#eff5fb'); t = logo.resize((760, 760), Image.LANCZOS); side.paste(t, (-52, 130), t); text(side, (328, 960), 'помощник\nпенсионера', 66, 600)
side.resize((164, 314), Image.LANCZOS).save(p('windows/installer-side.bmp'))
hd = Image.new('RGB', (600, 228), '#ffffff'); t = tile.resize((204, 204), Image.LANCZOS); hd.paste(t, (384, 12), t); text(hd, (364, 114), 'Опора', 92, 800, 'rm'); hd.resize((150, 57), Image.LANCZOS).save(p('windows/installer-header.bmp'))
print('значки готовы')
