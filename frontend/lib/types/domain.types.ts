export type ConcertEventType = 'CONCERT' | 'SPECIAL_EVENT';

export interface ConcertEventDto {
  id: string;
  name: string;
  eventType?: ConcertEventType;
  venue?: string | null;
  capacity?: number | null;
  rate: number;
  eventDate?: string | null;
}

export interface TextileCutDto {
  id: string;
  name: string;
  grammageGsm: number;
}

export interface TextileColorDto {
  id: string;
  name: string;
  hexCode: string;
}

export interface TextileSizeDto {
  id: string;
  label: string;
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  sortOrder?: number;
}

export interface ProductColorVariantDto {
  id?: string;
  colorId: string;
  imageUrl?: string | null;
  galleryImages?: string[];
  sortOrder?: number;
  color?: TextileColorDto;
}

export interface ProductSizeLinkDto {
  sizeId: string;
  label?: string;
}

export interface ProductDto {
  id: string;
  name: string;
  description?: string | null;
  basePrice: number;
  discountPercent?: number;
  promotionalPrice?: number | null;
  soldUnits?: number;
  concertEventId?: string | null;
  cutId: string;
  colorId?: string | null;
  imageUrl?: string | null;
  galleryImages?: string[];
  concertEvent?: {
    id: string;
    name: string;
    eventType?: ConcertEventType;
    venue?: string | null;
  };
  cut?: TextileCutDto;
  cuts?: TextileCutDto[];
  color?: TextileColorDto | null;
  colorVariants?: ProductColorVariantDto[];
  sizes?: ProductSizeLinkDto[];
}

export interface MasterDataResponse {
  colors: TextileColorDto[];
  cuts: TextileCutDto[];
  sizes: TextileSizeDto[];
  printZones?: unknown[];
}

export interface StockMonitorRowDto {
  id: string;
  sku: string;
  cutId: string;
  cutName: string;
  grammageGsm: number;
  colorId: string;
  colorName: string;
  colorHex: string;
  sizeId: string;
  sizeLabel: string;
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  quantity: number;
  isCritical: boolean;
  statusLabel: 'CRÍTICO' | 'REGULAR' | 'ÓPTIMO';
  updatedAt: string;
}

export interface StockMonitorSummaryDto {
  totalPhysicalUnits: number;
  totalSkusCount: number;
  criticalSkusCount: number;
  regularSkusCount: number;
  optimalSkusCount: number;
  batchesThisMonthCount: number;
}

export interface StockMonitorResponse {
  stocks?: StockMonitorRowDto[];
  items?: StockMonitorRowDto[];
  summary?: StockMonitorSummaryDto;
}

export interface AdminUserDto {
  id: string;
  email: string;
  customerName?: string | null;
  alias?: string | null;
  customerPhone?: string | null;
  role: 'ADMIN' | 'OPERARIO' | 'CLIENT';
  twoFactorEnabled: boolean;
  createdAt: string;
}

export interface RoleAuditLogDto {
  id: string;
  actorEmail: string;
  targetEmail: string;
  previousRole: string;
  newRole: string;
  reason?: string | null;
  createdAt: string;
}

export interface SalesDatasetExportDto {
  exportedAt?: string;
  totalOrders?: number;
  records?: Record<string, unknown>[];
  historicalCalibrationSummary?: {
    totalStructuredOrdersCount?: number;
    totalSnapshotsCount?: number;
  };
  structuredSales?: Record<string, unknown>[];
  immutableSnapshots?: Record<string, unknown>[];
  [key: string]: unknown;
}
