/**
 * @module authMiddleware
 * @desc Pelindung Rute Eksekutif (Mesin Verifikasi Dekripsi JWT & *Role Checker*)
 * @author Panenmas Agent
 */
const jwt = require('jsonwebtoken');

// Sandi kunci enkripsi. Peringatan: Harus dipindah ke `.env` pada lingkungan produksi sejati
const JWT_SECRET = process.env.JWT_SECRET || 'panenmas-kunci-rahasia-3-hari-penguasa';

const verifyJWT = (req, res, next) => {
  // Ekstraksi format 'Bearer <token>'
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ status: 'error', message: 'Unauthorized: Sandi Token Absen Secara Mutlak' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // Menumpangkan objek { id, role, approvalStatus }
    
    // Perisai ganda: memastikan walau JWT sah 3 hari, user tidak ditangguhkan
    if (decoded.approvalStatus !== 'APPROVED') {
      return res.status(403).json({ status: 'error', message: 'Forbidden: Verifikasi Desa Belum Lunas (PENDING)' });
    }
    
    next();
  } catch (error) {
    return res.status(401).json({ status: 'error', message: 'Unauthorized: Kuasa Token Melampaui Batas Kedaluwarsa/Palsu' });
  }
};

const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ status: 'error', message: `Forbidden: Benturan Tingkat Kasta. Akses hanya untuk ${allowedRoles.join('/')}` });
    }
    next();
  };
};

module.exports = { verifyJWT, requireRole, JWT_SECRET };
