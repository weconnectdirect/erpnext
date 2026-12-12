# Backup and restore

```bash
SITE=erp-cyber-stack.saifenterprise.com
```

## Take a backup

```bash
docker exec erpnext-backend bench --site $SITE backup --with-files
docker exec erpnext-backend ls -lh sites/$SITE/private/backups/
```

This produces `*-database.sql.gz`, `*-files.tar`, `*-private-files.tar` and `*-site_config_backup.json`.

## Copy backups off the volume

Backups inside the `erpnext_sites` volume are **not** off-site. Copy them out:

```bash
mkdir -p ~/erpnext-backups
docker cp erpnext-backend:/home/frappe/frappe-bench/sites/$SITE/private/backups/. ~/erpnext-backups/
```

Then move them to off-host storage. Never commit backups to git (`*.bak` is ignored, but `.sql.gz` is not).

> `site_config_backup.json` holds the site DB password and encryption key. Treat it like `.env`.
> If the `encryption_key` is lost, encrypted fields such as passwords in integrations cannot be recovered.

## Restore

**Destructive.** This overwrites the site database. Take a fresh backup first.

```bash
docker cp ./backup-database.sql.gz erpnext-backend:/tmp/
docker cp ./backup-files.tar erpnext-backend:/tmp/
docker cp ./backup-private-files.tar erpnext-backend:/tmp/

docker exec -it erpnext-backend bench --site $SITE restore /tmp/backup-database.sql.gz \
  --with-public-files /tmp/backup-files.tar \
  --with-private-files /tmp/backup-private-files.tar \
  --db-root-username root            # prompts for the DB root password

docker exec erpnext-backend bench --site $SITE migrate
docker compose restart backend queue-short queue-long scheduler websocket
```

## Volume-level backup (full stack, with downtime)

```bash
docker compose stop
for v in db sites; do
  docker run --rm -v erpnext_$v:/data -v ~/erpnext-backups:/out alpine \
    tar czf /out/erpnext_$v-$(date +%F).tgz -C /data .
done
docker compose start
```
