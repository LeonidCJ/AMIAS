/**
 * Entidad de Dominio y Reglas de Negocio para el Monitor de Stock por SKU (Semana 10 - TR-036).
 */

export const CRITICAL_STOCK_THRESHOLD = 10;
export const OPTIMAL_STOCK_THRESHOLD = 30;

export type StockStatusLabel = 'CRÍTICO' | 'REGULAR' | 'ÓPTIMO';

export interface StockMonitorItem {
  id: string;
  sku: string;
  cutId: string;
  cutName: string;
  grammageGsm: number;
  colorId: string;
  colorName: string;
  colorHex: string;
  sizeId: string;
  sizeLabel: string;
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  quantity: number;
  isCritical: boolean;
  statusLabel: StockStatusLabel;
  updatedAt: Date;
}

export interface StockMonitorSummary {
  totalPhysicalUnits: number;
  totalSkusCount: number;
  criticalSkusCount: number;
  regularSkusCount: number;
  optimalSkusCount: number;
  batchesThisMonthCount: number;
}

export interface StockMonitorResult {
  summary: StockMonitorSummary;
  stocks: StockMonitorItem[];
}

/**
 * Construye un código SKU industrial legible y determinista.
 * Ejemplo: ("Oversize Boxy", "Negro Reactivo", "XL") -> "OVR-NEGRO-XL"
 */
export function buildSkuCode(cutName: string, colorName: string, sizeLabel: string): string {
  const normalize = (value: string): string =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z0-9\s]/g, '')
      .trim();

  const cutTokens = normalize(cutName).split(/\s+/).filter(Boolean);
  let cutPrefix = 'STD';
  if (cutTokens.some((t) => t.startsWith('OVER'))) {
    cutPrefix = 'OVR';
  } else if (cutTokens.some((t) => t.startsWith('BOX'))) {
    cutPrefix = 'BOX';
  } else if (cutTokens.some((t) => t.startsWith('ACID'))) {
    cutPrefix = 'ACD';
  } else if (cutTokens.some((t) => t.startsWith('REG'))) {
    cutPrefix = 'REG';
  } else if (cutTokens[0]) {
    cutPrefix = cutTokens[0].substring(0, 3).padEnd(3, 'X');
  }

  const colorTokens = normalize(colorName).split(/\s+/).filter(Boolean);
  const colorCode = (colorTokens[0] || 'BASE').substring(0, 6);
  const sizeCode = normalize(sizeLabel) || 'U';

  return `${cutPrefix}-${colorCode}-${sizeCode}`;
}

/**
 * Evalúa la salud operativa del stock según umbrales de taller:
 * - CRÍTICO: < 10 unidades (alerta de quiebre inminente)
 * - REGULAR: 10 a 29 unidades
 * - ÓPTIMO: >= 30 unidades
 */
export function evaluateStockHealth(quantity: number): {
  isCritical: boolean;
  statusLabel: StockStatusLabel;
} {
  const isCritical = quantity < CRITICAL_STOCK_THRESHOLD;
  const statusLabel: StockStatusLabel = isCritical
    ? 'CRÍTICO'
    : quantity < OPTIMAL_STOCK_THRESHOLD
    ? 'REGULAR'
    : 'ÓPTIMO';

  return { isCritical, statusLabel };
}
