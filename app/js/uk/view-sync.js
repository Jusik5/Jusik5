/* Создано tools/build-uk.js — не править вручную. */
/* Перенос данных между телефоном и компьютером без сервера: код (текст) или файл. */
(function () {
  const { ico, esc } = UI;
  const PREFIX = 'OPORA1:';
  /* рисунок: телефон и компьютер */
  ART.A.syncpair = '<path class="n" d="M44 14h68v48H44z"/><path class="p" d="M50 20h56v36H50z"/><path class="n" d="M70 62h16v10H70zM58 72h40v6H58z"/><path class="r" d="M8 24h32v56H8z"/><path class="p" d="M13 31h22v38H13z"/><circle class="p" cx="24" cy="74.5" r="2.5"/><path class="y" d="M22 42h50v-9l18 15-18 15v-9H22z"/>';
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
    try { incoming = await readCode(text); App.refresh(); document.getElementById('view').scrollTo({ top: 0, behavior: 'instant' }); }
    catch (e) { UI.toast(e.message || 'Не вдалося прочитати код', 'circle-alert'); }
  }

  App.views.sync = {
    title: 'Перенесення на інший пристрій', back: 'settings',
    render(el) {
      if (incoming) {
        const d = incoming.data, when = incoming.at ? new Date(incoming.at).toLocaleString('uk-UA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
        el.innerHTML = `<section class="fin-part"><h2>Дані отримано</h2>
          <p>У коді: записів — <b>${count(d)}</b>${d.profile && d.profile.name ? `, картка: <b>${esc(d.profile.name)}</b>` : ''}${when ? `, збережено ${esc(when)}` : ''}.</p>
          <p>На цьому пристрої зараз записів — <b>${count(Store.s)}</b>.</p>
          <div class="stack">
            <button class="btn block fin-main" data-act="merge">${ico('plus')}Об’єднати з тим, що вже є тут</button>
            <button class="btn soft block" data-act="replace">${ico('repeat')}Замінити все на цьому пристрої</button>
            <button class="btn ghost block" data-act="cancel">Скасувати</button></div>
          <p style="margin-top:1rem">«Об’єднати» нічого не видаляє: додає записи, яких тут немає. «Замінити» робить цей пристрій точною копією другого.</p></section>`;
        el.classList.add('stack'); return;
      }
      el.innerHTML = `
        <section class="fin-part scan-top">${ART.pic('syncpair', 's')}<p>Реєстрація не потрібна. Ваші записи перетворюються на код — довгий рядок літер. Перешліть його самому собі (WhatsApp, Telegram, пошта) і вставте на другому пристрої. Записи більше нікуди не надсилаються.</p></section>
        <div class="fin-two"><section class="fin-part sync-part"><h2><i>1.</i> З цього пристрою</h2>
          <p>Тут записів: ${count(Store.s)}. Створіть код і надішліть його собі.</p>
          ${UI.isAndroid() ? `<button class="btn block fin-main" data-act="share">Надіслати код собі</button>` : ''}
          <button class="btn block ${UI.isAndroid() ? 'ghost' : 'fin-main'}" data-act="copy">Скопіювати код</button>
          <button class="btn ghost block" data-act="file">Зберегти файлом</button></section>
        <section class="fin-part sync-part"><h2><i>2.</i> На цей пристрій</h2>
          <p>Вставте сюди код, отриманий з іншого пристрою.</p>
          <label class="field"><textarea id="sync-code" rows="3" placeholder="OPORA1:…">${esc(pasted)}</textarea></label>
          <button class="btn block fin-main" data-act="paste">Прийняти код</button><button class="btn ghost block" data-act="pick">Обрати файл</button></section></div>
        ${App.flowHtml ? App.flowHtml('sync') : ''}
        <section class="fin-part"><h2>Як користуватися двома пристроями</h2><ol class="fin-steps"><li>Вносьте записи там, де зручно.</li><li>Раз на тиждень або після важливих змін зробіть перенесення на другий пристрій і оберіть «Об’єднати».</li><li>Код — це ваші особисті дані. Надсилайте його лише собі й видаліть повідомлення після перенесення.</li></ol></section>`;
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
