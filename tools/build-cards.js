// tools/travel/cards.json → app/js/data-cards.js и app/js/uk/data-cards.js (как оформить проездные и скидки)
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'travel/cards.json'), 'utf8'));
// настоящие фото карт: tools/travel/photos.json, снимки лежат в app/img/cards
const F = path.join(__dirname, 'travel/photos.json'), pics = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {}, PH = {};
for (const id in pics) { const x = pics[id]; if (!fs.existsSync(path.join(root, 'app/img/cards', id + '.jpg'))) throw new Error('нет снимка ' + id); PH[id] = [x.ru, x.uk, x.by, x.lic, x.src]; }
for (const k in d) if (Array.isArray(d[k])) d[k].forEach(x => { (x.photo || []).forEach(p => { if (!PH[p]) throw new Error('нет фото ' + p); }); });
for (const l of ['ru', 'uk']) {
  const out = { updated: '25.12.2026' };
  for (const k of ['dticket', 'social', 'senior', 'bahncard', 'disability']) out[k] = (d[k] || []).map(x => {
    const y = { id: k + '-' + x.id, t: x['title_' + l], p: x['price_' + l], p2: x['price2_' + l], who: x['who_' + l], docs: x['docs_' + l], steps: x['steps_' + l], art: x.art, say: x.say_de ? [x.say_de, x['say_' + l]] : '', warn: x['warn_' + l], end: x['cancel_' + l], more: x['more_' + l], ph: x.photo, web: x.web, tel: x.phone, lands: x.lands };
    for (const n in y) if (!y[n] || !y[n].length) delete y[n];
    return y;
  });
  fs.writeFileSync(path.join(root, 'app/js', l === 'uk' ? 'uk' : '', 'data-cards.js'), '/* Как оформить Deutschlandticket, BahnCard, проездные для пожилых и льготы. Источники — tools/travel/cards.json. Собирается: node tools/build-cards.js */\nwindow.CARDS = ' + JSON.stringify(out, null, 1).replace(/(\d) (€|%)/g, '$1\u00a0$2') + ';\nwindow.CARD_PHOTOS = ' + JSON.stringify(PH, null, 1) + ';\n');
}
