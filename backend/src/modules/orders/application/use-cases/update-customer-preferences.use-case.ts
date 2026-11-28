import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ORDER_REPOSITORY, OrderRepository } from '../../domain/order.repository';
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
    const updatedUser = await this.orderRepository.updateCustomerPreferences(cleanId, dto);

    if (!updatedUser) {
      throw new NotFoundException(`No se encontró ningún usuario registrado para '${cleanId}'.`);
    }

    return updatedUser;
  }
}
