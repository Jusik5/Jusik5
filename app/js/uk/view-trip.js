/* Создано tools/build-uk.js — не править вручную. */
/* Поездка: маршрут на поезде и автобусе, табло остановки, как сэкономить. Данные — trip-config.js, советы — data-travel.js. */
(function () {
  const { ico, esc } = UI, { pic, row, nav, shy } = App.town;
  const C = window.TRIP_CONFIG || {}, CITIES = window.PLACES.cities;
  const TRAIN = ['HIGHSPEED_RAIL', 'LONG_DISTANCE', 'NIGHT_RAIL'], LOCAL = ['REGIONAL_RAIL', 'REGIONAL_FAST_RAIL', 'SUBURBAN', 'METRO', 'SUBWAY', 'TRAM', 'BUS', 'FERRY', 'FUNICULAR'];
  const RAIL = TRAIN.concat(['REGIONAL_RAIL', 'REGIONAL_FAST_RAIL', 'SUBURBAN']);
  const uk = window.LANG === 'uk';
  const cityName = c => uk ? c.uk : c.ru;
  const station = c => c && c.st ? { name: c.st[0], sub: cityName(c) + (/ Hbf$/.test(c.st[0]) ? ' — головний вокзал' : ' — вокзал'), lat: c.st[1], lon: c.st[2], city: c.id } : null;
  const home = () => station(CITIES.find(c => c.id === window.PLACE_ID));
  const tz = { timeZone: 'Europe/Berlin' };
  const hm = t => new Date(t).toLocaleTimeString('de-DE', Object.assign({ hour: '2-digit', minute: '2-digit' }, tz));
  const ymd = t => new Date(t).toLocaleDateString('sv-SE', tz);
  const dayText = t => new Date(t).toLocaleDateString(uk ? 'uk-UA' : 'uk-UA', Object.assign({ weekday: 'short', day: 'numeric', month: 'long' }, tz));
  /** Дата и время по Германии → момент времени (летнее и зимнее время учитывается). */
  const berlin = (d, t) => {
    const guess = Date.parse(d + 'T' + t + ':00Z'), shown = Date.parse(ymd(guess) + 'T' + hm(guess) + ':00Z');
    return new Date(guess - (shown - guess));
  };
  const dur = m => { const h = Math.floor(m / 60), r = m % 60; return (h ? h + ' год ' : '') + (r || !h ? r + ' хв' : ''); };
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
  const why = e => navigator.onLine === false ? 'Немає інтернету. Розклад завантажується лише через інтернет.' : e && e.message === 'busy' ? 'Зараз забагато запитів. Зачекайте хвилину й натисніть ще раз.' : 'Служба розкладів не відповіла. Спробуйте ще раз за хвилину або відкрийте сайт перевізника.';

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
      return { name: x.name.trim(), sub: [x.type === 'STOP' ? 'зупинка' : x.type === 'ADDRESS' ? 'адреса' : 'місце', x.zip, x.name.includes(town) ? '' : town].filter(Boolean).join(', '), town: x.name.includes(town) ? '' : town, lat: x.lat, lon: x.lon, id: x.type === 'STOP' ? x.id : '' };
    }).filter(x => { const k = x.name + x.sub; return seen[k] ? false : (seen[k] = 1); }).slice(0, 7);
  }
  function pickPlace(title, done, recent) {
    UI.modal({
      title,
      body: `<label class="field"><span>Місто, зупинка або адреса</span><input id="tp-q" autocomplete="off" placeholder="наприклад, Гамбург або Porta Nigra"></label>
        <p class="small muted" style="margin:0 0 .5rem">Назви міст можна писати українською, вулиці й зупинки — німецькою, як на табличці.</p><div class="list" id="tp-list"></div>`,
      onMount(el, close) {
        const inp = el.querySelector('#tp-q'), box = el.querySelector('#tp-list'); let hits = [], timer = 0, n = 0;
        const draw = (list, tail) => { hits = list; box.innerHTML = list.map((p, i) => `<button class="item" data-i="${i}"><span class="badge-ico">${ico(p.city ? 'train-front' : p.id ? 'bus' : 'map-pin')}</span><span class="body"><b>${esc(p.name)}</b><span>${esc(p.sub || '')}</span></span></button>`).join('') + (tail || ''); };
        const start = () => draw((recent || []).slice(0, 5));
        start(); setTimeout(() => inp.focus(), 250);
        inp.oninput = () => {
          clearTimeout(timer); const q = inp.value.trim(), my = ++n, local = cityHits(q);
          if (q.length < 2) { start(); return; }
          draw(local, q.length > 2 && C.on ? '<p class="muted small">Шукаю…</p>' : '');
          if (q.length < 3 || !C.on) return;
          timer = setTimeout(async () => {
            try { const more = await placeHits(q); if (my !== n) return; draw(local.concat(more.filter(m => !local.some(l => l.name === m.name))), local.length + more.length ? '' : '<p class="muted">Нічого не знайшлося. Перевірте, як пишеться назва німецькою.</p>'); }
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
    if (!st.from || !st.to) { UI.toast('Оберіть, звідки й куди їхати', 'map-pin'); return; }
    if (at(st.from) === at(st.to)) { UI.toast('Звідки й куди — те саме місце', 'circle-alert'); return; }
    if (st.busy) return;
    if (!page && berlin(st.date, st.time) < Date.now() - 36e5 * 2) { UI.toast('Цей час уже минув. Перевірте дату й час.', 'clock'); return; }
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
        if (!add.length) UI.toast('Інших поїздок не знайшлося', 'info');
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
  const late = (now, plan) => { const d = Math.round((Date.parse(now) - Date.parse(plan)) / 6e4); return d > 0 ? ` <b class="t-late">+${d} хв</b>` : ''; };
  function legsHtml(it) {
    const L = it.legs; let h = '', prev = null;
    L.forEach((l, i) => {
      if (l.w) {
        if (i === 0 || i === L.length - 1) { const m = mins(l); h += `<li class="t-walk">${ico('footprints')}<div>Пішки ${dur(m)}${i === 0 ? ' до зупинки <b>' + esc(l.t) + '</b>' : ' до місця'}</div></li>`; }
        return;
      }
      if (prev) { const gap = Math.round((Date.parse(l.s) - Date.parse(prev.e)) / 6e4); h += `<li class="t-change ${gap < 8 ? 'warn' : ''}">${ico('repeat')}<div>Пересадка: ${dur(gap)}${prev.t !== l.f ? ', перейти на «' + esc(l.f) + '»' : ''}${gap < 8 ? '. <b>Часу мало</b>' : ''}</div></li>`; }
      h += `<li class="t-leg"><div class="t-name">${ico(legIcon(l.m))}<b class="t-line">${esc(l.name || 'поїзд')}</b> <span lang="de">→ ${esc(l.head)}</span>${l.no ? ` <span class="muted">№ ${esc(l.no)}</span>` : ''}${l.x ? ' <b class="t-late">скасовано</b>' : ''}</div>
        <div class="t-st"><span class="t-h"><b>${hm(l.s)}</b>${late(l.s, l.ps)}</span><span><b lang="de">${esc(l.f)}</b>${pl(l.ft)}</span></div>
        <div class="t-st"><span class="t-h"><b>${hm(l.e)}</b>${late(l.e, l.pe)}</span><span><b lang="de">${esc(l.t)}</b>${pl(l.tt)}</span></div>
        <div class="t-in">у дорозі ${dur(mins(l))}${l.ag ? ' · ' + esc(l.ag) : ''}</div></li>`;
      prev = l;
    });
    return `<ul class="t-legs">${h}</ul>`;
  }
  const P = window.TRIP_PRICE, who = () => (Store.s.tripWho = Store.s.tripWho || { n: 1, old: false, bc: '', dt: false });
  const eur = v => v.toLocaleString(uk ? 'uk-UA' : 'uk-UA', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' €';
  const people = n => n === 1 ? 'за одного' : n === 2 ? 'за двох' : n === 3 ? 'за трьох' : n === 4 ? 'за чотирьох' : 'за п’ятьох';
  const ticketWeb = id => { const T = window.TRAVEL || {}, x = (T.laender || []).concat(T.fares || []).find(x => x.id === (id === 'quer' ? 'quer_durchs_land' : id)); return x && x.web; };
  /** Цена поездки: главная строка, пояснение и куда вести по кнопке «Купить». */
  function priceOf(it) {
    const w = who(), p = P.price(it, w, it.flat), n = w.n, buy = { web: bahnUrl(it), site: 'bahn.de' }, day = id => ({ web: ticketWeb(id) || buy.web, site: ticketWeb(id) ? new URL(ticketWeb(id)).hostname.replace('www.', '') : 'bahn.de' });
    if (p.kind === 'free') return { main: '0 €', sub: 'за Deutschlandticket, доплати немає', good: 1 };
    if (p.kind === 'exact') return Object.assign({ main: eur(p.eur), sub: `${people(n)}: ${p.name}, на весь день`, good: 1,
      more: ['Тверда ціна в інтернеті та автоматі, у касі буває дорожче. Якщо у квитку є рядок для імен, впишіть усіх, хто їде.', p.near ? 'На коротку відстань звичайний квиток може коштувати менше: порівняйте на bahn.de.' : '', p.city ? 'Цей квиток — для поїздів. За міський автобус або трамвай може знадобитися окремий квиток.' : '', p.later ? `Якщо виїхати о 9:00 або пізніше, вистачить ${p.later.name}: ${eur(p.later.eur)}.` : ''] }, day(p.id));
    if (p.kind === 'later') return Object.assign({ main: 'після 9:00 — ' + eur(p.eur), sub: `${people(n)}: ${p.name}`, more: ['У будні денний квиток діє лише з 9-ї ранку. Оберіть пізнішу поїздку або подивіться ціну звичайного квитка на bahn.de.'] }, buy);
    if (p.kind === 'from') return Object.assign({ main: `${p.about ? 'приблизно від' : 'від'} ${eur(Math.round(p.from * 100) / 100)}`, sub: `${people(n)}: найнижча ціна DB${w.old ? ' для 65+' : ''}, точну покаже bahn.de`, more: ['На поїзди ICE та IC ціна змінюється щодня й залежить від вільних місць. Ближче до поїздки вона зазвичай вища за найнижчу.'] }, buy);
    if (p.kind === 'flix') return { main: p.from ? 'від ' + eur(p.from) : 'ціна на сайті', sub: p.bus ? 'автобус: квиток продає перевізник' : `${people(n)}: найнижча ціна FlixTrain`, web: p.bus ? 'https://www.flixbus.de' : 'https://www.flixtrain.de', site: p.bus ? 'flixbus.de' : 'flixtrain.de', more: ['Ціна залежить від дня й попиту. Точну побачите на сайті.'] };
    if (p.kind === 'city') { const c = CITIES.find(c => c.id === (st.from || {}).city) || CITIES.find(c => c.id === window.PLACE_ID); return { main: 'місцевий квиток', sub: 'ціну покаже сайт або автомат перевізника', web: c && c.tr && c.tr[1] || buy.web, site: c && c.tr && c.tr[1] ? c.tr[0] : 'bahn.de' }; }
    return Object.assign({ main: 'ціна на сайті', sub: 'у цій поїздці можуть знадобитися різні квитки' }, buy);
  }
  const priceHtml = (it, open) => { const p = priceOf(it); return `<div class="trip-price"><span class="tp-sum ${p.good ? 'good' : ''}"><b>${p.main}</b><small>${esc(p.sub)}</small></span>${p.web ? `<a class="btn" href="${esc(p.web)}" target="_blank" rel="noopener">${ico('ticket')}Купити</a>` : ''}</div>${open ? (p.more || []).filter(Boolean).map(x => `<p class="tp-more">${esc(x)}</p>`).join('') + (p.web ? `<p class="tp-more">Кнопка «Купити» відкриє ${esc(p.site)}. Оплата проходить там, застосунок не бачить даних картки.</p>` : '') : ''}`; };
  function whoHtml() {
    const w = who(), sum = [people(w.n)].concat(w.old ? '65+' : [], w.bc ? 'BahnCard ' + w.bc : [], w.dt ? 'Deutschlandticket' : []).join(' · ');
    return `<details class="tw-d trip-who" ${st.who ? 'open' : ''}><summary><span><b>Хто їде та знижки</b><small>${sum}</small></span><i class="pm" aria-hidden="true"></i></summary><div class="in">
      <div class="trip-when"><label class="field"><span>Скільки людей</span><select data-t="n">${[1, 2, 3, 4, 5].map(n => `<option ${w.n === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="field"><span>BahnCard</span><select data-t="bc">${[['', 'немає'], ['25', 'BahnCard 25'], ['50', 'BahnCard 50']].map(o => `<option value="${o[0]}" ${w.bc === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></label></div>
      <label class="trip-calm"><input type="checkbox" data-t="old" ${w.old ? 'checked' : ''}><span>Усім, хто їде, 65 років або більше</span></label>
      <label class="trip-calm"><input type="checkbox" data-t="dt" ${w.dt ? 'checked' : ''}><span>Усі мають Deutschlandticket</span></label><button class="btn ghost" data-go="trip/cards">${ico('ticket')}Як оформити знижку</button></div></details>`;
  }
  function itHtml(it, i, best) {
    const open = st.open === i, tags = [];
    if (it.legs.some(l => l.x)) tags.push('<span class="chip bad">є скасування</span>');
    if (best.fast === it) tags.push('<span class="chip">найшвидший</span>');
    if (best.few === it) tags.push('<span class="chip">менше пересадок</span>');
    if (it.flat) tags.push('<span class="chip good">підходить Deutschlandticket</span>');
    const nextDay = ymd(it.e) !== ymd(it.s);
    return `<div class="card trip-it ${open ? 'open' : ''}"><button class="trip-head" data-act="open" data-i="${i}" aria-expanded="${open}"><span class="trip-time">${hm(it.s)} – ${hm(it.e)}</span>${ico(open ? 'chevron-down' : 'chevron-right')}
      <span class="trip-sub"><i>${dayText(it.s)}${nextDay ? ' → ' + dayText(it.e) : ''}</i><i>${dur(mins(it))}</i><i>${changes(it.n)}</i></span></button>
      <div class="trip-lines">${it.legs.filter(l => !l.w).map(l => `<span class="t-line">${esc(l.name || 'поїзд')}</span>`).join('<i>›</i>')}</div>
      ${tags.length ? `<div class="row trip-tags">${tags.join('')}</div>` : ''}
      ${priceHtml(it, open)}
      ${open ? legsHtml(it) + `<div class="row"><button class="btn soft" data-act="keep" data-i="${i}">${ico('star')}Зберегти поїздку</button><button class="btn soft" data-act="share" data-i="${i}">${ico('share-2')}Надіслати близьким</button></div>` : ''}</div>`;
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
    if (st.busy && !st.res) return `<div class="card tw-busy">${pic('tram', 's')}<p>Шукаю поїзди й автобуси… Зазвичай це кілька секунд.</p></div>`;
    if (st.err && !st.res) return `<div class="note red">${ico('circle-alert')}<div>${st.err}</div></div><a class="btn soft" href="${esc(bahnUrl())}" target="_blank" rel="noopener">${ico('external-link')}Відкрити bahn.de</a>`;
    if (!st.res) return '';
    const l = st.res.list;
    if (!l.length) return `<div class="note">${ico('info')}<div>На цей час нічого не знайшлося.${st.kind === 'local' ? ' Спробуйте виїхати вранці або оберіть «Усі поїзди».' : ' Спробуйте інший час або місце поруч.'}</div></div>`;
    const by = f => l.filter(i => i.legs.every(x => !x.x)).slice().sort(f)[0], best = { fast: by((a, b) => mins(a) - mins(b)), few: by((a, b) => a.n - b.n || mins(a) - mins(b)) };
    if (best.few === best.fast || l.every(i => i.n === l[0].n)) best.few = null;
    const ch = st.cheap, fast = best.fast;
    const cheapHtml = st.kind === 'local' ? '' : ch === 'none' ? `<p>Лише місцевими поїздами в цей час доїхати не вийде. Спробуйте виїхати рано-вранці.</p>`
      : ch ? `<p>Лише місцевими поїздами: <b>${dayText(ch.s)}, ${hm(ch.s)} – ${hm(ch.e)}</b>, ${dur(mins(ch))}, ${changes(ch.n)}.${fast && mins(ch) > mins(fast) ? ` Це довше на ${dur(mins(ch) - mins(fast))}, зате з Deutschlandticket більше нічого платити не треба.` : ''}</p><button class="btn soft" data-act="local">${ico('train-front')}Показати ці поїздки</button>`
        : l.some(i => i.flat) ? '' : `<p>Маєте Deutschlandticket? Подивіться, чи можна доїхати лише місцевими поїздами — без окремого квитка.</p><button class="btn soft" data-act="cheap" ${st.busy ? 'disabled' : ''}>${ico('ticket')}Знайти шлях із Deutschlandticket</button>`;
    return `<button class="btn ghost trip-more" data-act="prev" ${st.busy ? 'disabled' : ''}>${ico('arrow-left')}Раніше</button>
      ${l.map((it, i) => itHtml(it, i, best)).join('')}
      <button class="btn ghost trip-more" data-act="next" ${st.busy ? 'disabled' : ''}>Пізніше${ico('arrow-right')}</button>${st.err ? `<p class="muted">${st.err}</p>` : ''}
      <div class="card"><h2>Як заплатити менше</h2>${cheapHtml}${ch && ch !== 'none' ? priceHtml(ch, true) : ''}${landHtml()}${whenHtml()}
        <div class="row"><a class="btn soft" href="${esc(bahnUrl(null, st.date > ymd(Date.now())))}" target="_blank" rel="noopener">${ico('piggy-bank')}Найдешевший поїзд дня</a><button class="btn ghost" data-go="trip/save">${ico('lightbulb')}Усі способи заощадити</button></div>
        <p class="tw-src">«Від» — найнижча ціна, а не ціна цього поїзда. Ціни перевірено 25 грудня 2026, 2-й клас. Якщо поля на bahn.de не заповнилися, впишіть міста самі.</p></div>`;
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
    if (d === 5 || d === 0) out.push('У п’ятницю та неділю поїзди найповніші, а квитки зазвичай дорожчі. Якщо можете, їдьте у вівторок, середу або четвер.');
    else if (d === 1 && h < 10) out.push('У понеділок уранці багато пасажирів. Після 10-ї години зазвичай спокійніше.');
    else if (d > 0 && d < 6 && ((h >= 6 && h < 9) || (h >= 16 && h < 19))) out.push('У цей час багато хто їде на роботу або з роботи. З 10-ї до 15-ї години зазвичай вільніше.');
    // Last Minute: в субботу и воскресенье продают билеты на следующую неделю (акция DB до 12.12.2027)
    const add = (d0, n) => new Date(Date.parse(d0 + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10), sat = add(st.date, -((d + 6) % 7) - 2), sun = add(sat, 1), now = ymd(Date.now());
    const last = st.kind !== 'local' && now <= sun && st.date <= '2027-12-12';
    if (last && days < 15) out.push(`Вихідні перед поїздкою, <b>${dayText(sat + 'T12:00:00Z')} і ${dayText(sun + 'T12:00:00Z')}</b>: на bahn.de продають квитки Last Minute від 6,99 €. Їх небагато, тому дивіться зранку.`);
    else if (days < 7 && st.kind !== 'local') out.push('До поїздки менше тижня: дешевих квитків Sparpreis може вже не бути. Наступного разу купуйте заздалегідь.');
    return out.map(x => `<p>${x}</p>`).join('');
  }

  const TABS = [['', 'Маршрут', 'route'], ['board', 'Табло', 'clock'], ['save', 'Дешевше', 'piggy-bank'], ['help', 'Допомога', 'life-buoy']];
  const tabs = p => `<div class="trip-tabs">${TABS.map(t => `<button data-go="trip${t[0] ? '/' + t[0] : ''}" class="${p === t[0] || (p === 'cards' && t[0] === 'save') ? 'on' : ''}">${ico(t[2])}<span>${t[1]}</span></button>`).join('')}</div>`;
  const srcLine = `<p class="tw-src">Розклад: <a href="${esc(C.sources || '')}" target="_blank" rel="noopener">Transitous і перевізники</a>, карта: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>. Звідки й куди ви їдете, надсилається до цієї служби, ім’я та інші дані — ні. Перед виїздом звіртеся з табло на вокзалі.</p>`;
  const spot = (k, label, p) => `<button class="trip-spot" data-act="spot" data-k="${k}"><small>${label}</small><b>${p ? esc(full(p)) : 'Натисніть, щоб обрати'}</b></button>`;

  function savedHtml() {
    const l = (Store.s.trips || []).filter(t => Date.parse(t.it.e) > Date.now() - 864e5); if (!l.length) return '';
    return `<div class="tw-list"><h2>Мої поїздки</h2>${l.map(t => row(`${esc(t.from)} → ${esc(t.to)}`, `${legsHtml(t.it)}<p>Збережено на пристрої, видно й без інтернету. Запізнення та зміну платформи дивіться на вокзалі.</p><button class="btn ghost" data-act="drop" data-id="${esc(t.id)}">${ico('trash-2')}Видалити</button>`, { k: 'train', g: 'y', p: `${dayText(t.it.s)}, ${hm(t.it.s)} – ${hm(t.it.e)}` })).join('')}</div>`;
  }
  function routeHtml() {
    const seg = (k, opts) => `<div class="seg" style="--seg:${opts.length > 2 ? 9 : 6.6}rem">${opts.map(o => `<button data-act="set" data-k="${k}" data-v="${o[0]}" class="${String(st[k]) === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div>`;
    return `<div class="card trip-form"><div class="trip-ends"><div>${spot('from', 'Звідки', st.from)}${spot('to', 'Куди', st.to)}</div><button class="btn ghost icon" data-act="swap" aria-label="Поміняти місцями">${ico('arrow-up-down')}</button></div>
        ${seg('arrive', [['false', 'Виїхати'], ['true', 'Приїхати до']])}
        <div class="trip-when"><label class="field"><span>День</span><input type="date" data-t="date" value="${st.date}" min="${ymd(Date.now())}"></label><label class="field"><span>Час</span><input type="time" data-t="time" value="${st.time}"></label></div>
        ${seg('kind', [['all', 'Усі поїзди'], ['local', 'З Deutschlandticket'], ['bus', 'І далекі автобуси']])}
        <label class="trip-calm"><input type="checkbox" data-t="calm" ${st.calm ? 'checked' : ''}><span>Спокійні пересадки: щонайменше 15 хвилин</span></label>
        ${whoHtml()}
        <button class="btn trip-go" data-act="find" ${st.busy ? 'disabled' : ''}>${ico('search')}${st.busy ? 'Шукаю…' : 'Знайти'}</button></div>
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
    return `<div class="card trip-form"><div class="trip-ends"><div>${spot('stop', 'Вокзал або зупинка', bd.stop)}</div></div>
        <div class="seg" style="--seg:6.6rem"><button data-act="rail" data-v="1" class="${bd.rail ? 'on' : ''}">Поїзди</button><button data-act="rail" data-v="" class="${bd.rail ? '' : 'on'}">Увесь транспорт</button></div>
        <button class="btn trip-go" data-act="board" ${bd.busy ? 'disabled' : ''}>${ico('refresh-cw')}${bd.busy ? 'Завантажую…' : r ? 'Оновити' : 'Показати розклад'}</button></div>
      ${bd.err ? `<div class="note red">${ico('circle-alert')}<div>${bd.err}</div></div>` : ''}
      ${r ? `<div class="card tw-dep"><h2>Відправлення</h2>${r.length ? `<ul class="t-board">${r.map(x => { const d = ymd(x.t), head = d !== day ? `<li class="t-day">${dayText(x.t)}</li>` : ''; day = d; return head + `<li class="${x.x ? 'off' : ''}"><b class="t-at">${hm(x.p || x.t)}${x.x ? '' : late(x.t, x.p || x.t)}</b><span class="t-line">${esc(x.n)}</span><span class="t-to" lang="de">${esc(x.h)}</span>${x.x ? '<b class="t-late">скасовано</b>' : x.tr ? `<span class="t-pl">Gleis/Steig <b>${esc(x.tr)}</b></span>` : ''}</li>`; }).join('')}</ul><button class="btn ghost trip-more" data-act="boardmore" ${bd.busy ? 'disabled' : ''}>Показати ще${ico('arrow-right')}</button>` : `<p>Найближчих відправлень не знайшлося.${bd.rail ? ' Можливо, тут ходять лише автобуси — натисніть «Увесь транспорт».' : ''}</p>`}
        <p class="tp-more">Запізнення показано не для всіх перевізників: якщо їх немає, це ще не означає, що поїзд іде вчасно.</p></div>` : ''}`;
  }

  /* ---------- советы ---------- */
  /* настоящее фото карты; автор и лицензия — под снимком */
  const photoHtml = ids => (ids || []).map(id => { const f = (window.CARD_PHOTOS || {})[id]; return f ? `<figure class="card-ph"><img src="img/cards/${esc(id)}.jpg" alt="${esc(f[uk ? 1 : 0])}" loading="lazy"><figcaption><b>${esc(f[uk ? 1 : 0])}</b><small>Джерело: <a href="${esc(f[4])}" target="_blank" rel="noopener">${esc(f[2])}, ${esc(f[3])}</a></small></figcaption></figure>` : ''; }).join('');
  const tip = x => row(esc(x.t), `<p>${esc(x.x)}</p>${photoHtml(x.ph)}<div class="row">${UI.contactButtons({ phone: x.tel, web: x.web }, false)}</div>`, { p: x.p && esc(x.p) });
  const block = (title, list) => list && list.length ? `<div class="tw-list"><h2>${title}</h2>${list.map(tip).join('')}</div>` : '';
  function saveHtml() {
    const T = window.TRAVEL || {}, c = CITIES.find(x => x.id === window.PLACE_ID) || {}, mine = (T.laender || []).filter(x => x.id.split('-').includes(c.land)), rest = (T.laender || []).filter(x => !mine.includes(x));
    return nav([['trip/cards', 'Як оформити знижку', 'bahn', 'y', 'Deutschlandticket, BahnCard, проїзні для літніх — крок за кроком']]) + tipsHtml(T.tips || []) + block('Квитки та знижки', T.fares) + block('Денний квиток вашої землі', mine) + block('Квитки інших земель', rest) + cityHtml();
  }
  const TG = [['cheap', 'Купити дешевше', 'money', 's'], ['family', 'З онуками та друзями', 'people', 'y'], ['calm', 'Їхати спокійніше', 'clock', 's'], ['buy', 'Де і як купити квиток', 'machine', 'y'], ['dt', 'Поради про Deutschlandticket', 'tram', 's'], ['bus', 'Далекий автобус', 'bus', 'y']];
  const tipsHtml = l => `<div class="tw-list"><h2>Прості поради</h2>${TG.map(([k, t, d, g]) => row(t, l.filter(x => x.g === k).map(tip).join(''), { k: d, g, cls: 'nest' })).join('')}</div>`;
  function cityHtml() {
    const l = CITIES.filter(c => c.tr).sort((a, b) => cityName(a).localeCompare(cityName(b), uk ? 'uk' : 'ru'));
    return `<div class="card"><h2>Автобуси й трамваї за містами</h2><p>Розклад будь-якої зупинки є на вкладці «Табло». Тут — сайти перевізників: квитки, ціни, зміни.</p><div class="list">${l.map(c => `<div class="item trip-city"><span class="body"><b>${esc(cityName(c))}</b><span>${esc(c.tr[0])}</span></span><button class="btn soft" data-act="citystop" data-id="${c.id}" aria-label="Табло">${ico('clock')}Табло</button>${c.tr[1] ? `<a class="btn ghost" href="${esc(c.tr[1])}" target="_blank" rel="noopener">${ico('globe')}Сайт</a>` : ''}</div>`).join('')}</div></div>`;
  }
  /* ---------- как оформить карты и проездные ---------- */
  const CG = [['dticket', 'Проїзний по всій Німеччині', 'Deutschlandticket: автобус, трамвай, метро й місцеві поїзди', 'chip', 's'], ['social', 'У мене допомога або малий дохід', 'проїзний дешевше з Grundsicherung та іншими виплатами', 'money', 'y'], ['senior', 'Мені більше 60 або 65 років', 'проїзні для літніх у вашій землі та місті', 'old', 's'], ['bahncard', 'Я їжджу далекими поїздами', 'BahnCard: знижка 25 або 50 % на квитки', 'train', 'y'], ['disability', 'У мене інвалідність', 'посвідчення й безплатний проїзд', 'chair', 's']];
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
      ${x.docs ? `<h3>Візьміть із собою</h3>${list(x.docs)}` : ''}
      ${x.steps ? `<h3>Що робити</h3><ol class="tw-steps">${x.steps.map((d, i) => `<li><b class="n">${i + 1}</b><p>${shy(esc(d))}</p>${stepPic((x.art || [])[i])}</li>`).join('')}</ol>` : ''}
      ${x.say ? `<div class="tw-say"><small>Німецька фраза: покажіть її</small><b lang="de">${esc(x.say[0])}</b><span>${esc(x.say[1])}</span><div class="row"><button class="btn accent" data-show="${esc(x.say[0])}" data-hint="${esc(x.say[1])}">${ico('expand')}Показати великими літерами</button><button class="btn ghost" data-say="${esc(x.say[0])}">${ico('volume-2')}Вимовити</button></div></div>` : ''}
      ${x.warn ? `<div class="tw-warn">${ico('triangle-alert')}<div>${esc(x.warn)}</div></div>` : ''}
      ${photoHtml(x.ph)}
      ${x.end ? `<h3>Як скасувати</h3><p>${esc(x.end)}</p>` : ''}
      ${x.more ? row('Ще корисне', list(x.more), { cls: 'tw-plus' }) : ''}
      <div class="row tw-go">${UI.contactButtons({ phone: x.tel, web: x.web }, false)}</div>`, { attr: `data-card="${esc(x.id)}"${one ? ' open' : ''}`, cls: 'tc', p: x.p && esc(x.p), k: group === 'senior' || group === 'social' ? '' : cardPic(x)[0], g: cardPic(x)[1] });
  function cardsHtml() {
    const D = window.CARDS || {}, land = (CITIES.find(x => x.id === window.PLACE_ID) || {}).land, g = CG.find(x => x[0] === group);
    const foot = `<p class="tw-src">Перевірено: ${esc(D.updated || '')}. Ціни перед оформленням уточніть у перевізника.</p>`;
    if (!g) return `<h2 class="card-ask">Що вам підходить?</h2>${nav(CG.map(([k, t, d, a, f]) => ['trip/cards/' + k, t, a, f, d]))}${foot}`;
    const l = D[group] || [], mine = l.filter(x => !x.lands || x.lands.includes(land)), rest = l.filter(x => !mine.includes(x));
    return `<div class="tw-list">${group === 'senior' && mine.length ? '<h2>У вашій землі</h2>' : ''}${mine.map(x => card(x, mine.length === 1)).join('') || '<p>Для вашої землі окремого проїзного не знайшлося. Запитайте в транспортній компанії вашого міста.</p>'}</div>
      ${rest.length ? `<div class="tw-list">${row('Інші землі', rest.map(x => card(x)).join(''), { k: 'land', g: 's', cls: 'nest' })}</div>` : ''}<button class="btn ghost" data-go="trip/cards">${ico('arrow-left')}Інші знижки</button>${foot}`;
  }
  const helpHtml = () => block('Поїзд запізнився, скасований, потрібна допомога', (window.TRAVEL || {}).rights);

  let box = null, tab = '', group = '';
  function draw() {
    if (!box || !box.isConnected) return;
    const v = document.getElementById('view'), y = v.scrollTop, T = window.TRAVEL || {};
    const off = !C.on && (tab === '' || tab === 'board') ? `<div class="note">${ico('info')}<div>Пошук розкладу в цій версії вимкнено. Відкрийте сайт перевізника.</div></div><a class="btn" href="https://www.bahn.de" target="_blank" rel="noopener">${ico('external-link')}Відкрити bahn.de</a>` : '';
    box.innerHTML = tabs(tab) + (off || (tab === 'board' ? boardHtml() : tab === 'save' ? saveHtml() : tab === 'help' ? helpHtml() : tab === 'cards' ? cardsHtml() : routeHtml())) + (tab === '' || tab === 'board' ? srcLine : tab === 'cards' ? '' : `<p class="tw-src">Перевірено: ${esc(T.updated || '')}. Ціни перед купівлею уточніть на сайті перевізника.</p>`);
    v.scrollTop = y;
  }
  const textOf = it => `${full(st.from)} → ${full(st.to)}\n${dayText(it.s)}, ${hm(it.s)} – ${hm(it.e)}, ${changes(it.n)}\n` + it.legs.filter(l => !l.w).map(l => `${hm(l.s)} ${l.f}${l.ft ? ' (Gleis ' + l.ft + ')' : ''} — ${l.name} → ${l.head}\n${hm(l.e)} ${l.t}${l.tt ? ' (Gleis ' + l.tt + ')' : ''}`).join('\n');

  App.views.trip = {
    title: p => /^cards\//.test(p) ? (CG.find(g => g[0] === p.slice(6)) || CG[0])[1] : p === 'board' ? 'Табло відправлень' : p === 'save' ? 'Як їхати дешевше' : p === 'help' ? 'Права пасажира' : p === 'cards' ? 'Як оформити знижку' : 'Поїздка',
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
        pickPlace(k === 'from' ? 'Звідки їдемо' : k === 'to' ? 'Куди їдемо' : 'Вокзал або зупинка', p => { if (k === 'stop') { bd.stop = p; bd.rows = null; draw(); board(); } else { st[k] = p; st.res = null; st.cheap = null; draw(); } }, recents().concat(home() || []).filter((x, i, a) => a.findIndex(y => y.name === x.name) === i));
      },
      swap() { [st.from, st.to] = [st.to, st.from]; st.res = null; st.cheap = null; draw(); },
      set(b) { const v = b.dataset.v; st[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : v; st.res = null; st.cheap = null; draw(); },
      find() { find(); }, prev() { find(st.res.prev, 'prev'); }, next() { find(st.res.next, 'next'); },
      open(b) { const i = Number(b.dataset.i); st.open = st.open === i ? -1 : i; draw(); },
      cheap() { findCheap(); }, local() { st.kind = 'local'; find(); },
      keep(b) {
        const it = st.res.list[b.dataset.i], from = full(st.from), to = full(st.to), l = Store.s.trips = (Store.s.trips || []).filter(t => Date.parse(t.it.e) > Date.now() - 864e5);
        if (l.some(t => t.it.s === it.s && t.it.e === it.e && t.to === to)) { UI.toast('Цю поїздку вже збережено', 'check'); return; }
        const id = 't' + Date.now(); l.push({ id, from, to, it }); l.sort((a, b2) => a.it.s < b2.it.s ? -1 : 1);
        Store.upsert('events', { title: 'Поїздка: ' + to, date: ymd(it.s), time: hm(it.s), place: from, note: textOf(it) });
        Store.save(); App.syncNotify && App.syncNotify(); UI.toast('Збережено: поїздка внизу екрана та в «Зустрічах»', 'check'); draw();
      },
      drop(b) { Store.s.trips = (Store.s.trips || []).filter(t => t.id !== b.dataset.id); Store.save(); draw(); },
      share(b) { UI.shareText(textOf(st.res.list[b.dataset.i])); },
      board() { board(); }, boardmore() { board(true); },
      rail(b) { bd.rail = !!b.dataset.v; board(); },
      citystop(b) { bd.stop = station(CITIES.find(c => c.id === b.dataset.id)); bd.rail = false; bd.rows = null; App.go('trip/board'); setTimeout(() => board(), 50); },
    },
  };
})();
