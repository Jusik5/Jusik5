/* Создано tools/build-uk.js — не править вручную. */
/* Экстренная помощь и личная карточка (Notfallkarte). */
(function () {
  const { ico, esc, telHref } = UI;

  const stepsHtml = steps => `<ol class="steps">${steps.map(s => `<li>${s.t}${s.say ? `<span class="say"><span class="row" style="flex-wrap:nowrap"><span style="flex:1" class="tap" data-say="${esc(s.say)}">${esc(s.say)}<small>${esc(s.ru || '')}</small></span><button class="btn ghost icon sm" data-show="${esc(s.say)}" data-hint="${esc(s.ru || '')}" aria-label="Показати співрозмовнику на весь екран">${ico('expand')}</button><button class="btn soft icon sm" data-say="${esc(s.say)}" aria-label="Прослухати">${ico('volume-2')}</button></span></span>` : ''}</li>`).join('')}</ol>`;
  App.stepsHtml = stepsHtml;

  App.views.sos = {
    title: 'Екстрена допомога',
    render(el) {
      const p = Store.s.profile;
      const script = [
        { t: '<b>Де?</b> Назвіть адресу — це найважливіше.', say: `Meine Adresse ist ${p.address || '… (Straße, Hausnummer), ' + window.PLACE.ort}.`, ru: 'Моя адреса …' },
        { t: '<b>Що сталося?</b> Скажіть коротко.', say: 'Ich brauche einen Krankenwagen. Verdacht auf Herzinfarkt.', ru: 'Мені потрібна швидка. Підозра на інфаркт.' },
        { t: '<b>Скільки постраждалих?</b>', say: 'Eine Person.', ru: 'Одна людина.' },
        { t: '<b>Хто телефонує?</b> Назвіть прізвище.', say: `Mein Name ist ${p.name || '…'}.`, ru: 'Моє прізвище …' },
        { t: '<b>Чекайте на запитання і не кладіть слухавку першими.</b> Якщо не розумієте — скажіть:', say: 'Ich spreche wenig Deutsch. Bitte langsam. Russisch?', ru: 'Я погано розмовляю німецькою. Будь ласка, повільно. Російською?' },
        { t: 'Відчиніть вхідні двері, увімкніть світло, приготуйте страхову картку (Versichertenkarte), список ліків і «Мою картку».' },
      ];
      const floor = (p.floor || '').trim(), own = (p.addressSay || '').trim(), sayAddr = own && (p.addressSayFor == null || p.addressSayFor === p.address) ? own : (p.address ? window.deToCyr(p.address) : '');
      const addrDe = p.address ? `Meine Adresse ist ${p.address}${floor ? ', ' + floor : ''}.` : '';
      const addrCard = p.address ? `<div class="card addr-card"><div class="small muted" style="font-weight:700">ВАША АДРЕСА — НАЗВІТЬ ЇЇ ПЕРШОЮ</div>
          <div class="addr-de">${esc(p.address)}${floor ? '<br>' + esc(floor) : ''}</div>
          <div class="addr-say">${esc(sayAddr)}</div>
          <div class="small muted" style="margin:.3rem 0 .7rem">Другий рядок — як це приблизно вимовити. Виправити можна в «Моїй картці».</div>
          <div class="row"><button class="btn" data-say="${esc(addrDe)}">${ico('volume-2')}Послухати</button><button class="btn soft" data-show="${esc(p.address + (floor ? ', ' + floor : ''))}" data-hint="${esc(sayAddr)}">${ico('expand')}Показати великими літерами</button></div></div>`
        : `<a class="note" href="#card" style="text-decoration:none;color:inherit">${ico('map-pin')}<div><b>Впишіть свою адресу в «Мою картку»</b> — її буде показано тут великими літерами з підказкою, як її вимовити по телефону.</div></a>`;
      el.innerHTML = `
        ${addrCard}
        <div class="sos-grid stagger">${window.EMERGENCY.map(e => `<a class="sos-btn ${e.cls}" href="${telHref(e.num)}"><span class="pulse">${ico(e.ic)}</span><span class="t"><span class="n">${esc(e.num)}</span><b>${esc(e.name)}</b><span>${esc(e.note)}</span></span></a>`).join('')}</div>
        <div class="note red">${ico('triangle-alert')}<div><b>112 — у разі загрози життю:</b> біль у грудях, ядуха, втрата свідомості, ознаки інсульту (перекосило обличчя, не слухається рука, нерозбірлива мова), сильна кровотеча, пожежа. Дзвінок безкоштовний, працює навіть без грошей на рахунку.<br><b>116 117</b> — якщо лікар потрібен терміново, але життю ніщо не загрожує (ніч, вихідні).</div></div>
        ${App.flowHtml ? App.flowHtml('sos') : ''}
        <div class="grid g2">
          <div class="card"><h2>Що говорити за номером 112</h2>${stepsHtml(script)}
            ${p.address ? '' : `<a class="btn soft sm" href="#card">${ico('id-card')}Внести адресу в картку — вона підставиться сюди</a>`}</div>
          <div class="stack">
            <a class="tile" href="#card" style="text-decoration:none;color:inherit;flex-direction:row;align-items:center;min-height:0"><span class="badge-ico red">${ico('id-card')}</span><span style="flex:1"><b>Моя картка для лікарів</b><br><span class="muted small">хвороби, ліки, кому зателефонувати — німецькою</span></span>${ico('chevron-right')}</a>
            <div class="card"><h2>Важливі телефони</h2><div class="list">${window.HELPLINES.map(h => `<div class="item"><span class="body"><b>${esc(h.name)}</b><span>${esc(h.note)}</span></span><a class="btn sm nowrap" href="${telHref(h.num)}">${ico('phone')}<span class="num">${esc(h.show || h.num)}</span></a></div>`).join('')}</div></div>
          </div>
        </div>
        <div class="card"><h2>Порядок дій</h2>${window.PROCEDURES.map(pr => `<details class="acc"><summary><span class="badge-ico ${pr.col || ''}">${ico(pr.ic)}</span>${esc(pr.n)}<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${stepsHtml(pr.steps)}${pr.note ? `<div class="note">${ico('info')}<div>${pr.note}</div></div>` : ''}</div></details>`).join('')}</div>`;
      el.classList.add('stack');
    },
  };

  const FIELDS = [
    ['name', 'Name', 'Ім’я та прізвище (латиницею, як у документах)'], ['birth', 'Geburtsdatum', 'Дата народження'], ['address', 'Adresse', 'Адреса: вулиця, будинок, індекс, місто'], ['floor', 'Etage / Name an der Klingel', 'Поверх і прізвище на дзвінку (німецькою: 2. Stock, Klingel Petrenko)'], ['addressSay', '', 'Як вимовити адресу по телефону (заповнюється саме, можна виправити)'],
    ['phone', 'Telefon', 'Мій телефон'], ['contactName', 'Im Notfall benachrichtigen', 'Кого повідомити (ім’я, ким доводиться)'], ['contactPhone', 'Telefon der Kontaktperson', 'Телефон цієї людини'],
    ['lang', 'Sprachen', 'Мови (наприклад: Russisch, wenig Deutsch)'], ['insurance', 'Krankenkasse', 'Лікарняна каса'], ['insuranceNo', 'Versichertennummer', 'Страховий номер'],
    ['doctor', 'Hausarzt', 'Сімейний лікар'], ['doctorPhone', 'Telefon Hausarzt', 'Телефон лікаря'], ['blood', 'Blutgruppe', 'Група крові'],
    ['illnesses', 'Erkrankungen', 'Хвороби (краще німецькою: Diabetes, Bluthochdruck…)', 1], ['meds', 'Medikamente', 'Ліки та дозування', 1], ['allergies', 'Allergien', 'Алергії', 1],
    ['extra', 'Hinweise', 'Інше важливе (кардіостимулятор, слуховий апарат, ключ у сусіда…)', 1],
  ];

  App.views.card = {
    title: 'Моя картка',
    render(el) {
      const p = Store.s.profile, filled = FIELDS.filter(f => p[f[0]] && f[1]);
      el.innerHTML = `
        <div class="note info no-print">${ico('info')}<div>Покажіть цю картку лікареві швидкої або в лікарні — вона німецькою. Дані зберігаються лише на вашому пристрої. Картку можна роздрукувати і носити в гаманці.</div></div>
        <div class="idcard"><div class="hd">${ico('briefcase-medical')}NOTFALLKARTE · Medizinische Angaben</div>
          ${filled.length ? `<dl>${filled.map(f => `<dt>${f[1]}</dt><dd>${esc(p[f[0]]).replace(/\n/g, '<br>')}</dd>`).join('')}</dl>` : `<div class="empty">Картка поки порожня. Натисніть «Заповнити».</div>`}</div>
        <div class="row no-print"><button class="btn" data-act="edit">${ico('pencil')}${filled.length ? 'Змінити' : 'Заповнити'}</button>
          ${filled.length ? `<button class="btn ghost" data-act="print">${ico('file-text')}Роздрукувати</button>` : ''}
          ${p.contactPhone ? `<a class="btn accent" href="${telHref(p.contactPhone)}">${ico('phone')}Зателефонувати: ${esc(p.contactName || 'близькій людині')}</a>` : ''}</div>`;
      el.classList.add('stack');
    },
    actions: {
      print: () => UI.print(),
      edit: () => UI.form({
        title: 'Моя картка', values: Store.s.profile,
        fields: FIELDS.map(f => ({ k: f[0], label: f[1] ? `${f[2]} — ${f[1]}` : f[2], type: f[3] ? 'textarea' : 'text', placeholder: f[0] === 'birth' ? '31.12.1950' : f[0] === 'addressSay' ? (Store.s.profile.address ? window.deToCyr(Store.s.profile.address) : '') : f[0] === 'floor' ? '2. Stock, Klingel Petrenko' : '' }))
          .concat([{ type: 'html', html: `<details class="acc" style="margin-top:.4rem"><summary>${ico('circle-help')}Де на картці каси номер страхування<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${window.PICS.egk}<p class="muted small">Номер страхування (Versichertennummer) — літера і дев’ять цифр на лицьовому боці картки. Це малюнок-схема, не справжня картка.</p></div></details>` }]),
        onSave(v) { const old = Store.s.profile;
          if ((v.address || '') !== (old.address || '') && (v.addressSay || '') === (old.addressSay || '')) v.addressSay = '';
          v.addressSayFor = v.addressSay ? (v.address || '') : '';
          Store.s.profile = v; Store.save(); App.refresh(); UI.toast('Картку збережено'); },
      }),
    },
  };
})();
