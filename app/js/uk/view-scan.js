/* Создано tools/build-uk.js — не править вручную. */
/* Чек: сфотографировать или выбрать снимок → распознать немецкий текст на устройстве → подставить сумму, дату, магазин.
   Розпізнавання працює без інтернету; знімок нікуди не надсилається. */
(function () {
  const { ico, esc, toast } = UI;
  let engine = null;   // { M, api }

  const script = src => new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(new Error('load ' + src)); document.head.appendChild(s); });
  const simd = () => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } };
  async function gunzip(b64) {
    const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const st = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(st).arrayBuffer());
  }
  async function load() {
    if (engine) return engine;
    await script(simd() ? 'ocr/core-simd.js' : 'ocr/core.js');
    if (!window.__OCR_DEU) await script('ocr/deu.js');
    const M = await window.TesseractCore({ print() { }, printErr() { } });
    M.FS.writeFile('deu.traineddata', await gunzip(window.__OCR_DEU)); window.__OCR_DEU = null;
    const api = new M.TessBaseAPI();
    if (api.Init(null, 'deu', 1) === -1) throw new Error('init');
    api.SetVariable('tessedit_pageseg_mode', String(window.__PSM || 6)); api.SetVariable('preserve_interword_spaces', '1');
    return (engine = { M, api });
  }

  /** Снимок → PNG в серых тонах, ширина до 1500 пикселей, усиленный контраст. */
  async function prepare(file) {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file));
    const k = Math.min(1, 1500 / bmp.width, 3200 / bmp.height), w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0, w, h);
    const im = g.getImageData(0, 0, w, h), d = im.data; let lo = 255, hi = 0;
    for (let i = 0; i < d.length; i += 4) { const y = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8; d[i] = y; if (y < lo) lo = y; if (y > hi) hi = y; }
    const span = Math.max(1, hi - lo);
    for (let i = 0; i < d.length; i += 4) { const y = Math.max(0, Math.min(255, ((d[i] - lo) * 255 / span - 128) * 1.25 + 128)); d[i] = d[i + 1] = d[i + 2] = y; d[i + 3] = 255; }
    g.putImageData(im, 0, 0);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    return { bytes: new Uint8Array(await blob.arrayBuffer()), url: c.toDataURL('image/jpeg', .6) };
  }
  async function recognize(file) {
    const img = await prepare(file), { M, api } = await load();
    M.FS.writeFile('/input', img.bytes);
    if (api.SetImageFile(1, 0) === 1) throw new Error('image');
    api.Recognize(null);
    return { text: api.GetUTF8Text() || '', url: img.url };
  }

  /* ---------- разбор немецкого чека ---------- */
  const SHOPS = [
    [/apotheke|pharma|sanit[aä]tshaus|optik|fielmann|apollo/i, 'health'],
    [/aldi|lidl|rewe|edeka|penny|netto|kaufland|norma|globus|wasgau|nahkauf|tegut|b[aä]ckerei|metzgerei|supermarkt/i, 'food'],
    [/\bdm\b|dm-drogerie|rossmann|m[uü]ller|drogerie|\bobi\b|bauhaus|hornbach|ikea|tedi|\baction\b|woolworth|poco|roller/i, 'home'],
    [/c&a|c & a|h&m|\bkik\b|takko|deichmann|primark|ernsting|tk ?maxx|\bnkd\b|zeeman/i, 'clothes'],
    [/\baral\b|\bshell\b|\besso\b|\bjet\b|tankstelle|\bswt\b|\bvrt\b|deutsche bahn|db fernverkehr|flixbus|parkhaus/i, 'transport'],
    [/telekom|vodafone|\bo2\b|congstar|aldi ?talk/i, 'phone'],
    [/kino|theater|museum|caf[eé]|restaurant|imbiss|pizzeria|mc ?donald|burger/i, 'leisure'],
  ];
  const num = s => { const m = String(s).match(/(\d{1,4})\s?[.,]\s?(\d{2})(?!\d)/); return m ? parseFloat(m[1] + '.' + m[2]) : null; };
  App.parseReceipt = text => {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean), out = { amount: null, date: null, shop: '', cat: 'other' };
    const amounts = l => (l.match(/\d{1,4}\s?[.,]\s?\d{2}(?!\d)/g) || []).map(num).filter(x => x != null);
    // 1) строка с итогом; «Summe» важнее «Gegeben/Bar» (сколько дали) и «Rückgeld» (сдача)
    const KEY = [/zu\s*zahlen|zahlbetrag|gesamtbetrag|endbetrag|rechnungsbetrag/i, /\bsumme\b|\bgesamt\b|\btotal\b|\bbetrag\b|\bbrutto\b/i, /kartenzahlung|girocard|ec[- ]?karte|\bvisa\b|mastercard/i];
    const SKIP = /r[uü]ckgeld|gegeben|zwischensumme|mwst|ust\b|netto\b|steuer|rabatt|pfand|punkte/i;
    for (const re of KEY) { if (out.amount != null) break;
      for (let i = lines.length - 1; i >= 0; i--) { if (!re.test(lines[i]) || SKIP.test(lines[i])) continue;
        const a = amounts(lines[i]).concat(amounts(lines[i + 1] || '')); if (a.length) { out.amount = a[0]; break; } } }
    // 2) иначе — самая большая сумма на чеке, кроме «дано» и «сдача»
    if (out.amount == null) { const all = []; lines.forEach(l => { if (!/r[uü]ckgeld|gegeben/i.test(l)) all.push(...amounts(l)); }); if (all.length) out.amount = Math.max(...all); }
    const dm = text.match(/\b(\d{1,2})[.\/](\d{1,2})[.\/](20\d{2}|\d{2})\b/);
    if (dm) { const y = dm[3].length === 2 ? '20' + dm[3] : dm[3], d = new Date(+y, +dm[2] - 1, +dm[1]);
      if (d.getMonth() === +dm[2] - 1 && d <= new Date(Date.now() + 864e5) && +y >= 2020) out.date = `${y}-${String(dm[2]).padStart(2, '0')}-${String(dm[1]).padStart(2, '0')}`; }
    const head = lines.slice(0, 8).join(' ');
    let hit = null; for (const [re, cat] of SHOPS) { const m = head.match(re); if (m) { hit = [m, cat]; break; } }
    if (!hit) for (const [re, cat] of SHOPS) { const m = text.match(re); if (m) { hit = [m, cat]; break; } }
    if (hit) { out.cat = hit[1]; out.shop = lines.find(l => l.includes(hit[0][0])) || hit[0][0]; out.shop = out.shop.replace(/[^\wäöüÄÖÜß&.\- ]/g, '').trim().slice(0, 28); }
    if (!out.shop && lines[0]) out.shop = lines[0].replace(/[^\wäöüÄÖÜß&.\- ]/g, '').trim().slice(0, 28);
    out.items = lines.filter(l => /[A-Za-zÄÖÜäöü]{3,}/.test(l) && amounts(l).length === 1 && !KEY.some(k => k.test(l)) && !SKIP.test(l)).slice(0, 40);
    return out;
  };

  function pick(camera) {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (camera) inp.capture = 'environment';
    inp.onchange = () => { if (inp.files[0]) run(inp.files[0]); };
    inp.click();
  }
  function run(file) {
    const box = document.getElementById('scan-out'); if (!box) return;
    box.innerHTML = `<div class="card" style="text-align:center"><div class="spin"></div><h2>Читаю чек…</h2><p class="muted">Це триває від 10 секунд до хвилини. Застосунок на цей час завмирає — зачекайте, нічого не натискайте.</p></div>`;
    box.scrollIntoView({ block: 'nearest' });
    // даём экрану успеть показать сообщение: распознавание занимает процессор целиком
    setTimeout(async () => {
      try { const r = await recognize(file); show(r); }
      catch (e) { box.innerHTML = `<div class="note warn">${ico('triangle-alert')}<div><b>Не вдалося прочитати чек.</b> Сфотографуйте ще раз: чек розправити, покласти на темний стіл, знімати згори при доброму світлі. Або впишіть суму вручну.<div style="margin-top:.6rem"><button class="btn sm" data-act="manual">${ico('pencil')}Вписати вручну</button></div></div></div>`; }
    }, 120);
  }
  function show(r) {
    const p = App.parseReceipt(r.text), box = document.getElementById('scan-out'), C = Store.CATS;
    const cats = Store.catsOf('exp');
    box.innerHTML = `<div class="card"><h2>Перевірте і збережіть</h2>
        ${p.amount == null ? `<div class="note warn">${ico('triangle-alert')}<div>Суму знайти не вдалося — впишіть її самі з чека (рядок «Summe» або «Zu zahlen»).</div></div>` : `<p class="muted">Звірте суму з рядком «Summe» або «Zu zahlen» на чеку.</p>`}
        <label class="field"><span>Сума, €</span><input id="sc-amount" inputmode="decimal" value="${p.amount != null ? String(p.amount.toFixed(2)).replace('.', ',') : ''}" style="font-size:1.8rem;font-weight:800"></label>
        <label class="field"><span>Категорія</span><select id="sc-cat">${cats.map(k => `<option value="${k}" ${k === p.cat ? 'selected' : ''}>${esc(C[k].n)} — ${esc(C[k].de)}</option>`).join('')}</select></label>
        <div class="grid" style="grid-template-columns:1fr 1fr;gap:.6rem"><label class="field"><span>Дата</span><input id="sc-date" type="date" value="${p.date || Store.today()}"></label>
        <label class="field"><span>Магазин</span><input id="sc-note" value="${esc(p.shop)}"></label></div>
        <div class="row"><button class="btn" style="flex:1;min-height:3.6rem;font-size:1.1rem" data-act="save">${ico('check')}Зберегти витрату</button><button class="btn ghost" data-act="again">${ico('camera')}Інший чек</button></div></div>
      ${p.items.length ? `<details class="card acc" style="padding:0 1.2rem"><summary><span class="badge-ico">${ico('receipt')}</span>Що в чеку: ${p.items.length} рядків<span class="chev">${ico('chevron-down')}</span></summary><div class="in"><table class="tbl">${p.items.map(l => `<tr><td>${esc(l.replace(/\s+\d{1,4}\s?[.,]\s?\d{2}.*$/, ''))}</td><td class="num" style="text-align:right;white-space:nowrap">${esc((l.match(/\d{1,4}\s?[.,]\s?\d{2}(?!\d)/) || [''])[0])}</td></tr>`).join('')}</table></div></details>` : ''}
      <details class="card acc" style="padding:0 1.2rem"><summary><span class="badge-ico">${ico('image')}</span>Знімок і розпізнаний текст<span class="chev">${ico('chevron-down')}</span></summary><div class="in"><img src="${r.url}" alt="" style="max-width:100%;border-radius:.6rem"><pre style="white-space:pre-wrap;font-size:.8rem">${esc(r.text)}</pre></div></details>`;
  }

  App.views.scan = {
    title: 'Чек: сфотографувати',
    render(el) {
      el.innerHTML = `<div class="card"><h2>Запишіть покупку за чеком</h2>
          <p>Сфотографуйте чек — застосунок сам знайде суму, дату і магазин. Вам залишиться перевірити й натиснути «Зберегти».</p>
          <div class="grid" style="grid-template-columns:1fr 1fr;gap:.8rem">
            <button class="btn" style="min-height:5rem;font-size:1.1rem;flex-direction:column" data-act="cam">${ico('camera')}Сфотографувати</button>
            <button class="btn soft" style="min-height:5rem;font-size:1.1rem;flex-direction:column" data-act="file">${ico('image')}Обрати знімок</button></div>
          <p class="muted small" style="margin-top:.8rem">Працює без інтернету. Знімок нікуди не надсилається.</p></div>
        <div id="scan-out" class="stack"></div>
        <div class="card flat"><h3>Щоб чек прочитався</h3><ol class="rules"><li>Розправте чек і покладіть на темний рівний стіл.</li><li>Знімайте згори, щоб чек займав майже весь кадр.</li><li>Добре світло, без тіні від руки й телефону.</li><li>Довгий чек можна зігнути: головне — низ із рядком «Summe».</li></ol></div>`;
      el.classList.add('stack');
    },
    actions: {
      cam: () => pick(true), file: () => pick(false), again: () => { document.getElementById('scan-out').innerHTML = ''; pick(true); },
      manual: () => { App.go('money'); setTimeout(() => App.addTx && App.addTx({ type: 'exp' }), 300); },
      save() {
        const amount = UI.parseAmount(document.getElementById('sc-amount').value);
        if (!(amount > 0)) { toast('Впишіть суму', 'triangle-alert'); document.getElementById('sc-amount').focus(); return; }
        Store.upsert('tx', { type: 'exp', cat: document.getElementById('sc-cat').value, amount, date: document.getElementById('sc-date').value || Store.today(), note: document.getElementById('sc-note').value.trim(), ts: Date.now() });
        toast('Витрату записано'); App.go('money');
      },
    },
  };
  App.scanFile = run;   // для перевірки
})();
