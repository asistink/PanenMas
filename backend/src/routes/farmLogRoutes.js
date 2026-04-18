/**
 * @module farmLogRoutes
 * @desc Penyebar Peta URI Router Express spesifik mengakomodir muatan modul Logikal Perekam PWA Petani.
 * @author Panenmas Agent
 * @date 2026-03-31
 * @version 1.0.0
 */

const express = require('express');
const router = express.Router();
const FarmLogController = require('../controllers/FarmLogController');

// Menyempurnakan pembakuan dengan proteksi Token
const { requireRole } = require('../middlewares/authMiddleware');

// Rute pendaftaran logger baru Petani
router.post('/', requireRole(['FARMER']), FarmLogController.store);

// Riwayat Sejarah Papan PWA Petani (Histori Lahan)
router.get('/my_history', requireRole(['FARMER']), FarmLogController.listMyLogs);
router.delete('/:logId', requireRole(['FARMER']), FarmLogController.deleteLog);

module.exports = router;
