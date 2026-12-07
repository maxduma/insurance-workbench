import { convertToParamMap } from '@angular/router';
import {
  DEFAULT_ACCOUNTS_QUERY,
  parseAccountsQuery,
  serializeAccountsQuery,
  toAccountsHttpParams,
} from './accounts-query';

describe('accounts query <-> URL', () => {
  it('parses valid params from the URL', () => {
    const query = parseAccountsQuery(
      convertToParamMap({
        q: ' maritime ',
        status: 'Active,Under review',
        appetite: 'HIGH',
        sort: 'premium',
        order: 'desc',
        page: '2',
        size: '10',
        group: 'broker',
      }),
    );
    expect(query).toEqual({
      q: 'maritime',
      status: ['Active', 'Under review'],
      appetite: ['HIGH'],
      sort: 'premium',
      order: 'desc',
      page: 2,
      size: 10,
      group: 'broker',
    });
  });

  it('falls back to defaults for invalid or tampered values', () => {
    const query = parseAccountsQuery(
      convertToParamMap({
        status: 'Hacked,Active',
        sort: 'password',
        page: '-3',
        size: '1000',
        group: 'x',
      }),
    );
    expect(query).toEqual({ ...DEFAULT_ACCOUNTS_QUERY, status: ['Active'] });
  });

  it('round-trips through serialize/parse and drops defaults from the URL', () => {
    const query = { ...DEFAULT_ACCOUNTS_QUERY, q: 'acme', status: ['Pending' as const], page: 3 };
    const params = serializeAccountsQuery(query);
    expect(params).toMatchObject({
      q: 'acme',
      status: 'Pending',
      page: 3,
      size: null,
      sort: null,
      order: null,
    });
    const cleaned = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== null));
    expect(parseAccountsQuery(convertToParamMap(cleaned))).toEqual(query);
  });

  it('maps the query to json-server params, sorting by the group first', () => {
    const params = toAccountsHttpParams({
      ...DEFAULT_ACCOUNTS_QUERY,
      q: 'cargo',
      status: ['Active', 'Pending'],
      sort: 'premium',
      order: 'desc',
      group: 'status',
      page: 2,
    });
    expect(params.get('q')).toBe('cargo');
    expect(params.getAll('status')).toEqual(['Active', 'Pending']);
    expect(params.get('_sort')).toBe('status,premium');
    expect(params.get('_order')).toBe('asc,desc');
    expect(params.get('_page')).toBe('2');
    expect(params.get('_limit')).toBe('5');
    expect(params.has('owner')).toBe(false);
  });

  it('adds the owner filter for "My accounts"', () => {
    const params = toAccountsHttpParams(DEFAULT_ACCOUNTS_QUERY, 'Arthur Reed');
    expect(params.get('owner')).toBe('Arthur Reed');
  });
});
