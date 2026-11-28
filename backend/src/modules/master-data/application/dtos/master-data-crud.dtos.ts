import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';

export class UpdateTextileColorDto {
  @IsOptional()
  @IsString({ message: 'El nombre del color debe ser texto.' })
  @IsNotEmpty({ message: 'El nombre del color no puede estar vacío.' })
  name?: string;

  @IsOptional()
  @IsString()
  @Matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, {
    message: 'El código hex debe tener formato válido (#RRGGBB).',
  })
  hexCode?: string;
}

export class UpdateTextileCutDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'El nombre de la silueta no puede estar vacío.' })
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(50)
  grammageGsm?: number;

  @IsOptional()
  @IsNumber()
  @Min(1, { message: 'El precio base de la silueta debe ser mayor a S/ 1.' })
  basePrice?: number;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateTextileSizeDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'La etiqueta de talla no puede estar vacía.' })
  label?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  chestCm?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  lengthCm?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  shoulderCm?: number;

  @IsOptional()
  @IsString()
  heightRef?: string;
}

export class CreatePrintZoneDto {
  @IsString()
  @IsNotEmpty({ message: 'El código interno de zona es obligatorio.' })
  @Matches(/^[a-z0-9_]+$/, {
    message: 'El código solo permite minúsculas, números y guiones bajos.',
  })
  code!: string;

  @IsString()
  @IsNotEmpty({ message: 'El nombre de la zona es obligatorio.' })
  label!: string;

  @IsString()
  @IsNotEmpty({ message: 'Las dimensiones de la zona son obligatorias.' })
  dimensionsCm!: string;

  @IsString()
  @IsIn(['front', 'back'], { message: 'La cara debe ser "front" o "back".' })
  side!: 'front' | 'back';

  @IsNumber()
  @Min(0, { message: 'El recargo por zona no puede ser negativo.' })
  @Max(500)
  extraPrice!: number;

  @IsOptional()
  @IsInt()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdatePrintZoneDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  label?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  dimensionsCm?: string;

  @IsOptional()
  @IsIn(['front', 'back'])
  side?: 'front' | 'back';

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(500)
  extraPrice?: number;

  @IsOptional()
  @IsInt()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class RecalculateZonePriceDto {
  @IsOptional()
  @IsString()
  cutId?: string;

  @IsOptional()
  @IsString()
  zoneId?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(500)
  quantity?: number;
}
