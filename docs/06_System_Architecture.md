# ARSITEKTUR SISTEM (SYSTEM ARCHITECTURE)
**Standar**: IEEE 1016 (Revisi)
**Sistem**: Panenmas
**Klien**: Lembaga Pertanian Panenmas
**Versi**: 1.0

---

## 1.0 PENDAHULUAN
### 1.1 Tujuan & Audiens Dokumen
Tujuan dokumen ini adalah mendefinisikan kerangka arsitektur fundamental, landasan keputusan teknologi, serta topologi perangkat lunak *(blueprint)* secara esensial.  
**Audiens**: Lembaga Eksekutif Klien (Pemangku Kebijakan IT), _Software Engineers_, Tim Dev-Ops / Infrastruktur Cloud, dan Manajer Basis Data.

### 1.2 Ruang Lingkup Arsitektur
Arsitektur Sistem Panenmas memayungi fungsionalitas front-end PWA (Offline-first Browser Environment), arsitektur komunikasi (APIs tersinkronisasi statis/latat), lapis menengah/logik panen *(Backend Hybrid Predictor)*, serta lapis infrastruktur persistensi data *(Cloud RDBMS)*.

---

## 2.0 GAMBARAN ARSITEKTUR
### 2.1 Pola Arsitektur Utama
Sistem ini menggunakan adaptasi pola **Client-Server (3-Tier)** berlapis dengan spesialisasi sisi klien berparadigma **Offline-First PWA (Progressive Web App)** dan *Backend* bersistem **Layered Micro-monolith**.

### 2.2 Alasan Pemilihan Pola
1. **Offline-First**: Wilayah perdesaan pertanian didominasi *blank spot*. Eksekusi reaktif fungsional tidak boleh diinterupsi oleh kode asinkronus ke server web yang gagal tersambung.
2. **Layered 3-Tier**: Gawai HP lawas petani rentan *lag*. Menggeser seluruh rumusan berat estimasi matematis hybrid/ML sepenuhnya ke lapis *Server* (mengurai beban perangkat klien) adalah krusial.

### 2.3 Diagram Komponen (Tekstual)
Topologi interkoneksi perangkat lunak dirinci sebagai berikut:

```
[ DEVICE PETANI (Browser HTML5) ]
  |-- (1) Cache Storage / IndexedDB API (Penampungan log saat offline)
  |-- (2) Service Worker (Interceptor koneksi / Background Sync)
  |-- (3) User Presentation / UI (Formulir, Beranda & Laporan)
       <========== HTTPS / REST API / WSS ==========>
[ SERVER CLOUD (Node.js/Backend Instance) ]
  |-- (4) API Gateway / Router (Routing endpoints)
  |-- (5) Business Logic Layer (Kalkulator Panen Hibrida & Autentikasi)
  |-- (6) Data Access Layer (ORM mapping logic)
       <========== TCP / connection pool ==========>
[ DATABASE ENGINE PARAMETER ]
  |-- (7) Relational DB (Menyimpan `users`, `farm_logs`, `predictions`)
```

---

## 3.0 LAPISAN ARSITEKTUR
### 3.1 Presentation Layer (Frontend)
Responsabel utuh atas interaksi Petani dan elemen UI makro (Button ukuran besar, *contrast ratio* kuat). Memiliki siklus perlakuan mandiri (*State Management*) agar tampilan web tetap aktif bergerak walau server internet down. Dibekali file deklarator `manifest.json`.
### 3.2 Business Logic Layer (Backend/API)
Zona komputasi utama terpusat—menangani validasi logika bisnis: Apakah tinggi 120cm padi usia 1 bulan masuk akal? Ia menelan beban matematis kalkulasi target panen multivariat untuk memprediksi tanggal panen berdasarkan agregasi input `farm_logs`.
### 3.3 Data Access Layer
Lumpur pembatas antara logika *Backend* dan interaksi langsung perbendaharaan *Database*. Berlaku sebagai jembatan translasi (ORM/Query Builder) untuk mencegah kerentanan infeksi kueri paksa (*SQL Injection*).
### 3.4 Database Layer
Komponen persisten murni yang bertugas memelihara keutuhan relasional tabel (ACID properties).

---

## 4.0 TEKNOLOGI STACK

Tabel konfigurasi susunan blok tekonologi aktual rilis perdana:

