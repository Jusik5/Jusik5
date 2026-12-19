/* Создано tools/build-uk.js — не править вручную. */
// Чат пользователей «Опоры»: комнаты своего города, своей земли и тем.
// Черновик для проверки на эмуляторе Firebase; будет переведён на собственный сервер (docs/PLAN-3-NEDELI.md).
// Новые сообщения подгружаются каждые 15 секунд, пока комната открыта.
(function () {
  const { ico, esc } = UI;
  const C = () => window.CHAT_CONFIG || {};
  const on = () => !!(C().apiKey && C().projectId);
  const KEY = 'opora.chat';
  let me = {}; try { me = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) { } };
  let token = '', tokenUntil = 0, timer = null, room = '', msgs = [], last = '', admin = null, busy = false, err = '';

  /* --- адреса сервера (для проверки можно указать эмулятор: CHAT_CONFIG.emu = 'http://127.0.0.1') --- */
  const authUrl = p => (C().emu ? C().emu + ':9099/' : 'https://') + p + '?key=' + encodeURIComponent(C().apiKey);
  const DOCS = () => `projects/${C().projectId}/databases/(default)/documents`;
  const fsUrl = p => (C().emu ? C().emu + ':8080' : 'https://firestore.googleapis.com') + '/v1/' + p;

  async function signIn() {
    if (token && Date.now() < tokenUntil) return token;
    let r;
    if (me.refresh) {
      r = await fetch(authUrl('securetoken.googleapis.com/v1/token'), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(me.refresh) });
      if (r.ok) { const j = await r.json(); token = j.id_token; me.refresh = j.refresh_token; me.uid = j.user_id; tokenUntil = Date.now() + (Number(j.expires_in) - 120) * 1000; keep(); return token; }
    }
    r = await fetch(authUrl('identitytoolkit.googleapis.com/v1/accounts:signUp'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) });
    if (!r.ok) throw new Error('auth ' + r.status);
    const j = await r.json(); token = j.idToken; me.refresh = j.refreshToken; me.uid = j.localId; tokenUntil = Date.now() + (Number(j.expiresIn) - 120) * 1000; keep();
    return token;
  }
  async function api(path, opt = {}) {
    const t = await signIn();
    const r = await fetch(fsUrl(path), Object.assign({}, opt, { headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + t } }));
    if (!r.ok) { const e = new Error('fs ' + r.status); e.status = r.status; throw e; }
    return r.status === 204 ? null : r.json();
  }
  /* поля документа Firestore → обычный объект */
  const plain = d => { const o = { id: d.name.split('/').pop() }; for (const [k, v] of Object.entries(d.fields || {})) o[k] = v.stringValue != null ? v.stringValue : v.timestampValue || v.integerValue || ''; return o; };

  async function load() {
    const q = { structuredQuery: { from: [{ collectionId: 'msgs' }], orderBy: [{ field: { fieldPath: 'at' }, direction: 'DESCENDING' }], limit: 60 } };
    if (last) q.structuredQuery.where = { fieldFilter: { field: { fieldPath: 'at' }, op: 'GREATER_THAN', value: { timestampValue: last } } };
    const res = await api(`${DOCS()}/rooms/${room}:runQuery`, { method: 'POST', body: JSON.stringify(q) });
    const fresh = (res || []).filter(x => x.document).map(x => plain(x.document)).reverse();
    if (fresh.length) { msgs = msgs.concat(fresh.filter(m => !msgs.some(o => o.id === m.id))).slice(-200); last = msgs[msgs.length - 1].at; return true; }
    return false;
  }
  async function send(text, photo) {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), D = DOCS(), P = window.PLACE;
    const f = { uid: { stringValue: me.uid }, name: { stringValue: me.name }, text: { stringValue: text }, place: { stringValue: (P.town || P.de).slice(0, 40) } };
    if (photo) f.photo = { stringValue: photo };
    await api(`${D}:commit`, { method: 'POST', body: JSON.stringify({ writes: [
      { update: { name: `${D}/users/${me.uid}`, fields: {} }, updateMask: { fieldPaths: [] }, updateTransforms: [{ fieldPath: 'last', setToServerValue: 'REQUEST_TIME' }] },
      { update: { name: `${D}/rooms/${room}/msgs/${id}`, fields: f }, currentDocument: { exists: false }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }] }) });
  }
  const isAdmin = async () => { if (admin != null) return admin; try { await api(`${DOCS()}/admins/${me.uid}`); admin = true; } catch (e) { admin = false; } return admin; };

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
  const roomName = id => { for (const g of rooms()) for (const r of g[1]) if (r[0] === id) return r[1]; return 'Чат'; };
  const photoRoom = id => /^(flea|free)_/.test(id);
  const hidden = () => me.hide || [];

  const timeOf = iso => { const d = new Date(iso); if (isNaN(d)) return ''; const t = d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === new Date().toDateString() ? t : d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' }) + ', ' + t; };
  const msgHtml = m => `<div class="msg ${m.uid === me.uid ? 'mine' : ''}" data-id="${esc(m.id)}">
      <div class="msg-h"><b>${esc(m.name || '?')}</b>${m.place ? ` <span class="muted">· ${esc(m.place)}</span>` : ''}<span class="muted small" style="margin-left:auto">${timeOf(m.at)}</span></div>
      ${m.photo && /^data:image\/jpeg;base64,/.test(m.photo) ? `<img class="msg-img" src="${m.photo}" alt="Фото">` : ''}${m.text ? `<div class="msg-t">${esc(m.text)}</div>` : ''}
      <div class="msg-a">${m.uid === me.uid || admin ? `<button class="btn ghost sm" data-act="del" data-id="${esc(m.id)}">${ico('trash-2')}Видалити</button>` : `<button class="btn ghost sm" data-act="report" data-id="${esc(m.id)}">${ico('flag')}Поскаржитися</button><button class="btn ghost sm" data-act="hide" data-uid="${esc(m.uid)}">${ico('ban')}Не показувати</button>`}</div></div>`;
  const listHtml = () => { const v = msgs.filter(m => !hidden().includes(m.uid)); return v.length ? v.map(msgHtml).join('') : `<div class="empty">${ico('message-circle')}<div>Повідомлень поки немає. Напишіть першим!</div></div>`; };
  function paint(scroll) {
    const box = document.getElementById('chat-list'); if (!box) return;
    const near = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    box.innerHTML = listHtml();
    if (scroll || near) box.scrollTop = box.scrollHeight;
    const e = document.getElementById('chat-err'); if (e) { e.hidden = !err; e.innerHTML = err ? `${ico('wifi')}<div>${err}</div>` : ''; }
  }
  async function poll(first) {
    if (busy || document.hidden) return; busy = true;
    try { const ch = await load(); err = ''; if (ch || first) paint(first); }
    catch (e) { err = e.status === 403 ? 'Немає доступу до цієї кімнати.' : 'Немає зв’язку із сервером. Перевірте інтернет — повідомлення з’являться, коли зв’язок повернеться.'; paint(false); }
    busy = false;
  }
  const stop = () => { if (timer) clearInterval(timer); timer = null; };

  /* фото: уменьшаем до 900 точек и сжимаем, чтобы влезло в сообщение */
  const shrink = file => new Promise((ok, bad) => {
    const fr = new FileReader(); fr.onerror = bad;
    fr.onload = () => { const img = new Image(); img.onerror = bad; img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      let q = 0.7, u = c.toDataURL('image/jpeg', q); while (u.length > 380000 && q > 0.25) { q -= 0.15; u = c.toDataURL('image/jpeg', q); }
      u.length > 380000 ? bad(new Error('big')) : ok(u); }; img.src = fr.result; };
    fr.readAsDataURL(file);
  });
  let photo = '';

  const RULES = `<ul><li>Пишіть ввічливо. Образи, погрози, політична агітація та реклама заборонені — такі повідомлення видаляються, а автора блокують.</li>
    <li>Не пишіть у загальний чат номер телефону, адресу, номер рахунку, дані паспорта чи картки — їх побачать усі.</li>
    <li>Повідомлення бачать усі користувачі застосунку. Свої повідомлення ви можете видалити будь-коли.</li>
    <li>Чат — не заміна лікарю, юристу чи відомству. У разі невідкладної ситуації телефонуйте <b>112</b>.</li>
    <li>На погане повідомлення натисніть «Поскаржитися» — його перевірить модератор.</li></ul>`;

  App.views.chat = {
    title: p => p ? roomName(p) : 'Чат',
    back: p => p ? 'chat' : null,
    leave() { stop(); room = ''; },
    render(el, p) {
      stop(); el.classList.add('stack');
      if (!on()) {
        el.innerHTML = `<div class="card"><h2>${ico('message-circle')} Чат незабаром запрацює</h2><p>Тут можна буде спілкуватися з іншими користувачами «Опори»: у кімнаті свого міста, своєї землі та за темами — здоров’я, дозвілля, авто, барахолка, речі задарма.</p><p class="muted">Сервер для чату ще підключається. Щойно він запрацює, чат з’явиться після оновлення застосунку.</p></div>`;
        return;
      }
      if (!me.agreed || !me.name) {
        el.innerHTML = `<div class="card"><h2>Правила чату</h2>${RULES}
          <label class="field"><span>Як вас називати в чаті (ім’я або псевдонім)</span><input id="chat-name" maxlength="30" value="${esc(me.name || '')}" placeholder="наприклад, Галина з Кельна"></label>
          <label class="row" style="gap:.6rem;align-items:flex-start"><input type="checkbox" id="chat-ok" style="width:1.5rem;height:1.5rem"><span>Я погоджуюся з правилами. Мої повідомлення, ім’я в чаті та місто зберігаються на сервері чату в Німеччині й видні іншим користувачам.</span></label>
          <button class="btn" data-act="join" style="margin-top:.8rem">${ico('check')}Увійти в чат</button>
          <p class="small muted">Докладніше — у «Налаштування» → «Конфіденційність».</p></div>`;
        return;
      }
      if (!p) {
        el.innerHTML = rooms().map(g => `<div class="card"><h2>${esc(g[0])}</h2><div class="list">${g[1].map(r => `<button class="item big" data-go="chat/${r[0]}"><span class="badge-ico">${ico(r[2])}</span><span class="body"><b>${esc(r[1])}</b><span>${esc(r[3])}</span></span>${ico('chevron-right')}</button>`).join('')}</div></div>`).join('') +
          `<div class="card"><div class="row"><span style="flex:1">Ваше ім’я в чаті: <b>${esc(me.name)}</b></span><button class="btn ghost sm" data-act="rename">${ico('pencil')}Змінити</button></div>
          <details class="acc"><summary><span class="badge-ico">${ico('info')}</span>Правила чату<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${RULES}</div></details>
          <p class="small muted">Код учасника (для модератора): ${esc((me.uid || '—').slice(0, 10))}</p></div>`;
        return;
      }
      if (!/^(city|land|topic|flea|free)_[a-z0-9]+$/.test(p)) { App.go('chat'); return; }
      if (room !== p) { room = p; msgs = []; last = ''; }
      el.innerHTML = `<div class="card chat-room"><div id="chat-err" class="note warn" hidden></div><div id="chat-list" class="chat-list">${listHtml()}</div>
        <div class="chat-in">${photoRoom(p) ? `<label class="btn ghost icon" aria-label="Фото">${ico('image')}<input type="file" accept="image/*" data-chatphoto hidden></label>` : ''}
          <textarea id="chat-text" rows="2" maxlength="1000" placeholder="Повідомлення…"></textarea><button class="btn" data-act="send" aria-label="Надіслати">${ico('send')}</button></div>
        <div id="chat-photo" class="small muted" hidden></div></div>`;
      isAdmin().then(a => { if (a) paint(false); });
      poll(true); timer = setInterval(() => poll(false), 15000);
      const f = el.querySelector('[data-chatphoto]');
      if (f) f.onchange = async () => { const file = f.files[0]; if (!file) return; try { photo = await shrink(file); const b = document.getElementById('chat-photo'); b.hidden = false; b.innerHTML = `${ico('image')} Фото готове до надсилання <button class="btn ghost sm" data-act="nophoto">${ico('x')}</button>`; } catch (e) { UI.toast('Не вдалося прочитати фото', 'info'); } };
    },
    actions: {
      async join() {
        const n = (document.getElementById('chat-name').value || '').trim().replace(/\s+/g, ' ');
        if (n.length < 2) { UI.toast('Впишіть ім’я — хоча б 2 літери', 'info'); return; }
        if (!document.getElementById('chat-ok').checked) { UI.toast('Позначте згоду з правилами', 'info'); return; }
        me.name = n.slice(0, 30); me.agreed = 1; keep();
        try { await signIn(); } catch (e) { UI.toast('Немає зв’язку із сервером — спробуйте пізніше', 'wifi'); }
        App.refresh();
      },
      rename() { me.agreed = 0; keep(); App.refresh(); },
      nophoto() { photo = ''; const b = document.getElementById('chat-photo'); b.hidden = true; },
      async send(btn) {
        const t = document.getElementById('chat-text'), text = t.value.trim().slice(0, 1000);
        if (!text && !photo) return;
        btn.disabled = true;
        try { await send(text, photo); t.value = ''; photo = ''; const b = document.getElementById('chat-photo'); if (b) b.hidden = true; await poll(false); paint(true); }
        catch (e) { UI.toast(e.status === 403 ? 'Не надіслано: зачекайте 10 секунд між повідомленнями (або вас заблоковано)' : 'Не надіслано: немає зв’язку із сервером', 'info'); }
        btn.disabled = false;
      },
      del(el) {
        UI.confirmBox('Видалити це повідомлення?', 'Видалити', async () => {
          try { await api(`${DOCS()}/rooms/${room}/msgs/${el.dataset.id}`, { method: 'DELETE' }); msgs = msgs.filter(m => m.id !== el.dataset.id); paint(false); }
          catch (e) { UI.toast('Не вдалося видалити', 'info'); }
        });
      },
      report(el) {
        const m = msgs.find(x => x.id === el.dataset.id); if (!m) return;
        UI.confirmBox('Надіслати скаргу на це повідомлення модератору?', 'Поскаржитися', async () => {
          const D = DOCS(), id = 'r' + Date.now().toString(36);
          try {
            await api(`${D}:commit`, { method: 'POST', body: JSON.stringify({ writes: [{ update: { name: `${D}/reports/${id}`, fields: { room: { stringValue: room }, msg: { stringValue: m.id }, text: { stringValue: (m.text || '[фото]').slice(0, 1000) }, by: { stringValue: me.uid } } }, currentDocument: { exists: false }, updateTransforms: [{ fieldPath: 'at', setToServerValue: 'REQUEST_TIME' }] }] }) });
            UI.toast('Скаргу надіслано. Дякуємо!', 'check');
          } catch (e) { UI.toast('Не вдалося надіслати скаргу', 'info'); }
        });
      },
      hide(el) {
        UI.confirmBox('Більше не показувати повідомлення цієї людини на цьому пристрої?', 'Не показувати', () => { me.hide = hidden().concat(el.dataset.uid).slice(-200); keep(); paint(false); });
      },
    },
  };
  App.chatOn = on;
})();
