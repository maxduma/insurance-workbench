import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Icon } from '../../../shared/ui/icon';
import { Skeleton } from '../../../shared/ui/skeleton';
import { lineStyle } from '../../../shared/utils/line-style';
import { AccountDetailStore } from '../data/account-detail-store';

@Component({
  selector: 'app-policy-cards',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, DatePipe, Icon, Skeleton],
  styles: `
    :host {
      display: block;
    }
    .strip {
      display: flex;
      gap: var(--space-4);
      margin: 0;
      padding: var(--space-5) var(--space-8);
      list-style: none;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-2xl);
      background: var(--color-surface);
    }
    .policy {
      flex: 0 0 auto;
      min-width: 300px;
      padding: var(--space-6);
      border-radius: var(--radius-2xl);
      background: var(--color-surface-raised);
    }
    .policy__name {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      margin-bottom: var(--space-1);
      font-size: var(--font-size-xl);
    }
    .policy__meta {
      color: var(--color-text-muted);
      font-size: var(--font-size-md);
      font-weight: 300;
    }
  `,
  template: `
    <section aria-labelledby="policy-cards-title">
      <h2 id="policy-cards-title" class="section-title">Policies</h2>
      <ul class="strip scroll-x" tabindex="0" aria-label="Policies overview, scrollable">
        @if (store.policiesStatus() === 'loading' && !store.policies().length) {
          @for (i of [1, 2, 3, 4]; track i) {
            <li class="policy"><app-skeleton height="86px" width="240px" /></li>
          }
        } @else {
          @for (policy of store.policies(); track policy.id) {
            <li class="policy">
              <h3 class="policy__name">
                <app-icon
                  [name]="style(policy.lob).icon"
                  [size]="28"
                  [style.color]="style(policy.lob).color"
                />
                {{ policy.lob }}
              </h3>
              <p class="policy__meta">
                Premium: {{ policy.premium | currency: 'USD' : 'symbol' : '1.0-2' }}
              </p>
              <p class="policy__meta">
                Eff.Date: {{ policy.effective ? (policy.effective | date: 'M/d/yyyy') : '---' }}
              </p>
            </li>
          } @empty {
            <li class="muted">No policies yet.</li>
          }
        }
      </ul>
    </section>
  `,
})
export class PolicyCards {
  protected readonly store = inject(AccountDetailStore);
  protected readonly style = lineStyle;
}
