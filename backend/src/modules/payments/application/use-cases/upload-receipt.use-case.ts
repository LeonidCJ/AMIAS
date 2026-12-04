import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import * as crypto from 'crypto';
import {
  PAYMENT_RECEIPT_REPOSITORY,
  PaymentReceiptRepository,
} from '../../domain/payment-receipt.repository';
import { PaymentReceiptEntity } from '../../domain/payment-receipt.entity';
import {
  buildOperationCodeLookupVariants,
  normalizeOperationCode,
} from '../../domain/operation-code.util';
import { CloudinaryMediaService } from '../../../../core/storage/cloudinary-media.service';

@Injectable()
export class UploadReceiptUseCase {
  constructor(
    @Inject(PAYMENT_RECEIPT_REPOSITORY)
    private readonly paymentReceiptRepository: PaymentReceiptRepository,
    @Optional()
    private readonly mediaService?: CloudinaryMediaService,
  ) {}

  async execute(
    fileBuffer: Buffer,
    fileName: string,
    orderId: string,
    operationCode: string,
    requester?: { userId: string; role: string },
  ): Promise<PaymentReceiptEntity> {
    // 1. Verify order exists, ownership and payable status via repository port
    const orderMeta = await this.paymentReceiptRepository.findOrderMeta(orderId);
    if (!orderMeta) {
      throw new NotFoundException(`La orden con ID '${orderId}' no fue encontrada.`);
    }

    const isStaff = requester?.role === 'ADMIN' || requester?.role === 'OPERARIO';
    if (requester && !isStaff && orderMeta.userId && orderMeta.userId !== requester.userId) {
      throw new ForbiddenException('No puedes adjuntar un comprobante a una orden que no te pertenece.');
    }

    if (orderMeta.status !== 'PENDING_PAYMENT' && orderMeta.status !== 'CONFIRMED') {
      throw new BadRequestException('Esta orden ya no admite carga de comprobante.');
    }

    const existingForOrder = await this.paymentReceiptRepository.findByOrderId(orderId);
    if (existingForOrder) {
      throw new ConflictException('Esta orden ya tiene un comprobante registrado.');
    }

    const normalizedOperationCode = normalizeOperationCode(operationCode);
    if (normalizedOperationCode.length < 3) {
      throw new BadRequestException(
        'Ingresa un número de operación válido del voucher (mínimo 3 caracteres).',
      );
    }

    // 2. TR-024: Calculate in-memory SHA-256 cryptographic hash from file buffer
    const fileHash = crypto
      .createHash('sha256')
      .update(fileBuffer as unknown as Uint8Array)
      .digest('hex');

    // 3. TR-025: Check duplicate operation code (normalized + variants) or file hash
    const opVariants = buildOperationCodeLookupVariants(operationCode, normalizedOperationCode);
    const [existingCode, existingHash] = await Promise.all([
      this.paymentReceiptRepository.findByOperationCodeVariants
        ? this.paymentReceiptRepository.findByOperationCodeVariants(opVariants)
        : this.paymentReceiptRepository.findByOperationCode(normalizedOperationCode),
      this.paymentReceiptRepository.findByFileHash(fileHash),
    ]);

    if (existingCode) {
      throw new ConflictException(
        'Este número de operación ya ha sido utilizado en otro pedido. Verifica el código.',
      );
    }

    if (existingHash) {
      throw new ConflictException(
        'Esta captura de comprobante ya fue subida en otro pedido. Adjunta una imagen distinta.',
      );
    }

    // 4. Persist receipt via Cloudinary private folder (or Data URI fallback in offline mode)
    const lowerName = (fileName || '').toLowerCase();
    let mimeType = 'image/png';
    if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) {
      mimeType = 'image/jpeg';
    } else if (lowerName.endsWith('.pdf')) {
      mimeType = 'application/pdf';
    }
    const receiptUrl = this.mediaService
      ? await this.mediaService.uploadPrivateBuffer(fileBuffer, fileName, 'amias/receipts')
      : `data:${mimeType};base64,${fileBuffer.toString('base64')}`;

    // 5. Persist receipt and update Order status to CONFIRMED via atomic repository port
    const receiptEntity = new PaymentReceiptEntity(
      '',
      orderId,
      normalizedOperationCode,
      fileHash,
      receiptUrl,
      new Date(),
    );

    try {
      return await this.paymentReceiptRepository.saveAndConfirmOrder(receiptEntity);
    } catch (err: any) {
      if (err?.code === 'P2002') {
        throw new ConflictException(
          'Este comprobante o número de operación ya fue registrado en otro pedido.',
        );
      }
      throw err;
    }
  }

  async attachReceiptImageByOrderId(orderId: string, receiptDataUri: string) {
    const randomOp = `OP-${Date.now().toString().slice(-6)}`;
    const hash = crypto.createHash('sha256').update(receiptDataUri).digest('hex');
    const storedRef = this.mediaService
      ? await this.mediaService.uploadPrivateDataUri(receiptDataUri, 'amias/receipts')
      : receiptDataUri;
    const saved = await this.paymentReceiptRepository.upsertReceiptImageByOrderId(
      orderId,
      storedRef,
      randomOp,
      hash,
    );
    const resolved =
      saved.receiptUrl.startsWith('cld-private://') && this.mediaService
        ? this.mediaService.resolvePrivateSignedUrl(saved.receiptUrl, 900) || saved.receiptUrl
        : saved.receiptUrl;
    return { receiptUrl: resolved };
  }
}
