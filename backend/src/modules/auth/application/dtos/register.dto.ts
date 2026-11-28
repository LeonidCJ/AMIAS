import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Debes proporcionar un correo electrónico válido.' })
  @IsNotEmpty({ message: 'El correo electrónico no puede estar vacío.' })
  email!: string;

  @IsString({ message: 'La contraseña debe ser una cadena de texto.' })
  @IsNotEmpty({ message: 'La contraseña no puede estar vacía.' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres.' })
  password!: string;

  @IsString({ message: 'El nombre completo debe ser una cadena de texto.' })
  @IsOptional()
  @MaxLength(120, { message: 'El nombre completo no puede superar los 120 caracteres.' })
  customerName?: string;

  @IsString({ message: 'El alias debe ser una cadena de texto.' })
  @IsOptional()
  @MaxLength(16, { message: 'El alias no puede superar los 16 caracteres.' })
  alias?: string;

  @IsString({ message: 'El teléfono debe ser una cadena de texto.' })
  @IsOptional()
  customerPhone?: string;
}
