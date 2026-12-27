/* Создано tools/build-uk.js — не править вручную. */
/* Жильё: калькулятор «оплатит ли Sozialamt эту квартиру» и инструкции. */
(function () {
  const { ico, esc, eur0 } = UI;
  const pic = ART.pic;
  /** Длинные немецкие слова (Deutschland|ticket) переносятся по частям, а не посреди слога. */
  const shy = s => String(s).replace(/([A-Za-zÄÖÜäöüß]{5,})(?=(ticket|karte|kasten|werkstatt|versicherung|ausweis|bestätigung|bescheinigung|center))/gi, '$1\u00AD').replace(/60plus(?=P)|Partner(?=Abo)|Mietschulden(?=frei)/g, '$&\u00AD');
  /** Раскрывающаяся строка: рисунок (если нужен), название, крупная цена под ним. o: k, g — рисунок и поле; p — цена; attr, cls. */
  const row = (t, inner, o) => `<details class="tw-d ${o && o.cls || ''}" ${o && o.attr || ''}><summary>${o && o.k ? pic(o.k, o.g) : ''}<span><b>${shy(t)}</b>${o && o.p ? `<small>${shy(o.p)}</small>` : ''}</span><i class="pm" aria-hidden="true"></i></summary><div class="in">${inner}</div></details>`;
  /** Полосы-переходы: [куда, название, рисунок, поле, пояснение]. */
  const nav = l => `<div class="bands">${l.map(x => `<button class="band" data-go="${x[0]}">${pic(x[2], x[3])}<span><b>${shy(x[1])}</b>${x[4] ? `<small>${shy(x[4])}</small>` : ''}</span></button>`).join('')}</div>`;
  App.town = { pic, row, nav, shy };

  const st = { n: 1, kalt: '', nk: '', heiz: '', qm: '' };
  const num = v => parseFloat(String(v).replace(',', '.')) || 0;

  function verdict() {
    const KD = window.KDU; if (!KD) return '';
    const K = KD.rows[st.n - 1] || KD.rows[KD.rows.length - 1], heiz = num(st.heiz), qm = num(st.qm), nk0 = num(st.nk);
    /* если лимит включает коммунальные (и отопление) — сравниваем сумму */
    const kalt = num(st.kalt) + (KD.kind === 'bruttokalt' || KD.kind === 'gesamt' ? nk0 : 0) + (KD.kind === 'gesamt' ? heiz : 0), nk = K[3] ? nk0 : 0;
    if (!kalt) return `<div class="tw-wait">Впишіть ціни з оголошення — застосунок одразу скаже, чи підходить квартира.</div>`;
    const row = (cls, icon, text) => `<div class="verdict ${cls}">${ico(icon)}<div>${text}</div></div>`;
    let h = kalt <= K[2] ? row('', 'circle-check', `<b>Оренда підходить.</b> ${eur0(kalt)} — у межах ліміту ${eur0(K[2])}.`)
      : kalt <= K[2] * 1.5 ? row('bad', 'circle-alert', `<b>Оренда вища за ліміт на ${eur0(kalt - K[2])}.</b> Різницю, найімовірніше, доведеться платити самостійно. Шукайте дешевше або торгуйтеся.`)
        : row('bad', 'triangle-alert', `<b>Занадто дорого.</b> Оренда більш ніж у півтора раза вища за ліміт — таку квартиру не оплатять навіть у перший рік.`);
    if (nk) h += nk <= K[3] ? row('', 'circle-check', `Комунальні ${eur0(nk)} — у межах ${eur0(K[3])}.`) : row('warn', 'circle-alert', `Комунальні ${eur0(nk)} більше за звичайні ${eur0(K[3])} — відомство може перевірити й оплатити не все.`);
    if (heiz && K[4]) h += heiz <= K[4] ? row('', 'circle-check', `Опалення ${eur0(heiz)} — у межах ${eur0(K[4])}.`) : row('warn', 'circle-alert', `Опалення ${eur0(heiz)} більше за звичайні ${eur0(K[4])} — відомство може перевірити й оплатити не все.`);
    if (K[1] && qm > K[1] * 1.15) h += row('warn', 'info', `Площа ${qm} м² більше за звичайні ${K[1]} м². Головне — ціна, але більшу квартиру дорожче опалювати.`);
    return h;
  }

  function limitsHtml(K, r, inp) {
    const kindNote = K.kind === 'bruttokalt' ? ' Ліміт оренди тут — разом із комунальними (Bruttokaltmiete), без опалення.' : K.kind === 'gesamt' ? ' Ліміт тут — усе разом: оренда, комунальні та опалення.' : '';
    return `<div class="card"><h2>Яку квартиру оплатить Sozialamt</h2>
          <div class="tw-q">Скільки людей буде жити?</div>
          <div class="seg" style="--seg:3rem">${K.rows.map(x => `<button data-act="pers" data-v="${x[0]}" class="${st.n === x[0] ? 'on' : ''}">${x[0]}</button>`).join('')}</div>
          <div class="tkt">${pic('house', 's')}<p><span>${K.kind === 'gesamt' ? 'Усе разом до' : K.kind === 'bruttokalt' ? 'Оренда з комунальними до' : 'Оренда (Kaltmiete) до'}</span><b class="price">${eur0(r[2])}</b></p></div>
          <dl class="tw-facts"><div><dt>Площа близько</dt><dd>${r[1] || '—'} м²</dd></div>
            ${r[3] ? `<div><dt>Комунальні до</dt><dd>${eur0(r[3])}</dd></div>` : ''}${r[4] ? `<div><dt>Опалення до</dt><dd>${eur0(r[4])}</dd></div>` : ''}</dl>
          <p class="tw-src">Ліміти: ${esc(K.place)}, ${K.by ? `<a href="${esc(K.by)}" target="_blank" rel="noopener">за даними відомства</a>` : 'за пам’яткою Jobcenter Trier'}${K.since ? ` (з ${esc(K.since)})` : ''}.${K.note ? ' ' + esc(K.note) : ''} ${kindNote} Суми можуть оновитися: перед підписанням договору запитайте свого працівника в Sozialamt.</p></div>
        <div class="card"><h2>Перевірити квартиру з оголошення</h2>
          <div class="tw-sums">${inp('kalt', 'Kaltmiete, €', '450')}${inp('nk', 'Nebenkosten, €', '100')}${inp('heiz', 'Heizkosten, €', '90')}${inp('qm', 'Площа, м²', '48')}</div>
          <div id="h-verdict">${verdict()}</div></div>`;
  }
  function noLimitsHtml() {
    return `<div class="card"><h2>Яку квартиру оплатить Sozialamt</h2><p>Точних лімітів для вашого міста в застосунку поки немає. Вони є в пам’ятці вашого Sozialamt або Jobcenter — «Richtlinie Kosten der Unterkunft» (KdU). Попросіть її у свого працівника або знайдіть в інтернеті: «KdU Richtlinie» і назва міста.</p>
      <p>Головне правило всюди однакове: спочатку отримайте письмову згоду відомства (Zusicherung), потім підписуйте договір.</p></div>`;
  }

  /* значок раздела из данных → рисунок и поле */
  const SEC = { 'list-checks': ['key', 'y'], 'circle-help': ['talk', 's'], clock: ['clock', 'y'], coins: ['money', 's'], 'file-text': ['docs', 'y'], 'triangle-alert': ['fake', 'y'], 'map-pin': ['land', 's'] };
  App.views.housing = {
    title: 'Житло',
    render(el) {
      const K = window.KDU, H = window.HOUSING;
      const r = K ? K.rows[st.n - 1] || K.rows[K.rows.length - 1] : null;
      const inp = (k, label, ph) => `<label class="field" style="margin:0"><span>${label}</span><input data-h="${k}" inputmode="decimal" value="${esc(st[k])}" placeholder="${ph}"></label>`;
      el.innerHTML = `
        ${K ? limitsHtml(K, r, inp) : noLimitsHtml()}
        ${nav([['docs', 'Листи для пошуку житла', 'letters', 'n'], ['dir/wohnen', 'Де шукати: адреси', 'pin', 's'], ['docs/umzug', 'Згода на переїзд', 'docs', 'y']])}
        <div class="card"><h2>Лист до житлової фірми</h2><p>Натисніть на фірму — відкриється готовий лист «прошу внести мене до списку» з її адресою. Залишиться вписати свої дані й надіслати.</p><div class="list">${((window.DIRECTORY.cats.find(c => c.id === 'wohnen') || {}).items || []).filter(p => p.rcp).map(p => `<button class="item" data-letter="wohn-such:${p.rcp}"><span class="body"><b lang="de">${esc(p.name)}</b><span>${esc(p.addr || p.phone || '')}${(window.RECIPIENT_MAIL || {})[p.rcp] ? ' · ' + esc(window.RECIPIENT_MAIL[p.rcp]) : ''}</span></span>${ico('chevron-right')}</button>`).join('')}</div></div>
        ${App.flowHtml ? App.flowHtml('wohnung') : ''}
        <div class="tw-list">${H.sections.map(g => row(esc(g.n), `${g.steps ? App.stepsHtml(g.steps) : ''}${g.html || ''}`.replace(/(^|>)[^<]+/g, shy), { k: (SEC[g.ic] || ['docs', 's'])[0], g: (SEC[g.ic] || ['docs', 's'])[1] })).join('')}</div>
        <p class="tw-src">Перевірено: ${esc(H.updated)}. Це довідка, а не рішення відомства: точні суми для вашого випадку дає лише Sozialamt.</p>`;
      el.classList.add('stack');
    },
    onInput(e) { const k = e.target.dataset.h; if (!k) return; st[k] = e.target.value; document.getElementById('h-verdict').innerHTML = verdict(); },
    actions: { pers(el) { st.n = Number(el.dataset.v); App.refresh(); } },
  };
})();
