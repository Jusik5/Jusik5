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
  const eventForm = e => UI.form({
    title: e ? 'Змінити запис' : 'Нова зустріч (Termin)', values: e || { date: Store.today() },
    fields: [
      { k: 'title', label: 'Що', required: true, autofocus: true, placeholder: 'наприклад: Hausarzt, Sozialamt' },
      { k: 'date', label: 'Дата', type: 'date', required: true }, { k: 'time', label: 'Час', type: 'time' },
      { k: 'place', label: 'Де', placeholder: 'адреса або кабінет' },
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

  /** Простой вид главной: только самое нужное, крупно. */
  function simpleHome(el) {
    const now = new Date(), h = now.getHours(), name = (Store.s.profile.name || '').trim().split(/\s+/)[0];
    const hello = h < 5 ? 'Доброї ночі' : h < 12 ? 'Доброго ранку' : h < 18 ? 'Добрий день' : 'Добрий вечір';
    const s = App.monthSummary(Store.ym(now)), hasMoney = Store.s.tx.length || Store.s.recurring.length;
    const big = [
      ['money', 'wallet', '', 'Мої гроші', hasMoney ? 'Вільно до кінця місяця:' : 'Доходи, витрати і план на місяць', hasMoney ? s.free : null],
      ['docs', 'notebook-pen', 'amber', 'Написати лист', 'Готові листи до відомств німецькою'],
      ['dir', 'map-pin', '', 'Лікарі та адреси', 'Лікарні, відомства, магазини, допомога'],
      ['guides/termin', 'calendar', 'green', 'Записатися до лікаря', 'Як отримати прийом (Termin) — крок за кроком'],
      ['german', 'languages', 'amber', 'Сказати німецькою', 'Натисніть на фразу — вона прозвучить'],
      ['guides', 'file-text', '', 'Що робити, якщо…', 'Надійшов лист, захворіли, загубили документи'],
      ['housing', 'house', 'amber', 'Знайти житло', 'Яку квартиру оплатить Sozialamt'],
      ['save', 'piggy-bank', 'green', 'Як заощаджувати', 'Що можна отримати і де дешевше'],
    ];
    el.innerHTML = `
      <div class="hello"><h2>${hello}${name ? ', ' + esc(name) : ''}!</h2><p class="muted">${UI.cap(now.toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' }))}</p></div>
      <a class="sos-bar" href="#sos"><span class="pulse">${ico('siren')}</span><span style="flex:1"><b>Екстрена допомога</b><span>Швидка 112 · Поліція 110 · Лікар 116 117</span></span>${ico('chevron-right')}</a>
      ${callBar()}
      <button class="search fake" data-go="search">${ico('search')}<span>Знайти: лікар, лист, слово…</span></button>
      ${remindBlock(2)}
      <div class="big-tiles stagger">${big.map(t => `<button class="big-tile" data-go="${t[0]}"><span class="badge-ico ${t[2]}">${ico(t[1])}</span><span class="tx"><b>${t[3]}</b><span>${t[4]}${t[5] != null ? ` <b class="num ${t[5] < 0 ? 'neg' : 'pos'}" data-count="${t[5]}"></b>` : ''}</span></span>${ico('chevron-right')}</button>`).join('')}</div>
      <div class="row" style="justify-content:center"><button class="btn soft" data-go="more" style="min-height:3.4rem">${ico('menu')}Усі розділи</button><button class="btn ghost" data-act="add" style="min-height:3.4rem">${ico('plus')}Записати витрату</button></div>`;
    el.classList.add('stack');
  }

  App.views.home = {
    title: 'Головна',
    render(el) {
      if (Store.s.settings.simple !== false) return simpleHome(el);
      const now = new Date(), h = now.getHours(), name = (Store.s.profile.name || '').trim().split(/\s+/)[0];
      const hello = h < 5 ? 'Доброї ночі' : h < 12 ? 'Доброго ранку' : h < 18 ? 'Добрий день' : 'Добрий вечір';
      const m = Store.ym(now), s = App.monthSummary(m);
      const all = window.PHRASES.flatMap(c => c.list), ph = all[Math.floor(now / 864e5) % all.length];
      const tip = window.TIPS[Math.floor(now / 864e5) % window.TIPS.length];
      const pays = Store.recurringFor(m).filter(r => !r.paid && r.type !== 'inc').slice(0, 3), evs = upcoming().slice(0, 3);
      const empty = !Store.s.tx.length && !Store.s.recurring.length;
      const tiles = [
        ['add', 'plus', 'Записати витрату', 'або дохід', ''],
        ['sos', 'siren', 'Екстрена допомога', '112 · 110 · 116 117', 'red'],
        ['dir', 'map-pin', 'Довідник', 'Трір, район, Люксембург', ''],
        ['german', 'languages', 'Німецька', 'фрази з озвученням', 'amber'],
        ['guides', 'file-text', 'Як діяти', 'покрокові інструкції', ''],
        ['docs', 'notebook-pen', 'Документи та листи', 'готові шаблони', 'amber'],
        ['benefits', 'badge-euro', 'Допомога і пільги', 'суми і права', 'green'],
        ['p24', 'flag', '§ 24: статус і права', 'для біженців з України', 'amber'],
        ['kur', 'heart-pulse', 'Санаторії', 'як отримати путівку', 'red'],
        ['city', 'sparkles', 'Місто і дозвілля', 'події, знижки, проїзд', ''],
        ['lux', 'globe', 'Люксембург', 'поїздки, ціни, адреси', 'green'],
        ['telecom', 'wifi', 'Зв’язок та інтернет', 'оператори і тарифи', ''],
        ['card', 'id-card', 'Моя картка', 'дані для лікарів', 'red'],
      ];
      el.innerHTML = `
        <div class="hero"><h2>${hello}${name ? ', ' + esc(name) : ''}!</h2>
          <p>${UI.cap(now.toLocaleDateString('uk-UA', { weekday: 'long', day: 'numeric', month: 'long' }))} · <span class="de">${now.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</span></p>
          ${empty ? `<p style="margin-top:.9rem">Почніть із розділу «Фінанси → Платежі»: внесіть пенсію, допомогу та оренду — і застосунок покаже, скільки можна витрачати на день.</p>
          <div class="row" style="margin-top:.8rem;position:relative;z-index:1"><a class="btn accent" href="#money/pay">${ico('repeat')}Внести платежі</a><a class="btn" style="background:rgba(255,255,255,.18)" href="#card">${ico('id-card')}Заповнити картку</a></div>` : `
          <div class="hero-stats">
            <div class="hero-stat"><small>Вільно до кінця місяця</small><b data-count="${s.free}"></b></div>
            ${s.daysLeft ? `<div class="hero-stat"><small>Можна витрачати на день</small><b data-count="${s.perDay}"></b></div>` : ''}
            <div class="hero-stat"><small>Витрачено цього місяця</small><b data-count="${s.exp}"></b></div>
          </div>`}
        </div>
        <button class="search fake" data-go="search">${ico('search')}<span>Знайти: лікар, лист, слово…</span></button>
        ${remindBlock()}
        <div class="grid g4 stagger">${tiles.map(t => `<button class="tile" ${t[0] === 'add' ? 'data-act="add"' : `data-go="${t[0]}"`}><span class="badge-ico ${t[4]}">${ico(t[1])}</span><b>${t[2]}</b><span>${t[3]}</span></button>`).join('')}</div>
        <div class="grid g2">
          <div class="card"><div class="row"><h2 style="flex:1;margin:0">Найближчі зустрічі</h2><a class="btn ghost sm" href="#events">Усі</a></div>
            <div class="list">${evs.map(eventRow).join('') || `<div class="muted" style="padding:.8rem 0">Записів немає. Внесіть прийом у лікаря чи у відомстві, щоб не забути.</div>`}</div>
            <button class="btn soft sm" data-act="add-event" style="margin-top:.4rem">${ico('plus')}Додати</button></div>
          <div class="card"><div class="row"><h2 style="flex:1;margin:0">Скоро платити</h2><a class="btn ghost sm" href="#money/pay">Усі</a></div>
            <div class="list">${pays.map(r => `<div class="item"><span class="badge-ico">${ico(Store.CATS[r.cat].ic)}</span><span class="body"><b>${esc(r.name)}</b><span>${r.day}-го числа</span></span><span class="amt num">${eur(r.amount)}</span></div>`).join('') || `<div class="muted" style="padding:.8rem 0">Усі платежі місяця відмічено або ще не внесено.</div>`}</div></div>
        </div>
        <div class="grid g2">
          <div class="card phrase-card"><div class="small muted" style="font-weight:700;margin-bottom:.3rem">ФРАЗА ДНЯ</div>
            <div class="row" style="flex-wrap:nowrap"><div style="flex:1" class="tap" data-say="${esc(ph[0])}"><div class="de">${esc(ph[0])}</div><div class="muted small">[${esc(ph[2])}]</div><div>${esc(ph[1])}</div></div>
            <button class="btn soft icon" data-say="${esc(ph[0])}" aria-label="Прослухати">${ico('volume-2')}</button></div></div>
          <div class="card"><div class="small muted" style="font-weight:700;margin-bottom:.3rem">ПОРАДА ДНЯ</div><div>${tip}</div></div>
        </div>`;
      el.classList.add('stack');
    },
    actions: Object.assign({ add: () => App.addTx(), 'rem-done': el => App.remindDone(el) }, evActions),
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
