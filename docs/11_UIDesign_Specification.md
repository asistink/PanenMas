# UI/UX DESIGN SPECIFICATION
**Sistem**: Panenmas
**Klien**: Lembaga Pertanian Panenmas
**Versi**: 1.0

---

## 1. DESIGN SYSTEM

### 1.1 Palet Warna Utama & Sekunder
*Kriteria desain dituntut mengakomodasi visibilitas mentari siang bolong dengan palet warna kontras yang merepresentasikan nafas ekologis pertanian.*
- **Primary / Brand Color**: `[#2E7D32]` (Forest Green) — Merepresentasikan alam, stabilitas produksi agrikultur.
- **Secondary / Action Color**: `[#FBC02D]` (Earth Yellow) — Aksen untuk tombol pemanggil atensi (CTA).
- **Background (Light Mode)**: `[#F1F8E9]` (Light Moss) — Warna dasar tata letak PWA yang menyegarkan/kalem.
- **Background (Dark Mode)**: `[#121212]` (Matte Black) — Efisien daya, sejalan standar integrasi malam *Modern Glassmorphism*.
- **Error / Warning Signal**: `[#D32F2F]` (Crimson Red) / `[#F57C00]` (Burn Orange) — Khusus notifikasi gagal sinkronisasi.

### 1.2 Tipografi
- **Font Family (Global)**: `Inter` (Utama) bersanding `Roboto` (Lapisan mundur) — Dirancang super-tegas keterbacaannya sekalipun di resolusi HP tua.
- **Heading 1 (H1)**: `32px` / `Semibold` (Judul layar utama/Modul).
- **Heading 2 (H2)**: `24px` / `Medium` (Sub-judul antar kelompok bagian).
- **Body Text**: `16px` / `Regular` (Keterangan isian panjang / narasi notifikasi).
- **Caption / Info**: `14px` / `Light` (Timestamp Log / Status gema *Server*).

### 1.3 Grid System & Spacing
- **Base Grid**: Konvensi adaptif *12-kolom CSS Grid*.
- **Margin Tepi Mobile**: Ruang nafas vertikal `16px` dari bingkai peramban gawai (Bezeless).
- **Gutter antar Komponen**: Kelipatan modular *8pt* (`8px`, `16px`, `24px`).

### 1.4 Komponen UI Standar
- **Tombol Akselerasi (Button)**: Padat dan responsif. Sudut kurva proporsional (*border-radius 8px*), tinggi minimal lebar jempol jari (*min-height 48px*).
- **Form Perekaman (Input Form)**: Berbentuk raksasa (`large scale variant`). Bidang tulisan lebar untuk memudahkan sentuhan akurat buruh tani.
- **Tabel Papan Data**: Modus kompresi *Card-based layout (Stacked)* saat di rupa seluler. Menjelma menjadi *Table Grid berselang-seling warna (Striped Rows)* penuh pada layar bongsor dasbor Admin.
- **Modal Pop-up**: Modus sapa *Bottom Sheet* (Slide laci layar perlahan mendarat dari tepi bawah jempol) bagi konfirmasi penyimpanan di HP.
- **Panel Susur Cepat (Navigation)**: Memakai tipe *Bottom Navigation Bar* lekat khusus UI ponsel PWA, adapun desktop merangkul *Left Sidebar*.

---

## 2. SITEMAP / NAVIGASI (Hierarki Halaman Berbasis Pohon)

Susunan arsitektur logika diatur berpegang kepada kendali fungsi hierarkis peran:

```text
DASHBOARD (PWA ROOT APP)
+-- Autentikasi Publik
|    +-- Halaman Login Multi-Aktor
+-- Area Operasional Petani (Mobile-first View)
|    +-- [Modul A] Menu Beranda & Info Panen
|    |    +-- A.1 Papan Pemanggil Aksi Input Data
|    |    +-- A.2 Kotak Alert Status PWA (Sinyal Hijau/Offline)
|    +-- [Modul B] Ruang Perekaman (Input Logger Form)
|    |    +-- B.1 Lembar 7 Tesis Agrikultur (Tinggi, Warna, Hujan)
|    +-- [Modul C] Arsip Catatan Masa Lampau
+-- Area Pelaporan (Perangkat Desa & Pengepul - Desktop)
     +-- [Modul D] Intelijen Bisnis & Dasbor Rekap
     |    +-- D.1 Matriks Produktivitas Daerah X
     |    +-- D.2 Grafik Visual Estimasi Waktu Panen Hybrid
     +-- [Modul E] Manajemen Aktor (Hanya Admin)
```

