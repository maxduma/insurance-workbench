import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AccountsTable } from '../accounts/accounts-table/accounts-table';
import { MarketIntel } from './market-intel/market-intel';
import { PortfolioGoals } from './portfolio-goals/portfolio-goals';
import { QuickActions } from './quick-actions/quick-actions';
import { WorkQueue } from './work-queue/work-queue';

@Component({
  selector: 'app-dashboard-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WorkQueue, PortfolioGoals, QuickActions, MarketIntel, AccountsTable],
  styles: `
    .dashboard {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 286px 286px;
      grid-template-areas:
        'queue goals side'
        'accounts accounts accounts';
      gap: var(--space-4);
      align-items: start;
    }
    app-work-queue {
      grid-area: queue;
      align-self: stretch;
    }
    app-portfolio-goals {
      grid-area: goals;
      align-self: stretch;
    }
    .side {
      grid-area: side;
      display: grid;
      gap: var(--space-4);
    }
    app-accounts-table {
      grid-area: accounts;
      margin-top: var(--space-6);
    }
    /* Below ~1500px the three-column row leaves the Work Queue too narrow for its table. */
    @media (max-width: 1500px) {
      .dashboard {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-template-areas:
          'queue queue'
          'goals side'
          'accounts accounts';
      }
    }
    @media (max-width: 720px) {
      .dashboard {
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: 'queue' 'goals' 'side' 'accounts';
      }
    }
  `,
  template: `
    <h1 class="visually-hidden">Dashboard</h1>
    <div class="dashboard">
      <app-work-queue />
      <app-portfolio-goals />
      <div class="side">
        <app-quick-actions />
        <app-market-intel />
      </div>
      <app-accounts-table heading="My accounts" scope="mine" />
    </div>
  `,
})
export class DashboardPage {}
