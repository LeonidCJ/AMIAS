import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class ProductColorVariantDto {
  @IsString({ message: 'El ID del color de la variante debe ser válido.' })
  @IsNotEmpty({ message: 'El ID del color de la variante es obligatorio.' })
  colorId!: string;

  @IsOptional()
  @IsString({ message: 'La imagen de la variante debe ser una URL o base64 válido.' })
  @MaxLength(15_000_000, { message: 'La imagen de la variante supera el tamaño permitido (máx. 10 MB).' })
  imageUrl?: string | null;

  @IsOptional()
  @IsArray({ message: 'Las imágenes de la variante deben enviarse en un arreglo.' })
  @ArrayMaxSize(12, { message: 'Máximo 12 imágenes por color.' })
  @IsString({ each: true, message: 'Cada imagen del color debe ser una URL o base64 válido.' })
  @MaxLength(15_000_000, { each: true, message: 'Una imagen del color supera el tamaño máximo permitido.' })
  galleryImages?: string[];
}

export class CreateProductDto {
  @IsString({ message: 'El nombre de la prenda debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'El nombre de la prenda no puede estar vacío.' })
  name!: string;

  @IsString({ message: 'La descripción debe ser una cadena de texto.' })
  @IsOptional()
  description?: string;

  @IsNumber({}, { message: 'El precio base debe ser un número válido.' })
  @Min(0.01, { message: 'El precio base en Soles (S/ PEN) debe ser mayor a 0.' })
  basePrice!: number;

  @IsString({ message: 'El ID del concierto/gira debe ser un identificador válido.' })
  @IsOptional()
  concertEventId?: string;

  @IsString({ message: 'El ID del corte textil debe ser un identificador válido.' })
  @IsOptional()
  cutId?: string;

  @IsOptional()
  @IsArray({ message: 'Los cortes deben enviarse en un arreglo de identificadores.' })
  @ArrayMinSize(1, { message: 'Debes seleccionar al menos un Corte / Silueta.' })
  @ArrayMaxSize(20, { message: 'Máximo 20 cortes por producto.' })
  @IsString({ each: true, message: 'Cada ID de corte debe ser válido.' })
  cutIds?: string[];

  @IsString({ message: 'El ID del color textil debe ser un identificador válido.' })
  @IsOptional()
  colorId?: string;

  @IsOptional()
  @IsArray({ message: 'Las variantes de color deben ser un arreglo.' })
  @ArrayMaxSize(20, { message: 'Máximo 20 colores por producto.' })
  @ValidateNested({ each: true })
  @Type(() => ProductColorVariantDto)
  colorVariants?: ProductColorVariantDto[];

  @IsArray({ message: 'Las tallas deben enviarse en un arreglo de identificadores.' })
  @ArrayMinSize(1, { message: 'Debes seleccionar al menos una Talla activa para la prenda.' })
  @ArrayMaxSize(20)
  @IsString({ each: true, message: 'Cada ID de talla debe ser una cadena de texto válida.' })
  sizeIds!: string[];

  @IsString({ message: 'La URL de la imagen debe ser una cadena de texto válida.' })
  @MaxLength(15_000_000)
  @IsOptional()
  imageUrl?: string;

  @IsOptional()
  @IsArray({ message: 'La galería de imágenes debe enviarse en un arreglo.' })
  @ArrayMaxSize(15, { message: 'Máximo 15 imágenes generales por prenda.' })
  @IsString({ each: true, message: 'Cada imagen general debe ser una URL o base64 válido.' })
  @MaxLength(15_000_000, { each: true, message: 'Una imagen general supera el tamaño máximo permitido.' })
  galleryImages?: string[];

  @IsInt({ message: 'El porcentaje de descuento debe ser un número entero.' })
  @Min(0, { message: 'El descuento no puede ser menor a 0%.' })
  @Max(90, { message: 'El descuento máximo permitido es 90%.' })
  @IsOptional()
  discountPercent?: number;
}

export class UpdateProductDto {
  @IsOptional() @IsString() @IsNotEmpty() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsNumber() @Min(0.01) basePrice?: number;
  @IsOptional() @IsString() concertEventId?: string | null;
  @IsOptional() @IsString() cutId?: string;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  cutIds?: string[];

  @IsOptional() @IsString() colorId?: string | null;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ProductColorVariantDto)
  colorVariants?: ProductColorVariantDto[];

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  sizeIds?: string[];

  @IsOptional() @IsString() @MaxLength(15_000_000) imageUrl?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(15)
  @IsString({ each: true })
  @MaxLength(15_000_000, { each: true })
  galleryImages?: string[];

  @IsOptional() @IsInt() @Min(0) @Max(90) discountPercent?: number;
}
