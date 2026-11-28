import { IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '../../domain/user.entity';

export class UpdateUserRoleDto {
  @IsEnum(UserRole, { message: 'Rol destino inválido.' })
  role!: UserRole;

  @IsString()
  @IsNotEmpty({ message: 'Debes confirmar tu contraseña actual para cambiar permisos.' })
  @MinLength(6, { message: 'Contraseña de confirmación inválida.' })
  currentPassword!: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
