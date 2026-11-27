#!/bin/sh
# =============================================================
# Entrypoint Panenmas Backend
# Menyiapkan schema database (SQLite) sebelum peladen mengudara.
# =============================================================
set -e

# Fallback jika DATABASE_URL tidak diset (misal docker run manual)
export DATABASE_URL="${DATABASE_URL:-file:/app/data/panenmas.db}"

echo "[Panenmas] Menyelaraskan schema pangkalan data (prisma db push)..."
npx prisma db push --skip-generate

echo "[Panenmas] Menanam benih admin awal (idempoten, aman diulang)..."
node prisma/seed.js

echo "[Panenmas] Menyalakan peladen API..."
exec node src/server.js
