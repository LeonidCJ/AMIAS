import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { USER_REPOSITORY } from './domain/user.repository';
import { PrismaUserRepository } from './infrastructure/persistence/prisma-user.repository';
import { RegisterUserUseCase } from './application/use-cases/register-user.use-case';
import { LoginUserUseCase } from './application/use-cases/login-user.use-case';
import { RefreshSessionUseCase } from './application/use-cases/refresh-session.use-case';
import { UpdateAccountCredentialsUseCase } from './application/use-cases/update-account-credentials.use-case';
import { TwoFactorUseCases } from './application/use-cases/two-factor.use-cases';
import { ManageUserRolesUseCase } from './application/use-cases/manage-user-roles.use-case';
import { AuthController } from './presentation/auth.controller';
import { UsersAdminController } from './presentation/users-admin.controller';
import { JwtService } from './infrastructure/services/jwt.service';
import { TotpService } from './infrastructure/services/totp.service';

@Module({
  imports: [PrismaModule],
  controllers: [AuthController, UsersAdminController],
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
    RegisterUserUseCase,
    LoginUserUseCase,
    RefreshSessionUseCase,
    UpdateAccountCredentialsUseCase,
    TwoFactorUseCases,
    ManageUserRolesUseCase,
    JwtService,
    TotpService,
  ],
  exports: [USER_REPOSITORY, JwtService],
})
export class AuthModule {}
