#!/usr/bin/env bash
# =====================================================================
# One-command Ubuntu/Debian VPS Bootstrap Script for Royal Hotel PMS
# Run on a fresh VPS when ready: sudo bash scripts/setup-vps.sh
# =====================================================================
set -euo pipefail

APP_DIR="/opt/royal-hotel"
REPO_URL="https://github.com/ptitvn/project_Example_Project_Holiday.git"

echo "=== 1. Installing Docker & Compose Plugin ==="
apt-get update -y
apt-get install -y ca-certificates curl gnupg git ufw
curl -fsSL https://get.docker.com | sh
systemctl enable --now docker

echo "=== 2. Configuring UFW Firewall (SSH 22, HTTP 80, HTTPS 443, Grafana 3000) ==="
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 3000/tcp
ufw --force enable

echo "=== 3. Cloning Repository into ${APP_DIR} ==="
if [ ! -d "${APP_DIR}" ]; then
  git clone "${REPO_URL}" "${APP_DIR}"
fi
cd "${APP_DIR}"

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo ">>> IMPORTANT: Edit ${APP_DIR}/.env with strong passwords before going live!"
fi

echo "=== 4. Setting up Daily MySQL Backup Cron (02:00 AM) ==="
chmod +x scripts/backup-mysql.sh
(crontab -l 2>/dev/null | grep -v "backup-mysql.sh"; echo "0 2 * * * cd ${APP_DIR} && ./scripts/backup-mysql.sh >> /var/log/qlks-backup.log 2>&1") | crontab -

echo "=== 5. Pulling Images & Starting Stack ==="
docker compose -f docker-compose.prod.yml pull
docker compose -f docker-compose.prod.yml up -d

echo "=== DONE! Royal Hotel PMS is live on http://$(curl -s ifconfig.me) ==="
