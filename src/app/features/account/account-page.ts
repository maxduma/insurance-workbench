import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Account } from '../../core/models/account';
import { Communication } from './communication/communication';
import { AccountDetailStore } from './data/account-detail-store';
import { AccountDetails } from './details/account-details';
import { AccountHeader } from './header/account-header';
import { MetricsLink, PerformanceMetrics } from './metrics/performance-metrics';
import { PoliciesTable } from './policies/policies-table';
import { PolicyCards } from './policies/policy-cards';
import { AccountStatus } from './status/account-status';

@Component({
  selector: 'app-account-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccountDetailStore],
  imports: [
    AccountHeader,
    PerformanceMetrics,
    PolicyCards,
    AccountStatus,
    AccountDetails,
    Communication,
    PoliciesTable,
  ],
  styles: `
    .page {
      display: grid;
      /* minmax(0, …) stops wide content (the policies table) from stretching the
         column past the viewport; wide tables scroll inside their own container. */
      grid-template-columns: minmax(0, 1fr);
      gap: var(--space-10);
    }
  `,
  template: `
    @if (store.account(); as account) {
      <div class="page">
        <app-account-header />
        <app-performance-metrics (navigate)="onMetricsLink($event)" />
        <app-policy-cards />
        <app-account-status [account]="account" />
        <app-account-details id="account-details" />
        <app-communication />
        <app-policies-table id="policies-table" />
      </div>
    }
  `,
})
export class AccountPage {
  /** Prefetched by `accountResolver`, bound via withComponentInputBinding(). */
  readonly account = input.required<Account>();

  protected readonly store = inject(AccountDetailStore);
  private readonly details = viewChild(AccountDetails);

  constructor() {
    const title = inject(Title);
    effect(() => {
      const account = this.account();
      this.store.account.set(account);
      title.setTitle(`${account.name} · Insurance Workbench`);
    });
  }

  protected onMetricsLink(link: MetricsLink): void {
    if (link === 'history') {
      this.scrollTo('policies-table');
      return;
    }
    this.details()?.showWinnability();
    this.scrollTo('account-details');
  }

  private scrollTo(id: string): void {
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    target?.querySelector<HTMLElement>('h2')?.setAttribute('tabindex', '-1');
    target?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  }
}
