import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import { USER_REPOSITORY, UserRepository } from '../../domain/user.repository';
import { UserEntity } from '../../domain/user.entity';
import { JwtService } from '../../infrastructure/services/jwt.service';
import { PrismaService } from '../../../../prisma/prisma.service';

export interface LoginResult {
  requiresTwoFactor: boolean;
  tempToken?: string;
  accessToken?: string;
  refreshToken?: string;
  user: UserEntity;
}

@Injectable()
export class LoginUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async execute(email: string, password: string): Promise<LoginResult> {
    const invalidCredentialsMessage =
      'Credenciales inválidas. Verifica tu correo y contraseña.';
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException(invalidCredentialsMessage);
    }

    let isPasswordValid = false;
    try {
      isPasswordValid = await argon2.verify(user.passwordHash, password);
    } catch {
      isPasswordValid = false;
    }

    if (!isPasswordValid) {
      throw new UnauthorizedException(invalidCredentialsMessage);
    }

    const securityRecord = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: { twoFactorEnabled: true },
    });

    if (securityRecord?.twoFactorEnabled) {
      const tempToken = this.jwtService.sign(
        {
          sub: user.id,
          email: user.email,
          jti: crypto.randomUUID(),
        },
        '2fa',
        5,
      );
      return {
        requiresTwoFactor: true,
        tempToken,
        user,
      };
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      jti: crypto.randomUUID(),
    };

    const accessMinutes = Number(process.env.JWT_ACCESS_EXPIRES_MINUTES || 120);
    const refreshMinutes = Number(process.env.JWT_REFRESH_EXPIRES_MINUTES || 7 * 24 * 60);
    const accessToken = this.jwtService.sign(payload, 'access', accessMinutes);
    const refreshToken = this.jwtService.sign(payload, 'refresh', refreshMinutes);

    return {
      requiresTwoFactor: false,
      accessToken,
      refreshToken,
      user,
    };
  }
}
