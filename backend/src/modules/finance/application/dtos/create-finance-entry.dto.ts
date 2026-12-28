import {
  IsDateString,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { FinanceCategoryValue, FinanceEntryTypeValue } from '../../domain/finance-entry.entity';

export const VALID_FINANCE_TYPES: FinanceEntryTypeValue[] = ['INCOME', 'EXPENSE'];

export const VALID_FINANCE_CATEGORIES: FinanceCategoryValue[] = [
  'MANUAL_SALE',
  'DTF_SUPPLIES',
  'PACKAGING',
  'MARKETING',
  'SHIPPING_COST',
  'WORKSHOP_OVERHEAD',
  'OTHER',
];

export class CreateFinanceEntryDto {
  @IsIn(VALID_FINANCE_TYPES, { message: 'El tipo debe ser INCOME o EXPENSE.' })
  type!: FinanceEntryTypeValue;

  @IsOptional()
  @IsIn(VALID_FINANCE_CATEGORIES, { message: 'Categoría financiera no válida.' })
  category?: FinanceCategoryValue;

  @IsString({ message: 'El concepto debe ser un texto válido.' })
  @IsNotEmpty({ message: 'El concepto es obligatorio.' })
  @MaxLength(160, { message: 'El concepto no puede exceder 160 caracteres.' })
  concept!: string;

  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El monto debe ser un número válido.' })
  @Min(0.1, { message: 'El monto debe ser mayor a S/ 0.00.' })
  @Max(999999.99, { message: 'El monto excede el límite permitido.' })
  amount!: number;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  paymentMethod?: string;

  @IsOptional()
  @IsDateString({}, { message: 'La fecha debe tener formato ISO (YYYY-MM-DD).' })
  entryDate?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300, { message: 'Las notas no pueden superar 300 caracteres.' })
  notes?: string;
}
