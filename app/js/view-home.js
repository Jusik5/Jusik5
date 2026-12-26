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
  const eventForm = e => UI.form({
    title: e ? 'Изменить запись' : 'Новая встреча (Termin)', values: e || { date: Store.today() }, draftKey: e ? null : 'event',
    fields: [
      { k: 'title', label: 'Что', required: true, autofocus: true, placeholder: 'например: Hausarzt, Sozialamt' },
      { k: 'date', label: 'Дата', type: 'date', required: true }, { k: 'time', label: 'Время', type: 'time' },
      { k: 'place', label: 'Где', placeholder: 'адрес или кабинет' },
      { k: 'kind', label: 'Готовый список «что взять с собой»', type: 'select', options: BRING.map(b => [b[0], b[1]]), onPick: (k, cur) => { const b = BRING.find(x => x[0] === k); if (!b || !b[2]) return {}; const old = (cur('note') || '').trim();
        return { note: !old || BRING.some(x => x[2] === old) ? b[2] : old.includes(b[2]) ? old : old + '\n' + b[2] }; } },
      { k: 'note', label: 'Что взять с собой', type: 'textarea', placeholder: 'паспорт, Versichertenkarte, письмо…' },
    ],
    onSave(v) { Store.upsert('events', v); App.refresh(); },
    onDelete: e ? v => { Store.remove('events', v.id); App.refresh(); } : null,
  });
  const evActions = { 'add-event': () => eventForm(), 'edit-event': el => eventForm(Store.s.events.find(x => x.id === el.dataset.id)) };

  /** Блок «Что нужно сделать» на главной. */
  function remindBlock(max) {
    if (!App.remindReady()) return `<button class="tile" data-go="remind/setup" style="flex-direction:row;align-items:center;min-height:0;border-color:var(--accent)"><span class="badge-ico amber">${ico('bell')}</span><span style="flex:1"><b>Настройте напоминания</b><br><span>Ответьте на несколько простых вопросов — приложение подскажет, какое письмо и когда подать.</span></span>${ico('chevron-right')}</button>`;
    const list = App.reminders().filter(r => r.lvl === 'over' || r.lvl === 'now' || r.lvl === 'soon');
    if (!list.length) return `<button class="tile" data-go="remind" style="flex-direction:row;align-items:center;min-height:0"><span class="badge-ico green">${ico('circle-check')}</span><span style="flex:1"><b>Срочных дел нет</b><br><span>Все сроки под контролем. Нажмите, чтобы посмотреть напоминания.</span></span>${ico('chevron-right')}</button>`;
    return `<div class="sec-title" style="margin:0"><h2>Что нужно сделать</h2><a class="btn ghost sm" href="#remind">Все напоминания</a></div><div class="grid g2">${list.slice(0, max || 4).map(r => App.remindCard(r, !!max)).join('')}</div>`;
  }

  /** Кнопка «Позвонить близкому» — номер берётся из «Моей карточки». */
  function callBar() {
    const p = Store.s.profile;
    if (!p.contactPhone) return `<button class="call-bar off" data-go="card">${ico('phone')}<span style="flex:1"><b>Позвонить близкому</b><span>Впишите номер сына, дочери или друга — нажмите сюда</span></span>${ico('chevron-right')}</button>`;
    return `<a class="call-bar" href="${UI.telHref(p.contactPhone)}">${ico('phone')}<span style="flex:1"><b>Позвонить: ${esc(p.contactName || 'близкому')}</b><span class="num">${esc(p.contactPhone)}</span></span></a>`;
  }

  /** «Первые шаги»: короткий список, пока человек не настроил главное. */
  function firstSteps() {
    const p = Store.s.profile, steps = [
      [!!(p.name && p.address), 'Вписать имя и адрес', 'card', 'для писем и вызова скорой'],
      [!!p.contactPhone, 'Вписать телефон близкого', 'card', 'появится кнопка быстрого звонка'],
      [App.remindReady(), 'Ответить на вопросы о себе', 'remind/setup', 'приложение напомнит о сроках'],
      [Store.s.tx.length > 0 || Store.s.recurring.length > 0, 'Записать пенсию и пособие', 'money', 'увидите, сколько можно тратить'],
    ], done = steps.filter(x => x[0]).length;
    if (done === steps.length || Store.s.settings.stepsHidden) return '';
    return `<div class="card steps-card"><div class="row" style="flex-wrap:nowrap"><h2 style="flex:1;margin:0">Первые шаги</h2><span class="pill">${done} из ${steps.length}</span><button class="btn ghost icon sm" data-act="hide-steps" aria-label="Скрыть">${ico('x')}</button></div>
      <div class="bar" style="margin:.7rem 0 .3rem"><i style="width:${done / steps.length * 100}%"></i></div>
      <div class="list">${steps.map(x => `<button class="item ${x[0] ? 'done' : ''}" data-go="${x[2]}"><span class="check ${x[0] ? 'on' : ''}">${ico('check')}</span><span class="body"><b>${x[1]}</b><span>${x[3]}</span></span>${x[0] ? '' : ico('chevron-right')}</button>`).join('')}</div></div>`;
  }

  /** Ближайшие дела одной строкой каждое. */
  function todoBlock() {
    if (!App.remindReady()) return '';
    const list = App.reminders().filter(r => r.lvl === 'over' || r.lvl === 'now' || r.lvl === 'soon');
    if (!list.length) return `<button class="todo-ok" data-go="remind">${ico('circle-check')}<span style="flex:1">Срочных дел нет — все сроки под контролем</span>${ico('chevron-right')}</button>`;
    return `<div class="card todo"><div class="row" style="flex-wrap:nowrap"><h2 style="flex:1;margin:0">Что нужно сделать</h2><span class="pill red">${list.length}</span></div>
      <div class="list">${list.slice(0, 3).map(r => `<button class="item" data-go="${r.tpl ? 'docs/' + r.tpl : r.go || 'remind'}"><span class="dot ${r.lvl === 'soon' ? 'amber' : 'red'}"></span><span class="body"><b>${esc(r.title)}</b><span>${r.due ? 'до ' + fmtDate(r.due) : 'сделать сейчас'}${r.tpl ? ' · готовое письмо' : ''}</span></span>${ico('chevron-right')}</button>`).join('')}</div>
      <button class="btn soft sm block" data-go="remind" style="margin-top:.5rem">Все напоминания</button></div>`;
  }

  /** Письмо начато, но не распечатано и не отправлено — предложить продолжить (две недели). */
  function draftBlock() {
    const d = Store.s.docs || {}, l = d._last, t = l && (window.TEMPLATES || []).find(x => x.id === l.id);
    if (!t || Date.now() - l.at > 14 * 864e5) return '';
    return `<div class="card" style="border-color:var(--accent)"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="badge-ico amber">${ico('notebook-pen')}</span>
      <div style="flex:1;min-width:0"><b>Вы начали письмо и не закончили</b><div class="muted">${esc(t.n)}</div></div></div>
      <div class="row" style="margin-top:.7rem"><button class="btn" data-go="docs/${t.id}">${ico('pencil')}Продолжить письмо</button><button class="btn ghost" data-act="drop-draft">Убрать</button></div></div>`;
  }

  /** Простой вид главной: только самое нужное, крупно. */
  function simpleHome(el) {
    const now = new Date(), h = now.getHours(), p = Store.s.profile, name = (p.name || '').trim().split(/\s+/)[0];
    const hello = h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
    const s = App.monthSummary(Store.ym(now)), hasMoney = Store.s.tx.length || Store.s.recurring.length;
    const often = [
      ['talk', 'mic', 'green', 'Переводчик: говорить'],
      ['brief', 'scan-text', 'red', 'Пришло письмо'],
      ['docs', 'notebook-pen', 'amber', 'Написать письмо'],
      ['scan', 'camera', '', 'Чек: записать покупку'],
      ['guides/termin', 'calendar', 'green', 'Запись к врачу'],
      ['trip', 'train-front', '', 'Поезд, автобус: маршрут'],
      ['pharm', 'pill', 'red', 'Что беспокоит?'],
      ['events', 'calendar', '', 'Мои встречи'],
      ['after', 'flag', 'amber', 'После 2028 года'],
    ];
    el.innerHTML = `
      <div class="hello"><div style="flex:1;min-width:0"><h2>${hello}${name ? ', ' + esc(name) : ''}!</h2><p class="muted">${UI.cap(now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }))}</p></div>
        <button class="btn ghost font-btn" data-fontbtn aria-label="Размер букв">A+</button><button class="btn ghost icon" data-go="settings" aria-label="Настройки">${ico('settings')}</button></div>
      <div class="quick">
        <a class="quick-btn sos" href="#sos"><span class="pulse">${ico('siren')}</span><b>Экстренная помощь</b><span>112 · 110 · врач</span></a>
        ${p.contactPhone ? `<a class="quick-btn call" href="${UI.telHref(p.contactPhone)}"><span class="pulse">${ico('phone')}</span><b>Позвонить</b><span>${esc(p.contactName || p.contactPhone)}</span></a>`
          : `<button class="quick-btn call off" data-go="card"><span class="pulse">${ico('phone')}</span><b>Позвонить близкому</b><span>впишите номер</span></button>`}
      </div>
      ${App.updateBanner ? App.updateBanner() : ''}
      <button class="search fake" data-go="search">${ico('search')}<span>Найти врача, письмо, слово</span></button>
      ${draftBlock()}
      ${firstSteps()}
      ${todoBlock()}
      <div class="sec-title"><h2>Разделы</h2></div>
      <div class="sections stagger">${App.SECTIONS.map(x => `<button class="section-tile" data-go="cat/${x[0]}"><span class="badge-ico ${x[3]}">${ico(x[2])}</span><span class="body"><b>${x[1]}</b><span>${x[4]}</span></span>${x[0] === 'money' && hasMoney ? `<span class="num ${s.free < 0 ? 'neg' : 'pos'}" style="font-weight:800">${UI.eur0(s.free)}</span>` : ico('chevron-right')}</button>`).join('')}</div>
      <div class="sec-title"><h2>Часто нужно</h2></div>
      <div class="launcher">${often.map(t => `<button class="launch" data-go="${t[0]}"><span class="badge-ico ${t[2]}">${ico(t[1])}</span><b>${t[3]}</b></button>`).join('')}</div>
      <div class="row" style="justify-content:center"><button class="btn soft" data-go="more" style="min-height:3.2rem">${ico('menu')}Все разделы списком</button></div>
      <p class="dev-line">Разработчик приложения: Nephrite Group LTD</p>`;
    el.classList.add('stack');
  }

  App.views.home = {
    title: 'Главная',
    render(el) {
      // Главная одна для обоих видов; в полном виде ниже добавляются деньги, встречи, платежи, фраза и совет дня.
      simpleHome(el);
      if (App.chatCard && App.chatCard()) el.insertAdjacentHTML('afterbegin', App.chatCard());
      if (Store.s.settings.simple !== false) return;
      const now = new Date(), m = Store.ym(now), s = App.monthSummary(m);
      const all = window.PHRASES.flatMap(c => c.list), ph = all[Math.floor(now / 864e5) % all.length];
      const tip = window.TIPS[Math.floor(now / 864e5) % window.TIPS.length];
      const pays = Store.recurringFor(m).filter(r => !r.paid && r.type !== 'inc').slice(0, 3), evs = upcoming().slice(0, 3);
      el.insertAdjacentHTML('beforeend', `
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
    actions: Object.assign({ 'drop-draft': () => { if (Store.s.docs) { delete Store.s.docs._last; Store.save(); } App.refresh(); }, add: () => App.addTx(), 'rem-done': el => App.remindDone(el), 'hide-steps': () => { Store.s.settings.stepsHidden = true; Store.save(); App.refresh(); } }, evActions),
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
