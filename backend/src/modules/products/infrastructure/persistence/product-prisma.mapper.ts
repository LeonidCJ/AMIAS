import {
  ProductColorVariantRelation,
  ProductEntity,
  ProductSizeRelation,
  TextileCutRelation,
} from '../../domain/product.entity';

export const PRODUCT_INCLUDE = {
  concertEvent: true,
  cut: true,
  color: true,
  cuts: { include: { cut: true } },
  colorVariants: { include: { color: true }, orderBy: { sortOrder: 'asc' as const } },
  sizes: { include: { size: true } },
};

export function mapProductRecordToDomain(record: any, soldUnits = 0): ProductEntity {
  const sizeRelations: ProductSizeRelation[] = (record.sizes || []).map((ps: any) => ({
    sizeId: ps.sizeId || ps.size?.id,
    label: ps.size?.label,
    chestCm: ps.size?.chestCm,
    lengthCm: ps.size?.lengthCm,
  }));

  const cutsRelation: TextileCutRelation[] = (record.cuts || [])
    .map((pc: any) => pc.cut)
    .filter(Boolean)
    .map((c: any) => ({ id: c.id, name: c.name, grammageGsm: c.grammageGsm }));

  const colorVariantsRelation: ProductColorVariantRelation[] = (record.colorVariants || []).map(
    (v: any) => ({
      id: v.id,
      colorId: v.colorId,
      imageUrl: v.imageUrl ?? null,
      sortOrder: v.sortOrder ?? 0,
      color: v.color
        ? { id: v.color.id, name: v.color.name, hexCode: v.color.hexCode }
        : undefined,
    }),
  );

  return new ProductEntity(
    record.id,
    record.name,
    record.description,
    record.basePrice,
    record.concertEventId,
    record.cutId,
    sizeRelations.map((s) => s.sizeId),
    record.imageUrl,
    record.isActive,
    record.createdAt,
    record.updatedAt,
    record.concertEvent
      ? {
          id: record.concertEvent.id,
          name: record.concertEvent.name,
          eventType: (record.concertEvent.eventType as 'CONCERT' | 'SPECIAL_EVENT') || 'CONCERT',
          venue: record.concertEvent.venue ?? null,
        }
      : undefined,
    record.cut
      ? { id: record.cut.id, name: record.cut.name, grammageGsm: record.cut.grammageGsm }
      : undefined,
    sizeRelations,
    record.discountPercent ?? 0,
    soldUnits,
    record.colorId ?? null,
    record.color
      ? { id: record.color.id, name: record.color.name, hexCode: record.color.hexCode }
      : undefined,
    record.promotionalPrice ?? null,
    cutsRelation.length > 0 ? cutsRelation : record.cut ? [record.cut] : [],
    colorVariantsRelation,
  );
}
