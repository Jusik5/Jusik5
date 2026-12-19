/* Экстренная помощь и личная карточка (Notfallkarte). */
(function () {
  const { ico, esc, telHref } = UI;

  const stepsHtml = steps => `<ol class="steps">${steps.map(s => `<li>${s.t}${s.say ? `<span class="say"><span class="row" style="flex-wrap:nowrap"><span style="flex:1" class="tap" data-say="${esc(s.say)}">${esc(s.say)}<small>${esc(s.ru || '')}</small></span><button class="btn ghost icon sm" data-show="${esc(s.say)}" data-hint="${esc(s.ru || '')}" aria-label="Показать собеседнику на весь экран">${ico('expand')}</button><button class="btn soft icon sm" data-say="${esc(s.say)}" aria-label="Прослушать">${ico('volume-2')}</button></span></span>` : ''}</li>`).join('')}</ol>`;
  App.stepsHtml = stepsHtml;

  App.views.sos = {
    title: 'Экстренная помощь',
    render(el) {
      const p = Store.s.profile;
      const script = [
        { t: '<b>Где?</b> Назовите адрес — это самое важное.', say: `Meine Adresse ist ${p.address || '… (Straße, Hausnummer), ' + window.PLACE.ort}.`, ru: 'Мой адрес …' },
        { t: '<b>Что случилось?</b> Скажите коротко.', say: 'Ich brauche einen Krankenwagen. Verdacht auf Herzinfarkt.', ru: 'Мне нужна скорая. Подозрение на инфаркт.' },
        { t: '<b>Сколько пострадавших?</b>', say: 'Eine Person.', ru: 'Один человек.' },
        { t: '<b>Кто звонит?</b> Назовите фамилию.', say: `Mein Name ist ${p.name || '…'}.`, ru: 'Моя фамилия …' },
        { t: '<b>Ждите вопросов и не кладите трубку первым.</b> Если не понимаете — скажите:', say: 'Ich spreche wenig Deutsch. Bitte langsam. Russisch?', ru: 'Я плохо говорю по-немецки. Пожалуйста, медленно. По-русски?' },
        { t: 'Откройте входную дверь, включите свет, приготовьте страховую карточку (Versichertenkarte), список лекарств и «Мою карточку».' },
      ];
      const floor = (p.floor || '').trim(), own = (p.addressSay || '').trim(), sayAddr = own && (p.addressSayFor == null || p.addressSayFor === p.address) ? own : (p.address ? window.deToCyr(p.address) : '');
      const addrDe = p.address ? `Meine Adresse ist ${p.address}${floor ? ', ' + floor : ''}.` : '';
      const addrCard = p.address ? `<div class="card addr-card"><div class="small muted" style="font-weight:700">ВАШ АДРЕС — НАЗОВИТЕ ЕГО ПЕРВЫМ</div>
          <div class="addr-de">${esc(p.address)}${floor ? '<br>' + esc(floor) : ''}</div>
          <div class="addr-say">${esc(sayAddr)}</div>
          <div class="small muted" style="margin:.3rem 0 .7rem">Вторая строка — как это примерно произнести. Поправить можно в «Моей карточке».</div>
          <div class="row"><button class="btn" data-say="${esc(addrDe)}">${ico('volume-2')}Послушать</button><button class="btn soft" data-show="${esc(p.address + (floor ? ', ' + floor : ''))}" data-hint="${esc(sayAddr)}">${ico('expand')}Показать крупно</button></div></div>`
        : `<a class="note" href="#card" style="text-decoration:none;color:inherit">${ico('map-pin')}<div><b>Впишите свой адрес в «Мою карточку»</b> — он будет показан здесь крупно и с подсказкой, как его произнести по телефону.</div></a>`;
      el.innerHTML = `
        ${addrCard}
        <div class="sos-grid stagger">${window.EMERGENCY.map(e => `<a class="sos-btn ${e.cls}" href="${telHref(e.num)}"><span class="pulse">${ico(e.ic)}</span><span class="t"><span class="n">${esc(e.num)}</span><b>${esc(e.name)}</b><span>${esc(e.note)}</span></span></a>`).join('')}</div>
        <div class="note red">${ico('triangle-alert')}<div><b>112 — при угрозе жизни:</b> боль в груди, удушье, потеря сознания, признаки инсульта (перекосило лицо, не слушается рука, невнятная речь), сильное кровотечение, пожар. Звонок бесплатный, работает даже без денег на счёте.<br><b>116 117</b> — если врач нужен срочно, но жизни ничто не угрожает (ночь, выходные).</div></div>
        ${App.flowHtml ? App.flowHtml('sos') : ''}
        <div class="grid g2">
          <div class="card"><h2>Что говорить по номеру 112</h2>${stepsHtml(script)}
            ${p.address ? '' : `<a class="btn soft sm" href="#card">${ico('id-card')}Внести адрес в карточку — он подставится сюда</a>`}</div>
          <div class="stack">
            <a class="tile" href="#card" style="text-decoration:none;color:inherit;flex-direction:row;align-items:center;min-height:0"><span class="badge-ico red">${ico('id-card')}</span><span style="flex:1"><b>Моя карточка для врачей</b><br><span class="muted small">болезни, лекарства, кому позвонить — на немецком</span></span>${ico('chevron-right')}</a>
            <div class="card"><h2>Важные телефоны</h2><div class="list">${window.HELPLINES.map(h => `<div class="item"><span class="body"><b>${esc(h.name)}</b><span>${esc(h.note)}</span></span><a class="btn sm nowrap" href="${telHref(h.num)}">${ico('phone')}<span class="num">${esc(h.show || h.num)}</span></a></div>`).join('')}</div></div>
          </div>
        </div>
        <div class="card"><h2>Порядок действий</h2>${window.PROCEDURES.map(pr => `<details class="acc"><summary><span class="badge-ico ${pr.col || ''}">${ico(pr.ic)}</span>${esc(pr.n)}<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${stepsHtml(pr.steps)}${pr.note ? `<div class="note">${ico('info')}<div>${pr.note}</div></div>` : ''}</div></details>`).join('')}</div>`;
      el.classList.add('stack');
    },
  };

  const FIELDS = [
    ['name', 'Name', 'Имя и фамилия (латиницей, как в документах)'], ['birth', 'Geburtsdatum', 'Дата рождения'], ['address', 'Adresse', 'Адрес: улица, дом, индекс, город'], ['floor', 'Etage / Name an der Klingel', 'Этаж и фамилия на звонке (по-немецки: 2. Stock, Klingel Petrenko)'], ['addressSay', '', 'Как произнести адрес по телефону (заполняется само, можно поправить)'],
    ['phone', 'Telefon', 'Мой телефон'], ['contactName', 'Im Notfall benachrichtigen', 'Кому сообщить (имя, кем приходится)'], ['contactPhone', 'Telefon der Kontaktperson', 'Телефон этого человека'],
    ['lang', 'Sprachen', 'Языки (например: Russisch, wenig Deutsch)'], ['insurance', 'Krankenkasse', 'Больничная касса'], ['insuranceNo', 'Versichertennummer', 'Номер страховки'],
    ['doctor', 'Hausarzt', 'Семейный врач'], ['doctorPhone', 'Telefon Hausarzt', 'Телефон врача'], ['blood', 'Blutgruppe', 'Группа крови'],
    ['illnesses', 'Erkrankungen', 'Болезни (лучше по-немецки: Diabetes, Bluthochdruck…)', 1], ['meds', 'Medikamente', 'Лекарства и дозировка', 1], ['allergies', 'Allergien', 'Аллергии', 1],
    ['extra', 'Hinweise', 'Другое важное (кардиостимулятор, слуховой аппарат, ключ у соседа…)', 1],
  ];

  App.views.card = {
    title: 'Моя карточка',
    render(el) {
      const p = Store.s.profile, filled = FIELDS.filter(f => p[f[0]] && f[1]);
      el.innerHTML = `
        <div class="note info no-print">${ico('info')}<div>Покажите эту карточку врачу скорой или в больнице — она на немецком. Данные хранятся только на вашем устройстве. Карточку можно распечатать и носить в кошельке.</div></div>
        <div class="idcard"><div class="hd">${ico('briefcase-medical')}NOTFALLKARTE · Medizinische Angaben</div>
          ${filled.length ? `<dl>${filled.map(f => `<dt>${f[1]}</dt><dd>${esc(p[f[0]]).replace(/\n/g, '<br>')}</dd>`).join('')}</dl>` : `<div class="empty">Карточка пока пустая. Нажмите «Заполнить».</div>`}</div>
        <div class="row no-print"><button class="btn" data-act="edit">${ico('pencil')}${filled.length ? 'Изменить' : 'Заполнить'}</button>
          ${filled.length ? `<button class="btn ghost" data-act="print">${ico('file-text')}Распечатать</button>` : ''}
          ${p.contactPhone ? `<a class="btn accent" href="${telHref(p.contactPhone)}">${ico('phone')}Позвонить: ${esc(p.contactName || 'близкому')}</a>` : ''}</div>`;
      el.classList.add('stack');
    },
    actions: {
      print: () => UI.print(),
      edit: () => UI.form({
        title: 'Моя карточка', values: Store.s.profile,
        fields: FIELDS.map(f => ({ k: f[0], label: f[1] ? `${f[2]} — ${f[1]}` : f[2], type: f[3] ? 'textarea' : 'text', placeholder: f[0] === 'birth' ? '31.12.1950' : f[0] === 'addressSay' ? (Store.s.profile.address ? window.deToCyr(Store.s.profile.address) : '') : f[0] === 'floor' ? '2. Stock, Klingel Petrenko' : '' }))
          .concat([{ type: 'html', html: `<details class="acc" style="margin-top:.4rem"><summary>${ico('circle-help')}Где на карте кассы номер страховки<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${window.PICS.egk}<p class="muted small">Номер страховки (Versichertennummer) — буква и девять цифр на лицевой стороне карты. Это рисунок-схема, не настоящая карта.</p></div></details>` }]),
        onSave(v) { const old = Store.s.profile;
          if ((v.address || '') !== (old.address || '') && (v.addressSay || '') === (old.addressSay || '')) v.addressSay = '';
          v.addressSayFor = v.addressSay ? (v.address || '') : '';
          Store.s.profile = v; Store.save(); App.refresh(); UI.toast('Карточка сохранена'); },
      }),
    },
  };
})();
