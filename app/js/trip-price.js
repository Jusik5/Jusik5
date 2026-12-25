/* Цена поездки. Точно считаем только билеты с твёрдой ценой (дневные билеты земель, Quer-durchs-Land, Deutschlandticket).
   ICE/IC, FlixTrain и FlixBus продаются по меняющейся цене — для них показываем «от …» и кнопку покупки у перевозчика.
   Земля каждой остановки известна точно: это две первые цифры её номера (de:07211:… — Рейнланд-Пфальц).
   Правила и цены: Deutschlandtarif с 13.12.2026, сайты земель, условия DB от 14.12.2026. Проверено 25.12.2026. */
(function () {
  // base — за одного, more — за каждого следующего, nine — в будни только с 9:00, wd — цена с понедельника по четверг
  const T = [
    { id: 'rp-sl', name: 'Rheinland-Pfalz-Ticket', lands: ['07', '10'], base: 32, more: 10, nine: 1 },
    { id: 'bw', name: 'Baden-Württemberg-Ticket', lands: ['08'], base: 28, more: 9 },
    { id: 'by', name: 'Bayern-Ticket', lands: ['09'], base: 35, more: 12, nine: 1 },
    { id: 'be-bb', name: 'Brandenburg-Berlin-Ticket', lands: ['11', '12'], flat: 36.5, flat27: 37.9, nine: 1 },
    { id: 'he', name: 'Hessenticket', lands: ['06'], flat: 43.5, nine: 1 },
    { id: 'mv', name: 'Mecklenburg-Vorpommern-Ticket', lands: ['13'], base: 28, more: 7, wd: [26, 6], nine: 1 },
    { id: 'ni-hb-hh', name: 'Niedersachsen-Ticket', lands: ['03', '04', '02'], base: 31, more: 9 },
    { id: 'nw', name: '24hTicket NRW', lands: ['05'], one: 39.8, five: 59.8, one27: 41.8, five27: 62.8, day: 1 },
    { id: 'sh-hh', name: 'Schleswig-Holstein-Ticket', lands: ['01', '02'], base: 34, base27: 36, more: 6, nine: 1 },
    { id: 'sn-st-th', name: 'Sachsen-Ticket', names: { 15: 'Sachsen-Anhalt-Ticket', 16: 'Thüringen-Ticket' }, lands: ['14', '15', '16'], base: 37, more: 9, nine: 1 },
    { id: 'quer', name: 'Quer-durchs-Land-Ticket', lands: null, base: 53, more: 14, nine: 1 },
  ];
  const UNTIL = '2027-12-11';
  const RAIL = ['REGIONAL_RAIL', 'REGIONAL_FAST_RAIL', 'SUBURBAN'], LONG = ['HIGHSPEED_RAIL', 'LONG_DISTANCE', 'NIGHT_RAIL'];
  const isFlix = l => /flix/i.test(l.ag) || /^FLX/i.test(l.name);
  const part = (iso, o) => new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: 'Europe/Berlin' }, o)).format(new Date(iso));
  const ymd = iso => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(new Date(iso));
  const hour = iso => Number(part(iso, { hour: '2-digit', hour12: false }).slice(0, 2)) % 24;
  const shift = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return `${y}-${String(Math.floor(n / 31)).padStart(2, '0')}-${String(n % 31 + 1).padStart(2, '0')}`;
  }
  /** Дни, когда дневные билеты действуют с полуночи: выходные, общегерманские праздники, 24 и 31 декабря. */
  function freeDay(d) {
    const wd = new Date(d + 'T12:00:00Z').getUTCDay(); if (wd === 0 || wd === 6) return true;
    if (['01-01', '05-01', '10-03', '12-24', '12-25', '12-26', '12-31'].includes(d.slice(5))) return true;
    const e = easter(Number(d.slice(0, 4))); return [-2, 1, 39, 50].some(n => shift(e, n) === d);
  }
  function cost(t, n, d) {
    const y27 = d >= '2027-01-01', wd = new Date(d + 'T12:00:00Z').getUTCDay();
    if (t.flat) return y27 && t.flat27 || t.flat;
    if (t.one) { const o = y27 ? t.one27 : t.one, f = y27 ? t.five27 : t.five; return n === 1 ? o : Math.min(o * n, f); }
    if (t.wd && wd >= 1 && wd <= 4) return t.wd[0] + t.wd[1] * (n - 1);
    return (y27 && t.base27 || t.base) + t.more * (n - 1);
  }
  /** who: { n: сколько человек, old: всем 65+, bc: '' | '25' | '50', dt: есть Deutschlandticket } */
  function price(it, who, flat) {
    const legs = it.legs.filter(l => !l.w), n = Math.min(5, Math.max(1, who.n || 1));
    if (flat && who.dt) return { kind: 'free' };
    if (!legs.length || ymd(legs[0].s) > UNTIL) return { kind: 'mixed' }; // тариф сменится — старых цен не показываем
    const long = legs.filter(l => LONG.includes(l.m) || isFlix(l)), coach = legs.some(l => l.m === 'COACH'), abroad = legs.some(l => (l.ls || ['?']).includes('?'));
    if (coach || (long.length && long.every(isFlix))) return { kind: 'flix', from: coach ? 0 : 6.99 * n, bus: coach };
    if (long.some(isFlix)) return { kind: 'mixed' };
    if (long.length) return abroad ? { kind: 'mixed' } : { kind: 'from', from: (who.old ? 15.99 : 17.99) * n * (who.bc ? 0.75 : 1), about: !!who.bc };
    const rail = legs.filter(l => RAIL.includes(l.m)); if (!rail.length) return { kind: 'city' };
    if (abroad) return { kind: 'mixed' };
    const a = rail[0], z = rail[rail.length - 1], d = hour(a.s) < 3 ? shift(ymd(a.s), -1) : ymd(a.s), lands = [...new Set([].concat(...rail.map(l => l.ls)))];
    const end = ymd(z.e) === d || (ymd(z.e) === shift(d, 1) && (hour(z.e) < 3));
    const fit = T.filter(t => (!t.lands || lands.every(x => t.lands.includes(x))) && (t.day ? Date.parse(z.e) - Date.parse(a.s) <= 864e5 : end));
    const early = !freeDay(d) && hour(a.s) < 9 && ymd(a.s) === d, best = l => l.map(t => ({ t, eur: cost(t, n, d) })).sort((x, y) => x.eur - y.eur)[0];
    const now = best(fit.filter(t => !early || !t.nine)), later = early ? best(fit) : null, name = x => (x.t.names && x.t.names[a.ls[0]]) || x.t.name;
    if (!now) return later ? { kind: 'later', eur: later.eur, name: name(later), id: later.t.id } : { kind: 'mixed' };
    return { kind: 'exact', eur: now.eur, name: name(now), id: now.t.id, city: legs.length > rail.length && now.t.id !== 'nw', near: (it.km || 0) < 190,
      later: later && later.eur < now.eur ? { eur: later.eur, name: name(later) } : null };
  }
  window.TRIP_PRICE = { RAIL: RAIL.concat(LONG), price, freeDay, cost, easter, T };
})();
