import {
  FinanceBatchPurchaseData,
  FinanceCategoryValue,
  FinanceEntryEntity,
  FinanceEntryTypeValue,
  FinanceOrderData,
} from './finance-entry.entity';

export const FINANCE_REPOSITORY = Symbol('FINANCE_REPOSITORY');

export interface CreateFinanceEntryInput {
  type: FinanceEntryTypeValue;
  category: FinanceCategoryValue;
  concept: string;
  amount: number;
  paymentMethod: string;
  entryDate: Date;
  notes?: string | null;
  createdByUserId?: string | null;
}

export interface FinanceRepository {
  findOrdersInRange(from: Date | null, to: Date | null): Promise<FinanceOrderData[]>;
  findBatchPurchasesInRange(
    from: Date | null,
    to: Date | null,
  ): Promise<FinanceBatchPurchaseData[]>;
  findManualEntriesInRange(
    from: Date | null,
    to: Date | null,
    type?: FinanceEntryTypeValue,
  ): Promise<FinanceEntryEntity[]>;
  createManualEntry(input: CreateFinanceEntryInput): Promise<FinanceEntryEntity>;
  findManualEntryById(id: string): Promise<FinanceEntryEntity | null>;
  deleteManualEntry(id: string): Promise<void>;
}
