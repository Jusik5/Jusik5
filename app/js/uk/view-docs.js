/* Создано tools/build-uk.js — не править вручную. */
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
    const out = [[sender, 'Ваше ім’я, адреса і телефон'], [v.to.trim(), 'Кому лист'], [`${window.PLACE.ort}, ${deDate()}`, 'Місце і дата'], [t.subj, 'Тема листа: ' + t.n, 'subj']];
    if (head) out.push([head, [p.birth ? 'Дата народження' : '', v.az ? 'Номер справи — за ним відомство знаходить ваші папери' : ''].filter(Boolean).join('\n')]);
    if (greet) out.push([greet, /Damen und Herren/.test(greet) ? 'Шановні пані та панове,' : 'Звертання']);
    // абзацы текста: помечаем номером, чтобы после вычёркивания необязательных кусков перевод остался при своём абзаце
    const MARK = /\u0001(\d+)\u0002/, de = t.body.split(/\n\n+/), tr = (window.DOC_TR || {})[t.id] || [];
    const join = arr => arr.map((x, i) => '\u0001' + i + '\u0002' + (x || '')).join('\n\n');
    const cut = text => { const r = {}; fill(text, all).split(/(?=\u0001\d+\u0002)/).forEach(ch => { const m = ch.match(MARK); if (m) r[m[1]] = ch.replace(MARK, '').trim(); }); return r; };
    const deP = cut(join(de)), trP = tr.length === de.length ? cut(join(tr)) : {};
    de.forEach((x, i) => { if (deP[i]) out.push([deP[i], trP[i] || '']); });
    if (close) out.push([close, /freundlichen Gr/.test(close) ? 'З повагою' : 'Заключні слова']);
    out.push(['_________________________\n' + (p.name || '(Unterschrift)'), 'Тут підпишіть від руки']);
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
  const BR = { 'Datum': ['Дата', '05.01.2027'], 'Betrag': ['Сума в євро', '120,50'], 'Vorname Name': ['Ім’я та прізвище латиницею', 'Olena Petrenko'], 'Name': ['Ім’я або назва латиницею', 'Olena Petrenko'], 'Jahr': ['Рік', '2026'],
    'Nummer': ['Номер', ''], 'Zahl': ['Число', '2'], 'Anschrift': ['Адреса німецькою', SAMPLE_ADDR], 'IBAN': ['Номер рахунку IBAN', 'DE00 0000 0000 0000 0000 00'], 'Ort': ['Місто або місце', window.PLACE.ort], 'Stadtteil': ['Район міста', window.PLACE.trier ? 'Trier-Nord' : 'Innenstadt'],
    'Name, Anschrift': ['Ім’я та адреса', 'Olena Petrenko, ' + SAMPLE_ADDR], 'Fachrichtung': ['Який лікар, німецькою', 'Kardiologe'], 'Land': ['Країна німецькою', 'Ukraine'], 'Titel der Anzeige': ['Заголовок оголошення', ''],
    'Straße und Hausnummer': ['Вулиця і номер будинку', 'Saarstraße 10'], 'Internetseite': ['Сайт', 'www.…'], 'Uhrzeit': ['Час', '10:30'], 'was': ['Що саме, німецькою', ''], 'Monat': ['Місяць німецькою', 'Januar'],
    'Aktenzeichen der Polizei': ['Номер справи в поліції', ''], 'Klassen': ['Категорії посвідчення водія', 'B'], 'Merkzeichen': ['Позначка в посвідченні особи з інвалідністю', 'G'] };
  const brNames = de => (String(de).match(/\[[^\]]+\]/g) || []).map(x => x.slice(1, -1));
  /** Немецкий текст поля из выбранных вариантов (по порядку списка) и дописанных данных. fills: { «немецкий текст варианта»: [значение1, значение2] }. */
  const composeText = (O, idx, fills) => { const parts = idx.slice().sort((a, b) => a - b).map(i => { let n = 0; const f = fills[O.o[i][0]] || []; return O.o[i][0].replace(/\[[^\]]+\]/g, m => (f[n++] || '').trim() || m); });
    return O.multi === 'list' ? joinList(parts) : parts.join(' '); };
  /** Сохранённый выбор действителен, только если из него получается ровно тот текст, что записан в поле (иначе текст правили вручную или список вариантов изменился). */
  const picksOf = (O, v, k) => { const saved = (v._pk || {})[k]; if (!Array.isArray(saved) || !saved.length) return null; const idx = saved.map(d => O.o.findIndex(o => o[0] === d)); if (idx.some(i => i < 0)) return null;
    return composeText(O, idx, (v._br || {})[k] || {}) === (v[k] || '').trim() ? idx : null; };
  const brHtml = (O, idx, fills, k) => { const rows = []; idx.slice().sort((a, b) => a - b).forEach(i => { const names = brNames(O.o[i][0]); if (!names.length) return; const f = fills[O.o[i][0]] || [];
      if (idx.length > 1) rows.push(`<div class="br-for">${esc(O.o[i][1])}</div>`);
      names.forEach((x, n) => { const m = BR[x] || ['Впишіть', ''], many = names.filter(y => y === x).length > 1, ord = names.slice(0, n + 1).filter(y => y === x).length;
        rows.push(`<label class="field br"><span>${esc(m[0])}${many ? ' (' + ord + ')' : ''} <small>${esc(x)}</small></span><input data-br="${n}" data-bri="${i}" data-brk="${k}" value="${esc(f[n] || '')}" placeholder="${esc(m[1])}"></label>`); }); });
    return rows.length ? `<div class="br-title">Допишіть свої дані:</div>` + rows.join('') : ''; };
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
        <div class="choice-hint"><span>${esc(hint || (O.multi ? 'Можна обрати кілька.' : 'Оберіть один варіант.'))}</span></div>
        <div class="opts">${first.map(card).join('')}</div>
        ${rest.length ? `<details class="more-opts" ${restOn ? 'open' : ''}><summary><span>Показати ще варіантів: ${rest.length}</span><i class="pm" aria-hidden="true"></i></summary><div class="opts">${rest.map((o, i) => card(o, i + SHOWN)).join('')}</div></details>` : ''}
        <div class="br-box" data-brbox="${k}">${saved ? brHtml(O, saved, fills, k) : ''}</div>
        <div class="choice-out ${val ? '' : 'empty'}"><span>У листі буде написано німецькою:</span><i data-out="${k}">${esc(val || '— поки нічого не обрано —')}</i></div>
        <details class="own-text" ${own ? 'open' : ''}><summary><span>Немає підхожого — написати самому німецькою</span><i class="pm" aria-hidden="true"></i></summary><textarea data-f="${k}" data-own placeholder="${esc(ph)}">${esc(val)}</textarea>
          <p>Пишіть латинськими літерами, німецькою. Якщо почати писати тут, обрані вище варіанти знімаються. Не знаєте, як написати, — оберіть варіант, найближчий до вашого випадку, і покажіть лист консультанту.</p></details></div>`;
    }
    const long = (opts && opts.some(o => o.length > 40)) || ph.length > 40;
    return `<label class="field"><span>${esc(label)}</span>
      ${opts ? `<select data-preset="${k}"><option value="">— виберіть готовий варіант —</option>${opts.filter(Boolean).map(o => `<option>${esc(o)}</option>`).join('')}</select>` : ''}
      ${long ? `<textarea data-f="${k}" placeholder="${esc(ph)}" style="${opts ? 'margin-top:.4rem' : ''}">${esc(val)}</textarea>` : `<input data-f="${k}" value="${esc(val)}" placeholder="${esc(ph)}" style="${opts ? 'margin-top:.4rem' : ''}">`}
      ${hint ? `<small class="field-hint">${esc(hint)}</small>` : ''}</label>`;
  };

  /** Подробное пояснение к письму простыми словами. */
  function moreHtml(t) {
    const m = (window.DOC_MORE || {})[t.id];
    if (!m) return `<p class="pp-lead no-print">${esc(t.ru)}</p>`;
    const row = (title, text) => `<details class="pp-fold"><summary><span><b>${title}</b></span><i class="pm" aria-hidden="true"></i></summary><div class="in"><p>${esc(text)}</p></div></details>`;
    return `<p class="pp-lead no-print">${esc(t.ru)}</p>
      <div class="pp-folds no-print">${row('Що це і навіщо', m.what)}${row('Коли подавати', m.when)}${row('Що буде далі', m.next)}</div>
      <div class="pp-warn no-print"><div><h2>На що звернути увагу</h2><p>${esc(m.warn)}</p></div></div>`;
  }

  function renderTemplate(el, t) {
    const v = values(t), p = Store.s.profile;
    const h = (n, x) => `<h2 class="doc-h"><b>${n}</b>${x}</h2>`;
    el.innerHTML = `
      <p class="doc-de no-print de">${esc(t.subj)}</p>${moreHtml(t)}
      <div class="doc-2">
        <div class="no-print">
          <section class="pp-sec">${h(1, 'Мої дані')}
            <label class="field"><span>Ім’я та прізвище (латиницею)</span><input data-p="name" value="${esc(p.name || '')}" placeholder="Anna Petrenko"></label>
            <label class="field"><span>Адреса</span><input data-p="address" value="${esc(p.address || '')}" placeholder="${esc(SAMPLE_ADDR)}"></label>
            <div class="btn-pair"><label class="field"><span>Дата народження</span><input data-p="birth" value="${esc(p.birth || '')}" placeholder="05.03.1950"></label>
            <label class="field"><span>Телефон</span><input data-p="phone" value="${esc(p.phone || '')}" placeholder="0151 …"></label></div>
            <label class="field"><span>Номер справи (Aktenzeichen) — з їхніх листів</span><input data-f="az" value="${esc(v.az)}" placeholder="якщо є"></label>
            <details class="pp-fold in-sec"><summary><span><b>Де в листі шукати номер справи</b></span><i class="pm" aria-hidden="true"></i></summary><div class="in">${window.PICS.az}<p>Номер справи стоїть праворуч угорі в листі відомства. Поруч написано «Aktenzeichen», «Unser Zeichen», «Geschäftszeichen» або «BG-Nummer». Перепишіть його точно. Це малюнок-схема, не справжній лист.</p></div></details></section>
          <section class="pp-sec">${h(2, 'Що написати')}
            ${t.fields.map(f => fieldHtml(f, v, t)).join('') || '<p>У цьому листі нічого доповнювати не потрібно.</p>'}
            <label class="field"><span>Кому: оберіть відомство або впишіть адресу нижче</span><select data-to>${[['', '— обрати готову адресу —']].concat(window.RECIPIENT_LIST || []).map(o => `<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select>
              <textarea data-f="to" rows="4" style="margin-top:.4rem">${esc(v.to)}</textarea></label>
            <label class="field" style="margin:0"><span>Електронна пошта отримувача (для надсилання e-mail)</span><input data-f="mail" type="email" value="${esc(v.mail)}" placeholder="name@beispiel.de"></label></section>
          ${t.attach || t.tip ? `<section class="pp-sec">${t.attach ? `<h2>Що додати</h2><ul class="af-short">${t.attach.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}${t.tip ? `<p class="doc-tip">${esc(t.tip)}</p>` : ''}</section>` : ''}
        </div>
        <div>
          <div class="no-print doc-ready">${h(3, 'Готовий лист')}</div>
          <button class="btn ghost block no-print" data-act="tr" id="tr-btn">${ico('languages')}<span>Показати переклад під кожним абзацом</span></button>
          <pre class="letter" id="letter">${esc(letter(t, v))}</pre>
          <div class="letter tr-on no-print" id="letter-tr" hidden></div>
          <div class="doc-acts no-print">
            <button class="btn main" data-act="print">${ico('printer')}Друк</button>
            <button class="btn ghost" data-act="pdf">${ico('file-down')}Завантажити PDF</button>
            <button class="btn ghost" data-act="copy">${ico('copy')}Копіювати текст</button>
            <button class="btn ghost" data-act="share">${ico('share-2')}Переслати близьким на перевірку</button></div>
          <p class="doc-sign no-print">Роздрукуйте, <b>підпишіть власноруч</b>, зробіть копію для себе. Здайте особисто під штамп або надішліть рекомендованим листом (Einschreiben). Текст у «…» та [дужках] замініть своїми даними.</p>
          <section class="pp-sec no-print"><h2>Надіслати електронною поштою</h2>
            <div class="doc-acts"><button class="btn ghost" data-act="mail">${ico('mail')}Поштова програма</button><button class="btn ghost" data-act="gmail">${ico('mail')}Gmail</button></div>
            <p>Відкриється новий лист із готовим текстом і темою — перевірте і натисніть «Надіслати». E-mail підходить для запитань, повідомлень і запису на прийом. <b>Заяви з терміном і Widerspruch</b> надсилайте на папері з підписом (або додайте до e-mail фото підписаного листа і все одно віднесіть оригінал).</p></section>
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
    document.querySelectorAll('#view [data-out]').forEach(o => { const val = (v[o.dataset.out] || '').trim(); o.textContent = val || '— поки нічого не обрано —'; o.parentElement.classList.toggle('empty', !val); });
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
    const why = m ? 'У листі залишилися кириличні літери: «' + m[0].slice(0, 20) + '». Відомство їх не прочитає — замініть латинськими.' : br ? 'У листі залишилося незаповнене місце: ' + br[0] + '. Впишіть туди свої дані.' : '';
    if (why) { UI.modal({ title: 'Лист ще не готовий', body: `<p>${esc(why)}</p>`,
      footer: '<button class="btn ghost" data-any>Усе одно продовжити</button><button class="btn" data-fix>Виправити</button>',
      onMount(el, close) {
        el.querySelector('[data-any]').onclick = () => { close(); go(); };
        el.querySelector('[data-fix]').onclick = () => { close(); const bad = m ? m[0] : br[0], f = [...document.querySelectorAll('#view input, #view textarea')].find(x => x.value.includes(bad)) || document.querySelector('#view [data-br]') || document.querySelector('#view [data-f]'); if (f) setTimeout(() => { f.scrollIntoView({ block: 'center' }); f.focus(); }, 250); };
      } }); return; }
    if (/…/.test(text)) UI.toast('У листі залишилися пропуски «…» — перевірте, чи все ви заповнили.', 'info');
    go();
  }

  function sendMail(gmail) {
    const t = current(), v = values(t), e = encodeURIComponent;
    const subject = t.subj + (v.az ? ' – Aktenzeichen ' + v.az : ''), body = document.getElementById('letter').textContent, mi = document.querySelector('#view [data-f="mail"]'), to = ((mi ? mi.value : v.mail) || '').trim();
    if (!to) UI.toast('Адресу отримувача не вказано — впишіть її в листі', 'info');
    UI.openUrl(gmail ? `https://mail.google.com/mail/?view=cm&fs=1&to=${e(to)}&su=${e(subject)}&body=${e(body)}` : `mailto:${e(to)}?subject=${e(subject)}&body=${e(body.replace(/\n/g, '\r\n'))}`);
  }

  /* группа писем → рисунок и поле; открытая группа помнится, чтобы «Назад» из письма возвращал в тот же список */
  const ART_G = { soz: ['amt', 'y'], med: ['health', 't'], abh: ['card', 's'], other: ['receipt', 'n'], wohnen: ['key', 'y'], kur: ['tree', 't'], auto: ['car', 's'] };
  let openG = '';
  const count = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'лист' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'листи' : 'листів');
  App.views.docs = {
    // немецкое слово в скобках в заголовок не берём: тема по-немецки стоит строкой ниже, а длинное слово ломает крупный заголовок
    title: p => { const t = T().find(x => x.id === p); return t ? t.n.replace(/\s*\([A-Za-zÄÖÜäöüß -]+\)$/, '') : p === 'forms' ? 'Як заповнювати анкети' : 'Документи та листи'; },
    back: p => p ? 'docs' : null,
    render(el, p) {
      const t = T().find(x => x.id === p);
      if (t) renderTemplate(el, t);
      else if (p === 'forms') {
        const fold = (n, html, open) => `<details class="pp-fold" ${open ? 'open' : ''}><summary><span><b>${esc(n)}</b></span><i class="pm" aria-hidden="true"></i></summary><div class="in">${html.replace(/Pflegeversicherung/g, 'Pflege&shy;versicherung')}</div></details>`;
        el.innerHTML = `<h2 class="pp-h">10 правил</h2><ol class="pp-nums pp-sec">${window.FORM_RULES.map(r => `<li><span>${r.replace('Eingangsstempel', 'Eingangs&shy;stempel')}</span></li>`).join('')}</ol>
          ${(window.FORM_GUIDES || []).length ? `<h2 class="pp-h">Головні анкети крок за кроком</h2><div class="pp-folds">${window.FORM_GUIDES.map(g => fold(g.n, g.html)).join('')}</div>` : ''}
          <h2 class="pp-h">Словник анкети: що означає графа</h2><div class="pp-folds">${window.FORM_FIELDS.map((g, i) => fold(g.n, `<div class="tbl-wrap"><table class="tbl words"><tr><th>В анкеті</th><th>Переклад</th><th>Що писати</th></tr>${g.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</table></div>`, !i)).join('')}</div>`;
      } else {
        el.innerHTML = `<p class="pp-lead">Виберіть лист, впишіть свої дані — застосунок складе текст <b>німецькою</b>. Залишиться роздрукувати і підписати. Ваші дані підставляються з «Моєї картки».</p>
          <div class="bands one">${window.DOC_GROUPS.map(g => { const l = T().filter(t => t.g === g[0]), a = ART_G[g[0]] || ['letters', 's']; return `<details ${openG === g[0] ? 'open' : ''} data-grp="${g[0]}"><summary>${ART.pic(a[0], a[1])}<span><b>${esc(g[1]).replace('Ausländerbehörde', 'Ausländer&shy;behörde')}</b><small>${count(l.length)}</small></span><i class="pm" aria-hidden="true"></i></summary><div class="doc-list">${l.map(t => `<button data-go="docs/${t.id}"><b>${shy(t.n)}</b><span class="de">${shy(t.subj)}</span></button>`).join('')}</div></details>`; }).join('')}
          <button class="band" data-go="docs/forms">${ART.pic('pen', 'y')}<span><b>Як заповнювати анкети</b><small>правила і словник: що означає кожна графа</small></span></button></div>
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
          b.classList.add('on'); if (dropped) UI.toast('Цей варіант не поєднується з позначеним раніше — попередній знято.', 'info'); }
        all.forEach(x => x.setAttribute('aria-pressed', x.classList.contains('on')));
        compose(box, true);
      },
      tr() {
        const t = current(), box = document.getElementById('letter-tr'), pre = document.getElementById('letter'), on = box.hidden;
        box.hidden = !on; pre.classList.toggle('screen-hide', on); if (on) box.innerHTML = letterTr(t, values(t));
        document.querySelector('#tr-btn span').textContent = on ? 'Сховати переклад' : 'Показати переклад під кожним абзацом';
        if (on && !(window.DOC_TR || {})[t.id]) UI.toast('Для цього листа перекладу абзаців поки немає — показано лише пояснення до частин.', 'info');
      },
      pdf() { cyr(() => {
        const t = current(), text = document.getElementById('letter').textContent, r = window.makePdf(text);
        if (r.bad) UI.toast('У листі є літери, яких немає в німецькому шрифті (наприклад, кириличні): у PDF замість них стоїть «?». Замініть їх латинськими і завантажте ще раз.', 'triangle-alert');
        UI.saveBytes(`${t.id}-${Store.today()}.pdf`, 'application/pdf', r.bytes); done(); });
      },
      share() { cyr(() => { const t = current();
        UI.shareText('Подивіться, будь ласка, чи правильно я заповнив(ла) лист «' + t.n + '»:\n\n' + document.getElementById('letter').textContent); });
      },
    },
  };
  /* кнопка «Написать письмо»: открывает шаблон с уже подставленным адресом получателя */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-letter]'); if (!b) return;
    const [id, to] = b.dataset.letter.split(':'); App.docPreset = { id, to }; e.preventDefault(); App.go('docs/' + id);
  });
})();
