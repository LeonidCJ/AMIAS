import { UnprocessableEntityException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { OrderEntity, OrderItemEntity } from '../../domain/order.entity';
import { DomainException } from '../../../../core/exceptions/domain.exception';
import { computeZoneDynamicPrice } from '../../../master-data/domain/zone-pricing.engine';
import { ResolvedCatalogOrderItems } from '../../domain/order.repository';
import { sanitizeOrderArtUrl } from './custom-dtf-product.helper';

export class OrderPrismaMapper {
  static getCustomUnitPrice(
    cutName?: string | null,
    grammageGsm?: number | null,
    zoneId?: string,
    cutBasePrice?: number | null,
    zoneExtraPrice?: number | null,
    quantity = 1,
  ): number {
    return computeZoneDynamicPrice({
      cutBasePrice,
      cutName,
      grammageGsm,
      zoneExtraPrice,
      zoneCode: zoneId,
      quantity,
    }).unitPrice;
  }

  static toDomain(record: any): OrderEntity {
    const items: OrderItemEntity[] = (record.items || []).map((i: any) => ({
      id: i.id,
      productId: i.productId,
      productName: i.product?.name,
      cutId: i.cutId ?? i.product?.cutId ?? null,
      cutName: i.cut?.name ?? i.product?.cut?.name ?? null,
      sizeId: i.sizeId,
      sizeLabel: i.size?.label,
      colorId: i.colorId ?? i.product?.colorId ?? null,
      colorName: i.color?.name ?? i.product?.color?.name ?? null,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      isCustomDtf: Boolean(i.isCustomDtf || i.customArtUrl || i.customPlacementJson),
      customArtUrl: i.customArtUrl ?? null,
      customPlacementJson: i.customPlacementJson ?? null,
    }));

    return new OrderEntity(
      record.id,
      record.orderNumber,
      record.customerName,
      record.customerPhone,
      record.totalAmount,
      record.status as OrderStatus,
      items,
      record.createdAt,
      record.updatedAt,
      record.shippingCost ?? 0,
      (record.deliveryMode as 'LIMA_COURIER' | 'SHALOM') || 'LIMA_COURIER',
      record.deliveryDistrict ?? null,
      record.deliveryAddress ?? null,
      record.deliveryReference ?? null,
      record.recipientDni ?? null,
      record.recipientFullName ?? null,
      record.recipientPhone ?? null,
      record.shalomAgencyAddress ?? null,
    );
  }

  private static normalizePlacementSpec(
    raw: Record<string, unknown> | undefined,
    meta: {
      cutId?: string;
      cutName?: string;
      grammageGsm?: number;
      colorId?: string | null;
      colorName?: string | null;
      sizeId: string;
      sizeLabel: string;
      zoneCode: string;
      zoneLabel?: string;
      zoneSide?: string;
    },
  ): Record<string, unknown> | null {
    if (!raw && !meta.cutId) return null;
    const src = raw || {};
    const rawSide = String(meta.zoneSide || src.side || 'FRONT').toUpperCase();
    const zoneCode = meta.zoneCode || String(src.zoneId || 'chest_a4');
    const minRecommendedPx = zoneCode === 'pocket_10x10' ? 500 : zoneCode === 'chest_a4' ? 1000 : 1400;
    const widthPx = typeof src.artworkWidthPx === 'number' ? src.artworkWidthPx : null;
    const heightPx = typeof src.artworkHeightPx === 'number' ? src.artworkHeightPx : null;
    const lowResWarning =
      typeof src.lowResWarning === 'boolean'
        ? src.lowResWarning
        : widthPx !== null && widthPx > 0
          ? widthPx < minRecommendedPx
          : false;

    return {
      ...src,
      cutId: meta.cutId || (src.cutId as string | undefined) || null,
      cutName: meta.cutName || (src.cutName as string | undefined) || null,
      grammageGsm: meta.grammageGsm ?? (src.grammageGsm as number | undefined) ?? null,
      colorId: meta.colorId ?? null,
      colorName: meta.colorName || (src.colorName as string | undefined) || null,
      sizeId: meta.sizeId,
      sizeLabel: meta.sizeLabel,
      zoneId: zoneCode,
      zoneLabel: meta.zoneLabel || (src.zoneLabel as string | undefined) || zoneCode,
      side: rawSide === 'BACK' ? 'BACK' : 'FRONT',
      x: typeof src.x === 'number' ? Number(src.x.toFixed(2)) : 50,
      y: typeof src.y === 'number' ? Number(src.y.toFixed(2)) : 50,
      scale: typeof src.scale === 'number' ? Math.max(0.2, Math.min(2, Number(src.scale.toFixed(2)))) : 1,
      rotation: typeof src.rotation === 'number' ? Math.max(-180, Math.min(180, Math.round(src.rotation))) : 0,
      artworkName: (src.artworkName as string | undefined) || null,
      artworkWidthPx: widthPx,
      artworkHeightPx: heightPx,
      minRecommendedPx,
      lowResWarning,
    };
  }

  static mapAndCalculateCatalogItems(
    items: {
      productId?: string;
      sizeId: string;
      quantity: number;
      isCustomDtf?: boolean;
      resolvedCut?: { id: string; name: string; grammageGsm: number; basePrice?: number };
      resolvedZone?: { id: string; code: string; label?: string; side?: string; extraPrice?: number } | null;
      resolvedColorName?: string;
      resolvedCustomProductId?: string;
      cutId?: string;
      zoneId?: string;
      colorId?: string;
      customArtUrl?: string;
      customPlacement?: Record<string, unknown>;
    }[],
    products: any[],
    allSizes: any[],
  ): ResolvedCatalogOrderItems {
    const productMap = new Map(products.map((p) => [p.id, p]));
    const sizeByIdMap = new Map(allSizes.map((s) => [s.id, s]));
    const sizeByLabelMap = new Map(allSizes.map((s) => [s.label.toUpperCase(), s]));

    let totalAmount = 0;
    const itemsData = items.map((item) => {
      let resolvedSize = sizeByIdMap.get(item.sizeId);
      if (!resolvedSize) {
        const cleanedLabel = item.sizeId.replace(/^size-/i, '').toUpperCase();
        resolvedSize = sizeByLabelMap.get(cleanedLabel);
      }
      if (!resolvedSize) {
        throw new DomainException(
          `La talla seleccionada ('${item.sizeId}') no existe en el catálogo maestro.`,
        );
      }

      const safeArtUrl = sanitizeOrderArtUrl(item.customArtUrl);

      if (item.isCustomDtf && item.resolvedCustomProductId) {
        const unitPrice = OrderPrismaMapper.getCustomUnitPrice(
          item.resolvedCut?.name,
          item.resolvedCut?.grammageGsm,
          item.resolvedZone?.code || item.zoneId,
          item.resolvedCut?.basePrice,
          item.resolvedZone?.extraPrice,
          item.quantity,
        );
        totalAmount += unitPrice * item.quantity;
        return {
          productId: item.resolvedCustomProductId,
          cutId: item.resolvedCut?.id || null,
          sizeId: resolvedSize.id,
          colorId: item.colorId || null,
          quantity: item.quantity,
          unitPrice,
          isCustomDtf: true,
          customArtUrl: safeArtUrl,
          customPlacementJson: OrderPrismaMapper.normalizePlacementSpec(item.customPlacement, {
            cutId: item.resolvedCut?.id,
            cutName: item.resolvedCut?.name,
            grammageGsm: item.resolvedCut?.grammageGsm,
            colorId: item.colorId || null,
            colorName: item.resolvedColorName || null,
            sizeId: resolvedSize.id,
            sizeLabel: resolvedSize.label,
            zoneCode: item.resolvedZone?.code || item.zoneId || 'chest_a4',
            zoneLabel: item.resolvedZone?.label,
            zoneSide: item.resolvedZone?.side,
          }),
        };
      }

      const product = item.productId ? productMap.get(item.productId) : null;
      if (!product || product.isActive === false) {
        throw new DomainException(
          `El producto con ID '${item.productId || ''}' no existe o ya no está disponible.`,
        );
      }

      const promo = product.promotionalPrice != null ? Number(product.promotionalPrice) : null;
      const discount = Math.max(0, Math.min(90, Number(product.discountPercent || 0)));
      const unitPrice =
        promo && promo > 0 && promo < product.basePrice
          ? Number(promo.toFixed(2))
          : discount > 0
            ? Number((product.basePrice * (1 - discount / 100)).toFixed(2))
            : product.basePrice;
      totalAmount += unitPrice * item.quantity;

    const allowedCutIds: string[] = (product.cuts || []).map((c: any) => c.cutId || c.id).filter(Boolean);
      const resolvedCutId =
        item.cutId && (allowedCutIds.length === 0 || allowedCutIds.includes(item.cutId))
          ? item.cutId
          : product.cutId || allowedCutIds[0] || null;
      const allowedColorIds: string[] = (product.colorVariants || []).map((v: any) => v.colorId).filter(Boolean);
      const resolvedColorId =
        item.colorId && (allowedColorIds.length === 0 || allowedColorIds.includes(item.colorId))
          ? item.colorId
          : product.colorId || allowedColorIds[0] || null;

      return {
        productId: product.id,
        cutId: resolvedCutId,
        sizeId: resolvedSize.id,
        colorId: resolvedColorId,
        quantity: item.quantity,
        unitPrice,
        isCustomDtf: Boolean(safeArtUrl || item.customPlacement),
        customArtUrl: safeArtUrl,
        customPlacementJson: item.customPlacement || null,
      };
    });

    return { totalAmount, itemsData };
  }

  static async deductInventoryStockInTx(tx: any, orderItems: any[]): Promise<void> {
    const defaultColor = await tx.textileColor.findFirst({
      where: { name: { contains: 'Negro' } },
    });

    const fallbackColorId = defaultColor?.id || (await tx.textileColor.findFirst())?.id;
    if (!fallbackColorId) {
      throw new UnprocessableEntityException(
        'No hay colores reactivos registrados en el catálogo maestro.',
      );
    }

    for (const item of orderItems) {
      const cutId = item.cutId || item.product.cutId;
      const colorId = item.colorId || item.product?.colorId || fallbackColorId;
      const sizeId = item.sizeId;

      const updated = await tx.inventoryStock.updateMany({
        where: { cutId, colorId, sizeId, quantity: { gte: item.quantity } },
        data: { quantity: { decrement: item.quantity } },
      });

      if (updated.count === 0) {
        const stock = await tx.inventoryStock.findUnique({
          where: { cutId_colorId_sizeId: { cutId, colorId, sizeId } },
        });
        const currentQty = stock?.quantity || 0;
        const cutLabel = item.cut?.name || item.product?.cut?.name || 'Polo';
        const colorLabel = item.color?.name || item.product?.color?.name;
        const suffix = colorLabel ? ` · ${colorLabel}` : '';
        throw new UnprocessableEntityException(
          `Quiebre de stock: Faltan existencias para Talla ${item.size.label} (${cutLabel}${suffix}). Disponible: ${currentQty} und, Solicitado: ${item.quantity} und.`,
        );
      }
    }
  }

  static async revertInventoryStockInTx(tx: any, orderItems: any[]): Promise<void> {
    const defaultColor = await tx.textileColor.findFirst({ where: { name: { contains: 'Negro' } } });
    const fallbackColorId = defaultColor?.id || (await tx.textileColor.findFirst())?.id;
    if (!fallbackColorId) return;

    for (const item of orderItems) {
      const cutId = item.cutId || item.product?.cutId;
      const colorId = item.colorId || item.product?.colorId || fallbackColorId;
      const sizeId = item.sizeId;
      if (!cutId || !colorId || !sizeId) continue;

      await tx.inventoryStock.upsert({
        where: { cutId_colorId_sizeId: { cutId, colorId, sizeId } },
        update: { quantity: { increment: item.quantity } },
        create: { cutId, colorId, sizeId, quantity: item.quantity },
      });
    }
  }
}
