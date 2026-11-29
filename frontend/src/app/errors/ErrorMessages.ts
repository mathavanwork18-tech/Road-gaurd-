/**
 * RoadGuard India — User-Friendly Error Messages
 * Translates technical error conditions into helpful, actionable citizen guidance.
 */

import { ErrorCode, ErrorCodes } from './ErrorCodes';

export interface UserFacingErrorInfo {
  title: string;
  message: string;
  actionText?: string;
  retryable: boolean;
}

export const ERROR_MESSAGES: Record<ErrorCode, UserFacingErrorInfo> = {
  // HTTP 4xx Client Errors
  [ErrorCodes.BAD_REQUEST_400]: {
    title: 'Invalid Request',
    message: 'Some submitted information is incomplete or invalid. Please check your input and try again.',
    actionText: 'Review Input',
    retryable: false,
  },
  [ErrorCodes.UNAUTHORIZED_401]: {
    title: 'Session Notice',
    message: 'Your authorization has expired or is invalid. Public road hazard reporting remains available without logging in.',
    actionText: 'Continue Public',
    retryable: true,
  },
  [ErrorCodes.FORBIDDEN_403]: {
    title: 'Access Restricted',
    message: "You don't have permission to perform this administrative action.",
    actionText: 'Return to Safety Map',
    retryable: false,
  },
  [ErrorCodes.NOT_FOUND_404]: {
    title: 'Resource Not Found',
    message: 'The requested report, road defect record, or route could not be found.',
    actionText: 'Go to Dashboard',
    retryable: false,
  },
  [ErrorCodes.METHOD_NOT_ALLOWED_405]: {
    title: 'Action Not Allowed',
    message: 'This operation is not permitted on the requested resource.',
    actionText: 'Dismiss',
    retryable: false,
  },
  [ErrorCodes.REQUEST_TIMEOUT_408]: {
    title: 'Request Timed Out',
    message: 'The request took too long to complete. Please check your connection and try again.',
    actionText: 'Retry Now',
    retryable: true,
  },
  [ErrorCodes.CONFLICT_409]: {
    title: 'Report Already Exists',
    message: 'An identical road problem has already been logged near this location. Your report has been preserved.',
    actionText: 'View Existing Report',
    retryable: false,
  },
  [ErrorCodes.PAYLOAD_TOO_LARGE_413]: {
    title: 'File Too Large',
    message: 'The selected photo exceeds the 10 MB size limit. Please upload a compressed or smaller image.',
    actionText: 'Choose Another File',
    retryable: false,
  },
  [ErrorCodes.UNSUPPORTED_MEDIA_415]: {
    title: 'Unsupported File Format',
    message: 'Please upload evidence in a supported image format (JPEG, PNG, WebP).',
    actionText: 'Select Image',
    retryable: false,
  },
  [ErrorCodes.VALIDATION_ERROR_422]: {
    title: 'Check Form Details',
    message: 'Some required fields need correction. Please verify the category, location, and description.',
    actionText: 'Fix Details',
    retryable: false,
  },
  [ErrorCodes.RATE_LIMIT_429]: {
    title: 'Rate Limit Reached',
    message: 'Too many requests were sent in a short period. Please pause for a moment before retrying.',
    actionText: 'Wait & Retry',
    retryable: true,
  },

  // HTTP 5xx Server Errors
  [ErrorCodes.INTERNAL_SERVER_ERROR_500]: {
    title: 'Temporary Server Problem',
    message: 'Something went wrong on our side. Your entered data has been kept safe in your offline draft.',
    actionText: 'Retry Submission',
    retryable: true,
  },
  [ErrorCodes.BAD_GATEWAY_502]: {
    title: 'Service Reconnecting',
    message: 'The road safety network gateway is temporarily busy. Please wait a moment and try again.',
    actionText: 'Retry',
    retryable: true,
  },
  [ErrorCodes.SERVICE_UNAVAILABLE_503]: {
    title: 'Service Unavailable',
    message: 'RoadGuard services are undergoing scheduled maintenance. Public local reporting is operating in offline mode.',
    actionText: 'Retry Connection',
    retryable: true,
  },
  [ErrorCodes.GATEWAY_TIMEOUT_504]: {
    title: 'Gateway Timeout',
    message: 'The network response took longer than expected. If you submitted a report, it will automatically sync once connected.',
    actionText: 'Retry Sync',
    retryable: true,
  },

  // Network & Environment
  [ErrorCodes.NETWORK_OFFLINE]: {
    title: 'You Are Offline',
    message: 'Internet connection is unavailable. RoadGuard is operating in local offline mode and will sync automatically when back online.',
    actionText: 'Check Network',
    retryable: true,
  },
  [ErrorCodes.NETWORK_FAILURE]: {
    title: 'Network Communication Failed',
    message: 'Could not communicate with the RoadGuard server. Your local draft has been safely saved.',
    actionText: 'Try Again',
    retryable: true,
  },
  [ErrorCodes.NETWORK_TIMEOUT]: {
    title: 'Connection Timed Out',
    message: 'The network did not respond within 10 seconds. Please check your mobile data or Wi-Fi signal.',
    actionText: 'Retry',
    retryable: true,
  },

  // Client Runtime
  [ErrorCodes.REACT_RENDER_CRASH]: {
    title: 'Display Error',
    message: 'An unexpected visual rendering glitch occurred on this screen. You can safely reload the page.',
    actionText: 'Reload Screen',
    retryable: true,
  },
  [ErrorCodes.INVALID_DATA_FORMAT]: {
    title: 'Unexpected Data Format',
    message: 'The received information could not be processed. Cached local data is being displayed.',
    actionText: 'Refresh Data',
    retryable: true,
  },
  [ErrorCodes.STORAGE_UNAVAILABLE]: {
    title: 'Storage Restricted',
    message: 'Local browser storage is unavailable or private browsing quota was reached.',
    actionText: 'Continue in Memory',
    retryable: false,
  },
  [ErrorCodes.GEOLOCATION_DENIED]: {
    title: 'Location Permission Denied',
    message: 'GPS access was not granted. You can still select road locations manually on the interactive map.',
    actionText: 'Select on Map',
    retryable: false,
  },
  [ErrorCodes.UNKNOWN_ERROR]: {
    title: 'Something Unexpected Happened',
    message: 'An unanticipated issue occurred. Your data is safe. Please refresh or try again shortly.',
    actionText: 'Try Again',
    retryable: true,
  },
};

export function getUserFacingErrorInfo(code: ErrorCode): UserFacingErrorInfo {
  return ERROR_MESSAGES[code] || ERROR_MESSAGES[ErrorCodes.UNKNOWN_ERROR];
}
