/* Откуда экран «Поездка» берёт маршруты и расписание.
   Transitous (https://transitous.org) — открытые данные о транспорте, программа MOTIS 2, без ключа и регистрации.
   Условия: приложение с открытым исходным кодом, некоммерческое, ссылка на источники видна на экране (она есть),
   приложение называет себя и контакт в User-Agent (windows/main.js, MainActivity.java),
   больше 720 запросов в сутки — договориться с командой Transitous.
   Когда появится свой сервер с MOTIS, достаточно поменять адрес здесь и в Content-Security-Policy (index.html).
   on: false — поиск выключен, остаются советы и ссылки на сайты перевозчиков. */
window.TRIP_CONFIG = { on: true, api: 'https://api.transitous.org/api', sources: 'https://transitous.org/sources/' };
