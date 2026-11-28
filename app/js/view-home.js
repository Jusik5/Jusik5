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
  const eventForm = e => UI.form({
    title: e ? 'Изменить запись' : 'Новая встреча (Termin)', values: e || { date: Store.today() },
    fields: [
      { k: 'title', label: 'Что', required: true, autofocus: true, placeholder: 'например: Hausarzt, Sozialamt' },
      { k: 'date', label: 'Дата', type: 'date', required: true }, { k: 'time', label: 'Время', type: 'time' },
      { k: 'place', label: 'Где', placeholder: 'адрес или кабинет' },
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

  /** Простой вид главной: только самое нужное, крупно. */
  function simpleHome(el) {
    const now = new Date(), h = now.getHours(), p = Store.s.profile, name = (p.name || '').trim().split(/\s+/)[0];
    const hello = h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
    const s = App.monthSummary(Store.ym(now)), hasMoney = Store.s.tx.length || Store.s.recurring.length;
    const tiles = [
      ['money', 'wallet', '', 'Мои деньги', hasMoney ? null : 'расходы и доходы', hasMoney ? s.free : null],
      ['docs', 'notebook-pen', 'amber', 'Написать письмо', 'готовые на немецком'],
      ['dir', 'map-pin', '', 'Врачи и адреса', 'больницы, ведомства'],
      ['guides/termin', 'calendar', 'green', 'Запись к врачу', 'по шагам'],
      ['german', 'languages', 'amber', 'По-немецки', 'фразы с голосом'],
      ['guides', 'file-text', '', 'Что делать, если…', 'инструкции'],
      ['pics', 'image', 'amber', 'В картинках', 'по шагам, наглядно'],
      ['pharm', 'pill', 'red', 'Аптека и лекарства', 'что беспокоит — что принять'],
      ['clubs', 'users', '', 'Клубы и сообщества', 'общества, хобби, группы'],
      ['jobs', 'briefcase', 'green', 'Подработка', 'варианты и правила'],
      ['post', 'package', '', 'Посылки в Украину', 'службы и контакты'],
      ['news', 'sparkles', 'amber', 'Что меняется в 2027 году', 'цены, пособие, сроки'],
      ['housing', 'house', 'amber', 'Найти жильё', 'что оплатит Sozialamt'],
      ['save', 'piggy-bank', 'green', 'Как экономить', 'что можно получить'],
      ['auto', 'car', '', 'Автомобилисту', 'права, штрафы, авария'],
    ];
    el.innerHTML = `
      <div class="hello"><div style="flex:1;min-width:0"><h2>${hello}${name ? ', ' + esc(name) : ''}!</h2><p class="muted">${UI.cap(now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }))}</p></div>
        <button class="btn ghost icon" data-go="settings" aria-label="Настройки">${ico('settings')}</button></div>
      <div class="quick">
        <a class="quick-btn sos" href="#sos"><span class="pulse">${ico('siren')}</span><b>Экстренная помощь</b><span>112 · 110 · врач</span></a>
        ${p.contactPhone ? `<a class="quick-btn call" href="${UI.telHref(p.contactPhone)}"><span class="pulse">${ico('phone')}</span><b>Позвонить</b><span>${esc(p.contactName || p.contactPhone)}</span></a>`
          : `<button class="quick-btn call off" data-go="card"><span class="pulse">${ico('phone')}</span><b>Позвонить близкому</b><span>впишите номер</span></button>`}
      </div>
      ${App.updateBanner ? App.updateBanner() : ''}
      <button class="search fake" data-go="search">${ico('search')}<span>Найти врача, письмо, слово</span></button>
      ${firstSteps()}
      ${todoBlock()}
      <div class="launcher stagger">${tiles.map(t => `<button class="launch" data-go="${t[0]}"><span class="badge-ico ${t[2]}">${ico(t[1])}</span><b>${t[3]}</b>${t[5] != null ? `<span class="num ${t[5] < 0 ? 'neg' : 'pos'}" data-count="${t[5]}"></span>` : `<span>${t[4]}</span>`}</button>`).join('')}</div>
      <div class="row" style="justify-content:center"><button class="btn soft" data-go="more" style="min-height:3.2rem">${ico('menu')}Все разделы</button><button class="btn ghost" data-act="add" style="min-height:3.2rem">${ico('plus')}Записать расход</button></div>`;
    el.classList.add('stack');
  }

  App.views.home = {
    title: 'Главная',
    render(el) {
      if (Store.s.settings.simple !== false) return simpleHome(el);
      const now = new Date(), h = now.getHours(), name = (Store.s.profile.name || '').trim().split(/\s+/)[0];
      const hello = h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер';
      const m = Store.ym(now), s = App.monthSummary(m);
      const all = window.PHRASES.flatMap(c => c.list), ph = all[Math.floor(now / 864e5) % all.length];
      const tip = window.TIPS[Math.floor(now / 864e5) % window.TIPS.length];
      const pays = Store.recurringFor(m).filter(r => !r.paid && r.type !== 'inc').slice(0, 3), evs = upcoming().slice(0, 3);
      const empty = !Store.s.tx.length && !Store.s.recurring.length;
      const tiles = [
        ['add', 'plus', 'Записать расход', 'или доход', ''],
        ['sos', 'siren', 'Экстренная помощь', '112 · 110 · 116 117', 'red'],
        ['dir', 'map-pin', 'Справочник', 'Трир, район, Люксембург', ''],
        ['german', 'languages', 'Немецкий', 'фразы с озвучкой', 'amber'],
        ['guides', 'file-text', 'Как поступить', 'пошаговые инструкции', ''],
        ['docs', 'notebook-pen', 'Документы и письма', 'готовые шаблоны', 'amber'],
        ['benefits', 'badge-euro', 'Пособия и льготы', 'суммы и права', 'green'],
        ['p24', 'flag', '§ 24: статус и права', 'для беженцев из Украины', 'amber'],
        ['kur', 'heart-pulse', 'Санатории', 'как получить путёвку', 'red'],
        ['city', 'sparkles', 'Город и досуг', 'события, скидки, проезд', ''],
        ['lux', 'globe', 'Люксембург', 'поездки, цены, адреса', 'green'],
        ['telecom', 'wifi', 'Связь и интернет', 'операторы и тарифы', ''],
        ['card', 'id-card', 'Моя карточка', 'данные для врачей', 'red'],
      ];
      el.innerHTML = `
        <div class="hero"><h2>${hello}${name ? ', ' + esc(name) : ''}!</h2>
          <p>${UI.cap(now.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }))} · <span class="de">${now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</span></p>
          ${empty ? `<p style="margin-top:.9rem">Начните с раздела «Финансы → Платежи»: внесите пенсию, пособие и аренду — и приложение покажет, сколько можно тратить в день.</p>
          <div class="row" style="margin-top:.8rem;position:relative;z-index:1"><a class="btn accent" href="#money/pay">${ico('repeat')}Внести платежи</a><a class="btn" style="background:rgba(255,255,255,.18)" href="#card">${ico('id-card')}Заполнить карточку</a></div>` : `
          <div class="hero-stats">
            <div class="hero-stat"><small>Свободно до конца месяца</small><b data-count="${s.free}"></b></div>
            ${s.daysLeft ? `<div class="hero-stat"><small>Можно тратить в день</small><b data-count="${s.perDay}"></b></div>` : ''}
            <div class="hero-stat"><small>Потрачено в этом месяце</small><b data-count="${s.exp}"></b></div>
          </div>`}
        </div>
        <button class="search fake" data-go="search">${ico('search')}<span>Найти врача, письмо, слово</span></button>
        ${remindBlock()}
        <div class="grid g4 stagger">${tiles.map(t => `<button class="tile" ${t[0] === 'add' ? 'data-act="add"' : `data-go="${t[0]}"`}><span class="badge-ico ${t[4]}">${ico(t[1])}</span><b>${t[2]}</b><span>${t[3]}</span></button>`).join('')}</div>
        <div class="grid g2">
          <div class="card"><div class="row"><h2 style="flex:1;margin:0">Ближайшие встречи</h2><a class="btn ghost sm" href="#events">Все</a></div>
            <div class="list">${evs.map(eventRow).join('') || `<div class="muted" style="padding:.8rem 0">Нет записей. Внесите приём у врача или в ведомстве, чтобы не забыть.</div>`}</div>
            <button class="btn soft sm" data-act="add-event" style="margin-top:.4rem">${ico('plus')}Добавить</button></div>
          <div class="card"><div class="row"><h2 style="flex:1;margin:0">Скоро платить</h2><a class="btn ghost sm" href="#money/pay">Все</a></div>
            <div class="list">${pays.map(r => `<div class="item"><span class="badge-ico">${ico(Store.CATS[r.cat].ic)}</span><span class="body"><b>${esc(r.name)}</b><span>${r.day}-го числа</span></span><span class="amt num">${eur(r.amount)}</span></div>`).join('') || `<div class="muted" style="padding:.8rem 0">Все платежи месяца отмечены или ещё не внесены.</div>`}</div></div>
        </div>
        <div class="grid g2">
          <div class="card phrase-card"><div class="small muted" style="font-weight:700;margin-bottom:.3rem">ФРАЗА ДНЯ</div>
            <div class="row" style="flex-wrap:nowrap"><div style="flex:1" class="tap" data-say="${esc(ph[0])}"><div class="de">${esc(ph[0])}</div><div class="muted small">[${esc(ph[2])}]</div><div>${esc(ph[1])}</div></div>
            <button class="btn soft icon" data-say="${esc(ph[0])}" aria-label="Прослушать">${ico('volume-2')}</button></div></div>
          <div class="card"><div class="small muted" style="font-weight:700;margin-bottom:.3rem">СОВЕТ ДНЯ</div><div>${tip}</div></div>
        </div>`;
      el.classList.add('stack');
    },
    actions: Object.assign({ add: () => App.addTx(), 'rem-done': el => App.remindDone(el), 'hide-steps': () => { Store.s.settings.stepsHidden = true; Store.save(); App.refresh(); } }, evActions),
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
