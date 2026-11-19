/* Район Trier-Saarburg (включая Igel), земля Рейнланд-Пфальц и Люксембург. Проверено 19.11.2026 по сведениям официальных сайтов;
   часть телефонов и часов работы подтверждена только по вторичным источникам — в тексте стоит «уточните». */
(function () {
  const D = window.DIRECTORY.cats, before = id => D.findIndex(c => c.id === id);
  D.splice(before('help'), 0,
    { id: 'kreis', n: 'Район Trier-Saarburg', sub: 'Konz, Schweich, Saarburg, Hermeskeil, Ruwer', ic: 'building-2', col: '',
      intro: 'Если вы живёте не в самом Трире, а в общине района, ваши ведомства другие:<br>• <b>прописка и пособие Grundsicherung</b> — Sozialamt и Bürgerbüro вашей <b>Verbandsgemeinde</b> (VG);<br>• <b>Ausländerbehörde, талоны к врачу, Wohngeld, уход</b> — <b>Kreisverwaltung</b> в Трире, Willy-Brandt-Platz 1.',
      items: [
        { id: 'kv', name: 'Kreisverwaltung Trier-Saarburg', addr: 'Willy-Brandt-Platz 1, 54290 Trier', phone: '0651 715-0', web: 'https://trier-saarburg.de/', note: 'Администрация района: Ausländerbehörde (только по записи), талоны к врачу (Krankenhilfe), опека.', kw: 'район администрация' },
        { id: 'kv-soz', name: 'Kreis-Sozialamt: уход, Wohngeld', addr: 'Metternichstraße 33a, 54292 Trier', phone: '0651 715-107', phone2: 'Wohngeld: 0651 715-16789', web: 'https://trier-saarburg.de/ihr-anliegen/sozialamt-2/', note: 'Hilfe zur Pflege (помощь по уходу), Wohngeld, помощь пожилым (Altenhilfe). Само пособие Grundsicherung оформляют в VG.', kw: 'уход вонгельд пособие район' },
        { id: 'vg-tl', name: 'VG Trier-Land (Igel, Langsur, Trierweiler, Kordel…)', addr: 'Gartenfeldstraße 12, 54295 Trier', phone: '0651 9798-0', phone2: 'Bürgerbüro: 0651 9798-115', web: 'https://www.trier-land.de/', hours: 'Пн–Чт утром и после обеда, Пт до 12 — уточните; Sozialamt по записи', note: 'Общины: Aach, Franzenheim, Hockweiler, <b>Igel</b>, Kordel, Langsur, Newel, Ralingen, Trierweiler, Welschbillig, Zemmer. Здание находится в Трире.', kw: 'игель лангзур триервайлер кордель прописка пособие' },
        { id: 'vg-konz', name: 'VG Konz', addr: 'Am Markt 11, 54329 Konz', phone: '06501 83-0', web: 'https://www.konz.de/', hours: 'Bürgerbüro: Вт, Ср, Пт 7:30–12:30, Чт 13–18', note: 'Общины: Konz, Kanzem, Nittel, Oberbillig, Onsdorf, Pellingen, Tawern, Temmels, Wasserliesch, Wawern, Wellen, Wiltingen.', kw: 'конц вассерлиш обербиллиг прописка пособие' },
        { id: 'vg-saarburg', name: 'VG Saarburg-Kell', addr: 'Schlossberg 6, 54439 Saarburg', phone: '06581 81-300', phone2: 'Sozialamt: 06581 81-260', web: 'https://www.saarburg-kell.de/', note: 'Saarburg, Kell am See, Zerf, Freudenburg, Wincheringen, Palzem и другие общины (всего 29).', kw: 'саарбург келль прописка пособие' },
        { id: 'vg-schweich', name: 'VG Schweich', addr: 'Brückenstraße 26, 54338 Schweich', web: 'https://www.schweich.de/', note: 'Schweich, Föhren, Kenn, Longuich, Mehring, Leiwen, Trittenheim, Fell и другие (всего 19). Телефон — на сайте.', kw: 'швайх прописка пособие' },
        { id: 'vg-ruwer', name: 'VG Ruwer', addr: 'Untere Kirchstraße 1, 54320 Waldrach', phone: '06500 918-000', web: 'https://www.ruwer.de/', hours: 'Пн, Вт, Ср, Пт 7:30–12:30 — уточните', note: 'Waldrach, Kasel, Mertesdorf, Gusterath, Pluwig, Osburg, Farschweiler и другие (всего 20).', kw: 'рувер вальдрах прописка пособие' },
        { id: 'vg-herm', name: 'VG Hermeskeil', addr: 'Langer Markt 17, 54411 Hermeskeil', web: 'https://www.hermeskeil.de/', note: 'Hermeskeil, Reinsfeld, Beuren, Gusenburg, Züsch и другие (всего 13). Телефон — на сайте.', kw: 'хермескайль прописка пособие' },
        { id: 'jc-kreis', name: 'Jobcenter Trier-Saarburg', addr: 'Dasbachstraße 9, 54292 Trier', phone: '0651 205-7200', web: 'https://www.jobcenter-trier-saarburg.de/', hours: 'Пн, Вт, Чт, Пт 8:00–12:30', note: 'Для жителей района моложе пенсионного возраста. Отделения в Saarburg и Hermeskeil.', kw: 'бюргергельд работа район' },
        { id: 'ga', name: 'Gesundheitsamt Trier-Saarburg', addr: 'Paulinstraße 60, 54292 Trier', phone: '0651 715-500', phone2: 'психосоциальная служба: 0651 715-572', note: 'Отдел здравоохранения города и района. Приём по телефонной записи.', kw: 'здоровье прививки справка' },
        { id: 'pi-saarburg', name: 'Polizeiinspektion Saarburg', addr: 'Brückenstraße 10, 54439 Saarburg', phone: '06581 9155-0', kw: 'полиция саарбург' },
        { id: 'pw-konz', name: 'Polizeiwache Konz', addr: 'Granastraße 116, 54329 Konz', phone: '06501 9268-0', hours: 'Пн–Пт 7–21, Сб 8–13', note: 'В остальное время — участок Saarburg или 110.', kw: 'полиция конц' },
        { id: 'pi-schweich', name: 'Polizeiinspektion Schweich', addr: 'Stefan-Andres-Straße 8, 54338 Schweich', phone: '06502 9157-0', note: 'Также для Kordel, Newel, Welschbillig, Zemmer и районов Ehrang, Pfalzel, Ruwer.', kw: 'полиция швайх' },
        { id: 'pi-herm', name: 'Polizeiinspektion Hermeskeil', addr: 'Trierer Straße 53, 54411 Hermeskeil', phone: '06503 9151-0', kw: 'полиция хермескайль' },
        { id: 'kh-herm', name: 'St. Josef-Krankenhaus Hermeskeil', addr: 'Koblenzer Straße 23, 54411 Hermeskeil', phone: '06503 81-0', note: 'Внимание: теперь это «Regioklinik» без отделения неотложной помощи и реанимации. В серьёзных случаях звоните 112.', kw: 'больница хермескайль' },
        { id: 'bp-saarburg', name: 'Дежурная практика Saarburg', addr: 'Graf-Siegfried-Straße 115, 54439 Saarburg', mapq: 'Kreiskrankenhaus Saarburg', phone: '116 117', hours: 'Ср 14–22, Сб, Вс и праздники 9–17 — уточните', note: 'При больнице St. Franziskus.', kw: 'дежурный врач саарбург' },
        { id: 'psp-schweich', name: 'Pflegestützpunkt Schweich', addr: 'Zum Schwimmbad 5, 54338 Schweich', phone: '06502 99786-01', kw: 'уход pflege швайх' },
        { id: 'psp-herm', name: 'Pflegestützpunkt Hermeskeil', addr: 'Kunickerstraße 17, 54411 Hermeskeil', phone: '06503 95227-50', kw: 'уход pflege хермескайль' },
        { id: 'psp-kordel', name: 'Pflegestützpunkt Kordel', addr: 'Kreuzfeld 2, 54306 Kordel', phone: '06505 912118-3', note: 'Консультация по уходу для общин VG Trier-Land — уточните, относится ли к нему ваша община.', kw: 'уход pflege кордель игель' },
        { id: 'caritas-konz', name: 'Caritas — помощь мигрантам (Konz и VG Trier-Land)', addr: 'Wiltingerstraße 14, 54329 Konz', phone: '06501 94571-20', note: 'Социальная служба для беженцев; обслуживает и общины VG Trier-Land, включая Igel.', kw: 'мигранты беженцы помощь конц игель' },
        { id: 'diakonie-konz', name: 'Diakonie — Migrationsfachdienst Konz', addr: 'Karthäuserstraße 151, 54329 Konz', phone: '06501 6039783', kw: 'мигранты помощь конц' },
        { id: 'gs-konz', name: 'Gemeindeschwester plus (Konz)', addr: 'Karthäuser Straße 64, 54329 Konz', phone: '0171 8681646', note: 'Бесплатные визиты на дом к пожилым людям без степени ухода: советы, как дольше оставаться самостоятельным.', kw: 'пожилые визит на дом совет' },
      ] },
    { id: 'igel', n: 'Igel и окрестности', sub: 'община, транспорт, паром, врачи', ic: 'map-pin', col: 'amber',
      intro: 'Igel относится к <b>Verbandsgemeinde Trier-Land</b>: прописка и пособие — Gartenfeldstraße 12 в Трире; Ausländerbehörde и талоны к врачу — Kreisverwaltung. Полиция — участок Трира (0651 983-44150). Больницы и дежурный врач — в Трире.',
      items: [
        { id: 'igel-gem', name: 'Ortsgemeinde Igel — община', addr: 'Trierer Straße 39, 54298 Igel', phone: '06501 12447', web: 'https://gemeinde-igel.de/', hours: 'Приём бургомистра: среда 17:30–19:00 — уточните', note: 'Gemeindehaus. Местные вопросы, справки, новости общины.', kw: 'игель бургомистр община' },
        { id: 'igel-bhf', name: 'Станция Igel — поезда в Трир и Люксембург', addr: 'Bahnhofstraße 7, 54298 Igel', web: 'https://www.bahnhof.de/Igel', note: 'Поезда RE 11 и RB 83: до Wasserbillig — около 5 минут, до Люксембурга — 35–50 минут, до Трира — около 10 минут. Кассы нет: билет — в автомате или приложении. Deutschlandticket действует до самого Люксембурга.', kw: 'поезд вокзал игель люксембург' },
        { id: 'igel-bus', name: 'Автобус Igel – Trier (линия 13)', web: 'https://www.swt.de/', note: 'Городская линия SWT от остановки «Igel, Moselstraße» через центр Трира; около 25 минут до вокзала. С 1.12.2026 расписание меняется — проверьте в приложении VRT.', kw: 'автобус игель' },
        { id: 'igel-za', name: 'Стоматолог Dr. Hans-Werner Weisskircher', addr: 'Bahnhofstraße 7, 54298 Igel', phone: '06501 600071', tag: 'Zahnarzt', kw: 'зубной стоматолог игель' },
        { id: 'igel-ha', name: 'Ближайшие семейные врачи', addr: 'Auf der Burg 13, 54332 Wasserliesch', phone: '06501 14962', note: 'В самом Игеле семейного врача, по имеющимся данным, нет. Ближайшие: Dr. Diehl в Wasserliesch (этот адрес) и практики в Konz и Trier-Zewen. Уточните по телефону, принимают ли новых пациентов.', kw: 'врач терапевт игель вассерлиш' },
        { id: 'igel-saeule', name: 'Igeler Säule — римская колонна (ЮНЕСКО)', addr: 'Trierer Straße 41, 54298 Igel', tag: 'бесплатно', note: 'Надгробный памятник семьи торговцев сукном, около 220 года, высота 23 м. Стоит под открытым небом, доступен всегда.', kw: 'игель колонна достопримечательность' },
        { id: 'faehre', name: 'Паром Oberbillig – Wasserbillig («Sankta Maria II»)', addr: 'Moselstraße, 54331 Oberbillig', mapq: 'Fähre Oberbillig', phone: '0172 3156126', hours: 'Пн–Пт 6:30–13:30 и 16:00–19:00; Сб, Вс и праздники 11:00–17:00', note: 'Электрический паром через Мозель в Люксембург: пешеходы, велосипеды, машины. Deutschlandticket на пароме не действует; цену спросите у паромщика.', kw: 'паром люксембург вассербиллиг' },
      ] },
    { id: 'land', n: 'Земля Рейнланд-Пфальц', sub: 'омбудсмен, горячие линии, ведомства земли', ic: 'landmark', col: '',
      items: [
        { id: 'bb', name: 'Bürgerbeauftragte — уполномоченная по обращениям граждан', addr: 'Kaiserstraße 32, 55116 Mainz', phone: '06131 28999-0', web: 'https://www.diebuergerbeauftragte.rlp.de/', note: 'Бесплатно помогает, если ведомство земли или города не отвечает, затягивает или вы считаете решение несправедливым. Проводит выездные приёмы в регионах.', kw: 'жалоба ведомство омбудсмен' },
        { id: 'ua-rlp', name: 'Горячая линия земли для украинцев', phone: '0800 000 3695', web: 'https://ukraine.rlp.de/', hours: 'Пн–Пт 8–15, Сб 9–12', kw: 'украина hotline' },
        { id: 'lsjv2', name: 'Landesamt für Soziales (LSJV), отделение Трир', addr: 'Moltkestraße 19, 54292 Trier', phone: '0651 1447-0', web: 'https://lsjv.rlp.de/', note: 'Удостоверение инвалида для жителей города и района; заявление можно подать онлайн.', kw: 'инвалидность удостоверение' },
        { id: 'add', name: 'ADD Trier — дирекция надзора и услуг', addr: 'Willy-Brandt-Platz 3, 54290 Trier', phone: '0651 9494-0', note: 'Ведомство земли: распределяет беженцев по общинам, управляет приёмным центром AfA (Dasbachstraße 19).', kw: 'беженцы распределение afa' },
        { id: 'blmi', name: 'Уполномоченный земли по миграции и интеграции', addr: 'Kaiser-Friedrich-Straße 5a, 55116 Mainz', phone: '06131 16-5636', web: 'https://mffki.rlp.de/', kw: 'миграция интеграция' },
        { id: 'lsv', name: 'Landesseniorenvertretung RLP — совет пожилых', addr: 'Schillstraße 2, 55131 Mainz', phone: '06131 6279108', web: 'https://www.landesseniorenvertretung-rlp.de/', note: 'Представляет интересы пожилых людей земли. Телефон уточните на сайте.', kw: 'пожилые совет' },
        { id: 'sozialportal', name: 'Sozialportal RLP — поиск помощи по уходу', web: 'https://sozialportal.rlp.de/', note: 'Официальный поиск Pflegestützpunkt, служб ухода и домов престарелых по всей земле.', kw: 'уход поиск дом престарелых' },
        { id: 'rlp-ticket', name: 'Rheinland-Pfalz-Ticket — билет на день по земле', web: 'https://www.vrt-info.de/', note: '30 € на одного, +10 € за каждого следующего (до 5 человек). Действует весь день в региональных поездах и автобусах Рейнланд-Пфальца, Саара и Люксембурга.', kw: 'билет поезд земля' },
      ] });

  D.push({ id: 'lux', n: 'Люксембург', sub: 'экстренные номера, магазины, транспорт, храмы', ic: 'globe', col: 'green',
    intro: 'Правила поездок, цены и советы — в разделе <a href="#lux">«Люксембург: что нужно знать»</a>. Код страны <b>+352</b>. Берите паспорт и карточку вида на жительство.',
    items: [
      { id: 'lu-112', name: 'Скорая и пожарные в Люксембурге', phone: '112', note: 'Бесплатно, круглосуточно. Говорят по-немецки, по-французски, по-английски.', kw: 'скорая экстренный' },
      { id: 'lu-113', name: 'Полиция в Люксембурге', phone: '113', note: 'Внимание: не 110, а 113.', kw: 'полиция' },
      { id: 'lu-garde', name: 'Дежурные врачи (Maisons médicales)', phone: '+352 20333111', web: 'https://santesecu.public.lu/fr/urgences-gardes/services-garde/maisons-medicales.html', hours: 'Будни 20:00–24:00; Сб, Вс и праздники 8:00–24:00', note: 'Приём без записи в Люксембурге, Эш-Бельвале и Эттельбрюке. Адреса меняются — смотрите на сайте. После полуночи — 112.', kw: 'дежурный врач' },
      { id: 'lu-chl', name: 'Centre Hospitalier de Luxembourg (CHL)', addr: '4 Rue Ernest Barblé, L-1210 Luxembourg', phone: '+352 441111', note: 'Крупнейшая больница с отделением неотложной помощи.', kw: 'больница' },
      { id: 'lu-kirchberg', name: 'Hôpital Kirchberg', addr: '9 Rue Edward Steichen, L-2540 Luxembourg', phone: '+352 24681', note: 'Больница с неотложной помощью; дежурит по очереди с CHL.', kw: 'больница' },
      { id: 'lu-pharm', name: 'Дежурные аптеки', web: 'https://www.editus.lu/fr/pharmacies-de-garde', note: 'Список аптек, открытых ночью и в выходные.', kw: 'аптека' },
      { id: 'lu-copal', name: 'Copal Shopping Center (Wasserbillig / Mertert)', addr: '20-24 Route de Wasserbillig, L-6693 Mertert', web: 'https://copal.lu/', hours: 'Будни до 20:00, воскресенье 8–18', note: 'Ближайший к границе торговый центр: супермаркет Match, табак, алкоголь, кофе. Открыт и по воскресеньям.', kw: 'магазин супермаркет воскресенье кофе' },
      { id: 'lu-aral', name: 'Заправки Wasserbillig', addr: '65 Route de Wasserbillig, L-6686 Mertert', mapq: 'Aral Route de Wasserbillig Mertert', hours: 'Ежедневно, в т. ч. воскресенье 8–22', note: 'Ряд заправок вдоль Route de Wasserbillig; на автобане — TotalEnergies круглосуточно. Цена топлива в стране единая — максимум устанавливает государство.', kw: 'бензин заправка дизель' },
      { id: 'lu-aldi', name: 'Aldi Mertert', addr: 'Rue Sandkaul, L-6677 Mertert', kw: 'магазин дискаунтер' },
      { id: 'lu-greven', name: 'Proxy Delhaize Grevenmacher', addr: '9 Place du Marché, L-6755 Grevenmacher', kw: 'магазин супермаркет' },
      { id: 'lu-echt', name: 'Cactus Echternach', addr: '47 Rue des Remparts, L-6477 Echternach', note: 'Супермаркет в Эхтернахе; рядом Aldi (121 Route de Luxembourg).', kw: 'магазин супермаркет' },
      { id: 'lu-rus', name: 'MyLuxMarket — «Русский магазин»', addr: '16-18 Rue de Bonnevoie, L-1260 Luxembourg', phone: '+352 26190606', ru: 1, note: 'Восточноевропейские продукты у вокзала Люксембурга. Часы работы уточните.', kw: 'русский магазин продукты' },
      { id: 'lu-kyiv', name: 'Kyiv Ukrainian Shop', addr: '38 Grand-Rue, L-1660 Luxembourg', phone: '+352 621477302', ru: 1, note: 'Украинские продукты и сувениры в центре города.', kw: 'украинский магазин' },
      { id: 'lu-church', name: 'Русская православная церковь свв. Петра и Павла', addr: '10 Rue Jean-Pierre Probst, L-2352 Luxembourg', phone: '+352 453383', web: 'https://egliserusse.lu/', ru: 1, tag: 'православная', note: 'Район Limpertsberg. Службы по субботам и воскресеньям — расписание на сайте.', kw: 'церковь православная храм' },
      { id: 'lu-rom', name: 'Румынская православная община', addr: '1 Rue Vauban, L-2663 Luxembourg', mapq: 'Église Saint-Mathieu Pfaffenthal', tag: 'православная', hours: 'Воскресенье: литургия 10–12', kw: 'церковь православная' },
      { id: 'lu-lukraine', name: 'LUkraine asbl — украинское общество', addr: '276 Rue de Rollingergrund, L-2441 Luxembourg', phone: '+352 621294050', web: 'https://lukraine.org/', ru: 1, note: 'Информационный центр, помощь и мероприятия украинской общины Люксембурга.', kw: 'украина общество помощь' },
      { id: 'lu-hk', name: 'Почётное консульство Украины в Люксембурге', addr: '1 Place d\'Armes, L-1136 Luxembourg', phone: '+352 252299', web: 'https://www.ukraine.lu/', note: 'Паспорта не оформляет. Жители Рейнланд-Пфальца обращаются в генконсульство во Франкфурте.', kw: 'консульство украина' },
      { id: 'lu-bock', name: 'Казематы Бок (Casemates du Bock)', addr: '10 Montée de Clausen, L-1343 Luxembourg', tag: '11 € · 60+ лет 9 €', hours: 'Зимой с 10:45, последний вход 14:45', note: 'Подземные ходы крепости, наследие ЮНЕСКО. Много ступеней.', kw: 'достопримечательность крепость' },
      { id: 'lu-lift', name: 'Панорамный лифт Pfaffenthal', addr: '2 Rue du Pont, L-2344 Luxembourg', mapq: 'Ascenseur panoramique du Pfaffenthal', tag: 'бесплатно', hours: 'Ежедневно 5:45–1:00', note: 'Стеклянный лифт с видом на долину. Закрыт в первый понедельник месяца с 9:00.', kw: 'достопримечательность вид бесплатно' },
      { id: 'lu-schengen', name: 'Европейский музей в Шенгене', addr: 'Rue Robert Goebbels, L-5444 Schengen', mapq: 'Musée Européen Schengen', tag: 'бесплатно', note: 'Место подписания Шенгенского соглашения, на Мозеле у стыка трёх стран.', kw: 'достопримечательность музей шенген' },
      { id: 'lu-pap', name: 'Сад бабочек в Гревенмахере', addr: 'Route de Trèves, L-6793 Grevenmacher', mapq: 'Jardin des Papillons Grevenmacher', web: 'https://www.papillons.lu/', tag: 'от 10 €', note: 'Тёплая оранжерея с тропическими бабочками, 10 км от Wasserbillig.', kw: 'достопримечательность бабочки' },
    ] });

  window.LUX = { updated: 'ноябрь 2026',
    intro: 'От Трира до границы (Wasserbillig) — около 15 км, от Игеля — 5 минут на поезде. В Люксембурге понимают по-немецки, валюта — евро, телефон и мобильный интернет работают по вашему немецкому тарифу без доплаты.',
    facts: [
      { n: 'Транспорт внутри страны', v: 'бесплатно', note: 'автобусы, трамвай, поезда 2-го класса' },
      { n: 'Экстренные номера', v: '112 · 113', note: 'скорая и пожарные · полиция' },
      { n: 'Пребывание с §24', v: 'до 90 дней', note: 'за полгода, с паспортом и карточкой' },
      { n: 'Deutschlandticket', v: 'действует', note: 'поезд Трир – Люксембург' },
    ],
    links: [['dir/lux', 'Адреса в Люксембурге', 'globe', 'green'], ['dir/igel', 'Igel и паром', 'map-pin', 'amber'], ['dir/move', 'Транспорт Трира', 'bus', '']],
    sections: [
      { n: 'Документы и правила поездки', ic: 'id-card', html: `<ul>
        <li>Берите <b>биометрический паспорт и карточку вида на жительство</b>. С ними можно находиться в других странах Шенгена до 90 дней за 180 дней — без визы, но без права жить и работать там.</li>
        <li>С одной только Fiktionsbescheinigung или с просроченным паспортом лучше не ездить — сначала спросите в Ausländerbehörde.</li>
        <li>На обратном пути немецкая полиция нередко проверяет документы в поезде и на автобане.</li>
        <li>Поездка на день на пособие не влияет. О поездках дольше нескольких дней сообщайте в Sozialamt.</li></ul>` },
      { n: 'Как добраться и сколько стоит', ic: 'train-front', html: `<ul>
        <li><b>Поезд</b> RE 11 и RB 83: Trier Hbf – Igel – Wasserbillig – Luxembourg. От Трира до Люксембурга — около 50 минут.</li>
        <li><b>Автобус 303</b> Trier – Luxembourg-Kirchberg: остановки в Трире — Hauptbahnhof, Konstantin-Basilika, Südbahnhof, St. Matthias, Messepark, Euren, Zewen.</li>
        <li><b>С Deutschlandticket</b> (63 €/мес.) поезд до Люксембурга — без доплаты; на приграничных автобусах он действует по пилотному проекту до 31.12.2026 (что будет в 2027-м, пока не объявлено).</li>
        <li><b>Без него</b> покупайте билет VRT только до границы (Wasserbillig) — дальше по стране всё бесплатно. Или Rheinland-Pfalz-Ticket: 30 € на день, действует и в Люксембурге.</li>
        <li><b>Внутри Люксембурга</b> автобусы, трамвай и поезда 2-го класса бесплатны для всех, билет не нужен. Маршруты: mobiliteit.lu.</li>
        <li><b>Паром</b> Oberbillig – Wasserbillig — отдельная плата, Deutschlandticket не действует.</li></ul>` },
      { n: 'Что дешевле и сколько можно привезти', ic: 'shopping-cart', html: `<p>Обычно дешевле, чем в Германии: <b>бензин и дизель, табак, кофе, крепкий алкоголь</b>. Цена топлива единая по стране — максимум устанавливает государство, заправки почти всегда берут именно его.</p>
        <p><b>Ближе всего:</b> Wasserbillig и Mertert — заправки вдоль Route de Wasserbillig и торговый центр Copal (работает и в воскресенье).</p>
        <p><b>Для личных нужд</b> немецкая таможня считает нормальным (на человека):</p>
        <ul><li>800 сигарет;</li><li>10 л крепкого алкоголя;</li><li>20 л креплёного вина (портвейн, херес); 60 л игристого;</li><li>110 л пива;</li><li>10 кг кофе.</li></ul>
        <p>Свыше этого могут счесть товар коммерческим и потребовать налог. По топливу: полный бак и запасная канистра — точную норму уточните на zoll.de.</p>
        <p><b>Воскресенье и праздники:</b> магазины в Люксембурге могут работать по выходным до 19:00. В немецкие праздники, когда у нас всё закрыто, там открыто — но очень многолюдно.</p>` },
      { n: 'Если заболели в Люксембурге', ic: 'briefcase-medical', html: `<ul>
        <li>Угроза жизни — <b>112</b>. Полиция — <b>113</b>.</li>
        <li><b>Европейская карта страхования</b> (EHIC — оборотная сторона карты немецкой больничной кассы) покрывает срочную помощь. Амбулаторный приём обычно оплачивают на месте, а чек потом сдают в свою кассу; больница выставляет счёт кассе напрямую.</li>
        <li class="de" style="font-style:normal"><b>Важно:</b> карта здоровья от Sozialamt и талоны (Behandlungsschein) за границей, как правило, <b>не действуют</b> — лечение придётся оплатить самим. Перед поездкой спросите в своей кассе или ведомстве, есть ли у вас EHIC, либо оформите страховку путешественника (от 10–15 € в год).</li>
        <li>Плановое лечение за границей — только с предварительным разрешением кассы.</li>
        <li>Лекарства по немецкому рецепту люксембургская аптека может не отпустить — берите запас с собой.</li></ul>` },
      { n: 'Что посмотреть', ic: 'library', html: `<ul>
        <li><b>Город Люксембург:</b> старый город и крепость (ЮНЕСКО), прогулка Chemin de la Corniche, дворец великого герцога, собор Notre-Dame, бесплатный панорамный лифт Pfaffenthal, казематы Бок (11 €, с 60 лет — 9 €).</li>
        <li><b>Рождественские рынки «Winterlights»:</b> 20.11.2026 – 3.01.2027.</li>
        <li><b>Schengen</b> — Европейский музей (бесплатно) и набережная Мозеля.</li>
        <li><b>Grevenmacher</b> — сад бабочек; <b>Wasserbillig</b> — аквариум; <b>Remich</b> — набережная и прогулки на теплоходе.</li>
        <li><b>Echternach</b> — старейший город страны: аббатство, базилика, озеро; танцевальная процессия во вторник после Троицы (18.05.2027).</li>
        <li><b>Vianden</b> — замок на скале (около 13 €).</li>
        <li><b>Mondorf-les-Bains</b> — термальный курорт; термы закрыты до 28.01.2027, парк открыт.</li>
        <li><b>Schueberfouer</b> — большая ярмарка в столице, 20.08 – 8.09.2027.</li></ul>
        <p>Адреса — в <a href="#dir/lux">Справочнике → «Люксембург»</a>.</p>` },
      { n: 'Полезные мелочи', ic: 'info', html: `<ul><li>Языки: люксембургский, французский, немецкий. По-немецки вас поймут почти везде; в магазинах столицы чаще говорят по-французски.</li>
        <li>«Здравствуйте» — <span class="de">Moien</span>; «спасибо» — <span class="de">Merci</span>; «до свидания» — <span class="de">Äddi</span>.</li>
        <li>Вода из-под крана питьевая. Общественные туалеты на вокзалах и в торговых центрах.</li>
        <li>Посольства Украины в Люксембурге нет: консульские вопросы жителей Рейнланд-Пфальца решает генконсульство во Франкфурте.</li></ul>` },
    ] };
})();
