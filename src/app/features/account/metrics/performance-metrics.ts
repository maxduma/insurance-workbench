import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { CompactCurrencyPipe } from '../../../shared/pipes/compact-currency-pipe';
import { Icon } from '../../../shared/ui/icon';
import { Skeleton } from '../../../shared/ui/skeleton';
import { WinnabilityMeter } from '../../../shared/ui/winnability-meter';
import { winnabilityLevel } from '../../../shared/utils/scores';
import { AccountDetailStore } from '../data/account-detail-store';

export type MetricsLink = 'factors' | 'history' | 'trend';

@Component({
  selector: 'app-performance-metrics',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CompactCurrencyPipe, Icon, Skeleton, WinnabilityMeter],
  styleUrl: './performance-metrics.scss',
  template: `
    <section aria-labelledby="metrics-title">
      <h2 id="metrics-title" class="section-title">Performance Metrics</h2>
      <div class="grid">
        @if (store.account(); as account) {
          <article class="card metric">
            <h3 class="metric__title">
              Winnability
              <app-winnability-meter
                [score]="account.winnability"
                [showLabel]="false"
                [bare]="true"
              />
            </h3>
            <p class="metric__value">{{ level().label }}</p>
            <button type="button" class="text-link metric__link" (click)="navigate.emit('factors')">
              See all factors <app-icon name="arrow-right" [size]="14" />
            </button>
          </article>

          <article class="card metric">
            <h3 class="metric__title">Loss Ratio</h3>
            <p class="metric__value">
              {{ account.lossRatio }}%
              @if (store.metrics().data; as metrics) {
                <span class="metric__suffix">vs {{ metrics.lossRatioTarget }}% target</span>
              }
            </p>
            <button type="button" class="text-link metric__link" (click)="navigate.emit('history')">
              View history <app-icon name="arrow-right" [size]="14" />
            </button>
          </article>
        }

        <article class="card metric">
          <h3 class="metric__title">Premium Growth</h3>
          @if (store.metrics().data; as metrics) {
            <p class="metric__value">
              {{ growthLabel() }}
              <span class="metric__suffix"
                >YoY {{ (store.premiumGrowth() ?? 0) >= 0 ? 'increase' : 'decrease' }}</span
              >
            </p>
            <p class="metric__sub">
              {{ metrics.premiumCurrentYear | compactCurrency }} vs
              {{ metrics.premiumTarget | compactCurrency }} Target
            </p>
          } @else if (store.metrics().status === 'loading') {
            <app-skeleton height="60px" />
          } @else {
            <p class="muted">No premium data.</p>
          }
          <button type="button" class="text-link metric__link" (click)="navigate.emit('trend')">
            View trend <app-icon name="arrow-right" [size]="14" />
          </button>
        </article>

        <article class="card metric metric--exposure">
          <h3 class="metric__title">Exposure Distribution</h3>
          @if (store.policiesStatus() === 'loading' && !store.exposure().length) {
            <app-skeleton height="90px" />
          } @else {
            <ul class="exposure">
              @for (item of store.exposure(); track item.line) {
                <li>
                  <span class="exposure__track" aria-hidden="true">
                    <span class="exposure__fill" [style.width.%]="item.share"></span>
                  </span>
                  <span
                    >{{ item.line }}: <strong>{{ item.share }}%</strong></span
                  >
                </li>
              } @empty {
                <li class="muted">No active policies.</li>
              }
            </ul>
          }
        </article>
      </div>
    </section>
  `,
})
export class PerformanceMetrics {
  protected readonly store = inject(AccountDetailStore);
  readonly navigate = output<MetricsLink>();

  protected readonly level = computed(() =>
    winnabilityLevel(this.store.account()?.winnability ?? 0),
  );
  protected readonly growthLabel = computed(() => {
    const growth = this.store.premiumGrowth();
    return growth === null ? '—' : `${growth.toFixed(1)}%`;
  });
}
