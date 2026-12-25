// Собирает данные городов и земель для приложения.
// Источники: tools/places/meta.json (названия), tools/places/cities/<id>.json, stations.json (главный вокзал и координаты), tools/places/lands/<id>.json,
// tools/places/cars.json (марки и правила). Эти JSON уже проверены и исправлены (см. tools/places/import.js).
// Результат: app/js/places/index.js, lands.js, cars.js и <город>.js.
const fs = require('fs'), path = require('path');
const T = path.join(__dirname, 'places'), OUT = path.join(__dirname, '../app/js/places');
fs.mkdirSync(OUT, { recursive: true });
const meta = JSON.parse(fs.readFileSync(path.join(T, 'meta.json'), 'utf8'));
const TEST = process.argv.includes('--test');
const read = f => { const d = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; return d && d.unverified && !TEST ? null : d; };
const js = (name, glob, data, head) => fs.writeFileSync(path.join(OUT, name), `/* ${head} Создано tools/build-places.js — не править вручную. */\nwindow.${glob} = ${JSON.stringify(data)};\n`);

const stations = read(path.join(T, 'stations.json')) || {}, transit = {};
const have = [];
for (const c of meta.cities) {
  if (c.id === 'trier') continue;
  const p = read(path.join(T, 'cities', c.id + '.json'));
  if (!p) { fs.rmSync(path.join(OUT, c.id + '.js'), { force: true }); continue; }
  have.push(c.id);
  if (p.ticket && p.ticket.company) transit[c.id] = [p.ticket.company, p.ticket.web || ''];
  const items = (p.items || []).filter(x => x && (x.name || x.label_ru) && (x.phone || x.addr || x.web || x.mail));
  js(c.id + '.js', 'CITY_PACK', { id: c.id, updated: p.updated || '', intro_ru: p.city.intro_ru || '', intro_uk: p.city.intro_uk || '', kreisfrei: p.city.kreisfrei, kreis: p.city.kreis_de || '',
    items, kdu: p.kdu || null, pass: p.pass || null, crisis: p.crisis || null, ticket: p.ticket || null, umwelt: p.umwelt || null }, `Город ${c.de}.`);
}
const lands = {};
for (const id of Object.keys(meta.lands)) { const p = read(path.join(T, 'lands', id + '.json')); if (p) lands[id] = p; }
js('lands.js', 'LAND_PACKS', lands, 'Сведения по федеральным землям.');
const cars = read(path.join(T, 'cars.json'));
js('cars.js', 'CAR_DATA', cars || { brands: [], rules: [] }, 'Марки машин и правила.');
// название перевозчика — без русских пояснений: файл общий для русского и украинского
const plain = t => t && [t[0].replace(/\([^()]*[\u0400-\u04FF][^()]*\)/g, m => (m.match(/[A-Z]{3,}/) ? ', ' + m.match(/[A-Z]{3,}/)[0] : '')).replace(/[\u0400-\u04FF]+/g, '').replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/\s{2,}/g, ' ').trim(), t[1]];
js('index.js', 'PLACES', { lands: meta.lands, cities: meta.cities.map(c => Object.assign({}, c, { pack: c.id === 'trier' || have.includes(c.id) ? 1 : 0, st: stations[c.id] || null, tr: plain(transit[c.id]) || (c.id === 'trier' ? ['VRT / Stadtwerke Trier', 'https://www.vrt-info.de'] : null) })) }, 'Земли и города.');
console.log(`городов с данными: ${have.length}/${meta.cities.length - 1}, земель: ${Object.keys(lands).length}, машины: ${cars ? 'да' : 'нет'}`);
