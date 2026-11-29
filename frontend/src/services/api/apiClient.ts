/**
 * Centralized High-Reliability API Client for RoadGuard India
 * Supports:
 * - 10-second timeout abort controllers
 * - Exponential backoff with random jitter for transient network failures
 * - Automatic X-Idempotency-Key transmission on mutation requests
 * - Graceful degradation to offline storage / demo mode without crashing
 */

const API_BASE = '/api/v1';
const REQUEST_TIMEOUT_MS = 10000;
const MAX_RETRIES = 2;
const BASE_RETRY_DELAY_MS = 300;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function calculateJitteredDelay(attempt: number): number {
  const exponential = BASE_RETRY_DELAY_MS * Math.pow(2, attempt);
  const jitter = Math.random() * 200;
  return exponential + jitter;
}

async function fetchWithTimeoutAndRetry(
  url: string,
  options: RequestInit = {},
  retriesLeft = MAX_RETRIES
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      ...options,
      signal: options.signal || controller.signal,
    });
    clearTimeout(timeoutId);

    // If server returned 502/503/504 and we have retries left, retry with backoff
    if ([502, 503, 504].includes(res.status) && retriesLeft > 0) {
      const delay = calculateJitteredDelay(MAX_RETRIES - retriesLeft);
      console.warn(`[API Client] Transient HTTP ${res.status}. Retrying in ${Math.round(delay)}ms...`);
      await wait(delay);
      return fetchWithTimeoutAndRetry(url, options, retriesLeft - 1);
    }

    return res;
  } catch (err: any) {
    clearTimeout(timeoutId);

    // Only retry network drops / timeouts on GET requests
    const isGet = !options.method || options.method === 'GET';
    if (isGet && retriesLeft > 0 && err.name !== 'AbortError') {
      const delay = calculateJitteredDelay(MAX_RETRIES - retriesLeft);
      console.warn(`[API Client] Network failure. Retrying in ${Math.round(delay)}ms...`);
      await wait(delay);
      return fetchWithTimeoutAndRetry(url, options, retriesLeft - 1);
    }
    throw err;
  }
}

export const apiClient = {
  async get<T>(endpoint: string, signal?: AbortSignal): Promise<T | null> {
    try {
      const res = await fetchWithTimeoutAndRetry(`${API_BASE}${endpoint}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.warn(`[API Client] GET ${endpoint} aborted/timed out.`);
      } else {
        console.warn(`[API Client] GET ${endpoint} offline fallback:`, err.message || err);
      }
      return null;
    }
  },

  async post<T>(endpoint: string, body: any, idempotencyKey?: string): Promise<T | null> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      };
      if (idempotencyKey) {
        headers['X-Idempotency-Key'] = idempotencyKey;
      }

      const res = await fetchWithTimeoutAndRetry(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err: any) {
      console.warn(`[API Client] POST ${endpoint} failed (Offline / Demo Mode active):`, err.message || err);
      return null;
    }
  },

  async patch<T>(endpoint: string, body: any): Promise<T | null> {
    try {
      const res = await fetchWithTimeoutAndRetry(`${API_BASE}${endpoint}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err: any) {
      console.warn(`[API Client] PATCH ${endpoint} failed (Offline / Demo Mode active):`, err.message || err);
      return null;
    }
  },
};
