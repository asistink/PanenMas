/**
 * @module FarmLogService.test
 * @desc Perlengkapan Validasi Unit test murni berlandaskan AAA (Arrange-Act-Assert) target Modul FarmLog.
 * @author Panenmas Agent
 * @date 2026-03-31
 * @version 1.0.1
 */

const FarmLogService = require('../src/services/FarmLogService');

describe('FarmLogService - Perlindungan Komponen Unit (Refactored)', () => {
  const dummyUserId = 'budi-uuid-001';
  const happyPayload = {
    cropHeightCm: 105,
    leafColor: 'Hijau Segar',
    rainfallMm: 22,
    soilMoistureLevel: 'Lembab'
  };

  describe('Metode: createLog()', () => {
    
    it('should successfully store and return FarmLog object adhering to camelCase (Happy Path)', async () => {
      const result = await FarmLogService.createLog(dummyUserId, happyPayload);

      expect(result).toBeDefined();
      expect(result).toHaveProperty('id');
      expect(result.userId).toBe(dummyUserId);
      expect(result.cropHeightCm).toBe(105); 
      expect(result).toHaveProperty('createdAt');
    });

    it('should explicitly throw validation exception if actor ID (Petani) is maliciously omitted', async () => {
      await expect(FarmLogService.createLog(null, happyPayload))
        .rejects
        .toThrow('Unprocessable: ID Kepemilikan (User) tidak teridentifikasi pada poros keamanan.');
    });
    
  });
});
