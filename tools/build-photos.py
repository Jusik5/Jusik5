"""Скачивает свободные фотографии мест с Wikimedia Commons и создаёт app/js/img-index.js (автор и лицензия).

tools/photos.txt: «id места|путь файла на upload.wikimedia.org|автор|лицензия».
Запуск: python3 tools/build-photos.py. Сервер часто отвечает «слишком много запросов» (429) — скрипт повторяет попытки.
"""
import json, os, subprocess, time

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
out = os.path.join(root, 'app', 'img', 'places')
os.makedirs(out, exist_ok=True)
UA = 'OporaApp/1.5 (free offline reference app for pensioners in Trier)'
# места без собственного фото показывают фото здания, в котором они находятся
ALIAS = {'sozialamt': 'rathaus', 'wbs-amt': 'rathaus', 'wohnnot': 'rathaus', 'bereitschaft': 'mh-mitte', 'igel-saeule': 'igeler',
         'auslaender-kv': 'kv', 'bp-saarburg': 'saarburg-kh'}
meta = {}
for line in open(os.path.join(root, 'tools', 'photos.txt'), encoding='utf8'):
    if '|' not in line:
        continue
    pid, pth, by, lic = line.strip().split('|')
    dst, tmp = os.path.join(out, pid + '.jpg'), os.path.join(out, pid + '.src')
    if not os.path.exists(dst):
        url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/%s/960px-%s' % (pth, pth.rsplit('/', 1)[1])
        for _ in range(25):
            r = subprocess.run(['curl', '-sS', '-o', tmp, '-w', '%{http_code}', '--max-time', '20', '-A', UA, url], capture_output=True, text=True)
            if r.stdout.strip() == '200':
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-vf', 'scale=800:-2', '-q:v', '6', dst], stdin=subprocess.DEVNULL)
                break
            time.sleep(2)
        if os.path.exists(tmp):
            os.unlink(tmp)
    if os.path.exists(dst):
        meta[pid] = {'by': by, 'lic': lic}
    print(pid, 'OK' if pid in meta else 'НЕ СКАЧАНО', flush=True)
for k, v in ALIAS.items():
    if v in meta:
        meta[k] = {'use': v}
with open(os.path.join(root, 'app', 'js', 'img-index.js'), 'w', encoding='utf8') as f:
    f.write('/* Фотографии мест (app/img/places): автор и лицензия, источник — Wikimedia Commons. Создано tools/build-photos.py */\nwindow.PLACE_IMG = '
            + json.dumps(meta, ensure_ascii=False, indent=1) + ';\n')
