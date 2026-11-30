import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { CreateOrderDto } from '../application/dtos/create-order.dto';
import { UpdateOrderStatusDto } from '../application/dtos/update-order-status.dto';
import { CreateOrderUseCase } from '../application/use-cases/create-order.use-case';
import { GetCustomerProfileAndPatternUseCase } from '../application/use-cases/get-customer-profile-and-pattern.use-case';
import {
  UpdateCustomerPreferencesDto,
  UpdateCustomerPreferencesUseCase,
} from '../application/use-cases/update-customer-preferences.use-case';
import { GetWorkshopQueueUseCase } from '../application/use-cases/get-workshop-queue.use-case';
import { UpdateOrderStatusUseCase } from '../application/use-cases/update-order-status.use-case';
import { StartProductionUseCase } from '../application/use-cases/start-production.use-case';
import { GetArtPresignedUrlUseCase } from '../application/use-cases/get-art-presigned-url.use-case';
import {
  OrderCleanupScope,
  OrderCleanupUseCase,
} from '../application/use-cases/order-cleanup.use-case';
import { JwtAuthGuard } from '../../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/infrastructure/guards/roles.guard';
import { Roles } from '../../auth/infrastructure/decorators/roles.decorator';
import { JwtService } from '../../auth/infrastructure/services/jwt.service';
import { UserRole } from '../../auth/domain/user.entity';
import { PrismaNotificationRepository } from '../infrastructure/persistence/prisma-notification.repository';

@Controller()
export class OrdersController {
  constructor(
    private readonly createOrderUseCase: CreateOrderUseCase,
    private readonly getCustomerProfileAndPatternUseCase: GetCustomerProfileAndPatternUseCase,
    private readonly updateCustomerPreferencesUseCase: UpdateCustomerPreferencesUseCase,
    private readonly getWorkshopQueueUseCase: GetWorkshopQueueUseCase,
    private readonly updateOrderStatusUseCase: UpdateOrderStatusUseCase,
    private readonly startProductionUseCase: StartProductionUseCase,
    private readonly getArtPresignedUrlUseCase: GetArtPresignedUrlUseCase,
    private readonly orderCleanupUseCase: OrderCleanupUseCase,
    private readonly notificationRepo: PrismaNotificationRepository,
    private readonly jwtService: JwtService,
  ) {}

