import { DemandPredictionService } from './demand-prediction.service';

describe('DemandPredictionService', () => {
  const service = new DemandPredictionService();

  it('calculates 0.4% total demand from venue capacity', () => {
    expect(service.calculateTotalDemand(45000)).toBe(180);
    expect(service.calculateTotalDemand(0)).toBe(180);
  });

  it('distributes S/M/L/XL cleanly matching total demand 100%', () => {
    const breakdown = service.calculateSizeBreakdown(45000, ['S', 'M', 'L', 'XL']);
    const sum = Object.values(breakdown).reduce((a, b) => a + b, 0);
    expect(sum).toBe(180);
    expect(breakdown.S).toBe(27);
    expect(breakdown.M).toBe(63);
    expect(breakdown.L).toBe(63);
    expect(breakdown.XL).toBe(27);
  });

  it('supports extra custom sizes like XS and XXL while conserving total demand sum', () => {
    const breakdown = service.calculateSizeBreakdown(50000, ['XS', 'S', 'M', 'L', 'XL', 'XXL']);
    const total = service.calculateTotalDemand(50000);
    const sum = Object.values(breakdown).reduce((a, b) => a + b, 0);
    expect(total).toBe(200);
    expect(sum).toBe(total);
    expect(breakdown.XS).toBeGreaterThan(0);
    expect(breakdown.XXL).toBeGreaterThan(0);
  });

  it('never returns negative net deficit', () => {
    expect(service.calculateNetDeficit(25, 40)).toBe(0);
    expect(service.calculateNetDeficit(25, 10)).toBe(15);
  });
});
