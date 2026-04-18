/**
 * @module farmLogValidation
 * @desc Skema jembatan validasi input pengguna dari HTTP body menggunakan algoritma parser modern Zod. Mencegah limbah masuk ke Service.
 * @author Panenmas Agent
 * @date 2026-03-31
 * @version 1.0.1
 */

const { z } = require('zod');

// Validasi Lapis Controller (Controller Level Validation) - Menggunakan aturan camelCase mutlak
const createLogSchema = z.object({
  cropHeightCm: z.number().min(0, "Tinggi tidak bisa negatif murni logika alam"),
  leafColor: z.enum(["Hijau Segar", "Hijau Kekuningan", "Kuning", "Kering"], {
    errorMap: () => ({ message: "Status warna daun menyimpang rentang ilmiah" })
  }),
  rainfallIntensity: z.enum(["Ringan", "Sedang", "Deras", "Badai"], {
    errorMap: () => ({ message: "Curah hujan wajib beraliran tekstual (Ringan, Sedang, Deras, Badai)" })
  }),
  soilMoistureLevel: z.enum(["Kering", "Lembab", "Basah"], {
    errorMap: () => ({ message: "Tekstur resapan tanah wajib dari opsi droplist murni" })
  }),
  logDate: z.string().datetime({ message: "Format kalender wajib berstandar internasional ISO 8601" }).optional(),
  landPlotId: z.string().uuid({ message: "ID Sawah Format UUID Murni" }).optional()
});

module.exports = {
  createLogSchema
};
