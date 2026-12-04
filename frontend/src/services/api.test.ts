import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiGet, clearToken, getToken, setToken, TOKEN_KEY } from './api';

const store: Record<string, string> = {};
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store[k] ?? null,
  setItem: (k: string, v: string) => {
    store[k] = v;
  },
  removeItem: (k: string) => {
    delete store[k];
  },
});

beforeEach(() => {
  for (const k of Object.keys(store)) delete store[k];
});

describe('token storage', () => {
  it('stores, reads and clears the bearer token', () => {
    expect(getToken()).toBeNull();
    setToken('abc.def');
    expect(localStorage.getItem(TOKEN_KEY)).toBe('abc.def');
    expect(getToken()).toBe('abc.def');
    clearToken();
    expect(getToken()).toBeNull();
  });
});

describe('ApiError', () => {
  it('carries code and status', () => {
    const e = new ApiError('nope', 'FORBIDDEN', 403);
    expect(e.code).toBe('FORBIDDEN');
    expect(e.status).toBe(403);
    expect(e.message).toBe('nope');
  });
});

describe('apiGet envelope handling', () => {
  it('unwraps successful envelopes', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 200,
        headers: { get: () => 'application/json' },
        json: async () => ({ ok: true, data: { hello: 'world' } }),
      }),
    );
    await expect(apiGet<{ hello: string }>('/api/x')).resolves.toEqual({ hello: 'world' });
  });

  it('throws ApiError with server message when ok is false', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        status: 403,
        headers: { get: () => 'application/json' },
        json: async () => ({ ok: false, error: { code: 'FORBIDDEN', message: 'not yours' } }),
      }),
    );
    await expect(apiGet('/api/x')).rejects.toThrowError('not yours');
  });

  it('maps network failures to a friendly ApiError', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('offline')),
    );
    await expect(apiGet('/api/x')).rejects.toMatchObject({ code: 'NETWORK' });
  });
});
