import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus as PrismaOrderStatus } from '@prisma/client';
import { ProductRepository, UpdateProductDiscountInput, UpdateProductInput } from '../../domain/product.repository';
import { ProductEntity, ProductSizeRelation } from '../../domain/product.entity';
import { PrismaService } from '../../../../prisma/prisma.service';

const PRODUCT_INCLUDE = {
  concertEvent: true,
  cut: true,
  color: true,
  sizes: {
    include: {
      size: true,
    },
  },
};

@Injectable()
export class PrismaProductRepository implements ProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(product: ProductEntity, sizeIds: string[]): Promise<ProductEntity> {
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
        isActive: product.isActive,
        sizes: {
          create: sizeIds.map((sizeId) => ({
            size: { connect: { id: sizeId } },
          })),
        },
      },
      include: PRODUCT_INCLUDE,
    });

    return this.toDomain(record);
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

    return records.map((record) => this.toDomain(record, soldMap.get(record.id) ?? 0));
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
      where: {
        order: {
          status: { not: PrismaOrderStatus.CANCELLED },
        },
      },
      _sum: { quantity: true },
    });

    return new Map(
      grouped.map((row) => [row.productId, Number(row._sum.quantity ?? 0)]),
    );
  }

  async findById(id: string): Promise<ProductEntity | null> {
    const record = await this.prisma.product.findUnique({
      where: { id },
      include: PRODUCT_INCLUDE,
    });

    if (!record) return null;
    return this.toDomain(record);
  }

  async updateById(id: string, input: UpdateProductInput): Promise<ProductEntity> {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`La prenda con ID '${id}' no fue encontrada.`);
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      if (input.sizeIds && input.sizeIds.length > 0) {
        await tx.productSize.deleteMany({ where: { productId: id } });
      }
      return tx.product.update({
        where: { id },
        data: {
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.basePrice !== undefined ? { basePrice: Number(input.basePrice) } : {}),
          ...(input.discountPercent !== undefined ? { discountPercent: Number(input.discountPercent) } : {}),
          ...(input.concertEventId !== undefined ? { concertEventId: input.concertEventId || null } : {}),
          ...(input.cutId !== undefined ? { cutId: input.cutId } : {}),
          ...(input.colorId !== undefined ? { colorId: input.colorId || null } : {}),
          ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl || null } : {}),
          ...(input.sizeIds && input.sizeIds.length > 0
            ? {
                sizes: {
                  create: input.sizeIds.map((sizeId) => ({ size: { connect: { id: sizeId } } })),
                },
              }
            : {}),
        },
        include: PRODUCT_INCLUDE,
      });
    });

    return this.toDomain(updated);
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
      data: {
        discountPercent: nextDiscountPercent,
        promotionalPrice: nextPromotionalPrice,
      },
      include: PRODUCT_INCLUDE,
    });

    return this.toDomain(updated);
  }

  async deleteById(id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const existing = await tx.product.findUnique({ where: { id }, select: { id: true, name: true } });
      if (!existing) {
        throw new NotFoundException('La prenda no fue encontrada.');
      }

      const orderItemsCount = await tx.orderItem.count({ where: { productId: id } });
      if (orderItemsCount > 0) {
        throw new ConflictException(
          `No se puede eliminar '${existing.name}' porque tiene pedidos registrados. Puedes desactivarla desde edición.`,
        );
      }

      await tx.productSize.deleteMany({ where: { productId: id } });
      await tx.product.delete({ where: { id } });
    });
  }

  private toDomain(record: any, soldUnits = 0): ProductEntity {
    const sizeRelations: ProductSizeRelation[] = (record.sizes || []).map((ps: any) => ({
      sizeId: ps.sizeId || ps.size?.id,
      label: ps.size?.label,
      chestCm: ps.size?.chestCm,
      lengthCm: ps.size?.lengthCm,
    }));

    return new ProductEntity(
      record.id,
      record.name,
      record.description,
      record.basePrice,
      record.concertEventId,
      record.cutId,
      sizeRelations.map((s) => s.sizeId),
      record.imageUrl,
      record.isActive,
      record.createdAt,
      record.updatedAt,
      record.concertEvent
        ? {
            id: record.concertEvent.id,
            name: record.concertEvent.name,
            venue: record.concertEvent.venue,
          }
        : undefined,
      record.cut
        ? {
            id: record.cut.id,
            name: record.cut.name,
            grammageGsm: record.cut.grammageGsm,
          }
        : undefined,
      sizeRelations,
      record.discountPercent ?? 0,
      soldUnits,
      record.colorId ?? null,
      record.color
        ? {
            id: record.color.id,
            name: record.color.name,
            hexCode: record.color.hexCode,
          }
        : undefined,
      record.promotionalPrice ?? null,
    );
  }
}
