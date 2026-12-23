# CLAUDE.md

Guidance for Claude Code when working in `/opt/docker/erpnext`.

## What this is

A **production** ERPNext v15 deployment, run with Docker Compose on a shared host.
There is no application source code here, only infrastructure config:

| File | Purpose |
|---|---|
| `docker-compose.yml` | All services (Frappe/ERPNext, MariaDB, Redis, nginx frontend) |
| `.env` | Secrets (DB root password, admin password, API key/secret). **Never read it aloud, print it or commit it.** |
| `.gitignore` | Keeps `.env`, `*.bak` out of git |
| `docs/` | Human runbooks (operations, upgrades, backups, troubleshooting) |
| `context/` | Background context for Claude (architecture, environment, conventions) |

- Site: `erp-cyber-stack.saifenterprise.com` (public: `erp.saifenterprise.com`)
- Public entry: host nginx (`/etc/nginx/sites-available/erp-cyber-stack.conf`) → `127.0.0.1:8001` → `erpnext-frontend:8080`
- Compose project name: `erpnext` (volumes are `erpnext_<name>`)

## Context files

@context/architecture.md
@context/environment.md
@context/conventions.md

## Hard rules

1. **This is production.** Ask before you run anything that restarts, recreates, removes or migrates containers or data
   (`docker compose up/down/restart`, `bench migrate`, `bench restore`, `docker volume rm`, DB writes).
2. **Back up before you change anything risky:** `bench --site <site> backup --with-files`. See `docs/BACKUP-RESTORE.md`.
3. **Never** run `docker compose down -v` or remove the `erpnext_db` / `erpnext_sites` volumes.
4. **Secrets:** don't `cat .env`. When you need its keys, use `sed 's/=.*/=<redacted>/' .env`. Never commit `.env`.
5. **One image tag for everything:** every service uses `erpnext-theme:<tag>`, and that tag must match the base tag in `theme/Dockerfile`. Change the Dockerfile and all services together, then rebuild the image (see `docs/UPGRADE.md`).
6. **Don't bring back a named `assets` volume.** Assets ship inside the image. A persistent volume keeps stale CSS/JS after upgrades.
7. Don't run `create-site` again. The site already exists, so running it would fail or cause damage.
8. Host nginx and certbot are shared with many other sites. Run `sudo nginx -t` before any reload, and only touch `erp-cyber-stack.conf`.

## Common commands

```bash
cd /opt/docker/erpnext
docker compose ps                                   # status
docker compose logs -f --tail=100 backend           # logs
docker exec -it erpnext-backend bash                # shell into bench
docker exec erpnext-backend bench --site erp-cyber-stack.saifenterprise.com <cmd>
docker exec erpnext-backend bench --site erp-cyber-stack.saifenterprise.com backup --with-files
```

For details, see `docs/OPERATIONS.md` and `docs/UPGRADE.md`.

## Git

- Branch `main`, a single initial commit. Commit config changes with clear messages, and never commit secrets or backups.
