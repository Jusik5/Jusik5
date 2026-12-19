/* Создано tools/build-uk.js — не править вручную. */
/* Финансы: обзор, операции, план расходов, регулярные платежи, цели, список покупок. */
(function () {
  const { ico, esc, eur, eur0, fmtDate, monthName, toast } = UI;
  const C = Store.CATS;
  let month = Store.ym(new Date());
  const TABS = [['', 'Огляд', 'chart-pie'], ['tx', 'Операції', 'receipt'], ['plan', 'План', 'calculator'], ['pay', 'Платежі', 'repeat'], ['goals', 'Цілі', 'target'], ['shop', 'Покупки', 'list-checks']];

  const shift = d => { const [y, m] = month.split('-').map(Number); month = Store.ym(new Date(y, m - 1 + d, 1)); App.refresh(); };
  const cat = k => C[k] || C.other;

  function txForm(t) {
    const isNew = !t || !t.id;
    UI.form({
      title: isNew ? 'Новий запис' : 'Змінити запис', draftKey: isNew && !(t && (t.amount || t.note)) ? 'tx' + (t && t.type ? '-' + t.type : '') : null,
      values: Object.assign({ type: 'exp', cat: 'food', date: month === Store.ym(new Date()) ? Store.today() : month + '-01', amount: '', note: '' }, t),
      fields: [
        ...(isNew ? [{ type: 'html', html: `<button type="button" class="btn soft block" style="min-height:3.4rem;margin-bottom:.9rem" data-scan>${ico('camera')}<span>Зняти чек — сума впишеться сама</span></button>` }] : []),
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

  const txRow = t => `<button class="item" data-act="edit-tx" data-id="${t.id}">
    <span class="badge-ico ${t.type === 'inc' ? 'green' : ''}">${ico(cat(t.cat).ic)}</span>
    <span class="body"><b>${esc(t.note || cat(t.cat).n)}</b><span>${fmtDate(t.date)} · ${esc(cat(t.cat).n)}</span></span>
    <span class="amt num ${t.type === 'inc' ? 'plus' : 'minus'}">${t.type === 'inc' ? '+' : '−'}${eur(t.amount)}</span></button>`;

  function donut(byCat, total) {
    const keys = Object.keys(byCat).sort((a, b) => byCat[b] - byCat[a]);
    if (!total) return `<div class="empty">${ico('chart-pie')}<div>Цього місяця витрат поки немає.<br>Натисніть «Додати», щоб записати першу витрату.</div></div>`;
    const R = 42, L = 2 * Math.PI * R; let off = 0;
    const arcs = keys.map(k => {
      const len = byCat[k] / total * L;
      const s = `<circle cx="50" cy="50" r="${R}" stroke="${cat(k).c}" stroke-dasharray="0 ${L}" data-dash="${Math.max(len - 1, .5)} ${L}" stroke-dashoffset="${-off}"/>`;
      off += len; return s;
    }).join('');
    return `<div class="donut-wrap"><div class="donut"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${R}" stroke="var(--bg-2)"/>${arcs}</svg>
      <div class="mid"><small>витрати</small><b data-count="${total}" data-fmt="eur0"></b></div></div>
      <div class="legend">${keys.map(k => `<div><i class="dot" style="background:${cat(k).c}"></i><span>${esc(cat(k).n)}</span><b class="num">${eur(byCat[k])}</b><small class="muted num">${Math.round(byCat[k] / total * 100)}%</small></div>`).join('')}</div></div>`;
  }

  function columns() {
    const [y, m] = month.split('-').map(Number), ms = [];
    for (let i = 5; i >= 0; i--) ms.push(Store.ym(new Date(y, m - 1 - i, 1)));
    const data = ms.map(k => ({ k, ...Store.totals(k) })), max = Math.max(1, ...data.map(d => Math.max(d.inc, d.exp)));
    return `<div class="cols">${data.map(d => `<div class="col" title="${monthName(d.k)}: дохід ${eur(d.inc)}, витрата ${eur(d.exp)}"><div class="pair"><i class="inc" data-h="${d.inc / max * 100}"></i><i class="exp" data-h="${d.exp / max * 100}"></i></div><small>${new Date(d.k + '-15').toLocaleDateString('uk-UA', { month: 'short' })}</small></div>`).join('')}</div>
      <div class="row small muted" style="margin-top:.5rem"><span><i class="dot" style="background:var(--ok)"></i> дохід</span><span><i class="dot" style="background:var(--primary)"></i> витрата</span></div>`;
  }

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
      el.insertAdjacentHTML('beforeend', `
        <div class="kpis stagger">
          <div class="kpi"><small>${ico('trending-up')}Доходи</small><b data-count="${s.inc}"></b></div>
          <div class="kpi"><small>${ico('trending-down')}Витрати</small><b data-count="${s.exp}"></b></div>
          <div class="kpi ${s.free < 0 ? 'bad' : 'good'}"><small>${ico('wallet')}Вільно до кінця місяця</small><b data-count="${s.free}"></b></div>
          ${s.daysLeft ? `<div class="kpi ${s.perDay < 0 ? 'bad' : ''}"><small>${ico('calendar')}Можна витрачати на день</small><b data-count="${s.perDay}"></b></div>` : ''}
        </div>
        ${s.pending.exp || s.pending.inc ? `<div class="note info">${ico('info')}<div>Враховано ще не відмічені регулярні платежі: ${s.pending.exp ? `до сплати <b>${eur(s.pending.exp)}</b>` : ''}${s.pending.exp && s.pending.inc ? ', ' : ''}${s.pending.inc ? `очікується <b>${eur(s.pending.inc)}</b>` : ''}. <a href="#money/pay">Відкрити платежі</a></div></div>` : ''}
        ${s.free < 0 ? `<div class="note red">${ico('triangle-alert')}<div>Витрати більші за доходи на <b>${eur(-s.free)}</b>. Перегляньте розділ «План» — де можна заощадити.</div></div>` : ''}
        <div class="grid g2">
          <div class="card"><h2>Куди йдуть гроші</h2>${donut(s.byCat, s.exp)}</div>
          <div class="card"><h2>Останні 6 місяців</h2>${columns()}</div>
        </div>
        <div class="card"><div class="row"><h2 style="flex:1;margin:0">Останні записи</h2><a class="btn ghost sm" href="#money/tx">Усі${ico('chevron-right')}</a></div>
          <div class="list">${recent.map(txRow).join('') || `<div class="empty">Записів поки немає</div>`}</div></div>`);
    },

    tx(el) {
      const list = Store.monthTx(month); let day = '';
      el.insertAdjacentHTML('beforeend', `<div class="card"><div class="list">${list.map(t => {
        const h = t.date !== day ? `<div class="small muted" style="padding-top:.7rem;font-weight:700">${fmtDate(t.date, { weekday: 'long', day: 'numeric', month: 'long' })}</div>` : '';
        day = t.date; return h + txRow(t);
      }).join('') || `<div class="empty">${ico('receipt')}<div>За ${monthName(month)} записів немає</div></div>`}</div></div>
      <div class="row"><button class="btn ghost" data-act="csv">${ico('download')}Зберегти таблицю (CSV для Excel)</button></div>`);
    },

    plan(el) {
      const t = Store.totals(month), b = Store.s.budgets, keys = Store.catsOf('exp');
      const planned = keys.reduce((a, k) => a + (b[k] || 0), 0);
      el.insertAdjacentHTML('beforeend', `
        <div class="kpis">
          <div class="kpi"><small>План витрат на місяць</small><b data-count="${planned}"></b></div>
          <div class="kpi"><small>Уже витрачено</small><b data-count="${t.exp}"></b></div>
          <div class="kpi ${planned - t.exp < 0 ? 'bad' : 'good'}"><small>Залишилося за планом</small><b data-count="${planned - t.exp}"></b></div>
        </div>
        <div class="card"><div class="row" style="margin-bottom:.4rem"><h2 style="flex:1;margin:0">Ліміти за категоріями</h2><button class="btn soft sm" data-act="template">${ico('sparkles')}Заповнити за зразком</button></div>
        <p class="muted small">Натисніть на рядок і вкажіть, скільки ви плануєте витрачати на місяць. Смужка покаже, скільки вже витрачено.</p>
        ${keys.map(k => {
          const lim = b[k] || 0, sp = t.byCat[k] || 0, pc = lim ? Math.min(100, sp / lim * 100) : 0;
          const cls = lim && sp > lim ? 'over' : pc > 80 ? 'warn' : '';
          return `<button class="plan-row item" style="display:block" data-act="limit" data-k="${k}">
            <div class="hd"><i class="dot" style="background:${C[k].c}"></i><b>${C[k].n} <small class="muted de">${C[k].de}</small></b>
            <span class="num">${eur(sp)}${lim ? ` <span class="muted">з ${eur0(lim)}</span>` : ''}</span>${lim && sp > lim ? '<span class="pill red">перевитрата</span>' : !lim ? '<span class="pill amber">без ліміту</span>' : ''}</div>
            <div class="bar ${cls}"><i data-w="${lim ? pc : 0}"></i></div></button>`;
        }).join('')}</div>`);
    },

    pay(el) {
      const list = Store.recurringFor(month), day = month === Store.ym(new Date()) ? new Date().getDate() : 0;
      el.insertAdjacentHTML('beforeend', `
        <div class="note info">${ico('info')}<div>Сюди внесіть усе, що повторюється щомісяця: пенсію, допомогу, оренду, світло, телефон. Поставте позначку — і запис сам з’явиться в операціях.</div></div>
        <div class="card"><div class="list">${list.map(r => `<div class="item ${r.paid ? 'done' : ''}">
          <button class="check ${r.paid ? 'on' : ''}" data-act="toggle-pay" data-id="${r.id}" aria-label="Відмітити">${ico('check')}</button>
          <button class="body" style="border:0;background:none;text-align:left;padding:0" data-act="edit-rec" data-id="${r.id}"><b>${esc(r.name)}</b>
          <span>${r.day}-го числа · ${esc(cat(r.cat).n)} ${!r.paid && day && r.day < day ? '<span class="pill red">термін минув</span>' : !r.paid && day && r.day - day <= 3 ? '<span class="pill amber">скоро</span>' : ''}</span></button>
          <span class="amt num ${r.type === 'inc' ? 'plus' : ''}">${r.type === 'inc' ? '+' : '−'}${eur(r.amount)}</span></div>`).join('')
          || `<div class="empty">${ico('repeat')}<div>Регулярних платежів поки немає</div></div>`}</div></div>
        <div class="row"><button class="btn" data-act="add-rec">${ico('plus')}Додати платіж або дохід</button></div>`);
    },

    goals(el) {
      el.insertAdjacentHTML('beforeend', `
        <div class="grid g2">${Store.s.goals.map(g => {
          const pc = Math.min(100, g.saved / g.target * 100);
          return `<div class="card"><div class="row"><span class="badge-ico amber">${ico(pc >= 100 ? 'circle-check' : 'piggy-bank')}</span><div style="flex:1"><h3>${esc(g.name)}</h3><span class="muted small num">${eur(g.saved)} з ${eur(g.target)}</span></div><b class="num">${Math.round(pc)}%</b></div>
          <div class="bar ${pc >= 100 ? '' : 'warn'}" style="margin:.8rem 0"><i data-w="${pc}"></i></div>
          <div class="row"><button class="btn sm" data-act="goal-add" data-id="${g.id}">${ico('plus')}Відкласти</button><button class="btn ghost sm" data-act="goal-edit" data-id="${g.id}">${ico('pencil')}Змінити</button></div></div>`;
        }).join('')}</div>
        ${Store.s.goals.length ? '' : `<div class="card empty">${ico('target')}<div>Збираєте на щось важливе — окуляри, подарунок онукам, поїздку?<br>Створіть ціль і відкладайте потроху.</div></div>`}
        <div class="row"><button class="btn" data-act="goal-new">${ico('plus')}Нова ціль</button></div>
        <div class="note">${ico('info')}<div>Отримувачам Grundsicherung дозволено мати заощадження в межах <b>Schonvermögen</b> (див. «Допомога і пільги»). Про великі заощадження потрібно повідомляти Sozialamt.</div></div>`);
    },

    shop(el) {
      const list = Store.s.shopping, sum = list.reduce((a, x) => a + (x.price || 0), 0), got = list.filter(x => x.done);
      const gsum = got.reduce((a, x) => a + (x.price || 0), 0);
      el.insertAdjacentHTML('beforeend', `
        <div class="kpis"><div class="kpi"><small>Увесь список приблизно</small><b data-count="${sum}"></b></div><div class="kpi"><small>Уже в кошику</small><b data-count="${gsum}"></b></div></div>
        <div class="card"><div class="list">${list.map(x => `<div class="item ${x.done ? 'done' : ''}">
          <button class="check ${x.done ? 'on' : ''}" data-act="shop-toggle" data-id="${x.id}" aria-label="Куплено">${ico('check')}</button>
          <button class="body" style="border:0;background:none;text-align:left;padding:0" data-act="shop-edit" data-id="${x.id}"><b>${esc(x.name)}</b>${x.de ? `<span class="de">${esc(x.de)}</span>` : ''}</button>
          <span class="amt num muted">${x.price ? eur(x.price) : ''}</span></div>`).join('') || `<div class="empty">${ico('list-checks')}<div>Список порожній. Складіть його заздалегідь — так легше не купити зайвого.</div></div>`}</div></div>
        <div class="row"><button class="btn" data-act="shop-add">${ico('plus')}Додати товар</button>
        ${got.length ? `<button class="btn accent" data-act="shop-done">${ico('receipt')}Куплено — записати ${gsum ? eur(gsum) : ''} у витрати</button>` : ''}</div>`);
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
    el.innerHTML = `
      <div class="card left-card ${s.free < 0 ? 'neg' : ''}"><div class="muted">Залишилося до кінця місяця</div>
        <div class="left-sum num" data-count="${s.free}"></div>
        ${s.daysLeft && s.free > 0 ? `<div class="left-day">Можна витрачати на день: <b class="num">${eur(s.perDay)}</b></div>` : ''}
        ${s.free < 0 ? `<div class="left-day">Витрати більші за доходи на <b class="num">${eur(-s.free)}</b></div>` : ''}
        <div class="muted small" style="margin-top:.5rem">Отримано: ${eur(s.inc)} · Витрачено: ${eur(s.exp)}${s.pending.exp ? ` · Ще заплатити: ${eur(s.pending.exp)}` : ''}</div></div>
      ${empty ? `<div class="note info">${ico('info')}<div>Запишіть пенсію і допомогу кнопкою «Отримано гроші», а покупки — кнопкою «Витрачено». Застосунок покаже, скільки залишилося.</div></div>` : ''}
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:.8rem">
        <button class="btn" style="min-height:4.6rem;font-size:1.15rem" data-act="add-exp">${ico('trending-down')}Витрачено</button>
        <button class="btn soft" style="min-height:4.6rem;font-size:1.15rem" data-act="add-inc">${ico('trending-up')}Отримано гроші</button></div>
      <button class="btn soft block" style="min-height:4rem;font-size:1.1rem" data-go="scan">${ico('camera')}Сфотографувати чек — сума впишеться сама</button>
      <div class="card"><h2>Останні записи</h2><div class="list">${recent.map(txRow).join('') || `<div class="muted" style="padding:.6rem 0">Записів поки немає</div>`}</div></div>
      <div class="row" style="justify-content:center"><button class="btn ghost" data-go="money/all">${ico('chart-pie')}Докладно: план, платежі, цілі</button></div>`;
    el.classList.add('stack');
  }

  App.views.money = {
    title: 'Фінанси',
    render(el, tab) {
      if (tab === '' && Store.s.settings.simple !== false) return simpleMoney(el);
      if (tab === 'all') tab = '';
      if (!views[tab]) tab = '';
      el.innerHTML = `<div class="row" style="margin-bottom:.4rem"><div class="chips" style="flex:1;padding-bottom:.2rem">${TABS.map(t => `<button class="chip ${t[0] === tab ? 'on' : ''}" data-go="money/${t[0] || 'all'}">${ico(t[2])}${t[1]}</button>`).join('')}</div></div>
        ${['goals', 'shop'].includes(tab) ? '' : `<div class="month-nav" style="margin-bottom:1rem"><button class="btn ghost icon sm" data-act="prev" aria-label="Попередній місяць">${ico('chevron-left')}</button><b>${monthName(month)}</b><button class="btn ghost icon sm" data-act="next" aria-label="Наступний місяць">${ico('chevron-right')}</button></div>`}`;
      el.classList.add('stack');
      // одинаковые две кнопки на каждой вкладке: записать вручную или по чеку
      el.insertAdjacentHTML('beforeend', `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(11rem,100%),1fr));gap:.7rem"><button class="btn" style="min-height:3.6rem" data-act="add-tx">${ico('plus')}Записати витрату або дохід</button><button class="btn soft" style="min-height:3.6rem" data-go="scan">${ico('camera')}Сфотографувати чек</button></div>`);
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
