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
}

export function inferPoloRackVisual(
  productName: string,
  cutName?: string | null,
): RackVisualConfig {
  const text = `${productName} ${cutName || ''}`.toLowerCase();
  const cutVariant: 'boxy' | 'regular' = text.includes('regular') ? 'regular' : 'boxy';

  if (text.includes('blanco') || text.includes('revival') || text.includes('óptico') || text.includes('optico')) {
    return { hexColor: '#f4f4f5', isDark: false, cutVariant };
  }
  if (text.includes('beige') || text.includes('crudo') || text.includes('after hours') || text.includes('acid')) {
    return { hexColor: '#d8ccc0', isDark: false, cutVariant };
  }
  if (text.includes('indigo') || text.includes('índigo') || text.includes('azul')) {
    return { hexColor: '#1e293b', isDark: true, cutVariant };
  }
  if (text.includes('gris') || text.includes('gray')) {
    return { hexColor: '#a1a1aa', isDark: false, cutVariant };
  }
  if (text.includes('oliva') || text.includes('olive') || text.includes('verde')) {
    return { hexColor: '#646b5f', isDark: true, cutVariant };
  }
  if (text.includes('carbón') || text.includes('carbon') || text.includes('smoke')) {
    return { hexColor: '#3f3f46', isDark: true, cutVariant };
  }
  return { hexColor: '#121212', isDark: true, cutVariant };
}
