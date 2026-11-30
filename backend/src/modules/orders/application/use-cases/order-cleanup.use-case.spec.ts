import { ConflictException, NotFoundException } from '@nestjs/common';
import { OrderCleanupUseCase } from './order-cleanup.use-case';

describe('OrderCleanupUseCase', () => {
  it('blocks deleting active in-production orders with ConflictException', async () => {
    const prisma = {
      order: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'ord-1',
          orderNumber: '#ORD-1082',
          status: 'READY',
          items: [],
          paymentReceipt: null,
        }),
      },
    } as any;

    const useCase = new OrderCleanupUseCase(prisma);
    await expect(useCase.deleteOrderById('ord-1')).rejects.toThrow(ConflictException);
    await expect(useCase.deleteOrderById('missing')).rejects.toThrow(ConflictException);
  });

  it('throws NotFoundException when order does not exist', async () => {
    const prisma = { order: { findUnique: jest.fn().mockResolvedValue(null) } } as any;
    const useCase = new OrderCleanupUseCase(prisma);
    await expect(useCase.deleteOrderById('missing')).rejects.toThrow(NotFoundException);
  });

  it('deletes COMPLETED order, prunes archived orphan product, and destroys unreferenced Cloudinary media', async () => {
    const tx = {
      order: { deleteMany: jest.fn().mockResolvedValue({ count: 1 }) },
      product: {
        findMany: jest.fn().mockResolvedValue([{ id: 'prod-archived' }]),
        deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      productSize: { deleteMany: jest.fn() },
      productCut: { deleteMany: jest.fn() },
      productColorVariant: { deleteMany: jest.fn() },
    };
    const prisma = {
      order: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'ord-done',
          orderNumber: '#ORD-0999',
          status: 'COMPLETED',
          items: [{ productId: 'prod-archived', customArtUrl: 'cld-private://image/amias/dtf-arts/art1|png' }],
          paymentReceipt: { receiptUrl: 'cld-private://image/amias/receipts/rec1|jpg' },
        }),
      },
      orderItem: { count: jest.fn().mockResolvedValue(0) },
      paymentReceipt: { count: jest.fn().mockResolvedValue(0) },
      $transaction: jest.fn((fn: (client: typeof tx) => any) => fn(tx)),
    } as any;
    const mediaService = {
      destroyPrivateAssets: jest.fn().mockResolvedValue(2),
    } as any;

    const useCase = new OrderCleanupUseCase(prisma, mediaService);
    const result = await useCase.deleteOrderById('ord-done');

    expect(tx.order.deleteMany).toHaveBeenCalledWith({ where: { id: { in: ['ord-done'] } } });
    expect(tx.product.deleteMany).toHaveBeenCalledWith({ where: { id: { in: ['prod-archived'] } } });
    expect(mediaService.destroyPrivateAssets).toHaveBeenCalledWith([
      'cld-private://image/amias/receipts/rec1|jpg',
      'cld-private://image/amias/dtf-arts/art1|png',
    ]);
    expect(result).toMatchObject({
      deletedCount: 1,
      cleanedMediaCount: 2,
      prunedProductsCount: 1,
    });
  });
});
