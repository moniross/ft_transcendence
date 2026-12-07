# PostgreSQL Backups

The `db_maintenance` service automates PostgreSQL backups using
`pg_dump`, `pg_restore` and cron.

## Configuration

- Schedule: Every day at midnight (00:00 UTC).
- Retention: 7 days.
- Format: Compressed PostgreSQL custom archive (`.dump`).
- Storage: `./backups/`.
- Credentials: Loaded from the project's `.env` file.

## Setup

Create a private backup directory before starting the services:

```sh
mkdir -p ./backups
chmod 700 ./backups
docker compose up -d
```

## Manual Backup

Run from the project root:

```sh
docker compose run --rm db_maintenance sh /scripts/backup.sh
```

## Verification

Inspect a backup archive by replacing `<filename>` with its name:

```sh
docker compose exec db_maintenance pg_restore --list /backups/<filename>.dump
```

Each backup is verified before being marked as complete.
Failed backups are removed, and retention runs only after
successful backup creation and verification.

## Logs

```sh
docker compose logs db_maintenance
```

## Storage and Disaster Recovery

Backups are stored outside the PostgreSQL data volume in the
gitignored `./backups/` directory. They survive container and
database volume removal.

For protection against host failure, completed archives
should also be copied to secure, encrypted off-host storage.

Backups must not be committed to Git or publicly accessible.

## Limitations

- Backups require the backup service to be running.
- Changes since the last successful backup may be lost.
- External files (such as uploaded media) are not included.
- Archive verification does not guarantee full recovery.
  Restoration is covered by the disaster recovery procedure.
