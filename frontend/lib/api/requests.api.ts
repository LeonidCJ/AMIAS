import { apiRequest } from './http-client';

export type RequestCategory = 'MODEL' | 'COLOR' | 'CONCERT';
export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface ProductRequestPayload {
  category: RequestCategory;
  requestedTitle: string;
  details?: string;
  preferredHex?: string;
  website?: string;
}

export interface ProductRequestItem {
  id: string;
  userId: string | null;
  category: RequestCategory;
  requestedTitle: string;
  details: string | null;
  preferredHex: string | null;
  requesterName: string | null;
  requesterEmail: string | null;
  status: RequestStatus;
  adminNote: string | null;
  similarCount: number;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    customerName: string | null;
    email: string;
    alias: string | null;
  } | null;
}

export async function createProductRequest(
  payload: ProductRequestPayload,
  token?: string,
): Promise<{ message: string; request: ProductRequestItem }> {
  return apiRequest('/product-requests', {
    method: 'POST',
    body: payload,
    ...(token ? { token } : {}),
  });
}

export async function fetchAdminProductRequests(
  token: string,
): Promise<{ pendingCount: number; requests: ProductRequestItem[] }> {
  return apiRequest('/product-requests', { token });
}

export async function reviewProductRequest(
  id: string,
  payload: { status: 'APPROVED' | 'REJECTED'; adminNote?: string },
  token: string,
): Promise<{ message: string; request: ProductRequestItem }> {
  return apiRequest(`/product-requests/${encodeURIComponent(id)}/review`, {
    method: 'PATCH',
    body: payload,
    token,
  });
}

export async function deleteProductRequest(
  id: string,
  token: string,
): Promise<{ message: string }> {
  return apiRequest(`/product-requests/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}
