/* Наглядные схемы «шаг за шагом»: картинка, номер и короткая подпись на каждый шаг. */
(function () {
  const { ico } = UI;
  /* шаг: [значок, маленький значок-уточнение, цвет, подпись, куда ведёт нажатие (маршрут или tel:), если есть действие] */
  const FLOWS = {
    letter: { n: 'Как отправить письмо в ведомство', ic: 'mail', go: 'docs', goLabel: 'Открыть готовые письма', steps: [
      ['notebook-pen', '', 'teal', 'Выберите письмо и впишите свои данные', 'docs'], ['printer', '', 'blue', 'Распечатайте письмо', 'docs'], ['signature', '', 'amber', 'Подпишите от руки и поставьте дату'],
      ['files', '', 'violet', 'Сделайте копию для себя'], ['mailbox', 'send', 'green', 'Отнесите лично или отправьте заказным (Einschreiben)', 'dir/amt'], ['stamp', 'circle-check', 'red', 'Сохраните штамп на копии или квитанцию почты']] },
    brief: { n: 'Пришло письмо из ведомства', ic: 'file-text', go: 'guides', goLabel: 'Подробная инструкция', steps: [
      ['mail', '', 'teal', 'Откройте письмо в тот же день', 'brief'], ['calendar', 'triangle-alert', 'red', 'Найдите срок: «Frist», «bis zum …»', 'german/words'], ['bell', '', 'amber', 'Запишите срок во «Встречи и приёмы»', 'events'],
      ['languages', 'circle-help', 'blue', 'Не поняли — переведите или спросите в Caritas', 'dir/help'], ['pen-line', '', 'violet', 'Ответьте письменно до срока', 'docs'], ['files', '', 'green', 'Копию ответа и конверт сохраните']] },
    termin: { n: 'Как записаться к врачу', ic: 'calendar', go: 'guides/termin', goLabel: 'Фразы для звонка', steps: [
      ['phone', 'clock', 'teal', 'Позвоните утром, с 8 до 11 часов', 'dir/med'], ['message-circle', '', 'blue', 'Назовите фамилию и что беспокоит', 'guides/termin'], ['calendar', 'pencil', 'amber', 'Запишите день и время приёма', 'events'],
      ['id-card', '', 'violet', 'Возьмите карту кассы или талон и список лекарств', 'card'], ['clock', '', 'green', 'Придите на 10 минут раньше'], ['phone', 'x', 'red', 'Не можете прийти — отмените за сутки', 'guides/termin']] },
    sos: { n: 'Вызов скорой: 112', ic: 'siren', go: 'sos', goLabel: 'Экстренная помощь', steps: [
      ['phone', '', 'red', 'Наберите 112 — бесплатно, с любого телефона', 'tel:112'], ['map-pin', '', 'blue', 'Сначала адрес: улица, дом, город', 'card'], ['heart-pulse', '', 'red', 'Что случилось: коротко', 'german/sos'],
      ['users', '', 'amber', 'Сколько человек пострадало'], ['clock', 'phone', 'violet', 'Ждите вопросов. Трубку первым не кладите'], ['door-open', 'id-card', 'green', 'Откройте дверь, приготовьте карту и список лекарств', 'card']] },
    schein: { n: 'Лечение по бумажному талону', ic: 'file-text', go: 'guides/schein', goLabel: 'Инструкция по талону', steps: [
      ['landmark', '', 'teal', 'Получите талон в Sozialamt на квартал', 'docs/schein'], ['files', '', 'violet', 'Сразу сделайте 5–6 копий'], ['stethoscope', '', 'blue', 'Отдайте талон в регистратуре врача', 'dir/med'],
      ['file-text', 'files', 'amber', 'К направлению приложите копию талона'], ['clipboard-check', 'triangle-alert', 'red', 'Очки, гимнастика, больница — сначала согласие ведомства', 'docs/schein-genehm'], ['receipt', '', 'green', 'Собирайте чеки из аптеки', 'scan']] },
    wohnung: { n: 'Как снять квартиру', ic: 'house', go: 'housing', goLabel: 'Раздел «Жильё»', steps: [
      ['calculator', '', 'teal', 'Узнайте, какую цену оплатит Sozialamt', 'housing'], ['search', '', 'blue', 'Ищите объявления каждый день', 'dir/wohnen'], ['house', 'eye', 'amber', 'Посмотрите квартиру лично'],
      ['file-text', '', 'violet', 'Возьмите у хозяина цены на бумаге', 'docs/wohn-angebot'], ['landmark', 'circle-check', 'green', 'Получите письменное согласие Sozialamt', 'docs/umzug'], ['signature', '', 'red', 'Только теперь подпишите договор'],
      ['key', 'camera', 'teal', 'Ключи: протокол и фотографии', 'docs/wohn-kaution'], ['building-2', '', 'blue', 'За 2 недели — регистрация в Bürgeramt', 'dir/amt']] },
    unfall: { n: 'Авария на дороге', ic: 'car-front', go: 'auto', goLabel: 'Раздел «Автомобилисту»', steps: [
      ['triangle-alert', '', 'red', 'Аварийка, жилет, знак за машиной'], ['phone', 'heart-pulse', 'red', 'Есть пострадавшие — 112', 'tel:112'], ['camera', '', 'blue', 'Сфотографируйте машины, номера, место'],
      ['users', 'id-card', 'amber', 'Обменяйтесь данными и страховками', 'german/auto'], ['clipboard-check', '', 'violet', 'Заполните вдвоём Unfallbericht. Вину не подписывайте'], ['send', '', 'green', 'За неделю сообщите своей страховой', 'docs/auto-schaden']] },
    sync: { n: 'Перенос с телефона на компьютер', ic: 'repeat', go: 'sync', goLabel: 'Открыть перенос', steps: [
      ['smartphone', '', 'teal', 'На телефоне: «Отправить код себе»', 'sync'], ['message-circle', 'send', 'blue', 'Перешлите код самому себе'], ['copy', '', 'amber', 'На компьютере скопируйте код из сообщения'],
      ['download', '', 'violet', 'Вставьте код и нажмите «Принять»', 'sync'], ['plus', 'circle-check', 'green', 'Выберите «Объединить»']] },
  };

  /* рисунок к шагу: значок из схемы → рисунок «отрывного календаря»; цвет шага → поле рисунка */
  const DRAW = { 'notebook-pen': 'pen', printer: 'docs', signature: 'pen', files: 'docs', mailbox: 'letters', stamp: 'receipt', mail: 'letters', calendar: 'sheet', bell: 'bell', languages: 'talk', 'pen-line': 'pen', phone: 'phone', 'message-circle': 'talk', 'id-card': 'card', clock: 'clock', 'map-pin': 'signpost', 'heart-pulse': 'ambulance', users: 'people', 'door-open': 'house',
    landmark: 'amt', stethoscope: 'stetho', 'file-text': 'docs', 'clipboard-check': 'docs', receipt: 'receipt', calculator: 'numbers', search: 'glass', house: 'house', key: 'key', 'building-2': 'porta', 'triangle-alert': 'car', camera: 'camera', send: 'letters', smartphone: 'phone', copy: 'docs', download: 'gears', plus: 'people' };
  const FIELD = { teal: 's', blue: 'n', amber: 'y', violet: 't', green: 's', red: 'y' };
  const COVER = { letter: ['letters', 'n'], brief: ['glass', 'y'], termin: ['stetho', 's'], sos: ['ambulance', 't'], schein: ['pills', 'y'], wohnung: ['house', 's'], unfall: ['car', 't'], sync: ['router', 'n'] };
  const stepsOf = (f, withLink) => `<ol class="flow-steps">${f.steps.map((s, i) => { const to = s[4], cap = `<span class="flow-num">${i + 1}</span><span class="flow-txt"><span class="flow-cap">${s[3]}</span>`, pic = '</span>' + ART.pic(DRAW[s[0]] || 'sheet', FIELD[s[2]]);
        return `<li class="flow-step c-${s[2]}">${!to ? `<span class="flow-in">${cap}${pic}</span>` : to.startsWith('tel:') ? `<a class="flow-in go" href="${to}">${cap}<span class="flow-go">${ico('phone')}Позвонить</span>${pic}</a>` : `<button class="flow-in go" data-go="${to}">${cap}<span class="flow-go">Открыть${ico('chevron-right')}</span>${pic}</button>`}</li>`; }).join('')}</ol>
      ${withLink && f.go ? `<a class="btn" href="#${f.go}">${f.goLabel}${ico('chevron-right')}</a>` : ''}`;

  /** Схема одной процедуры. */
  App.flowHtml = (id, withLink) => { const f = FLOWS[id]; return f ? `<div class="card flow"><h2>${f.n}</h2>${stepsOf(f, withLink)}</div>` : ''; };

  let opened = '';
  App.views.pics = {
    title: 'В картинках',
    render(el) {
      el.innerHTML = `<p class="pp-lead">Главные действия — по шагам и с картинками. Идите по номерам. Нажмите на картинку со словом «Открыть» — приложение сразу откроет нужное.</p>
        <div class="bands one">${Object.keys(FLOWS).map(k => `<details class="flow-d" ${opened === k ? 'open' : ''} data-flow="${k}"><summary>${ART.pic(COVER[k][0], COVER[k][1])}<span><b>${FLOWS[k].n}</b></span><i class="pm" aria-hidden="true"></i></summary><div class="flow">${stepsOf(FLOWS[k], true)}</div></details>`).join('')}</div>`;
      el.querySelectorAll('[data-flow]').forEach(d => d.addEventListener('toggle', () => { if (d.open) opened = d.dataset.flow; else if (opened === d.dataset.flow) opened = ''; }));
      el.classList.add('pp');
    },
  };
})();
