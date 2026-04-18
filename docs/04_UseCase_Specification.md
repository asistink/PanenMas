# SPESIFIKASI USE CASE
**Sistem**: Panenmas
**Klien**: Lembaga Pertanian Panenmas
**Versi**: 1.0

---

## 1. DAFTAR AKTOR
| No | Aktor | Deskripsi Peran |
|:---:|:---|:---|
| 1 | **Petani** | Pengguna utama (End User) situs lapangan yang bertugas memasukkan log pertumbuhan tanaman via aplikasi PWA di area persawahan. |
| 2 | **Admin Lembaga** | Administrator pengelola sistem terpusat, bertanggung jawab meregistrasikan pengguna dan peran, pemelihara *server*, dan master data. |
| 3 | **Pengepul / Distributor** | Pemangku kepentingan bisnis (*Supply Chain*) yang mengakses ringkasan prediksi panen gabungan untuk persiapan logistik persediaan pasar. |
| 4 | **Petugas / Perangkat Desa** | Supervisor regional yang mengawasi tren hasil prediksi komoditas di wilayah administrasinya guna pengambilan kebijakan preventif ketahanan pangan. |
| 5 | **Sistem (*Service Worker*)**| Entitas tak kasat mata (Non-Human Actor) pembawa logik penanganan transmisi data latar peramban (*Background Sync*). |

---

## 2. USE CASE DIAGRAM (Deskripsi Tekstual)
- **Petani** -> [Melakukan Login] *(Asosiasi)*
- **Petani** -> [Mengisi Log Pertanian] *(Asosiasi)*
  - [Mengisi Log Pertanian] -> [Menyimpan Log Offline / Luring] *(Extend: Jika mendeteksi hilangnya sinyal internet)*
  - [Mengisi Log Pertanian] -> [Sinkronisasi Data Latar Belakang] *(Include: Selalu disertakan sebagai pelicin transmisi saat sinyal normal atau memulih)*
- **Petani** -> [Melihat Prediksi Panen Individu] *(Asosiasi)*
- **Admin Lembaga** -> [Melakukan Login] *(Asosiasi)*
- **Admin Lembaga** -> [Manajemen Akses & Aktor] *(Asosiasi)*
- **Pengepul** -> [Melakukan Login] *(Asosiasi)*
- **Pengepul** -> [Melihat Dasbor Prediksi Panen Agregat] *(Asosiasi)*
- **Petugas Desa** -> [Melihat Dasbor Prediksi Panen Agregat] *(Asosiasi)*
- **Sistem (Service Worker)** -> [Sinkronisasi Data Latar Belakang] *(Asosiasi Eksekusi Automasi)*

---

## 3. SPESIFIKASI USE CASE DETAIL

**UC-001: Melakukan Login (Autentikasi)**
+-- **Aktor**          : Petani, Admin Lembaga, Pengepul, Petugas Desa
+-- **Deskripsi**      : Proses otentikasi aktor ke dalam sistem berdasarkan kredensial (username/password) dan pengesahan *token* identitas.
+-- **Precondition**   : Aktor memiliki konektivitas internet awal (atau token sesi lokal masih ada) dan nama akunnya telah diregistrasikan.
+-- **Basic Flow**     : 
    1. Aktor membuka halaman PWA web Panenmas.
    2. Sistem menampilkan formulir Login yang responsif.
    3. Aktor menginputkan *Username* dan *Password* miliknya.
    4. Sistem memverifikasi pasangan kredensial via *Backend Endpoint*.
    5. Sistem merespons dengan struktur perizinan (Role RBAC) dan JSON Web Token (JWT), lalu mengalihkan Aktor ke *Beranda/Dasbor* yang sesuai.
+-- **Alternative**    : Jika sesi di `localStorage` atau `cookies` mendeteksi eksistensi token autentik valid, Aktor diloncatkan seketika merujuk ke langkah (5).
+-- **Exception**      : Apabila sandi salah, Sistem memunculkan sebuah notifikasi kontras tinggi (*alert merah*) "Kredensial Tidak Valid" dan membatalkan inisiasi *login*.
+-- **Postcondition**  : Aktor legal menelusuri aplikasi dengan identitas perannya diukuhkan secara sistemik.

