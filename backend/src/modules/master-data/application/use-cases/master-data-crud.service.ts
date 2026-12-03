import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../../prisma/prisma.service';
import { computeZoneDynamicPrice } from '../../domain/zone-pricing.engine';
import {
  CreatePrintZoneDto,
  RecalculateZonePriceDto,
  UpdatePrintZoneDto,
  UpdateTextileColorDto,
  UpdateTextileCutDto,
  UpdateTextileSizeDto,
} from '../dtos/master-data-crud.dtos';

@Injectable()
export class MasterDataCrudService {
  constructor(private readonly prisma: PrismaService) {}

  async listPrintZones(includeInactive = false) {
    return this.prisma.printZone.findMany({
      where: includeInactive ? undefined : { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async recalculatePrice(dto: RecalculateZonePriceDto) {
    const [cut, zone] = await Promise.all([
      dto.cutId
        ? this.prisma.textileCut.findUnique({ where: { id: dto.cutId } })
        : this.prisma.textileCut.findFirst({ orderBy: { createdAt: 'asc' } }),
      dto.zoneId
        ? this.prisma.printZone.findFirst({
            where: { OR: [{ id: dto.zoneId }, { code: dto.zoneId }] },
          })
        : this.prisma.printZone.findFirst({
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
          }),
    ]);

    const breakdown = computeZoneDynamicPrice({
      cutBasePrice: cut?.basePrice,
      cutName: cut?.name,
      grammageGsm: cut?.grammageGsm,
      zoneExtraPrice: zone?.extraPrice,
      zoneCode: zone?.code || dto.zoneId,
      quantity: dto.quantity || 1,
    });

    return {
      cut: cut ? { id: cut.id, name: cut.name, grammageGsm: cut.grammageGsm, basePrice: cut.basePrice } : null,
      zone: zone
        ? { id: zone.id, code: zone.code, label: zone.label, dimensionsCm: zone.dimensionsCm, side: zone.side, extraPrice: zone.extraPrice }
        : null,
      ...breakdown,
    };
  }

  async createPrintZone(dto: CreatePrintZoneDto) {
    const existing = await this.prisma.printZone.findUnique({ where: { code: dto.code.trim() } });
    if (existing) {
      throw new ConflictException(`Ya existe una zona de impresión con el código '${dto.code}'.`);
    }
    return this.prisma.printZone.create({
      data: {
        code: dto.code.trim(),
        label: dto.label.trim(),
        dimensionsCm: dto.dimensionsCm.trim(),
        side: dto.side,
        extraPrice: Number(dto.extraPrice),
        sortOrder: dto.sortOrder ?? 10,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async updatePrintZone(id: string, dto: UpdatePrintZoneDto) {
    const existing = await this.prisma.printZone.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('La zona de impresión no fue encontrada.');
    return this.prisma.printZone.update({
      where: { id },
      data: {
        ...(dto.label !== undefined ? { label: dto.label.trim() } : {}),
        ...(dto.dimensionsCm !== undefined ? { dimensionsCm: dto.dimensionsCm.trim() } : {}),
        ...(dto.side !== undefined ? { side: dto.side } : {}),
        ...(dto.extraPrice !== undefined ? { extraPrice: Number(dto.extraPrice) } : {}),
        ...(dto.sortOrder !== undefined ? { sortOrder: dto.sortOrder } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
  }

  async deletePrintZone(id: string) {
    const existing = await this.prisma.printZone.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('La zona de impresión no fue encontrada.');
    const activeCount = await this.prisma.printZone.count({ where: { isActive: true } });
    if (existing.isActive && activeCount <= 1) {
      throw new ConflictException('Debe existir al menos una zona de impresión activa.');
    }
    await this.prisma.printZone.delete({ where: { id } });
    return { message: `Zona '${existing.label}' eliminada.` };
  }

  async updateColor(id: string, dto: UpdateTextileColorDto) {
    const existing = await this.prisma.textileColor.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('El color textil no fue encontrado.');
    return this.prisma.textileColor.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.hexCode !== undefined ? { hexCode: dto.hexCode.toUpperCase() } : {}),
      },
    });
  }

  private async ensureNoBlockingInventory(
    tx: Prisma.TransactionClient,
    field: 'colorId' | 'cutId' | 'sizeId',
    id: string,
  ): Promise<boolean> {
    const [batchItems, activeStock] = await Promise.all([
      tx.inventoryBatchItem.count({ where: { [field]: id } }),
      tx.inventoryStock.count({ where: { [field]: id, quantity: { not: 0 } } }),
    ]);
    return batchItems > 0 || activeStock > 0;
  }

  private async cleanupMasterStockAndPrefs(
    tx: Prisma.TransactionClient,
    field: 'colorId' | 'cutId' | 'sizeId',
    id: string,
  ): Promise<void> {
    if (field === 'cutId') {
      await tx.user.updateMany({ where: { preferredCutId: id }, data: { preferredCutId: null } });
    } else if (field === 'sizeId') {
      await tx.user.updateMany({ where: { preferredSizeId: id }, data: { preferredSizeId: null } });
    }
    // Elimina filas SKU en 0 generadas automáticamente al crear el atributo maestro
    await tx.inventoryStock.deleteMany({ where: { [field]: id, quantity: 0 } });
  }

  async deleteColor(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.textileColor.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException('El color textil no fue encontrado.');
      const [blockingProducts, orderItems, hasStockOrBatches] = await Promise.all([
        tx.product.count({
          where: {
            colorId: id,
            OR: [{ isActive: true }, { orderItems: { some: {} } }],
          },
        }),
        tx.orderItem.count({ where: { colorId: id } }),
        this.ensureNoBlockingInventory(tx, 'colorId', id),
      ]);
      if (blockingProducts > 0 || orderItems > 0 || hasStockOrBatches) {
        throw new ConflictException(
          `No se puede eliminar '${existing.name}' porque está vinculado a productos activos, pedidos o stock físico mayor a 0.`,
        );
      }
      await tx.product.updateMany({
        where: { colorId: id, isActive: false, orderItems: { none: {} } },
        data: { colorId: null },
      });
      await this.cleanupMasterStockAndPrefs(tx, 'colorId', id);
      await tx.textileColor.delete({ where: { id } });
      return { message: `Color '${existing.name}' eliminado.` };
    });
  }

  async updateCut(id: string, dto: UpdateTextileCutDto) {
    const existing = await this.prisma.textileCut.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('La silueta textil no fue encontrada.');
    return this.prisma.textileCut.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.grammageGsm !== undefined ? { grammageGsm: dto.grammageGsm } : {}),
        ...(dto.basePrice !== undefined ? { basePrice: Number(dto.basePrice) } : {}),
        ...(dto.description !== undefined ? { description: dto.description.trim() || null } : {}),
      },
    });
  }

  async deleteCut(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.textileCut.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException('La silueta textil no fue encontrada.');
      const [blockingProducts, orderItems, hasStockOrBatches] = await Promise.all([
        tx.product.count({
          where: {
            cutId: id,
            OR: [{ isActive: true }, { orderItems: { some: {} } }],
          },
        }),
        tx.orderItem.count({ where: { cutId: id } }),
        this.ensureNoBlockingInventory(tx, 'cutId', id),
      ]);
      if (blockingProducts > 0 || orderItems > 0 || hasStockOrBatches) {
        throw new ConflictException(
          `No se puede eliminar '${existing.name}' porque tiene productos activos, pedidos, lotes o stock físico mayor a 0.`,
        );
      }
      // Limpia productos base inactivos (p. ej. placeholders DTF sin pedidos) antes de eliminar la silueta
      await tx.product.deleteMany({
        where: { cutId: id, isActive: false, orderItems: { none: {} } },
      });
      await this.cleanupMasterStockAndPrefs(tx, 'cutId', id);
      await tx.textileCut.delete({ where: { id } });
      return { message: `Silueta '${existing.name}' eliminada.` };
    });
  }

