# ERPNext (Docker Compose)

A production ERPNext v15 stack for **erp.saifenterprise.com** (also reachable at erp-cyber-stack.saifenterprise.com). The Frappe site name stays `erp-cyber-stack.saifenterprise.com`.

## Quick start

```bash
cd /opt/docker/erpnext
docker compose up -d          # start / apply compose changes
docker compose ps             # check status
```

Open https://erp.saifenterprise.com and log in as `Administrator`. The password is `ADMIN_PASSWORD` in `.env`.

Theme and staging: see `docs/THEME-AND-STAGING.md`.

## Layout

```
.
├── docker-compose.yml   # service definitions
├── .env                 # secrets (chmod 600, git-ignored)
├── CLAUDE.md            # instructions for Claude Code
├── context/             # background context (architecture, environment, conventions)
└── docs/
    ├── OPERATIONS.md        # day-to-day commands
    ├── UPGRADE.md           # upgrading ERPNext versions
    ├── BACKUP-RESTORE.md    # backups and restores
    └── TROUBLESHOOTING.md   # common problems and fixes
```

## Required `.env` keys

| Key | Used by |
|---|---|
| `MYSQL_ROOT_PASSWORD` | `create-site` (DB root login) |
| `MARIADB_ROOT_PASSWORD` | `db` container init |
| `ADMIN_PASSWORD` | `create-site` (Administrator user) |
| `ERPNEXT_API_KEY` / `ERPNEXT_API_SECRET` | external integrations calling the ERPNext API |

Keep the file `chmod 600`. Never commit it.
