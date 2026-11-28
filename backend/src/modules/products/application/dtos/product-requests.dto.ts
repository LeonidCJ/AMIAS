import { IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CreateProductRequestDto {
  @IsString()
  @IsIn(['MODEL', 'COLOR', 'CONCERT'], { message: 'La categoría debe ser MODEL, COLOR o CONCERT.' })
  category!: 'MODEL' | 'COLOR' | 'CONCERT';

  @IsString({ message: 'El nombre solicitado debe ser texto.' })
  @IsNotEmpty({ message: 'Indica el modelo, color o concierto que buscas.' })
  @MaxLength(100, { message: 'Máximo 100 caracteres.' })
  requestedTitle!: string;

  @IsOptional()
  @IsString()
  @MaxLength(350, { message: 'El detalle no puede superar los 350 caracteres.' })
  details?: string;

  @IsOptional()
  @IsString()
  @Matches(/^$|^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, { message: 'Formato hexadecimal inválido.' })
  preferredHex?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  requesterName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  requesterEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  website?: string;
}

export class ReviewProductRequestDto {
  @IsString()
  @IsIn(['APPROVED', 'REJECTED'], { message: 'El estado debe ser APPROVED o REJECTED.' })
  status!: 'APPROVED' | 'REJECTED';

  @IsOptional()
  @IsString()
  @MaxLength(250, { message: 'La nota no puede superar los 250 caracteres.' })
  adminNote?: string;
}
