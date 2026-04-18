# MASTER TEST PLAN (MTP)
**Standar**: IEEE 829-1998 Equivalent
**Sistem**: Panenmas
**Klien**: Lembaga Pertanian Panenmas
**Versi**: 1.0

---

## 1.0 IDENTIFIKASI TEST PLAN
- **Nama Sistem**: Panenmas (Aplikasi Offline-First Pemantau dan Prediksi Panen Padi)
- **Versi**: 1.0
- **Tanggal Rilis Dokumen**: 31 Maret 2026
- **Sifat Dokumen**: Rancangan Ujian Master (*Master Test Plan*) yang merangkum metodologi untuk menguji Kebutuhan Fungsional (FR) SRS.

## 2.0 REFERENSI
Dokumen acuan pengujian fungsionalitas mencakup seluruh rilis proyek akademik:
1. `02_PRD.md` (Product Requirements Document)
2. `03_SRS.md` (Software Requirements Specification - FR-001 s.d. FR-006)
3. `04_UseCase_Specification.md` (UC-001 s.d. UC-005)
4. `06_System_Architecture.md` (Topologi dan limitasi Jaringan/Hardware).

## 3.0 ITEM YANG DIUJI
Modul utama sistem perangkat lunak yang tunduk pada pengujian:
- Modul *Multi-Role Login* berbasis JWT (*Berdasarkan FR-001*)
- Modul *PWA Offline Formulir Pertanian* (*Berdasarkan FR-002*)
- Logika Intersepsi Transmisi *Offline Cache* (IndexedDB) (*Berdasarkan FR-003*)
- Proses Latar Belakang *Sync Queue* PWA (*Berdasarkan FR-004*)
- Mesin Prediktor Kalkulator *Hybrid Rule-based* (*Berdasarkan FR-005*)
- Tampilan Antarmuka Dasbor Laporan Agregat (*Berdasarkan FR-006*)

## 4.0 FITUR YANG TIDAK DIUJI & ALASANNYA
1. **Kegagalan Total Hardware OS / Device Rusak Fisik**: Memori penuh atau kerusakan OS di luar batasan kewajaran aplikasi web.
2. **Ketersediaan dan Uptime API Pihak Ketiga (Prakiraan Cuaca BMKG / Eksternal)**: Merupakan aset di luar *boundary* kontrol produk sistem sehingga parameter *timeout* yang dipakai hanyalah simulasi proksinya.
3. **Sensor IoT Fisik**: Produk murni dikomandoi interaksi manual manusia, tanpa koneksi otomasi IoT aktual di lapangan.

## 5.0 PENDEKATAN PENGUJIAN
### 5.1 Unit Testing
- Melibatkan validasi isolatif pada rumusan matematika Mesin Kalkulator Hybrid.
- *Tools*: **Jest** / **Vitest** (TypeScript/JS *Testing Framework*).
### 5.2 Integration Testing
- Menguji sinergi alur data *HTTP POST* masuk sampai tersimpan selamat ke dalam skema basis data RDBMS (Supabase/PostgreSQL).
- *Tools*: **Supertest**, **Postman Test Scripts* / **Insomnia**.
### 5.3 System Testing (End-to-End)
- Simulasi skenario penggunaan murni dari buka peramban log masuk, sampai tampil laporan *chart*. Modifikasi simulasi Jaringan ke mode "Offline" melalui devtools *browser*.
- *Tools*: **Cypress** atau **Playwright**.
### 5.4 User Acceptance Testing (UAT)
- Pengujian langsung gawai di arena terik matahari oleh perwakilan/sampel komunitas petani yang awam, untuk merekam waktu penyelesaian 1 siklus form pendataan.
### 5.5 Performance Testing
- Serangan pembebanan buatan *(Load Test)* guna mensimulasikan kepatuhan arsitektur terhadap pencarian 1.000 DAU konkuren.
- *Tools*: **k6** (Grafana Load Testing) menembakkan metrik tumpukan API `POST`.

