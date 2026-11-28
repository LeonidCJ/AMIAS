import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import { Role } from '@prisma/client';
import { PrismaService } from '../../../../prisma/prisma.service';
import { UserRole } from '../../domain/user.entity';

@Injectable()
export class ManageUserRolesUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async listUsersAndAudit(searchQuery?: string) {
    const q = searchQuery?.trim();
    const whereClause = q
      ? {
          OR: [
            { email: { contains: q, mode: 'insensitive' as const } },
            { customerName: { contains: q, mode: 'insensitive' as const } },
            { customerPhone: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : undefined;

    const [users, rawLogs] = await Promise.all([
      this.prisma.user.findMany({
        where: whereClause,
        orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
        select: {
          id: true,
          email: true,
          customerName: true,
          customerPhone: true,
          role: true,
          twoFactorEnabled: true,
          createdAt: true,
        },
        take: 100,
      }),
      this.prisma.roleAuditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 15,
      }),
    ]);

    const emailMap = new Map(users.map((u) => [u.id, u.email]));
    const missingIds = Array.from(
      new Set(
        rawLogs
          .flatMap((l) => [l.actorUserId, l.targetUserId])
          .filter((id) => !emailMap.has(id)),
      ),
    );

    if (missingIds.length > 0) {
      const extraUsers = await this.prisma.user.findMany({
        where: { id: { in: missingIds } },
        select: { id: true, email: true },
      });
      extraUsers.forEach((u) => emailMap.set(u.id, u.email));
    }

    const auditLogs = rawLogs.map((l) => ({
      id: l.id,
      actorEmail: emailMap.get(l.actorUserId) || l.actorUserId,
      targetEmail: emailMap.get(l.targetUserId) || l.targetUserId,
      previousRole: l.previousRole,
      newRole: l.newRole,
      reason: l.reason,
      createdAt: l.createdAt,
    }));

    return { users, auditLogs };
  }

  async changeUserRole(params: {
    actorUserId: string;
    targetUserId: string;
    newRole: UserRole;
    currentPassword: string;
    reason?: string;
  }) {
    const { actorUserId, targetUserId, newRole, currentPassword, reason } = params;

    if (actorUserId === targetUserId) {
      throw new BadRequestException('Por seguridad, no puedes modificar tu propio rol.');
    }

    const [actor, target] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: actorUserId } }),
      this.prisma.user.findUnique({ where: { id: targetUserId } }),
    ]);

    if (!actor) throw new UnauthorizedException('Sesión de administrador inválida.');
    if (actor.role !== Role.ADMIN) {
      throw new ForbiddenException('Solo un administrador puede gestionar roles.');
    }
    if (!target) throw new NotFoundException('La cuenta objetivo no existe.');

    const passwordValid = await argon2.verify(actor.passwordHash, currentPassword);
    if (!passwordValid) {
      throw new UnauthorizedException('Contraseña actual incorrecta. No se aplicó el cambio de rol.');
    }

    if (target.role === (newRole as Role)) {
      throw new BadRequestException(`La cuenta ya posee el rol ${newRole}.`);
    }

    if (target.role === Role.ADMIN && newRole !== UserRole.ADMIN) {
      const adminCount = await this.prisma.user.count({ where: { role: Role.ADMIN } });
      if (adminCount <= 1) {
        throw new BadRequestException('Debe permanecer al menos un administrador activo.');
      }
    }

    const updatedUser = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: target.id },
        data: { role: newRole as Role },
        select: {
          id: true,
          email: true,
          customerName: true,
          customerPhone: true,
          role: true,
          twoFactorEnabled: true,
        },
      });

      await tx.roleAuditLog.create({
        data: {
          actorUserId: actor.id,
          targetUserId: target.id,
          previousRole: target.role,
          newRole: newRole as Role,
          reason: reason?.trim() || null,
        },
      });

      return updated;
    });

    return {
      message: `Rol de ${updatedUser.email} actualizado a ${updatedUser.role}.`,
      user: updatedUser,
    };
  }
}
