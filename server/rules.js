// Проверка текста, имени и фото. Без базы и сети — легко проверять тестами.
const OK_SITES = ['bahn.de', 'arbeitsagentur.de', 'jobcenter.digital', 'deutsche-rentenversicherung.de', 'germany4ukraine.de', 'bamf.de', 'bund.de', 'verbraucherzentrale.de', '116117.de', 'kleinanzeigen.de', 'dhl.de', 'deutschlandticket.de'];
const TLD = 'com|de|net|org|ru|ua|su|by|kz|info|eu|me|io|link|top|shop|xyz|online|site|app|biz|cc|club|store|live|pro|vip|click|ly|gl|gg|to|tv|co|at|ch|pl|uk|us|cn|nl|fr|it|cz|sk|lt|lv|ee|ro|bg|hu|tr|digital|berlin|koeln|hamburg|bayern|space|website|page|dev|ai|win|bet|icu|sbs|cyou|cfd|rest|monster|buzz|fun|lol|bond|quest|homes|support|help|life|world|today|services|finance|bank|money|loan|cash|tech|cloud|host|ink|ws|pw|tk|ml|ga|cf|gq|рф|укр|рус|бел';
const SITE = new RegExp(`(?:https?:\\/\\/|www\\.)[^\\s]+|(?<![\\p{L}\\d_-])(?:[\\p{L}\\d_-]{1,63}\\.){1,6}(?:(?:${TLD})(?![\\p{L}\\d_-])(?:\\/[^\\s]*)?|[a-z]{2,24}\\/[^\\s]*)`, 'gu');
const COM = /(?<![\p{L}\d_-])[a-z\d_-]{1,63}\.(?:com|net|org)(?![\p{L}\d_-])/iu;

