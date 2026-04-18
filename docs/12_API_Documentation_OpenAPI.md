# RESTful API DOCUMENTATION (OpenAPI 3.0 Standard)
**Sistem**: Panenmas
**Base URL**: `https://api.panenmas.desa`
**Klien**: Lembaga Pertanian Panenmas
**Versi Spesifikasi**: v1.0.0

---

## 1. KEBIJAKAN API (API POLICIES)

### 1.1 Autentikasi JWT (JSON Web Token)
Infrastruktur peladen murni bergantung pada metode Nir-Status (*Stateless*) berpedoman JWT.
- **HTTP Transport**: `Authorization: Bearer <token_string>` dilekatkan pada Header.
- **Isian Inti (Payload)**: Mencakup parameter `{ "id": "uuid", "role": "farmer/admin", "exp": 1711900000 }` yang merestriksi wilayah edar rute klien.
- **Strategi Expiry**: *Access Token* terlahir pendek, mutlak terhapus / kedaluwarsa menembus umur **15 menit** operasi dalam mereduksi intrik penipuan identitas (Identity Theft). Penyambung hayat dilakukan otomatis via Endpoint `Refresh Token` di bawah proteksi mutlak *HTTP-Only Cookies* membatasi eksploitasi peramban (Berumur 7 Hari).

### 1.2 Rate Limiting Policy (Perisai Laju Beban)
Untuk mematahkan hantaman membabi-buta alat *Bot/Scrapper* dan serangan rekayasa DDoS:
- **Jalur Terbuka (`/auth/*`)**: Sempit dan kejam. Klien dijatah **10 *requests* / menit / IP Address**.
- **Jalur Akses Tertutup Petani (`/farm_logs`)**: Longgar bertoleran *Sync Queue* masif. Klien dijatah **100 *requests* / Jam / User ID**.
*Setiap pelanggaran kuota perkeretaapian (*Throughput*) dikick-out sistem disertai bendera sandi malapetaka HTTP `429 Too Many Requests`.*

### 1.3 Versioning Strategy
Keseluruhan parameter ujung rute dapati disematkan prefiks mutlak `/api/v1/`. Jika ada metamorfosis perombakan fondasi komputasi *Database* suatu saat nanti, versi anyar dilahirkan di panggung damai paralel terpisah tanpa membunuh peranti lawas (Cth: `/api/v2/farm_logs`).

---

## 2. API ENDPOINTS REKAMAN

### 2.1 Autentikasi Pengguna: Login (Akses Awal)
Penukaran kunci sandi manual agar menjelma bentuk representasi Token sesi temporer.
- **Method**: `POST`
- **Endpoint**: `/api/v1/auth/login`
- **Auth Required**: `None`
- **Contoh cURL**:
  ```bash
  curl -X POST https://api.panenmas.desa/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "budiSawah", "password": "katasandiRahasia123"}'
  ```
- **Request Body**:
  ```json
  {
    "username": "budiSawah",  // string
    "password": "katasandiRahasia123" // string
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "message": "Autentikasi diizinkan, selamat datang.",
    "data": {
      "user": { "id": "f81d4fae", "role": "farmer", "name": "Budi" },
      "access_token": "eyJhbG...mple...",
      "expires_in": 900
    }
  }
  ```
- **Response Error**:
  - `401 Unauthorized`: Katasandi tergelincir jauh dari *Bcrypt Hash Verification*.
  - `422 Unprocessable`: Kolom input gersang (Belum diisi apapun dari Client).
  - `500 Internal Error`: Basis data kehabisan oksigen (Connection DB Mati).

### 2.2 Rehidrasi (Refresh Token)
Membangkitkan token 15-Menit anyar dengan bertaruh pada legitimasi *Cookie* panjang.
- **Method**: `POST`
- **Endpoint**: `/api/v1/auth/refresh`
- **Auth Required**: Diperlukan pengantaran via `Cookies: refreshToken=xxx`
- **Contoh cURL**:
  ```bash
  curl -X POST https://api.panenmas.desa/api/v1/auth/refresh \
  -b "refreshToken=eyJe3b...xyz..."
  ```
- **Response `200 OK`**:
  ```json
  { "status": "success", "data": { "access_token": "eyJ_NEW_hbG...", "expires_in": 900 } }
  ```
- **Response Error**: 
  - `401 Unauthorized`: Biskuit (Cookie) JWT diutak-atik isinya *(!Tampering!)* oleh *User* usil atau kedaluwarsa melewati ambang rotasi 7 hari kalender.

### 2.3 Pencabutan Akses (Logout)
- **Method**: `POST`
- **Endpoint**: `/api/v1/auth/logout`
- **Auth Required**: `Bearer Token`
- **Response `200 OK`**: Sistem memberantas *Cookie* dari memori gawai *Client* disertai menumpas *(Revoke)* referensi pemegangnya dari *Redis/DB*. Server membalas `{ "status": "success", "message": "Log out komplit." }`.

