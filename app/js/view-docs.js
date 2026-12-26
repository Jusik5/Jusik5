/* Документы: готовые письма на немецком с подстановкой данных и словарь полей анкет. */
(function () {
  const SAMPLE_ADDR = window.PLACE.trier ? 'Saarstraße 10, 54290 Trier' : `Musterstraße 10, ${window.PLACE.plz} ${window.PLACE.de}`;
  const { ico, esc } = UI;
  const T = () => window.TEMPLATES;
  /** Длинные немецкие слова переносятся по частям. */
  const shy = s => esc(s).replace(/(ungs|kosten|behinderten|[Rr]enten|Krankenhaus|Pflege|Schwer)(?=[a-zäöüß]{5})/g, '$1&shy;');
  const docs = () => (Store.s.docs = Store.s.docs || {});
  const deDate = () => new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

  function values(t) {
    const d = docs(), v = Object.assign({}, d[t.id] || {});
    const pre = App.docPreset; if (pre && pre.id === t.id && window.RECIPIENTS[pre.to]) { v.to = window.RECIPIENTS[pre.to]; v.mail = (window.RECIPIENT_MAIL || {})[pre.to] || ''; App.docPreset = null;
      const st = d[t.id] = d[t.id] || {}; st.to = v.to; st.mail = v.mail; Store.save(); }
    if (v.to == null) v.to = window.RECIPIENTS[t.to];
    if (v.mail == null) v.mail = (window.RECIPIENT_MAIL || {})[t.to] || '';
    if (!v.az) v.az = (d._az || {})[t.to] || '';
    for (const f of t.fields) if (v[f[0]] == null) v[f[0]] = '';
    return v;
  }
  function fill(text, v) {
    return text.replace(/\{\{\?(\w+)\}\}([\s\S]*?)\{\{\/\1\}\}/g, (m, k, inner) => (v[k] || '').trim() ? inner : '')
      .replace(/\{\{(\w+)\}\}/g, (m, k) => (v[k] || '').trim() || '…');
  }
  /** Части письма по порядку: [немецкий текст, перевод-пояснение]. Перевод абзацев берётся из window.DOC_TR. */
  function parts(t, v) {
    const p = Store.s.profile, all = Object.assign({ name: p.name, address: p.address, birth: p.birth, phone: p.phone, date: deDate() }, v);
    const sender = [p.name || '[Vorname Name]', ...(p.address || '[Straße Hausnummer, PLZ Ort]').split(/,\s*/), p.phone ? 'Tel.: ' + p.phone : ''].filter(Boolean).join('\n');
    const head = [p.birth ? 'Geburtsdatum: ' + p.birth : '', v.az ? 'Aktenzeichen: ' + v.az : ''].filter(Boolean).join('\n');
    const greet = t.greeting != null ? t.greeting : 'Sehr geehrte Damen und Herren,', close = t.closing != null ? t.closing : 'Mit freundlichen Grüßen';
    const out = [[sender, 'Ваше имя, адрес и телефон'], [v.to.trim(), 'Кому письмо'], [`${window.PLACE.ort}, ${deDate()}`, 'Место и дата'], [t.subj, 'Тема письма: ' + t.n, 'subj']];
    if (head) out.push([head, [p.birth ? 'Дата рождения' : '', v.az ? 'Номер дела — по нему ведомство находит ваши бумаги' : ''].filter(Boolean).join('\n')]);
    if (greet) out.push([greet, /Damen und Herren/.test(greet) ? 'Уважаемые дамы и господа,' : 'Обращение']);
    // абзацы текста: помечаем номером, чтобы после вычёркивания необязательных кусков перевод остался при своём абзаце
    const MARK = /\u0001(\d+)\u0002/, de = t.body.split(/\n\n+/), tr = (window.DOC_TR || {})[t.id] || [];
    const join = arr => arr.map((x, i) => '\u0001' + i + '\u0002' + (x || '')).join('\n\n');
    const cut = text => { const r = {}; fill(text, all).split(/(?=\u0001\d+\u0002)/).forEach(ch => { const m = ch.match(MARK); if (m) r[m[1]] = ch.replace(MARK, '').trim(); }); return r; };
    const deP = cut(join(de)), trP = tr.length === de.length ? cut(join(tr)) : {};
    de.forEach((x, i) => { if (deP[i]) out.push([deP[i], trP[i] || '']); });
    if (close) out.push([close, /freundlichen Gr/.test(close) ? 'С уважением' : 'Заключительные слова']);
    out.push(['_________________________\n' + (p.name || '(Unterschrift)'), 'Здесь подпишите от руки']);
    return out;
  }
  function letter(t, v) {
    const P = parts(t, v), n = P.length;
    // расстановка пустых строк — как принято в немецком деловом письме
    const headNext = i => P[i][2] === 'subj' && P[i + 1] && /^(Geburtsdatum|Aktenzeichen)/.test(P[i + 1][0]);
    return P.map((x, i) => x[0] + (i === n - 1 ? '' : i === n - 2 ? '\n\n\n' : headNext(i) ? '\n' : P[i][2] === 'subj' ? '\n\n\n' : '\n\n')).join('').replace(/\n{4,}/g, '\n\n\n');
  }
  /** Письмо с переводом под каждой частью (перевод на печать не попадает). */
  const letterTr = (t, v) => parts(t, v).map(x => `<div class="tr-block"><div class="tr-de">${esc(x[0])}</div>${x[1] ? `<div class="tr-ru no-print">${esc(x[1])}</div>` : ''}</div>`).join('');

  /* Готовые варианты для поля: человек выбирает на своём языке, в письмо подставляется немецкий текст. Данные: window.DOC_OPTS. */
  const optsOf = (t, k) => { const o = ((window.DOC_OPTS || {})[t.id] || {})[k]; return o && o.o && o.o.length ? o : null; };
  const joinList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
  const SHOWN = 5;
  /* В некоторых вариантах есть место для своих данных: [Datum], [Betrag]. Для каждого такого места — отдельное поле с подсказкой. */
  const BR = { 'Datum': ['Дата', '05.01.2027'], 'Betrag': ['Сумма в евро', '120,50'], 'Vorname Name': ['Имя и фамилия латиницей', 'Olena Petrenko'], 'Name': ['Имя или название латиницей', 'Olena Petrenko'], 'Jahr': ['Год', '2026'],
    'Nummer': ['Номер', ''], 'Zahl': ['Число', '2'], 'Anschrift': ['Адрес по-немецки', SAMPLE_ADDR], 'IBAN': ['Номер счёта IBAN', 'DE00 0000 0000 0000 0000 00'], 'Ort': ['Город или место', window.PLACE.ort], 'Stadtteil': ['Район города', window.PLACE.trier ? 'Trier-Nord' : 'Innenstadt'],
    'Name, Anschrift': ['Имя и адрес', 'Olena Petrenko, ' + SAMPLE_ADDR], 'Fachrichtung': ['Какой врач, по-немецки', 'Kardiologe'], 'Land': ['Страна по-немецки', 'Ukraine'], 'Titel der Anzeige': ['Заголовок объявления', ''],
    'Straße und Hausnummer': ['Улица и номер дома', 'Saarstraße 10'], 'Internetseite': ['Сайт', 'www.…'], 'Uhrzeit': ['Время', '10:30'], 'was': ['Что именно, по-немецки', ''], 'Monat': ['Месяц по-немецки', 'Januar'],
    'Aktenzeichen der Polizei': ['Номер дела в полиции', ''], 'Klassen': ['Категории прав', 'B'], 'Merkzeichen': ['Знак в удостоверении инвалида', 'G'] };
  const brNames = de => (String(de).match(/\[[^\]]+\]/g) || []).map(x => x.slice(1, -1));
  /** Немецкий текст поля из выбранных вариантов (по порядку списка) и дописанных данных. fills: { «немецкий текст варианта»: [значение1, значение2] }. */
  const composeText = (O, idx, fills) => { const parts = idx.slice().sort((a, b) => a - b).map(i => { let n = 0; const f = fills[O.o[i][0]] || []; return O.o[i][0].replace(/\[[^\]]+\]/g, m => (f[n++] || '').trim() || m); });
    return O.multi === 'list' ? joinList(parts) : parts.join(' '); };
  /** Сохранённый выбор действителен, только если из него получается ровно тот текст, что записан в поле (иначе текст правили вручную или список вариантов изменился). */
  const picksOf = (O, v, k) => { const saved = (v._pk || {})[k]; if (!Array.isArray(saved) || !saved.length) return null; const idx = saved.map(d => O.o.findIndex(o => o[0] === d)); if (idx.some(i => i < 0)) return null;
    return composeText(O, idx, (v._br || {})[k] || {}) === (v[k] || '').trim() ? idx : null; };
  const brHtml = (O, idx, fills, k) => { const rows = []; idx.slice().sort((a, b) => a - b).forEach(i => { const names = brNames(O.o[i][0]); if (!names.length) return; const f = fills[O.o[i][0]] || [];
      if (idx.length > 1) rows.push(`<div class="br-for">${esc(O.o[i][1])}</div>`);
      names.forEach((x, n) => { const m = BR[x] || ['Впишите', ''], many = names.filter(y => y === x).length > 1, ord = names.slice(0, n + 1).filter(y => y === x).length;
        rows.push(`<label class="field br"><span>${esc(m[0])}${many ? ' (' + ord + ')' : ''} <small>${esc(x)}</small></span><input data-br="${n}" data-bri="${i}" data-brk="${k}" value="${esc(f[n] || '')}" placeholder="${esc(m[1])}"></label>`); }); });
    return rows.length ? `<div class="br-title">Допишите свои данные:</div>` + rows.join('') : ''; };
  const fieldHtml = (f, v, t) => {
    const [k, label, ph, opts] = f, val = v[k] || '', O = t && optsOf(t, k), hint = (((window.DOC_OPTS || {})[t ? t.id : ''] || {})[k] || {}).hint || '';
    if (O) {
      const saved = picksOf(O, v, k), fills = (v._br || {})[k] || {};
      // без сохранённого выбора (старые записи): отмечаем вариант, только если поле в точности равно ему
      const isOn = (d, i) => saved ? saved.includes(i) : val.trim() === d;
      const card = (o, i) => `<button type="button" class="opt ${O.multi ? 'many' : ''} ${isOn(o[0], i) ? 'on' : ''}" aria-pressed="${isOn(o[0], i)}" data-act="opt" data-k="${k}" data-i="${i}"><span class="opt-mark">${ico('check')}</span><span class="opt-body"><b>${shy(o[1])}</b><small>${shy(o[0])}</small></span></button>`;
      const first = O.o.slice(0, SHOWN), rest = O.o.slice(SHOWN), restOn = rest.some((o, i) => isOn(o[0], i + SHOWN));
      const own = val.trim() && !saved && !O.o.some(o => o[0] === val.trim());
      return `<div class="field choice" data-choice="${k}" data-multi="${O.multi || ''}"><span>${esc(label)}</span>
        <div class="choice-hint"><span>${esc(hint || (O.multi ? 'Можно выбрать несколько.' : 'Выберите один вариант.'))}</span></div>
        <div class="opts">${first.map(card).join('')}</div>
        ${rest.length ? `<details class="more-opts" ${restOn ? 'open' : ''}><summary><span>Показать ещё вариантов: ${rest.length}</span><i class="pm" aria-hidden="true"></i></summary><div class="opts">${rest.map((o, i) => card(o, i + SHOWN)).join('')}</div></details>` : ''}
        <div class="br-box" data-brbox="${k}">${saved ? brHtml(O, saved, fills, k) : ''}</div>
        <div class="choice-out ${val ? '' : 'empty'}"><span>В письме будет написано по-немецки:</span><i data-out="${k}">${esc(val || '— пока ничего не выбрано —')}</i></div>
        <details class="own-text" ${own ? 'open' : ''}><summary><span>Нет подходящего — написать самому по-немецки</span><i class="pm" aria-hidden="true"></i></summary><textarea data-f="${k}" data-own placeholder="${esc(ph)}">${esc(val)}</textarea>
          <p>Пишите латинскими буквами, по-немецки. Если начать писать здесь, выбранные выше варианты снимаются. Не знаете, как написать, — выберите вариант ближе всего к вашему случаю и покажите письмо консультанту.</p></details></div>`;
    }
    const long = (opts && opts.some(o => o.length > 40)) || ph.length > 40;
    return `<label class="field"><span>${esc(label)}</span>
      ${opts ? `<select data-preset="${k}"><option value="">— выберите готовый вариант —</option>${opts.filter(Boolean).map(o => `<option>${esc(o)}</option>`).join('')}</select>` : ''}
      ${long ? `<textarea data-f="${k}" placeholder="${esc(ph)}" style="${opts ? 'margin-top:.4rem' : ''}">${esc(val)}</textarea>` : `<input data-f="${k}" value="${esc(val)}" placeholder="${esc(ph)}" style="${opts ? 'margin-top:.4rem' : ''}">`}
      ${hint ? `<small class="field-hint">${esc(hint)}</small>` : ''}</label>`;
  };

  /** Подробное пояснение к письму простыми словами. */
  function moreHtml(t) {
    const m = (window.DOC_MORE || {})[t.id];
    if (!m) return `<p class="pp-lead no-print">${esc(t.ru)}</p>`;
    const row = (title, text) => `<details class="pp-fold"><summary><span><b>${title}</b></span><i class="pm" aria-hidden="true"></i></summary><div class="in"><p>${esc(text)}</p></div></details>`;
    return `<p class="pp-lead no-print">${esc(t.ru)}</p>
      <div class="pp-folds no-print">${row('Что это и зачем', m.what)}${row('Когда подавать', m.when)}${row('Что будет дальше', m.next)}</div>
      <div class="pp-warn no-print"><div><h2>На что обратить внимание</h2><p>${esc(m.warn)}</p></div></div>`;
  }

  function renderTemplate(el, t) {
    const v = values(t), p = Store.s.profile;
    const h = (n, x) => `<h2 class="doc-h"><b>${n}</b>${x}</h2>`;
    el.innerHTML = `
      <p class="doc-de no-print de">${esc(t.subj)}</p>${moreHtml(t)}
      <div class="doc-2">
        <div class="no-print">
          <section class="pp-sec">${h(1, 'Мои данные')}
            <label class="field"><span>Имя и фамилия (латиницей)</span><input data-p="name" value="${esc(p.name || '')}" placeholder="Anna Petrenko"></label>
            <label class="field"><span>Адрес</span><input data-p="address" value="${esc(p.address || '')}" placeholder="${esc(SAMPLE_ADDR)}"></label>
            <div class="btn-pair"><label class="field"><span>Дата рождения</span><input data-p="birth" value="${esc(p.birth || '')}" placeholder="05.03.1950"></label>
            <label class="field"><span>Телефон</span><input data-p="phone" value="${esc(p.phone || '')}" placeholder="0151 …"></label></div>
            <label class="field"><span>Номер дела (Aktenzeichen) — из их писем</span><input data-f="az" value="${esc(v.az)}" placeholder="если есть"></label>
            <details class="pp-fold in-sec"><summary><span><b>Где в письме искать номер дела</b></span><i class="pm" aria-hidden="true"></i></summary><div class="in">${window.PICS.az}<p>Номер дела стоит справа вверху в письме ведомства. Рядом написано «Aktenzeichen», «Unser Zeichen», «Geschäftszeichen» или «BG-Nummer». Перепишите его точно. Это рисунок-схема, не настоящее письмо.</p></div></details></section>
          <section class="pp-sec">${h(2, 'Что написать')}
            ${t.fields.map(f => fieldHtml(f, v, t)).join('') || '<p>В этом письме ничего дополнять не нужно.</p>'}
            <label class="field"><span>Кому: выберите ведомство или впишите адрес ниже</span><select data-to>${[['', '— выбрать готовый адрес —']].concat(window.RECIPIENT_LIST || []).map(o => `<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select>
              <textarea data-f="to" rows="4" style="margin-top:.4rem">${esc(v.to)}</textarea></label>
            <label class="field" style="margin:0"><span>Электронная почта получателя (для отправки e-mail)</span><input data-f="mail" type="email" value="${esc(v.mail)}" placeholder="name@beispiel.de"></label></section>
          ${t.attach || t.tip ? `<section class="pp-sec">${t.attach ? `<h2>Что приложить</h2><ul class="af-short">${t.attach.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}${t.tip ? `<p class="doc-tip">${esc(t.tip)}</p>` : ''}</section>` : ''}
        </div>
        <div>
          <div class="no-print doc-ready">${h(3, 'Готовое письмо')}</div>
          <button class="btn ghost block no-print" data-act="tr" id="tr-btn">${ico('languages')}<span>Показать перевод под каждым абзацем</span></button>
          <pre class="letter" id="letter">${esc(letter(t, v))}</pre>
          <div class="letter tr-on no-print" id="letter-tr" hidden></div>
          <div class="doc-acts no-print">
            <button class="btn main" data-act="print">${ico('printer')}Печать</button>
            <button class="btn ghost" data-act="pdf">${ico('file-down')}Скачать PDF</button>
            <button class="btn ghost" data-act="copy">${ico('copy')}Копировать текст</button>
            <button class="btn ghost" data-act="share">${ico('share-2')}Переслать близким на проверку</button></div>
          <p class="doc-sign no-print">Распечатайте, <b>подпишите от руки</b>, сделайте копию для себя. Сдайте лично под штамп или отправьте заказным письмом (Einschreiben). Текст в «…» и [скобках] замените своими данными.</p>
          <section class="pp-sec no-print"><h2>Отправить по электронной почте</h2>
            <div class="doc-acts"><button class="btn ghost" data-act="mail">${ico('mail')}Почтовая программа</button><button class="btn ghost" data-act="gmail">${ico('mail')}Gmail</button></div>
            <p>Откроется новое письмо с готовым текстом и темой — проверьте и нажмите «Отправить». E-mail годится для вопросов, сообщений и записи на приём. <b>Заявления со сроком и Widerspruch</b> отправляйте на бумаге с подписью (или приложите к e-mail фото подписанного письма и всё равно отнесите оригинал).</p></section>
        </div>
      </div>`;
  }

  function current() { return T().find(x => x.id === decodeURIComponent(location.hash.slice(1)).split('/')[1]); }
  function sync() {
    const t = current(); if (!t) return;
    const d = docs(), v = d[t.id] = d[t.id] || {};
    document.querySelectorAll('#view [data-f]').forEach(i => { v[i.dataset.f] = i.value; });
    document.querySelectorAll('#view [data-p]').forEach(i => { Store.s.profile[i.dataset.p] = i.value.trim(); });
    if ((v.az || '').trim()) (d._az = d._az || {})[t.to] = v.az.trim(); d._last = { id: t.id, at: Date.now() }; Store.save();
    document.querySelectorAll('#view [data-out]').forEach(o => { const val = (v[o.dataset.out] || '').trim(); o.textContent = val || '— пока ничего не выбрано —'; o.parentElement.classList.toggle('empty', !val); });
    paint(t);
  }

  /** Собрать немецкий текст поля из отмеченных карточек и дописанных данных. redraw — перерисовать поля для дописывания. */
  function compose(box, redraw) {
    const t = current(), k = box.dataset.choice, O = optsOf(t, k), ta = box.querySelector(`[data-f="${k}"]`), brBox = box.querySelector('[data-brbox]');
    const idx = [...box.querySelectorAll('.opt.on')].map(x => +x.dataset.i);
    const d = docs(), v = d[t.id] = d[t.id] || {}, all = (v._br = v._br || {}), fills = (all[k] = all[k] || {});
    brBox.querySelectorAll('[data-br]').forEach(i => { const de = O.o[+i.dataset.bri][0]; (fills[de] = fills[de] || [])[+i.dataset.br] = i.value.trim(); });
    (v._pk = v._pk || {})[k] = idx.map(i => O.o[i][0]);
    if (redraw) brBox.innerHTML = brHtml(O, idx, fills, k);
    ta.value = composeText(O, idx, fills);
    sync();
  }

  function paint(t) {
    const v = values(t), box = document.getElementById('letter-tr');
    document.getElementById('letter').textContent = letter(t, v);
    if (box && !box.hidden) box.innerHTML = letterTr(t, v);
  }
  /** Письмо отправлено, распечатано или сохранено — больше не предлагать «продолжить». */
  function done() { const d = docs(), t = current(); if (d._last && t && d._last.id === t.id) { delete d._last; Store.save(); } }
  /** Русские буквы в немецком письме — частая ошибка: предупреждаем до печати и отправки. */
  function cyr(go) {
    const text = document.getElementById('letter').textContent, m = text.match(/[\u0400-\u04FF]+/g), br = text.match(/\[[^\]\n]{1,40}\]/);
    const why = m ? 'В письме остались русские буквы: «' + m[0].slice(0, 20) + '». Ведомство их не прочитает — замените латинскими.' : br ? 'В письме осталось незаполненное место: ' + br[0] + '. Впишите туда свои данные.' : '';
    if (why) { UI.modal({ title: 'Письмо ещё не готово', body: `<p>${esc(why)}</p>`,
      footer: '<button class="btn ghost" data-any>Всё равно продолжить</button><button class="btn" data-fix>Исправить</button>',
      onMount(el, close) {
        el.querySelector('[data-any]').onclick = () => { close(); go(); };
        el.querySelector('[data-fix]').onclick = () => { close(); const bad = m ? m[0] : br[0], f = [...document.querySelectorAll('#view input, #view textarea')].find(x => x.value.includes(bad)) || document.querySelector('#view [data-br]') || document.querySelector('#view [data-f]'); if (f) setTimeout(() => { f.scrollIntoView({ block: 'center' }); f.focus(); }, 250); };
      } }); return; }
    if (/…/.test(text)) UI.toast('В письме остались пропуски «…» — проверьте, всё ли вы заполнили.', 'info');
    go();
  }

  function sendMail(gmail) {
    const t = current(), v = values(t), e = encodeURIComponent;
    const subject = t.subj + (v.az ? ' – Aktenzeichen ' + v.az : ''), body = document.getElementById('letter').textContent, mi = document.querySelector('#view [data-f="mail"]'), to = ((mi ? mi.value : v.mail) || '').trim();
    if (!to) UI.toast('Адрес получателя не указан — впишите его в письме', 'info');
    UI.openUrl(gmail ? `https://mail.google.com/mail/?view=cm&fs=1&to=${e(to)}&su=${e(subject)}&body=${e(body)}` : `mailto:${e(to)}?subject=${e(subject)}&body=${e(body.replace(/\n/g, '\r\n'))}`);
  }

  /* группа писем → рисунок и поле; открытая группа помнится, чтобы «Назад» из письма возвращал в тот же список */
  const ART_G = { soz: ['amt', 'y'], med: ['health', 't'], abh: ['card', 's'], other: ['receipt', 'n'], wohnen: ['key', 'y'], kur: ['tree', 't'], auto: ['car', 's'] };
  let openG = '';
  const count = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'письмо' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'письма' : 'писем');
  App.views.docs = {
    // немецкое слово в скобках в заголовок не берём: тема по-немецки стоит строкой ниже, а длинное слово ломает крупный заголовок
    title: p => { const t = T().find(x => x.id === p); return t ? t.n.replace(/\s*\([A-Za-zÄÖÜäöüß -]+\)$/, '') : p === 'forms' ? 'Как заполнять анкеты' : 'Документы и письма'; },
    back: p => p ? 'docs' : null,
    render(el, p) {
      const t = T().find(x => x.id === p);
      if (t) renderTemplate(el, t);
      else if (p === 'forms') {
        const fold = (n, html, open) => `<details class="pp-fold" ${open ? 'open' : ''}><summary><span><b>${esc(n)}</b></span><i class="pm" aria-hidden="true"></i></summary><div class="in">${html.replace(/Pflegeversicherung/g, 'Pflege&shy;versicherung')}</div></details>`;
        el.innerHTML = `<h2 class="pp-h">10 правил</h2><ol class="pp-nums pp-sec">${window.FORM_RULES.map(r => `<li><span>${r.replace('Eingangsstempel', 'Eingangs&shy;stempel')}</span></li>`).join('')}</ol>
          ${(window.FORM_GUIDES || []).length ? `<h2 class="pp-h">Главные анкеты по шагам</h2><div class="pp-folds">${window.FORM_GUIDES.map(g => fold(g.n, g.html)).join('')}</div>` : ''}
          <h2 class="pp-h">Словарь анкеты: что означает графа</h2><div class="pp-folds">${window.FORM_FIELDS.map((g, i) => fold(g.n, `<div class="tbl-wrap"><table class="tbl words"><tr><th>В анкете</th><th>Перевод</th><th>Что писать</th></tr>${g.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</table></div>`, !i)).join('')}</div>`;
      } else {
        el.innerHTML = `<p class="pp-lead">Выберите письмо, впишите свои данные — приложение составит текст <b>на немецком</b>. Останется распечатать и подписать. Ваши данные подставляются из «Моей карточки».</p>
          <div class="bands one">${window.DOC_GROUPS.map(g => { const l = T().filter(t => t.g === g[0]), a = ART_G[g[0]] || ['letters', 's']; return `<details ${openG === g[0] ? 'open' : ''} data-grp="${g[0]}"><summary>${ART.pic(a[0], a[1])}<span><b>${esc(g[1]).replace('Ausländerbehörde', 'Ausländer&shy;behörde')}</b><small>${count(l.length)}</small></span><i class="pm" aria-hidden="true"></i></summary><div class="doc-list">${l.map(t => `<button data-go="docs/${t.id}"><b>${shy(t.n)}</b><span class="de">${shy(t.subj)}</span></button>`).join('')}</div></details>`; }).join('')}
          <button class="band" data-go="docs/forms">${ART.pic('pen', 'y')}<span><b>Как заполнять анкеты</b><small>правила и словарь: что означает каждая графа</small></span></button></div>
          ${App.flowHtml ? App.flowHtml('letter') : ''}`;
        el.querySelectorAll('[data-grp]').forEach(d => d.addEventListener('toggle', () => { if (d.open) openG = d.dataset.grp; else if (openG === d.dataset.grp) openG = ''; }));
      }
      el.classList.add('pp');
    },
    onInput(e) {
      const to = e.target.closest('[data-to]');
      if (to && to.value) { document.querySelector('#view [data-f="to"]').value = window.RECIPIENTS[to.value]; const m = document.querySelector('#view [data-f="mail"]'); if (m) m.value = (window.RECIPIENT_MAIL || {})[to.value] || ''; sync(); return; }
      const br = e.target.closest('[data-br]'); if (br) { compose(br.closest('[data-choice]'), false); return; }
      const own = e.target.closest('textarea[data-own]');
      if (own) { const box = own.closest('[data-choice]'), t = current(), v = docs()[t.id] = docs()[t.id] || {};
        box.querySelectorAll('.opt.on').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); }); box.querySelector('[data-brbox]').innerHTML = ''; (v._pk = v._pk || {})[box.dataset.choice] = []; }
      if (e.target.matches && e.target.matches('[data-f="az"]') && !e.target.value.trim()) { const t = current(), d = docs(); if (d._az) delete d._az[t.to]; }
      const pre = e.target.closest('[data-preset]');
      if (pre) { const inp = document.querySelector(`#view [data-f="${pre.dataset.preset}"]`); if (pre.value) inp.value = pre.value; }
      if (e.target.closest('[data-f],[data-p],[data-preset]')) sync();
    },
    actions: {
      mail: () => cyr(() => { sendMail(false); done(); }), gmail: () => cyr(() => { sendMail(true); done(); }),
      print: () => cyr(() => { done(); UI.print(); }),
      copy: () => { UI.copy(document.getElementById('letter').textContent); },
      /** Нажали на готовый вариант. solo — вариант, который не сочетается ни с чем; x — группы, из которых можно выбрать только один. */
      opt(b) {
        const box = b.closest('[data-choice]'), O = optsOf(current(), b.dataset.k), i = +b.dataset.i, was = b.classList.contains('on'), all = [...box.querySelectorAll('.opt')], off = n => { const e = all.find(x => +x.dataset.i === n); if (e) e.classList.remove('on'); };
        if (!O.multi) { all.forEach(x => x.classList.remove('on')); if (!was) b.classList.add('on'); }
        else if (was) b.classList.remove('on');
        else { const solo = O.solo || []; let dropped = 0; const drop = n => { const e = all.find(x => +x.dataset.i === n); if (e && e.classList.contains('on')) { e.classList.remove('on'); dropped++; } };
          if (solo.includes(i)) all.forEach(x => drop(+x.dataset.i)); else solo.forEach(drop);
          (O.x || []).forEach(g => { if (g.includes(i)) g.forEach(n => { if (n !== i) drop(n); }); });
          b.classList.add('on'); if (dropped) UI.toast('Этот вариант не сочетается с отмеченным раньше — прежний снят.', 'info'); }
        all.forEach(x => x.setAttribute('aria-pressed', x.classList.contains('on')));
        compose(box, true);
      },
      tr() {
        const t = current(), box = document.getElementById('letter-tr'), pre = document.getElementById('letter'), on = box.hidden;
        box.hidden = !on; pre.classList.toggle('screen-hide', on); if (on) box.innerHTML = letterTr(t, values(t));
        document.querySelector('#tr-btn span').textContent = on ? 'Скрыть перевод' : 'Показать перевод под каждым абзацем';
        if (on && !(window.DOC_TR || {})[t.id]) UI.toast('Для этого письма перевода абзацев пока нет — показаны только пояснения к частям.', 'info');
      },
      pdf() { cyr(() => {
        const t = current(), text = document.getElementById('letter').textContent, r = window.makePdf(text);
        if (r.bad) UI.toast('В письме есть буквы, которых нет в немецком шрифте (например, русские): в PDF вместо них стоит «?». Замените их латинскими и скачайте ещё раз.', 'triangle-alert');
        UI.saveBytes(`${t.id}-${Store.today()}.pdf`, 'application/pdf', r.bytes); done(); });
      },
      share() { cyr(() => { const t = current();
        UI.shareText('Посмотрите, пожалуйста, правильно ли я заполнил(а) письмо «' + t.n + '»:\n\n' + document.getElementById('letter').textContent); });
      },
    },
  };
  /* кнопка «Написать письмо»: открывает шаблон с уже подставленным адресом получателя */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-letter]'); if (!b) return;
    const [id, to] = b.dataset.letter.split(':'); App.docPreset = { id, to }; e.preventDefault(); App.go('docs/' + id);
  });
})();
