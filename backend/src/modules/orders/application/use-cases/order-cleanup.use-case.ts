import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { OrderStatus as PrismaOrderStatus } from '@prisma/client';
import { PrismaService } from '../../../../prisma/prisma.service';
import { CloudinaryMediaService } from '../../../../core/storage/cloudinary-media.service';

export type OrderCleanupScope = 'COMPLETED' | 'CANCELLED' | 'ALL_HISTORY';

const CLEANUP_SELECT = {
  id: true,
  orderNumber: true,
  status: true,
  items: { select: { productId: true, customArtUrl: true } },
  paymentReceipt: { select: { receiptUrl: true } },
} as const;

@Injectable()
export class OrderCleanupUseCase {
  constructor(
    private readonly prisma: PrismaService,
    @Optional()
    private readonly mediaService?: CloudinaryMediaService,
  ) {}

  async getCleanupSummary() {
    const closableWhere = {
      status: { in: [PrismaOrderStatus.COMPLETED, PrismaOrderStatus.CANCELLED] },
    };
    const [completedCount, cancelledCount, closableOrders] = await Promise.all([
      this.prisma.order.count({ where: { status: PrismaOrderStatus.COMPLETED } }),
      this.prisma.order.count({ where: { status: PrismaOrderStatus.CANCELLED } }),
      this.prisma.order.findMany({
        where: closableWhere,
        select: {
          items: { select: { customArtUrl: true } },
          paymentReceipt: { select: { receiptUrl: true } },
        },
      }),
    ]);

    let mediaRefsCount = 0;
    for (const order of closableOrders) {
      const rUrl = order.paymentReceipt?.receiptUrl;
      if (rUrl && (rUrl.startsWith('cld-private://') || rUrl.startsWith('data:'))) {
        mediaRefsCount += 1;
      }
      for (const item of order.items || []) {
        const aUrl = item.customArtUrl;
        if (aUrl && (aUrl.startsWith('cld-private://') || aUrl.startsWith('data:'))) {
          mediaRefsCount += 1;
        }
      }
    }

    return {
      completedCount,
      cancelledCount,
      releasableOrdersCount: completedCount + cancelledCount,
      mediaRefsCount,
    };
  }

  async deleteOrderById(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: CLEANUP_SELECT,
    });
    if (!order) {
      throw new NotFoundException(`El pedido con ID '${orderId}' no fue encontrado.`);
    }

    if (
      order.status !== PrismaOrderStatus.COMPLETED &&
      order.status !== PrismaOrderStatus.CANCELLED
    ) {
      throw new ConflictException(
        `Solo se pueden eliminar pedidos despachados o cancelados para liberar espacio (estado actual de ${order.orderNumber}: ${order.status}).`,
      );
    }

    const stats = await this.purgeOrders([order]);
    return {
      orderNumber: order.orderNumber,
      ...stats,
      message: `Pedido ${order.orderNumber} eliminado permanentemente (liberado en base de datos y almacenamiento).`,
    };
  }

  async cleanupHistory(scope: OrderCleanupScope = 'ALL_HISTORY') {
    if (!['COMPLETED', 'CANCELLED', 'ALL_HISTORY'].includes(scope)) {
      throw new BadRequestException('Alcance de limpieza inválido.');
    }

    const statuses =
      scope === 'COMPLETED'
        ? [PrismaOrderStatus.COMPLETED]
        : scope === 'CANCELLED'
          ? [PrismaOrderStatus.CANCELLED]
          : [PrismaOrderStatus.COMPLETED, PrismaOrderStatus.CANCELLED];

    const orders = await this.prisma.order.findMany({
      where: { status: { in: statuses } },
      select: CLEANUP_SELECT,
    });

    if (orders.length === 0) {
      return {
        deletedCount: 0,
        cleanedMediaCount: 0,
        prunedProductsCount: 0,
        message: 'No hay pedidos finalizados o cancelados para limpiar en ese filtro.',
      };
    }

    const stats = await this.purgeOrders(orders);
    return {
      ...stats,
      message: `${stats.deletedCount} pedido${stats.deletedCount === 1 ? '' : 's'} eliminado${stats.deletedCount === 1 ? '' : 's'} correctamente para liberar espacio.`,
    };
  }

  private async purgeOrders(
    orders: {
      id: string;
      items: { productId: string; customArtUrl: string | null }[];
      paymentReceipt: { receiptUrl: string } | null;
    }[],
  ) {
    const orderIds = orders.map((o) => o.id);
    const affectedProductIds = Array.from(
      new Set(orders.flatMap((o) => o.items.map((i) => i.productId))),
    );
    const candidatePrivateRefs = orders.flatMap((o) => [
      o.paymentReceipt?.receiptUrl || null,
      ...o.items.map((i) => i.customArtUrl || null),
    ]);

    const prunedProductsCount = await this.prisma.$transaction(async (tx) => {
      await tx.order.deleteMany({ where: { id: { in: orderIds } } });
      if (affectedProductIds.length === 0) return 0;

      const orphanArchived = await tx.product.findMany({
        where: {
          id: { in: affectedProductIds },
          isActive: false,
          NOT: { name: { startsWith: 'Prenda Personalizada DTF' } },
          orderItems: { none: {} },
        },
        select: { id: true },
      });
      if (orphanArchived.length === 0) return 0;

      const orphanIds = orphanArchived.map((p) => p.id);
      await tx.productSize.deleteMany({ where: { productId: { in: orphanIds } } });
      await tx.productCut.deleteMany({ where: { productId: { in: orphanIds } } });
      await tx.productColorVariant.deleteMany({ where: { productId: { in: orphanIds } } });
      await tx.product.deleteMany({ where: { id: { in: orphanIds } } });
      return orphanIds.length;
    });

    const uniqueRefs = Array.from(
      new Set(
        candidatePrivateRefs.filter(
          (r): r is string => Boolean(r && r.startsWith('cld-private://')),
        ),
      ),
    );
    const unreferencedRefs: string[] = [];
    for (const ref of uniqueRefs) {
      const [itemRefCount, receiptRefCount] = await Promise.all([
        this.prisma.orderItem.count({ where: { customArtUrl: ref } }),
        this.prisma.paymentReceipt.count({ where: { receiptUrl: ref } }),
      ]);
      if (itemRefCount === 0 && receiptRefCount === 0) {
        unreferencedRefs.push(ref);
      }
    }

    const cleanedMediaCount = this.mediaService
      ? await this.mediaService.destroyPrivateAssets(unreferencedRefs)
      : 0;

    return {
      deletedCount: orderIds.length,
      cleanedMediaCount,
      prunedProductsCount,
    };
  }
}
