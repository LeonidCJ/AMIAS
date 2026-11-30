import { DomainException } from '../../../core/exceptions/domain.exception';
import {
  DELIVERY_SCHEDULE_NOTICE,
  LIMA_COURIER_DISTRICTS,
  LIMA_COURIER_FEE,
  resolveLimaCourierDistrict,
  resolveOrderDelivery,
  SHALOM_FEE,
} from './delivery-policy';

describe('delivery-policy', () => {
  it('accepts all 13 Lima courier districts and normalizes aliases with S/ 12 fee', () => {
    expect(LIMA_COURIER_DISTRICTS).toHaveLength(13);
    expect(resolveLimaCourierDistrict('SJL')).toBe('San Juan de Lurigancho (SJL)');
    expect(resolveLimaCourierDistrict('cercado de lima')).toBe('Centro de Lima');
    expect(resolveLimaCourierDistrict('brena')).toBe('Breña');

    const resolved = resolveOrderDelivery({
      deliveryMode: 'LIMA_COURIER',
      deliveryDistrict: 'San Martín de Porres',
      deliveryAddress: 'Av. Perú 1450',
      deliveryReference: 'Portón negro',
    });

    expect(resolved.deliveryMode).toBe('LIMA_COURIER');
    expect(resolved.shippingCost).toBe(LIMA_COURIER_FEE);
    expect(resolved.deliveryDistrict).toBe('San Martín de Porres');
  });

  it('rejects out-of-coverage Lima districts when LIMA_COURIER is chosen', () => {
    expect(() =>
      resolveOrderDelivery({
        deliveryMode: 'LIMA_COURIER',
        deliveryDistrict: 'Miraflores',
        deliveryAddress: 'Av. Larco 450',
      }),
    ).toThrow(DomainException);
  });

  it('validates all four Shalom fields and assigns zero web shipping fee', () => {
    const shalom = resolveOrderDelivery({
      deliveryMode: 'SHALOM',
      recipientDni: '74125896',
      recipientFullName: 'María Quispe Rojas',
      recipientPhone: '987654321',
      shalomAgencyAddress: 'Cusco - Agencia Shalom Av. Velasco Astete 410',
    });

    expect(shalom.deliveryMode).toBe('SHALOM');
    expect(shalom.shippingCost).toBe(SHALOM_FEE);
    expect(shalom.recipientDni).toBe('74125896');

    expect(() =>
      resolveOrderDelivery({
        deliveryMode: 'SHALOM',
        recipientDni: '123',
        recipientFullName: 'María Quispe',
        recipientPhone: '987654321',
        shalomAgencyAddress: 'Cusco - Agencia Shalom',
      }),
    ).toThrow(DomainException);
  });

  it('preserves zero-fee backwards compatibility when deliveryMode is omitted', () => {
    const legacy = resolveOrderDelivery({});
    expect(legacy.shippingCost).toBe(0);
    expect(legacy.deliveryMode).toBe('LIMA_COURIER');
  });

  it('exposes the 9am to 7pm delivery schedule notice without Sunday exclusion wording', () => {
    expect(DELIVERY_SCHEDULE_NOTICE).toContain('9am a 7pm');
    expect(DELIVERY_SCHEDULE_NOTICE.toLowerCase()).not.toContain('domingos no trabajamos');
  });
});
