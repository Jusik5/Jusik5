/* Создано tools/build-uk.js — не править вручную. */
/* Хранилище: все данные лежат только на устройстве пользователя (localStorage). */
(function () {
  const KEY = 'opora.v1';

  const CATS = {
    // расходы
    food:      { n: 'Продукти', de: 'Lebensmittel', ic: 'shopping-basket', c: '#2c9c8f', t: 'exp' },
    rent:      { n: 'Житло', de: 'Miete', ic: 'house', c: '#3c6fb4', t: 'exp' },
    energy:    { n: 'Світло і газ', de: 'Strom / Gas', ic: 'zap', c: '#e8a33d', t: 'exp' },
    phone:     { n: 'Зв’язок', de: 'Telefon / Internet', ic: 'smartphone', c: '#8a63c9', t: 'exp' },
    health:    { n: 'Здоров’я', de: 'Gesundheit / Apotheke', ic: 'pill', c: '#d2564b', t: 'exp' },
    transport: { n: 'Транспорт', de: 'Verkehr', ic: 'bus', c: '#4f8a3a', t: 'exp' },
    clothes:   { n: 'Одяг', de: 'Kleidung', ic: 'shirt', c: '#c0619f', t: 'exp' },
    home:      { n: 'Дім і побут', de: 'Haushalt', ic: 'wrench', c: '#7a8b99', t: 'exp' },
    leisure:   { n: 'Дозвілля', de: 'Freizeit', ic: 'smile', c: '#e07f3a', t: 'exp' },
    gifts:     { n: 'Подарунки', de: 'Geschenke', ic: 'gift', c: '#b0457a', t: 'exp' },
    other:     { n: 'Інше', de: 'Sonstiges', ic: 'package', c: '#8d8472', t: 'exp' },
    // доходы
    pension:   { n: 'Пенсія', de: 'Rente', ic: 'banknote', c: '#2c7a4b', t: 'inc' },
    grusi:     { n: 'Ґрундзіхерунґ', de: 'Grundsicherung', ic: 'landmark', c: '#3f9a63', t: 'inc' },
    wohngeld:  { n: 'Вонґельд', de: 'Wohngeld', ic: 'house', c: '#5aa87a', t: 'inc' },
    pflege:    { n: 'Пфлеґеґельд', de: 'Pflegegeld', ic: 'hand-heart', c: '#6bb58b', t: 'inc' },
    income:    { n: 'Інший дохід', de: 'Sonstige Einnahmen', ic: 'coins', c: '#86c29f', t: 'inc' },
  };

  const blank = () => ({
    v: 1,
    settings: { font: 1, theme: 'light', motion: true, simple: true, welcomed: false },
    profile: {}, docs: {}, situation: {}, remDone: {},
    tx: [], budgets: {}, recurring: [], goals: [], shopping: [], events: [], favs: [],
  });

  let state = blank();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = Object.assign(blank(), JSON.parse(raw));
    state.settings = Object.assign(blank().settings, state.settings);
  } catch (e) { console.warn('Не вдалося прочитати дані', e); }

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn(e); } };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ym = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const today = () => ymd(new Date());

  const Store = {
    CATS, uid, ymd, ym, today,
    get s() { return state; },
    save,
    catsOf: t => Object.keys(CATS).filter(k => CATS[k].t === t),

    upsert(list, obj) {
      const arr = state[list];
      if (!obj.id) { obj.id = uid(); arr.push(obj); }
      else { const i = arr.findIndex(x => x.id === obj.id); if (i >= 0) arr[i] = obj; else arr.push(obj); }
      save(); return obj;
    },
    remove(list, id) { state[list] = state[list].filter(x => x.id !== id); save(); },

    monthTx(m) { return state.tx.filter(t => t.date.slice(0, 7) === m).sort((a, b) => b.date.localeCompare(a.date) || (b.ts || 0) - (a.ts || 0)); },
    totals(m) {
      let inc = 0, exp = 0; const byCat = {};
      for (const t of state.tx) {
        if (t.date.slice(0, 7) !== m) continue;
        if (t.type === 'inc') inc += t.amount; else { exp += t.amount; byCat[t.cat] = (byCat[t.cat] || 0) + t.amount; }
      }
      return { inc, exp, bal: inc - exp, byCat };
    },
    /** Регулярные платежи месяца с отметкой «оплачено». */
    recurringFor(m) {
      return state.recurring.map(r => ({ ...r, paid: state.tx.some(t => t.recId === r.id && t.date.slice(0, 7) === m) }))
        .sort((a, b) => a.day - b.day);
    },
    /** Сколько ещё предстоит заплатить (расходы) и получить (доходы) по регулярным в этом месяце. */
    pending(m) {
      let exp = 0, inc = 0;
      for (const r of Store.recurringFor(m)) if (!r.paid) { if (r.type === 'inc') inc += r.amount; else exp += r.amount; }
      return { exp, inc };
    },
    payRecurring(r, m) {
      const [y, mo] = m.split('-').map(Number);
      const last = new Date(y, mo, 0).getDate();
      Store.upsert('tx', { type: r.type, cat: r.cat, amount: r.amount, note: r.name, recId: r.id, date: `${m}-${pad(Math.min(r.day, last))}`, ts: Date.now() });
    },
    unpayRecurring(r, m) { state.tx = state.tx.filter(t => !(t.recId === r.id && t.date.slice(0, 7) === m)); save(); },

    toggleFav(id) { const i = state.favs.indexOf(id); if (i >= 0) state.favs.splice(i, 1); else state.favs.push(id); save(); return i < 0; },

    exportJSON() { return JSON.stringify(state, null, 2); },
    importJSON(text) {
      const d = JSON.parse(text);
      if (!d || typeof d !== 'object' || !Array.isArray(d.tx)) throw new Error('Це не файл резервної копії «Опори»');
      state = Object.assign(blank(), d); state.settings = Object.assign(blank().settings, d.settings); save();
    },
    exportCSV() {
      const rows = [['Дата', 'Тип', 'Категорія', 'Kategorie', 'Сума EUR', 'Нотатка']];
      for (const t of [...state.tx].sort((a, b) => a.date.localeCompare(b.date))) {
        const c = CATS[t.cat] || CATS.other;
        rows.push([t.date, t.type === 'inc' ? 'Дохід' : 'Витрата', c.n, c.de, t.amount.toFixed(2).replace('.', ','), t.note || '']);
      }
      return '﻿' + rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(';')).join('\r\n');
    },
    /** Объединить с данными другого устройства: ничего не удаляет. Возвращает число добавленных записей. */
    merge(other) {
      let added = 0;
      for (const list of ['tx', 'recurring', 'goals', 'shopping', 'events']) {
        const have = new Set(state[list].map(x => x.id));
        for (const x of other[list] || []) if (x && x.id && !have.has(x.id)) { state[list].push(x); added++; }
      }
      state.favs = [...new Set([...(state.favs || []), ...(other.favs || [])])];
      // незаполненные поля берём с другого устройства, заполненные здесь — не трогаем
      for (const key of ['profile', 'situation', 'budgets', 'remDone']) {
        const mine = state[key] = state[key] || {}, theirs = other[key] || {};
        for (const k of Object.keys(theirs)) if (mine[k] == null || mine[k] === '') mine[k] = theirs[k];
      }
      const docs = state.docs = state.docs || {};
      for (const k of Object.keys(other.docs || {})) if (!docs[k]) docs[k] = other.docs[k];
      save(); return added;
    },
    reset() { state = blank(); save(); },
  };
  window.Store = Store;
})();
