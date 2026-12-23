# Environment

- **Host:** shared Linux server (Ubuntu, kernel 6.8). User `deploy` runs Docker.
- **Other stacks on the host** in `/opt/docker/`: bb-ai, ledgeriq, multical, new.smartmawaid.com,
  saif-mcp-gateway, sm-laravel. Don't touch them, and avoid host-wide Docker commands such as `docker system prune`
  or `docker volume prune`.
- **Host nginx** serves many vhosts (`/etc/nginx/sites-enabled/`). The ERPNext vhost is `erp-cyber-stack.conf`.
  The TLS cert is managed by certbot. The `erp.saifenterprise.com` HTTPS block uses its own certbot cert; the `erp-cyber-stack` block still uses the `fmb-hq.smartmawaid.com` shared cert.
- **Domain:** `erp.saifenterprise.com` (public). `erp-cyber-stack.saifenterprise.com` also works. The Frappe site name stays `erp-cyber-stack.saifenterprise.com`; `host_name` is `https://erp.saifenterprise.com`.
- **Ports:** `127.0.0.1:8001` → frontend. Nothing else is published.
- **Secrets:** `/opt/docker/erpnext/.env` (chmod 600, owner deploy). Its header comment mentions an old path
  (`/opt/docker/erp-cyber-stack/.env`). The real path is `/opt/docker/erpnext/.env`, and compose refers to it by absolute path.
- **Permissions:** `.claude/` is root-owned. `.claude/settings.local.json` allows `docker exec erpnext-backend:*`.
- **Version history:** ERPNext v15.55.0 → v15.121.4. The `assets` volume was removed in the same change.
