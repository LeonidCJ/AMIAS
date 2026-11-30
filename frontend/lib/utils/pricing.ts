export function getDiscountPercent(value?: number | null): number {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(90, Math.round(num));
}

export function getEffectiveProductPrice(
  basePrice: number,
  discountPercent?: number | null,
  promotionalPrice?: number | null,
): number {
  const promo = Number(promotionalPrice ?? 0);
  if (Number.isFinite(promo) && promo > 0 && promo < basePrice) {
    return Number(promo.toFixed(2));
  }
  const pct = getDiscountPercent(discountPercent);
  if (pct <= 0) return Number(basePrice.toFixed(2));
  return Number((basePrice * (1 - pct / 100)).toFixed(2));
}

export interface RackVisualConfig {
  hexColor: string;
  isDark: boolean;
  cutVariant: 'boxy' | 'regular';
  imageUrl?: string | null;
}

const RACK_FALLBACK_SWATCHES = [
  '#f4f4f5', // Blanco óptico
  '#1e293b', // Azul índigo
  '#d8ccc0', // Beige crudo
  '#646b5f', // Verde oliva
  '#3f3f46', // Gris carbón
  '#121212', // Negro
];

function isHexColorDark(hex: string): boolean {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (full.length !== 6) return true;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return true;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.58;
}

function inferKeywordColorHex(text: string): string | null {
  if (text.includes('blanco') || text.includes('revival') || text.includes('óptico') || text.includes('optico')) {
    return '#f4f4f5';
  }
  if (text.includes('beige') || text.includes('crudo') || text.includes('after hours') || text.includes('acid')) {
    return '#d8ccc0';
  }
  if (text.includes('indigo') || text.includes('índigo') || text.includes('azul')) {
    return '#1e293b';
  }
  if (text.includes('gris') || text.includes('gray')) {
    return '#a1a1aa';
  }
  if (text.includes('oliva') || text.includes('olive') || text.includes('verde')) {
    return '#646b5f';
  }
  if (text.includes('carbón') || text.includes('carbon') || text.includes('smoke')) {
    return '#3f3f46';
  }
  if (text.includes('negro') || text.includes('black') || text.includes('onix') || text.includes('ónix')) {
    return '#121212';
  }
  return null;
}

export function inferPoloRackVisual(
  productName: string,
  cutName?: string | null,
  options?: {
    color?: { hexCode?: string | null } | null;
    colorVariants?: { imageUrl?: string | null; color?: { hexCode?: string | null } | null }[];
    defaultImageUrl?: string | null;
    rackIndex?: number;
    usedHexes?: Set<string>;
  },
): RackVisualConfig {
  const text = `${productName} ${cutName || ''}`.toLowerCase();
  const cutVariant: 'boxy' | 'regular' = text.includes('regular') ? 'regular' : 'boxy';
  const used = options?.usedHexes;

  const candidates: { hex: string; imageUrl?: string | null }[] = [];
  for (const v of options?.colorVariants || []) {
    const hex = v.color?.hexCode?.trim();
    if (hex && !candidates.some((c) => c.hex.toLowerCase() === hex.toLowerCase())) {
      candidates.push({ hex, imageUrl: v.imageUrl || null });
    }
  }
  const primaryHex = options?.color?.hexCode?.trim();
  if (primaryHex && !candidates.some((c) => c.hex.toLowerCase() === primaryHex.toLowerCase())) {
    candidates.push({ hex: primaryHex, imageUrl: options?.defaultImageUrl || null });
  }

  if (candidates.length > 0) {
    const unused = used
      ? candidates.filter((c) => !used.has(c.hex.toLowerCase()))
      : [];
    const chosen =
      unused.find((c) => c.hex.toLowerCase() !== '#0b0b0b' && c.hex.toLowerCase() !== '#121212') ||
      unused[0] ||
      candidates[(options?.rackIndex ?? 0) % candidates.length];
    used?.add(chosen.hex.toLowerCase());
    return {
      hexColor: chosen.hex,
      isDark: isHexColorDark(chosen.hex),
      cutVariant,
      imageUrl: chosen.imageUrl || options?.defaultImageUrl || null,
    };
  }

  const keywordHex = inferKeywordColorHex(text);
  if (keywordHex) {
    used?.add(keywordHex.toLowerCase());
    return {
      hexColor: keywordHex,
      isDark: isHexColorDark(keywordHex),
      cutVariant,
      imageUrl: options?.defaultImageUrl || null,
    };
  }

  const startIdx = options?.rackIndex ?? 0;
  const rotated = RACK_FALLBACK_SWATCHES.map(
    (_, offset) => RACK_FALLBACK_SWATCHES[(startIdx + offset) % RACK_FALLBACK_SWATCHES.length],
  );
  const chosenFallback =
    (used ? rotated.find((hex) => !used.has(hex.toLowerCase())) : undefined) || rotated[0];
  used?.add(chosenFallback.toLowerCase());
  return {
    hexColor: chosenFallback,
    isDark: isHexColorDark(chosenFallback),
    cutVariant,
    imageUrl: options?.defaultImageUrl || null,
  };
}
