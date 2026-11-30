import { BadRequestException, UnprocessableEntityException } from '@nestjs/common';
import { OrderPrismaMapper } from './order-prisma.mapper';

describe('OrderPrismaMapper', () => {
  it('uses exact promotionalPrice when active and keeps colorId + customArtUrl on DTF orders', () => {
    const res = OrderPrismaMapper.mapAndCalculateCatalogItems(
      [
        { productId: 'p1', sizeId: 'sz-m', quantity: 2 },
        {
          sizeId: 'sz-l',
          quantity: 1,
          isCustomDtf: true,
          colorId: 'col-white',
          customArtUrl: '/images/monograma.svg',
          customPlacement: { zoneId: 'chest_a4', scale: 0.8 },
          resolvedCustomProductId: 'custom-boxy',
          resolvedCut: { id: 'cut-1', name: 'Oversize', grammageGsm: 240, basePrice: 69 },
          resolvedZone: { id: 'z-1', code: 'chest_a4', extraPrice: 22 },
        },
      ],
      [{ id: 'p1', basePrice: 40, discountPercent: 7, promotionalPrice: 37, colorId: 'col-black' }],
      [
        { id: 'sz-m', label: 'M' },
        { id: 'sz-l', label: 'L' },
      ],
    );

    expect(res.totalAmount).toBe(37 * 2 + 91);
    expect(res.itemsData[0].unitPrice).toBe(37);
    expect(res.itemsData[1].colorId).toBe('col-white');
    expect(res.itemsData[1].customArtUrl).toBe('/images/monograma.svg');
    expect(res.itemsData[1].customPlacementJson).toMatchObject({
      cutName: 'Oversize',
      sizeLabel: 'L',
      side: 'FRONT',
      zoneId: 'chest_a4',
      lowResWarning: false,
    });
  });

  it('rejects SVGs containing embedded scripts', () => {
    const maliciousSvg = `data:image/svg+xml;base64,${Buffer.from('<svg><script>alert(1)</script></svg>').toString('base64')}`;
    expect(() =>
      OrderPrismaMapper.mapAndCalculateCatalogItems(
        [{ productId: 'p1', sizeId: 'sz-m', quantity: 1, customArtUrl: maliciousSvg }],
        [{ id: 'p1', basePrice: 50, discountPercent: 0 }],
        [{ id: 'sz-m', label: 'M' }],
      ),
    ).toThrow(BadRequestException);
  });

  it('propagates selected variant cutId and colorId on catalog items and stock decrement', async () => {
    const res = OrderPrismaMapper.mapAndCalculateCatalogItems(
      [{ productId: 'p-multi', cutId: 'cut-boxy', colorId: 'col-white', sizeId: 'sz-m', quantity: 2 }],
      [
        {
          id: 'p-multi',
          basePrice: 69,
          discountPercent: 0,
          cutId: 'cut-oversize',
          colorId: 'col-black',
          cuts: [{ cutId: 'cut-oversize' }, { cutId: 'cut-boxy' }],
          colorVariants: [{ colorId: 'col-black' }, { colorId: 'col-white' }],
        },
      ],
      [{ id: 'sz-m', label: 'M' }],
    );

    expect(res.itemsData[0]).toMatchObject({
      productId: 'p-multi',
      cutId: 'cut-boxy',
      colorId: 'col-white',
      unitPrice: 69,
      isCustomDtf: false,
    });

    const updateMany = jest.fn().mockResolvedValue({ count: 1 });
    const tx = {
      textileColor: { findFirst: jest.fn().mockResolvedValue({ id: 'fallback-black' }) },
      inventoryStock: { updateMany },
    };
    await OrderPrismaMapper.deductInventoryStockInTx(tx, [
      {
        cutId: 'cut-boxy',
        colorId: 'col-white',
        sizeId: 'sz-m',
        quantity: 2,
        size: { label: 'M' },
        cut: { name: 'Boxy Fit' },
        color: { name: 'Blanco Óptico' },
        product: { cutId: 'cut-oversize', cut: { name: 'Oversize' } },
      },
    ]);
    expect(updateMany).toHaveBeenCalledWith({
      where: { cutId: 'cut-boxy', colorId: 'col-white', sizeId: 'sz-m', quantity: { gte: 2 } },
      data: { quantity: { decrement: 2 } },
    });
  });

  it('uses conditional atomic stock decrement and real item colorId', async () => {
    const updateMany = jest.fn().mockResolvedValue({ count: 0 });
    const findUnique = jest.fn().mockResolvedValue({ quantity: 1 });
    const tx = {
      textileColor: { findFirst: jest.fn().mockResolvedValue({ id: 'fallback-black' }) },
      inventoryStock: { updateMany, findUnique },
    };

    await expect(
      OrderPrismaMapper.deductInventoryStockInTx(tx, [
        {
          sizeId: 'sz-l',
          colorId: 'col-indigo',
          quantity: 2,
          size: { label: 'L' },
          color: { name: 'Azul Índigo' },
          product: { cutId: 'cut-1', cut: { name: 'Oversize' } },
        },
      ]),
    ).rejects.toThrow(UnprocessableEntityException);

    expect(updateMany).toHaveBeenCalledWith({
      where: { cutId: 'cut-1', colorId: 'col-indigo', sizeId: 'sz-l', quantity: { gte: 2 } },
      data: { quantity: { decrement: 2 } },
    });
  });

  it('reverts SKU inventory atomically when cancellation reversion runs', async () => {
    const upsert = jest.fn().mockResolvedValue({ quantity: 5 });
    const tx = {
      textileColor: { findFirst: jest.fn().mockResolvedValue({ id: 'fallback-black' }) },
      inventoryStock: { upsert },
    };

    await OrderPrismaMapper.revertInventoryStockInTx(tx, [
      { sizeId: 'sz-l', colorId: 'col-indigo', quantity: 2, product: { cutId: 'cut-1' } },
    ]);

    expect(upsert).toHaveBeenCalledWith({
      where: { cutId_colorId_sizeId: { cutId: 'cut-1', colorId: 'col-indigo', sizeId: 'sz-l' } },
      update: { quantity: { increment: 2 } },
      create: { cutId: 'cut-1', colorId: 'col-indigo', sizeId: 'sz-l', quantity: 2 },
    });
  });
});
