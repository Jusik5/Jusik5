/* Город и досуг: бесплатные вещи и еда, церкви, достопримечательности (в справочник) + мероприятия, скидки, проезд.
   Проверено 19.11.2026; пометка «уточните» — сведения только из вторичных источников. */
(function () {
  const D = window.DIRECTORY.cats, at = id => D.findIndex(c => c.id === id);
  const cheap = D[at('cheap')];
  cheap.n = 'Бесплатно и недорого'; cheap.sub = 'еда, одежда, мебель, ремонт, книги';
  cheap.intro = 'Лайфхаки: вещи даром — в <b>Umsonstladen</b> и в разделе «Zu verschenken» на kleinanzeigen.de (выберите Trier); еду, которую не продали, оставляют в шкафах <b>foodsharing</b>; сломанную технику бесплатно чинят в <b>Repair Café</b>.';
  cheap.items.push(
    { id: 'sozialkueche', name: 'Sozialküche St. Vinzenz — бесплатный горячий обед', addr: 'Nordallee 1, 54292 Trier', mapq: 'Brüderkrankenhaus Trier', phone: '0651 208-2240', web: 'https://www.brueder.info/de/wir-helfen/sozialkueche-st.-vinzenz-trier/', hours: 'Ежедневно, выдача около 10:15–11:00 — уточните по телефону', note: 'Столовая монахов при Brüderkrankenhaus: бесплатный обед каждый день, более 100 порций. Желательно иметь талон на питание от Caritas (Essensgutschein).', kw: 'бесплатная еда обед столовая суп' },
    { id: 'umsonst', name: 'Umsonstladen Trier — вещи даром', addr: 'Dasbachstraße 15a, 54292 Trier', phone: '0651 2006602', web: 'https://www.umsonstladen-trier.de/', hours: 'Пн–Пт 9:30–15:00', note: 'Одежда, посуда, книги, мелкая техника — бесплатно, для всех. За мебель возможен небольшой сбор. Сюда же можно отдать ненужное.', kw: 'бесплатно вещи одежда мебель даром' },
    { id: 'nothilfe', name: 'Trierer Nothilfe — магазин для нуждающихся', addr: 'Thebäerstraße 24, 54292 Trier', phone: '0651 27755', web: 'https://trierer-nothilfe.de/', hours: 'Пн–Пт 10–17, Сб 10–13', note: 'Одежда, мебель, электроприборы, хозтовары очень дёшево.', kw: 'мебель техника дёшево секонд' },
    { id: 'repair', name: 'Repair Café Trier — бесплатный ремонт', addr: 'Rindertanzstraße 4, 54290 Trier', mapq: 'Mergener Hof Trier', phone: '0651 9917753', web: 'http://repaircafe-trier.de/', hours: 'Последняя суббота месяца, 11–15 (приём до 14:30)', note: 'Волонтёры помогают починить чайник, лампу, одежду, велосипед. В молодёжном центре Mergener Hof. Лучше записаться за неделю: repaircafe@la21-trier.de.', kw: 'ремонт починить техника' },
    { id: 'fairteiler', name: 'Foodsharing — шкафы с бесплатной едой', addr: 'Viehmarktplatz, 54290 Trier', web: 'https://foodsharing.de/region/trier', note: '«Fairteiler» — общественные полки и холодильники: можно взять продукты бесплатно и без документов. Точки: у Viehmarkt, в Mariahof, в Trier-Nord (Franz-Georg-Straße 36). Точные места — на сайте.', kw: 'бесплатная еда продукты' },
    { id: 'tafel-konz', name: 'Tafel Konz — продукты', addr: 'Roscheider Straße 2, 54329 Konz', phone: '06501 4397', web: 'https://www.pfarrei-konz.de/orte-von-kirche/tafel-konz/', hours: 'Среда, примерно с 9:00 до 11:00 — уточните', note: '1 € с семьи. За магазином Lidl (новый адрес с 2026 года).', kw: 'бесплатные продукты конц тафель' },
    { id: 'tafel-herm', name: 'Tafel Hermeskeil — продукты', addr: 'Hirtenweg 1, 54411 Hermeskeil', phone: '06503 9817522', hours: 'Чт 11:00–12:30', note: 'Нужно подтверждение дохода; сейчас только для жителей Verbandsgemeinde Hermeskeil.', kw: 'бесплатные продукты тафель хермескайль' },
    { id: 'bahnhofsmission', name: 'Bahnhofsmission — помощь на вокзале', addr: 'Bahnhofsplatz 1, 54292 Trier', phone: '0651 48875', web: 'https://www.caritas-region-trier.de/', note: 'В здании вокзала: чашка чая, отдых, совет, помощь при посадке пожилым и людям с инвалидностью. По понедельникам закрыто — часы уточните.', kw: 'вокзал помощь чай' },
    { id: 'buecher', name: 'Книжные шкафы — книги бесплатно', addr: 'Wechselstraße 4-6, 54290 Trier', mapq: 'Tufa Trier', note: 'Берите и приносите книги свободно. Шкафы: Tufa (Wechselstraße 4–6), Eberhardstraße 48, Hauptfriedhof (вход Hospitalsmühle), Rotbachstraße 21, Metzer Allee, St.-Helena-Straße (Euren), Niederstraße 140 (красная телефонная будка, круглосуточно), Schammatdorf.', kw: 'книги бесплатно читать' },
    { id: 'lerncafe', name: 'Lerncafé — бесплатная практика немецкого', addr: 'Am Weidengraben 31, 54296 Trier', mapq: 'treffpunkt am weidengraben Trier', web: 'https://www.integration-trier.de/angebote/11825.Offene-Lernangebote.html', hours: 'Ср 15:15–17:00 — уточните', note: 'В «treffpunkt am weidengraben»: бесплатно, без записи, маленькие группы с волонтёрами. Другие открытые занятия — на сайте.', kw: 'немецкий язык курсы бесплатно' }
  );
  cheap.outro = 'Питьевая вода бесплатно — у фонтана Handwerkerbrunnen (Fahrstraße). Бесплатный Wi-Fi в центре — «SWT City-WLAN».';

  D.splice(at('shops'), 0,
    { id: 'church', n: 'Церкви и общины', sub: 'соборы, православные приходы, синагога', ic: 'church', col: '',
      intro: 'Расписание служб меняется — смотрите на двери храма или на сайте прихода. Соборы открыты для всех бесплатно.',
      items: [
        { id: 'dom', name: 'Trierer Dom St. Peter — кафедральный собор', addr: 'Liebfrauenstraße 12, 54290 Trier', mapq: 'Trierer Dom', web: 'https://www.dominformation.de/', hours: 'Апр–Окт 6:30–18:00, Ноя–Мар 6:30–17:30', tag: 'католический', note: 'Старейший собор Германии, наследие ЮНЕСКО. Здесь хранится Хитон Господень (Heiliger Rock). Вход свободный.', kw: 'собор католики месса' },
        { id: 'liebfrauen', name: 'Liebfrauenkirche — церковь Богоматери', addr: 'Liebfrauenstraße 2, 54290 Trier', phone: '0651 170790', web: 'https://liebfrauen-trier.de/', hours: 'Ежедневно 10–18', tag: 'католическая', note: 'Одна из первых готических церквей Германии, рядом с собором. Воскресная служба в 11:30 — уточните.', kw: 'католики месса' },
        { id: 'basilika', name: 'Konstantin-Basilika — евангелическая церковь', addr: 'Konstantinplatz 10, 54290 Trier', phone: '0651 20900-91', hours: 'Апр–Окт: Пн–Сб 10–18, Вс 14–18. Зимой: Вт–Сб 10–12 и 14–16, Вс 14–16', tag: 'протестантская', note: 'Тронный зал императора Константина (IV век), сейчас лютеранская церковь. Вход свободный.', kw: 'лютеране протестанты' },
        { id: 'gangolf', name: 'St. Gangolf — церковь на рынке', addr: 'Hauptmarkt, 54290 Trier', mapq: 'St. Gangolf Trier', tag: 'католическая', note: 'Вход через арку на Hauptmarkt. По воскресеньям — тихая молитва с 9:00 до 17:45.', kw: 'католики' },
        { id: 'antonius', name: 'St. Antonius — польская община', addr: 'Antoniusstraße, 54290 Trier', mapq: 'St. Antonius Trier', tag: 'католическая', note: 'Служба польской общины по воскресеньям в 9:30 — уточните.', kw: 'польская месса' },
        { id: 'rocor2', name: 'Православный приход свв. Константина и Елены (РПЦЗ)', addr: 'Domänenstraße, 54296 Trier-Kürenz', phone: '0163 2586298', ru: 1, tag: 'православная', note: 'Расписание служб уточняйте по телефону.', kw: 'православная церковь храм' },
        { id: 'rokmp2', name: 'Православный приход 40 мучеников Севастийских', addr: 'Arnulfstraße, 54295 Trier', mapq: 'Heiligkreuzer Kapelle Trier', web: 'https://rokmp.de/de/cities/trier/', ru: 1, tag: 'православная', note: 'Раз в месяц служба в Heiligkreuzer Kapelle; остальные воскресенья — в Беконде.', kw: 'православная церковь храм' },
        { id: 'jkg2', name: 'Синагога — Jüdische Kultusgemeinde Trier', addr: 'Kaiserstraße 25, 54290 Trier', phone: '0651 9945575', ru: 1, tag: 'иудейская', kw: 'синагога еврейская' },
        { id: 'ugkk', name: 'Украинская греко-католическая община (ближайшая)', addr: 'Kaiserslautern', mapq: 'St. Theresia Kaiserslautern', tag: 'греко-католическая', note: 'В Трире своей общины не найдено. Ближайшая — в Кайзерслаутерне (церковь St. Theresia, 2-е и 4-е воскресенье месяца, 8:30) — уточните перед поездкой.', kw: 'украинская церковь угкц' },
      ] },
    { id: 'sights', n: 'Достопримечательности', sub: 'римские памятники, музеи, цены', ic: 'library', col: 'amber',
      intro: 'Трир — старейший город Германии; 9 памятников входят в наследие ЮНЕСКО. <b>Пенсионерам — льготный билет</b> («ermäßigt») в римские памятники и Landesmuseum: покажите пенсионное удостоверение или Bescheid. <b>AntikenCard</b>: 18 € — два памятника и Landesmuseum; 28 € — все четыре и музей.',
      items: [
        { id: 'porta', name: 'Porta Nigra — Чёрные ворота', addr: 'Simeonstraße 60, 54290 Trier', web: 'https://www.trier-info.de/sehenswuerdigkeiten/porta-nigra', hours: 'Апр–Сен 9–18, Мар и Окт 9–17, Ноя–Фев 9–16', tag: '6 € · льготный 5 €', note: 'Римские городские ворота II века, символ Трира. Снаружи — бесплатно. Последний вход за 30 минут до закрытия.', kw: 'римские ворота юнеско' },
        { id: 'kaiserthermen', name: 'Kaiserthermen — Императорские термы', addr: 'Weberbach 41, 54290 Trier', hours: 'Как Porta Nigra', tag: '6 € · льготный 5 €', note: 'Руины огромных римских бань с подземными ходами.', kw: 'римские термы юнеско' },
        { id: 'amphi', name: 'Amphitheater — римский амфитеатр', addr: 'Olewiger Straße, 54295 Trier', mapq: 'Amphitheater Trier', hours: 'Как Porta Nigra', tag: '6 € · льготный 5 €', note: 'Арена на 18 000 зрителей, подвалы под ареной.', kw: 'римский амфитеатр юнеско' },
        { id: 'viehmarkt-th', name: 'Thermen am Viehmarkt', addr: 'Viehmarktplatz, 54290 Trier', hours: 'Вт–Вс 11–17, понедельник закрыто', tag: '6 € · льготный 5 €', note: 'Раскопки римских бань под стеклянным куполом.', kw: 'римские термы' },
        { id: 'barbara', name: 'Barbarathermen — термы Барбары', addr: 'Südallee 48, 54290 Trier', mapq: 'Barbarathermen Trier', hours: 'Апр–Сен 10–18, Мар и Окт 10–17, Ноя–Фев 10–16', tag: 'бесплатно', note: 'Руины крупнейших римских бань к северу от Альп; осмотр с мостков.', kw: 'римские термы бесплатно юнеско' },
        { id: 'landesmuseum', name: 'Rheinisches Landesmuseum', addr: 'Weimarer Allee 1, 54290 Trier', web: 'https://www.zentrum-der-antike.de/', hours: 'Вт–Вс 10–17', tag: '10 € · льготный 8 €', note: 'Главный археологический музей: мозаики, золотой клад. С Ehrenamtskarte — скидка 50 %.', kw: 'музей римский' },
        { id: 'simeonstift', name: 'Stadtmuseum Simeonstift', addr: 'Simeonstraße 60, 54290 Trier', web: 'https://museum-trier.de/', hours: 'Вт–Вс 10–17', tag: '6 € · льготный 4,50 €', note: 'Городской музей рядом с Porta Nigra. <b>В первое воскресенье месяца — 1 €</b>; с SolidarKarte — 3 €.', kw: 'музей город' },
        { id: 'marx', name: 'Karl-Marx-Haus', addr: 'Brückenstraße 10, 54290 Trier', web: 'https://www.fes.de/museum-karl-marx-haus', hours: 'Ежедневно 10–18 (13:00–13:30 вход закрыт)', tag: '7 € · льготный 5 €', note: 'Дом, где родился Карл Маркс. С SolidarKarte — бесплатно. Есть доступ для колясок.', kw: 'маркс музей' },
        { id: 'museum-dom', name: 'Museum am Dom', addr: 'Platz der Menschenwürde 1, 54290 Trier', hours: 'Вт–Вс 10–17', tag: '5 € · льготный 3 €', note: 'Церковное искусство, римские потолочные росписи.', kw: 'музей собор' },
        { id: 'hauptmarkt', name: 'Hauptmarkt — главная рыночная площадь', addr: 'Hauptmarkt, 54290 Trier', tag: 'бесплатно', note: 'Сердце старого города: рыночный крест 958 года, фонтан Петра, фахверковые дома. Рынок Пн–Сб.', kw: 'площадь центр прогулка' },
        { id: 'palast', name: 'Kurfürstliches Palais и Palastgarten', addr: 'Willy-Brandt-Platz 3, 54290 Trier', mapq: 'Palastgarten Trier', tag: 'бесплатно', note: 'Дворец в стиле рококо и парк со скамейками между Базиликой и Императорскими термами — хорошее место для прогулки.', kw: 'парк дворец прогулка' },
        { id: 'roemerbruecke', name: 'Römerbrücke — римский мост', addr: 'Römerbrücke, 54290 Trier', tag: 'бесплатно', note: 'Старейший мост Германии: опоры II века до сих пор держат движение. Наследие ЮНЕСКО.', kw: 'мост мозель' },
        { id: 'igeler', name: 'Igeler Säule — Игельская колонна', addr: 'Trierer Straße, 54298 Igel', mapq: 'Igeler Säule', tag: 'бесплатно', note: 'Римский надгробный памятник высотой 23 м (III век), наследие ЮНЕСКО. Стоит прямо у главной улицы Игеля.', kw: 'игель колонна юнеско' },
      ] }
  );

  window.CITY = { updated: 'ноябрь 2026', sections: [
    { n: 'Мероприятия и праздники', ic: 'sparkles', html: `<div class="tbl-wrap"><table class="tbl"><tr><th>Когда</th><th>Что и где</th></tr>
      <tr><td class="nowrap">20.11 – 22.12.2026</td><td><b>Weihnachtsmarkt</b> — рождественский рынок на Hauptmarkt и у собора. Пн–Чт 11–20:30, Пт–Сб 11–22, Вс 11–20 (22.11 закрыт). Вход свободный.</td></tr>
      <tr><td class="nowrap">21 и 28.11.2026</td><td><b>Блошиный рынок</b> в Messepark (In den Moselauen). Воскресные рынки 2026: 29.11. Вход свободный.</td></tr>
      <tr><td class="nowrap">29.11.2026</td><td><b>Verkaufsoffener Sonntag</b> — магазины открыты в воскресенье, 13–18.</td></tr>
      <tr><td class="nowrap">8.02.2027</td><td><b>Rosenmontagszug</b> — карнавальное шествие, начало в 11:11.</td></tr>
      <tr><td class="nowrap">9–18.04.2027</td><td><b>Heilig-Rock-Tage</b> — дни Святого Хитона в соборе: службы, концерты.</td></tr>
      <tr><td class="nowrap">25–27.06.2027</td><td><b>Altstadtfest</b> — праздник старого города, музыка на площадях. Бесплатно.</td></tr>
      <tr><td class="nowrap">июль</td><td><b>Zurlaubener Heimatfest</b> — праздник на набережной Мозеля с фейерверком. Бесплатно; дату 2027 года уточните.</td></tr>
      <tr><td class="nowrap">начало августа</td><td><b>Olewiger Weinfest</b> — праздник вина в районе Olewig; дату уточните.</td></tr></table></div>
      <p><b>Каждую неделю:</b> рынок на Viehmarktplatz — вторник и пятница (летом 7–14, зимой 8–14); постоянный рынок на Hauptmarkt — Пн–Сб.</p>
      <p><b>Для пожилых:</b> программа встреч, кружков и экскурсий — в Seniorenbüro (Kochstraße 1a, тел. 0651 75566). Городская брошюра «Offene Begegnungsangebote» есть в ратуше.</p>
      <p><b>Афиша:</b> <a href="https://www.trier.de/leben-in-trier/kultur-freizeit/heute-in-trier" target="_blank" rel="noopener">trier.de — «Heute in Trier»</a> · <a href="https://www.trier-info.de/highlights" target="_blank" rel="noopener">trier-info.de</a></p>` },
    { n: 'Скидки и льготы в городе', ic: 'badge-euro', html: `<p><b>SolidarKarte Trier</b> (бесплатная карта для получателей пособий; взять в Sozialamt). По данным города:</p>
      <ul><li>Karl-Marx-Haus — бесплатно; Museum am Dom — бесплатно (ограниченное число мест в год);</li><li>Stadtmuseum Simeonstift и Schatzkammer библиотеки — 3 €; Kunsthalle — 2 €;</li>
      <li>бассейн «Das Bad» — 3,40 € вместо 5,90 € за 3,5 часа;</li><li>Theater Trier — скидка 50 %; Tufa — льготная цена;</li><li>курсы VHS и Europäische Kunstakademie — скидка 20 %;</li>
      <li>Arena Trier — 2 билета по цене 1 на собственные мероприятия;</li><li>экскурсии по городу — на 1–2 € дешевле;</li><li>спортивные клубы — льготные взносы (ETuS 3 € в месяц и др.).</li></ul>
      <p class="muted small">Страница города без даты — цены могли измениться, уточняйте в кассе.</p>
      <p><b>Без карты:</b></p><ul><li>льготный билет для пенсионеров в римские памятники (5 € вместо 6 €) и Landesmuseum (8 € вместо 10 €);</li>
      <li>Stadtmuseum — 1 € в первое воскресенье месяца;</li><li>бесплатно всегда: собор, Liebfrauenkirche, Базилика, Barbarathermen, парки;</li>
      <li>с удостоверением инвалида — льготный вход почти везде, со знаком B сопровождающий бесплатно.</li></ul>
      <p>Отдельной «культурной кассы» с бесплатными билетами для малоимущих (Kulturloge) в Трире нет.</p>` },
    { n: 'Проезд: цены на автобус и поезд', ic: 'bus', html: `<p>Тариф VRT с 1 марта 2026 года. В черте города Трир платят не выше ступени 2.</p>
      <div class="tbl-wrap"><table class="tbl"><tr><th>Билет</th><th>Ступень 1 (центр)</th><th>Ступень 2 (весь город)</th></tr>
      <tr><td>Разовый (EinzelTicket)</td><td class="num">2,60 €</td><td class="num">3,90 €</td></tr><tr><td>Разовый со SparKarte</td><td class="num">2,00 €</td><td class="num">3,00 €</td></tr>
      <tr><td>На 4 поездки</td><td class="num">7,80 €</td><td class="num">11,70 €</td></tr><tr><td>Дневной на одного</td><td class="num">7,80 €</td><td class="num">10,10 €</td></tr>
      <tr><td>Дневной групповой</td><td class="num">14,70 €</td><td class="num">16,90 €</td></tr></table></div>
      <ul><li><b>SparKarte</b> — 15 € в год, разовые билеты дешевле. Выгодна, если ездите несколько раз в месяц.</li>
      <li><b>Deutschlandticket</b> — 63 € в месяц (с 1.01.2027 — 66,80 €): все автобусы и региональные поезда Германии. Выгоден примерно от 17 поездок по городу в месяц.</li>
      <li>Месячный билет VRT (MobilTicket) — 110,40 €: Deutschlandticket почти всегда выгоднее.</li>
      <li><b>Rheinland-Pfalz-Ticket</b> — 30 € на одного, +10 € за каждого следующего (до 5 человек): весь день по земле, Саару и <b>Люксембургу</b>.</li>
      <li>Дальше от города (разовый): ступень 3 — 5,40 €, 4 — 6,60 €, 5 — 8,10 €, 6 — 10,00 €.</li>
      <li>Особого билета для пенсионеров или социального билета в VRT нет.</li>
      <li>С января 2027 года цены вырастут примерно на 3 % (разовый в центре — 2,70 €).</li>
      <li><b>С удостоверением инвалида</b> (знаки G, aG, H, Bl, Gl) — проездная марка Wertmarke: бесплатный проезд на автобусах и региональных поездах по всей Германии. Спросите в Landesamt für Soziales (0651 1447-0); получателям пособий марку обычно дают бесплатно.</li></ul>
      <p><b>Где купить:</b> у водителя, в приложении «VRT» или «DB Navigator», в SWT Stadtbus-Center (Ostallee 7–13, тел. 0651 717-273).</p>` },
    { n: 'Как добраться: маршруты', ic: 'navigation', html: `<p>С 1 декабря 2026 года в Трире новое расписание автобусов и часть номеров линий меняется, поэтому номера здесь не приводим. Надёжнее так:</p>
      <ol><li>Откройте место в <b>Справочнике</b> и нажмите <b>«Карта»</b> → «Маршрут» → значок автобуса. Google Maps покажет номер автобуса, остановку и время.</li>
      <li>Или приложение <b>«VRT»</b> / <b>«DB Navigator»</b>: введите «Von» (откуда) и «Nach» (куда).</li>
      <li>Или позвоните в SWT: <b>0651 717-273</b>.</li></ol>
      <p><b>Главные пересадочные остановки:</b> Hauptbahnhof (вокзал) и Porta Nigra — через них идёт большинство линий.</p>
      <p><b>Полезные остановки:</b> больница Mutterhaus — «Feldstraße/Mutterhaus»; ратуша и Sozialamt — рядом с Viehmarktplatz; Ausländerbehörde (Thyrsusstraße) и Brüderkrankenhaus — в северной части города, от Porta Nigra можно дойти пешком за 10–20 минут.</p>
      <p><b>В Люксембург:</b> поезд от Hauptbahnhof через Igel и Wasserbillig; автобус <b>303</b> Trier – Luxembourg-Kirchberg. Подробнее — в разделе «Люксембург».</p>
      <p>Как спросить водителя: <span class="de">«Fahren Sie zum Hauptbahnhof?»</span> — «Вы едете до вокзала?»</p>` },
  ] };
})();
