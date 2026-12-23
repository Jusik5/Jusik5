/* Создано tools/build-uk.js — не править вручную. */
/* Моя машина: марка, год, топливо, техосмотр — и советы именно для этой машины. */
(function () {
  const { ico, esc } = UI;
  const BRANDS = ['Volkswagen', 'Mercedes-Benz', 'BMW', 'Audi', 'Opel', 'Ford', 'Škoda', 'Seat', 'Cupra', 'Renault', 'Dacia', 'Toyota', 'Hyundai', 'Kia', 'Fiat', 'Peugeot', 'Citroën', 'DS', 'Nissan', 'Mazda', 'Volvo', 'Mini', 'Suzuki', 'Honda', 'Mitsubishi', 'Tesla', 'smart', 'Porsche', 'Jeep', 'Alfa Romeo', 'MG', 'BYD', 'Subaru', 'Land Rover', 'Lexus', 'Jaguar', 'Lada', 'Polestar'];
  const FUELS = [['benzin', 'Бензин'], ['diesel', 'Дизель'], ['hybrid', 'Гібрид'], ['elektro', 'Електро'], ['gas', 'Газ (LPG/CNG)']];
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
    const c = car(), seg = (k, opts) => `<div class="seg" style="margin:0;--seg:${2 + Math.max(...opts.map(o => String(o[1]).length)) * .58}rem">${opts.map(o => `<button data-act="pick" data-k="${k}" data-v="${o[0]}" class="${String(c[k] || '') === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`;
    return `<div class="card"><h2>Моє авто</h2><p class="muted">Заповніть один раз — застосунок покаже поради саме для вашого авто і нагадає про техогляд. Дані залишаються лише на цьому пристрої.</p>
      <label class="field"><span>Марка</span><select data-c="brand"><option value="">— оберіть —</option>${BRANDS.map(b => `<option ${c.brand === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}<option value="other" ${c.brand === 'other' ? 'selected' : ''}>Інша марка</option></select></label>
      <label class="field"><span>Модель (необов’язково)</span><input data-c="model" value="${esc(c.model || '')}" placeholder="наприклад, Golf"></label>
      <label class="field"><span>Рік випуску (першої реєстрації)</span><input data-c="year" inputmode="numeric" maxlength="4" value="${esc(c.year || '')}" placeholder="2012"></label>
      <label class="field"><span>Пальне</span></label>${seg('fuel', FUELS)}
      <label class="field" style="margin-top:1rem"><span>Екологічний клас (є в техпаспорті, поле 14 або 14.1)</span></label>${seg('euro', EUROS)}
      <label class="field" style="margin-top:1rem"><span>Наступний техогляд (HU) — місяць і рік на наклейці номера</span><input data-c="hu" type="month" value="${esc(c.hu || '')}"></label>
      <div class="row"><button class="btn" data-act="save">${ico('check')}Зберегти</button>${c.brand ? `<button class="btn ghost" data-act="cancel">Скасувати</button>` : ''}</div></div>`;
  }

  /* Правила: [условие, заголовок, текст] — показываются, только если подходят к машине. */
  function rules(c, age) {
    const f = c.fuel, e = Number(c.euro) || 0, R = [];
    if (age != null && age < 3) R.push(['Перший техогляд', 'Нове авто проходить перший техогляд (HU) через 3 роки після реєстрації, потім — кожні 2 роки.']);
    else R.push(['Техогляд кожні 2 роки', 'Техогляд (HU, «TÜV») роблять у TÜV, DEKRA, GTÜ або KÜS — ціни приблизно однакові, запишіться заздалегідь. Місяць наступної перевірки — на круглій наклейці на задньому номері.']);
    if (f === 'gas') R.push(['Перевірка газового обладнання', 'Для авто на газу під час кожного техогляду перевіряють і газову установку (Gasanlagenprüfung, GAP). Скажіть про це під час запису.']);
    if (f === 'diesel' && e && e < 4) R.push(['Екологічна наклейка', 'Для зеленої наклейки (Umweltplakette) дизелю потрібен клас Euro 4 або Euro 3 із сажовим фільтром. Без зеленої наклейки в’їзд до екологічних зон міст заборонено — штраф 100 €.']);
    else if (f === 'diesel') R.push(['Дизель у місті', 'До екологічної зони (знак «Umweltzone») можна лише із зеленою наклейкою. В окремих містах бувають заборони для старих дизелів на деяких вулицях — дивіться на знаки.']);
    if (f === 'benzin' && e === 1) R.push(['Екологічна наклейка', 'Бензиновому авто класу Euro 1 зелена наклейка належить лише з регульованим каталізатором (G-Kat). Перевірте в техпаспорті.']);
    if (f === 'elektro') R.push(['Електромобіль', 'Заряджання дешевше вдома або за договором з одним постачальником (Ladekarte), ніж на випадковій колонці без договору. Електромобілі тимчасово звільнені від податку на авто — подробиці на сайті митниці (Zoll, Kfz-Steuer).']);
    if (f === 'hybrid' || f === 'elektro') R.push(['Аварійна служба', 'Якщо зламався гібрид чи електромобіль, не відкривайте капот самі — викличте допомогу марки або ADAC і скажіть, що авто електричне.']);
    if (age != null && age >= 30) R.push(['Номер «H» для старих авто', 'Авто понад 30 років: якщо воно в доброму оригінальному стані, можна отримати номер з літерою H (Oldtimer). Податок тоді — близько 192 € на рік. Потрібна окрема експертиза (§ 23 StVZO) у TÜV або DEKRA.']);
    if (age != null && age >= 8) R.push(['Ремонт старого авто', 'Для авто, старшого за 8 років, незалежна майстерня (freie Werkstatt) зазвичай дешевша за офіційний сервіс. Завжди просіть письмовий кошторис — «Kostenvoranschlag» — і порівнюйте 2–3 пропозиції.']);
    if (age != null && age < 3) R.push(['Гарантія', 'Поки діє гарантія виробника, проходьте сервіс за планом (Serviceheft) — інакше гарантію можуть не визнати. Ремонт за гарантією робить офіційний сервіс марки.']);
    R.push(['Зимові шини', 'Узимку під час снігу й ожеледиці потрібні шини із символом гори та сніжинки (Alpine-Symbol); старі шини лише з «M+S» більше не підходять. Штраф — від 60 € і бал у Фленсбурзі.']);
    R.push(['Страховка: змінити до 30 листопада', 'Договір страховки (Kfz-Versicherung) зазвичай можна розірвати до 30 листопада — і з 1 січня перейти до дешевшої. Порівняйте ціни заздалегідь; знижку за безаварійну їзду (SF-Klasse) нова страхова врахує.']);
    R.push(['Що має бути в авто', 'Аптечка (Verbandkasten), знак аварійної зупинки та світловідбивний жилет — для кожного, хто їде. Перевірте термін придатності аптечки.']);
    return R;
  }

  function page(el) {
    const c = car(), b = c.brand === 'other' ? '' : c.brand, d = b && brandData(b), city = window.PLACE.ort;
    const age = /^\d{4}$/.test(c.year || '') ? new Date().getFullYear() - Number(c.year) : null;
    const fuel = (FUELS.find(x => x[0] === c.fuel) || [0, ''])[1];
    const mt = monthsTo(c.hu);
    const huHtml = mt == null ? `<div class="note">${ico('calendar')}<div>Впишіть місяць наступного техогляду — застосунок нагадає заздалегідь.</div></div>`
      : mt < 0 ? `<div class="note warn">${ico('triangle-alert')}<div><b>Техогляд прострочено (${ymText(c.hu)}).</b> Запишіться якнайшвидше: якщо прострочено понад 2 місяці — штраф від 15 € і дорожча перевірка, понад 8 місяців — 60 € і бал у Фленсбурзі.</div></div>`
        : `<div class="note ${mt <= 1 ? 'warn' : 'info'}">${ico('calendar')}<div>Наступний техогляд: <b>${ymText(c.hu)}</b> — ${mt === 0 ? 'цього місяця' : `через ${mt} міс.`} Можна пройти й на місяць раніше.</div></div>`;
    el.innerHTML = `<div class="card"><div class="row" style="flex-wrap:nowrap"><span class="badge-ico">${ico('car')}</span><div style="flex:1"><h2 style="margin:0">${esc([b || 'Моє авто', c.model].filter(Boolean).join(' '))}</h2>
        <span class="muted">${esc([c.year, fuel, c.euro ? 'Euro ' + c.euro : ''].filter(Boolean).join(' · '))}${age != null ? ` · ${age} ${age % 10 === 1 && age % 100 !== 11 ? 'рік' : age % 10 >= 2 && age % 10 <= 4 && (age % 100 < 10 || age % 100 >= 20) ? 'роки' : 'років'}` : ''}</span></div>
        <button class="btn ghost sm" data-act="edit">${ico('pencil')}Змінити</button></div>
        ${huHtml}${mt != null && mt >= 0 ? `<button class="btn soft sm" data-act="remind">${ico('bell')}Нагадати за місяць до техогляду</button>` : ''}</div>
      <div class="card"><h2>Сервіс поруч</h2><div class="list">
        ${b ? `<a class="item" href="${map(b + ' Vertragswerkstatt ' + city)}" target="_blank" rel="noopener"><span class="badge-ico amber">${ico('wrench')}</span><span class="body"><b>Офіційний сервіс ${esc(b)}</b><span>на мапі поруч із ${esc(city)}</span></span>${ico('chevron-right')}</a>` : ''}
        <a class="item" href="${map('freie Kfz-Werkstatt ' + city)}" target="_blank" rel="noopener"><span class="badge-ico">${ico('wrench')}</span><span class="body"><b>Незалежні майстерні</b><span>зазвичай дешевше — для авто після гарантії</span></span>${ico('chevron-right')}</a>
        <a class="item" href="${map('TÜV DEKRA Prüfstelle ' + city)}" target="_blank" rel="noopener"><span class="badge-ico green">${ico('circle-check')}</span><span class="body"><b>Техогляд: TÜV, DEKRA, GTÜ</b><span>пункти перевірки поруч</span></span>${ico('chevron-right')}</a>
        <a class="item" href="${map('Reifenservice ' + city)}" target="_blank" rel="noopener"><span class="badge-ico">${ico('repeat')}</span><span class="body"><b>Шиномонтаж</b><span>заміна і зберігання шин</span></span>${ico('chevron-right')}</a></div></div>
      ${d ? `<div class="card"><h2>${esc(b)}: допомога і гарантія</h2>
        ${d.hotline ? `<p>${ico('phone')} Допомога в разі поломки: <b class="num">${esc(d.hotline)}</b> <button class="btn ghost sm" data-copy="${esc(d.hotline)}">${ico('copy')}</button><br><span class="muted small">${esc(T(d, 'hotline'))}</span></p>` : ''}
        ${T(d, 'warranty') ? `<p><b>Гарантія:</b> ${esc(T(d, 'warranty'))}</p>` : ''}${T(d, 'tip') ? `<p><b>Порада:</b> ${esc(T(d, 'tip'))}</p>` : ''}
        <div class="row">${d.dealer_url ? `<a class="btn ghost sm" href="${esc(d.dealer_url)}" target="_blank" rel="noopener">${ico('map-pin')}Сервіси марки</a>` : ''}${d.recall_url ? `<a class="btn ghost sm" href="${esc(d.recall_url)}" target="_blank" rel="noopener">${ico('triangle-alert')}Відкличні кампанії</a>` : ''}</div></div>` : ''}
      <div class="card"><h2>Для вашого авто</h2>${rules(c, age).map(r => `<details class="acc"><summary><span class="badge-ico">${ico('info')}</span>${esc(r[0])}<span class="chev">${ico('chevron-down')}</span></summary><div class="in"><p>${esc(r[1])}</p></div></details>`).join('')}</div>
      <div class="card"><h2>Відкликання авто виробником</h2><p>Іноді виробник безкоштовно виправляє заводський дефект (Rückruf). Лист приходить на адресу власника. Перелік усіх відкликань — на сайті відомства KBA; номер авто (VIN, поле E в техпаспорті) можна перевірити в офіційному сервісі марки.</p>
        <a class="btn ghost sm" href="https://www.kba.de/DE/Themen/Marktueberwachung/Rueckrufe/rueckrufe_node.html" target="_blank" rel="noopener">${ico('external-link')}Відкликання на сайті KBA</a></div>
      <div class="grid g3"><button class="tile" data-go="auto" style="min-height:0;flex-direction:row;align-items:center"><span class="badge-ico">${ico('car')}</span><b style="flex:1">Права, штрафи, аварія</b></button>
        <button class="tile" data-go="dir/auto" style="min-height:0;flex-direction:row;align-items:center"><span class="badge-ico">${ico('landmark')}</span><b style="flex:1">Реєстрація і права: адреси</b></button></div>`;
  }

  App.views.car = {
    title: 'Моє авто',
    render(el) { if (editing || !car().brand) el.innerHTML = form(); else page(el); el.classList.add('stack'); },
    actions: {
      pick(el) { car()[el.dataset.k] = el.dataset.v; el.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === el)); },
      save() {
        const c = car(); document.querySelectorAll('#view [data-c]').forEach(i => { c[i.dataset.c] = i.value.trim(); });
        if (!c.brand) { UI.toast('Оберіть марку', 'info'); return; }
        if (c.year && !/^(19|20)\d\d$/.test(c.year)) { UI.toast('Рік — чотири цифри, наприклад 2012', 'info'); return; }
        editing = false; Store.save(); App.refresh();
      },
      cancel() { editing = false; App.refresh(); },
      edit() { editing = true; App.refresh(); },
      remind() {
        const [y, m] = car().hu.split('-').map(Number), d = new Date(y, m - 2, 1);
        Store.upsert('events', { title: 'Записатися на техогляд (HU)', date: Store.ymd(d), time: '', place: '', note: 'Термін техогляду: ' + ymText(car().hu) });
        UI.toast('Записано в «Зустрічі та прийоми»', 'check'); App.syncNotify && App.syncNotify();
      },
    },
  };
})();
