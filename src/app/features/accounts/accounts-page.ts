import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AccountsTable } from './accounts-table/accounts-table';

@Component({
  selector: 'app-accounts-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AccountsTable],
  template: `<app-accounts-table heading="Accounts" scope="all" />`,
})
export class AccountsPage {}
