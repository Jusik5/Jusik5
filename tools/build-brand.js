// Создаёт из app/img/icon.svg все значки и картинки установщика.
// Запуск: node tools/build-brand.js (нужны playwright и Python с Pillow для .ico и .bmp — см. конец файла)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), svg = fs.readFileSync(path.join(root, 'app/img/icon.svg'), 'utf8');
// эмблема без фона — для «адаптивного» значка Android (фон задаётся отдельно)
const emblem = svg.replace(/<rect width="512" height="512"[^>]*\/>/, '');
// шрифт приложения — внутрь страницы, чтобы картинки не зависели от шрифтов компьютера
const face = path.join(root, 'app/fonts/commissioner-cyrillic.woff2');
const font = `@font-face{font-family:Commissioner;font-weight:100 900;src:url(data:font/woff2;base64,${fs.readFileSync(face).toString('base64')}) format('woff2')}`;
const bold = "font-family:Commissioner,Arial,sans-serif;font-weight:800;font-variation-settings:'FLAR' 100,'VOLM' 100";
const res = path.join(root, 'android/app/src/main/res');
(async () => {
  const b = await chromium.launch();
  const shot = async (html, w, h, file, transparent = true) => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.setContent(`<style>${font}html,body{margin:0;${transparent ? '' : 'background:#fff;'}}svg{display:block}</style>${html}`);
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: file, omitBackground: transparent }); await p.close();
  };
  const sq = s => `<div style="width:${s}px;height:${s}px">${svg}</div>`;
  await shot(sq(512), 512, 512, path.join(root, 'windows/icon.png'));
  await shot(sq(192), 192, 192, path.join(root, 'app/img/icon-192.png'));
  for (const [d, s] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
    await shot(sq(s), s, s, `${res}/mipmap-${d}/ic_launcher.png`);
    const f = s * 108 / 48; // передний слой адаптивного значка: 108dp, эмблема в безопасной зоне
    await shot(`<div style="width:${f}px;height:${f}px;display:grid;place-items:center"><div style="width:${f * 0.61}px">${emblem}</div></div>`, f, f, `${res}/mipmap-${d}/ic_launcher_fg.png`);
  }
  // зубчатый край отрывного листка: снизу у синего поля, голубым по белому
  const teeth = w => `<svg width="${w}" height="9" style="margin-top:-1px"><path fill="#17264f" d="M0 0h${w}v2${Array.from({ length: Math.ceil(w / 8) }, (_, i) => `L${w - i * 8 - 4} 8L${w - i * 8 - 8} 2`).join('')}z"/></svg>`;
  // боковая картинка окна установщика 164×314 и шапка 150×57
  await shot(`<div style="width:164px;height:314px;background:#fff;color:#17264f;text-align:center">
    <div style="height:176px;background:#17264f;display:grid;place-items:center"><div style="width:138px">${emblem}</div></div>${teeth(164)}
    <div style="${bold};font-size:36px;line-height:1;margin-top:20px">Опора</div>
    <div style="font:600 16px/1.25 Commissioner,Arial,sans-serif;margin-top:10px">помощник<br>пенсионера</div></div>`, 164, 314, path.join(root, 'windows/installer-side.png'), false);
  await shot(`<div style="width:150px;height:57px;background:#fff;display:flex;align-items:center;justify-content:flex-end;gap:10px;box-sizing:border-box;${bold};font-size:22px;color:#17264f">Опора<div style="width:57px">${svg}</div></div>`, 150, 57, path.join(root, 'windows/installer-header.png'), false);
  await b.close();
  console.log('значки готовы');
})();

// После этого скрипта: значок .ico и картинки .bmp для установщика делает Pillow:
//   python3 -c "from PIL import Image; im=Image.open('windows/icon.png').convert('RGBA'); im.save('windows/icon.ico', sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])"
//   и сохранить windows/installer-side.png, installer-header.png как 24-битные .bmp