**UC-002: Mengisi Log Pertanian**
+-- **Aktor**          : Petani
+-- **Deskripsi**      : Aksi petani dalam menuangkan informasi indikator botani faktual (tinggi tanaman, warna daun, form cuaca/hujan secara presisi lokal, dll).
+-- **Precondition**   : Petani telah *login* (terautentikasi / UC-001) dan sebelumnya memiliki rekaman identitas "Lahan Sawah" (ID Lahan).
+-- **Basic Flow**     : 
    1. Petani menekan menu `[+] Tambah Data Parameter` di antarmuka aplikasinya.
    2. Sistem menyajikan UI dengan format *typography* besar dan tombol padat.
    3. Petani mengisi 7 metrik *input* mutlak (Tinggi tumbuhan, tipe pupuk yang ditabur bulan ini, cuaca harian, takaran irigasi/kelembapan lokal, dll) dan *Timestamp* dihidupkan (*auto*).
    4. Petani menekan tuas konfirmasi `[Kirim Catatan]`.
    5. Sistem menangkap sinyal positif, lalu menembus interaksi server RESTful.
    6. Aplikasi konfirmasi "Data Berhasil Terunggah".
+-- **Alternative**    : N/A.
+-- **Exception**      : Jika deteksi HTTP gagal dijangkau (No Net/Blank Spot), skenario ini dicegat dan dilimpahkan langsung menuju alur UC-003 (*Menyimpan Log Luring*).
+-- **Postcondition**  : Terwujud 1 pangkalan rekod berisikan log harian panen bagi petak milik sang petani.

**UC-003: Menyimpan Log Luring (Persistensi Offline)**
+-- **Aktor**          : Petani, Sistem (*Framework* Klien)
+-- **Deskripsi**      : *Fallback action (Extend)* bilamana gawai petani tidak terlindungi pita jaringan seluler ketika mengeklik transmisi UC-002.
+-- **Precondition**   : Posisi eksekusi gagal di UC-002 Langkah 5 (REST / *Network Down*).
+-- **Basic Flow**     : 
    1. Komponen *Service Worker HTTP Interceptor* menahan proses injeksi `POST` yang terkendala menuju DB Utama.
    2. Program PWA internal memutar rel pengiriman pada basis data lokal gawai (Misal: *IndexedDB* Indexed Storage API).
    3. Bundel paket entri (objek JSON Petani) diubah statusnya menjadi `Menunggu Jaringan (Queue)`.
    4. Antarmuka Petani memanipulasi kenyataan dengan pesan mulus: "Data aman. Menyimpan secara Lokal, tersinkron nanti".
+-- **Alternative**    : Pembersihan antrean manual andai *IndexedDB error*.
+-- **Exception**      : Gawai Petani 100% penuh *Storage Error (Quota Exceeded)*. Aplikasi berteriak memunculkan Alert: "Memori Handphone Terlalu Penuh!". Data urung direkam dan digugurkan paksa.
+-- **Postcondition**  : Catatan botani logikal terparkir rapat-rapat di mesin lokal tanpa menyentuh pangkalan data *Cloud*. Menanti UC-004 menjemputnya.

**UC-004: Sinkronisasi Latar Data (Background Sync)**
+-- **Aktor**          : Sistem (Service Worker API)
+-- **Deskripsi**      : Mentransformasikan kembali rentetan `Queue` (UC-003) sejenak pendeteksi Android/iOS mengenali aktifitas *"Online / LTE Up"* di latar belakang.
+-- **Precondition**   : Ada setidaknya `count > 0` dari rekam form di *queue IndexedDB*. Event API OS mendeteksi `navigator.onLine === true`.
+-- **Basic Flow**     : 
    1. Sistem Peranti memantik sebuah *event handler callback* `sync`.
    2. *Script latar (Background Service)* menderet iterasi setiap tumpukan paket JSON di dalam *queue*.
    3. *Script* meletupkan tembakan sinkron API (HTTP PUT/POST) kembali seraya pengguna/petani barangkali sedang menutup peramban di kantong celana.
    4. DB *Server Utama* merespons Status 2xx yang mengakibatkan pengikisan logikal rekod lokal (*Clean-up* antrean).
