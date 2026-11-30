import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ORDER_REPOSITORY, OrderRepository } from '../../domain/order.repository';
import { validateProfileDeliveryPreferences } from '../../domain/delivery-policy';
import { UpdateCustomerPreferencesDto } from '../dtos/update-customer-preferences.dto';

export { UpdateCustomerPreferencesDto };

@Injectable()
export class UpdateCustomerPreferencesUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepository,
  ) {}

  async execute(identifier: string, dto: UpdateCustomerPreferencesDto) {
    const cleanId = identifier.trim();
    const sanitizedDelivery = validateProfileDeliveryPreferences(dto);
    const updatedUser = await this.orderRepository.updateCustomerPreferences(cleanId, {
      ...dto,
      ...sanitizedDelivery,
      deliveryMode: sanitizedDelivery.deliveryMode as 'LIMA_COURIER' | 'SHALOM' | undefined,
    });

    if (!updatedUser) {
      throw new NotFoundException(`No se encontró ningún usuario registrado para '${cleanId}'.`);
    }

    return updatedUser;
  }
}
