import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { FINANCE_REPOSITORY } from './domain/finance.repository';
import { PrismaFinanceRepository } from './infrastructure/persistence/prisma-finance.repository';
import { GetFinanceDashboardUseCase } from './application/use-cases/get-finance-dashboard.use-case';
import { ManageFinanceEntriesUseCase } from './application/use-cases/manage-finance-entries.use-case';
import { FinanceController } from './presentation/finance.controller';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [FinanceController],
  providers: [
    {
      provide: FINANCE_REPOSITORY,
      useClass: PrismaFinanceRepository,
    },
    GetFinanceDashboardUseCase,
    ManageFinanceEntriesUseCase,
  ],
  exports: [GetFinanceDashboardUseCase, ManageFinanceEntriesUseCase],
})
export class FinanceModule {}
