# Conventions and working agreements

## Changing config
- Edit `docker-compose.yml`, check it with `docker compose config -q`, then apply with `docker compose up -d` (after approval).
- Keep every `erpnext-theme` image tag identical, and equal to the base tag in `theme/Dockerfile`. Services use `pull_policy: never`, so rebuild the image locally instead of pulling.
- Keep `env_file` paths absolute (`/opt/docker/erpnext/.env`).
- Put new secrets in `.env`, never inline in compose. Document the new key in `README.md` (key name only).
- Make changes in the repo. Don't hand-edit files inside containers, because changes not stored in a volume are lost when the container is recreated.

## Safety
- Read-only checks (`ps`, `logs`, `bench doctor`, `list-apps`, SELECT queries) are fine to run without asking.
- Ask the user before anything that changes state: restarts, `up -d`, `migrate`, `restore`, DB writes,
  nginx reloads, certbot, or volume operations.
- Take a backup before upgrades, restores, or bulk data changes.
- Keep secrets out of any output: redact `.env`, `site_config.json` and `site_config_backup.json`.

## Git
- Commit messages use the `type: summary` format (`chore:`, `fix:`, `docs:`).
- Never commit `.env`, backups or dumps.
- The `.gitignore` has a stray entry `docker-compose.yml,1`, probably a typo. It does no harm, but it can be removed.

## Documentation
- When you change ops behaviour, update the matching file in `docs/` and the relevant `context/` file.
