/* Создано tools/build-uk.js — не править вручную. */
/* Главная и календарь встреч (Termine). */
(function () {
  const { ico, esc, eur, fmtDate } = UI;

  const upcoming = () => Store.s.events.filter(e => e.date >= Store.today()).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
  const eventRow = e => {
    const d = Math.round((new Date(e.date + 'T12:00') - new Date(Store.today() + 'T12:00')) / 864e5);
    return `<button class="item" data-act="edit-event" data-id="${e.id}"><span class="badge-ico amber">${ico('calendar')}</span>
      <span class="body"><b>${esc(e.title)}</b><span>${fmtDate(e.date, { weekday: 'short', day: 'numeric', month: 'long' })}${e.time ? ', ' + esc(e.time) : ''}${e.place ? ' · ' + esc(e.place) : ''}</span></span>
      ${d === 0 ? '<span class="pill red">сьогодні</span>' : d === 1 ? '<span class="pill amber">завтра</span>' : d > 1 && d < 8 ? `<span class="pill">через ${d} дн.</span>` : ''}</button>`;
  };
  /* Готовые списки «что взять с собой»: по-русски и как это называется по-немецки. */
  const BRING = [
    ['', '— оберіть, куди йдете —', ''],
    ['arzt', 'До лікаря', 'Картка каси або талон Sozialamt — Gesundheitskarte / Behandlungsschein\nНаправлення, якщо є — Überweisung\nСписок ліків із дозами — Medikamentenplan\nСтарі виписки та знімки — Arztbriefe, Befunde\nОкуляри, слуховий апарат\nЗаписка із запитаннями до лікаря'],
    ['klinik', 'До лікарні', 'Направлення до лікарні — Einweisung\nКартка каси або талон — Gesundheitskarte / Behandlungsschein\nПаспорт або картка § 24 — Ausweis\nСписок ліків і самі ліки на 2 дні — Medikamentenplan\nВиписки, результати аналізів — Befunde\nКапці, халат, зарядка для телефону\nТелефон близької людини'],
    ['soz', 'До Sozialamt', 'Паспорт або картка § 24 — Ausweis, Aufenthaltstitel\nЛист-запрошення — Einladung\nОстаннє рішення про допомогу — Bescheid\nВиписки з рахунку за 3 місяці — Kontoauszüge\nДоговір оренди та рахунок за комунальні — Mietvertrag, Nebenkostenabrechnung\nДовідка про пенсію — Rentenbescheid'],
    ['abh', 'До Ausländerbehörde', 'Паспорт — Reisepass\nКартка § 24 або довідка — Aufenthaltstitel, Fiktionsbescheinigung\nБіометричне фото — biometrisches Passfoto\nДовідка про реєстрацію — Meldebescheinigung\nРішення про допомогу — Bescheid\nЛист-запрошення — Einladung\nГроші або картка для збору'],
    ['kasse', 'До Krankenkasse', 'Картка каси — Gesundheitskarte\nПаспорт або картка § 24 — Ausweis\nРішення про допомогу — Bescheid (для звільнення від доплат)\nЧеки з аптеки та від лікарів — Quittungen\nФото для нової картки — Lichtbild'],
    ['bank', 'До банку або на пошту', 'Паспорт або картка § 24 — Ausweis\nБанківська картка — Bankkarte\nДовідка про реєстрацію — Meldebescheinigung\nЛист, через який ідете — Schreiben'],
    ['wohn', 'Оглядати квартиру', 'Паспорт або картка § 24 — Ausweis\nРішення про допомогу — Bescheid\nДовідка, що немає боргів за оренду — Mietschuldenfreiheitsbescheinigung\nБланк для власника: ціни для Sozialamt — Mietangebot\nТелефон, щоб сфотографувати квартиру'],
  ];
  const eventForm = e => UI.form({
    title: e ? 'Змінити запис' : 'Нова зустріч (Termin)', values: e || { date: Store.today() }, draftKey: e ? null : 'event',
    fields: [
      { k: 'title', label: 'Що', required: true, autofocus: true, placeholder: 'наприклад: Hausarzt, Sozialamt' },
      { k: 'date', label: 'Дата', type: 'date', required: true }, { k: 'time', label: 'Час', type: 'time' },
      { k: 'place', label: 'Де', placeholder: 'адреса або кабінет' },
      { k: 'kind', label: 'Готовий список «що взяти з собою»', type: 'select', options: BRING.map(b => [b[0], b[1]]), onPick: (k, cur) => { const b = BRING.find(x => x[0] === k); if (!b || !b[2]) return {}; const old = (cur('note') || '').trim();
        return { note: !old || BRING.some(x => x[2] === old) ? b[2] : old.includes(b[2]) ? old : old + '\n' + b[2] }; } },
      { k: 'note', label: 'Що взяти з собою', type: 'textarea', placeholder: 'паспорт, Versichertenkarte, лист…' },
    ],
    onSave(v) { Store.upsert('events', v); App.refresh(); },
    onDelete: e ? v => { Store.remove('events', v.id); App.refresh(); } : null,
  });
  const evActions = { 'add-event': () => eventForm(), 'edit-event': el => eventForm(Store.s.events.find(x => x.id === el.dataset.id)) };

  /** Блок «Что нужно сделать» на главной. */
  function remindBlock(max) {
    if (!App.remindReady()) return `<button class="tile" data-go="remind/setup" style="flex-direction:row;align-items:center;min-height:0;border-color:var(--accent)"><span class="badge-ico amber">${ico('bell')}</span><span style="flex:1"><b>Налаштуйте нагадування</b><br><span>Дайте відповідь на кілька простих запитань — застосунок підкаже, який лист і коли подати.</span></span>${ico('chevron-right')}</button>`;
    const list = App.reminders().filter(r => r.lvl === 'over' || r.lvl === 'now' || r.lvl === 'soon');
    if (!list.length) return `<button class="tile" data-go="remind" style="flex-direction:row;align-items:center;min-height:0"><span class="badge-ico green">${ico('circle-check')}</span><span style="flex:1"><b>Термінових справ немає</b><br><span>Усі строки під контролем. Натисніть, щоб переглянути нагадування.</span></span>${ico('chevron-right')}</button>`;
    return `<div class="sec-title" style="margin:0"><h2>Що потрібно зробити</h2><a class="btn ghost sm" href="#remind">Усі нагадування</a></div><div class="grid g2">${list.slice(0, max || 4).map(r => App.remindCard(r, !!max)).join('')}</div>`;
  }

  /** Кнопка «Позвонить близкому» — номер берётся из «Моей карточки». */
  function callBar() {
    const p = Store.s.profile;
    if (!p.contactPhone) return `<button class="call-bar off" data-go="card">${ico('phone')}<span style="flex:1"><b>Зателефонувати близькій людині</b><span>Впишіть номер сина, доньки або друга — натисніть сюди</span></span>${ico('chevron-right')}</button>`;
    return `<a class="call-bar" href="${UI.telHref(p.contactPhone)}">${ico('phone')}<span style="flex:1"><b>Зателефонувати: ${esc(p.contactName || 'близькій людині')}</b><span class="num">${esc(p.contactPhone)}</span></span></a>`;
  }

  /** «Первые шаги»: короткий список, пока человек не настроил главное. */
  function firstSteps() {
    const p = Store.s.profile, steps = [
      [!!(p.name && p.address), 'Вписати ім’я та адресу', 'card', 'для листів і виклику швидкої'],
      [!!p.contactPhone, 'Вписати телефон близької людини', 'card', 'з’явиться кнопка швидкого дзвінка'],
      [App.remindReady(), 'Відповісти на запитання про себе', 'remind/setup', 'застосунок нагадає про строки'],
      [Store.s.tx.length > 0 || Store.s.recurring.length > 0, 'Записати пенсію та допомогу', 'money', 'побачите, скільки можна витрачати'],
    ], done = steps.filter(x => x[0]).length;
    if (done === steps.length || Store.s.settings.stepsHidden) return '';
    return `<div class="card steps-card"><div class="row" style="flex-wrap:nowrap"><h2 style="flex:1;margin:0">Перші кроки</h2><span class="pill">${done} з ${steps.length}</span><button class="btn ghost icon sm" data-act="hide-steps" aria-label="Сховати">${ico('x')}</button></div>
      <div class="bar" style="margin:.7rem 0 .3rem"><i style="width:${done / steps.length * 100}%"></i></div>
      <div class="list">${steps.map(x => `<button class="item ${x[0] ? 'done' : ''}" data-go="${x[2]}"><span class="check ${x[0] ? 'on' : ''}">${ico('check')}</span><span class="body"><b>${x[1]}</b><span>${x[3]}</span></span>${x[0] ? '' : ico('chevron-right')}</button>`).join('')}</div></div>`;
  }

  /** Ближайшие дела одной строкой каждое. */
  function todoBlock() {
    if (!App.remindReady()) return '';
    const list = App.reminders().filter(r => r.lvl === 'over' || r.lvl === 'now' || r.lvl === 'soon');
    if (!list.length) return `<button class="todo-ok" data-go="remind">${ico('circle-check')}<span style="flex:1">Термінових справ немає — усі строки під контролем</span>${ico('chevron-right')}</button>`;
    return `<div class="card todo"><div class="row" style="flex-wrap:nowrap"><h2 style="flex:1;margin:0">Що потрібно зробити</h2><span class="pill red">${list.length}</span></div>
      <div class="list">${list.slice(0, 3).map(r => `<button class="item" data-go="${r.tpl ? 'docs/' + r.tpl : r.go || 'remind'}"><span class="dot ${r.lvl === 'soon' ? 'amber' : 'red'}"></span><span class="body"><b>${esc(r.title)}</b><span>${r.due ? 'до ' + fmtDate(r.due) : 'зробити зараз'}${r.tpl ? ' · готовий лист' : ''}</span></span>${ico('chevron-right')}</button>`).join('')}</div>
      <button class="btn soft sm block" data-go="remind" style="margin-top:.5rem">Усі нагадування</button></div>`;
  }

  /** Письмо начато, но не распечатано и не отправлено — предложить продолжить (две недели). */
  function draftBlock() {
    const d = Store.s.docs || {}, l = d._last, t = l && (window.TEMPLATES || []).find(x => x.id === l.id);
    if (!t || Date.now() - l.at > 14 * 864e5) return '';
    return `<div class="card" style="border-color:var(--accent)"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="badge-ico amber">${ico('notebook-pen')}</span>
      <div style="flex:1;min-width:0"><b>Ви почали лист і не закінчили</b><div class="muted">${esc(t.n)}</div></div></div>
      <div class="row" style="margin-top:.7rem"><button class="btn" data-go="docs/${t.id}">${ico('pencil')}Продовжити лист</button><button class="btn ghost" data-act="drop-draft">Прибрати</button></div></div>`;
  }

  /** Простой вид главной: только самое нужное, крупно. */
  function simpleHome(el) {
    const now = new Date(), h = now.getHours(), p = Store.s.profile, name = (p.name || '').trim().split(/\s+/)[0];
    const hello = h < 5 ? 'Доброї ночі' : h < 12 ? 'Доброго ранку' : h < 18 ? 'Добрий день' : 'Добрий вечір';
    const s = App.monthSummary(Store.ym(now)), hasMoney = Store.s.tx.length || Store.s.recurring.length;
    const often = [
      ['talk', 'mic', 'green', 'Перекладач: говорити'],
      ['brief', 'scan-text', 'red', 'Надійшов лист'],
      ['docs', 'notebook-pen', 'amber', 'Написати лист'],
      ['scan', 'camera', '', 'Чек: записати покупку'],
      ['guides/termin', 'calendar', 'green', 'Запис до лікаря'],
      ['trip', 'train-front', '', 'Поїзд, автобус: маршрут'],
      ['pharm', 'pill', 'red', 'Що турбує?'],
      ['events', 'calendar', '', 'Мої зустрічі'],
      ['after', 'flag', 'amber', 'Після 2028 року'],
    ];
    el.innerHTML = `
      <div class="hello"><div style="flex:1;min-width:0"><h2>${hello}${name ? ', ' + esc(name) : ''}!</h2><p class="muted">${UI.cap(now.toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' }))}</p></div>
        <button class="btn ghost font-btn" data-fontbtn aria-label="Розмір літер">A+</button><button class="btn ghost icon" data-go="settings" aria-label="Налаштування">${ico('settings')}</button></div>
      <div class="quick">
        <a class="quick-btn sos" href="#sos"><span class="pulse">${ico('siren')}</span><b>Екстрена допомога</b><span>112 · 110 · лікар</span></a>
        ${p.contactPhone ? `<a class="quick-btn call" href="${UI.telHref(p.contactPhone)}"><span class="pulse">${ico('phone')}</span><b>Зателефонувати</b><span>${esc(p.contactName || p.contactPhone)}</span></a>`
          : `<button class="quick-btn call off" data-go="card"><span class="pulse">${ico('phone')}</span><b>Зателефонувати близькій людині</b><span>впишіть номер</span></button>`}
      </div>
      ${App.updateBanner ? App.updateBanner() : ''}
      <button class="search fake" data-go="search">${ico('search')}<span>Знайти лікаря, лист, слово</span></button>
      ${draftBlock()}
      ${firstSteps()}
      ${todoBlock()}
      <div class="sec-title"><h2>Розділи</h2></div>
      <div class="sections stagger">${App.SECTIONS.map(x => `<button class="section-tile" data-go="cat/${x[0]}"><span class="badge-ico ${x[3]}">${ico(x[2])}</span><span class="body"><b>${x[1]}</b><span>${x[4]}</span></span>${x[0] === 'money' && hasMoney ? `<span class="num ${s.free < 0 ? 'neg' : 'pos'}" style="font-weight:800">${UI.eur0(s.free)}</span>` : ico('chevron-right')}</button>`).join('')}</div>
      <div class="sec-title"><h2>Часто потрібно</h2></div>
      <div class="launcher">${often.map(t => `<button class="launch" data-go="${t[0]}"><span class="badge-ico ${t[2]}">${ico(t[1])}</span><b>${t[3]}</b></button>`).join('')}</div>
      <div class="row" style="justify-content:center"><button class="btn soft" data-go="more" style="min-height:3.2rem">${ico('menu')}Усі розділи списком</button></div>
      <p class="dev-line">Розробник застосунку: Nephrite Group LTD</p>`;
    el.classList.add('stack');
  }

  App.views.home = {
    title: 'Головна',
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
        <div class="sec-title"><h2>Сьогодні</h2></div>
        <div class="kpis">
          <div class="kpi"><small>Вільно до кінця місяця</small><b class="num ${s.free < 0 ? 'neg' : 'pos'}">${eur(s.free)}</b></div>
          ${s.daysLeft && s.free > 0 ? `<div class="kpi"><small>Можна витрачати на день</small><b class="num">${eur(s.perDay)}</b></div>` : ''}
          <div class="kpi"><small>Витрачено цього місяця</small><b class="num">${eur(s.exp)}</b></div>
        </div>
        <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(11rem,100%),1fr));gap:.8rem">
          <button class="btn" style="min-height:3.8rem" data-act="add">${ico('plus')}Записати витрату або дохід</button>
          <button class="btn soft" style="min-height:3.8rem" data-go="scan">${ico('camera')}Сфотографувати чек</button></div>
        <div class="grid g2">
          <div class="card"><div class="row"><h2 style="flex:1;margin:0">Найближчі зустрічі</h2><a class="btn ghost sm" href="#events">Усі</a></div>
            <div class="list">${evs.map(eventRow).join('') || `<div class="muted" style="padding:.8rem 0">Записів немає. Внесіть прийом у лікаря чи у відомстві, щоб не забути.</div>`}</div>
            <button class="btn soft sm" data-act="add-event" style="margin-top:.4rem">${ico('plus')}Додати</button></div>
          <div class="card"><div class="row"><h2 style="flex:1;margin:0">Скоро платити</h2><a class="btn ghost sm" href="#money/pay">Усі</a></div>
            <div class="list">${pays.map(r => `<div class="item"><span class="badge-ico">${ico(Store.CATS[r.cat].ic)}</span><span class="body"><b>${esc(r.name)}</b><span>${r.day}-го числа</span></span><span class="amt num">${eur(r.amount)}</span></div>`).join('') || `<div class="muted" style="padding:.8rem 0">Регулярних платежів поки немає.</div>`}</div></div>
        </div>
        <div class="grid g2">
          <div class="card phrase-card"><div class="small muted" style="font-weight:700;margin-bottom:.3rem">ФРАЗА ДНЯ</div>
            <div class="row" style="flex-wrap:nowrap"><div style="flex:1" class="tap" data-say="${esc(ph[0])}"><div class="de">${esc(ph[0])}</div><div class="muted small">[${esc(ph[2])}]</div><div>${esc(ph[1])}</div></div>
            <button class="btn soft icon" data-say="${esc(ph[0])}" aria-label="Прослухати">${ico('volume-2')}</button></div></div>
          <div class="card"><div class="small muted" style="font-weight:700;margin-bottom:.3rem">ПОРАДА ДНЯ</div><div>${tip}</div></div>
        </div>`);
    },
    actions: Object.assign({ 'drop-draft': () => { if (Store.s.docs) { delete Store.s.docs._last; Store.save(); } App.refresh(); }, add: () => App.addTx(), 'rem-done': el => App.remindDone(el), 'hide-steps': () => { Store.s.settings.stepsHidden = true; Store.save(); App.refresh(); } }, evActions),
  };

  App.views.events = {
    title: 'Зустрічі та прийоми', back: 'home',
    render(el) {
      const up = upcoming(), past = Store.s.events.filter(e => e.date < Store.today()).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
      el.innerHTML = `<div class="card"><h2>Майбутні</h2><div class="list">${up.map(eventRow).join('') || `<div class="empty">${ico('calendar')}<div>Нічого не заплановано</div></div>`}</div></div>
        <div class="row"><button class="btn" data-act="add-event">${ico('plus')}Додати зустріч</button></div>
        ${past.length ? `<div class="card flat"><h2>Минулі</h2><div class="list">${past.map(eventRow).join('')}</div></div>` : ''}
        <div class="note info">${ico('info')}<div>У Німеччині на прийом (Termin) заведено приходити на 5–10 хвилин раніше. Якщо не можете прийти — обов’язково зателефонуйте і скасуйте: «Ich muss meinen Termin leider absagen».</div></div>`;
      el.classList.add('stack');
    },
    actions: evActions,
  };
})();
