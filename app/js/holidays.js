/* Праздники Германии по землям. HOLIDAY(дата, земля) → { n: название, off: магазины закрыты, some: только в части мест } или null. */
(function () {
  const uk = window.LANG === 'uk', T = (r, u) => uk ? u : r, cache = {};
  const key = d => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  /* Пасхальное воскресенье (григорианский календарь) */
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return [Math.floor(n / 31) - 1, n % 31 + 1];
  }
  function year(y, land) {
    const id = y + land; if (cache[id]) return cache[id];
    const out = {}, on = l => l.split(' ').includes(land), [em, ed] = easter(y);
    const add = (m, d, r, u, some) => { out[key(new Date(y, m, d))] = { n: T(r, u), off: true, some: !!some }; };
    add(0, 1, 'Новый год', 'Новий рік');
    if (on('bw by st')) add(0, 6, 'Богоявление', 'Богоявлення');
    if (on('be mv')) add(2, 8, 'Женский день', 'Жіночий день');
    if (land === 'be' && y === 2028) add(5, 17, 'День памяти 17 июня', 'День пам’яті 17 червня');
    add(em, ed - 2, 'Страстная пятница', 'Страсна п’ятниця'); add(em, ed, 'Пасха', 'Великдень'); add(em, ed + 1, 'Пасхальный понедельник', 'Великодній понеділок');
    add(4, 1, 'Праздник труда', 'Свято праці');
    add(em, ed + 39, 'Вознесение', 'Вознесіння'); add(em, ed + 49, 'Троица', 'Трійця'); add(em, ed + 50, 'Духов день', 'Духів день');
    if (on('bw by he nw rp sl')) add(em, ed + 60, 'Праздник Тела Христова', 'Свято Тіла Христового');
    if (on('sl by')) add(7, 15, 'Успение Богородицы', 'Успіння Богородиці', land === 'by');
    if (on('th')) add(8, 20, 'День ребёнка', 'День дитини');
    add(9, 3, 'День немецкого единства', 'День німецької єдності');
    if (on('bb hb hh mv ni sn st sh th')) add(9, 31, 'День Реформации', 'День Реформації');
    if (on('bw by nw rp sl')) add(10, 1, 'День всех святых', 'День усіх святих');
    if (on('sn')) { const d = new Date(y, 10, 22); add(10, 22 - (d.getDay() + 4) % 7, 'День покаяния и молитвы', 'День покаяння і молитви'); }
    add(11, 25, 'Рождество', 'Різдво'); add(11, 26, 'Второй день Рождества', 'Другий день Різдва');
    return cache[id] = out;
  }
  window.HOLIDAY = (d, land) => year(d.getFullYear(), String(land || ''))[key(d)] || null;
})();
