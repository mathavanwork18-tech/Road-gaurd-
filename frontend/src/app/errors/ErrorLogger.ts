/**
 * RoadGuard India — ErrorLogger
 * Safe developer & monitoring logger.
 * Features:
 * - Redacts passwords, auth tokens, API keys, and sensitive inputs
 * - Debounces / deduplicates duplicate log entries within 5 seconds
 * - Categorizes errors (expected_validation, network_transient, unexpected_crash, security_denial)
 * - Safe for production environments without exposing credentials
 */

import { AppError } from './AppError';

export type ErrorSeverity = 'info' | 'warn' | 'error' | 'fatal';
export type ErrorCategory =
  | 'expected_validation'
  | 'network_transient'
  | 'unexpected_crash'
  | 'security_denial';

export interface LoggedErrorEntry {
  category: ErrorCategory;
  severity: ErrorSeverity;
  code: string;
  status?: number;
  message: string;
  route: string;
  component?: string;
  requestId?: string;
  timestamp: string;
  userAgent: string;
}

// In-memory rate limiting map (prevents log flooding)
const recentLogs = new Map<string, number>();
const DEDUPE_INTERVAL_MS = 5000;

function sanitizeString(input: string): string {
  if (!input) return '';
  return input
    .replace(/(bearer\s+)[a-zA-Z0-9_\-\.]+/gi, '$1[REDACTED_TOKEN]')
    .replace(/(key=)[a-zA-Z0-9_\-]+/gi, '$1[REDACTED_KEY]')
    .replace(/(password|secret|token)[\s:=]+([^\s,;]+)/gi, '$1=[REDACTED]');
}

export const ErrorLogger = {
  log(error: AppError | Error | unknown, context?: { component?: string; severity?: ErrorSeverity }) {
    const appErr = AppError.fromUnknown(error);
    const now = Date.now();
    const route = typeof window !== 'undefined' ? window.location.pathname : '/';
    const dedupeKey = `${appErr.code}:${route}:${appErr.status || 0}`;

    // Rate-limit identical errors
    const lastLogged = recentLogs.get(dedupeKey);
    if (lastLogged && now - lastLogged < DEDUPE_INTERVAL_MS) {
      return;
    }
    recentLogs.set(dedupeKey, now);

    // Determine category & severity
    let category: ErrorCategory = 'unexpected_crash';
    let severity: ErrorSeverity = context?.severity || 'error';

    if (appErr.code.includes('VALIDATION') || appErr.status === 422 || appErr.status === 400) {
      category = 'expected_validation';
      severity = 'warn';
    } else if (appErr.code.includes('NETWORK') || [408, 502, 503, 504].includes(appErr.status || 0)) {
      category = 'network_transient';
      severity = 'warn';
    } else if ([401, 403].includes(appErr.status || 0)) {
      category = 'security_denial';
      severity = 'warn';
    }

    const entry: LoggedErrorEntry = {
      category,
      severity,
      code: appErr.code,
      status: appErr.status,
      message: sanitizeString(appErr.message),
      route,
      component: context?.component,
      requestId: appErr.requestId,
      timestamp: appErr.timestamp,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'server',
    };

    // Output formatted safe log in developer console
    if (severity === 'fatal' || severity === 'error') {
      console.error(`[RoadGuard ErrorLogger] [${entry.category.toUpperCase()}] ${entry.code} at ${entry.route}:`, entry.message);
    } else {
      console.warn(`[RoadGuard ErrorLogger] [${entry.category.toUpperCase()}] ${entry.code} at ${entry.route}:`, entry.message);
    }

    // In a production environment with Sentry / DataDog / LogRocket, dispatch here securely
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('roadguard:error-logged', { detail: entry }));
    }
  },
};
