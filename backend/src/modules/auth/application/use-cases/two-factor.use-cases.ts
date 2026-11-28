import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import { PrismaService } from '../../../../prisma/prisma.service';
import { JwtService } from '../../infrastructure/services/jwt.service';
import { TotpService } from '../../infrastructure/services/totp.service';

@Injectable()
export class TwoFactorUseCases {
  constructor(
    private readonly prisma: PrismaService,
    private readonly totpService: TotpService,
    private readonly jwtService: JwtService,
  ) {}

  async getStatus(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { twoFactorEnabled: true, twoFactorBackupCodes: true },
    });
    if (!user) throw new NotFoundException('Usuario no encontrado.');
    return {
      enabled: user.twoFactorEnabled,
      backupCodesRemaining: user.twoFactorBackupCodes.length,
    };
  }

  async beginSetup(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true },
    });
    if (!user) throw new NotFoundException('Usuario no encontrado.');

    const plainSecret = this.totpService.generateBase32Secret();
    const encryptedPending = this.totpService.encryptSecret(plainSecret);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { twoFactorPendingSecret: encryptedPending },
    });

    const assets = await this.totpService.createEnrollmentAssets(user.email, plainSecret);
    return {
      secret: assets.secret,
      qrCodeDataUrl: assets.qrCodeDataUrl,
    };
  }

  async confirmEnable(userId: string, code: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, twoFactorPendingSecret: true, twoFactorSecret: true },
    });
    if (!user) throw new NotFoundException('Usuario no encontrado.');

    if (!user.twoFactorPendingSecret) {
      throw new BadRequestException('Primero genera un código QR de configuración 2FA.');
    }

    const plainSecret = this.totpService.decryptSecret(user.twoFactorPendingSecret);
    const verification = this.totpService.verifyTotpCode(plainSecret, code);
    if (!verification.valid || verification.matchedStep === null) {
      throw new BadRequestException('El código de 6 dígitos es incorrecto o ha expirado.');
    }

    const { plainCodes, hashedCodes } = this.totpService.generateBackupCodes(6);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        twoFactorEnabled: true,
        twoFactorSecret: user.twoFactorPendingSecret,
        twoFactorPendingSecret: null,
        twoFactorBackupCodes: hashedCodes,
        lastTotpStep: verification.matchedStep,
      },
    });

    return {
      enabled: true,
      backupCodes: plainCodes,
      message: 'Autenticación de dos pasos (2FA) activada correctamente.',
    };
  }

  async verifyChallengeAndLogin(tempToken: string, rawCode: string) {
    const challenge = this.jwtService.verify(tempToken, '2fa');
    const user = await this.prisma.user.findUnique({
      where: { id: challenge.sub },
    });

    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
      throw new UnauthorizedException('Desafío 2FA inválido o cuenta sin 2FA activo.');
    }

    const plainSecret = this.totpService.decryptSecret(user.twoFactorSecret);
    const totpCheck = this.totpService.verifyTotpCode(plainSecret, rawCode);

    if (totpCheck.valid && totpCheck.matchedStep !== null) {
      if (user.lastTotpStep !== null && totpCheck.matchedStep <= user.lastTotpStep) {
        throw new UnauthorizedException(
          'Este código 2FA ya fue utilizado recientemente. Espera el siguiente código de tu app.',
        );
      }

      this.jwtService.consumeChallengeToken(challenge.jti, challenge.exp);
      await this.prisma.user.update({
        where: { id: user.id },
        data: { lastTotpStep: totpCheck.matchedStep },
      });
    } else {
      const candidateHash = this.totpService.hashBackupCode(rawCode);
      const matchIdx = user.twoFactorBackupCodes.indexOf(candidateHash);
      if (matchIdx === -1) {
        throw new UnauthorizedException('Código de verificación 2FA o código de respaldo inválido.');
      }

      this.jwtService.consumeChallengeToken(challenge.jti, challenge.exp);
      const updatedCodes = user.twoFactorBackupCodes.filter((_, idx) => idx !== matchIdx);
      await this.prisma.user.update({
        where: { id: user.id },
        data: { twoFactorBackupCodes: updatedCodes },
      });
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      jti: crypto.randomUUID(),
    };

    const accessToken = this.jwtService.sign(payload, 'access', 24 * 60);
    const refreshToken = this.jwtService.sign(payload, 'refresh', 7 * 24 * 60);

    return { accessToken, refreshToken, user };
  }

  async disable(userId: string, currentPassword: string, rawCode: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Usuario no encontrado.');

    const passwordValid = await argon2.verify(user.passwordHash, currentPassword);
    if (!passwordValid) {
      throw new UnauthorizedException('La contraseña actual es incorrecta.');
    }

    if (!user.twoFactorEnabled || !user.twoFactorSecret) {
      return { enabled: false, message: 'El 2FA ya se encontraba desactivado.' };
    }

    const plainSecret = this.totpService.decryptSecret(user.twoFactorSecret);
    const totpCheck = this.totpService.verifyTotpCode(plainSecret, rawCode);
    const backupHash = this.totpService.hashBackupCode(rawCode);
    const matchesBackup = user.twoFactorBackupCodes.includes(backupHash);

    if (!totpCheck.valid && !matchesBackup) {
      throw new BadRequestException('Código 2FA o de respaldo incorrecto.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
        twoFactorPendingSecret: null,
        twoFactorBackupCodes: [],
        lastTotpStep: null,
      },
    });

    return {
      enabled: false,
      message: 'Autenticación de dos pasos desactivada correctamente.',
    };
  }
}
