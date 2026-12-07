import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { AccountsApi } from '../../../core/data/accounts-api';
import { Account } from '../../../core/models/account';

/**
 * Prefetches the account before the page renders (no empty header flash).
 * Unknown ids redirect back to the accounts list; the error interceptor shows the toast.
 */
export const accountResolver: ResolveFn<Account> = (route) => {
  const router = inject(Router);
  const id = Number(route.paramMap.get('id'));
  if (!Number.isInteger(id) || id <= 0) {
    return new RedirectCommand(router.parseUrl('/accounts'));
  }
  return inject(AccountsApi)
    .getById(id)
    .pipe(catchError(() => of(new RedirectCommand(router.parseUrl('/accounts')))));
};
