# Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| UI unstyled, `/assets/...` 404 after upgrade | Stale assets (old `assets` volume or browser cache) | Make sure no `assets` volume is mounted. Hard-refresh. `bench --site $SITE clear-cache` |
| 502 Bad Gateway | `frontend` or `backend` is down, or host nginx can't reach `:8001` | `docker compose ps`, `docker compose logs backend frontend`, `curl -I 127.0.0.1:8001` |
| "Site not found" / 404 for every page | Host header doesn't match the site | `FRAPPE_SITE_NAME_HEADER` must equal `erp-cyber-stack.saifenterprise.com` |
| Realtime/notifications not updating | WebSocket blocked | Check that the `websocket` container is up and that nginx passes `Upgrade`/`Connection` headers |
| Emails, reports or jobs stuck | Workers or scheduler stopped | `bench --site $SITE doctor`, `docker compose restart queue-short queue-long scheduler`, `bench --site $SITE enable-scheduler` |
| Upload fails with 413 | Body size limit | Raise both `CLIENT_MAX_BODY_SIZE` (compose) and `client_max_body_size` (host nginx) |
| Long report times out | Proxy timeout | Raise `PROXY_READ_TIMEOUT` (compose, now 120) and `proxy_read_timeout` (nginx, now 300) |
| DB connection errors | `db` down or the config is missing | `docker compose logs db`. Re-run `docker compose up configurator` |
| "Pending migrations" / schema errors after upgrade | `migrate` was not run | `bench --site $SITE migrate` |
| Certificate warning | Cert doesn't cover this hostname | `sudo certbot certificates`. The certificate for the name in use must cover it: `erp.saifenterprise.com` (own cert) or `erp-cyber-stack.saifenterprise.com` (`fmb-hq` shared cert) |

## Useful diagnostics

```bash
docker compose ps
docker stats --no-stream $(docker compose ps -q)
docker exec erpnext-backend bench --site $SITE doctor
docker exec erpnext-backend tail -n 200 logs/frappe.log logs/worker.error.log
docker exec erpnext-backend cat sites/common_site_config.json
sudo tail -n 100 /var/log/nginx/error.log
```
