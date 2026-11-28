import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { ConcertEventsModule } from '../concert-events/concert-events.module';
import { INVENTORY_REPOSITORY } from './domain/inventory.repository';
import { SALES_SNAPSHOT_REPOSITORY } from './domain/sales-snapshot.repository';
import { DemandPredictionService } from './domain/demand-prediction.service';
import { SalesSnapshotDomainService } from './domain/sales-snapshot.entity';
import { PrismaInventoryRepository } from './infrastructure/persistence/prisma-inventory.repository';
import { PrismaSalesSnapshotRepository } from './infrastructure/persistence/prisma-sales-snapshot.repository';
import { GetStockMonitorUseCase } from './application/use-cases/get-stock-monitor.use-case';
import { RegisterBatchInflowUseCase } from './application/use-cases/register-batch-inflow.use-case';
import { GetInventoryParametersUseCase } from './application/use-cases/get-inventory-parameters.use-case';
import { CalculateConcertDeficitUseCase } from './application/use-cases/calculate-concert-deficit.use-case';
import {
  ExportSalesDatasetUseCase,
  GenerateSalesSnapshotUseCase,
} from './application/use-cases/sales-snapshot.use-cases';
import { InventoryController } from './presentation/inventory.controller';

@Module({
  imports: [PrismaModule, AuthModule, ConcertEventsModule],
  controllers: [InventoryController],
  providers: [
    {
      provide: INVENTORY_REPOSITORY,
      useClass: PrismaInventoryRepository,
    },
    {
      provide: SALES_SNAPSHOT_REPOSITORY,
      useClass: PrismaSalesSnapshotRepository,
    },
    DemandPredictionService,
    SalesSnapshotDomainService,
    GetStockMonitorUseCase,
    RegisterBatchInflowUseCase,
    GetInventoryParametersUseCase,
    CalculateConcertDeficitUseCase,
    GenerateSalesSnapshotUseCase,
    ExportSalesDatasetUseCase,
  ],
  exports: [
    GetStockMonitorUseCase,
    RegisterBatchInflowUseCase,
    CalculateConcertDeficitUseCase,
    GenerateSalesSnapshotUseCase,
    ExportSalesDatasetUseCase,
  ],
})
export class InventoryModule {}
