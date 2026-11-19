/* Район Trier-Saarburg (включно з Igel), земля Рейнланд-Пфальц і Люксембург. Перевірено 19.11.2026 за відомостями офіційних сайтів;
   частину телефонів і годин роботи підтверджено лише за вторинними джерелами — у тексті стоїть «уточніть». */
(function () {
  const D = window.DIRECTORY.cats, before = id => D.findIndex(c => c.id === id);
  D.splice(before('help'), 0,
    { id: 'kreis', n: 'Район Trier-Saarburg', sub: 'Konz, Schweich, Saarburg, Hermeskeil, Ruwer', ic: 'building-2', col: '',
      intro: 'Якщо ви живете не в самому Трірі, а в громаді району, ваші відомства інші:<br>• <b>реєстрація місця проживання і допомога Grundsicherung</b> — Sozialamt і Bürgerbüro вашої <b>Verbandsgemeinde</b> (VG);<br>• <b>Ausländerbehörde, талони до лікаря, Wohngeld, догляд</b> — <b>Kreisverwaltung</b> у Трірі, Willy-Brandt-Platz 1.',
      items: [
        { id: 'kv', name: 'Kreisverwaltung Trier-Saarburg', addr: 'Willy-Brandt-Platz 1, 54290 Trier', phone: '0651 715-0', web: 'https://trier-saarburg.de/', note: 'Адміністрація району: Ausländerbehörde (лише за записом), талони до лікаря (Krankenhilfe), опіка.', kw: 'район адміністрація администрация' },
        { id: 'kv-soz', name: 'Kreis-Sozialamt: догляд, Wohngeld', addr: 'Metternichstraße 33a, 54292 Trier', phone: '0651 715-107', phone2: 'Wohngeld: 0651 715-16789', web: 'https://trier-saarburg.de/ihr-anliegen/sozialamt-2/', note: 'Hilfe zur Pflege (допомога з доглядом), Wohngeld, допомога літнім людям (Altenhilfe). Саму допомогу Grundsicherung оформлюють у VG.', kw: 'догляд вонгельд допомога район уход пособие' },
        { id: 'vg-tl', name: 'VG Trier-Land (Igel, Langsur, Trierweiler, Kordel…)', addr: 'Gartenfeldstraße 12, 54295 Trier', phone: '0651 9798-0', phone2: 'Bürgerbüro: 0651 9798-115', web: 'https://www.trier-land.de/', hours: 'Пн–Чт вранці й після обіду, Пт до 12 — уточніть; Sozialamt за записом', note: 'Громади: Aach, Franzenheim, Hockweiler, <b>Igel</b>, Kordel, Langsur, Newel, Ralingen, Trierweiler, Welschbillig, Zemmer. Будівля розташована в Трірі.', kw: 'іґель лангзур трірвайлер кордель реєстрація допомога игель лангзур триервайлер прописка пособие' },
        { id: 'vg-konz', name: 'VG Konz', addr: 'Am Markt 11, 54329 Konz', phone: '06501 83-0', web: 'https://www.konz.de/', hours: 'Bürgerbüro: Вт, Ср, Пт 7:30–12:30, Чт 13–18', note: 'Громади: Konz, Kanzem, Nittel, Oberbillig, Onsdorf, Pellingen, Tawern, Temmels, Wasserliesch, Wawern, Wellen, Wiltingen.', kw: 'конц вассерліш обербілліґ реєстрація допомога вассерлиш обербиллиг прописка пособие' },
        { id: 'vg-saarburg', name: 'VG Saarburg-Kell', addr: 'Schlossberg 6, 54439 Saarburg', phone: '06581 81-300', phone2: 'Sozialamt: 06581 81-260', web: 'https://www.saarburg-kell.de/', note: 'Saarburg, Kell am See, Zerf, Freudenburg, Wincheringen, Palzem та інші громади (усього 29).', kw: 'саарбурґ келль реєстрація допомога саарбург прописка пособие' },
        { id: 'vg-schweich', name: 'VG Schweich', addr: 'Brückenstraße 26, 54338 Schweich', web: 'https://www.schweich.de/', note: 'Schweich, Föhren, Kenn, Longuich, Mehring, Leiwen, Trittenheim, Fell та інші (усього 19). Телефон — на сайті.', kw: 'швайх реєстрація допомога прописка пособие' },
        { id: 'vg-ruwer', name: 'VG Ruwer', addr: 'Untere Kirchstraße 1, 54320 Waldrach', phone: '06500 918-000', web: 'https://www.ruwer.de/', hours: 'Пн, Вт, Ср, Пт 7:30–12:30 — уточніть', note: 'Waldrach, Kasel, Mertesdorf, Gusterath, Pluwig, Osburg, Farschweiler та інші (усього 20).', kw: 'рувер вальдрах реєстрація допомога прописка пособие' },
        { id: 'vg-herm', name: 'VG Hermeskeil', addr: 'Langer Markt 17, 54411 Hermeskeil', web: 'https://www.hermeskeil.de/', note: 'Hermeskeil, Reinsfeld, Beuren, Gusenburg, Züsch та інші (усього 13). Телефон — на сайті.', kw: 'гермескайль реєстрація допомога хермескайль прописка пособие' },
        { id: 'jc-kreis', name: 'Jobcenter Trier-Saarburg', addr: 'Dasbachstraße 9, 54292 Trier', phone: '0651 205-7200', web: 'https://www.jobcenter-trier-saarburg.de/', hours: 'Пн, Вт, Чт, Пт 8:00–12:30', note: 'Для мешканців району, молодших за пенсійний вік. Відділення в Saarburg і Hermeskeil.', kw: 'бюргергельд робота район работа' },
        { id: 'ga', name: 'Gesundheitsamt Trier-Saarburg', addr: 'Paulinstraße 60, 54292 Trier', phone: '0651 715-500', phone2: 'психосоціальна служба: 0651 715-572', note: 'Відділ охорони здоров’я міста і району. Прийом за телефонним записом.', kw: 'здоров’я щеплення довідка здоровье прививки справка' },
        { id: 'pi-saarburg', name: 'Polizeiinspektion Saarburg', addr: 'Brückenstraße 10, 54439 Saarburg', phone: '06581 9155-0', kw: 'поліція саарбурґ полиция саарбург' },
        { id: 'pw-konz', name: 'Polizeiwache Konz', addr: 'Granastraße 116, 54329 Konz', phone: '06501 9268-0', hours: 'Пн–Пт 7–21, Сб 8–13', note: 'В інший час — відділок Saarburg або 110.', kw: 'поліція конц полиция' },
        { id: 'pi-schweich', name: 'Polizeiinspektion Schweich', addr: 'Stefan-Andres-Straße 8, 54338 Schweich', phone: '06502 9157-0', note: 'Також для Kordel, Newel, Welschbillig, Zemmer і районів Ehrang, Pfalzel, Ruwer.', kw: 'поліція швайх полиция' },
        { id: 'pi-herm', name: 'Polizeiinspektion Hermeskeil', addr: 'Trierer Straße 53, 54411 Hermeskeil', phone: '06503 9151-0', kw: 'поліція гермескайль полиция хермескайль' },
        { id: 'kh-herm', name: 'St. Josef-Krankenhaus Hermeskeil', addr: 'Koblenzer Straße 23, 54411 Hermeskeil', phone: '06503 81-0', note: 'Увага: тепер це «Regioklinik» без відділення невідкладної допомоги та реанімації. У серйозних випадках телефонуйте 112.', kw: 'лікарня гермескайль больница хермескайль' },
        { id: 'bp-saarburg', name: 'Чергова практика Saarburg', addr: 'Graf-Siegfried-Straße 115, 54439 Saarburg', mapq: 'Kreiskrankenhaus Saarburg', phone: '116 117', hours: 'Ср 14–22, Сб, Нд і свята 9–17 — уточніть', note: 'При лікарні St. Franziskus.', kw: 'черговий лікар саарбурґ дежурный врач саарбург' },
        { id: 'psp-schweich', name: 'Pflegestützpunkt Schweich', addr: 'Zum Schwimmbad 5, 54338 Schweich', phone: '06502 99786-01', kw: 'догляд уход pflege швайх' },
        { id: 'psp-herm', name: 'Pflegestützpunkt Hermeskeil', addr: 'Kunickerstraße 17, 54411 Hermeskeil', phone: '06503 95227-50', kw: 'догляд уход pflege гермескайль хермескайль' },
        { id: 'psp-kordel', name: 'Pflegestützpunkt Kordel', addr: 'Kreuzfeld 2, 54306 Kordel', phone: '06505 912118-3', note: 'Консультація з догляду для громад VG Trier-Land — уточніть, чи належить до нього ваша громада.', kw: 'догляд уход pflege кордель іґель игель' },
        { id: 'caritas-konz', name: 'Caritas — допомога мігрантам (Konz і VG Trier-Land)', addr: 'Wiltingerstraße 14, 54329 Konz', phone: '06501 94571-20', note: 'Соціальна служба для біженців; обслуговує також громади VG Trier-Land, зокрема Igel.', kw: 'мігранти біженці допомога конц іґель мигранты беженцы помощь игель' },
        { id: 'diakonie-konz', name: 'Diakonie — Migrationsfachdienst Konz', addr: 'Karthäuserstraße 151, 54329 Konz', phone: '06501 6039783', kw: 'мігранти допомога конц мигранты помощь' },
        { id: 'gs-konz', name: 'Gemeindeschwester plus (Konz)', addr: 'Karthäuser Straße 64, 54329 Konz', phone: '0171 8681646', note: 'Безплатні візити додому до літніх людей без ступеня догляду: поради, як довше залишатися самостійними.', kw: 'літні люди візит додому порада пожилые визит на дом совет' },
      ] },
    { id: 'igel', n: 'Igel та околиці', sub: 'громада, транспорт, пором, лікарі', ic: 'map-pin', col: 'amber',
      intro: 'Igel належить до <b>Verbandsgemeinde Trier-Land</b>: реєстрація місця проживання і допомога — Gartenfeldstraße 12 у Трірі; Ausländerbehörde і талони до лікаря — Kreisverwaltung. Поліція — відділок Тріра (0651 983-44150). Лікарні та черговий лікар — у Трірі.',
      items: [
        { id: 'igel-gem', name: 'Ortsgemeinde Igel — громада', addr: 'Trierer Straße 39, 54298 Igel', phone: '06501 12447', web: 'https://gemeinde-igel.de/', hours: 'Прийом бургомістра: середа 17:30–19:00 — уточніть', note: 'Gemeindehaus. Місцеві питання, довідки, новини громади.', kw: 'іґель бургомістр громада игель бургомистр община' },
        { id: 'igel-bhf', name: 'Станція Igel — поїзди до Тріра та Люксембургу', addr: 'Bahnhofstraße 7, 54298 Igel', web: 'https://www.bahnhof.de/Igel', note: 'Поїзди RE 11 і RB 83: до Wasserbillig — близько 5 хвилин, до Люксембургу — 35–50 хвилин, до Тріра — близько 10 хвилин. Каси немає: квиток — в автоматі або застосунку. Deutschlandticket діє до самого Люксембургу.', kw: 'поїзд потяг вокзал іґель люксембург поезд игель' },
        { id: 'igel-bus', name: 'Автобус Igel – Trier (лінія 13)', web: 'https://www.swt.de/', note: 'Міська лінія SWT від зупинки «Igel, Moselstraße» через центр Тріра; близько 25 хвилин до вокзалу. З 1.12.2026 розклад змінюється — перевірте в застосунку VRT.', kw: 'автобус іґель игель' },
        { id: 'igel-za', name: 'Стоматолог Dr. Hans-Werner Weisskircher', addr: 'Bahnhofstraße 7, 54298 Igel', phone: '06501 600071', tag: 'Zahnarzt', kw: 'зубний стоматолог іґель зубной игель' },
        { id: 'igel-ha', name: 'Найближчі сімейні лікарі', addr: 'Auf der Burg 13, 54332 Wasserliesch', phone: '06501 14962', note: 'У самому Іґелі сімейного лікаря, за наявними даними, немає. Найближчі: Dr. Diehl у Wasserliesch (ця адреса) і практики в Konz та Trier-Zewen. Уточніть телефоном, чи приймають нових пацієнтів.', kw: 'лікар терапевт іґель вассерліш врач игель вассерлиш' },
        { id: 'igel-saeule', name: 'Igeler Säule — римська колона (ЮНЕСКО)', addr: 'Trierer Straße 41, 54298 Igel', tag: 'безплатно', note: 'Надгробний пам’ятник родини торговців сукном, близько 220 року, висота 23 м. Стоїть просто неба, доступний завжди.', kw: 'іґель колона пам’ятка игель колонна достопримечательность' },
        { id: 'faehre', name: 'Пором Oberbillig – Wasserbillig («Sankta Maria II»)', addr: 'Moselstraße, 54331 Oberbillig', mapq: 'Fähre Oberbillig', phone: '0172 3156126', hours: 'Пн–Пт 6:30–13:30 і 16:00–19:00; Сб, Нд і свята 11:00–17:00', note: 'Електричний пором через Мозель до Люксембургу: пішоходи, велосипеди, автомобілі. Deutschlandticket на поромі не діє; ціну запитайте в поромника.', kw: 'пором люксембург вассербілліґ паром вассербиллиг' },
      ] },
    { id: 'land', n: 'Земля Рейнланд-Пфальц', sub: 'омбудсмен, гарячі лінії, відомства землі', ic: 'landmark', col: '',
      items: [
        { id: 'bb', name: 'Bürgerbeauftragte — уповноважена зі звернень громадян', addr: 'Kaiserstraße 32, 55116 Mainz', phone: '06131 28999-0', web: 'https://www.diebuergerbeauftragte.rlp.de/', note: 'Безплатно допомагає, якщо відомство землі чи міста не відповідає, зволікає або ви вважаєте рішення несправедливим. Проводить виїзні прийоми в регіонах.', kw: 'скарга відомство омбудсмен жалоба ведомство' },
        { id: 'ua-rlp', name: 'Гаряча лінія землі для українців', phone: '0800 000 3695', web: 'https://ukraine.rlp.de/', hours: 'Пн–Пт 8–15, Сб 9–12', kw: 'україна украина hotline' },
        { id: 'lsjv2', name: 'Landesamt für Soziales (LSJV), відділення Трір', addr: 'Moltkestraße 19, 54292 Trier', phone: '0651 1447-0', web: 'https://lsjv.rlp.de/', note: 'Посвідчення особи з інвалідністю для мешканців міста і району; заяву можна подати онлайн.', kw: 'інвалідність посвідчення инвалидность удостоверение' },
        { id: 'add', name: 'ADD Trier — дирекція нагляду та послуг', addr: 'Willy-Brandt-Platz 3, 54290 Trier', phone: '0651 9494-0', note: 'Відомство землі: розподіляє біженців між громадами, керує приймальним центром AfA (Dasbachstraße 19).', kw: 'біженці розподіл беженцы распределение afa' },
        { id: 'blmi', name: 'Уповноважений землі з питань міграції та інтеграції', addr: 'Kaiser-Friedrich-Straße 5a, 55116 Mainz', phone: '06131 16-5636', web: 'https://mffki.rlp.de/', kw: 'міграція інтеграція миграция интеграция' },
        { id: 'lsv', name: 'Landesseniorenvertretung RLP — рада літніх людей', addr: 'Schillstraße 2, 55131 Mainz', phone: '06131 6279108', web: 'https://www.landesseniorenvertretung-rlp.de/', note: 'Представляє інтереси літніх людей землі. Телефон уточніть на сайті.', kw: 'літні люди рада пожилые совет' },
        { id: 'sozialportal', name: 'Sozialportal RLP — пошук допомоги з догляду', web: 'https://sozialportal.rlp.de/', note: 'Офіційний пошук Pflegestützpunkt, служб догляду та будинків для літніх людей по всій землі.', kw: 'догляд пошук будинок для літніх людей уход поиск дом престарелых' },
        { id: 'rlp-ticket', name: 'Rheinland-Pfalz-Ticket — квиток на день по землі', web: 'https://www.vrt-info.de/', note: '30 € на одного, +10 € за кожного наступного (до 5 осіб). Діє весь день у регіональних поїздах і автобусах Рейнланд-Пфальцу, Саару та Люксембургу.', kw: 'квиток поїзд потяг земля билет поезд' },
      ] });

  D.push({ id: 'lux', n: 'Люксембург', sub: 'екстрені номери, магазини, транспорт, храми', ic: 'globe', col: 'green',
    intro: 'Правила поїздок, ціни та поради — у розділі <a href="#lux">«Люксембург: що потрібно знати»</a>. Код країни <b>+352</b>. Беріть паспорт і картку посвідки на проживання.',
    items: [
      { id: 'lu-112', name: 'Швидка і пожежники в Люксембурзі', phone: '112', note: 'Безплатно, цілодобово. Розмовляють німецькою, французькою, англійською.', kw: 'швидка екстрений скорая экстренный' },
      { id: 'lu-113', name: 'Поліція в Люксембурзі', phone: '113', note: 'Увага: не 110, а 113.', kw: 'поліція полиция' },
      { id: 'lu-garde', name: 'Чергові лікарі (Maisons médicales)', phone: '+352 20333111', web: 'https://santesecu.public.lu/fr/urgences-gardes/services-garde/maisons-medicales.html', hours: 'Будні 20:00–24:00; Сб, Нд і свята 8:00–24:00', note: 'Прийом без запису в Люксембурзі, Еш-Бельвалі та Еттельбрюку. Адреси змінюються — дивіться на сайті. Після півночі — 112.', kw: 'черговий лікар дежурный врач' },
      { id: 'lu-chl', name: 'Centre Hospitalier de Luxembourg (CHL)', addr: '4 Rue Ernest Barblé, L-1210 Luxembourg', phone: '+352 441111', note: 'Найбільша лікарня з відділенням невідкладної допомоги.', kw: 'лікарня больница' },
      { id: 'lu-kirchberg', name: 'Hôpital Kirchberg', addr: '9 Rue Edward Steichen, L-2540 Luxembourg', phone: '+352 24681', note: 'Лікарня з невідкладною допомогою; чергує по черзі з CHL.', kw: 'лікарня больница' },
      { id: 'lu-pharm', name: 'Чергові аптеки', web: 'https://www.editus.lu/fr/pharmacies-de-garde', note: 'Список аптек, відкритих уночі та у вихідні.', kw: 'аптека' },
      { id: 'lu-copal', name: 'Copal Shopping Center (Wasserbillig / Mertert)', addr: '20-24 Route de Wasserbillig, L-6693 Mertert', web: 'https://copal.lu/', hours: 'Будні до 20:00, неділя 8–18', note: 'Найближчий до кордону торговий центр: супермаркет Match, тютюн, алкоголь, кава. Відкритий і в неділю.', kw: 'магазин супермаркет неділя кава воскресенье кофе' },
      { id: 'lu-aral', name: 'Заправки Wasserbillig', addr: '65 Route de Wasserbillig, L-6686 Mertert', mapq: 'Aral Route de Wasserbillig Mertert', hours: 'Щодня, зокрема в неділю 8–22', note: 'Низка заправок уздовж Route de Wasserbillig; на автобані — TotalEnergies цілодобово. Ціна пального в країні єдина — максимум встановлює держава.', kw: 'бензин заправка дизель пальне' },
      { id: 'lu-aldi', name: 'Aldi Mertert', addr: 'Rue Sandkaul, L-6677 Mertert', kw: 'магазин дискаунтер' },
      { id: 'lu-greven', name: 'Proxy Delhaize Grevenmacher', addr: '9 Place du Marché, L-6755 Grevenmacher', kw: 'магазин супермаркет' },
      { id: 'lu-echt', name: 'Cactus Echternach', addr: '47 Rue des Remparts, L-6477 Echternach', note: 'Супермаркет в Ехтернаху; поруч Aldi (121 Route de Luxembourg).', kw: 'магазин супермаркет' },
      { id: 'lu-rus', name: 'MyLuxMarket — «Російський магазин»', addr: '16-18 Rue de Bonnevoie, L-1260 Luxembourg', phone: '+352 26190606', ru: 1, note: 'Східноєвропейські продукти біля вокзалу Люксембургу. Години роботи уточніть.', kw: 'російський магазин продукти русский продукты' },
      { id: 'lu-kyiv', name: 'Kyiv Ukrainian Shop', addr: '38 Grand-Rue, L-1660 Luxembourg', phone: '+352 621477302', ru: 1, note: 'Українські продукти та сувеніри в центрі міста.', kw: 'український магазин украинский' },
      { id: 'lu-church', name: 'Російська православна церква свв. Петра і Павла', addr: '10 Rue Jean-Pierre Probst, L-2352 Luxembourg', phone: '+352 453383', web: 'https://egliserusse.lu/', ru: 1, tag: 'православна', note: 'Район Limpertsberg. Служби по суботах і неділях — розклад на сайті.', kw: 'церква православна храм церковь православная' },
      { id: 'lu-rom', name: 'Румунська православна громада', addr: '1 Rue Vauban, L-2663 Luxembourg', mapq: 'Église Saint-Mathieu Pfaffenthal', tag: 'православна', hours: 'Неділя: літургія 10–12', kw: 'церква православна церковь православная' },
      { id: 'lu-lukraine', name: 'LUkraine asbl — українське товариство', addr: '276 Rue de Rollingergrund, L-2441 Luxembourg', phone: '+352 621294050', web: 'https://lukraine.org/', ru: 1, note: 'Інформаційний центр, допомога та заходи української громади Люксембургу.', kw: 'україна товариство допомога украина общество помощь' },
      { id: 'lu-hk', name: 'Почесне консульство України в Люксембурзі', addr: '1 Place d\'Armes, L-1136 Luxembourg', phone: '+352 252299', web: 'https://www.ukraine.lu/', note: 'Паспортів не оформлює. Мешканці Рейнланд-Пфальцу звертаються до генконсульства у Франкфурті.', kw: 'консульство україна украина' },
      { id: 'lu-bock', name: 'Каземати Бок (Casemates du Bock)', addr: '10 Montée de Clausen, L-1343 Luxembourg', tag: '11 € · 60+ років 9 €', hours: 'Узимку з 10:45, останній вхід 14:45', note: 'Підземні ходи фортеці, спадщина ЮНЕСКО. Багато сходинок.', kw: 'пам’ятка фортеця достопримечательность крепость' },
      { id: 'lu-lift', name: 'Панорамний ліфт Pfaffenthal', addr: '2 Rue du Pont, L-2344 Luxembourg', mapq: 'Ascenseur panoramique du Pfaffenthal', tag: 'безплатно', hours: 'Щодня 5:45–1:00', note: 'Скляний ліфт із краєвидом на долину. Зачинений у перший понеділок місяця з 9:00.', kw: 'пам’ятка краєвид безплатно достопримечательность вид бесплатно' },
      { id: 'lu-schengen', name: 'Європейський музей у Шенгені', addr: 'Rue Robert Goebbels, L-5444 Schengen', mapq: 'Musée Européen Schengen', tag: 'безплатно', note: 'Місце підписання Шенгенської угоди, на Мозелі біля стику трьох країн.', kw: 'пам’ятка музей шенген достопримечательность' },
      { id: 'lu-pap', name: 'Сад метеликів у Ґревенмахері', addr: 'Route de Trèves, L-6793 Grevenmacher', mapq: 'Jardin des Papillons Grevenmacher', web: 'https://www.papillons.lu/', tag: 'від 10 €', note: 'Тепла оранжерея з тропічними метеликами, 10 км від Wasserbillig.', kw: 'пам’ятка метелики достопримечательность бабочки' },
    ] });

  window.LUX = { updated: 'листопад 2026',
    intro: 'Від Тріра до кордону (Wasserbillig) — близько 15 км, від Іґеля — 5 хвилин поїздом. У Люксембурзі розуміють німецьку, валюта — євро, телефон і мобільний інтернет працюють за вашим німецьким тарифом без доплати.',
    facts: [
      { n: 'Транспорт усередині країни', v: 'безплатно', note: 'автобуси, трамвай, поїзди 2-го класу' },
      { n: 'Екстрені номери', v: '112 · 113', note: 'швидка і пожежники · поліція' },
      { n: 'Перебування з §24', v: 'до 90 днів', note: 'за пів року, з паспортом і карткою' },
      { n: 'Deutschlandticket', v: 'діє', note: 'поїзд Трір – Люксембург' },
    ],
    links: [['dir/lux', 'Адреси в Люксембурзі', 'globe', 'green'], ['dir/igel', 'Igel і пором', 'map-pin', 'amber'], ['dir/move', 'Транспорт Тріра', 'bus', '']],
    sections: [
      { n: 'Документи і правила поїздки', ic: 'id-card', html: `<ul>
        <li>Беріть <b>біометричний паспорт і картку посвідки на проживання</b>. З ними можна перебувати в інших країнах Шенгену до 90 днів за 180 днів — без візи, але без права жити і працювати там.</li>
        <li>Із самою лише Fiktionsbescheinigung або з простроченим паспортом краще не їздити — спершу запитайте в Ausländerbehörde.</li>
        <li>Дорогою назад німецька поліція нерідко перевіряє документи в поїзді та на автобані.</li>
        <li>Поїздка на день на допомогу не впливає. Про поїздки, довші за кілька днів, повідомляйте в Sozialamt.</li></ul>` },
      { n: 'Як дістатися і скільки коштує', ic: 'train-front', html: `<ul>
        <li><b>Поїзд</b> RE 11 і RB 83: Trier Hbf – Igel – Wasserbillig – Luxembourg. Від Тріра до Люксембургу — близько 50 хвилин.</li>
        <li><b>Автобус 303</b> Trier – Luxembourg-Kirchberg: зупинки в Трірі — Hauptbahnhof, Konstantin-Basilika, Südbahnhof, St. Matthias, Messepark, Euren, Zewen.</li>
        <li><b>З Deutschlandticket</b> (63 €/міс.) поїзд до Люксембургу — без доплати; на прикордонних автобусах він діє за пілотним проєктом до 31.12.2026 (що буде у 2027-му, поки не оголошено).</li>
        <li><b>Без нього</b> купуйте квиток VRT лише до кордону (Wasserbillig) — далі по країні все безплатно. Або Rheinland-Pfalz-Ticket: 30 € на день, діє і в Люксембурзі.</li>
        <li><b>Усередині Люксембургу</b> автобуси, трамвай і поїзди 2-го класу безплатні для всіх, квиток не потрібен. Маршрути: mobiliteit.lu.</li>
        <li><b>Пором</b> Oberbillig – Wasserbillig — окрема плата, Deutschlandticket не діє.</li></ul>` },
      { n: 'Що дешевше і скільки можна привезти', ic: 'shopping-cart', html: `<p>Зазвичай дешевше, ніж у Німеччині: <b>бензин і дизель, тютюн, кава, міцний алкоголь</b>. Ціна пального єдина по країні — максимум встановлює держава, заправки майже завжди беруть саме його.</p>
        <p><b>Найближче:</b> Wasserbillig і Mertert — заправки вздовж Route de Wasserbillig і торговий центр Copal (працює і в неділю).</p>
        <p><b>Для особистих потреб</b> німецька митниця вважає нормальним (на людину):</p>
        <ul><li>800 сигарет;</li><li>10 л міцного алкоголю;</li><li>20 л кріпленого вина (портвейн, херес); 60 л ігристого;</li><li>110 л пива;</li><li>10 кг кави.</li></ul>
        <p>Понад це товар можуть визнати комерційним і вимагати податок. Щодо пального: повний бак і запасна каністра — точну норму уточніть на zoll.de.</p>
        <p><b>Неділя і свята:</b> магазини в Люксембурзі можуть працювати у вихідні до 19:00. У німецькі свята, коли в нас усе зачинено, там відчинено — але дуже людно.</p>` },
      { n: 'Якщо захворіли в Люксембурзі', ic: 'briefcase-medical', html: `<ul>
        <li>Загроза життю — <b>112</b>. Поліція — <b>113</b>.</li>
        <li><b>Європейська картка страхування</b> (EHIC — зворотний бік картки німецької лікарняної каси) покриває термінову допомогу. Амбулаторний прийом зазвичай оплачують на місці, а чек потім здають у свою касу; лікарня виставляє рахунок касі напряму.</li>
        <li class="de" style="font-style:normal"><b>Важливо:</b> картка здоров’я від Sozialamt і талони (Behandlungsschein) за кордоном, як правило, <b>не діють</b> — лікування доведеться оплатити самим. Перед поїздкою запитайте у своїй касі або відомстві, чи є у вас EHIC, або оформте страховку мандрівника (від 10–15 € на рік).</li>
        <li>Планове лікування за кордоном — лише з попереднім дозволом каси.</li>
        <li>Ліки за німецьким рецептом люксембурзька аптека може не відпустити — беріть запас із собою.</li></ul>` },
      { n: 'Що подивитися', ic: 'library', html: `<ul>
        <li><b>Місто Люксембург:</b> старе місто і фортеця (ЮНЕСКО), прогулянка Chemin de la Corniche, палац великого герцога, собор Notre-Dame, безплатний панорамний ліфт Pfaffenthal, каземати Бок (11 €, з 60 років — 9 €).</li>
        <li><b>Різдвяні ярмарки «Winterlights»:</b> 20.11.2026 – 3.01.2027.</li>
        <li><b>Schengen</b> — Європейський музей (безплатно) і набережна Мозелю.</li>
        <li><b>Grevenmacher</b> — сад метеликів; <b>Wasserbillig</b> — акваріум; <b>Remich</b> — набережна і прогулянки на теплоході.</li>
        <li><b>Echternach</b> — найстаріше місто країни: абатство, базиліка, озеро; танцювальна процесія у вівторок після Трійці (18.05.2027).</li>
        <li><b>Vianden</b> — замок на скелі (близько 13 €).</li>
        <li><b>Mondorf-les-Bains</b> — термальний курорт; терми зачинені до 28.01.2027, парк відкритий.</li>
        <li><b>Schueberfouer</b> — великий ярмарок у столиці, 20.08 – 8.09.2027.</li></ul>
        <p>Адреси — у <a href="#dir/lux">Довіднику → «Люксембург»</a>.</p>` },
      { n: 'Корисні дрібниці', ic: 'info', html: `<ul><li>Мови: люксембурзька, французька, німецька. Німецьку зрозуміють майже скрізь; у магазинах столиці частіше розмовляють французькою.</li>
        <li>«Добрий день» — <span class="de">Moien</span>; «дякую» — <span class="de">Merci</span>; «до побачення» — <span class="de">Äddi</span>.</li>
        <li>Вода з-під крана питна. Громадські туалети є на вокзалах і в торгових центрах.</li>
        <li>Посольства України в Люксембурзі немає: консульські питання мешканців Рейнланд-Пфальцу вирішує генконсульство у Франкфурті.</li></ul>` },
    ] };
})();
