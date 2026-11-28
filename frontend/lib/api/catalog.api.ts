import { apiRequest } from './http-client';

export interface CreateConcertEventPayload {
  name: string;
  venue: string;
  eventDate: string;
  capacity: number;
  rate: number;
}

export interface CreateProductPayload {
  name: string;
  description: string;
  basePrice: number;
  discountPercent?: number;
  concertEventId?: string;
  cutId: string;
  colorId?: string;
  sizeIds: string[];
  imageUrl?: string;
}

export const catalogApi = {
  getConcertEvents() {
    return apiRequest<any[]>('/concert-events', {
      defaultErrorMessage: 'Error al obtener la cartelera de conciertos.',
    });
  },

  createConcertEvent(payload: CreateConcertEventPayload, token: string) {
    return apiRequest('/concert-events', {
      method: 'POST',
      body: payload,
      token,
      defaultErrorMessage: 'Error al registrar el concierto.',
    });
  },

  deleteConcertEvent(eventId: string, token: string) {
    return apiRequest(`/concert-events/${eventId}`, {
      method: 'DELETE',
      token,
      defaultErrorMessage: 'Error al eliminar el concierto.',
    });
  },

  getProducts() {
    return apiRequest<any[]>('/products', {
      defaultErrorMessage: 'Error al obtener el catálogo de prendas.',
    });
  },

  getProductById(productId: string) {
    return apiRequest<any>(`/products/${encodeURIComponent(productId)}`, {
      defaultErrorMessage: 'Error al obtener la ficha de la prenda.',
    });
  },

  getBestSellers(limit = 3) {
    return apiRequest<any[]>(`/products/best-sellers?limit=${limit}`, {
      defaultErrorMessage: 'Error al obtener los productos más vendidos.',
    });
  },

  createProduct(payload: CreateProductPayload, token: string) {
    return apiRequest('/products', {
      method: 'POST',
      body: payload,
      token,
      defaultErrorMessage: 'Error al publicar la prenda en el catálogo.',
    });
  },

  updateProduct(productId: string, payload: Partial<CreateProductPayload>, token: string) {
    return apiRequest(`/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: payload,
      token,
      defaultErrorMessage: 'Error al actualizar la prenda del catálogo.',
    });
  },

  deleteProduct(productId: string, token: string) {
    return apiRequest(`/products/${productId}`, {
      method: 'DELETE',
      token,
      defaultErrorMessage: 'Error al quitar la prenda del catálogo.',
    });
  },

  updateProductDiscount(
    productId: string,
    input: number | { discountPercent?: number; promotionalPrice?: number | null },
    token: string,
  ) {
    const body = typeof input === 'number' ? { discountPercent: input, promotionalPrice: null } : input;
    return apiRequest<{ message: string; product: any }>(`/products/${productId}/discount`, {
      method: 'PATCH',
      body,
      token,
      defaultErrorMessage: 'Error al actualizar el descuento de la prenda.',
    });
  },

  getMasterData() {
    return apiRequest<{
      colors: any[];
      cuts: any[];
      sizes: any[];
    }>('/master-data', {
      defaultErrorMessage: 'Error al cargar parámetros textiles maestros.',
    });
  },
};
