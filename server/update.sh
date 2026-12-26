#!/bin/bash
# Обновить чат до последней версии из GitHub
set -euo pipefail
cd /opt/opora
git pull --ff-only
cd server
docker compose pull -q db caddy
docker compose up -d --build
docker compose ps
