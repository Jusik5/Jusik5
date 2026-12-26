/* Создано tools/build-uk.js — не править вручную. */
/* Финансы: обзор, операции, план расходов, регулярные платежи, цели, список покупок. */
(function () {
  const { ico, esc, eur, eur0, fmtDate, monthName, toast } = UI;
  const C = Store.CATS;
  let month = Store.ym(new Date());
  const TABS = [['', 'Огляд'], ['tx', 'Операції'], ['plan', 'План'], ['pay', 'Платежі'], ['goals', 'Цілі'], ['shop', 'Покупки']];
  /* Свои рисунки раздела: монеты и записная книжка с полосами. */
  ART.A.fincoin = '<circle class=\"y\" cx=\"44\" cy=\"34\" r=\"24\"/><circle class=\"ln\" cx=\"44\" cy=\"34\" r=\"17\"/><path class=\"ln\" d=\"M51 27c-9-7-17 0-17 7s8 14 17 7M30 31h14M30 37h14\"/><path class=\"r\" d=\"M58 60h46v9H58zM54 71h46v9H54z\"/><path class=\"n\" d=\"M60 49h46v9H60z\"/><path class=\"n\" d=\"M16 66h30v14H16z\"/><path class=\"p\" d=\"M22 71h18v4H22z\"/>';
  ART.A.finplan = '<path class=\"p\" d=\"M24 8h72v74H24z\"/><path class=\"r\" d=\"M24 8h72v12H24z\"/><path class=\"y\" d=\"M34 30h48v9H34z\"/><path class=\"s\" d=\"M34 46h30v9H34z\"/><path class=\"r\" d=\"M34 62h40v9H34z\"/>';

  const shift = d => { const [y, m] = month.split('-').map(Number); month = Store.ym(new Date(y, m - 1 + d, 1)); App.refresh(); };
  const cat = k => C[k] || C.other;

  function txForm(t) {
    const isNew = !t || !t.id;
    UI.form({
      title: isNew ? 'Новий запис' : 'Змінити запис', draftKey: isNew && !(t && (t.amount || t.note)) ? 'tx' + (t && t.type ? '-' + t.type : '') : null,
      values: Object.assign({ type: 'exp', cat: 'food', date: month === Store.ym(new Date()) ? Store.today() : month + '-01', amount: '', note: '' }, t),
      fields: [
        ...(isNew ? [{ type: 'html', html: `<button type="button" class="btn soft block" data-scan>${ico('camera')}<span>Зняти чек — сума впишеться сама</span></button>` }] : []),
        { k: 'type', type: 'seg', options: [['exp', 'Витрата'], ['inc', 'Дохід']] },
        { k: 'amount', label: 'Сума', type: 'money', big: true, required: true, autofocus: true },
        { k: 'cat', label: 'Категорія', type: 'cat', catType: v => v.type },
        { k: 'date', label: 'Дата', type: 'date', required: true },
        { k: 'note', label: 'Нотатка (необов’язково)', placeholder: 'наприклад: Aldi, аптека…' },
      ],
      onSave(v) { v.ts = v.ts || Date.now(); Store.upsert('tx', v); toast(isNew ? 'Записано' : 'Збережено'); App.refresh(); },
      onDelete: isNew ? null : v => { Store.remove('tx', v.id); toast('Видалено', 'trash-2'); App.refresh(); },
    });
  }
  App.addTx = txForm;

  const plus = t => t.type === 'inc' ? '+' : '−';
  const txRow = t => `<button class="fin-row" data-act="edit-tx" data-id="${t.id}">
    <span class="body"><b>${esc(t.note || cat(t.cat).n)}</b>${t.note ? `<span>${esc(cat(t.cat).n)}</span>` : ''}</span>
    <span class="amt num ${t.type === 'inc' ? 'fin-in' : ''}">${plus(t)}${eur(t.amount)}</span></button>`;
  /** Записи по дням: у каждого дня крупное число, как на листке календаря (выходные — красным). */
  function dayList(list) {
    let day = '';
    return list.map(t => {
      if (t.date === day) return txRow(t);
      day = t.date;
      const [n, ...mon] = fmtDate(day).split(' '), wd = new Date(day + 'T12:00').getDay();
      return `<h3 class="fin-day ${wd % 6 ? '' : 'red'}"><b>${n}</b><span>${mon.join(' ')}, ${fmtDate(day, { weekday: 'long' })}</span></h3>${txRow(t)}`;
    }).join('');
  }

  /** Листок с главной суммой: шапка, крупное число, под ним строки «название — сумма». rows: [название, сумма, 'plain' — без счёта]. */
  const sheet = ({ head, label, sum, day, rows }) => `<section class="fin-sheet ${sum < 0 ? 'neg' : ''}">${head || ''}
    <div class="fin-page"><div class="fin-lab">${label}</div><div class="left-sum num" data-count="${sum}"></div>${day ? `<div class="fin-perday">${day}</div>` : ''}
    <dl class="fin-sum">${rows.map(r => `<div><dt>${r[0]}</dt><dd class="num" data-count="${r[1]}"></dd></div>`).join('')}</dl></div></section>`;

  /** Куда уходят деньги: полоса на каждую категорию, подпись и сумма рядом — легенда не нужна. */
  function spendBars(byCat, total) {
    const keys = Object.keys(byCat).sort((a, b) => byCat[b] - byCat[a]);
    if (!total) return `<div class="fin-empty">${ART.pic('money', 'y')}<div>Цього місяця витрат поки немає.<br>Натисніть «Записати витрату або дохід», щоб записати першу витрату.</div></div>`;
    return `<div class="fin-bars">${keys.map(k => `<div><span>${esc(cat(k).n)}</span><b class="num">${eur(byCat[k])}</b><i class="fin-bar"><i data-w="${byCat[k] / byCat[keys[0]] * 100}"></i></i><small class="num">${Math.round(byCat[k] / total * 100)}%</small></div>`).join('')}</div>`;
  }

  /** Полгода: на каждый месяц две полосы с подписанной суммой. */
  function halfYear() {
    const [y, m] = month.split('-').map(Number), ms = [];
    for (let i = 5; i >= 0; i--) ms.push(Store.ym(new Date(y, m - 1 - i, 1)));
    const data = ms.map(k => ({ k, ...Store.totals(k) })), max = Math.max(1, ...data.map(d => Math.max(d.inc, d.exp)));
    const line = (c, v) => `<div class="fin-line ${c}"><i data-w="${v / max * 100}"></i><span class="num">${eur0(v)}</span></div>`;
    return `<div class="fin-key"><span><i class="inc"></i>дохід</span><span><i class="exp"></i>витрата</span></div>
      <div class="fin-half">${data.map(d => `<div title="${monthName(d.k)}: дохід ${eur(d.inc)}, витрата ${eur(d.exp)}"><b>${new Date(d.k + '-15').toLocaleDateString('uk-UA', { month: 'short' })}</b><div>${line('inc', d.inc)}${line('exp', d.exp)}</div></div>`).join('')}</div>`;
  }

  /** Шапка листка: месяц и стрелки. */
  const monthHead = () => `<div class="fin-bind"><button data-act="prev" aria-label="Попередній місяць">${ico('chevron-left')}</button><b>${monthName(month)}</b><button data-act="next" aria-label="Наступний місяць">${ico('chevron-right')}</button></div>`;
  // одинаковые две строки на каждой вкладке: записать вручную или по чеку
  const addRows = () => `<div class="bands fin-add"><button class="band" data-act="add-tx">${ART.pic('money', 'y')}<span><b>Записати витрату або дохід</b></span></button><button class="band" data-go="scan">${ART.pic('receipt', 's')}<span><b>Сфотографувати чек</b></span></button></div>`;

  /** Сводка месяца — используется и на главной. */
  App.monthSummary = m => {
    const t = Store.totals(m), p = Store.pending(m), now = new Date();
    const free = t.inc + p.inc - t.exp - p.exp;
    const [y, mo] = m.split('-').map(Number), last = new Date(y, mo, 0).getDate();
    const isCur = m === Store.ym(now), daysLeft = isCur ? last - now.getDate() + 1 : (m > Store.ym(now) ? last : 0);
    return { ...t, pending: p, free, daysLeft, perDay: daysLeft > 0 ? free / daysLeft : 0 };
  };

  const views = {
    ''(el) {
      const s = App.monthSummary(month), recent = Store.monthTx(month).slice(0, 5);
      el.insertAdjacentHTML('beforeend', `<div class="fin-two">
        ${sheet({ head: monthHead(), label: 'Вільно до кінця місяця', sum: s.free, day: s.daysLeft ? `Можна витрачати на день <b class="num" data-count="${s.perDay}"></b>` : '', rows: [['Доходи', s.inc], ['Витрати', s.exp]] })}
        <div class="stack">${addRows()}
        ${s.free < 0 ? `<div class="note red">${ico('triangle-alert')}<div>Витрати більші за доходи на <b>${eur(-s.free)}</b>. Перегляньте розділ «План» — де можна заощадити.</div></div>` : ''}
        ${s.pending.exp || s.pending.inc ? `<div class="note info">${ico('info')}<div>Враховано ще не відмічені регулярні платежі: ${s.pending.exp ? `до сплати <b>${eur(s.pending.exp)}</b>` : ''}${s.pending.exp && s.pending.inc ? ', ' : ''}${s.pending.inc ? `очікується <b>${eur(s.pending.inc)}</b>` : ''}. <a href="#money/pay">Відкрити платежі</a></div></div>` : ''}</div></div>
        <div class="fin-two">
          <section class="fin-part"><h2>Куди йдуть гроші</h2>${spendBars(s.byCat, s.exp)}</section>
          <section class="fin-part"><h2>Останні 6 місяців</h2>${halfYear()}</section>
        </div>
        <section class="fin-part"><h2>Останні записи</h2>
          <div class="fin-list">${dayList(recent) || `<div class="empty">Записів поки немає</div>`}</div>
          <a class="btn ghost block" href="#money/tx">Усі${ico('chevron-right')}</a></section>`);
    },

    tx(el) {
      const list = Store.monthTx(month);
      el.insertAdjacentHTML('beforeend', `<div class="fin-two">
        <section class="fin-sheet">${monthHead()}<div class="fin-page"><div class="fin-list">${dayList(list) || `<div class="fin-empty">${ART.pic('receipt', 's')}<div>За ${monthName(month)} записів немає</div></div>`}</div></div></section>
        <div class="stack">${addRows()}<button class="btn ghost block" data-act="csv">${ico('download')}Зберегти таблицю (CSV для Excel)</button></div></div>`);
    },

    plan(el) {
      const t = Store.totals(month), b = Store.s.budgets, keys = Store.catsOf('exp');
      const planned = keys.reduce((a, k) => a + (b[k] || 0), 0);
      el.insertAdjacentHTML('beforeend', `
        ${sheet({ head: monthHead(), label: 'Залишилося за планом', sum: planned - t.exp, rows: [['План витрат на місяць', planned], ['Уже витрачено', t.exp]] })}
        <section class="fin-part"><h2>Ліміти за категоріями</h2>
        <p>Натисніть на рядок і вкажіть, скільки ви плануєте витрачати на місяць. Смужка покаже, скільки вже витрачено.</p>
        <button class="btn soft" data-act="template">Заповнити за зразком</button>
        <div class="fin-list fin-plan">${keys.map(k => {
          const lim = b[k] || 0, sp = t.byCat[k] || 0, pc = lim ? Math.min(100, sp / lim * 100) : 0, over = lim && sp > lim;
          return `<button class="fin-row" data-act="limit" data-k="${k}">
            <span class="body"><b>${C[k].n}</b><span class="de">${C[k].de}</span></span>
            <span class="amt num">${eur(sp)}${lim ? `<small>з ${eur0(lim)}</small>` : '<small>без ліміту</small>'}</span>
            ${lim ? `<i class="fin-bar ${over ? 'over' : pc > 80 ? 'warn' : ''}"><i data-w="${pc}"></i></i>` : ''}${over ? '<span class="pill red">перевитрата</span>' : ''}</button>`;
        }).join('')}</div></section>${addRows()}`);
    },

    pay(el) {
      const list = Store.recurringFor(month), day = month === Store.ym(new Date()) ? new Date().getDate() : 0;
      el.insertAdjacentHTML('beforeend', `<section class="fin-sheet">${monthHead()}<div class="fin-page">
        <p>Сюди внесіть усе, що повторюється щомісяця: пенсію, допомогу, оренду, світло, телефон. Поставте позначку — і запис сам з’явиться в операціях.</p>
        <div class="fin-list">${list.map(r => `<div class="fin-row ${r.paid ? 'done' : ''}">
          <button class="check ${r.paid ? 'on' : ''}" data-act="toggle-pay" data-id="${r.id}" aria-label="Відмітити" aria-pressed="${!!r.paid}">${ico('check')}</button>
          <button class="body" data-act="edit-rec" data-id="${r.id}"><b>${esc(r.name)}</b>
          <span>${r.day}-го числа · ${esc(cat(r.cat).n)}</span>${!r.paid && day && r.day < day ? '<i class="pill red">термін минув</i>' : !r.paid && day && r.day - day <= 3 ? '<i class="pill amber">скоро</i>' : ''}</button>
          <span class="amt num ${r.type === 'inc' ? 'fin-in' : ''}">${plus(r)}${eur(r.amount)}</span></div>`).join('')
          || `<div class="fin-empty">${ART.pic('week', 's')}<div>Регулярних платежів поки немає</div></div>`}</div>
        <button class="btn block fin-main" data-act="add-rec">${ico('plus')}Додати платіж або дохід</button></div></section>${addRows()}`);
    },

    goals(el) {
      const L = Store.s.goals;
      el.insertAdjacentHTML('beforeend', `
        <section class="fin-part">${L.map(g => {
          const pc = Math.min(100, g.saved / g.target * 100), full = pc >= 100;
          return `<div class="fin-goal">${ART.pic('piggy', full ? 'y' : 's')}<div class="fin-goal-t"><h2>${esc(g.name)}</h2><b class="fin-pc num">${full ? ico('circle-check') : ''}${Math.round(pc)}%</b><span class="num">${eur(g.saved)} з ${eur(g.target)}</span></div>
          <i class="fin-bar cells ${full ? 'full' : ''}"><i data-w="${pc}"></i></i>
          <div class="btn-pair"><button class="btn" data-act="goal-add" data-id="${g.id}">${ico('plus')}Відкласти</button><button class="btn ghost" data-act="goal-edit" data-id="${g.id}">Змінити</button></div></div>`;
        }).join('') || `<div class="fin-empty">${ART.pic('piggy', 'y')}<div>Збираєте на щось важливе — окуляри, подарунок онукам, поїздку?<br>Створіть ціль і відкладайте потроху.</div></div>`}
        <button class="btn block fin-main ${L.length ? 'soft' : ''}" data-act="goal-new">${ico('plus')}Нова ціль</button></section>
        <div class="note">${ico('info')}<div>Отримувачам Grundsicherung дозволено мати заощадження в межах <b>Schonvermögen</b> (див. «Допомога і пільги»). Про великі заощадження потрібно повідомляти Sozialamt.</div></div>${addRows()}`);
    },

    shop(el) {
      const list = Store.s.shopping, sum = list.reduce((a, x) => a + (x.price || 0), 0), got = list.filter(x => x.done);
      const gsum = got.reduce((a, x) => a + (x.price || 0), 0);
      el.insertAdjacentHTML('beforeend', `
        <section class="fin-part"><div class="fin-list">${list.map(x => `<div class="fin-row ${x.done ? 'done' : ''}">
          <button class="check ${x.done ? 'on' : ''}" data-act="shop-toggle" data-id="${x.id}" aria-label="Куплено" aria-pressed="${!!x.done}">${ico('check')}</button>
          <button class="body" data-act="shop-edit" data-id="${x.id}"><b>${esc(x.name)}</b>${x.de ? `<span class="de">${esc(x.de)}</span>` : ''}</button>
          <span class="amt num">${x.price ? eur(x.price) : ''}</span></div>`).join('') || `<div class="fin-empty">${ART.pic('sheet', 's')}<div>Список порожній. Складіть його заздалегідь — так легше не купити зайвого.</div></div>`}</div>
        <button class="btn block fin-main ${got.length ? 'soft' : ''}" data-act="shop-add">${ico('plus')}Додати товар</button>
        ${list.length ? `<dl class="fin-sum"><div><dt>Увесь список приблизно</dt><dd class="num" data-count="${sum}"></dd></div><div><dt>Уже в кошику</dt><dd class="num" data-count="${gsum}"></dd></div></dl>` : ''}
        ${got.length ? `<button class="btn block fin-main" data-act="shop-done">Куплено — записати ${gsum ? eur(gsum) : ''} у витрати</button>` : ''}</section>${addRows()}`);
    },
  };

  const recForm = r => UI.form({
    title: r ? 'Змінити платіж' : 'Регулярний платіж',
    values: r || { type: 'exp', cat: 'rent', day: 1 },
    fields: [
      { k: 'type', type: 'seg', options: [['exp', 'Плачу'], ['inc', 'Отримую']] },
      { k: 'name', label: 'Назва', required: true, placeholder: 'наприклад: Miete, Strom, Rente', autofocus: true },
      { k: 'amount', label: 'Сума', type: 'money', required: true },
      { k: 'day', label: 'День місяця (1–31)', type: 'number', min: 1, max: 31, required: true },
      { k: 'cat', label: 'Категорія', type: 'cat', catType: v => v.type },
    ],
    onSave(v) { v.day = Math.min(31, Math.max(1, v.day)); Store.upsert('recurring', v); App.refresh(); },
    onDelete: r ? v => { Store.remove('recurring', v.id); App.refresh(); } : null,
  });
  const goalForm = g => UI.form({
    title: g ? 'Змінити ціль' : 'Нова ціль', values: g || { saved: 0 },
    fields: [{ k: 'name', label: 'На що збираємо', required: true, autofocus: true }, { k: 'target', label: 'Потрібна сума', type: 'money', required: true }, { k: 'saved', label: 'Уже зібрано', type: 'money' }],
    onSave(v) { v.saved = v.saved || 0; Store.upsert('goals', v); App.refresh(); },
    onDelete: g ? v => { Store.remove('goals', v.id); App.refresh(); } : null,
  });
  const shopForm = x => UI.form({
    title: x ? 'Змінити товар' : 'Що купити', values: x || {},
    fields: [{ k: 'name', label: 'Товар', required: true, autofocus: true, placeholder: 'наприклад: молоко' }, { k: 'de', label: 'Німецькою (необов’язково)', placeholder: 'Milch' }, { k: 'price', label: 'Приблизна ціна', type: 'money' }],
    onSave(v) { Store.upsert('shopping', v); App.refresh(); },
    onDelete: x ? v => { Store.remove('shopping', v.id); App.refresh(); } : null,
  });
  const find = (list, el) => Store.s[list].find(x => x.id === el.dataset.id);

  /** Простой вид: «Сколько осталось» и две большие кнопки. */
  function simpleMoney(el) {
    month = Store.ym(new Date());
    const s = App.monthSummary(month), recent = Store.monthTx(month).slice(0, 6), empty = !Store.s.tx.length && !Store.s.recurring.length;
    const rows = [['Отримано', s.inc], ['Витрачено', s.exp]]; if (s.pending.exp) rows.push(['Ще заплатити', s.pending.exp]);
    el.innerHTML = `<div class="fin-two">
      ${sheet({ head: `<div class="fin-bind"><b>${monthName(month)}</b></div>`, label: 'Залишилося до кінця місяця', sum: s.free, rows,
        day: s.free < 0 ? `Витрати більші за доходи на <b class="num">${eur(-s.free)}</b>` : s.daysLeft && s.free > 0 ? `Можна витрачати на день: <b class="num">${eur(s.perDay)}</b>` : '' })}
      <div class="board fin-acts">
        <button class="tile-pic" data-act="add-exp">${ART.pic('money', 'y')}<b>Витрачено</b></button>
        <button class="tile-pic" data-act="add-inc">${ART.pic('fincoin', 's')}<b>Отримано гроші</b></button>
        <button class="tile-pic wide" data-go="scan">${ART.pic('receipt', 't')}<b>Сфотографувати чек — сума впишеться сама</b></button></div></div>
      ${empty ? `<div class="note info">${ico('info')}<div>Запишіть пенсію і допомогу кнопкою «Отримано гроші», а покупки — кнопкою «Витрачено». Застосунок покаже, скільки залишилося.</div></div>` : ''}
      <section class="fin-part"><h2>Останні записи</h2><div class="fin-list">${dayList(recent) || `<p>Записів поки немає</p>`}</div></section>
      <div class="bands"><button class="band" data-go="money/all">${ART.pic('finplan', 'n')}<span><b>Докладно: план, платежі, цілі</b></span></button></div>`;
    el.classList.add('stack');
  }

  App.views.money = {
    title: 'Фінанси',
    render(el, tab) {
      if (tab === '' && Store.s.settings.simple !== false) return simpleMoney(el);
      if (tab === 'all') tab = '';
      if (!views[tab]) tab = '';
      el.innerHTML = `<div class="fin-tabs">${TABS.map(t => `<button class="${t[0] === tab ? 'on' : ''}" ${t[0] === tab ? 'aria-current="page"' : ''} data-go="money/${t[0] || 'all'}">${t[1]}</button>`).join('')}</div>`;
      el.classList.add('stack');
      views[tab](el);
    },
    actions: {
      prev: () => shift(-1), next: () => shift(1),
      'add-tx': () => txForm(),
      'add-exp': () => txForm({ type: 'exp' }), 'add-inc': () => txForm({ type: 'inc', cat: 'pension' }),
      'edit-tx': el => txForm(find('tx', el)),
      csv: () => { UI.saveFile(`opora-finansy-${Store.today()}.csv`, 'text/csv', Store.exportCSV()); toast('Таблицю збережено'); },
      limit(el) {
        const k = el.dataset.k;
        UI.form({
          title: 'Ліміт: ' + C[k].n, values: { amount: Store.s.budgets[k] || '' },
          fields: [{ k: 'amount', label: 'Скільки на місяць', type: 'money', big: true, autofocus: true, hint: 'Залиште порожнім, щоб прибрати ліміт' }],
          onSave(v) { if (v.amount) Store.s.budgets[k] = v.amount; else delete Store.s.budgets[k]; Store.save(); App.refresh(); },
        });
      },
      template() {
        const T = window.BUDGET_TEMPLATE;
        UI.confirmBox(`Заповнити ліміти за приблизним складом Regelsatz (${T.label})? Житло та опалення до зразка не входять — їх укажіть самі. Поточні ліміти буде замінено.`, 'Заповнити', () => {
          Object.assign(Store.s.budgets, T.values); Store.save(); App.refresh(); toast('Ліміти заповнено — підправте під себе');
        });
      },
      'add-rec': () => recForm(), 'edit-rec': el => recForm(find('recurring', el)),
      'toggle-pay'(el) {
        const r = Store.recurringFor(month).find(x => x.id === el.dataset.id);
        if (r.paid) Store.unpayRecurring(r, month); else { Store.payRecurring(r, month); toast(r.type === 'inc' ? 'Дохід записано' : 'Оплату записано'); }
        App.refresh();
      },
      'goal-new': () => goalForm(), 'goal-edit': el => goalForm(find('goals', el)),
      'goal-add'(el) {
        const g = find('goals', el);
        UI.form({ title: 'Відкласти на: ' + g.name, fields: [{ k: 'amount', label: 'Скільки відкладаю', type: 'money', big: true, required: true, autofocus: true }], saveLabel: 'Відкласти',
          onSave(v) { g.saved += v.amount; Store.save(); App.refresh(); toast(g.saved >= g.target ? 'Ціль досягнуто! Вітаємо!' : 'Відкладено ' + eur(v.amount), 'piggy-bank'); } });
      },
      'shop-add': () => shopForm(), 'shop-edit': el => shopForm(find('shopping', el)),
      'shop-toggle'(el) { const x = find('shopping', el); x.done = !x.done; Store.save(); App.refresh(); },
      'shop-done'() {
        const got = Store.s.shopping.filter(x => x.done), sum = got.reduce((a, x) => a + (x.price || 0), 0);
        Store.s.shopping = Store.s.shopping.filter(x => !x.done); Store.save();
        txForm({ type: 'exp', cat: 'food', amount: sum || '', date: Store.today(), note: 'Покупки: ' + got.map(x => x.name).slice(0, 4).join(', ') });
        App.refresh();
      },
    },
  };
  document.addEventListener('click', e => { if (!e.target.closest('[data-scan]')) return; e.preventDefault(); const ov = document.querySelector('.overlay:not(.out) [data-close]'); if (ov) ov.click(); App.go('scan'); });
})();