## 6.0 KRITERIA LULUS/GAGAL (*PASS/FAIL CRITERIA*)
- **Lulus**: Total persentase penyelesaian Test Case minimum **95% Pass**. **Kritikal Pass**: Fitur *Offline mode* dan *Sync* WAJIB menorehkan tingkat sukses 100% lantaran esensi fondasi aplikasi. Seluruh laporan bug berskala Serius (*Severity 1 / Blocker*) = 0.
- **Gagal**: Munculnya satu kebocoran eksploitasi keamanan JWT (Auth) dan malfungsi antrean hilang saat transisi *offline* ke *online*.

## 7.0 LINGKUNGAN PENGUJIAN (*TEST ENVIRONMENT*)
- **Hardware Target**: *Smartphone Entry-level* (RAM 2GB, misal Samsung A01 series atau perangkat *low-end* setara) guna menguji UI di kondisi layar ekstrem.
- **Software**: *Google Chrome for Android* / Safari iOS versi termutakhir pendukung fitur PWA modern.
- **Data Uji**: 2.500 *Dummy records* histori penanaman acak `farm_logs` demi melihat kemampuan pengindeksan kalender Dasbor Pengepul.

## 8.0 MATRIKS TANGGUNG JAWAB

| Aktivitas | Pelaksana | Reviewer |
|:---|:---:|:---:|
| Penyusunan Test Plan | QA Engineer / AI Assistant | Klien / Arsitek TI |
| Eksekusi *Unit/Integration Test* | Software Developer | QA Lead |
| Eksekusi *E2E Test* (*Cypress*) | Automation QA | QA Lead |
| Eksekusi Pukulan *Load Test* | Dev-Ops Engineer | Project Manager |
| Skenario UAT di Desa | Petani Sampel & Tim Lapangan | Klien (Manajemen Panenmas) |

## 9.0 TEST CASE DETAIL (Skenario Utama)

| ID | Deskripsi | Input | Langkah | Expected Output | Status |
|:---:|:---|:---|:---|:---|:---:|
| **TC-001** | *Log Masuk Petani JWT* | `username`, `pass` valid | Buka login PWA -> Masukkan input -> Klik Masuk | Tampil Papan Utama "Selamat Datang, Nama Petani" | *Pending* |
| **TC-002** | *Log Masuk Gagal (Kredensial Salah)*| `username`, `password` ngawur | Buka login -> Input ngawur -> Klik Masuk | Alert Merah "Kredensial Tidak Valid!" dan blok rute | *Pending* |
| **TC-003** | *Input Form Saat Sinyal Dihidupkan* | Matriks padi (T: 80cm, W: Hijau, etc) | Klik [Tambah Data] -> Form Diisi -> Klik *Submit* | Alert Hijau "Catatan Tersimpan di Server" | *Pending* |
| **TC-004** | **Input Form saat OFFLINE Murni** *(Critical)* | Matriks padi (sama seperti TC-003) | Putuskan internet HP (Airplane Mode) -> Isi Form -> *Submit* | Form hilang dr UI, alert "Tersimpan Lokal - Menunggu Sinyal Antrean" | *Pending* |
| **TC-005** | **Sync Latar Kembali ONLINE** *(Critical)* | HP diringankan *Airplane Mode*nya ke *Online* | Dalam hitungan 5 detik sinyal dikenali | Network DevTools mendeteksi `POST` di *background*, `IndexedDB` Kosong. | *Pending* |
| **TC-006** | *Kalkulasi Prediksi Panen Dasar*| Tombol akses Dasbor Pengepul | Buka URL Dasbor Agregat (Peran: Collector)| *Server* memantik rumusan dan me-render grafik rentang tonase | *Pending* |

## 10.0 JADWAL PENGUJIAN (*TEST SCHEDULE*)
1. **Minggu Ke-1 (Dev Phase)**: Pembangunan *Unit testing* mesin Algoritma Agrikultur oleh Developer secara TDD (Test-Driven Development).
2. **Minggu Ke-2**: Perampungan *Integration Test* pasca tuntasnya modul Basis Data `users` dan REST API Endpoint murni.
3. **Minggu Ke-3**: *End-to-End* (*Cypress*) membuktikan *state User Interface / IndexedDB Offline Interception*.
4. **Minggu Ke-4**: Kunjungan Lapangan untuk *UAT (User Acceptance Testing)* langsung bersama representatif Petani.
