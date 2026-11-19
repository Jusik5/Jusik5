/* Місто і дозвілля: безплатні речі та їжа, церкви, визначні пам’ятки (до довідника) + заходи, знижки, проїзд.
   Перевірено 19.11.2026; позначка «уточніть» — відомості лише з вторинних джерел. */
(function () {
  const D = window.DIRECTORY.cats, at = id => D.findIndex(c => c.id === id);
  const cheap = D[at('cheap')];
  cheap.n = 'Безплатно і недорого'; cheap.sub = 'їжа, одяг, меблі, ремонт, книжки';
  cheap.intro = 'Лайфхаки: речі задарма — в <b>Umsonstladen</b> і в розділі «Zu verschenken» на kleinanzeigen.de (виберіть Trier); їжу, яку не продали, залишають у шафах <b>foodsharing</b>; зламану техніку безплатно лагодять у <b>Repair Café</b>.';
  cheap.items.push(
    { id: 'sozialkueche', name: 'Sozialküche St. Vinzenz — безплатний гарячий обід', addr: 'Nordallee 1, 54292 Trier', mapq: 'Brüderkrankenhaus Trier', phone: '0651 208-2240', web: 'https://www.brueder.info/de/wir-helfen/sozialkueche-st.-vinzenz-trier/', hours: 'Щодня, видача приблизно 10:15–11:00 — уточніть за телефоном', note: 'Їдальня монахів при Brüderkrankenhaus: безплатний обід щодня, понад 100 порцій. Бажано мати талон на харчування від Caritas (Essensgutschein).', kw: 'безплатна їжа обід їдальня суп бесплатная еда обед столовая суп' },
    { id: 'umsonst', name: 'Umsonstladen Trier — речі задарма', addr: 'Dasbachstraße 15a, 54292 Trier', phone: '0651 2006602', web: 'https://www.umsonstladen-trier.de/', hours: 'Пн–Пт 9:30–15:00', note: 'Одяг, посуд, книжки, дрібна техніка — безплатно, для всіх. За меблі можливий невеликий збір. Сюди ж можна віддати непотрібне.', kw: 'безплатно речі одяг меблі задарма бесплатно вещи одежда мебель даром' },
    { id: 'nothilfe', name: 'Trierer Nothilfe — магазин для малозабезпечених', addr: 'Thebäerstraße 24, 54292 Trier', phone: '0651 27755', web: 'https://trierer-nothilfe.de/', hours: 'Пн–Пт 10–17, Сб 10–13', note: 'Одяг, меблі, електроприлади, господарські товари дуже дешево.', kw: 'меблі техніка дешево секонд мебель техника дёшево секонд' },
    { id: 'repair', name: 'Repair Café Trier — безплатний ремонт', addr: 'Rindertanzstraße 4, 54290 Trier', mapq: 'Mergener Hof Trier', phone: '0651 9917753', web: 'http://repaircafe-trier.de/', hours: 'Остання субота місяця, 11–15 (прийом до 14:30)', note: 'Волонтери допомагають полагодити чайник, лампу, одяг, велосипед. У молодіжному центрі Mergener Hof. Краще записатися за тиждень: repaircafe@la21-trier.de.', kw: 'ремонт полагодити техніка ремонт починить техника' },
    { id: 'fairteiler', name: 'Foodsharing — шафи з безплатною їжею', addr: 'Viehmarktplatz, 54290 Trier', web: 'https://foodsharing.de/region/trier', note: '«Fairteiler» — громадські полиці та холодильники: можна взяти продукти безплатно і без документів. Точки: біля Viehmarkt, у Mariahof, у Trier-Nord (Franz-Georg-Straße 36). Точні місця — на сайті.', kw: 'безплатна їжа продукти бесплатная еда продукты' },
    { id: 'tafel-konz', name: 'Tafel Konz — продукти', addr: 'Roscheider Straße 2, 54329 Konz', phone: '06501 4397', web: 'https://www.pfarrei-konz.de/orte-von-kirche/tafel-konz/', hours: 'Середа, приблизно з 9:00 до 11:00 — уточніть', note: '1 € із сім’ї. За магазином Lidl (нова адреса з 2026 року).', kw: 'безплатні продукти конц тафель бесплатные продукты конц тафель' },
    { id: 'tafel-herm', name: 'Tafel Hermeskeil — продукти', addr: 'Hirtenweg 1, 54411 Hermeskeil', phone: '06503 9817522', hours: 'Чт 11:00–12:30', note: 'Потрібне підтвердження доходу; зараз лише для мешканців Verbandsgemeinde Hermeskeil.', kw: 'безплатні продукти тафель гермескайль бесплатные продукты тафель хермескайль' },
    { id: 'bahnhofsmission', name: 'Bahnhofsmission — допомога на вокзалі', addr: 'Bahnhofsplatz 1, 54292 Trier', phone: '0651 48875', web: 'https://www.caritas-region-trier.de/', note: 'У будівлі вокзалу: чашка чаю, відпочинок, порада, допомога під час посадки літнім людям і людям з інвалідністю. У понеділок зачинено — години уточніть.', kw: 'вокзал допомога чай вокзал помощь чай' },
    { id: 'buecher', name: 'Книжкові шафи — книжки безплатно', addr: 'Wechselstraße 4-6, 54290 Trier', mapq: 'Tufa Trier', note: 'Беріть і приносьте книжки вільно. Шафи: Tufa (Wechselstraße 4–6), Eberhardstraße 48, Hauptfriedhof (вхід Hospitalsmühle), Rotbachstraße 21, Metzer Allee, St.-Helena-Straße (Euren), Niederstraße 140 (червона телефонна будка, цілодобово), Schammatdorf.', kw: 'книжки книги безплатно читати книги бесплатно читать' },
    { id: 'lerncafe', name: 'Lerncafé — безплатна практика німецької', addr: 'Am Weidengraben 31, 54296 Trier', mapq: 'treffpunkt am weidengraben Trier', web: 'https://www.integration-trier.de/angebote/11825.Offene-Lernangebote.html', hours: 'Ср 15:15–17:00 — уточніть', note: 'У «treffpunkt am weidengraben»: безплатно, без запису, маленькі групи з волонтерами. Інші відкриті заняття — на сайті.', kw: 'німецька мова курси безплатно немецкий язык курсы бесплатно' }
  );
  cheap.outro = 'Питна вода безплатно — біля фонтана Handwerkerbrunnen (Fahrstraße). Безплатний Wi-Fi у центрі — «SWT City-WLAN».';

  D.splice(at('shops'), 0,
    { id: 'church', n: 'Церкви та громади', sub: 'собори, православні парафії, синагога', ic: 'church', col: '',
      intro: 'Розклад служб змінюється — дивіться на дверях храму або на сайті парафії. Собори відкриті для всіх безплатно.',
      items: [
        { id: 'dom', name: 'Trierer Dom St. Peter — кафедральний собор', addr: 'Liebfrauenstraße 12, 54290 Trier', mapq: 'Trierer Dom', web: 'https://www.dominformation.de/', hours: 'Квіт–Жовт 6:30–18:00, Лист–Бер 6:30–17:30', tag: 'католицький', note: 'Найстаріший собор Німеччини, спадщина ЮНЕСКО. Тут зберігається Хітон Господній (Heiliger Rock). Вхід вільний.', kw: 'собор католики меса месса' },
        { id: 'liebfrauen', name: 'Liebfrauenkirche — церква Богородиці', addr: 'Liebfrauenstraße 2, 54290 Trier', phone: '0651 170790', web: 'https://liebfrauen-trier.de/', hours: 'Щодня 10–18', tag: 'католицька', note: 'Одна з перших готичних церков Німеччини, поруч із собором. Недільна служба об 11:30 — уточніть.', kw: 'католики меса месса' },
        { id: 'basilika', name: 'Konstantin-Basilika — євангелічна церква', addr: 'Konstantinplatz 10, 54290 Trier', phone: '0651 20900-91', hours: 'Квіт–Жовт: Пн–Сб 10–18, Нд 14–18. Узимку: Вт–Сб 10–12 і 14–16, Нд 14–16', tag: 'протестантська', note: 'Тронна зала імператора Костянтина (IV століття), зараз лютеранська церква. Вхід вільний.', kw: 'лютерани протестанти лютеране протестанты' },
        { id: 'gangolf', name: 'St. Gangolf — церква на ринку', addr: 'Hauptmarkt, 54290 Trier', mapq: 'St. Gangolf Trier', tag: 'католицька', note: 'Вхід через арку на Hauptmarkt. У неділю — тиха молитва з 9:00 до 17:45.', kw: 'католики' },
        { id: 'antonius', name: 'St. Antonius — польська громада', addr: 'Antoniusstraße, 54290 Trier', mapq: 'St. Antonius Trier', tag: 'католицька', note: 'Служба польської громади в неділю о 9:30 — уточніть.', kw: 'польська меса польская месса' },
        { id: 'rocor2', name: 'Православна парафія свв. Костянтина і Олени (РПЦЗ)', addr: 'Domänenstraße, 54296 Trier-Kürenz', phone: '0163 2586298', ru: 1, tag: 'православна', note: 'Розклад служб уточнюйте за телефоном.', kw: 'православна церква храм православная церковь храм' },
        { id: 'rokmp2', name: 'Православна парафія 40 мучеників Севастійських', addr: 'Arnulfstraße, 54295 Trier', mapq: 'Heiligkreuzer Kapelle Trier', web: 'https://rokmp.de/de/cities/trier/', ru: 1, tag: 'православна', note: 'Раз на місяць служба в Heiligkreuzer Kapelle; в інші неділі — у Беконді.', kw: 'православна церква храм православная церковь храм' },
        { id: 'jkg2', name: 'Синагога — Jüdische Kultusgemeinde Trier', addr: 'Kaiserstraße 25, 54290 Trier', phone: '0651 9945575', ru: 1, tag: 'юдейська', kw: 'синагога єврейська еврейская' },
        { id: 'ugkk', name: 'Українська греко-католицька громада (найближча)', addr: 'Kaiserslautern', mapq: 'St. Theresia Kaiserslautern', tag: 'греко-католицька', note: 'У Трірі власної громади не знайдено. Найближча — у Кайзерслаутерні (церква St. Theresia, 2-га і 4-та неділя місяця, 8:30) — уточніть перед поїздкою.', kw: 'українська церква угкц украинская церковь угкц' },
      ] },
    { id: 'sights', n: 'Визначні пам’ятки', sub: 'римські пам’ятки, музеї, ціни', ic: 'library', col: 'amber',
      intro: 'Трір — найстаріше місто Німеччини; 9 пам’яток належать до спадщини ЮНЕСКО. <b>Пенсіонерам — пільговий квиток</b> («ermäßigt») до римських пам’яток і Landesmuseum: покажіть пенсійне посвідчення або Bescheid. <b>AntikenCard</b>: 18 € — дві пам’ятки і Landesmuseum; 28 € — усі чотири і музей.',
      items: [
        { id: 'porta', name: 'Porta Nigra — Чорна брама', addr: 'Simeonstraße 60, 54290 Trier', web: 'https://www.trier-info.de/sehenswuerdigkeiten/porta-nigra', hours: 'Квіт–Вер 9–18, Бер і Жовт 9–17, Лист–Лют 9–16', tag: '6 € · пільговий 5 €', note: 'Римська міська брама II століття, символ Тріра. Ззовні — безплатно. Останній вхід за 30 хвилин до закриття.', kw: 'римська брама ворота юнеско римские ворота юнеско' },
        { id: 'kaiserthermen', name: 'Kaiserthermen — Імператорські терми', addr: 'Weberbach 41, 54290 Trier', hours: 'Як Porta Nigra', tag: '6 € · пільговий 5 €', note: 'Руїни величезних римських лазень із підземними ходами.', kw: 'римські терми юнеско римские термы юнеско' },
        { id: 'amphi', name: 'Amphitheater — римський амфітеатр', addr: 'Olewiger Straße, 54295 Trier', mapq: 'Amphitheater Trier', hours: 'Як Porta Nigra', tag: '6 € · пільговий 5 €', note: 'Арена на 18 000 глядачів, підвали під ареною.', kw: 'римський амфітеатр юнеско римский амфитеатр юнеско' },
        { id: 'viehmarkt-th', name: 'Thermen am Viehmarkt', addr: 'Viehmarktplatz, 54290 Trier', hours: 'Вт–Нд 11–17, у понеділок зачинено', tag: '6 € · пільговий 5 €', note: 'Розкопки римських лазень під скляним куполом.', kw: 'римські терми римские термы' },
        { id: 'barbara', name: 'Barbarathermen — терми Барбари', addr: 'Südallee 48, 54290 Trier', mapq: 'Barbarathermen Trier', hours: 'Квіт–Вер 10–18, Бер і Жовт 10–17, Лист–Лют 10–16', tag: 'безплатно', note: 'Руїни найбільших римських лазень на північ від Альп; огляд із містків.', kw: 'римські терми безплатно юнеско римские термы бесплатно юнеско' },
        { id: 'landesmuseum', name: 'Rheinisches Landesmuseum', addr: 'Weimarer Allee 1, 54290 Trier', web: 'https://www.zentrum-der-antike.de/', hours: 'Вт–Нд 10–17', tag: '10 € · пільговий 8 €', note: 'Головний археологічний музей: мозаїки, золотий скарб. З Ehrenamtskarte — знижка 50 %.', kw: 'музей римський римский' },
        { id: 'simeonstift', name: 'Stadtmuseum Simeonstift', addr: 'Simeonstraße 60, 54290 Trier', web: 'https://museum-trier.de/', hours: 'Вт–Нд 10–17', tag: '6 € · пільговий 4,50 €', note: 'Міський музей поруч із Porta Nigra. <b>У першу неділю місяця — 1 €</b>; із SolidarKarte — 3 €.', kw: 'музей місто город' },
        { id: 'marx', name: 'Karl-Marx-Haus', addr: 'Brückenstraße 10, 54290 Trier', web: 'https://www.fes.de/museum-karl-marx-haus', hours: 'Щодня 10–18 (13:00–13:30 вхід зачинено)', tag: '7 € · пільговий 5 €', note: 'Будинок, де народився Карл Маркс. Із SolidarKarte — безплатно. Є доступ для візків.', kw: 'маркс музей' },
        { id: 'museum-dom', name: 'Museum am Dom', addr: 'Platz der Menschenwürde 1, 54290 Trier', hours: 'Вт–Нд 10–17', tag: '5 € · пільговий 3 €', note: 'Церковне мистецтво, римські стельові розписи.', kw: 'музей собор' },
        { id: 'hauptmarkt', name: 'Hauptmarkt — головна ринкова площа', addr: 'Hauptmarkt, 54290 Trier', tag: 'безплатно', note: 'Серце старого міста: ринковий хрест 958 року, фонтан Петра, фахверкові будинки. Ринок Пн–Сб.', kw: 'площа центр прогулянка площадь центр прогулка' },
        { id: 'palast', name: 'Kurfürstliches Palais і Palastgarten', addr: 'Willy-Brandt-Platz 3, 54290 Trier', mapq: 'Palastgarten Trier', tag: 'безплатно', note: 'Палац у стилі рококо і парк із лавками між Базилікою та Імператорськими термами — гарне місце для прогулянки.', kw: 'парк палац прогулянка парк дворец прогулка' },
        { id: 'roemerbruecke', name: 'Römerbrücke — римський міст', addr: 'Römerbrücke, 54290 Trier', tag: 'безплатно', note: 'Найстаріший міст Німеччини: опори II століття досі тримають рух. Спадщина ЮНЕСКО.', kw: 'міст мозель мост мозель' },
        { id: 'igeler', name: 'Igeler Säule — Іґельська колона', addr: 'Trierer Straße, 54298 Igel', mapq: 'Igeler Säule', tag: 'безплатно', note: 'Римський надгробний пам’ятник заввишки 23 м (III століття), спадщина ЮНЕСКО. Стоїть просто біля головної вулиці Іґеля.', kw: 'іґель колона юнеско игель колонна юнеско' },
      ] }
  );

  window.CITY = { updated: 'листопад 2026', sections: [
    { n: 'Заходи і свята', ic: 'sparkles', html: `<div class="tbl-wrap"><table class="tbl"><tr><th>Коли</th><th>Що і де</th></tr>
      <tr><td class="nowrap">20.11 – 22.12.2026</td><td><b>Weihnachtsmarkt</b> — різдвяний ярмарок на Hauptmarkt і біля собору. Пн–Чт 11–20:30, Пт–Сб 11–22, Нд 11–20 (22.11 зачинено). Вхід вільний.</td></tr>
      <tr><td class="nowrap">21 і 28.11.2026</td><td><b>Блошиний ринок</b> у Messepark (In den Moselauen). Недільні ринки 2026: 29.11. Вхід вільний.</td></tr>
      <tr><td class="nowrap">29.11.2026</td><td><b>Verkaufsoffener Sonntag</b> — магазини відчинені в неділю, 13–18.</td></tr>
      <tr><td class="nowrap">8.02.2027</td><td><b>Rosenmontagszug</b> — карнавальна хода, початок об 11:11.</td></tr>
      <tr><td class="nowrap">9–18.04.2027</td><td><b>Heilig-Rock-Tage</b> — дні Святого Хітона в соборі: служби, концерти.</td></tr>
      <tr><td class="nowrap">25–27.06.2027</td><td><b>Altstadtfest</b> — свято старого міста, музика на площах. Безплатно.</td></tr>
      <tr><td class="nowrap">липень</td><td><b>Zurlaubener Heimatfest</b> — свято на набережній Мозеля з феєрверком. Безплатно; дату 2027 року уточніть.</td></tr>
      <tr><td class="nowrap">початок серпня</td><td><b>Olewiger Weinfest</b> — свято вина в районі Olewig; дату уточніть.</td></tr></table></div>
      <p><b>Щотижня:</b> ринок на Viehmarktplatz — вівторок і п’ятниця (влітку 7–14, узимку 8–14); постійний ринок на Hauptmarkt — Пн–Сб.</p>
      <p><b>Для літніх людей:</b> програма зустрічей, гуртків і екскурсій — у Seniorenbüro (Kochstraße 1a, тел. 0651 75566). Міська брошура «Offene Begegnungsangebote» є в ратуші.</p>
      <p><b>Афіша:</b> <a href="https://www.trier.de/leben-in-trier/kultur-freizeit/heute-in-trier" target="_blank" rel="noopener">trier.de — «Heute in Trier»</a> · <a href="https://www.trier-info.de/highlights" target="_blank" rel="noopener">trier-info.de</a></p>` },
    { n: 'Знижки і пільги в місті', ic: 'badge-euro', html: `<p><b>SolidarKarte Trier</b> (безплатна картка для отримувачів допомоги; взяти в Sozialamt). За даними міста:</p>
      <ul><li>Karl-Marx-Haus — безплатно; Museum am Dom — безплатно (обмежена кількість місць на рік);</li><li>Stadtmuseum Simeonstift і Schatzkammer бібліотеки — 3 €; Kunsthalle — 2 €;</li>
      <li>басейн «Das Bad» — 3,40 € замість 5,90 € за 3,5 години;</li><li>Theater Trier — знижка 50 %; Tufa — пільгова ціна;</li><li>курси VHS і Europäische Kunstakademie — знижка 20 %;</li>
      <li>Arena Trier — 2 квитки за ціною 1 на власні заходи;</li><li>екскурсії містом — на 1–2 € дешевше;</li><li>спортивні клуби — пільгові внески (ETuS 3 € на місяць та ін.).</li></ul>
      <p class="muted small">Сторінка міста без дати — ціни могли змінитися, уточнюйте в касі.</p>
      <p><b>Без картки:</b></p><ul><li>пільговий квиток для пенсіонерів до римських пам’яток (5 € замість 6 €) і Landesmuseum (8 € замість 10 €);</li>
      <li>Stadtmuseum — 1 € у першу неділю місяця;</li><li>безплатно завжди: собор, Liebfrauenkirche, Базиліка, Barbarathermen, парки;</li>
      <li>з посвідченням особи з інвалідністю — пільговий вхід майже всюди, зі знаком B супровідна особа безплатно.</li></ul>
      <p>Окремої «культурної каси» з безплатними квитками для малозабезпечених (Kulturloge) у Трірі немає.</p>` },
    { n: 'Проїзд: ціни на автобус і поїзд', ic: 'bus', html: `<p>Тариф VRT з 1 березня 2026 року. У межах міста Трір платять не вище за ступінь 2.</p>
      <div class="tbl-wrap"><table class="tbl"><tr><th>Квиток</th><th>Ступінь 1 (центр)</th><th>Ступінь 2 (усе місто)</th></tr>
      <tr><td>Разовий (EinzelTicket)</td><td class="num">2,60 €</td><td class="num">3,90 €</td></tr><tr><td>Разовий зі SparKarte</td><td class="num">2,00 €</td><td class="num">3,00 €</td></tr>
      <tr><td>На 4 поїздки</td><td class="num">7,80 €</td><td class="num">11,70 €</td></tr><tr><td>Денний на одного</td><td class="num">7,80 €</td><td class="num">10,10 €</td></tr>
      <tr><td>Денний груповий</td><td class="num">14,70 €</td><td class="num">16,90 €</td></tr></table></div>
      <ul><li><b>SparKarte</b> — 15 € на рік, разові квитки дешевші. Вигідна, якщо їздите кілька разів на місяць.</li>
      <li><b>Deutschlandticket</b> — 63 € на місяць (з 1.01.2027 — 66,80 €): усі автобуси та регіональні поїзди Німеччини. Вигідний приблизно від 17 поїздок містом на місяць.</li>
      <li>Місячний квиток VRT (MobilTicket) — 110,40 €: Deutschlandticket майже завжди вигідніший.</li>
      <li><b>Rheinland-Pfalz-Ticket</b> — 30 € на одного, +10 € за кожного наступного (до 5 осіб): увесь день по землі, Саару і <b>Люксембургу</b>.</li>
      <li>Далі від міста (разовий): ступінь 3 — 5,40 €, 4 — 6,60 €, 5 — 8,10 €, 6 — 10,00 €.</li>
      <li>Особливого квитка для пенсіонерів або соціального квитка у VRT немає.</li>
      <li>Із січня 2027 року ціни зростуть приблизно на 3 % (разовий у центрі — 2,70 €).</li>
      <li><b>З посвідченням особи з інвалідністю</b> (знаки G, aG, H, Bl, Gl) — проїзна марка Wertmarke: безплатний проїзд автобусами та регіональними поїздами по всій Німеччині. Запитайте в Landesamt für Soziales (0651 1447-0); отримувачам допомоги марку зазвичай дають безплатно.</li></ul>
      <p><b>Де купити:</b> у водія, у застосунку «VRT» або «DB Navigator», у SWT Stadtbus-Center (Ostallee 7–13, тел. 0651 717-273).</p>` },
    { n: 'Як дістатися: маршрути', ic: 'navigation', html: `<p>З 1 грудня 2026 року в Трірі новий розклад автобусів і частина номерів ліній змінюється, тому номерів тут не наводимо. Надійніше так:</p>
      <ol><li>Відкрийте місце в <b>Довіднику</b> і натисніть <b>«Карта»</b> → «Маршрут» → значок автобуса. Google Maps покаже номер автобуса, зупинку і час.</li>
      <li>Або застосунок <b>«VRT»</b> / <b>«DB Navigator»</b>: введіть «Von» (звідки) і «Nach» (куди).</li>
      <li>Або зателефонуйте до SWT: <b>0651 717-273</b>.</li></ol>
      <p><b>Головні пересадкові зупинки:</b> Hauptbahnhof (вокзал) і Porta Nigra — через них іде більшість ліній.</p>
      <p><b>Корисні зупинки:</b> лікарня Mutterhaus — «Feldstraße/Mutterhaus»; ратуша і Sozialamt — поруч із Viehmarktplatz; Ausländerbehörde (Thyrsusstraße) і Brüderkrankenhaus — у північній частині міста, від Porta Nigra можна дійти пішки за 10–20 хвилин.</p>
      <p><b>До Люксембургу:</b> поїзд від Hauptbahnhof через Igel і Wasserbillig; автобус <b>303</b> Trier – Luxembourg-Kirchberg. Докладніше — у розділі «Люксембург».</p>
      <p>Як запитати водія: <span class="de">«Fahren Sie zum Hauptbahnhof?»</span> — «Ви їдете до вокзалу?»</p>` },
  ] };
})();
