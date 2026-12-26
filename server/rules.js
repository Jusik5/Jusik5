// Проверка текста, имени и фото. Без базы и сети — легко проверять тестами.
const OK_SITES = ['bahn.de', 'arbeitsagentur.de', 'jobcenter.digital', 'deutsche-rentenversicherung.de', 'germany4ukraine.de', 'bamf.de', 'bund.de', 'verbraucherzentrale.de', '116117.de', 'kleinanzeigen.de', 'dhl.de', 'deutschlandticket.de'];
const TLD = 'com|de|net|org|ru|ua|su|by|kz|info|eu|me|io|link|top|shop|xyz|online|site|app|biz|cc|club|store|live|pro|vip|click|ly|gl|gg|to|tv|co|at|ch|pl|uk|us|cn|digital|berlin|koeln|hamburg|bayern|space|website|page|dev|ai|win|bet|рф|укр';
const SITE = new RegExp(`(?:https?:\\/\\/|www\\.)[^\\s]+|(?<![\\p{L}\\d_-])(?:[\\p{L}\\d_-]+\\.)+(?:${TLD})(?![\\p{L}\\d_-])(?:\\/[^\\s]*)?`, 'giu');

/* невидимые и управляющие символы, перевороты текста, лишние пробелы */
const clean = s => String(s == null ? '' : s).normalize('NFC').replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u00AD\u200B-\u200F\u2028-\u202E\u2060-\u206F\uFEFF]/g, '').replace(/([\u0300-\u036F]{2})[\u0300-\u036F]+/g, '$1');
const line = (s, max) => [...clean(s).replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();

function badLink(text) {
  const t = text.replace(/\s*\(?(?:точка|крапка|dot|punkt)\)?\s*(?=(?:com|de|ru|net|org|ua)\b)/gi, '.');
  for (const m of t.match(SITE) || []) {
    const host = m.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split(/[/?#:]/)[0].toLowerCase().replace(/\.+$/, '');
    if (/@/.test(m) || !OK_SITES.some(o => host === o || host.endsWith('.' + o))) return true;
  }
  return /[^\s@]+@[^\s@]+\.[^\s@]{2,}/.test(t) || /(?:^|[^\p{L}])(?:t\.me|wa\.me)\b/iu.test(t);
}
function iban(text) {
  for (const m of text.toUpperCase().match(/\b[A-Z]{2}\d{2}(?:[ -]?[A-Z0-9]){11,30}/g) || []) {
    const s = m.replace(/[ -]/g, '');
    for (let n = Math.min(34, s.length); n >= 15; n--) { const x = s.slice(4, n) + s.slice(0, 4); let r = 0; for (const c of x) r = Number(String(r) + (/\d/.test(c) ? c : c.charCodeAt(0) - 55)) % 97; if (r === 1) return true; }
  }
  return false;
}
function card(text) {
  for (const m of text.match(/(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g) || []) {
    const d = m.replace(/\D/g, ''); if (!/^(4|5[1-5]|2[2-7]|3[47]|6)/.test(d)) continue;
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
    if (m === 0xDA) { const end = b.lastIndexOf(Buffer.from([0xFF, 0xD9])); if (!size || end < i) return null; out.push(b.subarray(i, end + 2)); return Buffer.concat(out); }
    if (!(m >= 0xE1 && m <= 0xEF) && m !== 0xFE) out.push(b.subarray(i, i + 2 + len));
    i += 2 + len;
  }
  return null;
}
module.exports = { clean, line, problem, badName, jpeg };
