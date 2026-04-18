# PANDUAN UAT (USER ACCEPTANCE TESTING) & SERAH TERIMA
**Sistem**: Panenmas (Agri-Logger PWA)
**Siklus Rilis**: Pra-Produksi / Iterasi Uji Lapangan
**Audiens**: Petani Lapangan & Pengurus/Pengepul Lembaga

---

## BAGIAN 1 — PANDUAN UAT UNTUK PENGGUNA (NON-TEKNIS)

**Selamat Datang di Fase Percobaan Panenmas!**

UAT (Pengujian Penerimaan Pengguna) adalah tahap penghakiman paling penting. Tujuan utama kami di sini *bukanlah* mendalami celah sistem di layar hitam (Tugas teknisi), melainkan **memastikan bahwa aplikasi ini 100% pas dan tidak membuat repot laju pekerjaan nyata Anda sehari-hari di lahan maupun balai desa**.

- **Tujuan Pengujian**: Mengevaluasi kelembutan layar sentuh PWA, kecerahan baca, sampai kelancaran simpan otomatis saat internet mati (Offline Mode). Jika Anda kesulitan di iterasi ini, peluncuran resmi (*Go-Live*) akan dtunda!
- **Lingkungan Uji**: Pengujian dilakukan pada ranah simulasi khusus *(Environment Staging Site)*. Silakan isi form catatan secara ugal-ugalan dan se-ekstrim mungkin, ini sama sekali takkan menodai pembukuan lembaga asli.
- **Akun & Data Operasional (Data Uji)**: 
  - *Petani Simulasi*: Nomor pengenal `petani-budi` | Kata Sandi: `cobapanen1`
  - *Pengepul/Admin*: Nama akun `admin-koperasi` | Kata Sandi: `koperasiSandi`
- **Cara Melaporkan Temuan**: Jika menemui "jeda loading lama", "layar melompat tiba-tiba putih", jangan gentar. Bapak/Ibu cukup men-*(screenshot)* tangkap layarnya di handphone, isi borang **Formulir Temuan Bug** di tabel lampiran, dan kumpulkan di penghujung hari ke arah Penyuluh Mitra kita!

---

## BAGIAN 2 — SKENARIO UAT PER MODUL PENGETESAN

Skenario adalah rel kereta arahan klik apa saja yang perlu Anda telusuri berurutan. Di ujung skenario, Anda wajib mencentang Lulus atau Gagal!

### SKENARIO 1: Pengisian Laporan Sawah Pertama Kali (Jalur Online)
- **Persona Utama**: Buruh Petani (Aktor: `farmer`)
- **Tujuan**: Membuktikan kemudahan operasional kolom besar (*Large Box UX*) dan verifikasi notifikasi positif mendarat.
- **Langkah-Langkah**:
  1. [Login] Masuk menggunakan sandi `cobapanen1`.
  2. [Verifikasi Dini] Sorot Indikator di ujung gawai Anda (Harus menunjuk Ikon Hijau **ONLINE**).
  3. [Aksi Uji] Tekan tuas **"Tancapkan Catatan Panen (+)"**. 
  4. [Simulasi Lupa] Biarkan form curah hujan kosong total melompong. Langsung klik SIMPAN.
  5. [Penutupan] Lalu, isian hujan diketik angka `25`. Barulah tap SIMPAN ulang.
- **Hasil yang Diharapkan/Seharusnya**: 
  - Pada *Langkah ke-4*, antarmuka menolak tegas: *"Curah hujan tidak boleh dikosongkan."*
  - Pada *Langkah ke-5*, spanduk hijau pop-up berhasil merekah dan Petani dikembalikan mulus menuju Beranda (*Home*) dalam sekejap napas.
- **Keputusan Penerimaan**: `[ ] LULUS` / `[ ] GAGAL` / `[!] Catatan Khusus: __________`

### SKENARIO 2: Modus Uji Kesaktian "Tahan Banting Luring"
- **Persona Utama**: Buruh Petani (Aktor: `farmer`)
- **Tujuan**: Taruhan nyawa arsitektur sistem. Menginspeksi keselamatan ketikan logger di tataran Desa terpelosok tak bersinyal.
- **Langkah-Langkah**:
  1. [Inisiasi Mode Pesawat] Matikan murni `WiFi` dan saklar Koneksi Seluler HP Anda saat berada di layar utama.
  2. [Verifikasi Terputus] Indikator mesti seketika menjerit rona spanduk luring: **MODE KANTONG / OFFLINE**.
  3. [Aksi Terputus] Masukkan pelaporan laju log panen ekstrem: Tinggi `100`, lalu tekan Simpan!
  4. [Penyambungan Kembali] Sesaat sesudah mengklik, Segera Hidupkan Kembali `WiFi/Koneksi Data HP` Anda ke mode Online.
- **Hasil yang Diharapkan/Seharusnya**: Pada tahap ke-3, layar memantulkan info ramah: *"Menyimpan lokal"*. Pada tahap ke-4 (saat jaringan terbangun ulang), data antrean antarmuka secara presisi ajaib melompat sendiri ke server pusat tanpa perlu ditik ulang paksa. Spanduk hijau akhirnya mendarat mutlak!
- **Keputusan Penerimaan**: `[ ] LULUS` / `[ ] GAGAL` / `[!] Catatan Khusus: __________`

