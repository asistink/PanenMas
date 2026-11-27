# =============================================================
# Panenmas Backend — API Gateway (Express + Prisma + SQLite)
# Multi-stage build: stage "deps" untuk install & generate client,
# stage final hanya membawa artefak produksi.
# =============================================================

# --- Stage 1: Installer dependensi + Prisma Client generator ---
# Memakai slim (Debian) agar engine Prisma bisa mendeteksi OpenSSL dengan benar
# (image Alpine kerap gagal: "Could not parse schema engine response")
FROM node:20-slim AS deps

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

# Copy manifest dulu agar layer cache Docker bekerja optimal
COPY package.json package-lock.json ./
RUN npm ci

# Prisma schema dibutuhkan sebelum generate client
COPY prisma ./prisma
RUN npx prisma generate

# --- Stage 2: Runtime produksi ---
FROM node:20-slim

WORKDIR /app

ENV NODE_ENV=production

# OpenSSL dibutuhkan engine Prisma saat runtime (db push / migrate)
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

# Jalankan sebagai user non-root (praktik keamanan)
RUN groupadd --system panenmas && useradd --system --gid panenmas panenmas

COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY prisma ./prisma
COPY src ./src
COPY docker-entrypoint.sh ./

# Direktori tempat file SQLite berada (di-mount sebagai volume)
RUN mkdir -p /app/data && chown -R panenmas:panenmas /app

USER panenmas

EXPOSE 3000

ENTRYPOINT ["sh", "/app/docker-entrypoint.sh"]
