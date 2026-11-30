import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  INVENTORY_REPOSITORY,
  InventoryRepository,
} from '../../domain/inventory.repository';
import {
  CONCERT_EVENT_REPOSITORY,
  ConcertEventRepository,
} from '../../../concert-events/domain/concert-event.repository';
import {
  CONCERT_CONVERSION_RATE,
  DEFAULT_VENUE_CAPACITY,
  DemandPredictionService,
  EMPIRICAL_SIZE_DISTRIBUTION,
} from '../../domain/demand-prediction.service';

export interface CalculateConcertDeficitInput {
  concertEventId: string;
  cutId?: string;
  colorId?: string;
}

export interface ConcertDeficitBreakdownItem {
  sizeId: string;
  sizeLabel: string;
  empiricalPercentage: number;
  predictedDemand: number;
  currentStock: number;
  netDeficit: number;
  isDeficitCritical: boolean;
}

export interface ConcertDeficitPredictionResult {
  concertEventId: string;
  concertName: string;
  venue: string;
  venueCapacity: number;
  conversionRate: number;
  totalEstimatedDemand: number;
  cutId: string;
  cutName: string;
  colorId: string;
  colorName: string;
  colorHexCode: string;
  breakdown: ConcertDeficitBreakdownItem[];
  totalCurrentStock: number;
  totalNetDeficit: number;
  requiresReplenishment: boolean;
}

const SIZE_ORDER: Record<string, number> = {
  S: 1,
  M: 2,
  L: 3,
  XL: 4,
};

@Injectable()
export class CalculateConcertDeficitUseCase {
  constructor(
    @Inject(INVENTORY_REPOSITORY)
    private readonly inventoryRepository: InventoryRepository,
    @Inject(CONCERT_EVENT_REPOSITORY)
    private readonly concertEventRepository: ConcertEventRepository,
    private readonly demandPredictionService: DemandPredictionService,
  ) {}

  async execute(
    input: CalculateConcertDeficitInput,
  ): Promise<ConcertDeficitPredictionResult> {
    // a. Consultar el evento (ConcertEvent) para obtener su venueCapacity
    let concertEvent = await this.concertEventRepository.findById(
      input.concertEventId,
    );

    if (!concertEvent && input.concertEventId === 'default') {
      const allEvents =
        await this.concertEventRepository.findAllOrderedByDate();
      concertEvent = allEvents[0] ?? null;
    }

    if (!concertEvent) {
      throw new NotFoundException(
        `No se encontró el evento de concierto con ID "${input.concertEventId}".`,
      );
    }

    const rawCapacity = concertEvent.capacity?.getValue?.() ?? DEFAULT_VENUE_CAPACITY;
    const venueCapacity =
      this.demandPredictionService.resolveVenueCapacity(rawCapacity);

    // b. Calcular la demanda total: Aforo * 0.004
    const totalEstimatedDemand =
      this.demandPredictionService.calculateTotalDemand(venueCapacity);

    // c. Obtener tallas activas, cortes y colores reactivos
    const [cuts, colors, sizes] = await Promise.all([
      this.inventoryRepository.findAllCuts(),
      this.inventoryRepository.findAllColors(),
      this.inventoryRepository.findAllSizes(),
    ]);

    const selectedCut = input.cutId
      ? cuts.find((c) => c.id === input.cutId)
      : cuts[0];

    if (!selectedCut) {
      throw new NotFoundException(
        input.cutId
          ? `No se encontró la silueta/corte con ID "${input.cutId}".`
          : 'No existen siluetas/cortes registrados en el catálogo maestro.',
      );
    }

    const selectedColor = input.colorId
      ? colors.find((c) => c.id === input.colorId)
      : colors[0];

    if (!selectedColor) {
      throw new NotFoundException(
        input.colorId
          ? `No se encontró el color reactivo con ID "${input.colorId}".`
          : 'No existen colores reactivos registrados en el catálogo maestro.',
      );
    }

    const orderedSizes = [...sizes].sort((a, b) => {
      const orderA = SIZE_ORDER[a.label.trim().toUpperCase()] ?? 99;
      const orderB = SIZE_ORDER[b.label.trim().toUpperCase()] ?? 99;
      return orderA - orderB;
    });

    const sizeLabels = orderedSizes.map((s) => s.label.trim().toUpperCase());
    const sizeBreakdownMap =
      this.demandPredictionService.calculateSizeBreakdown(
        venueCapacity,
        sizeLabels,
      );

    // d. Consultar existencias físicas actuales filtradas por cutId y colorId
    const allStocks = await this.inventoryRepository.findAllStocks();
    const physicalStocks = allStocks.filter(
      (s) => s.cutId === selectedCut.id && s.colorId === selectedColor.id,
    );

    const stockBySizeId = new Map<string, number>();
    for (const stock of physicalStocks) {
      stockBySizeId.set(stock.sizeId, stock.quantity);
    }

    // e. Computar el déficit neto individual por talla
    const breakdown: ConcertDeficitBreakdownItem[] = orderedSizes.map((size) => {
      const normalizedLabel = size.label.trim().toUpperCase();
      const predictedDemand = sizeBreakdownMap[normalizedLabel] ?? 0;
      const empiricalRatio = EMPIRICAL_SIZE_DISTRIBUTION[normalizedLabel];
      const empiricalPercentage =
        empiricalRatio !== undefined && orderedSizes.every((s) => s.label.trim().toUpperCase() in EMPIRICAL_SIZE_DISTRIBUTION)
          ? Math.round(empiricalRatio * 100)
          : totalEstimatedDemand > 0
            ? Math.round((predictedDemand / totalEstimatedDemand) * 100)
            : 0;
      const currentStock = stockBySizeId.get(size.id) ?? 0;
      const netDeficit = this.demandPredictionService.calculateNetDeficit(
        predictedDemand,
        currentStock,
      );

      return {
        sizeId: size.id,
        sizeLabel: normalizedLabel,
        empiricalPercentage,
        predictedDemand,
        currentStock,
        netDeficit,
        isDeficitCritical: netDeficit > 0,
      };
    });

    const totalCurrentStock = breakdown.reduce(
      (sum, row) => sum + row.currentStock,
      0,
    );
    const totalNetDeficit = breakdown.reduce(
      (sum, row) => sum + row.netDeficit,
      0,
    );

    // f. Retornar resumen consolidado con flags operativos
    return {
      concertEventId: concertEvent.id,
      concertName: concertEvent.name,
      venue: concertEvent.venue || 'Evento Especial',
      venueCapacity,
      conversionRate: CONCERT_CONVERSION_RATE,
      totalEstimatedDemand,
      cutId: selectedCut.id,
      cutName: `${selectedCut.name} (${selectedCut.grammageGsm}g)`,
      colorId: selectedColor.id,
      colorName: selectedColor.name,
      colorHexCode: selectedColor.hexCode,
      breakdown,
      totalCurrentStock,
      totalNetDeficit,
      requiresReplenishment: totalNetDeficit > 0,
    };
  }
}
