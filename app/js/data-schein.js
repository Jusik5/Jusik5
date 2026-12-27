/* Бумажный талон к врачу (Krankenbehandlungsschein) в районе Trier-Saarburg: адрес ведомства, письмо о согласии, инструкция. Проверено 24.12.2026. */
(function () {
  window.RECIPIENTS.kreis = 'Kreisverwaltung Trier-Saarburg\n– Sozialamt –\nWilly-Brandt-Platz 1\n54290 Trier';
  window.RECIPIENTS.abhkreis = 'Kreisverwaltung Trier-Saarburg\n– Ausländerbehörde –\nWilly-Brandt-Platz 1\n54290 Trier';
  window.RECIPIENTS.lsjv = 'Landesamt für Soziales, Jugend und Versorgung\nMoltkestraße 19\n54292 Trier'; window.RECIPIENT_MAIL.lsjv = 'poststelle-tr@lsjv.rlp.de';
  /* Готовые адреса для выбора в письме: [ключ, подпись] */
  window.RECIPIENT_LIST = [['soz', 'Sozialamt города Трир'], ['gesund', 'Трир: карта здоровья и талоны'], ['kreis', 'Sozialamt района Trier-Saarburg'], ['abh', 'Ausländerbehörde города Трир'], ['abhkreis', 'Ausländerbehörde района'], ['lsjv', 'Инвалидность: Landesamt в Трире'], ['wohn', 'Трир: справка WBS'], ['rf', 'Beitragsservice (сбор за ТВ)'], ['kk', 'Моя больничная касса'], ['free', 'Другой адрес — впишу сам']];

  window.TEMPLATES.push({ id: 'schein-genehm', g: 'med', to: 'kreis', n: 'Лечение по талону: попросить согласие заранее (очки, гимнастика, больница)', subj: 'Antrag auf vorherige Genehmigung einer ärztlich verordneten Leistung',
    ru: 'Для тех, кто лечится по бумажному талону от Sozialamt. Очки, слуховой аппарат, ортопедические изделия, лечебную гимнастику, плановую больницу и уход на дому оплачивают, только если ведомство согласилось ЗАРАНЕЕ.',
    fields: [['was', 'Что назначил врач', 'Physiotherapie (Krankengymnastik), 6 Behandlungen', ['Physiotherapie (Krankengymnastik), 6 Behandlungen', 'eine Brille (Sehhilfe)', 'ein Hörgerät', 'orthopädische Einlagen', 'orthopädische Schuhe', 'einen Rollator', 'eine geplante Krankenhausbehandlung', 'häusliche Krankenpflege']], ['arzt', 'Кто назначил: врач, практика', 'Dr. med. Müller, Hausarztpraxis, Konz'], ['diag', 'Диагноз (как написал врач)', 'chronische Rückenschmerzen (Lumbalsyndrom)'], ['grund', 'Почему это необходимо', 'Ohne die Behandlung verschlechtert sich mein Zustand; ich kann mich kaum noch bewegen.']],
    body: 'ich erhalte von Ihnen einen Krankenbehandlungsschein nach dem 5. Kapitel SGB XII.\n\nMein Arzt ({{arzt}}) hat mir folgende Leistung verordnet: {{was}}.\n\nDiagnose: {{diag}}\n\nBegründung: {{grund}}\n\nHiermit beantrage ich die vorherige Genehmigung und die Übernahme der Kosten. Die ärztliche Verordnung mit Diagnose und Begründung füge ich bei.\n\nBitte entscheiden Sie zeitnah und senden Sie mir die Genehmigung schriftlich zu, damit ich die Behandlung beginnen kann.',
    attach: ['назначение врача (Verordnung / Rezept) с диагнозом', 'короткое обоснование врача, почему это нужно', 'копия талона (Krankenbehandlungsschein)', 'смета (Kostenvoranschlag) — для очков, аппарата, обуви'],
    tip: 'Житель города Трир? Поменяйте получателя на «Трир: карта здоровья и талоны». Не начинайте лечение и не покупайте ничего, пока не пришло письменное согласие. В экстренном случае в больницу согласие не нужно.' });

  window.DOC_MORE['schein-genehm'] = {
    what: 'По бумажному талону врач может принять вас и выписать обычные лекарства. Но на талоне написано, что некоторые вещи оплачиваются только после предварительного согласия Sozialamt: очки и слуховые аппараты, ортопедические изделия, лечебная гимнастика и массаж, плановая госпитализация, уход на дому. Этим письмом вы просите такое согласие.',
    when: 'Сразу после того, как врач выписал назначение, и ДО начала лечения или покупки.',
    next: 'Ведомство проверяет назначение (иногда спрашивает своего врача) и присылает письменное согласие — «Genehmigung» или «Kostenzusage». С ним идёте к физиотерапевту, оптику или в больницу.',
    warn: 'Начали лечение без согласия — счёт могут не оплатить, и платить придётся вам. Попросите врача написать диагноз и обоснование подробно: коротких назначений без причины ведомство не принимает. Если через две недели ответа нет — позвоните и напомните.' };

  const G = window.GUIDES.find(s => s.items.some(i => i.id === 'termin'));
  (G || window.GUIDES[0]).items.push({ id: 'schein', n: 'Бумажный талон к врачу (Krankenbehandlungsschein): как им пользоваться', ic: 'file-text', steps: [
    { t: '<b>Что это.</b> Лист от Sozialamt вместо карты больничной кассы. По нему врач лечит вас бесплатно, а счёт отправляет ведомству. Объём лечения — как у членов кассы AOK.' },
    { t: '<b>Срок.</b> Талон действует до даты «bis …» в правом верхнем углу — обычно до конца квартала (31 марта, 30 июня, 30 сентября, 31 декабря). На следующий квартал нужен новый: попросите его заранее в Sozialamt своей Verbandsgemeinde. Не знаете, к кому идти, — спросите в Sozialamt района: Metternichstraße 33a, 54292 Trier, общий телефон 0651 715-107; почта отдела Krankenhilfe — krankenhilfe@trier-saarburg.de.', say: 'Ich brauche einen neuen Krankenbehandlungsschein für das nächste Quartal.', ru: 'Мне нужен новый талон на лечение на следующий квартал.' },
    { t: '<b>У врача</b> отдайте талон в регистратуре вместо карты.', say: 'Ich habe keine Versichertenkarte. Hier ist mein Krankenbehandlungsschein vom Sozialamt.', ru: 'У меня нет страховой карты. Вот мой талон на лечение от социального ведомства.' },
    { t: '<b>Сделайте 5–6 копий.</b> К каждому направлению к специалисту (Überweisung) нужно приложить копию талона. Оригинал остаётся у первого врача.' },
    { t: '<b>Нужно согласие заранее</b> на очки, слуховой аппарат, ортопедические изделия, лечебную гимнастику, плановую больницу, уход на дому. Письмо: <a href="#docs/schein-genehm">«Лечение по талону: попросить согласие»</a>.' },
    { t: '<b>Экстренный случай</b> (скорая, приёмное отделение) — согласие не нужно. Покажите талон или сообщите в больнице, что лечение оплачивает Sozialamt, и принесите талон позже.' },
    { t: '<b>Доплаты платить нужно, и с 1 января 2027 года они выше:</b> 7,50–15 € за лекарство (до конца 2026 года — 5–10 €), 15 € в день в больнице (было 10 €). Собирайте чеки: граница осталась прежней — после 135,12 € в год (хронически больным — 67,56 €) подайте в Sozialamt на освобождение — <a href="#docs/zuzahlung">письмо</a> (получателем выберите своё ведомство).' },
    { t: '<b>За границей талон не действует.</b> Перед поездкой, например в Люксембург, оформите страховку путешественника.' },
    { t: '<b>В анкетах</b> в графе «Krankenkasse» пишите: «keine – Krankenbehandlungsschein nach SGB XII, Kostenträger: Sozialamt». Номера страховки нет.' },
  ] });
})();
