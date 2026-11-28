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
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { PrismaService } from '../../../prisma/prisma.service';
import { JwtAuthGuard } from '../../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/infrastructure/guards/roles.guard';
import { Roles } from '../../auth/infrastructure/decorators/roles.decorator';
import { UserRole } from '../../auth/domain/user.entity';
import { JwtService } from '../../auth/infrastructure/services/jwt.service';
import {
  CreateProductRequestDto,
  ReviewProductRequestDto,
} from '../application/dtos/product-requests.dto';
import {
  enforceRequestRateLimit,
  validateSafeProductSuggestion,
} from '../application/utils/request-moderation.util';

@Controller('product-requests')
export class ProductRequestsController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  @Post()
  async create(@Body() dto: CreateProductRequestDto, @Req() req: Request) {
    // Campo trampa oculto para bots automatizados: descarta sin guardar en DB
    if (dto.website && dto.website.trim().length > 0) {
      return { message: '¡Solicitud recibida! Nuestro equipo la revisará pronto.', request: null };
    }

    let userId: string | null = null;
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const payload = this.jwtService.verify(authHeader.split(' ')[1], 'access');
        userId = payload?.sub || null;
      } catch {
        // Permite enviar sugerencias como visitante si el token expiró
      }
    }

    const forwarded = req.headers['x-forwarded-for'];
    const clientIp = Array.isArray(forwarded)
      ? forwarded[0]
      : (forwarded?.split(',')[0]?.trim() || req.ip || 'unknown');

    validateSafeProductSuggestion(dto.requestedTitle, dto.details);
    enforceRequestRateLimit(userId ? `u:${userId}` : `ip:${clientIp}`);

    const cleanTitle = dto.requestedTitle.trim();
    if (userId) {
      const duplicatePending = await this.prisma.productRequest.findFirst({
        where: {
          userId,
          category: dto.category,
          status: 'PENDING',
          requestedTitle: { equals: cleanTitle, mode: 'insensitive' },
        },
      });
      if (duplicatePending) {
        throw new BadRequestException('Ya enviaste esta misma sugerencia y está pendiente de revisión.');
      }
    }

    const created = await this.prisma.productRequest.create({
      data: {
        category: dto.category,
        requestedTitle: cleanTitle,
        details: dto.details?.trim() || null,
        preferredHex: dto.preferredHex?.trim() ? dto.preferredHex.trim().toUpperCase() : null,
        requesterName: dto.requesterName?.trim() || null,
        requesterEmail: dto.requesterEmail?.trim() || null,
        userId,
      },
    });

    return {
      message: '¡Solicitud recibida! Nuestro equipo la revisará pronto.',
      request: created,
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async listAll() {
    const requests = await this.prisma.productRequest.findMany({
      include: {
        user: { select: { id: true, customerName: true, alias: true, email: true } },
      },
      orderBy: [{ createdAt: 'desc' }],
    });

    const demandCounts = new Map<string, number>();
    for (const r of requests) {
      const key = `${r.category}:${r.requestedTitle.trim().toLowerCase()}`;
      demandCounts.set(key, (demandCounts.get(key) || 0) + 1);
    }

    const pendingCount = requests.filter((r) => r.status === 'PENDING').length;

    return {
      pendingCount,
      requests: requests.map((r) => ({
        ...r,
        similarCount: demandCounts.get(`${r.category}:${r.requestedTitle.trim().toLowerCase()}`) || 1,
      })),
    };
  }

  @Patch(':id/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async review(@Param('id') id: string, @Body() dto: ReviewProductRequestDto) {
    const existing = await this.prisma.productRequest.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('La solicitud no fue encontrada.');
    }

    const cleanNote = dto.adminNote?.trim() || null;

    const updated = await this.prisma.$transaction(async (tx) => {
      const saved = await tx.productRequest.update({
        where: { id },
        data: {
          status: dto.status,
          adminNote: cleanNote,
        },
      });

      if (saved.userId) {
        const isApproved = dto.status === 'APPROVED';
        await tx.notification.create({
          data: {
            userId: saved.userId,
            type: isApproved ? 'REQUEST_APPROVED' : 'REQUEST_REJECTED',
            title: isApproved
              ? `Solicitud aprobada: ${saved.requestedTitle}`
              : `Actualización sobre tu solicitud: ${saved.requestedTitle}`,
            message:
              cleanNote ||
              (isApproved
                ? 'Tu sugerencia fue aprobada para próxima producción en AMIAS.'
                : 'Por ahora no incorporaremos esta solicitud al catálogo, gracias por tu idea.'),
          },
        });
      }

      return saved;
    });

    return {
      message:
        dto.status === 'APPROVED'
          ? 'Solicitud aprobada y notificada al cliente.'
          : 'Solicitud marcada como descartada.',
      request: updated,
    };
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async remove(@Param('id') id: string) {
    const existing = await this.prisma.productRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('La solicitud no fue encontrada.');
    await this.prisma.productRequest.delete({ where: { id } });
    return { message: 'Solicitud eliminada.' };
  }
}
