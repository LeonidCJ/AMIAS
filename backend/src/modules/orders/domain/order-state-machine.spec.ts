import { DomainException } from '../../../core/exceptions/domain.exception';
import { OrderStateMachine } from './order-state-machine';
import { OrderStatus } from './order.entity';

describe('OrderStateMachine', () => {
  it('allows valid workshop lifecycle from PENDING_PAYMENT to COMPLETED', () => {
    expect(() =>
      OrderStateMachine.validateTransition(OrderStatus.PENDING_PAYMENT, OrderStatus.CONFIRMED),
    ).not.toThrow();
    expect(() =>
      OrderStateMachine.validateTransition(OrderStatus.CONFIRMED, OrderStatus.IN_CUTTING),
    ).not.toThrow();
    expect(() =>
      OrderStateMachine.validateTransition(OrderStatus.IN_CUTTING, OrderStatus.DTF_PRINTING),
    ).not.toThrow();
    expect(() =>
      OrderStateMachine.validateTransition(OrderStatus.DTF_PRINTING, OrderStatus.READY),
    ).not.toThrow();
    expect(() =>
      OrderStateMachine.validateTransition(OrderStatus.READY, OrderStatus.COMPLETED),
    ).not.toThrow();
  });

  it('blocks cancellation or backward transitions once in cutting', () => {
    expect(() =>
      OrderStateMachine.validateTransition(OrderStatus.IN_CUTTING, OrderStatus.CANCELLED, '#ORD-1'),
    ).toThrow(DomainException);
    expect(() =>
      OrderStateMachine.validateTransition(OrderStatus.IN_CUTTING, OrderStatus.CONFIRMED),
    ).toThrow(DomainException);
  });

  it('rejects skipping stages on DTF orders but allows CONFIRMED -> READY for direct catalog', () => {
    expect(() =>
      OrderStateMachine.validateTransition(OrderStatus.CONFIRMED, OrderStatus.READY),
    ).toThrow(DomainException);
    expect(() =>
      OrderStateMachine.validateTransition(
        OrderStatus.CONFIRMED,
        OrderStatus.READY,
        '#ORD-CATALOG',
        { isCatalogDirect: true },
      ),
    ).not.toThrow();
  });
});
