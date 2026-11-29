/**
 * Centralized API client for RoadGuard India
 * When deployed on Vercel with multiple services or running with Vite proxy / vercel dev,
 * calls to '/api/v1/...' automatically route to the backend service.
 * Includes network timeout handling and graceful fallback to offline/demo mock data.
 */

const API_BASE = '/api/v1';
const REQUEST_TIMEOUT_MS = 10000;

function createFetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  return fetch(url, {
    ...options,
    signal: controller.signal,
  }).finally(() => {
    clearTimeout(timeoutId);
  });
}

export const apiClient = {
  async get<T>(endpoint: string): Promise<T | null> {
    try {
      const res = await createFetchWithTimeout(`${API_BASE}${endpoint}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.warn(`[API Client] GET ${endpoint} timed out after ${REQUEST_TIMEOUT_MS}ms, falling back to Offline / Demo Mode.`);
      } else {
        console.warn(`[API Client] GET ${endpoint} failed, falling back to local storage and Offline / Demo Mode:`, err);
      }
      return null;
    }
  },

  async post<T>(endpoint: string, body: any): Promise<T | null> {
    try {
      const res = await createFetchWithTimeout(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.warn(`[API Client] POST ${endpoint} timed out after ${REQUEST_TIMEOUT_MS}ms (Offline / Demo Mode active).`);
      } else {
        console.warn(`[API Client] POST ${endpoint} failed (Offline / Demo Mode active):`, err);
      }
      return null;
    }
  },

  async patch<T>(endpoint: string, body: any): Promise<T | null> {
    try {
      const res = await createFetchWithTimeout(`${API_BASE}${endpoint}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.warn(`[API Client] PATCH ${endpoint} timed out after ${REQUEST_TIMEOUT_MS}ms (Offline / Demo Mode active).`);
      } else {
        console.warn(`[API Client] PATCH ${endpoint} failed (Offline / Demo Mode active):`, err);
      }
      return null;
    }
  },
};
