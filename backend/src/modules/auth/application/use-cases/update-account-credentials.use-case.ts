import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { PrismaService } from '../../../../prisma/prisma.service';
import { JwtService } from '../../infrastructure/services/jwt.service';
import { UpdateAccountCredentialsDto } from '../dtos/update-account-credentials.dto';

@Injectable()
export class UpdateAccountCredentialsUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async execute(userId: string, dto: UpdateAccountCredentialsDto) {
    const cleanEmail = dto.newEmail?.trim().toLowerCase();
    const cleanNewPassword = dto.newPassword?.trim();

    if (!cleanEmail && !cleanNewPassword) {
      throw new BadRequestException('Debes indicar un nuevo correo o una nueva contraseña.');
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    const validCurrent = await argon2.verify(user.passwordHash, dto.currentPassword);
    if (!validCurrent) {
      throw new UnauthorizedException('La contraseña actual no es correcta.');
    }

    if (cleanEmail && cleanEmail !== user.email.toLowerCase()) {
      const existing = await this.prisma.user.findUnique({ where: { email: cleanEmail } });
      if (existing && existing.id !== user.id) {
        throw new ConflictException('Este correo electrónico ya está asociado a otra cuenta.');
      }
    }

    const updatedData: { email?: string; passwordHash?: string } = {};
    if (cleanEmail) updatedData.email = cleanEmail;
    if (cleanNewPassword) updatedData.passwordHash = await argon2.hash(cleanNewPassword);

    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: updatedData,
    });

    const accessToken = this.jwtService.sign(
      { sub: updated.id, email: updated.email, role: updated.role },
      'access',
    );

    return {
      accessToken,
      user: {
        id: updated.id,
        email: updated.email,
        role: updated.role,
        customerName: updated.customerName || updated.email.split('@')[0],
        customerPhone: updated.customerPhone || '',
      },
    };
  }
}
