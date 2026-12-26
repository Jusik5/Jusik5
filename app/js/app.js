/* Навигация и запуск приложения. Экраны регистрируются в App.views. */
(function () {
  const { ico, esc } = UI;
  const NAV = [
    ['home', 'Главная', 'house'],
    ['remind', 'Напоминания', 'bell'],
    ['money', 'Финансы', 'wallet'],
    ['dir', 'Справочник', 'map-pin'],
    ['sos', 'Экстренная помощь', 'siren'],
    ['german', 'Немецкий язык', 'languages'],
    ['guides', 'Как поступить', 'file-text'],
    ['docs', 'Письма и анкеты', 'notebook-pen'],
    ['housing', 'Жильё', 'house'],
    ['save', 'Как экономить', 'piggy-bank'],
    ['auto', 'Автомобилисту', 'car'],
    ['trip', 'Поездка: маршрут и расписание', 'train-front'],
    ['city', 'Город и досуг', 'sparkles'],
    ['lux', 'Люксембург', 'globe'],
    ['telecom', 'Связь и интернет', 'wifi'],
    ['benefits', 'Пособия и льготы', 'badge-euro'],
    ['p24', '§ 24: статус и права', 'flag'],
    ['kur', 'Санатории', 'heart-pulse'],
    ['card', 'Моя карточка', 'id-card'],
    ['settings', 'Настройки', 'settings'],
  ];
  /* В простом виде слева показываются только главные разделы, остальные — в «Все разделы». */
  const MAIN = ['home', 'remind', 'money', 'dir', 'sos', 'german', 'docs'];
  const TABS = [['home', 'Главная', 'house'], ['docs', 'Письма', 'notebook-pen'], ['talk', 'Перевод', 'mic'], ['dir', 'Справочник', 'map-pin'], ['more', 'Ещё', 'menu']];

  /* Шесть больших разделов: [id, название, значок, цвет, подпись, пункты [маршрут, название, значок, подпись]]. */
  const SECTIONS = [
    ['health', 'Здоровье', 'heart-pulse', 'red', 'врачи, аптека, лекарства', [
      ['dir/med', 'Врачи и больницы', 'stethoscope', 'по специальностям, с адресами и телефонами'],
      ['guides/termin', 'Запись к врачу', 'calendar', 'по шагам, с готовыми фразами'],
      ['pharm', 'Аптека и лекарства', 'pill', 'что беспокоит — что принять'],
      ['card', 'Моя карточка', 'id-card', 'данные для скорой и врача'],
      ['guides/schein', 'Лечение по талону Sozialamt', 'file-text', 'если нет карты кассы'],
      ['kur', 'Санатории', 'heart-pulse', 'какие бывают и как попасть'],
      ['sos', 'Экстренная помощь', 'siren', '112, дежурный врач, что говорить']]],
    ['papers', 'Письма и ведомства', 'notebook-pen', 'amber', 'готовые письма, сроки, права', [
      ['brief', 'Пришло письмо — понять', 'scan-text', 'сфотографировать: от кого, срочно ли, до какого числа'],
      ['docs', 'Написать письмо', 'notebook-pen', 'готовые письма на немецком — вписать данные и отправить'],
      ['remind', 'Напоминания о сроках', 'bell', 'какое письмо и когда подать'],
      ['guides', 'Что делать, если…', 'file-text', 'простые инструкции'],
      ['pics', 'В картинках', 'image', 'главные действия по шагам'],
      ['benefits', 'Пособия и льготы', 'badge-euro', 'что вам положено'],
      ['p24', '§ 24: статус и права', 'flag', 'карточка, продление, поездки'],
      ['after', 'Что будет после 2028 года', 'calendar', 'чего ждать украинцам в Германии, что решено'],
      ['news', 'Что меняется в 2027 году', 'sparkles', 'цены, пособие, сроки']]],
    ['money', 'Деньги', 'wallet', '', 'расходы, чеки, экономия', [
      ['money', 'Мои деньги', 'wallet', 'сколько осталось до конца месяца'],
      ['scan', 'Чек: сфотографировать', 'camera', 'приложение само найдёт сумму'],
      ['save', 'Как экономить', 'piggy-bank', 'скидки, бесплатное, советы'],
      ['trip/cards', 'Скидки на проезд: как оформить', 'ticket', 'Deutschlandticket, BahnCard, льготы'],
      ['jobs', 'Подработка', 'briefcase', 'варианты и правила']]],
    ['living', 'Жильё и быт', 'house', 'amber', 'квартира, связь, посылки, машина', [
      ['housing', 'Найти жильё', 'house', 'что оплатит Sozialamt, письма фирмам'],
      ['telecom', 'Связь и интернет', 'wifi', 'тарифы и как не переплатить'],
      ['post', 'Посылки в Украину', 'package', 'службы, цены, таможня'],
      ['car', 'Моя машина', 'car', 'марка, техосмотр, сервис рядом'],
      ['auto', 'Автомобилисту', 'car', 'права, штрафы, авария'],
      ['dir/sto', 'Автосервисы (СТО)', 'wrench', 'ремонт, шины, мастерские Трира']]],
    ['town', 'Город и люди', 'map-pin', 'green', 'адреса, поездки, досуг', [
      ['dir', 'Справочник адресов', 'map-pin', 'ведомства, магазины, помощь'],
      ['trip', 'Поездка на поезде и автобусе', 'train-front', 'маршрут, расписание, как дешевле'],
      ['city', 'Город и досуг', 'sparkles', 'церкви, события, транспорт'],
      ['chat', 'Чат', 'message-circle', 'общение: город, земля, здоровье, барахолка'],
      ['clubs', 'Клубы и сообщества', 'users', 'общества, хобби, группы'],
      ['events', 'Встречи и приёмы', 'calendar', 'мой календарь'],
      ['lux', 'Люксембург', 'globe', 'что рядом за границей']]],
    ['lang', 'Немецкий язык', 'languages', 'amber', 'переводчик, фразы с голосом', [
      ['talk', 'Живой переводчик', 'mic', 'вы говорите на своём языке — телефон говорит по-немецки, и наоборот'],
      ['german', 'Разговорник', 'languages', 'нажмите на фразу — она прозвучит'],
      ['german/words', 'Слова из писем', 'file-text', 'что значит слово в письме ведомства'],
      ['german/numbers', 'Числа', 'calculator', 'как произносятся']]],
  ];
  /* Разделы, которых нет в выбранном городе (Люксембург, путеводитель по Триру), убираем. */
  const HIDE = window.PLACE.hide || [];
  SECTIONS.forEach(s => { s[5] = s[5].filter(i => !HIDE.includes(i[0])); });
  /* к какому разделу относится экран — для подсветки и кнопки «Назад» */
  const HOME_OF = {};
  SECTIONS.forEach(s => s[5].forEach(i => { if (!HOME_OF[i[0]]) HOME_OF[i[0]] = s[0]; }));
  SECTIONS.forEach(s => s[5].forEach(i => { const r = i[0].split('/')[0]; if (!HOME_OF[r]) HOME_OF[r] = s[0]; }));
  const sectionOf = route => route.startsWith('cat/') ? route.slice(4) : HOME_OF[route] || HOME_OF[route.split('/')[0]] || '';

  const App = window.App;
  App.NAV = NAV; App.SECTIONS = SECTIONS;
  let current = null;

  function applySettings() {
    const s = Store.s.settings, h = document.documentElement;
    h.dataset.font = s.font; h.dataset.theme = s.theme; h.dataset.motion = s.motion ? 'on' : 'off';
  }
  App.applySettings = applySettings;
  /** Кнопка «A+»: обычные → крупные → очень крупные буквы и снова по кругу. */
  App.nextFont = () => { const s = Store.s.settings; s.font = ((Number(s.font) || 0) + 1) % 3; Store.save(); applySettings(); UI.toast(['Буквы: обычные', 'Буквы: крупные', 'Буквы: очень крупные'][s.font], 'check'); if (current === App.views.settings) App.refresh(); };

  function drawNav(route) {
    const root = route.split('/')[0];
    const inMore = !TABS.some(t => t[0] === root);
    const simple = Store.s.settings.simple !== false;
    const sec = sectionOf(route);
    const side = [['home', 'Главная', 'house'], ...SECTIONS.map(s => ['cat/' + s[0], s[1], s[2]]), ['sos', 'Экстренная помощь', 'siren'], ['search', 'Поиск', 'search'], ['settings', 'Настройки', 'settings']];
    document.getElementById('side').innerHTML =
      `<div class="brand"><img src="img/icon.svg" alt=""><div><b>Опора</b><span>помощник ${esc(window.PLACE.town ? '· ' + window.PLACE.town : window.PLACE.in)}</span></div></div>` +
      side.map(n => `<button class="nav-btn ${n[0] === 'sos' ? 'sos' : ''} ${(n[0] === 'cat/' + sec && root !== 'sos') || n[0] === root ? 'on' : ''}" data-go="${n[0]}">${ico(n[2])}${n[1]}</button>`).join('') + `<div class="nav-dev">Разработчик: Nephrite Group LTD</div>`;
    document.getElementById('tabs').innerHTML =
      TABS.map(t => `<button class="tab ${t[0] === 'talk' ? 'main' : ''} ${(root === t[0] || (t[0] === 'more' && inMore)) ? 'on' : ''}" data-go="${t[0]}">${ico(t[2])}${t[1]}</button>`).join('');
  }

  /* Путь пользователя по экранам: «Назад» всегда возвращает на предыдущий экран. */
  const trail = [];
  function track(route) {
    if (route === 'home') { trail.length = 0; trail.push('home'); return; }
    if (trail[trail.length - 2] === route) trail.pop();
    else if (trail[trail.length - 1] !== route) { trail.push(route); if (trail.length > 60) trail.shift(); }
  }
  /** Куда ведёт «Назад» с данного экрана, если истории нет: к своему разделу или на главную. */
  function parentOf(route) {
    const [name, ...rest] = route.split('/'), view = App.views[name] || {}, param = rest.join('/');
    const back = typeof view.back === 'function' ? view.back(param) : view.back;
    if (back) return back;
    if (param && name !== 'cat') return name;
    const s = sectionOf(route); return s && name !== 'cat' ? 'cat/' + s : 'home';
  }
  App.back = () => {
    const route = decodeURIComponent(location.hash.slice(1)) || 'home';
    if (route === 'home') return false;
    if (trail.length > 1) { trail.pop(); App.go(trail[trail.length - 1]); }
    else { const par = parentOf(route); trail.length = 0; trail.push(par); App.go(par); }
    return true;
  };

  /** Немецкие названия помечаем, чтобы длинные слова делились по немецким правилам. */
  const markGerman = el => el.querySelectorAll('.de, .med-n, .place h3').forEach(n => { if (!/[\u0400-\u04FF]/.test(n.textContent)) n.lang = 'de'; });

  function render() {
    const route = decodeURIComponent(location.hash.slice(1)) || 'home';
    track(route);
    const [name, ...rest] = route.split('/');
    const view = App.views[name] || App.views.home;
    if (current && current !== view && current.leave) current.leave();
    current = view;
    const param = rest.join('/');
    const el = document.getElementById('view');
    const title = typeof view.title === 'function' ? view.title(param) : view.title;
    const inner = name !== 'home';
    document.getElementById('top').innerHTML =
      (inner ? `<button class="btn soft back" data-back aria-label="Назад">${ico('arrow-left')}<span>Назад</span></button>` : '') +
      `<h1 ${name === 'home' ? 'hidden' : ''}>${esc(title)}</h1><span id="top-extra" class="row"></span>` +
      (inner ? `<button class="btn ghost font-btn" data-fontbtn aria-label="Размер букв">A+</button><button class="btn ghost home-btn" data-go="home" aria-label="На главную">${ico('house')}<span>Домой</span></button>` : '');
    document.title = title + ' — Опора';
    drawNav(route); document.body.dataset.route = name;
    el.innerHTML = '<div class="wrap enter"></div>';
    view.render(el.firstChild, param); markGerman(el);
    el.scrollTop = 0;
    UI.animateCounts(el);
  }
  /** Перерисовать текущий экран без прокрутки вверх и без анимации появления. */
  App.refresh = () => {
    const el = document.getElementById('view'), y = el.scrollTop;
    const [, ...rest] = (decodeURIComponent(location.hash.slice(1)) || 'home').split('/');
    el.innerHTML = '<div class="wrap"></div>';
    current.render(el.firstChild, rest.join('/')); markGerman(el);
    el.scrollTop = y; UI.animateCounts(el);
  };
  App.go = r => { if (location.hash.slice(1) === r) render(); else location.hash = r; };

  document.addEventListener('click', e => {
    if (e.target.closest('[data-back]')) { e.preventDefault(); App.back(); return; }
    if (e.target.closest('[data-fontbtn]')) { e.preventDefault(); App.nextFont(); return; }
    const go = e.target.closest('[data-go]');
    if (go) { e.preventDefault();
      const same = go.classList.contains('flow-in') && go.dataset.go === (decodeURIComponent(location.hash.slice(1)) || 'home');
      App.go(go.dataset.go);
      if (same) { const v = document.getElementById('view'), c = v.querySelector('.card:not(.flow)'); v.scrollTo({ top: 0, behavior: 'instant' }); if (c) { c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1600); } }
      return; }
    const act = e.target.closest('[data-act]');
    if (act && current && current.actions && current.actions[act.dataset.act]) { e.preventDefault(); current.actions[act.dataset.act](act, e); return; }
    const say = e.target.closest('[data-say]');
    if (say) { UI.speak(say.dataset.say, say); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) UI.copy(cp.dataset.copy);
  });
  document.addEventListener('input', e => { if (current && current.onInput) current.onInput(e); });
  window.addEventListener('hashchange', render);
  // открыта клавиатура телефона — нижние вкладки прячем, чтобы поле и кнопки были видны
  let fullH = window.innerHeight, fullW = window.innerWidth;
  const keyboard = () => {
    if (window.innerWidth !== fullW) { fullW = window.innerWidth; fullH = window.innerHeight; }
    fullH = Math.max(fullH, window.innerHeight);
    const f = document.activeElement, open = !!f && /^(INPUT|TEXTAREA)$/.test(f.tagName) && fullH - window.innerHeight > 120;
    document.body.classList.toggle('kbd', open);
    if (open && f.scrollIntoView) f.scrollIntoView({ block: 'nearest' });
  };
  window.addEventListener('resize', keyboard); document.addEventListener('focusout', () => setTimeout(keyboard, 50));
  /* «Назад» с клавиатуры и мыши: Esc, Alt+←, боковая кнопка мыши */
  document.addEventListener('keydown', e => {
    if (document.querySelector('.overlay:not(.out)')) return;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '');
    if ((e.key === 'Escape' && !typing) || (e.altKey && e.key === 'ArrowLeft') || e.key === 'BrowserBack') { if (App.back()) e.preventDefault(); }
    else if (e.altKey && e.key === 'Home') { e.preventDefault(); App.go('home'); }
  });
  document.addEventListener('mouseup', e => { if (e.button === 3) { e.preventDefault(); window.__back(); } });

  /* Экран одного большого раздела: крупные строки с пояснением. */
  const secRow = i => `<button class="item big ${i[0] === 'sos' ? 'sos' : ''}" data-go="${i[0]}"><span class="badge-ico ${i[0] === 'sos' ? 'red' : ''}">${ico(i[2])}</span><span class="body"><b>${i[1]}</b><span>${i[3]}</span></span>${ico('chevron-right')}</button>`;
  App.views.cat = {
    title: p => (SECTIONS.find(s => s[0] === p) || [0, 'Разделы'])[1],
    back: 'home',
    render(el, p) {
      const s = SECTIONS.find(x => x[0] === p) || SECTIONS[0];
      el.innerHTML = `<div class="card"><div class="list">${s[5].map(secRow).join('')}</div></div>`;
      el.classList.add('stack');
    },
  };
  /* «Все разделы»: то же самое одним списком — для телефона и для тех, кто ищет глазами. */
  App.views.more = {
    title: 'Все разделы',
    back: 'home',
    render(el) {
      el.innerHTML = `<button class="search fake" data-go="search">${ico('search')}<span>Найти врача, письмо, слово</span></button>` +
        SECTIONS.map(s => `<div class="card"><div class="row" style="flex-wrap:nowrap;margin-bottom:.4rem"><span class="badge-ico ${s[3]}">${ico(s[2])}</span><h2 style="margin:0;flex:1">${s[1]}</h2></div><div class="list">${s[5].map(secRow).join('')}</div></div>`).join('') +
        `<div class="card"><div class="list">${secRow(['settings', 'Настройки', 'settings', 'язык, размер букв, перенос на другое устройство'])}</div></div><p class="dev-line">Разработчик приложения: Nephrite Group LTD</p>`;
      el.classList.add('stack');
    },
  };

  /** Выбор языка: при первом запуске и из настроек. Текст окна — сразу на двух языках. */
  App.chooseLang = () => UI.modal({
    title: 'Язык · Мова',
    body: `<p>Выберите язык приложения. · Оберіть мову застосунку.</p>
      <div class="btn-pair"><button class="btn ${window.LANG === 'ru' ? '' : 'soft'}" data-lang="ru" style="min-height:4.5rem;font-size:1.2rem">Русский</button>
      <button class="btn ${window.LANG === 'uk' ? '' : 'soft'}" data-lang="uk" style="min-height:4.5rem;font-size:1.2rem">Українська</button></div>
      <p class="muted small" style="margin-top:.9rem">Язык можно поменять в настройках. · Мову можна змінити в налаштуваннях.</p>`,
    onMount(el, close) { el.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => { close(); window.setLang(b.dataset.lang); window.LANG_CHOSEN = true; if (!window.PLACE_CHOSEN) setTimeout(App.choosePlace, 300); }; }); },
  });

  /** Выбор земли и города: при первом запуске (после языка) и из настроек. */
  App.choosePlace = () => {
    const P = window.PLACES || { lands: {}, cities: [] }, uk = window.LANG === 'uk';
    const nm = o => uk ? o.uk : o.ru, cmp = (a, b) => nm(a).localeCompare(nm(b), uk ? 'uk' : 'ru');
    const big = 'min-height:3.9rem;font-size:1.05rem;flex-direction:column;align-items:flex-start;justify-content:center;gap:.1rem;text-align:left';
    let land = '';
    UI.modal({
      title: 'Где вы живёте?', wide: true,
      body: '<div id="pl"></div>',
      onMount(ov, close) {
        const box = ov.querySelector('#pl');
        const lands = () => {
          box.innerHTML = `<p>Выберите федеральную землю — приложение покажет адреса, телефоны и правила для вашего места.</p>
            <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(13rem,100%),1fr));gap:.6rem">${Object.entries(P.lands).map(([id, l]) => [id, l]).sort((a, b) => cmp(a[1], b[1])).map(([id, l]) => `<button class="btn soft" data-land="${id}" style="${big}">${esc(nm(l))}<span class="muted small">${esc(l.de)}</span></button>`).join('')}</div>`;
          box.querySelectorAll('[data-land]').forEach(b => { b.onclick = () => { land = b.dataset.land; cities(); }; });
        };
        const cities = () => {
          const list = P.cities.filter(c => c.land === land).sort(cmp);
          box.innerHTML = `<p><b>${esc(nm(P.lands[land]))}.</b> Выберите свой город:</p>
            <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(13rem,100%),1fr));gap:.6rem">${list.map(c => `<button class="btn soft" data-city="${c.id}" style="${big}">${esc(nm(c))}<span class="muted small">${esc(c.de)}</span></button>`).join('')}</div>
            <button class="btn ghost" data-other style="margin-top:.8rem;width:100%">${ico('map-pin')}Моего города нет в списке</button>
            <button class="btn ghost" data-backland style="margin-top:.4rem">${ico('arrow-left')}Другая земля</button>`;
          box.querySelectorAll('[data-city]').forEach(b => { b.onclick = () => { close(); window.setPlace(b.dataset.city, ''); }; });
          box.querySelector('[data-other]').onclick = other;
          box.querySelector('[data-backland]').onclick = lands;
        };
        const other = () => {
          const list = P.cities.filter(c => c.land === land).sort(cmp);
          box.innerHTML = `<p>Подробные адреса есть для крупных городов. Напишите свой город или посёлок и выберите ближайший крупный город — мы покажем его больницы и службы, а также всё, что действует во всей земле.</p>
            <label class="field"><span>Мой город или посёлок</span><input id="pl-town" placeholder="например, Bitburg" autocomplete="off"></label>
            <p class="small muted">Свои ведомства (Sozialamt, Ausländerbehörde, Bürgeramt) узнаете по единому номеру <b>115</b> — назовите свой адрес.</p>
            <p><b>Ближайший крупный город:</b></p>
            <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(13rem,100%),1fr));gap:.6rem">${list.map(c => `<button class="btn soft" data-near="${c.id}" style="${big}">${esc(nm(c))}</button>`).join('')}</div>
            <button class="btn ghost" data-backcity style="margin-top:.8rem">${ico('arrow-left')}Назад</button>`;
          box.querySelectorAll('[data-near]').forEach(b => { b.onclick = () => { const t = box.querySelector('#pl-town').value.trim().slice(0, 60); close(); window.setPlace(b.dataset.near, t); }; });
          box.querySelector('[data-backcity]').onclick = cities;
        };
        const cur = P.cities.find(c => c.id === window.PLACE.id);
        if (window.PLACE_CHOSEN && cur) { land = cur.land; cities(); } else lands();
      },
    });
  };

  /** Вызывается из Android при нажатии «Назад». Возвращает 'exit', если пора закрыть приложение. */
  /** Системная кнопка «Назад» (Android, мышь): сначала закрыть верхнее окно — так же, как нажатие мимо окна, чтобы начатая запись не пропала. */
  window.__back = () => {
    const all = document.querySelectorAll('.overlay:not(.out)'), ov = all[all.length - 1];
    if (ov) { if (ov.classList.contains('bigshow')) ov.querySelector('[data-close]').click(); else ov.click(); return 'done'; }
    return App.back() ? 'done' : 'exit';
  };

  applySettings();
  render();
  setTimeout(() => App.syncNotify && App.syncNotify(), 1500);
  if (!window.LANG_CHOSEN) setTimeout(App.chooseLang, Store.s.settings.motion ? 1300 : 100);
  else if (!window.PLACE_CHOSEN) setTimeout(App.choosePlace, Store.s.settings.motion ? 1300 : 100);
  setTimeout(() => document.getElementById('splash').classList.add('hide'), Store.s.settings.motion ? 600 : 0);
})();
