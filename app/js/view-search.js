/* Поиск по всему приложению: разделы, письма, инструкции, адреса, фразы. */
(function () {
  const { ico, esc } = UI;
  let q = '', index = null;
  /* вид находок → рисунок и поле */
  const DRAW = { 'Разделы': ['signpost', 'y'], 'Готовые письма': ['letters', 'n'], 'Инструкции': ['book', 'y'], 'Аптека': ['pills', 't'], 'Адреса и телефоны': ['phonebook', 's'], 'После 2028 года': ['sheet', 'n'], 'Поездки': ['tram', 's'], 'Фразы на немецком': ['talk', 's'] };
  const ORDER = ['Разделы', 'Адреса и телефоны', 'Готовые письма', 'Инструкции', 'Аптека', 'После 2028 года', 'Поездки', 'Фразы на немецком'];
  const strip = h => String(h || '').replace(/<[^>]+>/g, ' ');

  function build() {
    const out = [], nameOf = r => { const v = App.views[r.split('/')[0]] || {}; return typeof v.title === 'string' ? v.title : ''; }, add = (kind, icon, title, sub, go, text) => out.push({ kind, icon, title, sub, go, hay: (title + ' ' + (sub || '') + ' ' + (text || '')).toLowerCase() });
    (App.SECTIONS || []).forEach(x => x[5].forEach(n => add('Разделы', 'menu', n[1], n[3], n[0], x[1] + ' ' + x[4] + ' ' + nameOf(n[0])))); add('Разделы', 'pen', 'Как заполнять анкеты', 'правила и словарь', 'docs/forms', 'письма анкета'); add('Разделы', 'settings', 'Настройки', 'язык, город, размер букв', 'settings', '');
    (window.TEMPLATES || []).forEach(t => add('Готовые письма', 'notebook-pen', t.n, t.subj, 'docs/' + t.id, t.ru + ' ' + ((window.DOC_MORE || {})[t.id] || {}).what));
    (window.GUIDES || []).forEach(s => s.items.forEach(g => add('Инструкции', g.ic || 'file-text', g.n, s.n, g.id ? 'guides/' + g.id : 'guides', strip(g.html) + ' ' + (g.steps || []).map(x => strip(x.t) + ' ' + (x.say || '')).join(' '))));
    (window.PROCEDURES || []).forEach(g => add('Инструкции', g.ic, g.n, '', 'sos', (g.steps || []).map(x => strip(x.t)).join(' ')));
    [['P24', 'p24'], ['KUR', 'kur'], ['CITY', 'city'], ['LUX', 'lux'], ['BENEFITS', 'benefits'], ['HOUSING', 'housing'], ['SAVE', 'save'], ['AUTO', 'auto'], ['POST', 'post'], ['JOBS', 'jobs'], ['NEWS', 'news'], ['CLUBS', 'clubs']].forEach(([k, r]) => window[k] && window[k].sections.forEach(x => add('Инструкции', x.ic || 'file-text', x.n, (App.views[r] || {}).title, r, strip(x.html) + ' ' + (x.steps || []).map(y => strip(y.t)).join(' '))));
    window.PHARM && window.PHARM.groups.forEach(g => g.items.forEach(m => add('Аптека', 'pill', m[0], strip(m[2]), 'pharm/' + g.id, m[1] + ' ' + g.n + ' ' + strip(m[3]))));
    window.RX && window.RX.groups.forEach(g => g.items.forEach(m => add('Аптека', 'pill', m[0] + ' (по рецепту)', strip(m[2]), 'pharm/' + g.id, m[1] + ' ' + g.n + ' ' + strip(m[3]))));
    (window.SYMPTOMS || []).forEach(s => add('Аптека', 'stethoscope', s.n, 'Что принять и когда к врачу', 'pharm/q=' + s.n, s.kw));
    window.DIRECTORY.cats.forEach(c => c.items.forEach(p => add('Адреса и телефоны', c.ic, p.name, [p.addr, p.phone].filter(Boolean).join(' · '), 'dir/' + c.id + '/' + p.id, [p.note, p.kw, p.tag, c.n].join(' ')) && p.phone && (out[out.length - 1].tel = p.phone)));
    const F = window.AFTER; if (F) { add('После 2028 года', 'flag', 'Что будет после 2028 года', F.short[0], 'after', F.untilT + ' временная защита продление'); ['todo', 'ways', 'decided', 'discussed', 'money', 'return', 'help'].forEach(k => F[k].forEach(x => add('После 2028 года', 'flag', x.t, '', k === 'todo' ? 'after' : 'after/' + k, x.x))); }
    const T = window.TRAVEL || {};
    const K = window.CARDS || {}; ['dticket', 'social', 'senior', 'bahncard', 'disability'].forEach(k => (K[k] || []).forEach(x => add('Поездки', 'ticket', x.t, x.p, 'trip/cards/' + k, (x.who || '') + ' ' + (x.steps || []).join(' '))));
    [['tips', 'save'], ['fares', 'save'], ['laender', 'save'], ['rights', 'help']].forEach(([k, r]) => (T[k] || []).forEach(x => add('Поездки', 'train-front', x.t, x.p, 'trip/' + r, x.x)));
    (window.PHRASES || []).forEach(c => c.list.forEach(p => out.push({ kind: 'Фразы на немецком', icon: 'volume-2', title: p[0], sub: p[1], say: p[0], hay: (p[0] + ' ' + p[1]).toLowerCase() })));
    (window.GLOSSARY || []).forEach(g => out.push({ kind: 'Фразы на немецком', icon: 'volume-2', title: g[0], sub: g[1], say: g[0].split(' / ')[0].replace(/\(.*\)/, '').trim(), hay: (g[0] + ' ' + g[1]).toLowerCase() }));
    return out;
  }
  const shy = s => esc(s).replace(/(ungs|kosten|behinderten)(?=[a-zäöüß]{5})/g, '$1&shy;');
  function results() {
    if (q.length < 2) return `<section class="pp-hero find">${ART.pic('glass', 's')}<div><p>Начните печатать: например,</p><div class="find-ex">${['зубной', 'Miete', 'продлить', 'аптека'].map(w => `<button class="btn ghost" data-act="ex">${w}</button>`).join('')}</div></div></section>`;
    index = index || build();
    const words = q.toLowerCase().split(/\s+/).filter(Boolean), hit = index.filter(x => words.every(w => x.hay.includes(w)));
    if (!hit.length) return `<p class="find-no">Ничего не найдено. Попробуйте другое слово — короче или по-немецки.</p>`;
    const kinds = ORDER.filter(k => hit.some(x => x.kind === k));
    return kinds.map(k => { const list = hit.filter(x => x.kind === k); const a = DRAW[k] || ['sheet', 's']; return `<section class="find-g"><div class="find-h">${ART.pic(a[0], a[1])}<h2>${esc(k)}</h2><span>${list.length}</span></div>${list.slice(0, 8).map(x => `<button class="find-i" ${x.say ? `data-say="${esc(x.say)}"` : `data-go="${x.go}"`}><span><b>${shy(x.title)}</b>${x.sub ? `<small>${shy(x.sub)}</small>` : ''}</span>${ico(x.say ? 'volume-2' : 'chevron-right')}</button>`).join('')}</section>`; }).join('');
  }
  App.views.search = {
    title: 'Поиск', back: 'home',
    render(el) {
      el.innerHTML = `<label class="search">${ico('search')}<input id="sq" type="search" placeholder="Что вы ищете?" value="${esc(q)}" autocomplete="off"></label><div id="sres" >${results()}</div>`;
      el.classList.add('pp');
      setTimeout(() => { const i = document.getElementById('sq'); if (i) { i.focus(); i.setSelectionRange(q.length, q.length); } }, 80);
    },
    onInput(e) { if (e.target.id !== 'sq') return; q = e.target.value.trim(); document.getElementById('sres').innerHTML = results(); },
    actions: { ex(b) { q = b.textContent.trim(); document.getElementById('sq').value = q; document.getElementById('sres').innerHTML = results(); } },
  };
})();
