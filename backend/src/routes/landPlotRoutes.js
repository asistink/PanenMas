const express = require('express');
const router = express.Router();
const LandPlotController = require('../controllers/LandPlotController');
const { verifyJWT, requireRole } = require('../middlewares/authMiddleware');

// Benteng Mutlak (Harus berkalung Token JWT Semua Aktor)
router.use(verifyJWT);

// Kuasa Masyarakat Bawah
router.post('/', requireRole(['FARMER']), LandPlotController.registerPlot);

// Kuasa Netral Lintas-Peran
router.get('/', LandPlotController.listPlots);

// Pintu Murni Petani (Membakar Lahan & Tarik Prediksi Heuristik)
router.patch('/:landPlotId/request_delete', requireRole(['FARMER']), LandPlotController.requestPlotDeletion);
router.get('/:landPlotId/prediction', requireRole(['FARMER']), LandPlotController.getPrediction);

// Kuasa Palu Hakim Eksekutif (Bapak Desa / Admin)
router.patch('/:landPlotId/status', requireRole(['ADMIN']), LandPlotController.updatePlotStatus);
router.get('/users/pending', requireRole(['ADMIN']), LandPlotController.listPendingUsers);
router.get('/users/all', requireRole(['ADMIN']), LandPlotController.listAllUsers);
router.patch('/users/:targetUserId/status', requireRole(['ADMIN']), LandPlotController.updateUserStatus); // Pengangkut logikal Validasi Pemilik Akun/Orang
router.delete('/users/:targetUserId', requireRole(['ADMIN']), LandPlotController.deleteUser); // Pemusnahan Kependudukan

module.exports = router;