---

## 3. RESOURCE: DOMAIN SISTEM LOGGING (FARM LOGS)

### 3.1 Perekaman Form Parameter Sawah
Tembakan otomatis penangkapan antrean (*Sync Queue*) sinkronisasi saat Sinyal Aktif.
- **Method**: `POST`
- **Endpoint**: `/api/v1/farm_logs`
- **Auth Required**: `Bearer Token` (Pintu Mutlak Dibatasi Peran: `farmer`)
- **Contoh cURL**:
  ```bash
  curl -X POST https://api.panenmas.desa/api/v1/farm_logs \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -H "Content-Type: application/json" \
  -d '{"cycle_id": "c1a2-b34c", "crop_height_cm": 115.5, "leaf_color": "Hijau Segar", "rainfall_mm": 5.2, "soil_moisture_level": "Lembab", "log_date": "2026-03-31T01:30:00Z"}'
  ```
- **Request Body**:
  ```json
  {
    "cycle_id": "c1a2-b34c",        // string (UUID format)
    "crop_height_cm": 115.5,        // float / integer
    "leaf_color": "Hijau Segar",    // string
    "rainfall_mm": 5.2,             // float
    "soil_moisture_level": "Lembab",// string (ENUM)
    "log_date": "2026-03-31T01:30:00Z" // string (ISO-UTC 8601 Timer)
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "status": "success",
    "message": "Rekam Log Pertanian berhasil menembus rel Server Utama.",
    "data": { "log_id": "0912-fa8e", "created_at": "2026-03-31T01:35:10Z" }
  }
  ```
- **Response Error**:
  - `400 Bad Request`: `log_date` mengutarakan waktu di tahun kuno (Menyimpang batas rasional bisnis).
  - `403 Forbidden`: `cycle_id` ladang panen ternyata milik saudara petani yang lain (Batas privasi antar petani menyala).
  - `422 Unprocessable`: Data spesifik curah hujan malah diberikan dalam tipe susunan *array* ketimbang angka murni.

---

## 4. RESOURCE: LAPORAN & EKSPOR (.CSV) AGREGASI

### 4.1 Modul Menarik Laporan Dasbor Evaluasi Desa Kulminasi
Pengambilan komputatif matriks algoritma *Hybrid* siap pakai untuk konsumsi tabel visual Perangkat / Pengawas.
- **Method**: `GET`
- **Endpoint**: `/api/v1/reports/predictions/aggregate`
- **Auth Required**: `Bearer Token` (Restriksi Peran: `admin`, `collector`, `officer`)
- **Query Parameters**: `?village_id=23&month=04&year=2026`
- **Contoh cURL**:
  ```bash
  curl -X GET "https://api.panenmas.desa/api/v1/reports/predictions/aggregate?village_id=23&month=04&year=2026" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
  ```
- **Response `200 OK`**:
  ```json
  {
    "status": "success",
    "message": "Mendistribusikan laporan agregat komoditas.",
    "data": {
      "period": "April 2026",
      "total_estimated_yield_kg": 350000.50,
      "breakdown": [
         { "plot_id": "Sawah-23A", "estimated_kg": 15000, "harvest_eta": "2026-04-10" }
      ]
    }
  }
  ```
- **Response Error**:
  - `403 Forbidden`: Buruh Petani terlarang keras memantau tabulasi gabungan keseluruhan perdesaan.
  - `404 Not Found`: Filter desa maupun wujud kalender pada rute tidak berisikan sejarah pelaporan sekecil apapun (Gersang total).

### 4.2 Pemerasan Ekspor Laporan Skala Spreadsheet (CSV)
Lembaga agrikultur birokratif mendompleng utilitas format mentah berbekal *Comma-Separated Values*.
- **Method**: `GET`
- **Endpoint**: `/api/v1/reports/predictions/export`
- **Auth Required**: `Bearer Token` + `API Key` Gabungan *Header*.
- **Contoh cURL**:
  ```bash
  curl -X GET "https://api.panenmas.desa/api/v1/reports/predictions/export" \
       -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
       -H "X-API-KEY: panenmas_live_83u2j..." \
       -O laporan_keseluruhan_panen_2026.csv
  ```
- **Response `200 OK`**: Mengunduh berkas fisik murni dengan Header balasan tipe HTTP ganda: `Content-Type: text/csv` dan `Content-Disposition: attachment; filename="distribusi.csv"`.
- **Response Error**: 
  - `500 Internal Error`: Roda server penyebaris *Builder (Pipes)* memori CSV kehabisan batasan nafas *(buffer exhaustion)* menyikapi permintaan setebal 10 juta baris di masa depan.
