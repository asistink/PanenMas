/**
 * @module LandPlotController
 * @desc Pusat kendali pengajuan batas sawah (Petani) dan Validasi Administrasi Wilayah (Kepala Desa).
 * Mengintegrasikan pula fitur pendukung Validasi Akun Petani Baru oleh Admin.
 */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class LandPlotController {
  
  /** Mengajukan Kavling Lahan Murni (Bebas diakses Petani Terotorisasi) */
  static async registerPlot(req, res, next) {
    try {
      const { plotName, hectares } = req.body;
      const userId = req.user.id; 

      if (!plotName || !hectares) {
         return res.status(400).json({ message: 'Gagal merakit blok: Nama Plot dan Luas Hektar absen.' });
      }

      const newPlot = await prisma.landPlot.create({
        data: {
          plotName,
          hectares: parseFloat(hectares),
          userId,
          approvalStatus: 'PENDING'
        }
      });

      return res.status(201).json({ status: 'success', data: newPlot, message: 'Lahan terdaftar di balai desa (Berkas PENDING).' });
    } catch (err) { next(err); }
  }

  /** Mata Peninjau: Petani menyaring kaplingnya sendiri, Admin/Pengepul meneropong semuanya */
  static async listPlots(req, res, next) {
    try {
      const { role, id } = req.user;
      let queryCriteria = {};
      
      if (role === 'FARMER') { queryCriteria = { userId: id }; }

      const plots = await prisma.landPlot.findMany({
        where: queryCriteria,
        include: { user: { select: { phoneNumber: true, approvalStatus: true } } },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json({ status: 'success', data: plots });
    } catch(err) { next(err); }
  }

  /** Hak Prerogatif Pimpinan Desa menahan laju sawah fiktif */
  static async requestPlotDeletion(req, res, next) {
    try {
      const { landPlotId } = req.params;
      // Tandai Sawah menjadi Tahanan Ekstrem (DELETE_PENDING)
      const updatedPlot = await prisma.landPlot.update({
        where: { id: landPlotId },
        data: { approvalStatus: 'DELETE_PENDING' }
      });
      return res.status(200).json({ status: 'success', message: 'Surat merah permohonan bakar lahan mengudara ke Meja Kades.' });
    } catch(err) { next(err); }
  }

  static async getPrediction(req, res, next) {
    try {
      const { landPlotId } = req.params;
      const plot = await prisma.landPlot.findUnique({ where: { id: landPlotId }, include: { farmLogs: true } });
      if (!plot) return res.status(404).json({status:'error',message:'Persil Sawah hilang di satelit awan.'});
      
      // Algoritma Heuristik (Tarik Base Yield AI)
      const logs = plot.farmLogs;
      if (logs.length === 0) return res.status(400).json({status:'error',message:'AI Buntu. Pukat membutuhkan cipratan Log!'});
      
      const harvestDate = new Date(plot.createdAt);
      harvestDate.setDate(harvestDate.getDate() + 120); // ETA 120 Hari Tetapan Statis Anda

      let yieldModifier = 1.0;
      let totalRains = { badai: 0 };
      logs.forEach(lg => {
         if (lg.leafColor === 'Kering') yieldModifier -= 0.05;
         if (lg.leafColor === 'Hijau Segar') yieldModifier += 0.02;
         if (lg.rainfallIntensity === 'Badai') totalRains.badai += 1;
      });
      
      if (totalRains.badai > 1) yieldModifier -= 0.15; // Hukuman Alam: Badai keras (-15%)
      
      // FASE 5: Evolusi Prediksi AI (Height & Color ETA Adjustment)
      let daysToHarvest = 120;
      const lastLog = logs.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
      if (lastLog.cropHeightCm >= 100 && (lastLog.leafColor === 'Kuning' || lastLog.leafColor === 'Hijau Kekuningan')) {
         daysToHarvest = 15;
         yieldModifier += 0.10; // Bonus Panen Raya Sehat
      } else if (lastLog.cropHeightCm >= 80) {
         daysToHarvest = 45;
      }
      harvestDate.setTime(new Date(plot.createdAt).getTime()); // reset ke asal mula
      harvestDate.setDate(harvestDate.getDate() + daysToHarvest);
      
      // 5.2 Ton Per Hektar + Modifier Perawatan (AI Base)
      const yieldPredictionObj = Math.max((plot.hectares * 5.2 * yieldModifier).toFixed(2), 0.1);
      
      return res.status(200).json({
        status: 'success',
        data: {
          predictedHarvestDate: harvestDate.toISOString(),
          predictedYieldTonnes: yieldPredictionObj
        }
      });
    } catch(err) { next(err); }
  }

  static async updatePlotStatus(req, res, next) {
    try {
      const { landPlotId } = req.params;
      const { approvalStatus } = req.body; 

      if (!['APPROVED', 'REJECTED', 'DELETED_MURNI', 'DELETE_PENDING'].includes(approvalStatus)) return res.status(400).json({ message: 'Input status diluar nalar birokrasi.' });

      if (approvalStatus === 'DELETED_MURNI') {
         // Eksekusi Pemusnahan Radikal (Cascade manual farm logs lalu land plot)
         await prisma.farmLog.deleteMany({ where: { landPlotId } });
         await prisma.landPlot.delete({ where: { id: landPlotId } });
         return res.status(200).json({ status: 'success', message: 'Sawah berhasil dimusnahkan secara permanen.' });
      }

      const exactPlot = await prisma.landPlot.findUnique({ where: { id: landPlotId }});
      if (!exactPlot) return res.status(404).json({ message: 'Bidikan Sawah (ID) meleset/Nihil.' });

      const updated = await prisma.landPlot.update({
        where: { id: landPlotId },
        data: { approvalStatus }
      });

      return res.status(200).json({ status: 'success', data: updated, message: `Validitas Lahan Sawah resmi [${approvalStatus}]` });
    } catch(err) { next(err); }
  }

  /** List Laporan Permohonan Akun Pengepul (maupun elemen sisa) yang Menunggu Pengesahan */
  static async listAllUsers(req, res, next) {
    try {
      const users = await prisma.user.findMany({
        select: { id: true, phoneNumber: true, role: true, approvalStatus: true, fullName: true, address: true }
      });
      return res.status(200).json({ status: 'success', data: users });
    } catch(err) { next(err); }
  }

  static async listPendingUsers(req, res, next) {
    try {
      const pendingUsers = await prisma.user.findMany({
        where: { approvalStatus: 'PENDING' },
        select: { id: true, phoneNumber: true, role: true, approvalStatus: true, createdAt: true },
        orderBy: { createdAt: 'desc' }
      });
      return res.status(200).json({ status: 'success', data: pendingUsers });
    } catch (err) { next(err); }
  }

  /** Validasi Kependudukan Pemegang Identitas Luring (Suntikan Status Approved) */
  static async updateUserStatus(req, res, next) {
     try {
       const { targetUserId } = req.params;
       const { approvalStatus } = req.body; 

       if (!['APPROVED', 'REJECTED'].includes(approvalStatus)) return res.status(400).json({ message: 'Amanat administrasi melenceng.' });

       const updatedUser = await prisma.user.update({
         where: { id: targetUserId },
         data: { approvalStatus },
         select: { id: true, phoneNumber: true, role: true, approvalStatus: true } 
       });

       return res.status(200).json({ status: 'success', data: updatedUser, message: `Kuasa Pelaporan Pemilik Akun tersebut resmi: [${approvalStatus}]` });
     } catch(err) { next(err); }
  }

  /** Kades Berkuasa Membumihanguskan Akun Petani / Pengepul Pemberontak */
  static async deleteUser(req, res, next) {
    try {
      const { targetUserId } = req.params;
      // Eksekusi Rantai Genosida Basis Data
      await prisma.farmLog.deleteMany({ where: { userId: targetUserId }});
      await prisma.landPlot.deleteMany({ where: { userId: targetUserId }});
      await prisma.user.delete({ where: { id: targetUserId }});
      return res.status(200).json({ status: 'success', message: 'Hantu Kependudukan sukses dihapus permanen dari memori sistem.' });
    } catch(err) { next(err); }
  }
}

module.exports = LandPlotController;
