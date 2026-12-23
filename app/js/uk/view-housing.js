/* Создано tools/build-uk.js — не править вручную. */
/* Жильё: калькулятор «оплатит ли Sozialamt эту квартиру» и инструкции. */
(function () {
  const { ico, esc, eur0 } = UI;
  const st = { n: 1, kalt: '', nk: '', heiz: '', qm: '' };
  const num = v => parseFloat(String(v).replace(',', '.')) || 0;

  function verdict() {
    const KD = window.KDU; if (!KD) return '';
    const K = KD.rows[st.n - 1] || KD.rows[KD.rows.length - 1], heiz = num(st.heiz), qm = num(st.qm), nk0 = num(st.nk);
    /* если лимит включает коммунальные (и отопление) — сравниваем сумму */
    const kalt = num(st.kalt) + (KD.kind === 'bruttokalt' || KD.kind === 'gesamt' ? nk0 : 0) + (KD.kind === 'gesamt' ? heiz : 0), nk = K[3] ? nk0 : 0;
    if (!kalt) return `<div class="muted" style="margin-top:.6rem">Впишіть ціни з оголошення — застосунок одразу скаже, чи підходить квартира.</div>`;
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
          <div class="small muted" style="margin-bottom:.4rem">Скільки людей буде жити?</div>
          <div class="seg" style="--seg:3rem">${K.rows.map(x => `<button data-act="pers" data-v="${x[0]}" class="${st.n === x[0] ? 'on' : ''}">${x[0]}</button>`).join('')}</div>
          <div class="kpis"><div class="kpi"><small>Площа близько</small><b>${r[1] || '—'} м²</b></div><div class="kpi good"><small>${K.kind === 'gesamt' ? 'Усе разом до' : K.kind === 'bruttokalt' ? 'Оренда з комунальними до' : 'Оренда (Kaltmiete) до'}</small><b>${eur0(r[2])}</b></div>
            ${r[3] ? `<div class="kpi"><small>Комунальні до</small><b>${eur0(r[3])}</b></div>` : ''}${r[4] ? `<div class="kpi"><small>Опалення до</small><b>${eur0(r[4])}</b></div>` : ''}</div>
          <p class="small muted" style="margin:.7rem 0 0">Ліміти: ${esc(K.place)}, ${K.by ? `<a href="${esc(K.by)}" target="_blank" rel="noopener">за даними відомства</a>` : 'за пам’яткою Jobcenter Trier'}${K.since ? ` (з ${esc(K.since)})` : ''}.${K.note ? ' ' + esc(K.note) : ''} ${kindNote} Суми можуть оновитися: перед підписанням договору запитайте свого працівника в Sozialamt.</p></div>
        <div class="card"><h2>Перевірити квартиру з оголошення</h2>
          <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:.7rem">${inp('kalt', 'Kaltmiete, €', '450')}${inp('nk', 'Nebenkosten, €', '100')}${inp('heiz', 'Heizkosten, €', '90')}${inp('qm', 'Площа, м²', '48')}</div>
          <div id="h-verdict">${verdict()}</div></div>`;
  }
  function noLimitsHtml() {
    return `<div class="card"><h2>Яку квартиру оплатить Sozialamt</h2><p>Точних лімітів для вашого міста в застосунку поки немає. Вони є в пам’ятці вашого Sozialamt або Jobcenter — «Richtlinie Kosten der Unterkunft» (KdU). Попросіть її у свого працівника або знайдіть в інтернеті: «KdU Richtlinie» і назва міста.</p>
      <p class="muted small">Головне правило всюди однакове: спочатку отримайте письмову згоду відомства (Zusicherung), потім підписуйте договір.</p></div>`;
  }

  App.views.housing = {
    title: 'Житло',
    render(el) {
      const K = window.KDU, H = window.HOUSING;
      const r = K ? K.rows[st.n - 1] || K.rows[K.rows.length - 1] : null;
      const inp = (k, label, ph) => `<label class="field" style="margin:0"><span>${label}</span><input data-h="${k}" inputmode="decimal" value="${esc(st[k])}" placeholder="${ph}"></label>`;
      el.innerHTML = `
        ${K ? limitsHtml(K, r, inp) : noLimitsHtml()}
        <div class="grid g3"><button class="tile" data-go="docs" style="min-height:0;flex-direction:row;align-items:center"><span class="badge-ico amber">${ico('notebook-pen')}</span><b style="flex:1">Листи для пошуку житла</b></button>
          <button class="tile" data-go="dir/wohnen" style="min-height:0;flex-direction:row;align-items:center"><span class="badge-ico">${ico('building-2')}</span><b style="flex:1">Де шукати: адреси</b></button>
          <button class="tile" data-go="docs/umzug" style="min-height:0;flex-direction:row;align-items:center"><span class="badge-ico green">${ico('circle-check')}</span><b style="flex:1">Згода на переїзд</b></button></div>
        <div class="card"><h2>Лист до житлової фірми</h2><p class="muted">Натисніть на фірму — відкриється готовий лист «прошу внести мене до списку» з її адресою. Залишиться вписати свої дані й надіслати.</p><div class="list">${((window.DIRECTORY.cats.find(c => c.id === 'wohnen') || {}).items || []).filter(p => p.rcp).map(p => `<button class="item" data-letter="wohn-such:${p.rcp}"><span class="badge-ico amber">${ico('notebook-pen')}</span><span class="body"><b>${esc(p.name)}</b><span class="de">${esc(p.addr || p.phone || '')}${(window.RECIPIENT_MAIL || {})[p.rcp] ? ' · ' + esc(window.RECIPIENT_MAIL[p.rcp]) : ''}</span></span>${ico('chevron-right')}</button>`).join('')}</div></div>
        ${App.flowHtml ? App.flowHtml('wohnung') : ''}
        <div class="card">${H.sections.map(g => `<details class="acc"><summary><span class="badge-ico ${g.col || ''}">${ico(g.ic)}</span>${esc(g.n)}<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${g.steps ? App.stepsHtml(g.steps) : ''}${g.html || ''}</div></details>`).join('')}</div>
        <p class="muted small">Перевірено: ${esc(H.updated)}. Це довідка, а не рішення відомства: точні суми для вашого випадку дає лише Sozialamt.</p>`;
      el.classList.add('stack');
    },
    onInput(e) { const k = e.target.dataset.h; if (!k) return; st[k] = e.target.value; document.getElementById('h-verdict').innerHTML = verdict(); },
    actions: { pers(el) { st.n = Number(el.dataset.v); App.refresh(); } },
  };
})();
