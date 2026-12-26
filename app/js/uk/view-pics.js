/* Создано tools/build-uk.js — не править вручную. */
/* Наглядные схемы «шаг за шагом»: картинка, номер и короткая подпись на каждый шаг. */
(function () {
  const { ico } = UI;
  /* шаг: [значок, маленький значок-уточнение, цвет, подпись, куда ведёт нажатие (маршрут или tel:), если есть действие] */
  const FLOWS = {
    letter: { n: 'Як надіслати лист до відомства', ic: 'mail', go: 'docs', goLabel: 'Відкрити готові листи', steps: [
      ['notebook-pen', '', 'teal', 'Оберіть лист і впишіть свої дані', 'docs'], ['printer', '', 'blue', 'Роздрукуйте лист', 'docs'], ['signature', '', 'amber', 'Підпишіть від руки і поставте дату'],
      ['files', '', 'violet', 'Зробіть копію для себе'], ['mailbox', 'send', 'green', 'Віднесіть особисто або надішліть рекомендованим (Einschreiben)', 'dir/amt'], ['stamp', 'circle-check', 'red', 'Збережіть штамп на копії або квитанцію пошти']] },
    brief: { n: 'Надійшов лист із відомства', ic: 'file-text', go: 'guides', goLabel: 'Докладна інструкція', steps: [
      ['mail', '', 'teal', 'Відкрийте лист того ж дня', 'brief'], ['calendar', 'triangle-alert', 'red', 'Знайдіть строк: «Frist», «bis zum …»', 'german/words'], ['bell', '', 'amber', 'Запишіть строк у «Зустрічі та прийоми»', 'events'],
      ['languages', 'circle-help', 'blue', 'Не зрозуміли — перекладіть або спитайте в Caritas', 'dir/help'], ['pen-line', '', 'violet', 'Дайте письмову відповідь до строку', 'docs'], ['files', '', 'green', 'Копію відповіді та конверт збережіть']] },
    termin: { n: 'Як записатися до лікаря', ic: 'calendar', go: 'guides/termin', goLabel: 'Фрази для дзвінка', steps: [
      ['phone', 'clock', 'teal', 'Зателефонуйте вранці, з 8 до 11 години', 'dir/med'], ['message-circle', '', 'blue', 'Назвіть прізвище і що турбує', 'guides/termin'], ['calendar', 'pencil', 'amber', 'Запишіть день і час прийому', 'events'],
      ['id-card', '', 'violet', 'Візьміть картку каси або талон і список ліків', 'card'], ['clock', '', 'green', 'Прийдіть на 10 хвилин раніше'], ['phone', 'x', 'red', 'Не можете прийти — скасуйте за добу', 'guides/termin']] },
    sos: { n: 'Виклик швидкої: 112', ic: 'siren', go: 'sos', goLabel: 'Екстрена допомога', steps: [
      ['phone', '', 'red', 'Наберіть 112 — безкоштовно, з будь-якого телефону', 'tel:112'], ['map-pin', '', 'blue', 'Спочатку адреса: вулиця, будинок, місто', 'card'], ['heart-pulse', '', 'red', 'Що сталося: коротко', 'german/sos'],
      ['users', '', 'amber', 'Скільки людей постраждало'], ['clock', 'phone', 'violet', 'Чекайте запитань. Слухавку першим не кладіть'], ['door-open', 'id-card', 'green', 'Відчиніть двері, приготуйте картку і список ліків', 'card']] },
    schein: { n: 'Лікування за паперовим талоном', ic: 'file-text', go: 'guides/schein', goLabel: 'Інструкція щодо талона', steps: [
      ['landmark', '', 'teal', 'Отримайте талон у Sozialamt на квартал', 'docs/schein'], ['files', '', 'violet', 'Одразу зробіть 5–6 копій'], ['stethoscope', '', 'blue', 'Віддайте талон у реєстратурі лікаря', 'dir/med'],
      ['file-text', 'files', 'amber', 'До направлення додайте копію талона'], ['clipboard-check', 'triangle-alert', 'red', 'Окуляри, гімнастика, лікарня — спочатку згода відомства', 'docs/schein-genehm'], ['receipt', '', 'green', 'Збирайте чеки з аптеки', 'scan']] },
    wohnung: { n: 'Як винайняти квартиру', ic: 'house', go: 'housing', goLabel: 'Розділ «Житло»', steps: [
      ['calculator', '', 'teal', 'Дізнайтеся, яку ціну оплатить Sozialamt', 'housing'], ['search', '', 'blue', 'Шукайте оголошення щодня', 'dir/wohnen'], ['house', 'eye', 'amber', 'Огляньте квартиру особисто'],
      ['file-text', '', 'violet', 'Візьміть у власника ціни на папері', 'docs/wohn-angebot'], ['landmark', 'circle-check', 'green', 'Отримайте письмову згоду Sozialamt', 'docs/umzug'], ['signature', '', 'red', 'Лише тепер підпишіть договір'],
      ['key', 'camera', 'teal', 'Ключі: протокол і фотографії', 'docs/wohn-kaution'], ['building-2', '', 'blue', 'За 2 тижні — реєстрація в Bürgeramt', 'dir/amt']] },
    unfall: { n: 'Аварія на дорозі', ic: 'car-front', go: 'auto', goLabel: 'Розділ «Автомобілісту»', steps: [
      ['triangle-alert', '', 'red', 'Аварійка, жилет, знак за автомобілем'], ['phone', 'heart-pulse', 'red', 'Є постраждалі — 112', 'tel:112'], ['camera', '', 'blue', 'Сфотографуйте автомобілі, номери, місце'],
      ['users', 'id-card', 'amber', 'Обміняйтеся даними та страховками', 'german/auto'], ['clipboard-check', '', 'violet', 'Заповніть удвох Unfallbericht. Вину не підписуйте'], ['send', '', 'green', 'За тиждень повідомте своїй страховій', 'docs/auto-schaden']] },
    sync: { n: 'Перенесення з телефону на комп’ютер', ic: 'repeat', go: 'sync', goLabel: 'Відкрити перенесення', steps: [
      ['smartphone', '', 'teal', 'На телефоні: «Надіслати код собі»', 'sync'], ['message-circle', 'send', 'blue', 'Перешліть код самому собі'], ['copy', '', 'amber', 'На комп’ютері скопіюйте код із повідомлення'],
      ['download', '', 'violet', 'Вставте код і натисніть «Прийняти»', 'sync'], ['plus', 'circle-check', 'green', 'Оберіть «Об’єднати»']] },
  };

  /* рисунок к шагу: значок из схемы → рисунок «отрывного календаря»; цвет шага → поле рисунка */
  const DRAW = { 'notebook-pen': 'pen', printer: 'docs', signature: 'pen', files: 'docs', mailbox: 'letters', stamp: 'receipt', mail: 'letters', calendar: 'sheet', bell: 'bell', languages: 'talk', 'pen-line': 'pen', phone: 'phone', 'message-circle': 'talk', 'id-card': 'card', clock: 'clock', 'map-pin': 'signpost', 'heart-pulse': 'ambulance', users: 'people', 'door-open': 'house',
    landmark: 'amt', stethoscope: 'stetho', 'file-text': 'docs', 'clipboard-check': 'docs', receipt: 'receipt', calculator: 'numbers', search: 'glass', house: 'house', key: 'key', 'building-2': 'porta', 'triangle-alert': 'car', camera: 'camera', send: 'letters', smartphone: 'phone', copy: 'docs', download: 'gears', plus: 'people' };
  const FIELD = { teal: 's', blue: 'n', amber: 'y', violet: 't', green: 's', red: 'y' };
  const COVER = { letter: ['letters', 'n'], brief: ['glass', 'y'], termin: ['stetho', 's'], sos: ['ambulance', 't'], schein: ['pills', 'y'], wohnung: ['house', 's'], unfall: ['car', 't'], sync: ['router', 'n'] };
  const stepsOf = (f, withLink) => `<ol class="flow-steps">${f.steps.map((s, i) => { const to = s[4], cap = `<span class="flow-num">${i + 1}</span><span class="flow-txt"><span class="flow-cap">${s[3]}</span>`, pic = '</span>' + ART.pic(DRAW[s[0]] || 'sheet', FIELD[s[2]]);
        return `<li class="flow-step c-${s[2]}">${!to ? `<span class="flow-in">${cap}${pic}</span>` : to.startsWith('tel:') ? `<a class="flow-in go" href="${to}">${cap}<span class="flow-go">${ico('phone')}Зателефонувати</span>${pic}</a>` : `<button class="flow-in go" data-go="${to}">${cap}<span class="flow-go">Відкрити${ico('chevron-right')}</span>${pic}</button>`}</li>`; }).join('')}</ol>
      ${withLink && f.go ? `<a class="btn" href="#${f.go}">${f.goLabel}${ico('chevron-right')}</a>` : ''}`;

  /** Схема одной процедуры. */
  App.flowHtml = (id, withLink) => { const f = FLOWS[id]; return f ? `<div class="card flow"><h2>${f.n}</h2>${stepsOf(f, withLink)}</div>` : ''; };

  let opened = '';
  App.views.pics = {
    title: 'У картинках',
    render(el) {
      el.innerHTML = `<p class="pp-lead">Головні дії — крок за кроком і з картинками. Ідіть за номерами. Натисніть на картинку зі словом «Відкрити» — застосунок одразу відкриє потрібне.</p>
        <div class="bands one">${Object.keys(FLOWS).map(k => `<details class="flow-d" ${opened === k ? 'open' : ''} data-flow="${k}"><summary>${ART.pic(COVER[k][0], COVER[k][1])}<span><b>${FLOWS[k].n}</b></span><i class="pm" aria-hidden="true"></i></summary><div class="flow">${stepsOf(FLOWS[k], true)}</div></details>`).join('')}</div>`;
      el.querySelectorAll('[data-flow]').forEach(d => d.addEventListener('toggle', () => { if (d.open) opened = d.dataset.flow; else if (opened === d.dataset.flow) opened = ''; }));
      el.classList.add('pp');
    },
  };
})();
