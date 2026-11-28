/* Создано tools/build-uk.js — не править вручную. */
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
    const i = t.indexOf(PREFIX); if (i < 0) throw new Error('Це не код «Опори». Скопіюйте код повністю, починаючи з OPORA1:');
    t = t.slice(i + PREFIX.length);
    const bytes = unb64(t.slice(1));
    const raw = t[0] === 'z' ? await pipe(bytes, new DecompressionStream('gzip')) : bytes;
    const d = JSON.parse(new TextDecoder().decode(raw));
    if (!d || !d.data || !Array.isArray(d.data.tx)) throw new Error('Код пошкоджено. Скопіюйте його ще раз повністю.');
    return d;
  }
  const count = d => (d.tx || []).length + (d.recurring || []).length + (d.events || []).length + (d.goals || []).length + (d.shopping || []).length;

  async function accept(text) {
    try { incoming = await readCode(text); App.refresh(); }
    catch (e) { UI.toast(e.message || 'Не вдалося прочитати код', 'circle-alert'); }
  }

  App.views.sync = {
    title: 'Перенесення на інший пристрій', back: 'settings',
    render(el) {
      if (incoming) {
        const d = incoming.data, when = incoming.at ? new Date(incoming.at).toLocaleString('uk-UA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
        el.innerHTML = `<div class="card"><h2>Дані отримано</h2>
          <p>У коді: записів — <b>${count(d)}</b>${d.profile && d.profile.name ? `, картка: <b>${esc(d.profile.name)}</b>` : ''}${when ? `, збережено ${esc(when)}` : ''}.</p>
          <p>На цьому пристрої зараз записів — <b>${count(Store.s)}</b>.</p>
          <div class="stack" style="margin-top:1rem">
            <button class="btn block" style="min-height:3.6rem" data-act="merge">${ico('plus')}Об’єднати з тим, що вже є тут</button>
            <button class="btn soft block" style="min-height:3.6rem" data-act="replace">${ico('repeat')}Замінити все на цьому пристрої</button>
            <button class="btn ghost block" data-act="cancel">Скасувати</button></div>
          <p class="muted small" style="margin-top:.8rem">«Об’єднати» нічого не видаляє: додає записи, яких тут немає. «Замінити» робить цей пристрій точною копією другого.</p></div>`;
        el.classList.add('stack'); return;
      }
      el.innerHTML = `
        <div class="note info">${ico('info')}<div>Реєстрація не потрібна. Ваші записи перетворюються на код — довгий рядок літер. Перешліть його самому собі (WhatsApp, Telegram, пошта) і вставте на другому пристрої. Записи більше нікуди не надсилаються.</div></div>
        <div class="card"><div class="row" style="flex-wrap:nowrap"><span class="badge-ico">${ico('upload')}</span><h2 style="flex:1;margin:0">1. З цього пристрою</h2></div>
          <p class="muted" style="margin-top:.6rem">Тут записів: ${count(Store.s)}. Створіть код і надішліть його собі.</p>
          <div class="row">${UI.isAndroid() ? `<button class="btn" style="min-height:3.4rem" data-act="share">${ico('message-circle')}Надіслати код собі</button>` : ''}
            <button class="btn ${UI.isAndroid() ? 'soft' : ''}" style="min-height:3.4rem" data-act="copy">${ico('copy')}Скопіювати код</button>
            <button class="btn ghost" style="min-height:3.4rem" data-act="file">${ico('download')}Зберегти файлом</button></div></div>
        <div class="card"><div class="row" style="flex-wrap:nowrap"><span class="badge-ico green">${ico('download')}</span><h2 style="flex:1;margin:0">2. На цей пристрій</h2></div>
          <p class="muted" style="margin-top:.6rem">Вставте сюди код, отриманий з іншого пристрою.</p>
          <label class="field"><textarea id="sync-code" rows="4" placeholder="OPORA1:…" style="font-family:monospace;font-size:.85rem">${esc(pasted)}</textarea></label>
          <div class="row"><button class="btn" style="min-height:3.4rem" data-act="paste">${ico('check')}Прийняти код</button><button class="btn ghost" style="min-height:3.4rem" data-act="pick">${ico('upload')}Обрати файл</button></div></div>
        ${App.flowHtml ? App.flowHtml('sync') : ''}
        <div class="card flat"><h3>Як користуватися двома пристроями</h3><ol class="in" style="margin:.5rem 0 0;padding-left:1.3rem"><li>Вносьте записи там, де зручно.</li><li>Раз на тиждень або після важливих змін зробіть перенесення на другий пристрій і оберіть «Об’єднати».</li><li>Код — це ваші особисті дані. Надсилайте його лише собі й видаліть повідомлення після перенесення.</li></ol></div>`;
      el.classList.add('stack');
    },
    onInput(e) { if (e.target.id === 'sync-code') pasted = e.target.value; },
    actions: {
      async copy() { UI.copy(await makeCode()); },
      async share() { window.AndroidBridge.shareText(await makeCode()); },
      file() { UI.saveFile(`opora-perenos-${Store.today()}.json`, 'application/json', JSON.stringify({ app: 'opora', at: new Date().toISOString(), data: Store.s })); UI.toast('Файл збережено'); },
      paste() { const t = document.getElementById('sync-code').value; if (!t.trim()) { UI.toast('Спочатку вставте код', 'circle-alert'); return; } accept(t); },
      pick() { UI.pickFile('.json,application/json,text/plain', accept); },
      cancel() { incoming = null; App.refresh(); },
      replace() { UI.confirmBox('Усі записи на цьому пристрої буде замінено. Продовжити?', 'Замінити', () => { Store.importJSON(JSON.stringify(incoming.data)); incoming = null; pasted = ''; App.applySettings(); App.syncNotify && App.syncNotify(); UI.toast('Дані перенесено'); App.go('home'); }); },
      merge() { const n = Store.merge(incoming.data); incoming = null; pasted = ''; App.syncNotify && App.syncNotify(); UI.toast('Об’єднано. Додано записів: ' + n); App.go('home'); },
    },
  };
})();
