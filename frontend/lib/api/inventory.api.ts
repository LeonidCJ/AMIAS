import { apiRequest } from './http-client';
import type {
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
};
