import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateDeliveryShowcaseDto {
  @IsString({ message: 'La imagen debe ser una URL o Data URI válido.' })
  @IsNotEmpty({ message: 'La fotografía de entrega es obligatoria.' })
  @MaxLength(15_000_000, { message: 'La imagen supera el peso máximo permitido (10 MB).' })
  imageUrl!: string;

  @IsOptional()
  @IsString()
  @MaxLength(160, { message: 'La descripción no debe superar 160 caracteres.' })
  caption?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80, { message: 'La ubicación no debe superar 80 caracteres.' })
  location?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateDeliveryShowcaseDto {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  caption?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  location?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
