import {
  BadRequestException,
  ConflictException,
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
          alias: true,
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

  private async verifyAdminAndTarget(actorUserId: string, targetUserId: string, currentPassword: string) {
    const [actor, target] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: actorUserId } }),
      this.prisma.user.findUnique({ where: { id: targetUserId } }),
    ]);
    if (!actor) throw new UnauthorizedException('Sesión de administrador inválida.');
    if (actor.role !== Role.ADMIN) throw new ForbiddenException('Solo un administrador puede gestionar usuarios.');
    if (!target) throw new NotFoundException('La cuenta objetivo no existe.');
    const passwordValid = await argon2.verify(actor.passwordHash, currentPassword);
    if (!passwordValid) throw new UnauthorizedException('Contraseña actual incorrecta. No se guardaron cambios.');
    return { actor, target };
  }

  async changeUserRole(params: {
    actorUserId: string;
    targetUserId: string;
    newRole: UserRole;
    currentPassword: string;
    reason?: string;
  }) {
    const { actorUserId, targetUserId, newRole, currentPassword, reason } = params;
    if (actorUserId === targetUserId) throw new BadRequestException('Por seguridad, no puedes modificar tu propio rol.');
    const { actor, target } = await this.verifyAdminAndTarget(actorUserId, targetUserId, currentPassword);
    if (target.role === (newRole as Role)) throw new BadRequestException(`La cuenta ya posee el rol ${newRole}.`);
    if (target.role === Role.ADMIN && newRole !== UserRole.ADMIN) {
      const adminCount = await this.prisma.user.count({ where: { role: Role.ADMIN } });
      if (adminCount <= 1) throw new BadRequestException('Debe permanecer al menos un administrador activo.');
    }

    const updatedUser = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: target.id },
        data: { role: newRole as Role },
        select: { id: true, email: true, customerName: true, customerPhone: true, role: true, twoFactorEnabled: true },
      });
      await tx.roleAuditLog.create({
        data: { actorUserId: actor.id, targetUserId: target.id, previousRole: target.role, newRole: newRole as Role, reason: reason?.trim() || null },
      });
      return updated;
    });
    return { message: `Rol de ${updatedUser.email} actualizado a ${updatedUser.role}.`, user: updatedUser };
  }

  async updateUserByAdmin(params: {
    actorUserId: string;
    targetUserId: string;
    customerName?: string;
    alias?: string;
    customerPhone?: string;
    email?: string;
    role?: UserRole;
    syncOrders?: boolean;
    reason?: string;
    currentPassword: string;
  }) {
    const { actor, target } = await this.verifyAdminAndTarget(params.actorUserId, params.targetUserId, params.currentPassword);

    const patch: {
      customerName?: string;
      alias?: string | null;
      customerPhone?: string | null;
      email?: string;
      role?: Role;
    } = {};

    if (params.customerName !== undefined) {
      const cleanName = params.customerName.trim();
      if (cleanName.length < 2) {
        throw new BadRequestException('El nombre completo debe tener al menos 2 caracteres.');
      }
      if (cleanName !== (target.customerName || '')) patch.customerName = cleanName;
    }

    if (params.alias !== undefined) {
      const cleanAlias = params.alias.trim().slice(0, 16) || null;
      if (cleanAlias !== (target.alias || null)) patch.alias = cleanAlias;
    }

    if (params.customerPhone !== undefined) {
      const rawPhone = params.customerPhone.trim();
      if (!rawPhone) {
        if (target.customerPhone) patch.customerPhone = null;
      } else {
        const digits = rawPhone.replace(/\D/g, '');
        const localDigits = digits.startsWith('51') && digits.length === 11 ? digits.slice(2) : digits;
        if (!/^\d{9,15}$/.test(localDigits)) {
          throw new BadRequestException('Ingresa un número celular válido (9 a 15 dígitos).');
        }
        if (localDigits !== (target.customerPhone || '')) patch.customerPhone = localDigits;
      }
    }

    if (params.email !== undefined) {
      const cleanEmail = params.email.trim().toLowerCase();
      if (cleanEmail && cleanEmail !== target.email.toLowerCase()) {
        const conflict = await this.prisma.user.findUnique({ where: { email: cleanEmail } });
        if (conflict && conflict.id !== target.id) {
          throw new ConflictException('Este correo ya está registrado en otra cuenta.');
        }
        patch.email = cleanEmail;
      }
    }

    const roleChanging = params.role !== undefined && (params.role as Role) !== target.role;
    if (roleChanging) {
      if (params.actorUserId === params.targetUserId) {
        throw new BadRequestException('Por seguridad, no puedes modificar tu propio rol.');
      }
      if (target.role === Role.ADMIN && params.role !== UserRole.ADMIN) {
        const adminCount = await this.prisma.user.count({ where: { role: Role.ADMIN } });
        if (adminCount <= 1) {
          throw new BadRequestException('Debe permanecer al menos un administrador activo.');
        }
      }
      patch.role = params.role as Role;
    }

    if (Object.keys(patch).length === 0) {
      throw new BadRequestException('No se detectaron cambios para guardar.');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id: target.id },
        data: patch,
        select: {
          id: true,
          email: true,
          customerName: true,
          alias: true,
          customerPhone: true,
          role: true,
          twoFactorEnabled: true,
        },
      });

      if (roleChanging && patch.role) {
        await tx.roleAuditLog.create({
          data: {
            actorUserId: actor.id,
            targetUserId: target.id,
            previousRole: target.role,
            newRole: patch.role,
            reason: params.reason?.trim() || null,
          },
        });
      }

      let updatedOrdersCount = 0;
      if (
        params.syncOrders !== false &&
        (patch.customerName !== undefined || patch.customerPhone)
      ) {
        const synced = await tx.order.updateMany({
          where: { userId: target.id },
          data: {
            ...(patch.customerName !== undefined ? { customerName: patch.customerName } : {}),
            ...(patch.customerPhone ? { customerPhone: patch.customerPhone } : {}),
          },
        });
        updatedOrdersCount = synced.count;
      }

      return { updated, updatedOrdersCount };
    });

    return {
      message:
        result.updatedOrdersCount > 0
          ? `Usuario actualizado y sincronizado en ${result.updatedOrdersCount} pedido(s).`
          : `Usuario '${result.updated.customerName || result.updated.email}' actualizado correctamente.`,
      user: result.updated,
      updatedOrdersCount: result.updatedOrdersCount,
    };
  }
}
