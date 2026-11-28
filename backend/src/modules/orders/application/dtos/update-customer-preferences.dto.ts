import { IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateCustomerPreferencesDto {
  @IsOptional()
  @IsString({ message: 'El nombre debe ser texto.' })
  @MaxLength(120)
  customerName?: string;

  @IsOptional()
  @IsString({ message: 'El alias debe ser texto.' })
  @MaxLength(16, { message: 'El alias no puede superar los 16 caracteres.' })
  alias?: string;

  @IsOptional()
  @IsString({ message: 'El teléfono debe ser texto.' })
  @MaxLength(30)
  customerPhone?: string;

  @IsOptional()
  @IsString()
  preferredCutId?: string;

  @IsOptional()
  @IsString()
  preferredSizeId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  deliveryAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  deliveryDistrict?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  deliveryReference?: string;
}
