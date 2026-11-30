import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateAccountCredentialsDto {
  @IsString({ message: 'Debes ingresar tu contraseña actual para confirmar los cambios.' })
  @MinLength(1, { message: 'La contraseña actual es obligatoria.' })
  currentPassword!: string;

  @IsOptional()
  @IsEmail({}, { message: 'Ingresa un correo electrónico válido.' })
  newEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20, { message: 'El número celular no puede superar los 20 caracteres.' })
  newPhone?: string;

  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'La nueva contraseña debe tener al menos 6 caracteres.' })
  newPassword?: string;
}
