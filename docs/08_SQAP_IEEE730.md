# SOFTWARE QUALITY ASSURANCE PLAN (SQAP)
**Standar**: IEEE 730 Bersesuaian
**Sistem**: Panenmas
**Klien**: Lembaga Pertanian Panenmas
**Versi**: 1.0

---

## 1.0 TUJUAN & RUANG LINGKUP SQA
Dokumen *Software Quality Assurance Plan* (SQAP) ini disusun untuk memberikan kerangka sistematis dalam menjamin kualitas produk piranti lunak Panenmas secara absolut dan proaktif. 
**Ruang Lingkup**: Evaluasi kualitas menyasar komponen Aplikasi Frontend PWA (dengan fitur khusus transmisi *IndexedDB Offline*), Backend RESTful API *Node.js*, serta integritas data pada *PostgreSQL*.

## 2.0 MANAJEMEN SQA
### 2.1 Organisasi & Tanggung Jawab
- **SQA Lead**: Menjamin kepatuhan standar metrik kualitas (Code Coverage & Defect Lifecycle).
- **QA Engineer**: Eksekutor skenario pengujian unit, integrasi, dan e2e.
- **Developer / Pekerja Teknis**: Mewujudkan kode sesuai *Linting* & *Convention* sebelum penyerahan.

### 2.2 Quality Gates dalam SDLC
Proses pengujian mutu diletakkan sebagai pembatas (Gate) di tiap fase transisi metodologi rekaya perangkat lunak:
- **Gate 1**: *Requirements Review* (sebelum desain) — Menelaah kelayakan PRD dan validitas FR Sistem.
- **Gate 2**: *Design Review* (sebelum coding) — Melakukan bedah arsitektur Sistem (termasuk ERD & ADR).
- **Gate 3**: *Code Review + Unit Test* (tiap modul selesai) — Cek cakupan baris kode fungsional algoritma.
- **Gate 4**: *Integration Test* (sebelum UAT) — Mengamankan konektivitas *backend* dengan *frontend PWA*.
- **Gate 5**: *UAT Sign-off* (sebelum go-live) — Kepuasan klien/petani di lahan uji (Sawah percontohan).

## 3.0 DOKUMENTASI SQA
Tata laksana dokumen kontrol mutu mencakup penanggung jawab lintas fase:

| Kode Dok. | Nama Dokumen | Dibuat Oleh | Direview Oleh | Jadwal Serah |
|:---:|:---|:---|:---|:---|
| **MTP-01** | *Master Test Plan* IEEE 829 | QA Lead | Klien / PM | Minggu 1 |
| **UTR-01** | *Unit Test Report* (Algoritma) | Developer | SQA Lead | Tiap Modul Tuntas |
| **ITR-02** | *Integration Test Report* | QA Engineer| SQA Lead | Pra UAT |
| **CAR-01** | *Code Audit & Linting Report* | Dev-Ops | Tech Lead | Mingguan |
| **UAT-X**  | *Beta UAT Sign-off Form* | Klien (Petani)| PM & Tech Lead | H-7 Go-live |

## 4.0 STANDAR, PRAKTIK & KONVENSI
Seluruh partisipan teknis Panenmas diwajibkan patuh absolut terhadap standar kelayakan kode berikut:
- **Naming Convention**: `camelCase` (Variabel/Fungsi *Typescript/JS*), `PascalCase` (Komponen *React*), `snake_case` (*Tabel & Kolom RDBMS*).
- **Kompleksitas Siklomatik (*Cyclomatic Complexity*)**: Maksimal skor **10 per fungsi**. Apabila melebihi, fungsi wajib direfaktorisasi dan dipecah secara hierarkis.
- **Panjang Fungsi**: Maksimal **50 Baris (LoC)** per fungsi/metod.
- **Kode Cakupan Minimal (*Code Coverage*)**: **80% Pass** untuk modul standar, dan **100% Pass** untuk Modul Transmisi Offline (*IndexedDB*).

