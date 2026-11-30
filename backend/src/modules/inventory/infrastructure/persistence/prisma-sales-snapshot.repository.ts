import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../../../../prisma/prisma.service';
import {
  AmiasSalesDatasetExport,
  ConcertSalesAggregation,
  SalesSnapshotRepository,
  StructuredSaleDatasetItem,
} from '../../domain/sales-snapshot.repository';
import {
  SalesSnapshotDomainService,
  SalesSnapshotEntity,
  SizeDistributionMap,
} from '../../domain/sales-snapshot.entity';
import {
  CONCERT_CONVERSION_RATE,
  EMPIRICAL_SIZE_DISTRIBUTION,
} from '../../domain/demand-prediction.service';

interface RawSnapshotRow {
  id: string;
  concertEventId: string;
  concertName?: string;
  snapshotCode: string;
  venueName: string;
  venueCapacity: number;
  totalUnitsSold: number;
  actualConversionRate: string | number;
  sizeDistributionJson: any;
  salesRevenue: string | number;
  ordersCount: number;
  isFrozen: boolean;
  generatedAt: Date;
}

@Injectable()
export class PrismaSalesSnapshotRepository implements SalesSnapshotRepository, OnModuleInit {
  private tableEnsured = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly snapshotDomainService: SalesSnapshotDomainService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.ensureSnapshotTable();
  }

  private async ensureSnapshotTable(): Promise<void> {
    if (this.tableEnsured) return;
    try {
      await this.prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "sales_snapshots" (
          "id" TEXT NOT NULL,
          "concertEventId" TEXT NOT NULL,
          "snapshotCode" TEXT NOT NULL,
          "venueName" TEXT NOT NULL,
          "venueCapacity" INTEGER NOT NULL,
          "totalUnitsSold" INTEGER NOT NULL,
          "actualConversionRate" DECIMAL(6,5) NOT NULL,
          "sizeDistributionJson" JSONB NOT NULL,
          "salesRevenue" DECIMAL(12,2) NOT NULL,
          "ordersCount" INTEGER NOT NULL,
          "isFrozen" BOOLEAN NOT NULL DEFAULT true,
          "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "sales_snapshots_pkey" PRIMARY KEY ("id"),
          CONSTRAINT "sales_snapshots_concertEventId_fkey"
            FOREIGN KEY ("concertEventId") REFERENCES "concert_events"("id")
            ON DELETE CASCADE ON UPDATE CASCADE
        );
      `);
      await this.prisma.$executeRawUnsafe(`
        CREATE UNIQUE INDEX IF NOT EXISTS "sales_snapshots_concertEventId_key"
        ON "sales_snapshots"("concertEventId");
      `);
      await this.prisma.$executeRawUnsafe(`
        CREATE UNIQUE INDEX IF NOT EXISTS "sales_snapshots_snapshotCode_key"
        ON "sales_snapshots"("snapshotCode");
      `);
      this.tableEnsured = true;
    } catch {
      // Se reintentará en la primera consulta
    }
  }

  private mapRowToEntity(row: RawSnapshotRow): SalesSnapshotEntity {
    const parsedDist =
      typeof row.sizeDistributionJson === 'string'
        ? JSON.parse(row.sizeDistributionJson)
        : row.sizeDistributionJson;

    return {
      id: row.id,
      concertEventId: row.concertEventId,
      concertName: row.concertName || row.venueName,
      snapshotCode: row.snapshotCode,
      venueName: row.venueName,
      venueCapacity: Number(row.venueCapacity),
      totalUnitsSold: Number(row.totalUnitsSold),
      actualConversionRate: Number(row.actualConversionRate),
      sizeDistributionJson: {
        S: Number(parsedDist?.S ?? 0.15),
        M: Number(parsedDist?.M ?? 0.35),
        L: Number(parsedDist?.L ?? 0.35),
        XL: Number(parsedDist?.XL ?? 0.15),
      },
      salesRevenue: Number(row.salesRevenue),
      ordersCount: Number(row.ordersCount),
      isFrozen: Boolean(row.isFrozen),
      generatedAt: new Date(row.generatedAt),
    };
  }

  async findByConcertEventId(concertEventId: string): Promise<SalesSnapshotEntity | null> {
    await this.ensureSnapshotTable();
    const rows = await this.prisma.$queryRaw<RawSnapshotRow[]>`
      SELECT s.*, c."name" AS "concertName"
      FROM "sales_snapshots" s
      LEFT JOIN "concert_events" c ON c."id" = s."concertEventId"
      WHERE s."concertEventId" = ${concertEventId}
      LIMIT 1
    `;
    return rows[0] ? this.mapRowToEntity(rows[0]) : null;
  }

  async findAllSnapshots(): Promise<SalesSnapshotEntity[]> {
    await this.ensureSnapshotTable();
    const rows = await this.prisma.$queryRaw<RawSnapshotRow[]>`
      SELECT s.*, c."name" AS "concertName"
      FROM "sales_snapshots" s
      LEFT JOIN "concert_events" c ON c."id" = s."concertEventId"
      ORDER BY s."generatedAt" DESC
    `;
    return rows.map((r) => this.mapRowToEntity(r));
  }

  async aggregateConcertSalesMetrics(concertEventId: string): Promise<ConcertSalesAggregation> {
    const concert = await this.prisma.concertEvent.findUnique({ where: { id: concertEventId } });
    if (!concert) {
      throw new NotFoundException(`No se encontró el concierto con ID '${concertEventId}'.`);
    }

    const orderItems = await this.prisma.orderItem.findMany({
      where: {
        product: { concertEventId },
        order: { status: { notIn: ['CANCELLED', 'PENDING_PAYMENT'] } },
      },
      include: { size: true, order: true },
    });

    const unitsBySize: Record<string, number> = { S: 0, M: 0, L: 0, XL: 0 };
    const uniqueOrderIds = new Set<string>();
    let totalUnitsSold = 0;
    let salesRevenue = 0;

    for (const item of orderItems) {
      const label = item.size.label.trim().toUpperCase();
      unitsBySize[label] = (unitsBySize[label] || 0) + item.quantity;
      totalUnitsSold += item.quantity;
      salesRevenue += item.quantity * item.unitPrice;
      uniqueOrderIds.add(item.orderId);
    }

    return {
      concertEventId: concert.id,
      concertName: concert.name,
      venueName: concert.venue || 'Evento Especial',
      venueCapacity: concert.capacity || 45000,
      eventDate: concert.eventDate || new Date(),
      totalUnitsSold,
      salesRevenue: Number(salesRevenue.toFixed(2)),
      ordersCount: uniqueOrderIds.size,
      unitsBySize,
    };
  }

  async saveImmutableSnapshot(
    input: Omit<SalesSnapshotEntity, 'id' | 'generatedAt'>,
  ): Promise<SalesSnapshotEntity> {
    await this.ensureSnapshotTable();
    const existing = await this.findByConcertEventId(input.concertEventId);
    if (existing) return existing;

    const id = crypto.randomUUID();
    const generatedAt = new Date();
    let finalCode = input.snapshotCode;

    const codeCollision = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT "id" FROM "sales_snapshots" WHERE "snapshotCode" = ${finalCode} LIMIT 1
    `;
    if (codeCollision.length > 0) {
      finalCode = `${finalCode}-${String(Math.floor(100 + Math.random() * 900))}`;
    }

    const jsonPayload = JSON.stringify(input.sizeDistributionJson);
    await this.prisma.$executeRaw`
      INSERT INTO "sales_snapshots" (
        "id", "concertEventId", "snapshotCode", "venueName", "venueCapacity",
        "totalUnitsSold", "actualConversionRate", "sizeDistributionJson",
        "salesRevenue", "ordersCount", "isFrozen", "generatedAt"
      ) VALUES (
        ${id}, ${input.concertEventId}, ${finalCode}, ${input.venueName},
        ${input.venueCapacity}, ${input.totalUnitsSold}, ${input.actualConversionRate},
        ${jsonPayload}::jsonb, ${input.salesRevenue}, ${input.ordersCount},
        true, ${generatedAt}
      )
    `;

    return { ...input, id, snapshotCode: finalCode, isFrozen: true, generatedAt };
  }

  async buildStructuredSalesDataset(): Promise<AmiasSalesDatasetExport> {
    const [snapshots, orderItems] = await Promise.all([
      this.findAllSnapshots(),
      this.prisma.orderItem.findMany({
        where: { order: { status: { notIn: ['CANCELLED', 'PENDING_PAYMENT'] } } },
        include: { order: true, size: true, product: { include: { concertEvent: true, cut: true } } },
        orderBy: { order: { createdAt: 'desc' } },
      }),
    ]);

    const structuredSales: StructuredSaleDatasetItem[] = orderItems.map((it) => ({
      orderId: it.orderId,
      orderNumber: it.order.orderNumber,
      orderStatus: it.order.status,
      createdAt: it.order.createdAt.toISOString(),
      concertEventId: it.product.concertEventId || 'PERMANENT',
      concertName: it.product.concertEvent?.name || 'Colección Permanente',
      venueName: it.product.concertEvent?.venue || 'Estudio AMIAS',
      venueCapacity: it.product.concertEvent?.capacity ?? 0,
      productId: it.productId,
      productName: it.product.name,
      cutName: it.product.cut.name,
      grammageGsm: it.product.cut.grammageGsm,
      sizeLabel: it.size.label.trim().toUpperCase(),
      quantity: it.quantity,
      unitPrice: Number(it.unitPrice),
      subtotal: Number((it.quantity * it.unitPrice).toFixed(2)),
    }));

    const unitsBySize: Record<string, number> = { S: 0, M: 0, L: 0, XL: 0 };
    for (const s of structuredSales) {
      unitsBySize[s.sizeLabel] = (unitsBySize[s.sizeLabel] || 0) + s.quantity;
    }

    const totalUnitsOrders = structuredSales.reduce((acc, r) => acc + r.quantity, 0);
    const totalRevOrders = structuredSales.reduce((acc, r) => acc + r.subtotal, 0);
    const totalUnitsSnaps = snapshots.reduce((acc, s) => acc + s.totalUnitsSold, 0);
    const totalRevSnaps = snapshots.reduce((acc, s) => acc + s.salesRevenue, 0);

    const defaultDist: SizeDistributionMap = { S: EMPIRICAL_SIZE_DISTRIBUTION.S, M: EMPIRICAL_SIZE_DISTRIBUTION.M, L: EMPIRICAL_SIZE_DISTRIBUTION.L, XL: EMPIRICAL_SIZE_DISTRIBUTION.XL };
    const observedSizeDist: SizeDistributionMap = totalUnitsOrders > 0 ? this.snapshotDomainService.calculateSizeDistribution(unitsBySize) : snapshots[0]?.sizeDistributionJson || defaultDist;
    const avgConversion = snapshots.length > 0 ? Number((snapshots.reduce((acc, s) => acc + s.actualConversionRate, 0) / snapshots.length).toFixed(5)) : CONCERT_CONVERSION_RATE;

    return {
      datasetName: 'amias_sales_dataset.json',
      schemaVersion: '1.0.0',
      exportedAt: new Date().toISOString(),
      studio: 'AMIAS Textile Studio Lima',
      heuristicModelBaseline: { conversionRate: CONCERT_CONVERSION_RATE, empiricalSizeDistribution: defaultDist },
      historicalCalibrationSummary: {
        totalSnapshotsCount: snapshots.length,
        totalStructuredOrdersCount: new Set(structuredSales.map((s) => s.orderId)).size,
        totalUnitsAnalyzed: Math.max(totalUnitsOrders, totalUnitsSnaps),
        totalRevenueSoles: Number(Math.max(totalRevOrders, totalRevSnaps).toFixed(2)),
        observedAverageConversionRate: avgConversion,
        observedSizeDistribution: observedSizeDist,
      },
      immutableSnapshots: snapshots,
      structuredSales,
    };
  }
}
