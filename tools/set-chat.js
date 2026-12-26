// node tools/set-chat.js https://chat.example.org — подключить приложение к серверу чата (без адреса — отключить)
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '../app/'), u = (process.argv[2] || '').replace(/\/$/, '');
if (u && !/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/.test(u)) { console.error('Нужен адрес вида https://chat.example.org'); process.exit(1); }
const f = A + 'js/chat-config.js', old = (/url: '([^']*)'/.exec(fs.readFileSync(f, 'utf8')) || [])[1];
fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/url: '[^']*'/, `url: '${u}'`));
let h = fs.readFileSync(A + 'index.html', 'utf8'); if (old) h = h.replace(' ' + old, ''); if (u) h = h.replace('https://api.transitous.org', 'https://api.transitous.org ' + u);
fs.writeFileSync(A + 'index.html', h); console.log('чат:', u || 'отключён');
