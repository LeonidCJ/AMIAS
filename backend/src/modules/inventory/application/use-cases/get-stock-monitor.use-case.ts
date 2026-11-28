import { Inject, Injectable } from '@nestjs/common';
import {
  INVENTORY_REPOSITORY,
  InventoryRepository,
  StockFilterParams,
} from '../../domain/inventory.repository';
import { StockMonitorResult } from '../../domain/inventory-stock.entity';

/**
 * Caso de uso TR-036 y TR-037:
 * Obtiene el monitor de inventario por SKU con alertas de stock crítico (< 10 unidades)
 * y métricas de resumen KPI en tiempo real.
 */
@Injectable()
export class GetStockMonitorUseCase {
  constructor(
    @Inject(INVENTORY_REPOSITORY)
    private readonly inventoryRepository: InventoryRepository,
  ) {}

  async execute(filters: StockFilterParams = {}): Promise<StockMonitorResult> {
    const [allStocks, batchesThisMonthCount] = await Promise.all([
      this.inventoryRepository.findAllStocks(),
      this.inventoryRepository.countBatchesInCurrentMonth(),
    ]);

    // Resumen KPI calculado sobre el universo completo del almacén
    const totalPhysicalUnits = allStocks.reduce((acc, s) => acc + s.quantity, 0);
    const totalSkusCount = allStocks.length;
    const criticalSkusCount = allStocks.filter((s) => s.statusLabel === 'CRÍTICO').length;
    const regularSkusCount = allStocks.filter((s) => s.statusLabel === 'REGULAR').length;
    const optimalSkusCount = allStocks.filter((s) => s.statusLabel === 'ÓPTIMO').length;

    // Aplicación de filtros opcionales (cutId, colorId, isCritical)
    let filteredStocks = [...allStocks];
    if (filters.cutId) {
      filteredStocks = filteredStocks.filter((s) => s.cutId === filters.cutId);
    }
    if (filters.colorId) {
      filteredStocks = filteredStocks.filter((s) => s.colorId === filters.colorId);
    }
    if (typeof filters.isCritical === 'boolean') {
      filteredStocks = filteredStocks.filter((s) => s.isCritical === filters.isCritical);
    }

    // Ordenar SKUs críticos primero (menor stock arriba) para acción inmediata de abastecimiento
    filteredStocks.sort((a, b) => {
      if (a.quantity !== b.quantity) return a.quantity - b.quantity;
      return a.sku.localeCompare(b.sku);
    });

    return {
      summary: {
        totalPhysicalUnits,
        totalSkusCount,
        criticalSkusCount,
        regularSkusCount,
        optimalSkusCount,
        batchesThisMonthCount,
      },
      stocks: filteredStocks,
    };
  }
}
