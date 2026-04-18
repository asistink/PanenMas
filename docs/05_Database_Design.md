# DOKUMEN DESAIN BASIS DATA (DATABASE DESIGN)
**Sistem**: Panenmas
**Klien**: Lembaga Pertanian Panenmas
**Versi**: 1.0

---

## 1. ERD (Entity-Relationship Diagram) — Format Tekstual
Merujuk kepada Kebutuhan Fungsional (SRS) dan Spesifikasi Use Case, diusulkan 5 model relasional entitas mandiri:

ENTITAS: users
+-- id : uuid [PK]
+-- full_name : varchar(150) [NOT NULL]
+-- role : varchar(50) [NOT NULL, ENUM]
+-- username : varchar(50) [UNIQUE, NOT NULL]
+-- password_hash : varchar(255) [NOT NULL]
+-- created_at : timestamp [DEFAULT NOW]

ENTITAS: plots
+-- id : uuid [PK]
+-- user_id : uuid [NOT NULL]
+-- location_name : varchar(150) [NOT NULL]
+-- area_size_m2 : numeric(10,2) [NOT NULL]
+-- created_at : timestamp [DEFAULT NOW]
+-- FK: [user_id mengacu ke users.id]

ENTITAS: crop_cycles
+-- id : uuid [PK]
+-- plot_id : uuid [NOT NULL]
+-- seed_variety : varchar(100)
+-- start_date : date [NOT NULL]
+-- status : varchar(50) [DEFAULT 'active']
+-- created_at : timestamp [DEFAULT NOW]
+-- FK: [plot_id mengacu ke plots.id]

ENTITAS: farm_logs
+-- id : uuid [PK]
+-- cycle_id : uuid [NOT NULL]
+-- crop_height_cm : numeric(5,2) [NOT NULL]
+-- leaf_color : varchar(50) [NOT NULL]
+-- rainfall_mm : numeric(5,2) [NOT NULL]
+-- fertilizer_type : varchar(100)
+-- soil_moisture_level : varchar(50) [NOT NULL]
+-- log_date : timestamp [NOT NULL]
+-- created_at : timestamp [DEFAULT NOW]
+-- FK: [cycle_id mengacu ke crop_cycles.id]

ENTITAS: predictions
+-- id : uuid [PK]
+-- cycle_id : uuid [NOT NULL]
+-- predicted_harvest_date : date [NOT NULL]
+-- predicted_yield_kg : numeric(10,2) [NOT NULL]
+-- calculation_type : varchar(50) [NOT NULL]
+-- created_at : timestamp [DEFAULT NOW]
+-- FK: [cycle_id mengacu ke crop_cycles.id]

---

## 2. KAMUS DATA (Data Dictionary)
Tabel definisi untuk entitas inti (`farm_logs` & `users` representatif) guna mengunci batasan tipe presisi struktur.

**Entitas: `users`**
| Nama Field | Tipe Data | Panjang | Null | Default | Keterangan |
|:---|:---|:---:|:---:|:---|:---|
| `id` | UUID | 36 | NO | `gen_random_uuid()` | Pengenalan unit unik akun untuk menghindari *crawling ID* sekuensial. |
| `full_name` | VARCHAR | 150 | NO | - | Nama sah sesuai catatan birokrasi perangkat desa. |
| `role` | VARCHAR | 50 | NO | `'farmer'` | Level otorisasi pengguna (farmer, officer, admin, collector). |
| `username` | VARCHAR | 50 | NO | - | Identitas log masuk yang unik. |
| `password_hash`| VARCHAR | 255 | NO | - | Rangkaian enkripsi *Bcrypt/Argon2* demi kepatuhan NFR keamanan. |

**Entitas: `farm_logs`**
| Nama Field | Tipe Data | Panjang | Null | Default | Keterangan |
|:---|:---|:---:|:---:|:---|:---|
| `id` | UUID | 36 | NO | `gen_random_uuid()`| ID Unik histori pendataan botani harian petani. |
| `cycle_id` | UUID | 36 | NO | - | Penunjuk FK (Foreign Key) siklus tanam terkait log. |
| `crop_height_cm`| NUMERIC | 5,2 | NO | - | Rekam faktual tinggi tanaman (maksimal 999.99 cm). |
| `leaf_color`| VARCHAR | 50 | NO | - | Metrik warna daun, diasumsikan dari form UI *Pick List* (E.g: "Hijau Kekuningan"). |
| `rainfall_mm`| NUMERIC | 5,2 | NO | - | Skala intensitas irigasi/hujan manual dalam presisi milimeter. |
| `log_date` | TIMESTAMP | 8 | NO | - | Waktu aktual perekaman Petani secara *offline* ditengah sawah. |
| `created_at`| TIMESTAMP | 8 | NO | `NOW()` | Bukti kronologis tibanya sinkronisasi transit (*queue sync*) ke basis server. |

---

## 3. PROSES NORMALISASI DATA
Perancangan skema 'Panenmas' telah melewati kaidah reduksi redundansi hingga Tahap 3NF (Third Normal Form):

