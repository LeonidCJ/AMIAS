import { PaymentReceiptEntity } from './payment-receipt.entity';

export const PAYMENT_RECEIPT_REPOSITORY = 'PAYMENT_RECEIPT_REPOSITORY';

export interface PaymentReceiptRepository {
  save(receipt: PaymentReceiptEntity): Promise<PaymentReceiptEntity>;
  saveAndConfirmOrder(receipt: PaymentReceiptEntity): Promise<PaymentReceiptEntity>;
  orderExists(orderId: string): Promise<boolean>;
  findOrderMeta(orderId: string): Promise<{ id: string; userId: string | null; status: string } | null>;
  upsertReceiptImageByOrderId(
    orderId: string,
    receiptDataUri: string,
    fallbackOpCode: string,
    fallbackHash: string,
  ): Promise<{ receiptUrl: string }>;
  findByOperationCode(operationCode: string): Promise<PaymentReceiptEntity | null>;
  findByOperationCodeVariants?(operationCodes: string[]): Promise<PaymentReceiptEntity | null>;
  findByFileHash(fileHash: string): Promise<PaymentReceiptEntity | null>;
  findByOrderId(orderId: string): Promise<PaymentReceiptEntity | null>;
}
