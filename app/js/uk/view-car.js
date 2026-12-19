/* Создано tools/build-uk.js — не править вручную. */
/* Моя машина: марка, год, топливо, техосмотр — и советы именно для этой машины. */
(function () {
  const { ico, esc } = UI;
  const BRANDS = ['Volkswagen', 'Mercedes-Benz', 'BMW', 'Audi', 'Opel', 'Ford', 'Škoda', 'Seat', 'Cupra', 'Renault', 'Dacia', 'Toyota', 'Hyundai', 'Kia', 'Fiat', 'Peugeot', 'Citroën', 'DS', 'Nissan', 'Mazda', 'Volvo', 'Mini', 'Suzuki', 'Honda', 'Mitsubishi', 'Tesla', 'smart', 'Porsche', 'Jeep', 'Alfa Romeo', 'MG', 'BYD', 'Subaru', 'Land Rover', 'Lexus', 'Jaguar', 'Lada', 'Polestar'];
  const FUELS = [['benzin', 'Бензин'], ['diesel', 'Дизель'], ['hybrid', 'Гибрид'], ['elektro', 'Электро'], ['gas', 'Газ (LPG/CNG)']];
  const EUROS = [['', 'Не знаю'], ['1', 'Euro 1'], ['2', 'Euro 2'], ['3', 'Euro 3'], ['4', 'Euro 4'], ['5', 'Euro 5'], ['6', 'Euro 6']];
  const car = () => Store.s.car || (Store.s.car = {});
  let editing = false;
  const slug = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const brandData = b => ((window.CAR_DATA || {}).brands || []).find(x => x.id === slug(b) || slug(x.de || '') === slug(b));
  const T = (o, f) => o ? (o[f + (window.LANG === 'uk' ? '_uk' : '_ru')] || o[f + '_ru'] || '') : '';
  const map = q => UI.mapHref(q);
  const monthsTo = ym => { if (!/^\d{4}-\d{2}$/.test(ym || '')) return null; const [y, m] = ym.split('-').map(Number), d = new Date(); return (y - d.getFullYear()) * 12 + (m - 1 - d.getMonth()); };
  const ymText = ym => { const [y, m] = ym.split('-'); return `${m}.${y}`; };

  function form() {
    const c = car(), seg = (k, opts) => `<div class="seg" style="margin:0;flex-wrap:wrap">${opts.map(o => `<button data-act="pick" data-k="${k}" data-v="${o[0]}" class="${String(c[k] || '') === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`;
    return `<div class="card"><h2>Моя машина</h2><p class="muted">Заполните один раз — приложение покажет советы именно для вашей машины и напомнит о техосмотре. Данные остаются только на этом устройстве.</p>
      <label class="field"><span>Марка</span><select data-c="brand"><option value="">— выберите —</option>${BRANDS.map(b => `<option ${c.brand === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}<option value="other" ${c.brand === 'other' ? 'selected' : ''}>Другая марка</option></select></label>
      <label class="field"><span>Модель (необязательно)</span><input data-c="model" value="${esc(c.model || '')}" placeholder="например, Golf"></label>
      <label class="field"><span>Год выпуска (первой регистрации)</span><input data-c="year" inputmode="numeric" maxlength="4" value="${esc(c.year || '')}" placeholder="2012"></label>
      <label class="field"><span>Топливо</span></label>${seg('fuel', FUELS)}
      <label class="field" style="margin-top:1rem"><span>Экологический класс (есть в техпаспорте, поле 14 или 14.1)</span></label>${seg('euro', EUROS)}
      <label class="field" style="margin-top:1rem"><span>Следующий техосмотр (HU) — месяц и год на наклейке номера</span><input data-c="hu" type="month" value="${esc(c.hu || '')}"></label>
      <div class="row"><button class="btn" data-act="save">${ico('check')}Зберегти</button>${c.brand ? `<button class="btn ghost" data-act="cancel">Скасувати</button>` : ''}</div></div>`;
  }

  /* Правила: [условие, заголовок, текст] — показываются, только если подходят к машине. */
  function rules(c, age) {
    const f = c.fuel, e = Number(c.euro) || 0, R = [];
    if (age != null && age < 3) R.push(['Первый техосмотр', 'Новая машина идёт на первый техосмотр (HU) через 3 года после регистрации, потом — каждые 2 года.']);
    else R.push(['Техосмотр каждые 2 года', 'Техосмотр (HU, «TÜV») делают в TÜV, DEKRA, GTÜ или KÜS — цены примерно одинаковые, запишитесь заранее. Месяц следующей проверки — на круглой наклейке на заднем номере.']);
    if (f === 'gas') R.push(['Проверка газового оборудования', 'Для машины на газу при каждом техосмотре проверяют и газовую установку (Gasanlagenprüfung, GAP). Скажите об этом при записи.']);
    if (f === 'diesel' && e && e < 4) R.push(['Экологическая наклейка', 'Для зелёной наклейки (Umweltplakette) дизелю нужен класс Euro 4 или Euro 3 с сажевым фильтром. Без зелёной наклейки въезд в экологические зоны городов запрещён — штраф 100 €.']);
    else if (f === 'diesel') R.push(['Дизель в городе', 'В экологическую зону (знак «Umweltzone») можно только с зелёной наклейкой. В отдельных городах бывают запреты для старых дизелей на некоторых улицах — смотрите на знаки.']);
    if (f === 'benzin' && e === 1) R.push(['Экологическая наклейка', 'Бензиновой машине класса Euro 1 зелёная наклейка положена только с регулируемым катализатором (G-Kat). Проверьте в техпаспорте.']);
    if (f === 'elektro') R.push(['Электромобиль', 'Зарядка дешевле дома или по договору с одним поставщиком (Ladekarte), чем на случайной колонке без договора. Налог на машину для электромобилей на время освобождён — подробности на сайте таможни (Zoll, Kfz-Steuer).']);
    if (f === 'hybrid' || f === 'elektro') R.push(['Аварийная служба', 'При поломке гибрида или электромобиля не открывайте капот сами — вызовите помощь марки или ADAC и скажите, что машина электрическая.']);
    if (age != null && age >= 30) R.push(['Номер «H» для старых машин', 'Машине больше 30 лет: если она в хорошем оригинальном состоянии, можно получить номер с буквой H (Oldtimer). Налог тогда — около 192 € в год. Нужна отдельная экспертиза (§ 23 StVZO) в TÜV или DEKRA.']);
    if (age != null && age >= 8) R.push(['Ремонт старой машины', 'Для машины старше 8 лет свободная мастерская (freie Werkstatt) обычно дешевле официального сервиса. Всегда просите письменную смету — «Kostenvoranschlag» — и сравнивайте 2–3 предложения.']);
    if (age != null && age < 3) R.push(['Гарантия', 'Пока действует гарантия производителя, проходите сервис по плану (Serviceheft) — иначе гарантию могут не признать. Ремонт по гарантии делает официальный сервис марки.']);
    R.push(['Зимние шины', 'Зимой при снеге и гололёде нужны шины с символом горы и снежинки (Alpine-Symbol); старые шины только «M+S» больше не подходят. Штраф — от 60 € и балл во Фленсбурге.']);
    R.push(['Страховка: сменить до 30 ноября', 'Договор страховки (Kfz-Versicherung) обычно можно расторгнуть до 30 ноября — и с 1 января перейти к более дешёвой. Сравните цены заранее; скидку за безаварийную езду (SF-Klasse) новая страховая учтёт.']);
    R.push(['Что должно быть в машине', 'Аптечка (Verbandkasten), знак аварийной остановки и светоотражающий жилет — для каждого, кто едет. Проверьте срок годности аптечки.']);
    return R;
  }

  function page(el) {
    const c = car(), b = c.brand === 'other' ? '' : c.brand, d = b && brandData(b), city = window.PLACE.ort;
    const age = /^\d{4}$/.test(c.year || '') ? new Date().getFullYear() - Number(c.year) : null;
    const fuel = (FUELS.find(x => x[0] === c.fuel) || [0, ''])[1];
    const mt = monthsTo(c.hu);
    const huHtml = mt == null ? `<div class="note">${ico('calendar')}<div>Впишите месяц следующего техосмотра — приложение напомнит заранее.</div></div>`
      : mt < 0 ? `<div class="note warn">${ico('triangle-alert')}<div><b>Техосмотр просрочен (${ymText(c.hu)}).</b> Запишитесь как можно скорее: при просрочке больше 2 месяцев — штраф от 15 € и более дорогая проверка, больше 8 месяцев — 60 € и балл во Фленсбурге.</div></div>`
        : `<div class="note ${mt <= 1 ? 'warn' : 'info'}">${ico('calendar')}<div>Следующий техосмотр: <b>${ymText(c.hu)}</b> — ${mt === 0 ? 'в этом месяце' : `через ${mt} міс.`} Можно пройти и на месяц раньше.</div></div>`;
    el.innerHTML = `<div class="card"><div class="row" style="flex-wrap:nowrap"><span class="badge-ico">${ico('car')}</span><div style="flex:1"><h2 style="margin:0">${esc([b || 'Моя машина', c.model].filter(Boolean).join(' '))}</h2>
        <span class="muted">${esc([c.year, fuel, c.euro ? 'Euro ' + c.euro : ''].filter(Boolean).join(' · '))}${age != null ? ` · ${age} ${age % 10 === 1 && age % 100 !== 11 ? 'год' : age % 10 >= 2 && age % 10 <= 4 && (age % 100 < 10 || age % 100 >= 20) ? 'года' : 'лет'}` : ''}</span></div>
        <button class="btn ghost sm" data-act="edit">${ico('pencil')}Змінити</button></div>
        ${huHtml}${mt != null && mt >= 0 ? `<button class="btn soft sm" data-act="remind">${ico('bell')}Напомнить за месяц до техосмотра</button>` : ''}</div>
      <div class="card"><h2>Сервис рядом</h2><div class="list">
        ${b ? `<a class="item" href="${map(b + ' Vertragswerkstatt ' + city)}" target="_blank" rel="noopener"><span class="badge-ico amber">${ico('wrench')}</span><span class="body"><b>Официальный сервис ${esc(b)}</b><span>на карте рядом с ${esc(city)}</span></span>${ico('chevron-right')}</a>` : ''}
        <a class="item" href="${map('freie Kfz-Werkstatt ' + city)}" target="_blank" rel="noopener"><span class="badge-ico">${ico('wrench')}</span><span class="body"><b>Свободные мастерские</b><span>обычно дешевле — для машин после гарантии</span></span>${ico('chevron-right')}</a>
        <a class="item" href="${map('TÜV DEKRA Prüfstelle ' + city)}" target="_blank" rel="noopener"><span class="badge-ico green">${ico('circle-check')}</span><span class="body"><b>Техосмотр: TÜV, DEKRA, GTÜ</b><span>пункты проверки рядом</span></span>${ico('chevron-right')}</a>
        <a class="item" href="${map('Reifenservice ' + city)}" target="_blank" rel="noopener"><span class="badge-ico">${ico('repeat')}</span><span class="body"><b>Шиномонтаж</b><span>смена и хранение шин</span></span>${ico('chevron-right')}</a></div></div>
      ${d ? `<div class="card"><h2>${esc(b)}: помощь и гарантия</h2>
        ${d.hotline ? `<p>${ico('phone')} Помощь при поломке: <b class="num">${esc(d.hotline)}</b> <button class="btn ghost sm" data-copy="${esc(d.hotline)}">${ico('copy')}</button><br><span class="muted small">${esc(T(d, 'hotline'))}</span></p>` : ''}
        ${T(d, 'warranty') ? `<p><b>Гарантия:</b> ${esc(T(d, 'warranty'))}</p>` : ''}${T(d, 'tip') ? `<p><b>Совет:</b> ${esc(T(d, 'tip'))}</p>` : ''}
        <div class="row">${d.dealer_url ? `<a class="btn ghost sm" href="${esc(d.dealer_url)}" target="_blank" rel="noopener">${ico('map-pin')}Сервисы марки</a>` : ''}${d.recall_url ? `<a class="btn ghost sm" href="${esc(d.recall_url)}" target="_blank" rel="noopener">${ico('triangle-alert')}Отзывные кампании</a>` : ''}</div></div>` : ''}
      <div class="card"><h2>Для вашей машины</h2>${rules(c, age).map(r => `<details class="acc"><summary><span class="badge-ico">${ico('info')}</span>${esc(r[0])}<span class="chev">${ico('chevron-down')}</span></summary><div class="in"><p>${esc(r[1])}</p></div></details>`).join('')}</div>
      <div class="card"><h2>Отзыв машины производителем</h2><p>Иногда производитель бесплатно исправляет заводской дефект (Rückruf). Письмо приходит на адрес владельца. Список всех отзывов — на сайте ведомства KBA; номер машины (VIN, поле E в техпаспорте) можно проверить у официального сервиса марки.</p>
        <a class="btn ghost sm" href="https://www.kba.de/DE/Themen/Marktueberwachung/Rueckrufe/rueckrufe_node.html" target="_blank" rel="noopener">${ico('external-link')}Отзывы на сайте KBA</a></div>
      <div class="grid g3"><button class="tile" data-go="auto" style="min-height:0;flex-direction:row;align-items:center"><span class="badge-ico">${ico('car')}</span><b style="flex:1">Права, штрафы, авария</b></button>
        <button class="tile" data-go="dir/auto" style="min-height:0;flex-direction:row;align-items:center"><span class="badge-ico">${ico('landmark')}</span><b style="flex:1">Регистрация и права: адреса</b></button></div>`;
  }

  App.views.car = {
    title: 'Моя машина',
    render(el) { if (editing || !car().brand) el.innerHTML = form(); else page(el); el.classList.add('stack'); },
    actions: {
      pick(el) { car()[el.dataset.k] = el.dataset.v; el.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === el)); },
      save() {
        const c = car(); document.querySelectorAll('#view [data-c]').forEach(i => { c[i.dataset.c] = i.value.trim(); });
        if (!c.brand) { UI.toast('Выберите марку', 'info'); return; }
        if (c.year && !/^(19|20)\d\d$/.test(c.year)) { UI.toast('Год — четыре цифры, например 2012', 'info'); return; }
        editing = false; Store.save(); App.refresh();
      },
      cancel() { editing = false; App.refresh(); },
      edit() { editing = true; App.refresh(); },
      remind() {
        const [y, m] = car().hu.split('-').map(Number), d = new Date(y, m - 2, 1);
        Store.upsert('events', { title: 'Записаться на техосмотр (HU)', date: Store.ymd(d), time: '', place: '', note: 'Срок техосмотра: ' + ymText(car().hu) });
        UI.toast('Записано в «Зустрічі та прийоми»', 'check'); App.syncNotify && App.syncNotify();
      },
    },
  };
})();
