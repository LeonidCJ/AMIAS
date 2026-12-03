import type { CatalogCutFilterKey, CatalogSortKey } from '../../../components/catalog/CatalogCutFilterChips';
import type { ProductDto } from '../../../lib/types/domain.types';
import { getDiscountPercent, getEffectiveProductPrice } from '../../../lib/utils/pricing';

export interface CatalogInitialFilters {
  tour?: string;
  cut?: string;
  q?: string;
  sort?: string;
}

const VALID_CUT_KEYS: CatalogCutFilterKey[] = ['all', 'boxy', 'oversize', 'regular'];
const VALID_SORT_KEYS: CatalogSortKey[] = ['featured', 'price_asc', 'price_desc', 'discount'];

export function parseInitialCutKey(value?: string): CatalogCutFilterKey {
  return VALID_CUT_KEYS.includes(value as CatalogCutFilterKey)
    ? (value as CatalogCutFilterKey)
    : 'all';
}

export function parseInitialSortKey(value?: string): CatalogSortKey {
  return VALID_SORT_KEYS.includes(value as CatalogSortKey)
    ? (value as CatalogSortKey)
    : 'featured';
}

export function isSpecialEventProduct(p: ProductDto): boolean {
  return p.concertEvent?.eventType === 'SPECIAL_EVENT';
}

export function matchesCutKey(p: ProductDto, key: CatalogCutFilterKey): boolean {
  if (key === 'all') return true;
  const cutNames = [p.cut?.name || '', ...(p.cuts || []).map((c) => c.name || '')]
    .join(' ')
    .toLowerCase();
  if (key === 'regular') return cutNames.includes('regular');
  if (key === 'boxy') return cutNames.includes('boxy');
  return cutNames.includes('oversize');
}

export function filterAndSortCatalog(
  products: ProductDto[],
  opts: { activeTourId: string; activeCutKey: CatalogCutFilterKey; searchQuery: string; sortKey: CatalogSortKey },
) {
  const q = opts.searchQuery.trim().toLowerCase();
  const tourAndSearch = products.filter((p) => {
    const matchesTour =
      opts.activeTourId === 'all'
        ? true
        : opts.activeTourId === '__offers__'
          ? (p.discountPercent ?? 0) > 0
          : opts.activeTourId === '__special_events__'
            ? isSpecialEventProduct(p)
            : opts.activeTourId === '__permanent__'
              ? !p.concertEventId
              : p.concertEventId === opts.activeTourId;
    if (!matchesTour) return false;
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      (p.concertEvent?.name || '').toLowerCase().includes(q) ||
      (p.cut?.name || '').toLowerCase().includes(q) ||
      (p.cuts || []).some((c) => c.name.toLowerCase().includes(q)) ||
      (p.colorVariants || []).some((v) => (v.color?.name || '').toLowerCase().includes(q))
    );
  });

  const cutCounts: Record<CatalogCutFilterKey, number> = {
    all: tourAndSearch.length,
    boxy: tourAndSearch.filter((p) => matchesCutKey(p, 'boxy')).length,
    oversize: tourAndSearch.filter((p) => matchesCutKey(p, 'oversize')).length,
    regular: tourAndSearch.filter((p) => matchesCutKey(p, 'regular')).length,
  };

  const filteredProducts = tourAndSearch.filter((p) => matchesCutKey(p, opts.activeCutKey));
  if (opts.sortKey !== 'featured') {
    filteredProducts.sort((a, b) => {
      const priceA = getEffectiveProductPrice(a.basePrice, a.discountPercent, a.promotionalPrice);
      const priceB = getEffectiveProductPrice(b.basePrice, b.discountPercent, b.promotionalPrice);
      if (opts.sortKey === 'price_asc') return priceA - priceB;
      if (opts.sortKey === 'price_desc') return priceB - priceA;
      const discDiff = getDiscountPercent(b.discountPercent) - getDiscountPercent(a.discountPercent);
      return discDiff !== 0 ? discDiff : priceA - priceB;
    });
  }

  return { cutCounts, filteredProducts };
}
