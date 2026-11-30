import { BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../../prisma/prisma.service';
import { computeZoneDynamicPrice } from '../../../master-data/domain/zone-pricing.engine';
import { hasMaliciousSvgConstructs, sanitizeSvgMarkup } from '../../../../core/security/svg-sanitizer.util';

export function sanitizeOrderArtUrl(rawUrl?: string | null): string | null {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('cld-private://') || trimmed.startsWith('https://res.cloudinary.com/')) {
    return trimmed.slice(0, 500);
  }
  if (trimmed.startsWith('/images/') || (trimmed.startsWith('/') && !trimmed.startsWith('//'))) {
    return trimmed.slice(0, 500);
  }
  const dataMatch = trimmed.match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i);
  if (!dataMatch) {
    throw new BadRequestException('Formato de arte DTF no soportado. Usa PNG, JPG, WEBP o SVG válido.');
  }
  if (trimmed.length > 15_000_000) {
    throw new BadRequestException('El arte adjunto supera el tamaño máximo permitido (10 MB).');
  }
  if (dataMatch[1].toLowerCase() === 'svg+xml') {
    const decoded = Buffer.from(dataMatch[2], 'base64').toString('utf8');
    if (hasMaliciousSvgConstructs(decoded)) {
      throw new BadRequestException('El archivo SVG contiene scripts o elementos no permitidos.');
    }
    const cleanSvg = sanitizeSvgMarkup(decoded);
    return `data:image/svg+xml;base64,${Buffer.from(cleanSvg, 'utf8').toString('base64')}`;
  }
  return trimmed;
}

export async function resolveCustomDtfBaseProduct(
  prisma: PrismaService,
  allCuts: { id: string; name: string; grammageGsm: number; basePrice: number }[],
  allZones: { id: string; code: string; label?: string; side?: string; extraPrice: number }[],
  cutId?: string,
  zoneId?: string,
) {
  const cut =
    allCuts.find((c) => c.id === cutId) ||
    allCuts.find((c) =>
      cutId?.includes('regular')
        ? c.name.toLowerCase().includes('regular')
        : c.name.toLowerCase().includes('boxy'),
    ) ||
    allCuts[0];

  if (!cut) return null;

  const zone = allZones.find((z) => z.id === zoneId || z.code === zoneId);
  const pricing = computeZoneDynamicPrice({
    cutBasePrice: cut.basePrice,
    cutName: cut.name,
    grammageGsm: cut.grammageGsm,
    zoneExtraPrice: zone?.extraPrice,
    zoneCode: zone?.code || zoneId,
    quantity: 1,
  });

  const baseName = `Prenda Personalizada DTF (${cut.name})`;
  let customBase = await prisma.product.findFirst({ where: { name: baseName } });
  if (!customBase) {
    customBase = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(734192)`;
      const existingInTx = await tx.product.findFirst({ where: { name: baseName } });
      if (existingInTx) return existingInTx;
      return tx.product.create({
        data: {
          name: baseName,
          description: 'Base de confección personalizada DTF a medida.',
          basePrice: pricing.unitPrice,
          concertEventId: null,
          cutId: cut.id,
          isActive: false,
        },
      });
    });
  }

  return { cut, zone, customProductId: customBase?.id };
}

export async function enrichOrderItemsForCalculation(
  prisma: PrismaService,
  items: {
    productId?: string;
    sizeId: string;
    quantity: number;
    isCustomDtf?: boolean;
    cutId?: string;
    zoneId?: string;
    colorId?: string;
    customArtUrl?: string;
    customPlacement?: Record<string, unknown>;
  }[],
) {
  const hasCustom = items.some((i) => i.isCustomDtf);
  const productIds = items.map((i) => i.productId).filter((id): id is string => Boolean(id));
  const [products, allSizes, allCuts, allZones, allColors] = await Promise.all([
    productIds.length
      ? prisma.product.findMany({
          where: { id: { in: productIds } },
          include: { cuts: true, colorVariants: true },
        })
      : [],
    prisma.textileSize.findMany(),
    hasCustom ? prisma.textileCut.findMany() : [],
    hasCustom ? prisma.printZone.findMany() : [],
    hasCustom ? prisma.textileColor.findMany() : [],
  ]);

  const colorMap = new Map<string, { id: string; name: string }>(
    (allColors as { id: string; name: string }[]).map((c) => [c.id, c]),
  );

  const enrichedItems = await Promise.all(
    items.map(async (item) => {
      if (!item.isCustomDtf) return item;
      const resolved = await resolveCustomDtfBaseProduct(prisma, allCuts, allZones, item.cutId, item.zoneId);
      const matchedColor = item.colorId ? colorMap.get(item.colorId) : undefined;
      return resolved
        ? {
            ...item,
            colorId: matchedColor?.id ?? item.colorId,
            resolvedColorName: matchedColor?.name,
            resolvedCut: resolved.cut,
            resolvedZone: resolved.zone,
            resolvedCustomProductId: resolved.customProductId,
          }
        : item;
    }),
  );

  return { enrichedItems, products, allSizes };
}
