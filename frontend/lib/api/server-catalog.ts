import type { DeliveryShowcaseItem } from './catalog.api';
import type { ConcertEventDto, ProductDto } from '../types/domain.types';

function resolveServerApiBase(): string {
  return (
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'http://localhost:3000'
  ).replace(/\/$/, '');
}

async function fetchPublicJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${resolveServerApiBase()}${path}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchServerProducts(): Promise<ProductDto[] | null> {
  const data = await fetchPublicJson<ProductDto[]>('/products');
  return Array.isArray(data) ? data : null;
}

export async function fetchServerConcertEvents(): Promise<ConcertEventDto[] | null> {
  const data = await fetchPublicJson<ConcertEventDto[]>('/concert-events');
  return Array.isArray(data) ? data : null;
}

export async function fetchServerProductById(productId: string): Promise<ProductDto | null> {
  if (!productId) return null;
  return fetchPublicJson<ProductDto>(`/products/${encodeURIComponent(productId)}`);
}

export async function fetchServerDeliveriesShowcase(): Promise<DeliveryShowcaseItem[] | null> {
  const data = await fetchPublicJson<DeliveryShowcaseItem[]>('/deliveries/showcase');
  return Array.isArray(data) ? data : null;
}
