import { UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { LoginUserUseCase } from './login-user.use-case';
import { UserEntity, UserRole } from '../../domain/user.entity';
import { UserRepository } from '../../domain/user.repository';
import { JwtService } from '../../infrastructure/services/jwt.service';
import { PrismaService } from '../../../../prisma/prisma.service';

describe('LoginUserUseCase', () => {
  const buildDeps = (user: UserEntity | null) => {
    const userRepo: UserRepository = {
      findByEmail: jest.fn(async () => user),
      findById: jest.fn(async () => user),
      save: jest.fn(async (u) => u),
    };
    const jwtService = {
      sign: jest.fn((_payload, kind: string) => `signed-${kind}`),
    } as unknown as JwtService;
    const prisma = {
      user: {
        findUnique: jest.fn(async () => ({ twoFactorEnabled: false })),
      },
    } as unknown as PrismaService;
    return { userRepo, jwtService, prisma };
  };

  it('returns the exact same UnauthorizedException message for unknown email and wrong password', async () => {
    const hash = await argon2.hash('CorrectPass123');
    const validUser = new UserEntity('u-1', 'user@amias.com', hash, UserRole.CLIENT, new Date());

    const missingDeps = buildDeps(null);
    const wrongPassDeps = buildDeps(validUser);

    let missingErr: unknown;
    try {
      await new LoginUserUseCase(missingDeps.userRepo, missingDeps.jwtService, missingDeps.prisma).execute(
        'missing@amias.com',
        'AnyPass123',
      );
    } catch (err) {
      missingErr = err;
    }

    let wrongPassErr: unknown;
    try {
      await new LoginUserUseCase(wrongPassDeps.userRepo, wrongPassDeps.jwtService, wrongPassDeps.prisma).execute(
        'user@amias.com',
        'WrongPass999',
      );
    } catch (err) {
      wrongPassErr = err;
    }

    expect(missingErr).toBeInstanceOf(UnauthorizedException);
    expect(wrongPassErr).toBeInstanceOf(UnauthorizedException);
    expect((missingErr as UnauthorizedException).message).toBe(
      (wrongPassErr as UnauthorizedException).message,
    );
  });

  it('rejects malformed password hashes cleanly with UnauthorizedException instead of 500', async () => {
    const corruptedUser = new UserEntity(
      'u-2',
      'legacy@amias.com',
      'not-a-valid-argon2-hash',
      UserRole.CLIENT,
      new Date(),
    );
    const deps = buildDeps(corruptedUser);
    const useCase = new LoginUserUseCase(deps.userRepo, deps.jwtService, deps.prisma);

    await expect(useCase.execute('legacy@amias.com', 'anything')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('authenticates valid credentials and issues access and refresh tokens', async () => {
    const hash = await argon2.hash('ValidPass123!');
    const validUser = new UserEntity('u-3', 'ok@amias.com', hash, UserRole.CLIENT, new Date());
    const deps = buildDeps(validUser);
    const useCase = new LoginUserUseCase(deps.userRepo, deps.jwtService, deps.prisma);

    const result = await useCase.execute('ok@amias.com', 'ValidPass123!');
    expect(result.requiresTwoFactor).toBe(false);
    expect(result.accessToken).toBe('signed-access');
    expect(result.refreshToken).toBe('signed-refresh');
  });
});
