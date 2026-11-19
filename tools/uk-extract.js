// Печатает JSON-массив всех русских фрагментов из файлов экранов — их нужно перевести в tools/uk-ui.json.
const L = require('./uk-lib'), set = new Set();
for (const f of L.codeFiles) for (const line of L.read(f).split('\n')) {
  if (L.isComment(line)) continue;
  for (const m of line.match(L.RUN) || []) set.add(m.trim());
}
console.log(JSON.stringify([...set], null, 1));
