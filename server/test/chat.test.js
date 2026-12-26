// Нужна пустая база: TEST_DB=postgres://… npm test
const { test, before, after } = require('node:test'), A = require('node:assert/strict'), { createApp } = require('../server'), R = require('../rules');
const CODE = 'proverka-koda-2027'; let app, base;
const call = async (method, p, { token, body, ip } = {}) => { const r = await fetch(base + p, { method, headers: Object.assign({ 'x-forwarded-for': ip || '10.0.0.' + (Math.random() * 250 | 0) }, token ? { Authorization: 'Bearer ' + token } : {}), body: body ? JSON.stringify(body) : undefined }); const bin = /jpeg/.test(r.headers.get('content-type')); return { s: r.status, j: bin ? Buffer.from(await r.arrayBuffer()) : await r.json().catch(() => null) }; };
const join = async (name = 'Галина') => (await call('POST', '/v1/join', { body: { name, place: 'Köln', agreed: true } })).j;
const say = (u, room, text, x) => call('POST', '/v1/rooms/' + room, { token: u.token, body: Object.assign({ text }, x) });
const read = async (u, room, qs = '') => (await call('GET', `/v1/rooms/${room}${qs}`, { token: u.token })).j;
const db = (s, a) => app.pool.query(s, a);
before(async () => {
  app = await createApp({ db: process.env.TEST_DB, gap: 0, waitMs: 1500, trust: -1, minMsgs: 0, modCode: CODE, proxy: true });
  await db('TRUNCATE users, msgs, photos, reports, notices, modlog RESTART IDENTITY');
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); base = 'http://127.0.0.1:' + app.server.address().port;
});
after(() => app.server.stop());

