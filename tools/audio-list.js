// Собирает все немецкие фразы приложения, которые озвучиваются, и печатает JSON [{h, t}].
// h — хеш FNV-1a текста (тот же, что вычисляет приложение), t — текст.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['data-phrases', 'data-directory', 'data-guides', 'data-termin', 'data-docs', 'data-kur', 'data-docs-more', 'data-city', 'data-p24', 'data-region', 'data-housing', 'data-save', 'data-schein', 'data-auto', 'data-pharm', 'data-rx'])
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../app/js', f + '.js'), 'utf8'), ctx);
const w = ctx.window, set = new Set();
const hash = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };
w.PHRASES.forEach(c => c.list.forEach(p => set.add(p[0])));
w.GLOSSARY.forEach(g => set.add(g[0].split(' / ')[0].replace(/\(.*\)/, '').trim()));
w.NUMBERS.forEach(n => set.add(n[1]));
const steps = l => (l || []).forEach(s => s.say && set.add(s.say));
w.PROCEDURES.forEach(p => steps(p.steps));
w.GUIDES.forEach(g => g.items.forEach(i => steps(i.steps)));
[w.KUR, w.P24, w.CITY, w.LUX, w.HOUSING, w.SAVE, w.AUTO].forEach(v => v && v.sections.forEach(s => steps(s.steps)));
w.PHARM.ask.forEach(p => set.add(p[0])); w.PHARM.groups.forEach(g => g.items.forEach(m => set.add(m[0])));
w.RX.groups.forEach(g => g.items.forEach(m => set.add(m[0]))); steps(w.RX.how);
(w.SOS_SAY || []).forEach(t => set.add(t));
console.log(JSON.stringify([...set].map(t => ({ h: hash(t), t }))));
