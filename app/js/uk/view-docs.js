/* Создано tools/build-uk.js — не править вручную. */
/* Документы: готовые письма на немецком с подстановкой данных и словарь полей анкет. */
(function () {
  const { ico, esc } = UI;
  const T = () => window.TEMPLATES;
  const docs = () => (Store.s.docs = Store.s.docs || {});
  const deDate = () => new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

  function values(t) {
    const d = docs(), v = Object.assign({}, d[t.id] || {});
    const pre = App.docPreset; if (pre && pre.id === t.id && window.RECIPIENTS[pre.to]) { v.to = window.RECIPIENTS[pre.to]; v.mail = (window.RECIPIENT_MAIL || {})[pre.to] || ''; App.docPreset = null; }
    if (v.to == null) v.to = window.RECIPIENTS[t.to];
    if (v.mail == null) v.mail = (window.RECIPIENT_MAIL || {})[t.to] || '';
    if (v.az == null) v.az = (d._az || {})[t.to] || '';
    for (const f of t.fields) if (v[f[0]] == null) v[f[0]] = '';
    return v;
  }
  function fill(text, v) {
    return text.replace(/\{\{\?(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (m, k, inner) => (v[k] || '').trim() ? inner : '')
      .replace(/\{\{(\w+)\}\}/g, (m, k) => (v[k] || '').trim() || '…');
  }
  function letter(t, v) {
    const p = Store.s.profile, all = Object.assign({ name: p.name, address: p.address, birth: p.birth, phone: p.phone, date: deDate() }, v);
    const sender = [p.name || '[Vorname Name]', ...(p.address || '[Straße Hausnummer, PLZ Ort]').split(/,\s*/), p.phone ? 'Tel.: ' + p.phone : ''].filter(Boolean).join('\n');
    const head = [p.birth ? 'Geburtsdatum: ' + p.birth : '', v.az ? 'Aktenzeichen: ' + v.az : ''].filter(Boolean).join('\n');
    const greet = t.greeting != null ? t.greeting : 'Sehr geehrte Damen und Herren,', close = t.closing != null ? t.closing : 'Mit freundlichen Grüßen';
    return [sender, '', v.to.trim(), '', `Trier, ${deDate()}`, '', t.subj.toUpperCase() === t.subj ? t.subj : t.subj, head, '', greet, greet ? '' : null, fill(t.body, all), '', close, '', '', '_________________________', p.name || '(Unterschrift)']
      .filter(x => x !== null && !(x === '' && false)).join('\n').replace(/\n{4,}/g, '\n\n\n');
  }

  const fieldHtml = (f, v) => {
    const [k, label, ph, opts] = f, val = v[k] || '';
    const long = (opts && opts.some(o => o.length > 40)) || ph.length > 40;
    return `<label class="field"><span>${esc(label)}</span>
      ${opts ? `<select data-preset="${k}"><option value="">— виберіть готовий варіант —</option>${opts.filter(Boolean).map(o => `<option>${esc(o)}</option>`).join('')}</select>` : ''}
      ${long ? `<textarea data-f="${k}" placeholder="${esc(ph)}" style="${opts ? 'margin-top:.4rem' : ''}">${esc(val)}</textarea>` : `<input data-f="${k}" value="${esc(val)}" placeholder="${esc(ph)}" style="${opts ? 'margin-top:.4rem' : ''}">`}</label>`;
  };

  /** Подробное пояснение к письму простыми словами. */
  function moreHtml(t) {
    const m = (window.DOC_MORE || {})[t.id];
    if (!m) return `<div class="note info no-print">${ico('info')}<div>${esc(t.ru)}</div></div>`;
    const row = (icon, cls, title, text) => `<div class="explain-row"><span class="badge-ico ${cls}">${ico(icon)}</span><div><b>${title}</b><p>${esc(text)}</p></div></div>`;
    return `<div class="card no-print explain"><p class="lead">${esc(t.ru)}</p>
      ${row('circle-help', '', 'Що це і навіщо', m.what)}${row('clock', 'amber', 'Коли подавати', m.when)}${row('arrow-right', 'green', 'Що буде далі', m.next)}${row('triangle-alert', 'red', 'На що звернути увагу', m.warn)}</div>`;
  }

  function renderTemplate(el, t) {
    const v = values(t), p = Store.s.profile;
    el.innerHTML = `
      ${moreHtml(t)}
      <div class="grid g2">
        <div class="stack no-print">
          <div class="card"><h2>1. Мої дані</h2>
            <label class="field"><span>Ім’я та прізвище (латиницею)</span><input data-p="name" value="${esc(p.name || '')}" placeholder="Anna Petrenko"></label>
            <label class="field"><span>Адреса</span><input data-p="address" value="${esc(p.address || '')}" placeholder="Saarstraße 10, 54290 Trier"></label>
            <div class="grid" style="grid-template-columns:1fr 1fr;gap:.6rem"><label class="field"><span>Дата народження</span><input data-p="birth" value="${esc(p.birth || '')}" placeholder="05.03.1950"></label>
            <label class="field"><span>Телефон</span><input data-p="phone" value="${esc(p.phone || '')}" placeholder="0151 …"></label></div>
            <label class="field" style="margin:0"><span>Номер справи (Aktenzeichen) — з їхніх листів</span><input data-f="az" value="${esc(v.az)}" placeholder="якщо є"></label></div>
          <div class="card"><h2>2. Що написати</h2>
            ${t.fields.map(f => fieldHtml(f, v)).join('') || '<p class="muted">У цьому листі нічого доповнювати не потрібно.</p>'}
            <label class="field"><span>Кому: оберіть відомство або впишіть адресу нижче</span><select data-to>${[['', '— обрати готову адресу —']].concat(window.RECIPIENT_LIST || []).map(o => `<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select>
              <textarea data-f="to" rows="4" style="margin-top:.4rem">${esc(v.to)}</textarea></label>
            <label class="field" style="margin:0"><span>Електронна пошта отримувача (для надсилання e-mail)</span><input data-f="mail" type="email" value="${esc(v.mail)}" placeholder="name@beispiel.de"></label></div>
          ${t.attach ? `<div class="card"><h2>Що додати</h2><ul class="in" style="margin:0;padding-left:1.2rem">${t.attach.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>` : ''}
          ${t.tip ? `<div class="note">${ico('info')}<div>${esc(t.tip)}</div></div>` : ''}
        </div>
        <div class="stack">
          <div class="row no-print"><h2 style="flex:1">3. Готовий лист</h2></div>
          <pre class="letter" id="letter">${esc(letter(t, v))}</pre>
          <div class="row no-print"><button class="btn" data-act="print">${ico('file-text')}Друк</button><button class="btn soft" data-act="copy">${ico('copy')}Копіювати</button><button class="btn ghost" data-act="save">${ico('download')}Зберегти</button></div>
          <div class="card no-print"><h3 style="margin-bottom:.6rem">Надіслати електронною поштою</h3>
            <div class="row"><button class="btn accent" data-act="mail">${ico('mail')}Поштова програма</button><button class="btn soft" data-act="gmail">${ico('mail')}Gmail</button></div>
            <p class="small muted" style="margin:.7rem 0 0">Відкриється новий лист із готовим текстом і темою — перевірте і натисніть «Надіслати». E-mail підходить для запитань, повідомлень і запису на прийом. <b>Заяви з терміном і Widerspruch</b> надсилайте на папері з підписом (або додайте до e-mail фото підписаного листа і все одно віднесіть оригінал).</p></div>
          <div class="note no-print">${ico('pencil')}<div>Роздрукуйте, <b>підпишіть власноруч</b>, зробіть копію для себе. Здайте особисто під штамп або надішліть рекомендованим листом (Einschreiben). Текст у «…» та [дужках] замініть своїми даними.</div></div>
        </div>
      </div>`;
  }

  function current() { return T().find(x => x.id === decodeURIComponent(location.hash.slice(1)).split('/')[1]); }
  function sync() {
    const t = current(); if (!t) return;
    const d = docs(), v = d[t.id] = d[t.id] || {};
    document.querySelectorAll('#view [data-f]').forEach(i => { v[i.dataset.f] = i.value; });
    document.querySelectorAll('#view [data-p]').forEach(i => { Store.s.profile[i.dataset.p] = i.value.trim(); });
    (d._az = d._az || {})[t.to] = v.az; Store.save();
    document.getElementById('letter').textContent = letter(t, values(t));
  }

  function sendMail(gmail) {
    const t = current(), v = values(t), e = encodeURIComponent;
    const subject = t.subj + (v.az ? ' – Aktenzeichen ' + v.az : ''), body = document.getElementById('letter').textContent, to = (v.mail || '').trim();
    if (!to) UI.toast('Адресу отримувача не вказано — впишіть її в листі', 'info');
    UI.openUrl(gmail ? `https://mail.google.com/mail/?view=cm&fs=1&to=${e(to)}&su=${e(subject)}&body=${e(body)}` : `mailto:${e(to)}?subject=${e(subject)}&body=${e(body.replace(/\n/g, '\r\n'))}`);
  }

  App.views.docs = {
    title: p => { const t = T().find(x => x.id === p); return t ? t.n : p === 'forms' ? 'Як заповнювати анкети' : 'Документи та листи'; },
    back: p => p ? 'docs' : null,
    render(el, p) {
      const t = T().find(x => x.id === p);
      if (t) renderTemplate(el, t);
      else if (p === 'forms') {
        el.innerHTML = `<div class="card"><h2>10 правил</h2><ol class="in" style="margin:0;padding-left:1.3rem">${window.FORM_RULES.map(r => `<li>${r}</li>`).join('')}</ol></div>
          ${(window.FORM_GUIDES || []).length ? `<div class="card"><h2>Головні анкети крок за кроком</h2>${window.FORM_GUIDES.map(g => `<details class="acc"><summary><span class="badge-ico">${ico('file-text')}</span>${esc(g.n)}<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${g.html}</div></details>`).join('')}</div>` : ''}
          <div class="card"><h2>Словник анкети: що означає графа</h2>${window.FORM_FIELDS.map((g, i) => `<details class="acc" ${i ? '' : 'open'}><summary>${esc(g.n)}<span class="chev">${ico('chevron-down')}</span></summary><div class="in"><div class="tbl-wrap"><table class="tbl"><tr><th>В анкеті</th><th>Переклад</th><th>Що писати</th></tr>${g.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td class="muted">${esc(r[2])}</td></tr>`).join('')}</table></div></div></details>`).join('')}</div>`;
      } else {
        el.innerHTML = `<div class="note info">${ico('info')}<div>Виберіть лист, впишіть свої дані — застосунок складе текст <b>німецькою</b>. Залишиться роздрукувати і підписати. Ваші дані підставляються з «Моєї картки».</div></div>
          ${window.DOC_GROUPS.map(g => `<div class="card"><h2>${esc(g[1])}</h2><div class="list">${T().filter(t => t.g === g[0]).map(t => `<button class="item" data-go="docs/${t.id}"><span class="badge-ico">${ico(g[2])}</span><span class="body"><b>${esc(t.n)}</b><span class="de">${esc(t.subj)}</span></span>${ico('chevron-right')}</button>`).join('')}</div></div>`).join('')}
          <button class="tile" data-go="docs/forms" style="flex-direction:row;align-items:center;min-height:0"><span class="badge-ico amber">${ico('notebook-pen')}</span><span style="flex:1"><b>Як заповнювати анкети</b><br><span>правила і словник: що означає кожна графа</span></span>${ico('chevron-right')}</button>
          ${App.flowHtml ? App.flowHtml('letter') : ''}`;
      }
      el.classList.add('stack');
    },
    onInput(e) {
      const to = e.target.closest('[data-to]');
      if (to && to.value) { document.querySelector('#view [data-f="to"]').value = window.RECIPIENTS[to.value]; const m = document.querySelector('#view [data-f="mail"]'); if (m) m.value = (window.RECIPIENT_MAIL || {})[to.value] || ''; sync(); return; }
      const pre = e.target.closest('[data-preset]');
      if (pre) { const inp = document.querySelector(`#view [data-f="${pre.dataset.preset}"]`); if (pre.value) inp.value = pre.value; }
      if (e.target.closest('[data-f],[data-p],[data-preset]')) sync();
    },
    actions: {
      mail: () => sendMail(false), gmail: () => sendMail(true),
      print: () => UI.print(),
      copy: () => { UI.copy(document.getElementById('letter').textContent); },
      save: () => { const t = current(); UI.saveFile(`${t.id}-${Store.today()}.txt`, 'text/plain', document.getElementById('letter').textContent); },
    },
  };
  /* кнопка «Написать письмо»: открывает шаблон с уже подставленным адресом получателя */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-letter]'); if (!b) return;
    const [id, to] = b.dataset.letter.split(':'); App.docPreset = { id, to }; e.preventDefault(); App.go('docs/' + id);
  });
})();
