import { Injectable } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { PaymentReceiptRepository } from '../../domain/payment-receipt.repository';
import { PaymentReceiptEntity } from '../../domain/payment-receipt.entity';
import { PrismaService } from '../../../../prisma/prisma.service';

@Injectable()
export class PrismaPaymentReceiptRepository implements PaymentReceiptRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(receipt: PaymentReceiptEntity): Promise<PaymentReceiptEntity> {
    const record = await this.prisma.paymentReceipt.create({
      data: {
        orderId: receipt.orderId,
        operationCode: receipt.operationCode,
        fileHash: receipt.fileHash,
        receiptUrl: receipt.receiptUrl,
      },
    });
    return this.toDomain(record);
  }

  async saveAndConfirmOrder(receipt: PaymentReceiptEntity): Promise<PaymentReceiptEntity> {
    return this.prisma.$transaction(async (tx) => {
      const record = await tx.paymentReceipt.create({
        data: {
          orderId: receipt.orderId,
          operationCode: receipt.operationCode,
          fileHash: receipt.fileHash,
          receiptUrl: receipt.receiptUrl,
        },
      });

      await tx.order.update({
        where: { id: receipt.orderId },
        data: { status: OrderStatus.CONFIRMED },
      });

      return this.toDomain(record);
    });
  }

  async orderExists(orderId: string): Promise<boolean> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true },
    });
    return Boolean(order);
  }

  async findOrderMeta(
    orderId: string,
  ): Promise<{ id: string; userId: string | null; status: string } | null> {
    return this.prisma.order.findUnique({
      where: { id: orderId },
      select: { id: true, userId: true, status: true },
    });
  }

  async upsertReceiptImageByOrderId(
    orderId: string,
    receiptDataUri: string,
    fallbackOpCode: string,
    fallbackHash: string,
  ): Promise<{ receiptUrl: string }> {
    const existing = await this.prisma.paymentReceipt.findUnique({
      where: { orderId },
    });

    if (existing) {
      return this.prisma.paymentReceipt.update({
        where: { orderId },
        data: { receiptUrl: receiptDataUri },
      });
    }

    return this.prisma.paymentReceipt.create({
      data: {
        orderId,
        operationCode: fallbackOpCode,
        fileHash: fallbackHash,
        receiptUrl: receiptDataUri,
      },
    });
  }

  async findByOperationCode(operationCode: string): Promise<PaymentReceiptEntity | null> {
    const record = await this.prisma.paymentReceipt.findUnique({ where: { operationCode } });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findByOperationCodeVariants(operationCodes: string[]): Promise<PaymentReceiptEntity | null> {
    if (!operationCodes.length) return null;
    const record = await this.prisma.paymentReceipt.findFirst({
      where: { operationCode: { in: operationCodes } },
    });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findByFileHash(fileHash: string): Promise<PaymentReceiptEntity | null> {
    const record = await this.prisma.paymentReceipt.findUnique({ where: { fileHash } });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findByOrderId(orderId: string): Promise<PaymentReceiptEntity | null> {
    const record = await this.prisma.paymentReceipt.findUnique({ where: { orderId } });
    if (!record) return null;
    return this.toDomain(record);
  }

  private toDomain(record: any): PaymentReceiptEntity {
    return new PaymentReceiptEntity(
      record.id,
      record.orderId,
      record.operationCode,
      record.fileHash,
      record.receiptUrl,
      record.createdAt,
    );
  }
}
