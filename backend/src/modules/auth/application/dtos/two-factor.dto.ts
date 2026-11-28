import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class VerifyLoginTwoFactorDto {
  @IsString()
  @IsNotEmpty({ message: 'El token temporal de verificación es obligatorio.' })
  tempToken!: string;

  @IsString()
  @IsNotEmpty({ message: 'Ingresa el código de 6 dígitos o código de respaldo.' })
  code!: string;
}

export class EnableTwoFactorDto {
  @IsString()
  @IsNotEmpty({ message: 'Ingresa el código de 6 dígitos de tu app autenticadora.' })
  code!: string;
}

export class DisableTwoFactorDto {
  @IsString()
  @MinLength(6, { message: 'Debes confirmar tu contraseña actual.' })
  currentPassword!: string;

  @IsString()
  @IsNotEmpty({ message: 'Ingresa un código 2FA o código de respaldo válido.' })
  code!: string;
}
