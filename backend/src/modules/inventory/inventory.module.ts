import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { ConcertEventsModule } from '../concert-events/concert-events.module';
import { INVENTORY_REPOSITORY } from './domain/inventory.repository';
import { PrismaInventoryRepository } from './infrastructure/persistence/prisma-inventory.repository';
import { GetStockMonitorUseCase } from './application/use-cases/get-stock-monitor.use-case';
import { RegisterBatchInflowUseCase } from './application/use-cases/register-batch-inflow.use-case';
import { GetInventoryParametersUseCase } from './application/use-cases/get-inventory-parameters.use-case';
import { InventoryController } from './presentation/inventory.controller';

@Module({
  imports: [PrismaModule, AuthModule, ConcertEventsModule],
  controllers: [InventoryController],
  providers: [
    {
      provide: INVENTORY_REPOSITORY,
      useClass: PrismaInventoryRepository,
    },
    GetStockMonitorUseCase,
    RegisterBatchInflowUseCase,
    GetInventoryParametersUseCase,
  ],
  exports: [GetStockMonitorUseCase, RegisterBatchInflowUseCase],
})
export class InventoryModule {}
