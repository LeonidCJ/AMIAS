import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus as PrismaOrderStatus } from '@prisma/client';
import {
  ProductRepository,
  ProductSaveVariantsInput,
  UpdateProductDiscountInput,
  UpdateProductInput,
} from '../../domain/product.repository';
import { ProductEntity } from '../../domain/product.entity';
import { PrismaService } from '../../../../prisma/prisma.service';
import { PRODUCT_INCLUDE, mapProductRecordToDomain } from './product-prisma.mapper';

@Injectable()
export class PrismaProductRepository implements ProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(
    product: ProductEntity,
    sizeIds: string[],
    variants?: ProductSaveVariantsInput,
  ): Promise<ProductEntity> {
    const cutIds = Array.from(new Set([...(variants?.cutIds || []), product.cutId].filter(Boolean)));
    const colorVariants = variants?.colorVariants || [];

    const record = await this.prisma.product.create({
      data: {
        name: product.name,
        description: product.description,
        basePrice: product.basePrice,
        discountPercent: product.discountPercent,
        concertEventId: product.concertEventId || null,
        cutId: product.cutId,
        ...(product.colorId ? { colorId: product.colorId } : {}),
        imageUrl: product.imageUrl,
        galleryImages: variants?.galleryImages ?? product.galleryImages ?? [],
        isActive: product.isActive,
        sizes: { create: sizeIds.map((sizeId) => ({ size: { connect: { id: sizeId } } })) },
        cuts: { create: cutIds.map((cutId) => ({ cut: { connect: { id: cutId } } })) },
        ...(colorVariants.length > 0
          ? {
              colorVariants: {
                create: colorVariants.map((v, idx) => ({
                  color: { connect: { id: v.colorId } },
                  imageUrl: v.imageUrl || v.galleryImages?.[0] || null,
                  galleryImages:
                    v.galleryImages && v.galleryImages.length > 0
                      ? v.galleryImages
                      : v.imageUrl
                        ? [v.imageUrl]
                        : [],
                  sortOrder: idx,
                })),
              },
            }
          : {}),
      },
      include: PRODUCT_INCLUDE,
    });

    return mapProductRecordToDomain(record);
  }

  async findAllActive(): Promise<ProductEntity[]> {
    const [records, soldMap] = await Promise.all([
      this.prisma.product.findMany({
        where: { isActive: true },
        include: PRODUCT_INCLUDE,
        orderBy: { createdAt: 'desc' },
      }),
      this.getSoldUnitsByProduct(),
    ]);

    return records.map((record) => mapProductRecordToDomain(record, soldMap.get(record.id) ?? 0));
  }

  async findBestSellers(limit = 3): Promise<ProductEntity[]> {
    const products = await this.findAllActive();
    return [...products]
      .sort((a, b) => b.soldUnits - a.soldUnits || b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, Math.max(1, limit));
  }

  private async getSoldUnitsByProduct(): Promise<Map<string, number>> {
    const grouped = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      where: { order: { status: { not: PrismaOrderStatus.CANCELLED } } },
      _sum: { quantity: true },
    });
    return new Map(grouped.map((row) => [row.productId, Number(row._sum.quantity ?? 0)]));
  }

  async findById(id: string): Promise<ProductEntity | null> {
    const record = await this.prisma.product.findUnique({ where: { id }, include: PRODUCT_INCLUDE });
    return record ? mapProductRecordToDomain(record) : null;
  }

  async updateById(id: string, input: UpdateProductInput): Promise<ProductEntity> {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`La prenda con ID '${id}' no fue encontrada.`);
    }

    const nextCutIds =
      input.cutIds && input.cutIds.length > 0
        ? Array.from(new Set(input.cutIds.filter(Boolean)))
        : input.cutId
          ? [input.cutId]
          : undefined;

    const updated = await this.prisma.$transaction(async (tx) => {
      if (input.sizeIds && input.sizeIds.length > 0) {
        await tx.productSize.deleteMany({ where: { productId: id } });
      }
      if (nextCutIds && nextCutIds.length > 0) {
        await tx.productCut.deleteMany({ where: { productId: id } });
      }
      if (input.colorVariants !== undefined) {
        await tx.productColorVariant.deleteMany({ where: { productId: id } });
      }
      return tx.product.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.basePrice !== undefined ? { basePrice: Number(input.basePrice) } : {}),
          ...(input.discountPercent !== undefined ? { discountPercent: Number(input.discountPercent) } : {}),
          ...(input.concertEventId !== undefined ? { concertEventId: input.concertEventId || null } : {}),
          ...(nextCutIds?.[0] ? { cutId: nextCutIds[0] } : {}),
          ...(input.colorId !== undefined ? { colorId: input.colorId || null } : {}),
          ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl || null } : {}),
          ...(input.galleryImages !== undefined ? { galleryImages: input.galleryImages } : {}),
          ...(input.sizeIds && input.sizeIds.length > 0
            ? { sizes: { create: input.sizeIds.map((sizeId) => ({ size: { connect: { id: sizeId } } })) } }
            : {}),
          ...(nextCutIds && nextCutIds.length > 0
            ? { cuts: { create: nextCutIds.map((cutId) => ({ cut: { connect: { id: cutId } } })) } }
            : {}),
          ...(input.colorVariants && input.colorVariants.length > 0
            ? {
                colorVariants: {
                  create: input.colorVariants.map((v, idx) => ({
                    color: { connect: { id: v.colorId } },
                    imageUrl: v.imageUrl || v.galleryImages?.[0] || null,
                    galleryImages:
                      v.galleryImages && v.galleryImages.length > 0
                        ? v.galleryImages
                        : v.imageUrl
                          ? [v.imageUrl]
                          : [],
                    sortOrder: idx,
                  })),
                },
              }
            : {}),
        },
        include: PRODUCT_INCLUDE,
      });
    });

    return mapProductRecordToDomain(updated);
  }

  async updateDiscount(
    id: string,
    input: number | UpdateProductDiscountInput,
  ): Promise<ProductEntity> {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`La prenda con ID '${id}' no fue encontrada.`);
    }

    const payload: UpdateProductDiscountInput =
      typeof input === 'number' ? { discountPercent: input, promotionalPrice: null } : input;

    let nextDiscountPercent = existing.discountPercent;
    let nextPromotionalPrice: number | null = null;

    if (payload.promotionalPrice !== undefined && payload.promotionalPrice !== null) {
      const target = Number(Number(payload.promotionalPrice).toFixed(2));
      if (target <= 0 || target >= existing.basePrice) {
        if (target === 0) {
          nextDiscountPercent = 0;
          nextPromotionalPrice = null;
        } else {
          throw new BadRequestException(
            'El precio promocional debe ser mayor a S/ 0 y menor al precio base.',
          );
        }
      } else {
        const minAllowed = Number((existing.basePrice * 0.1).toFixed(2));
        if (target < minAllowed) {
          throw new BadRequestException(
            `El descuento máximo permitido es 90% (mínimo S/ ${minAllowed.toFixed(2)}).`,
          );
        }
        nextPromotionalPrice = target;
        nextDiscountPercent = Math.max(
          1,
          Math.min(90, Math.round((1 - target / existing.basePrice) * 100)),
        );
      }
    } else {
      nextDiscountPercent = Math.max(0, Math.min(90, Math.round(Number(payload.discountPercent ?? 0))));
      nextPromotionalPrice = null;
    }

    const updated = await this.prisma.product.update({
      where: { id },
      data: { discountPercent: nextDiscountPercent, promotionalPrice: nextPromotionalPrice },
      include: PRODUCT_INCLUDE,
    });
    return mapProductRecordToDomain(updated);
  }

  async deleteById(id: string): Promise<{ mode: 'deleted' | 'archived'; productName: string }> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({ where: { id }, select: { id: true, name: true } });
      if (!existing) throw new NotFoundException('La prenda no fue encontrada.');

      const activeOrderItemsCount = await tx.orderItem.count({
        where: {
          productId: id,
          order: {
            status: {
              notIn: [PrismaOrderStatus.COMPLETED, PrismaOrderStatus.CANCELLED],
            },
          },
        },
      });
      if (activeOrderItemsCount > 0) {
        throw new ConflictException(
          `No se puede quitar '${existing.name}' porque tiene ${activeOrderItemsCount} pedido(s) activo(s) o en producción. Finaliza esos pedidos primero.`,
        );
      }

      const totalOrderItemsCount = await tx.orderItem.count({ where: { productId: id } });
      if (totalOrderItemsCount > 0) {
        await tx.product.update({
          where: { id },
          data: { isActive: false },
        });
        return { mode: 'archived', productName: existing.name };
      }

      await tx.productSize.deleteMany({ where: { productId: id } });
      await tx.productCut.deleteMany({ where: { productId: id } });
      await tx.productColorVariant.deleteMany({ where: { productId: id } });
      await tx.product.delete({ where: { id } });
      return { mode: 'deleted', productName: existing.name };
    });
  }
}
