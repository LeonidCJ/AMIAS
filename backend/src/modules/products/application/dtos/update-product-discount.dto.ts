import { IsInt, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class UpdateProductDiscountDto {
  @IsOptional()
  @IsInt({ message: 'El porcentaje de descuento debe ser un número entero.' })
  @Min(0, { message: 'El descuento no puede ser menor a 0%.' })
  @Max(90, { message: 'El descuento máximo permitido es 90%.' })
  discountPercent?: number;

  @IsOptional()
  @IsNumber({}, { message: 'El precio promocional debe ser un número válido.' })
  @Min(0, { message: 'El precio promocional no puede ser negativo.' })
  promotionalPrice?: number | null;
}
