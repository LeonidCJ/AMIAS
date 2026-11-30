import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { DeliveriesController } from './deliveries.controller';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [DeliveriesController],
})
export class DeliveriesModule {}