### SKENARIO 3: Agregasi Lebar Dasbor Laporan (PC Monitor)
- **Persona Utama**: Administrator / Kepala Desa (Aktor: `admin`)
- **Tujuan**: Merasakan kelegaan bacaan visual saat mengeruk laporan utuh rekap ribuan tabel estimasi se-Kabupaten.
- **Langkah-Langkah**:
  1. Login melalui peramban Desktop/Laptop komputer ruang kerja (Bukan di HP).
  2. Lintasi Panel *Sidebar* sebelah Kiri, pilih **Laporan Estimasi Panen**.
  3. Centang nama wilayah **"Modul Uji Coba: Desa A"**.
  4. Lakukan pemicu ekspor tabel, menekan **"Unduh Laporan Format .CSV CSV"**.
- **Hasil yang Diharapkan/Seharusnya**: Dasbor tertata tegak lurus (Tidak berdesakan atau *Overlapping*). Berkas tabular `Excel/CSV` terakumulasi apik menuju `Folder Downloads` PC berisikan data nyata Petani tanpa kerusakan format abjad kotor.
- **Keputusan Penerimaan**: `[ ] LULUS` / `[ ] GAGAL` / `[!] Catatan Khusus: __________`

---

## BAGIAN 3 — FORMULIR LAPORAN TEMUAN (BUG SHEET) 

Bapak/Ibu, silakan sobek luaran log fisik ini dan gunakan tabel ini jika Anda menemukan jalan buntu (Error) saat mengoperasikan Panduan modul:

| ID Bug (Opsional) | Modul Layar Penemuan | Tanggal Keganjilan | Derajat Cemas Anda |
|:---:|:---|:---|:---|
| _(diisi Staf)_ | _Misal: Form Laporan_ | _Misl: 31 Mrt 2026_ | `[ ]` Biasa Saja / `[X]` Parah, Bikin Mumet! |

**1. Deskripsi Ekspektasi (Menurut Anda, Mesti Terjadi Apa?)**
> _(Cth: Menurut saya habis pencet simpan ya HP balik ke menu list panen dong.)_

**2. Deskripsi Aktual / Tragedi (Nyatanya Malah Gimana?)**
> _(Cth: Pas saya tutul, layar stuck / terdiam diam layaknya HP hang dan malah muter rodanya abadi. Tidak ada kejelasan apa-apa.)_

**3. Siklus Urutan Terjadinya Bencana (Langkah Reproduksi):**
> _Tolong rinci bagaimana Bapak bisa menemukan jalan buntu ini:_
> - _Langkah Pertama : Saya ubah curah hujan dari titik ke koma (22,5)._
> - _Langkah Kedua   : Saya hapus angka tinggi centimeter._
> - _Langkah Terakhir: Terus tombol hijaunya mati dan gak bisa ditekan submit._

---

## BAGIAN 4 — TEMPLATE OTORISASI SIKLUS (Buku Tanda Tangan UAT)

*(Lembaran formal dan definitif yang dicetak khusus di penghabisan acara UAT)*

**DOKUMEN PENERIMAAN PENGGUNA MUTLAK (USER ACCEPTANCE SIGN-OFF)**
**Tanggal Resolusi**: ..............................................................  
**Pusat Pengujian** : Unit Koperasi Basis Panenmas Utama 

**A. Ringkasan Ketajaman Kalkulasi (Summary Metrics)**
| Jatah Total Skenario Diuji | Tuntas Sepenuh Hati (PASS) | Error Membengkak (FAIL) | Ditangguhkan |
|:---:|:---:|:---:|:---:|
| Total: `[ ............ ]` | `[ ............ ]` Lulus | `[ ............ ]` Gagal | `[ ........ ]` |

**B. Direktori Resolusi Tertahan (Pending Limitations)**
Walau berstatus sukses, serah terima mengakui eksistensi peluru-peluru minor yang tak memberhentikan roda utama, diantaranya:
1. *Issue UAT-002: Lebar border tombol logout PWA masih terlihat patah (kurang tumpul) di peramban Chrome jadul Petani.*
2. *Issue UAT-009: Font tipografi dirasa kurang tebal memandang terik jam 12 Siang (Penggantian warta `Medium` ke `SemiBold` pada perbaikan minggu depan).*

**C. Putusan Rekomendasi (*Judgment Recommendation*)**
Bersandarkan kelancaran lalu lalang tes Skenario di lapangan oleh perwakilan sampel, serta murninya perlindungan luring (*Offline IndexedDB Capabilities*) yang sudah memukau, Lembaga/Koperasi mendeklarasikan:
`[  ]` **LULUS & SIAP DIKELUARKAN KE PUBLIK KLIEN UTAMA (GO-LIVE)**  
`[  ]` **CACAT FUNDAMENTAL, BUTUH RESTORASI FATAL SEBELUM PENGGELARAN**

**D. Ruang Tanda Tangan Kesepakatan Serah Terima (Signatories)**

| Kredensial Pihak Terlibat | Nama Lengkap & Instansi | Tanda Tangan & Cap Sah | Mandat Tanggal |
|:---|:---|:---:|:---:|
| **Subjek Uji (Perwakilan Petani/Tester)** | ........................................... | ................................... | ....................... |
| **Pihak Pertama (Ketua/Direktur Koperasi)** | ........................................... | ................................... | ....................... |
| **Pihak Kedua (Principal IT/Vendor Maker)** | ........................................... | ................................... | ....................... |
