// Сервер чата «Опоры». Вход без телефона и почты: устройство получает случайный ключ, в базе хранится только его отпечаток.
// Адреса (IP) в базу и журналы не пишутся: они нужны только в памяти, чтобы ограничить частоту запросов.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { Pool, types } = require('pg');
const R = require('./rules');
types.setTypeParser(20, Number); // bigint → число: до 9·10¹⁵ точно
const ROOMS = new Set(require('./rooms.json'));
const REASONS = ['rude', 'fraud', 'ads', 'private', 'illegal', 'other'];
const KEEP = { market: 60, talk: 180, report: 90, open: 180, notice: 90, user: 365, log: 365 }; // дней
const isMarket = r => /^(flea|free)_/.test(r);

class Err extends Error { constructor(status, code, extra) { super(code); this.status = status; this.body = Object.assign({ error: code }, extra); } }

/* Счётчики частоты: не больше n за ms на ключ */
class Limit {
  constructor() { this.m = new Map(); }
  hit(key, n, ms) {
    const t = Date.now(); let x = this.m.get(key);
    if (!x || x.t < t) { x = { c: 0, t: t + ms }; this.m.set(key, x); }
    if (++x.c > n) throw new Err(429, 'many', { wait: Math.ceil((x.t - t) / 1000) });
  }
  sweep() { const t = Date.now(); for (const [k, x] of this.m) if (x.t < t) this.m.delete(k); }
}

