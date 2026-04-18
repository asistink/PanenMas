# PROJECT CHARTER

## 1.0 Informasi Proyek
- **Nama Proyek**: Panenmas (Sistem Pemantauan dan Prediksi Panen Padi)
- **Klien**: Lembaga Pertanian Panenmas
- **Tanggal**: 31 Maret 2026
- **Versi**: 1.1

## 2.0 Latar Belakang & Permasalahan
- **Latar Belakang**: Petani padi tradisional seringkali bertani berdasarkan insting murni tanpa adanya log catatan data empiris yang konsisten sebagai acuan.
- **Permasalahan**: Sulitnya memprediksi kapan waktu panen optimal dan tonase hasil padi secara akurat, diperparah dengan susahnya sinyal seluler di area persawahan yang menyebabkan berbagai solusi digital standar gagal beroperasi dengan baik di lapangan.

## 3.0 Tujuan & Manfaat Sistem
- **Tujuan**: Membangun sistem pencatatan/log siklus tanam (tinggi, warna daun, curah hujan manual, dsb) yang mendukung fitur *offline-first* dengan agregasi keluaran (output) prediksi masa dan bobot panen menggunakan kalkulasi hybrid.
- **Manfaat**: Membantu petani dalam mengambil keputusan operasional yang mendasar pada data (Data-driven), memajukan kepastian pasok bagi pengepul perdesaan, dan tetap beroperasi hemat karena tidak bergantung pada hardware/sensor IoT yang terlalu mahal.

## 4.0 Ruang Lingkup (Scope)
- **In Scope**:
  - Aplikasi Berbasis PWA (*Progressive Web App*) berfokus *offline-first*.
  - Manajemen log masuk multi-pengguna (Petani, Admin, Pengepul, Petugas, Perangkat Desa).
  - Formulir logger manual untuk input 7 parameter pertumbuhan agrikultur.
  - Modul prediksi panen (Waktu & Tonase) menggunakan matriks *rule-based* (aturan matematis pertanian) di hulu yang disuplai ke *pipeline* ML yang dapat dikembangkan nanti.
- **Out of Scope**:
  - Automasi serta pengendali mesin, traktor/Alat berat, atau Drone persawahan.
  - Sensor hardware IoT untuk rekam kelembapan otomatis (Sistem sepenuhnya bertumpu pada input manual para petani).

## 5.0 Stakeholder & Peran
- **Petani**: Berperan sebagai kontributor data garda depan (input parameter) dan penerima saran sistem.
- **Admin Lembaga Panenmas**: Bertindak mengatasi izin akses, verifikasi pengguna, serta administrasi TI pusat.
- **Pengepul/Distributor**: Berperan sebagai pemerhati prediksi akhir dan peninjau panen lokal untuk kesiapan logistik serapan rantai pasok lokal.
- **Petugas Pertanian Wilayah & Perangkat Desa**: Eksekutif operasional pengawas kesejahteraan & pencocokan tren kualitas tanaman padi wilayah desa.

## 6.0 Asumsi & Kendala
- **Asumsi**: Petani yang disasar memegang minimal akses sebuah piranti gawai pintar tipe *entry-level* yang dapat dipasangkan Browser Mobile Modern.
- **Kendala**: Tingkat pendidikan rata-rata dan kebiasaan adopsi teknologi sangat berbanding lurus dan bisa sangat menantang untuk diedukasi (Keterbatasan Literasi Digital).

## 7.0 Risiko Awal (Risk Assessment)
1. **Risiko Kegagalan Sync Offline (Teknis)**: Tumpukan log pada *IndexedDB* lokal gawai tidak terunggah semestinya saat status koneksi jaringan *flap* (mati/nyala mendadak).
2. **Risiko Penolakan Pengguna (Bisnis)**: Keengganan ekstrem petani berpindah dari cara manual tanpa kertas.
3. **Risiko Rendahnya Presisi di Tahap Awal (Fungsional)**: Standar formula matematis awal (*Rule-based*) dapat memiliki simpangan (Variance) tinggi di panen ke-1 sebelum ada koreksi mandiri melalui pengumpulan data ML.
4. **Risiko Device Storage Penuh (Infrastruktur)**: Penyimpanan cache peramban PWA mungkin terhambat jika *ROM handphone* target terlampau sangat penuh.
5. **Risiko *Human Error* / Input Palsu (Manusia)**: Data seperti warna daun yang sangat rentan berstatus persepsi subjektif dapat merusak kualitas murni parameter model analitik.

## 8.0 Milestone Utama (Estimasi)
- **Bulan 1**: Inisiasi, Validasi Wireframing, Set-up Arsitektur Basis Data Eksternal (Supabase/PostgreSQL) & Arsitektur Frontend.
- **Bulan 2**: Rilis Fungsionalitas Modul Registrasi/Login & Eksekusi Pengembangan Fitur Utama Form Input (Offline Synchronization Logic).
- **Bulan 3**: Interlacing Formula *Hybrid Prediction Engine* dan *Dashboard* Laporan Terpusat untuk Aparatur dan Pengepul, disusul QA Testing UAT.
- **Bulan 4**: Publikasi Target Terbatas (*Pilot Project Phase*), mengawal stabilisasi *traffic* antara 500-1000 *Daily Active Users* (DAU) di pedesaan *alpha-testing*.

## 9.0 Persetujuan
Tanda Tangan Klien : ___________________________
Nama Representatif : Lembaga Pertanian Panenmas
Tanggal Tertanda   : ___________________________