1. **Bentuk Normal Kesatu (1NF)**:  
   *Contoh Historis*: Apabila sebelumnya data Log Tinggi, Warna Daun, dan Pupuk disatukan ke dalam satu sel format teks `[20cm, hijau, urea]`, maka skema melanggar kelogisan basis data.
   *Solusi di Skema*: Setiap tipe data diurai menjadi unit fungsional tunggal (Atomic). `crop_height_cm`, `leaf_color`, dsb berdiri selaku kolom merdeka tanpa di tumpuk menggunakan elemen larik (*Array/String delimiter*).
2. **Bentuk Normal Kedua (2NF)**:  
   *Contoh Historis*: Seandainya tabel tunggal `Rekaman_Padi` memuat `nama_petani` sekaligus `tinggi_tanaman`. Data `nama_petani` menjadi *Partial Dependency* terhadap `ID_Log`.
   *Solusi di Skema*: Kami mengekstraksi atribut parsial yang melekat pada kepribadian manusia menjadi entitas murni `users`, dan informasi yang melekat pada keabsahan letak geografi ke relasi `plots`. Sisa dari variasi data harian bermuara pada `farm_logs`.
3. **Bentuk Normal Ketiga (3NF)**:  
   *Contoh Historis*: Jika pada tabel `users`, kolom `role` turut menyimpan atribut `akses_dashboard=True`. Atribut boolean tersebut menjadi sangat terkait terhadap *role* ketimbang pengenal diri pengguna tersebut. (*Transitive Dependency*).
   *Solusi di Skema*: Kolom diturunkan sedemikian rupa sehingga seluruh kolom *Non-key* dalam tabel Panenmas murni bergantung 100% tegak lurus pada kolom *Primary Key*. 

---

## 4. INDEKS & OPTIMASI (Query Optimization)
Beberapa indeks direkomendasikan secara keras untuk menghindari antrean pemrosesan panjang (*Table Scan / High Latency*) tatkala populasi `farm_logs` masif dalam penerapan target harian ratusan petani:

1. **Index pada `users.username`** (Metode: `B-TREE`)
   - *Alasan*: Setiap panggilan REST API untuk login memicu verifikasi pencarian `WHERE username = ?`. B-TREE menjamin pencariannya pada derajat kompleksitas O(log N).
2. **Index pada `farm_logs.cycle_id`** (Metode: `B-TREE` / `Hash`)
   - *Alasan*: Ketika Mesin Prediksi (Hybrid Rule-based) menuntut kalkulasi, klausa mutlak yang dipakai adalah pencarian masif rekam berdasar Siklus tertentu: `SELECT * FROM farm_logs WHERE cycle_id = ?`.
3. **Index Temporal pada `farm_logs.log_date`** (Metode: `B-TREE`)
   - *Alasan*: Algoritma pemanen selalu menuntut sortir *Time-series* berututan (`ORDER BY log_date DESC`) sehingga data terbaru menjadi prioritas proyektor komputasi kalender analitik panen.

---

## 5. SCHEMA SQL (DDL / Data Definition Language)

```sql
-- Aktivasi ekstensi PostgreSQL Universal Unique ID Standard
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- === TABEL USERS ===
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(150) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'farmer',
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexing Autentikasi
CREATE INDEX idx_users_username ON users(username);

-- === TABEL PLOTS (Lahan Sawah Bertani) ===
CREATE TABLE IF NOT EXISTS plots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    location_name VARCHAR(150) NOT NULL,
    area_size_m2 NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- === TABEL CROP_CYCLES (Siklus Tanam/Musim) ===
CREATE TABLE IF NOT EXISTS crop_cycles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plot_id UUID NOT NULL REFERENCES plots(id) ON DELETE CASCADE,
    seed_variety VARCHAR(100),
    start_date DATE NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexing pencarian relasi Siklus Lahan
CREATE INDEX idx_crop_cycles_plot_id ON crop_cycles(plot_id);

-- === TABEL FARM_LOGS (Kumpulan Catatan Berkala Petani) ===
CREATE TABLE IF NOT EXISTS farm_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cycle_id UUID NOT NULL REFERENCES crop_cycles(id) ON DELETE CASCADE,
    crop_height_cm NUMERIC(5,2) NOT NULL,
    leaf_color VARCHAR(50) NOT NULL,
    rainfall_mm NUMERIC(5,2) NOT NULL,
    fertilizer_type VARCHAR(100),
    soil_moisture_level VARCHAR(50) NOT NULL,
    log_date TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexing Time-Series dan Cycle Look-ups yang kritikal
CREATE INDEX idx_farm_logs_cycle_id ON farm_logs(cycle_id);
CREATE INDEX idx_farm_logs_log_date ON farm_logs(log_date DESC);

-- === TABEL PREDICTIONS (Hasil Komputasi Mesin Agrikultur Hibrida) ===
CREATE TABLE IF NOT EXISTS predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cycle_id UUID NOT NULL REFERENCES crop_cycles(id) ON DELETE CASCADE,
    predicted_harvest_date DATE NOT NULL,
    predicted_yield_kg NUMERIC(10,2) NOT NULL,
    calculation_type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index Dashboard Pengepul
CREATE INDEX idx_predictions_cycle_id ON predictions(cycle_id);
CREATE INDEX idx_predictions_date ON predictions(predicted_harvest_date ASC);
```
