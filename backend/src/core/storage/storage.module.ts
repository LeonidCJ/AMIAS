import { Global, Module } from '@nestjs/common';
import { CloudinaryMediaService } from './cloudinary-media.service';

@Global()
@Module({
  providers: [CloudinaryMediaService],
  exports: [CloudinaryMediaService],
})
export class StorageModule {}
