/* Создано tools/build-uk.js — не править вручную. */
/* Аптека: поиск «что беспокоит», лекарства без рецепта и по рецепту, с произношением и озвучкой названий. */
(function () {
  const { ico, esc } = UI;
  const med = (m, rx) => `<div class="med"><div class="row" style="flex-wrap:nowrap;align-items:flex-start">
      <div style="flex:1;min-width:0" class="tap" data-say="${esc(m[0])}" role="button" tabindex="0"><b class="med-n">${esc(m[0])}</b> ${rx ? '<span class="rx-badge">за рецептом</span>' : '<span class="rx-badge free">без рецепта</span>'} <span class="pr">[${esc(m[1])}]</span><div>${m[2]}</div></div>
      <button class="btn soft icon" data-say="${esc(m[0])}" aria-label="Прослухати">${ico('volume-2')}</button></div>
    <div class="med-how">${ico('clock')}<div><b>${rx ? 'Як зазвичай приймають:' : 'Як приймати:'}</b> ${m[3]}</div></div>
    ${m[4] ? `<div class="med-warn">${ico('triangle-alert')}<div><b>Обережно:</b> ${m[4]}</div></div>` : ''}</div>`;
  const row = p => `<div class="phrase"><div class="body tap" data-say="${esc(p[0])}" role="button" tabindex="0"><span class="de">${esc(p[0])}</span><span class="pr">[${esc(p[2])}]</span><span class="ru">${esc(p[1])}</span></div><button class="btn soft icon" data-say="${esc(p[0])}" aria-label="Прослухати">${ico('volume-2')}</button></div>`;
  const accs = (groups, rx, open) => groups.map(g => `<details class="acc" ${open === g.id ? 'open' : ''}><summary><span class="badge-ico ${rx ? 'amber' : ''}">${ico(g.ic)}</span>${esc(g.n)}<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${g.items.map(m => med(m, rx)).join('')}</div></details>`).join('');
  const find = (groups, name) => { for (const g of groups) { const m = g.items.find(x => x[0] === name); if (m) return m; } return null; };
  const norm = s => String(s).toLowerCase().replace(/\u0451/g, '\u0435');

  /** Результаты поиска: сначала по жалобам, затем по названиям лекарств. */
  function results(q) {
    const P = window.PHARM, R = window.RX, words = norm(q).split(/\s+/).filter(w => w.length > 1);
    if (!words.length) return '';
    const hit = t => words.every(w => norm(t).includes(w.length > 4 ? w.slice(0, w.length - 1) : w));
    const syms = (window.SYMPTOMS || []).filter(s => hit(s.n + ' ' + s.kw)).slice(0, 4);
    const shown = new Set(); let html = '';
    syms.forEach(s => {
      const o = s.otc.map(n => find(P.groups, n)).filter(Boolean), r = s.rx.map(n => find(R.groups, n)).filter(Boolean);
      o.concat(r).forEach(m => shown.add(m[0]));
      html += `<div class="sym"><h3>${esc(s.n)}</h3>
        ${s.doc ? `<div class="note warn" style="margin:.5rem 0">${ico('triangle-alert')}<div><b>Коли до лікаря:</b> ${esc(s.doc)}</div></div>` : ''}
        ${o.length ? `<div class="sym-h">${ico('pill')}Без рецепта — можна купити в аптеці</div>${o.map(m => med(m, false)).join('')}` : `<p class="muted">Без рецепта відповідних засобів немає — потрібен лікар.</p>`}
        ${r.length ? `<div class="sym-h rx">${ico('stethoscope')}За рецептом — виписує лікар</div>${r.map(m => med(m, true)).join('')}` : ''}</div>`;
    });
    const byName = [];
    P.groups.forEach(g => g.items.forEach(m => { if (!shown.has(m[0]) && hit(m[0] + ' ' + m[1] + ' ' + m[2])) byName.push(med(m, false)); }));
    R.groups.forEach(g => g.items.forEach(m => { if (!shown.has(m[0]) && hit(m[0] + ' ' + m[1] + ' ' + m[2])) byName.push(med(m, true)); }));
    if (byName.length) html += `<div class="sym"><h3>Ліки за назвою</h3>${byName.slice(0, 8).join('')}</div>`;
    return html || `<p class="muted">Нічого не знайшлося. Спробуйте одне слово: «кашель», «коліно», «печія» — або оберіть скаргу нижче.</p>`;
  }
  const paint = q => { const r = document.getElementById('pres'); if (r) r.innerHTML = results(q); };

  App.views.pharm = {
    title: 'Аптека і ліки',
    render(el, param) {
      const P = window.PHARM, R = window.RX, q = param && param.startsWith('q=') ? param.slice(2) : '';
      el.innerHTML = `<div class="card"><h2>Що турбує?</h2>
          <label class="field" style="margin:0"><span>Напишіть одним-двома словами: «голова», «кашель», «коліно», «тиск»</span><input id="pq" type="search" value="${esc(q)}" placeholder="Що болить або турбує" autocomplete="off"></label>
          <div id="pres" style="margin-top:.8rem">${results(q)}</div>
          <div class="chips" style="margin-top:.6rem">${(window.SYMPTOMS || []).map((s, i) => `<button class="chip" data-act="sym" data-i="${i}">${esc(s.n)}</button>`).join('')}</div></div>
        <div class="note info">${ico('info')}<div>${P.intro}</div></div>
        <div class="card"><h2>Без рецепта — за розділами</h2>${accs(P.groups, false, param)}</div>
        <div class="card"><h2>За рецептом — за розділами</h2><div class="note" style="margin-bottom:.6rem">${ico('stethoscope')}<div>${R.intro}</div></div>${accs(R.groups, true, param)}</div>
        <div class="card"><h2>Як отримати рецепт</h2>${App.stepsHtml(R.how)}<p class="muted small" style="margin-top:.7rem">${esc(R.colors)}</p></div>
        <div class="card"><h2>П’ять правил</h2><ol class="rules">${P.rules.map(r => `<li>${r}</li>`).join('')}</ol></div>
        <div class="card"><h2>Що сказати аптекарю</h2>${P.ask.map(row).join('')}</div>
        <div class="grid g3">
          <button class="tile" data-go="dir/med" style="min-height:0;flex-direction:row;align-items:center"><span class="badge-ico">${ico('map-pin')}</span><b style="flex:1">Аптеки та чергова аптека</b></button>
          <button class="tile" data-go="german/pharmacy" style="min-height:0;flex-direction:row;align-items:center"><span class="badge-ico amber">${ico('languages')}</span><b style="flex:1">Фрази «В аптеці»</b></button>
          <a class="tile" href="tel:0613119240" style="text-decoration:none;color:inherit;min-height:0;flex-direction:row;align-items:center"><span class="badge-ico red">${ico('phone')}</span><b style="flex:1">Отруєння: 06131 19240</b></a>
        </div>
        <div class="card"><h2>Домашня аптечка</h2><ul>${P.kit.map(k => `<li>${esc(k)}</li>`).join('')}</ul></div>
        <p class="muted small">Перевірено: ${esc(P.updated)}. Це загальна довідка, а не призначення лікаря. Дози — для дорослих; завжди читайте інструкцію-вкладку.</p>`;
      el.classList.add('stack');
    },
    onInput(e) { if (e.target.id === 'pq') paint(e.target.value); },
    actions: { sym(b) { const s = window.SYMPTOMS[+b.dataset.i], inp = document.getElementById('pq'); inp.value = s.n; paint(s.n); document.getElementById('view').scrollTop = 0; } },
  };
})();
