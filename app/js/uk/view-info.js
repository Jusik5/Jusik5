/* Создано tools/build-uk.js — не править вручную. */
/* Немецкий язык, инструкции, связь, пособия, настройки. */
(function () {
  const { ico, esc } = UI;
  let gq = '';

  const phraseRow = p => `<div class="phrase"><div class="body tap" data-say="${esc(p[0])}" role="button" tabindex="0" title="Натисніть, щоб прослухати"><span class="de">${esc(p[0])}</span><span class="pr">[${esc(p[2])}]</span><span class="ru">${esc(p[1])}</span></div>
    <button class="btn ghost icon" data-show="${esc(p[0])}" data-hint="${esc(p[1])}" aria-label="Показати співрозмовнику на весь екран">${ico('expand')}</button>
    <button class="btn soft icon" data-say="${esc(p[0])}" aria-label="Прослухати">${ico('volume-2')}</button></div>`;
  const findPhrases = q => { const w = q.toLowerCase(); return window.PHRASES.flatMap(c => c.list).filter(p => (p[0] + ' ' + p[1]).toLowerCase().includes(w)); };

  App.views.german = {
    title: p => { const c = window.PHRASES.find(x => x.id === p); return c ? c.n : p === 'words' ? 'Слова з листів' : p === 'numbers' ? 'Числа' : 'Німецька мова'; },
    back: p => p ? 'german' : null,
    render(el, p) {
      const c = window.PHRASES.find(x => x.id === p);
      if (c) el.innerHTML = `<div class="card">${c.list.map(phraseRow).join('')}</div>`;
      else if (p === 'words') el.innerHTML = `<div class="card"><div class="tbl-wrap"><table class="tbl">${window.GLOSSARY.map(g => `<tr><td><b>${esc(g[0])}</b> <button class="btn ghost sm icon" style="min-height:1.9rem;width:1.9rem" data-say="${esc(g[0].split(' / ')[0].replace(/\(.*\)/, '').trim())}">${ico('volume-2')}</button></td><td>${esc(g[1])}</td></tr>`).join('')}</table></div></div>`;
      else if (p === 'numbers') el.innerHTML = `<div class="grid g4">${window.NUMBERS.map(n => `<button class="tile" data-say="${n[1]}" style="min-height:0"><b style="font-size:1.6rem" class="num">${n[0]}</b><b style="color:var(--primary)">${n[1]}</b><span>[${n[2]}]</span></button>`).join('')}</div>
        <div class="note info">${ico('info')}<div>Двозначні числа німці називають «навпаки»: 25 — <b>fünfundzwanzig</b> («п’ять і двадцять»). Якщо диктують ціну чи телефон, попросіть написати: «Können Sie das bitte aufschreiben?»</div></div>`;
      else el.innerHTML = `<label class="search">${ico('search')}<input id="gq" type="search" placeholder="Знайти фразу українською чи німецькою" value="${esc(gq)}" autocomplete="off"></label>
        <div id="gres" class="card" ${gq ? '' : 'hidden'}>${gq ? findPhrases(gq).map(phraseRow).join('') : ''}</div>
        <div id="gcats" ${gq ? 'hidden' : ''}><div class="grid g3 stagger">${window.PHRASES.map(x => `<button class="tile" data-go="german/${x.id}"><span class="badge-ico amber">${ico(x.ic)}</span><b>${esc(x.n)}</b><span>${x.list.length} фраз</span></button>`).join('')}
          <button class="tile" data-go="german/words"><span class="badge-ico">${ico('notebook-pen')}</span><b>Слова з листів</b><span>Bescheid, Frist, Antrag…</span></button>
          <button class="tile" data-go="german/numbers"><span class="badge-ico">${ico('calculator')}</span><b>Числа</b><span>ціни, час, телефони</span></button></div>
          <div class="note info" style="margin-top:1rem">${ico('volume-2')}<div>Натисніть на будь-яку фразу — вона прозвучить німецькою (голос записано заздалегідь, інтернет не потрібен). Кнопка з оком покаже фразу великими літерами: можна просто показати екран співрозмовникові.</div></div></div>`;
      el.classList.add('stack');
    },
    onInput(e) {
      if (e.target.id !== 'gq') return; gq = e.target.value.trim();
      const r = document.getElementById('gres'); r.hidden = !gq; document.getElementById('gcats').hidden = !!gq;
      if (gq) r.innerHTML = findPhrases(gq).map(phraseRow).join('') || '<div class="empty">Не знайдено</div>';
    },
    actions: {
      show: el => UI.modal({ title: 'Покажіть співрозмовникові', wide: true, body: `<div class="show-big">${esc(el.dataset.t)}</div><p class="muted" style="text-align:center">${esc(el.dataset.r)}</p>`, footer: `<span class="spacer"></span><button class="btn" data-say="${esc(el.dataset.t)}">${ico('volume-2')}Прослухати</button>` }),
    },
  };

  const acc = (list, open) => list.map((g, i) => `<details class="acc" ${(open === true && i === 0) || (g.id && open === g.id) ? 'open' : ''} ${g.id ? `id="g-${g.id}"` : ''}><summary><span class="badge-ico ${g.col || ''}">${ico(g.ic || 'file-text')}</span>${esc(g.n)}<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${g.steps ? App.stepsHtml(g.steps) : ''}${g.html || ''}</div></details>`).join('');

  App.views.guides = {
    title: 'Як діяти',
    render(el, p) {
      el.innerHTML = `<div class="note info">${ico('info')}<div>Прості покрокові інструкції для типових ситуацій. Це загальна довідка, а не юридична консультація — у складному випадку зверніться по консультацію (див. Довідник → «Допомога і консультації»).</div></div>
        <button class="tile" data-go="pics" style="flex-direction:row;align-items:center;min-height:0;border-color:var(--accent)"><span class="badge-ico amber">${ico('image')}</span><span style="flex:1"><b>У картинках</b><br><span>Головні дії крок за кроком: лист, лікар, 112, квартира</span></span>${ico('chevron-right')}</button>
        ${window.GUIDES.map(s => `<div class="card"><h2>${esc(s.n)}</h2>${acc(s.items, p)}</div>`).join('')}`;
      el.classList.add('stack');
      const target = p && document.getElementById('g-' + p);
      if (target) setTimeout(() => target.scrollIntoView({ block: 'start' }), 60);
    },
  };

  const tariffTable = list => list.map(o => `<div class="card"><div class="row"><h3 style="flex:1">${esc(o.name)}</h3>${o.net ? `<span class="pill">мережа: ${esc(o.net)}</span>` : ''}</div>
    <div class="tbl-wrap"><table class="tbl plans"><tr><th>Тариф</th><th>Ціна</th><th>Інтернет</th><th>Дзвінки</th></tr>${o.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td class="num nowrap">${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</table></div>
    ${o.note ? `<p class="small" style="margin-top:.5rem">${o.note}</p>` : ''}
    <div class="row">${o.where ? `<span class="small muted" style="flex:1">${ico('shopping-cart')} ${esc(o.where)}</span>` : ''}<a class="btn ghost sm" href="${esc(o.web)}" target="_blank" rel="noopener">${ico('globe')}Сайт</a></div></div>`).join('');

  App.views.telecom = {
    title: p => p === 'net' ? 'Домашній інтернет' : p === 'abroad' ? 'Дзвінки за кордон' : 'Зв’язок та інтернет',
    render(el, p) {
      const T = window.TELECOM, tab = ['net', 'abroad'].includes(p) ? p : '';
      el.innerHTML = `<div class="chips">${[['', 'Мобільний зв’язок', 'smartphone'], ['abroad', 'Дзвінки за кордон', 'globe'], ['net', 'Домашній інтернет', 'wifi']].map(t => `<button class="chip ${t[0] === tab ? 'on' : ''}" data-go="telecom${t[0] ? '/' + t[0] : ''}">${ico(t[2])}${t[1]}</button>`).join('')}</div>
        <div class="note">${ico('info')}<div>${T.intro[tab || 'mobile']}</div></div>
        <div class="grid g2 stagger">${tariffTable(tab === 'net' ? T.internet : tab === 'abroad' ? T.abroad : T.mobile)}</div>
        <div class="card"><h2>Поради</h2><ul class="in" style="padding-left:1.2rem;margin:0">${T.tips[tab || 'mobile'].map(t => `<li>${t}</li>`).join('')}</ul></div>
        <p class="muted small">Ціни перевірено за сайтами операторів: ${esc(T.updated)}. Тарифи та акції часто змінюються — перед покупкою уточніть на сайті або в магазині.</p>`;
      el.classList.add('stack');
    },
  };

  App.views.benefits = {
    title: 'Допомога і пільги',
    render(el) {
      const B = window.BENEFITS;
      el.innerHTML = `<div class="kpis stagger">${B.facts.map(f => `<div class="kpi"><small>${esc(f.n)}</small><b>${esc(f.v)}</b><span class="small muted">${esc(f.note || '')}</span></div>`).join('')}</div>
        <div class="card">${acc(B.sections)}</div>
        <p class="muted small">Суми на ${esc(B.updated)}. Розмір допомоги змінюється, як правило, з 1 січня. Рішення у вашій справі ухвалює лише відомство; точні суми — у вашому Bescheid.</p>`;
      el.classList.add('stack');
    },
  };

  /** Универсальная страница из разворачивающихся разделов: window[KEY] = { updated, intro, facts, sections }. */
  App.infoView = (name, title, key, footer) => {
    App.views[name] = {
      title,
      render(el) {
        const B = window[key];
        if (!B) { el.innerHTML = `<div class="empty">${ico('map-pin')}<div>Цього розділу немає для вашого міста. Місто можна змінити в налаштуваннях.</div></div>`; return; }
        el.innerHTML = `${B.intro ? `<div class="note info">${ico('info')}<div>${B.intro}</div></div>` : ''}
          ${B.facts ? `<div class="kpis stagger">${B.facts.map(f => `<div class="kpi"><small>${esc(f.n)}</small><b>${esc(f.v)}</b><span class="small muted">${esc(f.note || '')}</span></div>`).join('')}</div>` : ''}
          ${(B.links || []).length ? `<div class="grid g3">${B.links.map(l => `<button class="tile" data-go="${l[0]}" style="min-height:0;flex-direction:row;align-items:center"><span class="badge-ico ${l[3] || ''}">${ico(l[2])}</span><b style="flex:1">${esc(l[1])}</b></button>`).join('')}</div>` : ''}
          ${B.flow && App.flowHtml ? App.flowHtml(B.flow) : ''}
          <div class="card">${acc(B.sections)}</div>
          <p class="muted small">${footer || 'Перевірено'}: ${esc(B.updated)}. Правила і ціни змінюються — уточнюйте перед візитом.</p>`;
        el.classList.add('stack');
      },
    };
  };
  App.infoView('city', 'Місто і дозвілля', 'CITY');
  App.infoView('p24', '§ 24: статус і права', 'P24');
  App.infoView('kur', 'Санаторії', 'KUR');
  App.infoView('lux', 'Люксембург', 'LUX');
  App.infoView('save', 'Як заощаджувати', 'SAVE');
  App.infoView('auto', 'Автомобілісту', 'AUTO');
  App.infoView('clubs', 'Клуби та спільноти', 'CLUBS');
  App.infoView('post', 'Посилки в Україну', 'POST');
  App.infoView('jobs', 'Підробіток', 'JOBS');
  App.infoView('news', 'Що змінюється у 2027 році', 'NEWS');
  if (window.AUTO) window.AUTO.flow = 'unfall';
  if (window.CITY) window.CITY.links = [['dir/sights', 'Визначні пам’ятки', 'library', 'amber'], ['dir/church', 'Церкви та громади', 'church', ''], ['dir/cheap', 'Безкоштовно і недорого', 'hand-coins', 'green']];

  App.views.settings = {
    title: 'Налаштування',
    render(el) {
      const s = Store.s.settings;
      const seg = (k, opts) => `<div class="seg" style="margin:0;--seg:${2 + Math.max(...opts.map(o => String(o[1]).length)) * .58}rem">${opts.map(o => `<button data-act="set" data-k="${k}" data-v="${o[0]}" class="${String(s[k]) === String(o[0]) ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`;
      el.innerHTML = `
        <div class="card"><h2>Язык · Мова</h2>
          <div class="seg" style="margin:0"><button data-act="lang" data-v="ru" class="${window.LANG === 'ru' ? 'on' : ''}">Русский</button><button data-act="lang" data-v="uk" class="${window.LANG === 'uk' ? 'on' : ''}">Українська</button></div></div>
        <div class="card"><h2>Моє місто</h2><p style="margin:.2rem 0 .7rem"><b>${esc(window.PLACE.town || window.PLACE.name)}</b>${window.PLACE.town ? ` <span class="muted">(${esc(window.PLACE.name)})</span>` : ''}, ${esc(window.PLACE.landName)}</p>
          <button class="btn soft" data-act="place">${ico('map-pin')}Змінити місто</button></div>
        <div class="card"><h2>Вигляд</h2>
          <label class="field"><span>Головна сторінка і меню</span></label>${seg('simple', [[true, 'Простий вигляд'], [false, 'Повний вигляд']])}<p class="muted small" style="margin-top:-.4rem">Розділи та кнопки однакові. У повному вигляді на головній додатково видно гроші, зустрічі й платежі, а у «Фінансах» — план, регулярні платежі, цілі та список покупок.</p>
          <label class="field" style="margin-top:1rem"><span>Розмір шрифту</span></label>${seg('font', [[0, 'Звичайний'], [1, 'Великий'], [2, 'Дуже великий']])}
          <label class="field" style="margin-top:1rem"><span>Оформлення</span></label>${seg('theme', [['light', 'Світле'], ['dark', 'Темне']])}
          <label class="field" style="margin-top:1rem"><span>Анімація</span></label>${seg('motion', [[true, 'Увімкнена'], [false, 'Вимкнена']])}</div>
        <button class="tile" data-go="sync" style="flex-direction:row;align-items:center;min-height:0;border-color:var(--accent)"><span class="badge-ico amber">${ico('repeat')}</span><span style="flex:1"><b>Телефон і комп’ютер разом</b><br><span>Перенести записи на інший пристрій — без реєстрації</span></span>${ico('chevron-right')}</button>
        <div class="card"><h2>Мої дані</h2><p class="muted">Усі записи зберігаються лише на цьому пристрої і нікуди не надсилаються. Щоб не втратити їх при зміні телефона чи комп’ютера, збережіть резервну копію.</p>
          <div class="row"><button class="btn" data-act="backup">${ico('download')}Зберегти копію</button><button class="btn ghost" data-act="restore">${ico('upload')}Відновити з копії</button><button class="btn ghost" data-act="csv">${ico('file-text')}Фінанси в Excel (CSV)</button></div>
          <div class="row" style="margin-top:1rem"><button class="btn danger-ghost" data-act="wipe">${ico('trash-2')}Видалити всі мої дані</button></div></div>
        <div class="card"><h2>Про застосунок</h2><p><b>Опора</b> — безплатний помічник для російськомовних та україномовних пенсіонерів у Німеччині. Версія ${esc(window.APP_VERSION)}.</p>
          <p><b>Розробник застосунку:</b> Nephrite Group LTD. <a href="mailto:office@nephritegroup.uk">office@nephritegroup.uk</a></p>
          <div class="row" style="margin-bottom:.7rem"><button class="btn soft" data-act="upd">${ico('download')}Перевірити оновлення</button></div>${App.updateBanner ? App.updateBanner() : ''}
          <p class="muted small">Працює без інтернету (інтернет потрібен лише для розкладів, карт, сайтів і живого перекладача). Без реклами й реєстрації. Ваші записи застосунок нікуди не надсилає. Під час пошуку поїздки служба розкладів Transitous отримує лише адреси «звідки» і «куди» та час. ${App.chatOn() ? 'Якщо ви увійдете в чат, його сервер у Німеччині зберігає ваше ім’я в чаті, місто, повідомлення та фото; видалити все можна в самому чаті.' : ''} У живому перекладачі запис голосу обробляє голосова служба телефона (зазвичай Google). Довідкові відомості зібрано з відкритих офіційних джерел (${esc(window.DIRECTORY.updated)}) і можуть застаріти; застосунок не замінює консультацію лікаря, юриста чи відомства. Іконки: Lucide (ISC).</p></div>`;
      el.classList.add('stack');
    },
    actions: {
      set(el) { let v = el.dataset.v; const k = el.dataset.k; if (k === 'font') v = Number(v); if (k === 'motion' || k === 'simple') v = v === 'true'; Store.s.settings[k] = v; Store.save(); App.applySettings(); App.refresh(); },
      lang(el) { window.setLang(el.dataset.v); },
      place() { App.choosePlace(); },
      async upd() { await App.checkUpdate(true); App.refresh(); },
      backup() { UI.saveFile(`opora-kopija-${Store.today()}.json`, 'application/json', Store.exportJSON()); UI.toast('Копію збережено'); },
      csv() { UI.saveFile(`opora-finansy-${Store.today()}.csv`, 'text/csv', Store.exportCSV()); },
      restore() { UI.pickFile('.json,application/json', t => { try { Store.importJSON(t); App.applySettings(); App.refresh(); UI.toast('Дані відновлено'); } catch (e) { UI.toast(e.message || 'Не вдалося прочитати файл', 'circle-alert'); } }); },
      wipe() { UI.confirmBox('Видалити всі записи про фінанси, картку, зустрічі та обране? Скасувати це буде неможливо.', 'Видалити все', () => { Store.reset(); App.applySettings(); App.go('home'); UI.toast('Дані видалено', 'trash-2'); }); },
    },
  };
})();
