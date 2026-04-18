/**
 * @module FarmLogService
 * @desc Layanan Logika Bisnis (Business Logic Layer) mengatur pembuahan data siklus panen ke ORM Database. Berinteraksi terisolasi dari bingkai HTTP.
 * @author Panenmas Agent
 * @date 2026-03-31
 * @version 1.0.1
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

class FarmLogService {
  static async createLog(userId, logData) {
    if (!userId) throw new Error('Unprocessable: ID Kepemilikan (User) tertolak.');

    try {
      const record = await prisma.farmLog.create({
        data: {
          userId,
          cropHeightCm: logData.cropHeightCm,
          leafColor: logData.leafColor,
          rainfallIntensity: logData.rainfallIntensity,
          soilMoistureLevel: logData.soilMoistureLevel,
          logDate: logData.logDate ? new Date(logData.logDate) : new Date(),
          landPlotId: logData.landPlotId || null
        }
      });
      return record;
    } catch (dbError) {
      throw new Error(`Korupsi Lapis Database: Kegagalan Injeksi Prisma - ${dbError.message}`);
    }
  }

  static async listMyLogs(userId) {
    if (!userId) throw new Error('Akses terlarang. Petani hantu.');
    try {
      const logs = await prisma.farmLog.findMany({
        where: { userId },
        include: { landPlot: { select: { plotName: true } } },
        orderBy: { logDate: 'desc' }
      });
      return logs;
    } catch(err) { throw err; }
  }
}

module.exports = FarmLogService;