test('вход, отправка, чтение, чужой ключ', async () => {
  const a = await join(), b = await join('Олег'); A.equal(a.token.length, 43);
  A.equal((await say(a, 'city_koeln', ' Добрый день! ')).s, 200);
  const r = await read(b, 'city_koeln'); A.equal(r.msgs.length, 1); A.equal(r.msgs[0].text, 'Добрый день!'); A.equal(r.msgs[0].name, 'Галина'); A.equal(r.msgs[0].mine, undefined);
  A.ok(!JSON.stringify(r).includes(a.token)); A.equal((await read(a, 'city_koeln')).msgs[0].mine, true);
  A.equal((await call('GET', '/v1/me')).s, 401); A.equal((await call('GET', '/v1/me', { token: 'x'.repeat(43) })).s, 401);
  A.equal((await say(a, 'city_net', 'x')).s, 404); A.equal((await call('GET', '/v1/rooms/city_koeln?after=-1', { token: a.token })).s, 400);
  const h = (await db('SELECT token_hash FROM users WHERE code=$1', [a.code])).rows[0].token_hash; A.ok(!h.toString('utf8').includes(a.token));
});
test('ожидание нового и удаление у всех', async () => {
  const a = await join(), b = await join('Олег'), r0 = await read(b, 'topic_talk'), t = Date.now();
  const w = read(b, 'topic_talk', `?after=${r0.rev}&wait=1`); setTimeout(() => say(a, 'topic_talk', 'привет'), 200);
  const r1 = await w; A.equal(r1.msgs[0].text, 'привет'); A.ok(Date.now() - t < 1200);
  A.equal((await call('DELETE', `/v1/msg/${r1.msgs[0].id}?reason=rude`, { token: b.token })).s, 403);
  A.equal((await call('DELETE', '/v1/msg/' + r1.msgs[0].id, { token: a.token })).s, 200);
  const r2 = await read(b, 'topic_talk', '?after=' + r1.rev); A.deepEqual(r2.msgs, [{ id: r1.msgs[0].id, gone: 'self' }]);
  A.equal((await db('SELECT text, name FROM msgs WHERE id=$1', [r1.msgs[0].id])).rows[0].text, '');
  const t2 = Date.now(), e = await read(b, 'topic_talk', `?after=${r2.rev}&wait=1`); A.equal(e.msgs.length, 0); A.ok(Date.now() - t2 > 1300);
});
test('одновременная отправка: никто ничего не пропускает', async () => {
  const us = await Promise.all(Array.from({ length: 12 }, (_, i) => join('Гость ' + 'абвгдежзиклм'[i]))), z = await join('Читатель'); let rev = (await read(z, 'topic_auto')).rev, got = new Set(), stop = false;
  const reader = (async () => { while (!stop || got.size < 60) { const r = await read(z, 'topic_auto', `?after=${rev}&wait=1`); r.msgs.forEach(m => got.add(m.id)); rev = r.rev; if (stop && !r.msgs.length) break; } })();
  await Promise.all(us.map(async (u, i) => { for (let k = 0; k < 5; k++) A.equal((await say(u, 'topic_auto', `сообщение ${i}-${k}`)).s, 200); })); stop = true; await reader; A.equal(got.size, 60);
});
test('частота, повтор, двойная отправка', async () => {
  const a = await join(); const [x, y] = await Promise.all([say(a, 'topic_work', 'раз', { key: 'k1' }), say(a, 'topic_work', 'раз', { key: 'k1' })]); A.equal(x.j.id, y.j.id);
  A.equal((await say(a, 'topic_work', 'раз')).j.error, 'same');
  await db(`UPDATE users SET created = now() - interval '2 days' WHERE code=$1`, [a.code]);
  for (let i = 0; i < 35; i++) await call('POST', '/v1/join', { ip: '9.9.9.9', body: { name: 'Гость', agreed: true } });
  A.equal((await call('POST', '/v1/join', { ip: '9.9.9.9', body: { name: 'Гость', agreed: true } })).s, 429);
});
test('ссылки, счета, карты, имена', () => {
  for (const s of ['смотри https://zlo.ru/x', 'zaim.top', 'пишите t.me/vasya', 'вот www.site', 'мой ivan@mail.ru', 'bahn.de.zlo.com', 'перейди zlo точка ru', 'https://bahn.de@zlo.com', 'сайт.рф']) A.equal(R.problem(s), 'link', s);
  for (const s of ['DE89 3704 0044 0532 0130 00', 'счёт DE89370400440532013000 срочно']) A.equal(R.problem(s), 'bank', s); for (const s of ['карта 4111 1111 1111 1111', '4111.1111.1111.1111', '4111\u00a01111\u00a01111\u00a01111', 'DE89\u00a03704\u00a00044\u00a00532\u00a00130\u00a000', 'DE89  3704 0044.0532 0130 00', 'UA21 3223 1300 0002 6007 2335 6600 1']) A.equal(R.problem(s), 'bank', s);
  let bad = 0; for (let i = 0; i < 3000; i++) if (R.problem('звоните +49 151 ' + String(10000000 + i * 29989).slice(0, 8)) || R.problem(`RB${10 + i % 80} von Trier nach Koblenz ist heute ausgefallen ${i}`)) bad++; A.equal(bad, 0);
  for (const s of ['paypal-sicher.icu/login', 'sparkasse-login.sbs', 'geld-bonus.nl', 'evil\u3002com', 'evil\uFF0Ecom/x', 'ZLO.COM', 'HTTP://ZLO.RU', 'zlo.abcdef/x']) A.equal(R.problem(s), 'link', s);
  for (const s of ['Стол 80 см.Info', 'Schrank.Info per Telefon', 'Das kostet 5 Euro.Top Zustand', 'Ab 18 Uhr.At home', 'brief.pdf', 'z.B. morgen', 'u.a. am Montag']) A.equal(R.problem(s), '', s);
  const t = Date.now(); for (const s of ['\u0301\u0323'.repeat(3e5), 'a.'.repeat(3e5), '1 '.repeat(3e5), 'DE'.repeat(3e5), 'a@'.repeat(3e5), 'a-'.repeat(3e5)]) { R.problem(R.clean(s)); R.badName(R.line(s, 30)); } A.ok(Date.now() - t < 1500, 'долго: ' + (Date.now() - t));
  for (const s of ['Билет на www.bahn.de/hilfe', 'int.bahn.de', 'и т.д. и т.п.', 'Приём в 10.30, ул. Мира.До свидания', 'тел 0651 1234567, 25.12.2026', '€ 12.50 по чеку', 'Ich wohne in Trier.Das ist gut', 'Aktenzeichen AB12 3456 7890 1234', 'паспорт.потом.да', '§ 24 AufenthG', 'номер посылки 003404341611234567']) A.equal(R.problem(s), '', s);
  for (const s of ['Модератор', 'Мoдepaтop', 'Admin', 'Служба поддержки', 'Я', '12', 'Opora', 'Полиция']) A.ok(R.badName(s), s); for (const s of ['Галина из Кёльна', 'Оля', 'Hans-Peter', 'Ганна']) A.equal(R.badName(s), '', s);
  A.equal(R.line('а\u202Eб\u0000  в', 9), 'аб в');
});
test('фото: только в барахолке, без координат', async () => {
  const seg = (m, d) => { const h = Buffer.from([0xFF, m, 0, 0]); h.writeUInt16BE(d.length + 2, 2); return Buffer.concat([h, d]); };
  const mk = w => Buffer.concat([Buffer.from([0xFF, 0xD8]), seg(0xE1, Buffer.from('Exif GPS 49.75')), seg(0xC0, Buffer.from([8, 0, 100, w >> 8, w & 255, 1, 1, 0x11, 0])), seg(0xDA, Buffer.alloc(8)), Buffer.alloc(300, 7), Buffer.from([0xFF, 0xD9]), Buffer.from('хвост'), Buffer.from([0xFF, 0xD8]), seg(0xE1, Buffer.from('Exif GPS 2')), Buffer.from([0xFF, 0xD9])]);
  const a = await join(), b = await join('Олег'), ph = mk(200).toString('base64');
  A.equal((await say(a, 'topic_talk', 'фото', { photo: ph })).j.error, 'photo'); const r = await say(a, 'flea_rp', '', { photo: ph }); A.equal(r.s, 200);
  const g = await call('GET', '/v1/photo/' + r.j.id, { token: b.token }); A.equal(g.s, 200); A.ok(!g.j.includes('GPS')); A.ok(!g.j.includes('хвост'));
  A.equal((await call('GET', '/v1/photo/' + r.j.id)).s, 401);
  for (const bad of [Buffer.from('<svg/>'.repeat(100)), mk(9000), Buffer.alloc(500, 0xFF)]) A.equal((await say(a, 'flea_rp', '', { photo: bad.toString('base64') })).j.error, 'photo');
  await call('DELETE', '/v1/msg/' + r.j.id, { token: a.token }); A.equal((await call('GET', '/v1/photo/' + r.j.id, { token: b.token })).s, 404); A.equal((await db('SELECT count(*)::int n FROM photos')).rows[0].n, 0);
});
test('жалобы, модератор, блокировка, извещения', async () => {
  const bad = await join('Грубиян'), w = await Promise.all(['Анна', 'Борис', 'Вера', 'Дмитрий'].map(join)), m = await join('Наталья');
  const id = (await say(bad, 'topic_health', 'плохое слово')).j.id, id2 = (await say(bad, 'topic_health', 'второе')).j.id, rep = (u, i) => call('POST', `/v1/msg/${i}/report`, { token: u.token, body: { reason: 'rude', comment: 'обидно' } });
  A.equal((await rep(bad, id)).j.error, 'own'); await rep(w[0], id); await rep(w[0], id); await rep(w[1], id); A.equal((await read(m, 'topic_health')).msgs.length, 2);
  await rep(w[2], id); A.equal((await read(m, 'topic_health')).msgs.length, 1, 'скрыто после трёх');
  A.equal((await call('GET', '/v1/mod/reports', { token: m.token })).s, 403);
  A.equal((await call('POST', '/v1/mod/login', { token: m.token, body: { code: 'не тот' } })).s, 403); A.equal((await call('POST', '/v1/mod/login', { token: m.token, body: { code: CODE } })).s, 200);
  let list = (await call('GET', '/v1/mod/reports', { token: m.token })).j.reports; A.equal(list.length, 1); A.equal(list[0].n, 3); A.equal(list[0].text, 'плохое слово');
  await call('POST', '/v1/mod/reports/' + id, { token: m.token, body: { action: 'keep' } }); A.equal((await read(m, 'topic_health')).msgs.length, 2, 'возвращено');
  await rep(w[3], id); A.equal((await read(m, 'topic_health')).msgs.length, 2, 'повторно само не скрывается');
  A.equal((await call('POST', '/v1/mod/reports/' + id, { token: m.token, body: { action: 'block', reason: 'rude', days: 7, wipe: true } })).s, 200);
  A.equal((await read(m, 'topic_health')).msgs.length, 0); const s = await say(bad, 'topic_health', 'ещё'); A.equal(s.s, 403); A.equal(s.j.error, 'blocked'); A.equal(s.j.reason, 'rude');
  const me = (await call('GET', '/v1/me', { token: bad.token })).j; A.deepEqual(me.notices.map(n => n.kind), ['hidden', 'restored', 'deleted', 'blocked']); A.ok(me.blocked);
  A.deepEqual((await call('GET', '/v1/me', { token: w[0].token })).j.notices.map(n => n.kind), ['report_no']); A.deepEqual((await call('GET', '/v1/me', { token: w[3].token })).j.notices.map(n => n.kind), ['report_ok']);
  await call('DELETE', '/v1/me', { token: bad.token }); A.equal((await say(bad, 'topic_health', 'опять')).s, 401, 'вернуться под тем же ключом нельзя');
  A.equal((await call('GET', '/v1/mod/blocked', { token: m.token })).j.users.length, 1); await call('POST', '/v1/mod/user/' + bad.code, { token: m.token, body: { action: 'unblock' } }); A.equal((await call('GET', '/v1/mod/blocked', { token: m.token })).j.users.length, 0);
});
test('подбор кода модератора ограничен', async () => { const a = await join(); let last; for (let i = 0; i < 6; i++) last = await call('POST', '/v1/mod/login', { token: a.token, ip: '8.8.8.' + i, body: { code: 'x' + i } }); A.equal(last.s, 429); });
test('свои данные: копия и полное удаление; ответы и непрочитанное', async () => {
  const a = await join('Ирина'), b = await join('Олег'), id = (await say(a, 'land_rp', 'мой вопрос')).j.id; await say(b, 'land_rp', 'мой ответ', { reply: id });
  A.equal((await read(a, 'land_rp')).msgs[1].reply.text, 'мой вопрос'); A.deepEqual((await call('GET', `/v1/unread?rooms=land_rp:${id},city_net:0,topic_docs:0`, { token: a.token })).j, { land_rp: 1, topic_docs: 0 });
  A.equal((await call('GET', '/v1/me/export', { token: a.token })).j.messages[0].text, 'мой вопрос');
  await call('DELETE', '/v1/me', { token: a.token }); A.equal((await call('GET', '/v1/me', { token: a.token })).s, 401); const r = await read(b, 'land_rp'); A.equal(r.msgs.length, 1); A.equal(r.msgs[0].reply.text, '');
  A.equal((await db(`SELECT count(*)::int n FROM msgs WHERE text LIKE '%вопрос%'`)).rows[0].n, 0);
});
test('старое удаляется само', async () => {
  const a = await join(); const o = (await say(a, 'flea_by', 'старый стол')).j.id, n = (await say(a, 'topic_docs', 'новое')).j.id;
  await db(`UPDATE msgs SET created = now() - interval '61 days' WHERE id = ANY($1)`, [[o, n]]); await app.clean(); A.equal((await read(a, 'flea_by')).msgs.length, 0); A.equal((await read(a, 'topic_docs')).msgs.length, 1);
});
test('мусор на входе не роняет сервер', async () => {
  const a = await join(); for (const b of ['{', '[]', 'null', '"x"', '{"text":{"a":1}}', '{"text":"x","reply":"1;DROP"}', '{"text":"\\u0000"}']) { const r = await fetch(base + '/v1/rooms/topic_talk', { method: 'POST', headers: { Authorization: 'Bearer ' + a.token }, body: b }); A.ok(r.status < 500, b + r.status); }
  const big = await fetch(base + '/v1/rooms/topic_talk', { method: 'POST', headers: { Authorization: 'Bearer ' + a.token }, body: 'x'.repeat(900000) }).then(r => r.status, () => 413); A.equal(big, 413);
  A.equal((await call('GET', "/v1/rooms/topic_talk'--", { token: a.token })).s, 404); A.equal((await call('GET', '/v1/msg/99999999999999999999/report', { token: a.token })).s, 404); A.equal((await call('GET', '/health')).j.ok, true);
});

