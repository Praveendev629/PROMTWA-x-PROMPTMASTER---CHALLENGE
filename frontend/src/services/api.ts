import type { ApiEnvelope } from '../types/api';

export const TOKEN_KEY = 'lexforge_token';
const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
export const API_BASE = RAW_API_BASE.replace(/\/+$/, '').replace(/\/api$/, '');

export function resolveUrl(path: string): string {
  if (path.startsWith('http')) return path;
  return `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = 'INTERNAL', status = 0) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

function redirectToLogin(): void {
  if (typeof window === 'undefined') return;
  const path = window.location.pathname;
  if (path === '/login' || path === '/register') return;
  clearToken();
  window.location.href = '/login';
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  isForm = false,
): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let payload: BodyInit | undefined;
  if (isForm) {
    payload = body as FormData;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(resolveUrl(path), { method, headers, body: payload });
  } catch {
    throw new ApiError(`Network error — backend unreachable at ${API_BASE || '/api'}`, 'NETWORK');
  }

  if (res.status === 401) {
    redirectToLogin();
    throw new ApiError('Session expired. Please sign in again.', 'UNAUTHENTICATED', 401);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    if (res.ok) {
      return (await res.blob()) as unknown as T;
    }
    if (res.status === 404) {
      const target = API_BASE || 'the current origin (VITE_API_BASE_URL is not configured)';
      throw new ApiError(
        `API endpoint not found at ${target} (HTTP 404). Verify backend URL configuration.`,
        'NOT_FOUND',
        404,
      );
    }
    if (res.status === 502 || res.status === 503 || res.status === 504) {
      throw new ApiError(
        `Backend service is temporarily unavailable or starting up (HTTP ${res.status}). Please retry in a few seconds.`,
        'UNAVAILABLE',
        res.status,
      );
    }
    throw new ApiError(`Unexpected server response (HTTP ${res.status})`, 'INTERNAL', res.status);
  }

  let envelope: ApiEnvelope<T>;
  try {
    envelope = (await res.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiError('Malformed server response', 'INTERNAL', res.status);
  }

  if (!envelope.ok || envelope.data === undefined) {
    const code = envelope.error?.code || 'INTERNAL';
    const message = envelope.error?.message || `Request failed (HTTP ${res.status})`;
    throw new ApiError(message, code, res.status);
  }

  return envelope.data;
}

export function apiGet<T>(path: string): Promise<T> {
  return request<T>('GET', path);
}

export function apiPost<T>(path: string, body?: unknown): Promise<T> {
  return request<T>('POST', path, body ?? {});
}

export function apiDelete<T>(path: string): Promise<T> {
  return request<T>('DELETE', path);
}

export function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  return request<T>('POST', path, formData, true);
}

/** Downloads a protected file, handles auth + errors, triggers a browser download. */
export async function apiDownload(path: string, filename: string): Promise<void> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(resolveUrl(path), { headers });
  } catch {
    throw new ApiError('Network error — could not reach server', 'NETWORK');
  }

  if (res.status === 401) {
    redirectToLogin();
    throw new ApiError('Session expired. Please sign in again.', 'UNAUTHENTICATED', 401);
  }
  if (!res.ok) {
    throw new ApiError(`Download failed (HTTP ${res.status})`, 'INTERNAL', res.status);
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
