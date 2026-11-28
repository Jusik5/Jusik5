/* Создано tools/build-uk.js — не править вручную. */
/* Аптека: лекарства без рецепта по разделам, с произношением и озвучкой названий. */
(function () {
  const { ico, esc } = UI;
  const med = m => `<div class="med"><div class="row" style="flex-wrap:nowrap;align-items:flex-start">
      <div style="flex:1;min-width:0" class="tap" data-say="${esc(m[0])}" role="button" tabindex="0"><b class="med-n">${esc(m[0])}</b> <span class="pr">[${esc(m[1])}]</span><div>${m[2]}</div></div>
      <button class="btn soft icon" data-say="${esc(m[0])}" aria-label="Прослухати">${ico('volume-2')}</button></div>
    <div class="med-how">${ico('clock')}<div><b>Як приймати:</b> ${m[3]}</div></div>
    ${m[4] ? `<div class="med-warn">${ico('triangle-alert')}<div><b>Обережно:</b> ${m[4]}</div></div>` : ''}</div>`;
  const row = p => `<div class="phrase"><div class="body tap" data-say="${esc(p[0])}" role="button" tabindex="0"><span class="de">${esc(p[0])}</span><span class="pr">[${esc(p[2])}]</span><span class="ru">${esc(p[1])}</span></div><button class="btn soft icon" data-say="${esc(p[0])}" aria-label="Прослухати">${ico('volume-2')}</button></div>`;

  App.views.pharm = {
    title: 'Аптека: без рецепта',
    render(el, param) {
      const P = window.PHARM;
      el.innerHTML = `<div class="note info">${ico('info')}<div>${P.intro}</div></div>
        <div class="card"><h2>Ліки за розділами</h2>${P.groups.map(g => `<details class="acc" ${param === g.id ? 'open' : ''}><summary><span class="badge-ico">${ico(g.ic)}</span>${esc(g.n)}<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${g.items.map(med).join('')}</div></details>`).join('')}</div>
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
  };
})();
