/* Поездка: маршрут на поезде и автобусе, табло остановки, как сэкономить. Данные — trip-config.js, советы — data-travel.js. */
(function () {
  const { ico, esc } = UI, { pic, row, nav, shy } = App.town;
  const C = window.TRIP_CONFIG || {}, CITIES = window.PLACES.cities;
  const TRAIN = ['HIGHSPEED_RAIL', 'LONG_DISTANCE', 'NIGHT_RAIL'], LOCAL = ['REGIONAL_RAIL', 'REGIONAL_FAST_RAIL', 'SUBURBAN', 'METRO', 'SUBWAY', 'TRAM', 'BUS', 'FERRY', 'FUNICULAR'];
  const RAIL = TRAIN.concat(['REGIONAL_RAIL', 'REGIONAL_FAST_RAIL', 'SUBURBAN']);
  const uk = window.LANG === 'uk';
  const cityName = c => uk ? c.uk : c.ru;
  const station = c => c && c.st ? { name: c.st[0], sub: cityName(c) + (/ Hbf$/.test(c.st[0]) ? ' — главный вокзал' : ' — вокзал'), lat: c.st[1], lon: c.st[2], city: c.id } : null;
  const home = () => station(CITIES.find(c => c.id === window.PLACE_ID));
  const tz = { timeZone: 'Europe/Berlin' };
  const hm = t => new Date(t).toLocaleTimeString('de-DE', Object.assign({ hour: '2-digit', minute: '2-digit' }, tz));
  const ymd = t => new Date(t).toLocaleDateString('sv-SE', tz);
  const dayText = t => new Date(t).toLocaleDateString(uk ? 'uk-UA' : 'ru-RU', Object.assign({ weekday: 'short', day: 'numeric', month: 'long' }, tz));
  /** Дата и время по Германии → момент времени (летнее и зимнее время учитывается). */
  const berlin = (d, t) => {
    const guess = Date.parse(d + 'T' + t + ':00Z'), shown = Date.parse(ymd(guess) + 'T' + hm(guess) + ':00Z');
    return new Date(guess - (shown - guess));
  };
  const dur = m => { const h = Math.floor(m / 60), r = m % 60; return (h ? h + ' ч ' : '') + (r || !h ? r + ' мин' : ''); };
  const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c;
  const changes = n => n ? n + ' ' + plural(n, 'пересадка', 'пересадки', 'пересадок') : 'без пересадок';

  const st = { from: null, to: null, date: '', time: '', arrive: false, kind: 'all', calm: true, res: null, busy: false, err: '', open: -1, cheap: null };
  const bd = { stop: null, rail: true, rows: null, next: '', busy: false, err: '' };
  let ask = 0;

  async function get(path, params) {
    const u = C.api + path + '?' + Object.keys(params).filter(k => params[k] !== '' && params[k] != null).map(k => k + '=' + encodeURIComponent(params[k])).join('&');
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 30000);
    try {
      const r = await fetch(u, { signal: stop.signal });
      if (!r.ok) throw new Error(r.status === 429 ? 'busy' : 'server');
      return await r.json();
    } finally { clearTimeout(t); }
  }
  const why = e => navigator.onLine === false ? 'Нет интернета. Расписание загружается только через интернет.' : e && e.message === 'busy' ? 'Сейчас слишком много запросов. Подождите минуту и нажмите ещё раз.' : 'Служба расписаний не ответила. Попробуйте ещё раз через минуту или откройте сайт перевозчика.';

  /* ---------- выбор места ---------- */
  const norm = s => String(s).toLowerCase().replace(/\u0451/g, '\u0435').replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue');
  function cityHits(q) {
    const n = norm(q.trim()); if (n.length < 2) return [];
    return CITIES.filter(c => c.st && [c.ru, c.uk, c.de].some(x => norm(x).startsWith(n))).slice(0, 4).map(station);
  }
  async function placeHits(q) {
    const h = home() || {}, r = await get('/v1/geocode', { text: q, language: 'de', place: h.lat ? h.lat + ',' + h.lon : '', placeBias: h.lat ? 2 : '' });
    const seen = {};
    return r.filter(x => !x.country || /^(DE|LU|FR|BE|NL|CH|AT|PL|CZ|DK|UA)$/.test(x.country)).map(x => {
      const town = ((x.areas || []).find(a => a.default) || {}).name || '';
      return { name: x.name.trim(), sub: [x.type === 'STOP' ? 'остановка' : x.type === 'ADDRESS' ? 'адрес' : 'место', x.zip, x.name.includes(town) ? '' : town].filter(Boolean).join(', '), town: x.name.includes(town) ? '' : town, lat: x.lat, lon: x.lon, id: x.type === 'STOP' ? x.id : '' };
    }).filter(x => { const k = x.name + x.sub; return seen[k] ? false : (seen[k] = 1); }).slice(0, 7);
  }
  function pickPlace(title, done, recent) {
    UI.modal({
      title,
      body: `<label class="field"><span>Город, остановка или адрес</span><input id="tp-q" autocomplete="off" placeholder="например, Гамбург или Porta Nigra"></label>
        <p class="small muted" style="margin:0 0 .5rem">Названия городов можно писать по-русски, улицы и остановки — по-немецки, как на табличке.</p><div class="list" id="tp-list"></div>`,
      onMount(el, close) {
        const inp = el.querySelector('#tp-q'), box = el.querySelector('#tp-list'); let hits = [], timer = 0, n = 0;
        const draw = (list, tail) => { hits = list; box.innerHTML = list.map((p, i) => `<button class="item" data-i="${i}"><span class="badge-ico">${ico(p.city ? 'train-front' : p.id ? 'bus' : 'map-pin')}</span><span class="body"><b>${esc(p.name)}</b><span>${esc(p.sub || '')}</span></span></button>`).join('') + (tail || ''); };
        const start = () => draw((recent || []).slice(0, 5));
        start(); setTimeout(() => inp.focus(), 250);
        inp.oninput = () => {
          clearTimeout(timer); const q = inp.value.trim(), my = ++n, local = cityHits(q);
          if (q.length < 2) { start(); return; }
          draw(local, q.length > 2 && C.on ? '<p class="muted small">Ищу…</p>' : '');
          if (q.length < 3 || !C.on) return;
          timer = setTimeout(async () => {
            try { const more = await placeHits(q); if (my !== n) return; draw(local.concat(more.filter(m => !local.some(l => l.name === m.name))), local.length + more.length ? '' : '<p class="muted">Ничего не нашлось. Проверьте, как пишется название по-немецки.</p>'); }
            catch (e) { if (my === n) draw(local, `<p class="muted">${why(e)}</p>`); }
          }, 600);
        };
        box.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { close(); done(hits[b.dataset.i]); } };
      },
    });
  }
  const recents = () => (Store.s.tripPlaces = Store.s.tripPlaces || []);
  const remember = p => { if (!p) return; Store.s.tripPlaces = [p].concat(recents().filter(x => x.name !== p.name || x.sub !== p.sub)).slice(0, 6); Store.save(); };
  const at = p => p.lat + ',' + p.lon;
  const full = p => p.name + (p.town ? ', ' + p.town : '');

  /* ---------- поиск маршрута ---------- */
  function setNow() { const n = Date.now() + 10 * 6e4; st.date = ymd(n); st.time = hm(n); }
  const query = (kind, page) => ({
    fromPlace: at(st.from), toPlace: at(st.to), time: berlin(st.date, st.time).toISOString(), arriveBy: st.arrive ? 'true' : '', numItineraries: 4,
    minTransferTime: st.calm ? 15 : '', detailedTransfers: 'false', detailedLegs: 'false', pageCursor: page || '',
    transitModes: (kind === 'local' ? LOCAL : kind === 'bus' ? TRAIN.concat(LOCAL, ['COACH']) : TRAIN.concat(LOCAL)).join(','),
  });
  const rides = it => it.legs.filter(l => l.mode !== 'WALK');
  /** Едет ли весь путь по Deutschlandticket: только местный транспорт, не FlixTrain и не междугородний автобус. */
  const flat = it => rides(it).every(l => LOCAL.includes(l.mode) && !/flix/i.test(l.agencyName || '') && !/^FLX/i.test(l.displayName || ''));
  /** Короткий путь по самому вокзалу (до 5 минут) не показываем: время поездки — от отправления до прибытия поезда. */
  function trim(it) {
    const L = it.legs, small = l => l.w && Date.parse(l.e) - Date.parse(l.s) <= 3e5;
    if (L.length > 1 && small(L[0])) { L.shift(); it.s = L[0].s; }
    if (L.length > 1 && small(L[L.length - 1])) { L.pop(); it.e = L[L.length - 1].e; }
    return it;
  }
  /** Земля остановки — две первые цифры её номера; «?» — не Германия или номера нет. */
  const landOf = p => (String(p.stopId || '').match(/(?:^|_)de:(\d\d)/) || [])[1] || '?';
  const lands = l => [...new Set([l.from].concat(l.intermediateStops || [], [l.to]).map(landOf))];
  function km(it) { const R = rides(it), a = R[0].from, b = R[R.length - 1].to, x = (a.lon - b.lon) * 71.5, y = (a.lat - b.lat) * 111.2; return Math.round(Math.hypot(x, y)); }
  const clean = d => (d.itineraries || []).filter(it => rides(it).length).map(it => trim({
    s: it.startTime, e: it.endTime, n: Math.max(0, rides(it).length - 1), flat: flat(it), km: km(it),
    legs: it.legs.map(l => ({ ls: l.mode === 'WALK' ? undefined : lands(l), w: l.mode === 'WALK' ? 1 : 0, m: l.mode, name: String(l.displayName || l.routeShortName || '').replace(/\s*\(\d+\)$/, ''), no: ((l.displayName || '').match(/\((\d+)\)$/) || [])[1] || '', head: l.headsign || '', ag: l.agencyName || '', s: l.startTime, e: l.endTime, ps: l.scheduledStartTime, pe: l.scheduledEndTime,
      a: l.mode === 'WALK' ? undefined : [l.from.lat, l.from.lon], b: l.mode === 'WALK' ? undefined : [l.to.lat, l.to.lon], f: l.from.name, ft: l.from.track || '', t: l.to.name, tt: l.to.track || '', x: l.cancelled ? 1 : 0 })),
  }));
  async function find(page, side) {
    if (!st.from || !st.to) { UI.toast('Выберите, откуда и куда ехать', 'map-pin'); return; }
    if (at(st.from) === at(st.to)) { UI.toast('Откуда и куда — одно и то же место', 'circle-alert'); return; }
    if (st.busy) return;
    if (!page && berlin(st.date, st.time) < Date.now() - 36e5 * 2) { UI.toast('Это время уже прошло. Проверьте дату и время.', 'clock'); return; }
    const my = ++ask; st.busy = true; st.err = ''; if (!page) { st.res = null; st.cheap = null; st.open = -1; remember(st.to); remember(st.from); } draw();
    try {
      const d = await get('/v5/plan', query(st.kind, page)); if (my !== ask) return;
      const list = clean(d);
      if (!page) st.res = { list, prev: d.previousPageCursor, next: d.nextPageCursor };
      else {
        const have = new Set(st.res.list.map(i => i.s + i.e + i.n)), add = list.filter(i => !have.has(i.s + i.e + i.n));
        const open = st.open >= 0 ? st.res.list[st.open] : null;
        st.res.list = st.res.list.concat(add).sort((a, b) => a.s < b.s ? -1 : a.s > b.s ? 1 : a.e < b.e ? -1 : 1);
        st.open = open ? st.res.list.indexOf(open) : -1;
        if (side === 'prev') st.res.prev = d.previousPageCursor; else st.res.next = d.nextPageCursor;
        if (!add.length) UI.toast('Других поездок не нашлось', 'info');
      }
    } catch (e) { if (my !== ask) return; st.err = why(e); }
    st.busy = false; draw();
    if (!page) { const r = document.getElementById('trip-res'); if (r) r.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  }
  async function findCheap() {
    if (st.busy) return; st.busy = true; const my = ++ask; draw();
    try { const d = await get('/v5/plan', query('local')); if (my !== ask) return; const l = clean(d).filter(i => i.flat).sort((a, b) => (Date.parse(a.e) - Date.parse(a.s)) - (Date.parse(b.e) - Date.parse(b.s))); st.cheap = l[0] || 'none'; }
    catch (e) { if (my !== ask) return; UI.toast(why(e), 'circle-alert'); }
    st.busy = false; draw();
  }

  /* ---------- вид ---------- */
  const legIcon = m => m === 'WALK' ? 'footprints' : /BUS|COACH/.test(m) ? 'bus' : m === 'FERRY' ? 'sailboat' : 'train-front';
  const mins = i => Math.round((Date.parse(i.e) - Date.parse(i.s)) / 6e4);
  const pl = t => t ? `<span class="t-gl">платформа (Gleis/Steig) <b>${esc(t)}</b></span>` : '';
  const late = (now, plan) => { const d = Math.round((Date.parse(now) - Date.parse(plan)) / 6e4); return d > 0 ? ` <b class="t-late">+${d} мин</b>` : ''; };
  function legsHtml(it) {
    const L = it.legs; let h = '', prev = null;
    L.forEach((l, i) => {
      if (l.w) {
        if (i === 0 || i === L.length - 1) { const m = mins(l); h += `<li class="t-walk">${ico('footprints')}<div>Пешком ${dur(m)}${i === 0 ? ' до остановки <b>' + esc(l.t) + '</b>' : ' до места'}</div></li>`; }
        return;
      }
      if (prev) { const gap = Math.round((Date.parse(l.s) - Date.parse(prev.e)) / 6e4); h += `<li class="t-change ${gap < 8 ? 'warn' : ''}">${ico('repeat')}<div>Пересадка: ${dur(gap)}${prev.t !== l.f ? ', перейти на «' + esc(l.f) + '»' : ''}${gap < 8 ? '. <b>Времени мало</b>' : ''}</div></li>`; }
      h += `<li class="t-leg"><div class="t-name">${ico(legIcon(l.m))}<b class="t-line">${esc(l.name || 'поезд')}</b> <span lang="de">→ ${esc(l.head)}</span>${l.no ? ` <span class="muted">№ ${esc(l.no)}</span>` : ''}${l.x ? ' <b class="t-late">отменён</b>' : ''}</div>
        <div class="t-st"><span class="t-h"><b>${hm(l.s)}</b>${late(l.s, l.ps)}</span><span><b lang="de">${esc(l.f)}</b>${pl(l.ft)}</span></div>
        <div class="t-st"><span class="t-h"><b>${hm(l.e)}</b>${late(l.e, l.pe)}</span><span><b lang="de">${esc(l.t)}</b>${pl(l.tt)}</span></div>
        <div class="t-in">в пути ${dur(mins(l))}${l.ag ? ' · ' + esc(l.ag) : ''}</div></li>`;
      prev = l;
    });
    return `<ul class="t-legs">${h}</ul>`;
  }
  const P = window.TRIP_PRICE, who = () => (Store.s.tripWho = Store.s.tripWho || { n: 1, old: false, bc: '', dt: false });
  const eur = v => v.toLocaleString(uk ? 'uk-UA' : 'ru-RU', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  const people = n => n === 1 ? 'за одного' : n === 2 ? 'за двоих' : n === 3 ? 'за троих' : n === 4 ? 'за четверых' : 'за пятерых';
  const ticketWeb = id => { const T = window.TRAVEL || {}, x = (T.laender || []).concat(T.fares || []).find(x => x.id === (id === 'quer' ? 'quer_durchs_land' : id)); return x && x.web; };
  /** Цена поездки: главная строка, пояснение и куда вести по кнопке «Купить». */
  function priceOf(it) {
    const w = who(), p = P.price(it, w, it.flat), n = w.n, buy = { web: bahnUrl(it), site: 'bahn.de' }, day = id => ({ web: ticketWeb(id) || buy.web, site: ticketWeb(id) ? new URL(ticketWeb(id)).hostname.replace('www.', '') : 'bahn.de' });
    if (p.kind === 'free') return { main: '0 €', sub: 'по Deutschlandticket, доплаты нет', good: 1 };
    if (p.kind === 'exact') return Object.assign({ main: eur(p.eur), sub: `${people(n)}: ${p.name}, на весь день`, good: 1,
      more: ['Твёрдая цена в интернете и автомате, в кассе бывает дороже. Если в билете есть строка для имён, впишите всех, кто едет.', p.near ? 'На короткое расстояние обычный билет может стоить меньше: сравните на bahn.de.' : '', p.city ? 'Этот билет — для поездов. За городской автобус или трамвай может понадобиться отдельный билет.' : '', p.later ? `Если выехать в 9:00 или позже, хватит ${p.later.name}: ${eur(p.later.eur)}.` : ''] }, day(p.id));
    if (p.kind === 'later') return Object.assign({ main: 'после 9:00 — ' + eur(p.eur), sub: `${people(n)}: ${p.name}`, more: ['В будни дневной билет действует только с 9 утра. Выберите поездку позже или посмотрите цену обычного билета на bahn.de.'] }, buy);
    if (p.kind === 'from') return Object.assign({ main: `${p.about ? 'примерно от' : 'от'} ${eur(Math.round(p.from * 100) / 100)}`, sub: `${people(n)}: самая низкая цена DB${w.old ? ' для 65+' : ''}, точную покажет bahn.de`, more: ['На поезда ICE и IC цена меняется каждый день и зависит от свободных мест. Ближе к поездке она обычно выше самой низкой.'] }, buy);
    if (p.kind === 'flix') return { main: p.from ? 'от ' + eur(p.from) : 'цена на сайте', sub: p.bus ? 'автобус: билет продаёт перевозчик' : `${people(n)}: самая низкая цена FlixTrain`, web: p.bus ? 'https://www.flixbus.de' : 'https://www.flixtrain.de', site: p.bus ? 'flixbus.de' : 'flixtrain.de', more: ['Цена зависит от дня и спроса. Точную увидите на сайте.'] };
    if (p.kind === 'city') { const c = CITIES.find(c => c.id === (st.from || {}).city) || CITIES.find(c => c.id === window.PLACE_ID); return { main: 'местный билет', sub: 'цену покажет сайт или автомат перевозчика', web: c && c.tr && c.tr[1] || buy.web, site: c && c.tr && c.tr[1] ? c.tr[0] : 'bahn.de' }; }
    return Object.assign({ main: 'цена на сайте', sub: 'в этой поездке могут понадобиться разные билеты' }, buy);
  }
  const priceHtml = (it, open) => { const p = priceOf(it); return `<div class="trip-price"><span class="tp-sum ${p.good ? 'good' : ''}"><b>${p.main}</b><small>${esc(p.sub)}</small></span>${p.web ? `<a class="btn" href="${esc(p.web)}" target="_blank" rel="noopener">${ico('ticket')}Купить</a>` : ''}</div>${open ? (p.more || []).filter(Boolean).map(x => `<p class="tp-more">${esc(x)}</p>`).join('') + (p.web ? `<p class="tp-more">Кнопка «Купить» откроет ${esc(p.site)}. Оплата проходит там, приложение не видит данные карты.</p>` : '') : ''}`; };
  function whoHtml() {
    const w = who(), sum = [people(w.n)].concat(w.old ? '65+' : [], w.bc ? 'BahnCard ' + w.bc : [], w.dt ? 'Deutschlandticket' : []).join(' · ');
    return `<details class="tw-d trip-who" ${st.who ? 'open' : ''}><summary><span><b>Кто едет и скидки</b><small>${sum}</small></span><i class="pm" aria-hidden="true"></i></summary><div class="in">
      <div class="trip-when"><label class="field"><span>Сколько человек</span><select data-t="n">${[1, 2, 3, 4, 5].map(n => `<option ${w.n === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="field"><span>BahnCard</span><select data-t="bc">${[['', 'нет'], ['25', 'BahnCard 25'], ['50', 'BahnCard 50']].map(o => `<option value="${o[0]}" ${w.bc === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label></div>
      <label class="trip-calm"><input type="checkbox" data-t="old" ${w.old ? 'checked' : ''}><span>Всем, кто едет, 65 лет или больше</span></label>
      <label class="trip-calm"><input type="checkbox" data-t="dt" ${w.dt ? 'checked' : ''}><span>У всех есть Deutschlandticket</span></label><button class="btn ghost" data-go="trip/cards">${ico('ticket')}Как оформить скидку</button></div></details>`;
  }
  function itHtml(it, i, best) {
    const open = st.open === i, tags = [];
    if (it.legs.some(l => l.x)) tags.push('<span class="chip bad">есть отмена</span>');
    if (best.fast === it) tags.push('<span class="chip">самый быстрый</span>');
    if (best.few === it) tags.push('<span class="chip">меньше пересадок</span>');
    if (it.flat) tags.push('<span class="chip good">подходит Deutschlandticket</span>');
    const nextDay = ymd(it.e) !== ymd(it.s);
    return `<div class="card trip-it ${open ? 'open' : ''}"><button class="trip-head" data-act="open" data-i="${i}" aria-expanded="${open}"><span class="trip-time">${hm(it.s)} – ${hm(it.e)}</span>${ico(open ? 'chevron-down' : 'chevron-right')}
      <span class="trip-sub"><i>${dayText(it.s)}${nextDay ? ' → ' + dayText(it.e) : ''}</i><i>${dur(mins(it))}</i><i>${changes(it.n)}</i></span></button>
      <div class="trip-lines">${it.legs.filter(l => !l.w).map(l => `<span class="t-line">${esc(l.name || 'поезд')}</span>`).join('<i>›</i>')}</div>
      ${tags.length ? `<div class="row trip-tags">${tags.join('')}</div>` : ''}
      ${priceHtml(it, open)}
      ${open ? legsHtml(it) + `<div class="row"><button class="btn soft" data-act="keep" data-i="${i}">${ico('star')}Сохранить поездку</button><button class="btn soft" data-act="share" data-i="${i}">${ico('share-2')}Отправить близким</button></div>` : ''}</div>`;
  }
  // Ссылка на поиск билета у Deutsche Bahn. Её формат DB не описывает: если он изменится, править только здесь
  let STN;
  function nearest(lat, lon) {
    if (!STN) STN = (window.STATIONS || '').split('|').map(x => x.split(';')).map(x => ({ id: '80' + x[0], lat: x[1] / 1e4, lon: x[2] / 1e4, name: x[3] }));
    let best = null, d = 0.6;
    STN.forEach(x => { const k = Math.hypot((x.lon - lon) * 71.5, (x.lat - lat) * 111.2); if (k < d) { d = k; best = x; } });
    return best;
  }
  function bahnUrl(it, best) {
    if (!st.from || !st.to) return 'https://www.bahn.de';
    const w = who(), rail = it ? it.legs.filter(l => !l.w && P.RAIL.includes(l.m)) : [], A = rail.length ? nearest(...rail[0].a) : nearest(st.from.lat, st.from.lon), B = rail.length ? nearest(...rail[rail.length - 1].b) : nearest(st.to.lat, st.to.lon);
    const e = encodeURIComponent, when = `${it ? ymd(it.s) : st.date}T${it ? hm(it.s) : st.time}:00`;
    if (!A || !B || A.id === B.id) return `https://www.bahn.de/buchung/start#?SO=${e(full(st.from))}&ZO=${e(full(st.to))}&HD=${when}&HZA=D`;
    const sid = x => e(`A=1@O=${x.name}@L=${x.id}@`), disc = w.bc === '25' ? '17:KLASSE_2' : w.bc === '50' ? '23:KLASSE_2' : '16:KLASSENLOS';
    return `https://www.bahn.de/buchung/fahrplan/suche#sts=true&so=${e(A.name)}&zo=${e(B.name)}&kl=2&r=${w.old ? 12 : 13}:${disc}:${w.n}&soid=${sid(A)}&zoid=${sid(B)}&sot=ST&zot=ST&soei=${A.id}&zoei=${B.id}&hd=${when}&hza=${st.arrive && !it ? 'A' : 'D'}&hz=%5B%5D&ar=false&s=false&d=false&fm=false&bp=${!!best}&dlt=false&nfv=false&dltv=${!!w.dt}`;
  }

  function resultsHtml() {
    if (st.busy && !st.res) return `<div class="card tw-busy">${pic('tram', 's')}<p>Ищу поезда и автобусы… Обычно это несколько секунд.</p></div>`;
    if (st.err && !st.res) return `<div class="note red">${ico('circle-alert')}<div>${st.err}</div></div><a class="btn soft" href="${esc(bahnUrl())}" target="_blank" rel="noopener">${ico('external-link')}Открыть bahn.de</a>`;
    if (!st.res) return '';
    const l = st.res.list;
    if (!l.length) return `<div class="note">${ico('info')}<div>На это время ничего не нашлось.${st.kind === 'local' ? ' Попробуйте выехать утром или выберите «Все поезда».' : ' Попробуйте другое время или место рядом.'}</div></div>`;
    const by = f => l.filter(i => i.legs.every(x => !x.x)).slice().sort(f)[0], best = { fast: by((a, b) => mins(a) - mins(b)), few: by((a, b) => a.n - b.n || mins(a) - mins(b)) };
    if (best.few === best.fast || l.every(i => i.n === l[0].n)) best.few = null;
    const ch = st.cheap, fast = best.fast;
    const cheapHtml = st.kind === 'local' ? '' : ch === 'none' ? `<p>Только местными поездами в это время доехать не получится. Попробуйте выехать рано утром.</p>`
      : ch ? `<p>Только местными поездами: <b>${dayText(ch.s)}, ${hm(ch.s)} – ${hm(ch.e)}</b>, ${dur(mins(ch))}, ${changes(ch.n)}.${fast && mins(ch) > mins(fast) ? ` Это дольше на ${dur(mins(ch) - mins(fast))}, зато с Deutschlandticket платить больше ничего не нужно.` : ''}</p><button class="btn soft" data-act="local">${ico('train-front')}Показать эти поездки</button>`
        : l.some(i => i.flat) ? '' : `<p>Есть Deutschlandticket? Посмотрите, можно ли доехать только местными поездами — без отдельного билета.</p><button class="btn soft" data-act="cheap" ${st.busy ? 'disabled' : ''}>${ico('ticket')}Найти путь по Deutschlandticket</button>`;
    return `<button class="btn ghost trip-more" data-act="prev" ${st.busy ? 'disabled' : ''}>${ico('arrow-left')}Раньше</button>
      ${l.map((it, i) => itHtml(it, i, best)).join('')}
      <button class="btn ghost trip-more" data-act="next" ${st.busy ? 'disabled' : ''}>Позже${ico('arrow-right')}</button>${st.err ? `<p class="muted">${st.err}</p>` : ''}
      <div class="card"><h2>Как заплатить меньше</h2>${cheapHtml}${ch && ch !== 'none' ? priceHtml(ch, true) : ''}${landHtml()}${whenHtml()}
        <div class="row"><a class="btn soft" href="${esc(bahnUrl(null, st.date > ymd(Date.now())))}" target="_blank" rel="noopener">${ico('piggy-bank')}Самый дешёвый поезд дня</a><button class="btn ghost" data-go="trip/save">${ico('lightbulb')}Все способы сэкономить</button></div>
        <p class="tw-src">«От» — самая низкая цена, а не цена этого поезда. Цены проверены 25 декабря 2026, 2-й класс. Если поля на bahn.de не заполнились, впишите города сами.</p></div>`;
  }
  /** Земельный билет, если обе точки — города одной земли. */
  function landHtml() {
    const a = CITIES.find(c => c.id === (st.from || {}).city), b = CITIES.find(c => c.id === (st.to || {}).city), T = window.TRAVEL; if (!a || !b || !T) return '';
    const t = (T.laender || []).find(x => { const k = x.id.split('-'); return k.includes(a.land) && k.includes(b.land); });
    return t ? `<p><b>${esc(t.t)}</b>${t.p ? ' — ' + esc(t.p) : ''}. ${esc(t.x)}</p>` : '';
  }
  /** Подсказка о дне и времени: когда поезда полнее и билеты дороже. */
  function whenHtml() {
    const d = new Date(st.date + 'T12:00:00Z').getUTCDay(), h = Number(st.time.slice(0, 2)), days = Math.round((berlin(st.date, '12:00') - Date.now()) / 864e5), out = [];
    if (d === 5 || d === 0) out.push('В пятницу и воскресенье поезда самые полные, а билеты обычно дороже. Если можете, поезжайте во вторник, среду или четверг.');
    else if (d === 1 && h < 10) out.push('В понедельник утром много пассажиров. После 10 часов обычно спокойнее.');
    else if (d > 0 && d < 6 && ((h >= 6 && h < 9) || (h >= 16 && h < 19))) out.push('В это время многие едут на работу или с работы. С 10 до 15 часов обычно свободнее.');
    // Last Minute: в субботу и воскресенье продают билеты на следующую неделю (акция DB до 12.12.2027)
    const add = (d0, n) => new Date(Date.parse(d0 + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10), sat = add(st.date, -((d + 6) % 7) - 2), sun = add(sat, 1), now = ymd(Date.now());
    const last = st.kind !== 'local' && now <= sun && st.date <= '2027-12-12';
    if (last && days < 15) out.push(`Выходные перед поездкой, <b>${dayText(sat + 'T12:00:00Z')} и ${dayText(sun + 'T12:00:00Z')}</b>: на bahn.de продают билеты Last Minute от 6,99 €. Их немного, поэтому смотрите с утра.`);
    else if (days < 7 && st.kind !== 'local') out.push('До поездки меньше недели: дешёвых билетов Sparpreis может уже не быть. В следующий раз покупайте заранее.');
    return out.map(x => `<p>${x}</p>`).join('');
  }

  const TABS = [['', 'Маршрут', 'route'], ['board', 'Табло', 'clock'], ['save', 'Дешевле', 'piggy-bank'], ['help', 'Помощь', 'life-buoy']];
  const tabs = p => `<div class="trip-tabs">${TABS.map(t => `<button data-go="trip${t[0] ? '/' + t[0] : ''}" class="${p === t[0] || (p === 'cards' && t[0] === 'save') ? 'on' : ''}">${ico(t[2])}<span>${t[1]}</span></button>`).join('')}</div>`;
  const srcLine = `<p class="tw-src">Расписание: <a href="${esc(C.sources || '')}" target="_blank" rel="noopener">Transitous и перевозчики</a>, карта: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>. Откуда и куда вы едете, отправляется в эту службу, имя и другие данные — нет. Перед выездом сверьтесь с табло на вокзале.</p>`;
  const spot = (k, label, p) => `<button class="trip-spot" data-act="spot" data-k="${k}"><small>${label}</small><b>${p ? esc(full(p)) : 'Нажмите, чтобы выбрать'}</b></button>`;

  function savedHtml() {
    const l = (Store.s.trips || []).filter(t => Date.parse(t.it.e) > Date.now() - 864e5); if (!l.length) return '';
    return `<div class="tw-list"><h2>Мои поездки</h2>${l.map(t => row(`${esc(t.from)} → ${esc(t.to)}`, `${legsHtml(t.it)}<p>Сохранено на устройстве, видно и без интернета. Опоздания и смену платформы смотрите на вокзале.</p><button class="btn ghost" data-act="drop" data-id="${esc(t.id)}">${ico('trash-2')}Удалить</button>`, { k: 'train', g: 'y', p: `${dayText(t.it.s)}, ${hm(t.it.s)} – ${hm(t.it.e)}` })).join('')}</div>`;
  }
  function routeHtml() {
    const seg = (k, opts) => `<div class="seg" style="--seg:${opts.length > 2 ? 9 : 6.6}rem">${opts.map(o => `<button data-act="set" data-k="${k}" data-v="${o[0]}" class="${String(st[k]) === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`;
    return `<div class="card trip-form"><div class="trip-ends"><div>${spot('from', 'Откуда', st.from)}${spot('to', 'Куда', st.to)}</div><button class="btn ghost icon" data-act="swap" aria-label="Поменять местами">${ico('arrow-up-down')}</button></div>
        ${seg('arrive', [['false', 'Выехать'], ['true', 'Приехать к']])}
        <div class="trip-when"><label class="field"><span>День</span><input type="date" data-t="date" value="${st.date}" min="${ymd(Date.now())}"></label><label class="field"><span>Время</span><input type="time" data-t="time" value="${st.time}"></label></div>
        ${seg('kind', [['all', 'Все поезда'], ['local', 'По Deutschlandticket'], ['bus', 'И дальние автобусы']])}
        <label class="trip-calm"><input type="checkbox" data-t="calm" ${st.calm ? 'checked' : ''}><span>Спокойные пересадки: не меньше 15 минут</span></label>
        ${whoHtml()}
        <button class="btn trip-go" data-act="find" ${st.busy ? 'disabled' : ''}>${ico('search')}${st.busy ? 'Ищу…' : 'Найти'}</button></div>
      <div id="trip-res" class="stack">${resultsHtml()}</div>${savedHtml()}`;
  }

  /* ---------- табло ---------- */
  async function board(more) {
    if (!bd.stop) return; if (bd.busy) return; bd.busy = true; bd.err = ''; if (!more) bd.rows = null; draw();
    try {
      const q = { n: 20, language: 'de', pageCursor: more ? bd.next : '', mode: bd.rail ? RAIL.join(',') : '' };
      if (bd.stop.id) q.stopId = bd.stop.id; else { q.center = at(bd.stop); q.radius = 200; }
      if (!more) q.time = new Date().toISOString();
      const d = await get('/v5/stoptimes', q);
      const rows = (d.stopTimes || []).map(s => ({ t: s.place.departure, p: s.place.scheduledDeparture, tr: s.place.track || '', n: String(s.displayName || s.routeShortName || '').replace(/\s*\(\d+\)$/, ''), h: s.headsign || '', m: s.mode, x: s.cancelled || s.tripCancelled ? 1 : 0, rt: s.realTime })).filter(r => r.t);
      bd.rows = more ? (bd.rows || []).concat(rows) : rows; bd.next = d.nextPageCursor || ''; bd.at = Date.now();
    } catch (e) { bd.err = why(e); }
    bd.busy = false; draw();
  }
  function boardHtml() {
    const r = bd.rows; let day = ymd(Date.now());
    return `<div class="card trip-form"><div class="trip-ends"><div>${spot('stop', 'Вокзал или остановка', bd.stop)}</div></div>
        <div class="seg" style="--seg:6.6rem"><button data-act="rail" data-v="1" class="${bd.rail ? 'on' : ''}">Поезда</button><button data-act="rail" data-v="" class="${bd.rail ? '' : 'on'}">Весь транспорт</button></div>
        <button class="btn trip-go" data-act="board" ${bd.busy ? 'disabled' : ''}>${ico('refresh-cw')}${bd.busy ? 'Загружаю…' : r ? 'Обновить' : 'Показать расписание'}</button></div>
      ${bd.err ? `<div class="note red">${ico('circle-alert')}<div>${bd.err}</div></div>` : ''}
      ${r ? `<div class="card tw-dep"><h2>Отправление</h2>${r.length ? `<ul class="t-board">${r.map(x => { const d = ymd(x.t), head = d !== day ? `<li class="t-day">${dayText(x.t)}</li>` : ''; day = d; return head + `<li class="${x.x ? 'off' : ''}"><b class="t-at">${hm(x.p || x.t)}${x.x ? '' : late(x.t, x.p || x.t)}</b><span class="t-line">${esc(x.n)}</span><span class="t-to" lang="de">${esc(x.h)}</span>${x.x ? '<b class="t-late">отменён</b>' : x.tr ? `<span class="t-pl">Gleis/Steig <b>${esc(x.tr)}</b></span>` : ''}</li>`; }).join('')}</ul><button class="btn ghost trip-more" data-act="boardmore" ${bd.busy ? 'disabled' : ''}>Показать ещё${ico('arrow-right')}</button>` : `<p>Ближайших отправлений не нашлось.${bd.rail ? ' Возможно, здесь ходят только автобусы — нажмите «Весь транспорт».' : ''}</p>`}
        <p class="tp-more">Опоздания показаны не для всех перевозчиков: если их нет, это ещё не значит, что поезд идёт вовремя.</p></div>` : ''}`;
  }

  /* ---------- советы ---------- */
  /* настоящее фото карты; автор и лицензия — под снимком */
  const photoHtml = ids => (ids || []).map(id => { const f = (window.CARD_PHOTOS || {})[id]; return f ? `<figure class="card-ph"><img src="img/cards/${esc(id)}.jpg" alt="${esc(f[uk ? 1 : 0])}" loading="lazy"><figcaption><b>${esc(f[uk ? 1 : 0])}</b><small>Источник: <a href="${esc(f[4])}" target="_blank" rel="noopener">${esc(f[2])}, ${esc(f[3])}</a></small></figcaption></figure>` : ''; }).join('');
  const tip = x => row(esc(x.t), `<p>${esc(x.x)}</p>${photoHtml(x.ph)}<div class="row">${UI.contactButtons({ phone: x.tel, web: x.web }, false)}</div>`, { p: x.p && esc(x.p) });
  const block = (title, list) => list && list.length ? `<div class="tw-list"><h2>${title}</h2>${list.map(tip).join('')}</div>` : '';
  function saveHtml() {
    const T = window.TRAVEL || {}, c = CITIES.find(x => x.id === window.PLACE_ID) || {}, mine = (T.laender || []).filter(x => x.id.split('-').includes(c.land)), rest = (T.laender || []).filter(x => !mine.includes(x));
    return nav([['trip/cards', 'Как оформить скидку', 'bahn', 'y', 'Deutschlandticket, BahnCard, проездные для пожилых — по шагам']]) + tipsHtml(T.tips || []) + block('Билеты и скидки', T.fares) + block('Билет вашей земли на день', mine) + block('Билеты других земель', rest) + cityHtml();
  }
  const TG = [['cheap', 'Купить дешевле', 'money', 's'], ['family', 'С внуками и друзьями', 'people', 'y'], ['calm', 'Ехать спокойнее', 'clock', 's'], ['buy', 'Где и как купить билет', 'machine', 'y'], ['dt', 'Советы про Deutschlandticket', 'tram', 's'], ['bus', 'Дальний автобус', 'bus', 'y']];
  const tipsHtml = l => `<div class="tw-list"><h2>Простые советы</h2>${TG.map(([k, t, d, g]) => row(t, l.filter(x => x.g === k).map(tip).join(''), { k: d, g, cls: 'nest' })).join('')}</div>`;
  function cityHtml() {
    const l = CITIES.filter(c => c.tr).sort((a, b) => cityName(a).localeCompare(cityName(b), uk ? 'uk' : 'ru'));
    return `<div class="card"><h2>Автобусы и трамваи по городам</h2><p>Расписание любой остановки есть на вкладке «Табло». Здесь — сайты перевозчиков: билеты, цены, изменения.</p><div class="list">${l.map(c => `<div class="item trip-city"><span class="body"><b>${esc(cityName(c))}</b><span>${esc(c.tr[0])}</span></span><button class="btn soft" data-act="citystop" data-id="${c.id}" aria-label="Табло">${ico('clock')}Табло</button>${c.tr[1] ? `<a class="btn ghost" href="${esc(c.tr[1])}" target="_blank" rel="noopener">${ico('globe')}Сайт</a>` : ''}</div>`).join('')}</div></div>`;
  }
  /* ---------- как оформить карты и проездные ---------- */
  const CG = [['dticket', 'Проездной по всей Германии', 'Deutschlandticket: автобус, трамвай, метро и местные поезда', 'chip', 's'], ['social', 'У меня пособие или маленький доход', 'проездной дешевле с Grundsicherung и другими пособиями', 'money', 'y'], ['senior', 'Мне больше 60 или 65 лет', 'проездные для пожилых в вашей земле и городе', 'old', 's'], ['bahncard', 'Я езжу на дальних поездах', 'BahnCard: скидка 25 или 50 % на билеты', 'train', 'y'], ['disability', 'У меня инвалидность', 'удостоверение и бесплатный проезд', 'chair', 's']];
  const list = l => `<ul class="trip-docs">${l.map(d => `<li>${esc(d)}</li>`).join('')}</ul>`;
  /* сценка шага из данных → рисунок и поле */
  const STEP = { desk: ['desk', 's'], station: ['desk', 'y'], amt: ['amt', 'y'], ask: ['talk', 's'], docs: ['docs', 's'], bank: ['chip', 'y'], proof: ['docs', 'y'], photo: ['photo', 'y'], form: ['form', 's'], online: ['laptop', 'y'], send: ['letters', 's'], arrive: ['letters', 'n'], chip: ['chip', 's'], phone: ['smart', 's'], call: ['phone', 'y'], talk: ['talk', 'y'], nophone: ['nophone', 's'], first: ['cal1', 's'], tenth: ['cal10', 'y'], cancel: ['cancel', 's'], pay: ['money', 'y'], save: ['money', 's'], ride: ['tram', 's'], check: ['check', 'y'], pass: ['pass', 's'], doctor: ['stetho', 's'], stamp: ['stamp', 's'], together: ['people', 'y'], wait: ['clock', 's'], think: ['talk', 'y'], lost: ['cancel', 'y'], machine: ['machine', 's'], licence: ['car', 's'], fake: ['fake', 'y'] };
  const stepPic = k => pic(...(STEP[k] || STEP.form));
  /* рисунок самой карты: на строке и на «билете» */
  const CARD = { 'dticket-dticket-chipkarte': ['chip', 's'], 'dticket-dticket-online': ['smart', 'y'], 'dticket-dticket-pruefen': ['check', 's'], 'dticket-dticket-kuendigen': ['cancel', 'y'], 'bahncard-bahncard_probe': ['bahn', 's'] };
  const cardPic = x => CARD[x.id] || (/bahncard/.test(x.id) ? ['bahn', 'y'] : /merkzeichen_b/.test(x.id) ? ['people', 'y'] : /wertmarke/.test(x.id) ? ['stamp', 's'] : /^disability/.test(x.id) ? ['pass', 's'] : /fuehrerschein/.test(x.id) ? ['car', 's'] : ['tram', 's']);
  /** Цена на билете: сумма (или «Бесплатно» — первое длинное слово) крупно, остальное строкой ниже. */
  const priceBig = p => { const m = String(p).match(/^(.*?€|\S{9,})\s*(.*)$/); return m ? `<b class="price">${esc(m[1])}</b>${m[2] ? `<span>${esc(m[2])}</span>` : ''}` : `<b class="price mid">${esc(p)}</b>`; };
  const card = (x, one) => row(esc(x.t), `
      ${x.p ? `<div class="tkt">${pic(...cardPic(x))}<p>${priceBig(x.p)}${x.p2 ? `<span class="p2">${esc(x.p2)}</span>` : ''}</p></div>` : ''}${x.who ? `<p class="tw-lead">${esc(x.who)}</p>` : ''}${!x.p && x.p2 ? `<p><b>${esc(x.p2)}</b></p>` : ''}
      ${x.docs ? `<h3>Возьмите с собой</h3>${list(x.docs)}` : ''}
      ${x.steps ? `<h3>Что делать</h3><ol class="tw-steps">${x.steps.map((d, i) => `<li><b class="n">${i + 1}</b><p>${shy(esc(d))}</p>${stepPic((x.art || [])[i])}</li>`).join('')}</ol>` : ''}
      ${x.say ? `<div class="tw-say"><small>Немецкая фраза: покажите её</small><b lang="de">${esc(x.say[0])}</b><span>${esc(x.say[1])}</span><div class="row"><button class="btn accent" data-show="${esc(x.say[0])}" data-hint="${esc(x.say[1])}">${ico('expand')}Показать крупно</button><button class="btn ghost" data-say="${esc(x.say[0])}">${ico('volume-2')}Произнести</button></div></div>` : ''}
      ${x.warn ? `<div class="tw-warn">${ico('triangle-alert')}<div>${esc(x.warn)}</div></div>` : ''}
      ${photoHtml(x.ph)}
      ${x.end ? `<h3>Как отменить</h3><p>${esc(x.end)}</p>` : ''}
      ${x.more ? row('Ещё полезное', list(x.more), { cls: 'tw-plus' }) : ''}
      <div class="row tw-go">${UI.contactButtons({ phone: x.tel, web: x.web }, false)}</div>`, { attr: `data-card="${esc(x.id)}"${one ? ' open' : ''}`, cls: 'tc', p: x.p && esc(x.p), k: group === 'senior' || group === 'social' ? '' : cardPic(x)[0], g: cardPic(x)[1] });
  function cardsHtml() {
    const D = window.CARDS || {}, land = (CITIES.find(x => x.id === window.PLACE_ID) || {}).land, g = CG.find(x => x[0] === group);
    const foot = `<p class="tw-src">Проверено: ${esc(D.updated || '')}. Цены перед оформлением уточните у перевозчика.</p>`;
    if (!g) return `<h2 class="card-ask">Что вам подходит?</h2>${nav(CG.map(([k, t, d, a, f]) => ['trip/cards/' + k, t, a, f, d]))}${foot}`;
    const l = D[group] || [], mine = l.filter(x => !x.lands || x.lands.includes(land)), rest = l.filter(x => !mine.includes(x));
    return `<div class="tw-list">${group === 'senior' && mine.length ? '<h2>В вашей земле</h2>' : ''}${mine.map(x => card(x, mine.length === 1)).join('') || '<p>Для вашей земли отдельного проездного не нашлось. Спросите в транспортной компании вашего города.</p>'}</div>
      ${rest.length ? `<div class="tw-list">${row('Другие земли', rest.map(x => card(x)).join(''), { k: 'land', g: 's', cls: 'nest' })}</div>` : ''}<button class="btn ghost" data-go="trip/cards">${ico('arrow-left')}Другие скидки</button>${foot}`;
  }
  const helpHtml = () => block('Поезд опоздал, отменён, нужна помощь', (window.TRAVEL || {}).rights);

  let box = null, tab = '', group = '';
  function draw() {
    if (!box || !box.isConnected) return;
    const v = document.getElementById('view'), y = v.scrollTop, T = window.TRAVEL || {};
    const off = !C.on && (tab === '' || tab === 'board') ? `<div class="note">${ico('info')}<div>Поиск расписания в этой версии выключен. Откройте сайт перевозчика.</div></div><a class="btn" href="https://www.bahn.de" target="_blank" rel="noopener">${ico('external-link')}Открыть bahn.de</a>` : '';
    box.innerHTML = tabs(tab) + (off || (tab === 'board' ? boardHtml() : tab === 'save' ? saveHtml() : tab === 'help' ? helpHtml() : tab === 'cards' ? cardsHtml() : routeHtml())) + (tab === '' || tab === 'board' ? srcLine : tab === 'cards' ? '' : `<p class="tw-src">Проверено: ${esc(T.updated || '')}. Цены перед покупкой уточните на сайте перевозчика.</p>`);
    v.scrollTop = y;
  }
  const textOf = it => `${full(st.from)} → ${full(st.to)}\n${dayText(it.s)}, ${hm(it.s)} – ${hm(it.e)}, ${changes(it.n)}\n` + it.legs.filter(l => !l.w).map(l => `${hm(l.s)} ${l.f}${l.ft ? ' (Gleis ' + l.ft + ')' : ''} — ${l.name} → ${l.head}\n${hm(l.e)} ${l.t}${l.tt ? ' (Gleis ' + l.tt + ')' : ''}`).join('\n');

  App.views.trip = {
    title: p => /^cards\//.test(p) ? (CG.find(g => g[0] === p.slice(6)) || CG[0])[1] : p === 'board' ? 'Табло отправлений' : p === 'save' ? 'Как ехать дешевле' : p === 'help' ? 'Права пассажира' : p === 'cards' ? 'Как оформить скидку' : 'Поездка',
    back: p => /^cards\//.test(p) ? 'trip/cards' : p === 'cards' ? 'trip/save' : 'cat/town',
    render(el, p) {
      box = el; group = /^cards\//.test(p) ? p.slice(6) : ''; if (group) p = 'cards'; tab = TABS.some(t => t[0] === p) || p === 'cards' ? p : ''; el.classList.add('stack');
      if (!st.from) st.from = home(); if (!bd.stop) bd.stop = home(); if (!st.date || berlin(st.date, st.time) < Date.now() - 36e5) setNow();
      draw();
    },
    leave() { box = null; ask++; st.busy = false; },
    onInput(e) {
      const k = e.target.dataset.t; if (!k) return;
      if (['n', 'bc', 'old', 'dt'].includes(k)) { who()[k] = k === 'n' ? Number(e.target.value) : k === 'bc' ? e.target.value : e.target.checked; Store.save(); st.who = true; draw(); return; }
      if (k === 'calm') st.calm = e.target.checked; else if (e.target.value) st[k] = e.target.value;
    },
    actions: {
      spot(b) {
        const k = b.dataset.k;
        pickPlace(k === 'from' ? 'Откуда едем' : k === 'to' ? 'Куда едем' : 'Вокзал или остановка', p => { if (k === 'stop') { bd.stop = p; bd.rows = null; draw(); board(); } else { st[k] = p; st.res = null; st.cheap = null; draw(); } }, recents().concat(home() || []).filter((x, i, a) => a.findIndex(y => y.name === x.name) === i));
      },
      swap() { [st.from, st.to] = [st.to, st.from]; st.res = null; st.cheap = null; draw(); },
      set(b) { const v = b.dataset.v; st[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : v; st.res = null; st.cheap = null; draw(); },
      find() { find(); }, prev() { find(st.res.prev, 'prev'); }, next() { find(st.res.next, 'next'); },
      open(b) { const i = Number(b.dataset.i); st.open = st.open === i ? -1 : i; draw(); },
      cheap() { findCheap(); }, local() { st.kind = 'local'; find(); },
      keep(b) {
        const it = st.res.list[b.dataset.i], from = full(st.from), to = full(st.to), l = Store.s.trips = (Store.s.trips || []).filter(t => Date.parse(t.it.e) > Date.now() - 864e5);
        if (l.some(t => t.it.s === it.s && t.it.e === it.e && t.to === to)) { UI.toast('Эта поездка уже сохранена', 'check'); return; }
        const id = 't' + Date.now(); l.push({ id, from, to, it }); l.sort((a, b2) => a.it.s < b2.it.s ? -1 : 1);
        Store.upsert('events', { title: 'Поездка: ' + to, date: ymd(it.s), time: hm(it.s), place: from, note: textOf(it) });
        Store.save(); App.syncNotify && App.syncNotify(); UI.toast('Сохранено: поездка внизу экрана и в «Встречах»', 'check'); draw();
      },
      drop(b) { Store.s.trips = (Store.s.trips || []).filter(t => t.id !== b.dataset.id); Store.save(); draw(); },
      share(b) { UI.shareText(textOf(st.res.list[b.dataset.i])); },
      board() { board(); }, boardmore() { board(true); },
      rail(b) { bd.rail = !!b.dataset.v; board(); },
      citystop(b) { bd.stop = station(CITIES.find(c => c.id === b.dataset.id)); bd.rail = false; bd.rows = null; App.go('trip/board'); setTimeout(() => board(), 50); },
    },
  };
})();
