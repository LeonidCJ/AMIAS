const CANONICAL_SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

export function getSizeOrderIndex(label?: string | null): number {
  const idx = CANONICAL_SIZE_ORDER.indexOf((label || '').trim().toUpperCase());
  return idx === -1 ? 99 : idx;
}

export function sortSizeLabels(labels: string[]): string[] {
  return [...labels].sort((a, b) => getSizeOrderIndex(a) - getSizeOrderIndex(b));
}

export function sortSizeRecords<T extends { label?: string | null }>(sizes: T[]): T[] {
  return [...sizes].sort((a, b) => getSizeOrderIndex(a.label) - getSizeOrderIndex(b.label));
}
