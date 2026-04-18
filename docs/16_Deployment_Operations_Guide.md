# PANDUAN DEPLOYMENT & OPERASIONAL (SOP)
**Sistem**: Panenmas (Agri-Logger PWA)
**Versi Rilis**: `1.0.1` (Kubu Produksi)
**Audiens Tujuan**: Divisi DevOps, Administrator Basis Data, & Klien Ujung

---

## 1. STANDAR DEPLOYMENT CHECKLIST (GO-LIVE PREPARATION)
Daftar pengunci mutlak (*Pre-Flight Checklist*) sebelum keran lalu lintas peramban peladen dibuka utuh untuk buruh tani nyata:
- [ ] **Variabel Lingkungan (Environment)**: Berkas `.env` telah dipindah ke gurat mesin produksi (Kredensial PostgreSQL disembunyikan kuat, masa retensi JWT ditera ulang ke 15m).
- [ ] **Migrasi Database Produksi**: Eksekusi mutlak `npx prisma migrate deploy` telah ditancapkan ke pangkalan data relasional tanpa mematikan layanan.
- [ ] **Sertifikat SSL (Secure Socket)**: Pemasangan gembok hijau HTTPS/TLS lewat *Let's Encrypt / Certbot* telah bersenyawa dengan *Nginx Proxy* (Wajib bagi izin menyala *Service Worker PWA Offline Array*).
- [ ] **Data Cadangan Lapis Pertama (Backup Initial)**: Pemotretan *snapshot* kosong basis data diarsipkan sesaat sebelum letusan migrasi.
- [ ] **Sistem Monitor & Jejak Log (Logging)**: Integrator silikon *PM2 Cluster Mode* serta gulungan rekam *Winston.js* sukses direkam ke sistem `stdout` peladen.
- [ ] **UAT Sign-Off (Dokumen Finalisasi)**: Lembar serah terima (Dokumen *15_UAT_Script_Report.md*) resmi digoreskan tinta persetujuan basah Pimpinan Lembaga.

---

## 2. PANDUAN INSTALASI PRODUCTION SERVER

### 2.1 Persyaratan Mesin Telanjang (Server Reqs)
Penggelaran tidak memerlukan komputasi mahal karena sifat antrian *asynchronous* mumpuni mesin Node.js:
- **Sistem Operasi**: Linux Ubuntu 22.04 LTS (Jammy Jellyfish).
- **Prosesor & Memori RAM**: Minimum 2vCPU Core dengan memori statis 4GB RAM.
- **Ruang Persistensi (Storage)**: Relatif kecil 40GB SSD NVMe (Menyokong pembengkakan indeks kueri log sawah).
- **Sekat Port Karantina**: Terbuka murni di Port `80 (HTTP)`, `443 (HTTPS)`, dan `22 (SSH)`. Gerbang basis data port `5432` **DILARANG** keras terekspos keluar dinding gergaji jaringan *UFW Firewall*.

### 2.2 Perakitan Ketergantungan (Dependencies) & Web Server
1. **Instalasi Pustaka Silang-Batas Dasar**:
   ```bash
   sudo apt update && sudo apt install nodejs npm postgresql nginx certbot python3-certbot-nginx -y
   sudo npm install -g pm2
   ```
2. **Karantina RDBMS PostgreSQL Berpassword Enkripsi**:
   ```sql
   CREATE DATABASE panenmas_prod;
   CREATE USER admin_panen WITH ENCRYPTED PASSWORD 'sandi_baja_petani_2026';
   GRANT ALL PRIVILEGES ON DATABASE panenmas_prod TO admin_panen;
   ```
3. **Pemuatan Repositori Mandiri (Monorepo)**:
   ```bash
   git clone https://github.com/Panenmas/panenmas-mono.git /var/www/panenmas
   # Tancapkan Ekosistem Backend Mesin
   cd /var/www/panenmas/backend && npm ci
   # Kompilasi Cetakan Murni React Frontend UI 
   cd ../frontend && npm ci && npm run build
   ```
4. **Pembelokan Jalur Lintas Nginx (Reverse Proxy)**:
   Rakit konfigurasi sedemikian rupa agar segala peluru bertajuk rute `/api/` dialihkan Nginx menuju Port komputasi kilat `3000` (Node.js/Express). Sementara rute induk (`/`) murni menyilakan bingkai laman statik dari direktori bundel Vite `frontend/dist/`.

---

## 3. PANDUAN OPERASIONAL SEHARI-HARI (SOP TEKNIKAL)

### 3.1 Kendali Transistor Jasa (Service Manager)
Sistem ditopang Process Manager *PM2* agar tahan getaran saat kecelakaan skrip memori:
- **Luncurkan Roket Peladen Utama**: `pm2 start src/server.js --name "panenmas-backend" -i max`
- **Cabut Kabel Nafas Sesaat (Downtime)**: `pm2 stop panenmas-backend`
- **Rehat Ringan Instan (Zero-Downtime Reload)**: `pm2 reload panenmas-backend`

### 3.2 Radar Pendeteksi Peringatan Dini (Monitoring)
- **Denyut Nadi Detik Ke Detik**: Teknisi rutin melirik visual terminal topologi CPU/RAM memakai rilis mutlak alat `pm2 monit`.
- **Bedah Bangkai Log (Forensik)**: Periksa `cat /var/www/panenmas/backend/logs/server-error.log` setiap kali mesin terbaring pelik di luar jam wajar produksi murni.

