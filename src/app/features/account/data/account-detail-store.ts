import {
  DestroyRef,
  Injectable,
  Signal,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  Observable,
  catchError,
  combineLatest,
  filter,
  finalize,
  map,
  switchMap,
  tap,
  throwError,
} from 'rxjs';
import { Session } from '../../../core/auth/session';
import { AccountInsightsApi } from '../../../core/data/account-insights-api';
import { PoliciesApi } from '../../../core/data/policies-api';
import { ToastService } from '../../../core/notifications/toast-service';
import { Account } from '../../../core/models/account';
import { Message, Recommendation } from '../../../core/models/account-insights';
import { Policy, PolicyDraft } from '../../../core/models/policy';
import { LOADING, LoadState, toLoadState } from '../../../shared/utils/load-state';
import { percentChange } from '../../../shared/utils/scores';
import { exposureDistribution, policyTotals } from './policy-math';

/**
 * State for one Account screen. Provided by AccountPage, so every child component
 * shares it and it is destroyed when the user leaves the page.
 *
 * Each section loads independently (its own loading/error state) and re-fetches with
 * switchMap when the account id changes, so a fast switch between accounts never
 * renders stale data. Mutable collections use `linkedSignal`: they reset to server
 * data on every load but can be patched locally for optimistic updates.
 */
@Injectable()
export class AccountDetailStore {
  private readonly policiesApi = inject(PoliciesApi);
  private readonly insightsApi = inject(AccountInsightsApi);
  private readonly toasts = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly canEdit = inject(Session).canEdit;
  readonly account = signal<Account | null>(null);
  readonly accountId = computed(() => this.account()?.id ?? null);
  private readonly refreshTick = signal(0);

  // ---- Read-only sections ---------------------------------------------------
  readonly alerts = this.load((id) => this.insightsApi.alerts(id));
  readonly metrics = this.load((id) => this.insightsApi.metrics(id));
  readonly winnability = this.load((id) => this.insightsApi.winnability(id));

  // ---- Mutable collections (optimistic updates) ----------------------------
  private readonly policiesState = this.load((id) => this.policiesApi.listByAccount(id));
  readonly policiesStatus = computed(() => this.policiesState().status);
  readonly policiesError = computed(() => this.policiesState().error ?? null);
  readonly policies = linkedSignal<Policy[]>(() => this.policiesState().data ?? []);
  /** Ids of policies with an in-flight write (rendered as "saving"). */
  readonly savingPolicyIds = signal<ReadonlySet<number>>(new Set());

  private readonly recommendationsState = this.load((id) => this.insightsApi.recommendations(id));
  readonly recommendationsStatus = computed(() => this.recommendationsState().status);
  readonly recommendations = linkedSignal<Recommendation[]>(
    () => this.recommendationsState().data ?? [],
  );

  private readonly messagesState = this.load((id) => this.insightsApi.messages(id));
  readonly messagesStatus = computed(() => this.messagesState().status);
  readonly messagesError = computed(() => this.messagesState().error ?? null);
  readonly messages = linkedSignal<Message[]>(() => this.messagesState().data ?? []);
  /** Ids of messages with a reply in flight (kept visible by the Communication filters). */
  readonly sendingReplyIds = signal<ReadonlySet<number>>(new Set());

  // ---- Derived state ----------------------------------------------------------
  readonly policyTotals = computed(() => policyTotals(this.policies()));
  readonly exposure = computed(() => exposureDistribution(this.policies()));
  readonly premiumGrowth = computed(() => {
    const metrics = this.metrics().data;
    return metrics ? percentChange(metrics.premiumPrevYear, metrics.premiumCurrentYear) : null;
  });
  readonly openAlertsCount = computed(() => this.alerts().data?.length ?? 0);

  refresh(): void {
    this.refreshTick.update((tick) => tick + 1);
  }

  // ---- Policies -------------------------------------------------------------
  /** Adds or updates a policy optimistically; the returned stream errors after rollback. */
  savePolicy(draft: PolicyDraft, existing?: Policy): Observable<Policy> {
    return existing ? this.updatePolicy(existing, draft) : this.addPolicy(draft);
  }

