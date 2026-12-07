import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { roleGuard } from './role-guard';
import { Session } from './session';

describe('roleGuard', () => {
  const run = () =>
    TestBed.runInInjectionContext(() =>
      roleGuard('underwriter')(
        {} as ActivatedRouteSnapshot,
        { url: '/accounts/103' } as RouterStateSnapshot,
      ),
    );

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('lets underwriters through', () => {
    TestBed.inject(Session).role.set('underwriter');
    expect(run()).toBe(true);
  });

  it('redirects viewers to /forbidden and remembers the target', () => {
    TestBed.inject(Session).role.set('viewer');
    const result = run();
    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe(
      '/forbidden?from=%2Faccounts%2F103',
    );
  });
});