### 3.3 Penyelamatan Basis Data Ujung Tombak (Backup / Restore)
- **Rutinitas Pencadangan Otomatis (CRON Job Tengah Malam)**:
  `pg_dump -U admin_panen panenmas_prod > /backup_rutin/panenmas_bup_$(date +%F).sql`
- **Protokol Kebangkitan Dari Kematian Peladen Terbakar (Restore Scheme)**:
  `psql -U admin_panen -d panenmas_prod_baru < /backup_rutin/panenmas_bup_bencana.sql`

### 3.4 Petunjuk Umum Penanggulangan Darurat (Troubleshooting FAQ)
- **[Q] Peramban layar petani di sawah macet mengeluarkan sandi tulisan `502 Bad Gateway`.**
  **[A]** Hal ini ditangguhkan atas kecelakaan sistem PM2 (Node.js Mati Mesin). Bangunkan paksa menggunakan instrumen paramedik terminal: `pm2 restart panenmas-backend`.
- **[Q] Cincin siklus PWA Mode Offline Petani berputar diam tiada henti, enggan tertelan ke mesin server pusat.**
  **[A]** Waspada keruntuhan sertifikat keamanan! PWA *Service Worker React* mutlak menolak integrasi data dalam ranah non-enkripsi (HTTP Kosong). Periksa gembok HTTPS. Ulang perpanjangan stempel via: `certbot renew`.

---

## 4. BUKU PANDUAN MANUAL PENGGUNA (NON-TEKNIKAL)

### Modul Aktor 1: Petani Lahan (Bapak/Ibu Desa)
- **Cara Login & Penjagaan Kunci**: Akses alamat aplikasi dari HP Anda, sumbarkan masukan Nama/Email dan Kata sandi yang dibisikkan oleh pimpinan desa Anda. Merahasiakan kunci ini dianjurkan karena log perhitungan tonase kelak berpengaruh atas kalkulasi uang asimilasi subsidi traktor!
- **Fitur Suguhan**: Papan Spanduk Informasi Cuaca, Jendela Pencatatan Pengukuran Tanaman, History Buku Hijau Catatan Anda.
- **Rute Fungsionalitas Inti**:
  1. Sentuh dengan berani tuas layar berlambang tombol raksasa **[+ Tambah Catatan Tumbuh Sawah]**.
  2. Suntikkan catatan meteran Tinggi Pohon dan Debit Kubangan Air dalam wujud angka rasional.
  3. Tekan gembok kuning bertuliskan **Simpan**. (Ingat! Jikapun Anda asyik membungkuk di pinggir pematang nihil sinyal WiFi, jangan takut untuk menyimpan! Peranti PWA ini akan menampungnya dalam memori diam, lalu menyemburkannya seketika HP Anda mencium percikan Sinyal EDGE/LTE Pos Desa berapapun harinya kelak).

### Modul Aktor 2: Pengepul Koperasi / Kepala Dinas
- **Cara Login & Penjagaan Kunci**: Wajarkan pemakaian monitor/skema Komputer LCD Besar yang lebar rasionya diletakkan mendatar di balai administrasi desa (Desktop App Responsiveness).
- **Fitur Suguhan**: Layar Dasbor Tabel Evaluasi Hibrida Keseluruhan Desa, Pemeras Rekapitulasi (*Exporter* Bawah Lapis) Kalkukasi Pimpinan.
- **Rute Fungsionalitas Inti**:
  1. Selami navigasi tepian kiri monitor *(Sidebar)* bertuliskan: **Dasbor Estimasi Rekapitulasi**.
  2. Lakukan perampingan tabulasi Desa pada baris penyaring *(Dropdown Filter)* khusus ke wilayah incaran Anda dalam irisan tempo bulan Masehi tertentu.
  3. Kalkulasi *Inteligensia Mesin* akan menyuguhkan grafik menara di atas layar. Amankan borang laporan instansi formal Anda lewat sebuah tekanan klik kanan atas berjudul: **[Ekspor Jadi Berkas Excel CSV]**. File langsung lari mendarat di PC lokal kantor.

---

## 5. CATATAN RIWAYAT RILIS PELUNCURAN PUSAT (RELEASE NOTES)

| Kode Versi Modul | Kalender Pendaratan | Kemampuan Anyar Ekstra (Fitur Unggulan) | Tangkapan Kesembuhan *(Bug Fixes)* | Anomali Tersisa *(Known Issues)* |
|:---:|:---|:---|:---|:---|
| **`v1.0.1`** | *Awal Q2 2026 (Go-Live)* | Perisai Keamanan Token JWT Lapis Ganda, Konstruksi Senjata Penarik Kueri Cepat B-Tree Index Database `(@@index)` pada kolom petani. | Intersepsi lubang injeksi pintu belakang Bypass Dummy Identifier (Hacked Fix). Pembersihan total debu *snake_case* perusak UI Lapis Depan. | Lengkungan ujung belok *border-radius* form seringkali terlihat kaku kotak kaku di iterasi peramban HP Android edisi usang (mis. Chrome versi Pra-70). |
| **`v1.0.0`** | *Ujung Q1 2026 (Staging Test)* | Rekam Pencetak PWA Murni Terputus Luring (*Offline IndexedDB Store*), Matriks Kalkukator Hitung Hasil Tonase. | *(Iterasi Lahir Perdana Murni)* | Penantian kilat di *Loading Sektor* detik awal login disebabkan antrean unduhan serentak modul *Cache Worker* ponsel pintar *(Batas Toleransi Rendah/Aman)*. |
