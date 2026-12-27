/* Напоминания: короткая анкета о ситуации человека → список дел со сроками и готовыми письмами. */
(function () {
  const { ico, esc, fmtDate } = UI;
  const sit = () => (Store.s.situation = Store.s.situation || {});
  const doneMap = () => (Store.s.remDone = Store.s.remDone || {});
  const YES_NO = [['yes', 'Да'], ['no', 'Нет']];

  /* Вопросы анкеты. show — условие, при котором вопрос задаётся. */
  const STEPS = [
    { k: 'grusi', q: 'Вы получаете пособие Grundsicherung от Sozialamt?', hint: 'Это ежемесячные деньги на жизнь и оплату квартиры для людей пенсионного возраста.', opts: [['yes', 'Да, получаю'], ['applied', 'Подал заявление и жду ответа'], ['no', 'Нет']] },
    { k: 'grusiEnd', date: 1, q: 'До какой даты вам назначено пособие?', hint: 'Дата стоит в решении (Bescheid) в строке «Bewilligungszeitraum … bis …». Не нашли — пропустите вопрос.', show: s => s.grusi === 'yes' },
    { k: 'permit', q: 'Какой у вас вид на жительство?', hint: 'Это пластиковая карточка «Aufenthaltstitel».', opts: [['p24', 'По § 24 — временная защита (Украина)'], ['other', 'Другой, со сроком действия'], ['none', 'Бессрочный или немецкое гражданство']] },
    { k: 'permitEnd', date: 1, q: 'До какой даты действует карточка вида на жительство?', hint: 'Дата на лицевой стороне: «gültig bis». Карточки § 24 сейчас продлены до 4 марта 2027 года.', show: s => s.permit === 'p24' || s.permit === 'other' },
    { k: 'passEnd', date: 1, q: 'До какой даты действует ваш заграничный паспорт?', hint: 'Новый паспорт оформляют долго — приложение напомнит за полгода. Не знаете — пропустите.' },
    { k: 'health', q: 'С каким документом вы ходите к врачу?', hint: 'Посмотрите, что вы показываете в регистратуре.', opts: [['kasse', 'Карта больничной кассы (AOK, TK, Barmer и другие)'], ['sozcard', 'Карта здоровья, которую выдал Sozialamt'], ['schein', 'Бумажные талоны (Behandlungsschein)'], ['none', 'Ничего нет']] },
    { k: 'befreit', q: 'Есть ли у вас на этот год освобождение от доплат за лекарства?', hint: 'Это карточка или письмо кассы «Befreiungsausweis». С ней в аптеке не берут доплату 7,50–15 €.', opts: YES_NO, show: s => s.health === 'kasse' || s.health === 'sozcard' },
    { k: 'rundfunk', q: 'Вы освобождены от сбора за радио и телевидение?', hint: 'Сбор «Rundfunkbeitrag» — 18,36 € в месяц. Получателей пособия освобождают, но только по заявлению.', opts: [['yes', 'Да, освобождён'], ['no', 'Нет или не знаю']] },
    { k: 'rundfunkEnd', date: 1, q: 'До какой даты действует освобождение от сбора?', hint: 'Дата есть в письме от Beitragsservice. Не нашли — пропустите.', show: s => s.rundfunk === 'yes' },
    { k: 'sba', q: 'Есть ли у вас удостоверение инвалида?', hint: 'Немецкий «Schwerbehindertenausweis» — зелёная или зелёно-оранжевая карточка.', opts: [['g', 'Есть, со знаком G или aG'], ['yes', 'Есть, без этих знаков'], ['no', 'Нет']] },
    { k: 'sbaEnd', date: 1, q: 'До какой даты действует удостоверение инвалида?', hint: 'Если на нём написано «unbefristet» (бессрочно) — пропустите вопрос.', show: s => s.sba === 'g' || s.sba === 'yes' },
    { k: 'mehr', q: 'Получаете ли вы надбавку к пособию за знак G?', hint: 'Надбавка «Mehrbedarf» — около 96 € в месяц. Она указана отдельной строкой в решении о пособии.', opts: [['yes', 'Да'], ['no', 'Нет или не знаю']], show: s => s.sba === 'g' && s.grusi === 'yes' },
    { k: 'pflege', q: 'Нужна ли вам помощь в быту?', hint: 'Мыться, одеваться, готовить, принимать лекарства, ходить.', opts: [['yes', 'У меня уже есть степень ухода (Pflegegrad)'], ['need', 'Мне трудно, но степени ухода нет'], ['no', 'Справляюсь сам']] },
    { k: 'uapension', q: 'Вы получаете пенсию из Украины?', hint: 'Чтобы её не остановили, раз в год нужно подтверждать личность в Пенсионном фонде Украины.', opts: YES_NO },
    { k: 'vollmacht', q: 'Есть ли у вас доверенность на близкого человека?', hint: 'Документ «Vollmacht»: сын, дочь или друг может решать дела в ведомствах за вас.', opts: YES_NO },
    { k: 'contractEnd', date: 1, q: 'Есть ли у вас договор на телефон или интернет со сроком?', hint: 'Если хотите его закончить, впишите дату окончания — приложение напомнит вовремя расторгнуть. Нет договора — пропустите.' },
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

    if (s.grusi === 'no') add({ key: 'grusi-no', lvl: 'tip', title: 'Не хватает денег на жизнь?', text: 'Подайте короткое заявление на пособие до конца месяца — тогда деньги начислят уже за этот месяц.', tpl: 'grusi' });
    if (s.grusi === 'applied') add({ key: 'grusi-applied', lvl: 'tip', title: 'Сдайте анкету и документы в срок', text: 'Sozialamt присылает письмо со сроком. Не успеваете — попросите продлить срок.', tpl: 'frist' });
    if (s.grusi === 'yes' && !s.grusiEnd) add({ key: 'grusi-nodate', lvl: 'tip', title: 'Впишите дату окончания пособия', text: 'Тогда приложение вовремя напомнит о продлении. Дата есть в решении (Bescheid).', go: 'remind/setup', goLabel: 'Вписать дату' });
    dated('weiter', s.grusiEnd, 42, 35, { title: 'Продлить пособие Grundsicherung', text: 'Пособие само не продлевается. Подайте заявление о продлении и приложите выписки со счёта.', tpl: 'weiter', overText: 'Срок пособия истёк. Подайте заявление сегодня — за каждый пропущенный месяц деньги не заплатят.' });

    if (s.permit === 'p24' && s.permitEnd) dated('p24', s.permitEnd, 30, 75, { title: 'Проверьте продление карточки § 24', text: 'Посмотрите в разделе «§ 24», продлены ли карточки автоматически. Если нет — подайте заявление о продлении.', tpl: 'verl', go: 'p24', goLabel: 'Открыть раздел § 24' });
    if (s.permit === 'other') dated('permit', s.permitEnd, 60, 45, { title: 'Продлить вид на жительство', text: 'Заявление нужно подать до окончания срока карточки. Запись в Ausländerbehörde — через 115.', tpl: 'verl' });
    dated('pass', s.passEnd, 180, 30, { title: 'Оформить новый заграничный паспорт', text: 'С просроченным паспортом нельзя ездить и трудно продлевать документы. Паспорта граждан Украины оформляют консульство во Франкфурте и центры «Документ».', go: 'dir/ua', goLabel: 'Адреса консульства' });

    if (s.health === 'schein') {
      const q = Math.floor(now.getMonth() / 3), start = new Date(y, q * 3, 1), next = new Date(y, q * 3 + 3, 1);
      const since = Math.round((now - start) / DAY), until = daysTo(next);
      if (since <= 30) add({ key: 'schein-' + iso(start), lvl: 'now', title: 'Получить талон к врачу на этот квартал', text: 'Начался новый квартал — нужен новый талон (Behandlungsschein), к зубному врачу отдельный.', tpl: 'schein' });
      else if (until <= 14) add({ key: 'schein-' + iso(next), lvl: 'soon', due: iso(next), title: 'Скоро новый квартал — нужен новый талон к врачу', text: 'Подайте заявление заранее, чтобы талон был на руках с первых дней квартала.', tpl: 'schein' });
    }
    if (s.health === 'none' && s.grusi === 'yes') add({ key: 'health-none', lvl: 'now', title: 'Оформить карту здоровья', text: 'Без неё врач не примет бесплатно. Получателям пособия её выдаёт Sozialamt.', tpl: 'schein' });
    if ((s.health === 'kasse' || s.health === 'sozcard') && s.befreit === 'no') add({ key: 'befreit-' + y, lvl: 'tip', title: 'Собирайте чеки из аптеки', text: 'Когда доплаты за год достигнут 135,12 € (хронически больным — 67,56 €), касса освободит вас от них до конца года.', tpl: 'zuzahlung' });
    if (s.befreit === 'yes' && now.getMonth() === 0) add({ key: 'befreit-new-' + y, lvl: 'soon', title: 'Новый год — оформите освобождение от доплат заново', text: 'Освобождение действует только один календарный год. Новую справку Muster 55 касса просит не всегда — сначала спросите.', tpl: 'zuzahlung' });

    if (s.rundfunk === 'no' && s.grusi === 'yes') add({ key: 'rundfunk-no', lvl: 'now', title: 'Перестать платить сбор за радио и ТВ', text: 'Получатели пособия не платят 18,36 € в месяц — но только после заявления. Освобождают и за прошлые месяцы.', tpl: 'rundfunk' });
    dated('rundfunk', s.rundfunkEnd, 45, 30, { title: 'Продлить освобождение от сбора за ТВ', text: 'Отправьте заявление снова и приложите новое решение о пособии.', tpl: 'rundfunk' });

    dated('sba', s.sbaEnd, 90, 30, { title: 'Продлить удостоверение инвалида', text: 'Заявление подают в Landesamt für Soziales за три месяца до окончания срока.', go: 'dir/amt', goLabel: 'Адрес ведомства' });
    if (s.mehr === 'no') add({ key: 'mehr', lvl: 'now', title: 'Попросить надбавку 17 % за знак G', text: 'Вам положено около 96 € в месяц дополнительно. О ней нужно заявить самому. Платят с месяца, в котором вышло решение о знаке G, — не откладывайте.', tpl: 'mehrbedarf' });
    if (s.pflege === 'need') add({ key: 'pflege', lvl: 'now', title: 'Подать на степень ухода (Pflegegrad)', text: 'Вы можете получить деньги и помощь по уходу. Выплаты считают с месяца подачи заявления.', tpl: 'pflege' });
    if (s.uapension === 'yes') {
      const end = y + '-12-31', left = daysTo(end);
      if (left <= 92) add({ key: 'uapension-' + y, lvl: left <= 30 ? 'now' : 'soon', due: end, title: 'Подтвердить личность в Пенсионном фонде Украины', text: 'Это нужно сделать до 31 декабря, иначе украинскую пенсию приостановят.', go: 'p24', goLabel: 'Как это сделать' });
    }
    dated('contract', s.contractEnd, 45, 30, { title: 'Расторгнуть договор на телефон или интернет', text: 'Письмо о расторжении должно прийти не позже чем за месяц до окончания, иначе договор продлится.', tpl: 'kuendigung' });
    if (s.vollmacht === 'no') add({ key: 'vollmacht', lvl: 'tip', title: 'Оформить доверенность на близкого человека', text: 'Если вы заболеете, без доверенности родные не смогут решать ваши дела в ведомствах.', tpl: 'vollmacht' });

    const order = { over: 0, now: 1, soon: 2, tip: 3, later: 4 };
    return out.sort((a, b) => order[a.lvl] - order[b.lvl] || (a.due || '9').localeCompare(b.due || '9'));
  }
  App.reminders = compute;
  /** Передать список дел телефону: Android покажет уведомление, даже если приложение закрыто. */
  App.syncNotify = () => {
    if (!(window.AndroidBridge && window.AndroidBridge.setReminders)) return;
    const items = compute().filter(r => r.lvl !== 'tip').map(r => ({ t: r.title, from: r.from || Store.today() }));
    try { window.AndroidBridge.setReminders(JSON.stringify({ title: 'Опора: пора заняться делами', more: 'и ещё', items })); } catch (e) { }
  };
  App.remindReady = () => Object.keys(sit()).length > 0;

  const LVL = { over: ['hot', 'Срок прошёл'], now: ['hot', 'Сделать сейчас'], soon: ['sun', 'Скоро'], tip: ['', 'Совет'], later: ['', 'Позже'] };
  function when(r) {
    if (!r.due) return '';
    const d = daysTo(r.due);
    if (r.lvl === 'over') return 'срок прошёл';
    if (d < 0) return 'лучше не откладывать';
    if (d === 0) return 'подать сегодня';
    return 'подать до ' + fmtDate(r.due);
  }
  /** Листок календаря с днём срока: крупное число и месяц. */
  const sheet = d => `<span class="pp-leaf" aria-hidden="true"><b>${parse(d).getDate()}</b><i>${fmtDate(d).replace(/[\d\s.]+/g, '')}</i></span>`;
  /** Карточка одного дела — используется и на главной. */
  App.remindCard = (r, compact) => {
    // на листке — день, до которого подать; срок уже прошёл — последний день документа; рекомендованный день миновал — колокольчик
    const L = LVL[r.lvl], day = r.lvl === 'over' ? r.end : r.due && daysTo(r.due) >= 0 ? r.due : '';
    return `<section class="rem ${r.lvl}"><div class="rem-top">${day ? sheet(day) : ART.pic(r.lvl === 'tip' ? 'book' : 'bell', r.lvl === 'tip' ? 's' : 'y')}
      <div><span class="rem-lvl ${L[0]}">${L[1]}</span><h2>${esc(r.title)}</h2>${r.due && r.lvl !== 'over' ? `<b class="rem-when">${when(r)}</b>` : ''}</div></div>
      ${compact ? '' : `<p>${esc(r.lvl === 'over' && r.overText ? r.overText : r.text)}</p>`}
      <div class="rem-acts">${r.tpl ? `<a class="btn" href="#docs/${r.tpl}">${ico('notebook-pen')}Открыть готовое письмо</a>` : ''}${r.go ? `<a class="btn ${r.tpl ? 'ghost' : ''}" href="#${r.go}">${esc(r.goLabel)}</a>` : ''}
      ${r.lvl === 'later' ? '' : `<button class="btn ghost" data-act="rem-done" data-key="${esc(r.key)}">${ico('check')}Сделано</button>`}</div></section>`;
  };
  App.remindDone = el => { doneMap()[el.dataset.key] = Store.today(); Store.save(); App.syncNotify(); UI.toast('Отмечено как сделанное'); App.refresh(); };

  /* ---------- анкета ---------- */
  let step = 0;
  function setupHtml() {
    const list = active(); step = Math.max(0, Math.min(step, list.length - 1));
    const st = list[step], s = sit(), val = s[st.k] || '';
    return `<div class="wz"><div class="pp-stubs" aria-hidden="true">${list.map((x, i) => `<i class="${i < step ? 'was' : i === step ? 'now' : ''}"></i>`).join('')}</div>
      <p class="wz-n">Вопрос ${step + 1} из ${list.length}</p>
      <h2>${esc(st.q)}</h2><p class="wz-hint">${esc(st.hint)}</p>
      ${st.date ? `<label class="field big"><input type="date" id="wz-date" value="${esc(val)}" aria-label="${esc(st.q)}"></label><button class="btn main" data-act="wz-next">Дальше${ico('arrow-right')}</button>`
        : `<div class="wz-opts">${st.opts.map(o => `<button class="${val === o[0] ? 'on' : ''}" ${val === o[0] ? 'aria-pressed="true"' : ''} data-act="wz-pick" data-v="${o[0]}"><span>${esc(o[1])}</span>${ico(val === o[0] ? 'circle-check' : 'chevron-right')}</button>`).join('')}</div>`}
      <div class="wz-foot">${step > 0 ? `<button class="btn ghost" data-act="wz-back">${ico('arrow-left')}Назад</button>` : ''}<button class="btn ghost" data-act="wz-skip">${st.date ? 'Пропустить' : 'Не знаю'}</button></div></div>
      <p class="pp-foot">Ответы хранятся только на вашем устройстве. Их можно изменить в любой момент.</p>`;
  }
  const advance = () => { if (step >= active().length - 1) { step = 0; UI.toast('Готово! Напоминания составлены'); App.syncNotify(); App.go('remind'); } else { step++; App.refresh(); } };

  App.views.remind = {
    title: p => p === 'setup' ? 'Моя ситуация' : 'Напоминания',
    back: p => p === 'setup' ? 'remind' : null,
    render(el, p) {
      el.classList.add('pp');
      if (p === 'setup') { el.innerHTML = setupHtml(); return; }
      if (!App.remindReady()) {
        el.innerHTML = `<section class="pp-hero">${ART.pic('bell', 's')}<div><h2>Приложение подскажет, что и когда подать</h2><p>Ответьте на несколько простых вопросов о себе. После этого здесь и на главной странице появится список дел: какое письмо отправить, до какого числа, и кнопка с готовым текстом.</p>
          <button class="btn main" data-go="remind/setup">Начать — это 3 минуты${ico('arrow-right')}</button></div></section>`;
        return;
      }
      const all = compute(), urgent = all.filter(r => r.lvl !== 'later' && r.lvl !== 'tip'), tips = all.filter(r => r.lvl === 'tip'), later = all.filter(r => r.lvl === 'later');
      const done = Object.keys(doneMap()).length;
      el.innerHTML = `${urgent.length ? `<div class="rems">${urgent.map(r => App.remindCard(r)).join('')}</div>` : `<section class="pp-hero">${ART.pic('tea', 's')}<div><h2>Срочных дел нет</h2><p>Когда приблизится срок, напоминание появится здесь и на главной странице.</p></div></section>`}
        ${later.length ? `<h2 class="pp-h">Сроки на будущее</h2><ul class="rem-later pp-sec">${later.map(r => `<li>${sheet(r.due)}<span><b>${esc(r.title)}</b>${when(r)}</span></li>`).join('')}</ul>` : ''}
        ${tips.length ? `<h2 class="pp-h">Полезно сделать</h2><div class="rems">${tips.map(r => App.remindCard(r)).join('')}</div>` : ''}
        <div class="rem-acts"><button class="btn ghost" data-go="remind/setup">${ico('pencil')}Изменить ответы анкеты</button>${done ? `<button class="btn ghost" data-act="rem-reset">Вернуть сделанные (${done})</button>` : ''}</div>
        ${UI.isAndroid() ? `<p class="pp-lead">Телефон сам покажет уведомление утром, когда подойдёт срок, — даже если приложение закрыто. Разрешите приложению показывать уведомления.</p>` : ''}
        <p class="pp-lead">Напоминания видны, когда вы открываете приложение, — заглядывайте хотя бы раз в неделю. Получили новое решение с новой датой — нажмите «Изменить ответы анкеты» и впишите её.</p>`;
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