  @Post('orders/checkout')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: Number(process.env.THROTTLE_CHECKOUT_LIMIT || 30), ttl: 60_000 } })
  async checkout(
    @Body() dto: CreateOrderDto,
    @Req() req: Request & { user?: { userId: string } },
  ) {
    const order = await this.createOrderUseCase.execute(dto, req.user?.userId);
    return {
      message: 'Order created successfully',
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        totalAmount: order.totalAmount,
        shippingCost: order.shippingCost,
        deliveryMode: order.deliveryMode,
        deliveryDistrict: order.deliveryDistrict,
        shalomAgencyAddress: order.shalomAgencyAddress,
        status: order.status,
        items: order.items,
        createdAt: order.createdAt,
      },
    };
  }

  @Get('customers/me/profile-and-pattern')
  @UseGuards(JwtAuthGuard)
  async getMyProfileAndPattern(@Req() req: Request & { user?: { userId: string } }) {
    return this.getCustomerProfileAndPatternUseCase.execute(req.user!.userId);
  }

  // Protegido con JWT contra BOLA/IDOR: clientes solo acceden a su propio userId del token
  @Get('customers/:identifier/profile-and-pattern')
  @UseGuards(JwtAuthGuard)
  async getCustomerProfileAndPattern(
    @Param('identifier') identifier: string,
    @Req() req: Request & { user?: { userId: string; role: string } },
  ) {
    const isStaff =
      req.user?.role === UserRole.ADMIN || req.user?.role === UserRole.OPERARIO;
    return this.getCustomerProfileAndPatternUseCase.execute(isStaff ? identifier : req.user!.userId);
  }

  @Patch('customers/me/preferences')
  @UseGuards(JwtAuthGuard)
  async updateMyPreferences(
    @Req() req: Request & { user?: { userId: string } },
    @Body() dto: UpdateCustomerPreferencesDto,
  ) {
    const updated = await this.updateCustomerPreferencesUseCase.execute(req.user!.userId, dto);
    return {
      message: 'Preferencias actualizadas correctamente.',
      user: updated,
    };
  }

  @Patch('customers/:identifier/preferences')
  @UseGuards(JwtAuthGuard)
  async updateCustomerPreferences(
    @Param('identifier') identifier: string,
    @Req() req: Request & { user?: { userId: string; role: string } },
    @Body() dto: UpdateCustomerPreferencesDto,
  ) {
    const isStaff =
      req.user?.role === UserRole.ADMIN || req.user?.role === UserRole.OPERARIO;
    const targetId = isStaff ? identifier : req.user!.userId;
    const updated = await this.updateCustomerPreferencesUseCase.execute(targetId, dto);
    return {
      message: 'Customer preferences updated successfully',
      user: updated,
    };
  }

  // TR-028: Workshop Priority Queue
  @Get('workshop/priority-queue')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async getWorkshopPriorityQueue() {
    return this.getWorkshopQueueUseCase.execute();
  }

  // TR-030 & TR-031: Atomic ACID Stock Deduction Transaction
  @Post('workshop/orders/:orderId/start-production')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async startProduction(@Param('orderId') orderId: string) {
    const order = await this.startProductionUseCase.execute(orderId);
    return {
      message: 'Confección iniciada y stock descontado en transacción atómica (ACID).',
      order,
    };
  }

  // TR-029: Presigned URL for DTF 300 DPI Artwork
  @Get('workshop/orders/:orderId/items/:itemId/art-presigned-url')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async getArtPresignedUrl(
    @Param('orderId') orderId: string,
    @Param('itemId') itemId: string,
    @Req() req: Request,
  ) {
    const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'http';
    const host = req.get('host');
    const requestOrigin = host ? `${proto}://${host}` : undefined;
    return this.getArtPresignedUrlUseCase.execute(orderId, itemId, requestOrigin);
  }

  @Get('workshop/orders/:orderId/items/:itemId/art-download')
  async downloadSignedArtwork(
    @Param('orderId') orderId: string,
    @Param('itemId') itemId: string,
    @Query('expires') expires: string,
    @Query('signature') signature: string,
    @Query('inline') inlineFlag: string | undefined,
    @Res() res: Response,
  ) {
    const resolved = await this.getArtPresignedUrlUseCase.resolveSignedArtworkDownload(
      orderId,
      itemId,
      expires,
      signature,
    );
    if (resolved.redirectUrl) {
      return res.redirect(resolved.redirectUrl);
    }
    res.setHeader('Content-Type', resolved.mimeType || 'application/octet-stream');
    res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const disposition = inlineFlag === '1' ? 'inline' : 'attachment';
    res.setHeader('Content-Disposition', `${disposition}; filename="${resolved.fileName}"`);
    return res.send(resolved.buffer);
  }

  // Operator status advancement & rejection reason
  @Patch('orders/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    const order = await this.updateOrderStatusUseCase.execute(id, dto.status, dto.reason);
    return {
      message: 'Order status updated successfully',
      order,
    };
  }

  @Get('workshop/orders/cleanup-summary')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async getCleanupSummary() {
    return this.orderCleanupUseCase.getCleanupSummary();
  }

  @Delete('workshop/orders/cleanup/history')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async cleanupOrderHistory(@Query('scope') scope?: OrderCleanupScope) {
    return this.orderCleanupUseCase.cleanupHistory(scope || 'ALL_HISTORY');
  }

  @Delete('workshop/orders/:orderId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async deleteWorkshopOrder(@Param('orderId') orderId: string) {
    return this.orderCleanupUseCase.deleteOrderById(orderId);
  }

  // Client notifications (JWT scoped to authenticated owner)
  @Get('notifications/me')
  @UseGuards(JwtAuthGuard)
  async getMyNotifications(@Req() req: Request & { user?: { userId: string } }) {
    return this.notificationRepo.findForUser(req.user!.userId);
  }

  @Patch('notifications/read-all')
  @UseGuards(JwtAuthGuard)
  async markAllNotificationsRead(@Req() req: Request & { user?: { userId: string } }) {
    return this.notificationRepo.markAllAsRead(req.user!.userId);
  }

  @Patch('notifications/:id/read')
  @UseGuards(JwtAuthGuard)
  async markNotificationRead(
    @Param('id') id: string,
    @Req() req: Request & { user?: { userId: string } },
  ) {
    return this.notificationRepo.markAsRead(req.user!.userId, id);
  }
}
