# Panduan Deployment PanenMas

Arsitektur yang dipakai:

| Komponen | Lokal / VPS (Docker) | Vercel |
|---|---|---|
| Frontend (React + Vite) | Container Nginx, proxy `/api` ke backend | Static site (serverless) |
| Backend (Express + Prisma) | Container Node.js | **Tidak disarankan** (lihat catatan bawah) |
| Database | SQLite di Docker volume | — |

> **Penting:** Vercel tidak menjalankan Docker. `vercel.json` di `frontend/` hanya untuk
> menyajikan SPA (fallback ke `index.html`). Backend tetap di-deploy sebagai container
> (VPS, Cloud Run, dsb).

---

## 1. Jalankan di lokal (Docker)

```bash
docker compose up --build
```

- Frontend : http://localhost:8080
- Backend  : http://localhost:8080/api/v1 (via proxy Nginx) atau http://localhost:3000/api/v1
- SQLite   : tersimpan di Docker volume `backend-data` (data aman saat restart)

Set JWT_SECRET produksi:

```bash
JWT_SECRET="kunci-super-rahasia" docker compose up -d --build
```

Akun admin awal (hasil seed): nomor `0000000000`, sandi `sandi_kades_2026`.

### Dev tanpa Docker (hot reload)

```bash
# Terminal 1
cd backend
cp .env.example .env
npm install
npx prisma db push && node prisma/seed.js
npm run dev

# Terminal 2
cd frontend
npm install
npm run dev   # panggilan /api otomatis di-proxy ke localhost:3000, tanpa CORS
```

---

## 2. Deploy frontend ke Vercel

1. Push repo ke GitHub.
2. Di Vercel: **Add New Project** → pilih repo.
3. **Root Directory**: `frontend`
4. Framework otomatis terdeteksi (Vite). `vercel.json` sudah menangani SPA rewrite.
5. Set **Environment Variables**:
   - `VITE_API_URL` = URL publik backend kamu, contoh `https://api.panenmas.id`
     (kosongkan hanya jika backend di-proxy di domain yang sama dengan frontend).
6. Deploy.

> Frontend di Vercel **tidak bisa** menembak backend yang jalan di Docker lokalmu
> (`localhost` akan mengarah ke browser pengunjung). Backend harus punya URL publik.

---

## 3. Supaya backend bisa dijangkau frontend Vercel

Pilih salah satu:

### a. VPS + Docker (produksi)

Deploy `docker-compose.yml` ke VPS, lalu pasang HTTPS di depannya (wajib, karena
frontend Vercel berjalan di HTTPS — panggilan ke backend HTTP akan diblokir browser
sebagai *mixed content*). Cara termudah pakai Caddy:

```yaml
# tambahkan service ini di docker-compose.yml di VPS
  caddy:
    image: caddy:2-alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile
      - caddy-data:/data
```

`Caddyfile` (otomatis dapat sertifikat HTTPS):

```
api.domain-kamu.com {
    reverse_proxy backend:3000
}
```

Lalu isi `VITE_API_URL=https://api.domain-kamu.com` di Vercel.

### b. Tunnel (testing cepat / demo)

Exposing backend lokal ke internet publik sementara:

```bash
# pakai cloudflared (gratis)
cloudflared tunnel --url http://localhost:8080
# atau pakai ngrok
ngrok http 8080
```

Masukkan URL hasil tunnel (misal `https://abc123.trycloudflare.com`) sebagai
`VITE_API_URL` di Vercel. Frontend Vercel kini bisa menembak backend Docker di
laptopmu selama tunnel masih berjalan.

---

## 4. Catatan SQLite vs Vercel

SQLite hanya cocok di dalam container (VPS/server) karena butuh filesystem persisten.
Backend **tidak bisa** jalan sebagai serverless function di Vercel dengan SQLite
(filesystem ephemeral). Jika suatu saat backend mau pindah ke Vercel/Railway penuh,
ganti database ke Turso (paling dekat dengan SQLite) atau Postgres:

```prisma
datasource db {
  provider = "libsql" // atau "postgres"
  url      = env("DATABASE_URL")
}
```

---

## 5. Struktur file deployment

```
├── docker-compose.yml          # Orkestrasi frontend + backend + volume SQLite
├── backend/
│   ├── Dockerfile              # Multi-stage, non-root, prisma db push otomatis
│   ├── docker-entrypoint.sh    # Migrasi + seed + start server
│   └── .dockerignore
└── frontend/
    ├── Dockerfile              # Build Vite → Nginx + SPA fallback + proxy /api
    ├── nginx.conf              # Konfigurasi Nginx
    ├── vercel.json             # SPA rewrite untuk Vercel
    └── .env.example            # Contoh VITE_API_URL
```
