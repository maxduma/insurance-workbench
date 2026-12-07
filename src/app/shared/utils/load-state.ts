import { Observable, OperatorFunction, catchError, map, of, scan, startWith } from 'rxjs';

/**
 * Discriminated union describing an async resource. `data` is kept while reloading
 * (see `keepPreviousData`) so tables don't flash empty between pages.
 */
export type LoadState<T> =
  | { status: 'loading'; data?: T; error?: undefined }
  | { status: 'success'; data: T; error?: undefined }
  | { status: 'error'; error: string; data?: T };

export const LOADING = { status: 'loading' } as const satisfies LoadState<never>;

export function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong. Please try again.';
}

/** Maps a one-shot request into loading → success | error states. */
export function toLoadState<T>(): OperatorFunction<T, LoadState<T>> {
  return (source: Observable<T>) =>
    source.pipe(
      map((data): LoadState<T> => ({ status: 'success', data })),
      startWith<LoadState<T>>(LOADING),
      catchError((error: unknown) =>
        of<LoadState<T>>({ status: 'error', error: errorMessage(error) }),
      ),
    );
}

/** Carries the last successful `data` into subsequent loading/error states. */
export function keepPreviousData<T>(): OperatorFunction<LoadState<T>, LoadState<T>> {
  return scan((previous: LoadState<T>, next: LoadState<T>): LoadState<T> =>
    next.status === 'success' ? next : { ...next, data: next.data ?? previous.data },
  );
}
