/* Создано tools/build-uk.js — не править вручную. */
/* Справочник своего города: категории, поиск, избранное. */
(function () {
  const { ico, esc } = UI;
  const D = () => window.DIRECTORY;
  let query = '';

  const photo = p => { const P = window.PLACE_IMG || {}, k = P[p.id] && P[p.id].use ? P[p.id].use : p.id, m = P[k];
    return m ? `<figure class="place-img"><img src="img/places/${k}.jpg" alt="" loading="lazy"><figcaption>Фото: ${esc(m.by)}, ${esc(m.lic)}</figcaption></figure>` : ''; };
  const placeCard = (p, c) => `<div class="card place">${photo(p)}
    <div class="hd">${p.logo ? `<img class="brand-logo" src="img/brands/${p.logo}.svg" alt="">` : `<span class="badge-ico ${c.col || ''}">${ico(c.ic)}</span>`}
      <div style="flex:1;min-width:0"><h3>${esc(p.name)}</h3>${p.ru ? '<span class="pill green">розмовляють російською</span> ' : ''}${p.ua ? '<span class="pill green">розмовляють українською</span> ' : ''}${p.tag ? `<span class="pill">${esc(p.tag)}</span>` : ''}</div>
      <button class="fav ${Store.s.favs.includes(p.id) ? 'on' : ''}" data-act="fav" data-id="${p.id}" aria-label="В обране">${ico('star')}</button></div>
    ${p.note ? `<div>${esc(p.note)}</div>` : ''}
    <div class="meta">
      ${p.addr ? `<div>${ico('map-pin')}<span>${esc(p.addr)}</span></div>` : ''}
      ${p.phone ? `<div>${ico('phone')}<span><b class="num">${esc(p.phone)}</b>${p.phone2 ? `, ${esc(p.phone2)}` : ''} <button class="btn ghost sm" style="min-height:1.8rem;padding:0 .5rem" data-copy="${esc(p.phone)}">${ico('copy')}</button></span></div>` : ''}
      ${p.hours ? `<div>${ico('clock')}<span>${esc(p.hours)}</span></div>` : ''}
      ${p.rcp ? `<div><button class="btn sm" data-letter="wohn-such:${p.rcp}">${ico('notebook-pen')}Написати лист цій фірмі</button></div>` : ''}
    </div>
    <div class="row">${UI.contactButtons(p)}${p.pics && p.addr ? `<a class="btn ghost sm" href="${UI.mapHref(p.name + ', ' + p.addr)}" target="_blank" rel="noopener">${ico('image')}Фото й відгуки на карті</a>` : ''}</div></div>`;

  const allPlaces = () => D().cats.flatMap(c => c.items.map(p => [p, c]));
  const search = q => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return allPlaces().filter(([p, c]) => { const hay = [p.name, p.note, p.addr, p.tag, c.n, p.kw, p.ru ? 'російська російськомовний розмовляють російською русский русскоговорящий russisch' : ''].join(' ').toLowerCase(); return words.every(w => hay.includes(w)); });
  };
  const results = () => { const r = search(query); return r.map(([p, c]) => placeCard(p, c)).join('') || `<div class="empty">${ico('search')}<div>Нічого не знайдено. Спробуйте інше слово — українською чи німецькою.</div></div>`; };

  /* Группы внутри категорий: врачи по специальности, медицина по виду помощи. */
  const GROUPS = {
    rudoc: [['Сімейний лікар (Hausarzt)', ['plattes', 'steffen', 'ruwer-ha', 'schulteis', 'sharifi']], ['Стоматолог (Zahnarzt)', ['koch-za', 'almousa', 'fedosenko']], ['Жіночий лікар (Frauenarzt)', ['razen', 'ismayilova']],
      ['Невролог (Neurologe)', ['gabelia']], ['Очний лікар (Augenarzt)', ['lanz']], ['Уролог (Urologe)', ['maertins']], ['Лікувальна гімнастика (Physiotherapie)', ['konrad']]],
    med: [['Лікарні', ['mh-mitte', 'mh-nord', 'bk', 'saarburg-kh']], ['Чергові лікарі — вночі та у вихідні', ['bereitschaft', 'zahn-not', 'augen-not', 'gift']], ['Аптеки', ['apo-not', 'loewen-apo']]],
  };
  const GR = () => window.DIR_GROUPS || GROUPS;
  let groupSel = {};
  function groupedHtml(c) {
    const G = GR()[c.id], sel = groupSel[c.id], used = new Set(G.flatMap(g => g[1]));
    const rest = c.items.filter(x => !used.has(x.id)), all = rest.length ? [...G, ['Інше', rest.map(x => x.id)]] : G;
    return `<button class="tile" data-go="guides/termin" style="flex-direction:row;align-items:center;min-height:0;border-color:var(--accent)"><span class="badge-ico green">${ico('calendar')}</span><span style="flex:1"><b>Як записатися до лікаря</b><br><span>Покрокова інструкція з готовими фразами</span></span>${ico('chevron-right')}</button>
      <div class="chips">${[['', 'Усі']].concat(all.map((g, i) => [String(i), g[0].split(' (')[0]])).map(o => `<button class="chip ${(sel || '') === o[0] ? 'on' : ''}" data-act="group" data-c="${c.id}" data-v="${o[0]}">${esc(o[1])}</button>`).join('')}</div>
      ${all.filter((g, i) => !sel || sel === String(i)).map(g => `<div class="sec-title" style="margin-top:.6rem"><h2>${esc(g[0])}</h2></div><div class="grid g2">${g[1].map(id => c.items.find(x => x.id === id)).filter(Boolean).map(x => placeCard(x, c)).join('')}</div>`).join('')}`;
  }

  App.views.dir = {
    title: p => { const c = D().cats.find(x => x.id === p); return c ? c.n : p === 'fav' ? 'Обране' : 'Довідник'; },
    back: p => p ? 'dir' : null,
    render(el, p) {
      const c = D().cats.find(x => x.id === p);
      if (c) {
        el.innerHTML = `${c.intro ? `<div class="note info">${ico('info')}<div>${c.intro}</div></div>` : ''}${GR()[c.id] ? groupedHtml(c) : `<div class="grid g2 stagger">${c.items.map(x => placeCard(x, c)).join('')}</div>`}${c.outro ? `<div class="note">${ico('info')}<div>${c.outro}</div></div>` : ''}`;
      } else if (p === 'fav') {
        const f = allPlaces().filter(([x]) => Store.s.favs.includes(x.id));
        el.innerHTML = `<div class="grid g2 stagger">${f.map(([x, cc]) => placeCard(x, cc)).join('')}</div>${f.length ? '' : `<div class="empty">${ico('star')}<div>Натисніть на зірочку біля потрібного місця — і воно з’явиться тут.</div></div>`}`;
      } else {
        el.innerHTML = `<label class="search">${ico('search')}<input id="q" type="search" placeholder="Пошук: лікар, аптека, Sozialamt…" value="${esc(query)}" autocomplete="off"></label>
          <div id="res" class="grid g2" ${query ? '' : 'hidden'}>${query ? results() : ''}</div>
          <div id="cats" ${query ? 'hidden' : ''}><div class="grid g3 stagger">
            <button class="tile" data-go="dir/fav"><span class="badge-ico amber">${ico('star')}</span><b>Обране</b><span>${Store.s.favs.length} місць</span></button>
            ${D().cats.map(x => `<button class="tile" data-go="dir/${x.id}"><span class="badge-ico ${x.col || ''}">${ico(x.ic)}</span><b>${esc(x.n)}</b><span>${esc(x.sub || '')}</span></button>`).join('')}</div>
          <p class="muted small" style="margin-top:1.2rem">${ico('info')} Дані перевірено за офіційними сайтами: ${esc(D().updated)}. Телефони і години роботи змінюються — перед поїздкою зателефонуйте або відкрийте сайт. Включення до довідника не є рекламою чи рекомендацією.</p></div>`;
      }
      el.classList.add('stack');
    },
    onInput(e) {
      if (e.target.id !== 'q') return;
      query = e.target.value.trim();
      const res = document.getElementById('res'), cats = document.getElementById('cats');
      res.hidden = !query; cats.hidden = !!query; if (query) res.innerHTML = results();
    },
    actions: { group(el) { groupSel[el.dataset.c] = el.dataset.v; App.refresh(); }, fav(el) { const on = Store.toggleFav(el.dataset.id); el.classList.toggle('on', on); UI.toast(on ? 'Додано до обраного' : 'Прибрано з обраного', 'star'); } },
  };
})();
