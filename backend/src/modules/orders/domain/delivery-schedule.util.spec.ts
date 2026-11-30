import {
  computeEstimatedDeliveryAt,
  formatLimaDate,
  resolveOrderReadyAt,
} from './delivery-schedule.util';

describe('delivery-schedule.util', () => {
  it('resolves readyAt directly when present and adds exactly 2 days in Lima timezone', () => {
    // 2026-11-29 23:53 America/Lima is 2026-11-30 04:53Z
    const readyAt = new Date('2026-11-30T04:53:00.000Z');
    const resolved = resolveOrderReadyAt({ status: 'READY', readyAt });
    const estimated = computeEstimatedDeliveryAt(resolved);

    expect(formatLimaDate(resolved)).toBe('29/11/2026');
    expect(formatLimaDate(estimated)).toBe('01/12/2026');
  });

  it('falls back to updatedAt for legacy READY orders without readyAt', () => {
    const updatedAt = new Date('2026-11-28T16:00:00.000Z');
    const resolved = resolveOrderReadyAt({ status: 'READY', readyAt: null, updatedAt });
    expect(formatLimaDate(resolved)).toBe('28/11/2026');
    expect(formatLimaDate(computeEstimatedDeliveryAt(resolved))).toBe('30/11/2026');
  });

  it('returns null before order reaches READY or COMPLETED', () => {
    expect(
      resolveOrderReadyAt({ status: 'IN_CUTTING', readyAt: null, updatedAt: new Date() }),
    ).toBeNull();
  });
});