  deletePolicy(policy: Policy): Observable<void> {
    const index = this.policies().findIndex((p) => p.id === policy.id);
    this.policies.update((list) => list.filter((p) => p.id !== policy.id));
    return this.policiesApi.remove(policy.id).pipe(
      map(() => undefined),
      catchError((error: unknown) => {
        this.policies.update((list) => {
          const next = [...list];
          next.splice(Math.min(index, next.length), 0, policy);
          return next;
        });
        return throwError(() => error);
      }),
    );
  }

  private addPolicy(draft: PolicyDraft): Observable<Policy> {
    const accountId = this.requireAccountId();
    const tempId = -Date.now();
    this.policies.update((list) => [...list, { ...draft, id: tempId, accountId }]);
    this.markSaving(tempId, true);
    return this.policiesApi.create(accountId, draft).pipe(
      tap((saved) => this.replacePolicy(tempId, saved)),
      catchError((error: unknown) => {
        this.policies.update((list) => list.filter((p) => p.id !== tempId));
        return throwError(() => error);
      }),
      finalize(() => this.markSaving(tempId, false)),
    );
  }

  private updatePolicy(existing: Policy, draft: PolicyDraft): Observable<Policy> {
    this.replacePolicy(existing.id, { ...existing, ...draft });
    this.markSaving(existing.id, true);
    return this.policiesApi.update(existing.id, draft).pipe(
      tap((saved) => this.replacePolicy(existing.id, saved)),
      catchError((error: unknown) => {
        this.replacePolicy(existing.id, existing);
        return throwError(() => error);
      }),
      finalize(() => this.markSaving(existing.id, false)),
    );
  }

  private replacePolicy(id: number, policy: Policy): void {
    this.policies.update((list) => list.map((p) => (p.id === id ? policy : p)));
  }

  private markSaving(id: number, saving: boolean): void {
    this.savingPolicyIds.update((ids) => {
      const next = new Set(ids);
      if (saving) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  // ---- Recommendations ------------------------------------------------------
  /** Fire-and-forget optimistic toggle; the store owns the subscription. */
  applyRecommendation(recommendation: Recommendation): void {
    this.patchRecommendation(recommendation.id, { applied: true });
    this.insightsApi
      .setRecommendationApplied(recommendation.id, true)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.toasts.success('Recommendation applied to the renewal strategy.'),
        error: () => this.patchRecommendation(recommendation.id, { applied: false }),
      });
  }

  private patchRecommendation(id: number, patch: Partial<Recommendation>): void {
    this.recommendations.update((list) =>
      list.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  // ---- Communication ---------------------------------------------------------
  reply(message: Message, body: string): Observable<void> {
    const previousStatus = message.status;
    this.patchMessage(message.id, { status: 'responded' });
    this.sendingReplyIds.update((ids) => new Set(ids).add(message.id));
    return this.insightsApi.reply(message.id, body).pipe(
      map(() => undefined),
      catchError((error: unknown) => {
        this.patchMessage(message.id, { status: previousStatus });
        return throwError(() => error);
      }),
      finalize(() =>
        this.sendingReplyIds.update((ids) => {
          const next = new Set(ids);
          next.delete(message.id);
          return next;
        }),
      ),
    );
  }

  private patchMessage(id: number, patch: Partial<Message>): void {
    this.messages.update((list) =>
      list.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  // ---- Helpers ----------------------------------------------------------------
  private requireAccountId(): number {
    const id = this.accountId();
    if (id === null) throw new Error('Account is not loaded yet.');
    return id;
  }

  private load<T>(fetch: (accountId: number) => Observable<T>): Signal<LoadState<T>> {
    return toSignal(
      combineLatest([toObservable(this.accountId), toObservable(this.refreshTick)]).pipe(
        filter((pair): pair is [number, number] => pair[0] !== null),
        switchMap(([id]) => fetch(id).pipe(toLoadState())),
      ),
      { initialValue: LOADING as LoadState<T> },
    );
  }
}