---

## 3. WIREFRAME TEKSTUAL (5 Halaman Utama Esensial)

**(1) MUKA LAYAR AWAL: Halaman Login (Tipe Ponsel Pintar)**
```text
+---------------------------------------+
| [LOGO PANENMAS]               (v.1.0) |
|                                       |
| Selamat Datang Pahlawan Pangan!       |
| ------------------------------------- |
| (Email / Nomor Pengguna)              |
| [ input area                        ] |
|                                       |
| (Kata Sandi)                          |
| [ input pwd                         ] |
|                                       |
| [  ==============================  ]  |
| [ |        TOMBOL MASUK          | ]  |
| [  ==============================  ]  |
|                                       |
| |Hubungi Desa jika Lupa Sandi Akun|   |
+---------------------------------------+
```

**(2) BERANDA PUSAT PETANI (Tipe Ponsel Pintar)**
```text
+---------------------------------------+
| [≡ Menu Hmbg]     |Avatar/Budi Petani||
| ------------------------------------- |
| STATUS JARINGAN: [WIFI AKTIF / ONLINE]|
|                                       |
| Area Kerja   : Sawah Blok Utara       |
| Prediksi Panen: +14 Hari (10 Nov 2026)|
|                                       |
| [ + TAMBAH CATATAN HARIAN INI ] (Btn) |
|                                       |
| -- Log Pengamatan Terbaru --          |
| > 15 Mar | Tinggi: 40cm | Hijau Gelap |
| > 14 Mar | Tinggi: 38cm | Hujan Lebat |
| ------------------------------------- |
| [(i) Home ]   [=(#) Arsip]  [(?) Bntn]|
+---------------------------------------+
```

**(3) LEMBAR PEREKAMAN: Input Logger (Mode Offline)**
```text
+---------------------------------------+
| [< Kembali ]   Laporan Kondisi Sawah  |
| ------------------------------------- |
| Tinggi Tanaman Hari Ini (Satuan cm)*  |
| [ _ _ _   (Keyboard angka muncul) ]   |
|                                       |
| Konfigurasi Warna Daun Tani           |
| [ v Pilih Droplist: Hijau Terang  ]   |
|                                       |
| Status Curah Irigasi/Hujan (opsi box) |
| [x] Kering   [ ] Basah/Gerimis        |
|                                       |
| [  ==============================  ]  |
| [ |          KIRIM REKAMAN       | ]  |
| [  ==============================  ]  |
+---------------------------------------+
```

**(4) MODAL NOTIFIKASI: Interupsi Offline Luring (Dasar Layar Ponsel)**
```text
+---------------------------------------+
| ... [Konten Layar Beranda buram] .... |
| ===================================== |
| [! INFO PENTING] Anda Sedang OFFLINE  |
| ------------------------------------- |
| Ada 3 tumpukan catatan di antrean     |
| lokal. Menunggu sinyal untuk tembus.. |
|                                       |
| [ Paksa Tembak Sinyal Sekarang ] (Btn)|
|                                       |
| [*] Tutup Lembar Alert                |
+---------------------------------------+
```

**(5) PAPAN MUKA PENGAMAT/ADMIN (Skema Layar Lebar/Desktop)**
```text
+-------------------------------------------------------------+
| [LOGO PANENMAS] | Papan Laporan Desa | Rekap | [Akun Admin] |
+-------------------------------------------------------------+
| [ SIDEBAR MENU ]  | PAPAN REKAPITULASI PANEN TERKOMPUTASI   |
|                   |                                         |
| - Filter Desa     | [Ikon Tonase]  TOTAL ESTIMASI: 3.500 Ton|
| - Komoditas Box   | [Ikon Kalender]Batas Tanggal: 13--18 Nov|
|                   |                                         |
| - Daftar Petani   | [ GRAFIK PENGARUH HYBRID MATEMATIS ]    |
| - Pengaturan      | |=========        |================     |
|                   | |========         |==============       |
|                   |     Sawah A            Sawah B          |
|                   |                                         |
| - Eksport Tabel   | TABEL DISTRIBUSI LOG MURNI              |
|       (.XLSX)     | [Lahan Z] | 120 Ton | 12 Nov | [Aksi]   |
|                   | [Lahan Y] |  40 Ton | 15 Nov | [Aksi]   |
+-------------------------------------------------------------+
| [FOOTER C] 2026 Lembaga Agrikultur Terpadu Panenmas         |
+-------------------------------------------------------------+
```

