/* Создано tools/build-uk.js — не править вручную. */
/* Напоминания: короткая анкета о ситуации человека → список дел со сроками и готовыми письмами. */
(function () {
  const { ico, esc, fmtDate } = UI;
  const sit = () => (Store.s.situation = Store.s.situation || {});
  const doneMap = () => (Store.s.remDone = Store.s.remDone || {});
  const YES_NO = [['yes', 'Так'], ['no', 'Ні']];

  /* Вопросы анкеты. show — условие, при котором вопрос задаётся. */
  const STEPS = [
    { k: 'grusi', q: 'Ви отримуєте допомогу Grundsicherung від Sozialamt?', hint: 'Це щомісячні гроші на життя та оплату квартири для людей пенсійного віку.', opts: [['yes', 'Так, отримую'], ['applied', 'Заяву подано, чекаю на відповідь'], ['no', 'Ні']] },
    { k: 'grusiEnd', date: 1, q: 'До якої дати вам призначено допомогу?', hint: 'Дата вказана в рішенні (Bescheid) у рядку «Bewilligungszeitraum … bis …». Не знайшли — пропустіть запитання.', show: s => s.grusi === 'yes' },
    { k: 'permit', q: 'Яка у вас посвідка на проживання?', hint: 'Це пластикова картка «Aufenthaltstitel».', opts: [['p24', 'За § 24 — тимчасовий захист (Україна)'], ['other', 'Інша, з терміном дії'], ['none', 'Безстрокова або німецьке громадянство']] },
    { k: 'permitEnd', date: 1, q: 'До якої дати дійсна картка посвідки на проживання?', hint: 'Дата на лицьовому боці: «gültig bis». Картки § 24 зараз продовжено до 4 березня 2027 року.', show: s => s.permit === 'p24' || s.permit === 'other' },
    { k: 'passEnd', date: 1, q: 'До якої дати дійсний ваш закордонний паспорт?', hint: 'Новий паспорт оформлюють довго — застосунок нагадає за пів року. Не знаєте — пропустіть.' },
    { k: 'health', q: 'З яким документом ви ходите до лікаря?', hint: 'Подивіться, що ви показуєте в реєстратурі.', opts: [['kasse', 'Картка лікарняної каси (AOK, TK, Barmer та інші)'], ['sozcard', 'Картка здоров’я, яку видав Sozialamt'], ['schein', 'Паперові талони (Behandlungsschein)'], ['none', 'Нічого немає']] },
    { k: 'befreit', q: 'Чи є у вас на цей рік звільнення від доплат за ліки?', hint: 'Це картка або лист каси «Befreiungsausweis». З нею в аптеці не беруть доплату 5–10 €.', opts: YES_NO, show: s => s.health === 'kasse' || s.health === 'sozcard' },
    { k: 'rundfunk', q: 'Вас звільнено від збору за радіо й телебачення?', hint: 'Збір «Rundfunkbeitrag» — 18,36 € на місяць. Отримувачів допомоги звільняють, але тільки за заявою.', opts: [['yes', 'Так, звільнено'], ['no', 'Ні або не знаю']] },
    { k: 'rundfunkEnd', date: 1, q: 'До якої дати діє звільнення від збору?', hint: 'Дата є в листі від Beitragsservice. Не знайшли — пропустіть.', show: s => s.rundfunk === 'yes' },
    { k: 'sba', q: 'Чи є у вас посвідчення особи з інвалідністю?', hint: 'Німецьке «Schwerbehindertenausweis» — зелена або зелено-помаранчева картка.', opts: [['g', 'Є, з позначкою G або aG'], ['yes', 'Є, без цих позначок'], ['no', 'Ні']] },
    { k: 'sbaEnd', date: 1, q: 'До якої дати дійсне посвідчення особи з інвалідністю?', hint: 'Якщо на ньому написано «unbefristet» (безстроково) — пропустіть запитання.', show: s => s.sba === 'g' || s.sba === 'yes' },
    { k: 'mehr', q: 'Чи отримуєте ви надбавку до допомоги за позначку G?', hint: 'Надбавка «Mehrbedarf» — близько 96 € на місяць. Вона вказана окремим рядком у рішенні про допомогу.', opts: [['yes', 'Так'], ['no', 'Ні або не знаю']], show: s => s.sba === 'g' && s.grusi === 'yes' },
    { k: 'pflege', q: 'Чи потрібна вам допомога в побуті?', hint: 'Митися, одягатися, готувати, приймати ліки, ходити.', opts: [['yes', 'У мене вже є ступінь догляду (Pflegegrad)'], ['need', 'Мені важко, але ступеня догляду немає'], ['no', 'Даю собі раду без допомоги']] },
    { k: 'uapension', q: 'Ви отримуєте пенсію з України?', hint: 'Щоб її не зупинили, раз на рік потрібно підтверджувати особу в Пенсійному фонді України.', opts: YES_NO },
    { k: 'vollmacht', q: 'Чи є у вас довіреність на близьку людину?', hint: 'Документ «Vollmacht»: син, донька або друг може вирішувати справи у відомствах замість вас.', opts: YES_NO },
    { k: 'contractEnd', date: 1, q: 'Чи є у вас договір на телефон або інтернет із терміном дії?', hint: 'Якщо хочете його припинити, впишіть дату закінчення — застосунок нагадає вчасно розірвати. Немає договору — пропустіть.' },
  ];
  const active = () => STEPS.filter(st => !st.show || st.show(sit()));

  /* ---------- расчёт напоминаний ---------- */
  const DAY = 864e5, parse = d => new Date(d + 'T12:00'), iso = d => Store.ymd(d);
  const addDays = (d, n) => new Date(parse(d).getTime() + n * DAY);
  const daysTo = d => Math.round((parse(typeof d === 'string' ? d : iso(d)) - parse(Store.today())) / DAY);

  /** Список дел: { key, lvl: over|now|soon|later|tip, title, text, due, tpl, go, goLabel }. */
  function compute() {
    const s = sit(), out = [], now = new Date(), y = now.getFullYear();
    const add = r => { if (!doneMap()[r.key]) out.push(r); };
    /** Дело со сроком: подать нужно до даты due; показываем за lead дней. */
    const dated = (key, end, before, lead, r) => {
      if (!end) return;
      const due = iso(addDays(end, -before)), left = daysTo(due), toEnd = daysTo(end);
      if (left > lead) { add(Object.assign({ key: key + end, lvl: 'later', due, from: iso(addDays(due, -lead)) }, r)); return; }
      add(Object.assign({ key: key + end, due, lvl: toEnd < 0 ? 'over' : left <= 14 ? 'now' : 'soon', end }, r));
    };

    if (s.grusi === 'no') add({ key: 'grusi-no', lvl: 'tip', title: 'Не вистачає грошей на життя?', text: 'Подайте коротку заяву на допомогу до кінця місяця — тоді гроші нарахують уже за цей місяць.', tpl: 'grusi' });
    if (s.grusi === 'applied') add({ key: 'grusi-applied', lvl: 'tip', title: 'Здайте анкету й документи вчасно', text: 'Sozialamt надсилає лист зі строком. Не встигаєте — попросіть продовжити строк.', tpl: 'frist' });
    if (s.grusi === 'yes' && !s.grusiEnd) add({ key: 'grusi-nodate', lvl: 'tip', title: 'Впишіть дату закінчення допомоги', text: 'Тоді застосунок вчасно нагадає про продовження. Дата є в рішенні (Bescheid).', go: 'remind/setup', goLabel: 'Вписати дату' });
    dated('weiter', s.grusiEnd, 42, 35, { title: 'Продовжити допомогу Grundsicherung', text: 'Допомога сама не продовжується. Подайте заяву про продовження і додайте виписки з рахунку.', tpl: 'weiter', overText: 'Строк допомоги минув. Подайте заяву сьогодні — за кожен пропущений місяць гроші не заплатять.' });

    if (s.permit === 'p24' && s.permitEnd) dated('p24', s.permitEnd, 30, 75, { title: 'Перевірте продовження картки § 24', text: 'Подивіться в розділі «§ 24», чи продовжено картки автоматично. Якщо ні — подайте заяву про продовження.', tpl: 'verl', go: 'p24', goLabel: 'Відкрити розділ § 24' });
    if (s.permit === 'other') dated('permit', s.permitEnd, 60, 45, { title: 'Продовжити посвідку на проживання', text: 'Заяву потрібно подати до закінчення терміну дії картки. Запис до Ausländerbehörde — через 115.', tpl: 'verl' });
    dated('pass', s.passEnd, 180, 30, { title: 'Оформити новий закордонний паспорт', text: 'З простроченим паспортом не можна їздити і важко продовжувати документи. Паспорти громадян України оформлюють консульство у Франкфурті та центри «Документ».', go: 'dir/ua', goLabel: 'Адреси консульства' });

    if (s.health === 'schein') {
      const q = Math.floor(now.getMonth() / 3), start = new Date(y, q * 3, 1), next = new Date(y, q * 3 + 3, 1);
      const since = Math.round((now - start) / DAY), until = daysTo(next);
      if (since <= 30) add({ key: 'schein-' + iso(start), lvl: 'now', title: 'Отримати талон до лікаря на цей квартал', text: 'Почався новий квартал — потрібен новий талон (Behandlungsschein), до стоматолога окремий.', tpl: 'schein' });
      else if (until <= 14) add({ key: 'schein-' + iso(next), lvl: 'soon', due: iso(next), title: 'Скоро новий квартал — потрібен новий талон до лікаря', text: 'Подайте заяву заздалегідь, щоб талон був на руках із перших днів кварталу.', tpl: 'schein' });
    }
    if (s.health === 'none' && s.grusi === 'yes') add({ key: 'health-none', lvl: 'now', title: 'Оформити картку здоров’я', text: 'Без неї лікар не прийме безкоштовно. Отримувачам допомоги її видає Sozialamt.', tpl: 'schein' });
    if ((s.health === 'kasse' || s.health === 'sozcard') && s.befreit === 'no') add({ key: 'befreit-' + y, lvl: 'tip', title: 'Збирайте чеки з аптеки', text: 'Коли доплати за рік досягнуть 135,12 € (для хронічно хворих — 67,56 €), каса звільнить вас від них до кінця року.', tpl: 'zuzahlung' });
    if (s.befreit === 'yes' && now.getMonth() === 0) add({ key: 'befreit-new-' + y, lvl: 'soon', title: 'Новий рік — оформіть звільнення від доплат заново', text: 'Звільнення діє лише один календарний рік.', tpl: 'zuzahlung' });

    if (s.rundfunk === 'no' && s.grusi === 'yes') add({ key: 'rundfunk-no', lvl: 'now', title: 'Перестати платити збір за радіо й ТБ', text: 'Отримувачі допомоги не платять 18,36 € на місяць — але тільки після заяви. Звільняють і за минулі місяці.', tpl: 'rundfunk' });
    dated('rundfunk', s.rundfunkEnd, 45, 30, { title: 'Продовжити звільнення від збору за ТБ', text: 'Надішліть заяву знову і додайте нове рішення про допомогу.', tpl: 'rundfunk' });

    dated('sba', s.sbaEnd, 90, 30, { title: 'Продовжити посвідчення особи з інвалідністю', text: 'Заяву подають до Landesamt für Soziales за три місяці до закінчення терміну дії.', go: 'dir/amt', goLabel: 'Адреса відомства' });
    if (s.mehr === 'no') add({ key: 'mehr', lvl: 'now', title: 'Попросити надбавку 17 % за позначку G', text: 'Вам належить близько 96 € на місяць додатково. Надбавку дають тільки за заявою і тільки з місяця подання.', tpl: 'mehrbedarf' });
    if (s.pflege === 'need') add({ key: 'pflege', lvl: 'now', title: 'Подати заяву на ступінь догляду (Pflegegrad)', text: 'Ви можете отримати гроші та допомогу з догляду. Виплати рахують із місяця подання заяви.', tpl: 'pflege' });
    if (s.uapension === 'yes') {
      const end = y + '-12-31', left = daysTo(end);
      if (left <= 92) add({ key: 'uapension-' + y, lvl: left <= 30 ? 'now' : 'soon', due: end, title: 'Підтвердити особу в Пенсійному фонді України', text: 'Це потрібно зробити до 31 грудня, інакше українську пенсію призупинять.', go: 'p24', goLabel: 'Як це зробити' });
    }
    dated('contract', s.contractEnd, 45, 30, { title: 'Розірвати договір на телефон або інтернет', text: 'Лист про розірвання має надійти не пізніше ніж за місяць до закінчення, інакше договір продовжиться.', tpl: 'kuendigung' });
    if (s.vollmacht === 'no') add({ key: 'vollmacht', lvl: 'tip', title: 'Оформити довіреність на близьку людину', text: 'Якщо ви захворієте, без довіреності рідні не зможуть вирішувати ваші справи у відомствах.', tpl: 'vollmacht' });

    const order = { over: 0, now: 1, soon: 2, tip: 3, later: 4 };
    return out.sort((a, b) => order[a.lvl] - order[b.lvl] || (a.due || '9').localeCompare(b.due || '9'));
  }
  App.reminders = compute;
  /** Передать список дел телефону: Android покажет уведомление, даже если приложение закрыто. */
  App.syncNotify = () => {
    if (!(window.AndroidBridge && window.AndroidBridge.setReminders)) return;
    const items = compute().filter(r => r.lvl !== 'tip').map(r => ({ t: r.title, from: r.from || Store.today() }));
    try { window.AndroidBridge.setReminders(JSON.stringify({ title: 'Опора: час зайнятися справами', more: 'і ще', items })); } catch (e) { }
  };
  App.remindReady = () => Object.keys(sit()).length > 0;

  const LVL = { over: ['red', 'triangle-alert', 'Строк минув'], now: ['red', 'bell', 'Зробити зараз'], soon: ['amber', 'clock', 'Скоро'], tip: ['', 'info', 'Порада'], later: ['green', 'calendar', 'Пізніше'] };
  function when(r) {
    if (!r.due) return '';
    const d = daysTo(r.due);
    if (r.lvl === 'over') return 'термін минув';
    if (d < 0) return 'краще не відкладати';
    if (d === 0) return 'подати сьогодні';
    return 'подати до ' + fmtDate(r.due);
  }
  /** Карточка одного дела — используется и на главной. */
  App.remindCard = (r, compact) => {
    const L = LVL[r.lvl];
    return `<div class="card remind ${r.lvl}"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><span class="badge-ico ${L[0]}">${ico(L[1])}</span>
      <div style="flex:1;min-width:0"><span class="pill ${L[0]}">${L[2]}</span> <span class="small muted">${when(r)}</span>
      <h3 style="margin:.25rem 0">${esc(r.title)}</h3>${compact ? '' : `<p style="margin:0">${esc(r.lvl === 'over' && r.overText ? r.overText : r.text)}</p>`}</div></div>
      <div class="row" style="margin-top:.7rem">${r.tpl ? `<a class="btn sm" href="#docs/${r.tpl}">${ico('notebook-pen')}Відкрити готовий лист</a>` : ''}${r.go ? `<a class="btn soft sm" href="#${r.go}">${esc(r.goLabel)}</a>` : ''}
      ${r.lvl === 'later' ? '' : `<button class="btn ghost sm" data-act="rem-done" data-key="${esc(r.key)}">${ico('check')}Зроблено</button>`}</div></div>`;
  };
  App.remindDone = el => { doneMap()[el.dataset.key] = Store.today(); Store.save(); App.syncNotify(); UI.toast('Позначено як зроблене'); App.refresh(); };

  /* ---------- анкета ---------- */
  let step = 0;
  function setupHtml() {
    const list = active(); step = Math.max(0, Math.min(step, list.length - 1));
    const st = list[step], s = sit(), val = s[st.k] || '';
    return `<div class="card wizard">
      <div class="bar" style="margin-bottom:1rem"><i style="width:${Math.round((step + 1) / list.length * 100)}%"></i></div>
      <div class="small muted">Запитання ${step + 1} з ${list.length}</div>
      <h2 style="margin:.3rem 0 .5rem">${esc(st.q)}</h2><p class="muted">${esc(st.hint)}</p>
      ${st.date ? `<label class="field big"><input type="date" id="wz-date" value="${esc(val)}"></label>`
        : `<div class="stack" style="margin:1rem 0">${st.opts.map(o => `<button class="btn block ${val === o[0] ? '' : 'soft'}" style="min-height:3.6rem;justify-content:flex-start;text-align:left" data-act="wz-pick" data-v="${o[0]}">${val === o[0] ? ico('circle-check') : ''}${esc(o[1])}</button>`).join('')}</div>`}
      <div class="row" style="margin-top:1rem">${step > 0 ? `<button class="btn ghost" data-act="wz-back">${ico('arrow-left')}Назад</button>` : ''}<span class="spacer"></span>
      ${st.date ? `<button class="btn ghost" data-act="wz-skip">Пропустити</button><button class="btn" data-act="wz-next">Далі${ico('arrow-right')}</button>` : `<button class="btn ghost" data-act="wz-skip">Не знаю</button>`}</div></div>
      <p class="muted small">Відповіді зберігаються тільки на вашому пристрої. Їх можна змінити будь-коли.</p>`;
  }
  const advance = () => { if (step >= active().length - 1) { step = 0; UI.toast('Готово! Нагадування складено'); App.syncNotify(); App.go('remind'); } else { step++; App.refresh(); } };

  App.views.remind = {
    title: p => p === 'setup' ? 'Моя ситуація' : 'Нагадування',
    back: p => p === 'setup' ? 'remind' : null,
    render(el, p) {
      if (p === 'setup') { el.innerHTML = setupHtml(); el.classList.add('stack'); return; }
      if (!App.remindReady()) {
        el.innerHTML = `<div class="card" style="text-align:center;padding:2rem 1.2rem"><span class="badge-ico amber" style="margin:0 auto 1rem;width:4rem;height:4rem">${ico('bell')}</span>
          <h2>Застосунок підкаже, що і коли подати</h2><p class="muted" style="max-width:34rem;margin:.6rem auto 1.2rem">Дайте відповідь на кілька простих запитань про себе. Після цього тут і на головній сторінці з’явиться список справ: який лист надіслати, до якого числа, і кнопка з готовим текстом.</p>
          <button class="btn" style="min-height:3.6rem;font-size:1.1rem" data-go="remind/setup">${ico('play')}Почати — це 3 хвилини</button></div>`;
        return;
      }
      const all = compute(), urgent = all.filter(r => r.lvl !== 'later' && r.lvl !== 'tip'), tips = all.filter(r => r.lvl === 'tip'), later = all.filter(r => r.lvl === 'later');
      const done = Object.keys(doneMap()).length;
      el.innerHTML = `${urgent.length ? `<div class="stack">${urgent.map(r => App.remindCard(r)).join('')}</div>` : `<div class="card empty">${ico('circle-check')}<div><b>Термінових справ немає</b><br>Коли наблизиться строк, нагадування з’явиться тут і на головній сторінці.</div></div>`}
        ${tips.length ? `<div class="sec-title"><h2>Корисно зробити</h2></div><div class="stack">${tips.map(r => App.remindCard(r)).join('')}</div>` : ''}
        ${later.length ? `<div class="sec-title"><h2>Строки на майбутнє</h2></div><div class="card"><div class="list">${later.map(r => `<div class="item"><span class="badge-ico green">${ico('calendar')}</span><span class="body"><b>${esc(r.title)}</b><span>${when(r)}</span></span></div>`).join('')}</div></div>` : ''}
        <div class="row"><button class="btn soft" data-go="remind/setup">${ico('pencil')}Змінити відповіді анкети</button>${done ? `<button class="btn ghost" data-act="rem-reset">Повернути зроблені (${done})</button>` : ''}</div>
        ${UI.isAndroid() ? `<div class="note info">${ico('bell')}<div>Телефон сам покаже сповіщення вранці, коли надійде строк, — навіть якщо застосунок закрито. Дозвольте застосунку показувати сповіщення.</div></div>` : ''}
        <div class="note info">${ico('info')}<div>Нагадування видно, коли ви відкриваєте застосунок, — заглядайте хоча б раз на тиждень. Отримали нове рішення з новою датою — натисніть «Змінити відповіді анкети» і впишіть її.</div></div>`;
      el.classList.add('stack');
    },
    actions: {
      'wz-pick'(el) { sit()[active()[step].k] = el.dataset.v; Store.save(); advance(); },
      'wz-next'() { const v = document.getElementById('wz-date').value; const k = active()[step].k; if (v) sit()[k] = v; else delete sit()[k]; Store.save(); advance(); },
      'wz-skip'() { const st = active()[step]; if (!sit()[st.k]) sit()[st.k] = st.date ? '' : 'skip'; Store.save(); advance(); },
      'wz-back'() { step--; App.refresh(); },
      'rem-done': el => App.remindDone(el),
      'rem-reset'() { Store.s.remDone = {}; Store.save(); App.refresh(); },
    },
  };
})();
