import { HttpContextToken, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, retry, throwError, timer } from 'rxjs';
import { ToastService } from '../notifications/toast-service';
import { toApiError } from './api-error';

/** Opt out of the global error toast (the caller renders the error itself). */
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

const RETRYABLE = new Set([0, 502, 503, 504]);

/**
 * Centralised error handling:
 *  - retries idempotent GETs once on transient failures;
 *  - maps HttpErrorResponse → ApiError with a friendly message;
 *  - shows a toast unless the request opted out via SKIP_ERROR_TOAST.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toasts = inject(ToastService);
  return next(req).pipe(
    retry({
      count: req.method === 'GET' ? 1 : 0,
      delay: (error: unknown) =>
        error instanceof HttpErrorResponse && RETRYABLE.has(error.status)
          ? timer(400)
          : throwError(() => error),
    }),
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) return throwError(() => error);
      const apiError = toApiError(error);
      if (!req.context.get(SKIP_ERROR_TOAST)) toasts.error(apiError.message);
      return throwError(() => apiError);
    }),
  );
};
