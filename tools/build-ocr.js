// Готовит файлы распознавания текста (Tesseract, немецкий язык) для работы без интернета.
// Запуск: npm i tesseract.js-core@5 @tesseract.js-data/deu  &&  node tools/build-ocr.js <папка node_modules>
// Языковые данные кладутся в JS-файл как base64: на file:// нельзя читать файлы через fetch, а <script> работает.
const fs = require('fs'), path = require('path');
const nm = process.argv[2], out = path.join(__dirname, '../app/ocr');
fs.mkdirSync(out, { recursive: true });
for (const [src, dst] of [['tesseract-core-simd-lstm.wasm.js', 'core-simd.js'], ['tesseract-core-lstm.wasm.js', 'core.js']])
  fs.copyFileSync(path.join(nm, 'tesseract.js-core', src), path.join(out, dst));
fs.copyFileSync(path.join(nm, 'tesseract.js-core', 'LICENSE'), path.join(out, 'LICENSE-tesseract.txt'));
const gz = fs.readFileSync(path.join(nm, '@tesseract.js-data/deu/4.0.0_best_int/deu.traineddata.gz'));
fs.writeFileSync(path.join(out, 'deu.js'), '/* Tesseract: немецкий язык (tessdata_best, целочисленная модель), gzip + base64. Лицензия Apache 2.0. */\nwindow.__OCR_DEU = "' + gz.toString('base64') + '";\n');
console.log('ocr:', fs.readdirSync(out).map(f => f + ' ' + Math.round(fs.statSync(path.join(out, f)).size / 1024) + ' КБ').join(', '));
