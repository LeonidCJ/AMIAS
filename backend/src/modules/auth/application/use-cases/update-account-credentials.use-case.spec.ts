import * as argon2 from 'argon2';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { UpdateAccountCredentialsUseCase } from './update-account-credentials.use-case';

describe('UpdateAccountCredentialsUseCase', () => {
  it('updates customerPhone cleanly for staff accounts after verifying currentPassword', async () => {
    const passwordHash = await argon2.hash('secret123');
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'u-1',
          email: 'operario@amias.com',
          role: 'OPERARIO',
          passwordHash,
          customerName: 'Operario AMIAS',
          customerPhone: '999888777',
        }),
        update: jest.fn().mockResolvedValue({
          id: 'u-1',
          email: 'operario@amias.com',
          role: 'OPERARIO',
          customerName: 'Operario AMIAS',
          customerPhone: '987654321',
        }),
      },
    } as any;
    const jwtService = { sign: jest.fn().mockReturnValue('new-jwt-token') } as any;

    const useCase = new UpdateAccountCredentialsUseCase(prisma, jwtService);
    const result = await useCase.execute('u-1', {
      currentPassword: 'secret123',
      newPhone: '+51 987 654 321',
    });

    expect(prisma.user.update).toHaveBeenCalledWith({
      where: { id: 'u-1' },
      data: { customerPhone: '987654321' },
    });
    expect(result.user.customerPhone).toBe('987654321');
  });

  it('rejects invalid phone formats and wrong current password', async () => {
    const passwordHash = await argon2.hash('secret123');
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'u-1',
          email: 'admin@amias.com',
          role: 'ADMIN',
          passwordHash,
        }),
      },
    } as any;
    const useCase = new UpdateAccountCredentialsUseCase(prisma, { sign: jest.fn() } as any);

    await expect(
      useCase.execute('u-1', { currentPassword: 'secret123', newPhone: '123' }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      useCase.execute('u-1', { currentPassword: 'wrong', newPhone: '987654321' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
