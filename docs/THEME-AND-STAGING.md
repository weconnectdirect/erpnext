# ERP theme and staging

The Desk and login pages use a custom Frappe app, `erp_theme`, built into a custom image on top of the stock image.
A separate staging stack runs that image for testing before anything reaches production.

## Files

| Path | What it is |
|---|---|
| `theme/erp_theme/` | The `erp_theme` Frappe app (CSS, hooks, module). Source of truth for the look. |
| `theme/Dockerfile` | Builds `erpnext-theme:v15.121.4` from `frappe/erpnext:v15.121.4` plus the app. |
| `docker-compose.staging.yml` | Staging stack: project `erpnext-staging`, own DB, Redis and volumes, frontend on `127.0.0.1:8002` only. |

## Building the image

Build from the `theme/` directory, so that no other repo files (such as `.env`) enter the build context:

```bash
cd /opt/docker/erpnext
docker build -t erpnext-theme:v15.121.4 theme
```

The image is local only. It isn't pushed to a registry. Rebuild it after every change to `theme/`, and after every ERPNext upgrade (the Dockerfile pins the base tag).

Check the build:

```bash
docker run --rm erpnext-theme:v15.121.4 bash -c \
  'cat /home/frappe/frappe-bench/sites/apps.txt; cd /home/frappe/frappe-bench && env/bin/python -c "import erp_theme.erp_theme; print(\"ok\")"'
```

`apps.txt` should list `frappe`, `erpnext` and `erp_theme`, one per line.

## Staging

Start or update staging (run from `/opt/docker/erpnext`):

```bash
docker compose -p erpnext-staging -f docker-compose.staging.yml up -d
```

After rebuilding the image, recreate the app containers so they pick it up:

```bash
docker compose -p erpnext-staging -f docker-compose.staging.yml up -d --force-recreate \
  backend-staging websocket-staging frontend-staging
docker exec erpnext-staging-backend bash -c 'cd /home/frappe/frappe-bench && bench --site erp-staging.internal clear-cache'
```

Staging runs without queue workers or the scheduler, so no background jobs run and no scheduled mail is sent.
Outgoing and incoming email accounts were disabled after the restore, and `mute_emails` is set.

Look at staging from your laptop through an SSH tunnel:

```bash
ssh -L 8002:127.0.0.1:8002 wcdone
```

Then open `http://localhost:8002`.

### Data on staging

Staging was restored from a production backup taken on 2026-12-23, so it holds real customer data. Keep it local.
Log in with the production Administrator password. Staging's site name is `erp-staging.internal`, and its `host_name`
is `http://127.0.0.1:8002`.

### Re-creating staging from a fresh backup

1. Take a backup of production (see `BACKUP-RESTORE.md`).
2. Copy the database and file archives out of the production backend container.
3. Copy them into the staging backend container, then run `bench --site erp-staging.internal restore` with
   `--with-public-files` and `--with-private-files`.
4. Re-apply the safety settings: disable outgoing email accounts, set `mute_emails` to 1, set `pause_scheduler` to 1,
   and set `host_name` to `http://127.0.0.1:8002`.
5. Remove the copied backup files from the staging container and from the host.

## Installing the theme on a site

```bash
docker exec erpnext-backend bench --site <site> install-app erp_theme
docker exec erpnext-backend bench --site <site> clear-cache
```

`erp_theme` is installed on the production site (`erp-cyber-stack.saifenterprise.com`), and production runs the
`erpnext-theme` image. Check with `bench --site <site> list-apps`. Staging runs the same image on its own site.

## Adding the module package

Frappe imports each `modules.txt` entry as `<app>.<module>`. The `ERP Theme` entry maps to `erp_theme.erp_theme`,
so the app needs the package `theme/erp_theme/erp_theme/erp_theme/`. The Dockerfile also links the static files into
`assets/erp_theme`. Without that link, `/assets/erp_theme/...` returns 404 and the theme doesn't load.

## Theme controls and outbound traffic

The theme adds a toolbar with Dark, Mobile and (on the login and public pages only) a Google Translate language picker.

- **Google Translate** loads `translate.google.com` on the login and public pages. Only the public pages send page text to Google when a language is picked. The Desk (`/app`) never loads the Translate script or shows the picker, so Desk data is not sent to Google. If the host blocks outbound traffic to Google, the picker fails silently and the rest of the theme still works.
- **Dark and Mobile** use only the browser's local storage. They make no network calls.
- The stylesheet and script URLs carry a version (`?v=N` in `theme/erp_theme/erp_theme/hooks.py`). Bump N whenever either file changes, or browsers keep the old copy.