/* Убираем невидимые и управляющие знаки и лишние знаки над буквами. Длину режем до normalize: на огромной строке он работает минутами */
const clean = s => String(s == null ? '' : s).slice(0, 6000).replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u00AD\u200B-\u200F\u2028-\u202E\u2060-\u206F\uFEFF]/g, '').replace(/(\p{M}{2})\p{M}+/gu, '$1').normalize('NFC');
const line = (s, max) => [...clean(s).replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();

function badLink(text) {
  const t = text.replace(/[\u3002\uFF0E\uFF61\u2024]/g, '.').replace(/\s*\(?(?:точка|крапка|dot|punkt)\)?\s*(?=(?:com|de|ru|net|org|ua)\b)/gi, '.');
  for (const m of t.match(SITE) || []) {
    const host = m.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split(/[/?#:]/)[0].toLowerCase().replace(/\.+$/, '');
    if (/@/.test(m) || !OK_SITES.some(o => host === o || host.endsWith('.' + o))) return true;
  }
  return COM.test(t) || /https?:|www\./i.test(t.replace(SITE, '')) || /[^\s@]{1,64}@[^\s@.]{1,64}\.[^\s@]{2,}/.test(t);
}
/* счёт: код страны и его точная длина, между знаками — до трёх пробелов, точек или дефисов */
const LEN = { DE: 22, AT: 20, CH: 21, LI: 21, LU: 20, NL: 18, BE: 16, FR: 27, IT: 27, ES: 24, PT: 25, PL: 28, UA: 29, CZ: 24, SK: 24, LT: 20, LV: 21, EE: 20, GB: 22, IE: 22, BG: 22, RO: 24, HU: 28, HR: 21, GR: 27, SE: 24, DK: 18, FI: 18, TR: 26, MD: 24, GE: 22, MT: 31, CY: 28 };
const SEP = /[\s.\-/]/;
function iban(text) {
  const T = text.toUpperCase();
  for (const m of T.matchAll(/(?<![A-Z\d])([A-Z]{2})(?=[\s.\-/]{0,3}\d)/g)) {
    const n = LEN[m[1]]; if (!n) continue;
    let s = '', gap = 0; for (let i = m.index; i < T.length && s.length < n && gap < 4; i++) { if (/[A-Z\d]/.test(T[i])) { s += T[i]; gap = 0; } else if (SEP.test(T[i])) gap++; else break; }
    if (s.length < n || !/^..\d\d/.test(s) || (m[1] === 'DE' && /\D/.test(s.slice(2)))) continue;
    let r = 0; for (const c of s.slice(4) + s.slice(0, 4)) r = Number(String(r) + (/\d/.test(c) ? c : c.charCodeAt(0) - 55)) % 97; if (r === 1) return true;
  }
  return false;
}
function card(text) {
  for (const m of text.match(/(?<![\d+])(?<!\d[\s.\-/]{1,3})(?:\d[\s.\-/]{0,3}){14,15}\d(?![\s.\-/]{0,3}\d)/g) || []) {
    const d = m.replace(/\D/g, ''); if (!/^(?:(?:4|5[1-5]|2[2-7]|6)\d{14,}$|3[47]\d{13}$)/.test(d) || (d.length === 15 && d[0] !== '3')) continue;
    let s = 0; for (let i = 0; i < d.length; i++) { let x = +d[d.length - 1 - i]; if (i % 2) { x *= 2; if (x > 9) x -= 9; } s += x; } if (s % 10 === 0) return true;
  }
  return false;
}
/* почему сообщение нельзя отправить: '' | link | bank */
const problem = text => iban(text) || card(text) ? 'bank' : badLink(text) ? 'link' : '';

/* имя: не пустое, не похоже на службу или модератора */
const LOOK = { a: 'а', b: 'в', c: 'с', e: 'е', h: 'н', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у', i: 'і' };
function badName(n) {
  if ([...n].length < 2 || !/\p{L}/u.test(n)) return 'short';
  const low = n.toLowerCase(), ru = low.replace(/[a-z]/g, c => LOOK[c] || c);
  if (/модер|админ|адмін|поддержк|підтримк|опора|полици|поліці/.test(ru) || /moder|admin|support|opora|nephrite|polizei|sozialamt|jobcenter/.test(low)) return 'name';
  return problem(n) || /\d{5,}/.test(n.replace(/[\s-]/g, '')) ? 'name' : '';
}

/* JPEG: убираем EXIF (в нём бывают координаты съёмки) и всё лишнее; null — не картинка или слишком большая */
function jpeg(b) {
  if (!Buffer.isBuffer(b) || b.length < 200 || b.length > 400000 || b[0] !== 0xFF || b[1] !== 0xD8) return null;
  const out = [b.subarray(0, 2)]; let i = 2, size = false;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xFF) return null;
    const m = b[i + 1]; if (m === 0xFF) { i++; continue; }
    if (m === 0xD9 || m === 0xD8 || (m >= 0xD0 && m <= 0xD7) || m === 0x01) return null;
    const len = b.readUInt16BE(i + 2); if (len < 2 || i + 2 + len > b.length) return null;
    if ((m >= 0xC0 && m <= 0xCF) && ![0xC4, 0xC8, 0xCC].includes(m)) { if (len < 9) return null; const h = b.readUInt16BE(i + 5), w = b.readUInt16BE(i + 7); if (!h || !w || h > 2400 || w > 2400) return null; size = true; }
    if (m === 0xDA) { // сам рисунок: идём до следующей служебной отметки, чтобы не пропустить второй снимок со своими координатами
      if (!size) return null; let k = i + 2 + len; while (k + 1 < b.length && !(b[k] === 0xFF && b[k + 1] !== 0 && !(b[k + 1] >= 0xD0 && b[k + 1] <= 0xD7) && b[k + 1] !== 0xFF)) k++;
      if (k + 1 >= b.length) return null; out.push(b.subarray(i, k)); if (b[k + 1] === 0xD9) { out.push(b.subarray(k, k + 2)); return Buffer.concat(out); } i = k; continue;
    }
    if (!(m >= 0xE1 && m <= 0xEF) && m !== 0xFE) out.push(b.subarray(i, i + 2 + len));
    i += 2 + len;
  }
  return null;
}
module.exports = { clean, line, problem, badName, jpeg };
