import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/role-guard';
import { AccountPage } from './account-page';
import { accountResolver } from './data/account-resolver';

export default [
  {
    path: '',
    component: AccountPage,
    canActivate: [roleGuard('underwriter')],
    resolve: { account: accountResolver },
    // Re-check the guard when the role changes and the same URL is reloaded.
    runGuardsAndResolvers: 'always',
  },
] satisfies Routes;
