// Создаёт из app/img/icon.svg все значки и картинки установщика.
// Запуск: node tools/build-brand.js (нужны playwright и Python с Pillow для .ico и .bmp — см. конец файла)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), svg = fs.readFileSync(path.join(root, 'app/img/icon.svg'), 'utf8');
// эмблема без фона — для «адаптивного» значка Android (фон задаётся отдельно)
const emblem = svg.replace(/<rect width="512" height="512" rx="116"[^>]*\/>/g, '');
const res = path.join(root, 'android/app/src/main/res');
(async () => {
  const b = await chromium.launch();
  const shot = async (html, w, h, file, transparent = true) => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(`<style>html,body{margin:0;${transparent ? '' : 'background:#fff;'}}svg{display:block}</style>${html}`);
    await p.screenshot({ path: file, omitBackground: transparent }); await p.close();
  };
  const sq = s => `<div style="width:${s}px;height:${s}px">${svg}</div>`;
  await shot(sq(512), 512, 512, path.join(root, 'windows/icon.png'));
  await shot(sq(192), 192, 192, path.join(root, 'app/img/icon-192.png'));
  for (const [d, s] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
    await shot(sq(s), s, s, `${res}/mipmap-${d}/ic_launcher.png`);
    const f = s * 108 / 48; // передний слой адаптивного значка: 108dp, эмблема в безопасной зоне
    await shot(`<div style="width:${f}px;height:${f}px;display:grid;place-items:center"><div style="width:${f * 0.6}px">${emblem}</div></div>`, f, f, `${res}/mipmap-${d}/ic_launcher_fg.png`);
  }
  const grad = 'background:linear-gradient(160deg,#22a094,#0f6f69 55%,#083f3c)';
  // боковая картинка окна установщика 164×314 и шапка 150×57
  await shot(`<div style="width:164px;height:314px;${grad};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:Georgia,serif;color:#fff">
    <div style="width:104px">${svg}</div><div style="font-size:30px;font-weight:bold">Опора</div>
    <div style="font:12px/1.35 Arial,sans-serif;opacity:.9;text-align:center;padding:0 12px">помощник пенсионера<br>в Трире</div></div>`, 164, 314, path.join(root, 'windows/installer-side.png'), false);
  await shot(`<div style="width:150px;height:57px;background:#fff;display:flex;align-items:center;justify-content:flex-end;gap:8px;padding-right:8px;box-sizing:border-box;font:bold 20px Georgia,serif;color:#0f5e5a">Опора<div style="width:44px">${svg}</div></div>`, 150, 57, path.join(root, 'windows/installer-header.png'), false);
  await b.close();
  console.log('значки готовы');
})();

// После этого скрипта: значок .ico и картинки .bmp для установщика делает Pillow:
//   python3 -c "from PIL import Image; im=Image.open('windows/icon.png').convert('RGBA'); im.save('windows/icon.ico', sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])"
//   и сохранить windows/installer-side.png, installer-header.png как 24-битные .bmp
