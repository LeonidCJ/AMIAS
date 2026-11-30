import { Injectable, Optional } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../../prisma/prisma.service';
import { BrevoMailService } from '../../../../core/mail/brevo-mail.service';
import {
  computeEstimatedDeliveryAt,
  formatLimaDate,
  resolveOrderReadyAt,
} from '../../domain/delivery-schedule.util';

export interface CreateNotificationInput {
  userId: string;
  orderId?: string;
  type: 'ORDER_REJECTED' | 'ORDER_IN_PRODUCTION' | 'ORDER_READY' | 'ORDER_DISPATCHED';
  title: string;
  message: string;
}

@Injectable()
export class PrismaNotificationRepository {
  constructor(
    private readonly prisma: PrismaService,
    @Optional()
    private readonly mailService?: BrevoMailService,
  ) {}

  async createInTx(
    tx: Prisma.TransactionClient,
    data: CreateNotificationInput,
  ) {
    return tx.notification.create({
      data: {
        userId: data.userId,
        orderId: data.orderId || null,
        type: data.type,
        title: data.title,
        message: data.message,
      },
    });
  }

  async resolveUserIdForOrderInTx(
    tx: Prisma.TransactionClient,
    order: { userId?: string | null; customerPhone: string },
  ): Promise<string | null> {
    if (order.userId) return order.userId;
    const cleanPhone = order.customerPhone?.trim();
    if (!cleanPhone) return null;

    const matchedUser = await tx.user.findFirst({
      where: { customerPhone: cleanPhone },
      select: { id: true },
    });
    return matchedUser?.id || null;
  }

  async notifyOrderStatusInTx(
    tx: Prisma.TransactionClient,
    order: {
      id: string;
      orderNumber: string;
      userId?: string | null;
      customerPhone: string;
      readyAt?: Date | string | null;
      updatedAt?: Date | string | null;
    },
    status: string,
    reason?: string,
    options?: { isCatalogDirect?: boolean },
  ) {
    const targetUserId = await this.resolveUserIdForOrderInTx(tx, order);
    if (!targetUserId) return;

    if (options?.isCatalogDirect && (status === 'IN_CUTTING' || status === 'DTF_PRINTING')) {
      return;
    }

    if (status === 'CANCELLED' && reason) {
      await this.createInTx(tx, {
        userId: targetUserId,
        orderId: order.id,
        type: 'ORDER_REJECTED',
        title: `Pedido ${order.orderNumber} observado / cancelado`,
        message: reason,
      });
    } else if (status === 'IN_CUTTING') {
      await this.createInTx(tx, {
        userId: targetUserId,
        orderId: order.id,
        type: 'ORDER_IN_PRODUCTION',
        title: `Pago aprobado · Pedido ${order.orderNumber} en confección`,
        message:
          'Tu comprobante fue aprobado y tu prenda personalizada pasó a mesa de corte. Se entregará 2 días después de quedar listo para el envío.',
      });
    } else if (status === 'READY') {
      const readyDate = resolveOrderReadyAt({ status, readyAt: order.readyAt, updatedAt: order.updatedAt }) || new Date();
      const readyLabel = formatLimaDate(readyDate);
      const estimatedLabel = formatLimaDate(computeEstimatedDeliveryAt(readyDate));
      await this.createInTx(tx, {
        userId: targetUserId,
        orderId: order.id,
        type: 'ORDER_READY',
        title: options?.isCatalogDirect
          ? `Pedido ${order.orderNumber} aprobado · Listo para envío`
          : `Tu pedido ${order.orderNumber} está listo para el envío`,
        message: options?.isCatalogDirect
          ? `Tu pago fue aprobado y tu pedido quedó listo para el envío el ${readyLabel}. Se entregará 2 días después (fecha estimada: ${estimatedLabel}).`
          : `Confección y estampado DTF finalizados el ${readyLabel}. Tu pedido se entregará 2 días después de quedar listo para el envío (fecha estimada: ${estimatedLabel}).`,
      });
    } else if (status === 'COMPLETED') {
      await this.createInTx(tx, {
        userId: targetUserId,
        orderId: order.id,
        type: 'ORDER_DISPATCHED',
        title: `Tu pedido ${order.orderNumber} salió en camino`,
        message: 'Tu pedido ya salió de taller y está en camino o listo para que lo recojas.',
      });
    }
  }

  async dispatchOrderEmail(
    order: {
      id: string;
      orderNumber: string;
      customerName?: string | null;
      customerPhone: string;
      userId?: string | null;
      readyAt?: Date | string | null;
      updatedAt?: Date | string | null;
      deliveryMode?: string | null;
      deliveryDistrict?: string | null;
      deliveryAddress?: string | null;
      deliveryReference?: string | null;
      recipientDni?: string | null;
      recipientFullName?: string | null;
      recipientPhone?: string | null;
      shalomAgencyAddress?: string | null;
    },
    status: string,
    reason?: string,
    options?: { isCatalogDirect?: boolean },
  ): Promise<void> {
    if (!this.mailService) return;
    if (options?.isCatalogDirect && (status === 'IN_CUTTING' || status === 'DTF_PRINTING')) {
      return;
    }

    const cleanPhone = order.customerPhone?.trim();
    const userSelect = {
      email: true,
      customerName: true,
      deliveryMode: true,
      deliveryDistrict: true,
      deliveryAddress: true,
      deliveryReference: true,
      recipientDni: true,
      recipientFullName: true,
      recipientPhone: true,
      shalomAgencyAddress: true,
    } as const;

    const user = order.userId
      ? await this.prisma.user.findUnique({ where: { id: order.userId }, select: userSelect })
      : cleanPhone
        ? await this.prisma.user.findFirst({ where: { customerPhone: cleanPhone }, select: userSelect })
        : null;

    if (!user?.email) return;

    await this.mailService.sendOrderStatusEmail({
      to: user.email,
      customerName: order.customerName?.trim() || user.customerName || 'Cliente AMIAS',
      orderNumber: order.orderNumber,
      status,
      reason,
      isCatalogDirect: options?.isCatalogDirect,
      readyAt: order.readyAt ?? (status === 'READY' ? order.updatedAt || new Date() : null),
      deliveryMode: order.deliveryMode || user.deliveryMode,
      deliveryDistrict: order.deliveryDistrict ?? user.deliveryDistrict,
      deliveryAddress: order.deliveryAddress ?? user.deliveryAddress,
      deliveryReference: order.deliveryReference ?? user.deliveryReference,
      recipientDni: order.recipientDni ?? user.recipientDni,
      recipientFullName: order.recipientFullName ?? user.recipientFullName,
      recipientPhone: order.recipientPhone ?? user.recipientPhone,
      shalomAgencyAddress: order.shalomAgencyAddress ?? user.shalomAgencyAddress,
    });
  }

  async findForUser(userId: string) {
    const [notifications, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 25,
        include: {
          order: {
            select: { orderNumber: true, status: true },
          },
        },
      }),
      this.prisma.notification.count({
        where: { userId, isRead: false },
      }),
    ]);

    return { unreadCount, notifications };
  }

  async markAsRead(userId: string, notificationId: string) {
    await this.prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
    return { ok: true };
  }

  async markAllAsRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
    return { ok: true };
  }
}
