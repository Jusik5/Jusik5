/* Немецкий язык, инструкции, связь, пособия, настройки. */
(function () {
  const { ico, esc } = UI;
  let gq = '';

  const phraseRow = p => `<div class="phrase"><div class="body tap" data-say="${esc(p[0])}" role="button" tabindex="0" title="Нажмите, чтобы прослушать"><span class="de">${esc(p[0])}</span><span class="pr">[${esc(p[2])}]</span><span class="ru">${esc(p[1])}</span></div>
    <button class="btn ghost icon" data-show="${esc(p[0])}" data-hint="${esc(p[1])}" aria-label="Показать собеседнику на весь экран">${ico('expand')}</button>
    <button class="btn soft icon" data-say="${esc(p[0])}" aria-label="Прослушать">${ico('volume-2')}</button></div>`;
  const findPhrases = q => { const w = q.toLowerCase(); return window.PHRASES.flatMap(c => c.list).filter(p => (p[0] + ' ' + p[1]).toLowerCase().includes(w)); };

  App.views.german = {
    title: p => { const c = window.PHRASES.find(x => x.id === p); return c ? c.n : p === 'words' ? 'Слова из писем' : p === 'numbers' ? 'Числа' : 'Немецкий язык'; },
    back: p => p ? 'german' : null,
    render(el, p) {
      const c = window.PHRASES.find(x => x.id === p);
      if (c) el.innerHTML = `<div class="card">${c.list.map(phraseRow).join('')}</div>`;
      else if (p === 'words') el.innerHTML = `<div class="card"><div class="tbl-wrap"><table class="tbl">${window.GLOSSARY.map(g => `<tr><td><b>${esc(g[0])}</b> <button class="btn ghost sm icon" style="min-height:1.9rem;width:1.9rem" data-say="${esc(g[0].split(' / ')[0].replace(/\(.*\)/, '').trim())}">${ico('volume-2')}</button></td><td>${esc(g[1])}</td></tr>`).join('')}</table></div></div>`;
      else if (p === 'numbers') el.innerHTML = `<div class="grid g4">${window.NUMBERS.map(n => `<button class="tile" data-say="${n[1]}" style="min-height:0"><b style="font-size:1.6rem" class="num">${n[0]}</b><b style="color:var(--primary)">${n[1]}</b><span>[${n[2]}]</span></button>`).join('')}</div>
        <div class="note info">${ico('info')}<div>Двузначные числа немцы говорят «наоборот»: 25 — <b>fünfundzwanzig</b> («пять и двадцать»). Если диктуют цену или телефон, попросите написать: «Können Sie das bitte aufschreiben?»</div></div>`;
      else el.innerHTML = `<label class="search">${ico('search')}<input id="gq" type="search" placeholder="Найти фразу по-русски или по-немецки" value="${esc(gq)}" autocomplete="off"></label>
        <div id="gres" class="card" ${gq ? '' : 'hidden'}>${gq ? findPhrases(gq).map(phraseRow).join('') : ''}</div>
        <div id="gcats" ${gq ? 'hidden' : ''}><div class="grid g3 stagger">${window.PHRASES.map(x => `<button class="tile" data-go="german/${x.id}"><span class="badge-ico amber">${ico(x.ic)}</span><b>${esc(x.n)}</b><span>${x.list.length} фраз</span></button>`).join('')}
          <button class="tile" data-go="german/words"><span class="badge-ico">${ico('notebook-pen')}</span><b>Слова из писем</b><span>Bescheid, Frist, Antrag…</span></button>
          <button class="tile" data-go="german/numbers"><span class="badge-ico">${ico('calculator')}</span><b>Числа</b><span>цены, время, телефоны</span></button></div>
          <div class="note info" style="margin-top:1rem">${ico('volume-2')}<div>Нажмите на любую фразу — она прозвучит по-немецки (голос записан заранее, интернет не нужен). Кнопка с глазом покажет фразу крупно: можно просто показать экран собеседнику.</div></div></div>`;
      el.classList.add('stack');
    },
    onInput(e) {
      if (e.target.id !== 'gq') return; gq = e.target.value.trim();
      const r = document.getElementById('gres'); r.hidden = !gq; document.getElementById('gcats').hidden = !!gq;
      if (gq) r.innerHTML = findPhrases(gq).map(phraseRow).join('') || '<div class="empty">Не найдено</div>';
    },
    actions: {
      show: el => UI.modal({ title: 'Покажите собеседнику', wide: true, body: `<div class="show-big">${esc(el.dataset.t)}</div><p class="muted" style="text-align:center">${esc(el.dataset.r)}</p>`, footer: `<span class="spacer"></span><button class="btn" data-say="${esc(el.dataset.t)}">${ico('volume-2')}Прослушать</button>` }),
    },
  };

  const acc = (list, open) => list.map((g, i) => `<details class="acc" ${(open === true && i === 0) || (g.id && open === g.id) ? 'open' : ''} ${g.id ? `id="g-${g.id}"` : ''}><summary><span class="badge-ico ${g.col || ''}">${ico(g.ic || 'file-text')}</span>${esc(g.n)}<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${g.steps ? App.stepsHtml(g.steps) : ''}${g.html || ''}</div></details>`).join('');

  App.views.guides = {
    title: 'Как поступить',
    render(el, p) {
      el.innerHTML = `<div class="note info">${ico('info')}<div>Простые пошаговые инструкции для типичных ситуаций. Это общая справка, а не юридическая консультация — в сложном случае обратитесь в консультацию (см. Справочник → «Помощь и консультации»).</div></div>
        <button class="tile" data-go="pics" style="flex-direction:row;align-items:center;min-height:0;border-color:var(--accent)"><span class="badge-ico amber">${ico('image')}</span><span style="flex:1"><b>В картинках</b><br><span>Главные действия по шагам: письмо, врач, 112, квартира</span></span>${ico('chevron-right')}</button>
        ${window.GUIDES.map(s => `<div class="card"><h2>${esc(s.n)}</h2>${acc(s.items, p)}</div>`).join('')}`;
      el.classList.add('stack');
      const target = p && document.getElementById('g-' + p);
      if (target) setTimeout(() => target.scrollIntoView({ block: 'start' }), 60);
    },
  };

  const tariffTable = list => list.map(o => `<div class="card"><div class="row"><h3 style="flex:1">${esc(o.name)}</h3>${o.net ? `<span class="pill">сеть: ${esc(o.net)}</span>` : ''}</div>
    <div class="tbl-wrap"><table class="tbl plans"><tr><th>Тариф</th><th>Цена</th><th>Интернет</th><th>Звонки</th></tr>${o.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td class="num nowrap">${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</table></div>
    ${o.note ? `<p class="small" style="margin-top:.5rem">${o.note}</p>` : ''}
    <div class="row">${o.where ? `<span class="small muted" style="flex:1">${ico('shopping-cart')} ${esc(o.where)}</span>` : ''}<a class="btn ghost sm" href="${esc(o.web)}" target="_blank" rel="noopener">${ico('globe')}Сайт</a></div></div>`).join('');

  App.views.telecom = {
    title: p => p === 'net' ? 'Домашний интернет' : p === 'abroad' ? 'Звонки за границу' : 'Связь и интернет',
    render(el, p) {
      const T = window.TELECOM, tab = ['net', 'abroad'].includes(p) ? p : '';
      el.innerHTML = `<div class="chips">${[['', 'Мобильная связь', 'smartphone'], ['abroad', 'Звонки за границу', 'globe'], ['net', 'Домашний интернет', 'wifi']].map(t => `<button class="chip ${t[0] === tab ? 'on' : ''}" data-go="telecom${t[0] ? '/' + t[0] : ''}">${ico(t[2])}${t[1]}</button>`).join('')}</div>
        <div class="note">${ico('info')}<div>${T.intro[tab || 'mobile']}</div></div>
        <div class="grid g2 stagger">${tariffTable(tab === 'net' ? T.internet : tab === 'abroad' ? T.abroad : T.mobile)}</div>
        <div class="card"><h2>Советы</h2><ul class="in" style="padding-left:1.2rem;margin:0">${T.tips[tab || 'mobile'].map(t => `<li>${t}</li>`).join('')}</ul></div>
        <p class="muted small">Цены проверены по сайтам операторов: ${esc(T.updated)}. Тарифы и акции часто меняются — перед покупкой уточните на сайте или в магазине.</p>`;
      el.classList.add('stack');
    },
  };

  App.views.benefits = {
    title: 'Пособия и льготы',
    render(el) {
      const B = window.BENEFITS;
      el.innerHTML = `<div class="kpis stagger">${B.facts.map(f => `<div class="kpi"><small>${esc(f.n)}</small><b>${esc(f.v)}</b><span class="small muted">${esc(f.note || '')}</span></div>`).join('')}</div>
        <div class="card">${acc(B.sections)}</div>
        <p class="muted small">Суммы на ${esc(B.updated)}. Размер пособий меняется, как правило, с 1 января. Решение по вашему делу принимает только ведомство; точные суммы — в вашем Bescheid.</p>`;
      el.classList.add('stack');
    },
  };

  /** Универсальная страница из разворачивающихся разделов: window[KEY] = { updated, intro, facts, sections }. */
  App.infoView = (name, title, key, footer) => {
    App.views[name] = {
      title,
      render(el) {
        const B = window[key];
        if (!B) { el.innerHTML = `<div class="empty">${ico('map-pin')}<div>Этого раздела нет для вашего города. Город можно поменять в настройках.</div></div>`; return; }
        el.innerHTML = `${B.intro ? `<div class="note info">${ico('info')}<div>${B.intro}</div></div>` : ''}
          ${B.facts ? `<div class="kpis stagger">${B.facts.map(f => `<div class="kpi"><small>${esc(f.n)}</small><b>${esc(f.v)}</b><span class="small muted">${esc(f.note || '')}</span></div>`).join('')}</div>` : ''}
          ${(B.links || []).length ? `<div class="grid g3">${B.links.map(l => `<button class="tile" data-go="${l[0]}" style="min-height:0;flex-direction:row;align-items:center"><span class="badge-ico ${l[3] || ''}">${ico(l[2])}</span><b style="flex:1">${esc(l[1])}</b></button>`).join('')}</div>` : ''}
          ${B.flow && App.flowHtml ? App.flowHtml(B.flow) : ''}
          <div class="card">${acc(B.sections)}</div>
          <p class="muted small">${footer || 'Проверено'}: ${esc(B.updated)}. Правила и цены меняются — уточняйте перед визитом.</p>`;
        el.classList.add('stack');
      },
    };
  };
  App.infoView('city', 'Город и досуг', 'CITY');
  App.infoView('p24', '§ 24: статус и права', 'P24');
  App.infoView('kur', 'Санатории', 'KUR');
  App.infoView('lux', 'Люксембург', 'LUX');
  App.infoView('save', 'Как экономить', 'SAVE');
  App.infoView('auto', 'Автомобилисту', 'AUTO');
  App.infoView('clubs', 'Клубы и сообщества', 'CLUBS');
  App.infoView('post', 'Посылки в Украину', 'POST');
  App.infoView('jobs', 'Подработка', 'JOBS');
  App.infoView('news', 'Что меняется в 2027 году', 'NEWS');
  if (window.AUTO) window.AUTO.flow = 'unfall';
  if (window.CITY) window.CITY.links = [['dir/sights', 'Достопримечательности', 'library', 'amber'], ['dir/church', 'Церкви и общины', 'church', ''], ['dir/cheap', 'Бесплатно и недорого', 'hand-coins', 'green']];

  App.views.settings = {
    title: 'Настройки',
    render(el) {
      const s = Store.s.settings;
      const seg = (k, opts) => `<div class="seg" style="margin:0;--seg:${2 + Math.max(...opts.map(o => String(o[1]).length)) * .58}rem">${opts.map(o => `<button data-act="set" data-k="${k}" data-v="${o[0]}" class="${String(s[k]) === String(o[0]) ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`;
      el.innerHTML = `
        <div class="card"><h2>Язык · Мова</h2>
          <div class="seg" style="margin:0"><button data-act="lang" data-v="ru" class="${window.LANG === 'ru' ? 'on' : ''}">Русский</button><button data-act="lang" data-v="uk" class="${window.LANG === 'uk' ? 'on' : ''}">Українська</button></div></div>
        <div class="card"><h2>Мой город</h2><p style="margin:.2rem 0 .7rem"><b>${esc(window.PLACE.town || window.PLACE.name)}</b>${window.PLACE.town ? ` <span class="muted">(${esc(window.PLACE.name)})</span>` : ''}, ${esc(window.PLACE.landName)}</p>
          <button class="btn soft" data-act="place">${ico('map-pin')}Изменить город</button></div>
        <div class="card"><h2>Вид</h2>
          <label class="field"><span>Главная страница и меню</span></label>${seg('simple', [[true, 'Простой вид'], [false, 'Полный вид']])}<p class="muted small" style="margin-top:-.4rem">Разделы и кнопки одинаковые. В полном виде на главной дополнительно видны деньги, встречи и платежи, а в «Финансах» — план, регулярные платежи, цели и список покупок.</p>
          <label class="field" style="margin-top:1rem"><span>Размер шрифта</span></label>${seg('font', [[0, 'Обычный'], [1, 'Крупный'], [2, 'Очень крупный']])}
          <label class="field" style="margin-top:1rem"><span>Оформление</span></label>${seg('theme', [['light', 'Светлое'], ['dark', 'Тёмное']])}
          <label class="field" style="margin-top:1rem"><span>Анимация</span></label>${seg('motion', [[true, 'Включена'], [false, 'Выключена']])}</div>
        <button class="tile" data-go="sync" style="flex-direction:row;align-items:center;min-height:0;border-color:var(--accent)"><span class="badge-ico amber">${ico('repeat')}</span><span style="flex:1"><b>Телефон и компьютер вместе</b><br><span>Перенести записи на другое устройство — без регистрации</span></span>${ico('chevron-right')}</button>
        <div class="card"><h2>Мои данные</h2><p class="muted">Все записи хранятся только на этом устройстве и никуда не отправляются. Чтобы не потерять их при смене телефона или компьютера, сохраните резервную копию.</p>
          <div class="row"><button class="btn" data-act="backup">${ico('download')}Сохранить копию</button><button class="btn ghost" data-act="restore">${ico('upload')}Восстановить из копии</button><button class="btn ghost" data-act="csv">${ico('file-text')}Финансы в Excel (CSV)</button></div>
          <div class="row" style="margin-top:1rem"><button class="btn danger-ghost" data-act="wipe">${ico('trash-2')}Удалить все мои данные</button></div></div>
        <div class="card"><h2>О приложении</h2><p><b>Опора</b> — бесплатный помощник для русскоязычных и украиноязычных пенсионеров в Германии. Версия ${esc(window.APP_VERSION)}.</p>
          <p><b>Разработчик приложения:</b> Nephrite Group LTD. <a href="mailto:office@nephritegroup.uk">office@nephritegroup.uk</a></p>
          <div class="row" style="margin-bottom:.7rem"><button class="btn soft" data-act="upd">${ico('download')}Проверить обновление</button></div>${App.updateBanner ? App.updateBanner() : ''}
          <p class="muted small">Работает без интернета (интернет нужен только для расписаний, карт, сайтов и живого переводчика). Без рекламы и регистрации. Ваши записи приложение никуда не отправляет. При поиске поездки служба расписаний Transitous получает только адреса «откуда» и «куда» и время. ${App.chatOn() ? 'Если вы войдёте в чат, его сервер в Германии хранит ваше имя в чате, город, сообщения и фото; удалить всё можно в самом чате.' : ''} В живом переводчике запись голоса обрабатывает голосовая служба телефона (обычно Google). Справочные сведения собраны из открытых официальных источников (${esc(window.DIRECTORY.updated)}) и могут устареть; приложение не заменяет консультацию врача, юриста или ведомства. Иконки: Lucide (ISC).</p></div>`;
      el.classList.add('stack');
    },
    actions: {
      set(el) { let v = el.dataset.v; const k = el.dataset.k; if (k === 'font') v = Number(v); if (k === 'motion' || k === 'simple') v = v === 'true'; Store.s.settings[k] = v; Store.save(); App.applySettings(); App.refresh(); },
      lang(el) { window.setLang(el.dataset.v); },
      place() { App.choosePlace(); },
      async upd() { await App.checkUpdate(true); App.refresh(); },
      backup() { UI.saveFile(`opora-kopija-${Store.today()}.json`, 'application/json', Store.exportJSON()); UI.toast('Копия сохранена'); },
      csv() { UI.saveFile(`opora-finansy-${Store.today()}.csv`, 'text/csv', Store.exportCSV()); },
      restore() { UI.pickFile('.json,application/json', t => { try { Store.importJSON(t); App.applySettings(); App.refresh(); UI.toast('Данные восстановлены'); } catch (e) { UI.toast(e.message || 'Не удалось прочитать файл', 'circle-alert'); } }); },
      wipe() { UI.confirmBox('Удалить все записи о финансах, карточку, встречи и избранное? Отменить это будет нельзя.', 'Удалить всё', () => { Store.reset(); App.applySettings(); App.go('home'); UI.toast('Данные удалены', 'trash-2'); }); },
    },
  };
})();
