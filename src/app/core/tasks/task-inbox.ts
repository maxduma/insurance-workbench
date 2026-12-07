import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, Subject, map, startWith, switchMap, tap, catchError, throwError } from 'rxjs';
import { WorkQueueApi } from '../data/work-queue-api';
import { WORK_QUEUES, WorkItem, WorkQueueId } from '../models/work-item';
import { LOADING, LoadState, keepPreviousData, toLoadState } from '../../shared/utils/load-state';

/**
 * The user's task inbox. This is the one deliberately app-wide store: both the
 * header greeting ("You have N open tasks") and the dashboard Work Queue read it,
 * so keeping a single source of truth avoids two copies drifting apart after an
 * optimistic update. Everything else lives in feature-scoped stores.
 */
@Injectable({ providedIn: 'root' })
export class TaskInbox {
  private readonly api = inject(WorkQueueApi);
  private readonly reload$ = new Subject<void>();
  private readonly state = signal<LoadState<WorkItem[]>>(LOADING);

  readonly status = computed(() => this.state().status);
  readonly error = computed(() => this.state().error ?? null);
  readonly items = computed(() => this.state().data ?? []);

  readonly countsByQueue = computed(() => {
    const counts = Object.fromEntries(WORK_QUEUES.map((q) => [q, 0])) as Record<
      WorkQueueId,
      number
    >;
    for (const item of this.items()) counts[item.queue]++;
    return counts;
  });

  /** Open = assigned to me and not completed yet. */
  readonly openCount = computed(
    () => this.items().filter((i) => i.queue === 'assigned' && i.status !== 'Completed').length,
  );

  constructor() {
    this.reload$
      .pipe(
        startWith(undefined),
        switchMap(() => this.api.list().pipe(toLoadState())),
        keepPreviousData(),
        takeUntilDestroyed(),
      )
      .subscribe((state) => this.state.set(state));
  }

  reload(): void {
    this.reload$.next();
  }

  /** Optimistically completes a task; rolls back if the API rejects it. */
  complete(id: number): Observable<void> {
    const previous = this.items().find((i) => i.id === id);
    if (!previous) return throwError(() => new Error(`Unknown task ${id}`));
    this.patchLocal(id, { status: 'Completed' });
    return this.api.updateStatus(id, 'Completed').pipe(
      tap((saved) => this.patchLocal(id, saved)),
      map(() => undefined),
      catchError((error: unknown) => {
        this.patchLocal(id, { status: previous.status });
        return throwError(() => error);
      }),
    );
  }

  private patchLocal(id: number, patch: Partial<WorkItem>): void {
    this.state.update((s) =>
      s.data ? { ...s, data: s.data.map((i) => (i.id === id ? { ...i, ...patch } : i)) } : s,
    );
  }
}
