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
          ...(orderData.userId ? { userId: orderData.userId } : {}),
          status: PrismaOrderStatus.PENDING_PAYMENT,
          items: {
            create: orderData.items.map((item) => ({
              productId: item.productId,
              sizeId: item.sizeId,
              ...(item.colorId ? { colorId: item.colorId } : {}),
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              ...(item.customArtUrl ? { customArtUrl: item.customArtUrl } : {}),
              ...(item.customPlacementJson ? { customPlacementJson: item.customPlacementJson as any } : {}),
            })),
          },
        },
        include: { items: { include: { product: { include: { color: true } }, size: true, color: true } } },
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
          ],
        },
      },
      include: {
        items: {
          include: {
            product: { include: { concertEvent: true, cut: true, color: true } },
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
    const existing = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!existing) {
      throw new NotFoundException(`La orden con ID '${orderId}' no fue encontrada.`);
    }

    OrderStateMachine.validateTransition(existing.status, status, existing.orderNumber);

    const cleanReason =
      status === OrderStatus.CANCELLED
        ? reason?.trim() || 'Comprobante observado por el taller. Contáctanos para regularizar tu pedido.'
        : undefined;

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.order.update({
        where: { id: orderId },
        data: {
          status: status as PrismaOrderStatus,
          ...(status === OrderStatus.CANCELLED
            ? { cancellationReason: cleanReason, cancelledAt: new Date() }
            : {}),
        },
        include: { items: { include: { product: true, size: true } } },
      });

      await this.notificationRepo.notifyOrderStatusInTx(tx, saved, status, cleanReason);
      return saved;
    });

    await this.notificationRepo.dispatchOrderEmail(updated, status, cleanReason);
    return updated;
  }

  async startProductionWithStockDeduction(orderId: string): Promise<any> {
    const updated = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: {
            include: {
              product: { include: { cut: true, color: true } },
              size: true,
              color: true,
            },
          },
        },
      });

      if (!order) {
        throw new NotFoundException(`La orden con ID '${orderId}' no fue encontrada.`);
      }

      OrderStateMachine.validateTransition(
        order.status,
        OrderStatus.IN_CUTTING,
        order.orderNumber,
      );

      await OrderPrismaMapper.deductInventoryStockInTx(tx, order.items);

      const saved = await tx.order.update({
        where: { id: orderId },
        data: { status: PrismaOrderStatus.IN_CUTTING },
        include: { items: { include: { product: true, size: true } } },
      });

      await this.notificationRepo.notifyOrderStatusInTx(tx, saved, OrderStatus.IN_CUTTING);
      return saved;
    });

    await this.notificationRepo.dispatchOrderEmail(updated, OrderStatus.IN_CUTTING);
    return updated;
  }

  async findOrderItemWithProductAndOrder(itemId: string): Promise<any | null> {
    return this.prisma.orderItem.findUnique({
      where: { id: itemId },
      include: {
        product: { include: { concertEvent: true, cut: true } },
        order: true,
      },
    });
  }

  async findCustomerProfileAndOrders(identifier: string): Promise<{
    user: any | null;
    orders: any[];
    phoneFilter: string;
  }> {
    const cleanId = identifier.trim();
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ id: cleanId }, { customerPhone: cleanId }, { email: cleanId }] },
      include: { preferredCut: true, preferredSize: true },
    });

    const phoneFilter = user?.customerPhone || cleanId;
    const userIdFilter = user?.id;

    // Aislamiento estricto por usuario: nunca mezclar órdenes de otro userId ni por teléfono compartido
    const orders = await this.prisma.order.findMany({
      where: userIdFilter
        ? { userId: userIdFilter }
        : { customerPhone: phoneFilter, userId: null },
      include: {
        items: {
          include: {
            product: { include: { concertEvent: true, cut: true, color: true } },
            size: true,
            color: true,
          },
        },
        paymentReceipt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return { user, orders, phoneFilter };
  }

  async updateCustomerPreferences(
    identifier: string,
    dto: CustomerPreferencesUpdateInput,
  ): Promise<any | null> {
    const cleanId = identifier.trim();
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ id: cleanId }, { customerPhone: cleanId }, { email: cleanId }] },
    });

    if (!user) return null;

    return this.prisma.user.update({
      where: { id: user.id },
      data: {
        ...(dto.customerName !== undefined && dto.customerName.trim()
          ? { customerName: dto.customerName.trim() }
          : {}),
        ...(dto.alias !== undefined
          ? { alias: dto.alias.trim().slice(0, 16) || null }
          : {}),
        ...(dto.customerPhone !== undefined
          ? { customerPhone: dto.customerPhone.trim() }
          : {}),
        ...(dto.preferredCutId ? { preferredCutId: dto.preferredCutId } : {}),
        ...(dto.preferredSizeId ? { preferredSizeId: dto.preferredSizeId } : {}),
        ...(dto.deliveryAddress !== undefined ? { deliveryAddress: dto.deliveryAddress.trim() } : {}),
        ...(dto.deliveryDistrict !== undefined ? { deliveryDistrict: dto.deliveryDistrict.trim() } : {}),
        ...(dto.deliveryReference !== undefined ? { deliveryReference: dto.deliveryReference.trim() } : {}),
      },
      include: { preferredCut: true, preferredSize: true },
    });
  }
}
