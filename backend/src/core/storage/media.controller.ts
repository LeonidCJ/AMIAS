import {
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../../modules/auth/infrastructure/guards/jwt-auth.guard';
import {
  ParseAndVerifyDtfArtworkPipe,
  UploadedFilePayload,
} from '../pipes/parse-and-verify-image-file.pipe';
import { CloudinaryMediaService } from './cloudinary-media.service';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: CloudinaryMediaService) {}

  @Post('dtf-artwork')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024, files: 1 },
    }),
  )
  async uploadDtfArtwork(
    @UploadedFile(ParseAndVerifyDtfArtworkPipe) file: UploadedFilePayload,
  ) {
    const storedRef = await this.mediaService.uploadPrivateBuffer(
      file.buffer,
      file.originalname || 'artwork.png',
      'amias/dtf-arts',
    );
    const signedPreviewUrl = this.mediaService.resolvePrivateSignedUrl(storedRef, 900);

    return {
      message: 'Arte DTF verificado y almacenado de forma segura.',
      artUrl: storedRef,
      signedPreviewUrl,
      format: file.mimetype === 'image/svg+xml' ? 'SVG' : (file.mimetype || 'image/png').replace('image/', '').toUpperCase(),
      sizeBytes: file.buffer.length,
      sanitized: file.mimetype === 'image/svg+xml',
      cloudinaryActive: this.mediaService.isConfigured(),
    };
  }
}