test('код модератора сменили — права пропали; нерешённое и ушедшие удаляются', async () => {
  const m = await join('Наталья'), a = await join('Жертва'), w = await join('Анна'); await call('POST', '/v1/mod/login', { token: m.token, ip: '7.7.7.7', body: { code: CODE } }); A.equal((await call('GET', '/v1/mod/reports', { token: m.token })).s, 200);
  const two = await createApp({ db: process.env.TEST_DB, modCode: 'drugoj-kod-2028' }); await new Promise(r => two.server.listen(0, '127.0.0.1', r)); A.equal((await fetch(`http://127.0.0.1:${two.server.address().port}/v1/mod/reports`, { headers: { Authorization: 'Bearer ' + m.token } })).status, 403); await two.server.stop();
  const id = (await say(a, 'topic_leisure', 'мой адрес такой-то')).j.id; await call('POST', `/v1/msg/${id}/report`, { token: w.token, body: { reason: 'private' } }); A.equal((await call('GET', '/v1/me/export', { token: a.token })).j.reports_about_me.length, 1);
  await call('POST', '/v1/mod/user/' + a.code, { token: m.token, body: { action: 'block', days: 1, reason: 'private' } }); await call('DELETE', '/v1/me', { token: a.token }); A.equal((await call('GET', '/v1/me/export', { token: a.token })).s, 401);
  A.equal((await db(`SELECT count(*)::int n FROM reports WHERE name = 'Жертва'`)).rows[0].n, 0); await db(`UPDATE users SET blocked_until = now() - interval '1 hour' WHERE code = $1`, [a.code]); await db(`UPDATE reports SET created = now() - interval '200 days'`); await app.clean();
  A.equal((await db('SELECT count(*)::int n FROM users WHERE code = $1', [a.code])).rows[0].n, 0); A.equal((await db('SELECT count(*)::int n FROM reports WHERE done IS NULL')).rows[0].n, 0);
});
test('скрытые люди: не в счёте новых, видно чья цитата', async () => {
  const a = await join('Ирина'), b = await join('Олег'), id = (await say(b, 'land_he', 'от Олега')).j.id; await say(a, 'land_he', 'ответ', { reply: id }); const c = await join('Анна');
  A.equal((await call('GET', `/v1/unread?rooms=land_he:0&hide=${b.code}`, { token: c.token })).j.land_he, 1); A.equal((await read(c, 'land_he')).msgs[1].reply.code, b.code);
});
