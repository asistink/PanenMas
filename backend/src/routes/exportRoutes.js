const express = require('express');
const router = express.Router();
const ExportController = require('../controllers/ExportController');
const { verifyJWT, requireRole } = require('../middlewares/authMiddleware');

// Akses Unduhan Lumbung CSV ini ekslusif mengamanatkan tingkat Admin & Pengepul Kuasa Tinggi
router.get('/csv', verifyJWT, requireRole(['ADMIN', 'COLLECTOR']), ExportController.exportLogs);

module.exports = router;
