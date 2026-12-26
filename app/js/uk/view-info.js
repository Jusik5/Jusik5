/* Создано tools/build-uk.js — не править вручную. */
/* Немецкий язык, инструкции, связь, пособия, настройки. */
(function () {
  const { ico, esc } = UI;
  let gq = '';

  const phraseRow = p => `<div class="phrase"><div class="body tap" data-say="${esc(p[0])}" role="button" tabindex="0" title="Натисніть, щоб прослухати"><span class="de">${esc(p[0])}</span><span class="pr">[${esc(p[2])}]</span><span class="ru">${esc(p[1])}</span></div>
    <button class="btn ghost icon" data-show="${esc(p[0])}" data-hint="${esc(p[1])}" aria-label="Показати співрозмовнику на весь екран">${ico('expand')}</button>
    <button class="btn soft icon" data-say="${esc(p[0])}" aria-label="Прослухати: ${esc(p[0])}">${ico('volume-2')}</button></div>`;
  const findPhrases = q => { const w = q.toLowerCase(); return window.PHRASES.flatMap(c => c.list).filter(p => (p[0] + ' ' + p[1]).toLowerCase().includes(w)); };

  /* рисунки тем разговорника */
  const TOPIC = { basic: ['talk', 'y'], auto: ['car', 's'], sos: ['ambulance', 'n'], doctor: ['stetho', 's'], pharmacy: ['pills', 't'], amt: ['amt', 'y'], shop: ['money', 's'], bus: ['bus', 'n'], bank: ['card', 'y'], home: ['house', 's'], tel: ['phone', 'y'] };
  App.views.german = {
    title: p => { const c = window.PHRASES.find(x => x.id === p); return c ? c.n : p === 'words' ? 'Слова з листів' : p === 'numbers' ? 'Числа' : 'Німецька мова'; },
    back: p => p ? 'german' : null,
    render(el, p) {
      const c = window.PHRASES.find(x => x.id === p);
      if (c) el.innerHTML = `<div class="card">${c.list.map(phraseRow).join('')}</div>`;
      else if (p === 'words') el.innerHTML = `<div class="card"><div class="tbl-wrap"><table class="tbl">${window.GLOSSARY.map(g => `<tr><td><b lang="de">${esc(g[0])}</b> <button aria-label="Прослухати: ${esc(g[0])}" class="btn ghost sm icon" style="min-height:1.9rem;width:1.9rem" data-say="${esc(g[0].split(' / ')[0].replace(/\(.*\)/, '').trim())}">${ico('volume-2')}</button></td><td>${esc(g[1])}</td></tr>`).join('')}</table></div></div>`;
      else if (p === 'numbers') el.innerHTML = `<div class="grid g4">${window.NUMBERS.map(n => `<button class="tile" data-say="${n[1]}" style="min-height:0"><b style="font-size:1.6rem" class="num">${n[0]}</b><b style="color:var(--primary)">${n[1]}</b><span>[${n[2]}]</span></button>`).join('')}</div>
        <div class="note info">${ico('info')}<div>Двозначні числа німці називають «навпаки»: 25 — <b>fünfundzwanzig</b> («п’ять і двадцять»). Якщо диктують ціну чи телефон, попросіть написати: «Können Sie das bitte aufschreiben?»</div></div>`;
      else el.innerHTML = `<label class="search">${ico('search')}<input id="gq" type="search" placeholder="Знайти фразу" value="${esc(gq)}" autocomplete="off"></label>
        <div id="gres" class="card" ${gq ? '' : 'hidden'}>${gq ? findPhrases(gq).map(phraseRow).join('') : ''}</div>
        <div id="gcats" ${gq ? 'hidden' : ''}><div class="grid g3 stagger">${window.PHRASES.map(x => `<button class="tile" data-go="german/${x.id}">${ART.pic(...(TOPIC[x.id] || ['book', 's']))}<b>${esc(x.n)}</b><span>${x.list.length} фраз</span></button>`).join('')}
          <button class="tile" data-go="german/words">${ART.pic('abc', 'n')}<b>Слова з листів</b><span>Bescheid, Frist, Antrag…</span></button>
          <button class="tile" data-go="german/numbers">${ART.pic('numbers', 's')}<b>Числа</b><span>ціни, час, телефони</span></button></div>
          <div class="note info" style="margin-top:1rem">${ico('volume-2')}<div>Натисніть на будь-яку фразу — вона прозвучить німецькою (голос записано заздалегідь, інтернет не потрібен). Кнопка зі стрілками покаже фразу великими літерами: можна просто показати екран співрозмовнику.</div></div></div>`;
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
    title: 'Як діяти',
    render(el, p) {
      el.innerHTML = `${App.lead('signpost', 's', `Прості покрокові інструкції для типових ситуацій. Це загальна довідка, а не юридична консультація — у складному випадку зверніться по консультацію (див. Довідник → «Допомога і консультації»).`)}
        <div class="bands">${App.band('pics', 'frame', 'y', 'У картинках', 'Головні дії крок за кроком: лист, лікар, 112, квартира')}</div>
        ${window.GUIDES.map((s, i) => { const g = GP[i] || ['sheet', 's']; return App.headPic(esc(s.n), g[0], g[1]) + acc(s.items, p); }).join('')}`;
      el.classList.add('stack', 'hs');
      const target = p && document.getElementById('g-' + p);
      if (target) setTimeout(() => target.scrollIntoView({ block: 'start' }), 60);
    },
  };

  const tariffTable = list => list.map(o => `<div class="card"><div class="row"><h3 aria-level="2" style="flex:1">${esc(o.name)}</h3>${o.net ? `<span class="pill">мережа: ${esc(o.net)}</span>` : ''}</div>
    <div class="tbl-wrap"><table class="tbl plans"><tr><th>Тариф</th><th>Ціна</th><th>Інтернет</th><th>Дзвінки</th></tr>${o.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td class="num nowrap">${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join('')}</table></div>
    ${o.note ? `<p class="small" style="margin-top:.5rem">${o.note}</p>` : ''}
    <div class="row">${o.where ? `<span class="small muted" style="flex:1">${ico('shopping-cart')} ${esc(o.where)}</span>` : ''}<a class="btn ghost sm" href="${esc(o.web)}" target="_blank" rel="noopener">${ico('globe')}Сайт</a></div></div>`).join('');

  App.views.telecom = {
    title: p => p === 'net' ? 'Домашній інтернет' : p === 'abroad' ? 'Дзвінки за кордон' : 'Зв’язок та інтернет',
    render(el, p) {
      const T = window.TELECOM, tab = ['net', 'abroad'].includes(p) ? p : '';
      el.innerHTML = `<div class="chips">${[['', 'Мобільний зв’язок', 'smartphone'], ['abroad', 'Дзвінки за кордон', 'globe'], ['net', 'Домашній інтернет', 'wifi']].map(t => `<button aria-pressed="${t[0] === tab}" class="chip ${t[0] === tab ? 'on' : ''}" data-go="telecom${t[0] ? '/' + t[0] : ''}">${ico(t[2])}${t[1]}</button>`).join('')}</div>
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
      el.innerHTML = `${facts(B.facts, ['money', 's'])}
        ${acc(B.sections)}
        <p class="src">Суми на ${esc(B.updated)}. Розмір допомоги змінюється, як правило, з 1 січня. Рішення у вашій справі ухвалює лише відомство; точні суми — у вашому Bescheid.</p>`;
      el.classList.add('stack', 'hs');
    },
  };

  /** Универсальная страница из разворачивающихся разделов: window[KEY] = { updated, intro, facts, sections }. */
  App.infoView = (name, title, key, footer) => {
    App.views[name] = {
      title,
      render(el) {
        const B = window[key];
        if (!B) { el.innerHTML = `<div class="empty">${ART.pic('porta', 's')}<div>Цього розділу немає для вашого міста. Місто можна змінити в налаштуваннях.</div></div>`; el.classList.add('hs'); return; }
        const pic = VP[name] || ['sheet', 's'];
        el.innerHTML = `${B.facts && B.facts.length ? facts(B.facts, pic) + (B.intro ? `<p>${B.intro}</p>` : '') : B.intro ? App.lead(pic[0], pic[1], B.intro) : ''}
          ${(B.links || []).length ? `<div class="bands">${B.links.map((l, i) => { const d = linkPic(l[0], i); return App.band(l[0], d[0], d[1], esc(l[1])); }).join('')}</div>` : ''}
          ${B.flow && App.flowHtml ? App.flowHtml(B.flow) : ''}
          ${acc(B.sections)}
          <p class="src">${footer || 'Перевірено'}: ${esc(B.updated)}. Правила і ціни змінюються — уточнюйте перед візитом.</p>`;
        el.classList.add('stack', 'hs');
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
      const seg = (k, opts) => `<div class="seg seg-${k}" style="--seg:${3.2 + Math.max(...opts.map(o => String(o[1]).length)) * .58}rem">${opts.map(o => `<button data-act="set" data-k="${k}" data-v="${o[0]}" aria-pressed="${String(s[k]) === String(o[0])}" class="${String(s[k]) === String(o[0]) ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`;
      const lang = (l, n) => `<button data-act="lang" data-v="${l}" aria-pressed="${window.LANG === l}" class="${window.LANG === l ? 'on' : ''}">${n}</button>`;
      el.innerHTML = `
        <div class="card"><h2>Розмір шрифту</h2>${seg('font', [[0, 'Звичайний'], [1, 'Великий'], [2, 'Дуже великий']])}
          <h2>Оформлення</h2>${seg('theme', [['light', 'Світле'], ['dark', 'Темне']])}
          <h2>Язык · Мова</h2><div class="seg">${lang('ru', 'Русский')}${lang('uk', 'Українська')}</div></div>
        <div class="bands"><button class="band" data-act="place">${ART.pic('porta', 'y')}<span><small>Моє місто</small><b>${esc(window.PLACE.town || window.PLACE.name)}</b><small>${window.PLACE.town ? `(${esc(window.PLACE.name)}), ` : ''}${esc(window.PLACE.landName)}</small><u>Змінити місто</u></span></button>
          <button class="band" data-go="sync">${ART.pic('router', 's')}<span><b>Телефон і комп’ютер разом</b><small>Перенести записи на інший пристрій — без реєстрації</small></span></button></div>
        <div class="card"><h2>Головна сторінка і меню</h2>${seg('simple', [[true, 'Простий вигляд'], [false, 'Повний вигляд']])}<p>Розділи та кнопки однакові. У повному вигляді на головній додатково видно гроші, зустрічі й платежі, а у «Фінансах» — план, регулярні платежі, цілі та список покупок.</p>
          <h2>Анімація</h2>${seg('motion', [[true, 'Увімкнена'], [false, 'Вимкнена']])}</div>
        <div class="card"><h2>Мої дані</h2><p>Усі записи зберігаються лише на цьому пристрої і нікуди не надсилаються. Щоб не втратити їх при зміні телефона чи комп’ютера, збережіть резервну копію.</p>
          <div class="acts"><button class="btn" data-act="backup">${ico('download')}Зберегти копію</button><button class="btn ghost" data-act="restore">${ico('upload')}Відновити з копії</button><button class="btn ghost" data-act="csv">${ico('file-text')}Фінанси в Excel (CSV)</button></div>
          <div class="acts wipe"><button class="btn danger-ghost" data-act="wipe">${ico('trash-2')}Видалити всі мої дані</button></div></div>
        <div class="card"><h2>Про застосунок</h2><p><b>Опора</b> — безплатний помічник для російськомовних та україномовних пенсіонерів у Німеччині. Версія ${esc(window.APP_VERSION)}.</p>
          <div class="acts"><button class="btn ghost" data-act="upd">${ico('download')}Перевірити оновлення</button></div>${App.updateBanner ? App.updateBanner() : ''}
          <p><b>Розробник застосунку:</b> Nephrite Group LTD. <a href="mailto:office@nephritegroup.uk">office@nephritegroup.uk</a></p>
          <p>Працює без інтернету (інтернет потрібен лише для розкладів, карт, сайтів і живого перекладача). Без реклами й реєстрації. Ваші записи застосунок нікуди не надсилає. Під час пошуку поїздки служба розкладів Transitous отримує лише адреси «звідки» і «куди» та час. ${App.chatOn() ? 'Якщо ви увійдете в чат, його сервер у Німеччині зберігає ваше ім’я в чаті, місто, повідомлення та фото; видалити все можна в самому чаті.' : ''} У живому перекладачі запис голосу обробляє голосова служба телефона (зазвичай Google). Довідкові відомості зібрано з відкритих офіційних джерел (${esc(window.DIRECTORY.updated)}) і можуть застаріти; застосунок не замінює консультацію лікаря, юриста чи відомства. Іконки: Lucide (ISC).</p></div>`;
      el.classList.add('stack', 'hs');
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
