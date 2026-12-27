/* Создано tools/build-uk.js — не править вручную. */
// Чат пользователей «Опоры» на своём сервере (папка server/): комнаты города, земли и тем.
// Новые сообщения приходят сразу: приложение держит открытым запрос к серверу, пока комната на экране.
(function () {
  const { ico, esc } = UI;
  const url = () => ((window.CHAT_CONFIG || {}).url || '').replace(/\/$/, ''), on = () => !!url(), MAIL = 'office@nephritegroup.uk';
  const KEY = 'opora.chat';
  let me = {}; try { me = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) { } };
  const joined = () => !!(me.token && me.agreed);
  let info = null, unread = {}, room = '', msgs = [], rev = 0, more = false, loop = null, net = true, photo = '', reply = null, ready = false;
  const drafts = {}, atts = {}, photos = new Map(); let wake = () => { }, moved = '';
  /* смена комнаты: текст, фото и ответ остаются в той комнате, где их начали */
  const setRoom = p => { if (room) atts[room] = { photo, reply }; room = p; const a = atts[p] || {}; photo = a.photo || ''; reply = a.reply || null; document.body.classList.toggle('in-room', !!p); };

  async function api(method, path, body, signal) {
    let r; const ctl = new AbortController(), stop = () => ctl.abort(), t = setTimeout(stop, 40000); if (signal) { if (signal.aborted) stop(); signal.addEventListener('abort', stop); }
    try {
      r = await fetch(url() + path, { method, signal: ctl.signal, cache: 'no-store', headers: me.token ? { Authorization: 'Bearer ' + me.token } : {}, body: body ? JSON.stringify(body) : undefined });
      if (r.ok) return /jpeg/.test(r.headers.get('content-type')) ? await r.blob() : await r.json();
      const j = await r.json().catch(() => ({}));
      if (r.status === 401 && me.token) { me.token = ''; keep(); info = null; }
      throw Object.assign(new Error(j.error || 'server'), { code: j.error || 'server', data: j });
    } finally { clearTimeout(t); if (signal) signal.removeEventListener('abort', stop); }
  }

  const WHY = { rude: 'грубість або образа', fraud: 'обман, просять гроші', ads: 'реклама', private: 'чужі особисті дані', illegal: 'заборонено законом', other: 'інше порушення правил' };
  const ERR = {
    slow: 'Зачекайте трохи: між повідомленнями потрібно 10 секунд', day: 'На сьогодні досить: ви надіслали дуже багато повідомлень. Продовжте завтра', same: 'Ви вже надіслали це повідомлення',
    link: 'Посилання та поштові адреси в чаті заборонені: так захищаємо від шахраїв. Приберіть посилання й надішліть знову', bank: 'Схоже на номер рахунку або картки. Ніколи не пишіть його в чаті', many: 'Забагато спроб. Зачекайте трохи',
    name: 'Таке ім’я не можна: оберіть інше', short: 'Впишіть ім’я — хоча б 2 літери', photo: 'Це фото не підійшло. Спробуйте інше', gone: 'Цього повідомлення вже немає', auth: 'Увійдіть у чат ще раз', code: 'Код не підійшов', own: 'Це ваше повідомлення',
  };
  const day = s => new Date(s).toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });
  const far = s => new Date(s) - Date.now() > 2000 * 864e5;
  /* почему сообщение не ушло: пишем над полем и не убираем, пока человек не начнёт исправлять */
  const why = t => { const n = document.getElementById('chat-why'); if (!n) return false; n.hidden = !t; n.lastElementChild.textContent = t; return true; };
  function fail(e, inRoom) {
    const w = inRoom === true && (e.name === 'AbortError' || !e.code ? 'Повідомлення не надіслано: немає зв’язку із сервером. Текст збережено — натисніть «Надіслати» ще раз' : e.code !== 'blocked' && e.code !== 'auth' && (ERR[e.code] || 'Не вийшло. Спробуйте пізніше'));
    if (w && why(w)) return;
    if (e.name === 'AbortError' || !e.code) { UI.toast('Не вийшло: немає зв’язку із сервером', 'wifi'); return; }
    if (e.code === 'blocked') { UI.modal({ title: 'Ви поки не можете писати', body: blockedHtml(e.data) }); return; }
    UI.toast(ERR[e.code] || 'Не вийшло. Спробуйте пізніше', 'info'); if (e.code === 'auth') App.refresh();
  }
  const blockedHtml = b => `<p>Модератор закрив вам надсилання повідомлень. Читати чат можна.</p>${b.reason ? `<p>Причина: <b>${esc(WHY[b.reason] || WHY.other)}</b></p>` : ''}${b.until && !far(b.until) ? `<p>До: <b>${esc(day(b.until))}</b></p>` : ''}<p>Не згодні? Напишіть нам: <b>${MAIL}</b>. Вкажіть код учасника: <b>${esc(me.code || '')}</b></p>`;

  /* --- комнаты --- */
  const P = () => window.PLACE;
  const TOPICS = [['talk', 'Просто поговорити', 'tea', 'n', 'про все'], ['health', 'Здоров’я', 'health', 't', 'лікарі, ліки, поради'], ['docs', 'Документи й відомства', 'docs', 'y', 'листи, допомоги, запитання'],
    ['housing', 'Житло', 'house', 's', 'квартири, переїзд'], ['leisure', 'Дозвілля', 'tree', 't', 'зустрічі, прогулянки, хобі'], ['auto', 'Авто і мото', 'car', 'y', 'авто, ремонт, права'], ['work', 'Підробіток', 'work', 's', 'вакансії, міні-джоб']];
  /* комната: [адрес, название, рисунок, поле, пояснение] */
  function rooms() {
    const p = P();
    return [
      ['Де ви живете', [[`city_${p.id}`, 'Моє місто: ' + (p.town || p.name), 'porta', 'y', 'усі, хто обрав це місто'], [`land_${p.land}`, 'Моя земля: ' + p.landName, 'land', 's', 'усі з вашої землі']]],
      ['Віддам і продам', [[`flea_${p.land}`, 'Барахолка: ' + p.landName, 'lamp', 'n', 'продам, куплю, обміняю — можна з фото'], [`free_${p.id}`, 'Речі задарма: ' + (p.town || p.name), 'gift', 's', 'віддам безкоштовно, прийму в дар']]],
      ['Теми для всієї Німеччини', TOPICS.map(t => [`topic_${t[0]}`, t[1], t[2], t[3], t[4]])],
    ];
  }
  const roomName = id => {
    for (const g of rooms()) for (const r of g[1]) if (r[0] === id) return r[1];
    const [k, v] = String(id).split('_'), L = (window.PLACES || {}).lands || {}, c = ((window.PLACES || {}).cities || []).find(x => x.id === v), n = L[v] ? L[v][window.LANG] || L[v].ru : c ? c[window.LANG] || c.ru || c.de : v;
    return { city: 'Місто: ', land: 'Земля: ', flea: 'Барахолка: ', free: 'Речі задарма: ' }[k] ? { city: 'Місто: ', land: 'Земля: ', flea: 'Барахолка: ', free: 'Речі задарма: ' }[k] + n : 'Чат';
  };
  const photoRoom = id => /^(flea|free)_/.test(id), hidden = () => me.hide || [], place = () => String(P().town || P().de || '').slice(0, 40);

  /* --- сообщения --- */
  const timeOf = iso => { const d = new Date(iso); if (isNaN(d)) return ''; const t = d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === new Date().toDateString() ? t : d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' }) + ', ' + t; };
  const quote = r => `<div class="msg-q">${r.code && hidden().includes(r.code) ? 'Приховане повідомлення' : r.name ? `<b>${esc(r.name)}</b> ${esc(r.text) || ico('image')}` : 'Повідомлення видалено'}</div>`;
  const moder = () => !!(info && info.moder);
  const msgHtml = m => `<div class="msg ${m.mine ? 'mine' : ''}" data-id="${m.id}">
      <div class="msg-h"><b>${esc(m.name || '?')}</b>${m.mod ? '<span class="pill">модератор</span>' : ''}${m.place ? `<span>${esc(m.place)}</span>` : ''}<span class="msg-time">${timeOf(m.at)}</span></div>
      ${m.reply ? quote(m.reply) : ''}${m.photo ? `<button class="msg-ph" data-act="photo" data-id="${m.id}" aria-label="Відкрити фото"><img class="msg-img" data-ph="${m.id}" alt="Фото"></button>` : ''}${m.text ? `<div class="msg-t">${esc(m.text)}</div>` : ''}
      <div class="msg-a">${m.mine ? `<button class="msg-b" data-act="menu" data-id="${m.id}">${ico('trash-2')}Видалити</button>` : `<button class="msg-b" data-act="reply" data-id="${m.id}">${ico('message-circle')}Відповісти</button><button class="msg-b" data-act="menu" data-id="${m.id}">${ico('flag')}Скарга</button>`}</div></div>`;
  const parts = () => {
    const v = msgs.filter(m => !m.code || !hidden().includes(m.code)), l = more ? [['more', `<button class="btn ghost" data-act="older">${ico('clock')}Показати старіші</button>`]] : [];
    return l.concat(v.length ? v.map(m => [String(m.id), msgHtml(m)]) : [['none', `<div class="empty">${ART.pic(ready ? 'talk' : 'wait', 'h')}<div>${!ready ? 'Завантажую повідомлення…' : msgs.length ? 'Тут лише повідомлення людей, яких ви приховали' : 'Повідомлень поки немає. Напишіть першим!'}</div></div>`]]);
  };
  const viewOf = b => new Promise((ok, bad) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = bad; f.readAsDataURL(b); });
  async function loadPhoto(i, n) {
    const id = i.dataset.ph; if (!photos.has(id)) photos.set(id, api('GET', '/v1/photo/' + id).then(viewOf)); if (photos.size > 80) photos.delete(photos.keys().next().value);
    try { i.src = await photos.get(id); } catch (e) { photos.delete(id); if (n < 4 && e.code !== 'gone') setTimeout(() => { if (i.isConnected) loadPhoto(i, n + 1); }, 4000 * (n + 1)); }
  }
  /* фото загружаем, только когда до него долистали */
  const eye = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { eye.unobserve(x.target); loadPhoto(x.target, 0); } }), { rootMargin: '400px' });
  const isLow = box => box.scrollHeight - box.scrollTop - box.clientHeight < 80;
  /* меняем только то, что изменилось: список не прыгает, а кнопка под пальцем остаётся на месте */
  function paint(down) {
    const box = document.getElementById('chat-list'); if (!box) return; const low = down || isLow(box), had = box.querySelectorAll('.msg').length;
    const edge = box.getBoundingClientRect().top, keepEl = [...box.querySelectorAll('.msg')].find(e => e.getBoundingClientRect().bottom > edge && msgs.some(m => String(m.id) === e.dataset.id)), was = keepEl && keepEl.getBoundingClientRect().top, id = keepEl && keepEl.dataset.id;
    const old = new Map([...box.children].map(e => [e._k, e])); let at = box.firstElementChild, fresh = false;
    for (const [k, h] of parts()) {
      let e = old.get(k);
      if (!e || e._h !== h) { const t = document.createElement('template'); t.innerHTML = h.trim(); const n = t.content.firstElementChild; n._k = k; n._h = h; if (e) { if (at === e) at = n; e.replaceWith(n); } else { if (Number(k) > (me.last && me.last[room] || 0)) { fresh = true; if (had) n.classList.add('in'); } box.insertBefore(n, at); } n.querySelectorAll('img[data-ph]').forEach(i => eye.observe(i)); e = n; }
      else if (e !== at) box.insertBefore(e, at);
      old.delete(k); at = e.nextElementSibling;
    }
    old.forEach(e => e.remove());
    if (low) box.scrollTop = box.scrollHeight; else if (id) { const e = box.querySelector(`.msg[data-id="${id}"]`); if (e) box.scrollTop += e.getBoundingClientRect().top - was; }
    const nb = document.getElementById('chat-new'); if (nb) { if (low) nb.hidden = true; else if (fresh && had) nb.hidden = false; }
    if (low) seen(); const e = document.getElementById('chat-err'); if (e) e.hidden = net;
  }
  const seen = () => { if (!room || !ready) return; const l = msgs[msgs.length - 1], id = l ? l.id : 0; me.last = me.last || {}; if (me.last[room] === undefined || me.last[room] < id) { me.last[room] = id; keep(); } delete unread[room]; };
  function merge(list) { for (const m of list) { const i = msgs.findIndex(x => x.id === m.id); if (m.gone) { if (i >= 0) msgs.splice(i, 1); msgs.forEach(x => { if (x.reply && x.reply.id === m.id) x.reply = { id: m.id, name: '', text: '' }; }); } else if (i >= 0) msgs[i] = m; else msgs.push(m); } msgs.sort((a, b) => a.id - b.id); }
  const stop = () => { if (loop) loop.abort(); loop = null; };
  const sleep = (ms, sig) => new Promise(ok => { const t = setTimeout(ok, ms); wake = () => { clearTimeout(t); ok(); }; sig.addEventListener('abort', () => { clearTimeout(t); ok(); }); });
  async function run(id) {
    stop(); const ctl = loop = new AbortController(), sig = ctl.signal; let n = 0;
    while (!sig.aborted) {
      if (document.hidden) { await sleep(1000, sig); continue; }
      try {
        const first = !ready, r = await api('GET', `/v1/rooms/${id}${first ? '' : `?after=${rev}&wait=1`}`, null, sig); if (sig.aborted) return;
        if (first) { msgs = r.msgs; more = r.more; ready = true; } else merge(r.msgs);
        rev = r.rev; const was = net; net = true; n = 0; if (first || r.msgs.length || !was) paint(first);
      } catch (e) {
        if (sig.aborted) return; if (e.code === 'auth') { App.refresh(); return; }
        net = false; paint(false); await sleep(Math.min(30000, 2000 * 2 ** n++), sig);
      }
    }
  }

  /* --- решения модератора и число новых --- */
  async function check() {
    if (!on() || !joined()) return; const i = await api('GET', '/v1/me'); info = i; me.code = i.code; keep();
    const want = Object.entries(me.last || {}).slice(-40).map(([r, l]) => r + ':' + l); unread = want.length ? await api('GET', '/v1/unread?rooms=' + want.join(',') + (hidden().length ? '&hide=' + hidden().slice(-100).join(',') : '')) : {};
    if (place() && i.place !== place() && !i.blocked && moved !== place()) { moved = place(); api('POST', '/v1/me', { name: i.name || me.name, place: moved }).catch(() => { }); }
    return i;
  }
  const NOTE = { deleted: 'Модератор видалив ваше повідомлення', hidden: 'Ваше повідомлення приховано: на нього поскаржилися. Модератор перевірить його', restored: 'Модератор перевірив ваше повідомлення й повернув його в чат', blocked: 'Модератор закрив вам надсилання повідомлень', unblocked: 'Ви знову можете писати в чат', report_ok: 'Ви поскаржилися на повідомлення. Модератор погодився й видалив його', report_no: 'Ви поскаржилися на повідомлення. Модератор перевірив: правила не порушено' };
  function notices() {
    const l = (info && info.notices) || []; if (!l.length || document.querySelector('.overlay:not(.out)')) return; info.notices = [];
    UI.modal({ title: 'Повідомлення від модератора', body: l.map(n => `<div class="note"><div><b>${esc(NOTE[n.kind] || '')}</b>${n.snippet ? `<div class="msg-q">${esc(n.snippet)}</div>` : ''}${n.reason ? `<div>Причина: ${esc(WHY[n.reason] || WHY.other)}</div>` : ''}${n.until && !far(n.until) ? `<div>До: ${esc(day(n.until))}</div>` : ''}</div></div>`).join('') + `<p class="small muted">Не згодні? Напишіть нам: <b>${MAIL}</b>. Вкажіть код учасника: <b>${esc(me.code || '')}</b></p>`, footer: '<button class="btn" data-close>Зрозуміло</button>' });
    api('POST', '/v1/me/seen', { id: l[l.length - 1].id }).catch(() => { });
  }

  /* фото: уменьшаем до 1000 точек и сжимаем; сведения о месте съёмки при этом пропадают */
  const shrink = file => new Promise((ok, bad) => {
    const src = URL.createObjectURL(file), img = new Image(), fr = new FileReader(); URL.revokeObjectURL(src); fr.onerror = img.onerror = bad;
    img.onload = () => {
      const k = Math.min(1, 1000 / Math.max(img.width, img.height)), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      let q = 0.75, u = c.toDataURL('image/jpeg', q); while (u.length > 380000 && q > 0.3) { q -= 0.15; u = c.toDataURL('image/jpeg', q); }
      u.length > 380000 ? bad(new Error('big')) : ok(u);
    };
    fr.onload = () => { img.src = fr.result; }; fr.readAsDataURL(file);
  });
  const attach = () => { const b = document.getElementById('chat-att'); if (!b) return; b.innerHTML = (reply ? `<div class="chat-att"><span class="grow">${ico('message-circle')} Відповідь для: <b>${esc(reply.name)}</b></span><button class="btn ghost sm" data-act="noreply" aria-label="Не відповідати">${ico('x')}</button></div>` : '') + (photo ? `<div class="chat-att"><img src="${photo}" alt="Фото"><span class="grow">Фото готове до надсилання</span><button class="btn ghost sm" data-act="nophoto" aria-label="Прибрати фото">${ico('x')}</button></div>` : ''); };

  /* выбор причины: для жалобы и для решения модератора */
  function pickReason(title, ok, okText, extra) {
    UI.modal({ title, body: `<div class="list">${Object.entries(WHY).map(([k, t], i) => `<label class="item pick"><input type="radio" name="why" value="${k}" ${i ? '' : 'checked'}><span class="body"><b>${esc(UI.cap(t))}</b></span></label>`).join('')}</div>${extra || ''}`,
      footer: `<button class="btn ghost" data-close>Скасувати</button><span class="spacer"></span><button class="btn danger" data-ok>${esc(okText)}</button>`,
      onMount(ov, close) { ov.querySelector('[data-ok]').onclick = () => { const v = ov.querySelector('[name=why]:checked').value, g = s => { const x = ov.querySelector(s); return x ? x.type === 'checkbox' ? x.checked : x.value : undefined; }; const o = { reason: v, comment: g('[data-comment]'), days: g('[data-days]'), wipe: g('[data-wipe]') }; close(); ok(o); }; } });
  }
  const DAYS = `<label class="field"><span>На скільки закрити надсилання</span><select data-days><option value="1">1 день</option><option value="7" selected>7 днів</option><option value="30">30 днів</option><option value="3650">Назавжди</option></select></label><label class="row chat-ok"><input type="checkbox" data-wipe><span>Видалити всі його повідомлення</span></label>`;

  const RULES = `<ul><li>Пишіть ввічливо. Образи, погрози, політична агітація та реклама заборонені — такі повідомлення видаляються, а автора блокують.</li>
    <li>Не пишіть у загальний чат номер телефону, адресу, номер рахунку, дані паспорта чи картки — їх побачать усі.</li>
    <li><b>Нікому з чату не переказуйте гроші й не повідомляйте коди з СМС.</b> Модератор ніколи про це не просить.</li>
    <li>Повідомлення бачать усі користувачі застосунку. Свої повідомлення ви можете видалити будь-коли.</li>
    <li>Чат — не заміна лікарю, юристу чи відомству. У разі невідкладної ситуації телефонуйте <b>112</b>.</li>
    <li>На погане повідомлення натисніть «Скарга» — його перевірить модератор.</li></ul>`;
  const KEEPS = `<ul><li>Сервер зберігає ваше ім’я в чаті, місто, повідомлення та фото. Телефон, пошту й пароль чат не запитує.</li><li>Повідомлення видаляються самі через 180 днів, оголошення барахолки — через 60 днів.</li><li>Усе своє можна завантажити або видалити: унизу списку кімнат.</li></ul>`;

  function joinHtml() {
    return `<div class="card lead-card">${ART.pic('tea', 'n')}<div><h2>Правила чату</h2>${RULES}</div></div>
      <div class="card"><h2>Що зберігається</h2>${KEEPS}</div>
      <div class="card chat-join"><label class="field"><span>Як вас називати в чаті (ім’я або псевдонім)</span><input id="chat-name" maxlength="30" autocomplete="off" value="${esc(me.name || '')}" placeholder="наприклад, Галина з Кельна"></label>
      <label class="row chat-ok"><input type="checkbox" id="chat-ok"><span>Я погоджуюся з правилами. Мої повідомлення, ім’я в чаті та місто зберігаються на сервері чату в Німеччині й видні іншим користувачам.</span></label>
      <button class="btn" data-act="join">Увійти в чат</button></div>`;
  }
  const isNew = n => `<i class="pill red new">${n > 99 ? '99+' : n} ${n % 10 === 1 && n % 100 !== 11 ? 'нове' : 'нових'}</i>`;
  const roomBtn = r => `<button class="band" data-go="chat/${r[0]}">${ART.pic(r[2], r[3])}<span><b>${esc(r[1])}</b><small>${esc(r[4])}</small></span>${unread[r[0]] ? isNew(unread[r[0]]) : ''}</button>`;
  function homeHtml() {
    const known = rooms().flatMap(g => g[1].map(r => r[0])), others = Object.keys(unread).filter(r => unread[r] && !known.includes(r));
    return `<div id="chat-err" class="note warn" ${net ? 'hidden' : ''}>${ico('wifi')}<div>Немає зв’язку із сервером. Перевірте інтернет — повідомлення з’являться, коли зв’язок повернеться.</div></div>` + (info && info.blocked ? `<div class="note warn"><div>${blockedHtml(info.blocked)}</div></div>` : '') +
      (moder() ? `<section class="rooms"><h2>Модератор</h2><div class="bands"><button class="band" data-go="chat/mod">${ART.pic('bell', 'y')}<span><b>Скарги</b><small>перевірити повідомлення</small></span>${info.reports ? isNew(info.reports) : ''}</button></div></section>` : '') +
      rooms().concat(others.length ? [['Інші кімнати', others.map(r => [r, roomName(r), 'talk', 's', 'є нові повідомлення'])]] : []).map(g => `<section class="rooms"><h2>${esc(g[0])}</h2><div class="bands">${g[1].map(roomBtn).join('')}</div></section>`).join('') +
      `<div class="card chat-me"><h2>Мої дані в чаті</h2><p class="me-name">Ваше ім’я в чаті: <b>${esc(me.name)}</b></p>
        <button class="btn ghost" data-act="rename">${ico('pencil')}Змінити ім’я</button>
        <details><summary><b>Правила чату</b><span class="pm"></span></summary><div class="in">${RULES}${KEEPS}</div></details>
        ${hidden().length ? `<button class="me-row" data-act="unhide">${ico('eye')}Показати прихованих людей</button>` : ''}<button class="me-row" data-act="mine">${ico('download')}Завантажити мої дані</button><button class="me-row del" data-act="leave">${ico('trash-2')}Видалити мене з чату</button>
        <button class="me-row" data-act="${moder() ? 'modout' : 'modin'}">${ico('shield')}${moder() ? 'Вийти з режиму модератора' : 'Вхід для модератора'}</button>
        <p class="me-code">Код учасника (для модератора): <b>${esc(me.code || '—')}</b></p></div>`;
  }
  async function modPage(el) {
    el.innerHTML = `<div class="card"><p class="muted">Завантажую…</p></div>`;
    try {
      const [a, b] = await Promise.all([api('GET', '/v1/mod/reports'), api('GET', '/v1/mod/blocked')]); if (location.hash !== '#chat/mod') return;
      el.innerHTML = `<div class="card"><h2>Скарги</h2>${a.reports.length ? a.reports.map(r => `<div class="msg mod"><div class="msg-h"><b>${esc(r.name)}</b><span class="muted">${esc(roomName(r.room))}</span><span class="muted small msg-time">${timeOf(r.at)}</span></div>
          ${r.photo ? `<img class="msg-img" data-mph="${r.id}" alt="Фото">` : ''}<div class="msg-t">${esc(r.text)}</div>
          <p class="small">Скарг: <b>${r.n}</b> · ${r.reasons.map(x => esc(WHY[x] || x)).join(', ')}${r.before ? ` · <b>раніше видаляли: ${r.before}</b>` : ''}</p>${r.comments.map(c => `<p class="small muted">«${esc(c)}»</p>`).join('')}${r.gone ? `<p class="small"><span class="pill amber">${r.gone === 'auto' ? 'приховано до вашого рішення' : 'вже видалено'}</span></p>` : ''}
          <div class="mod-btns"><button class="btn ghost" data-act="modkeep" data-id="${r.id}">${ico('check')}Залишити</button><button class="btn danger" data-act="moddel" data-id="${r.id}">${ico('trash-2')}Видалити</button>${r.code ? `<button class="btn ghost" data-act="modblock" data-id="${r.id}">${ico('ban')}Видалити й закрити надсилання</button>` : ''}</div></div>`).join('') : `<div class="empty">${ico('circle-check')}<div>Скарг немає</div></div>`}</div>
        <div class="card"><h2>Кому закрито надсилання</h2>${b.users.length ? `<div class="list">${b.users.map(u => `<div class="item"><span class="body"><b>${esc(u.name)}</b><span>${esc(WHY[u.reason] || '')}${far(u.until) ? '' : ' · ' + esc(day(u.until))}</span></span><button class="btn ghost sm" data-act="modfree" data-code="${esc(u.code)}">Відкрити</button></div>`).join('')}</div>` : '<p class="muted">Нікому</p>'}</div>`;
      el.querySelectorAll('img[data-mph]').forEach(async i => { try { i.src = await viewOf(await api('GET', '/v1/mod/photo/' + i.dataset.mph)); } catch (e) { i.remove(); } });
    } catch (e) { el.innerHTML = `<div class="card"><p>Не вдалося завантажити скарги.</p><button class="btn" data-act="again">Спробувати ще раз</button></div>`; }
  }
  /* список комнат обновляем сам, не закрывая то, что человек открыл */
  function redrawHome() {
    const el = document.querySelector('#view .wrap'); if (!el || location.hash !== '#chat' || !joined() || document.querySelector('.overlay:not(.out)')) return;
    const h = homeHtml(); if (el._h === h) { notices(); return; } const open = !!el.querySelector('details[open]'), f = document.activeElement, sel = f && el.contains(f) ? (f.dataset.go ? `[data-go="${f.dataset.go}"]` : f.dataset.act ? `[data-act="${f.dataset.act}"]` : '') : '';
    el.innerHTML = h; el._h = h; if (open) el.querySelector('details').open = true; const g = sel && el.querySelector(sel); if (g) g.focus({ preventScroll: true }); notices();
  }
  const pollHome = () => { if (location.hash === '#chat' && on() && joined() && !document.hidden) check().then(() => { net = true; redrawHome(); }, e => { if (location.hash !== '#chat') return; if (e.code === 'auth') { App.refresh(); return; } net = false; const w = document.getElementById('chat-err'); if (w) w.hidden = false; }); };
  setInterval(pollHome, 20000);
  window.addEventListener('online', () => { if (room) run(room); else pollHome(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake(); pollHome(); } });
  const act = f => async btn => { if (btn && btn.disabled) return; if (btn) btn.disabled = true; try { await f(btn); } catch (e) { fail(e); } if (btn) btn.disabled = false; };
  const find = el => msgs.find(x => x.id === Number(el.dataset.id));

  App.views.chat = {
    title: p => p === 'mod' ? 'Скарги' : p ? roomName(p) : 'Чат',
    back: p => p ? 'chat' : null,
    leave() { stop(); setRoom(''); },
    onInput(e) { if (e.target.id === 'chat-text' && room) { drafts[room] = e.target.value; why(''); } },
    render(el, p) {
      stop(); el.classList.add('stack');
      if (!on()) {
        el.innerHTML = `<div class="card lead-card"><div class="chat-strip">${[['porta', 's'], ['tea', 'n'], ['lamp', 't'], ['gift', 't'], ['car', 's'], ['tree', 'n']].map(x => ART.pic(x[0], x[1])).join('')}</div><div><h2>Чат незабаром запрацює</h2><p>Тут можна буде спілкуватися з іншими користувачами «Опори»: у кімнаті свого міста, своєї землі та за темами — здоров’я, дозвілля, авто, барахолка, речі задарма.</p><p><b>Сервер для чату ще підключається.</b> Щойно він запрацює, чат з’явиться після оновлення застосунку.</p></div></div>`;
        return;
      }
      if (!joined()) { setRoom(''); el.innerHTML = joinHtml(); return; }
      if (p === 'mod') { setRoom(''); modPage(el); return; }
      if (!p) { setRoom(''); const h = homeHtml(); el.innerHTML = h; el._h = h; pollHome(); return; }
      if (!/^(city|land|topic|flea|free)_[a-z0-9]+$/.test(p)) { App.go('chat'); return; }
      if (room !== p) { setRoom(p); msgs = []; rev = 0; more = false; ready = false; }
      el.classList.add('chat-full'); el.innerHTML = `<div class="card chat-room"><div id="chat-err" class="note warn" hidden>${ico('wifi')}<div>Немає зв’язку із сервером. Перевірте інтернет — повідомлення з’являться, коли зв’язок повернеться.</div></div>${photoRoom(p) ? '<p class="chat-tip">Платіть лише під час зустрічі, коли річ у вас у руках.</p>' : ''}<div id="chat-list" class="chat-list" tabindex="0" aria-label="Повідомлення"></div>
        <button id="chat-new" class="btn soft sm" data-act="down" hidden>${ico('chevron-down')}Нові повідомлення</button><div id="chat-why" class="note warn" role="alert" hidden>${ico('info')}<div></div></div><div id="chat-att"></div><div class="chat-in"><textarea id="chat-text" rows="2" maxlength="1000" placeholder="Повідомлення…" aria-label="Повідомлення">${esc(drafts[p] || '')}</textarea>
        <div class="chat-btns">${photoRoom(p) ? `<button class="btn ghost" data-act="pick" aria-label="Фото">${ico('image')}Фото</button><input type="file" accept="image/*" data-chatphoto hidden>` : ''}<button class="btn" data-act="send">${ico('send')}Надіслати</button></div></div></div>`;
      attach(); paint(true); run(p); if (!info) check().catch(() => { });
      const box = document.getElementById('chat-list'); let low = true; box.addEventListener('scroll', () => { low = isLow(box); if (low) { seen(); document.getElementById('chat-new').hidden = true; } }, { passive: true });
      new ResizeObserver(() => { if (low) box.scrollTop = box.scrollHeight; }).observe(box);
      const f = el.querySelector('[data-chatphoto]');
      if (f) f.onchange = async () => { const file = f.files[0]; f.value = ''; if (!file) return; const r = room; try { const x = await shrink(file); if (room === r) { photo = x; attach(); } } catch (e) { UI.toast('Не вдалося прочитати фото', 'info'); } };
    },
    actions: {
      join: act(async () => {
        const n = (document.getElementById('chat-name').value || '').trim().replace(/\s+/g, ' ');
        if (n.length < 2) { UI.toast('Впишіть ім’я — хоча б 2 літери', 'info'); return; }
        if (!document.getElementById('chat-ok').checked) { UI.toast('Позначте згоду з правилами', 'info'); return; }
        const r = await api('POST', '/v1/join', { name: n, place: place(), agreed: true }); me = { token: r.token, code: r.code, name: n.slice(0, 30), agreed: 1, last: {}, hide: me.hide }; keep(); App.refresh();
      }),
      rename() {
        UI.form({ title: 'Ім’я в чаті', values: { name: me.name }, fields: [{ k: 'name', label: 'Як вас називати в чаті (ім’я або псевдонім)', required: true, autofocus: true }], async onSave(v) { try { const r = await api('POST', '/v1/me', { name: v.name, place: place() }); me.name = r.name; keep(); App.refresh(); } catch (e) { fail(e); } } });
      },
      unhide() { me.hide = []; keep(); App.refresh(); },
      mine: act(async () => { UI.saveFile('opora-chat.json', 'application/json', JSON.stringify(await api('GET', '/v1/me/export'), null, 1)); }),
      leave() { UI.confirmBox('Видалити вас із чату? Усі ваші повідомлення та фото зникнуть у всіх. Повернути їх не можна.', 'Видалити', async () => { try { await api('DELETE', '/v1/me'); me = {}; keep(); info = null; unread = {}; UI.toast('Вас видалено з чату', 'check'); App.refresh(); } catch (e) { fail(e); } }); },
      older: act(async () => { const id = room, r = await api('GET', `/v1/rooms/${id}?before=${msgs.length ? msgs[0].id : 0}`); if (room !== id) return; msgs = r.msgs.filter(m => !msgs.some(x => x.id === m.id)).concat(msgs); more = r.more; paint(false); }),
      down() { const b = document.getElementById('chat-list'); b.scrollTop = b.scrollHeight; }, pick() { document.querySelector('[data-chatphoto]').click(); },
      nophoto() { photo = ''; attach(); }, noreply() { reply = null; attach(); },
      reply(el) { reply = find(el) || null; attach(); const t = document.getElementById('chat-text'); if (t) t.focus(); },
      photo(el) { const i = el.querySelector('img'); if (i && i.src) UI.modal({ title: 'Фото', wide: true, body: `<img src="${esc(i.src)}" alt="Фото" style="display:block;max-width:100%;margin:auto">` }); },
      send(btn) {
        const t = document.getElementById('chat-text'), text = t.value.trim().slice(0, 1000), r = room; if (!text && !photo) { t.focus(); return; }
        why(''); const ph = photo, re = reply, sig = [r, text, re ? re.id : '', ph.length, ph.slice(-40)].join('|');
        const go = async b => {
          if (b.disabled) return; b.disabled = true; const label = b.innerHTML; b.textContent = 'Надсилаю…';
          try {
            // ключ не меняется, пока сообщение не ушло: при обрыве связи повтор не создаст второе такое же
            if (!me.key || me.keyFor !== sig) { me.key = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); me.keyFor = sig; }
            const j = await api('POST', '/v1/rooms/' + r, { text, key: me.key, reply: re ? re.id : undefined, photo: ph ? ph.split(',')[1] : undefined });
            me.key = ''; const now = document.getElementById('chat-text'), same = room === r;
            if ((drafts[r] || '').trim().slice(0, 1000) === text) { drafts[r] = ''; if (same && now) now.value = ''; }
            if (same) { if (photo === ph) photo = ''; if (reply === re) reply = null; attach(); wake(); const l = document.getElementById('chat-list'); if (l) l.scrollTop = l.scrollHeight; setTimeout(() => { if (room === r && !msgs.some(m => m.id === j.id)) run(r); }, 2500); }
            else if (atts[r] && atts[r].photo === ph) delete atts[r];
          } catch (e) { fail(e, room === r); }
          b.disabled = false; b.innerHTML = label;
        };
        if (/(?:\+?\d[ ()/-]*){8,}/.test(text) && !/^(flea|free)_/.test(r)) UI.confirmBox('Схоже, у повідомленні є номер телефону. Його побачать усі користувачі. Усе одно надіслати?', 'Надіслати', () => go(btn)); else go(btn);
      },
      menu(el) {
        const m = find(el); if (!m) return;
        if (m.mine) { UI.confirmBox('Видалити це повідомлення?', 'Видалити', async () => { try { await api('DELETE', '/v1/msg/' + m.id); merge([{ id: m.id, gone: 'self' }]); paint(false); } catch (e) { fail(e); } }); return; }
        if (moder()) { pickReason('Видалити повідомлення', async o => { try { await api('DELETE', `/v1/msg/${m.id}?reason=${o.reason}`); merge([{ id: m.id, gone: 'mod' }]); paint(false); } catch (e) { fail(e); } }, 'Видалити'); return; }
        pickReason('Що не так із повідомленням?', async o => {
          try { await api('POST', `/v1/msg/${m.id}/report`, { reason: o.reason, comment: o.comment }); UI.toast('Скаргу надіслано. Дякуємо!', 'check'); } catch (e) { fail(e); }
          if (o.wipe && m.code) { me.hide = hidden().concat(m.code).slice(-200); keep(); paint(false); }
        }, 'Надіслати скаргу', `<label class="field"><span>Пояснення (необов’язково)</span><input data-comment maxlength="300"></label><label class="row chat-ok"><input type="checkbox" data-wipe><span>Більше не показувати мені повідомлення цієї людини</span></label>`);
      },
      modin() { UI.form({ title: 'Вхід для модератора', fields: [{ k: 'code', label: 'Код модератора', required: true, autofocus: true }], async onSave(v) { try { await api('POST', '/v1/mod/login', { code: v.code.trim() }); info = null; App.refresh(); } catch (e) { fail(e); } } }); },
      modout: act(async () => { await api('POST', '/v1/mod/logout'); info = null; App.refresh(); }),
      again() { App.refresh(); },
      modkeep: act(async el => { await api('POST', '/v1/mod/reports/' + el.dataset.id, { action: 'keep' }); App.refresh(); }),
      moddel(el) { pickReason('Видалити повідомлення', async o => { try { await api('POST', '/v1/mod/reports/' + el.dataset.id, { action: 'delete', reason: o.reason }); App.refresh(); } catch (e) { fail(e); } }, 'Видалити'); },
      modblock(el) { pickReason('Видалити й закрити надсилання', async o => { try { await api('POST', '/v1/mod/reports/' + el.dataset.id, { action: 'block', reason: o.reason, days: Number(o.days), wipe: o.wipe }); App.refresh(); } catch (e) { fail(e); } }, 'Готово', DAYS); },
      modfree: act(async el => { await api('POST', '/v1/mod/user/' + el.dataset.code, { action: 'unblock' }); App.refresh(); }),
    },
  };
  App.chatOn = on;
  /* на главной: есть ли новые сообщения в комнатах, куда человек уже заходил */
  App.chatCard = () => { const n = Object.values(unread).reduce((a, b) => a + b, 0) + ((info && info.notices) || []).length; return n ? `<button class="tile" data-go="chat" style="flex-direction:row;align-items:center;min-height:0;border-color:var(--accent)"><span class="badge-ico">${ico('message-circle')}</span><span style="flex:1"><b>Нове в чаті</b><br><span>Нових повідомлень: ${n > 99 ? '99+' : n}</span></span>${ico('chevron-right')}</button>` : ''; };
  App.chatCheck = () => check().then(() => { if (App.chatCard() && (location.hash === '' || location.hash === '#home') && !document.querySelector('.overlay:not(.out)')) App.refresh(); }).catch(() => { });
  if (on() && joined()) setTimeout(App.chatCheck, 2500);
})();
