import { HttpParams } from '@angular/common/http';
import { ParamMap, Params } from '@angular/router';
import { ACCOUNT_STATUSES, APPETITES, AccountStatus, Appetite } from '../../../core/models/account';

export const ACCOUNT_SORT_FIELDS = [
  'name',
  'line',
  'broker',
  'renewalDate',
  'premium',
  'ratedPremium',
  'lossRatio',
  'appetite',
  'status',
  'triage',
  'winnability',
] as const;
export type AccountSortField = (typeof ACCOUNT_SORT_FIELDS)[number];

export const ACCOUNT_GROUP_FIELDS = ['status', 'appetite', 'broker', 'line'] as const;
export type AccountGroupField = (typeof ACCOUNT_GROUP_FIELDS)[number];

export type SortOrder = 'asc' | 'desc';
export const PAGE_SIZES = [5, 10, 20] as const;

export interface AccountsQuery {
  q: string;
  status: AccountStatus[];
  appetite: Appetite[];
  sort: AccountSortField | null;
  order: SortOrder;
  page: number;
  size: number;
  group: AccountGroupField | null;
}

export const DEFAULT_ACCOUNTS_QUERY: AccountsQuery = {
  q: '',
  status: [],
  appetite: [],
  sort: null,
  order: 'asc',
  page: 1,
  size: PAGE_SIZES[0],
  group: null,
};

/** Query-param keys owned by the accounts table (other widgets may add their own). */
export const ACCOUNTS_QUERY_KEYS = [
  'q',
  'status',
  'appetite',
  'sort',
  'order',
  'page',
  'size',
  'group',
] as const;

function oneOf<T extends string>(value: string | null, allowed: readonly T[]): T | null {
  return value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

function listOf<T extends string>(values: string[], allowed: readonly T[]): T[] {
  const picked = values
    .flatMap((value) => value.split(','))
    .map((value) => value.trim())
    .filter((value): value is T => (allowed as readonly string[]).includes(value));
  return [...new Set(picked)];
}

function positiveInt(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/** Parses (and sanitises) URL query params; unknown or invalid values fall back to defaults. */
export function parseAccountsQuery(params: ParamMap): AccountsQuery {
  const size = positiveInt(params.get('size'), DEFAULT_ACCOUNTS_QUERY.size);
  return {
    q: (params.get('q') ?? '').trim(),
    status: listOf(params.getAll('status'), ACCOUNT_STATUSES),
    appetite: listOf(params.getAll('appetite'), APPETITES),
    sort: oneOf(params.get('sort'), ACCOUNT_SORT_FIELDS),
    order: oneOf(params.get('order'), ['asc', 'desc'] as const) ?? 'asc',
    page: positiveInt(params.get('page'), 1),
    size: (PAGE_SIZES as readonly number[]).includes(size) ? size : DEFAULT_ACCOUNTS_QUERY.size,
    group: oneOf(params.get('group'), ACCOUNT_GROUP_FIELDS),
  };
}

/**
 * Serialises the query for the URL. Defaults become `null` so that, with
 * `queryParamsHandling: 'merge'`, they are removed and URLs stay short.
 */
export function serializeAccountsQuery(query: AccountsQuery): Params {
  return {
    q: query.q || null,
    status: query.status.length ? query.status.join(',') : null,
    appetite: query.appetite.length ? query.appetite.join(',') : null,
    sort: query.sort,
    order: query.sort && query.order === 'desc' ? 'desc' : null,
    page: query.page > 1 ? query.page : null,
    size: query.size !== DEFAULT_ACCOUNTS_QUERY.size ? query.size : null,
    group: query.group,
  };
}

/**
 * Maps the UI query onto json-server's filter/sort/pagination params.
 * @param owner limits the list to one owner's book (the dashboard's "My accounts").
 */
export function toAccountsHttpParams(query: AccountsQuery, owner?: string | null): HttpParams {
  let params = new HttpParams().set('_page', query.page).set('_limit', query.size);
  if (owner) params = params.set('owner', owner);
  if (query.q) params = params.set('q', query.q);
  for (const status of query.status) params = params.append('status', status);
  for (const appetite of query.appetite) params = params.append('appetite', appetite);

  // Grouping sorts by the group field first so groups are contiguous on every page.
  const fields: string[] = [];
  const orders: SortOrder[] = [];
  if (query.group) {
    fields.push(query.group);
    orders.push('asc');
  }
  if (query.sort && query.sort !== query.group) {
    fields.push(query.sort);
    orders.push(query.order);
  }
  if (fields.length) params = params.set('_sort', fields.join(',')).set('_order', orders.join(','));
  return params;
}

export function accountsQueryEqual(a: AccountsQuery, b: AccountsQuery): boolean {
  return (
    a.q === b.q &&
    a.sort === b.sort &&
    a.order === b.order &&
    a.page === b.page &&
    a.size === b.size &&
    a.group === b.group &&
    a.status.join() === b.status.join() &&
    a.appetite.join() === b.appetite.join()
  );
}
