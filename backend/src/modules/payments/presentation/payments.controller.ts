import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Optional,
  Param,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { UploadReceiptDto } from '../application/dtos/upload-receipt.dto';
import { UploadReceiptUseCase } from '../application/use-cases/upload-receipt.use-case';
import { ParseAndVerifyImageFilePipe } from '../../../core/pipes/parse-and-verify-image-file.pipe';
import { PrismaService } from '../../../prisma/prisma.service';
import { JwtAuthGuard } from '../../auth/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../../auth/infrastructure/guards/roles.guard';
import { Roles } from '../../auth/infrastructure/decorators/roles.decorator';
import { UserRole } from '../../auth/domain/user.entity';
import { CloudinaryMediaService } from '../../../core/storage/cloudinary-media.service';

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly uploadReceiptUseCase: UploadReceiptUseCase,
    private readonly prisma: PrismaService,
    @Optional()
    private readonly mediaService?: CloudinaryMediaService,
  ) {}

  @Post('upload-receipt')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: Number(process.env.THROTTLE_UPLOAD_LIMIT || 20), ttl: 60_000 } })
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024, files: 1 } }),
  )
  async uploadReceipt(
    @UploadedFile(ParseAndVerifyImageFilePipe)
    file: { buffer: Buffer; originalname: string; size: number },
    @Body() dto: UploadReceiptDto,
    @Req() req: Request & { user?: { userId: string; role: string } },
  ) {
    const receipt = await this.uploadReceiptUseCase.execute(
      file.buffer,
      file.originalname,
      dto.orderId,
      dto.operationCode,
      req.user,
    );

    const resolvedUrl =
      receipt.receiptUrl.startsWith('cld-private://') && this.mediaService
        ? this.mediaService.resolvePrivateSignedUrl(receipt.receiptUrl, 900) || receipt.receiptUrl
        : receipt.receiptUrl;

    return {
      message: 'Payment receipt uploaded and verified successfully',
      receipt: {
        id: receipt.id,
        orderId: receipt.orderId,
        operationCode: receipt.operationCode,
        fileHash: receipt.fileHash,
        receiptUrl: resolvedUrl,
        createdAt: receipt.createdAt,
      },
    };
  }

  @Get('orders/:orderId/receipt-image')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  async getOrderReceiptImage(@Param('orderId') orderId: string) {
    const receipt = await this.prisma.paymentReceipt.findUnique({
      where: { orderId },
      select: {
        receiptUrl: true,
        operationCode: true,
        fileHash: true,
        createdAt: true,
      },
    });
    if (!receipt) {
      throw new NotFoundException('Comprobante no encontrado para esta orden.');
    }
    const resolvedUrl =
      receipt.receiptUrl.startsWith('cld-private://') && this.mediaService
        ? this.mediaService.resolvePrivateSignedUrl(receipt.receiptUrl, 900) || receipt.receiptUrl
        : receipt.receiptUrl;
    return { ...receipt, receiptUrl: resolvedUrl };
  }

  @Patch('orders/:orderId/receipt-image')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.OPERARIO)
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024, files: 1 } }),
  )
  async attachOrderReceiptImage(
    @Param('orderId') orderId: string,
    @UploadedFile(ParseAndVerifyImageFilePipe) file: { buffer: Buffer; originalname: string },
  ) {
    if (!file?.buffer) {
      throw new BadRequestException('Debes adjuntar un comprobante de imagen válido.');
    }
    const lowerName = (file?.originalname || '').toLowerCase();
    let mimeType = 'image/png';
    if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) {
      mimeType = 'image/jpeg';
    } else if (lowerName.endsWith('.pdf')) {
      mimeType = 'application/pdf';
    }
    const receiptDataUri = `data:${mimeType};base64,${file.buffer.toString('base64')}`;
    const updated = await this.uploadReceiptUseCase.attachReceiptImageByOrderId(
      orderId,
      receiptDataUri,
    );
    return {
      message: 'Imagen del voucher actualizada correctamente',
      receiptUrl: updated.receiptUrl,
    };
  }
}
