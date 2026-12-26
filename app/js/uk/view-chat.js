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
  const drafts = {}, photos = new Map();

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
  function fail(e) {
    if (e.name === 'AbortError' || !e.code) { UI.toast('Не вийшло: немає зв’язку із сервером', 'wifi'); return; }
    if (e.code === 'blocked') { UI.modal({ title: 'Ви поки не можете писати', body: blockedHtml(e.data) }); return; }
    UI.toast(ERR[e.code] || 'Не вийшло. Спробуйте пізніше', 'info'); if (e.code === 'auth') App.refresh();
  }
  const blockedHtml = b => `<p>Модератор закрив вам надсилання повідомлень. Читати чат можна.</p>${b.reason ? `<p>Причина: <b>${esc(WHY[b.reason] || WHY.other)}</b></p>` : ''}${b.until && !far(b.until) ? `<p>До: <b>${esc(day(b.until))}</b></p>` : ''}<p>Не згодні? Напишіть нам: <b>${MAIL}</b>. Вкажіть код учасника: <b>${esc(me.code || '')}</b></p>`;

  /* --- комнаты --- */
  const P = () => window.PLACE;
  const TOPICS = [['health', 'Здоров’я', 'heart-pulse', 'лікарі, ліки, поради'], ['leisure', 'Дозвілля', 'sparkles', 'зустрічі, прогулянки, хобі'], ['auto', 'Авто і мото', 'car', 'авто, ремонт, права'],
    ['docs', 'Документи й відомства', 'file-text', 'листи, допомоги, запитання'], ['housing', 'Житло', 'house', 'квартири, переїзд'], ['work', 'Підробіток', 'briefcase', 'вакансії, міні-джоб'], ['talk', 'Просто поговорити', 'message-circle', 'про все']];
  function rooms() {
    const p = P();
    return [
      ['Де ви живете', [[`city_${p.id}`, 'Моє місто: ' + (p.town || p.name), 'map-pin', 'усі, хто обрав це місто'], [`land_${p.land}`, 'Моя земля: ' + p.landName, 'landmark', 'усі з вашої землі']]],
      ['Віддам і продам', [[`flea_${p.land}`, 'Барахолка: ' + p.landName, 'shopping-cart', 'продам, куплю, обміняю — можна з фото'], [`free_${p.id}`, 'Речі задарма: ' + (p.town || p.name), 'gift', 'віддам безкоштовно, прийму в дар']]],
      ['Теми для всієї Німеччини', TOPICS.map(t => [`topic_${t[0]}`, t[1], t[2], t[3]])],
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
  const quote = r => `<div class="msg-q">${r.name ? `<b>${esc(r.name)}</b> ${esc(r.text) || ico('image')}` : 'Повідомлення видалено'}</div>`;
  const moder = () => !!(info && info.moder);
  const msgHtml = m => `<div class="msg ${m.mine ? 'mine' : ''}" data-id="${m.id}">
      <div class="msg-h"><b>${esc(m.name || '?')}</b>${m.mod ? '<span class="pill">модератор</span>' : ''}${m.place ? `<span class="muted">${esc(m.place)}</span>` : ''}<span class="muted small msg-time">${timeOf(m.at)}</span></div>
      ${m.reply ? quote(m.reply) : ''}${m.photo ? `<button class="msg-ph" data-act="photo" data-id="${m.id}" aria-label="Відкрити фото"><img class="msg-img" data-ph="${m.id}" alt="Фото"></button>` : ''}${m.text ? `<div class="msg-t">${esc(m.text)}</div>` : ''}
      <div class="msg-a">${m.mine ? `<button class="btn ghost sm" data-act="menu" data-id="${m.id}">${ico('trash-2')}Видалити</button>` : `<button class="btn ghost sm" data-act="reply" data-id="${m.id}">${ico('message-circle')}Відповісти</button><button class="btn ghost sm" data-act="menu" data-id="${m.id}">${ico('flag')}Скарга</button>`}</div></div>`;
  const listHtml = () => { const v = msgs.filter(m => !hidden().includes(m.code) || !m.code); return (more ? `<button class="btn ghost" data-act="older">${ico('clock')}Показати старіші</button>` : '') + (v.length ? v.map(msgHtml).join('') : `<div class="empty">${ico('message-circle')}<div>${ready ? 'Повідомлень поки немає. Напишіть першим!' : 'Завантажую повідомлення…'}</div></div>`); };
  const viewOf = b => new Promise((ok, bad) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = bad; f.readAsDataURL(b); });
  function loadPhotos(box) {
    box.querySelectorAll('img[data-ph]').forEach(async i => {
      const id = i.dataset.ph, set = src => { const l = document.getElementById('chat-list'), low = l && l.scrollHeight - l.scrollTop - l.clientHeight < 80; i.onload = () => { if (low) l.scrollTop = l.scrollHeight; }; i.src = src; };
      if (!photos.has(id)) photos.set(id, api('GET', '/v1/photo/' + id).then(viewOf)); if (photos.size > 60) photos.delete(photos.keys().next().value);
      try { set(await photos.get(id)); } catch (e) { photos.delete(id); }
    });
  }
  function paint(down) {
    const box = document.getElementById('chat-list'); if (!box) return;
    const low = box.scrollHeight - box.scrollTop - box.clientHeight < 80, top = box.scrollTop;
    box.innerHTML = listHtml(); box.scrollTop = down || low ? box.scrollHeight : top; loadPhotos(box);
    if (low || down) seen(); const e = document.getElementById('chat-err'); if (e) e.hidden = net;
  }
  const seen = () => { const l = msgs[msgs.length - 1]; if (!l || !room) return; me.last = me.last || {}; if ((me.last[room] || 0) < l.id) { me.last[room] = l.id; keep(); } delete unread[room]; };
  function merge(list) { for (const m of list) { const i = msgs.findIndex(x => x.id === m.id); if (m.gone) { if (i >= 0) msgs.splice(i, 1); msgs.forEach(x => { if (x.reply && x.reply.id === m.id) x.reply = { id: m.id, name: '', text: '' }; }); } else if (i >= 0) msgs[i] = m; else msgs.push(m); } msgs.sort((a, b) => a.id - b.id); }
  const stop = () => { if (loop) loop.abort(); loop = null; };
  const sleep = (ms, sig) => new Promise(ok => { const t = setTimeout(ok, ms); sig.addEventListener('abort', () => { clearTimeout(t); ok(); }); });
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
    const want = Object.entries(me.last || {}).slice(-40).map(([r, l]) => r + ':' + l); unread = want.length ? await api('GET', '/v1/unread?rooms=' + want.join(',')) : {};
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
    <li>На погане повідомлення натисніть «Поскаржитися» — його перевірить модератор.</li></ul>`;
  const KEEPS = `<ul><li>Сервер зберігає ваше ім’я в чаті, місто, повідомлення та фото. Телефон, пошту й пароль чат не запитує.</li><li>Повідомлення видаляються самі через 180 днів, оголошення барахолки — через 60 днів.</li><li>Усе своє можна завантажити або видалити: унизу списку кімнат.</li></ul>`;

  function joinHtml() {
    return `<div class="card"><h2>${ico('message-circle')} Правила чату</h2>${RULES}<h3>Що зберігається</h3>${KEEPS}
      <label class="field"><span>Як вас називати в чаті (ім’я або псевдонім)</span><input id="chat-name" maxlength="30" autocomplete="off" value="${esc(me.name || '')}" placeholder="наприклад, Галина з Кельна"></label>
      <label class="row chat-ok"><input type="checkbox" id="chat-ok"><span>Я погоджуюся з правилами. Мої повідомлення, ім’я в чаті та місто зберігаються на сервері чату в Німеччині й видні іншим користувачам.</span></label>
      <button class="btn" data-act="join" style="margin-top:.8rem">${ico('check')}Увійти в чат</button></div>`;
  }
  const roomBtn = r => `<button class="item big" data-go="chat/${r[0]}"><span class="badge-ico">${ico(r[2])}</span><span class="body"><b>${esc(r[1])}</b><span>${esc(r[3])}</span></span>${unread[r[0]] ? `<span class="pill red">${unread[r[0]] > 99 ? '99+' : unread[r[0]]}</span>` : ''}${ico('chevron-right')}</button>`;
  function homeHtml() {
    const known = rooms().flatMap(g => g[1].map(r => r[0])), others = Object.keys(unread).filter(r => unread[r] && !known.includes(r));
    return `<div id="chat-err" class="note warn" ${net ? 'hidden' : ''}>${ico('wifi')}<div>Немає зв’язку із сервером. Перевірте інтернет — повідомлення з’являться, коли зв’язок повернеться.</div></div>` + (info && info.blocked ? `<div class="note warn"><div>${blockedHtml(info.blocked)}</div></div>` : '') +
      (moder() ? `<div class="card"><h2>${ico('shield')} Модератор</h2><button class="item big" data-go="chat/mod"><span class="badge-ico amber">${ico('flag')}</span><span class="body"><b>Скарги</b><span>перевірити повідомлення</span></span>${info.reports ? `<span class="pill red">${info.reports}</span>` : ''}${ico('chevron-right')}</button></div>` : '') +
      rooms().concat(others.length ? [['Інші кімнати', others.map(r => [r, roomName(r), 'message-circle', 'є нові повідомлення'])]] : []).map(g => `<div class="card"><h2>${esc(g[0])}</h2><div class="list">${g[1].map(roomBtn).join('')}</div></div>`).join('') +
      `<div class="card"><h2>Мої дані в чаті</h2><p>Ваше ім’я в чаті: <b>${esc(me.name)}</b></p>
        <div class="row"><button class="btn soft" data-act="rename">${ico('pencil')}Змінити ім’я</button>${hidden().length ? `<button class="btn ghost" data-act="unhide">${ico('eye')}Показати прихованих людей</button>` : ''}<button class="btn ghost" data-act="mine">${ico('download')}Завантажити мої дані</button><button class="btn ghost" data-act="leave">${ico('trash-2')}Видалити мене з чату</button></div>
        <details class="acc"><summary><span class="badge-ico">${ico('info')}</span>Правила чату<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${RULES}${KEEPS}</div></details>
        <p class="small muted">Код учасника (для модератора): <b>${esc(me.code || '—')}</b></p><button class="btn ghost sm" data-act="${moder() ? 'modout' : 'modin'}">${moder() ? 'Вийти з режиму модератора' : 'Вхід для модератора'}</button></div>`;
  }
  async function modPage(el) {
    el.innerHTML = `<div class="card"><p class="muted">Завантажую…</p></div>`;
    try {
      const [a, b] = await Promise.all([api('GET', '/v1/mod/reports'), api('GET', '/v1/mod/blocked')]); if (location.hash !== '#chat/mod') return;
      el.innerHTML = `<div class="card"><h2>${ico('flag')} Скарги</h2>${a.reports.length ? a.reports.map(r => `<div class="msg mod"><div class="msg-h"><b>${esc(r.name)}</b><span class="muted">${esc(roomName(r.room))}</span><span class="muted small msg-time">${timeOf(r.at)}</span></div>
          ${r.photo ? `<img class="msg-img" data-mph="${r.id}" alt="Фото">` : ''}<div class="msg-t">${esc(r.text)}</div>
          <p class="small">Скарг: <b>${r.n}</b> · ${r.reasons.map(x => esc(WHY[x] || x)).join(', ')}${r.before ? ` · <b>раніше видаляли: ${r.before}</b>` : ''}</p>${r.comments.map(c => `<p class="small muted">«${esc(c)}»</p>`).join('')}${r.gone ? `<p class="small"><span class="pill amber">${r.gone === 'auto' ? 'приховано до вашого рішення' : 'вже видалено'}</span></p>` : ''}
          <div class="row"><button class="btn soft" data-act="modkeep" data-id="${r.id}">${ico('check')}Залишити</button><button class="btn danger" data-act="moddel" data-id="${r.id}">${ico('trash-2')}Видалити</button>${r.code ? `<button class="btn ghost" data-act="modblock" data-id="${r.id}">${ico('ban')}Видалити й закрити надсилання</button>` : ''}</div></div>`).join('') : `<div class="empty">${ico('circle-check')}<div>Скарг немає</div></div>`}</div>
        <div class="card"><h2>${ico('ban')} Кому закрито надсилання</h2>${b.users.length ? `<div class="list">${b.users.map(u => `<div class="item"><span class="body"><b>${esc(u.name)}</b><span>${esc(WHY[u.reason] || '')}${far(u.until) ? '' : ' · ' + esc(day(u.until))}</span></span><button class="btn ghost sm" data-act="modfree" data-code="${esc(u.code)}">Відкрити</button></div>`).join('')}</div>` : '<p class="muted">Нікому</p>'}</div>`;
      el.querySelectorAll('img[data-mph]').forEach(async i => { try { i.src = await viewOf(await api('GET', '/v1/mod/photo/' + i.dataset.mph)); } catch (e) { i.remove(); } });
    } catch (e) { el.innerHTML = `<div class="card"><p>Не вдалося завантажити скарги.</p><button class="btn" data-act="again">Спробувати ще раз</button></div>`; }
  }
  const act = f => async btn => { if (btn && btn.disabled) return; if (btn) btn.disabled = true; try { await f(btn); } catch (e) { fail(e); } if (btn) btn.disabled = false; };
  const find = el => msgs.find(x => x.id === Number(el.dataset.id));

  App.views.chat = {
    title: p => p === 'mod' ? 'Скарги' : p ? roomName(p) : 'Чат',
    back: p => p ? 'chat' : null,
    leave() { const t = document.getElementById('chat-text'); if (t && room) drafts[room] = t.value; stop(); room = ''; },
    render(el, p) {
      const t0 = document.getElementById('chat-text'); if (t0 && room) drafts[room] = t0.value; stop(); el.classList.add('stack');
      if (!on()) {
        el.innerHTML = `<div class="card"><h2>${ico('message-circle')} Чат незабаром запрацює</h2><p>Тут можна буде спілкуватися з іншими користувачами «Опори»: у кімнаті свого міста, своєї землі та за темами — здоров’я, дозвілля, авто, барахолка, речі задарма.</p><p class="muted">Сервер для чату ще підключається. Щойно він запрацює, чат з’явиться після оновлення застосунку.</p></div>`;
        return;
      }
      if (!joined()) { room = ''; el.innerHTML = joinHtml(); return; }
      if (p === 'mod') { room = ''; modPage(el); return; }
      if (!p) { room = ''; el.innerHTML = homeHtml(); const at = location.hash; check().then(() => { net = true; if (location.hash === at && !document.querySelector('.overlay:not(.out)')) { el.innerHTML = homeHtml(); notices(); } }, e => { if (e.code === 'auth') { App.refresh(); return; } net = false; const w = document.getElementById('chat-err'); if (w) w.hidden = false; }); return; }
      if (!/^(city|land|topic|flea|free)_[a-z0-9]+$/.test(p)) { App.go('chat'); return; }
      if (room !== p) { room = p; msgs = []; rev = 0; more = false; ready = false; reply = null; photo = ''; }
      el.innerHTML = `<div class="card chat-room"><div id="chat-err" class="note warn" hidden>${ico('wifi')}<div>Немає зв’язку із сервером. Перевірте інтернет — повідомлення з’являться, коли зв’язок повернеться.</div></div>${photoRoom(p) ? '<p class="small muted">Платіть лише під час зустрічі, коли річ у вас у руках.</p>' : ''}<div id="chat-list" class="chat-list" tabindex="0" aria-label="Повідомлення">${listHtml()}</div>
        <div id="chat-att"></div><div class="chat-in"><textarea id="chat-text" rows="2" maxlength="1000" placeholder="Повідомлення…" aria-label="Повідомлення">${esc(drafts[p] || '')}</textarea>
        <div class="chat-btns">${photoRoom(p) ? `<label class="btn ghost" tabindex="0">${ico('image')}Фото<input type="file" accept="image/*" data-chatphoto hidden></label>` : ''}<button class="btn" data-act="send">${ico('send')}Надіслати</button></div></div></div>`;
      attach(); if (ready) paint(true); run(p); if (!info) check().catch(() => { });
      const box = document.getElementById('chat-list'); box.addEventListener('scroll', () => { if (box.scrollHeight - box.scrollTop - box.clientHeight < 80) seen(); }, { passive: true });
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
      older: act(async () => { const r = await api('GET', `/v1/rooms/${room}?before=${msgs.length ? msgs[0].id : 0}`), b = document.getElementById('chat-list'), h = b.scrollHeight - b.scrollTop; msgs = r.msgs.concat(msgs); more = r.more; paint(false); b.scrollTop = b.scrollHeight - h; }),
      nophoto() { photo = ''; attach(); }, noreply() { reply = null; attach(); },
      reply(el) { reply = find(el) || null; attach(); const t = document.getElementById('chat-text'); if (t) t.focus(); },
      photo(el) { const i = el.querySelector('img'); if (i && i.src) UI.modal({ title: 'Фото', wide: true, body: `<img src="${esc(i.src)}" alt="Фото" style="display:block;max-width:100%;margin:auto">` }); },
      send(btn) {
        const t = document.getElementById('chat-text'), text = t.value.trim().slice(0, 1000), r = room; if (!text && !photo) { t.focus(); return; }
        const go = act(async () => {
          // ключ не меняется, пока сообщение не ушло: при обрыве связи повтор не создаст второе такое же
          if (!me.key || me.keyFor !== r + text) { me.key = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); me.keyFor = r + text; }
          await api('POST', '/v1/rooms/' + r, { text, key: me.key, reply: reply ? reply.id : undefined, photo: photo ? photo.split(',')[1] : undefined });
          me.key = ''; drafts[r] = ''; if (room === r) { t.value = ''; photo = ''; reply = null; attach(); const b = document.getElementById('chat-list'); b.scrollTop = b.scrollHeight; }
        });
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
