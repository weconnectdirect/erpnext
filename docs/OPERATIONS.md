# Operations runbook

All commands run from `/opt/docker/erpnext`.

```bash
SITE=erp-cyber-stack.saifenterprise.com
```

## Service control

| Task | Command |
|---|---|
| Status | `docker compose ps` |
| Start / apply changes | `docker compose up -d` |
| Restart app processes only | `docker compose restart backend websocket queue-short queue-long scheduler frontend` |
| Stop (keeps data) | `docker compose stop` |
| Remove containers (keeps volumes) | `docker compose down` |
| **Never** | `docker compose down -v` (this deletes the database and site files) |

`configurator` and `create-site` are one-shot jobs (`restart: "no"`). `configurator` can be re-run safely.
`create-site` should **not** be re-run, because the site already exists.

## Logs

```bash
docker compose logs -f --tail=200 backend
docker compose logs -f --tail=200 queue-long queue-short scheduler
docker compose logs -f --tail=200 frontend websocket
docker exec erpnext-backend ls logs/                 # bench log files (volume erpnext_logs)
docker exec erpnext-backend tail -n 200 logs/frappe.log
```

## Bench commands

```bash
docker exec -it erpnext-backend bash                               # interactive shell
docker exec erpnext-backend bench --site $SITE list-apps
docker exec erpnext-backend bench --site $SITE migrate             # after upgrades / app installs
docker exec erpnext-backend bench --site $SITE clear-cache
docker exec erpnext-backend bench --site $SITE clear-website-cache
docker exec erpnext-backend bench --site $SITE set-admin-password '<new>'
docker exec erpnext-backend bench --site $SITE enable-scheduler
docker exec erpnext-backend bench --site $SITE doctor             # scheduler/worker health
docker exec -it erpnext-backend bench --site $SITE console        # Python console (careful)
docker exec -it erpnext-backend bench --site $SITE mariadb        # SQL shell (careful)
```

## Database

```bash
docker exec -it erpnext-db mariadb -uroot -p      # prompts for MARIADB_ROOT_PASSWORD
```

## Reverse proxy (host nginx)

- Config: `/etc/nginx/sites-available/erp-cyber-stack.conf`
- Proxies to `127.0.0.1:8001`. WebSocket upgrade headers are set. Body limit is 50m and timeouts are 300s.
- The certificate is the `fmb-hq.smartmawaid.com` Let's Encrypt cert, which must include this hostname as a SAN.
- After any edit: `sudo nginx -t && sudo systemctl reload nginx`

## Health checks

```bash
curl -sI http://127.0.0.1:8001 | head -1                      # frontend container
curl -s https://erp-cyber-stack.saifenterprise.com/api/method/ping   # {"message":"pong"}
docker exec erpnext-backend bench --site $SITE doctor
```
