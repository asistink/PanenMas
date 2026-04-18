# STRATEGI INTEGRATION & API ENDPOINT TESTING
**Standar**: IEEE 829-1998 (Integration Extension)
**Sistem**: Panenmas
**Klien**: Lembaga Pertanian Panenmas

---

## BAGIAN 1 — STRATEGI INTEGRATION TESTING

- **Pendekatan**: **Incremental Bottom-Up**. Kami membangun rute integrasi bermula dari modul hierarki komponen paling mendasar (Lapis Komunikasi *Database*) kemudian bergerak bertahap menuju lapisan teratas (*Controller/API Routers*). Hal ini meminimalkan penggunaan kerumitan *stubbing/drivers* dan menjaminkan ketangguhan persistensi di akarnya terlebih dahulu.
- **Urutan Integrasi Modul (Dependency Graph)**:
  1. `Database Configuration Core` (Pewadahan PostgreSQL DB Pool).
  2. `Data Access Layer` (Lapisan Data Pattern: `UserRepository`, `FarmLogRepository`).
  3. `Business Logic Layer / Service Layer` (`AuthService`, `PredictionService` terintegrasi modul Repositori).
  4. `Presentation Layer HTTP` (Pengendali *Express.js Routers* beserta validasinya).

---

## BAGIAN 2 — DATABASE INTEGRATION TEST

Berikut realisasi wujud blok pengetesan interaksi pangkalan data sejati secara terkendali. Modul *in-memory* melakukan bongkar pasang (*Migrate-Truncate*) agar setiap putaran pengujian tetap isolatif dan tidak menodai kumpul (*pool*) data riil server.

```javascript
const db = require('../../src/config/db');
const UserRepository = require('../../src/repositories/UserRepository');

describe('UserRepository — Integration', () => {
  const userRepo = new UserRepository(db);

  beforeAll(async () => { 
    // Membangun skema RDBMS di lingkungan Test sebelum pengujian
    await db.migrate.latest(); 
  });

  afterEach(async () => { 
    // Membersihkan state setiap perputaran iterasi (table reset)
    await db('users').truncate(); 
  });

  afterAll(async () => { 
    // Memutus koneksi soket agar event-loop jest tuntas
    await db.destroy(); 
  });

  it('should persist and retrieve user correctly', async () => {
    // Eksekusi mutasi (Create Entity) di dalam RDBMS
    const created = await userRepo.create({ 
      username: 'budiSawah', 
      full_name: 'Budi', 
      role: 'farmer' 
    });
    
    // Verifikasi penarikan ulang dengan ID menembus kueri database sejati
    const found = await userRepo.findById(created.id);
    
    expect(found).toBeDefined();
    expect(found.full_name).toBe('Budi');
    expect(found.role).toBe('farmer');
  });
});
```

---

## BAGIAN 3 — API ENDPOINT TEST (HTTP Integration)

Ekspos RESTful dilatih menggunakan instrumen sintesis seolah ia dihit oleh permintaan aplikasi *Browser* otentik (via `supertest`). Target mengamankan rutinitas fungsionalitas primer, yaitu `Auth Login`.

```javascript
const request = require('supertest');
const app = require('../../src/app');
const db = require('../../src/config/db');
const bcrypt = require('bcrypt');

describe('POST /api/v1/auth/login', () => {

  beforeAll(async () => {
    // Seeding: Merakit identitas buatan terinkripsi penuh
    const passHash = await bcrypt.hash('secretPetani', 10);
    await db('users').insert({
      username: 'petani01@panenmas.desa',
      password_hash: passHash,
      role: 'farmer'
    });
  });

  afterAll(async () => {
    await db('users').truncate(); 
    await db.destroy();
  });

  it('200 + token with valid credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'petani01@panenmas.desa', password: 'secretPetani' })
      .expect(200); // Supertest native assertion status

    expect(res.body.status).toBe('success');
    expect(res.body.data.token).toBeDefined(); // Memastikan JWT Token ditebitkan bebas hambatan
  });

  it('401 Unauthorized with wrong password', async () => {
    await request(app)
      .post('/api/v1/auth/login')
      .send({ username: 'petani01@panenmas.desa', password: 'salah' })
      .expect(401);
  });

  it('422 Unprocessable Entity with missing fields', async () => {
    // Validasi pencegat form bodong bertindak
    await request(app)
      .post('/api/v1/auth/login')
      .send({})
      .expect(422);
  });
});
```

---

## BAGIAN 4 — SECURITY TEST DASAR (Vulnerability Scenarios)

Injeksi peretasan harus ditangkal menggunakan otomasi perlindungan saat uji integrasi dilakukan dalam perlintasan pipa CI/CD per terminal peladen.

- **SQL Injection**: 
  - *Skenario*: Petani iseng / Peretas memasukkan teks input buatan: `{"username": "admin\" OR 1=1 --"}`.
  - *Target / Lulus*: Mesin Pembungkus Entitas (ORM) menangkal leksikalnya (Sanitization Parametrized). *Server* memukul mundur membalik HTTP `401 Unauthorized`.
- **Cross-Site Scripting (XSS)**: 
  - *Skenario*: Pengguna memaksa meregister lokasi kebun (plot) dengan nama `"<script>alert(1)</script>"`.
  - *Target / Lulus*: Validasi lapis terluar *Express* terpicu karena terjangkit tag HTML terlarang. Sistem mendepak paksa dengan HTTP `422 Unprocessable Entity`.
- **Unauthorized (Broken Access Control)**: 
  - *Skenario*: Petani bernama `A` sengaja meramban menggunakan wujud Token (*Bearer Token*) miliknya pribadi di sebuah alat bantu proksi (*Postman*) demi membongkar data spesifik kepunyaan Petani `B` dari Endpoint `/api/v1/plots/Lahan_Milkan_B`.
  - *Target / Lulus*: Sistem memeriksa kecocokan properti internal `user_id` milik *Token Context* dengan kueri peladen basis data. Menolak intervensi secara konfidensial di level kontrol dengan HTTP `403 Forbidden`.
- **Rate Limiting (Brute Force Protection)**: 
  - *Skenario*: Pengebom *Server* mensimulasi perancangan rentetan serangan membabi buta 500 permintaan `POST /api/v1/log` dalam 1 detik murni dari IP target yang serupa (DDoS mikro).
  - *Target / Lulus*: Pertahanan gerbang depan API mencegat limitasi laju lalu lintas (*Rate limiter middleware*) mengembalikan HTTP `429 Too Many Requests`.
- **JWT Tampering (Manipulasi Privilese)**: 
  - *Skenario*: Kriptografer amati mencoba mengekstrak token base64 JWT sahnya dari `Role: farmer` menuju taktik interkalasi `Role: admin` lalu menjahitnya kembali ke lalu lintas *Headers*.
  - *Target / Lulus*: *Checksum* JWT *Signature* meledak seketika digerayangi *Server*. Pemalsuan diblokir oleh intervensi keamanan absolut JSON Web Token, mengembalikan restriksi HTTP `401 Unauthorized`.
