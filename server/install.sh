#!/bin/bash
# Установка чата «Опоры» на чистый сервер Ubuntu 24.04. Подробно — server/README.md
# Запуск от root: DOMAIN=chat.example.org MOD_CODE='длинный код' bash install.sh
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
DOMAIN="${DOMAIN:-}"
MOD_CODE="${MOD_CODE:-}"
[[ "$DOMAIN" =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]] || { echo "DOMAIN: нужен адрес вида chat.example.org"; exit 1; }
[[ "$MOD_CODE" =~ ^[A-Za-z0-9_-]{12,}$ ]] || { echo "MOD_CODE: не меньше 12 знаков, только латинские буквы, цифры, - и _"; exit 1; }
apt-get update -q
apt-get install -yq docker.io docker-compose-v2 git ufw unattended-upgrades
systemctl enable --now docker
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
[ -d /opt/opora ] || git clone --depth 1 --filter=blob:none --sparse https://github.com/jusik5/jusik5 /opt/opora
cd /opt/opora
git sparse-checkout set server
cd server
mkdir -p backup
chmod 700 backup
if [ ! -f .env ]; then
  touch .env
  chmod 600 .env
  printf 'DOMAIN=%s\nMOD_CODE=%s\nDB_PASSWORD=%s\n' "$DOMAIN" "$MOD_CODE" "$(openssl rand -hex 24)" > .env
fi
docker compose up -d --build
install -m 755 update.sh /usr/local/bin/opora-update
echo "Готово. Проверка: https://$DOMAIN/health"
