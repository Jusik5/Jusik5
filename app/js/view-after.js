/* «Что будет после 2028 года»: временная защита, что решено, что обсуждают, как остаться. Данные — data-after.js. */
(function () {
  const { ico, esc } = UI, A = window.AFTER;
  const PARTS = [['ways', 'Как можно остаться', 'возможности по нынешним законам', 'flag'], ['decided', 'Что уже решено', 'законы и сроки', 'circle-check'], ['discussed', 'Что обсуждают', 'планы и разговоры, это ещё не закон', 'message-circle'],
    ['money', 'Деньги, пенсия, лечение', 'что известно на сегодня', 'wallet'], ['return', 'Возвращение в Украину', 'только по вашему желанию', 'house'], ['dates', 'Важные даты', 'от декабря 2026 до июля 2028', 'calendar'], ['help', 'Кто поможет бесплатно', 'консультации и телефоны', 'life-buoy']];
  const ST = { law: ['закон', 'green'], decided: ['решено', 'green'], plan: ['план, ещё не закон', 'amber'], talk: ['пока обсуждают', ''] };
  const GO = { remind: ['Мои напоминания', 'bell'], card: ['Моя карточка', 'id-card'], 'dir/help': ['Адреса помощи рядом', 'map-pin'] };
  const pill = s => ST[s] ? `<span class="pill ${ST[s][1]}">${ST[s][0]}</span>` : '';
  const tel = t => esc(t).replace(/\+\d[\d -]{8,}\d/g, n => `<a href="tel:${n.replace(/[^\d+]/g, '')}">${n}</a>`);
  const sources = l => l && l.length ? `<p class="small muted after-src">Источник: ${l.map(s => `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(', ')}</p>` : '';
  const item = x => `<details class="acc" data-after="${esc(x.id)}"><summary><span>${esc(x.t)}${x.s ? '<br>' + pill(x.s) : ''}</span><span class="chev">${ico('chevron-down')}</span></summary><div class="in">
      ${x.x.split(/(?<=[.!?]) (?=[«§]|\p{Lu})/u).reduce((a, s, i) => { if (/^[^ ]+( [^ ]+)?:/.test(s) || i % 2 === 0) a.push(s); else a[a.length - 1] += ' ' + s; return a; }, []).map(s => `<p>${tel(s)}</p>`).join('')}
      ${GO[x.go] ? `<div class="row"><button class="btn soft" data-go="${x.go}">${ico(GO[x.go][1])}${GO[x.go][0]}</button></div>` : ''}<p class="small muted">Дата новости или проверки: ${esc(x.d || A.updated)}</p>${sources(x.src)}</div></details>`;
  const day = iso => new Date(iso + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  const plural = (n, a, b, c) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
  /** Сколько осталось: полных месяцев до даты. */
  function left() {
    const e = new Date(A.until + 'T12:00:00'), n = new Date(); let m = (e.getFullYear() - n.getFullYear()) * 12 + e.getMonth() - n.getMonth(); if (n.getDate() > e.getDate()) m--;
    if (m < 1) return e > n ? 'Осталось меньше месяца' : ''; const y = Math.floor(m / 12), r = m % 12;
    return 'Осталось примерно ' + [y ? plural(y, 'год', 'года', 'лет') : '', r ? plural(r, 'месяц', 'месяца', 'месяцев') : ''].filter(Boolean).join(' и ');
  }
  const foot = () => `<p class="muted small">Проверено: ${esc(A.updated)}. Законы меняются. Это не юридическая консультация: перед важным решением спросите бесплатного консультанта.</p>`;
  App.views.after = {
    title: p => { const s = PARTS.find(x => x[0] === p); return s ? s[1] : 'Что будет после 2028 года'; },
    back: p => p ? 'after' : 'cat/papers',
    render(el, p) {
      el.classList.add('stack'); const s = PARTS.find(x => x[0] === p);
      if (s) {
        el.innerHTML = (p === 'ways' ? `<div class="note">${ico('info')}<div>${esc(A.note)}</div></div>` : '') +
          `<div class="card">${p === 'dates' ? `<ul class="after-dates">${A.dates.map(x => `<li><b>${esc(x.d)}</b>${pill(x.s)}<span>${esc(x.x)}</span></li>`).join('')}</ul>` : A[p].map(item).join('')}</div><button class="btn ghost" data-go="after">${ico('arrow-left')}Ко всем темам</button>${foot()}`;
        return;
      }
      el.innerHTML = `<div class="after-top"><span>Временная защита в Евросоюзе действует до</span><b>${day(A.until)}</b><span>${left()}</span></div>
        <div class="card"><h2>Коротко</h2><ul class="after-short">${A.short.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p>${esc(A.untilT)}</p>${sources(A.untilSrc)}</div>
        <div class="card"><h2>Что сделать сейчас</h2>${A.todo.map(item).join('')}</div>
        <div class="card"><h2>Подробнее</h2><div class="list">${PARTS.map(x => `<button class="item big" data-go="after/${x[0]}"><span class="badge-ico">${ico(x[3])}</span><span class="body"><b>${x[1]}</b><span>${x[2]}</span></span>${ico('chevron-right')}</button>`).join('')}</div></div>
        <div class="note warn">${ico('triangle-alert')}<div><b>Осторожно, мошенники</b><br>${esc(A.scam)}${sources(A.scamSrc)}</div></div>
        <button class="btn soft" data-go="p24">${ico('flag')}§ 24: статус и права сейчас</button>${foot()}`;
    },
  };
})();
