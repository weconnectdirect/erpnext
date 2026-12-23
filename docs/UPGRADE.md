# Upgrading ERPNext

The running image is `erpnext-theme:v15.121.4`, a local build of `frappe/erpnext:v15.121.4` plus the `erp_theme` app (see `THEME-AND-STAGING.md`). It was upgraded from `v15.55.0`, and the `assets` volume was removed at the same time.

## Procedure

1. **Pick the tag.** Stay on the same major version (v15.x) unless you are planning a major upgrade.
   Tags are listed at https://hub.docker.com/r/frappe/erpnext/tags.
2. **Back up** (see `BACKUP-RESTORE.md`):
   ```bash
   docker exec erpnext-backend bench --site erp-cyber-stack.saifenterprise.com backup --with-files
   ```
   Copy the backup off the volume before you continue.
3. **Change the base tag and every image tag.** Set the base in `theme/Dockerfile` (`FROM frappe/erpnext:vNEW`), then make
   all `erpnext-theme` services in `docker-compose.yml` match:
   ```bash
   sed -i 's#^FROM frappe/erpnext:v15\.[0-9.]*#FROM frappe/erpnext:vNEW#' theme/Dockerfile
   sed -i 's#erpnext-theme:v15\.[0-9.]*#erpnext-theme:vNEW#' docker-compose.yml
   grep -n 'FROM' theme/Dockerfile
   grep -n 'erpnext-theme:' docker-compose.yml
   ```
4. **Build the image, then recreate.** The services use `pull_policy: never`, so `docker compose pull` does not
   apply to them. Build the image locally first. If you skip the build, `up -d` fails with a missing image.
   ```bash
   docker build -t erpnext-theme:vNEW theme
   docker compose config -q
   docker compose up -d
   ```
   `up -d` with no service names also starts the one-shot jobs, `configurator` and `create-site`. `create-site` refuses to
   run because the site already exists, so it is harmless, but it leaves an exited container behind. Either name only the
   long-running services, or remove the one-shot containers afterwards:
   ```bash
   docker compose up -d backend frontend websocket queue-short queue-long scheduler
   docker compose rm -f configurator create-site
   ```
   `rm` removes only those two containers, never volumes. Never run `create-site` on purpose.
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
