/* Перенос данных между телефоном и компьютером без сервера: код (текст) или файл. */
(function () {
  const { ico, esc } = UI;
  const PREFIX = 'OPORA1:';
  let incoming = null, pasted = '';

  const b64 = bytes => { let s = ''; bytes.forEach(b => { s += String.fromCharCode(b); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
  async function pipe(bytes, stream) { const r = new Response(new Blob([bytes]).stream().pipeThrough(stream)); return new Uint8Array(await r.arrayBuffer()); }

  /** Все записи → короткий текстовый код (сжатый). */
  async function makeCode() {
    const data = JSON.stringify({ app: 'opora', at: new Date().toISOString(), data: Store.s });
    const bytes = new TextEncoder().encode(data);
    if (!window.CompressionStream) return PREFIX + 'r' + b64(bytes);
    return PREFIX + 'z' + b64(await pipe(bytes, new CompressionStream('gzip')));
  }
  async function readCode(text) {
    let t = String(text).trim().replace(/\s+/g, '');
    if (t.startsWith('{')) { const d = JSON.parse(text); return d.app === 'opora' ? d : { at: '', data: d }; }
    const i = t.indexOf(PREFIX); if (i < 0) throw new Error('Это не код «Опоры». Скопируйте код целиком, начиная с OPORA1:');
    t = t.slice(i + PREFIX.length);
    const bytes = unb64(t.slice(1));
    const raw = t[0] === 'z' ? await pipe(bytes, new DecompressionStream('gzip')) : bytes;
    const d = JSON.parse(new TextDecoder().decode(raw));
    if (!d || !d.data || !Array.isArray(d.data.tx)) throw new Error('Код повреждён. Скопируйте его ещё раз целиком.');
    return d;
  }
  const count = d => (d.tx || []).length + (d.recurring || []).length + (d.events || []).length + (d.goals || []).length + (d.shopping || []).length;

  async function accept(text) {
    try { incoming = await readCode(text); App.refresh(); }
    catch (e) { UI.toast(e.message || 'Не удалось прочитать код', 'circle-alert'); }
  }

  App.views.sync = {
    title: 'Перенос на другое устройство', back: 'settings',
    render(el) {
      if (incoming) {
        const d = incoming.data, when = incoming.at ? new Date(incoming.at).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
        el.innerHTML = `<div class="card"><h2>Данные получены</h2>
          <p>В коде: записей — <b>${count(d)}</b>${d.profile && d.profile.name ? `, карточка: <b>${esc(d.profile.name)}</b>` : ''}${when ? `, сохранено ${esc(when)}` : ''}.</p>
          <p>На этом устройстве сейчас записей — <b>${count(Store.s)}</b>.</p>
          <div class="stack" style="margin-top:1rem">
            <button class="btn block" style="min-height:3.6rem" data-act="merge">${ico('plus')}Объединить с тем, что уже есть здесь</button>
            <button class="btn soft block" style="min-height:3.6rem" data-act="replace">${ico('repeat')}Заменить всё на этом устройстве</button>
            <button class="btn ghost block" data-act="cancel">Отмена</button></div>
          <p class="muted small" style="margin-top:.8rem">«Объединить» ничего не удаляет: добавляет записи, которых здесь нет. «Заменить» делает это устройство точной копией второго.</p></div>`;
        el.classList.add('stack'); return;
      }
      el.innerHTML = `
        <div class="note info">${ico('info')}<div>Регистрация не нужна. Ваши записи превращаются в код — длинную строку букв. Перешлите её самому себе (WhatsApp, Telegram, почта) и вставьте на втором устройстве. Записи никуда больше не отправляются.</div></div>
        <div class="card"><div class="row" style="flex-wrap:nowrap"><span class="badge-ico">${ico('upload')}</span><h2 style="flex:1;margin:0">1. С этого устройства</h2></div>
          <p class="muted" style="margin-top:.6rem">Здесь записей: ${count(Store.s)}. Создайте код и отправьте его себе.</p>
          <div class="row">${UI.isAndroid() ? `<button class="btn" style="min-height:3.4rem" data-act="share">${ico('message-circle')}Отправить код себе</button>` : ''}
            <button class="btn ${UI.isAndroid() ? 'soft' : ''}" style="min-height:3.4rem" data-act="copy">${ico('copy')}Скопировать код</button>
            <button class="btn ghost" style="min-height:3.4rem" data-act="file">${ico('download')}Сохранить файлом</button></div></div>
        <div class="card"><div class="row" style="flex-wrap:nowrap"><span class="badge-ico green">${ico('download')}</span><h2 style="flex:1;margin:0">2. На это устройство</h2></div>
          <p class="muted" style="margin-top:.6rem">Вставьте сюда код, полученный с другого устройства.</p>
          <label class="field"><textarea id="sync-code" rows="4" placeholder="OPORA1:…" style="font-family:monospace;font-size:.85rem">${esc(pasted)}</textarea></label>
          <div class="row"><button class="btn" style="min-height:3.4rem" data-act="paste">${ico('check')}Принять код</button><button class="btn ghost" style="min-height:3.4rem" data-act="pick">${ico('upload')}Выбрать файл</button></div></div>
        ${App.flowHtml ? App.flowHtml('sync') : ''}
        <div class="card flat"><h3>Как пользоваться двумя устройствами</h3><ol class="in" style="margin:.5rem 0 0;padding-left:1.3rem"><li>Вносите записи там, где удобно.</li><li>Раз в неделю или после важных изменений сделайте перенос на второе устройство и выберите «Объединить».</li><li>Код — это ваши личные данные. Отправляйте его только себе и удалите сообщение после переноса.</li></ol></div>`;
      el.classList.add('stack');
    },
    onInput(e) { if (e.target.id === 'sync-code') pasted = e.target.value; },
    actions: {
      async copy() { UI.copy(await makeCode()); },
      async share() { window.AndroidBridge.shareText(await makeCode()); },
      file() { UI.saveFile(`opora-perenos-${Store.today()}.json`, 'application/json', JSON.stringify({ app: 'opora', at: new Date().toISOString(), data: Store.s })); UI.toast('Файл сохранён'); },
      paste() { const t = document.getElementById('sync-code').value; if (!t.trim()) { UI.toast('Сначала вставьте код', 'circle-alert'); return; } accept(t); },
      pick() { UI.pickFile('.json,application/json,text/plain', accept); },
      cancel() { incoming = null; App.refresh(); },
      replace() { UI.confirmBox('Все записи на этом устройстве будут заменены. Продолжить?', 'Заменить', () => { Store.importJSON(JSON.stringify(incoming.data)); incoming = null; pasted = ''; App.applySettings(); App.syncNotify && App.syncNotify(); UI.toast('Данные перенесены'); App.go('home'); }); },
      merge() { const n = Store.merge(incoming.data); incoming = null; pasted = ''; App.syncNotify && App.syncNotify(); UI.toast('Объединено. Добавлено записей: ' + n); App.go('home'); },
    },
  };
})();
