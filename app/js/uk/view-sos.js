/* Создано tools/build-uk.js — не править вручную. */
/* Экстренная помощь и личная карточка (Notfallkarte). */
(function () {
  const { ico, esc, telHref } = UI;

  /* длинные немецкие слова переносим по частям, номера телефонов не разрываем */
  const soft = s => s.replace(/§ (?=\d)/g, '§\u00A0').replace(/(достоприме)(чатель)(?=н)/gi, '$1\u00AD$2\u00AD').replace(/(Kranken(?=behandlungs)|Schwer(?=behinderten)|Staats(?=angeh)|angehörig(?=keit))/g, '$1\u00AD').replace(/(behandlungs|behinderten|Zuzahlungs|Rundfunk|Haupt|Grund|Personen|Versicherten|Aufenthalts|Bereitschafts|Ausländer)(?=[a-zäöü]{5})/g, '$1\u00AD').replace(/(Wohnungsgeber|Zulassungs|Mietschulden|Regelbedarfs|Pflegestütz|Verbands|Wohnberechtigungs|Sozialpsychiatri)(?=[a-zäöü]{4})/g, '$1\u00AD').replace(/(\u0440\u043e\u0441\u0456\u0439\u0441\u044c\u043a\u043e|\u0443\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u043e)(?=\u043c\u043e\u0432\u043d)/gi, '$1\u00AD').replace(/(\d) (?=\d|€)/g, '$1\u00A0');
  App.soft = soft;
  /* то же для готовой разметки: только видимый текст, атрибуты тегов не трогаем */
  const softHtml = h => h.replace(/(^|>)[^<]+/g, soft);
  App.softHtml = softHtml;
  /** Немецкая фраза: сама фраза, перевод и две подписанные кнопки — послушать и показать собеседнику. pr — произношение. */
  App.sayHtml = (de, ru, pr) => `<span class="say"><span class="tap" data-say="${esc(de)}"><span lang="de">${soft(esc(de))}</span>${pr ? `<i>[${esc(pr)}]</i>` : ''}${ru ? `<small>${esc(ru)}</small>` : ''}</span><span class="say-b"><button class="btn" data-say="${esc(de)}">${ico('volume-2')}Послухати</button><button class="btn ghost" data-show="${esc(de)}" data-hint="${esc(ru || '')}">${ico('expand')}Показати</button></span></span>`;
  const stepsHtml = steps => `<ol class="steps">${steps.map(s => `<li>${softHtml(s.t)}${s.say ? App.sayHtml(s.say, s.ru) : ''}</li>`).join('')}</ol>`;
  App.stepsHtml = stepsHtml;
  /* Общие детали экранов здоровья и справок: строка с рисунком, раскрывающаяся строка, заголовок с рисунком. */
  App.band = (go, pic, field, name, sub) => `<button class="band" data-go="${go}">${ART.pic(pic, field)}<span><b>${name}</b>${sub ? `<small>${sub}</small>` : ''}</span></button>`;
  App.fold = (name, html, attrs) => `<details class="acc" ${attrs || ''}><summary><span>${soft(name)}</span><i class="pm" aria-hidden="true"></i></summary><div class="in">${softHtml(html)}</div></details>`;
  App.headPic = (name, pic, field) => `<div class="hh"><h2>${soft(name)}</h2>${ART.pic(pic, field)}</div>`;
  App.lead = (pic, field, html) => `<div class="lead">${ART.pic(pic, field)}<div>${softHtml(html)}</div></div>`;
  const PR_PIC = { 'heart-pulse': ['ambulance', 's'], accessibility: ['people', 'y'], stethoscope: ['stetho', 'n'], flame: ['bell', 's'], shield: ['money', 'y'], phone: ['phone', 's'], key: ['key', 'n'], zap: ['lamp', 'y'] };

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
      const addrCard = p.address ? `<div class="card addr-card"><h2>Ваша адреса — назвіть її першою</h2>
          <div class="addr-de" lang="de">${esc(p.address)}${floor ? '<br>' + esc(floor) : ''}</div>
          <div class="addr-say">${esc(sayAddr)}</div>
          <p>Другий рядок — як це приблизно вимовити. Виправити можна в «Моїй картці».</p>
          <div class="acts"><button class="btn" data-say="${esc(addrDe)}">${ico('volume-2')}Послухати</button><button class="btn ghost" data-show="${esc(p.address + (floor ? ', ' + floor : ''))}" data-hint="${esc(sayAddr)}">${ico('expand')}Показати великими літерами</button></div></div>`
        : `<div class="bands"><a class="band" href="#card">${ART.pic('house', 'y')}<span><b>Впишіть свою адресу в «Мою картку»</b><small>Вона буде показана тут великими літерами та з підказкою, як її вимовити телефоном.</small></span></a></div>`;
      el.innerHTML = `
        <div class="sos-num">${window.EMERGENCY.map(e => `<a class="${e.cls}" href="${telHref(e.num)}"><span class="n">${esc(e.num)}</span>${ART.st('tel')}<span class="t"><b>${esc(e.name)}</b><small>${esc(e.note)}</small></span></a>`).join('')}</div>
        ${addrCard}
        <div class="card sos-when"><p><b>112 — у разі загрози життю:</b> біль у грудях, ядуха, втрата свідомості, ознаки інсульту (перекосило обличчя, не слухається рука, нерозбірлива мова), сильна кровотеча, пожежа. Дзвінок безкоштовний, працює навіть без грошей на рахунку.</p><p><b>116 117</b> — якщо лікар потрібен терміново, але життю ніщо не загрожує (ніч, вихідні).</p></div>
        <div class="bands"><a class="band" href="#card">${ART.pic('card', 's')}<span><b>Моя картка для лікарів</b><small>хвороби, ліки, кому зателефонувати — німецькою</small></span></a></div>
        ${App.headPic('Що говорити за номером 112', 'phone', 's')}
        <div class="card">${stepsHtml(script)}
          ${p.address ? '' : `<a class="btn ghost" href="#card">Внести адресу в картку — вона підставиться сюди</a>`}</div>
        <h2 class="hh">Порядок дій</h2>
        <div class="bands folds">${window.PROCEDURES.map(pr => { const d = PR_PIC[pr.ic] || ['sheet', 's']; return `<details class="acc"><summary>${ART.pic(d[0], d[1])}<span><b>${esc(pr.n)}</b></span><i class="pm" aria-hidden="true"></i></summary><div class="in">${stepsHtml(pr.steps)}${pr.note ? `<div class="note"><div>${pr.note}</div></div>` : ''}</div></details>`; }).join('')}</div>
        <h2 class="hh">Важливі телефони</h2>
        <div class="lines">${window.HELPLINES.map(h => `<div class="line"><b>${esc(h.name)}</b><p>${soft(esc(h.note))}</p><a class="tel-big" href="${telHref(h.num)}">${ART.st('tel')}<span class="num">${esc(h.show || h.num)}</span></a></div>`).join('')}</div>
        ${App.flowHtml ? App.flowHtml('sos') : ''}`;
      el.classList.add('stack', 'hs');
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
        <p class="no-print">Покажіть цю картку лікареві швидкої або в лікарні — вона німецькою. Дані зберігаються лише на вашому пристрої. Картку можна роздрукувати і носити в гаманці.</p>
        <div class="idcard"><div class="hd" lang="de"><b>NOTFALLKARTE</b><span>Medizinische Angaben</span></div>
          ${filled.length ? `<dl>${filled.map(f => `<div><dt>${f[1]}</dt><dd>${esc(p[f[0]]).replace(/\n/g, '<br>')}</dd></div>`).join('')}</dl>` : `<div class="empty">${ART.pic('card', 's')}Картка поки порожня. Натисніть «Заповнити».</div>`}</div>
        <div class="acts no-print"><button class="btn" data-act="edit">${ico('pencil')}${filled.length ? 'Змінити' : 'Заповнити'}</button>
          ${filled.length ? `<button class="btn ghost" data-act="print">${ico('file-text')}Роздрукувати</button>` : ''}
          ${p.contactPhone ? `<a class="btn ghost" href="${telHref(p.contactPhone)}">${ico('phone')}Зателефонувати: ${esc(p.contactName || 'близькій людині')}</a>` : ''}</div>`;
      el.classList.add('stack', 'hs');
    },
    actions: {
      print: () => UI.print(),
      edit: () => UI.form({
        title: 'Моя картка', values: Store.s.profile,
        fields: FIELDS.map(f => ({ k: f[0], label: f[1] ? `${f[2]} — ${f[1]}` : f[2], type: f[3] ? 'textarea' : /phone/i.test(f[0]) ? 'tel' : 'text', placeholder: f[0] === 'birth' ? '31.12.1950' : f[0] === 'addressSay' ? (Store.s.profile.address ? window.deToCyr(Store.s.profile.address) : '') : f[0] === 'floor' ? '2. Stock, Klingel Petrenko' : '' }))
          .concat([{ type: 'html', html: `<details class="acc" style="margin-top:.4rem"><summary>${ico('circle-help')}Де на картці каси номер страхування<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${window.PICS.egk}<p class="muted small">Номер страхування (Versichertennummer) — літера і дев’ять цифр на лицьовому боці картки. Це малюнок-схема, не справжня картка.</p></div></details>` }]),
        onSave(v) { const old = Store.s.profile;
          if ((v.address || '') !== (old.address || '') && (v.addressSay || '') === (old.addressSay || '')) v.addressSay = '';
          v.addressSayFor = v.addressSay ? (v.address || '') : '';
          Store.s.profile = v; Store.save(); App.refresh(); UI.toast('Картку збережено'); },
      }),
    },
  };
})();
