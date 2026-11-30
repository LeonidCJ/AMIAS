import { ConflictException } from '@nestjs/common';
import { PrismaProductRepository } from './prisma-product.repository';

describe('PrismaProductRepository.deleteById', () => {
  it('blocks deletion when active in-progress orders exist', async () => {
    const tx = {
      product: { findUnique: jest.fn().mockResolvedValue({ id: 'p-1', name: 'Polo Tour' }) },
      orderItem: { count: jest.fn().mockResolvedValue(2) },
    };
    const prisma = { $transaction: jest.fn((fn: (c: typeof tx) => any) => fn(tx)) } as any;
    const repo = new PrismaProductRepository(prisma);

    await expect(repo.deleteById('p-1')).rejects.toThrow(ConflictException);
  });

  it('archives product cleanly when only COMPLETED or CANCELLED history exists', async () => {
    const tx = {
      product: {
        findUnique: jest.fn().mockResolvedValue({ id: 'p-2', name: 'Polo Blink' }),
        update: jest.fn().mockResolvedValue({ id: 'p-2', isActive: false }),
      },
      orderItem: {
        count: jest
          .fn()
          .mockResolvedValueOnce(0) // active orders
          .mockResolvedValueOnce(3), // delivered/cancelled history
      },
    };
    const prisma = { $transaction: jest.fn((fn: (c: typeof tx) => any) => fn(tx)) } as any;
    const repo = new PrismaProductRepository(prisma);

    const res = await repo.deleteById('p-2');

    expect(tx.product.update).toHaveBeenCalledWith({
      where: { id: 'p-2' },
      data: { isActive: false },
    });
    expect(res).toEqual({ mode: 'archived', productName: 'Polo Blink' });
  });

  it('hard-deletes product when zero order items exist', async () => {
    const tx = {
      product: {
        findUnique: jest.fn().mockResolvedValue({ id: 'p-3', name: 'Polo Nuevo' }),
        delete: jest.fn().mockResolvedValue({ id: 'p-3' }),
      },
      orderItem: {
        count: jest.fn().mockResolvedValue(0),
      },
      productSize: { deleteMany: jest.fn() },
      productCut: { deleteMany: jest.fn() },
      productColorVariant: { deleteMany: jest.fn() },
    };
    const prisma = { $transaction: jest.fn((fn: (c: typeof tx) => any) => fn(tx)) } as any;
    const repo = new PrismaProductRepository(prisma);

    const res = await repo.deleteById('p-3');

    expect(tx.product.delete).toHaveBeenCalledWith({ where: { id: 'p-3' } });
    expect(res).toEqual({ mode: 'deleted', productName: 'Polo Nuevo' });
  });
});
