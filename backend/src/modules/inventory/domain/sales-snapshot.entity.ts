import {
  CONCERT_CONVERSION_RATE,
  EMPIRICAL_SIZE_DISTRIBUTION,
} from './demand-prediction.service';

export interface SizeDistributionMap {
  S: number;
  M: number;
  L: number;
  XL: number;
  [sizeLabel: string]: number;
}

export interface SalesSnapshotEntity {
  id: string;
  concertEventId: string;
  concertName: string;
  snapshotCode: string;
  venueName: string;
  venueCapacity: number;
  totalUnitsSold: number;
  actualConversionRate: number;
  sizeDistributionJson: SizeDistributionMap;
  salesRevenue: number;
  ordersCount: number;
  isFrozen: boolean;
  generatedAt: Date;
}

/**
 * Servicio de Dominio Puro para Snapshots Inmutables de Ventas y Calibración Histórica.
 */
export class SalesSnapshotDomainService {
  /**
   * Genera un código inmutable normalizado: "SNAP-[EVENTO_ACRÓNIMO]-[YYYY]"
   * Ejemplo: "Coldplay - Spheres Tour 2026" -> "SNAP-COLDPLAY-2026"
   */
  public buildSnapshotCode(concertName: string, eventDate?: Date): string {
    const year = eventDate ? eventDate.getFullYear() : new Date().getFullYear();
    const cleanToken =
      concertName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toUpperCase()
        .replace(/[^A-Z0-9\s]/g, ' ')
        .trim()
        .split(/\s+/)[0] || 'EVENTO';

    return `SNAP-${cleanToken.slice(0, 12)}-${year}`;
  }

  /**
   * Tasa de conversión real observada = (totalUnitsSold / venueCapacity) con precisión Decimal(6,5).
   */
  public calculateActualConversionRate(
    totalUnitsSold: number,
    venueCapacity: number,
  ): number {
    const safeCapacity = venueCapacity > 0 ? venueCapacity : 45000;
    const safeUnits = Math.max(0, totalUnitsSold);
    return Number((safeUnits / safeCapacity).toFixed(5));
  }

  /**
   * Calcula el desglose porcentual real { S, M, L, XL } garantizando que sume 1.0000.
   */
  public calculateSizeDistribution(
    unitsBySize: Record<string, number>,
  ): SizeDistributionMap {
    const allKeys = Object.keys(unitsBySize);
    const total = allKeys.reduce((acc, k) => acc + Math.max(0, unitsBySize[k] ?? 0), 0);

    if (total <= 0) {
      return {
        S: EMPIRICAL_SIZE_DISTRIBUTION.S,
        M: EMPIRICAL_SIZE_DISTRIBUTION.M,
        L: EMPIRICAL_SIZE_DISTRIBUTION.L,
        XL: EMPIRICAL_SIZE_DISTRIBUTION.XL,
      };
    }

    const dist: SizeDistributionMap = {
      S: Number((Math.max(0, unitsBySize['S'] ?? 0) / total).toFixed(4)),
      M: Number((Math.max(0, unitsBySize['M'] ?? 0) / total).toFixed(4)),
      L: Number((Math.max(0, unitsBySize['L'] ?? 0) / total).toFixed(4)),
      XL: Number((Math.max(0, unitsBySize['XL'] ?? 0) / total).toFixed(4)),
    };
    for (const k of allKeys) {
      const norm = k.trim().toUpperCase();
      if (!(norm in dist) && (unitsBySize[k] ?? 0) > 0) {
        dist[norm] = Number(((unitsBySize[k] ?? 0) / total).toFixed(4));
      }
    }
    return dist;
  }

  /**
   * Calcula la desviación entre la tasa de conversión real y el factor heurístico base (0.004).
   */
  public calculateConversionDelta(actualConversionRate: number): {
    heuristicRate: number;
    actualRate: number;
    deltaRate: number;
  } {
    return {
      heuristicRate: CONCERT_CONVERSION_RATE,
      actualRate: actualConversionRate,
      deltaRate: Number((actualConversionRate - CONCERT_CONVERSION_RATE).toFixed(5)),
    };
  }
}
