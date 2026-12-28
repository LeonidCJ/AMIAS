import { IsDateString, IsIn, IsOptional } from 'class-validator';
import { FinanceEntryTypeValue, FinancePeriodKey } from '../../domain/finance-entry.entity';

export const VALID_FINANCE_PERIODS: FinancePeriodKey[] = [
  'today',
  'current_month',
  'previous_month',
  'last_30_days',
  'all',
  'custom',
];

export class FinanceQueryDto {
  @IsOptional()
  @IsIn(VALID_FINANCE_PERIODS, { message: 'Periodo financiero no válido.' })
  period?: FinancePeriodKey;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha inicial debe tener formato YYYY-MM-DD.' })
  from?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha final debe tener formato YYYY-MM-DD.' })
  to?: string;

  @IsOptional()
  @IsIn(['INCOME', 'EXPENSE'], { message: 'Filtro de tipo no válido.' })
  type?: FinanceEntryTypeValue;
}
