import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { errorInterceptor } from '../../../core/http/error-interceptor';
import { Account } from '../../../core/models/account';
import { Policy, PolicyDraft } from '../../../core/models/policy';
import { AccountDetailStore } from './account-detail-store';

const account = { id: 103, name: 'Maritime Logistics Corp' } as Account;

const existing: Policy = {
  id: 5002,
  accountId: 103,
  policyNo: 'MC-2026-0001',
  lob: 'Marine Cargo',
  status: 'Active',
  effective: '2026-06-30',
  expiration: '2027-06-30',
  expiringTech: 587_500,
  expiringPremium: 605_000,
  renewalToTech: 610_000,
  renewalTech: 620_000,
  premium: 625_000,
  lossRatio: 22,
};

const draft: PolicyDraft = {
  policyNo: 'PR-2026-0777',
  lob: 'Property',
  status: 'Active',
  effective: '2026-07-01',
  expiration: '2027-06-30',
  expiringTech: 0,
  expiringPremium: 0,
  renewalToTech: 60_000,
  renewalTech: 62_000,
  premium: 64_000,
  lossRatio: null,
};

describe('AccountDetailStore', () => {
  let store: AccountDetailStore;
  let backend: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        AccountDetailStore,
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    store = TestBed.inject(AccountDetailStore);
    backend = TestBed.inject(HttpTestingController);

    store.account.set(account);
    TestBed.tick();
    backend.expectOne((r) => r.url === '/api/policies' && r.method === 'GET').flush([existing]);
    for (const req of backend.match(() => true)) req.flush([]);
    TestBed.tick();
  });

  afterEach(() => backend.verify());

  it('loads the account policies and derives totals', () => {
    expect(store.policies()).toEqual([existing]);
    expect(store.policyTotals().premium).toBe(625_000);
  });

  it('adds a policy optimistically and swaps in the saved entity', () => {
    let saved: Policy | undefined;
    store.savePolicy(draft).subscribe((p) => (saved = p));

    // Optimistic row is visible (and marked as saving) before the server answers.
    expect(store.policies()).toHaveLength(2);
    const temp = store.policies()[1];
    expect(temp.id).toBeLessThan(0);
    expect(store.savingPolicyIds().has(temp.id)).toBe(true);
    expect(store.policyTotals().premium).toBe(689_000);

    const req = backend.expectOne({ method: 'POST', url: '/api/policies' });
    expect(req.request.body).toEqual({ ...draft, accountId: 103 });
    req.flush({ ...draft, id: 6001, accountId: 103 });

    expect(saved?.id).toBe(6001);
    expect(store.policies().map((p) => p.id)).toEqual([5002, 6001]);
    expect(store.savingPolicyIds().size).toBe(0);
  });

  it('rolls an optimistic add back when the API fails', () => {
    let error: unknown;
    store.savePolicy(draft).subscribe({ error: (e: unknown) => (error = e) });
    expect(store.policies()).toHaveLength(2);

    backend
      .expectOne({ method: 'POST', url: '/api/policies' })
      .flush({ message: 'Simulated failure' }, { status: 503, statusText: 'Unavailable' });

    expect(error).toBeDefined();
    expect(store.policies()).toEqual([existing]);
    expect(store.savingPolicyIds().size).toBe(0);
  });

  it('restores the previous version when an update fails', () => {
    store
      .savePolicy({ ...draft, policyNo: existing.policyNo, premium: 1 }, existing)
      .subscribe({ error: () => undefined });
    expect(store.policies()[0].premium).toBe(1);

    backend
      .expectOne({ method: 'PATCH', url: '/api/policies/5002' })
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(store.policies()[0]).toEqual(existing);
  });
});
