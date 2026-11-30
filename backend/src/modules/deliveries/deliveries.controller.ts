import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CloudinaryMediaService } from '../../core/storage/cloudinary-media.service';
import { JwtAuthGuard } from '../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/infrastructure/guards/roles.guard';
import { Roles } from '../auth/infrastructure/decorators/roles.decorator';
import { UserRole } from '../auth/domain/user.entity';
import {
  CreateDeliveryShowcaseDto,
  UpdateDeliveryShowcaseDto,
} from './dto/delivery-showcase.dto';

@Controller('deliveries/showcase')
export class DeliveriesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mediaService: CloudinaryMediaService,
  ) {}

  @Get()
  async listPublicShowcase() {
    return this.prisma.deliveryShowcase.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      take: 12,
    });
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async listAdminShowcase() {
    return this.prisma.deliveryShowcase.findMany({
      orderBy: [{ createdAt: 'desc' }],
      take: 50,
    });
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async createShowcaseItem(@Body() dto: CreateDeliveryShowcaseDto) {
    const uploadedUrl = await this.mediaService.uploadPublicCatalogImage(
      dto.imageUrl,
      'amias/deliveries',
    );
    if (!uploadedUrl) {
      throw new BadRequestException('No se pudo procesar la imagen de entrega.');
    }

    const item = await this.prisma.deliveryShowcase.create({
      data: {
        imageUrl: uploadedUrl,
        caption: dto.caption?.trim() || null,
        location: dto.location?.trim() || null,
        isActive: dto.isActive ?? true,
      },
    });
    return { message: 'Fotografía de entrega publicada.', item };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async updateShowcaseItem(
    @Param('id') id: string,
    @Body() dto: UpdateDeliveryShowcaseDto,
  ) {
    const existing = await this.prisma.deliveryShowcase.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('Registro de entrega no encontrado.');
    }
    const item = await this.prisma.deliveryShowcase.update({
      where: { id },
      data: {
        ...(dto.caption !== undefined ? { caption: dto.caption.trim() || null } : {}),
        ...(dto.location !== undefined ? { location: dto.location.trim() || null } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });
    return { message: 'Entrega actualizada correctamente.', item };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async deleteShowcaseItem(@Param('id') id: string) {
    await this.prisma.deliveryShowcase.deleteMany({ where: { id } });
    return { message: 'Fotografía eliminada de la galería.' };
  }
}
