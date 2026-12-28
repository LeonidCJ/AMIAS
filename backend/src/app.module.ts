import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { StorageModule } from './core/storage/storage.module';
import { MediaModule } from './core/storage/media.module';
import { MailModule } from './core/mail/mail.module';
import { HealthModule } from './core/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { ConcertEventsModule } from './modules/concert-events/concert-events.module';
import { MasterDataModule } from './modules/master-data/master-data.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { ProductsModule } from './modules/products/products.module';
import { OrdersModule } from './modules/orders/orders.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { DeliveriesModule } from './modules/deliveries/deliveries.module';
import { FinanceModule } from './modules/finance/finance.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: Number(process.env.THROTTLE_TTL_MS || 60_000),
        limit: Number(process.env.THROTTLE_GLOBAL_LIMIT || 300),
      },
    ]),
    PrismaModule,
    StorageModule,
    MediaModule,
    MailModule,
    HealthModule,
    AuthModule,
    ConcertEventsModule,
    MasterDataModule,
    InventoryModule,
    ProductsModule,
    OrdersModule,
    PaymentsModule,
    DeliveriesModule,
    FinanceModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