**Tools Wajib Terintegrasi di Pipeline:**
| Kategori | Tool Standar Panenmas | Tujuan / Keluaran |
|:---|:---|:---|
| **Unit Testing** | Jest / Vitest JS | Pengujian unit isolatif komponen/algoritma |
| **API Testing** | Supertest / Newman Postman | Pengujian validasi *endpoint request/response* |
| **Coverage** | Istanbul / nyc | Memproduksi laporan persentase *Coverage* HTML |
| **Linting** | ESLint / Prettier | Konsistensi penulisan kode dan format otomatis |
| **Static Anal.** | SonarLint / TS Compiler | Deteksi bug statik, *code smell*, kecacatan alur *memory* |

## 5.0 TINJAUAN & AUDIT
- **Peer Code Review (*Pull Request*)**: Setiap dahan *Git branch* wajib dibedah minimal oleh 1 (*satu*) rekan sesama anggota (*Peer Approval*) sebelum dapat direkatkan (*Merge*) ke *Master Branch*.
- **Arsitektur Audit Berkala**: Setiap rilis mayor (v1.x), susunan model *Entity Database* ditelaah kembali bersama Manajer *Database* menyoal N-plus-1 problem.

## 6.0 MANAJEMEN DEFECT (BUG LIFECYCLE)
Setiap anomali perangkat lunak Panenmas menumpangi siklus hidup pelacakan (Tiket):
- **Siklus Hidup**: `New -> Assigned -> In Progress -> Fixed -> Verified -> Closed`
- **Tingkat Keparahan (*Severity*)**:
   - **Critical**: Aplikasi mati seketika/gagal total menyimpan log *Offline IndexedDB*.
   - **High**: Otentikasi bocor / Gagal log masuk JWT / Gagal komputasi prediksi secara telak.
   - **Medium**: Dasbor agregasi laporan tidak berimbang/galat tampilan parsial.
   - **Low**: Kekurangan elemen visual minor (Typo/Warna Ikon keliru).
   - **Enhancement**: Ide kosmetik usulan yang tiada pengaruhnya ke alur primer.

## 7.0 RISIKO KUALITAS
Penjaminan Mutu siaga menghadapi 5 skenario potensi cacat tertinggi:
1. **Kegagalan *Background Queue Sync***: Transmisi data luring tertahan selamanya di gawai petani (Kehilangan data krusial lapangan).
2. **Kecacatan Matematis Prediktor Panen**: Formulir aturan panen (*Rule-based*) mengkalkulasi tenggat waktu panen secara ngawur/ekstrem lambat (Menghancurkan reputasi bisnis *Supply Chain* pengepul).
3. **Penyusupan XSS JWT**: Kurang ketatnya restriksi HTTP-Only mengizinkan modifikasi parameter autentikasi oleh pihak ketiga (Peretasan sesi *Role* Desa vs Petani).
4. **Performa Degradasi (*Memory Leak UI*)**: Beban *Document Object Model* (*DOM*) membengkak tak terkendali seiring waktu pada ponsel RAM 2GB petani mengakibatkan kebekuan aplikasi (HP *Freeze*).
5. **Serangan TDD (*Thundering Herd*)**: Ratusan/Ribuan ponsel petani tersambung Sinyal 4G secara bersamaan sehabis subuh, lantas me-*request* pangkalan data server serempak, melahirkan kelumpuhan beban koneksi *(Connection Pool Down)*.

## 8.0 METRIK YANG DIUKUR
Guna menyajikan transparansi mutu ke tataran Manajerial Klien, SQA akan menerjemahkan kualitas dalam parameter kuantitatif:
- **Code Coverage (%)**: Rasio total sebaran baris instruksi program yang tersentuh saat iterasi *Testing* otomatis vs Total *LoC* sistem.
- **Defect Density (bug / KLOC)**: Perbandingan jumlah tiket cacat (*Bug*) yang lahir per seribu (*Kilo Lines of Code*) baris perintah program per iterasi.
- **Defect Removal Efficiency / DRE (%)**: Kapasitas tim Penjamin Kualitas mengeleminasi kutu program sebelum lepas di level Produksi Akhir.
- **Mean Time To Repair / MTTR (jam)**: Rataan jam responsif *Developer* menyembuhkan *Bug Critical* sesaat usai dideteksi.
- **Test Pass Rate (%)**: Tolok ukur fundamental kelancaran penggabungan kode *(Green Code vs Red Code)* pada setiap *Unit/E2E Test* yang berjalan.
