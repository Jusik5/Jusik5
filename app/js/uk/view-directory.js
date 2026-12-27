/* Создано tools/build-uk.js — не править вручную. */
/* Справочник своего города: категории, поиск, избранное. */
(function () {
  const { ico, esc } = UI;
  const D = () => window.DIRECTORY;
  let query = '';

  const photo = p => { const P = window.PLACE_IMG || {}, k = P[p.id] && P[p.id].use ? P[p.id].use : p.id, m = P[k];
    return m ? `<figure class="place-img"><img src="img/places/${k}.jpg" alt="" loading="lazy"><figcaption>Фото: ${esc(m.by)}, ${esc(m.lic)}</figcaption></figure>` : ''; };
  /* рисунок для раздела справочника: [рисунок, поле] */
  const PICS = { fav: ['signpost', 'y'], med: ['ambulance', 's'], rudoc: ['stetho', 'y'], ru: ['people', 'n'], ua: ['docs', 's'], amt: ['amt', 'y'], police: ['shield', 's'], kreis: ['signpost', 's'], igel: ['tree', 's'], shops: ['receipt', 's'], help: ['desk', 's'], wohnen: ['house', 's'], cheap: ['gift', 'y'], leisure: ['tea', 'n'], sights: ['porta', 'y'], church: ['bell', 's'], kur: ['spa', 's'], lux: ['ticket', 'n'], move: ['bus', 'y'], auto: ['car', 's'], sto: ['wrench', 'n'], daily: ['letters', 's'], land: ['land', 's'] };
  const picOf = (c, i) => ART.pic((PICS[c.id] || ['signpost'])[0], 'sny'[i % 3]);
  /* номер телефона внутри текста не разрываем */
  const tel = h => h.replace(/\b0\d{2,5}[\s/]\d[\d\s-]{2,}\d/g, m => `<span class="nowrap">${m}</span>`);
  const placeCard = p => `<div class="card place" data-place="${p.id}">${photo(p)}
    <div class="hd">${p.logo ? `<img class="brand-logo" src="img/brands/${p.logo}.svg" alt="">` : ''}
      <div style="flex:1;min-width:0"><h3 aria-level="2">${App.soft(esc(p.name))}</h3>${p.tag ? `<p class="tag">${esc(p.tag)}</p>` : ''}</div>
      <button class="fav ${Store.s.favs.includes(p.id) ? 'on' : ''}" data-act="fav" data-id="${p.id}" aria-pressed="${Store.s.favs.includes(p.id)}" aria-label="В обране">${ico('star')}</button></div>
    ${p.ru || p.ua ? `<div class="langs">${p.ru ? '<span class="pill amber">розмовляють російською</span>' : ''}${p.ua ? '<span class="pill amber">розмовляють українською</span>' : ''}</div>` : ''}
    ${p.note ? `<div>${tel(App.soft(esc(p.note).replace(/&lt;(\/?b)&gt;/g, '<$1>')))}</div>` : ''}
    <div class="meta">
      ${p.addr ? `<div>${ico('map-pin')}<span>${esc(p.addr)}</span></div>` : ''}
      ${p.hours ? `<div>${ico('clock')}<span>${esc(p.hours)}</span></div>` : ''}
      ${p.phone ? `<div class="ph"><span><b class="num">${esc(p.phone)}</b>${p.phone2 ? `<br>${tel(esc(p.phone2))}` : ''}</span><button class="btn ghost icon" data-copy="${esc(p.phone)}" aria-label="Скопіювати">${ico('copy')}</button></div>` : ''}
    </div>
    <div class="acts">${UI.contactButtons(p, false)}${p.pics && p.addr ? `<a class="btn ghost" href="${UI.mapHref(p.name + ', ' + p.addr)}" target="_blank" rel="noopener">${ico('image')}Фото й відгуки на карті</a>` : ''}${p.rcp ? `<button class="btn ghost" data-letter="wohn-such:${p.rcp}">${ico('notebook-pen')}Написати лист цій фірмі</button>` : ''}</div></div>`;

  const allPlaces = () => D().cats.flatMap(c => c.items.map(p => [p, c]));
  const search = q => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return allPlaces().filter(([p, c]) => { const hay = [p.name, p.note, p.addr, p.tag, c.n, p.kw, p.ru ? 'російська російськомовний розмовляють російською русский русскоговорящий russisch' : ''].join(' ').toLowerCase(); return words.every(w => hay.includes(w)); });
  };
  const results = () => { const r = search(query); return r.map(([p, c]) => placeCard(p, c)).join('') || `<div class="empty">${ART.pic('search', 's')}<div>Нічого не знайдено. Спробуйте інше слово — українською чи німецькою.</div></div>`; };

  /* Группы внутри категорий: врачи по специальности, медицина по виду помощи. */
  const GROUPS = {
    rudoc: [['Сімейний лікар (Hausarzt)', ['plattes', 'steffen', 'ruwer-ha', 'schulteis', 'brueck', 'parth', 'sharifi']], ['Стоматолог (Zahnarzt)', ['koch-za', 'almousa', 'fedosenko']], ['Жіночий лікар (Frauenarzt)', ['razen', 'ismayilova', 'petkova', 'sottile']],
      ['Невролог (Neurologe)', ['gabelia']], ['Психіатр, психотерапевт', ['yakovlev', 'simon']], ['Шлунок, кишківник (Gastroenterologe)', ['kutchukhidze', 'yudashkin']], ['Ортопед (Orthopäde)', ['truszkowski']], ['Очний лікар (Augenarzt)', ['lanz']], ['Уролог (Urologe)', ['maertins']], ['Лікувальна гімнастика (Physiotherapie)', ['konrad']]],
    med: [['Лікарні', ['mh-mitte', 'mh-nord', 'bk', 'saarburg-kh']], ['Чергові лікарі — вночі та у вихідні', ['bereitschaft', 'zahn-not', 'augen-not', 'gift']], ['Аптеки', ['apo-not', 'loewen-apo']]],
  };
  const GR = () => window.DIR_GROUPS || GROUPS;
  let groupSel = {};
  function groupedHtml(c) {
    const G = GR()[c.id], sel = groupSel[c.id], used = new Set(G.flatMap(g => g[1]));
    const rest = c.items.filter(x => !used.has(x.id)), all = rest.length ? [...G, ['Інше', rest.map(x => x.id)]] : G;
    return `<div class="bands">${App.band('guides/termin', 'week', 'y', 'Як записатися до лікаря', 'Покрокова інструкція з готовими фразами')}</div>
      <div class="chips">${[['', 'Усі']].concat(all.map((g, i) => [String(i), g[0].split(' (')[0]])).map(o => `<button aria-pressed="${(sel || '') === o[0]}" class="chip ${(sel || '') === o[0] ? 'on' : ''}" data-act="group" data-c="${c.id}" data-v="${o[0]}">${esc(o[1])}</button>`).join('')}</div>
      ${all.filter((g, i) => !sel || sel === String(i)).map(g => `<h2 class="hh">${esc(g[0])}</h2><div class="grid g2">${g[1].map(id => c.items.find(x => x.id === id)).filter(Boolean).map(x => placeCard(x, c)).join('')}</div>`).join('')}`;
  }

  /* готовые запросы к карте: врачи рядом с домом */
  const near = () => `<div class="card"><h2>Знайти лікаря поруч</h2><p>Відкриється карта з адресами, годинами роботи і телефонами.</p><div class="acts">${[['Стоматолог', 'Zahnarzt'], ['Сімейний лікар', 'Hausarzt'], ['Окуліст', 'Augenarzt'], ['Аптека', 'Apotheke']].map(x => `<a class="btn ghost" href="${UI.mapHref(x[1] + ' ' + window.PLACE.plz + ' ' + window.PLACE.de)}" target="_blank" rel="noopener">${ico('map-pin')}${x[0]}</a>`).join('')}</div></div>`;
  let target = '';
  App.views.dir = {
    leave() { target = ''; },
    title: q => { const p = q.split('/')[0], c = D().cats.find(x => x.id === p); return c ? App.soft(c.n) : p === 'fav' ? 'Обране' : 'Довідник'; },
    back: p => p ? 'dir' : null,
    render(el, full) {
      const [p, one] = full.split('/'), c = D().cats.find(x => x.id === p);
      if (c) {
        el.innerHTML = `${c.intro ? App.lead(...(PICS[c.id] || ['signpost', 's']), c.intro) : ''}${c.id === 'med' && !GR().med ? near() : ''}${GR()[c.id] ? groupedHtml(c) : `<div class="grid g2 stagger">${c.items.map(x => placeCard(x, c)).join('')}</div>`}${c.outro ? `<div class="card">${c.outro}</div>` : ''}`;
      } else if (p === 'fav') {
        const f = allPlaces().filter(([x]) => Store.s.favs.includes(x.id));
        el.innerHTML = `<div class="grid g2 stagger">${f.map(([x, cc]) => placeCard(x, cc)).join('')}</div>${f.length ? '' : `<div class="empty">${ART.pic('signpost', 'y')}<div>Натисніть на зірочку біля потрібного місця — і воно з’явиться тут.</div></div>`}`;
      } else {
        el.innerHTML = `<label class="search">${ico('search')}<input id="q" type="search" placeholder="Лікар, аптека, Sozialamt…" value="${esc(query)}" autocomplete="off"></label>
          <div id="res" class="grid g2" ${query ? '' : 'hidden'}>${query ? results() : ''}</div>
          <div id="cats" ${query ? 'hidden' : ''}><div class="bands">
            ${App.band('dir/fav', 'signpost', 'y', 'Обране', `${Store.s.favs.length} місць`)}
            ${D().cats.map((x, i) => `<button class="band" data-go="dir/${x.id}">${picOf(x, i)}<span><b>${App.soft(esc(x.n))}</b><small>${App.soft(esc(x.sub || ''))}</small></span></button>`).join('')}</div>
          <p class="src">Дані перевірено за офіційними сайтами: ${esc(D().updated)}. Телефони і години роботи змінюються — перед поїздкою зателефонуйте або відкрийте сайт. Включення до довідника не є рекламою чи рекомендацією.</p></div>`;
      }
      el.classList.add('stack', 'hs');
      if (one && target !== full) { target = full; setTimeout(() => { const t = [...el.querySelectorAll('[data-place]')].find(x => x.dataset.place === one); if (t) { t.scrollIntoView({ block: 'start' }); t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 1600); } }, 60); }
    },
    onInput(e) {
      if (e.target.id !== 'q') return;
      query = e.target.value.trim();
      const res = document.getElementById('res'), cats = document.getElementById('cats');
      res.hidden = !query; cats.hidden = !!query; if (query) res.innerHTML = results();
    },
    actions: { group(el) { groupSel[el.dataset.c] = el.dataset.v; App.refresh(); }, fav(el) { const on = Store.toggleFav(el.dataset.id); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); UI.toast(on ? 'Додано до обраного' : 'Прибрано з обраного', 'star'); } },
  };
})();
