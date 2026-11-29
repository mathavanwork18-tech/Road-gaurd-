/**
 * RoadGuard India — AppError Class
 * Standardized application error model with strict user sanitization,
 * HTTP status mapping, retry indicators, and field-level error bags.
 */

import { ErrorCode, ErrorCodes } from './ErrorCodes';
import { getUserFacingErrorInfo } from './ErrorMessages';

export interface FieldError {
  field: string;
  message: string;
}

export class AppError extends Error {
  public readonly isAppError = true;
  public readonly code: ErrorCode;
  public readonly status?: number;
  public readonly userTitle: string;
  public readonly userMessage: string;
  public readonly retryable: boolean;
  public readonly requestId?: string;
  public readonly fieldErrors?: FieldError[];
  public readonly timestamp: string;

  constructor(params: {
    code: ErrorCode;
    status?: number;
    technicalMessage?: string;
    userTitle?: string;
    userMessage?: string;
    retryable?: boolean;
    requestId?: string;
    fieldErrors?: FieldError[];
    cause?: unknown;
  }) {
    super(params.technicalMessage || params.code);
    this.name = 'AppError';
    this.code = params.code;
    this.status = params.status;
    this.requestId = params.requestId;
    this.fieldErrors = params.fieldErrors;
    this.timestamp = new Date().toISOString();

    const info = getUserFacingErrorInfo(this.code);
    this.userTitle = params.userTitle || info.title;
    this.userMessage = params.userMessage || info.message;
    this.retryable = params.retryable !== undefined ? params.retryable : info.retryable;

    // Attach cause if present without exposing secrets
    if (params.cause && typeof params.cause === 'object') {
      (this as any).cause = params.cause;
    }
  }

  /**
   * Constructs an AppError from an HTTP status code
   */
  public static fromHttpStatus(
    status: number,
    technicalMessage?: string,
    requestId?: string,
    fieldErrors?: FieldError[]
  ): AppError {
    let code: ErrorCode;

    switch (status) {
      case 400:
        code = ErrorCodes.BAD_REQUEST_400;
        break;
      case 401:
        code = ErrorCodes.UNAUTHORIZED_401;
        break;
      case 403:
        code = ErrorCodes.FORBIDDEN_403;
        break;
      case 404:
        code = ErrorCodes.NOT_FOUND_404;
        break;
      case 405:
        code = ErrorCodes.METHOD_NOT_ALLOWED_405;
        break;
      case 408:
        code = ErrorCodes.REQUEST_TIMEOUT_408;
        break;
      case 409:
        code = ErrorCodes.CONFLICT_409;
        break;
      case 413:
        code = ErrorCodes.PAYLOAD_TOO_LARGE_413;
        break;
      case 415:
        code = ErrorCodes.UNSUPPORTED_MEDIA_415;
        break;
      case 422:
        code = ErrorCodes.VALIDATION_ERROR_422;
        break;
      case 429:
        code = ErrorCodes.RATE_LIMIT_429;
        break;
      case 500:
        code = ErrorCodes.INTERNAL_SERVER_ERROR_500;
        break;
      case 502:
        code = ErrorCodes.BAD_GATEWAY_502;
        break;
      case 503:
        code = ErrorCodes.SERVICE_UNAVAILABLE_503;
        break;
      case 504:
        code = ErrorCodes.GATEWAY_TIMEOUT_504;
        break;
      default:
        code = status >= 500 ? ErrorCodes.INTERNAL_SERVER_ERROR_500 : ErrorCodes.UNKNOWN_ERROR;
    }

    return new AppError({
      code,
      status,
      technicalMessage: technicalMessage || `HTTP ${status}`,
      requestId,
      fieldErrors,
    });
  }

  /**
   * Constructs an AppError from a network / fetch error
   */
  public static fromNetwork(err: any): AppError {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return new AppError({
        code: ErrorCodes.NETWORK_OFFLINE,
        technicalMessage: 'Client is offline (navigator.onLine is false)',
        cause: err,
      });
    }

    if (err?.name === 'AbortError' || err?.message?.includes('timeout')) {
      return new AppError({
        code: ErrorCodes.NETWORK_TIMEOUT,
        technicalMessage: 'Network request timed out after 10s',
        cause: err,
      });
    }

    return new AppError({
      code: ErrorCodes.NETWORK_FAILURE,
      technicalMessage: err?.message || 'Network communication failure',
      cause: err,
    });
  }

  /**
   * Constructs an AppError from validation failures
   */
  public static fromValidation(fieldErrors: FieldError[], message?: string): AppError {
    return new AppError({
      code: ErrorCodes.VALIDATION_ERROR_422,
      status: 422,
      technicalMessage: message || 'Validation failed',
      fieldErrors,
    });
  }

  /**
   * Sanitizes any unknown caught error into an AppError
   */
  public static fromUnknown(err: unknown): AppError {
    if (err instanceof AppError) {
      return err;
    }

    if (err instanceof Error) {
      return new AppError({
        code: ErrorCodes.UNKNOWN_ERROR,
        technicalMessage: err.message,
        cause: err,
      });
    }

    return new AppError({
      code: ErrorCodes.UNKNOWN_ERROR,
      technicalMessage: String(err),
    });
  }
}
