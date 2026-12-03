import { refreshAccessToken } from '../auth/session';

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  token?: string;
  defaultErrorMessage?: string;
}

export async function apiRequest<T = any>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    method = 'GET',
    body,
    token,
    defaultErrorMessage = 'Error en la comunicación con el servidor.',
  } = options;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const resolvedToken =
    token || (typeof window !== 'undefined' ? localStorage.getItem('access_token') || '' : '');

  const buildHeaders = (bearer?: string): Record<string, string> => {
    const hdrs: Record<string, string> = {};
    if (!isFormData && body !== undefined) {
      hdrs['Content-Type'] = 'application/json';
    }
    if (bearer) {
      hdrs['Authorization'] = `Bearer ${bearer}`;
    }
    return hdrs;
  };

  const executeFetch = (bearer?: string) =>
    fetch(`${API_BASE}${path}`, {
      method,
      headers: buildHeaders(bearer),
      credentials: 'include',
      cache: 'no-store',
      body: isFormData
        ? (body as FormData)
        : body !== undefined
          ? JSON.stringify(body)
          : undefined,
    });

  let res = await executeFetch(resolvedToken);

  // Si el accessToken venció (401), intentamos rotarlo automáticamente con la cookie refreshToken
  if (res.status === 401 && path !== '/auth/login' && path !== '/auth/refresh') {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await executeFetch(newToken);
    }
  }

  let data: Record<string, unknown> | null = null;
  try {
    data = (await res.json()) as Record<string, unknown> | null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const rawMsg = data?.message;
    const formattedMsg = Array.isArray(rawMsg)
      ? rawMsg.map(String).join(', ')
      : typeof rawMsg === 'string' && rawMsg
        ? rawMsg
        : defaultErrorMessage;
    throw new ApiError(formattedMsg, res.status);
  }

  return data as T;
}
