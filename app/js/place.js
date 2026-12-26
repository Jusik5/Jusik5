/* Город пользователя. Для Трира всё остаётся как есть. Для другого города:
   адреса и телефоны берутся из пакета города (js/places/<город>.js) и земли (js/places/lands.js),
   а всё, что относится только к Триру, убирается из советов и инструкций.
   Файл общий для обоих языков: тексты выбираются по window.LANG. */
(function () {
  const W = window, UK = W.LANG === 'uk', L = (ru, uk) => UK ? uk : ru;
  const IDX = W.PLACES || { lands: {}, cities: [] };
  const city = IDX.cities.find(c => c.id === W.PLACE_ID) || IDX.cities.find(c => c.id === 'trier') || { id: 'trier', land: 'rp', de: 'Trier', ru: 'Трир', ruIn: 'в Трире', ruOf: 'Трира', uk: 'Трір', ukIn: 'у Трірі', ukOf: 'Тріра', plz: '54290' };
  const land = IDX.lands[city.land] || {};
  let town = ''; try { town = (localStorage.getItem('opora.town') || '').trim(); } catch (e) { }
  const P = W.PLACE = {
    id: city.id, trier: city.id === 'trier', land: city.land, de: city.de, plz: city.plz, town,
    name: L(city.ru, city.uk), in: L(city.ruIn, city.ukIn), of: L(city.ruOf, city.ukOf),
    landName: L(land.ru, land.uk) || '', landIn: L(land.ruIn, land.ukIn) || '', landDe: land.de || '',
    hide: [],
  };
  /* В письмах: город отправителя (свой посёлок, если указан) */
  P.ort = town || city.de;
  if (P.trier) return;
  /* с обновлением приложения появились (или исчезли) данные этого города — перезагрузиться один раз */
  try {
    const want = city.pack ? '1' : '';
    if ((localStorage.getItem('opora.placePack') || '') !== want) { localStorage.setItem('opora.placePack', want); if ((localStorage.getItem('opora.placePack') || '') === want) { location.reload(); return; } }
  } catch (e) { }

  const pack = W.CITY_PACK && W.CITY_PACK.id === city.id ? W.CITY_PACK : null;
  const lp = (W.LAND_PACKS || {})[city.land] || null;
  const T = (o, f) => o ? (UK ? (o[f + '_uk'] || o[f + '_ru']) : (o[f + '_ru'] || o[f + '_uk'])) || '' : '';
  P.pack = pack; P.landPack = lp;
  P.hide = ['lux', 'city', 'dir/kur', 'dir/sto'];

  /* ---------- 1. Тексты: убрать местное для Трира, остальное переписать на свой город ---------- */
  const STRONG = /Eurener|Trier[-–]|Trierer|Trier-Land|\d{5} Trier|trier\.de|-trier|trier-|Трир[а-я]*[-–]|Трір[а-яіїє]*[-–]|Luxemb|Люксембург|Wasserbillig|\bIgel\b|\bKonz\b|Конц|Saarburg|Саарбург|Schweich|Hermeskeil|Ruwer|Mutterhaus|Brüderkrankenhaus|Barmherzigen Brüder|\bSWT\b|trilan|Ehrang|Tarforst|Pfalzel|Viehmarkt|Hauptmarkt|Porta Nigra|A\.R\.T\.|Rheinland-Pfalz|Рейнланд-Пфальц|\bRLP\b|rlp\.de|\b0651\b|\b06131\b|\b0651[-\s\d]|01805 065100|Mosel|Мозел|Eifel|Айфел|Bitburg|Wittlich|SolidarKarte|Solidarkarte|\bVRT\b|SparKarte|Speyer|Шпайер|Mainz|Майнц|Saarbr|Bernkastel|Hunsrück|Хунсрюк|gbt\b|WOGEBE|GEWOGE|\bbvt\b|Aachener Siedlungs|Kürenz|Heiligkreuz|Mariahof|Zewen|Feyen|Olewig|Euren|Biewer|Quint/;
  const ruLoc = city.ruIn.replace(/^(во|в|у)\s+/, ''), ukLoc = city.ukIn.replace(/^(у|в)\s+/, '');
  const WEAK = [
    [/в Трире и (его )?окрестностях/g, city.ruIn], [/в Трире и районе/g, city.ruIn], [/в Трире/g, city.ruIn], [/во? Трире/g, city.ruIn], [/Трире/g, ruLoc],
    [/Трира/g, city.ruOf], [/Триру/g, city.ru], [/Триром/g, city.ru], [/Трир/g, city.ru],
    [/[ув] Трірі та околицях/g, city.ukIn], [/[ув] Трірі/g, city.ukIn], [/Трірі/g, ukLoc], [/Тріра/g, city.ukOf], [/Трірові|Тріру/g, city.uk], [/Тріром/g, city.uk], [/Трір/g, city.uk],
    [/Trier/g, city.de],
  ];
  const weak = s => WEAK.reduce((a, [re, to]) => a.replace(re, to), s);
  const dropTags = (s, tag) => s.replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, 'g'), m => STRONG.test(m) ? '' : m);
  /** Строка: null — если она про Трир и не может быть переписана; иначе текст для своего города. */
  function fix(s) {
    if (typeof s !== 'string' || !s) return s;
    if (/<(li|p|tr)\b/.test(s)) { s = dropTags(dropTags(dropTags(s, 'li'), 'p'), 'tr').replace(/<(ul|ol)[^>]*>\s*<\/\1>/g, '').replace(/<table[^>]*>\s*(<tbody>)?\s*(<\/tbody>)?\s*<\/table>/g, ''); }
    if (STRONG.test(s)) {
      /* длинный текст: убрать только предложения про Трир */
      if (s.length > 160 && !/<(li|tr)\b/.test(s)) { const parts = s.split(/(?<=[.!?])\s+/), keep = parts.filter(x => !STRONG.test(x)); if (keep.length && keep.length >= parts.length / 2) return weak(keep.join(' ')); }
      return null;
    }
    return weak(s);
  }
  /** Обойти данные: объекты и строки про Трир убрать, остальные переписать. top — не удалять сам объект. */
  function clean(x, top) {
    if (typeof x === 'string') { const r = fix(x); return r == null ? (top ? '' : null) : r; }
    if (Array.isArray(x)) { const out = []; for (const v of x) { const r = clean(v); if (r != null && !(Array.isArray(v) && v.length && Array.isArray(r) && !r.length)) out.push(r); } return out; }
    if (x && typeof x === 'object') {
      const out = {};
      for (const k of Object.keys(x)) {
        const v = x[k];
        if (typeof v === 'string') {
          const r = /^(id|ic|col|to|key|type|kind|go|img|pic|icon|date)$/.test(k) ? v : fix(v);
          if (r == null) { if (top || /^(sub|note|hint|more|tip|outro|intro|src)$/.test(k)) { out[k] = ''; continue; } return null; }
          out[k] = r;
        } else if (v && typeof v === 'object') {
          const r = clean(v, false);
          if (r == null || (Array.isArray(v) && v.length && !r.length)) { if (top) { out[k] = Array.isArray(v) ? [] : {}; continue; } return null; }
          out[k] = r;
        } else out[k] = v;
      }
      return out;
    }
    return x;
  }
  ['GUIDES', 'PROCEDURES', 'TELECOM', 'BENEFITS', 'TIPS', 'SAVE', 'HOUSING', 'NEWS', 'P24', 'POST', 'JOBS', 'AUTO', 'KUR', 'CLUBS', 'FORM_GUIDES', 'DOC_MORE', 'EMERGENCY', 'SOS_SAY', 'PHARM', 'LETTER_RULES', 'DOC_OPTS']
    .forEach(k => { if (W[k] != null) W[k] = clean(W[k], true); });
  /* Разговорник, слова и письма: только переписать название города */
  const weakDeep = x => typeof x === 'string' ? weak(x) : Array.isArray(x) ? x.map(weakDeep) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, weakDeep(v)])) : x;
  /* пояснения к письмам: предложения с адресами Трира убрать, а не переписывать на чужой город */
  (W.TEMPLATES || []).forEach(t => ['ru', 'tip'].forEach(k => { if (t[k]) t[k] = fix(t[k]) || ''; }));
  ['PHRASES', 'GLOSSARY', 'TEMPLATES', 'DOC_GROUPS', 'FORM_FIELDS', 'DOC_TR'].forEach(k => { if (W[k] != null) W[k] = weakDeep(W[k]); });

  /* ---------- 2. Справочник ---------- */
  const old = (W.DIRECTORY || { cats: [] }).cats, oc = id => old.find(c => c.id === id) || {};
  const oItem = id => { for (const c of old) { const p = c.items.find(x => x.id === id); if (p) return p; } return null; };
  const NATIONAL = { med: ['augen-not', 'apo-not'], ru: ['doweria', 'dolm-reg'], auto: ['adac-panne', 'zentralruf'], daily: ['sperr', 'beitrag'] };
  const CATS = [
    ['med', 'Больницы и врачи', 'Лікарні та лікарі', 'больницы, дежурные врачи', 'лікарні, чергові лікарі', 'hospital', 'red'],
    ['rudoc', 'Русскоговорящие врачи', 'Російськомовні лікарі', 'терапевты, стоматологи, специалисты', 'терапевти, стоматологи, спеціалісти', 'stethoscope', 'green'],
    ['ru', 'По-русски и по-украински', 'Російською та українською', 'общества, магазины, переводчики, храмы', 'товариства, магазини, перекладачі, храми', 'users', 'green'],
    ['amt', 'Ведомства', 'Відомства', 'Sozialamt, Ausländerbehörde, Bürgeramt', 'Sozialamt, Ausländerbehörde, Bürgeramt', 'landmark', ''],
    ['police', 'Полиция', 'Поліція', 'участки, заявление о краже', 'відділки, заява про крадіжку', 'shield', ''],
    ['help', 'Помощь и консультации', 'Допомога і консультації', 'мигрантам, по уходу, долгам, жилью', 'мігрантам, щодо догляду, боргів, житла', 'hand-heart', 'amber'],
    ['wohnen', 'Жильё', 'Житло', 'жилищные фирмы, WBS, помощь', 'житлові компанії, WBS, допомога', 'house', 'amber'],
    ['cheap', 'Бесплатно и недорого', 'Безплатно і недорого', 'Tafel, одежда, мебель, проездной', 'Tafel, одяг, меблі, проїзний', 'hand-coins', 'amber'],
    ['leisure', 'Досуг и встречи', 'Дозвілля і зустрічі', 'клубы, встречи, для пожилых', 'клуби, зустрічі, для літніх', 'sparkles', 'green'],
    ['move', 'Транспорт', 'Транспорт', 'автобусы, билеты, такси', 'автобуси, квитки, таксі', 'bus', ''],
    ['auto', 'Автомобилисту', 'Автомобілісту', 'регистрация, права, техосмотр, помощь', 'реєстрація, права, техогляд, допомога', 'car', ''],
    ['daily', 'Банк, почта, быт', 'Банк, пошта, побут', 'блокировка карты, мусор, сбор за ТВ', 'блокування картки, сміття, збір за ТБ', 'building-2', ''],
    ['land', '', '', 'горячие линии и ведомства земли', 'гарячі лінії та відомства землі', 'landmark', ''],
  ];
  const addrLines = a => { const m = /^(.*?),\s*(\d{5}\s+.+)$/.exec(a || ''); return m ? [m[1], m[2]] : [a || '']; };
  const toItem = (x, i, pre) => {
    const it = { id: pre + i, name: x.name || T(x, 'label'), addr: x.addr || '', phone: x.phone || '', phone2: UK ? (x.phone2_uk || x.phone2 || '') : (x.phone2 || ''), web: x.web || '', mail: x.mail || '',
      hours: T(x, 'hours'), note: T(x, 'note'), tag: x.tag || (x.name ? T(x, 'label') : ''), kw: [T(x, 'label'), x.role, x.cat].join(' ') };
    if ((x.lang || []).includes('ru')) it.ru = 1;
    if ((x.lang || []).includes('uk')) it.ua = 1;
    return it;
  };
  const items = {}; CATS.forEach(c => { items[c[0]] = []; });
  (pack ? pack.items : []).forEach((x, i) => { const c = items[x.cat] ? x.cat : 'help'; items[c].push(Object.assign(toItem(x, i, 'c' + city.id + '-'), { role: x.role })); });
  (lp ? lp.items || [] : []).forEach((x, i) => items.land.push(toItem(x, i, 'l' + city.land + '-')));
  /* дежурные номера земли: стоматолог, центр отравлений, штрафы */
  const digits = s => String(s || '').replace(/\D/g, '');
  if (lp && lp.zahn && lp.zahn.phone && !items.med.some(x => digits(x.phone) === digits(lp.zahn.phone))) items.med.push({ id: 'l-zahn', name: L('Дежурный стоматолог (Zahnärztlicher Notdienst)', 'Черговий стоматолог (Zahnärztlicher Notdienst)'), phone: lp.zahn.phone, web: lp.zahn.web || '', note: lp.zahn[UK ? 'uk' : 'ru'] || '' });
  if (lp && lp.gift && lp.gift.phone) items.med.push({ id: 'l-gift', name: L('Центр отравлений', 'Центр отруєнь') + ` (${lp.gift.name || 'Giftnotruf'})`, phone: lp.gift.phone, note: L('Если кто-то проглотил лекарство, химию, ядовитое растение. Круглосуточно.', 'Якщо хтось проковтнув ліки, хімію, отруйну рослину. Цілодобово.') });
  if (lp && lp.zbs && lp.zbs.block) items.auto.push({ id: 'l-zbs', name: L('Штрафы: ', 'Штрафи: ') + lp.zbs.block.split('\n')[0], addr: (lp.zbs.block || '').split('\n').slice(1).join(', '), note: lp.zbs[UK ? 'uk' : 'ru'] || '' });
  Object.entries(NATIONAL).forEach(([c, ids]) => ids.forEach(id => { const p = oItem(id); if (p) { const r = clean(p, false); if (r) items[c].push(r); } }));
  const intro = id => { const s = fix(oc(id).intro || ''); return s || ''; };
  const extraIntro = {
    cheap: pack && pack.pass && pack.pass.found ? `<b>${pack.pass.name}</b>: ${pack.pass[UK ? 'uk' : 'ru']}${pack.pass.web ? ` <a href="${pack.pass.web}" target="_blank" rel="noopener">${L('Сайт', 'Сайт')}</a>` : ''}` : '',
    move: pack && pack.ticket ? `<b>${pack.ticket.company || ''}</b>${pack.ticket.company ? ': ' : ''}${pack.ticket[UK ? 'uk' : 'ru'] || ''}` : '',
    auto: pack && pack.umwelt && pack.umwelt.zone ? `${L('Экологическая зона (Umweltzone)', 'Екологічна зона (Umweltzone)')}: ${pack.umwelt[UK ? 'uk' : 'ru'] || ''}` : '',
    help: pack && pack.crisis && pack.crisis.found ? `${L('Кризисная помощь', 'Кризова допомога')}: <b>${pack.crisis.name}</b> — <b class="num">${pack.crisis.phone}</b>${T(pack.crisis, 'hours') ? ' (' + T(pack.crisis, 'hours') + ')' : ''}.` : '',
  };
  W.DIRECTORY = {
    updated: (pack && pack.updated) || (W.DIRECTORY && W.DIRECTORY.updated) || '',
    cats: CATS.filter(c => items[c[0]].length || extraIntro[c[0]]).map(c => ({ id: c[0], n: c[0] === 'land' ? L('Земля ', 'Земля ') + P.landName : L(c[1], c[2]), sub: L(c[3], c[4]), ic: c[5], col: c[6],
      intro: [extraIntro[c[0]], intro(c[0])].filter(Boolean).join('<br><br>'), items: items[c[0]] })),
  };
  if (!pack || !pack.items.some(x => x.role === 'soz')) W.DIRECTORY.cats.unshift({ id: 'find', n: L('Адреса ', 'Адреси ') + P.of, sub: L('как найти ведомства и врачей', 'як знайти відомства і лікарів'), ic: 'search', col: 'amber', items: [],
    intro: L(`${pack ? 'Адреса' : 'Подробных адресов'} ${city.ruOf} в приложении ${pack ? 'собраны пока не все' : 'пока нет'}. Единый телефон ведомств — <b>115</b>: там скажут адрес и часы работы Sozialamt, Ausländerbehörde и Bürgeramt. Врача поблизости найдёте по номеру <b>116 117</b> или на сайте 116117.de.`,
      `${pack ? 'Адреси' : 'Докладних адрес'} ${city.ukOf} у застосунку ${pack ? 'зібрано поки не всі' : 'поки немає'}. Єдиний телефон відомств — <b>115</b>: там скажуть адресу і години роботи Sozialamt, Ausländerbehörde і Bürgeramt. Лікаря поблизу знайдете за номером <b>116 117</b> або на сайті 116117.de.`) });
  W.DIR_GROUPS = {};

  /* ---------- 3. Адресаты писем ---------- */
  const R = { rf: (W.RECIPIENTS || {}).rf || '', kk: (W.RECIPIENTS || {}).kk || '', free: (W.RECIPIENTS || {}).free || '' }, M = {}, LIST = [];
  const RL = { soz: ['Sozialamt — ', 'Sozialamt — '], gesund: ['Карта здоровья и талоны — ', 'Картка здоров’я і талони — '], abh: ['Ausländerbehörde — ', 'Ausländerbehörde — '], wohngeld: ['Справка WBS и Wohngeld — ', 'Довідка WBS і Wohngeld — '], kfz: ['Регистрация машин — ', 'Реєстрація авто — '], fs: ['Права — ', 'Права — '] };
  const KEY = { soz: 'soz', gesund: 'gesund', abh: 'abh', wohngeld: 'wohn', kfz: 'kfz', fs: 'fs' };
  let wn = 0;
  (pack ? pack.items : []).forEach((x, i) => {
    if (!x.role || !(x.block || x.addr)) return;
    /* block — точный адрес для писем с сайта ведомства; если его нет, собираем из названия и адреса */
    const lines = x.block || [x.name, ...addrLines(x.addr)].filter(Boolean).join('\n');
    if (x.role === 'wohnfirma') {
      const k = 'w' + (++wn); R[k] = lines; if (x.mail) M[k] = x.mail; LIST.push([k, L('Жильё: ', 'Житло: ') + x.name]);
      const it = items.wohnen.find(p => p.id === 'c' + city.id + '-' + i); if (it) it.rcp = k; return;
    }
    const k = KEY[x.role]; if (!k || R[k]) return;
    R[k] = lines; if (x.mail) M[k] = x.mail; LIST.push([k, L(RL[x.role][0], RL[x.role][1]) + L(city.ru, city.uk)]);
  });
  if (!R.gesund && R.soz) { R.gesund = R.soz; if (M.soz) M.gesund = M.soz; }
  if (!R.park && R.kfz) R.park = R.soz || '';
  if (lp && lp.zbs && lp.zbs.block) { R.zbs = lp.zbs.block; LIST.push(['zbs', L('Штрафы: ', 'Штрафи: ') + lp.zbs.block.split('\n')[0]]); }
  LIST.push(['rf', L('Beitragsservice (сбор за ТВ)', 'Beitragsservice (збір за ТБ)')], ['kk', L('Моя больничная касса', 'Моя лікарняна каса')], ['free', L('Другой адрес — впишу сам', 'Інша адреса — впишу сам')]);
  const order = ['soz', 'gesund', 'abh', 'wohn', 'zbs', 'kfz', 'fs'];
  LIST.sort((a, b) => (order.indexOf(a[0]) + 1 || 50) - (order.indexOf(b[0]) + 1 || 50));
  W.RECIPIENTS = R; W.RECIPIENT_MAIL = M; W.RECIPIENT_LIST = LIST;
  (W.TEMPLATES || []).forEach(t => { if (t.to && R[t.to] == null) t.to = 'free'; });

  /* ---------- 4. Жильё: лимиты Sozialamt ---------- */
  const K = pack && pack.kdu;
  W.KDU = K && K.found && K.rows && K.rows.length ? { place: L('город ', 'місто ') + L(city.ru, city.uk), since: K.since || '', by: K.src || '', kind: K.kind, note: K[UK ? 'note_uk' : 'note_ru'] || '',
    rows: K.rows.map(r => [r.n, r.qm || 0, r.miete || 0, r.nk || 0, r.heiz || 0]) } : null;

  /* ---------- 5. Горячие линии ---------- */
  const H = (W.HELPLINES || []).map(h => clean(h, false)).filter(Boolean);
  if (lp && lp.gift && lp.gift.phone) H.splice(1, 0, { num: lp.gift.phone, name: L('Центр отравлений', 'Центр отруєнь'), note: (lp.gift.name || '') + L(' — круглосуточно', ' — цілодобово') });
  if (lp && lp.zahn && lp.zahn.phone) H.splice(2, 0, { num: lp.zahn.phone, name: L('Дежурный стоматолог', 'Черговий стоматолог'), note: lp.zahn[UK ? 'uk' : 'ru'] || '' });
  if (pack && pack.crisis && pack.crisis.found && pack.crisis.phone) H.push({ num: pack.crisis.phone, name: L('Кризисная помощь ', 'Кризова допомога ') + L(city.ruIn, city.ukIn), note: [pack.crisis.name, T(pack.crisis, 'hours')].filter(Boolean).join(' — ') });
  W.HELPLINES = H;

  /* ---------- 6. Клубы: свои общества и встречи ---------- */
  if (W.CLUBS && W.CLUBS.sections) {
    const li = p => `<li><b>${p.name}</b>${p.tag && p.tag !== p.name ? ' — ' + p.tag : ''}${p.note ? '. ' + p.note : ''}${p.addr ? `<br><span class="muted">${p.addr}</span>` : ''}${p.phone ? ` · <span class="num">${p.phone}</span>` : ''}${p.web ? ` · <a href="${p.web}" target="_blank" rel="noopener">${L('сайт', 'сайт')}</a>` : ''}</li>`;
    const mine = items.ru.filter(p => !NATIONAL.ru.includes(p.id)).concat(items.leisure);
    if (mine.length) W.CLUBS.sections.unshift({ n: L('Общества и встречи ', 'Товариства і зустрічі ') + L(city.ruIn, city.ukIn), ic: 'users', html: `<ul>${mine.map(li).join('')}</ul>` });
    W.CLUBS.intro = L(`Общества, клубы и встречи ${city.ruIn} и ${P.landIn}. Перед визитом позвоните: часы и адреса меняются.`, `Товариства, клуби і зустрічі ${city.ukIn} та ${P.landIn}. Перед візитом зателефонуйте: години й адреси змінюються.`);
  }
  /* ---------- 7. Особенности земли: пособие слепым, льготы, праздники ---------- */
  if (lp && W.BENEFITS && Array.isArray(W.BENEFITS.sections)) {
    const tx = o => o ? (o[UK ? 'uk' : 'ru'] || '') : '';
    const rows = [];
    if (lp.blind && tx(lp.blind)) rows.push(`<li><b>${L('Пособие для слепых (Blindengeld)', 'Допомога для незрячих (Blindengeld)')}:</b> ${tx(lp.blind)}</li>`);
    if (lp.versorgung && tx(lp.versorgung)) rows.push(`<li><b>${L('Инвалидность (Schwerbehindertenausweis)', 'Інвалідність (Schwerbehindertenausweis)')}:</b> ${tx(lp.versorgung)}${lp.versorgung.web ? ` <a href="${lp.versorgung.web}" target="_blank" rel="noopener">${L('сайт', 'сайт')}</a>` : ''}</li>`);
    (lp.benefits || []).forEach(b => { const t = typeof b === 'string' ? b : tx(b) || T(b, 'text'); if (t) rows.push(`<li>${b.n || b.title_ru ? `<b>${T(b, 'title') || b.n}:</b> ` : ''}${t}</li>`); });
    if (lp.holidays && lp.holidays.length) rows.push(`<li><b>${L('Праздники ', 'Свята ')}${P.landIn}:</b> ${lp.holidays.map(h => `${h.date} — ${h[UK ? 'uk' : 'ru'] || h.de}`).join('; ')}</li>`);
    if (rows.length) W.BENEFITS.sections.push({ n: L('Особенности: ', 'Особливості: ') + P.landName, ic: 'landmark', html: `<ul>${rows.join('')}</ul>` });
  }
  W.LUX = null; W.CITY = null;
})();
