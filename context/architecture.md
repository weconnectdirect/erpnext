# Architecture

```
Internet ─▶ host nginx :443 (TLS, erp-cyber-stack.conf)
              └─▶ 127.0.0.1:8001 ─▶ erpnext-frontend :8080 (nginx in container)
                                        ├─▶ backend :8000  (gunicorn / Frappe)
                                        └─▶ websocket :9000 (socket.io, node)
backend, workers, scheduler ─▶ db (MariaDB 10.6) :3306
                            ─▶ redis-cache :6379 (cache)
                            ─▶ redis-queue :6379 (RQ jobs + socketio pub/sub)
```

## Services (`docker-compose.yml`)

| Service | Image | Role | Restart |
|---|---|---|---|
| backend | frappe/erpnext:v15.121.4 | Gunicorn web app | unless-stopped |
| frontend | frappe/erpnext:v15.121.4 | nginx, serves assets and proxies to backend/websocket. Published on `127.0.0.1:8001` only | unless-stopped |
| websocket | frappe/erpnext:v15.121.4 | socket.io realtime | unless-stopped |
| queue-short | frappe/erpnext:v15.121.4 | RQ worker, `short` queue | unless-stopped |
| queue-long | frappe/erpnext:v15.121.4 | RQ worker, `long,default` queues | unless-stopped |
| scheduler | frappe/erpnext:v15.121.4 | `bench schedule` (cron jobs) | unless-stopped |
| configurator | frappe/erpnext:v15.121.4 | One-shot. Writes `common_site_config.json` (db/redis/socketio) | no |
| create-site | frappe/erpnext:v15.121.4 | One-shot. Ran `bench new-site` once. **Don't re-run** | no |
| db | mariadb:10.6 | Database (utf8mb4) | unless-stopped |
| redis-cache / redis-queue | redis:6.2-alpine | Cache / queue | unless-stopped |

## Volumes (named `erpnext_<name>`)

| Volume | Mount | Criticality |
|---|---|---|
| `erpnext_db` | `/var/lib/mysql` | **Critical**: all ERP data |
| `erpnext_sites` | `frappe-bench/sites` | **Critical**: site_config (encryption key), uploaded files, backups |
| `erpnext_logs` | `frappe-bench/logs` | Logs |
| `erpnext_redis-*` | `/data` | Disposable |

There is deliberately **no assets volume**, so assets come from the image. See `docs/UPGRADE.md`.

## Network

The `erpnext-network` bridge network has a fixed name. Only `frontend` publishes a port, and only on loopback.

## Installed apps

Production: `frappe` and `erpnext`, with no custom apps yet. Staging and the theme are described in `docs/THEME-AND-STAGING.md`.
The `erp_theme` app is built into the custom image `erpnext-theme` from `theme/Dockerfile`. Staging runs as a separate
Compose project (`docker-compose.staging.yml`) with its own database and volumes.
