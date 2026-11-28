/* Создано tools/build-uk.js — не править вручную. */
/* Навигация и запуск приложения. Экраны регистрируются в App.views. */
(function () {
  const { ico, esc } = UI;
  const NAV = [
    ['home', 'Головна', 'house'],
    ['remind', 'Нагадування', 'bell'],
    ['money', 'Фінанси', 'wallet'],
    ['dir', 'Довідник', 'map-pin'],
    ['sos', 'Екстрена допомога', 'siren'],
    ['german', 'Німецька мова', 'languages'],
    ['guides', 'Як діяти', 'file-text'],
    ['docs', 'Листи та анкети', 'notebook-pen'],
    ['housing', 'Житло', 'house'],
    ['save', 'Як заощаджувати', 'piggy-bank'],
    ['auto', 'Автомобілісту', 'car'],
    ['city', 'Місто і дозвілля', 'sparkles'],
    ['lux', 'Люксембург', 'globe'],
    ['telecom', 'Зв’язок та інтернет', 'wifi'],
    ['benefits', 'Допомога і пільги', 'badge-euro'],
    ['p24', '§ 24: статус і права', 'flag'],
    ['kur', 'Санаторії', 'heart-pulse'],
    ['card', 'Моя картка', 'id-card'],
    ['settings', 'Налаштування', 'settings'],
  ];
  /* В простом виде слева показываются только главные разделы, остальные — в «Все разделы». */
  const MAIN = ['home', 'remind', 'money', 'dir', 'sos', 'german', 'docs'];
  const TABS = [['home', 'Головна', 'house'], ['docs', 'Листи', 'notebook-pen'], ['sos', 'SOS', 'siren'], ['dir', 'Довідник', 'map-pin'], ['more', 'Ще', 'menu']];

  const App = window.App;
  App.NAV = NAV;
  let current = null;

  function applySettings() {
    const s = Store.s.settings, h = document.documentElement;
    h.dataset.font = s.font; h.dataset.theme = s.theme; h.dataset.motion = s.motion ? 'on' : 'off';
  }
  App.applySettings = applySettings;

  function drawNav(route) {
    const root = route.split('/')[0];
    const inMore = !TABS.some(t => t[0] === root);
    const simple = Store.s.settings.simple !== false;
    const side = simple ? [...NAV.filter(n => MAIN.includes(n[0])), ['more', 'Усі розділи', 'menu'], NAV[NAV.length - 1]] : NAV;
    document.getElementById('side').innerHTML =
      `<div class="brand"><img src="img/icon.svg" alt=""><div><b>Опора</b><span>помічник у Трірі</span></div></div>` +
      side.map((n, i) => `${!simple && (i === 5 || i === 17) ? '<div class="nav-sep"></div>' : ''}<button class="nav-btn ${n[0] === 'sos' ? 'sos' : ''} ${root === n[0] || (n[0] === 'more' && simple && !MAIN.includes(root) && root !== 'settings') ? 'on' : ''}" data-go="${n[0]}">${ico(n[2])}${n[1]}</button>`).join('');
    document.getElementById('tabs').innerHTML =
      TABS.map(t => `<button class="tab ${t[0] === 'sos' ? 'sos' : ''} ${(root === t[0] || (t[0] === 'more' && inMore)) ? 'on' : ''}" data-go="${t[0]}">${ico(t[2])}${t[1]}</button>`).join('');
  }

  function render() {
    const route = decodeURIComponent(location.hash.slice(1)) || 'home';
    const [name, ...rest] = route.split('/');
    const view = App.views[name] || App.views.home;
    current = view;
    const param = rest.join('/');
    const el = document.getElementById('view');
    const title = typeof view.title === 'function' ? view.title(param) : view.title;
    const back = typeof view.back === 'function' ? view.back(param) : view.back;
    document.getElementById('top').innerHTML =
      (back ? `<button class="btn ghost icon back" data-go="${back}" aria-label="Назад">${ico('arrow-left')}</button>` : '') +
      `<h1 ${name === 'home' && Store.s.settings.simple !== false ? 'hidden' : ''}>${esc(title)}</h1><span id="top-extra" class="row"></span>`;
    document.title = title + ' — Опора';
    drawNav(route);
    el.innerHTML = '<div class="wrap enter"></div>';
    view.render(el.firstChild, param);
    el.scrollTop = 0;
    UI.animateCounts(el);
  }
  /** Перерисовать текущий экран без прокрутки вверх и без анимации появления. */
  App.refresh = () => {
    const el = document.getElementById('view'), y = el.scrollTop;
    const [, ...rest] = (decodeURIComponent(location.hash.slice(1)) || 'home').split('/');
    el.innerHTML = '<div class="wrap"></div>';
    current.render(el.firstChild, rest.join('/'));
    el.scrollTop = y; UI.animateCounts(el);
  };
  App.go = r => { if (location.hash.slice(1) === r) render(); else location.hash = r; };

  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) { e.preventDefault(); App.go(go.dataset.go); return; }
    const act = e.target.closest('[data-act]');
    if (act && current && current.actions && current.actions[act.dataset.act]) { e.preventDefault(); current.actions[act.dataset.act](act, e); return; }
    const say = e.target.closest('[data-say]');
    if (say) { UI.speak(say.dataset.say, say); return; }
    const cp = e.target.closest('[data-copy]');
    if (cp) UI.copy(cp.dataset.copy);
  });
  document.addEventListener('input', e => { if (current && current.onInput) current.onInput(e); });
  window.addEventListener('hashchange', render);

  /* экран «Ещё» для телефона */
  /* «Все разделы»: по смыслу, чтобы легко найти нужное. */
  const GROUPS = [
    ['Щодня', ['news', 'remind', 'money', 'events', 'german']],
    ['Документи й відомства', ['docs', 'guides', 'pics', 'benefits', 'p24', 'housing']],
    ['Здоров’я', ['sos', 'pharm', 'card', 'kur']],
    ['Місто і життя', ['dir', 'city', 'clubs', 'auto', 'save', 'jobs', 'post', 'telecom', 'lux']],
    ['Застосунок', ['search', 'settings']],
  ];
  const EXTRA = { events: ['Зустрічі та прийоми', 'calendar'], search: ['Пошук', 'search'], pics: ['У картинках', 'image'], news: ['Що змінюється у 2027 році', 'sparkles'], post: ['Посилки в Україну', 'package'], jobs: ['Підробіток', 'briefcase'], pharm: ['Аптека і ліки', 'pill'], clubs: ['Клуби та спільноти', 'users'] };
  App.views.more = {
    title: 'Усі розділи',
    render(el) {
      const item = id => { const n = NAV.find(x => x[0] === id); return n ? [n[1], n[2]] : EXTRA[id]; };
      el.innerHTML = GROUPS.map(g => `<div class="sec-title" style="margin-top:.4rem"><h2>${g[0]}</h2></div><div class="launcher">${g[1].map(id => { const it = item(id); return `<button class="launch ${id === 'sos' ? 'sos' : ''}" data-go="${id}"><span class="badge-ico ${id === 'sos' ? 'red' : ''}">${ico(it[1])}</span><b>${it[0]}</b></button>`; }).join('')}</div>`).join('');
      el.classList.add('stack');
    },
  };

  /** Выбор языка: при первом запуске и из настроек. Текст окна — сразу на двух языках. */
  App.chooseLang = () => UI.modal({
    title: 'Язык · Мова',
    body: `<p>Выберите язык приложения. · Оберіть мову застосунку.</p>
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:.8rem"><button class="btn ${window.LANG === 'ru' ? '' : 'soft'}" data-lang="ru" style="min-height:4.5rem;font-size:1.2rem">Русский</button>
      <button class="btn ${window.LANG === 'uk' ? '' : 'soft'}" data-lang="uk" style="min-height:4.5rem;font-size:1.2rem">Українська</button></div>
      <p class="muted small" style="margin-top:.9rem">Язык можно поменять в настройках. · Мову можна змінити в налаштуваннях.</p>`,
    onMount(el, close) { el.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => { close(); window.setLang(b.dataset.lang); window.LANG_CHOSEN = true; }; }); },
  });

  /** Вызывается из Android при нажатии «Назад». Возвращает 'exit', если пора закрыть приложение. */
  window.__back = () => {
    const ov = document.querySelector('.overlay:not(.out) [data-close]');
    if (ov) { ov.click(); return 'done'; }
    const route = decodeURIComponent(location.hash.slice(1)) || 'home';
    if (route === 'home') return 'exit';
    const [name, ...rest] = route.split('/'), view = App.views[name] || {};
    const back = typeof view.back === 'function' ? view.back(rest.join('/')) : view.back;
    App.go(back || 'home'); return 'done';
  };

  applySettings();
  render();
  setTimeout(() => App.syncNotify && App.syncNotify(), 1500);
  if (!window.LANG_CHOSEN) setTimeout(App.chooseLang, Store.s.settings.motion ? 1300 : 100);
  setTimeout(() => document.getElementById('splash').classList.add('hide'), Store.s.settings.motion ? 600 : 0);
})();
