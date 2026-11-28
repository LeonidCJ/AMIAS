import { StockMonitorItem } from './inventory-stock.entity';

export const INVENTORY_REPOSITORY = Symbol('INVENTORY_REPOSITORY');

export interface StockFilterParams {
  cutId?: string;
  colorId?: string;
  isCritical?: boolean;
}

export interface BatchInflowItemInput {
  cutId: string;
  colorId: string;
  sizeId: string;
  quantity: number;
  unitCost?: number;
}

export interface RegisterBatchInflowInput {
  batchNumber: string;
  supplier: string;
  notes?: string;
  items: BatchInflowItemInput[];
}

export interface RegisteredBatchItemOutput {
  id: string;
  cutId: string;
  cutName: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  sizeId: string;
  sizeLabel: string;
  quantityAdded: number;
  unitCost: number | null;
  newStockQuantity: number;
  sku: string;
}

export interface RegisterBatchInflowOutput {
  batch: {
    id: string;
    batchNumber: string;
    supplier: string;
    notes: string | null;
    receivedAt: Date;
    totalUnitsAdded: number;
    totalSkusUpdated: number;
  };
  updatedStocks: RegisteredBatchItemOutput[];
}

export interface TextileCutParameter {
  id: string;
  name: string;
  grammageGsm: number;
  description: string | null;
}

export interface TextileColorParameter {
  id: string;
  name: string;
  hexCode: string;
}

export interface TextileSizeParameter {
  id: string;
  label: string;
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  heightRef: string | null;
}

export interface InventoryRepository {
  findAllStocks(): Promise<StockMonitorItem[]>;
  countBatchesInCurrentMonth(): Promise<number>;
  registerBatchInflowTransaction(input: RegisterBatchInflowInput): Promise<RegisterBatchInflowOutput>;
  findAllCuts(): Promise<TextileCutParameter[]>;
  findAllColors(): Promise<TextileColorParameter[]>;
  findAllSizes(): Promise<TextileSizeParameter[]>;
}
