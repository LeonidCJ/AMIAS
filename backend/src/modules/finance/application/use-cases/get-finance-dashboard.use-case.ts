import { Inject, Injectable } from '@nestjs/common';
import {
  FINANCE_REPOSITORY,
  FinanceRepository,
} from '../../domain/finance.repository';
import {
  FinanceDashboardResult,
  FinancePeriodKey,
} from '../../domain/finance-entry.entity';
import {
  calculateFinanceDashboard,
  resolvePeruDateRange,
} from '../../domain/finance-calculator.util';

export interface GetFinanceDashboardInput {
  period?: FinancePeriodKey;
  from?: string;
  to?: string;
}

@Injectable()
export class GetFinanceDashboardUseCase {
  constructor(
    @Inject(FINANCE_REPOSITORY)
    private readonly financeRepository: FinanceRepository,
  ) {}

  async execute(input: GetFinanceDashboardInput = {}): Promise<FinanceDashboardResult> {
    const range = resolvePeruDateRange(
      input.period || 'current_month',
      input.from,
      input.to,
    );

    const [orders, batches, entries] = await Promise.all([
      this.financeRepository.findOrdersInRange(range.from, range.to),
      this.financeRepository.findBatchPurchasesInRange(range.from, range.to),
      this.financeRepository.findManualEntriesInRange(range.from, range.to),
    ]);

    return calculateFinanceDashboard(orders, batches, entries, range);
  }
}
