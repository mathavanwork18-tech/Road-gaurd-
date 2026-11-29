/**
 * RoadGuard India — Centralized ErrorHandler
 * Dispatches logs, maps error states, and coordinates user-facing feedback.
 */

import { AppError } from './AppError';
import { ErrorLogger, ErrorSeverity } from './ErrorLogger';

export const ErrorHandler = {
  handle(error: unknown, context?: { component?: string; severity?: ErrorSeverity }): AppError {
    const appError = AppError.fromUnknown(error);
    ErrorLogger.log(appError, context);
    return appError;
  },

  getUserMessage(error: unknown): string {
    const appError = AppError.fromUnknown(error);
    return appError.userMessage;
  },

  isRetryable(error: unknown): boolean {
    const appError = AppError.fromUnknown(error);
    return appError.retryable;
  },
};
