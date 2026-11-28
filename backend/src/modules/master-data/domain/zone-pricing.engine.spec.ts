import { computeZoneDynamicPrice } from './zone-pricing.engine';

describe('computeZoneDynamicPrice', () => {
  it('computes base price + zone extra without discount under 10 units', () => {
    const res = computeZoneDynamicPrice({
      cutBasePrice: 69,
      zoneExtraPrice: 22,
      quantity: 3,
    });
    expect(res.discountPercent).toBe(0);
    expect(res.unitPrice).toBe(91);
    expect(res.totalPrice).toBe(273);
  });

  it('applies 10% volume discount for 10..24 units and 15% for 25+ units', () => {
    const tier10 = computeZoneDynamicPrice({ cutBasePrice: 55, zoneExtraPrice: 15, quantity: 10 });
    expect(tier10.discountPercent).toBe(10);
    expect(tier10.unitPrice).toBe(63);

    const tier25 = computeZoneDynamicPrice({ cutBasePrice: 60, zoneExtraPrice: 20, quantity: 25 });
    expect(tier25.discountPercent).toBe(15);
    expect(tier25.unitPrice).toBe(68);
  });
});
