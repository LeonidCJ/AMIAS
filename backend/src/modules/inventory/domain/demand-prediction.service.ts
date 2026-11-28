export const EMPIRICAL_SIZE_DISTRIBUTION: Record<string, number> = {
  S: 0.15,
  M: 0.35,
  L: 0.35,
  XL: 0.15,
};

export const CONCERT_CONVERSION_RATE = 0.004;
export const DEFAULT_VENUE_CAPACITY = 45000;

export interface SizeDemandBreakdownItem {
  sizeLabel: string;
  empiricalRatio: number;
  empiricalPercentage: number;
  predictedDemand: number;
}

/**
 * TR-041: Servicio de Dominio Puro para Predicción Heurística de Demanda Textil en Conciertos.
 * Libre de dependencias de infraestructura u ORM (Clean Architecture / DDD).
 */
export class DemandPredictionService {
  /**
   * Normaliza el aforo del recinto garantizando un entero positivo.
   */
  public resolveVenueCapacity(venueCapacity?: number | null): number {
    if (
      typeof venueCapacity !== 'number' ||
      !Number.isFinite(venueCapacity) ||
      venueCapacity <= 0
    ) {
      return DEFAULT_VENUE_CAPACITY;
    }
    return Math.round(venueCapacity);
  }

  /**
   * Demanda Total = Aforo del Recinto * 0.004 (Factor heurístico industrial 0.4%).
   */
  public calculateTotalDemand(venueCapacity: number): number {
    const validCapacity = this.resolveVenueCapacity(venueCapacity);
    return Math.round(validCapacity * CONCERT_CONVERSION_RATE);
  }

  /**
   * Calcula las unidades proyectadas por talla según EMPIRICAL_SIZE_DISTRIBUTION (15%, 35%, 35%, 15%)
   * garantizando que la suma de enteros redondeados equivalga exactamente al 100% de la demanda total.
   */
  public calculateSizeBreakdown(
    venueCapacity: number,
    sizeLabels: string[] = Object.keys(EMPIRICAL_SIZE_DISTRIBUTION),
  ): Record<string, number> {
    const totalDemand = this.calculateTotalDemand(venueCapacity);
    const normalizedLabels =
      sizeLabels.length > 0
        ? sizeLabels.map((l) => l.trim().toUpperCase()).filter(Boolean)
        : Object.keys(EMPIRICAL_SIZE_DISTRIBUTION);

    const customExtraWeight = 0.08;
    const rawWeights = normalizedLabels.map((label) =>
      label in EMPIRICAL_SIZE_DISTRIBUTION ? EMPIRICAL_SIZE_DISTRIBUTION[label] : customExtraWeight,
    );
    const weightSum = rawWeights.reduce((acc, w) => acc + w, 0) || 1;

    const breakdown: Record<string, number> = {};
    let accumulated = 0;

    for (let i = 0; i < normalizedLabels.length; i++) {
      const label = normalizedLabels[i];
      const normalizedRatio = rawWeights[i] / weightSum;
      const units = Math.round(totalDemand * normalizedRatio);
      breakdown[label] = units;
      accumulated += units;
    }

    // Garantizar que la sumatoria redondeada coincida al 100% con totalDemand
    const diff = totalDemand - accumulated;
    if (diff !== 0 && normalizedLabels.length > 0) {
      const anchorLabel =
        normalizedLabels.find((l) => l === 'L' || l === 'M') || normalizedLabels[0];

      breakdown[anchorLabel] = Math.max(0, (breakdown[anchorLabel] ?? 0) + diff);
    }

    return breakdown;
  }

  /**
   * Cálculo de Déficit Neto por Talla:
   * Déficit Neto = max(0, Demanda Predicha - Stock Físico Actual)
   */
  public calculateNetDeficit(predicted: number, currentStock: number): number {
    const safePredicted = Math.max(0, Math.round(predicted));
    const safeStock = Math.max(0, Math.round(currentStock));
    return Math.max(0, safePredicted - safeStock);
  }
}
