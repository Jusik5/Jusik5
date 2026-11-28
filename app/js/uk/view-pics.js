/* Создано tools/build-uk.js — не править вручную. */
/* Наглядные схемы «шаг за шагом»: картинка, номер и короткая подпись на каждый шаг. */
(function () {
  const { ico, esc } = UI;
  /* шаг: [значок, маленький значок-уточнение, цвет, подпись] */
  const FLOWS = {
    letter: { n: 'Як надіслати лист до відомства', ic: 'mail', go: 'docs', goLabel: 'Відкрити готові листи', steps: [
      ['notebook-pen', '', 'teal', 'Оберіть лист і впишіть свої дані'], ['printer', '', 'blue', 'Роздрукуйте лист'], ['signature', '', 'amber', 'Підпишіть від руки і поставте дату'],
      ['files', '', 'violet', 'Зробіть копію для себе'], ['mailbox', 'send', 'green', 'Віднесіть особисто або надішліть рекомендованим (Einschreiben)'], ['stamp', 'circle-check', 'red', 'Збережіть штамп на копії або квитанцію пошти']] },
    brief: { n: 'Надійшов лист із відомства', ic: 'file-text', go: 'guides', goLabel: 'Докладна інструкція', steps: [
      ['mail', '', 'teal', 'Відкрийте лист того ж дня'], ['calendar', 'triangle-alert', 'red', 'Знайдіть строк: «Frist», «bis zum …»'], ['bell', '', 'amber', 'Запишіть строк у «Зустрічі та прийоми»'],
      ['languages', 'circle-help', 'blue', 'Не зрозуміли — перекладіть або спитайте в Caritas'], ['pen-line', '', 'violet', 'Дайте письмову відповідь до строку'], ['files', '', 'green', 'Копію відповіді та конверт збережіть']] },
    termin: { n: 'Як записатися до лікаря', ic: 'calendar', go: 'guides/termin', goLabel: 'Фрази для дзвінка', steps: [
      ['phone', 'clock', 'teal', 'Зателефонуйте вранці, з 8 до 11 години'], ['message-circle', '', 'blue', 'Назвіть прізвище і що турбує'], ['calendar', 'pencil', 'amber', 'Запишіть день і час прийому'],
      ['id-card', '', 'violet', 'Візьміть картку каси або талон і список ліків'], ['clock', '', 'green', 'Прийдіть на 10 хвилин раніше'], ['phone', 'x', 'red', 'Не можете прийти — скасуйте за добу']] },
    sos: { n: 'Виклик швидкої: 112', ic: 'siren', go: 'sos', goLabel: 'Екстрена допомога', steps: [
      ['phone', '', 'red', 'Наберіть 112 — безкоштовно, з будь-якого телефону'], ['map-pin', '', 'blue', 'Спочатку адреса: вулиця, будинок, місто'], ['heart-pulse', '', 'red', 'Що сталося: коротко'],
      ['users', '', 'amber', 'Скільки людей постраждало'], ['clock', 'phone', 'violet', 'Чекайте запитань. Слухавку першим не кладіть'], ['door-open', 'id-card', 'green', 'Відчиніть двері, приготуйте картку і список ліків']] },
    schein: { n: 'Лікування за паперовим талоном', ic: 'file-text', go: 'guides/schein', goLabel: 'Інструкція щодо талона', steps: [
      ['landmark', '', 'teal', 'Отримайте талон у Sozialamt на квартал'], ['files', '', 'violet', 'Одразу зробіть 5–6 копій'], ['stethoscope', '', 'blue', 'Віддайте талон у реєстратурі лікаря'],
      ['file-text', 'files', 'amber', 'До направлення додайте копію талона'], ['clipboard-check', 'triangle-alert', 'red', 'Окуляри, гімнастика, лікарня — спочатку згода відомства'], ['receipt', '', 'green', 'Збирайте чеки з аптеки']] },
    wohnung: { n: 'Як винайняти квартиру', ic: 'house', go: 'housing', goLabel: 'Розділ «Житло»', steps: [
      ['calculator', '', 'teal', 'Дізнайтеся, яку ціну оплатить Sozialamt'], ['search', '', 'blue', 'Шукайте оголошення щодня'], ['house', 'eye', 'amber', 'Огляньте квартиру особисто'],
      ['file-text', '', 'violet', 'Візьміть у власника ціни на папері'], ['landmark', 'circle-check', 'green', 'Отримайте письмову згоду Sozialamt'], ['signature', '', 'red', 'Лише тепер підпишіть договір'],
      ['key', 'camera', 'teal', 'Ключі: протокол і фотографії'], ['building-2', '', 'blue', 'За 2 тижні — реєстрація в Bürgeramt']] },
    unfall: { n: 'Аварія на дорозі', ic: 'car-front', go: 'auto', goLabel: 'Розділ «Автомобілісту»', steps: [
      ['triangle-alert', '', 'red', 'Аварійка, жилет, знак за автомобілем'], ['phone', 'heart-pulse', 'red', 'Є постраждалі — 112'], ['camera', '', 'blue', 'Сфотографуйте автомобілі, номери, місце'],
      ['users', 'id-card', 'amber', 'Обміняйтеся даними та страховками'], ['clipboard-check', '', 'violet', 'Заповніть удвох Unfallbericht. Вину не підписуйте'], ['send', '', 'green', 'За тиждень повідомте своїй страховій']] },
    sync: { n: 'Перенесення з телефону на комп’ютер', ic: 'repeat', go: 'sync', goLabel: 'Відкрити перенесення', steps: [
      ['smartphone', '', 'teal', 'На телефоні: «Надіслати код собі»'], ['message-circle', 'send', 'blue', 'Перешліть код самому собі'], ['copy', '', 'amber', 'На комп’ютері скопіюйте код із повідомлення'],
      ['download', '', 'violet', 'Вставте код і натисніть «Прийняти»'], ['plus', 'circle-check', 'green', 'Оберіть «Об’єднати»']] },
  };

  /** Схема одной процедуры. */
  App.flowHtml = (id, withLink) => {
    const f = FLOWS[id]; if (!f) return '';
    return `<div class="card flow"><div class="row" style="flex-wrap:nowrap;margin-bottom:.8rem"><span class="badge-ico">${ico(f.ic)}</span><h2 style="flex:1;margin:0">${f.n}</h2></div>
      <ol class="flow-steps">${f.steps.map((s, i) => `<li class="flow-step c-${s[2]}"><span class="flow-pic">${ico(s[0])}${s[1] ? `<span class="flow-sub">${ico(s[1])}</span>` : ''}<span class="flow-num">${i + 1}</span></span><span class="flow-cap">${s[3]}</span></li>`).join('')}</ol>
      ${withLink && f.go ? `<a class="btn soft sm" href="#${f.go}" style="margin-top:.9rem">${f.goLabel}${ico('chevron-right')}</a>` : ''}</div>`;
  };

  App.views.pics = {
    title: 'У картинках',
    render(el) {
      el.innerHTML = `<div class="note info">${ico('image')}<div>Головні дії — крок за кроком і з картинками. Ідіть за номерами зліва направо.</div></div>${Object.keys(FLOWS).map(k => App.flowHtml(k, true)).join('')}`;
      el.classList.add('stack');
    },
  };
})();
