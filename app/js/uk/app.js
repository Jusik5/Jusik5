/* Создано tools/build-uk.js — не править вручную. */
/* Навигация и запуск приложения. Экраны регистрируются в App.views. */
(function () {
  const { ico, esc } = UI;
  /* Строка внизу экрана (на компьютере — сверху): [маршрут, название, значок]. Последняя кнопка — 112. */
  const TABS = [['home', 'Сьогодні', 'day'], ['search', 'Знайти', 'find'], ['talk', 'Переклад', 'bubbles'], ['more', 'Меню', 'all']];

  /* Шесть больших разделов: [id, название, рисунок, поле рисунка, подпись, пункты [маршрут, название, рисунок, подпись]]. */
  const SECTIONS = [
    ['health', 'Здоров’я', 'health', 't', 'лікарі, аптека, ліки', [
      ['dir/med', 'Лікарі та лікарні', 'stetho', 'за спеціальностями, з адресами й телефонами'],
      ['guides/termin', 'Запис до лікаря', 'clock', 'крок за кроком, з готовими фразами'],
      ['pharm', 'Аптека і ліки', 'pills', 'що турбує — що прийняти'],
      ['card', 'Моя картка', 'card', 'дані для швидкої та лікаря'],
      ['guides/schein', 'Лікування за талоном Sozialamt', 'docs', 'якщо немає картки каси'],
      ['kur', 'Санаторії', 'spa', 'які бувають і як потрапити'],
      ['sos', 'Екстрена допомога', 'ambulance', '112, черговий лікар, що казати']]],
    ['papers', 'Листи та відомства', 'letters', 'n', 'готові листи, строки, права', [
      ['brief', 'Надійшов лист — зрозуміти', 'glass', 'сфотографувати: від кого, чи терміново, до якого числа'],
      ['docs', 'Написати лист', 'pen', 'готові листи німецькою — вписати дані й надіслати'],
      ['remind', 'Нагадування про строки', 'bell', 'який лист і коли подати'],
      ['guides', 'Що робити, якщо…', 'signpost', 'прості інструкції'],
      ['pics', 'У картинках', 'frame', 'головні дії крок за кроком'],
      ['benefits', 'Допомога і пільги', 'gift', 'що вам належить'],
      ['p24', '§ 24: статус і права', 'amt', 'картка, продовження, поїздки'],
      ['after', 'Що буде після 2028 року', 'sheet', 'чого чекати українцям у Німеччині, що вирішено'],
      ['news', 'Що змінюється у 2027 році', 'paper', 'ціни, допомога, строки']]],
    ['money', 'Гроші', 'money', 'y', 'витрати, чеки, заощадження', [
      ['money', 'Мої гроші', 'money', 'скільки залишилося до кінця місяця'],
      ['scan', 'Записати чек', 'receipt', 'застосунок сам знайде суму'],
      ['save', 'Як заощаджувати', 'piggy', 'знижки, безкоштовне, поради'],
      ['trip/cards', 'Знижки на проїзд: як оформити', 'ticket', 'Deutschlandticket, BahnCard, пільги'],
      ['jobs', 'Підробіток', 'work', 'варіанти та правила']]],
    ['living', 'Житло і побут', 'house', 's', 'квартира, зв’язок, посилки, автомобіль', [
      ['housing', 'Знайти житло', 'key', 'що оплатить Sozialamt, листи фірмам'],
      ['telecom', 'Зв’язок та інтернет', 'router', 'тарифи і як не переплатити'],
      ['post', 'Посилки в Україну', 'parcel', 'служби, ціни, митниця'],
      ['car', 'Моє авто', 'car', 'марка, техогляд, сервіс поруч'],
      ['auto', 'Автомобілісту', 'wheel', 'права, штрафи, аварія'],
      ['dir/sto', 'Автосервіси (СТО)', 'wrench', 'ремонт, шини, майстерні Тріра']]],
    ['town', 'Місто і люди', 'tram', 's', 'адреси, поїздки, дозвілля', [
      ['dir', 'Довідник адрес', 'porta', 'відомства, магазини, допомога'],
      ['trip', 'Поїздка поїздом і автобусом', 'tram', 'маршрут, розклад, як дешевше'],
      ['city', 'Місто і дозвілля', 'tree', 'церкви, події, транспорт'],
      ['chat', 'Чат', 'tea', 'спілкування: місто, земля, здоров’я, барахолка'],
      ['clubs', 'Клуби та спільноти', 'people', 'товариства, хобі, групи'],
      ['events', 'Зустрічі та прийоми', 'week', 'мій календар'],
      ['lux', 'Люксембург', 'land', 'що поруч за кордоном']]],
    ['lang', 'Німецька мова', 'book', 'y', 'перекладач, фрази з голосом', [
      ['talk', 'Живий перекладач', 'talk', 'ви говорите своєю мовою — телефон говорить німецькою, і навпаки'],
      ['german', 'Розмовник', 'book', 'натисніть на фразу — вона прозвучить'],
      ['german/words', 'Слова з листів', 'abc', 'що означає слово в листі відомства'],
      ['german/numbers', 'Числа', 'numbers', 'як вимовляються']]],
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
  App.SECTIONS = SECTIONS;
  let current = null;

  /* надпись на кнопке говорит, что произойдёт: после самых крупных букв снова идут обычные */
  const fontText = () => Number(Store.s.settings.font) === 2 ? ['Звичайні', 'Звичайні літери'] : ['Більші', 'Більші: збільшити літери'];
  function applySettings() {
    const s = Store.s.settings, h = document.documentElement;
    h.dataset.font = s.font; h.dataset.theme = s.theme; h.dataset.motion = s.motion ? 'on' : 'off'; fit();
    const dark = s.theme === 'dark', tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = dark ? '#111b33' : '#e6f1fb';
    if (window.AndroidBridge && AndroidBridge.bars) AndroidBridge.bars(dark);
    document.querySelectorAll('[data-fontbtn]').forEach(b => { b.setAttribute('aria-label', fontText()[1]); b.querySelector('span').textContent = fontText()[0]; });
  }
  App.applySettings = applySettings;
  /** Кнопка «A+»: обычные → крупные → очень крупные буквы и снова по кругу. */
  App.nextFont = () => { const s = Store.s.settings; s.font = ((Number(s.font) || 0) + 1) % 3; Store.save(); applySettings(); UI.toast(['Літери: звичайні', 'Літери: великі', 'Літери: дуже великі'][s.font], 'check'); if (current === App.views.settings) App.refresh(); };

  function drawNav(route) {
    const root = route.split('/')[0], on = TABS.some(t => t[0] === root) || root === 'sos' ? root : 'more';
    document.getElementById('tabs').innerHTML = TABS.map(t => `<button class="tab ${t[0] === 'talk' ? 'say' : ''} ${on === t[0] ? 'on' : ''}" data-go="${t[0]}" ${on === t[0] ? 'aria-current="page"' : ''}><span class="cap">${ART.st(t[2])}</span><span>${t[1]}</span></button>`).join('') +
      `<button class="tab help ${on === 'sos' ? 'on' : ''}" data-go="sos" ${on === 'sos' ? 'aria-current="page"' : ''}><span class="cap"><b>112</b></span><span>Допомога</span></button>`;
  }
  /* Ширина в «буквах», а не в точках: при крупных буквах экран считается узким. */
  function fit() {
    const w = innerWidth / parseFloat(getComputedStyle(document.documentElement).fontSize);
    document.body.classList.toggle('tight', w < 19); document.body.classList.toggle('desk', innerWidth > 860 && w >= 40);
  }
  App.fontButton = c => `<button class="abc ${c || ''}" data-fontbtn aria-label="${fontText()[1]}"><b aria-hidden="true">Аа</b><span>${fontText()[0]}</span></button>`;

  /* Путь пользователя по экранам: «Назад» всегда возвращает на предыдущий экран. */
  const trail = [], scrolls = {};
  let shown = '', goingBack = false;
  function track(route) {
    if (route === 'home') { openSec.clear(); trail.length = 0; trail.push('home'); return; }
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
    goingBack = true;
    if (trail.length > 1) { trail.pop(); App.go(trail[trail.length - 1]); }
    else { const par = parentOf(route); trail.length = 0; trail.push(par); App.go(par); }
    return true;
  };

  /** Немецкие названия помечаем, чтобы длинные слова делились по немецким правилам. */
  const markGerman = el => el.querySelectorAll('.de, .med-n, .place h3').forEach(n => { if (!/[\u0400-\u04FF]/.test(n.textContent)) n.lang = 'de'; });

  function render() {
    const route = decodeURIComponent(location.hash.slice(1)) || 'home';
    const box = document.getElementById('view'), backTo = goingBack ? scrolls[route] || 0 : 0;
    if (shown) scrolls[shown] = box.scrollTop;
    // направление движения: вглубь — справа, назад — слева, между вкладками — на месте
    document.documentElement.dataset.nav = goingBack ? 'back' : !shown || shown === route || TABS.some(t => t[0] === route) || route === 'sos' ? 'tab' : 'fwd';
    shown = route; goingBack = false; track(route);
    const [name, ...rest] = route.split('/');
    const view = App.views[name] || App.views.home;
    if (current && current !== view && current.leave) current.leave();
    current = view;
    const param = rest.join('/');
    const el = document.getElementById('view');
    const title = typeof view.title === 'function' ? view.title(param) : view.title;
    const inner = name !== 'home';
    document.getElementById('top').innerHTML =
      (inner ? `<button class="back" data-back>${ART.st('back')}<span>Назад</span></button>${App.fontButton()}` : '') +
      `<h1 class="${name === 'home' ? 'sr' : ''}">${esc(title)}</h1><span id="top-extra" class="row"></span>`;
    const head = document.getElementById('top'); head.classList.remove('enter'); void head.offsetWidth; head.classList.add('enter');
    document.title = title + ' — Опора';
    drawNav(route); document.body.dataset.route = name;
    el.innerHTML = '<div class="wrap enter"></div>';
    view.render(el.firstChild, param); markGerman(el);
    el.scrollTop = backTo;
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
  window.addEventListener('hashchange', render); window.addEventListener('resize', fit);
  // открыта клавиатура телефона — нижние вкладки прячем, чтобы поле и кнопки были видны
  let fullH = window.innerHeight, fullW = document.documentElement.clientWidth;
  const keyboard = () => {
    if (document.documentElement.clientWidth !== fullW) { fullW = document.documentElement.clientWidth; fullH = window.innerHeight; }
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

  /* Строка меню с рисунком. Поля чередуются, чтобы соседние строки не сливались. */
  const FIELDS = ['s', 'y', 't', 'n'];
  const secRow = (i, k) => `<button class="band ${i[0] === 'sos' ? 'sos' : ''}" data-go="${i[0]}">${ART.pic(i[2], FIELDS[k % 4])}<span><b>${i[1]}</b><small>${i[3]}</small></span></button>`;
  /* Экран одного большого раздела */
  App.views.cat = {
    title: p => (SECTIONS.find(s => s[0] === p) || [0, 'Розділи'])[1],
    back: 'more',
    render(el, p) {
      const s = SECTIONS.find(x => x[0] === p) || SECTIONS[0];
      el.innerHTML = `<div class="bands">${s[5].map(secRow).join('')}</div>`;
    },
  };
  /* «Меню»: шесть разделов раскрываются на месте. */
  const openSec = new Set();
  App.views.more = {
    title: 'Усі розділи',
    back: 'home',
    render(el, open) {
      const dark = Store.s.settings.theme === 'dark';
      el.innerHTML = `<div class="bands">${SECTIONS.map(s => `<details data-sec="${s[0]}" ${open === s[0] || openSec.has(s[0]) ? 'open' : ''}><summary>${ART.pic(s[2], s[3])}<span><b>${s[1]}</b><small>${s[4]}</small></span><i class="pm" aria-hidden="true"></i></summary>
          <ul>${s[5].map(i => `<li><button data-go="${i[0]}">${i[1]}</button></li>`).join('')}</ul></details>`).join('')}
        <button class="band" data-go="after">${ART.pic('sheet', 'n')}<span><b>Після 2028 року</b><small>що чекає українців у Німеччині</small></span></button>
        <button class="band" data-go="settings">${ART.pic('gears', 't')}<span><b>Налаштування</b><small>мова, місто, перенесення на інший пристрій</small></span></button></div>
        <div class="set">${App.fontButton()}<button data-act="theme"><b class="half" aria-hidden="true"></b><span>${dark ? 'Світлий вигляд' : 'Темний вигляд'}</span></button></div>
        <p class="dev-line">Розробник застосунку: Nephrite Group LTD</p>`;
      el.querySelectorAll('[data-sec]').forEach(d => d.addEventListener('toggle', () => openSec[d.open ? 'add' : 'delete'](d.dataset.sec)));
    },
    actions: { theme() { const s = Store.s.settings; s.theme = s.theme === 'dark' ? 'light' : 'dark'; Store.save(); applySettings(); App.refresh(); } },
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
      title: 'Де ви живете?', wide: true,
      body: '<div id="pl"></div>',
      onMount(ov, close) {
        const box = ov.querySelector('#pl');
        const lands = () => {
          const mb = box.closest('.mb'); if (mb) mb.scrollTop = 0;
          box.innerHTML = `<p>Оберіть федеральну землю — застосунок покаже адреси, телефони й правила для вашого місця.</p>
            <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(13rem,100%),1fr));gap:.6rem">${Object.entries(P.lands).map(([id, l]) => [id, l]).sort((a, b) => cmp(a[1], b[1])).map(([id, l]) => `<button class="btn soft" data-land="${id}" style="${big}">${esc(nm(l))}<span class="muted small">${esc(l.de)}</span></button>`).join('')}</div>`;
          box.querySelectorAll('[data-land]').forEach(b => { b.onclick = () => { land = b.dataset.land; cities(); }; });
        };
        const cities = () => {
          const mb = box.closest('.mb'); if (mb) mb.scrollTop = 0;
          const list = P.cities.filter(c => c.land === land).sort(cmp);
          box.innerHTML = `<p><b>${esc(nm(P.lands[land]))}.</b> Оберіть своє місто:</p>
            <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(13rem,100%),1fr));gap:.6rem">${list.map(c => `<button class="btn soft" data-city="${c.id}" style="${big}">${esc(nm(c))}<span class="muted small">${esc(c.de)}</span></button>`).join('')}</div>
            <button class="btn ghost" data-other style="margin-top:.8rem;width:100%">${ico('map-pin')}Мого міста немає в списку</button>
            <button class="btn ghost" data-backland style="margin-top:.4rem">${ico('arrow-left')}Інша земля</button>`;
          box.querySelectorAll('[data-city]').forEach(b => { b.onclick = () => { close(); window.setPlace(b.dataset.city, ''); }; });
          box.querySelector('[data-other]').onclick = other;
          box.querySelector('[data-backland]').onclick = lands;
        };
        const other = () => {
          const mb = box.closest('.mb'); if (mb) mb.scrollTop = 0;
          const list = P.cities.filter(c => c.land === land).sort(cmp);
          box.innerHTML = `<p>Докладні адреси є для великих міст. Напишіть своє місто чи селище й оберіть найближче велике місто — ми покажемо його лікарні та служби, а також усе, що діє в усій землі.</p>
            <label class="field"><span>Моє місто або селище</span><input id="pl-town" placeholder="наприклад, Bitburg" autocomplete="off"></label>
            <p class="small muted">Свої відомства (Sozialamt, Ausländerbehörde, Bürgeramt) дізнаєтеся за єдиним номером <b>115</b> — назвіть свою адресу.</p>
            <p><b>Найближче велике місто:</b></p>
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
