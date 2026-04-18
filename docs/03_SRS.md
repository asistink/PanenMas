# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)

## 1.0 Pendahuluan
### 1.1 Tujuan Dokumen
Dokumen ini disusun untuk mengabstraksikan fungsi-fungsi krusial piranti lunak secara definitif dan memastikan pemahaman sistemik tanpa bias bagi kelancaran pengembangan Sistem Panenmas di masa proyek berjalan.

### 1.2 Ruang Lingkup Produk
Piranti lunak merepresentasikan portal interaktif terdistribusi via Web App (*PWA*) yang meletakkan *UX Design* ramah-literasi di garda utamanya. Cakupannya terbatas pada modul registrasi panen manual *offline* persisten berjangkauan panjang serta motor kalkulator penaksir target panen hybrid (*rule-based* + *Historical Machine Learning Data pipeline*).

### 1.3 Definisi, Akronim, dan Singkatan
- **PWA (Progressive Web App)**: Teknologi rekayasa web yang dapat di-instal ke *home screen* pengguna, dirancang kebal blank-spot sinyal.
- **DAU**: *Daily Active Users* — Acuan metrik target serentak (Skala awal: 500-1000).
- **Rule-based/Hybrid**: Algoritma tetap berbasis patokan rumus pertanian konvensional yang mengkoreksi variabelnya melalui himpunan input empiris jangka panjang.

### 1.4 Referensi
- IEEE Std 830-1998, *IEEE Recommended Practice for Software Requirements Specifications*.

---

## 2.0 Deskripsi Keseluruhan
### 2.1 Perspektif Produk
Sistem dibangun dalam arsitektur lapis jamak (*Multi-tier*): *Front-end PWA* independen yang berkomunikasi menggunakan API RESTful terhadap subsistem *Backend* atau penyedia layanan *Database as a Service* relasional berbasis Cloud (TBD, eks: Supabase). Konfigurasi dirancang mengadaptasi keterputusan sinyal eksekusi peladen (Graceful).

### 2.2 Fungsi Produk 
Catur-fungsi fundamental dalam sistem: (A) Portal Akses Identitas RBAC, (B) Rekaman Tabel Pertumbuhan Periodik Luring (*Local Offline Input Form*), (C) Kalkulator Indikator Panen Otomatis, dan (D) Papan Informasi (*Dashboard*) Lintas-Aktor Eksternal Desa.

### 2.3 Karakteristik Pengguna
Petani tidak boleh dihadapkan pada halaman panjang yang menyita memori kognitif. Keterbatasan pada akomodasi *font size*, rasio kontras warna tinggi (*accessibility* lahan siang hari) amat diwajibkan.

### 2.4 Batasan & Asumsi
Seluruh komputasi berat dilakukan di *Server*. Titik masuk (Ponsel Petani) diasumsikan sangat terbatas komputasinya, namun secara bawaan memiliki *browser engine* HTML5 mandiri sekurang-kurangnya mendukung standar *Service Worker* & IndexedDB API (Chrome > v70 | Safari > v12).

---

## 3.0 Kebutuhan Fungsional
Tabel Definisi *Software Boundary Requirements*:

| ID | Deskripsi | Prioritas | Sumber |
|:---:|:---|:---:|:---|
| **FR-001** | Sistem menyajikan fasilitas log masuk tersertifikasi atas struktur Multi-Hak-Akses (RBAC): Petani, Admin, Petugas, Perangkat Desa & Pengepul. | Tinggi | Klien (Inisiasi Role) |
| **FR-002** | Sistem mengekspos kanal masukan *(Input form)* berstatus mandiri berisi perekaman 7 atribut spesifik tanaman dan status alam. | Sangat Tinggi | Klien (Domain Data) |
| **FR-003** | Sistem memiliki rutinitas persistensi latari *(Offline Local Storage Catch)* apabila koneksi paket selular *(fetch network)* terindikasi mati mendadak. | Sangat Tinggi | Klien / Arsitektural |
| **FR-004** | Sistem mengeksekusi sinkronisasi transpor beruntun (Queue Syncing) secara senyap atas *cache* FR-003 menuju basis data *Server Utama* bila perangkat tersambung internet. | Sangat Tinggi | Arsitektural |
| **FR-005** | Sistem menghasilkan instansi kalkulasi prediktif agregat hasil/jumlah tonase serta estimasi tenggat waktu potong berdasarkan rumusan pakem matematis agribisnis hibrida. | Tinggi | Klien (Fitur Utama) |
| **FR-006** | Sistem memaparkan himpunan matriks grafik tren statistik untuk akses Admin dan Pengepul komoditas melalui Papan *Dashboard*. | Sedang | Klien |

---

## 4.0 Kebutuhan Non-Fungsional
### 4.1 Kebutuhan Performa
Mesin transaksi pangkalan data terdedikasi mutlak menahan beban minimal rentak sirkulasi sinkronisasi setara 1.000 DAU secara terus-menerus dengan target waktu membalas (*Response Time*) rata-rata di kisaran `< 1.2` Detik apabila sinyal internet klien ideal, untuk menghalau gejala ketahanan yang diakibatkan kelambatan aplikasi.
### 4.2 Kebutuhan Keamanan
Protokol Transportasi berbasis TLS enkripsi 1.2 minimal (HTTPS) membalut siklus trafik di medium publik. Kredensial *Password Role* menggunakan penggarapan sandi satu jalan (misal: *Bcrypt*). Proteksi ketat tingkat korporat atas privasi rekam medis tertolak lantaran ketiadaan penanganan subjek finansial rentan dalam *scope* produk.
### 4.3 Kebutuhan Keandalan & Portabilitas
Menjunjung arsitektur Web Standar *agnostic* penuh, produk lepas/terputus dari rantai vendor tunggal. Dapat dimuat melintas platform Sistem Operasi umum (Windows, Mac, iOS, Android, bahkan Linux Dekstop) sepanjang merujuk standar *Web Consortium* mutakhir.

---

## 5.0 Kebutuhan Antarmuka Eksternal
- **Software APIs (`/api/`)**: Menyajikan blok spesialisasi *REST endpoints* per modul (*users, plots, entries, predictions*) dengan otorisasi berbasis sandi JWT Bearer Token lintas platform. Mengadopsi prinsip HTTP kode status yang ramah pengembangan berkelanjutan.
- **Hardware Integration UI (*Client Side Layout*)**: Skema tata letak difokuskan kepada utilitas interaksi tap / sentuhan jari berukuran besar di layar kecil kapaitif antarmuka ponsel pintar (*Mobile-centered Breakpoint*).
