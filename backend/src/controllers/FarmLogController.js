/**
 * @module FarmLogController
 * @desc Controller penyambung alur napas HTTP Request mengarah ke Business Logic Layer Modul Logging.
 * @author Panenmas Agent
 * @date 2026-03-31
 * @version 1.0.1
 */

const FarmLogService = require('../services/FarmLogService');
const { createLogSchema } = require('../validations/farmLogValidation');

class FarmLogController {
  /**
   * Mengendalikan eksekusi rute penciptaan entri PWA Petani. Menjaga gerbang persisia dengan parser Zod.
   */
  static async store(req, res, next) {
    try {
      // 1. Controller / Schema Validation Level
      const parsedData = createLogSchema.parse(req.body);
      
      // FIX KEAMANAN CRITICAL: Pengamanan Token Penuh (Penghapusan bypass identifikasi / Fallback Dummy)
      const claimUserId = req.user?.id; 
      
      if (!claimUserId) {
        return res.status(401).json({ 
          status: 'error', 
          message: 'Unauthorized: Akses tak berijin alias Ditolak Mutlak' 
        });
      }
      
      // 2. Intersepsi ke Lapis Business Logic Murni Papan Bawah
      const newLog = await FarmLogService.createLog(claimUserId, parsedData);
      
      return res.status(201).json({
        status: 'success',
        message: 'Laporan tumbuh kembang Padi berhasil diekstraksi pangkalan pusat.',
        data: newLog
      });

    } catch (error) {
      if (error.name === 'ZodError') {
        return res.status(422).json({
          status: 'error',
          message: 'Anomali format borang (Validasi Form Ditolak)',
          errors: error.errors
        });
      }
      next(error);
    }
  }

  static async listMyLogs(req, res, next) {
    try {
      const logs = await FarmLogService.listMyLogs(req.user.id);
      return res.status(200).json({ status: 'success', data: logs });
    } catch(err) { next(err); }
  }

  static async deleteLog(req, res, next) {
    try {
      const { logId } = req.params;
      const prisma = require('../services/FarmLogService').prisma || new (require('@prisma/client').PrismaClient)();
      
      const log = await prisma.farmLog.findUnique({ where: { id: logId } });
      if (!log || log.userId !== req.user.id) return res.status(403).json({ message: 'Tembakan memantul: Haram menyunting catatan sawah orang lain.' });
      
      await prisma.farmLog.delete({ where: { id: logId } });
      return res.status(200).json({ status: 'success', message: 'Tinta cacat berhasil dicabut permanen dari Buku Panen.' });
    } catch(err) { next(err); }
  }
}

module.exports = FarmLogController;
