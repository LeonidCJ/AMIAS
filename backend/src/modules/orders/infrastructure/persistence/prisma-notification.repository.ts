import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../../prisma/prisma.service';

export interface CreateNotificationInput {
  userId: string;
  orderId?: string;
  type: 'ORDER_REJECTED' | 'ORDER_IN_PRODUCTION' | 'ORDER_READY';
  title: string;
  message: string;
}

@Injectable()
export class PrismaNotificationRepository {
  constructor(private readonly prisma: PrismaService) {}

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
    order: { id: string; orderNumber: string; userId?: string | null; customerPhone: string },
    status: string,
    reason?: string,
  ) {
    const targetUserId = await this.resolveUserIdForOrderInTx(tx, order);
    if (!targetUserId) return;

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
        title: `Pago validado para ${order.orderNumber}`,
        message: 'Tu comprobante fue aprobado y tu prenda pasó a mesa de corte.',
      });
    } else if (status === 'READY') {
      await this.createInTx(tx, {
        userId: targetUserId,
        orderId: order.id,
        type: 'ORDER_READY',
        title: `Tu pedido ${order.orderNumber} está listo`,
        message: 'Tu prenda terminó confección y estampado DTF. Puedes coordinar la entrega.',
      });
    }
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
