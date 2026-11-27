# =============================================================
# Panenmas Frontend — React + Vite (SPA)
# Stage 1: build statis dengan Vite
# Stage 2: sajikan via Nginx + SPA fallback + proxy /api ke backend
# =============================================================

# --- Stage 1: Build ---
FROM node:20-alpine AS build

WORKDIR /app

# URL backend bisa dititikkan saat build, contoh:
#   docker build --build-arg VITE_API_URL=https://api.panenmas.id .
# Jika kosong, frontend memakai path relatif /api/v1 (di-proxy Nginx).
ARG VITE_API_URL=""
ENV VITE_API_URL=$VITE_API_URL

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# --- Stage 2: Nginx ---
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
