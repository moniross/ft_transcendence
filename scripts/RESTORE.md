# PostgreSQL Restore and Disaster Recovery

The `db_maintenance` service restores backups using `pg_restore`.
Backups are **automatic** (Issue 12); restoration is **manual**.

## Configuration

- PostgreSQL: 16.
- Format: Compressed custom archive (`backup_*.dump`) from `pg_dump -Fc`.
- Host storage: `./backups/` (mounted as `/backups` in the container).
- Restore target: `recovery_test`, a temporary database on the existing PostgreSQL server.
- Credentials: Loaded from `.env` through Docker Compose.

## Prerequisites

- `postgres` and `db_maintenance` are running.
- A valid backup exists in the backup directory.
- The database user can create a database, and `recovery_test` does not exist.
- Any required PostgreSQL extensions are installed on the target server.

## Restore

From the project root, choose an existing backup:

```sh
ls -lh ./backups/
```

Replace the filename below with your actual backup:

```sh
docker compose exec db_maintenance \
  sh /scripts/restore.sh backup_20261127T131800Z.dump
```

The script checks the archive, creates `recovery_test`, and restores its schema,
records and constraints. It does not overwrite the main database.
If `recovery_test` already exists, the script stops; see **Cleanup**.

## Verification

List restored tables:

```sh
docker compose exec db_maintenance psql -d recovery_test -c '\dt'
```

Check restored record counts:

```sh
docker compose exec db_maintenance psql -d recovery_test -c '
SELECT (SELECT COUNT(*) FROM users) AS users,
       (SELECT COUNT(*) FROM events) AS events,
       (SELECT COUNT(*) FROM tickets) AS tickets;'
```

Check ticket relationships (expected result: `0` invalid tickets):

```sh
docker compose exec db_maintenance psql -d recovery_test -c '
SELECT COUNT(*) AS invalid_tickets FROM tickets t
LEFT JOIN users u ON u.id = t.user_id
LEFT JOIN events e ON e.id = t.event_id
WHERE u.id IS NULL OR e.id IS NULL;'
```

Check that constraints and unique indexes were restored:

```sh
docker compose exec db_maintenance psql -d recovery_test -c "
SELECT conname, contype FROM pg_constraint
WHERE conrelid = 'tickets'::regclass;"
docker compose exec db_maintenance psql -d recovery_test -c "
SELECT indexname, indexdef FROM pg_indexes
WHERE tablename = 'tickets';"
```

Compare record counts with the backup source. To prove ticket recovery,
the backup must contain at least one ticket; also check primary-key (`p`)
and foreign-key (`f`) constraints in `pg_constraint`, and unique indexes
(`tickets_ticket_code_key`, `tickets_stripe_session_id_key`) in `pg_indexes`.

## Backend Connectivity

Test with a temporary backend shell; **do not change the main `.env`**:

```sh
docker compose exec backend sh
export DATABASE_URL="$(node -e '
const u = new URL(process.env.DATABASE_URL);
u.pathname = "/recovery_test";
process.stdout.write(u.toString());
')"
npx tsx -e 'import { prisma } from "./src/config/prisma.ts";
prisma.users.count().then(console.log).catch(e => {
  console.error(e); process.exitCode = 1;
}).finally(() => prisma.$disconnect());'
exit
```

This performs a read-only Prisma query. **Do not run `prisma db push`
or `npm run seed`** on the restored database: the normal backend startup
can modify restored data.

## Cleanup

After verification, remove only the temporary database:

```sh
docker compose exec db_maintenance dropdb -w recovery_test
```

To repeat the test, run `restore.sh` again. The original database and backup
files remain untouched.

## Recovery Expectations and Limitations

- Data is recovered only up to the time of the selected backup. Backups run
  daily at 00:00 UTC with about seven days of retention; nearly 24 hours of
  changes could be lost even when backups run successfully.
- Uploaded images live separately in the `profile_uploads` Docker volume.
  The database restores their **URLs**, not the image files.
- This is a logical restore test on the existing PostgreSQL server, not a test
  of complete host failure. Copy backups to secure off-host storage for that.
- Recovery time depends on database size and should be measured in a test.

## Real Disaster

Stop application writes, prepare a fresh PostgreSQL database, restore the
selected archive, verify data, and point the backend to the recovered database.
Start the backend without automatic destructive schema changes or seeding;
verify it works before allowing writes again.
