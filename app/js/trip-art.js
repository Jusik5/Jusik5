/* Рисованные сценки для инструкций «Как оформить скидку». Это схемы, а не настоящие документы и карты; надписи внутри — немецкие, как в жизни.
   TRIP_ART(id) возвращает SVG 240×150 с собственным светлым фоном, поэтому одинаково видно в светлом и тёмном оформлении. */
(function () {
  const C = { teal: '#0f5e5a', teal2: '#2f8f86', mint: '#dcebe6', sand: '#f6ecd9', sand2: '#ecd9b6', red: '#c0392b', amber: '#e0a030', yellow: '#f5c842', blue: '#3b6ea8', sky: '#dbe8f4', ink: '#2b2a28', grey: '#b9b3a4', paper: '#fffefa', skin: '#f2c9a5', skin2: '#e3b48c', hair: '#d9d6d0', brown: '#8a5a3b', green: '#3f9a5f', rose: '#f3dcd8' };
  const r = (x, y, w, h, f, rx, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx === undefined ? 3 : rx}" fill="${f}" ${o || ''}/>`;
  const c = (x, y, q, f, o) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${o || ''}/>`;
  const p = (d, f, o) => `<path d="${d}" fill="${f || 'none'}" ${o || ''}/>`;
  const ln = (d, s, w) => p(d, 'none', `stroke="${s}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"`);
  const t = (x, y, s, size, f, o) => `<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" font-weight="700" fill="${f || C.ink}" ${o || ''}>${s}</text>`;
  const mid = 'text-anchor="middle"';
  const g = (x, y, s, k, rot) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''} scale(${k || 1})">${s}</g>`;
  /** Человек по пояс; точка отсчёта — подбородок. o: coat — цвет одежды, hair, woman, glasses, cap */
  function man(o) {
    o = Object.assign({ coat: C.teal2, hair: C.hair }, o); const h = o.hair;
    return p('M-27 90 L-27 62 C-27 24 -17 8 0 8 C17 8 27 24 27 62 L27 90 Z', o.coat) + p('M-8 8 L0 20 L8 8 Z', C.paper) + r(-5, -5, 10, 16, C.skin2, 5)
      + (o.woman ? p('M-18 -18 C-21 -44 21 -44 18 -18 C19 -6 14 -2 12 -2 L-12 -2 C-14 -2 -19 -6 -18 -18 Z', h) + c(0, -40, 7, h) : '')
      + p('M-14 -20 C-14 -38 14 -38 14 -20 C14 -6 8 1 0 1 C-8 1 -14 -6 -14 -20 Z', C.skin)
      + (o.woman ? p('M-15 -20 C-13 -36 10 -38 15 -20 C8 -24 -4 -30 -15 -20 Z', h) : o.cap ? p('M-16 -24 C-16 -40 16 -40 16 -24 Z', o.cap) + r(-17, -26, 38, 4, o.cap, 2) : p('M-15 -18 C-18 -38 18 -38 15 -18 C13 -25 9 -28 0 -28 C-9 -28 -13 -25 -15 -18 Z', h))
      + (o.glasses ? c(-6, -17, 4.6, 'none', `stroke="${C.ink}" stroke-width="1.5"`) + c(6, -17, 4.6, 'none', `stroke="${C.ink}" stroke-width="1.5"`) + ln('M-1.5 -17 L1.5 -17', C.ink, 1.5) : '')
      + c(-6, -17, 1.6, C.ink) + c(6, -17, 1.6, C.ink) + ln('M-5 -8 Q0 -4 5 -8', C.ink, 1.8) + c(-10, -11, 2.6, '#eeb09a') + c(10, -11, 2.6, '#eeb09a');
  }
  const oma = o => man(Object.assign({ woman: 1, glasses: 1, coat: C.red }, o)), opa = o => man(Object.assign({ glasses: 1, coat: C.blue }, o)), clerk = o => man(Object.assign({ hair: C.brown, coat: C.teal }, o));
  const lines = (x, y, w, n, f) => Array.from({ length: n }, (_, i) => r(x, y + i * 8, i === n - 1 ? w * 0.6 : w, 3.4, f || '#d5cfbf', 1.7)).join('');
  const paper = (w, h, head) => r(0, 0, w, h, C.paper, 4, `stroke="${C.grey}" stroke-width="1.5"`) + (head ? r(6, 7, w * 0.5, 5, C.teal, 2) : '');
  const card = (w, h, bg, name) => r(0, 0, w, h, bg, 6) + r(7, h * 0.36, 13, 10, C.yellow, 2) + (name ? t(7, 13, name, 8.5, '#fff') : '') + r(7, h - 11, w * 0.5, 3.5, 'rgba(255,255,255,.7)', 1.5);
  const ausweis = () => r(0, 0, 74, 48, '#e6eef0', 5, `stroke="${C.blue}" stroke-width="1.5"`) + t(6, 11, 'AUSWEIS', 7, C.blue) + r(6, 16, 20, 25, '#cfdbe2', 2) + c(16, 25, 5, C.skin) + p('M8 41 C8 33 24 33 24 41 Z', C.blue) + lines(31, 19, 36, 3, '#a9bcc8');
  const ok = (x, y) => c(x, y, 12, C.green) + ln(`M${x - 5.5} ${y} L${x - 1.5} ${y + 4.5} L${x + 6} ${y - 4.5}`, '#fff', 3.2);
  const no = (x, y) => c(x, y, 12, C.red) + ln(`M${x - 4.5} ${y - 4.5} L${x + 4.5} ${y + 4.5} M${x + 4.5} ${y - 4.5} L${x - 4.5} ${y + 4.5}`, '#fff', 3.2);
  const bubble = (x, y, w, h, s, left) => p(`M${left ? x + 18 : x + w - 32} ${y + h - 2} l${left ? '-6 14 l18 -14' : '14 14 l0 -14'} Z`, C.paper, `stroke="${C.grey}" stroke-width="1.5"`) + r(x, y, w, h, C.paper, 9, `stroke="${C.grey}" stroke-width="1.5"`) + r(left ? x + 13 : x + w - 33, y + h - 4, 22, 5, C.paper, 0) + s;
  const floor = f => r(0, 128, 240, 22, f || C.sand2, 0);
  const euro = (x, y, q, f) => c(x, y, q, f || C.yellow, `stroke="${C.amber}" stroke-width="2"`) + t(x, y + q * 0.38, '€', q * 1.1, '#8a5a10', mid);
  const cal = (day, mark, m) => r(0, 0, 92, 88, C.paper, 7, `stroke="${C.grey}" stroke-width="1.5"`) + p('M0 7 a7 7 0 0 1 7 -7 h78 a7 7 0 0 1 7 7 v15 h-92 Z', mark) + r(20, -6, 5, 14, C.ink, 2.5) + r(67, -6, 5, 14, C.ink, 2.5) + t(46, 17, m, 10, '#fff', mid) + t(46, 64, day, 38, C.ink, mid) + c(46, 51, 29, 'none', `stroke="${mark}" stroke-width="4"`);
  const box = () => r(0, 0, 58, 66, C.yellow, 6) + r(0, 0, 58, 14, '#e2b022', 6) + r(9, 21, 40, 6, C.ink, 3) + t(29, 47, 'BRIEFE', 9, C.ink, mid) + r(24, 66, 10, 34, '#7d776a', 1);
  const envelope = (w, h) => r(0, 0, w, h, C.paper, 4, `stroke="${C.grey}" stroke-width="1.5"`) + ln(`M2 3 L${w / 2} ${h * 0.58} L${w - 2} 3`, C.grey, 1.8);
  const qr = (x, y, q) => { let s = r(x, y, q * 9, q * 9, '#fff', 1); [[0, 0], [6, 0], [0, 6]].forEach(a => { s += r(x + a[0] * q, y + a[1] * q, q * 3, q * 3, C.ink, 0) + r(x + (a[0] + 1) * q - q * 0.4, y + (a[1] + 1) * q - q * 0.4, q * 1.8, q * 1.8, '#fff', 0) + r(x + (a[0] + 1) * q, y + (a[1] + 1) * q, q, q, C.ink, 0); }); '41,42,34,45,54,46,64,75,57,48,86,68,77,84,52'.split(',').forEach(a => { s += r(x + a[0] * q, y + a[1] * q, q, q, C.ink, 0); }); return s; };
  const desk = (sign, s) => r(0, 0, 240, 150, C.mint, 0) + r(62, 10, 116, 21, C.teal, 5) + t(120, 25, sign, 12, '#fff', mid) + r(20, 44, 32, 40, C.sky, 4, `stroke="#fff" stroke-width="3"`) + floor() + g(176, 72, clerk(), 0.95) + s + r(108, 104, 132, 9, C.brown, 3) + r(114, 113, 126, 37, '#a97450', 0);
  const phone = (s, w, h) => r(0, 0, w, h, C.ink, 9) + r(4, 9, w - 8, h - 18, C.paper, 3) + s;
  const train = () => p('M0 14 C0 4 6 0 16 0 L150 0 L150 62 L0 62 Z', C.red) + r(0, 40, 150, 6, '#fff', 0) + [22, 56, 90].map(x => r(x, 11, 24, 21, C.sky, 3)).join('') + r(123, 9, 20, 53, '#a93226', 2) + r(127, 13, 12, 20, C.sky, 2) + c(28, 66, 8, C.ink) + c(56, 66, 8, C.ink) + c(120, 66, 8, C.ink);

  const A = {
    // касса или центр обслуживания: покупатель, сотрудник, стойка
    desk: () => desk('KUNDENCENTER', g(70, 82, oma(), 1.05) + g(98, 92, paper(24, 14), 1, -8)),
    station: () => desk('REISEZENTRUM', g(70, 82, opa(), 1.05) + g(99, 91, card(26, 16, C.teal), 1, -8)),
    amt: () => desk('AMT', g(70, 82, oma({ coat: C.amber }), 1.05) + g(97, 86, paper(22, 26, 1), 1, 8)),
    // спросить
    ask: () => r(0, 0, 240, 150, C.sand, 0) + floor() + g(58, 86, oma(), 1.05) + g(188, 86, clerk(), 1.05) + bubble(76, 10, 88, 38, t(120, 34, 'Ticket?', 16, C.teal, mid), 1),
    // документы: удостоверение и карта банка
    docs: () => r(0, 0, 240, 150, C.sky, 0) + g(44, 38, ausweis(), 1.3, -4) + g(140, 68, card(74, 47, C.teal, 'BANK'), 1.15, 6) + ok(212, 28),
    bank: () => r(0, 0, 240, 150, C.sky, 0) + g(62, 32, card(100, 64, C.teal, 'BANK') + t(7, 46, 'DE12 3456 …', 9, '#fff'), 1.2, -3) + euro(192, 108, 17) + euro(212, 92, 13),
    // справка ведомства
    proof: () => r(0, 0, 240, 150, C.sand, 0) + g(50, 14, paper(88, 118, 1) + t(8, 32, 'BESCHEID', 12, C.ink) + lines(8, 42, 72, 6) + c(66, 100, 12, 'none', `stroke="${C.blue}" stroke-width="2.5"`) + t(66, 103, 'AMT', 7, C.blue, mid), 1, -3) + g(150, 58, ausweis(), 1.05, 5) + ok(212, 30),
    photo: () => r(0, 0, 240, 150, C.sky, 0) + r(78, 18, 84, 112, C.paper, 5, `stroke="${C.grey}" stroke-width="1.5"`) + r(86, 26, 68, 84, '#cfdbe2', 2) + `<svg x="86" y="26" width="68" height="84" viewBox="0 0 68 84">${g(34, 52, oma(), 1.05)}</svg>` + t(120, 124, '35 × 45 mm', 9, C.ink, mid),
    // анкета и подпись
    form: () => r(0, 0, 240, 150, C.sand, 0) + g(56, 12, paper(112, 126, 1) + t(9, 31, 'BESTELLUNG', 11, C.ink) + [42, 60, 78].map((y, i) => r(9, y, 94, 13, i === 2 ? '#fff3cf' : '#f4f1e8', 3, `stroke="${C.grey}"`) + r(13, y + 5, [52, 64, 40][i], 3.4, C.blue, 1.7)).join('') + ln('M14 112 C22 100 26 118 34 108 C40 102 44 114 58 106', C.blue, 2.4) + ln('M10 117 L74 117', C.grey, 1.2), 1) + g(132, 110, r(0, -5, 62, 10, C.amber, 2) + p('M0 -5 L-13 0 L0 5 Z', C.skin2) + p('M-8.5 -2 L-13 0 L-8.5 2 Z', C.ink) + r(56, -5, 9, 10, C.red, 2), 1, -38),
    online: () => r(0, 0, 240, 150, C.sky, 0) + r(50, 18, 140, 92, C.ink, 8) + r(57, 25, 126, 74, C.paper, 3) + r(57, 25, 126, 13, C.teal, 3) + t(64, 35, 'www', 9, '#fff') + r(66, 47, 70, 7, '#d5cfbf', 3) + r(66, 60, 50, 7, '#d5cfbf', 3) + r(66, 76, 62, 16, C.green, 5) + t(97, 88, 'Bestellen', 10, '#fff', mid) + r(108, 110, 24, 10, '#7d776a', 0) + r(88, 119, 64, 6, C.ink, 3) + p('M122 82 l0 25 l6 -6 l5 11 l5 -2.5 l-5 -10 l8 -1 Z', '#fff', `stroke="${C.ink}" stroke-width="2"`),
    // отправить и получить письмо
    send: () => r(0, 0, 240, 150, C.mint, 0) + floor('#cfe0c8') + g(154, 40, box(), 1.05) + g(66, 80, opa(), 1.08) + g(104, 58, envelope(48, 31), 1, -10) + ln('M84 100 Q98 100 108 90', C.blue, 12) + c(111, 87, 6.5, C.skin),
    arrive: () => r(0, 0, 240, 150, C.sand, 0) + g(48, 34, envelope(118, 80) + r(12, 58, 48, 4, '#d5cfbf', 2) + r(12, 66, 36, 4, '#d5cfbf', 2), 1, -4) + g(122, 64, card(82, 52, C.teal, 'TICKET'), 1.05, 7) + ok(212, 30),
    // сама карта и телефон
    chip: () => r(0, 0, 240, 150, C.mint, 0) + g(56, 26, card(112, 70, C.teal, '') + t(8, 18, 'Deutschlandticket', 11, '#fff') + t(8, 56, 'O. PETRENKO', 9, '#fff'), 1.15, -4) + p('M150 150 C146 120 158 104 178 100 C190 98 196 106 190 114 L182 124 C196 124 202 134 204 150 Z', C.skin),
    phone: () => r(0, 0, 240, 150, C.sky, 0) + g(82, 10, phone(r(4, 9, 68, 16, C.teal, 2) + t(38, 20, 'TICKET', 9, '#fff', mid) + qr(13, 34, 5.6) + lines(13, 94, 50, 2), 76, 130), 1) + ok(182, 34),
    call: () => r(0, 0, 240, 150, C.sky, 0) + g(82, 10, phone(r(4, 9, 68, 16, C.teal, 2) + r(16, 38, 44, 44, C.ok || '#3a9d5d', 22) + '<path d="M29 50 q-3 6 5 14 q8 8 14 5 l2 -4 l-6 -5 l-4 3 q-6 -4 -8 -9 l3 -4 l-4 -6 z" fill="#fff"/>' + lines(13, 94, 50, 2), 76, 130), 1),
    talk: () => r(0, 0, 240, 150, C.sand, 0) + floor() + g(58, 86, oma(), 1.05) + g(188, 86, clerk(), 1.05) + bubble(76, 10, 88, 38, t(120, 36, '?', 24, C.teal, mid), 1),
    nophone: () => r(0, 0, 240, 150, C.sand, 0) + g(26, 24, phone(lines(12, 26, 38, 5), 62, 106), 1) + no(84, 32) + ln('M104 78 L128 78 M120 70 L129 78 L120 86', C.ink, 4) + g(142, 48, card(80, 52, C.teal, 'TICKET'), 1.05, -3) + ok(222, 50),
    // сроки и деньги
    first: () => r(0, 0, 240, 150, C.mint, 0) + g(66, 26, cal('1', C.teal, 'START'), 1.2),
    tenth: () => r(0, 0, 240, 150, C.rose, 0) + g(66, 26, cal('10', C.red, 'KÜNDIGEN'), 1.2),
    cancel: () => r(0, 0, 240, 150, C.rose, 0) + g(66, 14, paper(104, 122, 1) + t(9, 34, 'KÜNDIGUNG', 13, C.red) + lines(9, 46, 86, 5) + ln('M14 106 C22 94 26 112 34 102 C40 96 46 108 60 100', C.blue, 2.4), 1, -2) + g(152, 66, envelope(58, 38), 1, 8),
    pay: () => r(0, 0, 240, 150, C.sand, 0) + g(28, 30, card(104, 66, C.blue, 'KONTO'), 1.05, -4) + ln('M144 72 L170 72 M161 63 L171 72 L161 81', C.ink, 4) + euro(198, 72, 24) + r(182, 106, 34, 6, C.sand2, 3),
    save: () => r(0, 0, 240, 150, C.mint, 0) + g(70, 86, oma(), 1.05) + euro(150, 90, 26) + euro(188, 104, 17) + euro(160, 50, 14) + ln('M196 26 L196 66 M184 55 L196 67 L208 55', C.green, 6),
    // поездка и проверка
    ride: () => r(0, 0, 240, 150, C.sky, 0) + c(206, 28, 13, C.yellow) + floor('#cfe0c8') + r(0, 126, 240, 4, '#7d776a', 0) + g(66, 52, train(), 1.05) + g(38, 88, oma(), 0.95),
    check: () => r(0, 0, 240, 150, C.sky, 0) + r(24, 14, 74, 50, '#fff', 6) + r(144, 14, 74, 50, '#fff', 6) + g(62, 88, opa(), 1.05) + g(184, 88, clerk({ cap: C.ink }), 1.05) + g(98, 86, card(44, 28, C.teal), 1, -8) + g(96, 112, ausweis(), 0.56, 4),
    // инвалидность
    pass: () => r(0, 0, 240, 150, C.mint, 0) + g(46, 26, r(0, 0, 124, 82, '#e7efe2', 7, `stroke="${C.green}" stroke-width="2"`) + p('M76 1 L116 1 a7 7 0 0 1 7 7 L123 74 a7 7 0 0 1 -7 7 L42 81 Z', '#f0b48c') + t(8, 16, 'Schwerbehinderten-', 9, C.ink) + t(8, 27, 'ausweis', 9, C.ink) + r(8, 35, 26, 33, '#fff', 2) + c(21, 47, 7, C.skin) + p('M10 68 C10 57 32 57 32 68 Z', C.blue) + t(50, 50, 'G', 15, C.ink) + t(50, 70, 'GdB 70', 11, C.ink), 1.15, -3) + ok(212, 28),
    doctor: () => r(0, 0, 240, 150, C.sky, 0) + floor() + g(182, 86, clerk({ coat: '#fff', hair: C.brown }) + ln('M-9 14 C-9 34 9 34 9 14', C.ink, 2.2) + c(0, 30, 3.4, C.teal), 1.08) + g(60, 86, opa(), 1.05) + g(98, 78, paper(40, 48, 1) + lines(6, 20, 28, 3), 1, -4),
    stamp: () => r(0, 0, 240, 150, C.sand, 0) + g(36, 24, r(0, 0, 118, 80, '#fffefa', 6, `stroke="${C.grey}" stroke-width="1.5"`) + t(9, 18, 'BEIBLATT', 11, C.ink) + lines(9, 28, 52, 5) + r(72, 26, 38, 44, C.green, 3, 'stroke="#fff" stroke-width="2" stroke-dasharray="4 3"') + t(91, 44, 'WERT', 8.5, '#fff', mid) + t(91, 54, 'MARKE', 8.5, '#fff', mid) + t(91, 65, '2027', 8.5, '#fff', mid), 1.2, -3) + euro(206, 112, 16),
    together: () => r(0, 0, 240, 150, C.mint, 0) + floor('#cfe0c8') + g(88, 84, oma(), 1.05) + g(146, 80, man({ hair: C.brown, coat: C.blue }), 1.08) + r(26, 30, 40, 40, C.teal, 8) + t(46, 60, 'B', 28, '#fff', mid) + ok(208, 40),
    wait: () => r(0, 0, 240, 150, C.sand, 0) + c(120, 75, 52, C.paper, `stroke="${C.teal}" stroke-width="6"`) + [0, 90, 180, 270].map(a => `<g transform="rotate(${a} 120 75)">${r(118, 30, 4, 10, C.ink, 2)}</g>`).join('') + ln('M120 75 L120 48', C.ink, 5) + ln('M120 75 L142 86', C.ink, 5) + c(120, 75, 5, C.red),
    think: () => r(0, 0, 240, 150, C.sand, 0) + g(74, 86, oma(), 1.1) + c(118, 62, 4, C.paper) + c(130, 50, 6, C.paper) + r(140, 14, 82, 54, C.paper, 20, `stroke="${C.grey}" stroke-width="1.5"`) + t(181, 54, '?', 38, C.teal, mid) + euro(172, 104, 14) + g(192, 92, card(40, 26, C.teal), 1),
    lost: () => r(0, 0, 240, 150, C.rose, 0) + g(66, 86, opa(), 1.1) + g(130, 24, r(0, 0, 76, 48, 'none', 7, `stroke="${C.red}" stroke-width="3" stroke-dasharray="7 6"`) + t(38, 34, '?', 28, C.red, mid), 1, 4) + g(150, 88, r(0, 0, 22, 44, C.ink, 5) + r(3, 6, 16, 30, C.sky, 1), 1, 12) + ln('M184 96 Q192 108 186 122 M194 90 Q206 108 196 128', C.teal, 3),
    machine: () => r(0, 0, 240, 150, C.sky, 0) + floor() + r(132, 14, 74, 118, C.teal, 7) + r(141, 23, 56, 36, C.paper, 3) + t(169, 46, 'TICKETS', 10, C.teal, mid) + r(141, 66, 26, 20, '#cfe0dc', 2) + r(175, 68, 20, 5, C.ink, 2) + r(141, 98, 56, 18, C.ink, 3) + r(152, 100, 32, 22, C.paper, 1, `stroke="${C.grey}"`) + g(72, 84, oma(), 1.1) + ln('M92 104 Q112 104 138 80', C.red, 12) + c(141, 77, 6.5, C.skin),
    licence: () => r(0, 0, 240, 150, C.sand, 0) + g(34, 34, r(0, 0, 90, 58, C.rose, 6, `stroke="#d08a8a" stroke-width="2"`) + t(8, 15, 'FÜHRERSCHEIN', 8.5, C.blue) + r(8, 21, 23, 29, '#fff', 2) + c(19.5, 31, 6, C.skin) + p('M10 50 C10 41 29 41 29 50 Z', C.blue) + lines(38, 24, 42, 3, '#d3a9a9'), 1, -5) + ln('M136 72 L160 72 M151 63 L161 72 L151 81', C.ink, 4) + g(168, 50, card(58, 40, C.teal, 'TICKET'), 1, 5),
    fake: () => r(0, 0, 240, 150, C.rose, 0) + r(50, 22, 140, 92, C.ink, 8) + r(57, 29, 126, 74, C.paper, 3) + r(57, 29, 126, 13, C.red, 3) + t(120, 76, '9,99 € ???', 19, C.red, mid) + r(108, 114, 24, 10, '#7d776a', 0) + r(88, 123, 64, 6, C.ink, 3) + no(192, 26),
  };
  window.TRIP_ART = id => A[id] ? `<svg viewBox="0 0 240 150" aria-hidden="true" focusable="false">${A[id]()}</svg>` : '';
  window.TRIP_ART.ids = Object.keys(A);
})();
