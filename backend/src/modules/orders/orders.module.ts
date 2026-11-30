import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { ORDER_REPOSITORY } from './domain/order.repository';
import { PrismaOrderRepository } from './infrastructure/persistence/prisma-order.repository';
import { CreateOrderUseCase } from './application/use-cases/create-order.use-case';
import { GetCustomerProfileAndPatternUseCase } from './application/use-cases/get-customer-profile-and-pattern.use-case';
import { UpdateCustomerPreferencesUseCase } from './application/use-cases/update-customer-preferences.use-case';
import { GetWorkshopQueueUseCase } from './application/use-cases/get-workshop-queue.use-case';
import { UpdateOrderStatusUseCase } from './application/use-cases/update-order-status.use-case';
import { StartProductionUseCase } from './application/use-cases/start-production.use-case';
import { GetArtPresignedUrlUseCase } from './application/use-cases/get-art-presigned-url.use-case';
import { OrderCleanupUseCase } from './application/use-cases/order-cleanup.use-case';
import { OrdersController } from './presentation/orders.controller';
import { CuttingStateGuardMiddleware } from './infrastructure/middlewares/cutting-state-guard.middleware';
import { PrismaNotificationRepository } from './infrastructure/persistence/prisma-notification.repository';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [OrdersController],
  providers: [
    {
      provide: ORDER_REPOSITORY,
      useClass: PrismaOrderRepository,
    },
    PrismaNotificationRepository,
    CreateOrderUseCase,
    GetCustomerProfileAndPatternUseCase,
    UpdateCustomerPreferencesUseCase,
    GetWorkshopQueueUseCase,
    UpdateOrderStatusUseCase,
    StartProductionUseCase,
    GetArtPresignedUrlUseCase,
    OrderCleanupUseCase,
    CuttingStateGuardMiddleware,
  ],
  exports: [ORDER_REPOSITORY],
})
export class OrdersModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(CuttingStateGuardMiddleware)
      .forRoutes(
        { path: 'orders/:id/status', method: RequestMethod.PATCH },
        { path: 'workshop/orders/:orderId/start-production', method: RequestMethod.POST },
      );
  }
}
