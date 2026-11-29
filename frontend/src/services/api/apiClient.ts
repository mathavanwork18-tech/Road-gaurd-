/**
 * Centralized High-Reliability API Client for RoadGuard India
 * Features:
 * - Full HTTP status code handling (400, 401, 403, 404, 405, 408, 409, 413, 415, 422, 429, 500, 502, 503, 504)
 * - 10-second timeout abort controllers
 * - Jittered exponential backoff for transient server/network failures (502, 503, 504, 408)
 * - Safe response parser: handles empty bodies (204), HTML gateway pages, and malformed JSON
 * - Standardized ApiResponse<T> with AppError normalization
 * - Automatic X-Idempotency-Key transmission on mutation requests
 * - Zero secret or internal credential exposure
 */

import { AppError, FieldError } from '../../app/errors/AppError';
import { ErrorLogger } from '../../app/errors/ErrorLogger';

export interface ApiResponse<T> {
  data: T | null;
  error: AppError | null;
  ok: boolean;
  status: number;
}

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

async function safeParseResponseBody(res: Response): Promise<{ parsed: any; rawText: string }> {
  let rawText = '';
  try {
    rawText = await res.text();
  } catch {
    return { parsed: null, rawText: '' };
  }

  if (!rawText || rawText.trim().length === 0) {
    return { parsed: null, rawText: '' };
  }

  try {
    const parsed = JSON.parse(rawText);
    return { parsed, rawText };
  } catch {
    // Non-JSON response (e.g. HTML 502 Gateway page)
    return { parsed: null, rawText };
  }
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

    // Retry transient 502/503/504 and 408 responses with backoff
    if ([408, 502, 503, 504].includes(res.status) && retriesLeft > 0) {
      const delay = calculateJitteredDelay(MAX_RETRIES - retriesLeft);
      ErrorLogger.log(
        new AppError({
          code: `TRANSIENT_HTTP_${res.status}` as any,
          status: res.status,
          technicalMessage: `Transient HTTP ${res.status} received. Retrying in ${Math.round(delay)}ms...`,
        }),
        { severity: 'warn' }
      );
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
      ErrorLogger.log(
        new AppError({
          code: 'NETWORK_RETRY_ATTEMPT' as any,
          technicalMessage: `Network drop detected. Retrying GET in ${Math.round(delay)}ms...`,
          cause: err,
        }),
        { severity: 'warn' }
      );
      await wait(delay);
      return fetchWithTimeoutAndRetry(url, options, retriesLeft - 1);
    }
    throw err;
  }
}

export const apiClient = {
  /**
   * Primary generalized request method returning standardized ApiResponse<T>
   */
  async request<T>(
    endpoint: string,
    options: RequestInit = {},
    idempotencyKey?: string
  ): Promise<ApiResponse<T>> {
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
    const headers: Record<string, string> = {
      Accept: 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (idempotencyKey) {
      headers['X-Idempotency-Key'] = idempotencyKey;
    }

    try {
      const res = await fetchWithTimeoutAndRetry(url, {
        ...options,
        headers,
      });

      const { parsed, rawText } = await safeParseResponseBody(res);

      if (!res.ok) {
        // Extract validation field errors if returned by server
        let fieldErrors: FieldError[] | undefined;
        let technicalMsg = `HTTP ${res.status}: ${res.statusText}`;

        if (parsed) {
          if (Array.isArray(parsed.errors)) {
            fieldErrors = parsed.errors;
          } else if (typeof parsed.detail === 'string') {
            technicalMsg = parsed.detail;
          } else if (Array.isArray(parsed.detail)) {
            fieldErrors = parsed.detail.map((d: any) => ({
              field: Array.isArray(d.loc) ? d.loc.join('.') : String(d.loc || 'unknown'),
              message: d.msg || 'Invalid field value',
            }));
          }
        }

        const requestId = res.headers.get('x-request-id') || undefined;
        const appError = AppError.fromHttpStatus(res.status, technicalMsg, requestId, fieldErrors);

        ErrorLogger.log(appError, { component: 'apiClient.request' });

        return {
          data: null,
          error: appError,
          ok: false,
          status: res.status,
        };
      }

      return {
        data: (parsed as T) || null,
        error: null,
        ok: true,
        status: res.status,
      };
    } catch (err: any) {
      // Offline / Demo Mode active fallback
      const appError = AppError.fromNetwork(err);
      ErrorLogger.log(appError, { component: 'apiClient.request' });

      return {
        data: null,
        error: appError,
        ok: false,
        status: 0,
      };
    }
  },

  async get<T>(endpoint: string, signal?: AbortSignal): Promise<T | null> {
    const res = await this.request<T>(endpoint, { method: 'GET', signal });
    return res.data;
  },

  async post<T>(endpoint: string, body: any, idempotencyKey?: string): Promise<T | null> {
    const res = await this.request<T>(
      endpoint,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
      idempotencyKey
    );
    return res.data;
  },

  async patch<T>(endpoint: string, body: any): Promise<T | null> {
    const res = await this.request<T>(endpoint, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return res.data;
  },

  async delete<T>(endpoint: string): Promise<T | null> {
    const res = await this.request<T>(endpoint, { method: 'DELETE' });
    return res.data;
  },
};
