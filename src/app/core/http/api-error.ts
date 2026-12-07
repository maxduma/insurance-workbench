import { HttpErrorResponse } from '@angular/common/http';

/** Normalised API error carrying a user-facing message. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    override readonly cause?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function serverMessage(error: HttpErrorResponse): string | null {
  const body: unknown = error.error;
  if (body && typeof body === 'object' && 'message' in body && typeof body.message === 'string') {
    return body.message;
  }
  return null;
}

/** Maps HTTP failures to friendly copy shown in toasts and inline errors. */
export function toApiError(error: HttpErrorResponse): ApiError {
  const status = error.status;
  const fromServer = serverMessage(error);
  let message: string;
  if (status === 0) {
    message = "Can't reach the server. Check your connection and try again.";
  } else if (status === 400 || status === 422) {
    message = fromServer ?? 'Some of the data is invalid. Please review the form.';
  } else if (status === 401) {
    message = 'Your session has expired. Please sign in again.';
  } else if (status === 403) {
    message = "You don't have permission to do that.";
  } else if (status === 404) {
    message = "We couldn't find what you were looking for.";
  } else if (status === 409) {
    message = fromServer ?? 'This change conflicts with existing data.';
  } else if (status >= 500) {
    message = 'The service is temporarily unavailable. Please try again.';
  } else {
    message = fromServer ?? 'Something went wrong. Please try again.';
  }
  return new ApiError(message, status, error);
}
