// Генерирует app/js/icons.js из набора Lucide (лицензия ISC).
// Запуск: npm i lucide-static && node tools/build-icons.js <путь к node_modules/lucide-static/icons>
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'node_modules/lucide-static/icons';
const names = `ticket arrow-up-down refresh-cw lightbulb route house ban wallet book-open siren languages smartphone wifi settings phone map-pin globe clock plus trash-2 pencil check x
chevron-right chevron-left chevron-down search star heart-pulse hospital shield landmark shopping-cart fuel pill users bus stethoscope scale
file-text volume-2 download upload sun moon type calendar piggy-bank target list-checks repeat triangle-alert info copy trending-up
trending-down hand-heart church utensils banknote receipt zap shirt gift circle-help user id-card flame droplets lock credit-card mail
accessibility ambulance cross life-buoy message-circle external-link sparkles coins chart-pie bell menu shopping-basket train-front
package building-2 scissors tv car graduation-cap bone eye ear brain smile thermometer key wrench bug cloud-rain door-open hand-coins
circle-dot expand share-2 scan-text file-down backpack mail-open activity trees fish sprout sailboat wind footprints bandage flask-conical briefcase truck syringe heart-handshake image printer camera send stamp signature mailbox clipboard-check car-front pen-line files arrow-right arrow-left navigation briefcase-medical badge-euro calculator notebook-pen play circle-check circle-alert flag library mic square`.split(/\s+/);
// Уже собранные иконки не меняем (у разных версий Lucide рисунок слегка отличается) — добавляем только новые.
const target = path.join(__dirname, '../app/js/icons.js'), old = {};
try { new Function('window', fs.readFileSync(target, 'utf8'))({ set ICONS(v) { Object.assign(old, v); } }); } catch (e) { }
const out = {};
for (const n of names) {
  if (old[n]) { out[n] = old[n]; continue; }
  const f = path.join(dir, n + '.svg');
  if (!fs.existsSync(f)) { console.error('нет иконки:', n); continue; }
  const svg = fs.readFileSync(f, 'utf8');
  out[n] = svg.replace(/<!--[\s\S]*?-->/g, '').replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s*\n\s*/g, '');
}
fs.writeFileSync(target,
  '/* Иконки Lucide (https://lucide.dev), лицензия ISC. Файл сгенерирован tools/build-icons.js */\nwindow.ICONS = ' + JSON.stringify(out) + ';\n');
console.log('иконок:', Object.keys(out).length);
