import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderItemDto {
  @IsOptional()
  @IsString({ message: 'El ID del producto debe ser una cadena de texto válida.' })
  productId?: string;

  @IsString({ message: 'El ID de la talla debe ser una cadena de texto válida.' })
  @IsNotEmpty({ message: 'El ID de la talla es obligatorio.' })
  sizeId!: string;

  @IsInt({ message: 'La cantidad debe ser un número entero.' })
  @Min(1, { message: 'La cantidad debe ser de al menos 1 unidad.' })
  @Max(500, { message: 'La cantidad máxima por ítem es de 500 unidades.' })
  quantity!: number;

  @IsOptional()
  @IsBoolean()
  isCustomDtf?: boolean;

  @IsOptional()
  @IsString()
  cutId?: string;

  @IsOptional()
  @IsString()
  zoneId?: string;

  @IsOptional()
  @IsString()
  colorId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(15_000_000, { message: 'El arte adjunto supera el tamaño permitido (máx. 10 MB).' })
  customArtUrl?: string;

  @IsOptional()
  @IsObject()
  customPlacement?: Record<string, unknown>;
}

export class CreateOrderDto {
  @IsString({ message: 'El nombre del cliente debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El nombre del cliente no puede estar vacío.' })
  @MaxLength(120, { message: 'El nombre del cliente no debe superar 120 caracteres.' })
  customerName!: string;

  @IsString({ message: 'El teléfono del cliente debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El teléfono del cliente no puede estar vacío.' })
  @MaxLength(32, { message: 'El teléfono del cliente no debe superar 32 caracteres.' })
  customerPhone!: string;

  @IsArray({ message: 'Los ítems del pedido deben ser un arreglo.' })
  @ArrayMinSize(1, { message: 'El pedido debe contener al menos un ítem.' })
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];

  @IsOptional()
  @IsIn(['LIMA_COURIER', 'SHALOM'], {
    message: 'Modalidad de envío inválida (usa LIMA_COURIER o SHALOM).',
  })
  deliveryMode?: 'LIMA_COURIER' | 'SHALOM';

  @IsOptional()
  @IsString()
  @MaxLength(100)
  deliveryDistrict?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  deliveryAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  deliveryReference?: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  recipientDni?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  recipientFullName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  recipientPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(220)
  shalomAgencyAddress?: string;
}
