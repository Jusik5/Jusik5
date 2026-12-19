/* Письмо → PDF без интернета и без сторонних библиотек: одна или несколько страниц A4, шрифт Helvetica.
   Немецкие буквы (ä ö ü ß §, €) кодируются в WinAnsi; кириллицы в стандартном шрифте нет — такие буквы считаются и о них сообщается. */
(function () {
  var MAP = { '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, '†': 134, '‡': 135, 'ˆ': 136, '‰': 137, 'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '˜': 152, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159 };
  function enc(s) { var out = '', bad = 0; for (var i = 0; i < s.length; i++) { var ch = s[i], c = s.charCodeAt(i), b = MAP[ch] || (c < 256 && c !== 127 && (c >= 32 || c === 9) ? (c === 9 ? 32 : c) : 0); if (!b) { bad++; b = 63; } out += String.fromCharCode(b); } return { s: out, bad: bad }; }
  var esc = function (s) { return s.replace(/[\\()]/g, '\\$&'); };
  /** Ширина строки в пунктах: меряем на холсте шрифтом, совпадающим по метрикам с Helvetica, с запасом. */
  function measurer(size) {
    var cx = null; try { cx = document.createElement('canvas').getContext('2d'); cx.font = size + 'px Helvetica, Arial, "Liberation Sans", sans-serif'; } catch (e) { }
    return function (t) { return cx ? cx.measureText(t).width * 1.06 : t.length * size * 0.56; };
  }
  function wrap(text, maxW, w) {
    var lines = [];
    text.split('\n').forEach(function (par) {
      if (w(par) <= maxW) { lines.push(par); return; }
      var cur = '';
      par.split(/(\s+)/).forEach(function (tok) {
        if (w(cur + tok) <= maxW) { cur += tok; return; }
        if (cur.trim()) lines.push(cur.replace(/\s+$/, ''));
        cur = tok.replace(/^\s+/, '');
        while (w(cur) > maxW && cur.length > 1) { var k = cur.length - 1; while (k > 1 && w(cur.slice(0, k)) > maxW) k--; lines.push(cur.slice(0, k)); cur = cur.slice(k); }
      });
      lines.push(cur.replace(/\s+$/, ''));
    });
    return lines;
  }
  /** Возвращает { bytes: Uint8Array, bad: сколько букв не удалось записать, pages }. */
  window.makePdf = function (text, opts) {
    opts = opts || {}; var size = opts.size || 11, lead = size * 1.38, W = 595.28, H = 841.89, mx = 70.87, mt = 62, mb = 56;   // поля 25 мм слева — как у делового письма
    text = String(text).replace(/\r/g, ''); if (text.normalize) text = text.normalize('NFC');   // «a» + отдельные точки → одна буква «ä»
    text = text.replace(/[\u2000-\u200A\u202F\u205F\u00A0]/g, ' ').replace(/[\u2010\u2011\u2212]/g, '-').replace(/[\u200B-\u200D\uFEFF]/g, '');
    var lines = wrap(text, W - mx - 56.7, measurer(size)), per = Math.floor((H - mt - mb) / lead), pages = [], bad = 0;
    for (var i = 0; i < lines.length; i += per) pages.push(lines.slice(i, i + per)); if (!pages.length) pages.push(['']);
    var objs = [], add = function (s) { objs.push(s); return objs.length; };
    add('<< /Type /Catalog /Pages 2 0 R >>'); add('');   // 2 — список страниц, заполним ниже
    var font = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'), kids = [];
    pages.forEach(function (pl) {
      var body = 'BT\n/F1 ' + size + ' Tf\n' + lead.toFixed(2) + ' TL\n' + mx.toFixed(2) + ' ' + (H - mt).toFixed(2) + ' Td\n';
      pl.forEach(function (l) { var e = enc(l); bad += e.bad; body += '(' + esc(e.s) + ') Tj\nT*\n'; }); body += 'ET';
      var c = add('<< /Length ' + body.length + ' >>\nstream\n' + body + '\nendstream');
      kids.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /Font << /F1 ' + font + ' 0 R >> >> /Contents ' + c + ' 0 R >>'));
    });
    objs[1] = '<< /Type /Pages /Kids [' + kids.map(function (k) { return k + ' 0 R'; }).join(' ') + '] /Count ' + kids.length + ' >>';
    var out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n', off = [];
    objs.forEach(function (o, i) { off.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var xref = out.length; out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    off.forEach(function (o) { out += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
    out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
    var bytes = new Uint8Array(out.length); for (var j = 0; j < out.length; j++) bytes[j] = out.charCodeAt(j) & 255;
    return { bytes: bytes, bad: bad, pages: pages.length };
  };
})();
