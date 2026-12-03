import { ConflictException, NotFoundException } from '@nestjs/common';
import { MasterDataCrudService } from './master-data-crud.service';

function createPrismaMock() {
  const tx = {
    textileColor: { findUnique: jest.fn(), delete: jest.fn() },
    textileCut: { findUnique: jest.fn(), delete: jest.fn() },
    textileSize: { findUnique: jest.fn(), delete: jest.fn() },
    product: {
      count: jest.fn().mockResolvedValue(0),
      deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
      updateMany: jest.fn().mockResolvedValue({ count: 0 }),
    },
    productSize: { count: jest.fn().mockResolvedValue(0) },
    orderItem: { count: jest.fn().mockResolvedValue(0) },
    inventoryBatchItem: { count: jest.fn().mockResolvedValue(0) },
    inventoryStock: { count: jest.fn().mockResolvedValue(0), deleteMany: jest.fn().mockResolvedValue({ count: 4 }) },
    user: { updateMany: jest.fn().mockResolvedValue({ count: 0 }) },
  };
  const prisma = {
    $transaction: jest.fn(async (cb: (client: typeof tx) => unknown) => cb(tx)),
  };
  return { prisma, tx };
}

describe('MasterDataCrudService safe deletion', () => {
  it('deletes an accidentally created cut that only has 0-quantity SKU matrix rows', async () => {
    const { prisma, tx } = createPrismaMock();
    tx.textileCut.findUnique.mockResolvedValue({ id: 'cut-a', name: 'a' });
    const service = new MasterDataCrudService(prisma as never);

    const res = await service.deleteCut('cut-a');

    expect(tx.inventoryStock.count).toHaveBeenCalledWith({ where: { cutId: 'cut-a', quantity: { not: 0 } } });
    expect(tx.product.deleteMany).toHaveBeenCalledWith({
      where: { cutId: 'cut-a', isActive: false, orderItems: { none: {} } },
    });
    expect(tx.user.updateMany).toHaveBeenCalledWith({ where: { preferredCutId: 'cut-a' }, data: { preferredCutId: null } });
    expect(tx.inventoryStock.deleteMany).toHaveBeenCalledWith({ where: { cutId: 'cut-a', quantity: 0 } });
    expect(tx.textileCut.delete).toHaveBeenCalledWith({ where: { id: 'cut-a' } });
    expect(res.message).toContain("'a'");
  });

  it('blocks deleting a cut that has non-zero physical stock, orders, or active products', async () => {
    const { prisma, tx } = createPrismaMock();
    tx.textileCut.findUnique.mockResolvedValue({ id: 'cut-1', name: 'Boxy' });
    tx.inventoryStock.count.mockResolvedValueOnce(1);
    const service = new MasterDataCrudService(prisma as never);

    await expect(service.deleteCut('cut-1')).rejects.toThrow(ConflictException);
    expect(tx.textileCut.delete).not.toHaveBeenCalled();

    tx.orderItem.count.mockResolvedValueOnce(1);
    await expect(service.deleteCut('cut-1')).rejects.toThrow(ConflictException);
    expect(tx.textileCut.delete).not.toHaveBeenCalled();
  });

  it('deletes an unused color with 0-stock rows and blocks colors referenced by orders', async () => {
    const { prisma, tx } = createPrismaMock();
    tx.textileColor.findUnique.mockResolvedValue({ id: 'col-a', name: 'Prueba' });
    const service = new MasterDataCrudService(prisma as never);

    await service.deleteColor('col-a');
    expect(tx.inventoryStock.deleteMany).toHaveBeenCalledWith({ where: { colorId: 'col-a', quantity: 0 } });
    expect(tx.textileColor.delete).toHaveBeenCalledWith({ where: { id: 'col-a' } });

    tx.orderItem.count.mockResolvedValueOnce(2);
    await expect(service.deleteColor('col-a')).rejects.toThrow(ConflictException);
  });

  it('deletes an unused size, clears user preferences, and throws NotFoundException when missing', async () => {
    const { prisma, tx } = createPrismaMock();
    tx.textileSize.findUnique.mockResolvedValueOnce({ id: 'sz-1', label: 'XXL' }).mockResolvedValueOnce(null);
    const service = new MasterDataCrudService(prisma as never);

    const res = await service.deleteSize('sz-1');
    expect(res.message).toContain('XXL');
    expect(tx.user.updateMany).toHaveBeenCalledWith({ where: { preferredSizeId: 'sz-1' }, data: { preferredSizeId: null } });
    expect(tx.inventoryStock.deleteMany).toHaveBeenCalledWith({ where: { sizeId: 'sz-1', quantity: 0 } });
    await expect(service.deleteSize('missing')).rejects.toThrow(NotFoundException);
  });
});
