/* Создано tools/build-uk.js — не править вручную. */
/* Общие помощники интерфейса: иконки, формат денег, окна, формы, озвучка, файлы. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ico = (n, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${window.ICONS[n] || window.ICONS['circle-help']}</svg>`;
  const eur = n => (Number(n) || 0).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
  const eur0 = n => (Number(n) || 0).toLocaleString('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const parseAmount = v => { const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.')); return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };
  const fmtDate = (s, opt) => new Date(s + (s.length === 10 ? 'T12:00' : '')).toLocaleDateString('uk-UA', opt || { day: 'numeric', month: 'long' });
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const monthName = m => cap(new Date(m + '-15T12:00').toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' }).replace(' р.', ''));
  const telHref = p => 'tel:' + String(p).replace(/[^\d+]/g, '');
  const mapHref = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const isAndroid = () => !!window.AndroidBridge;

  function toast(msg, icon = 'circle-check') {
    const el = document.createElement('div');
    el.className = 'toast'; el.innerHTML = ico(icon) + '<span>' + esc(msg) + '</span>';
    document.getElementById('toast-root').appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, Math.max(3200, msg.length * 75));
  }

  /* ---- модальные окна ---- */
  /* Пока открыто окно, экран под ним недоступен для клавиатуры и чтения вслух. */
  let watched = false;
  function lockUnder() {
    const root = document.getElementById('modal-root'), sync = () => { document.getElementById('app').inert = !!root.querySelector('.overlay:not(.out)'); };
    if (!watched) { watched = true; new MutationObserver(sync).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); }
  }
  function modal({ title, body, footer, onMount, wide }) {
    const root = document.getElementById('modal-root');
    const ov = document.createElement('div'), from = document.activeElement; lockUnder();
    ov.className = 'overlay';
    ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}" ${wide ? 'style="width:min(46rem,100%)"' : ''}>
      <div class="mh"><h2 tabindex="-1">${esc(title)}</h2><button class="modal-x" data-close aria-label="Закрити">${ico('x')}</button></div>
      <div class="mb">${body}</div>${footer ? `<div class="mf">${footer}</div>` : ''}</div>`;
    const close = () => { ov.classList.add('out'); document.removeEventListener('keydown', onKey); setTimeout(() => { ov.remove(); if (from && from.isConnected && document.activeElement === document.body) from.focus({ preventScroll: true }); }, 260); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', onKey);
    root.appendChild(ov);
    if (onMount) onMount(ov, close);
    const f = ov.querySelector('[autofocus]'); if (f) setTimeout(() => f.focus(), 350); else setTimeout(() => { if (ov.isConnected && !ov.contains(document.activeElement)) ov.querySelector('.mh h2').focus({ preventScroll: true }); }, 0);
    return close;
  }

  function confirmBox(text, okLabel, onOk) {
    modal({
      title: 'Підтвердьте', body: `<p>${esc(text)}</p>`,
      footer: `<button class="btn ghost" data-close>Скасувати</button><button class="btn danger" data-ok>${esc(okLabel)}</button>`,
      onMount(el, close) { el.querySelector('[data-ok]').onclick = () => { close(); onOk(); }; },
    });
  }

  /** Показать немецкую фразу собеседнику: белый экран, очень крупный чёрный текст, кнопка звука. */
  function showBig(de, hint) {
    const root = document.getElementById('modal-root'), ov = document.createElement('div');
    const n = de.length, size = n < 30 ? 3.2 : n < 60 ? 2.6 : n < 110 ? 2.1 : n < 180 ? 1.7 : 1.4, word = Math.max(...de.split(/\s+/).map(w => w.length));
    lockUnder(); ov.className = 'overlay bigshow';
    ov.innerHTML = `<div class="bigshow-in"><div class="bigshow-text" lang="de" style="font-size:max(1.6rem, min(${size}rem, ${Math.round(135 / word)}vw))">${esc(de)}</div>
      ${hint ? `<div class="bigshow-hint">${esc(hint)}</div>` : ''}
      <div class="bigshow-bar"><button class="btn" data-say="${esc(de)}" >${ico('volume-2')}Вимовити вголос</button><button class="btn ghost" data-close >${ico('x')}Закрити</button></div></div>`;
    const close = () => { document.removeEventListener('keydown', onKey); ov.remove(); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    ov.addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', onKey); root.appendChild(ov);
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-show]'); if (b) { e.preventDefault(); e.stopPropagation(); showBig(b.dataset.show, b.dataset.hint || ''); } }, true);

  /**
   * Универсальная форма.
   * fields: [{k, label, type: text|number|money|date|time|select|textarea|seg|cat, options, required, placeholder, hint}]
   */
  function form({ title, fields, values = {}, onSave, onDelete, saveLabel = 'Зберегти', draftKey }) {
    const drafts = () => (window.Store ? (Store.s.drafts = Store.s.drafts || {}) : {});
    const saved = draftKey && drafts()[draftKey], fresh = saved && Date.now() - saved.at < 3 * 864e5;
    const v = Object.assign({}, values, fresh ? saved.v : {});
    const dropDraft = () => { if (draftKey && drafts()[draftKey]) { delete drafts()[draftKey]; Store.save(); } };
    const draw = f => {
      const val = v[f.k] == null ? '' : v[f.k];
      if (f.type === 'html') return f.html;
      if (f.type === 'seg') return `<div class="seg" data-seg="${f.k}">${f.options.map(o => `<button type="button" data-v="${esc(o[0])}" aria-pressed="${String(val) === String(o[0])}" class="${String(val) === String(o[0]) ? 'on' : ''}">${esc(o[1])}</button>`).join('')}</div>`;
      if (f.type === 'cat') return `<div class="field"><span>${esc(f.label)}</span></div><div class="catpick" data-cat="${f.k}"></div>`;
      let inp;
      if (f.type === 'select') inp = `<select name="${f.k}">${f.options.map(o => `<option value="${esc(o[0])}" ${String(val) === String(o[0]) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
      else if (f.type === 'textarea') inp = `<textarea name="${f.k}" placeholder="${esc(f.placeholder || '')}">${esc(val)}</textarea>`;
      else if (f.type === 'money') inp = `<input name="${f.k}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${val ? String(val).replace('.', ',') : ''}" ${f.autofocus ? 'autofocus' : ''}>`;
      else inp = `<input name="${f.k}" type="${f.type || 'text'}" value="${esc(val)}" placeholder="${esc(f.placeholder || '')}" ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.autofocus ? 'autofocus' : ''}>`;
      return `<label class="field ${f.type === 'money' && f.big ? 'big' : ''}"><span>${esc(f.label)}${f.type === 'money' ? ', €' : ''}</span>${inp}${f.hint ? `<small class="muted">${esc(f.hint)}</small>` : ''}</label>`;
    };
    modal({
      title,
      body: `<form id="f">${fields.map(draw).join('')}</form>${onDelete ? `<button type="button" class="btn danger-ghost block" data-del>${ico('trash-2')}Видалити</button>` : ''}`,
      footer: `<button class="btn ghost" data-close>Скасувати</button><button class="btn" data-save>${esc(saveLabel)}</button>`,
      onMount(el, close) {
        const drawCats = () => el.querySelectorAll('[data-cat]').forEach(box => {
          const f = fields.find(x => x.k === box.dataset.cat);
          const type = typeof f.catType === 'function' ? f.catType(v) : f.catType;
          const keys = Store.catsOf(type);
          if (!keys.includes(v[f.k])) v[f.k] = keys[0];
          box.classList.toggle('long', keys.some(k => Store.CATS[k].n.split(' ').some(w => w.length > 10)));
          box.innerHTML = keys.map(k => `<button type="button" data-v="${k}" aria-pressed="${v[f.k] === k}" class="${v[f.k] === k ? 'on' : ''}">${ico(Store.CATS[k].ic)}${esc(Store.CATS[k].n)}</button>`).join('');
        });
        drawCats();
        el.addEventListener('click', e => {
          const b = e.target.closest('[data-seg] button, [data-cat] button'); if (!b) return;
          const box = b.parentElement; v[box.dataset.seg || box.dataset.cat] = b.dataset.v;
          box.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
          if (box.dataset.seg) drawCats();
        });
        const submit = () => {
          for (const f of fields) {
            if (f.type === 'seg' || f.type === 'cat' || f.type === 'html') continue;
            const inp = el.querySelector(`[name="${f.k}"]`); let val = inp.value.trim();
            if (f.type === 'money') val = parseAmount(val);
            if (f.type === 'number') val = Number(val) || 0;
            if (f.required && !val) { inp.focus(); toast('Заповніть: ' + f.label, 'circle-alert'); return; }
            v[f.k] = val;
          }
          dropDraft(); close(); onSave(v);
        };
        if (fresh) toast('Відновлено те, що ви почали вводити', 'pencil');
        // черновик хранит только то, что человек изменил сам: иначе в новую запись вернулась бы вчерашняя дата
        const saveDraft = () => { const d = {}; fields.forEach(f => { if (!f.k) return; const i = el.querySelector(`[name="${f.k}"]`), cur = i ? i.value : v[f.k], init = values[f.k] == null ? '' : String(values[f.k]); if (String(cur == null ? '' : cur) !== init) d[f.k] = cur; });
          if (Object.keys(d).length) drafts()[draftKey] = { at: Date.now(), v: d }; else delete drafts()[draftKey]; Store.save(); };
        if (draftKey) {
          el.querySelector('form').addEventListener('input', saveDraft);
          el.querySelectorAll('[data-seg] button, [data-cat]').forEach(x => x.addEventListener('click', () => setTimeout(() => { if (drafts()[draftKey]) saveDraft(); }, 0)));
          el.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', dropDraft));
        }
        fields.forEach(f => { if (!f.onPick) return; const i = el.querySelector(`[name="${f.k}"]`); if (i) i.addEventListener('change', () => { const set = f.onPick(i.value, k => { const t = el.querySelector(`[name="${k}"]`); return t ? t.value : v[k]; }) || {}; Object.keys(set).forEach(k => { const t = el.querySelector(`[name="${k}"]`); if (t) { t.value = set[k]; t.dispatchEvent(new Event('input', { bubbles: true })); } }); }); });
        el.querySelector('[data-save]').onclick = submit;
        el.querySelector('form').onsubmit = e => { e.preventDefault(); submit(); };
        const del = el.querySelector('[data-del]');
        if (del) del.onclick = () => { close(); onDelete(v); };
      },
    });
  }

  /* ---- озвучка немецких фраз ---- */
  /** Хеш FNV-1a — по нему ищется готовый звуковой файл фразы (app/audio/<хеш>.mp3). */
  const hash = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); };
  const ready = new Set(window.AUDIO || []);
  let player = null;

  /** Произнести немецкую фразу: сначала заранее записанный голос, если его нет — голос устройства. */
  function speak(text, btn) {
    const done = () => btn && btn.classList.remove('speaking');
    if (btn) btn.classList.add('speaking');
    if (player) { player.pause(); player = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const h = hash(text);
    if (ready.has(h)) {
      player = new Audio('audio/' + h + '.mp3');
      player.onended = done;
      player.onerror = () => { player = null; synth(text, done); };
      player.play().catch(() => synth(text, done));
      return;
    }
    synth(text, done);
  }
  function synth(text, done) {
    setTimeout(done, 5000);
    if (isAndroid() && window.AndroidBridge.speak) { window.AndroidBridge.speak(text); return; }
    if (!('speechSynthesis' in window)) { toast('Озвучення недоступне на цьому пристрої', 'circle-alert'); done(); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; u.rate = 0.82;
    const voice = speechSynthesis.getVoices().find(x => x.lang && x.lang.toLowerCase().startsWith('de'));
    if (voice) u.voice = voice;
    else if (speechSynthesis.getVoices().length) toast('Німецький голос не встановлено: Параметри Windows → Час і мова → Мовлення', 'info');
    u.onend = done; u.onerror = done;
    speechSynthesis.speak(u);
  }
  /** Открыть ссылку во внешней программе: браузер, почта. */
  function openUrl(url) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  /* ---- файлы ---- */
  function saveFile(name, mime, content) {
    if (isAndroid() && window.AndroidBridge.saveFile) { window.AndroidBridge.saveFile(name, mime, content); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  /** Сохранить файл из байтов (PDF). На Android — через выбор папки, на компьютере — обычная загрузка. */
  function saveBytes(name, mime, bytes) {
    if (isAndroid() && window.AndroidBridge.saveFileBase64) { let b = ''; for (let i = 0; i < bytes.length; i += 0x8000) b += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); window.AndroidBridge.saveFileBase64(name, mime, btoa(b)); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: mime }));
    a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  /** Переслать текст близкому: на телефоне — список программ (WhatsApp, Telegram, Viber), на компьютере — в буфер обмена. */
  function shareText(text) {
    if (isAndroid() && window.AndroidBridge.shareText) { window.AndroidBridge.shareText(text); return; }
    if (navigator.share) { navigator.share({ text }).catch(() => { }); return; }
    copy(text); setTimeout(() => toast('Текст скопійовано. Відкрийте WhatsApp або Telegram і вставте його в повідомлення.', 'copy'), 50);
  }
  function pickFile(accept, cb) {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = accept;
    inp.onchange = () => { const f = inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => cb(String(r.result)); r.readAsText(f); };
    inp.click();
  }
  function print() { if (isAndroid() && window.AndroidBridge.print) window.AndroidBridge.print(); else window.print(); }
  function copy(text) {
    const ok = () => toast(text.length > 40 ? 'Текст скопійовано' : 'Скопійовано: ' + text, 'copy');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, () => fallback());
    else fallback();
    function fallback() { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (e) { } t.remove(); }
  }

  /* ---- эффекты ---- */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn, .tile, .sos-btn, .chip'); if (!b || document.documentElement.dataset.motion === 'off') return;
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.style.overflow = 'hidden';
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height);
    const s = document.createElement('span'); s.className = 'ripple';
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 600);
  });
  /** Плавный счёт чисел: <b data-count="123.45" data-fmt="eur">. */
  function animateCounts(root) {
    const off = document.documentElement.dataset.motion === 'off';
    root.querySelectorAll('[data-count]').forEach(el => {
      const to = Number(el.dataset.count), f = el.dataset.fmt === 'eur0' ? eur0 : el.dataset.fmt === 'int' ? (x => Math.round(x)) : eur;
      if (off) { el.textContent = f(to); return; }
      const t0 = performance.now(), dur = 800;
      const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = f(to * e); if (k < 1) requestAnimationFrame(step); else el.textContent = f(to); };
      requestAnimationFrame(step);
    });
    // полосы и столбики растут от нуля
    requestAnimationFrame(() => requestAnimationFrame(() => {
      root.querySelectorAll('[data-w]').forEach(el => { el.style.width = el.dataset.w + '%'; });
      root.querySelectorAll('[data-h]').forEach(el => { el.style.height = el.dataset.h + '%'; });
      root.querySelectorAll('circle[data-dash]').forEach(el => { el.style.strokeDasharray = el.dataset.dash; });
    }));
  }

  /** Кнопки действий для телефона / адреса / сайта. */
  function contactButtons(p, small = true) {
    const sm = small ? ' sm' : '';
    let h = '';
    if (p.phone) h += `<a class="btn${sm}" href="${telHref(p.phone)}">${ico('phone')}Зателефонувати</a>`;
    if (p.addr) h += `<a class="btn soft${sm}" href="${mapHref((p.mapq || p.name) + ', ' + p.addr)}" target="_blank" rel="noopener">${ico('navigation')}Карта</a>`;
    if (p.web) h += `<a class="btn ghost${sm}" href="${esc(p.web)}" target="_blank" rel="noopener">${ico('globe')}Сайт</a>`;
    return h;
  }

  window.UI = { cap, esc, ico, eur, eur0, parseAmount, fmtDate, monthName, telHref, mapHref, isAndroid, toast, modal, confirmBox, form, speak, openUrl, print, saveFile, saveBytes, shareText, showBig, pickFile, copy, animateCounts, contactButtons };
})();

window.App = { views: {} };
