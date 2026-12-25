// node tools/build-stations.js <db-stations/data.json> → app/js/stations.js: номера вокзалов для ссылок на bahn.de
const fs = require('fs'), path = require('path');
const d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).filter(s => s.location && /^80\d{5}$/.test(s.id));
const s = d.map(x => [x.id.slice(2), Math.round(x.location.latitude * 1e4), Math.round(x.location.longitude * 1e4), x.name.replace(/[|;]/g, ' ')].join(';')).join('|');
fs.writeFileSync(path.join(__dirname, '../app/js/stations.js'), '/* Вокзалы Германии: номер (без «80»); широта и долгота ×10000; название. Открытые данные Deutsche Bahn (StaDa), лицензия CC BY 4.0, через npm db-stations. */\nwindow.STATIONS = ' + JSON.stringify(s) + ';\n');
console.log('вокзалов', d.length);
