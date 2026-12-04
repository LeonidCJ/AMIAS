import { BadRequestException, ConflictException } from '@nestjs/common';
import { UploadReceiptUseCase } from './upload-receipt.use-case';
import { PaymentReceiptEntity } from '../../domain/payment-receipt.entity';
import { PaymentReceiptRepository } from '../../domain/payment-receipt.repository';
import {
  buildOperationCodeLookupVariants,
  normalizeOperationCode,
} from '../../domain/operation-code.util';

describe('normalizeOperationCode & UploadReceiptUseCase', () => {
  it('normalizes prefixes, spaces, dashes, hashes, and casing', () => {
    expect(normalizeOperationCode('  op-089 764 ')).toBe('089764');
    expect(normalizeOperationCode('#1958-4961')).toBe('19584961');
    expect(normalizeOperationCode('N° 00900249')).toBe('00900249');
  });

  it('builds leading-zero and legacy variants for duplicate lookup', () => {
    const variantsFromLeadingZero = buildOperationCodeLookupVariants('OP-089 764', '089764');
    expect(variantsFromLeadingZero).toEqual(
      expect.arrayContaining(['089764', '89764', 'OP-089764', '#089764']),
    );

    const variantsWithoutLeadingZero = buildOperationCodeLookupVariants('89764', '89764');
    expect(variantsWithoutLeadingZero).toEqual(
      expect.arrayContaining(['89764', '089764']),
    );
  });

  const buildRepo = (overrides: Partial<PaymentReceiptRepository> = {}): PaymentReceiptRepository => ({
    save: jest.fn(),
    saveAndConfirmOrder: jest.fn(async (receipt) => receipt),
    orderExists: jest.fn(async () => true),
    findOrderMeta: jest.fn(async () => ({ id: 'ord-1', userId: 'u-1', status: 'PENDING_PAYMENT' })),
    upsertReceiptImageByOrderId: jest.fn(),
    findByOperationCode: jest.fn(async () => null),
    findByOperationCodeVariants: jest.fn(async () => null),
    findByFileHash: jest.fn(async () => null),
    findByOrderId: jest.fn(async () => null),
    ...overrides,
  });

  it('rejects operation codes shorter than 3 normalized characters', async () => {
    const useCase = new UploadReceiptUseCase(buildRepo());
    await expect(
      useCase.execute(Buffer.from('voucher-1'), 'voucher.png', 'ord-1', 'OP-12'),
    ).rejects.toThrow(BadRequestException);
  });

  it('blocks duplicate normalized operation code variants and stores canonical code', async () => {
    const savedCodes = new Set<string>();
    const repo = buildRepo({
      findByOperationCodeVariants: jest.fn(async (codes) => {
        const hit = codes.find((c) => savedCodes.has(c));
        return hit ? new PaymentReceiptEntity('r-1', 'ord-1', hit, 'hash-1', 'url', new Date()) : null;
      }),
      saveAndConfirmOrder: jest.fn(async (receipt) => {
        savedCodes.add(receipt.operationCode);
        return receipt;
      }),
    });

    const useCase = new UploadReceiptUseCase(repo);
    const first = await useCase.execute(Buffer.from('img-a'), 'a.png', 'ord-1', 'OP-089 764');
    expect(first.operationCode).toBe('089764');

    await expect(
      useCase.execute(Buffer.from('img-b'), 'b.png', 'ord-2', '89764'),
    ).rejects.toThrow(ConflictException);
  });
});
