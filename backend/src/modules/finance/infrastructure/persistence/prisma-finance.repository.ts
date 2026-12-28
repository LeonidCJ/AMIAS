import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  CreateFinanceEntryInput,
  FinanceRepository,
} from '../../domain/finance.repository';
import {
  FinanceBatchPurchaseData,
  FinanceCategoryValue,
  FinanceEntryEntity,
  FinanceEntryTypeValue,
  FinanceOrderData,
} from '../../domain/finance-entry.entity';
import { roundMoney } from '../../domain/finance-calculator.util';

@Injectable()
export class PrismaFinanceRepository implements FinanceRepository {
  constructor(private readonly prisma: PrismaService) {}

  private buildDateFilter(from: Date | null, to: Date | null) {
    if (!from && !to) return undefined;
    return {
      ...(from ? { gte: from } : {}),
      ...(to ? { lte: to } : {}),
    };
  }

  async findOrdersInRange(
    from: Date | null,
    to: Date | null,
  ): Promise<FinanceOrderData[]> {
    const dateFilter = this.buildDateFilter(from, to);
    const records = await this.prisma.order.findMany({
      where: dateFilter ? { createdAt: dateFilter } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        paymentReceipt: {
          select: { operationCode: true },
        },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                concertEvent: {
                  select: { id: true, name: true },
                },
                cut: {
                  select: { name: true },
                },
              },
            },
            cut: {
              select: { name: true },
            },
            size: {
              select: { label: true },
            },
          },
        },
      },
    });

    return records.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      status: order.status,
      totalAmount: Number(order.totalAmount || 0),
      shippingCost: Number(order.shippingCost || 0),
      deliveryMode: order.deliveryMode,
      operationCode: order.paymentReceipt?.operationCode ?? null,
      createdAt: order.createdAt,
      items: order.items.map((item) => ({
        productId: item.productId,
        productName: item.product?.name || 'Prenda AMIAS',
        cutName: item.cut?.name || item.product?.cut?.name || 'Sin corte',
        sizeLabel: item.size?.label || '-',
        concertEventId: item.product?.concertEvent?.id ?? null,
        concertEventName: item.product?.concertEvent?.name ?? null,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice || 0),
        isCustomDtf: Boolean(item.isCustomDtf),
      })),
    }));
  }

  async findBatchPurchasesInRange(
    from: Date | null,
    to: Date | null,
  ): Promise<FinanceBatchPurchaseData[]> {
    const dateFilter = this.buildDateFilter(from, to);
    const batches = await this.prisma.inventoryBatch.findMany({
      where: dateFilter ? { receivedAt: dateFilter } : undefined,
      orderBy: { receivedAt: 'desc' },
      include: {
        items: {
          select: {
            quantity: true,
            unitCost: true,
          },
        },
      },
    });

    return batches.map((batch) => {
      let totalUnits = 0;
      let totalCost = 0;
      let hasCostInfo = false;

      for (const item of batch.items) {
        totalUnits += item.quantity;
        if (item.unitCost != null) {
          const unitVal = Number(item.unitCost);
          if (Number.isFinite(unitVal) && unitVal > 0) {
            totalCost += unitVal * item.quantity;
            hasCostInfo = true;
          }
        }
      }

      return {
        id: batch.id,
        batchNumber: batch.batchNumber,
        supplier: batch.supplier,
        notes: batch.notes ?? null,
        receivedAt: batch.receivedAt,
        totalUnits,
        totalCost: roundMoney(totalCost),
        hasCostInfo,
        itemsCount: batch.items.length,
      };
    });
  }

  async findManualEntriesInRange(
    from: Date | null,
    to: Date | null,
    type?: FinanceEntryTypeValue,
  ): Promise<FinanceEntryEntity[]> {
    const dateFilter = this.buildDateFilter(from, to);
    const rows = await this.prisma.financeEntry.findMany({
      where: {
        ...(dateFilter ? { entryDate: dateFilter } : {}),
        ...(type ? { type } : {}),
      },
      orderBy: [{ entryDate: 'desc' }, { createdAt: 'desc' }],
    });

    return rows.map((row) => this.mapEntry(row));
  }

  async createManualEntry(
    input: CreateFinanceEntryInput,
  ): Promise<FinanceEntryEntity> {
    const created = await this.prisma.financeEntry.create({
      data: {
        type: input.type,
        category: input.category,
        concept: input.concept,
        amount: input.amount,
        paymentMethod: input.paymentMethod,
        entryDate: input.entryDate,
        notes: input.notes ?? null,
        createdByUserId: input.createdByUserId ?? null,
      },
    });

    return this.mapEntry(created);
  }

  async findManualEntryById(id: string): Promise<FinanceEntryEntity | null> {
    const row = await this.prisma.financeEntry.findUnique({ where: { id } });
    return row ? this.mapEntry(row) : null;
  }

  async deleteManualEntry(id: string): Promise<void> {
    await this.prisma.financeEntry.delete({ where: { id } });
  }

  private mapEntry(row: {
    id: string;
    type: string;
    category: string;
    concept: string;
    amount: unknown;
    paymentMethod: string;
    entryDate: Date;
    notes: string | null;
    createdByUserId: string | null;
    createdAt: Date;
  }): FinanceEntryEntity {
    return {
      id: row.id,
      type: row.type as FinanceEntryTypeValue,
      category: row.category as FinanceCategoryValue,
      concept: row.concept,
      amount: roundMoney(Number(row.amount || 0)),
      paymentMethod: row.paymentMethod,
      entryDate: row.entryDate,
      notes: row.notes ?? null,
      createdByUserId: row.createdByUserId ?? null,
      createdAt: row.createdAt,
    };
  }
}
