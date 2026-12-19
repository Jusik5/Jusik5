/* Создано tools/build-uk.js — не править вручную. */
/* Письмо из ведомства: сфотографировать → распознать немецкий текст на устройстве → подсказать главное:
   від кого, наскільки терміново, крайній строк, що робити. Це підказка, а не юридична оцінка. */
(function () {
  const { ico, esc, toast } = UI;
  const R = () => window.LETTER_RULES || { senders: [], signals: [], deadline: [] };
  const rx = src => { try { return new RegExp(src, 'i'); } catch (e) { return null; } };
  const MONTHS = { januar: 1, jan: 1, februar: 2, feb: 2, 'märz': 3, maerz: 3, marz: 3, 'mär': 3, april: 4, apr: 4, mai: 5, juni: 6, jun: 6, juli: 7, jul: 7, august: 8, aug: 8, september: 9, sep: 9, sept: 9, oktober: 10, okt: 10, november: 11, nov: 11, dezember: 12, dez: 12 };
  const DATE = '(\\d{1,2})\\s?\\.\\s?(\\d{1,2})\\s?\\.\\s?(20\\d{2}|\\d{2})|(\\d{1,2})\\s?\\.?\\s+(januar|februar|m[aä]e?rz|april|mai|juni|juli|august|september|oktober|november|dezember)\\s+(20\\d{2})';
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function toDate(m) {
    let d, mo, y;
    if (m[1]) { d = +m[1]; mo = +m[2]; y = +(m[3].length === 2 ? '20' + m[3] : m[3]); }
    else { d = +m[4]; mo = MONTHS[m[5].toLowerCase().replace('ae', 'ä')] || MONTHS[m[5].toLowerCase()]; y = +m[6]; }
    const dt = new Date(y, mo - 1, d); return dt.getMonth() === mo - 1 && y >= 2020 && y <= 2035 ? dt : null;
  }
  /** Текст после распознавания: склеиваем переносы, приводим к виду, удобному для поиска. */
  const clean = t => String(t).replace(/-\n(?=[a-zäöüß])/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n');
  const flat = t => t.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
  const hit = (re, a, b) => re && (re.test(a) || re.test(b));

  /** Плохо распознанные цифры в датах: «05.0l.2027», «O5.01.2027», «5,1.27» → обычный вид (длина строки не меняется). */
  const fixDates = t => t.replace(/\b[0-9OolI]{1,2}\s?[.,]\s?[0-9OolI]{1,2}\s?[.,]\s?(?:20)?[0-9OolI]{2}\b/g, x => x.replace(/[Oo]/g, '0').replace(/[lI]/g, '1').replace(/,/g, '.'));
  const addMonths = (base, n) => { const d = new Date(base), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d; };
  const WD = '(?:(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|sonntag)\\s*,?\\s*)?';

  /** Главный разбор. today — «сегодня» (для проверки можно подставить). Правило безопасности: при сомнении — «нужно что-то сделать», а не «для сведения». */
  App.analyzeLetter = (raw, today) => {
    const text = fixDates(clean(raw)), low = text.toLowerCase(), fl = flat(text), now = today || new Date();
    const out = { sender: null, signals: [], level: 'green', deadline: null, period: null, appointment: null, words: [], letterDate: null };
    const day0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // от кого: сначала шапка (первый блок строк до пустой строки), потом первые 900 знаков; правила идут от частного к общему
    const found = (s, a, b) => (s.re || []).some(src => hit(rx(src), a, b));
    const cutHead = t => { const i = t.search(/\n\s*\n/); return t.slice(0, i > 20 && i < 320 ? i : 320); };
    out.sender = R().senders.find(s => found(s, cutHead(low), cutHead(fl))) || R().senders.find(s => found(s, low.slice(0, 900), fl.slice(0, 900))) || R().senders.find(s => found(s, low, fl)) || null;

    // что в письме: все найденные признаки, по убыванию срочности
    const order = { red: 0, yellow: 1, green: 2 };
    R().signals.forEach((s, n) => { if ((s.re || []).some(src => hit(rx(src), low, fl))) out.signals.push(Object.assign({ n }, s)); });
    out.signals.sort((a, b) => order[a.level] - order[b.level] || a.n - b.n);
    if (out.signals.length) out.level = out.signals[0].level;
    const hard = out.level === 'red';

    // все даты письма
    const dates = []; let m; const dre = new RegExp(DATE, 'gi');
    while ((m = dre.exec(text))) { const d = toDate(m); if (d) dates.push({ d, i: m.index, s: m[0] }); }
    // дата письма: подписанная («Datum:», «Trier, den …»), иначе самая поздняя прошедшая дата в шапке, не являющаяся ссылкой («Ihr Schreiben vom …»)
    const past = dates.filter(x => x.d <= day0), before = (x, n) => text.slice(Math.max(0, x.i - n), x.i);
    const lbl = past.find(x => /(?:datum\s*:?\s*|^[A-ZÄÖÜ][^\n,]{1,30},\s*(?:den\s+)?)$/m.test(before(x, 45)) && !/(?:geburts|rechnungs|liefer|eingangs)datum\s*:?\s*$/i.test(before(x, 45)));
    const headP = past.filter(x => x.i < 900 && !/(?:vom|nachricht|schreiben|antrag|bescheid|geb\.|geboren|seit|ab|bis|zum|am|sp[aä]testens|f[aä]llig)\s*:?\s*$/i.test(before(x, 25))).sort((a, b) => b.d - a.d);
    out.letterDate = lbl ? lbl.d : headP.length ? headP[0].d : past.length ? past[0].d : null;

    // крайний срок с датой: «bis (spätestens) (zum) …», «spätestens am …», «Frist …», «fällig am …», «zahlbar bis …»
    const DL = '(?:bis\\s+(?:sp[aä]testens\\s+)?(?:zum|am)?|sp[aä]testens\\s+(?:am|zum|bis(?:\\s+zum)?)?|frist(?:\\s*(?:bis|endet\\s+am|l[aä]uft\\s+am\\s+ab))?|f[aä]llig(?:keit)?\\s*(?:am|bis|zum)?|zahlbar\\s+bis(?:\\s+zum)?|zahlungsziel|bis\\s+einschlie(?:ß|ss)lich)\\s*:?\\s*' + WD + '(?:den\\s+|dem\\s+)?(' + DATE + ')';
    const cand = [], dlIdx = []; let seenDL = 0; const lre = new RegExp(DL, 'gi');
    while ((m = lre.exec(text))) { seenDL++;
      const bf = text.slice(Math.max(0, m.index - 70), m.index).toLowerCase(), af = text.slice(m.index + m[0].length, m.index + m[0].length + 30).toLowerCase();
      // «vom 01.01. bis 31.12.» — период, «gültig / bewilligt / befreit bis» — срок действия; это не срок для ответа
      const docRef = new RegExp('(?:rechnung|schreiben|bescheid|antrag|nachricht|mahnung|e-?mail|vertrag|brief)\\S*\\s+(?:nr\\.?\\s*\\S+\\s+)?vom\\s+(?:' + DATE + ')\\s*$', 'i').test(bf);
      const range = (new RegExp('(?:' + DATE + ')\\s*$', 'i').test(bf) && !docRef) || /(?:vom|von|ab|seit)\s+\d{1,2}\s?\.\s?(?:\d{1,2}\s?\.|[a-zä]{3,9})\s*$/.test(bf) || /zeitraum\s+(?:(?:vom|von|ab)\s+)?(?:\S+\s+)?$/.test(bf);
      const frist = /frist/.test(bf + m[0].toLowerCase());
      const valid = /\b(?:g[uü]ltig|bewilligt|befreit|befristet|gilt|laufzeit)\s+(?:noch\s+|l[aä]ngstens\s+)?$/.test(bf) || /^\s*(?:g[uü]ltig|bewilligt|befreit|befristet)\b/.test(af) || (!frist && (/verl[aä]ngert\s+$/.test(bf) || /^\s*verl[aä]ngert\b/.test(af)));
      if (range || valid) continue;
      const dm = new RegExp(DATE, 'i').exec(m[1]); const d = dm && toDate(dm); if (d) { cand.push(d); dlIdx.push(m.index + m[0].length - m[1].length); } }
    const future = cand.filter(d => d >= day0).sort((a, b) => a - b), missedC = cand.filter(d => d < day0).sort((a, b) => b - a);
    if (future.length) out.deadline = future[0]; else if (missedC.length) { out.deadline = missedC[0]; out.missed = true; }
    // срок назван, но дату прочитать не удалось (без года, сокращённый месяц, плохой снимок) или он расплывчатый («bis Ende Januar»)
    const vague = /bis\s+(?:zum\s+)?(?:ende|mitte|anfang)\s+(?:des\s+)?(?:monats|januar|februar|marz|april|mai|juni|juli|august|september|oktober|november|dezember|n[aä]chster?\s+woche)|bis\s+zum\s+monatsende|bis\s+(?:ende|mitte)\s+(?:dieser|n[aä]chster)\s+woche|(?:umgehend|unverzuglich|schnellstmoglich)[^.]{0,70}(?:zahlen|uberweisen|begleichen|auszugleichen|einzureichen|einreichen|vorzulegen|vorlegen|zuruckzusenden|zurucksenden|melden\s+sie\s+sich)|(?:zahlen|uberweisen|begleichen|reichen|legen|senden|melden)\s+sie[^.]{0,70}(?:umgehend|unverzuglich|schnellstmoglich)/.exec(fl);
    if (!out.deadline && (vague || (!seenDL && /(?:bis\s+(?:sp[aä]testens\s+)?(?:zum|am)|sp[aä]testens\s+(?:am|zum|bis))\s+(?:\w+,?\s+)?(?:den\s+)?[0-9OolI]{1,2}\s?[.,]/i.test(text)))) { out.dateUnread = true; out.vague = vague ? text.substr(vague.index, vague[0].length) : ''; }

    // срок в виде периода: «innerhalb von 2 Wochen», «binnen eines Monats», «Frist von 14 Tagen». Срок для возражения — отдельно от срока что-то сделать.
    const NUM = { ein: 1, einer: 1, eines: 1, einem: 1, zwei: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, zehn: 10, zwolf: 12, vierzehn: 14 };
    const pre = /(?:(?:innerhalb|binnen)\s+(?:von\s+|der\s+nachsten\s+|einer\s+frist\s+von\s+)?|frist\s*(?:von|:)\s*)(\d{1,2}|ein(?:er|es|em)?|zwei|drei|vier|funf|sechs|sieben|acht|zehn|zwolf|vierzehn)\s+(?:werk|kalender|arbeits)?(tag|woche|monat)/gi;
    let pm, act = null, objp = null;
    while ((pm = pre.exec(fl))) {
      const pv = fl.slice(Math.max(0, pm.index - 220), pm.index), cut = Math.max(pv.lastIndexOf('. '), pv.lastIndexOf('.\n'), pv.lastIndexOf('\n\n')), nx = fl.slice(pm.index, pm.index + 220), en = nx.search(/\.(?:\s|$)|\n\n/);
      const sent = (cut < 0 ? pv : pv.slice(cut + 1)) + (en < 0 ? nx : nx.slice(0, en)), per = { n: +pm[1] || NUM[pm[1].toLowerCase()] || 1, u: pm[2].toLowerCase() };
      if (/widerspruch|einspruch|rechtsbehelf|klage\b/.test(sent)) objp = objp || per; else act = act || per; }
    out.period = objp || act; out.objection = !!objp;
    const dp = act || (hard ? objp : null);
    if (dp) { const base = out.letterDate || day0; let d = new Date(base); if (dp.u === 'tag') d.setDate(d.getDate() + dp.n); else if (dp.u === 'woche') d.setDate(d.getDate() + 7 * dp.n); else d = addMonths(base, dp.n);
      // берём ближайший непросроченный срок: дата из периода может быть раньше названной даты и не должна теряться из-за посторонней старой даты
      // срок для возражения не подменяет названную в письме дату действия
      if (!out.deadline || (out.missed && d >= day0) || (act && !out.missed && d >= day0 && d < out.deadline)) { out.deadline = d; out.approx = true; out.missed = d < day0; } }

    // приглашение: дата и время («am 12.01.2027 um 10:30 Uhr», «Uhrzeit: 9.00 Uhr» на следующей строке). Часы работы и срок подачи — не приглашение.
    const tre = new RegExp('(' + DATE + ')([^\\n]{0,70}(?:\\n\\s*(?:uhrzeit|zeit|beginn|um)\\b[^\\n]{0,30})?)', 'gi'); let tm;
    while ((tm = tre.exec(text))) { const dm = new RegExp(DATE, 'i').exec(tm[1]), d = dm && toDate(dm), tail = tm[tm.length - 1].replace(new RegExp(DATE, 'gi'), ' ');
      const rng = /(\d{1,2})\s?[:.]\s?(\d{2})\s*(?:uhr\s*)?(?:und|bis|-|–)\s*\d{1,2}\s?[:.]\s?\d{2}\s*uhr/i.exec(tail);
      const t = rng || /\bum\s+(\d{1,2})(?:\s?[:.]\s?(\d{2}))?\s*uhr|(?:^|[\s,(:])(\d{1,2})\s?[:.]\s?(\d{2})\s*uhr|(?:^|[\s,(:])(\d{1,2})\s*uhr/i.exec(tail);
      if (!d || !t || d < day0) continue;
      if (dlIdx.includes(tm.index) || (out.letterDate && +d === +out.letterDate) || /[oö]ffnungszeit|sprechzeit|sprechstunde|erreichbar|\bmo\.?\s?(?:-|–|bis)\s?(?:do|fr)/i.test(tail)) continue;
      const hh = t[1] || t[3] || t[5], mm = t[2] || t[4] || '00'; if (+hh < 24 && +mm < 60) { out.appointment = { date: d, time: String(hh).padStart(2, '0') + ':' + mm }; break; } }

    // уровень: «мягкие» признаки (тема письма) при спокойных словах не делают письмо жёлтым; слова о долге и требовании отменяют «спокойно»
    const SOFT = ['bescheid', 'rente', 'rundfunk', 'vertrag-neu', 'rechnung', 'nebenkosten'];
    const calm = /nichts\s+(?:weiter\s+)?(?:zu\s+)?(?:veranlassen|tun|unternehmen)|kein(?:en)?\s+handlungsbedarf|dient\s+(?:nur\s+|lediglich\s+)?(?:zu\s+ihrer|als)\s+(?:information|nachweis)|(?:buchen|ziehen)\s+wir[^\n]{0,140}\b(?:ab|ein)\b|wird[^.]{0,60}abgebucht|(?:per|mittels|im)\s+(?:sepa-?)?lastschrift[^.]{0,80}(?:eingezogen|abgebucht|einziehen|abbuchen)|guthaben[^.]{0,80}(?:erstatte|uberwiesen|uberweisen\s+wir|gutgeschrieben|verrechne|ausgezahlt)|(?:sind|werden|wurden)\s+(?:sie\s+)?[^.]{0,60}befreit|befreiung\s+[^.]{0,40}best[aä]tig/.test(fl);
    const demand = /zahlungserinnerung|zahlungsaufforderung|\bmahnung|(?:umgehend|unverzuglich)[^.]{0,70}(?:zahlen|uberweisen|begleichen|auszugleichen)|(?:uberweisen|zahlen|begleichen)\s+sie|(?:sollten|wenn|falls)\s+sie\s+nichts|(?:lastschrift|abbuchung|einzug)[^.]{0,80}(?:nicht|fehlgeschlagen)|(?:nachzahlung|nachforderung)[^.]{0,100}(?:zahlen|uberweis|begleich|fallig|leisten)/.test(fl);
    const positive = out.signals.some(x => x.level === 'green' && /bewillig|bestaetig|aenderungsbescheid|anpassung/.test(x.id));
    if (out.level === 'yellow' && out.signals.filter(x => x.level === 'yellow').every(x => SOFT.includes(x.id)) && ((calm && !demand) || (positive && !demand)) && !out.deadline && !out.appointment && !out.dateUnread) {
      out.level = 'green'; out.signals.sort((a, b) => (a.level === 'green' ? 0 : 1) - (b.level === 'green' ? 0 : 1)); }
    if ((out.appointment || out.deadline || out.dateUnread) && out.level === 'green') out.level = 'yellow';

    // слова из словаря, которые есть в этом письме
    (window.GLOSSARY || []).forEach(g => { const w = g[0].split(' / ')[0].replace(/\(.*\)/, '').trim(); if (w.length > 3 && (low.includes(w.toLowerCase()) || fl.includes(flat(w)))) out.words.push(g); });
    out.words = out.words.slice(0, 12); out.text = text; out.empty = text.replace(/[^a-zäöüß]/gi, '').length < 60;
    return out;
  };

  const fmt = d => d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });
  const daysTo = d => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 864e5);
  let last = null;

  function show(a, url) {
    last = a; const box = document.getElementById('brief-out'); if (!box) return;
    if (a.empty) { box.innerHTML = `<div class="note warn">${ico('triangle-alert')}<div><b>Текст не прочитався.</b> Сфотографуйте ще раз: аркуш розправити, покласти на стіл біля вікна, знімати згори, щоб уся сторінка була в кадрі й літери були чіткими.</div></div>`; return; }
    const s0 = a.signals[0], L = a.level, dl = a.deadline, n = dl ? daysTo(dl) : null;
    const head = a.missed && L !== 'red' ? 'Строк із листа вже минув' : L === 'red' ? 'Терміново: у листі є строк або вимога' : L === 'yellow' ? 'Треба щось зробити' : 'Схоже, це лист для відома';
    const sub = s0 ? s0.what : L === 'green' ? 'Вимог і строків у тексті не знайдено. Але розпізнавання може помилятися — якщо сумніваєтеся, покажіть лист консультанту.' : '';
    const tpl = s0 && s0.template && (window.TEMPLATES || []).find(t => t.id === s0.template);
    box.innerHTML = `
      <div class="light ${L}"><span class="dot"></span><div style="flex:1;min-width:0"><b>${head}</b>${sub ? `<div>${esc(sub)}</div>` : ''}</div></div>
      <div class="card"><div class="list">
        <div class="item"><span class="badge-ico">${ico('landmark')}</span><span class="body"><span>Від кого</span><b>${a.sender ? esc(a.sender.n) : 'Не вдалося визначити — подивіться шапку листа'}</b></span></div>
        <div class="item"><span class="badge-ico ${dl ? (a.missed || n <= 7 ? 'red' : 'amber') : ''}">${ico('calendar')}</span><span class="body"><span>Крайній строк</span><b>${dl ? (a.approx ? 'приблизно ' : '') + esc(fmt(dl)) : a.dateUnread ? 'Строк названо, але точну дату прочитати не вдалося' : 'У тексті не знайдено'}</b>
          ${dl ? `<span>${a.missed ? 'Цей строк уже минув — сьогодні ж ідіть до консультанта, часто ще можна допомогти.' : n === 0 ? 'Це сьогодні.' : 'Залишилося днів: ' + n + '.'}${a.approx ? ' Строк пораховано від дати листа; точніше — від дня, коли лист надійшов.' : ''}</span>` : `<span>${a.dateUnread ? (a.vague ? 'У листі написано: «' + esc(a.vague) + '». ' : '') + 'Знайдіть дату в листі самі або покажіть його консультанту — не відкладайте.' : 'Перевірте самі: шукайте слова «bis zum», «spätestens», «Frist», «innerhalb».'}</span>`}</span></div>
        ${a.objection && a.period ? `<div class="item"><span class="badge-ico">${ico('circle-help')}</span><span class="body"><span>Якщо ви не згодні з рішенням</span><b>Заперечити можна протягом: ${a.period.n} ${a.period.u === 'tag' ? 'дн.' : a.period.u === 'woche' ? 'тиж.' : 'міс.'}</b><span>Строк рахується від дня, коли лист надійшов. Заперечення — готовий лист «Widerspruch».</span></span></div>` : ''}
        ${a.appointment ? `<div class="item"><span class="badge-ico amber">${ico('clock')}</span><span class="body"><span>Вас запрошують</span><b>${esc(fmt(a.appointment.date))}, ${esc(a.appointment.time)}</b><span>Не можете прийти — зателефонуйте і перенесіть заздалегідь.</span></span></div>` : ''}
      </div></div>
      ${s0 ? `<div class="card"><h2>Що робити</h2><p>${esc(s0.todo)}</p>${a.signals.length > 1 ? `<p class="muted small">Ще в листі: ${a.signals.slice(1, 4).map(x => esc(x.what)).join(' ')}</p>` : ''}</div>` : ''}
      <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(12rem,100%),1fr));gap:.7rem">
        ${dl || a.appointment ? `<button class="btn" style="min-height:3.8rem" data-act="remind">${ico('bell')}Записати в мої нагадування</button>` : ''}
        <button class="btn ${dl || a.appointment ? 'soft' : ''}" style="min-height:3.8rem" data-go="${tpl ? 'docs/' + tpl.id : 'docs'}">${ico('notebook-pen')}${tpl ? 'Скласти відповідь: ' + esc(tpl.n) : 'Скласти лист-відповідь'}</button>
        <button class="btn ghost" style="min-height:3.8rem" data-go="dir/help">${ico('users')}Хто допоможе безкоштовно</button></div>
      ${a.words.length ? `<div class="card"><h2>Слова з цього листа</h2><div class="tbl-wrap"><table class="tbl">${a.words.map(g => `<tr><td><b>${esc(g[0])}</b></td><td>${esc(g[1])}</td></tr>`).join('')}</table></div></div>` : ''}
      <details class="card acc" style="padding:0 1.2rem"><summary><span class="badge-ico">${ico('file-text')}</span>Розпізнаний текст листа<span class="chev">${ico('chevron-down')}</span></summary><div class="in">${url ? `<img src="${url}" alt="" style="max-width:100%;border-radius:.6rem">` : ''}<pre style="white-space:pre-wrap;font-size:.85rem">${esc(a.text)}</pre>
        <button class="btn ghost sm" data-act="copy">${ico('copy')}Скопіювати текст (можна вставити в перекладач)</button></div></details>
      <div class="note">${ico('info')}<div>Це підказка програми, а не юридична оцінка: вона читає текст за ключовими словами і може помилитися. Важливий лист покажіть консультанту — Caritas, Diakonie, Verrus D допомагають безкоштовно.</div></div>`;
    box.scrollIntoView({ block: 'start', behavior: 'instant' });
  }
  function pick(camera) { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (camera) inp.capture = 'environment'; inp.onchange = () => { if (inp.files[0]) run(inp.files[0]); }; inp.click(); }
  function run(file) {
    const box = document.getElementById('brief-out'); if (!box) return;
    box.innerHTML = `<div class="card" style="text-align:center"><div class="spin"></div><h2>Читаю лист…</h2><p class="muted">Ціла сторінка читається від 20 секунд до двох хвилин. Застосунок на цей час завмирає — зачекайте, нічого не натискайте.</p></div>`;
    box.scrollIntoView({ block: 'nearest' });
    setTimeout(async () => { try { const r = await App.ocr(file, 4); show(App.analyzeLetter(r.text), r.url); } catch (e) { show({ empty: true }); } }, 120);
  }

  App.views.brief = {
    title: 'Лист: зрозуміти',
    render(el) {
      el.innerHTML = `<div class="card"><h2>Надійшов лист німецькою</h2>
          <p>Сфотографуйте сторінку — застосунок підкаже головне: <b>від кого</b> лист, <b>чи терміново</b> це і <b>до якого числа</b> треба відповісти.</p>
          <div class="grid" style="grid-template-columns:1fr 1fr;gap:.8rem">
            <button class="btn" style="min-height:5rem;font-size:1.1rem;flex-direction:column" data-act="cam">${ico('camera')}Зняти лист</button>
            <button class="btn soft" style="min-height:5rem;font-size:1.1rem;flex-direction:column" data-act="file">${ico('image')}Обрати фото</button></div>
          <p class="muted small" style="margin-top:.8rem">Працює без інтернету. Знімок нікуди не надсилається. Знімайте першу сторінку — на ній відправник і строк.</p>
          <details class="acc"><summary>${ico('pencil')}Лист надійшов електронною поштою<span class="chev">${ico('chevron-down')}</span></summary><div class="in">
            <label class="field"><span>Скопіюйте текст листа і вставте сюди</span><textarea id="brief-text" rows="6" placeholder="Sehr geehrte Frau …"></textarea></label>
            <button class="btn" data-act="text">${ico('scan-text')}Розібрати текст</button></div></details></div>
        <div id="brief-out" class="stack"></div>
        <div class="card flat"><h3>Щоб лист прочитався</h3><ol class="rules"><li>Покладіть аркуш на рівний стіл біля вікна або під лампою.</li><li>Тримайте телефон двома руками, лікті поставте на стіл.</li><li>Уся сторінка в кадрі, без тіні від рук. У темній кімнаті ввімкніть спалах у камері.</li><li>Літери на знімку мають бути чіткими — якщо розмито, зніміть ще раз.</li></ol></div>`;
      el.classList.add('stack');
    },
    actions: {
      cam: () => pick(true), file: () => pick(false),
      text() { const t = document.getElementById('brief-text').value; if (t.trim().length < 40) { toast('Вставте текст листа повністю', 'triangle-alert'); return; } show(App.analyzeLetter(t), ''); },
      copy: () => last && UI.copy(last.text),
      remind() {
        if (!last) return; const ap = last.appointment, dl = last.deadline, who = last.sender ? last.sender.n : 'лист';
        const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        if (ap) Store.upsert('events', { title: 'Прийом: ' + who, date: ymd(ap.date), time: ap.time, place: '', note: 'Взяти цей лист і паспорт' });
        if (dl && !(ap && +ap.date === +dl)) Store.upsert('events', last.missed
          ? { title: 'Строк минув — до консультанта: ' + who, date: ymd(new Date()), time: '', place: '', note: 'Строк із листа (' + fmt(dl) + ') уже минув. Сьогодні ж показати лист консультанту.' }
          : { title: 'Строк відповіді: ' + who, date: ymd(dl), time: '', place: '', note: 'Відповісти на лист до цього дня. Копію відповіді зберегти.' + (last.approx ? ' Дата приблизна: порахована від дати листа — перевірте за листом.' : '') });
        toast('Записано в «Зустрічі та прийоми»'); App.syncNotify && App.syncNotify(); App.go('events');
      },
    },
  };
  App.briefFile = run;   // для перевірки
})();
