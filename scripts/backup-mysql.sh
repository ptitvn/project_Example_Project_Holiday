#!/usr/bin/env bash
# =====================================================================
# Automated MySQL Backup Script for Royal Hotel PMS (Docker)
# Retention: keeps backups for the last 7 days
# Cron example (02:00 daily): 0 2 * * * /opt/royal-hotel/scripts/backup-mysql.sh
# =====================================================================
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
CONTAINER_NAME="${MYSQL_CONTAINER:-qlks-mysql}"
DB_NAME="${MYSQL_DATABASE:-qlks}"
DB_ROOT_PASS="${MYSQL_ROOT_PASSWORD:-qlks_root_secret_2026}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
OUTPUT_FILE="${BACKUP_DIR}/qlks_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"

echo "[Backup] Dumping database '${DB_NAME}' from container '${CONTAINER_NAME}'..."
docker exec "${CONTAINER_NAME}" mysqldump -u root -p"${DB_ROOT_PASS}" --single-transaction --routines --triggers "${DB_NAME}" | gzip > "${OUTPUT_FILE}"

echo "[Backup] Saved to ${OUTPUT_FILE}"

# Clean up backups older than 7 days
find "${BACKUP_DIR}" -type f -name "qlks_*.sql.gz" -mtime +7 -delete
echo "[Backup] Completed successfully."
