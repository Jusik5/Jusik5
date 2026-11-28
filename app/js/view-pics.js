/* Наглядные схемы «шаг за шагом»: картинка, номер и короткая подпись на каждый шаг. */
(function () {
  const { ico, esc } = UI;
  /* шаг: [значок, маленький значок-уточнение, цвет, подпись] */
  const FLOWS = {
    letter: { n: 'Как отправить письмо в ведомство', ic: 'mail', go: 'docs', goLabel: 'Открыть готовые письма', steps: [
      ['notebook-pen', '', 'teal', 'Выберите письмо и впишите свои данные'], ['printer', '', 'blue', 'Распечатайте письмо'], ['signature', '', 'amber', 'Подпишите от руки и поставьте дату'],
      ['files', '', 'violet', 'Сделайте копию для себя'], ['mailbox', 'send', 'green', 'Отнесите лично или отправьте заказным (Einschreiben)'], ['stamp', 'circle-check', 'red', 'Сохраните штамп на копии или квитанцию почты']] },
    brief: { n: 'Пришло письмо из ведомства', ic: 'file-text', go: 'guides', goLabel: 'Подробная инструкция', steps: [
      ['mail', '', 'teal', 'Откройте письмо в тот же день'], ['calendar', 'triangle-alert', 'red', 'Найдите срок: «Frist», «bis zum …»'], ['bell', '', 'amber', 'Запишите срок во «Встречи и приёмы»'],
      ['languages', 'circle-help', 'blue', 'Не поняли — переведите или спросите в Caritas'], ['pen-line', '', 'violet', 'Ответьте письменно до срока'], ['files', '', 'green', 'Копию ответа и конверт сохраните']] },
    termin: { n: 'Как записаться к врачу', ic: 'calendar', go: 'guides/termin', goLabel: 'Фразы для звонка', steps: [
      ['phone', 'clock', 'teal', 'Позвоните утром, с 8 до 11 часов'], ['message-circle', '', 'blue', 'Назовите фамилию и что беспокоит'], ['calendar', 'pencil', 'amber', 'Запишите день и время приёма'],
      ['id-card', '', 'violet', 'Возьмите карту кассы или талон и список лекарств'], ['clock', '', 'green', 'Придите на 10 минут раньше'], ['phone', 'x', 'red', 'Не можете прийти — отмените за сутки']] },
    sos: { n: 'Вызов скорой: 112', ic: 'siren', go: 'sos', goLabel: 'Экстренная помощь', steps: [
      ['phone', '', 'red', 'Наберите 112 — бесплатно, с любого телефона'], ['map-pin', '', 'blue', 'Сначала адрес: улица, дом, город'], ['heart-pulse', '', 'red', 'Что случилось: коротко'],
      ['users', '', 'amber', 'Сколько человек пострадало'], ['clock', 'phone', 'violet', 'Ждите вопросов. Трубку первым не кладите'], ['door-open', 'id-card', 'green', 'Откройте дверь, приготовьте карту и список лекарств']] },
    schein: { n: 'Лечение по бумажному талону', ic: 'file-text', go: 'guides/schein', goLabel: 'Инструкция по талону', steps: [
      ['landmark', '', 'teal', 'Получите талон в Sozialamt на квартал'], ['files', '', 'violet', 'Сразу сделайте 5–6 копий'], ['stethoscope', '', 'blue', 'Отдайте талон в регистратуре врача'],
      ['file-text', 'files', 'amber', 'К направлению приложите копию талона'], ['clipboard-check', 'triangle-alert', 'red', 'Очки, гимнастика, больница — сначала согласие ведомства'], ['receipt', '', 'green', 'Собирайте чеки из аптеки']] },
    wohnung: { n: 'Как снять квартиру', ic: 'house', go: 'housing', goLabel: 'Раздел «Жильё»', steps: [
      ['calculator', '', 'teal', 'Узнайте, какую цену оплатит Sozialamt'], ['search', '', 'blue', 'Ищите объявления каждый день'], ['house', 'eye', 'amber', 'Посмотрите квартиру лично'],
      ['file-text', '', 'violet', 'Возьмите у хозяина цены на бумаге'], ['landmark', 'circle-check', 'green', 'Получите письменное согласие Sozialamt'], ['signature', '', 'red', 'Только теперь подпишите договор'],
      ['key', 'camera', 'teal', 'Ключи: протокол и фотографии'], ['building-2', '', 'blue', 'За 2 недели — регистрация в Bürgeramt']] },
    unfall: { n: 'Авария на дороге', ic: 'car-front', go: 'auto', goLabel: 'Раздел «Автомобилисту»', steps: [
      ['triangle-alert', '', 'red', 'Аварийка, жилет, знак за машиной'], ['phone', 'heart-pulse', 'red', 'Есть пострадавшие — 112'], ['camera', '', 'blue', 'Сфотографируйте машины, номера, место'],
      ['users', 'id-card', 'amber', 'Обменяйтесь данными и страховками'], ['clipboard-check', '', 'violet', 'Заполните вдвоём Unfallbericht. Вину не подписывайте'], ['send', '', 'green', 'За неделю сообщите своей страховой']] },
    sync: { n: 'Перенос с телефона на компьютер', ic: 'repeat', go: 'sync', goLabel: 'Открыть перенос', steps: [
      ['smartphone', '', 'teal', 'На телефоне: «Отправить код себе»'], ['message-circle', 'send', 'blue', 'Перешлите код самому себе'], ['copy', '', 'amber', 'На компьютере скопируйте код из сообщения'],
      ['download', '', 'violet', 'Вставьте код и нажмите «Принять»'], ['plus', 'circle-check', 'green', 'Выберите «Объединить»']] },
  };

  /** Схема одной процедуры. */
  App.flowHtml = (id, withLink) => {
    const f = FLOWS[id]; if (!f) return '';
    return `<div class="card flow"><div class="row" style="flex-wrap:nowrap;margin-bottom:.8rem"><span class="badge-ico">${ico(f.ic)}</span><h2 style="flex:1;margin:0">${f.n}</h2></div>
      <ol class="flow-steps">${f.steps.map((s, i) => `<li class="flow-step c-${s[2]}"><span class="flow-pic">${ico(s[0])}${s[1] ? `<span class="flow-sub">${ico(s[1])}</span>` : ''}<span class="flow-num">${i + 1}</span></span><span class="flow-cap">${s[3]}</span></li>`).join('')}</ol>
      ${withLink && f.go ? `<a class="btn soft sm" href="#${f.go}" style="margin-top:.9rem">${f.goLabel}${ico('chevron-right')}</a>` : ''}</div>`;
  };

  App.views.pics = {
    title: 'В картинках',
    render(el) {
      el.innerHTML = `<div class="note info">${ico('image')}<div>Главные действия — по шагам и с картинками. Идите по номерам слева направо.</div></div>${Object.keys(FLOWS).map(k => App.flowHtml(k, true)).join('')}`;
      el.classList.add('stack');
    },
  };
})();
