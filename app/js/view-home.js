/* Главная и календарь встреч (Termine). */
(function () {
  const { ico, esc, eur, fmtDate } = UI;

  const upcoming = () => Store.s.events.filter(e => e.date >= Store.today()).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  const eventRow = e => {
    const d = Math.round((new Date(e.date + 'T12:00') - new Date(Store.today() + 'T12:00')) / 864e5);
    return `<button class="item" data-act="edit-event" data-id="${e.id}"><span class="badge-ico amber">${ico('calendar')}</span>
      <span class="body"><b>${esc(e.title)}</b><span>${fmtDate(e.date, { weekday: 'short', day: 'numeric', month: 'long' })}${e.time ? ', ' + esc(e.time) : ''}${e.place ? ' · ' + esc(e.place) : ''}</span></span>
      ${d === 0 ? '<span class="pill red">сегодня</span>' : d === 1 ? '<span class="pill amber">завтра</span>' : d > 1 && d < 8 ? `<span class="pill">через ${d} дн.</span>` : ''}</button>`;
  };
  /* Готовые списки «что взять с собой»: по-русски и как это называется по-немецки. */
  const BRING = [
    ['', '— выберите, куда идёте —', ''],
    ['arzt', 'К врачу', 'Карта кассы или талон Sozialamt — Gesundheitskarte / Behandlungsschein\nНаправление, если есть — Überweisung\nСписок лекарств с дозами — Medikamentenplan\nСтарые выписки и снимки — Arztbriefe, Befunde\nОчки, слуховой аппарат\nЗаписка с вопросами к врачу'],
    ['klinik', 'В больницу', 'Направление в больницу — Einweisung\nКарта кассы или талон — Gesundheitskarte / Behandlungsschein\nПаспорт или карточка § 24 — Ausweis\nСписок лекарств и сами лекарства на 2 дня — Medikamentenplan\nВыписки, результаты анализов — Befunde\nТапочки, халат, зарядка для телефона\nТелефон близкого человека'],
    ['soz', 'В Sozialamt', 'Паспорт или карточка § 24 — Ausweis, Aufenthaltstitel\nПисьмо-приглашение — Einladung\nПоследнее решение о пособии — Bescheid\nВыписки со счёта за 3 месяца — Kontoauszüge\nДоговор аренды и счёт за коммунальные — Mietvertrag, Nebenkostenabrechnung\nСправка о пенсии — Rentenbescheid'],
    ['abh', 'В Ausländerbehörde', 'Паспорт — Reisepass\nКарточка § 24 или справка — Aufenthaltstitel, Fiktionsbescheinigung\nБиометрическое фото — biometrisches Passfoto\nСправка о регистрации — Meldebescheinigung\nРешение о пособии — Bescheid\nПисьмо-приглашение — Einladung\nДеньги или карта для сбора'],
    ['kasse', 'В Krankenkasse', 'Карта кассы — Gesundheitskarte\nПаспорт или карточка § 24 — Ausweis\nРешение о пособии — Bescheid (для освобождения от доплат)\nЧеки из аптеки и от врачей — Quittungen\nФото для новой карты — Lichtbild'],
    ['bank', 'В банк или на почту', 'Паспорт или карточка § 24 — Ausweis\nБанковская карта — Bankkarte\nСправка о регистрации — Meldebescheinigung\nПисьмо, из-за которого идёте — Schreiben'],
    ['wohn', 'Смотреть квартиру', 'Паспорт или карточка § 24 — Ausweis\nРешение о пособии — Bescheid\nСправка, что нет долгов по аренде — Mietschuldenfreiheitsbescheinigung\nБланк для хозяина: цены для Sozialamt — Mietangebot\nТелефон, чтобы сфотографировать квартиру'],
  ];
  const eventForm = (e, date) => UI.form({
    title: e ? 'Изменить запись' : 'Новая встреча (Termin)', values: e || { date: date || '' }, draftKey: e ? null : 'event',
    fields: [
      { k: 'title', label: 'Что', required: true, autofocus: true, placeholder: 'например: Hausarzt, Sozialamt' },
      { k: 'date', label: 'Дата', type: 'date', required: true }, { k: 'time', label: 'Время', type: 'time' },
      { k: 'place', label: 'Где', placeholder: 'адрес или кабинет' },
      { k: 'kind', label: 'Готовый список «что взять с собой»', type: 'select', options: BRING.map(b => [b[0], b[1]]), onPick: (k, cur) => { const b = BRING.find(x => x[0] === k); if (!b || !b[2]) return {}; const old = (cur('note') || '').trim();
        return { note: !old || BRING.some(x => x[2] === old) ? b[2] : old.includes(b[2]) ? old : old + '\n' + b[2] }; } },
      { k: 'note', label: 'Что взять с собой', type: 'textarea', placeholder: 'паспорт, Versichertenkarte, письмо…' },
    ],
    onSave(v) { Store.upsert('events', v); App.refresh(); UI.toast('Записано: ' + fmtDate(v.date) + (v.time ? ', ' + v.time : '')); },
    onDelete: e ? v => { Store.remove('events', v.id); App.refresh(); } : null,
  });
  const evActions = { contact: () => contactForm(), 'add-event': el => eventForm(null, el && el.dataset.date), 'edit-event': el => eventForm(Store.s.events.find(x => x.id === el.dataset.id)) };

  /** «Первые шаги»: короткий список, пока человек не настроил главное. */
  function firstSteps() {
    const p = Store.s.profile, steps = [
      [!!(p.name && p.address), 'Вписать имя и адрес', 'card', 'для писем и вызова скорой'],
      [!!p.contactPhone, 'Вписать телефон близкого', '@contact', 'появится кнопка быстрого звонка'],
      [App.remindReady(), 'Ответить на вопросы о себе', 'remind/setup', 'приложение напомнит о сроках'],
      [Store.s.tx.length > 0 || Store.s.recurring.length > 0, 'Записать пенсию и пособие', 'money', 'увидите, сколько можно тратить'],
    ], done = steps.filter(x => x[0]).length;
    if (done === steps.length || Store.s.settings.stepsHidden) return '';
    return `<div class="card steps-card"><div class="row" style="flex-wrap:nowrap"><h2 style="flex:1;margin:0">Первые шаги</h2><span class="pill">${done} из ${steps.length}</span><button class="btn ghost icon sm" data-act="hide-steps" aria-label="Скрыть">${ico('x')}</button></div>
      <div class="bar" style="margin:.7rem 0 .3rem"><i style="width:${done / steps.length * 100}%"></i></div>
      <div class="list">${steps.map(x => `<button class="item ${x[0] ? 'done' : ''}" ${x[2] === '@contact' ? 'data-act="contact"' : `data-go="${x[2]}"`}><span class="check ${x[0] ? 'on' : ''}">${ico('check')}</span><span class="body"><b>${x[1]}</b><span>${x[3]}</span></span>${x[0] ? '' : ico('chevron-right')}</button>`).join('')}</div></div>`;
  }

  /** Письмо начато, но не распечатано и не отправлено — предложить продолжить (две недели). */
  function draftBlock() {
    const d = Store.s.docs || {}, l = d._last, t = l && (window.TEMPLATES || []).find(x => x.id === l.id);
    if (!t || Date.now() - l.at > 14 * 864e5) return '';
    return `<div class="card" style="border-color:var(--accent)"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="badge-ico amber">${ico('notebook-pen')}</span>
      <div style="flex:1;min-width:0"><b>Вы начали письмо и не закончили</b><div class="muted">${esc(t.n)}</div></div></div>
      <div class="row" style="margin-top:.7rem"><button class="btn" data-go="docs/${t.id}">${ico('pencil')}Продолжить письмо</button><button class="btn ghost" data-act="drop-draft">Убрать</button></div></div>`;
  }

  /* ---------- отрывной календарь ---------- */
  let day = 0;
  const addD = n => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12); };
  const fmt = (d, o) => d.toLocaleDateString('ru-RU', o);
  const inDays = n => n <= 0 ? 'сегодня' : n === 1 ? 'завтра' : 'через ' + n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'день' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'дня' : 'дней');
  const urgent = () => App.remindReady() ? App.reminders().filter(r => r.lvl === 'over' || r.lvl === 'now' || r.lvl === 'soon') : [];
  /** Что сказать о дне: праздник, воскресенье, короткий день. */
  function dayNote(d) {
    const h = window.HOLIDAY(d, window.PLACE.land);
    if (h) return `<b>${esc(h.n)}.</b> ${h.some ? 'Во многих местах праздник, магазины закрыты.' : 'Магазины закрыты.'}`;
    if (d.getDay() === 0) return '<b>Воскресенье.</b> Почти все магазины закрыты.';
    if (d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 31)) return '<b>Короткий день.</b> Магазины закроются раньше.';
    return window.HOLIDAY(addD(day + 1), window.PLACE.land) ? '<b>Завтра праздник.</b> Купите продукты сегодня.' : '';
  }
  /** Листок календаря: число, что за день, встречи и срочные дела. */
  function sheet() {
    const d = addD(day), iso = Store.ymd(d), red = window.HOLIDAY(d, window.PLACE.land) || d.getDay() % 6 === 0, today = Store.today(), todays = upcoming().filter(e => e.date === today);
    const ev = e => `<button class="next" data-act="edit-event" data-id="${e.id}"><span><b>${day || e.date === today ? esc(e.time || '') + (e.time ? ' ' : '') + esc(e.title) : UI.cap(fmt(new Date(e.date + 'T12:00'), { weekday: 'long' })) + (e.time ? ', ' + esc(e.time) : '')}</b>${day || e.date === today ? esc(e.place || '') : esc(e.title)}</span>${day ? '' : `<i>${inDays(Math.round((new Date(e.date + 'T12:00') - addD(0)) / 864e5))}</i>`}</button>`;
    const rem = r => `<button class="next" data-go="${r.tpl ? 'docs/' + r.tpl : r.go || 'remind'}"><span><b>${esc(r.title)}</b>${r.due ? 'до ' + fmtDate(r.due) : 'сделать сейчас'}</span>${r.lvl === 'soon' ? '' : '<i class="hot">срочно</i>'}</button>`;
    const evs = day ? Store.s.events.filter(e => e.date === iso).sort((a, b) => (a.time || '').localeCompare(b.time || '')) : todays.length > 1 ? todays : upcoming().slice(0, 2);
    const list = urgent(), rems = day ? App.remindReady() ? App.reminders().filter(r => r.due === iso) : [] : list.slice(0, 2), note = dayNote(d);
    const parts = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).formatToParts(d);
    return `<div class="date ${red ? 'red' : ''}"><b class="big-n">${d.getDate()}</b><p><span class="mon">${(parts.find(x => x.type === 'month') || {}).value}</span><span class="wd">${fmt(d, { weekday: 'long' })}</span></p></div>
      ${note ? `<p class="day-note">${note}</p>` : ''}${evs.map(ev).join('')}${rems.map(rem).join('')}
      ${!day && list.length > 2 ? `<button class="next more" data-go="remind"><span><b>Все срочные дела: ${list.length}</b></span></button>` : ''}
      ${!evs.length && !rems.length ? `<p class="day-note">Встреч и срочных дел нет.</p>` : ''}
      ${day ? `<button class="next more" data-act="add-event" data-date="${iso}"><span><b>Записать встречу на этот день</b></span></button>` : ''}
      <div class="flip">${day > 1 ? `<button data-act="day" data-n="${day - 1}">Раньше</button>` : ''}${day ? '<button data-act="day" data-n="0">Сегодня</button>' : '<button data-act="add-event">Записать встречу</button>'}<button class="fwd" data-act="day" data-n="${day + 1}">${day ? 'Позже' : 'Завтра'}</button></div>`;
  }
  /** Месяц целиком — только на широком экране. */
  function month() {
    const now = new Date(), y = now.getFullYear(), m = now.getMonth(), n = new Date(y, m + 1, 0).getDate(), first = (new Date(y, m, 1).getDay() + 6) % 7, has = new Set(Store.s.events.map(e => e.date));
    let s = ''; for (let i = 0; i < 7; i++) s += `<i>${fmt(new Date(2024, 0, 1 + i), { weekday: 'short' })}</i>`;
    s += '<span></span>'.repeat(first);
    for (let i = 1; i <= n; i++) { const d = new Date(y, m, i, 12); s += `<button data-act="day" data-n="${i - now.getDate()}" class="${d.getDay() % 6 === 0 || window.HOLIDAY(d, window.PLACE.land) ? 'h' : ''} ${i === now.getDate() ? 'now' : ''} ${has.has(Store.ymd(d)) ? 'ev' : ''}" ${i < now.getDate() ? 'disabled' : ''}>${i}</button>`; }
    return `<div class="month">${s}</div>`;
  }
  /** Отметить в месяце открытый листок. */
  const mark = () => document.querySelectorAll('.month button').forEach(b => { const on = +b.dataset.n === day; b.classList.toggle('sel', on && day > 0); if (on) b.setAttribute('aria-current', 'date'); else b.removeAttribute('aria-current'); });
  /* Приложение осталось открытым до следующего дня — показать новый листок. */
  let drawnFor = '';
  const newDay = () => { if (!document.hidden && drawnFor && drawnFor !== Store.today() && document.getElementById('day-page') && !document.querySelector('.overlay:not(.out)')) { day = 0; App.refresh(); } };
  document.addEventListener('visibilitychange', newDay); window.addEventListener('focus', newDay); setInterval(newDay, 60000);
  /** Телефон близкого: короткая анкета из двух строк. */
  const contactForm = () => { const p = Store.s.profile; UI.form({
    title: 'Кому звонить', values: { contactName: p.contactName || '', contactPhone: p.contactPhone || '' },
    fields: [{ k: 'contactName', label: 'Имя', placeholder: 'сын Иван', autofocus: true }, { k: 'contactPhone', label: 'Номер телефона', type: 'tel', required: true, placeholder: '+49 …' }],
    onSave(v) { Object.assign(p, v); Store.save(); App.refresh(); UI.toast('Готово. Кнопка звонка теперь на главном экране.'); } }); };
  /** Перелистнуть: старый листок отрывается, под ним — новый. */
  function flip(n) {
    const p = document.getElementById('day-page'); if (!p) return; const old = p.cloneNode(true), fwd = n > day; day = Math.max(0, n); const had = p.contains(document.activeElement); p.innerHTML = sheet(); mark(); if (had) { const f = p.querySelector('.flip .fwd'); if (f) f.focus({ preventScroll: true }); } p.classList.remove('in-back'); if (!fwd) { void p.offsetWidth; p.classList.add('in-back'); }
    if (!fwd || !Store.s.settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    old.removeAttribute('id'); old.className = 'page torn'; old.setAttribute('aria-hidden', 'true'); old.inert = true; p.parentNode.appendChild(old); setTimeout(() => old.remove(), 480);
  }

  /** Главная: сегодняшний листок календаря и доска с рисунками. */
  function calendarHome(el) {
    const p = Store.s.profile, tile = (r, k, g, t) => `<button class="tile-pic" data-go="${r}">${ART.pic(k, g)}<b>${t}</b></button>`; drawnFor = Store.today();
    const often = [['brief', 'glass', 's', 'Пришло письмо'], ['guides/termin', 'clock', 'y', 'Запись к врачу'], ['pharm', 'pills', 't', 'Что беспокоит?'], ['scan', 'receipt', 'n', 'Записать чек'], ['trip', 'ticket', 'y', 'Поезд и автобус'], ['events', 'week', 's', 'Мои встречи']];
    const extra = [App.updateBanner ? App.updateBanner() : '', draftBlock(), firstSteps()].filter(Boolean).join('');
    el.innerHTML = `<div class="home"><section class="cal" aria-label="Сегодня"><div class="bind"><span class="mark"><svg viewBox="0 0 120 90" aria-hidden="true">${ART.A.porta}</svg>Опора</span>${App.fontButton()}</div><div class="page" id="day-page">${sheet()}</div>${month()}</section>
      <nav class="board" aria-label="Главное">
        <button class="say-hero" data-go="talk"><b>Переводчик</b><small>Скажите — телефон переведёт на немецкий и обратно</small>${ART.pic('talk', 'h')}<i>${ico('mic')}Начать разговор</i></button>
        ${p.contactPhone ? `<a class="tile-pic wide" href="${UI.telHref(p.contactPhone)}">${ART.pic('phone', 's')}<b>Позвонить: ${esc(p.contactName || p.contactPhone)}</b></a>` : `<button class="tile-pic wide" data-act="contact">${ART.pic('phone', 's')}<span><b>Позвонить близкому</b><small>впишите номер один раз</small></span></button>`}
        ${tile('cat/papers', 'letters', 'n', 'Письма')}${tile('cat/health', 'health', 's', 'Здоровье')}${tile('cat/money', 'money', 's', 'Деньги')}${tile('cat/town', 'tram', 't', 'Город')}${tile('chat', 'tea', 't', 'Чат')}${tile('german', 'book', 'n', 'Фразы')}
        <button class="tile-pic wide" data-go="after">${ART.pic('sheet', 's')}<b>Что будет после 2028 года</b></button></nav></div>
      <div class="home-rest stack">${App.chatCard ? App.chatCard() : ''}${extra}
        <div class="sec-title"><h2>Часто нужно</h2></div>
        <div class="bands">${often.map(t => `<button class="band" data-go="${t[0]}">${ART.pic(t[1], t[2])}<span><b>${t[3]}</b></span></button>`).join('')}</div>
        <p class="dev-line">Разработчик приложения: Nephrite Group LTD</p></div>`;
  }

  App.views.home = {
    title: 'Сегодня', leave() { day = 0; },
    render(el) {
      // Главная одна для обоих видов; в полном виде ниже добавляются деньги, встречи, платежи, фраза и совет дня.
      calendarHome(el); setTimeout(mark, 0);
      if (Store.s.settings.simple !== false) return;
      const now = new Date(), m = Store.ym(now), s = App.monthSummary(m);
      const all = window.PHRASES.flatMap(c => c.list), ph = all[Math.floor(now / 864e5) % all.length];
      const tip = window.TIPS[Math.floor(now / 864e5) % window.TIPS.length];
      const pays = Store.recurringFor(m).filter(r => !r.paid && r.type !== 'inc').slice(0, 3), evs = upcoming().slice(0, 3);
      el.querySelector('.home-rest .dev-line').insertAdjacentHTML('beforebegin', `
        <div class="sec-title"><h2>Сегодня</h2></div>
        <div class="kpis">
          <div class="kpi"><small>Свободно до конца месяца</small><b class="num ${s.free < 0 ? 'neg' : 'pos'}">${eur(s.free)}</b></div>
          ${s.daysLeft && s.free > 0 ? `<div class="kpi"><small>Можно тратить в день</small><b class="num">${eur(s.perDay)}</b></div>` : ''}
          <div class="kpi"><small>Потрачено в этом месяце</small><b class="num">${eur(s.exp)}</b></div>
        </div>
        <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(11rem,100%),1fr));gap:.8rem">
          <button class="btn" style="min-height:3.8rem" data-act="add">${ico('plus')}Записать расход или доход</button>
          <button class="btn soft" style="min-height:3.8rem" data-go="scan">${ico('camera')}Сфотографировать чек</button></div>
        <div class="grid g2">
          <div class="card"><div class="row"><h2 style="flex:1;margin:0">Ближайшие встречи</h2><a class="btn ghost sm" href="#events">Все</a></div>
            <div class="list">${evs.map(eventRow).join('') || `<div class="muted" style="padding:.8rem 0">Нет записей. Внесите приём у врача или в ведомстве, чтобы не забыть.</div>`}</div>
            <button class="btn soft sm" data-act="add-event" style="margin-top:.4rem">${ico('plus')}Добавить</button></div>
          <div class="card"><div class="row"><h2 style="flex:1;margin:0">Скоро платить</h2><a class="btn ghost sm" href="#money/pay">Все</a></div>
            <div class="list">${pays.map(r => `<div class="item"><span class="badge-ico">${ico(Store.CATS[r.cat].ic)}</span><span class="body"><b>${esc(r.name)}</b><span>${r.day}-го числа</span></span><span class="amt num">${eur(r.amount)}</span></div>`).join('') || `<div class="muted" style="padding:.8rem 0">Регулярных платежей пока нет.</div>`}</div></div>
        </div>
        <div class="grid g2">
          <div class="card phrase-card"><div class="small muted" style="font-weight:700;margin-bottom:.3rem">ФРАЗА ДНЯ</div>
            <div class="row" style="flex-wrap:nowrap"><div style="flex:1" class="tap" data-say="${esc(ph[0])}"><div class="de">${esc(ph[0])}</div><div class="muted small">[${esc(ph[2])}]</div><div>${esc(ph[1])}</div></div>
            <button class="btn soft icon" data-say="${esc(ph[0])}" aria-label="Прослушать">${ico('volume-2')}</button></div></div>
          <div class="card"><div class="small muted" style="font-weight:700;margin-bottom:.3rem">СОВЕТ ДНЯ</div><div>${tip}</div></div>
        </div>`);
    },
    actions: Object.assign({ day: b => flip(+b.dataset.n), 'drop-draft': () => { if (Store.s.docs) { delete Store.s.docs._last; Store.save(); } App.refresh(); }, add: () => App.addTx(), 'hide-steps': () => { Store.s.settings.stepsHidden = true; Store.save(); App.refresh(); } }, evActions),
  };

  App.views.events = {
    title: 'Встречи и приёмы', back: 'home',
    render(el) {
      const up = upcoming(), past = Store.s.events.filter(e => e.date < Store.today()).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
      el.innerHTML = `<div class="card"><h2>Предстоящие</h2><div class="list">${up.map(eventRow).join('') || `<div class="empty">${ico('calendar')}<div>Ничего не запланировано</div></div>`}</div></div>
        <div class="row"><button class="btn" data-act="add-event">${ico('plus')}Добавить встречу</button></div>
        ${past.length ? `<div class="card flat"><h2>Прошедшие</h2><div class="list">${past.map(eventRow).join('')}</div></div>` : ''}
        <div class="note info">${ico('info')}<div>В Германии на приём (Termin) принято приходить на 5–10 минут раньше. Если не можете прийти — обязательно позвоните и отмените: «Ich muss meinen Termin leider absagen».</div></div>`;
      el.classList.add('stack');
    },
    actions: evActions,
  };
})();
