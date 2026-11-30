import { ForbiddenException, Inject, Injectable, NotFoundException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { ORDER_REPOSITORY, OrderRepository } from '../../domain/order.repository';
import { CloudinaryMediaService } from '../../../../core/storage/cloudinary-media.service';

@Injectable()
export class GetArtPresignedUrlUseCase {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly orderRepository: OrderRepository,
    @Optional()
    private readonly mediaService?: CloudinaryMediaService,
  ) {}

  private getSigningSecret(): string {
    const raw = process.env.ART_SIGNING_SECRET || process.env.JWT_ACCESS_SECRET;
    if (process.env.NODE_ENV === 'production' && !raw) {
      throw new Error('ART_SIGNING_SECRET o JWT_ACCESS_SECRET es obligatorio en producción.');
    }
    return raw || 'amias_art_secret_key';
  }

  private signDownload(orderId: string, itemId: string, expiresAt: number): string {
    return crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(`${orderId}:${itemId}:${expiresAt}`)
      .digest('hex');
  }

  async execute(orderId: string, itemId: string, requestOrigin?: string) {
    const item = await this.orderRepository.findOrderItemWithProductAndOrder(itemId);
    if (!item || item.orderId !== orderId) {
      throw new NotFoundException(`El ítem de orden '${itemId}' no fue encontrado.`);
    }

    const rawArt = item.customArtUrl || item.product?.imageUrl || null;
    if (!rawArt) {
      throw new NotFoundException('Esta prenda no tiene archivo gráfico ni imagen adjunta.');
    }

    const expiresAt = Date.now() + 15 * 60 * 1000;
    const safeName = item.product.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const ext = rawArt.includes('svg+xml') || rawArt.endsWith('.svg') || rawArt.endsWith('|svg') ? 'svg' : 'png';
    const artFileName = `${safeName}_${item.order.orderNumber.replace(/[^a-z0-9]/gi, '')}.${ext}`;

    const cloudSignedUrl =
      rawArt.startsWith('cld-private://') && this.mediaService
        ? this.mediaService.resolvePrivateSignedUrl(rawArt, 900)
        : null;
    const cloudPreviewUrl =
      rawArt.startsWith('cld-private://') && this.mediaService
        ? this.mediaService.resolvePrivateDeliveryUrl(rawArt)
        : null;

    const backendBase = (
      process.env.BACKEND_PUBLIC_URL ||
      requestOrigin ||
      `http://localhost:${process.env.PORT || 3000}`
    ).replace(/\/+$/, '');
    const signature = this.signDownload(orderId, itemId, expiresAt);
    const localSignedBase = `${backendBase}/workshop/orders/${encodeURIComponent(orderId)}/items/${encodeURIComponent(itemId)}/art-download?expires=${expiresAt}&signature=${signature}`;
    const presignedUrl = cloudSignedUrl || localSignedBase;
    const previewUrl = rawArt.startsWith('data:image/')
      ? rawArt
      : rawArt.startsWith('https://') || rawArt.startsWith('http://') || rawArt.startsWith('/')
        ? rawArt
        : cloudPreviewUrl || `${localSignedBase}&inline=1`;

    return {
      orderNumber: item.order.orderNumber,
      productName: item.product.name,
      concertEventName: item.product.concertEvent?.name,
      artFileName,
      customPlacement: item.customPlacementJson ?? null,
      isCustomDtf: Boolean(item.isCustomDtf || item.customArtUrl || item.customPlacementJson),
      storageSource: rawArt.startsWith('cld-private://')
        ? 'cloudinary-private'
        : rawArt.startsWith('data:image/')
          ? 'inline-data'
          : 'public-url',
      resolutionDpi: 300,
      format: ext.toUpperCase(),
      expiresInSeconds: 900,
      expiresAtISO: new Date(expiresAt).toISOString(),
      presignedUrl,
      previewUrl,
    };
  }

  async resolveSignedArtworkDownload(
    orderId: string,
    itemId: string,
    expires: string,
    signature: string,
  ): Promise<{ buffer?: Buffer; mimeType?: string; redirectUrl?: string; fileName: string }> {
    const expiresNum = Number(expires);
    if (!Number.isFinite(expiresNum) || Date.now() > expiresNum) {
      throw new ForbiddenException('El enlace temporal de descarga ha expirado.');
    }
    const expected = this.signDownload(orderId, itemId, expiresNum);
    const sigBuf = Buffer.from(signature || '', 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      throw new ForbiddenException('Firma HMAC inválida para descarga de arte.');
    }

    const item = await this.orderRepository.findOrderItemWithProductAndOrder(itemId);
    if (!item || item.orderId !== orderId) {
      throw new NotFoundException(`El ítem de orden '${itemId}' no fue encontrado.`);
    }

    const rawArt: string = item.customArtUrl || item.product?.imageUrl || '';
    if (!rawArt) {
      throw new NotFoundException('No existe arte gráfico almacenado para este ítem.');
    }

    const baseName = item.product.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const dataMatch = rawArt.match(/^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i);
    if (dataMatch) {
      const mimeType = dataMatch[1].toLowerCase();
      const ext = mimeType.includes('svg') ? 'svg' : mimeType.includes('jpeg') ? 'jpg' : 'png';
      return {
        buffer: Buffer.from(dataMatch[2], 'base64'),
        mimeType,
        fileName: `${baseName}.${ext}`,
      };
    }

    const frontendBase = (process.env.CORS_ORIGINS || 'http://localhost:3001').split(',')[0].trim();
    const redirectUrl = rawArt.startsWith('http') ? rawArt : `${frontendBase}${rawArt}`;
    return { redirectUrl, fileName: `${baseName}.png` };
  }
}
