/**
 * @module AuthController
 * @desc Pemutus Logika Hak Akses & Percetakan Rekrutmen (Pendaftaran Gawai).
 * @author Panenmas Agent
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middlewares/authMiddleware');

const prisma = new PrismaClient();

class AuthController {
  
  /**
   * Pintu Pendaftaran Petani / Pengepul Mandiri (Self-Service)
   */
  static async register(req, res, next) {
    try {
      const { phoneNumber, password, role } = req.body;
      
      const allowedRoles = ['FARMER', 'COLLECTOR'];
      if (!allowedRoles.includes(role)) {
        return res.status(422).json({ message: 'Role penugasan subjek tidak dikenal/Terlarang.' });
      }

      // Verifikasi kembaran Nomor
      const existingUser = await prisma.user.findUnique({ where: { phoneNumber } });
      if (existingUser) {
        return res.status(409).json({ message: 'Konflik Jaringan: Nomor seluler ini telah mengudara sebelumnya dalam basis Koperasi.' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      
      // Petani bebas register langsung disetujui, Pengepul wajib ditahan PENDING
      const initialStatus = role === 'FARMER' ? 'APPROVED' : 'PENDING';

      const newUser = await prisma.user.create({
        data: {
          phoneNumber,
          password: hashedPassword,
          role,
          approvalStatus: initialStatus 
        }
      });
      
      const msg = role === 'FARMER' ? 'Akun Petani Terdaftar dan Langsung Sah. Silakan Login!' : 'Permohonan Pengepul masuk antrean (PENDING). Harus disahkan Kades.';
      return res.status(201).json({ status: 'success', message: msg });
      
    } catch (err) { next(err); }
  }

  /**
   * Pintu Interogasi Akses dan Pembuatan Identitas Sidik Jari 3 Hari
   */
  static async login(req, res, next) {
    try {
      const { phoneNumber, password } = req.body;
      
      const user = await prisma.user.findUnique({ where: { phoneNumber } });
      if (!user) return res.status(401).json({ message: 'Lokus Identitas Nomor HP tidak diakui peladen.' });
      
      // Ekstraksi Tabrakan Enkripsi Bcrypt
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return res.status(401).json({ message: 'Sandi Rahasia menolak konfirmasi masuk.' });
      
      // Pemutusan Interupsi Status
      if (user.approvalStatus === 'PENDING') {
        return res.status(403).json({ message: 'Akses Merah Dijeda: Akun Anda sedang dalam antrean pengesahan Admin Instansi Desa.' });
      }
      if (user.approvalStatus === 'REJECTED') {
        return res.status(403).json({ message: 'Akses Mutlak Diblokir Kelurahan (REJECTED).' });
      }
      
      // Pembuahan JWT Berdurasi Kuat 3 Hari Aktif Penuh (72 Jam)
      const token = jwt.sign(
        { id: user.id, role: user.role, approvalStatus: user.approvalStatus }, 
        JWT_SECRET, 
        { expiresIn: '3d' }
      );
      
      return res.status(200).json({ status: 'success', token, role: user.role, phoneNumber: user.phoneNumber });
    } catch (err) { next(err); }
  }

  static async getProfile(req, res, next) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: { id: true, phoneNumber: true, role: true, fullName: true, address: true, profilePicture: true, approvalStatus: true }
      });
      if (!user) return res.status(404).json({ message: 'Identitas hancur ditelan Satelit.' });
      return res.status(200).json({ status: 'success', data: user });
    } catch(err) { next(err); }
  }

  static async updateProfile(req, res, next) {
    try {
      const { fullName, address, profilePicture } = req.body;
      const updatedUser = await prisma.user.update({
        where: { id: req.user.id },
        data: { fullName, address, profilePicture },
        select: { id: true, phoneNumber: true, fullName: true, address: true, profilePicture: true }
      });
      return res.status(200).json({ status: 'success', data: updatedUser, message: 'Identitas & Wajah PWA meresap teguh di Sistem Kades!' });
    } catch(err) { next(err); }
  }
}

module.exports = AuthController;
