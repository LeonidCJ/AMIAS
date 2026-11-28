import { PrismaService } from '../../../../prisma/prisma.service';

export async function syncSkuMatrixForMaster(
  prisma: PrismaService,
  added: { cutId?: string; colorId?: string; sizeId?: string },
): Promise<void> {
  const [cuts, colors, sizes] = await Promise.all([
    added.cutId ? [{ id: added.cutId }] : prisma.textileCut.findMany({ select: { id: true } }),
    added.colorId ? [{ id: added.colorId }] : prisma.textileColor.findMany({ select: { id: true } }),
    added.sizeId ? [{ id: added.sizeId }] : prisma.textileSize.findMany({ select: { id: true } }),
  ]);

  if (cuts.length === 0 || colors.length === 0 || sizes.length === 0) return;

  const combinations: { cutId: string; colorId: string; sizeId: string; quantity: number }[] = [];
  for (const cut of cuts) {
    for (const color of colors) {
      for (const size of sizes) {
        combinations.push({ cutId: cut.id, colorId: color.id, sizeId: size.id, quantity: 0 });
      }
    }
  }

  await prisma.inventoryStock.createMany({
    data: combinations,
    skipDuplicates: true,
  });
}
