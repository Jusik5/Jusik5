/* Немецкий язык, инструкции, связь, пособия, настройки. */
(function () {
  const { ico, esc } = UI;
  let gq = '';

  const phraseRow = p => `<div class="phrase"><div class="body tap" data-say="${esc(p[0])}" role="button" tabindex="0" title="Нажмите, чтобы прослушать"><span class="de">${esc(p[0])}</span><span class="pr">[${esc(p[2])}]</span><span class="ru">${esc(p[1])}</span></div>
    <button class="btn ghost icon" data-show="${esc(p[0])}" data-hint="${esc(p[1])}" aria-label="Показать собеседнику на весь экран">${ico('expand')}</button>
    <button class="btn soft icon" data-say="${esc(p[0])}" aria-label="Прослушать: ${esc(p[0])}">${ico('volume-2')}</button></div>`;
  const findPhrases = q => { const w = q.toLowerCase(); return window.PHRASES.flatMap(c => c.list).filter(p => (p[0] + ' ' + p[1]).toLowerCase().includes(w)); };

  /* рисунки тем разговорника */
  const TOPIC = { basic: ['talk', 'y'], auto: ['car', 's'], sos: ['ambulance', 'n'], doctor: ['stetho', 's'], pharmacy: ['pills', 't'], amt: ['amt', 'y'], shop: ['money', 's'], bus: ['bus', 'n'], bank: ['card', 'y'], home: ['house', 's'], tel: ['phone', 'y'] };
  App.views.german = {
    title: p => { const c = window.PHRASES.find(x => x.id === p); return c ? c.n : p === 'words' ? 'Слова из писем' : p === 'numbers' ? 'Числа' : 'Немецкий язык'; },
    back: p => p ? 'german' : null,
    render(el, p) {
      const c = window.PHRASES.find(x => x.id === p);
      if (c) el.innerHTML = `<div class="card">${c.list.map(phraseRow).join('')}</div>`;
      else if (p === 'words') el.innerHTML = `<div class="card"><div class="tbl-wrap"><table class="tbl">${window.GLOSSARY.map(g => `<tr><td><b lang="de">${esc(g[0])}</b> <button aria-label="Прослушать: ${esc(g[0])}" class="btn ghost sm icon" style="min-height:1.9rem;width:1.9rem" data-say="${esc(g[0].split(' / ')[0].replace(/\(.*\)/, '').trim())}">${ico('volume-2')}</button></td><td>${esc(g[1])}</td></tr>`).join('')}</table></div></div>`;
      else if (p === 'numbers') el.innerHTML = `<div class="grid g4">${window.NUMBERS.map(n => `<button class="tile" data-say="${n[1]}" style="min-height:0"><b style="font-size:1.6rem" class="num">${n[0]}</b><b style="color:var(--primary)">${n[1]}</b><span>[${n[2]}]</span></button>`).join('')}</div>
        <div class="note info">${ico('info')}<div>Двузначные числа немцы говорят «наоборот»: 25 — <b>fünfundzwanzig</b> («пять и двадцать»). Если диктуют цену или телефон, попросите написать: «Können Sie das bitte aufschreiben?»</div></div>`;
      else el.innerHTML = `<label class="search">${ico('search')}<input id="gq" type="search" placeholder="Найти фразу" value="${esc(gq)}" autocomplete="off"></label>
        <div id="gres" class="card" ${gq ? '' : 'hidden'}>${gq ? findPhrases(gq).map(phraseRow).join('') : ''}</div>
        <div id="gcats" ${gq ? 'hidden' : ''}><div class="grid g3 stagger">${window.PHRASES.map(x => `<button class="tile" data-go="german/${x.id}">${ART.pic(...(TOPIC[x.id] || ['book', 's']))}<b>${esc(x.n)}</b><span>${x.list.length} фраз</span></button>`).join('')}
          <button class="tile" data-go="german/words">${ART.pic('abc', 'n')}<b>Слова из писем</b><span>Bescheid, Frist, Antrag…</span></button>
          <button class="tile" data-go="german/numbers">${ART.pic('numbers', 's')}<b>Числа</b><span>цены, время, телефоны</span></button></div>
          <div class="note info" style="margin-top:1rem">${ico('volume-2')}<div>Нажмите на любую фразу — она прозвучит по-немецки (голос записан заранее, интернет не нужен). Кнопка со стрелками покажет фразу крупно: можно просто показать экран собеседнику.</div></div></div>`;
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

  const acc = (list, open) => `<div class="folds">${list.map((g, i) => App.fold(esc(g.n), (g.steps ? App.stepsHtml(g.steps) : '') + (g.html || ''), `${(open === true && i === 0) || (g.id && open === g.id) ? 'open' : ''} ${g.id ? `id="g-${g.id}"` : ''}`)).join('')}</div>`;
  /** Цифры раздела: первая — билетом с рисунком, остальные — строками. */
  const facts = (F, pic) => `<div class="tick">${ART.pic(...pic)}<div><b class="v ${F[0].v.split(' ').some(w => w.length > 6) ? 'long' : ''}">${App.soft(esc(F[0].v))}</b><b>${App.soft(esc(F[0].n))}</b><span>${App.soft(esc(F[0].note || ''))}</span></div></div>
    ${F.length > 1 ? `<div class="facts">${F.slice(1).map(f => `<div><b>${App.soft(esc(f.n))}</b><b class="v">${App.soft(esc(f.v))}</b><span>${App.soft(esc(f.note || ''))}</span></div>`).join('')}</div>` : ''}`;
  /* рисунки разделов и ссылок: [рисунок, поле] */
  const VP = { city: ['porta', 's'], p24: ['docs', 's'], kur: ['spa', 's'], lux: ['bus', 's'], save: ['piggy', 's'], auto: ['car', 's'], clubs: ['people', 's'], post: ['parcel', 's'], jobs: ['work', 's'], news: ['paper', 's'] };
  const LP = { 'dir/sights': ['porta', 'y'], 'dir/church': ['bell', 's'], 'dir/cheap': ['gift', 'n'], 'dir/ua': ['signpost', 'y'], 'docs/forms': ['pen', 's'], 'dir/kur': ['spa', 's'], 'dir/help': ['desk', 'y'], 'dir/lux': ['signpost', 'y'], 'dir/igel': ['tree', 's'], 'dir/move': ['bus', 'n'], benefits: ['money', 'y'], 'dir/auto': ['signpost', 's'], 'dir/sto': ['wrench', 'y'], };
  const linkPic = (go, i) => LP[go] || (/^docs/.test(go) ? ['letters', 'n'] : /^german/.test(go) ? ['talk', 's'] : ['signpost', 'syn'[i % 3]]);
  const GP = [['stetho', 's'], ['letters', 'n'], ['money', 'y'], ['health', 's']];

  App.views.guides = {
    title: 'Как поступить',
    render(el, p) {
      el.innerHTML = `${App.lead('signpost', 's', `Простые пошаговые инструкции для типичных ситуаций. Это общая справка, а не юридическая консультация — в сложном случае обратитесь в консультацию (см. Справочник → «Помощь и консультации»).`)}
        <div class="bands">${App.band('pics', 'frame', 'y', 'В картинках', 'Главные действия по шагам: письмо, врач, 112, квартира')}</div>
        ${window.GUIDES.map((s, i) => { const g = GP[i] || ['sheet', 's']; return App.headPic(esc(s.n), g[0], g[1]) + acc(s.items, p); }).join('')}`;
      el.classList.add('stack', 'hs');
      const target = p && document.getElementById('g-' + p);
      if (target) setTimeout(() => target.scrollIntoView({ block: 'start' }), 60);
    },
  };

  const tariffTable = list => list.map(o => `<div class="card"><div class="row"><h3 aria-level="2" style="flex:1">${esc(o.name)}</h3>${o.net ? `<span class="pill">сеть: ${esc(o.net)}</span>` : ''}</div>
    <div class="tbl-wrap"><table class="tbl plans"><tr><th>Тариф</th><th>Цена</th><th>Интернет</th><th>Звонки</th></tr>${o.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td class="num nowrap">${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</table></div>
    ${o.note ? `<p class="small" style="margin-top:.5rem">${o.note}</p>` : ''}
    <div class="row">${o.where ? `<span class="small muted" style="flex:1">${ico('shopping-cart')} ${esc(o.where)}</span>` : ''}<a class="btn ghost sm" href="${esc(o.web)}" target="_blank" rel="noopener">${ico('globe')}Сайт</a></div></div>`).join('');

  App.views.telecom = {
    title: p => p === 'net' ? 'Домашний интернет' : p === 'abroad' ? 'Звонки за границу' : 'Связь и интернет',
    render(el, p) {
      const T = window.TELECOM, tab = ['net', 'abroad'].includes(p) ? p : '';
      el.innerHTML = `<div class="chips">${[['', 'Мобильная связь', 'smartphone'], ['abroad', 'Звонки за границу', 'globe'], ['net', 'Домашний интернет', 'wifi']].map(t => `<button aria-pressed="${t[0] === tab}" class="chip ${t[0] === tab ? 'on' : ''}" data-go="telecom${t[0] ? '/' + t[0] : ''}">${ico(t[2])}${t[1]}</button>`).join('')}</div>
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
      el.innerHTML = `${facts(B.facts, ['money', 's'])}
        ${acc(B.sections)}
        <p class="src">Суммы на ${esc(B.updated)}. Размер пособий меняется, как правило, с 1 января. Решение по вашему делу принимает только ведомство; точные суммы — в вашем Bescheid.</p>`;
      el.classList.add('stack', 'hs');
    },
  };

  /** Универсальная страница из разворачивающихся разделов: window[KEY] = { updated, intro, facts, sections }. */
  App.infoView = (name, title, key, footer) => {
    App.views[name] = {
      title,
      render(el) {
        const B = window[key];
        if (!B) { el.innerHTML = `<div class="empty">${ART.pic('porta', 's')}<div>Этого раздела нет для вашего города. Город можно поменять в настройках.</div></div>`; el.classList.add('hs'); return; }
        const pic = VP[name] || ['sheet', 's'];
        el.innerHTML = `${B.facts && B.facts.length ? facts(B.facts, pic) + (B.intro ? `<p>${B.intro}</p>` : '') : B.intro ? App.lead(pic[0], pic[1], B.intro) : ''}
          ${(B.links || []).length ? `<div class="bands">${B.links.map((l, i) => { const d = linkPic(l[0], i); return App.band(l[0], d[0], d[1], esc(l[1])); }).join('')}</div>` : ''}
          ${B.flow && App.flowHtml ? App.flowHtml(B.flow) : ''}
          ${acc(B.sections)}
          <p class="src">${footer || 'Проверено'}: ${esc(B.updated)}. Правила и цены меняются — уточняйте перед визитом.</p>`;
        el.classList.add('stack', 'hs');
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
      const seg = (k, opts) => `<div class="seg seg-${k}" style="--seg:${3.2 + Math.max(...opts.map(o => String(o[1]).length)) * .58}rem">${opts.map(o => `<button data-act="set" data-k="${k}" data-v="${o[0]}" aria-pressed="${String(s[k]) === String(o[0])}" class="${String(s[k]) === String(o[0]) ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`;
      const lang = (l, n) => `<button data-act="lang" data-v="${l}" aria-pressed="${window.LANG === l}" class="${window.LANG === l ? 'on' : ''}">${n}</button>`;
      el.innerHTML = `
        <div class="card"><h2>Размер шрифта</h2>${seg('font', [[0, 'Обычный'], [1, 'Крупный'], [2, 'Очень крупный']])}
          <h2>Оформление</h2>${seg('theme', [['light', 'Светлое'], ['dark', 'Тёмное']])}
          <h2>Язык · Мова</h2><div class="seg">${lang('ru', 'Русский')}${lang('uk', 'Українська')}</div></div>
        <div class="bands"><button class="band" data-act="place">${ART.pic('porta', 'y')}<span><small>Мой город</small><b>${esc(window.PLACE.town || window.PLACE.name)}</b><small>${window.PLACE.town ? `(${esc(window.PLACE.name)}), ` : ''}${esc(window.PLACE.landName)}</small><u>Изменить город</u></span></button>
          <button class="band" data-go="sync">${ART.pic('router', 's')}<span><b>Телефон и компьютер вместе</b><small>Перенести записи на другое устройство — без регистрации</small></span></button></div>
        <div class="card"><h2>Главная страница и меню</h2>${seg('simple', [[true, 'Простой вид'], [false, 'Полный вид']])}<p>Разделы и кнопки одинаковые. В полном виде на главной дополнительно видны деньги, встречи и платежи, а в «Финансах» — план, регулярные платежи, цели и список покупок.</p>
          <h2>Анимация</h2>${seg('motion', [[true, 'Включена'], [false, 'Выключена']])}</div>
        <div class="card"><h2>Мои данные</h2><p>Все записи хранятся только на этом устройстве и никуда не отправляются. Чтобы не потерять их при смене телефона или компьютера, сохраните резервную копию.</p>
          <div class="acts"><button class="btn" data-act="backup">${ico('download')}Сохранить копию</button><button class="btn ghost" data-act="restore">${ico('upload')}Восстановить из копии</button><button class="btn ghost" data-act="csv">${ico('file-text')}Финансы в Excel (CSV)</button></div>
          <div class="acts wipe"><button class="btn danger-ghost" data-act="wipe">${ico('trash-2')}Удалить все мои данные</button></div></div>
        <div class="card"><h2>О приложении</h2><p><b>Опора</b> — бесплатный помощник для русскоязычных и украиноязычных пенсионеров в Германии. Версия ${esc(window.APP_VERSION)}.</p>
          <div class="acts"><button class="btn ghost" data-act="upd">${ico('download')}Проверить обновление</button></div>${App.updateBanner ? App.updateBanner() : ''}
          <p><b>Разработчик приложения:</b> Nephrite Group LTD. <a href="mailto:office@nephritegroup.uk">office@nephritegroup.uk</a></p>
          <p>Работает без интернета (интернет нужен только для расписаний, карт, сайтов и живого переводчика). Без рекламы и регистрации. Ваши записи приложение никуда не отправляет. При поиске поездки служба расписаний Transitous получает только адреса «откуда» и «куда» и время. ${App.chatOn() ? 'Если вы войдёте в чат, его сервер в Германии хранит ваше имя в чате, город, сообщения и фото; удалить всё можно в самом чате.' : ''} В живом переводчике запись голоса обрабатывает голосовая служба телефона (обычно Google). Справочные сведения собраны из открытых официальных источников (${esc(window.DIRECTORY.updated)}) и могут устареть; приложение не заменяет консультацию врача, юриста или ведомства. Иконки: Lucide (ISC).</p></div>`;
      el.classList.add('stack', 'hs');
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