+-- **Alternative**    : Sinkronisasi manual oleh Petani lewat tombol paksa (Force Sync) jika event pendeteksi otomatis OS mengalami macet (Lag).
+-- **Exception**      : Saat tembakan latar dieksekusi, *JWT Token* Petani ternyata usang/kedaluwarsa (401 Unauthorized API Hit). *Queue* dibiarkan, namun Petani dipaksa *Relogin* (UC-001) terlebih dahulu saat kelak ia membuka Aplikasi.
+-- **Postcondition**  : Data usang lokal dipindahkan persisten menjadi memori tersentralisasi di *database* relasional sentral.

**UC-005: Pemrosesan Prediksi Panen Hybrid & Dasbor Agregat**
+-- **Aktor**          : Sistem (Komputasi Peladen), Pengepul, Petugas Desa
+-- **Deskripsi**      : Inti fungsional *Server* yang mengejawantahkan deret pengumpulan riwayat log (UC-004 murni) diolah paksa menjadi sebuah prakiraan matematis tonase beras logistik desa.
+-- **Precondition**   : Tabel pelaporan di *Database* padat dengan runutan log siklus harian komoditas gabah hingga minimal batas minimal toleran *hybrid matrix*. Aktor login dengan pangkat Pengepul atau Perangkat Desa.
+-- **Basic Flow**     : 
    1. Aktor masuk kepada URL *entry/dashboard*.
    2. Modul antarmuka meminta *Server Controller* membuat proyektil matematis.
    3. Peladen melaksanakan prosedur perbandingan pakem (Agro-Mathematics Rule-based) dicampur (*weighted*) dengan faktor *loss* atas anomali iklim komparatif tahun lalu (Machine Learning Pipeline Module).
    4. Server meresolusikan balasan kompilasi Analitik JSON *Payload*.
    5. UI Aplikasi mengkonversi *Payload* tersebut ke rupa *Bar Charts*, visual interaktif, juga kalender Estimasi Potong Padi.
+-- **Alternative**    : Aktor mengunduh ekspor kalkulator mentahnya via berkas `.CSV/Excel` untuk direkapitulasi terpisah.
+-- **Exception**      : Data latih di suatu daerah nihil karena absennya log Petani. UI Server merespons elegan dengan tampilan *"Grafik Tak Dapat Ditarik, Kekurangan Sumber Data Input!"*.
+-- **Postcondition**  : Rambu navigasi panen agrikultur perdesaan terhidangkan ke meja birokrasi dan penyalur pasar dengan presisi tinggi.

---

## 4. TRACEABILITY MATRIX

Tabel pelacakan relasi vertikal memastikan bahwa rumusan *Software* di Kebutuhan Fungsional SRS tertanggulangi/memiliki rekam implementasi visual fungsionalitas dalam format Use Case.

| ID SR / FR (Dari Dokumen SRS) | Deskripsi Fungsional Ekstrak | Berkorelasi Menuju Use Case (UC) |
|:---|:---|:---:|
| **FR-001** | *Multi-Role Access* / Sesi Lintas Peran Terjamin. | **UC-001** |
| **FR-002** | Pengadaan 7 Komponen Entri Log Manual oleh Petani. | **UC-002** |
| **FR-003** | Rutinitas Lokalisasi *Offline Persistence* bagi aplikasi. | **UC-003** |
| **FR-004** | Tindakan Sinkron Queue ke Backend (Saat Transisi Sinyal). | **UC-004** |
| **FR-005** | Ekskavasi Prediktif dengan Mesin Komputator Hibrida. | **UC-005** |
| **FR-006** | Paparan Agregat Dasbor (Admin / Distributor / Aparatur). | **UC-005** |

*(Dokumen Spesifikasi Use Case ini menjadi cetak biru fundamental relasional bisnis perangkat lunak 'Panenmas' guna melaju secara matang menuju komposit baris pemograman.)*
