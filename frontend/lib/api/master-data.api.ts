import { apiRequest } from './http-client';

export interface MasterColorDto {
  id: string;
  name: string;
  hexCode: string;
  createdAt?: string;
}

export interface MasterCutDto {
  id: string;
  name: string;
  grammageGsm: number;
  basePrice: number;
  description?: string | null;
  createdAt?: string;
}

export interface MasterSizeDto {
  id: string;
  label: string;
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  heightRef?: string | null;
  createdAt?: string;
}

export interface MasterPrintZoneDto {
  id: string;
  code: string;
  label: string;
  dimensionsCm: string;
  side: 'front' | 'back';
  extraPrice: number;
  sortOrder: number;
  isActive: boolean;
}

export interface MasterDataBundle {
  colors: MasterColorDto[];
  cuts: MasterCutDto[];
  sizes: MasterSizeDto[];
  printZones: MasterPrintZoneDto[];
}

export interface ZoneRecalculationResult {
  cutBasePrice: number;
  zoneExtraPrice: number;
  grossUnitPrice: number;
  discountPercent: number;
  unitPrice: number;
  quantity: number;
  subtotalBeforeDiscount: number;
  totalPrice: number;
}

export const masterDataApi = {
  getPublicMasterData() {
    return apiRequest<MasterDataBundle>('/master-data', {
      defaultErrorMessage: 'Error al cargar parámetros textiles.',
    });
  },

  getAdminMasterData(token: string) {
    return apiRequest<MasterDataBundle>('/master-data/admin', {
      token,
      defaultErrorMessage: 'Error al cargar parámetros del taller.',
    });
  },

  recalculateZonePrice(payload: { cutId?: string; zoneId?: string; quantity?: number }) {
    return apiRequest<ZoneRecalculationResult>('/master-data/pricing/recalculate', {
      method: 'POST',
      body: payload,
      defaultErrorMessage: 'No se pudo recalcular la tarifa.',
    });
  },

  createColor(payload: { name: string; hexCode: string }, token: string) {
    return apiRequest('/master-data/colors', { method: 'POST', body: payload, token });
  },
  updateColor(id: string, payload: { name?: string; hexCode?: string }, token: string) {
    return apiRequest(`/master-data/colors/${id}`, { method: 'PATCH', body: payload, token });
  },
  deleteColor(id: string, token: string) {
    return apiRequest(`/master-data/colors/${id}`, { method: 'DELETE', token });
  },

  createCut(payload: { name: string; grammageGsm: number; basePrice?: number; description?: string }, token: string) {
    return apiRequest('/master-data/cuts', { method: 'POST', body: payload, token });
  },
  updateCut(id: string, payload: { name?: string; grammageGsm?: number; basePrice?: number; description?: string }, token: string) {
    return apiRequest(`/master-data/cuts/${id}`, { method: 'PATCH', body: payload, token });
  },
  deleteCut(id: string, token: string) {
    return apiRequest(`/master-data/cuts/${id}`, { method: 'DELETE', token });
  },

  createSize(payload: { label: string; chestCm: number; lengthCm: number; shoulderCm: number; heightRef?: string }, token: string) {
    return apiRequest('/master-data/sizes', { method: 'POST', body: payload, token });
  },
  updateSize(id: string, payload: { label?: string; chestCm?: number; lengthCm?: number; shoulderCm?: number; heightRef?: string }, token: string) {
    return apiRequest(`/master-data/sizes/${id}`, { method: 'PATCH', body: payload, token });
  },
  deleteSize(id: string, token: string) {
    return apiRequest(`/master-data/sizes/${id}`, { method: 'DELETE', token });
  },

  createPrintZone(payload: { code: string; label: string; dimensionsCm: string; side: 'front' | 'back'; extraPrice: number; sortOrder?: number; isActive?: boolean }, token: string) {
    return apiRequest('/master-data/print-zones', { method: 'POST', body: payload, token });
  },
  updatePrintZone(id: string, payload: { label?: string; dimensionsCm?: string; side?: 'front' | 'back'; extraPrice?: number; sortOrder?: number; isActive?: boolean }, token: string) {
    return apiRequest(`/master-data/print-zones/${id}`, { method: 'PATCH', body: payload, token });
  },
  deletePrintZone(id: string, token: string) {
    return apiRequest(`/master-data/print-zones/${id}`, { method: 'DELETE', token });
  },
};
