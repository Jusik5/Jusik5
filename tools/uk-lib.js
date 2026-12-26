// Общая часть для перевода экранов на украинский: какие файлы и как выделяются русские фрагменты текста.
const fs = require('fs'), path = require('path');
exports.dir = path.join(__dirname, '../app/js');
exports.codeFiles = ['store', 'ui', 'view-home', 'view-money', 'view-directory', 'view-sos', 'view-info', 'view-docs', 'view-remind', 'view-pics', 'view-pharm', 'view-scan', 'view-brief', 'view-talk', 'view-search', 'view-housing', 'view-sync', 'view-car', 'view-trip', 'view-chat', 'view-after', 'view-update', 'app'];
// Фрагмент — текст с кириллицей между границами кода и разметки: кавычки, скобки шаблона, теги.
exports.RUN = /[^`'"<>{}$\n]*[А-Яа-яЁё][^`'"<>{}$\n]*/g;
// Комментарии не переводим.
exports.isComment = line => /^\s*(\/\/|\/\*|\*)/.test(line);
exports.read = f => fs.readFileSync(path.join(exports.dir, f + '.js'), 'utf8');
