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
    if (!kalt) return `<div class="tw-wait">Впишите цены из объявления — приложение сразу скажет, подходит ли квартира.</div>`;
    const row = (cls, icon, text) => `<div class="verdict ${cls}">${ico(icon)}<div>${text}</div></div>`;
    let h = kalt <= K[2] ? row('', 'circle-check', `<b>Аренда подходит.</b> ${eur0(kalt)} — в пределах лимита ${eur0(K[2])}.`)
      : kalt <= K[2] * 1.5 ? row('bad', 'circle-alert', `<b>Аренда выше лимита на ${eur0(kalt - K[2])}.</b> Разницу, скорее всего, придётся платить самому. Ищите дешевле или торгуйтесь.`)
        : row('bad', 'triangle-alert', `<b>Слишком дорого.</b> Аренда больше чем в полтора раза выше лимита — такую квартиру не оплатят даже в первый год.`);
    if (nk) h += nk <= K[3] ? row('', 'circle-check', `Коммунальные ${eur0(nk)} — в пределах ${eur0(K[3])}.`) : row('warn', 'circle-alert', `Коммунальные ${eur0(nk)} выше обычных ${eur0(K[3])} — ведомство может проверить и оплатить не всё.`);
    if (heiz && K[4]) h += heiz <= K[4] ? row('', 'circle-check', `Отопление ${eur0(heiz)} — в пределах ${eur0(K[4])}.`) : row('warn', 'circle-alert', `Отопление ${eur0(heiz)} выше обычных ${eur0(K[4])} — ведомство может проверить и оплатить не всё.`);
    if (K[1] && qm > K[1] * 1.15) h += row('warn', 'info', `Площадь ${qm} м² больше обычных ${K[1]} м². Главное — цена, но большую квартиру дороже отапливать.`);
    return h;
  }

  function limitsHtml(K, r, inp) {
    const kindNote = K.kind === 'bruttokalt' ? ' Лимит аренды здесь — вместе с коммунальными (Bruttokaltmiete), без отопления.' : K.kind === 'gesamt' ? ' Лимит здесь — всё вместе: аренда, коммунальные и отопление.' : '';
    return `<div class="card"><h2>Какую квартиру оплатит Sozialamt</h2>
          <div class="tw-q">Сколько человек будет жить?</div>
          <div class="seg" style="--seg:3rem">${K.rows.map(x => `<button data-act="pers" data-v="${x[0]}" class="${st.n === x[0] ? 'on' : ''}">${x[0]}</button>`).join('')}</div>
          <div class="tkt">${pic('house', 's')}<p><span>${K.kind === 'gesamt' ? 'Всё вместе до' : K.kind === 'bruttokalt' ? 'Аренда с коммунальными до' : 'Аренда (Kaltmiete) до'}</span><b class="price">${eur0(r[2])}</b></p></div>
          <dl class="tw-facts"><div><dt>Площадь около</dt><dd>${r[1] || '—'} м²</dd></div>
            ${r[3] ? `<div><dt>Коммунальные до</dt><dd>${eur0(r[3])}</dd></div>` : ''}${r[4] ? `<div><dt>Отопление до</dt><dd>${eur0(r[4])}</dd></div>` : ''}</dl>
          <p class="tw-src">Лимиты: ${esc(K.place)}, ${K.by ? `<a href="${esc(K.by)}" target="_blank" rel="noopener">по данным ведомства</a>` : 'по памятке Jobcenter Trier'}${K.since ? ` (с ${esc(K.since)})` : ''}.${K.note ? ' ' + esc(K.note) : ''} ${kindNote} Суммы могут обновиться: перед подписанием договора спросите у своего сотрудника в Sozialamt.</p></div>
        <div class="card"><h2>Проверить квартиру из объявления</h2>
          <div class="tw-sums">${inp('kalt', 'Kaltmiete, €', '450')}${inp('nk', 'Nebenkosten, €', '100')}${inp('heiz', 'Heizkosten, €', '90')}${inp('qm', 'Площадь, м²', '48')}</div>
          <div id="h-verdict">${verdict()}</div></div>`;
  }
  function noLimitsHtml() {
    return `<div class="card"><h2>Какую квартиру оплатит Sozialamt</h2><p>Точных лимитов для вашего города в приложении пока нет. Они есть в памятке вашего Sozialamt или Jobcenter — «Richtlinie Kosten der Unterkunft» (KdU). Попросите её у своего сотрудника или найдите в интернете: «KdU Richtlinie» и название города.</p>
      <p>Главное правило везде одинаковое: сначала получите письменное согласие ведомства (Zusicherung), потом подписывайте договор.</p></div>`;
  }

  /* значок раздела из данных → рисунок и поле */
  const SEC = { 'list-checks': ['key', 'y'], 'circle-help': ['talk', 's'], clock: ['clock', 'y'], coins: ['money', 's'], 'file-text': ['docs', 'y'], 'triangle-alert': ['fake', 'y'], 'map-pin': ['land', 's'] };
  App.views.housing = {
    title: 'Жильё',
    render(el) {
      const K = window.KDU, H = window.HOUSING;
      const r = K ? K.rows[st.n - 1] || K.rows[K.rows.length - 1] : null;
      const inp = (k, label, ph) => `<label class="field" style="margin:0"><span>${label}</span><input data-h="${k}" inputmode="decimal" value="${esc(st[k])}" placeholder="${ph}"></label>`;
      el.innerHTML = `
        ${K ? limitsHtml(K, r, inp) : noLimitsHtml()}
        ${nav([['docs', 'Письма для поиска жилья', 'letters', 'n'], ['dir/wohnen', 'Где искать: адреса', 'pin', 's'], ['docs/umzug', 'Согласие на переезд', 'docs', 'y']])}
        <div class="card"><h2>Письмо в жилищную фирму</h2><p>Нажмите на фирму — откроется готовое письмо «прошу внести меня в список» с её адресом. Останется вписать свои данные и отправить.</p><div class="list">${((window.DIRECTORY.cats.find(c => c.id === 'wohnen') || {}).items || []).filter(p => p.rcp).map(p => `<button class="item" data-letter="wohn-such:${p.rcp}"><span class="body"><b lang="de">${esc(p.name)}</b><span>${esc(p.addr || p.phone || '')}${(window.RECIPIENT_MAIL || {})[p.rcp] ? ' · ' + esc(window.RECIPIENT_MAIL[p.rcp]) : ''}</span></span>${ico('chevron-right')}</button>`).join('')}</div></div>
        ${App.flowHtml ? App.flowHtml('wohnung') : ''}
        <div class="tw-list">${H.sections.map(g => row(esc(g.n), `${g.steps ? App.stepsHtml(g.steps) : ''}${g.html || ''}`.replace(/(^|>)[^<]+/g, shy), { k: (SEC[g.ic] || ['docs', 's'])[0], g: (SEC[g.ic] || ['docs', 's'])[1] })).join('')}</div>
        <p class="tw-src">Проверено: ${esc(H.updated)}. Это справка, а не решение ведомства: точные суммы для вашего случая даёт только Sozialamt.</p>`;
      el.classList.add('stack');
    },
    onInput(e) { const k = e.target.dataset.h; if (!k) return; st[k] = e.target.value; document.getElementById('h-verdict').innerHTML = verdict(); },
    actions: { pers(el) { st.n = Number(el.dataset.v); App.refresh(); } },
  };
})();
