# Upgrading ERPNext

The current image is `frappe/erpnext:v15.121.4`. It was upgraded from `v15.55.0`, and the `assets` volume was removed at the same time.

## Procedure

1. **Pick the tag.** Stay on the same major version (v15.x) unless you are planning a major upgrade.
   Tags are listed at https://hub.docker.com/r/frappe/erpnext/tags.
2. **Back up** (see `BACKUP-RESTORE.md`):
   ```bash
   docker exec erpnext-backend bench --site erp-cyber-stack.saifenterprise.com backup --with-files
   ```
   Copy the backup off the volume before you continue.
3. **Change every image tag** in `docker-compose.yml`. All `frappe/erpnext` services must match:
   ```bash
   sed -i 's#frappe/erpnext:v15\.[0-9.]*#frappe/erpnext:vNEW#' docker-compose.yml
   grep -n 'frappe/erpnext:' docker-compose.yml
   ```
4. **Pull and recreate:**
   ```bash
   docker compose pull
   docker compose up -d
   ```
   Do not start `create-site`. `up -d` only recreates services whose config changed. The one-shot jobs exit straight away.
5. **Migrate:**
   ```bash
   docker exec erpnext-backend bench --site erp-cyber-stack.saifenterprise.com migrate
   ```
6. **Verify:** log in, hard-refresh the browser (Ctrl+Shift+R), check the `/app` desk loads with styles,
   and check that `bench doctor` shows workers and the scheduler running.
7. **Commit** the compose change: `git commit -am "chore: upgrade erpnext to vNEW"`.

> **If the theme image is in use** (see `THEME-AND-STAGING.md`), the production services run `erpnext-theme:<tag>`
> instead of `frappe/erpnext:<tag>`. Update the Dockerfile's base tag, rebuild the image with
> `docker build -t erpnext-theme:vNEW theme`, and set every service to that tag. Do not switch back to the stock image
> without checking that the theme is still needed.

## Why there is no `assets` volume

Frappe images ship compiled JS/CSS in `sites/assets`. A named volume over that path keeps the **old**
assets after an image upgrade, which gives you an unstyled or broken UI and 404s on `/assets/...`. Leave the path
unmounted so each image brings its own assets.

## Rollback

1. Set the previous tag back in `docker-compose.yml`, then run `docker compose up -d`.
2. If `migrate` already ran, schema changes may not be backward compatible. Restore the pre-upgrade backup
   (see `BACKUP-RESTORE.md`).
