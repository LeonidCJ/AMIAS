import { Inject, Injectable } from '@nestjs/common';
import { ORDER_REPOSITORY, OrderRepository } from '../../domain/order.repository';
import {
  computeEstimatedDeliveryAt,
  resolveOrderReadyAt,
} from '../../domain/delivery-schedule.util';

@Injectable()
export class GetWorkshopQueueUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepository,
  ) {}

  async execute() {
    // 1. Fetch active manufacturing orders through domain repository port
    const orders = await this.orderRepository.findActiveManufacturingOrdersForQueue();

    const now = new Date().getTime();

    // 2. Flatten order items with concert event date for queue sorting
    const queue = orders.flatMap((order) => {
      const isFinished = order.status === 'READY' || order.status === 'COMPLETED';
      const readyAt = resolveOrderReadyAt({
        status: order.status,
        readyAt: order.readyAt,
        updatedAt: order.updatedAt,
      });
      const estimatedDeliveryAt = computeEstimatedDeliveryAt(readyAt);
      const hasOrderCustomDtf = (order.items || []).some((it: any) =>
        Boolean(it.isCustomDtf || it.customArtUrl || it.customPlacementJson),
      );

      return (order.items || []).map((item: any) => {
        const hasConcertEvent = Boolean(item.product?.concertEvent?.eventDate);
        const eventDate = hasConcertEvent
          ? new Date(item.product.concertEvent.eventDate)
          : null;

        const daysRemaining = eventDate
          ? Math.ceil((eventDate.getTime() - now) / (1000 * 60 * 60 * 24))
          : null;
        const isPostEvent = daysRemaining !== null && daysRemaining < 0;
        const isUrgent = !isFinished && daysRemaining !== null && daysRemaining <= 2 && daysRemaining >= 0;

        return {
          orderId: order.id,
          orderNumber: order.orderNumber,
          orderCreatedAt: order.createdAt,
          orderUpdatedAt: order.updatedAt,
          readyAt,
          estimatedDeliveryAt,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          orderStatus: order.status,
          hasOrderCustomDtf,
          isCatalogDirect: !hasOrderCustomDtf,
          shippingCost: order.shippingCost ?? 0,
          deliveryMode: order.deliveryMode || 'LIMA_COURIER',
          deliveryDistrict: order.deliveryDistrict ?? null,
          deliveryAddress: order.deliveryAddress ?? null,
          deliveryReference: order.deliveryReference ?? null,
          recipientDni: order.recipientDni ?? null,
          recipientFullName: order.recipientFullName ?? null,
          recipientPhone: order.recipientPhone ?? null,
          shalomAgencyAddress: order.shalomAgencyAddress ?? null,
          itemId: item.id,
          productId: item.productId,
          productName: item.product?.name || 'Prenda Textil',
          hasConcertEvent,
          isPostEvent,
          concertEventName:
            item.product?.concertEvent?.name ||
            (hasOrderCustomDtf ? 'Personalizado DTF' : 'Colección Permanente'),
          eventVenue:
            item.product?.concertEvent?.venue ||
            (hasOrderCustomDtf ? 'Taller AMIAS' : 'Estudio AMIAS'),
          eventDate,
          daysRemaining,
          isUrgent,
          cutName: item.cut?.name || item.product?.cut?.name || 'Jersey Algodón',
          grammageGsm: item.cut?.grammageGsm || item.product?.cut?.grammageGsm || 240,
          colorName: item.color?.name || item.product?.color?.name || null,
          colorHex: item.color?.hexCode || item.product?.color?.hexCode || null,
          hasCustomArt: Boolean(item.customArtUrl || item.product?.imageUrl),
          customPlacement: item.customPlacementJson ?? null,
          sizeLabel: item.size?.label || 'M',
          chestCm: item.size?.chestCm,
          lengthCm: item.size?.lengthCm,
          shoulderCm: item.size?.shoulderCm,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.quantity * item.unitPrice,
          receiptOperationCode: order.paymentReceipt?.operationCode,
          receiptFileHash: order.paymentReceipt?.fileHash,
          receiptUrl: order.paymentReceipt?.receiptUrl,
          receiptCreatedAt: order.paymentReceipt?.createdAt,
        };
      });
    });

    const statusPriorityWeight: Record<string, number> = {
      CONFIRMED: 1,
      IN_CUTTING: 2,
      DTF_PRINTING: 3,
      READY: 4,
    };

    queue.sort((a, b) => {
      const aFinished = a.orderStatus === 'COMPLETED' ? 2 : a.orderStatus === 'READY' ? 1 : 0;
      const bFinished = b.orderStatus === 'COMPLETED' ? 2 : b.orderStatus === 'READY' ? 1 : 0;
      if (aFinished !== bFinished) return aFinished - bFinished;

      const aUpcoming = a.eventDate && !a.isPostEvent ? 0 : 1;
      const bUpcoming = b.eventDate && !b.isPostEvent ? 0 : 1;
      if (aUpcoming !== bUpcoming) return aUpcoming - bUpcoming;

      if (aUpcoming === 0 && a.eventDate && b.eventDate) {
        const dateDiff = a.eventDate.getTime() - b.eventDate.getTime();
        if (dateDiff !== 0) return dateDiff;
      }

      const weightA = statusPriorityWeight[a.orderStatus] ?? 99;
      const weightB = statusPriorityWeight[b.orderStatus] ?? 99;
      if (weightA !== weightB) return weightA - weightB;

      return new Date(a.orderCreatedAt).getTime() - new Date(b.orderCreatedAt).getTime();
    });

    return queue;
  }
}
