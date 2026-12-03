import { apiRequest } from './http-client';
import type {
  ConcertEventDto,
  ConcertEventType,
  ProductDto,
  TextileColorDto,
  TextileCutDto,
  TextileSizeDto,
} from '../types/domain.types';

export type { ConcertEventType };

export interface CreateConcertEventPayload {
  name: string;
  eventType?: ConcertEventType;
  venue?: string | null;
  eventDate?: string | null;
  capacity?: number | null;
  rate: number;
}

export type UpdateConcertEventPayload = Partial<CreateConcertEventPayload>;

export interface DeliveryShowcaseItem {
  id: string;
  imageUrl: string;
  caption?: string | null;
  location?: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDeliveryShowcasePayload {
  imageUrl: string;
  caption?: string;
  location?: string;
  isActive?: boolean;
}

export interface ProductColorVariantPayload {
  colorId: string;
  imageUrl?: string | null;
  galleryImages?: string[];
}

export interface CreateProductPayload {
  name: string;
  description: string;
  basePrice: number;
  discountPercent?: number;
  concertEventId?: string;
  cutId?: string;
  cutIds?: string[];
  colorId?: string;
  colorVariants?: ProductColorVariantPayload[];
  sizeIds: string[];
  imageUrl?: string;
  galleryImages?: string[];
}

export const catalogApi = {
  getConcertEvents() {
    return apiRequest<ConcertEventDto[]>('/concert-events', {
      defaultErrorMessage: 'Error al obtener la cartelera de conciertos.',
    });
  },

  createConcertEvent(payload: CreateConcertEventPayload, token: string) {
    return apiRequest('/concert-events', {
      method: 'POST',
      body: payload,
      token,
      defaultErrorMessage: 'Error al registrar el evento.',
    });
  },

  updateConcertEvent(
    eventId: string,
    payload: UpdateConcertEventPayload,
    token: string,
  ) {
    return apiRequest(`/concert-events/${eventId}`, {
      method: 'PATCH',
      body: payload,
      token,
      defaultErrorMessage: 'Error al actualizar el evento.',
    });
  },

  getDeliveryShowcase() {
    return apiRequest<DeliveryShowcaseItem[]>('/deliveries/showcase', {
      defaultErrorMessage: 'Error al obtener la galería de entregas.',
    });
  },

  getAdminDeliveryShowcase(token: string) {
    return apiRequest<DeliveryShowcaseItem[]>('/deliveries/showcase/admin', {
      token,
      defaultErrorMessage: 'Error al obtener entregas en administración.',
    });
  },

  createDeliveryShowcase(
    payload: CreateDeliveryShowcasePayload,
    token: string,
  ) {
    return apiRequest<DeliveryShowcaseItem>('/deliveries/showcase', {
      method: 'POST',
      body: payload,
      token,
      defaultErrorMessage: 'Error al publicar foto de entrega.',
    });
  },

  updateDeliveryShowcase(
    id: string,
    payload: Partial<CreateDeliveryShowcasePayload> & { sortOrder?: number },
    token: string,
  ) {
    return apiRequest<DeliveryShowcaseItem>(`/deliveries/showcase/${id}`, {
      method: 'PATCH',
      body: payload,
      token,
      defaultErrorMessage: 'Error al actualizar la entrega.',
    });
  },

  deleteDeliveryShowcase(id: string, token: string) {
    return apiRequest(`/deliveries/showcase/${id}`, {
      method: 'DELETE',
      token,
      defaultErrorMessage: 'Error al eliminar la foto de entrega.',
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
    return apiRequest<ProductDto[]>('/products', {
      defaultErrorMessage: 'Error al obtener el catálogo de prendas.',
    });
  },

  getProductById(productId: string) {
    return apiRequest<ProductDto>(`/products/${encodeURIComponent(productId)}`, {
      defaultErrorMessage: 'Error al obtener la ficha de la prenda.',
    });
  },

  getBestSellers(limit = 3) {
    return apiRequest<ProductDto[]>(`/products/best-sellers?limit=${limit}`, {
      defaultErrorMessage: 'Error al obtener los productos más vendidos.',
    });
  },

  createProduct(payload: CreateProductPayload, token: string) {
    return apiRequest<{ product?: ProductDto; message?: string }>('/products', {
      method: 'POST',
      body: payload,
      token,
      defaultErrorMessage: 'Error al publicar la prenda en el catálogo.',
    });
  },

  updateProduct(productId: string, payload: Partial<CreateProductPayload>, token: string) {
    return apiRequest<{ product?: ProductDto; message?: string }>(`/products/${encodeURIComponent(productId)}`, {
      method: 'PATCH',
      body: payload,
      token,
      defaultErrorMessage: 'Error al actualizar la prenda del catálogo.',
    });
  },

  deleteProduct(productId: string, token: string) {
    return apiRequest<{ mode?: 'deleted' | 'archived'; message?: string }>(`/products/${productId}`, {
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
    return apiRequest<{ message: string; product: ProductDto }>(`/products/${productId}/discount`, {
      method: 'PATCH',
      body,
      token,
      defaultErrorMessage: 'Error al actualizar el descuento de la prenda.',
    });
  },

  getMasterData() {
    return apiRequest<{
      colors: TextileColorDto[];
      cuts: TextileCutDto[];
      sizes: TextileSizeDto[];
    }>('/master-data', {
      defaultErrorMessage: 'Error al cargar parámetros textiles maestros.',
    });
  },
};
