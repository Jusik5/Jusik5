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
    const kindNote = K.kind === 'bruttokalt' ? ' Лимит аренды здесь — вместе с коммунальными (Bruttokaltmiete), без отопления.' : K.kind === 'gesamt' ? ' Лимит здесь — всё вместе: аренда, коммунальные и отопление.' : '';
    return `<div class="card"><h2>Яку квартиру оплатить Sozialamt</h2>
          <div class="small muted" style="margin-bottom:.4rem">Скільки людей буде жити?</div>
          <div class="seg">${K.rows.map(x => `<button data-act="pers" data-v="${x[0]}" class="${st.n === x[0] ? 'on' : ''}">${x[0]}</button>`).join('')}</div>
          <div class="kpis"><div class="kpi"><small>Площа близько</small><b>${r[1] || '—'} м²</b></div><div class="kpi good"><small>${K.kind === 'gesamt' ? 'Всё вместе до' : K.kind === 'bruttokalt' ? 'Аренда с коммунальными до' : 'Оренда (Kaltmiete) до'}</small><b>${eur0(r[2])}</b></div>
            ${r[3] ? `<div class="kpi"><small>Комунальні до</small><b>${eur0(r[3])}</b></div>` : ''}${r[4] ? `<div class="kpi"><small>Опалення до</small><b>${eur0(r[4])}</b></div>` : ''}</div>
          <p class="small muted" style="margin:.7rem 0 0">Ліміти: ${esc(K.place)}, ${K.by ? `<a href="${esc(K.by)}" target="_blank" rel="noopener">по данным ведомства</a>` : 'по памятке Jobcenter Trier'}${K.since ? ` (с ${esc(K.since)})` : ''}.${K.note ? ' ' + esc(K.note) : ''} ${kindNote} Суммы могут обновиться: перед подписанием договора спросите у своего сотрудника в Sozialamt.</p></div>
        <div class="card"><h2>Перевірити квартиру з оголошення</h2>
          <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:.7rem">${inp('kalt', 'Kaltmiete, €', '450')}${inp('nk', 'Nebenkosten, €', '100')}${inp('heiz', 'Heizkosten, €', '90')}${inp('qm', 'Площа, м²', '48')}</div>
          <div id="h-verdict">${verdict()}</div></div>`;
  }
  function noLimitsHtml() {
    return `<div class="card"><h2>Яку квартиру оплатить Sozialamt</h2><p>Точных лимитов для вашего города в приложении пока нет. Они есть в памятке вашего Sozialamt или Jobcenter — «Richtlinie Kosten der Unterkunft» (KdU). Попросите её у своего сотрудника или найдите в интернете: «KdU Richtlinie» и название города.</p>
      <p class="muted small">Главное правило везде одинаковое: сначала получите письменное согласие ведомства (Zusicherung), потом подписывайте договор.</p></div>`;
  }

  App.views.housing = {
    title: 'Житло',
    render(el) {
      const K = window.KDU, H = window.HOUSING;
      const r = K ? K.rows[st.n - 1] || K.rows[K.rows.length - 1] : null;
      const inp = (k, label, ph) => `<label class="field" style="margin:0"><span>${label}</span><input data-h="${k}" inputmode="decimal" value="${esc(st[k])}" placeholder="${ph}"></label>`;
      el.innerHTML = `
        ${K ? limitsHtml(K, r, inp) : noLimitsHtml()}
