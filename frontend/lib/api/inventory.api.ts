import { apiRequest } from './http-client';
import {
  ConcertDeficitPredictionResponse,
  SalesSnapshotItem,
} from '../../features/inventory/types/batch.types';
import type {
  SalesDatasetExportDto,
  StockMonitorResponse,
  TextileColorDto,
  TextileCutDto,
  TextileSizeDto,
} from '../types/domain.types';

export interface StockFilterQuery {
  cutId?: string;
  colorId?: string;
  onlyCritical?: boolean;
}

export interface RegisterBatchInflowPayload {
  batchNumber: string;
  supplier: string;
  notes?: string;
  items: {
    cutId: string;
    colorId: string;
    sizeId: string;
    quantity: number;
    unitCost?: number;
  }[];
}

export interface ConcertDeficitQueryParams {
  cutId?: string;
  colorId?: string;
}

export const inventoryApi = {
  getStockMonitor(query: StockFilterQuery = {}, token?: string) {
    const params = new URLSearchParams();
    if (query.cutId) params.set('cutId', query.cutId);
    if (query.colorId) params.set('colorId', query.colorId);
    if (query.onlyCritical) params.set('isCritical', 'true');
    const qs = params.toString();

    return apiRequest<StockMonitorResponse>(`/inventory/stocks${qs ? `?${qs}` : ''}`, {
      ...(token ? { token } : {}),
      defaultErrorMessage: 'No se pudo obtener el monitor de inventario desde el servidor.',
    });
  },

  getParameterCuts() {
    return apiRequest<TextileCutDto[]>('/inventory/parameters/cuts', {
      defaultErrorMessage: 'No se pudieron cargar las siluetas/cortes.',
    });
  },

  getParameterColors() {
    return apiRequest<TextileColorDto[]>('/inventory/parameters/colors', {
      defaultErrorMessage: 'No se pudieron cargar los colores reactivos.',
    });
  },

  getOfficialSizes() {
    return apiRequest<TextileSizeDto[]>('/inventory/parameters/sizes', {
      defaultErrorMessage: 'No se pudieron cargar las tallas oficiales.',
    });
  },

  async getParameters() {
    try {
      const [cuts, colors, sizes] = await Promise.all([
        inventoryApi.getParameterCuts(),
        inventoryApi.getParameterColors(),
        inventoryApi.getOfficialSizes(),
      ]);
      return { cuts, colors, sizes };
    } catch {
      const master = await apiRequest<{
        cuts: TextileCutDto[];
        colors: TextileColorDto[];
        sizes: TextileSizeDto[];
      }>('/master-data', {
        defaultErrorMessage: 'No se pudieron cargar los parámetros textiles maestros.',
      });
      return {
        cuts: master.cuts || [],
        colors: master.colors || [],
        sizes: master.sizes || [],
      };
    }
  },

  registerBatchInflow(payload: RegisterBatchInflowPayload, token: string) {
    return apiRequest<{ message?: string; batchNumber?: string }>('/inventory/stocks/batch', {
      method: 'POST',
      body: payload,
      token,
      defaultErrorMessage: 'Error al registrar el lote de inventario.',
    });
  },

  getConcertDeficitPrediction(
    concertEventId: string,
    query: ConcertDeficitQueryParams,
    token?: string,
  ) {
    const params = new URLSearchParams();
    if (query.cutId) params.set('cutId', query.cutId);
    if (query.colorId) params.set('colorId', query.colorId);
    const qs = params.toString();

    return apiRequest<ConcertDeficitPredictionResponse>(
      `/inventory/predictions/concert/${encodeURIComponent(concertEventId)}/deficit${qs ? `?${qs}` : ''}`,
      {
        token,
        defaultErrorMessage:
          'No se pudo calcular la proyección heurística de demanda y déficit.',
      },
    );
  },

  freezeConcertSalesSnapshot(concertEventId: string, token: string) {
    return apiRequest<{
      message: string;
      alreadyFrozen: boolean;
      snapshot: SalesSnapshotItem;
    }>(`/inventory/analytics/snapshots/concert/${encodeURIComponent(concertEventId)}`, {
      method: 'POST',
      token,
      defaultErrorMessage: 'No se pudo congelar el snapshot inmutable de ventas.',
    });
  },

  listSalesSnapshots(token?: string) {
    return apiRequest<{
      totalSnapshots: number;
      heuristicBaselineConversionRate: number;
      empiricalSizeBaseline: { S: number; M: number; L: number; XL: number };
      snapshots: SalesSnapshotItem[];
    }>('/inventory/analytics/snapshots', {
      token,
      defaultErrorMessage: 'No se pudieron cargar los snapshots históricos de ventas.',
    });
  },

  exportSalesDataset(token?: string) {
    return apiRequest<SalesDatasetExportDto>('/inventory/analytics/dataset/export', {
      token,
      defaultErrorMessage: 'No se pudo exportar el dataset estructurado de ventas.',
    });
  },
};
