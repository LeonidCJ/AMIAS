import { Injectable, NotFoundException } from '@nestjs/common';
import { TextileCutRepository } from '../../domain/textile-cut.repository';
import { TextileCutEntity } from '../../domain/textile-cut.entity';
import { PrismaService } from '../../../../prisma/prisma.service';
import { FabricGsm } from '../../../../core/value-objects/fabric-gsm.vo';
import { syncSkuMatrixForMaster } from './sku-matrix-sync.helper';

@Injectable()
export class PrismaTextileCutRepository implements TextileCutRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(cut: TextileCutEntity): Promise<TextileCutEntity> {
    const record = await this.prisma.textileCut.create({
      data: {
        name: cut.name,
        grammageGsm: cut.grammageGsm.getValue(),
        basePrice: cut.basePrice,
        description: cut.description,
      },
    });
    await syncSkuMatrixForMaster(this.prisma, { cutId: record.id });
    return new TextileCutEntity(
      record.id,
      record.name,
      new FabricGsm(record.grammageGsm),
      record.description,
      record.createdAt,
      record.basePrice,
    );
  }

  async findAll(): Promise<TextileCutEntity[]> {
    const records = await this.prisma.textileCut.findMany({ orderBy: { createdAt: 'desc' } });
    return records.map(
      (r) =>
        new TextileCutEntity(r.id, r.name, new FabricGsm(r.grammageGsm), r.description, r.createdAt, r.basePrice),
    );
  }

  async replenishStock(
    cutId: string,
    colorId: string,
    sizeId: string,
    quantity: number,
  ): Promise<any> {
    const [cut, color, size] = await Promise.all([
      this.prisma.textileCut.findUnique({ where: { id: cutId } }),
      this.prisma.textileColor.findUnique({ where: { id: colorId } }),
      this.prisma.textileSize.findUnique({ where: { id: sizeId } }),
    ]);

    if (!cut || !color || !size) {
      throw new NotFoundException('El corte, color o talla especificado no existe.');
    }

    return this.prisma.inventoryStock.upsert({
      where: {
        cutId_colorId_sizeId: { cutId, colorId, sizeId },
      },
      update: {
        quantity: { increment: quantity },
      },
      create: {
        cutId,
        colorId,
        sizeId,
        quantity,
      },
      include: {
        cut: true,
        color: true,
        size: true,
      },
    });
  }
}