| Lapis Arsitektur | Komponen Teknologi (Tech Stack) | Versi | Rasionalisasi Pemilihan |
|:---|:---|:---:|:---|
| **Frontend UI** | React TS via Vite | v18 / v5 | Pemuatan *script* kilat, minim komputabilitas ekstra, menguasai PWA ekosistem modern tanpa jejak *legacy app*. |
| **Styling** | Vanilla CSS (CSS3 Native) | CSS3 | Menjamin waktu muat dan render super masif tercepat ketimbang bundel raksasa *framework* eksternal. |
| **Backend API** | Node.js (Express / Fastify) | v20+ | Karakter Asinkron *non-blocking* handal merespons 1000 iterasi REST API *call* harian tanpa kendala berarti. |
| **Data Access** | Prisma ORM / pg-core | v5+ | *Type-safe* pada entitas model yang sejalan dengan integrasi erat relasional tabel komoditas sistem agrikultur. |
| **Pangkalan Data**| PostgreSQL Cluster | 15+ | Penguasa supremasi pengolahan data persisten dan pengindeksan *timeline* harian. |
| **Offline Cache**| Service Worker + IndexedDB| Native| Standar mutlak pengumpulan data latar belakangan (Offline Sync Queue) dengan volume batas berkali lipat Storage biasa. |

---

## 5.0 KEAMANAN ARSITEKTUR
### 5.1 Autentikasi & Otorisasi
- Autentikasi *Stateless* berbasiskan **JSON Web Token (JWT)**.
- Implementasi penyanggaan (*Storage*) sandi menggunakan lapis `HTTPOnly + Secure Cookies` mencegah maling token oleh skrip asing di Browser (Mitigasi XSS murni).
### 5.2 Enkripsi Data & Audit Trail
- Proses kompresi Sandi (*Password*) di tangan DBMS dirombak putarannya ribuan kali menggunakan metode kriptografik mutakhir **Bcrypt**.
- Kriptografi *Data-in-Transit* diamankan oleh sertifikat HTTPS TLS v1.2 ke atas.

---

## 6.0 DEPLOYMENT ARCHITECTURE
### 6.1 Topologi Deployment
Aplikasi (Frontend Statis) ditempatkan melintasi distribusi *Content Delivery Network (CDN)* Global demi percepatan beban aset. *Backend API* dan peladen data dipusatkan di satu klaster regional Managed Service terdekat dengan cakupan lokasi target demografi (Misal: ap-southeast wilayah regional Asia).
### 6.2 Kebutuhan Infrastruktur Terkelola
- **Cloud API Engine**: Peranti komputasi dengan rasio _General Purpose_ minimum `2 vCPU` dan RAM `2-4 GB`.
- **Relational DB Service**: Mesin RDBMS dengan konfigurasi _Single Node_ awalan berkapasitas Storage `SSD 15-20 GB`.
### 6.3 Strategi Backup & Recovery
- Menerapkan _Automated Daily Snapshot Backups_ dijadwalkan secara mekanis pada titik nadir penggunaan harian (Pukul 02.00 - 04.00 Pagi waktu desa sasaran).
- Peninjauan berkala _Point-in-Time-Recovery (PITR)_ minimal cadangan historis 7 hari operasional.

---

## 7.0 KEPUTUSAN ARSITEKTUR (ADR - Architecture Decision Records)

**ADR-001: Implementasi Sinkronisasi Queue Terdistribusi di Lokal**
- **Status**: *Accepted*
- **Konteks**: Lingkungan *deployment* utama menjangkau perdesaan persawahan di mana sinyal telekomunikasi bisa hilang sewaktu-waktu saat Petani tengah menekan tombol simpan input (log padi).
- **Keputusan**: Interupsi murni (*Intercept*) dilekatkan pada lapis *Fetch* perangkat klien menggunakan *Service Worker*. Kegagalan `POST` ditampung menjadi antrean (`Queue`) ke `IndexedDB`.
- **Konsekuensi**: *Frontend Engineering Task* menanjak menjadi lebih rumit. Perlu memperhitungkan kejadian jika OS peramban Petani mereset/Membersihkan data Cache dengan sendirinya, maka antrean log tersebut hancur tak bersisa (Kehilangan data minor).

**ADR-002: Eksklusi Pustaka CSS Eksternal Membengkak (No-Tailwind Policy)**
- **Status**: *Accepted*
- **Konteks**: Target memori gawai petani sangat minimalis. 
- **Keputusan**: Mengandalkan *Vanilla CSS Variable & Class Modular*.
- **Konsekuensi**: Terjadi inkonsistensi kelelahan rekayasa tata letak estetik selama di tahap perkodean (membutuhkan waktu penulisan *stylesheet* manual). Namun beban *bytesize Download* aplikasi akhir *(payload bundle)* akan terdesak jauh lebih kecil/ultra-ringan.
