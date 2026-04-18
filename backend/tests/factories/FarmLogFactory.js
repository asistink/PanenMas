class FarmLogFactory {
  static createValidLog(overrides = {}) {
    return {
      id: "abc-123",
      cycle_id: "cycle-1",
      crop_height_cm: 80,
      leaf_color: "Hijau",
      rainfall_mm: 12.5,
      log_date: "2026-03-31T00:00:00Z",
      ...overrides
    };
  }

  static createMultipleLogs(count) {
    const logs = [];
    for(let i=0; i<count; i++) {
       logs.push(this.createValidLog({ 
         id: `id-${i}`, 
         log_date: `2026-03-${i+1}T00:00:00Z`, 
         crop_height_cm: 80 + i * 5 
       }));
    }
    return logs;
  }
}
module.exports = FarmLogFactory;
