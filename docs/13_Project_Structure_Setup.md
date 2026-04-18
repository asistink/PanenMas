# STRUKTUR & KONFIGURASI PROYEK DASAR (SCAFFOLDING SPEC)
**Sistem**: Panenmas
**Klien**: Lembaga Pertanian Panenmas
**Teknologi Stack**: React (Vite PWA) + Node.js (Express) + PostgreSQL (Prisma ORM)

---

## 1. STRUKTUR FOLDER LENGKAP
Proyek dibangun dengan corak *Monorepo*, menyatukan belahan depan (*Frontend PWA*) maupun sisi komputasi peladen (*Backend API*) beserta arsip akademis di bawah satu payung repositori Git.

```text
panenmas/
+-- frontend/               # Lapis Antarmuka Web App & PWA Logic
|   +-- public/             # Tempat bernaung manifest.json PWA, icons, & Service Worker
|   +-- src/
|       +-- assets/         # Aset grafis mentah
|       +-- components/     # UI Mungil Reusable (e.g., ButtonGreen, InputField)
|       +-- pages/          # Layar Utama (Login.jsx, BerandaPetani.jsx, Dashboard.jsx)
|       +-- services/       # Komunikan HTTP Axios & IndexedDB Interceptor
|       +-- utils/          # Pembantu parsial (Date Formatter, Skema Warna)
|   +-- package.json        
|   +-- vite.config.js      # Otak kompilator bundel Frontend
|
+-- backend/                # Lapis Mesin & API (Express Node.js)
|   +-- prisma/             # Schema definisi RDBMS PostgreSQL & Direktori Migrasi
|   +-- src/
|       +-- config/         # Pengaturan peladen, injeksi env, kaitan DB
|       +-- controllers/    # Pengendali arus permintaan (Req) dan tanggapan (Res) 
|       +-- middlewares/    # Perisai Gerbang (JWTGuard, RateLimiter, FileUpload)
|       +-- repositories/   # Lapisan Akses DB Lapis 2 / Data Access Object
|       +-- routes/         # Pemetaan V1 Endpoints (/api/v1/...) 
|       +-- services/       # Pemikul Beban Otak Hibrida (PredictionService.js)
|       +-- utils/          # Hashing Bcrypt & Token Builder
|   +-- tests/              # Integrasi Uji & Jest Unit
|   +-- package.json        
|
+-- docs/                   # Direktori absolut tempat bersemayam Dokumen IEEE (PRD, SRS, SQAP)
+-- .env.example
+-- .gitignore
+-- README.md
```

---

## 2. FILE KONFIGURASI DASAR

**(1) File `.env.example`**  
Menjelaskan cetak biru variabel lingkungan (*Environment Variables*) rahasia:
```dotenv
# === BACKEND ===
PORT=3000
NODE_ENV=development
# JWT
JWT_SECRET=super_secret_jwt_key_panenmas
JWT_EXPIRES_IN=15m
# DATABASE CONFIG (Prisma connection url)
DATABASE_URL="postgresql://klien:katasandiklien@localhost:5432/panenmas_db?schema=public"

# === FRONTEND ===
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

**(2) Konvensi `.gitignore`**  
Membatasi unggahan awan dari kompilasi lokal yang mengotori repositori:
```text
node_modules/
dist/
build/
.env
.env.local
.DS_Store
coverage/
backend/prisma/*.db
```

**(3) File `README.md` (Ringkasan Inisiasi Lokal)**
```markdown
# Sistem Pemantauan Agrikultur Panenmas
Aplikasi PWA Offline-First untuk merekam siklus panen hibrida.

## Prasyarat Proyek
- Node.js (v20 LTS atau lebih baru).
- PostgreSQL (v15 atau lebih baru) berjalan di port standar `5432`.
```

---

## 3. KONVENSI & STANDARDISASI KODE

Seluruh kode menundukkan diri pada pedoman konsistensi *Linting* industri:
- **Naming Convention (Penamaan)**:
  - *JavaScript Variables/Functions*: Wajib format **`camelCase`** (`calculateHarvest()`, `userList`).
  - *React Components/Classes/Models*: Wajib format **`PascalCase`** (`PredictionService`, `FarmLogCard`).
  - *Prisma & DB / Folders*: Wajib format **`snake_case`** (`farm_logs`, `crop_height_cm`).
- **Pola Dokumentasi Komentar (*JSDoc*)**:
  - Tiap fungsi perumus kompleks wajib dipakaikan helm `JSDoc` meliputi penjelasan param `@param` dan lemparan balik `@returns` demi keamanan integrasi rekan setim.
- **Pola Penanganan Galat (*Error Handling*)**:
  - Lapisan *Controllers* mutlak dilarang pecah berhamburan ke konsol. Semuanya harus digulung dalam selimut `try-catch`, dilempar ke `next(error)` untuk dicomot oleh 1 buah *Global Error Handler Middleware* secara selaras.
- **Strategi Logging**:
  - Dilarang membiarkan sisa `console.log()` di *Production*. Segala rekaman lalu lintas aktivitas peretasan atau komputasi direkam menggunakan integrasi paket log profesional **`Winston`** berformat JSON, membelah log ke `server-error.log` dan *stdout*.

---

## 4. SETUP INSTRUKSI (Pemasangan dari Nol s.d. Berjalan Lokal)

Berikut instruksi pengoperasian basis kode oleh tim *Developer*:

**Langkah 1: Kloning & Penggandaan .Env**
```bash
git clone https://github.com/Panenmas/panenmas-mono.git
cd panenmas-mono
cp .env.example .env
```

**Langkah 2: Menyalakan Mesin Database & Persistensinya (Backend)**
```bash
cd backend
npm install
# Melaksanakan dorongan cetak biru tabel SQL RDBMS
npx prisma migrate dev --name init_panenmas
# Opsional: Menyemai data dummy ke dalam pangkalan data
npx prisma db seed
# Jalankan Pemanas Node.js (Hot-Reload Mode)
npm run dev
# -> Terminal bereaksi: Server running on http://localhost:3000
```

**Langkah 3: Menghidupkan Antarmuka Klien PWA (Frontend)**
```bash
# Buka Tab Terminal Baru
cd ../frontend
npm install
npm run dev
# -> Terminal bereaksi: Vite React Server on http://localhost:5173
```