async function createApp(opt) {
  const pool = opt.pool || new Pool({ connectionString: opt.db, max: 12, statement_timeout: 10000 });
  pool.on('error', e => console.error('база:', e.message));
  await pool.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  const gap = opt.gap == null ? 10 : opt.gap, waitMs = opt.waitMs || 25000, lim = new Limit(), waiters = new Map();
  const salt = crypto.randomBytes(16), ipKey = ip => crypto.createHmac('sha256', salt).update(ip).digest('base64').slice(0, 16);
  const modKey = opt.modCode ? crypto.createHash('sha256').update('moder:' + opt.modCode).digest('base64').slice(0, 22) : '-';
  const hash = t => crypto.createHash('sha256').update(t).digest();
  const q = async (s, a) => (await pool.query(s, a)).rows;

  /* Все изменения сообщений — по одному: тогда номера rev появляются в базе строго по порядку и клиент ничего не пропустит */
  async function change(fn) {
    const c = await pool.connect(), touched = new Set();
    try {
      await c.query('BEGIN'); await c.query('SELECT pg_advisory_xact_lock(7001)');
      const r = await fn(async (s, a) => (await c.query(s, a)).rows, room => touched.add(room));
      await c.query('COMMIT'); touched.forEach(wake); return r;
    } catch (e) { await c.query('ROLLBACK').catch(() => { }); throw e; } finally { c.release(); }
  }
  const wake = room => { const s = waiters.get(room); if (s) { waiters.delete(room); s.forEach(f => f()); } };
  const waitRoom = (room, req) => new Promise(ok => {
    let s = waiters.get(room); if (!s) waiters.set(room, s = new Set());
    const done = () => { clearTimeout(t); req.off('close', done); s.delete(done); if (!s.size && waiters.get(room) === s) waiters.delete(room); ok(); };
    const t = setTimeout(done, waitMs); s.add(done); req.on('close', done);
  });

  const roomOf = r => { if (!ROOMS.has(r)) throw new Err(404, 'room'); return r; };
  const num = (v, bad) => { if (v == null || v === '') return bad; const n = Number(v); if (!Number.isSafeInteger(n) || n < 0) throw new Err(400, 'bad'); return n; };
  const COLS = `m.id, m.name, m.place, m.text, m.photo, m.reply_to, m.created AS at, m.gone, u.code, (u.moder AND u.moder_key = '${modKey}') AS moder, (m.user_id = $1) AS mine, (SELECT code FROM users WHERE id = r.user_id) AS r_code, r.name AS r_name, left(r.text, 120) AS r_text, r.gone AS r_gone`;
  const FROM = `FROM msgs m LEFT JOIN users u ON u.id = m.user_id LEFT JOIN msgs r ON r.id = m.reply_to AND r.room = m.room`;
  const show = m => m.gone ? { id: m.id, gone: m.gone } : { id: m.id, code: m.code || '', name: m.name, place: m.place, text: m.text, photo: m.photo || undefined, at: m.at, mine: m.mine || undefined, mod: m.moder || undefined,
    reply: m.reply_to ? { id: m.reply_to, name: m.r_gone || !m.r_name ? '' : m.r_name, text: m.r_gone ? '' : m.r_text || '', code: m.r_gone ? undefined : m.r_code || undefined } : undefined };

  async function auth(req) {
    const m = /^Bearer ([\w-]{43})$/.exec(req.headers.authorization || ''); if (!m) throw new Err(401, 'auth');
    const [u] = await q('SELECT * FROM users WHERE token_hash = $1', [hash(m[1])]); if (!u) throw new Err(401, 'auth');
    u.blocked = u.blocked_until && u.blocked_until > new Date(); u.moder = u.moder && u.moder_key === modKey;
    if (u.left_chat) throw new Err(401, 'auth');
    lim.hit('u' + u.id, 240, 60000);
    return u;
  }
  const free = u => { if (u.blocked) throw new Err(403, 'blocked', { until: u.blocked_until, reason: u.block_reason }); };
  const moder = u => { if (!u.moder) throw new Err(403, 'moder'); };
  const reasonOf = r => { if (!REASONS.includes(r)) throw new Err(400, 'reason'); return r; };
  const nameOf = v => { const n = R.line(v, 30), b = R.badName(n); if (b) throw new Err(400, b === 'short' ? 'short' : 'name'); return n; };
  const snip = m => ([...m.text].slice(0, 140).join('') || '[фото]');
  const log = (x, u, action, target, reason) => x('INSERT INTO modlog (moder_code, action, target, reason) VALUES ($1,$2,$3,$4)', [u.code, action, String(target), reason || '']);

  /* убрать сообщение: текст и фото стираются сразу, остаётся пустая отметка, чтобы оно исчезло у всех */
  async function erase(x, touch, m, how) {
    await x(`UPDATE msgs SET gone = $2, text = '', name = '', place = '', photo = false, rev = nextval('chat_rev') WHERE id = $1`, [m.id, how]);
    await x('DELETE FROM photos WHERE msg_id = $1', [m.id]); touch(m.room);
  }
  async function closeReports(x, id, ok) {
    const done = await x('UPDATE reports SET done = now(), result = $2 WHERE msg_id = $1 AND done IS NULL RETURNING by_id, snapshot', [id, ok ? 'removed' : 'kept']);
    for (const r of done) if (r.by_id) await x('INSERT INTO notices (user_id, kind, snippet) VALUES ($1,$2,$3)', [r.by_id, ok ? 'report_ok' : 'report_no', [...r.snapshot].slice(0, 140).join('')]);
  }
  async function modRemove(x, touch, u, id, reason) {
    const [m] = await x('SELECT * FROM msgs WHERE id = $1 FOR UPDATE', [id]);
    const [rep] = await x('SELECT snapshot, author_id FROM reports WHERE msg_id = $1 ORDER BY id LIMIT 1', [id]);
    if (!m && !rep) throw new Err(404, 'gone');
    if (m && m.gone !== 'self' && m.gone !== 'mod') {
      const s = snip(m); await erase(x, touch, m, 'mod');
      if (m.user_id) await x(`INSERT INTO notices (user_id, kind, reason, snippet) VALUES ($1,'deleted',$2,$3)`, [m.user_id, reason, s]);
      await log(x, u, 'delete', id, reason);
    }
    await closeReports(x, id, true);
  }
  async function block(x, touch, u, target, days, reason, wipe) {
    const [t] = await x('SELECT id, code, moder AND moder_key = $2 AS moder FROM users WHERE id = $1', [target, modKey]); if (!t) throw new Err(404, 'user');
    if (t.moder) throw new Err(400, 'moder');
    const [b] = await x(`UPDATE users SET blocked_until = now() + make_interval(days => $2::int), block_reason = $3 WHERE id = $1 RETURNING blocked_until`, [t.id, days, reason]);
    await x(`INSERT INTO notices (user_id, kind, reason, until) VALUES ($1,'blocked',$2,$3)`, [t.id, reason, b.blocked_until]);
    await log(x, u, `block ${days}`, t.code, reason);
    if (wipe) for (const m of await x('SELECT id, room FROM msgs WHERE user_id = $1 AND (gone IS NULL OR gone = \'auto\')', [t.id])) { await erase(x, touch, m, 'mod'); await closeReports(x, m.id, true); }
  }

  const api = {
    async 'POST /v1/join'({ ip, body }) {
      lim.hit('j' + ip, 30, 3600e3); // у мобильных операторов один адрес на многих, поэтому не строже
      const name = nameOf(body.name); if (body.agreed !== true) throw new Err(400, 'rules');
      const token = crypto.randomBytes(32).toString('base64url'), code = [...crypto.randomBytes(8)].map(b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
      await q('INSERT INTO users (code, token_hash, name, place) VALUES ($1,$2,$3,$4)', [code, hash(token), name, R.problem(R.line(body.place, 40)) ? '' : R.line(body.place, 40)]);
      return { token, code };
    },
    async 'GET /v1/me'({ user }) {
      if (user.seen.toDateString() !== new Date().toDateString()) await q('UPDATE users SET seen = current_date WHERE id = $1', [user.id]);
      const notices = await q('SELECT id, kind, reason, snippet, until, created AS at FROM notices WHERE user_id = $1 AND seen IS NULL ORDER BY id LIMIT 20', [user.id]);
      const out = { code: user.code, name: user.name, place: user.place, notices, blocked: user.blocked ? { until: user.blocked_until, reason: user.block_reason } : undefined };
      if (user.moder) { out.moder = true; out.reports = (await q('SELECT count(DISTINCT msg_id) AS n FROM reports WHERE done IS NULL'))[0].n; }
      return out;
    },
    async 'POST /v1/me'({ user, body }) {
      free(user); const name = nameOf(body.name), place = R.problem(R.line(body.place, 40)) ? '' : R.line(body.place, 40);
      lim.hit('n' + user.id, 10, 3600e3); await q('UPDATE users SET name = $2, place = $3 WHERE id = $1', [user.id, name, place]); return { name, place };
    },
    async 'POST /v1/me/seen'({ user, body }) { await q('UPDATE notices SET seen = now() WHERE user_id = $1 AND id <= $2 AND seen IS NULL', [user.id, num(body.id, 0)]); return {}; },
    /* копия своих данных (ст. 15 и 20 DSGVO) */
    async 'GET /v1/me/export'({ user }) {
      lim.hit('e' + user.id, 5, 3600e3);
      return { name: user.name, place: user.place, code: user.code, created: user.created, last_seen: user.seen, blocked_until: user.blocked_until, block_reason: user.block_reason,
        messages: await q(`SELECT m.id, m.room, m.text, m.created, m.gone = 'auto' AS hidden, encode(p.data, 'base64') AS photo_jpeg FROM msgs m LEFT JOIN photos p ON p.msg_id = m.id WHERE m.user_id = $1 AND (m.gone IS NULL OR m.gone = 'auto') ORDER BY m.id`, [user.id]),
        reports_about_me: await q('SELECT snapshot, reason, created, result FROM reports WHERE author_id = $1 ORDER BY id', [user.id]),
        reports: await q('SELECT snapshot, reason, comment, created, result FROM reports WHERE by_id = $1 ORDER BY id', [user.id]),
        decisions: await q('SELECT kind, reason, snippet, until, created FROM notices WHERE user_id = $1 ORDER BY id', [user.id]) };
    },
    /* удалить себя: сообщения стираются у всех (ст. 17 DSGVO) */
    async 'DELETE /v1/me'({ user }) {
      await change(async (x, touch) => {
        for (const m of await x('SELECT id, room FROM msgs WHERE user_id = $1 AND (gone IS NULL OR gone = \'auto\')', [user.id])) await erase(x, touch, m, 'self');
        // у заблокированного остаётся только обезличенная отметка о блокировке до её конца
        await x(`UPDATE reports SET name = '—' WHERE author_id = $1`, [user.id]);
        if (user.blocked) { await x('DELETE FROM notices WHERE user_id = $1', [user.id]); await x(`UPDATE users SET name = '—', place = '', left_chat = true WHERE id = $1`, [user.id]); } else await x('DELETE FROM users WHERE id = $1', [user.id]);
      });
      return {};
    },
    async 'GET /v1/unread'({ user, query }) {
      const want = (query.get('rooms') || '').split(',').slice(0, 40).map(s => s.split(':')).filter(a => ROOMS.has(a[0]) && /^\d{1,15}$/.test(a[1] || ''));
      if (!want.length) return {}; const hide = (query.get('hide') || '').split(',').filter(c => /^[a-z0-9]{8}$/.test(c)).slice(0, 100);
      const rows = await q(`SELECT w.room, (SELECT count(*) FROM (SELECT 1 FROM msgs m WHERE m.room = w.room AND m.id > w.last AND m.gone IS NULL AND m.user_id IS DISTINCT FROM $3 AND NOT EXISTS (SELECT 1 FROM users h WHERE h.id = m.user_id AND h.code = ANY($4)) LIMIT 100) z) AS n
        FROM unnest($1::text[], $2::bigint[]) AS w(room, last)`, [want.map(a => a[0]), want.map(a => Number(a[1])), user.id, hide]);
      return Object.fromEntries(rows.map(r => [r.room, r.n]));
    },
    async 'GET /v1/rooms/:room'({ user, req, params, query }) {
      const room = roomOf(params.room), before = num(query.get('before'), null), after = num(query.get('after'), null);
      if (before != null) { const rows = await q(`SELECT ${COLS} ${FROM} WHERE m.room = $2 AND m.id < $3 AND m.gone IS NULL ORDER BY m.id DESC LIMIT 51`, [user.id, room, before]); return { msgs: rows.slice(0, 50).reverse().map(show), more: rows.length > 50 }; }
      if (after == null) {
        const [c] = await q('SELECT coalesce(max(rev), 0) AS rev FROM msgs WHERE room = $1', [room]);
        const rows = await q(`SELECT ${COLS} ${FROM} WHERE m.room = $2 AND m.gone IS NULL ORDER BY m.id DESC LIMIT 51`, [user.id, room]);
        return { msgs: rows.slice(0, 50).reverse().map(show), more: rows.length > 50, rev: c.rev };
      }
      const fresh = () => q(`SELECT m.rev, ${COLS} ${FROM} WHERE m.room = $2 AND m.rev > $3 ORDER BY m.rev LIMIT 100`, [user.id, room, after]);
      let rows, k = 'w' + user.id; const open = api.open.get(k) || 0;
      if (query.get('wait') && open < 3) {
        api.open.set(k, open + 1);
        // сначала встаём в очередь, потом смотрим в базу — иначе сообщение могло бы проскочить между
        try { const w = waitRoom(room, req); rows = await fresh(); if (!rows.length) { await w; rows = req.destroyed ? [] : await fresh(); } } finally { const n = api.open.get(k) - 1; n > 0 ? api.open.set(k, n) : api.open.delete(k); }
      } else rows = await fresh();
      return { msgs: rows.map(show), rev: rows.length ? rows[rows.length - 1].rev : after };
    },
    async 'POST /v1/rooms/:room'({ user, params, body }) {
      const room = roomOf(params.room); free(user);
      const text = [...R.clean(body.text).replace(/\n{3,}/g, '\n\n').trim()].slice(0, 1000).join(''), key = body.key == null ? null : String(body.key).slice(0, 40), reply = num(body.reply, null);
      let photo = null;
      if (body.photo) { if (!isMarket(room)) throw new Err(400, 'photo'); photo = R.jpeg(Buffer.from(String(body.photo), 'base64')); if (!photo) throw new Err(400, 'photo'); }
      if (!text && !photo) throw new Err(400, 'empty');
      const bad = R.problem(text); if (bad) throw new Err(400, bad);
      return change(async (x, touch) => {
        if (key) { const [old] = await x('SELECT id FROM msgs WHERE user_id = $1 AND key = $2', [user.id, key]); if (old) return { id: old.id }; }
        const [u] = await x(`SELECT u.name, u.place, u.blocked_until > now() AS b, greatest(0, $2 - extract(epoch FROM now() - u.last_msg))::float AS wait, u.created > now() - interval '1 day' AS fresh,
          (SELECT count(*) FROM msgs m WHERE m.user_id = u.id AND m.created > now() - interval '1 day') AS day,
          EXISTS (SELECT 1 FROM msgs m WHERE m.user_id = u.id AND m.room = $3 AND m.text = $4 AND $4 <> '' AND m.created > now() - interval '1 hour') AS same FROM users u WHERE u.id = $1`, [user.id, gap, room, text]);
        if (!u) throw new Err(401, 'auth'); if (u.b) throw new Err(403, 'blocked');
        if (u.wait > 0) throw new Err(429, 'slow', { wait: Math.ceil(u.wait) });
        if (u.day >= (u.fresh ? 40 : 200)) throw new Err(429, 'day'); if (u.same) throw new Err(400, 'same');
        const [m] = await x(`INSERT INTO msgs (rev, room, user_id, key, name, place, text, reply_to, photo) VALUES (nextval('chat_rev'),$1,$2,$3,$4,$5,$6,(SELECT id FROM msgs WHERE id = $7 AND room = $1 AND gone IS NULL),$8) RETURNING id`, [room, user.id, key, u.name, u.place, text, reply, !!photo]);
        if (photo) await x('INSERT INTO photos (msg_id, data) VALUES ($1,$2)', [m.id, photo]);
        await x('UPDATE users SET last_msg = clock_timestamp() WHERE id = $1', [user.id]); touch(room); return { id: m.id };
      });
    },
    async 'GET /v1/photo/:id'({ params }) { const [p] = await q('SELECT p.data FROM photos p JOIN msgs m ON m.id = p.msg_id WHERE p.msg_id = $1 AND m.gone IS NULL', [num(params.id)]); if (!p) throw new Err(404, 'gone'); return p.data; },
    async 'DELETE /v1/msg/:id'({ user, params, query }) {
      const id = num(params.id);
      return change(async (x, touch) => {
        const [m] = await x('SELECT id, room, user_id, gone FROM msgs WHERE id = $1 FOR UPDATE', [id]); if (!m) throw new Err(404, 'gone');
        if (m.user_id === user.id) { if (!m.gone || m.gone === 'auto') await erase(x, touch, m, 'self'); return {}; }
        moder(user); await modRemove(x, touch, user, id, reasonOf(query.get('reason'))); return {};
      });
    },
    async 'POST /v1/msg/:id/report'({ user, params, body }) {
      const id = num(params.id), reason = reasonOf(body.reason), comment = R.line(body.comment, 300);
      free(user); lim.hit('r' + user.id, 20, 86400e3);
      return change(async (x, touch) => {
        const [m] = await x('SELECT * FROM msgs WHERE id = $1 FOR UPDATE', [id]); if (!m || m.gone) throw new Err(404, 'gone');
        if (m.user_id === user.id) throw new Err(400, 'own');
        const ins = await x('INSERT INTO reports (msg_id, author_id, by_id, room, name, snapshot, reason, comment) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING RETURNING id', [id, m.user_id, user.id, m.room, m.name, (m.photo ? '[фото] ' : '') + m.text, reason, comment]);
        // три жалобы от тех, кто сам пишет в чат больше суток, скрывают сообщение до решения модератора; проверенное модератором уже не скрывается
        const [c] = await x(`SELECT count(*) AS n FROM reports r JOIN users u ON u.id = r.by_id WHERE r.msg_id = $1 AND u.created < now() - $2 * interval '1 second'
          AND (SELECT count(*) FROM msgs z WHERE z.user_id = u.id AND z.gone IS DISTINCT FROM 'mod') >= $3 AND (SELECT count(*) FROM reports z WHERE z.by_id = u.id AND z.result = 'kept') < 5`, [id, opt.trust == null ? 86400 : opt.trust, opt.minMsgs == null ? 3 : opt.minMsgs]);
        const [a] = await x('SELECT moder AND moder_key = $2 AS moder FROM users WHERE id = $1', [m.user_id, modKey]);
        if (ins.length && c.n >= 3 && !m.checked && !(a && a.moder)) {
          await x(`UPDATE msgs SET gone = 'auto', rev = nextval('chat_rev') WHERE id = $1`, [id]); touch(m.room);
          if (m.user_id) await x(`INSERT INTO notices (user_id, kind, snippet) VALUES ($1,'hidden',$2)`, [m.user_id, snip(m)]);
        }
        return {};
      });
    },
    /* --- модератор --- */
    async 'POST /v1/mod/login'({ user, body, ip }) {
      lim.hit('m' + ip, 5, 3600e3); lim.hit('mu' + user.id, 5, 3600e3);
      const a = hash(String(body.code || '')), ok = opt.modCode && opt.modCode.length >= 12 && crypto.timingSafeEqual(a, hash(opt.modCode)); if (!ok) throw new Err(403, 'code');
      free(user); await q('UPDATE users SET moder = true, moder_key = $2 WHERE id = $1', [user.id, modKey]); await log(q, user, 'login', user.code); return {};
    },
    async 'POST /v1/mod/logout'({ user }) { await q('UPDATE users SET moder = false WHERE id = $1', [user.id]); return {}; },
    async 'GET /v1/mod/reports'({ user }) {
      moder(user);
      return { reports: await q(`SELECT r.msg_id AS id, r.room, r.name, r.snapshot AS text, min(r.created) AS at, count(*) AS n, array_agg(DISTINCT r.reason) AS reasons, array_remove(array_agg(DISTINCT r.comment), '') AS comments, m.gone, coalesce(m.photo, false) AS photo, u.code, u.blocked_until,
        (SELECT count(DISTINCT z.msg_id) FROM reports z WHERE z.author_id = r.author_id AND z.result = 'removed') AS before
        FROM reports r LEFT JOIN msgs m ON m.id = r.msg_id LEFT JOIN users u ON u.id = r.author_id WHERE r.done IS NULL GROUP BY r.msg_id, r.room, r.name, r.snapshot, m.gone, m.photo, u.code, u.blocked_until, r.author_id ORDER BY min(r.created) LIMIT 50`) };
    },
    async 'GET /v1/mod/photo/:id'({ user, params }) { moder(user); const [p] = await q('SELECT data FROM photos WHERE msg_id = $1', [num(params.id)]); if (!p) throw new Err(404, 'gone'); return p.data; },
    /* решение по жалобе: keep | delete | block */
    async 'POST /v1/mod/reports/:id'({ user, params, body }) {
      moder(user); const id = num(params.id);
      return change(async (x, touch) => {
        if (body.action === 'keep') {
          const [m] = await x('SELECT * FROM msgs WHERE id = $1 FOR UPDATE', [id]);
          if (m) await x('UPDATE msgs SET checked = true WHERE id = $1', [id]);
          if (m && m.gone === 'auto') { await x(`UPDATE msgs SET gone = NULL, rev = nextval('chat_rev') WHERE id = $1`, [id]); touch(m.room); if (m.user_id) await x(`INSERT INTO notices (user_id, kind, snippet) VALUES ($1,'restored',$2)`, [m.user_id, snip(m)]); }
          await closeReports(x, id, false); await log(x, user, 'keep', id); return {};
        }
        if (body.action !== 'delete' && body.action !== 'block') throw new Err(400, 'bad');
        const reason = reasonOf(body.reason), days = Math.min(3650, num(body.days, 7)) || 7;
        const [r] = await x('SELECT author_id FROM reports WHERE msg_id = $1 LIMIT 1', [id]);
        await modRemove(x, touch, user, id, reason);
        if (body.action === 'block') { if (!r || !r.author_id) throw new Err(404, 'user'); await block(x, touch, user, r.author_id, days, reason, !!body.wipe); }
        return {};
      });
    },
    async 'GET /v1/mod/blocked'({ user }) { moder(user); return { users: await q(`SELECT code, name, blocked_until AS until, block_reason AS reason FROM users WHERE blocked_until > now() ORDER BY blocked_until LIMIT 200`) }; },
    async 'POST /v1/mod/user/:code'({ user, params, body }) {
      moder(user);
      return change(async (x, touch) => {
        const [t] = await x('SELECT id, code FROM users WHERE code = $1', [params.code]); if (!t) throw new Err(404, 'user');
        if (body.action === 'unblock') { await x('UPDATE users SET blocked_until = NULL, block_reason = NULL WHERE id = $1', [t.id]); await x(`INSERT INTO notices (user_id, kind) VALUES ($1,'unblocked')`, [t.id]); await log(x, user, 'unblock', t.code); return {}; }
        if (body.action !== 'block') throw new Err(400, 'bad');
        await block(x, touch, user, t.id, Math.min(3650, num(body.days, 7)) || 7, reasonOf(body.reason), !!body.wipe); return {};
      });
    },
  };
  Object.defineProperty(api, 'open', { value: new Map() });
  const routes = Object.keys(api).map(k => { const [method, p] = k.split(' '), names = []; return { method, re: new RegExp('^' + p.replace(/:(\w+)/g, (_, n) => { names.push(n); return '([a-z0-9_]{1,60})'; }) + '$'), names, fn: api[k], open: k === 'POST /v1/join' }; });

  const readBody = (req, max) => new Promise((ok, bad) => {
    let n = 0; const parts = [];
    req.on('data', d => { n += d.length; if (n > max) { bad(new Err(413, 'big')); req.removeAllListeners('data'); req.resume(); } else parts.push(d); });
    req.on('error', bad); req.on('aborted', () => bad(new Err(400, 'bad')));
    req.on('end', () => { try { const j = n ? JSON.parse(Buffer.concat(parts).toString('utf8')) : {}; if (!j || typeof j !== 'object' || Array.isArray(j)) throw 0; ok(j); } catch (e) { bad(new Err(400, 'bad')); } });
  });
  const HEAD = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': 'Retry-After', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'", 'Referrer-Policy': 'no-referrer' };

  const server = http.createServer(async (req, res) => {
    const reply = (status, body) => { if (res.destroyed || res.writableEnded) return; const bin = Buffer.isBuffer(body); const h = Object.assign({}, HEAD, { 'Content-Type': bin ? 'image/jpeg' : 'application/json; charset=utf-8' }); if (body && body.wait) h['Retry-After'] = body.wait; if (status === 413) h.Connection = 'close'; res.writeHead(status, h); res.end(body == null ? '' : bin ? body : JSON.stringify(body)); };
    try {
      const url = new URL(req.url, 'http://x');
      if (req.method === 'OPTIONS') { res.writeHead(204, Object.assign({}, HEAD, { 'Access-Control-Allow-Methods': 'GET, POST, DELETE', 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400' })); return res.end(); }
      if (url.pathname === '/health') { await q('SELECT 1'); return reply(200, { ok: true }); }
      // Caddy дописывает настоящий адрес последним; сервер наружу не открыт
      const fwd = opt.proxy ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() : '', raw = fwd || req.socket.remoteAddress || '';
      const ip = ipKey(raw.includes(':') && !raw.startsWith('::ffff:') ? raw.split(':').slice(0, 4).join(':') : raw); // IPv6: один дом — одна подсеть /64
      lim.hit('i' + ip, 1200, 60000);
      for (const r of routes) {
        const m = r.method === req.method && r.re.exec(url.pathname); if (!m) continue;
        const ctx = { req, ip, query: url.searchParams, params: Object.fromEntries(r.names.map((n, i) => [n, m[i + 1]])) };
        if (!r.open) ctx.user = await auth(req);
        ctx.body = req.method === 'POST' ? await readBody(req, /^\/v1\/rooms\//.test(url.pathname) ? 620000 : 16000) : {};
        return reply(200, await r.fn(ctx));
      }
      throw new Err(404, 'path');
    } catch (e) {
      if (e instanceof Err) return reply(e.status, e.body);
      if (e instanceof TypeError && /URL/.test(e.message)) return reply(400, { error: 'bad' });
      console.error(req.method, String(req.url).split('?')[0], e.code || '', e.message); reply(500, { error: 'server' });
    }
  });
  server.requestTimeout = 60000; server.headersTimeout = 15000; server.keepAliveTimeout = 65000;

  /* уборка: старое удаляется само */
  async function clean() {
    lim.sweep();
    await change(async (x, touch) => {
      for (const m of await x(`SELECT id, room FROM msgs WHERE (gone IS NULL OR gone = 'auto') AND created < now() - make_interval(days => CASE WHEN room ~ '^(flea|free)_' THEN $1::int ELSE $2::int END) LIMIT 2000`, [KEEP.market, KEEP.talk])) await erase(x, touch, m, 'self');
    });
    await q(`DELETE FROM msgs WHERE gone IN ('self','mod') AND created < now() - interval '30 days' AND rev < (SELECT coalesce(max(rev), 0) FROM msgs) - 5000`);
    await q('DELETE FROM reports WHERE done < now() - make_interval(days => $1)', [KEEP.report]);
    await q('DELETE FROM reports WHERE done IS NULL AND created < now() - make_interval(days => $1)', [KEEP.open]);
    await q('DELETE FROM users WHERE left_chat AND (blocked_until IS NULL OR blocked_until < now())');
    await q('DELETE FROM notices WHERE created < now() - make_interval(days => $1)', [KEEP.notice]);
    await q('DELETE FROM modlog WHERE created < now() - make_interval(days => $1)', [KEEP.log]);
    await q('DELETE FROM users WHERE seen < current_date - $1::int AND (blocked_until IS NULL OR blocked_until < now()) AND NOT EXISTS (SELECT 1 FROM msgs m WHERE m.user_id = users.id AND m.gone IS NULL)', [KEEP.user]);
  }
  const t1 = setInterval(() => lim.sweep(), 60000), t2 = setInterval(() => clean().catch(e => console.error('уборка:', e.message)), 3600e3); t1.unref(); t2.unref();
  server.stop = async () => { clearInterval(t1); clearInterval(t2); [...waiters.keys()].forEach(wake); server.closeIdleConnections(); await new Promise(ok => { server.close(ok); setTimeout(() => server.closeAllConnections(), 3000).unref(); }); await pool.end(); };
  return { server, pool, clean, limits: lim };
}
module.exports = { createApp, KEEP };

if (require.main === module) (async () => {
  let app; for (let i = 0; ; i++) try { app = await createApp({ db: process.env.DATABASE_URL, modCode: process.env.MOD_CODE, proxy: process.env.PROXY === '1' }); break; } catch (e) { if (i > 20) throw e; console.error('жду базу:', e.message); await new Promise(r => setTimeout(r, 3000)); }
  await app.clean(); app.server.listen(process.env.PORT || 8080, () => console.log('чат «Опоры» работает'));
  for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => app.server.stop().then(() => process.exit(0)));
})().catch(e => { console.error(e); process.exit(1); });
