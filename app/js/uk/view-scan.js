/* Создано tools/build-uk.js — не править вручную. */
// Чек: сфотографировать или выбрать снимок → распознать немецкий текст на устройстве → подставить сумму, дату, магазин.
// Распознавание работает без интернета; снимок никуда не отправляется и не сохраняется.
(function () {
  const { ico, esc, toast } = UI;
  let engine = null;   // { M, api }

  const script = src => new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(new Error('load ' + src)); document.head.appendChild(s); });
  const simd = () => { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } };
  async function gunzip(b64) {
    const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const st = new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(st).arrayBuffer());
  }
  async function load() {
    if (engine) return engine;
    await script(simd() ? 'ocr/core-simd.js' : 'ocr/core.js');
    if (!window.__OCR_DEU) await script('ocr/deu.js');
    const M = await window.TesseractCore({ print() { }, printErr() { } });
    M.FS.writeFile('deu.traineddata', await gunzip(window.__OCR_DEU)); window.__OCR_DEU = null;
    const api = new M.TessBaseAPI();
    if (api.Init(null, 'deu', 1) === -1) throw new Error('init');
    api.SetVariable('tessedit_pageseg_mode', String(window.__PSM || 6)); api.SetVariable('preserve_interword_spaces', '1');
    return (engine = { M, api });
  }

  /** Снимок → холст с правильным поворотом, длинная сторона до max пикселей. */
  async function toCanvas(file, max) {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file));
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
    c.getContext('2d', { willReadFrequently: true }).drawImage(bmp, 0, 0, c.width, c.height);
    if (bmp.close) bmp.close();
    return c;
  }
  // повернуть и вырезать; box — вырез в координатах исходника
  const turn = (src, deg, box) => {
    const r = deg * Math.PI / 180, cos = Math.abs(Math.cos(r)), sin = Math.abs(Math.sin(r)), q = box || { x: 0, y: 0, w: src.width, h: src.height }, c = document.createElement('canvas');
    c.width = Math.round(q.w * cos + q.h * sin); c.height = Math.round(q.w * sin + q.h * cos);
    const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.translate(c.width / 2, c.height / 2); g.rotate(r); g.drawImage(src, q.x, q.y, q.w, q.h, -q.w / 2, -q.h / 2, q.w, q.h);
    return c;
  };
  const gray = c => { const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, c.width, c.height).data, g = new Uint8Array(c.width * c.height); for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8; return g; };
  /** Среднее по квадрату вокруг каждой точки (через таблицу сумм). */
  function mean(g, w, h, r) {
    const S = new Float64Array((w + 1) * (h + 1)), out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += g[y * w + x]; S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + row; } }
    for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1); for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1); out[y * w + x] = (S[y1 * (w + 1) + x1] - S[y0 * (w + 1) + x1] - S[y1 * (w + 1) + x0] + S[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0)); } }
    return out;
  }
  /** Где на снимке бумага: самое большое светлое пятно. Если фон тоже светлый — весь снимок. */
  function paper(c) {
    const k = 240 / Math.max(c.width, c.height), s = document.createElement('canvas'); s.width = Math.max(8, Math.round(c.width * k)); s.height = Math.max(8, Math.round(c.height * k));
    s.getContext('2d', { willReadFrequently: true }).drawImage(c, 0, 0, s.width, s.height);
    const w = s.width, h = s.height, g = mean(gray(s), w, h, 2), H = new Array(256).fill(0); g.forEach(v => H[v | 0]++);
    let tot = 0, sB = 0, wB = 0, best = 0, th = 128; for (let i = 0; i < 256; i++) tot += i * H[i];
    for (let i = 0; i < 256; i++) { wB += H[i]; const wF = g.length - wB; if (!wB || !wF) continue; sB += i * H[i]; const d = sB / wB - (tot - sB) / wF, v = wB * wF * d * d; if (v > best) { best = v; th = i; } }
    const lab = new Uint8Array(w * h); let top = null;
    for (let i = 0; i < g.length; i++) { if (lab[i] || g[i] <= th) continue; const st = [i]; lab[i] = 1; const b = { n: 0, x0: w, y0: h, x1: 0, y1: 0 };
      while (st.length) { const p = st.pop(), x = p % w, y = (p / w) | 0; b.n++; if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y;
        if (x && !lab[p - 1] && g[p - 1] > th) { lab[p - 1] = 1; st.push(p - 1); } if (x < w - 1 && !lab[p + 1] && g[p + 1] > th) { lab[p + 1] = 1; st.push(p + 1); }
        if (y && !lab[p - w] && g[p - w] > th) { lab[p - w] = 1; st.push(p - w); } if (y < h - 1 && !lab[p + w] && g[p + w] > th) { lab[p + w] = 1; st.push(p + w); } }
      if (!top || b.n > top.n) top = b; }
    if (!top || top.n < w * h * .12) return null;
    const m = 2; return { x: Math.max(0, (top.x0 - m) / k), y: Math.max(0, (top.y0 - m) / k), w: Math.min(c.width, (top.x1 - top.x0 + 1 + 2 * m) / k), h: Math.min(c.height, (top.y1 - top.y0 + 1 + 2 * m) / k) };
  }
  /** Чёрные буквы на белом: сравниваем точку со средним вокруг — тени и пятна света пропадают. */
  function clean(c) {
    const w = c.width, h = c.height, g = gray(c), m = mean(g, w, h, Math.max(12, Math.round(w / 45))), o = new Uint8Array(w * h);
    for (let i = 0; i < g.length; i++) { const r = g[i] / Math.max(24, m[i]); o[i] = r > .93 ? 255 : r < .62 ? 0 : Math.round((r - .62) / .31 * 255); }
    return { o, w, h };
  }
  /** Наклон строк: при верном угле строки и промежутки чередуются резче всего. */
  function skew(c) {
    const k = Math.min(1, 520 / c.width), s = document.createElement('canvas'); s.width = Math.round(c.width * k); s.height = Math.round(c.height * k); s.getContext('2d', { willReadFrequently: true }).drawImage(c, 0, 0, s.width, s.height);
    const { o, w, h } = clean(s), P = []; for (let y = 2; y < h - 2; y++) for (let x = (w * .08) | 0; x < w * .92; x++) if (o[y * w + x] < 110) P.push(x - w / 2, y);
    if (P.length < 400) return 0;
    const score = a => { const t = Math.tan(a * Math.PI / 180), H = new Float32Array(h + w); for (let i = 0; i < P.length; i += 2) H[(P[i + 1] - P[i] * t + w / 2) | 0]++; let v = 0; for (let i = 1; i < H.length; i++) { const d = H[i] - H[i - 1]; v += d * d; } return v; };
    let best = 0, bv = -1; for (let a = -14; a <= 14; a += 1) { const v = score(a); if (v > bv) { bv = v; best = a; } }
    for (let a = best - .8, e = best + .8; a <= e; a += .2) { const v = score(a); if (v > bv) { bv = v; best = a; } }
    return best;
  }
  async function toPng(z) {
    const c = document.createElement('canvas'); c.width = z.w; c.height = z.h; const g = c.getContext('2d'), im = g.createImageData(z.w, z.h), d = im.data;
    for (let i = 0, j = 0; j < z.o.length; i += 4, j++) { d[i] = d[i + 1] = d[i + 2] = z.o[j]; d[i + 3] = 255; }
    g.putImageData(im, 0, 0); const b = await new Promise(r => c.toBlob(r, 'image/png')); return new Uint8Array(await b.arrayBuffer());
  }

  /* Телефон с Android: читает встроенный распознаватель — быстро и точно. */
  const br = () => window.AndroidBridge, wait = {}; let seq = 0;
  window.__ocr = (id, words) => { const f = wait[id]; if (f) { delete wait[id]; f(words); } };
  function phoneRead(c) {
    return new Promise(ok => { const id = 'o' + (++seq); wait[id] = ok; setTimeout(() => window.__ocr(id, null), 25000);
      try { br().ocrRead(id, c.toDataURL('image/jpeg', .92).split(',')[1]); } catch (e) { window.__ocr(id, null); } });
  }
  /** Слова с углами → ровные строки чека. Название и цена стоят на разных краях, поэтому соединяем их по высоте с учётом наклона. */
  function rowsOf(words) {
    const W = words.map(w => ({ t: String(w[0]), p: [[w[1], w[2]], [w[3], w[4]], [w[5], w[6]], [w[7], w[8]]] })).filter(w => w.t.trim());
    if (!W.length) return [];
    let sx = 0, sy = 0; W.forEach(w => { sx += w.p[1][0] - w.p[0][0]; sy += w.p[1][1] - w.p[0][1]; });
    const A = Math.atan2(sy, sx), c = Math.cos(-A), s = Math.sin(-A), R = q => [q[0] * c - q[1] * s, q[0] * s + q[1] * c];
    const B = W.map(w => { const [a, b, d, e] = w.p.map(R), l = [(a[0] + e[0]) / 2, (a[1] + e[1]) / 2], r = [(b[0] + d[0]) / 2, (b[1] + d[1]) / 2]; return { t: w.t, src: w.p, l, r, h: Math.max(4, (Math.hypot(e[0] - a[0], e[1] - a[1]) + Math.hypot(d[0] - b[0], d[1] - b[1])) / 2) }; }).sort((a, b) => a.l[0] - b.l[0]);
    // Мятая бумага: строки изогнуты. По наклону отдельных слов находим общий изгиб листа и распрямляем его.
    const mid = k => (Math.min(...B.map(w => w.l[k])) + Math.max(...B.map(w => w.r[k]))) / 2, X0 = mid(0), Y0 = mid(1), Z = Math.max(1, ...B.map(w => Math.abs(w.r[0] - X0)), ...B.map(w => Math.abs(w.l[0] - X0)));
    const q = B.map(w => { const d = w.r[0] - w.l[0]; return { x: ((w.l[0] + w.r[0]) / 2 - X0) / Z, y: ((w.l[1] + w.r[1]) / 2 - Y0) / Z, s: d > 0 ? (w.r[1] - w.l[1]) / d : 0, n: Math.max(0, d) / w.h }; }).filter(o => Math.abs(o.s) < .35);
    const base = o => [1, o.x, o.y, o.x * o.x, o.x * o.y], N = 5, M = Array.from({ length: N }, (_, i) => Array.from({ length: N + 1 }, (_, j) => i === j ? .5 : 0));
    q.forEach(o => { const f = base(o); for (let i = 0; i < N; i++) { for (let j = 0; j < N; j++) M[i][j] += o.n * f[i] * f[j]; M[i][N] += o.n * f[i] * o.s; } });
    for (let i = 0; i < N; i++) { for (let k = 0; k < N; k++) if (k !== i) { const m = M[k][i] / M[i][i]; for (let j = i; j <= N; j++) M[k][j] -= m * M[i][j]; } }
    const K = M.map((r, i) => r[N] / r[i]), flat = p => { const x = (p[0] - X0) / Z, y = (p[1] - Y0) / Z; return p[1] - Z * (K[0] * x + K[1] * x * x / 2 + K[2] * y * x + K[3] * x * x * x / 3 + K[4] * x * x * y / 2); };
    B.forEach(w => { w.y0 = flat(w.l); w.y1 = flat(w.r); });
    const rows = [];
    for (const w of B) { let hit = null, bd = .6;
      for (const r of rows) { const z = r.w[r.w.length - 1]; if (w.l[0] < z.r[0] - z.h * .8) continue;
        const avg = r.w.reduce((n, o) => n + o.y0 + o.y1, 0) / r.w.length / 2, d = (Math.abs(w.y0 - z.y1) + Math.abs((w.y0 + w.y1) / 2 - avg)) / 2 / Math.min(w.h, z.h); if (d < bd) { bd = d; hit = r; } }
      if (hit) hit.w.push(w); else rows.push({ w: [w] }); }
    rows.forEach(r => { r.y = r.w.reduce((n, w) => n + w.y0 + w.y1, 0) / r.w.length / 2; });
    rows.sort((a, b) => a.y - b.y);
    return rows.map(r => { let t = ''; r.w.forEach((w, i) => { t += (i ? (w.l[0] - r.w[i - 1].r[0] > w.h * 1.5 ? '   ' : ' ') : '') + w.t; }); const P = r.w.flatMap(w => w.src), X = P.map(q => q[0]), Y = P.map(q => q[1]); return { t, box: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] }; });
  }
  App.ocrRows = rowsOf;

  /** Снимок → { text, rows, url, pic }. mode 'letter' — страница письма, иначе чек. */
  async function recognize(file, psm) {
    const letter = psm === 4, full = await toCanvas(file, 2600);
    if (br() && br().ocrAvailable) {
      let words = await phoneRead(full), pic = full; const chars = w => (w || []).reduce((n, x) => n + String(x[0]).length, 0);
      // почти ничего не прочитано — возможно, снимок лежит на боку или вверх ногами
      if (words && chars(words) < 25) for (const deg of [90, 270, 180]) { const t = turn(full, deg), w = await phoneRead(t); if (chars(w) > chars(words) * 2 + 10) { words = w; pic = t; break; } }
      if (words && words.length) { const rows = rowsOf(words); return { text: rows.map(r => r.t).join('\n'), rows, pic, url: thumb(pic) }; }
      if (words) return { text: '', rows: [], pic, url: thumb(pic) };
    }
    // Компьютер: вырезаем бумагу, выравниваем, убираем тени, читаем встроенным Tesseract
    let c = full; const box = paper(c); if (box) c = turn(c, 0, box);
    const a = skew(c); if (Math.abs(a) > .3) c = turn(c, -a);
    const want = letter ? 1900 : 1300, k = want / c.width; if (k < .95 || k > 1.15) { const z = document.createElement('canvas'), kk = Math.min(k, 2.2, 4200 / c.height); z.width = Math.round(c.width * kk); z.height = Math.round(c.height * kk); const g = z.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, z.width, z.height); c = z; }
    const png = await toPng(clean(c)), { M, api } = await load();
    api.SetVariable('tessedit_pageseg_mode', String(letter ? 4 : 6));
    M.FS.writeFile('/input', png);
    if (api.SetImageFile(1, 0) === 1) throw new Error('image');
    api.Recognize(null);
    const text = api.GetUTF8Text() || ''; let rows = null;
    if (!letter && api.GetTSVText) { const by = {}; (api.GetTSVText(0) || '').split('\n').forEach(l => { const f = l.split('\t'); if (f[0] !== '5' || !(f[11] || '').trim()) return; const id = f.slice(1, 5).join('.'), x = +f[6], y = +f[7], r = by[id] = by[id] || { t: '', box: [1e9, 1e9, 0, 0] }; r.t += (r.t ? ' ' : '') + f[11].trim(); r.box = [Math.min(r.box[0], x), Math.min(r.box[1], y), Math.max(r.box[2], x + +f[8]), Math.max(r.box[3], y + +f[9])]; }); rows = Object.values(by); }
    return { text: rows && rows.length ? rows.map(r => r.t).join('\n') : text, rows: rows || [], pic: c, url: thumb(c) };
  }
  function thumb(c) { const k = Math.min(1, 1000 / Math.max(c.width, c.height)), t = document.createElement('canvas'); t.width = Math.round(c.width * k); t.height = Math.round(c.height * k); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); return t.toDataURL('image/jpeg', .7); }
  /** Кусочек снимка со строкой итога — чтобы сверить сумму глазами, не доставая чек. */
  function crop(r, i) {
    const q = r.rows && r.rows[i]; if (!q || !r.pic) return '';
    const [x0, y0, x1, y1] = q.box, h = y1 - y0, c = document.createElement('canvas'), X = Math.max(0, x0 - h * .6), Y = Math.max(0, y0 - h * .7), w = Math.min(r.pic.width - X, x1 - x0 + h * 1.2), H = Math.min(r.pic.height - Y, h * 2.4), k = Math.min(2, 900 / w);
    if (!(w > 20 && H > 8)) return ''; c.width = Math.round(w * k); c.height = Math.round(H * k); c.getContext('2d').drawImage(r.pic, X, Y, w, H, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .8);
  }

  /* ---------- разбор немецкого чека ---------- */
  /* Раздел расхода определяется сам: сначала по названию магазина, затем по словам в строках чека. */
  const SHOPS = [
    [/apotheke|pharma|sanit[aä]tshaus|optik|optiker|fielmann|apollo|h[oö]rger[aä]te|amplifon|kind h[oö]r|zahnarzt|arztpraxis|physio|orthop[aä]die|krankenhaus|klinikum|docmorris|shop[- ]?apotheke/i, 'health'],
    [/aldi|lidl|rewe|edeka|penny|netto|kaufland|norma|globus|wasgau|nahkauf|tegut|real,-|hit markt|mix markt|mixmarkt|b[aä]ckerei|b[aä]cker\b|metzgerei|fleischerei|konditorei|supermarkt|getr[aä]nke|wochenmarkt|bio ?markt|denn'?s|alnatura|tafel/i, 'food'],
    [/\bdm\b|dm-drogerie|rossmann|m[uü]ller\b|drogerie|\bobi\b|bauhaus|hornbach|toom|globus baumarkt|hagebau|ikea|tedi|\baction\b|woolworth|poco|roller|m[oö]max|jysk|d[aä]nisches bettenlager|media ?markt|saturn|expert\b|euronics|thomas philipps|kodi\b|nanu-?nana|depot\b/i, 'home'],
    [/c&a|c & a|h&m|h & m|\bkik\b|takko|deichmann|primark|ernsting|tk ?maxx|\bnkd\b|zeeman|galeria|karstadt|kaufhof|peek|new yorker|s\.?oliver|esprit|adler mode|schuh|reno\b|pimkie|tchibo/i, 'clothes'],
    [/\baral\b|\bshell\b|\besso\b|\bjet\b|total ?energies|\bavia\b|\bagip\b|star tankstelle|tankstelle|\bswt\b.*(bus|verkehr|ticket)|stadtwerke trier verkehr|\bvrt\b|deutsche bahn|db fernverkehr|db vertrieb|flixbus|parkhaus|parkschein|taxi|fahrschein|cfl\b/i, 'transport'],
    [/telekom|vodafone|\bo2\b|telef[oó]nica|congstar|aldi ?talk|lidl connect|1&1|freenet|klarmobil|lebara|lycamobile|ortel/i, 'phone'],
    [/stadtwerke|\bswt\b|e\.?on\b|rwe\b|westenergie|vattenfall|enbw|eprimo|yello|strom|erdgas|heiz[oö]l|energie/i, 'energy'],
    [/miete|vermieter|hausverwaltung|wohnungsbau|nebenkosten|\bgbt\b|wogebe|gewoge/i, 'rent'],
    [/kino|theater|museum|caf[eé]|restaurant|gasthaus|gastst[aä]tte|imbiss|pizzeria|d[oö]ner|eiscafe|eisdiele|mc ?donald|burger king|subway|kfc\b|nordsee|schwimmbad|hallenbad|freibad|buchhandlung|thalia|hugendubel|bibliothek|blumen|friseur|fris[oö]r/i, 'leisure'],
    [/geschenk|spielwaren|smyths|toys|juwelier|parf[uü]merie|douglas/i, 'gifts'],
  ];
  const WORDS = {
    food: /\b(brot|br[oö]tchen|milch|butter|k[aä]se|quark|joghurt|jogurt|eier|wurst|fleisch|h[aä]hnchen|schinken|salami|fisch|lachs|obst|gem[uü]se|[aä]pfel|banane\w*|tomate\w*|gurke\w*|kartoffel\w*|zwiebel\w*|m[oö]hren|karotten|salat|paprika|nudeln|reis|mehl|zucker|salz|[oö]l|kaffee|tee|saft|wasser|mineralw\w*|cola|bier|wein|schokolade|kekse|kuchen|m[uü]sli|honig|marmelade|sahne|tk[- ]|bio\b|pfand|leergut|tiefk\w*)\b/gi,
    health: /\b(tabletten|tabl\b|kapseln|tropfen|salbe|creme\b|gel\b|rezept|zuzahlung|rezeptgeb\w*|arznei\w*|medikament\w*|ibuprofen|paracetamol|aspirin|nasenspray|pflaster|verband|vitamin\w*|brille|kontaktlinsen|h[oö]rger[aä]t|praxisgeb\w*|eigenanteil|blutdruck\w*|thermometer)\b/gi,
    home: /\b(waschmittel|sp[uü]lmittel|reiniger|toilettenpapier|k[uü]chenrolle|m[uü]llbeutel|schwamm|batterien?|gl[uü]hbirne|lampe|shampoo|duschgel|seife|zahnpasta|zahnb[uü]rste|deo\w*|rasier\w*|taschent[uü]cher|windeln|kerze\w*|topf|pfanne|geschirr|handtuch|bettw[aä]sche|schrauben?|d[uü]bel|farbe|pinsel|kabel|stecker|werkzeug)\b/gi,
    clothes: /\b(hose|jeans|hemd|bluse|pullover|pulli|jacke|mantel|kleid|rock|t-?shirt|shirt|socken|str[uü]mpfe|unterw[aä]sche|schuhe?|stiefel|sandalen|m[uü]tze|schal|handschuhe|g[uü]rtel|gr[oö](ss|ß)e [smlx0-9]+)\b/gi,
    transport: /\b(fahrkarte|fahrschein|ticket|einzelfahr\w*|tageskarte|monatskarte|deutschlandticket|4er[- ]?karte|sparkarte|super e?\d*|diesel|benzin|kraftstoff|liter|zapfs[aä]ule|parken|parkgeb\w*|maut|vignette)\b/gi,
    phone: /\b(guthaben|aufladung|prepaid|sim[- ]?karte|tarif|datenvolumen|mobilfunk|internet|dsl)\b/gi,
    energy: /\b(strom|kwh|abschlag|z[aä]hlerstand|gasverbrauch|heizkosten|fernw[aä]rme)\b/gi,
    rent: /\b(kaltmiete|warmmiete|miete|nebenkosten|kaution|betriebskosten)\b/gi,
    leisure: /\b(eintritt|kinokarte|speisen|getr[aä]nke|bedienung|trinkgeld|tisch \d+|men[uü]|pizza|schnitzel|pommes|cappuccino|espresso|eis\b|buch|zeitung|zeitschrift|haarschnitt|blumenstrau\w*)\b/gi,
    gifts: /\b(geschenk\w*|gutschein|spielzeug|puppe|parf[uü]m)\b/gi,
  };
  /** Раздел по тексту чека: магазин весит как пять слов, слова в строках — по одному. */
  function guessCat(head, text) {
    const score = {}, why = {};
    for (const [re, cat] of SHOPS) { const m = head.match(re); if (m) { score[cat] = (score[cat] || 0) + 5; why[cat] = why[cat] || m[0]; } }
    for (const [re, cat] of SHOPS) { if (score[cat]) continue; const m = text.match(re); if (m) { score[cat] = (score[cat] || 0) + 2; why[cat] = why[cat] || m[0]; } }
    for (const cat in WORDS) { const m = text.match(WORDS[cat]); if (m) score[cat] = (score[cat] || 0) + Math.min(m.length, 8); }
    const best = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
    return best ? { cat: best, shop: why[best] || '', sure: score[best] >= 3 } : { cat: 'other', shop: '', sure: false };
  }
  const fold = t => t.toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss');
  /** Различаются не больше чем на одну букву: «Sunme», «Gesamf» — ошибки чтения. */
  const near = (a, b) => { if (a === b) return true; if (Math.abs(a.length - b.length) > 1 || b.length < 5) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++e > 1) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } } return e + (a.length - i) + (b.length - j) <= 1; };
  const has = (l, list) => { const f = fold(l), sq = f.replace(/[^a-z]/g, ''), w = f.split(/[^a-z]+/).filter(Boolean); return list.some(k => sq.includes(k) || w.some(x => near(x, k))); };
  const TOTAL = ['zuzahlen', 'zahlbetrag', 'gesamtbetrag', 'endbetrag', 'rechnungsbetrag', 'gesamtsumme', 'endsumme', 'summe', 'gesamt', 'total', 'zahlen'];
  const PAID = ['kartenzahlung', 'girocard', 'mastercard', 'betrag', 'visa', 'maestro', 'eckarte', 'kreditkarte', 'debitcard', 'lastschrift', 'bezahlt', 'brutto', 'kontaktlos'];
  const BACK = ['ruckgeld', 'wechselgeld', 'zuruck', 'rueckgeld'], GIVEN = ['gegeben', 'erhalten', 'barzahlung', 'bargeld'];
  const NOT = ['zwischensumme', 'mwst', 'mehrwertsteuer', 'netto', 'steuer', 'rabatt', 'ersparnis', 'gespart', 'punkte', 'coupon', 'preisvorteil', 'guthaben', 'steuersatz', 'nachlass', 'ust'];
  /** Цены в строке, в центах. Даты, проценты, вес и время сюда не попадают; O, l, S внутри числа — это 0, 1, 5. */
  function prices(l) {
    const t = l.replace(/[\dOoQlI|SB]{1,6}\s?[.,]\s?[\dOoQlI|SB]{2}(?![\p{L}\d])/gu, m => /\d/.test(m) ? m.replace(/[OoQ]/g, '0').replace(/[lI|]/g, '1').replace(/S/g, '5').replace(/B/g, '8') : m), out = [];
    const re = /(-\s?)?(\d{1,3}(?:\.\d{3})+|\d{1,5})(\s?[.,]\s?|\s?€\s?)(\d{2})(?!\d)(\s?-(?!\d))?/g; let m;
    while ((m = re.exec(t))) { const before = t[m.index - 1] || '', after = t.slice(m.index + m[0].length);
      if (/[\d.,:/]/.test(before) || /^\s?%/.test(after) || /^[.,:/]\s?\d/.test(after) || /^\s?(uhr|kg|km|l\b|m²)/i.test(after)) continue;
      out.push({ v: +(m[2].replace(/\./g, '')) * 100 + +m[4], neg: !!(m[1] || m[5]) }); }
    return out;
  }
  function findDate(text) {
    const now = new Date(Date.now() + 864e5), t = text.replace(/[Oo](?=\d)|(?<=\d)[Oo]/g, '0'), C = [], pad = n => String(n).padStart(2, '0');
    const push = (y, m, d) => { y = +y; if (y < 100) y += 2000; const x = new Date(y, m - 1, d); if (x.getMonth() === m - 1 && x <= now && y >= 2020) C.push([x, `${y}-${pad(m)}-${pad(d)}`]); };
    let m; const a = /(?<![\d.,])(\d{1,2})\s?[.\/-]\s?(\d{1,2})\s?[.\/-]\s?(20\d{2}|\d{2})(?![\d])/g, b = /(?<!\d)(20\d{2})-(\d{2})-(\d{2})(?!\d)/g;
    while ((m = b.exec(t))) push(m[1], +m[2], +m[3]); while ((m = a.exec(t))) push(m[3], +m[2], +m[1]);
    // на чеке бывает и срок возврата, и дата прошлой акции: берём самую свежую из прошедших
    C.sort((x, y) => y[0] - x[0]); return C.length ? C[0][1] : null;
  }
  App.parseReceipt = text => {
    const raw = text.split('\n'), out = { amount: null, sure: false, options: [], row: -1, date: findDate(text), shop: '', cat: 'other' };
    const L = raw.map((t, i) => ({ t: t.trim(), i })).filter(x => x.t).map(x => ({ ...x, p: prices(x.t) }));
    const kind = L.map(x => has(x.t, BACK) ? 'back' : has(x.t, NOT) ? 'not' : has(x.t, TOTAL) ? 'total' : has(x.t, GIVEN) || /\bbar\b/i.test(x.t) ? 'given' : has(x.t, PAID) ? 'paid' : '');
    const C = new Map(), add = (v, n, i, main) => { if (!(v > 0) || v > 2e6) return; const c = C.get(v) || { v, n: 0, i, k: 0 }; c.n += n; c.k++; if (main && !c.main) { c.i = i; c.main = 1; } C.set(v, c); };
    let given = 0, back = -1, items = 0, first = kind.indexOf('total'); if (first < 0) first = L.length;
    L.forEach((x, n) => { const k = kind[n]; let p = x.p.filter(q => !q.neg), at = n;
      if (k === 'total' || k === 'paid' || k === 'given' || k === 'back') { if (!p.length && L[n + 1] && !kind[n + 1] && L[n + 1].p.length && L[n + 1].t.replace(/[^a-zäöü]/gi, '').length < 6) { p = L[n + 1].p.filter(q => !q.neg); at = n + 1; } }
      if (!p.length) { if (n < first && !k) x.p.forEach(q => { items -= q.v; }); return; }
      const last = p[p.length - 1].v;
      if (k === 'total') add(last, 10, L[at].i, true); else if (k === 'paid') add(last, 5, L[at].i, true);
      else if (k === 'given') { given = Math.max(given, last); add(last, 1, L[at].i); } else if (k === 'back') back = last;
      else if (k === 'not') p.forEach(q => { if (C.has(q.v)) C.get(q.v).n += 1; });
      else { add(last, 0, x.i); if (n < first) { const z = x.p[x.p.length - 1]; items += (z.neg ? -1 : 1) * z.v; } } });
    // перекрёстная проверка: дали − сдача = итог; сумма покупок = итог; налоговая таблица
    let proof = 0; const proveBy = (v, n) => { const c = C.get(v); if (c) { c.n += n; c.ok = 1; proof++; } };
    if (given && back >= 0) { const v = given - back; if (!C.has(v)) add(v, 4, -1); proveBy(v, 8); }
    if (items > 0) proveBy(items, 6);
    L.forEach((x, n) => { const p = x.p.map(q => q.v); if (p.length >= 3) for (const v of p) { const o = p.filter(q => q !== v); if (o.some((q, i) => o.some((r, j) => j > i && q + r === v))) proveBy(v, 3); } });
    const plain = [...C.values()]; if (plain.length) { const mx = plain.filter(c => c.v !== given || c.n > 1).sort((a, b) => b.v - a.v)[0]; if (mx) mx.n += 1.5; }
    plain.forEach(c => { if (c.k > 1) c.n += Math.min(3, c.k); });
    const best = plain.sort((a, b) => b.n - a.n || b.v - a.v);
    if (best.length) { const b = best[0]; out.amount = b.v / 100; out.row = b.i; out.sure = !!b.ok || b.n >= 15; out.options = best.slice(0, 5).map(c => c.v / 100); }

    const lines = L.map(x => x.t), body = lines.filter(l => !(/\bnetto\b/i.test(l) && (/mwst|brutto|steuer|ust/i.test(l) || prices(l).length))), g = guessCat(body.slice(0, 8).join(' '), body.join('\n')); out.cat = g.cat;
    const tidy = t => t.replace(/[^\wäöüÄÖÜß&.\- ]/g, '').replace(/\s+/g, ' ').trim().replace(/^(?:[\w.\-] )+(?=[\wÄÖÜ]{3})/, '').replace(/(?: [\w.\-])+$/, '').slice(0, 28);
    if (g.shop) out.shop = tidy(body.find(l => l.toLowerCase().includes(g.shop.toLowerCase())) || g.shop);
    if (!out.shop) out.shop = tidy(body.find(l => (l.match(/[A-Za-zÄÖÜäöüß]/g) || []).length >= 4) || '');
    out.items = L.filter((x, n) => n < first && !kind[n] && x.p.length && /[A-Za-zÄÖÜäöü]{3,}/.test(x.t)).map(x => x.t).slice(0, 60);
    return out;
  };

  function pick(camera) {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (camera) inp.capture = 'environment';
    inp.onchange = () => { if (inp.files[0]) run(inp.files[0]); };
    inp.click();
  }
  function run(file) {
    const box = document.getElementById('scan-out'); if (!box) return;
    box.innerHTML = `<div class="card" style="text-align:center"><div class="spin"></div><h2>Читаю чек…</h2><p class="muted">${br() && br().ocrAvailable ? 'Кілька секунд.' : 'Це триває від 10 секунд до хвилини. Застосунок на цей час завмирає — зачекайте, нічого не натискайте.'}</p></div>`;
    box.scrollIntoView({ block: 'nearest' });
    // даём экрану успеть показать сообщение: распознавание занимает процессор целиком
    setTimeout(async () => {
      try { const r = await recognize(file); show(r); box.scrollIntoView({ block: 'start', behavior: 'instant' }); }
      catch (e) { box.innerHTML = `<div class="note warn">${ico('triangle-alert')}<div><b>Не вдалося прочитати чек.</b> Сфотографуйте ще раз: чек розправити, покласти на темний стіл, знімати згори при доброму світлі. Або впишіть суму вручну.<div style="margin-top:.6rem"><button class="btn sm" data-act="manual">${ico('pencil')}Вписати вручну</button></div></div></div>`; }
    }, 120);
  }
  function show(r) {
    const p = App.parseReceipt(r.text), box = document.getElementById('scan-out'), C = Store.CATS;
    const cats = Store.catsOf('exp'), money = v => v.toFixed(2).replace('.', ','), pic = p.amount != null ? crop(r, p.row) : '';
    box.innerHTML = `<div class="card"><h2>Перевірте і збережіть</h2>
        ${p.amount == null ? `<div class="note warn">${ico('triangle-alert')}<div>Суму знайти не вдалося — впишіть її самі з чека (рядок «Summe» або «Zu zahlen»).</div></div>`
          : `${pic ? `<p class="muted">Так цей рядок виглядає на чеку:</p><img class="scan-crop" src="${pic}" alt="Рядок чека із сумою">` : ''}
          ${p.sure ? `<p class="muted">Звірте суму з чеком.</p>` : `<div class="note warn" style="margin-bottom:.8rem">${ico('triangle-alert')}<div><b>Я не впевнений у сумі.</b> Звірте її з чеком.</div></div>`}`}
        <label class="field"><span>Сума, €</span><input id="sc-amount" inputmode="decimal" value="${p.amount != null ? money(p.amount) : ''}"></label>
        ${p.options.length > 1 ? `<p class="muted" style="margin:0 0 .4rem">Не та сума? Натисніть на правильну:</p><div class="sum-pick">${p.options.map(v => `<button type="button" data-act="sum" data-v="${money(v)}" class="${v === p.amount ? 'on' : ''}">${money(v)} €</button>`).join('')}</div>` : ''}
        <div class="field"><span>Розділ: ${p.cat !== 'other' ? 'визначено за чеком' : 'оберіть самі'}</span></div>
        <input type="hidden" id="sc-cat" value="${p.cat}">
        <div class="catpick" id="sc-cats">${cats.map(k => `<button type="button" data-act="cat" data-v="${k}" class="${k === p.cat ? 'on' : ''}">${ico(C[k].ic)}${esc(C[k].n)}</button>`).join('')}</div>
        <div class="btn-pair"><label class="field"><span>Дата</span><input id="sc-date" type="date" value="${p.date || Store.today()}"></label>
        <label class="field"><span>Магазин</span><input id="sc-note" value="${esc(p.shop)}"></label></div>
        <div class="row"><button class="btn" style="flex:1;min-height:3.6rem;font-size:1.1rem" data-act="save">${ico('check')}Зберегти витрату</button><button class="btn ghost" data-act="again">${ico('camera')}Інший чек</button></div></div>
      ${p.items.length ? `<details class="card acc" style="padding:0 1.2rem"><summary><span class="badge-ico">${ico('receipt')}</span>Що в чеку: ${p.items.length} рядків<span class="chev">${ico('chevron-down')}</span></summary><div class="in"><table class="tbl">${p.items.map(l => `<tr><td>${esc(l.replace(/\s+\d{1,4}\s?[.,]\s?\d{2}.*$/, ''))}</td><td class="num" style="text-align:right;white-space:nowrap">${esc((l.match(/\d{1,4}\s?[.,]\s?\d{2}(?!\d)/) || [''])[0])}</td></tr>`).join('')}</table></div></details>` : ''}
      <details class="card acc" style="padding:0 1.2rem"><summary><span class="badge-ico">${ico('image')}</span>Знімок і розпізнаний текст<span class="chev">${ico('chevron-down')}</span></summary><div class="in"><img src="${r.url}" alt="" style="max-width:100%;border-radius:.6rem"><pre style="white-space:pre-wrap;font-size:.8rem">${esc(r.text)}</pre></div></details>`;
  }

  App.views.scan = {
    title: 'Чек',
    render(el) {
      el.innerHTML = `<div class="card"><h2>Запишіть покупку за чеком</h2>
          <p>Сфотографуйте чек — застосунок сам знайде суму, дату і магазин. Вам залишиться перевірити й натиснути «Зберегти».</p>
          <div class="btn-pair">
            <button class="btn" style="min-height:5rem;font-size:1.1rem;flex-direction:column" data-act="cam">${ico('camera')}Зняти чек</button>
            <button class="btn soft" style="min-height:5rem;font-size:1.1rem;flex-direction:column" data-act="file">${ico('image')}Обрати фото</button></div>
          <p class="muted small" style="margin-top:.8rem">Працює без інтернету. Знімок нікуди не надсилається.</p></div>
        <div id="scan-out" class="stack"></div>
        <div class="card flat"><h3>Щоб чек прочитався</h3><ol class="rules"><li>Розправте чек і покладіть на темний рівний стіл.</li><li>Знімайте згори, щоб чек займав майже весь кадр.</li><li>Добре світло, без тіні від руки й телефону.</li><li>Довгий чек можна зігнути: головне — низ із рядком «Summe».</li></ol></div>`;
      el.classList.add('stack');
    },
    actions: {
      sum(b) { document.getElementById('sc-amount').value = b.dataset.v; document.querySelectorAll('.sum-pick button').forEach(x => x.classList.toggle('on', x === b)); },
      cat(b) { document.getElementById('sc-cat').value = b.dataset.v; document.querySelectorAll('#sc-cats button').forEach(x => x.classList.toggle('on', x === b)); },
      cam: () => pick(true), file: () => pick(false), again: () => { document.getElementById('scan-out').innerHTML = ''; pick(true); },
      manual: () => { App.go('money'); setTimeout(() => App.addTx && App.addTx({ type: 'exp' }), 300); },
      save() {
        const amount = UI.parseAmount(document.getElementById('sc-amount').value);
        if (!(amount > 0)) { toast('Впишіть суму', 'triangle-alert'); document.getElementById('sc-amount').focus(); return; }
        Store.upsert('tx', { type: 'exp', cat: document.getElementById('sc-cat').value, amount, date: document.getElementById('sc-date').value || Store.today(), note: document.getElementById('sc-note').value.trim(), ts: Date.now() });
        toast('Витрату записано'); App.go('money');
      },
    },
  };
  App.scanFile = run;   // для перевірки
  App.ocr = recognize;  // спільний розпізнавач: ним же читаються листи
})();
