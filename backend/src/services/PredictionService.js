class PredictionService {
  constructor(dbRepository) {
    this.dbRepository = dbRepository;
  }

  async calculateHarvest(cycleId) {
    // Boundary & Edge Case handling
    if (!cycleId) {
      throw new Error("Invalid Input: cycleId cannot be null or empty");
    }
    
    if (typeof cycleId !== 'string') {
      throw new Error("Invalid Input: cycleId must be a string");
    }

    if (cycleId.length > 50) {
      throw new Error("Edge Case: cycleId is too long");
    }

    try {
      // Mocked external DB call
      const logs = await this.dbRepository.getLogsByCycleId(cycleId);
      
      if (!logs || logs.length === 0) {
         return { status: 'failed', message: 'No logs found for this cycle', predicted_date: null };
      }

      // Edge case: Check duplicates based on log_date
      const uniqueDates = new Set(logs.map(l => l.log_date));
      if (uniqueDates.size !== logs.length) {
         return { status: 'error', message: 'Duplicate logs detected in cycle' };
      }

      // Happy path processing
      const totalHeight = logs.reduce((sum, log) => sum + log.crop_height_cm, 0);
      const avgHeight = totalHeight / logs.length;
      
      let daysToHarvest = avgHeight > 100 ? 10 : 30;
      
      return {
        status: 'success',
        predicted_yield_kg: avgHeight * 10,
        days_to_harvest: daysToHarvest
      };

    } catch (error) {
      // Error handling
      throw new Error(`Database Error: ${error.message}`);
    }
  }
}

module.exports = PredictionService;
