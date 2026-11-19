// Создаёт украинские версии экранов (app/js/uk/*.js) из русских исходников по словарю tools/uk-ui.json.
// Запуск: node tools/build-uk.js — после любого изменения файлов store, ui, view-*, app.
const fs = require('fs'), path = require('path'), L = require('./uk-lib');
const load = f => fs.existsSync(path.join(__dirname, f)) ? JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')) : {};
// uk-ui.json — основной словарь; uk-ui-extra.json — дополнения для новых экранов.
const dict = Object.assign({}, load('uk-ui.json'), load('uk-ui-extra.json'));
const out = path.join(L.dir, 'uk'), missing = new Set();
fs.mkdirSync(out, { recursive: true });
for (const f of L.codeFiles) {
  const text = L.read(f).split('\n').map(line => L.isComment(line) ? line : line.replace(L.RUN, m => {
    const key = m.trim();
    if (!(key in dict)) { missing.add(key); return m; }
    return m.replace(key, () => dict[key]);
  })).join('\n').replace(/'ru-RU'/g, "'uk-UA'");
  fs.writeFileSync(path.join(out, f + '.js'), '/* Создано tools/build-uk.js — не править вручную. */\n' + text);
}
if (missing.size) { console.error('Нет перевода для ' + missing.size + ' фрагментов:\n' + [...missing].join('\n')); process.exit(1); }
console.log('Готово: ' + L.codeFiles.length + ' файлов в app/js/uk');
