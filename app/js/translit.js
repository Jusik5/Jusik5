/* Примерное произношение немецкого адреса кириллицей — чтобы назвать его по телефону 112.
   Общий файл для обоих языков; для украинского буквы «э», «ы» заменяются на «е», «и». */
(function () {
  var ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
  var TENS = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];
  /** Число словами по-немецки (0–999), как его произносят в адресе. */
  function numDe(n) {
    n = Number(n); if (!(n >= 0) || n > 999) return String(n);
    if (n < 20) return ONES[n];
    if (n < 100) { var o = n % 10, t = TENS[Math.floor(n / 10)]; return o ? (o === 1 ? 'ein' : ONES[o]) + 'und' + t : t; }
    var h = Math.floor(n / 100), r = n % 100; return (h === 1 ? 'ein' : ONES[h]) + 'hundert' + (r ? numDe(r) : '');
  }
  /* Правила чтения: от длинных сочетаний к коротким. */
  var RULES = [
    [/stra(ß|ss)e\b/g, 'штрасэ'], [/platz\b/g, 'плац'], [/weg\b/g, 'вэк'], [/gasse\b/g, 'гасэ'], [/allee\b/g, 'алэ'], [/ufer\b/g, 'уфэр'], [/ring\b/g, 'ринг'], [/berg\b/g, 'бэрк'], [/burg\b/g, 'бурк'], [/hof\b/g, 'хоф'],
    [/tsch/g, 'ч'], [/sch/g, 'ш'], [/chs/g, 'кс'], [/ck/g, 'к'], [/ch/g, 'х'], [/ph/g, 'ф'], [/th/g, 'т'], [/qu/g, 'кв'], [/tz/g, 'ц'], [/dt/g, 'т'],
    [/\bst/g, 'шт'], [/\bsp/g, 'шп'], [/\bs(?=[aeiouäöü])/g, 'з'], [/([aeiouäöü])s(?=[aeiouäöü])/g, '$1з'],
    [/aa/g, 'a'], [/ee/g, 'e'], [/oo/g, 'o'], [/([bdfglmnprt])\1/g, '$1'],
    [/joha/g, 'йоха'], [/ieh/g, 'ie'], [/eiher/g, 'eier'],
    [/äu|eu/g, 'ой'], [/ei|ai|ey|ay/g, 'ай'], [/ie/g, 'и'], [/au/g, 'ау'],
    [/([aeiouäöü])h/g, '$1'], [/ig\b/g, 'ихь'],
    [/er\b/g, 'эр'], [/en\b/g, 'эн'], [/el\b/g, 'эль'], [/e\b/g, 'э'],
    [/ä/g, 'э'], [/ö/g, 'ё'], [/ü/g, 'ю'], [/ß/g, 'с'], [/ss/g, 'с'],
    [/a/g, 'а'], [/b/g, 'б'], [/c/g, 'к'], [/d/g, 'д'], [/e/g, 'э'], [/f/g, 'ф'], [/g/g, 'г'], [/h/g, 'х'], [/i/g, 'и'], [/j/g, 'й'], [/k/g, 'к'], [/l/g, 'ль'], [/m/g, 'м'], [/n/g, 'н'], [/o/g, 'о'], [/p/g, 'п'],
    [/r/g, 'р'], [/s/g, 'с'], [/t/g, 'т'], [/u/g, 'у'], [/v/g, 'ф'], [/w/g, 'в'], [/x/g, 'кс'], [/y/g, 'и'], [/z/g, 'ц']
  ];
  function word(w) {
    var s = w.toLowerCase(); for (var i = 0; i < RULES.length; i++) s = s.replace(RULES[i][0], RULES[i][1]);
    s = s.replace(/льль/g, 'ль').replace(/ль(?=[аоуэиюяёй])/g, 'л');
    return s;
  }
  /** «Saarstraße 10, 54290 Trier» → «зарштрасэ цэн, фюнф фир цвай нойн нуль, трир». */
  /* буква после номера дома называется по-немецки: 12a — «цвёльф а», 7b — «зибэн бэ» */
  var LETTER = { a: 'а', b: 'бэ', c: 'цэ', d: 'дэ', e: 'э', f: 'эф', g: 'гэ', h: 'ха', i: 'и', j: 'йот', k: 'ка', l: 'эль', m: 'эм', n: 'эн', o: 'о', p: 'пэ', q: 'ку', r: 'эр', s: 'эс', t: 'тэ', u: 'у', v: 'фау', w: 'вэ', x: 'икс', y: 'ипсилон', z: 'цэт' };
  function houseNo(tok) { var m = tok.match(/^(\d+)([a-zA-Z]?)$/); return word(numDe(m[1])) + (m[2] ? ' ' + LETTER[m[2].toLowerCase()] : ''); }
  window.deToCyr = function (text) {
    // сокращения: Str. → Straße, St. → Sankt, Pl. → Platz
    text = String(text || '').replace(/str\.\s*/gi, 'straße ').replace(/\bst\.(?=[\s-]|$)/gi, 'sankt').replace(/\bpl\.\s*/gi, 'platz ');
    var out = text.split(/(\s+|,)/).map(function (tok) {
      if (/^\d{1,3}[a-zA-Z]?([\/+-]\d{1,3}[a-zA-Z]?)+$/.test(tok)) return tok.split(/([\/+-])/).map(function (x) { return x === '-' ? 'бис' : x === '/' || x === '+' ? 'унд' : houseNo(x); }).join(' ');
      if (/^\d{5}$/.test(tok)) return tok.split('').map(function (d) { return word(ONES[+d]); }).join(' ');      // индекс — по одной цифре
      if (/^\d{1,3}[a-zA-Z]?$/.test(tok)) return houseNo(tok);
      if (/^[\s,]*$/.test(tok)) return tok;
      return tok.split('-').map(word).join('-');
    }).join('');
    if (window.LANG === 'uk') out = out.replace(/э/g, 'е').replace(/ы/g, 'и').replace(/ё/g, 'ьо').replace(/и/g, 'і').replace(/г/g, 'ґ');
    return out.replace(/\s+/g, ' ').trim();
  };
  window.numDe = numDe;
})();
