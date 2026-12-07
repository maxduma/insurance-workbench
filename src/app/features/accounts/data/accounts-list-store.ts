import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  Observable,
  Subject,
  catchError,
  combineLatest,
  filter,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { AccountsApi } from '../../../core/data/accounts-api';
import { ReferenceDataApi } from '../../../core/data/reference-data-api';
import { Account, AccountStatus, Appetite, Page } from '../../../core/models/account';
import {
  LOADING,
  LoadState,
  keepPreviousData,
  toLoadState,
} from '../../../shared/utils/load-state';
import {
  AccountGroupField,
  AccountSortField,
  AccountsQuery,
  accountsQueryEqual,
  parseAccountsQuery,
  serializeAccountsQuery,
  toAccountsHttpParams,
} from './accounts-query';

/** `mine` = the current user's book (dashboard), `all` = every account (/accounts). */
export type AccountsScope = 'mine' | 'all';

export type AccountRow =
  | { kind: 'group'; key: string; label: string; count: number }
  | { kind: 'account'; key: string; account: Account };

/**
 * UI state for one accounts table instance (provided by the component, so it is
 * created and destroyed with it). The query lives in a signal that is two-way
 * synced with the URL; data is fetched with switchMap, so only the latest query
 * wins when the user types or clicks quickly.
 */
@Injectable()
export class AccountsListStore {
  private readonly api = inject(AccountsApi);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly referenceData = inject(ReferenceDataApi);
  private readonly reload$ = new Subject<void>();

  /** Set by the owning table; nothing is requested until it is known. Not URL-synced. */
  readonly scope = signal<AccountsScope | null>(null);

  readonly query = signal<AccountsQuery>(parseAccountsQuery(this.route.snapshot.queryParamMap), {
    equal: accountsQueryEqual,
  });

  /** Owner filter: the signed-in user's name for `mine`, none for `all`. */
  private readonly owner$: Observable<string | null> = toObservable(this.scope).pipe(
    filter((scope): scope is AccountsScope => scope !== null),
    switchMap((scope) =>
      scope === 'all'
        ? of(null)
        : this.referenceData.currentUser$.pipe(
            map((user) => `${user.firstName} ${user.lastName}`),
            // Without a user the API is down anyway; the list request then shows the error state.
            catchError(() => of(null)),
          ),
    ),
  );

  private readonly state = toSignal(
    combineLatest([
      toObservable(this.query),
      this.owner$,
      this.reload$.pipe(startWith(undefined)),
    ]).pipe(
      switchMap(([query, owner]) =>
        this.api.list(toAccountsHttpParams(query, owner)).pipe(toLoadState()),
      ),
      keepPreviousData(),
    ),
    { initialValue: LOADING as LoadState<Page<Account>> },
  );

  readonly status = computed(() => this.state().status);
  readonly error = computed(() => this.state().error ?? null);
  readonly hasData = computed(() => this.state().data !== undefined);
  readonly accounts = computed(() => this.state().data?.items ?? []);
  readonly total = computed(() => this.state().data?.total ?? 0);
  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.total() / this.query().size)));
  readonly activeFilterCount = computed(
    () => this.query().status.length + this.query().appetite.length,
  );
  readonly isFiltered = computed(() => !!this.query().q || this.activeFilterCount() > 0);

  /** Flat row model with group headers inserted when grouping is active. */
  readonly rows = computed<AccountRow[]>(() => {
    const group = this.query().group;
    const accounts = this.accounts();
    if (!group)
      return accounts.map((account) => ({ kind: 'account', key: `a${account.id}`, account }));

    const rows: AccountRow[] = [];
    const counts = new Map<string, number>();
    for (const account of accounts)
      counts.set(String(account[group]), (counts.get(String(account[group])) ?? 0) + 1);
    let current: string | null = null;
    for (const account of accounts) {
      const value = String(account[group]);
      if (value !== current) {
        current = value;
        rows.push({ kind: 'group', key: `g${value}`, label: value, count: counts.get(value) ?? 0 });
      }
      rows.push({ kind: 'account', key: `a${account.id}`, account });
    }
    return rows;
  });

  constructor() {
    // URL → state: covers reloads, back/forward, header search and nav links.
    this.route.queryParamMap
      .pipe(map(parseAccountsQuery), takeUntilDestroyed())
      .subscribe((query) => this.query.set(query));

    // State → URL: the signal's custom equality prevents ping-pong between the two.
    effect(() => {
      const queryParams = serializeAccountsQuery(this.query());
      untracked(() => {
        void this.router.navigate([], {
          relativeTo: this.route,
          queryParams,
          queryParamsHandling: 'merge',
          replaceUrl: true,
        });
      });
    });

    // Clamp to the last page when filters shrink the result set.
    effect(() => {
      if (this.status() !== 'success') return;
      const pageCount = this.pageCount();
      if (untracked(this.query).page > pageCount) this.patch({ page: pageCount });
    });
  }

  setSearch(q: string): void {
    this.patch({ q: q.trim(), page: 1 });
  }

  toggleStatus(status: AccountStatus): void {
    this.patch({ status: toggle(this.query().status, status), page: 1 });
  }

  toggleAppetite(appetite: Appetite): void {
    this.patch({ appetite: toggle(this.query().appetite, appetite), page: 1 });
  }

  clearFilters(): void {
    this.patch({ q: '', status: [], appetite: [], page: 1 });
  }

  /** Header click: asc → desc → unsorted. */
  cycleSort(field: AccountSortField): void {
    const { sort, order } = this.query();
    if (sort !== field) this.patch({ sort: field, order: 'asc', page: 1 });
    else if (order === 'asc') this.patch({ order: 'desc', page: 1 });
    else this.patch({ sort: null, order: 'asc', page: 1 });
  }

  setSort(sort: AccountSortField | null, order: 'asc' | 'desc' = 'asc'): void {
    this.patch({ sort, order, page: 1 });
  }

  setGroup(group: AccountGroupField | null): void {
    this.patch({ group, page: 1 });
  }

  setPage(page: number): void {
    this.patch({ page: Math.min(Math.max(1, page), this.pageCount()) });
  }

  setSize(size: number): void {
    this.patch({ size, page: 1 });
  }

  reload(): void {
    this.reload$.next();
  }

  private patch(patch: Partial<AccountsQuery>): void {
    this.query.update((query) => ({ ...query, ...patch }));
  }
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}
