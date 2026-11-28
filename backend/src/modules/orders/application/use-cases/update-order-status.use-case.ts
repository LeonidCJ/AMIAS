import { Inject, Injectable } from '@nestjs/common';
import { ORDER_REPOSITORY, OrderRepository } from '../../domain/order.repository';
import { OrderStatus } from '../../domain/order.entity';

@Injectable()
export class UpdateOrderStatusUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepository,
  ) {}

  async execute(orderId: string, status: OrderStatus, reason?: string) {
    return this.orderRepository.updateOrderStatus(orderId, status, reason);
  }
}
