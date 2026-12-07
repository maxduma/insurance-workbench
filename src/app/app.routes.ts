import { Routes } from '@angular/router';
import { Shell } from './core/layout/shell';

const comingSoon = (path: string, heading: string) => ({
  path,
  title: `${heading} · Insurance Workbench`,
  data: { heading },
  loadComponent: () => import('./features/misc/coming-soon').then((m) => m.ComingSoon),
});

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadChildren: () => import('./features/dashboard/dashboard.routes'),
      },
      {
        path: 'accounts/:id',
        loadChildren: () => import('./features/account/account.routes'),
      },
      {
        path: 'accounts',
        loadChildren: () => import('./features/accounts/accounts.routes'),
      },
      comingSoon('brokers', 'Brokers'),
      comingSoon('submissions', 'Submissions'),
      comingSoon('organizations', 'Organizations'),
      comingSoon('goals', 'Goals & Rules'),
      comingSoon('admin', 'Admin'),
      {
        path: 'forbidden',
        title: 'Access restricted · Insurance Workbench',
        loadComponent: () => import('./features/misc/forbidden').then((m) => m.Forbidden),
      },
      {
        path: '**',
        title: 'Not found · Insurance Workbench',
        loadComponent: () => import('./features/misc/not-found').then((m) => m.NotFound),
      },
    ],
  },
];
