import * as argon2 from 'argon2';
import { BadRequestException } from '@nestjs/common';
import { ManageUserRolesUseCase } from './manage-user-roles.use-case';
import { UserRole } from '../../domain/user.entity';

describe('ManageUserRolesUseCase.updateUserByAdmin', () => {
  it('updates admin own customerName & customerPhone and syncs existing orders', async () => {
    const passwordHash = await argon2.hash('Admin123456');
    const tx = {
      user: {
        update: jest.fn().mockResolvedValue({
          id: 'admin-1',
          email: 'admin@amias.com',
          customerName: 'Leonid Calongos',
          alias: 'Leonid',
          customerPhone: '912345678',
          role: 'ADMIN',
          twoFactorEnabled: false,
        }),
      },
      roleAuditLog: { create: jest.fn() },
      order: { updateMany: jest.fn().mockResolvedValue({ count: 3 }) },
    };
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'admin-1',
          email: 'admin@amias.com',
          customerName: 'Carlos Rivas',
          alias: null,
          customerPhone: '987654321',
          role: 'ADMIN',
          passwordHash,
        }),
      },
      $transaction: jest.fn((fn: (c: typeof tx) => any) => fn(tx)),
    } as any;

    const useCase = new ManageUserRolesUseCase(prisma);
    const res = await useCase.updateUserByAdmin({
      actorUserId: 'admin-1',
      targetUserId: 'admin-1',
      customerName: 'Leonid Calongos',
      customerPhone: '+51 912 345 678',
      currentPassword: 'Admin123456',
      syncOrders: true,
    });

    expect(tx.order.updateMany).toHaveBeenCalledWith({
      where: { userId: 'admin-1' },
      data: { customerName: 'Leonid Calongos', customerPhone: '912345678' },
    });
    expect(res.updatedOrdersCount).toBe(3);
    expect(res.user.customerName).toBe('Leonid Calongos');
  });

  it('prevents an admin from changing their own role even inside full edit', async () => {
    const passwordHash = await argon2.hash('Admin123456');
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'admin-1',
          email: 'admin@amias.com',
          role: 'ADMIN',
          passwordHash,
        }),
      },
    } as any;

    const useCase = new ManageUserRolesUseCase(prisma);
    await expect(
      useCase.updateUserByAdmin({
        actorUserId: 'admin-1',
        targetUserId: 'admin-1',
        role: UserRole.CLIENT,
        currentPassword: 'Admin123456',
      }),
    ).rejects.toThrow(BadRequestException);
  });
});
