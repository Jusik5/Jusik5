-- База чата «Опоры». Выполняется при каждом запуске сервера: только добавляет недостающее.
CREATE SEQUENCE IF NOT EXISTS chat_rev;
CREATE TABLE IF NOT EXISTS users (
  id bigserial PRIMARY KEY,
  code text NOT NULL UNIQUE,            -- открытый код участника, виден другим
  token_hash bytea NOT NULL UNIQUE,     -- SHA-256 от ключа устройства; сам ключ не хранится
  name text NOT NULL,
  place text NOT NULL DEFAULT '',
  moder boolean NOT NULL DEFAULT false,
  created timestamptz NOT NULL DEFAULT now(),
  seen date NOT NULL DEFAULT current_date,
  last_msg timestamptz,
  blocked_until timestamptz,
  block_reason text
);
CREATE TABLE IF NOT EXISTS msgs (
  id bigserial PRIMARY KEY,
  rev bigint NOT NULL,                  -- растёт при каждом изменении: по нему приложение забирает новое и удалённое
  room text NOT NULL,
  user_id bigint REFERENCES users(id) ON DELETE SET NULL,
  key text,                             -- от повторной отправки одного и того же
  name text NOT NULL,
  place text NOT NULL DEFAULT '',
  text text NOT NULL DEFAULT '',
  reply_to bigint,
  photo boolean NOT NULL DEFAULT false,
  created timestamptz NOT NULL DEFAULT now(),
  gone text,                            -- null | self | mod | auto (скрыто жалобами до решения)
  UNIQUE (user_id, key)
);
CREATE INDEX IF NOT EXISTS msgs_room_rev ON msgs (room, rev);
CREATE INDEX IF NOT EXISTS msgs_room_id ON msgs (room, id DESC);
CREATE INDEX IF NOT EXISTS msgs_user ON msgs (user_id, created);
CREATE TABLE IF NOT EXISTS photos (msg_id bigint PRIMARY KEY REFERENCES msgs(id) ON DELETE CASCADE, data bytea NOT NULL);
CREATE TABLE IF NOT EXISTS reports (
  id bigserial PRIMARY KEY,
  msg_id bigint,
  author_id bigint REFERENCES users(id) ON DELETE SET NULL,
  by_id bigint REFERENCES users(id) ON DELETE SET NULL,
  room text NOT NULL,
  name text NOT NULL,
  snapshot text NOT NULL,               -- текст на момент жалобы: автор может его удалить
  reason text NOT NULL,
  comment text NOT NULL DEFAULT '',
  created timestamptz NOT NULL DEFAULT now(),
  done timestamptz,
  result text,
  UNIQUE (msg_id, by_id)
);
CREATE INDEX IF NOT EXISTS reports_open ON reports (created) WHERE done IS NULL;
-- решения модератора, о которых надо сообщить человеку
CREATE TABLE IF NOT EXISTS notices (
  id bigserial PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind text NOT NULL,                   -- deleted | hidden | restored | blocked | unblocked | report_ok | report_no
  reason text NOT NULL DEFAULT '',
  snippet text NOT NULL DEFAULT '',
  until timestamptz,
  created timestamptz NOT NULL DEFAULT now(),
  seen timestamptz
);
CREATE INDEX IF NOT EXISTS notices_user ON notices (user_id) WHERE seen IS NULL;
-- журнал решений модераторов
CREATE TABLE IF NOT EXISTS modlog (id bigserial PRIMARY KEY, moder_code text NOT NULL, action text NOT NULL, target text NOT NULL, reason text NOT NULL DEFAULT '', created timestamptz NOT NULL DEFAULT now());
-- добавлено после первой проверки
ALTER TABLE users ADD COLUMN IF NOT EXISTS moder_key text;             -- отпечаток кода модератора: сменили код — права пропали у всех
ALTER TABLE users ADD COLUMN IF NOT EXISTS left_chat boolean NOT NULL DEFAULT false; -- удалил себя, но заблокирован: строка исчезнет, когда кончится блокировка
ALTER TABLE msgs ADD COLUMN IF NOT EXISTS checked boolean NOT NULL DEFAULT false;    -- модератор проверил и оставил: жалобы больше не скрывают само
