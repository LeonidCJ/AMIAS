import { Inject, Injectable, Optional } from '@nestjs/common';
import { ORDER_REPOSITORY, OrderRepository } from '../../domain/order.repository';
import { OrderEntity } from '../../domain/order.entity';
import { CreateOrderDto } from '../dtos/create-order.dto';
import { CloudinaryMediaService } from '../../../../core/storage/cloudinary-media.service';

@Injectable()
export class CreateOrderUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepository,
    @Optional()
    private readonly mediaService?: CloudinaryMediaService,
  ) {}

  async execute(dto: CreateOrderDto, userId?: string): Promise<OrderEntity> {
    const { totalAmount, itemsData } =
      await this.orderRepository.resolveOrderItemsAndCalculateTotal(dto.items);

    const persistedItems = await Promise.all(
      itemsData.map(async (item) => {
        const resolvedUrl =
          this.mediaService && item.customArtUrl && item.customArtUrl.startsWith('data:image/')
            ? await this.mediaService.uploadPrivateDataUri(item.customArtUrl, 'amias/dtf-arts')
            : item.customArtUrl;

        const nextPlacement =
          item.customPlacementJson && resolvedUrl
            ? { ...item.customPlacementJson, artUrl: resolvedUrl }
            : item.customPlacementJson;

        return {
          ...item,
          customArtUrl: resolvedUrl,
          customPlacementJson: nextPlacement,
        };
      }),
    );

    return this.orderRepository.save({
      customerName: dto.customerName.trim(),
      customerPhone: dto.customerPhone.trim(),
      totalAmount,
      userId,
      items: persistedItems,
    });
  }
}
