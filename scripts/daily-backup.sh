#!/usr/bin/env bash
# Daily full backup (database + files) of the ERPNext site.
# Runs bench inside the running backend container. Backup sets are written
# to the erpnext_sites volume (private/backups). Off-host copy is not done here.
set -euo pipefail

SITE="erp-cyber-stack.saifenterprise.com"

echo "[$(date '+%F %T')] starting backup for ${SITE}"
docker exec erpnext-backend bench --site "${SITE}" backup --with-files
echo "[$(date '+%F %T')] backup finished"

# Keep 14 days of backup sets; delete older files of this site only.
# NOTE: Frappe's hourly job also prunes to the newest `backup_limit` sets
# (System Settings, currently 3). Effective retention is therefore the smaller
# of the two. Raise backup_limit to keep more.
RETENTION_DAYS=14
BACKUP_DIR="/home/frappe/frappe-bench/sites/${SITE}/private/backups"
docker exec erpnext-backend bash -c \
  "find '${BACKUP_DIR}' -type f -name '*-${SITE//./_}-*' -mtime +${RETENTION_DAYS} -print -delete"
echo "[$(date '+%F %T')] pruning done (older than ${RETENTION_DAYS} days)"
