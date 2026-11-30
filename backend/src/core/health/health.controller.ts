import { Controller, Get, Optional, ServiceUnavailableException } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { PrismaService } from '../../prisma/prisma.service';
import { CloudinaryMediaService } from '../storage/cloudinary-media.service';
import { BrevoMailService } from '../mail/brevo-mail.service';

@Controller('health')
@SkipThrottle()
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mediaService: CloudinaryMediaService,
    @Optional()
    private readonly mailService?: BrevoMailService,
  ) {}

  @Get()
  async check() {
    const startedAt = Date.now();
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        status: 'ok',
        service: 'amias-backend',
        database: 'up',
        dbLatencyMs: Date.now() - startedAt,
        cloudinaryConfigured: this.mediaService.isConfigured(),
        brevoConfigured: Boolean(this.mailService?.isConfigured()),
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
      };
    } catch {
      throw new ServiceUnavailableException({
        status: 'error',
        service: 'amias-backend',
        database: 'down',
        timestamp: new Date().toISOString(),
      });
    }
  }
}
