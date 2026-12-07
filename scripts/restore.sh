#!/bin/sh

set -eu

if [ "$#" -ne 1 ]; then
    echo "Error: Provide a backup filename" >&2
    exit 1
fi

if [ "$1" != "$(basename -- "$1")" ]; then
    echo "Error: Invalid filename" >&2
    exit 1
fi

BACKUP_FILE="/backups/$1"

if [ ! -f "$BACKUP_FILE" ] ||
   ! pg_restore --list "$BACKUP_FILE" > /dev/null; then
    echo "Error: Invalid backup" >&2
    exit 1
fi

DB_CREATED=0
RESTORE_OK=0

cleanup() {
    if [ "$DB_CREATED" -eq 1 ] && [ "$RESTORE_OK" -eq 0 ]; then
        dropdb -w --if-exists recovery_test || true
        DB_CREATED=0
    fi
}

trap 'cleanup; exit 130' INT TERM
trap cleanup EXIT

createdb -w -T template0 recovery_test
DB_CREATED=1

pg_restore -w \
    --no-owner --no-acl --single-transaction \
    -d recovery_test "$BACKUP_FILE"
RESTORE_OK=1

echo "Success: Database restored into recovery_test"