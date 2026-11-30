import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { UserRole } from '../../domain/user.entity';

export class UpdateAdminUserDto {
  @IsOptional()
  @IsString({ message: 'El nombre completo debe ser texto.' })
  @MinLength(2, { message: 'El nombre completo debe tener al menos 2 caracteres.' })
  @MaxLength(120, { message: 'El nombre completo no puede superar 120 caracteres.' })
  customerName?: string;

  @IsOptional()
  @IsString({ message: 'El alias debe ser texto.' })
  @MaxLength(16, { message: 'El alias no puede superar 16 caracteres.' })
  alias?: string;

  @IsOptional()
  @IsString({ message: 'El teléfono debe ser texto.' })
  @MaxLength(20, { message: 'El teléfono no puede superar 20 caracteres.' })
  customerPhone?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  email?: string;

  @IsOptional()
  @IsEnum(UserRole, { message: 'Rol inválido. Usa ADMIN, OPERARIO o CLIENT.' })
  role?: UserRole;

  @IsOptional()
  @IsBoolean()
  syncOrders?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  reason?: string;

  @IsString({ message: 'Tu contraseña actual es obligatoria para confirmar cambios.' })
  @MinLength(1, { message: 'Debes confirmar tu contraseña actual.' })
  currentPassword!: string;
}