---

## 4. UX FLOW (Skema Langkah Keputusan Mode Offline Sinkron)
Pedoman navigasi batin alur Petani dan persimpangan sistem.
1. **[Gerbang Pembuka]**: Petani mengeksekusi aplikasi. Komponen React melacak jejak `Token JWT` dari lokal (*cache*). Jika absen, halaman login.
2. **[Masuk Mulus]**: Otomatis mendarat ke halaman Muka (Beranda Petani).
3. **[TITIK KEPUTUSAN 1: Eksistensi Internet]**:
   - Jika *Service Worker* sanggup nge-*ping* server -> Tampilkan navigasi sinkron total (Lingkaran Hijau).
   - Jika peramban *offline* -> Tempelkan tulisan tegak *Header*: "MODE KANTONG (OFFLINE)". 
4. **[Aksi Input]**: Pengguna menutul tombol "[+ TAMBAH CATATAN]". Mengisi parameter log dengan teliti.
5. **[TITIK KEPUTUSAN 2: Simpan Sengketa Jaringan]**: Pengguna klik Simpan.
   - *Online State*: API dijangkau seketika, server PostgreSQL menyimpan memori. Data tampil instan pada bagian `Catatan Beranda` -> Lanjut ke #6.
   - *Offline State*: Kode PWA meretas perpindahan *payload*, mencegah insiden Layar Kosong Putih (Chrome Dino), mengarahkannya ke relung penampungan gawai `IndexedDB` -> Lanjut ke #6.
6. **[Akhir Sirkuit UX]**: Muncul gema antarmuka mengonfirmasi "Perubahan Telah Diamankan". Petani menutup gawai secara aman.

---

## 5. AKSESIBILITAS (Pemenuhan Syarat WCAG 2.1 Kaliber AA)
Tidak ada fitur hebat jika menyusahkan pahlawan di lapangan.
- **Batasan Kontras Spektrum Terang**: Menjaminkan kalkulasi tingkat pemisah warna minimal skala **4.5:1** antara komponen fon aksara dan substrat layar (Menumpas pemakaian aksara *gray* buram di *background* putih terik cerah).
- **Integritas Lebar Sentuh Tangan Kasar**: Modul rancangan input, *card list*, dan batangan tuas mutlak dilarang menyusut di bawah **48x48 piksel layar (CSS `rem`)**. Jari bernoda lumpur tebal pun harus berpresisi memicu klik.
- **Rundown Keyboard & Fokus Interaktif**: Dashboard Administrasi dan Pengepul memiliki utilitas tuts `[Tab]` kibor tembus hingga 100%. Jejak kursor akan disarungi garis pinggiran (Outline Kuning 3px Solid) guna mengarahkan mata tanpa pemakaian mouse *(Focus Ring Management)*.
- **Label Pendataan Bersuara (Aria Tagging)**: Integrasi label penunjang wicara pada `DOM Element` seputar `aria-label="Isikan curah hujan"` ditujukan untuk melayani aktor dengan gangguan jarak pandang menentu, agar pendikte layar Google mendeskripsikannya jernih.

---

## 6. RESPONSIVE DESIGN (Adaptive Viewport Breakpoints)
Sistem sanggup bertransformasi ke wujud adaptif bagi segala spektrum silikon visual, membentang dari:
1. **Kategori Mobile Pintar (<= 767px)**: Antarmuka seluler sejati. Komponen `flex-col` diturunkan melintang sekuensial (Menyusun tumpukan *100% Full-width*). Desain difokuskan pada manipulasi sentuh layar.
2. **Kategori Pad/Tablet Operasional (768px - 1199px)**: Transisi hibrida. Form disajikan dua kolom guna menghemat tarikan *scroll*. Deret navigasi mengerut menjadi ikon-ikon bisu disamping layar untuk ruang napas grafikal.
3. **Kategori Ultra-Desktop (>= 1200px)**: Wahana *Grand-Station* milik Admin Lintas Wilayah / Aparatur Koperasi Pengepul. Seluruh layar dihamparkan penuh oleh panel pemantauan Statistik tonase. Penggunaan *Sidebar* navigasi besar di belah kiri tak lagi bisa ditawar.
