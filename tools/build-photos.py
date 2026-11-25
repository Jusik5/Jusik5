"""Скачивает свободные фотографии мест с Wikimedia Commons и создаёт app/js/img-index.js (автор и лицензия).

Список «id места|имя файла на Commons» — в tools/photos.txt. Запуск: python3 tools/build-photos.py
Wikimedia ограничивает частоту запросов, поэтому между запросами стоят паузы.
"""
import json, os, re, subprocess, sys, time, urllib.parse

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
out = os.path.join(root, 'app', 'img', 'places')
os.makedirs(out, exist_ok=True)
UA = 'OporaApp/1.4 (free offline reference app for pensioners in Trier)'
# места без собственного фото показывают фото соседнего здания
ALIAS = {'sozialamt': 'rathaus', 'bereitschaft': 'mh-mitte', 'igel-saeule': 'igeler', 'auslaender-kv': 'kv', 'wbs-amt': 'rathaus', 'wohnnot': 'rathaus', 'solidar': 'rathaus', 'simeonstift': 'porta'}


def curl(url, dest=None):
    for attempt in range(6):
        cmd = ['curl', '-sS', '-L', '--max-time', '60', '-A', UA, '-w', '%{http_code}', '-o', dest or '/dev/stdout', url]
        r = subprocess.run(cmd, capture_output=True, text=not dest)
        text = r.stdout if not dest else r.stdout.decode()
        code = text[-3:]
        if code == '200':
            return text[:-3] if not dest else True
        time.sleep(20 + attempt * 15)
    return None


meta = {}
for line in open(os.path.join(root, 'tools', 'photos.txt'), encoding='utf8'):
    if '|' not in line:
        continue
    pid, fn = line.strip().split('|')
    dst = os.path.join(out, pid + '.jpg')
    api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&titles=' + urllib.parse.quote('File:' + fn)
    raw = curl(api)
    time.sleep(6)
    try:
        ii = next(iter(json.loads(raw)['query']['pages'].values()))['imageinfo'][0]
    except Exception:
        print(pid, 'нет данных'); sys.stdout.flush(); continue
    em = ii.get('extmetadata', {})
    by = re.sub('<[^>]+>', '', em.get('Artist', {}).get('value', '')).strip()[:50] or 'Wikimedia Commons'
    lic = em.get('LicenseShortName', {}).get('value', '')
    if not (os.path.exists(dst) and os.path.getsize(dst) > 5000):
        tmp = dst + '.src'
        if curl(ii['thumburl'], tmp):
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-vf', 'scale=800:-2', '-q:v', '6', dst])
        if os.path.exists(tmp):
            os.unlink(tmp)
        time.sleep(6)
    ok = os.path.exists(dst) and os.path.getsize(dst) > 5000
    print(pid, 'OK' if ok else 'НЕ СКАЧАНО', '|', by, '|', lic); sys.stdout.flush()
    if ok:
        meta[pid] = {'by': by, 'lic': lic, 'file': fn}
for k, v in ALIAS.items():
    if v in meta:
        meta[k] = {'use': v}
with open(os.path.join(root, 'app', 'js', 'img-index.js'), 'w', encoding='utf8') as f:
    f.write('/* Фотографии мест (app/img/places): автор и лицензия, источник — Wikimedia Commons. Создано tools/build-photos.py */\nwindow.PLACE_IMG = ' + json.dumps(meta, ensure_ascii=False, indent=1) + ';\n')
print('фото:', len([m for m in meta.values() if 'by' in m]))
