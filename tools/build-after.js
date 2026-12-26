// tools/after/after.json → app/js/data-after.js и app/js/uk/data-after.js (страница «Что будет после 2028 года»)
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'after/after.json'), 'utf8'));
const nb = s => String(s).replace(/(\d) (€|%)/g, '$1\u00a0$2').replace(/§ (\d)/g, '§\u00a0$1');
for (const l of ['ru', 'uk']) {
  /* русские названия источников на украинской странице */
  const SRC_UK = [['Рекомендация Совета ЕС', 'Рекомендація Ради ЄС'], ['Решение Совета ЕС', 'Рішення Ради ЄС'], ['Комитет регионов ЕС', 'Комітет регіонів ЄС'], ['Совет ЕС, документ', 'Рада ЄС, документ'], ['BAMF, памятка', 'BAMF, пам’ятка'], ['экспертный совет', 'експертна рада'], ['письмо землям', 'лист землям'], ['МВД Германии', 'МВС Німеччини'], ['Европейская комиссия', 'Європейська комісія'], ['Предложение Комиссии', 'Пропозиція Комісії'], ['Еврокомиссия, рекомендации', 'Єврокомісія, рекомендації'], ['Директива', 'Директива'], ['Ракурс', 'Ракурс']];
  const src = a => (a || []).map(x => [l === 'uk' ? SRC_UK.reduce((s, r) => s.replace(r[0], r[1]), x.name) : x.name, x.url]), one = x => { const y = { id: x.id, t: nb(x['title_' + l]), x: nb(x['text_' + l]), s: x.status, d: x.date, go: x.go, src: src(x.src) }; for (const k in y) if (!y[k]) delete y[k]; return y; };
  const out = { updated: d.updated, until: d.until.date, untilT: nb(d.until['text_' + l]), untilSrc: src(d.until.src), short: d['short_' + l].split(/(?<=\.) /), note: nb(d['ways_note_' + l]), scam: nb(d['scam_' + l]), scamSrc: src(d.scam_src) };
  for (const k of ['decided', 'discussed', 'ways', 'todo', 'money', 'return', 'help']) out[k] = d[k].map(one);
  out.dates = d.timeline.map(t => ({ d: t.date, s: t.status, x: nb(t['text_' + l]) }));
  fs.writeFileSync(path.join(root, 'app/js', l === 'uk' ? 'uk' : '', 'data-after.js'), '/* Что ждёт украинцев в Германии после временной защиты. Проверено 26.12.2026, источники — tools/after/after.json. Собирается: node tools/build-after.js */\nwindow.AFTER = ' + JSON.stringify(out, null, 1) + ';\n');
}
