export interface CutOption {
  id: string;
  name: string;
  grammageGsm: number;
}

export interface ColorOption {
  id: string;
  name: string;
  hexCode: string;
}

export interface SizeOption {
  id: string;
  label: string;
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
}

export interface BatchLineFormItem {
  rowKey: string;
  cutId: string;
  colorId: string;
  sizeId: string;
  quantity: number;
}

export interface ConcertDeficitBreakdownRow {
  sizeId: string;
  sizeLabel: string;
  empiricalPercentage: number;
  predictedDemand: number;
  currentStock: number;
  netDeficit: number;
  isDeficitCritical: boolean;
}

export interface ConcertDeficitPredictionResponse {
  concertEventId: string;
  concertName: string;
  venue: string;
  venueCapacity: number;
  conversionRate?: number;
  totalEstimatedDemand: number;
  cutId: string;
  cutName: string;
  colorId: string;
  colorName: string;
  colorHexCode?: string;
  breakdown: ConcertDeficitBreakdownRow[];
  totalCurrentStock?: number;
  totalNetDeficit: number;
  requiresReplenishment: boolean;
}

export interface PrefilledBatchData {
  concertEventId?: string;
  batchNumber: string;
  notes: string;
  supplier?: string;
  cutId: string;
  colorId: string;
  items: {
    cutId: string;
    colorId: string;
    sizeId: string;
    quantity: number;
  }[];
}

export interface SalesSnapshotItem {
  id: string;
  concertEventId: string;
  concertName: string;
  snapshotCode: string;
  venueName: string;
  venueCapacity: number;
  totalUnitsSold: number;
  actualConversionRate: number;
  sizeDistributionJson: {
    S: number;
    M: number;
    L: number;
    XL: number;
  };
  salesRevenue: number;
  ordersCount: number;
  isFrozen: boolean;
  generatedAt: string;
}

export function generateDefaultBatchCode(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(100 + Math.random() * 900));
  return `LOTE-${year}${month}${day}-${suffix}`;
}

/**
 * Construye y valida defensivamente el payload de precarga para RegisterBatchModal.
 * - Formato normalizado: LOTE-DEF-[EVENTO_ACRÓNIMO]-[FECHA]
 * - Excluye estrictamente tallas con netDeficit <= 0
 * - Garantiza cutId, colorId y quantity entero positivo === netDeficit
 */
export function buildDeficitBatchPrefill(
  prediction: ConcertDeficitPredictionResponse,
  selectedCutId?: string,
  selectedColorId?: string,
): PrefilledBatchData {
  const now = new Date();
  const yyyymmdd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`;

  const words = prediction.concertName
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const eventAcronym =
    words.length >= 2
      ? words
          .slice(0, 3)
          .map((w) => w.slice(0, 3))
          .join('')
      : (words[0] || 'EVT').slice(0, 8);

  const verifiedCutId = (selectedCutId || prediction.cutId).trim();
  const verifiedColorId = (selectedColorId || prediction.colorId).trim();

  const deficitItems = (prediction.breakdown || [])
    .filter((row) => Number.isFinite(Number(row.netDeficit)) && Math.round(Number(row.netDeficit)) > 0)
    .map((row) => ({
      cutId: verifiedCutId,
      colorId: verifiedColorId,
      sizeId: row.sizeId,
      quantity: Math.max(1, Math.round(Number(row.netDeficit))),
    }));

  return {
    concertEventId: prediction.concertEventId,
    batchNumber: `LOTE-DEF-${eventAcronym}-${yyyymmdd}`,
    notes: `Reabastecimiento automático por déficit proyectado para gira ${prediction.concertName}`,
    supplier: 'Hilandería Textil Lima S.A.C.',
    cutId: verifiedCutId,
    colorId: verifiedColorId,
    items: deficitItems,
  };
}

export function triggerSalesDatasetJsonDownload(
  dataset: unknown,
  fileName = 'amias_sales_dataset.json',
): void {
  if (typeof window === 'undefined') return;
  const jsonString = JSON.stringify(dataset, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function findDuplicateLineIndices(items: BatchLineFormItem[]): Set<number> {
  const seen = new Map<string, number>();
  const duplicates = new Set<number>();

  items.forEach((item, idx) => {
    if (!item.cutId || !item.colorId || !item.sizeId) return;
    const key = `${item.cutId}::${item.colorId}::${item.sizeId}`;
    if (seen.has(key)) {
      duplicates.add(seen.get(key)!);
      duplicates.add(idx);
    } else {
      seen.set(key, idx);
    }
  });

  return duplicates;
}

export function validateBatchSubmission(
  cleanBatch: string,
  cleanSupplier: string,
  items: BatchLineFormItem[],
  duplicateIndices: Set<number>,
): string | null {
  if (!cleanBatch) {
    return 'Debes ingresar el código correlativo del lote (ej. LOTE-2026-001).';
  }
  if (!cleanSupplier) {
    return 'Debes ingresar el nombre del proveedor textil.';
  }
  if (items.length === 0) {
    return 'Debes incluir al menos una línea de prenda en el lote.';
  }

  for (let idx = 0; idx < items.length; idx++) {
    const line = items[idx];
    if (!line.cutId || !line.colorId || !line.sizeId) {
      return `Completa corte, color y talla en la línea #${idx + 1}.`;
    }
    const qty = Number(line.quantity);
    if (!Number.isInteger(qty) || qty <= 0) {
      return `La cantidad en la línea #${idx + 1} debe ser un entero mayor a 0.`;
    }
  }

  if (duplicateIndices.size > 0) {
    return 'Existen combinaciones repetidas (mismo Corte + Color + Talla) dentro del lote. Unifica sus cantidades o cambia la talla.';
  }

  return null;
}
