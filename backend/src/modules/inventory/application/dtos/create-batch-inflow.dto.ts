import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class BatchInflowItemDto {
  @IsString()
  @IsNotEmpty({ message: 'El ID del corte textil (cutId) es obligatorio.' })
  cutId!: string;

  @IsString()
  @IsNotEmpty({ message: 'El ID del color reactivo (colorId) es obligatorio.' })
  colorId!: string;

  @IsString()
  @IsNotEmpty({ message: 'El ID de la talla textil (sizeId) es obligatorio.' })
  sizeId!: string;

  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un número entero.' })
  @Min(1, { message: 'La cantidad a ingresar por ítem debe ser al menos 1 unidad.' })
  quantity!: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El costo unitario debe ser numérico.' })
  @Min(0, { message: 'El costo unitario no puede ser negativo.' })
  unitCost?: number;
}

export class CreateBatchInflowDto {
  @IsString()
  @IsNotEmpty({ message: 'El código de lote (batchNumber) es obligatorio.' })
  batchNumber!: string;

  @IsString()
  @IsNotEmpty({ message: 'El nombre del proveedor textil (supplier) es obligatorio.' })
  supplier!: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray({ message: 'El lote debe incluir un arreglo de ítems (items).' })
  @ArrayMinSize(1, { message: 'El lote debe contener al menos 1 ítem de prenda lisa.' })
  @ValidateNested({ each: true })
  @Type(() => BatchInflowItemDto)
  items!: BatchInflowItemDto[];
}
