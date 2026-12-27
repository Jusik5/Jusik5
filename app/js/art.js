/* Объёмные рисунки «Опоры» и сплошные значки нижней строки. Поле рисунка 120×90.
   UI-функции: ART.pic(имя, поле) — рисунок на пастельном поле (n сиреневое, y кремовое, s голубое, t бумажное, h без поля); ART.st(имя) — значок. */
(function () {
const YES = window.LANG === 'uk' ? 'Так' : 'Да';
const S={
day:'<path d="M7 3h14a4 4 0 0 1 4 4v1H3V7a4 4 0 0 1 4-4zM3 10h22v11a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM8 13.500v2.500h3v-2.500zm4.500 0v2.500h3v-2.500zm4.500 0v2.500h3v-2.500zM8 18.500V21h3v-2.500zm4.500 0V21h3v-2.500z" fill-rule="evenodd"/>',
find:'<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="3.4"/><path d="M18 18l6 6" stroke="currentColor" stroke-width="3.800" stroke-linecap="round"/>',
all:'<path d="M5.5 3h5A2.5 2.5 0 0 1 13 5.5v5a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 3 10.500v-5A2.500 2.500 0 0 1 5.500 3zM18 3h5a2.500 2.500 0 0 1 2.500 2.500v5A2.500 2.500 0 0 1 23 13h-5a2.500 2.500 0 0 1-2.500-2.500v-5A2.500 2.500 0 0 1 18 3zM5.500 15.500h5A2.500 2.500 0 0 1 13 18v5a2.500 2.500 0 0 1-2.500 2.500h-5A2.500 2.500 0 0 1 3 23v-5a2.500 2.500 0 0 1 2.500-2.500zM18 15.500h5a2.500 2.500 0 0 1 2.500 2.500v5a2.500 2.500 0 0 1-2.500 2.500h-5a2.500 2.500 0 0 1-2.500-2.500v-5a2.500 2.500 0 0 1 2.500-2.500z"/>',
back:'<path d="M17 6l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
bubbles:'<path d="M6 3h11a4 4 0 0 1 4 4v1h-6a5 5 0 0 0-5 5v3l-4 3.4V16a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z"/><path d="M15 10h7a4 4 0 0 1 4 4v4a4 4 0 0 1-3 3.9V26l-4.6-4H15a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3z"/>',
say:'<path d="M3 10h6l8-6v20l-8-6H3zM20 9c4 2 4 8 0 10v-3c1-1 1-3 0-4zM21 4c8 3 8 17 0 20v-3c5-3 5-11 0-14z"/>',
tel:'<path d="M8 2L3 6c-1 9 10 20 19 20l4-5-6-5-4 3c-3-1-6-4-7-7l3-4z"/>'};
/* Объёмные рисунки: img/pic/<имя>.webp, нарезаны tools/cut-pics.py. Надписи — поверх, живым текстом на языке приложения. */
const t = (c, x, y, size, s, turn, skew) => `<text class="${c}" text-anchor="middle" style="font-size:${size}px" transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}${skew ? ` skewY(${skew})` : ''}">${s}</text>`;
const leaf = (n, sub) => t('tr', 55, sub ? 52 : 61, sub ? 27 : 32, n) + (sub ? t('tn', 54, 70, 16, sub) : '');
const OVER = {
  talk: t('tn', 44, 42, YES.length > 2 ? 23 : 28, YES) + t('tp', 91, 59, 20, 'Ja'),
  book: t('tr', 39, 42, 20, '\u0410\u0430', 3) + t('tn', 82, 41, 20, 'ß', -3),
  sheet: leaf(4, 2028), cal1: leaf(1), cal10: leaf(10),
  abc: t('tp', 47, 36, 21, '\u0410', 0, 12) + t('tn', 27, 67, 19, '\u0411', 0, 12) + t('tp', 67, 70, 19, '\u0412', 0, 12),
  numbers: t('tr', 38, 72, 19, 1, 0, 6) + t('tr', 67, 58, 16, 2, 0, 6) + t('tr', 87, 41, 15, 3, 0, 6), bahn: t('tp', 56, 53, 32, '%', 5) };
const FILE = { cal1: 'sheet', cal10: 'sheet' };
const pic = (k, g) => `<span class="pic g-${g || 's'}" aria-hidden="true"><svg viewBox="0 0 120 90"><image href="img/pic/${FILE[k] || k}.webp" width="120" height="90"/>${OVER[k] || ''}</svg></span>`;
const st = k => `<svg class="st" viewBox="0 0 28 28" aria-hidden="true">${S[k]}</svg>`;
window.ART = { pic, st };
})();
