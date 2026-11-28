import { Module } from '@nestjs/common';
import { AuthModule } from '../../modules/auth/auth.module';
import { MediaController } from './media.controller';
import { StorageModule } from './storage.module';

@Module({
  imports: [AuthModule, StorageModule],
  controllers: [MediaController],
})
export class MediaModule {}
