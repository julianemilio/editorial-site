#!/bin/sh
# Aplica supabase/migrations en orden al crear la base local.
set -e
for f in $(ls /migrations/*.sql | sort); do
    echo "▶ Aplicando $f"
    psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f "$f"
done
