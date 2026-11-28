import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  InventoryRepository,
  RegisterBatchInflowInput,
  RegisterBatchInflowOutput,
  RegisteredBatchItemOutput,
  TextileColorParameter,
  TextileCutParameter,
  TextileSizeParameter,
} from '../../domain/inventory.repository';
import {
  StockMonitorItem,
  buildSkuCode,
  evaluateStockHealth,
} from '../../domain/inventory-stock.entity';

@Injectable()
export class PrismaInventoryRepository implements InventoryRepository, OnModuleInit {
  private tablesEnsured = false;

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    await this.ensureBatchTables();
  }

  /**
   * Garantiza la existencia de las tablas de auditoría de lotes (`inventory_batches`
   * e `inventory_batch_items`) en PostgreSQL sin interrumpir el arranque.
   */
  private async ensureBatchTables(): Promise<void> {
    if (this.tablesEnsured) return;
    try {
      await this.prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "inventory_batches" (
          "id" TEXT NOT NULL,
          "batchNumber" TEXT NOT NULL,
          "supplier" TEXT NOT NULL,
          "notes" TEXT,
          "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "inventory_batches_pkey" PRIMARY KEY ("id")
        );
      `);
      await this.prisma.$executeRawUnsafe(`
        CREATE UNIQUE INDEX IF NOT EXISTS "inventory_batches_batchNumber_key"
        ON "inventory_batches"("batchNumber");
      `);
      await this.prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "inventory_batch_items" (
          "id" TEXT NOT NULL,
          "batchId" TEXT NOT NULL,
          "cutId" TEXT NOT NULL,
          "colorId" TEXT NOT NULL,
          "sizeId" TEXT NOT NULL,
          "quantity" INTEGER NOT NULL,
          "unitCost" DECIMAL(10,2),
          CONSTRAINT "inventory_batch_items_pkey" PRIMARY KEY ("id"),
          CONSTRAINT "inventory_batch_items_batchId_fkey"
            FOREIGN KEY ("batchId") REFERENCES "inventory_batches"("id")
            ON DELETE CASCADE ON UPDATE CASCADE,
          CONSTRAINT "inventory_batch_items_cutId_fkey"
            FOREIGN KEY ("cutId") REFERENCES "textile_cuts"("id")
            ON DELETE RESTRICT ON UPDATE CASCADE,
          CONSTRAINT "inventory_batch_items_colorId_fkey"
            FOREIGN KEY ("colorId") REFERENCES "textile_colors"("id")
            ON DELETE RESTRICT ON UPDATE CASCADE,
          CONSTRAINT "inventory_batch_items_sizeId_fkey"
            FOREIGN KEY ("sizeId") REFERENCES "textile_sizes"("id")
            ON DELETE RESTRICT ON UPDATE CASCADE
        );
      `);
      this.tablesEnsured = true;
    } catch {
      // Si la BD aún no está conectada al instanciar, se reintentará en la primera operación
    }
  }

  async findAllStocks(): Promise<StockMonitorItem[]> {
    const rows = await this.prisma.inventoryStock.findMany({
      include: {
        cut: true,
        color: true,
        size: true,
      },
      orderBy: [{ quantity: 'asc' }, { updatedAt: 'desc' }],
    });

    return rows.map((row) => {
      const sku = buildSkuCode(row.cut.name, row.color.name, row.size.label);
      const { isCritical, statusLabel } = evaluateStockHealth(row.quantity);

      return {
        id: row.id,
        sku,
        cutId: row.cutId,
        cutName: row.cut.name,
        grammageGsm: row.cut.grammageGsm,
        colorId: row.colorId,
        colorName: row.color.name,
        colorHex: row.color.hexCode,
        sizeId: row.sizeId,
        sizeLabel: row.size.label,
        chestCm: row.size.chestCm,
        lengthCm: row.size.lengthCm,
        shoulderCm: row.size.shoulderCm,
        quantity: row.quantity,
        isCritical,
        statusLabel,
        updatedAt: row.updatedAt,
      };
    });
  }

  async countBatchesInCurrentMonth(): Promise<number> {
    await this.ensureBatchTables();
    try {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const result = await this.prisma.$queryRaw<{ count: bigint }[]>`
        SELECT COUNT(*)::bigint AS count
        FROM "inventory_batches"
        WHERE "receivedAt" >= ${startOfMonth}
      `;
      return Number(result[0]?.count ?? 0);
    } catch {
      return 0;
    }
  }

  async registerBatchInflowTransaction(
    input: RegisterBatchInflowInput,
  ): Promise<RegisterBatchInflowOutput> {
    await this.ensureBatchTables();

    return this.prisma.$transaction(async (tx) => {
      // a. Verificar que el batchNumber no exista previamente (si es LOTE-DEFICIT auto-genera sufijo único)
      let finalBatchNumber = input.batchNumber;
      const existingBatch = await tx.$queryRaw<{ id: string }[]>`
        SELECT "id" FROM "inventory_batches"
        WHERE "batchNumber" = ${finalBatchNumber}
        LIMIT 1
      `;

      if (existingBatch.length > 0) {
        if (finalBatchNumber.startsWith('LOTE-DEF-') || finalBatchNumber.startsWith('LOTE-DEFICIT-')) {
          finalBatchNumber = `${finalBatchNumber}-${String(Math.floor(100 + Math.random() * 900))}`;
        } else {
          throw new ConflictException(
            `El número de lote '${input.batchNumber}' ya fue registrado previamente en el almacén.`,
          );
        }
      }

      // b. Crear registro cabecera InventoryBatch
      const batchId = crypto.randomUUID();
      const receivedAt = new Date();
      await tx.$executeRaw`
        INSERT INTO "inventory_batches" ("id", "batchNumber", "supplier", "notes", "receivedAt", "createdAt")
        VALUES (${batchId}, ${finalBatchNumber}, ${input.supplier}, ${input.notes ?? null}, ${receivedAt}, ${receivedAt})
      `;

      const updatedStocks: RegisteredBatchItemOutput[] = [];
      let totalUnitsAdded = 0;

      // c. Procesar cada ítem: validar existencia maestra, insertar auditoría e incrementar stock atómicamente
      for (const item of input.items) {
        const [cut, color, size] = await Promise.all([
          tx.textileCut.findUnique({ where: { id: item.cutId } }),
          tx.textileColor.findUnique({ where: { id: item.colorId } }),
          tx.textileSize.findUnique({ where: { id: item.sizeId } }),
        ]);

        if (!cut) {
          throw new NotFoundException(`No existe la silueta/corte textil con ID '${item.cutId}'.`);
        }
        if (!color) {
          throw new NotFoundException(`No existe el color reactivo con ID '${item.colorId}'.`);
        }
        if (!size) {
          throw new NotFoundException(`No existe la talla textil con ID '${item.sizeId}'.`);
        }

        const batchItemId = crypto.randomUUID();
        const unitCostVal = item.unitCost !== undefined ? item.unitCost : null;

        await tx.$executeRaw`
          INSERT INTO "inventory_batch_items" ("id", "batchId", "cutId", "colorId", "sizeId", "quantity", "unitCost")
          VALUES (${batchItemId}, ${batchId}, ${item.cutId}, ${item.colorId}, ${item.sizeId}, ${item.quantity}, ${unitCostVal})
        `;

        const upsertedStock = await tx.inventoryStock.upsert({
          where: {
            cutId_colorId_sizeId: {
              cutId: item.cutId,
              colorId: item.colorId,
              sizeId: item.sizeId,
            },
          },
          update: {
            quantity: { increment: item.quantity },
          },
          create: {
            cutId: item.cutId,
            colorId: item.colorId,
            sizeId: item.sizeId,
            quantity: item.quantity,
          },
        });

        totalUnitsAdded += item.quantity;

        updatedStocks.push({
          id: upsertedStock.id,
          cutId: cut.id,
          cutName: cut.name,
          colorId: color.id,
          colorName: color.name,
          colorHex: color.hexCode,
          sizeId: size.id,
          sizeLabel: size.label,
          quantityAdded: item.quantity,
          unitCost: unitCostVal,
          newStockQuantity: upsertedStock.quantity,
          sku: buildSkuCode(cut.name, color.name, size.label),
        });
      }

      return {
        batch: {
          id: batchId,
          batchNumber: finalBatchNumber,
          supplier: input.supplier,
          notes: input.notes ?? null,
          receivedAt,
          totalUnitsAdded,
          totalSkusUpdated: updatedStocks.length,
        },
        updatedStocks,
      };
    });
  }

  async findAllCuts(): Promise<TextileCutParameter[]> {
    const cuts = await this.prisma.textileCut.findMany({
      orderBy: { name: 'asc' },
    });
    return cuts.map((c) => ({
      id: c.id,
      name: c.name,
      grammageGsm: c.grammageGsm,
      description: c.description,
    }));
  }

  async findAllColors(): Promise<TextileColorParameter[]> {
    const colors = await this.prisma.textileColor.findMany({
      orderBy: { name: 'asc' },
    });
    return colors.map((c) => ({
      id: c.id,
      name: c.name,
      hexCode: c.hexCode,
    }));
  }

  async findAllSizes(): Promise<TextileSizeParameter[]> {
    const sizes = await this.prisma.textileSize.findMany({
      orderBy: { chestCm: 'asc' },
    });
    return sizes.map((s) => ({
      id: s.id,
      label: s.label,
      chestCm: s.chestCm,
      lengthCm: s.lengthCm,
      shoulderCm: s.shoulderCm,
      heightRef: s.heightRef,
    }));
  }
}
