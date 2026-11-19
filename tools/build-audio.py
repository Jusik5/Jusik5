"""Озвучивает немецкие фразы приложения нейросетевым голосом «Thorsten» (модель Piper, лицензия CC0).

Нужно: pip install sherpa-onnx numpy; ffmpeg; распакованная модель vits-piper-de_DE-thorsten-high
(https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models).
Запуск: node tools/audio-list.js > list.json && python3 tools/build-audio.py list.json <папка модели>
Результат: app/audio/<хеш>.mp3 и app/js/audio-index.js
"""
import json, os, subprocess, sys
import numpy as np
import sherpa_onnx

items = json.load(open(sys.argv[1], encoding="utf8"))
model_dir = sys.argv[2]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app")
out = os.path.join(root, "audio")
os.makedirs(out, exist_ok=True)

cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
    vits=sherpa_onnx.OfflineTtsVitsModelConfig(
        model=os.path.join(model_dir, "de_DE-thorsten-high.onnx"),
        tokens=os.path.join(model_dir, "tokens.txt"),
        data_dir=os.path.join(model_dir, "espeak-ng-data")),
    num_threads=4))
tts = sherpa_onnx.OfflineTts(cfg)

keep = set()
for i, it in enumerate(items):
    name = it["h"] + ".mp3"
    keep.add(name)
    dst = os.path.join(out, name)
    if os.path.exists(dst):
        continue
    text = it["t"].replace("…", ",").replace("[", "").replace("]", "")
    audio = tts.generate(text, sid=0, speed=0.88)  # чуть медленнее обычной речи
    pcm = np.asarray(audio.samples, dtype=np.float32).tobytes()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(audio.sample_rate), "-ac", "1", "-i", "pipe:0",
                    "-af", "apad=pad_dur=0.15", "-ac", "1", "-b:a", "48k", dst], input=pcm, check=True)
    print(f"{i + 1}/{len(items)} {it['t'][:60]}")

for f in os.listdir(out):  # удалить озвучку фраз, которых больше нет
    if f not in keep:
        os.unlink(os.path.join(out, f))
with open(os.path.join(root, "js", "audio-index.js"), "w", encoding="utf8") as f:
    f.write("/* Список готовых звуковых файлов (app/audio). Создан tools/build-audio.py */\nwindow.AUDIO = "
            + json.dumps(sorted(n[:-4] for n in keep)) + ";\n")
print("файлов:", len(keep))
