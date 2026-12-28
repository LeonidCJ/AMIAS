import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  FINANCE_REPOSITORY,
  FinanceRepository,
} from '../../domain/finance.repository';
import {
  FinanceEntryEntity,
  FinanceEntryTypeValue,
  FinancePeriodKey,
} from '../../domain/finance-entry.entity';
import {
  buildFinanceCsv,
  resolvePeruDateRange,
  roundMoney,
} from '../../domain/finance-calculator.util';
import { CreateFinanceEntryDto } from '../dtos/create-finance-entry.dto';

@Injectable()
export class ManageFinanceEntriesUseCase {
  constructor(
    @Inject(FINANCE_REPOSITORY)
    private readonly financeRepository: FinanceRepository,
  ) {}

  async list(input: {
    period?: FinancePeriodKey;
    from?: string;
    to?: string;
    type?: FinanceEntryTypeValue;
  }): Promise<FinanceEntryEntity[]> {
    const range = resolvePeruDateRange(
      input.period || 'current_month',
      input.from,
      input.to,
    );
    return this.financeRepository.findManualEntriesInRange(
      range.from,
      range.to,
      input.type,
    );
  }

  async create(
    dto: CreateFinanceEntryDto,
    actorUserId?: string | null,
  ): Promise<FinanceEntryEntity> {
    const defaultCategory = dto.type === 'INCOME' ? 'MANUAL_SALE' : 'OTHER';
    const parsedDate = dto.entryDate
      ? /^\d{4}-\d{2}-\d{2}$/.test(dto.entryDate.trim())
        ? new Date(`${dto.entryDate.trim()}T12:00:00.000Z`)
        : new Date(dto.entryDate)
      : new Date();

    return this.financeRepository.createManualEntry({
      type: dto.type,
      category: dto.category || defaultCategory,
      concept: dto.concept.trim(),
      amount: roundMoney(Number(dto.amount)),
      paymentMethod: (dto.paymentMethod || 'YAPE').trim().toUpperCase(),
      entryDate: Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate,
      notes: dto.notes?.trim() || null,
      createdByUserId: actorUserId || null,
    });
  }

  async delete(id: string): Promise<{ deletedId: string }> {
    const existing = await this.financeRepository.findManualEntryById(id);
    if (!existing) {
      throw new NotFoundException('El movimiento financiero no existe.');
    }
    await this.financeRepository.deleteManualEntry(id);
    return { deletedId: id };
  }

  async exportCsv(input: {
    period?: FinancePeriodKey;
    from?: string;
    to?: string;
  }): Promise<{ filename: string; csv: string }> {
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

    const suffix =
      range.fromIso && range.toIso
        ? `${range.fromIso}_al_${range.toIso}`
        : range.period;

    return {
      filename: `amias_finanzas_${suffix}.csv`,
      csv: buildFinanceCsv(orders, batches, entries),
    };
  }
}
