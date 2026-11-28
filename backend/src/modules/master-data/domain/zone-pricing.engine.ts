export const FALLBACK_ZONE_EXTRA: Record<string, number> = {
  pocket_10x10: 12,
  chest_pocket: 12,
  chest_a4: 22,
  back_a3: 32,
};

export interface ZoneDynamicPriceInput {
  cutBasePrice?: number | null;
  cutName?: string | null;
  grammageGsm?: number | null;
  zoneExtraPrice?: number | null;
  zoneCode?: string | null;
  quantity?: number;
}

export interface ZoneDynamicPriceBreakdown {
  cutBasePrice: number;
  zoneExtraPrice: number;
  grossUnitPrice: number;
  discountPercent: number;
  unitPrice: number;
  quantity: number;
  subtotalBeforeDiscount: number;
  totalPrice: number;
}

export function resolveVolumeDiscountPercent(quantity: number): number {
  if (quantity >= 25) return 15;
  if (quantity >= 10) return 10;
  return 0;
}

export function computeZoneDynamicPrice(
  input: ZoneDynamicPriceInput,
): ZoneDynamicPriceBreakdown {
  const isBoxy =
    (input.grammageGsm ?? 240) >= 230 ||
    (input.cutName || '').toLowerCase().includes('boxy');

  const cutBasePrice =
    input.cutBasePrice != null && Number(input.cutBasePrice) > 0
      ? Number(Number(input.cutBasePrice).toFixed(2))
      : isBoxy
      ? 69
      : 55;

  const zoneExtraPrice =
    input.zoneExtraPrice != null && Number(input.zoneExtraPrice) >= 0
      ? Number(Number(input.zoneExtraPrice).toFixed(2))
      : FALLBACK_ZONE_EXTRA[input.zoneCode || 'chest_a4'] ?? 22;

  const qty = Math.max(1, Math.min(500, Math.trunc(Number(input.quantity) || 1)));
  const grossUnitPrice = Number((cutBasePrice + zoneExtraPrice).toFixed(2));
  const discountPercent = resolveVolumeDiscountPercent(qty);
  const unitPrice = Number((grossUnitPrice * (1 - discountPercent / 100)).toFixed(2));
  const subtotalBeforeDiscount = Number((grossUnitPrice * qty).toFixed(2));
  const totalPrice = Number((unitPrice * qty).toFixed(2));

  return {
    cutBasePrice,
    zoneExtraPrice,
    grossUnitPrice,
    discountPercent,
    unitPrice,
    quantity: qty,
    subtotalBeforeDiscount,
    totalPrice,
  };
}
