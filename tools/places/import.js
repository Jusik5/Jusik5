// Переносит результаты исследования (журналы проверки) в tools/places/{cities,lands}/*.json и cars.json,
// применяя исправления и удаления, которые нашли проверяющие.
// Запуск: node tools/places/import.js <папка-журнала> [<папка-журнала> ...]
const fs = require('fs'), path = require('path');
const T = __dirname;
const parseVal = (v, old) => { if (typeof old === 'string') return v; try { return JSON.parse(v); } catch (e) { return v; } };
const toks = p => p.replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean);
function setPath(o, p, v) { const k = toks(p); let x = o; for (let i = 0; i < k.length - 1; i++) { if (x[k[i]] == null) x[k[i]] = /^\d+$/.test(k[i + 1]) ? [] : {}; x = x[k[i]]; } const last = k[k.length - 1]; x[last] = parseVal(v, x[last]); }
function getParent(o, p) { const k = toks(p); let x = o; for (let i = 0; i < k.length - 1; i++) { x = x && x[k[i]]; } return [x, k[k.length - 1]]; }

const res = {}, log = [];
// --test: взять и непроверенные пакеты (только для проверки кода; build-places.js их не включит без --test)
const TEST = process.argv.includes('--test');
for (const dir of process.argv.slice(2).filter(a => a !== '--test')) {
  const started = {};
  for (const line of fs.readFileSync(path.join(dir, 'journal.jsonl'), 'utf8').split('\n')) {
    if (!line.trim()) continue; const e = JSON.parse(line);
    if (e.type === 'started') started[e.key] = e.label;
    if (e.type === 'result' && e.result && started[e.key]) res[started[e.key]] = e.result;
  }
}
const today = new Date().toISOString().slice(0, 10).split('-').reverse().join('.');
fs.mkdirSync(path.join(T, 'cities'), { recursive: true }); fs.mkdirSync(path.join(T, 'lands'), { recursive: true });
/* города */
const LAND_KEYS = /^(bw|by|be|bb|hb|hh|he|mv|ni|nw|rp|sl|sn|st|sh|th|brands1|brands2|carrules)$/;
// черновик, лежащий на диске, проверяли без нового исследования — берём его
for (const l of Object.keys(res)) { const id = l.slice(7), f = path.join(T, 'cities', id + '.json'); if (l.startsWith('verify:') && !l.includes(',') && !LAND_KEYS.test(id) && !(res['city:' + id] || {}).items && fs.existsSync(f)) { const d = JSON.parse(fs.readFileSync(f, 'utf8')); if (d.unverified) { delete d.unverified; res['city:' + id] = d; } } }
for (const label of Object.keys(res).filter(l => l.startsWith('city:'))) {
  const id = label.slice(5), pack = JSON.parse(JSON.stringify(res[label])), v = res['verify:' + id];
  if (!(pack.items || []).length) { log.push(`${id}: пусто — пропущен`); continue; }
  if (!v) { log.push(`${id}: НЕТ ПРОВЕРКИ`); if (!TEST) continue; pack.unverified = true; }
  for (const f of (v && v.fixes) || []) {
    try {
      if (f.index >= 0) { const it = pack.items[f.index]; if (!it) continue; setPath(it, f.field, f.value); }
      else setPath(pack, f.field, f.value);
    } catch (e) { log.push(`${id}: не применено ${f.field}`); }
  }
  const rm = new Set(((v && v.remove) || []).map(r => r.index));
  pack.items = pack.items.filter((_, i) => !rm.has(i));
  // одинаковый вид строк с пределами аренды
  if (pack.kdu && pack.kdu.rows) pack.kdu.rows = pack.kdu.rows.map(r => 'n' in r ? r : { n: r.persons, qm: r.m2 || r.qm || 0, miete: r.eur, nk: 0, heiz: 0 });
  pack.items.forEach(it => { for (const f of ['label_ru', 'note_ru']) if (it[f]) it[f] = it[f].replace(/Оберіг/g, 'Оберег'); });
  pack.updated = today;
  fs.writeFileSync(path.join(T, 'cities', id + '.json'), JSON.stringify(pack, null, 1));
  log.push(`${id}: ${pack.items.length} мест, исправлено ${((v && v.fixes) || []).length}, убрано ${rm.size}`);
}
/* земли и машины */
const packs = {};
for (const l of Object.keys(res)) { const m = /^(land|brand|rules):(.+)$/.exec(l); if (m) packs[m[2]] = JSON.parse(JSON.stringify(res[l])); }
const vers = Object.keys(res).filter(l => l.startsWith('verify:') && l.includes(',') || /^verify:(bw|by|be|bb|hb|hh|he|mv|ni|nw|rp|sl|sn|st|sh|th|brands1|brands2|carrules)$/.test(l));
const checked = new Set();
for (const l of vers) {
  const v = res[l]; l.slice(7).split(',').forEach(k => checked.add(k));
  for (const f of v.fixes || []) { const p = packs[f.key]; if (!p) continue; try { setPath(p, f.path, f.value); } catch (e) { log.push(`${f.key}: не применено ${f.path}`); } }
  const byKey = {};
  for (const r of v.remove || []) (byKey[r.key] = byKey[r.key] || []).push(r.path);
  for (const [k, paths] of Object.entries(byKey)) {
    const p = packs[k]; if (!p) continue;
    // сначала поля, потом элементы массивов — с конца, чтобы номера не сдвигались
    paths.map(pp => [pp, getParent(p, pp)]).sort((a, b) => (Number(b[1][1]) || -1) - (Number(a[1][1]) || -1)).forEach(([pp, [par, key]]) => {
      if (!par) return; if (Array.isArray(par) && /^\d+$/.test(key)) par[Number(key)] = null; else if (typeof par[key] === 'string') par[key] = ''; else delete par[key];
    });
    const sweep = o => { if (Array.isArray(o)) { for (let i = o.length - 1; i >= 0; i--) { if (o[i] === null) o.splice(i, 1); else sweep(o[i]); } } else if (o && typeof o === 'object') Object.values(o).forEach(sweep); };
    sweep(p);
  }
}
for (const [k, p] of Object.entries(packs)) {
  if (!checked.has(k)) log.push(`${k}: НЕТ ПРОВЕРКИ`);
  if (!checked.has(k)) { if (!TEST) continue; p.unverified = true; }
  if (p.land) { p.updated = today; fs.writeFileSync(path.join(T, 'lands', k + '.json'), JSON.stringify(p, null, 1)); log.push(`земля ${k}: ${(p.items || []).length} мест`); }
}
if (packs.brands1 || packs.brands2 || packs.carrules) {
  const cars = { brands: [...((packs.brands1 || {}).brands || []), ...((packs.brands2 || {}).brands || [])], rules: (packs.carrules || {}).rules || [], updated: today };
  fs.writeFileSync(path.join(T, 'cars.json'), JSON.stringify(cars, null, 1));
  log.push(`машины: ${cars.brands.length} марок, ${cars.rules.length} правил`);
}
console.log(log.join('\n'));
