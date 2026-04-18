/**
 * @module ExportController
 * @desc Pabrik Pengepres Berkas Biner (Konverter Koleksi Database ke Koma-Pemisah CSV AI Dataset)
 * @author Panenmas Agent
 */
const { PrismaClient } = require('@prisma/client');
const { Parser } = require('json2csv');

const prisma = new PrismaClient();

class ExportController {
  /**
   * Mengakumulasi Log Utuh Sepanjang Sejarah Koperasi Desa Menjadi Spreadsheet Ringan.
   */
  static async exportLogs(req, res, next) {
    try {
      // Tarikan Gravitasi Kolektif ke Database Relasional
      const logs = await prisma.farmLog.findMany({
        include: {
          user: { select: { phoneNumber: true } },
          landPlot: { select: { plotName: true } }
        },
        orderBy: { logDate: 'desc' }
      });

      if (logs.length === 0) {
         return res.status(404).json({ message: 'Lumbung hampa absolut, ketiadaan matriks terekam sejauh ini.' });
      }

      // Pemipihan Skala Objek JSON agar ramah Excel Kolom Lurus
      const flatData = logs.map(log => ({
        ID_Rekap_Pusat: log.id,
        Tinggi_Padi_cm: log.cropHeightCm,
        Curah_Hujan_mm: log.rainfallMm,
        Warna_Pucuk_Daun: log.leafColor,
        Kelembaban_Tanah: log.soilMoistureLevel,
        Kalender_Pencatatan: log.logDate.toISOString(),
        Kepemilikan_HP: log.user.phoneNumber,
        Label_Blok_Sawah: log.landPlot ? log.landPlot.plotName : 'Blok Pematang Umum (Unassigned)'
      }));

      // Serut String CSV
      const json2csvParser = new Parser();
      const basisBinerCsv = json2csvParser.parse(flatData);

      // Mutasi Header Respons Terminal menuju Unduhan Berkas Eksekutor
      res.header('Content-Type', 'text/csv');
      res.attachment(`Lumbung_Data_Panenmas_${new Date().toISOString().split('T')[0]}.csv`);
      return res.status(200).send(basisBinerCsv);

    } catch (err) { next(err); }
  }
}

module.exports = ExportController;