  async updateSize(id: string, dto: UpdateTextileSizeDto) {
    const existing = await this.prisma.textileSize.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('La talla no fue encontrada.');
    return this.prisma.textileSize.update({
      where: { id },
      data: {
        ...(dto.label !== undefined ? { label: dto.label.trim().toUpperCase() } : {}),
        ...(dto.chestCm !== undefined ? { chestCm: dto.chestCm } : {}),
        ...(dto.lengthCm !== undefined ? { lengthCm: dto.lengthCm } : {}),
        ...(dto.shoulderCm !== undefined ? { shoulderCm: dto.shoulderCm } : {}),
        ...(dto.heightRef !== undefined ? { heightRef: dto.heightRef.trim() || null } : {}),
      },
    });
  }

  async deleteSize(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.textileSize.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException('La talla no fue encontrada.');
      const [productSizes, orderItems, hasStockOrBatches] = await Promise.all([
        tx.productSize.count({ where: { sizeId: id } }),
        tx.orderItem.count({ where: { sizeId: id } }),
        this.ensureNoBlockingInventory(tx, 'sizeId', id),
      ]);
      if (productSizes > 0 || orderItems > 0 || hasStockOrBatches) {
        throw new ConflictException(
          `No se puede eliminar la talla '${existing.label}' porque tiene productos, pedidos o stock físico mayor a 0.`,
        );
      }
      await this.cleanupMasterStockAndPrefs(tx, 'sizeId', id);
      await tx.textileSize.delete({ where: { id } });
      return { message: `Talla '${existing.label}' eliminada.` };
    });
  }
}
