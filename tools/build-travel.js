// tools/travel/travel.json → app/js/data-travel.js и app/js/uk/data-travel.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'travel/travel.json'), 'utf8'));
for (const l of ['ru', 'uk']) {
  const out = { updated: '25.12.2026' };
  for (const k of ['tips', 'fares', 'laender', 'rights']) out[k] = d[k].map(x => {
    const y = { id: x.id, t: x['title_' + l], p: l === 'ru' ? x.price : x.price_uk, x: x['text_' + l], web: x.web, tel: x.phone, g: x.g, ph: x.photo };
    for (const n in y) if (!y[n]) delete y[n];
    return y;
  });
  fs.writeFileSync(path.join(root, 'app/js', l === 'uk' ? 'uk' : '', 'data-travel.js'), '/* Поезда и автобусы: билеты, советы, права пассажира. Собрано и перепроверено 25.12.2026, источники — tools/travel/travel.json. Собирается: node tools/build-travel.js */\nwindow.TRAVEL = ' + JSON.stringify(out, null, 1).replace(/(\d) (€|%)/g, '$1\u00a0$2') + ';\n');
}
