/* Аптека: поиск «что беспокоит», лекарства без рецепта и по рецепту, с произношением и озвучкой названий. */
(function () {
  const { ico, esc } = UI;
  const med = (m, rx) => `<div class="med"><div class="tap" data-say="${esc(m[0])}" role="button" tabindex="0"><b class="med-n">${esc(m[0])}</b> <span class="pr">[${esc(m[1])}]</span></div>
    <div>${rx ? '<span class="rx-badge">по рецепту</span>' : '<span class="rx-badge free">без рецепта</span>'}</div><p>${m[2]}</p>
    <p class="med-how"><b>${rx ? 'Как обычно принимают:' : 'Как принимать:'}</b> ${m[3]}</p>
    ${m[4] ? `<div class="med-warn">${ico('triangle-alert')}<div><b>Осторожно:</b> ${m[4]}</div></div>` : ''}
    <div class="acts"><button class="btn" data-show="${esc(rx ? m[0] : 'Ich hätte gern ' + m[0] + ', bitte.')}" data-hint="${esc(m[0])}">${ico('expand')}Показать фармацевту</button><button class="btn ghost" data-say="${esc(m[0])}">${ico('volume-2')}Послушать</button></div></div>`;
  const accs = (groups, rx, open) => groups.map(g => App.fold(esc(g.n), g.items.map(m => med(m, rx)).join(''), open === g.id ? 'open' : '')).join('');
  const symBtn = (s, i) => `<button data-act="sym" data-i="${i}">${esc(s.n)}</button>`;
  const find = (groups, name) => { for (const g of groups) { const m = g.items.find(x => x[0] === name); if (m) return m; } return null; };
  const norm = s => String(s).toLowerCase().replace(/\u0451/g, '\u0435');

  /** Привычное название (Но-шпа, Корвалол) → что это в Германии. Данные: window.HOME_MEDS. title — то название, которое набрал человек. */
  function homeHtml(h, title, shown) {
    const P = window.PHARM, R = window.RX, inOtc = h.card && find(P.groups, h.card), card = inOtc || (h.card && find(R.groups, h.card));
    // если в записи сказано «без рецепта», карточка показывается как безрецептурная, даже когда такое же лекарство есть и в списке «по рецепту»
    const cardRx = card && !inOtc && h.status !== 'otc';
    const badge = h.status === 'otc' ? '<span class="rx-badge free">без рецепта</span>' : h.status === 'rx' ? '<span class="rx-badge">по рецепту</span>' : '<span class="rx-badge none">в Германии не продаётся</span>';
    // для фразы и голоса — только само название, без пояснений в скобках и вариантов через «/» или «oder»
    const clean = h.de.split(/ \(|;| — | oder | \/ /)[0].trim(), otcAlt = h.status === 'none' && inOtc;
    const same = card && h.status !== 'none' && clean.toLowerCase().indexOf(h.card.toLowerCase()) === 0;
    const ask = h.status === 'otc' ? 'Ich hätte gern ' + clean + ', bitte.' : otcAlt ? 'Ich hätte gern ' + h.card + ', bitte.' : h.status === 'rx' ? 'Ich brauche ein Rezept für ' + clean + '.' : '';
    const name = (title || h.names[0]).replace(/^./, c => c.toUpperCase());
    const showCard = card && !(shown && shown.has(h.card));
    return `<div class="sym"><h3>${esc(name)} — ${h.status === 'none' ? 'в Германии не продаётся' : 'в Германии: ' + esc(h.de)}</h3>
      <div style="margin:.3rem 0">${badge} <span class="pr">${esc(h.sub || '')}</span></div>
      ${h.status === 'none' && h.de ? `<p><b>Чем заменяют:</b> ${esc(h.de)}</p>` : ''}<p>${esc(h.text)}</p>
      ${h.warn ? `<div class="med-warn">${ico('triangle-alert')}<div><b>Осторожно:</b> ${esc(h.warn)}</div></div>` : ''}
      ${ask ? `<div class="acts"><button class="btn" data-show="${esc(ask)}" data-hint="${esc(h.status === 'rx' ? 'покажите врачу' : 'покажите в аптеке')}">${ico('expand')}${h.status === 'rx' ? 'Показать врачу' : 'Показать фармацевту'}</button><button class="btn ghost" data-say="${esc(otcAlt ? h.card : clean)}">${ico('volume-2')}Как произносится</button></div>` : `<p class="muted">Покажите врачу или аптекарю старую упаковку — он подберёт, чем заменить.</p>`}
      ${showCard ? `<div class="sym-h ${cardRx ? 'rx' : ''}">${same ? 'Подробнее об этом лекарстве' : 'Похожее лекарство в Германии: ' + esc(h.card)}</div>${med(card, cardRx)}` : ''}</div>`;
  }
  /** Ищем по началу названия или началу слова в нём (не по середине слова), от трёх букв. Возвращает [запись, совпавшее название]. */
  const homeFind = words => { if (!words.some(w => w.length >= 3)) return []; const key = w => w.length > 4 ? w.slice(0, -1) : w, seen = new Set(), out = [];
    (window.HOME_MEDS || []).forEach(h => { const ok = n => { const s = norm(n); return words.every(w => s.indexOf(key(w)) === 0 || s.split(/[\s-]+/).some(p => p.indexOf(key(w)) === 0)); }, hit = h.names.find(ok);
      if (!hit || h.names.some(n => seen.has(norm(n)))) return; h.names.forEach(n => seen.add(norm(n))); out.push([h, hit]); });
    return out.slice(0, 3); };

  /** Результаты поиска: сначала по жалобам, затем по названиям лекарств. */
  function results(q) {
    const P = window.PHARM, R = window.RX, words = norm(q).split(/\s+/).filter(w => w.length > 1);
    if (!words.length) return '';
    const hit = t => words.every(w => norm(t).includes(w.length > 4 ? w.slice(0, w.length - 1) : w));
    const syms = (window.SYMPTOMS || []).filter(s => hit(s.n + ' ' + s.kw)).slice(0, 4);
    const shown = new Set(); let html = '';
    homeFind(words).forEach(([h, title]) => { html += homeHtml(h, title, shown); if (h.card) shown.add(h.card); });
    syms.forEach(s => {
      const o = s.otc.map(n => find(P.groups, n)).filter(Boolean), r = s.rx.map(n => find(R.groups, n)).filter(Boolean);
      o.concat(r).forEach(m => shown.add(m[0]));
      html += `<div class="sym"><h3>${esc(s.n)}</h3>
        ${s.doc ? `<div class="med-warn">${ico('triangle-alert')}<div><b>Когда к врачу:</b> ${esc(s.doc)}</div></div>` : ''}
        ${o.length ? `<div class="sym-h">Без рецепта — можно купить в аптеке</div>${o.map(m => med(m, false)).join('')}` : `<p class="muted">Без рецепта подходящих средств нет — нужен врач.</p>`}
        ${r.length ? `<div class="sym-h rx">По рецепту — выписывает врач</div>${r.map(m => med(m, true)).join('')}` : ''}</div>`;
    });
    const byName = [];
    P.groups.forEach(g => g.items.forEach(m => { if (!shown.has(m[0]) && hit(m[0] + ' ' + m[1] + ' ' + m[2])) byName.push(med(m, false)); }));
    R.groups.forEach(g => g.items.forEach(m => { if (!shown.has(m[0]) && hit(m[0] + ' ' + m[1] + ' ' + m[2])) byName.push(med(m, true)); }));
    if (byName.length) html += `<div class="sym"><h3>Лекарства по названию</h3>${byName.slice(0, 8).join('')}</div>`;
    return html || `<p class="muted">Ничего не нашлось. Попробуйте одно слово: «кашель», «колено», «изжога» — или выберите жалобу ниже.</p>`;
  }
  const paint = q => { const r = document.getElementById('pres'); if (r) r.innerHTML = results(q); };

  App.views.pharm = {
    title: 'Аптека и лекарства',
    render(el, param) {
      const P = window.PHARM, R = window.RX, q = param && param.startsWith('q=') ? param.slice(2) : '';
      const S = window.SYMPTOMS || [];
      el.innerHTML = `<div class="card ph-find"><h2>Что беспокоит?</h2>
          <label class="field"><input id="pq" type="search" value="${esc(q)}" placeholder="Что болит или беспокоит" autocomplete="off"><span>Напишите, что беспокоит («кашель», «колено», «давление») — или привычное лекарство: «но-шпа», «корвалол», «смекта»</span></label>
          <div id="pres">${results(q)}</div></div>
        <div class="sy">${S.slice(0, 6).map(symBtn).join('')}</div>
        ${S.length > 6 ? `<div class="folds sy-all">${App.fold('Все жалобы списком', `<div class="sy">${S.slice(6).map((s, i) => symBtn(s, i + 6)).join('')}</div>`)}</div>` : ''}
        <div class="bands">${App.band('dir/med', 'signpost', 's', 'Аптеки и дежурная аптека')}${App.band('german/pharmacy', 'talk', 'y', 'Фразы «В аптеке»')}
          <a class="band sos" href="tel:0613119240">${ART.pic('phone', 's')}<span><b>Отравление: <span class="nowrap">06131 19240</span></b></span></a></div>
        ${App.headPic('Без рецепта — по разделам', 'pills', 'y')}
        <div class="folds"><div class="card">${P.intro}</div>${accs(P.groups, false, param)}</div>
        ${App.headPic('По рецепту — по разделам', 'stetho', 's')}
        <div class="folds"><div class="card">${R.intro}</div>${accs(R.groups, true, param)}</div>
        ${App.headPic('Как получить рецепт', 'docs', 'y')}
        <div class="card">${App.stepsHtml(R.how)}<p>${esc(R.colors)}</p></div>
        <h2 class="hh">Пять правил</h2>
        <div class="card"><ol class="steps rules5">${P.rules.map(r => `<li>${r}</li>`).join('')}</ol></div>
        ${App.headPic('Что сказать аптекарю', 'talk', 's')}
        <div class="card says">${P.ask.map(p => App.sayHtml(p[0], p[1], p[2])).join('')}</div>
        ${App.headPic('Домашняя аптечка', 'health', 'n')}
        <div class="card"><ul class="kit">${P.kit.map(k => `<li>${esc(k)}</li>`).join('')}</ul></div>
        <p class="src">Проверено: ${esc(P.updated)}. Это общая справка, а не назначение врача. Дозы — для взрослых; всегда читайте вкладыш.</p>`;
      el.classList.add('stack', 'hs');
    },
    onInput(e) { if (e.target.id === 'pq') paint(e.target.value); },
    actions: { sym(b) { const s = window.SYMPTOMS[+b.dataset.i], inp = document.getElementById('pq'); inp.value = s.n; paint(s.n); document.getElementById('view').scrollTop = 0; } },
  };
})();
