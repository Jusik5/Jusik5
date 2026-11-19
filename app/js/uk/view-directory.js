/* Создано tools/build-uk.js — не править вручную. */
/* Справочник Трира: категории, поиск, избранное. */
(function () {
  const { ico, esc } = UI;
  const D = () => window.DIRECTORY;
  let query = '';

  const placeCard = (p, c) => `<div class="card place">
    <div class="hd"><span class="badge-ico ${c.col || ''}">${ico(c.ic)}</span>
      <div style="flex:1;min-width:0"><h3>${esc(p.name)}</h3>${p.ru ? '<span class="pill green">розмовляють російською</span> ' : ''}${p.tag ? `<span class="pill">${esc(p.tag)}</span>` : ''}</div>
      <button class="fav ${Store.s.favs.includes(p.id) ? 'on' : ''}" data-act="fav" data-id="${p.id}" aria-label="В обране">${ico('star')}</button></div>
    ${p.note ? `<div>${esc(p.note)}</div>` : ''}
    <div class="meta">
      ${p.addr ? `<div>${ico('map-pin')}<span>${esc(p.addr)}</span></div>` : ''}
      ${p.phone ? `<div>${ico('phone')}<span><b class="num">${esc(p.phone)}</b>${p.phone2 ? `, ${esc(p.phone2)}` : ''} <button class="btn ghost sm" style="min-height:1.8rem;padding:0 .5rem" data-copy="${esc(p.phone)}">${ico('copy')}</button></span></div>` : ''}
      ${p.hours ? `<div>${ico('clock')}<span>${esc(p.hours)}</span></div>` : ''}
    </div>
    <div class="row">${UI.contactButtons(p)}</div></div>`;

  const allPlaces = () => D().cats.flatMap(c => c.items.map(p => [p, c]));
  const search = q => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return allPlaces().filter(([p, c]) => { const hay = [p.name, p.note, p.addr, p.tag, c.n, p.kw, p.ru ? 'російська російськомовний розмовляють російською русский русскоговорящий russisch' : ''].join(' ').toLowerCase(); return words.every(w => hay.includes(w)); });
  };
  const results = () => { const r = search(query); return r.map(([p, c]) => placeCard(p, c)).join('') || `<div class="empty">${ico('search')}<div>Нічого не знайдено. Спробуйте інше слово — українською чи німецькою.</div></div>`; };

  App.views.dir = {
    title: p => { const c = D().cats.find(x => x.id === p); return c ? c.n : p === 'fav' ? 'Обране' : 'Довідник'; },
    back: p => p ? 'dir' : null,
    render(el, p) {
      const c = D().cats.find(x => x.id === p);
      if (c) {
        el.innerHTML = `${c.intro ? `<div class="note info">${ico('info')}<div>${c.intro}</div></div>` : ''}<div class="grid g2 stagger">${c.items.map(x => placeCard(x, c)).join('')}</div>${c.outro ? `<div class="note">${ico('info')}<div>${c.outro}</div></div>` : ''}`;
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
    actions: { fav(el) { const on = Store.toggleFav(el.dataset.id); el.classList.toggle('on', on); UI.toast(on ? 'Додано до обраного' : 'Прибрано з обраного', 'star'); } },
  };
})();
