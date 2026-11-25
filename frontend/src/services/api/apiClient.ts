/**
 * Centralized API client for RoadGuard India
 * When deployed on Vercel with multiple services or running with Vite proxy / vercel dev,
 * calls to '/api/v1/...' automatically route to the backend service.
 */

const API_BASE = '/api/v1';

export const apiClient = {
  async get<T>(endpoint: string): Promise<T | null> {
    try {
      const res = await fetch(`${API_BASE}${endpoint}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn(`API GET ${endpoint} failed, falling back to local demo state:`, err);
      return null;
    }
  },

  async post<T>(endpoint: string, body: any): Promise<T | null> {
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn(`API POST ${endpoint} failed:`, err);
      return null;
    }
  },

  async patch<T>(endpoint: string, body: any): Promise<T | null> {
    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn(`API PATCH ${endpoint} failed:`, err);
      return null;
    }
  },
};
