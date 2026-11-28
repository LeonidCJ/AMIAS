import {
  SalesSnapshotEntity,
  SizeDistributionMap,
} from './sales-snapshot.entity';

export const SALES_SNAPSHOT_REPOSITORY = Symbol('SALES_SNAPSHOT_REPOSITORY');

export interface ConcertSalesAggregation {
  concertEventId: string;
  concertName: string;
  venueName: string;
  venueCapacity: number;
  eventDate: Date;
  totalUnitsSold: number;
  salesRevenue: number;
  ordersCount: number;
  unitsBySize: Record<string, number>;
}

export interface StructuredSaleDatasetItem {
  orderId: string;
  orderNumber: string;
  orderStatus: string;
  createdAt: string;
  concertEventId: string;
  concertName: string;
  venueName: string;
  venueCapacity: number;
  productId: string;
  productName: string;
  cutName: string;
  grammageGsm: number;
  sizeLabel: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface AmiasSalesDatasetExport {
  datasetName: string;
  schemaVersion: string;
  exportedAt: string;
  studio: string;
  heuristicModelBaseline: {
    conversionRate: number;
    empiricalSizeDistribution: SizeDistributionMap;
  };
  historicalCalibrationSummary: {
    totalSnapshotsCount: number;
    totalStructuredOrdersCount: number;
    totalUnitsAnalyzed: number;
    totalRevenueSoles: number;
    observedAverageConversionRate: number;
    observedSizeDistribution: SizeDistributionMap;
  };
  immutableSnapshots: SalesSnapshotEntity[];
  structuredSales: StructuredSaleDatasetItem[];
}

export interface SalesSnapshotRepository {
  findByConcertEventId(concertEventId: string): Promise<SalesSnapshotEntity | null>;
  findAllSnapshots(): Promise<SalesSnapshotEntity[]>;
  aggregateConcertSalesMetrics(concertEventId: string): Promise<ConcertSalesAggregation>;
  saveImmutableSnapshot(
    input: Omit<SalesSnapshotEntity, 'id' | 'generatedAt'>,
  ): Promise<SalesSnapshotEntity>;
  buildStructuredSalesDataset(): Promise<AmiasSalesDatasetExport>;
}
