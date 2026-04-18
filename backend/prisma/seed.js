/**
 * @module runSeeder
 * @desc Penitikawal Pangkalan Data Sistem (*Database Seeding*)
 * @author Panenmas Agent
 * Menancapkan mutlak identitas tunggal Administrator Desa pertama tanpa memecah jalur Pendaftaran Terbuka.
 */

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Menabur benih kekuasaan akar peladen (Administrator Sistem)...');
  
  const rawPassword = 'sandi_kades_2026';
  const hashedPassword = await bcrypt.hash(rawPassword, 10);

  // Menciptakan sesosok Dewa Admin Murni (Kepala Desa) menggunakan pola Upsert
  const adminAccount = await prisma.user.upsert({
    where: { phoneNumber: '0000000000' },
    update: {},
    create: {
      phoneNumber: '0000000000',
      password: hashedPassword,
      role: 'ADMIN',
      approvalStatus: 'APPROVED' // Bebas dari rantai birokrasi, sah selamanya
    },
  });

  console.log(`[SUKSES] Cikal-bakal Admin Tertinggi mendarat ke DB: ID -> ${adminAccount.id} | Nomor Akses -> ${adminAccount.phoneNumber}`);
}

main()
  .catch((e) => {
    console.error('Bencana Tanam Benih:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
