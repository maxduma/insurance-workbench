import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Account } from '../../../core/models/account';
import { AccountsListStore } from './accounts-list-store';

describe('AccountsListStore', () => {
  let store: AccountsListStore;
  let backend: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        AccountsListStore,
      ],
    });
    // provideRouter() exposes the root ActivatedRoute, which is what the store reads.
    await TestBed.inject(Router).navigateByUrl('/?q=acme&page=2');
    store = TestBed.inject(AccountsListStore);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => backend.verify());

  it('waits for its scope before requesting anything', () => {
    TestBed.tick();
    backend.expectNone((r) => r.url === '/api/accounts');
    store.scope.set('all');
    TestBed.tick();
    const req = backend.expectOne((r) => r.url === '/api/accounts');
    expect(req.request.params.has('owner')).toBe(false);
    req.flush([], { headers: { 'X-Total-Count': '0' } });
  });

  it('limits "mine" to the signed-in user\'s accounts', () => {
    store.scope.set('mine');
    TestBed.tick();
    backend.expectNone((r) => r.url === '/api/accounts');
    backend.expectOne('/api/me').flush({ id: 1, firstName: 'Arthur', lastName: 'Reed' });
    TestBed.tick();
    const req = backend.expectOne((r) => r.url === '/api/accounts');
    expect(req.request.params.get('owner')).toBe('Arthur Reed');
    req.flush([], { headers: { 'X-Total-Count': '0' } });
  });

  it('restores its query from the URL', () => {
    expect(store.query()).toMatchObject({ q: 'acme', page: 2 });
    store.scope.set('all');
    TestBed.tick();
    const req = backend.expectOne((r) => r.url === '/api/accounts');
    expect(req.request.params.get('q')).toBe('acme');
    expect(req.request.params.get('_page')).toBe('2');
    req.flush([], { headers: { 'X-Total-Count': '0' } });
  });

  it('cancels the stale request when the query changes (last request wins)', () => {
    store.scope.set('all');
    TestBed.tick();
    const first = backend.expectOne((r) => r.url === '/api/accounts');

    store.setSearch('maritime');
    TestBed.tick();
    const second = backend.expectOne(
      (r) => r.url === '/api/accounts' && r.params.get('q') === 'maritime',
    );

    expect(first.cancelled).toBe(true);
    second.flush([{ id: 103, name: 'Maritime Logistics Corp' } as Account], {
      headers: { 'X-Total-Count': '1' },
    });
    TestBed.tick();

    expect(store.accounts().map((a) => a.name)).toEqual(['Maritime Logistics Corp']);
    expect(store.total()).toBe(1);
    expect(store.query().page).toBe(1);
  });
});
