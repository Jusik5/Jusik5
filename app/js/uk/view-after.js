/* Создано tools/build-uk.js — не править вручную. */
/* «Что будет после 2028 года»: временная защита, что решено, что обсуждают, как остаться. Данные — data-after.js. */
(function () {
  const { ico, esc } = UI, A = window.AFTER;
  /* раздел: [ключ, название, пояснение, рисунок, поле рисунка] */
  const PARTS = [['ways', 'Як можна залишитися', 'можливості за нинішніми законами', 'signpost', 'y'], ['decided', 'Що вже вирішено', 'закони та строки', 'docs', 'n'], ['discussed', 'Що обговорюють', 'плани й розмови, це ще не закон', 'talk', 's'],
    ['money', 'Гроші, пенсія, лікування', 'що відомо на сьогодні', 'money', 'y'], ['return', 'Повернення в Україну', 'лише за вашим бажанням', 'house', 's'], ['dates', 'Важливі дати', 'від грудня 2026 до липня 2028', 'week', 't'], ['help', 'Хто допоможе безкоштовно', 'консультації й телефони', 'people', 'n']];
  const ST = { law: ['закон', 'law'], decided: ['вирішено', 'law'], plan: ['план, ще не закон', 'plan'], talk: ['поки обговорюють', 'talk'] };
  const GO = { remind: ['Мої нагадування', 'bell'], card: ['Моя картка', 'id-card'], 'dir/help': ['Адреси допомоги поруч', 'map-pin'] };
  const pill = s => ST[s] ? `<span class="af-st ${ST[s][1]}">${ST[s][0]}</span>` : '';
  const tel = t => esc(t).replace(/\+\d[\d -]{8,}\d/g, n => `<a href="tel:${n.replace(/[^\d+]/g, '')}">${n}</a>`);
  const sources = l => l && l.length ? `<p class="after-src">Джерело: ${l.map(s => `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(', ')}</p>` : '';
  const item = x => `<details class="pp-fold" data-after="${esc(x.id)}"><summary><span><b>${esc(x.t).replace(/(Niederlassungs|Migrations|Verbraucher)(?=[a-z])/g, '$1&shy;')}</b>${pill(x.s)}</span><i class="pm" aria-hidden="true"></i></summary><div class="in">
      ${x.x.split(/(?<=[.!?]) (?=[«§]|\p{Lu})/u).reduce((a, s, i) => { if (/^[^ ]+( [^ ]+)?:/.test(s) || i % 2 === 0) a.push(s); else a[a.length - 1] += ' ' + s; return a; }, []).map(s => `<p>${tel(s)}</p>`).join('')}
      ${GO[x.go] ? `<div class="row"><button class="btn soft" data-go="${x.go}">${ico(GO[x.go][1])}${GO[x.go][0]}</button></div>` : ''}<p class="after-src">Дата новини або перевірки: ${esc(x.d || A.updated)}</p>${sources(x.src)}</div></details>`;
  const loc = (d, o) => d.toLocaleDateString('uk-UA', o), until = () => new Date(A.until + 'T12:00:00');
  /** Отдельно месяц в нужной форме: «марта» из «4 марта». */
  const monthOf = d => loc(d, { day: 'numeric', month: 'long' }).replace(/[\d\s.]+/g, '');
  const plural = (n, a, b, c) => n + '\u00a0' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
  /** Сколько осталось: полных месяцев до даты. */
  function left() {
    const e = until(), n = new Date(); let m = (e.getFullYear() - n.getFullYear()) * 12 + e.getMonth() - n.getMonth(); if (n.getDate() > e.getDate()) m--;
    if (m < 1) return e > n ? 'Залишилося менше місяця' : ''; const y = Math.floor(m / 12), r = m % 12;
    return 'Залишилося приблизно <b>' + [y ? plural(y, 'рік', 'роки', 'років') : '', r ? plural(r, 'місяць', 'місяці', 'місяців') : ''].filter(Boolean).join(' і ') + '</b>';
  }
  /** Корешки календаря: по одному на каждый месяц от нынешнего до последнего. */
  function stubs() {
    const e = until(), n = new Date(), k = (e.getFullYear() - n.getFullYear()) * 12 + e.getMonth() - n.getMonth() + 1; if (k < 2) return '';
    return `<div class="pp-stubs" aria-hidden="true">${'<i></i>'.repeat(Math.min(k, 60))}</div><div class="pp-ends"><span>сьогодні</span><span>${loc(e, { month: 'long' })} ${e.getFullYear()}</span></div>`;
  }
  const sheet = () => { const e = until(); return `<section class="cal af-cal"><div class="bind"><span>Тимчасовий захист у Євросоюзі діє до</span></div><div class="page"><div class="date red"><b class="big-n">${e.getDate()}</b><p><span class="mon">${monthOf(e)}</span><span class="mon">${e.getFullYear()} ${window.LANG === 'uk' ? 'року' : 'роки'}</span></p></div>
      ${stubs()}<p class="af-left">${left()}</p></div></section>`; };
  /** Дата из списка: «04.03.2028» — крупное число и месяц, «2027» — только год. */
  const when = s => { const m = /^(\d\d)\.(\d\d)\.(\d{4})$/.exec(s); if (!m) return `<b class="af-n year">${esc(s)}</b><div>`; const d = new Date(+m[3], +m[2] - 1, +m[1], 12); return `<b class="af-n">${+m[1]}</b><div><span class="af-my">${monthOf(d)} ${m[3]}</span>`; };
  const foot = () => `<p class="pp-foot">Перевірено: ${esc(A.updated)}. Закони змінюються. Це не юридична консультація: перед важливим рішенням запитайте безплатного консультанта.</p>`;
  App.views.after = {
    title: p => { const s = PARTS.find(x => x[0] === p); return s ? s[1] : 'Що буде після 2028 року'; },
    back: p => p ? 'after' : 'cat/papers',
    render(el, p) {
      el.classList.add('pp'); const s = PARTS.find(x => x[0] === p);
      if (s) {
        el.innerHTML = (p === 'ways' ? `<p class="pp-lead">${esc(A.note)}</p>` : '') +
          (p === 'dates' ? `<ul class="af-dates pp-sec">${A.dates.map(x => `<li>${when(x.d)}${pill(x.s)}</div><p>${esc(x.x)}</p></li>`).join('')}</ul>` : `<div class="pp-folds">${A[p].map(item).join('')}</div>`) +
          `<button class="btn ghost" data-go="after">${ico('arrow-left')}До всіх тем</button>${foot()}`;
        return;
      }
      el.innerHTML = `<div class="aft"><div>${sheet()}
        <section class="pp-sec pp-tint"><h2>Вирішено</h2><p class="af-big">${esc(A.short[0])}</p>${A.untilT.split(/(?<=[.]) (?=\p{Lu})/u).map(x => `<p>${esc(x)}</p>`).join('')}${sources(A.untilSrc)}</section>
        <section class="pp-sec"><h2>Коротко</h2><ul class="af-short">${A.short.slice(1).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section></div>
        <div><h2 class="pp-h">Що зробити зараз</h2><div class="pp-folds">${A.todo.map(item).join('')}</div>
        <h2 class="pp-h">Докладніше</h2><div class="bands">${PARTS.map(x => `<button class="band" data-go="after/${x[0]}">${ART.pic(x[3], x[4])}<span><b>${x[1]}</b><small>${x[2]}</small></span></button>`).join('')}
          <button class="band" data-go="p24">${ART.pic('card', 's')}<span><b>§ 24: статус і права зараз</b></span></button></div>
        <section class="pp-warn">${ART.pic('phone', 't')}<div><h2>Обережно, шахраї</h2>${A.scam.split(/(?<=[.]) (?=\p{Lu})/u).map(x => `<p>${esc(x)}</p>`).join('')}${sources(A.scamSrc)}</div></section></div></div>${foot()}`;
    },
  };
})();
