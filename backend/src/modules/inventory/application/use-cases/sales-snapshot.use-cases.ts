import { Inject, Injectable } from '@nestjs/common';
import {
  AmiasSalesDatasetExport,
  SALES_SNAPSHOT_REPOSITORY,
  SalesSnapshotRepository,
} from '../../domain/sales-snapshot.repository';
import {
  SalesSnapshotDomainService,
  SalesSnapshotEntity,
} from '../../domain/sales-snapshot.entity';

@Injectable()
export class GenerateSalesSnapshotUseCase {
  constructor(
    @Inject(SALES_SNAPSHOT_REPOSITORY)
    private readonly snapshotRepository: SalesSnapshotRepository,
    private readonly snapshotDomainService: SalesSnapshotDomainService,
  ) {}

  /**
   * Congela o retorna el Snapshot Inmutable de Ventas Estructuradas de un concierto.
   * Una vez congelado (isFrozen: true), el snapshot permanece inmutable para calibración histórica.
   */
  async execute(concertEventId: string): Promise<{
    alreadyFrozen: boolean;
    snapshot: SalesSnapshotEntity;
  }> {
    const existing = await this.snapshotRepository.findByConcertEventId(
      concertEventId,
    );
    if (existing) {
      return {
        alreadyFrozen: true,
        snapshot: existing,
      };
    }

    const metrics = await this.snapshotRepository.aggregateConcertSalesMetrics(
      concertEventId,
    );
    const snapshotCode = this.snapshotDomainService.buildSnapshotCode(
      metrics.concertName,
      metrics.eventDate,
    );
    const actualConversionRate =
      this.snapshotDomainService.calculateActualConversionRate(
        metrics.totalUnitsSold,
        metrics.venueCapacity,
      );
    const sizeDistributionJson =
      this.snapshotDomainService.calculateSizeDistribution(metrics.unitsBySize);

    const created = await this.snapshotRepository.saveImmutableSnapshot({
      concertEventId: metrics.concertEventId,
      concertName: metrics.concertName,
      snapshotCode,
      venueName: metrics.venueName,
      venueCapacity: metrics.venueCapacity,
      totalUnitsSold: metrics.totalUnitsSold,
      actualConversionRate,
      sizeDistributionJson,
      salesRevenue: metrics.salesRevenue,
      ordersCount: metrics.ordersCount,
      isFrozen: true,
    });

    return {
      alreadyFrozen: false,
      snapshot: created,
    };
  }
}

@Injectable()
export class ExportSalesDatasetUseCase {
  constructor(
    @Inject(SALES_SNAPSHOT_REPOSITORY)
    private readonly snapshotRepository: SalesSnapshotRepository,
  ) {}

  async listSnapshots(): Promise<SalesSnapshotEntity[]> {
    return this.snapshotRepository.findAllSnapshots();
  }

  async exportDataset(): Promise<AmiasSalesDatasetExport> {
    return this.snapshotRepository.buildStructuredSalesDataset();
  }
}
