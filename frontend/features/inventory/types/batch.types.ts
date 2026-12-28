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
  unitCost?: number;
}

export interface PrefilledBatchData {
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
    unitCost?: number;
  }[];
}

export function generateDefaultBatchCode(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(100 + Math.random() * 900));
  return `LOTE-${year}${month}${day}-${suffix}`;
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
    if (line.unitCost !== undefined && (!Number.isFinite(line.unitCost) || line.unitCost < 0)) {
      return `El costo unitario en la línea #${idx + 1} debe ser mayor o igual a 0.`;
    }
  }

  if (duplicateIndices.size > 0) {
    return 'Existen combinaciones repetidas (mismo Corte + Color + Talla) dentro del lote. Unifica sus cantidades o cambia la talla.';
  }

  return null;
}
