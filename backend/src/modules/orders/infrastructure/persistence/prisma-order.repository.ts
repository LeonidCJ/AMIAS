import { Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus as PrismaOrderStatus } from '@prisma/client';
import {
  CustomerPreferencesUpdateInput,
  OrderRepository,
  ResolvedCatalogOrderItems,
  ResolvedOrderItemData,
} from '../../domain/order.repository';
import { OrderEntity, OrderStatus } from '../../domain/order.entity';
import { OrderStateMachine } from '../../domain/order-state-machine';
import { PrismaService } from '../../../../prisma/prisma.service';
import { OrderPrismaMapper } from './order-prisma.mapper';
import { PrismaNotificationRepository } from './prisma-notification.repository';
import { enrichOrderItemsForCalculation } from './custom-dtf-product.helper';
import {
  findCustomerProfileAndOrdersQuery,
  updateCustomerPreferencesQuery,
} from './customer-preferences.helper';

@Injectable()
export class PrismaOrderRepository implements OrderRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationRepo: PrismaNotificationRepository,
  ) {}

  async save(orderData: {
    customerName: string;
    customerPhone: string;
    totalAmount: number;
    shippingCost?: number;
    deliveryMode?: 'LIMA_COURIER' | 'SHALOM';
    deliveryDistrict?: string | null;
    deliveryAddress?: string | null;
    deliveryReference?: string | null;
    recipientDni?: string | null;
    recipientFullName?: string | null;
    recipientPhone?: string | null;
    shalomAgencyAddress?: string | null;
    userId?: string;
    items: ResolvedOrderItemData[];
  }): Promise<OrderEntity> {
    return this.prisma.$transaction(async (tx) => {
      // Lock transaccional para evitar colisiones de #ORD-XXXX bajo alta concurrencia
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(948271)`;
      const latestOrder = await tx.order.findFirst({ orderBy: { orderNumber: 'desc' }, select: { orderNumber: true } });
      let nextSequence = 1;
      if (latestOrder?.orderNumber) {
        const numericMatch = latestOrder.orderNumber.match(/(\d+)$/);
        nextSequence = numericMatch ? parseInt(numericMatch[1], 10) + 1 : (await tx.order.count()) + 1;
      }
      const orderNumber = `#ORD-${String(nextSequence).padStart(4, '0')}`;

      const record = await tx.order.create({
        data: {
          orderNumber,
          customerName: orderData.customerName,
          customerPhone: orderData.customerPhone,
          totalAmount: orderData.totalAmount,
          shippingCost: orderData.shippingCost ?? 0,
          deliveryMode: orderData.deliveryMode || 'LIMA_COURIER',
          deliveryDistrict: orderData.deliveryDistrict ?? null,
          deliveryAddress: orderData.deliveryAddress ?? null,
          deliveryReference: orderData.deliveryReference ?? null,
          recipientDni: orderData.recipientDni ?? null,
          recipientFullName: orderData.recipientFullName ?? null,
          recipientPhone: orderData.recipientPhone ?? null,
          shalomAgencyAddress: orderData.shalomAgencyAddress ?? null,
          ...(orderData.userId ? { userId: orderData.userId } : {}),
          status: PrismaOrderStatus.PENDING_PAYMENT,
          items: {
            create: orderData.items.map((item) => ({
              productId: item.productId,
              ...(item.cutId ? { cutId: item.cutId } : {}),
              sizeId: item.sizeId,
              ...(item.colorId ? { colorId: item.colorId } : {}),
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              isCustomDtf: Boolean(item.isCustomDtf),
              ...(item.customArtUrl ? { customArtUrl: item.customArtUrl } : {}),
              ...(item.customPlacementJson ? { customPlacementJson: item.customPlacementJson as any } : {}),
            })),
          },
        },
        include: { items: { include: { product: { include: { color: true, cut: true } }, cut: true, size: true, color: true } } },
      });

      if (orderData.userId) {
        const account = await tx.user.findUnique({ where: { id: orderData.userId } });
        if (account) {
          const patch: { customerName?: string; customerPhone?: string } = {};
          if (!account.customerName?.trim()) patch.customerName = orderData.customerName;
          if (!account.customerPhone?.trim()) patch.customerPhone = orderData.customerPhone;
          if (Object.keys(patch).length > 0) {
            await tx.user.update({ where: { id: account.id }, data: patch });
          }
        }
      }

      return OrderPrismaMapper.toDomain(record);
    });
  }

  async findById(id: string): Promise<OrderEntity | null> {
    const record = await this.prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: true, size: true } } },
    });
    return record ? OrderPrismaMapper.toDomain(record) : null;
  }

  async findByOrderNumber(orderNumber: string): Promise<OrderEntity | null> {
    const record = await this.prisma.order.findUnique({
      where: { orderNumber },
      include: { items: { include: { product: true, size: true } } },
    });
    return record ? OrderPrismaMapper.toDomain(record) : null;
  }

  async resolveOrderItemsAndCalculateTotal(
    items: {
      productId?: string;
      sizeId: string;
      quantity: number;
      isCustomDtf?: boolean;
      cutId?: string;
      zoneId?: string;
    }[],
  ): Promise<ResolvedCatalogOrderItems> {
    const { enrichedItems, products, allSizes } = await enrichOrderItemsForCalculation(
      this.prisma,
      items,
    );
    return OrderPrismaMapper.mapAndCalculateCatalogItems(enrichedItems, products, allSizes);
  }

  async findActiveManufacturingOrdersForQueue(): Promise<any[]> {
    return this.prisma.order.findMany({
      where: {
        status: {
          in: [
            PrismaOrderStatus.CONFIRMED,
            PrismaOrderStatus.IN_CUTTING,
            PrismaOrderStatus.DTF_PRINTING,
            PrismaOrderStatus.READY,
            PrismaOrderStatus.COMPLETED,
          ],
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: {
        items: {
          include: {
            product: { include: { concertEvent: true, cut: true, color: true } },
            cut: true,
            size: true,
            color: true,
          },
        },
        paymentReceipt: {
          select: {
            operationCode: true,
            fileHash: true,
            createdAt: true,
          },
        },
      },
    });
  }

  async updateOrderStatus(orderId: string, status: OrderStatus, reason?: string): Promise<any> {
    const existing = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          select: { isCustomDtf: true, customArtUrl: true, customPlacementJson: true },
        },
      },
    });
    if (!existing) {
      throw new NotFoundException(`La orden con ID '${orderId}' no fue encontrada.`);
    }

    const isCatalogDirect = !(existing.items || []).some((i) =>
      Boolean(i.isCustomDtf || i.customArtUrl || i.customPlacementJson),
    );
    OrderStateMachine.validateTransition(existing.status, status, existing.orderNumber, {
      isCatalogDirect,
    });

    const cleanReason =
      status === OrderStatus.CANCELLED
        ? reason?.trim() || 'Comprobante observado por el taller. Contáctanos para regularizar tu pedido.'
        : undefined;

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.order.update({
        where: { id: orderId },
        data: {
          status: status as PrismaOrderStatus,
          ...(status === OrderStatus.READY ? { readyAt: existing.readyAt ?? new Date() } : {}),
          ...(status === OrderStatus.CANCELLED ? { cancellationReason: cleanReason, cancelledAt: new Date() } : {}),
        },
        include: { items: { include: { product: true, size: true } } },
      });

      await this.notificationRepo.notifyOrderStatusInTx(tx, saved, status, cleanReason, {
        isCatalogDirect,
      });
      return saved;
    });

    await this.notificationRepo.dispatchOrderEmail(updated, status, cleanReason, {
      isCatalogDirect,
    });
    return updated;
  }

  async startProductionWithStockDeduction(orderId: string): Promise<any> {
    let targetStatus: OrderStatus = OrderStatus.IN_CUTTING;
    let isCatalogDirect = false;

    const updated = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: {
            include: {
              product: { include: { cut: true, color: true } },
              cut: true,
              size: true,
              color: true,
            },
          },
        },
      });

      if (!order) throw new NotFoundException(`La orden con ID '${orderId}' no fue encontrada.`);

      isCatalogDirect = !(order.items || []).some((i) => Boolean(i.isCustomDtf || i.customArtUrl || i.customPlacementJson));
      targetStatus = isCatalogDirect ? OrderStatus.READY : OrderStatus.IN_CUTTING;

      OrderStateMachine.validateTransition(order.status, targetStatus, order.orderNumber, { isCatalogDirect });

      if (process.env.ENFORCE_INVENTORY_STOCK === 'true') {
        await OrderPrismaMapper.deductInventoryStockInTx(tx, order.items);
      } else {
        for (const item of order.items) {
          const cutId = item.cutId || item.product?.cutId;
          const colorId = item.colorId || item.product?.colorId;
          if (!cutId || !colorId || !item.sizeId) continue;
          await tx.inventoryStock.updateMany({
            where: { cutId, colorId, sizeId: item.sizeId, quantity: { gte: item.quantity } },
            data: { quantity: { decrement: item.quantity } },
          });
        }
      }

      const saved = await tx.order.update({
        where: { id: orderId },
        data: { status: targetStatus as PrismaOrderStatus, ...(targetStatus === OrderStatus.READY ? { readyAt: order.readyAt ?? new Date() } : {}) },
        include: { items: { include: { product: true, size: true } } },
      });

      await this.notificationRepo.notifyOrderStatusInTx(tx, saved, targetStatus, undefined, { isCatalogDirect });
      return saved;
    });

    await this.notificationRepo.dispatchOrderEmail(updated, targetStatus, undefined, { isCatalogDirect });
    return updated;
  }

  async findOrderItemWithProductAndOrder(itemId: string): Promise<any | null> {
    return this.prisma.orderItem.findUnique({
      where: { id: itemId },
      include: { product: { include: { concertEvent: true, cut: true } }, cut: true, order: true },
    });
  }

  async findCustomerProfileAndOrders(identifier: string): Promise<{ user: any | null; orders: any[]; phoneFilter: string }> {
    return findCustomerProfileAndOrdersQuery(this.prisma, identifier);
  }

  async updateCustomerPreferences(identifier: string, dto: CustomerPreferencesUpdateInput): Promise<any | null> {
    return updateCustomerPreferencesQuery(this.prisma, identifier, dto);
  }
}
