import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ORDER_REPOSITORY, OrderRepository } from '../../domain/order.repository';
import {
  computeEstimatedDeliveryAt,
  resolveOrderReadyAt,
} from '../../domain/delivery-schedule.util';

@Injectable()
export class GetCustomerProfileAndPatternUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepository,
  ) {}

  async execute(identifier: string) {
    const cleanId = identifier.trim();

    const { user, orders, phoneFilter } =
      await this.orderRepository.findCustomerProfileAndOrders(cleanId);

    if (!user && orders.length === 0) {
      throw new NotFoundException(
        `No se encontró perfil ni historial registrado para '${cleanId}'.`,
      );
    }

    // Active orders remain tracked until dispatched/completed or cancelled
    const activeOrdersRaw = orders.filter(
      (o) => o.status !== 'COMPLETED' && o.status !== 'CANCELLED',
    );
    const completedOrders = orders.filter((o) => o.status === 'COMPLETED');
    const cancelledOrdersRaw = orders.filter((o) => o.status === 'CANCELLED');

    const mapOrderToDto = (order: (typeof orders)[number]) => {
      const readyAt = resolveOrderReadyAt({
        status: order.status,
        readyAt: order.readyAt,
        updatedAt: order.updatedAt,
      });
      const estimatedDeliveryAt = computeEstimatedDeliveryAt(readyAt);
      return {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        hasCustomDtf: (order.items || []).some((i: any) =>
          Boolean(i.isCustomDtf || i.customArtUrl || i.customPlacementJson),
        ),
        totalAmount: order.totalAmount,
        shippingCost: order.shippingCost ?? 0,
        deliveryMode: order.deliveryMode || 'LIMA_COURIER',
        deliveryDistrict: order.deliveryDistrict || '',
        deliveryAddress: order.deliveryAddress || '',
        shalomAgencyAddress: order.shalomAgencyAddress || '',
        customerPhone: order.customerPhone,
        cancellationReason: order.cancellationReason || null,
        cancelledAt: order.cancelledAt || null,
        readyAt,
        estimatedDeliveryAt,
        updatedAt: order.updatedAt,
        createdAt: order.createdAt,
        items: (order.items || []).map((i: any) => ({
          productName: i.product?.name,
          concertEventName: i.product?.concertEvent?.name || null,
          eventVenue: i.product?.concertEvent?.venue || null,
          eventDate: i.product?.concertEvent?.eventDate || null,
          cutName: i.cut?.name || i.product?.cut?.name,
          grammageGsm: i.cut?.grammageGsm || i.product?.cut?.grammageGsm,
          colorName: i.color?.name || i.product?.color?.name || null,
          sizeLabel: i.size?.label,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
      };
    };

    const activeOrders = activeOrdersRaw.map(mapOrderToDto);
    const activeOrder = activeOrders[0] || null;

    // Anatomical measurements summary
    const sizeHistoryMap = new Map<
      string,
      { id: string; label: string; chestCm: number; lengthCm: number; shoulderCm: number; count: number }
    >();
    const cutHistoryMap = new Map<
      string,
      { id: string; name: string; grammageGsm: number; count: number }
    >();

    orders.forEach((o) => {
      (o.items || []).forEach((item: any) => {
        if (item.size) {
          const sKey = item.size.id;
          const existing = sizeHistoryMap.get(sKey);
          if (existing) {
            existing.count += item.quantity;
          } else {
            sizeHistoryMap.set(sKey, {
              id: item.size.id,
              label: item.size.label,
              chestCm: item.size.chestCm,
              lengthCm: item.size.lengthCm,
              shoulderCm: item.size.shoulderCm,
              count: item.quantity,
            });
          }
        }

        const activeCut = item.cut || item.product?.cut;
        if (activeCut) {
          const cKey = activeCut.id;
          const existingCut = cutHistoryMap.get(cKey);
          if (existingCut) {
            existingCut.count += item.quantity;
          } else {
            cutHistoryMap.set(cKey, {
              id: activeCut.id,
              name: activeCut.name,
              grammageGsm: activeCut.grammageGsm,
              count: item.quantity,
            });
          }
        }
      });
    });

    return {
      profile: {
        id: user?.id || null,
        customerName: user?.customerName || orders[0]?.customerName || 'Cliente AMIAS',
        alias: user?.alias || '',
        customerPhone: user?.customerPhone || phoneFilter,
        email: user?.email || '',
        preferredCut: user?.preferredCut || null,
        preferredSize: user?.preferredSize || null,
        deliveryMode: user?.deliveryMode || 'LIMA_COURIER',
        deliveryAddress: user?.deliveryAddress || '',
        deliveryDistrict: user?.deliveryDistrict || '',
        deliveryReference: user?.deliveryReference || '',
        recipientDni: user?.recipientDni || '',
        recipientFullName: user?.recipientFullName || '',
        recipientPhone: user?.recipientPhone || '',
        shalomAgencyAddress: user?.shalomAgencyAddress || '',
      },
      activeOrder,
      activeOrders,
      anatomicalMeasurements: Array.from(sizeHistoryMap.values()),
      preferredCuts: Array.from(cutHistoryMap.values()),
      completedOrdersHistory: completedOrders.map(mapOrderToDto),
      cancelledOrders: cancelledOrdersRaw.map(mapOrderToDto),
    };
  }
}
