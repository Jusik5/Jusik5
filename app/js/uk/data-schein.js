/* Паперовий талон до лікаря (Krankenbehandlungsschein) у районі Trier-Saarburg: адреса відомства, лист про згоду, інструкція. Перевірено 24.12.2026. */
(function () {
  window.RECIPIENTS.kreis = 'Kreisverwaltung Trier-Saarburg\n– Sozialamt –\nWilly-Brandt-Platz 1\n54290 Trier';
  window.RECIPIENTS.abhkreis = 'Kreisverwaltung Trier-Saarburg\n– Ausländerbehörde –\nWilly-Brandt-Platz 1\n54290 Trier';
  window.RECIPIENTS.lsjv = 'Landesamt für Soziales, Jugend und Versorgung\nMoltkestraße 19\n54292 Trier'; window.RECIPIENT_MAIL.lsjv = 'poststelle-tr@lsjv.rlp.de';
  /* Готові адреси для вибору в листі: [ключ, підпис] */
  window.RECIPIENT_LIST = [['soz', 'Sozialamt міста Трір'], ['gesund', 'Трір: картка здоров’я і талони'], ['kreis', 'Sozialamt району Trier-Saarburg'], ['abh', 'Ausländerbehörde міста Трір'], ['abhkreis', 'Ausländerbehörde району'], ['lsjv', 'Інвалідність: Landesamt у Трірі'], ['wohn', 'Трір: довідка WBS'], ['rf', 'Beitragsservice (збір за ТБ)'], ['kk', 'Моя лікарняна каса'], ['free', 'Інша адреса — впишу сам(а)']];

  window.TEMPLATES.push({ id: 'schein-genehm', g: 'med', to: 'kreis', n: 'Лікування за талоном: попросити згоду заздалегідь (окуляри, гімнастика, лікарня)', subj: 'Antrag auf vorherige Genehmigung einer ärztlich verordneten Leistung',
    ru: 'Для тих, хто лікується за паперовим талоном від Sozialamt. Окуляри, слуховий апарат, ортопедичні вироби, лікувальну гімнастику, планову лікарню та догляд удома оплачують, лише якщо відомство погодилося ЗАЗДАЛЕГІДЬ.',
    fields: [['was', 'Що призначив лікар', 'Physiotherapie (Krankengymnastik), 6 Behandlungen', ['Physiotherapie (Krankengymnastik), 6 Behandlungen', 'eine Brille (Sehhilfe)', 'ein Hörgerät', 'orthopädische Einlagen', 'orthopädische Schuhe', 'einen Rollator', 'eine geplante Krankenhausbehandlung', 'häusliche Krankenpflege']], ['arzt', 'Хто призначив: лікар, практика', 'Dr. med. Müller, Hausarztpraxis, Konz'], ['diag', 'Діагноз (як написав лікар)', 'chronische Rückenschmerzen (Lumbalsyndrom)'], ['grund', 'Чому це необхідно', 'Ohne die Behandlung verschlechtert sich mein Zustand; ich kann mich kaum noch bewegen.']],
    body: 'ich erhalte von Ihnen einen Krankenbehandlungsschein nach dem 5. Kapitel SGB XII.\n\nMein Arzt ({{arzt}}) hat mir folgende Leistung verordnet: {{was}}.\n\nDiagnose: {{diag}}\n\nBegründung: {{grund}}\n\nHiermit beantrage ich die vorherige Genehmigung und die Übernahme der Kosten. Die ärztliche Verordnung mit Diagnose und Begründung füge ich bei.\n\nBitte entscheiden Sie zeitnah und senden Sie mir die Genehmigung schriftlich zu, damit ich die Behandlung beginnen kann.',
    attach: ['призначення лікаря (Verordnung / Rezept) з діагнозом', 'коротке обґрунтування лікаря, чому це потрібно', 'копія талона (Krankenbehandlungsschein)', 'кошторис (Kostenvoranschlag) — для окулярів, апарата, взуття'],
    tip: 'Мешкаєте в місті Трір? Змініть одержувача на «Трір: картка здоров’я і талони». Не починайте лікування і нічого не купуйте, доки не надійшла письмова згода. В екстреному випадку для лікарні згода не потрібна.' });

  window.DOC_MORE['schein-genehm'] = {
    what: 'За паперовим талоном лікар може прийняти вас і виписати звичайні ліки. Але на талоні написано, що деякі речі оплачуються лише після попередньої згоди Sozialamt: окуляри та слухові апарати, ортопедичні вироби, лікувальна гімнастика й масаж, планова госпіталізація, догляд удома. Цим листом ви просите таку згоду.',
    when: 'Одразу після того, як лікар виписав призначення, і ДО початку лікування чи покупки.',
    next: 'Відомство перевіряє призначення (іноді питає свого лікаря) і надсилає письмову згоду — «Genehmigung» або «Kostenzusage». З нею йдете до фізіотерапевта, оптика чи до лікарні.',
    warn: 'Почали лікування без згоди — рахунок можуть не оплатити, і платити доведеться вам. Попросіть лікаря написати діагноз та обґрунтування докладно: коротких призначень без причини відомство не приймає. Якщо за два тижні відповіді немає — зателефонуйте й нагадайте.' };

  const G = window.GUIDES.find(s => s.items.some(i => i.id === 'termin'));
  (G || window.GUIDES[0]).items.push({ id: 'schein', n: 'Паперовий талон до лікаря (Krankenbehandlungsschein): як ним користуватися', ic: 'file-text', steps: [
    { t: '<b>Що це.</b> Аркуш від Sozialamt замість картки лікарняної каси. За ним лікар лікує вас безплатно, а рахунок надсилає відомству. Обсяг лікування — як у членів каси AOK.' },
    { t: '<b>Термін дії.</b> Талон дійсний до дати «bis …» у правому верхньому куті — зазвичай до кінця кварталу (31 березня, 30 червня, 30 вересня, 31 грудня). На наступний квартал потрібен новий: попросіть його заздалегідь у Sozialamt своєї Verbandsgemeinde. Не знаєте, до кого йти, — запитайте в Sozialamt району: Metternichstraße 33a, 54292 Trier, загальний телефон 0651 715-107; пошта відділу Krankenhilfe — krankenhilfe@trier-saarburg.de.', say: 'Ich brauche einen neuen Krankenbehandlungsschein für das nächste Quartal.', ru: 'Мені потрібен новий талон на лікування на наступний квартал.' },
    { t: '<b>У лікаря</b> віддайте талон у реєстратурі замість картки.', say: 'Ich habe keine Versichertenkarte. Hier ist mein Krankenbehandlungsschein vom Sozialamt.', ru: 'У мене немає страхової картки. Ось мій талон на лікування від соціального відомства.' },
    { t: '<b>Зробіть 5–6 копій.</b> До кожного направлення до спеціаліста (Überweisung) потрібно додати копію талона. Оригінал залишається в першого лікаря.' },
    { t: '<b>Потрібна згода заздалегідь</b> на окуляри, слуховий апарат, ортопедичні вироби, лікувальну гімнастику, планову лікарню, догляд удома. Лист: <a href="#docs/schein-genehm">«Лікування за талоном: попросити згоду»</a>.' },
    { t: '<b>Екстрений випадок</b> (швидка, приймальне відділення) — згода не потрібна. Покажіть талон або повідомте в лікарні, що лікування оплачує Sozialamt, і принесіть талон пізніше.' },
    { t: '<b>Доплати платити потрібно, і з 1 січня 2027 року вони вищі:</b> 7,50–15 € за ліки (до кінця 2026 року — 5–10 €), 15 € на день у лікарні (було 10 €). Збирайте чеки: межа лишилася та сама — після 135,12 € на рік (хронічно хворим — 67,56 €) подайте до Sozialamt на звільнення — <a href="#docs/zuzahlung">лист</a> (одержувачем оберіть своє відомство).' },
    { t: '<b>За кордоном талон не діє.</b> Перед поїздкою, наприклад до Люксембургу, оформіть туристичне медичне страхування.' },
    { t: '<b>В анкетах</b> у графі «Krankenkasse» пишіть: «keine – Krankenbehandlungsschein nach SGB XII, Kostenträger: Sozialamt». Страхового номера немає.' },
  ] });
})();
