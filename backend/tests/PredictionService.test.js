const PredictionService = require('../src/services/PredictionService');
const FarmLogFactory = require('./factories/FarmLogFactory');

describe('PredictionService', () => {
  let mockRepository;
  let service;

  beforeEach(() => {
    // ARRANGE Dasar: Mock object sebagai stub Dependency Injection DB.
    mockRepository = {
      getLogsByCycleId: jest.fn()
    };
    service = new PredictionService(mockRepository);
  });

  describe('calculateHarvest()', () => {
    
    // 1. [OK] Happy path — input valid, output sesuai harapan
    it('should return success and calculated prediction when logs are valid (Happy path)', async () => {
      // ARRANGE
      const dummyLogs = FarmLogFactory.createMultipleLogs(3); 
      mockRepository.getLogsByCycleId.mockResolvedValue(dummyLogs);

      // ACT
      const result = await service.calculateHarvest("cycle-1");

      // ASSERT
      expect(result).toMatchObject({ status: 'success' });
      expect(result.days_to_harvest).toBeDefined();
      expect(mockRepository.getLogsByCycleId).toHaveBeenCalledWith("cycle-1"); // Spy verification
    });

    // 2. [OK] Boundary values — nilai batas (null, string kosong)
    it('should throw ValidationError when cycleId is null or empty string (Boundary values)', async () => {
       await expect(service.calculateHarvest(null)).rejects.toThrow('Invalid Input: cycleId cannot be null or empty');
       await expect(service.calculateHarvest("")).rejects.toThrow('Invalid Input: cycleId cannot be null or empty');
    });

    // 3. [OK] Invalid input — tipe data salah, format salah
    it('should throw Error when cycleId is not a string type (Invalid parameter)', async () => {
       await expect(service.calculateHarvest(12345)).rejects.toThrow('Invalid Input: cycleId must be a string');
       await expect(service.calculateHarvest({ id: 1 })).rejects.toThrow('Invalid Input: cycleId must be a string');
    });

    // 4. [OK] Edge case — duplikat & data karakter khusus yang terlalu panjang
    it('should throw Error when cycleId array character gets too long', async () => {
       const extremeId = "z".repeat(51);
       await expect(service.calculateHarvest(extremeId)).rejects.toThrow('Edge Case: cycleId is too long');
    });

    it('should return error classification when duplicate historical dates exist', async () => {
       const duplicateLogs = [
         FarmLogFactory.createValidLog({ log_date: '2026-03-31T00:00:00Z' }),
         FarmLogFactory.createValidLog({ log_date: '2026-03-31T00:00:00Z' }) // duplicated constraint
       ];
       mockRepository.getLogsByCycleId.mockResolvedValue(duplicateLogs);
       
       const result = await service.calculateHarvest("cycle-1");
       expect(result).toMatchObject({ status: 'error', message: 'Duplicate logs detected in cycle' });
    });

    // 5. [OK] Error handling — simulasi gagal DB / Empty State DB
    it('should throw Database connection error wrapping when DB fails', async () => {
       // Mock rejection (stubbing side effect)
       mockRepository.getLogsByCycleId.mockRejectedValue(new Error('Connection Timeout Pool Full'));

       await expect(service.calculateHarvest("cycle-1"))
         .rejects.toThrow('Database Error: Connection Timeout Pool Full');
    });

    it('should gracefully return failed message when empty array passed from DB', async () => {
       mockRepository.getLogsByCycleId.mockResolvedValue([]);
       
       const result = await service.calculateHarvest("cycle-1");
       expect(result).toMatchObject({ status: 'failed', message: 'No logs found for this cycle' });
    });

  });
});
