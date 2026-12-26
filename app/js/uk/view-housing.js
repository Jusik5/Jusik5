/* Создано tools/build-uk.js — не править вручную. */
/* Жильё: калькулятор «оплатит ли Sozialamt эту квартиру» и инструкции. */
(function () {
  const { ico, esc, eur0 } = UI;
  /* Рисунки к шагам и билетам в тех же красках, что в art.js (поле 120×90): нужны только городским экранам. */
  const phone = s => `<path class="n" d="M38 3h44v84H38z"/><path class="p" d="M42 11h36v64H42z"/><path class="p" d="M55 79h10v4H55z"/>${s}`;
  const laptop = s => `<path class="n" d="M20 8h80v58H20z"/><path class="p" d="M26 14h68v46H26z"/><path class="n" d="M8 70h104l-7 12H15z"/><path class="s" d="M26 14h68v9H26z"/>${s}`;
  const leaf = n => `<path class="p" d="M18 16h84v58l-14 11H18z"/><path class="n" d="M18 8h84v15H18z"/><path class="s" d="M102 74H88v11z"/><circle class="y" cx="38" cy="15" r="3.5"/><circle class="y" cx="82" cy="15" r="3.5"/><text class="tr" x="60" y="68" text-anchor="middle" style="font-size:48px">${n}</text>`;
  const form = '<path class="p" d="M22 5h62v80H22z"/><path class="n" d="M30 13h30v6H30z"/><path class="s" d="M30 27h46v10H30zM30 43h46v10H30z"/>';
  const cross = (x, y, r) => `<circle class="r" cx="${x}" cy="${y}" r="${r}"/><path class="lp" style="stroke-width:5" d="M${x - r * .4} ${y - r * .4}l${r * .8} ${r * .8}M${x + r * .4} ${y - r * .4}l${-r * .8} ${r * .8}"/>`;
  const OWN = {
    smart: phone('<path class="n" d="M47 24h11v11H47zM62 24h11v11H62zM47 39h11v11H47zM62 39h5v5h-5zM68 45h5v5h-5z"/><path class="r" d="M47 57h26v9H47z"/>'),
    nophone: `<path class="n" d="M12 12h36v68H12z"/><path class="p" d="M16 19h28v50H16z"/>${cross(30, 44, 15)}<path class="r" d="M56 28h58v38H56z"/><path class="n" d="M56 35h58v7H56z"/><path class="y" d="M63 49h12v10H63z"/><path class="lp" d="M82 51h24M82 58h15"/>`,
    laptop: laptop('<path class="n" d="M33 31h36v5H33zM33 41h26v5H33z"/><path class="r" d="M69 46h20v9H69z"/>'),
    fake: laptop('<path class="r" d="M60 24l21 33H39z"/><path class="p" d="M57.500 34h5v12h-5zM57.500 49h5v5h-5z"/>'),
    cal1: leaf(1), cal10: leaf(10),
    form: `${form}<path class="ln" d="M31 73c5-9 9-9 9-2s6 2 11-3"/><path class="y" d="M103 26l9 6-31 44-11 5 2-12z"/><path class="n" d="M70 81l2-9 6 4.500z"/>`,
    cancel: `${form}<path class="ln" d="M31 65h26M31 74h18"/>${cross(82, 62, 20)}`,
    photo: '<path class="p" d="M32 4h56v82H32z"/><path class="s" d="M38 10h44v58H38z"/><circle class="y" cx="60" cy="33" r="12"/><path class="r" d="M40 68c0-15 8-20 20-20s20 5 20 20z"/><path class="n" d="M47 31c0-11 5-15 13-15s13 5 13 13c-9 1-13-1-17-5-2 4-5 6-9 7z"/>',
    check: '<path class="r" d="M8 24h104v14a9 9 0 000 18v14H8V56a9 9 0 000-18z"/><path class="p" d="M20 32h58v30H20z"/><path class="ln" d="M86 26v42" stroke-dasharray="1 8"/><path class="ln" style="stroke-width:7" d="M34 47l10 10 20-21"/>',
    machine: '<path class="n" d="M28 4h64v82H28z"/><path class="s" d="M36 12h48v28H36z"/><path class="ln" d="M44 22h32M44 31h20"/><path class="p" d="M36 48h20v18H36z"/><path class="n" d="M40 52h4v4h-4zM48 52h4v4h-4zM40 59h4v4h-4zM48 59h4v4h-4z"/><path class="p" d="M62 50h22v5H62z"/><path class="y" d="M65 53h16v24H65z"/><path class="r" d="M65 60h16v5H65z"/>',
    pass: '<path class="p" d="M10 14h100v62H10z"/><path class="y" d="M66 14h44v62z"/><path class="n" d="M18 22h40v7H18z"/><path class="s" d="M18 36h22v30H18z"/><circle class="n" cx="29" cy="46" r="5"/><path class="n" d="M20 66c0-8 3-12 9-12s9 4 9 12z"/><path class="ln" d="M48 42h20M48 52h28M48 62h36"/>',
    stamp: '<path class="p" d="M14 8h92v74H14z"/><path class="ln" d="M24 20h38M24 31h28M24 42h20"/><path class="r" d="M62 34h34v38H62z"/><circle class="p" cx="79" cy="53" r="12"/><path class="ln" style="stroke-width:4" d="M73 53l5 5 8-10"/><path class="y" d="M24 56h26v16H24z"/>',
    chair: '<circle class="r" cx="50" cy="13" r="9"/><path class="r" d="M42 25h16v14h20v8H46c-3 0-4-2-4-5z"/><path class="ln" style="stroke-width:5" d="M78 46l12 28h12M36 28v18"/><circle class="ln" style="stroke-width:6" cx="52" cy="60" r="23"/><circle class="y" cx="52" cy="60" r="7"/>',
    train: '<path class="p" d="M0 28h70c20 0 38 14 44 32 2 8-3 12-12 12H0z"/><path class="n" d="M70 34c14 2 24 9 30 18H78c-5 0-8-3-8-8zM6 36h14v14H6zM26 36h14v14H26zM46 36h14v14H46z"/><path class="r" d="M0 56h112l2 6H0z"/><path class="n" d="M0 74h118v5H0z"/><circle class="y" cx="104" cy="66" r="3.500"/>',
    bahn: '<path class="n" d="M18 26h92v56H18z"/><path class="r" d="M10 14h92v56H10z"/><path class="p" d="M10 24h92v9H10z"/><path class="y" d="M19 41h16v12H19z"/><text class="tp" x="68" y="59" text-anchor="middle" style="font-size:24px">%</text>',
    chip: '<path class="n" d="M18 26h92v56H18z"/><path class="p" d="M10 14h92v56H10z"/><path class="r" d="M10 14h92v14H10z"/><path class="y" d="M19 37h16v12H19z"/><path class="ln" d="M44 41h46M44 50h34M20 60h40"/>',
    old: '<circle class="y" cx="60" cy="30" r="17"/><path class="p" d="M41 28c-4-26 42-26 38 0-6-8-10-11-19-11s-13 3-19 11z"/><circle class="p" cx="60" cy="8" r="7"/><path class="r" d="M26 88c0-26 12-36 34-36s34 10 34 36z"/><path class="ln" d="M46 31a6 6 0 1012 0 6 6 0 10-12 0zM62 31a6 6 0 1012 0 6 6 0 10-12 0zM58 31h4"/><path class="p" d="M50 53l10 14 10-14z"/>',
    pin: '<path class="p" d="M4 40l32-10 48 10 32-10v44L84 84 36 74 4 84z"/><path class="ln" d="M36 32v41M84 42v41M14 58c12-8 30 10 44 2s28-12 46-4"/><path class="r" d="M60 4c13 0 22 9 22 21 0 14-14 24-22 39-8-15-22-25-22-39C38 13 47 4 60 4z"/><circle class="p" cx="60" cy="25" r="8"/>',
  };
  const pic = (k, g) => OWN[k] ? `<span class="pic g-${g || 's'}" aria-hidden="true"><svg viewBox="0 0 120 90">${OWN[k]}</svg></span>` : ART.pic(k, g);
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
